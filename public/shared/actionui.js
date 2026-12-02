/*
 * The Player's controls in an adventure: how the actions are shown (settings.actionUi). The Director chooses a style,
 * which actions are offered and in what order, what they are called, where the bar sits, how big it is, whether the
 * things carried and the sentence line show in it, and its colours. Shared by the browser (the bar and the Director's
 * screen) and the server (cleanActionUi, through shared/save.js cleanSettings).
 *
 *   { style, verbs: [{ v, name }], place, size, inv, line, theme }
 *
 * An action keeps its own word (`v`, e.g. "Pick up") wherever it goes — in the turn, in what a clickable thing answers
 * to, for the Director. `name` is only what the Player reads on the button ("Take").
 */
import { str, arr } from './clean.js';

/** Every action the bar can offer: [word, folder, picture for the icon styles (a library sprite)]. */
export const VERB_LIST = [
  ['Walk', 'move', 'footprints'],
  ['Look at', 'look', 'eye-single'],
  ['Push', 'move', 'hand-wall'],
  ['Pull', 'move', 'rope-coil'],
  ['Open', 'take', 'door-open'],
  ['Use', 'take', 'gear-big'],
  ['Pick up', 'take', 'glove'],
  ['Give', 'take', 'gift'],
  ['Talk to', 'talk', 'speech-bubble'],
  ['Attack', 'fight', 'sword'],
  ['Close', 'take', 'door'],
  ['Read', 'look', 'book-red'],
  ['Search', 'look', 'magnifying-glass'],
  ['Smell', 'look', 'flower-red'],
  ['Turn on', 'take', 'lever-floor-on'],
  ['Turn off', 'take', 'lever-floor-off'],
  ['Unlock', 'take', 'key-brass-ornate'],
  ['Fix', 'take', 'hammer'],
];
export const VERB_IDS = VERB_LIST.map((x) => x[0]);
const INFO = Object.fromEntries(VERB_LIST.map(([v, folder, icon]) => [v, { folder, icon }]));
/** The ten actions of a new story, as they have always been. */
export const DEFAULT_VERBS = ['Walk', 'Look at', 'Push', 'Pull', 'Open', 'Use', 'Pick up', 'Give', 'Talk to', 'Attack'];
/** The nine of the old point-and-click games (walking is a click on the floor). */
export const CLASSIC_VERBS = ['Give', 'Pick up', 'Use', 'Open', 'Look at', 'Push', 'Close', 'Talk to', 'Pull'];
/** The folders of the Folders style, in order. */
export const FOLDERS = [
  ['look', 'Look'],
  ['take', 'Take & use'],
  ['talk', 'Talk'],
  ['move', 'Move'],
  ['fight', 'Fight'],
];
/** The picture of the bag (the inventory) in the icon styles. */
export const BAG_ICON = 'backpack';

/** Where a bar can sit: under the tools on the right (panel), under or over the stage, or beside it. */
export const PLACES = [
  ['panel', 'With the tools'],
  ['below', 'Under the stage'],
  ['above', 'Over the stage'],
  ['left', 'Left of the stage'],
  ['right', 'Right of the stage'],
];
/**
 * The styles, from the least to the most. `places`: where it may sit (the first is where it starts); `verbs`: the
 * actions it suggests; `strip`: a style without a bar of verbs, whose bar holds only the sentence line and the things
 * carried.
 */
