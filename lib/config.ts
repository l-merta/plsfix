/**
 * SHOP CONFIG — the single source of truth.
 *
 * Everything the shop needs to know lives here: the products,
 * their prices, the stock, the per-order cap, shipping. Both the pages
 * (what people see) and the API (what Stripe charges) read from this file,
 * so the two can never disagree.
 *
 * Secrets (Stripe keys, DB password, SMTP) are NOT here — they come from
 * environment variables, see `.env.example`.
 */

export type Slug = "green" | "navy" | "black" | "out-of-scope";

export const CURRENCIES = ["czk", "eur"] as const;
export type Currency = (typeof CURRENCIES)[number];
/** An amount in both currencies, in the smallest unit: 65000 = 650 Kč, 2600 = €26. */
export type Money = Record<Currency, number>;

export type Product = {
  slug: Slug;
  /** Short name shown on chips and buttons, e.g. "Green". */
  colour: string;
  /** Full display name, e.g. "Pls Fix (Me) — Green". Stored on orders. */
  name: string;
  /** Nickname from the product page, e.g. "Bruce". Can be empty. */
  nickname: string;
  /**
   * What the site shows. What Stripe charges is the Stripe Price behind
   * `stripePriceEnv`. If the two differ, checkout refuses to sell the product
   * (so nobody pays a different price than they saw). Check with `npm run stripe:check`.
   */
  price: Money;
  /** Name of the env variable holding this product's Stripe Price id (price_…). */
  stripePriceEnv: string;
  /** Flip to true to stop selling this product. */
  soldOut: boolean;
  /**
   * How many pieces may be sold IN TOTAL (all orders ever made on this site).
   * Paid orders and carts that are being paid right now are subtracted
   * automatically. null = no limit. Restocked 20 more? Raise the number by 20.
   */
  stockCap: number | null;
};

const HAT_PRICE: Money = { czk: 65000, eur: 2600 };

export const PRODUCTS: Product[] = [
  {
    slug: "green",
    colour: "Green",
    name: "Pls Fix (Me) — Green",
    nickname: "Bruce",
    price: HAT_PRICE,
    stripePriceEnv: "STRIPE_PRICE_GREEN",
    soldOut: false,
    stockCap: null,
  },
  {
    slug: "navy",
    colour: "Navy",
    name: "Pls Fix (Me) — Navy",
    nickname: "James",
    price: HAT_PRICE,
    stripePriceEnv: "STRIPE_PRICE_NAVY",
    soldOut: false,
    stockCap: null,
  },
  {
    slug: "black",
    colour: "Black",
    name: "Pls Fix (Me) — Black",
    nickname: "Final_v7",
    price: HAT_PRICE,
    stripePriceEnv: "STRIPE_PRICE_BLACK",
    soldOut: false,
    stockCap: null,
  },
  {
    slug: "out-of-scope",
    colour: "Out of scope",
    name: "Pls Fix (Me) — Out of scope",
    nickname: "",
    price: { czk: 149900, eur: 6000 },
    stripePriceEnv: "STRIPE_PRICE_OUT_OF_SCOPE",
    soldOut: false,
    stockCap: null,
  },
];

export type Zone = {
  id: "czechia" | "slovakia" | "europe-standard" | "europe-extended";
  /** ISO country codes that belong to this zone. */
  countries: readonly string[];
  /** Name of the env variable holding the Stripe shipping rate id (shr_…). */
  stripeRateEnv: string;
  /**
   * Shipping price, used only when Stripe can't be asked. The real amount is
   * read from the Stripe shipping rate. null = unknown: the client's handover
   * doesn't list the EUR amounts, and we must not guess them from an exchange rate.
   */
  fallbackPrice: Record<Currency, number | null>;
  /** Shipping is free when the goods cost at least this much. */
  freeFrom: Money;
};

/** LT, MT, CY and everything outside the EU are left out on purpose. */
export const ZONES: Zone[] = [
  {
    id: "czechia",
    countries: ["CZ"],
    stripeRateEnv: "STRIPE_SHIPPING_CZECHIA",
    fallbackPrice: { czk: 8900, eur: null },
    freeFrom: { czk: 130000, eur: 5200 },
  },
  {
    id: "slovakia",
    countries: ["SK"],
    stripeRateEnv: "STRIPE_SHIPPING_SLOVAKIA",
    fallbackPrice: { czk: 22500, eur: null },
    freeFrom: { czk: 165000, eur: 7800 },
  },
  {
    id: "europe-standard",
    countries: ["DE", "AT", "PL", "HU", "BE", "NL", "LU", "DK", "HR", "SI", "RO", "EE", "LV"],
    stripeRateEnv: "STRIPE_SHIPPING_EUROPE_STANDARD",
    fallbackPrice: { czk: 39900, eur: null },
    freeFrom: { czk: 260000, eur: 10400 },
  },
  {
    id: "europe-extended",
    countries: ["FR", "IT", "ES", "PT", "IE", "BG", "FI", "SE", "GR"],
    stripeRateEnv: "STRIPE_SHIPPING_EUROPE_EXTENDED",
    fallbackPrice: { czk: 59900, eur: null },
    freeFrom: { czk: 390000, eur: 15600 },
  },
];

/** The 0 Kč / €0 shipping rate used once an order reaches `freeFrom`. */
export const FREE_SHIPPING_ENV = "STRIPE_SHIPPING_FREE";

export const COUNTRY_NAMES: Record<string, string> = {
  AT: "Austria", BE: "Belgium", BG: "Bulgaria", HR: "Croatia", CZ: "Czechia", DK: "Denmark", EE: "Estonia",
  FI: "Finland", FR: "France", DE: "Germany", GR: "Greece", HU: "Hungary", IE: "Ireland", IT: "Italy",
  LV: "Latvia", LU: "Luxembourg", NL: "Netherlands", PL: "Poland", PT: "Portugal", RO: "Romania",
  SK: "Slovakia", SI: "Slovenia", ES: "Spain", SE: "Sweden",
};

export const SHOP = {
  /** Max pieces of ONE product in a single order. */
  maxPerProduct: 3,
  /** How long a checkout (and the stock it holds) stays open. Stripe's minimum is 30. */
  checkoutMinutes: 31,
} as const;

/** Printed at the bottom of every invoice. Source: the client's handover. */
export const INVOICE_FOOTER = [
  "SmartShark Tech, s.r.o., Na Rejdišti 70/14, 288 02 Nymburk, Czech Republic",
  "IČO: 23931281. Zapsáno v obchodním rejstříku, Městský soud v Praze, oddíl C, vložka 435168.",
  "Nejsme plátci DPH. / Not registered for VAT.",
].join("\n");

export const SLUGS = PRODUCTS.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function zoneForCountry(country: unknown): Zone | undefined {
  return typeof country === "string" ? ZONES.find((z) => z.countries.includes(country)) : undefined;
}

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

/** 65000 czk → "650 Kč", 2600 eur → "€26", 2650 eur → "€26.50". */
export function formatMoney(amount: number, currency: string): string {
  const value = amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2);
  if (currency === "czk") return `${value.replace(".", ",")}\u00a0Kč`;
  if (currency === "eur") return `€${value}`;
  return `${value} ${currency.toUpperCase()}`;
}
