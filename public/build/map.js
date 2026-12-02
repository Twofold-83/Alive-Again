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
/** A free spot on the map for a new scene: next to `near` (beside it, below, above...) where no scene lies yet. */
function spot(near) {
  if (near) {
    const free = (mx, my) => !M.list.some((d) => Math.abs(d.mx - mx) < 0.16 && Math.abs(d.my - my) < 0.21);
    for (const [dx, dy] of [
      [0.2, 0],
      [0, 0.26],
      [-0.2, 0],
      [0, -0.26],
      [0.2, 0.26],
      [-0.2, 0.26],
      [0.2, -0.26],
      [-0.2, -0.26],
      [0.4, 0],
      [-0.4, 0],
    ]) {
      const mx = clamp(near.mx + dx, 0.06, 0.94),
        my = clamp(near.my + dy, 0.08, 0.92);
      if (free(mx, my)) return { mx, my };
    }
    return { mx: clamp(near.mx + 0.09, 0.06, 0.94), my: clamp(near.my + 0.11, 0.08, 0.92) };
  }
  for (let n = 0; n < 24; n++) {
    const mx = ((n % 4) + 0.5) / 4,
      my = ((Math.floor(n / 4) % 4) + 0.5) / 4;
    if (!M.list.some((d) => Math.abs(d.mx - mx) < 0.1 && Math.abs(d.my - my) < 0.1)) return { mx, my };
  }
  return { mx: 0.1 + Math.random() * 0.8, my: 0.1 + Math.random() * 0.8 };
}
/** Put a new scene on the map (one change of the map): its name, its stage, and where it lies. Its id, or null. */
function place(name, scene, at) {
  const id = rid();
  return op({ op: 'add', doc: { id, name: String(name || 'Scene').slice(0, 40), ...at, scene } }) ? id : null;
}
/** Select a scene on the map (and say something about it). */
function show(id, text) {
  if (!id) return;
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
  if (!M.open) return;
  if (ev.key === 'Escape') return close();
  const node = M.list.find((d) => d.id === M.node);
  if (!node || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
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
  M.c.use(d);
  M.c.toast(`The story moves to “${d.name}”`);
  close();
}
/** A copy of a scene, next to it and unconnected: its id. */
function duplicate(doc) {
  const id = rid();
  return op({ op: 'dup', id: doc.id, newId: id, ...spot(doc) }) ? id : null;
}
function remove(doc) {
  if (M.c.prep && M.c.sceneId() === doc.id) return M.c.toast(`“${doc.name}” is on the stage: open another scene first, then delete it`);
  if (!confirm(`Delete “${doc.name}” from the map?`)) return;
  if (!op({ op: 'delete', id: doc.id })) return;
  if (M.node === doc.id) M.node = null;
  draw();
}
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
/** A new room beside this one, with a way through in both directions. */
function nextDoor(from) {
  const name = uniqueName(themeOf(M.theme).name),
    id = place(name, roomOf(M.theme), spot(from));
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
  const n = putOnMap(docs, sc.name, true); // (when not all of it fits, that is what it says)
  if (n) show(first, n === docs.length ? `“${sc.name}” is on the map: ${n} rooms` : '');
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
      h('span', { class: 'dim small' }, 'Every scene you kept. Drag to arrange.'),
      h('span', { class: 'grow' }),
      h(
        'button',
        {
          id: 'mapNew',
          class: 'primary',
          disabled: !M.c.stage,
          title: M.c.prep
            ? 'A copy of the stage as a new scene on the map (the stage stays on its own)'
            : 'Keep what is on the stage now as a scene on the map',
          onclick: addStage,
        },
        M.c.prep ? '＋ Copy the stage as a new scene' : '＋ Add the stage as a scene',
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
  const board = M.el.board,
    live = M.c.bench && M.c.liveId ? M.c.liveId() : '', // on the workbench: the stage here is the copy; the Player is elsewhere
    edited = M.c.later && !!M.c.later()[d.id],
    n = h(
      'button',
      {
        class: 'node' + (M.node === d.id ? ' on' : '') + (d.id === here ? ' here' : '') + (d.id === live ? ' live' : ''),
        style: posStyle(d.mx, d.my),
        title: d.id === here ? (M.c.bench ? 'On the workbench now' : 'The story is here now') : d.id === live ? `${M.c.player} is here` : '',
      },
      thumb(d),
      h('b', {}, d.name),
      d.id === here && h('small', {}, M.c.bench ? 'on the workbench' : 'the story is here'),
      d.id === live && h('small', {}, `${M.c.player} is here`),
      d.id === startOf() && h('i', { class: 'startbadge', title: 'A story started from this campaign begins here' }, 'START'),
      edited && h('i', { class: 'editedbadge', title: 'Changes kept for later: “Prepare it” goes on with them' }, 'EDITED'),
    );
  n.dataset.node = d.id;
  n.addEventListener('dblclick', () => goThere(d));
  dragOn(n, {
    down: (ev) => ({ r: board.getBoundingClientRect(), x0: ev.clientX, y0: ev.clientY, moved: false }),
    move(ev, g) {
      if (!g.moved && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 5) return;
      g.moved = true;
      d.mx = clamp((ev.clientX - g.r.left) / g.r.width, 0.06, 0.94);
      d.my = clamp((ev.clientY - g.r.top) / g.r.height, 0.08, 0.92);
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
        } else M.node = M.node === d.id && !M.linking ? null : d.id;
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
  fill(
    M.el.board,
    svg,
    ...M.list.map((d) => nodeOf(d, here)),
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
      ? `Pick the stage to prepare, then “Prepare it” in its card.${liveDoc ? ` ${M.c.player} is in “${liveDoc.name}”: that one changes on the live stage.` : ''}`
      : 'Click a scene to select it, double-click to go there, drag to arrange.';
}

const big = (id, label, sub, fn, cls = '') => h('button', { id, class: 'mapact ' + cls, onclick: fn }, h('b', {}, label), h('small', {}, sub));
const about = (d) =>
  `${d.scene.entities.length - 1} thing${d.scene.entities.length === 2 ? '' : 's'}${d.scene.level ? ' · has a level' : ''}${d.scene.exits.length ? ` · ${d.scene.exits.length} exits` : ''}`;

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
            : `On the workbench — ${M.c.player} sees nothing of it until you save it`),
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
  const turn = 'Possible during your own turn',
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
    !M.c.bench && big('mapEdit', 'Edit', M.c.use ? 'Go there and change it on the stage' : turn, () => goThere(node), M.c.use ? '' : 'off'),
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
    !M.c.bench &&
      big('mapUse', '▶ Go there in the story now', M.c.use ? 'In the step you are making' : turn, () => goThere(node), M.c.use ? 'primary' : 'off'),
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
                title: 'Lock or unlock this way',
                onclick: () => {
                  op({ op: 'lock', a: a.id, b: b.id, locked: !locked });
                  draw();
                },
              },
              locked ? 'Locked' : 'Open',
            ),
            h(
              'button',
              {
                class: 'danger',
                title: 'Remove the connection',
                onclick: () => {
                  op({ op: 'disconnect', a: a.id, b: b.id });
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
