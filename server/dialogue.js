/* Dialogue trees on the server (the model is public/shared/dialogue.js): the Director keeps them with the campaign,
 * the Player is sent those of the beings they can meet, and a Player's turn carries the conversation they held. */
import { fail } from './util.js';
import { cleanDialogue, treeOf, nodeOf, treesOnStage, treeForPlayer, replayTalk, offered } from '../public/shared/dialogue.js';
import { varValue, setVar } from '../public/shared/campaign.js';

/** The Director's dialogue trees: { list }. Kept with the campaign at once (like close-ups); a conversation whose line
 * is gone ends. */
export function actDialogue(room, body) {
  if (!room.camp) throw fail(400, 'Dungeon mode keeps its own game');
  room.camp.dialogue = cleanDialogue(body.list);
  Object.assign(room.camp, { rev: room.camp.rev + 1, at: Date.now() });
  for (const sc of [room.scene, ...room.scene.steps]) if (sc.talk && !nodeOf(treeOf(room.camp.dialogue, sc.talk.tree), sc.talk.node)) sc.talk = null;
  return { ok: true };
}

/** The trees the Player may know: those the beings on their stage open, and the one they are talking in — whole, so
 * a choice moves on at once, but without the Director's notes. */
export function playerDialogue(room) {
  const want = treesOnStage(room.scene),
    defs = (room.camp && room.camp.vars) || [],
    offer = (a) => offered(a, defs, (id) => varValue(room.scene, id, defs)), // as things stand now
    shows = (id) => defs.some((v) => v.id === id && v.show); // what an answer changes in a variable they are shown, they see at once
  return ((room.camp && room.camp.dialogue) || []).filter((t) => want.has(t.id)).map((t) => treeForPlayer(t, offer, shows));
}

/** The Player ends a turn: the conversation they held is taken again from where it stood (shared/dialogue.js). */
export function applyTalk(room, sc, body) {
  const defs = (room.camp && room.camp.vars) || [],
    began = { vars: { ...(sc.vars || {}) } }; // the answers on offer were those of the start of the turn
  const vars = { defs, start: (id) => varValue(began, id, defs), now: (id) => varValue(sc, id, defs), set: (id, v) => setVar(sc, id, v, defs) };
  const { talk, told } = replayTalk((room.camp && room.camp.dialogue) || [], sc, body.talked, vars);
  sc.talk = talk;
  sc.talked = told;
}
