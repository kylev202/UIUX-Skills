# Pre-emit checklist (P0 must pass; do not write index.html until green)

Quote each P0 row in your reply with `[x]` or `[ ]`. Do not emit while
any P0 is unchecked.

## Visual integrity

- [ ] **P0 — One font family**. One sans from the active DESIGN.md
      (default Geist, system sans fallback) for everything, weights
      300 (KPI numbers) to 600. **Never Inter Display, never a second
      display face.**
- [ ] **P0 — One accent, three jobs**. `--accent` marks only the Refresh
      chip, today's sparkline bar and the new-activity marker. KPI
      numbers are ink (the 700ms `.flash` is the only exception).
- [ ] **P0 — No gradient header**. The cover is an image or a flat
      fallback colour; the only frosted surface is the header panel
      over it. No glass on KPI cards.
- [ ] **P0 — Body contrast**. Body text vs. background ≥ 4.5:1.
      Secondary text ≥ 4.0:1.
- [ ] **P0 — One line-icon set, no emoji**. Every icon (sidebar, page
      icon, KPI labels, feed badges, table rows) comes from the one
      sprite via an icon key. No emoji anywhere in the UI.

## Honesty (the most-violated rule)

- [ ] **P0 — No invented metric**. Every number is either provided by
      the user, by the connector, or labeled as `—` / `Sample`.
      Forbidden: "10× faster", "join 50,000 founders", "99.99% uptime"
      unless the user supplied the literal number.
- [ ] **P0 — Sample-data badge**. When `inputs.connector === mock`,
      the page must display "Sample data" in the live-pill or callout
      so a screenshot of this artifact is never mistaken for real ops.
- [ ] **P0 — Plausible KPI ranges**. `Total tasks` < 500 for a small
      team. `Active members` ≤ team size. `Done this week` ≤ Total.

## Connector wiring (only when connector !== mock)

- [ ] **P0 — `connectors.json` exists** at the project root. See
      `connectors.md` for the schema.
- [ ] **P0 — Endpoints documented**. Every `fetch()` call inside
      `index.html` corresponds to one entry in `connectors.json`.
- [ ] **P0 — No hardcoded secrets**. No API tokens, integration secrets,
      OAuth client IDs, or workspace IDs in the markup. The OD daemon
      resolves these via `media-config.json`.
- [ ] **P0 — Stale fallback**. On `fetch` error or > 90s without a
      successful poll, the pill swaps to amber and the previous values
      remain on screen. The artifact never goes blank.

## Structural

- [ ] **P0 — Single file**. `index.html` self-contained. No external
      CSS/JS imports beyond the system font stack and one OD custom
      element. No CDN URLs.
- [ ] **P0 — Sidebar collapses on `< 980px`**. The dashboard is
      mobile-readable; sidebar hides, KPI grid stacks 2-up, table
      drops `due` and `priority` columns.
- [ ] **P0 — `prefers-reduced-motion`**. All tweens, flashes and row
      washes are disabled when `(prefers-reduced-motion: reduce)`.
- [ ] **P0 — Usable controls**. Buttons and nav rows are at least 44px
      tall, every control shows a 2px ink focus ring, and Refresh is the
      only black-pill primary action on the page.
- [ ] **P0 — `tabular-nums` on KPI values**. Numeric values shouldn't
      jitter horizontally during tween or auto-refresh.

## Polish (P1)

- [ ] P1 — The Refresh chip's icon spins for the duration of the poll
      (`aria-busy` set), then settles back. No layout shift.
- [ ] P1 — Activity feed: the newly inserted row gets an accent dot
      before the name and a soft accent wash, then fades.
- [ ] P1 — Database row that just changed flashes the row background
      with a 1.4s ease-out.
- [ ] P1 — Live-pill states: green (idle), accent (syncing), amber
      (stale), grey (sample). Static dots, no infinite pulse.
- [ ] P1 — Sparkline bars: seven rounded bars, value above and day
      below, past days `--bg-soft`, today `--accent`. No gridlines.
- [ ] P1 — Toast bottom centre, ink pill with a check icon, 1800ms
      auto-dismiss.

## Content

- [ ] P1 — Person chips: 26px round muted-pastel avatar, two-letter ink
      initials, stable per-name colour. No initials > 2 chars.
- [ ] P1 — Status pill copy uses these labels:
      "Done", "In progress", "Blocked", "In review", "To do".
      Case matters: "In progress" not "In-Progress".
- [ ] P1 — Footer attribution names the source platform and the
      connector slug exactly: `composio.notion`, `composio.linear`, etc.
