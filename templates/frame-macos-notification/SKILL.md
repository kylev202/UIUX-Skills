---
name: frame-macos-notification
en_name: "macOS Notification Banner"
emoji: "🔔"
description: "Realistic macOS notification banner with app icon, title, and body, suited to video overlays or product teasers."
en_description: "Realistic macOS notification banner with app icon, title, and body, suited to video overlays or product teasers."
category: card
scenario: video
aspect_hint: "1920×1080 video or 480×120 banner"
featured: 41
tags: ["macos", "notification", "banner", "overlay", "frame"]
example_id: sample-frame-macos-notification
example_name: "macOS Notification · Conversion Complete"
example_format: markdown
example_tagline: "Frosted-glass banners on a crisp dune wallpaper"
example_desc: "App icon, title and two-line body, stacked and springing in; built for a video corner overlay"
example_source_url: "https://hyperframes.heygen.com/catalog"
example_source_label: "hyperframes · macos-notification"
od:
  mode: video
  surface: video
  scenario: video
  upstream: "https://github.com/nexu-io/html-anything"
  preview:
    type: html
    entry: index.html
    reload: debounce-100
  design_system:
    requires: false
  example_prompt: "Use the macOS Notification Banner template to turn my content into a realistic macOS notification banner for a video overlay or product teaser. Preserve the template's visual signature, use real content and data, and avoid lorem ipsum or placeholder images."
---

# Template: macOS Notification Banner

**Intent.** Render an announcement, message or alert as a macOS (Big Sur and later) notification banner, for a video corner overlay, a product launch teaser or a social image. Inspired by hyperframes macos-notification.

## Canvas (two uses)
- Video overlay, 1920×1080: notifications sit top right under a menu bar, on a wallpaper or a transparent surround.
- Standalone banner, 480×120, centred.

## Banner structure
- Frame: corner radius 14–18px (Big Sur standard), 480×120 (or 480×180 with a longer body), 12–16px padding.
- Background: **frosted glass**, `background: rgba(245,245,247,0.78)` + `backdrop-filter: blur(40px) saturate(180%)`; dark version `rgba(28,28,30,0.7)`.
- Border: 1px `rgba(0,0,0,0.06)` (light) / `rgba(255,255,255,0.08)` (dark), plus a 1px top highlight `rgba(255,255,255,0.5)` (light) or `0.12` (dark).
- Shadow: `0 10px 40px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.08)`.

## Content
- Left: **app icon** (38–44px, radius 9–10px, CSS gradient plus a monogram letter or a small inline SVG glyph; **no external images, no emoji**).
- Middle:
  - Top row: app name (SF Pro 13px, weight 600) and `now` or a time (12px, opacity 0.5), spread to both ends.
  - Title (13–15px, weight 600, one line).
  - Body (13px, weight 400, clamp to 2–3 lines, line-height 1.32).
- Right (optional): a small thumbnail of the thing the notification is about (a slide, a screenshot), or an action capsule such as "Open" or "Reply".

## Desktop behind it
- The wallpaper must be **crisp**: layered hard-edged shapes (inline SVG paths, each with its own gradient and a thin crest highlight) plus an SVG grain overlay. Never a flat two-stop gradient or a `filter: blur()` smear; the frosted glass only reads as glass when there is sharp detail behind it.
- A thin translucent menu bar (28px, app name, menus, Wi-Fi, battery, clock with `tabular-nums`) makes the frame believable.

## Fonts
- `-apple-system` / `SF Pro Text`, falling back to `Inter` and `system-ui`.

## Optional extras
- Stacked notifications: newest on top, older ones below, slightly dimmer. Or the classic deck look: older cards tucked behind the first (scale 0.96, opacity 0.6, translateY).
- A "Clear" chip in the corner (hidden until hover, inside `@media (hover: hover)`).

## Motion layer
- Older notifications slide in from the right first, staggered (150ms, 350ms); then the new one springs in at the top and pushes them down by exactly its own height plus the gap (`--push`, measured in JS, 92px fallback).
- Easing is a real spring via CSS `linear()` (`--spring`, about 5% overshoot); browsers without `linear()` fall back to `ease`.
- Knobs: delays on `.older:nth-of-type(n) .notif` and `.focus`, the `--spring` curve, slide distance in `@keyframes slide-in`.
- Motion is opt-in through a `.js` class on `<html>` and lives inside `@media (prefers-reduced-motion: no-preference)`, so without JS or with reduced motion the final stack simply shows.

## Design details
- Light mode uses white frost; dark mode (recommended for video) uses near-black frost.
- Icons are monograms, CSS geometry or inline SVG, never linked emoji images.
- Title and body must come from the user's content.
- Single-file HTML; `backdrop-filter` needs the `-webkit-` prefix for Safari.
