#!/usr/bin/env bash
# restore-drill.sh: proves a backup can be restored, and how long that takes. Reads the source, never writes to it.
#
#   SOURCE_URL=postgres://…  DRILL_URL=postgres://…/postgres  ./restore-drill.sh            dump, restore, compare
#   DUMP=backup.dump SOURCE_URL=…  DRILL_URL=…                ./restore-drill.sh            test a dump you already have
#
# DRILL_URL is a server you can create databases on (a local one is fine). The drill makes its own database there
# and removes it at the end. A dump holds real customer data: run this somewhere as private as the source.
set -euo pipefail
: "${SOURCE_URL:?Set SOURCE_URL to the database to check}" "${DRILL_URL:?Set DRILL_URL to a server to restore on}"
work=$(mktemp -d); chmod 700 "$work"; name="restore_drill_$$_$RANDOM"; made=
cleanup() { [ -z "$made" ] || psql "$DRILL_URL" -qXc "drop database if exists $name" || true; rm -rf "$work"; }
trap cleanup EXIT

if [ -z "${DUMP:-}" ]; then
  DUMP="$work/db.dump"; start=$SECONDS
  pg_dump "$SOURCE_URL" --format=custom --no-owner --file="$DUMP"
  echo "Dump: $((SECONDS - start)) s, $(du -h "$DUMP" | cut -f1)"
fi
psql "$DRILL_URL" -qX -v ON_ERROR_STOP=1 -c "create database $name"; made=1
# Same address, other database name: keeps the user, the port and any ?sslmode=…
target=$(sed -E "s#^(postgres(ql)?://[^/]+)/[^?]*#\1/$name#" <<<"$DRILL_URL")
start=$SECONDS
pg_restore --dbname="$target" --no-owner --exit-on-error "$DUMP"
echo "Restore: $((SECONDS - start)) s. Add the time to notice, decide and switch over: that sum is your real recovery time."

# What has to be the same: tables with their row counts, indexes, constraints, policies, triggers and grants.
facts() {
  psql "$1" -qXAt -v ON_ERROR_STOP=1 <<'SQL'
set statement_timeout = 0;
set row_security = off; -- stop with an error rather than count only the rows this user may see
select format('select %L || count(*) from %I.%I;', 'rows ' || schemaname || '.' || tablename || ' ', schemaname, tablename)
  from pg_tables where schemaname not in ('pg_catalog', 'information_schema') order by schemaname, tablename \gexec
select 'index ' || schemaname || '.' || indexname from pg_indexes where schemaname not in ('pg_catalog', 'information_schema') order by 1;
select 'constraint ' || conrelid::regclass || ' ' || conname from pg_constraint where conrelid <> 0 and connamespace::regnamespace::text not in ('pg_catalog', 'information_schema') order by 1;
select 'policy ' || schemaname || '.' || tablename || ' ' || policyname from pg_policies order by 1;
select 'row security ' || oid::regclass || ' forced=' || relforcerowsecurity from pg_class where relrowsecurity order by 1;
select 'trigger ' || tgrelid::regclass || ' ' || tgname from pg_trigger where not tgisinternal order by 1;
select 'grant ' || table_schema || '.' || table_name || ' ' || privilege_type || ' to ' || grantee from information_schema.table_privileges
  where table_schema not in ('pg_catalog', 'information_schema') and grantee <> grantor order by 1;
SQL
}
facts "$SOURCE_URL" >"$work/source"; facts "$target" >"$work/restored"
if diff "$work/source" "$work/restored" >"$work/diff"; then
  echo "Same: $(grep -c '^rows' "$work/source") tables, $(grep '^rows' "$work/source" | awk '{n+=$NF} END {print n+0}') rows, and all indexes, rules and grants."
else
  echo "Different (< source, > restored). Rows added since the dump are normal on a live database; anything else is not:"
  cat "$work/diff"; exit 1
fi
