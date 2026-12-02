/* How a tied thing sits on what carries it, as the Director places it: dragged on the stage, clicked on the carrier,
 * chosen from the ways of holding (shared/scene-model.js HOLDS), nudged, turned, sized, mirrored. A thing in a paper
 * doll's hand is measured from the hand in the arm's own frame (core/dolls.js); a thing in the hand of any other
 * figure from that hand (core/geom.js plainHand); anything else from the carrier's foot.
 * The stage draws a tied thing inside its carrier (stage/render.js), so whatever is set here is seen at once. */
import { isDoll, heldAt, holdAt } from '../core/dolls.js';
import { clamp, r3 } from '../core/dom.js';
import { HELD_DROP, UNITS_TALL, tallU, spritePx, widthToHeight, plainHand } from '../core/geom.js';
import { holdTie } from '../shared/scene-model.js';

/** Held in a hand of a paper doll (rather than carried on its body, or by something else). */
export const inHand = (par, e) => !!(e.tie && e.tie.hand && isDoll(par.asset));

/** Where a tied thing is measured from: the hand of a figure that is not a paper doll, else the carrier's foot. */
function origin(par, e) {
  if (!e.tie.hand) return { x: par.x, y: par.y };
  const hp = plainHand(par, e.tie.hand, !!par.flip);
  return { x: hp.x, y: hp.y + HELD_DROP * e.scale };
}
/** Where the foot of a tied thing is on the stage, while the Director works (a carrier is mirrored only when flipped). */
export function tiedAt(par, e) {
  if (inHand(par, e)) return heldAt(par, e, !!par.flip);
  const o = origin(par, e);
  return { x: o.x + e.tie.dx * par.scale * (par.flip ? -1 : 1), y: o.y + e.tie.dy * par.scale };
}
/** Tie `e` so that its foot comes to the point p of the stage. */
export function tieAt(par, e, p) {
  const o = origin(par, e),
    t = inHand(par, e) ? holdAt(par, e, p, !!par.flip) : { dx: ((p.x - o.x) / par.scale) * (par.flip ? -1 : 1), dy: (p.y - o.y) / par.scale };
  e.tie.dx = r3(clamp(t.dx, -1, 1));
  e.tie.dy = r3(clamp(t.dy, -1, 1));
}
/** Move a tied thing on the screen by (ux, uy) pixels of the carrier's picture. */
export function nudgeTie(par, e, ux, uy) {
  const at = tiedAt(par, e),
    k = spritePx(par.scale || 1);
  tieAt(par, e, { x: at.x + ux * k, y: at.y + widthToHeight(uy * k) });
}
/** Hold `e` the way `how` (one of HOLDS): where it sits in the hand and how it is turned. */
export function holdAs(par, e, how) {
  const t = holdTie(how, e.tie.hand);
  if (how === 'hang') t.dy = r3(Math.max(0, (0.9 * tallU(e)) / UNITS_TALL - HELD_DROP * e.scale) / par.scale); // its top at the hand
  Object.assign(e.tie, { dx: t.dx, dy: t.dy, front: t.front });
  e.rot = t.rot;
  e.flip = false;
}
/** As it was first tied: in a hand, upright; on anything else, just in front of it. */
export function resetTie(par, e) {
  if (e.tie.hand) return holdAs(par, e, 'upright');
  Object.assign(e.tie, { dx: 0.05, dy: -0.02, front: true });
  e.rot = 0;
  e.flip = false;
}
