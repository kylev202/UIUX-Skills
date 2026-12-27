---
name: forms-and-states
description: "Build forms that don't lose people's work, and screens for every state: loading, empty, error, partly loaded, sending, sent, connection lost. Includes a working booking form with 14 browser tests (keyboard, no JavaScript, double press, lost connection, small phone, accessibility). Use when building any form, checkout, sign-up or data screen, choosing when to validate, wiring React or Next.js form actions, or when users say a form is confusing or booked twice."
---

# Forms and states

The look of forms is in `core-design/unslop/references/library/patterns.md`. This skill is about how they behave when
things go wrong. Checked **2026-12-27** against GOV.UK's published form research, the Next.js 16.5 docs, and tests here.

```bash
cd engineering/forms-and-states/example && node server.mjs      # http://localhost:4180, needs nothing installed
npm ci && npx playwright install chromium && npm test           # 14 tests in a real browser
```

## 1. The order of work

1. **Ask less.** Every field needs a reason. Mark the optional ones, not the required ones.
2. **Write the rules once** (`example/rules.mjs`). The server always runs them. The browser may run the same file.
3. **Make it work without JavaScript first:** a real `<form method="post">`, and a redirect (303) after success, so refreshing
   doesn't send it again. Then add the quicker version on top.
4. **Break it on purpose:** press five times, cut the connection, go back, take the last place from under them.

## 2. When to say something is wrong

Sources disagree, so here is the choice and its reason. GOV.UK checks only when people press the button.
[Baymard](https://baymard.com/research-articles/inline-form-validation) and earlier studies found that checking a field
as people leave it helps many. All agree on this: **never complain while someone is still typing.**

- **Default:** check on press. After that, clear each message as soon as its field is right.
- **Also check on leaving a field** when the answer needs the server or is easy to get wrong: a username, a card number.
- **Live help is not an error:** characters left, password strength.
- Keep the button enabled. A grey button doesn't say what is missing.

## 3. Showing errors

- A summary at the top, "There is a problem", takes the keyboard focus. Each line links to its field. Same order as the page.
- The same sentence next to the field, tied to it with `aria-describedby`, plus `aria-invalid="true"`.
- "Error: " at the start of the page title.
- **Keep everything they typed**, except passwords and card codes.
- Say what to do: "Enter an email address like name@example.com". Not "Invalid email", not "Oops", not "Please".
- `novalidate` on the form: the browser's own bubbles can't be styled and vanish.

## 4. Accept how people write

Trim spaces and invisible characters. Drop spaces, dots and brackets from phone and card numbers. Names have accents,
apostrophes and one word. For email check only `something@something.something`; the confirmation email is the real check.
Use `autocomplete` (`name`, `email`, `tel`, `street-address`, `one-time-code`), the right `inputmode`, and 16 px text or
larger, or iPhones zoom in.

## 5. Sending

- Mark the button `aria-disabled`, not `disabled`: `disabled` drops the keyboard focus. Ignore more presses in code.
- **Give each form a hidden key, and let the server treat the same key as the same request.** Blocking the button is not
  enough: in the test, Chrome sent the POST a second time **by itself** when the connection dropped.
- Set a time limit. If it runs out you don't know whether it worked, so say that: "Press again: you won't be booked twice."
- Say something after about four seconds. Show grey shapes only after about 300 ms, or they flash.
- Show success before the server agrees (optimistic) only for small things that are easy to undo, like a heart. Never for money.

## 6. Every screen has more than one state

| State | Must have |
|---|---|
| Loading | The shape of what is coming. Old content stays visible while it refreshes |
| Empty, first time | What this is for, and the one button that fills it |
| Empty, after a filter | What was searched, and "clear filters" |
| Some of it failed | Show what worked. Put the message where the missing part would be |
| Failed | What happened, whether their work is safe, "Try again" that really tries again |
| Offline or slow | Keep what they typed |
| Not allowed | Who can give access |
| Someone else changed it | Show both; don't silently overwrite |

Ask of every screen: 0 items, 1, 1,000, a name of 60 characters, and a slow phone.

## 7. React 19 and Next.js 16

- **A form action clears the form when it finishes, even when it returned errors.** Send the values back and use them as
  `defaultValue`. **A `<select>` loses its choice even then:** also give it `key={state?.values.field}`. Or call the action
  yourself in `onSubmit` with `preventDefault()` and `startTransition`; then nothing is cleared. All three tried on
  Next.js 16.5.3 on the date above.
- Server Actions are public addresses. Check sign-in, permission and input inside each one.
- Don't `throw` for expected mistakes. Return them. Errors that are thrown reach the browser without their text in production.
- `redirect()` works by throwing, so never call it inside `try`.
- Libraries: plain `useActionState` for short forms; React Hook Form 7 or Conform for long or repeating ones. Conform is
  built around forms that work without JavaScript.

## 8. Long forms

One topic per page. Save each step on the server. Let people go back without losing anything. Show all answers before the
last step. Tell them at the start how long it takes and what they need to have ready.

## Not covered

Drag-and-drop builders, rich text editors, offline sync with conflict handling.

## Related

`core-design/unslop` (look), `production/a11y-testing`, `engineering/tested-backend` (the real server), `engineering/testing`.
