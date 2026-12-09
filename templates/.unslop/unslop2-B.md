# Unslop pass 2, batch U-B (product UI)

Folders: dashboard, live-dashboard (example.html + assets/template.html), login-flow, contact-widget.
Mode: redesign per template, size S each, roles played solo in order (art-director, frontend-engineer,
design-critic). Shots: `scratchpad/u2-B/` (base = before, then 1440 fold, 390 full, scrolled).

## Baselines (critique-0, from `u2-B/base/*.png` + lint)

**dashboard** (lint 7)
1. Default shadcn admin: white sidebar of text links, four identical bordered KPI tiles, one flat polyline (SLOP-V06, SLOP-K01, SLOP-K05).
2. KPI tiles are a label + number, no context or goal; the chart has no axes, no comparison and no hover (SLOP-D04, rule 7).
3. Tiny uppercase tracked labels on tiles, nav groups and table heads (signs: type, rule 2); `◐` text glyph as logo.
4. Real company names (Linear, Cursor, Notion, Vercel) and "Acme Co" as sample accounts (SLOP-D01, rule 9).
5. No icons, no states (no loading, empty, hover on rows), 100vh, no motion, no imagery (SLOP-M04, rule 19).

**live-dashboard** (example lint 51, template lint 18)
1. Notion clone: emoji page icon, emoji nav icons, emoji in every feed row and table row (signs: icons, SLOP-K04, rule 12).
2. Flat white page with a hairline KPI grid of uppercase labels; nothing leads (SLOP-V06, rule 2, rule 7).
3. Blue line sparkline with dots on a mostly empty card; the two cards are unequal heights (SLOP-K05).
4. Pulsing green dot on an always-on status pill (SLOP-M02); callout is a paragraph of meta copy.
5. Em dashes throughout code comments and toast copy; Notion-blue accent default (lint copy, SLOP-C05).

**login-flow** (lint 2)
1. Generic indigo "Nova" card on grey: indigo default, stacked-layers logo tile (SLOP-C01, signs: logo tile).
2. No imagery, centred everything, the category default sign-in (SLOP-I01, rule 9 "Welcome back").
3. Only one state rendered; error and loading CSS exist but are unreachable; no live validation (SLOP-M04, rule 19).
4. Country picker is a fake div showing +86; phone input has no visible focus ring style (SLOP-I02, craft a11y).
5. 100vh, spinner animation without reduced-motion handling (lint rule 20).

**contact-widget** (lint 9)
1. Host page is placeholder text ("My Portfolio") plus a dashed hint box about an SDK (SLOP-I01, SLOP-W).
2. Blue #4F7CFF header with decorative translucent circles (SLOP-V05, SLOP-C01 family).
3. "Hi, I'm Alex 👋" greeting emoji, "Online — ..." em dash (signs: copy, rule 12).
4. Brand-coloured Telegram/WhatsApp glyphs next to a grey line icon: mixed icon styles (SLOP-K04, rule 12).
5. `transition: all` on social buttons, infinite typing-dot loop, panel sits over an empty grey page (rule 20).

## Must survive
- dashboard: sidebar + topbar + KPI row + primary chart + secondary table + recent events; inline SVG only, no libraries; `data-od-id` regions.
- live-dashboard: shell (sidebar, topbar crumbs + live pill, page header with meta + Auto + Refresh, callout, KPI grid, chart + activity two-col, linked database, footer, toast); every `{{placeholder}}`; SEED_* arrays; `seedNextChange()` connector hook, `refresh()`, staleness, `renderKpi(prev)` tween + flash, `.feed-row.new`, `.db-row.changed`, `e()` escaping, keyboard role=button handler, `localStorage.live_dashboard_auto`.
- login-flow: phone + password + social SSO, labels above inputs, show/hide password, errors below fields, spinner in CTA, forgot + sign-up links, 44px targets.
- contact-widget: bubble, welcome header, social links, meeting button, message input, offline form, the `toggleWidget()` / `sendMessage()` hooks and the SKILL inputs.

## Directions shipped

