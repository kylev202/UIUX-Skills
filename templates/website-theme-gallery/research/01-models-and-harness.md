# R1: Claude models and the Claude Code harness for one website project

Researcher: R1 (Opus 5.5) · Date: 2026-11-16 · Reader: the studio's creative director
Scope: which Claude models do web design and frontend coding best, and how to set up Claude Code
and the unslop loop for one website project.

Status tags: **[V]** checked this session against a primary source · **[S]** secondary source only ·
**[U]** unverified, inferred or estimated.
Source rule: the bundled `claude-api` skill (SKILL.md, `shared/models.md`, `shared/model-migration.md`)
is authoritative for model facts. Web sources never override it.

---

## 0. Summary

1. No benchmark measures web-design taste inside Claude Code. The closest independent signal is
   Design Arena human-preference Elo (updated 2026-11-16): **Opus 5.5 is first on Overall Agentic
   (1445)**, **Fable 5.2 is first on Website / General Purpose (1383)**, and Sonnet 5.5 ties Opus 5.5
   on that website board (1328 vs 1322). [V]
2. Default staffing: **Opus 5.5** for every role that sets or judges direction (director, strategist,
   art director, copywriter, critic) and for the first build; **Sonnet 5.5** for the bounded system
   specs, motion and fix rounds; **Haiku 5.5** for chores. **Fable 5.2 is the escalation model**:
   Anthropic says to start with Opus 5.5 and move up only when Opus at higher effort still falls short. [V]
3. Claude Code runs Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5 at `medium` effort by default. [V]
   Your user settings override this (Opus 5.5 at `xhigh`, Sonnet 5.5 at `low`), so set `effort`
   explicitly in every agent file.
4. Every recent Claude generation has a documented default look. What works, per Anthropic: give a
   concrete spec, or make the model pick between distinct directions before building, and name the
   specific patterns to avoid. unslop already does the first two; §4.3 adds the per-model ban list.
5. Harness: launch Claude Code in the project folder with `--add-dir ../..`, install the nine agents
   with explicit `model` and `effort`, wire both unslop hooks with quoted paths, install Playwright
   for `shoot.mjs`, keep agent teams off.
6. Modelled cost at API list prices: one page about **$20-40**, six pages about **$45-100**. [U]
   On a Pro/Max subscription these are usage-limit units, not dollars.

---

## 1. Model profiles

### 1.1 Specs, prices and effort [V]

| | Fable 5.2 | Opus 5.5 | Sonnet 5.5 | Haiku 5.5 |
|---|---|---|---|---|
| API ID / Claude Code alias | `claude-fable-5-2` / `fable` | `claude-opus-5-5` / `opus` (default model) | `claude-sonnet-5-5` / `sonnet` | `claude-haiku-5-5` / `haiku` |
| Released | 2026-11-09 | 2026-09-22 | 2026-09-28 | 2026-10-07 |
| Input / output per MTok | $8 / $40 | $4 / $20 | $2 / $10 | $0.10 / $0.50 with prompt ≤100K tokens; $0.50 / $2.50 above |
| Cache read per MTok | $0.20 | $0.20 | $0.10 | 0.1x input |
| 5-min cache write per MTok | $10 | $5 | $2.50 | 1.25x input |
| Fast mode | $16 / $80, up to 2.5x output speed | $8 / $40, up to 2.5x | not listed | not listed |
| Context / max output | 1M / 128K | 1M / 128K | 1M / 128K | 1M / 128K |
| Thinking | always on | always on; effort is the only control | adaptive by default | adaptive by default |
| Default effort, API | `high` | `medium` | `high` (levels recalibrated) | `medium` |
| Default effort, Claude Code | `medium` | `medium` | `medium` | `medium` |
| Effort levels | low, medium, high, xhigh, max | same | same | same |
| Speed notes | output up to 30% faster than Fable 5.1 | Vals TB2.1: 6m23s per task | 30%+ faster than Sonnet 5; Vals TB2.1: 7m46s per task | "fastest small model"; slower than Opus in fast mode |
| Other | 30-day data retention required (ZDR orgs get a 400 on the API) | separate rate-limit pool | per-task cost lower than Sonnet 5 | no server-side refusal fallback |

### 1.2 Evidence on web design and frontend coding

