/* What this browser knows right now. Every module reads and changes the same `app` object, so there is one place to look.
 * The small questions asked all over the code (is it my turn? who is the hero?) live here too. */
import { rid, $ } from './dom.js';

export const app = {
  fight: null, // a battle round being played right now: { frame, msg, mine } (see story/battle-ui.js)
  fightQueue: [], // rounds that came in while one was still playing
  token: localStorage.getItem('tf.token'), // who I am to the server; made once, kept in this browser
  code: null, // the story I am in
  S: null, // the last state the server sent: the committed scene, whose turn it is, rules, names...
  draft: null, // my own, uncommitted copy of the scene (only meaningful on my turn)
  selId: null, // Director: the selected character or thing
  selInv: null, // Director: the selected inventory item
  submitting: false, // my turn is on its way to the server
  autoTurn: -1, // the turn that was sent because the clock ran out
  localDeadline: 0, // when my clock runs out, on this computer's clock
  connected: false,
  es: null, // the event stream from the server
  lastMsg: 0, // when the stream last said anything
  uiKey: '', // what the tool column was last built for; '' forces a rebuild
  cut: null, // a cut scene playing on the main stage
  rec: false, // Director: dragging records a path
  drawOn: false, // Director: dragging draws
  pointMode: false, // Player: the next click on the stage is what the written action points at
  walkMode: false, // Player: the next click on the stage is where the hero walks
  walkAnim: 0, // Player: animation frame of a walk being shown
  poseOpen: false, // Player: the pose tool for a paper-doll hero is showing
  pending: {}, // my own writes to the story the server has not confirmed yet (see holdPending)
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
export const pen = { c: '#ffffff', w: 4 };

/* Optimistic writes. The Director changes the rules, the title screen, the map's scenes or the close-ups at once on
 * this screen and tells the server; a state that was already on its way still has the old ones. Until the server
 * has taken the change (or after a while, if it never does), the change made here wins over what arrives. */
const PENDING = ['rules', 'info', 'scenes', 'closeups'];
const HOLD_MS = 10000;
const served = {}; // what the server last sent for each of them
const json = (v) => JSON.stringify(v ?? null);
/** Keep `value` for `key` over what arrives, until the server sends something new for it. */
export function markPending(key, value) {
  app.pending[key] = { value, at: Date.now(), base: json(served[key]) };
}
export function dropPending(key) {
  delete app.pending[key];
}
/** Called with every new state before it is used: what was written here and not yet confirmed stays. */
export function holdPending(prev, s) {
  const now = Date.now();
  for (const k of PENDING) {
    if (prev && prev[k] !== served[k] && !app.pending[k]) markPending(k, prev[k]); // replaced on this screen, not by the server
    served[k] = s[k];
    const p = app.pending[k];
    if (!p) continue;
    const got = json(s[k]);
    if (got === json(p.value) || got !== p.base || now - p.at > HOLD_MS) delete app.pending[k];
    else s[k] = p.value;
  }
}
/** A new turn: what anyone had picked, opened or half-done on the screen is over. */
export function resetTurnUi() {
  Object.assign(app, { selId: null, selInv: null, walkMode: false, verb: '', actionsOpen: false, poseOpen: false, battleMenu: '', inspectVerb: '' });
  app.liveBusy = false;
  clearTimeout(app.liveTimer);
  cancelAnimationFrame(app.walkAnim);
  app.walkAnim = 0;
  clearTimeout(app.trapTimer);
  app.trapTimer = 0;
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
  });
  forgetPending();
}
export function forgetPending() {
  app.pending = {};
  for (const k of PENDING) delete served[k];
}

export function myTurn() {
  return app.S && !app.S.ended && app.S.you === app.S.whose;
}
/** What a side is called in this kind of story. */
export function roleName(role) {
  return app.S && app.S.rpg ? (role === 'director' ? 'Overlord' : 'Hero') : role === 'director' ? 'Director' : 'Player';
}
export function other() {
  return app.S.you === 'director' ? 'player' : 'director';
}
export function shown() {
  return myTurn() ? app.draft : app.S.scene;
}
export function hero(scene) {
  return scene.entities.find((e) => e.id === scene.heroId);
}
export function mods() {
  return app.S.rules.modules;
}
export function directing() {
  return myTurn() && app.S.you === 'director' && !app.submitting;
}

export const stage = $('#stage');
export function heroTurn() {
  return myTurn() && app.S.you === 'player' && !app.submitting;
}
export function heroStart() {
  return hero(app.S.scene);
}
