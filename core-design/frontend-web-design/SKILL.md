---
name: "frontend-web-design"
description: "Use when designing, building, redesigning or reviewing a website, landing page, dashboard or web UI (runs unslop from kylev202/UIUX-Skills), or when designing a logo, icon, UI element, poster or graphic."
---

This skill runs the `unslop` design process from https://github.com/kylev202/uiux-skills (folder core-design/unslop). It does not replace that process; it makes sure it is installed and that it is followed.

## 1. Make sure unslop is installed
- Look for `.claude/skills/unslop/SKILL.md` in the project, then `~/.claude/skills/unslop/SKILL.md`. If either exists, use it.
- If neither exists, install it:
  1. Clone once into a scratch folder outside the project: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/kylev202/uiux-skills <scratch>`.
  2. Copy `core-design/unslop` into `.claude/skills/unslop`, including its `agents/`, `references/` and `scripts/` folders. Skip its `evals/` folder and the rest of the repo.
  3. Record the commit with `git -C <scratch> rev-parse --short HEAD` and note it in the project's CLAUDE.md.
  4. Delete the scratch clone.
- If a copied file is a Git LFS pointer (a short text file starting with "version https://git-lfs"), tell the user that file needs a real download.
- If the installed unslop has no `references/library/components/` folder, it predates the component library. Tell the user, and offer to refresh it from the repo (same steps as above) before building.

## 2. Follow unslop
- Read the installed `unslop/SKILL.md` and follow it from Step 0 (intake) through its phases, gates and `.unslop/` outputs. Its process rules apply to this task.
- Choose the mode from the request: new build, redesign, component, or review only.
- For review only, run its design critic on the rendered page. If `web-design-guidelines` is also installed in `.claude/skills/`, use it as an extra compliance check.
- If the project already has a brand, its brand wins over anything in unslop's libraries.
- Don't build interactive pieces from scratch. Before writing any interactive component, animated background, text effect or 3D element, check `unslop/references/library/components/README.md`:
  - React projects: install from the React Bits catalog (`react-bits.md`), ShaderGradient or R3F.
  - Any stack: copy from `effects/` or `vendor/` (liquid-glass-js, liquid-logo).
  - Restyle every piece to the project's tokens, respect its slop-risk rating and the page budget, and log it in `.unslop/build-notes.md`.
  - Never copy React Bits source into a shared repo or template. Install it into the project only.
- Apply `unslop/references/library/craft.md` to everything built. Use `craft/jakub-krehel/` when exact values or a review procedure are needed.
- Ask only the questions unslop says block design. State other assumptions and continue.

## 2b. Spread the effort across the whole page
Lesson from Dec 2026: a hero spent about 70% of its build time on one custom WebGL effect, and the real UI got little care. Don't repeat that.
- Plan the effort before building, in this order: structure and flow first (sections, content, information architecture), then real UI components (nav, buttons, cards, forms, inputs, with their hover, focus, active, loading, empty and error states), then one theme applied everywhere (tokens for colour, type, spacing, radius and shadow), then motion.
- Budget: no single background, effect or 3D piece gets more than about 20% of the build time. If it needs more, stop and ask the user, or use a library component, a photo or a simple CSS treatment instead.
- A request for "your best" or "stunning" still means a whole, well-made page, not one showpiece. Impress with structure, components, consistency and finish.
- Motion: one small, consistent set (one easing, two or three durations) shared by every component. No one-off show.
- Before calling it done, check that every section and component got the same level of care. The page must still look finished with the effect turned off.

## 2c. Current style (Kyle's reference board, Dec 2026)
Kyle reviewed 36 current Dribbble-style sites, dashboards and apps and said this is what people prefer now. Unless the brief or the brand says otherwise, design in this language. Where it conflicts with unslop's slop atlas (glass cards, pill tags, small labels), this section wins, but still use each move with restraint and a reason.

What is out: a type-only hero with no imagery, a dark Didone-serif "gallery" look, one flat colour slab, abstract shader art standing in for real content, and a lone hero with no page behind it.

**Imagery leads**
- The hero is a large, high-quality photo or 3D render of the real subject: the product, the place, the person, the food, the building. Use soft, natural or studio light, and keep everything in one colour mood.
- Depth layering: a giant brand wordmark runs across the full width, with the subject cut out and overlapping the letters (EVORA, TERRA, ONDERA, biomos, simply).
- Floating callouts sit on the image: small cards or labels joined to the subject with a dot and a thin line ("Premium materials", specs, a mini product card).
- Getting assets: use the user's photos first. Otherwise offer to generate them with the Higgsfield connector, and confirm before spending credits. If neither is possible, leave clearly labelled image slots sized and cropped for the layout. Never swap imagery for code-drawn abstract art unless asked.

**Layout**
- The page or the hero sits inside one large rounded container (24–40px radius) with a margin around it, often on a blurred or tinted copy of the hero image.
- Inverted-corner notches: the container is cut out where the nav, a CTA, a search bar or a round arrow button sits.
- Bento grids: modular rounded cards of mixed sizes (16–32px radius), mixing image cards, stat cards and one dark accent card.
- Full structure: hero, then an about statement, services, featured work or products, social proof (logo strip, stars, avatar stack), a dark CTA band and a full footer. Alternate light and dark bands.

**Components**
- Pill nav: links inside one capsule, with the active item filled. A primary pill CTA on the right.
- Buttons: black or white pills, often with a round icon chip inside holding an arrow (→ or ↗). Secondary buttons are outline or glass pills.
- Round icon buttons (↗, heart, prev/next) in card corners. Carousels show counters like "03 / 153".
- Frosted glass panels over imagery: translucent fill, backdrop blur, a 1px light border and a soft shadow. Use them for stats, featured project cards, controls and nav.
- Chips and filters: pill tags, dropdown chips with chevrons, segmented toggles.
- Data widgets: arc gauges, progress rings, sparkline bars, large thin numbers with a small superscript unit or change (2 574 ³²%), and avatar stacks with "+9".
- Search bars with location or category dropdowns, marquee tickers, testimonial sliders.

**Type**
- A clean modern grotesk (Inter Tight, Manrope, Satoshi, Neue Montreal style) with tight tracking, in sentence case. Big, simple headlines.
- Two-tone headlines: the first phrase in ink, the rest in grey ("Crafted for Focus. / Designed for Life.").
- Or an elegant serif display with one italic phrase ("A clearer mind / for a brighter you.") paired with a grotesk for body text and UI.

**Colour**
- Muted, natural palettes: off-white or light warm grey grounds; sage and olive greens, sand, beige, taupe, mocha, stone.
- One vivid accent used sparingly: lime, copper or orange.
- Dark sections are near-black cards on a light page, not whole dark sites.
- Shadows are soft and wide. Surfaces feel tactile and premium.

**Motion**
- Subtle and product-like: hover lifts on cards, the arrow chip sliding on hover, carousel slides, a slow marquee, the hero image settling in. Nothing flashy.

**Kyle's corrections (Dec 2026, after the Ostra template)**
- One font family per template. Get hierarchy from size and weight, not from mixing faces. Kyle disliked the serif and italic mix; default to a clean grotesk unless the brand needs otherwise.
- A two-tone headline only in the hero. Section headings are plain, with no coloured or italic emphasis words.
- Don't bold random words, in the design or in chat replies.
- Even grids: cards in a row share one size and columns end together. Staggered, random-size grids read as messy.
- Every section opens the same way: a small dot label, then the heading.

## 2d. Website template library
Kyle's library of complete, working sites lives on `main` in the repo at `templates/website-library/` in kylev202/uiux-skills. Before building a new site, check it for a starting point.
- Get it: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --filter=blob:none --sparse https://github.com/kylev202/uiux-skills <scratch>`, then `git -C <scratch> sparse-checkout set templates/website-library`. Read its `SKILL.md` first.
- Templates: 01 Fernhollow (hospitality booking), 02 Arcfin (SaaS dashboard), 03 Mossa (online shop), 04 Ostra (agency or portfolio), 05 Arden (real estate), 06 Lumi (app landing), 07 Kissa (cafe or restaurant). Each is one `index.html` plus `fonts/`, with a preview in `previews/`.
- Pick the closest business type, copy the folder into the project, restyle the `:root` tokens, replace all sample content and swap the `.slot` photo stand-ins for real photos. Then run the unslop critic pass as usual.
- When a new template is approved by Kyle, add it to that folder in the repo (next number, same structure, a preview image, a row in its `SKILL.md` table) and commit straight to `main`. Kyle doesn't want branches or PRs for this repo. Never put template source in the skills folder.

