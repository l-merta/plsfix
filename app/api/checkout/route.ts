/**
 * POST /api/checkout
 *
 * Body: { items: [{ slug, qty }], consent: { terms: true, newsletter?: boolean } }
 * Reply: { url } — the Stripe Checkout page to send the visitor to.
 *
 * Prices NEVER come from the browser. We look up each colour's Stripe Price id
 * on the server and let Stripe compute the total. Stripe also collects the
 * email + shipping address (DE/AT/NL only).
 */
import { NextResponse } from "next/server";
import { SHOP } from "@/lib/config";
import { validateCheckout } from "@/lib/checkout";
import { isDevMode, missingStripeConfig, siteUrl, stripePriceId } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { stripe } from "@/lib/stripe";
import { soldPerSlug } from "@/lib/server/sold";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // 10 checkout attempts per minute per IP is plenty for a real person.
  if (!rateLimit("checkout:" + clientIp(req.headers), 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  let sold = {};
  try {
    sold = await soldPerSlug();
  } catch (err) {
    console.error("[checkout] could not read stock", err);
    return NextResponse.json({ error: "Shop is temporarily unavailable." }, { status: 503 });
  }

  const check = validateCheckout(body, { sold });
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: check.status });

  const consentAt = new Date().toISOString();
  const lineItems = check.lines.map((l) => ({
    price: stripePriceId(l.product.stripePriceEnv),
    quantity: l.qty,
  }));
  const metadata = {
    // Stored on the Stripe session; the webhook copies it into the orders table.
    items: JSON.stringify(check.lines.map((l) => ({ slug: l.product.slug, qty: l.qty }))),
    newsletter: String(check.newsletter),
    terms_consent_at: consentAt,
  };

  // DEV MODE: don't call Stripe, just show what we WOULD send.
  if (isDevMode()) {
    return NextResponse.json({
      devMode: true,
      wouldCreate: {
        mode: "payment",
        line_items: lineItems.map((li, i) => ({
          ...li,
          price: li.price || `(${check.lines[i].product.stripePriceEnv} not set)`,
        })),
        shipping_options: [{ shipping_rate: process.env.STRIPE_SHIPPING_RATE || "(STRIPE_SHIPPING_RATE not set)" }],
        shipping_address_collection: { allowed_countries: SHOP.shippingCountries },
        metadata,
      },
    });
  }

  const missing = missingStripeConfig();
  if (missing.length > 0) {
    console.error("[checkout] Stripe not configured, missing:", missing.join(", "));
    return NextResponse.json({ error: "Checkout is not configured yet.", missing }, { status: 503 });
  }

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      shipping_options: [{ shipping_rate: process.env.STRIPE_SHIPPING_RATE! }],
      shipping_address_collection: { allowed_countries: [...SHOP.shippingCountries] },
      phone_number_collection: { enabled: false },
      metadata,
      payment_intent_data: { metadata },
      // Stops a session from living longer than needed (min allowed is 30 min).
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${siteUrl()}/thx?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/cart`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] Stripe error", err);
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 502 });
  }
}
