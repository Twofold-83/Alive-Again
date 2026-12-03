/*
 * Preparing a campaign, nothing waits for a Save. Every change of the stage is sent to the story a moment after it was
 * made (the action prepSave: the stage, the scene of the map it shows, the campaign's hero), and the campaign is copied
 * into the library on this device a moment after that (the mirror). The save-state chip in the banner says how it
 * stands: app.saveState = { now: 'saved' | 'saving' | 'error', why }.
 *
 *   soon()      a change was made: it is sent 700 ms after the changes stop, and at least every 3 s while they go on
 *   flush()     send what is not sent yet; resolves (true, or false when it could not be saved) once the story has it
 *   mirror()    the library gets the campaign as the story has it now (only when something changed since) — right after
 *               every save, so "✓ Saved" means both have it
 *   saveScene() "Save Scene to Campaign": both, at once, and a word that says so
 *
 * The library and the stories preparing its campaigns: the device remembers which version of the library's copy each
 * story last matched (kept.js syncedWith). When a story is opened, or is about to write its campaign into the library,
 * whichever of the two changed since they last matched is the newer one: a story that is behind (the campaign was
 * changed in another story, a game or a file) goes on with the library's; one that is ahead writes it; and when both
 * changed, the story's goes beside the library's as a copy ("Ghost ship 2") — no work is ever written over.
 * Two tabs of one story: every save of the stage is told to the other tabs (stageV), and an idle tab shows it.
 *
 * Requests that change the campaign go to the story one after the other, in the order they were made (inOrder): a map
 * change and a save of the stage can never overtake each other.
 *
 * The workbench (story/bench.js: another stage prepared while a story is played) saves itself the same way, as a copy
 * the story keeps aside (benchSave): nothing of it reaches the map or the library until the Director saves it.
 */
import { app, hero, markPending, settlePending } from '../core/state.js';
import { act, connect, TAB } from '../core/net.js';
import { clone, toast, h, rid } from '../core/dom.js';
import { askText } from '../core/ask.js';
import { kept, workingOn, workOn, hasPicture, syncedWith, syncWith, freeName, keepWith, campaignEntry, initKept } from '../core/kept.js';
import { campaignOf, heroFrom, heroLook, applyMapOp } from '../shared/campaign.js';
import { uid } from '../shared/clean.js';
import { keepCampaign, keepGame } from './library.js';
import { restartDraft, selectNone } from './draft.js';
import { loadCampaign, showSaveLoad } from './director.js';
import { redraw } from './redraw.js';
import { testPlay } from './turn.js';

const QUIET_MS = 700, // after the last change
  MOST_MS = 3000, // at the latest, while changes keep coming (a long drag)
  RETRY_MS = 1500,
  MIRROR_MS = 400, // a change of the campaign that came with a state (the map, the title...): the library follows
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
  lastSent = '', // what the story has: the last save it took (a press that changed nothing sends nothing)
  myV = '', // which save of the stage this tab's draft builds on (the story's stageV when they matched)
  flyingV = ''; // a save of this tab on its way
/** The saves of the stage this tab's draft is at or ahead of (draft.js keeps them with the draft: after a reload, the
 * draft is the newest stage only if the story still has one of them). */