| Template | Direction (one line) | Font | Accent | Image / effects (source) |
|---|---|---|---|---|
| dashboard | "Pulse" revenue overview: 32px frame, pill-nav sidebar, dark MRR card with bars, ring, arc gauge, tick meter, keyboard-scrubbable line chart, filterable events table | Inter Tight (website-library/01 fonts) | lime #CBEE5E | no image (no panel over imagery); gliding segmented toggle `effects/scroll-stack-and-nav.html`, count tween `effects/numbers.html` |
| live-dashboard | Live Artifact on a green cover with a frosted header panel, big thin KPI numbers with superscript deltas plus one widget each (status bar, ring, avatar stack, note), 7-day sparkline bars, line-icon feed and table | Geist (website-library/04 fonts) | orange #E0652B | `backgrounds/grain-green-sweep.jpg` (template: `../../website-library/...`, fallback colour); count tween `effects/numbers.html` (existing tweenText) |
| login-flow | "Stillroom" phone sign-in: live 375px phone with image hero + frosted pinned callout, state switcher driving idle / typing / loading / error / success, plus a strip of all five states | Hanken Grotesk (website-library/09 fonts) | apricot #F2A65A | `backgrounds/sage-arch-room.jpg`; gliding switcher `effects/scroll-stack-and-nav.html` |
| contact-widget | "Brandt Workshop" furniture site as the host, frosted chat panel over the oak hero with thread, prompt chips, meeting card, mono Telegram/WhatsApp, Sending / Delivered / Not sent + Retry, offline form | Albert Sans (website-library/07 fonts) | copper (chip) on #211A15 | `backgrounds/oak-curve.jpg`; scroll reveal `effects/scroll-reveal.html` |

All: one easing `cubic-bezier(.23,1,.32,1)`, 160 / 240 / 600ms, everything off under reduced motion; one Lucide (ISC) line set, no emoji; image paths relative with a licence-unknown comment.

## Fix loops (critique-1 → fix)
- dashboard: gauge tick path, mobile brand mark hidden, filter chips overflow at 390, tooltip over caption, h2 wording, truncated name title.
- live-dashboard: Refresh label wrapping at 390 (actions now stack full width, nowrap), dangling meta separator on mobile, avatar-stack initials clipped, review delta read as "up" (now "2 fewer than last week"), 9 radii → 7, "Acme" placeholder names → Halden Studio.
- login-flow: 390 overflow from the switcher (minmax(0,1fr)), "sign-in." hyphen break, play icon viewBox, password hint gap, phone image crop (object-position 50% 90%), double period in strip caption.
- contact-widget: 18 inline icons missing viewBox, prompts not hiding ([hidden] vs display:flex), double space in CTA.

## Verification
- snap.mjs 1440×900 fold + 390 full for all four; scrollsnap for contact-widget (reveals land). No PAGEERR.
- Interaction runs: dashboard (period skeleton → 7D values, refunds filter → empty state); live-dashboard (Auto off persists to localStorage, Refresh spins, tweens, flashes, toast, pill stays "Sample data"); template.html filled with test seeds (4 KPI_DEFS widgets render, `<b>` payload escaped, emoji icon key renders nothing, page icon key works, refresh + toast); login-flow (empty submit errors with fix text, typing tick, loading spinner, success); contact-widget (prompt send → delivered + receipt, Escape closes, offline form errors).
- lint.mjs: dashboard clean; live example + template 1 finding each, rule 18 on `#sparkSum` (justified: `.spark-total` sets tabular-nums in CSS); login-flow and contact-widget rule 14 "7 radius values" (justified: 32 frame / 24 card / 12 small / 8 tag / 4 bar / pill / 50% circle).

## Rubric (0-4 per dimension; D1 brief fit, D2 hierarchy, D3 type, D4 colour, D5 layout, D6 copy, D7 states, D8 a11y, D9 craft, D10 motion, D11 responsive, D12 slop absence)

| Template | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| dashboard | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 3 | 3 | 3 | 3 | 3 | 37 |
| live-dashboard | 3 | 3 | 3 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 37 |
| login-flow | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 38 |
| contact-widget | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 38 |

No P0/P1 open after the fix loop.

## 2f usability check
- 44px targets: nav rows, pills, buttons, chips, composer send, phone fields: pass on all four.
- Labels on inputs (login, offline form, composer aria-label, dashboard search): pass.
- Focus rings: 2px ink ring via :focus-visible on all four: pass.
- One primary action per view: New report / Refresh / Continue / Send: pass.
- Forgiving inputs: phone accepts spaces and dashes, password show/hide, composer Enter vs Shift+Enter: pass.
- States: loading, empty, error, success present where the template has them: pass.
- Reduced motion: pass.
- Works without JS: dashboard, login-flow, contact-widget host page render; live-dashboard KPI numbers and shell render but bars, feed and table are JS-rendered (accepted: it is a Live Artifact; flagged below).

## Open items
- live-dashboard without JS shows empty bars / feed / table; a static first paint would need the seeds duplicated in markup.
- live-dashboard template points its cover and font at `../../website-library/`; the emitting agent must copy them or use the fallback colour (noted in the template comment and SKILL.md).
- `{{page_emoji}}` kept for compatibility but now takes an icon key; emoji values fall back to the grid icon.
- Background-library images have unknown licences; swap them before anything public.
