# 04. Design trends 2026 (research R4)

Research division, R4 (design trends). Written 16 November 2026 for the website theme gallery. Read it with `core-design/unslop/references/library/aesthetics.md` (the house catalog and its saturation ratings), `core-design/unslop/references/ai-slop-atlas.md` and `core-design/unslop/references/unslop-rules.md` (the 20 rules). A trend in this file is evidence of what the market is doing, never a default: the 20 rules override every move below, and saturation follows aesthetics.md wherever a trend overlaps an entry.

## Contents

1. Method and evidence codes
2. Forces behind 2026
3. CSS capability snapshot (November 2026)
4. Trend catalog (T01-T29)
5. Style-template recommendation (S01-S15)
6. Why this list
7. Sources

## 1. Method and evidence codes

Sources: Awwwards listing pages (Sites of the Year, Sites of the Month, one site page), Webflow, Muzli, Creative Bloq (two features), Bubble, Digidop (an agency report built on Awwwards winners and tool releases), Tilda Education (with an Awwwards juror among its contributors), Figma's Config 2026 recap and Fast Company's summary of the iF Design Trend Report. For CSS: web.dev, WebKit, MDN and Smashing Magazine. Agency and vendor posts sell services or tools, so they count as directional; a trend is listed only when two or more independent sources name it, or when an award list shows it.

Evidence codes on every example:

- **[V]** page content read this session (text and metadata; the fetch tools return text, so this is not a visual inspection).
- **[C]** cited as an example by the named source; not opened this session.
- **[L]** Awwwards listing only (title, studio, award month); visuals not inspected.
- **[R]** a real reference already in aesthetics.md.

Gaps: the Awwwards detail pages for the 2026 Sites of the Month could not be opened (a usage limit hit mid-session), so those sites appear only as [L] evidence of what juries reward. Fast Company returned 403 and is cited from its search snippet. Pantone and WGSN, several web.dev monthly roundups, caniuse and MDN figures come from search results and are marked (snippet) in Sources. Rows marked "not re-verified" in section 3 are standing platform facts not rechecked this session.

## 2. Forces behind 2026

1. **The reaction to AI sameness is the meta-trend.** Every general source frames the year around it: Webflow ("push back against algorithmic sameness") [W5], Creative Bloq's "Anti-AI Crafting" (Landor) and "deliberate friction" (Frere-Jones Type) [W7][W8], Bubble's fading list (generic AI imagery, scroll-jacking) [W9], Muzli's "Goodbye beige, hello bold" [W6], and the iF Design Trend Report as summarized by Fast Company ("resist AI's tendency toward sameness", "adding the right kind of friction back in") [W12]. That is the unslop thesis restated by the market. The risk is that the popular escapes (grain, serif revival, acid accents, dot grids) are already becoming the next uniform (atlas, "Second-order slop").
2. **Motion became cheap.** GSAP went free in April 2025 and Webflow rebuilt its interactions on it [W4]; Figma shipped a motion timeline with CSS export at Config 2026 (24 June 2026) [W10]; CSS scroll-driven animations reached Baseline in October 2026 [C1]. Expect motion everywhere, which makes rule 20 the most tested rule of the year.
3. **Code and shaders are design material.** Config 2026 added code layers ("Code is material, just like images, vectors and design layers") and shader fills and effects [W10]; Muzli names no-code WebGL builders [W6]; Digidop tracks "light, materials and shaders" and advises one light or material effect per page [W4].
4. **Machines and the law read the page.** Machine experience (MX) design, structuring pages so AI agents and answer engines read them correctly, appears in Muzli and Bubble [W6][W9]. The European Accessibility Act applies to certain services from 28 June 2025 [W4]. Semantic structure and accessibility move from hygiene to strategy.
5. **Award sites and everyday sites are diverging.** Awwwards' 2025 Site of the Year (Lando Norris, by OFF+BRAND.) and its Developer Site of the Year (Messenger, by abeto) are WebGL-heavy [W1][W4], and the 2026 Sites of the Month include several from studios known for real-time 3D work (Active Theory, Lusion, Immersive Garden, Bruno Simon) [W2]. The everyday reports push the other way: brevity, overview-first structure, clear B2B pages and accessibility [W4][W5][W9]. Framer's State of Sites '26 survey of over 1,900 professionals sums up the everyday side: launching a site has never been easier, running one has never been harder [W17]. A reusable template gallery belongs to the everyday world and borrows single moves from the award world.

## 3. CSS capability snapshot (November 2026)

| Capability | Status | Source | Gallery stance |
|---|---|---|---|
| Scroll-driven animations (`animation-timeline: scroll()` / `view()`) | Baseline Newly available, Oct 2026 (Firefox 159; Safari 26; Chrome 115) | [C1] | Use for progress and one narrative moment; never a fade on every section (rule 20) |
| View transitions, same-document | Baseline Newly available, Oct 2025 (Firefox 144) | [C4] | Use for in-page state changes |
| View transitions, cross-document (`@view-transition { navigation: auto }`) | Chromium and Safari; Firefox partial; Interop 2026 focus area | [C4][C2] | Progressive enhancement for gallery navigation |
| Anchor positioning | Baseline Newly available, Jan 2026 (Firefox 147) | [C3] | Use for tooltips, menus and footnotes, with a simple fallback |
| Container size queries | Baseline, widely available (not re-verified) | general | Use for every card and tile |
| Container style queries | Interop 2026 focus area | [C2] | Progressive only |
| `@starting-style`, `transition-behavior: allow-discrete` | Baseline 2024 (not re-verified) | general | Use for popover and dialog entry |
| `text-wrap: balance` | Baseline 2024 (not re-verified) | general | Required on headings (rule 16) |
| `text-wrap: pretty` | Chrome 117 and Safari 26; Firefox missing | [C9] | Use on prose; the fallback is harmless |
| `text-box: trim-both cap alphabetic` | Baseline Newly available, Aug 2026 (Firefox 154) | [C5] | Use for optical alignment of display type and button labels (rule 17) |
| `oklch()` and relative color `oklch(from ...)` | oklch widely available; relative color Baseline Sep 2024, widely available from Mar 2027 | [C7] | The token engine for every template (rule 5) |
| `contrast-color()` | Baseline Newly available, Apr 2026 (Chrome 147, Firefox 146, Safari 26) | [C6] | On-accent text with an `@supports` fallback; still run contrast.mjs |
| `shape()` | Interop 2026 focus area | [C2] | Organic clips inside images only |
| `corner-shape` (squircle, scoop, notch, bevel, `superellipse()`) | Chrome and Edge 139+ only | [C8] | Progressive layer over `border-radius` |
| `display: grid-lanes` (masonry) | Safari 26.4 only by default; behind flags elsewhere | [C10] | Not in templates yet; grid fallback if tried |
| `sibling-index()` and `sibling-count()` | Chrome 138; limited availability | [C11] | Stagger only as an enhancement |
| `random()` | Chrome 156 | [C1] | Avoid in templates |
| `prefers-reduced-transparency` | Chromium only | [C12] | Never the only path to a solid surface |
| `backdrop-filter` with an SVG displacement filter (refraction) | Chromium only; Firefox and WebKit show blur only and `@supports` cannot tell | [W16] | One hero element at most |
| Variable fonts (`font-variation-settings`, `opsz`) | Universal | [W8] | Use; animated axes stop under reduced motion |

## 4. Trend catalog

Each entry gives what it is, examples with evidence codes, why now, saturation on the aesthetics.md scale (how often generators produce it unprompted), fits and avoid, build notes and rule risk.

### Group A. Answers to AI sameness

