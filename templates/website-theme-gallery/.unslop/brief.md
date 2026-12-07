# Brief: Website Theme Gallery (gallery shell)
Register: product     Mode: new     Size: L

Scope: the gallery shell only (catalog, business type comparison, template detail, font pairings,
palettes, build page, about, 404). The templates at `/t/<id>/` get their own briefs. Written
2026-11-16 by the ux-strategist from the director's notes and `decisions.md`.

## Core
- **Who and where:** The repo owner, a developer-designer, sits at their desk on a weekday afternoon
  in office daylight. Claude Code is open in a terminal on one monitor and the gallery is at 1440 on
  the other. They have just agreed to build a site for a new client (say, a bakery) and want a
  starting point in under five minutes: pick the business type, look at its three options side by
  side, check type and palette, type the client's name and city, copy the build prompt, paste it into
  the terminal. They come back every few weeks for the next client, so they know the layout and want
  speed, not a tour. This implies a light theme, a neutral surround, medium density, desktop-first
  compare and inspect views, and a complete experience at 390.
- **Job:** get from a business type to a copied, filled-in build prompt for the right one of its
  three options. Secondary: (1) study a template's system (type, color, layout, components) or
  browse by style, and copy its CSS tokens; (2) take parts from the libraries (font pairings,
  palettes): copy their CSS or add one to a build prompt.
- **Voice words:**
  - *A museum wall label*: rules out promotional adjectives, shell type at headline scale next to
    thumbnails, colored or decorated frames around the work, and anything in the shell louder or
    more saturated than the templates.
  - *A paint-chip rack*: rules out a featured or hero template, unequal sizes among peers,
    "Popular", "New" or "Pro" badges, mood imagery, and any sample you cannot take. Every template,
    pairing and palette has a copy action.
  - *A reference librarian*: rules out chatty or cute microcopy, exclamation marks, tours, "Oops"
    errors, and any navigation that loses your place (filters that reset on back, scroll that jumps).
  - These describe character, not props: no faux paint chips or museum-placard skeuomorphism.
- **Reference:** McMaster-Carr's online catalog (mcmaster.com).
  - *Borrow:* a catalog for people who arrive knowing what they need. You go from category, to
    alternatives compared on the same attributes, to an id you order by. Every item is depicted the
    same way, so the differences belong to the item. There are no featured products or
    recommendations, and pages are fast and deep-linkable.
  - *Here that becomes:* business type, then the three options compared row by row, then the
    template id inside the build prompt.
  - *Do not copy:* its look (yellow and green chrome, small type, table-only pages), its cart, or its
    line-drawing style. Thumbnails are the primary depiction here, not spec tables.
  - *Verification:* the traits come from several independent UX write-ups (secondhand).
- **Real content:**
  - *Available:* the name, URL and public repo; the catalog plan; the template record fields;
    preview widths 390/820/1440; the studio process and critic scale.
  - *MISSING:* the final catalog, ids, names, manifest, thumbnails and scores; the pairings and
    palettes data; the harness recommendation; the skill install command and build-prompt wording;
    credits; a license; the favicon and social image.
  - *SAMPLE:* every template business and its numbers, and the prompt-field examples.
  - Full table below.

## Audience and context
- **Primary: the repo owner.** Builds client and personal sites with Claude Code. Knows CSS custom
  properties, Google Fonts and git. A returning, expert user on desktop with a second screen.
  - Wants: speed, a fair comparison, exact copyable output, and a back button that works.
  - Inferred: sometimes opens the gallery on a phone to show a client the three options.
- **Secondary: developers and designers** arriving from the GitHub README or a shared link, on a
  laptop or phone. In seconds they decide whether the templates are good and usable. They open one
  full page, then look for the critic score, the license and the setup steps. They do not have the
  skill installed.
- **Client moment (inferred).** A comparison URL or a `/t/<id>/` link may be shown to a
  non-technical client.
  - Templates carry no gallery chrome. That also keeps their raw HTML clean for Claude Code and their
    thumbnails honest.
  - The top rows of the comparison (thumbnail, name, best-for) read without jargon.
- **Templates come first.** They are the only imagery and the only strong color on any screen.
  - Their palettes must read true, so shell surfaces stay near-neutral. A tinted frame shifts how
    every thumbnail's color is seen (COL-ALBERS).
  - The one accent sits on the primary action and on focus, never on surfaces next to thumbnails.
  - The shell's identity lives in its type, the metadata label, the id treatment and the copy voice.
- **Density and motion.** Density is medium-dense, closer to a reference tool than a showcase; an
  expert audience expects density (EMP-CULTURE). Motion is feedback only.
