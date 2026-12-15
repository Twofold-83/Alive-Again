/*
 * The Player's controls in an adventure: how the actions are shown (settings.actionUi). The Director chooses a style,
 * which actions are offered and in what order, what they are called, where the bar sits, how big it is, whether the
 * things carried and the sentence line show in it, and its colours. Shared by the browser (the bar and the Director's
 * screen) and the server (cleanActionUi, through shared/save.js cleanSettings).
 *
 *   { style, verbs: [{ v, name, icon?, own?, folder? }], place, size, inv, line, theme, colors, shape, skin,
 *     font, text, stage, frame, side, panel, bag: { title, max, cols, names, hands, stats, hero, btn } }
 *
 * An action keeps its own word (`v`, e.g. "Pick up") wherever it goes — in the turn, in what a clickable thing answers
 * to, for the Director. `name` is only what the Player reads on the button ("Take"). The Director may add actions of
 * their own (`own`: any word; a clickable thing answers to it as "Your own action"), and give any action another
 * picture (`icon`, a library sprite).
 *
 * The rest is the Player's whole screen: the letters (font, text), how big the stage is and what frames it, which
 * side the tools are on and how wide, whether the colours of the bar colour everything, and the inventory (bag).
 */
import { str, arr } from './clean.js';
import { MAX_INV } from './limits.js';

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
export const MAX_VERBS = 24;
/** A theme of the Director's own: three colours, the rest is mixed from them (css/actionbar.css). */
export const OWN_THEME = 'own';
export const OWN_COLORS = Object.freeze({ bg: '#14121a', ink: '#a39cb3', acc: '#d9a441' });
/** The shape of the bar's buttons. */
export const SHAPES = [
  ['bevel', 'Keys'],
  ['round', 'Rounded'],
  ['flat', 'Flat'],
];
/** Pictures an action can be given in the icon styles (library sprites), besides the ones the actions come with. */
export const ICONS = [
  ...new Set([
    ...VERB_LIST.map((x) => x[2]),
    ...'hand-wall bell potion-red coin-gold skull candle boot lantern bread fish star music-note campfire shovel pickaxe axe bucket wand broom crown anchor dice whistle drum trumpet feather heart moon map scroll pen mirror clock hourglass compass spyglass torch fire leaf bone tooth harp violin letter scissors screwdriver crowbar'.split(
      ' ',
    ),
  ]),
];
export const OWN_ICON = 'hand-wall';

/** The letters of the Player's screen: [id, name, CSS family]. Each is bundled (public/fonts) and sized to match. */
export const FONTS = [
  ['pixel', 'Terminal', "'VT323'"],
  ['arcade', 'Arcade', "'Press Start 2P'"],
  ['blocks', 'Blocks', "'Silkscreen'"],
  ['soft', 'Soft pixels', "'Pixelify Sans'"],
  ['typewriter', 'Typewriter', "'Special Elite'"],
  ['book', 'Old book', "'IM Fell English'"],
  ['machine', 'Machine', "'Share Tech Mono'"],
  ['gothic', 'Blackletter', "'UnifrakturCook'"],
];
/** How big everything written is: [id, name, times]. */
export const TEXTS = [
  ['xs', 'Tiny', 0.8],
  ['s', 'Small', 0.9],
  ['m', 'Medium', 1],
  ['l', 'Large', 1.15],
  ['xl', 'Huge', 1.3],
];
/** How much of its room the stage takes: [id, name, times]. */
export const STAGES = [
  ['full', 'Full', 1],
  ['l', 'Large', 0.85],
  ['m', 'Medium', 0.7],
  ['s', 'Small', 0.55],
];
export const FRAMES = [
  ['none', 'No frame'],
  ['line', 'Thin line'],
  ['heavy', 'Heavy'],
  ['gilt', 'Gilt'],
];
export const SIDES = [
  ['right', 'Tools on the right'],
  ['left', 'Tools on the left'],
];
export const PANELS = [
  ['s', 'Narrow', 340],
  ['m', 'Normal', 420],
  ['l', 'Wide', 520],
];
/** The inventory as it has always been. `max`: how many things the hero can carry (never more than MAX_INV). */
export const BAG = Object.freeze({ title: 'Inventory', max: MAX_INV, cols: 4, names: false, hands: true, stats: true, hero: true, btn: true });
export const BAG_COLS = [3, 4, 5, 6];

/** The controls of a new story: today's, unchanged. */
export const ACTION_UI = Object.freeze({
  style: 'minimal',
  verbs: DEFAULT_VERBS.map((v) => ({ v, name: v })),
  place: 'panel',
  size: 'm',
  inv: true,
  line: true,
  theme: 'stone',
  colors: OWN_COLORS,
  shape: 'bevel',
  skin: false,
  font: 'pixel',
  text: 'm',
  stage: 'full',
  frame: 'none',
  side: 'right',
  panel: 'm',
  bag: BAG,
});

