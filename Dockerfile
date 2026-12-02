# ─────────────────────────────────────────────────────────────
# Pls Fix (Me) — production image
# One image runs the whole shop (pages + API). Same image works for
# stage and prod; the difference is only the .env it gets at runtime.
# ─────────────────────────────────────────────────────────────

# 1) Install dependencies (cached as long as package*.json don't change)
FROM node:22-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

# 2) Build the Next.js app
FROM node:22-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build
# A standalone copy of the Prisma CLI (same version) for running migrations at start-up.
RUN mkdir /prisma-cli && cd /prisma-cli && npm init -y >/dev/null \
    && npm install --omit=dev --no-audit --no-fund prisma@$(node -p "require('/app/node_modules/prisma/package.json').version")

# 3) Small runtime image
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    TZ=Europe/Prague
RUN apt-get update && apt-get install -y --no-install-recommends openssl tzdata ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Next.js "standalone" server + static files
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
# Prisma CLI + migrations (used by the entrypoint to update the DB on start-up)
COPY --from=builder --chown=node:node /app/prisma ./prisma
COPY --from=builder --chown=node:node /prisma-cli ./prisma-cli
COPY --chown=node:node docker/entrypoint.sh ./entrypoint.sh

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/status').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["/bin/sh", "/app/entrypoint.sh"]
