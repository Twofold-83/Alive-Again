/* The campaign of a story on the server (the model is public/shared/campaign.js): a story started from a campaign, a
 * campaign loaded into a story, and the pictures a campaign brings along — under their own ids, so every 'c:<id>' in
 * its scenes, close-ups, title and inventories works as it is. */
import { fail } from './util.js';
import { cleanScene } from './scene.js';
import { syncClock } from './clock.js';
import { maybeBot } from './bot-runner.js';
import { MAX_ASSETS, MAX_ASSET_BYTES, ASSET_MIME, FINE } from './config.js';
import { str, uid } from '../public/shared/clean.js';
import {
  cleanCampaign,
  applyCampaign,
  applyHero,
  sceneForStage,
  benchStart,
  startScene,
  startVars,
  placeOf,
  applyMapOp,
  reconcileExits,
  cleanCamp,
  cleanHero,
} from '../public/shared/campaign.js';
import { cleanMapScenes } from '../public/shared/save.js';
import { newScene } from '../public/shared/scene-model.js';

const VIEWS = ['side', 'used', 'sideUsed', 'down', 'back', 'backUsed'];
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
    ...(FINE.includes(a.res) ? { res: a.res } : {}),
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

/** The stage at the scene a story begins in (or at the scene `at`, when the campaign has it): as it was saved, with the
 * campaign's hero, the starting sheet and the starting values of its variables. A campaign without scenes keeps the
 * stage, with its hero. */
export function stageAtStart(room, at = '') {
  const doc = (at && (room.scenes || []).find((d) => d.id === at)) || startScene(room);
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
 * Load a campaign into this story: { campaign, how: 'replace', at }. Its pictures must be here already (assetsPut) or
 * come with it. The world of the story becomes the campaign's — scenes, title screen, rules and settings (the kind of
 * story stays), close-ups, its hero and variables — and the stage goes to its start scene (or to the scene `at`, when
 * the campaign has it: a story preparing it brought up to date stays where it was). A story preparing a campaign may
 * do this at any time; a story being played only on the Director's turn, and the story so far stays in its log.
 */
export function actCampaignLoad(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  if (room.test) throw fail(400, 'Not during a test — a test changes nothing');
  if (!room.prep && (room.whose !== 'director' || room.ended)) throw fail(409, 'A campaign can be loaded on your own turn');
  if (room.bench) throw fail(409, BENCH_OPEN);
  const c = campaignFrom(body.campaign);
  addAssets(room, c.assets);
  applyCampaign(room, c, room.rules.type);
  stageAtStart(room, room.prep && typeof body.at === 'string' ? body.at : '');
  keepLaterOnMap(room);
  if (room.prep) room.stageV = uid(); // a new stage: another tab of the story takes it
  const { scene, scenes, info, rules, settings, closeups, camp, stageV } = room;
  return { ok: true, scene, scenes, info, rules, settings, closeups, camp, stageV }; // the Director's screen follows at once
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
  /* the stage, the copy on the workbench and the copies kept for later all show scenes of the map: a change of the ways
     of their scene is made on them too */
  const stages = [room.scene, room.bench && room.bench.scene, ...Object.values(room.later || {}).map((l) => l.scene)];
  try {
    applyMapOp(room.scenes, body.op, { camp: room.camp, stages, at: Date.now() });
  } catch (e) {
    throw fail(400, e.message);
  }
  room.scenes = cleanMapScenes(room.scenes);
  if (room.camp) Object.assign(room.camp, { mapRev: room.camp.mapRev + 1, rev: room.camp.rev + 1, at: Date.now() });
  keepLaterOnMap(room);
  return { ok: true };
}

/** The campaign changed (not only the game being played): what the library has seen of it is behind by one. */
export function campChanged(room) {
  if (!room.camp) return;
  room.camp.rev += 1;
  room.camp.at = Date.now();
}

/**
 * Preparing a campaign, every change is saved by itself (story/autosave.js): { sceneId, scene, hero, sheet, v, base }.
 * The stage is the story's, prepared steps and all (a reload, another tab or another device shows it as it was left);
 * the scene of the map it shows becomes what is on it — the place and the things, with the ways between scenes as the
 * map has them — and the hero's look and sheet are the campaign's (every scene shows that hero). `v` names this save;
 * `base` the save the stage was changed from: a later save of another window is never written over (409).
 */
