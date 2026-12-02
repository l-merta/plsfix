#!/bin/sh
# Runs every time the container starts:
#   1. bring the database up to date (Prisma migrations)
#   2. start the Next.js server
set -e

# The Prisma CLI copied into the image (npx would try to download it).
PRISMA="node prisma-cli/node_modules/prisma/build/index.js"

echo "📦 Applying database migrations..."
if ! OUT=$($PRISMA migrate deploy 2>&1); then
  echo "$OUT"
  # P3005 = the database already has tables but Prisma has never managed it.
  # That's the case for the old stage/prod DBs from the PHP site. We "baseline"
  # it once: create any missing old tables, mark 0_baseline as done, retry.
  if echo "$OUT" | grep -q "P3005"; then
    echo "🧱 Existing database without migration history → baselining once..."
    $PRISMA db execute --file prisma/migrations/0_baseline/migration.sql --schema prisma/schema.prisma
    $PRISMA migrate resolve --applied 0_baseline
    $PRISMA migrate deploy
  else
    exit 1
  fi
else
  echo "$OUT" | tail -n 3
fi

echo "🚀 Starting Pls Fix on port ${PORT:-3000}..."
exec node server.js
