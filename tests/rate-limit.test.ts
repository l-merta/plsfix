import { describe, expect, it } from "vitest";
import { _resetRateLimit, rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  it("allows up to the limit, then blocks until the window passes", () => {
    _resetRateLimit();
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimit("ip", 3, 1000, t)).toBe(true);
    expect(rateLimit("ip", 3, 1000, t + 10)).toBe(false);
    expect(rateLimit("other-ip", 3, 1000, t + 10)).toBe(true);
    expect(rateLimit("ip", 3, 1000, t + 1001)).toBe(true);
  });
});
