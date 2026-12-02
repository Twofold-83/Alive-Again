/*
 * The workbench (DESIGN-C 3.8): while a story is played, the Director prepares another stage — a copy of a scene of the
 * map that nothing of reaches the live stage, the campaign or the Player until the Director says so. The copy saves
 * itself as it is changed (story/autosave.js, the action benchSave), so a reload keeps it.
 *
 *   app.bench = { sceneId, base, live }   base: the copy as it was opened (has anything changed?); live: the Director's
 *                                         own turn put aside while the workbench is open { draft, undo, turn }, or null
 *
 * Every tool works on it unchanged: while it is open app.draft is the copy, directing() is true and shown() is the copy
 * (core/state.js). When the Player ends their turn while it is open, the Director is asked first — Save to campaign,
 * Keep for later, Discard — before the turn plays (a cut of its own, story/cuts.js); the same when they go back to
 * Directing. A copy kept for later waits in the story (S.later): the map marks its scene "edited", Save / Load lists
 * it, and travelling there asks whether to use it.
 */
import { h, clone, toast } from '../core/dom.js';
import { app, directing, myTurn, playerWord, isHotseat, turnLabel } from '../core/state.js';
import { act } from '../core/net.js';
import { openOverlay, closeOverlay } from '../core/overlay.js';
import { normScene } from '../shared/scene-model.js';
import { placeOf, applyMapOp, benchStart } from '../shared/campaign.js';
import { renderStage, dropStage } from '../stage/render.js';
import { initDraft, flushDraft, stashUndo, restoreUndo, saveDraft } from './draft.js';
import { inOrder, settled, flush as flushSave, toLibrary, benchSaved, forgetSave } from './autosave.js';
import { playCut } from './cuts.js';
import { resetGuided, guidedStart } from './guided.js';
import { talkStart } from './screens/dialogue.js';
import { invalidate, redraw } from './redraw.js';

let busy = false, // a request of the workbench is on its way: the states that arrive meanwhile do not open or close it
  expect = null; // { open: true | false, until }: what the story was just asked; states that do not show it yet are old

/** What of a stage a scene of the map keeps: comparing two of these says whether anything that counts was changed. */
const keyOf = (sc) => JSON.stringify(placeOf(sc));
/** A copy became the scene `id` in this game (the story did it): the map on this screen shows it at once, and the
 * campaign in the library gets the same change (story/autosave.js toLibrary). */
function intoCampaign(id, scene) {
  const op = { op: 'stageInto', id, scene },
    scenes = clone(app.S.scenes || []);
  try {
    applyMapOp(scenes, op, { camp: app.S.camp });
    app.S.scenes = scenes; // (the next state says the same)
  } catch {
    /* the scene is gone meanwhile: the next state says so */
  }
  toLibrary((e) => applyMapOp(e.scenes, op, { camp: e, at: Date.now() }));
}
/** The copy as it is now, as the story keeps it. */
function copyNow() {
  const sc = clone(app.draft);
  delete sc.rollWant;
  delete sc.said;
  delete sc.heroTrack;
  return sc;
}
const docOf = (id) => (app.S.scenes || []).find((d) => d.id === id) || null;
/** The name of the scene on the workbench. */
export const benchName = () => {
  const d = app.bench && docOf(app.bench.sceneId);
  return d ? d.name : 'the stage';
};
/** Where the Player is: the scene of the map the live stage shows (on the Director's turn, the one their turn is
 * in), or '' for a place that is no scene of the map. */
export const liveName = () => {
  const live = app.bench && app.bench.live ? app.bench.live.draft : app.S && app.S.scene,
    d = live && docOf(live.sceneId);
  return d ? d.name : '';
};
/** Whether there are unsaved changes on the workbench. */
export const benchChanged = () => !!app.bench && !!app.draft && keyOf(app.draft) !== app.bench.base;

/** The workbench belongs to a story being played, and to its Director (one person playing both sides: on the
 * Director's turn). Not while a campaign is prepared or tested: there every stage is prepared on the stage itself. */
