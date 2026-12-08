/*
 * The old 16 x 16 icons that were only blown up to double size, drawn afresh at paper-doll scale (see kit.js):
 * the monsters, animals and creatures of the first library, its buildings and its city things. Each keeps its
 * slug, so the dungeon and old stories that name it get the new picture. The drawing is in tools/big/_lo-*.js,
 * each of which returns { slug: { w, h, draw(c), views? } }.
 */
const fs = require('fs');
module.exports = (kit) => {
  const out = {};
  const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
  for (const f of fs.readdirSync(__dirname).sort()) {
    if (!/^_lo-.*\.js$/.test(f)) continue;
    let defs;
    try {
      defs = require('./' + f)(kit);
    } catch (e) {
      /* a file somebody is in the middle of drawing must not stop the preview of another group */
      if (only && only !== 'lo') continue;
      throw e;
    }
    for (const [slug, def] of Object.entries(defs)) {
      if (out[slug]) throw new Error(`${slug} is drawn twice in tools/big/_lo-*.js`);
      out[slug] = def;
    }
  }
  return out;
};
