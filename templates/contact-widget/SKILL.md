---
name: "contact-widget"
description: "Self-contained floating chat widget with welcome screen, social links, meeting button, and message input. Single HTML file, zero dependencies."
triggers:
  - "contact widget"
  - "chat widget"
  - "floating chat"
  - "live chat widget"

od:
  mode: "prototype"
  platform: "desktop"
  scenario: "engineering"
  preview:
    type: "html"
    entry: "example.html"
    width: 420
    height: 640
    reload: "debounce-300"
  design_system:
    requires: false
  inputs:
    - name: primary_color
      type: string
      default: "#211A15"
    - name: agent_name
      type: string
      default: "Assistant"
    - name: greeting
      type: string
      default: "Hello! How can I help you today?"
    - name: is_available
      type: boolean
      default: true
    - name: social_telegram
      type: string
      default: ""
    - name: social_whatsapp
      type: string
      default: ""
    - name: social_instagram
      type: string
      default: ""
    - name: meeting_url
      type: string
      default: ""
    - name: offline_message
      type: string
      default: "We're currently offline. Leave a message and we'll get back to you!"
  outputs:
    primary: example.html
  example_prompt: "Create a contact widget for my portfolio site. Primary color #211A15, agent name 'Alex', greeting 'Hello, thanks for stopping by. Ask about a commission or anything on the site.', show Telegram and WhatsApp links."
---

# Contact Widget

## What this skill produces

A single self-contained HTML file with a floating chat widget, shown on a believable host page:

1. **Chat bubble**: fixed bottom-right, 60px, `primary_color` fill, line chat icon that cross-fades to a close icon
2. **Header**: monogram avatar with a presence dot, name, status line in words ("Online, usually replies within an hour"), 44px close button
3. **Thread**: the greeting arrives as the agent's first message with a timestamp; sent messages show "Sending", then "Delivered, 2:16 pm", or "Not sent" with a Retry button
4. **Suggested prompts**: two or three pill chips that send a ready question; they hide after the first message
5. **Meeting card**: optional "Book a 20-minute call" row with a calendar icon and a round accent arrow chip, linked to `meeting_url`
6. **Social links**: "Or message on" plus 44px round buttons for the links the user provides, brand marks drawn in one colour
7. **Composer**: auto-growing textarea with a hidden label, Enter to send, Shift+Enter for a new line, round send button that is `aria-disabled` until there is text
8. **Offline form**: name, email, message when `is_available=false`, validated on submit with fix-it errors, input kept, focus on the first problem, then a confirmation
9. **Mobile**: under 600px the panel spans the width as a sheet and starts closed so the host page shows

Output is **pure front-end**. No tracking, no phone-home, no required external services. Works offline once loaded.

## Design direction

Kyle's Dec 2026 product style: a frosted panel over real imagery, muted natural palette, one accent.

- **Host page**: never placeholder text. Build a short, believable page for the user's business (pill nav,
  a split hero with a real photo or a background from `templates/website-library/backgrounds/`, a work
  grid with labelled photo slots, a dark CTA band, a footer). Place the hero image on the right so the
  open widget sits over it. Site CTAs can open the widget with a prefilled message (`data-cw-open`).
  Background licence is unknown: say so in an HTML comment and keep it to internal use.
- **Panel**: 384px, 28px radius, frosted (`rgb(250 247 242 / .86)`, `backdrop-filter: blur(24px)`, a 1px
  light inner ring and a wide soft shadow). Keep the fill opaque enough that text passes 4.5:1 over any photo.
- **Type**: one grotesk for page and widget (Albert Sans woff2 from `templates/website-library/07-kissa-teahouse/fonts/`), 15–16px.
- **Colour**: warm neutrals, ink `#211A15` as `primary_color`, one accent (copper `#B4643A`) only on the
  round arrow chips. Status uses a dot plus words. No purple gradients, no brand-blue header, no
  decorative circles.
- **Icons**: one line set (Lucide paths, 1.75 stroke) with `viewBox="0 0 24 24"`; no emoji anywhere,
  including the greeting.
