---
name: frame-glitch-title
en_name: "Glitch Title Frame"
emoji: "⚡"
description: "Digital glitch, chromatic offset, and data-corruption title frame for video transitions or cyberpunk heroes."
en_description: "Digital glitch, chromatic offset, and data-corruption title frame for video transitions or cyberpunk heroes."
category: video
scenario: video
aspect_hint: "1920×1080 (16:9)"
featured: 37
recommended: 6
tags: ["glitch", "cyberpunk", "title", "transition", "vfx", "frame"]
example_id: sample-frame-glitch-title
example_name: "Glitch Title · SIGNAL_LOST"
example_format: markdown
example_tagline: "Cyan / magenta split + CRT scanlines"
example_desc: "Huge title, data-corruption artefacts and ASCII noise blocks in the corners"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · glitch"
od:
  mode: video
  surface: video
  scenario: video
  featured: 0.14
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Glitch Title Frame template to turn my content into a digital-glitch, chromatic-offset, data-corruption title frame for a video transition or cyberpunk hero. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Glitch Title Frame

**Intent.** A single hero frame, a video transition or a cyberpunk-style title. Inspired by hyperframes glitch.

## Canvas
1920×1080. Background near-black `#070708` or CRT dark grey `#0d0e10`, with a 56px grid (5% opacity) and horizontal scanlines (8% opacity, 2px apart).

## Main title
- Centred, 6–12vw, weight 800/900, in `Space Grotesk Bold` / `Inter Tight Black` / `JetBrains Mono Bold`.
- Colour: main layer `#f5f5f7`, with two ghost layers behind it:
  - cyan `#00f0ff` at translate(`-3px`, `1px`);
  - magenta `#ff2bd6` at translate(`3px`, `-1px`).
- Optionally slice the title with `clip-path` into 5–8 bands, each with its own `@keyframes` jittering translateX −10px → 10px for 80–160ms, staggered, for a "data corruption" split.
- Every few seconds trigger a "heavy glitch": the whole title smears horizontally for a frame, via `filter: url(#rgb)` or a plain CSS translate.

## Extra layers
- A caption row along the top (uppercase mono, 11px, opacity 0.6): `>> SIGNAL_LOST · CH-04 · 14:32:08`.
- One subtitle line under the title (16–28px, mono, opacity 0.7), partly overwritten with fake corruption (combining strike-through characters).
- `█▓▒░` ASCII noise blocks scattered in the corners.
- A timecode at the bottom (mono, opacity 0.4–0.5).
- A noise grain layer over everything: `background-image: url("data:image/svg+xml,...turbulence...")`, opacity 6–10%, `mix-blend-mode: overlay`.

## SVG filter (optional)
- Define `<filter id="rgb">` with `feColorMatrix` + `feOffset` + `feMerge` to offset the R/G/B channels, and apply `filter: url(#rgb)` to the title during the glitch moments.

## Design details
- Colours: black, white, cyan, magenta and a touch of amber for warnings only; never a full rainbow.
- Fonts: `Space Grotesk` or `JetBrains Mono` Bold.
- No lorem ipsum; use the user's title and subtitle.
- Motion uses `@keyframes` and switches off under `prefers-reduced-motion` (falling back to the static chromatic split).
- Single-file HTML.
