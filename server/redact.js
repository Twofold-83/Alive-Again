/* Who may know what. The Director sees the whole story; the Player is sent only what the Player may know — no
 * invisible things, no plan of the Director's, no close-up nothing opens. Every copy of the story that goes out
 * (the live state, the history) passes through redactFor. */
import { playerView } from '../public/shared/scene-model.js';
import { closeupForPlayer } from '../public/shared/closeups.js';
import { playerDialogue } from './dialogue.js';

/** Holds the Director's seat: the Director, or the one person playing both sides (whoever's turn it is). */
export function isDirector(room, who) {
  return who.role === 'director' || (!!room.hotseat && !!who.token && who.token === room.tokens.director);
}
/** Sees the whole story: the Director — and, in a story one person plays alone, everybody watching it with them. */
const seesAll = (room, role) => role === 'director' || !!room.hotseat;

/** The story as `role` (director, player or spectator) may know it: its scenes, the battle's last round, the
 * close-ups, prepared scenes and the campaign. Of the campaign's variables the Player knows the values of those
 * shown to them. */
export function redactFor(room, role) {
  const all = seesAll(room, role),
    shown = new Set(((room.camp && room.camp.vars) || []).filter((v) => v.show).map((v) => v.id)),
    view = (sc) => playerView(sc, shown),
    scene = (sc) => (all || !sc ? sc : view(sc)),
    before = room.history.length > 1 ? room.history[room.history.length - 2].scene : null;
  return {
    scene: all ? room.scene : inspectable(room, view(room.scene)),
    before: scene(before),
    fight: !room.fight || all ? room.fight || null : fightForPlayer(room.fight, view), // the latest round of a battle (or a line spoken in it): { n, before, events }
    closeups: all ? room.closeups || [] : playerCloseups(room),
    dialogue: all ? (room.camp && room.camp.dialogue) || [] : playerDialogue(room), // the trees of the beings they can meet
    scenes: all ? room.scenes || [] : undefined, // the map is the Director's
    camp: all ? room.camp || null : undefined, // so is the campaign as a whole
    bench: all ? room.bench || null : undefined, // and the stage on the workbench, and the copies kept for later
    later: all ? room.later || {} : undefined,
    /* the variables the Player is shown: what they are called, and their starting values (their values now are in the
       scene); the Director has them all in the campaign. One person playing both sides (or trying a campaign out) is
       shown them on the Player's turns, as a Player would be */
    varsShown:
      role === 'director'
        ? undefined
        : ((room.camp && room.camp.vars) || []).filter((v) => v.show).map(({ id, name, kind, value }) => ({ id, name, kind, value })),
    rpg: !room.rpg || all || room.rpg.phase !== 'build' ? room.rpg || null : { ...room.rpg, def: null }, // the hero sees the castle when the gates open
    history: () => (all ? room.history : room.history.map((h) => ({ ...h, scene: view(h.scene) }))),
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
function fightForPlayer(f, view) {
  const hid = new Set(f.before.entities.filter((e) => e.hidden).map((e) => e.id)),
    events = f.events.filter((e) => !hid.has(e.who));
  return events.length ? { ...f, before: view(f.before), events } : null;
}
