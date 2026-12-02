/*
 * The asset catalog. Everything seen or heard in a scene is referred to by an id string; a scene never holds pixels.
 *
 *   p:<slug>     a sprite of the pixel-art library (public/px, drawn by tools/make-big.js); its other pictures
 *                (side, used, side-used) are files next to it
 *   d:<parts>    a paper-doll character (see dolls.js)
 *   c:<id>       a picture stored with one story: uploaded, generated, or drawn in the sprite editor
 *   own:<id>     a drawing kept on this device; put on a stage it is sent to the story and becomes c:<id>
 *   b:<slug>     a built-in backdrop (a CSS painting; rooms are built from tiles on a black one)
 *   m:<name>     a music mood (see shared/sounds.js)
 *   e:<text>     a word or two typed by the Director, shown as a sign (the things screen offers it)
 *   s:<slug>     the first library, of emoji (legacy-sprites.js): still drawn for old stories, no longer offered
 *
 * public/packs/manifest.json can replace any built-in picture by a file:
 *   { "pixel": { "old-oak-chest": "hd/chest.png" }, "backdrops": { "forest": "hd/forest.jpg" }, "sprites": { ... } }
 */
import { SPRITE_WIDTH } from '../shared/scene-model.js';
import { kept } from './kept.js';
import { LEGACY_SPRITES } from './legacy-sprites.js';
import { BACKDROPS } from '../shared/backdrops.js'; // plain data, shared with the server

/* ---------- the pixel-art library (public/px, made by tools/make-sprites.js) ----------
 * Asset ids p:<slug>. PIXEL holds its categories once loaded; each has a group:
 * char | thing | tile | fx, used by the step-by-step "Add something" questions. */
export const PIXEL = [];
const PX = new Map();
export async function loadPixel() {
  try {
    const r = await fetch('px/index.json', { cache: 'no-cache' });
    if (!r.ok) return;
    for (const c of (await r.json()).categories) {
      const items = c.items.map((i) => {
        const it = {
          name: i.name,
          asset: 'p:' + i.slug,
          kind: i.kind,
          solid: !!i.solid,
          group: c.group,
          w: i.w || 16,
          h: i.h || 16,
          v: i.v || null, // its other pictures: { side, used, sideUsed } -> [w, h]
          base: i.base || 'front', // which way the main picture looks
        };
        PX.set(i.slug, it);
        SPRITE_WIDTH.set(it.asset, it.w);
        if (it.v && it.v.side) SPRITE_WIDTH.set(it.asset + '|side', it.v.side[0]); // turned, it takes up another width of floor
        return it;
      });
      if (!c.legacy) PIXEL.push({ id: 'px-' + c.id, label: c.label, group: c.group, items }); // old icons are still drawn, not offered
    }
  } catch {
    /* the library could not be loaded: pickers stay empty, the stage still draws what it can */
  }
}
/** Everything a search can find: the library and my own objects. */
export const allItems = () => catsWithOwn().flatMap((c) => c.items);

/* ---------- my own objects: drawn in the sprite editor, kept on this device (core/kept.js, kept.objects) ----------
 * { id, name, cat, slug, base, pics: { '': dataUrl, side, used, sideUsed }, in: { storyCode: assetId } }
 *   cat    'campaign' (an edited copy of a library thing), 'own' (My objects) or a library category id (px-furniture)
 *   slug   set when this drawing permanently stands in for that library thing on this device
 * In lists an object is the asset 'own:<id>'; put on a stage it is sent to the story and becomes c:<assetId>. */
export const OWN = new Map();
export function loadOwn() {
  OWN.clear();
  for (const o of kept.objects.all()) if (o && o.id && o.pics && o.pics['']) OWN.set(o.id, o); // (drawings of the first sprite editor were brought in with the library)
}
/** Keep my objects on this device: true when they are kept. */
export const keepOwn = () => kept.objects.set([...OWN.values()]);
const ownItem = (o) => ({ name: (o.name || 'my object').toLowerCase(), asset: 'own:' + o.id, group: 'thing', own: true });
/** The library's categories with my own objects in them: altered things stand in for the originals, new ones are
 * added to the category they were saved to, and "Campaign sprites" and "My objects" come last. */
