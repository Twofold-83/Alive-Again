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
import { stageWays } from './campaign.js';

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

/** The Director ends a turn: the whole scene they staged, steps included. */
function submitDirector(room, body) {
  if (!room.tokens.player) throw fail(409, 'Waiting for the Player to join');
  room.scene = stageWays(room, cleanScene(body.scene || {}, room.scene)); // its ways are the map's
  const roll = rollDie(body.roll);
  if (roll) room.scene.roll = { by: 'director', ...roll };
  startBattle(room.scene); // a battle belongs to the Player from here on: it starts, or goes on after a pause
}
/**
 * Preparing a campaign: keep the stage being worked on with the story (nothing is played, no turn passes).
 */
export function actKeepStage(room, body) {
  if (!room.prep || room.test || room.turn !== 0) throw fail(400, 'That is only possible while preparing a campaign');
  room.scene = stageWays(room, cleanScene(body.scene || {}, room.scene));
  return { ok: true };
}
/**
 * Preparing a campaign: try the stage out as the Player. The test is ordinary play, turn after turn — and when it
 * stops, everything is as it was when it began: the stage the Director had built, no turns played, no story told.
 */
export function actTest(room, body, who) {
  if (!room.prep) throw fail(400, 'That is only possible while preparing a campaign');
  if (body.stop) {
    if (!room.test || who.role === 'spectator') return { ok: true };
    clearTimeout(timers.get(room.code));
    Object.assign(room, {
      scene: room.test.scene,
      fight: null,
      turn: 0,
      whose: 'director',
      history: [],
      test: null,
      deadline: null,
      remaining: null,
      lastTimeout: false,
      ended: false,
    });
    return { ok: true };
  }
  if (who.role !== 'director') throw fail(403, 'Only the Director can do that');
  if (room.test || room.turn !== 0) return { ok: true, stale: true };
  const stage = stageWays(room, cleanScene(body.scene || {}, room.scene));
  room.scene = stage;
  room.test = { scene: clone(stage) };
  return actSubmit(room, { turn: 0, scene: stage }, who);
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
  if (who.role === 'director') submitDirector(room, body);
  else submitPlayer(room, body);
  advance(room, false);
  return { ok: true };
}
export function actSettings(room, body) {
  room.settings = cleanSettings(body, room.settings);
  if (body.rules && typeof body.rules === 'object') room.rules = cleanRules({ ...body.rules, type: room.rules.type }); // layers can change, the story type cannot
  if (body.info && typeof body.info === 'object') room.info = cleanInfo(body.info);
  return { ok: true };
}
/** The Director saves the game as it stands, to go on with it another day (see shared/save.js). */
export function actSaveGame(room, body) {
  if (room.rpg) throw fail(400, 'Dungeon mode keeps its own game');
  return { ok: true, save: snapshotOf(room, body.name) };
}
export function actEnd(room) {
  room.ended = true;
  syncClock(room);
  return { ok: true };
}
