/**
 * Turns a PAID Stripe Checkout Session into rows in `orders` + `order_items`.
 *
 * Idempotent: Stripe can send the same event more than once. The session id is
 * UNIQUE in the database, so a repeat is detected and skipped.
 */
import type Stripe from "stripe";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { PRODUCTS, formatEur } from "@/lib/config";
import { stripePriceId } from "@/lib/env";
import { sendAdminMail } from "@/lib/mail";
import { stripe } from "@/lib/stripe";

function slugForPrice(priceId: string | undefined) {
  return PRODUCTS.find((p) => priceId && stripePriceId(p.stripePriceEnv) === priceId);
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
      unitAmount: li.price && typeof li.price !== "string" ? (li.price.unit_amount ?? 0) : 0,
    };
  });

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
          currency: session.currency ?? "eur",
          newsletter,
          termsConsentAt: consentAt ? new Date(consentAt) : null,
          items: { create: items },
        },
      });
      if (newsletter && email) {
        await tx.newsletter.upsert({ where: { email }, create: { email }, update: {} });
      }
    });
  } catch (err) {
    // Two webhook deliveries raced each other: the other one already saved it.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return "duplicate";
    throw err;
  }

  const a = shipping?.address;
  await sendAdminMail(
    `🧢 New Pls Fix order — ${formatEur(session.amount_total ?? 0)}`,
    [
      `New paid order (${session.id})`,
      "",
      ...items.map((i) => `${i.qty} × ${i.name}`),
      "",
      `Total: ${formatEur(session.amount_total ?? 0)} (shipping ${formatEur(session.total_details?.amount_shipping ?? 0)})`,
      `Email: ${email}`,
      `Ship to: ${shipping?.name ?? ""}, ${[a?.line1, a?.line2, a?.postal_code, a?.city, a?.country].filter(Boolean).join(", ")}`,
      `Newsletter: ${newsletter ? "yes" : "no"}`,
    ].join("\n"),
  );
  return "created";
}

export type { Stripe };
