# Stripe setup

Do this twice: once in the **sandbox** (test mode, for staging + local) and once in **live mode** (for production).
The two have **different ids and keys**. Never put live values into the `staging` environment: test orders would charge real money.

## 1. Products and prices

Each price is one-time and has **both CZK and EUR** on the same `price_…`.

| Product | CZK | EUR | Secret name |
| --- | ---: | ---: | --- |
| Green / Bruce | 650 | 26 | `STRIPE_PRICE_GREEN` |
| Navy / James | 650 | 26 | `STRIPE_PRICE_NAVY` |
| Black / Final_v7 | 650 | 26 | `STRIPE_PRICE_BLACK` |
| Out of scope | 1499 | 60 | `STRIPE_PRICE_OUT_OF_SCOPE` |

## 2. Shipping rates

Each rate is a fixed amount, also with **both CZK and EUR** on the same `shr_…`.

| Zone | CZK | Free from | Secret name |
| --- | ---: | --- | --- |
| Czechia | 89 | 1300 Kč / €52 | `STRIPE_SHIPPING_CZECHIA` |
| Slovakia | 225 | 1650 Kč / €78 | `STRIPE_SHIPPING_SLOVAKIA` |
| Europe Standard | 399 | 2600 Kč / €104 | `STRIPE_SHIPPING_EUROPE_STANDARD` |
| Europe Extended | 599 | 3900 Kč / €156 | `STRIPE_SHIPPING_EUROPE_EXTENDED` |
| Free shipping | 0 | — | `STRIPE_SHIPPING_FREE` |

Which country is in which zone: `ZONES` in `lib/config.ts`.
The EUR shipping amounts are not in the client's handover, so the site reads them from Stripe.
Until the keys are set, the cart shows "shown at checkout" for paid shipping in EUR.

## 3. Restricted key

Developers → API keys → restricted key with:

- Checkout Sessions: **Write** (create, read, expire)
- Prices: **Read**, Shipping rates: **Read** (checked before every sale)
- Customers: the client left this on, because checkout creates a Stripe customer for each order

Copy `rk_…` → `STRIPE_SECRET_KEY`.

## 4. Webhook

Developers → Webhooks → Add endpoint. This needs the site to be online.

- URL: `https://<domain>/api/stripe/webhook`
- Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
  `checkout.session.async_payment_failed`, `checkout.session.expired`
- Payload: Snapshot
- Copy the signing secret `whsec_…` → `STRIPE_WEBHOOK_SECRET`

## 5. Invoices

Stripe creates a paid invoice (PDF) for every order once the money has arrived. The code turns this on and prints the
company id, the commercial register entry and "Nejsme plátci DPH" at the bottom (`INVOICE_FOOTER` in `lib/config.ts`).
The owner of the Stripe account still has to:

- turn on Settings → Business → **Customer emails** → Successful payments, otherwise the invoice is made but **not emailed**
- check the company name and address in Settings → Business → **Business details**
- have the accountant look at the first invoice, including its numbering

Stripe charges **0.4 % of the order, at most $2**, for each of these invoices
([pricing](https://support.stripe.com/questions/pricing-for-post-payment-invoices-for-one-time-purchases-via-checkout-and-payment-links)).
Stripe doesn't email receipts automatically in the sandbox, so look at the invoice in the Dashboard there.
A refund doesn't create a credit note by itself; ask the accountant how to document refunds.

## 6. Check everything

```bash
set -a; . ./.env; set +a; npm run stripe:check
```

It only reads from Stripe. It should end with "All good ✓". The live ids in the client's handover were typed from
screenshots, so a typo shows up here (the "Green" product/price first: O vs 0).

If something is missing, `/api/checkout` answers **503** and lists the missing settings, and `/api/status`
shows `"stripe_configured": false`.

## Good to know

- **Changing a price:** the site shows the price from `lib/config.ts`, Stripe charges its own. If they differ, checkout
  **refuses to sell** and emails `ORDER_NOTIFY_EMAIL`, so nobody pays a price they didn't see. Change both.
- **Payment methods** are switched on and off in the Stripe Dashboard, not in the code.
- **Tax:** `automatic_tax` is off, as agreed (not a VAT payer).
- **Old Payment Links** still work and are ignored by this site's webhook. Their sales do **not** lower the stock here.
  Deactivate them once the new checkout is proven.

## Still to be tested against real Stripe (sandbox)

Everything below is tested only with a fake Stripe so far:

- [ ] `npm run stripe:check` with sandbox ids
- [ ] the client's table of 12 orders (handover, section 11) on the real Stripe page
- [ ] paid EUR shipping in all four zones
- [ ] a successful, a declined and a delayed payment, and letting a checkout expire (31 minutes)
- [ ] real webhook deliveries for all four events, including "Resend" in the Dashboard
- [ ] Back button from Stripe, then paying again
- [ ] the restricted key has enough permissions
- [ ] the invoice PDF: company details, currency, shipping line, footer
- [ ] a refund
