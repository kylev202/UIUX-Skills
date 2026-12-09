# Template library polish — decisions

Started 2026-12-09. Driver: unslop (via frontend-web-design), unslop copy at `.claude/skills/unslop`
(vendored heydamir/unslop @ 8091f22, repo HEAD b18f1d0).

## Mode, size, team
- **Mode:** Polish per template (heydamir redline pass), Redesign only where a preview is broken or
  its background is unusable. Brand of each template is kept: its palette, type voice and layout survive.
- **Size:** L by count (≈60 templates), S per template. Work split by file ownership across parallel
  role-file subagents (frontend-engineer + copywriter + motion-designer duties per batch), then one
  design-critic pass over the rendered contact sheet.

## The user's complaints (from the rendered contact sheet, 2026-12-09)
1. Chinese copy in English-library previews (article-magazine, card-twitter, card-xiaohongshu,
   data-report, deck-open-slide-canvas, deck-swiss-international, frame-*, mockup-device-3d,
   poster-hero, resume-modern, social-x-post-card, wireframe-sketch, html-ppt, guizang-ppt) and in
   SKILL.md frontmatter (`zh_name`, `zh_description`, Chinese tags/example fields) and bodies.
2. Blurry, low-quality backgrounds: frame-macos-notification (flat muddy gradient), guizang-ppt
   template (soft WebGL smear), video-shortform, blog-post (flat gradient placeholder).
3. Website templates are static: no entrance motion, no scroll reveal, no CTA feedback.
4. Broken renders found on the way: waitlist-page/assets/template.html (unstyled), live-dashboard
   template (JS syntax error), release-notes example (empty sections).

## Contract (applies to every batch)
- **English only** in every rendered string and agent-facing doc. Rewrite natively, not literally:
  keep the tone and length budget of the original, and the same story (no new invented facts).
  Leave intentional localized READMEs (`README.zh-CN.md`, `README.pt-BR.md`) alone.
- Swap CJK-first font stacks (Noto Serif/Sans SC, PingFang, etc.) for Latin faces that fit the
  template's voice; keep a CJK fallback only where the template is explicitly about CJK.
- Templates stay **self-contained single files**. Effects are copied from
  `.claude/skills/unslop/references/library/components/effects/` (MIT, ours) and restyled to the
  template's tokens. No React Bits source in templates (licence).
- **Motion budget per web page:** one hero entrance (split-text or a staggered fade), scroll reveal
  for sections, at most one of {count-up, marquee, pointer spotlight, magnetic CTA} per page, at most
  one WebGL canvas. Every animation honours `prefers-reduced-motion`; no content hidden if JS fails
  (reveal classes added by JS, not baked into markup).
- **Backgrounds must be crisp:** no large `filter: blur()` smears as the only texture. Use sharp
  mesh/radial gradients plus an SVG grain overlay, a real shader at full DPR (capped at 2), or
  structured graphics. Placeholders for photos are labeled slots, not flat gradients.
- No new filler badges, eyebrows on every section, gradient text, or em-dash-heavy copy (unslop rules).

## Batches (file ownership — no two agents touch the same folder)
| Batch | Owner folders |
|---|---|
| T1 translate | article-magazine, card-twitter, card-xiaohongshu, social-x-post-card, resume-modern, poster-hero |
| T2 translate | data-report, deck-open-slide-canvas, deck-swiss-international, frame-data-chart-nyt, frame-flowchart-sticky, wireframe-sketch |
| T3 translate + bg | frame-liquid-bg-hero, frame-macos-notification, mockup-device-3d, frame-light-leak-cinema, frame-glitch-title, frame-logo-outro, doc-kami-parchment, video-shortform |
| P1 html-ppt | html-ppt (all but localized READMEs) |
| P2 guizang + small decks | guizang-ppt, kami-deck, simple-deck, weekly-update |
| M1 motion | saas-landing, pricing-page, waitlist-page, web-prototype, blog-post, release-notes-one-pager |
| M2 motion | web-prototype-taste-brutalist, -editorial, -soft, kami-landing, docs-page, faq-page, contact-widget |
| Director | SKILL.md frontmatter sweep for every other template, live-dashboard fix, README note, critic pass |
