# liquid-logo (vendored, MIT)

Alan Ang's [liquid-logo](https://github.com/collidingScopes/liquid-logo) @ `c733c38` ([live tool](https://collidingscopes.github.io/liquid-logo)) fills a logo's shape with flowing liquid-metal patterns using a WebGL fragment shader. MIT licence, see `LICENSE.txt`.

- `upstream/` contains the original shader, presets and runner, unchanged, for reference.
- `liquid-logo.embed.js` is a small production embed we wrote around the **unchanged** upstream shader and presets. It doesn't need the editor GUI, background removal or video export. It adds sizing, a pause when off-screen or the tab is hidden, and a reduced-motion still frame.
- `demo.html` + `sample-mark.png` are a working demo (the mark is a placeholder we drew).

```html
<canvas id="logo" width="1024" height="1024" role="img" aria-label="Acme"></canvas>
<script src="liquid-logo.embed.js"></script>
<script>
  const fx = liquidLogo(document.getElementById('logo'), { src: '/brand/mark.png', preset: 'Chrome' });
  // fx.set({ speed: 0.5 }) to tweak live; fx.stop() to halt
</script>
```

Presets: `Glow`, `Wisp`, `Smoke`, `Oil Slick`, `Chrome`, `Rainbow`, `Liquid`, `Magic`, `Dusk`, `Galaxy`. Tune visually in the live tool, then pass the values as `overrides`.

**Rules:** the logo PNG needs a transparent background and must be same-origin (or served with CORS) to load as a texture. Use it for a launch page, splash or about page, not the nav logo. Keep the real logo as an `<img>` or SVG for the header and for SEO and accessibility. One instance per page. React projects can use React Bits `MetallicPaint` for a similar look.
