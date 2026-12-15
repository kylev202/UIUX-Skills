# `charles/`: Charles Liu's skills (vendored)

19 skills from [LemonFace0309/charles-skills](https://github.com/LemonFace0309/charles-skills) at commit `f9d598c`
(14 Dec 2026), copied on 15 Dec 2026. MIT licence (`LICENSE`, Copyright (c) 2026 Charles Liu), except
`charles-unslop`, which is CC BY 4.0 like the heydamir unslop it adapts, and the Paper Shaders in
`charles-hero-effects/kit/vendor/`, which keep their Apache-2.0 licence and NOTICE. Fonts keep their OFL files, and
`charles-3d-explainers/kit` lists its model and texture sources in `NOTICE.md`. Each skill's README has its own credits.

**How they fit this repo.** `core-design/unslop` stays the driver for UI work. The rules these skills share with it
(compositing, states, spacing, radii, product-UI motion) are merged into `unslop/references/library/craft.md` and
`motion.md` section 8. Load a skill here when a task needs the specialist depth it owns, and never run two taste
skills as drivers at once.

## The skills

### Design judgment (overlap with `core-design/`)
| Skill | Use it when | Relation to what's already here |
|---|---|---|
| [charles-unslop](charles-unslop/) | A screen looks AI-made | Same source as `unslop`'s `references/heydamir/`. Reference only; `unslop` drives |
| [charles-design-principles](charles-design-principles/) | Building or critiquing a screen on 14 principles with exact values | Merged into `craft.md`; its `references/` go deeper (layers, states, colour) |
| [charles-polish](charles-polish/) | A working screen needs a finishing pass, scored 3→10 | Its capture scripts (`web-frames.mjs`, `frame-diff.mjs`, `edges.mjs`, `sheet.mjs`) verify motion frame by frame |
| [charles-ux-animation](charles-ux-animation/) | Product-UI motion: easing, timing, number rolls, text morphs, fluid morphs | Merged into `motion.md` §8; `references/recipes.md` has the code |
| [charles-unreasonable-craft](charles-unreasonable-craft/) | Award-level bar (Awwwards SOTD, Apple Design Award) | Same loop as `unslop` (directions, critique, log); use its jury critique and verification refs |
| [charles-design-laws](charles-design-laws/) | A screen or flow is confusing or cluttered | 20 Laws of UX, each with a build rule and a check; deepens `frontend-web-design` §2f |
| [charles-design-tips](charles-design-tips/) | A screen works but looks thrown together | 20 measurable tips; the numeric ones are merged into `craft.md` |

### New capabilities
| Skill | Use it when |
|---|---|
| [charles-color-analysis](charles-color-analysis/) | Colours clash or feel muddy: a measured critique (area, lightness, hue gaps, chroma, APCA contrast) with exact OKLCH/hex fixes and before/after previews. Fills the "colour science" gap the root README listed |
| [charles-store-screenshots](charles-store-screenshots/) | App Store / Google Play screenshot sets, rendered at each store's sizes |
| [charles-hero-mockups](charles-hero-mockups/) | Landing-page hero concepts as images before building |
| [charles-hero-effects](charles-hero-effects/) | Live hero effects added one at a time: grain gradient, prism glass, depth parallax, clouds and god rays |
| [charles-liquid-glass](charles-liquid-glass/) | A draggable Apple-style liquid-glass tile that bends the real hero under it, in four looks |
| [charles-create-graphics](charles-create-graphics/) | Posters and stamps with live type in 20+ named looks (botanical, space age, Japanese Swiss, neo-Swiss…) |
| [charles-create-posters](charles-create-posters/) | One witty picture-idea poster for a company or brand |
| [charles-extract-aesthetic](charles-extract-aesthetic/) | Extract a style from examples into a guide, tested blind against the originals |

### Motion graphics and video
Written for Charles' reel pipeline. They work in any folder, but some paths into his `claude-editing` repo are
"when present", and `charles-arcade-assets` expects his sprite library for its mascots.
| Skill | Use it when |
|---|---|
| [charles-3d-explainers](charles-3d-explainers/) | Cinematic three.js explainers and cutaways timed to a voiceover |
| [charles-explainers-assets](charles-explainers-assets/) | A visual per point a video makes, timed to the words |
| [charles-arcade-assets](charles-arcade-assets/) | Pixel-art, game-style motion graphics timed to a voiceover (HyperFrames) |
| [charles-launch-videos](charles-launch-videos/) | Beat-cut launch films of a real interface, built in Remotion |

## Left out
`charles-app-audit` (security, not design), `charles-claude-editing`, `charles-reel-plans` and
`charles-scripting-voice` (Charles' personal reel pipeline and voice), and the `qol` shelf (eli14, learn-anything,
review-artifact, storage-cleanup, analytics-deep-dive). Links to them point at the upstream repo.

## Changes from upstream
- Flattened from `skills/<shelf>/<name>/` to `charles/<name>/`; README links between skills rewritten to match, and
  links to skills left out point at GitHub.
- The two demo videos in `charles-3d-explainers/README.md` link to the upstream copies instead of being vendored (12 MB).
- Nothing else changed. To update, re-copy from upstream and reapply these two steps.
