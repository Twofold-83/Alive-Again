/* The Director's turn is a list of steps. draft.steps holds the finished ones (the scene as it stood at the end of
 * each); the draft itself is the step being worked on. Everything done within one step plays at the same time; the
 * next step plays after it. */
import { clone, toast } from '../core/dom.js';
import { stepFields, playerFields, endStep } from '../shared/scene-model.js';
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
  return sameLook(f, base) && !f.tracks.length && !f.burst && !f.sfx && !f.card && !f.travel && !f.award && !f.levelup && !f.floats.length;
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
