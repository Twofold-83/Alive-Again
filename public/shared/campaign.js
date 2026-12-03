/*
 * The campaign of a story, written down once (the browser and the server both use this file).
 *
 * Every story has a campaign: its scenes on the map (room.scenes, each with its saved variations), the ways between
 * them, the title screen (room.info), the rules and settings (room.rules, room.settings), the close-ups
 * (room.closeups), the pictures of its own (room.assets) — and, in room.camp, what belongs to the campaign as a whole:
 *
 *   room.camp = { id, name, rev, mapRev, at, lib, start, hero, locks, endings, vars, cast, dialogue }
 *     id, name    the campaign's identity: the library entry it belongs to on the device, and what it is called
 *     rev         counts every change to the campaign (not to the live game): what the library has seen
 *     mapRev      counts the changes made on the map
 *     lib         the campaign is mirrored to the device's library by itself (a story preparing a campaign)
 *     start       the scene a story begins in ('' = the first one)
 *     hero        the starting hero: the look (LOOK) and the sheet
 *     locks       settings a story started from the campaign may not change (LOCK_KEYS)
 *     endings     ways the story can end: { id, name, title, text, image, mood, kind }
 *     vars        the campaign's variables: { id, name, kind: num | flag | text, value (the starting value), show }
 *     cast        cast set-ups that travel with the campaign: { id, name, at, things }
 *     dialogue    dialogue trees: what beings say and the answers to choose from (shared/dialogue.js)
 *
 * The same campaign as one object — in the library on the device, in a file, sent to start a story:
 *   { twofoldCampaign: 2, id, name, rev, at, type, info, rules, settings, scenes, closeups,
 *     start, hero, locks, endings, vars, cast, dialogue, assets (only in files and uploads: the pictures) }
 *
 * Ways between scenes: an exit is one END of a connector. A connector is two exits that point at each other through
 * `pair`; each end has its sign, a lock, and `arrive`, where whoever comes in through it stands. Ends that lead
 * somewhere are made and removed only by changes on the map; a stage written into its scene owns only the fields of
 * its ends (reconcileExits), so no copy of a scene can ever leave a connector with one end.
 */
import { str, text, num, int, r3, arr, uid, okId, okPic, clamp } from './clean.js';
import { MAX_ENDINGS, MAX_VARS, MAX_CAST_SETS, MAX_VARIANTS, MAX_SCENES, MAX_EXITS } from './limits.js';
import {
  HERO_ASSET,
  ENTITY,
  SCENE,
  newEntity,
  newScene,
  cleanScene,
  cleanSheet,
  newSheet,
  cleanEntities,
  cleanExits,
  cleanVarValues,
  migrate,
  migrateStart,
  endStep,
  freeSignSpot,
  signWidth,
} from './scene-schema.js';
import { walkable, equipHands } from './scene-model.js';
import { cleanRules } from './rules.js';
import { cleanCloseups } from './closeups.js';
import { cleanDialogue } from './dialogue.js';
import { cleanInfo, cleanSettings, cleanMapScenes, cleanAssets, SETTINGS } from './save.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const TIME = (v, d) => int(v, 0, 8.64e15, d);
/** Items with an id of their own (okId, at most `len` long), each id once. */
function unique(list, len = 24) {
  const seen = new Set();
  return arr(list).filter(
    (x) => x && typeof x === 'object' && typeof x.id === 'string' && x.id.length <= len && okId(x.id) && !seen.has(x.id) && seen.add(x.id),
  );
}

/* ---------- the hero: a look and a sheet ---------- */
/** What makes the hero look like themselves (the fields of a thing on the stage). */
export const LOOK = ['asset', 'pose', 'feel', 'scale', 'flip', 'name', 'glow', 'shine'];
const ENT = Object.fromEntries(ENTITY.map((f) => [f.key, f]));
/** The look of a thing on the stage. */
export function heroLook(e) {
  return Object.fromEntries(LOOK.map((k) => [k, clone(e[k] === undefined ? (typeof ENT[k].def === 'function' ? ENT[k].def() : ENT[k].def) : e[k])]));
}
export function cleanHero(h) {
  const o = h && typeof h === 'object' ? h : {},
    out = { asset: str(o.asset, 160) || HERO_ASSET };
  for (const k of LOOK) if (k !== 'asset') out[k] = ENT[k].clean(o[k], o);
  out.sheet = cleanSheet(o.sheet);
  return out;
}
/** The generic hero of a brand-new campaign. */
export function newHero() {
  return cleanHero({ ...heroLook(newEntity(HERO_ASSET)), sheet: newSheet() });
}
/** The hero of a scene as a campaign keeps it: the look of its hero, and its sheet. */
export function heroFrom(scene) {
  const e = scene && (scene.entities || []).find((x) => x.id === scene.heroId);
  return cleanHero({ ...heroLook(e || newEntity(HERO_ASSET)), sheet: (scene && scene.sheet) || newSheet() });
}
/**
 * The campaign's hero on a stage: the look goes onto the scene's hero, who stays where they stand; with `sheet`, the
 * hero's sheet becomes the campaign's starting sheet too (what they hold in their hands follows it). Changes the
 * scene itself, and returns it.
 */
export function applyHero(scene, hero, sheet = false) {
  if (!scene || !hero) return scene;
  const e = (scene.entities || []).find((x) => x.id === scene.heroId);
  if (e) for (const k of LOOK) e[k] = clone(hero[k] === undefined ? e[k] : hero[k]);
  if (sheet) {
    scene.sheet = cleanSheet(hero.sheet);
    const held = (hand) => (scene.sheet.inv.find((i) => i.eq === hand) || { id: '' }).id;
    if (e) equipHands(scene, { l: held('l'), r: held('r') });
  }
  return scene;
}

