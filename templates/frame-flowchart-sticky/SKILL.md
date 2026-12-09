---
name: frame-flowchart-sticky
en_name: "Sticky Flowchart Frame"
emoji: "📝"
description: "SVG curve connectors, sticky-note nodes, and cursor interaction with a whiteboard-brainstorm feel."
en_description: "SVG curve connectors, sticky-note nodes, and cursor interaction with a whiteboard-brainstorm feel."
category: video
scenario: operations
aspect_hint: "1920×1080 (16:9)"
featured: 45
tags: ["flowchart", "diagram", "sticky", "whiteboard", "frame"]
example_id: sample-frame-flowchart-sticky
example_name: "Sticky Flowchart · User Onboarding"
example_format: markdown
example_tagline: "SVG curves + four-colour sticky notes"
example_desc: "Six-node onboarding flow with handwritten type on whiteboard paper"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · flowchart"
od:
  mode: video
  surface: video
  scenario: operations
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the Sticky Flowchart Frame template to turn my content into a whiteboard-brainstorm frame with SVG curve connectors, sticky-note nodes, and cursor interaction. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

[Template: Sticky Flowchart Frame]
[Intent] Draw a process, system or workflow as a whiteboard covered in sticky notes. Good for onboarding videos, operations walkthroughs and system architecture explainers. Inspired by hyperframes flowchart.

[Canvas] 1920×1080, laid out as a fixed stage (`width:1920px; height:1080px`) scaled to fit the viewport with `transform: scale(min(innerWidth/1920, innerHeight/1080))`, with a CSS fallback scale if JS never runs. Notes and the connector SVG share the same 1920×1080 coordinate space (`viewBox="0 0 1920 1080"`, never `preserveAspectRatio="none"`), so arrows always meet their notes at any window size. Background: cream whiteboard paper `#f4ede1` or cool grey whiteboard `#f0f2f4`, with a very faint grid `rgba(0,0,0,0.04)` for the whiteboard feel. Put the background on `body` so the letterbox around the stage matches.

[Nodes (sticky notes)]
- Each node = one sticky note about 260px wide (content box) and 180px+ tall, with 4 colours spread across the flow: yellow `#fcd34d` / peach `#fca5a5` / mint `#a7f3d0` / sky `#a5b4fc`.
- Notes have slight, uneven rotation (`--r` of about ±2deg used in `transform: rotate(var(--r))`), a shadow like `0 8px 18px rgba(0,0,0,0.12)`, and a tape strip across the top.
- Node content: a number or single-line SVG icon + a large handwritten title (about 32-36px at 1920) + one line of description (about 20px). No emoji as icons.
- Node fonts: handwritten faces such as `Kalam` / `Caveat` / `Patrick Hand`. Add a handwritten CJK face (e.g. `LXGW WenKai Screen`) only when the user's content is in Chinese.

[Connectors (SVG)]
- Connect nodes with Bezier `<path>` curves: stroke `#2a2a2a`, width 2.5-3, `stroke-linecap: round`, solid, or `stroke-dasharray: 8 6` (dashed = conditional branch).
- Arrowheads via `marker-end`: small black triangles. End every path just outside the target note's edge, so the head is never hidden under the note.
- Complex flows can loop or branch: one node with 2 outgoing paths (fork), or 2 paths into one node (merge). Short handwritten labels ("no CLI?", "rescan") can sit beside dashed paths.

[Optional interaction]
- Top caption (mono, uppercase): "FLOW · MIGRATION · 2026".
- Hover on a node: lift the shadow + scale 1.05 with a CSS transition on `transform` and `box-shadow` (inside `@media (hover:hover)`; no transition under `prefers-reduced-motion`).
- A decorative collaborator cursor (inline SVG arrow + name tag) floating beside one node, like a Figma multiplayer cursor.

[Design details]
- At least 5 nodes, at most 12.
- Don't centre-align every node; keep a casual, stuck-on-by-hand feel, but make sure connectors are clear and never cross.
- Never: full-screen dark backgrounds, neon colours, corporate dashboard style.
- Node text must not use Inter or serifs; it has to feel handwritten.
- Single-file HTML, no external icon libraries (use inline SVG).
- Always use the user's real process; node text comes straight from their input.
