# Simple deck checklist

Run before writing `index.html`. P0 must pass.

## P0: must pass

- [ ] **Every slide is `class="slide light"` or `class="slide dark"`**, contains the `.sf` frame, the top chrome and the bottom chrome.
- [ ] **No 3+ same-theme slides in a row.** From 6 slides up, at least one `dark`.
- [ ] **Chrome is identical** on every slide: same deck name and date; the section dot label (`.ch-b`) and page number (`.pg`, "NN / total") are correct.
- [ ] **One font family** (the seed's `--font`). No serif display, no italic emphasis, no mono labels.
- [ ] **No raw hex outside `:root`**, except inside SVG presentation attributes that reference tokens. Grep `#[0-9a-fA-F]{3,8}` in slide markup.
- [ ] **One accent, used at most twice per slide**, and never as text on a light slide (fills only there).
- [ ] **One focal point per slide.** Squint at the screenshot: the headline, the number or the chart reads first, not two of them.
- [ ] **Blocks sit on the 12-column grid** (whole `grid-column` spans) and cards in a row are the same size.
- [ ] **The nav script is intact**: real scroller detection, dual capture-phase listeners, auto-focus, no `scrollIntoView()`, prev/next buttons, IntersectionObserver.
- [ ] **`data-screen-label` on every slide.**
- [ ] **No invented metrics.** Numbers come from the brief or a named source, and the bottom chrome says where.
- [ ] **No fake imagery.** The cover image is a real photo, a library background (licence comment), or a labelled `.ph-img` slot.

## P1: should pass

- [ ] **Two-tone headline only on the cover.** Other headings are plain sentences.
- [ ] **Cover headline ≤ 10 words**; body leads under ~50ch.
- [ ] **Every chart has its reading in the headline above it**, an `aria-label`, a fixed `viewBox` (no `preserveAspectRatio="none"`), and the key series in ink (lime on dark).
- [ ] **One quote per deck at most.**
- [ ] **Closing slide is decisive**: the ask, owners and dates, not "thank you".
- [ ] **Tabular figures** for numbers (set on `body` in the seed; don't override).
- [ ] **Text contrast** at least 4.5:1 (3:1 for the large grey headline tone). Run `core-design/unslop/scripts/contrast.mjs` on any new colour.
- [ ] **At 1280×800, 1440×900 and 1920×1080 nothing clips**; at 390px slides stack and nothing scrolls sideways.

## P2: nice to have

- [ ] Position persists across refresh (the seed's `localStorage` restore).
- [ ] Settle-in motion runs once per slide and is off under reduced motion.
- [ ] Prev/next buttons work with mouse and keyboard and show a focus ring.

## Theme rhythm spot-check

```
grep 'class="slide' index.html
```

Healthy: `light light dark light light dark`, or `light light dark light dark light light dark`.
Bad: `light light light …` (flat) or `dark dark dark …` (heavy). Swap a middle slide to rebalance.
