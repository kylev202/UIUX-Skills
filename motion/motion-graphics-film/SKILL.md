---
name: motion-graphics-film
description: "Make short motion-graphics films (5 to 15 seconds, 1080p, with synthesised sound) entirely in code, with no AI video generator, stock or connector. Use for brand films, product teasers, logo or tagline stings, kinetic type, cartoon or multi-style animation, liquid, smoke and material effects, and 2D-drawing-to-3D product films. Covers finding the idea, timing picture to sound, choosing a renderer (canvas, numpy, Blender through pip), modelling, checking and encoding, with a canvas motion kit and the source of fourteen finished films."
---

# Motion graphics film

Everything here was learned by making fourteen films. Each one's code is in `films/`; what it
taught is in `references/lessons.md`. Read that file before designing, and watch the films
closest to the job (`films/<name>/watch/watch.webp`) before writing code.

## Workflow

1. **Brief.** Brand, product, the one thing to feel, where it plays, length and frame rate.
   No brand given? Say so, invent a neutral one and mark it as invented.
2. **Idea first**, with `workflow/keep-inventing` and `references/lessons.md`, section 1. Write one sentence that is true of the
   brand. List the obvious pictures and skip them. The film must be clear in three seconds
   with the text covered. One idea per film.
3. **Beat sheet.** Pick a tempo whose beats fall on whole frames: 120 BPM at 30 fps is 15 frames a
   beat, 144 BPM at 60 fps is 25. Put every event on that grid, in one table of
   time, picture and sound. Both the renderer and the sound script read their times from it.
4. **Pick the renderer** (table below) and make it a pure function of the frame number, so any
   frame can be rendered alone, in any order, in parallel. Simulations bake to disk first.
5. **Rough pass.** Small, every frame or every third, on one contact sheet. Fix framing,
   overlaps and poses here. Canvas films: `node kit/render.cjs films/<name> out --every 6 --sub 1`. Never start a long render before this pass looks right.
6. **Sound** with `kit/sound.py`: one event per visible hit, tuned to the music's key.
7. **Full render**, split into parallel jobs that don't exceed the machine's cores. Give the
   user a time estimate from one real frame, and send a preview if it will take long.
8. **Finish and check.**
   ```bash
   kit/finish.sh "frames/%04d.png" a.wav out.mp4 30 5
   python3 kit/check.py out.mp4 --hits 1.0,1.5,2.0 --sheet sheet.png
   ```
   Look at the sheet and at full-size frames around every transition.
9. **Record** the film in the `keep-inventing` journal, and store its `watch/` files with `kit/read_film.py`.
10. **Deliver** the film and a still poster. Say what was measured, that you can't hear the
   sound, that there is a flash if there is one, and that names and slogans need a trademark check.

## Which renderer

| The film is… | Use | Start from |
|---|---|---|
| Flat shapes, kinetic type, several scenes | Canvas 2D in headless Chromium, with `kit/motion.js` and `kit/render.cjs` | `films/13-made-of-watching` (abstract, no cuts), `films/12-never-looked-away` (both use the kit), `films/01-keep-moving`, `films/02-look-closer` |
| Custom letters that act | Canvas, parametric letter skeletons | `films/06-ma` |
| Painterly, texture, 2D cartoon, many styles | numpy + OpenCV, supersampled | `films/03-lang`, `films/09-change-state-cartoon`, `films/10-same-hero` |
| Liquid, smoke, particles | numba simulation, then numpy | `films/08-change-state` |
| Real 3D, product, soft bodies, character | Blender Cycles through `pip install bpy` | `films/05-soft-wins`, `films/07-jump-in`, `films/11-every-line-matters` |
| One custom object with exact light | Small C++ path tracer | `films/04-new-angle` |

Needs: Python with numpy, scipy, opencv-python-headless, pillow (plus numba, bpy, OpenEXR where a
film uses them), Node with Playwright for the canvas films, and ffmpeg.

## Hard rules

- Abstract or flat style: read `references/abstract.md` first. Draw the force, not the object; no icons in empty space.
- The final frame is a poster: brand, line and image readable as a still, held at least 0.5 s.
- Text slides, wipes or is built from the idea. Only characters and objects squash.
- Know where the viewer is looking at every cut. Run `M.eyeTrace` on the thing they follow (lessons, section 8).
- Measure, then claim. Never say a sound is in sync, or a film is good to hear, without the reading.
- Fonts need an open licence. Sounds are synthesised, never sampled from someone's recording.
- Study a reference for its principles. Don't copy its character, set or story.
- No more than three flashes in any second; mention any full-screen flash.

## Beyond video

A canvas film can run live in a page, or share its drawing code with one: `motion/film-on-web`.

The same model can drive a page. `templates/website-library/11-forma-camera` is film 11's camera,
exported to a 0.7 MB `.glb`, with the ink-to-metal change moved into a shader and tied to scroll.
For a new one, use `motion/scroll-3d-story`.

## Files

- `references/lessons.md`: ideas, timing, sound, type, cartoon, 3D, web export, mistakes to avoid
- `references/abstract.md`: how to build abstract frames, four styles and when to use each, the squint test
- `studies/abstract/`: the same two scenes in those four styles (`art.js`, `render.cjs`, `stills.webp`)
- `references/films.md`: each film's idea, technique, how to run it, and limits
- `kit/motion.js`, `kit/render.cjs`: easing, springs, paths, transitions and motion blur for canvas films; parallel frame renderer
- `kit/sound.py`, `kit/finish.sh`, `kit/check.py`: synth and mix, encode, measure
- `kit/read_film.py`: turns any video, yours or a reference, into a picture and notes an agent can read
- `films/README.md`, `films/<name>/`: what to take from each film; source, `stills.webp` and `watch/` (timed frames with sound, notes, small copy)
