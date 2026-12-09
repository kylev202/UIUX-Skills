---
name: frame-liquid-bg-hero
en_name: "Liquid Background Hero"
emoji: "🌊"
description: "WebGL-style fluid displacement background with a quote overlay, suited to video intros, landing heroes, or posters."
en_description: "WebGL-style fluid displacement background with a quote overlay, suited to video intros, landing heroes, or posters."
category: poster
scenario: video
aspect_hint: "1920×1080 (16:9) or 1080×1920 (9:16)"
featured: 39
tags: ["liquid", "fluid", "background", "hero", "html-in-canvas", "vfx"]
example_id: sample-frame-liquid-bg-hero
example_name: "Liquid Background Hero · Quote"
example_format: markdown
example_tagline: "Aurora Violet liquid"
example_desc: "Domain-warped liquid shader with crisp edges and grain, under a big paper-white quote"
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
  example_prompt: "Use the Liquid Background Hero template to turn my content into a WebGL-style fluid displacement background with a quote overlay for a video intro, landing hero, or poster. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Liquid Background Hero

**Intent.** A video opening frame, the hero at the top of a SaaS landing page, or a poster backdrop. It should feel like fluid WebGL, but stay a single file that opens with a double-click. Inspired by hyperframes vfx-liquid-background.

## Canvas
1920×1080 (landscape) or 1080×1920 (portrait), pick one. The background fills the frame.

## Liquid background: three ways, by preference
1. **WebGL fragment shader** (default in the example, sharpest):
   - Copy the runner from unslop `effects/shader-background.html` and add a domain-warped fbm shader (`liquid`): one full-screen triangle, uniforms `u_time`, `u_res`, `u_c1..u_c3`.
   - Render at device pixels with the DPR capped at 2. Map the noise value through a **stepped palette with narrow `smoothstep`s** (about 0.015 wide) so the liquid has defined, glossy edges, add one thin bright filament on a contour, and a little per-pixel grain.
   - Darken the centre slightly so the headline sits on calm space.
   - Fallback: the body keeps a crisp CSS mesh (radial gradients, no blur filter), so no-WebGL still looks finished.
2. **CSS mesh + grain** (lightest):
   - 3–5 large `radial-gradient(...)` ellipses in the palette, each drifting with `@keyframes` (translate + scale, 8–14s, staggered).
   - Finish with an SVG grain overlay (unslop `effects/grain-and-gradients.html`).
   - **Never** a `filter: blur()` or `backdrop-filter: blur(80px)` smear as the only texture; that is the soft, low-quality look this template must avoid.
3. **Canvas 2D + noise** (middle ground):
   - About 80 lines of inline JS drawing metaballs or a simplex noise field with `requestAnimationFrame`, at full DPR (capped at 2).
   - Falls back to a still frame under `prefers-reduced-motion`.

## Type layer
- Centred or bottom left: one huge quote (5–8vw, heavy sans with one serif italic phrase for contrast). Fonts: `Inter Tight` + `Source Serif 4` italic, or `Manrope` ExtraBold.
- Text colour is paper white `#fafaf8` or ink, depending on the background; `mix-blend-mode: difference` is an option when the background swings between light and dark, but check it stays legible.
- `text-wrap: balance` on the headline; English runs long, so let it break into 2–3 even lines.
- One subtitle line (small sans, opacity 0.8).
- Optional CTA chip, or a hairline and a metadata row at the bottom.

## Palette: pick one of four, no rainbows
- **Solar Peach**: `#ffb18a` + `#f78b4c` + `#d97757`, warm peach and orange.
- **Ocean Aqua**: `#5ac8fa` + `#0a84ff` + `#1e3a8a`, sea blue.
- **Aurora Violet**: `#a78bfa` + `#7c5cff` + `#1e1b4b`, aurora purple.
- **Forest Mint**: `#86efac` + `#34d399` + `#065f46`, mossy forest.

## Motion layer
- The shader drifts slowly (`u_time * 0.045`); the warp offsets set how fast the liquid folds.
- Knobs: noise scale (`* 1.15`), warp strength (`2.8`, `2.6`), band thresholds in the stepped palette, centre darkening in `mix(.5, 1., ...)`.
- The runner pauses off-screen and in hidden tabs; under `prefers-reduced-motion` it renders one still frame.
- One WebGL canvas per page, never more.

## Design details
- Forbidden: rainbow (more than 4 hues), PowerPoint gradients, neon glow stacks, blurry blob smears.
- No external images; everything is CSS, SVG, canvas or WebGL.
- Use the user's quote or title. If the input is data, distil it into one short line (about 8 words).
- Single-file HTML; motion can be switched off with `prefers-reduced-motion`.
