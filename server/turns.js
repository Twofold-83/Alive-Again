/* Turns: ending a turn (the Director's here, the Player's in player-turn.js), rolling a die, preparing a campaign,
 * the story's settings. A battle is in battle-server.js, the clock and handing over in clock.js. */
import { timers } from './rooms.js';
import { cleanSettings, cleanInfo, snapshotOf } from '../public/shared/save.js';
import { clone, fail } from './util.js';
import { rollDie, cleanScene } from './scene.js';
import { cleanRules } from '../public/shared/rules.js';
import { mod } from '../public/shared/stats.js';
import { advance, syncClock } from './clock.js';
import { startBattle } from './battle-server.js';
import { submitPlayer } from './player-turn.js';
import { stageWays, stageAtStart, campChanged, benchToLater } from './campaign.js';
import { varOfKind, startVars } from '../public/shared/campaign.js';

/* ---------- actions: what a client may ask for. Each takes (room, body, who) with who = { role, token }; who may ask,
 * whether the moment has passed, and telling both sides are settled for all of them in actions.js. ---------- */
/**
 * Has the moment for this passed? An answer to a turn that is over (or to someone else's turn) changes nothing:
 *   turn     it is your turn, and the one the request was made in
 *   player   ... and it is the Player's
 *   battle   a battle is running on the Player's turn
 */
export function stale(room, body, who, kind) {
  if (room.ended) return true;
  if (kind === 'battle') return room.whose !== 'player' || !room.scene.battle;
  return body.turn !== room.turn || who.role !== room.whose || (kind === 'player' && room.whose !== 'player');
}

/** The Director's mode in a story: test (a campaign tried out as the Player), prep (a campaign being prepared), or
 * direct (directing a story played with a Player). */
export function modeOf(room) {
  return room.test ? 'test' : room.prep ? 'prep' : 'direct';
}

/**
 * The Director ends a turn: the whole scene they staged, steps included. The campaign's variables keep only the ones it
 * defines, each as its kind holds it. Returns the ending the turn ends the story on (a step's, or the scene's), if the
 * campaign has it — '' otherwise.
 */
function submitDirector(room, body) {
  if (!room.tokens.player) throw fail(409, 'Waiting for the Player to join');
  if (room.bench) throw fail(409, 'A stage is open on the workbench: go back to Directing first');
  room.scene = stageWays(room, cleanScene(body.scene || {}, room.scene)); // its ways are the map's
  const defs = new Map(((room.camp && room.camp.vars) || []).map((v) => [v.id, v]));
  room.scene.vars = Object.fromEntries(
    Object.entries(room.scene.vars || {})
      .filter(([k]) => defs.has(k))
      .map(([k, v]) => [k, varOfKind(defs.get(k).kind, v)]),
  );
  const roll = rollDie(body.roll);
  if (roll) room.scene.roll = { by: 'director', ...roll };
  startBattle(room.scene); // a battle belongs to the Player from here on: it starts, or goes on after a pause
  const ends = new Set(((room.camp && room.camp.endings) || []).map((e) => e.id));
  return [...(room.scene.steps || []), room.scene].map((sc) => sc.ending).find((id) => id && ends.has(id)) || '';
}
/* What a test of a campaign puts back when it ends: the whole campaign and the stage, as they were when it began. */
const TESTED = ['scene', 'scenes', 'info', 'settings', 'rules', 'closeups', 'camp', 'later'];
/** What was kept when a test began (an older story's test kept only the stage). */
export const testSnap = (room) => (room.test ? room.test.snap || { scene: room.test.scene } : null);
/**
 * Preparing a campaign: try it out as the Player (from: 'here', the stage with its prepared steps as the Director's
 * first turn; or from: 'start', the scene the campaign begins in, with the starting hero, sheet and variables — the way
 * a Player meets it). The test is ordinary play, turn after turn, and every change made in it is kept while it lasts
 * (stages, close-ups, the map, the title screen, settings, rules, the campaign, new pictures). When it stops, all of
 * it is as it was when it began: no turns played, no story told, no picture added.
 */