| Signal | Fable 5.2 | Opus 5.5 | Sonnet 5.5 | Haiku 5.5 | Status |
|---|---|---|---|---|---|
| Design Arena, Overall Agentic Elo (human pairwise, Bradley-Terry, 2026-11-16) | 1370 (#3, 1,742 battles) | **1445 (#1, run at high, 2,567 battles)** | 1291 (#10, 3,037 battles) | not in top 15 | [V] |
| Design Arena, Website / General Purpose Elo | **1383 (#1)** | 1322 (#14) | 1328 (#13) | 1263 (#46) | [V], battle counts not shown |
| Design Arena, Website (Frontend, agentic) | board exists | | | | [U], ranks not readable |
| arena.ai (LMArena) WebDev | 1832, tagged AutoEval, no human votes | about 1810-1818, top human-voted entry (4,009 votes) | not found | not found | [S], arena.ai returned 403 |
| Vals.ai Terminal-Bench 2.1 (independent, Terminus 2 harness, archived 2026-10-01) | not run | **87.64%, $0.50 per task** | 83.15%, $0.63 per task | not run | [V] |
| Terminal-Bench 4.0 (vendor) | not reported | 66.4% (xhigh) | 70.6% | 39.2% | [V] vendor; Artificial Analysis rerun of Opus 5.5: 59.6% [S] |
| CursorBench 4.0 (vendor) | not reported | 57.8% (max); 52.5% (medium) | 55.5% | not reported | [V] vendor |
| FrontierCode (vendor; versions differ) | v2.0: 49.1% (xhigh), 45.3% (high) | v2.0: 45.5%; v1.1: 54.4% (max), 54.6% (medium) | v1.1: 46.2% (max), 52.1% (xhigh) | v1.1: 46.4% | [V] vendor |
| Chartography, no tools (vendor; proxy for reading screenshots) | 73.4%; 66.4% at medium | 64.4% | 61.6% | 46.4% | [V] vendor |
| Vendor statements about design | Unity: "higher-quality 3D scenes... rebuilding an experience from a visual reference"; nothing on web design | unnamed tester's game build "scored higher than any other model on the strength of its graphics and polish" | "has a sharp eye for design"; testers noted its "knack for design" and UI polish; Base44: 118 app builds "level with Opus 5" | "Sonnet 5.5 and Opus 5.5 remain better choices for complex agentic coding" | [V] vendor |
| Developer write-ups (single subjective runs) | none found | Lindy: better landing page, 52 min | Lindy: 28 min at about half the cost; AI Fire and Wiegold: Opus ahead on finish (animation, accessibility, polish) | none | [U], search snippets only; pages not readable at time of writing |
| SWE-bench Verified | saturated; Vals.ai archived it (Opus 5 at 97.0%, Sep 2026); no entries for these four models | | | | [V] |

How to read it:
- **Agentic building, the closest match to Claude Code work:** Opus 5.5 leads (75 Elo over Fable 5.2 and
  154 over Sonnet 5.5 on Overall Agentic) and is first on independent Terminal-Bench 2.1 at the lowest
  cost per task of any Claude model there. [V]
- **One-shot website generation:** Fable 5.2 leads; Sonnet 5.5 and Opus 5.5 are level. [V]
- **Sonnet 5.5 vs Opus 5.5 on coding:** sources disagree (vendor Terminal-Bench 4.0 favors Sonnet;
  independent TB2.1 and the agentic design board favor Opus). Judge cost per finished task, not per
  token: on TB2.1 Opus 5.5 was cheaper per task than Sonnet 5.5.
- An "Opus 5.5 SWE-bench Pro 89.9%" figure circulates on blogs but is absent from Anthropic's launch
  page. Treat it as unreliable. [U]

### 1.3 Profiles

#### Fable 5.2: escalation tier
- **Strengths:** first on the Design Arena website board; best screenshot and chart reading without
  tools; FrontierSWE v2 69.9% vs Opus 5.5 62.3% (vendor). Anthropic says it works as an advisor or
  orchestrator for smaller models. [V]
- **Default look:** none documented. [U] Documented behaviors that matter here: prompts and skills
  written for earlier models are often too prescriptive and reduce output quality (Fable 5.1 note); at
  xhigh/max it started subagents to review its own work; it stops long tasks early more often at
  low/medium; lines asking it to think less do nothing at medium and above; it follows cautions that
  pile up in memory and notes too closely. [V]
- **Effort:** Claude Code default `medium`, API default `high`. Anthropic: medium for interactive coding,
  high for hard coding and long unattended runs, xhigh only where a gain is measured. Vendor charts: at
  high it roughly matches Opus 5.5's best FrontierCode score at about half the cost per task. [V vendor]
- **Use for:** re-running the art director after a concept-level failure, and a second-opinion final
  critique on size L brand work.

#### Opus 5.5: default tier
- **Strengths:** first on Design Arena Overall Agentic; Anthropic's "strongest daily driver"; reads
  charts and screenshots more accurately than Opus 5 at every effort level; at `medium` it matched or
  beat Opus 5 at `high` on multistep repository work with about half the tokens; plainer reports. [V]
- **Default look:** "falls back on a few default styles, and a general instruction such as 'avoid a
  generic AI look' mostly swaps one default for another. It responds well to instructions that name
  specific patterns to avoid." Anthropic's example list: cream or off-white background, italic accent
  words in headlines, numbered "01/02/03" section labels, monospace labels, pill-shaped buttons. [V]
  The overlap with the Opus 4.7 house style (cream, serif display, italic accents) suggests the same
  lineage. [U]
- **Effort:** default `medium`. At a given level it thinks more per turn than Opus 5, most at
  xhigh/max. Lower effort before prompting it to think less; keep xhigh/max for measured gains. [V]
- **Carry-overs to watch from Opus 5:** over-verification when told to verify, scope expansion, and
  ready delegation. Anthropic says to re-test Opus 5 instructions rather than copy them. [V]
- **Use for:** director, ux-strategist, art-director, copywriter, design-critic, first build.

#### Sonnet 5.5: production tier
- **Strengths:** vendor "sharp eye for design"; level with Opus 5.5 on the website board; 30%+ faster
  than Sonnet 5; batches tool calls; a Creator quote: "When Claude Opus 5.5 sets the architecture and
  general framework for a game, I would feel confident in letting Sonnet 5.5 implement it." [V vendor]
- **Default look:** not documented for 5.5. [U] Sonnet 5 "may settle into a consistent default visual
  style", and generic negations move it to another fixed palette. Treat 5.5 the same until shown
  otherwise. [V for Sonnet 5]
- **Effort:** API default `high`, recalibrated. Anthropic's starting points: `medium` for agentic coding
  and multistep tool use, `low` for content generation. At `low` it sometimes reports code as done
  without a real check. From `medium` up it thinks before almost every reply. [V]
- **Watch:** at max effort it ran Claude Code's review skill across many subagents, causing timeouts and
  out-of-scope edits (vendor note); task-budget countdowns after tool results can read to it as prompt
  injection. [V]
- **Use for:** typographer, colorist, layout-designer, motion-designer, fix rounds, research helpers,
  per-template builds at scale.

#### Haiku 5.5: chore tier
- **Strengths:** first Haiku with effort control; Anthropic positions it as a subagent next to Opus or
  Sonnet (Cognition: Haiku sidekick with an Opus 5.5 lead scored 66.2 on FrontierCode). [V vendor]
- **Design:** #46 on the website board; weakest vision of the four; "not for complex agentic coding".
  Give it no design decisions. [V]
- **Effort:** default `medium`. At `low` in long agent prompts it skips searches, stops early or skips
  checks; at `xhigh` it sometimes ends a turn with no visible text. [V]
- **Cost trap:** the $0.10/$0.50 rate holds only while the prompt is ≤100K tokens; above that it is 5x.
  Keep helper tasks narrow. [V]
- **Use for:** Explore override, asset search and download with license notes, file inventories.

### 1.4 Lineage notes (older models, design behavior where documented) [V]

| Model | Price per MTok | Documented design and agentic behavior | Use now? |
|---|---|---|---|
| Opus 5 | $5 / $25 | Strong at "UI and frontend visual replication"; best when given tools to crop and visually verify its own work; verifies unprompted (Anthropic: delete verification scaffolding); expands scope; delegates readily (cap it); longer files. Website board 1304. | No: Opus 5.5 costs less and scores higher |
| Opus 4.8 | $5 / $25 | Narrates and asks more; under-uses subagents, memory and tools unless told when; start at high. Website board 1231. Fast mode ends 2026-11-30. | No |
| Opus 4.7 | $5 / $25 | Source of the documented house style: warm cream/off-white (about `#F4F1EA`), serif display (Georgia, Fraunces, Playfair), italic word accents, terracotta/amber accent. Persistent: "don't use cream" moves it to another fixed palette. Fixes: exact hex, typefaces and layout, or propose 4 directions (bg hex / accent hex / typeface + rationale) and build one. Claude Code still defaults it to xhigh. | No |
| Sonnet 5 | $2 / $10 | Consistent default visual style on open briefs; same two fixes; literal instruction following. Website board 1250. | No |

---

## 2. Role, model and effort for the unslop studio

### 2.1 Matrix

| Role | Model | Effort | Why | Move up when | Move down when |
|---|---|---|---|---|---|
| Creative director (main thread) | Opus 5.5 | high | Owns gates, contract and dispatch; #1 Overall Agentic; Anthropic runs long-horizon work at high (Opus 4.8/5 notes). High over xhigh is a judgment call: no measured design gain at xhigh. | Fable 5.2 high for an L-size brand launch, budget allowing | medium for size S |
| ux-strategist | Opus 5.5 | medium | Brief errors cascade through every later gate | | Sonnet 5.5 medium when a client brief already exists |
| art-director | Opus 5.5 | high | Directions and the "will not" list are where default looks enter. Benefit of high effort here is unmeasured. [U] | Fable 5.2 high when the critic escalates at concept level, or D1 < 3 after two loops | |
| copywriter | Opus 5.5 | medium | D6 and AI-writing tells; output is short, so the price gap is small | | Sonnet 5.5 medium for the fit-to-layout pass |
| typographer | Sonnet 5.5 | medium | Bounded by the contract; runs in parallel; website board tie with Opus | Opus 5.5 medium if D3 < 3 twice | |
| colorist | Sonnet 5.5 | medium | Bounded; contrast is proven by `contrast.mjs`, not judged | Opus 5.5 medium if D4 < 3 twice | |
| layout-designer | Sonnet 5.5 | high | "Layout is where templates show" (D2, D5); high is the hedge | Opus 5.5 medium if D2 or D5 < 3 twice | medium |
| frontend-engineer, first build | Opus 5.5 | medium | +154 Elo over Sonnet 5.5 on agentic building; TB2.1 87.6% at $0.50 vs 83.2% at $0.63; medium matched Opus 5 at high in fewer steps | high for heavy JS state (gallery filters, compare view) | Sonnet 5.5 medium for per-template builds at scale |
| frontend-engineer, fix rounds | Sonnet 5.5 | medium | Scoped edits from concrete findings; faster | Opus 5.5 when a finding survives a round | never low (skips real checks) |
| motion-designer | Sonnet 5.5 | medium | Bounded by the contract's motion stance and purposes | | skip the role when the stance is "none" |
| design-critic | Opus 5.5 | high | Fresh-context verifier subagents beat self-critique (Fable 5.1 note); accurate screenshot reading; its scores gate shipping | add a Fable 5.2 medium second opinion on the final ship critique (Chartography 66.4% at medium vs Opus 64.4% at max) | never below high |
| research helpers | Sonnet 5.5 | medium | Search, synthesis, report writing; Anthropic's research system used a stronger lead with Sonnet workers | Opus 5.5 for decision memos | Haiku 5.5 medium for pure fetch and extract |
| asset librarian | Haiku 5.5 | medium | Search, download, resize, license notes; the art director approves the contact sheet | Sonnet 5.5 low if it must judge fit to the direction | low only for single lookups |
| Explore (override the built-in) | Haiku 5.5 | low | For subscription and Console accounts the built-in Explore runs on the model the `opus` alias resolves to [V] | | |

Do not create separate runner subagents for `shoot.mjs`, `lint.mjs` or `log.mjs`: the engineer and
critic run them directly, and delegating a few tool calls costs more than it saves (Opus 5 and
Fable 5.2 delegation notes). [V]

### 2.2 Why not one model everywhere
- **Opus 5.5 everywhere** is a valid, simpler choice. It adds roughly 20-30% to a one-page project,
  because the director, first build and critic already dominate spend. [U]
- **Sonnet in the system phase and fix rounds** buys speed and cheaper iterations; the risk is bounded
  by the contract and by an Opus critic.
- **Fable 5.2 everywhere** roughly doubles cost on mixed evidence: first on the website board, third on
  the agentic board.

### 2.3 Token and cost estimate [U: modelled from the assumptions below, not measured]

Assumptions: a specialist run grows to 60-90K context over 15-30 tool turns and writes 10-25K output
(thinking included); the first build grows to about 150K over 60-100 turns and writes 60-120K; a
critic run holds about 80K (three screenshots at up to 4,784 tokens each, rubric, atlas, code) over
about 25 turns. Cached prefix reads are over 85% of tokens but cost 0.05x on Opus and Sonnet 5.5.
List API prices from §1.1.

| Unit | Opus 5.5 | Sonnet 5.5 |
|---|---|---|
| One specialist run | $0.8-1.3 | $0.4-0.7 |
| First build run | $3-6 | $1.5-3 |
| One critic round (single page) | $1-1.5 | not recommended |
| Director over a size M project | $5-15 | |

| Project | Tokens processed | Output tokens | Recommended matrix | Opus 5.5 only | Fable 5.2 escalations |
|---|---|---|---|---|---|
| One page, size M, 2 fix loops (3 critiques) | 20-45M | 0.4-0.8M | **$20-40** | $25-50 | +$5-10 per escalation set |
| Six pages, size L, system built once, 2-3 fix loops | 70-150M | 1.2-2.5M | **$45-100** | $55-125 | +$10-20 |
| Same six pages with agent teams on | | | about 1.5-3x | | |

The agent-teams multiplier is a guess: the docs say teams use "significantly more tokens" and cost
scales linearly with teammates. Replace every number here with the first project's measured usage.
This research run itself hit a 5-hour subscription limit once, so plan size L work across usage
windows; the `.unslop/` files plus `decisions.md` are the resume state.

---

## 3. Harness for one website project in Claude Code

### 3.1 Launch

```bash
cd "templates/website-theme-gallery"
claude --add-dir ../..
```

- **Launch in the project folder.** Both unslop hooks activate only when the hook input's `cwd`
  contains `.unslop/` (`post-edit-lint.mjs` and `stop-gate.mjs` both test `join(cwd, '.unslop')`). A
  session started at the repo root leaves them inactive, including for subagent edits. [V, from the scripts]
- **`--add-dir ../..`** makes `core-design/unslop` readable and, per the skills docs, loads skills from
  the added directory's `.claude/skills/` (the repo's installed `unslop` copy). Confirm `unslop` is in
  the skill list after launch. [V docs; loading in this layout U]
- Whether the repo-root `CLAUDE.md` loads for a session started in a subfolder: [U], check with `/memory`.
- Call scripts by relative path (`../../core-design/unslop/scripts/...`): no spaces, so no quoting, and
  the permission rules below match.

### 3.2 `.claude/settings.json` in the project folder

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "opus",
  "modelSettings": {
    "claude-opus-5-5": { "effortLevel": "high" }
  },
  "permissions": {
    "defaultMode": "acceptEdits",
    "additionalDirectories": ["../.."],
    "allow": [
      "Bash(node ../../core-design/unslop/scripts/roll.mjs *)",
      "Bash(node ../../core-design/unslop/scripts/log.mjs *)",
      "Bash(node ../../core-design/unslop/scripts/contrast.mjs *)",
      "Bash(node ../../core-design/unslop/scripts/lint.mjs *)",
      "Bash(node ../../core-design/unslop/scripts/shoot.mjs *)",
      "Bash(git status *)",
      "Bash(git diff *)",
      "WebFetch(domain:fonts.google.com)",
      "WebFetch(domain:api.fontshare.com)",
      "WebFetch(domain:www.pexels.com)",
      "WebFetch(domain:images.pexels.com)",
      "WebFetch(domain:unsplash.com)",
      "WebFetch(domain:images.unsplash.com)"
    ],
    "ask": ["Bash(git commit *)", "Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{
          "type": "command",
          "timeout": 30,
          "command": "node \"${CLAUDE_PROJECT_DIR}/../../core-design/unslop/scripts/hooks/post-edit-lint.mjs\""
        }]
      }
    ],
    "Stop": [
      {
        "hooks": [{
          "type": "command",
          "timeout": 30,
          "command": "node \"${CLAUDE_PROJECT_DIR}/../../core-design/unslop/scripts/hooks/stop-gate.mjs\""
        }]
      }
    ]
  }
}
```

Notes:
- `modelSettings` here should override your user-level `xhigh` for Opus 5.5 by normal file precedence
  (project over user); confirm with `/effort`. [V docs for precedence; per-key resolution U]
- `defaultMode: acceptEdits` is allowed in project settings; `auto` and `bypassPermissions` are ignored
  there. Project `allow` rules apply after you trust the folder. [V]
- The hook commands must keep the escaped quotes: the repo path contains spaces ("Claude Skills",
  "UIUX Skills"). `${CLAUDE_PROJECT_DIR}` is the folder the session started in. [V]
- Exit code 2 on PostToolUse shows the lint output to Claude after the edit; on Stop it blocks the stop.
  `stop-gate.mjs` honors `stop_hook_active`, and Claude Code caps stop-hook continuations at eight in a
  row. [V]
- Relative `additionalDirectories` paths: [U]; use an absolute path if Claude Code rejects it.
- Do not set `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`: it overrides every agent's `model` field. [V]

### 3.3 Subagent files

Install the roles into the project, after asking the user (the script writes Claude Code config):

```bash
bash ../../core-design/unslop/scripts/install-agents.sh     # writes ./.claude/agents/unslop-*.md
```

The installed files say `model: inherit` and set no `effort`, so every role would run on the
director's model. [V] Edit each file's frontmatter per §2.1. Supported fields include `name`,
`description`, `tools`, `disallowedTools`, `model` (`opus`, `sonnet`, `haiku`, `fable`, full ID or
`inherit`), `effort`, `memory` (`user`, `project`, `local`), `skills`, `isolation: worktree`,
`maxTurns`, `autoCompactWindow`, `hooks`, `background`, `color`. [V]

```yaml
---
name: unslop-art-director
description: (keep the installed description)
tools: Read, Grep, Glob, Write, Edit, Bash, WebSearch, WebFetch
model: opus
effort: high
color: purple
memory: user
---
```

```yaml
---
name: unslop-frontend-engineer
description: (keep the installed description)
tools: Read, Grep, Glob, Write, Edit, Bash
model: opus
effort: medium
color: green
memory: project
---
```

```yaml
---
name: unslop-design-critic
description: (keep the installed description)
tools: Read, Grep, Glob, Write, Bash
model: opus
effort: high
color: red
memory: user
---
```

```yaml
---
name: unslop-typographer        # same pattern for colorist (medium), layout-designer (high), motion-designer (medium)
description: (keep the installed description)
tools: Read, Grep, Glob, Write, Edit, Bash, WebSearch, WebFetch
model: sonnet
effort: medium
color: orange
---
```

```yaml
---
name: asset-librarian
description: Finds, downloads and records licensed photos (Pexels, Unsplash) for one vertical, views each image, and writes a contact sheet with source URL and license to .unslop/assets.md. Use when a builder needs real imagery. Never chooses the direction.
tools: Read, Write, Bash, WebSearch, WebFetch
model: haiku
effort: medium
autoCompactWindow: 100000   # keeps prompts near the ≤100K Haiku rate card (approximate)
---
```

```yaml
---
name: Explore                  # a project agent with this name overrides the built-in
description: Fast read-only file discovery and codebase search.
tools: Read, Grep, Glob
model: haiku
effort: low
---
```

- **Per-call override:** the director can pass `model` per invocation (an alias); it outranks the file.
  Use it to send fix rounds to `unslop-frontend-engineer` on `sonnet` without a second agent file. [V]
- **Body lines to add, by model:**
  - Sonnet and Haiku builders: "Before reporting done, run lint.mjs on what you changed and shoot.mjs,
    then open the shots. A syntax check, or a check that failed to start, does not count." (Anthropic's
    verification paragraph for these models at low/medium effort.) [V]
  - Opus and Fable roles: no extra "double-check" lines (Opus 5 over-verified when told to). [V]
  - All specialists: "Do not spawn subagents unless your role file names the chore."
  - Roles with `memory`: "Read MEMORY.md before starting. After finishing, add at most one lesson with
    its reason. Delete notes that proved wrong." Opus 4.8 under-used memory unless told when; Fable 5.2
    follows stale cautions too closely. [V]
- Nesting: subagents can spawn subagents up to three levels deep and 20 run at once by default; the
  studio uses one level on purpose. [V]

### 3.4 Skills to load

| Skill | When | How |
|---|---|---|
| `core-design/unslop` (installed copy in repo `.claude/skills/unslop`) | always; it drives the process | loads via `--add-dir ../..`; the repo CLAUDE.md routes taste work to it and allows one taste skill at a time |
| `motion/emil-design-eng`, then `motion/gsap-core` (+ `gsap-scrolltrigger` only if the contract asks for scroll motion), `motion/review-animations` | only when the contract's motion stance is not "none" | preload into the motion designer with `skills:` (full content injected at startup) |
| `core-design/web-design-guidelines` | optional external audit after unslop ships | repo CLAUDE.md "build, then review" pairing |
| `browser-testing-with-devtools` (your global skill) | debugging console errors, layout, performance | needs the Chrome DevTools MCP server (§3.5) |
| Not with unslop: `frontend-design`, `impeccable`, `critique` | | overlapping taste skills contradict each other |

Agent-team teammates ignore a definition's `skills:` field; they load project and user skills. [V]

### 3.5 Screenshot tooling

| Tool | Use for | Setup |
|---|---|---|
| `shoot.mjs` (Playwright; 390, 820, 1440 wide; overflow report) | the canonical evidence for every critique: files on disk the critic must open | **Playwright is not installed:** `require('playwright')` does not resolve from the repo. [V] `shoot.mjs` resolves it from its own folder, so install at the repo root: `npm i -D playwright` then `npx playwright install chromium`, and add `node_modules/` to `.gitignore` (not ignored today). [V] |
| Chrome DevTools MCP | console errors, computed styles, performance traces during fixes | `claude mcp add chrome-devtools -- npx chrome-devtools-mcp@latest` [U, not re-checked] |
| Playwright MCP | interactive flows (filters, compare view, copy-prompt button) and state screenshots | `claude mcp add playwright -- npx @playwright/mcp@latest` [U, not re-checked] |

- Anthropic found agents marked features done without end-to-end checks until told to use browser
  automation (long-running harness post). Gate 4 already makes the engineer shoot its own work; keep it. [V]
- **Image size limit:** current models accept up to 2,576 px on the long edge (up to about 4,784 tokens
  per image). [V] A 1440×7000 full-page capture can only arrive at about 530×2576, so body text shrinks
  to roughly a third. [U, derived] Have the critic crop regions or also capture first-viewport images
  before scoring type, contrast and craft. Anthropic's Opus 5.5 note: for dense visuals, higher
  resolution plus crop and zoom tools still add accuracy. [V]

### 3.6 Memory

| Layer | Where | Use |
|---|---|---|
| Studio files | `.unslop/` (brief, direction, decisions, critiques, shots) | the contract between roles and the resume state |
| `log.mjs` | `~/.claude/unslop/history.jsonl` | `recent` and `lessons` at intake, `check` before committing a direction, `add` at ship |
| Agent memory, `memory: user` | `~/.claude/agent-memory/unslop-<role>/MEMORY.md` (first 200 lines or 25KB loaded) | art director and critic: user taste, rejected directions and why |
| Agent memory, `memory: project` | `.claude/agent-memory/unslop-frontend-engineer/` | stack lessons across this project's many template builds |
| Auto memory | `~/.claude/projects/<project>/memory/`, shared across worktrees | leave on (`autoMemoryEnabled`) |

Prune notes whose reason no longer holds and keep one lesson per note with its reason (Fable 5.1 and
5.2 guidance). [V]

### 3.7 Worktrees for parallel variants

- **Use them** to render two or three directions as competing hero prototypes that would edit the same
  files, and for risky refactors of the gallery shell.
- **Skip them** for per-template builds: each template owns `site/t/<id>/`, so plain parallel subagents
  in one checkout do not collide.
- Start one with `claude --worktree direction-b` (creates `.claude/worktrees/direction-b/` on branch
  `worktree-direction-b`) or give an agent `isolation: worktree`. [V]
- **Blockers in this repo:**
  1. The project folder is untracked on `feat/website-template-gallery`. Worktrees check out tracked
     files only, and subagent worktrees branch from the default branch unless `worktree.baseRef` is
     `"head"`. Commit the scaffold first (with the user's OK), then set `{"worktree": {"baseRef": "head"}}`. [V]
  2. Add `.claude/worktrees/` to `.gitignore` (docs tip; no entry today). [V]
  3. `node_modules` (Playwright) is absent in a fresh worktree: reinstall there, or use
     `worktree.symlinkDirectories` (schema not read). [U]
  4. `${CLAUDE_PROJECT_DIR}` stays at the session root when Claude enters a worktree, while the hook's
     `cwd` follows Claude. The unslop hooks read `cwd`, so they follow, provided `.unslop/` is tracked. [V]

### 3.8 Agent teams

- **Default off.** Studio phases run in sequence with file handoffs; the docs say teams add coordination
  overhead, use "significantly more tokens", run only in interactive sessions, cannot nest, and ignore
  `skills:`. Enabling them also turns subagents that Claude names into teammates. [V]
- **Worth it once, on size L:** a direction review in which the art director, design critic and UX
  strategist argue whether the three directions are distinct enough (the docs' strongest cases are
  "research and review" and competing hypotheses). Use three teammates, then set the flag back to `0`.
  Enable with `"env": {"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"}`. [V]

### 3.9 Other features

| Feature | Verdict |
|---|---|
| `/goal` | A built-in prompt-based Stop hook. Do not stack it with `stop-gate.mjs`; the file check is deterministic, so keep that. [V] |
| `/loop` | Session-scoped polling (1-minute minimum, 7-day expiry). Use it to watch a long template batch or the gh-pages deploy, not to drive critique loops. [V] |
| Fast mode (`/fast`) | Opus 5.5 at $8/$40 for up to 2.5x output speed. Worth it only when you are waiting on an interactive fix session. [V] |
| `switchModelsOnFlag: true` (your setting) | A flagged Opus 5.5 request switches to Opus 5 (biology) or Opus 4.8 (cyber). Irrelevant to design work, but it explains an unexpected model in logs. [V] |
| Output styles | Not needed; SKILL.md fixes the report format. |

---

## 4. The loop

### 4.1 Steps

```
[0 Intake]     director (Opus 5.5, high): log.mjs recent + lessons, decisions.md, size S/M/L
     |
