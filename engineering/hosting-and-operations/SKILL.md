---
name: hosting-and-operations
description: "Get a full-stack app online and keep it healthy: choosing a host, the build pipeline, releases without downtime, backups you have really restored, monitoring and alerts, incidents, costs, analytics and cookie consent, and the EU rules that apply. Includes restore-drill.sh, which restores a Postgres backup and compares it with the original. Use when deploying an app, setting up CI, backups or monitoring, before launch, or when a site is down."
---

# Hosting and operations

Checked **2026-12-27** against the Next.js 16.5 self-hosting docs, Google's SRE workbook, OWASP, and a drill that was run
here. The legal lines come mostly from law-firm summaries: **confirm them with a lawyer before relying on them.**

## 1. Where to run it

| You have | Choose | Mind |
|---|---|---|
| A content site | A static host with a CDN | Forms need a small server or service |
| A Next.js app, small team | A platform made for it, plus managed Postgres **in the same region** | Function time limits, price when traffic jumps, connection limits |
| An app with a worker or WebSockets | A container host, or a server with Docker | You do the updates |
| Strict data rules | A host with the region and contract you need | Where are backups and logs kept? |

Set a spending limit and an alert on the first day. Distance to the database matters more than distance to the visitor:
five queries at 80 ms each is 400 ms.

**Running Next.js yourself with more than one copy** needs: the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` in every copy
(otherwise "Failed to find Server Action"), a `deploymentId` so old tabs don't ask for missing files, a shared cache handler,
and a proxy in front that limits body size and slow requests.

## 2. The pipeline

Push → types and lint → tests with a real Postgres → build → preview address with **made-up** data → approval → migrate → release
→ check the site → watch the errors for ten minutes.

- Build once, and release that same build everywhere. Settings come from the environment.
- Migrate **before** the new code goes live, and only in ways the old code survives (`engineering/database`, section 5).
- Going back must be one click, and tried once. The database doesn't go back, which is why changes are add-first.
- On `SIGTERM`: stop taking requests, finish the running ones, close the database, exit (`tested-backend/src/server.ts`).
- Put risky features behind a switch, so release and launch are two separate moments. Delete old switches.

## 3. Backups

A backup nobody has restored is a hope.

```bash
SOURCE_URL=postgres://… DRILL_URL=postgres://localhost/postgres bash scripts/restore-drill.sh
```

It dumps (or takes your dump file), restores into a new database, and compares row counts, indexes, rules, policies and
grants. It never writes to the source. Run it every three months, and after changing host or Postgres version.

- Two numbers to agree with the owner: **how much may we lose** (a nightly dump: a day; point-in-time restore: minutes) and
  **how long may it take**.
- Check your plan. Free plans may have none: [Supabase's free plan has no backups](https://supabase.com/docs/guides/platform/backups).
- One copy at another company, in another account. A stolen login shouldn't be able to delete both.
- Uploaded files need a backup too.
- With forced row-level security the owner can't dump. Use a backup role (`engineering/database`, section 4).
- When someone deletes their account, write down that it happened, so restoring an old backup doesn't bring them back.

## 4. Know before customers tell you

- **Four things to watch:** how slow, how much traffic, how many errors, how full.
- **Two outside checks:** the home page, and a health address that really asks the database.
- **One business check:** "no bookings for three hours on a weekday" finds what the other checks miss.
- **A goal, not perfection:** 99.9% allows 43 minutes a month. If you have used them up, fix things before adding things.
- Alert a person only for something that hurts users **and** needs action now. Everything else goes in a daily list.
- One request id through logs, errors and the message the customer sees. JSON logs, nothing secret, kept 30 to 90 days.
- Next.js: an `instrumentation.ts` file with `@vercel/otel` or an error service. Remove personal data before it is sent.

## 5. When it breaks

1. Say so, to the team and on the status page. 2. Undo the last change first, understand later. 3. One person leads and one
writes times down. 4. Afterwards, without blame: what happened, why did it reach users, what would have caught it? Two or three
actions with names and dates.

Keep one page with: who has which login, how to go back, how to restore, how to turn off payments, whom to call.

## 6. Analytics and privacy

- Decide the three questions you want answered, then measure only those.
- In the EU, storing anything on a device that the site doesn't strictly need asks for consent **first**. "Reject" is as easy as
  "accept". Nothing loads before the answer. Cookie-free analytics avoid most of this.
- Write down which personal data you keep, why, where, for how long, and which companies get it. This list *is* the
  privacy page.
- People can ask for their data and for deletion. Build both as functions, including backups, logs and email lists.
- Session recordings and chat tools see everything typed. Mask fields by default.

## 7. EU rules on the calendar

| Rule | State on 2026-12-27 |
|---|---|
| GDPR | In force. Leak of personal data: tell the authority within 72 hours. Simplifications are [still being negotiated](https://dpoas.co.il/blog/digital-omnibus-council-mandate-gdpr/) |
| Accessibility Act | In force since 28 June 2025. See `production/a11y-testing` |
| Withdrawal button | Since 19 June 2026. See `engineering/payments-email-jobs` |
| AI Act, article 50 | People must be told they are talking to an AI: [since 2 August 2026](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/). See `engineering/ai-features` |
| Cyber Resilience Act | For products with software: [report exploited holes within 24 hours](https://www.dlapiper.com/en-us/insights/publications/2026/08/the-cras-24-hour-rule-preparing-for-the-cyber-resilience-acts-september-2026-reporting-obligations), since 11 September 2026. A plain website is generally outside; an app people install may not be |

## Not covered

Kubernetes, several regions, on-call schedules, certifications (SOC 2, ISO 27001), comparing cloud prices.

## Related

`production/launch-checklist` (the page itself), `engineering/app-security`, `engineering/testing`.