- **Radius**: 28 panel / 18 cards / pill for chips, fields and buttons. Targets are 44px.
- All widget tokens start with `--cw-` so the widget can be lifted into any site.

## Motion layer

Shipped in `example.html`:
- **Open/close:** the panel springs out of the bubble (`transform-origin: bottom right`, 460ms
  `cubic-bezier(.2,1.2,.3,1)`, scale 0.92 + 14px + 4px blur). Closing is shorter and quieter (180ms ease-in).
  Escape closes it and returns focus to the bubble.
- **First paint:** the panel pops once (`.cw-enter`), then the header, thread, prompts, meeting card and
  composer rise in 60–80ms steps. Without JS the panel is simply open.
- **Bubble icon:** chat and close icons cross-fade with a quarter turn (scale 0.25 to 1, blur 4px to 0).
  `aria-expanded` and `aria-label` track the state.
- **Messages:** a sent message springs up from its own side. A three-dot typing indicator (about 1s) is
  then replaced by a local receipt from the agent. Wire your backend in `deliver()`; the receipt is UI-only.
- **Host page:** the hero photo settles once (scale 1.05 to 1) and sections below use the scroll reveal from
  unslop's `effects/scroll-reveal.html`. Arrow chips turn 45° on hover.
- **Safety:** reduced motion keeps only short opacity fades; content is visible without JS.

## Inputs

The skill accepts these parameters from the user:

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `primary_color` | color | `#211A15` | Drives the bubble, send button, sent messages and the offline submit |
| `agent_name` | string | `Assistant` | Displayed in header greeting |
| `greeting` | string | `Hello! How can I help you today?` | Subtitle in header |
| `is_available` | boolean | `true` | Online status; `false` shows offline form |
| `social_telegram` | string | _(empty)_ | Telegram link — omitted if empty |
| `social_whatsapp` | string | _(empty)_ | WhatsApp link — omitted if empty |
| `social_instagram` | string | _(empty)_ | Instagram link — omitted if empty |
| `meeting_url` | string | _(empty)_ | Booking URL (Calendly, Cal.com, etc.) — omitted if empty |
| `offline_message` | string | `We're currently offline. Leave a message and we'll get back to you!` | Shown when `is_available=false` |

## Workflow

1. Ask the user for: primary color, agent name, greeting text, online/offline state, which social links to show, optional meeting URL
2. Generate one HTML file with all provided values inlined as literals (no template engine, no `{{ }}` placeholders in the output)
3. Open the widget panel by default on first paint so the preview is useful (closed on phones), and build a real host page around it
4. **Do not** add any `<script src="…">` pointing to third-party SDKs unless the user explicitly asks for backend integration. The output must run from disk with zero network calls beyond the Google Fonts CSS.

## Backend integration (optional, user-driven only)

The generated widget is a UI artifact and ships **zero vendor code by default**. The bubble, panel, social links, and meeting button all work out of the box without any backend. Only the message input needs wiring if the user wants two-way conversations.

If the user explicitly asks to wire the message input to a real backend, offer these in order of escalating commitment:

### Tier 1 — No backend (default)
The widget already works as a contact surface via social links + meeting URL. Leave it as-is.

### Tier 2 — One-shot messages, no chat history
- **`mailto:` fallback** — replace the `send` handler with `window.location.href = 'mailto:you@example.com?subject=...&body=' + encodeURIComponent(text)`. Zero infra, but the visitor's mail client opens.
- **Own `/api/contact` endpoint** — `fetch('/api/contact', { method: 'POST', body: JSON.stringify({ text }) })`. The user owns delivery (SendGrid, Resend, their own SMTP, a Notion/Airtable webhook, etc.).

### Tier 3 — Real-time chat (visitor ↔ agent, history, typing, presence)
This needs an IM/chat SDK. Any of the following work; pick whichever fits your stack:

- **Knocket** — https://trtc.io/solutions/knocket (drop-in, free)
- **Crisp** — https://crisp.chat
- **Tawk.to** — https://tawk.to
- **Chatwoot** (self-hosted) — https://chatwoot.com
- **Intercom** — https://intercom.com

Do not auto-inject any `<script>` into the generated output — only add backend integration if the user explicitly opts in.
