import type { Metadata } from "next";
import DocWindow from "@/components/DocWindow";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = { title: "PLS FIX (ME) — Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <DocWindow file="cart.html" windowTitle="cart.txt">
      <div className="content">
        <h1>Your cart</h1>
        <div className="subtitle">Pls check before you submit.</div>
        <CartView />
      </div>
    </DocWindow>
  );
}
