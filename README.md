# UI/UX Design Skill Library

A curated design skill library for Claude coding agents. Every folder here contains a
real, self-contained skill (`SKILL.md` + assets) — no duplicates, no empty catalog
stubs, no API-key-dependent wrappers.

**How to use:** copy the skill folders you need into `~/.claude/skills/` (or a
project's `.claude/skills/`), or point Claude at this library and let it read the
relevant `SKILL.md` by path. Folder groups below are for organization; each skill
works independently.

**Where to start:** `workflow/studio`. One agent plays an expert team in turn: a director, leads for style, UX, architecture and
security, a worker, then a tester, critic and customer, and an operator. The director picks who plays, for a design, a whole product or only a
server. It uses the right skills from this library, asks when facts are missing, and loops until the work is right.
In Claude Code, type `/studio`. Other agents start from `AGENTS.md`.

**What it adds:** `CAPABILITIES.md` lists what an agent can do with this library that it can't do well from memory, and what is still missing.

**As Claude Code plugins:** each group is a plugin in `.claude-plugin/marketplace.json`. Run
`/plugin marketplace add kylev202/UIUX-Skills`, then e.g. `/plugin install core-design@uiux-skills`
or `/plugin install charles@uiux-skills`. Pick one way to install: a skill installed both ways loads twice.

**Before committing:** `node scripts/check.mjs` checks frontmatter, links, README coverage, the
plugin list, and that `.claude/skills/unslop` still matches `core-design/unslop`.

**Website:** https://kylev202.github.io/UIUX-Skills/ helps anyone who wants a website. The main page has two
ways in: **find your website** (pick what it's for, a style, colors and pages, try it, then copy the
instructions for Claude) and **the library** (`library.html`: one search over every website, template, effect,
background, icon and guide). Agents read `library.json`, `manifest.json`, `llms.txt` and `agents.md` there.
It rebuilds from `hub/` on every push to `main`; the picker is `hub/picker/`.

---

## Routing guide — which skill for which task

### `core-design/` — design judgment and taste (start here)

| Skill | Use when |
|---|---|
| `unslop` | **Default driver for UI work.** Runs design as a studio: you are the creative director; nine specialists (UX strategist, art director, copywriter, typographer, colorist, layout designer, frontend engineer, motion designer, design critic) are played one at a time, or as Claude Code subagents if you ask. Ordered phases with gates, three divergent directions with random seeds, a render-and-critique loop scored on a research-based rubric, a cross-project design log, the 20 unslop rules as the floor, and libraries for color, typography, layout, UI patterns and 60+ aesthetics. Its **component library** (`references/library/components/`) means the studio installs proven pieces instead of building from scratch: a catalog of all 222 React Bits components with slop-risk ratings, ~25 original vanilla effects, ShaderGradient and React Three Fiber guides, a Sculta guide so the agent can model its own `.glb` 3D objects (`npx sculta-3d`, no GPU or API key), and vendored liquid-glass-js and liquid-logo. It also has a **craft** layer: checkable finishing rules plus Jakub Krehel's MIT interface skills. A **motion** layer (`references/library/motion.md`) gives spring presets, choreography per pattern and frame-strip testing, with studies of Kyle's Dec 2026 board (`style-board-2026-12.md`: bottom navs, notched frames) and Not Boring Software's game feel (`not-boring.md`), plus working demos (`tab-bars`, `fab-and-menus`, `notch-frame`, `juice`). And it vendors **heydamir's unslop** (CC BY 4.0, `references/heydamir/`): a redline polish mode for screens that only need their slop removed, a signs-of-slop audit list, RTL and CJK rules, a live-site snapshot script and a before/after story video renderer. Its `craft.md` and `motion.md` §8 also carry the compositing, states, spacing and product-UI motion rules from `charles/`. |
| `frontend-web-design` | Kyle's wrapper that installs and runs `unslop`, plus his house rules: effort spread across the whole page, the current style board (Dec 2026), the website template library, logo, icon and graphic design notes, and usability rules from Laws of UX. Use it to get `unslop` with Kyle's defaults applied. |
| `impeccable` | The flagship, full-lifecycle skill: design, redesign, critique, audit, polish, animate, harden any frontend UI. Has 27 reference docs + scripts. Default choice for serious UI work. |
| `frontend-design` | Anthropic's official skill for building distinctive, production-grade interfaces from scratch. Lighter than impeccable; good default for greenfield builds. |
| `web-design-guidelines` | Vercel's Web Interface Guidelines — review/audit UI code for compliance (layout, a11y, motion, typography). Review-only. |
| `critique` | Fast 5-dimension expert design review of any HTML artifact. Use as a scoring gate. |
| `ui-ux-pro-max` | Searchable design database: 50+ styles, 161 palettes, 57 font pairings, UX guidelines across 10 stacks. Use as a reference/lookup engine, not a workflow. |
| `icon-library` | 14,263 open-source SVG icons vendored offline (Solar, Pixelarticons, Sticker, Vadivam, from [icons-d2](https://icons.d2studio.dev)): search and export script, measured rules for drawing a missing icon to match, and ten icon motions. |
| `reference-design-contract` | Turns vague taste ("make it feel like this" + screenshots/URLs) into an explicit design contract before building. |

**Overlap rule:** for a build → `unslop` (default) or `frontend-design`; for a
full design pass or redesign → `impeccable`; for review only → `web-design-guidelines`
or `critique`; for lookups → `ui-ux-pro-max`.

### `styles/` — committed aesthetic directions

| Skill | Aesthetic |
|---|---|
| `industrial-brutalist-ui` | Swiss print × military terminal: rigid grids, extreme type contrast, analog degradation. |

(More aesthetics live as deck/prototype templates: `templates/web-prototype-taste-*`,
`templates/deck-swiss-international`, `templates/doc-kami-parchment`.)

### `motion/` — animation and interaction feel

| Skill | Use when |
|---|---|
| `gsap-core` / `gsap-timeline` / `gsap-scrolltrigger` / `gsap-plugins` / `gsap-react` / `gsap-frameworks` / `gsap-utils` / `gsap-performance` | Official GSAP skills. Start at `gsap-core`; the others cover sequencing, scroll animation, plugins, React/Vue/Svelte integration, utils, and performance. |
| `emil-design-eng` | Emil Kowalski's philosophy on UI polish, component feel, and when/how to animate. Read before adding motion. |
| `scroll-3d-story` | Websites where one live 3D scene changes as you scroll. Reusable three.js stage, Blender-to-web export, bundler, scene tests. |
| `film-on-web` | Put film craft inside a website: run a film's drawing code live in the page, bend the picture around real text, tie it to scroll, touch or sound, and cut the trailer from the same code. |
| `motion-graphics-film` | Make short brand films in code, with synthesised sound: idea, beat sheet, renderer choice, 2D, 3D, checks. Includes a canvas motion kit, a sound and encoding kit and the source of fourteen films, each stored so an agent can watch it. |
| `review-animations` | Reviews existing animation code against a high craft bar. Use after motion is written. |

### `design-systems/` — tokens, themes, brand identity

| Skill / folder | Use when |
|---|---|
| `theme-factory` | 10 ready color/font themes + on-the-fly theme generation for any artifact (slides, docs, pages). |
| `stitch-design-taste` | Generates an agent-friendly `DESIGN.md` design system file enforcing premium UI standards. |
| `brand-extract` | Extracts a complete brand kit (tokens, type, color) from a live website. |
| `brand-systems/` | **Reference library, not a skill.** 164 real-world design systems (Apple, Stripe, Linear-adjacent brands: Airbnb, Notion, Vercel, Spotify, Nike, OpenAI, GitHub…). Each folder has `DESIGN.md` (the system described for agents), `design-tokens.json`, `tokens.css`, `tailwind-v4.css`, `components.html`, and previews. Use when asked to "design like X" or to study how strong systems make decisions. |

### `image-direction/` — visual asset creation and art direction

| Skill | Use when |
|---|---|
| `canvas-design` | Create original static visual art/posters as PNG/PDF (ships 80+ fonts). |
| `brandkit` | Premium brand-identity image generation: logo systems, identity boards, visual-world decks. |
| `imagegen-frontend-web` | Art-directs generated website design reference images (one image per section) that developers can rebuild accurately. |
| `imagegen-frontend-mobile` | Same for mobile: premium app screen concepts in phone mockups. Images only, no code. |

### `workflow/` — design process skills

| Skill | Use when |
|---|---|
| `image-to-code` | Generate design images first, analyze them, then implement the site to match. |
| `keep-inventing` | The creative memory: past ideas, random starting points, a repeat check, and a journal of what was learned and what to try next. Used at the start and end of every creative build. |
| `studio` | **Start here for any job from scratch.** One agent plays an expert team in turn: director, style, UX, architecture and security leads, worker, tester, critic, customer and operator. A script shows whose turn it is, checks each page, runs the tests itself, asks the user when facts are missing, blocks repeated styles, and won't ship until every checker agrees. |
| `research-decision-room` | Synthesize messy user research (notes, tickets, surveys) into decisions. |
| `user-testing` | Watch real people use a design: whom to ask, tasks that don't give the answer away, the session, and turning notes into fixes. |

### `templates/` — deliverable blueprints (61)

Ready-made, self-contained starting points. Pick by deliverable type:

- **Full websites (Dec 2026 style):** `website-library`: fifteen working sites (booking, SaaS dashboard, shop, agency, real estate, app landing, cafe, pilates studio, florist, hair salon, two scroll-driven 3D products, a 3D pop-up book, a concert series drawn as strings, a pottery whose pots are films) with interactive components and photo slots, plus a `backgrounds/` library of 18 hero and section images with usage data (text zone, ink, scrim, podium position)
- **Web pages:** `saas-landing`, `pricing-page`, `waitlist-page`, `docs-page`, `blog-post`, `faq-page`, `contact-widget`, `email-marketing`
- **Product UI:** `dashboard`, `live-dashboard`, `kanban-board`, `mobile-app`, `mobile-onboarding`, `login-flow`, `gamified-app`
- **Prototyping:** `web-prototype` (+ `web-prototype-taste-brutalist` / `web-prototype-taste-editorial` / `web-prototype-taste-soft`), `wireframe-sketch`, `wireframe-greybox`, `wireframe-annotated`, `wireframe-mobile-flow`
- **Decks:** `html-ppt` (the engine — 36 themes + animations bundled), `simple-deck`, `guizang-ppt`, `kami-deck`, `kami-landing`, `deck-swiss-international`, `deck-open-slide-canvas`
- **Documents:** `invoice`, `resume-modern`, `meeting-notes`, `pm-spec`, `weekly-update`, `team-okrs`, `finance-report`, `data-report`, `release-notes-one-pager`, `article-magazine`, `doc-kami-parchment`
- **Social & graphics:** `card-twitter`, `card-xiaohongshu`, `social-x-post-card`, `social-carousel`, `poster-hero`, `image-poster`, `magazine-poster`, `mockup-device-3d`
- **Video & motion:** `hyperframes` (HTML video engine), `motion-frames`, `video-shortform`, `webgl-experience`, and single-effect frames: `frame-data-chart-nyt`, `frame-flowchart-sticky`, `frame-glitch-title`, `frame-light-leak-cinema`, `frame-liquid-bg-hero`, `frame-logo-outro`, `frame-macos-notification`

### `production/` — shipping a real site (front-end engineering)

What a professional team checks between "the design is done" and "it is live". Every skill
was researched from primary sources in December 2026 and only records what a model is likely
to get wrong from memory: versions, breaking changes, new defaults, browser support, rules
that changed. Each ships scripts that check the live state instead of trusting the notes.

| Skill | Use when |
|---|---|
| `stack-currency` | **Start here for any build.** Check versions and APIs before writing code: a dated digest of 2025-2026 changes (Next.js 16, React 19.3, Vite 8, Astro 7, Tailwind 4.3, TypeScript 7, Storybook 11, Playwright, Lighthouse 13) plus `versions.mjs` (live npm) and `baseline.mjs` (live web-features Baseline data). |
| `project-scaffold` | Choose the stack (static, Astro, Next.js, Vite + React, SvelteKit, Nuxt), create it with current commands, and port a `website-library` template into components. |
| `design-tokens` | One DTCG 2025.10 tokens file → CSS variables + Tailwind v4 `@theme`, with a tested Style Dictionary 5 build and the pitfalls found while testing it. |
| `web-platform` | Native popovers, anchor positioning, invoker commands, view transitions, scroll-driven animation, `field-sizing`, `@scope`, `light-dark()`: a Baseline table from live data and tested patterns with fallbacks. |
| `a11y-testing` | WCAG 2.2 AA (the EAA / EN 301 549 v4.1.1 baseline): axe-core scan at two widths, keyboard focus check, and a manual screen-reader pass. |
| `web-performance` | Core Web Vitals: a throttled lab script (LCP element, CLS, blocking time, bytes), an AVIF/WebP image-variant script, and field measurement with `web-vitals` 6. |
| `seo-metadata` | Titles, canonicals, Open Graph, icons, JSON-LD, sitemap and robots, which rich results Google retired, and a head audit script. |
| `launch-checklist` | The ordered pre-launch pass, the stack map of what the library covers and what is still a gap, and `prelaunch.mjs` that runs the SEO, accessibility and performance checks together. |

### `engineering/` — the server side, with proof

Backend, security, testing and operations. [`engineering/README.md`](engineering/README.md) lists every area of a full
product with an honest level, from 0 (nothing) to 3 (an example here with a test that fails when it breaks).

| Skill | Use when |
|---|---|
| `tested-backend` | **The working example.** Bookings, accounts, separate customers, payments, jobs, uploads and an AI helper in TypeScript and Postgres. 85 tests, and a script that breaks 67 rules on purpose to prove the tests notice. |
| `system-design` | Before code: questions to answer, a default stack, API rules, caching, a short threat model. |
| `database` | Tables, two people buying the last item, keeping customers apart, safe migrations, slow queries. Ships `migration-lint.mjs`. |
| `auth` | Sign-in, passwords, passkeys, sessions, reset links, roles. |
| `app-security` | Common attacks and their defences, safe versions, headers, npm settings, incidents. Ships `headers-check.mjs` and a map of the OWASP lists. |
| `forms-and-states` | Forms that keep people's work, and every loading, empty and error screen. Ships a form with 14 browser tests. |
| `testing` | What to test first, two-at-once tests, Playwright, flaky tests, breaking code on purpose. |
| `payments-email-jobs` | Stripe webhooks, refunds, fair cancelling, email that reaches the inbox, job queues. Ships `email-dns.mjs`. |
| `hosting-and-operations` | Hosts, releases, backups, monitoring, incidents, cookies and EU rules. Ships `restore-drill.sh`. |
| `ai-features` | Assistants, answers from documents, MCP: what AI may do alone, quality checks, cost. |
| `content-and-languages` | CMS, translations, plurals, right-to-left. Ships `messages-check.mjs`. |
| `component-kit` | shadcn/ui with Base UI, Radix or React Aria: choosing, owning and finishing components. |

### `artifacts/` — building and shipping rich HTML output

| Skill | Use when |
|---|---|
| `artifacts-builder` | Anthropic's suite for complex multi-component claude.ai artifacts (React, Tailwind, shadcn/ui). |
| `tweaks` | Wraps an HTML artifact with a live parameter side panel for design iteration. |
| `full-output-enforcement` | Forces complete, unabridged code output — no placeholders/truncation. Pair with any large build. |

### `charles/` — specialist skills from Charles Liu (MIT)

19 skills vendored from [LemonFace0309/charles-skills](https://github.com/LemonFace0309/charles-skills) (Dec 2026).
Their core UI rules (compositing, states, spacing, radii, product-UI motion) are merged into `unslop`'s `craft.md`
and `motion.md` §8, so `unslop` still drives; load these for the job each owns. `charles/README.md` lists what was
left out and what changed.

| Skill | Use when |
|---|---|
| `charles-color-analysis` | Colours clash or feel muddy: measured critique and exact OKLCH/hex fixes with before/after previews. |
| `charles-ux-animation` | Product-UI motion recipes: curves, timing, number rolls, text morphs, fluid morphs, async buttons. |
| `charles-polish` | A finishing pass scored 3→10, with scripts that capture and diff motion frame by frame and measure edges. |
| `charles-design-laws` / `charles-design-tips` | Review a screen or flow against 20 laws of UX / 20 measurable tips, each with a check. |
| `charles-design-principles` / `charles-unslop` / `charles-unreasonable-craft` | References that overlap `unslop`; use their deeper refs, not as a second driver. |
| `charles-hero-effects` / `charles-liquid-glass` | Live hero effects (grain gradient, depth parallax, god rays) and draggable Apple-style liquid glass. |
| `charles-hero-mockups` | Landing-page hero concepts as images before building. |
| `charles-store-screenshots` | App Store / Google Play screenshot sets at each store's sizes. |
| `charles-create-graphics` / `charles-create-posters` | Posters and stamps in 20+ named looks / one witty picture-idea poster for a brand. |
| `charles-extract-aesthetic` | Extract a style from examples into a guide, tested blind against the originals. |
| `charles-3d-explainers` / `charles-explainers-assets` / `charles-arcade-assets` / `charles-launch-videos` | Voiceover-timed 3D explainers, explainer visuals, pixel-art motion graphics, beat-cut software launch films. |

---

## Worth installing separately (not bundled here)

The original collection contained catalog stubs pointing at these upstream skills.
The stubs had no content and were archived, but the upstreams are good:

- Apple HIG (14 skills): https://github.com/raintree-technology/apple-hig-skills
- Color science expert: https://github.com/meodai/skill.color-expert (colour critique is now covered by `charles/charles-color-analysis`; this one is still useful for colour theory and naming)
- Cross-platform design rules (HIG + Material 3 + WCAG): https://github.com/ehmo/platform-design-skills
- Three.js: https://github.com/CloudAI-X/threejs-skills
- D3 data visualization: https://github.com/jiannanya/snow-d3/
- UI constraint sets: https://github.com/ibelick/ui-skills
- Figma official skills: https://github.com/figma/skills

## `_archive/`

Everything filtered out, untouched and recoverable: 85 empty catalog stubs,
duplicate copies (opendesign repackaged most top-level skills), 45 `html-ppt-*`
theme-variant wrappers (themes already ship inside `templates/html-ppt`),
API-dependent generation wrappers (fal.ai, Venice, Replicate, Sora, MiniMax…),
brand one-offs, off-topic utilities, and per-brand translations of the
`brand-systems` docs. Delete the folder once you're confident nothing is missed.

The four overlapping taste skills (`design-taste-frontend`, `high-end-visual-design`,
`minimalist-ui`, `redesign-existing-projects`) were retired to `_archive/retired/` in
November 2026: their rules contradicted each other, and `core-design/unslop` replaces them.
