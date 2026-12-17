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
import { knowSprite, knowPictures } from '../shared/scene-model.js';
import { kept } from './kept.js';
import { LEGACY_SPRITES } from './legacy-sprites.js';
import { BACKDROPS } from '../shared/backdrops.js'; // plain data, shared with the server
import { readName, theName } from '../shared/names.js';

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
          name: i.name, // the words it is found by
          title: i.t || '', // what it is called: "Tall chair"
          asset: 'p:' + i.slug,
          kind: i.kind,
          solid: !!i.solid,
          group: c.group,
          w: i.w || 16,
          h: i.h || 16,
          v: i.v || null, // its other pictures: { side, used, sideUsed } -> [w, h]
          b: !!i.b, // it has a picture of its back (<slug>.back.png) ...
          bu: !!i.bu, // ... and of its back when used or roused (<slug>.back.used.png)
          base: i.base || 'front', // which way the main picture looks
          res: i.res || 1, // how fine it is drawn: so many pixels of its file to one pixel of a figure
          hq: i.hq || 0, // drawn finer than that: its fine pictures are in px/hq/, so many pixels to one of a figure
        };
        PX.set(i.slug, it);
        knowSprite(it.asset, i); // how much floor each of its pictures takes up
        return it;
      });
      /* old icons, and things taken out as colour copies of others (gone: tools/big/retired.json), are still drawn
       * where a story has them, but no longer offered */
      if (!c.legacy) PIXEL.push({ id: 'px-' + c.id, label: c.label, group: c.group, items: items.filter((it, n) => !c.items[n].gone) });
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
const ownItem = (o) => ({
  name: (o.name || 'my object').toLowerCase(),
  title: o.name || '',
  asset: 'own:' + o.id,
  group: o.group || 'thing',
  kind: o.kind || (o.slug && (PX.get(o.slug) || {}).kind) || 'floor',
  own: true,
});
/** The library's categories with my own objects in them: altered things stand in for the originals, new ones are
 * added to the category they were saved to, and "Campaign sprites" and "My objects" come last. */