## 2e. Graphic, icon and logo design (study notes, Dec 2026)
Sources: Sagi Haviv / Chermayeff & Geismar & Haviv, Apple HIG (App icons, Icons), Material system icons, George Bokhua's grid method, and a Pinterest review of current logo, icon, 3D and poster work (Dec 2026).
- For a logo, icon or graphic that is not part of a web page, use this section on its own and skip sections 1 to 2d and 3. When it is part of a page, use it alongside them. The brand still wins.

**Fundamentals (every graphic)**
- One focal point. Decide the reading order (first, second, third) before laying anything out, then create it with size, weight, contrast and space. Squint test: the most important thing still reads first.
- Put everything on a grid. Each element shares an edge, centre or baseline with something else. Group related items with proximity: the space between groups is at least twice the space inside a group.
- Repetition: reuse the same radius, stroke, colour and spacing. Make contrast decisive: if two things differ, make them clearly different, not almost the same.
- White space is a material, not leftover space. Remove anything that doesn't earn its place.
- Colour: a neutral ground, one main colour and one accent (about 60/30/10). Text contrast at least 4.5:1. Check that the piece still works in greyscale.
- Type: one family, two or three sizes, a scale ratio of about 1.25 to 1.5.
- Gestalt for marks: figure-ground, closure, continuity, proximity, similarity.

