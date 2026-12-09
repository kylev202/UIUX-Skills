---
name: frame-logo-outro
en_name: "Logo Outro Frame"
emoji: "🎬"
description: "Segmented logo assembly, glow bloom, and tagline reveal for video outros or brand closing frames."
en_description: "Segmented logo assembly, glow bloom, and tagline reveal for video outros or brand closing frames."
category: video
scenario: video
aspect_hint: "1920×1080 (16:9)"
featured: 40
recommended: 8
tags: ["logo", "outro", "branding", "end-card", "frame"]
example_id: sample-frame-logo-outro
example_name: "Brand Logo Outro · HTML Anything"
example_format: markdown
example_tagline: "Midnight Indigo + glow bloom"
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
  example_prompt: "Use the Logo Outro Frame template to turn my content into a video outro or brand closing frame with segmented logo assembly, glow bloom, and tagline reveal. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Logo Outro Frame

**Intent.** The brand reveal frame at the end of a video: the logo assembles from pieces, blooms, the tagline floats up and a CTA settles. Inspired by hyperframes logo-outro.

## Canvas
1920×1080, black `#08090c` or a deep brand colour, with a subtle `radial-gradient(...)` vignette that brightens the centre and a light SVG grain so the field is not flat.

## Layout
- **Centre logo**: drawn in CSS or inline SVG from 4–8 geometric pieces (circles, squares, triangles, hairlines).
  - Entrance: each piece slides in from off-centre (±100px, different directions) with scale 1.4 → 1.0 and opacity 0 → 1, staggered 80ms; about 1.2s in total.
  - Once assembled, the logo gets a glow bloom: `filter: drop-shadow(0 0 32px <accent>99)`.
- **Brand name**: 6–8% below the logo, large (Inter Tight / SF Pro Display, 48–84px, weight 700–900, letter-spacing −0.02em). Enters with a fade-up after the bloom (from 1.4s).
- **Shimmer**: one light band sweeps across the brand name once (from about 2.1s). Put it on an overlay copy (`::after` with `content: attr(data-text)` and `background-clip: text`) and keep the real word a **solid colour**, so the band ends fully off the text and the frozen end frame is the clean lockup. Never put `color: transparent` on the word itself.
- **Tagline**: one line under the brand name (24–28px, weight 400–500, opacity 0.7), fades in at about 1.7s.
- **Bottom CTA and metadata**: a row such as `htmlanything.dev · @htmlanything · 2026`, 11px uppercase, letter-spacing 0.16em, opacity 0.5, separated by hairline dots.

## Palette: pick one of four, never mix
- **Midnight Indigo**: bg `#08090c`, accent `#7c5cff` (violet-blue glow).
- **Solar Amber**: bg `#0e0a08`, accent `#ffb547` (warm amber).
- **Forest Mint**: bg `#0a1410`, accent `#5fb38a` (mint green).
- **Bone & Ink**: bg `#f1efea`, accent `#0a0a0b` (no neon; an editorial take where the glow becomes a shadow).

## Motion layer
- Sequence: pieces 0–1.3s, glow 1.1–1.9s, brand 1.4s, tagline 1.7s, meta 2.1s, shimmer 2.1–3.3s. Everything is finished and frozen by about 3.3s; a screenshot after that shows the final lockup.
- All `@keyframes` use `animation-fill-mode: both` and play once (this is an end frame, it must not loop).
- Knobs: `--dx` / `--dy` per piece, the delays above, glow radius and colour, shimmer band colour and duration.
- `prefers-reduced-motion: reduce` removes every animation, so the static lockup shows immediately.

## Design details
- **Never** use a linked logo image; build the logo from pure CSS or inline SVG geometry.
- Fonts: `Inter Tight` / `SF Pro Display` / `Manrope`.
- Use the user's brand name and tagline. Without them, fall back to "HTML Anything" / "Anything → beautiful HTML".
- Single-file HTML; freeze when the animation ends (no loop, this is the last frame of a video).
- An optional 4–5px accent ribbon across the top adds brand recognition.
