# Deploying Pls Fix (Me)

Same idea as EWA: **GitHub Actions builds a Docker image → Docker Hub → the server pulls it and restarts.**
No more `git pull` on the server.

```
push to staging ──► test ──► build lmerta/plsfix-stage ──► server: /www/deploy/plsfix-app-stage ──► 127.0.0.1:6050
push to main    ──► test ──► build lmerta/plsfix       ──► server: /www/deploy/plsfix-app       ──► 127.0.0.1:6060
                                                                       nginx (https) ──► those ports
```

The container runs the database migrations itself on every start (`docker/entrypoint.sh`), then starts the site.
The database stays in the **shared MySQL container** that already runs on the server — it is *not* part of these compose files.

---

## 1. One-time GitHub setup

Repo → **Settings → Environments** → create `staging` and `production`.
In each one add these **secrets** (test-mode Stripe values in `staging`, live ones in `production`):

| Secret | Example / note |
| --- | --- |
| `DOCKER_USERNAME`, `DOCKER_PASSWORD` | same Docker Hub account as EWA (`lmerta`) — use an access token |
| `DEPLOY_SSH_KEY` | same deploy key as EWA (`deploy@smartshark.tech`) |
| `DB_HOST` | how containers reach the shared MySQL. `host.docker.internal` works (compose maps it to the host) if MySQL publishes port 3306 on the host; otherwise use whatever EWA's `DB_HOST` is |
| `DB_PORT` | `3306` |
| `DB_NAME` | `plsfix` (prod) / `plsfix_stage` (stage) |
| `DB_USER`, `DB_PASSWORD` | the (rotated) plsfix DB user |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_GREEN`, `STRIPE_PRICE_NAVY`, `STRIPE_PRICE_BLACK`, `STRIPE_PRICE_OUT_OF_SCOPE`, `STRIPE_SHIPPING_CZECHIA`, `STRIPE_SHIPPING_SLOVAKIA`, `STRIPE_SHIPPING_EUROPE_STANDARD`, `STRIPE_SHIPPING_EUROPE_EXTENDED`, `STRIPE_SHIPPING_FREE` | see [STRIPE.md](STRIPE.md) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` | prod only — staging always uses its own Mailpit |

And these **variables** (not secret):

| Variable | Prod | Stage |
| --- | --- | --- |
| `SITE_URL` | `https://plsfix-me.com` | `https://stage.plsfix-me.com` (or whatever stage uses) |
| `ORDER_NOTIFY_EMAIL` | where new-order emails go | anything (lands in Mailpit) |
| `SMTP_FROM` | `Pls Fix (Me) <plsfix-me@smartshark.tech>` | same |
| `DEV_MODE` | `false` | `false` (or `true` to never call Stripe) |
| `MAINTENANCE_MODE` | `false` | `false` |

## 2. One-time server setup

```bash
# are the ports free? No output = yes
sudo ss -ltnp | grep -E ':(6050|6051|6060)\b'

# as a user with sudo on the SmartShark server
sudo mkdir -p /www/deploy/plsfix-app /www/deploy/plsfix-app-stage
sudo chown deploy:deploy /www/deploy/plsfix-app /www/deploy/plsfix-app-stage

# databases (in the shared MySQL container) — skip what already exists
docker exec -it <mysql-container> mysql -uroot -p
  CREATE DATABASE IF NOT EXISTS plsfix       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE DATABASE IF NOT EXISTS plsfix_stage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  -- the plsfix user needs ALL on both (Prisma also creates a temporary "shadow" DB only in local dev, not here)
```

Existing databases from the PHP site are fine: on first start the container notices there is no migration history,
"baselines" it, renames the old `orders` table to `orders_legacy` (nothing is deleted) and creates the new tables.

## 3. Switch nginx from the old files to the container

Today nginx serves the PHP/HTML files that were `git pull`ed. Replace that `server { … }` block's `location /`
(and the `.php` location) with a proxy to the container. Production example:

```nginx
server {
    server_name plsfix-me.com www.plsfix-me.com;
    # … keep your existing listen 443 ssl + certificate lines …

    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:6060;           # staging: 6050
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;   # needed for rate limiting
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then `sudo nginx -t && sudo systemctl reload nginx`.

**Order for a calm switch-over (do staging first, then prod):**

1. Add the GitHub secrets/variables (step 1) and create the folders (step 2).
2. Push to `staging` (or run the workflow by hand) → check `curl http://127.0.0.1:6050/api/status` on the server
   says `"db_connected": true`.
3. Change the staging nginx block → open the stage site, do a test purchase with card `4242 4242 4242 4242` (the full test list is at the end of [STRIPE.md](STRIPE.md)),
   check the order appears in `orders` and the email in Mailpit (`ssh -L 6051:127.0.0.1:6051 …` → http://localhost:6051).
4. Merge `staging` → `main`, wait for the deploy, switch the prod nginx block.
5. Old files: once happy, the old `git pull` checkout and PHP-FPM site config for Pls Fix can be removed.
   The old `hidden/under-construction.flag` trick is replaced by `MAINTENANCE_MODE=true`.

## Useful commands on the server

```bash
cd /www/deploy/plsfix-app
sudo make logs-prod        # follow logs
sudo make up-prod          # pull latest image + restart
sudo docker exec -it plsfix sh   # shell inside the container
```

**Roll back:** every image is also tagged with the commit SHA. Put `image: lmerta/plsfix:<sha>` in
`docker-compose-prod.yml` on the server and `sudo make up-prod`, or just revert the commit and push.
