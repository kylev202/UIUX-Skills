---
name: mockup-device-3d
en_name: "Device 3D Showcase"
emoji: "📱"
description: "Static iPhone and MacBook 3D-style showcase with real HTML embedded on screens, glass-lens refraction, and 360-degree turntable composition."
en_description: "Static iPhone and MacBook 3D-style showcase with real HTML embedded on screens, glass-lens refraction, and 360-degree turntable composition."
category: poster
scenario: product
aspect_hint: "1920×1080 (16:9)"
featured: 47
tags: ["device", "mockup", "iphone", "macbook", "html-in-canvas", "product"]
example_id: sample-mockup-device-3d
example_name: "iPhone × MacBook 3D Showcase"
example_format: markdown
example_tagline: "HTML-in-Canvas device show"
example_desc: "Real UI content on both the iPhone and MacBook screens, with a crisp glass sheen"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · vfx-iphone-device"
od:
  mode: prototype
  surface: web
  platform: desktop
  scenario: product
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Device 3D Showcase template to turn my content into a static iPhone and MacBook 3D-style showcase with real HTML embedded on the screens. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: Device 3D Showcase (HTML-in-Canvas)

**Intent.** Product launches, app demos and design showcases. Render the user's UI content for real inside iPhone and MacBook "screens", and use CSS 3D transforms to suggest a GLTF model's glass, highlights and reflections. Inspired by hyperframes vfx-iphone-device.

## Fixed composition
- **Canvas**: 1920×1080. Dark charcoal stage: a soft top light (`radial-gradient` over `#121218`), a hard horizon line where the floor starts at about 68%, and an SVG grain overlay.
- **iPhone 15 Pro**: left or centre, `transform: rotateY(-9deg) rotateX(2deg)`. Titanium frame `#a8a8ad` (gradient bezel, 7px) and a 40px screen radius. Inside, a div renders the user's content at a mobile viewport (375×812, scaled).
- **MacBook Pro 14"** (optional second device): right, slightly smaller, `rotateY(7deg)`. The lid shows desktop content (1440×900, scaled); draw the base with CSS shading lines (no keycap detail).
- **Keep it sharp.** Small rotation angles (under about 10°) and no `translateZ` keep the screen text crisp; strong 3D angles make Chrome resample text and the devices look soft.
- **Glass**: one hard-edged diagonal sheen per screen (`linear-gradient(115deg, ...)` with hard stops at 4–5% white). Do not use blurry radial "lens flare" blobs.
- **Grounding**: a soft contact shadow ellipse under each device (`radial-gradient(closest-side, ...)`). An optional mirror reflection is `transform: scaleY(-1)` + `mask-image: linear-gradient(to bottom, rgba(0,0,0,0.4), transparent 70%)`.

## Screen content
- If the user gives text or data, render it as a mock app screen (status bar, title, body, tab bar or home indicator).
- If the user gives HTML, embed it as is inside the screen div (scale it with a transform to fit the screen).
- Screen UI uses Tailwind at real mobile sizes (`text-sm` / `text-base`, never `text-9xl`).
- Icons are small inline SVGs or CSS shapes, never emoji.

## Optional extras
- A "product slug" in the bottom right: large logo, one tagline line and a hairline subtitle.
- A caption row along the top (small English sans, opacity 0.6): product codename, date, version.
- An 8s CSS turntable: `@keyframes turntable` rotateY −10 ↔ 10, ease-in-out, infinite alternate; switch it off under `prefers-reduced-motion`.

## Design details
- **Never** use external mockup images (Unsplash, Dribbble or similar links); draw every device in CSS / SVG.
- Fonts: captions and logo outside the devices use `Inter Tight` / SF Pro style; inside the devices, follow the user's content.
- Four background options: charcoal / pearl / midnight blue / mocha. No rainbow gradients.
- Single-file HTML. Do not nest an iframe with `srcdoc` (it breaks easily); use `<div class="screen">` with Tailwind.
- Fill the screens with the user's real data. No lorem ipsum or "Your text here".
