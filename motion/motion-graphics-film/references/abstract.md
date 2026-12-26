# Abstract style

Read this before drawing any flat or abstract film. Film 12 was called weak abstract art, and it was:
small literal objects (a seal, a rollercoaster, a sun) in empty space, flat fills, one line weight,
nothing overlapping. `studies/abstract/` redraws two of its scenes in four styles; `stills.webp` shows them.

## Draw the force, not the object

1. Write the scene as a verb: *climbs slowly, then drops*. Not a noun: *rollercoaster*.
2. Turn the verb into forces: heavy, rising, piercing, pressing, opening, circling.
3. Give each force one element. Kandinsky treats a line as the trace of a force on a point: horizontals are
   cold and flat, verticals warm, diagonals tense; acute angles are sharp and active, obtuse ones
   passive; a curve is pressure held in. So the climb became one huge heavy arc and the drop acute wedges.
4. Remove whatever only names the thing: wheels, rails, whiskers, a sun in the corner.

If someone can only say "that's a rollercoaster", it is still an icon. They should feel the drop first.

## Build the frame

- **Three sizes.** One mass covers a third of the frame or more and is cropped by an edge, a few are medium, a few tiny.
  Everything at a similar size in the middle reads as clip art.
- **The gap is a shape.** Matisse used the negative of a cut as readily as the piece. In `cut`, the eye is bare
  table between two sheets, and the drop is the space where two sheets part.
- **Choose every overlap colour.** A plain multiply turned blue on yellow to mud. Albers' transparency is an
  opaque third colour picked to look mixed: clip one shape to the other and fill it by hand.
- **Colour in masses.** Hobbs' point: placing matters more than choosing. Random picks from a palette gave confetti;
  picking by a slow noise field gave areas that hold.
- **Extreme line weights.** A 54 px bar against 1.6 px hairlines. Equal strokes have no voice.
- **One hot accent**, kept for the thing the eye follows and not repeated beside it.
- **A surface.** Grain, bristle, a cut edge or a slight shadow. Perfect vector fill looks unfinished here.
- **No filler.** Little triangles, dots and leaves added to fill a corner were the first things to go.

## Four styles

| Style | How it speaks | Use for | Watch out for |
|---|---|---|---|
| `tension` | Overlapping planes, wedges, extreme line weights | Speed, engineering, launches, decisions | Muddy overlaps; looking like a Bauhaus poster kit |
| `cut` | Cut sheets, gaps, soft shadows, painted paper | Warm brands, food, children, culture | Literal pictures; filler leaves; polygon-looking circles |
| `rhythm` | One field of bands, the subject only a disturbance of it | Sound, data, focus, finance, sport | Fails the squint test by nature, so keep a solid dot; fine stripes can shimmer or trouble some viewers, so move them slowly |
| `gesture` | Brush marks that follow a force field, big to small | Emotion, beauty, drink, weather, music | Confetti colour, holes between marks (underpaint each mass first), a kink where the field isn't smooth |

Learn the principle; never copy a named artist's picture or claim their style in the brand's name.

## Make it move

`films/13-made-of-watching` uses the first three in the `tension` style. `films/14-heard-a-painting` uses `gesture`. `cut` and
`rhythm` moves on a page and in a trailer in `templates/website-library/14-rung`.

- Move the force: planes slide and pivot, sheets part, the disturbance travels through the bands, the field turns.
- Set up a steady state, disturb it, let it settle. Riley described her early work as repose, disturbance, repose.
- Transform one composition into the next. A heavy arc can become an eyelid, so no cut is needed.
- **Keep one cast.** Film 13 has two masses, two beams, a bar, ticks and a dot. They only change role: the hill becomes
  the upper lid, climb marks become iris lines. The ending then feels earned.
- Give every shape a track of poses that arrive on beats, and let the followed dot be moved by the shapes: it rolls on
  one, slides down another, is thrown by a third. Check contact frame by frame; the bar first swung through the dot.
- Let a camera crop in. The first pass had correct shapes, small and centred with empty margins.
- For `gesture`, paint with bristles, not a blurred shape (`films/14-heard-a-painting/paint.py`). Each bristle has a colour,
  a height, and its own point where it runs dry. Light the height map from one side. Three faults made it look fake:
  - A brush that picks up its own fresh paint goes grey: sample the canvas as it was before the stroke.
  - Round line caps leave beads: draw square-ended strips and keep the highest relief.
  - Bristles that swap order between steps leave dashes: fix each one's layer for the whole stroke.
- Compose the strokes as long arcs that lean on each other, then cross them with one much larger stroke. The first pass
  had small straight dabs scattered evenly and looked like confetti.
- Let the paint be the score: one table of notes drives both, so nothing needs syncing by hand.
- For `gesture`, hold each drawing for two frames and keep the same seed, or the marks boil.

## Check

1. **Squint test:** shrink to 380 px, blur by 9 px, remove colour. Do two or three masses still make a picture? (Not for `rhythm`.)
2. **Cover the accent.** The composition should still balance.
3. **Name test:** what is the first word someone says, a noun or a feeling?
4. Look at each frame at full size for seams, holes, stair-steps and mud.

## Sources

Read: an abridged school edition of Kandinsky's *Point and Line to Plane*
([PDF](https://centros.edu.xunta.gal/eoivigo/aulavirtual/pluginfile.php/2667/mod_page/content/15/Kandinsky%20Line%20SUMMARY.pdf)),
Tyler Hobbs on [colour arrangement](https://www.tylerxhobbs.com/words/color-arrangment-in-generative-art) and
[flow fields](https://www.tylerxhobbs.com/words/flow-fields), Tate Etc. on
[Bridget Riley](https://www.tate.org.uk/tate-etc/issue-66-summer-2025/true-stripes-bridget-riley), and sample plates from Albers'
[*Interaction of Color*](https://otis.libguides.com/special_collections/interaction_of_color/sample_plates).
Search summaries only, page not read: MoMA on [Matisse's cut-outs](https://www.moma.org/audio/playlist/7/323), and Riley's
"repose, disturbance and repose" in the [London Review of Books](https://www.lrb.co.uk/v25/n13/barry-schwabsky/at-tate-britain).
