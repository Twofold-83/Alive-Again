/*
 * Writes public/shared/ordinary-fits.js: for every setting, the Ordinary things that belong in it (the plan's
 * `fits`). The game uses it to offer a mint fridge under "Suburban" as well as under "Ordinary".
 *   node tools/big/ordinary/fits.js        run it again whenever a plan file changes
 */
const fs = require('fs');
const path = require('path');
const { loadPlans } = require('./index.js');
const by = {};
for (const p of loadPlans()) for (const e of p.fits) (by[e] = by[e] || []).push(p.slug);
const body = Object.keys(by)
  .sort()
  .map((e) => `  ${/^[a-z]+$/.test(e) ? e : `'${e}'`}: '${by[e].sort().join(' ')}',`)
  .join('\n');
fs.writeFileSync(
  path.join(__dirname, '..', '..', '..', 'public', 'shared', 'ordinary-fits.js'),
  `/* Made by tools/big/ordinary/fits.js from the plan of the Ordinary things: do not edit by hand.\n * setting id -> the slugs of the Ordinary things that belong there (space-separated). */\nconst FITS = {\n${body}\n};\n/** The slugs of the Ordinary things that fit a setting, as a Set. */\nexport function ordinaryFits(envId) {\n  return new Set((FITS[envId] || '').split(' '));\n}\n`,
);
console.log(
  `ordinary-fits.js: ${Object.keys(by).length} settings, ${Object.values(by).reduce((n, l) => n + l.length, 0)} places for ${loadPlans().length} things`,
);
