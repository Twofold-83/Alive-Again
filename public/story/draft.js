/* My turn's draft: the scene as I am changing it, kept in this tab (so a reload keeps it), with undo for the
 * Director. changed() after a finished change, changedQuiet() while typing, rebuild() when the panel must follow. */
import { clone } from '../core/dom.js';
import { History } from '../core/history.js';
import { normScene, playerFields, endStep } from '../shared/scene-model.js';
import { app, myTurn, directing, hero, isPrep } from '../core/state.js';
import { resetGuided, screenStays } from './guided.js';
import { render, renderQuiet, invalidate } from './redraw.js';
import { soon, stageVersions } from './autosave.js';

/** A new draft for my turn, made from the committed scene. */
export function freshDraft() {
  const d = clone(app.S.scene);
  if (isPrep() && app.S.turn === 0) return Object.assign(d, { rollWant: 0 }); // preparing a campaign: the stage is exactly as it was left
  if (app.S.you === 'director') {
    // last turn's lines, narration and one-turn extras are over
    const me = hero(d);
    d.said = me ? me.say : ''; // what the Player said moves from their bubble into the "Player did" strip
    endStep(d, { narration: true, choices: true, steps: true, ask: true, lines: 'all', once: true, temp: true });
    if (d.roll && d.roll.by === 'director') d.roll = null;
  } else {
    for (const e of d.entities) e.say = ''; // the Director's lines were heard as the turn played (the recap keeps them)
    d.narration = '';
    const me = hero(d);
    if (me && app.S.rules.player !== 'tell') me.emote = ''; // like a line, a look belongs to the turn it was made in
    /* a conversation goes on where the Director led their own words: those words stand above the answer, as after a pre-set one */
    const was = app.S.before && app.S.before.talk;
    d.talkHeard = d.talk && was && was.said && was.tree === d.talk.tree ? was.said : '';
    Object.assign(d, playerFields(), { heroTrack: null, walked: false, reply: null, act: null, equip: null, openInspect: '', leftInspect: false });
    if (d.roll && d.roll.by === 'player') d.roll = null;
  }
  d.rollWant = 0;
  return d;
}
/** The draft for the turn that just began: the one this tab kept for it, or a fresh one. Undo starts over. */
export function initDraft() {
  unsaved = false;
  app.draft = clone(app.S.scene);
  if (myTurn())
    try {
      const saved = JSON.parse(sessionStorage.getItem('tf.draft') || 'null');
      if (saved && saved.code === app.code && saved.turn === app.S.turn && saved.you === app.S.you && stillNewest(saved)) {
        app.draft = normScene(saved.draft);
        if (isPrep()) soon(); // preparing: what this tab kept goes to the story too (it may not have reached it)
      } else app.draft = freshDraft();
    } catch {
      app.draft = freshDraft();
    }
  history.reset();
  noteChange();
}
/** Preparing, the draft this tab kept is the newest stage only while the story still has the stage it was made from
 * (or one this tab sent): when another window of the story saved the stage since, the story's is shown. */
function stillNewest(saved) {
  const v = isPrep() && app.S.stageV;
  return !v || !Array.isArray(saved.vs) || saved.vs.includes(v);
}
/** The stage was replaced by the story itself (a campaign was loaded into it, another window saved it): the draft
 * starts over from that stage, and so does undo. `had`: the story has this stage already (nothing to send). */
export function restartDraft(scene, had = false) {
  dropSavedDraft();
  app.draft = Object.assign(normScene(clone(scene)), { rollWant: 0 });
  history.reset();
  noteChange();
  if (!had) return saveDraft();
  unsaved = true;
  flushDraft();
}
/** The stage was changed by something Undo must not take back (a change of the map reached the ways of its scene):
 * Undo starts over from the stage as it is now. */
export function restartUndo() {
  history.reset();
  noteChange();
}
/** Forget the kept draft: what was just carried out must not come back with it. */
export function dropSavedDraft() {
  unsaved = false;
  sessionStorage.removeItem('tf.draft');
}

/* ---------- keeping it in this tab ---------- */
/* Saving is a whole copy of the draft, so it is done at most a few times a second; leaving the page, sending the
 * turn or leaving the story writes what is still unsaved at once. */
const SAVE_MS = 250;
let unsaved = false,
  saveTimer = 0;
