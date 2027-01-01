/**
 * CHECKOUT RULES — pure functions, no database and no Stripe.
 *
 * The browser sends just `{ items: [{ slug, qty }], country, currency, consent }`.
 * We decide everything else (prices, names, shipping) from lib/config.ts.
 * Any extra fields such as `price` are simply ignored.
 *
 * Stock is checked separately, in lib/server/reservations.ts, because that
 * needs the database.
 */
import { PRODUCTS, SHOP, getProduct, isCurrency, zoneForCountry, type Currency, type Product, type Zone } from "./config";

/** Written into every Stripe session we create, so the webhook can tell ours apart. */
export const CHECKOUT_SOURCE = "plsfix-webshop";

export type ValidLine = { product: Product; qty: number };

export type ValidCheckout = {
  ok: true;
  lines: ValidLine[];
  country: string;
  currency: Currency;
  zone: Zone;
  /** Price of the goods, without shipping. */
  subtotal: number;
  freeShipping: boolean;
  newsletter: boolean;
};

export type CheckoutCheck = ValidCheckout | { ok: false; status: number; error: string };

export function subtotalOf(lines: ValidLine[], currency: Currency): number {
  return lines.reduce((sum, l) => sum + l.product.price[currency] * l.qty, 0);
}

export function hasFreeShipping(subtotal: number, zone: Zone, currency: Currency): boolean {
  return subtotal >= zone.freeFrom[currency];
}

export function validateCheckout(body: unknown): CheckoutCheck {
  const fail = (status: number, error: string): CheckoutCheck => ({ ok: false, status, error });

  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "Invalid request.");

  const { items, consent, country, currency } = body as Record<string, unknown>;
  const terms = consent && typeof consent === "object" ? (consent as Record<string, unknown>).terms : undefined;
  if (terms !== true) return fail(400, "You need to accept the Terms & Conditions and Privacy Policy.");
  const newsletter = (consent as Record<string, unknown>).newsletter === true;

  if (!isCurrency(currency)) return fail(400, "Choose CZK or EUR.");
  const zone = zoneForCountry(country);
  if (!zone) return fail(400, "Sorry, we don't ship to this country.");

  if (!Array.isArray(items) || items.length === 0) return fail(400, "Your cart is empty.");
  if (items.length > PRODUCTS.length) return fail(400, "Too many items.");

  const seen = new Set<string>();
  const lines: ValidLine[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== "object") return fail(400, "Invalid item.");
    const { slug, qty } = raw as Record<string, unknown>;
    const product = typeof slug === "string" ? getProduct(slug) : undefined;
    if (!product) return fail(400, "Unknown product.");
    if (seen.has(product.slug)) return fail(400, "Duplicate product.");
    seen.add(product.slug);
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) return fail(400, "Invalid quantity.");
    if (qty > SHOP.maxPerProduct) return fail(400, `Max ${SHOP.maxPerProduct} × ${product.name} per order.`);
    if (product.soldOut) return fail(409, `${product.name} is sold out.`);
    lines.push({ product, qty });
  }

  const subtotal = subtotalOf(lines, currency);
  return {
    ok: true,
    lines,
    country: country as string,
    currency,
    zone,
    subtotal,
    freeShipping: hasFreeShipping(subtotal, zone, currency),
    newsletter,
  };
}
