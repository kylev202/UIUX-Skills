# Brief for every batch agent

You are polishing templates in a design-skill library. Each `templates/<name>/` folder is a skill: a
`SKILL.md` (agent instructions + frontmatter), usually an `example.html` (+ `example.md` source) and
sometimes `assets/template.html`. Agents and a gallery app render `example.html` as the preview, so it
must look finished and be in English.

Read first: `templates/.unslop/decisions.md` (the contract, budgets and the user's complaints).
Unslop paths: `<unslop>` = `.claude/skills/unslop` (repo root relative).
- Polish procedure: `<unslop>/references/heydamir/SKILL.md` and `references/signs.md` (skim).
- Craft rules: `<unslop>/references/library/craft.md`.
- Effects to copy (MIT, vanilla, self-contained): `<unslop>/references/library/components/effects/`
  (README.md first). Restyle to the template's tokens. Never invent effects from scratch when one exists.
- Unslop rules: `<unslop>/references/unslop-rules.md` (the 20 rules).

## Hard rules
1. Touch only the folders your batch owns. Do not edit other templates, `_archive/`, or `.claude/`.
2. All visible strings and agent-facing docs → natural English. Rewrite like a native copywriter,
   keep the original's meaning, tone and approximate length; don't invent new product facts. Chinese
   brand/proper names become sensible English equivalents (e.g. a Chinese person's name in a resume
   becomes a plausible English-language name; "小红书" → "Xiaohongshu" only where the platform itself
   is the subject, e.g. card-xiaohongshu stays a Xiaohongshu-format card but in English).
   Keep `README.zh-CN.md` / `README.pt-BR.md` untouched.
3. SKILL.md frontmatter: delete `zh_name:` and `zh_description:` lines; translate Chinese in `tags`,
   `example_name`, `example_tagline`, `example_desc` and any other field. Translate Chinese in the body
   (prompts, examples, comments). Keep YAML valid.
4. Also translate Chinese in HTML comments, `<title>`, `lang="zh-CN"` → `lang="en"`, alt text, JS strings.
5. Fonts: replace CJK-first stacks with Latin faces matching the template's voice (Google Fonts link
   updated). After switching from CJK to Latin copy, re-balance headline sizes/line-breaks: English
   runs longer per line; use `text-wrap: balance` on headings, check nothing overflows.
6. Backgrounds must be crisp (see contract). If a background is a blurry smear or flat muddy gradient,
   replace it with sharp mesh/radial gradients + an SVG grain overlay (`grain-and-gradients.html`), a
   proper shader at DPR ≤ 2 (`shader-background.html`), or a structured graphic that fits the template.
7. Motion: honour `prefers-reduced-motion`; content must be visible if JS never runs (add hidden-state
   classes from JS, e.g. `document.documentElement.classList.add('js')` then `.js .reveal{opacity:0}`).
8. No new filler badges, gradient text, eyebrows over every section, emoji-as-icons, or em dashes in copy.
9. Leave `{{placeholders}}` / `[REPLACE]` slots in `assets/template.html` files as slots (they are
   intentional), but make sure the file renders styled and readable.
10. If an `example.md` exists next to `example.html`, keep the two in sync (same English content).
11. If you add motion/effects to a template, add a short "Motion layer" section to its SKILL.md
    (3–6 bullets: what effect, where, the knobs, reduced-motion behaviour) so future agents keep it.

## Verify (required — judge from screenshots, not code)
Screenshot tool (Playwright with local Chromium, already installed):
```
S="C:/Users/Klizs/AppData/Local/Temp/claude/s/373517840174/scratchpad"
# from the repo root; outdir must exist
mkdir -p "$S/shots-<batch>"
node "$S/snap.mjs" "$S/shots-<batch>" 1440 900 templates/<name>/example.html ...       # first fold
FULL=1 SUFFIX=-m node "$S/snap.mjs" "$S/shots-<batch>" 390 844 templates/<name>/example.html   # mobile full page
WAIT=3000 ...   # longer wait for entrance animations to finish
```
The script prints `PAGEERR` for JS errors: fix every one. Open each PNG with the Read tool and look at
it. Check: no Chinese left, no overflow/clipped headlines at 390 and 1440, background crisp, motion
end-state looks right. Also grep your folders for remaining CJK:
`LC_ALL=C.UTF-8 grep -rlP '[\x{4e00}-\x{9fff}\x{3040}-\x{30ff}]' templates/<name> | grep -v -E 'zh-CN|README\.zh|pt-BR'`
should print nothing.

## Hand back (≤150 words)
Per template: what changed (translation / background / motion / fix), effects used (source file),
anything you could not fix. Append the same notes to `templates/.unslop/build-notes-<batch>.md`.
