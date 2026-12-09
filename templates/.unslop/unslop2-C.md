# Unslop pass 2, batch C (graphics): build notes

Folders: image-poster, webgl-experience, frame-logo-outro, frame-liquid-bg-hero. Mode: redesign, size S each (solo studio: art-director, frontend-engineer, motion-designer, design-critic). Section 2e of the command skill (focal point, grid, Swiss poster, logo fundamentals, final graphic checks) applies to all four.

## Baselines (critique-0, shot at 1440x900 before any change)

**image-poster.** Code-drawn grey ball-and-dome "person" as the image (SLOP-I03, SLOP-I01, 2c "abstract art standing in for real content"); self-referential copy "An image project produced by the agent" (SLOP-W04, R9); random italic accent word in a serif headline (SLOP-T03, R3); mono tracked micro-labels and middle-dot strip (SLOP-S02, SLOP-T04, R4); cream paper + serif + clay accent (SLOP-S01); the meta row collides with the headline descenders (P0 overlap). Keep: one finished poster per turn, the dispatcher workflow, 3:4 aspect.

**webgl-experience.** Abstract domain-warped aurora with nothing to look at (signs: "purple nebula / abstract shader as hero visual", 2c "abstract shader art standing in for real content", SLOP-I01); near-black + acid lime accent (SLOP-S07); tracked uppercase lime eyebrow (SLOP-T02); fake liveness FPS badge pill (SLOP-D05); self-referential headline "Motion that runs on the GPU" (SLOP-W04); em dash in copy (SLOP-W05); no reduced-motion path, DPR cap fine. Keep: one full-screen live WebGL canvas, typographic overlay, DPR clamp, compile-error logging, no-WebGL fallback.

**frame-logo-outro.** "H" made of two bars and two random dots, with a purple glow bloom (signs: "logo as glowing mark", SLOP-V03, SLOP-C01); indigo radial wash + page grain (SLOP-V01, SLOP-S08); coloured words in the tagline (2c: no emphasis words); tracked uppercase meta and fake timecode/frame labels in the corners (SLOP-S02, SLOP-V05, SLOP-D05); Tailwind CDN + three font families. The mark fails 2e: not distinctive, the dots have no reason, it relies on glow. Keep: segmented assembly, brand name, tagline, CTA row, frozen end frame by about 3 s, reduced motion = static lockup.

