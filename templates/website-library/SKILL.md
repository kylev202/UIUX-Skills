---
name: website-library
description: |
  Ten complete, working website templates in the Dec 2026 style (rounded framed
  pages, glass panels over photos, bento grids, pill navigation, two-tone hero
  headlines, muted natural palettes with one accent). Each is one self-contained
  index.html plus a fonts/ folder, with real interactive components and labelled
  photo slots. Use when the brief asks for a full marketing site, landing page,
  shop, booking site, dashboard, agency site, app landing page, cafe site,
  fitness or pilates studio, florist or hair salon site, and
  you want a proven starting point instead of a blank page.
triggers:
  - "website template"
  - "landing page"
  - "booking site"
  - "online shop"
  - "agency site"
  - "real estate site"
  - "app landing"
  - "cafe website"
  - "pilates studio"
  - "florist website"
  - "hair salon website"
  - "website background"
  - "hero background"
  - "product podium"
od:
  mode: prototype
  platform: responsive
  scenario: marketing
  preview:
    type: html
    entry: 01-fernhollow-hospitality/index.html
---

# Website library

Ten full sites, each a different business type, layout, palette and font, built
and checked at 390, 820 and 1440 px with no console errors. Start from the closest
one, then restyle it for the new brand.

| # | Folder | Type | Look | Key components |
|---|---|---|---|---|
| 01 | `01-fernhollow-hospitality` | Hospitality / booking | Sage + sand, lime accent, Inter Tight | Notched search bar with dropdowns and a guest stepper, cabin bento with filters, experiences tabs, review slider, newsletter form |
| 02 | `02-arcfin-dashboard` | SaaS dashboard | Monochrome + copper, Manrope | Icon rail, arc gauges, live SVG chart with hover and period tabs, filterable and sortable table, AI assistant panel |
| 03 | `03-mossa-shop` | Online shop | Olive + cream, butter badges, Plus Jakarta Sans | Giant wordmark hero, product grid with filters, sort and swatches, cart drawer with quantities and a free-shipping bar, toast |
| 04 | `04-ostra-studio` | Agency / portfolio | Warm white + ink, Geist | Split hero, stats band, filtered case grid, services accordion, process steps, enquiry form with chips and a budget slider |
| 05 | `05-arden-realestate` | Real estate listings | Cool white, navy, sky, Urbanist | Notched search that drives the filters, price slider, beds segment, compare bar, quick-view dialog, mortgage calculator |
| 06 | `06-lumi-smarthome` | App / product landing | Warm dark glass, orange "on" state, Sora | Live phone mockup (slider drives the page glow), thermostat dial, light toggles, scenes, energy chart, monthly/yearly pricing, FAQ |
| 07 | `07-kissa-teahouse` | Cafe / restaurant | Cream, espresso, matcha, Albert Sans | Live open-now hours in Melbourne time, tabbed menu with a vegan filter, booking with time slots and a party stepper, gallery scroller |
| 08 | `08-torsa-pilates` | Fitness / pilates studio | Warm stone + mulberry, coral accent, Instrument Sans | Giant wordmark hero with an arch photo slot and a live next-class callout, timetable with day tabs and spots-left meters, class booking (class, day, slot) prefilled from the timetable, intro-offer pricing, review slider, FAQ |
| 09 | `09-larkspur-florist` | Florist / flower delivery | Butter cream + deep green, cornflower accent, Hanken Grotesk | Live same-day cut-off countdown in Melbourne time, postcode delivery checker that lights up the zone, occasion filter with Classic/Grand sizes, order popover, bouquet builder with live price and a 160-character card message, subscription frequency toggle |
| 10 | `10-marlo-salon` | Hair salon / barber / beauty | Cool stone + near-black, fuchsia accent, Onest | Bento hero with a live next-free-chair card and opening hours, service menu priced by hair length, stylist levels that change the price, booking with services, stylist, day and duration-aware slots, patch-test rule for new colour clients, lookbook filter |

Previews of each first screen are in `previews/`.

## How to use a template

1. **Pick the closest type**, not the closest colours. Layout and components are the
   expensive part; colours and fonts are cheap to change.
2. **Copy the folder** into the project. Keep `index.html` and `fonts/` together.
3. **Restyle the tokens first.** Every colour, radius and font lives in `:root` at the
   top of the file. Change those before touching any section.
4. **Replace the content.** All names, prices, reviews and numbers are made-up sample
   content, marked on the page with a small "sample" line. Replace every one, or keep
   the marker until real content arrives. Never ship invented reviews or stats.
5. **Swap photo slots for real photos.** Each `.slot` is a labelled stand-in that says
   what shot belongs there. Replace it with an `<img>` (`object-fit: cover`) or a
   `background-image`, and keep the radius. Get photos from the user first; generate
   them only with their approval.
6. **Dress the hero and bands with a library background** when there are no photos yet,
   or when a section needs atmosphere or a product stage. `backgrounds/` holds 18 images
   (gradients, podiums, interiors, abstract forms) and `backgrounds/index.json` says what
   each suits and exactly how to use it: text zone, text colour, scrim, crop focus and
   where a product sits on a podium. Read `backgrounds/README.md` first; open
   `backgrounds/demo.html` to compare. Their licence is unknown: fine for drafts and
   internal templates, but confirm or replace them before a client or public site.
7. **Delete what the brief doesn't need**, then run the unslop critic pass
   (`core-design/unslop`) on the rendered page.

## Rules these templates follow (keep them when adapting)

- One font family per template. Hierarchy comes from size and weight, not from mixing faces.
- A two-tone headline (ink, then grey) only in the hero. Section headings are plain.
- No decorative italics and no bolding random words in body copy.
- Even grids: cards in a row share one size, and columns end together.
- One accent colour, used for state ("on", selected, primary action), not decoration.
- Every section opens the same way: a small dot label, then the heading.
- Real states for every control: hover, focus-visible, pressed, disabled, empty, loading, error, success.
- Motion is small and shared: hover lifts, arrow chips that rotate, one entrance. All of it is off under `prefers-reduced-motion`.
- Effort split when building something new from these: about 25% structure, 40% components, 20% theme, 15% motion and checks. No single effect over 20%.

## Backgrounds

`backgrounds/` is the shared image library for these templates. Pick by tone, mood and
`suits` in `index.json`, take the page accent from the image's palette, use one or two per
page, and keep the catalogue's text zone, ink and scrim (they pass AA at the default crop).
Podium images keep their own aspect ratio so the product lands on the podium. Real photos
of the user's product, place or people still come first.

## Hub

Every template here shows up in the repo hub (`hub/`, deployed to GitHub Pages by
`.github/workflows/hub.yml` on each push to `main`), where people and agents preview it
and swap in library parts: nav styles, mobile bottom bars, backgrounds, fonts and accents.
For a new template to sync fully: add its row to the table above, a preview in
`previews/NN-name.jpg`, `data-hub="nav"` on the main nav and `data-hub="hero"` on the
hero's image surface (app layouts with a side rail also add `data-hub-lock` to the nav).
The accent is read from the first of `--accent`, `--on`, `--matcha`, `--link`, `--butter`,
`--sage` or `--copper` in `:root`. Details: `hub/AGENTS.md`.

## Fonts

Fonts are self-hosted WOFF2 files from Fontsource, all under the SIL Open Font License 1.1
(Inter Tight, Manrope, Plus Jakarta Sans, Geist, Urbanist, Sora, Albert Sans,
Instrument Sans, Hanken Grotesk, Onest). Keep this
note with the files when you copy them.
