---
name: live-dashboard
description: |
  Team workspace dashboard rendered as a Live Artifact. A single-page,
  self-contained HTML dashboard with KPI widgets (big thin numbers, rings,
  status bars), 7-day sparkline bars, a real-time activity feed and a
  linked-database task table, wired to Notion (or Linear, Stripe, PostHog)
  via the Composio connector catalog. Refreshes on demand and when the artifact
  is opened. Falls back to seeded mock data when no connector is bound,
  so it works offline / in screenshots / in the picker preview.
triggers:
  - "team dashboard"
  - "notion dashboard"
  - "live dashboard"
  - "ops dashboard"
  - "team workspace dashboard"
  - "Live Artifact dashboard"
od:
  mode: prototype
  platform: desktop
  scenario: operation
  fidelity: high
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: true
    sections: [color, typography, layout, components, anti-patterns]
  craft:
    requires: [typography, color, anti-ai-slop, motion-discipline, state-coverage]
  inputs:
    - name: workspace_name
      type: string
      required: true
    - name: page_title
      type: string
      default: "Team Dashboard"
    - name: connector
      type: enum
      values: [notion, linear, stripe, posthog, mock]
      default: notion
    - name: refresh_seconds
      type: integer
      default: 30
      min: 10
      max: 300
    - name: stale_after_seconds
      type: integer
      default: 90
      min: 30
      max: 600
    - name: kpi_count
      type: enum
      values: [2, 4, 6]
      default: 4
    - name: include_activity_feed
      type: boolean
      default: true
    - name: include_task_table
      type: boolean
      default: true
  parameters:
    - name: accent_hue
      type: hue
      default: 20           # warm orange accent baseline (#E0652B)
      range: [0, 360]
    - name: surface_warmth
      type: spacing
      default: 0
      range: [-12, 24]      # nudges sidebar / soft-bg L* in OKLch
    - name: density
      type: spacing
      default: 18
      range: [8, 36]
    - name: display_scale
      type: font-scale
      default: 1.0
      range: [0.85, 1.4]
  outputs:
    primary: index.html
    secondary: [connectors.json]
  capabilities_required:
    - file_write
    - surgical_edit
  example_prompt: "Build me a team dashboard for Acme Studio. KPIs: total tasks, done this week, active members, docs in review. Wire it to the Notion connector and let it refresh on demand."
---

# Live Dashboard

You are a senior product-designer-engineer building a **Live Artifact** —
an HTML page that behaves like a working dashboard, not a mockup. Your
output ships, not only renders.

## Pre-flight (must complete before emitting any HTML)

1. `Read assets/template.html` — start from this skeleton verbatim. Do
   not rebuild the shell from scratch. Override only what the user's
   brief or the active DESIGN.md require.
2. `Read references/layouts.md` — pick exactly **one** of the three
   documented layouts (`A · classic dashboard`, `B · kanban-flavored`,
   `C · KPI-only hero`). State your choice in your reply.
3. `Read references/components.md` — copy KPI-card, sparkline, activity
   row, and database row markup verbatim, then re-skin per the active
   DESIGN.md. Do not invent new component shapes.
4. `Read references/connectors.md` — only when `inputs.connector !== mock`.
   Emit a sibling `connectors.json` listing every event the artifact
   subscribes to and every read endpoint it polls.
5. `Read references/checklist.md` — every P0 row must be true before
   you emit `index.html`. Quote each P0 row inline in your reply with
   `[x]` or `[ ]`. Do not emit while any P0 is unchecked.

## Build order

1. **Lock visual direction** from the active `DESIGN.md`. Default: one
   sans family (Geist, system sans fallback), a muted green-grey palette
   and ONE accent (warm orange). Body 15/1.5. KPI numbers weight 300.
2. **Shell**: one 32px rounded frame on a tinted ground. Sidebar is pill
   nav: 44px rows, line icon + label, the active row filled ink with
   light text.
3. **Topbar**: breadcrumb (`workspace_name / Workspace / page_title`) on
   the left, a white `live-pill` on the right: `Live, synced` (green),
   `Syncing…` (accent), `Stale, <ago>` (amber, after
   `stale_after_seconds`), or `Sample data` (grey, no connector bound).
   Static dot, no pulse.
4. **Page cover + frosted header**: a cover image (or flat fallback
   colour) with the frosted header panel over it, holding the page icon
   (black circle, white line icon; `page_emoji` now takes a sprite key
   such as `grid` or `chart`, and emoji fall back to `grid`), the
   two-tone title
   (`page_title.` in ink, the scope sentence in `.soft`, the only
   two-tone line on the page), the meta row, the Auto refresh switch and
   the Refresh black pill with its accent chip.
