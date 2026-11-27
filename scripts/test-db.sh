#!/usr/bin/env bash
# Testa as migrações SQL e a segurança (RLS) num Postgres local, sem Supabase.
# Requisitos: psql/createdb/dropdb, um servidor PostgreSQL acessível e a extensão pgTAP.
# Liga-se como o psql normal (variáveis PGHOST, PGPORT, PGUSER, PGPASSWORD).
# Com a Supabase CLI e Docker pode usar-se `npx supabase test db`, que dispensa este script.
set -euo pipefail
cd "$(dirname "$0")/.."

DB="montra_test_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB" >/dev/null 2>&1 || true' EXIT

run() { psql -v ON_ERROR_STOP=1 -q -X -d "$DB" "$@"; }

run -f supabase/tests/support/local-stubs.sql
for migration in supabase/migrations/*.sql; do
  echo "migração: $(basename "$migration")"
  run -f "$migration" >/dev/null
done
run -c "create extension if not exists pgtap" >/dev/null
echo "configuração (planos, modelos, reservados): supabase/seed/config.sql"
run -f supabase/seed/config.sql >/dev/null
run -c "truncate public.plans, public.templates, public.reserved_slugs cascade" >/dev/null

OUT="$(mktemp)"
run -t -A -f supabase/tests/database/security.test.sql | tee "$OUT" | grep -E "^(ok|not ok|#|1\.\.)" || true
if grep -q "^not ok" "$OUT"; then echo "FALHOU"; exit 1; fi
echo "TODOS OS TESTES PASSARAM ($(grep -c '^ok' "$OUT") verificações)"