export const stageVersions = () => [myV, flyingV].filter(Boolean);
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
  showInMap(); // what opens next (the Campaign Overview) shows the stage as it is now, not as it was a moment ago
  return inOrder(save);
}
/** The map on this screen shows the stage in its scene now, before the story has it (save() does it again). */
function showInMap() {
  if (onBench()) return;
  const scenes = clone(app.S.scenes || []);
  if (intoMap(scenes, saveBody().scene)) app.S.scenes = scenes;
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
    const v = rid(),
      base = myV;
    flyingV = v;
    const r = await act('prepSave', { ...body, v, base }, 3);
    fails = 0;
    if (myV === base) took(v, body, r); // (else a page being hidden sent a newer save on top of this one meanwhile: sendNow)
    if (!dirty) await mirror(); // the library gets it at once: "✓ Saved" means the story and the library both have it
    return true;
  } catch (e) {
    if (e.status === 409 && !bench) return movedMeanwhile(); // another window saved the stage first
    dirty = true; // what was not saved is sent again
    if (e.status >= 400 && e.status < 500) fails = 2; // refused: trying again will not help
    if (++fails >= 2) setState('error', e.message);
    else timer = setTimeout(flush, RETRY_MS);
    return false;
  } finally {
    flyingV = '';
    if (shown) settlePending('scenes', scenes);
  }
}
/** The story took save `v` of the stage (`body`, answered `r`): this tab goes on from it. */
function took(v, body, r) {
  lastSent = JSON.stringify(body);
  myV = v;
  if (!app.S || !app.S.camp) return;
  if (body.hero) app.S.camp.hero = { ...body.hero, sheet: body.sheet };
  Object.assign(app.S.camp, { rev: r.rev, at: r.at || app.S.camp.at });
  app.S.stageV = v;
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

/** Leaving the story or closing the page: what is not saved yet is sent now, while the page still can (this tab's
 * stage version stays the last one the story confirmed: draft.js keeps the draft for a reload that finds it missing).
 * A page that was only hidden (another tab, another app on a phone) and is still here when the story has taken it goes
 * on from that save — else its next save would build on an older stage, and be refused. */
export function sendNow() {
  clearTimeout(timer);
  timer = 0;
  if (!dirty || !autosaving()) return;
  dirty = false;
  const bench = onBench(),
    code = app.code,
    v = rid(),
    base = flyingV || myV,
    sent = saveBody();
  const body = JSON.stringify({ token: app.token, tab: TAB, type: bench ? 'benchSave' : 'prepSave', v, base, ...sent });
  fetch(`/api/rooms/${code}/act`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: body.length < KEEPALIVE_MAX, // beyond that the tab's own copy of the draft covers a reload
  })
    .then((r) => (r.ok && !bench ? r.json() : null))
    .then((r) => r && app.code === code && preparing() && took(v, sent, r))
    .catch(() => {});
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
  if (app.saveState.now !== 'error') setState('saving');
  mirrorTimer = setTimeout(mirror, MIRROR_MS);
}
/** Nothing is waiting to be saved: the chip says so (a story that refused a save keeps saying that). */
function allSaved() {
  if (!dirty && !timer && !mirrorTimer && (app.saveState.now !== 'error' || app.saveState.why === SHELF)) setState('saved');
}
let taking = false; // a campaign is being loaded into this story from here (nothing is written into the library meanwhile)
/**
 * The library on this device gets this story's campaign, as it is now (a campaign being prepared only, never during a
 * test). `force`: even when nothing changed since the last copy. o.over: written over the library's copy whatever
 * happened to it (Save as, replacing one); o.leaving: the story is being left — a copy the library changed elsewhere
 * is left alone (the story is brought together with it when it is opened again). True when the library has it.
 */
export async function mirror(force = false, o = {}) {
  clearTimeout(mirrorTimer);
  mirrorTimer = 0;
  const S = app.S;
  if (!S || S.mode !== 'prep' || S.you !== 'director' || !S.camp) return true;
  if (taking) return (mirrorSoon(), true);
  const key = campKey(S.camp);
  if (key === mirrored && !force) return (allSaved(), true); // (a new campaign nobody changed is not kept yet)
  const code = app.code,
    camp = campaignNow(),
    lib = kept.campaigns.get(camp.id),
    rec = syncedWith(code);
  if (lib && !o.over && !(rec && rec.id === lib.id && rec.ver === lib.ver)) {
    /* the library's copy was written elsewhere since this story last matched it */
    if (sameContent(camp, lib)) {
      syncWith(code, { id: lib.id, ver: lib.ver, rev: S.camp.rev });
      mirrored = key;
      return (allSaved(), true);
    }
    return o.leaving ? false : besideIt(lib);
  }
  const ver = rid(),
    ok = await keepCampaign(camp, 'id', ver);
  if (app.code !== code) return ok; // the story was left meanwhile
  if (ok) {
    mirrored = key;
    syncWith(code, { id: camp.id, ver, rev: S.camp.rev });
    allSaved();
  } else setState('error', SHELF);
  return ok;
}
const SHELF = 'Saved in the story; this device could not keep a copy';

/** The same campaign, apart from when and by whom it was written? (Compared field by field, in any order.) */
const NOT_CONTENT = new Set(['ver', 'rev', 'at', 'pics', 'twofoldCampaign', 'assets', 'mapRev', 'lib']);
export function sameContent(a, b) {
  const flat = (v) =>
    Array.isArray(v)
      ? `[${v.map(flat).join(',')}]`
      : v && typeof v === 'object'
        ? `{${Object.keys(v)
            .filter((k) => v[k] !== undefined)
            .sort()
            .map((k) => `${JSON.stringify(k)}:${flat(v[k])}`)
            .join(',')}}`
        : JSON.stringify(v);
  const top = (c) => Object.fromEntries(Object.entries(c).filter(([k]) => !NOT_CONTENT.has(k)));
  return flat(top(a)) === flat(top(b));
}
/** The library's copy was changed elsewhere and this story changed too: this story's campaign becomes a copy of its own,
 * kept beside the other one (both are whole; nothing is written over). */
