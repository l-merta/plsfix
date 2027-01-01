# PLS FIX (ME) — hats for the broken

Shop for limited caps, in a Windows 95/98 look.
Built with **Next.js 16 + Tailwind CSS 4**, MySQL (via Prisma), Stripe Checkout, and Docker.

> The old static site (HTML/CSS/JS + PHP) is kept in [`legacy/`](legacy/) for reference.
> It is not used anymore and can be deleted once the new site is live.

---

## Where things are

| What | Where |
| --- | --- |
| **Products, prices, stock, shipping zones** (the one place to edit) | [`lib/config.ts`](lib/config.ts) |
| Texts + photos for each product | [`lib/product-content.ts`](lib/product-content.ts) |
| Pages | [`app/`](app/) — `page.tsx` = home, `plsfix/[slug]` = hat pages, `cart`, `thx`, `terms`, `privacy`, `under-construction`, `not-found.tsx` = 404 |
| Old CSS, ported 1:1 | [`app/styles/`](app/styles/) (`home.css`, `hat.css`, `doc.css`) |
| Cart (browser side) | [`lib/cart.ts`](lib/cart.ts), [`components/cart/`](components/cart/) |
| Checkout rules (server side) | [`lib/checkout.ts`](lib/checkout.ts), [`app/api/checkout/route.ts`](app/api/checkout/route.ts) |
| Holding stock during checkout | [`lib/server/reservations.ts`](lib/server/reservations.ts) |
| Stripe webhook → saves orders | [`app/api/stripe/webhook/route.ts`](app/api/stripe/webhook/route.ts), [`lib/server/record-order.ts`](lib/server/record-order.ts) |
| Database tables | [`prisma/schema.prisma`](prisma/schema.prisma) + [`prisma/migrations/`](prisma/migrations/) |
| Maintenance mode | [`proxy.ts`](proxy.ts) |
| Docker / deploy | [`Dockerfile`](Dockerfile), `docker-compose-*.yml`, [`Makefile`](Makefile), [`.github/workflows/`](.github/workflows/) |
| Tests | [`tests/`](tests/) |

## How a purchase works

1. Visitor picks a product + quantity on `/plsfix/<product>` → it goes into the **cart** (stored in their browser, only `{slug, qty}`).
2. On `/cart` they choose the country and currency (CZK / EUR), tick the Terms box and press **Pay via Stripe**.
3. The browser sends only `{ items: [{slug, qty}], country, currency, consent }` to `/api/checkout`.
   **Prices never travel from the browser.** The server checks the rules (known product, max 3 of each,
   country we ship to), checks that Stripe charges what the site shows, **holds the pieces for 31 minutes**
   and creates a **Stripe Checkout Session**.
4. Stripe collects email, shipping address (only in the chosen country), phone, billing address and payment.
5. Stripe calls our **webhook** → the order is saved in `orders` + `order_items` and an email goes to `ORDER_NOTIFY_EMAIL`.
   If the checkout expires or the payment fails, the pieces go back in stock.
   The webhook is the source of truth; it is safe if Stripe sends the same event twice.
6. The visitor lands on `/thx`, which only shows a receipt.

## Run it on your computer

You need Node 22 (`nvm use`) and Docker.

```bash
cp .env.example .env          # then fill in what you need (DEV_MODE=true is fine to start)
npm install
make up-dev                   # MySQL (6200), phpMyAdmin (http://localhost:6100), Mailpit (http://localhost:6220)
make migrate                  # create the tables
npm run dev                   # → http://localhost:3000
```

With `DEV_MODE=true` the cart's Pay button shows what *would* be sent to Stripe instead of calling it.
To test real payments locally, use Stripe **test** keys and the Stripe CLI:
`stripe listen --forward-to localhost:3000/api/stripe/webhook` (it prints the `whsec_…` to put in `.env`).

## Everyday tasks

- **Stock** → `stockCap` in [`lib/config.ts`](lib/config.ts) = how many pieces may be sold **in total**. Paid orders and
  open checkouts are subtracted automatically. `null` = no limit. Restocked 20? Raise the number by 20. Refunded an order?
  Set its `status` in the `orders` table to `refunded` and its pieces can be sold again.
- **"Out of scope" is a draft.** Replace its texts + photo in [`lib/product-content.ts`](lib/product-content.ts), then
  delete `draft: true`.
- **Change a price / sold-out / shipping zone** → edit [`lib/config.ts`](lib/config.ts), push.
  If you change a price, also create a new Price in Stripe and update `STRIPE_PRICE_<PRODUCT>` (checkout refuses to sell if they differ).
  `npm run stripe:check` tells you if Stripe and the site disagree.
- **Maintenance mode** → set `MAINTENANCE_MODE` to `true` in the GitHub environment variables and re-run the deploy
  (or edit `.env` on the server and `make up-prod`). Every page shows "under construction"; the webhook keeps working.
- **Database change** → edit `prisma/schema.prisma`, run `npx prisma migrate dev --name what_changed`, commit the new
  folder in `prisma/migrations/`. The container applies it automatically on start.
- **Tests** → `npm test` (add `TEST_DATABASE_URL=mysql://…/some_throwaway_db` to also run the checkout + webhook tests against MySQL).

## Deploying

Push to `staging` → https://stage.plsfix-me.com (Stripe test mode). Push to `main` → production. GitHub Actions tests, builds the
Docker image, pushes it to Docker Hub and restarts the container on the SmartShark server.
Full setup (secrets, nginx, moving off the old `git pull` setup): **[docs/DEPLOY.md](docs/DEPLOY.md)**.
Stripe setup: **[docs/STRIPE.md](docs/STRIPE.md)**.

| | Branch | Image | Port on server | Folder on server |
| --- | --- | --- | --- | --- |
| Production | `main` | `lmerta/plsfix` | 127.0.0.1:6060 | `/www/deploy/plsfix-app` |
| Staging | `staging` | `lmerta/plsfix-stage` | 127.0.0.1:6050 (Mailpit UI 6051) | `/www/deploy/plsfix-app-stage` |
