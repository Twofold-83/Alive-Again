/*
 * The map: every scene the Director has kept for this story, and the ways between them.
 *
 * Rooms are built on the stage itself; the map is where they are kept. Here the Director arranges them, renames,
 * duplicates and deletes them, connects them (a connection puts an exit in both scenes), drops in a ready-made
 * place, and moves the story to one of them. The scenes are stored with the story (and are the campaign's); keeping
 * them in the library or in a file is done in Save / Load (build/saveload.js).
 *
 * Every change made here is one operation (shared/campaign.js applyMapOp), made to the story's map at once and sent
 * to the story; the map is drawn again from the story's map after each one, so it never keeps a copy of its own.
 *
 * openMap(c) gets everything it needs from its caller:
 *   code, names        the story, for drawing
 *   scenes()           the scenes on the map: [{ id, name, mx, my, scene, variants }]
 *   op(op)             make one change of the map (false, with a word why, when it cannot be made)
 *   blankHero()        a hero for a scene made here
 *   stage()            a copy of what is on the stage now (null when it is not the Director's turn)
 *   use(doc)           move the story to a scene (null when it is not the Director's turn)
 *   sceneId()          the scene the story is in
 *   here(id)           the stage was kept as this scene: the story is in it now
 *   startId()          the scene a story begins in (shown with a START badge; "Start here" changes it)
 *   prep               the campaign is being prepared: the stage is one of its scenes, opened and copied, never left out
 *   bench, prepare(id), benchWhyNot(id), liveId(), later(), player, pick
 *                      while a story is played: a stage is open on the workbench (it is the stage here); put a scene on the
 *                      workbench (null when that is not possible) and why a scene cannot go there; the scene the Player is
 *                      in; copies of scenes kept for later (their scenes show "EDITED"); the Player's name; `pick`: the map
 *                      was opened to pick the stage to prepare
 *   waits              what a button that waits for the Director's own turn says (default "Possible during your own turn")
 *   toast(text), closed()   closed(): the map was left (Esc, or the story moved to a scene)
 * The map draws itself into `host`, the Map tab of the Campaign Overview (build/overview.js), which has the way back.
 */
import { pixelInfo, spriteTitle } from '../core/catalog.js';
import { h, clone, clamp, rid, fill } from '../core/dom.js';
import { renderStage, dropStage } from '../stage/render.js';
import { dragOn } from './overlay.js';
import { pct, posStyle, tileSpot } from '../core/geom.js';
import { normScene, newScene, newEntity } from '../shared/scene-model.js';
import { MAX_SCENES } from '../shared/limits.js';
import { endsFacing, connected, freshScenes } from '../shared/campaign.js';
import { ROOM_THEMES, themeOf, roomScene } from '../shared/rooms.js';
import { SCENARIOS } from './scenarios.js';
import { ask } from '../core/ask.js';
import { topModal } from '../core/overlay.js';

const M = {
  open: false,
  c: null,
  list: [], // the scenes on the map
  node: null, // the selected one (its id)
  linking: false, // the next scene clicked is connected to the selected one
  theme: 'oldhouse', // the kind of room "Room next door" builds
  renameT: 0, // a new name is sent when the typing stops: { id, name, t }
  el: null,
  thumbs: new Map(), // a small picture of each scene, kept while the scene stays as it is: id -> { key, el }
  rows: new Map(), // ...and another, smaller, for its row in the list of scenes (a picture is in one place at a time)
};
let held = false; // the Campaign Overview covers the story (on any of its tabs)
/** Whether the map — or the Campaign Overview it is a part of — covers the story screen. */
export const mapOpen = () => M.open || held;
/** The Campaign Overview is open (or closed): the story screen behind it leaves its keys and its panel alone. */
export function holdStory(on) {
  held = !!on;
}
let host = null;
const root = () => host;