[1 Brief]      ux-strategist (Opus, medium) -> brief.md; copywriter (Opus, medium) -> content.md     Gate 1
     |
[2 Directions] art-director (Opus, high): roll.mjs --n 3 -> 3 directions, >=3 axes apart; log.mjs check
     |         size L or brand work: the user picks; otherwise the director picks
     |         -> Contract + "will not" list (§4.3)                                                 Gate 2
     |
[3 System]     typographer || colorist || layout-designer (Sonnet, parallel) -> copywriter fit      Gate 3
     |
[4 Build]      frontend-engineer (Opus, medium) -> code + build-notes.md; shoots and lints itself   Gate 4
     |         post-edit-lint hook runs on every UI edit
[5 Motion]     motion-designer (Sonnet, medium), only if the stance is not "none"                   Gate 5
     |
[6 Shoot]      shoot.mjs 390 / 820 / 1440 -> .unslop/shots/<n>/ (+ crops or first-viewport shots)
     |
[7 Critic]     design-critic (Opus, high, fresh context) -> critique-<n>.md with a one-word verdict
     |-- fix ------> [8 Fix] owners in parallel (Sonnet, medium; a surviving finding moves up) -> [6]
     |-- escalate -> back to Phase 1 or 2, or to the user. Never lower the bar.
     v ship
