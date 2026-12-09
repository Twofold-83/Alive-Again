/* The Director's turn is a list of steps. draft.steps holds the finished ones (the scene as it stood at the end of
 * each); the draft itself is the step being worked on. Everything done within one step plays at the same time; the
 * next step plays after it. */
import { clone, toast } from '../core/dom.js';
import { stepFields, playerFields, endStep } from '../shared/scene-model.js';
import { SCENE } from '../shared/scene-schema.js';
import { MAX_STEPS } from '../shared/limits.js';
import { app } from '../core/state.js';
import { freshDraft, rebuild, selectNone } from './draft.js';

export const ONE_STEP = stepFields(); // belongs to the step that made it
export const PLAYERS = { ...playerFields(), roll: null }; // the Player's last turn: shown while editing, never sent back

/** What a new step inherits from the one before: speech, narration (one per step) and one-off animations are over,
 * short-lived effects are gone. */
function carry(d) {
  return endStep(d, { lines: 'all', narration: true, once: true, temp: true });
}
/** A step as it is kept and sent: without what the Player did last turn and the turn's own bookkeeping. */
function asFrame(d) {
  const f = Object.assign(clone(d), PLAYERS, { steps: [] });
  delete f.rollWant;
  delete f.said;
  delete f.heroTrack;
  return f;
}
function sameLook(a, b) {
  return JSON.stringify({ ...a, ...ONE_STEP, steps: 0 }) === JSON.stringify({ ...b, ...ONE_STEP, steps: 0 });
}
export function stepEmpty() {
  const f = asFrame(app.draft),
    base = asFrame(stepStart());
  return (
    sameLook(f, base) && !f.tracks.length && !f.burst && !f.sfx && !f.card && !f.letter && !f.travel && !f.award && !f.levelup && !f.floats.length
  );
}
/** The scene as the current step found it. */
function stepStart() {
  if (!app.draft.steps.length) return freshDraft();
  const keep = {};
  for (const k of [...Object.keys(PLAYERS), 'said', 'rollWant']) keep[k] = app.draft[k];
  return { ...carry(clone(app.draft.steps[app.draft.steps.length - 1])), ...keep, steps: clone(app.draft.steps) };
}
export function nextStep() {
  if (stepEmpty()) return toast('Nothing has happened in this step yet');
  if (app.draft.steps.length >= MAX_STEPS - 1) return toast('That is a very long turn — end it and continue next turn');
  app.draft.steps.push(asFrame(app.draft));
  carry(app.draft);
  selectNone();
  rebuild();
}
export function resetStep() {
  app.draft = stepStart();
  selectNone();
  rebuild();
}
export function clearSteps() {
  app.draft = freshDraft();
  selectNone();
  rebuild();
}
/** Go back to an earlier step: it becomes the one being worked on, later ones are dropped. */
export function gotoStep(i) {
  const f = app.draft.steps[i],
    d = app.draft;
  app.draft = {
    ...clone(f),
    action: d.action,
    target: d.target,
    use: d.use,
    roll: d.roll,
    said: d.said,
    rollWant: d.rollWant,
    steps: clone(d.steps.slice(0, i)),
  };
  selectNone();
  rebuild();
}
/** What is sent when the Director ends the turn. An untouched last step is dropped. */
export function finalScene() {
  const steps = clone(app.draft.steps),
    cur = asFrame(app.draft);
  if (steps.length && stepEmpty()) return { ...steps.pop(), steps, rollWant: app.draft.rollWant };
  return { ...cur, steps, rollWant: app.draft.rollWant };
}

/* ---------- cut scenes: the steps of a turn, kept to be played in another (the shelf: story/prep.js) ---------- */
/** The steps of this turn as they stand, the one being made last — or none, when nothing has happened in it yet. */
export function turnFrames() {
  if (!app.draft.steps.length && stepEmpty()) return [];
  const { steps, ...last } = finalScene();
  return [...steps, last].map((f) => ({ ...asFrame(f), rollWant: undefined }));
}
/* what a cut scene brings: how the place looks, who is on it and what happens there — never the hero's sheet, what
   the Player did or is asked, where the story is on the map, points, an ending */
const NOT_CUT = ['sceneId', 'exits', 'start', 'steps', 'heroId', 'award', 'levelup', 'ending', 'travel'],
  CUT_KEYS = SCENE.filter((f) => ['place', 'step', 'telling', 'cast'].includes(f.life) && !NOT_CUT.includes(f.key)).map((f) => f.key);
/**
 * A cut scene plays in this turn: what was being made becomes a step, the cut scene's steps come after it, and then
 * the stage is as it was before them (`stay`: as the cut scene left it). Its hero is this story's hero. False (and a
 * word why) when the turn has no room.
 */
export function playCut(frames, stay) {
  const d = app.draft;
  if (d.steps.length + frames.length + 2 > MAX_STEPS) return void toast('This turn is too long for it — end the turn and play it in the next');
  if (!stepEmpty()) {
    d.steps.push(asFrame(d));
    carry(d);
  }
  const home = clone(d),
    me = home.entities.find((e) => e.id === home.heroId);
  const fit = (f) => {
    let g = clone(f);
    if (me && g.heroId && g.heroId !== home.heroId)
      g = JSON.parse(JSON.stringify(g).split(JSON.stringify(g.heroId)).join(JSON.stringify(home.heroId)));
    const it = me && g.entities.find((e) => e.id === home.heroId);
    if (it) it.asset = me.asset; // whoever the hero was when it was made: here it is this story's hero
    const out = clone(home);
    for (const k of CUT_KEYS) if (g[k] !== undefined) out[k] = g[k];
    return Object.assign(asFrame(out), { exits: [] }); // (the ways out of this place are not part of what is shown)
  };
  const steps = [...d.steps, ...frames.map(fit)];
  if (stay) {
    const keep = {};
    for (const k of [...Object.keys(PLAYERS), 'said', 'rollWant']) keep[k] = d[k];
    app.draft = { ...carry(clone(steps[steps.length - 1])), exits: clone(home.exits), ...keep, steps };
  } else app.draft = { ...home, steps };
  selectNone();
  rebuild();
  return true;
}
