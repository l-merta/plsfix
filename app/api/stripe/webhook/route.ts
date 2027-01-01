/**
 * POST /api/stripe/webhook
 *
 * Stripe calls this after a payment (or when a checkout fails or expires). THIS is where orders get saved — not the
 * /thx page (people can close the tab before it loads).
 *
 * Setup in the Stripe Dashboard → Developers → Webhooks:
 *   URL:    https://<your domain>/api/stripe/webhook
 *   Events: checkout.session.completed, checkout.session.async_payment_succeeded,
 *           checkout.session.async_payment_failed, checkout.session.expired
 * Copy the signing secret (whsec_…) into STRIPE_WEBHOOK_SECRET.
 */
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { sendAdminMail } from "@/lib/mail";
import { CHECKOUT_SOURCE } from "@/lib/checkout";
import { recordPaidSession } from "@/lib/server/record-order";
import { markProcessing, release } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  // The signature check needs the exact raw body, so read it as text.
  const raw = await req.text();
  let event;
  try {
    event = stripe().webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.warn("[webhook] bad signature", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      const session = event.data.object;
      // The old Payment Links live in the same Stripe account. Those are not ours.
      if (session.metadata?.source !== CHECKOUT_SOURCE) break;
      try {
        const result = await handle(event.type, session.id, session.metadata.attempt);
        console.log(`[webhook] ${event.type} ${session.id}: ${result}`);
      } catch (err) {
        // Answering 500 makes Stripe retry later (for up to 3 days).
        console.error("[webhook] failed to process", event.type, session.id, err);
        await sendAdminMail(
          "⚠️ Pls Fix webhook FAILED",
          `Could not process ${event.type} for Stripe session ${session.id}.\nStripe will retry automatically.\n\n${String(err)}`,
        );
        return NextResponse.json({ error: "Failed to process event" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}

/** Safe to run twice and in any order: a paid checkout always stays paid. */
async function handle(type: string, sessionId: string, attempt: string | undefined): Promise<string> {
  const where = attempt ? { uuid: attempt } : { stripeSessionId: sessionId };
  if (type === "checkout.session.expired" || type === "checkout.session.async_payment_failed")
    return (await release(where)) ? "released" : "nothing to release";

  const result = await recordPaidSession(sessionId);
  // Slow payment method: the customer is done, the money isn't here yet.
  if (result === "unpaid") await markProcessing(sessionId, attempt);
  return result;
}
