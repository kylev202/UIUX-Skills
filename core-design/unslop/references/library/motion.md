# Motion for the current style

How things move in the December 2026 style (`style-board-2026-12.md`) and in playful, Not Boring-style products (`not-boring.md`). Read it with `craft.md` (motion rules) and `../../../../motion/emil-design-eng/` (whether to animate at all). Working code for every pattern is in `components/effects/`: `tab-bars.html`, `fab-and-menus.html`, `notch-frame.html`, `juice.html`, and for section 9 `gesture-physics.html`, `kinetic-type.html`, `image-transitions.html`, `scroll-scenes.html`.

## 1. Principles
1. **Every animation has a job:** show where something went, confirm an action, explain a relationship or reward a routine. If none applies, don't animate.
2. **Respond within one frame.** A press shows feedback on `pointerdown` (scale 0.94–0.97, darken, tilt), not on `click`. The rest can follow.
3. **Frequent actions stay fast; the payoff is where play goes.** Tabs, menus and toggles finish in under about 300ms of perceived time. The windup and payoff on a signature action can run 0.7–1.2s, because the person chose to hold.
4. **Things that travel use springs.** Indicators, pills, notches, discs and sheets move on a spring so a second tap mid-flight redirects them smoothly, keeping their speed. Keyframes restart, so use them only for one-shot effects (bursts, bubbles, badge pops).
5. **One motion family per product.** Pick two or three spring presets and one easing set, and reuse them everywhere.
6. **Exits are quicker and quieter than entrances:** 20–30% shorter, at most an 8–16px nudge toward where the thing is going, reversed stagger, on the same ease-out curve. Never ease-in in product UI: its slow start reads as lag. (The `fab-and-menus` and `notch-frame` demos still close on ease-in; that is a known exception, not the rule.)
7. **Animate transform, opacity, clip-path and filter only.** Never layout properties in a loop. The one exception is `max-width` on a short label (expanding tab), which is cheap at that size.
8. **Reduced motion is a design, not an off switch** (section 6).

## 2. Tokens
```css
:root {
  --ease-out: cubic-bezier(.23, 1, .32, 1);      /* entrances, hovers, most UI */
  --ease-in-out: cubic-bezier(.77, 0, .175, 1); /* things moving or resizing while on screen */
  --ease-drawer: cubic-bezier(.32, .72, 0, 1);   /* sheets, panels unrolling */
  --spring-css: cubic-bezier(.34, 1.4, .64, 1);  /* CSS overshoot for one-off pops (icons, chips, labels) */
  --t-press: 140ms; --t-fast: 180ms; --t-base: 240ms; --t-pop: 360ms; --t-payoff: 560ms; --t-windup: 900ms;
}
```
Spring presets (stiffness k, damping c, mass 1; the `Spring` helper in the effect files):

| Preset | k | c | Damping ratio | Feel | Use for |
|---|---|---|---|---|---|
| snappy | 520 | 40 | about 0.88 | settles fast, tiny overshoot | indicators, notches, compose pill, clip-path panels |
| bouncy | 420 | 24 | about 0.59 | one clear overshoot | the sliding pill, FAB rotation, press release squash |
| smooth | 260 | 32 | about 0.99 | no overshoot, calm | slide rails, large surfaces, anything in a work app |

Damping ratio = c / (2√k). Keep it between 0.55 and 1. Below 0.5 it wobbles and reads as cheap.

**Squash and stretch from speed:** while something travels, stretch it along the path and thin it across: `scale(1 + s, 1 - 0.4s)` with `s = min(0.35, |v| / 2600)` px/s. It returns to round when it stops, which is how a liquid or rubber pill reads.

**Arcs:** a disc that moves sideways hops on `y = -sin(progress·π)·12–14px`, tilting with speed (`rotate(v / 90deg)`, clamped to ±12°).

