"use client";

/** Small Win98-style "🛒 Cart (n)" button, bottom-right. Only shows when the cart has something in it. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cartCount } from "@/lib/cart";
import { useCart } from "./CartProvider";

export default function CartButton() {
  const { cart, ready } = useCart();
  const pathname = usePathname();
  const count = cartCount(cart);
  if (!ready || count === 0 || pathname === "/cart" || pathname === "/thx") return null;

  return (
    <Link
      href="/cart"
      className="fixed right-3 bottom-3 z-[150] flex items-center gap-2 border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-win-gray px-3 py-1 font-vt text-lg tracking-wider text-black shadow-[2px_2px_0_#000] no-underline active:translate-x-px active:translate-y-px"
    >
      <span aria-hidden>🛒</span> CART ({count})
    </Link>
  );
}
