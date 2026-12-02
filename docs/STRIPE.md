# Stripe setup

Do this twice: once in **test mode** (for staging + local) and once in **live mode** (for production).

1. **Products & prices** — Products → Add product → "Pls Fix (Me) — Green", one-time price **€35.00 EUR**.
   Repeat for Navy and Black. Copy each `price_…` id → `STRIPE_PRICE_GREEN`, `STRIPE_PRICE_NAVY`, `STRIPE_PRICE_BLACK`.
2. **Shipping rate** — Products → Shipping rates → Create → fixed amount (currently €5.90, placeholder) → copy `shr_…` → `STRIPE_SHIPPING_RATE`.
   Shipping countries (DE/AT/NL) are set in code (`SHOP.shippingCountries` in `lib/config.ts`).
3. **Restricted key** — Developers → API keys → Create restricted key with:
   - Checkout Sessions: **Write**
   - Prices: **Read**, Shipping rates: **Read** (for `npm run stripe:check`)
   - everything else: None
   Copy `rk_…` → `STRIPE_SECRET_KEY`.
4. **Webhook** — Developers → Webhooks → Add endpoint
   - URL: `https://<domain>/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`
   - Copy the signing secret `whsec_…` → `STRIPE_WEBHOOK_SECRET`.
5. Check: `set -a; . ./.env; set +a; npm run stripe:check` → should end with "All good ✓".

If something is missing, `/api/checkout` answers **503** and lists the missing settings, and `/api/status`
shows `"stripe_configured": false`.

**Prices:** the amount on the site comes from `lib/config.ts` (display only). What the customer pays is the Stripe Price.
Keep them equal — `stripe:check` compares them.

**Old Payment Links:** the old site used three Stripe Payment Links (`buy.stripe.com/…`, see `legacy/scripts/`).
The new site doesn't use them. Deactivate them in Stripe once the new checkout is live, so nobody can still buy through them.
