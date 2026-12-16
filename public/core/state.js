/* What this browser knows right now. Every module reads and changes the same `app` object, so there is one place to look.
 * The small questions asked all over the code (is it my turn? who is the hero? what kind of story?) live here too. */
import { rid, $ } from './dom.js';

/** What is only on the screen during a turn: picked, opened, half-done. A new turn starts from this again. */
const TURN_UI = () => ({
  verb: '', // Player: an action picked under "Actions"; the next click on the stage says what it is about
  actionsOpen: false, // Player: the actions are showing
  walkMode: false, // Player: the next click on the stage is where the hero walks
  poseOpen: false, // Player: the pose tool for a paper-doll hero is showing
  battleMenu: '', // Player in a battle: 'attack' or 'item' when that command asks "whom?" or "what?"
  inspectVerb: '', // Player in a close-up: the action picked for the next click
  trapTimer: 0, // Player: a trap was sprung; the turn goes to the Director when this goes off
  seen: {}, // Player: what opened by itself once this turn (the Director's picture, the skill check)
});

export const app = {
  /* who I am and where */
  token: localStorage.getItem('tf.token'), // who I am to the server; made once, kept in this browser
  code: null, // the story I am in
  connected: false,
  es: null, // the event stream from the server
  lastMsg: 0, // when the stream last said anything

  /* the story */
  S: null, // the last state the server sent: the committed scene, whose turn it is, rules, names...
  draft: null, // my own, uncommitted copy of the scene (only meaningful on my turn)
  pending: {}, // my own writes to the story the server has not confirmed yet (see holdPending)
  saveState: { now: 'saved', why: '' }, // preparing a campaign: whether every change has reached the story (story/autosave.js)
  bench: null, // Director, while a story is played: another stage open on the workbench (story/bench.js) { sceneId, base, live }

  /* my turn */
  selId: null, // Director: the selected character or thing
  selInv: null, // Director: the selected inventory item
  submitting: false, // my turn is on its way to the server
  autoTurn: -1, // the turn that was sent because the clock ran out
  localDeadline: 0, // when my clock runs out, on this computer's clock
  ui: TURN_UI(),
  uiKey: '', // what the tool column was last built for (story/view.js); invalidate('panel') builds it again regardless

  /* what plays on the stage */
  cut: null, // what plays on the main stage now: { kind, skip } (see story/cuts.js)
  fight: null, // a battle round being played right now: { frame, msg, mine } (see story/battle-ui.js)
  battle: { busy: false, timer: 0 }, // Player: a battle command is on its way; the timer gives up waiting
  walkAnim: 0, // Player: animation frame of a walk being shown
};

if (!app.token) {
  app.token = rid() + rid() + rid();
  localStorage.setItem('tf.token', app.token);
}
export function known() {
  try {
    return JSON.parse(localStorage.getItem('tf.rooms') || '[]');
  } catch {
    return [];
  }
}
export function remember(c) {
  return localStorage.setItem('tf.rooms', JSON.stringify([c, ...known().filter((x) => x !== c)].slice(0, 20)));
}
export const pen = { c: '#ffffff', w: 4, shape: 'free', fill: false }; // the Director's pen: colour, width, what a drag draws (free, or a shape of shared/shapes.js), filled

/** A new turn: what anyone had picked, opened or half-done on the screen is over. */
export function resetTurnUi() {
  clearTimeout(app.ui.trapTimer);
  clearTimeout(app.battle.timer);
  cancelAnimationFrame(app.walkAnim);
  app.ui = TURN_UI();
  app.battle = { busy: false, timer: 0 };
  app.walkAnim = 0;
  app.selId = null;
  app.selInv = null;
}
/** Leaving a story (or going into another): nothing of this one may stay behind. */
export function resetSession() {
  resetTurnUi();
  Object.assign(app, {
    code: null,
    S: null,
    draft: null,
    submitting: false,
    autoTurn: -1,
    localDeadline: 0,
    connected: false,
    uiKey: '',
    fight: null,
    saveState: { now: 'saved', why: '' },
    bench: null,
    wish: '', // what to do once the story is open: 'test' (from the start; story/autosave.js)
  });
  forgetPending();
}

/* Optimistic writes. The Director changes the rules, the title screen, the map's scenes or the close-ups at once on
 * this screen and tells the server; a state that was already on its way still has the old ones. Until the server
 * has taken the change, the change made here wins over what arrives:
 *   - a write this code makes itself is held until it has been answered (markPending ... settlePending);
 *   - a value replaced on this screen by other code is noticed, and held until the server sends something new for it
 *     (or for a while, if it never does).
 * And what arrives the same as what is here does not replace it: the Director's screens keep working on the same objects. */
