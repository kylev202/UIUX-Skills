# Native patterns with fallbacks

Each pattern works in the oldest browsers your build targets. The newer feature improves
the result where it exists. Statuses are from December 2026: re-check with
`production/stack-currency/scripts/baseline.mjs`. A working page with every pattern is in
[patterns-demo.html](patterns-demo.html).

## 1. Tooltip or menu: popover + anchor positioning

Popover is Newly available (2025-01); anchor positioning is Newly available (2026-12).
Without anchor support the popover opens centred in the viewport (its default UA style),
which is still usable.

```html
<button class="anchor" popovertarget="tip-1" aria-describedby="tip-1">Shipping</button>
<div id="tip-1" popover="auto" role="tooltip" class="tip">Free over €50. Ships in 2 days.</div>
```

```css
.anchor { anchor-name: --tip-1; }
.tip {
  position-anchor: --tip-1;
  position-area: block-start;          /* above the trigger */
  position-try-fallbacks: flip-block;  /* below if there is no room above */
  margin: 0 0 8px;
  inset: auto;                          /* undo the UA centring when anchored */
}
@supports not (anchor-name: --a) {
  .tip { inset: auto 16px 16px 16px; margin: 0; }  /* fallback: a sheet at the bottom */
}
```

- `popover="auto"` closes on Escape and outside click, and closes other auto popovers.
- Use `popover="manual"` for toasts that must not close on outside click.
- One `anchor-name` per trigger. For lists of triggers, set
  `style="anchor-name: --x-3"` inline or use `anchor-scope`.
- A tooltip on hover alone is not reachable by touch or keyboard: open it from a button.

## 2. Modal dialog opened without JavaScript: invoker commands

Invoker commands are Newly available (2025-12). `<dialog>` is Widely available.

```html
<button commandfor="confirm" command="show-modal">Delete project</button>
<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this project?</h2>
  <p>This removes 14 files. You can't undo it.</p>
  <form method="dialog">
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
```

```js
// Fallback for browsers without invoker commands (about 10 lines, safe to keep everywhere)
if (!('command' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', e => {
    const b = e.target.closest('button[commandfor]'); if (!b) return;
    const t = document.getElementById(b.getAttribute('commandfor')); const c = b.getAttribute('command');
    if (c === 'show-modal') t.showModal(); else if (c === 'close') t.close();
    else if (c === 'toggle-popover') t.togglePopover();
  });
}
```

- Built-in commands: `show-modal`, `close`, `request-close`, `show-popover`, `hide-popover`,
  `toggle-popover`. Custom commands start with `--` and fire a `command` event on the target.
- `<form method="dialog">` closes the dialog and sets `dialog.returnValue` to the button value.
- `showModal()` makes the rest of the page inert and traps focus; `show()` does not.

## 3. Enter and exit animation for popovers and dialogs

`@starting-style` and `transition-behavior` are Newly available (2024-08). Without them the
element appears and disappears instantly, which is fine.

```css
.tip, dialog {
  opacity: 0; translate: 0 4px;
  transition: opacity 160ms ease-out, translate 160ms ease-out,
              overlay 160ms allow-discrete, display 160ms allow-discrete;
}
.tip:popover-open, dialog[open] { opacity: 1; translate: 0 0; }
@starting-style {
  .tip:popover-open, dialog[open] { opacity: 0; translate: 0 4px; }
}
dialog::backdrop { background: rgb(0 0 0 / 0); transition: background 160ms, overlay 160ms allow-discrete, display 160ms allow-discrete; }
dialog[open]::backdrop { background: rgb(0 0 0 / 0.4); }
@starting-style { dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
@media (prefers-reduced-motion: reduce) { .tip, dialog, dialog::backdrop { transition: none; } }
```

- `overlay` keeps the element in the top layer while it animates out; `display … allow-discrete`
  delays `display: none` until the transition ends.
- Exit transitions should be shorter than entries (see `core-design/unslop` motion tokens).

## 4. Page transitions across documents

Cross-document view transitions are Newly available (2026-12). Without support, navigation
cuts as normal.

```css
@view-transition { navigation: auto; }   /* opt in on BOTH pages (same origin only) */

.product-photo { view-transition-name: hero; }   /* unique on each page */
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }

@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
}
```

- A `view-transition-name` must be unique within the page at the moment of capture. For lists,
  set it only on the item being opened, or use `view-transition-name: match-element` where supported.
- Use `view-transition-class` to style many named elements with one rule.
- In React 19.3 use `<ViewTransition>`; in Astro use `<ClientRouter />` for SPA-style routing,
  or the CSS rule above for MPA.

## 5. Reveal and progress on scroll

