# Images and fonts

## Images

`node scripts/image-variants.mjs hero.jpg --out public/img --lcp --alt "…"` writes AVIF,
WebP and JPEG at 480/960/1440/1920 px (never upscaled) and prints the `<picture>` markup.
Put flags after the file name.

| Decision | Rule |
|---|---|
| Format | AVIF first (Widely available since 2026-07), WebP second, JPEG fallback. PNG only for screenshots and transparency with hard edges; SVG for logos and icons. |
| Size | Generate widths that match the layout; `sizes` must describe the real rendered width (`(min-width: 1024px) 50vw, 100vw`), or the browser downloads a larger file than needed. |
| Quality | Start at AVIF 50, WebP 72, JPEG 78 and check by eye at 2× zoom. Gradients and skies band first: raise quality there. |
| Dimensions | Always `width` and `height` attributes (the intrinsic ratio), then CSS for the displayed size. |
| Loading | The LCP image: `loading="eager" fetchpriority="high"`. Everything else: `loading="lazy" decoding="async"`. |
| Backgrounds | A CSS `background-image` can't be lazy-loaded and is discovered late. For a hero, use an `<img>` with `object-fit: cover` behind the content. |
| Art direction | Different crops per breakpoint: `<source media="(max-width: 600px)" srcset="…">` inside `<picture>`. |

In Next.js use `next/image` (it generates variants on demand); in Astro use `<Image>` or
`<Picture>` from `astro:assets` (build-time). Both need `width`/`height` or a static import.

## Fonts

| Decision | Rule |
|---|---|
| Families | One family (variable, if available) covers most sites; two at most. Every extra weight file is a request. |
| Format | WOFF2 only. |
| Subsetting | Subset to the scripts you use (`latin`, `latin-ext`, `vietnamese`…) with `unicode-range`. Fontsource packages and `next/font` do this. |
| Loading | `font-display: swap` for text; `optional` for non-essential display faces. Preload only the file the above-the-fold headline needs. |
| Layout shift | Match the fallback font's metrics with `size-adjust`, `ascent-override`, `descent-override` (`next/font` and Fontaine calculate them). |
| Hosting | Self-host. Third-party font CDNs add a connection and, in the EU, a privacy question (a German court fined a site for embedding Google Fonts in 2022). |
