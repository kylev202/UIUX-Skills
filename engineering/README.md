# What a full product needs, and how well this library covers it

Every area of design, frontend, backend, security and operations, with an honest level. Checked **2026-12-27**.

| Level | Means |
|---|---|
| **3** | A working example or tool here, **and** an automatic test that fails when it breaks |
| **2** | A working example or tool, without its own automatic test |
| **1** | Researched notes. Useful, but not tried here |
| **0** | Nothing |

A 3 says "this example works and is tested". It doesn't say "nothing more to learn". `scripts/check.mjs` refuses a level 3
that doesn't link to a test.

## Design

| Area | Level | Where, and the proof |
|---|---|---|
| Look, type, colour, layout | 2 | `core-design/unslop`, with lint and contrast scripts |
| Whole websites as examples | 3 | `templates/website-library`; the picker's [browser tests](../hub/picker/test/clicks.mjs) use them |
| Motion | 2 | `motion/`, `core-design/unslop/scripts/spring.mjs`, `workflow/studio/scroll-feel.mjs` |
| Design tokens | 2 | [production/design-tokens](../production/design-tokens/SKILL.md), example build |
| Accessibility | 2 | [production/a11y-testing](../production/a11y-testing/SKILL.md), a scanner; the form below is scanned in its tests |
| Review of a design | 2 | `workflow/studio`, `core-design/critique` |
| Making sense of research notes | 1 | [workflow/research-decision-room](../workflow/research-decision-room/SKILL.md) |
| Testing with real people | 1 | [workflow/user-testing](../workflow/user-testing/SKILL.md). Needs people; no agent can do it alone |
| Words in the interface | 1 | `core-design/impeccable/reference/clarify.md`, error texts in [forms-and-states](forms-and-states/SKILL.md) |
| Native iPhone and Android design | 0 | Use Apple's and Google's own guides |

## Frontend

| Area | Level | Where, and the proof |
|---|---|---|
| Picking and starting a stack | 2 | [production/project-scaffold](../production/project-scaffold/SKILL.md), [stack-currency](../production/stack-currency/SKILL.md) with live version checks |
| Forms, errors, double press, lost connection | 3 | [forms-and-states](forms-and-states/SKILL.md), [14 browser tests](forms-and-states/example/form.test.mjs) |
| Loading, empty and error screens | 3 | The same example and [tests](forms-and-states/example/form.test.mjs) |
| Component kit | 1 | [component-kit](component-kit/SKILL.md) |
| Browser features instead of libraries | 2 | [production/web-platform](../production/web-platform/SKILL.md) |
| Speed | 2 | [production/web-performance](../production/web-performance/SKILL.md) |
| Search and sharing | 2 | [production/seo-metadata](../production/seo-metadata/SKILL.md) |
| Several languages | 3 for checking translations, 1 for the rest | [content-and-languages](content-and-languages/SKILL.md), [test](content-and-languages/scripts/messages-check.test.mjs) |
| CMS | 1 | [content-and-languages](content-and-languages/SKILL.md) |
| Client state, offline, shared editing | 0 | |

## Backend

| Area | Level | Where, and the proof |
|---|---|---|
| How the parts fit together, API rules | 2 | [system-design](system-design/SKILL.md), shown in [tested-backend](tested-backend/SKILL.md) |
| Tables, locks, no double booking | 3 | [database](database/SKILL.md), [tests](tested-backend/test/bookings.test.ts) with 30 people at once |
| Safe changes to a live database | 3 | `migration-lint.mjs`, [test](database/scripts/migration-lint.test.mjs) |
| Slow queries, connection limits | 1 | [database](database/SKILL.md) |
| Payments: webhooks, refunds | 3 | [payments-email-jobs](payments-email-jobs/SKILL.md), [tests](tested-backend/test/webhook.test.ts) signed with Stripe's own library. Never run against a real Stripe account |
| Subscriptions, tax, invoices | 1 for subscriptions, 0 for tax | [payments-email-jobs](payments-email-jobs/SKILL.md) |
| Background jobs | 3 | `tested-backend/src/jobs.ts`, [tests](tested-backend/test/jobs.test.ts) |
| Email that arrives | 3 for the DNS checker, 1 for the rest | [test](payments-email-jobs/scripts/email-dns.test.mjs) with made-up records; not yet run on a live domain |
| Uploads | 3 for checking pictures, 1 for storage | [tests](tested-backend/test/tools.test.ts) |
| Caching, live updates, search | 1 | [system-design](system-design/SKILL.md) |
| Several regions, microservices, event streams | 0 | On purpose: few products need them |

## Security

| Area | Level | Where, and the proof |
|---|---|---|
| Who may see and do what | 3 | [auth](auth/SKILL.md), [tests](tested-backend/test/access.test.ts) over every address and every table |
| Passwords, sessions, reset links | 3 | [auth](auth/SKILL.md), [tests](tested-backend/test/auth.test.ts) |
| Passkeys, second step, Google and company sign-in | 1 | [auth](auth/SKILL.md) |
| Cross-site requests, limits, errors, logs | 3 | [app-security](app-security/SKILL.md), [tests](tested-backend/test/http.test.ts) |
| Protective headers | 3 | `headers-check.mjs`, [test](app-security/scripts/headers-check.test.mjs) |
| Fetching addresses users type | 3 | [tests](tested-backend/test/tools.test.ts) |
| Packages and the build | 1 | [app-security](app-security/SKILL.md), section 4 |
| OWASP lists, line by line | 2 | [security-map](app-security/references/security-map.md) |
| Test by an outside specialist | 0 | Hire one before handling sensitive data |

## Quality and operations

| Area | Level | Where, and the proof |
|---|---|---|
| Testing | 3 | [testing](testing/SKILL.md); [break-it.ts](tested-backend/scripts/break-it.ts) breaks 67 rules and expects [the tests](tested-backend/test/bookings.test.ts) to notice |
| Backups that restore | 3 | `restore-drill.sh`, [test](hosting-and-operations/scripts/restore-drill.test.sh) |
| Hosting, releases, going back | 1 | [hosting-and-operations](hosting-and-operations/SKILL.md) |
| Monitoring, alerts, incidents | 1 | [hosting-and-operations](hosting-and-operations/SKILL.md) |
| Privacy, cookies, EU rules | 1 | [hosting-and-operations](hosting-and-operations/SKILL.md). Not legal advice |
| Load testing | 0 | |

## AI in a product

| Area | Level | Where, and the proof |
|---|---|---|
| An assistant that can't do harm | 3 | [ai-features](ai-features/SKILL.md), [tests](tested-backend/test/tools.test.ts) with a pretend model |
| Answers from your documents, checking quality, MCP | 1 | [ai-features](ai-features/SKILL.md) |

## Keeping it true

- Raise a level only together with its proof. Lower it when the proof stops running.
- Versions and laws age first: re-check them with `production/stack-currency` and at the sources named in each skill.
- Next worth doing: passkeys and second step (1 → 3), a deployed example with monitoring (1 → 2), one real test with five people.
