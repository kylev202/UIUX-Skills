---
name: faq-page
description: |
  A Frequently Asked Questions (FAQ) page with collapsible accordion sections,
  search functionality, and category filtering. Use when the brief asks for
  "FAQ", "help center", "questions", or "support page".
triggers:
  - "faq"
  - "FAQ"
  - "frequently asked questions"
  - "help center"
  - "support page"
  - "Q&A"
od:
  mode: prototype
  platform: desktop
  scenario: support
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [typography, accessibility-baseline, state-coverage]
---

# FAQ Page Skill

Produce a single FAQ page with collapsible accordion sections, search, and category filtering.

## Workflow

1. **Read the active DESIGN.md** (injected above). Use the component tokens for
   interactive elements (accordion headers, search input, category pills).
2. **Pick the domain** from the brief (e.g., SaaS product, e-commerce, service)
   and write 12–18 real FAQ entries across 3–4 categories.
   - **Edge cases**:
     - If the brief provides fewer than 8 FAQs, ask for more content or generate
       realistic questions based on the domain.
     - For 1–5 FAQs, skip categories and search; show a simple list.
     - For very long answers (>100 words), break into paragraphs or bullet points
       to maintain readability.
3. **Sections**, in order:
   - **Header** — one large rounded image frame (32px radius, 12px margin). Inside: the logo and a pill nav on white capsules, then a white search card centred over the image. The card holds the page title as a two-tone headline (first phrase in ink, the rest in grey, the page's only two-tone heading), a one-sentence subtitle, and the search.
   - **Search bar** — a visible `<label>`, a 56px+ pill input with a search icon, a short example placeholder ("Refund, export, password", not "Search for answers..."), a `/` keycap hint (pressing `/` focuses it), and a "Popular" row of 2–3 chips that fill the search. Functional JS filters in real time and highlights matches with `<mark>`.
   - **Category filters** — a vertical list of topic pills with counts in a sticky left column ("All" selected by default), turning into a horizontal scroll row on mobile. The active pill is ink-filled with a gliding indicator; pills get `aria-pressed`. An optional small note card under the list for the most common edge case.
   - **FAQ accordion** — one white card holding every item, divided by hairlines (not a box per item). Each question shows its topic as a small line above it and a round plus button that turns into a filled close button when open. Answer hidden by default, expands with the grid-rows animation. Each entry has `data-category`.
   - **Result feedback** — a live count ("4 answers", `role="status"`), a "Clear search" button while a search is active, and an empty state that names the term and topic, suggests what to try and offers "Clear search".
   - **Footer CTA** — a near-black rounded band: dot label, plain heading ("Still have a question?"), one white pill button with an arrow chip (mailto), and the contact options with their hours or reply times.
   - **Footer** — one line: copyright and 3–4 links.
4. **Style** (Kyle's Dec 2026 board):
   - **Imagery:** the header uses a background from `templates/website-library/backgrounds/` (the example uses `halftone-sky-blue.jpg` softened to 78% over white; its `index.json` says text never sits straight on it, so all text lives on white cards). Use the brand's own image when it has one. Add an HTML comment noting the licence is unknown.
   - **One font family** (a clean grotesk; the example uses Albert Sans), weights 400 to 600, sentence case, no random bold.
   - **Palette:** a cool or warm off-white page, white cards, near-black ink and band, one vivid accent used only for dot labels and search highlights. Never a default blue for active pills: active is ink.
   - **Usability:** 44px targets (topic pills 48px, chips with an extended hit area), visible focus rings, a visible search label, an empty state with a way out, and every answer readable without JS.
5. **Write** a single HTML document:
   - `<!doctype html>` through `</html>`, CSS and JS inline.
   - Accordion uses semantic HTML (`<details>` and `<summary>` for progressive
     enhancement, or custom JS with proper ARIA attributes).
   - Search filters questions by matching text in question or answer.
   - Category filters show/hide questions based on `data-category`.
   - Smooth transitions for expand/collapse (max-height or grid-template-rows).
   - `data-od-id` on header, search, categories, accordion container, footer.
6. **Self-check**:
   - Questions are specific and realistic (not generic placeholders).
   - Answers are concise (2–4 sentences) but complete.
   - Keyboard navigation works (Tab through questions, Enter to expand).
   - Search is case-insensitive and filters by matching text.
   - Only one accordion item expanded at a time (optional, depends on UX preference).
   - Mobile-friendly (accordion headers are tappable, search is usable).

## Motion layer

Functional motion only, shipped in `example.html`. One easing (`--ease`) and three durations (`--t1` 160ms, `--t2` 240ms, `--t3` 800ms):
- **Header:** the background settles once (scale 1.04 to 1) and the search card rises in.
- **Accordion height:** answers animate their real height with `grid-template-rows: 0fr → 1fr` (`--t2`), not `max-height`, so long answers never clip. Content fades in after the panel starts opening and is `visibility: hidden` when closed (out of the tab order). The plus turns 45° into a close icon. The first answer starts open in the preview.
- **Topic filter:** one ink indicator glides behind the active pill (gliding indicator from `.claude/skills/unslop/references/library/components/effects/scroll-stack-and-nav.html`; it works vertically and in the wrapped mobile row).
- **Filter feedback:** items that remain after a search or filter re-enter with a 6px stagger (30ms, capped at 8). The empty state fades in.
- **Safety:** without JS every answer is open. Reduced motion removes every transition and animation.

## Output contract

Emit between `<artifact>` tags:

```
<artifact identifier="faq-page" type="text/html" title="FAQ Page">
<!doctype html>
<html>...</html>
</artifact>
```

One sentence before the artifact, nothing after.

## Example questions by category

**Billing**
- How do I update my payment method?
- What payment methods do you accept?
- Can I get a refund?
- How do I cancel my subscription?

**Account**
- How do I reset my password?
- Can I change my email address?
- How do I delete my account?
- What happens to my data after I cancel?

**Technical**
- What browsers do you support?
- Is there a mobile app?
- How do I export my data?
- What are your API rate limits?

**General**
- What is [Product Name]? (say what it does in one concrete sentence)
- How do I get started?
- Do you offer customer support?
- Where can I find your terms of service?