/* ---------- the scenes, and changing them ---------- */
const docOf = (id) => M.list.find((d) => d.id === id) || null;
/** The map as the story has it now. Scenes without a spot of their own are spread out (until one is dragged). */
function refresh() {
  M.list = M.c.scenes().map((s) => ({ ...s, scene: normScene(clone(s.scene)) }));
  M.list.forEach((d, i) => {
    if (d.mx == null || (d.mx === 0.5 && d.my === 0.5 && M.list.length > 1 && i > 0)) {
      d.mx = ((i % 4) + 0.5) / 4;
      d.my = ((Math.floor(i / 4) % 3) + 0.5) / 3;
    }
    d.scene.sceneId = d.id;
  });
}
/** One change of the map (shared/campaign.js applyMapOp), made and sent; true when it was made. */
function op(o) {
  if (o.op !== 'rename') flushRename();
  if (!M.c.op(o)) return false;
  refresh();
  return true;
}
/** A name being typed is sent once the typing stops (or before anything else is changed). */
function flushRename() {
  const r = M.renameT;
  if (!r) return;
  clearTimeout(r.t);
  M.renameT = 0;
  op({ op: 'rename', id: r.id, name: r.name });
}
function renameSoon(id, name) {
  if (M.renameT && M.renameT.id !== id) flushRename(); // another scene's new name is sent first: every name typed is kept
  if (M.renameT) clearTimeout(M.renameT.t);
  M.renameT = { id, name, t: setTimeout(flushRename, 700) };
}
const roomOf = (theme, shape = 'room') => roomScene(normScene({ ...newScene(), entities: [M.c.blankHero()] }), theme, shape);
/** A name no scene on the map has yet (nor any of `also`, scenes about to be added). */
function uniqueName(base, also = []) {
  let name = base;
  for (let n = 2; [...M.list, ...also].some((d) => d.name === name); n++) name = `${base} ${n}`;
  return name;
}
const newName = () => uniqueName(`Scene ${M.list.length + 1}`);
/**
 * How far apart two scenes must stand so that neither covers the other: a scene's size on the board, as a share of the
 * board's field (the part of the board the middles of the scenes stand on: a scene at its edge is still whole on it).
 * At most half the field (`most`), so that a small board still has spots — where scenes cover each other a little.
 */
function room(most = 0.5) {
  const f = M.el && M.el.field.getBoundingClientRect(),
    nodes = M.el ? [...M.el.field.querySelectorAll('.node')] : [];
  if (!f || f.width < 50 || f.height < 50 || !nodes.length) return { w: 0.24, h: 0.36 };
  return {
    w: Math.min(most, (Math.max(...nodes.map((n) => n.offsetWidth)) + 10) / f.width),
    h: Math.min(most, (Math.max(...nodes.map((n) => n.offsetHeight)) + 14) / f.height),
  };
}
/** No scene of `taken` (default: the map's) covers a scene standing at (mx, my). (A scene exactly one room away is free
 * of it: a spot is a sum of rooms, kept to three decimals, so it may fall a hair short of a whole room.) */
const NEAR = 0.002;
function freeAt(mx, my, taken = M.list, r = room()) {
  return !taken.some((d) => Math.abs(d.mx - mx) < r.w - NEAR && Math.abs(d.my - my) < r.h - NEAR);
}
/**
 * A free spot for a scene, where no scene of `taken` lies: next to `near` (beside it, below, above...; `apart` rooms from
 * it) — or the free spot nearest to it, or (no `near`) the first free one from the top left.
 */
function spot(near, taken = M.list, apart = 1) {
  const r = room(),
    free = (mx, my) => freeAt(mx, my, taken, r);
  if (near)
    /* (on a small board, a phone held sideways: a spot where the scene covers none first, then one where it may a little) */
    for (const fits of [room(1), r])
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
        [2, 0],
        [-2, 0],
      ]) {
        const mx = clamp(near.mx + dx * r.w * apart, 0, 1),
          my = clamp(near.my + dy * r.h * apart, 0, 1);
        if (freeAt(mx, my, taken, fits)) return { mx: r3(mx), my: r3(my) };
      }
  /* a grid of scene-sized steps over the whole field */
  const cols = Math.floor(1 / r.w) + 1,
    rows = Math.floor(1 / r.h) + 1;
  let best = null;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const mx = cols > 1 ? i / (cols - 1) : 0.5,
        my = rows > 1 ? j / (rows - 1) : 0.5,
        far = near ? Math.hypot(mx - near.mx, my - near.my) : j * cols + i;
      if (free(mx, my) && (!best || far < best.far)) best = { mx: r3(mx), my: r3(my), far };
    }
  if (best) return { mx: best.mx, my: best.my };
  return near ? { mx: clamp(near.mx + r.w / 2, 0, 1), my: clamp(near.my + r.h / 2, 0, 1) } : { mx: Math.random(), my: Math.random() }; // (the board is full)
}
const r3 = (v) => Math.round(v * 1000) / 1000;
/** Put a new scene on the map (one change of the map): its name, its stage, and where it lies. Its id, or null. */
function place(name, scene, at) {
  const id = rid();
  return op({ op: 'add', doc: { id, name: String(name || 'Scene').slice(0, 40), ...at, scene } }) ? id : null;
}
/** Select a scene on the map (and say something about it). */
function show(id, text) {
  if (!id) return;
  if (id !== M.node) flushRename(); // (a name typed for the one selected before is sent first)
  M.node = id;
  draw();
  if (text) M.c.toast(text);
}

