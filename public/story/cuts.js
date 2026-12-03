/* What plays on the main stage, one thing at a time: the turn that just happened, the Director's preview, a round of
 * a battle. Whatever comes in while something plays waits for it; when a cut ends (or is skipped) the next one
 * starts. app.cut is the one playing now ({ kind, skip }), so "is something playing?" stays one question. */
import { app } from '../core/state.js';

const waiting = []; // { kind, start(done) -> { skip }, after(more) }
let redraw = () => {};
let quiet = 0; // while > 0, ending a cut draws nothing: whoever skipped it draws once afterwards

/** Who draws the screen when a cut ends (story/view.js render). */
export function onCutsIdle(fn) {
  redraw = fn;
}

/**
 * Play a cut when the stage is free. start(done) starts it and returns its { skip }; done must be called when it
 * ends. after(more) runs when it has ended — `more` says whether another cut is about to start.
 */
export function playCut(kind, start, after) {
  waiting.push({ kind, start, after });
  next();
}
export const cutWaiting = (kind) => waiting.some((c) => !kind || c.kind === kind);

function next() {
  if (app.cut || !waiting.length) return;
  const c = waiting.shift();
  let over = false,
    handle = null;
  const me = {
    kind: c.kind,
    skip: () => {
      if (handle) handle.skip();
      finished(); // a cut that did not report its end has ended all the same
    },
  };
  const finished = () => {
    if (over) return;
    over = true;
    if (app.cut === me) app.cut = null;
    if (c.after) c.after(waiting.length > 0);
    next();
    if (!quiet) redraw();
  };
  app.cut = me;
  try {
    handle = c.start(finished);
    if (handle && handle.hold && !over) me.hold = true; // it waits for an answer: a press on the stage does not skip it
  } catch (e) {
    finished(); // a cut that could not start must not hold the stage
    throw e;
  }
}

/** Skip what is playing; the next waiting cut starts. With `hush`, nothing is drawn — the caller draws. A cut that waits
 * for the Director (a question, the story covered by the Campaign Overview) is not skipped: only a new turn ends it. */
export function skipCut(hush) {
  if (!app.cut || app.cut.hold) return;
  quiet += hush ? 1 : 0;
  try {
    app.cut.skip();
  } finally {
    quiet -= hush ? 1 : 0;
  }
}

/** Everything so far is old news (a new turn came, or the story was left): skip what plays, drop what waits. */
export function clearCuts() {
  waiting.length = 0;
  quiet++;
  try {
    while (app.cut) app.cut.skip();
  } finally {
    quiet--;
  }
}
