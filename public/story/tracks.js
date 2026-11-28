/* Recorded moves in the Director's step: draft.tracks holds, for each thing that moves, [ms, x, y, ms, x, y, ...].
 * A thing's moves follow each other within a step; different things move at the same time. */
import { clamp, r3, toast } from '../core/dom.js';
import { app } from '../core/state.js';

/** The longest a step lasts, in milliseconds. */
export const STEP_MS = 10000;

export function dropTrack(id) {
  app.draft.tracks = app.draft.tracks.filter((t) => t.id !== id);
}
/** When this thing's moves in the step end (0: it does not move yet). */
export function trackEnd(id) {
  const t = app.draft.tracks.find((x) => x.id === id);
  return t ? t.pts[t.pts.length - 3] : 0;
}
/** Keep a recorded move: after the thing's earlier ones, or instead of them if it starts before they end. */
export function storeTrack(id, off, pts) {
  const old = app.draft.tracks.find((x) => x.id === id);
  if (old && old.pts[old.pts.length - 3] <= off) old.pts.push(...pts);
  else {
    dropTrack(id);
    app.draft.tracks.push({ id, pts });
  }
}
/** A ready-made move: steps are [milliseconds, x, y]. It follows that thing's earlier moves in this step. */
export function autoTrack(e, steps) {
  const off = trackEnd(e.id);
  let t = off;
  const pts = [off, r3(e.x), r3(e.y)];
  for (const [dt, x, y] of steps) {
    t += dt;
    if (t > STEP_MS) break;
    pts.push(Math.round(t), r3(clamp(x, 0, 1)), r3(clamp(y, 0.08, 1)));
  }
  if (pts.length < 6) {
    toast('This one already moves for the full 10 seconds of the step');
    return false;
  }
  storeTrack(e.id, off, pts);
  e.x = pts[pts.length - 2];
  e.y = pts[pts.length - 1];
  return true;
}