[9 Ship]       director report (SKILL.md format)
[10 Log]       log.mjs add ...; finish decisions.md; stop-gate releases the session
```

### 4.2 Stop criteria, limits and escalation

Ship only when all hold (from `rubric.md`) [V]:
- no open P0 or P1;
- every one of the 12 dimensions scores at least 3;
- the total is at least 36 of 48;
- D1 (brief fit and distinctiveness) is at least 3;
- at least one fix loop has run and been re-shot. A first critique that already passes still gets one
  round of P2 polish.

Limits: three fix loops, then escalate. Escalate at once when the critic says the cause is the brief or
the direction. [V]

Escalation ladder (recommendation):
1. Loops 1-2: owners as in §2.1.
2. A finding survives a loop: its owner moves up one step (Sonnet to Opus medium, or medium to high).
3. Loop 3 still has D1 or D12 below 3, or the swap or category test fails at concept level: re-run the
   art director on Fable 5.2 at high with the critique as input, and return to Gate 2.
4. Still failing: bring the critique and options to the user.

The hooks enforce the mechanical parts: lint feedback on every UI write, and no session end until the
newest critique says `Verdict: ship` or `Verdict: escalate` and is newer than `brief.md`. [V]

### 4.3 Steering each model away from its default look

| Model | Documented default | What works | Where it goes in unslop |
|---|---|---|---|
| Opus 5.5 | "a few default styles"; "avoid a generic AI look" swaps one default for another | Name the patterns, then iterate: look at which styles the first render used and add them to the list. Anthropic's list: cream or off-white background, italic accent words in headlines, numbered "01/02/03" labels, monospace labels, pill-shaped buttons. | Art director's "will not" list; the critic adds what render 1 actually used before loop 2 |
| Opus 4.7 lineage | cream about `#F4F1EA`, serif display (Georgia, Fraunces, Playfair), italic word accents, terracotta/amber | Exact hex, typefaces and layout, or 4 directions (bg hex / accent hex / typeface + rationale) and build only the chosen one | `roll.mjs` seeds, three directions, exact contract tokens |
| Sonnet 5 / 5.5 | a consistent default style (Sonnet 5); 5.5 undocumented [U] | Same two fixes, plus a short directive against generic fonts (Inter, Roboto, Arial, system fonts), purple gradients and predictable layouts | System roles get exact contract values, never an open brief |
| Fable 5.2 | none documented [U] | State the goal and constraints, not step lists; over-prescriptive prompts reduce its quality | Give it the critique and the contract, not a recipe |
| Haiku 5.5 | none documented | Give it no design choices | Chores only |
| All | "Distributional convergence": safe choices dominate web training data (Anthropic, 2025-11-12) | Concrete alternatives beat negations. A fixed ban list becomes a new uniform (unslop's own warning). | Build the ban list per project from the model's defaults, what render 1 used, and `log.mjs recent` |

unslop's D12 "anti-default recipe" (pill buttons, glass nav, oversized radii, an eyebrow on every
heading) overlaps Opus 5.5's documented defaults, so the critic already checks most of them.