## 3. Choreography by pattern
### Bottom navigation (`tab-bars.html`)
| Variant | What moves | Values |
|---|---|---|
| Sliding pill | pill x on a bouncy spring; squash and stretch; new icon colour 160ms | k420 c24 |
| Expanding label | item padding and label `max-width` with `--spring-css` 420ms; label opacity fades in 90ms late | press scale 0.96 |
| Liquid bulge | the bar path is redrawn each frame around x; bump height drops up to 75% with speed; icon rises 14px with overshoot | snappy |
| Floating notch | notch and disc share x; disc hops on an arc and swaps icon at the top of the hop; label fades in at rest | snappy, hop 14px |
| Icon fill | top line slides and stretches (scaleX up to 1.9); icon fills and lifts 2px with overshoot | snappy |
| Bubble float | 3–5 bubbles rise 26–48px with drift, grow, then pop (scale 1.6, fade); dot springs in | 520–740ms each, 45ms stagger |
| Cinema badge | selected icon squashes (0.82, 0.9) then overshoots 1.08; badge pops 1.28 → 0.94 → 1 and rolls its digits (old up, new up from below) | 380ms, 420ms |

### Actions and menus (`fab-and-menus.html`)
- **Centre create:** + rotates to × (135°, bouncy). Actions fan up from the button, nearest first, `translateY(20–40px) scale(.6)` → rest with `--spring-css` 460ms and 45ms stagger. Close reverses the stagger, 220ms ease-in.
- **Glow pill:** on press it squashes (`scale(1.14, .86)`), the glow brightens in 120ms; on release it springs back with a kick and the glow fades over 400ms. Confirmation floats up 30px and fades over 1.4s.
- **Expandable menu:** six dots fold into an × (two dots stretch and rotate ±45°, four shrink away). The panel unrolls with `clip-path: inset(0 0 100% 0 round R)` → `inset(0 round R)`, `--ease-drawer` 420ms; rows rise 8px, 40ms stagger, starting 80ms in. Close in 260ms.
- **Compose in place:** the + pill's clip-path inset springs from its own width to the whole bar; other items fade out 160ms; the field fades in 160ms late. The + turns to ×.
- **AI shortcut:** the sparkle folds (scale 0.4, rotate 90°, fade), the conic gradient spins faster (6s → 2.4s a turn), and waveform bars follow smoothed noise. Stop by tapping again.

### Framed pages (`notch-frame.html`)
- **Notches reveal once on load:** clip-path from the frame's edge, 700ms ease-out, then their contents rise 6px with 50ms stagger. Never again on scroll.
- **Arrow chips** turn 45° on hover with `--spring-css`; round buttons fill to ink in 160ms; pressing scales to 0.94.
- **Product cards:** lift 4px, the product scales 1.06 and turns −2°, the notch button fills and its arrow turns 45°. All under 500ms, ease-out.
- **Hero slides:** headline lines drop into their masks (260ms ease-in), the image crossfades and settles from scale 1.04 over 1.2s, the new lines rise (700ms ease-out); the rail fill moves on a smooth spring.
- **Parallax swap (edge cut-outs):** the photo leaves 18% and turns 2° while the big word leaves only 6%, then both enter from the other side (620ms). Different speeds give depth.
- **Ring badge:** 18s a turn, eased up to 3.5× on hover via `playbackRate`, paused off screen.
- **Hotspots:** the label scales from the dot's side (`transform-origin` at the dot), 360ms overshoot in and 180ms out; the plus turns to ×.

### Dashboards and bento (from the streaming and music references)
- Cards lift 2–4px on hover; images inside scale 1.03; never tilt a whole dashboard card.
- Progress bars and timelines move linearly in real time; scrubbing follows the pointer 1:1 with no easing.
- Play and pause swap icons with the cross-fade in `craft.md` (scale 0.25 → 1, blur 4px → 0).
- A "now playing" card can breathe its glow with the audio level; nothing else on the page moves on its own.

## 4. Juice: layering game feel (from Not Boring)
Build a signature interaction in layers and check each layer adds something:

| Layer | Do | Example |
|---|---|---|
| 1. Press | instant visual response on pointerdown | core starts growing, key tilts and sinks |
| 2. Windup | progress you can see and hear building, 700–1,000ms, ease-in so it accelerates | ring fills, particles pull in, swell rises in pitch |
| 3. Cancel | releasing early plays the windup backwards about 3× faster, with a falling sound | the ring drains, the swell drops |
| 4. Payoff | a short, big event: pop with overshoot, rays, rotate-and-scale reveal | check pops from scale 0.2 and −90°, 12 rays fly out |
| 5. Follow-through | the world reacts slightly | two-frame 3px shake, core settles 1.12 → 1 |
| 6. Sound | variant per play, families, opposites sound opposite | "ka-thunk" plus two bright notes |
| 7. Haptic | matched to the sound; ticks for detents | `[14, 40, 28]`, 3–6ms ticks |

