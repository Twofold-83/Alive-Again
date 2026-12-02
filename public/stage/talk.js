/*
 * Talk on the stage: speech bubbles, the narration strip, the Director's die in it. A line belongs to the moment it
 * was spoken in. A played turn shows every line in turn (stage/playback.js, stage/fight.js); once it has played, or
 * was skipped, the stage keeps none of them. The record stays where it is read again: the Director's told card and
 * the recap in the side panel, the story so far.
 *
 * Outside a played turn the stage shows only what is being written right now, by whoever's turn it is:
 *   'hero'      the Player's own turn: the hero's line as they type it (the line of what they do is their own too)
 *   'director'  the Director's own turn: the lines and the narration of the step being made
 *   ''          anyone waiting or watching: no talk at all
 */

/** The scene as the stage shows it outside a played turn: talk that is not being written right now is left out. */
export function quietStage(scene, writer) {
  if (writer === 'director') return scene;
  const keep = (e) => writer === 'hero' && e.id === scene.heroId,
    dieOnly = scene.roll && scene.roll.by === 'director';
  if (!scene.narration && !dieOnly && !scene.entities.some((e) => e.say && !keep(e))) return scene; // nothing to take down: no copy
  return {
    ...scene,
    narration: '',
    roll: dieOnly ? null : scene.roll,
    entities: scene.entities.map((e) => (e.say && !keep(e) ? { ...e, say: '' } : e)),
  };
}
