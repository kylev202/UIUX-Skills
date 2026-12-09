---
name: weekly-update
en_name: "Run a Metrics Standup like a Data-Driven Ops Lead"
description: |
  Open Design's weekly metrics standup: this week's numbers, the one anomaly, and the single decision it forces. Built as a decision-grade data & finance deck for ops & growth team.
en_description: |
  Open Design's weekly metrics standup: this week's numbers, the one anomaly, and the single decision it forces. Built as a decision-grade data & finance deck for ops & growth team.
tags:
  - "data-finance"
  - "product-analytics-deck"
  - "finance"
  - "kpi"
  - "metrics"
  - "decision-deck"
  - "commercial-slide-agent"
  - "weekly-update"
triggers:
  - "product-analytics-deck"
  - "data-finance"
  - "Run a Metrics Standup like a Data-Driven Ops Lead"
  - "kpi"
  - "finance"
  - "metrics"
  - "html deck"
  - "html slides"
od:
  mode: deck
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  category: "data-finance"
  scenario: "finance"
  example_prompt: "Create \"Run a Metrics Standup like a Data-Driven Ops Lead\" as a decision-grade Data, KPI & finance deck in this template's own visual system. Subject: Open Design's weekly metrics standup: this week's numbers, the one anomaly, and the single decision it forces. Audience: ops & growth team. First ask only for missing essentials: audience, decision target, source-of-truth materials, deadline, and must-keep numbers. Then produce the slide plan, written slides, visual direction, speaker-ready structure, and a critic pass against this rubric: does every chart have a decision above it."
---

# Weekly Update Deck Skill

Produce a single-file horizontal-swipe HTML deck for a weekly metrics standup: this week's numbers,
the one anomaly, and the decision it forces. `example.html` is the reference (Growth metrics standup,
week 28). Copy its `<style>` and `<script>` as the starting point; do not rebuild the system.

## Look: Swiss ops board

- **Frame and grid.** Each slide is a rounded frame (28px) inset 12px on a slightly darker page.
  Inside: top chrome, body, bottom chrome. The body is a strict 12-column grid (`.row`); every block
  spans whole columns and shares edges with something else.
- **Identical chrome on every slide.** Top: deck name (cols 1–4), a dot label with the section name
  (cols 5–8), the week or date (right). Bottom: the data source or a definition (left), the page
  number "03 / 08" (right). The section dot label is the slide's label; don't add eyebrows.
- **One family** (Inter Tight in the example), weights 400 to 600, tight tracking on big sizes,
  tabular figures everywhere. Scale is exaggerated: headline about 4× body, the focal number up to
  13× body. All sizes come from the `--u` viewport unit so slides look the same at 1280, 1440 and 1920.
- **Palette.** Stone ground, near-black ink, sage greys for every neutral data series, and **one**
  signal accent (orange) that marks the anomaly only: the bad segment of a line, its dot, one row
  tint, a flag dot. Never use it for decoration or headings. Two near-black slides (the anomaly
  and the decision) give the rhythm.
- **Two-tone headline only on the cover** ("One number, / one decision." with the second phrase grey).
  All other headings are plain sentences, no highlighted words.
- **One focal point per slide:** the giant number, the chart, or the headline. Decide which first.

## Slides (8 by default)

1. Cover: two-tone headline (cols 1–8), one-line lead, a 4-up meta row (week, author, audience,
   read time); a near-black "this week at a glance" card (cols 9–12) with 4 KPI rows (label, number, change).
2. Headline answer: the one number as the focal giant figure with its definition, a one-line
   headline and context (cols 1–5); a line chart of the last 8 weeks in a card (cols 6–12) with the
   anomalous segment in the accent.
3. Metric proof: plain headline + short note, then a table (metric, this week, change, 8-week
   sparkline, read). Tint the outlier row; label it in words, not only colour.
4. Driver tree: a dark root card with the change, connector lines to 2–4 driver cards, each with a
   share-of-the-drop bar and owner avatars.
5. The anomaly (dark): headline + explanation + a decision card (deadline flag, two options) on the
   left; a chart against the SLA or threshold on the right.
6. Forecast: actual line plus a dashed projection and a threshold line; a stack of 3–4 numbers on the
   right that the decision depends on.
7. Owners: an even 4-column grid of cards (team avatar, action, why, due).
8. Decision (dark): the call as a large plain headline, a two-sentence summary, the presenter's
   signature, and a dated timeline on the right.

Every chart has its decision or reading in the headline above it. Numbers come from the brief;
don't invent sources, and say in the bottom chrome where each number comes from.

## Components and rules

- Charts are inline SVG with a fixed `viewBox` (never `preserveAspectRatio="none"`): muted
  gridlines, 12–13px axis labels, ink series, accent only on the anomaly, a dashed reference line
  for an SLA or threshold, an `aria-label` that states what the chart shows.
- Cards: 18px radius, a 1px hairline shadow ring; nested items use a smaller radius (8px).
- Avatars are initials in circles (34px), stacked with a 2px ring.
- Deck controls: a fixed dark glass pill at the bottom centre with prev/next buttons (44px, labelled
  for screen readers) and a polite live region announcing "Slide n of N"; a 3px progress bar on top.
- Phones (≤ 760px): slides stack vertically as cards, the grid collapses to one column, the controls
  hide, tables turn into stacked rows. Check 390px.

## Navigation script

Use the script from `example.html` (the simple-deck seed's proven version): it detects the real
scroller, listens for keys and scroll on both window and document in capture phase, auto-focuses
the body, and never calls `scrollIntoView`. Keys: ← → Space PageUp PageDown Home End. Keep the
prev/next buttons and the IntersectionObserver.

## Motion layer

- One easing (`cubic-bezier(.2,.7,.2,1)`), durations 160 / 320 / 640ms.
- When a slide comes into view, its `.rv` blocks fade and rise 14px in up to four steps (90ms apart),
  chart lines draw in (`pathLength="1"` + `.draw`), share bars grow from the left.
- Cards with `.lift` rise 3px on hover; nav buttons press to 0.96 and their arrow slides 2px.
- Only under `prefers-reduced-motion: no-preference` and wider than 760px; JS adds `.js` first, so
  with no JS everything is visible.

## Output contract

```
<artifact identifier="weekly-update-w42" type="text/html" title="Weekly update · Growth · W42">
<!doctype html>...</artifact>
```
