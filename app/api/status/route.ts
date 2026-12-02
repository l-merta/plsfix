/** GET /api/status — health check (replaces the old ?action=status). */
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { missingStripeConfig, isDevMode } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbConnected = false;
  try {
    await db.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {}
  const stripeReady = missingStripeConfig().length === 0;
  return NextResponse.json(
    { success: dbConnected, db_connected: dbConnected, stripe_configured: stripeReady, dev_mode: isDevMode() },
    { status: dbConnected ? 200 : 500 },
  );
}
