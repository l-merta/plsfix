"use client";

/**
 * Keeps the cart (and the chosen currency + country) in React state AND in localStorage, so it survives reloads
 * and stays in sync between open tabs.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  CART_KEY,
  PREFS_KEY,
  addToCart,
  defaultPrefs,
  sanitizeCart,
  sanitizePrefs,
  setQty,
  type Cart,
  type Prefs,
} from "@/lib/cart";
import type { Slug } from "@/lib/config";

type CartContextValue = {
  cart: Cart;
  /** false until we've read localStorage (avoids flashing "empty cart"). */
  ready: boolean;
  add: (slug: Slug, qty: number) => void;
  update: (slug: Slug, qty: number) => void;
  clear: () => void;
  prefs: Prefs;
  setPrefs: (change: Partial<Prefs>) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked (private mode etc.)
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>([]);
  const [prefs, setPrefsState] = useState<Prefs>(defaultPrefs());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists in the browser
    setCart(sanitizeCart(read(CART_KEY)));
    setPrefsState(sanitizePrefs(read(PREFS_KEY), navigator.language));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(sanitizeCart(e.newValue));
      if (e.key === PREFS_KEY) setPrefsState(sanitizePrefs(e.newValue, navigator.language));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const change = useCallback((fn: (c: Cart) => Cart) => {
    setCart((current) => {
      const next = fn(current);
      write(CART_KEY, next);
      return next;
    });
  }, []);

  const setPrefs = useCallback((changed: Partial<Prefs>) => {
    setPrefsState((current) => {
      const next = { ...current, ...changed };
      write(PREFS_KEY, next);
      return next;
    });
  }, []);

  const value: CartContextValue = {
    cart,
    ready,
    add: (slug, qty) => change((c) => addToCart(c, slug, qty)),
    update: (slug, qty) => change((c) => setQty(c, slug, qty)),
    clear: () => change(() => []),
    prefs,
    setPrefs,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
