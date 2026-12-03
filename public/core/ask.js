/* The game's own small question card, in place of the browser's confirm() and prompt(): drawn in the game's look over
 * everything (the makers and the Overview too), one at a time, through the overlay manager (Escape answers "no").
 *
 *   await ask(text, { yes, no, danger })            -> true | false
 *   await askText(text, { value, placeholder, yes, maxlength })  -> the words typed (trimmed) | null when cancelled
 *   await askFields(text, [{ key, label, value, maxlength, check }], { yes, no })  -> { [key]: words | ticked } | null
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
    el.onclick = (ev) => {
      if (ev.target === el) settle(null); // a press beside the card: no (and no `false` returned: that would undo a tick)
    };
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

/** A few things at once, in one question (the names of a scene and of its campaign, say): { [key]: what was typed,
 * trimmed — or, for a box to tick (`check`), whether it is ticked }, or null when cancelled. Enter goes to the next
 * field, and in the last one answers. */
export function askFields(text, fields, { yes = 'OK', no = 'Cancel' } = {}) {
  const last = fields.length - 1;
  const inputs = fields.map((f, i) =>
    f.check
      ? h('input', { id: `askInput${i + 1}`, type: 'checkbox', checked: !!f.value })
      : h('input', {
          id: i ? `askInput${i + 1}` : 'askInput',
          value: f.value || '',
          placeholder: f.placeholder || '',
          maxlength: f.maxlength || 60,
          enterkeyhint: i < last ? 'next' : 'done',
          onkeydown: (ev) => {
            if (ev.key !== 'Enter') return;
            ev.preventDefault();
            if (i < last) inputs[i + 1].focus();
            else settle(values());
          },
        }),
  );
  const values = () => Object.fromEntries(fields.map((f, i) => [f.key, f.check ? inputs[i].checked : inputs[i].value.trim()]));
  const body = h(
    'div',
    { class: 'askfields' },
    fields.map((f, i) =>
      f.check ? h('label', { class: 'askcheck' }, inputs[i], ' ', f.label) : h('label', {}, h('small', { class: 'dim' }, f.label), inputs[i]),
    ),
  );
  return card(text, body, { yes, no }, values);
}
