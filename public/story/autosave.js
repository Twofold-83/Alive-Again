/*
 * Preparing a campaign, nothing waits for a Save. Every change of the stage is sent to the story a moment after it was
 * made (the action prepSave: the stage, the scene of the map it shows, the campaign's hero), and the campaign is copied
 * into the library on this device a moment after that (the mirror). The save-state chip in the banner says how it
 * stands: app.saveState = { now: 'saved' | 'saving' | 'error', why }.
 *
 *   soon()      a change was made: it is sent 700 ms after the changes stop, and at least every 3 s while they go on
 *   flush()     send what is not sent yet; resolves (true, or false when it could not be saved) once the story has it
 *   mirror()    the library gets the campaign as the story has it now (only when something changed since)
 *   saveScene() "Save Scene to Campaign": both, at once, and a word that says so
 *
 * Requests that change the campaign go to the story one after the other, in the order they were made (inOrder): a map
 * change and a save of the stage can never overtake each other.
 *
 * The workbench (story/bench.js: another stage prepared while a story is played) saves itself the same way, as a copy
 * the story keeps aside (benchSave): nothing of it reaches the map or the library until the Director saves it.
 */
import { app, hero, markPending, settlePending } from '../core/state.js';
import { act } from '../core/net.js';
import { clone, toast, h } from '../core/dom.js';
import { kept, workingOn, workOn, hasPicture } from '../core/kept.js';
import { campaignOf, heroFrom, heroLook, applyMapOp } from '../shared/campaign.js';
import { keepCampaign, keepGame } from './library.js';
import { redraw } from './redraw.js';

const QUIET_MS = 700, // after the last change
  MOST_MS = 3000, // at the latest, while changes keep coming (a long drag)
  RETRY_MS = 1500,
  MIRROR_MS = 2000,
  KEEPALIVE_MAX = 60000; // a page being closed can still send this much

/** Saving by itself: a campaign being prepared, by whoever prepares it (not while it is tested, not someone watching) —
 * or a copy on the workbench. */
const preparing = () => !!app.S && app.S.mode === 'prep' && app.S.you === 'director' && !!app.draft && !app.S.ended;
const onBench = () => !!app.S && !!app.bench && !!app.draft && !app.S.ended;
const autosaving = () => preparing() || onBench();

let chain = Promise.resolve();
/** Run `fn` after every request already queued has been answered; resolves (or fails) as `fn` does. */
export function inOrder(fn) {
  const p = chain.then(fn);
  chain = p.catch(() => {});
  return p;
}
/** Resolves when every request queued so far has been answered. */
export const settled = () => chain;

function setState(now, why = '') {
  const was = app.saveState;
  if (was.now === now && was.why === why) return;
  app.saveState = { now, why };
  redraw('chrome');
  const other = document.querySelector('#overview #saveState'); // the Campaign Overview shows it too
  if (other) other.replaceWith(saveChip());
}

/** The stage as the story keeps it while preparing: the scene, with its prepared steps. */
function stageNow() {
  const sc = clone(app.draft);
  delete sc.rollWant;
  delete sc.said;
  delete sc.heroTrack;
  return sc;
}
/** What is sent: the stage, and the campaign's hero (how they look and their starting sheet). On the workbench: the copy. */
function saveBody() {
  const scene = stageNow(),
    me = hero(scene);
  if (onBench()) return { sceneId: app.bench.sceneId, scene };
  return { sceneId: scene.sceneId, scene, ...(me ? { hero: heroLook(me), sheet: clone(scene.sheet) } : {}) };
}
/** The map on this screen shows the stage in its scene at once (the server does the same with it). */
function intoMap(scenes, scene) {
  if (!scenes.some((d) => d.id === scene.sceneId)) return false;
  applyMapOp(scenes, { op: 'stageInto', id: scene.sceneId, scene }, {});
  return true;
}

/* ---------- saving the stage ---------- */
let timer = 0,
  since = 0,
  dirty = false,
  fails = 0,
  lastSent = ''; // what the story has: the last save it took (a press that changed nothing sends nothing)
