---
name: card-xiaohongshu
en_name: "Xiaohongshu Card"
emoji: "📱"
description: "Xiaohongshu-style knowledge cards, arranged as a swipeable multi-card carousel."
en_description: "Xiaohongshu-style knowledge cards, arranged as a swipeable multi-card carousel."
category: card
scenario: marketing
aspect_hint: "1080×1440 (3:4)"
featured: 24
tags: ["xhs", "xiaohongshu", "rednote", "carousel", "image-post"]
example_id: sample-xhs-ai-habits
example_name: "Xiaohongshu Cards · AI tool habits"
example_format: markdown
example_tagline: "7-card carousel, Morandi gradients"
example_desc: "A set of practical tip cards, ready to screenshot for Xiaohongshu or WeChat Moments"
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
  example_prompt: "Use the Xiaohongshu Card template to turn my content into a Xiaohongshu-style swipeable knowledge-card carousel. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Xiaohongshu Image Cards]
- Output N consecutive cards, each `w-[1080px] h-[1440px]` (3:4), stacked in a vertical flex column so the set can be screenshotted whole or card by card. N depends on how much content the user gives: start at 3-6 for short content and go higher for long content (Xiaohongshu allows up to 18 images per post; 9 or fewer usually works best). One card carries one core idea.
- For narrow previews, make the deck an inline-size container and write sizes as multiples of `--u: calc(100cqw / 1080)` so cards scale instead of reflowing.
- Card 1 is the cover: a huge headline + a one-line kicker + one hook label (like "Save this one" / "All signal, no fluff").
- The middle cards unpack the body, one core idea each: a big number, a short headline, 1-2 short sentences or examples. In English, keep headlines to about 3-5 words and use `text-wrap: balance`.
- The last card is the wrap-up + call to action (Follow / Save / Share).
- Palette: soft Morandi tones or pinks; rounded shapes, lots of white space. A light SVG grain over the gradients keeps them from looking flat.
- Large type, generous line height, strong contrast (Xiaohongshu is read on phones; small text is unreadable there).
- A small watermark in the bottom-right corner of every card (author handle / date).
