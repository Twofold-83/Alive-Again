/* The game's own small question card, in place of the browser's confirm() and prompt(): drawn in the game's look over
 * everything (the makers and the Overview too), one at a time, through the overlay manager (Escape answers "no").
 *
 *   await ask(text, { yes, no, danger })            -> true | false
 *   await askText(text, { value, placeholder, yes, maxlength })  -> the words typed (trimmed) | null when cancelled
 *
 * A new question while one is open answers the open one "no"; a new turn or leaving the story closes it ("no"). */
import { h } from './dom.js';
import { openOverlay, closeOverlay } from './overlay.js';

let answer = null; // how the open question is answered

function settle(v) {
  const done = answer;
  answer = null;
  if (!done) return;
  closeOverlay('askCard', 'answered');
  done(v);
}

function card(text, body, { yes = 'Yes', no = 'No', danger = false }, value) {
  settle(null); // one question at a time
  return new Promise((done) => {
    answer = done;
    const el = openOverlay('askCard', {
      class: 'askov',
      modal: true,
      closeOn: ['turn', 'leave'],
      onEscape: () => settle(null),
      onClose: (why) => why !== 'answered' && settle(null),
    });
    const yesBtn = h('button', { id: 'askYes', class: 'grow ' + (danger ? 'danger' : 'primary'), onclick: () => settle(value()) }, yes);
    el.replaceChildren(
      h(
        'div',
        { class: 'askcard', role: 'dialog', 'aria-modal': 'true', 'aria-label': text },
        h('p', {}, text),
        body,
        h('div', { class: 'row' }, h('button', { id: 'askNo', class: 'grow', onclick: () => settle(null) }, no), yesBtn),
      ),
    );
    el.onclick = (ev) => ev.target === el && settle(null); // a press beside the card: no
    (el.querySelector('input') || yesBtn).focus();
  });
}

/** Yes or no: true when the answer is yes. */
export async function ask(text, o = {}) {
  return (await card(text, null, o, () => true)) === true;
}

/** A few words to type (a name, a number): what was typed, or null when cancelled. Enter answers. */
export function askText(text, { value = '', placeholder = '', maxlength = 60, yes = 'OK', no = 'Cancel', type = 'text' } = {}) {
  const input = h('input', {
    id: 'askInput',
    type,
    value,
    placeholder,
    maxlength,
    enterkeyhint: 'done',
    onkeydown: (ev) => ev.key === 'Enter' && (ev.preventDefault(), settle(input.value.trim())),
  });
  return card(text, input, { yes, no }, () => input.value.trim());
}