export function actPrepSave(room, body) {
  if (!room.prep || room.test || room.turn !== 0) throw fail(400, 'That is only possible while preparing a campaign');
  if (room.stageV && typeof body.base === 'string' && body.base !== room.stageV) throw fail(409, 'The stage was changed in another window'); // its save came first: it stays
  const stage = cleanScene(body.scene || {}, room.scene);
  if (!stage.sceneId) stage.sceneId = typeof body.sceneId === 'string' && body.sceneId ? str(body.sceneId, 24) : room.scene.sceneId || ''; // the stage is always a scene of the campaign
  room.scene = stageWays(room, stage);
  room.stageV = typeof body.v === 'string' ? str(body.v, 16) : ''; // which save this is (another tab of the story takes it)
  if ((room.scenes || []).some((d) => d.id === stage.sceneId))
    applyMapOp(room.scenes, { op: 'stageInto', id: stage.sceneId, scene: stage }, { camp: room.camp });
  if (room.camp && body.hero && typeof body.hero === 'object')
    room.camp.hero = cleanHero({ ...body.hero, sheet: body.sheet && typeof body.sheet === 'object' ? body.sheet : room.camp.hero.sheet });
  campChanged(room);
  return { ok: true, rev: room.camp ? room.camp.rev : 0, at: room.camp ? room.camp.at : 0 };
}

/** What the campaign is as a whole — any of { name, id, start, hero, locks, endings, vars, cast, dialogue }, each
 * through its cleaner. Its id is the library entry it belongs to (Save as makes a copy with an id of its own). */
export function actCampaignMeta(room, body) {
  if (room.rpg || !room.camp) throw fail(400, 'Dungeon mode keeps its own game');
  const keys = ['name', 'id', 'start', 'hero', 'locks', 'endings', 'vars', 'cast', 'dialogue'],
    got = Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
  if (got.name !== undefined && !str(got.name, 40)) throw fail(400, 'A campaign needs a name');
  room.camp = cleanCamp(got, room.camp);
  if (room.camp.start && !(room.scenes || []).some((d) => d.id === room.camp.start)) room.camp.start = '';
  campChanged(room);
  return { ok: true, camp: room.camp };
}

/** A stage written into the story shows the ways its scene of the map has: where each way leads is the map's, how its
 * sign looks and works is the stage's (shared/campaign.js reconcileExits). Changes the stage, and returns it. */
export function stageWays(room, scene) {
  const doc = scene && scene.sceneId && (room.scenes || []).find((d) => d.id === scene.sceneId);
  if (doc) scene.exits = reconcileExits(scene.exits, doc.scene.exits);
  return scene;
}

/* ---------- the workbench: another stage prepared while the story is played (DESIGN-C 3.8) ---------- */
const BENCH_OPEN = 'A stage is open on the workbench: go back to Directing first';
/** Copies on the workbench and kept for later are of scenes of the map: a copy whose scene is gone goes with it (and
 * the workbench closes). */
function keepLaterOnMap(room) {
  const on = new Set((room.scenes || []).map((d) => d.id));
  for (const id of Object.keys(room.later || {})) if (!on.has(id)) delete room.later[id];
  if (room.bench && !on.has(room.bench.sceneId)) shutBench(room);
}
/** The workbench is put away: the Director's clock and the computer partner go on (both wait while it is open). */
function shutBench(room) {
  room.bench = null;
  syncClock(room);
  maybeBot(room);
}
/** A copy of a stage, as the workbench keeps it: a scene of the map, with what was put on it (no turn inside it). */
const benchScene = (raw, id, prev) => Object.assign(cleanScene(raw, prev || newScene(), true), { sceneId: id });
/** The copy becomes the scene, in this game: its ways stay as the map has them (shared/campaign.js stageInto); a copy
 * of it kept for later is no longer needed. */