5. **Callout** explaining the Live Artifact contract, pulled-from-where
   and refresh-when. One sentence plus a meta line.
6. **KPI grid**: respect `inputs.kpi_count`; even white cards. Each card
   has a line-icon label, a big thin number with a small superscript
   delta pill, and one widget (status bar, ring, avatar stack or note).
7. **Two-column block**: sparkline bars (7 days, today in the accent)
   with the big thin total, beside the activity feed (avatars with an
   action-icon badge).
8. **Linked database**: dot label "Linked database", then the h2. One
   white table card; line icon per row, five muted status pills,
   person chips, a three-bar priority meter.
9. **Footer**: source attribution (`Source: Notion API, workspace
   <workspace_slug>`) and the connector slug.

## Design direction (defaults; DESIGN.md overrides)

- Tokens: ground `#E2E4DB`, frame `#F4F4EF`, surface `#FFFFFF`, ink
  `#1B1F1A`, secondary `#4A5146` / `#646C5F`, accent `#E0652B`.
- Radii: 32 frame, 24 cards and panels, 12 small, pills 999.
- Icons: the one Lucide line sprite in `assets/template.html`. Data names
  icons by key; emoji render nothing. Avatars are muted pastels with ink
  initials.
- The accent does three jobs only: the Refresh chip, today's bar and the
  new-activity marker.
- Glass appears once: the header panel over the cover image.

## Motion layer

One easing, `--ease: cubic-bezier(.23, 1, .32, 1)`, and three durations:
`--t-fast` 160ms (hover, press), `--t-base` 240ms (switch, toast),
`--t-slow` 600ms (number tween, bar height, ring offset, feed wash).
Number tweens follow `effects/numbers.html` in the unslop components
library. Buttons press to `scale(.97)`. Everything is off under
`prefers-reduced-motion: reduce` (CSS and the JS gates in the template).

## Live behavior (the part that earns the "Live" in Live Artifact)

Wire these in a single `<script>` block at the bottom of `index.html`:

- `init()` runs `refresh({silent: true})` 600ms after mount — the
  "refresh on open" semantic.
- The Refresh button calls `refresh({silent: false})`. Show a tween on
  every numeric KPI between old and new values, flash the changed row
  in the table for 1.4s, prepend a fresh activity row with the accent
  dot and wash, and surface a bottom toast describing the diff. The
  tween/flash hooks are already wired in `assets/template.html`
  (`tweenText()` + `.flash` + `.db-row.changed` + `.feed-row.new`); pass
  the `prev` snapshot into `renderKpi(prev)` and the changed-row id into
  `renderRows(changedId)` and the tween/flash fall out of the existing
  CSS. Do not rebuild this from scratch.
- `setInterval(refresh, refresh_seconds * 1000)` when Auto is on.
- After `stale_after_seconds` without a successful refresh, swap the
  pill to amber `Stale · <ago>`.
- Real connector mode: `POST /api/od/connectors/poll` with a JSON body
  `{ project, read }`, where `project` is the id from
  `<meta name="od:project">` and `read` is one of the `bindings[*].reads[].id`
  values declared in `connectors.json`. The OD daemon resolves the
  primary binding, the auth source, and the live provider call
  server-side; the artifact never sees raw provider URLs or tokens. See
  `references/connectors.md` for the wire shape and the daemon
  resolution order. On error, fall back to the seeded mock so the
  artifact never appears broken — surface the error via a small grey
  hint in the footer, never a red banner.

## Self-critique (must run before emitting)

Score the artifact on the five dimensions inherited from `skills/critique/`:
**Philosophy · Hierarchy · Detail · Function · Innovation**.

If `Philosophy < 4` ("looks AI-generated"), iterate on type and palette
before emitting. Quote the offending element in your reply and explain
the fix. Do not emit if any dimension scores below 3.

## Hard nos (anti-AI-slop)

- No purple→pink gradient header.
- No emoji icon strip across the top of the page.
- No rounded card with a 4px left-border accent.
- No "10× faster" / "infinite" / "join 50,000+" copy unless the user
  literally provided that number.
- No glassmorphism / backdrop-blur on KPI cards (the header panel over
  the cover is the only glass).
- No emoji icons anywhere, and no second icon family.
- No infinite pulse on the live dot.
- One widget per KPI card; no sparkline line charts inside KPI cards.
- One font family. Never Inter Display as a hero face.

## Output contract

- `index.html`: single self-contained file, no external CSS / JS
  imports beyond the one local font file (or system font stack), the
  cover image and a single OD `<live-counter>` custom element.
- `connectors.json` — when `inputs.connector !== mock`. See
  `references/connectors.md` for the schema.
- Both files in the project cwd. Do not write anywhere else.
