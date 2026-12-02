import type { Metadata } from "next";
import DocWindow from "@/components/DocWindow";
import CartView from "@/components/cart/CartView";
import { formatDropDate, isDropClosed } from "@/lib/config";

export const revalidate = 60;

export const metadata: Metadata = { title: "PLS FIX (ME) — Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <DocWindow file="cart.html" windowTitle="cart.txt">
      <div className="content">
        <h1>Your cart</h1>
        <div className="subtitle">
          Drop 01 pre-order · orders close <span className="placeholder">{formatDropDate()}</span>
        </div>
        <CartView closed={isDropClosed()} dropDate={formatDropDate()} />
      </div>
    </DocWindow>
  );
}
