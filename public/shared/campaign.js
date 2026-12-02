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
 *     dialogue    dialogue trees (cleaned by their own cleaner, see cleanDialogue)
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
import { MAX_ENDINGS, MAX_VARS, MAX_CAST_SETS, MAX_VARIANTS, MAX_SCENES } from './limits.js';
import {
  HERO_ASSET,
  ENTITY,
  newEntity,
  newScene,
  cleanScene,
  cleanSheet,
  newSheet,
  cleanEntities,
  cleanVarValues,
  migrate,
  migrateStart,
  endStep,
} from './scene-schema.js';
import { walkable, equipHands } from './scene-model.js';
import { cleanRules } from './rules.js';
import { cleanCloseups } from './closeups.js';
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
/** Dialogue trees are cleaned by their own cleaner (the dialogue workstream fills this in); until then they are kept as they are. */
export function cleanDialogue(v) {
  return Array.isArray(v) ? v : [];
}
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
  return out;
}
/** Just inside the way in, beside its sign. */
export function besideSign(x) {
  return { x: clamp(x.x + (x.x < 0.5 ? 0.08 : -0.08), 0.04, 0.96), y: clamp(x.y + (x.y < 0.3 ? 0.14 : 0.05), 0.1, 1) };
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