export function benchOffered() {
  const S = app.S;
  return !!S && !S.rpg && S.mode === 'direct' && !S.ended && S.you === 'director';
}
/** Why scene `id` cannot go on the workbench now ('' when it can). */
export function benchWhyNot(id) {
  const S = app.S;
  if (!benchOffered()) return S && S.hotseat && !S.ended ? 'On the Director’s turn' : 'Only while a story is played, by its Director';
  if (S.scene.battle) return 'Not during a battle — it is fought on the live stage';
  if (!docOf(id)) return 'That scene is not on the map any more';
  /* on the Director's own turn (the turn being made, or put aside while the workbench is open) the story is theirs to
   * change on the stage; on the Player's turn, on the live stage once it is the Director's turn again */
  const live = app.bench ? app.bench.live && app.bench.live.draft : directing() ? app.draft : null,
    where = app.bench ? 'the live stage' : 'the stage';
  if (live && id === live.sceneId)
    return S.scene.sceneId && S.scene.sceneId !== id
      ? `The story goes there in the step you are making: change it on ${where}`
      : `The story is here: change it on ${where}`; // (or the stage just became that scene of the map)
  if (live && id === S.scene.sceneId) return 'The story leaves it in the step you are making — it can be prepared once your turn is sent';
  if (id === S.scene.sceneId) return `${playerWord(true)} is here: change it on the live stage, on your turn`;
  return '';
}

/**
 * Prepare another stage: scene `id` goes on the workbench — the copy kept for later if there is one, else the scene as
 * the map has it. One open there already is put away first (asking what becomes of its changes). True when it is open.
 */
export async function prepareStage(id) {
  if (busy) return false;
  if (app.bench && app.bench.sceneId === id) return true;
  const why = benchWhyNot(id);
  if (why) {
    toast(why);
    return false;
  }
  if (app.bench && !(await leaveBench('switch'))) return false;
  busy = true;
  try {
    flushDraft(); // the turn being made stays in this tab (a reload brings it back)
    await settled(); // the changes of the map made so far come first
    const r = await act('benchOpen', { sceneId: id }, 3);
    enter(r.bench);
    expect = { open: true, until: Date.now() + 8000 };
    toast(`“${benchName()}” is on the workbench — ${playerWord()} sees nothing of it until you save it`);
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  } finally {
    busy = false;
  }
}
/** The copy `b` ({ sceneId, scene }) becomes the stage of the Director's tools; their own turn, if it is theirs, waits aside.
 * `again`: it was opened before (a reload, another tab) — what it is compared with to tell whether anything has changed
 * is then the copy it was opened as (the one kept for later, or the scene as the map has it), not the copy as it is now. */
function enter(b, again = false) {
  const live = directing() && myTurn() && app.draft ? { draft: app.draft, undo: stashUndo(), turn: app.S.turn } : null,
    doc = again && docOf(b.sceneId);
  app.bench = { sceneId: b.sceneId, base: keyOf(doc ? benchStart(doc, app.S.camp, (app.S.later || {})[b.sceneId]) : b.scene), live };
  app.draft = normScene(clone(b.scene));
  app.selId = null;
  restoreUndo(null); // Undo starts over, on the copy
  resetGuided();
  benchSaved(); // the story has the copy as it is now
  invalidate('panel', 'prep');
  redraw('chrome');
}

/**
 * Back to Directing: the copy is put away — asked first what becomes of its changes (with none, it just closes).
 * `why`: 'back' (the Director chose to), 'switch' (another stage goes on the workbench), 'end' (one person playing both
 * sides ends the Director's turn from here), 'turn' (the Player ended their turn: then there is no going back to the
 * copy). True when the workbench was put away.
 */
export async function leaveBench(why = 'back') {
  if (!app.bench || busy) return false;
  const how = benchChanged() ? await askBench(why) : 'close';
  if (!how) return false;
  return closeBench(how);
}
/** The question, over everything: Save to campaign / Keep for later / Discard (and, unless the turn has ended, going on
 * working). Resolves with 'save', 'later', 'discard' — or null. */
