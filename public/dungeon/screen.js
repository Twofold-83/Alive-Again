/* Dungeon mode: the screen. Castle editor, the game canvas, the hero's controls and the Overlord's panel.
 * The rules live in shared/dungeon-rules.js. One browser is the "host" and runs them (the hero's, normally);
 * the other watches snapshots and sends Overlord commands through the server.
 *
 * This file wires the parts together and talks to the rest of the app:
 *   state.js     what the screen knows (D) and who is who      draw.js      the canvas, every frame
 *   effects.js   sounds and sparks for what happened           host.js      running the game, snapshots, commands
 *   input.js     keys, pointer, thumb pad                      editor.js    building the castle
 *   board.js     the board of rooms                            overlord.js  the Overlord's panel in a game
 *   hud.js       the bar on top, messages, cards, how to play */
import { h, $, fill, add } from '../core/dom.js';
import { audio } from '../core/audio.js';
import * as R from '../shared/dungeon-rules.js';
import { D, W, H, hot, isHost, isLord, redraw } from './state.js';
import { draw } from './draw.js';
import { onEv } from './effects.js';
import { hostStep, post } from './host.js';
import { wireInput } from './input.js';
import { editorPanel, saveSoon, startRoom } from './editor.js';
import { board, paintBoard } from './board.js';
import { overlordPanel, overlordRefresh } from './overlord.js';
import { controls, hud, padRefresh, message, waitingCard, overCard } from './hud.js';

/* ---------- the loop ---------- */
function frame(ms) {
  D.raf = requestAnimationFrame(frame);
  if (!D.S || $('#rpg').hidden) return;
  const dt = Math.min(0.1, (ms - D.last) / 1000 || 0);
  D.last = ms;
  D.clock += dt;
  if (D.st && isHost()) hostStep(dt);
  const { st } = D;
  if (st) {
    for (const e of st.ev)
      if (e.n > D.lastEv) {
        D.lastEv = e.n;
        onEv(e);
      }
    if (st.msg && st.msg.n !== D.msgAt.n) D.msgAt = { n: st.msg.n, t: D.clock };
  }
  post(dt);
  draw(dt);
  if ((D.acc.ui += dt) > 0.12) {
    D.acc.ui = 0;
    refresh();
  }
}

/* ---------- the side panel ---------- */
function side() {
  const p = $('#rpgSide'),
    g = D.S.rpg,
    card = $('#rpgCard');
  card.hidden = true;
  card.replaceChildren();
  const showCard = (kids) => {
    card.hidden = false;
    fill(card, ...kids);
  };
  p.replaceChildren();
  if (p.dataset.at !== `${g.phase}:${g.run}`) {
    p.dataset.at = `${g.phase}:${g.run}`;
    p.scrollTop = 0; // the gates opened, or the game ended: the panel starts at its top, not where "Open the gates" was
  }
  if (g.phase === 'build') {
    if (isLord() && D.def) editorPanel(p);
    else showCard(waitingCard());
    if (!isLord()) add(p, h('h3', {}, 'How to play'), controls());
    return;
  }
  /* playing, or just over */
  if (g.phase === 'over') showCard(overCard());
  const { st } = D;
  if (!st) {
    add(p, h('p', { class: 'dim' }, 'Waiting for the hero…'));
    return;
  }
  add(
    p,
    h(
      'div',
      { class: 'rhead' },
      h('h3', {}, st.name ? `${st.name}` : 'The castle'),
      h('span', { class: 'dim' }, st.mode === 'turn' ? 'turn-based' : 'live'),
    ),
    board((k) => {
      if (!isLord() || !D.st.rooms[k]) return;
      D.viewKey = k === D.st.cur ? null : k;
      D.mapKey = '';
      redraw();
    }),
  );
  if (isLord()) overlordPanel(p, g.phase === 'play');
  if (!isLord() || hot()) add(p, h('small', { class: 'dim grp' }, 'The hero'), controls());
}

