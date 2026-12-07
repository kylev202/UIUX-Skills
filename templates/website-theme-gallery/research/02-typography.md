# 02 Typography: pairing principles, 2026 trends, and the pairing library

Research agent R2, 2026-11-16. This extends the house method in
`core-design/unslop/references/library/typography.md` (read it first: voice words, physical
object, strike the reflex, browse, test at shipping sizes) and the reflex-reject list in
`core-design/impeccable/reference/brand.md`. Nothing here overrides either. The library is a
sampling pool for the template builders, not a menu of defaults: pick by the brief's voice words,
then check the entry's notes.

Data files: `research/data/pairings.json` (67 pairings, every stylesheet URL verified on
2026-11-16). Numbers in this file come from Google Fonts' own family metadata [T1] and the
Fontshare API [T2], both pulled on 2026-11-16, unless another source is cited.

## Contents

1. [Key findings](#key-findings)
2. [Pairing principles](#pairing-principles)
3. [Fluid type scale](#fluid-type-scale)
4. [Details that separate set type from default type](#details)
5. [Licensing and loading (read before shipping)](#licensing-and-loading)
6. [2026 trend notes](#2026-trend-notes)
7. [Overused and AI-default faces](#overused-and-ai-default-faces)
8. [The pairing library](#the-pairing-library)
9. [Sources](#sources)

## Key findings

- **The given AI-default list is confirmed, all ten faces.** Inter, Roboto, Poppins and
  Montserrat sit at Google Fonts popularity ranks 5, 2, 8 and 6; DM Sans 21, Playfair Display
  22, Space Grotesk 58, Instrument Serif 67, Fraunces 71, Geist 94 [T1]. Geist's rank
  understates it, because `create-next-app` installs it through `next/font`, which self-hosts and
  never touches the Google Fonts API. Add Manrope (29), Outfit (32), Plus Jakarta Sans (33),
  Figtree (37), Lora (39), Bricolage Grotesque (56), Cormorant Garamond (59) and IBM Plex Mono (66).
- **Yesterday's escape list is today's reject list.** Anthropic's November 2025 post told
  Claude "Never use: Inter, Roboto, Open Sans, Lato" and offered JetBrains Mono, Fira Code, Space
  Grotesk, Playfair Display, Crimson Pro, IBM Plex, Source Sans 3, Bricolage Grotesque and
  Newsreader instead [T4]. Six of those nine are now on impeccable's reject list or the house
  saturated list. 2026 "best new fonts" listicles keep recirculating them [T11]. This is
  second-order slop (SLOP-P05) in the record.
- **Fontshare's license changed.** ITF Free Font License 2.0 (17 Aug 2026) still allows
  commercial web use and self-hosting. It forbids subsetting, format conversion and any
  redistribution, explicitly including public repositories and "template editor" services [T3].
  This gallery is a public GitHub repo, so Fontshare faces load from the Fontshare API and their
  files are never committed.
- **The Fontshare CSS API has a caching defect.** A URL that asks for two families can return a
  cached one-family stylesheet. `f[]=switzer@600,700&f[]=gambetta@400,401,600` returned only
  Switzer every time; reordering the families or dropping `display=swap` returned both. So every
  Fontshare entry uses one URL per family. That deviates from the contract's "one stylesheet per
  source" rule, deliberately.
- **Where type is moving in 2026:** corporate and institutional families released as open
  source, variable axes beyond weight (width, sharpness, contrast, roundness, informality, data),
  a lo-fi digital wave (dot matrix, pixel, degraded grades), revivals, and hand or script faces
  climbing fastest on Google's trending list. Details and sources are in the
  [trend notes](#2026-trend-notes).

## Pairing principles

The house rule stands: **pair on one contrast axis and match the rest** (typography.md, Pairing
logic). This section turns "match the rest" into checks a builder can run.

**1. Structural contrast: pick exactly one axis and name it in the log.**

| Axis | Example in the library | What it says |
|---|---|---|
| Structure (serif vs sans) | `switzer-gambetta`, `supreme-sentient` | heading voice vs reading voice |
| Proportion (condensed or wide vs regular) | `special-gothic-family`, `zalando-expanded-sans`, `mona-sans-widths` | urgency or monument vs calm text |
| Era (old model vs new) | `caslon-franklin`, `league-spartan-baskervville` | heritage set against modernity |
| Construction (geometric vs calligraphic) | `bodoni-moda-jost`, `elms-castoro` | drawn with a compass vs a pen |
| Texture or grade (clean vs degraded, sharp vs soft) | `redaction-grades`, `geologica-sharp`, `commissioner-flare` | one design, two surfaces |
| Weight only (one family) | `bitter-system`, `source-serif-system`, `atkinson-next-system` | committed hierarchy without a second voice |

Two axes at once (a condensed didone over a wide geometric) reads as two brands. Zero axes (two
grotesques that differ slightly) reads as a mistake.

**2. Shared proportions.** Match the things you did not choose to contrast:

- *x-height.* Set both faces at 16px on one line. If one looks a size smaller, the pair fails at
  body size, or one face needs a size offset. Use `font-size-adjust: ex-height 0.5` (or
  `from-font`) to equalize x-height between the web font and its fallback, or between the two
  faces. It is supported in Chrome 127+, Firefox and Safari 17+.
- *Width and rhythm.* A narrow text face under a wide display face is fine only if proportion
  is the chosen axis.
- *Gray value.* Squint at a paragraph of each at body size. The body face should not look
  darker than the heading face's lighter weights.
- *Era and mood.* Even with structure as the axis, a 1780 Spanish transitional
  (`ibarra-proza`) wants a humanist, not a techno sans.

**3. Role clarity.** Each family gets a written job, and the jobs do not overlap:

- **Display:** h1 and h2, the wordmark, one or two signature moments. Most display faces in the
  library are display-only (single weight, no italic, hairlines or degraded grades). The JSON
  notes say so per entry.
- **Body:** every readable line: paragraphs, nav, buttons, forms, tables, captions. It must
  have regular, bold and italic (or emphasis by weight where the notes say no italic), plus
  tabular figures.
- **Mono (optional):** code, identifiers, keyboard keys, aligned data in developer products
  only (rule 4). Seven entries carry one. Never mono for labels, nav or captions on a brand that
  is not a developer tool.
- Two families plus an optional mono is the ceiling (template contract section 5).

**4. One family is a pairing.** Ten entries use one family for display and body: width
(`mona-sans-widths`), sharpness (`geologica-sharp`), flare (`commissioner-flare`), optical size
(`source-serif-system`, `piazzolla-system`) or weight (`bitter-system`, `atkinson-next-system`)
does the work. This follows impeccable's "a single well-chosen family with committed weight/size
contrast is stronger than a timid display+body pair", and Anthropic's 2026 skill now says the same
[T5]. It is the default for product UI.

**5. The same-line test, then the shipping-size test.** Set the real h1 at 390px and 1440px, a
real paragraph at 16-18px, a button, a nav item and a table row of numbers (typography.md step 5).
A pairing that only works in its specimen fails.

## Fluid type scale

The house method (typography.md, Scale and rhythm) gives the ratios and the Utopia-style
`clamp()` computation (360px at 16px/1.2 up to 1240px at 18px/1.333, intercept in rem). Use
those computed values. This section adds how to map them onto the template contract's tokens and
how to adjust per type class.

**Token mapping** (contract section 4 names; steps from the house computation):

```css
:root {
  --text-xs: 0.8125rem;                               /* 13px fixed: legal and captions only */
  --text-sm: 0.875rem;                                /* 14px fixed: meta, table secondary */
  --text-base: clamp(1rem, 0.9489rem + 0.2273vw, 1.125rem);    /* step 0: 16 to 18px */
  --text-lg: clamp(1.2rem, 1.077rem + 0.5448vw, 1.5rem);       /* step 1 */
  --text-xl: clamp(1.44rem, 1.211rem + 1.016vw, 1.999rem);     /* step 2 */
  --text-2xl: clamp(1.728rem, 1.345rem + 1.703vw, 2.665rem);   /* step 3 */
  --text-3xl: clamp(2.074rem, 1.469rem + 2.688vw, 3.552rem);   /* step 4 */
  --text-4xl: clamp(2.488rem, 1.569rem + 4.085vw, 4.735rem);   /* step 5: hero */
}
```

- Small steps stay fixed: below step 0 a fluid ratio barely moves (16/1.2 vs 18/1.333 are both
  about 13.4px), and body never goes under 16px (contract).
- Keep each max at or under about 2.5 times its min, and the hero at or under 6rem (house rule).
  A headline that wraps to four lines at 390px is a size error (rule 16), not a layout problem.
- Product and docs surfaces: use a fixed rem scale at 1.125-1.2. Brand surfaces: 1.25 or more
  between steps (impeccable brand.md).

**Per-class adjustments** (rules of thumb from the class traits; confirm in screenshots):

| Display class | Adjust the display steps | Why |
|---|---|---|
| Condensed (Big Shoulders, League Gothic, Special Gothic Condensed) | can sit about one step larger than a regular-width face | narrow letters carry less mass per em |
| Wide or expanded (Zalando Expanded, Panchang, Michroma, Science Gothic wide) | about one step smaller; short lines only | each word takes much more measure |
| Didone and high contrast (Bodoni Moda, Zodiak, Boska, Gloock) | 32px minimum; opsz on where available | hairlines vanish on low-density screens |
| Script (Pinyon Script, Ballet, Telma) | 28-32px minimum, one line, never caps | joins and swashes clog when small |
| Pixel and dot matrix (Silkscreen, Doto) | whole multiples of the grid (16, 24, 32px) | half-pixels blur |
| Mono headings (developer tools only) | one step smaller than a proportional heading | fixed width makes words long |
| Degraded grades (Redaction 10-100) | above 32px only | the damage reads as noise when small |

**Leading and tracking** follow the house table. Add: serif body 1.55-1.65, large x-height sans
1.5-1.6, Japanese text 1.8 or more (`zen-old-mincho-kaku`); condensed caps headlines +0.01 to
+0.03em (not negative); wide caps 0 to +0.04em.

## Details

The house list covers OpenType features, `font-feature-settings` pitfalls, real punctuation and
line breaks (typography.md). Additions and checks for this gallery:

- **Tabular figures (rule 18).** `font-variant-numeric: tabular-nums lining-nums` on prices,
  times, stats, tables and counters, with numeric columns right-aligned. Add `slashed-zero` for
  codes and IDs. Check the face actually has `tnum`: open the specimen or test `1111` against
  `0000` widths. Many display faces lack it, which is another reason figures belong to the body
  face. Fontshare's API lists each font's features if you need to confirm.
- **OpenType that changes the voice.** `case` for caps labels and buttons. `all-small-caps`
  (Alegreya, Libertinus, EB Garamond) for abbreviations. `onum` in running serif prose.
  Stylistic sets (`ss01`) only after checking what they change. Prefer the `font-variant-*`
  properties, because each `font-feature-settings` declaration replaces the whole list.
- **Optical sizing.** `font-optical-sizing: auto` (the initial value) drives the opsz axis.
  Library entries that ship opsz: Literata, Source Serif 4, Bodoni Moda, Piazzolla, Big Shoulders,
  Ballet. Request the opsz axis in the URL (the JSON's `css_import` already does), or the browser
  gets a single default cut.
- **Custom axes.** Width uses `font-stretch` (Mona Sans, Zalando, Mozilla Headline, Science
  Gothic, Anybody, Martian Mono). Custom axes use `font-variation-settings` ("SHRP" Geologica,
  "FLAR" Commissioner, "INFM" Shantell Sans, "ROND" Doto, "YEAR" Climate Crisis). Animated axes
  stop under `prefers-reduced-motion` (rule 20).
- **Line breaks (rule 16).** `text-wrap: balance` on h1-h3 (Baseline 2024). `text-wrap:
  pretty` on paragraphs; Chromium and Safari support it, and other browsers ignore it harmlessly.
  `text-box: trim-both cap alphabetic` (Chromium 133+, Safari 18.2+) can trim the leading above
  caps in buttons and big headings, as an enhancement only. Never hyphenate headings.
- **Measure.** `max-width: 65ch` on the text block (range 60-75ch, rule 16); captions 40-50ch.
- **No faux styles.** `font-synthesis: none`, and load only the weights the page uses. Several
  library faces have no italic (Mozilla Text, Geologica, Lexend, Gloock, Young Serif, National
  Park). There, emphasis is weight, not a fake slant.
- **Fallback stacks.** Every JSON entry ships `font_family_css` with a class-matched system
  stack. For layout-shift-free swaps, add a metric-matched `@font-face` fallback (house method,
  Web implementation).

## Licensing and loading

| Source | License | Commercial web use | Self-host | Subset or convert | Redistribute (public repo, template marketplace) |
|---|---|---|---|---|---|
| Google Fonts (64 of 65 families here) | SIL OFL 1.1 [T1] | yes | yes | yes (modified versions may not use a Reserved Font Name) | yes, with the license |
| Google Fonts: Ultra | Apache 2.0 | yes | yes | yes | yes, with the license |
| Fontshare ITF FFL faces (16 here) | ITF Free Font License 2.0, 17 Aug 2026 [T3] | yes: "any media ... Websites", logos registrable as trademarks | yes, "permitted and recommended" | **no**: subsetting and format conversion count as modification | **no**: not through "another font website ... repository ... publicly accessible servers"; not as a selectable font in a "template editor or similar service" |
| Fontsource packages here (Commit Mono, Apfel Grotezk by Collletttivo, Bluu Next by Velvetyne) | OFL 1.1 [T19] | yes | yes | yes | yes, with the license |

What this means for the gallery:

1. **Templates load fonts from the CDN stylesheet in `css_import`**, as the contract requires.
   This is also the only clean option for Fontshare faces in a public repo.
2. **Do not commit Fontshare font files** to `site/` or anywhere in the repo, and do not subset
   them. A user who rebuilds a template for a real business either keeps the Fontshare API link
   or downloads their own copy from fontshare.com (the license binds each user directly).
3. **The house "self-host and subset" advice applies to OFL faces only.** Note this when a
   template moves to production. The ITF license also warns that the API carries no
   availability guarantee.
4. **Fontshare URLs: one per family** (the caching defect in Key findings). Preconnect to
   `https://api.fontshare.com` and `https://cdn.fontshare.com` (crossorigin). For Google, preconnect
   to `https://fonts.googleapis.com` and `https://fonts.gstatic.com` (crossorigin).
5. **Brand-origin faces** (Mona Sans/GitHub, Mozilla Headline and Text, Zalando Sans, Red Hat,
   Zilla Slab) are OFL and free to use, but carry an association. The entry notes flag it.
   Google Sans (rank 4 within a year of its December 2025 release) reads as Google and is
   excluded.

## 2026 trend notes

Ranked by strength of evidence. Google Fonts "trending" is Google's own growth rank across
1,961 families. A low number means a fast climber, and it is a growth signal, not a popularity
signal [T1].

1. **Corporate and institutional typefaces released as open source.** Recent Google Fonts
   additions are dominated by brand and institution families: Google Sans (added 9 Dec 2025,
   already popularity rank 4), Google Sans Flex (Nov 2025), Mozilla Headline and Text (July 2025,
   trending 90 and 94), Zalando Sans (Sept 2025), the BBH trio from the agency Bartle Bogle
   Hegarty (Dec 2025; BBH Bogle is trending 3), TikTok Sans, Cal Sans, Cascadia Code, Intel One
   Mono, SUSE Mono, Ancizar (Universidad Nacional de Colombia), Finlandica Text (Helsinki Type
   Studio, May 2026) [T1][T13]. The free pool is getting better drawn, and every face comes with
   an owner's association. Check it against the brief.
2. **Variable axes beyond weight are now normal.** Width ships in Mona Sans, Zalando Sans,
   Mozilla Headline, Pliant (June 2026) and Firjar (10 Nov 2026, currently trending 1); Science
   Gothic has width 50-200 plus a contrast axis. Also sharpness (Geologica), roundness (Doto,
   Google Sans Flex), informality and bounce (Shantell Sans), and a data axis (Climate Crisis
   YEAR) [T1]. Google Fonts listed 543 variable families in a March 2026 snapshot [T16].
   Creative Bloq's 2026 outlook keeps variable and kinetic type on its list [T6]. In practice,
   one family with an axis often replaces a pairing (library entries in the
   [one-family](#pairing-principles) principle).
3. **A lo-fi digital wave in display type.** Doto (dot matrix, trending 55), the Bitcount family
   (2025), Tiny5 Duo (Oct 2026), Geist Pixel (June 2026), and Redaction's bitmap-degraded grades
   (all added 28 Oct 2026, trending 14-37) [T1][T18]. Useful for departure boards, counters,
   games and music. A costume on anything else.
4. **Revivals and "mutant heritage".** FutureBrand's Giuseppe Sciré Banchitta predicts a
   revival of "mutant heritage" in Creative Bloq's 2026 trends piece [T6]. On Google Fonts the
   pattern is concrete: Science Gothic revives Bank Gothic (Nov 2025), National Park draws on US
   park signage (trending 23), Libertinus brings the Linux Libertine book face (July 2025),
   Redaction reworks legal-document type for an art project [T1][T18]. Serifs are widely
   reported as "back" [T12]. But a high-contrast serif on cream with a clay accent is the first
   cluster on Anthropic's 2026 list of generated-page defaults [T5]. A serif needs a reason
   beyond the trend.
5. **Hand and script faces climb fastest.** In the top 150 of Google's trending list: Agrave
   Pro (added 10 Nov 2026, trending 2), Shantell Sans (10), Momo Signature (16), MonteCarlo (79),
   Luxurious Script (117), WindSong (139), Imperial Script (141) [T1]. This lines up with the
   "intense joy" and rule-breaking theme in Creative Bloq's piece [T6]. The house rule holds:
   one script line, never UI.
6. **Neo-grotesques still lead premium practice; geometric sans is fatigued.** Typewolf's
   most-used list is led by Apercu, GT America, Futura, Founders Grotesk and Neue Haas Grotesk
   (all commercial) [T9], and BGR's August 2026 piece reports Apercu as the most popular web font
   in Typewolf's data [T8]. Made Good Designs describes "geometric sans-serif fatigue" and the
   "generic template feeling" of Montserrat and Poppins [T12]. Free neo-grotesques with
   character (Switzer, Schibsted Grotesk, Familjen Grotesk, Host Grotesk) carry this lane in the
   library.
7. **No Monotype 2026 report.** Monotype's latest trends report is Re:Vision (12 Feb 2025),
   which framed AI as mainstreaming type and covered kinetic type [T7]. No 2026 edition was found
   as of this writing. Fonts In Use's most-used list is still a classics list (Helvetica 1,542
   uses, Futura 1,248, Univers 663) [T10].

## Overused and AI-default faces

Google Fonts ranks are from [T1] (popularity: 1 = most used; trending: 1 = fastest growth).

| Face | Popularity | Trending | Evidence | Verdict |
|---|---|---|---|---|
| Inter | 5 | 1052 | Anthropic: Claude "will almost always conform to Inter fonts" without direction [T4]; called "the safest possible answer" [T14]; 414 billion requests in the 12 months to May 2025, +57% [T15]; house saturated list | confirmed |
| Roboto | 2 | 1426 | Anthropic "Never use" list [T4]; house saturated | confirmed |
| Open Sans, Lato | 3, 9 | 1350, 877 | Anthropic "Never use" list [T4]; house saturated | confirmed (add) |
| Montserrat | 6 | 1095 | house saturated; "generic template feeling" [T12] | confirmed |
| Poppins | 8 | 1328 | house saturated; [T12] | confirmed |
| DM Sans | 21 | 796 | impeccable reject list | confirmed |
| Playfair Display | 22 | 641 | Anthropic's own "editorial" suggestion in 2025 [T4]; impeccable reject list | confirmed |
| Space Grotesk | 58 | 667 | Anthropic: Claude will "still tend to converge on common choices (Space Grotesk, for example)" [T4]; impeccable | confirmed |
| Instrument Serif | 67 | 315 | impeccable; still climbing; on 2026 "best new" lists [T11][T12] | confirmed |
| Fraunces | 71 | 294 | impeccable ("warm is not Fraunces"); still climbing; on 2026 lists [T11][T12] | confirmed |
| Geist | 94 | 518 | default in `create-next-app` via `next/font` (house atlas S8); self-hosted copies are invisible to Google's counts, so the rank understates it | confirmed; rank understates reach |
| Manrope, Outfit, Plus Jakarta Sans | 29, 32, 33 | 611, 800, 692 | house saturated / impeccable | add |
| Figtree | 37 | 460 | not on house lists; now a top-40 face and still climbing | add to watch |
| Lora, Cormorant Garamond | 39, 59 | 939, 356 | impeccable | add |
| JetBrains Mono, IBM Plex Mono | 42, 66 | 402, 331 | Anthropic's "code aesthetic" picks [T4]; fine for code, a costume as labels (rule 4) | watch / Plex rejected |
| Bricolage Grotesque | 56 | 423 | Anthropic's "distinctive" pick [T4]; house saturated; top of 2026 new-font lists [T11] | add |
| Bebas Neue + Oswald | 41, 18 | 744, 1720 | the default condensed pair (house) | add |
| Google Sans | 4 | 1200 | Google's brand face, released Dec 2025 | avoid: reads as Google |

**Second-order watch list** (not banned; write a voice reason when used): Hanken Grotesk (140),
Funnel Display and Funnel Sans (503, 336; trending 364, 167), Onest (172), Sora (92), Urbanist
(103). They are the faces 2026 listicles now recommend as alternatives to the list above [T11].
The library uses Hanken twice and Funnel once, with that note. Reflex-reject and saturated faces
appear in the JSON only inside `notes` ("if you must ...") and `avoid_with`, never as an entry.

Anthropic's current frontend skill also names the type habits that mark a generated page:
accenting a single word in a headline, all caps for labels, labels above content, and "a
monospace face for small data labels" [T5]. These are rules 2, 3 and 4 in the unslop set.

## The pairing library

67 pairings: 30 steady, 24 rising, 13 classic. Sources: Google Fonts 65 families, Fontshare 16,
Fontsource 3. Ten are one-family systems and seven include a mono. Every `css_import` URL returned
HTTP 200 on 2026-11-16 and contained an `@font-face` for each requested family; Fontshare was
also checked for one face per requested weight (`"verified": true`). The JSON adds weights, axes,
licenses, fallback stacks, aesthetics and notes.

Vertical vocabulary used in `best_for_verticals` (a controlled list for the gallery; map it to
the final 16 verticals): restaurant, cafe-bakery, bar-brewery-winery, food-products,
hotel-travel, real-estate, architecture-interiors, law-legal, finance-accounting, consulting,
fintech, health-clinic, wellness-spa-beauty, fitness-sports, saas-software, developer-tools,
ai-product, ecommerce-fashion, ecommerce-home-goods, agency-studio, portfolio-photography,
publishing-media, nonprofit-civic, education, events-weddings, music-arts-culture,
trades-construction, automotive-mobility, outdoor-gear, kids-family, pets, games.
`best_for_aesthetics` uses the exact entry names from
`core-design/unslop/references/library/aesthetics.md`.

<!-- LIBRARY_TABLES -->

## Sources

- [T1] Google Fonts family metadata (popularity, trending, date added, axes, designers for 1,961 families), https://fonts.google.com/metadata/fonts, retrieved 2026-11-16. Licenses checked against the folder layout of https://github.com/google/fonts (ofl/, apache/, ufl/) the same day.
- [T2] Fontshare API, https://api.fontshare.com/v2/fonts, retrieved 2026-11-16 (100 families: 64 under the ITF FFL, 36 under the OFL; view counts).
- [T3] Indian Type Foundry, ITF Free Font License (FFL) version 2.0, 17 Aug 2026, `License/FFL.txt` inside the Fontshare download (https://api.fontshare.com/v2/fonts/download/switzer), retrieved 2026-11-16.
- [T4] Anthropic Applied AI team, "Improving frontend design through Skills", Claude blog, 12 Nov 2025. https://claude.com/blog/improving-frontend-design-through-skills
- [T5] Anthropic, `frontend-design` skill, SKILL.md, main branch, read 2026-11-16. https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md
- [T6] Creative Bloq, "Breaking rules and bringing joy: top typography trends for 2026", 28 Dec 2025. https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026 (the full page would not load; quotes were verified through search excerpts)
- [T7] Monotype, Type Trends: Re:Vision (2025), released 12 Feb 2025. https://monotype.com/type-trends ; coverage: Creative Bloq, "AI will help mainstream type, says Monotype's Typography Trends report". https://www.creativebloq.com/design/fonts-typography/ai-will-help-mainstream-type-says-monotypes-typography-trends-report
- [T8] BGR, "Not Futura, Not Times New Roman: This Is 2026's Most Popular Font On The Web", 22 Aug 2026 (Typewolf data). https://bgr.com/2238361/most-popular-web-font-2026/
- [T9] Typewolf, home page and "The Most Popular Fonts on Typewolf" list, read 2026-11-16. https://www.typewolf.com/
- [T10] Fonts In Use, home page (most-used typefaces by documented uses), read 2026-11-16. https://fontsinuse.com/
- [T11] Made Good Designs, "Best New Google Fonts of 2026", 21 May 2026 (vendor blog). https://madegooddesigns.com/best-new-google-fonts-2026/
- [T12] Made Good Designs, "Trending Fonts in 2026: What Designers Are Using Right Now", 19 Mar 2026 (editorial observation, no data). https://madegooddesigns.com/trending-fonts/
- [T13] TBH Creative, "New Google Fonts typefaces 2025", 11 Dec 2025. https://www.tbhcreative.com/blog/new-google-fonts-typefaces-2025/
- [T14] 925studios, "AI Slop Fonts and Gradients: The Tells That Give Away AI Design", page dated 14 Jun 2026 (agency blog). https://www.925studios.co/blog/ai-slop-design-tells
- [T15] AI Smells, "Geometric Sans Monoculture" (undated; usage figure attributed to Wikipedia). https://aismells.pages.dev/geometric-sans-monoculture.html
- [T16] Wikipedia, "Google Fonts" (March 2026 snapshot: 1,926 families, 543 variable). https://en.wikipedia.org/wiki/Google_Fonts
- [T17] Vercel, `create-next-app` template layout importing Geist and Geist_Mono (house atlas source S8). https://raw.githubusercontent.com/vercel/next.js/canary/packages/create-next-app/templates/app-tw/ts/app/layout.tsx
- [T18] MCKL, "Redaction: a multiplicity of typographic, legal, and human histories" (essay). https://www.mckltype.com/essays/Redaction-essay
- [T19] Fontsource API, non-Google open-source families with licenses, https://api.fontsource.org/v1/fonts?type=other, retrieved 2026-11-16. CSS served from https://cdn.jsdelivr.net/npm/@fontsource/
- House files: `core-design/unslop/references/library/typography.md`, `core-design/unslop/references/ai-slop-atlas.md`, `core-design/unslop/references/unslop-rules.md` (rules 2, 3, 4, 16, 18, 20), `core-design/impeccable/reference/brand.md`, `templates/website-theme-gallery/.unslop/template-contract.md`.
