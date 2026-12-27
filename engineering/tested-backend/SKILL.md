---
name: tested-backend
description: "A small, complete backend to copy from: bookings with limited places, accounts, studios that can't see each other's data, payments, email jobs, uploads and an AI assistant. Every rule has a test, and a script breaks 67 rules on purpose to prove the tests notice. Use when starting a backend, adding bookings, accounts, payments, webhooks or background jobs, or when you need a working example of a security rule. TypeScript, Postgres, runs in Next.js or plain Node."
---

# Tested backend

A class-booking product in about 1,200 lines of TypeScript. It exists so that advice in this group can point at
code that runs. Checked **2026-12-27** on Node 22.24 and Postgres 16.16. The same handlers also ran inside a
production build of Next.js 16.5.3 that day.

## Run it

```bash
cd engineering/tested-backend && npm ci      # npm 11.10 or newer reads the safety settings in .npmrc
npm run test:local      # starts a throwaway Postgres, runs 85 tests (about 4 seconds)
npm run break           # breaks 67 rules one by one in copies; every one must turn a test red (about 20 seconds)
```

`npm run break -- csrf` runs only the breaks with "csrf" in their name. With your own test server, set
`TEST_DATABASE_URL` and use `npm test`.

## Where to look

| You need | Read | The rule it shows |
|---|---|---|
| The last place sold once | `src/bookings.ts` (`reserve`) | Lock the class row, **then** count in a second statement. A count in the same statement as the lock can use old numbers. |
| "Press twice, book once" | `src/bookings.ts` (`book`) | A key per attempt, saved with the answer in the same transaction. Same key with different content is refused (422). |
| Studios that can't see each other | `db/migrations/0002_tenant_wall.sql`, `src/db.ts` | Postgres checks the studio on every row. The app connects with a weak role; the owner role only runs migrations. |
| Who may call what | `src/app.ts` | Each address has to state its access level, or the code doesn't compile. The access test reads the same list. |
| Sign-in, sessions, reset | `src/auth/` | Only a hash of the session token is stored. The answer never tells whether an email has an account. |
| Payments that count once | `src/payments/webhook.ts` | Check the signature on the raw bytes. Save "seen" and the effect together. Amount and currency must match. |
| Email that isn't lost | `src/jobs.ts`, `src/worker.ts` | The job is saved in the same transaction as the booking, and retried with growing waits. |
| Fetching an address a user typed | `src/security/safe-fetch.ts` | Check the address DNS gave, then connect to that exact address. |
| Uploaded pictures | `src/security/upload.ts` | Judge the bytes, not the name. Give it a new name. |
| An AI helper with tools | `src/ai/assistant.ts` | It reads as the signed-in person. It proposes changes, and a person confirms them. |

## Put it in Next.js

`createApp(...)` returns `handle(request, { ip })`, which takes and returns the web's own `Request` and `Response`.
In `app/api/[...path]/route.ts`:

```ts
let app: ReturnType<typeof createApp> | undefined;
const handler = (request: Request) => {
  const { pathname, search } = new URL(request.url);
  // Behind a proxy, request.url can hold an inside address. Rebuild it from your own setting.
  return (app ??= start()).handle(new Request(new URL(pathname + search, process.env.APP_ORIGIN), request), {
    ip: request.headers.get('x-real-ip') ?? 'unknown', // only if your host sets this header itself
  });
};
export { handler as GET, handler as POST, handler as DELETE };
```

Create the app on the first request, as here: `next build` loads this file, and there is no database then. Imports
that end in `.ts` need `allowImportingTsExtensions` in `tsconfig.json`.

## Before real customers use it

It is an example, not a finished product. It leaves out: a payment company (the `checkout` and `refund` functions are
yours to connect), an email sender, two-step sign-in and passkeys, deleting an account, an admin screen, and file
storage. It has not been checked by an outside security tester.

## Rules when you copy from it

- Copy the test together with the code, then break the code once to see the test fail.
- Add an address: give it an access level, and the access test covers it at once.
- Add a table: turn on the wall, or list it in `test/access.test.ts` with a reason.

## Related

`engineering/system-design`, `engineering/database`, `engineering/auth`, `engineering/app-security`,
`engineering/payments-email-jobs`, `engineering/ai-features`.