async function besideIt(lib) {
  const code = app.code,
    was = app.S.camp.name,
    name = freeName('campaigns', was);
  try {
    const r = await act('campaignMeta', { id: uid(), name }, 3);
    if (app.code !== code) return false;
    app.S.camp = r.camp;
  } catch (e) {
    setState('error', e.message);
    return false;
  }
  redraw('chrome');
  toast(`“${lib.name}” in your library was changed elsewhere meanwhile — what you did in this story is kept beside it, as “${name}”`);
  return mirror(true);
}
/** The library's copy is newer (changed in another story, a game or a file since this story last had it): this story
 * goes on with it, on the scene it was on. */
async function takeLibrary(lib) {
  const code = app.code;
  taking = true;
  try {
    const ok = await loadCampaign(lib, { at: app.draft ? app.draft.sceneId : '', quiet: true, newer: true });
    if (!ok || app.code !== code) return;
    toast(`“${lib.name}” was changed elsewhere since you were last here — you see it as your library has it now`);
  } finally {
    taking = false;
  }
}
/** A campaign is being loaded into this story from this window (director.js loadCampaign: Load here, or the library's
 * newer copy): the story's state that comes back with its new stage is this window's own doing — not another window's
 * save of the stage — and loadedFrom takes its version. */
export async function ownStage(fn) {
  const was = taking;
  taking = true;
  try {
    return await fn();
  } finally {
    taking = was;
  }
}
/** A campaign was loaded into this story (director.js loadCampaign; the draft is its stage already): the story has
 * that stage, and a story preparing it matches the library's copy it came from. */
export function loadedFrom(entry, r) {
  if (r.stageV != null) myV = r.stageV;
  if (!app.S || app.S.mode !== 'prep' || !r.camp) return;
  if (app.draft) lastSent = JSON.stringify(saveBody());
  if (entry.id === r.camp.id && kept.campaigns.get(entry.id)) {
    syncWith(app.code, { id: entry.id, ver: entry.ver, rev: r.camp.rev });
    mirrored = campKey(r.camp);
  }
}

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
 * play never reaches it. A game whose campaign the library does not have yet asks once, for a name (`name`: it was
 * asked already, with the question that led here — false: the answer was "not in the library"). True when the library
 * has the change.
 */
export function toLibrary(change, name = '') {
  const S = app.S;
  if (!S || S.mode !== 'direct' || !S.camp || S.rpg || (S.you !== 'director' && !S.hotseat)) return Promise.resolve(true);
  const code = app.code,
    camp = { ...S.camp },
    game = () => campaignOf(S); // this game's campaign, for a library that has none yet
  const run = libChain.then(() => (app.code === code ? patchLibrary(camp, change, game, name) : true)); // one after the other: each sees the last
  libChain = run.catch(() => {});
  return run;
}
let libChain = Promise.resolve();
/** "Keep it in my library" (Save / Load → Campaigns): this game's campaign goes into the library now, under `name` —
 * also after "Not now" was the answer to the question. True when kept. */