function askBench(why) {
  return new Promise((done) => {
    const name = benchName(),
      answer = (how) => {
        if (!how) {
          closeOverlay('benchAsk', 'answered');
          return done(null);
        }
        /* the card stays, its buttons off, until the live stage is back (closeBench): the copy is never seen alone */
        for (const b of el.querySelectorAll('button')) b.disabled = true;
        el.setAttribute('aria-busy', 'true');
        done(how);
      };
    const el = openOverlay('benchAsk', {
      modal: true,
      class: 'benchask',
      onEscape: why === 'turn' ? () => {} : () => answer(null),
      onClose: (r) => r !== 'answered' && done(null),
    });
    const choice = (id, label, sub, how, cls = '') =>
      h('button', { id, class: 'mapact ' + cls, onclick: () => answer(how) }, h('b', {}, label), h('small', {}, sub));
    el.replaceChildren(
      h(
        'div',
        { class: 'checkcard benchcard', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'benchAskTitle' },
        h(
          'h2',
          { id: 'benchAskTitle' },
          why === 'turn'
            ? `${playerWord(true)} has ended their turn`
            : why === 'switch'
              ? 'Another stage'
              : why === 'end'
                ? `End ${turnLabel()}`
                : 'Back to Directing',
        ),
        h('p', {}, `Your changes to “${name}”`),
        h(
          'div',
          { class: 'col' },
          choice('benchSave', 'Save to campaign', `“${name}” in this game and in the campaign in your library`, 'save', 'primary'),
          choice('benchLater', 'Keep for later', 'Nothing changes now — open it again whenever you like', 'later'),
          choice('benchDiscard', 'Discard', 'Forget these changes', 'discard', 'danger'),
        ),
        why === 'turn' && h('small', { class: 'dim' }, `Then ${playerWord()}’s turn plays, and yours begins.`),
        why === 'end' && h('small', { class: 'dim' }, 'Then the live stage is back, and your turn is sent as it stands there.'),
        why !== 'turn' && h('button', { id: 'benchStay', class: 'link', onclick: () => answer(null) }, '◀ Keep working on it'),
      ),
    );
    const first = el.querySelector('#benchSave');
    if (first) first.focus({ preventScroll: true });
  });
}
/** The story is told what becomes of the copy ('save', 'later', 'discard', or 'close': nothing changed), then the live
 * stage is back — the turn put aside, or the new turn's. */
async function closeBench(how) {
  const b = app.bench;
  if (!b || busy) return (void closeOverlay('benchAsk', 'answered'), false);
  busy = true;
  const id = b.sceneId,
    name = benchName(),
    scene = copyNow();
  forgetSave(); // what closes it is the copy's last word: nothing more is saved by itself
  try {
    await inOrder(() => act('benchClose', { how, scene }, 3));
  } catch (e) {
    busy = false;
    closeOverlay('benchAsk', 'answered');
    saveDraft(); // still on the workbench: the copy goes on saving itself
    toast(e.message);
    return false;
  }
  if (how === 'save') intoCampaign(id, scene); // the campaign in the library gets what this game got
  expect = { open: false, until: Date.now() + 8000 };
  busy = false;
  backToLive(b);
  closeOverlay('benchAsk', 'answered'); // the question goes in the same frame the live stage is drawn
  if (how === 'save') toast(`“${name}” is saved — in this game, and in your library`);
  else if (how === 'later') toast(`Your changes to “${name}” are kept for later`);
  else if (how === 'discard') toast(`Your changes to “${name}” are discarded`);
  return true;
}
/** The live stage comes back: the Director's turn as it was put aside — or, if the turn moved on meanwhile, the draft
 * of the turn that is now. */
function backToLive(b) {
  app.bench = null;
  const live = b && b.live;
  if (live && live.turn === app.S.turn && myTurn() && app.S.you === 'director') {
    app.draft = live.draft;
    restoreUndo(live.undo);
  } else initDraft();
  app.selId = null;
  resetGuided();
  if (directing()) {
    guidedStart(app.draft);
    talkStart(app.draft); // the Player's own words in a conversation: the turn opens on where they lead
  }
  invalidate('panel', 'prep');
  redraw('chrome');
}
/** Save Scene to Campaign on the workbench: the copy becomes the scene in this game and in the library's campaign, and
 * the workbench stays open (from here on it has nothing unsaved). */
export async function benchIntoCampaign() {
  if (!app.bench || busy) return false;
  const id = app.bench.sceneId,
    name = benchName(),
    scene = copyNow();
  if (!(await flushSave())) return false;
  try {
    await inOrder(() => act('benchSave', { sceneId: id, scene, into: true }, 3));
  } catch (e) {
    toast(e.message);
    return false;
  }
  intoCampaign(id, scene);
  if (app.bench && app.bench.sceneId === id) app.bench.base = keyOf(scene);
  toast(`“${name}” is saved in “${app.S.camp.name}” — in this game, and in your library`);
  return true;
}

