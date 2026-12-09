# Components

Copy these markup shapes from `assets/template.html`. Re-skin with the
active `DESIGN.md` (colour, type and spacing tokens). Do not invent new
component shapes: that is where AI slop gets in.

All snippets assume the CSS custom properties defined in
`assets/template.html` (`--ground`, `--bg`, `--surface`, `--ink`,
`--ink-2`, `--ink-3`, `--bg-soft`, `--accent`, `--accent-ink`, `--line`,
`--pill-*-bg/ink`, `--radius-*`, `--ease`, `--t-*`).

**Icons.** One line-icon set: the Lucide (ISC) `<symbol>` sprite at the
top of `<body>`, used as `<svg class="i"><use href="#i-key"/></svg>`.
Data rows name an icon by key (`icon: "bug"`) and `icon(key)` renders
it; unknown keys and emoji render nothing. Never mix in emoji or a
second icon family.

---

## live-pill (top-right of the topbar)

```html
<div class="pill-live" id="livePill" role="status">
  <span class="dot"></span>
  <span id="liveText">Live, synced</span>
</div>
```

| State    | Class on `.pill-live` | Dot colour | Text                  |
|---       |---                    |---         |---                    |
| Idle     | (none)                | green      | `Live, synced`        |
| Syncing  | `.syncing`            | accent     | `Syncing…`            |
| Stale    | `.stale`              | amber      | `Stale, 2 min ago`    |
| Sample   | `.sample`             | grey       | `Sample data`         |

A white pill on the frame. The dot is static: no infinite pulse. The
state change itself is the signal. Use `.sample` whenever no connector
is bound, so the page never claims a live source it does not have.

---

## page cover + frosted header

```html
<div class="page-cover" style="--cover: url('cover.jpg')">
  <div class="page-head">
    <div class="page-emoji" aria-hidden="true"><svg class="i"><use href="#i-grid"/></svg></div>
    <div class="page-titles">
      <h1 class="page-title">Team dashboard. <span class="soft">Acme, last 7 days.</span></h1>
      <div class="page-meta">…last edited by · Last refreshed just now…</div>
    </div>
    <div class="page-actions">…auto toggle + refresh button…</div>
  </div>
</div>
```

- The cover is a 24px-radius image (fallback colour when none). The
  header panel sits over it and is the only frosted surface on the page:
  `background: rgb(250 250 246 / .8); backdrop-filter: blur(18px)`.
- The title is the only two-tone line: the name in ink, the scope
  sentence in `.soft`. Weight 500, tight tracking.
- The page icon is a black circle with a white line icon.

---

## kpi card (one cell of the KPI grid)

```html
<div class="kpi">
  <div class="label"><span class="k-ic">…icon…</span>Total tasks</div>
  <div class="row">
    <div class="value"><span id="kTotal">142</span><span class="of"> / 14</span></div>
    <span class="delta up">…arrow icon…6 vs last week</span>
  </div>
  <div class="widget">…one widget…</div>
</div>
```

Rules:
- Even grid, `repeat(var(--kpi-count), minmax(0, 1fr))`; white cards,
  24px radius, a soft shadow. No glass on KPI cards.
- `.value` is big and thin: 40–52px, weight 300, `letter-spacing:
  -0.045em`, `tabular-nums`. The optional `.of` suffix is 45% size, grey.