export const STYLES = [
  { id: 'minimal', name: 'Minimal', blurb: 'One “Actions” button with the tools; the actions open under it.', places: ['panel'] },
  {
    id: 'folders',
    name: 'Folders',
    blurb: 'The actions sorted into a few folders: Look, Take & use, Talk, Move, Fight.',
    places: ['below', 'above', 'panel'],
  },
  {
    id: 'grid',
    name: 'Classic verbs',
    blurb: 'The old point-and-click layout: verbs in three rows under the stage, the sentence line above them, the things you carry beside them.',
    places: ['below', 'above'],
    verbs: CLASSIC_VERBS,
  },
  {
    id: 'wide',
    name: 'Classic wide',
    blurb: 'Many verbs across the whole width in three rows, the things you carry in a strip under them.',
    places: ['below', 'above'],
    verbs: [
      'Push',
      'Open',
      'Walk',
      'Pick up',
      'Turn on',
      'Unlock',
      'Pull',
      'Close',
      'Read',
      'Use',
      'Turn off',
      'Fix',
      'Give',
      'Look at',
      'Talk to',
      'Search',
      'Attack',
      'Smell',
    ],
  },
  {
    id: 'coin',
    name: 'Verb coin',
    blurb: 'Press a thing on the stage and a ring of actions opens around it. Hold and let go over one, or tap one.',
    places: ['below', 'above', 'panel'],
    strip: true,
  },
  {
    id: 'icons',
    name: 'Icon bar',
    blurb: 'A row of pictures: walk, look, hand, talk, the thing in hand, the bag. A right click on the stage turns to the next one.',
    places: ['above', 'below'],
    verbs: ['Walk', 'Look at', 'Pick up', 'Use', 'Talk to'],
  },
  { id: 'row', name: 'Single row', blurb: 'The actions as words in one strip.', places: ['below', 'above', 'panel'] },
  { id: 'side', name: 'Side column', blurb: 'The actions in a column beside the stage, the things you carry under them.', places: ['right', 'left'] },
  {
    id: 'context',
    name: 'Context only',
    blurb: 'No bar of actions: click a thing to see what can be done with it. A right click — or a long press — looks at it.',
    places: ['below', 'above', 'panel'],
    strip: true,
  },
  {
    id: 'parser',
    name: 'Typed commands',
    blurb: 'Type what to do — “use key on chest”, “look at door” — with the actions and the things in view as chips to help.',
    places: ['below', 'above', 'panel'],
  },
];
export const STYLE = Object.fromEntries(STYLES.map((s) => [s.id, s]));
/** Colours that fit the look: [id, name]. */
export const THEMES = [
  ['stone', 'Stone'],
  ['amber', 'Amber screen'],
  ['moss', 'Moss'],
  ['dusk', 'Dusk'],
  ['bone', 'Parchment'],
  ['ember', 'Ember'],
];
export const SIZES = [
  ['s', 'Small'],
  ['m', 'Medium'],
  ['l', 'Large'],
];
export const MAX_VERBS = VERB_LIST.length;

/** The controls of a new story: today's, unchanged. */
export const ACTION_UI = Object.freeze({
  style: 'minimal',
  verbs: DEFAULT_VERBS.map((v) => ({ v, name: v })),
  place: 'panel',
  size: 'm',
  inv: true,
  line: true,
  theme: 'stone',
});

const pick = (v, list, d) => (list.includes(v) ? v : d);
/** Whatever was sent becomes valid controls; what was not sent stays as it was (prev). */
export function cleanActionUi(o, prev = ACTION_UI) {
  const base = prev && typeof prev === 'object' ? prev : ACTION_UI;
  if (!o || typeof o !== 'object') o = {};
  const style = pick(
    o.style,
    STYLES.map((s) => s.id),
    pick(
      base.style,
      STYLES.map((s) => s.id),
      'minimal',
    ),
  );
  const seen = new Set(),
    verbs = arr(o.verbs === undefined ? base.verbs : o.verbs)
      .filter((x) => x && typeof x === 'object' && INFO[x.v] && !seen.has(x.v) && seen.add(x.v))
      .slice(0, MAX_VERBS)
      .map((x) => ({ v: x.v, name: str(x.name, 16) || x.v }));
  const places = STYLE[style].places;
  return {
    style,
    verbs: verbs.length ? verbs : ACTION_UI.verbs.map((x) => ({ ...x })),
    place: pick(o.place, places, pick(base.place, places, places[0])),
    size: pick(o.size, ['s', 'm', 'l'], pick(base.size, ['s', 'm', 'l'], 'm')),
    inv: typeof o.inv === 'boolean' ? o.inv : base.inv !== false,
    line: typeof o.line === 'boolean' ? o.line : base.line !== false,
    theme: pick(
      o.theme,
      THEMES.map((t) => t[0]),
      pick(
        base.theme,
        THEMES.map((t) => t[0]),
        'stone',
      ),
    ),
  };
}

/** The actions offered, in order: [{ v, name, folder, icon, key }] — `key` a letter that picks it on a keyboard: its
 * first letter where no action before it has that one, else the first free letter of its name. */
export function offeredVerbs(ui) {
  const taken = new Set(['i']), // I is the bag's (the classic styles' key for the inventory)
    list = ((ui && ui.verbs) || ACTION_UI.verbs).map(({ v, name }) => ({ v, name: name || v, key: '', ...INFO[v] })),
    letters = (x) => [...x.name.toLowerCase()].filter((ch) => /[a-z]/.test(ch));
  for (const x of list) {
    const first = letters(x)[0];
    if (first && !taken.has(first)) taken.add((x.key = first));
  }
  for (const x of list) if (!x.key) taken.add((x.key = letters(x).find((ch) => !taken.has(ch)) || ''));
  taken.delete('');
  return list;
}
/** What the Player reads for an action: the Director's name for it, or the word itself. */
export function verbName(ui, v) {
  const x = ((ui && ui.verbs) || []).find((y) => y.v === v);
  return (x && x.name) || v;
}
