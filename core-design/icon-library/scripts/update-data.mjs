#!/usr/bin/env node
// Refreshes data/ from a newer @icons-d2/mcp release. Unpack the package first:
//   npm pack @icons-d2/mcp && tar xzf icons-d2-mcp-*.tgz
//   node scripts/update-data.mjs ./package
// Copy dist/search.js, dist/related.js and LICENSE-ICONS.md across by hand after reading what changed.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const pkg = process.argv[2];
if (!pkg) { console.error('usage: node update-data.mjs <unpacked @icons-d2/mcp folder>'); process.exit(1); }
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data');
const { sets } = JSON.parse(fs.readFileSync(path.join(pkg, 'data/icons.json'), 'utf8'));
const { version } = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8'));
const index = { source: `@icons-d2/mcp@${version}`, sets: [] };
for (const { icons, dart, ...meta } of sets) {
  const file = `${meta.id}.json.gz`;
  fs.writeFileSync(path.join(out, file), gzipSync(JSON.stringify(icons), { level: 9 }));
  index.sets.push({ ...meta, count: icons.length, file });
  console.log(`${file}: ${icons.length} icons`);
}
fs.writeFileSync(path.join(out, 'sets.json'), JSON.stringify(index, null, 2) + '\n');
