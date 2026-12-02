/**
 * CHECKOUT VALIDATION — pure function, runs on the server only.
 *
 * The browser sends just `{ items: [{ slug, qty }], consent }`.
 * We decide everything else (prices, names, shipping) from lib/config.ts.
 * Any extra fields such as `price` are simply ignored.
 */
import { PRODUCTS, SHOP, getProduct, isDropClosed, type Product } from "./config";

export type ValidLine = { product: Product; qty: number };

export type CheckoutCheck =
  | { ok: true; lines: ValidLine[]; newsletter: boolean }
  | { ok: false; status: number; error: string };

export type StockInfo = Partial<Record<string, number>>; // slug -> already sold

export function validateCheckout(
  body: unknown,
  opts: { now?: Date; sold?: StockInfo } = {},
): CheckoutCheck {
  const fail = (status: number, error: string): CheckoutCheck => ({ ok: false, status, error });

  if (isDropClosed(opts.now)) return fail(410, "Orders for this drop are closed.");
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "Invalid request.");

  const { items, consent } = body as Record<string, unknown>;
  const terms = consent && typeof consent === "object" ? (consent as Record<string, unknown>).terms : undefined;
  if (terms !== true) return fail(400, "You need to accept the Terms & Conditions and Privacy Policy.");
  const newsletter = (consent as Record<string, unknown>).newsletter === true;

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
    if (qty > SHOP.maxPerColourway)
      return fail(400, `Max ${SHOP.maxPerColourway} hats per colour per order.`);
    if (product.soldOut) return fail(409, `${product.name} is sold out.`);
    if (product.stockCap !== null) {
      const sold = opts.sold?.[product.slug] ?? 0;
      const left = product.stockCap - sold;
      if (qty > left) {
        return fail(409, left > 0 ? `Only ${left} × ${product.name} left.` : `${product.name} is sold out.`);
      }
    }
    lines.push({ product, qty });
  }
  return { ok: true, lines, newsletter };
}
