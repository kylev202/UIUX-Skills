# From the OWASP lists to code and tests

Checked **2026-12-27**. "Test" names are in `engineering/tested-backend/test/`. **Notes** means there is advice but no
running example here. Levels are explained in [the coverage map](../../README.md).

## OWASP Top 10:2025

| | Risk | Where it is handled | Test |
|---|---|---|---|
| A01 | Broken access control (now includes SSRF) | `src/app.ts`, `db/migrations/0002_tenant_wall.sql`, `src/security/safe-fetch.ts` | `access.test.ts`, `tools.test.ts` |
| A02 | Security misconfiguration | `src/config.ts`, `src/security/headers.ts`, `headers-check.mjs` | `http.test.ts`, `headers-check.test.mjs` |
| A03 | Software supply chain failures | `.npmrc`, lockfile, `npm audit` | Notes: settings, no test |
| A04 | Cryptographic failures | `src/auth/password.ts`, `src/auth/session.ts` | `auth.test.ts` |
| A05 | Injection | Parameters in every query; text output in `src/ai/assistant.ts` | `tools.test.ts`; escaping in `forms-and-states/example/form.test.mjs` |
| A06 | Insecure design | Locks, repeat keys, prices from the server | `bookings.test.ts` |
| A07 | Authentication failures | `src/auth/` | `auth.test.ts` |
| A08 | Software or data integrity failures | `src/payments/webhook.ts` | `webhook.test.ts` |
| A09 | Logging and alerting failures | `src/log.ts`, `src/audit.ts` | `http.test.ts` (nothing secret in logs). Alerting: notes |
| A10 | Mishandling of exceptional conditions | Central error handler; the limiter refuses when it can't count | `http.test.ts` |

## OWASP API Security Top 10 (2023)

| | Risk | Test |
|---|---|---|
| API1 | Someone else's object | `access.test.ts`: every address, tried by outsiders |
| API2 | Broken authentication | `auth.test.ts` |
| API3 | Someone else's field, extra fields | `bookings.test.ts`: "the price comes from the server; extra fields are refused" |
| API4 | Unlimited use | `http.test.ts`: burst, body size |
| API5 | Doing what only staff may do | `access.test.ts` |
| API6 | Abuse of a normal flow (bots buying everything) | Notes: limit per person, delay, check patterns |
| API7 | SSRF | `tools.test.ts` |
| API8 | Misconfiguration | `http.test.ts` |
| API9 | Forgotten old addresses | `access.test.ts`: the list of open addresses is exact |
| API10 | Trusting other companies' answers | `webhook.test.ts`: amount and currency are checked |

## OWASP Top 10 for LLM applications (2026)

Names as published by the [OWASP GenAI project](https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/).

| | Risk | Where |
|---|---|---|
| LLM01 | Prompt injection | `src/ai/assistant.ts`: it can only do what the signed-in person can |
| LLM02 | Sensitive information disclosure | Tools read with the person's own rights |
| LLM03 | Excessive agency | Changes are proposed, never made: `tools.test.ts` |
| LLM04 | Supply chain | Notes |
| LLM05 | Data and model poisoning | Notes |
| LLM06 | Unbounded consumption | Limits on steps, calls and tokens: `tools.test.ts` |
| LLM07 | Misinformation | Notes: `engineering/ai-features`, section on checking quality |
| LLM08 | Hidden context exposure | Notes: no secrets in prompts |
| LLM09 | Vector and embedding weaknesses | Notes: permission check at search time |
| LLM10 | Improper output handling | Text only, no pictures or foreign links: `tools.test.ts` |

## ASVS 5.0 in one paragraph

345 requirements in 17 chapters: level 1 has 70, level 2 adds 183, level 3 adds 92. Level 1 is the least any site with
accounts should meet; aim for level 2 when you hold private data or money. The example backend was written with these in
mind: 2.3.3 and 2.3.4 (all or nothing, no double booking), 3.3 to 3.5 (cookies, headers, cross-site), 6.2 (passwords),
7.2 to 7.4 (sessions), 8.2 (permission by function, object and field), 16.5 (errors). It has **not** been assessed
against the full standard.
