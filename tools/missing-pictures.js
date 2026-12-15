/* Which things of the library still lack one of their pictures: from the side, used (a being: roused), or used and
 * from the side. Floors, walls and effects need none of these and are left out. Backs are left out too: a thing with
 * no back of its own shows its front mirrored, and the art queue (docs/ART-QUEUE.md) keeps the list of backs to draw.
 *
 *   node tools/missing-pictures.js            how many, by category
 *   node tools/missing-pictures.js --list     every thing, with what it lacks ("slug: side, sideUsed")
 *   node tools/missing-pictures.js --md       the same as Markdown (docs/MISSING-PICTURES.md is written from it)
 */
const fs = require('fs');
const path = require('path');
const index = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'px', 'index.json'), 'utf8'));
const { noSide } = JSON.parse(fs.readFileSync(path.join(__dirname, 'big', 'retired.json'), 'utf8')); // its front is its side
const WANT = ['side', 'used', 'sideUsed'];
const NAME = { side: 'side', used: 'used / roused', sideUsed: 'used from the side' };
const arg = process.argv[2] || '';
const out = [];
let things = 0,
  pictures = 0;
for (const c of index.categories) {
  if (c.legacy || c.group === 'tile' || c.group === 'fx') continue;
  const rows = [];
  for (const it of c.items) {
    if (it.gone) continue; // taken out of the library (tools/big/retired.json)
    const v = it.v || {},
      lack = WANT.filter((k) => !v[k] && !(k === 'side' && noSide[it.slug]));
    if (!lack.length) continue;
    rows.push([it.slug, it.t || it.name, lack]);
    pictures += lack.length;
  }
  if (rows.length) out.push([c, rows]);
  things += rows.length;
}
if (arg === '--md') {
  console.log('# Pictures still to draw\n');
  console.log(`Written by \`node tools/missing-pictures.js --md\`: ${things} things of the library lack ${pictures} pictures between them`);
  console.log('(side, used or roused, used from the side). Floors, walls and effects need none of these. Each line: the slug,');
  console.log('its title, and what it lacks. A being\'s "used" picture is the being roused.\n');
  for (const [c, rows] of out) {
    console.log(`## ${c.label} (\`${c.id}\`, ${rows.length})\n`);
    for (const [slug, t, lack] of rows) console.log(`- \`${slug}\` ${t}: ${lack.map((k) => NAME[k]).join(', ')}`);
    console.log('');
  }
} else if (arg === '--list') {
  for (const [, rows] of out) for (const [slug, , lack] of rows) console.log(`${slug}: ${lack.join(', ')}`);
} else {
  for (const [c, rows] of out) console.log(`${String(rows.length).padStart(4)}  ${c.id} (${c.label})`);
  console.log(`${things} things lack ${pictures} pictures`);
}
