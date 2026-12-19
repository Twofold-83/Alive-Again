/* What the Director's menu can do to the turn: the bridge between the question tree (guided.js, screens/)
 * and the draft. Also going to scenes from the map, opening Build scene, and making custom art. */
import { bagOf } from './inventory.js';
import { isDoll } from '../core/dolls.js';
import { openDollMaker } from '../build/dollmaker.js';
import { loadImage } from '../build/overlay.js';
import { normScene, newEntity, freeSpot, besideSpot, endStep, withNewIds, HERO_ASSET, MAX_ENTITIES } from '../shared/scene-model.js';
import { assetName } from '../core/catalog.js';
import { rid, toast, $, clone, clamp, h, download } from '../core/dom.js';
import { dropTrack, trackEnd, autoTrack } from './tracks.js';
import { audio } from '../core/audio.js';
import { pen, mods, hero, directing, app, isPrep, isTesting, markPending, settlePending, playerWord } from '../core/state.js';
import { act, send } from '../core/net.js';
import { ask, askFields } from '../core/ask.js';
import { kept, getPictures, enterRoom } from '../core/kept.js';
import {
  heroFrom,
  heroLook,
  applyHero,
  applyMapOp,
  connected,
  arrival,
  varValue,
  setVar,
  nearestStandable,
  travellers,
  putPlace,
  sceneForStage,
  freshScenes,
  picsOf,
} from '../shared/campaign.js';
import { MAX_SCENES, MAX_ASSET_BYTES } from '../shared/limits.js';
import { uid } from '../shared/clean.js';
import { keepCampaign, keepGame, filePictures } from './library.js';
import { saveCloseups } from './closeup-ui.js';
import { newCloseup } from './screens/closeup.js';
import { canUndo, undo, changed, changedQuiet, rebuild, saveDraft, restartDraft, carryIntoUndo } from './draft.js';
import { stepEmpty, nextStep, resetStep, clearSteps, gotoStep } from './steps.js';
import { previewCut, testPlay } from './turn.js';
import {
  inOrder,
  settled,
  flush as flushSave,
  mirror,
  saveScene,
  saveChip,
  campaignNow,
  toLibrary,
  libraryWants,
  keepInLibrary,
  loadedFrom,
  ownStage,
} from './autosave.js';
import { shareLink } from '../shell/invite.js';
import { setRules, typeCard } from './rules-ui.js';
import { redraw, invalidate, render } from './redraw.js';
import { openStory } from './viewer.js';
import { leave, startCampaign, continueSave } from '../shell/home.js';

import { openOverview, closeOverview } from '../build/overview.js';
import { openSaveLoad, closeSaveLoad } from '../build/saveload.js';
import { scenarioDocs } from '../build/map.js';
import { putKept } from './prep.js';
import { resetGuided, guidedStart, guidedPick, guidedOpen, G } from './guided.js';
import { prepareStage, leaveBench, benchIntoCampaign, benchWhyNot, benchOffered, benchName, useLater } from './bench.js';
import { showEnding } from './ending.js';

const IDEAS = [
  'A stranger arrives who knows the hero’s name.',
  'Something on stage is not what it seems.',
  'The lights go out. When they return, one thing is missing.',
  'A character reveals they have been lying.',
  'A letter arrives. It is addressed to the hero.',
  'The weather turns, and with it the mood.',
  'An old friend appears — changed.',
  'A door that was locked is now open.',
  'Someone offers a deal that is too good.',
  'The ground shakes. Time is running out.',
  'A small animal leads the way somewhere unexpected.',
  'The hero finds an object from their own past.',
  'Two characters want opposite things from the hero.',
  'It was all a stage set. What is behind it?',
  'A countdown begins. Nobody says what happens at zero.',
];
/** Something goes into the Player's inventory: { asset, name, weapon }. Returns the new item; nothing (and a word why) when there is no room. */
function giveItem(x) {
  if (app.draft.sheet.inv.length >= bagOf().max) return void toast('The inventory is full');
  const it = { id: rid(), asset: x.asset, name: x.name || assetName(x.asset), weapon: x.weapon || null, eq: '' };
  app.draft.sheet.inv.push(it);
  return it;
}
/** A thing on the stage goes into the Player's inventory, and off the stage. */
function giveToPlayer(e) {
  if (!giveItem(e)) return false;
  removeEntity(e);
  return true;
}
/* The title screen is sent a moment after the typing stops; until the server has it, this is what it says. */
let infoWait = 0,
  infoNow = null;
