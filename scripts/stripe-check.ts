/**
 * npm run stripe:check
 *
 * Checks that the Stripe side matches lib/config.ts:
 *  - every product's Price id exists, is active and has the same CZK + EUR amount
 *  - every shipping rate exists, is active and has a CZK + EUR amount
 *  - no product still has draft texts
 * It only reads, it never changes anything in Stripe.
 * Run it with the same env vars as the server (e.g. `set -a; . ./.env; set +a`).
 */
import { CURRENCIES, FREE_SHIPPING_ENV, PRODUCTS, ZONES, formatMoney } from "../lib/config";
import { CONTENT } from "../lib/product-content";
import { priceAmount, shippingAmount } from "../lib/server/stripe-amounts";

let problems = 0;
const good = (msg: string) => console.log("  ✓ " + msg);
const bad = (msg: string) => {
  problems++;
  console.log("  ✗ " + msg);
};

async function check(envName: string, title: string, run: (id: string) => Promise<void>) {
  console.log(`${title} (${envName})`);
  const id = process.env[envName];
  if (!id) return bad("not set");
  try {
    await run(id);
  } catch (e) {
    bad(`${id}: ${(e as Error).message}`);
  }
}

async function main() {
  for (const p of PRODUCTS) {
    await check(p.stripePriceEnv, p.name, async (id) => {
      for (const c of CURRENCIES) {
        const amount = await priceAmount(id, c);
        const site = formatMoney(p.price[c], c);
        if (amount === null) bad(`${id} is archived or has no ${c.toUpperCase()} price`);
        else if (amount !== p.price[c]) bad(`${id} costs ${formatMoney(amount, c)} in Stripe but ${site} on the site`);
        else good(site);
      }
    });
    if (CONTENT[p.slug].draft) bad("still has DRAFT texts/photos in lib/product-content.ts");
  }

  const rates = [
    ...ZONES.map((z) => ({ env: z.stripeRateEnv, title: `Shipping: ${z.id}`, expected: z.fallbackPrice })),
    { env: FREE_SHIPPING_ENV, title: "Shipping: free", expected: { czk: 0, eur: 0 } },
  ];
  for (const r of rates) {
    await check(r.env, r.title, async (id) => {
      for (const c of CURRENCIES) {
        const amount = await shippingAmount(id, c);
        const expected = r.expected[c];
        if (amount === null) bad(`${id} is archived or has no ${c.toUpperCase()} price`);
        else if (expected !== null && amount !== expected)
          bad(`${id} costs ${formatMoney(amount, c)} in Stripe, expected ${formatMoney(expected, c)}`);
        else good(formatMoney(amount, c) + (expected === null ? "  ← not in the handover, pls confirm with the client" : ""));
      }
    });
  }

  console.log(problems ? `\n${problems} problem(s) found.` : "\nAll good ✓");
  process.exit(problems ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
