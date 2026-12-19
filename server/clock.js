/* Whose turn it is, and for how long: the turn clock, and handing the turn over to the other side. */
import { GRACE_MS, MAX_HISTORY } from './config.js';
import { rooms, timers, online, broadcast, touch, dirty } from './rooms.js';
import { clone } from './util.js';
import { cutEstimate } from './scene.js';
import { endStep } from '../public/shared/scene-model.js';
import { maybeBot } from './bot-runner.js';

/* The clock only runs while BOTH players are connected, and stands still while the Director holds a battle — or, when
 * the turn is theirs, works on another stage (the workbench) or on the campaign aside from the turn (a dialogue tree, a
 * close-up, the Campaign Overview, Save / Load, a drawing, a character: `aside`): answering what to do with it, and
 * watching the Player's turn play, cost them no time. */
export function syncClock(room) {
  const was = [room.deadline, room.remaining];
  runClock(room);
  if (room.deadline !== was[0] || room.remaining !== was[1]) dirty.add(room.code); // kept with the story (written down soon), but no change of it
}
function runClock(room) {
  const timed = room.deadline != null || room.remaining != null;
  if (!timed || room.ended) {
    clearTimeout(timers.get(room.code));
    room.deadline = null;
    room.remaining = null;
    return;
  }
  const held =
      (room.whose === 'player' && room.scene.battle && room.scene.battle.paused) || (room.whose === 'director' && (!!room.bench || !!room.aside)),
    both = !asleep && online(room, 'director') && online(room, 'player') && !held;
  if (both && room.deadline == null) {
    room.deadline = Date.now() + room.remaining;
    room.remaining = null;
    const turn = room.turn;
    clearTimeout(timers.get(room.code));
    timers.set(
      room.code,
      setTimeout(
        () => {
          if (room.turn !== turn || room.deadline == null || room.ended) return;
          advance(room, true); // time is up: the turn goes over as it stands
          touch(room);
          broadcast(room);
        },
        room.deadline - Date.now() + GRACE_MS,
      ),
    );
  } else if (!both && room.deadline != null) {
    room.remaining = Math.max(0, room.deadline - Date.now());
    room.deadline = null;
    clearTimeout(timers.get(room.code));
  }
}

/* While the computer the server runs on sleeps (a laptop shut, a Steam Deck's power button), no clock runs: the desktop
 * app says when it falls asleep and when it wakes (desktop/main.js), and a turn is not lost to a night in a bag. */
let asleep = false;
export function sleepClocks(on) {
  asleep = !!on;
  for (const room of rooms.values())
    if (room.deadline != null || room.remaining != null) {
      syncClock(room);
      broadcast(room);
    }
}

/** The Director works on the campaign aside from the turn, or comes back to it: { on }. On their turn only — a word that
 * comes after the turn has passed changes nothing. */
export function actAside(room, body) {
  const on = !!body.on && room.whose === 'director' && !room.ended;
  if (!!room.aside !== on) {
    room.aside = on;
    syncClock(room);
  }
  return { ok: true };
}

/** Give the one whose turn it is more time: what both sides watch now (a round of a battle) is not charged to them. */
export function extendClock(room, ms) {
  if (room.deadline != null) {
    clearTimeout(timers.get(room.code));
    room.remaining = Math.max(0, room.deadline - Date.now());
    room.deadline = null;
  }
  if (room.remaining == null) return;
  room.remaining += ms;
  syncClock(room);
}

/**
 * Commit the current scene as a finished turn and hand over to the other side (whoever called it tells both sides).
 * timeout: nothing new was sent; watching: a battle's last round, watched before the new turn begins.
 */
export function advance(room, timeout, watching = 0) {
  if (timeout) endStep(room.scene, { did: true, roll: true, steps: true, choices: room.whose === 'player' }); // so nothing plays twice
  if (room.whose === 'player') room.scene.cam = null; // the camera was the Director's film's: their next turn starts on the whole stage
  room.history.push({ turn: room.turn, by: room.whose, at: Date.now(), timeout: !!timeout, scene: clone(room.scene) });
  if (room.history.length > MAX_HISTORY) room.history.shift();
  room.turn += 1;
  room.whose = room.whose === 'director' ? 'player' : 'director';
  room.lastTimeout = !!timeout;
  room.aside = false; // a new turn begins on the stage
  if (!watching) room.fight = null; // a battle's last round is played at the start of the new turn; any other turn begins without one
  clearTimeout(timers.get(room.code));
  room.deadline = null;
  room.remaining =
    room.settings.turnSeconds > 0 && !room.test // a campaign tried out has no clock
      ? room.settings.turnSeconds * 1000 +
        cutEstimate(
          room.scene,
          room.history.length > 1 ? room.history[room.history.length - 2].scene : null,
          room.history[room.history.length - 1].by,
        ) +
        watching
      : null;
  syncClock(room);
  maybeBot(room);
}
