/** Server-side checkout rules: these must never break. */
import { describe, expect, it, vi } from "vitest";
import { validateCheckout } from "@/lib/checkout";
import { PRODUCTS, SHOP } from "@/lib/config";

const BEFORE = new Date(new Date(SHOP.dropDeadline).getTime() - 86_400_000);
const AFTER = new Date(new Date(SHOP.dropDeadline).getTime() + 1000);
const ok = (items: unknown, extra: object = {}) => validateCheckout({ items, consent: { terms: true }, ...extra }, { now: BEFORE });

describe("validateCheckout", () => {
  it("accepts a normal multi-colour cart", () => {
    const r = ok([{ slug: "green", qty: 1 }, { slug: "black", qty: 2 }]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines.map((l) => [l.product.slug, l.qty])).toEqual([["green", 1], ["black", 2]]);
  });
  it("rejects after the deadline", () => {
    const r = validateCheckout({ items: [{ slug: "green", qty: 1 }], consent: { terms: true } }, { now: AFTER });
    expect(r).toMatchObject({ ok: false, status: 410 });
  });
  it("requires terms consent", () => {
    expect(validateCheckout({ items: [{ slug: "green", qty: 1 }] }, { now: BEFORE })).toMatchObject({ ok: false, status: 400 });
    expect(validateCheckout({ items: [{ slug: "green", qty: 1 }], consent: { terms: "yes" } }, { now: BEFORE })).toMatchObject({ ok: false });
  });
  it("rejects an empty cart", () => {
    expect(ok([])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects unknown slugs", () => {
    expect(ok([{ slug: "pink", qty: 1 }])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects quantities over the cap", () => {
    expect(ok([{ slug: "green", qty: SHOP.maxPerColourway + 1 }])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects zero, negative, fractional and string quantities", () => {
    for (const qty of [0, -1, 1.5, "2", null]) expect(ok([{ slug: "green", qty }]).ok).toBe(false);
  });
  it("rejects the same colour twice (would dodge the cap)", () => {
    expect(ok([{ slug: "green", qty: 3 }, { slug: "green", qty: 3 }])).toMatchObject({ ok: false });
  });
  it("ignores injected price fields", () => {
    const r = ok([{ slug: "green", qty: 1, price: 1, unit_amount: 1 }], { total: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].product.priceCents).toBe(PRODUCTS[0].priceCents);
  });
  it("rejects sold-out colourways", () => {
    const green = PRODUCTS.find((p) => p.slug === "green")!;
    vi.spyOn(green, "soldOut", "get").mockReturnValue(true);
    expect(ok([{ slug: "green", qty: 1 }])).toMatchObject({ ok: false, status: 409 });
    vi.restoreAllMocks();
  });
  it("respects the stock cap", () => {
    const navy = PRODUCTS.find((p) => p.slug === "navy")!;
    const before = navy.stockCap;
    navy.stockCap = 10;
    const check = (sold: number, qty: number) =>
      validateCheckout({ items: [{ slug: "navy", qty }], consent: { terms: true } }, { now: BEFORE, sold: { navy: sold } });
    expect(check(7, 3).ok).toBe(true);
    expect(check(8, 3)).toMatchObject({ ok: false, status: 409 });
    expect(check(10, 1)).toMatchObject({ ok: false, status: 409 });
    navy.stockCap = before;
  });
  it("passes the newsletter choice through", () => {
    const r = validateCheckout({ items: [{ slug: "green", qty: 1 }], consent: { terms: true, newsletter: true } }, { now: BEFORE });
    expect(r.ok && r.newsletter).toBe(true);
  });
  it("rejects garbage bodies", () => {
    for (const b of [null, "x", 1, [], { items: "green" }]) expect(validateCheckout(b, { now: BEFORE }).ok).toBe(false);
  });
});
