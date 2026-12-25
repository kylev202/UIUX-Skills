# Animating icons

`vendor/icons-d2/motions.js` moves an icon's own shapes with the Web Animations API. No
dependencies. First decide whether the icon should move at all: use
[Which icons animate](../../unslop/references/library/craft/jakub-krehel/better-motion/icon-transitions.md).
That file also has the cross-fade for swapping one icon for another.

## Ready motions (Solar `linear` only)

| Icon | Motion | Trigger |
|---|---|---|
| `bell-linear` | Ring | hover |
| `heart-linear` | Beat | hover |
| `magnifier-linear` | Look around | hover |
| `download-minimalistic-linear` | Drop into tray | hover |
| `check-circle-linear` | Draw the tick | hover (better on success) |
| `settings-linear` | Turn | hover |
| `trash-bin-minimalistic-linear` | Open lid | hover |
| `hamburger-menu-linear` | Menu ↔ close | toggle |
| `refresh-linear` | Half turn | hover |
| `eye-linear` | Blink and glance | hover |

They last 260 to 860ms (`eye` is the longest). Under reduced motion, hover motions become a short
opacity dip and the toggle switches at once.

Copy `motions.js` and `LICENSE` into the project, inline the exact icon, then:

```js
import { playMotion } from './motions.js';

const button = document.querySelector('#alerts');
const svg = button.querySelector('svg');
let running = [];
button.addEventListener('pointerenter', () => {
  if (running.some((a) => a.playState === 'running')) return; // let it finish
  running = playMotion(svg, 'bell-linear');
});
```

For the menu, pass the state: `playMotion(svg, 'hamburger-menu-linear', { on: open })`, and set
`aria-expanded` on the button.

`bake.js` turns a motion into a looping SVG with CSS keyframes, for an `<img>`:
`bakeMotion('bell-linear', svgMarkup).svg`. It runs in a browser and needs `motions.js` beside it.

## Writing another

1. **Print the icon with `get` and count its shapes.** Motions address them by order in the file,
   so a motion works only with the exact drawing it was written for.
2. **Move the part that moves in real life,** around its real pivot: the bell from its hanger
   (`12px 2px`), the lid from its hinge (`3.5px 6px`).
3. **Set `transform-box: view-box`.** Then `transform-origin` is in the icon's 24-unit coordinates.
   Without it, parts spin around the wrong point.
4. **End where it started.** Use the symmetry: a six-tooth gear can turn 120°, two arrows 180°.
5. **Keep it small and short:** 1 to 3 units of travel, under about 650ms, `cubic-bezier(0.23, 1, 0.32, 1)`
   for arriving and `cubic-bezier(0.77, 0, 0.175, 1)` for moving in place.
6. **Drawing a line on:** set `pathLength="1"`, then animate `stroke-dasharray: 1 1` with
   `stroke-dashoffset` from 1 to 0.
7. **Toggles use a single end keyframe** with `fill: 'forwards'`, so fast clicks reverse smoothly
   from wherever the icon is.
8. **Add the reduced-motion version** in the same function.
