# UIUX Skills hub: guide for AI agents

This hub lists every design template in the UIUX Skills repo: website templates, deliverable templates (decks, posters, dashboards, wireframes, video frames and more), motion and effect demos, and background images. It's rebuilt from the repo on every push to `main`, so it always matches the code.

## Where to read
| What | URL (relative to the hub) | Use it for |
|---|---|---|
| `manifest.json` | `./manifest.json` | Every item with its group, category, description, repo path, preview entry, SKILL.md, thumbnail, and the customizer's options |
| `llms.txt` | `./llms.txt` | A short text index with one line per item |
| Viewer | `./#/view/<id>` | A human-facing preview; ids look like `website:08-torsa-pilates`, `template:pricing-page`, `effect:tab-bars`, `background:grain-ember` |
| Customizer runtime | `./hub/customize.js` | Applying library parts to a website template |
| Files | `./<path>` or `https://raw.githubusercontent.com/<repo>/<branch>/<path>` | Fetching any template's source |

## Choosing a template
1. Fetch `manifest.json` and filter `items` by `group` (`Websites`, `Templates`, `Effects`, `Backgrounds`) and `category`, or search `title`, `description` and `tags`.
2. Read the item's `skill` (its SKILL.md) before building. It holds the rules for that template. Website templates are driven by `core-design/unslop` with `templates/website-library/SKILL.md`.
3. Start from the item's `entry` file (a working HTML example).

## Customizing a website template
Customizing means swapping in parts that already exist in the library. The options are listed in `manifest.options`:

| Key | Values | Source in the repo |
|---|---|---|
| `nav` | `default`, `glass`, `underline`, `dark` | desktop nav styles in `hub/customize.js` |
| `bar` | `none`, `pill`, `label`, `line` | mobile bottom bars from `core-design/unslop/references/library/components/effects/tab-bars.html` |
| `bg` | a background `id` | `templates/website-library/backgrounds/index.json` (url, scrim, ink, focal) |
| `font` | a font `id` | the library fonts in `templates/website-library/*/fonts/` |
| `accent` | a hex colour | overrides the template's `accentVar` token |
| `grain` | `true` | grain overlay from `effects/grain-and-gradients.html` |

**Fast preview (no code edits):** append the runtime with a config before `</body>`:
```html
<script src="https://<hub-url>/hub/customize.js"
  data-config='{"nav":"glass","bar":"pill","bg":{"url":"https://<hub-url>/templates/website-library/backgrounds/grain-ember.jpg","ink":"light","focal":"50% 80%"},"font":{"family":"Onest","url":"https://<hub-url>/templates/website-library/10-marlo-salon/fonts/onest-latin-wght-normal.woff2"},"accent":{"var":"--accent","value":"#d62f73"},"grain":true}'></script>
```
`window.HubCustomize.apply(config)` re-applies a new config; `window.HubCustomize.cleanup()` removes it.

**Shareable link:** `./#/view/website:08-torsa-pilates?nav=glass&bar=pill&bg=grain-ember&font=onest&accent=d62f73&grain=1`

**For real projects, apply the parts in code** rather than shipping the runtime: copy the template, copy the chosen font into `fonts/`, set the accent token, rebuild the nav or bottom bar from the effect file, and place the background using its catalogue entry (text zone, ink, scrim, focal). The hub's "Copy for agent" button writes these steps for a chosen combination.

## Adding a template so it appears here
The hub finds templates by scanning the repo. No hub edits are needed.
- **Website template:** add `templates/website-library/NN-name/index.html` (+ `fonts/`), a preview at `templates/website-library/previews/NN-name.jpg`, and a row in the table in `templates/website-library/SKILL.md`. Put `data-hub="nav"` on the main nav and `data-hub="hero"` on the hero's image surface so the customizer can reach them. App layouts with a side rail add `data-hub-lock` to the nav.
- **Other template:** add `templates/<name>/SKILL.md` (frontmatter `name`, `description`) and a working `example.html`. The category comes from the name; set `hub-category:` in the frontmatter to choose it, or `hub-hidden: true` to leave it out.
- **Effect:** add a self-contained `.html` to `core-design/unslop/references/library/components/effects/` that starts with a header comment (`name: what it is`, `Use: …`).
- **Background:** add the image and its entry to `templates/website-library/backgrounds/index.json`.

Then push to `main`. The workflow `.github/workflows/hub.yml` rebuilds the hub, renders missing thumbnails and redeploys GitHub Pages. To check locally: `node hub/build.mjs --thumbs && python3 -m http.server -d _site 8080`.

## Rules
- Background images have an unknown licence: drafts and internal templates only.
- Sample content in templates (names, prices, reviews) is made up and marked; replace it before shipping.
- Follow Kyle's design rules in `core-design/unslop` and `templates/website-library/SKILL.md` (one font family, even grids, two-tone headline only in the hero).
