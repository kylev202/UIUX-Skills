---
name: seo-metadata
description: "Make a site findable and shareable: page titles, descriptions, canonical URLs, Open Graph and X previews, favicons and app icons, JSON-LD structured data, sitemap and robots.txt, and AI-crawler controls. Use before launching or porting any site or template, when link previews show no image, when building with Next.js or Astro metadata APIs, or when asked about SEO. Includes which Google rich results were retired in 2025-2026 and a script that audits a page's head."
---

# SEO and sharing metadata

Most of a page's search and share appearance comes from about twenty lines in `<head>` plus
three files at the site root. They are easy to forget because nothing looks broken in the
browser. The failure shows up later: a link pasted into a chat shows no picture, Google
shows text from the cookie banner, or two URLs compete for one page.

## Workflow

1. **Audit:** `node scripts/meta-audit.mjs <file.html | url> …` lists what is missing,
   page by page. Errors break previews or indexing; warnings weaken them.
2. **Fill the head** from [references/head.html](references/head.html), a commented,
   copy-ready `<head>`. In a framework, use its metadata API instead of hand-written
   tags (below).
3. **Add structured data** that matches what the page really is. Pick types from
   [references/structured-data.md](references/structured-data.md), which also lists the rich
   results Google has retired.
4. **Ship the root files:** `robots.txt`, `sitemap.xml`, `favicon.ico`, `icon.svg`,
   `apple-touch-icon.png`, `manifest.webmanifest`, generated at build time.
5. **Verify after deploy:** run the audit against the live URL; check the share preview with
   the platforms' own debuggers; submit the sitemap in Google Search Console.

## The essentials, per page

| Tag | Rule |
|---|---|
| `<html lang>` | Always. |
| `<title>` | Unique per page. Page topic first, brand last: `Peony bouquets · Larkspur Flowers`. Google shows about 50-60 characters. |
| `meta description` | Unique, 120-160 characters, written as a promise of what the page holds. Google may still rewrite it. |
| `link rel=canonical` | Absolute URL of the preferred version. Self-referencing on every indexable page. |
| `og:title`, `og:description`, `og:url`, `og:type`, `og:site_name` | The share card. Can differ from the SEO title (shorter, punchier). |
| `og:image` (+ `:width`, `:height`, `:alt`) | Absolute https URL, **1200×630**, under about 5 MB, key content centred (some apps crop to a square). |
| `twitter:card` | `summary_large_image`. X falls back to the `og:` tags for the rest. |
| `meta viewport` | `width=device-width, initial-scale=1`. Never block zoom. |
| `meta theme-color` | The browser bar colour; can take `media="(prefers-color-scheme: dark)"`. |
| `meta robots` | Omit on public pages (default is index, follow). `noindex` on drafts, thank-you pages, internal search results. |

## Icons: the small, current set

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png"><!-- 180×180 -->
<link rel="manifest" href="/manifest.webmanifest"><!-- lists 192×192 and 512×512 PNGs, plus a maskable one -->
```

Four files cover every current browser and home screen. The dozens of sizes that old
favicon generators emit are no longer needed. An SVG icon can carry its own
`@media (prefers-color-scheme: dark)` style.

## Framework metadata APIs

- **Next.js 16:** `export const metadata` or `export async function generateMetadata()`
  in `layout.tsx`/`page.tsx`; set `metadataBase` once in the root layout so relative image
  URLs become absolute. File conventions generate the rest: `app/opengraph-image.tsx`
  (an `ImageResponse` from `next/og`), `app/icon.svg`, `app/apple-icon.png`,
  `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`. In 16, `params` passed to
  image routes and the sitemap `id` are **Promises**: `await` them.
- **Astro 7:** put tags in a shared `<BaseHead>` component used by every layout;
  `@astrojs/sitemap` generates the sitemap (set `site` in `astro.config`); `Astro.url` and
  `Astro.site` build canonical URLs.
- **Static HTML (the website templates):** paste [references/head.html](references/head.html)
  and replace every `REPLACE` marker.

## Root files

```txt
# robots.txt
User-agent: *
Allow: /
Sitemap: https://example.com/sitemap.xml

# Optional: opt out of Google's Gemini training and grounding (does not affect Search)
# User-agent: Google-Extended
# Disallow: /
```

- `sitemap.xml` lists canonical, indexable URLs only, with `<lastmod>` when it is true.
  Generate it; never hand-maintain one.
- `llms.txt` is optional. Google says Search does not need it for AI Overviews or AI Mode;
  some AI agents read it. Add it for documentation-heavy sites, not as an SEO measure.

## Rules

- One URL per piece of content. Redirect the others (http→https, `www` or not, trailing
  slash) with 301s, and canonicalise query-string variants.
- Never add structured data for content that is not visible on the page (fake reviews,
  hidden FAQs). It violates Google's guidelines and can lead to a manual action.
- Text in images is invisible to search: the H1 and key copy must be real text.
- Client-only rendering hides content from some crawlers and from all link-preview bots:
  render metadata and main content on the server or at build time.
- Speed and accessibility count too: see `production/web-performance` and `production/a11y-testing`.

## Related

- `production/launch-checklist` runs this audit as one step of the pre-launch pass.
- `templates/website-library` sites currently have no social, icon or structured-data tags:
  add them from `references/head.html` when building from a template.
