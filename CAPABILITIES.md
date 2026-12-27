# What this library gives Claude

A plain list of what an agent can do with this repo that it can't do well from memory alone.
`README.md` routes a task to a skill and `CLAUDE.md` says how to work. This page answers a different
question: *what does loading these skills add?*

Counts are from December 2026: 138 skills in 11 groups.

## 1. Taste it wouldn't have by default

Without these skills, a model falls back on the average of the web: centred hero, purple gradient,
three feature cards, Inter. These skills replace that average with a process and rules.

- **A design studio, not one pass** (`core-design/unslop`). Claude acts as creative director over
  nine specialist roles: UX strategist, art director, copywriter, typographer, colorist, layout
  designer, frontend engineer, motion designer and critic. The work moves through set stages:
  - a brief;
  - three divergent directions from random seeds;
  - a design system;
  - the build;
  - a render-and-critique loop scored on a rubric;
  - a design log carried across projects.
- **A list of what "AI-made" looks like** (`unslop/references/ai-slop-atlas.md`, `rubric.md`,
  `unslop-rules.md`) and a lint script that catches it, so Claude can spot its own defaults.
- **Libraries for the decisions it usually guesses**: colour, typography, layout, UI patterns,
  68 aesthetics, craft details (states, spacing, radii, compositing), and RTL and CJK rules.
- **Kyle's house style** (`core-design/frontend-web-design`): the Dec 2026 style board (bottom navs,
  notched frames, game feel), logo and icon notes, and usability rules from Laws of UX.
- **Other drivers and review gates**:
  - `impeccable`: a full design lifecycle with 27 reference docs;
  - `frontend-design`: a lighter single pass;
  - `web-design-guidelines`: Vercel's review rules;
  - `critique`: a 5-dimension scoring gate;
  - `reference-design-contract`: turns "make it feel like this" into a spec.
- **A lookup database** (`ui-ux-pro-max`): 50+ styles, 161 palettes, 57 font pairings.

## 2. Pieces to install instead of inventing

- **The React Bits catalog**: all 222 components, each rated for slop risk.
- **Original effects**: 16 vanilla effect demos (tab bars, FAB menus, notch frames, juice and more).
- **14,263 icons** (`core-design/icon-library`): four open-source sets searchable offline, measured
  rules for drawing a missing icon to match, and ten icon motions.
- **3D and shaders**: ShaderGradient, React Three Fiber, and liquid glass.
- **Sculta**: models a `.glb` 3D object with no GPU or API key.
- **Fifteen working websites** (`templates/website-library`) in the current style: booking, SaaS
  dashboard, shop, agency, real estate, app landing, cafe, pilates, florist, salon, two scroll-driven
  3D products, a 3D pop-up book, a concert series drawn as strings, a pottery whose pots
  are films.
- **18 hero and section backgrounds**: each records its text zone, ink colour, scrim, focal point and
  podium position, so text placement isn't guesswork.
- **61 deliverable templates**: landing and pricing pages, dashboards, decks (`html-ppt` with 36
  themes), invoices, resumes, reports, wireframes, social cards, posters, and HTML video
  (`hyperframes`).
- **164 real design systems** (`design-systems/brand-systems/`): each has a `DESIGN.md`, tokens, CSS
  and a Tailwind v4 file. Use them for "design like Stripe / Apple / Linear…".

## 3. Motion that is checked, not guessed

- Spring presets, timing tokens, choreography for each pattern, and product-UI motion recipes:
  number rolls, text morphs, async buttons (`unslop/references/library/motion.md`,
  `charles/charles-ux-animation`).
- Any spring as a pure CSS token (`unslop/scripts/spring.mjs`), and four demos to copy: gesture physics,
  kinetic type, shader image transitions and CSS-only scroll scenes.
- The official GSAP skills (core, timeline, ScrollTrigger, plugins, React, frameworks, utils,
  performance).
- Emil Kowalski's rules on *whether* to animate, and a skill that reviews animation code.
- Scripts that turn motion into frames and diff them, and measure edges and gaps
  (`unslop/scripts/frames.mjs`, `charles/charles-polish/scripts`). Claude can then see a transition
  instead of imagining it.

## 4. Knowledge newer than the model (`production/`)

These skills only record what a model is likely to get wrong from memory. Each one has a script that
checks the live state, so stale notes get caught.

