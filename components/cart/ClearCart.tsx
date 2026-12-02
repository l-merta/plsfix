"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

/** Empties the cart once the thank-you page has loaded (the order is paid). */
export default function ClearCart() {
  const { ready, clear } = useCart();
  useEffect(() => {
    if (ready) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return null;
}
