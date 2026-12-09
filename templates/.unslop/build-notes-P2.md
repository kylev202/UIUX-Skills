# Build notes: batch P2 (guizang-ppt, kami-deck, simple-deck, weekly-update)

Verified 2026-12-09 with Playwright screenshots at 1440x900 and 1920x1080 (guizang also at DPR 2 and with
reduced motion). No PAGEERR. CJK grep over all four folders is clean (README.pt-BR.md left untouched).

## guizang-ppt
- **Translation**: SKILL.md frontmatter (`zh_name`, `zh_description`, Chinese trigger removed) and body
  (Chinese paths like `项目/XXX` -> `projects/XXX`, `项目记录.md` -> `project-record.md`, `[必填]` -> `[required]`);
  references/layouts.md, components.md, styles.md, checklist.md, themes.md (example slides rewritten in English;
  headline-length rules adapted from "<= 5 Chinese characters" to "one or two short words"); LICENSE holder
  romanized to Guizang. README.md was already the English readme, so README.md and README.en.md got only the
  background line updated.
- **Fonts**: dropped Noto Serif/Sans SC from the Google Fonts load. `--serif-zh` -> Source Serif 4 (now 300-900),
  `--sans-zh` -> Libre Franklin, Noto SC kept as local fallbacks. Variable/class names unchanged (layouts.md uses them).
- **Background**: replaced the mushy palette/fbm shaders with crisp anti-aliased topographic contour lines
  (fwidth, every 5th line heavier) over a static grain, dark = titanium with a faint holographic tint per contour,
  light = ink on paper. Renders at DPR (cap 2), removed `backdrop-filter: blur(3px)` from slide overlays, draws only
  the visible canvas (both during cross-fade), pauses in hidden tabs, one still frame under reduced motion, and falls
  back to a body background if WebGL/derivatives are missing. Written in-template (the shared
  shader-background.html runner caps DPR at 1.5 and has one canvas; this template needs two cross-fading ones).
- **Fixes**: empty template no longer throws `reading 'dataset'`; it injects a styled "No slides yet" placeholder.
  Guarded `lucide.createIcons()` for offline use. Pipeline example slide got top padding (kicker was touching the
  chrome); full-width spaces removed. Added a "Motion layer" section to SKILL.md.
## kami-deck
- Frontmatter cleaned; "kami (紙 / 纸)" -> kami (Japanese for "paper") in SKILL.md/README. Preview: the round logo
  mark held the 4-letter word "kami" and overflowed, so it's now "K"; the bottom-right key hint overlapped the page counter and was moved up.
## simple-deck, weekly-update
- Frontmatter cleaned (zh fields + Chinese trigger). Previews already English and render cleanly; no changes.
## Not fixed (pre-existing, out of scope)
- Em dashes remain in some kami/simple-deck preview copy (not introduced here).
