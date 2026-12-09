---
name: resume-modern
en_name: "Modern Resume"
emoji: "📄"
description: "Modern minimal resume, single A4 page, ready for print or PDF export."
en_description: "Modern minimal resume, single A4 page, ready for print or PDF export."
category: resume
scenario: personal
aspect_hint: "A4 (210×297mm)"
recommended: 12
tags: ["resume", "cv", "a4", "print"]
example_id: sample-resume-frontend
example_name: "Modern Resume · Frontend engineer"
example_format: markdown
example_tagline: "Single A4 page, print or export to PDF"
example_desc: "Senior frontend engineer resume, two-column layout with highlighted metrics"
od:
  mode: prototype
  surface: web
  platform: desktop
  scenario: personal
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Modern Resume template to turn my content into a modern minimal single-page A4 resume ready for print or PDF export. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Modern Minimal Resume]
- Container sized like A4: `w-[210mm] min-h-[297mm] mx-auto`, 16-20mm padding. Add `max-width: calc(100% - 24px)` and a narrow-screen rule (smaller padding, columns stacked) so the preview also reads at phone width.
- Name large at the top (text-4xl), with one contact line below (email / phone / city / GitHub / LinkedIn) separated by thin vertical rules. Plain text, no emoji icons.
- Optional two-column body: left 60% for the main track (experience / projects / education), right 40% for the side track (skills / languages / awards).
- Section headings: small-caps style, with a short accent rule (w-8 h-0.5) in front.
- Each role: company + title + date range (right-aligned, tabular figures), then 1-3 bullets that start with a verb and carry a number where one exists.
- No loud colors: black, white and grays + 1 accent (deep blue / ink green).
- Add `@media print` styles that hide anything unnecessary and keep colors.
