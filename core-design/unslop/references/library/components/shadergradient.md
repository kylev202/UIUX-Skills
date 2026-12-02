# ShaderGradient: animated 3D mesh gradients

[ShaderGradient](https://github.com/ruucm/shadergradient) (MIT, ruucm) renders a moving 3D gradient surface (a plane, sphere or water plane) with lighting, grain and camera control. It's the polished version of the "blurry blob gradient" look. Packages: `@shadergradient/react` (on R3F, see `r3f.md`) and `@shadergradient/vue` (on TresJS). There's also a Figma plugin and a Framer component, so designers can match it.

**When to use it:** a hero or section backdrop where a living colour field carries the mood (wellness, finance warmth, consumer AI) and the colours come from the brand. **When not to:** as a default. A three-colour mesh gradient with no reason is an AI-slop tell. Try `effects/grain-and-gradients.html` (no WebGL) first and reach for this when you need depth and light.

## Install (React)

```bash
npm i @shadergradient/react @react-three/fiber three three-stdlib camera-controls
npm i -D @types/three
```

Version pairing: React 19 needs `@react-three/fiber@^9`, and **Next 15 App Router requires R3F 9 + React 19**. React 18 pairs with R3F 8. `three >= 0.158`.

```tsx
'use client'
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react'

export function HeroGradient() {
  return (
    <ShaderGradientCanvas style={{ position: 'absolute', inset: 0 }} pixelDensity={1.25} fov={45} lazyLoad>
      <ShaderGradient
        type="waterPlane" animate="on" uSpeed={0.2} uStrength={3} uDensity={1.2} uFrequency={0}
        color1="#ff6a1a" color2="#c73c00" color3="#fd4912"
        cDistance={2.4} cPolarAngle={95} cAzimuthAngle={180}
        lightType="3d" envPreset="city" brightness={1.2} reflection={0.1} grain="on"
      />
    </ShaderGradientCanvas>
  )
}
```

The fastest way to design one is to tune it visually at [shadergradient.co/customize](https://www.shadergradient.co/customize) and paste the URL in: `<ShaderGradient control="query" urlString="https://www.shadergradient.co/customize?..." />`. Then copy the values into props, so you're not depending on a URL.

## Props that matter
- `type`: `plane` (flat ribbon, most versatile), `sphere` (orb, use close camera), `waterPlane` (rolling surface, calmest).
- `color1/2/3`: brand colours. Put the dominant colour in `color1` and use a near-neutral as one of the three to keep it from going candy.
- `uSpeed` (keep ≤ 0.3 for backgrounds), `uStrength` (wave height), `uDensity`, `uFrequency`, `uAmplitude`.
- Camera: `cDistance`, `cPolarAngle`, `cAzimuthAngle`, `cameraZoom`.
- Light: `lightType` `3d` | `env`, `envPreset` `city` | `dawn` | `lobby`, `brightness`, `reflection`.
- `grain="on"` almost always (kills banding and the plastic look).
- Canvas: `pixelDensity` (1–1.5), `fov`, `lazyLoad` + `threshold`/`rootMargin`, `powerPreference`.

## Built-in presets (starting points, then recolour)

| Preset | Type | Colours | Mood |
|---|---|---|---|
| Halo | plane | #ff5005 #dbba95 #d0bce1 | warm orange ribbon, grain |
| Pensive | sphere | #809bd6 #910aff #af38ff | violet orb, close-up |
| Mint | waterPlane | #94ffd1 #6bf5ff #ffffff | fresh, light |
| Interstella | sphere | #73bfc4 #ff810a #8da0ce | env-lit, cinematic |
| Nighty night | waterPlane | #606080 #8d7dca #212121 | dark, calm |
| Viola | sphere | #ffffff #ffbb00 #0700ff | bold, far camera |
| Universe | waterPlane | #5606ff #fe8989 #000000 | deep violet to pink |
| Sunset | sphere | #ff7a33 #33a0ff #ffc53d | dawn env |
| Mandarin | waterPlane | #ff6a1a #c73c00 #fd4912 | hot monochrome orange |
| Cotton Candy | waterPlane | #ebedff #f3f2f8 #dbf8ff | near-white, soft |

## Rules
- Text over it must pass contrast on the **worst frame**: screenshot a few moments, run `scripts/contrast.mjs`, add a scrim if needed.
- Mount it lazily and render a static CSS gradient with the same colours as the fallback and reduced-motion version (`animate="off"` also works).
- Use one per page, and not alongside another WebGL background.
