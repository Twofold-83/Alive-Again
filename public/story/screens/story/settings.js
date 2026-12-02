/* Story settings: what belongs to this story — the type and layers, how it plays, saving the game, the clock, inviting,
 * ending it. What belongs to the campaign as a whole (the title screen, the hero, what is locked in) is in the Campaign
 * Overview; a setting the campaign locked in is shown here, greyed. */
import { h, add } from '../../../core/dom.js';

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
  const { p, c, S, code, head, doneBtn, note } = kit;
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
    saveGameCard(kit),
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
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'danger grow',
          onclick: () => {
            if (confirm('End the story?')) c.send('end');
          },
        },
        'End the story',
      ),
      h('button', { class: 'grow', onclick: c.leave }, 'Leave to the start screen'),
    ),
    doneBtn(''),
  );
}

/** A running game saved to be gone on with another day: on this device, or as a file. */
function saveGameCard({ c, S, note }) {
  const name = h('input', {
    id: 'saveGameName',
    class: 'grow',
    maxlength: 40,
    placeholder: S.info.title || 'Name of the save',
    value: S.info.title || '',
  });
  const go = (toFile) => c.saveGame(name.value.trim() || S.info.title || 'Saved game', toFile).catch((e) => c.toast(e.message));
  return h(
    'div',
    { class: 'card', id: 'saveGameCard' },
    h('h3', {}, 'Save the game'),
    note(
      'Taking a break? Save the game as it stands — the stage, the map, the sheet, the title, every picture of your own — and go on with it another day from the start screen. (This is not the same as saving a prepared campaign.)',
    ),
    h(
      'div',
      { class: 'col' },
      name,
      h(
        'div',
        { class: 'row' },
        h('button', { id: 'saveGameBtn', class: 'primary grow', onclick: () => go(false) }, 'Save on this device'),
        h('button', { id: 'saveGameFile', class: 'grow', onclick: () => go(true) }, 'Save as a file'),
      ),
    ),
  );
}
