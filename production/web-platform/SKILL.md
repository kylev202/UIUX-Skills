---
name: web-platform
description: "Use modern HTML and CSS instead of JavaScript and libraries where browsers now support it, and never ship a feature to browsers that lack it. Use when building tooltips, menus, dialogs, popovers, page transitions, scroll effects, auto-growing inputs, dark mode, colour maths or container-based layouts, or when deciding whether a CSS or HTML feature is safe to use. Ships a Baseline table generated from web-features data and copy-ready patterns with fallbacks."
---

# Web platform: what the browser does for you now

Between 2024 and 2026 the platform absorbed work that used to need JavaScript or a
library: tooltips and menus (popover + anchor positioning), modal buttons (invoker
commands), page transitions (view transitions), scroll animations (scroll-driven
animations), auto-growing textareas (`field-sizing`), style isolation (`@scope`). Native
versions are smaller, faster and accessible by default. They are also easy to misuse: a
feature that works in your Chrome can be missing in Safari or Firefox.

## Decide with data

1. Look the feature up: `node ../stack-currency/scripts/baseline.mjs <feature>` (live data),
   or the dated table in [references/baseline-2026-12.md](references/baseline-2026-12.md).
2. Act on the status:

| Status | Meaning | What to do |
|---|---|---|
| **Widely available** | In every core browser for 30+ months | Use it. No fallback. |
| **Newly available** | In every core browser now, older versions still in use | Use it with an `@supports` fallback, or where the old-browser result is still usable (a tooltip that is centred instead of anchored, a page that cuts instead of cross-fading). |
| **Limited** | Missing from at least one core browser | Progressive enhancement only: the page must work fully without it. Never put content or the only route to an action behind it. |

3. Match the build target. Vite 8's default `build.target` is Baseline Widely available
   (Chrome/Edge 111, Firefox 114, Safari 16.4). Next.js 16 supports the same floor. Lightning CSS
   (Vite 8's CSS minifier) lowers some syntax, such as nesting and `oklch()`, for older targets, but it
   cannot polyfill behaviour like popovers or anchor positioning.

## Prefer the platform for these

| Need | Native answer | Instead of |
|---|---|---|
| Tooltip, menu, dropdown | `popover` + anchor positioning | Floating UI, Popper, Tippy |
| Modal dialog | `<dialog>` + `showModal()`, opened by `commandfor`/`command` | custom focus-trap code |
| Open/close buttons with no JS | invoker commands (`command="show-modal"`, `"close"`, `"toggle-popover"`) | `onclick` handlers |
| Enter and exit animations for `display: none` elements | `@starting-style` + `transition-behavior: allow-discrete` | animation libraries, `setTimeout` |
| Page-to-page transitions (MPA) | `@view-transition { navigation: auto; }` | SPA routers for the transition alone |
| In-page state transitions | `document.startViewTransition()` / React 19.3 `<ViewTransition>` | FLIP libraries |
| Scroll progress, reveal on scroll | scroll-driven animations (`animation-timeline: view()`) | scroll listeners, IntersectionObserver for visuals |
| Auto-growing textarea | `field-sizing: content` | resize scripts |
| Component-scoped styles | `@scope` | BEM depth, CSS-in-JS for isolation alone |
| Layout by component width | container size queries | resize observers |
| Dark mode tokens | `color-scheme` + `light-dark()` | duplicated variable sets |
| Tints, shades, alpha of a token | `color-mix()` / relative colour `oklch(from var(--c) l c h / 50%)` | Sass functions, hard-coded variants |
| Accordion that allows one open item | `<details name="group">` | accordion scripts |
| Optical text centering in buttons | `text-box: trim-both cap alphabetic` | magic padding offsets |

## Patterns

Copy-ready code, each with its fallback: [references/patterns.md](references/patterns.md).

## Not yet (Limited, December 2026)

Use only as enhancement: customizable `<select>` (`appearance: base-select`; no Firefox),
interest invokers (`interestfor`; Chromium only), `<dialog closedby>` (no Safari),
`calc-size()`/`interpolate-size` (Chromium only), scroll-triggered animations (`animation-trigger`; Chromium only), `corner-shape`, `if()`, typed `attr()`,
`reading-flow`, scroll markers, scroll-state container queries, speculation rules
(Chromium only; harmless elsewhere), `text-wrap: pretty` (no Firefox; falls back cleanly),
`hidden="until-found"` (no Safari), grid lanes/masonry (Safari only).

## Rules

- Never claim "supported everywhere" without checking the status today.
- Respect `prefers-reduced-motion` for every view transition and scroll-driven animation.
- A native popover or dialog is accessible only when the trigger is a real `<button>` and
  the content has a name: keep both.
- Test Newly available features in the oldest Safari you support. Safari is most often the
  last engine to ship a feature.

## Related

- `production/stack-currency` for the `baseline.mjs` script and version checks.
- `core-design/unslop/references/library/motion.md` for motion tokens and choreography.
- `production/a11y-testing` for checking the accessible result.