- **The category average to avoid:**
  - Theme marketplaces and inspiration galleries: hero banner, featured carousel, "Premium" and
    "New" badges, likes and view counts, author avatars, hover-zoom cards, prices.
  - The SaaS landing page: headline over a gradient, three feature cards, testimonials.
- **Platform.**
  - Static files on GitHub Pages (`gh-pages` branch), no build step.
  - Vanilla JS reads `site/templates.json` and copies of `research/data/*.json`.
  - Out of scope: accounts, backend, CMS, uploads, comments, analytics and third-party scripts in
    the shell. The last two are an assumption: they add weight and a privacy notice for no benefit
    to the owner.

## Content inventory
| Item | Status | Owner |
|---|---|---|
| Name "Website Theme Gallery"; URL https://kylev202.github.io/UIUX-Skills/; repo github.com/kylev202/UIUX-Skills | available | director |
| Catalog plan: about 16 business types x 3 options, 12-16 style templates, 18 candidate business types | plan available; final list MISSING | catalog art director |
| Template ids, names, best-for lines | MISSING | catalog art director |
| `templates.json` and each `template.json` | MISSING; fields known (fonts, palette roles, layout families, sections, interactive components, best-for, voice words, motion stance, critic score) | template production |
| Desktop and mobile thumbnails | MISSING | template production |
| Critic scores | MISSING; the scale is real: 12 dimensions x 0-4 = 48, ship at 36 or more (`rubric.md`) | per-vertical critics |
| Font pairings (60-80) and palettes (50-60, contrast-checked) as JSON, plus their filter fields | MISSING | research R2, R3 |
| Harness recommendation (models, settings) | MISSING; must carry a "checked on" date | research R1 |
| 2026 trends notes | MISSING; not shown in the shell, linked from About | research R4 |
| Build prompt | fields available (business name, city, offer, notes; plus style, pairing, palette); wording MISSING | SKILL.md author |
| Skill name and install command | MISSING | SKILL.md author |
| Photo credits (Pexels, Unsplash) and font licenses per template | MISSING | asset librarians |
| License for template code | MISSING (the repo has no root LICENSE) | user |
| Favicon, social preview image | MISSING | art director, engineer |
| Template businesses, their numbers and copy | SAMPLE by design: fictional, and labeled as such | template production |
| Placeholder examples in prompt fields | SAMPLE | copywriter |

- Counts ("48 templates", "16 business types") are computed from `templates.json` at runtime, never
  typed.
- No testimonials, user counts, ratings or "used by" claims exist. Do not create any.

## Keep conventional / make distinct
**Keep conventional (LAW-JAKOB; each pattern has a precedent):**
- **Site header.** Site name top left, linking home.
  - Visible top nav on desktop with four items: Templates, Font pairings, Palettes, Build with
    Claude Code.
  - GitHub at the top end, marked as an external link. About goes in the footer.
- **Filters as links and chips.**
  - Business types and styles are one-click indexes.
  - Applied filters show as removable chips with "Clear all", and the result count updates in a
    live region.
  - Every filter lives in the URL. Back restores filters, scroll position and focus on the card you
    came from.
  - On phones, filters open in a sheet with a "Show 12 templates" button.
- **Metadata values are links** to every item that shares the value. This is the Fonts In Use
  convention: its entry pages link each typeface, format and topic to its own listing (checked
  2026-11-16). Font, layout family, component and motion stance become filters this way, with no
  extra filter UI.
- **Cards.** Thumbnail, name, and business type or style. One stretched title link goes to the
  detail page. "Open full page" is a separate plain link, never nested inside the card link.
- **Detail page controls.**
  - Breadcrumbs: Templates / Restaurant / <name>.
  - The preview width switcher is a radio group: Phone 390, Tablet 820, Desktop 1440.
- **Copy buttons.**
  - Labels are a verb plus an object: "Copy build prompt", "Copy CSS tokens", "Copy CSS".
  - On success the label changes to "Copied" in place, and a live region announces it.
  - If the clipboard is blocked, the text is selected with the hint "Press Ctrl+C (Cmd+C on Mac)".
- **Forms.** Visible labels above the fields. Every build-prompt field is optional. Placeholders
  show an example, never the label.
- **Monospace** only for prompts, CSS, ids and keys (R4). Links open in the same tab. Native
  elements first.

**Make distinct (identity layer, DIS-SPLIT):**
- **The label.** Every template, pairing and palette carries the same factual metadata block, in
  the same field order. This is the signature element: design it once and repeat it everywhere.
