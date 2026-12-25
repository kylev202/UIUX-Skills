# Effects: original vanilla implementations

Framework-free HTML/CSS/JS versions of the effects that come up most. They were written from scratch for this library (MIT, same as the repo), so you can copy them into any project. Each file is a working demo. Open it to see the effect, then copy the marked `/* effect */` CSS and the script function.

Motion values and choreography for these live in `../../motion.md`; the style they come from is in `../../style-board-2026-12.md` and `../../not-boring.md`.

Every effect handles `prefers-reduced-motion`, touch devices (no hover-only meaning), off-screen pausing where it animates continuously, and a DPR cap for canvases.

| File | Effects | Use for | React Bits equivalent |
|---|---|---|---|
| `split-text.html` | word/char stagger entrance | hero headline, once | SplitText, BlurText |
| `scroll-reveal.html` | enter-on-view; word-by-word brighten | section content; one manifesto line | AnimatedContent, FadeContent, ScrollReveal |
| `pointer-cards.html` | spotlight, tilt + glare, glare sweep | feature/product/pricing cards (one per page) | SpotlightCard, TiltedCard, GlareHover |
| `magnetic-and-border-beam.html` | magnetic button, travelling border light | the one primary CTA | Magnet, StarBorder |
| `marquee.html` | seamless logo/phrase loop | social proof, tickers | LogoLoop |
| `numbers.html` | count-up, odometer digits | one stats band; live prices/metrics | CountUp, Counter |
| `grain-and-gradients.html` | SVG grain overlay, CSS mesh gradient, progressive edge blur | killing flat gradients; light hero backdrop; scroll edges | Noise, Grainient, GradualBlur |
| `dot-grid.html` | spring dot grid with shockwave (canvas) | quiet interactive texture | DotGrid |
| `shader-background.html` | WebGL runner + `silk` and `rays` shaders | one atmospheric hero | Silk, LightRays |
| `confirm-controls.html` | hold-to-confirm, act-then-undo fuse | destructive or paid actions | HoldButton, FuseButton |
| `scroll-stack-and-nav.html` | sticky card stack, gliding nav indicator | 3–5 step stories; nav, tabs, toggles | ScrollStack, PillNav |
| `tab-bars.html` | seven bottom navs: sliding pill, expanding label, liquid bulge, floating notch, icon fill, bubble float, badge roll (shared spring) | mobile app or mobile web nav | Dock, GooeyNav (partly) |
| `fab-and-menus.html` | centre create fan, glow action pill, expandable menu panel, compose-in-place, AI listening pill | the one primary action beside a bottom bar; overflow tools | none |
| `notch-frame.html` | inverted-corner notches, edge cut-outs with parallax swap, corner-notch product cards, slide rail, rotating ring badge, hotspots | framed heroes and product grids in the Dec 2026 style | CircularText (ring only) |
| `juice.html` | Not Boring-style game feel: WebAudio sound variants, haptics, hold-to-check with windup, cancel and burst, tilting keypad, swipe-to-set ruler with detents, rotate-and-scale skins | one signature interaction in a playful product | none |
| `image-transitions.html` | five interruptible shader transitions (melt, ripple, slats, ink, whip) and a liquid pointer trail | one hero gallery, project index or product switcher | none |
| `kinetic-type.html` | masked line rise, weight wave, words that act their meaning, text on a path | one display line per page | SplitText (rise), VariableProximity (wave), CurvedLoop (path) |
| `scroll-scenes.html` | CSS-only pinned scenes: opening window, sideways walk, marker on a drawn route; plus a scroll-speed ticker | one or two scenes on a story page | ScrollVelocity (ticker only) |
| `gesture-physics.html` | throw to a corner with projection, sheet that keeps the finger's speed, spring tuner that prints CSS | cards, sheets, swipes; choosing spring presets | none |

## Rules when using them

- Restyle to the project's tokens. The demo colours, fonts and copy are placeholders. Don't ship "Signal, not noise."
- Use one effect per job, and keep the budgets in `../README.md`.
- To add a new shader, add a fragment string to `SHADERS` in `shader-background.html`. Keep the runner as it is: it already handles DPR, visibility pause, reduced motion and the no-WebGL fallback.
- If you write a new effect for a project and it turns out well, add it here in the same format: header comment (what, use, knobs, a11y), demo markup, self-contained code.