**Detents:** anything you scrub in steps (minutes, volume, rating) gets a tick sound and a short vibration per step, momentum with friction (velocity × 0.0025^dt) and a snap spring to the nearest step.

**Skins and big state changes** turn and scale (`scale(.9) rotateY(14deg)` at the midpoint, swap there) instead of fading.

Use juice on one or two signature actions. Everything else follows sections 1–3.

## 5. Implementation notes
- **CSS transitions** for state that toggles (hover, selected, open), because they retarget mid-flight.
- **WAAPI** (`el.animate`) for one-shot effects; remove the element or cancel the animation on finish.
- **rAF springs** for anything that travels or follows a gesture. Use real frame time, sub-stepped (about 1/240s per step), so 60Hz and 120Hz screens move at the same speed. The `Spring` helper in each effect file does this in 15 lines.
- **Gestures:** `setPointerCapture`, track velocity with a smoothed estimate, rubber-band past the ends at 0.35×, then hand the velocity to the spring.
- **GSAP** (`motion/gsap-*`) for long timelines and scroll-driven stories; don't pull it in for tab bars.
- **Sound:** WebAudio, created on the first user gesture, off by default, with a visible toggle (`juice.html` `Sfx`).

## 6. Reduced motion
| Normal | Reduced |
|---|---|
| Springs travel | jump to the end state (the helper does this) |
| Fan, unroll, slide, parallax | opacity only, 120–200ms |
| Bubbles, particles, rays, shake, tilt, ring spin | removed |
| Windup hold | keep the hold (it's a safety choice) but make the visuals a simple progress fill; offer undo |
| Number rolls | swap the text |
| Sound and haptics | unchanged if the user turned them on |

## 7. Testing motion
Static screenshots can't show motion. Check it like this:
1. **Frame strips:** with Playwright, trigger the interaction and take a screenshot of the component every 35–60ms for 8–12 frames, then tile them into a contact sheet. Look for: movement in the first frame, no jumps between frames, overshoot only where intended, a clean rest state.
2. **Interrupt:** trigger, then trigger the opposite action at about 40% of the way. It should reverse smoothly with no snap.
3. **Reduced motion:** emulate `prefers-reduced-motion: reduce` and repeat.
4. **Mobile width and touch:** 390px, tap targets, no horizontal overflow, the safe area.
5. **Frame rate:** watch the Performance panel for long frames during the animation; nothing above 16ms in steady state.

## 8. Product UI decision rules
Sections 1–4 cover the current style's signature motion. For everyday product UI (menus, modals, lists, forms,
buttons), decide with these rules. They come from `charles/charles-ux-animation` and `charles/charles-polish`, which
have working code (`references/recipes.md`) and a frame-by-frame capture kit (`scripts/web-frames.mjs`,
`frame-diff.mjs`).

**Should it move?** Keyboard actions and anything one person does 100+ times a day: no animation, hover highlights
included. A few times a session (menu, popover, modal, drawer, toast): animate inside the timing table. Rare (first
success, onboarding): up to 500ms a move and 2.5s in all. Then cut any motion that doesn't answer where something came
from, whether an action registered, or what changed.

**Which curve?**
| The element… | Curve |
|---|---|
| follows a finger, or can be thrown or redirected (drag, swipe, sheet, slider) | spring, duration 0.5, bounce 0 (0.1–0.3 only for physical, playful objects) |
| enters or leaves the screen | ease-out `cubic-bezier(.32, .72, 0, 1)`, both ways |
| stays on screen while it moves or resizes | ease-in-out `cubic-bezier(.77, 0, .175, 1)` |
| changes colour or hover state | `ease`, 150ms |
| is time itself (spinner, marquee, hold-to-confirm ring) | linear |

