---
name: simple-deck
en_name: "Write an Operating Review like a Disciplined COO"
description: |
  Open Design's operating review: growth, burn, and the concrete path to sustainability without losing the open ethos. Built as a decision-grade corporate strategy deck for leadership team.
en_description: |
  Open Design's operating review: growth, burn, and the concrete path to sustainability without losing the open ethos. Built as a decision-grade corporate strategy deck for leadership team.
tags:
  - "corporate-strategy"
  - "board-pre-read-deck"
  - "strategy"
  - "board"
  - "business-review"
  - "decision-deck"
  - "commercial-slide-agent"
  - "simple-deck"
triggers:
  - "board-pre-read-deck"
  - "corporate-strategy"
  - "Write an Operating Review like a Disciplined COO"
  - "board"
  - "strategy"
  - "business-review"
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
  category: "corporate-strategy"
  scenario: "strategy"
  example_prompt: "Create \"Write an Operating Review like a Disciplined COO\" as a decision-grade Corporate strategy deck in this template's own visual system. Subject: Open Design's operating review: growth, burn, and the concrete path to sustainability without losing the open ethos. Audience: leadership team. First ask only for missing essentials: audience, decision target, source-of-truth materials, deadline, and must-keep numbers. Then produce the slide plan, written slides, visual direction, speaker-ready structure, and a critic pass against this rubric: would a board member know what to approve and why before page five."
---

# Simple Deck Skill

Produce a single-file horizontal-swipe HTML deck from the seed and the layout library.
`example.html` is the reference (Open Design Q2 operating review, a board pre-read).

## Resource map

```
simple-deck/
├── SKILL.md                ← you're reading this
├── example.html            ← finished 6-slide reference built from the seed
├── assets/
│   └── template.html       ← seed: tokens, grid, chrome, components, nav script (READ FIRST)
└── references/
    ├── layouts.md          ← 8 paste-ready slide layouts + theme rhythm
    └── checklist.md        ← P0/P1/P2 self-review
```

## The look: Swiss board pre-read

- Each slide is a rounded frame (28px) inset 12px on a darker sand page. Inside: top chrome, body,
  bottom chrome. The body is a strict **12-column grid** (`.row`); blocks span whole columns.
- **Identical chrome on every slide:** deck name · dot label with the section · date on top;
  source note · page number ("02 / 06") at the bottom. The dot label replaces eyebrows.
- **One family: Manrope** (the seed loads the variable woff2 from the website library; when you
  copy the seed elsewhere, copy the font too or load Manrope from Google Fonts). Weights 400–600,
  tabular figures, hierarchy from size and weight. Scale is exaggerated: headline ≈ 4–5× body,
  the stat figure ≈ 15× body. All sizes derive from `--u` so the deck holds at 1280, 1440 and 1920.
- **Palette:** sand ground, oak/stone neutrals for every non-key data series, near-black ink, and
  **one lime accent used only as a fill** on light slides (a chip, the key bar, a dot) and as the
  stat colour on dark slides. Never lime text on a light slide.
- **Two-tone headline only on the cover** (the ask in ink, the reason in grey). Other headings plain.
- **One focal point per slide**: the headline, the number or the chart. Decide before laying out.
- **Imagery:** the cover takes one boldly cropped image (portrait, cols 8–12) with a frosted glass
  callout holding the key number. Use the client's photo, or a library image from
  `templates/website-library/backgrounds/` (note its unknown licence in a comment), or the seed's
  labelled `.ph-img` slot. Never draw fake product UI or abstract art in its place.

## Workflow

### Step 0: Pre-flight
1. Read `assets/template.html` end to end: the system block between `SYSTEM START` and
   `SYSTEM END`, and the script. The script solves five iframe bugs (real scroller detection, dual
   capture-phase listeners, auto-focus, no `scrollIntoView`, position persistence). Don't rewrite it.
2. Read `references/layouts.md` and its theme rhythm rule.
3. If a DESIGN.md is active, map its tokens onto the `:root` variables (keep one family and one accent).

### Step 1: Copy the seed
Copy `assets/template.html` to the project as `index.html`, fix the font `url()` for its new
location, replace the `<title>` and remove the three seed slides once your own are in.

### Step 2: Plan slide count and rhythm before writing any slide
Default: 6 slides unless the brief says otherwise.

| Audience / format | Slides |
|---|---|
| Board pre-read, product overview, lightning talk | 6 |
| Pitch deck (15 min) | 8–10 |
| Investor update, longer talk | 12–18 |

Write the rhythm and the focal point of each slide first, for example:

```
01  light  Cover          focal: headline       (+ cropped image)
02  light  Recommendation focal: headline       (+ runway bar chart)
03  dark   Big stat       focal: 42%            (+ before/now bars)
04  light  Options        focal: recommended card
05  light  Risk           focal: quote
06  dark   Decision       focal: the ask        (+ owners table)
```

Rules: every slide is `light` or `dark`; no 3 of the same in a row; at least one `dark` from 6
slides up, and the closing slide is usually dark. Show the plan to the user before writing HTML.

### Step 3: Paste and fill
Copy the matching `<section>` from `layouts.md`. Replace every bracket with real, specific copy and
numbers from the brief. No lorem, no invented metrics. If a slide feels empty, add the evidence (a
chart, a table, a fact row), not decoration. Put the source of each number in the bottom chrome.
Tag every slide `data-screen-label="NN Name"` and number `.pg` as "NN / total".

### Step 4: Self-check
Run `references/checklist.md`, including `grep 'class="slide' index.html` for the rhythm.
Open it at 1440×900, 1280×800 and 390px; nothing may clip or overflow.

### Step 5: Write the project file
Write the deck to `index.html`, then send one short summary naming `index.html`. Do not paste the
HTML into chat or emit a source-code `<artifact>` block.

## Motion layer

- One easing (`cubic-bezier(.2,.7,.2,1)`), durations 160 / 320 / 640ms.
- When a slide comes into view (IntersectionObserver adds `.is-in`): `.rv` blocks fade and rise
  14px, staggered by `--d` (90ms steps); bars with `.bar.h` / `.bar.v` grow; the cover image settles
  from scale 1.04.
- `.card.lift` rises 3px on hover; nav buttons press to 0.96 and their arrow slides 2px.
- Only under `prefers-reduced-motion: no-preference` and wider than 760px. JS adds `.js` first, so
  without JS everything is visible.

## Hard rules

- **Theme class on every slide** (`light` or `dark`) and the `.sf` frame with both chrome rows.
- **No 3+ same theme in a row.**
- **One family, one accent.** Accent as fill only on light slides; at most two accent uses per slide.
- **12-column grid**: blocks span whole columns; columns in a row end together.
- **Charts are inline SVG** with a fixed `viewBox` and an `aria-label`; key series in ink (or lime
  on dark), others in stone.
- **Don't rewrite the nav script. No `scrollIntoView()`.**
- **`data-screen-label` on every slide.**