function setInfo(info, later) {
  infoNow = info;
  app.S.info = info;
  clearTimeout(infoWait);
  const go = () =>
    send('settings', { info }).finally(() => {
      if (infoNow === info) infoNow = null;
    });
  infoWait = later ? setTimeout(() => ((infoWait = 0), go()), 500) : 0;
  if (!later) return go();
}
/** The title screen still waiting for the typing to stop goes now (the turn is about to be handed over). */
export const flushInfo = () => (infoWait ? setInfo(infoNow) : null);
export function removeEntity(e) {
  app.draft.entities = app.draft.entities.filter((x) => x !== e);
  dropTrack(e.id);
  if (app.draft.heroId === e.id) app.draft.heroId = null;
  if (app.draft.target === e.id) app.draft.target = null;
  if (app.selId === e.id) app.selId = null;
}
export const guidedCtx = {
  get draft() {
    return app.draft;
  },
  get S() {
    return app.S;
  },
  get code() {
    return app.code;
  },
  pen,
  map: () => showMap(),
  /** A room kept on this device comes on the stage, its own drawings brought into this story first (as Save / Load does). */
  putRoom: async (r) => {
    await bringPictures(r.pics || []).catch((e) => toast(e.message));
    return putOnStage(r.scene);
  },
  /** Save / Load, on a tab: 'stage', 'rooms', 'cast', 'places', 'campaigns', 'games', 'files'. */
  saveLoad: (tab) => showSaveLoad(tab),
  /** The Campaign Overview, on a tab: 'map', 'title', 'hero', 'settings', 'ways', 'closeups'. */
  overview: (tab) => showOverview(tab),
  closeups: () => (app.S.closeups ||= []),
  saveCloseups: () => saveCloseups(),
  /** While playing: a close-up goes into the campaign in the library. */
  closeupToCampaign: (cu) => closeupToCampaign(cu),
  label: (asset) => assetName(asset),
  saveGame,
  get campaign() {
    return campaign; // preparing a campaign: save, save as, load
  },
  testPlay,
  /** Go to a scene of the map: while preparing it opens as it was saved; otherwise the story moves there. */
  useScene: (doc) => goTo(doc),
  /** The story travels to a scene through an exit (`via`, an exit of the stage). */
  travelTo: (id, via) => travelTo(id, via),
  /** One change of the map (shared/campaign.js applyMapOp): false, with a word why, when it cannot be made. */
  mapOp: (op, o) => mapOp(op, o),
  /** Another stage on the workbench (story/bench.js): what is open there ({ sceneId } or null), its name, picking one,
   * and the way back to the live stage. */
  bench: () => app.bench,
  benchName: () => benchName(),
  pickStage: () => pickStage(),
  leaveBench: () => leaveBench('back'),
  /** A copy kept for later: into the campaign ('save'), or forgotten ('discard'). */
  useLater: (id, how) => useLater(id, how),
  /** The ending screen of one of the campaign's endings, for the Director only. */
  previewEnding: (e) => showEnding(e, { preview: true }),
  rid,
  select(id) {
    app.selId = id || null;
  },
  nextStep,
  resetStep,
  clearSteps,
  gotoStep,
  stepEmpty,
  canUndo,
  undo,
  cutting: () => !!app.cut,
  preview: () => previewCut(),
  mods: () => mods(),
  trackEnd: (id) => trackEnd(id),
  dropTrack: (id) => dropTrack(id),
  toast,
  act,
  /** an action whose refusal the toast tells */
  send,
  audio,
  rebuild: () => rebuild(),
  /** Only the panel is drawn again: what it shows changed, not the turn. */
  redraw: () => redraw('panel'),
  changed: () => changed(),
  changedQuiet: () => changedQuiet(),
  addEntity: (a) => addEntity(a),
  copy: (e) => copyEntity(e),
  removeEntity: (e) => removeEntity(e),
  giveItem: (x) => giveItem(x),
  giveToPlayer: (e) => giveToPlayer(e),
  autoTrack: (e, st) => autoTrack(e, st),
  maker: (k, f) => maker(k, f),
  randomScene: () => randomScene(),
  typeCard: () => typeCard(),
  setRules: (r) => setRules(r),
  /** The title screen: sent now, or (later) when the typing has stopped for a moment. */
  setInfo: (info, later) => setInfo(info, later),
  /** The title screen as it stands, with what was typed and not yet sent. */
  info: () => infoNow || app.S.info,
  shareLink: () => shareLink(),
  openStory: () => openStory(),
  /** Back to the start screen — asked first when the last changes could not be saved. */
  leave: async () => {
    const st = app.saveState;
    if (st.now === 'error' && !(await ask(`Some changes are not saved in the story (${st.why}). Leave anyway?`, { yes: 'Leave', danger: true })))
      return;
    leave();
  },
  idea: () => toast('' + IDEAS[Math.floor(Math.random() * IDEAS.length)]),
  dollMaker: (e) => showDollMaker(e),
};
/* ---------- the map: scenes kept for this story ---------- */
/** The campaign's hero: while preparing, the hero on the stage (every change of them is the campaign's). */
function campHero() {
  const me = preparing() && app.draft && hero(app.draft);
  return me ? heroFrom(app.draft) : app.S.camp ? app.S.camp.hero : { asset: HERO_ASSET };
}
/** The hero of a new scene of the map: the campaign's, at the front of the stage. */
function blankHero() {
  const h = campHero();
  return newEntity(h.asset || HERO_ASSET, { ...heroLook({ ...h, asset: h.asset || HERO_ASSET }), id: 'hero', y: 0.8 });
}
/** Preparing a campaign (not trying it out): a scene opens as it was saved, it is not travelled to. */
const preparing = () => isPrep() && !isTesting();

/** Every change of the map (and every save of the stage) sent so far has been answered. */
export const mapSent = () => settled();
/**
 * One change of the map (shared/campaign.js applyMapOp): made at once on this screen — the story's map, and the stage
 * being made when the change reaches the ways of its scene — and sent to the story, one change after the other. False,
 * with a word why, when it cannot be made.
 * What it does to the ways of the stage is a step of Undo when it was made on the stage itself (`o.step`: an exit's
 * screen): Undo takes it back, the other end too (waysAfterUndo). Made elsewhere (the map, the Ways tab), it reaches
 * every stage Undo remembers, so Undo neither takes it back nor brings back half a way. (`o.undone`: Undo's own.)
 */
function mapOp(op, o = {}) {
  const was = app.S.scenes || [],
    scenes = clone(was),
    d = directing() && app.draft ? app.draft : null,
    aside = app.bench && app.bench.live ? app.bench.live.draft : null, // the Director's turn, put aside while the workbench is open
    stages = [o.keepStage ? null : d, aside].filter(Boolean),
    before = stages.map((st) => clone(st.exits));
  try {
    applyMapOp(scenes, op, { camp: app.S.camp, stages });
  } catch (e) {
    toast(e.message);
    return false;
  }
  app.S.scenes = scenes;
  markPending('scenes', scenes); // shown at once; a state already on its way must not take it back
  intoUndo(was, scenes, stages, before, o);
  if (d && stages[0] === d && JSON.stringify(d.exits) !== JSON.stringify(before[0])) {
    if (o.step) changed();
    else {
      saveDraft();
      render(); // the stage shows the ways its scene has now
    }
  }
  inOrder(() => act('mapOp', { op }, 3))
    .catch((e) => toast(e.message))
    .finally(() => settlePending('scenes', scenes));
  /* while playing, a change of the map is a change of the campaign — in the library too — unless it is play itself (a
     place kept as the story left it). o.kept: when the library has it (o.libName: its name there, if it is new to it) */
  if (!o.play && app.S.mode === 'direct') o.kept = toLibrary((e) => applyMapOp(e.scenes, op, { camp: e, at: Date.now() }), o.libName);
  return true;
}

/**
 * What a change of the map did to the ways of the scenes reaches every stage Undo remembers — of any scene, for the stage
 * may have travelled in the step being made — unless it is a step of the stage's own or Undo's own: so Undo neither takes
 * it back nor brings back half a way. The Director's turn put aside while the workbench is open takes every change (the
 * workbench's own steps and Undos are made elsewhere, for it). The ways of a scene on a stage are as that stage has them
 * (its own signs), those of the other scenes as the map has them (`was` -> `now`; `before`: the ways of the `stages`).
 */