Scroll-driven animations are Newly available (2026-10). Wrap them in `@supports` so the
content is visible without them.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: reveal linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 30%;
    }
    @keyframes reveal { from { opacity: 0; translate: 0 24px; } to { opacity: 1; translate: 0 0; } }

    .progress {
      position: fixed; inset: 0 0 auto; height: 3px; transform-origin: 0 50%;
      animation: grow linear both; animation-timeline: scroll(root block);
    }
    @keyframes grow { from { scale: 0 1; } to { scale: 1 1; } }
  }
}
```

- Animate only `opacity`, `transform`, `translate`, `scale`, `rotate`, `filter` and `clip-path`:
  these run off the main thread.
- Never hide content in the base style and reveal it only by animation: without support it
  stays hidden.

### Triggered, not driven

A scroll-*driven* animation is scrubbed by the scrollbar. A scroll-*triggered* one plays at its own speed once a line is
crossed. The CSS for it (`timeline-trigger`, `animation-trigger`) is **Limited**: Chrome and Edge 146, not Firefox or
Safari (checked 2026-12-25). Use it over an IntersectionObserver version, or let other browsers show the content still.

```css
@supports (animation-trigger: --t play-forwards) {
  @media (prefers-reduced-motion: no-preference) {
    .card {
      timeline-trigger: --t view() entry 100% exit 0% / entry 0% exit 100%;  /* starts when fully in, resets when fully out */
      trigger-scope: --t;                                                    /* needed when several elements share the rule */
      animation: rise 400ms cubic-bezier(.23, 1, .32, 1) both;
      animation-trigger: --t play-forwards play-backwards;
    }
    @keyframes rise { from { opacity: 0; translate: 0 16px; } }
  }
}
```

Source: [Chrome for Developers](https://developer.chrome.com/blog/scroll-triggered-animations). For pinned scenes built
from `view-timeline`, see `core-design/unslop/references/library/components/effects/scroll-scenes.html`.

## 6. Auto-growing textarea

`field-sizing` is Newly available (2026-06). Without it, the textarea keeps its rows.

```css
textarea { field-sizing: content; min-block-size: 3lh; max-block-size: 12lh; }
```

## 7. Dark mode tokens in one place

`light-dark()` is Widely available (2026-11).

```css
:root {
  color-scheme: light dark;              /* follow the OS; also themes form controls and scrollbars */
  --surface: light-dark(oklch(99% 0.005 90), oklch(18% 0.01 90));
  --ink:     light-dark(oklch(22% 0.01 90),  oklch(94% 0.01 90));
  --accent:  light-dark(oklch(55% 0.17 255), oklch(72% 0.14 255));
}
:root[data-theme="light"] { color-scheme: light; }   /* user override */
:root[data-theme="dark"]  { color-scheme: dark; }
```

- Set the theme attribute before first paint (an inline script in `<head>` reading
  `localStorage`) or the page flashes the wrong theme.

## 8. Token variants without a preprocessor

`color-mix()` and OKLCH are Widely available; relative colour is Newly available.

```css
--accent-hover: color-mix(in oklch, var(--accent), black 12%);
--accent-soft:  color-mix(in oklab, var(--accent) 14%, var(--surface));   /* oklab, see below */
--accent-ring:  oklch(from var(--accent) l c h / 45%);           /* relative colour */
--on-accent:    contrast-color(var(--accent));                    /* Newly (2026-04): black or white */
```

- **Mix with neutrals in `oklab`, not `oklch`.** A grey or white written as `oklch(100% 0 0)`
  has hue 0, so `color-mix(in oklch, blue, white)` sweeps the hue from 255 to 0 and a blue
  tint comes out pink. `oklab` has no hue angle, so it can't happen. Use `in oklch` only to
  mix two saturated colours where you want the hue to travel around the wheel.
- `contrast-color()` picks black or white only, and is not a WCAG guarantee for mid-tone
  backgrounds. Check the pair with `core-design/unslop/scripts` contrast tools, and give a
  fallback: declare `color: white;` before `color: contrast-color(...)`.

## 9. Scoped component styles

`@scope` is Newly available (2026-03). Without it the rules apply unscoped, so write
selectors that are still correct without the scope.

```css
@scope (.card) to (.card__slot) {
  :scope { border-radius: 16px; }
  img { border-radius: 12px; }     /* card images, but not images inside the slot */
}
```

## 10. Optical centering of text in buttons and badges

`text-box` is Newly available (2026-08).

```css
.button { text-box: trim-both cap alphabetic; padding-block: 0.75em; }
```

Without support the padding is measured from the line box, so the text sits a little low.
Keep the padding values that look right without trimming, then reduce them inside
`@supports (text-box: trim-both cap alphabetic)`.
