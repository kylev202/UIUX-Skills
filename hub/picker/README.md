# The website picker (the site's main page)

For anyone who wants a website and has no design words. Two ways in: find your website, or browse the library.
Finding one is six questions (what it's for, style, colors, what people can do, pages, extras), then instructions
to paste into Claude. Every style is a small working website for an invented brand.

| File | What it holds |
|---|---|
| `build.mjs` | Writes `index.html` and `picker/` into the built site. Plain Node, called by `hub/build.mjs` |
| `ui.js`, `ui.css` | The picker itself, and the instructions it writes |
| `sites.js` | Café, gym and homes, the shared parts, and `site()` / `wire()`, which draw a preview and make it work |
| `more.js`, `sites2.js` | Shop, salon, my work, app, place to stay, something else |
| `site.css`, `brand.css`, `more.css` | How each brand looks |
| `marks.mjs` | The name marks |
| `obj.js` | The small 3D things people can spin |
| `house.src.js`, `house.js` | The 3D house, source and bundled with three.js (MIT). `house.js` loads only when someone opens a homes website. Rebuild: `npx esbuild house.src.js --bundle --minify --format=iife --global-name=House --outfile=house.js` with `three` installed |
| `pic/`, `fonts/` | Pictures (WebP) and fonts (all OFL). A phone loads only the ones on screen |
| `3d/` | Blender scripts that made the product pictures (`run.py` renders one). Kept so a brand can be reshot. The photographer's prints and the screens inside phones aren't stored: put your own in `3d/pho/` and make screens with `scr.js` |
| `credits.json` | Who took the stock photos (CC BY 2.0), shown on the main page |

## Adding a style

1. Look at the best real websites for that kind of business, then invent a brand. Never copy a logo, photo or page.
2. Add it to its kind in `more.js` (or `sites.js`), its mark in `marks.mjs`, its look in `more.css`.
3. Picture names are `<style>_<a, b or c><color number>`, plus `w` for wide and `m` for tall.
4. Test it:

```
node hub/picker/test/styles.mjs                      # no browser; also part of scripts/check.mjs
node hub/build.mjs                                   # add --thumbs once for the library's pictures
node hub/picker/test/clicks.mjs                      # uses every part of every style on a phone screen
node hub/picker/test/contrast.mjs 390 780 stay idea  # can you read the words that sit on pictures?
```

Then open it on a phone and look at every color.