function intoUndo(was, now, stages, before, o) {
  const elsewhere = !o.step && !o.undone;
  if (!elsewhere && !(app.bench && app.bench.live)) return;
  const onStage = new Set();
  stages.forEach((st, i) => {
    onStage.add(st.sceneId);
    if (JSON.stringify(st.exits) !== JSON.stringify(before[i])) carryWays(st.sceneId, before[i], st.exits, !elsewhere);
  });
  for (const doc of now) {
    const old = !onStage.has(doc.id) && was.find((x) => x.id === doc.id),
      a = old && (old.scene.exits || []),
      b = doc.scene.exits || [];
    if (a && JSON.stringify(a) !== JSON.stringify(b)) carryWays(doc.id, a, b, !elsewhere);
  }
}
/** A change of the map changed the ways out of a scene (`was` -> `now`): every stage Undo remembers of that scene gets the
 * same change — ends gone, ends made, what changed of an end (`asideOnly`: see carryIntoUndo). */
function carryWays(sceneId, was, now, asideOnly = false) {
  const before = new Map(was.map((x) => [x.id, x])),
    after = new Map(now.map((x) => [x.id, x])),
    fields = new Map();
  for (const [id, x] of after) {
    const y = before.get(id),
      f = {};
    if (y) for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) f[k] = clone(x[k]);
    if (y && Object.keys(f).length) fields.set(id, f);
  }
  carryIntoUndo(
    sceneId,
    (exits) => [
      ...exits.filter((x) => after.has(x.id) || !before.has(x.id)).map((x) => (fields.has(x.id) ? { ...x, ...fields.get(x.id) } : x)),
      ...now.filter((x) => !before.has(x.id) && !exits.some((y) => y.id === x.id)).map((x) => clone(x)),
    ],
    asideOnly,
  );
}
/**
 * Undo took the stage back: a way out it took away (or brought back) goes (or comes back) on the map too, with its
 * other end — a way never has only one end. A way back to a scene that is gone does not come back.
 */
export function waysAfterUndo(d) {
  const doc = directing() && d.sceneId && (app.S.scenes || []).find((x) => x.id === d.sceneId);
  if (!doc) return;
  const onMap = new Map((doc.scene.exits || []).filter(connected).map((x) => [x.id, x])),
    onStage = d.exits.filter(connected);
  for (const x of onMap.values())
    if (!onStage.some((y) => y.id === x.id && y.to === x.to)) mapOp({ op: 'unlink', id: doc.id, exitId: x.id }, { undone: true, keepStage: true });
  for (const x of onStage) {
    const had = onMap.get(x.id);
    if (had && had.to === x.to) continue;
    if (
      !(app.S.scenes || []).some((s) => s.id === x.to) ||
      !mapOp({ op: 'link', from: doc.id, exit: { ...x }, to: x.to, back: 'both', far: rid() }, { undone: true })
    )
      d.exits = d.exits.filter((y) => y !== x); // (it cannot come back whole)
  }
}

/** Go to a scene of the map: while preparing it opens exactly as it was saved (openScene); otherwise the story moves
 * there, as part of the step being made (useScene, a transition). */
function goTo(doc) {
  if (app.bench) return void prepareStage(doc.id); // on the workbench: that scene goes on it instead
  if (preparing()) {
    openScene(doc);
    return;
  }
  useScene(doc, { travel: true }); // the same "Travelling to" moment as through a door
}
/**
 * Preparing a campaign: open a scene of the map exactly as it was saved — the place, its things, the hero where the
 * scene has them, with the campaign's hero (look and starting sheet) and the starting values of its variables; no
 * arrival point, no "Travelling to" card. The scene being left is saved first (and if it cannot be, nothing moves: no
 * change is ever dropped). Undo starts over, as for a new turn.
 */
async function openScene(doc) {
  if (!doc || !app.draft) return false;
  if (doc.id === app.draft.sceneId) return true; // it is the one on the stage
  if (!(await flushSave())) {
    toast('The stage could not be saved, so it stays on the stage — try again in a moment');
    return false;
  }
  const now = (app.S.scenes || []).find((d) => d.id === doc.id);
  if (!now || !preparing()) return false;
  const camp = { ...app.S.camp, hero: campHero() };
  app.selId = null;
  restartDraft(sceneForStage(now, camp));
  rebuild();
  flushSave(); // the story's stage follows at once: a reload shows this scene
  return true;
}

/**
 * The stage goes to a scene of the map, as part of the step being made. The hero stays who they are, with what they
 * carry, and whoever goes along with them comes too (`follow`). It is a transition, as when the story travels: the hero
 * arrives where the way they come in by says (shared/campaign.js arrival) — the end paired with `o.via` (the exit taken),
 * else the way back to the scene left, else the scene's own spot for the hero.
 */
function useScene(doc, o = {}) {
  const from = app.draft.sceneId;
  keepPlace(doc.id);
  const src = normScene(clone(doc.scene)),
    me = hero(app.draft),
    going = me ? travellers(app.draft) : [],
    coming = new Set(going.map((e) => e.id));
  putPlace(app.draft, src); // the place, whole: nothing of the one left behind stays (its starting point neither)
  Object.assign(app.draft, { sceneId: doc.id, tracks: [], cam: null });
  /* the scene's own things keep their ids: one that went along and comes back is there once */
  const own = src.entities.filter((e) => e.id !== src.heroId && !coming.has(e.id) && !(me && e.tie && e.tie.to === src.heroId)),
    ids = new Map(own.map((e) => [e.id, me && e.id === me.id ? rid() : e.id]));
  for (const e of going) ids.set(e.id, e.id); // a thing tied to one who comes along stays tied to them
  app.draft.entities = withNewIds(own, ids);
  for (const e of app.draft.entities) e.say = '';
  if (me) {
    const spot = arrival(src, from, o.via);
    Object.assign(me, { x: spot.x, y: spot.y });
    /* whoever goes along stands beside the hero, a little behind — the first on the side of the room's middle, clear of
       the hero (what anyone carries goes with them) */
    let n = 0;
    const inward = spot.x > 0.5 ? -1 : 1;
    for (const e of going)
      if (!e.tie || !(e.tie.to === me.id || coming.has(e.tie.to))) {
        const k = ++n,
          side = k % 2 ? inward : -inward,
          step = Math.ceil(k / 2);
        Object.assign(e, nearestStandable(src, { x: clamp(spot.x + side * 0.11 * step, 0.03, 0.97), y: clamp(spot.y - 0.03 * step, 0.1, 0.98) }));
      }
    app.draft.entities.push(me, ...going);
  }
  if (o.travel) Object.assign(app.draft, { travel: doc.name, exit: null }); // "Travelling to …" plays between the two places
  app.selId = null;
  rebuild();
}
/**
 * "Changes kept" (Saved stage-sets, Story settings): when the story leaves a scene of the map, the scene is kept as it
 * stands — an opened fridge is still open when the story comes back. The hero stays at their spot in the place, and
 * what goes along with them is not left behind in it (`followers`: whoever follows the hero goes along too). The ways
 * between scenes stay as the map has them.
 */