**frame-liquid-bg-hero.** Purple/violet liquid (SLOP-V01, SLOP-C01); heavy sans mixed with a serif italic phrase (SLOP-T03, Kyle's one-family rule); decorative 64px grid lines (SLOP-V05) and page-wide grain (SLOP-S08); tracked uppercase chip rows with template names and "Reduced-motion safe" as content (SLOP-S02, SLOP-W08); 900-weight headline (signs: type). Keep: domain-warped stepped-palette shader (crisp edges, DPR 2, pause off-screen, still frame on reduced motion), CSS mesh fallback, one quote + one subtitle + CTA chip.

## Directions and builds

**image-poster: Swiss exhibition poster ("Bent oak").** One hard crop of `website-library/backgrounds/oak-curve.jpg` bleeding off the top and right over columns 3-6; "Bent oak" in Inter Tight 700 at 34cqw flush left (about 10x body); venue, description and red dates locked to columns 1-2 with the dates' baseline on the image's bottom edge; a ruled three-block footer on the same column lines. Ink, grey, paper and one red (#c8231a, 5.0:1, dates only). Sized in `cqw`, fits the viewport height. SKILL.md: reading order first, real subject cropped hard, no model lettering, a new Step 3 that sets the type on a six-column Swiss grid and exports the poster as PNG.

**webgl-experience: live light study of a product ("tova", jar No. 4).** Raymarched stoneware jar on a travertine plinth in a curved tan studio cove; the sun moves through a cross-mullion window, so the frame shadow slides over the wall and the highlight travels over the moss glaze. Range control (07:00-19:00, tabular readout), pause/play (aria-pressed), autoplay one sweep per 40 s and stops when touched; reduced motion = still frame, slider still works. Callouts are glass labels projected onto 3D points with the shader's camera. Overlay in Kyle's style: rounded frame, glass pill nav, two-tone hero, black pill CTA with arrow chip, light scrim under the copy. Runner pattern from `effects/shader-background.html` (DPR cap 1.5 with automatic drop on slow frames, off-screen pause, error logging). No-WebGL/no-JS fallback: `podium-tan-block.jpg` + status line. Font: Instrument Sans (website-library/08). SKILL.md rewritten around "the shader serves a subject" plus the overlay rules.

**frame-logo-outro: constructed slash mark, Bone & Ember.** A square tile split by the closing-tag slash of `</html>` (two solid paths on a 96 grid, r = 12, slash at dx 30/96), ink + one orange piece; lowercase "html anything" wordmark in Hanken Grotesk 640; tagline aligned to the wordmark; quiet handles row. Pieces arrive along the slash normal and close the gap, the wordmark wipes in, all frozen by 2.2 s. Stacked lockup for portrait. Mark tested at 16/24/64 px, black, reversed and colour (scratchpad marktest). Glow, shimmer, indigo wash, grain, ribbon, timecodes and Tailwind removed. SKILL.md rewritten on 2e (mark process and tests, lockups, palettes, motion).

**frame-liquid-bg-hero: marbled-paper liquid ("pell").** The liquid is the subject: a marbling bath in oat, sand, sage and olive with one copper vein; the text zone is calmed with a bias (keeps the edges crisp) rather than a blend. Runner extended to five colours plus a calm point. One family (Albert Sans, website-library/07), two-tone headline bottom left, black pill CTA with copper arrow chip, sentence-case bar and footer. Grid lines, page grain, serif italic and tracked chips removed; CSS mesh fallback moved clear of the text. SKILL.md: natural palettes, bias-not-blend, one family, new type layer.

## Verification
Shots in `scratchpad/u2-C/` (1440 first fold, 390 full, scrolled, plus webgl at 07:00 and 19:00 under reduced motion, and both WebGL pages with WebGL disabled). No PAGEERR. Lint: clean on three; webgl has one rule-18 hit on `.price`, a false positive (`.price` sets `font-variant-numeric: tabular-nums`). Contrast (contrast.mjs, pixels sampled from the renders): webgl ink body 6.3:1 or better at both sun extremes, second headline tone 3.4:1 at worst (64 px, large text); liquid ink-2 5.2:1 on sand; outro muted 5.2:1; poster grey 5.8:1, red 5.0:1.

## Scores (rubric, after one fix loop each)
| Template | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| image-poster | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 4 | 4 | 3 | 4 | 44 |
| webgl-experience | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 38 |
| frame-logo-outro | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 4 | 4 | 3 | 4 | 44 |
| frame-liquid-bg-hero | 3 | 4 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 4 | 3 | 3 | 40 |
No P0/P1 open. Fix loops: poster (headline 27→34cqw, image bottom aligned to the dates row, red darkened for AA); webgl (window moved into the sun path, exposure, light all day, scrim, mobile layout, fallback panel); outro (mark resized to the wordmark, portrait stacked lockup); liquid (calm by bias, two-line headline, fallback mesh).

## 2f check
- Poster and outro are graphics with no interaction; 2f applies to contrast and reduced motion only (pass).
- webgl: 44 px targets, labelled range, visible focus, one primary CTA, reduced motion honoured, works without JS (photo + copy). Open: nav links and bag are `#` stubs (template), callouts hidden on mobile (the lede carries the material).
- liquid: one primary action, 54 px CTA, focus ring, reduced motion honoured, content readable without WebGL.

## Open items
- Venue, dates, prices and brands (Nordal, tova, pell) are sample copy.
- Background images have an unknown licence (noted in each file's comment).
- On a portrait phone the liquid's calm zone leaves the lower two thirds mostly ground colour; fine as a frame, could take `data-calm` lower per aspect.
