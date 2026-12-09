---
name: frame-logo-outro
en_name: "Logo Outro Frame"
emoji: "🎬"
description: "Constructed-mark assembly and a clean lockup reveal for video outros or brand closing frames."
en_description: "Constructed-mark assembly and a clean lockup reveal for video outros or brand closing frames."
category: video
scenario: video
aspect_hint: "1920×1080 (16:9)"
featured: 40
recommended: 8
tags: ["logo", "outro", "branding", "end-card", "frame"]
example_id: sample-frame-logo-outro
example_name: "Brand Logo Outro · HTML Anything"
example_format: markdown
example_tagline: "Bone & Ember, constructed mark"
example_desc: "Logo assembly, brand name, tagline and CTA for the end of a video"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · logo-outro"
od:
  mode: video
  surface: video
  scenario: video
  featured: 0.16
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Logo Outro Frame template to turn my content into a video outro or brand closing frame with a constructed mark that assembles from its pieces and a clean lockup reveal. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Logo Outro Frame

**Intent.** The brand's closing frame at the end of a video: a real, constructed mark assembles from its pieces, the wordmark wipes in beside it, then the tagline and handles settle. The frozen end frame is a clean lockup that would pass on the brand's logo sheet. Inspired by hyperframes logo-outro; rebuilt on logo fundamentals (command skill section 2e).

## Canvas
1920×1080 (16:9). Portrait (9:16) switches to the stacked lockup through `@media (max-aspect-ratio: 1/1)`. A flat neutral ground: no vignette, no glow, no page-wide grain. Everything is sized from one frame unit `--u` (1% of a 16:9 frame's width), so any capture size matches.

## The mark (do this before any animation)
- Use the brand's real logo when one exists, redrawn as inline SVG of solid paths. Never a linked image.
- No logo yet: design one with 2e's process. Pick the type from the name (wordmark, lettermark, symbol plus wordmark), give the form a reason, and build it from two to five solid primitives on a 96-unit grid with one radius and one angle. The example: a square tile split by the closing-tag slash of `</html>`, two pieces, the slash at the angle of a typeset "/" (dx 30 over 96), outer corners r = 12.
- Test before you continue: solid black, reversed in white, at 16px and 24px, as a silhouette. No gradients, glows, hairlines or effects. Avoid the saturated clichés (AI sparkle, swoosh, globe, `</>` brackets, infinity loop).
- Colour last: ink plus one accent on one piece (about 60/30/10 across ground, ink and accent).

## Layout
- **Horizontal lockup** centred in the frame: mark, a gap of about 2u, wordmark. The mark spans the wordmark's ascender to descender, centred by visual mass.
- **Wordmark**: the brand name in one grotesk family (the example: Hanken Grotesk 640 from `website-library/09/fonts/`), lowercase or the brand's own case, tracking about −0.045em, about 7.4u.
- **Tagline**: one line, about 2.1u, weight 450, muted ink (5:1 or better), left-aligned to the wordmark's first letter. No coloured or italic emphasis words, no gradient.
- **Handles**: one quiet row near the bottom (site, social handle), sentence case, about 1.15u. No tracked uppercase, no middle-dot strips, no fake timecodes or frame labels, no year filler.
- **Portrait**: stacked lockup (mark above wordmark, centred), a larger tagline, handles stacked.

## Palette: pick one, never mix
- **Bone & Ember** (example): ground `#eeece6`, ink `#151513`, muted `#63615b`, accent `#ee5320`.
- **Graphite & Bone**: ground `#191918`, ink `#f1efe9`, muted `#a9a69f`, accent the brand colour.
- **Sage & Ink**: ground `#dfe3d6`, ink `#1b1f18`, muted `#4f5747`, accent `#c4572a`.
- **Brand**: the brand's own ground, ink and one accent. Check text with `core-design/unslop/scripts/contrast.mjs`.

## Motion layer
- One easing for everything: `cubic-bezier(.16, 1, .3, 1)` (fast out, long settle). No bounce, no glow bloom, no shimmer.
- Sequence: mark pieces 0–0.98s (they arrive along the slash's normal, ±14px, 80ms apart, and close the gap); wordmark 0.6–1.35s (clip-path wipe from the mark side, −12px → 0); tagline 1.25–1.85s (rise 8px); handles 1.6–2.2s (fade). Frozen by 2.2s, so a capture at 3s is the clean lockup.
- Keyframes play once with `animation-fill-mode: both`. All motion sits inside `@media (prefers-reduced-motion: no-preference)`, so reduced motion shows the final lockup at once.
- Only `transform`, `opacity` and `clip-path` animate.

## Design details
- Single-file HTML; no Tailwind CDN and no script needed.
- Use the user's brand name, tagline and handles. Without them, fall back to "html anything" / "Anything in, beautiful HTML out." / `htmlanything.dev`, `@htmlanything`.
- Final check (2e): squint, greyscale, small size, repeated radius and spacing, nothing left that can be removed.
