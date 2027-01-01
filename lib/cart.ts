/**
 * CART — pure helpers (no React, no browser) so they are easy to test.
 *
 * The cart lives in the visitor's localStorage under CART_KEY and only ever
 * stores `{ slug, qty }`. No prices, no names: those always come from
 * lib/config.ts, so a visitor editing localStorage can't change what they pay.
 *
 * Anything we read back from localStorage is treated as hostile: it might be
 * broken JSON, the wrong shape, unknown products, negative/huge/fractional
 * quantities, or prototype-pollution tricks. `sanitizeCart` turns all of that
 * into a clean, valid cart (or an empty one).
 */
import { SHOP, SLUGS, isCurrency, zoneForCountry, type Currency, type Slug } from "./config";

export const CART_KEY = "plsfix-cart-v1";

export type CartItem = { slug: Slug; qty: number };
export type Cart = CartItem[];

function isSlug(value: unknown): value is Slug {
  return typeof value === "string" && (SLUGS as string[]).includes(value);
}

/** Clamp a quantity into 1..max, or return 0 if it isn't a usable number. */
export function clampQty(value: unknown, max: number = SHOP.maxPerProduct): number {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return 0;
  const whole = Math.floor(n);
  if (whole < 1) return 0;
  return Math.min(whole, max);
}

/** Accepts anything (parsed JSON or a raw string) and returns a valid cart. */
export function sanitizeCart(input: unknown): Cart {
  let data = input;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];

  // Merge duplicates (same product twice) and keep the first-seen order.
  const totals = new Map<Slug, number>();
  for (const raw of data.slice(0, 50)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const slug = (raw as Record<string, unknown>).slug;
    const qty = clampQty((raw as Record<string, unknown>).qty, Number.MAX_SAFE_INTEGER);
    if (!isSlug(slug) || qty === 0) continue;
    totals.set(slug, (totals.get(slug) ?? 0) + qty);
  }
  return [...totals].map(([slug, qty]) => ({ slug, qty: Math.min(qty, SHOP.maxPerProduct) }));
}

/** Add qty of a product, respecting the per-product cap. */
export function addToCart(cart: Cart, slug: Slug, qty: number): Cart {
  const current = cart.find((i) => i.slug === slug)?.qty ?? 0;
  return setQty(cart, slug, current + qty);
}

/** Set an exact qty for a product. 0 (or less) removes it. */
export function setQty(cart: Cart, slug: Slug, qty: number): Cart {
  const clean = clampQty(qty);
  const exists = cart.some((i) => i.slug === slug);
  if (clean === 0) return cart.filter((i) => i.slug !== slug);
  if (exists) return cart.map((i) => (i.slug === slug ? { slug, qty: clean } : i));
  return [...cart, { slug, qty: clean }];
}

export function cartCount(cart: Cart): number {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

/* ── Where to ship and in which currency ── */

export const PREFS_KEY = "plsfix-prefs-v1";

/** country "" = not chosen yet. */
export type Prefs = { currency: Currency; country: string };

/** First visit: Czech browsers start with Kč + Czechia, everyone else with €. */
export function defaultPrefs(language = ""): Prefs {
  return /^cs\b/i.test(language) ? { currency: "czk", country: "CZ" } : { currency: "eur", country: "" };
}

/** Same idea as sanitizeCart: whatever is stored, return something valid. */
export function sanitizePrefs(input: unknown, language = ""): Prefs {
  const fallback = defaultPrefs(language);
  let data = input;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return fallback;
    }
  }
  if (!data || typeof data !== "object") return fallback;
  const { currency, country } = data as Record<string, unknown>;
  return {
    currency: isCurrency(currency) ? currency : fallback.currency,
    country: country === "" || zoneForCountry(country) ? (country as string) : fallback.country,
  };
}
