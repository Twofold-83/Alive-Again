/* Checks the plain titles (tools/titles/part-*.json: { slug: "Title" }) against the library.
 *   node tools/titles/check.js            every part, and what is still missing
 *   node tools/titles/check.js 2 <list>   one part against the list of slugs it was given (a file of "slug | ..." lines) */
const fs = require('fs');
const path = require('path');
const index = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'px', 'index.json'), 'utf8'));
const [part, listFile] = process.argv.slice(2);
const titles = {};
for (const f of fs.readdirSync(__dirname).sort()) {
  if (!/^part-.*\.json$/.test(f) || (part && f !== `part-${part}.json`)) continue;
  for (const [slug, t] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')))) {
    if (titles[slug] && titles[slug] !== t) console.log(`twice: ${slug}`);
    titles[slug] = t;
  }
}
const want = listFile
  ? new Set(
      fs
        .readFileSync(listFile, 'utf8')
        .split('\n')
        .filter((l) => l.includes(' | '))
        .map((l) => l.split(' | ')[0]),
    )
  : null;
let bad = 0,
  missing = 0;
const known = new Set();
for (const c of index.categories) {
  const seen = new Map();
  for (const it of c.items) {
    known.add(it.slug);
    if (want && !want.has(it.slug)) continue;
    const t = titles[it.slug];
    if (t == null) {
      missing++;
      if (missing <= 20) console.log(`missing: ${it.slug} (${c.id})`);
      continue;
    }
    const say = (why) => (bad++, console.log(`${why}: ${it.slug} = "${t}"`));
    if (typeof t !== 'string' || !/^[A-Z0-9][A-Za-z0-9 '’\-]*$/.test(t))
      say('letters, digits, spaces, hyphens and apostrophes only, starting with a capital');
    else if (t.length > 26) say('longer than 26 letters');
    else if (t.split(' ').length > 4) say('more than four words');
    else if (/[A-Z]/.test(t.replace(/\b(TV|CD|DVD|PC|UFO|AI|ATM|LED|VHS|VCR|CB|AC|X-ray|I|3D|DJ|Adirondack|Windsor|Regency|Persian)\b/g, '').slice(1))) say('only the first letter is a capital');
    if (seen.has(t)) say(`same title as ${seen.get(t)} in ${c.id}`);
    seen.set(t, it.slug);
  }
}
for (const slug of Object.keys(titles)) if (!known.has(slug)) (bad++, console.log(`not in the library: ${slug}`));
console.log(`${Object.keys(titles).length} titles, ${missing} missing, ${bad} to fix`);
process.exit(bad || (want && missing) ? 1 : 0);
