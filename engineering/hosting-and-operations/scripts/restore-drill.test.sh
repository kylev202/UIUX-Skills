#!/usr/bin/env bash
# Runs the drill against the tested-backend database: a good backup passes, one with a missing row or policy fails.
#   bash ../../tested-backend/scripts/local-postgres.sh bash restore-drill.test.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); backend="$here/../../tested-backend"; server="${TEST_DATABASE_URL:?}"
db="drill_source_$$"; url="${server%/*}/$db"; dump=$(mktemp)
trap 'psql "$server" -qXc "drop database if exists $db"; rm -f "$dump"' EXIT
psql "$server" -qXc "create database $db"
psql "$url" -qX -v ON_ERROR_STOP=1 -f "$backend/db/roles.sql" 2>/dev/null || true # the role may be there from another run
MIGRATION_DATABASE_URL="$url" node "$backend/scripts/migrate.ts" >/dev/null
psql "$url" -qX -v ON_ERROR_STOP=1 -c "insert into studios (name) select 'Studio ' || n from generate_series(1, 50) n"
export SOURCE_URL="$url" DRILL_URL="$server"
fails() { if out=$(DUMP="$dump" "$here/restore-drill.sh" 2>&1); then echo "MISSED: $1"; exit 1; elif ! grep -q "$2" <<<"$out"; then echo "WRONG REASON: $1"; echo "$out"; exit 1; else echo "ok: $1"; fi; }

"$here/restore-drill.sh" | grep -q '50 rows\|5[0-9] rows' && echo 'ok: a good backup passes'
pg_dump "$url" --format=custom --no-owner --file="$dump"
psql "$url" -qXc "insert into studios (name) values ('Newer')";            fails 'a backup that misses a row' 'rows public.studios'
psql "$url" -qXc "delete from studios where name = 'Newer'"
pg_dump "$url" --format=custom --no-owner --no-acl --file="$dump";         fails 'a backup without its grants' 'grant public.bookings'
head -c 3000 "$dump" >"$dump.cut" && mv "$dump.cut" "$dump";               fails 'a damaged file' 'pg_restore'
[ "$(psql "$server" -qXAtc "select count(*) from pg_database where datname like 'restore_drill_%'")" = 0 ] && echo 'ok: nothing left behind'
