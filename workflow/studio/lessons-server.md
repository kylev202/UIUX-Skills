# What building servers has taught us

Mistakes found while building and breaking `engineering/`. All of them looked right when read. When a test, a user or a real
outage finds another one: fix it, add a line here, and add the check that would have caught it.

| What went wrong | The rule | What catches it |
|---|---|---|
| A cancelled booking could be refunded twice: the cancel button and the payment message each used their own key | One payment, one refund key, wherever the refund starts | `tested-backend/test/webhook.test.ts` |
| "Ten workers" noticed a missing lock on one run and missed it on the next | Make the collision happen: hold the lock in the test | `tested-backend/test/jobs.test.ts` |
| Four of 66 rules could be broken without any test noticing | Break each rule once and expect red | `tested-backend/scripts/break-it.ts` |
| A form test stayed green when the page after booking was gone | Check where the person ends up, not only what was saved | `forms-and-states/example/form.test.mjs` |
| The browser sent a form again by itself after the connection dropped | Every form that creates something carries a key | The same form tests |
| A backup command failed on tables with row-level security | A backup counts once it has been restored | `restore-drill.sh` and its test |
| A checker reported "no records" when it simply had no network | A tool that couldn't look must say so, and never guess good or bad | `payments-email-jobs/scripts/email-dns.test.mjs` |
| Four check scripts did nothing and reported success when reached through a linked folder | Test a tool the way people install it, and make "I did nothing" loud | `database/scripts/migration-lint.test.mjs` |

Paths start at `engineering/`; the form example and scripts sit inside their own skill there.
