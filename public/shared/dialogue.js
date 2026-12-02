/*
 * Dialogue trees: what a being says, and the answers the Player may choose from. Shared by the browser and the server.
 *
 * The trees belong to the campaign (room.camp.dialogue, cleaned here; saved games and campaigns carry them):
 *   { id, name, speaker (the being it belongs to: a thing on a stage, or ''), start (a node's id), nodes: [node] }
 *   node   = { id, line (what the being says), answers: [{ id, text, to: a node's id | 'end' }],
 *             free (the Player may also answer in their own words), note (the Director's own, never sent to the Player) }
 * A being opens a tree when the Player does what one of its reactions says (entity.active.re[verb].dialogue = tree id),
 * within reach like any clickable thing.
 *
 * The conversation going on lives on the stage: scene.talk = { tree, node, with, said } — the line the Player is
 * answering (node), who says it (with: a thing on the stage) and, once the Player answered in their own words, those
 * words (said), for the Director to decide where they lead. A pre-set answer moves on at once, without the turn
 * changing; the Player's turn carries every step taken (talk steps), and the server takes them again from where the
 * conversation stood (replayTalk) — what was said becomes scene.talked, the record the Director is told.
 *   steps:  { t, open: thing id }   the Player talked to that being: its tree starts
 *           { t, n, a: answer id }   at node n, a pre-set answer
 *           { t, n, say: words }     at node n (a free one), their own words: the turn goes to the Director
 *           { t, n, leave: true }    they left the conversation
 *   record: { t, who, open: true, a }  |  { t, who, q, a }  |  { t, who, q, end: true }  |  { t, who, q, free: true }
 *           |  { t, who, left: true }      (q: what the hero said, a: the line it led to, who: the being's name)
 *
 * The campaign's variables (shared/campaign.js): an answer may be offered only while one holds (need) and may change
 * one (set), both { v: the variable's id, val }. For a number: "at least val" and "changes by val" (val may be below
 * zero); for a yes-no or a text: "is val" and "becomes val". Conditions are read as things stood when the turn began
 * (the Player is sent only the answers on offer, never the variables), and the changes are made when the turn is sent.
 */
import { str, arr, uid, okId } from './clean.js';

export const MAX_TREES = 30; // dialogue trees in a campaign
export const MAX_NODES = 40; // lines in one tree
export const MAX_ANSWERS = 6; // answers to one line
export const LINE_LEN = 300;
export const ANSWER_LEN = 120;
export const SAY_LEN = 200; // what the Player may say in their own words
const NOTE_LEN = 200;
/** A condition or a change on one of the campaign's variables: { v, val }, or null. */
function cleanVarRef(x) {
  if (!x || typeof x !== 'object' || !okId(x.v)) return null;
  const val =
    typeof x.val === 'boolean'
      ? x.val
      : typeof x.val === 'number' && Number.isFinite(x.val)
        ? Math.max(-999999, Math.min(999999, Math.round(x.val)))
        : str(x.val, 60);
  return { v: x.v, val };
}
const MAX_STEPS = 60; // talk steps in one turn
/** Where an answer leads when it ends the conversation. */
export const END = 'end';

/* ---------- making them ---------- */
export const newAnswer = (props = {}) => ({ id: uid(), text: '', to: END, ...props });
export const newNode = (props = {}) => ({ id: uid(), line: '', answers: [], free: false, note: '', ...props });
export function newTree(props = {}) {
  const first = newNode();
  return { id: uid(), name: 'Conversation', speaker: '', start: first.id, nodes: [first], ...props };
}