function benchInto(room, id, scene) {
  if (!(room.scenes || []).some((d) => d.id === id)) throw fail(409, 'That scene is not on the map any more');
  applyMapOp(room.scenes, { op: 'stageInto', id, scene }, { camp: room.camp, stages: [room.scene] });
  room.scenes = cleanMapScenes(room.scenes);
  if (room.later) delete room.later[id];
  Object.assign(room.camp, { mapRev: room.camp.mapRev + 1 });
  campChanged(room);
}
/**
 * Prepare another stage: { sceneId }. The workbench holds a copy of that scene — the one kept for later, if there is
 * one, else the scene as the map has it, with the campaign's hero — and nothing of it reaches the stage, the campaign or
 * the Player until the Director says so (benchClose). Not for the scene the story is in, not while a battle is fought,
 * and not where every stage is prepared anyway (a story preparing a campaign, a test).
 */
export function actBenchOpen(room, body) {
  if (room.rpg || !room.camp) throw fail(400, 'Dungeon mode keeps its own game');
  if (room.prep)
    throw fail(
      400,
      room.test ? 'Not during a test — the test moves freely between scenes' : 'Preparing a campaign, every stage is prepared on the stage',
    );
  if (room.ended) throw fail(409, 'The story has ended');
  if (room.scene.battle) throw fail(409, 'Not during a battle — it is fought on the live stage');
  const id = typeof body.sceneId === 'string' ? body.sceneId : '',
    doc = (room.scenes || []).find((d) => d.id === id);
  if (!doc) throw fail(404, 'That scene is not on the map any more');
  if (id === room.scene.sceneId) throw fail(409, 'The Player is in that scene: change it on the live stage, on your turn');
  if (room.bench && room.bench.sceneId !== id) throw fail(409, BENCH_OPEN);
  if (!room.bench) {
    const later = room.later && room.later[id];
    room.bench = { sceneId: id, scene: benchStart(doc, room.camp, later), at: Date.now() };
    syncClock(room); // on the Director's turn their clock waits while the workbench is open
  }
  return { ok: true, bench: room.bench };
}
/** The workbench saves itself as the Director works on it: { sceneId, scene }. With `into`, the copy also becomes the
 * scene in this game (Save Scene to Campaign on the workbench), and the workbench stays open. */
export function actBenchSave(room, body) {
  if (!room.bench || body.sceneId !== room.bench.sceneId) throw fail(409, 'The workbench is closed');
  room.bench.scene = benchScene(body.scene, room.bench.sceneId, room.bench.scene);
  room.bench.at = Date.now();
  if (body.into) benchInto(room, room.bench.sceneId, room.bench.scene);
  return { ok: true, at: room.bench.at, ...(body.into ? { scenes: room.scenes } : {}) };
}
/**
 * The workbench is put away: { how, scene } — 'save': the copy becomes the scene in this game (the browser makes the same
 * change to the campaign in the library); 'later': the copy is kept for later (room.later), applied nowhere; 'discard':
 * the copy, and any kept for later of that scene, are forgotten; 'close': nothing was changed. Then the live stage is
 * the Director's again, their clock goes on and a computer partner takes its turn.
 */
export function actBenchClose(room, body) {
  const b = room.bench;
  if (!b) return { ok: true, closed: true }; // put away already (another tab, the scene deleted)
  const scene = body.scene && typeof body.scene === 'object' ? benchScene(body.scene, b.sceneId, b.scene) : b.scene;
  if (body.how === 'save') benchInto(room, b.sceneId, scene);
  else if (body.how === 'later') room.later = { ...(room.later || {}), [b.sceneId]: { scene, at: Date.now() } };
  else if (body.how === 'discard' && room.later) delete room.later[b.sceneId];
  shutBench(room);
  return { ok: true };
}
/** A copy kept for later: { sceneId, how } — 'save': it becomes the scene in this game; 'discard': it is forgotten. */
export function actLaterUse(room, body) {
  const id = typeof body.sceneId === 'string' ? body.sceneId : '',
    later = room.later && room.later[id];
  if (!later) throw fail(409, 'There are no changes kept for later of that scene');
  if (room.bench && room.bench.sceneId === id) throw fail(409, 'That scene is open on the workbench');
  if (body.how === 'save') benchInto(room, id, later.scene);
  else delete room.later[id];
  return { ok: true };
}
/** A story that ends, or a turn that is sent, puts the workbench away keeping the copy for later: nothing is lost. */
export function benchToLater(room) {
  const b = room.bench;
  if (!b) return;
  room.later = { ...(room.later || {}), [b.sceneId]: { scene: b.scene, at: Date.now() } };
  room.bench = null;
}
