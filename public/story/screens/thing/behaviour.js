/* How a thing behaves when the Player meets it: clickable with actions and answers, a trap, tied to something
 * that carries it, standing on a base line of its own. */
import { isDoll } from '../../../core/dolls.js';
import { h, clamp, add } from '../../../core/dom.js';
import { G } from '../../guided.js';
import { cleanActionUi } from '../../../shared/actionui.js';
import { HOLDS, holdOf } from '../../../shared/scene-model.js';
import { sizeStep } from '../../../shared/limits.js';
import { inHand, tiedAt, nudgeTie, holdAs, resetTie } from '../../hold.js';

/** The actions the Director added to the Player's bar themselves (Story settings > The Player's controls). */
const ownActions = (S) =>
  S.rules.type === 'adventure'
    ? cleanActionUi(S.settings.actionUi)
        .verbs.filter((x) => x.own)
        .map((x) => x.v)
    : [];

/* ================= clickable: the Player's actions on it, and what they are shown at once ================= */
const VERBS = ['Look at', 'Use', 'Open', 'Talk to', 'Pick up', 'Push', 'Read', 'Attack']; // the action bar's own words

const MAX_VERBS = 6, // as many actions as a thing may offer (shared/scene-schema.js keeps no more)
  FULL = 'At most six actions — switch one off to offer another';
export function screenActive(kit) {
  const { p, c, S, sel, Lab, title, head, doneBtn, edit, field, toggle, chipRow, label } = kit;
  if (!sel) return kit.reroute(G.path.slice(0, -1), G.sel);
  head(
    `${title(sel)}: can the Player click it?`,
    `${S.names.player} sees its name when pointing at it, and can click it to choose one of the actions you allow.`,
  );
  const on = !!sel.active;
  add(
    p,
    toggle({
      id: 'activeToggle',
      on,
      yes: 'Clickable — press to switch off',
      no: 'Make it clickable',
      onclick: edit(() => (sel.active = on ? null : { verbs: ['Look at', 'Use', 'Open'] })),
    }),
  );
  if (on) {
    const a = sel.active,
      custom = h('input', { placeholder: 'Your own action…', maxlength: 16 });
    add(
      p,
      field({
        id: 'activeName',
        placeholder: 'Its name, e.g. “Old oak chest”',
        maxlength: 40,
        value: sel.name,
        set: (v) => {
          sel.name = v;
          const t = p.querySelector('.ghead b');
          if (t) t.textContent = `${title(sel)}: can the Player click it?`; // the heading follows the name
        },
      }),
      label('Actions offered — up to six'),
      chipRow(
        [...new Set([...VERBS, ...ownActions(S), ...a.verbs])].map((v) => [v, v]),
        a.verbs,
        edit((v) => {
          if (!a.verbs.includes(v) && a.verbs.length >= MAX_VERBS) return void c.toast(FULL);
          a.verbs = a.verbs.includes(v) ? a.verbs.filter((x) => x !== v) : [...a.verbs, v];
          for (const k of Object.keys(a.re || {})) if (!a.verbs.includes(k)) delete a.re[k]; // no answer to an action that is gone
        }),
        { multi: true },
      ),
      /* reactions: what the Player is shown at once, without the turn coming to you */
      label(`Answer at once — ${S.names.player} sees this without the turn coming to you`),
      a.verbs.map((v) => reaction(kit, a, v)),
      h(
        'div',
        { class: 'row' },
        custom,
        h(
          'button',
          {
            onclick: () => {
              const v = custom.value.trim();
              if (v && a.verbs.length >= MAX_VERBS) c.toast(FULL);
              else if (v && !a.verbs.includes(v)) {
                a.verbs.push(v);
                c.rebuild();
              }
            },
          },
          'Add',
        ),
      ),
      /* how close the hero must stand for it to answer */
      toggle({
        id: 'farToggle',
        on: !a.far,
        yes: 'Must stand close ✓',
        no: 'Works from anywhere on the stage',
        onclick: edit(() => (a.far = !a.far)),
      }),
      label(
        a.far
          ? `${S.names.player} can do these from wherever the hero stands.`
          : `${S.names.player} has to walk up to it first — from further off it says “It’s too far away.”`,
      ),
    );
  }
  /* a trap: works whether or not the thing is clickable */
  add(
    p,
    toggle({
      id: 'nearToggle',
      on: sel.near,
      yes: 'Trap set — press to disarm',
      no: `Trap: something happens if ${S.names.player} walks close`,
      onclick: edit(() => (sel.near = !sel.near)),
    }),
    sel.near && label(`Their walk stops there, both shake, “Something happened!” — and the turn comes straight to you. It works once.`),
    doneBtn(() => (sel.active ? `${Lab(sel)} can be clicked` : ''), { back: true }),
  );
}