/** Draw the map into `el` (the Overview's Map tab), with what it needs from its caller (`c`, see above). */
export function openMap(c, el) {
  if (M.open) closeMap();
  host = el;
  Object.assign(M, { c, open: true, node: null, linking: false, renameT: 0 });
  refresh();
  M.el = {
    bar: h('div', { class: 'mapbar' }),
    board: h('div', { class: 'mapboard' }),
    field: h('div', { class: 'mapfield' }), // (in the board: where the middles of the scenes stand)
    tools: h('aside', { class: 'benchtools' }),
    hint: h('p', { class: 'dim small', id: 'mapHint' }),
  };
  root().replaceChildren(M.el.bar, h('div', { class: 'benchbody' }, h('div', { class: 'mapmid' }, M.el.board, M.el.hint), M.el.tools));
  document.addEventListener('keydown', keys);
  draw();
}
/** The map is put away (another tab of the Overview, or the Overview closed): a name being typed is sent first. */
export function closeMap() {
  if (!M.open) return;
  flushRename();
  M.open = false;
  document.removeEventListener('keydown', keys);
  for (const t of [...M.thumbs.values(), ...M.rows.values()]) dropStage(t.el);
  M.thumbs.clear();
  M.rows.clear();
  if (host) host.replaceChildren();
}
function close() {
  closeMap();
  if (M.c.closed) M.c.closed();
}
function keys(ev) {
  if (!M.open || topModal()) return; // (a question over the map answers its own keys)
  if (ev.key === 'Escape') return close();
  const node = M.list.find((d) => d.id === M.node),
    t = ev.target;
  /* the map's own keys only on the board (or with nothing in particular in focus): Enter on a button of a scene's card
     presses that button, it does not take the story there */
  if (!node || !(t === document.body || t === document.documentElement || M.el.board.contains(t))) return;
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'd') {
    ev.preventDefault();
    show(duplicate(node));
  } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
    ev.preventDefault();
    remove(node);
  } else if (ev.key === 'Enter') goThere(node);
}

/* ---------- what can be done with a scene ---------- */
function addStage() {
  if (!M.c.stage) return;
  const scene = M.c.stage();
  if (M.c.prep) scene.exits = scene.exits.filter((x) => !connected(x)); // a copy is unconnected: the ways stay with the scene on the stage
  const id = place(newName(), scene, spot()); // its ways out still lead where they led
  if (!id) return;
  if (M.c.here) M.c.here(id); // and the story is in that scene now
  show(id, M.c.here ? 'The stage is on the map' : 'A copy of the stage is on the map');
}
function goThere(doc) {
  if (!M.c.use) return;
  flushRename();
  const d = docOf(doc.id) || doc;
  if (M.c.sceneId() !== d.id) {
    M.c.use(d);
    if (!M.c.bench) M.c.toast(M.c.prep ? `“${d.name}” is on the stage` : `The story travels to “${d.name}” in the step you are making`);
  }
  close();
}
/** A copy of a scene, next to it and unconnected: its id. */
function duplicate(doc) {
  const id = rid();
  return op({ op: 'dup', id: doc.id, newId: id, ...spot(doc) }) ? id : null;
}
/** The Player by name — or "the Player" ("The Player" to begin a sentence) while they have none. */
function who(start = false) {
  const w = M.c.player || 'the Player';
  return start ? w[0].toUpperCase() + w.slice(1) : w;
}
/** Why scene `doc` cannot be deleted now ('' when it can): the scene on the stage (or the workbench), the one the story
 * is in, the one the Player is in. */