export function keepInLibrary(name) {
  if (declined === app.code) declined = '';
  return toLibrary(() => {}, name);
}
/** The campaign of this game is not in the library, and its Director has not said no to keeping it there. */
export const libraryWants = () => !!app.S && !!app.S.camp && !kept.campaigns.get(app.S.camp.id) && declined !== app.code;
async function patchLibrary(camp, change, game, given) {
  let entry = kept.campaigns.get(camp.id);
  if (entry) entry = clone(entry);
  else {
    if (given === false) declined = app.code;
    if (declined === app.code) return false;
    const name =
      given ||
      (await askText(`“${camp.name}” is not in your library yet. Keep it there, with this change? Its name:`, {
        value: camp.name,
        maxlength: 40,
        yes: 'Keep it',
        no: 'Not now',
      }));
    if (!name || !name.trim()) {
      declined = app.code;
      return false;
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
 * The Director's browser does it (one person playing both sides: after every turn, either side's).
 */
export async function keepPlayed(prev, s) {
  const seat = s.you === 'director' || (s.hotseat && s.you === 'player');
  if (!prev || prev.turn === s.turn || s.mode !== 'direct' || s.rpg || s.ended || !seat || !keepsGames()) return;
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
    /* a story opened here: it and the library's copy of its campaign are brought together; an older story preparing a
       campaign goes on with the library's campaign this device was working on */
    seenCode = app.code;
    myV = S.stageV || '';
    if (!dirty && app.draft) lastSent = JSON.stringify(saveBody()); // the stage as the story has it
    linkOld();
    meet();
  } else {
    if (S.stageV != null && S.stageV !== myV && S.stageV !== flyingV) fromOtherTab(S, moved);
    if (campKey(S.camp) !== mirrored) mirrorSoon(); // the campaign changed (the map, the title, close-ups...)
  }
  if (newTurn && prev && prev.mode === 'test') setState('saved'); // back from a test: everything is as it was
}
/**
 * A story preparing a campaign is opened here: which of it and the library's copy changed since they last matched on
 * this device? The story (the page was closed before the library got its last change): the library gets it. The
 * library (another story, a game or a file changed the campaign): the story goes on with the library's. Both: the
 * story's is kept beside the library's, as a copy (mirror). Neither, or the two are the same: nothing to do.
 */
function meet() {
  const S = app.S,
    code = app.code;
  if (!S.camp) return wished();
  const lib = kept.campaigns.get(S.camp.id),
    rec = syncedWith(code),
    key = campKey(S.camp);
  if (!lib) {
    mirrored = S.camp.rev ? '' : key; // a new campaign waits for its first change; one the library lost is kept again
    if (!mirrored) mirrorSoon();
    return wished();
  }
  let libSame = !!rec && rec.id === lib.id && rec.ver === lib.ver,
    storySame = !!rec && rec.id === S.camp.id && rec.rev === S.camp.rev;
  if (!rec) {
    /* never matched on this device (a story from before this was kept): the one further on is the newer */
    libSame = (lib.rev || 0) < S.camp.rev;
    storySame = (lib.rev || 0) > S.camp.rev;
    if (libSame) syncWith(code, { id: lib.id, ver: lib.ver, rev: -1 });
  }
  if (libSame && storySame) mirrored = key;
  else if (libSame) {
    mirrored = ''; // only the story changed: the library gets it
    mirrorSoon();
  } else if (sameContent(campaignNow(), lib)) {
    syncWith(code, { id: lib.id, ver: lib.ver, rev: S.camp.rev });
    mirrored = key;
  } else if (storySame)
    return void takeLibrary(lib).then(wished); // only the library changed
  else {
    mirrored = ''; // both changed: mirror() keeps this story's beside the library's
    mirrorSoon();
  }
  wished();
}
/** What was asked for when this story was opened (shell/home.js): a test from the start. */
function wished() {
  const w = app.wish;
  app.wish = '';
  if (w === 'test' && app.S && app.S.mode === 'prep') testPlay(false, 'start');
}
/** Another window (or device) of this story saved the stage: this one shows it too — unless it has changes of its own
 * on the way (when the story then refuses them, movedMeanwhile shows the other window's stage, and says so). */
function fromOtherTab(S, lost = false) {
  if (!lost && (dirty || timer || flyingV || taking)) return;
  const sel = app.selId;
  myV = S.stageV;
  moved = false;
  restartDraft(S.scene, true);
  lastSent = JSON.stringify(saveBody());
  if (sel && !app.draft.entities.some((e) => e.id === sel)) selectNone();
  redraw('panel', 'prep');
  allSaved();
  toast(
    lost
      ? 'The stage was changed in another window meanwhile — it shows that now (your last change here was not kept)'
      : 'The stage was changed in another window — it shows that now',
  );
}
let moved = false; // the story refused a save: another window's newer stage is on its way here
/** The story refused this window's save of the stage: another window saved it first. That stage is shown here (now, or
 * as soon as the story's state with it arrives — asked for at once: a stream opened again is sent the story as it is). */
function movedMeanwhile() {
  clearTimeout(timer);
  timer = 0;
  since = 0;
  dirty = false;
  fails = 0;
  if (app.S && app.S.stageV && app.S.stageV !== myV) fromOtherTab(app.S, true);
  else {
    moved = true;
    connect();
  }
  return true;
}
/** Leaving the story: what is not saved yet goes now, and nothing of this story is waited for any more. */
export function leaveAutosave() {
  const behind = autosaving() && (dirty || !!mirrorTimer || campKey(app.S.camp) !== mirrored);
  sendNow();
  if (behind && preparing()) mirror(true, { leaving: true }); // (it takes what it needs of the story at once)
  clearTimeout(timer);
  clearTimeout(mirrorTimer);
  timer = mirrorTimer = 0;
  since = 0;
  dirty = false;
  fails = 0;
  taking = moved = false;
  mirrored = seenCode = lastSent = myV = flyingV = '';
}
/** A story prepared before campaigns had ids of their own: it goes on with the campaign this device kept for it. */
function linkOld() {
  const was = workingOn(app.code);
  if (!was || !app.S.camp || was.id === app.S.camp.id) return;
  workOn(app.code, ''); // once
  syncWith(app.code, { id: was.id, ver: was.ver, rev: -1 }); // (the story's is the newer)
  act('campaignMeta', { id: was.id, name: was.name }, 3).catch(() => {});
}

/* A page being closed may not finish writing the library (it is written a moment later, when the pictures are read):
   the campaign is put aside at once, and the next page of this browser to open finishes it (catchUp). */
const LATER = 'tf.libLater.';
function keepForLater() {
  const key = LATER + app.code;
  try {
    localStorage.setItem(key, JSON.stringify({ code: app.code, entry: campaignEntry(campaignNow(), app.S.assets || []) }));
    return key;
  } catch {
    return ''; // no room: the story is brought together with the library when it is opened again
  }
}
/** What a page being closed put aside goes into the library — unless the library's copy was changed elsewhere since
 * (then the story is brought together with it when it is opened again). */
export async function catchUp() {
  for (const key of Object.keys(localStorage).filter((k) => k.startsWith(LATER))) {
    let got = null;
    try {
      got = JSON.parse(localStorage.getItem(key));
    } catch {
      /* unreadable: dropped */
    }
    localStorage.removeItem(key);
    const e = got && got.entry;
    if (!e || !e.id) continue;
    const lib = kept.campaigns.get(e.id),
      rec = syncedWith(got.code);
    if (lib && !(rec && rec.id === lib.id && rec.ver === lib.ver)) continue;
    const ver = rid();
    if (await keepWith('campaigns', { ...e, ver }, [], 'id')) syncWith(got.code, { id: e.id, ver, rev: (e.rev || 0) + 1 }); // (the story took the last save)
  }
}
/** Back to this window after a while elsewhere: the campaign in the library may have changed meanwhile (in another story
 * or a game) — a preparation with nothing of its own on the way is brought together with it, as when it is opened. */
function cameBack() {
  if (preparing() && seenCode === app.code && !dirty && !timer && !flyingV && !mirrorTimer && !taking) meet();
}
/** Pages being hidden or closed send what is not saved; Ctrl+S is Save Scene to Campaign while preparing (and says where
 * saving is everywhere else in a story). */
export function initAutosave() {
  /* the page is going (closed, reloaded, another address typed): the story gets what it has not got yet, and the
     library is tried too (a page being closed may not finish it: then the story is brought together with it later) */
  const going = () => {
    const behind = preparing() && (dirty || !!mirrorTimer || campKey(app.S.camp) !== mirrored);
    sendNow();
    if (!behind) return;
    const later = keepForLater();
    mirror(true, { leaving: true }).then((ok) => ok && later && localStorage.removeItem(later));
  };
  initKept().then(catchUp); // what a page closed before it was done put aside
  addEventListener('pagehide', going);
  document.addEventListener('visibilitychange', () => (document.hidden ? going() : cameBack()));
  document.addEventListener('keydown', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.key.toLowerCase() !== 's' || ev.shiftKey || ev.altKey) return;
    if (!app.S || !app.code || document.querySelector('#game').hidden || app.S.rpg) return; // (the start screen, the dungeon)
    ev.preventDefault(); // in a story, never the browser's "Save page as…"
    if (onBench())
      flush().then((ok) => ok && toast('Saved on the workbench — the story gets it when you save it to the campaign (◀ Back to Directing)'));
    else if (preparing()) saveScene();
    else whereSaving();
  });
}
/** Ctrl+S where nothing waits to be saved: Directing, Save / Load opens (Save Scene to Campaign is its first button); a
 * test, the Player and someone watching are told why there is nothing to save. */
function whereSaving() {
  const S = app.S;
  if (S.you === 'spectator') toast('You are watching: there is nothing to save here');
  else if (S.testing) toast('A test changes nothing — End test, and you are back to preparing, where everything is saved by itself');
  else if (S.mode === 'direct' && (S.you === 'director' || S.hotseat)) {
    if (!document.querySelector('#slClose')) showSaveLoad('stage'); // (open already: that is where saving is)
  } else toast('Nothing to save: the story is kept as it is played');
}
