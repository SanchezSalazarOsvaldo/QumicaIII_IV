#!/usr/bin/env bash
# Prueba las migraciones en un PostgreSQL local (15+).
# Uso: bash tests/db/run.sh   (usa PGHOST/PGPORT/PGUSER del entorno)
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="q3lab_test_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
P="psql -q -v ON_ERROR_STOP=1 -d $DB"
$P -f tests/db/mock-supabase.sql
$P -f supabase/reset.sql 2>/dev/null || true
for f in supabase/migrations/*.sql; do $P -f "$f"; done
$P -f supabase/seed.sql
$P -f tests/db/checks.sql
