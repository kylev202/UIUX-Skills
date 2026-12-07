# Template contract (every template builder and critic reads this)

Version 1, 2026-11-16. Owner: creative director. If something here conflicts with your catalog
entry, the catalog entry wins on design choices and this contract wins on structure, files,
honesty and quality floor. The 20 unslop rules (`core-design/unslop/references/unslop-rules.md`)
always apply.

## 1. What a template is

A complete, believable one-page website for a fictional business (business templates) or a page
that demonstrates one design principle on a believable subject (style templates). It must look
like a real site a client would pay for, not a wireframe and not a theme demo full of lorem
ipsum. People browse the gallery, pick a template, and Claude rebuilds it for their real
business from these files. So the files must be clean, token-driven and easy to read.

## 2. Files (all required unless marked optional)

Deployable files go in `site/t/<id>/`:

| File | Contents |
|---|---|
| `index.html` | Semantic markup. Links `tokens.css` then `styles.css`, and `main.js` with `defer` if used. No inline `style=""` except CSS custom property hooks (for example `style="--i:2"`). |
| `tokens.css` | Only `:root { ... }` design tokens (section 4). No selectors other than `:root` (a `[data-theme=dark]` or `@media (prefers-color-scheme)` block is allowed if the template ships a second theme). |
| `styles.css` | Everything else, inside cascade layers: first line `@layer reset, base, layout, components, utilities;` and every rule inside one of those layers. No unlayered rules (a logged lesson: unlayered CSS silently outranks layered utilities). Components use `var(--token)` only: no raw hex, rgb, px font sizes or font names outside `tokens.css`. Raw px is fine for borders (1px, 2px), media queries and tiny optical nudges. |
| `main.js` | Optional. Vanilla JS, no frameworks or CDNs, progressive enhancement: the page reads fine and every link works with JS off. |
| `template.json` | Metadata (section 8). Valid JSON. |
| `spec.md` | The design spec in prose, so Claude can rebuild the template in any stack: direction and voice, type system, color roles and usage rules, layout per section (wireframe in words), components and their states, motion, imagery direction, what to replace with real content, and a "will not" list. 80-200 lines. |

Studio files (not deployed) go in `.unslop/templates/<id>/`: `brief.md`, `direction.md`,
`build-notes.md`, `critique-<n>.md`, `shots/<n>/`.

## 3. Honesty and content

- The business is fictional. Invent a distinctive name (not a famous brand, not "Acme", not a
  real business in that city). Real cities and neighborhoods are fine; street addresses must be
  plausible but fictional. Phone numbers use reserved fictional ranges: US/CA `(555) 01xx`,
  UK `020 7946 0xxx`, AU `(02) 5550 xxxx`. Emails and domains use the reserved `.example`
  TLD (`hello@sugo.example`).
- Footer disclosure, visible and readable (meets contrast): `Template demo: <Business> is a
  fictional business. Names, prices, reviews and figures are sample content.` followed by a link
  `Website Theme Gallery` to `../../` (the gallery home).
- Aggregate figures (ratings, review counts, stats, client counts) carry an inline "sample"
  marker near the number. Reviews and testimonials sit under a short section note such as
  "Sample reviews". Never present invented facts as real (rubric P0).
- Copy is specific to this business: concrete nouns and verbs, real-feeling menu items, services,
  prices, hours, policies. No buzzwords (seamless, elevate, unleash, empower, next-gen,
  all-in-one, cutting-edge, world-class), no "Not just X. Y.", no em dashes (lint flags them; use
  commas, colons, periods or en dashes for ranges), no Lorem ipsum, John Doe or Acme.
- Rule 2: no tiny uppercase tracked eyebrow above every section. Use one only where it carries
  information the heading does not.
- Rule 1: no filler badges ("New", "Popular", "AI-powered"). A badge must state an actionable
  fact (for example "Sold out", "2 left") and appear once.

## 4. Tokens (`tokens.css`)

