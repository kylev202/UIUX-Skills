---
name: doc-kami-parchment
en_name: "Kami Parchment Document"
emoji: "📜"
description: "Warm parchment canvas (#f5f4ed), monochrome ink-blue accent (#1B365D), one serif family, and editorial-grade typography."
en_description: "Warm parchment canvas (#f5f4ed), monochrome ink-blue accent (#1B365D), one serif family, and editorial-grade typography."
category: doc
scenario: personal
aspect_hint: "A4 / Letter long page"
featured: 48
recommended: 3
tags: ["kami", "parchment", "serif", "editorial", "report", "letter", "one-pager"]
example_id: sample-kami-parchment
example_name: "Kami Parchment · One-Pager"
example_format: markdown
example_tagline: "Warm parchment + ink blue + one serif"
example_desc: "An editorial one-pager for Open Design Studio, Issue №26"
example_source_url: "https://github.com/tw93/kami"
example_source_label: "tw93/kami"
od:
  mode: prototype
  surface: web
  platform: desktop
  scenario: personal
  featured: 0.04
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Kami Parchment Document template to turn my content into a warm parchment document with monochrome ink-blue accents, one serif family, and editorial-grade typography. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Kami Parchment Document

**Intent.** Seriously typeset documents: one-pagers, long reports, letters, resumes, financial reports, changelogs, portfolios. Inspired by tw93/kami. The goal is "writing that looks like it was set on paper": not a dashboard, not a web page.

## Fixed visual signature (do not change)
- **Canvas**: warm parchment `#f5f4ed` (never pure white `#fff`). Secondary background `#efeee5`.
- **Ink**: body text `#1f1d18` (warm near-black, never pure `#000`). Secondary text `#6b665b`.
- **One colour only**: ink blue `#1B365D`. Every accent (links, tag outlines, key numbers, the pull-quote rule) uses this colour and nothing else.
- **Type**: one serif per language, never mixed within a document:
  - English: `Charter` (fallbacks: `Source Serif Pro`, `Iowan Old Style`)
  - Chinese: `TsangerJinKai02 W04` (fallback: `Noto Serif SC`), only when the document is in Chinese
  - Japanese: `YuMincho` (fallback: `Noto Serif JP`), only when the document is in Japanese
  - Body 400, headings 500 (never 700/800/900).
- **Line height**: headings 1.1–1.3, compact body 1.4–1.45, reading body 1.5–1.55.
- **Never**: drop shadows / blur / corner radius ≥ 8px / gradients / neon / rgba (use solid hex).
- **Details**: tags are solid hex blocks (WeasyPrint renders rgba poorly); single-weight line icons; 1px hairline rules in `#d4d1c5` that stop short of the page edge.

## Document types (choose from the user's content)
- **One-Pager**: logotype on top (Charter italic), title, lede, three columns of key points, footer metadata.
- **Long Doc**: cover (large title, subtitle, author, date) → contents (kicker + page number) → chapters (folio in the top corner, section rule, body) → footnotes and a closing colophon.
- **Letter**: letterhead address, date, recipient, body (left aligned, 1.5em between paragraphs), sign-off and a signature line.
- **Portfolio**: project hero (large title + sub), one full-width image (a CSS block placeholder), project description, a metadata row for role / dates / stack.
- **Resume**: name at the top (large), one tagline line, a contact row, then the main sections: experience (company / dates / role / bullets), skills, education.
- **Slides**: keynote style. The page count follows the user's content (at least 6 for short content, more for long). Every page is full parchment with a large title, a lede and a page number in the corner, plain enough to feel printed.
- **Equity Report**: company name, ticker, quarter and year, a key-metrics row (revenue / margin / YoY), body analysis and charts (single-colour SVG line charts).
- **Changelog**: version number (large Charter italic), date, a list of changes (Added / Changed / Fixed), separated by single rules.

## Design rules
- "Composed pages, not dashboards." No stacks of KPI cards, no emoji icons, no hero gradients.
- "Ring or whisper only, no hard drop shadows." The only allowed shadow is a hairline ring such as `0 0 0 1px #d4d1c5`.
- Hierarchy comes from **serif contrast, size and white space**, not colour.
- Single-file HTML with the Tailwind CDN. In mixed Chinese and English text, add a space between the scripts. No external images; placeholders are paper-tint blocks with a 1px ink outline.
- Responsive: the three-column sections collapse to one column under 640px, and the folio rows wrap.
