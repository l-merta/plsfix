/**
 * Runs before every request (Next.js 16 calls this file "proxy", it used to be "middleware").
 *
 * MAINTENANCE MODE: set MAINTENANCE_MODE=true in the server's .env and restart
 * the container → every page shows /under-construction. The Stripe webhook and
 * the health check keep working so no paid order is lost.
 */
import { NextResponse, type NextRequest } from "next/server";

const ALWAYS_ALLOWED = ["/under-construction", "/api/stripe/webhook", "/api/status"];

export function proxy(req: NextRequest) {
  if (process.env.MAINTENANCE_MODE !== "true") return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (ALWAYS_ALLOWED.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Shop is under maintenance." }, { status: 503 });
  }
  return NextResponse.rewrite(new URL("/under-construction", req.url), { status: 503 });
}

export const config = {
  // Skip Next.js internals and static files (images, favicon, fonts).
  matcher: ["/((?!_next/|images/|favicon.ico).*)"],
};