export function saveDraft() {
  syncOrder();
  unsaved = true;
  if (!saveTimer) saveTimer = setTimeout(flushDraft, SAVE_MS);
  soon(); // preparing a campaign: the story keeps every change by itself (story/autosave.js)
}
export function flushDraft() {
  clearTimeout(saveTimer);
  saveTimer = 0;
  if (!unsaved) return;
  unsaved = false;
  if (!app.S || !app.draft || !myTurn() || app.bench) return; // only my own turn's draft is mine to keep (not a copy on the workbench)
  const d = app.walkAnim ? walkedTo(clone(app.draft)) : app.draft; // a walk being shown is kept as walked
  try {
    sessionStorage.setItem('tf.draft', JSON.stringify({ code: app.code, turn: app.S.turn, you: app.S.you, draft: d, vs: stageVersions() }));
  } catch {
    /* a tab that keeps nothing loses the draft on reload, nothing more */
  }
}
/** The hero of draft `d` where the walk of this turn ends. */
function walkedTo(d) {
  const me = hero(d),
    tr = d.heroTrack;
  if (me && tr) Object.assign(me, { x: tr[tr.length - 2], y: tr[tr.length - 1] });
  return d;
}
/** Before sending the turn: a walk still being shown jumps to its end. */
export function settleWalk() {
  if (!app.walkAnim) return;
  cancelAnimationFrame(app.walkAnim);
  app.walkAnim = 0;
  walkedTo(app.draft);
}
export function initDraftSaving() {
  addEventListener('pagehide', flushDraft);
  document.addEventListener('visibilitychange', () => document.hidden && flushDraft());
}

/** The Player's turn is replayed in the order they did things: speaking, walking, acting. Whatever is new goes last; whatever was taken back drops out. */
function syncOrder() {
  if (!app.S || app.S.you !== 'player' || !app.draft) return;
  const d = app.draft,
    me = hero(d),
    has = { say: !!(me && me.say), walk: !!d.walked, act: !!(d.action || d.target || d.point || d.use || d.exit || (d.reply && !d.reply.roll)) };
  d.order = (d.order || []).filter((k) => has[k]);
  for (const k of Object.keys(has)) if (has[k] && !d.order.includes(k)) d.order.push(k);
}

/* ---------- undo for the Director: every finished change is remembered; Ctrl+Z or the Undo button steps back ---------- */
const history = new History();
function noteChange() {
  if (directing()) history.note(app.draft);
}
export function canUndo() {
  return history.canUndo;
}
/** Undo as it stands, to be put back later (the workbench puts the turn being made aside, story/bench.js). */
export function stashUndo() {
  return Object.assign(new History(history.limit), { past: [...history.past], future: [...history.future] });
}
/** Undo put back as it was — or, with nothing, started over from the draft as it is now. */
export function restoreUndo(st) {
  if (st) Object.assign(history, { past: st.past, future: st.future });
  else {
    history.reset();
    noteChange();
  }
}
let undoAlso = null;
/** What else an Undo takes back with the stage: fn(stage) (story/view.js gives story/director.js waysAfterUndo: the ways
 * between scenes stay whole on the map). */
export function onUndo(fn) {
  undoAlso = fn;
}
/** A change of the map reached the ways out of scene `sceneId`, and is no step of the stage: every stage Undo remembers
 * of that scene gets it too (fn(exits) -> exits), so Undo never takes it back, nor brings back half a way — the stages
 * of the Director's turn put aside while the workbench is open too (`asideOnly`: only those, the change being a step of
 * the workbench's own, or its Undo). */
export function carryIntoUndo(sceneId, fn, asideOnly = false) {
  const fix = (st) => (st && st.sceneId === sceneId ? { ...st, exits: fn(st.exits || []) } : st),
    aside = app.bench && app.bench.live && app.bench.live.undo;
  if (!asideOnly) history.amendAll(fix, sceneId);
  if (aside && aside.amendAll) aside.amendAll(fix, sceneId);
}
export function undo() {
  const earlier = history.undo();
  if (!earlier) return;
  const sameStep = earlier.steps.length === app.draft.steps.length;
  app.draft = earlier;
  if (undoAlso) {
    undoAlso(app.draft);
    history.amend(app.draft); // (what came with it belongs to the stage Undo went back to)
  }
  if (!sameStep || !screenStays(earlier)) selectNone(); // the open screen stays while what it is about is still there
  invalidate('panel');
  saveDraft();
  render();
}

/* ---------- after a change ---------- */
/** A finished change: remembered for undo, kept, drawn (the panel too, if what it shows changed). */
export function changed() {
  noteChange();
  saveDraft();
  render();
}
/** A change while typing: kept and shown on the stage and the sheet; the panel is left alone (the person types in it). */
export function changedQuiet() {
  saveDraft();
  renderQuiet();
}
/** A finished change after which the panel is built again. */
export function rebuild() {
  invalidate('panel');
  changed();
}
/** Nothing selected, the Director's menu back at its start. */
export function selectNone() {
  app.selId = null;
  resetGuided();
}