function whyKeep(doc) {
  const live = M.c.liveId ? M.c.liveId() : '';
  if (M.c.sceneId() === doc.id)
    return M.c.bench
      ? `“${doc.name}” is on the workbench: go back to Directing first, then delete it`
      : M.c.prep
        ? `“${doc.name}” is on the stage: open another scene first, then delete it`
        : `The story is in “${doc.name}”: travel elsewhere first, then delete it`;
  if (live === doc.id) return `${who(true)} is in “${doc.name}”: the story must travel elsewhere first`;
  return '';
}
/** Delete a scene, asked first — and for a while after, "↶ Undo" brings it back, with the ways it had. */
async function remove(doc) {
  const why = whyKeep(doc);
  if (why) return M.c.toast(why);
  const n = doc.scene.entities.length - 1;
  const sure = await ask(
    `Delete “${doc.name}” from the map?${n ? ` The ${many(n, 'thing')} on it go with it, and` : ' Its'} ways to the other scenes go too.`,
    { yes: 'Delete', no: 'Keep it', danger: true },
  );
  if (!sure || !M.open || !docOf(doc.id) || whyKeep(doc)) return;
  flushRename();
  const was = clone(M.c.scenes().find((d) => d.id === doc.id)),
    ends = M.c
      .scenes()
      .filter((d) => d.id !== doc.id)
      .flatMap((d) => (d.scene.exits || []).filter((x) => x.to === doc.id).map((x) => ({ id: d.id, exit: clone(x) }))),
    start = !!M.c.startId && M.c.startId() === doc.id;
  if (!was || !op({ op: 'delete', id: doc.id })) return;
  if (M.node === doc.id) M.node = null;
  draw();
  undoable(`“${doc.name}” is deleted`, () => op({ op: 'restore', doc: was, ends, start }) && M.open && show(was.id));
}
/** A change that "↶ Undo" (in the Overview's head) can take back for a while: what it was, and how to take it back. */
const undoable = (what, back) => M.c.undoable && M.c.undoable(what, back);
const waysBetween = (a, b) => [...a.scene.exits.filter((x) => x.to === b.id), ...b.scene.exits.filter((x) => x.to === a.id)];
function pairs() {
  const out = [];
  for (const a of M.list) for (const b of M.list) if (a.id < b.id && waysBetween(a, b).length) out.push([a, b]);
  return out;
}
/** The two ends of a way between two scenes (ids made here), on the sides of their stages that face each other. */
function wayEnds(a, b, props = {}) {
  const at = endsFacing(a, b);
  return { a: { id: rid(), label: b.name, ...at.a, ...props }, b: { id: rid(), label: a.name, ...at.b, ...props } };
}
/** A way in both directions between two scenes of the map (an exit in each, paired). */
function connect(a, b) {
  return op({ op: 'connect', a: a.id, b: b.id, ends: wayEnds(a, b) });
}
/** A new room beside this one, with a way through in both directions (half a scene between them: the way shows). */
function nextDoor(from) {
  const name = uniqueName(themeOf(M.theme).name),
    id = place(name, roomOf(M.theme), spot(from, M.list, 1.5));
  if (!id) return;
  connect(docOf(from.id), docOf(id));
  show(id, `“${name}” is next to “${from.name}”`);
}
/**
 * The rooms of a ready-made place (build/scenarios.js), furnished and connected, as scenes for a map: new ids, names that
 * none of `taken` has, `blankHero()` in each. { docs, first } (the id of its first room).
 */
export function scenarioDocs(sc, blankHero, taken = []) {
  const made = {},
    docs = [],
    unique = (base) => {
      let name = base;
      for (let n = 2; [...taken, ...docs.map((d) => d.name)].includes(name); n++) name = `${base} ${n}`;
      return name;
    };
  for (const [key, name, theme, shape, at, props] of sc.rooms) {
    const scene = roomScene(normScene({ ...newScene(), entities: [blankHero()] }), theme, shape);
    for (const [slug, cx, cy, title, verbs] of props) {
      const asset = 'p:' + slug;
      scene.entities.push(
        newEntity(asset, {
          id: rid(),
          ...tileSpot(cx, cy),
          solid: !!pixelInfo(asset).solid,
          name: title || spriteTitle(asset),
          active: { verbs: verbs || ['Look at', 'Use', 'Pick up'] },
        }),
      );
    }
    docs.push((made[key] = { id: rid(), name: unique(name), mx: at[0], my: at[1], scene: Object.assign(scene, { exits: [] }) }));
  }
  for (const [a, b, locked] of sc.links) {
    const A = made[a],
      B = made[b],
      ends = wayEnds(A, B, { locked: !!locked });
    A.scene.exits.push({ ...ends.a, to: B.id, pair: ends.b.id });
    B.scene.exits.push({ ...ends.b, to: A.id, pair: ends.a.id });
  }
  return { docs, first: made[sc.rooms[0][0]].id };
}
/** Put a whole ready-made place on the map: its rooms, their furniture, the ways between them. */
function addScenario(sc) {
  const { docs, first } = scenarioDocs(
    sc,
    M.c.blankHero,
    M.list.map((d) => d.name),
  );
  const aside = fitPlace(docs);
  for (const { d, at } of aside) op({ op: 'move', id: d.id, ...at });
  const n = putOnMap(docs, sc.name, true); // (when not all of it fits, that is what it says)
  if (n)
    show(
      first,
      n === docs.length
        ? `“${sc.name}” is on the map: ${n} rooms${aside.length ? ` — ${aside.map(({ d }) => `“${d.name}”`).join(', ')} moved aside to make room` : ''}`
        : '',
    );
}
/**
 * Where the rooms of a ready-made place go (it lays them out over the whole board): as it lays them out, moved — and if
 * need be drawn a little closer together — to a part of the board where no scene stands yet (a scene's gap from them when
 * there is room for it), the nearer its own spot the better. Changes the places of `docs`. When no part of the board is
 * free for it, it keeps its own spot and the few scenes it would cover step aside: returns those, with where they go
 * ([{ d, at }]).
 */
