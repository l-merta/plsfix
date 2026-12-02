/**
 * npm run stripe:check
 *
 * Checks that the Stripe side matches lib/config.ts:
 *  - every colourway's Price id exists, is active, is EUR and has the same amount
 *  - the shipping rate exists and is active
 * Run it with the same env vars as the server (e.g. `set -a; . ./.env; set +a`).
 */
import Stripe from "stripe";
import { PRODUCTS, formatEur } from "../lib/config";

async function main() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  const stripe = new Stripe(key);
  let problems = 0;
  const bad = (msg: string) => {
    problems++;
    console.log("  ✗ " + msg);
  };

  for (const p of PRODUCTS) {
    const id = process.env[p.stripePriceEnv];
    console.log(`${p.name} (${p.stripePriceEnv})`);
    if (!id) {
      bad("not set");
      continue;
    }
    try {
      const price = await stripe.prices.retrieve(id);
      if (!price.active) bad(`${id} is archived`);
      if (price.currency !== "eur") bad(`${id} is in ${price.currency}, expected eur`);
      if (price.unit_amount !== p.priceCents)
        bad(`${id} costs ${formatEur(price.unit_amount ?? 0)} in Stripe but ${formatEur(p.priceCents)} on the site`);
      else console.log(`  ✓ ${id} ${formatEur(price.unit_amount)}`);
    } catch (e) {
      bad(`${id} not found: ${(e as Error).message}`);
    }
  }

  const shr = process.env.STRIPE_SHIPPING_RATE;
  console.log("Shipping rate (STRIPE_SHIPPING_RATE)");
  if (!shr) bad("not set");
  else {
    try {
      const rate = await stripe.shippingRates.retrieve(shr);
      if (!rate.active) bad(`${shr} is archived`);
      else console.log(`  ✓ ${shr} ${formatEur(rate.fixed_amount?.amount ?? 0)}`);
    } catch (e) {
      bad(`${shr} not found: ${(e as Error).message}`);
    }
  }

  console.log(problems ? `\n${problems} problem(s) found.` : "\nAll good ✓");
  process.exit(problems ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