/* ---------- checking what is sent ---------- */
function cleanTree(t) {
  if (!t || typeof t !== 'object' || !okId(t.id)) return null;
  const seen = new Set();
  const nodes = arr(t.nodes)
    .filter((n) => n && typeof n === 'object' && okId(n.id) && n.id !== END && !seen.has(n.id) && seen.add(n.id))
    .slice(0, MAX_NODES);
  if (!nodes.length) nodes.push(newNode()); // a tree always has a line to start from
  const ids = new Set(nodes.map((n) => n.id));
  return {
    id: t.id,
    name: str(t.name, 40) || 'Conversation',
    speaker: okId(t.speaker) ? t.speaker : '',
    start: ids.has(t.start) ? t.start : nodes[0].id,
    nodes: nodes.map((n) => {
      const used = new Set();
      return {
        id: n.id,
        line: str(n.line, LINE_LEN),
        answers: arr(n.answers)
          .filter((a) => a && typeof a === 'object' && okId(a.id) && !used.has(a.id) && used.add(a.id))
          .slice(0, MAX_ANSWERS)
          .map((a) => {
            const need = cleanVarRef(a.need),
              set = cleanVarRef(a.set);
            return { id: a.id, text: str(a.text, ANSWER_LEN), to: ids.has(a.to) ? a.to : END, ...(need ? { need } : {}), ...(set ? { set } : {}) }; // a dangling link ends it
          }),
        free: !!n.free,
        note: str(n.note, NOTE_LEN),
      };
    }),
  };
}
/** Whatever is sent becomes the campaign's valid dialogue trees: ids unique, sizes kept, every link pointing somewhere. */
export function cleanDialogue(list) {
  const seen = new Set();
  return arr(list)
    .map(cleanTree)
    .filter((t) => t && !seen.has(t.id) && seen.add(t.id))
    .slice(0, MAX_TREES);
}
/** The conversation going on (scene.talk), or null. */
export function cleanTalk(v) {
  if (!v || typeof v !== 'object' || !okId(v.tree) || !okId(v.node)) return null;
  return { tree: v.tree, node: v.node, with: okId(v.with) ? v.with : '', said: str(v.said, SAY_LEN) };
}

/* ---------- reading them ---------- */
export const treeOf = (trees, id) => arr(trees).find((t) => t.id === id) || null;
export const nodeOf = (tree, id) => (tree && tree.nodes.find((n) => n.id === id)) || null;
/** The tree a thing opens for this action (or for any, without one), or ''. */
export function treeOfThing(e, verb) {
  const re = (e && e.active && e.active.re) || {};
  if (verb) return (re[verb] && re[verb].dialogue) || '';
  for (const r of Object.values(re)) if (r && r.dialogue) return r.dialogue;
  return '';
}
/** Does this thing open that tree (by any of its reactions)? */
export const opensTree = (e, id) => !!(e && e.active && e.active.re && Object.values(e.active.re).some((r) => r && r.dialogue === id));
/** The trees the Player may meet on this stage: those its visible things open, and the conversation going on. */
export function treesOnStage(scene) {
  const want = new Set();
  if (scene.talk) want.add(scene.talk.tree);
  for (const e of scene.entities)
    if (!e.hidden && e.active && e.active.re) for (const r of Object.values(e.active.re)) if (r && r.dialogue) want.add(r.dialogue);
  return want;
}
/** A tree as the Player is sent it: whole (they choose at once), but without the Director's notes — and, where the
 * campaign's variables decide, only the answers on offer now, without what they ask or change (offer(answer)). */
export const treeForPlayer = (t, offer = () => true, shows = () => false) => ({
  ...t,
  nodes: t.nodes.map((n) => ({
    ...n,
    note: '',
    answers: n.answers.filter(offer).map((a) => ({ id: a.id, text: a.text, to: a.to, ...(a.set && shows(a.set.v) ? { set: a.set } : {}) })), // a change of a variable they see
  })),
});
/** Lines that lead to `id`: [{ node, answer }]. */
export const linksTo = (tree, id) => tree.nodes.flatMap((n) => n.answers.filter((a) => a.to === id).map((a) => ({ node: n, answer: a })));

/* ---------- the campaign's variables in a conversation ---------- */
const asNum = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0);
const asFlag = (v) => v === true || v === 'true';
/** Is the answer on offer, with these values (value(id)) of the campaign's variables (defs: [{ id, kind }])? A variable
 * that is gone sets no condition. */
export function offered(a, defs, value) {
  const d = a.need && arr(defs).find((x) => x.id === a.need.v);
  if (!d) return true;
  const now = value(d.id);
  if (d.kind === 'num') return asNum(now) >= asNum(a.need.val);
  if (d.kind === 'flag') return asFlag(now) === asFlag(a.need.val);
  return (
    String(now ?? '')
      .trim()
      .toLowerCase() === String(a.need.val).trim().toLowerCase()
  );
}
/** What the answer changes: [id, the value it takes] — or null. */
export function changeOf(a, defs, value) {
  const d = a.set && arr(defs).find((x) => x.id === a.set.v);
  if (!d) return null;
  return [d.id, d.kind === 'num' ? asNum(value(d.id)) + asNum(a.set.val) : d.kind === 'flag' ? asFlag(a.set.val) : String(a.set.val)];
}

