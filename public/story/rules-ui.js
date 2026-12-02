/* The story's rules, as the Director changes them: which layers are on, how the Player plays. */
import { h, rid } from '../core/dom.js';
import { LAYERS as MODULES, STORY_TYPES as TYPES, PLAYER_MODES } from '../shared/rules.js';
import { app, markPending, settlePending } from '../core/state.js';
import { send } from '../core/net.js';
import { saveDraft } from './draft.js';
import { render } from './redraw.js';

export function setRules(patch) {
  const rules = { ...app.S.rules, ...patch };
  if (rules.modules.stats && !app.draft.sheet.stats.length)
    app.draft.sheet.stats = [
      { id: rid(), name: 'Health', value: 5, max: 5 },
      { id: rid(), name: 'Gold', value: 0, max: null },
    ];
  app.S.rules = rules;
  markPending('rules', rules); // shown at once; a state already on its way must not take it back
  saveDraft();
  render();
  send('settings', { rules }, 3).finally(() => settlePending('rules', rules));
}

/** The card with the story's type, its layers and how the Player plays. Where the campaign locked them in (a story
 * started from it), they are shown greyed. */
export function typeCard() {
  const r = app.S.rules,
    locks = (!app.S.prep && app.S.camp && app.S.camp.locks) || {},
    fixed = (key) => !!locks[key] && h('small', { class: 'lockednote' }, ' Locked by the campaign');
  return h(
    'div',
    { class: 'card' },
    h('h3', {}, 'Story type'),
    h('p', {}, h('b', {}, TYPES.find((t) => t.id === r.type).label), h('span', { class: 'dim small' }, '  — chosen when the story was created')),
    h('p', { class: 'dim small' }, 'Layers can be switched on and off at any time:', fixed('modules')),
    h(
      'div',
      { class: 'chips wrap' },
      MODULES.map((m) =>
        h(
          'button',
          {
            class: r.modules[m.id] ? 'on' : '',
            title: m.hint,
            disabled: !!locks.modules,
            onclick: () => setRules({ modules: { ...r.modules, [m.id]: !r.modules[m.id] } }),
          },
          m.label,
        ),
      ),
    ),
    h('h3', {}, `How ${app.S.names.player} plays`, fixed('player')),
    h(
      'div',
      { class: 'chips wrap' },
      PLAYER_MODES.map((m) =>
        h(
          'button',
          {
            'data-pmode': m.id,
            class: r.player === m.id ? 'on' : '',
            title: m.hint,
            disabled: !!locks.player,
            onclick: () => setRules({ player: m.id }),
          },
          m.label,
        ),
      ),
    ),
    h('p', { class: 'dim small' }, PLAYER_MODES.find((m) => m.id === r.player).hint),
  );
}
