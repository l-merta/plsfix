/**
 * POST /api/checkout
 *
 * Body: { items: [{ slug, qty }], country: "CZ", currency: "czk",
 *         consent: { terms: true, newsletter?: boolean } }
 * Reply: { url } — the Stripe Checkout page to send the visitor to.
 *
 * Prices NEVER come from the browser. The steps:
 *   1. check the cart                       (lib/checkout.ts)
 *   2. check Stripe charges what we showed  (lib/server/stripe-amounts.ts)
 *   3. hold the stock                       (lib/server/reservations.ts)
 *   4. open a Stripe Checkout Session
 */
import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { FREE_SHIPPING_ENV, INVOICE_FOOTER, SHOP } from "@/lib/config";
import { CHECKOUT_SOURCE, validateCheckout, type ValidCheckout } from "@/lib/checkout";
import { db } from "@/lib/db";
import { isDevMode, missingStripeConfig, siteUrl, stripeId } from "@/lib/env";
import { sendAdminMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { OutOfStockError, reconcileStale, release, reserve, reuseOrClose } from "@/lib/server/reservations";
import { verifyAmounts } from "@/lib/server/stripe-amounts";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Remembers the visitor's open checkout, so paying twice reuses it. */
const COOKIE = "plsfix-checkout";

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  // 10 checkout attempts per minute per IP is plenty for a real person.
  if (!rateLimit("checkout:" + clientIp(req.headers), 10, 60_000)) {
    return fail(429, "Too many requests. Please wait a minute.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid JSON.");
  }

  const check = validateCheckout(body);
  if (!check.ok) return fail(check.status, check.error);

  // DEV MODE: don't call Stripe or hold stock, just show what we WOULD send.
  if (isDevMode()) {
    const rateEnv = check.freeShipping ? FREE_SHIPPING_ENV : check.zone.stripeRateEnv;
    return NextResponse.json({
      devMode: true,
      wouldCreate: sessionParams(check, stripeId(rateEnv) || `(${rateEnv} not set)`, "(attempt id)"),
    });
  }

  const missing = missingStripeConfig();
  if (missing.length > 0) {
    console.error("[checkout] Stripe not configured, missing:", missing.join(", "));
    return NextResponse.json({ error: "Checkout is not configured yet.", missing }, { status: 503 });
  }

  const fingerprint = fingerprintOf(check);
  const previous = req.cookies.get(COOKIE)?.value;
  if (previous) {
    try {
      const url = await reuseOrClose(previous, fingerprint);
      if (url) return NextResponse.json({ url });
    } catch (err) {
      console.error("[checkout] could not reuse the previous checkout", err);
    }
  }

  let amounts;
  try {
    amounts = await verifyAmounts(check);
  } catch (err) {
    console.error("[checkout] Stripe doesn't match the site", err);
    if (rateLimit("alert:amounts", 1, 60 * 60_000))
      await sendAdminMail(
        "⚠️ Pls Fix checkout is refusing orders",
        `Stripe's prices or shipping rates could not be confirmed.\nRun "npm run stripe:check" to see why.\n\n${String(err)}`,
      );
    return fail(503, "Checkout is temporarily unavailable. Please try again later.");
  }

  let attempt;
  try {
    await reconcileStale();
    attempt = await reserve(check, { fingerprint, shipping: amounts.shipping });
  } catch (err) {
    if (err instanceof OutOfStockError) return fail(409, err.message);
    console.error("[checkout] could not reserve stock", err);
    return fail(503, "Shop is temporarily unavailable.");
  }

  let session;
  try {
    session = await stripe().checkout.sessions.create(
      {
        ...sessionParams(check, amounts.rateId, attempt.uuid),
        expires_at: Math.floor(attempt.expiresAt.getTime() / 1000),
      },
      // If the connection drops and we retry, Stripe won't create a second session.
      { idempotencyKey: `checkout-${attempt.uuid}` },
    );
    await db.checkoutAttempt.update({ where: { id: attempt.id }, data: { stripeSessionId: session.id } });
  } catch (err) {
    console.error("[checkout] Stripe error", err);
    // The customer never got the link, so close it and give the stock back.
    if (session) await stripe().checkout.sessions.expire(session.id).catch(() => {});
    await release({ uuid: attempt.uuid }).catch((e) => console.error("[checkout] could not release stock", e));
    return fail(502, "Could not start checkout. Please try again.");
  }

  const res = NextResponse.json({ url: session.url });
  res.cookies.set(COOKIE, attempt.uuid, {
    httpOnly: true,
    sameSite: "lax",
    secure: siteUrl().startsWith("https:"),
    path: "/api/checkout",
    maxAge: SHOP.checkoutMinutes * 60,
  });
  return res;
}

function sessionParams(check: ValidCheckout, shippingRate: string, attempt: string): Stripe.Checkout.SessionCreateParams {
  const metadata = {
    source: CHECKOUT_SOURCE,
    attempt,
    shipping_country: check.country,
    // The webhook copies these two into the orders table.
    newsletter: String(check.newsletter),
    terms_consent_at: new Date().toISOString(),
  };
  return {
    mode: "payment",
    currency: check.currency,
    // Otherwise Stripe may offer the customer a third currency at its own rate.
    adaptive_pricing: { enabled: false },
    automatic_tax: { enabled: false },
    line_items: check.lines.map((l) => ({
      price: stripeId(l.product.stripePriceEnv) || `(${l.product.stripePriceEnv} not set)`,
      quantity: l.qty,
    })),
    shipping_options: [{ shipping_rate: shippingRate }],
    // Only the country picked in the cart, because shipping was priced for it.
    shipping_address_collection: {
      allowed_countries: [check.country as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry],
    },
    customer_creation: "always",
    phone_number_collection: { enabled: true },
    billing_address_collection: "required",
    // Stripe makes a paid invoice (PDF) once the money has arrived.
    invoice_creation: { enabled: true, invoice_data: { footer: INVOICE_FOOTER, metadata } },
    metadata,
    payment_intent_data: { metadata },
    success_url: `${siteUrl()}/thx?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/cart`,
  };
}

function fingerprintOf(check: ValidCheckout): string {
  const items = check.lines.map((l) => `${l.product.slug}:${l.qty}`).sort();
  return createHash("sha256")
    .update(JSON.stringify([items, check.country, check.currency, check.newsletter]))
    .digest("hex");
}