**How long?** Press, hover, colour 100–150ms · tooltip 125ms (its neighbours show at once once one is open) ·
dropdown, popover 150–250ms · modal, drawer, toast 200–300ms · moving or resizing in place 200–300ms · page or
shared-element move 300–400ms. Bigger and farther takes the longer end. If it feels slow, shorten it before touching
the curve. Marketing pages may run up to 1.5× for a calm or luxury brand; product UI never does.

**Starting shape.** Popovers and menus enter from `scale(.95)`, tooltips and modals from `scale(.97)`, always with
`opacity: 0`, never from `scale(0)`. Popovers grow from their trigger (`transform-origin`; Radix and Base UI expose it
as a CSS variable). Paired elements (modal and scrim) share one duration and curve.

**Press and hover.** `scale(.97)` on `:active`, never below .95, 150ms ease-out. Surfaces wider than 200px change
background instead. Hover lives inside `@media (hover: hover) and (pointer: fine)`; when hover moves or lifts
something, keep `:hover` on a still parent and move a child.

**Answer at once.** Pressed state on the same frame. Optimistic updates for actions that almost never fail. Delete,
archive and send leave at once with Undo for 5s+, sent when the window closes. Other submits: disable at once, show
the spinner only after 300ms, then keep it at least 500ms; past 1s, a skeleton the size of the result.

**Text and numbers that change.** Typed values update instantly. Numbers roll per digit: only changed digits, all in
the value's direction (up when it grows, carries included), 0.6em over 340ms on `cubic-bezier(.33, 1, .68, 1)`
through a 0.1em blur, in `tabular-nums` cells with no overflow clip. Labels of one to three words that change meaning
morph: shared letters glide (0.25s spring, no bounce), the rest fade. Longer text cross-fades in place, 200ms, through
a 4px blur. Animated characters are `aria-hidden`, with the full text beside them.

**Swap in place, never in sequence.** Stack old and new in one cell so nothing around them moves; icons cross-fade
through a 2px blur from scale .3 to 1 on a no-bounce spring. In Motion use `AnimatePresence mode="popLayout"`. An
element that is travelling or changing shape stays one element for the whole move.

**Fluid, never cut.** Before laying out a second state, decide which element becomes which (the button becomes the
form, the card becomes its detail), then shape both so it can: one element morphs position, size, radius and fill
(`layoutId` or a shared `view-transition-name`), 300–400ms spring, content arriving through a 4px blur.

**Physical moves.** A move that differs by more than 40px on both axes bows 10–20% off the straight line, scaling to
at most 1.3 at the peak with its shadow growing. Follow-through: non-text parts settle 20–40ms late or on a softer
spring (damping ratio 0.7–0.85), overshoot under 4%; text never lags. Anticipation (5–10% the opposite way over
80–120ms) only before a rare launch. Rubber band at bounds: past a 12px dead zone, a pull `d` moves `64·d/(d+150)`px.

**Staging.** One primary motion at a time; chain different motions (the photo lands in the cart, then the badge
bumps). Stagger copies 40–70ms apart, only the first six offset; distinct parts of one section 80–100ms apart. An
error shake: translateX 0, −10, 10, −6, 6, −3, 0px over 360ms, with focus moved to the field.

**Reduced motion** keeps the information: rolls and morphs become a cross-fade in place, loops stop on their best
frame, and only progress indicators keep moving. In Motion wrap the app in `<MotionConfig reducedMotion="user">`.

## 9. Springs in CSS, releases, attention and page effects (added 2026-12-25)

**Springs without JavaScript.** `linear()` easing is Widely available, so a real spring can be a CSS token:
`node scripts/spring.mjs --duration 0.35 --bounce 0.2 --name pop` prints the easing, its matching length, and the
stiffness and damping for the rAF helper.
- Think in **duration and bounce**: `k = (2π / duration)²`, `c = 2 · (1 − bounce) · √k`. SwiftUI and Motion use the
  same idea, though Motion's plain `duration` means time to settle, so its numbers don't transfer one to one.
  Section 2's presets are: snappy 0.28s / 0.12, bouncy 0.31s / 0.41, smooth 0.39s / 0.
- The CSS duration is the settle time, longer than the feel (0.35s of feel is about half a second). Always set the two together.
- It is still a recording of a spring: retargeted mid-flight it starts again from zero speed. Use it for toggles and
  one-shot moves, and the rAF spring for anything a finger can grab.