function keepPlace(nextId) {
  const id = app.draft.sceneId;
  if (!app.S.settings.keepSets || !id || id === nextId) return;
  const doc = (app.S.scenes || []).find((s) => s.id === id);
  if (!doc) return;
  const now = stageCopy(),
    me = hero(now),
    was = doc.scene && hero(normScene(clone(doc.scene)));
  if (me && was) Object.assign(me, { x: was.x, y: was.y }); // where the hero stood in the place, not where they left it
  mapOp({ op: 'stageInto', id, scene: now, without: travellers(app.draft).map((e) => e.id) }, { play: true });
}
/** The Player goes through an exit (`via`, of the scene the story is in): the scene behind it comes in with a
 * "Travelling to" moment, and the hero arrives by the way they come in. */
function travelTo(sceneId, via) {
  if (/^end:/.test(sceneId)) {
    /* a way out to one of the campaign's endings: the story ends on it once this turn has played */
    const end = ((app.S.camp && app.S.camp.endings) || []).find((e) => 'end:' + e.id === sceneId);
    if (!end) return void toast('That ending is not in the campaign any more');
    app.draft.ending = end.id;
    app.draft.exit = null;
    rebuild();
    return end;
  }
  const doc = (app.S.scenes || []).find((d) => d.id === sceneId);
  if (!doc) {
    toast('That exit does not lead to a prepared scene yet — connect it on the map');
    return null;
  }
  if (preparing()) {
    openScene(doc); // preparing, the scene behind it opens as it was saved
    return doc;
  }
  if (app.bench) {
    prepareStage(doc.id); // on the workbench: the scene behind it goes on the workbench
    return doc;
  }
  useScene(doc, { via, travel: true });
  return doc;
}
/** A copy of what is on stage (the draft, or `sc`), to keep on the map: the place and its things, without this turn's
 * lines and moments. */
function stageCopy(sc = app.draft) {
  const scene = endStep(clone(sc), { did: true, roll: true, steps: true, narration: true, choices: true, ask: true, lines: 'all', once: true });
  Object.assign(scene, { cam: null, battle: null });
  delete scene.said;
  delete scene.rollWant;
  return normScene(scene);
}
/** The map's context (build/map.js): the story's map, its changes, the stage, moving the story to a scene. */
function mapCtx() {
  const can = directing(),
    bench = !!app.bench;
  return {
    code: app.code,
    names: app.S.names,
    scenes: () => app.S.scenes || [],
    op: mapOp,
    blankHero,
    toast,
    stage: can ? stageCopy : null,
    sceneId: () => (can ? app.draft.sceneId : app.S.scene.sceneId),
    startId: () => (app.S.camp && app.S.camp.start) || '',
    prep: preparing() || bench, // the stage is a scene of the campaign: it is opened, copied, never left off the map
    use: can ? (doc) => goTo(doc) : null,
    /* while a story is played: another stage on the workbench, where the Player is, which scenes have changes kept for later */
    bench,
    prepare: benchOffered() ? (id) => prepareStage(id) : null,
    benchWhyNot: (id) => benchWhyNot(id),
    liveId: () => (app.S.mode === 'direct' ? app.S.scene.sceneId : ''),
    later: () => app.S.later || {},
    player: playerWord(),
    here:
      can && !preparing() && !bench
        ? (id) => {
            app.draft.sceneId = id;
            saveDraft();
          }
        : null,
  };
}
/* ---------- the clock holds while the Director works on the campaign, aside from the turn ---------- */
const EDITORS = ['#overview', '#saveload', '#spriteed', '#dollmaker']; // full-screen: the Overview, Save / Load, the makers
/** Whether a full-screen screen covers the story (the Campaign Overview, Save / Load, a maker): nothing played on the
 * stage now would be seen. */
export const storyCovered = () =>
  EDITORS.some((sel) => {
    const el = document.querySelector(sel);
    return !!el && !el.hidden;
  });
/** On their turn, the Director works on the campaign rather than the turn: a dialogue tree, a close-up, the Campaign
 * Overview, Save / Load, a drawing, a character. (Another stage on the workbench holds the clock by itself.) */
function workingAside() {
  if (!directing() || app.bench) return false;
  if (G.path.includes('dialogue') || G.path.includes('closeup')) return true;
  return storyCovered();
}
let asideAsked = null;
/** Four times a second (shell/chrome.js): the server hears when that starts and when it stops — the turn's clock holds
 * meanwhile (server/clock.js), as both sides see by "(paused)". */
export function syncAside() {
  const S = app.S;
  if (!S || S.ended || S.rpg || S.you !== 'director') return;
  const want = S.remainingMs != null && workingAside(); // (no clock: nothing to hold)
  if (want === !!S.aside) return void (asideAsked = null);
  if (asideAsked === want) return; // asked already: the answer comes with the next state
  asideAsked = want;
  send('aside', { on: want }).finally(() => (asideAsked = null));
}

