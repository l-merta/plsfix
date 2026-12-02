import { db } from "@/lib/db";
import { PRODUCTS } from "@/lib/config";
import type { StockInfo } from "@/lib/checkout";

/** How many hats of each colour have been sold (paid) so far. Only asked when a stock cap is set. */
export async function soldPerSlug(): Promise<StockInfo> {
  if (PRODUCTS.every((p) => p.stockCap === null)) return {};
  const rows = await db.orderItem.groupBy({ by: ["slug"], _sum: { qty: true } });
  return Object.fromEntries(rows.map((r) => [r.slug, r._sum.qty ?? 0]));
}