- Never put an overshooting curve on `opacity` or colour.

**Letting go** (`gesture-physics.html`; Apple, WWDC18 session 803).
1. Project first: `coast = v / 1000 · rate / (1 − rate)` px. Choose the stop nearest to where the throw *would* end,
   not to where the finger left. Rate .998 suits a full screen, .995 to .996 a small box.
2. Hand the finger's speed to the spring, so nothing changes speed at the moment of release.
3. Bounce only if the finger had speed. Tapped: bounce 0. Thrown: 0.15 to 0.2.
4. Measure speed over the last 80ms, and treat a finger that rested 60ms before lifting as still.
5. Wait about 10px before calling it a drag, then lock the direction.
6. Things leave the way they came. Something that slides in from the right and exits downward feels sent away.

**Where the eye is.** Before animating, write down what the viewer is looking at, then start the next event there or
have the current one travel to it. Two things starting at once in different places means one is missed.
Stagger is style, not clarity: in controlled tests, staggering many moving items had a negligible or even negative
effect on people's ability to follow them (Chevalier, Dragicevic, Franconeri, 2014). For lists that *arrive*, a short
stagger is fine. For items that *change places* (sort, filter), move them together with an ease-in-out, and move
related items as a group.

**Strobing.** A big object that moves far between frames breaks into copies. Slow it, shorten the distance, or stretch
or blur it along its path. On a 60Hz screen, check anything faster than about 40px a frame in a frame strip.

**Page effects: pick by what the page has to say.**
| Need | Use | Limit |
|---|---|---|
| A headline that arrives | masked line rise (`kinetic-type.html` 1), split on real line breaks | once, on display type |
| One word that is the message | the word acts its meaning (`kinetic-type.html` 3): weight, drift, shake | one to three words |
| A playful wordmark | weight wave with fixed letter cells (`kinetic-type.html` 2) | needs a variable font |
| Moving between pictures | one shader transition tied to the subject (`image-transitions.html`) | one kind per site, about 1.1s |
| Entering a place or product | the window that opens to full bleed (`scroll-scenes.html`) | one per page |
| A sequence of moments | sideways walk, or a marker riding a drawn route (`scroll-scenes.html`) | 200 to 300vh each, three at most |
| A band of energy between sections | ticker that leans with scroll speed (`scroll-scenes.html`) | one, with a pause button |

- A shader transition must be interruptible: copy the current frame to a texture and leave from it.
- Scroll scenes in CSS (`view-timeline` plus the `contain` range on a sticky child) need no listeners. Write the static
  layout first and put the scene inside `@supports` and `prefers-reduced-motion: no-preference`.
- Scroll-*triggered* CSS (`animation-trigger`) is Chromium only: see `production/web-platform/references/patterns.md`.

Sources: [WWDC18 Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/),
[Chrome's linear() guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/physics-based-easing),
[Motion's spring source](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/generators/spring.ts),
[staggering study](https://ieeexplore.ieee.org/document/6876010/) (abstract and introduction read, not the full paper),
[School of Motion on eye tracing](https://www.schoolofmotion.com/tutorials/eye-tracing-animation). The numbers in the
page-effects table, the 60 and 80ms windows and the 40px strobing limit are ours, set by building and testing the demos.

## Checklist
- [ ] Every animation has a written purpose in `.unslop/motion.md`.
- [ ] Press feedback on pointerdown; frequent interactions under about 300ms.
- [ ] Travel uses the shared spring presets and is interruptible.
- [ ] Exits faster than entrances; stagger reversed on close.
- [ ] Only transform, opacity, clip-path and filter animate.
- [ ] At most one signature juice moment per screen, with cancel and payoff.
- [ ] Sound off by default, with a toggle; haptics never relied on.
- [ ] Reduced motion mapped as in section 6.
- [ ] Releases project the throw, keep its speed, and bounce only when thrown (section 9).
- [ ] Frame strips checked for each interaction.
- [ ] Product UI follows section 8: no motion on keyboard or all-day actions, curves and durations from its tables,
      nothing from `scale(0)`, swaps in place, numbers rolling only the digits that changed.
