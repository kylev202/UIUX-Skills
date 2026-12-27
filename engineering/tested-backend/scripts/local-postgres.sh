#!/usr/bin/env bash
# Starts a throwaway Postgres, runs the given command with TEST_DATABASE_URL set, then removes it.
# Uses TEST_DATABASE_URL if you already have one. Needs Postgres installed (any version from 15 up).
set -euo pipefail
if [ -n "${TEST_DATABASE_URL:-}" ]; then exec "$@"; fi
bin=$(ls -d /usr/lib/postgresql/*/bin /opt/homebrew/opt/postgresql*/bin 2>/dev/null | sort -V | tail -1 || true)
[ -n "$bin" ] || bin=$(dirname "$(command -v initdb || echo /none/initdb)")
[ -x "$bin/initdb" ] || { echo "Postgres isn't installed. Install it, or set TEST_DATABASE_URL to an empty test server." >&2; exit 1; }
dir=$(mktemp -d); port=${PGTESTPORT:-$((20000 + RANDOM % 20000))}
as=(); if [ "$(id -u)" = 0 ]; then chown postgres "$dir"; as=(runuser -u postgres --); fi # Postgres refuses to run as root
cleanup() { (cd / && "${as[@]}" "$bin/pg_ctl" -D "$dir/data" -m immediate stop >/dev/null 2>&1) || true; rm -rf "$dir"; }
trap cleanup EXIT
(cd / && "${as[@]}" "$bin/initdb" -D "$dir/data" -U postgres -A trust >/dev/null)
# fsync off: faster, and the data is thrown away anyway
(cd / && "${as[@]}" "$bin/pg_ctl" -D "$dir/data" -w -l "$dir/log" -o "-p $port -k $dir -c listen_addresses=127.0.0.1 -c fsync=off -c max_connections=300" start >/dev/null)
export TEST_DATABASE_URL="postgres://postgres@127.0.0.1:$port/postgres"
"$@"
