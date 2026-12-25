# Component library: don't build from scratch

Before you hand-write an interactive component, animated background, text effect or 3D scene, look here. The library pulls together proven work from other people, plus our own vanilla versions, with notes on when each fits and when it turns into slop.

## What's here

| Path | What | Licence: what you may do |
|---|---|---|
| `react-bits.md` | Catalog of all 222 React Bits components (backgrounds, text, animations, components, micro-interactions), each with role, slop risk, tech weight, deps, our note and an install command | MIT + Commons Clause: **install into the project**, never copy the source into this repo |
| `effects/` | Our own framework-free HTML/CSS/JS versions of the ~20 most-used effects, each a working demo | MIT (ours): copy freely |
| `shadergradient.md` | ShaderGradient 3D mesh gradients for React/Vue: install, props, presets, rules | MIT: npm install |
| `r3f.md` | React Three Fiber: when 3D earns its weight, setup, hooks, performance, a11y | MIT: npm install |
| `sculta.md` | Sculta: write the 3D model yourself (script → watertight mesh → preview PNG → `.glb`), for products, podiums and brand objects when no model was supplied | GPL-3.0: run via `npx`, never copy its source here; exported models are yours |
| `core-design/icon-library/` (repo root) | 14,263 icons in four sets: search, export, draw a missing one, animate | Solar CC BY 4.0: **credit it**; the rest MIT |
| `vendor/liquid-logo/` | Liquid-metal logo shader + our production embed | MIT: copy, keep `LICENSE.txt` |
| `vendor/liquid-glass-js/` | Apple-style refractive glass panels/buttons, vanilla WebGL | MIT: copy, keep `LICENSE` |
| `../craft.md` and `../craft/jakub-krehel/` | The finishing details (radii, shadows, motion, type, colour, a11y, copy) and Jakub Krehel's MIT skills for exact values and reviews | ours / MIT |
| `../../../../../design-systems/brand-systems/` (repo root) | 160+ DESIGN.md brand and style references (from getdesign.md / awesome-design-md) | reference |

## How to pick (run in Phase 4, before building)

1. **Name the job** from the brief and layout plan: "hero needs atmosphere", "stats band", "destructive action", "logo moment", "product must be inspectable"…
2. **Check the budget:** one hero background, at most two motion effects above the fold, usually zero cursor effects, and at most one WebGL canvas per viewport.
3. **Find candidates** by role:
   - React project: `react-bits.md` (quick index by role) and `shadergradient.md` / `r3f.md` for depth.
   - Any other stack: `effects/README.md`, then `vendor/`.
   - A 3D object with no model supplied: build the `.glb` with `sculta.md`, then show it with `r3f.md` or plain Three.js.
4. **Filter by risk.** `L` is fine. `M` needs one line in `.unslop/decisions.md` saying why. `H` only when the concept is built around it, and the critic must agree. Anything on the AI-slop atlas (aurora heroes, particle fields, gradient text, decrypt/glitch text, fluid cursors) stays out unless the brief demands it.
5. **Install or copy**, then **restyle to the project tokens**: colours, radius, easing, durations. Shipping demo colours and default props is how a page ends up looking like every other React Bits site.
6. **Apply `../craft.md`** to whatever you installed (focus states, reduced motion, hit areas, `transition` properties, tabular numbers…).
7. **Log it** in `.unslop/decisions.md`: component, source, why, risk level. The critic checks the list.

## Licence rules (important)
- **React Bits** source must never be committed to this repository or bundled into templates, starter kits or packs. Installing it into a user's product is fine.
- **MIT sources** (vendor, ShaderGradient, R3F, Jakub's skills): keep the licence file and the attribution header when copying.
- **Paid sources are out:** Interfaces subscriber issues, React Bits Pro, getdesign.md Pro, private and Catalog Pass DESIGN.md files. Don't scrape them and don't paste their content.

## Growing the library
When a project produces a good, reusable effect, add it to `effects/` in the same format (header comment covering what, use, knobs and a11y; demo; self-contained code). When you rely on a new outside library, add a short guide like `shadergradient.md`, with its licence stated at the top.
