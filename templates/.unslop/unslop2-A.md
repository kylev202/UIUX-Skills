# Unslop pass 2, batch U-A: saas-landing, web-prototype, waitlist-page, faq-page

Mode: redesign (size M each, roles played solo: art-director, frontend-engineer, design-critic).
Style source: Kyle's Dec 2026 board (frontend-web-design 2c) + Laws of UX (2f).
Shots: `scratchpad/u2-A/` (base/ = before, root = after).

## Baseline (critique 0, shot at 1440x900 before any change)

**saas-landing (Filebase)**
1. Type-only hero floating on empty off-white, nothing visual above the fold (SLOP-I01, 2c "type-only hero is out").
2. Logo strip names real companies (Anthropic, Stripe, Linear, Vercel, Cursor) as customers: invented proof (SLOP-D03).
3. Uppercase tracked "Used by teams at" label (signs: uppercase labels); default 8px-radius terracotta buttons with no arrow chip (SLOP-K01).
4. Flat accent CTA band and a one-line footer: the page ends weakly (peak-end), no dark band rhythm (SLOP-L05).
5. Must survive: product story (block-level deltas, E2E, honest pricing), 3 pricing tiers, the block-diff diagram (one narrative effect), data-od-id hooks, sections hero/features/proof/pricing/footer CTA/footer.

**web-prototype (Tomato example + seed)**
1. Centered type-only hero (SLOP-L01, SLOP-I01) on white; seed hero identical with `[REPLACE]` text.
2. Serif display + system sans + mono eyebrow/meta: three families (SLOP-T03/T04, Kyle: one family per template).
3. Mono uppercase accent eyebrow on every section (SLOP-T02, SLOP-S02); generic feature cards with an icon square (SLOP-V06).
4. Example uses `scrollIntoView()`, which its own checklist bans; footer is one centered line.
5. Must survive: seed class inventory used by `references/layouts.md`, `[REPLACE]` slots, the six-token contract, the auto-tagging motion script, Tomato's live 25-minute timer.

**waitlist-page (Meridian example + seed)**
1. Synthwave orange perspective-grid floor + arc "coil" row + amber stripe (SLOP-V05 decorative chrome, signs: grids/glowing lines behind hero).
2. Ultra-wide Syne display at 800 weight + DM Sans: shouting scale and two families (SLOP-T05, signs: weight 800).
3. "COMING SOON ✳" uppercase marquee looping forever (SLOP-M02, lint rule 12 emoji x13).
4. Hairline inputs with placeholder-only labels, ~44px but no visible labels (craft: every input has a visible label); success is a single line.
5. Must survive: every `{{TOKEN}}` in assets/template.html, the single-CTA rule (form is the only interactive element), checkValidity guard, no novalidate, role="status" success.

**faq-page**
1. Centered generic header "Frequently Asked Questions" on #fafafa with nothing else (SLOP-L01, signs: template look).
2. Default #0066ff pills with a blue gliding indicator (SLOP-K01 library default, SLOP-C01-adjacent).
3. Every item an identical bordered card with a hover shadow (SLOP-L06 boxes instead of space); system font stack.
4. Copy tells: "Search for answers..." (signs: wordy placeholder), "seamlessly" (lint rule 9), "Yes!" exclamation, "What is your product?".
5. Must survive: search + category filter + accordion behaviour, data-category, data-od-id on header/search/categories/list/footer, no-JS open answers, grid-rows height animation.

## After (critique 1, one fix loop per template; shots at 1440x900, 820, 390 full, scrolled)

Shared effects (adapted, not copied): scroll reveal with the is-pending pattern (`core-design/unslop/references/library/components/effects/scroll-reveal.html`), grain overlay (`effects/grain-and-gradients.html`), gliding pill indicator (`effects/scroll-stack-and-nav.html`). One easing `cubic-bezier(.2,.7,.2,1)`, durations 160/240/800ms, all under `prefers-reduced-motion` guards. Backgrounds from `templates/website-library/backgrounds/` (licence unknown, noted in an HTML comment beside each image).

**saas-landing (Filebase).** Direction: a dark hero frame with a blue beam, a live glass sync panel and an even 3x2 bento of working controls. Backgrounds: `blue-light-beam.jpg` (mirrored so the copy sits on the dark side) and `grain-blue-wave.jpg` (CTA band). Font: Manrope only. Fix loop: hero copy contrast over the beam (mirror the image, darken the glass, add a mobile scrim); the "Current" version pill showed dark on dark (`.versions .current`). Proof uses fictional names marked as a sample; the real-company logo strip is gone.

**web-prototype (Tomato example + seed).** Direction: a golden-wall photo frame with a live timer glass card. The seed gains a full landing rhythm and `layouts.md` v2 (nine layouts). Background: `golden-wall-shadow.jpg`. Font: Inter Tight only (the display and mono tokens alias the body font). Fix loop: the assembled example was blank because the slice matched `<body>` inside a CSS comment; "Twenty-five" broke at the hyphen (nowrap). `scrollIntoView` is gone, and the hero CTA starts the timer.

**waitlist-page (Meridian example + seed).** Direction: a meadow hero with a glass form panel, a what's-coming section and a dark "After you join" steps band. Background: `meadow-hills.jpg`. Font: Instrument Sans only. Every `{{TOKEN}}` is kept (token meanings are re-mapped in SKILL.md). Fix loop: the tagline sat over the grass (radial scrim, image at z -2); the native bubble pre-empted the inline error (`invalid` handler); the lint filler badge was renamed.

**faq-page (Fieldnote help center).** Direction: a halftone sky frame, a white search card, sticky topic pills, a one-card accordion and a dark contact band. Background: `halftone-sky-blue.jpg`. Font: Albert Sans only. Fix loop: 546px of horizontal overflow on mobile (`min-width:0` and `minmax(0,1fr)`).

### Scores (0-4)

| | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| saas-landing | 4 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 4 | 40/48 |
| web-prototype | 3 | 4 | 3 | 4 | 3 | 3 | 4 | 3 | 3 | 3 | 4 | 3 | 40/48 |
| waitlist-page | 3 | 4 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 39/48 |
| faq-page | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 4 | 39/48 |

All four meet the stop criteria: at least 36/48 and no dimension below 3.

### 2f check (Laws of UX)
All pages pass: no page errors, scrollWidth 390 at 390px, 44px targets, visible labels, focus rings, inline errors that say how to fix the problem, and loading, empty and success states where the flow has them. Content stays visible without JS and motion respects reduced-motion. Flows tested: the Tomato timer starts (24:58, notifications paused); Filebase restores a version; the waitlist shows its error and success states; FAQ search for "refund" finds 1 answer and the empty state names the term.

Lint findings I left in place, with the reason: h1 `text-wrap: balance` is set globally; `.num` and stat classes carry tabular-nums; the scroll listener uses `once:true`; saas has 9 radius values (frame, card, inset, pill, focus and small block radii), which is a P3.

### Open items
- saas-landing: the radius count could be cut to 6 (P3); the proof section needs real customer quotes before launch.
- web-prototype seed: the `../../website-library/backgrounds/` image path breaks once the seed is copied out of the repo. SKILL.md tells the user to swap or copy the image.
- waitlist-page: the 21:9 product preview is a labelled `[REPLACE]` slot and needs a real screenshot.
- faq-page: the question list has no dot label of its own (the Topics label covers the row); the Guides, Status and Contact nav links are placeholders.