- `.delta` is the small superscript change: a pill at the top right of
  the number. `.up` is green, `.down` is red, neutral is grey. Colour
  follows good/bad, the arrow follows the direction ("2 fewer than last
  week" in review is `.up` with a down arrow).
- One widget per card, from this set, picked by what the number means:
  - `status`: a stacked status bar with a 3-item legend (count split).
  - `ring`: a progress ring against a goal, with "N to go".
  - `people`: an avatar stack with a `+N` chip.
  - `note`: one grey sentence naming the worst item.
- On refresh, tween the number over 600ms (cubic ease-out), add `.flash`
  for 700ms (number turns `--accent-ink`), and redraw the widget.

---

## sparkline bars (tasks per day)

```html
<div class="spark" id="spark" role="img" aria-label="Tasks created per day: …">
  <div class="bar"><b>8</b><i style="--h:36%"></i><span>Wed</span></div>
  …
  <div class="bar today"><b>14</b><i style="--h:64%"></i><span>Today</span></div>
</div>
```

- Seven rounded bars in a grid; value above, day below. Past days are
  `--bg-soft`, today's bar is the accent. No gridlines, no axis.
- The big thin total sits above the bars (`.spark-total`).
- `aria-label` lists every day and value. No chart library.

---

## activity-feed row

```html
<div class="feed-row">
  <span class="av" style="background:#D9C9AE">SC<span class="act">…check icon…</span></span>
  <div class="body">
    <span class="who">Sarah Chen</span><span class="what"> moved</span>
    <span class="target">Q3 roadmap planning</span><span class="what"> to Done</span>
  </div>
  <div class="time">3 min ago</div>
</div>
```

- Avatar: 34px round, muted pastel, ink initials, stable per person.
  The small badge at the bottom right is the action's line icon
  (`check`, `plus`, `message`, `edit`, `link`, `pin`).
- `.target` is underlined with a faint line.
- A just-inserted row gets `.new`: a 7% accent wash and an accent dot
  before the name. Re-render relative times every 15s.

---

## status pills (five muted states)

```html
<span class="pill done">Done</span>
<span class="pill progress">In progress</span>
<span class="pill blocked">Blocked</span>
<span class="pill review">In review</span>
<span class="pill todo">To do</span>
```

| Class      | Background | Foreground |
|---         |---         |---         |
| `done`     | `#E2EEDD`  | `#2D5B37`  |
| `progress` | `#F5EAD2`  | `#745212`  |
| `blocked`  | `#F6E1DA`  | `#9A3820`  |
| `review`   | `#E0E8EC`  | `#2C5366`  |
| `todo`     | `#ECEBE4`  | `#4F4F46`  |

Each pill has a 6px dot in its own ink. Map any project state into one
of these five; do not add more.

---

## linked-database row

```html
<div class="db-row">
  <div class="db-cell"><span class="t-ic">…ruler icon…</span></div>
  <div class="db-cell title"><span class="t" title="Design tokens v2 spec">Design tokens v2 spec</span></div>
  <div class="db-cell"><span class="pill review">In review</span></div>
  <div class="db-cell"><span class="person">…avatar…<span>Lisa Zhao</span></span></div>
  <div class="db-cell due">May 14</div>
  <div class="db-cell priority"><span class="prio"><i><b class="on"></b><b class="on"></b><b></b></i>Med</span></div>
</div>
```

- Six columns inside one white card; the row icon sits in a 32px soft
  circle. Priority is a three-bar meter plus the word.
- The dot label "Linked database" sits above the h2.
- `.db-row.changed` runs the 1.4s `rowflash`. Hover is a background
  tint only.
- Under 980px drop Due and Priority; under 640px drop Assignee too.

---

## refresh button (page header, primary)

```html
<button class="btn primary" id="refreshBtn" type="button">
  <span>Refresh from Notion</span>
  <span class="ico" id="refreshIco"><svg class="i"><use href="#i-refresh"/></svg></span>
</button>
```

- Black pill with a round accent chip holding the icon. 44px tall.
- During a poll add `.spin` to `.ico` and `aria-busy="true"` to the
  button; block repeat taps with the `busy` flag (not `[disabled]`).
- The label names the connector: "Refresh from Linear", never "Refresh".

---

## auto toggle (page header, ghost)

```html
<button class="btn ghost" id="autoBtn" type="button" aria-pressed="true">
  <span id="autoLbl">Auto refresh</span><span class="switch" aria-hidden="true"></span>
</button>
```

A white pill with a switch; `aria-pressed` carries the state. Toggles the
refresh interval and persists to `localStorage.live_dashboard_auto`.

---

## toast (bottom centre, transient)

```html
<div class="toast" id="toast" role="status"><svg class="i">…circle-check…</svg><span id="toastTxt">Synced, 3 changes</span></div>
```

Dark ink pill, 1800ms auto-dismiss, one at a time.

---

## callout

```html
<div class="callout">
  <div class="emj" aria-hidden="true"><svg class="i"><use href="#i-info"/></svg></div>
  <div><strong>This page is a Live Artifact.</strong> Numbers below are pulled from …
    <small>Refreshes on demand or when the page opens. Last 7 days only.</small></div>
</div>
```

One declarative sentence and a smaller meta line. No marketing copy.
