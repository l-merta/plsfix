/** Server-side checkout rules: these must never break. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { validateCheckout } from "@/lib/checkout";
import { COUNTRY_NAMES, PRODUCTS, SHOP, ZONES, formatMoney } from "@/lib/config";

const body = (items: unknown, extra: object = {}) => ({ items, country: "CZ", currency: "czk", consent: { terms: true }, ...extra });
const ok = (items: unknown, extra: object = {}) => validateCheckout(body(items, extra));
afterEach(() => vi.restoreAllMocks());

describe("validateCheckout", () => {
  it("accepts a normal multi-product cart", () => {
    const r = ok([{ slug: "green", qty: 1 }, { slug: "out-of-scope", qty: 2 }]);
    expect(r.ok && r.lines.map((l) => [l.product.slug, l.qty])).toEqual([["green", 1], ["out-of-scope", 2]]);
  });
  it("requires terms consent", () => {
    expect(ok([{ slug: "green", qty: 1 }], { consent: undefined })).toMatchObject({ ok: false, status: 400 });
    expect(ok([{ slug: "green", qty: 1 }], { consent: { terms: "yes" } })).toMatchObject({ ok: false });
  });
  it("rejects an empty cart", () => {
    expect(ok([])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects unknown slugs", () => {
    expect(ok([{ slug: "pink", qty: 1 }])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects quantities over the cap", () => {
    expect(ok([{ slug: "green", qty: SHOP.maxPerProduct + 1 }])).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects zero, negative, fractional and string quantities", () => {
    for (const qty of [0, -1, 1.5, "2", null]) expect(ok([{ slug: "green", qty }]).ok).toBe(false);
  });
  it("rejects the same product twice (would dodge the cap)", () => {
    expect(ok([{ slug: "green", qty: 3 }, { slug: "green", qty: 3 }])).toMatchObject({ ok: false });
  });
  it("ignores injected price fields", () => {
    const r = ok([{ slug: "green", qty: 1, price: 1, unit_amount: 1 }], { total: 1, subtotal: 1, freeShipping: true });
    expect(r).toMatchObject({ ok: true, subtotal: 65000, freeShipping: false });
  });
  it("rejects sold-out products", () => {
    vi.spyOn(PRODUCTS.find((p) => p.slug === "green")!, "soldOut", "get").mockReturnValue(true);
    expect(ok([{ slug: "green", qty: 1 }])).toMatchObject({ ok: false, status: 409 });
  });
  it("rejects countries we don't ship to", () => {
    for (const country of ["LT", "MT", "CY", "US", "GB", "cz", "", null, ["CZ"]])
      expect(ok([{ slug: "green", qty: 1 }], { country })).toMatchObject({ ok: false, status: 400 });
  });
  it("rejects other currencies", () => {
    for (const currency of ["usd", "CZK", "", null, undefined, "constructor"])
      expect(ok([{ slug: "green", qty: 1 }], { currency })).toMatchObject({ ok: false, status: 400 });
  });
  it("passes the newsletter choice through", () => {
    expect(ok([{ slug: "green", qty: 1 }], { consent: { terms: true, newsletter: true } })).toMatchObject({ newsletter: true });
  });
  it("rejects garbage bodies", () => {
    for (const b of [null, "x", 1, [], { items: "green" }]) expect(validateCheckout(b).ok).toBe(false);
  });
});

/** Section 11 of the client's handover ("Akceptační testy"). */
describe("client's acceptance table", () => {
  const hats = (n: number) =>
    ["green", "navy", "black"].map((slug, i) => ({ slug, qty: Math.min(3, Math.max(0, n - i * 3)) })).filter((l) => l.qty > 0);
  const total = (items: object[], country: string, currency: "czk" | "eur") => {
    const r = ok(items, { country, currency });
    if (!r.ok) return r.error;
    return r.subtotal + (r.freeShipping ? 0 : (r.zone.fallbackPrice[currency] ?? NaN));
  };
  it.each([
    [hats(1), "CZ", "czk", 739],
    [hats(2), "CZ", "czk", 1300],
    [[{ slug: "out-of-scope", qty: 1 }], "CZ", "czk", 1499],
    [hats(2), "SK", "czk", 1525],
    [hats(3), "SK", "czk", 1950],
    [hats(1), "DE", "czk", 1049],
    [hats(4), "DE", "czk", 2600],
    [hats(1), "FR", "czk", 1249],
    [hats(6), "FR", "czk", 3900],
    [hats(2), "CZ", "eur", 52],
    [hats(3), "SK", "eur", 78],
  ] as const)("%j to %s in %s = %i", (items, country, currency, expected) => {
    expect(total([...items], country, currency)).toBe(expected * 100);
  });
  it("refuses Lithuania", () => expect(total(hats(1), "LT", "czk")).toMatch(/don't ship/));
});

describe("config", () => {
  it("has a name for exactly the countries we ship to, each in one zone", () => {
    const all = ZONES.flatMap((z) => z.countries);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual(Object.keys(COUNTRY_NAMES).sort());
  });
  it("formats money", () => {
    expect(formatMoney(65000, "czk")).toBe("650\u00a0Kč");
    expect(formatMoney(2600, "eur")).toBe("€26");
    expect(formatMoney(2650, "eur")).toBe("€26.50");
  });
});