Declare every name in the shared brand-system schema, so any of the repo's 150+ brand systems
(`design-systems/brand-systems/<brand>/tokens.css`) can be pasted over a template's tokens:

```
--bg --surface --surface-warm --fg --fg-2 --muted --meta --border --border-soft
--accent --accent-on --accent-hover --accent-active --success --warn --danger
--font-display --font-body --font-mono
--text-xs --text-sm --text-base --text-lg --text-xl --text-2xl --text-3xl --text-4xl
--leading-body --leading-tight --tracking-display
--space-1 --space-2 --space-3 --space-4 --space-5 --space-6 --space-8 --space-12 --space-20
--section-y-desktop --section-y-tablet --section-y-phone
--radius-sm --radius-md --radius-lg --radius-pill
--elev-flat --elev-ring --elev-raised --focus-ring
--motion-fast --motion-base --ease-standard
--container-max --container-gutter-desktop --container-gutter-tablet --container-gutter-phone
```

Aliases are fine where the template has no distinct level (`--fg-2: var(--fg);`). Template-only
extras use an `--x-` prefix (`--x-rule`, `--x-text-5xl`, `--x-grain-none`). Type sizes use
`clamp()` for fluid steps. Exactly one accent (rule 11); neutrals tinted toward it. Status colors
appear only for real states.

## 5. Quality floor (the critic checks all of it)

- Responsive and designed at 390, 820 and 1440 wide: no horizontal overflow (shoot.mjs reports
  it), no four-line hero headline, no single-word last lines in headings, buttons on one line.
  `min-height: 100dvh` never `100vh`. Intrinsic layout: grid, flex, `clamp()`, container queries.
- Accessibility (WCAG 2.2 AA): `<html lang>`, one `h1`, ordered headings, landmarks, a skip
  link, labels on every field, alt text on every content image (empty alt only for pure
  decoration), visible `:focus-visible` using `--focus-ring`, targets at least 24x24 CSS px (44
  for primary touch targets), color never the only cue, `prefers-reduced-motion` honored.
  Contrast checked with `node core-design/unslop/scripts/contrast.mjs --css site/t/<id>/tokens.css`
  plus spot checks for text on photos (use a scrim).
- Typography: two families max plus mono only if the content has code or aligned data.
  `text-wrap: balance` on headings, `text-wrap: pretty` on prose, body 16px minimum,
  measure 60-75ch, `font-variant-numeric: tabular-nums` on prices, times, stats and tables.
- Craft: one radius rule (inner = outer minus padding), one icon family and stroke, no emoji
  icons, no hand-drawn SVG icons. Icons come from Lucide (ISC) or Phosphor (MIT): fetch the SVG
  (for example `curl -s https://unpkg.com/lucide-static@latest/icons/<name>.svg`) and inline it
  with `stroke="currentColor"`, `aria-hidden="true"` and a text label or `aria-label` nearby.
  Record the family in template.json.
- Rule 13: no gradient text, glow, blobs, mesh orbs, all-over grain, crosshairs, corner ticks,
  rotated side text, scroll cues, fake section numbering, version footers.
- Rule 6: no fake product UI built from styled divs. A SaaS or app template shows the product as a
  real, working HTML component (a live calculator, a real table with data, an interactive
  scheduler) or as a labeled image slot, never a decorative mock dashboard.
- States (rule 19): every interactive element has hover, focus-visible, active and disabled
  styles. Every async or data surface has loading (skeleton shaped like the result), empty and
  error states, and forms show inline errors next to the field and keep the user's input.
  Simulate async with a short timeout; make the empty and error paths reachable by the user (for
  example a fully booked date, an invalid email, a filter with no matches).
- Interactivity: each business template includes at least one working vertical-specific
  component with full states (reservation or booking form, availability search, menu or listing
  filter, size selector with sold-out state, pricing toggle, service and time-slot picker, quote
  calculator). Mobile navigation works by keyboard and closes with Escape.
