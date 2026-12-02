import Stripe from "stripe";

let client: Stripe | null = null;

/** One shared Stripe client. Throws if the key isn't set. */
export function stripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    client = new Stripe(key);
  }
  return client;
}
