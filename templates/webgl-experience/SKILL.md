---
name: webgl-experience
description: |
  A full-screen, real-time WebGL experience that shows a real subject on the
  GPU (a product on a podium, light moving over a material, a place), with a
  clean overlay: pill nav, a short hero, glass callouts and one live control.
  Produced as a single self-contained `index.html`.
  Use when the brief asks for a "WebGL", "shader", "3D", "generative", "GPU",
  "interactive canvas", "hero animation", or "real-time visual" experience.
  Open Design serves this in powered-preview mode so the GPU stack actually
  runs.
triggers:
  - "webgl"
  - "webgl2"
  - "shader"
  - "3d scene"
  - "generative art"
  - "gpu"
  - "raymarch"
  - "particle field"
  - "interactive canvas"
od:
  mode: prototype
  platform: web
  scenario: design
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
    sections: [color, typography]
  craft:
    requires: [animation-discipline]
---

# WebGL Experience Skill

Produce a single self-contained `index.html` that renders a real-time WebGL visual full-screen inside one large rounded frame, with a clean overlay on top. The shader serves a subject: the visitor should learn something about the product or place by watching or touching it.

## Why this is a powered artifact

Open Design detects `getContext('webgl2')` / `new Worker` / `SharedArrayBuffer` and renders this file in **powered preview**, a cross-origin-isolated iframe with `allow-same-origin`. Real Web Workers, `SharedArrayBuffer`, WASM and the full GPU pipeline are available.

## Resource map

```
webgl-experience/
├── SKILL.md      ← you're reading this
└── example.html  ← reference: a raymarched stoneware jar on a plinth, lit by a sun the visitor scrubs (READ FIRST)
```

## Workflow

### Step 0: Read the reference
Read `example.html` end to end. Shape: a `.stage` (rounded 28px frame, 12px margin) holding a fallback `<img>`, the `<canvas>`, a light scrim, then the overlay. One shader on a full-screen triangle; a camera shared by the shader and by JS, so callouts can be projected onto points of the 3D object; a `layout()` that sets where the subject sits per breakpoint; a draw loop that only runs while something moves.

### Step 1: Choose the subject and the one thing that moves
Pick what the visual is about, from the brief: the product, a material, a place. Then pick ONE variable the visitor controls or watches change: light (time of day, a lamp), a turntable angle, a colour or finish, an exploded view. Techniques:
- **Raymarched scene** (default, as in the example): SDF primitives (rounded cylinders, ellipsoids, smooth unions) for a product on a plinth in a curved studio cove; soft shadows, AO, one key light plus fill, a projected window gobo for moving light.
- **Post-processed photo**: the user's product photo as a texture with a light, depth or reveal effect (embed it as a `data:` URI or serve it same-origin; `file://` blocks WebGL textures).
- **Fragment field**: only when the subject really is a field (water, weather, sound). Never abstract aurora or nebula art standing in for content.
Have a 3D model? Use `core-design/unslop/references/library/components/r3f.md` instead of raymarching.

### Step 2: Build `index.html`
- One file. Inline the shader. Fonts and the fallback photo may be referenced relatively (the example uses Instrument Sans from `website-library/08/fonts/` and `website-library/backgrounds/podium-tan-block.jpg`, licence unknown, internal only).
- Runner rules (from unslop `effects/shader-background.html`): `alpha:false`; DPR capped at 1.5 and lowered automatically when frames run slow; viewport on resize; pause off-screen and in hidden tabs; `getShaderInfoLog`/`getProgramInfoLog` errors logged; if the context is null or the compile fails, remove the canvas, keep the photo and say so in the control's status line.
- `prefers-reduced-motion`: no autoplay; render one still frame; the control still works by hand.
- Keep the sun or animation slow (one sweep in ~40 s) and stop autoplay as soon as the visitor touches the control. Offer a pause button (44px, `aria-pressed`).

### Step 3: Overlay (Kyle's style, Dec 2026)
- **Frame**: one rounded container (24–32px) with a 12px margin on a light warm page.
- **Nav**: wordmark left, links in one glass pill with the active item filled in ink, a 44px round icon button right (bag, menu). On mobile the pill wraps to its own row.
- **Hero copy**: bottom left on desktop, under the nav on mobile. A two-tone headline (first phrase ink, the rest dark grey, at least 3:1 on the darkest frame), one lede line that tells the visitor what to do with the visual, then one black pill CTA with a white round arrow chip, plus the price or key fact beside it.
- **Callouts**: one or two frosted glass labels joined to real points on the object by a white dot and a 1px line, positioned by projecting the 3D point with the shared camera. Hide them on mobile if they don't fit.
- **Control**: a glass panel with a labelled range input, a tabular readout (e.g. the time), the pause button and a `role="status"` line for fallbacks.
- **Scrim**: a light radial gradient under the copy so ink text passes AA whatever the light does. Measure it at both ends of the control's range.
- **Palette**: muted and natural, taken from the subject's world (tan studio, travertine, moss glaze), with one vivid accent for one job (the example: the copper-orange sun on the slider). One font family.
- **Motion**: one easing (`cubic-bezier(.2,.8,.2,1)`), 160 / 280 / 900 ms. Canvas settles in once (scale 1.03 → 1), the copy rises in a 90 ms stagger, the arrow chip slides on hover, buttons press to 0.97. Nothing else loops.

### Step 4: Self-review (P0)
- [ ] The subject is recognisable in the first second, and the control changes something visible.
- [ ] No WebGL console errors; the no-WebGL path shows the photo and a plain status line.
- [ ] Resizes crisply; callouts stay on their points at 1440 and 390.
- [ ] Hero text passes contrast at both ends of the control's range (sample the pixels).
- [ ] Reduced motion: no autoplay, still frame, control works.
- [ ] Every target ≥ 44px, every control labelled, visible focus rings.
- [ ] No FPS badges, tracked uppercase eyebrows, neon accents or abstract aurora.
