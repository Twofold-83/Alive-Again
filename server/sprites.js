/* The pixel-art library's index (public/px/index.json), read once: how wide each sprite is, and its names. */
import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC, MODS_DIR } from './config.js';
import { knowSprite } from '../public/shared/scene-model.js';
import { readName, cap, thingKind, fightLine } from '../public/shared/names.js';

let index;
/** The categories of the library, or none when there is no library. */
export function spriteIndex() {
  if (index === undefined) {
    index = [];
    for (const dir of [MODS_DIR, PUBLIC].filter(Boolean)) {
      /* the index the browser is given: a mods folder's own (desktop app), else the game's */
      try {
        index = JSON.parse(fs.readFileSync(path.join(dir, 'px', 'index.json'), 'utf8')).categories;
        break;
      } catch {
        /* none there: the next */
      }
    }
  }
  return index;
}
/** How wide each sprite is, from every side: the server checks the hero's walk with the same footprints as the
 * browser (no library: every thing counts as one tile wide). */
export function loadSpriteWidths() {
  for (const c of spriteIndex()) for (const i of c.items) knowSprite('p:' + i.slug, i);
}

let described; // slug -> [the words a library sprite is found by, its plain title]
/** What a library sprite is called, as the browser calls it (shared/names.js): 'p:hospital-cot-child' -> 'Hospital
 * cot'; a sprite the index does not know goes by the words of its id; '' for anything else. */
export function libName(asset) {
  if (!/^p:/.test(asset || '')) return '';
  if (!described) described = new Map(spriteIndex().flatMap((c) => c.items.map((i) => [i.slug, [i.name, i.t]])));
  const slug = asset.slice(2),
    [words, title] = described.get(slug) || [];
  return readName(words, slug, title) || cap(slug.replace(/-/g, ' '));
}
/** What a thing nobody named looks like, as the browser reads it (shared/names.js thingKind): ['Ghoul', false],
 * ['Figure', false] (a paper doll), a picture of the story's own by the name it was given (room.assets): ['Gerald', true]. */
export const kindIn = (room) => (e) =>
  thingKind(e && e.asset, (a) => (((room && room.assets) || []).find((x) => 'c:' + x.id === a) || {}).name, libName);
/** A thing in a sentence: its own name, else what it looks like — 'the ghoul', 'the figure' (a paper doll), a picture
 * of the story's own by the name it was given ('Gerald'; one nobody named is 'the object'). 'it' without a thing. */
export function thingName(e, room) {
  return e ? fightLine(e, kindIn(room), {}) : 'it';
}
