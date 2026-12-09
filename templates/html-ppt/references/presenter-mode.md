# Presenter Mode Guide

How to build a **presenter-mode deck with full speaker notes** in the html-ppt skill.

## When to use presenter mode

**Prefer presenter mode** whenever the user's request involves any of these:

- Mentions a "**talk**", "**presentation**", "**script**", "**speaker notes**" or "**talking points**"
- Mentions "**presenter view**" or "**presenter mode**"
- Needs a "**30-minute / 45-minute / 1-hour** talk"
- Says "I'm presenting X to my team", "I'm giving a tech talk", "I have a pitch to deliver"
- Stresses "**I don't want to blank**", "**I'm worried I won't be fluent**", "**I need a teleprompter**"

If the user only wants a "static, good-looking deck" (a Xiaohongshu carousel, a product brochure, slides they won't present themselves), presenter mode is **not needed**.

## Two approaches

### ✅ Recommended: start from the `presenter-mode-reveal` template

```bash
cp -r templates/full-decks/presenter-mode-reveal examples/my-talk
```

The template already ships everything you need:
- S toggles the presenter view
- 5 themes cycle with T (tokyo-night / dracula / catppuccin-mocha / nord / corporate-clean)
- Arrow keys navigate
- Every slide has 150–300 words of sample notes
- Key hints along the bottom

Just change the content.

### 🔧 Advanced: add presenter mode to any existing template

html-ppt's **S-key presenter view is built into `runtime.js`, so every full-deck template supports it automatically**. You only need to do two things:

1. **Add an `<aside class="notes">`** (or `<div class="notes">`) at the end of each slide, with the speaker notes inside
2. **Make sure the HTML loads `assets/runtime.js`**

```html
<section class="slide">
  <h2>Your title</h2>
  <p>Content...</p>
  <aside class="notes">
    <p>What you'll say during the talk, 150-300 words...</p>
  </aside>
</section>
```

## Three hard rules for speaker notes

This is the heart of the method. An AI writing notes for the user must follow them:

### Rule 1: cues, not a script

❌ **Wrong** (reads like a script):
```
Hello everyone and welcome to today's session. Today I will be presenting the work our team has done over the past three months.
First, let us take a look at the background. Over the past three months, we encountered the following problems...
```

✅ **Right** (cues + bolded key points):
```
<p>Welcome! Today: what our team shipped in the <strong>last 3 months</strong>.</p>
<p>First the <em>background</em>: three months ago we hit <strong>three core problems</strong>:
high latency, exploding costs, poor stability.</p>
<p>Next, how we fixed each one.</p>
```

**The difference**: the right version bolds the keywords and gives transitions their own paragraph, so one glance gets you going.

### Rule 2: 150–300 words per slide

- **Under 150 words**: not enough of a cue, you stall halfway
- **Over 300 words**: you can't scan it in time
- **2–3 minutes per slide** is the most comfortable pace

### Rule 3: write the way you speak

| ❌ Written | ✅ Spoken |
|---|---|
| Therefore | So |
| The proposed solution | This fix |
| However | But / Still |
| Perform optimization | Speed it up |
| We shall | We'll / Next |
| In summary | So, in short |

**How to check**: read it aloud when you're done. It should sound like talking.

## Required HTML structure

```html
<!DOCTYPE html>
<html lang="en" data-themes="tokyo-night,dracula,corporate-clean">
<head>
  <meta charset="utf-8">
  <title>...</title>
  <link rel="stylesheet" href="../../../assets/fonts.css">
  <link rel="stylesheet" href="../../../assets/base.css">
  <link rel="stylesheet" id="theme-link" href="../../../assets/themes/tokyo-night.css">
  <link rel="stylesheet" href="../../../assets/animations/animations.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
<div class="deck">

  <section class="slide" data-title="Cover">
    <h1>Your title</h1>
    <p>Subtitle</p>
    <aside class="notes">
      <p>Notes paragraph 1 (with <strong>bolded keywords</strong>).</p>
      <p>Notes paragraph 2 (transition in its own paragraph).</p>
      <p>Notes paragraph 3 (a natural close that leads into the next slide).</p>
    </aside>
  </section>

  <!-- more slides ... -->

</div>
<script src="../../../assets/runtime.js"></script>
</body>
</html>
```

## What the presenter view shows

Pressing `S` **pops out a separate presenter window** (the original page stays as the audience view). The presenter window is **4 independent magnetic cards**:

```
 Audience window (original)    Presenter window (magnetic cards)
┌─────────────────┐   ┌─────────────────────┬──────────────────┐
│                 │   │ 🔵 CURRENT          │ 🟣 NEXT          │
│  normal slide   │   │ ━━━━━━━━━━━━━━━━━━━ │ ━━━━━━━━━━━━━━━━ │
│  fullscreen     │◄► │                     │  iframe preview  │
│                 │   │  iframe preview     │  (next slide)    │
│                 │   │  (current slide)    ├──────────────────┤
│                 │   │                     │ 🟠 SPEAKER SCRIPT│
│                 │   │                     │ ━━━━━━━━━━━━━━━━ │
│                 │   ├─────────────────────┤  [large notes]   │
│                 │   │ 🟢 TIMER            │  [scrollable]    │
│                 │   │ ⏱ 12:34   3 / 8     │                  │
│                 │   │ [← Prev][Next →]    │                  │
└─────────────────┘   └─────────────────────┴──────────────────┘
       ↑ BroadcastChannel keeps navigation in sync both ways ↑
```

Card interaction:
- **Drag the card header** (the top bar with the colored dot and title) → move the card
- **Drag the triangle handle at the bottom-right** → resize the card
- **Position and size are saved to localStorage** and restored next time
- The "Reset layout" button at the bottom restores the default arrangement

Card contents:
- 🔵 **CURRENT**: a **pixel-perfect preview** of the current slide (an iframe loads the original HTML file in `?preview=N` mode, so colors can't drift)
- 🟣 **NEXT**: next-slide preview, equally pixel-perfect
- 🟠 **SPEAKER SCRIPT**: the notes at 18px, with inline `<strong>` (bold orange), `<em>` (blue emphasis), `<code>` and so on
- 🟢 **TIMER**: a timer that never steals focus, plus navigation buttons

Two-window sync: press ← → in either window and the other follows (BroadcastChannel).

Smooth navigation: each iframe loads once, then navigation switches the visible slide via `postMessage`, **no reloads, no flicker**.

## Keyboard shortcuts (presenter mode)

| Key | Action |
|---|---|
| `S` | Open the presenter window (pops up a new window; the original stays as the audience view) |
| `←` `→` / Space / PgDn | Navigate (works inside the presenter view too) |
| `T` | Switch theme |
| `R` | Reset timer (presenter view only) |
| `F` | Fullscreen |
| `O` | Overview |
| `Esc` | Close all overlays |

## Standard two-screen workflow

1. Open `index.html` and press `S` → the presenter window pops up
2. Drag the **audience window** (the original page) to the projector / external display and press `F` for fullscreen
3. Keep the **presenter window** (the popup) on the screen in front of you
4. Press ← → in either window; both stay in sync
5. Read your notes, the next slide and the timer in the presenter window

> 💡 **Why the previews are pixel-perfect**: each preview is an `<iframe>` that loads the same deck HTML file with an extra `?preview=N` parameter. When `runtime.js` sees that parameter it renders only slide N and hides all chrome. **The iframe uses exactly the same CSS, theme, fonts and viewport as the audience view**, so color and layout always match. Outside, CSS `transform: scale()` shrinks the 1920×1080 slide to the card size, proportionally and without distortion.

> 💡 **Why there's no flicker**: after the first load the iframe stays resident. On navigation the presenter window sends `postMessage({type:'preview-goto', idx:N})` to tell the iframe to switch to slide N. The runtime.js inside the iframe just moves the `.is-active` class, **no reload, no white flash**.

## Common mistakes

### ❌ Putting notes where the audience can see them

```html
<!-- Wrong: the audience will see this text -->
<p style="font-size:12px;color:gray">
  Cover xxx here, then yyy...
</p>
```

✅ Right:
```html
<aside class="notes">
  <p>Cover xxx here, then yyy...</p>
</aside>
```

The `.notes` class is `display:none` by default and only shows in the presenter view.

### ❌ Forgetting to load runtime.js

No `<script src="../../../assets/runtime.js"></script>` = no S key, no presenter view, no navigation.

### ❌ Writing notes in formal written prose

It sounds like a robot reading aloud. **Always read it back once**.

### ❌ 50 words per slide

Not enough of a cue; you'll still blank.

### ❌ 500 words per slide

Your eyes can't scan it, so it might as well not be there.

## Standard prompt for generating notes with AI

> "For every slide, write **150-300 words** of speaker notes inside `<aside class="notes">`.
> Requirements:
> 1. Use **spoken language**, not formal writing (so / but / next, not therefore / however / in summary)
> 2. Wrap the **core keywords** in `<strong>`
> 3. Give transitions their own paragraph (1-3 sentences each)
> 4. It should sound like talking, not reading
> 5. End with a natural transition into the next slide"

## Recommended pairings

- **Themes**: `tokyo-night` (dark, first choice for tech talks), `corporate-clean` (light, business reviews), `dracula` (dark alternative)
- **Fonts**: the default Inter + JetBrains Mono (Noto Sans SC as CJK fallback), no change needed
- **Motion**: use sparingly; `fade-up` / `rise-in` feel most natural; avoid flashy ones like `glitch-in` / `confetti-burst`
- **Length**: 30-minute talk = 8–12 slides; 45 minutes = 12–16; 1 hour = 16–22
