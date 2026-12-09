---
name: waitlist-page
description: |
  Pre-launch page: an image-led hero with the email form on frosted glass, then a short page
  behind it (what's coming, how the waitlist works). One CTA, one font family.
  Reads DESIGN.md for colors, typography, and layout rules.
  Best for: product launches, beta signups, early access programs, indie projects.
triggers:
  - "waitlist page"
  - "coming soon page"
  - "pre-launch landing page"
  - "email capture page"
  - "launch page"
od:
  mode: prototype
  platform: desktop
  scenario: marketing
  preview:
    type: html
    entry: example.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  inputs:
    - name: product_name
      type: string
      required: true
    - name: tagline
      type: string
      required: true
    - name: bg_expression
      type: string
      description: "CSS color expression for background (e.g., '#FDE8DF' or 'rgba(...)')."
      required: true
    - name: fg_expression
      type: string
      description: "CSS color expression for text and primary shapes (e.g., '#1A1410' or 'rgba(...)')."
      required: true
    - name: accent_expression
      type: string
      description: "CSS color expression for brand badge and highlights."
      required: true
    - name: deco_expression
      type: string
      description: "CSS color expression for card surfaces (the form inputs and the feature cards), usually white or a near-white tint."
      required: true
    - name: stripe_expression
      type: string
      description: "CSS color expression for the one vivid accent: dots and step markers on the dark band. Used sparingly."
      required: true
    - name: border_expression
      type: string
      description: "CSS color expression for input borders (e.g., 'rgba(100,50,30,0.38)' or 'color-mix(in srgb, var(--fg) 38%, transparent)'). Must be valid CSS."
      required: true
    - name: success_expression
      type: string
      description: "CSS color expression for success message. Defaults to #2D6A4F if not in DESIGN.md."
      required: true
    - name: btn_label_expression
      type: string
      description: "CSS color expression for button label text (e.g., 'rgba(255,255,255,1)' or '#fff'). Ensure WCAG AA contrast."
      required: true
    - name: ticker_bg_expression
      type: string
      description: "CSS color expression for the near-black band behind 'How the waitlist works' (e.g., '#15170F'). Must be valid CSS."
      required: true
    - name: ticker_fg_expression
      type: string
      description: "CSS color expression for text on the dark band (e.g., '#EEF0E6'). Ensure contrast."
      required: true
    - name: deco_stroke_expression
      type: string
      description: "CSS color expression for hairlines and slot stripes (e.g., 'rgba(0,0,0,0.1)'). Typically a muted foreground."
      required: true
    - name: logo_shadow_expression
      type: string
      description: "CSS color expression for logo container shadow (e.g., 'rgba(0,0,0,0.08)'). Typically a subtle foreground shade."
      required: true
    - name: logo_fg_expression
      type: string
      description: "CSS color expression for logo text/initials (e.g., 'rgba(255,255,255,1)' or '#fff'). Ensure contrast against accent."
      required: true
    - name: logo_mark
      type: string
      description: "Text initials are HTML-escaped by default. Inline SVG is allowed only after strict allowlist-based sanitization (removing scripts, event handlers, foreignObject, and external references); unsafe input falls back to escaped text."
      required: false
    - name: display_font_url
      type: string
      description: "Font name with spaces encoded as '+' (e.g., 'Instrument+Sans'). One family per page: pass the same value as body_font_url unless the brand truly needs two."
      required: true
    - name: display_font_css
      type: string
      description: "Font name as it appears in CSS (e.g., 'Instrument Sans'). Same family as body_font_css by default. Already quoted if needed; no extra quotes in template."
      required: true
    - name: body_font_url
      type: string
      description: "Body font name with spaces encoded as '+' (e.g., 'DM+Sans', 'IBM+Plex+Serif'). Used in Google Fonts URL."
      required: true
    - name: body_font_css
      type: string
      description: "Body font name as it appears in CSS (e.g., 'DM Sans', 'IBM Plex Serif'). Already quoted if needed; no extra quotes in template."
      required: true
  outputs:
    primary: index.html
  capabilities_required:
    - file_write
  example_prompt: "Make a waitlist page for a design tool, with a calm photo hero, a custom logo and one call-to-action."
---

# Waitlist Page Skill

Pre-launch pages are your first handshake with future users. This skill builds a focused, honest entrance: your brand identity, what you're making, one clear path to join the early list. No artificial scarcity, no fake countdown, no inflation tactics—just a clean, mobile-first vessel for genuine interest.

## Workflow

### Preflight: Load hardened template and brand foundation

0. **Load the brand identity** — Read `DESIGN.md` for the color system, font pairing, and spatial rules. This is your foundation. A waitlist page lives or dies by consistency with the brand it represents. If `DESIGN.md` is missing, ask the user to provide one before you proceed.
1. **Read and copy the reusable template** — Read `assets/template.html`. This template is the hardened seed for all outputs. Copy it to `index.html` as your base. Do not write HTML from scratch or deviate from this structure. The template has all required layout, form structure, decorations, focus styles, and accessibility scaffolding baked in.

### Steps: Token replacement with validation and escaping

2. **Map tokens from inputs** — For each placeholder in the template (e.g., `{{PRODUCT_NAME}}`, `{{BG_EXPRESSION}}`, `{{BORDER_EXPRESSION}}`, `{{LOGO_MARK}}`), follow the replacement rules below:
   - **Text tokens** (`{{PRODUCT_NAME}}`, `{{TAGLINE}}`): HTML-escape `<`, `>`, `&`, `"`, `'` before insertion into HTML text nodes or attribute values.
   - **HTML tokens** (`{{LOGO_MARK}}`): If using text initials, HTML-escape them by default. If using inline SVG, you must strictly sanitize it using an allowlist: strip `<script>` tags, event handlers (`on*`), `<foreignObject>`, external refs (`href`, `xlink:href`, `url()`), and any disallowed attributes/elements before insertion. If the SVG cannot be safely sanitized, fallback to escaped text initials. Never emit raw, unsanitized arbitrary HTML. Ensure any SVG scales cleanly within its container.
   - **Color expression tokens** (`{{BG_EXPRESSION}}`, `{{FG_EXPRESSION}}`, `{{ACCENT_EXPRESSION}}`, `{{DECO_EXPRESSION}}`, `{{STRIPE_EXPRESSION}}`, `{{SUCCESS_EXPRESSION}}`, `{{BORDER_EXPRESSION}}`, `{{BTN_LABEL_EXPRESSION}}`, `{{TICKER_BG_EXPRESSION}}`, `{{TICKER_FG_EXPRESSION}}`, `{{DECO_STROKE_EXPRESSION}}`, `{{LOGO_SHADOW_EXPRESSION}}`, `{{LOGO_FG_EXPRESSION}}`): Must strictly adhere to an explicit color grammar (`#hex`, `rgb`/`rgba`, `hsl`/`hsla`, `oklch`, or `color-mix()` using only local variables). Hard reject any input containing `;`, `{}`, `<`, `>`, comments (`/*`), `@`, `url(`, or external refs to prevent CSS injection. Do not wrap in `#` or add extra quotes. Examples: `rgba(196, 169, 154, 0.38)`, `color-mix(in srgb, var(--fg) 38%, transparent)`, `#FDE8DF`. Insert as-is into `:root` CSS variables. Derive `--success` from DESIGN.md if present; otherwise use the allowed fallback `#2D6A4F` only.
   - **Font name tokens** (`{{DISPLAY_FONT_CSS}}`, `{{BODY_FONT_CSS}}`): These are CSS font-family values, already quoted if they contain spaces (e.g., `'DM Sans'`, `Syne`). Insert as-is into `--font-display` and `--font-body` declarations; do NOT add extra quotes.
   - **Font URL tokens** (`{{DISPLAY_FONT_URL}}`, `{{BODY_FONT_URL}}`): Spaces must be encoded as `+` for the Google Fonts URL (e.g., `DM+Sans`, `IBM+Plex+Serif`). Validate the URL is well-formed before insertion.
3. **Verify token mapping rules** — All color tokens are now in CSS variables:
   - `--bg` = `{{BG_EXPRESSION}}` (e.g., `#FDE8DF`)
   - `--fg` = `{{FG_EXPRESSION}}` (e.g., `#1A1410`)
   - `--accent` = `{{ACCENT_EXPRESSION}}` (brand badge)
   - `--deco` = `{{DECO_EXPRESSION}}` (card and input surface)
   - `--deco-stripe` = `{{STRIPE_EXPRESSION}}` (the vivid accent: dots on the dark band)
   - `--input-border` = `{{BORDER_EXPRESSION}}` (full CSS expression with opacity)
   - `--success` = `{{SUCCESS_EXPRESSION}}` or `#2D6A4F` fallback
   - `--btn-label` = `{{BTN_LABEL_EXPRESSION}}` (button text color for contrast)
   - `--ticker-bg` = `{{TICKER_BG_EXPRESSION}}` (near-black band; the name is kept from the old ticker for compatibility)
   - `--ticker-fg` = `{{TICKER_FG_EXPRESSION}}` (text on the band)
   - `--deco-stroke` = `{{DECO_STROKE_EXPRESSION}}` (hairlines, typically 10% of the foreground)
   - `--logo-shadow` = `{{LOGO_SHADOW_EXPRESSION}}` (logo container shadow, subtle foreground shade)
   - `--logo-fg` = `{{LOGO_FG_EXPRESSION}}` (contrasting text color for logo initials)
3b. **Remove the preview defaults** — `assets/template.html` starts its `<style>` with a block of `@property --… { syntax: '<color>'; initial-value: … }` rules. They only exist so the raw seed renders styled in previews while the `{{…_EXPRESSION}}` tokens are unfilled (an unfilled token is not a valid colour, so the browser falls back to `initial-value`). After filling the tokens, delete that block and the `html { font-family: … }` line under it from `index.html`; leaving it would put hex values that are not in DESIGN.md into the output.
3c. **Fill the page behind the hero** — the template also holds `[REPLACE]` slots (fine print, the "What's coming" statement and three cards, the product-preview slot, steps 2 and 3, the footer year and contact line). Fill them from the brief with real facts only; delete a card, the preview slot or a step rather than inventing content. These sections stay non-interactive: the form is still the only CTA.
3d. **Set the hero image** — the template's `<img class="hero-media">` points at `meadow-hills.jpg` in `templates/website-library/backgrounds/`. Use the brand's own photo first; otherwise pick a light background from that library whose `index.json` text zone is top or centre (copy it next to `index.html`, fix the `src`, keep the licence comment). Keep the headline and tagline in the clear area; the radial scrim behind them is tuned for a light sky, so re-check contrast on a different image.
4. **Responsive layout** — The template includes mobile-first scaling:
   - 375px: fields stack, logo shrinks to 40px, the hero frame tightens to an 8px margin, cards and steps go to one column, no horizontal scroll.
   - 768px: comfortable two-column breathing room.
   - 1440px+: centered layout with generous whitespace.
   - Verify all text remains readable and the email input + button are fully visible (no clipping) at 375×667 and 390×844.

### Validation: Run hardened quality gates before emitting

5. **Run the quality checklist** — Read `references/checklist.md`. Validate every **P0 gate** before emitting:
   - Exactly one CTA (email form)
   - No countdown timer, no fake social proof, no emoji, no looping marquee
   - No horizontal scroll at 375px
   - Email input has `type="email"` and `required`; first name has no `required`
   - Form does NOT use `novalidate`; JS uses `checkValidity()` guard
   - Success message has `role="status"` or `aria-live="polite"`
   - All colors from DESIGN.md or allowed fallback; **no invented hex values**
   - All user text is HTML-escaped; color tokens adhere to strict grammar; fonts are URL-encoded
   - **Pass P0 or do not emit.** If any P0 gate fails, ask the user or fix the token mappings and try again.
6. **Verify P1 gates** for quality submission (recommended):
   - Hover and active states on submit button
   - Form validation with clear feedback
   - Entrance motion respects `prefers-reduced-motion: reduce`
   - All interactive elements have visible focus styles (input:focus includes `outline`)
   - Tab/Enter keyboard support
   - WCAG AA contrast for body text (≥4.5:1) and button label (≥4.5:1)
   - Logo alt/aria-label present; hero image is decorative (`alt=""`)
   - `<html lang="">` is set

### Output

7. **Emit clean HTML** — Single file, CSS inlined, SVG for graphics. Mark interactive elements with `data-od-id` (hero, headline, form, logo, about, how-it-works, footer) so agents can customize without parsing.

## Quality gates

This skill enforces a hardened, template-based workflow to ensure compliance. **You must follow this execution path; deviating from the template disqualifies the output.**

**Mandatory template-based execution:**
- Read `assets/template.html` as your base; do not write HTML from scratch.
- Copy it to `index.html`, replace the `{{PLACEHOLDER}}` tokens with validated/escaped values, fill or delete the `[REPLACE]` slots (step 3c) and set the hero image (step 3d). Change nothing else.
- Run every P0 gate in `references/checklist.md` before emitting; if any fail, fix and re-validate.

**P0 gates (must pass):**
- Single CTA: Email form is the only interactive element. No nav, no secondary buttons, no social links.
- Logo placement: top-left of the hero frame, matches DESIGN.md accent color, scales down on mobile (48px → 40px).
- Color consistency: Every color from DESIGN.md palette. Only allowed hardcoded exception: `#2D6A4F` for `--success`.
- No anti-patterns: No countdown timer, no fake social proof, no emoji icons, no lorem ipsum.
- Content integrity: Headline and copy tie directly to `product_name` and `tagline` inputs—no filler copy.
- Mobile fit: No horizontal scroll at 375px. Email input and submit button are fully visible (no clipping) at 375×667 and 390×844. Vertical overflow is scrollable, not hidden.
- Typographic discipline: one font family (display and body tokens get the same family by default). Hierarchy from size and weight; two-tone only in the hero headline.
- Form structure: Two fields with visible labels (first name optional, email required), `checkValidity()` guard, inline error that says how to fix the address (the `invalid` event swaps the browser bubble for it; no `novalidate`), a busy state on the button, success message with `role="status"` that replaces the form.
- Token escaping: All user-supplied text HTML-escaped; color tokens adhere to strict grammar and contain no unsafe characters (`;`, `{}`, `<`, `>`, `/*`, `@`, `url(`); font names are URL-encoded; `{{LOGO_MARK}}` is escaped text initials or strictly sanitized inline SVG (no scripts, no event handlers, no foreignObject, no external hrefs).

**P1 gates (should pass for quality submission):**
- Hero section visually distinct and above-the-fold.
- Email submit button has hover and active states.
- Form validation provides clear feedback.
- Page scrollable (not clipped) at all mobile viewports; CTA visible without scroll.
- Entrance motion removed under `prefers-reduced-motion: reduce`.
- All interactive elements have visible focus styles (outline, not just outline:none).
- Keyboard: Tab reaches each form field; Enter submits.
- WCAG AA contrast: Body text ≥4.5:1, button label ≥4.5:1.
- Logo alt/aria-label present; decorative hero image has `alt=""` and `aria-hidden`.
- `<html lang="">` set to correct language code.

**Imagery and style (Kyle's Dec 2026 board):**
- The hero is one large rounded image frame (32px radius, 12px margin). The image leads; no code-drawn decoration (no perspective grids, arcs, stripes or tickers).
- The form sits on a frosted glass panel over the image: translucent fill, backdrop blur, 1px light border, soft wide shadow. Black pill submit with a round arrow chip.
- Below the hero: "What's coming" (dot label, plain heading, paragraph, optional preview slot, three even cards), then one near-black band with three steps, then a one-line footer. Every section opens with a dot label, then a plain heading.
- Muted, natural palette with one vivid accent used only for small dots. No gradient spans more than 20% of the viewport.

## Output

**Only emit after all P0 gates in `references/checklist.md` pass.**

Emit the artifact between tags:

```
<artifact identifier="waitlist-id" type="text/html" title="Coming Soon — {{PRODUCT_NAME}}">
<!doctype html>
<html lang="en">
...
</html>
</artifact>
```

One line of description above the artifact; nothing below.

**Post-emission:** If the user asks for changes, update the index.html in-place and re-run the P0 checklist gates before emitting the next version. Do not skip validation on iterations.

## Motion layer

Both `example.html` and `assets/template.html` carry the same motion layer (patterns from unslop `.claude/skills/unslop/references/library/components/effects/`, MIT). One easing (`--ease`), three durations (`--t1` 160ms presses, `--t2` 240ms chip arrow, `--t3` 800ms entrances). Keep it:

- **Hero entrance:** the image settles once (scale 1.04 to 1), then the two headline lines (`--d: 120ms`, `220ms`), the tagline (`360ms`) and the form panel (`480ms`) rise in.
- **Feedback:** the submit button shows a spinner while busy; the success panel rises in and takes focus; the inline error appears beside the field.
- No looping effects. The old COMING SOON ticker was removed.
- `prefers-reduced-motion: reduce`: no entrance, everything visible at once. Content is never hidden without JS: `.js` is added in `<head>` and a 2s fallback adds `.is-entered`.