- Motion follows the catalog's stance and rule 20: transform and opacity only, 120-250ms for
  feedback, ease-out (use `--ease-standard`), no `transition: all`, no identical fade-up on
  every section, no infinite loops, no auto-advancing carousels.
- Performance: images from the verified pools with `width`, `height`, `alt`, `decoding="async"`;
  `loading="lazy"` below the fold and `fetchpriority="high"` on the hero image; `srcset` with
  `w=800/1200/1600` variants where the source supports a `w` parameter. Fonts: `preconnect` plus
  one stylesheet per source with `display=swap`, only the weights used.
- Meta: `<title>` (`<Business> | <what it is>`), meta description, viewport, `theme-color`.
  A simple typographic wordmark in the display font is the logo; no invented logo symbols.

## 6. Images

Use only photos from `site/assets/photos/<vertical>.json` (and `misc.json`). Each entry was
viewed and described by a librarian; pick by `subject` and `suits`, and write alt text from the
`subject` field in the template's own words. Never guess an image URL. If no photo fits a slot,
build a labeled placeholder slot (`<figure class="slot">` with a caption saying exactly what
photo the real business should supply) and list it in build-notes. Photos are Pexels or Unsplash
licensed; template.json lists them.

## 7. Verification before hand-back (builder) and before scoring (critic)

Run from the repo root (`REPO`). Bash paths contain spaces, so quote them.

```
export NODE_PATH="/c/Users/Klizs/AppData/Local/Temp/claude/942c7103d191873e/dcf49b9c-dac2-48b5-97d4-900e683e9f15/scratchpad/tools/node_modules"
node core-design/unslop/scripts/lint.mjs "templates/website-theme-gallery/site/t/<id>"
node core-design/unslop/scripts/contrast.mjs --css "templates/website-theme-gallery/site/t/<id>/tokens.css"
node core-design/unslop/scripts/shoot.mjs "templates/website-theme-gallery/site/t/<id>/index.html" "templates/website-theme-gallery/.unslop/templates/<id>/shots/<n>"
node templates/website-theme-gallery/scripts/validate.mjs <id>
```

Open every screenshot with the Read tool and look at it top to bottom at each width. Fix what
you see before handing back. `validate.mjs` must pass (it checks files, tokens, layers, raw
values, metadata, disclosure and photo sources).

## 8. `template.json`

```json
{
  "id": "restaurant-02",
  "title": "Sugo",
  "kind": "business",
  "vertical": "restaurant",
  "option": 2,
  "business": { "name": "Sugo", "type": "Neighborhood trattoria", "city": "Melbourne" },
  "summary": "One sentence: what the site is and who it suits.",
  "best_for": ["trattorias", "wine bars", "family restaurants"],
  "voice": ["warm", "loud", "handmade"],
  "reference": "Named real-world reference the direction borrows from",
  "aesthetic": "Aesthetic name(s) from aesthetics.md",
  "theme": "light",
  "fonts": {
    "display": { "family": "", "source": "google|fontshare|other", "css": "stylesheet URL" },
    "body": { "family": "", "source": "", "css": "" },
    "mono": null
  },
  "palette": { "bg": "", "surface": "", "fg": "", "muted": "", "border": "", "accent": "", "accent_on": "" },
  "icons": "lucide|phosphor|none",
  "layouts": ["layout family per major section"],
  "sections": ["Header", "Hero", "..."],
  "components": ["working components with their states"],
  "motion": "the motion stance in one line",
  "photos": [{ "url": "", "source": "pexels|unsplash", "subject": "" }],
  "pairing_id": "id from research/data/pairings.json or null",
  "palette_id": "id from research/data/palettes.json or null",
  "critic": { "score": 0, "loops": 0, "verdict": "pending" },
  "lint": { "hits": 0, "kept": ["reason for each kept hit"] },
  "created": "2026-11-16"
}
```

Style templates use `"kind": "style"`, `"vertical": null`, `"option": null`, and add
`"principle"`: a short paragraph on the design principle the page demonstrates, plus
`"do"` and `"dont"` arrays (3-6 items each).
