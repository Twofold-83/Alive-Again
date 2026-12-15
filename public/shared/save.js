/*
 * What a story keeps, beyond its turns: its title and opening words (info), its settings, its prepared scenes, and a
 * saved game — everything the story is (the stage, the map, the title, the rules, the close-ups, its campaign
 * (shared/campaign.js), the scenes kept for later and every picture of its own), but not the turns already played.
 * One format, for the browser and the server:
 *
 *   { twofoldSave: 1, name, at, turn, names, rules, settings, info, scene, scenes, closeups, camp, later, assets }
 */
import { str, text, num, int, r3, arr, uid, okPic } from './clean.js';
import { MAX_SCENES, MAX_ASSETS, MAX_ASSET_BYTES, ASSET_MIME, FINE } from './limits.js';
import { cleanScene, newScene, migrateStart } from './scene-schema.js';
import { cleanRules } from './rules.js';
import { cleanCloseups } from './closeups.js';
import { pairExits, cleanVariants, cleanCamp, cleanLater, newCamp, heroFrom } from './campaign.js';
import { cleanActionUi } from './actionui.js';

/** The title of a story and the words it opens with (they may run over several lines); image: its own title picture. */
export function cleanInfo(i) {
  const o = i && typeof i === 'object' ? i : {};
  return { title: str(o.title, 60), text: text(o.text, 800), image: okPic(o.image) ? o.image : '', onTop: !!o.onTop };
}
/** How a story is played: seconds per turn (0: no clock); keepSets: a place is kept as it was left; actLine: the line
 * of what the Player did shows at the top of the stage. What is not sent stays as it was (prev). */
export const SETTINGS = { turnSeconds: 60, keepSets: true, actLine: true };
export function cleanSettings(st, prev = SETTINGS) {
  const o = st && typeof st === 'object' ? st : {};
  return {
    turnSeconds: int(o.turnSeconds, 0, 600, prev.turnSeconds),
    keepSets: typeof o.keepSets === 'boolean' ? o.keepSets : prev.keepSets,
    actLine: typeof o.actLine === 'boolean' ? o.actLine : prev.actLine,
    actionUi: cleanActionUi(o.actionUi, prev.actionUi), // the Player's controls in an adventure (shared/actionui.js)
  };
}
/** The Director's prepared scenes, for the map: each a place without the telling of a turn (no steps), at a spot on
 * the map (mx, my), with its saved variations; the ways between them paired where the match is clear (campaign.js). */
export function cleanMapScenes(list) {
  const seen = new Set();
  const scenes = arr(list)
    .filter((x) => x && typeof x === 'object' && x.scene && typeof x.scene === 'object')
    .slice(0, MAX_SCENES)
    .map((x) => {
      let id = str(x.id, 24) || uid();
      if (seen.has(id)) id = uid();
      seen.add(id);
      return {
        id,
        name: str(x.name, 40) || 'Untitled scene',
        mx: r3(num(x.mx, 0, 1, 0.5)),
        my: r3(num(x.my, 0, 1, 0.5)),
        scene: cleanScene(migrateStart(x.scene, true), newScene(), true), // an older starting point: the arrival points, and the hero's spot
        variants: cleanVariants(x.variants),
      };
    });
  return pairExits(scenes);
}

/** A saved game of the story as it stands. While a campaign is tried out, the campaign as it was before the test. */
export function snapshotOf(room, name) {
  const was = room.test ? room.test.snap || { scene: room.test.scene } : {}, // during a test: the story as it was before it
    r = { ...room, ...was };
  return {
    twofoldSave: 1,
    name: str(name, 40) || r.info.title || 'Saved game',
    at: Date.now(),
    turn: room.test ? 0 : room.turn,
    names: room.names,
    rules: r.rules,
    settings: r.settings,
    info: r.info,
    scene: r.scene,
    scenes: r.scenes || [],
    closeups: r.closeups || [],
    camp: r.camp || null,
    later: room.bench && !room.test ? { ...(r.later || {}), [room.bench.sceneId]: { scene: room.bench.scene, at: room.bench.at } } : r.later || {}, // (a stage open on the workbench too)
    assets: room.test && room.test.assetIds ? room.assets.filter((a) => room.test.assetIds.includes(a.id)) : room.assets,
  };
}

const VIEWS = ['side', 'used', 'sideUsed', 'down', 'back', 'backUsed']; // a thing's other pictures (see the sprite editor)
/** A picture of the story's own, with its data (base64): kept only if it is one a story could have stored itself. */
const okAsset = (a) =>
  a &&
  typeof a === 'object' &&
  /^[a-f0-9]{12}$/.test(a.id) &&
  ASSET_MIME.test(a.mime) &&
  typeof a.data === 'string' &&
  a.data.length <= Math.ceil(MAX_ASSET_BYTES / 3) * 4;
export function cleanAssets(list) {
  const assets = arr(list).filter(okAsset).slice(0, MAX_ASSETS),
    parts = new Set(assets.filter((a) => a.part).map((a) => a.id));
  return assets.map((a) => {
    /* a thing's other pictures: only pictures that came along, and only parts */
    const views =
      a.views && typeof a.views === 'object' ? Object.fromEntries(VIEWS.filter((k) => parts.has(a.views[k])).map((k) => [k, a.views[k]])) : {};
    return {
      id: a.id,
      kind: a.kind === 'backdrop' ? 'backdrop' : 'sprite',
      name: str(a.name, 40) || 'custom',
      mime: a.mime,
      data: a.data,
      ...(a.part ? { part: true } : {}),
      ...(Object.keys(views).length ? { views } : {}),
      ...(a.base === 'side' ? { base: 'side' } : {}),
      ...(FINE.includes(a.res) ? { res: a.res } : {}),
    };
  });
}

/**
 * Whatever a client brings as a saved game becomes a valid one, or null if it is none. `type` is the kind of story
 * it goes on in (it cannot change); `prev` the scene it follows (see cleanScene).
 */
export function cleanSave(g, { type, prev } = {}) {
  if (!g || typeof g !== 'object' || g.twofoldSave !== 1) return null;
  const names = g.names && typeof g.names === 'object' ? g.names : {},
    scene = cleanScene(g.scene || {}, prev || newScene()),
    info = cleanInfo(g.info);
  return {
    twofoldSave: 1,
    name: str(g.name, 40) || 'Saved game',
    at: int(g.at, 0, 8.64e15, 0),
    turn: int(g.turn, 0, 100000, 0),
    names: { director: str(names.director, 20), player: str(names.player, 20) },
    rules: cleanRules({ ...(g.rules || {}), type: type || (g.rules && g.rules.type) }),
    settings: cleanSettings(g.settings, { turnSeconds: 0, keepSets: false, actLine: true }),
    info,
    scene,
    scenes: cleanMapScenes(g.scenes),
    closeups: cleanCloseups(g.closeups),
    /* a game saved before campaigns were kept with it: its campaign's hero is the one on its stage */
    camp: g.camp ? cleanCamp(g.camp) : newCamp({ hero: heroFrom(scene), ...(info.title ? { name: str(info.title, 40) } : {}) }),
    later: cleanLater(g.later),
    assets: cleanAssets(g.assets),
  };
}