/** A copy kept for later: into the campaign ('save': this game's scene and the library's), or forgotten ('discard'). */
export async function useLater(sceneId, how) {
  const later = (app.S.later || {})[sceneId],
    doc = docOf(sceneId);
  if (!later) return false;
  try {
    await inOrder(() => act('laterUse', { sceneId, how }, 3));
  } catch (e) {
    toast(e.message);
    return false;
  }
  if (how === 'save') intoCampaign(sceneId, later.scene);
  if (app.S.later) delete app.S.later[sceneId]; // (the new state is on its way)
  toast(how === 'save' ? `“${doc ? doc.name : 'The scene'}” is saved with the changes kept for later` : 'The changes kept for later are discarded');
  return true;
}

/* ---------- with every state from the story ---------- */
/** The Player ended their turn while the workbench is open: before the turn plays, the Director says what becomes of the
 * copy (the question is a cut of its own: the turn's playback waits for it). */
export function benchAtTurnEnd() {
  if (!app.bench) return;
  app.bench.live = null; // the turn that was put aside is over
  playCut('bench', (done) => {
    (async () => {
      while (app.bench) {
        const how = await askBench('turn');
        if (!how || (await closeBench(how))) break; // (closed some other way: the story was left, or put away elsewhere)
      }
      done();
    })();
    return { hold: true, skip: () => closeOverlay('benchAsk', 'skip') };
  });
}
/** The workbench was put away by the story itself (the story ended, its scene was deleted...): nothing to ask. */
export function benchGone() {
  if (!app.bench) return;
  closeOverlay('benchAsk', 'gone');
  app.bench = null;
  forgetSave();
}
/**
 * After every state: the workbench as the story has it. Opened elsewhere (a reload, another tab) it opens here; put
 * away elsewhere, it is put away here. States that left before this screen's own request was answered are old news.
 */
export function syncBench(s) {
  if (busy || s.you !== 'director') return;
  if (expect && Date.now() < expect.until && expect.open !== !!s.bench) return;
  expect = null;
  if (s.bench && (!app.bench || app.bench.sceneId !== s.bench.sceneId)) {
    if (app.bench) backToLive(app.bench);
    enter(s.bench, true);
    if (s.bench.turnEnded && s.whose === 'director') benchAtTurnEnd(); // the Player's turn ended meanwhile: the question is back
  } else if (!s.bench && app.bench) {
    const b = app.bench;
    benchGone();
    backToLive(b);
  }
}

/* ---------- on the screen ---------- */
let thumb = { key: '', el: null };
/** A small live picture of the real stage, for the banner (drawn as the map draws its scenes). */
export function liveThumb() {
  const sc = app.S.scene,
    key = JSON.stringify([app.code, sc.backdrop, sc.level, sc.entities, sc.drawing, sc.dark, sc.weather]);
  if (thumb.key !== key) {
    if (thumb.el) dropStage(thumb.el);
    const el = h('div', { class: 'stage thumb benchthumb' });
    renderStage(el, { ...sc, narration: '', action: '', ask: null, exits: [] }, { code: app.code, names: app.S.names, seeHidden: true });
    thumb = { key, el };
  }
  return thumb.el;
}
/** The footer while the workbench is open: the way back to the live stage. One person playing both sides, whose
 * Director's turn waits aside, can end that turn from here too (`end`: { label, send }, story/player.js): asked first
 * what becomes of the changes, like going back (DESIGN-C 3.8). */
export function benchFoot(end) {
  const own = !!end && isHotseat() && !!app.bench && !!app.bench.live;
  return [
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'benchBack2',
          class: 'go primary grow',
          title: 'The live stage again — you are asked first what becomes of the changes made here',
          onclick: () => leaveBench('back'),
        },
        '◀ Back to Directing',
      ),
      own &&
        h(
          'button',
          {
            id: 'benchEnd',
            class: 'go alt grow',
            title: 'You are asked first what becomes of the changes made here; then your turn is sent from the live stage',
            onclick: async () => {
              if ((await leaveBench('end')) && myTurn() && app.S.you === 'director') end.send();
            },
          },
          end.label,
        ),
    ),
  ];
}
