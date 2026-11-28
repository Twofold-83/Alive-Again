/* The pixel-art library's index (public/px/index.json), read once: how wide each sprite is, and its names. */
import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC } from './config.js';
import { SPRITE_WIDTH } from '../public/shared/scene-model.js';

let index;
/** The categories of the library, or none when there is no library. */
export function spriteIndex() {
  if (index === undefined) {
    try {
      index = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'px', 'index.json'), 'utf8')).categories;
    } catch {
      index = [];
    }
  }
  return index;
}
/** How wide each sprite is: the server checks the hero's walk with the same footprints as the browser
 * (no library: every thing counts as one tile wide). */
export function loadSpriteWidths() {
  for (const c of spriteIndex())
    for (const i of c.items) {
      SPRITE_WIDTH.set('p:' + i.slug, i.w || 16);
      if (i.v && i.v.side) SPRITE_WIDTH.set('p:' + i.slug + '|side', i.v.side[0]);
    }
}