---

## 5. Copy-paste prompts

### 5.1 Project kickoff (main thread)

```text
I'm building <site> for <audience>. They need it to <the one job the site must do>.
Run core-design/unslop/SKILL.md as the creative director at size <S|M|L>. Studio folder: .unslop/.

Constraints: <stack, pages, brand assets, deadline>. Use real facts only; label sample numbers.
You may assume without asking: <list>. Ask me only for what blocks design.

Team (installed unslop-* agents; pass a model per call only when it differs from the file):
- Opus: ux-strategist, art-director, copywriter, design-critic, frontend-engineer for the first build.
- Sonnet: typographer, colorist, layout-designer, motion-designer, all fix rounds.
- Haiku: asset-librarian, Explore.
Spawn independent roles in one message. Brief each subagent once, with paths and the deliverable.
Do not spawn a subagent for work you can finish in a few tool calls, and never use a subagent to
check your own work: the design-critic is the only reviewer.

Ban these default looks in the direction contract unless the brief gives a reason, and extend the
list with whatever the first render falls back on: cream or off-white background, serif display with
italic accent words, terracotta or amber accent, numbered 01/02/03 section labels, monospace labels,
pill-shaped buttons, purple gradients, Inter/Roboto/Arial/system fonts.

Done means: the rubric stop criteria hold after at least one re-shot fix loop, log.mjs add has run,
and decisions.md is finished. Report only progress you can point to in a file or tool result. Finish
the whole task; stop only for input only I can give or for risky actions.
```

