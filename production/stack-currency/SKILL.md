---
name: stack-currency
description: "Check what is true now before writing frontend code from memory. Use at the start of any build, scaffold, upgrade or config change (Next.js, React, Astro, Vite, Tailwind, TypeScript, Storybook, Playwright, shadcn, Node), and whenever you are about to state a version, a default, a browser-support claim or an API from training data. Ships a dated digest of what changed in 2025-2026 and two scripts that read the live npm registry and the web-features Baseline data."
---

# Stack currency: know what changed since you last knew

Your training data is a snapshot. The frontend stack moves faster than any snapshot: in
2026 alone Next.js renamed `middleware` to `proxy`, Vite swapped esbuild and Rollup for
Rolldown and Oxc, Astro replaced its compiler, TypeScript was rewritten in Go, and
Google stopped showing FAQ rich results. Code written from memory compiles against an
API that no longer exists, or misses the one that replaced it.

This skill is the habit that prevents that: **check, then write.**

## The loop

1. **Read the project's real versions.** `package.json` and the lockfile, not your memory.
   If there is no project yet, run `node scripts/versions.mjs` to see what is current.
2. **Read the version-matched docs that ship with the package.** Many frameworks now
   bundle docs for agents inside `node_modules`:
   - Next.js 16+: `node_modules/next/dist/docs/`. `npx @next/codemod@canary agents-md`
     writes an `AGENTS.md` block that points at them, and `next dev` keeps it current.
   - shadcn 4: `npx shadcn docs <component>` prints the docs for the installed version;
     `shadcn mcp` serves the registry to an agent.
   - Otherwise read the package's `README.md`, `CHANGELOG.md` and `.d.ts` files in
     `node_modules/<pkg>/`. Types are the ground truth for an API's shape.
3. **Check the digest** in [references/changes-2025-2026.md](references/changes-2025-2026.md)
   for the tool you are touching. It lists the breaking changes and new defaults most
   likely to trip code written from memory, each with its source.
4. **Check browser support with data, not recall.** `node scripts/baseline.mjs <feature>`
   reads the current `web-features` package (the data behind MDN and caniuse Baseline
   badges) and prints the Baseline status, the date and the first version in each
   browser. See `production/web-platform` for what to do with the answer.
5. **When the digest and the installed package disagree, the package wins.** The digest
   is dated; the package is what will run. Note the difference in your reply.

## Scripts

| Script | What it does |
|---|---|
| `node scripts/versions.mjs [pkg …]` | Latest version and publish date for each package from the npm registry. With no arguments, checks the core frontend list. Run inside a project and it also shows the installed range from `package.json` and flags majors you are behind. |
| `node scripts/baseline.mjs <query …>` | Baseline status of web features by id or keyword (`anchor`, `popover`, `view-transitions`). Downloads the latest `web-features` data once and caches it in the OS temp folder for a day. `--json` for machine output. |

Both need only Node 18+ and network access to `registry.npmjs.org`.

## Rules

- Never write a version number, a default value or "supported in all browsers" from
  memory. Look it up with the scripts, or say you could not verify it.
- Pin what you install. `npm i next@16` rather than `npm i next`, and say which major
  you chose and why.
- Before an upgrade across a major, run the framework's own codemod or upgrade CLI first
  (`npx next@latest upgrade`, `npx @astrojs/upgrade`, `npx storybook@latest upgrade`), then
  fix what it leaves.
- Treat blog posts and secondary sources as hints. Confirm with the package itself, the
  project's changelog or migration guide, or official docs.
- If you cannot reach the network, say so and fall back to the digest, naming its date.

## Related

- `production/project-scaffold`: choosing a framework and starting a project with these versions.
- `production/web-platform`: which modern CSS and HTML features you can use natively.
- `production/launch-checklist`: the whole pre-launch pass, in order.
