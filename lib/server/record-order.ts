/**
 * Turns a PAID Stripe Checkout Session into rows in `orders` + `order_items`,
 * and marks the matching checkout attempt as paid in the same step.
 *
 * Idempotent: Stripe can send the same event more than once. The session id is
 * UNIQUE in the database, so a repeat is detected and skipped.
 */
import type Stripe from "stripe";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { PRODUCTS, formatMoney, getProduct } from "@/lib/config";
import { stripeId } from "@/lib/env";
import { sendAdminMail } from "@/lib/mail";
import { stripe } from "@/lib/stripe";

/** Orders you mark with one of these statuses by hand put their pieces back in stock. */
export const RETURNED = ["refunded", "cancelled"];

function slugForPrice(priceId: string | undefined) {
  return PRODUCTS.find((p) => priceId && stripeId(p.stripePriceEnv) === priceId);
}

export async function recordPaidSession(sessionId: string): Promise<"created" | "duplicate" | "unpaid"> {
  const existing = await db.order.findUnique({ where: { stripeSessionId: sessionId } });
  if (existing) return "duplicate";

  // Re-fetch from Stripe so we trust Stripe's data, not the event body.
  const session = await stripe().checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price"],
  });
  if (session.payment_status !== "paid") return "unpaid";

  const lineItems = session.line_items?.data ?? [];
  const items = lineItems.map((li) => {
    const priceId = typeof li.price === "string" ? li.price : li.price?.id;
    const product = slugForPrice(priceId);
    return {
      slug: product?.slug ?? "unknown",
      name: product?.name ?? li.description ?? "Unknown item",
      qty: li.quantity ?? 0,
      // Not li.price.unit_amount: that is the price in Stripe's MAIN currency,
      // not necessarily the one this customer paid in.
      unitAmount: li.quantity ? Math.round(li.amount_subtotal / li.quantity) : 0,
    };
  });

  const currency = session.currency ?? "eur";
  const attemptUuid = session.metadata?.attempt;
  const attempt = attemptUuid ? await db.checkoutAttempt.findUnique({ where: { uuid: attemptUuid } }) : null;
  const warnings: string[] = [];
  if (!attempt) warnings.push("No matching checkout found in our database.");
  else if (attempt.currency !== currency || attempt.amountSubtotal + attempt.amountShipping !== session.amount_total)
    warnings.push(
      `Expected ${formatMoney(attempt.amountSubtotal + attempt.amountShipping, attempt.currency)}, but the customer paid a different amount.`,
    );

  const details = session.customer_details;
  const shipping = session.collected_information?.shipping_details ?? null;
  const email = details?.email ?? "";
  const newsletter = session.metadata?.newsletter === "true";
  const consentAt = session.metadata?.terms_consent_at;

  try {
    await db.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          stripeSessionId: session.id,
          stripePaymentIntent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
          email,
          name: shipping?.name ?? details?.name ?? null,
          phone: details?.phone ?? null,
          shippingAddress: (shipping?.address ?? undefined) as Prisma.InputJsonValue | undefined,
          amountSubtotal: session.amount_subtotal ?? 0,
          amountShipping: session.total_details?.amount_shipping ?? 0,
          amountTotal: session.amount_total ?? 0,
          currency,
          newsletter,
          termsConsentAt: consentAt ? new Date(consentAt) : null,
          items: { create: items },
        },
      });
      if (attempt)
        await tx.checkoutAttempt.update({ where: { id: attempt.id }, data: { status: "paid", stripeSessionId: session.id } });
      if (newsletter && email) {
        await tx.newsletter.upsert({ where: { email }, create: { email }, update: {} });
      }
    });
  } catch (err) {
    // Two webhook deliveries raced each other: the other one already saved it.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return "duplicate";
    throw err;
  }

  for (const name of await oversold(items.map((i) => i.slug)))
    warnings.push(`${name} is now sold over its stock limit. Check that you can really ship it.`);

  const money = (amount: number | null | undefined) => formatMoney(amount ?? 0, currency);
  const a = shipping?.address;
  await sendAdminMail(
    `🧢 New Pls Fix order — ${money(session.amount_total)}`,
    [
      `New paid order (${session.id})`,
      ...warnings.map((w) => `⚠️ ${w}`),
      "",
      ...items.map((i) => `${i.qty} × ${i.name}`),
      "",
      `Total: ${money(session.amount_total)} (shipping ${money(session.total_details?.amount_shipping)})`,
      `Email: ${email}`,
      `Phone: ${details?.phone ?? ""}`,
      `Ship to: ${shipping?.name ?? ""}, ${[a?.line1, a?.line2, a?.postal_code, a?.city, a?.country].filter(Boolean).join(", ")}`,
      `Newsletter: ${newsletter ? "yes" : "no"}`,
    ].join("\n"),
  );
  return "created";
}

/**
 * Names of products that are now sold over their limit . Should never
 * happen, except when a payment lands after its checkout was already released.
 */
async function oversold(slugs: string[]): Promise<string[]> {
  const limited = slugs.filter((s) => (getProduct(s)?.stockCap ?? null) !== null);
  if (limited.length === 0) return [];
  const sold = await db.orderItem.groupBy({
    by: ["slug"],
    where: { slug: { in: limited }, order: { status: { notIn: RETURNED } } },
    _sum: { qty: true },
  });
  return sold.filter((r) => (r._sum.qty ?? 0) > getProduct(r.slug)!.stockCap!).map((r) => getProduct(r.slug)!.name);
}

export type { Stripe };
