# Craft: the small details that make an interface feel finished

Rules for the build and critic phases. They were distilled, in our own words, from the free issues of Jakub Krehel's [Interfaces](https://interfaces.dev) magazine (*Interface cheat sheet*, *Details that make interfaces feel better*, *Understanding gradients*) and his MIT-licensed skills. Those skills are vendored in full under `craft/jakub-krehel/`; read them for exact values and review procedures. Interfaces itself is a paid magazine. Don't scrape or paste its subscriber issues.

Each rule is something you can check: **frontend-engineer** applies them, and **design-critic** fails the build on any it finds broken.

## Surfaces and shape
- **Concentric radii.** A nested element's radius equals the outer radius minus the padding between them: outer = inner + padding. Mismatched nested radii are one of the fastest tells of unfinished UI.
- **Prefer layered shadows over hard borders** for card and input edges. Use a 1px ring at ~6% black, plus a small soft drop. Dark mode uses a single ~8% white ring. Hover darkens the same stack slightly. Transparent shadows work on any background; solid border colours don't.
- **Outline images.** 1px inset outline (offset −1px) at 8–10% black in light mode and 8–10% white in dark. Images then sit on the page instead of floating.
- **Optical over geometric alignment.** Icon+text buttons get slightly less padding on the icon side. Play triangles, arrows and asymmetric glyphs get nudged until they *look* centred, ideally fixed inside the SVG.
- **Icon stroke matches text weight** beside it.
- **Decorative layers get `pointer-events: none`** (glows, gradients, grain), so they never swallow clicks.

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
- **Dark mode is its own palette**, not an inversion.
- **Use one theme switch mechanism:** `prefers-color-scheme` or a `.dark` class, never both.
- **Pick the gradient interpolation space on purpose:** `in oklab` for even brightness, `in oklch` for vivid midpoints (watch for hues you never defined), `in srgb` for muted midtones. Colour hints (`red, 30%, blue`) move the midpoint without adding a colour. Layered gradients plus `background-blend-mode`, finished with grain (`components/effects/grain-and-gradients.html`), beat any single two-stop gradient.

## Accessibility (non-negotiable)
- **Native elements first:** `<button>` for actions, `<a href>` for navigation (so middle-click, the context menu and status-bar preview all work).
- **Style `:focus-visible`.** Never remove the outline without a replacement.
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

## Writing
- **Buttons start with a verb** ("Save draft", "Delete project"), never "OK"/"Yes".
- **Confirmation dialogs name the action** on the confirm button, next to "Cancel".
- **Use one label for "next" across a flow** ("Continue" everywhere).
- **Links say where they go.** No "click here".
- **One capitalisation style everywhere.** Sentence case is the safe default.
- **Toggles are labelled for their on state** ("Send read receipts").
- **Empty states explain what belongs there** and offer one action.
- **Address the reader as "you".**
