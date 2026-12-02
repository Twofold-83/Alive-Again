/*
 * A contact sheet of freshly drawn Ordinary things, to look at them: every thing with its four pictures (front,
 * side, used, used from the side), enlarged, next to a paper doll's height for scale.
 *
 *   node tools/sheet-ordinary.js <files regex> <out.png> [scale] [width in doll pixels, 260 unless given]
 *   e.g. node tools/sheet-ordinary.js 'draw-tools-a' /tmp/tools-a.png 5
 *
 * It draws only the draw-*.js files the regex matches (ORDINARY_FILES), into memory — nothing in public/ changes.
 * No dependencies: the sheet is put together with the drawing kit itself. Names are not written on it (the kit has
 * no letters); the order is printed instead: row by row, left to right, as the list on the terminal says.
 */
const [, , files = '.', out = 'ordinary-sheet.png', scaleArg, widthArg] = process.argv;
process.env.ORDINARY_FILES = files;
const fs = require('fs');
const kit = require('./big/kit.js');
const defs = require('./big/ordinary.js')(kit);
const S = Number(scaleArg) || 5;

function paint(d) {
  const c = kit.canvas(d.w, d.h);
  const r = d.draw(c);
  if (r !== false) {
    if (d.shade !== false) c.shade();
    if (d.outline !== false) c.outline();
  }
  return c;
}
const BG = [58, 52, 60],
  BG2 = [70, 64, 72],
  LINE = [110, 104, 96];
const things = Object.entries(defs).map(([slug, d]) => ({
  slug,
  pics: [paint(d), paint(d.views.side), paint(d.views.used), paint(d.views.sideUsed)],
}));
if (!things.length) throw new Error('nothing drawn matches ' + files);
const cellW = Math.max(...things.map((t) => t.pics.reduce((n, p) => n + p.w + 3, 4))),
  perRow = Math.max(1, Math.floor((Number(widthArg) || 260) / cellW)),
  rows = [];
for (let i = 0; i < things.length; i += perRow) rows.push(things.slice(i, i + perRow));
const rowH = rows.map((r) => Math.max(35, ...r.flatMap((t) => t.pics.map((p) => p.h))) + 4),
  W = perRow * cellW + 2,
  Hh = rowH.reduce((a, b) => a + b, 0) + 2,
  sheet = kit.canvas(W, Hh);
sheet.rect(0, 0, W - 1, Hh - 1, BG);
let y = 1;
rows.forEach((r, ri) => {
  r.forEach((t, i) => {
    const x0 = 1 + i * cellW;
    if ((ri + i) % 2) sheet.rect(x0, y, x0 + cellW - 1, y + rowH[ri] - 1, BG2);
    sheet.col(x0, y + rowH[ri] - 2 - 33, y + rowH[ri] - 2, LINE); // a person's height
    let x = x0 + 2;
    for (const p of t.pics) {
      sheet.stamp(p, x, y + rowH[ri] - 2 - p.h);
      x += p.w + 3;
    }
  });
  y += rowH[ri];
});
const big = kit.canvas(W * S, Hh * S);
for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) big.rect(xx * S, yy * S, xx * S + S - 1, yy * S + S - 1, sheet.get(xx, yy));
fs.writeFileSync(out, kit.png(big.w, big.h, big.px));
rows.forEach((r, i) => console.log(`row ${i + 1}: ${r.map((t) => `${t.slug} (${t.pics.map((p) => p.w + 'x' + p.h).join(' ')})`).join(' | ')}`));
console.log(`${things.length} things → ${out} (${big.w} x ${big.h}); each: front, side, used, used from the side; the pale bar is a person's height`);
