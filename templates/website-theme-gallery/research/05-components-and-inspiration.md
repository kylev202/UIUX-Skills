# R5: UI components and inspiration

Research agent R5 for the website theme gallery. Checked 2026-11-16. This file adds to the house libraries and does not repeat them:

- `core-design/unslop/references/library/patterns.md` already covers generic components (buttons, inputs, selects, tabs, accordions, dialogs, drawers, toasts, cards, tables, filters, date pickers, file upload), the six async states, forms and flows. Read it first; this file points into it ("patterns.md > Forms").
- `core-design/unslop/references/library/layout.md` already covers hero, feature, proof, pricing, CTA, navigation and footer catalogs. This file adds the components business templates need that those files lack (menus and price lists, booking, availability search, size guide, cart drawer, opening hours, maps, before/after, team, cookie notices), plus 2026 browser support and the legal limits on proof.
- Every pattern below must also pass `core-design/web-design-guidelines/references/guidelines.md` and the 20 rules in `core-design/unslop/references/unslop-rules.md`.

Status words: "verified" means I opened the page this session; "search" means the claim comes from search-result snippets of the named source (often paywalled); "not opened" means listed for completeness only.

## Key findings

1. **The native platform now covers most interactive patterns without a library.** `popover` (Baseline January 2025), invoker commands `commandfor`/`command` (Baseline December 2025, so a button can open a `<dialog>` with no JS), exclusive `<details name>` (Baseline September 2024), `::details-content` (Baseline September 2025), `:user-invalid` (Baseline widely available May 2026), `field-sizing` (Baseline June 2026) and same-document View Transitions (Baseline October 2025). Treat these as Chromium-only enhancements: CSS carousel pseudo-elements, scroll-state queries, `interpolate-size` and `interestfor`. Cross-document View Transitions are missing in Firefox, and `<dialog closedby>` is missing in Safari. Table in section 2.0.
2. **Correction for the house library.** patterns.md (S11) says anchor positioning is Baseline since January 2026. web.dev did announce that with Firefox 147, but on 2026-11-16 caniuse marks Chrome 125+ and Firefox 147+ as partial support (full only in Safari 27), and the web-features entry now reads "limited availability". Keep a plain `position: absolute` fallback for every anchored popover.
3. **Honest proof is now a legal requirement, not only taste.** Under the FTC rule announced in August 2024, fake reviews and testimonials, AI-generated ones included, are illegal, and so is presenting a filtered set of reviews as if it were all of them. Templates must label sample reviews as samples, and every real review needs a name, a date, a source link, and the count behind any aggregate rating.
4. **Most cookie banners on static templates should not exist.** If a template sets no non-essential cookies and loads maps and videos only after a click, it needs no banner. When a banner is needed, French and EU regulators expect "Reject all" at the same level and in the same format as "Accept all". The UK added an analytics exemption on 5 February 2026, with conditions.
5. **Award-winning sites still ship broken states.** On sites I opened I found stats that render "0%" without JS, a placeholder "Newsletter content here", a carousel with one slide, around 25 project cards linking to "#", and two contradicting licence claims on one page. Add to the critic pass: render with JS off, search the built pages for placeholder strings and "#" links, and hide carousel controls when there is only one item.
6. **Venues hand the transaction to a third party, so design the handoff.** Booking, tickets and checkout went to external platforms on 7 of the sites opened. The button should say where it leads, and the visitor's choices (date, party size) should carry through in the URL when the provider supports it.
7. **Native date inputs can't show booked nights.** `<input type="date">` supports only `min`, `max` and `step`: it can't disable arbitrary days or highlight a range. Two native inputs are enough for hotel-style "search, then see results". Rentals with blocked nights or minimum stays need an APG grid calendar.
8. **"Open now" must be computed in the business's time zone** with `Intl.DateTimeFormat({ timeZone })`, not in the visitor's. Temporal is still not in Safari, so don't build on it yet.
9. **Carousels:** at most 5 frames, no auto-advance on mobile, controls inside the carousel, about 3 words per second of reading time when anything rotates (NN/g, reviewed August 2026). Build them from CSS scroll-snap plus real buttons.
10. **FAQ schema no longer earns rich results** for ordinary sites (Google, August 2023: only authoritative government and health sites). Don't sell FAQ markup as an SEO feature.

---

## 1. Source directory

How to use the sources across a template build:

1. **Brief:** pull 3-5 named references per vertical from category filters (Awwwards categories, Siteinspire types, One Page Love categories).
2. **Flows:** check real shipped flows (booking, checkout, filters) on Mobbin or Refero.
3. **Behavior:** take keyboard maps and states from APG and React Aria, and markup ideas from daisyUI, Preline or HyperUI.
4. **Build:** rebuild everything in the template's own tokens (rule 5). Never ship a library's default look.
5. **Review:** justify choices with NN/g, Baymard and Laws of UX, and keep GoodUI ideas as A/B hypotheses only.

### 1.1 Inspiration galleries

| Source | Good for | How to use it in a project | URL | Notes (2026-11-16) |
|---|---|---|---|---|
| Awwwards | Award-level craft; filters by category (about 28, including Hotel/Restaurant, Fashion, Architecture, Luxury), tag (about 70), technology, font, color, country | Filter by vertical and year; open each site's Awwwards page for the jury description, palette hex values and tags; treat SOTD sites as ideas for motion and type, not for conversion | https://www.awwwards.com/websites/sites_of_the_day/ | Verified. Site pages list colors and tags; fonts are often blank. Many winners are WebGL showpieces with little content |
| Godly / Recent | Godly now redirects to recent.design: web, interface, branding and motion items, plus launch videos, OG images, app screenshots and icons | Use for single-element ideas (a stepper, a login screen); most items are shots, not live sites | https://recent.design/ | Verified redirect from godly.website (301) |
| Land-book | 20,000+ curated sites; filters by page type (landing, portfolio, ecommerce, blog, pricing, sign-up, careers, about), sections and colors; boards | Build a board per vertical; use the section filter to compare pricing and sign-up pages | https://land-book.com/ | Search only; blocked the fetcher (403). Pro tier is paid |
| Lapa Ninja | Full-page screenshots of landing pages by category (a large Miscellaneous section; real estate and food tags) | Scan full-length screenshots for section order across an industry | https://www.lapa.ninja/ | Search only; 403 to the fetcher |
| SaaS Landing Page | About 850 SaaS pages filterable by page type (pricing, about, features, testimonials, FAQ), stack, tag and font; entries list fonts and palette | The SaaS template's reference source; the font filter shows real pairings in use | https://saaslandingpage.com/ | Verified. Sister site for app UI: SaaS Interface |
| Siteinspire | Hand-picked sites with style, type, subject and platform filters; strong on typographic, minimal, portfolio and agency work | Best source for restaurants, cultural nonprofits and small businesses with taste; sort by popularity per month | https://www.siteinspire.com/ | Verified (40 sites on the front page) |
| Minimal Gallery | Minimal sites filterable by type (portfolio, agency, e-commerce, architecture, photography) and platform (Framer, Webflow, Shopify) | Restrained-style references and small DTC shops | https://minimal.gallery/ | Verified |
| One Page Love | One-page sites, a section library (social proof 751, testimonials 502, FAQ 374, pricing 358) and templates; offers an MCP for agents | Use the section galleries to compare one section type across hundreds of sites | https://onepagelove.com/ | Verified |
| Httpster | Curated sites with Styles (typographic, photographic, minimal, brutalist) and Types (ecommerce, showcase) | Mixed business references with taste: wineries, studios, SaaS | https://httpster.net/ | Verified (3,116 sites) |
| Refero | Searchable library of real web and iOS screens and flows by UI element and pattern; has an MCP | Look up how shipped products build a given flow (billing, onboarding, filters) | https://refero.design/ | Search only. Free tier shows limited results; prices vary by source, so check https://refero.design/pricing |
| Mobbin | Largest library of real mobile and web screens, flows (onboarding, checkout, subscription), UI elements and website sections (heroes, pricing, footers) | Use flows to check real checkout and booking sequences; `mobbin.com/explore` is the public entry | https://mobbin.com/ | Verified. Free account gets limited access; Pro unlocks flows and the MCP |
| Dribbble | Concept shots and visual trends | Mood and illustration only; shots are often unbuildable and skip states and content | https://dribbble.com/ | Not opened this session |

### 1.2 Component libraries

For static, no-build templates, only a few of these can be used as code. The rest are valuable as **behavior references**: keyboard maps, state lists, ARIA wiring.

