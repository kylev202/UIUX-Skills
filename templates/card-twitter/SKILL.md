---
name: card-twitter
en_name: "Twitter Share Card"
emoji: "🐦"
description: "Twitter quote or data card designed to pair with a post."
en_description: "Twitter quote or data card designed to pair with a post."
category: card
scenario: marketing
aspect_hint: "1600×900 (16:9)"
tags: ["twitter", "x", "quote", "pull-quote"]
example_id: sample-twitter-quote
example_name: "Twitter Card · Quote"
example_format: text
example_tagline: "Dark 16:9 quote card, screenshot it and post"
example_desc: "High-contrast quote template on a grid texture with crisp warm radial light and film grain"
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
  example_prompt: "Use the Twitter Share Card template to turn my content into a Twitter quote or data card designed to pair with a post. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Twitter Share Card]
- Container `w-[1600px] h-[900px]` (16:9), dark or light depending on the mood of the content. To keep it legible in narrow previews, wrap it in an inline-size container and write sizes as multiples of `--u: calc(100cqw / 1600)` so the card scales instead of reflowing.
- One hero quote in the center (about 96-110px, serif, semibold, 2-3 lines max, `text-wrap: balance`). Highlight one or two key words in italic + the accent color.
- Below it: author byline + avatar placeholder + handle.
- Small tag in the top-left (type: "Insight" / "Data" / "Quote").
- Brand watermark in the top-right or bottom-right.
- The card carries a subtle texture (grid / noise / dot pattern). Light comes from sharp radial gradients plus an SVG grain overlay, never from large `filter: blur()` blobs.
- It should be ready to screenshot and post as-is: simple and punchy.
