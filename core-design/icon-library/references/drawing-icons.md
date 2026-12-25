# Drawing an icon that matches a set

The numbers below were measured from every icon in `data/` (December 2026), not taken from a style
guide. Units are on the 24×24 canvas.

## The one rule that makes a set look like a set

Within a set, every full-size icon fills the same **painted** box: 20 units, from 2 to 22, in Solar and
Pixelarticons, and 22 units, from 1 to 23, in Vadivam. A stroke paints half its
width outside its path, so the path has to sit inside that box:

| Style | Drawn with | Path runs from / to | Full-size path | Painted |
|---|---|---|---|---|
| Solar `linear`, `broken`, `line-duotone`, `line-dual` | 1.5 stroke | 2.75 / 21.25 | 18.5 | 20 |
| Vadivam `outline` | 2 stroke | 2 / 22 | 20 (smaller shapes 18) | 22 |
| Solar `bold`, `bold-duotone` | fills | 2 / 22 | 20 | 20 |
| Solar `outline` | fills, about 1.39 thick | 2.06 / 21.94 | 19.9 | 19.9 |
| Pixelarticons | fills, 2-unit strips on whole units | 2 / 22 | 20 (up to 22) | 20 |

That is why Solar's `home-linear` and `home-bold` can swap without a jump. Drawing a Solar line
icon's path from 2 to 22 is the usual mistake: it comes out 1.5 units too big.

## Attributes

| | Solar line styles | Vadivam | Solar bold, Pixelarticons |
|---|---|---|---|
| `stroke-width` | 1.5 | 2 | no stroke |
| Caps and joins | round, round | round, round | none |
| Colour | `stroke="currentColor"`, `fill="none"` | same | `fill="currentColor"` |
| Parts, median (90th percentile) | 3 (6) | 1 (2) | bold 2 (4), pixel 1 (2) |

More than six parts is too much detail for a 24px icon.

## Steps

1. **Search first**, including synonyms and neighbours. A close icon is often the better base.
2. **Pick two or three reference icons** from the same style with a similar outline (tall, wide,
   round) and print them with `get`. Copy their proportions and how they handle details.
3. **Reduce the object to one silhouette plus one or two details.** Straight-on view, familiar
   shape. If the silhouette isn't recognisable, a detail won't save it.
4. **Place the outer shape.** At least one axis reaches the full painted box. Tall shapes run about
   14 to 17 wide. Keep the painted box centred on 12, 12; about 95% of these icons are within
   half a unit.
5. **Soften corners.** Solar has generous corners: 3 to 5 units on bodies, 2 on small parts.
   Pixelarticons has none: build steps from 2-unit blocks.
6. **Add details on the same stroke.** Leave at least 1.5 clear units between strokes, or they fill
   in at 16px.
7. **Draw the filled version from the same skeleton:** push the outline out by half the stroke
   (0.75), fill it, separate the parts with a gap of about 1.5, and cut inner lines out as 1.5-wide
   rounded slots with `fill-rule="evenodd"`.
8. **For duotone,** put `opacity=".5"` on the part that supports the meaning, not the one that
   carries it. For `line-dual`, use `data-color="color-2"` on that part instead.
9. **Run `check`, then `sheet`** beside your reference icons and look at it:
   - At 16px, can you still tell what it is?
   - Squint at the row: is yours darker, lighter, bigger or smaller than its neighbours?
   - Does the filled version sit exactly where the outline did?

## Worked example: nail polish

No set has one. References: `home` (short inner line), `bell` (soft body), `bottle` (tall object).

- **Outline**, [example/nail-polish-linear.svg](example/nail-polish-linear.svg): cap, body, label
  line. The path runs from 2.75 to 21.25, so it paints 16.5 × 20, centred on 12, 12.
- **Filled**, [example/nail-polish-bold.svg](example/nail-polish-bold.svg): the same skeleton pushed
  out by 0.75, a 1.5 gap between cap and body, and the label cut out as a slot. It also measures
  16.5 × 20.

```svg
<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5">
  <path d="M9.25 10V4.75C9.25 3.645 10.145 2.75 11.25 2.75H12.75C13.855 2.75 14.75 3.645 14.75 4.75V10"/>
  <path d="M9.5 10H14.5C17.261 10 19.5 12.239 19.5 15V17.25C19.5 19.459 17.709 21.25 15.5 21.25H8.5C6.291 21.25 4.5 19.459 4.5 17.25V15C4.5 12.239 6.739 10 9.5 10Z"/>
  <path d="M8.5 15.75H12"/>
</g>
```

A quarter circle of radius `r` is a cubic whose handles are `0.552 × r` long. That is where numbers
like 3.645 come from (radius 2).

## Limits of the tools

- `check` compares attributes. A handful of real icons (about 1% per style) break these rules on
  purpose, such as a 3-unit dot, so a failure means "have a reason", not always "wrong".
- `sheet` measures the painted box exactly for round caps and joins, and estimates it for others.