| Library | What it is | Use in vanilla static templates | URL | Licence / access |
|---|---|---|---|---|
| shadcn/ui | Copy-in React components and blocks with a registry and themes | Reference for state coverage and spacing rhythm; not usable without React | https://ui.shadcn.com/ | MIT (not stated on the home page; per its repo) |
| Radix Primitives | Unstyled React primitives (dialog, dropdown menu, popover, slider, tabs, accordion, switch) following WAI-ARIA, tested with assistive tech | Read the keyboard tables in the docs before hand-writing a widget | https://www.radix-ui.com/primitives | Verified that it is React-only; MIT per repo |
| React Aria | 50+ unstyled React components following APG: DatePicker, Calendar, ComboBox, Table, drag and drop; translations in 30+ languages, 13 calendar systems, RTL; touch-aware press and hover | **The best reference for date pickers and calendars** (focus, touch, locale). Docs moved to react-aria.adobe.com | https://react-aria.adobe.com/ | Verified. Apache-2.0 per repo |
| Ark UI / Zag.js | Ark: 45+ headless components for React, Solid, Vue and Svelte. Zag: the framework-agnostic state machines underneath | Zag's machines describe state transitions you can mirror in vanilla JS; vanilla use is not documented on the home page | https://ark-ui.com/ , https://zagjs.com/ | Verified (licence not on page) |
| Aceternity UI | Effect-heavy React + Tailwind + Motion components (aurora backgrounds, 3D cards, spotlight, floating dock) | Mostly the slop vocabulary rules 13 and 20 ban; use only for knowing what to avoid | https://ui.aceternity.com/components | Verified. Free components; paid "All-Access" for blocks |
| Magic UI | 80+ animated React components (marquee, globe, number ticker, shimmer button, border beam, bento grid) | Same caution: number tickers and marquees are the decorative motion rule 20 bans. Never ship a ticker that renders 0 without JS | https://magicui.design/docs/components | Verified list; Pro templates paid |
| coss ui (was Origin UI) | originui.com now redirects to coss.com/ui: about 60 React components on Base UI + Tailwind (used to build Cal.com), including Calendar, Date Picker, Number Field and OTP Field, plus a "particles" gallery | Reference for form field variants and the number field | https://coss.com/ui | Verified redirect; licence not on page |
| HyperUI | Free Tailwind HTML components: application, marketing (carts, CTAs, contact forms), neobrutalism, full templates | Copyable HTML structure; replace Tailwind classes with template tokens | https://hyperui.dev/ | Verified MIT |
| Tailwind Plus | Commercial Tailwind UI blocks (marketing, application, ecommerce) with HTML, React and Vue versions. **Elements** is a headless web-component library (`el-dialog`, `el-dropdown`, `el-select`, `el-tabs`, `el-command-palette`) for vanilla HTML | Only if the user owns a licence; Elements shows how far custom elements go without a framework | https://tailwindcss.com/plus | Search: commercial licence required for Elements |
| Flowbite | Tailwind plugin plus vanilla JS driven by `data-*` attributes (datepicker, carousel, modal, drawer, mega menu, stepper, timepicker) | Works with no framework, but its carousel and modal defaults need an accessibility pass | https://flowbite.com/ | Verified via GitHub: MIT core; Pro paid |
| daisyUI | CSS-only class names over native HTML: modal on `<dialog>` + `showModal()` (recommended over the legacy checkbox and anchor methods); dropdown via `<details>`, popover + anchor positioning, or CSS focus | **Closest in spirit to these templates**: native elements, little JS. Read its modal and dropdown docs as a native-first cookbook | https://daisyui.com/components/ | Verified behavior; MIT per repo |
| Uiverse | 3,000+ community HTML/CSS and Tailwind elements (buttons, loaders, toggles, cards); Galaxy repo archive | Single-element ideas only; quality and accessibility vary, so check focus states and contrast | https://uiverse.io/ | Search: MIT; 403 to the fetcher |
| Untitled UI | Figma kit plus React components (React Aria + Tailwind v4) and 1,100+ free SVG icons | The free icon set is usable as one consistent family (rule 12); components need React | https://www.untitledui.com/ | Verified. Free and PRO tiers (one-time) |
| Preline UI | Tailwind components plus 27 headless vanilla JS plugins: Advanced Datepicker, ComboBox, Range Slider, Carousel, Stepper, DataTable, Strong Password, PIN Input, Scrollspy | Strongest vanilla plugin set for datepickers and range sliders if a library is allowed | https://preline.co/ | Verified via GitHub: MIT plus Preline UI Fair Use License; Pro paid |
| Web Awesome | Successor to Shoelace: 50+ framework-free web components, themes and utilities, loaded from a CDN autoloader | Drop-in components (rating, slider, dropdown, tooltip) for a no-build site; check each against APG | https://webawesome.com/ | Verified. Free open-source core; Pro components, patterns and themes paid |

### 1.3 Pattern and research resources

| Source | Good for | How to use it | URL | Notes |
|---|---|---|---|---|
| WAI-ARIA Authoring Practices (APG) | 30 patterns, each with a keyboard and ARIA spec and working examples | Specify every custom widget against its APG page; the examples used below are disclosure navigation, disclosure FAQ, date picker dialog, combobox date picker, carousels with buttons or tabs, multi-thumb slider | https://www.w3.org/WAI/ARIA/apg/patterns/ ; examples https://www.w3.org/WAI/ARIA/apg/example-index/ | Verified |
| Laws of UX | 30 named principles (Fitts, Hick, Jakob, Doherty under about 400ms, Peak-End, Serial Position, Von Restorff, Postel) | Name the law behind a layout decision in the critic notes | https://lawsofux.com/ | Verified |
| GoodUI | A/B test library (676+ tests), patterns grouped by screen and metric (73 ecommerce sales, 55 SaaS signup, 60 lead-gen), leaks from big companies, an MCP | Treat as hypotheses (sticky CTA, fewer form fields, testimonials placement); effect sizes are behind membership | https://goodui.org/ | Verified |
| Baymard Institute | Large-sample ecommerce and travel usability research; annotated example galleries (added-to-cart, size guide, date picker, time booking) | Free pages give the headline finding; the guidelines are Premium. Quote only what the free page says | https://baymard.com/ | Verified and search (paywalled) |
| Nielsen Norman Group | Evidence-based articles (carousels, auto-forwarding, hamburger, date input, mega menus) | The default citation for "why not" decisions | https://www.nngroup.com/ | Verified for the carousel articles |
| ui-patterns.com | Long-running pattern library: getting input, navigation, data, onboarding, plus persuasive patterns | Vocabulary for the "persuasive" patterns to keep honest (scarcity and loss aversion are dark-pattern risks) | https://ui-patterns.com/patterns | Verified; active in 2026 |

---

## 2. Component patterns for vanilla HTML/CSS/JS static sites

Generic component states, focus rings, form rules and async states are in patterns.md and are not repeated here. Each pattern lists the nine states the brief asked for; "n/a" means the state does not exist for that component, which is itself a decision.

### 2.0 Platform support to build on (web-features explorer, caniuse and web.dev, 2026-11-16)

| Feature | Status | Use in templates |
|---|---|---|
| `popover` attribute | Baseline newly available, 2025-01-27 (Chrome 116, Firefox 125, Safari 17) | Dropdowns, guest pickers, filter sheets, light-dismiss menus |
| Invoker commands (`commandfor`, `command="show-modal"`, `"close"`, `"toggle-popover"`) | Baseline newly available, 2025-12-12 (Chrome 135, Firefox 144, Safari 26.2) | Open and close dialogs and popovers with no JS; keep a 6-line fallback (2.15) for older Safari |
| `<details name>` (exclusive accordion) | Baseline 2024-09-03 (Chrome 120, Firefox 130, Safari 17.2) | Only where one-open-at-a-time helps (size guide tabs, long FAQ); not the FAQ default |
| `::details-content` | Baseline newly available, 2025-09-16 (Chrome 131, Firefox 143, Safari 18.4) | Style and animate disclosure bodies |
| `interpolate-size: allow-keywords` | Limited: Chrome 129+ only | Animating to `height: auto`; elsewhere the panel simply snaps open |
| `<dialog closedby="any">` | Limited: Chrome 134, Firefox 141, **no Safari** | Feature-detect; handle backdrop clicks yourself |
| View Transitions, same-document | Baseline newly available, 2025-10-14 (Chrome 111, Firefox 144, Safari 18) | Thumbnail-to-lightbox, filter reorder, tab panels |
| View Transitions, cross-document (`@view-transition`) | Limited: Chrome 126, Safari 18.2, **no Firefox** | Page-to-page polish only, inside `prefers-reduced-motion: no-preference` |
| CSS anchor positioning | Announced Baseline in January 2026 (Firefox 147); caniuse now shows partial in Chrome and Firefox, full only in Safari 27; web-features says limited | Always ship a non-anchored fallback position |
| Customizable select (`appearance: base-select`) | Limited: Chrome 135, Safari 27, **no Firefox** | Enhancement only; the native select still works |
| `::scroll-button()`, `::scroll-marker` (CSS carousels) | Limited: Chrome 135 only | Never the only carousel controls |
| Scroll-state container queries | Limited: Chromium only (explorer lists Chrome 144) | "Stuck" header styling as an enhancement |
| `hidden="until-found"` | Limited: Chrome 102, Firefox 148, no Safari | Custom accordions whose text should be findable with Ctrl+F |
| `field-sizing: content` | Baseline newly available, 2026-06-16 (Chrome 123, Firefox 152, Safari 26.2) | Auto-growing "special requests" textareas |
| `:user-invalid`, `:user-valid` | Baseline widely available, 2026-05-02 | Error styling only after the person has interacted |
| `interestfor` (interest invokers) | Limited: Chrome 149 only | Do not use yet; hover cards need a click path anyway |
| `popover="hint"` | Limited: Chrome 151, Firefox 153, no Safari | Do not use yet |
| `<input type="date">` | Baseline widely available (in every engine since April 2021) | Single dates and simple ranges; caveats in 2.6 |
| `HTMLInputElement.showPicker()` | Baseline widely available (since September 2022) | A calendar button beside a typed field; needs a user gesture and throws in cross-origin iframes |
| Temporal | Limited: Chrome 144, Firefox 139, no Safari | Use `Intl.DateTimeFormat` with `timeZone` instead |

