/*
 * A battle on the server (the rules are in public/shared/battle.js). It starts with the Director's turn and belongs to
 * the Player from then on: each command is worked out at once and told as a list of events, which both sides watch
 * (room.fight: where the stage stood, and what happens on it, in order). The turn stays with the Player until the
 * battle is over — then it goes to the Director. The Director keeps a hand on it meanwhile (actBattleDirect).
 */
import { fail, str, clone } from './util.js';
import {
  fightRound,
  fightTime,
  livingFoes,
  heroHealth,
  startHealth,
  weaponOf,
  planBattle,
  BATTLE_CMDS,
  BATTLE_LEVELS,
  FOE_MOVES,
} from '../public/shared/battle.js';
import { newAsk, endStep } from '../public/shared/scene-model.js';
import { advance, extendClock, syncClock } from './clock.js';
import { maybeBot } from './bot-runner.js';
import { kindIn } from './sprites.js';
import { numberAlike, fightLine } from '../public/shared/names.js';

const battleAsk = (sc) => newAsk('battle', { text: `Battle — round ${sc.battle.round}` });

/** The Director's turn is over: a battle in it starts, or goes on after a pause — or is no battle, with nobody left to fight. */
export function startBattle(sc) {
  if (!sc.battle) return;
  if (livingFoes(sc).length) startHealth(sc);
  if (livingFoes(sc).length && heroHealth(sc).get() > 0) {
    sc.battle.paused = false;
    sc.ask = battleAsk(sc);
    sc.choices = [];
  } else {
    sc.battle = null;
    if (sc.ask && sc.ask.kind === 'battle') sc.ask = null;
  }
}

/** The Player's command in a battle: Attack, Defend, Item or Escape — one round. */
export function actBattle(room, body) {
  const sc = room.scene,
    b = sc.battle;
  if (!b) throw fail(400, 'There is no battle');
  if (b.paused) throw fail(409, 'The Director has paused the battle');
  if (!BATTLE_CMDS.some((c) => c[0] === body.move)) throw fail(400, 'That is not possible in a battle');
  const fought = sc.answer && sc.answer.kind === 'battle' ? sc.answer.rounds || 1 : 0; // rounds fought before, in this turn
  endStep(sc, { did: true, steps: true, lines: 'all', once: true, temp: true }); // what was said before the round is not left hanging over it
  const kind = kindIn(room),
    nth = numberAlike(sc, kind, b.nth); // look-alikes keep their numbers for the whole fight, also once one is beaten
  if (Object.keys(nth).length) b.nth = nth;
  const before = clone(sc);
  const foe = livingFoes(sc).find((e) => e.id === body.id);
  const { events, lines, over } = fightRound(
    sc,
    { move: body.move, id: foe ? foe.id : null, item: typeof body.item === 'string' ? body.item : '' },
    room.names,
    (e) => fightLine(e, kind, nth), // 'the ghoul', 'Ghoul 2' — as the browser names it on the bars
  );
  showFight(room, before, events);
  sc.answer = { kind: 'battle', move: body.move, lines: lines.slice(0, 8), over, rounds: fought + 1 };
  if (over) return endBattle(room, over === 'won' ? 'Victory!' : over === 'fled' ? 'Got away!' : 'Defeated…');
  sc.ask = battleAsk(sc);
  extendClock(room, watchTime(room.fight));
  maybeBot(room);
  return { ok: true };
}
/** Both sides are shown these events, played on the stage as it stood in `before`. */
function showFight(room, before, events) {
  room.fightN = Math.max(room.fightN || 0, (room.fight && room.fight.n) || 0) + 1; // it only counts up: a browser plays every n it has not seen yet
  room.fight = { n: room.fightN, before, events, dramatic: !!(before.battle && before.battle.dramatic) };
}
/** How long both sides watch the last batch of events. */
export const watchTime = (fight) => (fight ? fightTime(fight.events, fight.dramatic) : 0);
/** The battle is over: the health bars go, and the Director takes it from here (once the last round has been watched). */
function endBattle(room, card) {
  const sc = room.scene;
  for (const e of sc.entities) if (e.id !== sc.heroId) e.hp = e.maxHp = null;
  Object.assign(sc, { battle: null, ask: null, card });
  advance(room, false, watchTime(room.fight));
  return { ok: true };
}
/**
 * The Director's hand on a running battle, while the fight is the Player's:
 *   pause / resume   hold the fight (the Player cannot give a command meanwhile, the clock stands still) and let it go on
 *   say              { id, text }   someone speaks, at once: an event of its own, shown to both
 *   plan             { id, move }   what an enemy does in the coming round (FOE_MOVES; '' leaves it to chance)
 *   level            { level }      make the rest of the fight easier or harder
 *   stop                            call the battle off: nobody wins, the turn comes to the Director
 *   dramatic         { on }         Dramatic Battle Effects on or off, from the next round
 */
export function actBattleDirect(room, body) {
  const sc = room.scene,
    b = sc.battle,
    foe = livingFoes(sc).find((e) => e.id === body.id);
  if (body.op === 'pause' || body.op === 'resume') {
    b.paused = body.op === 'pause';
    syncClock(room);
  } else if (body.op === 'say') {
    const e = sc.entities.find((x) => x.id === body.id),
      line = str(body.text, 160);
    if (!e || !line) throw fail(400, 'Who says what?');
    showFight(room, clone(sc), [{ t: 'say', who: e.id, text: line }]);
    extendClock(room, watchTime(room.fight));
  } else if (body.op === 'plan') {
    if (!foe) throw fail(400, 'That one is not in the fight');
    b.plan = b.plan || {};
    if (FOE_MOVES.some((m) => m[0] && m[0] === body.move)) b.plan[foe.id] = body.move;
    else delete b.plan[foe.id];
  } else if (body.op === 'level') {
    if (!BATTLE_LEVELS.some((l) => l[0] === body.level)) throw fail(400, 'No such difficulty');
    const p = planBattle(body.level, { heroHp: heroHealth(sc).max, weapon: !!weaponOf(sc), foes: livingFoes(sc).length });
    Object.assign(b, { level: p.level, atk: p.atk, hit: p.hit, foeAtk: p.foeAtk, foeHit: p.foeHit, flee: p.flee });
  } else if (body.op === 'dramatic') {
    if (body.on) b.dramatic = true;
    else delete b.dramatic;
  } else if (body.op === 'stop') {
    showFight(room, clone(sc), [{ t: 'end', result: 'stopped', text: 'The battle is called off' }]);
    endStep(sc, { did: true, steps: true });
    sc.answer = { kind: 'battle', move: '', lines: ['The battle is called off'], over: 'stopped' };
    return endBattle(room, '');
  } else throw fail(400, 'Unknown battle command');
  return { ok: true };
}
/** The Director steps into the battle with every tool: the turn comes over at once. Ending that turn gives the fight back. */
export function actBattlePause(room) {
  const sc = room.scene,
    a = sc.answer && sc.answer.kind === 'battle' ? sc.answer : null;
  endStep(sc, { did: true, steps: true }); // the last round was already seen
  /* the Director is still told the rounds fought in this turn — how many, and the last — not "nothing done" */
  if (a) sc.answer = { ...a, lines: a.rounds > 1 ? [`${a.rounds} rounds fought — the last:`, ...a.lines] : a.lines };
  sc.battle.paused = true;
  sc.ask = null;
  advance(room, false);
  return { ok: true };
}
