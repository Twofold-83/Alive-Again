/* The pixel-art library's index (public/px/index.json): how wide each sprite is, and its names. In the desktop app a
 * mods folder may add things to it or change some: its own px/index.json lists only those, and the browser is given
 * the two together (indexText). Whatever in a mod's list cannot be used is left out and said in the log (and on the
 * start screen, public/shell/desktop.js): a mistake in a mod never stops the game. */
import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC, MODS_DIR } from './config.js';
import { knowSprite } from '../public/shared/scene-model.js';
import { readName, cap, thingKind, fightLine } from '../public/shared/names.js';

let index; // the categories: the game's, with a mod's merged in
let stamp = null; // the mods folder's px/index.json when it was read: its size and time ('' when there is none)
let text = null; // the index as the browser is given it
let notes = []; // what was left out of a mod's list, and why

/** The categories of the library, or none when there is no library. */
export function spriteIndex() {
  if (index === undefined) refresh();
  return index;
}
/** Reads the index again when the mods folder's px/index.json has changed since (a modder presses F5): the server
 * and the browser go on knowing the same things. */
function refresh() {
  const now = modStamp();
  if (index !== undefined && now === stamp) return false;
  stamp = now;
  text = null;
  described = undefined;
  notes = [];
  let game = [];
  try {
    game = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'px', 'index.json'), 'utf8')).categories;
  } catch {
    /* no library: every thing counts as one tile wide */
  }
  index = Array.isArray(game) ? game : [];
  if (now) {
    try {
      index = mergeIndex(index, JSON.parse(fs.readFileSync(path.join(MODS_DIR, 'px', 'index.json'), 'utf8')), (n) => notes.push(n));
    } catch (e) {
      notes.push(`it cannot be read (${e.message})`);
    }
    for (const n of notes) console.error('mods: px/index.json:', n);
  }
  return true;
}
function modStamp() {
  if (!MODS_DIR) return '';
  try {
    const s = fs.statSync(path.join(MODS_DIR, 'px', 'index.json'));
    return s.size + ':' + s.mtimeMs;
  } catch {
    return '';
  }
}
/** The index as the browser is given it, with a mod's list merged in; null when there is no mods folder (the file is
 * served as it is). */
export function indexText() {
  if (!MODS_DIR) return null;
  if (refresh()) loadSpriteWidths();
  return (text ??= JSON.stringify({ categories: index }));
}
/** What was left out of a mod's list, and why (in words for whoever made the mod). */
export const modNotes = () => (indexText() === null ? [] : notes);

/* ---- a mod's list ---- */
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const GROUPS = ['char', 'thing', 'tile', 'fx']; // someone, something, a floor or wall, an effect
const num = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const pair = (v) => Array.isArray(v) && (v.length === 2 || v.length === 4) && v.every(num);
/** What each field of a thing must be, as in the game's own index; fields not named here are the mod's own business. */
const FIELDS = {
  name: ['text', (v) => typeof v === 'string'], // the words it is found by
  t: ['text', (v) => typeof v === 'string'], // its title
  art: ['text', (v) => typeof v === 'string'],
  base: ['text', (v) => typeof v === 'string'],
  kind: ['text', (v) => typeof v === 'string'],
  w: ['a number', num], // its size in pixels
  h: ['a number', num],
  b: ['a number', num],
  bu: ['a number', num],
  gone: ['a number', num],
  hq: ['a number', num],
  solid: ['true or false', (v) => typeof v === 'boolean'],
  m: ['two numbers, as [1, 2]', (v) => Array.isArray(v) && v.length === 2 && v.every(num)],
  v: ['its other pictures, as { "side": [12, 30] }', (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(pair)],
};
/** What is wrong with a thing of a mod's list, or ''. */
function wrongWith(it) {
  if (!it || typeof it !== 'object' || Array.isArray(it)) return 'it is not a thing ({ "slug": ... })';
  if (typeof it.slug !== 'string' || !SLUG.test(it.slug)) return 'its "slug" must be small letters, digits and dashes, as "my-lamp"';
  for (const [k, [what, ok]] of Object.entries(FIELDS)) if (k in it && !ok(it[k])) return `its "${k}" must be ${what}`;
  return '';
}
/**
 * The game's categories with a mod's list merged in. The mod's list is laid out as the game's px/index.json, with only
 * its own things in it (a whole copy of the game's works too): a thing with the slug of one of the game's changes
 * what it gives of it (its size, its name...); a new thing goes on the shelf with the same id, or on a new shelf
 * at the end ({ "id": "my-things", "label": "My things", "group": "thing", "items": [...] }).
 */
function mergeIndex(game, mod, note) {
  const cats = game.map((c) => ({ ...c, items: c.items.slice() })),
    at = new Map(), // slug -> [shelf, place on it]
    shelves = new Map(cats.map((c) => [c.id, c]));
  cats.forEach((c) => c.items.forEach((it, n) => at.set(it.slug, [c, n])));
  if (!mod || !Array.isArray(mod.categories)) {
    note('it has no list of shelves ("categories": [ ... ]), so nothing in it is used');
    return cats;
  }
  mod.categories.forEach((mc, ci) => {
    const where = `shelf ${mc && typeof mc.id === 'string' ? '"' + mc.id + '"' : ci + 1}`;
    if (!mc || typeof mc !== 'object' || !Array.isArray(mc.items))
      return note(`${where} has no list of things ("items": [ ... ]), so it is left out`);
    mc.items.forEach((it, n) => {
      const who = it && typeof it.slug === 'string' ? `"${it.slug}"` : `thing ${n + 1}`,
        why = wrongWith(it);
      if (why) return note(`${who} on ${where} is left out: ${why}`);
      const old = at.get(it.slug);
      if (old) return void (old[0].items[old[1]] = { ...old[0].items[old[1]], ...it }); // a change of one of the game's things
      if (!(it.w > 0 && it.h > 0)) return note(`${who} on ${where} is left out: a new thing needs its size in pixels ("w" and "h")`);
      let c = shelves.get(mc.id);
      if (!c) {
        if (typeof mc.id !== 'string' || !SLUG.test(mc.id))
          return note(`${who} is left out: a new shelf needs an "id" of small letters, digits and dashes, as "my-things"`);
        c = {
          id: mc.id,
          label: typeof mc.label === 'string' && mc.label ? mc.label : cap(mc.id.replace(/-/g, ' ')),
          group: GROUPS.includes(mc.group) ? mc.group : 'thing',
          items: [],
        };
        cats.push(c);
        shelves.set(c.id, c);
      }
      const words = it.slug.replace(/-/g, ' ');
      c.items.push({ name: words, t: cap(words), ...it });
      at.set(it.slug, [c, c.items.length - 1]);
    });
  });
  return cats;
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