/** A change was made while preparing: it is saved a moment from now. */
export function soon() {
  if (!autosaving()) return;
  if (!timer && app.saveState.now === 'saved' && JSON.stringify(saveBody()) === lastSent) return; // nothing new (a menu was opened)
  dirty = true;
  if (app.saveState.now !== 'error') setState('saving');
  clearTimeout(timer);
  since ||= Date.now();
  timer = setTimeout(flush, Math.max(0, Math.min(QUIET_MS, since + MOST_MS - Date.now())));
}
/** Send what is not saved yet. Resolves when the story has it: true, or false when it could not be saved. */
export function flush() {
  clearTimeout(timer);
  timer = 0;
  since = 0;
  if (!dirty || !autosaving()) return inOrder(() => app.saveState.now !== 'error');
  dirty = false;
  return inOrder(save);
}
async function save() {
  if (!autosaving()) return true;
  const body = saveBody(),
    json = JSON.stringify(body);
  if (json === lastSent && app.saveState.now !== 'error') {
    if (!dirty) setState('saved');
    return true;
  }
  const bench = onBench(),
    scenes = clone(app.S.scenes || []),
    shown = !bench && intoMap(scenes, body.scene);
  if (shown) {
    app.S.scenes = scenes;
    markPending('scenes', scenes); // a state already on its way must not take it back
  }
  setState('saving');
  try {
    if (bench) {
      await act('benchSave', body, 3); // the copy on the workbench: kept aside by the story, nothing else changes
      fails = 0;
      lastSent = json;
      if (!dirty) setState('saved');
      return true;
    }
    const r = await act('prepSave', body, 3);
    fails = 0;
    lastSent = json;
    if (app.S && app.S.camp) {
      if (body.hero) app.S.camp.hero = { ...body.hero, sheet: body.sheet };
      Object.assign(app.S.camp, { rev: r.rev, at: r.at || app.S.camp.at });
    }
    if (!dirty) setState('saved');
    mirrorSoon();
    return true;
  } catch (e) {
    dirty = true; // what was not saved is sent again
    if (e.status >= 400 && e.status < 500) fails = 2; // refused: trying again will not help
    if (++fails >= 2) setState('error', e.message);
    else timer = setTimeout(flush, RETRY_MS);
    return false;
  } finally {
    if (shown) settlePending('scenes', scenes);
  }
}
/** The workbench was opened: the story has the copy as it is now (nothing to save until it changes). */
export function benchSaved() {
  forgetSave();
  lastSent = JSON.stringify(saveBody());
}
/** The workbench is put away: nothing more of its copy is saved by itself (what closes it is its last word). */
export function forgetSave() {
  clearTimeout(timer);
  timer = 0;
  since = 0;
  dirty = false;
  fails = 0;
  lastSent = '';
  setState('saved');
}
/** "Try again" on the chip. */
export function retry() {
  fails = 0;
  dirty = dirty || autosaving();
  setState('saving');
  return flush().then((ok) => ok && mirror());
}

/** Leaving the story or closing the page: what is not saved yet is sent now, while the page still can. */
export function sendNow() {
  clearTimeout(timer);
  timer = 0;
  if (!dirty || !autosaving()) return;
  dirty = false;
  const body = JSON.stringify({ token: app.token, type: onBench() ? 'benchSave' : 'prepSave', ...saveBody() });
  fetch(`/api/rooms/${app.code}/act`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: body.length < KEEPALIVE_MAX, // beyond that the tab's own copy of the draft covers a reload
  }).catch(() => {});
}

/* ---------- the copy in the library ---------- */
let mirrorTimer = 0,
  mirrored = ''; // the campaign (id and revision) the library has from here
const campKey = (camp) => (camp ? `${camp.id}:${camp.rev}` : '');
/** The campaign of this story with the stage as it is now on this screen (a campaign being prepared: the hero on the
 * stage is the campaign's). */
export function campaignNow() {
  const S = app.S,
    scenes = clone(S.scenes || []);
  let camp = S.camp;
  if (S.mode === 'prep' && app.draft) {
    intoMap(scenes, stageNow());
    if (hero(app.draft)) camp = { ...camp, hero: heroFrom(app.draft) };
  }
  return campaignOf({ ...S, scenes, camp });
}
function mirrorSoon() {
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(mirror, MIRROR_MS);
}
/** The library on this device gets this story's campaign, as it is now (a campaign being prepared only, never during a
 * test). `force`: even when nothing changed since the last copy. True when the library has it. */