function fitPlace(docs) {
  if (!M.list.length || !docs.length) return [];
  const r = room(),
    xs = docs.map((d) => d.mx),
    ys = docs.map((d) => d.my),
    x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    mid = { mx: (x0 + Math.max(...xs)) / 2, my: (y0 + Math.max(...ys)) / 2 };
  /* a scene's gap from the scenes already there, or half of one (the ways between them show, and theirs do not seem to
     end on its rooms), its own rooms half a scene apart too — or, when the board has no room for that, none under another */
  for (const k of [2, 1.5, 1]) {
    const apart = { w: k * r.w, h: k * r.h },
      own = k > 1 ? { w: 1.5 * r.w, h: 1.5 * r.h } : r;
    for (const s of [1, 0.9, 0.8, 0.7]) {
      const at = docs.map((d) => ({ mx: (d.mx - x0) * s, my: (d.my - y0) * s })),
        W = Math.max(...at.map((a) => a.mx)),
        H = Math.max(...at.map((a) => a.my));
      if (W > 1 || H > 1 || at.some((a, i) => !freeAt(a.mx, a.my, at.slice(i + 1), own))) continue; // (so close they cover each other)
      let best = null;
      for (let ox = 0; ox <= 1 - W + 1e-9; ox += 0.02)
        for (let oy = 0; oy <= 1 - H + 1e-9; oy += 0.02) {
          if (!at.every((a) => freeAt(a.mx + ox, a.my + oy, M.list, apart))) continue;
          const far = Math.hypot(ox + W / 2 - mid.mx, oy + H / 2 - mid.my);
          if (!best || far < best.far) best = { ox, oy, far };
        }
      if (best) {
        docs.forEach((d, i) => Object.assign(d, { mx: r3(at[i].mx + best.ox), my: r3(at[i].my + best.oy) }));
        return [];
      }
    }
  }
  const moved = [],
    taken = [...docs, ...M.list];
  for (const d of M.list)
    if (!freeAt(d.mx, d.my, docs, r)) {
      const at = spot(d, [...taken.filter((x) => x !== d), ...moved.map((m) => m.at)]);
      if (freeAt(at.mx, at.my, docs, r)) moved.push({ d, at });
    }
  return moved;
}

/* ---------- scenes brought onto the map ---------- */
/** Scenes of a campaign, a file or a ready-made place go on the map, as many as there is room for (a word says when not
 * all fit). `fresh`: their ids are new already. How many went on. */
function putOnMap(scenes, what, fresh) {
  const room = MAX_SCENES - M.list.length,
    all = fresh ? scenes : freshScenes(scenes);
  if (room <= 0) {
    M.c.toast(`The map is full: it holds ${MAX_SCENES} scenes`);
    return 0;
  }
  const n = Math.min(room, all.length);
  if (!n || !op({ op: 'addScenes', scenes: all.slice(0, n) })) return 0;
  draw();
  if (!fresh || n < all.length)
    M.c.toast(n < all.length ? `Only ${n} of the ${all.length} scenes fit on the map (it holds ${MAX_SCENES})` : `“${what}” is on the map`);
  return n;
}
/* ---------- drawing ---------- */
function draw() {
  drawBar();
  drawBoard();
  drawTools();
}
function drawBar() {
  M.el.bar.replaceChildren(
    h('b', {}, `Map (${M.list.length})`),
    h('span', { class: 'sep' }),
    h(
      'div',
      { class: 'mapacts' }, // on a phone the actions get a row of their own that scrolls sideways
      h('span', { class: 'dim small wide' }, 'Every scene you kept. Drag to arrange.'),
      h('span', { class: 'grow' }),
      h(
        'button',
        {
          id: 'mapNew',
          class: 'primary',
          disabled: !M.c.stage,
          title: !M.c.stage
            ? waits() // (not the Director's turn: the stage is not theirs to keep now)
            : M.c.prep
              ? 'A copy of the stage as a new scene on the map (the stage stays on its own)'
              : 'Keep what is on the stage now as a scene on the map',
          onclick: addStage,
        },
        M.c.prep ? '＋ Copy the stage' : '＋ Add the stage',
        h('span', { class: 'wide' }, M.c.prep ? ' as a new scene' : ' as a scene'),
      ),
    ),
  );
}
/** A small picture of a scene: drawn again only when the scene changed. `pics`: the board's (M.thumbs, with the START
 * mark), or the list's (M.rows: the place only — a room built of tiles has no backdrop to show instead). */
