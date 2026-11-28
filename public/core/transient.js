/* What of a scene lasts only a moment. A step's lines and one-off animations, the Player's moves of last turn,
 * the turn's own bookkeeping: each place that keeps or carries a scene on drops some of these. */
import { stepFields, playerFields } from '../shared/scene-model.js';

/**
 * Take the short-lived parts out of `scene` (changed in place, and returned):
 *   lines   (default on)  what everybody says and their one-off animation; with `emote` their emote too
 *   temp    things that were only there for one step
 *   step    what belongs to the step that made it (sounds, cards, bursts, moves...)
 *   player  what the Player did last turn (shown while editing, never sent back)
 *   turn    the turn's bookkeeping: its earlier steps, the roll wanted, the Player's words, the hero's walk
 */
export function stripTransient(scene, o = {}) {
  if (o.temp) scene.entities = scene.entities.filter((e) => !e.temp);
  if (o.lines !== false)
    for (const e of scene.entities) {
      e.say = '';
      e.once = '';
      if (o.emote) e.emote = '';
    }
  if (o.step) Object.assign(scene, stepFields());
  if (o.player) Object.assign(scene, playerFields(), { roll: null });
  if (o.turn) {
    scene.steps = [];
    delete scene.rollWant;
    delete scene.said;
    delete scene.heroTrack;
  }
  return scene;
}
