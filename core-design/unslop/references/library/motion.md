# Motion for the current style

How things move in the December 2026 style (`style-board-2026-12.md`) and in playful, Not Boring-style products (`not-boring.md`). Read it with `craft.md` (motion rules) and `../../../../motion/emil-design-eng/` (whether to animate at all). Working code for every pattern is in `components/effects/`: `tab-bars.html`, `fab-and-menus.html`, `notch-frame.html`, `juice.html`.

## 1. Principles
1. **Every animation has a job:** show where something went, confirm an action, explain a relationship or reward a routine. If none applies, don't animate.
2. **Respond within one frame.** A press shows feedback on `pointerdown` (scale 0.94–0.97, darken, tilt), not on `click`. The rest can follow.
3. **Frequent actions stay fast; the payoff is where play goes.** Tabs, menus and toggles finish in under about 300ms of perceived time. The windup and payoff on a signature action can run 0.7–1.2s, because the person chose to hold.
4. **Things that travel use springs.** Indicators, pills, notches, discs and sheets move on a spring so a second tap mid-flight redirects them smoothly, keeping their speed. Keyframes restart, so use them only for one-shot effects (bursts, bubbles, badge pops).
5. **One motion family per product.** Pick two or three spring presets and one easing set, and reuse them everywhere.
6. **Exits are quicker and quieter than entrances:** about 60% of the time, a shorter distance, ease-in, reversed stagger.
7. **Animate transform, opacity, clip-path and filter only.** Never layout properties in a loop. The one exception is `max-width` on a short label (expanding tab), which is cheap at that size.
8. **Reduced motion is a design, not an off switch** (section 6).

## 2. Tokens
```css
:root {
  --ease-out: cubic-bezier(.23, 1, .32, 1);      /* entrances, hovers, most UI */
  --ease-in: cubic-bezier(.4, 0, 1, 1);          /* exits only */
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

## Checklist
- [ ] Every animation has a written purpose in `.unslop/motion.md`.
- [ ] Press feedback on pointerdown; frequent interactions under about 300ms.
- [ ] Travel uses the shared spring presets and is interruptible.
- [ ] Exits faster than entrances; stagger reversed on close.
- [ ] Only transform, opacity, clip-path and filter animate.
- [ ] At most one signature juice moment per screen, with cancel and payoff.
- [ ] Sound off by default, with a toggle; haptics never relied on.
- [ ] Reduced motion mapped as in section 6.
- [ ] Frame strips checked for each interaction.