function thumb(doc, pics = M.thumbs) {
  const key = JSON.stringify(doc.scene),
    had = pics.get(doc.id),
    row = pics === M.rows;
  if (had && had.key === key) return had.el;
  if (had) dropStage(had.el);
  const el = h('div', { class: row ? 'stage thumb ovthumb' : 'stage thumb' });
  renderStage(
    el,
    { ...doc.scene, narration: '', action: '', ask: null, ...(row ? { exits: [] } : {}) },
    { code: M.c.code, names: M.c.names, seeHidden: true, showStart: !row },
  );
  pics.set(doc.id, { key, el });
  return el;
}
function line(a, b) {
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  ln.setAttribute('x1', a.mx * 100);
  ln.setAttribute('y1', a.my * 100);
  ln.setAttribute('x2', b.mx * 100);
  ln.setAttribute('y2', b.my * 100);
  ln.setAttribute('class', waysBetween(a, b).some((x) => x.locked) ? 'locked' : '');
  return ln;
}
/** A scene on the board: drag it to arrange, click to select (or, while connecting, to connect), double-click to go there. */
function nodeOf(d, here) {
  const field = M.el.field,
    live = M.c.bench && M.c.liveId ? M.c.liveId() : '', // on the workbench: the stage here is the copy; the Player is elsewhere
    edited = M.c.later && !!M.c.later()[d.id],
    n = h(
      'button',
      {
        class: 'node' + (M.node === d.id ? ' on' : '') + (d.id === here ? ' here' : '') + (d.id === live ? ' live' : ''),
        style: posStyle(d.mx, d.my),
        title: d.id === here ? hereWords(true) : d.id === live ? `${who(true)} is here` : '',
      },
      thumb(d),
      h('b', {}, d.name),
      d.id === here && h('small', {}, hereWords()),
      d.id === live && h('small', {}, `${who()} is here`),
      d.id === startOf() && h('i', { class: 'startbadge', title: 'A story started from this campaign begins here' }, 'START'),
      edited && h('i', { class: 'editedbadge', title: 'Changes kept for later: “Prepare it” goes on with them' }, 'EDITED'),
    );
  n.dataset.node = d.id;
  n.addEventListener('dblclick', () => goThere(d));
  dragOn(n, {
    down: (ev) => ({ r: field.getBoundingClientRect(), x0: ev.clientX, y0: ev.clientY, moved: false }),
    move(ev, g) {
      if (!g.moved && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 5) return;
      g.moved = true;
      d.mx = r3(clamp((ev.clientX - g.r.left) / g.r.width, 0, 1));
      d.my = r3(clamp((ev.clientY - g.r.top) / g.r.height, 0, 1));
      n.style.left = pct(d.mx);
      n.style.top = pct(d.my);
    },
    up(ev, g) {
      if (g.moved) op({ op: 'move', id: d.id, mx: d.mx, my: d.my });
      else if (ev.type === 'pointerup') {
        const from = M.list.find((x) => x.id === M.node);
        if (M.linking && from && from.id !== d.id) {
          M.linking = false;
          if (connect(from, d)) M.c.toast(`“${from.name}” and “${d.name}” are now connected`);
        } else {
          flushRename(); // a name typed for the scene selected before is sent first
          M.node = M.node === d.id && !M.linking ? null : d.id;
        }
      }
      draw();
    },
  });
  return n;
}
function drawBoard() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    here = M.c.sceneId && M.c.sceneId();
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.append(...pairs().map(([a, b]) => line(a, b)));
  M.el.field.replaceChildren(svg, ...M.list.map((d) => nodeOf(d, here)));
  fill(
    M.el.board,
    M.el.field,
    !M.list.length &&
      h(
        'div',
        { class: 'mapempty' },
        h('h3', {}, 'The map is empty'),
        h(
          'p',
          { class: 'dim' },
          'Build a room on the stage, then keep it here with “Add the stage as a scene” — or drop in a ready-made place. It waits here until the story needs it.',
        ),
      ),
  );
  for (const pics of [M.thumbs, M.rows])
    for (const [id, t] of pics)
      if (!M.list.some((d) => d.id === id)) {
        dropStage(t.el); // a scene that is gone
        pics.delete(id);
      }
  const live = M.c.liveId && M.c.liveId(),
    liveDoc = live && M.list.find((d) => d.id === live);
  M.el.hint.textContent = M.linking
    ? 'Now click the scene to connect it to.'
    : M.c.pick && !M.node
      ? `Pick the stage to prepare, then “Prepare it” in its card.${liveDoc ? ` ${who(true)} is in “${liveDoc.name}”: that one changes on the live stage.` : ''}`
      : 'Click a scene to select it, double-click to go there, drag to arrange.';
}