export async function mirror(force = false) {
  clearTimeout(mirrorTimer);
  mirrorTimer = 0;
  if (!app.S || app.S.mode !== 'prep' || app.S.you !== 'director' || !app.S.camp) return true;
  const key = campKey(app.S.camp);
  if (key === mirrored && !force) return true; // (a new campaign nobody changed is not kept yet)
  const code = app.code,
    ok = await keepCampaign(campaignNow(), 'id');
  if (app.code !== code) return ok; // the story was left meanwhile
  if (ok) {
    mirrored = key;
    if (app.saveState.why === SHELF) setState('saved');
  } else setState('error', SHELF);
  return ok;
}
const SHELF = 'Saved in the story; this device could not keep a copy';

/** Whether every change has reached the story (and the library): ✓ Saved, Saving…, or ! Not saved with Try again. */
export function saveChip() {
  const st = app.saveState;
  if (st.now === 'error')
    return h(
      'span',
      { id: 'saveState', class: 'savechip bad', role: 'status', title: st.why },
      `! Not saved — ${st.why}`,
      h('button', { id: 'saveRetry', onclick: () => retry() }, 'Try again'),
    );
  return h(
    'span',
    { id: 'saveState', class: 'savechip' + (st.now === 'saving' ? ' busy' : ''), role: 'status' },
    st.now === 'saving' ? 'Saving…' : '✓ Saved',
  );
}

/* ---------- directing: what is about the campaign goes into the library's copy too ---------- */
let declined = ''; // the story whose Director chose not to keep its campaign in the library
/**
 * While a story is being played, a change made to the campaign itself — in the Campaign Overview, Save Scene to
 * Campaign, the cast set-ups of the campaign, a close-up's "Save to campaign" — is made to the campaign in the library
 * too: `change(entry)` makes it to the library's copy (it may throw: the copy is then left as it is). What happens in
 * play never reaches it. A game whose campaign the library does not have yet asks once, for a name. True when kept.
 */
export function toLibrary(change) {
  const S = app.S;
  if (!S || S.mode !== 'direct' || !S.camp || S.rpg || (S.you !== 'director' && !S.hotseat)) return Promise.resolve(true);
  const code = app.code,
    camp = { ...S.camp },
    game = () => campaignOf(S); // this game's campaign, for a library that has none yet
  const run = libChain.then(() => (app.code === code ? patchLibrary(camp, change, game) : true)); // one after the other: each sees the last
  libChain = run.catch(() => {});
  return run;
}
let libChain = Promise.resolve();
async function patchLibrary(camp, change, game) {
  let entry = kept.campaigns.get(camp.id);
  if (entry) entry = clone(entry);
  else {
    if (declined === app.code) return true;
    const name = prompt(`“${camp.name}” is not in your library yet. Keep it there, with this change? Its name:`, camp.name);
    if (!name || !name.trim()) {
      declined = app.code;
      return true;
    }
    entry = game(); // (the change is in it already)
    entry.name = name.trim().slice(0, 40);
    change = null;
  }
  try {
    if (change) change(entry);
  } catch {
    toast('The campaign in your library has no place for that change: it stays in this game');
    return false;
  }
  entry.at = Date.now();
  return keepCampaign({ ...entry, twofoldCampaign: 2 }, 'id');
}

/* ---------- games being played: kept on this device after every turn ---------- */
const KEEP_KEY = 'tf.keepGames',
  KEEP_MAX = 10; // games kept by themselves: the latest ten
/** "Keep this game on this device after every turn" (Save / Load → Games): on, unless switched off on this device. */
export const keepsGames = () => localStorage.getItem(KEEP_KEY) !== '0';
export const setKeepsGames = (on) => localStorage.setItem(KEEP_KEY, on ? '1' : '0');
/**
 * A turn of a game being played has ended: the game as it stands goes into the library in place of the copy kept after
 * the turn before — continued from the start screen, or Save / Load, if the story is gone. Its pictures are sent once.
 * The Director's browser does it (one person playing both sides: when the turn comes to the Director).
 */
