/**
 * Integration tests: the real /api/checkout and webhook routes with a real
 * MySQL and a FAKE Stripe (nothing leaves this computer).
 *
 * Set TEST_DATABASE_URL to a THROWAWAY database (it gets migrated and its
 * orders/newsletters are deleted). Without it, these tests are skipped.
 *
 *   TEST_DATABASE_URL=mysql://root:root@127.0.0.1:3307/plsfix_test npm test
 */
import { NextRequest } from "next/server";
import Stripe from "stripe";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PRODUCTS, ZONES } from "@/lib/config";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;
Object.assign(process.env, {
  DEV_MODE: "false",
  SITE_URL: "https://shop.test",
  STRIPE_SECRET_KEY: "rk_test_fake",
  STRIPE_WEBHOOK_SECRET: "whsec_test",
  STRIPE_SHIPPING_FREE: "shr_free",
});
for (const p of PRODUCTS) process.env[p.stripePriceEnv] = `price_${p.slug}`;
for (const z of ZONES) process.env[z.stripeRateEnv] = `shr_${z.id}`;

/* ── Fake Stripe ── */
const realStripe = new Stripe("sk_test_fake");
const sessions = new Map<string, any>();
let priceOverride: number | null = null;
let failCreate = false;
let creates = 0;
// EUR shipping prices are made up here; the real ones are only in Stripe.
const EUR_SHIPPING: Record<string, number> = { shr_czechia: 400, shr_slovakia: 900, "shr_europe-standard": 1600, "shr_europe-extended": 2400, shr_free: 0 };
const fake = {
  webhooks: realStripe.webhooks,
  prices: {
    retrieve: async (id: string) => {
      const p = PRODUCTS.find((x) => `price_${x.slug}` === id)!;
      return { id, active: true, currency: "czk", unit_amount: priceOverride ?? p.price.czk, currency_options: { eur: { unit_amount: p.price.eur } } };
    },
  },
  shippingRates: {
    retrieve: async (id: string) => ({
      id,
      active: true,
      fixed_amount: {
        currency: "czk",
        amount: ZONES.find((z) => `shr_${z.id}` === id)?.fallbackPrice.czk ?? 0,
        currency_options: { eur: { amount: EUR_SHIPPING[id] } },
      },
    }),
  },
  checkout: {
    sessions: {
      create: async (params: any) => {
        creates++;
        if (failCreate) throw new Error("Stripe is down");
        const cur = params.currency as "czk" | "eur";
        const line_items = params.line_items.map((li: any) => {
          const p = PRODUCTS.find((x) => `price_${x.slug}` === li.price)!;
          return { quantity: li.quantity, amount_subtotal: p.price[cur] * li.quantity, price: { id: li.price, unit_amount: p.price.czk } };
        });
        const subtotal = line_items.reduce((s: number, l: any) => s + l.amount_subtotal, 0);
        const rate = (await fake.shippingRates.retrieve(params.shipping_options[0].shipping_rate)).fixed_amount;
        const shipping = cur === "czk" ? rate.amount : rate.currency_options.eur.amount;
        const id = `cs_test_${creates}_${Math.random().toString(36).slice(2)}`;
        sessions.set(id, {
          id,
          params,
          url: `https://checkout.stripe.test/${id}`,
          status: "open",
          payment_status: "unpaid",
          payment_intent: `pi_${id}`,
          currency: cur,
          amount_subtotal: subtotal,
          amount_total: subtotal + shipping,
          total_details: { amount_shipping: shipping },
          metadata: params.metadata,
          line_items: { data: line_items },
          customer_details: { email: "buyer@example.com", name: "Bea Buyer", phone: "+420123456789" },
          collected_information: {
            shipping_details: { name: "Bea Buyer", address: { line1: "Hlavní 1", postal_code: "11000", city: "Praha", country: "CZ" } },
          },
        });
        return sessions.get(id);
      },
      retrieve: async (id: string) => sessions.get(id),
      expire: async (id: string) => {
        if (sessions.get(id).status !== "open") throw new Error("not open");
        sessions.get(id).status = "expired";
      },
    },
  },
};
vi.mock("@/lib/stripe", () => ({ stripe: () => fake }));
const mails: { subject: string; text: string }[] = [];
vi.mock("@/lib/mail", () => ({ sendAdminMail: async (subject: string, text: string) => void mails.push({ subject, text }) }));

