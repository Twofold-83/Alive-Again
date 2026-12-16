/*
 * The scene: the one piece of data a story revolves around. The browser draws it, edits a draft of it and plays
 * it back; the server validates it and keeps the committed copy. This file is loaded by both, so the shape of a
 * scene and the rules that depend on it are written down exactly once.
 *
 * A scene's fields fall into groups with different lifetimes:
 *
 *   the place     backdrop, level, exits, sceneId, weather, mood, drawing      stays until the Director changes it
 *   the cast      entities, heroId                                             stays; lines (say) last one step
 *   the sheet     sheet { inv, stats, points }, battle                         stays
 *   one step      STEP fields: tracks, burst, sfx, card, travel, award,        belong to the step that made them
 *                 levelup, floats
 *   the telling   narration, cam, steps (the earlier steps of a Director turn)
 *   for the Player  choices, ask                                               what the Director wants next turn
 *   by the Player   PLAYER fields, plus roll: what the Player did; shown to the Director, never sent back
 *       action    what the Player wrote, or which of the Director's options they chose
 *       point     an action aimed at the stage: { verb, id } at a thing or { verb, x, y } at a spot ("Open old chest")
 *       use, target   an item from the inventory, and the thing it is used on (target alone: the hero reaches for it)
 *       answer    the reply to what the Director asked      exit      the way out the hero heads for
 *       reacted   what the Player did to clickable things that answered at once ([{ id, verb }])
 *       tripped   the trap the hero walked into             felt, order   the hero's feeling; the order things were done in
 *
 * Every field, with its default and how it is checked, is listed in scene-schema.js; endStep() there clears the
 * groups that are over when a step or a turn ends.
 */

import { HERO_ASSET, newEntity, newScene, migrate, stepFields, playerFields } from './scene-schema.js';
import { weaponKind } from './stats.js';

export { HERO_ASSET, newEntity, newScene, stepFields, playerFields };
export { newAsk, endStep } from './scene-schema.js';
export { MAX_ENTITIES } from './limits.js';

/** A level is a grid of tiles over the backdrop: LEVEL_W x LEVEL_H cells. */
export const LEVEL_W = 16,
  LEVEL_H = 12;

/** Fill in whatever an older or partial scene lacks, so the rest of the code never has to check. */
export const normScene = migrate;
/**
 * The scene as the Player may know it: no invisible things, no invisible ways out — in the steps of a turn neither —,
 * nothing of how the ways between scenes are made (where they are paired, where travellers arrive), and of the
 * campaign's variables only those shown to the Player (`shown`: their ids).
 * (The Director's own copy keeps them; the server sends the Player only this.)
 */
export function playerView(sc, shown) {
  if (!sc) return sc;
  const hid = new Set((sc.entities || []).filter((e) => e.hidden).map((e) => e.id)),
    plan = sc.battle && sc.battle.plan && Object.keys(sc.battle.plan).length,
    keep = shown instanceof Set ? shown : new Set(shown || []),
    vars = sc.vars && Object.keys(sc.vars).some((k) => !keep.has(k));
  if (!hid.size && !plan && !vars && !(sc.exits || []).some((x) => x.hidden || x.pair || x.arrive) && !(sc.steps || []).length) return sc;
  const out = { ...sc },
    seen = (id) => !hid.has(id);
  out.entities = sc.entities.filter((e) => !e.hidden && !(e.tie && hid.has(e.tie.to)));
  if (sc.exits) out.exits = sc.exits.filter((x) => !x.hidden).map(signOnly);
  if (sc.vars) out.vars = Object.fromEntries(Object.entries(sc.vars).filter(([k]) => keep.has(k)));
  if (sc.tracks) out.tracks = sc.tracks.filter((t) => seen(t.id));
  if (sc.floats) out.floats = sc.floats.filter((f) => seen(f.id));
  if (sc.ask && sc.ask.targets) out.ask = { ...sc.ask, targets: sc.ask.targets.filter(seen) };
  if (sc.battle) {
    // what the Director planned for the coming round is a surprise
    const wards = Object.fromEntries(Object.entries(sc.battle.wards || {}).filter(([id]) => seen(id)));
    out.battle = { ...sc.battle, plan: {}, wards };
    if (sc.battle.foes) out.battle.foes = sc.battle.foes.filter(seen);
  }
  if (sc.steps) out.steps = sc.steps.map((f) => playerView(f, keep));
  return out;
}

/** An exit as the Player knows it: the sign, without the way's other end or where travellers arrive. */
function signOnly(x) {
  const o = { ...x };
  delete o.pair;
  delete o.arrive;
  return o;
}

