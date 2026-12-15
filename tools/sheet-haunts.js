/*
 * A contact sheet of the haunted settings' furniture (tools/big/haunts.js), to look at it: every thing with its four
 * pictures (front, side, used, used from the side), enlarged, next to a bar a person's height.
 *
 *   node tools/sheet-haunts.js <settings regex> <kinds regex> <out.png> [scale] [width in doll pixels]
 *   e.g. node tools/sheet-haunts.js lakecamp seating /tmp/camp-seating.png 4
 *
 * Nothing in public/ changes. The order is printed on the terminal, row by row.
 */
const [, , settings = '.', kinds = '.', out = 'haunts-sheet.png', scaleArg, widthArg] = process.argv;
process.env.HAUNTS_FILES = settings;
process.env.HAUNTS_KINDS = kinds;
const fs = require('fs');
const kit = require('./big/kit.js');
const defs = require('./big/haunts.js')(kit);
const S = Number(scaleArg) || 4;

/* the pictures are drawn R times finer than a doll pixel (tools/big/haunts/_kit.js RES): the sheet is laid out in
 * picture pixels, its bar a person's height at that grain */
const R = Object.values(defs).length ? Object.values(defs)[0].res || 1 : 1;
function paint(d) {
  const c = kit.canvas(d.w, d.h); // w and h are picture pixels already (d.res of them to a doll pixel)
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
if (!things.length) throw new Error('nothing drawn matches ' + settings + ' / ' + kinds);
if (process.env.DUMP_DIR) {
  fs.mkdirSync(process.env.DUMP_DIR, { recursive: true });
  for (const t of things)
    ['', '.side', '.used', '.side.used'].forEach((suf, i) => fs.writeFileSync(`${process.env.DUMP_DIR}/${t.slug}${suf}.png`, kit.png(t.pics[i].w, t.pics[i].h, t.pics[i].px)));
}
const cellW = Math.max(...things.map((t) => t.pics.reduce((n, p) => n + p.w + 3 * R, 4 * R))),
  perRow = Math.max(1, Math.floor(((Number(widthArg) || 260) * R) / cellW)),
  rows = [];
for (let i = 0; i < things.length; i += perRow) rows.push(things.slice(i, i + perRow));
const rowH = rows.map((r) => Math.max(35 * R, ...r.flatMap((t) => t.pics.map((p) => p.h))) + 4 * R),
  W = perRow * cellW + 2,
  Hh = rowH.reduce((a, b) => a + b, 0) + 2,
  sheet = kit.canvas(W, Hh);
sheet.rect(0, 0, W - 1, Hh - 1, BG);
let y = 1;
rows.forEach((r, ri) => {
  r.forEach((t, i) => {
    const x0 = 1 + i * cellW;
    if ((ri + i) % 2) sheet.rect(x0, y, x0 + cellW - 1, y + rowH[ri] - 1, BG2);
    for (let k = 0; k < R; k++) sheet.col(x0 + k, y + rowH[ri] - 2 * R - 33 * R, y + rowH[ri] - 2 * R, LINE);
    let x = x0 + 2 * R;
    for (const p of t.pics) {
      sheet.stamp(p, x, y + rowH[ri] - 2 * R - p.h);
      x += p.w + 3 * R;
    }
  });
  y += rowH[ri];
});
const big = kit.canvas(W * S, Hh * S);
for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) big.rect(xx * S, yy * S, xx * S + S - 1, yy * S + S - 1, sheet.get(xx, yy));
fs.writeFileSync(out, kit.png(big.w, big.h, big.px));
rows.forEach((r, i) => console.log(`row ${i + 1}: ${r.map((t) => t.slug).join(' | ')}`));
console.log(`${things.length} things → ${out} (${big.w} x ${big.h})`);
