---
name: app-security
description: "Secure a web app and check that it is: the attacks that matter for a site with accounts and data, the defence for each, safe version floors, protective headers, npm supply-chain settings, secrets, logging and what to do in an incident. Includes headers-check.mjs for a live site and a map from OWASP Top 10 2025, API Top 10 and LLM Top 10 to tested code. Use before launch, when reviewing server code, or when asked if something is secure."
---

# App security

Checked **2026-12-27** against OWASP Top 10:2025, API Top 10 2023, ASVS 5.0, the OWASP cheat sheets and npm's advisory
data. **Nothing here proves an app is secure.** It removes the common holes. Before handling health data, large payments or
many people's private data, have a specialist test it.

```bash
node scripts/headers-check.mjs https://staging.example.com     # only on sites you own or were asked to check
npm audit --omit=dev                                           # known holes in what you ship
```

## 1. Versions you must not be below

| Package | Safe from | Why |
|---|---|---|
| `next` | **16.4.5** or **15.5.29** | Attackers could run code on the server, through image optimisation and `use cache` |
| `react-server-dom-*` | **19.3.1** | [Code execution](https://github.com/advisories/GHSA-xqc2-xf4c-x3h3), published 2026-10-14 |
| `better-auth` | **1.7.16** | Critical and high holes in earlier 1.7 versions |
| `next-auth` | **4.24.15** | Critical: email address handling |
| `drizzle-orm` | **0.45.2** | SQL injection through column and table names |

This table ages fast. `npm audit` is the live answer.

## 2. The attacks, and what stops them

| Attack | Defence |
|---|---|
| **Changing an id in the address** to see someone else's data (the most common one) | Ownership in the query itself, plus row-level security. 404 for things that aren't theirs |
| **Sending extra fields** (`role`, `price`) | Strict schemas that refuse unknown fields. Prices come from your database |
| **Skipping or repeating steps** (pay later, use a coupon ten times) | The server knows which step comes next. Locks and unique rules |
| **Another website using the visitor's cookie** (CSRF) | Refuse when `Sec-Fetch-Site` isn't `same-origin`; if it's missing compare `Origin`; if both are missing refuse. JSON only. Webhooks are the exception: they have a signature |
| **Injected scripts** (XSS) | Let the framework escape. No `dangerouslySetInnerHTML` without DOMPurify. No `javascript:` links. CSP as the second layer |
| **SQL injection** | Values as parameters, always. Column names and sort order from a fixed list, never from input |
| **Making your server fetch inside addresses** (SSRF) | Allowlist if you can. Otherwise check every address DNS returns, connect to the one you checked, follow no redirects |
| **Dangerous uploads** | Judge by bytes, size limit, new name, another domain or private storage, `nosniff`. Re-encode pictures: it removes hidden data, including the GPS position |
| **Guessing passwords, floods, big bills** | Atomic limits per person and per address. Limit body size, page size and time. Spending caps on AI, SMS and email |
| **Cached private pages** | `Cache-Control: no-store` on anything personal |
| **An error that opens the door** | When a check itself fails, refuse. Test it by breaking the check |

Which test proves which line: [references/security-map.md](references/security-map.md).

## 3. Headers

`tested-backend/src/security/headers.ts` has the set for an API. For pages add a Content-Security-Policy:

- **Best:** a nonce per request with `'strict-dynamic'`. In Next.js that makes every page dynamic: no static pages, no
  partial prerendering, no CDN caching.
- **Static sites:** hashes, or `script-src 'self'` with no inline scripts.
- Always `object-src 'none'; base-uri 'none'; frame-ancestors 'none'`. Start in report-only mode for a week.
- CORS: a fixed list of origins and `Vary: Origin`. Never echo the caller's origin, never `null`. If only your own site
  calls the API, send no CORS headers at all.

## 4. Packages and builds

Hijacked npm packages were the big story of 2025 and 2026, and most were caught within days.

```ini
# .npmrc
min-release-age=7           # npm 11.10+: ignore versions younger than a week
strict-allow-scripts=true   # stop when a package has an install script nobody approved
```

- `npm ci` in builds, lockfile committed. Approve install scripts one by one with `npm approve-scripts`.
- An urgent fix younger than a week: exclude that one package for that one install, and look at what changed.
- GitHub Actions: `permissions: contents: read`, actions pinned to a commit, no `pull_request_target` with the
  contributor's code, cloud access through OIDC instead of stored keys, `persist-credentials: false`.
- Fewer packages is the best defence. A 20-line function doesn't need one.

## 5. Secrets

- On the server only. Anything named `NEXT_PUBLIC_…` or `VITE_…` is public.
- Different ones for test and live. Each can be replaced without a release.
- One in git is burnt, even after deleting the commit: replace it first, clean up second. Turn on push protection.
- The app checks its settings at start and stops with a clear message that doesn't print them.

## 6. Notice and respond

- Log: sign-ins and failures, refused permission, role and password changes, payments, exports, admin actions. With who,
  what, when and a request id. **Never** passwords, tokens, card numbers or whole request bodies.
- Alert on: many refusals from one account, a jump in failed sign-ins, any error in the payment webhook.
- Publish `/.well-known/security.txt` with an address someone reads.
- When it happens: stop the bleeding (switch off, replace keys, end sessions) → save the logs → find out what was reached →
  tell the people and authorities who must know → fix → write down what would have caught it. In the EU, a leak of personal
  data usually has to be reported within **72 hours** (GDPR).

## 7. How to review code

Start at the list of addresses, not at the first file. For each one: who may call it, what does it read, what does it
change, what does it send out? Follow every input to where it is used. For each problem give the exact request that shows
it, and turn it into a test. Say what you did not look at.

## Related

`engineering/auth`, `engineering/ai-features` (prompt injection), `engineering/hosting-and-operations`,
`production/launch-checklist`.