/** Things brought in from elsewhere get new ids (ids: old id -> new id); ties between them keep pointing at the right thing. */
export function withNewIds(list, ids) {
  return list.map((e) => ({ ...e, id: ids.get(e.id), tie: e.tie && ids.has(e.tie.to) ? { ...e.tie, to: ids.get(e.tie.to) } : null }));
}

/** What a thing is called: the name the Director gave it. Until then it has none, and everybody calls it "this". */
export const nameOf = (e) => (e && e.name) || '';
export const called = (e) => nameOf(e) || 'this';
/** The Player's aimed action in words: "Open old chest", "Push here". `label` says what to call a thing nobody has named. */
export function pointText(scene, label = () => 'this') {
  const pt = scene.point,
    e = pt && pt.id && scene.entities.find((x) => x.id === pt.id);
  if (pt && pt.cu) return `${pt.verb} ${pt.name || 'this'}${pt.where ? ` (${pt.where})` : ''}`; // in a close-up
  return pt ? `${pt.verb} ${e ? nameOf(e) || label(e) : 'here'}` : '';
}

/**
 * The hero takes things from the inventory into their hands: want = { l: item id | '', r: item id | '' }.
 * An item in a hand is a thing on the stage, tied to that hand (it follows the arm); an item is in one hand at most.
 * Things already held stay as they are, so the Director's adjustment of how they sit in the hand is kept.
 */
/*
 * Ways of holding a thing in a paper doll's hand: [id, name, for example]. holdTie() gives the tie offsets (from the hand,
 * in the arm's own frame: see core/dolls.js) and the thing's turn about its grip. A figure faces to the right of the
 * picture unless mirrored; the left hand ('l') is the one on the left of the picture. "Hanging down" depends on how
 * tall the thing is, so the stage works it out (story/hold.js); here it is held at the hand.
 */
export const HOLDS = [
  ['upright', 'Upright', 'a torch, a staff'],
  ['forward', 'Forward', 'a sword, a gun'],
  ['hang', 'Hanging down', 'a lantern, a bag'],
  ['shoulder', 'Over the shoulder', 'an axe, a rifle'],
  ['both', 'Two-handed', 'a great sword'],
];
const HOLD_TIE = {
  upright: { dx: 0, dy: 0, rot: 0 },
  forward: { dx: 0.004, dy: 0, rot: 80 },
  hang: { dx: 0, dy: 0, rot: 0 },
  shoulder: { dx: 0.004, dy: -0.036, rot: -40 }, // up by the shoulder, leaning back
  both: { dx: -0.021, dy: -0.006, rot: 30, toBody: true }, // between the two hands, in front of the body
};
/** { dx, dy, rot, front } for holding a thing `how` in `hand`. */
export function holdTie(how, hand) {
  const t = HOLD_TIE[how] || HOLD_TIE.upright,
    side = t.toBody && hand === 'l' ? -1 : 1; // towards the middle of the body from either hand
  return { dx: t.dx * side, dy: t.dy, rot: t.rot, front: true };
}
/** How a weapon is held when it is taken in hand, by its kind (shared/stats.js); anything else is held upright. */
export const KIND_HOLD = {
  blade: 'forward',
  heavy: 'shoulder',
  pole: 'upright',
  dagger: 'forward',
  ranged: 'forward',
  magic: 'upright',
  fist: 'upright',
};
export const holdOf = (item) => (item && item.weapon ? KIND_HOLD[weaponKind(item)] || 'upright' : 'upright');

export function equipHands(scene, want) {
  const hero = scene.entities.find((e) => e.id === scene.heroId);
  if (!hero || !want || typeof want !== 'object') return;
  const inv = scene.sheet.inv,
    pick = { l: inv.find((i) => i.id === want.l) || null, r: inv.find((i) => i.id === want.r) || null };
  if (pick.l && pick.l === pick.r) pick.l = null;
  const inHand = (e, hand) => e.tie && e.tie.to === hero.id && e.tie.hand === hand && e.item;
  for (const hand of ['l', 'r']) {
    const it = pick[hand];
    scene.entities = scene.entities.filter((e) => !inHand(e, hand) || (it && e.item === it.id));
    if (!it || scene.entities.some((e) => inHand(e, hand))) continue;
    const held = holdTie(holdOf(it), hand); // a sword is held forward, a staff upright…
    scene.entities.push(
      newEntity(it.asset, {
        id: `${hero.id}-hand-${hand}`.slice(-24),
        item: it.id,
        name: it.name || '',
        weapon: it.weapon || null,
        scale: 0.8,
        rot: held.rot,
        x: hero.x,
        y: hero.y,
        tie: { to: hero.id, dx: held.dx, dy: held.dy, front: held.front, hand },
      }),
    );
  }
  for (const i of inv) i.eq = pick.l === i ? 'l' : pick.r === i ? 'r' : '';
}

