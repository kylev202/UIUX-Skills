---
name: a11y-testing
description: "Test a website for accessibility against WCAG 2.2 AA, the level EU law (European Accessibility Act, EN 301 549 v4.1.1) and most procurement now point to. Use before launch, after building from a template, when adding forms, dialogs, menus or carousels, or when asked whether a site is accessible or compliant. Combines an automated axe-core scan in a real browser at phone and desktop widths with a keyboard check and a scripted manual pass for what tools cannot judge."
---

# Accessibility testing

Accessibility is now a legal requirement for many sites, not a nice-to-have. The European
Accessibility Act has applied since **28 June 2025** to e-commerce, banking, transport
booking, e-books and more, for any business selling into the EU (micro-enterprises
providing services are exempt). Its harmonised standard EN 301 549 **v4.1.1**, published
2 September 2026, moves the web baseline from WCAG 2.1 to **WCAG 2.2 AA**. In the US, the ADA
Title II rule (2024) requires WCAG 2.1 AA for state and local government sites; an interim
final rule of 20 April 2026 pushed its compliance dates back about a year (to 2027 for large
entities). Private businesses still face ADA lawsuits, where courts usually look to WCAG. Treat
**WCAG 2.2 AA** as the default target for every site.

## Three layers, in order

1. **Automated scan:** `node scripts/axe-scan.mjs <file.html | url> …` runs axe-core 4.x
   in Chromium at 390 px and 1440 px against WCAG 2.2 A and AA, tabs through the page to
   check focus is visible, and flags focus targets under 24 px. Fix every serious and
   critical finding.
2. **Keyboard and screen reader pass:** follow [references/manual-pass.md](references/manual-pass.md).
   It takes 20-30 minutes per template and catches what scanners can't: focus order,
   traps, meaningful alt text, announcements, reading order.
3. **Regression tests:** in Playwright, lock the accessible structure of key components
   with aria snapshots (`await expect(page.getByRole('navigation')).toMatchAriaSnapshot(...)`)
   and run `@axe-core/playwright` in CI. Playwright 1.66 added `[required]` to snapshots,
   so older snapshot files may need updating.

Automated tools detect only part of WCAG failures (estimates run from about a third to just
over half). A clean scan never means "accessible".

## What WCAG 2.2 added (the criteria most often missed)

| SC | Level | Requirement | Typical failure |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | The focused element is not entirely hidden by sticky headers, cookie bars or chat widgets. | Tabbing behind a sticky header. Fix with `scroll-padding-top`. |
| 2.5.7 Dragging Movements | AA | Anything done by dragging also works with a single pointer (click or tap). | Drag-only sliders, sortable lists, before/after comparisons. |
| 2.5.8 Target Size (Minimum) | AA | Pointer targets are at least 24×24 CSS px, or spaced so a 24 px circle around each doesn't overlap another. | Icon buttons, close buttons, inline pagination dots. |
| 3.2.6 Consistent Help | A | Help (contact, chat, FAQ link) appears in the same place across pages. | A contact link that moves between header and footer. |
| 3.3.7 Redundant Entry | A | Don't make people re-type information they already gave in the same process. | Shipping and billing address both required with no "same as" option. |
| 3.3.8 Accessible Authentication (Minimum) | AA | No cognitive test (remembering, transcribing) to log in, unless there's an alternative. Allow paste and password managers. | Blocking paste in password fields; image CAPTCHAs with no alternative. |

WCAG 2.2 also removed **4.1.1 Parsing**. WCAG 3 is still a working draft (March 2026 draft
and later updates): don't target it yet.

## Fixes for the most common findings

- **Colour contrast:** 4.5:1 for body text, 3:1 for large text (24 px, or 18.66 px bold) and for
  UI component boundaries and focus indicators. Text on photos needs a scrim; check the
  worst part of the image, not the average.
- **Landmarks:** one `<main>`, a `<header>`/`<nav>`/`<footer>`; everything visible sits inside one.
- **Names:** every button and link has a name; icon buttons get `aria-label`. When a control
  has visible text, its accessible name must contain that text (2.5.3 Label in Name).
- **Nested interactive:** don't put buttons or links inside an element with `role="img"`,
  `role="button"` or inside another link.
- **Forms:** every input has a `<label>`; errors are text tied with `aria-describedby`;
  `autocomplete` tokens on personal fields (1.3.5).
- **Motion:** honour `prefers-reduced-motion`; nothing flashes more than 3 times a second;
  anything that moves for more than 5 seconds can be paused.

## Rules

- Native HTML first: `<button>`, `<a href>`, `<dialog>`, `<details>`, `popover`, `<label>`.
  ARIA only fills gaps, and bad ARIA is worse than none.
- Never remove focus outlines without a visible replacement. Use `:focus-visible`.
- Never put "accessible" or "WCAG compliant" in a deliverable on the strength of an
  automated scan. Say which checks ran.
- An overlay widget does not make a site compliant and can block assistive technology.

## Related

- `core-design/web-design-guidelines` for the broader interface review.
- `charles/charles-color-analysis` and `core-design/unslop/scripts` for contrast fixes.
- `production/web-platform` for native dialogs, popovers and invoker commands.
- `production/launch-checklist` runs this as one step before launch.
