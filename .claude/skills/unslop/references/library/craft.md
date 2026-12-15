# Craft: the small details that make an interface feel finished

Rules for the build and critic phases. They were distilled, in our own words, from the free issues of Jakub Krehel's [Interfaces](https://interfaces.dev) magazine (*Interface cheat sheet*, *Details that make interfaces feel better*, *Understanding gradients*) and his MIT-licensed skills. Those skills are vendored in full under `craft/jakub-krehel/`; read them for exact values and review procedures. Interfaces itself is a paid magazine. Don't scrape or paste its subscriber issues.

The compositing, states, spacing and dark-mode rules were added from Charles Liu's [charles-skills](https://github.com/LemonFace0309/charles-skills) (MIT, vendored in `charles/`).

Each rule is something you can check: **frontend-engineer** applies them, and **design-critic** fails the build on any it finds broken.

## Surfaces and shape
- **Concentric radii.** inner = outer − border − padding (12 − 1 − 4 = 7): the border counts, because `border-radius` is measured on the outside edge. Never go below half the outer radius (a square corner inside a round one), and ease back to the inner element's own radius once border + padding reaches twice the outer. Mismatched nested radii are one of the fastest tells of unfinished UI.
- **Prefer layered shadows over hard borders** for card and input edges. Use a 1px ring at ~6% black, plus a small soft drop. Dark mode uses a single ~8% white ring. Hover darkens the same stack slightly. Transparent shadows work on any background; solid border colours don't.
- **Outline images.** 1px inset outline (offset −1px) at 8–10% black in light mode and 8–10% white in dark. Images then sit on the page instead of floating.
- **Optical over geometric alignment.** Icon+text buttons get slightly less padding on the icon side. Play triangles, arrows and asymmetric glyphs get nudged until they *look* centred, ideally fixed inside the SVG.
- **Icon stroke matches text weight** beside it.
- **Decorative layers get `pointer-events: none`** (glows, gradients, grain), so they never swallow clicks.

## Compositing and depth
Most subtle visual bugs are layers combining badly. From `charles/charles-design-principles` (`references/layers.md`) and `charles/charles-polish`.
- **Edges are translucent.** Rings and borders in black or white at 6–10% (`box-shadow: 0 0 0 1px rgb(0 0 0/.08)`), not solid grey, which goes muddy over photos and colour. Where translucent cells touch, one cell draws the shared edge, or two 8% lines read as one 16% line.
- **One depth cue per surface:** a border, a shadow or a lighter step, never two.
- **Shadows are stacks** of black at about 5%, each offset equal to its blur and double the last: `0 1px 1px` up to `0 8px 8px` for a raised card, up to `0 32px 32px` for anything floating. Tint them toward a coloured ground. On dark surfaces depth comes from lighter raised surfaces, not shadows.
- **Fade groups, not overlapping siblings.** Put opacity on the parent, or give each sibling an opaque dimmed colour; faded siblings show through each other.
- **Cross-fades keep full coverage.** Two 50% layers cover only 75%, so the background flashes mid-swap. Fade only the top layer over an opaque bottom, or, when both have see-through parts, fade both on `mix-blend-mode: plus-lighter` at a and 1 − a, alone in an isolated wrapper.
- **Mask, don't cover.** Fade content into the page with `mask-image`, not a coloured overlay (an overlay matches one background only); reveal with `clip-path`. Scrims use eased stops (a smoothstep sampled into about 15 stops), or they leave a horizon line.
- **`isolation: isolate`** on any component that uses `mix-blend-mode`, and a fixed z-index scale instead of `9999`.
- **A resting button and a field never share one fill.** The field stays the brightest; the button sits a tone down.

## States
- **Empty** names what will appear and offers the one action that adds it, at the filled state's size.
- **Loading** answers the press at once, shows a spinner only after 300ms and then for at least 500ms, and past 1s becomes a skeleton the size of the result. No bouncing dots.
- **Error** says what happened and how to fix it, beside what failed, and keeps what was typed.
- **Success** says what happened, with specifics ("$240 sent to Sam Lee"), and what comes next. The end of a flow is what people remember, so it is never a bare redirect.
- **First paint shows the real state,** never a default that flips when storage or data loads (an empty bookmark jumping to filled).
- **Never change `font-weight` on hover or selection;** it reflows text. Use colour.

## Motion
- **Name the properties you transition.** Never `transition: all`.
- **Transitions for interactions, keyframes for one-shot sequences.** Transitions retarget mid-flight, so a menu toggled twice reverses smoothly. Keyframes restart and feel broken when interrupted.
- **Animate from the trigger.** Set `transform-origin` toward the element that opened the popover or menu, not the centre.
- **Exits are quieter than entrances.** Move a shorter distance (e.g. 70% instead of the full width) and let opacity and a ~4px blur do the work.
- **Enter in small groups.** Title, then description, then actions, ~80–100ms apart. Split a headline into words for a hero only. Don't animate one big block, and don't stagger every word on the page.
- **Pressed buttons scale to 0.96–0.98** with a ~150–200ms ease-out transform.
- **Icon swaps cross-fade:** the new icon goes from scale 0.25 to 1, opacity 0 to 1 and blur 4px to 0. The old icon reverses that.
- **Frequent interactions are instant or nearly so:** hover colour on list rows, tabs, menu items. A menu people open many times a day can skip its open animation and animate only the close.
- **No animation on page load** unless it's the deliberate hero moment. Saved states, toasts and badges shouldn't animate in on refresh.
- **Kill transitions while switching theme** (add a class that sets `transition: none` for one frame).
- **1–2px jitter during transforms** (especially iOS Safari): add `will-change: transform` to that element only.
- **Respect reduced motion:** put motion inside `@media (prefers-reduced-motion: no-preference)`, or override it in `reduce`.