export function catsWithOwn(group) {
  const mine = [...OWN.values()],
    alt = new Map(mine.filter((o) => o.slug).map((o) => [o.slug, o]));
  const cats = PIXEL.filter((c) => !group || c.group === group).map((c) => ({
    ...c,
    items: [
      ...c.items.map((i) => (alt.has(i.asset.slice(2)) ? ownItem(alt.get(i.asset.slice(2))) : i)),
      ...mine.filter((o) => !o.slug && o.cat === c.id).map(ownItem),
    ],
  }));
  if (!group || group === 'thing') {
    const extra = (id, label) => {
      const items = mine.filter((o) => !o.slug && o.cat === id).map(ownItem);
      if (items.length) cats.push({ id: 'px-' + id, label, group: 'thing', items });
    };
    extra('campaign', 'Campaign sprites');
    extra('own', 'My objects');
  }
  return cats;
}

/* ---------- art packs: files that replace built-in pictures ---------- */
export const PACK = { sprites: {}, backdrops: {}, pixel: {} };
export async function loadPack() {
  try {
    const r = await fetch('packs/manifest.json', { cache: 'no-cache' });
    if (r.ok) {
      const j = await r.json();
      Object.assign(PACK.sprites, j.sprites);
      Object.assign(PACK.backdrops, j.backdrops);
      Object.assign(PACK.pixel, j.pixel);
    }
  } catch {
    /* no pack installed: placeholders are used */
  }
}

/** The other pictures of the story's own things: asset id -> { v: { side, used, sideUsed } (asset ids), base }. */
const CUSTOM = new Map();
export function setCustomAssets(assets) {
  CUSTOM.clear();
  for (const a of assets || []) if (a.views || a.base) CUSTOM.set(a.id, { v: a.views || {}, base: a.base || 'front' });
}
export function assetUrl(code, id) {
  return `/api/rooms/${code}/assets/${id.slice(2)}`;
}

/** How to draw a sprite asset: { img: url } or { glyph: text }. */
export function spriteView(code, asset) {
  if (asset.startsWith('c:')) return { img: assetUrl(code, asset) };
  if (asset.startsWith('own:')) return { img: (OWN.get(asset.slice(4)) || { pics: {} }).pics[''] || '' };
  if (asset.startsWith('p:')) return { img: PACK.pixel[asset.slice(2)] ? 'packs/' + PACK.pixel[asset.slice(2)] : `px/${asset.slice(2)}.png` }; // an art pack can replace any pixel sprite
  if (asset.startsWith('s:')) {
    const slug = asset.slice(2),
      it = LEGACY_SPRITES.get(slug);
    return PACK.sprites[slug] ? { img: 'packs/' + PACK.sprites[slug] } : { glyph: it ? it.glyph : '❓' };
  }
  return { glyph: asset.slice(2) };
}
/* ---------- the pictures of a thing: as drawn, from the other side, used, and both ---------- */
const VIEW_FILE = { side: '.side', used: '.used', sideUsed: '.side.used' };
/**
 * Every picture of a thing, whatever kind of asset it is:
 *   { base, pics: { '': { url, w }, side, used, sideUsed } }
 * base says which way the main picture looks ('front' or 'side'); w is the width in doll pixels where the catalog
 * knows it (library sprites). Null for something that is not a picture (an emoji of the first library).
 */
export function picturesOf(code, asset) {
  const main = spriteView(code, asset).img;
  if (!main) return null;
  const lib = pixelInfo(asset),
    pics = { '': { url: main, w: lib.w } };
  let base = lib.base || 'front';
  if (asset.startsWith('p:') && !main.startsWith('packs/'))
    for (const [k, size] of Object.entries(lib.v || {})) pics[k] = { url: main.replace(/\.png$/, VIEW_FILE[k] + '.png'), w: size[0] };
  else if (asset.startsWith('c:')) {
    const mine = CUSTOM.get(asset.slice(2)) || { v: {} };
    for (const [k, id] of Object.entries(mine.v)) if (id) pics[k] = { url: assetUrl(code, 'c:' + id) };
    base = mine.base || 'front';
  } else if (asset.startsWith('own:')) {
    const o = OWN.get(asset.slice(4)) || { pics: {} };
    for (const [k, url] of Object.entries(o.pics)) if (k && url) pics[k] = { url };
    base = o.base || 'front';
  }
  return { base, pics };
}
/** The one picture to show: seen from the other side and/or used if such a picture exists, else the nearest that does. */
export function pictureOf(code, asset, view, used) {
  const all = picturesOf(code, asset);
  if (!all) return null;
  const want = view === 'side' ? (used ? 'sideUsed' : 'side') : used ? 'used' : '';
  return all.pics[want] || (want === 'sideUsed' && all.pics.side) || all.pics[''];
}
/** The library entry of a sprite, of the pixel-art library or of the first one (s:), or null. */
const libItem = (asset) =>
  (asset.startsWith('s:') ? LEGACY_SPRITES.get(asset.slice(2)) : asset.startsWith('p:') ? PX.get(asset.slice(2)) : null) || null;