/** The map: the Campaign Overview on its Map tab. */
export function showMap() {
  showOverview('map');
}
/** Prepare another stage: the map, to pick the scene (its card has "Prepare it"). */
export function pickStage() {
  if (!benchOffered() || app.S.scene.battle) return toast(benchWhyNot(''));
  showOverview('map', { pick: true });
}
/** A change to the campaign as a whole (its name, hero, locks...): made at once on this screen, then kept by the story. */
async function setCamp(patch) {
  try {
    const r = await act('campaignMeta', patch, 3);
    app.S.camp = r.camp; // (the new state is on its way)
    redraw('chrome');
  } catch (e) {
    toast(e.message);
    return false;
  }
  if (!patch.id) toLibrary((e) => Object.assign(e, clone(patch))); // (Save as makes a copy of its own)
  return true;
}
/** The keep switch while directing (the banner): changes on stages kept when the story leaves them, or undone. This
 * game only — the campaign's own setting is in the Campaign Overview. */
export function setKeepSets(on) {
  setSetting({ keepSets: !!on }).then(
    (ok) => ok && toast(on ? 'Stages: changes are kept when the story leaves them' : 'Stages: changes are undone when the story leaves them'),
  );
}
/** A change of the campaign made while typing goes into the library's copy once the typing has stopped. */
const libTimers = {};
function libSoon(key, change) {
  clearTimeout(libTimers[key]);
  libTimers[key] = setTimeout(() => toLibrary(change), 900);
}
/**
 * Save Scene to Campaign while playing: the live stage — the Director's draft on their turn, the stage as it is on the
 * Player's — into this game's scene and the campaign in the library (without whoever goes along with the hero: they
 * belong to the hero). A place that is no scene of the campaign yet becomes a new one, under a name asked for; a
 * campaign the library does not have yet is asked about in the same question. It says what was done once it is done.
 */
async function sceneSave() {
  const live = directing() ? app.draft : app.S.scene,
    scene = stageCopy(live),
    without = travellers(live).map((e) => e.id),
    doc = (app.S.scenes || []).find((d) => d.id === live.sceneId),
    camp = app.S.camp,
    wants = libraryWants(),
    o = {};
  let name = doc ? doc.name : '';
  if (!doc || wants) {
    const next = `Scene ${(app.S.scenes || []).length + 1}`,
      got = await askFields(
        doc ? `Save “${doc.name}” in the campaign` : 'This place is no scene of the campaign yet.',
        [
          ...(doc ? [] : [{ key: 'scene', label: 'Its name on the map', value: next, maxlength: 40 }]),
          ...(wants
            ? [
                { key: 'keep', check: true, value: true, label: `Keep “${camp.name}” in your library too — this change with it` },
                { key: 'camp', label: 'Its name in your library', value: camp.name, maxlength: 40 },
              ]
            : []),
        ],
        { yes: 'Save' },
      );
    if (!got || !app.S) return false;
    if (!doc) name = (got.scene || next).slice(0, 40);
    if (wants) o.libName = got.keep && got.camp ? got.camp.slice(0, 40) : false;
  }
  if (doc) {
    if (!mapOp({ op: 'stageInto', id: doc.id, scene, without }, o)) return false;
  } else {
    scene.entities = scene.entities.filter((e) => !without.includes(e.id));
    const add = { id: rid(), name, mx: 0.5, my: 0.5, scene };
    if (!mapOp({ op: 'add', doc: add }, o)) return false;
    if (directing() && app.draft === live) {
      app.draft.sceneId = add.id; // the stage is that scene from now on
      saveDraft();
    }
  }
  const inLibrary = await o.kept;
  toast(
    `“${name}” ${doc ? 'is saved in' : 'is a scene of'} “${camp.name}”${doc ? '' : ' now'} — in this game${inLibrary ? ', and in your library' : ''}`,
  );
  return true;
}
/** A close-up of this game goes into the campaign in the library as it is now. */
async function closeupToCampaign(cu) {
  if (await toLibrary((e) => (e.closeups = [...(e.closeups || []).filter((x) => x.id !== cu.id), clone(cu)])))
    toast(`“${cu.name}” is saved in “${app.S.camp.name}” in your library`);
}
/** A setting of the story (the campaign's, in a story being prepared): shown at once, then kept. Locked ones are refused. */
async function setSetting(patch) {
  Object.assign(app.S.settings, patch);
  render();
  const r = await send('settings', patch);
  if (r && r.locked && r.locked.length) toast('Locked by the campaign: it cannot be changed in this story');
  return !!r;
}
/**
 * The Campaign Overview (build/overview.js): everything about the campaign as a whole — the map, the title screen, the
 * hero, settings and locks, the ways between scenes, close-ups. The stage is saved first while preparing.
 */