## Typography
- Ship **`.woff2`** only (`.woff` as a legacy fallback at most).
- **`tabular-nums`** on timers, counters, prices and table columns. Note that some fonts (Inter) change numeral shapes with it.
- **Measure 60–75 characters** for long text.
- **Tracking by size:** caps at any size +0.08em; other text none below 28px, −0.01em at 28–47px, −0.022em from 48px.
- **Leading by role:** display 1.1–1.3 (never looser than a smaller heading), body and labels 1.4–1.5.
- **Mixed sizes in one row align on the baseline,** not the centre (a "/ month" beside a big $24).
- **Stacked text** (a title over a caption) is spaced by the smaller text's size.
- **Headings get at least twice as much space above as below,** so each belongs to the text it names.
- **`text-wrap: balance`** on headings, **`text-wrap: pretty`** on short descriptions, neither on long-form body.
- **`overflow-wrap: break-word`** for URLs, IDs and keys. Use **`white-space: nowrap`** for badges and short labels.
- **Root-level `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale`**, so portalled tooltips get it too.
- **Write in normal case** and use `text-transform` for display caps.
- **Smart punctuation:** curly quotes, en dash for ranges (2010–2020), em dash for asides, a real ellipsis (…).
- **Underlines skip descenders:** `text-underline-position: from-font; text-decoration-skip-ink: auto`.
- **Truncated text is always recoverable** (tooltip, expand or detail view).

## Colour
- **Every palette step has a job** (page bg, hover, border, solid fill, body text, …). Delete steps nothing uses.
- **Components use semantic tokens** (`--color-text-secondary`, `--color-accent-solid`), never primitives (`--blue-500`). Name tokens by purpose, not by hue or location.
- **Accent means brand only.** Don't let "primary" mean both brand colour and main text colour.
- **Measure contrast against the surface directly behind the text**, not the page.
- **Dark mode is its own palette**, not an inversion. Brand and accent tokens drop to 70–80% of their light-theme chroma at the same hue, or they glow and vibrate.
- **Text on a coloured fill** is white or a deep shade of that fill's own hue, never black, which goes muddy.
- **Success, warning and error come from the page's palette,** or are moved toward it, keeping their real-world meaning (an error is still red-ish). A stock framework green on a tinted page reads as borrowed.
- **For a measured colour critique** (area split, hue gaps, chroma, APCA contrast, before/after recolours), run `charles/charles-color-analysis`.
- **Use one theme switch mechanism:** `prefers-color-scheme` or a `.dark` class, never both.
- **Pick the gradient interpolation space on purpose:** `in oklab` for even brightness, `in oklch` for vivid midpoints (watch for hues you never defined), `in srgb` for muted midtones. Colour hints (`red, 30%, blue`) move the midpoint without adding a colour. Layered gradients plus `background-blend-mode`, finished with grain (`components/effects/grain-and-gradients.html`), beat any single two-stop gradient.

## Accessibility (non-negotiable)
- **Native elements first:** `<button>` for actions, `<a href>` for navigation (so middle-click, the context menu and status-bar preview all work).
- **Style `:focus-visible`.** Never remove the outline without a replacement: a 2px ring at 3:1 against both its surface and the unfocused state, neutral (a text colour) when that passes, the accent only when it doesn't.
- **`tabindex` only 0 or −1.**
- **Icon-only buttons need `aria-label`.** Never put `aria-hidden` on something focusable.
- **Alt text says purpose and content.** Decorative images get `alt=""`.
- **Every input has a visible `<label>`** and the right `type`/`inputmode`/`autocomplete`. **Never block paste.**
- **Forms:** keep submit enabled until the request starts. Validate on submit, set `aria-invalid`, link errors with `aria-describedby`, and move focus to the first invalid field.
- **Hit areas** are at least 24×24px, ideally 44×44 on touch and 40×40 on desktop, and never overlap.
- **Hover styles go inside `@media (hover: hover)`.**
- **`role="status"`** for routine updates, **`role="alert"`** only for urgent errors.
- **Never use colour alone for state.** Add an icon, text or underline.

## Layout
- **Space between groups is at least twice the space within a group** (e.g. 8px within, 16px+ between).
- **`scroll-margin-top`** on anchor targets under a sticky header.
- **Buttons and fields:** label size × 1.4 ÷ control height is 0.4–0.6; side padding is about twice the top and bottom, 2–3px less on a leading icon's side.
- **Destructive actions sit away from Save,** at the opposite end of the row, never side by side.
- **Quantity columns right-align** with tabular figures and equal decimals, header included.
- **Hit areas per platform:** 44×44pt iOS, 48×48dp Android, 40×40px desktop mouse. Grow a small control's area with a pseudo-element, not its visual.

## Writing
- **Buttons start with a verb** ("Save draft", "Delete project"), never "OK"/"Yes".
- **Confirmation dialogs name the action** on the confirm button, next to "Cancel".
- **Use one label for "next" across a flow** ("Continue" everywhere).
- **Links say where they go.** No "click here".
- **One capitalisation style everywhere.** Sentence case is the safe default.
- **Toggles are labelled for their on state** ("Send read receipts").
- **Empty states explain what belongs there** and offer one action.
- **Address the reader as "you".**
