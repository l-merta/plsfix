"use client";

/**
 * The cart + checkout step.
 * We send ONLY { items: [{slug, qty}], consent } to /api/checkout. The server
 * works out prices and gives back a Stripe Checkout URL; Stripe then asks for
 * email, address and card.
 */
import Link from "next/link";
import { useState } from "react";
import { SHOP, formatEur, getProduct } from "@/lib/config";
import { CONTENT } from "@/lib/product-content";
import { useCart } from "./CartProvider";

type Phase = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string } | { kind: "dev"; payload: unknown };

const winBtn =
  "border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-win-gray text-black active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white disabled:opacity-40 disabled:cursor-not-allowed";

export default function CartView({ closed, dropDate }: { closed: boolean; dropDate: string }) {
  const { cart, ready, update } = useCart();
  const [terms, setTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  if (!ready) return <p>Loading…</p>;

  const lines = cart
    .map((i) => ({ ...i, product: getProduct(i.slug)! }))
    .filter((l) => l.product);
  const subtotal = lines.reduce((s, l) => s + l.product.priceCents * l.qty, 0);

  if (lines.length === 0) {
    return (
      <p>
        Your cart is empty. Pick a colour first:{" "}
        <Link href="/plsfix/green">green</Link>, <Link href="/plsfix/navy">navy</Link> or{" "}
        <Link href="/plsfix/black">black</Link>.
      </p>
    );
  }

  async function checkout() {
    setPhase({ kind: "loading" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(({ slug, qty }) => ({ slug, qty })),
          consent: { terms, newsletter },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      if (res.ok && data.devMode) {
        setPhase({ kind: "dev", payload: data.wouldCreate });
        return;
      }
      setPhase({ kind: "error", message: data.error || "Something went wrong. Please try again." });
    } catch {
      setPhase({ kind: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  }

  const blocked = closed || phase.kind === "loading";

  return (
    <div>
      <table className="mb-4 w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-[#ddd] text-left text-[11px] tracking-wide text-[#777] uppercase">
            <th className="py-1 font-normal">Item</th>
            <th className="py-1 font-normal">Qty</th>
            <th className="py-1 text-right font-normal">Price</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ slug, qty, product }) => (
            <tr key={slug} className="border-b border-dotted border-[#ccc]">
              <td className="py-2 pr-2">
                <span className="mr-2 inline-block h-3 w-3 border border-[#888] align-middle" style={{ background: CONTENT[slug].swatch }} />
                <Link href={`/plsfix/${slug}`}>{product.name}</Link>
              </td>
              <td className="py-2 whitespace-nowrap">
                <button className={`${winBtn} w-6`} onClick={() => update(slug, qty - 1)} aria-label={`One less ${product.colour}`}>−</button>
                <span className="inline-block w-7 text-center">{qty}</span>
                <button className={`${winBtn} w-6`} onClick={() => update(slug, qty + 1)} disabled={qty >= SHOP.maxPerColourway} aria-label={`One more ${product.colour}`}>+</button>
                <button className="ml-2 text-[11px] text-win-red underline" onClick={() => update(slug, 0)}>remove</button>
              </td>
              <td className="py-2 text-right">{formatEur(product.priceCents * qty)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="pt-2 text-[#777]">Shipping (DE / AT / NL)</td>
            <td className="pt-2 text-right text-[#777]">{formatEur(SHOP.shippingCents)}</td>
          </tr>
          <tr>
            <td colSpan={2} className="pt-1 font-bold">Total</td>
            <td className="pt-1 text-right font-bold text-win-red">{formatEur(subtotal + SHOP.shippingCents)}</td>
          </tr>
        </tfoot>
      </table>

      <div className="notice">
        <strong>Pre-order for Drop 01.</strong> Payment is taken now and secured via Stripe. Hats ship after the order window
        closes (<strong>{dropDate}</strong>). Max {SHOP.maxPerColourway} per colour. Shipping only to Germany, Austria and the
        Netherlands.
      </div>

      {closed ? (
        <p className="text-win-red">Orders for this drop are closed.</p>
      ) : (
        <>
          <label className="mb-2 flex items-start gap-2 text-[12px] leading-normal">
            <input type="checkbox" className="mt-0.5 shrink-0" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>
              I have read and agree to the <Link href="/terms" target="_blank">Terms &amp; Conditions</Link> and{" "}
              <Link href="/privacy" target="_blank">Privacy Policy</Link>. <span className="text-win-red">*</span>
            </span>
          </label>
          <label className="mb-4 flex items-start gap-2 text-[12px] leading-normal">
            <input type="checkbox" className="mt-0.5 shrink-0" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
            <span>Email me about future drops (optional). Unsubscribe anytime.</span>
          </label>

          {phase.kind === "loading" ? (
            <div>
              <p className="text-center font-vt text-lg">Connecting to Stripe...<br />Redirecting to secure checkout...</p>
              <div className="relative my-2 h-5 overflow-hidden border-2 border-t-[#888] border-l-[#888] border-r-[#eee] border-b-[#eee] bg-white">
                <div className="h-full w-1/3 animate-[pulse_1s_ease-in-out_infinite] bg-win-navy" />
              </div>
              <p className="text-center text-[10px] text-[#555]">DO NOT CLOSE THIS WINDOW</p>
            </div>
          ) : (
            <button
              className="block w-full cursor-pointer border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-win-navy p-1.5 text-center font-vt text-lg tracking-[2px] text-white active:translate-x-px active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!terms || blocked}
              onClick={checkout}
            >
              PAY VIA STRIPE →
            </button>
          )}
          <p className="mt-2 text-center text-[10px] text-[#777]">🔒 Secure checkout hosted by Stripe · you enter email &amp; address there</p>
        </>
      )}

      {phase.kind === "error" && (
        <div className="notice mt-3" role="alert" style={{ borderColor: "#cc0000", background: "#fff0f0" }}>
          {phase.message}
        </div>
      )}
      {phase.kind === "dev" && (
        <div className="notice mt-3">
          <strong>DEV MODE</strong> — Stripe was not called. This is what the server would send:
          <pre className="mt-2 overflow-x-auto text-[11px] whitespace-pre-wrap">{JSON.stringify(phase.payload, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