/** Brings everything around the canvas up to date; the side panel is built again only when what it shows changed. */
function refresh() {
  if (!D.S) return;
  const g = D.S.rpg,
    { st } = D,
    key = [
      g.phase,
      g.run,
      D.S.you,
      hot(),
      D.S.bot,
      D.S.joined.player,
      !!st,
      !!D.def,
      D.editKey,
      D.tool,
      D.mode,
      D.viewKey,
      st && st.mode,
      g.winner,
    ].join();
  if (key !== D.uiKey) {
    D.uiKey = key;
    side();
    D.mapKey = '';
    const b = $('#rpgBoard');
    if (b) b.dataset.key = '';
  }
  hud();
  paintBoard();
  padRefresh();
  message();
  if (st && isLord()) overlordRefresh();
  if (g.phase !== 'build')
    audio.setMood(
      g.phase === 'over'
        ? g.winner === 'player'
          ? 'm:victory'
          : 'm:sad'
        : st && st.cur === st.goal
          ? 'm:boss'
          : st && st.dark > st.t
            ? 'm:spooky'
            : 'm:dungeon',
    );
  else audio.setMood('m:mystery');
}

/* ---------- wiring to the rest of the app ---------- */
window.rpgDebug = {
  get st() {
    return D.st;
  },
  get def() {
    return D.def;
  },
  get queued() {
    return D.queue.length; // turn-based: moves pressed and not yet carried out
  },
}; // for the tests and for the curious
export function rpgInit() {
  const cv = $('#rpgCanvas');
  cv.width = W;
  cv.height = H;
  wireInput();
}
/** The server's view of the story arrived (someone joined, the game started or ended, ...). */
export function rpgState(s) {
  D.S = s;
  const g = s.rpg;
  if (g.phase === 'build') {
    D.st = null;
    D.run = -1;
    D.viewKey = null;
    D.fxs.length = 0;
    if (isLord() && !D.def) {
      D.def = g.def && Object.keys(g.def.rooms).length ? g.def : R.randomDef();
      D.mode = g.mode;
      D.editKey = startRoom(D.def);
      D.tool = null;
      D.history.reset(D.def);
      if (!g.def) saveSoon();
    }
    if (D.tool && D.tool.length > 1) D.tool = null; // a monster or a power is for the game, not the editor
  } else {
    if (D.tool && D.tool.length === 1) D.tool = null; // a tile to paint is for the editor
    const fresh = D.run !== g.run;
    if (isHost()) {
      if (fresh || !D.st) {
        D.st = g.state && g.state.v === 1 ? g.state : R.createState(g.def, g.mode, { autoLord: s.bot === 'director', autoHero: s.bot === 'player' });
        D.lastEv = g.state ? D.st.seq : 0;
      }
    } else if (g.state) {
      if (fresh) D.lastEv = g.state.seq;
      D.st = g.state;
    } else if (fresh) D.st = null;
    if (fresh) {
      D.run = g.run;
      D.viewKey = null;
      D.disp.clear();
      D.held.length = 0;
      D.queue.length = 0;
      D.sent = '';
      D.overTry = 0;
      D.acc = { snap: 9, hero: 0, lord: 0, ui: 0 };
    }
  }
  D.uiKey = D.uiKey && D.uiKey.startsWith(g.phase + ',') ? D.uiKey : '';
  refresh();
  if (!D.raf) D.raf = requestAnimationFrame(frame);
}
/** A live message relayed by the server: a snapshot for the watcher, or an Overlord command for the host. */
export function rpgEvent(m) {
  if (!D.S || !D.S.rpg) return;
  if (m.t === 'snap' && !isHost() && m.run === D.S.rpg.run) {
    if (D.run !== m.run) {
      D.run = m.run;
      D.lastEv = m.state.seq;
    }
    D.st = m.state;
  } else if (m.t === 'cmd' && isHost() && D.st && !hot()) R.lordCmd(D.st, m.cmd);
}
export function rpgStop() {
  cancelAnimationFrame(D.raf);
  clearTimeout(D.saveTimer);
  Object.assign(D, { raf: 0, S: null, st: null, def: null, run: -1, tool: null, editKey: null, viewKey: null, uiKey: '', hudKey: '' });
  D.history.reset();
  D.held.length = 0;
  D.queue.length = 0;
  D.disp.clear();
  D.fxs.length = 0;
}