export function actTest(room, body, who) {
  if (!room.prep) throw fail(400, 'That is only possible while preparing a campaign');
  if (body.stop) {
    if (!room.test || who.role === 'spectator') return { ok: true };
    clearTimeout(timers.get(room.code));
    const snap = testSnap(room),
      had = new Set(room.test.assetIds || room.assets.map((a) => a.id));
    for (const k of TESTED) if (snap[k] !== undefined) room[k] = snap[k];
    if (!snap.later) delete room.later;
    room.assets = room.assets.filter((a) => had.has(a.id)); // pictures added during the test go
    Object.assign(room, {
      fight: null,
      turn: 0,
      whose: 'director',
      history: [],
      test: null,
      deadline: null,
      remaining: null,
      lastTimeout: false,
      ended: false,
      ending: '',
    });
    return { ok: true };
  }
  if (who.role !== 'director') throw fail(403, 'Only the Director can do that');
  if (room.test || room.turn !== 0) return { ok: true, stale: true };
  const stage = body.scene ? cleanScene(body.scene, room.scene) : room.scene; // none sent: the stage as the story has it
  stage.sceneId ||= room.scene.sceneId || ''; // preparing, the stage is always a scene of the campaign
  if (room.camp) stage.vars = startVars(room.camp); // a test begins with the campaign's starting values
  room.scene = stageWays(room, stage);
  room.test = {
    snap: clone(Object.fromEntries(TESTED.filter((k) => room[k] !== undefined).map((k) => [k, room[k]]))),
    assetIds: room.assets.map((a) => a.id),
  };
  room.settings = { ...room.settings, keepSets: true }; // inside a test every change of a stage is kept, for as long as it lasts
  if (body.from === 'start') stageAtStart(room);
  return actSubmit(room, { turn: 0, scene: room.scene }, who);
}
/** The Player rolls the die the Director asked for: at once, so they see how it went before ending the turn. */
export function actRoll(room) {
  const ask = room.scene.ask;
  if (!ask || ask.kind !== 'roll') throw fail(400, 'No roll was asked for');
  if (!ask.rolled) {
    ask.rolled = rollDie(ask.sides);
    if (ask.stat) {
      /* a skill check: the stat is added to what the die shows */
      const m = mod(room.scene.sheet.attrs[ask.stat]);
      Object.assign(ask.rolled, { stat: ask.stat, mod: m, total: ask.rolled.value + m });
    }
  }
  return { ok: true, rolled: ask.rolled, dc: ask.dc };
}
export function actSubmit(room, body, who) {
  const ending = who.role === 'director' ? submitDirector(room, body) : (submitPlayer(room, body), '');
  if (who.role === 'player' && room.bench) room.bench.turnEnded = true; // the Director is asked what becomes of it first (also after a reload)
  advance(room, false);
  if (ending) endOn(room, ending); // both sides watch the turn, then the ending
  return { ok: true };
}
/** The story ends — on one of the campaign's endings (its id), or plainly ('') — when the turn that is being watched has
 * played. A stage open on the workbench is kept for later. */
function endOn(room, ending) {
  benchToLater(room);
  room.ended = true;
  room.ending = ending;
  syncClock(room);
}
/**
 * The story's settings, rules (layers, how the Player plays — the story type cannot change) and title screen. In a
 * story started from a campaign, what the campaign locked in stays as it is: the answer says which were refused.
 */
export function actSettings(room, body) {
  const locks = (!room.prep && room.camp && room.camp.locks) || {},
    refused = [],
    patch = { ...body };
  for (const k of ['turnSeconds', 'actLine', 'keepSets', 'actionUi'])
    if (locks[k] && patch[k] !== undefined && patch[k] !== room.settings[k]) {
      delete patch[k];
      refused.push(k);
    }
  room.settings = cleanSettings(patch, room.settings);
  if (patch.rules && typeof patch.rules === 'object') {
    const r = cleanRules({ ...patch.rules, type: room.rules.type });
    if (locks.player && r.player !== room.rules.player) refused.push('player');
    if (locks.modules && JSON.stringify(r.modules) !== JSON.stringify(room.rules.modules)) refused.push('modules');
    room.rules = cleanRules({ ...r, player: locks.player ? room.rules.player : r.player, modules: locks.modules ? room.rules.modules : r.modules });
  }
  if (patch.info && typeof patch.info === 'object') room.info = cleanInfo(patch.info);
  campChanged(room); // the title screen, rules and settings are the campaign's
  return { ok: true, ...(refused.length ? { locked: refused } : {}) };
}
/** The Director saves the game as it stands, to go on with it another day (see shared/save.js). `have`: the ids of
 * pictures the device keeps already — they come without their data (a game kept by itself after every turn sends
 * its pictures once). */
export function actSaveGame(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  const save = snapshotOf(room, body.name),
    have = new Set(Array.isArray(body.have) ? body.have.filter((x) => typeof x === 'string') : []);
  if (have.size) save.assets = save.assets.map((a) => (have.has(a.id) ? { ...a, data: '' } : a));
  return { ok: true, save };
}
/** The Director ends the story now: { ending } — one of the campaign's endings, or none ("The End."). */
export function actEnd(room, body = {}) {
  const ending = ((room.camp && room.camp.endings) || []).some((e) => e.id === body.ending) ? body.ending : '';
  endOn(room, ending);
  return { ok: true };
}
