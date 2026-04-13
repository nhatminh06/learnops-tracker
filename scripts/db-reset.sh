#!/usr/bin/env bash
# Wipe local SQLite, re-apply migrations, and run seed (fresh LearnOps roadmap).
set -euo pipefail
cd "$(dirname "$0")/.."
exec npx prisma migrate reset
