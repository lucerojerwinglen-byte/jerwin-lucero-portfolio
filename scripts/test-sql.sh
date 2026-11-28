# Runs the Poke SQL tests on a throwaway local Postgres 18 (ADR 0008, 0013). Usage: bash scripts/test-sql.sh
set -e
PG="/c/Program Files/PostgreSQL/18/bin"
D=$(mktemp -d)
"$PG/initdb.exe" -D "$D/data" -U postgres -A trust >/dev/null
"$PG/pg_ctl.exe" -D "$D/data" -o "-p 55432" -l "$D/log" -w start >/dev/null
trap '"$PG/pg_ctl.exe" -D "$D/data" -m fast -w stop >/dev/null' EXIT
P() { "$PG/psql.exe" -X -q -p 55432 -U postgres -d postgres -v ON_ERROR_STOP=1 "$@"; }
P -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;" 
P -f supabase/migrations/20261127_pokes.sql
P -f supabase/tests/pokes.sql 2>&1 | grep -E "PASS|FAIL|ERROR"
P -f supabase/migrations/20261128_poke_limit.sql
P -f supabase/tests/poke_limit.sql 2>&1 | grep -E "PASS|FAIL|ERROR"
