---
name: email-marketing
description: |
  A brand product-launch email: masthead with wordmark, a product stage (podium
  image from the background library with a labelled product cut-out slot), a
  two-tone headline, body copy, one pill CTA, a specs grid and a near-black
  footer. Email-safe HTML: 600px table layout, inline styles, Outlook VML
  fallback, web-safe font fallbacks, no JS. Use when the brief asks for an "email", "newsletter blast",
  "MJML", "product launch email", or "email template".
triggers:
  - "email"
  - "email template"
  - "newsletter"
  - "email blast"
  - "product launch email"
  - "mjml"
od:
  mode: prototype
  platform: desktop
  scenario: marketing
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  example_prompt: "Design a launch email for a sporty running shoe brand — masthead, hero, big headline lockup, specs grid, CTA."
---

# Email Marketing Skill

Produce a single HTML email for a product launch: centered, single column, one big idea, one CTA.
The reference is `example.html` (Kestrel "Axis Pro" launch). Match its structure and its rules.

## Look (Kyle's Dec 2026 style, adapted for email)

- **Imagery leads.** The hero is a product stage: a podium photo from
  `templates/website-library/backgrounds/` (read its `index.json`: pick a `kind: "podium"` image
  whose palette fits the brand, put the headline in its `textZone` with its `ink`). The product
  itself is a **labelled slot** (dashed box: "Product cut-out, name, colourway, transparent PNG,
  size") sitting on the podium, until the user supplies a cut-out lit from the same side.
  Never draw the product in SVG, CSS or divs.
- **One rounded container** (24px) on a tinted page, hero image inset 12px with a 16px radius,
  spec cards 16px, chips 12px, pills fully round.
- **One font family** (a clean grotesk, Manrope in the example) with `'Helvetica Neue', Helvetica,
  Arial, sans-serif` fallbacks. Sentence case. Hierarchy from size and weight only.
- **Two-tone headline in the hero only:** the product name in ink, the benefit line in a darker
  tone of the stage palette (check 3:1 at large size on the area behind it). Section headings are plain.
- **Muted palette plus one accent.** Sand / stone / taupe neutrals, near-black ink, and one vivid
  accent (ember in the example) used at most twice: a colourway dot on the stage chip, and nowhere
  else unless it means something.
- **Every section opens with a small dot label, then the heading** ("● Specifications · women's").
- **Pill CTA with a round arrow chip:** black pill, white circle holding →. One primary CTA only;
  a secondary text link below it is allowed.
- **Near-black footer band** with wordmark, postal address, unsubscribe and preferences links.
- No skewed or italic emphasis words, no mono micro-labels, no filler badges ("EST · 2024"), no em dashes.

## Workflow

1. Read the active DESIGN.md if one is injected; its brand wins over the defaults above.
2. Pick the brand and product from the brief: a real wordmark, product name, one benefit line and
   real specs. If a fact is missing, ask or leave a clearly marked slot. Do not invent proof.
3. Pick the stage image from the background library (match palette and mood). Note its licence
   (unknown: internal use only) in an HTML comment.
4. Build, in order, inside a 600px column:
   - Preheader (hidden inbox preview text) and a utility row with "View in browser".
   - Masthead: wordmark left, three text links right, each padded to a 44px tap target.
   - Hero stage: `<td background=… style="background-image…; background-size:cover">` with a VML
     `v:rect`/`v:fill` fallback for Outlook and a solid `bgcolor` from the image palette. Fixed row
     heights place the headline on the wall and the product slot on the podium; check both at 600
     and 390px. A frosted chip (semi-transparent white, no backdrop-filter) bottom-left with the colourway.
   - Story: dot label, 2 to 3 sentence paragraph (max ~60ch), the pill CTA, an optional text link.
   - Specs: dot label, plain heading, 2×2 grid of cards (big number, small unit, one-line label).
   - Footer band, then a one-line "why you got this" note.
5. Write one HTML document:
   - Tables with `role="presentation"`, inline styles on every element; the `<style>` block holds only
     the font-face, resets, focus ring and the `max-width: 620px` mobile rules (stack spec cards,
     24px gutters, headline 36px). The email must still work if a client strips `<style>`.
   - No JS, no flex or grid, no `aspect-ratio`, no external CSS.
   - Images: relative paths only in the template preview. For a real send, host every image and
     use absolute https URLs; say so in the comment.
   - `data-od-id` on the email, masthead, hero, headline, article, CTA, specs and footer.
6. Self-check:
   - Reads top to bottom in 8 to 10 seconds; one CTA; accent used at most twice.
   - At 390px nothing wraps badly (the CTA pill stays one line, spec cards stack).
   - Text contrast at least 4.5:1 (3:1 for the large headline tone), links underlined, targets 44px.
   - No div-built product, no placeholder brand names like "Brand" or "Sport Test".

## Motion

None. Email clients strip or ignore animation; the only interactive state is a CTA hover colour
for clients that support `<style>`.

## Output contract

Emit between `<artifact>` tags:

```
<artifact identifier="email-slug" type="text/html" title="Email · Subject line">
<!doctype html>
<html>...</html>
</artifact>
```

One sentence before the artifact, nothing after.