/* words that never end a name */
const SMALL = new Set(['a', 'an', 'the', 'of', 'with', 'in', 'on', 'and', 'at', 'to', 'into', 'for', 'from', 'by', 'one', 'two', 'three']);
/** A library thing as a person would call it: "Hospital cot", "Innkeeper", "Wooden treasure chest", "Row of rusty
 * lockers". Its description is a list of words to search by, so it is read up to the last of its first five words
 * that its id shares (the id says what it is), four words at most; the Ordinary things come named. '' when it has none. */
export function plainName(asset) {
  const it = libItem(asset);
  if (!it || !it.name || it.glyph) return '';
  if (/^[A-Z]/.test(it.name)) return it.name;
  const words = it.name.split(/\s+/),
    id = asset.slice(2).split('-'),
    shares = (w) => id.some((x) => w === x || (x.length > 2 && w.startsWith(x) && w.length - x.length <= 2)); // (lockers: locker)
  let end = 0;
  for (let i = 0; i < Math.min(5, words.length); i++) if (shares(words[i])) end = i;
  const out = words.slice(0, Math.min(end, 3) + 1);
  while (out.length > 1 && SMALL.has(out[out.length - 1])) out.pop();
  const s = out.join(' ');
  return s[0].toUpperCase() + s.slice(1);
}
/** Short text for an asset, for sentences like "reaches for the wooden treasure chest" (or its own name). */
export function assetLabel(asset, name) {
  if (asset.startsWith('d:')) return name || 'the figure';
  const v = spriteView('', asset);
  if (v.glyph) return name || v.glyph;
  const plain = plainName(asset);
  return name || (plain ? 'the ' + plain[0].toLowerCase() + plain.slice(1) : 'it');
}
/** Catalog facts about a pixel sprite: { kind: 'floor'|'wall' } for tiles, { solid } for props. */
export function pixelInfo(asset) {
  return (asset.startsWith('p:') && PX.get(asset.slice(2))) || {};
}
/** A plain name for a pixel sprite, good enough to show the Player: 'p:old-oak-chest' -> 'Old oak chest'. */
export function spriteTitle(asset) {
  const words = asset.replace(/^[a-z]:/, '').replace(/-/g, ' ');
  return words ? words[0].toUpperCase() + words.slice(1) : 'Thing';
}
/* words that never end a name */
const SMALL_WORDS = new Set(['a', 'an', 'the', 'of', 'with', 'in', 'on', 'and', 'at', 'to', 'into', 'for', 'from', 'by', 'one', 'two', 'three']);
/** What an item given to the Player is called when the Director gave it no name: the thing as a person would call it —
 * "Ornate brass key", "Stack of gold coins", "Wooden treasure chest" (the Ordinary things come named). Its library
 * description is a list of words to search by, so it is read up to the last of its first five words that its id
 * shares (the id says what it is), four words at most. (The same reading as the Director's names for things.) */
export function assetName(asset) {
  const it = libItem(asset);
  if (!it || !it.name) return '';
  if (it.glyph) return it.name.split(' ').slice(0, 2).join(' '); // the first library
  if (/^[A-Z]/.test(it.name)) return it.name;
  const words = it.name.split(/\s+/),
    id = asset.slice(2).split('-'),
    shares = (w) => id.some((x) => w === x || (x.length > 2 && w.startsWith(x) && w.length - x.length <= 2)); // (lockers: locker)
  let end = 0;
  for (let i = 0; i < Math.min(5, words.length); i++) if (shares(words[i])) end = i;
  const out = words.slice(0, Math.min(end, 3) + 1);
  while (out.length > 1 && SMALL_WORDS.has(out[out.length - 1])) out.pop();
  const name = out.join(' ');
  return name[0].toUpperCase() + name.slice(1);
}

export function backdropCss(code, id) {
  if (id && id.startsWith('c:')) return `url("${assetUrl(code, id)}") center/cover no-repeat #000`;
  if (id && PACK.backdrops[id.slice(2)]) return `url("packs/${PACK.backdrops[id.slice(2)]}") center/cover no-repeat #000`;
  return (BACKDROPS.find((b) => b.id === id) || BACKDROPS[0]).css;
}
