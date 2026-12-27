# Working with this design skill library

This repository is a **skill library**, not an app. Each subfolder under the group
directories (`core-design/`, `motion/`, `templates/`, …) is a self-contained skill:
a `SKILL.md` file plus its own reference docs, scripts, and assets. Your job when a
design task comes in is to **find the right skill, load its `SKILL.md`, and follow it**
— not to design from scratch when a skill already encodes the approach.

`README.md` is the human-facing index. This file tells you how to operate.

## Start here: the studio

For anything someone will look at and judge (a site, app, film, poster, brand, deck), or that keeps people's data or money, run the studio:
read `workflow/studio/SKILL.md`, then `node workflow/studio/studio.mjs next` from the project's folder. You play a
director who picks the team (`design`, `product` or `server`), leads who argue out the plan, a worker who builds it with the right
skill, then checkers who send it back until it's right. With a server that includes an architect, a security lead, a tester and an operator.

- **One role at a time, in this conversation. No subagents** unless the user asks, even if a skill suggests them.
- **Ask the user** when a fact that would change the design is missing. Never invent it.
- **Never repeat a recent style.** The journal remembers; the studio checks. That covers fonts, buttons, boxes and layout, not only
  the picture: take them from the subject, then run `node workflow/studio/likeness.mjs <site>`.
- **Learn from every correction.** Read `workflow/studio/lessons.md` before any design work, small jobs included. When the user corrects
  something, fix it, add it there, and add a check that fails if it comes back (`scroll-feel.mjs` came from one).

Small edits, bugs, questions and reviews skip the studio: use the core loop below with one skill.

## The core loop

1. **Classify the task** — is it design judgment, a specific aesthetic, motion, a
   design system, image art-direction, a process, a deliverable template, artifact
   plumbing, production engineering (framework, tokens, accessibility, performance, SEO,
   launch), server-side engineering (database, sign-in, security, payments, tests, hosting), or one specialist job (colour critique, store screenshots, hero effects,
   posters, motion graphics)? That maps to one group directory; specialist jobs live in
   `charles/`.
2. **Pick one primary skill** using the routing table below. Resist loading five
   overlapping skills — they will contradict each other. Pick the best fit.
3. **Read that skill's full `SKILL.md`** before acting. Some are long
   (`unslop` ships 11 reference docs, 9 role files, a component library and a craft library, `impeccable` ships 27 reference docs) —
   read the whole thing; the value is in the specifics, not the summary.
   For creative work (sites, films, posters, campaigns), run `workflow/keep-inventing` first: a new
   project needs an idea and one move that aren't in its journal, and it adds an entry when done.
4. **Follow the skill's own workflow and constraints.** These skills carry hard rules
   (banned fonts, required audit steps, output formats). Honor them over your defaults.
5. **Layer a review skill at the end** when quality matters (see Composition below).

## Routing — task → skill