**Logos**
- Criteria: appropriate, distinctive and memorable, simple. A bad logo is generic or too complicated. A good one looks as if it was easy to make.
- Pick the type from the name and the stage of the brand:
  - Wordmark: short, distinct names.
  - Lettermark or monogram: long names or initials.
  - Pictorial: a real object. New brands pair it with the name.
  - Abstract: a geometric form. It needs a reason behind it.
  - Combination (symbol plus wordmark): the most flexible choice for a new brand. Both parts must work apart.
  - Emblem (text inside a badge): reads as official, but breaks down at small sizes.
- Process: brief (what it is, audience, three personality words, competitors), then many black-and-white thumbnails across at least three distinct routes (type, symbol, abstract), then pick against the criteria, then refine on a construction grid, then optical correction, then colour last, then lockups.
- Construction: build from a few primitives (circles, squares, one angle) on a grid. The golden ratio is optional and proves nothing.
- Optical correction:
  - Round and pointed shapes overshoot the baseline and cap height by about 1 to 3%.
  - A circle looks smaller than a square of the same size.
  - Horizontal strokes look heavier than vertical ones, so thin them.
  - Centre by visual mass, not by the bounding box.
  - Keep the purely mechanical version beside the corrected one to compare.
- Tests: works in solid black and reversed in white; reads at 16px (favicon) and about 24px tall; recognisable as a silhouette; no reliance on gradients, effects or hairlines.
- Deliverables:
  - Lockups: horizontal, stacked, symbol only, wordmark only.
  - Colour versions: black, white and colour.
  - Clear-space rule, based on a named part of the mark, and a minimum size.
  - SVG with text converted to outlines, plus PNG.
- Saturated clichés as of Dec 2026 (avoid unless given an ownable twist): the AI four-point sparkle or asterisk, swooshes, globes, lightbulbs, infinity loops, roof shapes for real estate, generic leaves, and the "quiet luxury" set of thin arch, sun or leaf line icons over widely spaced capitals.
- Still fresh: a lowercase geometric wordmark with one custom letter or ligature, clever negative space (the FedEx arrow), and bold solid modernist shapes.
- Present a mark in context: signage, app icon, business card, social avatar, on muted mockups.
- Never copy or closely echo an existing logo. Use references only to learn principles.

**UI icons**
- Use an existing set first (`core-design/icon-library`, Lucide, Phosphor, Material Symbols, SF Symbols). Draw a custom icon only when the set lacks it, and match the set's stroke, caps and radius.
- Grid: a 24×24 canvas, a 20×20 live area and 2px padding. Dense size: a 20 canvas with a 16 live area.
- Keylines: circle 20 across, square 18, rectangles 16×20 and 20×16. Tall or wide shapes may push into the padding for optical balance.
- Stroke: one weight for the whole set (2px at 24, or 1.5px for a lighter style), the same on curves and on inner and outer lines. Pick round or square caps and joins and keep them. Keep one exterior corner radius (for example 2px).
- Snap vertices and straight strokes to the pixel grid (half pixels for odd stroke widths) so icons stay crisp.
- Keep size, detail level, visual weight and viewpoint the same across the set: straight-on, no mixed perspectives. Use familiar metaphors: magnifier for search, gear for settings.
- Outline icons for the default state. Use the filled variant only for the active or selected state.
- Don't scale strokes when resizing. Use size-specific variants instead.
- Touch targets are at least 44px even when the glyph is 24px. Add a text label when the meaning isn't universal.
- SVG: `viewBox="0 0 24 24"`, `currentColor`, merged paths, no stray transforms.

