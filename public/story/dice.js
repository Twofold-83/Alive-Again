/* The skill check: when the Director asks for a roll, the Player's turn opens on a card that says what the roll
 * is for and what is needed, and offers to roll or to back out. The die is a real little die: it tumbles across
 * the card, lands, and the card says how it went. */
import { h } from '../core/dom.js';
import { act } from '../core/net.js';
import { audio } from '../core/audio.js';
import { app } from '../core/state.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { rollTotal, rollText, mod, signed, attrName } from '../shared/stats.js';

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** A die showing `value`: pips for a d6, the number on a twenty-sider; not rolled yet (no value): a question mark. */
export function dieFace(sides, value) {
  if (!value) return h('div', { class: `die d${sides === 6 ? 6 : 20} unrolled` }, h('b', {}, '?'));
  if (sides === 6)
    return h(
      'div',
      { class: 'die d6' },
      Array.from({ length: 9 }, (_, i) => h('i', { class: PIPS[value].includes(i) ? 'pip' : '' })),
    );
  return h('div', { class: 'die d20' }, h('b', {}, String(value)));
}
let card = null; // the card open now: its timers go when it goes
export const checkOpen = () => overlayOpen('check');
export function closeCheck() {
  closeOverlay('check', 'code');
}
/**
 * Open the card for the roll the Director asked for. done(result) is called when the Player leaves the card:
 * { rolled: { sides, value } } after a roll, { backedOut: true } otherwise. A card closed by a new turn (or by
 * leaving the story) says nothing: its timers stop with it.
 */
export function openCheck(ask, done) {
  if (card) closeCheck();
  const mine = (card = { timers: [] }),
    later = (fn, ms) => mine.timers.push(setTimeout(fn, ms)),
    el = openOverlay('check', {
      modal: true,
      closeOn: ['turn'],
      onClose: () => {
        for (const t of mine.timers) clearTimeout(t);
        if (card === mine) card = null;
      },
    }),
    tray = h('div', { class: 'tray' }),
    verdict = h('p', { class: 'verdict' }),
    buttons = h('div', { class: 'row' });
  const live = () => card === mine;
  const leave = (result) => {
    if (!live()) return;
    closeCheck();
    done(result);
  };
  const roll = async () => {
    buttons.replaceChildren();
    let r;
    try {
      r = await act('roll', { turn: app.S.turn }, 3);
    } catch (e) {
      verdict.textContent = e.message;
      return buttons.replaceChildren(h('button', { onclick: () => leave({ backedOut: true }) }, 'Back'));
    }
    if (!live()) return; // the turn moved on while the die was on its way
    if (!r.rolled) return leave({ backedOut: true });
    audio.sfx('dice');
    /* tumble: the die shows other faces while it rolls across the tray, then lands on its number */
    let n = 0;
    const holder = h('div', { class: 'tumble' });
    tray.replaceChildren(holder);
    const spin = () => {
      if (++n <= 11) {
        holder.replaceChildren(dieFace(r.rolled.sides, 1 + Math.floor(Math.random() * r.rolled.sides)));
        return later(spin, 85);
      }
      holder.replaceChildren(dieFace(r.rolled.sides, r.rolled.value));
      const total = rollTotal(r.rolled);
      holder.className = 'tumble landed';
      const ok = !ask.dc || total >= ask.dc,
        shown = rollText(r.rolled);
      verdict.textContent = !ask.dc ? `You rolled ${shown}.` : ok ? `${shown} — success!` : `${shown} — not enough.`;
      verdict.className = 'verdict ' + (!ask.dc ? '' : ok ? 'good' : 'bad');
      if (ask.dc) audio.sfx(ok ? 'levelup' : 'fail');
      /* the result stands for three seconds, then the turn goes back to the Director */
      buttons.replaceChildren(h('small', { class: 'dim grow', id: 'checkDone' }, 'Back to the story…'));
      later(() => leave({ rolled: r.rolled }), 3000);
    };
    later(spin, 85);
  };
  tray.append(dieFace(ask.sides, 0)); // nothing thrown yet
  buttons.append(
    h('button', { class: 'primary grow', id: 'checkRoll', onclick: roll }, `Roll the d${ask.sides}`),
    h('button', { class: 'grow', id: 'checkBack', onclick: () => leave({ backedOut: true }) }, 'Back out'),
  );
  el.replaceChildren(
    h(
      'div',
      { class: 'checkcard' },
      h('small', { class: 'actlab' }, 'Skill check'),
      h('h2', {}, ask.text || 'Roll the die'),
      h(
        'p',
        { class: 'need' },
        (ask.dc ? `You need ${ask.dc} or more on a d${ask.sides}` : `Roll a d${ask.sides}`) +
          (ask.stat ? `, ${signed(mod(app.draft.sheet.attrs[ask.stat]))} for your ${attrName(ask.stat)} (${app.draft.sheet.attrs[ask.stat]}).` : '.'),
      ),
      tray,
      verdict,
      buttons,
    ),
  );
  el.hidden = false;
}
