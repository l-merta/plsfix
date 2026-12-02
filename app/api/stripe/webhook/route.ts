/**
 * POST /api/stripe/webhook
 *
 * Stripe calls this after a payment. THIS is where orders get saved — not the
 * /thx page (people can close the tab before it loads).
 *
 * Setup in the Stripe Dashboard → Developers → Webhooks:
 *   URL:    https://<your domain>/api/stripe/webhook
 *   Events: checkout.session.completed, checkout.session.async_payment_succeeded
 * Copy the signing secret (whsec_…) into STRIPE_WEBHOOK_SECRET.
 */
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { sendAdminMail } from "@/lib/mail";
import { recordPaidSession } from "@/lib/server/record-order";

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

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    try {
      const result = await recordPaidSession(session.id);
      console.log(`[webhook] ${event.type} ${session.id}: ${result}`);
    } catch (err) {
      // Answering 500 makes Stripe retry later (for up to 3 days).
      console.error("[webhook] failed to record order", session.id, err);
      await sendAdminMail(
        "⚠️ Pls Fix webhook FAILED",
        `Could not save order for Stripe session ${session.id}.\nStripe will retry automatically.\n\n${String(err)}`,
      );
      return NextResponse.json({ error: "Failed to record order" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
