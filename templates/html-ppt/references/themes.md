# Themes catalog

Every theme is a short CSS file in `assets/themes/` that overrides tokens
defined in `assets/base.css`. Switch themes by changing the `href` of
`<link id="theme-link">` or by pressing **T** if the deck has a
`data-themes="a,b,c"` attribute on `<body>` or `<html>`.

All themes define the same variables: `--bg`, `--bg-soft`, `--surface`,
`--surface-2`, `--border`, `--text-1/2/3`, `--accent`, `--accent-2/3`,
`--good`, `--warn`, `--bad`, `--grad`, `--grad-soft`, `--radius*`, `--shadow*`,
`--font-sans`, `--font-display`.

## Light & calm

| name | description | when to use |
|---|---|---|
| `minimal-white` | Minimal white, restrained and refined. Inter, strong text hierarchy, very low shadows. | Internal reviews, 1:1 technical reviews, serious topics where nothing should upstage the content |
| `editorial-serif` | Magazine-style Playfair serif on a cream ground. | Brand stories, text-heavy long-form talks |
| `soft-pastel` | Soft macaron three-color gradient. | Product launches, consumer audiences, light topics |
| `xiaohongshu-white` | Xiaohongshu-style white ground + warm red accent + serif headings. | Xiaohongshu carousels, lifestyle/aesthetics content |
| `solarized-light` | The classic low-glare palette. | Long workshops, teaching |
| `catppuccin-latte` | Catppuccin light. | Developer- and geek-friendly tech talks |

## Bold & statement

| name | description | when to use |
|---|---|---|
| `sharp-mono` | Pure black and white + Archivo Black + hard shadows. | Manifestos, high-impact visuals |
| `neo-brutalism` | Thick outlines, hard shadows, bright yellow accent. | Startup pitches, a bold say-it-and-do-it tone |
| `bauhaus` | Geometry + red/yellow/blue primaries. | Design talks, art history / product aesthetics |
| `swiss-grid` | Swiss grid + Helvetica feel + 12-column underlay. | Serious typography, the design industry |
| `memphis-pop` | Memphis pop dot background + big headlines. | Young, trendy, brand collaborations |

## Cool & dark

| name | description | when to use |
|---|---|---|
| `catppuccin-mocha` | Catppuccin dark. | Internal dev talks, long viewing sessions |
| `dracula` | Classic Dracula purple and pink. | Code-heavy tech talks |
| `tokyo-night` | Tokyo Night blue. | Cool-toned tech talks, infrastructure |
| `nord` | Crisp Nordic blue and white. | Infrastructure, cloud products |
| `gruvbox-dark` | Warm retro dark. | Terminal / vim / *nix communities |
| `rose-pine` | Rosé Pine, soft dark. | Where design meets dev, taste-driven tech |
| `arctic-cool` | Blue / teal / slate, light version. | Business analysis, finance, calm and rational |

## Warm & vibrant

| name | description | when to use |
|---|---|---|
| `sunset-warm` | Orange / coral / amber three-color gradient. | Lifestyle, award ceremonies, upbeat moods |

## Effect-heavy

| name | description | when to use |
|---|---|---|
| `glassmorphism` | Frosted glass + multicolor light blobs. | Apple-style launches, product feature showcases |
| `aurora` | Aurora gradient + blur + saturate. | Cover / CTA / closing slides |
| `rainbow-gradient` | White ground + flowing rainbow gradient accent. | Playful, holidays, celebration slides |
| `blueprint` | Engineering blueprint + grid underlay + montage type. | System architecture, engineering blueprints |
| `terminal-green` | Green-screen terminal + monospace + glowing text. | CLI / black-hat / retro punk |

## v2 additions

### Light & professional

| name | description | when to use |
|---|---|---|
| `corporate-clean` | Pure white + navy accent + Inter + conservative borders. | Board reviews, B2B sales, finance and insurance |
| `pitch-deck-vc` | YC-style white + blue-violet gradient accent + generous whitespace. | Fundraising pitches, seed rounds, VC meetings |
| `academic-paper` | Paper white + serif body + black ink + blue links. | Academic talks, research sharing, conference papers |
| `japanese-minimal` | Ivory + vermilion accent + vast whitespace + serif display. | Brand refreshes, craftsmanship stories, zen narratives |
| `engineering-whiteprint` | White + graph-paper grid + navy ink lines + monospace. | System design, API docs, architecture white papers |

### Bold & editorial

| name | description | when to use |
|---|---|---|
| `magazine-bold` | Cream ground + oversized Playfair serif + orange spot color. | Columns, cover stories, brand monthlies |
| `news-broadcast` | White + red vertical bar + Oswald caps + hard shadows. | Breaking news, press releases, data bulletins |
| `midcentury` | Cream + mustard/teal/burnt orange + sharp geometry. | Design history, home aesthetics, retro brands |
| `retro-tv` | Warm cream + CRT scanlines + amber accent. | Nostalgic stories, 80s and 90s themes |

### Effect-heavy / dramatic

| name | description | when to use |
|---|---|---|
| `cyberpunk-neon` | Pure black + neon pink/cyan/yellow + glow + JetBrains Mono. | Hacker, underground culture, cyber talks |
| `vaporwave` | Deep purple + pink-cyan gradient + bloomed light spots. | Music, trend art, A E S T H E T I C |
| `y2k-chrome` | Silver chrome gradient + rainbow accent + big radii + Space Grotesk. | Y2K nostalgia, fashion brands, Gen Z |

## How to apply

```html
<link rel="stylesheet" id="theme-link" href="../assets/themes/aurora.css">
```

Or enable `T`-cycling by listing themes on the body:

```html
<body data-themes="minimal-white,aurora,catppuccin-mocha" data-theme-base="../assets/themes/">
```

## How to extend

Copy an existing theme, rename it, and override only the variables you want to
change. Keep each theme under ~200 lines. Prefer adjusting tokens to adding
new selectors.
