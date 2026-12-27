---
name: testing
description: "Decide what to test in a web app and write tests that fail for the right reason: rules, database and two-at-once tests on a real Postgres, permission matrix, browser tests with Playwright, screenshots, flaky tests, and checking the tests by breaking the code on purpose. Use when adding tests, setting up Vitest or Playwright, when tests are slow or flaky, before a refactor, or when asked whether something is tested well enough."
---

# Testing

A test is worth something only if it fails when the thing is broken. Checked **2026-12-27**: Vitest 5.1, Playwright 1.66,
Node 22's own test runner, and the suites in this group.

## 1. What to test first

Start where a mistake costs the most, not where testing is easy.

1. Money, and things that can be sold twice
2. Who can see and do what
3. Sign-in and reset links
4. The two or three paths that earn the money, in a real browser
5. Rules with many cases (prices, dates, discounts)
6. Every bug you fix: first a test that shows it, then the fix

Skip: that a library works, exact class names, getters, a snapshot of a whole page.

## 2. Which kind

| Kind | Use for | Watch out |
|---|---|---|
| Plain function test | Rules with many cases | Pull the rule out of the component so it can be tested |
| **Server with a real Postgres** | Most of the value: locks, unique rules, permissions | Not SQLite, not a mock. PGlite has one connection, so it can't show two people at once |
| Component test | A tricky widget: date picker, combobox | In a real browser (Vitest browser mode or Playwright), not a fake one |
| Browser test | Whole paths: sign up, book, pay, cancel | Few and important. They are the slowest |
| Screenshot | A finished design system | Same machine image every time. Fonts differ between systems |
| Accessibility scan | Every state of every page | Finds only part of the problems. See `production/a11y-testing` |

## 3. Two at once

Tests that run one step at a time can't find double booking. Send 30 requests together and count:

```ts
const answers = await Promise.all(people.map((p) => book(p, classId)));   // 30 people, 5 places
assert.equal(answers.filter((a) => a.status === 201).length, 5);
```

It must use real connections to a real database. Then remove the lock and see it fail. If it still passes, the test is
too gentle: more people, fewer places.

Better still, **make the collision happen instead of hoping for it**: open a second connection, lock the row there, then run your
code and check that it does the right thing. Here a "ten workers" test noticed a missing lock on one GitHub run and missed it on
the next. The version that holds the lock itself notices every time (`tested-backend/test/jobs.test.ts`).

## 4. The permission table

Make the test read the app's own list of addresses, and try each as signed out, outsider, member and staff. A new address
is then covered the day it is added, and an address without a level fails. Same for tables: list them from the database
and fail when one has no row-level security. See `tested-backend/test/access.test.ts`.

## 5. Break it on purpose

`tested-backend/scripts/break-it.ts` changes one rule at a time in a copy and expects a red test. Writing it found
a real bug while all 83 tests were green: a cancelled booking could have been refunded twice. Do the same by hand for each
important rule:

1. Remove the rule. 2. Run the test. 3. Still green? The test is wrong. 4. Put the rule back.

Tools that do this for all code (Stryker) exist; they are slow, so aim them at the money files only.

## 6. Playwright

- Find things the way people do: `getByRole('button', { name: 'Book' })`, `getByLabel`. Not CSS classes.
- Use checks that wait: `await expect(page.getByText('Booked')).toBeVisible()`. **Never** `waitForTimeout`.
- Each test makes its own data. No order between tests.
- Sign in once, save the state to a file, reuse it. That file is a working key: keep it out of git.
- Don't test other companies' pages. Fake Stripe's screen; test your webhook with its signature.
- Freeze the clock (`page.clock`) for anything with dates.
- In the build: `trace: 'on-first-retry'`, and split over machines when it takes more than ten minutes.
- Run in the smallest phone size as well as desktop. Add one run with JavaScript off for the important form.

## 7. Flaky tests

A test that sometimes fails is a bug in the test or in the app. Often in the app. Don't add a retry and move on. Run it 50
times (`--repeat-each=50`), then look for: a fixed wait, shared data, today's date, a time zone, an animation, or two
requests that finish in either order.

## 8. Coming from older versions

Vitest 5 changed defaults that make old tests fail or pass wrongly. `clearMocks` is now on. An assertion you forgot to
`await` fails the test. `sequential` options are gone. Locators must match exactly one thing. Read its migration guide first.

## 9. In the build

Every push: types, lint, server tests with a Postgres service, browser tests. Slowest first to be split. Nothing merges red.
This repo does it for the examples: `.github/workflows/check.yml`.

## Not covered

Load testing, native mobile apps, contract tests between teams.

## Related

`engineering/tested-backend`, `engineering/forms-and-states` (browser tests to copy), `production/a11y-testing`.
