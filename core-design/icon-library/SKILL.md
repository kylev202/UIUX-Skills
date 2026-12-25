---
name: icon-library
description: "14,263 open-source SVG icons vendored for offline use (Solar in seven styles, Pixelarticons, withicons Sticker, Vadivam, via icons-d2), with a script to search them, export SVGs or a sprite, and compare drawings. Use when a UI needs icons, when an icon is missing from a set and has to be drawn to match, when choosing an icon style, or when animating an icon."
---

# Icon library

Never draw a common icon from memory: search here first. Draw only what the set lacks, using
the set's own measured rules.

Source: [icons-d2](https://icons.d2studio.dev) by Godwin Janarthan, `@icons-d2/mcp` 0.1.1 and
`@icons-d2/animated` 0.1.0, copied December 2026.

## 1. Pick one set and stay in it

One set per product, one default style. Never mix sets on a page.

| Set (`--set`) | Icons | Looks like | Use for | Avoid for |
|---|---|---|---|---|
| `solar` | 10,157 (1,451 shapes × 7 styles) | Soft, rounded, 1.5 stroke | The default: apps, dashboards, shops. The only set here with matching outline and filled versions of every icon | Bold or condensed type, where 1.5 looks thin |
| `vadivam` | 2,070 | Plain outline, 2 stroke | Medium or semibold labels, a sturdier look | Needing a filled active state: it has none |
| `pixelarticons` | 1,036 | Pixel art, filled | Games, retro or playful brands. Show at multiples of 24px only | Everything else |
| `withicons-sticker` | 1,000 | Multicolour stickers | Empty states, onboarding, feature tiles at 48px or more | Toolbars and navigation; it ignores `color` |

If the project already uses an icon set (Lucide, Phosphor…), keep it.

Solar styles: `linear` by default, with `bold` for the active or selected state. `line-duotone`
and `bold-duotone` have a second part at 50% opacity, for larger feature icons. `line-dual` marks
that part with `data-color="color-2"` so CSS can colour it. `broken` has decorative gaps that get
lost at small sizes. `outline` is `linear` converted to fills.

## 2. Find and export

People can browse and copy icons at https://kylev202.github.io/UIUX-Skills/icons.html. Agents use the script.

Run from this folder. Node only, no install, no network.

```bash
node scripts/icons.mjs sets
node scripts/icons.mjs search email --set solar --style linear
node scripts/icons.mjs get bell-linear bell-bold --set solar --out ./public/icons
node scripts/icons.mjs sprite bell-linear home-linear --set solar --out ./public/icons.svg
```

- Search understands synonyms (`email` finds `letter`), but loose matches rank low and can be
  wrong. Read the names, and check doubtful ones with `sheet`.
- **Plain HTML or a template:** inline the SVG, or use the sprite with
  `<use href="/icons.svg#bell-linear"/>`. Sprites must be same-origin and don't load from `file://`,
  so inline icons in a single-file page.
- **A framework project:** install the package instead of copying: `npm i @icons-d2/react`
  (also `vue` and `svg`), then `import { BellLinear } from '@icons-d2/react'`. Other sets import
  from `/pixelarticons`, `/sticker` and `/vadivam`. It is version 0.1.0 and its README calls the
  package name a placeholder, so pin the version, or export SVGs from here.

## 3. Use them well

- Size with `width` and `height`; colour with `color` on the parent (they use `currentColor`).
- An icon next to text gets `aria-hidden="true"`. An icon-only button needs an `aria-label`.
- Stroke scales with size: 1.5 at 24px paints 1px at 16px. Match it to the text weight, using
  [the stroke table](../unslop/references/library/craft/jakub-krehel/better-ui/icons.md).

## 4. Draw a missing icon

Read [references/drawing-icons.md](references/drawing-icons.md): measured geometry for each style,
the steps, and a worked example. Then:

```bash
node scripts/icons.mjs check my-icon.svg --set solar --style linear
node scripts/icons.mjs sheet my-icon.svg bell-linear home-linear --set solar --out sheet.html
```

`check` covers attributes only. Open or screenshot the sheet and look before calling it done.

## 5. Animate an icon

Read [references/animating-icons.md](references/animating-icons.md): ten ready motions for Solar
Linear, and how to write another.

## Licences

| What | Licence | You must |
|---|---|---|
| Solar | CC BY 4.0, 480 Design | **Credit it in anything you publish** (footer, about page or notices) |
| Pixelarticons, withicons Sticker, Vadivam | MIT | Keep the notice when you copy the icons |
| `vendor/icons-d2/` | MIT, icons-d2 contributors | Keep `LICENSE` |

Solar's credit line, ready to paste:

> Icons: based on Solar by 480 Design (https://www.figma.com/community/file/1166831539721848736),
> licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); modified by icons-d2
> (rescaled line styles, round joins, a derived dual-colour style).

Full notices: [LICENSE-ICONS.md](LICENSE-ICONS.md). Brand logos in these sets are still their
owners' trademarks.

## Updating

`node scripts/update-data.mjs <unpacked @icons-d2/mcp folder>` rebuilds `data/`. The steps are at
the top of the script.