/* ── Helpers ── */
type Item = { slug: string; qty: number };
async function pay(items: Item[], opts: { country?: string; currency?: string; cookie?: string; newsletter?: boolean } = {}) {
  const { POST } = await import("@/app/api/checkout/route");
  const res = await POST(
    new NextRequest("https://shop.test/api/checkout", {
      method: "POST",
      headers: opts.cookie ? { cookie: `plsfix-checkout=${opts.cookie}` } : {},
      body: JSON.stringify({
        items,
        country: opts.country ?? "CZ",
        currency: opts.currency ?? "czk",
        consent: { terms: true, newsletter: opts.newsletter },
      }),
    }),
  );
  const data = await res.json();
  return { status: res.status, ...data, id: data.url?.split("/").pop() as string, cookie: res.cookies.get("plsfix-checkout")?.value };
}
async function webhook(type: string, session: { id: string; metadata?: object }, secret = "whsec_test") {
  const { POST } = await import("@/app/api/stripe/webhook/route");
  const payload = JSON.stringify({ id: "evt_1", object: "event", type, data: { object: { id: session.id, metadata: session.metadata } } });
  const signature = realStripe.webhooks.generateTestHeaderString({ payload, secret });
  return (await POST(new Request("https://shop.test/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": signature } }))).status;
}
function finish(id: string, paid = true) {
  const s = sessions.get(id);
  s.status = "complete";
  s.payment_status = paid ? "paid" : "unpaid";
  return s;
}
const getDb = async () => (await import("@/lib/db")).db;
const statusOf = async (id: string) => (await (await getDb()).checkoutAttempt.findUnique({ where: { stripeSessionId: id } }))?.status;
const GREEN = (qty = 1) => [{ slug: "green", qty }];
const setCap = (cap: number | null) => void (PRODUCTS.find((p) => p.slug === "green")!.stockCap = cap);

