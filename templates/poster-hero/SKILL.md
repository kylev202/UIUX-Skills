---
name: poster-hero
en_name: "Marketing Poster"
emoji: "🖼️"
description: "Vertical poster or Moments-style share image with strong visual impact."
en_description: "Vertical poster or Moments-style share image with strong visual impact."
category: poster
scenario: marketing
aspect_hint: "1080×1920 portrait"
tags: ["poster", "launch", "share-image"]
example_id: sample-poster-launch
example_name: "Marketing Poster · Product launch"
example_format: markdown
example_tagline: "9:16 share image for social feeds"
example_desc: "High-contrast launch poster with a QR placeholder, crisp mesh gradient and film grain"
od:
  mode: prototype
  surface: web
  platform: desktop
  scenario: marketing
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Marketing Poster template to turn my content into a vertical poster or Moments-style share image with strong visual impact. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Marketing Poster]
- Container `w-[1080px] h-[1920px] mx-auto` (9:16) with a full-bleed mesh background. For narrow previews, wrap it in an inline-size container and write sizes as multiples of `--u: calc(100cqw / 1080)` so the poster scales instead of reflowing.
- Top: breathing room + a brand mark or abstract geometry (the example uses hairline concentric rings radiating from the logo corner).
- Middle: the main headline is the visual center (about 170px, font-black, tight tracking), plus a one-line dek (`text-wrap: balance`).
- Lower: an info block with 3-5 key points, each a line icon + a short phrase. Inline SVG icons from one set, not emoji.
- Bottom: brand / QR code (SVG placeholder) + a one-line command or URL.
- Bold color: build the background from several sharp radial gradients (distinct color fields with defined falloff on a dark base) and add an SVG film-grain overlay. Never a single muddy linear gradient or large `filter: blur()` blobs. White text + one contrasting highlight color.
- Use SVG for decorative elements (circles / triangles / waves / grain texture).
- Watch `h1` sizing when Tailwind's preflight is loaded: scope heading rules (`.poster h1`) so the reset doesn't flatten them.
