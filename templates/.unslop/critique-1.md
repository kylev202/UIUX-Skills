# Critique 1: template library polish (2026-12-09)

Method: every changed preview rendered at 1440×900 (first fold) and checked on contact sheets;
390 full-page for responsive pages; an early 150 ms shot to confirm entrances; a wheel-scroll capture
for reveal-on-scroll pages; unslop `lint.mjs` over all 13 web pages.

## Verdict: pass. No P0/P1 open.

| Group | Result |
|---|---|
| T1 cards/articles (6) | Pass. English, crisp grain/mesh backgrounds, card-twitter CSS bug fixed. |
| T2 reports/decks/frames (6) | Pass. Flowchart rebuilt, chart data re-plotted, slide canvas fills frame. |
| T3 frames/backgrounds (8) | Pass after one fix loop: liquid-bg-hero shader was sharp but too busy (high-frequency blobs fighting the headline). Director lowered noise frequency/octaves/warp; re-shot (v2 too sparse, v3 accepted). |
| P2 guizang + decks (4) | Pass. Blurry WebGL replaced by DPR-correct contour shader; standalone template no longer crashes. |
| M1 landing motion (6 + 3 templates) | Pass. Entrances verified at 150 ms; pricing toggle works; waitlist template styled with placeholders intact. |
| M2 taste/docs motion (7) | Pass. Brutalist 390 sections confirmed present after real scrolling (reveal-on-scroll). |
| Director | live-dashboard template JS errors fixed; Chinese trigger keywords stripped from 21 SKILL.md files. |

## Open P2/P3 (justified or deferred)
- Reveal-on-scroll sections look blank in non-scrolling full-page screenshots (brutalist, editorial). Real scrolling works. P3.
- Lint: em dashes remain in editorial/brutalist/kami prose, mono uppercase labels are part of the
  brutalist/editorial/soft aesthetics, ✓/✳ flagged as emoji are typographic glyphs. Justified.
- web-prototype-taste-soft keeps its required marquee plus the new tilt card: one effect over budget. P3.
- poster-hero has a deliberate but large empty band mid-poster. P3.
- html-ppt: translation batch stopped on request (user: Chinese is fine; quality first). Its decks still contain Chinese demo copy. Visual quality untouched.
