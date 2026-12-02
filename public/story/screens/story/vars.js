/* The Director's menu → Variables: what the story keeps count of — gold, a key found, a name — as it stands now. A change
 * is part of this turn (Undo takes it back) and reaches the Player with it, if they are shown that one. What the
 * variables are, their starting values and which the Player sees: Campaign overview → Variables. */
import { h, add } from '../../../core/dom.js';
import { varValue, setVar } from '../../../shared/campaign.js';

export function screenVars(kit) {
  const { p, c, d, S, head, doneBtn, note, edit, stepper, toggle, field } = kit;
  const defs = (S.camp && S.camp.vars) || [];
  head('Variables', 'Their values now: a change is part of this turn.');
  const row = (v) => {
    const now = varValue(d, v.id, defs),
      set = (x) => setVar(d, v.id, x, defs);
    const control =
      v.kind === 'flag'
        ? toggle({ id: `varNow-${v.id}`, on: !!now, yes: 'Yes', no: 'No', onclick: edit(() => set(!now)) })
        : v.kind === 'text'
          ? field({ id: `varNow-${v.id}`, maxlength: 60, value: now || '', placeholder: 'Nothing yet', set })
          : stepper({
              label: h('input', {
                id: `varNow-${v.id}`,
                class: 'varval',
                type: 'number',
                value: now ?? 0,
                onchange: edit((ev) => set(Number(ev.target.value) || 0)),
              }),
              dec: edit(() => set((Number(now) || 0) - 1)),
              inc: edit(() => set((Number(now) || 0) + 1)),
              cls: 'row varstep',
            });
    return h(
      'div',
      { class: 'card varrow', 'data-var': v.id },
      h(
        'div',
        { class: 'row' },
        h('b', { class: 'grow' }, v.name),
        h('small', { class: 'dim' }, v.show ? `shown to ${S.names.player}` : 'only you see it'),
      ),
      control,
    );
  };
  add(
    p,
    defs.length ? defs.map(row) : note('This campaign keeps no variables yet.'),
    note(`What they are, their starting values and which ${S.names.player} sees: the Campaign overview.`),
    h('button', { id: 'toVars', onclick: () => c.overview('vars') }, 'Variables in the Campaign overview ▶'),
    doneBtn(''),
  );
}
