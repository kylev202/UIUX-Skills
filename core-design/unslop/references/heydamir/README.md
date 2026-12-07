# heydamir's unslop (vendored)

Copied unchanged from [heydamir/unslop](https://github.com/heydamir/unslop) @ `8091f22`
(`skills/unslop/`, minus `agents/openai.yaml`). Left out: the repo's `examples/`, `test/` and
plugin manifests.

Created by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), who started the Unslopping
series on X. Licensed **CC BY 4.0**; see `LICENSE`. Keep this credit in any copy or adaptation,
and keep the `unslop by @heydamir` credit on every story video.

It is a different skill from ours that shares the name. Ours is a studio that designs from a
brief; this one is a redline pass that takes an existing AI-looking screen, audits it against a
list of signs, sets a five-line direction and fixes it in nine ordered passes. It lives here as
**reference material inside our unslop**, not as a second driver. Our `SKILL.md` stays in
charge. Where its `SKILL.md` says `<skill folder>`, read `<unslop>/references/heydamir`.

| Use | Read | Who |
|---|---|---|
| Polish mode: a screen that only needs its slop removed | `SKILL.md` (audit, direction, nine passes, checklist) | you, solo, size S |
| Audit checklist of AI tells, one line per sign | `references/signs.md` | design-critic (baseline and every critique), art-director |
| Exact values per pass (spacing scale, neutral ramps, type families, radii, motion) | `references/tokens.md` | frontend-engineer, colorist, typographer, when our libraries leave a value open |
| Arabic, Persian, Urdu, Hebrew screens | `references/rtl.md` | everyone, **before** any other rule |
| Korean, Japanese, Chinese screens | `references/cjk.md` | everyone, **before** any other rule |
| Hero visuals: picking a subject, the image prompt recipe, placement | `references/visuals.md`, `references/refs.md` | art-director |
| Code treatments, like drawing an image in glyphs | `references/effects.md` | frontend-engineer, motion-designer |
| Only a live URL, no code | `node scripts/snapshot.mjs <url> unslop/original.html [--dark\|--light]` | you, at intake |
| A before/after story video the user can post | `SKILL.md` "Story video", then `node scripts/story.mjs <story.html> <out.mp4> [--wide]` (or `--play` in place of the output path to watch it live) | you, only on request |

When this material and our rules disagree, follow our 20 rules, the project's brand and the
contract. The exceptions are `rtl.md` and `cjk.md`, which win over both for their scripts.

`snapshot.mjs` and `story.mjs` need Node 18+ and Playwright with Chromium. `story.mjs` also needs
ffmpeg on the PATH.

Updating: re-copy `skills/unslop/` and `LICENSE` from upstream, bump the commit above, and check
the table still matches its files.
