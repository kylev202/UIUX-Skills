#!/usr/bin/env node
// slice.mjs: cut a tall full-page screenshot into viewport-sized segments so a critic can read detail.
// Usage: NODE_PATH=<dir with sharp> node slice.mjs <shot.png> [segmentHeight=1200]
// Writes <shot>-part-01.png, -part-02.png, ... next to the input and prints their paths.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const [file, segArg] = process.argv.slice(2);
if (!file) { console.error('usage: slice.mjs <shot.png> [segmentHeight]'); process.exit(1); }
const seg = Number(segArg) || 1200;
const { width, height } = await sharp(file).metadata();
const base = file.replace(/\.png$/i, '');
let n = 0;
for (let top = 0; top < height; top += seg) {
  n++;
  const h = Math.min(seg, height - top);
  const out = `${base}-part-${String(n).padStart(2, '0')}.png`;
  await sharp(file).extract({ left: 0, top, width, height: h }).toFile(out);
  console.log(out);
}
