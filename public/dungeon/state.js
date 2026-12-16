/* Dungeon mode: what the screen knows right now, shared by its parts (drawing, the host loop, input, the panels).
 * One object, D, so every part reads and changes the same values; the rules themselves are in shared/dungeon-rules.js. */
import { h, toast } from '../core/dom.js';
import { audio } from '../core/audio.js';
import { History } from '../core/history.js';
import { spriteView } from '../core/catalog.js';
import * as R from '../shared/dungeon-rules.js';

/** One tile in canvas pixels, and the size of the canvas: a whole room. */
export const TS = 48,
  W = R.RW * TS,
  H = R.RH * TS;

export const D = {
  S: null, // the story as the server last sent it; S.rpg is the dungeon: phase, def, mode, state, run, winner
  st: null, // the game being played: run here when this browser is the host, the host's snapshots otherwise
  run: -1, // which game st belongs to (S.rpg.run)
  def: null, // the castle the Overlord is building
  mode: 'live', // live or turn-based, for the next game
  tool: null, // what the Overlord paints (a tile character) or places (a monster, 'spikes')
  shape: 'brush', // how it is painted: brush | fill, or a shape (line | rect | square | circle | oval, shared/shapes.js)
  filled: false, // a shape filled in, or only its edge
  drag: null, // a shape being dragged: { from, to, ch, before: room key -> its tiles as they were }
  editKey: null, // the room being built
  viewKey: null, // the room the Overlord looks into while the hero is elsewhere
  hover: null, // the tile under the pointer
  painting: false, // a stroke of the brush is going on
  uiKey: '', // what the side panel was built for; '' builds it again (redraw())
  hudKey: '',
  mapKey: '', // the board of rooms, while building
  lastEv: 0, // the last game event played (sounds, sparks)
  raf: 0,
  last: 0,
  clock: 0, // seconds of animation on this screen
  sending: false, // a snapshot is on its way to the server
  sent: '',
  overTry: 0,
  saveTimer: 0,
  acc: { snap: 0, hero: 0, lord: 0, ui: 0 }, // time gathered towards the next snapshot, computer move, panel update
  shake: 0,
  msgAt: { n: 0, t: 0 },
  swingAt: 0,
  lastKey: 0,
  held: [], // arrow keys held down, the newest last
  tap: null, // the arrow key pressed last, until it has taken a step: { dir, until } — let go before that, it still takes one
  want: {}, // an action key pressed a moment ago: tried again until it works or the moment passes
  queue: [], // turn-based: the hero's next moves
  disp: new Map(), // where things are drawn while they glide from tile to tile
  fxs: [], // sparks, numbers and explosions on the canvas
  history: new History(60), // undo for the castle editor
};

/* who is who on this screen */
export function hot() {
  return !!D.S.hotseat;
}
/** This browser runs the game (see hostRole in the rules). */
export function isHost() {
  return hot() || D.S.you === R.hostRole(D.S.bot);
}
export function isLord() {
  return hot() || D.S.you === 'director';
}
/** The keyboard moves the hero here. */
export function heroKeys() {
  return isHost() && D.S.bot !== 'player';
}
/** Alone as the hero, against the computer Overlord. */
export function soloHero() {
  return D.S.bot === 'director' && D.S.you === 'player';
}

/** The side panel is built again at the next refresh. */
export function redraw() {
  D.uiKey = '';
}
/** A pixel picture by its sprite name, for the panels. */
export function icon(slug) {
  return h('img', { src: spriteView(null, 'p:' + slug).img, class: 'px', alt: '' });
}
/** Something cannot be done: say why. */
export function refuse(why) {
  toast(why);
  audio.sfx('error');
}
