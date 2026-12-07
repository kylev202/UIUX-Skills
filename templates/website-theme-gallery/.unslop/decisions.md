# Decisions: Website Theme Gallery

Creative director: main Claude Code thread (Opus 5.5), running `core-design/unslop/SKILL.md`
(installed copy at `.claude/skills/unslop`, commit c2243d8; the repo copy is identical and is the
one scripts run from, because `roll.mjs` and the rubric resolve repo-relative data paths).

## Step 0: Intake (2026-11-16)

- **Mode:** new build.
- **Size:** L. A multi-page static site (the gallery shell) plus a large catalog of standalone
  website templates. All nine roles run for the gallery shell; the templates run a scaled studio
  per template (brief + direction from the catalog, build, critic, fix loop).
- **What ships:**
  1. Research (`research/`): Claude models and harness setup for web design work; typography and
     font pairing; color and palette trends; 2026 web design trends; UI component and
     inspiration survey; per-vertical website playbooks.
  2. Template catalog (`site/t/<id>/`): business templates (16 verticals x 3 options) and style
     templates (design principles / aesthetics), each a standalone page with `template.json`
     metadata and a build prompt.
  3. Gallery shell (`site/`): browse by business type or style, compare options, preview at
     390/820/1440, copy a ready-to-run build prompt.
  4. Skill (`SKILL.md`): turns "use template <id>" into a build in Claude Code.
  5. Deploy: `site/` published to the `gh-pages` branch of kylev202/UIUX-Skills (public repo).
- **Memory check:** `log.mjs recent` shows one project (Volterra Kairos: Instrument Serif /
  Archivo, charcoal + ember #e2733f, coachbuilder elevation drawing). Off limits by default for
  the gallery shell. `log.mjs lessons`: hero overflow, mobile grid overflow, unlayered CSS
  outranking utilities, SVG label sizes on mobile. These go into every builder brief.

## Hierarchy (user asked for a hierarchical agent architecture with critique/improve loops)

```
Creative director (main thread): gates, contract, catalog sign-off, final critic pass, deploy
├── Research division (parallel): R1 models+harness, R2 typography, R3 color, R4 trends,
│                                 R5 components+inspiration, R6 vertical playbooks
├── Asset librarians (parallel): verified photo pools per vertical (viewed, not guessed)
├── Gallery studio (unslop roles): ux-strategist, copywriter, art-director, typographer,
│                                  colorist, layout-designer, frontend-engineer, motion-designer,
│                                  design-critic (evaluator, never edits)
└── Template production: catalog art-director, then division leads, each running
                         builders (one template each) and a separate critic per vertical,
                         with fix loops until the rubric stop criteria pass
```

## Assumptions (stated, not asked; none blocks design)

- Stack: static HTML/CSS/vanilla JS, no build step, so GitHub Pages serves it as-is.
- Templates use fictional but realistic businesses (no real brands impersonated), sample numbers
  labeled as samples, photos from Pexels/Unsplash (free licenses, verified by viewing), fonts from
  Google Fonts or Fontshare (free for commercial use).
- "It will start building" = each template page offers a copyable build prompt, and the
  repo gets a skill that loads a template by id and runs the build through unslop.
- Deploy target: https://kylev202.github.io/UIUX-Skills/ via a `gh-pages` branch (the token has
  `repo` scope but no `workflow` scope, so no Actions workflow).

## Scaling the studio to ~66 templates

Running nine agents per template would mean ~600 agent runs, so each template keeps the
structural protections that matter most and drops the rest:
- Divergence: one catalog art-director plans every template's direction with `roll.mjs` seeds,
  checking type, palette, aesthetic and layout repeats across the whole catalog.
- Brief and contract per template: the division lead writes `brief.md` and `direction.md` from the
  catalog entry and the vertical playbook, seeing all three options of a vertical at once.
- Build: one builder per template plays engineer, copywriter, typographer, colorist and layout
  designer in solo mode inside a fixed direction (unslop allows solo roles).
- Evaluation stays separate: a critic who did not build reviews the three options of a vertical
  together from screenshots, scores each on the 12-dimension rubric, and routes fixes. At least
  one fix loop, at most three, then escalate.
- Contract + `scripts/validate.mjs` enforce the mechanical floor (files, tokens, layers, raw
  values, disclosure, verified photos) so critics spend their attention on design.
- Nested agents were probed and work (a subagent can spawn and message its own subagents).

## Model plan (user's choice after the first usage-limit stop: "Mixed models, full set")
- Opus 5.5: creative director, research (already running), catalog art-director, every critic,
  the whole gallery-shell studio.
- Sonnet 5.5: template builders and division leads.
- Haiku 5.5: photo librarians (done: 19 pools, ~307 photos, each previewed).
- Work pauses at usage limits and resumes from files: catalog.json, per-template `.unslop/templates/<id>/`
  and `production.md` (status board) are the source of truth, not agent memory.

## Gate 1 (gallery shell): pass
brief.md has a specific scene (owner at 1440 beside Claude Code, under five minutes), one job
(business type to copied build prompt), picturable voice words (museum wall label, paint-chip rack,
reference librarian), a named reference (McMaster-Carr catalog), and a content inventory with
MISSING and SAMPLE marked. Director's calls on its open questions: keep the name "Website Theme
Gallery" (items are still called templates); license shown as "not yet chosen" until the user picks
one; field persistence in localStorage with a Clear control; no dark theme in v1; the build prompt
carries the template URL so it works without the skill. Skill name `website-theme-gallery`,
installed by copying the folder into `~/.claude/skills/`.

## Log
- Fast-forwarded local `main` to origin (14 commits behind, clean tree); working branch
  `feat/website-template-gallery`.
- Installed Playwright 1.65.1 + Chromium + sharp in the session scratchpad (not in OneDrive);
  scripts run with `NODE_PATH=<scratchpad>/tools/node_modules`.
- Wrote `template-contract.md` and `scripts/validate.mjs` (tested against a broken fixture),
  `scripts/thumbs.mjs`. Template tokens use the shared brand-system schema names, so any brand
  in `design-systems/brand-systems/` can be pasted over a template.
