---
name: pricing-page
description: |
  A standalone pricing page — header, plan tiers, feature comparison table,
  and an FAQ. Use when the brief asks for "pricing", "plans",
  "subscription tiers", or a "compare plans" page.
triggers:
  - "pricing"
  - "pricing page"
  - "plans"
  - "subscription"
  - "compare plans"
od:
  mode: prototype
  platform: desktop
  scenario: sales
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [laws-of-ux]
---

# Pricing Page Skill

Produce a single-screen pricing page that respects the active DESIGN.md.

## Workflow

1. **Read the active DESIGN.md** (injected above). Use only its colors, type
   tokens, and component patterns.
2. **Classify** the product from the brief and pick a tier shape:
   - 3-tier (most common): Free / Pro / Team or Starter / Growth / Enterprise.
   - 4-tier when the brief says "scale" or "enterprise plus".
   - 2-tier when it says "individual / business" or "personal / pro".
3. **Sections**, in order:
   1. **Hero** — page title (e.g. "Pricing"), one-line subhead, optional
      monthly/annual toggle.
   2. **Plan cards** — one card per tier. Each card: tier name, price (use the
      display font + larger scale for the number), 1-line positioning, 4–6
      bullet features, primary CTA. Mark the recommended tier structurally
      (inverted surface or accent border, plus the one primary CTA). No
      filler "Recommended" / "Popular" pill.
   3. **Comparison table** — feature rows × tier columns, ✓ / — / value cells.
      Group features into 2–3 logical sections (Core, Collaboration,
      Support, Security…). Sticky header.
   4. **FAQ** — 4–6 collapsible Q&A items. Use `<details><summary>` for the
      collapse — no JS.
   5. **Footer CTA** — single line + button, accent band sparingly.
4. **Write** one self-contained HTML document:
   - `<!doctype html>` through `</html>`, CSS in one inline `<style>`.
   - CSS Grid for the plan-card row; CSS Grid for the comparison table.
   - `data-od-id` on each tier card and each table row.
5. **Money rendering**: use the display font for the big number, body for the
   currency and "/mo" — sizes per DESIGN.md scale.
6. **Self-check**:
   - Prices are plausible for the product (not "$X / month").
   - Accent is on the recommended tier and one CTA only.
   - Comparison table renders cleanly at 1024px and stacks readably below
     768px (rotate column headers or scroll-x).
   - No fake feature names — every row reads as something a real product
     would actually offer.

## Output contract

Emit between `<artifact>` tags:

```
<artifact identifier="pricing-slug" type="text/html" title="Pricing — Product Name">
<!doctype html>
<html>...</html>
</artifact>
```

One sentence before the artifact, nothing after.

## Motion layer

`example.html` ships the reference motion layer (effects from unslop `references/library/components/effects/`, MIT):

- **Hero entrance** (`split-text.html`): headline words rise in, then subhead, billing toggle and the three tier cards fade up in order (`data-enter` with `--d` delays).
- **Billing toggle** (`scroll-stack-and-nav.html`, gliding pills): one indicator glides to the active period; buttons carry `aria-pressed`.
- **Price odometer** (`numbers.html`): switching Monthly/Yearly rolls each digit to the new per-month price (`data-monthly`, `data-yearly` on `[data-odometer]`), and the billing line underneath changes text. This is the page's one number effect: it shows the saving, so keep it.
- **Scroll reveal** (`scroll-reveal.html`): comparison table and FAQ items.
- `prefers-reduced-motion: reduce`: no entrance, no glide, digits jump straight to the value. Content is never hidden without JS: `.js` is added in `<head>`, a 2 s fallback adds `.is-entered`, and scroll-reveal only hides blocks that are still below the fold at the user's first scroll (so static and full-page screenshots show everything).
