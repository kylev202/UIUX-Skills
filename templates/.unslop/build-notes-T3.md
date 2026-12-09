# Build notes, batch T3 (translate + backgrounds)

Verified with snap.mjs at 1440×900 and 1920×1080 (WAIT=3500), 390 full-page for responsive pages. No PAGEERR. CJK grep clean. All SKILL.md frontmatter: `zh_name`, `zh_description`, `example_prompt_i18n` removed, fields translated, YAML validated; bodies rewritten in English.

- **frame-macos-notification**: rebuilt. Crisp SVG dune wallpaper (layered hard-edged paths, own gradients, crest highlights, hard-edged sun disc) + SVG grain + translucent menu bar. Frosted stack in English; focused card announces the finished HTML conversion with a slide thumbnail. Motion: older cards slide in staggered, new card springs in on top and pushes them down (CSS `linear()` spring, `--push` measured in JS). `.js` + reduced-motion gated. Motion layer section added.
- **frame-liquid-bg-hero**: blur blobs replaced by a domain-warped fbm shader (runner from `effects/shader-background.html`, DPR cap 2), stepped palette with narrow smoothsteps, filament, centre calm, in-shader + SVG grain; crisp CSS mesh fallback. English headline (Inter Tight + Source Serif 4 italic). Still a little busy at the edges; tune thresholds if needed.
- **frame-light-leak-cinema**: banded dusk sky, sharp SVG Berlin skyline + TV tower silhouette, leak entering from the film edge with set stops, streak, edge flash, sprocket holes, grain (`grain-and-gradients.html`). Expose-in + slow leak breathe. Mobile switches to 16:9.
- **video-shortform**: soft blob mug replaced by a vector product still (mug, paper sweep, key beam, cast shadow, dust motes) + grain, scrub bar with synced timecode, shotlist row. Push-in/mote/progress motion, reduced-motion safe. Chinese triggers translated; preview + Motion layer section added.
- **mockup-device-3d**: English screen content, emoji/glyph icons replaced with SVG, blurry lens blobs replaced by hard-edged glass sheen, lower 3D angles (sharper text), contact shadows, horizon, grain, zoom 1.3 on ≥1700px.
- **frame-logo-outro**: shimmer moved to an `::after` overlay copy; the word stays solid, so the 3s end frame is a clean lockup. Grain, reduced-motion kill switch.
- **frame-glitch-title**: md/SKILL translated, em-dash caption replaced.
- **doc-kami-parchment**: CJK font stack removed, em dashes out of copy, responsive grid/folio wrap (verified at 390), SKILL translated.
