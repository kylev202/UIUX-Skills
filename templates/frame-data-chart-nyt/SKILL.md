---
name: frame-data-chart-nyt
en_name: "NYT-Style Data Chart Frame"
emoji: "📈"
description: "NYT-newsroom typography, staggered reveal animation, and editorial-grade charts (line, bar, or range band)."
en_description: "NYT-newsroom typography, staggered reveal animation, and editorial-grade charts (line, bar, or range band)."
category: video
scenario: video
aspect_hint: "1920×1080 (16:9)"
featured: 46
tags: ["data", "chart", "nyt", "editorial", "frame"]
example_id: sample-frame-data-chart-nyt
example_name: "NYT-Style Line Chart · Global Users"
example_format: markdown
example_tagline: "Editorial-grade chart + staggered reveal"
example_desc: "Eight years of monthly active users as a line chart + NYT red accent + mono annotations"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · data-chart"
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
  example_prompt: "Use the NYT-Style Data Chart Frame template to turn my content into a frame with NYT-newsroom typography, staggered reveal animation, and editorial-grade charts. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: NYT-Style Data Chart Frame]
[Intent] Turn a piece of data (CSV / JSON / a one-line conclusion) into a single-frame or animated chart with the feel of a New York Times column, for video clips or social cards. Inspired by hyperframes data-chart.

[Canvas] 1920×1080, either warm paper `#f7f5ee` or ink black `#0e0e0e`; text colour is the opposite of the background.

[Layout]
- **Kicker on top** (11px uppercase, letterspacing 0.14em, colour = accent red `#a91d1d` or mint `#5fb38a`): data source + category, e.g. "GLOBAL · WEEKLY ACTIVE USERS · 2018–2026".
- **Big headline** (Cheltenham / Playfair / Source Serif Pro, about 4-5.6vw, optional italic accent phrase): a one-sentence conclusion. **The conclusion must be drawn from the user's data**; it states the finding, it does not describe the chart. English headlines run long: keep it to two lines at 1280 wide, use `text-wrap: balance`, and shorten the sentence before shrinking the type.
- **Chart area** (55-65% of the canvas):
  - Line: 1-2 lines; the main line is solid ink at 2.5px, a secondary line dashed at 1.5px; data points are 6px solid circles; label key points with small black mono text such as `2024 · 412M`, placed where they don't collide with the line.
  - Bar: all bars in ink, or one accent-highlighted bar; big number on top of each bar; category in italic (Cheltenham italic) below.
  - Range band: light grey fill `#e6e2d2` for the envelope + an ink centre line.
- **Source + footnote at the bottom** (10px mono, opacity 0.6): "Source: user data · Chart by html-anything".
- **Staggered reveal**: headline fades in (0s), kicker (200ms), the line draws via stroke-dashoffset over 1.2s ease-out (400ms), data labels follow at 100ms intervals. Set `pathLength="1000"` on the animated line so the dash maths matches its real length. All of it switches off under `prefers-reduced-motion`.

[Design details]
- **Never** use chart.js / d3 (unless loaded from the jsdelivr CDN); hand-written SVG is preferred, no more than 80 lines inline.
- Fonts: headline `Source Serif Pro` or `Cheltenham` (fall back to `Playfair Display`); body `IBM Plex Sans` or `Inter`; data labels `IBM Plex Mono`.
- One main colour (ink) + one accent (NYT red `#a91d1d` / editorial mint `#5fb38a` / warm orange `#d97757`, pick one).
- Y axis: hairlines only + 3-4 ticks, labels outside the axis in mono.
- No full-bleed gridlines, shadows or 3D bars; no emoji.
- Always use the user's data, plotted to scale: y = top + (max - value) × (plot height / max). If the input is a text conclusion, estimate plausible coordinates (but label the chart "schematic"); if it is CSV/JSON, plot it directly.
- Single-file HTML; annotation format next to data points: `<text class="annot">2024 · 412M</text>`.
