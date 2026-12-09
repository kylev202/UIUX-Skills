---
name: social-x-post-card
en_name: "X / Twitter Post Card"
emoji: "𝕏"
description: "Realistic X post card with engagement metrics (likes, reposts, views), suited to video overlays or shareable image cards."
en_description: "Realistic X post card with engagement metrics (likes, reposts, views), suited to video overlays or shareable image cards."
category: card
scenario: marketing
aspect_hint: "1280×720 or 1080×1080"
featured: 44
tags: ["twitter", "x", "social", "card", "overlay"]
example_id: sample-social-x-post-card
example_name: "X Post Card · AlchainHust quote"
example_format: markdown
example_tagline: "X dark mode + engagement metrics"
example_desc: "A one-idea post with 12.3K likes / 1.2K reposts and a verified badge"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · x-post"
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
  example_prompt: "Use the X / Twitter Post Card template to turn my content into a realistic X post card with engagement metrics for a video overlay or shareable image card. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: X (Twitter) Post Card]
[Intent] Render a post (or the user's key line) as a highly realistic X post card, for video overlays, image posts on X, or a personal knowledge archive. Inspired by hyperframes x-post.

[Canvas] 1280×720 or 1080×1080, dark background `#0f1419` or light background `#ffffff` (matching the X theme); card centered with a soft shadow. The card is `w-full max-w-[640px]` so it also fits a phone-width preview.

[Card structure]
- Frame: 16px radius, 1px border `#2f3336` (dark) / `#eff3f4` (light), 16px padding.
- Top row: avatar (48×48 circle, CSS gradient placeholder) + display name + `@username` handle + blue verified badge + time (12-15px, gray).
- Body: 17-22px, weight 400; links in X blue `#1d9bf0`, hashtags and mentions the same color; 0.6em between paragraphs.
- Optional: a quoted post (small nested card, gray background, 12px radius).
- Optional: one image (CSS gradient + a caption placeholder, never an external image URL), 16:9, 12px radius.
- Timestamp row under the body: `8:42 PM · May 11, 2026 · 2.1M Views`.
- Engagement row: icon + count for reply / repost / like / views, then share. Inline SVG line icons in one set (18px, 1.75 stroke), gray, changing color on hover; a liked post shows a filled pink heart.
- Optional X logo, single-line SVG, top right.

[Fonts]
- Latin: `Chirp` (X's typeface) → fallback `Inter` or `Segoe UI`.
- If the post itself is Chinese or Japanese, add `Noto Sans SC` / `PingFang SC` as a fallback.
- Numbers: same family as the text, not mono.

[Design details]
- Light palette: bg `#fff`, text `#0f1419`, secondary `#536471`, border `#eff3f4`, accent `#1d9bf0`.
- Dark palette (recommended for video overlays): bg `#000`, text `#e7e9ea`, secondary `#71767b`, border `#2f3336`, accent `#1d9bf0`.
- Number formatting: 1.2K / 4.5M (never a raw 1234).
- Content must come from the user's input; never invent a post.
- If the user's input is data, summarize it into one quotable post (≤ 280 characters).
- Single-file HTML; inline SVG icons; no external image URLs.
- Optional: a subtle radial highlight `radial-gradient(...)` behind the card to help legibility on video.
