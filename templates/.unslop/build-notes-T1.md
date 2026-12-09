# Build notes: batch T1 (translate)

All six: every visible string, example.md, SKILL.md frontmatter and body are now English. `zh_name`, `zh_description` and `example_prompt_i18n` are removed, matching the other batches. `lang="en"`, CJK fonts are gone, and no CJK is left (grep is clean). No em dashes in copy. No motion added, so there are no Motion layer sections. Verified at 1440 and at 390 (full page), with no PAGEERR.

- **article-magazine**: Noto Serif SC is now Source Serif 4 (opsz) for headings, quote and drop cap; Inter body stays. The H1 is balanced and clamped for mobile. The "第" drop character is now a real `::first-letter` drop cap. The 📩 emoji is now a line icon.
- **card-twitter**: Fixed a broken `content:"" "" "` string that stopped the footer, avatar and brand from being styled. The blurred glow blobs are now sharp radial fields plus SVG grain (effects/grain-and-gradients.html). The quote is Literata 600 over two lines. The card now scales with `--u = 100cqw/1600`, so it no longer overflows at 390.
- **social-x-post-card**: The post is in English, from example.md. Engagement icons are one line-icon set, and there is an X-style timestamp/views row. The card uses `max-w-[640px] w-full`.
- **card-xiaohongshu**: 7-card English carousel set in Archivo. The numeral sits at the top and the text is anchored to the bottom. Grain added, and cards scale with `cqw`. Fixed the Tailwind preflight overriding `h2`.
- **resume-modern**: The person is now Claire Lin, with the same career (Acme AI / ByteDance / Meituan / Fudan). Emoji icons removed. Fixed the invalid `tabular-nums` rule. Columns stack below 820px.
- **poster-hero**: The muddy linear gradient is now a crisp radial mesh plus SVG grain plus hairline rings. Fixed Tailwind preflight shrinking the h1 (Tailwind dropped). Emoji feature icons are now lucide-style SVGs. The poster scales with `cqw`.

Not fixed: nothing outstanding.