export function showOverview(tab = 'map', o = {}) {
  flushSave(); // the Overview shows the stage as it is now
  closeSaveLoad(); // one bench at a time
  $('#panel').replaceChildren();
  const after = () => {
    resetGuided();
    if (directing()) guidedStart(app.draft);
    redraw('panel');
  };
  openOverview(
    {
      code: app.code,
      S: () => app.S,
      draft: () => (directing() ? app.draft : null),
      prep: () => preparing(),
      testing: () => isTesting(),
      map: () => ({ ...mapCtx(), pick: !!o.pick }),
      info: () => guidedCtx.info(),
      setInfo: (info, later) => {
        setInfo(info, later);
        libSoon('info', (e) => (e.info = clone(info))); // the campaign's title screen: in the library too, once the typing stops
      },
      maker: (k, f) => maker(k, f),
      hero: () => campHero(),
      heroLook: (then) => changeHeroLook(then),
      heroSheet: () => {
        closeOverview();
        guidedOpen('sheet');
        redraw('panel');
      },
      setHero: (h) => setCamp({ hero: h }),
      /* the starting sheet: preparing, the sheet of the hero on the stage (every scene shows that hero) */
      setSheet: (sheet) => {
        if (!preparing()) return setCamp({ hero: { ...app.S.camp.hero, sheet } });
        if (!app.draft) return;
        applyHero(app.draft, { ...campHero(), sheet }, true);
        changed();
      },
      heroFromStage: async () => {
        const sc = app.bench ? (app.bench.live ? app.bench.live.draft : app.S.scene) : directing() ? app.draft : app.S.scene; // the hero of the game (not the copy on the workbench)
        if (!hero(sc)) return toast('There is no hero on the stage');
        if (await setCamp({ hero: heroFrom(sc) })) toast('The campaign’s hero is now the hero as they are in this game');
      },
      setting: async (patch) => {
        if (await setSetting(patch)) toLibrary((e) => Object.assign(e.settings, patch));
      },
      rules: async (patch) => {
        if (directing()) setRules(patch);
        else await setSetting({ rules: { ...app.S.rules, ...patch } });
        toLibrary((e) => Object.assign(e.rules, clone(patch)));
      },
      lock: (key, on) => setCamp({ locks: { ...app.S.camp.locks, [key]: on } }),
      actionUi: () => {
        closeOverview();
        guidedOpen('actionui'); // Story settings → The Player’s controls
        redraw('panel');
      },
      rename: (name) => campaign.rename(name),
      mapOp: (op, o) => mapOp(op, o),
      showWay: async (sceneId, exitId) => {
        const doc = (app.S.scenes || []).find((d) => d.id === sceneId);
        closeOverview();
        if (!(directing() && app.draft.sceneId === sceneId)) {
          if (preparing() ? !(doc && (await openScene(doc))) : !(await prepareStage(sceneId))) return; // while playing: on the workbench
        }
        if (!directing() || !app.draft.exits.some((x) => x.id === exitId)) return;
        guidedOpen('exit');
        G.step.exit = exitId;
        redraw('panel');
      },
      closeupToCampaign: (cu) => closeupToCampaign(cu),
      benchable: (id) => !preparing() && !benchWhyNot(id),
      benchWhy: (id) => (preparing() ? '' : benchWhyNot(id)),
      camp: (patch) => setCamp(patch),
      /* the variables' values now: the game's (the turn being made on the Director's turn) */
      liveVar: (id) => varValue(directing() && !app.bench ? app.draft : app.S.scene, id, app.S.camp.vars),
      varsNow: () => directing() && !app.bench,
      setVar: (id, v, typing) => {
        if (!(directing() && !app.bench) || !setVar(app.draft, id, v, app.S.camp.vars)) return;
        if (typing) changedQuiet();
        else changed(); // part of the turn, and of Undo
      },
      previewEnding: (e) => showEnding(e, { preview: true }),
      editCloseup: (id) => {
        closeOverview();
        guidedOpen('closeup');
        G.cu = id;
        redraw('panel');
      },
      newCloseup: () => {
        if (!directing()) return;
        closeOverview();
        guidedOpen('closeup');
        G.cu = newCloseup(guidedCtx.closeups(), rid).id;
        G.cuSel = '';
        saveCloseups();
        redraw('panel');
      },
      who: (start) => playerWord(start),
      repaint: () => render(),
      chip: () => (preparing() || app.bench ? saveChip() : null),
      toast,
      closed: after,
    },
    tab,
  );
}
/** The campaign's hero gets a new look in the character maker: while preparing, the hero on the stage (every scene shows
 * them); in a played story the hero a story started from the campaign begins with. */
function changeHeroLook(then) {
  if (preparing()) {
    const me = hero(app.draft);
    if (!me) return toast('There is no hero on the stage');
    return showDollMaker(me, then);
  }
  const h0 = app.S.camp.hero;
  openDollMaker({
    asset: isDoll(h0.asset) ? h0.asset : null,
    pose: h0.pose,
    onClose: () => redraw('prep'), // a character kept meanwhile is on the shelf at once
    actions: [
      {
        label: 'Use this look',
        primary: true,
        run: async (asset, pose) => {
          if (await setCamp({ hero: { ...h0, asset, pose } })) toast('The campaign’s hero has a new look');
          if (then) then();
        },
      },
    ],
  });
}

/* ---------- Save / Load: every save and every load ---------- */
/** Leaving a game being played for another story is asked first (a campaign being prepared is saved already). */
const mayLeave = async () =>
  preparing() ||
  isTesting() ||
  app.S.turn === 0 ||
  ask('Leave this game for another story? You can come back to it from the start screen (Continue).', { yes: 'Leave', no: 'Stay' });
/**
 * Save / Load (build/saveload.js): every save and every load — this stage and its variations, rooms, cast set-ups,
 * places, campaigns, games, files. The stage is saved first while preparing.
 */
export function showSaveLoad(tab = 'stage') {
  flushSave();
  closeOverview(); // one bench at a time
  $('#panel').replaceChildren();
  openSaveLoad(
    {
      code: app.code,
      S: () => app.S,
      draft: () => (directing() ? app.draft : null),
      prep: () => preparing(),
      testing: () => isTesting(),
      selected: () => app.selId,
      stage: () => stageCopy(),
      saveScene: () => saveScene(),
      sceneSave: app.S.mode === 'direct' ? () => (app.bench ? benchIntoCampaign() : sceneSave()) : null,
      bench: () => app.bench,
      prepare: (id) => prepareStage(id),
      benchWhyNot: (id) => benchWhyNot(id),
      useLater: (id, how) => useLater(id, how),
      putPlace: (scene, same) => putOnStage(scene, same),
      addThings: (things) => addThings(things),
      putKept: (item) => putKept(item),
      addScenes: (scenes, what, fresh) => addScenes(scenes, what, fresh),
      scenario: (sc) =>
        addScenes(
          scenarioDocs(
            sc,
            blankHero,
            (app.S.scenes || []).map((d) => d.name),
          ).docs,
          sc.name,
          true,
        ),
      mapOp: (op, o) => mapOp(op, o),
      open: (doc) => goTo(doc),
      bringPictures: (ids) => bringPictures(ids).catch((e) => toast(e.message)),
      setCamp: (patch) => setCamp(patch),
      campaign,
      saveGame: (name, toFile) => saveGame(name, toFile),
      start: async (entry, how) => (await mayLeave()) && startCampaign(entry, how, app.S.rules.type),
      resume: async (save, mode) => (await mayLeave()) && continueSave(save, mode),
      campaignFile: (entry) => campaignFile(entry),
      chip: () => (preparing() || app.bench ? saveChip() : null),
      toast,
      closed: () => {
        resetGuided();
        if (directing()) guidedStart(app.draft);
        redraw('panel');
      },
    },
    tab,
  );
}
/**
 * A saved place (a room, a variation of this scene: `same`) comes on the stage: its place and things; the hero stays who
 * they are, with what they carry, and stands where its hero stood. While preparing — and for a variation — the stage
 * stays the scene it is, with its ways; a room put on the stage while playing is a place of its own.
 */
