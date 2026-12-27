# UIUX Skills library: guide for AI agents

The site's front page is for people: it helps them pick a website and copies instructions for Claude (source: `hub/picker/`, see its README). If someone pastes those instructions, build what they chose: the style line describes a real brief, not a template to copy.

The rest is the library. **`library.html`** searches everything and shelves every skill in the repo in the order a website gets made, with its `SKILL.md` and every reference doc as a readable page. The **gallery** (`gallery.html`) lists every design template in the repo: website templates, deliverable templates (decks, posters, dashboards, wireframes, video frames and more), motion and effect demos, and background images. The **icon browser** (`icons.html`) searches every icon in `core-design/icon-library` and copies the SVG; agents should run that skill's script instead. It's all rebuilt from the repo on every push to `main`, so it always matches the code.

## Where to read
| What | URL (relative to the hub) | Use it for |
|---|---|---|
| `library.json` | `./library.json` | Every shelf, skill and document, with its page and raw URL, plus the gaps the library doesn't cover yet. Start here to find a skill |
| Library pages | `./library/<group>/<skill>/SKILL.html` | The skill's docs, readable; each page names its raw Markdown in `<link rel="alternate" type="text/markdown">` |
| `manifest.json` | `./manifest.json` | Every item with its group, category, description, repo path, preview entry, SKILL.md and thumbnail |
| `llms.txt` | `./llms.txt` | A short text index with one line per item |
| Viewer | `./gallery.html#/view/<id>` | A human-facing preview for templates, effects and backgrounds (website cards open the real site page directly; `#/view/website:…` redirects there); ids look like `website:08-torsa-pilates`, `template:pricing-page`, `effect:tab-bars`, `background:grain-ember` |
| Files | `./<path>` or `https://raw.githubusercontent.com/<repo>/<branch>/<path>` | Fetching any template's source |

## Choosing a skill
1. Fetch `library.json`; shelves run in build order (verify, direction, design, system, project, platform, motion, images, accessibility, performance, search, review, forms and testing, launch, backend and security).
2. Before any code, read `production/stack-currency` and run its scripts: versions and browser support change faster than your training data.
3. Read the chosen skill's whole `SKILL.md` from its `raw` URL, then the reference docs it points to.

## Choosing a template
1. Fetch `manifest.json` and filter `items` by `group` (`Websites`, `Templates`, `Effects`, `Backgrounds`) and `category`, or search `title`, `description` and `tags`.
2. Read the item's `skill` (its SKILL.md) before building. It holds the rules for that template. Website templates are driven by `core-design/unslop` with `templates/website-library/SKILL.md`.
3. Start from the item's `entry` file (a working HTML example).

## Using a website template
Websites are shown exactly as built: there are no swappable parts. To build from one, copy the
template folder (its `index.html` and `fonts/`), read `templates/website-library/SKILL.md` and
`core-design/unslop`, then replace the marked sample content.

## Adding a template so it appears here
The hub finds templates by scanning the repo. No hub edits are needed.
- **Website template:** add `templates/website-library/NN-name/index.html` (+ `fonts/`), a preview at `templates/website-library/previews/NN-name.jpg`, and a row in the table in `templates/website-library/SKILL.md`.
- **Other template:** add `templates/<name>/SKILL.md` (frontmatter `name`, `description`) and a working `example.html`. The category comes from the name; set `hub-category:` in the frontmatter to choose it, or `hub-hidden: true` to leave it out.
- **Effect:** add a self-contained `.html` to `core-design/unslop/references/library/components/effects/` that starts with a header comment (`name: what it is`, `Use: …`).
- **Background:** add the image and its entry to `templates/website-library/backgrounds/index.json`.

- **Skill:** add it to a group folder with a `SKILL.md`; it appears on its group's shelf. Place it on a specific shelf in `hub/shelves.json`.

Then push to `main`. The workflow `.github/workflows/hub.yml` rebuilds the hub, renders missing thumbnails and redeploys GitHub Pages. To check locally: `node hub/build.mjs --thumbs && python3 -m http.server -d _site 8080`.

## Rules
- Background images have an unknown licence: drafts and internal templates only.
- Sample content in templates (names, prices, reviews) is made up and marked; replace it before shipping.
- Follow Kyle's design rules in `core-design/unslop` and `templates/website-library/SKILL.md` (one font family, even grids, two-tone headline only in the hero).