**App and product icons (Apple HIG)**
- One core idea in a minimal number of shapes, on a simple solid or gradient background. You don't need to fill the canvas.
- Prefer filled, overlapping shapes to outlines. Prefer illustration to photos. No thin lines or sharp corners, and no screenshots or copied UI.
- Text only if essential: one letter as a mnemonic at most.
- Don't bake in highlights, shadows, bevels or glows. The system adds them (Liquid Glass).
- Supply square, unmasked 1024px layers with the content centred. Keep the same core features in the default, dark and tinted versions.
- Test at home-screen size next to real icons.

**3D and glass elements**
- Frosted glass and glossy 3D icons are everywhere right now. Use them for marketing illustrations, feature tiles and hero objects, never for small UI icons (the detail is lost below about 48px).
- Use one light direction, one material and one palette per set. Generate them with Higgsfield only after confirming the credit cost, as in 2c.

**Posters, social and other graphics**
- Swiss (International) style is current and lasting:
  - A strict column grid with clear margins.
  - A huge grotesk headline, set flush left with a ragged right edge.
  - Black, white and grey plus one strong accent (red, blue or lime).
  - One boldly cropped image, and small blocks of meta text locked to the grid.
- Exaggerate scale: a headline 5 to 10 times the body size. Use one typeface (two at most), one or two colours plus neutrals, and one image.
- Social sizes: 1080×1080, 1080×1350 and 1080×1920. On 9:16, keep text out of roughly the top and bottom 250px.

**Final check for any graphic**
- Blur or squint: does the focal point read first? Greyscale: does it still work? Small size: is it still recognisable?
- Do radius, stroke and spacing repeat? Can anything be removed? Is it free of the clichés above, and is it original?

## 2f. Usability rules (Laws of UX, Jon Yablonski, 2nd ed., studied Dec 2026)
These apply to every page and component. Section 2c decides how things look; this section decides whether they work. If the two conflict, usability wins. Each rule set below is written as principle, then the law behind it, then rules.

