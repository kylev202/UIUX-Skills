---
name: dashboard
description: |
  Admin / analytics dashboard in a single HTML file. Fixed left sidebar,
  top bar with user/search, main grid of KPI cards and one or two charts.
  Use when the brief asks for a "dashboard", "admin", "analytics", or
  "control panel" screen.
triggers:
  - "dashboard"
  - "admin panel"
  - "analytics"
  - "control panel"
od:
  mode: prototype
  platform: desktop
  scenario: operations
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [state-coverage, accessibility-baseline, laws-of-ux]
---

# Dashboard Skill

Produce a single-screen admin / analytics dashboard. `example.html` is the reference: study it before
building, then reskin it from the active DESIGN.md.

## Workflow

1. **Read the active DESIGN.md** (injected above). Colours, type, spacing and radii come from it. When
   it is silent, use the defaults under "Design direction".
2. **Classify** what the dashboard monitors (sales, traffic, usage, incidents, ops) from the brief.
   Write specific, plausible metric names and values. No "Metric A", no real company names as sample
   customers, and mark invented numbers with a quiet "Sample data" tag in the header.
3. **Lay out** the regions:
   - **Frame**: the whole app sits in one large rounded container (28–32px radius) on a tinted ground
     with a 16px margin.
   - **Sidebar** (220–240px, inside the frame): a flat brand mark plus lowercase wordmark, then pill
     nav links (44px tall, line icon + label; the active item is a filled ink pill). Secondary links
     sit under a plain sentence-case group label, never uppercase.
   - **Header row**: a small date line + "Sample data" tag, then the page title as the screen's one
     two-tone headline ("Revenue overview." in ink, "Last 30 days." in grey). Tools on the right:
     search pill with a `/` shortcut, a segmented period toggle (7D / 30D / 90D / 12M), a round bell
     button, the avatar, and one primary action (black pill with a round accent chip holding "+").
   - **Row 1, four equal KPI cards**, each with a different widget that carries meaning:
     goal ring (progress to a target), arc gauge (value vs a limit), tick meter (value vs a budget),
     sparkline bars (trend). One of the four is the near-black accent card. Each card: round icon chip +
     label + round ↗ link button, a big thin number (weight 300) with a small unit and a superscript
     change pill (arrow icon + value, green when good, terracotta when bad), the widget, one caption
     that names the comparison ("vs $42.9k on 31 March").
   - **Row 2**: the main chart spans three KPI columns, a short list (new accounts, top items) spans
     one. Columns line up with the KPI row.
   - **Row 3**: a full-width table of recent events with pill filter chips above it.
4. **Write** one self-contained HTML document: CSS in one `<style>`, CSS Grid for the layout,
   semantic `<aside>`, `<header>`, `<main>`, `<section>`, `<article>`, `<table>`. Tag regions with
   `data-od-id="slug"` for comment mode.
5. **Charts**: inline SVG only, no libraries. The main chart is a line + soft ink area fill + a dashed
   previous-period line, HTML axis labels, a dashed hover guide, an accent dot and a dark tooltip. It is
   a keyboard slider too (arrow keys move the readout). Draw paths with `vector-effect:
   non-scaling-stroke` so a stretched viewBox keeps crisp lines.
6. **States** (required):
   - Period switch shows a skeleton on the KPI cards and chart for about 450ms, then tweens numbers to
     the new values.
   - Table filters that match nothing show an empty state (icon, one line saying what is missing, one
     "Show all events" action).
   - Hover, focus-visible (2px ink ring with a white gap) and pressed (scale 0.96) on every control.
7. **Self-check**:
   - One accent (lime by default) used only as a fill under ink text or on the dark card: the CTA chip,
     the current bar, the chart dot. Never as text on white.
   - One font family; hierarchy from size and weight. No uppercase tracked labels.
   - Numbers use `tabular-nums`; deltas never rely on colour alone (arrow icon + sign).
   - 44px targets, labelled search input, icon-only buttons have `aria-label`.
   - Below 1180px the KPI row goes 2-up and the chart and list go full width; below 900px the sidebar
     becomes a scrolling pill row; below 640px everything stacks and the table scrolls in its card.

## Design direction (defaults when DESIGN.md is silent)

- **Type**: one clean grotesk (Inter Tight; the woff2 lives in
  `templates/website-library/01-fernhollow-hospitality/fonts/`). Big numbers 44–52px weight 300,
  tracking -0.04em; headline 30–44px weight 500; body 15px.
- **Palette**: stone ground `#E2E0D9`, frame `#F3F2EE`, white cards, ink `#171715`, secondary text
  `#4F4D47`, muted `#6C6962`, one near-black card `#181816`, accent lime `#CBEE5E`, good `#2E6A3E`,
  bad `#A3402A` with pale tinted pill backgrounds.
- **Shape**: radii 32 (frame) / 24 (cards) / 12 (inner) / pill. Layered shadow: 1px ring at 6% plus a
  wide soft drop. No borders on cards.
- **Icons**: one line set (Lucide paths, 1.75 stroke, round caps) in an inline SVG sprite. No emoji,
  no text glyphs as icons.

## Motion layer

- One easing `cubic-bezier(.23,1,.32,1)` and three durations: 160ms (hover, colour), 240ms
  (indicator, lifts), 600ms (settle, tweens).
- Cards settle in once on load (10px rise + fade, 60ms stagger); the dark card's bars grow from the
  baseline. Added by JS only, so content shows without it.
- Segmented toggles use the gliding indicator from unslop's
  `effects/scroll-stack-and-nav.html`; number changes use the count tween from `effects/numbers.html`.
- Cards with a ↗ link lift 2px on hover and the arrow turns 45°; the CTA chip's "+" turns 90°.
- `prefers-reduced-motion: reduce` removes the settle, tweens, sheen and glide (values jump).

## Output contract

Emit between `<artifact>` tags:

```
<artifact identifier="dashboard-slug" type="text/html" title="Dashboard Title">
<!doctype html>
<html>...</html>
</artifact>
```

One sentence before the artifact, nothing after.