/* ---------- a conversation, step by step ---------- */
/** Who speaks in a conversation: the thing it is held with, else the tree's own being, else nobody on the stage. */
export function speakerOf(scene, tree, talk) {
  const id = (talk && talk.with) || (tree && tree.speaker);
  return (id && scene.entities.find((e) => e.id === id)) || null;
}
/**
 * One step of a conversation from where it stands (`talk`, or null), on this stage: { talk, rec } — where it stands
 * after, and the record of it — or null when that step cannot be taken from there.
 */
export function stepTalk(trees, scene, talk, s, vars) {
  const tree = s && typeof s === 'object' && treeOf(trees, s.t);
  if (!tree) return null;
  if (s.open) {
    const e = scene.entities.find((x) => x.id === s.open && x.id !== scene.heroId && !x.hidden),
      first = nodeOf(tree, tree.start);
    if (!e || !first || !opensTree(e, tree.id)) return null;
    return {
      talk: { tree: tree.id, node: first.id, with: e.id, said: '' },
      rec: { t: tree.id, who: e.name || tree.name, open: true, a: first.line },
    };
  }
  const node = talk && talk.tree === tree.id && talk.node === s.n && nodeOf(tree, s.n);
  if (!node) return null;
  const sp = speakerOf(scene, tree, talk),
    who = (sp && sp.name) || tree.name;
  if (s.leave) return { talk: null, rec: { t: tree.id, who, left: true } };
  if (s.say !== undefined) {
    const say = str(s.say, SAY_LEN);
    return say && node.free ? { talk: { ...talk, said: say }, rec: { t: tree.id, who, q: say, free: true } } : null;
  }
  const a = node.answers.find((x) => x.id === s.a),
    next = a && a.to !== END && nodeOf(tree, a.to);
  if (!a || (vars && !offered(a, vars.defs, vars.start))) return null;
  return next
    ? { talk: { ...talk, node: next.id, said: '' }, rec: { t: tree.id, who, q: a.text, a: next.line }, answer: a }
    : { talk: null, rec: { t: tree.id, who, q: a.text, end: true }, answer: a };
}
/**
 * The Player's turn: the talk steps they took, taken again from where the conversation stood. Returns { talk, told }:
 * the conversation as it stands after them, and what was said (scene.talked). Their own words end the steps: the
 * turn goes to the Director with them. With `vars` ({ defs, start(id), now(id), set(id, value) }: the campaign's
 * variables) an answer is taken only if it was on offer when the turn began, and what the answers change is changed.
 */
export function replayTalk(trees, scene, steps, vars) {
  let talk = scene.talk && nodeOf(treeOf(trees, scene.talk.tree), scene.talk.node) ? { ...scene.talk, said: '' } : null;
  const told = [];
  for (const s of arr(steps).slice(0, MAX_STEPS)) {
    const r = stepTalk(trees, scene, talk, s, vars);
    if (!r) continue;
    talk = r.talk;
    told.push(r.rec);
    const change = vars && r.answer && changeOf(r.answer, vars.defs, vars.now);
    if (change) vars.set(...change);
    if (r.rec.free) break;
  }
  return { talk, told };
}
/** The Player's own words this turn, waiting for the Director to decide where they lead (or ''). */
export function freeWords(scene) {
  const rec = arr(scene.talked).find((r) => r.free);
  return rec && scene.talk && scene.talk.said ? rec.q : '';
}
/** A record of what was said (scene.talked) as rows [kind, text] of what the Player did (stage/render.js actionParts):
 * "asks  “Who are you?” — Old keeper: “I keep the lighthouse.”". `brief`: only who they talked with, and their own words. */
export function talkRows(r, brief) {
  if (!r || typeof r !== 'object') return [];
  if (r.free) return [['says', `to ${r.who}: “${r.q}”`]];
  if (r.open) return [['does', brief ? `talks with ${r.who}` : `Talk to: ${r.who} — “${r.a}”`]];
  if (brief) return [];
  if (r.left) return [['does', `leaves the conversation with ${r.who}`]];
  return [['asks', `“${r.q}” — ${r.end ? `the conversation with ${r.who} ends` : `${r.who}: “${r.a}”`}`]];
}
