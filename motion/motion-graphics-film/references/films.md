# The fourteen films

To watch a film, open `films/<name>/watch/watch.webp` (see `films/README.md`). Each folder has the source, a
`stills.webp` with four frames and a `watch/` folder with a small playable copy. The code is kept as it was written: dense, single-purpose and meant to be
read and borrowed from. Only `kit/` is tidied and tested. Frames, simulations and sound files are
generated, so run the steps in order from inside a copy of the folder.

| Film | Idea | Technique worth borrowing | Order to run |
|---|---|---|---|
| `01-keep-moving` | Point, line, plane, cube: each made by moving the last | Canvas renderer with real motion blur | `audio.py`, `node render.cjs full <out>` |
| `02-look-closer` | One endless zoom, each object hides the next world | Nested zoom, sound driven by the picture's own motion, reversed rewind | `node curves.cjs` (writes `k.json`), then same as 01 |
| `03-lang` | A lacquer painting revealed by polishing | Layered texture, gold leaf, water mirror, pentatonic score | `tex.py`, `film.py`, `audio.py` |
| `04-new-angle` | One object reads "?" and "!" | Stacked-layer sculpture, C++ path tracer, voice-like synthesis | build `rt.cpp`, `post.py`, `audio.py` |
| `05-soft-wins` | A balloon beats a bed of nails | Soft contact simulation, Blender materials | `sim.py`, `scene.py`, `title.py`, `audio.py` |
| `06-ma` | One Vietnamese word, six accents, six lives | Parametric letters, sung tones | `audio.py`, `node render.cjs` |
| `07-jump-in` | A scared character decides to leap | Rig with anticipation, held poses, simulated antenna | `rig.py` is imported by `scene.py`, then `post.py`, `audio.py` |
| `08-change-state` | Each word is made of what it names | FLIP liquid, smoke particles, chrome shading | `sim.py`, `render.py`, `audio.py` |
| `09-change-state-cartoon` | The same words as one cartoon character | Ink outline, halftone, faces on type | `sim.py`, `toon.py`, `audio.py` |
| `10-same-hero` | One run cycle through eight art styles | One pose class drawn by eight renderers | `film.py` (uses `core`, `w1`, `w2`), `audio.py` |
| `11-every-line-matters` | A drawing becomes a camera | Procedural hard-surface model, passes to line art, exploded view | `rend.py p`, `rend.py b`, `comp.py`, `audio.py` |
| `12-never-looked-away` | Your eye follows what moves: one dot crosses eight scenes, and its path is an eye | Eye trace across cuts, a melody read from the dot's height, iris, whip and dive transitions, `kit/motion.js` | `python3 audio.py a.wav`, `node ../../kit/render.cjs . <out>`, then `kit/finish.sh` at 60 fps, 14 s |
| `13-made-of-watching` | Film 12 remade abstract: one cast of shapes climbs, drops, is thrown, pressed and spun, and turns out to be the parts of an eye | Pose-to-pose tracks for each shape, a chosen colour for every overlap, a camera that keeps masses cropped, no cuts | As film 12, then `kit/finish.sh` with `60 14 21` |
| `14-heard-a-painting` | Every note is one brush stroke, so the finished abstract painting is the whole song; then a lamp crosses it and plays it back | Wet paint from bristles (picked-up colour, relief lit from the side), one `score.py` read by both picture and sound | `python3 paint.py frames --part 0/4` … `3/4` at once, `python3 audio.py a.wav`, then `kit/finish.sh` with `60 16 20` (needs opencv-python-headless, scipy, Pillow) |

## Fonts
- 01 and 02 expect `font.ttf`: Bricolage Grotesque. 04, 06, 07, 08 and 12 use Inter (12 needs it installed; 07 and 08 read it from
  `/usr/share/fonts/opentype/inter`). 09 expects `titan.woff` (Titan One); 10 expects that plus `bang.woff`
  (Bangers) and `pix.woff` (Press Start 2P). None of these are stored with the films: get them from their
  open-licence sources.
- 05 finds Bricolage Grotesque Bold in `image-direction/canvas-design/canvas-fonts`.
- 03 uses Lora from `image-direction/canvas-design/canvas-fonts`.
- 11 includes `jost.ttf` and `jostb.ttf` (Jost, SIL Open Font License 1.1).

"FORMA", "Pip" and all slogans are invented and haven't been checked for trademarks.