export function catsWithOwn(group) {
  const alt = new Map();
  const byCat = new Map();
  for (const o of OWN.values()) {
    if (o.slug) {
      alt.set(o.slug, o);
    } else {
      const k = o.cat || 'own';
      let list = byCat.get(k);
      if (!list) {
        list = [];
        byCat.set(k, list);
      }
      list.push(o);
    }
  }
  const cats = PIXEL.filter((c) => !group || c.group === group).map((c) => {
    const shortId = c.id.startsWith('px-') ? c.id.slice(3) : c.id;
    const extraOwn = [...(byCat.get(c.id) || []), ...(shortId !== c.id ? byCat.get(shortId) || [] : [])];
    return { ...c, items: [...c.items.map((i) => (alt.has(i.asset.slice(2)) ? ownItem(alt.get(i.asset.slice(2))) : i)), ...extraOwn.map(ownItem)] };
  });
  if (!group || group === 'thing') {
    const extra = (id, label) => {
      const items = (byCat.get(id) || []).map(ownItem);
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

/** The other pictures of the story's own things: asset id -> { v: { side, used, sideUsed } (asset ids), base, res }. */
const CUSTOM = new Map();
export function setCustomAssets(assets) {
  CUSTOM.clear();
  for (const a of assets || []) if (a.views || a.base || a.res) CUSTOM.set(a.id, { v: a.views || {}, base: a.base || 'front', res: a.res || 1 });
  knowPictures(assets); // how much floor each takes up
}
/** A picture just sent into the story: what is known of it is known here at once, before the story says so itself
 * (so it stands on the stage at its true size from the first moment). */
export function knowCustom(id, { base, res } = {}) {
  const had = CUSTOM.get(id) || { v: {} };
  CUSTOM.set(id, { ...had, base: base || had.base || 'front', res: res || had.res || 1 });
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
const VIEW_FILE = { side: '.side', used: '.used', sideUsed: '.side.used', down: '.down', back: '.back', backUsed: '.back.used' };
/**
 * Every picture of a thing, whatever kind of asset it is:
 *   { base, res, pics: { '': { url, w }, side, used, sideUsed, down, back, backUsed } }
 * down: a being lying on the floor, beaten (shown when it falls in a fight; few have it).
 * back: the thing or the being looking north, away from us (backUsed: the same, used or roused). Not everything has
 * a picture of its back: pictureOf() shows the front mirrored where there is none.
 * base says which way the main picture looks ('front' or 'side'); w is the width in doll pixels where the catalog
 * knows it (library sprites); res how fine the pictures are drawn (pixels of the file to one doll pixel: 1 to 4, or 8) —
 * every picture that is drawn finer says so itself ({ url, res }). Null for something
 * that is not a picture (an emoji of the first library).
 * fine: a library thing drawn finer than the stage (hq in index.json) is shown with even pixels like all the art; fine
 * asks for its fine pictures instead, as they were drawn (px/hq/; a thing's "Fine picture" switch on the stage).
 */
export function picturesOf(code, asset, fine = false) {
  let main = spriteView(code, asset).img;
  if (!main) return null;
  const lib = pixelInfo(asset);
  let base = lib.base || 'front',
    res = lib.res || 1;
  if (fine && lib.hq && main === `px/${asset.slice(2)}.png`) {
    main = 'px/hq/' + main.slice(3);
    res = lib.hq;
  }
  const pics = { '': { url: main, w: lib.w } };
  if (asset.startsWith('p:') && !main.startsWith('packs/')) {
    const file = (k) => main.replace(/\.png$/, VIEW_FILE[k] + '.png');
    for (const [k, size] of Object.entries(lib.v || {})) pics[k] = { url: file(k), w: size[0] };
    if (lib.b && !pics.back) pics.back = { url: file('back'), w: lib.w }; // a back is as large as its front
    if (lib.bu && !pics.backUsed) pics.backUsed = { url: file('backUsed'), w: (pics.used || pics['']).w };
    if (res > 1) for (const k in pics) pics[k].res = res;
  } else if (asset.startsWith('c:')) {
    const mine = CUSTOM.get(asset.slice(2)) || { v: {} };
    res = mine.res || 1;
    if (res > 1) pics[''].res = res;
    for (const [k, id] of Object.entries(mine.v)) if (id) pics[k] = { url: assetUrl(code, 'c:' + id), ...(res > 1 ? { res } : {}) };
    base = mine.base || 'front';
  } else if (asset.startsWith('own:')) {
    const o = OWN.get(asset.slice(4)) || { pics: {} };
    res = o.res || 1;
    if (res > 1) pics[''].res = res;
    for (const [k, url] of Object.entries(o.pics)) if (k && url) pics[k] = { url, ...(res > 1 ? { res } : {}) };
    base = o.base || 'front';
  }
  return { base, res, pics };
}
/** The one picture to show: seen from the other side and/or used if such a picture exists, else the nearest that does
 * (fine: a thing drawn finer than the stage shown as it was drawn, see picturesOf).
 * From behind (view 'back') a thing without a picture of its back is its front mirrored: { ..., mirror: true }.
 * Fallen (view 'down'): a being lying on the floor, where it has that picture; else as drawn. */
export function pictureOf(code, asset, view, used, fine = false) {
  const all = picturesOf(code, asset, fine);
  if (!all) return null;
  if (view === 'down') return all.pics.down || all.pics['']; // lying on the floor, beaten (where it has such a picture)
  if (view === 'back') {
    const p = all.pics;
    if (used && p.backUsed) return p.backUsed;
    if (used && p.used) return { ...p.used, mirror: true };
    return p.back || { ...p[''], mirror: true };
  }
  const want = view === 'side' ? (used ? 'sideUsed' : 'side') : used ? 'used' : '';
  return all.pics[want] || (want === 'sideUsed' && all.pics.side) || all.pics[''];
}
/** The library entry of a sprite, of the pixel-art library or of the first one (s:), or null. */
const libItem = (asset) =>
  (asset.startsWith('s:') ? LEGACY_SPRITES.get(asset.slice(2)) : asset.startsWith('p:') ? PX.get(asset.slice(2)) : null) || null;
/** A library thing as a person would call it: "Hospital cot", "Innkeeper", "Treasure chest", "Row of rusty
 * lockers" (the reading is in shared/names.js: the server names things the same way). '' when it has none. */
export function plainName(asset) {
  const it = libItem(asset);
  if (!it || !it.name || it.glyph) return '';
  return readName(it.name, asset.slice(2), it.title);
}
/** Short text for an asset, for sentences like "reaches for the wooden treasure chest" (or its own name). */
export function assetLabel(asset, name) {
  if (asset.startsWith('d:')) return name || 'the figure';
  const v = spriteView('', asset);
  if (v.glyph) return name || v.glyph;
  return name || theName(plainName(asset)) || 'it';
}
/** Catalog facts about a pixel sprite: { kind: 'floor'|'wall' } for tiles, { solid } for props. */
export function pixelInfo(asset) {
  if (asset.startsWith('own:')) {
    const o = OWN.get(asset.slice(4));
    if (!o) return {};
    const kind = o.kind || (o.slug && (PX.get(o.slug) || {}).kind) || 'floor'; // an altered library tile is what it was
    return { kind, solid: kind === 'wall', res: o.res || 1 };
  }
  return (asset.startsWith('p:') && PX.get(asset.slice(2))) || {};
}
/** A plain name for a pixel sprite, good enough to show the Player: 'p:old-oak-chest' -> 'Old oak chest'. */
export function spriteTitle(asset) {
  const words = asset.replace(/^[a-z]:/, '').replace(/-/g, ' ');
  return words ? words[0].toUpperCase() + words.slice(1) : 'Thing';
}
/** What an item given to the Player is called when the Director gave it no name: the thing as a person would call it,
 * the same reading as the Director's names for things ("Ornate brass key", "Stack of gold coins"); a thing of the
 * first library by its first two words. */
export function assetName(asset) {
  const it = libItem(asset);
  if (!it || !it.name) return '';
  return it.glyph ? it.name.split(' ').slice(0, 2).join(' ') : plainName(asset);
}

export function backdropCss(code, id) {
  if (id && id.startsWith('c:')) return `url("${assetUrl(code, id)}") center/cover no-repeat #000`;
  if (id && PACK.backdrops[id.slice(2)]) return `url("packs/${PACK.backdrops[id.slice(2)]}") center/cover no-repeat #000`;
  return (BACKDROPS.find((b) => b.id === id) || BACKDROPS[0]).css;
}
