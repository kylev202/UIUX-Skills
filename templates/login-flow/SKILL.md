---
name: login-flow
description: Mobile login and authentication flow screens
od:
  mode: prototype
  platform: mobile
triggers:
  - login
  - sign in
---

# Login Flow Skill

A skill for generating mobile-first login and authentication screens. Use this when the user wants a
sign-in experience for a mobile app, including phone + SMS verification, password-based login, and
social SSO options. `example.html` (Stillroom, a sleep and meditation app) is the reference: a live
phone plus a strip showing all five states.

## Workflow

1. **Read reference files first** (see below)
2. **Clarify auth method**: phone/SMS, password, or social SSO
3. **Checklist gate**: verify P0 items before emitting `<artifact>`
4. **Build the HTML prototype** with every state: idle, typing (live validation), loading, error with
   the fix, success
5. **Wrap in `<artifact>` tag** referencing the output file

## Side Files

- `references/checklist.md`: P0/P1 acceptance criteria

## Screen anatomy (top to bottom)

- **Image band** (about a third of the screen): the app's own artwork or a photo of its world, with a
  short top scrim for the status bar and a lowercase wordmark with one line icon. One frosted pill
  callout (play chip + "Slow breath / Tonight, 12 min") pinned to the subject with a dot and a thin line.
  No logo tile, no gradient blob. Without client art, use a background from
  `templates/website-library/backgrounds/` (licence unknown: internal use only, say so in a comment).
- **Sheet**: white, 28px top radius, overlapping the image by 28px. A two-tone headline
  ("Sign in." in ink, the rest in grey). No "Welcome back".
- **Fields**: labels above, 52px filled inputs (16px radius, 1px ring; 2px ink ring on focus). Phone
  is a native `<select>` for the country code plus a `tel` input; password has a 44px show/hide button.
  A hint line under each field doubles as the validation message.
- **Primary**: a full-width black pill "Sign in" with a round accent chip holding an arrow. Forgot
  password sits above it as an underlined link. Then "or", Apple and Google as outline pills with
  monochrome glyphs, and "Create an account" at the bottom.

## States (all required)

- **Idle**: empty fields, hint explains why the number is needed.
- **Typing**: the number formats as you type (`07700 900123`), accepts spaces, dashes and +44, counts
  down the digits left, and ticks "Looks right" when complete. Caps Lock warning on the password.
- **Loading**: the spinner replaces the arrow inside the chip, the label reads "Signing in", fields lock
  (`readOnly`), the button gets `aria-busy`. No layout shift.
- **Error**: a banner (`role="alert"`) names the problem in plain words; the password field is marked,
  keeps its value and links to a reset; focus moves to it. Empty-field errors say what to enter, never
  "invalid".
- **Success**: the form swaps for a check ring that draws once, "You're signed in", what happens next,
  one primary ("Start session") and a quiet "Not you? Sign out".

## Design direction (defaults when the brand is silent)

- One grotesk family (Hanken Grotesk woff2 from `templates/website-library/09-larkspur-florist/fonts/`).
- Muted natural palette taken from the image (sage greys `#DCDDD3` / `#F3F3EE`, ink `#1D2219`) and
  one accent (apricot `#F2A65A`) used only as a fill under ink: the arrow chip.
- Error `#A3381F` on `#F8E6E0`, success `#2F6A3E`; never colour alone (icon + text).
- Preview page: the phone sits in one large rounded frame with a dot label, the headline, a segmented
  state switcher and a note card; a second frame below shows all five states side by side.

## Motion layer

- One easing `cubic-bezier(.23,1,.32,1)`, durations 160 / 240 / 600ms.
- The image settles once (scale 1.05 to 1, 1.2s). The error banner rises 8px. Success: the ring
  draws, then the check, then the text and button rise in 80ms steps.
- Press: buttons scale to 0.97; the chip arrow slides 3px on hover.
- The state switcher uses the gliding indicator from unslop's `effects/scroll-stack-and-nav.html`.
- `prefers-reduced-motion: reduce`: no settle, no draw, the spinner becomes a static ring.

## Mobile-First Constraints

- Viewport: 375px wide (iPhone standard); the preview page drops to one column under 1100px
- No horizontal scroll
- Safe area insets for notched devices (`viewport-fit=cover`)
- Input keyboards: `tel` for phone, `password` for password fields, matching `autocomplete` tokens
