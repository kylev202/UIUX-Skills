---
name: scroll-3d-story
description: "Build a website where one live 3D object or scene stays behind the page and scrolling changes it: assembles, explodes, slides, lights up, changes material or time of day. Use for 3D scroll sites, scrollytelling product pages and interactive 3D launches. Includes a reusable three.js stage, a Blender-to-web export script, a bundler, a scene-by-scene test script and two finished examples that share no visual idea."
---

# Scroll-driven 3D story

One canvas, one scene, one number: the scroll position. Each page section has a pose, and the scene moves
between poses. `kit/stage.js` does that part for any object. **Your job is the idea.**

## Steps

1. **Find the idea** with `workflow/keep-inventing` (read its journal first, so you don't repeat one).
   Complete this: *"As you scroll, ___ becomes ___, because the product ___."* If the last part is weak,
   it's decoration. Look for a mechanism only 3D can do, not a model that spins.
2. **Direction** with the design driver, `core-design/unslop`: palette, type, layout. Don't reuse the look
   of either example.
3. **Storyboard** 4 to 6 sections, each with one change, one short text and at most one control. Write the
   ending first: it should turn over what the opening said.
4. **Model** in code with Blender (`pip install bpy`), or take a supplied `.glb`. Group objects by part,
   give moving parts a pivot, bevel edges. `templates/website-library/12-sill-lamp/model.py` is a short full example.
   Modelling and light advice: `motion/motion-graphics-film/references/lessons.md`, section 5.
5. **Export and bundle**
   ```bash
   python3 model.py raw.glb            # calls kit/export_glb.py
   kit/build.sh <site> raw.glb         # shrinks to src/model.glb, bundles src/main.js to app.js
   ```
   Leave out `raw.glb` when only the code changed.
6. **Pose and animate** in `src/main.js`: `poses` for the camera, `frame(stage)` for everything else.
7. **Check every scene**
   ```bash
   node kit/shoot.cjs <site>/index.html <out folder> 1440x900 820x1180 390x844
   ```
   Look at the pictures, and also at points *between* sections, where most faults hide.
   Then `production/a11y-testing` and `production/web-performance`.
8. **Record it** in the journal: the idea, the new move, what you learned, what to try next.

## The stage

```js
import { createStage, mix, ease } from 'stage';
const stage = await createStage({
  canvas, glb, materials: { metal, glass },            // keys = material names in the model
  poses: { hero: { az: -20, el: 8, d: 20, t: [0, 1, 0], box: [8, 5], r: [.4, .1, .98, .9], n: [.02, .1, .98, .6] } },
  values: { open: [0, 8] },                            // name: [start, speed]
  setup(stage) { /* lights, floor, reflections */ },
  frame(stage) { stage.explode(OFFSETS, stage.hold('parts')); stage.parts.lid.rotation.x = -stage.now.open; },
});
```

- **Pose:** `az`/`el` angle in degrees, `d` distance, `t` target, `box` the world size that must fit, `r` the
  part of the screen it fits into (left, top, right, bottom), `n` the same for narrow screens. Text never
  collides with the object if its region and the text column don't overlap.
- **`at(name)`** is how present a scene is; **`hold(name)`** is progress through it. Drive all change from
  these two, so scrolling back undoes it exactly.
- **Joints:** a part turns round its pivot, and children follow parents.
- **Custom drawing:** pass `render(stage)` for a two-pass effect such as ink against metal
  (`templates/website-library/11-forma-camera/src/main.js`).

It already handles reduced motion, slow devices (lowers resolution), drawing only when something changes,
and resizing. It throws when WebGL is missing: catch that and add `no3d` to `<html>`.

## Rules

- Scrolling must feel steady: follow the scrolling rules in `workflow/studio/lessons.md` and pass `node workflow/studio/scroll-feel.mjs <site>`.
- Text is real HTML, readable over every scene and with 3D off. The canvas is `aria-hidden`.
- Never take over the scroll wheel. Every drag or pointer action also has a button or slider.
- Pointer effects are a bonus: the story must work on a phone.
- Sound only after a click. No more than three flashes in any second.
- Software rendering can't prove smoothness. Say so, and ask for a check on a real phone.

## Three examples, three mechanisms

| Example | Mechanism | Because |
|---|---|---|
| `templates/website-library/11-forma-camera` | A drawing turns into the object, then opens into parts | Every line in the drawing ends up in the camera |
| `templates/website-library/12-sill-lamp` | Letters the colour of the wall appear only where the lamp shines; its light then becomes morning | A lamp's job is to let you read |
| `templates/website-library/13-hem-popup` | Scroll turns the pages of a pop-up book; the page angle folds every piece. Own stage, flat drawn card instead of a model | One street becomes five places and no wall moves |

They show how far apart ideas can be on the same method. Don't make another version of any of them.
Two lessons from the third: give each scene its own camera height and crop, or the page turns into a slideshow; and let a click on the scene do
what its button does, because people reach for the object first.
Fonts in `12-sill-lamp`: Young Serif and Work Sans (SIL OFL).
