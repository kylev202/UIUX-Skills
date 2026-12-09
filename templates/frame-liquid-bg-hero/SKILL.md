---
name: frame-liquid-bg-hero
en_name: "Liquid Background Hero"
emoji: "🌊"
description: "Crisp-edged WebGL liquid background in a muted natural palette with one accent, under a two-tone headline, for video intros, landing heroes or posters."
en_description: "Crisp-edged WebGL liquid background in a muted natural palette with one accent, under a two-tone headline, for video intros, landing heroes or posters."
category: poster
scenario: video
aspect_hint: "1920×1080 (16:9) or 1080×1920 (9:16)"
featured: 39
tags: ["liquid", "fluid", "background", "hero", "html-in-canvas", "vfx"]
example_id: sample-frame-liquid-bg-hero
example_name: "Liquid Background Hero · Marbled paper"
example_format: markdown
example_tagline: "Oat, sand, sage and a copper vein"
example_desc: "Domain-warped marbling shader with crisp floated edges, under an ink headline and one CTA"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · vfx-liquid-background"
od:
  mode: video
  surface: video
  scenario: video
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Liquid Background Hero template to turn my content into a crisp liquid background in a muted natural palette with one headline and one CTA, for a video intro, landing hero or poster. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Liquid Background Hero

**Intent.** A video opening frame, a landing-page hero or a poster backdrop where the liquid belongs to the subject (marbled paper, ink, water, glaze, coffee, paint) and is coloured from that world. It should feel like fluid WebGL but stay a single file that opens with a double-click. Inspired by hyperframes vfx-liquid-background.

## Canvas
1920×1080 (landscape) or 1080×1920 (portrait). The liquid fills the frame edge to edge (a video frame has no outer margin). Used as a landing hero, it can sit inside the page's rounded container instead.

## Liquid background: three ways, by preference
1. **WebGL fragment shader** (default in the example, sharpest):
   - Runner copied from unslop `effects/shader-background.html`, extended to read up to five colours (`data-colors` → `u_c1..u_c5`) and a calm point (`data-calm` → `u_calm`, the text-zone centre in 0–1 uv).
   - Domain-warped fbm (`marble` in the example), slightly stretched sideways like combed ink, drifting at `u_time * .03`.
   - **Stepped palette with narrow `smoothstep`s** (about 0.008 wide): ground → light → mid → deep, so the bands have floated, defined edges. One thin accent vein on a single contour.
   - **Calm the text zone with a bias** (`f -= calm * .2`), not by blending toward a flat value: a blend flattens the noise gradient and blurs the edges.
   - DPR capped at 2, paper grain in the shader (about 3%), pauses off-screen and in hidden tabs, one still frame under `prefers-reduced-motion`.
   - Fallback: the body keeps a crisp CSS mesh in the same colours (hard-edged radial gradients, no blur filter), placed away from the text and the footer.
2. **CSS mesh + grain** (lightest): 3–5 hard-edged `radial-gradient(...)` shapes in the palette, each drifting with `@keyframes` (translate + scale, 8–14s, staggered); grain from unslop `effects/grain-and-gradients.html` on the backdrop only.
3. **Canvas 2D + noise** (middle ground): about 80 lines drawing metaballs or a noise field at full DPR (capped at 2), still frame under reduced motion.
Never a `filter: blur()` or `backdrop-filter` smear as the texture.

## Palette: muted and natural, one accent
Four or five colours from the subject's world plus one vivid accent used for one or two jobs (the vein and the CTA chip). Light grounds take ink text; check every text pair with `core-design/unslop/scripts/contrast.mjs`.
- **Marbled paper** (example): oat `#ebe5d8`, sand `#d8c9ad`, sage `#a5ad92`, olive `#58634b`, accent copper `#b9542a`; ink `#1b1d17`, second ink `#4a4e42`.
- **Stone & clay**: `#e9e6e1`, `#cfc6ba`, `#a39484`, `#5e5148`, accent `#d4692e`.
- **Tide**: `#e6ebe8`, `#bfcfcb`, `#7f9c9a`, `#2f4a4c`, accent `#e0a43a`.
- **Espresso**: `#efe6da`, `#cdb59a`, `#8a6a4f`, `#3b2a20`, accent `#d9772f`.
No violet/indigo default, no rainbow, no neon.

## Type layer
- One family (the example: Albert Sans from `website-library/07/fonts/`); hierarchy from size and weight only. No serif or italic accent phrase.
- Bottom left over the calm zone: a two-tone headline (first phrase ink, the rest in the second ink), 6–6.5vw, weight 600, tracking about −0.045em, `text-wrap: balance`, two lines on desktop.
- One sentence under it (17–21px, 40ch max), then one black pill CTA with a round accent arrow chip.
- A top bar (wordmark left, one short note right) and a bottom-right line (place and site link, underlined). Sentence case; no tracked uppercase chips, no template names, no grid overlay.

## Motion layer
- The liquid drifts slowly; knobs: noise stretch `vec2(.9, 1.25)`, warp strength (`2.4`, `2.2`), band thresholds, calm bias and radius.
- Copy rises once in a 100ms stagger (700ms, `cubic-bezier(.2,.8,.2,1)`); the CTA presses to 0.97 and its arrow slides 3px on hover.
- One WebGL canvas per page, never more. Reduced motion: still liquid, no entrance.

## Design details
- Single-file HTML; fonts may be referenced relatively. No other external images.
- Use the user's headline. If the input is data, distil it into one short line (about 8 words).
