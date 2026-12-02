/* Dungeon mode: the host runs the game. Every frame it moves the hero (keys, or the computer), lets the world and the
 * computer Overlord act, and sends a snapshot to the server for the other side. The Overlord's commands go through
 * command(), here and on the watching side alike. */
import { act, send } from '../core/net.js';
import { clone } from '../core/dom.js';
import * as R from '../shared/dungeon-rules.js';
import { D, hot, isHost, refuse } from './state.js';

/** One frame of the game on the host. */
export function hostStep(dt) {
  const { st, want, held, queue, acc } = D;
  if (D.S.rpg.phase !== 'play' || st.phase !== 'play') return;
  const bot = D.S.bot === 'player',
    now = D.clock;
  const tryWant = (k) => {
    if (want[k] > now && R.heroAct(st, { k })) want[k] = 0;
  };
  if (st.mode === 'live') {
    if (!bot) {
      tryWant('attack');
      tryWant('potion');
      tryWant('bomb');
      const d = held[held.length - 1],
        tap = D.tap;
      if (d) {
        if (R.heroAct(st, { k: 'move', dir: d }) && tap && tap.dir === d) D.tap = null; // held long enough to have stepped
      } else if (tap && tap.until > now && R.heroAct(st, { k: 'move', dir: tap.dir })) D.tap = null; // let go before a frame saw it
    } else if ((acc.hero += dt) > 0.19) {
      acc.hero = 0;
      const a = R.autoHero(st);
      if (a) R.heroAct(st, a);
    }
    R.advance(st, dt);
    R.autoLord(st);
  } else if (st.turn.who === 'hero') {
    acc.lord = 0;
    if (bot) {
      if ((acc.hero += dt) > 0.3) {
        acc.hero = 0;
        const a = R.autoHero(st) || { k: 'wait' };
        if (!R.heroAct(st, a)) R.heroAct(st, { k: 'wait' });
      }
    } else if (queue.length) R.heroAct(st, queue.shift());
  } else {
    queue.length = 0;
    if (st.autoLord && (acc.lord += dt) > 0.9) {
      acc.lord = 0;
      R.autoLord(st);
    }
  }
}
/** The host sends the game to the server: often while someone watches, now and then otherwise (it is kept for a
 * reload), and again until it is taken when the game is over. */
export function post(dt) {
  const { st } = D;
  if (!isHost() || !st || D.S.rpg.phase !== 'play') return;
  const over = st.phase !== 'play',
    watched = !hot() && !D.S.bot;
  D.acc.snap += dt;
  if (D.sending) return;
  if (over) {
    if (D.clock < D.overTry) return;
    D.overTry = D.clock + 1.5;
  } else {
    const sig = st.seq + ':' + st.t + ':' + st.dread;
    if (D.acc.snap < (watched ? 0.15 : 4) || sig === D.sent) return;
    D.sent = sig;
  }
  D.acc.snap = 0;
  D.sending = true;
  act('rpgSnap', { run: D.run, state: st, over: over ? st.phase : undefined })
    .catch(() => {})
    .finally(() => {
      D.sending = false;
    });
}
/** The Overlord's hand: tried on a copy first, so a refusal is told at once. Returns true if it was done. */
export function command(c) {
  if (!D.st || D.S.rpg.phase !== 'play') return;
  const probe = clone(D.st),
    why = R.lordCmd(probe, c);
  if (why) {
    refuse(why);
    return false;
  }
  if (isHost()) R.lordCmd(D.st, c);
  else {
    D.st = probe; // shown at once; the hero's browser has the last word
    send('rpgCmd', { cmd: c }, 1);
  }
  return true;
}
