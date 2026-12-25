// node src/fold.test.mjs    proves the paper never stretches and the shut book is flat
import { vfold, dir } from './fold.js';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let worst = 0, n = 0;
for (const s of [1, -1]) for (let al = 30; al <= 85; al += 5) for (let r = 0; r < 180; r += 7) for (let l = r + 1; l <= 180; l += 7) {
  const f = vfold(l * Math.PI / 180, r * Math.PI / 180, al * Math.PI / 180, s); n++;
  for (const e of [dot(f.left, f.crease), dot(f.right, f.crease), dot(f.crease, f.crease) - 1, dot(f.left, f.left) - 1]) worst = Math.max(worst, Math.abs(e));
}
const shut = vfold(1, 1, 1.2), up = [-Math.sin(1), Math.cos(1), 0], flat = Math.max(...['left', 'right', 'crease'].map((k) => Math.abs(dot(shut[k], up))));
const open = vfold(Math.PI, 0, 1.2).crease;
console.log(`${n} positions: worst stretch ${worst.toExponential(1)}, shut book off flat by ${flat.toExponential(1)}, open crease ${open.map((v) => v.toFixed(3))}`);
if (worst > 1e-9 || flat > 1e-9 || Math.abs(open[1] - 1) > 1e-9) process.exit(1);
