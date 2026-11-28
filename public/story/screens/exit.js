/* An exit: a way out of this scene to another one on the map. */
import { h, add } from '../../core/dom.js';
import { G } from '../guided.js';

/** A new exit on the stage, and its screen. */
export function newExit(kit) {
  const x = { id: kit.c.rid(), to: '', label: 'Exit', x: 0.9, y: 0.6, locked: false };
  kit.d.exits.push(x);
  G.step.exit = x.id;
  kit.enter('exit');
}

export function screenExit(kit) {
  const { p, c, d, S, setup, home, done, head, doneBtn, edit, field, toggle, label } = kit;
  const ex = d.exits.find((x) => x.id === G.step.exit);
  if (!ex) return kit.reroute();
  head('Exit', 'Drag it on the stage to where the way out is.');
  add(
    p,
    field({ placeholder: 'Label, e.g. “To the forest”', maxlength: 40, value: ex.label, set: (v) => (ex.label = v || 'Exit') }),
    label('Leads to'),
    h(
      'select',
      {
        id: 'exitTo',
        onchange: edit((ev) => {
          ex.to = ev.target.value;
          const sc = (S.scenes || []).find((x) => x.id === ex.to);
          if (sc && (!ex.label || ex.label === 'Exit')) ex.label = sc.name;
        }),
      },
      h('option', { value: '' }, '— choose a prepared scene —'),
      (S.scenes || []).filter((x) => x.id !== d.sceneId).map((x) => h('option', { value: x.id, selected: ex.to === x.id }, x.name)),
    ),
    h(
      'div',
      { class: 'row' },
      toggle({
        id: 'exitLock',
        grow: true,
        on: ex.locked,
        yes: 'Locked — click to unlock',
        no: 'Open — click to lock',
        onclick: edit(() => {
          ex.locked = !ex.locked;
          if (!setup) G.log.push(`“${ex.label}” is ${ex.locked ? 'locked' : 'unlocked'}`);
        }),
      }),
      toggle({
        id: 'exitVisible',
        grow: true,
        on: ex.hidden,
        yes: 'Invisible to the Player',
        no: 'Sign visible',
        title: 'An invisible way out: the Player does not see the sign and cannot use it',
        onclick: edit(() => (ex.hidden = !ex.hidden)),
      }),
      h(
        'button',
        {
          class: 'grow',
          disabled: !ex.to,
          onclick: () => {
            const doc = c.travelTo(ex.to);
            if (doc) done(`Traveling to “${doc.name}”`);
          },
        },
        'Travel there now',
      ),
      h(
        'button',
        {
          class: 'danger',
          onclick: edit(() => {
            d.exits = d.exits.filter((x) => x !== ex);
            home();
          }),
        },
        'Remove exit',
      ),
    ),
    doneBtn(''),
  );
}
