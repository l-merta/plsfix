"use client";

/**
 * Keeps the cart in React state AND in localStorage, so it survives reloads
 * and stays in sync between open tabs.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CART_KEY, addToCart, sanitizeCart, setQty, type Cart } from "@/lib/cart";
import type { Slug } from "@/lib/config";

type CartContextValue = {
  cart: Cart;
  /** false until we've read localStorage (avoids flashing "empty cart"). */
  ready: boolean;
  add: (slug: Slug, qty: number) => void;
  update: (slug: Slug, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): Cart {
  try {
    return sanitizeCart(window.localStorage.getItem(CART_KEY));
  } catch {
    return []; // storage blocked (private mode etc.)
  }
}

function writeStorage(cart: Cart) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {}
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists in the browser
    setCart(readStorage());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(sanitizeCart(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const change = useCallback((fn: (c: Cart) => Cart) => {
    setCart((current) => {
      const next = fn(current);
      writeStorage(next);
      return next;
    });
  }, []);

  const value: CartContextValue = {
    cart,
    ready,
    add: (slug, qty) => change((c) => addToCart(c, slug, qty)),
    update: (slug, qty) => change((c) => setQty(c, slug, qty)),
    clear: () => change(() => []),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
