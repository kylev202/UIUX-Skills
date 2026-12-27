---
name: project-scaffold
description: "Turn a design or a single-file template into a real project: choose the framework (static HTML, Astro, Next.js, Vite + React, SvelteKit, Nuxt), create it with current commands and versions, and port the template's tokens, sections, scripts and photo slots into components. Use when someone asks where to start a website or app, which stack to use, how to move a template from templates/website-library into a framework, or how to set up Tailwind v4 and shadcn in a new project."
---

# Project scaffold: from template to project

The templates in this repo are single HTML files: good for design, wrong for a site that
grows pages, content and features. This skill picks the stack and moves the design across
without losing it.

**First:** run `node ../stack-currency/scripts/versions.mjs` so you scaffold today's
majors, and read the framework section of
[../stack-currency/references/changes-2025-2026.md](../stack-currency/references/changes-2025-2026.md).

## 1. Choose the stack

| The project is… | Use | Why |
|---|---|---|
| One page or a few, no CMS, handed to a client as files | **Static HTML** (the template as is) + a static host | Nothing to maintain. Add the head from `production/seo-metadata`. |
| A marketing site, portfolio, blog, docs or small shop front, mostly content | **Astro 7** | Ships zero JavaScript by default; interactive parts are islands; content collections; any UI framework inside. |
| A product with accounts, data, dashboards, server logic, or a large site with personalisation | **Next.js 16** (App Router) | Server Components, Server Actions, caching, image optimisation, the largest ecosystem and hosting support. |
| An app behind a login where SEO doesn't matter | **Vite 8 + React 19** with React Router 8 or TanStack Router | Simplest mental model, fastest dev server, static deploy. |
| The team already writes Svelte or Vue | **SvelteKit 3** or **Nuxt 4** | Same roles as Next.js; follow the team. |

When unsure between Astro and Next.js: if most pages are the same for every visitor, Astro.

## 2. Create it

```bash
# Astro 7 (Node ≥ 22.12)
npm create astro@latest my-site -- --template minimal
cd my-site && npx astro add tailwind sitemap        # Tailwind v4 via @tailwindcss/vite

# Next.js 16 (Node ≥ 20.9; prefer 24 or 26)
npx create-next-app@16 my-app --ts --tailwind --app --src-dir --biome --react-compiler --agents-md
#   --agents-md writes AGENTS.md pointing agents at the docs bundled in node_modules/next/dist/docs/
#   --eslint instead of --biome if the team uses ESLint; --cache-components to opt in to Cache Components

# Vite 8 + React (Node ≥ 20.19 or 22.12)
npm create vite@latest my-app -- --template react-compiler-ts   # or react-ts
cd my-app && npm i -D tailwindcss @tailwindcss/vite
```

Then, in every project:

- Add `.nvmrc` (or `"engines"`) with the Node major you chose: `24` or `26`.
- Components: `npx shadcn@latest init` works for Next.js, Vite, React Router, TanStack
  Start and Astro. Choose the base (Radix, Base UI or React Aria) and a preset; shadcn copies
  component source into your repo, so you own and restyle it.
- Commit the lockfile. Pin majors in `package.json`.

## 3. Port a website template

Work section by section. The design must survive the move unchanged: screenshot the
template at 390, 820 and 1440 px before you start and compare at the end.

1. **Fonts:** copy `fonts/` to `public/fonts/` and keep the `@font-face` rules, or use
   `next/font/local` (Next.js) for automatic fallback metrics.
2. **Tokens:** move the template's `:root` custom properties into a tokens file and generate
   CSS variables and a Tailwind `@theme` with `production/design-tokens`. For a quick port,
   paste the `:root` block into the global CSS and map it with `@theme inline`.
3. **Global CSS:** the template's base styles go into one global stylesheet. Component
   styles move with their component (Astro `<style>` is scoped automatically; in React use
   Tailwind utilities or CSS Modules).
4. **Sections → components:** one component per section (`Hero`, `Services`, `Booking`,
   `Footer`), with the sample content passed as props or loaded from a content file. Keep
   the template's markup, class names and order at first; refactor after it matches.
5. **Scripts → islands:** the template's inline `<script>` blocks drive tabs, carousels and
   booking widgets. In Astro, keep them as `<script>` in the component (bundled, runs once)
   or make a framework island with `client:visible`. In Next.js, move them into a
   `'use client'` component and replace DOM queries with state. Keep the server-rendered HTML
   the same so nothing shifts on hydration.
6. **Photo slots → images:** replace each labelled slot with `<Image>`/`<Picture>`
   (`astro:assets`) or `next/image`, with real `alt` text and the slot's aspect ratio as
   `width`/`height`. The hero image is the LCP element: eager and high priority
   (`production/web-performance`).
7. **Metadata:** title, description, canonical, Open Graph, icons and JSON-LD through the
   framework's metadata API (`production/seo-metadata`).
8. **Check:** compare screenshots, then run the `production/launch-checklist` scripts on the
   built output.

## Recommended layout (Next.js; Astro is similar with `src/pages`, `src/layouts`)

```text
src/
  app/                 routes, layouts, metadata files (opengraph-image, sitemap, robots)
  components/
    ui/                shadcn and other primitives you own
    sections/          page sections ported from the template
  content/             copy, products, posts as MDX/JSON (or a CMS)
  lib/                 data access, helpers, validation schemas (zod)
  styles/              globals.css, tokens.css, theme.css
public/                fonts, images, favicon set, manifest
tokens/                *.tokens.json (source of truth for design tokens)
```

## Rules

- Don't scaffold from memory: check versions, read the framework's bundled or official
  docs, and use its create command rather than hand-writing config.
- Server-render by default; add client JavaScript only where there is interaction.
- Secrets live in environment variables (`.env.local`, never committed); only variables
  prefixed for the client (`NEXT_PUBLIC_`, `PUBLIC_`, `VITE_`) reach the browser, and nothing
  secret should carry those prefixes.
- Keep the template's design rules from `core-design/unslop` and
  `templates/website-library/SKILL.md` (one font family, even grids) through the port.

## Related

- `templates/website-library`, the starting designs.
- `production/design-tokens`, `production/seo-metadata`, `production/web-performance`,
  `production/a11y-testing`, `production/launch-checklist`.
- `engineering/system-design` and `engineering/tested-backend` when the project has accounts, data or payments.
- `artifacts/artifacts-builder` when the deliverable is a claude.ai artifact, not a site.
