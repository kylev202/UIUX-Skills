# Not Boring Software: design and game feel study

Not Boring Software (also written !Boring; earlier Andy Works) is Andy Allen and Mark Dawson's small studio. Allen co-founded FiftyThree, makers of Paper. Their iOS utilities are Weather, Calculator, Timer, Habits, Vibes and Camera. Habits won an Apple Design Award in 2022, and Weather was a finalist in 2021. This file records their approach and how to bring it to web UI. Working web versions of the techniques are in `components/effects/juice.html`; motion values are in `motion.md`.

Everything below is paraphrased from the studio's own writing, Apple's editorial and interviews (sources at the end). Their apps, skins, sounds and 3D models are theirs: learn the principles, don't copy the assets or the look of a specific skin.

## What they believe
- **Utilities can have personality.** People check the weather, a timer or a habit list every day. Those automatic actions deserve to feel good, not just work. The studio pitches its apps as built like a game and run like an app.
- **Feel matters most on routine actions.** Celebration isn't only for milestones. The check you tap every day is where game feel pays off.
- **Single purpose, finished.** Each app does one thing, with "not a button more". They see each app as complete, with no feature creep.
- **Screens remove physical feedback, so add it back:** animation, sound and haptics, used together and on purpose.
- **Privacy and no ads,** paid for by memberships and collectible skins.

## Visual language
- **Built in a game engine.** Every control is a 3D object, lit and modelled. Dials turn, sliders have weight, and buttons tilt toward where you press them (Camera).
- **Low-poly, PS1-era 3D,** not photoreal. Chunky, readable, a little toy-like.
- **Big, readable numbers.** Calculator and Timer are designed to be read from across a room. Timer shows only minutes ("no hours or seconds") and scrolls to set.
- **Skins change everything:** materials, colours, sounds, lighting. Examples include iridescent Opal, Lego-like Bricks, Cedar and the Debug skins (Depth, Normal, Wireframe) that show the 3D scene's structure. Skins are collectible, which turns the look into part of the product.
- **Show your work.** Calculator keeps the expression visible to prevent mistakes.
- **Hidden things to find.** Weather hides clues that unlock skins and features.

## Interaction and motion
- **Every action needs a windup, and big actions need a big one.** Habits replaces a tap with a long press, so the check feels deliberate and can't be hit by accident. The whole screen is the button.
- **Instant response, then build.** The press starts an animation at once (particles feed a growing sphere), so people know to keep holding. **Letting go early plays the build backwards** to reset. The studio calls this a critical detail.
- **Payoff:** the sphere and check pop in and a big starburst fills the screen, like a hit in a game. The burst uses the active skin's colours.
- **Transitions turn and scale instead of fading,** which suits 3D. The same move is reused for scene changes.
- **Things mentioned but not used in Habits:** screen shake, recoil, particles beyond the build, freeze frames. Keep them in reserve and use them sparingly.
- **Timer overshoots:** at zero it flips and counts up, so you know how late you are.
- **Calculator is playable:** keys respond with sound and animation, and you can play the keypad like an instrument.

## Sound
- **Variation stops sound from grating.** Each button plays one of about 8–12 slightly different versions of its sound (pitch, volume, timing or mix), picked at random, like real keys or footsteps in a game. Pitch or filters can also follow hit position, speed or hold time.
- **Layering:** a reverse whoosh for the build, a percussive hit to punctuate, musical tones for mood. Sources can be recorded, synthesised or played.
- **Jobs sound can do:** confirm a common action with a short acknowledgement; give success and error their own sounds; celebrate; make something feel physical (crumpled paper); shape mood (notes that rise as items are checked off); suggest a world (ambient sound per weather event).
- **One sound world per app.** Similar actions share a family (same tone, instruments, effects). **Opposite actions sound opposite:** reverse the sound or move its emphasis from start to end.
- **Mute switch:** roughly half of phones are on silent. Not Boring plays sound anyway because sound is the experience, with clear controls (all sound, music only, key alerts only, volume). On the web, keep sound off until the user turns it on.
- **Test on real speakers and earbuds,** and prototype by laying sound over a screen recording.

## Haptics
- **Haptics are sound for touch,** with two controls: intensity and sharpness (amplitude and frequency). They work when the phone is muted.
- **Simple ticks and detents** use the platform's stock patterns. **Signature moments** get a custom pattern; for the Habits check, they generated one from the sound file and cleaned it up.
- **Pair haptics with sound,** because each changes how the other is perceived. Use haptics alone where sound would intrude.

## Bringing it to the web
| Native technique | Web version | In `juice.html` |
|---|---|---|
| 3D controls in SceneKit | CSS 3D transforms (`perspective`, `rotateX/Y`, `translateZ`), layered shadows; three.js / R3F only for a real 3D scene (`components/r3f.md`) | tilting keypad |
| Long-press check with build and reverse | Pointer down starts a progress value driven by rAF; release reverses it at about 3× speed; keyboard: hold Space or Enter | hold to check |
| Particles and starburst | small 2D canvas, DPR capped at 2, no particles under reduced motion; SVG or HTML rays with WAAPI | hold to check |
| Sound variants | WebAudio: synthesise or decode once, randomise playbackRate or pitch ±4–8%, gain ±15–25%, filter ±15%, start 0–6ms | `Sfx` |
| Haptics | `navigator.vibrate()` on Android Chrome only; iOS Safari has none, so never rely on it | `Haptics` |
| Scroll to set with detents | pointer drag with momentum and friction, snap to whole units with a spring, a tick sound and vibration per unit, arrow keys and wheel too | swipe-to-set ruler |
| Rotate-and-scale transitions | WAAPI `scale(.9) rotateY(14deg)` through the midpoint, state swap at about 45% | skins |
| Skins | CSS custom property sets on a `data-skin` attribute; recolour particles and rays from the same tokens | skins |

### Web rules
- **Opt-in sound.** Browsers block audio before a user gesture anyway. Show a visible sound toggle and remember the choice in `localStorage` (wrapped in try/catch).
- **Respect reduced motion:** keep instant state changes and sound and haptics if the user turned them on; drop particles, shake, tilt and long builds (a hold can become a tap plus undo).
- **Performance:** animate transform and opacity only; one canvas at most per view; pause anything continuous off screen.
- **Spend juice where it counts.** Pick one or two signature moments per product (the check, the start button, the primary save) and make them excellent. Navigation, forms and settings stay calm and fast.
- **Never block the task.** A windup must be short (700–1,000ms) and only on actions where a deliberate press helps (completing, sending, deleting). Offer the plain path for keyboard and assistive tech.

## Sources
- [The Art of Game Feel in Product Design: The World's Most Satisfying Checkbox](https://notbor.ing/words/the-most-satisfying-checkbox) (Not Boring)
- [The Sound of Software](https://notbor.ing/words/the-sound-of-software) (Not Boring)
- [notbor.ing/llms.txt](https://notbor.ing/llms.txt) (studio summary of apps and skins)
- [Behind the Design: (Not Boring) Habits](https://developer.apple.com/news/?id=9ab1g4r3) (Apple Developer)
- [Developer Spotlight: (Not Boring) Weather](https://apps.apple.com/us/story/id1591100111) (App Store)
- [Andy Allen on the Launched podcast](https://www.revenuecat.com/blog/growth/andy-allen-not-boring-software-launched-podcast-2026) (RevenueCat, 2026)
- [(Not Boring) Timer](https://apps.apple.com/dk/app/not-boring-timer/id1531048091) and [(Not Boring) Calculator](https://apps.apple.com/app/id1533591596) App Store pages