### T01 Human-made craft and real texture
- **What:** Visible making as the signal: hand-built sets, ink, stitching, clay, analogue photography and process documentation instead of flawless synthetic surfaces.
- **Examples:** https://ritualsforgood.somethingfamiliar.co.uk/ (AI-assisted woodcut illustration, cited by Wolff Olins) [C W7]; Graza's site, named by Bubble for "tactile realism" (not linked) [C W9]; Hatch Show Print as the craft reference [R].
- **Why now:** Landor names "Anti-AI Crafting": "When algorithms flood the world with flawless flatness, the marks of the maker become signal" (Creative Bloq, 23 Dec 2025) [W7]. Bubble lists tactile realism as established (30 Jul 2026) [W9].
- **Saturation:** low for the real thing (Craft heritage, Hand-drawn and Risograph zine are all low); high for its shortcut, page-wide grain (SLOP-S08).
- **Fits / avoid:** Makers, food, print, hospitality, studios with a physical process. Avoid in fintech, health and product UI, and for brands with nothing physical to show.
- **Build:** Texture lives in images: scanned paper or ink as an `<img>` or a figure background, `mix-blend-mode: multiply` for ink on light grounds, compressed AVIF or WebP. Never a fixed full-viewport noise layer (`body::after` with `feTurbulence`): it breaks rule 13 and costs paint on every scroll.
- **Rule risk:** 13 (grain over everything, fake distress), 6 (stock craft instead of the brand's own workshop), 9 (invented founding stories), 15 (texture under text).

### T02 Art-framed product
- **What:** Software shows its real interface against painting, illustrated landscape or classical art, so the product reads as crafted rather than generated.
- **Examples:** https://rootly.com/ (product UI on an impressionist-style landscape) [C W5]; https://www.pencil.dev/ (an ASCII-art classical figure) [C W5]; https://www.anthropic.com/ (illustration across the site) [C W5].
- **Why now:** Webflow trend 2, "Art converging with advanced UI", framed as countering the perception of software "vibe-coded in five minutes" (23 Dec 2025) [W5].
- **Saturation:** medium and rising: painted backdrops behind screenshots are becoming the AI-company look, and generated art reads as generic (Bubble lists generic AI imagery as fading) [W9].
- **Fits / avoid:** Products with a real, presentable UI and a brand that can commission art. Avoid generated art and art that hides the product.
- **Build:** Commission or license the art; `<picture>` with art-directed crops; the screenshot as a real image with one shadow logic; text on a solid panel, never directly on the painting.
- **Rule risk:** 6 (a div-built UI on a pretty backdrop is still SLOP-I02), 13 (art as wallpaper on every section), 15 (text over paint), SLOP-I03 (generated art).

### T03 Proprietary effects, shaders and light
- **What:** One ownable visual effect (a custom filter, signature animation, shader or material) used as a brand asset across touchpoints.
- **Examples:** https://springboards.ai/ (custom hero animation) [C W5]; https://huly.io/ and https://frame.io/ (light and material effects) [C W4].
- **Why now:** Webflow trend 1, "Proprietary effects and styles" [W5]; Figma's shader fills and effects (24 Jun 2026) [W10]; no-code WebGL tools such as Unicorn Studio [W6].
- **Saturation:** medium; the glow, orb and mesh variants are high (SLOP-V03, Gradient mesh).
- **Fits / avoid:** Audio, film, hardware, brands whose material is the message. Avoid as filler where content is missing.
- **Build:** One effect per page (Digidop's advice [W4] and ours). Canvas or WebGL with a static poster image and all content in the DOM; pause offscreen with IntersectionObserver; cap device pixel ratio; stop under `prefers-reduced-motion`.
- **Rule risk:** 13 (glow, blobs), 20 (endless loops), 15 (text on moving fields).

### T04 Radical brevity in copy
- **What:** Few, load-bearing words; video and product shots carry the rest.
- **Examples:** https://ruul.io/ and https://www.sandbar.com/ [C W5].
- **Why now:** When text is free to generate, editing signals care (Webflow trend 3) [W5].
- **Saturation:** low (generators over-write).
- **Fits / avoid:** Almost every brief. Avoid short but vague lines ("Build better"): brevity still has to name the thing.
- **Build:** Length budgets in content.md before layout; fewer words at larger sizes; `text-wrap: balance`; measure 60-75ch.
- **Rule risk:** 9 (short and swappable), 6 (few words demand the real product on screen).

### T05 Overview-first pages and machine-readable structure
- **What:** A TL;DR overview up front (a deck-like summary or one-screen scope), depth on demand, and semantic markup that people, assistive tech and AI agents read the same way.
- **Examples:** https://flabbergast.agency/ (a pitch-deck overview in the navigation) [C W5]; https://humblytics.com/ and https://www.intercom.com/ (clear B2B pages) [C W4].
- **Why now:** Webflow trend 4, "The TL;DR experience" [W5]; MX design in Muzli and Bubble [W6][W9]; the EAA from 28 Jun 2025 [W4].
- **Saturation:** low as a look.
- **Fits / avoid:** B2B, services, consultancies, institutions, documentation. Avoid hiding essentials inside accordions.
- **Build:** Landmarks, one `h1`, ordered heading levels, `<details>` for depth, an anchor table of contents with `scroll-margin-top`, JSON-LD, all text in the DOM (Digidop warns that text inside 3D scenes is invisible to search) [W4].
- **Rule risk:** 2 (a summary that repeats the headings), 19 (states); aligned with rules 9, 15 and 16.

### Group B. Typography

### T06 Type as the image
- **What:** Identity carried by letterforms: display type at poster scale doing the work an image would.
- **Examples:** https://www.habito.studio/ and https://www.purposetalent.xyz/ (typographic treatments) [C W5]; the Whitney Museum's typographic identity, https://whitney.org/about/new-identity [C W7].
- **Why now:** Dalziel & Pow: "typography is no longer supporting the design: it is the design" (Creative Bloq, 23 Dec 2025) [W7]; Webflow trend 6, "Dynamic text treatments" [W5].
- **Saturation:** medium; viewport-filling agency type with a marquee is SLOP-S05.
- **Fits / avoid:** Culture, events, fashion, studios, launches. Avoid in product UI, long reading, and with long headlines (a long headline is a size error, rule 16).
- **Build:** `clamp()` sized against the longest real headline at 390px; `text-wrap: balance`; `text-box: trim-both cap alphabetic` (Baseline Aug 2026) to align cap height with neighbours [C5]; `font-optical-sizing: auto`; overflow checked at every breakpoint.
- **Rule risk:** 16, 7 (type so large the CTA drops out of the first viewport), 3, 13 (rotated side text).

### T07 Kinetic and variable type
- **What:** Type that moves or flexes along weight and width axes in response to scroll, pointer or sound, as one moment.
- **Examples:** Locomotive's site, named by Bubble (not linked) [C W9]; Roboto Flex and its 12 axes, https://fonts.google.com/specimen/Roboto+Flex [C W8].
- **Why now:** Muzli, "Typography that breathes and moves" [W6]; Creative Bloq lists variable fonts again (28 Dec 2025) [W8]; Figma Motion [W10]; scroll timelines in every engine [C1].
- **Saturation:** medium (Kinetic type); a per-letter fade-up on every heading is SLOP-M01.
- **Fits / avoid:** Launches, events, music, performing arts, portfolios. Avoid in forms, dashboards and reading pages.
- **Build:** Register an axis (`@property --wght { syntax: '<number>'; inherits: true; initial-value: 400; }`) and drive `font-variation-settings: "wght" var(--wght)`; scroll-link with `animation-timeline: view(); animation-range: entry 0% cover 50%;`; the readable end state is the DOM default; `aria-label` on the parent when letters are split into spans; everything inside `@media (prefers-reduced-motion: no-preference)`.
- **Rule risk:** 20, 16 (unreadable mid-frames), 15.

### T08 Serif revival
- **What:** Classic and contemporary serifs, often high-contrast, back in headlines for warmth and authority.
- **Examples:** https://littlebird.ai/ (Meraki) and https://flamingoestate.com/ (Exposure VAR) [C W8].
- **Why now:** &Walsh: serifs return "not out of nostalgia, but out of necessity" against the uniform AI look (Creative Bloq, 28 Dec 2025) [W8]; Creative Bloq also cites Burberry's serif refresh [W7].
- **Saturation:** high on generated pages: cream ground plus editorial serif is SLOP-S01, Warm editorial minimal is rated high, and typography.md flags Fraunces, Instrument Serif, Playfair Display, Cormorant, Newsreader and others.
- **Fits / avoid:** Publishing, hospitality, heritage, food, culture. Avoid in product UI, and avoid the italic serif word inside a sans headline.
- **Build:** Choose from the Newsprint authority, Literary old-style or Couture didone voices and skip flagged faces; Didone never below about 20px; `font-variant-numeric: lining-nums tabular-nums` in tables; `text-wrap: pretty` on prose.
- **Rule risk:** 3, 15 (pale text on cream), SLOP-T01 (reflex face).

### T09 Mutant heritage and photo-lettering revival
- **What:** Revived 1960s-70s ITC and photo-lettering proportions (big x-heights, tight letterfit) and slightly off-kilter grotesques and serifs.
- **Examples:** Klim's Die Grotesk, https://klim.co.nz/fonts/die-grotesk/ [C W8]; Gold Front's Apex Wheels rebrand, https://www.goldfront.com/work/real-performance-apex [C W8].
- **Why now:** BUCK sees a break from "a decade of tech-driven blanding" and FutureBrand calls it "Mutant Heritage" (Creative Bloq, 28 Dec 2025) [W8].
- **Saturation:** low (Mid-century modern low, Retro 70s medium).
- **Fits / avoid:** Food and drink, retail, music, hospitality, local institutions. Avoid in precision, medical and finance.
- **Build:** Tight tracking only at display sizes (`letter-spacing: -0.02em`), kerning on, discretionary ligatures only where the face draws them; a sturdy grotesque for text.
- **Rule risk:** 13 (fake vintage badges), 9 (an invented "Est."), 16.

### T10 Deliberate friction and anti-design
- **What:** Noise, collisions, discordant color and broken compositions used on purpose so the work reads as authored.
- **Examples:** https://amelnik.com/ and https://www.nohero.studio/ (cyberbrutalism) [C W11]; https://t-ko.space/ [C W6].
- **Why now:** Frere-Jones Type: "Purposefully introducing friction and noise into the type and lettering choices one makes will be an effective way to signal an authentic perspective" [W8]; Tilda lists cyberbrutalism and anti-design, with an Awwwards juror contributing [W11].
- **Saturation:** low (Postmodern new wave low).
- **Fits / avoid:** Music, art schools, festivals, fashion drops. Avoid in commerce flows, services and anything people must complete.
- **Build:** Friction lives in the display layer; body text in one clean column; contrast checked on every overlap; `mix-blend-mode: difference` tested on each background it meets.
- **Rule risk:** 15, 16, 19 (focus states must survive the chaos), 13.

### Group C. Color

### T11 Full color systems
- **What:** An entire palette deployed across a site (backgrounds, illustration, motion) instead of neutrals plus one accent.
- **Examples:** https://www.tesoroxp.com/ and https://www.hurryupandhavefun.com/ [C W5]; https://www.experiencethebestyou.com/ [C W6].
- **Why now:** Webflow trend 5, "Explosion of color" [W5]; Muzli, "Goodbye beige, hello bold" [W6]; Creative Bloq, "Emotional colour" [W7].
- **Saturation:** low (Maximalist low).
- **Fits / avoid:** Festivals, kids, food, culture, consumer launches. Avoid in product UI, finance and health.
- **Build:** OKLCH ramps per hue on shared lightness steps; per-section custom properties (`--section-bg`, `--section-ink`); `color-mix()` for tints; one hue reserved for action and links across all sections.
- **Rule risk:** 11 is in direct tension: resolve it as "full palette on surfaces and illustration, one hue owns action and links". 15: check every pair.

### T12 Acid accent on near-black
- **What:** A near-black ground with one fluorescent accent (lime, volt, vermilion).
- **Examples:** https://landonorris.com/ (Awwwards palette #D2FF00 on #111112; Site of the Day 17 Nov 2025 and Site of the Year 2025) [V W3][V W1].
- **Why now:** Sport and tech energy, and the year's most visible award winner.
- **Saturation:** high: Anthropic's frontend skill lists "near-black with one acid-green or vermilion accent" among its default clusters (atlas SLOP-S07), and Dark SaaS precision is rated high.
- **Fits / avoid:** Motorsport, sport, nightlife, games, developer tools used in dim rooms, when the brand owns the color. Avoid as a "make it feel premium" default.
- **Build:** Remap dark tokens (bg L 0.13-0.20, ink L 0.92 or higher per color.md); the accent as a fill and for the one action; no glow; `color-scheme: dark`.
- **Rule risk:** 11 (needs a brand reason), 13 (glow), 15 (gray-on-black body), SLOP-C06 (theme by reflex).

### T13 Barely-there UI and soft whites
- **What:** One typeface, thin low-opacity borders, lots of white. Pantone's 2026 color is a white, Cloud Dancer.
- **Examples:** Linear's homepage, named by Bubble [C W9]; PANTONE 11-4201 Cloud Dancer, announced 4 Dec 2025 as the first white in the program [C W13].
- **Why now:** Calm as a counterweight to overstimulation (Pantone's framing) [W13]; Bubble lists barely-there UI as emerging [W9].
- **Saturation:** high (Warm editorial minimal and Soft premium SaaS; SLOP-C03).
- **Fits / avoid:** Tools whose product is text or interface, calm services with strong real content. Avoid when the page has little to show, and never with pale text.
- **Build:** `--border` at 3:1 for controls and decorative dividers mixed toward the background; ink at 7:1; hierarchy from size and the spacing scale.
- **Rule risk:** 15, 7 (nothing leads), 6 (an empty page).

### T14 Earthy, nature-inspired palettes and organic form
- **What:** Clay, sand, moss and stone palettes with soft edges and organic shapes.
- **Examples:** Seed's website, named by Bubble [C W9]; CBX on calming earthy tones, via Creative Bloq [C W7].
- **Why now:** Bubble lists nature-inspired design as emerging [W9]; WGSN and Coloro picked Transformative Teal for 2026 [W13].
- **Saturation:** medium (Organic natural); green for eco and sage for wellness are SLOP-C05.
- **Fits / avoid:** Wellness, food, outdoor, gardens, skincare. Avoid in precision tech and nightlife.
- **Build:** Organic shapes stay inside images via `clip-path` (`shape()` is an Interop 2026 area) or SVG masks; earth neutrals tinted toward the accent; photographs carry the nature.
- **Rule risk:** 13 (blobs behind text), 12 (leaf bullets), 15 (sage text on cream).

### T15 Computed color: OKLCH, relative color and contrast-color()
- **What:** Palettes generated in OKLCH and derived with relative color syntax; text-on-color chosen by the browser.
- **Examples:** Smashing Magazine, "Algorithmic Theming Engines: Building Self-Correcting Color Systems With contrast-color()" (May 2026) [C C6]; web.dev, "Color themes with Baseline CSS features" [C C7].
- **Why now:** `contrast-color()` reached Baseline in April 2026 [C6]; relative color has been Baseline since September 2024 [C7].
- **Saturation:** low (an invisible technique).
- **Fits / avoid:** Every template; this is the gallery's token engine. Do not trust `contrast-color()` with mid-lightness brand colors: it returns black or white, and neither may reach 4.5:1 on a mid tone, so compute and check.
- **Build:** `--accent: oklch(0.58 0.16 32); --accent-hover: oklch(from var(--accent) calc(l - 0.06) c h); --on-accent: #fff;` then `@supports (color: contrast-color(red)) { :root { --on-accent: contrast-color(var(--accent)); } }`; `light-dark()` for paired themes; resolve tokens to hex for contrast.mjs (color.md).
- **Rule risk:** aligned with rules 5, 11 and 15, provided the checks still run.

### Group D. Layout and navigation

### T16 Bento grids
- **What:** Unequal tiles in a grid, sized by importance.
- **Examples:** Ghia's review section, named by Bubble [C W9]; Apple's feature-recap grids [R].
- **Why now:** Still listed as established in 2026 [W9]; CSS grid plus container queries make it trivial to build.
- **Saturation:** high (Bento product; SLOP-L04 and SLOP-S06).
- **Fits / avoid:** Summarizing many real features of one product, dashboards, portfolios where every tile holds a real asset. Avoid tiles of icon plus three words, and equal tiles.
- **Build:** `grid-template-areas` per breakpoint; `container-type: inline-size` on tiles so their content adapts; one tile radius with inner = outer minus padding.
- **Rule risk:** 7, 8, 14.

### T17 Anti-grid, raw and cyberbrutalist layouts
- **What:** Scattered compositions, broken grids, visible borders, zero radius, system or raw type; glitch, pixel and code-like text in the cyberbrutalist branch.
- **Examples:** https://t-ko.space/ [C W6]; https://christofernolan.tilda.ws/ and https://www.nohero.studio/ [C W11].
- **Why now:** Muzli, "The Return of Retro and Brutalism" [W6]; Bubble, "anti-grid brutalism" [W9]; Tilda, "cyberbrutalism" [W11].
- **Saturation:** medium (Brutalist web, Neo-brutalism).
- **Fits / avoid:** Artists, studios, music, indie commerce, manifestos. Avoid in commerce flows and reassurance-heavy services.
- **Build:** Explicit grid placement for the scatter while DOM order stays the reading order (WCAG 1.3.2 and 2.4.3); thick `outline` focus rings; system font stacks are legitimate here.
- **Rule risk:** 4 (Bubble describes the look with monospace type; that is the costume), 13, 15, 19.

### T18 Editorial spreads on the web
- **What:** Magazine logic online: layouts that change per story, decks and captions as real hierarchy, photography at its true crops.
- **Examples:** Bloomberg Businessweek and The New York Times Magazine [R]; The Renaissance Edition by Shopify Design, Site of the Month Feb 2026, https://www.shopify.com/editions/winter2026 [L W2].
- **Why now:** The serif and type-as-design trends [W7][W8]; a Framer-focused blog says the strongest 2026 sites "lean toward editorial typography, generous spacing, restrained motion" (snippet) [W19].
- **Saturation:** medium (Editorial magazine); its cream variant is high.
- **Fits / avoid:** Publishers, annual reports, cultural institutions, brands with stories and photographs. Avoid in tools, and when there are no stories.
- **Build:** Named grid lines (`[full-start] ... [content-start] ...`) and `subgrid` so captions align to image columns; `column-count` only for short text; container queries for spreads; `text-wrap: pretty`.
- **Rule risk:** 2 (an eyebrow on each story), 3, 4 (mono kickers), 13 (hairlines everywhere), 6 (it needs photography).

### T19 Infinite canvas, dot grids and nodes
- **What:** The blank canvas, dot grids, node lines and open space as a metaphor for possibility.
- **Examples:** https://www.flim.ai/ (film stills across a grid) [C W5].
- **Why now:** Webflow trend 8, used mostly by creative and generative tools [W5].
- **Saturation:** high as background chrome (dot grids are named in SLOP-V05); low when the canvas is the product.
- **Fits / avoid:** Whiteboards, node editors, design and generative tools that really are canvases. Avoid on everything else.
- **Build:** If the product is a canvas, show the real canvas (live or as a screenshot); a dot pattern via `radial-gradient` only inside the product frame.
- **Rule risk:** 13 (decorative grids), 6.

### T20 Guided scrolling and progress wayfinding
- **What:** Progress indicators and step markers that show where the reader is and how much remains.
- **Examples:** https://dash.dropbox.com/mclarenf1 (a speedometer that tracks scroll speed) [C W5]; https://www.emons.de/ (numbered steps that advance with scroll) [C W5].
- **Why now:** Webflow trend 7, citing HubSpot's shift from "scaling traffic" to "scaling attention" [W5]; scroll timelines Baseline in Oct 2026 [C1].
- **Saturation:** medium.
- **Fits / avoid:** Long guides, case studies, processes with real steps, long menus. Avoid on short pages and with invented step numbers.
- **Build:** A reading bar with `transform: scaleX()` on `animation-timeline: scroll(root)`; a sticky table of contents whose active item is set by IntersectionObserver (portable) or `scroll-state()` queries (Chromium) [C13]; under reduced motion keep the indicator, drop the easing.
- **Rule risk:** 13 (a "scroll down" cue is ornament; a progress bar is feedback), 20, SLOP-L07 (fake numbering).

### T21 Scrollytelling and scroll-linked narrative
- **What:** A narrative revealed in step with scroll: pinned stages, image sequences, data that builds.
- **Examples:** Recess's landing page and Apple's product pages, named by Bubble [C W9]; https://landonorris.com/ (GSAP and WebGL) [V W3].
- **Why now:** Scroll timelines in every engine [C1]; GSAP free [W4]; Bubble marks scroll-jacking as fading while scrollytelling stays [W9].
- **Saturation:** medium for real narrative; high for the generic version, one fade-up on every section (SLOP-M01).
- **Fits / avoid:** Product launches, explainers, annual reports, case studies. Avoid on pages people scan for one fact (hours, prices, addresses).
- **Build:** Native scroll only (no wheel hijacking); `position: sticky` stages; `animation-timeline: view()` with `animation-range`, on transform and opacity; content visible by default, with animation added under `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`.
- **Rule risk:** 20, SLOP-M05 (blank sections before the trigger), 15.

### T22 View transitions and app-like navigation
- **What:** Shared-element morphs and cross-fades between states and pages, so a multi-page site feels continuous.
- **Examples:** Chrome's cross-document guide documents the technique [C C4]; no example site verified this session.
- **Why now:** Same-document transitions Baseline in Oct 2025 [C4]; cross-document transitions are an Interop 2026 focus area [C2].
- **Saturation:** low.
- **Fits / avoid:** Catalogs and galleries (including this gallery: thumbnail to template page), menus, product detail. Avoid long or decorative page transitions.
- **Build:** `@view-transition { navigation: auto; }` on both pages; `view-transition-name` on the shared image; `::view-transition-group(*) { animation-duration: 220ms; }`; under reduced motion set `animation: none` on `::view-transition-group(*)`, `::view-transition-old(*)` and `::view-transition-new(*)`.
- **Rule risk:** 20 (the morph must explain where something went; keep it short and ease-out).

### Group E. Depth, material and 3D

### T23 Immersive WebGL worlds
- **What:** The site as a real-time 3D place, game or configurator.
- **Examples:** https://messenger.abeto.co/ (a browser game on a tiny planet; 2025 annual winner, Developer Site of the Year per Digidop) [C W4][L W1]; https://bruno-simon.com/ (Site of the Month Jan 2026) [L W2][R]; https://landonorris.com/ [V W3].
- **Why now:** The 2025 annual winners and several 2026 Sites of the Month [W1][W2]; Three.js and no-code WebGL tools [W6].
- **Saturation:** medium (Immersive 3D).
- **Fits / avoid:** Games, launches, hardware, portfolios, museums. Avoid for reading-first content, low-end devices and reusable static templates (assets and performance budget).
- **Build:** Three.js through an import map; a static poster and the full HTML content as the default; initialize on interaction or idle; cap DPR; stop camera moves under reduced motion; all text in the DOM.
- **Rule risk:** 6 (abstract blobs and knots), 19 (loading states for heavy assets), 20, 13.

### T24 Tactile 3D objects and volumetrics
- **What:** Single 3D objects or volumetric type that tilt, react and feel touchable, without turning the whole site into a scene.
- **Examples:** https://shopify.supply/ [C W6]; https://alphazet.typeforward.com/ [C W11]; https://thetinypod.com/ [C W4].
- **Why now:** Muzli, "Responsive 3D that actually feels alive" [W6]; Tilda, "volumetrics" and "textures and forms" [W11].
- **Saturation:** medium (Claymorphism medium); abstract glossy shapes are SLOP-I03.
- **Fits / avoid:** Physical products, type foundries, toys, merchandise. Avoid abstract 3D standing in for a product that is not physical.
- **Build:** Real product renders or photographs; a CSS `perspective` plus `rotateX`/`rotateY` tilt only inside `@media (hover: hover) and (pointer: fine)` with reduced motion off; no custom cursors.
- **Rule risk:** 6, 13, SLOP-M06 (hover theatre).

### T25 Liquid Glass and refractive materials
- **What:** Translucent, refracting glass layers in the manner of Apple's Liquid Glass (announced 9 Jun 2025).
- **Examples:** No production website verified this session. Technique write-ups by LogRocket and kube.io (CSS plus SVG displacement) [C W16]; Digidop expects the material to influence tech and SaaS pages [W4]; Apple's OS release [R].
- **Why now:** Apple's OS-wide adoption; accessibility critics call it a legibility regression (UX Collective, 2025) [W15].
- **Saturation:** high (Glassmorphism).
- **Fits / avoid:** One control layer over real moving or photographic content (maps, media, photography). Avoid on text-heavy pages, data tables and plain or gradient grounds.
- **Build:** `backdrop-filter: blur(16px) saturate(140%)` on a surface at 0.7-0.85 opacity wherever text sits; a solid surface in `@supports not (backdrop-filter: blur(1px))`; a solid variant under `prefers-reduced-transparency: reduce`, which only Chromium honors, so the default must already pass contrast; SVG displacement refraction is Chromium-only and invisible to `@supports`, so treat it as decoration on one hero element; concentric radii, with `corner-shape: squircle` as a Chromium-only layer [C8].
- **Rule risk:** 13, 15 (contrast on the worst frame), 14, SLOP-V04.

### T26 Dither, ASCII and pixel textures
- **What:** 1-bit dithering, ASCII renderings and pixel art as texture and character, often shader-driven.
- **Examples:** https://www.pencil.dev/ (ASCII classical figure) [C W5]; Codrops' "Efecto" tutorial on real-time ASCII and dithering shaders (4 Jan 2026) [C W14]; Low-tech Magazine's dithered images [R].
- **Why now:** Texture against the smooth AI look; Codrops tutorials and Framer marketplace dithering components make it easy [W14]; Tilda's cyberbrutalism names pixel and ASCII [W11].
- **Saturation:** low in generated output (Dithered low-tech, Pixel and Retro computing are all low), but rising fast in award work and template marketplaces; re-rate in 2027.
- **Fits / avoid:** Independent media, music, games, low-bandwidth and sustainability-minded publishers. Avoid in commerce that needs accurate product color, and in luxury.
- **Build:** Dither at build time (ordered Bayer or error diffusion) into small PNGs; `image-rendering: pixelated` at integer scales; ASCII art as real text in `<pre aria-hidden="true">` with a described alternative; never fake dither with CSS gradients.
- **Rule risk:** 13 (a dither filter over UI and text), 4 (ASCII captions as a mono costume), 15, 6.

### T27 Retro interface nostalgia
- **What:** 1990s operating-system chrome, Y2K chrome and translucency, Frutiger Aero gloss.
- **Examples:** Poolsuite FM [R]; https://t-ko.space/ [C W6].
- **Why now:** Muzli and the Wix 2026 report (via Studio Untitled and KIMP) both predict a retro return [W6][W18].
- **Saturation:** low to medium (Retro computing low, Y2K medium, Frutiger Aero low).
- **Fits / avoid:** Music, indie software, youth fashion, games, personal sites. Avoid in trust-first categories.
- **Build:** Chrome that works (`<dialog>` windows that close and drag); bitmap faces only for chrome, at integer sizes; a modern text face for reading.
- **Rule risk:** 13 (fake traffic-light dots), 12, 15.

### Group F. Character and feedback

### T28 Brand characters and mascots
- **What:** Characters users meet inside the product and the campaign, increasingly as the face of an AI agent.
- **Examples:** BUCK's character for Notion AI, https://buck.co/work/notion-ai [C W7]; Universal Favourite's mascot for Butter's Baby [C W7].
- **Why now:** BUCK: agentic AI needs "a familiar face and personality" (Creative Bloq, 23 Dec 2025) [W7].
- **Saturation:** low (Playful kids); sparkle-and-orb AI mascots belong to the high AI-native cluster.
- **Fits / avoid:** Kids, learning, consumer apps, food brands. Avoid in serious services.
- **Build:** One illustrator, one cast; SVG or Lottie animated on state change and still under reduced motion.
- **Rule risk:** 12 (characters are illustration, not icons), 20 (idle loops), 1.

### T29 Micro-interactions that report state
- **What:** Small, fast responses to input: presses, toggles, added-to-cart, validation.
- **Examples:** https://21st.dev/ and https://reactbits.dev/ (component libraries) [C W6]; Wix expects micro-interactions to become standard (snippet) [W18].
- **Why now:** Muzli, "Micro-animations are growing up" [W6]; platform primitives (popover, anchor positioning, `@starting-style`) remove the JavaScript cost.
- **Saturation:** medium; hover theatre (SLOP-M06) is common.
- **Fits / avoid:** Everywhere there is input. Avoid motion that reports nothing.
- **Build:** Transform and opacity at 120-250ms ease-out; `@starting-style` plus `transition-behavior: allow-discrete` for popover and dialog entry; anchor positioning for tooltips and menus [C3]; `:has()` for parent state; `interpolate-size: allow-keywords` (Chromium) as an enhancement for height auto.
- **Rule risk:** aligned with rule 20 when it reports something; SLOP-M03 (bounce), SLOP-M06.

**Tracked, not carried into templates:** sound and multisensory identity (Muzli cites https://brand.ledger.com/ [C W6]; Creative Bloq's "multisensory identities" [W7]), because autoplay audio fails users and no template needs it; gesture and face-driven interfaces (Muzli, "The Human Layer" [W6]), because they need hardware access a static template should not request.

## 5. Style-template recommendation

Fifteen style templates. Each demonstrates one principle, teaches at least one of the 20 rules, and carries named 2026 trends from section 4. Per template: the aesthetics.md entries (primary first, lender second), the principle, a one-line signature move, a "will not" list, a sample subject (fictional), the type class (a typography.md voice) and the palette strategy (color.md strategy plus recipes to sample and re-hue, never to paste).

### S01 Swiss grid
- **Entries:** Swiss International (medium); lender Transit wayfinding (low) for signage-scale labels.
- **Principle:** A real modular grid; hierarchy from size and weight only.
- **Signature move:** Every element, images and captions included, sits on shared column edges and baselines, with three or four type sizes in large jumps.
- **Will not:** crosshair or corner marks, faux plate numbers, a red square by reflex, a 12-column grid nothing aligns to, mono labels (rules 13, 11, 17, 4).
- **Sample subject:** Ostrand Hall, a 1,400-seat concert hall publishing its 2027 season (dates, programmes, tickets).
- **Type class:** Clinical neutral: one neo-grotesque family (the Switzer or Hanken Grotesk class; Inter only with a written reason).
- **Palette:** Restrained: neutral plus one accent from the hall's identity; sample Calm clinical: Corbusier ciel or Braun white.
- **Carries:** T04, T05, T20.
- **Teaches:** rule 17 (align by eye on a real grid), rule 7.

### S02 Editorial magazine
- **Entries:** Editorial magazine (medium); lender Newspaper (low) for captions and credits.
- **Principle:** The layout changes per story; photography and decks carry the hierarchy.
- **Signature move:** Each story opens as its own spread, with a different column structure, crop and pull-quote scale.
- **Will not:** cream ground with a terracotta accent, an italic serif word in a headline, a tracked mono kicker on each section, a hairline rule under every block, thick left-border pull quotes (SLOP-S01; rules 3, 2, 4, 13).
- **Sample subject:** Breakwater Quarterly, a magazine about working coastal towns (cover story, three features, subscription).
- **Type class:** Newsprint authority text serif, paired on the structure axis with a display grotesque that has character (Industrial grotesque class).
- **Palette:** Restrained: white paper (not cream), ink, one accent, color from the photography; sample High-contrast editorial: Economist red or FT salmon, re-hued.
- **Carries:** T08 (without the cream costume), T18, T06.
- **Teaches:** rule 7 (scale varied by importance per story), rule 16, rule 6 (real photography).

### S03 Neo-brutalist
- **Entries:** Neo-brutalism (medium); lender Brutalist web (medium) for honest system details.
- **Principle:** Affordance made literal: what you can press has the border and the shadow, and nothing else does.
- **Signature move:** A hard offset shadow reserved for interactive elements; pressing moves the element into its shadow (translate by the offset, about 120ms).
- **Will not:** borders and shadows on every container, five brights, Space Grotesk plus Space Mono, rotated stickers, mono labels (rules 7, 11, 4, 13).
- **Sample subject:** Freewheel, a member-run bike repair co-op (workshop bookings, parts swap, volunteer rota).
- **Type class:** Raw default: a heavy grotesque display with a plain or system text face.
- **Palette:** Committed: one flat bright taken from the co-op's paint, on a light ground with black ink; sample Loud youthful: Brat lime (used on a light ground) or Retro print: Penguin bands.
- **Carries:** T17, T29.
- **Teaches:** rule 10 (CTA emphasis through form), rule 7, rule 19 (focus and pressed states).

### S04 Warm minimal, re-engineered
- **Entries:** Japanese minimal (medium) and Scandinavian (medium) as the base; Warm editorial minimal (high) named as the trap.
- **Principle:** Emptiness as a vessel for real objects, not an empty page.
- **Signature move:** One object per viewport on generous ground, photographed in daylight at its true proportions, with its specifications in plain humanist type beside it.
- **Will not:** cream plus display serif plus mono eyebrow, pale gray body text, blob shapes, decorative Japanese characters, a page without product (SLOP-S01; rules 15, 13, 2, 6).
- **Sample subject:** Oda Ceramics, a two-person stoneware studio selling tableware in small batches (collection, made to order, studio visits).
- **Type class:** Warm humanist: one family at modest sizes.
- **Palette:** Restrained: a tonal ladder tinted toward one muted glaze hue on a warm white or pale stone (not beige); sample Earthy: Morandi dust.
- **Carries:** T04, T13 (with real contrast), T01 (material photography).
- **Teaches:** rule 8 (group with spacing), rule 15. Two moves change from the saturated entry, as aesthetics.md requires: a humanist sans replaces the display serif and mono pair, and product photography leads instead of text.

### S05 Dark luxury
- **Entries:** Luxury fashion (medium) and Cinematic (medium); lender Art Deco (low) for one stepped frame at most.
- **Principle:** Darkness as a stage, lit only by the photograph.
- **Signature move:** Near-black pages lit by close-up photography, with one ownable typographic idea: a Didone wordmark set at an extreme size against small, precise text.
- **Will not:** gold gradient text, lens flares and grain, glow, pale captions on black, autoplay video without an end (rules 13, 15, 20).
- **Sample subject:** Ardent, an independent watchmaker making about 40 pieces a year (collection, movement detail, appointment request).
- **Type class:** Couture didone for display (32px and up only) with a small neutral sans for UI.
- **Palette:** Restrained and low-key: color from the imagery, one flat metallic-feeling accent (an ochre that passes contrast, never a gradient); sample Luxe restrained: Black tie gold or Anodised aluminium.
- **Carries:** T08 (Didone only at display sizes), T06, T22.
- **Teaches:** rule 6 (real product photography), rule 15 (scrims and dark-theme contrast).

### S06 Organic natural
- **Entries:** Organic natural (medium); lender Botanical (low) for specimen labels.
- **Principle:** Nature carried by photographs of real materials, not by shapes.
- **Signature move:** Close-up plant and soil photography with accurate species labels, italics used only for Latin names (the one legitimate italic in rule 3).
- **Will not:** blob shapes, leaf icons as bullets, sage text on cream, green gradients, invented impact numbers (rules 13, 12, 15, 9).
- **Sample subject:** Understory, a native-plant nursery and seed library (plant finder, seasonal availability, workshops).
- **Type class:** Literary old-style text serif with true italics and small caps; a humanist sans for UI if needed.
- **Palette:** Committed: one deep non-green earth hue (ochre or beetroot) on earth neutrals, with green left to the photographs (avoids the SLOP-C05 eco palette); sample Earthy: Lascaux ochre or Desert: O'Keeffe adobe.
- **Carries:** T14, T01.
- **Teaches:** rule 13 (nature without embellishment), rule 3.

### S07 Retro-futurist
- **Entries:** Retro 70s (medium); lender Industrial (medium) for specification tables.
- **Principle:** A 1970s standards-manual system: optimism from order, not chrome.
- **Signature move:** One stripe supergraphic and a geometric wordmark over a strict grid of real specifications (telescope apertures, tour times, the sky's Bortle class), on standards-manual white.
- **Will not:** chrome gradient text, starfield particle backgrounds, Orbitron or Exo, fake mission codes and coordinates, HUD corner ticks (rules 13, 9; the typography.md retro-futurist cliches).
- **Sample subject:** Orrery Hill, a dark-sky observatory offering night tours and telescope hire.
- **Type class:** Geometric modernist: one display cut for wordmark and headings, a plain grotesque for text.
- **Palette:** Committed: one space-program orange on white, with night-sky photography supplying the dark; sample Industrial: International orange or Retro print: Penguin bands. The light theme is deliberate, because "space means dark" is a category reflex (SLOP-C05, SLOP-C06).
- **Carries:** T09, T27 (the period without the costume).
- **Teaches:** rule 13 (period props replaced by real data), rule 18.

### S08 Maximalist collage
- **Entries:** Maximalist (low) and Collage (low); lender Postmodern new wave (low), for the opener only.
- **Principle:** Maximalism needs more rules, not fewer.
- **Signature move:** A written role sheet (three typefaces and four hues, each with one job) and a collage opener built from the festival's own photos, posters and tickets, while reading areas stay calm.
- **Will not:** random stickers and glows, CSS-rotated stock photos, a second action color, pattern under body text, collage in navigation or forms (rules 13, 6, 11, 15).
- **Sample subject:** Junction Weekender, a three-day music and art festival across a rail-yard district (line-up, venue map, tickets).
- **Type class:** Two or three families with assigned roles: Condensed poster for headlines, one eccentric display for the festival mark, a calm text face for reading.
- **Palette:** Full palette: three or four named hues, each with one job, one owning action; sample Playful: Matisse cut-outs or Loud youthful: Verge magenta night.
- **Carries:** T11, T10, T06.
- **Teaches:** rule 11 (one action color inside a loud system), rule 15.

### S09 Playful toy-like
- **Entries:** Playful kids (low); lenders Memphis (low) for shapes inside illustration and Gamified (low) for real progress.
- **Principle:** Big, chunky and safe, with celebration only when something real happens.
- **Signature move:** Oversized targets and one consistent illustrated cast; a short celebration fires only on real milestones (a booking confirmed, a badge earned for a session actually attended).
- **Will not:** emoji as icons, confetti on every tap, clay shadows on every card, bounce easing, color everywhere (rules 12, 20, 8, 11).
- **Sample subject:** Tinker Shed, a children's science and making space (sessions, birthday parties, memberships, and a calm area for parents).
- **Type class:** Rounded soft for headings and buttons, a plain humanist face for body text.
- **Palette:** Full palette with fixed meanings (next, correct, try again) and one brand bright for action; sample Playful: Cavendish yellow.
- **Carries:** T28, T29, T11.
- **Teaches:** rule 20 (motion that marks achievement), rule 12.

### S10 Technical blueprint
- **Entries:** Industrial (medium) and Architectural (low).
- **Principle:** The specification is the hero.
- **Signature move:** The product's real drawings (plan, elevation, exploded view) and a spec table in tabular figures lead the page; every dimension is a real number.
- **Will not:** blueprint-blue grid wallpaper, fake REV strings and barcodes, hazard stripes, dimension lines on things that are not drawings, mono for anything but part numbers (rules 13, 9, 4).
- **Sample subject:** Linden Works, a maker of prefabricated timber garden studios (models, drawings, specifications, lead times, quote request).
- **Type class:** Industrial grotesque (DIN-like) with tabular figures; Instrument mono only for real part and model numbers.
- **Palette:** Restrained: machine neutrals plus one signal color; sample Industrial: Cat yellow.
- **Carries:** T05, T20.
- **Teaches:** rule 18 (tabular nums), rule 4 (mono only where needed), rule 6.

### S11 Depth and glass, done honestly
- **Entries:** Glassmorphism (high, justified below); lender Documentary photo-led (low) for the imagery beneath the glass.
- **Principle:** Glass only where real content passes beneath it.
- **Signature move:** A single glass control layer (route search and booking bar, map controls) floating over full-bleed route photography and a live map, with solid fallbacks and contrast tested on the worst frame.
- **Will not:** glass cards on blob or gradient grounds, stacked glass levels, glass behind body text, glowing borders, refraction outside one hero element (rules 13, 15; SLOP-V04).
- **Sample subject:** Hüttenweg, an alpine hut-to-hut booking service (routes, hut availability, booking).
- **Type class:** Studio contemporary sans at medium weight or heavier, so it survives the blur.
- **Palette:** Restrained: translucent neutral surfaces with solid fallbacks and one accent taken from the photography (trail-marker red or sky); sample Oceanic: Hockney pool or Calm clinical: Corbusier ciel.
- **Carries:** T25, T22.
- **Teaches:** rule 15 (contrast on translucent surfaces), rule 14 (concentric radii). Why a high entry: Liquid Glass is the material clients will ask for in 2026, and the gallery needs one template that shows the defensible version and its fallbacks instead of leaving builders to the generator default.

### S12 Kinetic type
- **Entries:** Kinetic type (medium).
- **Principle:** One typographic moment where the words are the image.
- **Signature move:** A variable display face whose weight and width shift with scroll to reveal the season's title, ending in a readable static composition.
- **Will not:** per-letter fade-ups on every heading, infinite marquees, scroll-jacking, unreadable mid-animation frames, axes that keep moving under reduced motion (rules 20, 16).
- **Sample subject:** Vessel, a contemporary dance company announcing its 2027 season (works, dates, tickets).
- **Type class:** Kinetic variable: one family with weight and width axes, plus one calm text face.
- **Palette:** Drenched two-color in the kinetic chapter, Restrained elsewhere; sample High-contrast editorial: IKB drench or Luxe restrained: Hermès orange drench.
- **Carries:** T07, T06, T21.
- **Teaches:** rule 20 (motion that communicates and then stops), rule 16.

### S13 Dither low-tech
- **Entries:** Dithered low-tech (low); lender Retro computing (low) for one bitmap wordmark.
- **Principle:** Character through lightness: small, fast pages whose texture is honest compression.
- **Signature move:** Build-time dithered photographs in two tones, crisp text, and the page weight stated as part of the brand.
- **Will not:** a dither filter over UI or text, fake dither from CSS gradients, mono everywhere, global grain, decorative window chrome (rules 13, 4).
- **Sample subject:** Lowband Radio, a volunteer community station running on a small solar-powered server (schedule, live stream, show archive).
- **Type class:** Pixel bitmap for the wordmark only, at integer scales; a plain, highly legible text face for everything else.
- **Palette:** Restrained two-tone on a dark ground (the scene: listeners tuning in at night); sample Nocturnal technical: Bloomberg amber.
- **Carries:** T26, T04, T05.
- **Teaches:** rule 13, rule 19 (states for the live stream: loading, offline, error).

### S14 Human-made print craft
- **Entries:** Craft heritage (low) and Risograph zine (low); lender Hand-drawn (low), for annotations only.
- **Principle:** The making is the content.
- **Signature move:** The workshop's process, photographed and scanned (inked plates, misregistered riso overprints), is the imagery, while controls stay flat and crisp.
- **Will not:** "Est." badges, fake distress textures, page-wide grain, hand-drawn UI icons, an invented founding story (rules 1, 13, 12, 9).
- **Sample subject:** Galley Press, a letterpress and risograph print studio (commissions, workshops, open studio days).
- **Type class:** Workwear slab or wood-type display, with a readable text face.
- **Palette:** Restrained: one ink on paper tones, with duotone overprints confined to images (`mix-blend-mode: multiply`); sample Retro print: Risograph duotone or Warm mechanical: Typewriter ribbon.
- **Carries:** T01, T09.
- **Teaches:** rule 13 (texture on images, not on the UI), rule 6.

### S15 Plain document
- **Entries:** Document-like (low); lender Civic (low) for task-first patterns.
- **Principle:** Plainness as trust: content, speed and legibility, nothing else.
- **Signature move:** One readable column at 60-75ch with a table of contents, real lists, footnotes and underlined links, fast on any connection.
- **Will not:** tiny gray text, huge empty margins as a minimal costume, a mono date line, cards and icons, marketing copy (rules 15, 4, 8, 9).
- **Sample subject:** Fairleigh Tenants' Law Centre, free legal guidance for renters (guides, eligibility checker, contact).
- **Type class:** Plain public service: one family.
- **Palette:** Restrained: ink, paper and one link color; sample Civic trustworthy: GOV.UK plain, re-hued (no borrowed government branding).
- **Carries:** T04, T05.
- **Teaches:** rules 15, 16 and 9 at their plainest; the control template for the whole gallery.

## 6. Why this list

**Spread.** The 15 templates cover all nine aesthetics.md families (print and art history S01, S07; hand-made S08, S14; publishing S02, S15; luxury and film S05; interface eras S03, S11; screens and futures S12, S13; cultures S04; industries and moods S06, S09, S10). Every template has a different primary type voice. Palette strategies: Restrained 8 (rule 11's natural shape), Committed 3, Full palette 2, Drenched 1, two-tone 1. Two templates are dark (S05, S13), one is image-dark (S11) and one has a drenched chapter (S12), so the gallery does not default to light or to dark.

**Saturation.** One high entry (S11, justified in its entry), eight medium, six low. That follows aesthetics.md: a high entry needs a written reason, and the set leans toward low and medium.

**Trend fit.** Every template carries at least one 2026 trend, and the strongest market signals each have a home: human craft (S14, S04, S06), type as image and kinetic type (S12, S02, S08), the serif revival without the cream costume (S02, S05), full color systems handled under rule 11 (S08, S09), dither and ASCII (S13), Liquid Glass done defensibly (S11), and overview-first clarity and accessibility (S15, S10, S01).

**Teaching.** Each template names the rule it demonstrates best, so the gallery doubles as a visual guide to the 20 rules; across the set, every rule is shown at least once (rule 5 in all of them, through tokens).

**Considered and excluded:**

- **Bento (Bento product, high).** A layout pattern, not an aesthetic, and the most copied generator layout of 2024-2026 (SLOP-L04, SLOP-S06). As a standalone style template it would teach the wrong lesson. It stays allowed inside SaaS business templates when the features really differ in size and every tile holds a real asset (T16); rule 7 is demonstrated by S01, S02 and S10 instead.
- **Immersive 3D (medium).** Where the year's award winners live, but it needs real 3D assets per brand, carries a heavy performance budget and does not reuse well as a static template; the repo already has `templates/webgl-experience/`. S11 and T24 carry depth.
- **Acid accent on near-black (T12).** The Site of the Year palette, but it is SLOP-S07; kept as a palette a brand can earn, not as a template.
- **Dark SaaS precision, Soft premium SaaS, Gradient mesh, AI-native assistant, Corporate Memphis.** The high cluster. Business templates may use one only when the brand already lives there (aesthetics.md, "Using a high entry anyway").
- **Reserves if the gallery grows:** Retro computing (a working retro-OS template for music or indie software), Constructivism (a campaign or manifesto poster site), Script-native bilingual (a right-to-left or CJK-first template; high value, but it needs a native-language check).

## 7. Sources

Trend and award sources (read this session unless marked snippet):

- [W1] Awwwards, Sites of the Year listing (viewed 16 Nov 2026): https://www.awwwards.com/websites/sites_of_the_year/
- [W2] Awwwards, Sites of the Month listing, page 1, Jan 2025 to Oct 2026 (viewed 16 Nov 2026): https://www.awwwards.com/websites/sites_of_the_month/
- [W3] Awwwards, Lando Norris site page (Site of the Day 17 Nov 2025; palette #D2FF00 and #111112; tags WebGL, GSAP, Webflow): https://www.awwwards.com/sites/lando-norris
- [W4] Digidop, "The 5 Web Design Trends for 2026", Quentin Ballereau, published 14 Jan 2025, updated 6 Oct 2026 (also lists the Awwwards 2025 annual winners: Lando Norris, Messenger, Scout Motors, Immersive Garden, Malvah): https://www.digidop.com/blog/5-web-design-trends-2025
- [W5] Webflow blog, "8 web design trends to watch in 2026", Leah Retta and Jose Ocando, 23 Dec 2025: https://webflow.com/blog/web-design-trends-2026
- [W6] Muzli, "Web Design Trends 2026", Eyal Zuri, 19 Oct 2025: https://muz.li/blog/web-design-trends-2026/
- [W7] Creative Bloq, "Texture, warmth and tactile rebellion: the big graphic design trends for 2026", Tom May, 23 Dec 2025: https://www.creativebloq.com/design/graphic-design/texture-warmth-and-tactile-rebellion-the-big-graphic-design-trends-for-2026
- [W8] Creative Bloq, "Breaking rules and bringing joy: top typography trends for 2026", Tom May, 28 Dec 2025: https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026
- [W9] Bubble, "Web Design Trends 2026: What's In, What's Out", 30 Jul 2026: https://bubble.io/blog/web-design-trends/
- [W10] Figma, "Config 2026: New materials, new tools and a more expressive canvas", Dylan Field, 24 Jun 2026: https://www.figma.com/blog/config-2026-recap/
- [W11] Tilda Education, "Web Design Trends 2026" (contributors include Awwwards jury member Valeria Francis; undated; text truncated): https://tilda.education/en/web-design-trends-2026
- [W12] Fast Company, "5 trends in design right now" (iF Design Trend Report), 2026 (snippet; page returned 403): https://www.fastcompany.com/91570208/5-trends-in-design-right-now
- [W13] Pantone Cloud Dancer, FashionUnited, 4 Dec 2025 (snippet): https://fashionunited.uk/news/fashion/pantone-cloud-dancer-is-the-colour-of-the-year-2026/2025120485202 ; WGSN and Coloro Transformative Teal, Professional Beauty (snippet): https://professionalbeauty.co.uk/2026-colour-of-the-year-cloud-dancer-transformative-teal
- [W14] Codrops, "Efecto: building real-time ASCII and dithering effects with WebGL shaders", 4 Jan 2026 (snippet): https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders
- [W15] UX Collective, critique of Liquid Glass usability and accessibility, 2025 (snippet): https://uxdesign.cc/did-apple-abandoned-its-own-design-heuristics-accessibility-principles-2d616ed7ace5
- [W16] LogRocket, "How to create Liquid Glass effects with CSS and SVG" (snippet): https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/ ; kube.io, "Liquid Glass in the Browser: Refraction with CSS and SVG" (snippet): https://kube.io/blog/liquid-glass-css-svg
- [W17] Framer, "State of Sites '26" (survey of over 1,900 professionals; secondary summaries only): https://www.framer.com/state-of-sites-2026/
- [W18] Studio Untitled on Wix's 2026 trends report (snippet): https://www.studiountitled.com/news/web-design-in-2026-isnt-about-trends-its-about-feel ; KIMP (snippet): https://www.kimp.io/web-design-trends-2026/
- [W19] Framer Websites blog, "Best website design 2026" (snippet): https://framerwebsites.com/blog/best-website-design-2026

CSS platform sources:

- [C1] web.dev, "New to the web platform in October", Rachel Andrew, 29 Oct 2026 (scroll-driven animations Baseline with Firefox 159; `random()` in Chrome 156): https://web.dev/blog/web-platform-10-2026
- [C2] WebKit, "Announcing Interop 2026", 12 Feb 2026: https://webkit.org/blog/17818/announcing-interop-2026/
- [C3] web.dev, "New to the web platform in January", 2026 (anchor positioning Baseline with Firefox 147; snippet): https://web.dev/blog/web-platform-01-2026
- [C4] web.dev, same-document view transitions Baseline Newly available, 16 Oct 2025 (snippet): https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available ; caniuse, cross-document view transitions (snippet): https://caniuse.com/cross-document-view-transitions ; Chrome docs, cross-document view transitions: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- [C5] web.dev, "New to the web platform in August", 28 Aug 2026 (text-box Baseline with Firefox 154; snippet): https://web.dev/blog/web-platform-08-2026
- [C6] web.dev, "New to the web platform in April", 2026 (contrast-color Baseline; snippet): https://web.dev/blog/web-platform-04-2026 ; Smashing Magazine, "Algorithmic Theming Engines: Building Self-Correcting Color Systems With contrast-color()", May 2026 (snippet): https://smashingmagazine.com/2026/05/building-self-correcting-color-systems-contrast-color
- [C7] Web platform features explorer, Relative colors (Baseline 16 Sep 2024; widely available 16 Mar 2027; snippet): https://web-platform-dx.github.io/web-features-explorer/features/relative-color ; web.dev, "Color themes with Baseline CSS features": https://web.dev/articles/baseline-in-action-color-theme
- [C8] Smashing Magazine, "Beyond border-radius: What The CSS corner-shape Property Unlocks For Everyday UI", Brecht De Ruyte, 12 Mar 2026: https://www.smashingmagazine.com/2026/03/beyond-border-radius-css-corner-shape-property-ui/
- [C9] Web platform features explorer, features missing one engine (`text-wrap: pretty` blocked by Firefox since Sep 2025; snippet): https://web-platform-dx.github.io/web-features-explorer/one-missing-engine ; web.dev, Sep 2025 roundup: https://web.dev/blog/web-platform-09-2025
- [C10] CSS Grid Lanes write-ups, 2026 (snippet): https://mwop.net/blog/2026-04-07-css-grid-lanes.html ; https://ics.media/en/entry/260611/
- [C11] MDN, `sibling-count()` (Chrome 138; limited availability; snippet): https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-count
- [C12] MDN, `prefers-reduced-transparency` (not Baseline; snippet): https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency
- [C13] Smashing Newsletter issue 549, 10 Mar 2026 (scroll-state queries; snippet): https://www.smashingmagazine.com/the-smashing-newsletter/smashing-newsletter-issue-549/

House references: `core-design/unslop/references/library/aesthetics.md` (entries, saturation, [R] references), `core-design/unslop/references/ai-slop-atlas.md` (SLOP IDs), `core-design/unslop/references/unslop-rules.md` (rule numbers), `core-design/unslop/references/library/typography.md` (type voices) and `core-design/unslop/references/library/color.md` (palette strategies and recipes).