describe.skipIf(!url)("shop with a real DB and a fake Stripe", () => {
  beforeAll(async () => {
    const { execSync } = await import("node:child_process");
    execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "ignore" });
  }, 60_000);
  beforeEach(async () => {
    const db = await getDb();
    await db.order.deleteMany();
    await db.checkoutAttempt.deleteMany();
    await db.newsletter.deleteMany();
    (await import("@/lib/server/stripe-amounts"))._resetStripeCache();
    (await import("@/lib/rate-limit"))._resetRateLimit();
    sessions.clear();
    mails.length = 0;
    priceOverride = null;
    failCreate = false;
    creates = 0;
    setCap(null);
  });
  afterAll(async () => (await getDb()).$disconnect());

  it("opens a Stripe session with the right settings", async () => {
    const r = await pay(GREEN(1), { country: "SK", currency: "eur" });
    expect(r.status).toBe(200);
    expect(sessions.get(r.id).params).toMatchObject({
      currency: "eur",
      adaptive_pricing: { enabled: false },
      automatic_tax: { enabled: false },
      line_items: [{ price: "price_green", quantity: 1 }],
      shipping_options: [{ shipping_rate: "shr_slovakia" }],
      shipping_address_collection: { allowed_countries: ["SK"] },
      metadata: { source: "plsfix-webshop", shipping_country: "SK" },
      invoice_creation: { enabled: true, invoice_data: { footer: expect.stringContaining("23931281") } },
    });
    // No payment_method_types: the methods are managed in the Stripe Dashboard.
    expect(sessions.get(r.id).params).not.toHaveProperty("payment_method_types");
  });

  it("uses the free rate from the limit up", async () => {
    const r = await pay(GREEN(2), { country: "CZ", currency: "eur" });
    expect(sessions.get(r.id).amount_total).toBe(5200);
  });

  it("refuses to sell when Stripe's price differs from the site", async () => {
    priceOverride = 87500;
    expect(await pay(GREEN())).toMatchObject({ status: 503 });
    expect(creates).toBe(0);
    expect(mails[0].subject).toContain("refusing orders");
  });

  it("saves a paid order once, with amounts in the currency that was paid", async () => {
    const r = await pay([{ slug: "green", qty: 1 }, { slug: "out-of-scope", qty: 2 }], { currency: "eur", newsletter: true });
    const s = finish(r.id);
    const statuses = await Promise.all([webhook("checkout.session.completed", s), webhook("checkout.session.completed", s)]);
    expect(statuses).toEqual([200, 200]);
    expect(await webhook("checkout.session.completed", s)).toBe(200);

    const db = await getDb();
    const orders = await db.order.findMany({ include: { items: true } });
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ currency: "eur", amountTotal: 14600, amountShipping: 0, newsletter: true, phone: "+420123456789" });
    expect(orders[0].items.map((i) => [i.slug, i.qty, i.unitAmount])).toEqual([["green", 1, 2600], ["out-of-scope", 2, 6000]]);
    expect(await statusOf(r.id)).toBe("paid");
    expect(await db.newsletter.count()).toBe(1);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toContain("€146");
    expect(mails[0].text).not.toContain("⚠️");
  });

  it("lets only as many people through as there are pieces, even at the same moment", async () => {
    setCap(3);
    const results = await Promise.all(Array.from({ length: 12 }, () => pay(GREEN())));
    expect(results.filter((r) => r.status === 200)).toHaveLength(3);
    expect(results.filter((r) => r.status === 409)).toHaveLength(9);
  }, 30_000);

  it("says how many are left", async () => {
    setCap(2);
    expect(await pay(GREEN(3))).toMatchObject({ status: 409, error: "Only 2 × Pls Fix (Me) — Green left." });
  });

  it("counts paid orders, and returns pieces of refunded ones", async () => {
    setCap(1);
    const r = await pay(GREEN());
    await webhook("checkout.session.completed", finish(r.id));
    expect((await pay(GREEN())).status).toBe(409);
    await (await getDb()).order.updateMany({ data: { status: "refunded" } });
    expect((await pay(GREEN())).status).toBe(200);
  });

  it("gives the pieces back when the checkout expires", async () => {
    setCap(1);
    const r = await pay(GREEN());
    expect((await pay(GREEN())).status).toBe(409);
    await webhook("checkout.session.expired", sessions.get(r.id));
    expect(await statusOf(r.id)).toBe("released");
    expect((await pay(GREEN())).status).toBe(200);
  });

  it("gives the pieces back when Stripe is down", async () => {
    setCap(1);
    failCreate = true;
    expect((await pay(GREEN())).status).toBe(502);
    failCreate = false;
    expect((await pay(GREEN())).status).toBe(200);
  });

  it("holds the pieces while a slow payment is on its way", async () => {
    setCap(1);
    const r = await pay(GREEN());
    await webhook("checkout.session.completed", finish(r.id, false));
    expect(await statusOf(r.id)).toBe("processing");
    expect(await (await getDb()).order.count()).toBe(0);
    expect((await pay(GREEN())).status).toBe(409);
    await webhook("checkout.session.async_payment_succeeded", finish(r.id, true));
    expect(await statusOf(r.id)).toBe("paid");
    expect(await (await getDb()).order.count()).toBe(1);
  });

  it("gives the pieces back when a slow payment fails", async () => {
    setCap(1);
    const r = await pay(GREEN());
    const s = finish(r.id, false);
    await webhook("checkout.session.completed", s);
    await webhook("checkout.session.async_payment_failed", s);
    expect(await statusOf(r.id)).toBe("released");
    expect((await pay(GREEN())).status).toBe(200);
  });

  it("never releases a paid order, even if events arrive in the wrong order", async () => {
    const r = await pay(GREEN());
    const s = finish(r.id);
    await webhook("checkout.session.completed", s);
    await webhook("checkout.session.expired", s);
    await webhook("checkout.session.async_payment_failed", s);
    expect(await statusOf(r.id)).toBe("paid");
  });

  it("warns when money arrives for pieces that were already sold to somebody else", async () => {
    setCap(1);
    const a = await pay(GREEN());
    await webhook("checkout.session.expired", sessions.get(a.id));
    const b = await pay(GREEN());
    await webhook("checkout.session.completed", finish(b.id));
    await webhook("checkout.session.completed", finish(a.id));
    expect(mails.at(-1)!.text).toContain("over its stock limit");
  });

  it("returns to the same Stripe page when the same cart is paid again", async () => {
    setCap(1);
    const first = await pay(GREEN());
    const again = await pay(GREEN(), { cookie: first.cookie });
    expect(again.url).toBe(first.url);
    expect(creates).toBe(1);
  });

  it("replaces the old checkout when the cart changed, freeing its pieces", async () => {
    setCap(2);
    const first = await pay(GREEN(1));
    const second = await pay(GREEN(2), { cookie: first.cookie });
    expect(second.status).toBe(200);
    expect(sessions.get(first.id).status).toBe("expired");
    expect(await statusOf(first.id)).toBe("released");
  });

  it("cleans up after webhooks that never arrived", async () => {
    setCap(2);
    const lost = await pay(GREEN());
    const paid = await pay(GREEN());
    sessions.get(lost.id).status = "expired";
    finish(paid.id);
    await (await getDb()).checkoutAttempt.updateMany({ data: { expiresAt: new Date(Date.now() - 120_000) } });
    expect((await pay(GREEN())).status).toBe(200);
    expect(await statusOf(lost.id)).toBe("released");
    expect(await statusOf(paid.id)).toBe("paid");
    expect(await (await getDb()).order.count()).toBe(1);
  });

  it("ignores payments from the old Payment Links", async () => {
    expect(await webhook("checkout.session.completed", { id: "cs_old_link", metadata: {} })).toBe(200);
    expect(await (await getDb()).order.count()).toBe(0);
  });

  it("rejects a webhook with a wrong signature", async () => {
    const r = await pay(GREEN());
    expect(await webhook("checkout.session.completed", finish(r.id), "whsec_wrong")).toBe(400);
    expect(await (await getDb()).order.count()).toBe(0);
  });
});
