/* Every thing of the library on a shelf of its type (public/shared/types.js), every type with things and an icon that
 * exists, and every live thing with a title of its own that no other thing has (tools/titles/). */
import assert from 'node:assert';
import fs from 'node:fs';
import { TYPES, TYPE_GROUPS, typeOf } from '../public/shared/types.js';
import { readName } from '../public/shared/names.js';

const index = JSON.parse(fs.readFileSync('public/px/index.json', 'utf8'));
const slugs = new Set(index.categories.flatMap((c) => c.items.map((i) => i.slug)));
const ids = new Set(TYPES.map((t) => t.id));
assert.equal(ids.size, TYPES.length, 'each type once');
assert.deepEqual(
  TYPE_GROUPS.flatMap((g) => g.types.map((t) => t.id)),
  TYPES.map((t) => t.id),
);
for (const t of TYPES) assert(slugs.has(t.icon), `${t.id}: icon ${t.icon}`);

const count = new Map(),
  titles = new Map();
let live = 0;
for (const c of index.categories) {
  if (c.legacy) continue;
  for (const i of c.items) {
    if (i.gone) continue; // taken out of the library (tools/big/retired.json)
    live++;
    const ty = typeOf({ slug: i.slug, title: i.t, name: i.name, group: c.group, kind: i.kind, cat: c.id });
    assert(ids.has(ty), `${i.slug}: a type that exists (${ty})`);
    count.set(ty, (count.get(ty) || 0) + 1);
    /* by what it is called */
    assert(i.t, `${i.slug} (${c.id}) has a title`);
    const name = readName(i.name, i.slug, i.t).toLowerCase();
    assert(!titles.has(name), `"${i.t}": ${i.slug} and ${titles.get(name)}`);
    titles.set(name, i.slug);
  }
}
for (const t of TYPES) if (t.id !== 'misc') assert((count.get(t.id) || 0) >= 10, `${t.id} holds things`);
assert((count.get('misc') || 0) < live / 100, 'few things are "other"');
/* the same reading the browser and the server use, for a few that are easy to get wrong */
const of = (title, more = {}) => typeOf({ title, group: 'thing', ...more });
assert.equal(of('Orange vinyl lounge sofa'), 'seating');
assert.equal(of('Crock of paddles'), 'storage');
assert.equal(of('Pine dresser with mirror'), 'storage');
assert.equal(of('Walnut stereo console'), 'machines');
assert.equal(of('1970s phone console'), 'tables');
assert.equal(of('Something in the freezer'), 'kitchen');
assert.equal(typeOf({ title: 'Lion tamer', group: 'char', cat: 'people' }), 'people');
assert.equal(typeOf({ title: 'Dog in coat', group: 'char', cat: 'people' }), 'animals');
assert.equal(typeOf({ title: 'Deep water', group: 'tile', cat: 'water' }), 'floors');
console.log(`types: ${live} things on ${count.size} shelves, all with a title of their own`);
