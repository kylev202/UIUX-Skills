---
name: saas-landing
description: |
  Single-page SaaS landing with hero, features, social proof, pricing, and CTA.
  Respects the active DESIGN.md color/typography/layout tokens.
  Trigger keywords: "saas landing", "marketing page", "product landing".
triggers:
  - "saas landing"
  - "marketing page"
  - "product landing"
od:
  mode: prototype
  platform: desktop
  scenario: marketing
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [typography, color, anti-ai-slop, laws-of-ux]
  inputs:
    - name: product_name
      type: string
      required: true
    - name: tagline
      type: string
      required: true
    - name: has_pricing
      type: boolean
      default: true
    - name: proof_count
      type: integer
      default: 3
      min: 0
      max: 6
  parameters:
    - name: hero_density
      type: spacing
      default: 96
      range: [48, 200]
    - name: accent_strength
      type: opacity
      default: 1.0
      range: [0.5, 1.0]
  outputs:
    primary: index.html
  capabilities_required:
    - file_write
---

# SaaS Landing Skill

Produce a single-page SaaS landing. Agent, follow this workflow exactly.

## 1. Read context

Before writing anything:
- Read `DESIGN.md` in the current working directory. If missing, stop and ask for one.
- Identify the color palette, typography tokens, and layout principles.
- Note the "Agent Prompt Guide" section — it overrides any instruction here if they conflict.

## 2. Plan sections

Required sections, in order. Every section after the hero opens the same way: a small dot label (`.label`), then a plain heading.
1. **Hero**: one large rounded image container (32px radius, 12px margin from the viewport). Inside it: logo, a pill nav (links in one capsule, active item filled), sign-in link and a white pill CTA with a round arrow chip. Headline = tagline input, two-tone (first phrase in ink, the rest in grey; the only two-tone headline on the page). Subhead (1–2 sentences), primary pill CTA with chip, secondary glass pill. One frosted glass callout over the image holding a **real working product component** (the example: a sync-activity panel). Use hero_density as the top padding of the copy.
2. **About**: one plain statement heading plus a paragraph, then an even row of 3 stat cards (big thin number, small superscript unit, one-line label). Only real or clearly sample numbers.
3. **Features**: an even bento grid (3 x 2 on desktop, 2 on tablet, 1 on mobile). Every card is the same size; each holds the real control or diagram (slider, switch, version list, key fingerprint), not an icon square. Exactly one dark card. The lead feature gets the one narrative effect.
4. **Social proof**: `proof_count` items. Customer names only if they are real and sourced; otherwise fictional names marked as samples in an HTML comment. A testimonial card with a labelled avatar photo slot, and one before/after case card. If 0, skip.
5. **Pricing**: 2–3 tiers in an even row. Only if `has_pricing` is true. The recommended tier is the dark card with the white pill CTA; the others use outline pills.
6. **Dark CTA band**: a near-black rounded band (optionally a dark background-library image plus grain) with one white pill CTA and at most a text link.
7. **Footer**: full footer: brand line, 3 link columns, legal row.

## 3. Apply design system

- All colors must come from DESIGN.md tokens. Do not invent hex values. Without a DESIGN.md brand, use the example's system: cool off-white page, white cards, near-black ink and dark bands, one vivid accent taken from the hero image (fills only, never body text on light grounds).
- **One font family** (a clean grotesk; the example uses Manrope). Hierarchy from size and weight only: headings 500, big numbers 300. No serif or italic accents, no mono labels, sentence case everywhere, no random bold words.
- **Imagery leads.** Use the user's photo or render of the real product first. Otherwise pick a background from `templates/website-library/backgrounds/` (read its `index.json`: put copy in the `textZone`, use its `ink`, apply its `scrim`, and set `focal` as `object-position`; mirror the image if the text zone fights the layout). Add an HTML comment noting the licence is unknown. Product UI is shown as working HTML, people and places as labelled image slots. Never code-drawn abstract art.
- Components: black or white pill buttons with a round arrow chip; secondary buttons as outline or glass pills; frosted glass (translucent fill, backdrop blur, 1px light border, soft wide shadow) only over imagery.
- Radii: frame 32, cards 24, insets 14, pills full. Shadows soft and wide, no hard borders on cards.
- Usability (Laws of UX): 44px targets, visible focus rings, labels on every input, one primary action per view, mobile nav that works without JS (`<details>`), optimistic UI with a visible confirmation for small actions.

## 4. Write the file

Output a single self-contained `index.html` with:
- All CSS inlined in a `<style>` block in `<head>`.
- System font fallbacks if DESIGN.md fonts aren't loadable from Google Fonts etc.
- No external JS (the inline motion script below is fine).
- Semantic HTML (`<header>`, `<main>`, `<section>`, `<footer>`).
- Each editable element tagged with `data-od-id="<unique-slug>"` so the host app's comment mode can target it.

## 5. Self-check

Before finishing, verify:
- [ ] All text is content-meaningful, not lorem ipsum (use product_name and tagline inputs; generate plausible specific copy for the rest).
- [ ] No broken color references (every CSS color value is in DESIGN.md's palette or a valid alpha/fallback variant).
- [ ] Responsive breakpoints match DESIGN.md's Responsive Behavior section.
- [ ] The page looks good at 1440w, 768w, and 375w (mentally simulate).
- [ ] Accent used sparingly (fills only), one font family, two-tone only in the hero.
- [ ] Hero leads with an image or render; no type-only hero. Every image path resolves.
- [ ] Every card in a row is the same size; each section opens with a dot label then a plain heading.

## 6. Done

Write only `index.html`. Do not generate a separate CSS file, JS file, or README.

---

## For skill authors reading this as a reference

This is a minimal but complete skill. Structure:

```
saas-landing-skill/
├── SKILL.md    ← you are here
└── assets/
    └── base.html    (optional starter template; this skill doesn't use one)
```

Things to notice:
- The `od:` front-matter block is optional for Claude-Code-only compatibility, but adding it lights up OD's typed inputs, sliders, preview metadata, and capability gating.
- The workflow below the front-matter is plain Markdown that the agent reads as its system prompt.
- DESIGN.md is treated as a collaborator, not an override. The skill gives the agent authority to override when the brief conflicts, but never to invent new tokens.
- `data-od-id` tagging is how we wire elements to comment mode. Skills that want comment-mode compatibility must annotate their output.

See [`../../docs/skills-protocol.md`](../../docs/skills-protocol.md) for the full protocol.

## Motion layer

`example.html` ships the reference motion layer (patterns from unslop `references/library/components/effects/`, MIT). One easing (`--ease`) and three durations (`--t1` 160ms presses and hovers, `--t2` 240ms lifts and chips, `--t3` 800ms entrances). Keep it and restyle it to the DESIGN.md tokens:

- **Hero**: the background image settles once (scale 1.05 to 1); the two headline lines, subhead, CTAs and the glass panel rise in with `.rise` and `--d` delays (CSS only, so it works without JS).
- **Scroll reveal** (`scroll-reveal.html`): `data-reveal` on section blocks; `data-reveal-delay="90"` staggers cards in a row. Only blocks still below the fold at the first scroll are hidden, so static and full-page screenshots show everything.
- **Hover**: cards lift 3px with a deeper shadow; the arrow inside a chip slides 3px. Buttons press to `scale(0.97)`.
- **One narrative effect**: the block-diff diagram (`data-play`) scans the blocks, lights the edited one and sends only that block down the upload lane. Don't add marquees or spotlights on top.
- `prefers-reduced-motion: reduce` removes every animation and transition and shows the end state.
