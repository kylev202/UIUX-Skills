# Unslop pass 2, batch D: email-marketing, weekly-update, simple-deck

Mode: Redesign per template (size S each). Roles played solo in order: art-director, frontend-engineer,
design-critic. Command skill sections applied: 2, 2b, 2c, 2e (Swiss rules for the decks), 2f, 3.

## Baselines (shot 2026-12-09, `scratchpad/u2-D/base/`)

### email-marketing
1. Hero is a code-drawn SVG sneaker blob on a radial wash: SLOP-I02 (div/SVG fake product), rule 6, plus SLOP-V01 wash behind it.
2. Three faces (Anton caps + Inter + mono) and tracked mono micro-labels everywhere: SLOP-T04, SLOP-S02, breaks one-family rule (2c).
3. Skewed orange "AXIS PRO." and an italic orange "Ember Flare" in the body: SLOP-T03 random emphasis; accent used three times.
4. "SPORT TEST" placeholder brand and an "EST · 2024" filler badge: SLOP-D01, SLOP-K02; em dashes in copy (W05).
5. Not email-safe: flex/grid layout, CSS classes only, `aspect-ratio`, no tables, no preheader, no Outlook fallback.

### weekly-update
1. Near-black Linear-style dark deck by reflex: SLOP-S07, SLOP-C06; three accents (yellow, violet, pink): SLOP-C02.
2. Every heading has a yellow `<em>` highlight word: SLOP-T03; weight 800 shouting scale: SLOP-T05.
3. Slides are one headline plus a stack of identical rounded rows; right halves empty: SLOP-L05, SLOP-L06, SLOP-L03.
4. Gradient area fills and a pink-to-yellow "blocked" box: SLOP-V01; mono crumbs as costume: SLOP-T04.
5. 8px nav dots (fails Fitts, 2f), no grid, charts squashed with `preserveAspectRatio="none"`.

### simple-deck
1. Each slide is one headline and a paragraph floating in a void; no grid, empty right half: SLOP-L06, SLOP-I01.
2. A "42%" billboard with no chart or comparison: SLOP-D04 hero-metric template.
3. Three equal rule-topped columns, recommended option not marked: SLOP-L03, rule 10.
4. Georgia quote mark as decoration next to system sans: SLOP-V05, two families; seed forces a serif display: SLOP-S01.
5. Inconsistent chrome (counter pill + hint only), accent eyebrow on every slide: SLOP-T02.

## Direction per template
- email-marketing: "Studio drop". Warm tan podium stage from the background library with a labelled product cut-out slot,
  one grotesk (Manrope), sand and stone palette, one ember accent, black pill CTA with round arrow chip, near-black footer band.
  Table layout, inline styles, 600px, VML fallback for Outlook, web-safe fallbacks, no JS.
- weekly-update: "Swiss ops board". Light stone deck in a rounded frame, 12-column grid, Inter Tight only, sage neutrals,
  one signal-orange accent that marks the anomaly only. Real SVG charts (trend, sparklines, SLA, forecast), a driver tree,
  an owner grid. Two near-black slides (anomaly, decision).
- simple-deck: "Board pre-read". Warm sand deck in a rounded frame, 12-column grid, Manrope only, oak and stone neutrals,
  one lime accent (fills only, never text on light). Cover with a boldly cropped library image (oak-curve), runway and
  spend charts as SVG, options table with the recommendation marked, owner table on the close.

## Build notes
- Backgrounds: `website-library/backgrounds/podium-tan-block.jpg` (email stage, focal 50% 62%, ink dark on the wall,
  product slot on the block) and `oak-curve.jpg` (simple-deck cover, focal 60% 55%). Licence comments added.
- Fonts: Manrope (email, simple-deck) and Inter Tight (weekly-update), variable woff2 referenced from `website-library/0x/fonts/`.
- Effects: no library effect copied. The decks reuse the seed's proven nav script and add a settle-in reveal pattern
  modelled on `components/effects/scroll-reveal.html` (IntersectionObserver, `.js` gate, reduced-motion off), plus
  SVG line draw (`pathLength=1`) and bar growth. Glass callout per 2c. One easing, 160/320/640ms.
- Email is table-only with inline styles, a VML `v:rect` stage fallback for Outlook, preheader, 44px nav targets.
- SKILL.md rewritten for all three; simple-deck `references/layouts.md` and `checklist.md` rewritten for the new seed
  (all 8 layouts rendered in a throwaway test page, then deleted).

## Fix loop 1 (after first renders)
- weekly: KPI flag text invisible on the dark card; nav pill muddy on dark slides (now dark glass everywhere); driver
  tree columns uneven + missing root connector; mobile reveal hid content in a full-page shot (reveal now desktop only);
  mobile tree connectors misplaced; chart labels tiny on phones.
- simple-deck: cover headline pushed the footer off at 1440 (hero size 6.6u → 5.8u); key-value borders broken by column
  gap; closing chip floating; seed body block not centred.
- email: CTA chip wrapped on 390px (nowrap, secondary link moved under the CTA); invented copy removed.
- All: grey headline tone darkened to pass 3:1 (contrast.mjs: 3.18 and 3.26).

## Rubric (0-4, 12 dimensions) after loop 1
| Template | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| email-marketing | 3 | 4 | 3 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 3 | 39 |
| weekly-update | 3 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 4 | 42 |
| simple-deck | 3 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 40 |
No P0/P1 open. Keyboard nav verified by pressing ArrowRight through every slide (counter + scroll position checked),
also at 1280×800 and with reduced motion.

## Lint (justified)
- 100vh: kept as fallback before `100dvh` on slides. Scroll listeners: part of the proven iframe-safe nav script.
- tabular-nums false positive: set on `body` in the decks. Email radius count: 24 container / 16 cards / 12-14 chips and
  slot / 999 pill / small dot radii; email cannot share CSS tokens.

## 2f check (still failing or partial)
- Email: Outlook renders the pill as a square button (no VML roundrect); product image is a slot until a cut-out exists.
- Decks: phone layout is a vertical stack without the fixed controls (native scroll instead); avatar stacks overlap
  initials slightly. Colour is never the only signal (outlier row and anomaly are labelled in text).

## Open items
- Real product cut-out for the email; host images on a CDN with absolute URLs before any send.
- Licence of the two library images unknown: internal templates only.
