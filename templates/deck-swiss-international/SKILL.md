---
name: deck-swiss-international
en_name: "Swiss International Deck"
emoji: "🟦"
description: "16-column grid, one saturated accent, and 22 locked layouts (Klein Blue, Lemon, Mint, Safety Orange)."
en_description: "16-column grid, one saturated accent, and 22 locked layouts (Klein Blue, Lemon, Mint, Safety Orange)."
category: slides
scenario: marketing
aspect_hint: "16:9 landscape, paged"
featured: 1
recommended: 1
tags: ["swiss", "grid", "international", "ikb", "editorial", "facts"]
example_id: sample-swiss-international
example_name: "Swiss International · Product Roadmap"
example_format: markdown
example_tagline: "Klein Blue IKB + 16-column grid"
example_desc: "Two-slide preview, S01 Cover + S06 KPI Tower: full-bleed IKB title + four KPI bars"
example_source_url: "https://github.com/op7418/guizang-ppt-skill"
example_source_label: "op7418/guizang-ppt-skill"
od:
  mode: deck
  surface: web
  scenario: marketing
  featured: 0.001
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Swiss International Deck template to turn my content into a 16-column-grid deck with one saturated accent and 22 locked layouts. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Swiss International Deck]
[Intent] For facts, products, analysis and methodology. Extremely calm, rational and academic: no hand-drawn marks, no noise, no ornament. Inspired by op7418/guizang-ppt-skill Style B.

[Theme] **Pick exactly one of the four below; never mix them and never change the hex values**:
- **Klein Blue (IKB)**: accent `#002FA7`, paper `#fafaf8`, ink `#0a0a0a`. Business / AI / design.
- **Lemon Yellow**: accent `#FFD500`, paper `#f7f5ee` (pale cream), ink `#0a0a0a`. Youth / retail / sport. Text on the accent must be black (never white).
- **Lemon Green / Neon**: accent `#C5E803`, paper `#f7f5ee`, ink `#0a0a0a`. Sustainability / tech startups / Gen-Z brands. Text on the accent must be black.
- **Safety Orange**: accent `#FF6B35`, paper `#f7f5ee`, ink `#0a0a0a`. Industrial / automotive / urgent messages. Text on the accent is white, weight 600 or more.

[Layouts: a pool of 22 reusable layouts. Never add or modify a layout. **The slide count is set by the content**: keep going until the user's content is fully covered (short content starts at 6-10 slides, long content should go well beyond that, and a layout can repeat across sections)]
- **S01 Cover**: full-bleed accent + breathing ASCII dot field + reversed title + metadata chrome (date / № / topic).
- **S02 Vertical Timeline**: dashed axis with dots on the left; on the right each node = year + KPI + description.
- **S03 Statement**: centred 9.6vw display line + generous whitespace on the left + bottom hairline + note.
- **S04 Six Cells**: 2×3 grid; each cell: icon + number + short title + one-line description.
- **S05 Three Sub-cards**: hero title on the left + 3 horizontally stacked grey cards on the right.
- **S06 KPI Tower**: 4 columns of blue bars of varying height; icon on top of each bar; big number + label under it.
- **S07 H-Bar Chart**: horizontal ranking bars, width reflects the data, value at the end.
- **S08 Duo Compare**: vertical divider; Before on the left / After on the right.
- **S09 Closing Manifesto**: IKB block + ASCII dot field + manifesto on the left; white side with 3 key points on the right.
- **S10 Dot Matrix Statement**: centred manifesto + geometric dot matrix or ring matrix in the corners.
- **S11 Horizontal Timeline**: headline on top, hairline axis in the middle, evenly spaced nodes with step names below.
- **S12 Manifesto + Ink Banner**: headline + explanation in the top half; full-width black banner with reversed small text in the bottom half.
- **S13 Three Forces Cards**: ink hero block on the left; 3 grey cards on the right, each with a big number + text.
- **S14 Loop Diagram**: numbered steps on the left; SVG concentric rings on the right with a "LOOP" label at the centre.
- **S15 Image Matrix + Hero Stat**: 4×3 equal-height cards (12 items) + a big summary number + label at the bottom.
- **S16 Multi-card Brief**: 3×2 micro-cards; main text top-left, footnote bottom-right, one card highlighted in the accent.
- **S17 System Diagram**: headline + 3 paragraphs on the left; SVG of three concentric circles with outside labels on the right.
- **S18 Why Now**: 3 columns, each: category label + headline + description + number at the bottom (last column in the accent).
- **S19 Four Cards**: accent hairline on top + headline + 4 equal-width cards (metadata / title / body).
- **S20 Stacked KPI Ledger**: vertical rows separated by hairlines; big number left / label centre / icon right.
- **S21 Tech Spec Sheet**: title block left / 3 hairline KPIs centre / bars of varying height right / data at the bottom.
- **S22 Image Hero**: full-width image on the top 60% with a white title block overlaid; explanation + 3-column KPIs on the bottom 40%.

[Design details: non-negotiable]
- **Square corners only**: `border-radius: 0` everywhere. Any rounded corner is an immediate violation.
- **1px hairline borders** in black or the accent; no shadows, gradients or blur.
- **16-column grid**: `grid-template-columns: repeat(16, 1fr); gap: 0`.
- **Type**: Inter Tight (display) / Inter (body) / JetBrains Mono (data); no serifs, no decorative faces. Add a CJK fallback only when the user's content is in Chinese, Japanese or Korean.
- **Extreme size contrast**: 9.6vw display on the cover, body 14-16px, labels 11px uppercase with 0.08em letterspacing. Use `text-wrap: balance` on headlines; English runs long, so cap headline width (about 14em) and check nothing overflows the 16:9 slide.
- **Fit the slide**: everything, including footer chrome, must sit inside the 16:9 frame at 1280 and 1920 wide. Shrink bars or the headline before letting content clip.
- **← / → keyboard navigation + hash sync**; fixed corner marks: `№N/N` bottom-right, topic label bottom-left.
- **No invented data**: numbers must come from the user's input, and bar heights are proportional to the real data.
- Output a single HTML file with no external image URLs; decorative geometry (ASCII matrices / concentric circles) is pure CSS or inline SVG.