/** The level cell under a point of the stage. */
export function cellAt(x, y) {
  return Math.min(LEVEL_H - 1, Math.floor(y * LEVEL_H)) * LEVEL_W + Math.min(LEVEL_W - 1, Math.floor(x * LEVEL_W));
}
/**
 * How wide each picture of a sprite is on the stage, and how much of it is empty at its left and at its right, in doll
 * pixels: '<asset id>' (as drawn) or '<asset id>|<view>' (side, used, sideUsed, down, back, backUsed) -> [w, left,
 * right]. Filled from public/px/index.json (knowSprite) and from the story's own pictures (knowPictures) by the
 * browser and by the server, so both agree on how much floor a bed takes up.
 */
export const SPRITE_WIDTH = new Map();
/** Know the pictures of a library sprite from its entry in public/px/index.json: w, its margins m: [left, right], its
 * other pictures v: { view: [w, h, left, right] } and which backs it has (b, bu: the size of the front, or of the
 * used picture, where v does not say otherwise). */
export function knowSprite(asset, i) {
  const w = i.w || 16,
    v = i.v || {},
    m = i.m || [],
    put = (k, size, [l = 0, r = 0] = []) => SPRITE_WIDTH.set(asset + (k ? '|' + k : ''), [size, l, r]);
  put('', w, m);
  for (const [k, size] of Object.entries(v)) put(k, size[0], size.slice(2));
  if (i.b && !v.back) put('back', w);
  if (i.bu && !v.backUsed) put('backUsed', (v.used || [w])[0]);
}
/** How wide a picture of the story's own is on the stage, in doll pixels, from its size in pixels (as core/picture.js
 * glyphNode shows it): drawn finer, a res-th of its width; a small one (up to 64 x 64) a pixel to a doll pixel; a
 * larger one stands 1.15 em high, and an em is 1 / 0.0422 doll pixels. */
const ownWidth = ([w, h], res) => (res > 1 ? w / res : w <= 64 && h <= 64 ? w : (1.15 / 0.0422) * (w / Math.max(1, h)));
/** Know the pictures of the story's own (the story's assets as it sends them; box: [w, h, left, right] in pixels of
 * the picture, measured by the server — server/picture-box.js): each thing, and each of its other pictures. */
export function knowPictures(assets) {
  const list = Array.isArray(assets) ? assets : [],
    byId = new Map(list.map((a) => [a.id, a]));
  for (const a of list) {
    if (a.part || a.kind === 'backdrop' || !a.box) continue;
    const res = a.res || 1,
      put = (k, b) => {
        if (!Array.isArray(b) || !(b[0] > 0)) return;
        const w = ownWidth(b, res),
          s = w / b[0];
        SPRITE_WIDTH.set('c:' + a.id + (k ? '|' + k : ''), [w, (b[2] || 0) * s, (b[3] || 0) * s]);
      };
    put('', a.box);
    for (const [k, id] of Object.entries(a.views || {})) put(k, (byId.get(id) || {}).box);
  }
}
/** Which picture of a thing the stage shows (as core/catalog.js pictureOf picks it, from the pictures it has): its
 * view ('' as drawn), and whether that picture is shown mirrored (its back, where no back is drawn). */
function shownAs(e) {
  const has = (k) => SPRITE_WIDTH.has(e.asset + '|' + k);
  if (e.view === 'down') return [has('down') ? 'down' : '', false];
  if (e.view === 'back') {
    if (e.used && has('backUsed')) return ['backUsed', false];
    if (e.used && has('used')) return ['used', true];
    return has('back') ? ['back', false] : ['', true];
  }
  const want = e.view === 'side' ? (e.used ? 'sideUsed' : 'side') : e.used ? 'used' : '';
  if (want && has(want)) return [want, false];
  return [want === 'sideUsed' && has('side') ? 'side' : '', false];
}
/**
 * The base of a thing: the strip of floor it stands on. It decides two things — what is drawn in front of what
 * (a thing whose base line is lower on the stage is nearer, so it is drawn later), and, for a solid thing, where
 * nobody can walk. It is as long as what is drawn of the picture the stage shows — as drawn, turned, used, from
 * behind or fallen: each has its own width, and what is empty at its sides does not count — and by default half a
 * tile deep, right behind the thing's feet. The Director can move the line (a candle on a table stands on the
 * table's base) and make it deeper (a bed seen from the front lies two tiles deep).
 * Returns { x0, x1, y0, y1, y } in stage fractions; y is the base line.
 */
