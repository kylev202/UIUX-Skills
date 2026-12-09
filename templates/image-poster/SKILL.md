---
name: image-poster
description: |
  Single-image generation skill for posters, key art, and editorial
  illustrations. Defaults to gpt-image-2 but is provider-agnostic — the
  same workflow drives Flux, Imagen, or Midjourney via the active
  upstream tooling. Output is one or more PNG/JPEG files saved to the
  project folder.
triggers:
  - "poster"
  - "key art"
  - "illustration"
  - "image"
  - "cover art"
od:
  mode: image
  surface: image
  scenario: design
  preview:
    type: html
    entry: example.html
  design_system:
    requires: false
  example_prompt: |
    Exhibition poster for "Bent oak", a show of steam-bent furniture:
    one hard crop of curling oak veneer in the top right, a huge
    grotesk title flush left, dates in red, small meta blocks on a
    six-column grid. Ink, grey and one red on off-white.
---

# Image Poster Skill

Produce **one** finished image asset per turn unless the user asks for
variations. Image generation rewards a tight, structured prompt: your
job is to assemble that prompt from the user's brief, then dispatch.
When the poster carries words, generate the image clean and set the type
yourself on a grid (Step 3), because image models letter badly.

## Resource map

```
image-poster/
├── SKILL.md         ← you're reading this
└── example.html     ← a finished Swiss-grid poster: one cropped image + set type
```

## Workflow

### Step 0: Read the project metadata

The active project carries `imageModel`, `imageAspect`, and (optional)
`imageStyle` notes. Use them as the upstream model, canvas and style
anchor; only ask the user to fill them in if they're marked `(unknown
— ask)`.

### Step 1: Decide the reading order, then compose the prompt

Before writing a prompt, decide what reads first, second and third
(usually: the image or the title, then the title or image, then dates
and place). One focal point. Then plan the image in this order:

1. **Subject and crop.** A real subject from the brief (the object, the
   place, the person), cropped hard: fill the frame with the most
   telling part, not the whole object floating in space. Never an
   abstract silhouette or generic shapes standing in for the subject.
2. **Lighting and mood.** Natural or studio light, one direction, one
   colour mood.
3. **Palette.** Hex anchors from the brand; otherwise neutrals plus one
   accent.
4. **Camera / lens.** Only when photographic realism is wanted.
5. **What to avoid.** No text, letters or logos in the image, no extra
   fingers, no glossy 3D blobs, no purple nebula, no "AI art" sheen.

Without a generator (or for drafts), use a photo from
`templates/website-library/backgrounds/` (read its `index.json`: focal
point, tone, palette; licence unknown, internal drafts only) and crop it.

### Step 2: Dispatch via the media contract

Use the unified dispatcher; do **not** call upstream provider APIs by
hand. Run from your shell tool:

```bash
"$OD_NODE_BIN" "$OD_BIN" media generate \
  --project "$OD_PROJECT_ID" \
  --surface image \
  --model "<imageModel from metadata>" \
  --aspect "<imageAspect from metadata>" \
  --output "<short-descriptive-name>.png" \
  --prompt "<the full assembled prompt from Step 1>"
```

The command prints one line of JSON: `{"file": {"name": "...", ...}}`.
The daemon writes the bytes into the project folder; the FileViewer
picks it up automatically.

### Step 3: Set the type (posters with words)

Lay the poster out in HTML like `example.html` and render it to PNG at
the exact aspect (for 3:4, 1200×1600: open it at that width and
screenshot the `.poster` element). Swiss rules:

- **Grid.** Six columns, a 5% outer margin, one gutter. Every element
  starts on a column line and shares an edge with something else: the
  image's left edge with a column, the dates' baseline with the image's
  bottom edge, the footer columns with the meta blocks.
- **Headline.** One grotesk family (the example uses Inter Tight, from
  `website-library/01/fonts/`), set flush left with a ragged right,
  bold, tight tracking, 5 to 10 times the body size. Sentence case.
- **Image.** One image, cropped boldly, allowed to bleed off one or two
  edges. Never two images.
- **Colour.** Ink, one grey and paper, plus one strong accent (red,
  blue or lime) used for one job (the example: the dates). Text at
  4.5:1 or better; check it still works in greyscale.
- **Meta.** Two or three small blocks locked to the grid: venue, dates,
  hours, URL. Sentence case, no tracked capitals, no mono, no
  middle-dot strips, no serif or italic accent words.
- **White space** is part of the layout; remove anything that does not
  carry information.
- Size everything in container units (`cqw`) so the poster renders the
  same at any preview width.

Final check: squint (does the focal point read first?), greyscale,
thumbnail size, and the grid edges.

### Step 4: Hand off

Reply with a one-paragraph summary of the prompt you used and the
filename returned by the dispatcher (e.g. *I generated `hero-poster.png`
with `gpt-image-2` at 3:4.*). Do **not** emit an `<artifact>` tag.

## Hard rules

- One image per turn unless asked for variations.
- Honor `imageAspect` exactly: the upstream cost is the same, and
  matching the aspect avoids a re-render.
- No typography inside the generated image. Real copy, set in Step 3,
  beats lorem and beats model lettering.
- Save every render: never describe an image without producing the
  file. The user expects something to open in the file viewer.
- Social sizes: 1080×1080, 1080×1350, 1080×1920 (keep text out of the
  top and bottom 250px on 9:16).
