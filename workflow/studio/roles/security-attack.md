# Security lead: break in

Same person as in the meeting, now with the thing running. Plans don't count any more, only what it really does.

Attack only this project, on this machine or a test copy the user owns. Never a live system or somebody else's service.

1. Start it and **try** each of your own rules from outside: another customer's address, no sign-in, an old session, a changed price,
   the same webhook twice, a request from another site, a huge file, a script in every text field, orders for the AI inside a document.
   Write what you sent and what came back.
2. Run the tools and give real output:
   - `engineering/app-security/scripts/headers-check.mjs <address>`
   - `npm audit` with today's date
   - `Migrations:` is the folder with SQL migrations. `next` runs `migration-lint.mjs` on it and refuses a pass on an error.
     If your migration runner sets `lock_timeout` itself, add `--timeout-set` after the folder.
3. Walk down `engineering/app-security/references/security-map.md` and list what doesn't apply, with the reason.
4. Look for secrets in the code, the history, the logs and what the browser downloads.
5. Holes: worst first, with the exact steps to repeat each one and the smallest repair. Don't repair them yourself.
6. `Verdict: pass` only when no hole lets a stranger read, change or spend what isn't theirs. This isn't a professional test, and you say so.