/** What a button that waits for the Director's own turn says. */
const waits = () => M.c.waits || 'Possible during your own turn';
const big = (id, label, sub, fn, cls = '') => h('button', { id, class: 'mapact ' + cls, onclick: fn }, h('b', {}, label), h('small', {}, sub));
const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const about = (d) =>
  `${many(d.scene.entities.length - 1, 'thing')}${d.scene.level ? ' · has a level' : ''}${d.scene.exits.length ? ` · ${many(d.scene.exits.length, 'exit')}` : ''}`;
/** What the scene on the stage is called under its picture (`full`: as a sentence, for its tooltip). */
const hereWords = (full) =>
  M.c.bench
    ? full
      ? 'On the workbench now'
      : 'on the workbench'
    : M.c.prep
      ? full
        ? 'On the stage now'
        : 'on the stage'
      : full
        ? 'The story is here now'
        : 'the story is here';
/**
 * The one way to a scene from its card (not on the workbench: there "Prepare it" is the way): preparing, "Edit" opens it
 * on the stage; directing, the story goes there in the step being made. The scene on the stage already says so.
 */
function goAct(node) {
  if (M.c.bench) return null;
  const here = M.c.sceneId() === node.id,
    back = () => {
      flushRename();
      close();
    };
  if (M.c.prep)
    return here
      ? big('mapEdit', 'On the stage now ✓', 'Back to the stage to change it', back, 'on')
      : big('mapEdit', 'Edit', M.c.use ? 'Open it on the stage to change it' : waits(), () => goThere(node), M.c.use ? '' : 'off');
  if (here) return big('mapUse', 'The story is here ✓', M.c.use ? 'Back to the stage to change it' : `${who(true)} is here`, back, 'on');
  return big(
    'mapUse',
    '▶ Go there in the story now',
    M.c.use ? 'The story travels there in the step you are making' : waits(),
    () => goThere(node),
    M.c.use ? 'primary' : 'off',
  );
}

