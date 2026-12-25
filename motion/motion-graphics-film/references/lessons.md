# Lessons from fourteen films

## 1. Finding the idea
1. Start from a truth, not an effect: "gentle can beat hard".
2. List the obvious pictures (feathers, pillows) and drop them.
3. Put the truth against its worst enemy: a balloon meets nails.
4. Reverse the expected ending: the nails give up.
5. Test: clear in three seconds without words, and hard for a competitor to reuse.
6. Watch for accidents. The bent nails looked like a flower, and that became the best frame.

Shapes of idea that worked:
- **The object is the argument:** one sculpture reads "?" from the front and "!" from the side.
- **Constant plus variable:** one hero, eight worlds; one word, six accents. Keep one thing fixed (a
  pair of eyes, a baseline, a pose) so the eye has something to follow.
- **Meaning drives the effect:** SOLID melts because LIQUID is next. An effect with no reason is decoration.
- **Reveal the making:** the drawing becomes the product.

## 2. Timing
- Snap, then hold. Most movement fits in a few frames; the holds make it look fast.
- Anticipation lasts longer than the action: about half a second of crouch for one leap.
- Eyes move before the head, the head before the body. Loose parts arrive late.
- Blink on big head turns. Keep small movement alive in every hold.
- Cartoon holds look better drawn every second frame ("on twos"); fast action uses every frame.
- Each word needs time to be read before it changes. Put the wild part between the words.
- Ease with quintic curves for camera moves, exponential out for arrivals, damped springs for toys.

## 3. Sound
- One sound per visible event, panned to where it happens, pitched in the key of the music.
- Size is pitch: small parts click high and short, heavy ones low and long.
- Silence is a hit. Cutting the music for a quarter second before the main event beats any riser.
- Drive sound from the same data as the picture: scratch speed from the record's rotation, clicks from
  the layer that turns.
- A swoosh peaks at the fastest frame, so it starts before the hit.
- Hand one melody between instruments when styles change. It joins the cuts.
- Aim for -14 LUFS and a true peak under -1 dBTP.
- You can't hear it. Say so every time and ask the user to judge.

## 4. Type and 2D
- Draw letters yourself when they must act: a skeleton with weight, width and limbs as parameters.
- In Vietnamese the marks carry the meaning: draw them as heavy as the letters.
- Cartoon look: one ink colour, thick outer line, flat fill, one shadow tone, dots for shading, a slight
  line wobble, one colour world per scene.
- Technical drawing: three line weights (outline, edges, creases), then thinner guide, centre and
  dimension lines. If all lines weigh the same it looks like a wireframe.
- A style is a set of limits. 8-bit is a pixel grid and a fixed palette; early 3D is low resolution,
  vertex snapping and dithering; print is dots and slight misregistration. Apply the limits to the whole
  frame, not to the character alone.
- A colour split must never cut through a letter where it makes the word hard to read.

## 5. 3D modelling and light
- Every edge gets a small bevel. The bevel catches the light and is what makes metal look real.
- Revolve profiles for round parts, extrude outlines for the rest, and build real sub-parts: knurling,
  screws, engraved numbers, glass elements. Every detail needs a job.
- Name and group parts from the start. The exploded view, line art and web export all use the groups.
- Drive line art from depth, normal and object-number passes, so drawing and render match to the pixel.
- Light products with a few big soft boxes and dark gaps between them. Reflections describe the shape.
- Coated glass is mostly transparent, with tinted reflections. Black glass looks like plastic.
- Vary roughness slightly. Too much noise on metal looks like dirt.
- Check the front, side and top views as drawings. A flat view exposed a plate cutting through the camera's
  windows that the beauty render had hidden.

## 6. From film model to web page
1. Lower the segment counts in the modelling script; the camera went to 131k triangles.
2. Join by part and material, name each mesh `part|material`, export GLB without UVs.
3. `gltf-transform weld`, then `gltf-transform meshopt --level high` (3.0 MB became 0.7 MB).
4. Rebuild materials in three.js: a PMREM studio of bright planes, physical metals, procedural grain
   from world position. Give each patched material its own `customProgramCacheKey`, or two materials
   share one shader and the metal turns to leather.
5. Reflection-only glass is additive in colour and must leave alpha alone (`blendSrcAlpha: Zero`,
   `blendDstAlpha: One`), or the backdrop shows through inverted.
6. Ink lines: render normal, part number and depth to a target, then compare neighbours in the final
   shader. Require more than one differing neighbour, and use `centroid` varyings, or single dots appear.
7. Clamp the frame time to zero or more. An animation-frame timestamp can be earlier than
   `performance.now()`, which sends an exponential ease the wrong way.
8. Fit the object to a screen region per section (one set for wide, one for portrait) instead of moving
   the camera by hand for each size.

## 7. Mistakes to avoid
- Starting the long render before the rough pass: a head left the frame at the top of a jump.
- Two processes writing the same frames folder, or a cached pass from an older model.
- Overlaps at transitions: an arm across a smile, a burst over the face. Look at the frames between beats.
- Text drawn last without checking what is behind it.
- Quoting a sync figure for sounds that sit under louder ones.
- Claiming research from search summaries as if the articles were read.

## 8. Several scenes in one film
- **Eye trace.** The viewer looks at the moving, brightest or newest thing. Put the next scene's subject where the last
  one left it, moving the same way. One constant object lets eight scenes fit in ten seconds and still be followed.
- **Give the motion a reason in each scene.** The same arc was a toss, a sun and a basketball shot; the return swing was a
  pendulum. A path that the scene doesn't explain (a marble rolling uphill) looks wrong at once.
- **Choose the join by meaning.** Hard cut on a hit: impact. Match cut: same thing, new world. Iris from the subject:
  attention. Whip: change of place. Dive: going inside. Three kinds are plenty in one film. Dissolves say time has passed.
- **Moving joins finish on the beat**: 12 frames at 60 fps, fastest in the middle, with the swoosh peaking there.
- **Draw the followed object last, on top of the join**, at a constant size and colour.
- **Blur needs enough samples.** Eight sub-frames show ghosts in a whip; use about one per 3 to 4 px moved, added as floats.
- **Pay it off.** A device used for ten seconds should turn out to mean something at the end.
- **Add one instrument per scene,** then cut all of them for the reveal. Reusing the tune, faster, tells the ear what the
  eye is seeing.
- The pictures in a script are cheap to swap: two of the eight scenes were redrawn after the first contact sheet.

Further reading: School of Motion on [six transitions](https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial)
and [eye tracing](https://www.schoolofmotion.com/tutorials/eye-tracing-animation). For product launch films, use
`charles/charles-launch-videos` (`grammar.md`, `cinematic.md`).

## Known limits
Character acting is the weakest skill here. Eleven films are five seconds and two are fourteen, one is sixteen; pacing over
30 seconds is untested. None was made for a real client brief.
