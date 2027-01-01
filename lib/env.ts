/**
 * Reads server-side settings from environment variables.
 * Never import this from a "use client" file.
 */
import { FREE_SHIPPING_ENV, PRODUCTS, ZONES } from "./config";

export function isDevMode(): boolean {
  return process.env.DEV_MODE === "true";
}

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Returns the names of required Stripe settings that are missing. */
export function missingStripeConfig(): string[] {
  const required = [
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    ...PRODUCTS.map((p) => p.stripePriceEnv),
    ...ZONES.map((z) => z.stripeRateEnv),
    FREE_SHIPPING_ENV,
  ];
  return required.filter((name) => !process.env[name]);
}

/** A Stripe id (price_… / shr_…) from the environment. */
export function stripeId(envName: string): string {
  return process.env[envName] ?? "";
}