function putOnStage(scene, same) {
  if (!directing()) return false;
  const keep = { sceneId: app.draft.sceneId, exits: app.draft.exits },
    onMap = (app.S.scenes || []).some((d) => d.id === keep.sceneId);
  enterRoom(app.draft, { scene });
  if (onMap && (preparing() || same || app.bench)) Object.assign(app.draft, keep); // (the workbench's copy stays its scene)
  app.selId = null;
  rebuild();
  return true;
}
/** Things of a cast set-up on the stage, at their saved places: new ids, and whatever was tied stays tied. */
function addThings(things) {
  if (!directing()) return false;
  if (app.draft.entities.length + things.length > MAX_ENTITIES) return void toast('The stage is full');
  const ids = new Map(things.map((e) => [e.id, rid()]));
  app.draft.entities.push(...withNewIds(clone(things), ids).map((e) => ({ ...e, say: '' })));
  app.selId = null;
  rebuild();
  return true;
}
/** Scenes of a campaign, a place or a file go on the map with the ways among them, as many as fit (said when not all
 * do). `fresh`: their ids are new already. How many went on. */
function addScenes(scenes, what, fresh) {
  const room = MAX_SCENES - (app.S.scenes || []).length,
    all = fresh ? scenes : freshScenes(scenes),
    n = Math.max(0, Math.min(room, all.length));
  if (!n) return void toast(room <= 0 ? `The map is full: it holds ${MAX_SCENES} scenes` : 'There is nothing to add');
  if (!mapOp({ op: 'addScenes', scenes: all.slice(0, n) })) return 0;
  toast(n < all.length ? `Only ${n} of the ${all.length} scenes fit on the map (it holds ${MAX_SCENES})` : `“${what}” is on the map`);
  return n;
}
/** A campaign as a file, with every picture of its own: one kept in the library, or (no entry) this story's. */
async function campaignFile(entry) {
  try {
    let c;
    if (entry) {
      c = { ...entry, twofoldCampaign: 2, assets: await getPictures(entry.pics || []) };
      delete c.pics;
    } else {
      if (preparing()) await flushSave();
      c = campaignNow();
      c.assets = await filePictures(picsOf(c, app.S.assets || []));
    }
    download(
      `${
        String(c.name)
          .replace(/[^\w -]+/g, '')
          .trim() || 'campaign'
      }.twofold-campaign.json`,
      c,
    );
    toast(`“${c.name}” is downloading — open it in Save / Load, Files, on any device`);
  } catch (e) {
    toast(e.message);
  }
}

/* ---------- campaigns: into this story from the library, and out of it ---------- */
/** Pictures kept on this device come into this story under their own ids (only those it does not have yet), a few at a
 * time so that no request is large. */
export async function bringPictures(ids) {
  const have = new Set((app.S.assets || []).map((a) => a.id)),
    recs = await getPictures(ids.filter((id) => !have.has(id)));
  let batch = [],
    size = 0;
  const go = async () => {
    if (batch.length) await act('assetsPut', { assets: batch }, 3);
    batch = [];
    size = 0;
  };
  for (const r of recs) {
    if (batch.length && size + r.data.length > 1.8e6) await go();
    batch.push(r);
    size += r.data.length + 400;
  }
  await go();
}
/**
 * A campaign kept on this device becomes this story's: its pictures come first, then everything of it — the map, the
 * title screen, rules and settings, close-ups, its hero with the starting sheet — and the stage opens at its start
 * scene. While preparing, this story then works on that campaign. o.at: the scene to open instead (when the campaign
 * has it); o.quiet: no word about it; o.newer: the library's copy is newer than this story's campaign (story/autosave.js
 * takeLibrary) — the story's is not written into the library first.
 */
