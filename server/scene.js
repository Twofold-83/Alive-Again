/* What the server accepts as a scene: every field a client sends is checked and cut to size by the shared
 * scene schema (public/shared/scene-schema.js); here are the server's own parts — the die, the prepared scenes on the
 * map, and how long a turn takes to watch. */
import crypto from 'node:crypto';
import * as T from '../public/shared/cut-timing.js';
import { cleanScene } from '../public/shared/scene-schema.js';
import { newScene } from '../public/shared/scene-model.js';
import { MAX_SCENES } from '../public/shared/limits.js';
import { arr, num, r3, str, uid } from './util.js';

export { cleanScene, cleanFeel, cleanPose, cleanTrackPts } from '../public/shared/scene-schema.js';

export function rollDie(sides) {
  return [6, 20].includes(sides) ? { sides, value: 1 + crypto.randomInt(sides) } : null;
}

/** The Director's prepared scenes, for the map: each a place without the telling of a turn (no steps). */
export function cleanMapScenes(list) {
  const seen = new Set();
  return arr(list)
    .slice(0, MAX_SCENES)
    .filter((x) => x && typeof x === 'object' && x.scene && typeof x.scene === 'object')
    .map((x) => {
      let id = str(x.id, 24) || uid();
      if (seen.has(id)) id = uid();
      seen.add(id);
      return {
        id,
        name: str(x.name, 40) || 'Untitled scene',
        mx: r3(num(x.mx, 0, 1, 0.5)),
        my: r3(num(x.my, 0, 1, 0.5)),
        scene: cleanScene(x.scene, newScene(), true),
      };
    });
}

/* How long the other side will be watching this turn play out, so it is not charged to their clock (the numbers are
 * the browser's own, shared/cut-timing.js). */
export function cutEstimate(scene, before, by) {
  let total = 0,
    prev = before;
  for (const sc of [...(scene.steps || []), scene]) {
    const old = new Map((prev ? prev.entities : []).map((e) => [e.id, e.say]));
    let ms = T.STEP_MS;
    if (by === 'director' && before && prev === before) ms += T.LEAD_MS;
    for (const t of sc.tracks) ms = Math.max(ms, T.TRACK_TAIL_MS + t.pts[t.pts.length - 3]);
    for (const e of sc.entities) if (e.say && old.get(e.id) !== e.say) ms += T.sayMs(e.say.length);
    if (sc.narration && !(prev && prev.narration === sc.narration)) ms += T.narrationMs(sc.narration.length);
    if (sc.card) ms += T.CARD_MS + T.CARD_GAP_MS;
    if (sc.travel) ms += T.TRAVEL_MS;
    if (sc.award) ms += T.AWARD_MS;
    if (sc.levelup) ms += T.LEVELUP_MS;
    if (sc.roll && !(sc.answer && sc.answer.kind === 'roll')) ms += T.DICE_MS; // a roll the Director asked for was shown to the Player as it fell
    /* what the Player did is typed out for the Director, with what clickable things answered */
    let told = (sc.action || '').length + (sc.point ? T.TOLD_THING : 0) + (sc.target || sc.use ? T.TOLD_THING : 0);
    for (const r of sc.reacted || []) {
      const e = sc.entities.find((x) => x.id === r.id),
        re = e && e.active && e.active.re && e.active.re[r.verb];
      told += T.TOLD_THING + (re && re.text ? re.text.length : 0);
    }
    if (told) ms += T.toldMs(told);
    total += ms;
    prev = sc;
  }
  return Math.min(total, T.MAX_CUT_MS);
}
