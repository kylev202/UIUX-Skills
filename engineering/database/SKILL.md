---
name: database
description: "Design and change a Postgres database safely: tables and rules, two people buying the last item, keeping customers' data apart, migrations that don't lock a live site, indexes and slow queries, connection limits. Includes migration-lint.mjs, which reads SQL migrations and flags lines that lock tables, lose data or break the running app. Use when adding tables, writing migrations or queries, choosing Drizzle or Prisma, or when a query is slow."
---

# Database (Postgres)

Checked **2026-12-27** against the Postgres source documentation, npm, and queries run on Postgres 16.16.

```bash
node scripts/migration-lint.mjs db/migrations            # add --large users,orders to check only the big tables
                                                         # add --timeout-set if your runner sets lock_timeout
```

## 1. What to use now

| Thing | On 2026-12-27 | Know before you use it |
|---|---|---|
| Postgres | 19 (2026-11-19); 18.7 | 18 added `uuidv7()`, and `NOT VALID` for not-null rules. 19 added `ON CONFLICT DO SELECT … RETURNING` and `REPACK (CONCURRENTLY)`. Check your host's version first |
| Drizzle ORM | 0.45.4; 1.0 is a release candidate | Below **0.45.2** has an SQL injection hole. 1.0 is ES modules only and changes the migration folder (`drizzle-kit up` converts it) |
| Prisma | `prisma` 8.0.1, but `@prisma/client` is still 7.10.1 | The two no longer share a version. Read the upgrade guide before mixing |
| Kysely, `pg`, `postgres` | 0.29.10, 8.23.1, 4.4.0 | `pg` returns `bigint` and `numeric` as text, because JavaScript numbers would lose digits |

An ORM saves typing. It doesn't choose locks, indexes or permissions for you.

## 2. Tables

- Put the rule in the database when breaking it would hurt: `not null`, `check (price_cents >= 0)`, `unique`, foreign keys.
- **Unique among live rows** needs a partial index: `create unique index … on bookings (class_id, user_id) where status in ('held','confirmed')`.
- With several customers in one database, a plain foreign key lets a booking in studio A point at a class in studio B.
  Use both columns: `foreign key (studio_id, class_id) references class_sessions (studio_id, id)`.
- Postgres doesn't index foreign keys by itself. Without an index, deleting the parent reads the whole child table.
- `timestamptz`, not `timestamp`. `text` with a length check, not `varchar(255)`.
- Ids that appear in addresses: UUIDs. They are not a permission check.

## 3. Two people, one last place

Reading and then writing is wrong as soon as two requests overlap. Pick one:

| Situation | Do |
|---|---|
| One counter on one row | `update classes set left = left - 1 where id = $1 and left > 0 returning …`; no row back means none left |
| Counting other rows | Lock the parent (`select … for no key update`), then count in a **separate** statement |
| "Only one of these" | A unique index, and treat error `23505` as the normal "already taken" answer |
| No overlapping times | An exclusion constraint, or `WITHOUT OVERLAPS` from Postgres 18 |
| Rules over many tables | `serializable`, and repeat the whole transaction on error `40001` |

- Always lock in the same order, or two transactions wait for each other (`40P01`: repeat the whole transaction).
- Never call a payment company or an email service while holding a lock.
- Working code and a test with 30 people for 5 places: [../tested-backend/SKILL.md](../tested-backend/SKILL.md).

## 4. Keeping customers apart (row-level security)

The policy adds a hidden `where studio_id = …` to every query, so a forgotten filter returns nothing instead of
everything. These are the mistakes that quietly switch it off:

- **Superusers, roles with `BYPASSRLS`, and the table's owner skip it.** The app needs its own weak role, and the table
  needs `force row level security` as well as `enable`.
- Set the customer with `set_config('app.studio_id', $1, true)`. That `true` means "this transaction only". Without it a
  reused connection carries one customer into the next request.
- After the transaction the setting reads as `''`, not null. Use `nullif(current_setting('app.studio_id', true), '')::uuid`.
- **Backups:** with `force`, `pg_dump` as the owner stops with "query would be affected by row-level security policy".
  Give backups their own role with `bypassrls` and `pg_read_all_data`.
- A test should list all tables and fail when a new one has no policy.

## 5. Changing a live database

Old and new app versions run side by side during a release. So: **add → fill → switch → remove**, in separate releases.

| Change | Safe way |
|---|---|
| Add a column | Nullable, or with a constant default (instant). A default that differs per row, like `gen_random_uuid()`, rewrites the table |
| Make it required | `check (x is not null) not valid`, then `validate constraint`, then `set not null` (it skips the scan), then drop the check |
| Foreign key or check | `not valid` first, `validate constraint` in the next migration |
| Index | `create index concurrently`, alone in a file, outside a transaction. If it fails it leaves an invalid index: drop it and retry |
| Unique rule | Build the unique index concurrently, then `add constraint … using index` |
| Rename or change type | Add a new column, write both, copy in batches, switch reads, drop the old one later |
| Fill or fix data | A script, a few thousand rows at a time, that can be stopped and restarted |

Set `lock_timeout` to about five seconds. A waiting `ALTER TABLE` blocks everyone who comes after it, even readers.
Never edit a migration that has run; add a new one.

## 6. Slow queries

1. Find them with `pg_stat_statements`, sorted by total time.
2. `explain (analyze, buffers)` on data the size of production. A query is always fast on ten rows.
3. Look for: one query per row in a loop, a filter with no index, a function on the indexed column
   (`lower(email)` needs its own index), `offset 50000`, and row estimates far from the real count (run `analyze`).
4. Index columns in this order: those compared with `=`, then the one you sort or range over.
5. Every index slows writes. Remove unused ones (`pg_stat_user_indexes`).

## 7. Connections

Each connection costs memory, and each server copy opens its own set: ten copies × ten connections is already 100, the
default limit. On serverless hosts use a pooler. In "transaction" pooling, session settings and session advisory locks
don't carry over, so keep settings inside the transaction. Always set `statement_timeout`,
`idle_in_transaction_session_timeout` and a connection timeout.

## Not covered

Sharding, several regions that write, analytics warehouses, vector search tuning, other databases. Read their own docs.

## Related

`engineering/hosting-and-operations` (backups and the restore drill), `engineering/app-security`, `engineering/system-design`.
