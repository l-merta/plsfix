/**
 * Integration test for saving orders from the Stripe webhook.
 * Needs a real MySQL: set TEST_DATABASE_URL to a THROWAWAY database
 * (it gets migrated and its orders/newsletters are deleted).
 * Without it, the test is skipped. Stripe itself is faked.
 *
 *   TEST_DATABASE_URL=mysql://root:root@127.0.0.1:3307/plsfix_test npm test
 */
import { beforeAll, describe, expect, it, vi } from "vitest";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;
process.env.STRIPE_PRICE_GREEN = "price_green";
process.env.STRIPE_PRICE_NAVY = "price_navy";
process.env.STRIPE_PRICE_BLACK = "price_black";

const fakeSession = {
  id: "cs_test_123",
  payment_status: "paid",
  payment_intent: "pi_123",
  amount_subtotal: 10500,
  amount_total: 11090,
  currency: "eur",
  total_details: { amount_shipping: 590 },
  customer_details: { email: "buyer@example.com", name: "Bea Buyer", phone: null },
  collected_information: {
    shipping_details: { name: "Bea Buyer", address: { line1: "Hauptstr. 1", postal_code: "10115", city: "Berlin", country: "DE" } },
  },
  metadata: { newsletter: "true", terms_consent_at: "2026-09-01T10:00:00.000Z" },
  line_items: {
    data: [
      { quantity: 1, description: "Green", price: { id: "price_green", unit_amount: 3500 } },
      { quantity: 2, description: "Black", price: { id: "price_black", unit_amount: 3500 } },
    ],
  },
};

vi.mock("@/lib/stripe", () => ({
  stripe: () => ({ checkout: { sessions: { retrieve: async () => fakeSession } } }),
}));
const sent: string[] = [];
vi.mock("@/lib/mail", () => ({ sendAdminMail: async (subject: string) => void sent.push(subject) }));

describe.skipIf(!url)("recordPaidSession (real DB)", () => {
  beforeAll(async () => {
    const { execSync } = await import("node:child_process");
    execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "ignore" });
    const { db } = await import("@/lib/db");
    await db.order.deleteMany();
    await db.newsletter.deleteMany();
  }, 60_000);

  it("saves the order once, even if Stripe sends the event twice", async () => {
    const { recordPaidSession } = await import("@/lib/server/record-order");
    const { db } = await import("@/lib/db");

    expect(await recordPaidSession("cs_test_123")).toBe("created");
    expect(await recordPaidSession("cs_test_123")).toBe("duplicate");
    // Two deliveries at the very same time:
    await db.order.deleteMany();
    const both = await Promise.all([recordPaidSession("cs_test_123"), recordPaidSession("cs_test_123")]);
    expect(both.sort()).toEqual(["created", "duplicate"]);

    const orders = await db.order.findMany({ include: { items: true } });
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ email: "buyer@example.com", amountTotal: 11090, amountShipping: 590, newsletter: true });
    expect(orders[0].items.map((i) => [i.slug, i.qty])).toEqual([["green", 1], ["black", 2]]);
    expect(await db.newsletter.count({ where: { email: "buyer@example.com" } })).toBe(1);
    expect(sent.filter((s) => s.includes("New Pls Fix order"))).toHaveLength(2);
    await db.$disconnect();
  });
});