const pick = (v, list, d) => (list.includes(v) ? v : d);
const ids = (list) => list.map((x) => (Array.isArray(x) ? x[0] : x.id));
/** One of a list of [id, …]: what was sent, else what it was, else the default. */
const one = (v, was, list, d) => pick(v, ids(list), pick(was, ids(list), d));
const bool = (v, was, d) => (typeof v === 'boolean' ? v : typeof was === 'boolean' ? was : d);
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const icon = (v) => (typeof v === 'string' && /^[a-z0-9-]{1,48}$/.test(v) ? v : '');
/** An action as it is kept: a known one (its name, another picture if it was given one), or one of the Director's own. */
function cleanVerb(x) {
  const v = INFO[x.v] ? x.v : str(x.v, 16),
    name = str(x.name, 16) || v;
  if (!v || (!INFO[v] && x.own !== true)) return null; // a word that is no action, and not said to be the Director's own
  if (INFO[v]) return icon(x.icon) && x.icon !== INFO[v].icon ? { v, name, icon: x.icon } : { v, name };
  return { v, name, own: true, icon: icon(x.icon) || OWN_ICON, folder: pick(x.folder, ids(FOLDERS), 'take') };
}
function cleanBag(o, was) {
  o = o && typeof o === 'object' ? o : {};
  was = was && typeof was === 'object' ? was : BAG;
  const n = (v, w, lo, hi, d) => {
    const x = Number.isFinite(v) ? v : Number.isFinite(w) ? w : d;
    return Math.min(hi, Math.max(lo, Math.round(x)));
  };
  return {
    title: (o.title === undefined ? str(was.title, 16) : str(o.title, 16)) || BAG.title,
    max: n(o.max, was.max, 1, MAX_INV, BAG.max),
    cols: pick(o.cols, BAG_COLS, pick(was.cols, BAG_COLS, BAG.cols)),
    names: bool(o.names, was.names, BAG.names),
    hands: bool(o.hands, was.hands, BAG.hands),
    stats: bool(o.stats, was.stats, BAG.stats),
    hero: bool(o.hero, was.hero, BAG.hero),
    btn: bool(o.btn, was.btn, BAG.btn),
  };
}
/** Whatever was sent becomes valid controls; what was not sent stays as it was (prev). */
export function cleanActionUi(o, prev = ACTION_UI) {
  const base = prev && typeof prev === 'object' ? prev : ACTION_UI;
  if (!o || typeof o !== 'object') o = {};
  const style = one(o.style, base.style, STYLES, 'minimal');
  const seen = new Set(),
    verbs = arr(o.verbs === undefined ? base.verbs : o.verbs)
      .filter((x) => x && typeof x === 'object')
      .map(cleanVerb)
      .filter((x) => x && !seen.has(x.v.toLowerCase()) && seen.add(x.v.toLowerCase()))
      .slice(0, MAX_VERBS);
  const places = STYLE[style].places,
    themes = [...THEMES, [OWN_THEME]],
    c = o.colors && typeof o.colors === 'object' ? o.colors : {},
    c0 = base.colors && typeof base.colors === 'object' ? base.colors : OWN_COLORS;
  return {
    style,
    verbs: verbs.length ? verbs : ACTION_UI.verbs.map((x) => ({ ...x })),
    place: pick(o.place, places, pick(base.place, places, places[0])),
    size: one(o.size, base.size, SIZES, 'm'),
    inv: bool(o.inv, base.inv, true),
    line: bool(o.line, base.line, true),
    theme: one(o.theme, base.theme, themes, 'stone'),
    colors: { bg: hex(c.bg, hex(c0.bg, OWN_COLORS.bg)), ink: hex(c.ink, hex(c0.ink, OWN_COLORS.ink)), acc: hex(c.acc, hex(c0.acc, OWN_COLORS.acc)) },
    shape: one(o.shape, base.shape, SHAPES, 'bevel'),
    skin: bool(o.skin, base.skin, false),
    font: one(o.font, base.font, FONTS, 'pixel'),
    text: one(o.text, base.text, TEXTS, 'm'),
    stage: one(o.stage, base.stage, STAGES, 'full'),
    frame: one(o.frame, base.frame, FRAMES, 'none'),
    side: one(o.side, base.side, SIDES, 'right'),
    panel: one(o.panel, base.panel, PANELS, 'm'),
    bag: cleanBag(o.bag, base.bag),
  };
}
/** The three colours of a theme of the Director's own, as CSS variables for a bar (or a whole screen). */
export const ownColors = (ui) => (ui.theme === OWN_THEME ? { '--own-bg': ui.colors.bg, '--own-ink': ui.colors.ink, '--own-acc': ui.colors.acc } : {});
/** The CSS family of the letters the Director chose (always ending in the game's own). */
export function fontFamily(ui) {
  const f = FONTS.find((x) => x[0] === (ui && ui.font));
  return !f || f[0] === 'pixel' ? '' : `${f[2]}, 'VT323', 'Courier New', ui-monospace, monospace`;
}
const times = (list, id) => (list.find((x) => x[0] === id) || [0, 0, 1])[2];
export const textTimes = (ui) => times(TEXTS, ui.text);
export const stageTimes = (ui) => times(STAGES, ui.stage);
export const panelWidth = (ui) => (PANELS.find((x) => x[0] === ui.panel) || PANELS[1])[2];

/** The actions offered, in order: [{ v, name, folder, icon, key }] — `key` a letter that picks it on a keyboard: its
 * first letter where no action before it has that one, else the first free letter of its name. */
export function offeredVerbs(ui) {
  const taken = new Set(['i']), // I is the bag's (the classic styles' key for the inventory)
    list = ((ui && ui.verbs) || ACTION_UI.verbs).map((x) => ({
      v: x.v,
      name: x.name || x.v,
      key: '',
      ...(INFO[x.v] || { folder: x.folder || 'take', icon: OWN_ICON }),
      ...(x.icon ? { icon: x.icon } : {}),
      ...(x.own ? { own: true } : {}),
    })),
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
