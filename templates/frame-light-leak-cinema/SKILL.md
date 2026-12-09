---
name: frame-light-leak-cinema
en_name: "Light-Leak Cinematic Frame"
emoji: "🎞️"
description: "Film light leaks, grain, 16:9 letterbox, and large serif type for cinematic openings or chapter cards."
en_description: "Film light leaks, grain, 16:9 letterbox, and large serif type for cinematic openings or chapter cards."
category: video
scenario: video
aspect_hint: "2.39:1 letterbox (1920×800) or 16:9 (1920×1080)"
featured: 36
tags: ["cinema", "film", "light-leak", "grain", "letterbox", "frame"]
example_id: sample-frame-light-leak-cinema
example_name: "Light Leak · REEL 03"
example_format: markdown
example_tagline: "Warm amber leak + 35mm grain"
example_desc: "2.39:1 letterbox, big serif italic title, skyline silhouette and sprocket holes"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · light-leak"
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
  example_prompt: "Use the Light-Leak Cinematic Frame template to turn my content into a cinematic opening or chapter card with film light leaks, grain, letterbox framing, and large serif type. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Light-Leak Cinematic Frame

**Intent.** A single opening frame for a documentary, a personal short or a video chapter card: warm amber light leak, 35mm grain and big serif type, with a classic film feel. Inspired by hyperframes light-leak.

## Canvas
- **2.39:1 letterbox** (recommended): 1920×800, or a 2.39:1 frame centred on black.
- Or 16:9: 1920×1080, no letterbox.

## Background
- Base: a deep warm tone (red-brown `#1a0d08`, deep green `#0a1410`, blue-violet `#0d0e1a`) built as a **banded sky gradient** (several defined stops, `in oklab`), not a single soft blob.
- **A crisp subject.** Give the frame one sharp graphic that belongs to the story: a skyline silhouette (inline SVG with a thin backlit crest line and a few lit windows), a horizon, a window frame, or a labelled image slot if a still will be dropped in. This is what keeps the frame from reading as soft mush.
- **Light leak**: it enters from the film edge. Use a linear gradient from one side with set stops (hot cream core, then amber `#ffb547`, orange `#ff7e3f`, rose `#d97757`, then clear), masked so it fades down the frame, `mix-blend-mode: screen`. Add one skewed streak and a thin 2px edge flash. Warm colours only: amber, peach, rose, dark yellow, **never cold blue**. Place the leak under the silhouette so the subject stays solid against it.
- **35mm grain**: a full-frame SVG `feTurbulence` (fractalNoise) layer, opacity 15–22%, `mix-blend-mode: overlay`.
- Optional: one `feDisplacementMap` for gate weave (use sparingly).

## Type
- Centre or bottom left, on the calm part of the sky: a big serif (EB Garamond / Source Serif 4 / Playfair Display), 5–8vw, weight 500 italic, warm white `#f5e9d6`. `text-wrap: balance`.
- Subtitle (16–24px), one line, opacity 0.8, same serif.
- Corner captions (uppercase, letter-spacing 0.22em, 10–11px, mono, opacity 0.6–0.8): "REEL 03 · CH I · 1985".
- Bottom row: coordinates, stock, frame name (mono, opacity 0.6).

## Optional extras
- **Film scratches**: a few 1px vertical lines, opacity 0.2, irregular spacing.
- **Sprocket holes**: evenly spaced cream squares along the top and bottom edges (`repeating-linear-gradient`).

## Motion layer
- Entrance: the whole frame goes from underexposed (`brightness(.25) contrast(1.2)`) to normal in 1.1s.
- The leak then breathes slowly (opacity to 0.78, a 3% drift) on a 12s alternate loop.
- Knobs: `@keyframes expose` duration and start brightness, `@keyframes breathe` period and drift.
- Motion is opt-in via a `.js` class and sits inside `@media (prefers-reduced-motion: no-preference)`; without it the finished frame shows.

## Design details
- Never more than 4 hues (dark background, two warm leak colours, cream text).
- Forbidden: blue or violet leaks (they break the film feel), emoji, neon, geometric dashboard ornaments, a blurred blob as the only texture.
- Use the user's title; infer plausible year, chapter and place metadata from their content.
- Single-file HTML; turn motion off with `prefers-reduced-motion`.