/** The scene a story begins in: the campaign's start, else the first scene. */
const startOf = () => (M.c.startId && M.c.startId()) || (M.list[0] && M.list[0].id) || '';
/** "Prepare it": the scene on the workbench, while the story is played (not the one the Player is in). */
function benchAct(node) {
  if (!M.c.prepare) return null;
  const here = M.c.bench && M.c.sceneId() === node.id,
    why = here ? '' : M.c.benchWhyNot(node.id);
  return big(
    'mapBench',
    here ? 'On the workbench now ✓' : 'Prepare it',
    here
      ? 'Change it on the stage — ◀ Back to Directing when you are done'
      : why ||
          (M.c.later()[node.id]
            ? 'On the workbench, with the changes kept for later'
            : `On the workbench — ${who()} sees nothing of it until you save it`),
    () => {
      if (here || why) return why && M.c.toast(why);
      flushRename();
      closeMap();
      M.c.prepare(node.id);
      if (M.c.closed) M.c.closed();
    },
    here ? 'on' : why ? 'off' : M.c.pick ? 'primary' : '', // (opened to pick the stage to prepare: the main thing to do)
  );
}
function nodeCard(node) {
  const turn = waits(),
    isStart = node.id === startOf();
  return h(
    'div',
    { class: 'card' },
    h('input', {
      id: 'mapName',
      maxlength: 40,
      value: node.name,
      title: 'Rename this scene',
      oninput: (ev) => {
        node.name = ev.target.value || 'Untitled scene';
        renameSoon(node.id, node.name);
        const b = M.el.board.querySelector(`[data-node="${node.id}"] b`);
        if (b) b.textContent = node.name;
      },
    }),
    h('small', { class: 'dim' }, about(node)),
    goAct(node),
    benchAct(node),
    big(
      'mapSave',
      'Save the stage into it',
      M.c.stage ? 'This scene becomes what is on the stage now' : turn,
      () => {
        if (!M.c.stage) return;
        if (op({ op: 'stageInto', id: node.id, scene: M.c.stage() })) show(node.id, `“${node.name}” is now what is on the stage`); // its ways stay as they are
      },
      M.c.stage ? '' : 'off',
    ),
    big('mapNext', '+ Room next door', `A new ${themeOf(M.theme).name.toLowerCase()}, already connected to this one`, () => nextDoor(node)),
    h(
      'select',
      {
        id: 'mapTheme',
        title: 'What kind of room “Room next door” builds',
        onchange: (ev) => {
          M.theme = ev.target.value;
          draw();
        },
      },
      ROOM_THEMES.map((t) => h('option', { value: t.id, selected: t.id === M.theme ? '' : null }, 'Next door: ' + t.name)),
    ),
    big(
      'mapStart',
      isStart ? 'The story begins here ✓' : 'Start here',
      isStart ? 'A story started from this campaign opens in this scene' : 'Make this the scene a story started from this campaign opens in',
      () => {
        if (!isStart && op({ op: 'start', id: node.id })) show(node.id, `A story started from this campaign begins in “${node.name}”`);
      },
      isStart ? 'on' : '',
    ),
    big('mapDup', '⧉ Duplicate', 'A copy to change', () => show(duplicate(node))),
    big(
      'mapLink',
      M.linking ? 'Click the other scene…' : 'Connect to another scene',
      'Puts an exit in both scenes',
      () => {
        M.linking = !M.linking;
        draw();
      },
      M.linking ? 'on' : '',
    ),
    big('mapDel', 'Delete', 'Remove it from the map', () => remove(node), 'danger'),
  );
}
function overviewCard() {
  return h(
    'div',
    { class: 'card' },
    h('h3', {}, 'The map'),
    h(
      'p',
      { class: 'dim small' },
      'Every scene you kept lives here. Select one to change, duplicate, connect or delete it — or to move the story there.',
    ),
    M.list.length > 0 &&
      h(
        'div',
        { class: 'col' },
        M.list.map((d) =>
          h(
            'button',
            {
              class: 'mapdoc',
              onclick: () => {
                flushRename();
                M.node = d.id;
                draw();
              },
            },
            thumb(d, M.rows),
            h('span', {}, h('b', {}, d.name), h('small', {}, about(d))),
          ),
        ),
      ),
  );
}
function connectionsCard() {
  const all = pairs();
  return h(
    'div',
    { class: 'card' },
    h('h3', {}, `Connections (${all.length})`),
    h(
      'p',
      { class: 'dim small' },
      'A connection puts an exit in both scenes. When the Player walks to an exit and you agree, the story travels there.',
    ),
    all.length
      ? all.map(([a, b]) => {
          const ways = waysBetween(a, b),
            locked = ways.some((x) => x.locked);
          return h(
            'div',
            { class: 'row conn' },
            h('span', { class: 'grow' }, `${a.name} ⇄ ${b.name}`),
            h(
              'button',
              {
                class: locked ? 'on' : '',
                title: locked ? 'A locked way refuses the Player — press to unlock it' : 'Press to lock it: a locked way refuses the Player',
                onclick: () => {
                  op({ op: 'lock', a: a.id, b: b.id, locked: !locked });
                  draw();
                },
              },
              locked ? 'Locked' : 'Unlocked',
            ),
            h(
              'button',
              {
                class: 'danger',
                title: 'Remove the connection: its sign in both scenes',
                onclick: () => {
                  const ends = [a, b].flatMap((s) =>
                    (M.c.scenes().find((d) => d.id === s.id) || s).scene.exits
                      .filter((x) => x.to === (s === a ? b.id : a.id))
                      .map((x) => ({ id: s.id, exit: clone(x) })),
                  );
                  if (op({ op: 'disconnect', a: a.id, b: b.id }))
                    undoable(`“${a.name}” and “${b.name}” are no longer connected`, () => op({ op: 'restore', ends }) && M.open && draw());
                  draw();
                },
              },
              '✕',
            ),
          );
        })
      : h('p', { class: 'dim small' }, 'No connections yet.'),
  );
}
function drawTools() {
  const node = M.list.find((x) => x.id === M.node);
  M.el.tools.replaceChildren(
    ...(node
      ? [nodeCard(node), connectionsCard()]
      : [
          overviewCard(),
          connectionsCard(),
          h(
            'div',
            { class: 'card' },
            h('h3', {}, 'Ready-made places'),
            h(
              'p',
              { class: 'dim small' },
              'A few connected, furnished rooms with things to click. Drop one on the map and change whatever you like.',
            ),
            SCENARIOS.map((sc) => big('scn-' + sc.id, sc.name, `${sc.rooms.length} rooms — ${sc.blurb}`, () => addScenario(sc))),
          ),
        ]),
  );
}