/** What the Player is shown at once for one action: a text, the "used" look, a close-up. Made the first time it is set. */
function reaction(kit, a, v) {
  const { c, S, field } = kit;
  const now = (a.re || {})[v] || { text: '', used: false },
    re = () => ((a.re ||= {})[v] ||= { text: '', used: false });
  return h(
    'div',
    { class: 'reactrow' },
    h('b', {}, `If they ${v.toLowerCase()}`),
    field({
      'data-re': v,
      placeholder: 'Text shown at once — empty: you answer',
      title: 'What the Player is shown at once — leave it empty and you answer on your turn',
      maxlength: 240,
      value: now.text,
      set: (t) => (re().text = t),
    }),
    h(
      'label',
      { class: 'row' },
      h('input', {
        type: 'checkbox',
        checked: now.used,
        onchange: (ev) => {
          re().used = ev.target.checked;
          c.changed();
        },
      }),
      h('span', {}, 'and change its look to “used”'),
    ),
    (S.closeups || []).length > 0 &&
      h(
        'select',
        {
          'data-re-cu': v,
          title: 'Open a picture to investigate',
          onchange: (ev) => {
            re().closeup = ev.target.value;
            c.changed();
          },
        },
        h('option', { value: '' }, 'and open no close-up'),
        S.closeups.map((x) => h('option', { value: x.id, selected: now.closeup === x.id ? '' : null }, `and open the close-up “${x.name}”`)),
      ),
    (S.dialogue || []).length > 0 &&
      h(
        'select',
        {
          'data-re-dlg': v,
          title: 'Begin a conversation (see Dialogue trees)',
          onchange: (ev) => {
            re().dialogue = ev.target.value;
            c.changed();
          },
        },
        h('option', { value: '' }, 'and begin no conversation'),
        S.dialogue.map((t) => h('option', { value: t.id, selected: now.dialogue === t.id ? '' : null }, `and begin the conversation “${t.name}”`)),
      ),
  );
}

/* ================= tie: one thing holds or carries another ================= */
/** Tie `sel` to `to` (which must not be tied itself: no chains). Tapping what already carries it changes nothing. */
function tieTo(sel, to) {
  if (to && to !== sel && !to.tie && !(sel.tie && sel.tie.to === to.id)) {
    sel.tie = { to: to.id, dx: 0.05, dy: -0.02, front: true };
    sel.rot = 0;
  }
}
/** A tap on the stage while tying: that is what carries it. */
export function pickTie(id, { d, sel }) {
  if (!sel || id === sel.id) return;
  tieTo(
    sel,
    d.entities.find((e) => e.id === id),
  );
}

