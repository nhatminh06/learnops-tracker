#!/usr/bin/env bash
# Wipe local Postgres (see DATABASE_URL), re-apply migrations, and run seed.
set -euo pipefail
cd "$(dirname "$0")/.."
exec npx prisma migrate reset
