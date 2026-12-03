/* Dungeon mode: keys, the pointer on the game and the phone's thumb pad. The hero's keys fill D.held / D.want /
 * D.queue for the host loop (host.js); the Overlord paints the castle or places monsters and traps on the canvas. */
import { $, capture } from '../core/dom.js';
import { audio } from '../core/audio.js';
import * as R from '../shared/dungeon-rules.js';
import { D, isLord, heroKeys, redraw, icon } from './state.js';
import { command } from './host.js';
import { undoEdit, saveSoon } from './editor.js';

const KEY_DIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
const KEY_ACT = { ' ': 'attack', j: 'attack', z: 'attack', q: 'potion', c: 'potion', e: 'bomb', x: 'bomb' };

function onKey(e) {
  if (!D.S || $('#rpg').hidden) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if (D.S.rpg.phase === 'build') {
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) {
      e.preventDefault();
      undoEdit();
    }
    return;
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key,
    dir = KEY_DIR[k],
    actn = KEY_ACT[k];
  if (e.type === 'keydown' && k === 'Escape') {
    D.tool = null;
    redraw();
    return;
  }
  if (!dir && !actn) return;
  if (!heroKeys() || D.S.rpg.phase !== 'play') return;
  e.preventDefault();
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  const { held } = D;
  if (e.type === 'keyup') {
    if (dir) {
      const i = held.indexOf(dir);
      if (i >= 0) held.splice(i, 1);
      if (D.tap && D.tap.dir === dir) D.tap.until = D.clock + 0.25; // let go before it took a step (a quick tap, between two frames): it still takes one
    }
    return;
  }
  if (D.st && D.st.mode === 'turn') {
    if (e.repeat && D.clock - D.lastKey < 0.13) return;
    D.lastKey = D.clock;
    if (D.queue.length < 2) D.queue.push(dir ? { k: 'move', dir } : { k: actn });
    return;
  }
  if (dir) {
    if (!e.repeat) {
      const i = held.indexOf(dir);
      if (i >= 0) held.splice(i, 1);
      held.push(dir);
      D.tap = { dir, until: 0 };
    }
  } else if (!e.repeat) D.want[actn] = D.clock + 0.22;
}
/** A button for one of the hero's actions (the bar on top, the thumb pad). */
export function press(k) {
  audio.unlock();
  if (D.st && D.st.mode === 'turn') D.queue.push({ k });
  else D.want[k] = D.clock + 0.3;
}

/** The tile of the room under the pointer, or null. */
function tileOf(e) {
  const r = $('#rpgCanvas').getBoundingClientRect();
  const x = Math.floor(((e.clientX - r.left) / r.width) * R.RW),
    y = Math.floor(((e.clientY - r.top) / r.height) * R.RH);
  return x >= 0 && y >= 0 && x < R.RW && y < R.RH ? { x, y } : null;
}
function onPointer(e) {
  if (!D.S) return;
  const p = tileOf(e),
    phase = D.S.rpg.phase;
  if (e.type === 'pointerleave') {
    D.hover = null;
    if (D.painting) {
      D.painting = false;
      D.history.note(D.def);
    }
    return;
  }
  D.hover = p;
  if (!p) return;
  if (phase === 'build' && isLord() && D.def) {
    if (e.type === 'pointerdown') {
      D.painting = true;
      capture(e.target, e);
    }
    if (e.type === 'pointerup') {
      D.painting = false;
      D.history.note(D.def); // one stroke is one undo step
    }
    if (D.painting && D.tool && R.paintTile(D.def, D.editKey, p.x, p.y, e.button === 2 || e.buttons === 2 ? '.' : D.tool)) {
      R.syncDoors(D.def);
      saveSoon();
      D.mapKey = '';
    }
  } else if (phase === 'play' && isLord() && e.type === 'pointerdown' && D.tool) {
    const key = D.viewKey && D.st.rooms[D.viewKey] ? D.viewKey : D.st.cur;
    command(D.tool === 'spikes' ? { k: 'spikes', r: key, x: p.x, y: p.y } : { k: 'spawn', m: D.tool, r: key, x: p.x, y: p.y });
  }
}

/** Phones: a thumb pad and three buttons under the game. */
function wirePad() {
  const stick = $('#rpgStick'),
    knob = stick.firstElementChild,
    { held, queue } = D;
  let padDir = null,
    padTimer = 0;
  const step = () => {
    if (padDir && D.st && D.st.mode === 'turn' && queue.length < 1) queue.push({ k: 'move', dir: padDir });
  };
  const aim = (e) => {
    const r = stick.getBoundingClientRect(),
      dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2),
      len = Math.hypot(dx, dy),
      max = r.width * 0.3;
    const dir = len < r.width * 0.11 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    knob.style.transform = `translate(${(dx / (len || 1)) * Math.min(len, max)}px, ${(dy / (len || 1)) * Math.min(len, max)}px)`;
    if (dir === padDir) return;
    padDir = dir;
    held.length = 0;
    stick.dataset.dir = dir || '';
    if (dir) {
      held.push(dir);
      step();
    }
  };
  const release = () => {
    padDir = null;
    held.length = 0;
    knob.style.transform = '';
    stick.dataset.dir = '';
    clearInterval(padTimer);
    padTimer = 0;
  };
  stick.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    capture(stick, e);
    clearInterval(padTimer);
    padTimer = setInterval(step, 230);
    aim(e);
  });
  stick.addEventListener('pointermove', (e) => {
    if (padTimer) aim(e);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(t, release);
  for (const [id, k, pic] of [
    ['padSword', 'attack', 'sword'],
    ['padPotion', 'potion', 'potion-red'],
    ['padBomb', 'bomb', 'bomb'],
  ]) {
    const b = $('#' + id);
    b.prepend(icon(pic)); // the picture on the button; the number of potions or bombs left stays in its <b>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      press(k);
    });
  }
  $('#rpgPad').addEventListener('contextmenu', (e) => e.preventDefault());
}

/** Once, when the page loads. */
export function wireInput() {
  const cv = $('#rpgCanvas');
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointerleave']) cv.addEventListener(t, onPointer);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  window.addEventListener('blur', () => {
    D.held.length = 0;
  });
  wirePad();
}
