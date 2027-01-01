/**
 * Cart tests. The old site had 23 cart tests that only ran on macOS (osascript);
 * these cover the same ground with vitest and run anywhere: `npm test`.
 */
import { describe, expect, it } from "vitest";
import { addToCart, cartCount, clampQty, defaultPrefs, sanitizeCart, sanitizePrefs, setQty } from "@/lib/cart";
import { SHOP } from "@/lib/config";

const MAX = SHOP.maxPerProduct;

describe("sanitizeCart — survives corrupt / hostile localStorage", () => {
  it("returns [] for null, undefined, numbers, objects", () => {
    for (const v of [null, undefined, 42, true, {}, { slug: "green", qty: 1 }]) expect(sanitizeCart(v)).toEqual([]);
  });
  it("returns [] for broken JSON", () => {
    expect(sanitizeCart("{not json")).toEqual([]);
    expect(sanitizeCart("")).toEqual([]);
  });
  it("parses a valid JSON string", () => {
    expect(sanitizeCart('[{"slug":"navy","qty":2}]')).toEqual([{ slug: "navy", qty: 2 }]);
  });
  it("drops unknown slugs", () => {
    expect(sanitizeCart([{ slug: "pink", qty: 1 }, { slug: "green", qty: 1 }])).toEqual([{ slug: "green", qty: 1 }]);
  });
  it("drops non-string slugs", () => {
    expect(sanitizeCart([{ slug: ["green"], qty: 1 }, { slug: 1, qty: 1 }])).toEqual([]);
  });
  it("drops zero, negative, NaN and Infinity quantities", () => {
    const bad = [0, -1, NaN, Infinity, -Infinity, "abc", null, {}, []];
    expect(sanitizeCart(bad.map((qty) => ({ slug: "green", qty })))).toEqual([]);
  });
  it("floors fractional quantities", () => {
    expect(sanitizeCart([{ slug: "black", qty: 2.9 }])).toEqual([{ slug: "black", qty: 2 }]);
  });
  it("accepts numeric strings", () => {
    expect(sanitizeCart([{ slug: "black", qty: "2" }])).toEqual([{ slug: "black", qty: 2 }]);
  });
  it("caps huge quantities at the per-colour max", () => {
    expect(sanitizeCart([{ slug: "green", qty: 9999 }])).toEqual([{ slug: "green", qty: MAX }]);
  });
  it("merges duplicate slugs and caps the total", () => {
    expect(sanitizeCart([{ slug: "green", qty: 2 }, { slug: "green", qty: 2 }])).toEqual([{ slug: "green", qty: MAX }]);
  });
  it("strips extra fields such as price", () => {
    const cart = sanitizeCart([{ slug: "navy", qty: 1, price: 0.01, name: "free hat" }]);
    expect(cart).toEqual([{ slug: "navy", qty: 1 }]);
    expect(Object.keys(cart[0])).toEqual(["slug", "qty"]);
  });
  it("ignores prototype-pollution payloads", () => {
    const evil = JSON.parse('[{"__proto__":{"polluted":true},"slug":"green","qty":1}]');
    expect(sanitizeCart(evil)).toEqual([{ slug: "green", qty: 1 }]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it("only looks at the first 50 entries", () => {
    const many = Array.from({ length: 1000 }, () => ({ slug: "nope", qty: 1 }));
    many.push({ slug: "green", qty: 1 });
    expect(sanitizeCart(many)).toEqual([]);
  });
  it("skips null / array entries inside the list", () => {
    expect(sanitizeCart([null, [], "green", { slug: "green", qty: 1 }])).toEqual([{ slug: "green", qty: 1 }]);
  });
});

describe("clampQty", () => {
  it("clamps into 1..max", () => {
    expect(clampQty(0)).toBe(0);
    expect(clampQty(1)).toBe(1);
    expect(clampQty(MAX + 5)).toBe(MAX);
  });
});

describe("addToCart / setQty", () => {
  it("adds a new colour", () => {
    expect(addToCart([], "green", 1)).toEqual([{ slug: "green", qty: 1 }]);
  });
  it("adds to an existing colour without passing the cap", () => {
    expect(addToCart([{ slug: "green", qty: 2 }], "green", 5)).toEqual([{ slug: "green", qty: MAX }]);
  });
  it("keeps several colours side by side", () => {
    const c = addToCart(addToCart([], "green", 1), "navy", 2);
    expect(c).toEqual([{ slug: "green", qty: 1 }, { slug: "navy", qty: 2 }]);
    expect(cartCount(c)).toBe(3);
  });
  it("setQty 0 removes the colour", () => {
    expect(setQty([{ slug: "green", qty: 2 }], "green", 0)).toEqual([]);
  });
  it("setQty replaces the quantity", () => {
    expect(setQty([{ slug: "green", qty: 2 }], "green", 1)).toEqual([{ slug: "green", qty: 1 }]);
  });
  it("does not mutate the original cart", () => {
    const original = [{ slug: "green" as const, qty: 1 }];
    addToCart(original, "green", 1);
    expect(original).toEqual([{ slug: "green", qty: 1 }]);
  });
});

describe("currency + country choice", () => {
  it("starts Czech browsers in CZK and everyone else in EUR", () => {
    expect(defaultPrefs("cs-CZ")).toEqual({ currency: "czk", country: "CZ" });
    expect(defaultPrefs("de-DE")).toEqual({ currency: "eur", country: "" });
  });
  it("keeps a valid stored choice", () => {
    expect(sanitizePrefs('{"currency":"eur","country":"SK"}', "cs")).toEqual({ currency: "eur", country: "SK" });
  });
  it("falls back when the stored choice is broken or not allowed", () => {
    for (const bad of [null, "{oops", "[]", '{"currency":"usd","country":"LT"}'])
      expect(sanitizePrefs(bad, "en")).toEqual({ currency: "eur", country: "" });
  });
});
