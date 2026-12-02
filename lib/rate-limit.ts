/**
 * Very small in-memory rate limiter for the write endpoints.
 *
 * It counts requests per IP in a sliding window. Because the shop runs as a
 * single container, keeping the counters in memory is enough. (If it ever
 * runs as several copies, move this to Redis or to nginx `limit_req`.)
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  // No real IP known (nginx not passing X-Real-IP)? Don't lump every visitor
  // into one shared bucket — that would block real customers.
  if (key.endsWith(":unknown")) return true;
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);

  // Occasionally forget old IPs so the map doesn't grow forever.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return true;
}

/** The visitor's IP. nginx passes it in X-Forwarded-For / X-Real-IP. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

export function _resetRateLimit() {
  buckets.clear();
}