export async function loadCampaign(entry, o = {}) {
  try {
    if (!o.newer && isPrep() && !isTesting() && (await flushSave())) await mirror(); // the campaign being left is in the library as it was left
    await bringPictures(entry.pics || []);
    const c = { ...entry, twofoldCampaign: 2 };
    delete c.pics;
    delete c.ver;
    const r = await ownStage(() => act('campaignLoad', { campaign: c, how: 'replace', ...(o.at ? { at: o.at } : {}) }, 3)); // (its new stage is no other window's)
    Object.assign(app.S, { scenes: r.scenes, info: r.info, rules: r.rules, settings: r.settings, closeups: r.closeups, camp: r.camp }); // (the new state is on its way)
    if (r.stageV != null) app.S.stageV = r.stageV;
    app.selId = null;
    restartDraft(r.scene, true); // (the story has this stage)
    loadedFrom(entry, r);
    rebuild();
    if (!o.quiet) toast(isPrep() ? `Working on “${entry.name}”` : `“${entry.name}” is loaded: the story goes on in its first scene`);
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}

/* A running game, saved to be gone on with another day: kept on this device, or as a file. */
async function saveGame(name, toFile) {
  const { save } = await act('saveGame', { name }, 2);
  if (toFile) {
    download(`${save.name.replace(/[^\w -]+/g, '') || 'Teller and Told'}.twofold.json`, save);
    return toast('The save file is downloading — open it from the start screen, under Continue, “Load a save file…”');
  }
  const ok = await keepGame(save);
  toast(
    ok
      ? `“${save.name}” is saved on this device — continue it from the start screen`
      : 'This device could not keep this game: save it as a file instead',
  );
  return ok;
}
const campaign = {
  /** The campaign of this story: { id, name, ... } (room.camp). */
  current: () => app.S.camp,
  all: () => kept.campaigns.all(),
  /** Save Scene to Campaign: everything is saved by itself while preparing; this does it now, and says so. With a name,
   * Save as: a copy of the campaign under that name, which this story works on from now on (`over`: the library's
   * campaign of that name is replaced by it). */
  async save(name, over) {
    if (!name) return preparing() ? saveScene() : false;
    if (preparing() && !(await flushSave())) return false;
    if (!(await setCamp({ id: over ? over.id : uid(), name }))) return false;
    /* while preparing the library follows by itself; a game being played keeps its campaign as the game has it */
    const ok = preparing() ? await mirror(true, { over: true }) : await keepCampaign(campaignNow(), 'id');
    if (ok) toast(`Saved as “${name}” — this story works on it from now on`);
    rebuild();
    return ok;
  },
  /** Keep it in my library — a game whose campaign the library does not have: under its name, as this game has it; what
   * is changed of the campaign while playing goes there too from then on. */
  async keep() {
    const name = app.S.camp.name,
      ok = await keepInLibrary(name);
    if (ok) toast(`“${name}” is in your library — what you change of the campaign while playing goes there too`);
    return ok;
  },
  /** A new name for the campaign of this story (and its copy in the library). */
  async rename(name) {
    try {
      const r = await act('campaignMeta', { name }, 3);
      app.S.camp = r.camp;
      toast(`The campaign is called “${r.camp.name}” now`);
      rebuild();
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    }
  },
  /** Work on a saved campaign: everything of it comes into this story, and the stage shows its start scene. */
  load: (c) => loadCampaign(c),
  /** Whether a kept campaign has a title screen of its own. */
  hasTitle: (c) => !!(c && c.info && (c.info.title || c.info.text || c.info.image)),
  forget(c) {
    kept.campaigns.remove(c.id);
    rebuild();
  },
};

/** The character maker, for a new person or (given a paper doll already on stage) to change how that one looks. */
function showDollMaker(edit, then) {
  const me = hero(app.draft);
  openDollMaker({
    asset: edit && isDoll(edit.asset) ? edit.asset : null,
    pose: edit && edit.pose,
    onClose: () => redraw('prep'), // a character kept meanwhile is on the shelf at once
    actions: edit
      ? [
          {
            label: 'Use this look',
            primary: true,
            run: (asset, pose) => {
              edit.asset = asset;
              edit.pose = pose;
              rebuild();
              if (then) then();
            },
          },
        ]
      : [
          {
            label: 'Put on the stage',
            primary: true,
            run: (asset, pose) => {
              const e = addEntity(asset);
              if (e) {
                e.pose = pose;
                guidedPick(e.id);
                rebuild();
              }
            },
          },
          me && {
            label: 'Make this the Player’s hero',
            run: (asset, pose) => {
              me.asset = asset;
              me.pose = pose;
              rebuild();
            },
          },
        ].filter(Boolean),
  });
}
/** A copy of a thing (Copy in its tools, Ctrl+D): beside it on free ground, picked, without its line. */
export function copyEntity(src) {
  if (app.draft.entities.length >= MAX_ENTITIES) return void toast('The stage is full');
  const k = { ...clone(src), id: rid(), ...besideSpot(app.draft, src), say: '' };
  app.draft.entities.push(k);
  app.selId = k.id;
  return k;
}
function addEntity(asset) {
  if (app.draft.entities.length >= MAX_ENTITIES) return void toast('The stage is full');
  const e = newEntity(asset, { id: rid(), ...freeSpot(app.draft, 0.62) }); // on the ground of the backdrop
  app.draft.entities.push(e);
  app.selId = e.id;
  app.selInv = null;
  window.__lastAdded = e.id; // the tests find what was just put on the stage
  return e;
}
async function randomScene() {
  try {
    const { place } = await act('randomScene', {}, 2);
    const me = hero(app.draft);
    app.draft.entities = [...place.entities, ...(me ? [me] : [])];
    Object.assign(app.draft, {
      backdrop: place.backdrop,
      level: place.level || null, // the place's own room (none: its backdrop alone)
      mood: place.mood,
      weather: place.weather,
      card: place.card,
      narration: place.narration,
      tracks: [],
      drawing: [],
    });
    if (me) {
      me.x = 0.3;
      me.y = 0.82;
    }
    app.selId = null;
    rebuild();
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}

/** Upload-or-generate box. Both paths end in a custom asset stored with the story. */
function maker(kind, onAsset) {
  const what = kind === 'backdrop' ? 'backdrop' : 'character or thing';
  const done = (r) => {
    invalidate('panel');
    onAsset(r.asset.id);
  };
  const file = h('input', {
    type: 'file',
    accept: 'image/*',
    hidden: true,
    onchange: async () => {
      if (!file.files[0]) return;
      try {
        const f = file.files[0];
        done(await act('addAsset', { kind, name: f.name.replace(/\.\w+$/, ''), dataUrl: await fileToDataUrl(f, kind) }));
      } catch (e) {
        toast(e.message);
      }
      file.value = '';
    },
  });
  const promptEl = h('input', { placeholder: `Describe a ${what}…`, maxlength: 200, enterkeyhint: 'go' });
  const go = h(
    'button',
    {
      onclick: async () => {
        if (!promptEl.value.trim()) return promptEl.focus();
        go.disabled = true;
        go.textContent = '…';
        try {
          done(await act('generate', { kind, prompt: promptEl.value }));
        } catch (e) {
          toast(e.message);
          go.disabled = false;
          go.textContent = 'Create';
        }
      },
    },
    'Create',
  );
  return h(
    'div',
    { class: 'maker' },
    h('div', { class: 'row' }, promptEl, go),
    h('div', { class: 'row' }, h('button', { class: 'grow', onclick: () => file.click() }, 'Use a photo or image'), file),
    h('p', { class: 'hint' }, 'Created assets stay with this story.'),
  );
}
async function fileToDataUrl(f, kind) {
  const url = URL.createObjectURL(f),
    img = await loadImage(url);
  URL.revokeObjectURL(url);
  if (!img) throw new Error('Could not read that image');
  const c = document.createElement('canvas');
  if (kind === 'backdrop') {
    c.width = 640;
    c.height = 480;
    const s = Math.max(640 / img.width, 480 / img.height),
      g = c.getContext('2d'),
      pixels = s > 1 && fewColours(img); // a small pixel picture is enlarged pixel by pixel, crisp; a photo stays smooth
    g.imageSmoothingEnabled = !pixels;
    g.drawImage(img, (640 - img.width * s) / 2, (480 - img.height * s) / 2, img.width * s, img.height * s);
    const png = pixels && c.toDataURL('image/png'); // (flat colours: small as a PNG, and without a JPEG's smudges)
    return png && png.length * 0.75 <= MAX_ASSET_BYTES ? png : c.toDataURL('image/jpeg', 0.8);
  }
  const s = Math.min(1, 200 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * s));
  c.height = Math.max(1, Math.round(img.height * s));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}
/** Whether a picture is drawn in a few flat colours, as pixel art is, not in the thousands of a photo. */
function fewColours(img) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data,
    seen = new Set();
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] && seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]).size > 256) return false;
  return true;
}