### 2.1 Navigation (desktop and mobile)

- **Use when:** every template. Pick the layout from layout.md > Navigation patterns. This entry covers behavior.
- **Anatomy:** `<header>` holding the logo link (to home), `<nav aria-label="Primary">` with a list of 3-6 links, at most one primary CTA (the vertical's main action: "Book a table", "Book a class", "Shop", "Get a demo"). For venues add a utility row: phone, hours status (2.20), language. Mobile: a "Menu" button that opens the same links.
- **States:** default; hover (underline or ink shift, not a color-only change); focus-visible (ring at 3:1); active (pressed); current page (`aria-current="page"` plus a visible marker); disabled n/a (remove dead links rather than grey them); loading n/a; empty n/a; error n/a; success n/a. Menu button: closed and open (`aria-expanded`).
- **Accessibility:** site navigation is a **disclosure of links, not `role="menu"`**. Submenus use buttons with `aria-expanded` and open on click or Enter, never hover alone. Escape closes and returns focus. Add a skip link to `<main>`, and set `scroll-padding-top` to the sticky header height so focused targets are never hidden (WCAG 2.4.11). APG: disclosure navigation https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ (variant with top-level links: `disclosure-navigation-hybrid/`).
- **Build:** for a short mobile menu, a disclosure button toggling a list that stays in the page flow. For a full-screen menu, use `<dialog>` with `showModal()` (it makes the page behind inert and handles Escape) opened by `<button commandfor="site-menu" command="show-modal">`. For desktop dropdowns, `popover` gives light dismiss and top-layer stacking; keep the disclosure semantics on the trigger. Switch to the menu button at the width where the links stop fitting (layout.md). Use cross-document View Transitions only inside `@media (prefers-reduced-motion: no-preference)`.
- **Seen:** Chambres d'Amis puts its whole utility set in the nav (Our menu, Wine list, Private dining, Practical, Book your table, Gift vouchers). Atera has a top utility bar with "Gift voucher" and "Book now". Wiz adds an "Under attack?" link for urgent visitors, an idea that transfers to emergency plumbers and clinics ("Emergency? Call now").
- **Slop to avoid:** a floating glass pill on every site; a hamburger on desktop; vague labels ("Solutions", "Resources") over thin pages; hover-only mega menus; `role="menu"` on site links; a mobile menu with no focus management; two CTAs with one intent.

### 2.2 Heroes

- **Use when:** every page has one; choose the pattern from layout.md > Hero patterns. Vertical rule: **venues and services put utility in the first viewport** (book, hours status, location), commerce shows real products with prices, SaaS shows the product.
- **Anatomy:** a specific headline (rule 9), one supporting line, one primary CTA, real media (rule 6), and for venues a status line ("Open now, kitchen closes 22:00").
- **States:** CTA default, hover, focus-visible, active; disabled n/a; loading: hero image with `fetchpriority="high"`, never `loading="lazy"`, a background color sampled from the photo as placeholder, and `width`/`height` set; video hero: playing, paused (a visible pause button, WCAG 2.2.2), and poster-only under `prefers-reduced-motion`; empty n/a; error: image fails, so alt text over the solid placeholder color keeps the headline legible; success n/a.
- **Accessibility:** the headline is the page `<h1>`; text over imagery sits on a scrim at 4.5:1; video is muted, with `playsinline` and a labelled pause control.
- **Build:** `<picture>` with an art-directed mobile crop; `min-block-size: 100dvh` only when the content fits.
- **Seen:** good, specific headlines: Tegra "A stronger interior starts here"; Zeyra Glow "Body care you'll actually keep using"; Bauhaus Clock "Turn waiting into watching."; Oath Biome "Life depends on soil." Delta Cafés uses a numbered three-slide hero slideshow, and NN/g's finding that later frames go unseen applies (2.9).
- **Slop to avoid:** a pill badge, gradient headline text, two equal buttons and a glow; "Scroll to discover" cues (rule 13); hero slideshows; unsourced superlatives ("Award-winning") with no award named.

### 2.3 Menus and price lists (restaurant, cafe, salon, spa, clinic fees)

- **Use when:** the business sells a list of items or services with prices: dishes, drinks, treatments, haircuts, consultations, classes.
- **Anatomy:** a menu note once at the top (currency, "service included", when it was last updated); section headings (Starters, Mains; Cuts, Colour); per item a name, an optional short description, the price, and for services the duration ("45 min") and an honest "from" price where it varies. Dietary or allergen markers are short text codes with a visible legend. A sticky row of category links for long menus. A separate wine or drinks list page when it is long (Chambres d'Amis splits "Our menu" and "Wine list").
- **States:** default; hover only on interactive parts (category links, an "Add" button if ordering exists); focus-visible on category links; active: the current section's link gets `aria-current="true"`, set by an IntersectionObserver as sections scroll past; disabled: "Sold out today", written as text, never shown by strikethrough alone; loading: none for static HTML, and if the menu comes from a JSON feed, skeleton rows at real widths; empty: "Today's menu is posted at 11:00" with the phone number; error: feed failed, so show the last published menu with its date; success n/a.
- **Accessibility:** real HTML text, never an image or PDF only. Each section is a `<section aria-labelledby>` holding a `<ul>`; the item name can be an `<h3>` so screen reader users can jump between dishes. Draw dotted leaders with a CSS border on a spacer, never with typed dots that get read aloud. Dietary codes get visually hidden expansions ("V, vegetarian"), because an `abbr` title never appears on touch. Price as text ("24"), with the currency stated once in the menu note. No APG pattern applies; use https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ only if categories really are tabs (keep them as in-page links by default).
- **Build:** a flex row of name and price with `gap`; `font-variant-numeric: tabular-nums` on prices and durations (rule 18); category links in a horizontal scroller with `scroll-snap-type: x proximity` on mobile; `scroll-margin-top` on sections. Keep the menu data in one structured list so the page, any print view and the JSON-LD `Menu` markup all come from it.
- **Evidence:** "PDFs are slow on mobile and hard to update" is practitioner consensus in restaurant-industry sources. I found no NN/g study on it, so don't cite one.
- **Seen:** Atera mentions an "exclusive spa menu" but shows no treatments or prices on its home page; spa and salon templates should fix exactly that gap.
- **Slop to avoid:** PDF-only menus; prices as "$XX"; mixed decimals; emoji or illustrated dietary icons (rule 12); a script font on every item; "Chef's pick" badges on half the items (rule 1); centered menus that break price alignment.

### 2.4 Pricing tables (SaaS, agency packages, memberships)

- **Use when:** see layout.md > Pricing patterns for the layout choice (three tiers, single price, calculator, matrix, enterprise row). This entry adds the behavior.
- **Anatomy:** a billing-period choice (only if both prices really exist); per plan a name, the price with period, what is included, one CTA; the full comparison as a `<table>`.
- **States:** default; hover and focus-visible on the period options and CTAs; active: the checked period; disabled: a "Current plan" CTA (logged-in contexts only, with the reason); loading: prices fetched for region or currency get a skeleton at the final width, never a "$0"; empty n/a; error: "Prices couldn't load. See the full price list" with a link; success n/a.
- **Accessibility:** the monthly/annual choice is **a radio group in a `<fieldset>`** (two options, one choice), not a switch (NN/g reserves switches for settings that take effect immediately). Price changes are announced by the radio change itself, so no live region is needed. Comparison tables use `<th scope>`, sticky header cells and words where nuance matters. APG: https://www.w3.org/WAI/ARIA/apg/patterns/radio/ , https://www.w3.org/WAI/ARIA/apg/patterns/table/
- **Build:** subgrid rows so price, features and CTA align (layout.md); swap prices with no count-up animation; show both monthly and billed totals honestly ("$16 a month, billed $192 yearly").
- **Seen:** Bauhaus Clock puts the price in the CTA label ("Buy now, $19"), which is clear, but the same page says a licence covers "3 Macs" and, in the FAQ, "unlimited Macs". Keep plan facts in one data source that renders every mention.
- **Slop to avoid:** a glowing middle card with an invented "Most popular" pill; fake strikethrough anchor prices; "Contact us" on every tier; a switch for billing period with no visible labels.

### 2.5 Booking and reservation widgets (restaurant, salon, clinic, fitness class)

- **Use when:** the vertical's main conversion is a time slot. On static templates the real booking almost always runs on a provider, so the widget is either a **link-out** or a **pre-booking form that hands off** (prefilled query parameters) or sends a request.
- **Anatomy:** party size or service (native `<select>`, with "9+ guests, call us" as the last option for restaurants); date (`<input type="date" min>`); time slots as a radio group that appears once a date is chosen; contact fields with autocomplete (patterns.md > Forms); special requests (`<textarea>` with `field-sizing: content`); a submit label that restates the request ("Request a table for 4, Fri 21 Nov, 19:30"). State plainly whether this is **instant confirmation or a request**.
- **States:** default; hover; focus-visible; active (slot checked); disabled: past or full slots shown as unavailable with the reason in text ("Full"), and the whole widget closed on closed days ("Closed Tuesdays"); loading: fetching slots shows skeleton chips at the slot grid's size, with `aria-busy`; empty: "No tables on Fri 21 Nov. Try Sat 22 Nov (6 times) or join the waitlist", with buttons; error: "Couldn't load times. Call 056 22 45 11", keeping all entered values; success: the form is replaced in place by a summary, what happens next ("We'll confirm by SMS within 2 hours") and an add-to-calendar `.ics` download.
- **Accessibility:** slots sit in a `<fieldset><legend>Time</legend>` with arrow-key movement (native radios). Announce the slot count in a polite live region after loading ("6 times available"). Never move focus automatically when slots appear. APG: https://www.w3.org/WAI/ARIA/apg/patterns/radio/ ; date entry: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
- **Build:** without a backend, post to a form endpoint or link to the provider. When linking out, say so in the label or next to it ("Book on our booking site", with an external-link icon from the page's one family). Label sample availability "Sample data" in templates.
- **Seen:** Atera's "Book now" goes to an external booking site; Chambres d'Amis repeats one label, "Book your table", in the nav and under the tagline; Core Atelier Pilates (Awwwards HM, March 2026) was praised by the jury for a "smooth booking experience".
- **Slop to avoid:** fake real-time availability; "Only 2 tables left!" scarcity that is not real (a dark pattern, and an FTC and EU risk); calendar-only date entry; div-based time pickers; a booking modal on page load; "Book now" leading to a generic contact form without saying so.

### 2.6 Availability search with a date range (hotel, rental, events)

- **Use when:** stays and rentals. Choose the build by the data: **search, then results** (hotels, where availability is shown on the results page) can use two native date inputs; **per-night availability** (rentals with blocked nights, minimum stays, changeover days) needs a range calendar.
- **Anatomy:** check-in, check-out, guests (adults and children in a popover with steppers), Search; a live summary ("Thu 4 to Sun 7 Dec, 3 nights, 2 adults"); results URL carrying the state (`?checkin=2026-12-04&checkout=2026-12-07&adults=2`).
- **Native date input caveats (MDN):** the shown format follows the browser's locale, but `value` is always `yyyy-mm-dd`; only `min`, `max` and `step` are supported, so **arbitrary dates can't be disabled** and there is no range highlighting; validation covers format and bounds only; the picker looks different in each browser and OS; Chrome renders the input's internals in a way you can't style, so put icons on a sibling element. Always validate again on the server.
- **States:** default (labels "Check-in" and "Check-out" with a format hint); hover on days; focus-visible on the focused day (roving tabindex); active: start and end selected plus the days in range; disabled: past or booked nights, marked `aria-disabled` with the reason in text ("Booked", "Min. 3 nights from Fri"); loading: fetching availability renders the month frame with `aria-busy`; empty: "No availability in December. Next open: 12 to 15 Jan", with a button; error: "Check-out must be after check-in" beside the field, or a network failure with retry; success: the summary line plus Search enabled.
- **Accessibility:** a custom calendar follows the APG date picker dialog: a grid, arrow keys by day, Page Up and Page Down by month, Home and End for the week, Escape to close, and the selected date announced in words. Keep typed entry. APG: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ and https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/ ; React Aria's RangeCalendar behavior is the reference for touch.
- **Evidence:** Baymard (free page): when a calendar does not communicate availability accurately, users spend extra effort verifying it, which leads to frustration and abandonment.
- **Build (native path):**

```js
// Keep check-out after check-in; dates are computed in the property's time zone.
const form = document.querySelector('#stay');
const inEl = form.elements.checkin, outEl = form.elements.checkout;
const tz = 'Europe/Ljubljana';
inEl.min = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date()); // yyyy-mm-dd
const nextDay = el => new Date(el.valueAsNumber + 864e5).toISOString().slice(0, 10); // valueAsNumber is UTC midnight
inEl.addEventListener('change', () => {
  if (!inEl.value) return;
  outEl.min = nextDay(inEl);
  if (!outEl.value || outEl.value < outEl.min) outEl.value = outEl.min; // yyyy-mm-dd compares as text
});
```

- **Slop to avoid:** a two-month overlay that covers the inputs on mobile; fields that refuse typing; "Check availability" that opens an email form; "12 people are looking at this" counters; nightly prices in calendar cells that are not real.

### 2.7 Galleries and lightboxes (hotel rooms, salon work, portfolio, real estate, food)

- **Use when:** visual proof matters and people want to look closer.
- **Anatomy:** a grid of thumbnails, each `<a href="large.jpg">` around an `<img>` with real alt text, so it works without JS. JS enhances the links to open a `<dialog>` lightbox with the image, caption, "3 of 12" counter, previous and next buttons, and a close button.
- **States:** thumbnail default, hover (an opacity or overlay shift; scale at most 1.02), focus-visible, active; lightbox loading: the low-res thumbnail scaled up, with a spinner only after 300ms; error: "This photo didn't load. Open the original", with a link; empty: hide the section, never show "Photos coming soon" publicly; disabled: previous at the first photo (or wrap around, and say so); success n/a.
- **Accessibility:** `showModal()` makes the page behind inert and handles Escape; focus starts on the close button or the image region and returns to the thumbnail on close; the dialog's label updates ("Photo 3 of 12: Superior double, garden view"); left and right arrows move between photos. Swipe is an enhancement with buttons always visible. APG: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- **Build:** a modal dialog does not stop the page scrolling behind it, so add `html:has(dialog[open]) { overflow: hidden }` and `overscroll-behavior: contain`. Backdrop clicks: `closedby="any"` is not in Safari, so close when `event.target === dialog`. Preload the next image. Use a same-document View Transition for the thumbnail-to-full morph, setting `view-transition-name` on click only, and skip it under reduced motion. Give thumbnails `loading="lazy"` with `width` and `height`.
- **Seen:** Vander Hotel is tagged Gallery and Photographic by Awwwards; Spyker pairs its motto section with a heritage image gallery.
- **Slop to avoid:** captions that appear only on hover; tilted polaroid collages (rule 13); auto-playing slideshows; no close button on mobile; images without dimensions (layout shift).

### 2.8 Filters and sorting (listings, menus, portfolio, shop, resources)

- **Use when:** see patterns.md > Filters and > Search and filter. This entry adds the static-site version for catalogs under about 200 items, filtered in the browser.
- **Anatomy:** a `<form>` of checkbox and radio groups (fieldsets with legends), a result count in a live region, removable applied-filter chips, "Clear all", and a "Sort by" native `<select>`.
- **States:** default; hover; focus-visible; active (checked or applied chip); disabled: an option with zero results, shown with "(0)" or hidden; loading n/a for in-page data (only remote data needs it); empty: "No villas with a pool and 4+ bedrooms in March. Remove 'Pool' (3 results)", with the remove button; error n/a for in-page data, or the remote failure message; success: the new count announced ("12 villas").
- **Accessibility:** native inputs; count changes in `role="status"`; never move focus while filtering; chips are buttons named "Remove filter: Pool". APG: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/ , https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/ (price range, paired with typed inputs)
- **Build:** items carry `data-*` attributes; filtering toggles the `hidden` attribute; state is synced with `URLSearchParams` and `history.replaceState` so links and the back button work; reorder inside `document.startViewTransition()` where supported, never under reduced motion. Phones get a sheet with "Show 12 results" (patterns.md).
- **Seen:** Royal Sites of Ireland filters its resources with a short chip row (All, Book, Podcast, Article, Video), the right size for nonprofits and education. Made Thought uses sector pages (Beauty, Culture, Hospitality, Fashion, Place) as its work filter and gives its search a clear button and a "no results" message.
- **Slop to avoid:** chips as decoration; filters that reset on back; every tap reloading on mobile; a bouncing grid reflow.

### 2.9 Carousels, and when they are acceptable

- **Acceptable:** (1) a product or room image gallery on a detail page, moved by the user; (2) a browsable row of peers on mobile where the next item visibly peeks out and the full set is also reachable elsewhere; (3) a gallery inside a lightbox. **Not acceptable:** rotating hero promos, three testimonials that fit in a row, or anything carrying critical information.
- **Evidence:** NN/g ("Designing Effective Carousels", reviewed August 2026): at most 5 frames; show the frame count and make the current one obvious; keep controls inside the carousel; frame buttons should differ from each other (dots are a weak cue); don't auto-advance on mobile or for ad-like content (animated ads were looked at 27% of the time); allow about 3 words per second when anything rotates. NN/g's auto-forwarding study (2013): a discount in a rotating panel was visible about 20% of the time, and the participant concluded the site had no deals. WCAG 2.2.2 requires pause, stop or hide for automatic motion lasting more than 5 seconds.
- **Anatomy:** a labelled region, a scrolling track, slides, previous and next buttons, a position indicator ("2 of 5").
- **States:** default; hover (buttons); focus-visible (buttons; the track itself gets `tabindex="0"` and a label when its slides hold nothing focusable); active (current slide indicator); disabled: previous on the first slide and next on the last; loading: lazy images inside boxes with `aspect-ratio` reserved; empty: with 0 or 1 items, render a plain image with **no controls**; error: a failed image keeps its box and alt text; success n/a.
- **Accessibility:** APG carousel: a region with `aria-roledescription="carousel"`; slides as `role="group"` with `aria-roledescription="slide"` and `aria-label="2 of 5"`; any rotation control comes first in tab order. APG: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/ (examples `carousel-1-prev-next/`, `carousel-2-tablist/`)
- **Build:** CSS scroll-snap (`scroll-snap-type: x mandatory; scroll-snap-align: start; overflow-x: auto`) plus real buttons; `::scroll-button` and `::scroll-marker` are Chrome-only, so add them on top at most.

```js
const track = carousel.querySelector('.carousel__track');
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
carousel.querySelector('[data-next]').addEventListener('click', () => track.scrollBy({ left: track.clientWidth, behavior: smooth }));
carousel.querySelector('[data-prev]').addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior: smooth }));
// An IntersectionObserver on the first and last slides sets each button's disabled state and the "n of N" text.
```

- **Seen:** Little Website Co.'s testimonial and work carousels answer arrow keys; Wiz runs its 4-step explainer and its testimonials as carousels and uses real tabs for the AI sections; Spyker ships a news carousel reading "Showing slide 1 of 1".
- **Slop to avoid:** an auto-rotating hero; dots as the only navigation; a carousel with one slide; testimonial carousels.

### 2.10 Forms with validation (contact, quote, enquiry, newsletter)

- **Use when:** see patterns.md > Forms, which covers labels, timing, messages, input types and the error summary. Additions for 2026 static templates:
- **Anatomy:** visible labels, hints, an error slot per field, an error summary on submit, a specific submit label ("Request a quote", "Send enquiry").
- **States:** default; hover; focus-visible; active; disabled only for real reasons (submit is never disabled to signal invalid input); loading: the submit keeps its width, shows a spinner, and blocks double presses; empty: required fields are not flagged until submit or until they have been interacted with; error: inline plus the summary, every value kept; success: the form is replaced in place by a confirmation that says what happens next and how fast ("We reply within one working day").
- **Accessibility:** `aria-describedby` for hints and errors, `aria-invalid` on error, the summary focused with links to the fields. APG: https://www.w3.org/WAI/ARIA/apg/patterns/alert/ for the summary's announcement. GOV.UK patterns (cited in patterns.md) remain the copy reference.
- **Build:** style errors with `:user-invalid` (now Baseline widely available), which replaces JS "touched" flags; keep `novalidate` and write the messages yourself through the Constraint Validation API (`checkValidity()`, `setCustomValidity()`); use `field-sizing: content` for message boxes. On static hosting, post to a form endpoint and handle its failure honestly. Offer a WhatsApp or `tel:` fallback where the vertical expects it (Tegra prefills a WhatsApp quote message).
- **Seen:** Tegra's contact form has distinct success and error messages. Made Thought shipped its newsletter block with the placeholder text "Newsletter content here".
- **Slop to avoid:** placeholder-only labels; a submit disabled until valid; red borders with no text; "Submit"; a success toast that vanishes while the form clears.

### 2.11 Testimonials and reviews (honest sourcing)

- **Use when:** real, attributable praise exists. With none, ship the section **empty in the template with a labelled slot**, never invented quotes (rule 9).
- **Legal floor:** the FTC rule announced 14 August 2024 (in force October 2024) bans creating, buying or selling fake consumer reviews and testimonials, **including AI-generated ones**; bans buying reviews and undisclosed insider reviews; and bans misrepresenting that the reviews shown are most or all of them when negative ones were suppressed. Civil penalties apply per violation (about $51,744 in 2024, adjusted for inflation). https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials
- **Anatomy:** quote (3 lines at most, per layout.md), full name or a name and town, role and company for B2B, date, a source link (Google, Tripadvisor, Trustpilot or a case study), a rating only if the source has one. An aggregate rating states the value, count, platform and date ("4.6 from 312 Google reviews, Nov 2026") and links to the source.
- **States:** default; hover and focus-visible on source links; active n/a; disabled n/a; loading: static sites take a dated snapshot of reviews at build time rather than an API call, and with a live widget, skeleton cards; empty: new businesses show "Leave us a Google review", linked; error: widget failed, so the dated snapshot stays; success n/a.
- **Accessibility:** `<figure><blockquote>...</blockquote><figcaption>` with a `<cite>` for the source; star ratings carry text ("4 out of 5"); no auto-rotation.
- **Seen:** Wiz pairs named analyst reports (Forrester, IDC, Gartner Peer Insights) with ratings ("4.7/5 from 916 reviews"), but its home page did not name the platform behind the ratings in the captured text. Name it.
- **Template rule:** sample reviews get a visible "Sample review, replace with a real one" label in the template source and preview.
- **Slop to avoid:** six identical five-star cards; stock headshots; "John D."; ratings with no count or source; undated quotes; testimonial carousels.

### 2.12 FAQ

- **Use when:** questions remain after answering doubts inline where they arise (layout.md > Layout family rotation). Group past about 10 questions.
- **Anatomy:** `<details>` and `<summary>`, with the question in customer words inside a heading (`<summary><h3>`) so heading navigation works; short answers that link to policy pages.
- **States:** collapsed and expanded; hover; focus-visible; active (pressed); disabled n/a; loading n/a; empty: no FAQs, no section; error n/a; success n/a. Add a "Was this helpful?" control only if it is wired to something.
- **Accessibility:** native disclosure semantics. Prefer independent panels; `name` (exclusive) closes the panel a visitor may be comparing against. APG: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-faq/ and https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
- **Build:**

```css
details::details-content { block-size: 0; overflow: clip;
  transition: block-size .2s ease-out, content-visibility .2s allow-discrete; }
details[open]::details-content { block-size: auto; }
@supports (interpolate-size: allow-keywords) { :root { interpolate-size: allow-keywords; } } /* Chromium only; others snap open */
@media (prefers-reduced-motion: reduce) { details::details-content { transition: none; } }
```

  For custom accordions whose hidden text must be findable with Ctrl+F, use `hidden="until-found"` (not in Safari). **SEO:** since August 2023 Google shows FAQ rich results only for well-known government and health sites (https://developers.google.com/search/blog/2023/08/howto-faq-changes), so FAQ markup is optional, not a selling point.
- **Slop to avoid:** padding questions ("Why is your product amazing?"); three short answers hidden in accordions; plus and minus icons from another icon family; FAQ schema stuffing.

### 2.13 Footers

- **Use when:** every page; layout from layout.md > Footer patterns (minimal legal row, sitemap, contact and hours, oversized wordmark).
- **Anatomy:** `<footer>` (contentinfo); for local businesses the name, address and phone identical to their Google Business Profile, in an `<address>`; hours or a link to them (2.20); the legal entity; privacy and terms; "Cookie settings" only if a consent tool exists; a newsletter field only if a newsletter exists.
- **States:** links default, hover, focus-visible, active; disabled n/a; newsletter loading ("Subscribing..."), error (inline), success ("Check your inbox to confirm"); empty n/a; links all lead to real pages.
- **Accessibility:** link text at 4.5:1; `tel:` and `mailto:` links named in full; social links named ("Instagram") rather than icon-only without labels.
- **Seen:** Atera and OFFF Forum keep a "Manage cookies" control reachable after the first choice. Made Thought's footer shows London and New York clocks, captured static at 00:00:00, which is both a rule 13 embellishment and a broken state.
- **Slop to avoid:** five columns for a six-page site; social icons for dormant accounts; clocks, version strings and "Made with love" lines.

### 2.14 Cookie notices

- **Default for templates: no banner.** Storage strictly necessary for a service the visitor asked for (a cart, a booking session) needs no consent under EU ePrivacy rules. Ship templates with no non-essential cookies, cookieless analytics, and click-to-load embeds for maps and video (2.17). This is not legal advice; the client confirms with their adviser.
- **When a banner is needed:** CNIL expects "Refuse all" at the same level and in the same format as "Accept all" (enforced, for example the €150M Google fine). The EDPB cookie banner taskforce (January 2023) recorded that most authorities treat a missing reject option on the first layer as a violation, that pre-ticked boxes are invalid, and that deceptive contrast is a concern. In the UK, the Data (Use and Access) Act 2025 added a consent exemption for analytics used only for statistics (in force 5 February 2026). It does not cover third-party providers that reuse the data, so confirm against the ICO's guidance.
- **Anatomy:** a non-modal bottom banner (`<section aria-label="Cookie choices">`), one plain sentence, three equal buttons ("Accept all", "Reject all", "Choose"), and settings in a `<dialog>` where non-essential categories are off by default and the necessary category is shown on and locked with its reason.
- **States:** default; hover; focus-visible; active; disabled: the necessary toggle, with "Always on: needed for your booking"; loading n/a; empty n/a; error: "Couldn't save your choice, so we've treated it as Reject"; success: the banner closes and the choice is remembered, with "Cookie settings" in the footer to reopen it.
- **Accessibility:** the banner must not cover focused elements (WCAG 2.4.11), so add `scroll-padding-bottom` equal to its height; never trap focus; buttons are real buttons. APG: https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/ (region); the settings view uses https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- **Seen:** OFFF Forum gives equal weight to "Allow all cookies", "Allow necessary cookies" and "Manage cookies", with categories (Necessary, Analytics, Preferences, Marketing, Security) and "Confirm my choice". Atera offers Accept and Decline side by side.
- **Slop to avoid:** a modal wall with only "Accept"; reject hidden on a second layer; low-contrast reject buttons; a banner on a site that sets no cookies; a banner covering the booking button on mobile.

### 2.15 Cart drawer (DTC, cafe retail, boutique)

- **Use when:** shoppers add several items. For one-product stores, link straight to checkout instead (Bauhaus Clock uses one "Buy" button to an external checkout).
- **Anatomy:** a modal `<dialog>` docked to the inline end, with a title ("Your bag, 2 items"); line items (thumbnail, name, variant, unit price, quantity stepper with buttons and a text input with `inputmode="numeric"`, Remove); a subtotal in tabular figures; a delivery note only if true ("€12 away from free delivery"); a primary checkout button stating the amount ("Checkout, €86.00"); "Continue shopping" as secondary.
- **Evidence:** Baymard (free page): after an add, people want to keep shopping, check the cart or check out, whatever the format, and unclear paths made test participants struggle. Overlays that say too little about the just-added item cost confidence; good ones let people check the item and the key order details.
- **States:** default; hover; focus-visible; active; disabled: minus at quantity 1 becomes Remove, and an unavailable variant explains itself; loading: a line item updating keeps its row with a spinner in the quantity and no layout shift; empty: "Your bag is empty" plus one action back to products (Zeyra Glow: "Shop our products"); error: "Only 2 left in M, so your quantity is now 2", or a network failure that keeps the item; success: the Add button briefly reads "Added", the live region says "Added Glow Nila Body Cream. Bag: 2 items", and removals offer Undo.
- **Accessibility:** modal dialog semantics with focus on the title, Escape closing and focus returning to the trigger; the live region sits outside the dialog. APG: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ , https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
- **Build:**

```html
<button type="button" commandfor="cart" command="show-modal" aria-haspopup="dialog">Bag (2)</button>
<dialog id="cart" class="drawer" aria-labelledby="cart-title">
  <h2 id="cart-title" tabindex="-1">Your bag, 2 items</h2>
  <button type="button" commandfor="cart" command="close">Close</button>
  <!-- line items, subtotal, checkout -->
</dialog>
<script>
  if (!('commandForElement' in HTMLButtonElement.prototype)) { // fallback for pre-2025 engines
    document.addEventListener('click', e => {
      const b = e.target.closest('button[commandfor]'); if (!b) return;
      const d = document.getElementById(b.getAttribute('commandfor'));
      b.getAttribute('command') === 'show-modal' ? d.showModal() : d.close();
    });
  }
</script>
```

  Keep the cart in `localStorage` and hand off to the commerce provider's checkout. Use `overscroll-behavior: contain` on the drawer body.
- **Seen:** Oath Biome's cart shows free-shipping progress and an empty state; Zeyra Glow uses a slide-out cart with a counter.
- **Slop to avoid:** auto-opening on every add with no way to keep browsing; invented free-shipping thresholds; upsell carousels pushing the checkout button below the fold; `type="number"` quantity fields that change on scroll.

### 2.16 Size guide (fashion, footwear, uniforms)

- **Use when:** sized products. Baymard (search, paywalled): 83% of apparel sites do not provide sufficient sizing information; put the size guide link next to the size selector, and link to customer service from inside the guide; 36% of tested sites lacked a size finder; 39% of participants found out only on the product page that their size was unavailable, so filter by stock in listings.
- **Anatomy:** a "Size guide" button beside the size radio group opening a `<dialog>`, or a disclosure on mobile, holding a measuring guide, a size chart `<table>`, a unit choice (cm or in, defaulting by locale), fit notes ("Model is 178 cm and wears M"), conversions (EU, UK, US) and a contact link.
- **States:** default; hover; focus-visible; active (checked size and unit); disabled: sold-out sizes stay visible as "M, sold out" with "Email me when it's back"; loading: checking stock dims the sizes with the selector visible; empty: one-size products hide the guide; error: stock check failed, so allow selection and confirm at cart; success: "Size M selected", and "Recommended: M" only if a real size finder exists.
- **Accessibility:** sizes are radios in a `<fieldset><legend>Size</legend>`; the chart is a real table with `<th scope>`; the unit choice is a radio group. APG: https://www.w3.org/WAI/ARIA/apg/patterns/table/ , https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- **Slop to avoid:** a size chart as an image; inches only; "Fits true to size" with no measurements; a guide that hides the size selector so shoppers can't compare.

### 2.17 Maps and location blocks

- **Use when:** any business with a place: restaurant, cafe, salon, clinic, gym, hotel, venue, showroom.
- **Anatomy:** an `<address>` with copyable text; "Get directions" (a maps URL that opens the native app); a `tel:` link; transit and parking notes; step-free access information; a map that is a **static image or a click-to-load embed**. Multi-location businesses list locations with hours each.
- **States:** default; hover; focus-visible; active; disabled n/a; loading: the embed box keeps its `aspect-ratio`, with the address beside it; empty n/a; error: embed blocked or offline, so the static image and the address remain; consent-pending: "Load map (shares your IP address with Google)" as a button; success n/a.
- **Accessibility:** an iframe needs a `title`; a map must never trap keyboard focus or hijack page scroll; text directions sit alongside it. No APG pattern; use https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/ for structure.
- **Build:** a facade image that swaps in the iframe on click, so no request goes to the map provider beforehand, which is privacy-friendly (consent vendors describe this pattern; it is not legal advice); `loading="lazy"` on the iframe. Never ask for geolocation on page load; offer "Find nearest" as a button.
- **Seen:** Belgrade Arbor's location section lists "What's around" with travel times, a text alternative that beats a map for decisions. ESR Bespoke links both of its locations to maps and gives hours.
- **Slop to avoid:** a full-width interactive map that swallows scroll on phones; a map with no address text; a decorative map illustration; geolocation prompts on page load.

### 2.18 Before/after (salon colour, dental, renovation, detailing, photo retouching)

- **Use when:** the value is a visible change and real, consented, identically cropped pairs exist. Clinics: health-result imagery is regulated in some jurisdictions, so add "Results vary" and confirm local rules.
- **Anatomy:** two images at the same crop and size, the "before" on top clipped to the slider position; a handle line; a native range input over the whole area; "Before" and "After" labels outside the image area.
- **States:** default (50%); hover (handle emphasis); focus-visible (ring on the visible handle); active (dragging, `cursor: ew-resize`); disabled: one image missing, so show the available one with a caption and no slider; loading: both images must load before the slider activates, with boxes reserved by `aspect-ratio`; empty n/a; error: as disabled; success n/a.
- **Accessibility:** a native range gives arrow keys, Home, End, Page Up and Page Down; label it "Before and after comparison" and set `aria-valuetext` ("72% before image shown"). APG: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- **Build:**

```html
<div class="compare" style="--pos: 50%">
  <img src="after.jpg" alt="After: kitchen with new oak cabinets" width="1200" height="800">
  <img src="before.jpg" alt="Before: original kitchen with laminate cabinets" width="1200" height="800" class="compare__before">
  <span class="compare__handle" aria-hidden="true"></span>
  <input class="compare__range" type="range" min="0" max="100" value="50" aria-label="Before and after comparison">
</div>
<style>
  .compare { position: relative; } .compare img { display: block; inline-size: 100%; block-size: auto; }
  .compare__before { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
  .compare__handle { position: absolute; inset-block: 0; inset-inline-start: var(--pos); pointer-events: none; }
  .compare__range { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; opacity: 0; cursor: ew-resize; }
  .compare:has(.compare__range:focus-visible) .compare__handle { outline: 3px solid var(--focus); }
</style>
<script>
  document.querySelectorAll('.compare').forEach(box => {
    const r = box.querySelector('.compare__range');
    r.addEventListener('input', () => {
      box.style.setProperty('--pos', r.value + '%');
      r.setAttribute('aria-valuetext', r.value + '% before image shown');
    });
  });
</script>
```

- **Slop to avoid:** an "after" the business can't produce (rule 9); AI-generated "after" images; mismatched crops or lighting; a drag-only slider; an auto-sweeping animation loop.

### 2.19 Team grids (clinic, salon, law, agency, education)

- **Use when:** people are the product: practitioners, stylists, partners, teachers.
- **Anatomy:** a real photo (consistent crop and light), name as a heading, role, credentials where clients check them (registration numbers for clinicians and lawyers), languages spoken, a short bio, and a per-person action ("Book with Ana Ribeiro"). Rank by role when the roles differ (rule 7): partners larger, staff as a list.
- **States:** default; hover and focus-visible on the person link; active; disabled: "Fully booked until 3 Dec", a real state; loading: lazy images with reserved boxes; empty: omit the section rather than show placeholder silhouettes; error: image failed, so show an initials avatar at 4.5:1; success n/a.
- **Accessibility:** `alt=""` when the name sits beside the photo (patterns.md > Avatars); bios in `<details>` or on a page of their own, never hover-only; descriptive link text. APG: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- **Build:** auto-fit grid (layout.md recipes); for 4 or fewer people, larger cards or a list.
- **Seen:** Guillaume Colombel's portfolio proves credibility with credentials (Awwwards jury since 2019, past studios); Ossa Wines uses founder and winemaker profiles as trust.
- **Slop to avoid:** stock headshots; a greyscale-to-colour hover gimmick; flip cards; invented credentials; "Meet our amazing team".

### 2.20 Opening hours with "open now"

- **Use when:** any place with hours: restaurant, cafe, salon, clinic, gym, shop, venue.
- **Anatomy:** a status line ("Open now, closes 21:00" / "Closed, opens Fri 07:00" / "Closing soon, 20:40"); a full week table (`<table>`, days as row headers, ranges in tabular figures, today highlighted); separate rows or tables per service when they differ (Atera lists bathhouse weekday and weekend hours plus café hours); holiday exceptions ("Closed 25-26 Dec"); one data source that also generates JSON-LD `OpeningHoursSpecification`, kept identical to the Google Business Profile.
- **States:** default (the table renders without JS); open; closing soon (within 30-60 min); closed with the next opening; opens later today; holiday closure; "By appointment only" when there are no fixed hours; hover and focus-visible only on a "See all hours" disclosure; loading: reserve the status line's height and fill it on load, no shift; error: JS off or time zone failure leaves the table alone; disabled n/a; success n/a.
- **Accessibility:** the status is text, with color as reinforcement only; the current day row gets `aria-current="date"`; don't put a ticking status in a live region. APG: https://www.w3.org/WAI/ARIA/apg/patterns/table/
- **Build:** compute in the business's time zone. Overnight ranges (22:00-02:00) are split across days; multi-day closures (Chambres d'Amis opens Friday to Monday only) produce "Opens Fri 18:30". Refresh every 60 s only while the page is visible.

```js
// "Now" at the business, independent of the visitor's time zone (Temporal is not in Safari yet).
function nowAt(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date());
  const get = type => parts.find(p => p.type === type).value;
  return { day: get('weekday'), minutes: Number(get('hour')) * 60 + Number(get('minute')) }; // e.g. { day: 'Fri', minutes: 1170 }
}
```

- **Slop to avoid:** status computed in the visitor's time zone; a green dot with no text; "Open 24/7" claims that are false; hours only in an image; stale holiday hours; decorative clock strips (rule 13).

---

## 3. Noteworthy real websites, 2025-2026 (idea mining, not copying)

31 sites. "Opened" means I fetched the live site; "gallery page" means the facts come from the site's Awwwards or SaaS Landing Page entry (jury description, tags, palette hex values). Fonts are named only where a gallery listed them. Dates are award dates, or the gallery front page on 2026-11-16.

| # | Site, type | URL | Seen | What to mine (layout move, type, color, interaction) | Skip or check |
|---|---|---|---|---|---|
| 1 | Delta Cafés, coffee brand and cafe culture | https://deltacafes.com/en | Opened; Awwwards SOTD 13 Nov 2026 (Bürocratik) | The coffee journey as a real 4-step sequence (Origins, Roast, Blend, Tasting); a timeline since 1961; a "Start Quiz" product finder; Barista Academy and Science Centre as education spokes | Numbered 01-03 hero slideshow; product grid repeated; shop is an external link |
| 2 | Agrumea Farm, Sicilian preserves and farm | https://www.agrumeafarm.it/en | Opened; SOTD 5 Nov 2026 (Studio K95) | Products as the first content row (catalog shelf); nav split Pantry / Production / Experience (what, how, visit) | "Scroll to discover" cue; Shop hidden in a submenu and external |
| 3 | Chambres d'Amis, restaurant, Kortrijk | https://chambresdamis.be/ | Opened; Siteinspire | Utility-first nav (menu, wine list, private dining, practical, book, vouchers); one CTA label repeated; a seasonal hero swapped in; hours (Fri-Mon) in the footer | "Dicover" typo in a CTA; booking is a link only |
| 4 | Atera, bathhouse, spa and fitness, Glasgow | https://atera.spa/ | Opened; Siteinspire | Utility bar (Gift voucher, Book now); named membership tiers (Element, Celeste) with "Apply now"; separate spa and café hours; skip link; equal Accept and Decline cookie buttons | No treatment list or prices on the home page; 8 different CTA labels (rule 10) |
| 5 | Zeyra Glow, natural body care, UAE | https://zeyraglow.com/ | Opened; Minimal Gallery | Plain, specific headline; products with real AED prices right after the hero; slide-out cart with an empty state; #HonestBeauty social block | Repeated section heading; "Scroll down" link |
| 6 | Benvenusa, Italian wine importer | https://benvenusa.com/ | Opened; Httpster | Producer-first IA: regions listed up top, a grid of producers with one-line taglines; two audiences in nav (Producers, Distributors), a trade site with no shop | Duplicate cards in the grid; no explicit CTA |
| 7 | Oath Biome, soil microbial products, public benefit corporation | https://www.oathbiome.com/ | Opened; Siteinspire | Four-word claim "Life depends on soil."; an Environments dropdown segmenting audiences (agriculture, grassland, forest, turf); cart with free-shipping progress; newsletter with interest checkboxes | Three video sections (need posters and pause) |
| 8 | MOXIE Theatre, nonprofit theatre, San Diego | https://moxietheatre.com/ | Opened; Siteinspire | Canonical nonprofit nav (Shows & Tickets, Visiting, About, Support Us, Donate); a season block with dates; a past-shows archive as proof; persistent Donate | Unsourced "Award-winning" all-caps hero |
| 9 | Josef & Anni Albers Foundation, arts nonprofit | https://www.albersfoundation.org/ | Opened; Siteinspire | Mission line "We exist to open eyes."; art browsed by material tags; anecdote "Narratives" pages; bookstore and licensing as revenue | "Learn more" as the main repeated CTA |
| 10 | Belgrade Arbor, residential and business complex | https://belgradearbor.rs/en | Opened; SOTD 17 Oct 2026 (Square43 Studio) | Nav by unit type (Residences, Business, Retail) plus Location, Amenities and "About the investor"; "What's around" with travel times; installment plan as percentages; building permit PDF as proof | Loading-percentage preloader; no unit finder or filters (a gap for the real estate template) |
| 11 | ESR Bespoke, luxury vehicle repair, Sydney (home-services analog) | https://www.esrbespoke.au/ | Opened; SOTD 23 Oct 2026 (NIGHTJAR) | Certification as the first proof (Porsche Certified Collision Centre); a grid of 13 marques routing to services; six services as a list; two locations with hours and map links | No "Book" or "Get a quote" CTA, enquiries by phone or email only; video hero with Unmute |
| 12 | Core Atelier Pilates, fitness studio | https://coreatelierpilates.com/ | Gallery page; Awwwards HM 25 Mar 2026 (Greydient Lab) | Two-color palette, blush #F7E7DE ground and espresso #25140C ink; jury: "minimal design, refined typography, and a smooth booking experience" | Booking flow not inspected |
| 13 | Essor Fitness, Swiss training studio | https://coachsportifecublens.com/ | Gallery page; HM 3 Jan 2026 (WeAreBrain) | Strict #000000 / #ffffff palette with video and transitions (Framer): performance register | Not opened |
| 14 | Ario Law Firm, Ukraine | https://ario.law/en/ | Gallery page; HM 25 May 2026 | #020202 / #FFFFFF, tagged Clean, Transitions, 3D: a bold register in a conservative vertical | Check that 3D doesn't cost load time or accessibility |
| 15 | LAVA dental, clinic, Latvia | https://lavadental.lv/en | Gallery page; HM 19 Jan 2026 (DigiComm, Reinhards) | One page "reframing dentistry as a studio experience"; deep green #031C14 with sage #AABEAF instead of clinical blue; restrained, structured motion | Parallax: needs a reduced-motion path |
| 16 | Maxima Therapy, support for neurodivergent people | https://maximatherapy.com/ | Gallery page; SOTD 7 Apr 2026 | Warm two-color palette #FDCB40 / #FD4401, flat illustration with Lottie, a designed 404 page: a non-clinical health register | Animation-heavy for its audience: offer reduced motion |
| 17 | Spyker Cars, hand-built cars and boutique | https://www.spykercars.com | Opened; SOTD 30 Oct 2026 (The Brink Agency) | "The making of XXV" detail storytelling; a boutique with real prices (€45 to €18,900) beside heritage content | News carousel with one slide; no enquiry path for the car |
| 18 | Royal Sites of Ireland, government heritage project | https://royalsites.ie/ | Opened; Siteinspire | Six site cards as the whole IA; a filterable resources list (Book, Podcast, Article, Video); UNESCO tentative-list status as proof | No explicit CTA; Visit only in the nav |
| 19 | Little Website Co., small web studio, Essex | https://littlewebsite.co/ | Opened; Minimal Gallery | Carousels that answer arrow keys; a single closing CTA "E-mail us"; services linked to dedicated pages | "Working with" logo row empty in the capture |
| 20 | Tegra, interior construction, NYC | https://www.tegra.nyc | Opened; One Page Love | Specific headline; services as a plain list; one CTA label "Request a quote"; contact form with success and error states; WhatsApp link with a prefilled quote message | About 25 project cards link to "#" |
| 21 | incident.io, SaaS incident management | https://incident.io/ | Gallery page; SaaS Landing Page, Nov 2026 | Type pair STK Bureau Sans with STK Bureau Serif; palette black, deep red #5a0a17 and orange #f25534 (per the gallery) | Not opened |
| 22 | OFFF Forum, design event, Montréal | https://www.offforum.com/ | Opened; SOTD 16 Oct 2026 (REF Digital) | Dates and venue directly under the headline; one ticket CTA; a cookie banner with equal choices and categorized settings | No schedule or speakers on the home page (the events template needs both) |
| 23 | Made Thought, brand agency, London and NY | https://www.madethought.com/ | Opened; Siteinspire | Work grouped by sector as filters; header search with clear and no-results states; "Share a Brief" CTA | Static footer clocks; shipped "Newsletter content here" placeholder |
| 24 | Wiz, cloud security SaaS | https://www.wiz.io/ | Opened; Httpster | Demo form in the hero; proof ordered logos, then ratings, analyst reports, outcomes with quotes; an "Under attack?" utility link; a 4-step flow; real tabs | Ratings without a named platform; stats rendered "0%" without JS; 14 sections |
| 25 | Ossa Wines, Tasmanian winery | https://ossa.wine/ | Opened; Httpster | "Shop wine" in the header and "View wines" in the story; founder and winemaker profiles; a legal liquor notice in the footer instead of an age-gate wall | No cellar door or visit information |
| 26 | Bauhaus Clock, Mac screensaver ($19) | https://bauhausclock.com/ | Opened; Httpster | Price inside the CTA; variants (16 dials, 3 movements, 2 sizes) shown as content, not selectors; a 10-question FAQ; external checkout | Contradicting licence claims on one page |
| 27 | Guillaume Colombel, interactive developer portfolio | https://guillaumecolombel.fr/ | Opened; SOTD 28 Oct 2026 | A numbered text index of 12 projects instead of a thumbnail grid (a real index, so numbering carries information); credentials as proof; a "Copy email" button | Motion not inspected |
| 28 | Vander Hotel, boutique hotel, Ljubljana | https://www.vanderhotel.com | Gallery page; HM 29 Aug 2026 (.RAW) | Warm off-white #f4f2f1 with charcoal #353230; tagged Typography, Gallery, Photographic, Events (dining and rooftop as programming) | Not opened |
| 29 | Tandjung Sari, boutique hotel, Bali | https://www.tandjungsarihotel.com/ | Gallery page; HM 5 Aug 2026 (Fleava) | Horizontal layout and menu with heritage storytelling; oxblood #A62A23 on cream #F1ECDE; plain HTML/CSS/JS stack | Horizontal scroll needs a vertical fallback and keyboard support |
| 30 | 1001 Luxury, villa rental, Costa Rica | https://villas-tamarindo.com/ | Gallery page; HM 6 Mar 2026 (Ocitocine) | Illustration mixed with photography in a colorful, tropical register (WordPress, GSAP) | Not opened |
| 31 | Omai, private villa collection | https://omaivillas.com | Gallery page; HM 18 Apr 2026 (UNT + CO.) | Architecture-led curation for rentals; big background photography | Not opened |

### 3.1 Patterns across the sample

- **Two-color systems dominate the 2026 honorable mentions:** blush and espresso (Core Atelier), deep green and sage (LAVA), oxblood and cream (Tandjung Sari), off-white and charcoal (Vander), black and white (Ario, Essor, 1001 Luxury). That fits rule 11: one ground, one ink, one brand accent.
- **Non-default palettes in conservative verticals:** dentistry in green (LAVA), therapy in warm yellow and orange (Maxima), law in stark black and white with motion (Ario). The gallery's clinic, law and finance templates should offer at least one option away from blue and white.
- **Transactions leave the site:** Atera (booking), Chambres d'Amis (booking), MOXIE and OFFF (tickets), Bauhaus Clock (checkout), Agrumea and Delta (shop). Section 2.5 covers the handoff.
- **Trust devices per vertical:** a certification (ESR), a building permit and investor page (Belgrade Arbor), credentials (Colombel), analyst reports (Wiz), founder and winemaker profiles (Ossa), a season archive (MOXIE).
- **Broken states ship even at award level:** count-ups at "0%" (Wiz capture), placeholder copy (Made Thought), a one-slide carousel (Spyker), "#" links (Tegra), contradicting facts (Bauhaus Clock), duplicate cards (Benvenusa), a CTA typo (Chambres d'Amis). Render real values in HTML and treat animation as an enhancement.

### 3.2 Seen with a URL but not mined (fill gaps here first)

- Fashion and luxury gap: Cartier "Le Chœur des Pierres", https://www.cartier.com/en-fr/lechoeurdespierres (SOTD 20 Oct 2026, makemepulse).
- Conwest Developments, real estate developer in Metro Vancouver, https://conwest.com/ (Siteinspire; only the title rendered for the fetcher).
- Grail, "Real-world quests, every day", https://grail-app.com/ (SOTD 4 Nov 2026; only the title rendered).
- Snøhetta https://www.snohetta.com/ , Cosmos https://www.cosmos.so/ , Making Software https://www.makingsoftware.com/ (rate-limited), Collective Gallery https://www.collective-edinburgh.art/ (empty render), Enode https://enode.com/ , Thursday's Child https://www.thursdayschild.global/
- Excluded: ISTD Awards (https://istdawards.com/), because the live content is the 2024 edition.
- **Gaps in this sample:** fashion retail (beyond the Cartier campaign) and finance. Fill them from Awwwards' Fashion category and Siteinspire's Ecommerce type before building those templates.

---

## Sources

Inspiration: https://www.awwwards.com/websites/sites_of_the_day/ ; https://recent.design/ ; https://www.siteinspire.com/ ; https://minimal.gallery/ ; https://onepagelove.com/ ; https://httpster.net/ ; https://saaslandingpage.com/ ; https://mobbin.com/ ; https://refero.design/ and https://doc.refero.design/help/plans ; https://land-book.com/pro ; https://www.lapa.ninja/

Components: https://ui.shadcn.com/ ; https://www.radix-ui.com/primitives ; https://react-aria.adobe.com/ ; https://ark-ui.com/ ; https://zagjs.com/ ; https://ui.aceternity.com/components ; https://magicui.design/docs/components ; https://coss.com/ui ; https://hyperui.dev/ ; https://tailwindcss.com/plus and https://tailwindcss.com/blog/vanilla-js-support-for-tailwind-plus ; https://github.com/themesberg/flowbite ; https://daisyui.com/components/modal/ and https://daisyui.com/components/dropdown/ ; https://github.com/uiverse-io/galaxy ; https://www.untitledui.com/ ; https://github.com/htmlstreamofficial/preline ; https://webawesome.com/

Patterns and research: https://www.w3.org/WAI/ARIA/apg/patterns/ and https://www.w3.org/WAI/ARIA/apg/example-index/ ; https://lawsofux.com/ ; https://goodui.org/ ; https://ui-patterns.com/patterns ; https://www.nngroup.com/articles/designing-effective-carousels/ ; https://www.nngroup.com/articles/auto-forwarding/ ; https://baymard.com/ecommerce-design-examples/added-to-cart-confirmation ; https://baymard.com/ecommerce-design-examples/size-guide ; https://baymard.com/research-articles/apparel-size-information ; https://baymard.com/ecommerce-design-examples/size-finder ; https://baymard.com/research/apparel-and-accessories ; https://baymard.com/ecommerce-design-examples/date-picker ; https://baymard.com/blog/new-research-travel-accommodations ; WCAG 2.2.2 https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html (not re-fetched)

Platform status: web-features explorer pages for details-name, invoker-commands, dialog-closedby, customizable-select, view-transitions, cross-document-view-transitions, scroll-buttons, scroll-markers, container-scroll-state-queries, hidden-until-found, details-content, interpolate-size, field-sizing, user-pseudos, interest-invokers, anchor-positioning, popover-hint, popover, input-date-time, temporal at https://web-platform-dx.github.io/web-features-explorer/features/<id>/ ; https://caniuse.com/css-anchor-positioning ; https://web.dev/blog/web-platform-01-2026 ; https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date ; https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/showPicker

Policy (not legal advice): https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials ; https://developers.google.com/search/blog/2023/08/howto-faq-changes ; https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf ; https://www.cnil.fr/en/edpb-adopts-final-report-outcome-cookie-banner-task-force ; https://www.hunton.com/privacy-and-cybersecurity-law-blog/cnil-calls-organizations-to-audit-their-sites-and-apps-for-cookie-compliance ; https://www.cliffordchance.com/insights/resources/blogs/talking-tech/en/articles/2025/09/uk-ico-s-updated-guidance-for-new-exceptions-to-cookie-consents-.html ; https://brodies.com/insights/ip-technology-and-data/storage-and-access-technologies-ico-publishes-updated-guidance-on-the-use-of-cookies-and-other-tracking-technologies/ ; https://www.consentstack.io/vendors/google-maps

Sites: the URLs in section 3, plus the Awwwards pages https://www.awwwards.com/sites/core-atelier-pilates , /sites/essor-fitness , /sites/ario-law-firm , /sites/lava-dental , /sites/maxima-therapy , /sites/vander-hotel , /sites/tandjung-sari , /sites/1001-luxury , /sites/omai , and https://saaslandingpage.com/incident-io/
