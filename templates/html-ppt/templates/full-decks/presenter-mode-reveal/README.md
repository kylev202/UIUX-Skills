# presenter-mode-reveal · presenter mode template

A full-deck template built for **tech talks with speaker notes**. The headline feature is a genuinely usable **magnetic-card presenter view**: an iframe preview of the current slide, an iframe preview of the next slide, large-type speaker notes and a timer. All four cards can be dragged and resized, and everything lives in `runtime.js` with zero dependencies.

## When to use it

- Tech talks (30-60 min)
- Product launch keynotes
- Teaching a course
- Any formal talk where you **need notes but must not read from a script**

## Quick start

```bash
cp -r templates/full-decks/presenter-mode-reveal examples/my-talk
open examples/my-talk/index.html
```

## Keyboard

| Key | Action |
|---|---|
| `S` | Open the presenter window (pops up a new window; the original page stays put) |
| `T` | Switch theme (5 presets) |
| `←` `→` | Navigate |
| `Space` / `PgDn` | Next slide |
| `F` | Fullscreen |
| `O` | Thumbnail overview |
| `R` | Reset timer (presenter view only) |
| `Esc` | Close all overlays |

## Switching themes

The template presets 5 themes suited to talks, in the `<html data-themes="...">` attribute:

```html
<html lang="en" data-themes="tokyo-night,dracula,catppuccin-mocha,nord,corporate-clean">
```

Press `T` to cycle. Swap in any theme from `assets/themes/*.css`.

## How to write speaker notes

**Write 150–300 words in each slide's `<aside class="notes">`**. Three hard rules:

1. **Cues, not a script**: bold the key points, give transitions their own paragraph, spell out the numbers
2. **150–300 words per slide**: paced for 2–3 minutes per slide
3. **Write the way you speak**: "therefore" → "so"; "the proposed solution" → "this fix"; read it aloud and it should flow

Example:
```html
<aside class="notes">
  <p>Hi everyone. Today I want to talk about <strong>a problem most people overlook</strong>...</p>
  <p>Let me open with a claim: <em>making slides and presenting them are two different jobs</em>.</p>
  <p>Next I'll back that up with three examples...</p>
</aside>
```

Supported inline tags:
- `<strong>`: highlight (orange)
- `<em>`: italic emphasis (blue)
- `<code>`: monospace
- `<p>`: paragraphs (aim for 30-60 seconds of speech each)

## File structure

```
presenter-mode-reveal/
├── index.html       # 6 sample slides, each with full speaker notes
├── style.css        # scoped .tpl-presenter-mode-reveal styles
└── README.md        # this file
```

## Editing / extending

- **Add a slide**: copy any `<section class="slide">` block and change its content and `<aside class="notes">`
- **Change themes**: edit the `data-themes` list, or change `<link id="theme-link" href="...">` directly
- **Change styles**: only touch `style.css`, never the root `assets/base.css`
- **Add motion**: put `data-anim="fade-up"` etc. on elements (see `references/animations.md`)

## The 4 cards in the presenter window

Pressing `S` opens a window with:

- 🔵 **CURRENT**: iframe preview of the current slide (loads in `?preview=N` mode, pixel-perfect, same CSS/theme/fonts as the audience view)
- 🟣 **NEXT**: next-slide preview, to prepare your transition
- 🟠 **SPEAKER SCRIPT**: large-type notes, scrollable
- 🟢 **TIMER**: elapsed time + slide count + Prev/Next/Reset buttons

Card controls:
- **Drag the card header** (the top bar with the colored dot and title) → move the card
- **Drag the bottom-right corner** → resize
- Position and size are saved to localStorage and restored next time
- The "Reset layout" button at the bottom restores the default arrangement

Smooth navigation: each iframe loads once, and later navigation switches the inner slide via `postMessage`, **no reloads, no flicker**. The two windows stay in sync both ways via `BroadcastChannel`.

## Notes

- **The audience never sees `.notes` content**: CSS hides it with `display:none` by default; it only shows in the presenter view
- **Don't put words meant only for you on the slide itself**: every prompt belongs in `<aside class="notes">`
- **Two-screen setup**: open `index.html`, press S to pop out the presenter window, drag the audience window to the projector/external display and press F for fullscreen, and keep the presenter window on your own screen
