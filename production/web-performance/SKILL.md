---
name: web-performance
description: "Make pages load fast and respond quickly, measured by Core Web Vitals (LCP, INP, CLS). Use before launch, when adding real photos, video, fonts, third-party scripts or animation to a template, when a page feels slow, or when asked about Lighthouse, PageSpeed or Core Web Vitals. Covers the current thresholds, Lighthouse 13's insights, image and font pipelines, the Next.js 16 image changes, and a lab script that measures LCP, CLS and blocking time on a throttled phone profile."
---

# Web performance

Design decisions are performance decisions: a full-bleed hero photo, three font families,
a scroll-linked animation library and a chat widget each cost time. This skill keeps the
design and makes it fast.

## The targets (unchanged in 2026)

| Metric | Good | Poor | Measures |
|---|---|---|---|
| **LCP**, Largest Contentful Paint | ≤ 2.5 s | > 4.0 s | When the main content (usually the hero image or H1) appears |
| **INP**, Interaction to Next Paint | ≤ 200 ms | > 500 ms | How quickly the page responds to taps, clicks and keys, across the visit |
| **CLS**, Cumulative Layout Shift | ≤ 0.1 | > 0.25 | How much the layout jumps around |

A page passes when **75% of real visits** are "good" on all three, measured over 28 days
(Chrome UX Report, shown in PageSpeed Insights and Search Console). Some 2026 articles
claim Google tightened these numbers; Google's own documentation has not changed them.

## Workflow

1. **Lab check while building:** `node scripts/lab-vitals.mjs <file.html | url>` runs
   Chromium throttled like a mid-range phone on slow 4G, three times, and reports median LCP
   (with the element), CLS, blocking time and bytes by type. Use it to compare before and after.
2. **Lighthouse 13** (`npx lighthouse <url> --view`, or DevTools) for diagnosis. Its
   performance section now shows **insights** (LCP breakdown, render-blocking requests,
   image delivery, font display, DOM size, third parties) instead of the old audits; scripts
   that read old audit ids such as `uses-rel-preload` or `offscreen-images` must be updated.
3. **Field data after launch:** see [references/field-data.md](references/field-data.md)
   for CrUX and the `web-vitals` library (v6 can report SPA soft navigations, opt-in, Chromium only).

## LCP: get the main content on screen

- The LCP image must be in the HTML, not added by JavaScript or hidden in a CSS background.
  Give it `fetchpriority="high"`, never `loading="lazy"`.
- Serve **AVIF** (Baseline Widely available since July 2026) with a WebP or JPEG fallback in
  `<picture>`, sized with `srcset`/`sizes`. A 1600 px hero at quality 50-60 is often 80-150 KB.
  Generate variants with `sharp` (see [references/images-and-fonts.md](references/images-and-fonts.md)).
- **Next.js 16:** `priority` on `next/image` is deprecated; use `loading="eager"` with
  `fetchPriority="high"` (or `preload`). Only quality 75 is allowed unless you set
  `images.qualities`. Remote images need `images.remotePatterns`.
- Fonts: one or two families, WOFF2, subset to the scripts you use, `font-display: swap`,
  and preload only the one file the hero headline uses.
- Don't block rendering: inline critical CSS for static pages; load third-party scripts with
  `defer`/`async` or after interaction.

## INP: keep the main thread free

- Break up long tasks (over 50 ms) by yielding to the browser between chunks. The Scheduler
  API is in Chromium and Firefox but not Safari (December 2026), so feature-detect:
  `const yieldToMain = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r, 0));`
  Debounce input handlers.
- Show the response first (pressed state, optimistic update), then do the work.
- Third-party tags (chat, analytics, A/B testing, consent banners) are the usual cause on
  marketing sites. Load them late, and measure each one.
- Prefer CSS animation of `transform` and `opacity` over JavaScript-driven animation;
  scroll-driven CSS animations run off the main thread (see `production/web-platform`).
- React: the React Compiler (stable in Next.js 16, opt-in) removes most manual memoisation.

## CLS: reserve space

- Every `<img>`, `<video>` and `<iframe>` gets `width` and `height` (or `aspect-ratio`).
- Reserve space for anything injected later: cookie banners as overlays, ads and embeds in
  fixed-size boxes.
- Fonts: match the fallback's metrics (`size-adjust`, `ascent-override`; `next/font` does
  this automatically) so the swap doesn't reflow text.
- Animate with `transform`, never `top`/`left`/`height`, for anything that moves after load.

## Budgets for a marketing page (mobile)

| Resource | Budget |
|---|---|
| HTML | < 60 KB compressed |
| CSS | < 50 KB compressed |
| JavaScript | < 150 KB compressed before interaction |
| Fonts | ≤ 2 files above the fold, < 100 KB total |
| Hero image | < 200 KB |
| Third-party requests before interaction | 0-2 |

These are starting points, not standards: write the budget into the project and check it in CI.

## Related

- `production/web-platform`: native features that remove JavaScript.
- `production/stack-currency`: versions of Next.js, `sharp`, Lighthouse.
- `motion/gsap-performance` for heavy animation work.
- `production/launch-checklist` runs this as one step before launch.
