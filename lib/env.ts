/**
 * Reads server-side settings from environment variables.
 * Never import this from a "use client" file.
 */
import { PRODUCTS } from "./config";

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
    "STRIPE_SHIPPING_RATE",
    ...PRODUCTS.map((p) => p.stripePriceEnv),
  ];
  return required.filter((name) => !process.env[name]);
}

export function stripePriceId(envName: string): string {
  return process.env[envName] ?? "";
}
