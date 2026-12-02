/**
 * SHOP CONFIG — the single source of truth.
 *
 * Everything the shop needs to know about the drop lives here: the products,
 * their prices, the deadline, the per-order cap, shipping. Both the pages
 * (what people see) and the API (what Stripe charges) read from this file,
 * so the two can never disagree.
 *
 * Secrets (Stripe keys, DB password, SMTP) are NOT here — they come from
 * environment variables, see `.env.example`.
 */

export type Slug = "green" | "navy" | "black";

export type Product = {
  slug: Slug;
  /** Short colour name shown on cards, e.g. "Green". */
  colour: string;
  /** Full display name, e.g. "Pls Fix (Me) — Green". Stored on orders. */
  name: string;
  /** Nickname from the product page, e.g. "Bruce". Empty for black. */
  nickname: string;
  /**
   * Price in euro CENTS (3500 = €35.00). Only used for DISPLAY.
   * What Stripe actually charges is the Stripe Price behind `stripePriceEnv`,
   * so keep both in sync (`npm run stripe:check` compares them).
   */
  priceCents: number;
  /** Name of the env variable holding this colourway's Stripe Price id (price_…). */
  stripePriceEnv: string;
  /** Flip to true to stop selling this colourway. */
  soldOut: boolean;
  /**
   * How many hats of this colour may be sold in total for the drop.
   * The API refuses checkouts that would go over it. null = no limit.
   */
  stockCap: number | null;
};

export const PRODUCTS: Product[] = [
  {
    slug: "green",
    colour: "Green",
    name: "Pls Fix (Me) — Green",
    nickname: "Bruce",
    priceCents: 3500,
    stripePriceEnv: "STRIPE_PRICE_GREEN",
    soldOut: false,
    stockCap: null,
  },
  {
    slug: "navy",
    colour: "Navy",
    name: "Pls Fix (Me) — Navy",
    nickname: "James",
    priceCents: 3500,
    stripePriceEnv: "STRIPE_PRICE_NAVY",
    soldOut: false,
    stockCap: null,
  },
  {
    slug: "black",
    colour: "Black",
    name: "Pls Fix (Me) — Black",
    nickname: "",
    priceCents: 3500,
    stripePriceEnv: "STRIPE_PRICE_BLACK",
    soldOut: false,
    stockCap: null,
  },
];

export const SHOP = {
  /** When pre-orders close. Europe/Prague local time. */
  dropDeadline: "2026-10-15T23:59:59+02:00",
  /** Max hats of ONE colour in a single order. */
  maxPerColourway: 3,
  /** Flat shipping, shown in the cart. The real amount is the Stripe shipping rate (shr_…). */
  shippingCents: 590,
  /** Countries Stripe Checkout lets people ship to. */
  shippingCountries: ["DE", "AT", "NL"] as const,
  currency: "eur",
} as const;

export const SLUGS = PRODUCTS.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function formatEur(cents: number): string {
  return "€" + (cents / 100).toFixed(2);
}

export function isDropClosed(now: Date = new Date()): boolean {
  return now.getTime() > new Date(SHOP.dropDeadline).getTime();
}

/** "15 October 2026" — same format the old site used. */
export function formatDropDate(): string {
  return new Date(SHOP.dropDeadline).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Prague",
  });
}