**Familiar over novel (Jakob's law)**
- Styling can be new, but placement stays conventional: logo top left, nav at the top, search and cart where people expect them, footer links at the bottom, a multistep checkout.
- Anything unconventional in how something works (not how it looks) needs a reason, and a check that a first-time visitor understands it.

**Easy to hit (Fitts's law)**
- Targets at least 44×44px (24px is the WCAG AA minimum; aim higher), with at least 8px between targets.
- Every input has a linked `<label>` so the label is clickable too. The submit button sits right under the last field.
- On mobile, put primary actions where thumbs reach (centre and lower screen). Keep opposite actions (accept and decline) well apart.

**Few choices at a time (Hick's law)**
- Show options when they are needed: filters after a search, advanced settings collapsed. Split long forms into steps.
- Highlight one recommended option (such as a pricing card) using colour, size and position together.
- Navigation icons always have text labels.

**Chunk, don't cap (Miller's law)**
- Group related content with spacing, dividers and headings. Don't limit nav to 7 items; organise it instead.
- Keep body text lines short (about 60 to 75 characters). Show long numbers in chunks (phone and card numbers).

**Forgiving input (Postel's law)**
- Ask only for the fields you need. Accept hyphens, spaces, apostrophes, one-letter names and any name order. Don't force one address format. Accept phone numbers with spaces or dashes and clean them up yourself.
- Error messages say how to fix the problem. Never call someone's input "wrong" or "not accepted".
- Layouts survive 200% text size and text up to 3× longer (translations): no fixed-height text boxes, and low-priority items wrap or hide first.
- Core content and actions still work before effects load or if they fail. Effects are an extra layer.

**Good peaks and endings (peak–end rule)**
- The end of every flow gets the same care as the hero: success and confirmation screens, empty states, the 404 page.
- Prevent bad moments: validate as people type (for example, password rules ticking off live), and never clear a form after an error.

**Pretty can hide problems (aesthetic–usability effect)**
- In the critic pass, walk through the main tasks (find, compare, sign up, buy, contact) on the rendered page. Looking at screenshots is not enough.

**One thing stands out (von Restorff effect)**
- One primary action per view. When many things are emphasised, nothing stands out, and loud boxed blocks get skipped as ads.
- Never use colour alone to carry meaning: add text, an icon, a shape or an underline. Links in body text are underlined. Every interactive element has a visible focus ring.
- Destructive actions look clearly different from safe ones.
- Any important change (added to cart, saved, error) gets a visible cue near where the user is looking.
- Respect `prefers-reduced-motion`: no big movement, parallax or autoplay for those users.

**Absorb complexity (Tesler's law)**
- Prefill what you already know, offer "same as billing address", and use sensible defaults and autocomplete.
- Hide advanced options, but never simplify to the point where people can't tell what to do. Put help where it's needed (inline hints, tooltips), not on a separate page.

**Respond fast (Doherty threshold)**
- Every click or tap shows a pressed state within about 100ms. Results come within 400ms where possible.
- Past about 1 second: show a skeleton that reserves the final space (no layout shift) or a spinner inside the button. Past about 10 seconds: show a progress bar with the time left and what is happening.
- Images get fixed aspect-ratio boxes and a blurred low-res placeholder first.
- Use optimistic UI for low-risk actions (like, add to cart, comment), with a clear error and retry if the action fails.

**Ethics (with power comes responsibility)**
- No dark patterns: no forced data access, no pre-ticked marketing boxes, no hidden costs, no hard-to-find cancel. Defaults serve the user.
- Add friction (a confirmation step, or typing to confirm) before anything irreversible.

**Project principles**
- When Kyle sets a design principle for a project, write it the same way, as principle, law, then rules (for example: clarity over choice, Hick's law, at most 3 options at once), and record it in `.unslop/build-notes.md`.

## 2g. App screens: answer the one question first (Instagram study, Dec 2026)
Source: `unslop/references/library/study-instagram-2026-12.md` (@appbrainy, @webdesignssphere, @startuxdesign). Full rules and a 20-screen recipe table are in `unslop/references/library/patterns.md` → "Screens built around one question" and "Paywall and subscription".
- Before laying out any app screen or dashboard view, write the one question it answers in the user's words ("When does my food arrive?") and put it in `brief.md`.
- The answer is the biggest thing in the first viewport, with its one action beside it. Upsells, offers and greetings drop to one quiet row below it, never above.
- Say the state in words before the number ("Delayed 1h 25m", "You get back $86.40"). Show what is left, not what was used.
- Short lists of named rows with the value on the right, not grids of pale icon tiles. Show the choices (times as buttons, a date strip) instead of hiding them in dropdowns.
- Money in the unit people decide on: the total with fees as their own lines, the price after the trial with the charge date, unit prices, the total on the pay button. Cancel is reachable in two taps.
- Finish check: run the screen-question test in `unslop/references/rubric.md` on each app screen.

## 2h. Specialist skills (charles-skills, vendored Dec 2026)
The repo's `charles/` folder holds Charles Liu's MIT skills. Their core UI rules are already merged into unslop's `craft.md` and `motion.md` (section 8). Load one of them only for the job it owns, alongside unslop and never as a second driver:
- Colours clash or feel muddy, or a palette needs checking: `charles-color-analysis` (measured critique, exact OKLCH and hex fixes, before/after previews).
- A screen or flow is confusing or cluttered: `charles-design-laws` (20 laws, each with a build rule and a check). Use it to deepen section 2f.
- Product UI motion in detail (number rolls, text morphs, fluid morphs, async buttons): `charles-ux-animation`. Frame-by-frame verification: `charles-polish/scripts`.
- A hero needs live effects (grain gradient, depth parallax, god rays) or Apple-style liquid glass: `charles-hero-effects`, `charles-liquid-glass`. Section 2b's 20% budget still applies.
- Landing-page hero concepts as images before building: `charles-hero-mockups`. App Store or Google Play screenshots: `charles-store-screenshots`.
- A poster or stamp in a named look (Swiss, botanical, space age, magazine cover…): `charles-create-graphics`. A witty one-idea poster for a brand: `charles-create-posters`. Both complement section 2e.
- Recreating a style from examples: `charles-extract-aesthetic`.

## 3. Finish
- Do not report the work as done until unslop's critic gate has passed, or list the gate items still open.
- Check the rendered page against section 2f and list any rule it still fails.
- Report in a few lines: files changed, the `.unslop/` outputs, library components used (with source), the commit of unslop used, and any open gate items.
- Also say roughly how the time split between structure, components, theme and effects. If one part took most of it, say so.
- Do not modify files outside the project, and do not change the installed unslop folder unless the user asks.