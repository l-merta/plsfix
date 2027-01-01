/**
 * Reads prices and shipping rates from Stripe, in the currency we need.
 *
 * Each Stripe Price / Shipping rate has one main currency plus optional extra
 * ones (`currency_options`), so we look in both places. Answers are remembered
 * for 5 minutes so we don't ask Stripe on every page view.
 */
import { FREE_SHIPPING_ENV, ZONES, type Currency, type Zone } from "@/lib/config";
import type { ValidCheckout } from "@/lib/checkout";
import { stripeId } from "@/lib/env";
import { stripe } from "@/lib/stripe";

const TTL_MS = 5 * 60_000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as Promise<T>;
  const value = load();
  cache.set(key, { at: Date.now(), value });
  // Don't remember failures.
  value.catch(() => cache.delete(key));
  return value;
}

export function _resetStripeCache() {
  cache.clear();
}

export async function priceAmount(priceId: string, currency: Currency): Promise<number | null> {
  const price = await cached(priceId, () => stripe().prices.retrieve(priceId, { expand: ["currency_options"] }));
  if (!price.active) return null;
  return (price.currency === currency ? price.unit_amount : price.currency_options?.[currency]?.unit_amount) ?? null;
}

export async function shippingAmount(rateId: string, currency: Currency): Promise<number | null> {
  const rate = await cached(rateId, () =>
    stripe().shippingRates.retrieve(rateId, { expand: ["fixed_amount.currency_options"] }),
  );
  if (!rate.active || !rate.fixed_amount) return null;
  const fixed = rate.fixed_amount;
  return (fixed.currency === currency ? fixed.amount : fixed.currency_options?.[currency]?.amount) ?? null;
}

/**
 * Makes sure Stripe will charge what the site showed, and finds the shipping
 * price. Throws (and the sale is refused) if anything doesn't match.
 */
export async function verifyAmounts(check: ValidCheckout): Promise<{ rateId: string; shipping: number }> {
  const rateId = stripeId(check.freeShipping ? FREE_SHIPPING_ENV : check.zone.stripeRateEnv);
  const [shipping] = await Promise.all([
    shippingAmount(rateId, check.currency),
    ...check.lines.map(async ({ product }) => {
      const amount = await priceAmount(stripeId(product.stripePriceEnv), check.currency);
      const expected = product.price[check.currency];
      if (amount !== expected)
        throw new Error(`${product.stripePriceEnv}: Stripe has ${amount} ${check.currency}, the site shows ${expected}`);
    }),
  ]);
  if (shipping === null) throw new Error(`Shipping rate ${rateId} is archived or has no ${check.currency} price`);
  if (check.freeShipping && shipping !== 0) throw new Error(`${FREE_SHIPPING_ENV} costs ${shipping}, expected 0`);
  return { rateId, shipping };
}

export type ShippingPrices = Record<Zone["id"], Record<Currency, number | null>>;

/** Shipping prices for the cart. Falls back to lib/config.ts if Stripe can't answer. */
export async function shippingPrices(): Promise<ShippingPrices> {
  const one = async (zone: Zone, currency: Currency) => {
    const id = stripeId(zone.stripeRateEnv);
    if (!id || !process.env.STRIPE_SECRET_KEY) return zone.fallbackPrice[currency];
    try {
      return (await shippingAmount(id, currency)) ?? zone.fallbackPrice[currency];
    } catch (err) {
      console.error(`[shipping] could not read ${zone.stripeRateEnv}`, err);
      return zone.fallbackPrice[currency];
    }
  };
  const entries = await Promise.all(
    ZONES.map(async (z) => [z.id, { czk: await one(z, "czk"), eur: await one(z, "eur") }] as const),
  );
  return Object.fromEntries(entries) as ShippingPrices;
}
