---
name: auth
description: "Build or review sign-in and permissions: buy or build, password rules, passkeys and two-step sign-in, sessions and cookies, reset links, account recovery, roles, and keeping one customer's staff out of another's data. Numbers come from NIST 800-63B-4, OWASP and ASVS 5.0. Use when adding accounts, sign-in with Google, roles, invitations or an admin area, or when reviewing any of them."
---

# Sign-in and permissions

Two different questions. **Who is this?** (sign-in) and **may they do this?** (permission). Broken permission is number
one in both OWASP lists, so spend the time there. Checked **2026-12-27**.

## 1. Library, service or your own

| Choose | When |
|---|---|
| **Better Auth** ≥ 1.7.16 | The default for TypeScript with your own database. Earlier 1.7 versions have critical holes |
| **A hosted service** | You need company sign-in (SAML, SCIM) soon, or nobody will maintain this. Check price per user and where data is stored |
| **Your own** | Small, plain needs, and someone who will maintain it. [../tested-backend/SKILL.md](../tested-backend/SKILL.md) shows how much that is |
| Auth.js / NextAuth | Existing projects only: maintenance mode, looked after by the Better Auth team. Stay on ≥ 4.24.15 |
| Lucia | No: deprecated |

Better Auth details that surprise people:

- The rate limiter runs only in production and counts in memory, so each server copy has its own count. Set shared storage.
- With `cookieCache` on, a revoked session keeps working until the cache runs out. Leave it off, or keep it short.
- Calling `auth.api.*` from your own route skips its origin and redirect checks. Do those checks yourself.

## 2. Passwords

| Rule | Value |
|---|---|
| Shortest | **15** characters if the password is the only step; 8 if there is a second step (NIST 2025) |
| Longest | At least 64 allowed. Never cut off silently: bcrypt ignores everything after 72 bytes |
| "One capital, one number" | No. Forced changes every few months: no. Secret questions: no |
| Common and leaked passwords | Refuse them and say why. Have I Been Pwned needs only the first five characters of a hash |
| Paste and password managers | Must work: `autocomplete="current-password"` and `"new-password"` |
| Storage | Argon2id (19 MiB, 2 rounds, 1 lane), or scrypt (N=2^17, r=8, p=1), or bcrypt ≥ 10. Node has `crypto.scrypt`; `crypto.argon2` only from 24.7 |

## 3. Passkeys and a second step

- Offer passkeys. They can't be phished, and there is nothing to leak. Use a maintained library (`@simplewebauthn/server`).
- "Someone touched the device" is not "the owner was verified". If a passkey is the only step, require user verification
  in the options **and** check it on the server.
- Let people add more than one, and name them. One lost phone must not be the end of the account.
- Email codes don't count as a second step for NIST, and SMS is discouraged. Use a passkey or an authenticator app.
- Staff and admin accounts need a second step from day one.
- Recovery must be as strong as sign-in. A reset link that skips the second step is the real strength of your account.

## 4. Sessions

- Cookie: `__Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax`. Never `localStorage`: any script can read it.
- A random token of at least 128 bits. Store only its SHA-256, so a leaked database holds no working sessions.
- New token at every sign-in and change of rights. Sign-out deletes the row on the server, not just the cookie.
- End after a time unused, and after a fixed time regardless (at most 30 days; 24 hours if you promise two-step strength).
- Password changed or reset: end the other sessions. Give people a list of their sessions with "sign out everywhere".
- Signed tokens (JWT) instead of sessions can't be taken back early. If you must: short life, and take the algorithm from
  your own settings, never from the token.

## 5. Don't tell strangers who has an account

- Sign-in, sign-up and "forgot password" give the same answer whether or not the address exists, **and take as long**: check a
  dummy hash for unknown addresses.
- Sign-up with a known address: same screen, and an email to the owner saying "you already have an account".
- Limit attempts per account **and** address together, plus per address. A limit per account alone lets anyone lock you out.

## 6. Reset and confirm links

Random, stored as a hash, for one purpose, used once, short life (an hour is plenty). Build the link from your own setting, never from the `Host` header. Opening the link must not use it up, because mail scanners
open links: show a button. Afterwards don't sign the person in; end all sessions and send a notice.

## 7. Permission

Check in this order on the server, for every request: signed in → belongs to this studio → role allows the action → **this
object is theirs** → they may see or change **this field**. Then:

- Write the list of addresses with their access level in one place, and make the test read that list. A new address without
  a level should fail.
- Test every address as: signed out, a member of another studio, a member, staff. Expect 401, 404, 403 or 200.
- Look things up *with* the owner in the query. Don't fetch first and compare later.
- Role from the database on each request, not from the token. People get fired at 10:00.
- Invitations: tied to the invited address, one use, and the inviter can't give more rights than they have.
- "View as customer" for support: log it, show a banner, no payments or password changes.

## 8. Sign in with Google and others

Use the library. Check `state` and PKCE. Match accounts by the provider's user id, not by email: link by email only if the
provider says it is verified, and the person proves they own the existing account.

## Proof

Sessions, password rules, reset links and the permission matrix run in `tested-backend` (`auth.test.ts`,
`access.test.ts`). **Notes only, not built here:** passkeys, second step, Google sign-in, company sign-in, invitations.

## Related

`engineering/app-security`, `engineering/forms-and-states`, `core-design/unslop` (sign-in screens).