- **The id as part number.** The template id is visible on cards, comparison columns and the detail
  page. It is copyable, and it is what the build prompt orders by.
- **Type and color.** The shell's own typography and neutral surround are chosen so any template
  sits well beside them. One accent is reserved for the build-prompt action and focus.
- **Copy voice.** The librarian's: short, exact, in the user's nouns.
- **Not identity.** No illustration, mascot, hero image, gradient, pattern or texture. The templates
  are the only pictures.

**Terminology (one term per concept, NIE-04):**

| Use this term | For | Avoid |
|---|---|---|
| template | an item in the catalog | "theme", even though the product name says Theme |
| business type | the business a template is for | vertical, industry, category ("vertical" is fine inside the JSON) |
| style | a style template that shows one principle or aesthetic | |
| option | one of a business type's three templates | |
| build prompt | the text you paste into Claude Code | |
| font pairing, palette | library entries | |
| full page | the template's standalone page | |
| critic score | the studio's 48-point quality score | |
| template id | the handle the build prompt uses | |

## Information architecture
All pages are static files. State lives in query strings, so links, refresh and back all work.

| URL (under the base URL) | Page | Job |
|---|---|---|
| `/` | Templates (catalog) | find by business type or style |
| `/?type=<business-type>` | Business type comparison | compare its options, pick one |
| `/?font=` `?layout=` `?component=` `?motion=` `?q=` | Filtered results | follow a metadata value or keyword |
| `/template/?id=<id>[&style=&pairing=&palette=]` | Template detail | judge, inspect, build |
| `/pairings/[?id=]`, `/palettes/[?id=]` | Libraries | browse, copy, combine |
| `/build/` | Build with Claude Code | setup and harness recommendation |
| `/about/` | About | provenance, score, licenses |
| `/404.html` | Not found | recover |
| `/t/<id>/` | Template full page (owned by template production) | the real thing, no gallery chrome |

### 1. Templates `/` (sections in priority order)
1. **Header and nav.** Job: orient.
2. **Statement.** One or two lines: what this is, who it is for, the next step, with computed
   counts. No hero image and no marketing headline; the catalog starts in the first viewport. Job:
   the five-second answer.
3. **Business type index.** All the names, one click each, linking to `/?type=`. This is the
   dominant element (R7). Job: the primary entry.
4. **Business templates grouped by type.** Each group shows its three options together at equal
   size (peers, no recommended pick), with "Compare the 3" linking to its `/?type=`. Job: spot
   candidates without clicking.
5. **Styles.** The 12-16 style templates: name, the principle in a few words, thumbnail. Each links
   to its detail page. Job: secondary browsing by style.
6. **Footer.** About, GitHub, license line, credits. Job: provenance.

- **Cut:** hero banner, featured or "latest" carousel, stats band, testimonials, newsletter,
  library teasers (the nav covers them), trends notes.
- **No JS:** the HTML itself lists every template as a plain link (name to `/t/<id>/`, grouped by
  business type and style), plus raw HTML links. JS enhances this list into the catalog.

### 2. Business type comparison `/?type=restaurant`
1. **Heading and context.** The business type, its option count, and a link back to all business
   types. Job: confirm where I am.
2. **Three columns, aligned row by row.** Job: compare on the same attributes (the McMaster-Carr
   move).
   - Decision rows first: thumbnail, name and id, best-for. A Desktop/Mobile switch swaps all three
     thumbnails at once.
   - Then: voice words, fonts, palette swatches, layout families, sections in order, interactive
     components, motion stance, critic score.
3. **Per-column actions.** Thumbnail and name go to the detail page; "Build with this" goes to the
   detail page anchored at the build prompt; "Open full page" opens `/t/<id>/`. All three columns
   use the same labels and style, and no column is highlighted.
4. **At 390.** One option at a time with a 1-2-3 switcher, or a horizontal scroller that keeps the
   row labels visible. Never three squeezed columns.

### 3. Template detail `/template/?id=<id>`
1. **Label block.** Breadcrumbs, name, id (copyable), business type or style, best-for line, and
   "Option 2 of 3" with the other two named and linked. Job: identify the template and step between
   options without going back.
2. **Live preview (the focal element).** Job: judge the real page (R6).
   - An iframe of `/t/<id>/` at 390, 820 or 1440, scaled to fit, with the active width shown.
   - Links: Open full page, View source on GitHub, Raw HTML.
   - The iframe loads only on this page.
