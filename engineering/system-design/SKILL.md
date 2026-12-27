---
name: system-design
description: "Decide how a full-stack product fits together before writing code: the questions to answer, a sensible default stack, where each kind of logic lives, API rules, caching, live updates, and a short threat model. Use when starting an app with accounts or data, planning a new feature that touches the server, designing an API, or when asked how something should be built or whether it will scale."
---

# System design

The plan for a product that has to be right as well as look right. Checked **2026-12-27** against the Next.js 16.5
docs, the OpenAPI registry, OWASP and the IETF drafts named below.

## 1. Answer these first

Ask the user when an answer would change the design. Don't invent it.

1. **Who uses it, and who must never see whose data?** (customers, staff, several companies in one system)
2. **What can run out or be sold twice?** Places, stock, coupons, credits, usernames. Each needs a lock or a unique rule.
3. **What costs money or can't be undone?** Payments, emails, deletions, AI calls.
4. **What happens when an outside service is down for an hour?**
5. **How much, really?** Users per day, busiest minute, size of data. Most products fit on one server and one Postgres.
6. **How much lost data and how long an outage is acceptable?** This decides backups and hosting.
7. **Where do the users live?** Languages, currencies, time zones, which laws.

Write the answers in the project's docs. They are the test plan too.

## 2. Default shape

One codebase, one Postgres, one background worker. Leave it only for a reason you can name.

| Part | Default | Change it when |
|---|---|---|
| App | Next.js 16 with the server code in its own folder | Mostly content: Astro. A mobile app or partners need the API: the same handlers in Hono or plain Node |
| Database | Postgres | Almost never at the start |
| Background work | A `jobs` table in the same Postgres | Thousands of jobs a second, or long workflows with many steps: a workflow service |
| Files | Object storage (S3 or alike), private, short-lived links | |
| Search | Postgres full-text search | Typing mistakes and ranking matter a lot, or millions of documents |
| Separate services | None | Two teams can't release together, or one part needs very different machines |

Working example of this shape: [../tested-backend/SKILL.md](../tested-backend/SKILL.md).

## 3. Where code lives

- **Handlers** read the request, check it, call a function, and shape the answer. No business rules.
- **Business functions** (`bookings.ts`) hold the rules. They take "who is asking" as a parameter, never from a global.
- **Database rules** (unique, foreign key, check) are the last line. If two requests at once could break a rule, only the
  database can hold it.
- **Next.js:** put data access in files that import `server-only`, check permission there, and return only the fields the
  screen needs. `proxy.ts` may redirect early, but it is not the permission check (CVE-2025-29927 skipped it). Every
  exported Server Action can be called directly by anyone, so each one checks for itself.

## 4. API rules

| Topic | Rule |
|---|---|
| Errors | One shape everywhere: `application/problem+json` (RFC 9457) with a stable `code`, a sentence for people, and a request id |
| Not allowed | 401 not signed in, 403 may not do this, **404 for someone else's things**, so nobody can probe what exists |
| Repeats | Anything that costs money takes an `Idempotency-Key`. Still an [IETF draft](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header-09), but widely used. Same key with other content: 422 |
| Lists | Page by position in the order ("after this item"), not by page number: new rows shift the numbers, so items repeat or vanish. Always cap the size |
| Input | Refuse unknown fields. Never save a whole request object: that is how `role: "admin"` gets in |
| Output | Name the fields you send. Never return a database row as it is |
| Time | Store and send UTC (`timestamptz`). For things that happen at a place, also store its time zone, like `Europe/Budapest` |
| Money | Whole numbers in the smallest unit, with the currency beside them. Some currencies have no cents |
| Changes | Adding fields is fine. Removing or renaming one needs a period where both work |
| Description | OpenAPI (3.2.1 is current), made from the same schemas that check the input, so it can't drift |

GraphQL suits many different clients with different needs. It also needs depth, cost and batch limits, and a permission
check per field. Don't choose it for one web app.

## 5. Caching

Cache only when something is measured as slow. For each cache write down three things: who may share it, how it goes
stale, and what clears it.

- Personal answers: `Cache-Control: no-store`. `no-cache` still stores; it only asks first.
- A shared cache with one missing piece in its key shows one person's data to another. Put user, studio and language in
  the key, or don't share.
- Next.js: `use cache` is shared by default. Reading `cookies()` inside it throws; `use cache: private` exists for that.
  Keys and tags are stored as readable text, so no secrets in them. More than one server needs a shared cache handler.

## 6. Live updates

Pick the first that is good enough: reload on focus → ask every 10-30 seconds → server-sent events (server to browser)
→ WebSocket (both ways, such as shared editing). WebSockets don't get the browser's cross-site protection, so check
`Origin` on connect and permission on every message.

## 7. Threat model in twenty minutes

Four questions: What are we building? What can go wrong? What will we do about it? Did it work? Draw the boxes and
arrows, and for each arrow that crosses a border (browser to server, server to outside) ask:

- Could someone **pretend** to be someone else, **change** it, **read** it, or **flood** it?
- Could they **do more than their role**, by editing an id, skipping a step or repeating one?
- Would we **know** it happened?

Each answer becomes a test, or a sentence saying why the risk is accepted. Then load
[../app-security/SKILL.md](../app-security/SKILL.md).

## 8. Will it scale?

Measure before changing anything. The usual order of cures: fix the slow query, add an index, stop asking the database
once per row, move slow work to a job, cache, a bigger machine, a read copy, and only then split it up.

## Related

`engineering/database`, `engineering/hosting-and-operations`, `production/project-scaffold`, `production/stack-currency`.
