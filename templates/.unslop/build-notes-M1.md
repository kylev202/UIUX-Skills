# Build notes: batch M1 (motion)

Owner folders: saas-landing, pricing-page, waitlist-page, web-prototype, blog-post, release-notes-one-pager.
Effects copied from `.claude/skills/unslop/references/library/components/effects/` (MIT) and restyled to each page's tokens (`--ease-out: cubic-bezier(.2,.7,.2,1)`, page accent and radius).

## Shared motion contract (all pages)
- `<head>` adds `.js`, plus a 2 s fallback that adds `.is-entered`, so a script failure never leaves content hidden. No JS means nothing is hidden.
- Hero entrance: `split-text.html` (words, or chars for short display type) + `data-enter` blocks with `--d` delays ~100 ms apart.
- Scroll reveal: `scroll-reveal.html`, adapted. A block is hidden only if it is still below the fold at the user's **first scroll**, then revealed on entry. Static and full-page screenshots (which never scroll) therefore show every section. Verified with a wheel-scroll script: all `[data-reveal]` elements end visible, and they do animate in (7 on saas-landing, 11 on release notes).
- `prefers-reduced-motion: reduce`: no transitions, everything at its end state (checked with Playwright `reducedMotion: 'reduce'`).
- Every changed SKILL.md has a "Motion layer" section.

## Per template
- **saas-landing**: split-text hero; reveal on features/proof/tiers/closing; one narrative effect, a block-diff diagram (blocks scan, the edited block lights, only it travels the upload lane; end state is the static default). Features rebuilt: one lead feature with the diagram, two quieter ruled features; removed `01/02/03` numbering. Removed the `::before "Recommended"` filler badge. Fixed bug: `.wrap` padding killed vertical padding on proof/pricing sections (sections touched). Fixed mobile header overflow. Inline SVG logo replaces the `◰` glyph.
- **pricing-page**: split-text hero; gliding billing toggle (`scroll-stack-and-nav.html` pills, `aria-pressed`); price odometer (`numbers.html`) rolls Monthly ↔ Yearly per-month prices ($8 → $6.67, $14 → $11.67, matching "two months off") with a billing line underneath; reveal on table and FAQ. The toggle used to do nothing. The filler "Recommended" pill is gone: the Team tier is an inverted dark card with the one primary CTA. Removed the Chinese triggers.
- **waitlist-page**: split-text headline (extended to keep `<br>`), tagline/form stagger, the floor grid opens from the horizon, success line rises in; the existing ticker is the one loop. **Template bug:** unfilled `{{…_EXPRESSION}}` tokens are accepted as custom-property values, so every `var()` was invalid at computed time and the page lost all colours and fonts. Fix: a preview-defaults block of `@property … syntax:'<color>'; initial-value` (the Meridian palette) plus a system font on `html`. The placeholders are untouched, and filled tokens always win. SKILL.md step 3b tells agents to delete the block after filling. Fixed overflow at 390 (headline size, wrapping split units).
- **web-prototype**: example (Tomato) features rebuilt: a large live 25-minute timer card (the hero CTA really starts it and scrolls to it, the ring counts down) plus a stats card with sample bars that grow on view and a team status line. Removed the empty icon squares and the 🍅 emoji logo (now SVG). Seed `assets/template.html`: fixed `.hero-center {max-width:32ch}`, which crushed the h1 into one word per line. Added an auto-applied motion layer (first section = entrance, later sections reveal, grid cells stagger) and hid nav links under 720px (they overflowed).
- **blog-post**: the flat orange-to-grey hero is now a crisp inline-SVG editorial chart (P99 latency, Go to Rust, labelled illustrative) that draws itself on load; header enters in reading order; the pull quote and numbers figure reveal, and latency counts 38 → 4 (`numbers.html`). Added a caption and initials avatar, moved the drop cap off the italic deck, fixed a typo ("The lessons isn't"), removed em dashes in the copy, removed Chinese triggers.
- **release-notes-one-pager**: example rewritten with real sample notes (Filebase 2.3.1: 3 added, 5 fixed, explicit "None" breaking, 1 known issue with workaround, 3 upgrade steps); the version assembles char by char; rows reveal in order. Template: same hero-center fix, mobile nav fix and auto motion layer as the web-prototype seed.

## Verify
Screenshots at 1440×900 (WAIT=3000) and 390 full page in `scratchpad/shots-M1/final/`. Early frames (WAIT=150 to 300) of saas-landing, waitlist and release notes show the entrance mid-flight. No PAGEERR. Every mobile capture is 390 px wide (no horizontal overflow). CJK grep is clean.

## Notes for the director / critic
- Full-page screenshots are safe with this reveal pattern. Don't "fix" it back to CSS-hidden `[data-reveal]`, or full-page shots will go blank again.
- Left as is: saas-landing's "Used by teams at Anthropic, Stripe…" names are existing sample content (unverified social proof, consider labelling them). The waitlist template's `{{LOGO_MARK}}` slot text is clipped inside the 48 px circle. That is just the raw placeholder, and real initials fit.