| Gap in memory | Skill | What checks it live |
|---|---|---|
| Versions and breaking changes: Next.js 16 (`proxy.ts`, async request APIs), React 19.3, Vite 8 (Rolldown), Astro 7, Tailwind 4.3, TypeScript 7, Storybook 11, Lighthouse 13 | `stack-currency` | `versions.mjs` (npm), `baseline.mjs` (web-features) |
| Current create commands, which stack to pick, porting a template into components | `project-scaffold` | — |
| DTCG 2025.10 token format and Style Dictionary 5 pitfalls (hue drift, Tailwind name clashes) | `design-tokens` | a tested example build |
| Which browser features replace a library now (popover, anchor positioning, view transitions, scroll-driven animation) and their Baseline dates | `web-platform` | `baseline.mjs`, a demo page |
| WCAG 2.2 AA as the EU legal baseline (EAA, EN 301 549 v4.1.1), the moved US ADA dates | `a11y-testing` | `axe-scan.mjs` (two widths and a focus check) |
| Core Web Vitals in the field, web-vitals 6, next/image changes, AVIF | `web-performance` | `lab-vitals.mjs`, `image-variants.mjs` |
| Which Google rich results were retired (FAQ, May 2026), current head tags | `seo-metadata` | `meta-audit.mjs` |
| The order of a launch pass | `launch-checklist` | `prelaunch.mjs` (runs all three audits) |

### The server side (`engineering/`)

Models write backends that look right and fail when two people press at once. This group answers with code that runs.
[`engineering/README.md`](engineering/README.md) gives every area a level from 0 to 3.

| What usually goes wrong | Skill | What proves it |
|---|---|---|
| Two people get the last place; a webhook counts twice; a refund is paid twice | `tested-backend`, `database`, `payments-email-jobs` | 85 tests on a real Postgres, and `break-it.ts`, which breaks 67 rules and expects red |
| Row-level security that is switched on but doesn't work | `database`, `auth` | A test that lists every table and every address |
| A migration that locks a live site | `database` | `migration-lint.mjs` and its test |
| Forms that lose what people typed, or send twice | `forms-and-states` | 14 browser tests |
| Backups nobody has restored | `hosting-and-operations` | `restore-drill.sh` and its test |
| Old, unsafe versions | `app-security` | A dated table; `npm audit` |
| An AI helper that does what a stranger's text tells it | `ai-features` | Tests with a pretend model |

**An expert team around it** (`workflow/studio`). One agent plays director, leads, worker, checkers and operator in turn. The leads
write numbered rules, the tester has to name a real test for each, and the script runs them and refuses to ship over a "no" from the
tester or the security lead. `studio.test.mjs` plays all three teams and tries to cheat at every gate.

## 5. Specialist jobs (`charles/`)

- **Colour critique with numbers**: OKLCH and hex fixes with before/after previews.
- **UX reviews**: against 20 laws of UX and 20 measurable tips.
- **Live hero effects**: grain gradients, depth parallax, god rays, and draggable liquid glass.
- **Images and graphics**: hero concepts as images, App Store and Google Play screenshot sets,
  posters in 20+ named looks, and style extraction tested blind against the originals.
- **Video**: 3D explainers, voiceover-timed explainer visuals, pixel-art motion graphics, and
  beat-cut launch films.

## 6. Images, brand and process

- **Image direction** (`image-direction/`): art-directed web and mobile mockups, brand-identity
  boards, and static posters (80+ fonts bundled).
- **Brand and theme tools** (`design-systems/`): pull a brand kit from a live site
  (`brand-extract`), make a `DESIGN.md` system (`stitch-design-taste`), or apply ready themes
  (`theme-factory`).
- **Process** (`workflow/`): image first, then code (`image-to-code`); turn messy user research
  into decisions (`research-decision-room`); prepare a test with real people (`user-testing`).
- **Artifacts** (`artifacts/`): multi-component claude.ai artifacts, a live tweak panel, and
  enforced complete output (no placeholders).

## 7. A library it can read and navigate

- **The website picker** (https://kylev202.github.io/UIUX-Skills/): 27 working example websites for nine kinds
  of business. People choose, try, and copy instructions for Claude.
- **The library** (`library.html`): one search over everything, and every skill and reference doc as a readable
  page, shelved in the order a site gets built. Gaps are listed in `library.json`.
- **Machine-readable indexes**: `library.json`, `manifest.json`, `llms.txt` and `agents.md`, so an
  agent can find the right doc without crawling.
- **The gallery** (`gallery.html`): previews every template, website, effect and background.
- **Install as plugins**: `/plugin marketplace add kylev202/UIUX-Skills`, one plugin per group.
- **Guard rails**: `scripts/check.mjs` catches broken frontmatter, dead links, skills missing from
  the README, and drift between `core-design/unslop` and its installed copy. It runs on every push.

## What it doesn't give yet

`engineering/README.md` lists every area with its level. The largest gaps:

- **Notes only, not tried here:** passkeys and two-step sign-in, a finished component kit, a CMS, monitoring of a live
  app, answers from documents (RAG), tests with real people.
- **Nothing yet:** load testing, native iPhone and Android design, offline and shared editing, tax and invoices.
- **Never replaces:** a security tester, a lawyer, or five real users.

Apple HIG, Three.js, Figma and D3 are better served by their upstream skills (see `README.md`).
