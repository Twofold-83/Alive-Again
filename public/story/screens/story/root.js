/* The menu a step starts from: what the Player's turn asks first, then everything the Director can do, by kind. */
import { h, add } from '../../../core/dom.js';
import { G, short } from '../../guided.js';
import { section } from '../scene/mood.js';
import { pendingCards } from './pending.js';

export function screenRoot(kit) {
  const { p, c, d, S, setup, stepNo, enter, opt, note } = kit;
  const prep = S.prep && !S.testing, // a campaign is being prepared: no turns, nothing is played
    cur = prep ? c.campaign.current() : null;
  if (!setup) pendingCards(kit);
  add(
    p,
    h(
      'div',
      { class: 'gtitle' },
      h('b', {}, prep ? 'Prepare your campaign' : setup ? 'Set the stage' : `Step ${stepNo} — what happens?`),
      h(
        'small',
        { class: 'dim' },
        prep
          ? 'Build scenes, keep them on the map, save — and test them as the Player.'
          : setup
            ? 'Build the opening scene, then begin.'
            : 'All of it plays at the same time.',
      ),
    ),
  );
  if (setup)
    add(p, h('div', { class: 'row' }, h('button', { class: 'grow', id: 'undoBtn', disabled: !c.canUndo(), onclick: () => c.undo() }, '↶ Undo')));
  const m = c.mods(),
    adventure = S.rules.type === 'adventure',
    sheet = m.inventory || m.stats || m.dice || adventure;
  /* the options keep one order; the headings between them say what each group is for */
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      prep &&
        opt('book-red', 'Campaign', cur ? `Working on “${short(cur.name, 20)}” — save, save as, load` : 'Not saved yet — save, save as, load', () =>
          enter('campaign'),
        ),
      section('On the stage'),
      opt('plus', 'Add something', 'A character, a thing, an effect', () => enter('add')),
      opt('speech-bubble', 'Someone speaks', 'Give a character a line', () => enter('speak')),
      opt('boot', 'Move or animate', 'Walk, jump, record a path', () => enter('move')),
      opt('scroll', 'Narrate', 'Tell what happens in words', () => {
        d.narration = ''; // a new line: the one before it was for an earlier step
        enter('narrate');
      }),
      opt('explosion', 'Moment and sound', 'Shake, flash, boom, bell…', () => enter('moment')),
      opt('rain-cloud', 'Mood', 'Light and dark, weather, music, title', () => enter('scene')),
      opt('pencil', 'Draw on the stage', 'Freehand, in colour', () => enter('draw')),
      section('The place'),
      opt('hammer', 'Build this room', 'Walls and floor in one press, paint tiles', () => enter('room')),
      opt('floppy-disk', 'Save room', 'Keep this room for any story, bring a saved one back', () => enter('saveroom')),
      opt('map', 'Map & campaigns', `${(S.scenes || []).length} scenes — connect, copy, save the lot`, () => c.map()),
      section(`For ${S.names.player}`),
      sheet && opt('backpack', `${S.names.player}’s sheet`, 'Items, stats, dice', () => enter('sheet')),
      adventure &&
        opt('magnifier', 'Close-ups', `${(S.closeups || []).length} pictures to investigate — hot spots, things, actions`, () => enter('closeup')),
      opt('feather', 'Dialogue trees', `${(S.dialogue || []).length} conversations — lines, answers, own words`, () => enter('dialogue')),
      opt('question', `Ask ${S.names.player}`, 'Choices, a roll, a place, a target…', () => enter('ask')),
      opt('camera', 'Camera', 'Zoom in on something', () => enter('camera')),
      m.points && opt('star', 'Award points', `${d.sheet.points || 0} so far`, () => enter('award')),
      adventure &&
        opt('sword', 'Battle', d.battle ? `Paused in round ${d.battle.round}` : 'Pick the enemies and how hard it is', () => enter('battle')),
      section('Makers and settings'),
      opt('robot', 'Tell Claude', 'Describe it, Claude stages it', () => enter('claude')),
      opt('doll', 'Character maker', 'Build a person: head, body, arms, legs', () => c.dollMaker()),
      opt('paint-can', 'Sprite editor', 'Draw your own things, pixel by pixel', () => enter('add:own')),
      opt('cog', 'Story settings', 'Type, rules, time, invite', () => enter('rules')),
    ),
  );
  add(p, note('Tip: click anything on the stage to change it, drag it to move it.'));
  if (G.log.length)
    add(
      p,
      h(
        'div',
        { class: 'card gevents' },
        h('small', { class: 'dim' }, `In step ${stepNo} so far`),
        G.log.map((l) => h('div', {}, '• ' + l)),
      ),
    );
}
