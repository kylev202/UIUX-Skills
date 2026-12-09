---
name: article-magazine
en_name: "Magazine Article"
emoji: "📖"
description: "Huashu / huashu-md-html-inspired magazine article layout for turning Markdown or notes into a polished long-form HTML essay."
en_description: "Huashu / huashu-md-html-inspired magazine article layout for turning Markdown or notes into a polished long-form HTML essay."
category: article
scenario: marketing
aspect_hint: "A4 / long page"
featured: 11
tags: ["blog", "essay", "newsletter", "long-form", "editorial", "article"]
example_id: sample-article-trq212-html
example_name: "Magazine Article · HTML replaces Markdown"
example_format: markdown
example_tagline: "Inspired by a post from @trq212"
example_desc: "An extended commentary on \"HTML > Markdown in the AI era\", with a note on the original post and clickable links"
example_source_url: "https://x.com/trq212/status/2052809885763747935"
example_source_label: "@trq212 / x.com"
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
  example_prompt: "Use the Magazine Article template to turn my content into a Huashu / huashu-md-html-inspired long-form HTML essay. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Magazine Article]
- Hero at the top: a large headline (text-5xl/6xl, `text-wrap: balance`) + optional dek + author / reading time / date metadata.
- Body: single column, max width about 700px, centered. Paragraphs `text-lg leading-relaxed text-neutral-700 dark:text-neutral-300`, measure around 65ch.
- H2 / H3 in a serif face (example: Source Serif 4) so headings contrast with the sans body (example: Inter).
- Optional drop cap on the first paragraph, in the serif and the accent color.
- Blockquotes use a thick accent-colored left rule + italic serif.
- Code blocks: rounded corners + dark background + light text, with a language label.
- List items use a custom bullet (small square / accent dot).
- Separate sections with `<hr>`, styled as a small centered ornament.
- End with a simple action card ("Found this useful? Pass it on"). Use a line icon or no icon, not an emoji.