### 5.2 Critic pass

```text
You are the unslop design-critic. Read core-design/unslop/agents/design-critic.md and all of
core-design/unslop/references/rubric.md fresh, and follow them. Round <n> of at most 4 critiques.
Inputs: .unslop/brief.md, .unslop/direction.md, <previous critique or "none">, entry <path>.
You did not build this. Score what is on screen and in the code, never the intent.

1. Run node ../../core-design/unslop/scripts/log.mjs lessons and check those findings first.
2. Run node ../../core-design/unslop/scripts/shoot.mjs <entry> .unslop/shots/<n> and open every
   image. Full-page shots arrive downscaled: crop regions or capture first viewports before scoring
   type, contrast and craft.
3. Run lint.mjs on the changed files and contrast.mjs --css on the token files.
4. Report every finding, including low-severity and uncertain ones, each with severity, confidence,
   evidence (width and region, or file:line), a concrete fix and one owner. Do not filter at this
   stage; the stop criteria do the filtering.
5. List which patterns from the contract's "will not" list appear, and any new default the render
   falls back on that the list misses.
Write .unslop/critique-<n>.md from the template with a one-word verdict line. Return at most 120
words: verdict, total, the lowest dimensions, and the owners to dispatch.
```

### 5.3 Fix round

```text
Critique <n> says fix. Dispatch these owners in one message, one subagent each, in parallel only
where their files do not overlap:
- <owner>: findings <F-ids>, files <paths>, model <alias, only if not the file default>
Each owner fixes only its listed findings, using the concrete change the critique names. No new
decoration, sections or refactors. If a finding is wrong or conflicts with the contract, write why
in .unslop/build-notes.md instead of working around it.
Before reporting done, each owner runs lint.mjs on its changed files and shoot.mjs into
.unslop/shots/<n>-fix/, opens the shots, and confirms each finding is gone. A syntax check does not
count.
Then spawn a fresh design-critic for round <n+1> with critique-<n>.md as the previous critique.
A finding that survives this round moves its owner up one step (Sonnet to Opus medium, medium to
high). After the third fix loop without a ship verdict, escalate per SKILL.md.
```

