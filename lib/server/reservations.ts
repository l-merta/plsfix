/**
 * STOCK RESERVATIONS
 *
 * When somebody presses "Pay", we save a CheckoutAttempt. While it is open, its
 * pieces are held, so two people can't both pay for the last hat.
 *
 *   held ──────► paid        money arrived (the order is saved at the same moment)
 *    │  └──────► released    checkout expired / was replaced / failed
 *    └► processing ─► paid or released     slow payment methods (bank transfers etc.)
 *
 * Available = stockCap − paid orders − held − processing.
 */
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { SHOP } from "@/lib/config";
import type { ValidCheckout } from "@/lib/checkout";
import { stripe } from "@/lib/stripe";
import { RETURNED, recordPaidSession } from "./record-order";

/** Attempts in these states keep their pieces off the shelf. */
const HOLDING = ["held", "processing"];

export class OutOfStockError extends Error {}

/** Saves the attempt and holds its pieces, or throws OutOfStockError. */
export async function reserve(check: ValidCheckout, opts: { fingerprint: string; shipping: number; now?: Date }) {
  const now = opts.now ?? new Date();
  const limited = check.lines.filter((l) => l.product.stockCap !== null).map((l) => l.product.slug);

  // Every limited product has one row in stock_locks. Locking it (FOR UPDATE)
  // makes simultaneous buyers of that product wait for each other.
  if (limited.length > 0)
    await db.$executeRaw`INSERT IGNORE INTO stock_locks (slug) VALUES ${Prisma.join(limited.map((s) => Prisma.sql`(${s})`))}`;

  return db.$transaction(
    async (tx) => {
      if (limited.length > 0) {
        await tx.$queryRaw`SELECT slug FROM stock_locks WHERE slug IN (${Prisma.join(limited)}) ORDER BY slug FOR UPDATE`;
        const [held, sold] = [
          await tx.checkoutAttemptItem.groupBy({
            by: ["slug"],
            where: { slug: { in: limited }, attempt: { status: { in: HOLDING } } },
            _sum: { qty: true },
          }),
          await tx.orderItem.groupBy({
            by: ["slug"],
            where: { slug: { in: limited }, order: { status: { notIn: RETURNED } } },
            _sum: { qty: true },
          }),
        ];
        for (const { product, qty } of check.lines) {
          if (product.stockCap === null) continue;
          const taken = [...held, ...sold].filter((r) => r.slug === product.slug).reduce((s, r) => s + (r._sum.qty ?? 0), 0);
          const left = product.stockCap - taken;
          if (qty > left)
            throw new OutOfStockError(left > 0 ? `Only ${left} × ${product.name} left.` : `${product.name} is sold out.`);
        }
      }
      return tx.checkoutAttempt.create({
        data: {
          fingerprint: opts.fingerprint,
          country: check.country,
          currency: check.currency,
          amountSubtotal: check.subtotal,
          amountShipping: opts.shipping,
          expiresAt: new Date(now.getTime() + SHOP.checkoutMinutes * 60_000),
          items: { create: check.lines.map((l) => ({ slug: l.product.slug, qty: l.qty })) },
        },
      });
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
}

/** Puts the pieces back on the shelf. Never touches an attempt that was paid. */
export async function release(where: { uuid: string } | { stripeSessionId: string }): Promise<boolean> {
  const { count } = await db.checkoutAttempt.updateMany({
    where: { ...where, status: { in: HOLDING } },
    data: { status: "released" },
  });
  return count > 0;
}

/** The customer finished checkout but the money is still on its way: keep holding. */
export async function markProcessing(stripeSessionId: string, uuid?: string): Promise<void> {
  await db.checkoutAttempt.updateMany({
    where: { ...(uuid ? { uuid } : { stripeSessionId }), status: "held" },
    data: { status: "processing", stripeSessionId },
  });
}

/**
 * The visitor already has a checkout open (they pressed Back on Stripe's page,
 * or clicked Pay twice). Same cart → return the same Stripe page. Different
 * cart → close the old one, so they don't compete with themselves for stock.
 */
export async function reuseOrClose(uuid: string, fingerprint: string): Promise<string | null> {
  const old = await db.checkoutAttempt.findUnique({ where: { uuid } });
  if (!old || old.status !== "held" || !old.stripeSessionId) return null;
  const session = await stripe().checkout.sessions.retrieve(old.stripeSessionId);
  if (session.status !== "open") return null; // the webhook takes care of it
  const minutesLeft = (old.expiresAt.getTime() - Date.now()) / 60_000;
  if (old.fingerprint === fingerprint && minutesLeft > 5 && session.url) return session.url;
  await stripe().checkout.sessions.expire(old.stripeSessionId);
  await release({ uuid });
  return null;
}

/**
 * Safety net for webhooks that never arrived: looks at holds that should have
 * ended by now and asks Stripe what really happened. Runs before each checkout.
 */
export async function reconcileStale(now = new Date()): Promise<void> {
  const stale = await db.checkoutAttempt.findMany({
    where: { status: "held", expiresAt: { lt: new Date(now.getTime() - 60_000) } },
    orderBy: { expiresAt: "asc" },
    take: 5,
  });
  await Promise.all(
    stale.map(async ({ uuid, stripeSessionId }) => {
      try {
        if (!stripeSessionId) return void (await release({ uuid })); // never got as far as Stripe
        const session = await stripe().checkout.sessions.retrieve(stripeSessionId);
        if (session.status === "complete") {
          if (session.payment_status === "paid") await recordPaidSession(stripeSessionId);
          else await markProcessing(stripeSessionId, uuid);
          return;
        }
        if (session.status === "open") await stripe().checkout.sessions.expire(stripeSessionId);
        await release({ uuid });
      } catch (err) {
        console.error("[stock] could not reconcile", uuid, err);
      }
    }),
  );
}
