# Checklist — Waitlist Page

## P0 — Must pass before emitting `<artifact>`

- [ ] Page has exactly one primary CTA (the email field + submit button)
- [ ] No hero gradient that spans more than 20% of the viewport height
- [ ] Both inputs have visible `<label>` elements linked by `for`/`id` (placeholders are examples, not labels)
- [ ] No invented social proof numbers (e.g., "10,000 people waiting")
- [ ] **No countdown timer present** — countdown timers are an explicit anti-pattern for this skill (see SKILL.md §Quality gates)
- [ ] No horizontal scroll at 375px viewport
- [ ] No generic emoji icons used as decorative elements, and no looping marquee or ticker
- [ ] Typography uses one font family (display and body tokens set to the same family unless the brand needs two)
- [ ] Hero leads with an image (brand photo or a background-library image); the image path resolves
- [ ] First name field has no `required` attribute
- [ ] Work email field has `type="email"` and `required`
- [ ] Form does **not** use `novalidate`; JS guard calls `checkValidity()` before showing success state
- [ ] Success message uses `role="status"` or `aria-live="polite"` so screen readers announce it
- [ ] All color values derived from DESIGN.md; only allowed hardcoded exception is `#2D6A4F` for `--success`
- [ ] All user-supplied text tokens are HTML-escaped; color tokens adhere to strict grammar (`#hex`, `rgb/hsl/oklch`, `color-mix()`) and contain no unsafe characters (`;`, `{}`, `<`, `>`, `/*`, `@`, `url(`); font name tokens are URL-encoded in the Google Fonts URL; `{{LOGO_MARK}}` is escaped text initials or strictly sanitized inline SVG (no scripts/events)

## P1 — Should pass for quality submission

- [ ] Hero section is visually distinct and above-the-fold
- [ ] Email submit button has hover and active states
- [ ] Form validation gives inline feedback that says how to fix the email, keeps what was typed and moves focus to the field
- [ ] Page is scrollable (not clipped) at 375×667 and 390×844; CTA visible without scroll at those sizes
- [ ] Entrance motion is removed under `prefers-reduced-motion: reduce`
- [ ] All interactive elements have visible focus styles (not just `outline: none`)
- [ ] Keyboard: Tab reaches each form field and the submit button; Enter submits the form
- [ ] Color contrast of body text on background meets WCAG AA (≥ 4.5:1)
- [ ] Color contrast of button label on button background meets WCAG AA (≥ 4.5:1)
- [ ] Color contrast of logo text/initials on logo container background meets WCAG AA (≥ 4.5:1)
- [ ] Logo alt text or `aria-label` present if logo is an `<img>` or meaningful SVG
- [ ] The decorative hero image has `alt=""` and `aria-hidden="true"`
- [ ] Every `[REPLACE]` slot is filled with real content or its block is deleted
- [ ] `<html lang="">` attribute is set to the correct language code

## P2 — Nice-to-have polish

- [ ] Google Fonts loaded with `display=swap` to avoid FOIT
- [ ] Form inputs have matching `autocomplete` attributes (`given-name`, `email`)
- [ ] Subtle micro-animation on button hover (scale or opacity only — no layout shift)
- [ ] Headline and tagline stay readable over the image at 390, 820 and 1440 (check the scrim)
- [ ] Page title is `{{PRODUCT_NAME}} · Coming soon`, not a generic placeholder
