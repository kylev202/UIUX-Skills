---
name: web-prototype
description: |
  General-purpose desktop web prototype. Single self-contained HTML file built
  by copying the seed `assets/template.html` and pasting section layouts from
  `references/layouts.md`. Default for any landing / marketing / docs / SaaS
  page when no more specific skill matches.
triggers:
  - "prototype"
  - "mockup"
  - "landing"
  - "single page"
  - "marketing page"
  - "homepage"
od:
  mode: prototype
  platform: desktop
  scenario: design
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
---

# Web Prototype Skill

Produce a single, self-contained HTML prototype using the bundled seed and layout library — **not** by writing CSS from scratch. The seed already encodes good defaults (typography, spacing, accent budget). Your job is to compose it.

## Resource map

```
web-prototype/
├── SKILL.md                ← you're reading this
├── assets/
│   └── template.html       ← seed: tokens + class system + chrome (READ FIRST)
└── references/
    ├── layouts.md          ← 8 paste-ready section skeletons
    └── checklist.md        ← P0/P1/P2 self-review
```

## Workflow

### Step 0 — Pre-flight (do this once before writing anything)

1. **Read `assets/template.html` end-to-end** — at minimum through the `<style>` block. The class inventory at the top of `references/layouts.md` lists every class that must be defined there; if one is missing, add it to `<style>` rather than re-defining it inline on every section.
2. **Read `references/layouts.md`** so you know which section skeletons exist. Don't write a section type that isn't covered — pick the closest layout and adapt.
3. **Read the active DESIGN.md** (already injected into your system prompt). Map its colors to the six `:root` variables in the seed; don't introduce new tokens.

### Step 1 — Prepare `index.html` from the seed

Use `assets/template.html` as the seed for the canonical project file, normally `index.html`.

Replace the six `:root` colour variables with the active design system's tokens and the font link with its one family. Replace the page `<title>`, the topnav brand and links, and the hero image `src`.

### Step 2 — Plan the section list

**Pick layouts before writing copy.** Default rhythms (from `layouts.md`):

| Page kind | Default rhythm |
|---|---|
| Landing | 1 image hero → 9 about → 3 feature cards → 4 stats *or* 5 quote → 6 dark CTA band → footer (the seed already holds this rhythm) |
| Marketing / editorial | 1 image hero → 7 log list → 6 dark CTA band |
| Pricing | 1b centred hero → 8 comparison table → 6 dark CTA band |
| Docs index | 1b centred hero → 7 log list (sections of docs) → 6 dark CTA band |

State the chosen list in one sentence to the user *before* writing — they can redirect cheaply now and not after 200 lines of HTML.

### Step 3 — Paste and fill

The seed's `<main>` already holds a full landing rhythm with `[REPLACE]` slots. Fill it, or swap sections for blocks copied from `layouts.md`. Replace bracketed `[REPLACE]` strings with real, specific copy from the user's brief. **No filler** — if a slot is empty, the section is the wrong choice; pick a different layout.

### Step 4 — Self-check

Run through `references/checklist.md` top to bottom. Every P0 item must pass before you move on. P1 items should pass; P2 are bonus.

### Step 5 — Write the project file

Write the completed HTML to the canonical project file, normally `index.html`. Then send one short ordinary assistant summary naming the file and describing what's there. Do not output the full HTML source in chat.

## Hard rules (the seed protects most of these — don't fight it)

- **Imagery leads.** Landings open with the `.hero-frame`: one large rounded image container with the copy in the image's clear area and one frosted `.glass` callout holding a real component, spec or sourced stat. Use the user's photo of the real subject first; otherwise a background from `templates/website-library/backgrounds/` (read its `index.json` for text zone, ink, scrim and focal point; copy the file next to `index.html` and fix the `src`; note the unknown licence in a comment). Things the page must show (people, the venue, product screenshots) go in labelled `.ph-img` slots. No code-drawn abstract art, no external stock URLs.
- **One font family.** `--font-display` and `--font-mono` point at `--font-body` (Inter Tight in the seed). Hierarchy comes from size and weight. No serif or italic accent words, no mono labels, sentence case, no random bold.
- **Two-tone headline only in the hero** (`<span class="tone">`). Every later section opens with an `.eyebrow` dot label, then a plain heading.
- **Components:** black pill buttons with a round arrow `.chip`, outline or glass secondary pills, pill nav with the active link filled, even card grids (cards in a row share one size), one `.card-dark` per grid at most, a near-black `.band-dark` before the footer.
- **Single accent, used at most twice per screen** (dot labels plus one highlight). Buttons are ink, not accent.
- **Mobile reflow already works** via the seed's media queries at 920px and 860px (the hero image stacks above the copy, the nav collapses into a `<details>` menu). Don't break it with fixed widths.
- **Usability:** 44px targets, visible labels on inputs (`.field` with `.hint` and `.error`), visible focus rings, one primary action per view, no `scrollIntoView()`.
- **`data-od-id` on every `<section>`** so comment mode can target it.

## Output contract

Filesystem runs use project files as the source of truth:

```
index.html
```

Open Design derives the preview from the written project file. Do not also emit a source-code `<artifact>` block for the same generation turn.

One short summary after writing the file. Nothing after.

## Motion layer

The seed `assets/template.html` includes a motion layer (patterns from unslop `references/library/components/effects/`, MIT). Keep the script at the end of `<body>`; it needs no attributes. One easing (`--ease-out`), three durations (`--t1` 160ms, `--t2` 240ms, `--t3` 800ms):

- **Hero entrance:** the first `<section>` in `<main>` is the hero. Its image settles once (scale 1.04 to 1), then each block of `.hero-copy` and the `.hero-callout` rise in 100ms apart. Headlines are not split into words (the two-tone span stays intact).
- **Scroll reveal** (`scroll-reveal.html`): direct children of each later section's `.container` reveal on entry; cells of `.grid-*` stagger 90ms. Override with `data-reveal-delay="ms"`.
- **Hover and press:** cards lift 3px with a deeper shadow, the chip arrow slides 3px, buttons press to `scale(0.97)`.
- Add at most one extra effect per page and only if it explains something. `example.html` uses its live 25-minute timer instead: the hero CTA really starts it, and the bars in the stats card grow once when seen.
- `prefers-reduced-motion: reduce` shows everything at once. Content is never hidden without JS: `.js` is added in `<head>`, a 2s fallback adds `.is-entered`, and scroll-reveal only hides blocks that are still below the fold at the user's first scroll (so static and full-page screenshots show everything).
