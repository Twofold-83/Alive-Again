/* The campaign of a story on the server (the model is public/shared/campaign.js): a story started from a campaign, a
 * campaign loaded into a story, and the pictures a campaign brings along — under their own ids, so every 'c:<id>' in
 * its scenes, close-ups, title and inventories works as it is. */
import { fail } from './util.js';
import { cleanScene } from './scene.js';
import { MAX_ASSETS, MAX_ASSET_BYTES, ASSET_MIME } from './config.js';
import { str, uid } from '../public/shared/clean.js';
import {
  cleanCampaign,
  applyCampaign,
  applyHero,
  sceneForStage,
  startScene,
  startVars,
  placeOf,
  applyMapOp,
  reconcileExits,
} from '../public/shared/campaign.js';
import { cleanMapScenes } from '../public/shared/save.js';

const VIEWS = ['side', 'used', 'sideUsed'];
/** A picture with its data, as a story keeps it — or null if it is none a story could have stored itself. */
function okPicture(a) {
  if (!a || typeof a !== 'object' || !/^[a-f0-9]{12}$/.test(a.id) || !ASSET_MIME.test(a.mime) || typeof a.data !== 'string') return null;
  if (!/^[A-Za-z0-9+/=]+$/.test(a.data) || a.data.length > Math.ceil(MAX_ASSET_BYTES / 3) * 4) return null;
  return {
    id: a.id,
    kind: a.kind === 'backdrop' ? 'backdrop' : 'sprite',
    name: str(a.name, 40) || 'custom',
    mime: a.mime,
    data: a.data,
    ...(a.part ? { part: true } : {}),
    ...(a.views && typeof a.views === 'object' ? { views: a.views } : {}),
    ...(a.base === 'side' ? { base: 'side' } : {}),
  };
}
/** The same picture? Ids are random (48 bits): one of the same id that is not the same picture is refused, never shown. */
const samePicture = (a, b) =>
  a.data.length === b.data.length && a.data.slice(0, 64) === b.data.slice(0, 64) && a.data.slice(-64) === b.data.slice(-64);
/**
 * Pictures come into a story with their ids. One the story has already is kept as it is (the same campaign loaded twice
 * adds nothing); a thing's other views are kept only where they are pictures of the story. Returns how many were added.
 */
export function addAssets(room, list) {
  const got = (Array.isArray(list) ? list : []).map(okPicture).filter(Boolean);
  let added = 0;
  for (const a of got) {
    const have = room.assets.find((x) => x.id === a.id);
    if (have) {
      if (!samePicture(have, a)) throw fail(409, 'A picture could not be added: the story has another one under its name');
      continue;
    }
    if (room.assets.length >= MAX_ASSETS) throw fail(409, 'This story already has the maximum number of custom assets');
    room.assets.push(a);
    added++;
  }
  /* other views: only parts this story has */
  const parts = new Set(room.assets.filter((x) => x.part).map((x) => x.id));
  for (const a of room.assets)
    if (a.views) {
      a.views = Object.fromEntries(VIEWS.filter((k) => parts.has(a.views[k])).map((k) => [k, a.views[k]]));
      if (!Object.keys(a.views).length) delete a.views;
    }
  return added;
}

/** The stage at the scene a story begins in: as it was saved, with the campaign's hero, the starting sheet and the
 * starting values of its variables. A campaign without scenes keeps the stage, with its hero. */
function stageAtStart(room) {
  const doc = startScene(room);
  if (doc) room.scene = cleanScene(sceneForStage(doc, room.camp), room.scene);
  else {
    applyHero(room.scene, room.camp.hero, true);
    room.scene.vars = startVars(room.camp);
  }
}
/** A campaign that is no campaign is refused. */
function campaignFrom(raw) {
  const c = cleanCampaign(raw);
  if (!c) throw fail(400, 'That is not a campaign');
  return c;
}

/**
 * A new story begins from a campaign: its pictures, title screen, rules and settings, scenes, close-ups and
 * room.camp, and the stage at its start scene. `type` is the kind of story picked on the start screen: a campaign
 * whose type is known is played as that.
 */
export function startFrom(room, raw, type) {
  const c = campaignFrom(raw);
  addAssets(room, c.assets);
  applyCampaign(room, c, c.type || type);
  stageAtStart(room);
}

/** A story preparing a campaign has its stage on the map from the start: "Scene 1", where the story begins. */
export function openingScene(room) {
  const id = uid();
  room.scene.sceneId = id;
  room.scenes = [{ id, name: 'Scene 1', mx: 0.5, my: 0.5, scene: placeOf(room.scene), variants: [] }];
  Object.assign(room.camp, { lib: true, start: id });
}

/**
 * Load a campaign into this story: { campaign, how: 'replace' }. Its pictures must be here already (assetsPut) or come
 * with it. The world of the story becomes the campaign's — scenes, title screen, rules and settings (the kind of story
 * stays), close-ups, its hero and variables — and the stage goes to its start scene. A story preparing a campaign may
 * do this at any time; a story being played only on the Director's turn, and the story so far stays in its log.
 */
export function actCampaignLoad(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  if (room.test) throw fail(400, 'Not during a test — a test changes nothing');
  if (!room.prep && (room.whose !== 'director' || room.ended)) throw fail(409, 'A campaign can be loaded on your own turn');
  const c = campaignFrom(body.campaign);
  addAssets(room, c.assets);
  applyCampaign(room, c, room.rules.type);
  stageAtStart(room);
  const { scene, scenes, info, rules, settings, closeups, camp } = room;
  return { ok: true, scene, scenes, info, rules, settings, closeups, camp }; // the Director's screen follows at once
}

/** Pictures with their ids, before something that uses them is brought in (a campaign, a room, a place): { assets }. */
export function actAssetsPut(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  return { ok: true, added: addAssets(room, body.assets) };
}

/**
 * One change of the map (shared/campaign.js applyMapOp): { op }. It is made to the story's map and to the stage when it
 * touches the stage's scene, so neither ever shows half a way. Every new id comes with the change (the browser makes
 * it), so the browser that made it shows the same map already.
 */
export function actMapOp(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  room.scenes ||= [];
  try {
    applyMapOp(room.scenes, body.op, { camp: room.camp, stages: [room.scene], at: Date.now() });
  } catch (e) {
    throw fail(400, e.message);
  }
  room.scenes = cleanMapScenes(room.scenes);
  if (room.camp) Object.assign(room.camp, { mapRev: room.camp.mapRev + 1, rev: room.camp.rev + 1, at: Date.now() });
  return { ok: true };
}

/** A stage written into the story shows the ways its scene of the map has: where each way leads is the map's, how its
 * sign looks and works is the stage's (shared/campaign.js reconcileExits). Changes the stage, and returns it. */
export function stageWays(room, scene) {
  const doc = scene && scene.sceneId && (room.scenes || []).find((d) => d.id === scene.sceneId);
  if (doc) scene.exits = reconcileExits(scene.exits, doc.scene.exits);
  return scene;
}
