/*
 * Checks the plan of the "Ordinary" things (tools/big/ordinary/plan-*.js): every field there, sizes within the
 * library's scale, slugs unique among themselves and in the whole library, environments that exist, and how many
 * each subcategory holds against what was planned.
 *
 *   node tools/check-ordinary.js            all plan files; exits 1 on any problem
 *   node tools/check-ordinary.js tools      one subcategory
 *   node tools/check-ordinary.js --missing  also lists the planned things not yet drawn
 */
const path = require('path');
const fs = require('fs');
const { SUBS, loadPlans } = require('./big/ordinary/index.js');

const index = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'px', 'index.json'), 'utf8'));
const inLibrary = new Map();
for (const c of index.categories) for (const it of c.items) inLibrary.set(it.slug, c.id);
/* drawn things already registered in the library from these plans are fine: their category is ord-* */
const envIds = new Set(
  [...fs.readFileSync(path.join(__dirname, '..', 'public', 'shared', 'environments.js'), 'utf8').matchAll(/(?:^|\{)\s*id: '([a-z0-9-]+)'/gm)].map(
    (m) => m[1],
  ),
);

const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const plans = loadPlans().filter((it) => !only || it.sub === only);
const problems = [];
const bad = (it, msg) => problems.push(`${it.sub}/${it.slug || '?'}: ${msg}`);
const TEXT = ['name', 'look', 'front', 'side', 'used', 'sideUsed'];
const seen = new Map();
for (const it of plans) {
  if (!SUBS.some((s) => s[0] === it.sub)) bad(it, `no such subcategory ${it.sub}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(it.slug || '')) bad(it, 'a slug is lower-case words joined by hyphens');
  if (seen.has(it.slug)) bad(it, `planned twice (also in ${seen.get(it.slug)})`);
  seen.set(it.slug, it.sub);
  const cat = inLibrary.get(it.slug);
  if (cat && !cat.startsWith('ord-')) bad(it, `the library already has ${it.slug} (in ${cat}): pick another name`);
  for (const k of TEXT) if (typeof it[k] !== 'string' || it[k].trim().length < (k === 'name' ? 2 : 6)) bad(it, `${k} is missing or too short`);
  if (!Number.isInteger(it.w) || !Number.isInteger(it.h) || it.w < 4 || it.h < 4 || it.w > 48 || it.h > 48)
    bad(it, `size ${it.w} x ${it.h}: whole doll pixels, 4 to 48`);
  if (it.base && it.base !== 'side') bad(it, "base is 'side' or left out");
  if (it.solid != null && typeof it.solid !== 'boolean') bad(it, 'solid is true or false');
  if (!Array.isArray(it.fits) || !it.fits.length) bad(it, 'fits: at least one environment');
  else for (const e of it.fits) if (!envIds.has(e)) bad(it, `fits: no environment ${e}`);
  const extra = Object.keys(it).filter((k) => ![...TEXT, 'slug', 'sub', 'w', 'h', 'base', 'solid', 'fits'].includes(k));
  if (extra.length) bad(it, `unknown fields: ${extra.join(', ')}`);
}
const counts = SUBS.filter(([sub]) => !only || sub === only).map(([sub, , , , want]) => [sub, plans.filter((p) => p.sub === sub).length, want]);
for (const [sub, n, want] of counts) if (n !== want) problems.push(`${sub}: ${n} planned, ${want} wanted`);
console.log(counts.map(([s, n, w]) => `${s} ${n}/${w}`).join('  '));
console.log(`${plans.length} planned things`);
if (problems.length) {
  console.log(problems.slice(0, 60).join('\n') + (problems.length > 60 ? `\n… and ${problems.length - 60} more` : ''));
  process.exit(1);
}
console.log('ORDINARY PLAN OK');
/* how far the drawing has come: every thing a draw-*.js file draws must paint, with its four pictures */
{
  const kit = require('./big/kit.js');
  const drawn = require('./big/ordinary.js')(kit);
  const bySub = new Map(SUBS.map(([sub]) => [sub, 0]));
  const sub = new Map(loadPlans().map((p) => [p.slug, p.sub]));
  for (const slug of Object.keys(drawn)) bySub.set(sub.get(slug), bySub.get(sub.get(slug)) + 1);
  console.log('drawn: ' + [...bySub].map(([k, n]) => `${k} ${n}`).join('  ') + `  — ${Object.keys(drawn).length} of ${sub.size}`);
  if (process.argv.includes('--missing')) {
    const miss = loadPlans().filter((p) => !drawn[p.slug] && (!only || p.sub === only));
    console.log(miss.map((p) => `${p.sub}/${p.slug}`).join('\n'));
  }
}
