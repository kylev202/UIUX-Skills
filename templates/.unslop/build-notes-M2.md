# Build notes: M2 (motion)

Owner folders: web-prototype-taste-brutalist, -editorial, -soft, kami-landing, docs-page, faq-page, contact-widget.
Every page now has a "Motion layer" section in its SKILL.md. Hidden states are set only under `.js` (added in
`<head>`), so each page reads complete without JS. Reduced motion was checked with Playwright's `reducedMotion`
emulation, and every page renders complete. No WebGL on any page. No PAGEERRs. No horizontal overflow at 390 or 1440.

Scroll reveals use one shared pattern: an IntersectionObserver plus "reveal everything above the item that
entered". Without that second part, fast scrolls (and headless full-page captures) left gaps.

| Template | Motion added | Effects used | Fixes on the way |
|---|---|---|---|
| brutalist | `04` numeral struck in with a 6-step clip wipe; meta column hard-cuts in line by line (`steps(1)`, 14px snap offset); section reveals are hard cuts; index grid prints in 9 steps; "!! BUY" flashes twice; register strip becomes a constant-speed ticker; `a:active` turns hazard red | split/stagger idea, scroll-reveal.html, marquee.html (no edge fade) | Mobile page was 514px wide: grid `minmax(0,1fr)`, specimen rows stacked, hero h2 resized |
| editorial | headline words rise out of masked line boxes (1100ms); eyebrow, lede and CTA follow; content reveals (12px, 700ms); contrast heading brightens word by word (one-way); strike lines draw through the "Doesn't" items | split-text.html (masked variant), scroll-reveal.html (both parts) | Bento had an empty grey hole (re-spanned the grid) and gained the required 1px dividers; pair borders fixed; 0px mobile gutters fixed |
| soft | orchestrated spring lift on the hero groups, then the product card (`translate`/`scale` props so hovers keep `transform`); bento stagger; tilt + glare on the hero product card | scroll-reveal.html, pointer-cards.html (tilt), grain-and-gradients.html (grain) | Mesh `filter: blur(90px)` removed and grain overlay added; marquee now stops under reduced motion; eyebrow stretch and 0px mobile gutters fixed. Budget note: the logo marquee is a required component of this skill, so the page has the marquee plus the tilt |
| kami-landing | ink-like headline (blur-to-sharp, no movement); pen-drawn eyebrow rule and manifesto stroke; sections surface in place | split-text.html (ink variant), scroll-reveal.html | Translated the CJK (lang switcher → EN/ZH/JA, comment, legal line, SKILL description, triggers); SKILL "no JS animation" boundary rewritten to allow the motion layer; mobile chapter overflow and eyebrow wrap fixed |
| docs-page | TOC active-section bar glides between links (IO scroll-spy, `aria-current`); copy buttons with an icon cross-fade and "Copied" label; sticky rails, smooth anchors | scroll-stack-and-nav.html (gliding indicator, vertical) | `文档` trigger removed; rails were not sticky (SKILL required them); mobile article padding fixed |
| faq-page | accordion animates its real height (`grid-template-rows` 0fr→1fr), closed answers are `visibility:hidden`; gliding category indicator; filtered results re-enter with a stagger | scroll-stack-and-nav.html (gliding indicator) | CJK triggers removed; answers were hidden without JS; `transition: all` replaced with named properties; one em dash fixed; first answer starts open in the preview |
| contact-widget | panel springs out of the bubble (exit quieter); one first-paint pop with content in 80ms groups; bubble icon cross-fades; sent messages spring in, then a typing indicator and a local receipt | craft.md motion rules (no effect file fits) | Bubble showed the chat icon while the panel was open; header no longer shrinks when the thread grows; Enter key sends |

Not done or left as is: the soft and editorial SKILLs mention a card hover-shadow lift, which the editorial bento does
not use (its cells share hairlines). The 👋 emoji and a few existing em dashes in the widget and editorial copy were
left untouched.

Screens: `C:/Users/Klizs/AppData/Local/Temp/claude/s/373517840174/scratchpad/shots-M2/` (`*-early` = WAIT 150,
`*-m` = 390 full page, `*-nojs`, `*-rm` = reduced motion, `docs-interact`, `faq-interact`, `cw-interact`, `cw-closed`).
The M2 screenshot script `snap-m2.mjs` scrolls through the page before full-page capture so reveals fire.
