/**
 * /thx?session_id=cs_…  — the page Stripe sends people to after paying.
 *
 * It only SHOWS a receipt (read straight from Stripe). It does not save
 * anything: the order is saved by the webhook (app/api/stripe/webhook).
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PRODUCTS, formatMoney } from "@/lib/config";
import { stripeId } from "@/lib/env";
import { CONTENT } from "@/lib/product-content";
import { stripe } from "@/lib/stripe";
import DocWindow from "@/components/DocWindow";
import ClearCart from "@/components/cart/ClearCart";

export const metadata: Metadata = { title: "PLS FIX (ME) — Thx", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ session_id?: string }> };

async function loadReceipt(sessionId: string) {
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["line_items.data.price"] });
    if (session.status !== "complete") return null;
    const lines = (session.line_items?.data ?? []).map((li) => {
      const priceId = typeof li.price === "string" ? li.price : li.price?.id;
      const product = PRODUCTS.find((p) => priceId && stripeId(p.stripePriceEnv) === priceId);
      return { product, qty: li.quantity ?? 0, amount: li.amount_total, description: li.description };
    });
    return {
      // false = slow payment method (e.g. bank transfer), the money is on its way
      paid: session.payment_status === "paid",
      currency: session.currency ?? "eur",
      lines,
      shipping: session.total_details?.amount_shipping ?? 0,
      total: session.amount_total ?? 0,
      email: session.customer_details?.email ?? "",
    };
  } catch (err) {
    console.warn("[thx] could not load session", sessionId, err);
    return null;
  }
}

export default async function ThxPage({ searchParams }: Props) {
  const { session_id } = await searchParams;
  // Same as the old site: no order info → back to the home page.
  if (!session_id || !/^cs_[A-Za-z0-9_]+$/.test(session_id)) redirect("/");
  const receipt = await loadReceipt(session_id);
  if (!receipt) redirect("/");

  const money = (amount: number) => formatMoney(amount, receipt.currency);

  return (
    <DocWindow file="thx.html" windowTitle="thx.txt">
      <ClearCart />
      <div className="thx-row" style={{ display: "flex", gap: 0, alignItems: "start" }}>
        <div className="staple-cont">
          <Image src="/images/staple-small.png" alt="Windows 95 staple" width={768} height={512} />
        </div>
        <div className="content">
          <h1>Thx for buying</h1>
          <div className="subtitle">
            {receipt.paid ? "Your submission has been received." : "Your order is in. We are waiting for your bank to confirm the payment."}
          </div>
          {receipt.lines.map((l, i) => (
            <p key={i}>
              <span className="placeholder">{l.qty} × {l.product?.name ?? l.description}</span>{" "}
              <span className="placeholder">{money(l.amount)}</span>
              {l.product && (
                <>
                  <br />
                  <br />
                  <span>{CONTENT[l.product.slug].thx}</span>
                </>
              )}
            </p>
          ))}
          <p>
            Shipping: {money(receipt.shipping)} · <strong>Total: {money(receipt.total)}</strong>
            <br />
            {receipt.paid ? "A confirmation" : "Once the payment arrives, a confirmation"} from Stripe {receipt.paid ? "is on its way" : "will be sent"} to {receipt.email}.
            <br />
            <br />
            <Link href="/">home page</Link>
          </p>
        </div>
      </div>
    </DocWindow>
  );
}
