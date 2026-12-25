// The A4 sheet: a card that folds in half, and the phở cart that stands up in it. Same V-fold as the book.
import { cartArt, CART_SPEC } from './art.js';
const NS = 'http://www.w3.org/2000/svg';
export function printSheet(svg) {
  const W = 148, k = W / CART_SPEC.w, H = CART_SPEC.h * k, al = CART_SPEC.alpha * Math.PI / 180, L = W / 2, cx = 105, vy = 96, fx = 105, fy = 270;
  const add = (n, a, t) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); if (t) e.textContent = t; svg.append(e); return e; };
  const c = cartArt(150), g = document.createElement('canvas'); g.width = c.width; g.height = c.height; const x = g.getContext('2d');
  // a thin outline to follow with scissors: the silhouette in grey, a hair bigger than the art
  const sil = document.createElement('canvas'); sil.width = c.width; sil.height = c.height; const y = sil.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#555'; y.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 16; i++) x.drawImage(sil, Math.cos(i / 16 * 6.283) * 2.5, Math.sin(i / 16 * 6.283) * 2.5); x.drawImage(c, 0, 0);
  const cut = { fill: 'none', stroke: '#555', 'stroke-width': 0.35 }, fold = { fill: 'none', stroke: '#555', 'stroke-width': 0.35, 'stroke-dasharray': '2.4 1.6' }, dx = Math.sin(al) * L, dy = Math.cos(al) * L, tx = { 'font-family': 'Be Vietnam Pro, sans-serif', 'font-size': 3.6, fill: '#222' };
  add('rect', { x: 5, y: 5, width: 200, height: 140, fill: '#b9ccff', stroke: '#555', 'stroke-width': 0.35 }); add('ellipse', { cx, cy: 92, rx: 72, ry: 32, fill: '#ffcf5c' });
  add('path', { ...fold, d: `M${cx} 5V145` });
  for (const s of [-1, 1]) add('path', { d: `M${cx} ${vy}L${cx + s * dx} ${vy + dy}l${s * Math.cos(al) * 9} ${-Math.sin(al) * 9}L${cx} ${vy - 9 / Math.sin(al)}z`, fill: '#fff', 'fill-opacity': 0.75, stroke: '#0d1338', 'stroke-width': 0.35 });
  add('text', { ...tx, x: cx - 40, y: vy + 7.8, 'text-anchor': 'middle' }, 'glue A'); add('text', { ...tx, x: cx + 40, y: vy + 7.8, 'text-anchor': 'middle' }, 'glue B');
  add('image', { x: fx - L, y: fy - H, width: W, height: (CART_SPEC.h + 0.14) * k, href: g.toDataURL('image/png') });
  add('rect', { x: fx - L, y: fy - 6, width: W, height: 6, fill: '#0d1338' }); add('path', { ...fold, d: `M${fx - L} ${fy}H${fx + L}M${fx} ${fy - H}V${fy}` });
  for (const s of [-1, 1]) { add('path', { ...cut, fill: '#fff', d: `M${fx + s * 1.5} ${fy}l${s * 3} 9H${fx + s * (L - 4)}L${fx + s * L} ${fy}` }); add('text', { ...tx, x: fx + s * L / 2, y: fy + 6, 'text-anchor': 'middle' }, s < 0 ? 'tab A' : 'tab B'); }
  add('text', { ...tx, x: 5, y: 153 }, '1  Cut out the card and the cart along the solid lines.'); add('text', { ...tx, x: 5, y: 159 }, '2  Fold the card and the cart in half like a book, then fold the two tabs back.'); add('text', { ...tx, x: 5, y: 165 }, '3  Glue the tabs onto A and B, cart’s middle on the card’s fold. Shut the card, press, open.');
}
