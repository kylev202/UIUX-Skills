// Writes k.json, the camera and record curves audio.py reads, from film.js itself.   node curves.cjs
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.addScriptTag({ path: __dirname + '/film.js' });
  const j = await p.evaluate(() => { const n = Array.from({ length: 12001 }, (_, i) => i / 1000); return { k: n.map(K), s: n.map((x) => spin(x - 1)) }; });
  fs.writeFileSync('k.json', JSON.stringify(j)); await b.close(); })();
