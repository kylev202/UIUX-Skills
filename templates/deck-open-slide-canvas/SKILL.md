---
name: deck-open-slide-canvas
en_name: "Open-Slide 1920 Canvas Deck"
emoji: "🎨"
description: "Locked 1920x1080 canvas deck with React component-level free composition, not bound to a fixed template."
en_description: "Locked 1920x1080 canvas deck with React component-level free composition, not bound to a fixed template."
category: slides
scenario: design
aspect_hint: "1920×1080 (16:9)"
featured: 35
recommended: 9
tags: ["canvas", "open-slide", "freeform", "1920", "react"]
example_id: sample-deck-open-slide-canvas
example_name: "1920 Free Canvas · Sea Indigo"
example_format: markdown
example_tagline: "Locked 1920×1080 + free composition"
example_desc: "Sea Indigo palette + a single big-type question slide + corner marks"
example_source_url: "https://github.com/1weiho/open-slide"
example_source_label: "1weiho/open-slide"
od:
  mode: deck
  surface: web
  scenario: design
  featured: 0.17
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Open-Slide 1920 Canvas Deck template to turn my content into a locked 1920x1080 free-composition deck with React component-level layout. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Open-Slide 1920 Canvas Deck]
[Intent] For decks that should not feel templated (personal portfolios, unusual talks, art or design course decks). Give a fixed 1920×1080 canvas plus very strong type and palette constraints, and let the agent lay out each slide freely from its content, the way you would compose a React component. Inspired by 1weiho/open-slide.

[Hard technical spec]
- Canvas: every slide is exactly `width: 1920px; height: 1080px;` and is fitted to the viewport with `transform: scale(...)`. Compute the scale as `min(innerWidth / 1920, innerHeight / 1080)`, centre the slide, and keep a CSS fallback (`scale(0.7)`) so it still renders if JS never runs.
- Put the palette's background (and any gradient wash or grain) on `body` as well as the canvas, so the letterbox around a scaled slide is seamless instead of a black void.
- **No overflow, ever**: every slide's content must fit inside 1920×1080, and no scrollbar may appear.
- Type scale (px): `2xs:18 · xs:22 · sm:28 · md:36 · lg:48 · xl:64 · 2xl:88 · 3xl:120 · 4xl:160 · 5xl:220`. Use `text-wrap: balance` on headlines.
- Padding: one of three steps, 96 / 128 / 160.
- Every slide is a `<section class="slide" data-slide-id="<n>">`.

[Palettes: pick one per deck and keep it throughout]
- **Ash & Lime**: bg `#f1efea`, ink `#161616`, accent `#c5e803`.
- **Sea Indigo**: bg `#0a0e1a`, ink `#f5f5f7`, accent `#5ac8fa`.
- **Mate Mocha**: bg `#1a1411`, ink `#f5e9d6`, accent `#d97757`.
- **Pearl Rose**: bg `#fdf6f3`, ink `#1a1015`, accent `#ff5d8f`.

[Layout freedom: this is the core]
- No fixed template. Each slide picks its layout from the **nature of its content**: cover / question / quote / image-text / three columns / five columns / list / data card / full-bleed image.
- But every slide **must follow one rule**: there is only one visual focal point. One line, one number or one image; never "emphasise everything".
- Never set two equal blocks of text side by side; if items really are parallel, use a 3-column grid of equal weight.

[Type]
- Latin: `Inter Tight` (display) + `Inter` (body), or `Source Serif 4` for an editorial voice. A single serif italic word inside a sans headline is allowed as the one accent of voice.
- Don't mix sans and serif as equal partners across a deck; pick one voice.
- Mono: `JetBrains Mono` for data and timestamps.

[Design details]
- No decorative emoji (emoji inside the user's content are fine); no multi-colour rainbows; one accent colour only.
- No generic icon sets such as lucide or feather; write your own inline SVG.
- Backgrounds stay crisp: sharp radial washes plus an SVG grain overlay, or a structured hairline graphic (rings, grid). No blurred smears.
- Add ← / → keyboard navigation with hash sync; fixed corner marks: `№N/M` bottom-right, deck title bottom-left.
- Always use the user's real content; never lorem ipsum.
- Single-file HTML; Tailwind CDN; no external images.
