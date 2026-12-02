# liquid-glass-js (vendored, MIT): our usage notes

Armagan Amcalar's [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) @ `78cb6cc` ([live demo](https://dashersw.github.io/liquid-glass-js/)) is Apple "Liquid Glass"-style refractive panels, pills, circles and buttons in plain JavaScript with WebGL. Copied unchanged (minus the 10 MB `demo.gif`). MIT licence, see `LICENSE`. Full API in `README.md`.

**How it works:** `html2canvas` snapshots the page once. Each glass element then refracts and blurs that snapshot in a WebGL shader, and nested glass samples its parent.

**Consequences you must design around:**
- The background is a **snapshot**. Content that changes behind the glass (video, animation, scrolling lists) won't update until you re-capture, so use it over static or slow backgrounds.
- `html2canvas` is a runtime dependency (CDN in the demo). Self-host it in production. Cross-origin images behind the glass need CORS or they come out blank.
- It costs a WebGL context per element, so use it for a handful of hero elements (a nav pill, a floating toolbar, one CTA), not a whole UI.

**When to use it:** a deliberately Apple-like or glassy concept where real refraction matters. For a frosted panel, CSS `backdrop-filter: blur() saturate()` plus a 1px light inner border and a soft shadow is cheaper and live. In React, React Bits `GlassSurface`, `GlassIcons`, `FluidGlass` and `SpecularButton` cover similar ground.

**Accessibility:** glass must still meet contrast for the text on it. Check against the busiest part of the background, and add a tint (the library supports per-instance tint/opacity) when it doesn't.

Files: `container.js` (base class: rect, circle, pill), `button.js` (glass button), `glass.css`/`styles.css`, `index.html` + `demo.js` + `controls.*` (demo with live parameter controls).
