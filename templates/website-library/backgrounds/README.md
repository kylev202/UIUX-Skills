# Background library

18 background images Kyle collected for website templates (December 2026): grainy colour gradients, studio podiums for products, soft-light interiors, organic 3D forms, a meadow and a halftone texture. `index.json` describes each one (what it suits, where text reads, which text colour, scrim, crop focus, and where a product sits on the podiums). `demo.html` shows every background dressed with those settings. `preview.jpg` is a contact sheet.

> **Licence: unknown.** Kyle found these online; their sources and licences aren't recorded. Use them for drafts, mock-ups and internal templates. Before a client site or anything public or commercial, confirm the licence or swap in the client's own, licensed or generated images. This repo is public, so these files can be downloaded by anyone.

## When to use a background
Kyle's style puts real imagery first: the user's photos of the actual product, place or people. Use this library when:
- there are no photos yet and the page needs atmosphere rather than a grey slot,
- a section needs a backdrop (hero, CTA band, product stage, about statement), or
- a product shot needs a stage: a podium image plus the product cut-out on top.

Don't use one as a substitute for content the page must show (the real venue, the real food, the real team). Those stay as labelled photo slots until the user supplies photos.

## Choosing one
1. **Match the brand's palette and mood.** Filter `index.json` by `tone` (dark, mid, light), `mood` and `suits`. Take the accent from the background's `palette` so the page and image feel like one piece.
2. **Match the layout to the orientation.** Portrait images (podiums, interiors, chrome, oak) suit split heroes, tall cards and mobile. Landscape images (gradients, meadow, golden wall) suit full-bleed heroes and bands.
3. **Check the size.** `width` and `maxDisplayWidth` matter: `grain-blue-wave` is 563px wide, so use it only with the grain overlay or in small surfaces. Most others are about 1,000–1,200px: fine for a split hero or a card, soft on a 1,440px full-bleed hero (grain and gradients hide it; photos show it).
4. **One or two per page.** A hero background plus, at most, a CTA band from the same family (for example `grain-ember` hero + `podium-graphite` product stage). Never stack several moods.

Quick picks by template:

| Template | Good backgrounds |
|---|---|
| 01 Fernhollow (hospitality) | meadow-hills, golden-wall-shadow, dusk-table-branch |
| 02 Arcfin (SaaS dashboard) | blue-light-beam, violet-horizon, grain-blue-wave |
| 03 Mossa (shop) | podium-tan-block, podium-graphite, podium-steel-spotlight, pedestal-travertine, lamp-plinth-terracotta |
| 04 Ostra (agency) | grain-blue-wave, liquid-chrome-gold, oak-curve |
| 05 Arden (real estate) | golden-wall-shadow, walnut-sofa-shadow, oak-curve |
| 06 Lumi (app landing) | blue-light-beam, violet-horizon, halftone-sky-blue |
| 07 Kissa (cafe) | dusk-table-branch, walnut-sofa-shadow, oak-curve |
| 08 Torsa (pilates) | pedestal-travertine, sage-arch-room, grain-ember |
| 09 Larkspur (florist) | golden-wall-shadow, meadow-hills, grain-green-sweep |
| 10 Marlo (salon) | podium-steel-spotlight, liquid-chrome-gold, podium-tan-block |

## Using one
Copy the file into the project (for example `img/bg/`), then apply the catalogue values.

**Full-bleed hero with text in the right place**
```html
<section class="hero">
  <img class="hero-bg" src="img/bg/blue-light-beam.jpg" alt="" aria-hidden="true">
  <div class="hero-copy">…</div>
</section>
```
```css
.hero { position: relative; isolation: isolate; overflow: hidden; border-radius: 32px; }
.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  object-position: 30% 70%; /* index.json "focal" */ z-index: -2; }
.hero::before { content: ""; position: absolute; inset: 0; z-index: -1;
  background: var(--scrim, none); /* index.json "scrim", only when it has one */ }
.hero-copy { color: #fff; /* index.json "ink": light = white, dark = near-black */ }
```
Place `.hero-copy` in the `textZone` (for example `left` / `top`). Decorative backgrounds get `alt=""` and `aria-hidden`.

**Product on a podium.** Coordinates in `podium` are percentages of the image, so keep the image at its own aspect ratio (a split hero or a card, not a cover crop):
```css
.stage { position: relative; aspect-ratio: 1200 / 1607; /* the image's width / height */ }
.stage img.bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.stage .product { position: absolute; left: 51%; top: 57%; /* podium.x, podium.y */
  width: 22%; /* about a third of podium.width */ transform: translate(-50%, -100%); }
.stage .product::after { content: ""; position: absolute; left: -10%; right: -10%; bottom: -6px; height: 12px;
  border-radius: 50%; background: radial-gradient(closest-side, rgb(0 0 0 / .35), transparent); } /* contact shadow */
```
The product must be a cut-out (transparent PNG or WebP) lit from the same side as the podium. Generate or shoot it to match.

**Gradients:** add the SVG grain overlay from `core-design/unslop/references/library/components/effects/grain-and-gradients.html` at 6–10% opacity. It hides banding and upscaling and matches the grainy originals. Gradients also work as dark CTA bands and footers.

**Texture (`halftone-sky-blue`):** never put text straight on it. Use it behind white cards or as a band between sections, optionally at reduced opacity.

**Motion:** backgrounds stay still, or settle once on load (scale 1.04 → 1 over 1.2s; see `core-design/unslop/references/library/motion.md`). At most a very slow parallax (10–20% of scroll) on desktop. No looping zooms.

## Checks
- Text contrast is measured on the area actually behind the text. The catalogue's `ink` and `scrim` values pass AA there at the default crop; if you change the crop or move the text, check again (`core-design/unslop/scripts/contrast.mjs`, or sample the region).
- Look at 390px: portrait images crop well on mobile; landscape heroes need the `focal` point set so the subject stays in view.
- Compress for the web if you resize (JPEG quality around 80, or WebP), and add `loading="lazy"` to anything below the first screen.

## Adding backgrounds
1. Add the image here with a short, descriptive kebab-case name.
2. Add an entry to `index.json` (same fields as the others; measure the text zone and podium coordinates on the image).
3. Run `node sync-catalog.mjs` so `demo.html` picks it up, open the demo and check the text placement.
4. Update `preview.jpg` and the quick-picks table if it changes what each template should use.