/* ---------- the parts of a campaign ---------- */
export const LOCK_KEYS = ['player', 'modules', 'turnSeconds', 'actLine', 'actionUi', 'keepSets'];
/** Settings a story started from the campaign may not change: { player, modules, turnSeconds, actLine, actionUi, keepSets }. */
export function cleanLocks(l) {
  const o = l && typeof l === 'object' ? l : {};
  return Object.fromEntries(LOCK_KEYS.map((k) => [k, o[k] === true]));
}
export const ENDING_KINDS = ['good', 'bad', 'plain'];
/** The campaign's endings. An ending's id fits after 'end:' in an exit's `to`. */
export function cleanEndings(list) {
  return unique(list, 20)
    .slice(0, MAX_ENDINGS)
    .map((e) => ({
      id: e.id,
      name: str(e.name, 40) || 'Ending',
      title: str(e.title, 60),
      text: text(e.text, 600),
      image: okPic(e.image) ? e.image : '',
      mood: /^m:[\w-]{1,38}$/.test(e.mood) && e.mood !== 'm:none' ? e.mood : '',
      kind: ENDING_KINDS.includes(e.kind) ? e.kind : 'plain',
    }));
}
export const VAR_KINDS = ['num', 'flag', 'text'];
/** A value as a variable of this kind holds it. */
export function varOfKind(kind, v) {
  return kind === 'flag' ? v === true || v === 'true' : kind === 'text' ? str(v, 60) : int(v, -999999, 999999, 0);
}
/** The campaign's variables: their names, kinds, starting values, and whether the Player is shown them. */
export function cleanVars(list) {
  return unique(list)
    .slice(0, MAX_VARS)
    .map((v) => {
      const kind = VAR_KINDS.includes(v.kind) ? v.kind : 'num';
      return { id: v.id, name: str(v.name, 24) || 'Variable', kind, value: varOfKind(kind, v.value), show: !!v.show };
    });
}
/** The starting values of the campaign's variables, as a scene keeps them (scene.vars). */
export function startVars(camp) {
  return Object.fromEntries(arr(camp && camp.vars).map((v) => [v.id, v.value]));
}
/** A variable's value in this scene (or, if the scene has none yet, its starting value in `defs`, the campaign's variables). */
export function varValue(scene, id, defs) {
  const v = scene && scene.vars ? scene.vars[id] : undefined;
  if (v !== undefined) return v;
  const d = arr(defs).find((x) => x.id === id);
  return d ? d.value : undefined;
}
/** Change a variable's value in this scene. With `defs` (the campaign's variables) only one of them, as its kind holds it. */
export function setVar(scene, id, value, defs) {
  const d = arr(defs).find((x) => x.id === id);
  if (!scene || !okId(id) || (defs && !d)) return false;
  scene.vars = { ...(scene.vars || {}), [id]: d ? varOfKind(d.kind, value) : cleanVarValues({ [id]: value })[id] };
  return true;
}
/** Cast set-ups: things on a stage, kept together to be put on another one ({ id, name, at, things }). */
export function cleanCastSets(list) {
  return unique(list)
    .slice(0, MAX_CAST_SETS)
    .map((c) => ({ id: c.id, name: str(c.name, 40) || 'Cast', at: TIME(c.at, 0), things: cleanEntities(c.things).entities }));
}
/** Dialogue trees are cleaned by their own cleaner (shared/dialogue.js). */
export { cleanDialogue };
/** Saved versions of a scene of the map ("Hall — after the fire"): { id, name, at, scene }. */
export function cleanVariants(list) {
  return unique(list)
    .filter((v) => v.scene && typeof v.scene === 'object')
    .slice(0, MAX_VARIANTS)
    .map((v) => ({ id: v.id, name: str(v.name, 40) || 'Variation', at: TIME(v.at, 0), scene: cleanScene(v.scene, newScene(), true) }));
}
/** Copies of scenes changed on the workbench and kept for later: { [scene id]: { scene, at } }. */
export function cleanLater(l) {
  const out = {};
  if (l && typeof l === 'object' && !Array.isArray(l))
    for (const [id, v] of Object.entries(l).slice(0, MAX_SCENES))
      if (okId(id) && v && typeof v === 'object' && v.scene && typeof v.scene === 'object')
        out[id] = { scene: cleanScene(v.scene, newScene(), true), at: TIME(v.at, 0) };
  return out;
}