| The task is… | Load |
|---|---|
| **Any design, product or server job from scratch, or no idea where to start** | `workflow/studio` (it picks the skills below) |
| Any UI build, redesign or "this looks AI-made" fix (default driver) | `core-design/unslop`: a design studio (creative director + 9 specialist roles, brief, divergent directions, system, build, render-and-critique loop, design log) with libraries for color, type, layout, patterns, 60+ aesthetics, components (React Bits catalog, vanilla effects, shaders, 3D) and craft details |
| UI work or a logo, icon, poster or graphic, with Kyle's house style and usability rules on top of `unslop` | `core-design/frontend-web-design` (installs and runs `unslop`) |
| Build a new frontend/landing/app UI from scratch | `core-design/unslop` (default) or `core-design/frontend-design` (lighter, single pass) |
| A full design pass: design **and** critique/polish/harden/animate | `core-design/impeccable` (flagship, lifecycle) |
| Output keeps looking generic/"AI-slop" | `core-design/unslop` (review-only mode for a critique, polish mode for a light redline pass, or redesign mode) |
| Redesign/upgrade an existing site without breaking it | `core-design/unslop` (redesign mode: baseline critique, keeps brand, IA and URLs) |
| Review/audit UI code (no building) | `core-design/web-design-guidelines` or `core-design/critique` |
| Look up styles, palettes, font pairings, UX rules | `core-design/ui-ux-pro-max` (reference DB, not a workflow) |
| Turn vague taste + screenshots/URLs into a spec | `core-design/reference-design-contract` |
| Icons: find, export, draw one a set lacks, or animate one | `core-design/icon-library` (runs offline: `node scripts/icons.mjs search …`) |
| A committed aesthetic (brutalist) | `styles/industrial-brutalist-ui` (other aesthetics: `unslop`'s aesthetics library) |
| Add or review animation/motion | `core-design/unslop/references/library/motion.md` (tokens, springs, choreography, frame-strip testing) and its `components/effects/` demos first; then `motion/gsap-*` (start `gsap-core`), `motion/emil-design-eng`, `motion/review-animations` |
| Bottom navigation, action buttons, notched/framed layouts, or playful "game feel" UI (Not Boring style) | `core-design/unslop/references/library/style-board-2026-12.md`, `not-boring.md`, `motion.md`, with `components/effects/tab-bars.html`, `fab-and-menus.html`, `notch-frame.html`, `juice.html` |
| A 3D object for a page (product, podium, brand object) and no model was supplied | `core-design/unslop/references/library/components/sculta.md` (model it as a `.glb` with `npx sculta-3d`), then `components/r3f.md` to show it |
| Theme an artifact / build a design system / extract a brand | `design-systems/theme-factory` · `stitch-design-taste` · `brand-extract` |
| "Design like Stripe/Apple/Notion…" or study a real system | `design-systems/brand-systems/<brand>/` (reference, not a skill) |
| Generate images: art, brand identity, web/mobile mockups | `image-direction/*` |
| Build a full website in the current style (booking, shop, agency, real estate, app landing, cafe, dashboard, fitness studio, florist, salon, 3D product story) | `templates/website-library` as the starting point, with `core-design/unslop` driving |
| Scroll-driven 3D website or interactive 3D product story | `motion/scroll-3d-story` (reusable stage, model export, tests), with `core-design/unslop` driving the look. `templates/website-library/11-forma-camera` and `12-sill-lamp` are finished examples, not layouts to refill |
| Any creative build, or "make it new / more creative / different" | `workflow/keep-inventing` first (past ideas, sparks, repeat check), and again at the end to record it |
| A short motion-graphics or brand film made in code, with sound | `motion/motion-graphics-film` (watch the finished films first: `films/README.md`) |
| A site that should feel like a film, a film that needs a page, or one drawing engine for both | `motion/film-on-web`, with `core-design/unslop` driving. `templates/website-library/14-rung` (2D) and `15-twelve-eighty` (a live 3D object) are the finished examples, not layouts to refill |
| Read or study any video file | `motion/motion-graphics-film/kit/read_film.py film.mp4 out` (one picture with timed frames and sound, plus notes) |
| Browse the library (every skill and doc, shelved by stack layer) or preview every template and website | the site: `hub/` (`hub/AGENTS.md`; live at https://kylev202.github.io/UIUX-Skills/library.html with `library.json`, `manifest.json` and `llms.txt`; the gallery is `gallery.html`) |
| Change the site's main page, where people pick a website (kinds, styles, previews) | `hub/picker/README.md`, with `core-design/unslop` driving |
| Hero or section backgrounds, product podium stages, atmosphere images for a site | `templates/website-library/backgrounds/` (`README.md`, `index.json` with text zone, ink, scrim, focal and podium coordinates; `demo.html`) |
| Build a specific deliverable (deck, dashboard, invoice, wireframe, poster, video frame…) | `templates/<name>` — scan the README template list first |
| Before writing any framework, config or browser-feature code: check versions, breaking changes and Baseline support | `production/stack-currency` (run its `versions.mjs` and `baseline.mjs`; read `references/changes-2025-2026.md`) |
| Pick a stack, start a project, or port a template into Astro / Next.js / Vite | `production/project-scaffold` |
| Tokens file → CSS variables + Tailwind v4 theme, dark mode, Figma variables | `production/design-tokens` |
| Tooltips, menus, dialogs, page transitions, scroll effects with native HTML/CSS | `production/web-platform` |
| Is it accessible / WCAG 2.2 / EAA compliant? | `production/a11y-testing` |
| Slow page, Lighthouse, Core Web Vitals, images and fonts | `production/web-performance` |
| SEO, link previews, favicons, structured data, sitemap | `production/seo-metadata` |
| Getting a site ready to launch or hand over | `production/launch-checklist` (runs the three audits; lists what the library doesn't cover yet) |
| One question about a server (a whole job goes through the studio): where to start, how the parts fit, an API, "will it scale" | `engineering/system-design`, then the row below that fits |
| A working backend to copy from (bookings, accounts, payments, jobs, AI helper) | `engineering/tested-backend` (copy the test with the code) |
| Tables, migrations, two people buying the last item, slow queries | `engineering/database` (run its `migration-lint.mjs` on SQL migrations) |
| Accounts, sign-in, roles, "who can see what" | `engineering/auth` |
| "Is this secure?", reviewing server code, headers, npm safety | `engineering/app-security` (`headers-check.mjs`; its `references/security-map.md` maps the OWASP lists) |
| Any form, checkout or data screen: errors, loading, empty, double press | `engineering/forms-and-states`, next to the design driver |
| Writing tests, flaky tests, "is this tested well enough?" | `engineering/testing` |
| Payments, webhooks, subscriptions, email, scheduled jobs | `engineering/payments-email-jobs` (`email-dns.mjs` when mail lands in spam) |
| Hosting, releases, backups, monitoring, a site that is down, cookies and EU rules | `engineering/hosting-and-operations` (`restore-drill.sh`) |
| An AI assistant, answers from documents, an MCP server | `engineering/ai-features` |
| A CMS, a second language, broken translations | `engineering/content-and-languages` (`messages-check.mjs`) |
| Choosing or building a component library | `engineering/component-kit` |
| Planning a test with real people, or "users don't get it" | `workflow/user-testing` |
| Build a complex claude.ai artifact | `artifacts/artifacts-builder` (+ `full-output-enforcement`) |
| Colours clash, feel muddy, or a palette or accent needs checking with numbers | `charles/charles-color-analysis` |
| Product-UI motion in detail (curves, timing, number rolls, text morphs, fluid morphs, async buttons) | `unslop/references/library/motion.md` §8 and §9 (springs as CSS with `unslop/scripts/spring.mjs`, throws and sheets), then `charles/charles-ux-animation` for recipes |
| Shader image transitions, kinetic type, pinned scroll scenes, gesture physics | `unslop/references/library/motion.md` §9, with the four matching demos in `components/effects/` |
| Verify motion or alignment frame by frame, measure edges and gaps | `charles/charles-polish/scripts` (`web-frames.mjs`, `frame-diff.mjs`, `edges.mjs`) |
| A screen or flow is confusing: review it against the laws of UX | `charles/charles-design-laws` |
| Award-level bar ("Awwwards Site of the Day", "Apple Design Award") | `core-design/unslop` drives; borrow `charles/charles-unreasonable-craft`'s jury critique and verification refs |
| Live hero effects (grain gradient, depth parallax, god rays) or Apple-style liquid glass | `charles/charles-hero-effects` · `charles/charles-liquid-glass` |
| Hero concepts as images before building | `charles/charles-hero-mockups` |
| App Store / Google Play screenshot sets | `charles/charles-store-screenshots` |
| A poster or stamp in a named look, or a witty one-idea brand poster | `charles/charles-create-graphics` · `charles/charles-create-posters` |
| Extract a style from examples so it can be recreated | `charles/charles-extract-aesthetic` (for a site's tokens: `design-systems/brand-extract`) |
| 3D explainers, voiceover-timed explainer visuals, pixel-art motion graphics, software launch films | `charles/charles-3d-explainers` · `charles-explainers-assets` · `charles-arcade-assets` · `charles-launch-videos` |

## Composition rules (which skills stack, which don't)

- **The studio directs, one skill drives.** `workflow/studio` chooses the direction and the driver, then follows that
  driver's own steps for the build.
- **One taste skill at a time.** `unslop`, `frontend-design` and `impeccable` overlap
  heavily. Choose one as the driver (default: `unslop`).
- **Build → then review.** A build skill (taste or template) pairs well with a review
  skill at the end: `web-design-guidelines`, `critique`, or `impeccable`'s audit mode.
- **Motion is additive.** Any build skill + a `gsap-*` skill + `review-animations` is a
  valid stack. Read `emil-design-eng` before deciding *whether* to animate.
- **Templates are starting points, not straitjackets.** A `templates/*` skill gives
  structure; still apply a taste/style skill for visual direction on top of it.
- **`charles/` skills are specialists, not drivers.** Their core UI rules are already merged
  into `unslop`'s `craft.md` and `motion.md`. Load one for the job it owns, next to the
  driver. `charles-unslop`, `charles-design-principles`, `charles-polish` and
  `charles-unreasonable-craft` overlap `unslop`; don't run them as a second driver.
- **`production/` follows the build.** Use `stack-currency` before writing code, the
  driver (`unslop`) for the design, then `a11y-testing`, `web-performance`, `seo-metadata`
  and `launch-checklist` on the result. They don't overlap the taste skills.
- **`engineering/` runs beside the design, not after it.** `system-design` before code, `forms-and-states` with the
  screens, `app-security` and `testing` on the result. `engineering/README.md` gives each area a level from 0 to 3:
  never call an area covered beyond its level, and raise a level only with a test that can fail.
- **When notes and the installed package disagree, the package wins.** `production/` and `engineering/`
  notes are dated; re-check with their scripts.
- **`brand-systems/` and `ui-ux-pro-max` are references**, consulted mid-task — they
  don't drive a workflow. Pull tokens/rules from them into whatever skill is driving.

## When no skill fits

If the task is genuinely off the map of what's here, say so and design directly rather
than forcing a mismatched skill. A few capabilities were intentionally left as upstream
pointers (Apple HIG, Three.js, Figma, D3 — see README "Worth installing
separately"); if one of those is needed, tell the user to install the upstream rather
than improvising a weak substitute.

## Do not

- Don't touch `_archive/` — it's filtered-out duplicates and stubs kept only for
  recovery. Never load a skill from there; the live copy is in a group directory.
- Don't invent design rules that contradict a loaded skill's constraints.
- Don't load a skill's summary and skip its reference docs/scripts when it points to them.

## Checks

Run `node scripts/check.mjs` before committing. It fails on a `SKILL.md` whose frontmatter
won't parse or whose `name` doesn't match its folder (for skills that set one), a broken
relative link in a SKILL.md, README or reference doc, a skill missing from `README.md`,
and a file listed in `scripts/copies.json` that differs from its source (the
`.claude/skills/unslop` copy). It also refuses a level 3 in `engineering/README.md` that links to no test.
GitHub runs it on every push, together with the tests in `engineering/`.

## Installed tools

- `unslop` is installed for Claude Code at `.claude/skills/unslop` (copied from
  `core-design/unslop` on 2026-12-07, after vendoring heydamir/unslop @ `8091f22`, without
  `evals/`). Re-copy it whenever `core-design/unslop` changes (`scripts/check.mjs` fails until you do). The `frontend-web-design`
  skill uses this copy; scripts are run from `core-design/unslop/scripts/` because they
  resolve repo-relative data paths.