const PENDING = ['rules', 'info', 'scenes', 'closeups', 'dialogue'];
const HOLD_MS = 10000;
const served = {}; // what the screen took from the server for each of them
const json = (v) => JSON.stringify(v ?? null);
/** Keep `value` for `key` over whatever arrives until settlePending(key, value). */
export function markPending(key, value) {
  app.pending[key] = { value, held: true, at: Date.now(), base: json(served[key]) };
}
/** The write of `value` has been answered (taken or refused): from now on the server's word counts again. */
export function settlePending(key, value) {
  if (!app.pending[key] || app.pending[key].value !== value) return;
  delete app.pending[key];
  if (app.S) served[key] = app.S[key]; // answered: the next state says what stands
}
/** Called with every new state before it is used. */
export function holdPending(prev, s) {
  const now = Date.now();
  for (const k of PENDING) {
    if (prev && !app.pending[k] && prev[k] !== served[k]) app.pending[k] = { value: prev[k], held: false, at: now, base: json(served[k]) }; // replaced on this screen, not by the server
    const p = app.pending[k],
      got = json(s[k]);
    if (p && !p.held && (got === json(p.value) || got !== p.base || now - p.at > HOLD_MS)) delete app.pending[k];
    if (app.pending[k]) {
      served[k] = s[k];
      s[k] = p.value;
      continue;
    }
    if (prev && prev[k] != null && got === json(prev[k])) s[k] = prev[k]; // nothing new: the same objects stay
    served[k] = s[k];
  }
}
function forgetPending() {
  app.pending = {};
  for (const k of PENDING) delete served[k];
}
/* ---------- small questions ---------- */
export function myTurn() {
  return app.S && !app.S.ended && app.S.you === app.S.whose;
}
/** What a side is called in this kind of story. */
export function roleName(role) {
  return app.S && app.S.rpg ? (role === 'director' ? 'Overlord' : 'Hero') : role === 'director' ? 'Director' : 'Player';
}
/** The Player as a sentence names them: their name — or, until they have given one, "the Player" ("The Player" at
 * the start of a sentence: `start`). */
export function playerWord(start = false) {
  const n = (app.S && app.S.names && app.S.names.player) || roleName('player');
  return n === roleName('player') ? `${start ? 'The' : 'the'} ${n}` : n;
}
export function other() {
  return app.S.you === 'director' ? 'player' : 'director';
}
/** The scene on the stage: my own draft on my turn — and the copy on the workbench while it is open (story/bench.js). */
export function shown() {
  return myTurn() || app.bench ? app.draft : app.S.scene;
}
export function hero(scene) {
  return scene.entities.find((e) => e.id === scene.heroId);
}
export function mods() {
  return app.S.rules.modules;
}
/** The Director's tools are in their hands: on their turn — and on the workbench, at any time (story/bench.js). */
export function directing() {
  return (myTurn() && app.S.you === 'director' && !app.submitting) || !!app.bench;
}

export const stage = $('#stage');
export function heroTurn() {
  return myTurn() && app.S.you === 'player' && !app.submitting;
}
export function heroStart() {
  return hero(app.S.scene);
}

/* ---------- what kind of story this is ---------- */
/** Adventure: point and click, one walk and one action a turn. */
export const isAdventure = () => app.S.rules.type === 'adventure';
/** How the Player plays: 'free', 'limited' (the Director's options) or 'tell' (in words only). */
export const playerMode = () => app.S.rules.player;
/** One person takes both sides' turns on this screen (someone watching that story takes none). */
export const isHotseat = () => !!app.S.hotseat && app.S.you !== 'spectator';
/** Only watching: both sides are taken (by two people, one person playing both, or one and the computer). */
export const watching = () => !!app.S && app.S.you === 'spectator';
/** A campaign being prepared (also while it is tried out). */
export const isPrep = () => !!app.S.prep;
/** Preparing a campaign: trying the stage out as the Player right now. */
export const isTesting = () => !!app.S.testing;
/** The Director's mode: 'prep' (PREPARATION), 'test' (TEST CAMPAIGN) or 'direct' (DIRECTING a story with a Player). */
export const mode = () => (app.S && app.S.mode) || 'direct';
/** "Director’s turn" / "Player’s turn": for the side whose turn it is, unless another is given. */
export function turnLabel(role = app.S.whose) {
  return `${roleName(role)}’s turn`;
}
