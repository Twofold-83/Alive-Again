/* The menu a step starts from: what the Player's turn asks first, then everything the Director can do, by kind. On the
 * workbench (another stage prepared while the story is played) only what a scene keeps: no lines, moves or moments. */
import { h, add } from '../../../core/dom.js';
import { playerWord } from '../../../core/state.js';
import { G, short } from '../../guided.js';
import { section } from '../scene/mood.js';
import { pendingCards } from './pending.js';

/** "1 picture", "3 pictures". */
const count = (list, one) => `${(list || []).length} ${(list || []).length === 1 ? one : one + 's'}`;

export function screenRoot(kit) {
  const { p, c, d, S, setup, stepNo, enter, opt, note } = kit;
  const prep = S.prep && !S.testing, // a campaign is being prepared: no turns, nothing is played
    bench = !!c.bench(), // another stage on the workbench: a scene of the campaign, not the live stage
    playing = S.mode === 'direct' && !S.rpg, // a story played with a Player: other stages can be prepared meanwhile
    step = !bench, // what only a turn can hold: lines, moves, moments, questions, the camera, a battle
    here = prep && (S.scenes || []).find((x) => x.id === d.sceneId);
  if (!setup) pendingCards(kit);
  add(
    p,
    h(
      'div',
      { class: 'gtitle' },
      h(
        'b',
        {},
        prep
          ? `Prepare your campaign${here ? ' — ' + short(here.name, 24) : ''}`
          : bench
            ? `Preparing “${short(c.benchName(), 24)}”`
            : setup
              ? 'Set the stage'
              : `Step ${stepNo} — what happens?`,
      ),
      !prep &&
        h(
          'small',
          { class: 'dim' },
          bench
            ? `A scene ${playerWord()} is not in — they see nothing of it until you save it`
            : setup
              ? 'Build the opening scene, then begin.'
              : 'All of it plays at the same time.',
        ),
    ),
  );
  const m = c.mods(),
    adventure = S.rules.type === 'adventure',
    sheet = m.inventory || m.stats || m.dice || adventure;
  /* the options keep one order; the headings between them say what each group is for */
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      section('On the stage'),
      opt('plus', 'Add something', 'A character, a thing, an effect', () => enter('add')),
      step && opt('speech-bubble', 'Someone speaks', 'Give a character a line', () => enter('speak')),
      step && opt('boot', 'Move or animate', 'Walk, jump, record a path', () => enter('move')),
      step &&
        opt('scroll', 'Narrate', 'Tell what happens in words', () => {
          d.narration = ''; // a new line: the one before it was for an earlier step
          enter('narrate');
        }),
      step && opt('explosion', 'Moment and sound', 'Shake, flash, boom, bell…', () => enter('moment')),
      opt('rain-cloud', 'Mood', bench ? 'Light and dark, weather, music' : 'Light and dark, weather, music, title', () => enter('scene')),
      opt('pencil', 'Draw on the stage', 'Freehand or shapes, in colour', () => enter('draw')),
      section('The place'),
      opt('hammer', 'Build this room', 'Walls and floor in one press, paint tiles', () => enter('room')),
      section(`For ${S.names.player}`),
      step && sheet && opt('backpack', `${S.names.player}’s sheet`, 'Items, stats, dice', () => enter('sheet')),
      adventure &&
        opt('magnifier', 'Close-ups', `${count(S.closeups, 'picture')} to investigate — hot spots, things, actions`, () => enter('closeup')),
      opt('feather', 'Dialogue trees', `${count(S.dialogue, 'conversation')} — lines, answers, own words`, () => {
        G.step.dlg = ''; // from the menu: the list of them all (a being's tools open its own)
        enter('dialogue');
      }),
      step && opt('question', `Ask ${S.names.player}`, 'Choices, a roll, a place, a target…', () => enter('ask')),
      step && opt('camera', 'Camera', 'Zoom in on something', () => enter('camera')),
      step &&
        !prep &&
        S.camp &&
        S.camp.vars.length > 0 &&
        opt('notebook', 'Variables', `${S.camp.vars.length} the story keeps count of — their values now`, () => enter('vars')),
      step && m.points && opt('star', 'Award points', `${d.sheet.points || 0} so far`, () => enter('award')),
      step &&
        adventure &&
        opt('sword', 'Battle', d.battle ? `Paused in round ${d.battle.round}` : 'Pick the enemies and how hard it is', () => enter('battle')),
      section('Campaign'),
      opt('floppy-disk', 'Save / Load', 'Stages, rooms, cast, places, campaigns, games', () => c.saveLoad('stage')),
      opt('map', 'Campaign overview', 'Map, title, hero, settings, ways between scenes, endings, variables', () => c.overview('map')),
      playing &&
        opt(
          'workbench',
          bench ? 'Prepare another stage instead' : 'Prepare another stage',
          `Change a scene ${S.names.player} is not in — they will not see it`,
          () => c.pickStage(),
        ),
      section('Makers and settings'),
      step && S.claude && opt('robot', 'Tell Claude', 'Describe it, Claude stages it', () => enter('claude')), // only where the game is connected to Claude
      opt('doll', 'Character maker', 'Build a person: head, body, arms, legs', () => c.dollMaker()),
      opt('paint-can', 'Sprite editor', 'Draw your own things, pixel by pixel', () => enter('add:own')),
      opt('cog', 'Story settings', 'Type, rules, time, invite', () => enter('rules')),
    ),
  );
  if (prep) add(p, note('A scene keeps its place and things, saved as you go. Lines, moves and moments play when you test from here.'));
  if (bench)
    add(
      p,
      note(
        `A scene keeps its place and things, saved as you go here. ${S.names.player} gets them when you save them to the campaign — ◀ Back to Directing.`,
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