---

## 6. Findings for the coordinator (spotted, not fixed)

1. `shoot.mjs` takes full-page captures that usually exceed the 2,576 px long-edge limit, so the critic
   sees them downscaled. Add viewport tiles or crops. [V limit; effect U]
2. `post-edit-lint.mjs` skips `.unslop/` files with `file.includes('/.unslop/')`, but on Windows
   `tool_input.file_path` arrives with backslashes, so token CSS under `.unslop/` gets linted too.
   Harmless noise. [V docs + script]
3. Playwright is missing, and neither `node_modules/` nor `.claude/worktrees/` is in `.gitignore`. [V]
4. Installed unslop agents carry `model: inherit` and no `effort`; with your user settings (Opus 5.5 at
   `xhigh`, Sonnet 5.5 at `low`) the matrix only holds if each file sets both. Whether a subagent without
   `effort` inherits `modelSettings` is unread in the docs. [U]
5. Hook command paths contain spaces and must stay quoted. [V]
6. The brief's path for the claude-api SKILL.md does not exist on disk; its content loads through the
   Skill tool, and the model table lives in `shared/models.md`. [V]

---

## 7. Sources (accessed 2026-11-16)

Authoritative, local:
- Bundled `claude-api` skill 2.1.325: SKILL.md (via the Skill tool), `shared/models.md`,
  `shared/model-migration.md` (Opus 4.7 design notes about lines 754-846; Opus 4.8 884-942; Opus 5
  1044-1184; Sonnet 5 1241-1335; Fable 5.1 1489-1574 and 1783-1891; Opus 5.5 2016-2096; Sonnet 5.5
  2190-2249; Haiku 5.5 2355-2412; Fable 5.2 2485-2536).
