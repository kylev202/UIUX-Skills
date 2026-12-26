---
name: film-on-web
description: "Put motion-graphics film craft inside a website: run a canvas film's own drawing code live in the page, let the picture bend around real text, tie it to scroll, touch or sound, and cut the trailer from the same code. Use when a site should feel like a film or a living poster, when a film from motion-graphics-film needs a page (or a page needs a film), or for an animated hero, scroll story or sound-reactive page drawn in 2D code."
---

# Film on the web

A canvas film here is one function, `draw(g, t)`: give it a time, it paints that frame. A renderer calls it
900 times to make a video. A web page can call the same function with the scroll position, a finger or a
sound instead. So one drawing engine gives you the site, the trailer, the share image and the still.

For a live 3D model use `motion/scroll-3d-story`; one simple object you can write as a shader works here (see Twelve Eighty below). To make a film on its own use `motion/motion-graphics-film`.

## Choose how they meet

| The page needs… | Do this | Cost |
|---|---|---|
| A finished canvas film as a hero or background | `PageFilm.play(canvas, film)` | Low. The film's words are pixels, so repeat them as real text |
| The film told by scrolling | `play(canvas, film, { clock: 'scroll', track })` in a tall section | Low. Pick films with no fast cuts: the reader sets the speed, and can stop anywhere |
| A picture that makes room for real words | `PageFilm.stage` + `sections`, and draw from the boxes of the text | Most work, best result. Worked example: `templates/website-library/14-rung` |
| Film and page moving to one sound | `play(canvas, film, { audio })`, or one score both read | The sound's clock leads, the picture follows. Never the other way |
| A film made in numpy or Blender | It can't run live. Use a short muted `<video>` with a poster image, or export the model and use `scroll-3d-story` | The file's size. See `films/<name>/watch/film.mp4` for how small 720p gets |

## Work in this order

1. **Watch before you design.** `motion/motion-graphics-film/films/README.md` lists every film with what to take from it.
   Open two or three `watch/watch.webp` sheets. Borrow a mechanism, never a look: the journal
   (`workflow/keep-inventing`) will flag a repeat.
2. **Find one rule that both the picture and the page obey.** In Rung a string swells where it holds words, so layout,
   scroll and trailer are the same event. If the canvas could be swapped for a stock video with no loss, there's no idea yet.
3. **Write the engine as a pure function**, `draw(g, scene)`, where scene is plain numbers: size, level, boxes, waves, time.
   No clock, no DOM and no scroll inside it. That's what lets the film render it later.
4. **Write the page as a normal page**: real headings, text, buttons, form. It must work with the canvas removed and with scripts off.
5. **Connect them** with `kit/page-film.js`.
6. **Cut the film** from the same engine: a `film/film.js` that fills in the scene by time. List what it shares with the page in
   `film/needs.json`, then `node motion/motion-graphics-film/kit/render.cjs <site>/film <frames>`.
7. **Check** (list below), then store the film's `watch` files with `kit/read_film.py` in the film skill.

## The kit: `kit/page-film.js`

One plain script, no dependencies. Copy it next to the page.

- `stage(canvas, (g, view) => more)`: sizes the canvas, draws only when something changed, stops when off screen or the tab
  is hidden, and lowers the pixel count if drawing is slow. Return `true` to ask for another frame. Call `wake()` after any change.
  `view` has `w`, `h`, `t` (seconds), `still` (reduced motion is on) and `box(el, pad)`, the place where a piece of text really is.
- `sections(list, still)`: `level` is 0, 1, 2… as each tall section takes over; `open[i]` is how readable block `i` should be.
  Each section holds one `data-pin` element with `position: sticky`.
- `follow()` and `glide(u)`: `follow` gives how far the picture trails the scroll; pass it to `sections` as the third value. `glide` is an even ease.
  `sections` also returns `through[i]`, 0 to 1 through each pin.
- `play(canvas, film, options)`: runs a whole film. `clock` is `'loop'` or `'scroll'`. `audio` follows a playing sound.
  It crops like `object-fit: cover`, and `focus(t)` (by default the film's own `dot`) keeps what the eye follows inside a phone's narrow crop.
  With reduced motion it shows one still, `poster` seconds in.
- **Live 3D:** pass `{ flat: false }` to `stage` when the canvas is WebGL: it still does the timing and sizing, and hands your function `null` for `g`.

## Rules

- **The picture moves for the words.** Text is HTML on top, never drawn into the canvas, except a logo that is also in the page as text.
- **Steady under the hand.** Change scenes between pins, when no text is open, but spread each change over a whole screen with `glide()`, and keep a
  slow drift while words are up. A picture that freezes and then lurches feels like the scroll is speeding up. Rules: `workflow/studio/lessons.md`.
- **Design the phone's own version.** A wide frame cropped to a phone loses the end title (film 13's is cut at both sides).
  Rung splits its word over two rows and bows its strings.
- **Sound only after a click**, with an off switch that's always visible. Make every sound come from something that visibly moves.
- **Reduced motion** gets the best still of each scene, not a slower film.
- **No more than three flashes a second**, and slow, wide movement for fine stripes.
- **Budget:** under about 8 ms of script a frame on this machine. Add up all the waves on a shape once a frame, not once a point:
  that alone halved Rung's cost.

## Check before you call it done

- `node workflow/studio/scroll-feel.mjs <site>` says ok on every line
- Words stay inside their shape and the screen at 320, 390, 820, 1440 and 2560 px wide, and on a phone turned sideways
- Contrast, worked out from the colours: automatic checkers can't see text over a canvas
- Every Tab stop lands on something visible, even if its scene is closed
- Nothing plays on load; the switch stops everything
- Reduced motion, and scripts off
- The film: `kit/check.py` with the beat times. Bowed or swelling notes have no sharp start, so they read as "weak"
- Say that nobody has judged the sound by ear, until someone has

## Worked examples

`templates/website-library/14-rung`: `strings.js` draws, `sound.js` plays, `main.js` connects them to the page, `film/film.js` cuts the
trailer. What it taught: rounded shapes read as type only when each letter sits on whole rows; a shape as wide as the
screen looks like a flat block until its edge bends; and hiding a line break glues two words together unless there's a space before it.

`templates/website-library/15-twelve-eighty`: `paint.js` paints, `pot.js` is a raw WebGL2 pot, `scene.js` holds poses and kiln colours that the
page and the trailer share. What it taught:
- **Step the motion, don't smooth it.** The wheel jumps a twelfth of a turn per picture, so twelve still drawings swim. Any other step makes them slide.
- **Draw for the closest shot.** A drawing that's fine on a small pot looks like clip art a metre high. Redraw it before polishing anything else.
- **Let the page's words clear the picture by measurement**: a pose can name the object's left edge instead of its centre, so no screen width pushes it into the text.
- **Words can be part of the object.** `pot.words()` puts a headline in the same shader as the painting, so it's written, buried and fired with it. Keep the
  real heading in the page for screen readers, keep small text off the object, and clear a band of the picture for it.
- **Text can follow a live object's outline**: a float with `shape-outside` built from the object's own profile (`hug()` in `main.js`).
- **A solid block over a live WebGL canvas can cut it at the wrong edge in Chromium.** Give that block `opacity: .999`.
- With scripts off nothing runs, so start with a `plain` class on `<html>` and let the first script take it away.