export function screenTie(kit) {
  const { p, d, sel, lab, Lab, head, doneBtn, edit, entityGrid, seg, segButtons, label } = kit;
  if (!sel) return kit.reroute(G.path.slice(0, -1), G.sel);
  const par = sel.tie && d.entities.find((e) => e.id === sel.tie.to);
  const held = par && inHand(par, sel);
  head(
    par ? `${Lab(sel)} is tied to ${lab(par)}` : `Tie ${lab(sel)} to…`,
    !par
      ? 'Pick who or what carries it: here, or by clicking on the stage.'
      : held
        ? 'It moves with the hand exactly. Choose how it is held, then fine-tune it here or drag it on the stage.'
        : `It follows wherever that goes. Click on ${lab(par)} where it holds it, or drag it on the stage.`,
  );
  if (!par)
    return void add(
      p,
      entityGrid(
        d.entities.filter((e) => e.id !== sel.id && !e.tie),
        { pick: edit((e) => tieTo(sel, e)) },
      ),
      doneBtn(() => '', { back: true }),
    );
  const btn = (text, title, fn, props = {}) => h('button', { title, 'aria-label': title, ...props, onclick: edit(fn) }, text);
  const STEP = 1; // one pixel of the carrier's picture
  add(
    p,
    isDoll(par.asset) &&
      seg(
        [
          ['l', 'Left hand'],
          ['r', 'Right hand'],
          ['', 'On the body'],
        ],
        sel.tie.hand || '',
        edit((hd) => {
          sel.tie.hand = hd;
          if (hd)
            holdAs(par, sel, holdOf(sel)); // a weapon as its kind wants it, anything else upright
          else resetTie(par, sel);
        }),
        { attr: 'data-hand', id: 'tieHand', label: 'Held' },
      ),
    held && label('How it is held'),
    held &&
      h(
        'div',
        { class: 'chips wrap', id: 'holdWays' },
        HOLDS.map(([how, name, eg]) => h('button', { 'data-hold': how, title: 'Like ' + eg, onclick: edit(() => holdAs(par, sel, how)) }, name)),
      ),
    label('Fine-tune: it shows on the stage at once'),
    h(
      'div',
      { class: 'row', id: 'tieNudge' },
      btn('←', 'Move left', () => nudgeTie(par, sel, -STEP, 0), { 'data-nudge': 'l' }),
      btn('↑', 'Move up', () => nudgeTie(par, sel, 0, -STEP), { 'data-nudge': 'u' }),
      btn('↓', 'Move down', () => nudgeTie(par, sel, 0, STEP), { 'data-nudge': 'd' }),
      btn('→', 'Move right', () => nudgeTie(par, sel, STEP, 0), { 'data-nudge': 'r' }),
      btn('↺', 'Turn left 15°', () => (sel.rot = clamp((sel.rot || 0) - 15, -360, 360)), { 'data-turn': '-15' }),
      btn('↻', 'Turn right 15°', () => (sel.rot = clamp((sel.rot || 0) + 15, -360, 360)), { 'data-turn': '15' }),
    ),
    h(
      'div',
      { class: 'row' },
      btn('−', 'Smaller', () => (sel.scale = sizeStep(sel.scale, -1)), { 'data-size': '-' }),
      btn('+', 'Bigger', () => (sel.scale = sizeStep(sel.scale, 1)), { 'data-size': '+' }),
      btn('↔', 'Mirror', () => (sel.flip = !sel.flip), { 'data-mirror': '' }),
      btn('Reset', 'As it was first tied', () => resetTie(par, sel), { class: 'grow', id: 'tieReset' }),
    ),
    h(
      'div',
      { class: 'row' },
      segButtons(
        [
          ['front', 'In front'],
          ['back', held ? 'Behind the figure' : 'Behind'],
        ],
        sel.tie.front ? 'front' : 'back',
        edit((v) => (sel.tie.front = v === 'front')),
        { attr: 'data-layer' },
      ),
      h(
        'button',
        {
          class: 'grow',
          onclick: edit(() => {
            const at = tiedAt(par, sel);
            sel.tie = null;
            Object.assign(sel, { x: clamp(at.x, 0, 1), y: clamp(at.y, 0.08, 1) });
          }),
        },
        'Untie',
      ),
    ),
    doneBtn(() => (sel.tie && par ? `${Lab(sel)} is tied to ${lab(par)}` : ''), { back: true }),
  );
}

/* ================= base point: where a thing stands — what it is drawn in front of, and what it blocks ================= */
/** "Stand on that": the thing tapped on the stage lends its base line (a candle on a table). */
export function pickBase(id, { d, sel }) {
  const on = sel && id !== sel.id && d.entities.find((e) => e.id === id);
  if (!on) return;
  sel.base = { dy: on.y + ((on.base && on.base.dy) || 0) - sel.y, d: (sel.base && sel.base.d) || 0.5 };
}

export function screenBase(kit) {
  const { p, sel, lab, head, doneBtn, edit, toggle, seg, label } = kit;
  if (!sel) return kit.reroute(G.path.slice(0, -1), G.sel);
  const TILE = 1 / 12;
  const own = !!sel.base,
    b = sel.base || { dy: 0, d: 0.5 };
  const set = (patch) => edit(() => (sel.base = { ...b, ...patch }));
  head(
    `Base point of ${lab(sel)}`,
    'The yellow strip is the floor it stands on. Things with a lower strip are drawn in front; a solid thing cannot be walked through where its strip lies.',
  );
  add(
    p,
    h(
      'div',
      { class: 'row' },
      toggle({
        id: 'baseOwn',
        grow: true,
        on: own,
        yes: 'Own base point — press to go back to its feet',
        no: 'Give it a base point of its own',
        onclick: edit(() => (sel.base = own ? null : { dy: 0, d: 0.5 })),
      }),
    ),
    label('Move the base line'),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'baseUp', class: 'grow', onclick: set({ dy: b.dy - TILE / 4 }) }, '▲ Further back'),
      h('button', { id: 'baseDown', class: 'grow', onclick: set({ dy: b.dy + TILE / 4 }) }, '▼ Nearer'),
    ),
    label('Or click another thing on the stage: this one then stands on that one’s base (a candle on a table).', { id: 'basePickHint' }),
    label('How deep is it? (how much floor it takes up, front to back)'),
    seg(
      [
        [0.25, 'Thin'],
        [0.5, '½ tile'],
        [1, '1 tile'],
        [2, '2 tiles'],
        [3, '3 tiles'],
      ],
      b.d,
      (n) => set({ d: n })(),
      { attr: 'data-depth' },
    ),
    toggle({
      id: 'baseSolid',
      on: sel.solid,
      yes: 'Solid: nobody walks through its base — press to let them',
      no: 'Make it solid: nobody walks through its base',
      onclick: edit(() => (sel.solid = !sel.solid)),
    }),
    doneBtn('', { back: true }),
  );
}