- unslop: `SKILL.md`, `references/agent-architecture.md`, `references/rubric.md`, `agents/*.md`,
  `scripts/hooks/post-edit-lint.mjs`, `scripts/hooks/stop-gate.mjs`, `scripts/shoot.mjs`,
  `scripts/install-agents.sh`, `scripts/log.mjs`; project `.unslop/decisions.md`; `~/.claude/settings.json`.

Claude Code docs [V]:
- Subagents: https://code.claude.com/docs/en/sub-agents.md
- Model configuration: https://code.claude.com/docs/en/model-config.md
- Hooks: https://code.claude.com/docs/en/hooks.md
- Settings: https://code.claude.com/docs/en/settings.md and https://code.claude.com/docs/en/settings-reference.md
- Agent teams: https://code.claude.com/docs/en/agent-teams.md
- Skills: https://code.claude.com/docs/en/skills.md
- Worktrees: https://code.claude.com/docs/en/worktrees.md
- Scheduled tasks and `/loop`: https://code.claude.com/docs/en/scheduled-tasks.md
- Memory: https://code.claude.com/docs/en/memory.md

Anthropic [V; benchmark figures are vendor-reported]:
- Building effective agents (2024-12-19): https://www.anthropic.com/engineering/building-effective-agents
- How we built our multi-agent research system (2025-06-13; Opus lead with Sonnet subagents, +90.2% on
  the internal eval, about 15x chat tokens): https://www.anthropic.com/engineering/multi-agent-research-system
- Effective harnesses for long-running agents (2025-11-26): https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Improving frontend design through Skills (2025-11-12): https://claude.com/blog/improving-frontend-design-through-skills
- Introducing Claude Opus 5.5 (2026-09-22): https://www.anthropic.com/claude-opus-5-5
- Introducing Claude Sonnet 5.5 (2026-09-28): https://www.anthropic.com/claude-sonnet-5-5
- Introducing Claude Haiku 5.5 (2026-10-07): https://www.anthropic.com/claude-haiku-5-5
- Introducing Claude Fable 5.2 and Claude Mythos 5.2 (2026-11-09): https://www.anthropic.com/claude-fable-and-mythos-5-2

Independent:
- Design Arena, overall (updated 2026-11-16): https://www.designarena.ai/leaderboard [V]
- Design Arena, website board: https://www.designarena.ai/leaderboard/website [V]
- Vals.ai Terminal-Bench 2.1 (archived, 2026-10-01): https://www.vals.ai/benchmarks/terminal-bench-2-1 [V]
- Vals.ai SWE-bench Verified (archived, 2026-09-01): https://www.vals.ai/benchmarks/swebench [V]
- arena.ai WebDev: https://arena.ai/leaderboard/webdev returned 403; figures from
  https://www.benchleader.com/benchmarks/lmarena_webdev and https://infosdivers.com/en/lmarena/ [S]
- Terminal-Bench 4.0 independent rerun (Artificial Analysis, Opus 5.5 at 59.6%), via secondary search results [S]
- Developer comparisons, search snippets only, pages not read [U]:
  https://www.lindy.ai/blog/sonnet-5-5-vs-opus-5-5 ·
  https://www.aifire.co/p/claude-sonnet-5-5-vs-opus-5-5-7-real-world-tests-compared ·
  https://thomas-wiegold.com/blog/claude-sonnet-5-5-review/ ·
  https://websensepro.com/blog/opus-5-5-vs-sonnet-5-5-wordpress/

Still unverified: Design Arena's agentic Frontend board; arena.ai WebDev figures; all developer
write-ups; the two MCP install commands; subagent effort inheritance; repo-root CLAUDE.md loading from
a subfolder session; relative `additionalDirectories`; the `worktree.symlinkDirectories` schema; every
cost figure; the "SWE-bench Pro 89.9%" claim.
