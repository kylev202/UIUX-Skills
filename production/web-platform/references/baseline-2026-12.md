# Baseline status of features worth knowing (December 2026)

Generated from **web-features@3.50.0** on 2026-12-16 with
`node production/stack-currency/scripts/baseline.mjs --json …`. The date is when the feature
became widely available, or newly available if it is not yet widely available. "Missing in"
lists the desktop engines without support. Re-run the script before relying on a row: this
data changes monthly.

A note on dates: web.dev's January 2026 post called anchor positioning newly available
when Firefox 147 shipped it. The current web-features data dates it 2026-12-08 (Firefox 162,
Safari 27), probably because its definition of the feature grew. Sources disagree like this
often. Trust the script's output on the day you build.

## Widely available: use freely

| id | Feature | Since |
|---|---|---|
| `has` | :has() | 2026-06-19 |
| `nesting` | CSS nesting | 2026-06-11 |
| `container-queries` | Container queries (size) | 2025-08-14 |
| `subgrid` | Subgrid | 2026-03-15 |
| `color-mix` | color-mix() | 2025-11-09 |
| `oklab` | Oklab and OkLCh | 2025-11-09 |
| `light-dark` | light-dark() | 2026-11-13 |
| `text-wrap-balance` | text-wrap: balance | 2026-11-13 |
| `dialog` | `<dialog>` | 2024-09-14 |
| `inert` | inert | 2025-10-11 |
| `loading-lazy` | Lazy-loading images and iframes | 2026-06-19 |
| `avif` | AVIF images | 2026-07-25 |
| `viewport-unit-variants` | svh / lvh / dvh units | 2025-06-05 |
| `declarative-shadow-dom` | Declarative shadow DOM | 2026-08-20 |

## Newly available: use with a fallback

| id | Feature | Since |
|---|---|---|
| `anchor-positioning` | Anchor positioning | 2026-12-08 |
| `cross-document-view-transitions` | Cross-document view transitions | 2026-12-08 |
| `scroll-driven-animations` | Scroll-driven animations | 2026-10-27 |
| `text-box` | text-box (trim) | 2026-08-18 |
| `sibling-count` | sibling-count() and sibling-index() | 2026-08-18 |
| `field-sizing` | field-sizing | 2026-06-16 |
| `container-style-queries` | Container style queries | 2026-05-19 |
| `contrast-color` | contrast-color() | 2026-04-10 |
| `scope` | @scope | 2026-03-24 |
| `navigation` | Navigation API | 2026-01-13 |
| `invoker-commands` | Invoker commands (`commandfor`/`command`) | 2025-12-12 |
| `scrollbar-color` | scrollbar-color | 2025-12-12 |
| `view-transitions` | View transitions (same-document) | 2025-10-14 |
| `view-transition-class` | view-transition-class | 2025-10-14 |
| `content-visibility` | content-visibility | 2025-09-15 |
| `popover` | Popover | 2025-01-27 |
| `scrollbar-gutter` | scrollbar-gutter | 2024-12-11 |
| `fetch-priority` | fetchpriority | 2024-10-29 |
| `relative-color` | Relative colours | 2024-09-16 |
| `details-name` | Mutually exclusive `<details>` | 2024-09-03 |
| `starting-style` | @starting-style | 2024-08-06 |
| `transition-behavior` | transition-behavior | 2024-08-06 |
| `font-size-adjust` | font-size-adjust | 2024-07-25 |

## Limited: progressive enhancement only

| id | Feature | Missing in |
|---|---|---|
| `customizable-select` | Customizable `<select>` | Firefox |
| `text-wrap-pretty` | text-wrap: pretty | Firefox |
| `attr` | attr() (typed) | Safari |
| `dialog-closedby` | `<dialog closedby>` | Safari |
| `hidden-until-found` | hidden="until-found" | Safari |
| `popover-hint` | popover="hint" | Safari |
| `interest-invokers` | Interest invokers (`interestfor`) | Firefox, Safari |
| `calc-size` | calc-size() | Firefox, Safari |
| `interpolate-size` | interpolate-size | Firefox, Safari |
| `corner-shape` | corner-shape | Firefox, Safari |
| `if` | if() | Firefox, Safari |
| `reading-flow` | reading-flow | Firefox, Safari |
| `container-scroll-state-queries` | Scroll-state container queries | Firefox, Safari |
| `scroll-markers` | Scroll markers (CSS carousels) | Firefox, Safari |
| `speculation-rules` | Speculation rules (prerender) | Firefox, Safari |
| `grid-lanes` | Grid lanes (masonry) | Chrome, Edge, Firefox |
