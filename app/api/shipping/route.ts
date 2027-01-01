/** GET /api/shipping — shipping price per zone and currency, for the cart. null = not known yet. */
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { shippingPrices } from "@/lib/server/stripe-amounts";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit("shipping:" + clientIp(req.headers), 60, 60_000))
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  return NextResponse.json(await shippingPrices());
}