3. **Build prompt.** Job: the end of the primary job.
   - Fields: Business name, City, Offer, Notes (all optional).
   - "Combine with" selects for Style, Font pairing and Palette. Each defaults to "None", or to the
     value in the URL when arriving from a library.
   - The prompt text updates live (read-only, monospace).
   - "Copy build prompt" is the page's one primary action and carries the accent. Next to it: "First
     time? Set up Claude Code", linking to `/build/`.
   - At 1440 the prompt is visible in the first viewport or one obvious jump away. At 390 a "Build
     prompt" jump link sits in the first viewport.
   - Recommendations the director may cut:
     - Field values persist across template pages in this browser only (localStorage, with a "Clear
       fields" control), so flipping between options never means retyping.
     - Empty fields are left out of the prompt rather than sent blank.
     - The prompt includes the template id and its raw HTML URL, so it still works without the
       skill.
4. **System.** Job: secondary job 1.
   - Type: families, roles and scale, linked to the pairing when it is in the library.
   - Color: palette roles as swatches with values and contrast ratios, linked to the palette when it
     is in the library.
   - Layout: families in section order, plus the section list.
   - Components, motion stance, voice words.
   - Every value links to `/?<facet>=<value>`. "Copy CSS tokens" copies the template's `:root`
     custom properties.
5. **Provenance.** Job: trust.
   - Critic score n/48, linked to what it means (About) and to the critique on GitHub.
   - "Fictional business; numbers and copy are samples."
   - Photo and font credits with their licenses.

### 4-5. Font pairings `/pairings/` and Palettes `/palettes/` (same structure)
1. **Intro.** One line with a computed count and the two things you can do here: copy CSS, or add
   the entry to a build prompt.
2. **Filters.** Fields come from the JSON (the final set is MISSING until R2 and R3 ship), plus a
   keyword filter by font or palette name.
3. **Entries.**
   - A pairing shows a live specimen of both faces with real sample text, the family names, roles,
     source and license. Its font files load only as the entry nears the viewport.
   - A palette shows swatches by role, with values and contrast ratios printed as tabular numbers.
     Never use color-only pass marks.
   - Actions: "Copy CSS"; "Use in a build prompt" (goes to the catalog with `?pairing=` or
     `?palette=` carried into the prompt builder); "Templates using this", when any match.
   - Each entry is deep-linkable with `?id=` and highlighted on arrival.

### 6. Build with Claude Code `/build/`
1. **What happens after you paste a build prompt**, in three steps. Wording is MISSING until
   SKILL.md exists.
2. **One-time setup:** the skill install command, with a copy button.
3. **Recommended model and harness settings** from R1, with a "checked on <date>" line, because
   model advice ages.
4. **Prompt fields and combinations**, one line each.
5. **Troubleshooting** for the one or two real failures. Example: "Claude Code can't find template
   <id>" means installing the skill or using the raw URL.

### 7. About `/about/` (footer)
- What this is and who made it, with the repo link.
- How templates are made (the unslop studio: brief, three directions, build, critic loop) and what
  the critic score means.
- Content notice: fictional businesses, sample numbers, photo and font sources and licenses.
- Code license.
- Research behind the catalog: a link to `research/` on GitHub, including the trends notes.

### 8. 404
- "No page at this address", with links to Templates and Build.
- If the path looks like a template id, suggest the closest ids from the manifest.

### Primary flow, with its states
1. **Arrive** at `/` or at a shared `/?type=` link.
   - Manifest loading: a skeleton shaped like the business-type groups, shown only after 300 ms.
   - Manifest error: "Couldn't load the template list." with a Retry button. The plain-link list
     stays visible.
   - No JS: the plain links.
2. **Choose a business type.** Unknown type in the URL: "No business type called 'x'." followed by
   the list of business types.
3. **Compare the options.**
   - Thumbnail loading: a reserved fixed-ratio box, so nothing shifts.
   - Thumbnail missing: a labeled "Thumbnail not made yet" slot; the links still work.
   - Fewer than three options: show the ones that exist, with no empty columns.
4. **Open one option.**
   - Unknown id: closest matches plus a browse link.
   - Preview loading: a frame-shaped skeleton with "Loading preview".
   - Preview failed: "Preview didn't load." with an Open full page link.
5. **Fill in fields and optionally combine.**
   - Libraries failed: the combine selects say so, and the prompt works without them.
   - Restored values appear with a "Clear fields" control.
6. **Copy the build prompt.**
   - Success: "Copied" for about 2 s, plus the live-region announcement and "Paste it into Claude
     Code". The visit ends here, so design this moment (LAW-PEAKEND).
   - Clipboard blocked: the text is selected, with the keyboard hint.
7. **Go back.** The comparison or catalog is restored exactly: filters, scroll, and focus on the
   card you came from.

## States the build must cover
Each state must be seen in a screenshot (R19).
- [ ] **Manifest:** loading skeleton (delayed 300 ms), error with retry, success.
- [ ] **Catalog empty results** for a filter or keyword: echo the filter, offer "Clear filters", list
      the business types.
- [ ] **Catalog filters:** unknown filter value in the URL, applied-filter chips, announced result
      count.
- [ ] **Thumbnails:** loading with reserved size; missing, as a labeled slot.
- [ ] **Comparison:** Desktop/Mobile switch, fewer than three options, the 390 arrangement.
- [ ] **Detail:** unknown id with suggestions; preview loading, failed, and each width; stepping
      between options.
- [ ] **Build prompt:** empty (still a valid prompt), filled, combined, persisted and cleared.
- [ ] **Copy:** success, and the clipboard-failure fallback.
- [ ] **Libraries:** loading; error with retry and a link to the raw JSON; empty filter result; copy
      success and failure; deep-linked entry highlighted; fonts loading with a fallback face (no
      invisible text).
- [ ] **Partial failure:** templates and libraries load and fail independently. One failing region
      never blanks the page.
- [ ] **No JS:** every template is reachable as a plain link from `/`. The libraries point to their
      JSON on GitHub. `/build/` and `/about/` are plain HTML.
- [ ] **404** with suggestions.
- [ ] **Every control:** default, hover, focus-visible, active, and disabled where it applies. Focus
      is never hidden under a sticky bar (A11Y-2.4.11).
- [ ] **Motion:** reduced motion is honored; nothing autoplays or loops.
- [ ] **Security:** URL and form values are inserted as text, never as HTML. They are reflected into
      the page and into the prompt.

## Success criteria
- **Five-second test** on the 1440 first viewport: a visitor can say "website templates for Claude
  Code, grouped by business type; I pick mine and copy a build prompt". At 390 the business type
  index starts in the first viewport.
- **The one action** is "Copy build prompt", the only accent-filled control on the detail page.
- **Primary flow** in three clicks plus typing: `/`, then a business type, then "Build with this",
  then "Copy build prompt". A returning owner finishes in under 60 seconds.
- **Copying parts.**
  - Template CSS tokens copy in one click from the detail page.
  - A pairing's or palette's CSS copies in one click from its entry.
  - Any library entry is reachable from `/` in at most two clicks.
- **URLs.** Back restores filters, scroll and focus every time. Every state survives a refresh and a
  pasted URL.
- **Not upstaging.** In a squint test of the comparison view, the three thumbnails are the strongest
  things on screen, followed by the primary action. The shell has no imagery of its own.
- **Swap and category tests pass.** Nobody could mistake it for a theme marketplace, a Dribbble
  grid or a SaaS landing page.
- **Speed.** Core Web Vitals "good" at 390 on simulated mobile: LCP 2.5 s or less, CLS 0.1 or less,
  INP 200 ms or less.
  - No iframe outside the detail page.
  - Thumbnails have explicit dimensions and lazy-load below the fold.
- **Accessibility.** WCAG 2.2 AA throughout. The primary flow completes by keyboard alone and with a
  screen reader; result counts and "Copied" are announced.
- **Secondary visitor.** The license and the setup steps are one click from any page.

## Open questions for the user
None of these blocks design; each has a working assumption.
1. **Name.** Items are "templates", but the product is the "Website Theme Gallery" (and the branch is
   `website-template-gallery`).
   - Assumption: keep the name and call items templates everywhere.
   - Question: rename it to "Website Template Gallery"?
2. **License.** The repo has no root LICENSE, and secondary users will ask whether they can use
   templates for client work.
   - Assumption: About shows the license as not yet chosen until you pick one.
3. **Skill install.**
   - Assumption: the gallery skill installs by copying one folder into `~/.claude/skills/`, as the
     README describes for every skill.
   - The exact command goes on `/build/` once SKILL.md exists.
4. **Prompt fallback.**
   - Assumption: the build prompt includes the raw HTML URL, so it works without the skill.
5. **Style tags.**
   - Assumption: each business template records its aesthetic, so a style's page can list the
     business templates that share it.
   - If not, Styles lists only the style templates.
6. **Dark theme.**
   - Assumption: none in v1. One light, neutral theme serves a fair comparison.
7. **Field persistence.**
   - Assumption: build-prompt fields persist in this browser only.
   - Question: or should they reset on every page?