export function baseOf(e) {
  const [view, back] = shownAs(e),
    [px, l, r] = SPRITE_WIDTH.get(e.asset + (view ? '|' + view : '')) || [16, 0, 0],
    u = (e.scale || 1) / 16 / LEVEL_W, // a doll pixel of it, as a fraction of the stage's width
    turned = !!e.flip !== back, // mirrored: what is empty at its left is at its right
    mid = e.x + ((turned ? r - l : l - r) / 2) * u,
    half = ((px - l - r) / 2) * u,
    d = (((e.base && e.base.d) || 0.5) / LEVEL_H) * (e.scale || 1),
    y = e.y + ((e.base && e.base.dy) || 0);
  return { x0: mid - half, x1: mid + half, y0: y - d, y1: y, y };
}
/**
 * Can the hero reach this thing from where they stand? A clickable thing answers only to someone close by: about
 * a tile and a half from the floor it stands on — unless the Director said it can be used from anywhere.
 */
export function withinReach(scene, e) {
  if (e.active && e.active.far) return true;
  const hero = scene.entities.find((x) => x.id === scene.heroId),
    holder = e.tie && scene.entities.find((x) => x.id === e.tie.to);
  if (!hero || holder === hero) return true; // what the hero holds is always at hand
  const b = baseOf(holder ? { ...e, x: holder.x, y: holder.y, base: null } : e),
    dx = Math.max(b.x0 - hero.x, 0, hero.x - b.x1),
    dy = Math.max(b.y0 - hero.y, 0, hero.y - b.y1);
  return (dx * LEVEL_W) ** 2 + (dy * LEVEL_H) ** 2 <= REACH * REACH;
}
export const REACH = 1.6; // in tiles

/** May the hero stand here? Where a level exists only floor tiles will do; the base of a solid thing blocks. */
export function walkable(scene, x, y) {
  if (scene.level) {
    const t = scene.level.pal[parseInt(scene.level.cells[cellAt(x, y)], 36) - 1];
    if (!t || t.k !== 'f') return false;
  }
  for (const e of scene.entities) {
    if (!e.solid || e.hidden || e.id === scene.heroId) continue; // an invisible thing is not in the Player's way
    const b = baseOf(e);
    if (x > b.x0 - 0.014 && x < b.x1 + 0.014 && y > b.y0 - 0.008 && y < b.y1 + 0.012) return false; // a little room for the hero's own width
  }
  return true;
}
/** Where a copy of `e` goes: just beside it on free ground — to the right, or the left when there is no room there,
 * further out if both are taken — on the floor of a room (or on its wall, for a thing on the wall), never off the stage. */
export function besideSpot(scene, e) {
  const tile = (x, y) => scene.level && (scene.level.pal[parseInt(scene.level.cells[cellAt(x, y)], 36) - 1] || {}).k,
    same = (x) => !scene.level || tile(x, e.y) === tile(e.x, e.y);
  for (const dx of [0.09, -0.09, 0.18, -0.18, 0.27, -0.27]) {
    const x = e.x + dx;
    if (x < 0.05 || x > 0.95 || !same(x)) continue;
    if (scene.entities.some((o) => o !== e && Math.hypot(o.x - x, (o.y - e.y) * 0.75) < 0.05)) continue;
    return { x: Math.round(x * 1000) / 1000, y: e.y };
  }
  return freeSpot(scene, 0.62);
}
/** Where to put something new: the freest spot, not on top of someone. `top` is how far up the stage it may land
 * (a backdrop has its ground in the lower part; a tile level can be used all over). */
export function freeSpot(scene, top = 0.3) {
  const onFloor = (x, y) => !scene.level || (scene.level.pal[parseInt(scene.level.cells[cellAt(x, y)], 36) - 1] || {}).k === 'f',
    /* a thing stands on (x, y) and reaches up about a fifth of the stage: never behind the sign of a way out, where a
       press opens the way instead of the thing */
    clearOfSigns = (x, y) => (scene.exits || []).every((s) => Math.abs(s.x - x) > 0.15 || s.y < y - 0.22 || s.y > y + 0.05);
  let best = null,
    fallback = null;
  for (let i = 0; i < 80; i++) {
    const x = 0.1 + Math.random() * 0.8,
      y = top + Math.random() * (0.9 - top),
      gap = Math.min(9, ...scene.entities.map((o) => Math.hypot(o.x - x, (o.y - y) * 0.75)));
    if (!fallback || gap > fallback.gap) fallback = { x, y, gap }; // (a stage with no free floor at all)
    if (!onFloor(x, y) || !clearOfSigns(x, y)) continue; // in a room, things stand on the floor
    if (!best || gap > best.gap) best = { x, y, gap };
  }
  const at = best || fallback;
  return { x: at.x, y: at.y };
}