export async function keepPlayed(prev, s) {
  if (!prev || prev.turn === s.turn || s.mode !== 'direct' || s.rpg || s.ended || s.you !== 'director' || !keepsGames()) return;
  const code = app.code,
    title = (s.info && s.info.title) || (s.camp && s.camp.name) || 'A story';
  try {
    const { save } = await act('saveGame', { name: title, have: (s.assets || []).map((a) => a.id).filter(hasPicture) }, 2);
    if (app.code !== code) return;
    await keepGame(save, { id: 'autosave:' + code, name: `“${title}” (${code})`, auto: code });
    const auto = kept.games
      .all()
      .filter((g) => g.auto)
      .sort((a, b) => b.at - a.at);
    for (const g of auto.slice(KEEP_MAX)) await kept.games.remove(g.id);
  } catch {
    /* kept after the next turn */
  }
}

/* ---------- Save Scene to Campaign ---------- */
/** Everything is saved now — the stage into its scene, the campaign into the library — and the Director is told so. */
export async function saveScene() {
  if (!preparing()) return false;
  dirty = true;
  const ok = (await flush()) && (await mirror(true));
  if (!ok || !app.S) return false;
  const sc = app.draft,
    doc = (app.S.scenes || []).find((d) => d.id === sc.sceneId),
    things = sc.entities.filter((e) => e.id !== sc.heroId).length,
    ways = sc.exits.length;
  toast(
    `“${doc ? doc.name : 'The stage'}” is saved in “${app.S.camp.name}” — ${things} thing${things === 1 ? '' : 's'}, ${ways} way${ways === 1 ? '' : 's'} out`,
  );
  return true;
}

/* ---------- with every state from the story ---------- */
let seenCode = '';
/** A new state arrived (turn.js onState). `newTurn`: the draft was made again from it. */
export function afterState(prev, newTurn) {
  const S = app.S;
  if (!S || S.mode !== 'prep' || S.you !== 'director') return;
  if (seenCode !== app.code) {
    /* a story opened here: what the library has of it is what was there; an older story preparing a campaign goes
       on with the library's campaign this device was working on */
    seenCode = app.code;
    const lib = S.camp && kept.campaigns.get(S.camp.id);
    mirrored = (lib ? lib.rev === S.camp.rev : !S.camp || !S.camp.rev) ? campKey(S.camp) : ''; // a new campaign waits for its first change
    if (!mirrored) mirrorSoon(); // the library is behind (the page was closed before it got the last change)
    if (!dirty && app.draft) lastSent = JSON.stringify(saveBody()); // the stage as the story has it
    linkOld();
  } else if (campKey(S.camp) !== mirrored) mirrorSoon(); // the campaign changed (the map, the title, close-ups...)
  if (newTurn && prev && prev.mode === 'test') setState('saved'); // back from a test: everything is as it was
}
/** Leaving the story: what is not saved yet goes now, and nothing of this story is waited for any more. */
export function leaveAutosave() {
  const behind = autosaving() && (dirty || !!mirrorTimer || campKey(app.S.camp) !== mirrored);
  sendNow();
  if (behind) mirror(true); // (it takes what it needs of the story at once)
  clearTimeout(timer);
  clearTimeout(mirrorTimer);
  timer = mirrorTimer = 0;
  since = 0;
  dirty = false;
  fails = 0;
  mirrored = seenCode = lastSent = '';
}
/** A story prepared before campaigns had ids of their own: it goes on with the campaign this device kept for it. */
function linkOld() {
  const was = workingOn(app.code);
  if (!was || !app.S.camp || was.id === app.S.camp.id) return;
  workOn(app.code, ''); // once
  act('campaignMeta', { id: was.id, name: was.name }, 3).catch(() => {});
}

/** Pages being hidden or closed send what is not saved; Ctrl+S is Save Scene to Campaign while preparing. */
export function initAutosave() {
  addEventListener('pagehide', sendNow);
  document.addEventListener('visibilitychange', () => document.hidden && sendNow());
  document.addEventListener('keydown', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.key.toLowerCase() !== 's' || ev.shiftKey || ev.altKey || !autosaving()) return;
    ev.preventDefault();
    if (onBench())
      flush().then((ok) => ok && toast('Saved on the workbench — the story gets it when you save it to the campaign (◀ Back to Directing)'));
    else saveScene();
  });
}
