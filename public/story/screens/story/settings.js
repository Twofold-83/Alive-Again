/* Story settings: what belongs to this story — the type and layers, how it plays, the clock, inviting, ending it.
 * (Saving the game is in Save / Load.) What belongs to the campaign as a whole (the title screen, the hero, what is locked in) is in the Campaign
 * Overview; a setting the campaign locked in is shown here, greyed. */
import { h, add } from '../../../core/dom.js';
import { ask } from '../../../core/ask.js';

/* ================= settings ================= */
const TIMES = [
  [0, 'No time limit'],
  [30, '30 seconds'],
  [60, '1 minute'],
  [90, '1½ minutes'],
  [120, '2 minutes'],
  [180, '3 minutes'],
  [300, '5 minutes'],
  [600, '10 minutes'],
];

export function screenRules(kit) {
  const { p, c, S, code, head, doneBtn, note, enter } = kit;
  head('Story settings', 'These apply from now on.');
  /** A story setting: sent to the server, kept here at once (what the Player is shown follows it). */
  const setting = (patch) => {
    Object.assign(S.settings, patch);
    c.send('settings', patch);
  };
  const locked = (key) => !S.prep && !!(S.camp && S.camp.locks && S.camp.locks[key]), // the campaign fixed it for the stories it starts
    lockNote = h('small', { class: 'lockednote' }, 'Locked by the campaign');
  add(
    p,
    c.typeCard(),
    h(
      'div',
      { class: 'card', id: 'campCard' },
      h('h3', {}, 'The campaign'),
      note('The title screen, the hero, the map and the ways between scenes, what a story started from it keeps fixed — all in one place.'),
      h('button', { id: 'toOverview', class: 'grow', onclick: () => c.overview('title') }, 'Title screen, hero, settings… → Campaign overview'),
    ),
    h(
      'div',
      { class: 'card', id: 'playCard' },
      h('h3', {}, 'While you play'),
      h(
        'label',
        { class: 'row' },
        h('input', {
          type: 'checkbox',
          id: 'actLine',
          disabled: locked('actLine'),
          checked: S.settings.actLine !== false,
          onchange: (ev) => {
            setting({ actLine: ev.target.checked });
            c.rebuild();
          },
        }),
        h('span', {}, h('b', {}, 'The orange line on top'), ` — what ${S.names.player} did, written across the top of the stage`),
      ),
      locked('actLine') && lockNote.cloneNode(true),
    ),
    S.rules.type === 'adventure' &&
      h(
        'div',
        { class: 'card', id: 'actionUiCard' },
        h('h3', {}, 'The Player’s controls'),
        note(
          'How the actions look — from one “Actions” button to the classic verbs under the stage, a verb coin, typed commands — and the rest of the Player’s screen: the letters, the sizes, the colours, the inventory, actions of your own.',
        ),
        h(
          'button',
          { id: 'actionUiOpen', class: 'grow', disabled: locked('actionUi'), onclick: () => enter('actionui') },
          'Choose how the actions look ▶',
        ),
        locked('actionUi') && lockNote.cloneNode(true),
      ),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Time per turn'),
      h(
        'select',
        { disabled: locked('turnSeconds'), onchange: (ev) => c.send('settings', { turnSeconds: Number(ev.target.value) }) },
        TIMES.map(([v, l]) => h('option', { value: v, selected: S.settings.turnSeconds === v }, l)),
      ),
      locked('turnSeconds') ? lockNote.cloneNode(true) : note('Applies from the next turn. The clock pauses if either of you drops off.'),
    ),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, `Story code: ${code}`),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'grow', onclick: c.shareLink }, S.bot || S.hotseat ? 'Let someone watch' : 'Copy invite link'),
        h('button', { class: 'grow', onclick: c.openStory }, 'Story so far'),
      ),
    ),
    endCard(kit),
    doneBtn(''),
  );
}
let endAsk = false; // "End the story" asked: with which ending?
/** End the story — plainly ("The End."), or on one of the campaign's endings: End with: [The End] [Escaped] … */
function endCard({ c, S, note, view }) {
  const endings = (S.camp && S.camp.endings) || [];
  const leaveRow = (...kids) => h('div', { class: 'row' }, ...kids, h('button', { class: 'grow', onclick: c.leave }, 'Leave to the start screen'));
  if (!endAsk || !endings.length)
    return leaveRow(
      h(
        'button',
        {
          id: 'endStory',
          class: 'danger grow',
          onclick: () => {
            if (endings.length) return view(() => (endAsk = true))();
            ask('End the story here? Both of you see “The End”.', { yes: 'End the story', no: 'Not yet', danger: true }).then(
              (yes) => yes && c.send('end'),
            );
          },
        },
        'End the story',
      ),
    );
  const end = (ending) => {
    endAsk = false;
    c.send('end', ending ? { ending } : {});
  };
  return h(
    'div',
    { class: 'card', id: 'endWith' },
    h('h3', {}, 'End the story with…'),
    note(`${S.names.player} sees the ending at once; the story is over.`),
    h(
      'div',
      { class: 'chips wrap' },
      h('button', { id: 'endPlain', onclick: () => end('') }, 'The End.'),
      endings.map((e) => h('button', { 'data-ending': e.id, onclick: () => end(e.id) }, e.name)), // (one style: all three end the story)
    ),
    h('button', { class: 'link', onclick: view(() => (endAsk = false)) }, 'Not now'),
  );
}