/* ---------- the campaign of a story: room.camp ---------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** What a new campaign is called until it is renamed: "New campaign, 2 Dec". */
export function campName(at = Date.now()) {
  const d = new Date(at);
  return `New campaign, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
export function newCamp(props = {}) {
  const at = Date.now();
  return {
    id: uid(),
    name: campName(at),
    rev: 0,
    mapRev: 0,
    at,
    lib: false,
    start: '',
    hero: newHero(),
    locks: cleanLocks(),
    endings: [],
    vars: [],
    cast: [],
    dialogue: [],
    ...props,
  };
}
/** Whatever is sent becomes a valid room.camp. What is not sent stays as it was in `prev` (a new campaign's, without one). */
export function cleanCamp(c, prev) {
  const o = c && typeof c === 'object' ? c : {},
    p = prev || newCamp(),
    has = (k) => o[k] !== undefined;
  return {
    id: okId(o.id) ? o.id : p.id,
    name: str(o.name, 40) || p.name,
    rev: int(o.rev, 0, 1e9, p.rev || 0),
    mapRev: int(o.mapRev, 0, 1e9, p.mapRev || 0),
    at: TIME(o.at, p.at || Date.now()),
    lib: typeof o.lib === 'boolean' ? o.lib : !!p.lib,
    start: has('start') ? (okId(o.start) ? o.start : '') : p.start || '',
    hero: cleanHero(has('hero') ? o.hero : p.hero),
    locks: cleanLocks(has('locks') ? o.locks : p.locks),
    endings: cleanEndings(has('endings') ? o.endings : p.endings),
    vars: cleanVars(has('vars') ? o.vars : p.vars),
    cast: cleanCastSets(has('cast') ? o.cast : p.cast),
    dialogue: cleanDialogue(has('dialogue') ? o.dialogue : p.dialogue),
  };
}

/* ---------- the campaign as one object: the library, files, starting a story ---------- */
const CAMP_PARTS = ['start', 'hero', 'locks', 'endings', 'vars', 'cast', 'dialogue'];
/** A story's campaign as one object (without its pictures: a file or an upload adds `assets`). `r` is a room on the
 * server, or the state a browser has of it. */
export function campaignOf(r) {
  const camp = r.camp || newCamp();
  return clone({
    twofoldCampaign: 2,
    id: camp.id,
    name: camp.name,
    rev: camp.rev,
    at: camp.at,
    type: r.rules && r.rules.type !== 'rpg' ? r.rules.type : '',
    info: r.info || cleanInfo({}),
    rules: r.rules || cleanRules({}),
    settings: r.settings || SETTINGS,
    scenes: r.scenes || [],
    closeups: r.closeups || [],
    ...Object.fromEntries(CAMP_PARTS.map((k) => [k, camp[k]])),
  });
}
/** A campaign as the first version kept it on the device (not a saved game, not a file of scenes). */
const isV1 = (c) => c.twofoldCampaign == null && c.twofoldSave == null && c.twofoldScenes == null && Array.isArray(c.scenes);
/** Whatever is brought as a campaign becomes a valid one ({ twofoldCampaign: 2 }), or null. A campaign kept by an
 * older version is brought up to date (migrateCampaign). */
export function cleanCampaign(c) {
  if (!c || typeof c !== 'object') return null;
  if (c.twofoldCampaign !== 2) return isV1(c) ? migrateCampaign(c) : null;
  const camp = cleanCamp(c, newCamp({ name: 'Campaign' })),
    scenes = cleanMapScenes(c.scenes),
    type = c.type === 'free' || c.type === 'adventure' ? c.type : '';
  return {
    twofoldCampaign: 2,
    id: camp.id,
    name: camp.name,
    rev: camp.rev,
    at: camp.at,
    type,
    info: cleanInfo(c.info),
    rules: cleanRules({ ...(c.rules && typeof c.rules === 'object' ? c.rules : {}), type: type || 'free' }),
    settings: cleanSettings(c.settings, SETTINGS),
    scenes,
    closeups: cleanCloseups(c.closeups),
    ...Object.fromEntries(CAMP_PARTS.map((k) => [k, camp[k]])),
    start: scenes.some((d) => d.id === camp.start) ? camp.start : scenes.length ? scenes[0].id : '',
    assets: cleanAssets(c.assets),
  };
}
/**
 * A campaign becomes the campaign of this story (its pictures are already there): the title screen, the rules and
 * settings, the scenes, the close-ups and room.camp. `type` is the kind of story it is played as (a new story takes
 * the campaign's own, one it is loaded into keeps its own). The stage is not touched (see startFrom on the server).
 */
export function applyCampaign(room, c, type) {
  const t = type || c.type || (room.rules && room.rules.type) || 'free';
  Object.assign(room, {
    info: cleanInfo(c.info),
    rules: cleanRules({ ...c.rules, type: t }),
    settings: cleanSettings(c.settings, SETTINGS),
    scenes: cleanMapScenes(c.scenes),
    closeups: cleanCloseups(c.closeups),
  });
  room.camp = cleanCamp({ ...Object.fromEntries(['id', 'name', 'rev', 'at', ...CAMP_PARTS].map((k) => [k, c[k]])), lib: !!room.prep, mapRev: 0 });
  if (room.camp.start && !room.scenes.some((d) => d.id === room.camp.start)) room.camp.start = '';
  return room;
}
/** The scene a story begins in: the campaign's start, else the first one. */
export function startScene(room) {
  const scenes = room.scenes || [];
  return scenes.find((d) => d.id === (room.camp && room.camp.start)) || scenes[0] || null;
}
/** A picture brought as a data URL becomes one of the campaign's own pictures, or null. */
function dataUrlAsset(url, name) {
  const m = /^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/.exec(typeof url === 'string' ? url : '');
  return m ? cleanAssets([{ id: uid(), kind: 'backdrop', name, mime: m[1], data: m[2] }])[0] || null : null;
}
/**
 * A campaign kept by the first version — { id, name, at, scenes, title: { title, text, onTop, picture (a data URL) } }
 * — becomes one of today's. Its hero is the hero of its first scene (look and sheet), so campaigns prepared before
 * get their hero back; its title picture becomes a picture of its own; the ways between its scenes are paired, and
 * a scene's starting point becomes the arrival point of its ways in. Its type is not known ('').
 */
export function migrateCampaign(old) {
  if (!old || typeof old !== 'object') return null;
  if (old.twofoldCampaign === 2) return cleanCampaign(old);
  const raw = arr(old.scenes).filter((d) => d && d.scene && typeof d.scene === 'object'),
    hero = raw.length ? heroFrom(migrate(cleanScene(raw[0].scene, newScene(), true))) : newHero(),
    t = old.title && typeof old.title === 'object' ? old.title : {},
    pic = dataUrlAsset(t.picture, 'Title picture'),
    scenes = cleanMapScenes(raw);
  for (const d of scenes) {
    migrateStart(d.scene, true);
    applyHero(d.scene, hero);
    d.scene.sheet = newSheet(); // the sheet lives with the campaign's hero
  }
  return cleanCampaign({
    twofoldCampaign: 2,
    id: okId(old.id) ? old.id : uid(),
    name: str(old.name, 40) || 'Campaign',
    rev: 0,
    at: TIME(old.at, Date.now()),
    type: '',
    info: { title: t.title, text: t.text, image: pic ? 'c:' + pic.id : '', onTop: !!t.onTop && !!pic },
    scenes,
    start: scenes.length ? scenes[0].id : '',
    hero,
    assets: pic ? [pic] : [],
  });
}

/* ---------- a stage and its scene on the map ---------- */
/**
 * What a scene of the map keeps of a stage: the place and the things on it — nothing of a turn (no steps, lines,
 * narration, camera, what was asked or done). The hero keeps only their spot: the look is the campaign's, and the
 * sheet lives with the campaign's hero and in the live game.
 */
export function placeOf(stage) {
  const sc = endStep(migrate(clone(stage)), {
    did: true,
    roll: true,
    steps: true,
    narration: true,
    choices: true,
    ask: true,
    lines: 'all',
    once: true,
  });
  Object.assign(sc, { cam: null, battle: null, inspect: null, sheet: newSheet(), vars: {} });
  delete sc.said;
  delete sc.rollWant;
  return sc;
}
/** A scene of the map, put on the stage exactly as it was saved, with the campaign's hero (look and starting sheet) and
 * the starting values of its variables. */
export function sceneForStage(doc, camp) {
  const sc = placeOf(doc.scene);
  sc.sceneId = doc.id;
  if (camp) {
    applyHero(sc, camp.hero, true);
    sc.vars = startVars(camp);
  }
  return sc;
}

/** The copy of a scene of the map the workbench starts from (DESIGN-C 3.8): the one kept for later (`later`), else the
 * scene as the map has it, with the campaign's hero. The story makes it when the workbench opens (server/campaign.js
 * actBenchOpen); the Director's screen makes it again after a reload, to tell what has changed since (story/bench.js). */
export function benchStart(doc, camp, later) {
  return Object.assign(cleanScene(later ? clone(later.scene) : sceneForStage(doc, camp), newScene(), true), { sceneId: doc.id });
}

/** Every picture of the story's own that something uses (a scene, a close-up, a title, a whole campaign...), with the
 * other views of those pictures (`assets`: the pictures, as a story or the library keeps them). */
export function picsOf(x, assets = []) {
  const ids = new Set();
  for (const m of JSON.stringify(x === undefined ? null : x).matchAll(/"c:([a-f0-9]{12})"/g)) ids.add(m[1]);
  const byId = new Map(arr(assets).map((a) => [a.id, a]));
  for (const id of [...ids]) {
    const a = byId.get(id);
    if (a && a.views) for (const v of Object.values(a.views)) if (typeof v === 'string') ids.add(v);
  }
  return [...ids];
}

/* ---------- the ways between scenes ---------- */
/** An end that leads to a scene (an exit to an ending, or to nowhere, is the stage's own sign). */
export const connected = (x) => !!x.to && !x.to.startsWith('end:');
/**
 * Exits without a matching end get one where the match is clear: A's exit to B pairs with B's first unpaired exit to
 * A. A pair that does not point back is undone first. Changes the scenes of the map, and returns them.
 */
export function pairExits(scenes) {
  const byId = new Map(arr(scenes).map((d) => [d.id, d])),
    exitsOf = (id) => (byId.has(id) && byId.get(id).scene ? byId.get(id).scene.exits || [] : []);
  for (const d of byId.values())
    for (const x of exitsOf(d.id)) {
      if (!x.pair) continue;
      const y = exitsOf(x.to).find((e) => e.id === x.pair);
      if (y && y.to === d.id && (!y.pair || y.pair === x.id)) y.pair = x.id;
      else x.pair = '';
    }
  for (const d of byId.values())
    for (const x of exitsOf(d.id)) {
      if (x.pair || !connected(x) || x.to === d.id) continue;
      const y = exitsOf(x.to).find((e) => !e.pair && e.to === d.id);
      if (!y) continue;
      x.pair = y.id;
      y.pair = x.id;
    }
  return scenes;
}
const END_FIELDS = ['label', 'x', 'y', 'locked', 'hidden', 'arrive'];
/**
 * A stage is written into its scene: which ends lead where is the scene's (they are made and removed only on the map),
 * how each end looks and works (its sign, lock, visibility, arrival point) is the stage's. Ends the stage lacks come
 * back as the scene has them; ends the scene does not have are dropped from the stage; signs that lead nowhere (or to
 * an ending) are the stage's own. Returns the exits of the scene.
 */
export function reconcileExits(stageExits, sceneExits) {
  const mine = new Map(
      arr(sceneExits)
        .filter(connected)
        .map((y) => [y.id, y]),
    ),
    out = [];
  for (const s of arr(stageExits)) {
    const y = mine.get(s.id);
    if (y) {
      out.push({ ...clone(y), ...clone(Object.fromEntries(END_FIELDS.map((k) => [k, s[k] === undefined ? y[k] : s[k]]))) });
      mine.delete(s.id);
    } else if (!connected(s)) out.push(clone(s));
  }
  for (const y of mine.values()) out.push(clone(y));
  /* a scene has room for MAX_EXITS ways out: signs that lead nowhere make way first, so no way is ever cut in half */
  for (let i = out.length - 1; out.length > MAX_EXITS && i >= 0; i--) if (!connected(out[i])) out.splice(i, 1);
  return out;
}
/**
 * A stage kept before the ways between scenes were kept whole may have a way out to another scene that its scene of the
 * map never got (the sign was only on the stage): the scene of the map takes it, so the way is not lost when the stage
 * is next written into its scene. Changes the scenes, and returns them.
 */
export function adoptWays(scenes, stage) {
  const d = stage && stage.sceneId && arr(scenes).find((x) => x.id === stage.sceneId);
  if (!d || !d.scene) return scenes;
  const have = new Set((d.scene.exits ||= []).map((x) => x.id));
  for (const x of arr(stage.exits))
    if (x && connected(x) && x.to !== d.id && !have.has(x.id) && d.scene.exits.length < MAX_EXITS) {
      d.scene.exits.push({ ...clone(x), pair: '' });
      have.add(x.id);
    }
  return pairExits(scenes);
}
/**
 * Just inside the way in, beside its sign — clear of it: a sign's box stands on its spot by the same share of its width
 * as the spot is of the stage's (stage/render.js), so it never leaves the stage; the hero stands a step past its inner
 * edge (by a side wall), under it (at the back) or above it (at the front).
 */
export function besideSign(x) {
  const w = signWidth(x.label), // (about how wide the sign is drawn)
    left = x.x - x.x * w,
    right = left + w;
  if (x.x < 0.3 || x.x > 0.7) return { x: clamp(x.x < 0.5 ? right + 0.07 : left - 0.07, 0.04, 0.96), y: clamp(x.y + 0.06, 0.1, 0.98) };
  return { x: clamp(x.x, 0.04, 0.96), y: clamp(x.y < 0.5 ? x.y + 0.32 : x.y - 0.1, 0.1, 0.98) };
}
/** Where the scene's own hero stands. */
export function heroSpot(scene) {
  const e = (scene.entities || []).find((x) => x.id === scene.heroId);
  return e ? { x: e.x, y: e.y } : { x: 0.5, y: 0.8 };
}
/** The nearest spot to `at` where the hero may stand (not on a wall, not inside a solid thing). */
export function nearestStandable(scene, at) {
  if (walkable(scene, at.x, at.y)) return { x: r3(at.x), y: r3(at.y) };
  for (let r = 0.02; r <= 0.7; r += 0.02)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * Math.PI,
        x = clamp(at.x + Math.cos(a) * r, 0.03, 0.97),
        y = clamp(at.y + Math.sin(a) * r, 0.1, 0.98);
      if (walkable(scene, x, y)) return { x: r3(x), y: r3(y) };
    }
  return { x: r3(num(at.x, 0, 1, 0.5)), y: r3(num(at.y, 0, 1, 0.8)) };
}
/**
 * Where the hero stands on arriving in `toScene` from the scene `fromId`, through the exit `viaExit` (of the scene left;
 * none: the story was moved there): at the arrival point of the end they come in through — the end paired with the
 * exit taken, else the way back to where they came from — or beside its sign; with no way in, where the scene's own hero
 * stands. A scene that still has an older starting point uses it for every way in that has no arrival point of its own.
 * Only for travelling: a scene opened to be prepared is shown exactly as it was saved.
 */
export function arrival(toScene, fromId, viaExit) {
  const exits = toScene.exits || [],
    end = (viaExit && viaExit.pair && exits.find((y) => y.id === viaExit.pair)) || (fromId && exits.find((y) => y.to === fromId)) || null,
    old = toScene.start || null,
    at = end ? end.arrive || old || besideSign(end) : old || heroSpot(toScene);
  return nearestStandable(toScene, at);
}

/* ---------- going from scene to scene ---------- */
const PLACE = SCENE.filter((f) => f.life === 'place');
/** The stage becomes the place of `scene`: every field of the place (backdrop, music, weather, darkness, level, drawing,
 * ways out, the scene it is), so nothing of the place it was stays behind. Changes the stage, and returns it. */
export function putPlace(stage, scene) {
  for (const f of PLACE) stage[f.key] = clone(scene[f.key] !== undefined ? scene[f.key] : typeof f.def === 'function' ? f.def() : f.def);
  return stage;
}
/**
 * Who goes along when the hero leaves a scene — everyone but the hero: what the hero carries (tied to them), whoever
 * goes along with them (`follow`, unless `followers` is false), and what those carry.
 */
export function travellers(scene, followers = true) {
  const all = scene.entities || [],
    me = all.find((e) => e.id === scene.heroId);
  if (!me) return [];
  const go = new Set([me.id]);
  if (followers) for (const e of all) if (e.follow) go.add(e.id);
  for (let grew = true; grew;) {
    grew = false;
    for (const e of all)
      if (!go.has(e.id) && e.tie && go.has(e.tie.to)) {
        go.add(e.id);
        grew = true;
      }
  }
  return all.filter((e) => e !== me && go.has(e.id));
}

/* ---------- changes of the map ---------- */
/** Where the two ends of a new way between scenes `a` and `b` of the map stand on their stages: on the side that faces the
 * other scene on the map, on a spot no sign of theirs is on yet (another height on that side, or the next side round), so
 * every way can be seen and taken ({ a: { x, y }, b: { x, y } }). */
export function endsFacing(a, b) {
  const dx = b.mx - a.mx,
    dy = b.my - a.my,
    side = Math.abs(dx) >= Math.abs(dy),
    wall = (far) => (side ? (far ? 'right' : 'left') : far ? 'front' : 'back'),
    signs = (d) => (d.scene && d.scene.exits) || [];
  return { a: freeSignSpot(signs(a), wall(side ? dx > 0 : dy > 0), b.name), b: freeSignSpot(signs(b), wall(side ? dx <= 0 : dy <= 0), a.name) };
}
const refuse = (why) => {
  throw new Error(why);
};
/**
 * Scenes from a campaign, a place or a file, with new ids for them and their ways out: the ways among them stay as they
 * were (both ends, paired), the ways to scenes not among them go. (Scenes without ids get some first.)
 */
export function freshScenes(scenes) {
  const ok = arr(scenes)
      .filter((s) => s && s.scene && Array.isArray(s.scene.entities))
      .map((s, i) => (s.id ? s : { ...s, id: `scene-${i}` })),
    ids = new Map(ok.map((s) => [s.id, uid()])),
    ends = new Map(ok.flatMap((s) => (s.scene.exits || []).map((x) => [`${s.id} ${x.id}`, uid()])));
  return ok.map((s) => {
    const scene = migrate(clone(s.scene));
    scene.exits = scene.exits
      .filter((x) => ids.has(x.to) && x.to !== s.id)
      .map((x) => ({ ...x, id: ends.get(`${s.id} ${x.id}`), to: ids.get(x.to), pair: ends.get(`${x.to} ${x.pair}`) || '' }));
    return { id: ids.get(s.id), name: s.name, mx: s.mx, my: s.my, scene, variants: s.variants || [] };
  });
}

/** An id for something new comes with the change (the browser makes it), so the map comes out the same everywhere. */
const newId = (v) => (okId(v) ? v : refuse('That change of the map is incomplete'));
/** One end of a way, as a scene keeps it. */
const cleanEnd = (x) => cleanExits([x])[0];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
/** A scene as the map keeps it: its place and its things. */
function mapDoc(d, id) {
  const scene = placeOf(d.scene && typeof d.scene === 'object' ? d.scene : newScene());
  scene.sceneId = id;
  return { id, name: str(d.name, 40) || 'Untitled scene', mx: r3(num(d.mx, 0, 1, 0.5)), my: r3(num(d.my, 0, 1, 0.5)), scene, variants: [] };
}
/**
 * One change of the map. Every change made on the map (and to the ways between scenes, from an exit's screen) is one of
 * these, applied the same way by the server to the story and by the browser to what it shows:
 *   { op: 'add', doc }                       a scene { id, name, mx, my, scene } (room next door, a saved room, the stage)
 *   { op: 'addScenes', scenes }              scenes with the ways among them (a campaign's, a ready-made place, a file):
 *                                            as many as fit on the map
 *   { op: 'rename', id, name }  { op: 'move', id, mx, my }  { op: 'start', id }
 *   { op: 'dup', id, newId, mx, my }         a copy, unconnected
 *   { op: 'delete', id }                     and every way leading to it
 *   { op: 'restore', doc, ends, start }      what a delete (or the removal of a way) took, back: the scene { id, name,
 *                                            mx, my, scene, variants } (if any; `start`: it was where a story begins) and
 *                                            ends of ways in other scenes [{ id, exit }]
 *   { op: 'connect', a, b, ends: { a, b } }  a way in both directions: two ends, paired
 *   { op: 'link', from, exit, to, back, far }   an exit of scene `from` leads to `to` (a scene, 'end:<ending>', or '' for
 *                                            nowhere): the end in `to` is made (id `far`; back 'one': hidden and locked,
 *                                            a way in with no way back) or moved, the old one goes
 *   { op: 'unlink', id, exitId }             an end and its pair
 *   { op: 'disconnect', a, b }  { op: 'lock', a, b, locked }   every way between two scenes
 *   { op: 'end', id, exitId, fields }        one end's sign, lock, visibility and arrival point
 *   { op: 'variant', id, variant: { id, name, at, scene } }   { op: 'variantDrop', id, variantId }
 *   { op: 'stageInto', id, scene, without }  a stage becomes the scene: its ways reconciled with the map's, without
 *                                            the things in `without` (whoever goes along with the hero)
 * `ctx.stages`: stages showing scenes of this map (the story's stage, the Director's draft): a change to the ways of
 * their scene is made on them too, so no stage shows a way the map does not have. `ctx.camp`: the campaign (its start).
 * Changes `scenes` and the stages; returns the ids of the scenes whose content changed. Throws (saying why) when the
 * change cannot be made.
 */
export function applyMapOp(scenes, op, ctx = {}) {
  const o = op && typeof op === 'object' ? op : {},
    stages = arr(ctx.stages).filter((st) => st && typeof st === 'object'),
    touched = new Set(),
    doc = (id) => (typeof id === 'string' && id && scenes.find((d) => d.id === id)) || null,
    need = (id) => doc(id) || refuse('That scene is not on the map any more'),
    exitsOf = (d) => (d.scene.exits ||= []),
    endIn = (d, id) => exitsOf(d).find((x) => x.id === id) || null,
    onStage = (d, id) => {
      for (const st of stages) if (st.sceneId === d.id) for (const x of st.exits || []) if (x.id === id) return x;
      return null;
    };
  /** The ways out of scene `id` change: on the map, and on every stage that shows it. */
  const ways = (id, fn) => {
    const d = doc(id);
    if (d) d.scene.exits = fn(exitsOf(d));
    for (const st of stages) if (st.sceneId === id) st.exits = fn(st.exits || []);
    touched.add(id);
  };
  /* what an end is made of: a new one whole; one there already takes only `keys` (a stage keeps its own sign) */
  const put =
    (end, keys = ['to', 'pair']) =>
    (xs) =>
      xs.some((x) => x.id === end.id) ? xs.map((x) => (x.id === end.id ? { ...x, ...clone(pick(end, keys)) } : x)) : [...xs, clone(end)];
  const drop = (pred) => (xs) => xs.filter((x) => !pred(x));
  const set = (pred, fields) => (xs) => xs.map((x) => (pred(x) ? { ...x, ...clone(fields) } : x));
  const roomOn = (d) => exitsOf(d).length < MAX_EXITS || refuse(`“${d.name}” has no room for another way out (${MAX_EXITS} at most)`);
  const roomFor = (n) => scenes.length + n <= MAX_SCENES || refuse(`The map is full: it holds ${MAX_SCENES} scenes`);
  const fresh = (id) => (doc(id) ? refuse('That scene is on the map already') : id);
  const endScene = (id, exitId) => (id ? need(id) : scenes.find((d) => endIn(d, exitId))) || refuse('That way out is not on the map any more');
  switch (o.op) {
    case 'add': {
      roomFor(1);
      const d = o.doc && typeof o.doc === 'object' ? o.doc : {};
      scenes.push(mapDoc(d, fresh(newId(d.id))));
      pairExits(scenes);
      touched.add(d.id);
      break;
    }
    case 'addScenes': {
      const list = arr(o.scenes)
          .filter((d) => d && typeof d === 'object' && d.scene && typeof d.scene === 'object')
          .slice(0, Math.max(0, MAX_SCENES - scenes.length)),
        ids = new Set();
      for (const d of list) {
        if (ids.has(fresh(newId(d.id)))) refuse('That change of the map is incomplete');
        ids.add(d.id);
      }
      for (const d of list) {
        const nd = mapDoc(d, d.id);
        nd.scene.exits = nd.scene.exits.filter((x) => ids.has(x.to) && x.to !== d.id); // only the ways among them
        nd.variants = clone(arr(d.variants));
        scenes.push(nd);
        touched.add(d.id);
      }
      pairExits(scenes);
      break;
    }
    case 'rename': {
      /* a sign that leads there and was named after the scene takes the new name too (one the Director wrote stays) */
      const d = need(o.id),
        was = d.name,
        named = (y) => y.to === d.id && y.label === was;
      d.name = str(o.name, 40) || 'Untitled scene';
      for (const x of scenes)
        if (x !== d && (exitsOf(x).some(named) || stages.some((st) => st.sceneId === x.id && (st.exits || []).some(named))))
          ways(x.id, set(named, { label: d.name }));
      break;
    }
    case 'move': {
      const d = need(o.id);
      d.mx = r3(num(o.mx, 0, 1, d.mx));
      d.my = r3(num(o.my, 0, 1, d.my));
      break;
    }
    case 'start':
      if (ctx.camp) ctx.camp.start = o.id ? need(o.id).id : '';
      break;
    case 'dup': {
      const d = need(o.id);
      roomFor(1);
      const copy = mapDoc({ ...d, name: `${d.name} (copy)`, mx: o.mx, my: o.my }, fresh(newId(o.newId)));
      copy.scene.exits = []; // a copy starts unconnected
      scenes.push(copy);
      touched.add(copy.id);
      break;
    }
    case 'delete': {
      const d = need(o.id);
      scenes.splice(scenes.indexOf(d), 1);
      for (const x of scenes)
        if (exitsOf(x).some((y) => y.to === d.id))
          ways(
            x.id,
            drop((y) => y.to === d.id),
          );
      for (const st of stages)
        if ((st.exits || []).some((y) => y.to === d.id)) {
          st.exits = st.exits.filter((y) => y.to !== d.id);
          touched.add(st.sceneId);
        }
      if (ctx.camp && ctx.camp.start === d.id) ctx.camp.start = '';
      touched.add(d.id);
      break;
    }
    case 'restore': {
      /* taken back a moment after it was deleted: the scene as it was, and the ends of its ways in the other scenes */
      const d = o.doc && typeof o.doc === 'object' ? o.doc : null,
        ends = arr(o.ends).filter((e) => e && typeof e === 'object' && e.exit && typeof e.exit === 'object');
      if (d) {
        roomFor(1);
        const back = new Set([...scenes.map((x) => x.id), d.id]),
          nd = mapDoc(d, fresh(newId(d.id)));
        nd.scene.exits = nd.scene.exits.filter((x) => !connected(x) || back.has(x.to)); // (not to a scene deleted meanwhile)
        nd.variants = clone(arr(d.variants)).slice(-MAX_VARIANTS);
        scenes.push(nd);
        touched.add(nd.id);
        if (ctx.camp && o.start) ctx.camp.start = nd.id;
      }
      for (const e of ends) {
        const S = doc(e.id),
          x = cleanEnd(e.exit);
        if (!S || !x || !okId(x.id) || endIn(S, x.id) || (connected(x) && !doc(x.to)) || exitsOf(S).length >= MAX_EXITS) continue;
        ways(S.id, put(x));
      }
      pairExits(scenes);
      break;
    }
    case 'connect': {
      const A = need(o.a),
        B = need(o.b);
      if (A === B) refuse('A scene cannot be connected to itself');
      const ab = exitsOf(A).filter((x) => x.to === B.id),
        ba = exitsOf(B).filter((y) => y.to === A.id);
      if (ab.some((x) => ba.some((y) => x.pair === y.id && y.pair === x.id))) break; // they are connected already
      const free = (list, other) => list.find((x) => !x.pair || !other.some((y) => y.id === x.pair)) || null,
        ua = free(ab, ba),
        ub = free(ba, ab),
        ends = o.ends && typeof o.ends === 'object' ? o.ends : {},
        spots = endsFacing(A, B),
        make = (e, to, spot) => {
          const x = e && typeof e === 'object' ? e : {};
          return cleanEnd({ ...spot, ...pick(x, END_FIELDS), id: newId(x.id), to: to.id, label: x.label || to.name, pair: '', arrive: null });
        };
      if (!ua) roomOn(A);
      if (!ub) roomOn(B);
      const xa = ua ? { ...ua } : make(ends.a, B, spots.a),
        xb = ub ? { ...ub } : make(ends.b, A, spots.b);
      xa.pair = xb.id;
      xb.pair = xa.id;
      ways(A.id, put(xa));
      ways(B.id, put(xb));
      break;
    }
    case 'link': {
      const F = need(o.from),
        e = o.exit && typeof o.exit === 'object' ? o.exit : {},
        id = newId(e.id),
        to = typeof o.to === 'string' ? o.to : '',
        ending = /^end:[\w-]{1,20}$/.test(to),
        T = to && !ending ? need(to) : null,
        one = o.back === 'one';
      if (T === F) refuse('A way out cannot lead into its own scene');
      const had = endIn(F, id) || onStage(F, id),
        oldFar = had && connected(had) && had.pair ? { at: had.to, id: had.pair } : null,
        keepFar = !!(oldFar && T && oldFar.at === T.id && endIn(T, oldFar.id));
      if (!endIn(F, id)) roomOn(F);
      if (oldFar && !keepFar)
        ways(
          oldFar.at,
          drop((y) => y.id === oldFar.id),
        );
      let pair = '';
      if (T && keepFar) {
        pair = oldFar.id;
        const far = endIn(T, pair),
          wasOne = !!(far.hidden && far.locked);
        if (one !== wasOne && (one || o.back === 'both'))
          ways(
            T.id,
            set((y) => y.id === pair, { hidden: one, locked: one }),
          );
      } else if (T) {
        pair = newId(o.far);
        roomOn(T);
        if (endIn(T, pair)) refuse('That change of the map is incomplete');
        ways(T.id, put(cleanEnd({ id: pair, to: F.id, pair: id, label: F.name, ...endsFacing(F, T).b, locked: one, hidden: one, arrive: null })));
      }
      const near = cleanEnd({ ...(had || {}), ...pick(e, END_FIELDS), id, to: ending ? to : T ? T.id : '', pair });
      ways(F.id, put(near, ['to', 'pair', ...END_FIELDS]));
      break;
    }
    case 'unlink': {
      const S = endScene(o.id, o.exitId),
        x = endIn(S, o.exitId) || onStage(S, o.exitId) || refuse('That way out is not on the map any more');
      ways(
        S.id,
        drop((y) => y.id === x.id),
      );
      if (connected(x) && doc(x.to))
        ways(
          x.to,
          drop((y) => (x.pair && y.id === x.pair) || (y.to === S.id && y.pair === x.id)),
        );
      break;
    }
    case 'disconnect': {
      const A = need(o.a),
        B = need(o.b);
      ways(
        A.id,
        drop((x) => x.to === B.id),
      );
      ways(
        B.id,
        drop((y) => y.to === A.id),
      );
      break;
    }
    case 'lock': {
      const A = need(o.a),
        B = need(o.b),
        locked = !!o.locked;
      ways(
        A.id,
        set((x) => x.to === B.id, { locked }),
      );
      ways(
        B.id,
        set((y) => y.to === A.id, { locked }),
      );
      break;
    }
    case 'end': {
      const S = endScene(o.id, o.exitId),
        cur = endIn(S, o.exitId) || refuse('That way out is not on the map any more'),
        f = pick(o.fields && typeof o.fields === 'object' ? o.fields : {}, END_FIELDS),
        clean = cleanEnd({ ...cur, ...f });
      ways(
        S.id,
        set((x) => x.id === cur.id, pick(clean, Object.keys(f))),
      );
      break;
    }
    case 'variant': {
      const d = need(o.id),
        v = o.variant && typeof o.variant === 'object' ? o.variant : {},
        id = newId(v.id),
        scene = placeOf(v.scene && typeof v.scene === 'object' ? v.scene : d.scene);
      scene.sceneId = d.id;
      d.variants = [
        ...arr(d.variants).filter((x) => x.id !== id),
        { id, name: str(v.name, 40) || 'Variation', at: TIME(v.at, ctx.at || 0), scene },
      ].slice(-MAX_VARIANTS);
      break;
    }
    case 'variantDrop': {
      const d = need(o.id);
      d.variants = arr(d.variants).filter((x) => x.id !== o.variantId);
      break;
    }
    case 'stageInto': {
      const d = need(o.id);
      if (!o.scene || typeof o.scene !== 'object') refuse('That change of the map is incomplete');
      const gone = new Set(arr(o.without).filter((x) => typeof x === 'string')),
        scene = placeOf(o.scene);
      scene.entities = scene.entities.filter((e) => !gone.has(e.id) && !(e.tie && gone.has(e.tie.to)));
      scene.exits = reconcileExits(scene.exits, exitsOf(d));
      scene.sceneId = d.id;
      d.scene = scene;
      ways(d.id, (xs) => reconcileExits(xs, scene.exits));
      break;
    }
    default:
      refuse('That is no change of the map');
  }
  return touched;
}
