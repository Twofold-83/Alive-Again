/* Who may know what. The Director sees the whole story; the Player is sent only what the Player may know — no
 * invisible things, no plan of the Director's, no close-up nothing opens. Every copy of the story that goes out
 * (the live state, the history) passes through redactFor. */
import { playerView } from '../public/shared/scene-model.js';
import { closeupForPlayer } from '../public/shared/closeups.js';

/** Holds the Director's seat: the Director, or the one person playing both sides (whoever's turn it is). */
export function isDirector(room, who) {
  return who.role === 'director' || (!!room.hotseat && !!who.token && who.token === room.tokens.director);
}
/** Sees the whole story: the Director — and, in a story one person plays alone, everybody watching it with them. */
const seesAll = (room, role) => role === 'director' || !!room.hotseat;

/** The story as `role` (director, player or spectator) may know it: its scenes, the battle's last round, the
 * close-ups and prepared scenes. */
export function redactFor(room, role) {
  const all = seesAll(room, role),
    scene = (sc) => (all || !sc ? sc : playerView(sc)),
    before = room.history.length > 1 ? room.history[room.history.length - 2].scene : null;
  return {
    scene: all ? room.scene : inspectable(room, playerView(room.scene)),
    before: scene(before),
    fight: !room.fight || all ? room.fight || null : fightForPlayer(room.fight), // the latest round of a battle (or a line spoken in it): { n, before, events }
    closeups: all ? room.closeups || [] : playerCloseups(room),
    scenes: all ? room.scenes || [] : undefined, // the map is the Director's
    rpg: !room.rpg || all || room.rpg.phase !== 'build' ? room.rpg || null : { ...room.rpg, def: null }, // the hero sees the castle when the gates open
    history: () => (all ? room.history : room.history.map((h) => ({ ...h, scene: playerView(h.scene) }))),
  };
}

/** A close-up the Player is to investigate that does not exist (yet) is not shown. */
function inspectable(room, sc) {
  return sc.inspect && !(room.closeups || []).some((c) => c.id === sc.inspect.id) ? { ...sc, inspect: null } : sc;
}
/** The close-ups the Player may see: the one they investigate, and those a thing on the stage opens. */
function playerCloseups(room) {
  const want = new Set(),
    sc = room.scene;
  if (sc.inspect) want.add(sc.inspect.id);
  for (const e of sc.entities)
    if (e.active && e.active.re && !e.hidden) for (const r of Object.values(e.active.re)) if (r.closeup) want.add(r.closeup);
  return (room.closeups || []).filter((c) => want.has(c.id)).map(closeupForPlayer);
}
/** A round of a battle as the Player may watch it: nothing said by someone they cannot see (and if that was all, nothing). */
function fightForPlayer(f) {
  const hid = new Set(f.before.entities.filter((e) => e.hidden).map((e) => e.id)),
    events = f.events.filter((e) => !hid.has(e.who));
  return events.length ? { ...f, before: playerView(f.before), events } : null;
}
