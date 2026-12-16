/* The room itself: walls and floor in one press, painted by hand, and rooms kept on this device for every story. */
import { h, add } from '../../../core/dom.js';
import { catsWithOwn, pixelInfo } from '../../../core/catalog.js';
import { kept } from '../../../core/kept.js';
import { tileUrl } from '../../../core/picture.js';
import { inStory } from '../../../build/spriteed.js';
import { setCell } from '../../../stage/level.js';
import { LEVEL_W, LEVEL_H, walkable } from '../../../shared/scene-model.js';
import { ROOM_THEMES, ROOM_SHAPES, buildRoom, themeOf, roomArea } from '../../../shared/rooms.js';
import { G } from '../../guided.js';
import { SHAPES, isShape, shapeCells, lineCells, fillCells } from '../../../shared/shapes.js';
import { roomPicker, envOfTheme } from '../pickers.js';

/* ================= build this room: walls and floor in one press, on the stage itself ================= */
export function screenRoom(kit) {
  const { p, d, head, edit, view, chipRow } = kit;
  const R = G.keep.room;
  head('Build this room', 'Everything happens on the stage: pick walls and a floor, then add things from “Add something”.');
  const theme = R.theme || 'oldhouse',
    shape = R.shape || 'room',
    hero = d.entities.find((e) => e.id === d.heroId);
  const lay = edit((th, sh) => {
    R.theme = th;
    R.shape = sh;
    d.level = buildRoom(th, sh);
    d.backdrop = 'b:black';
    if (d.mood === 'm:none' || ROOM_THEMES.some((t) => t.mood === d.mood)) d.mood = themeOf(th).mood;
    if (hero && !walkable(d, hero.x, hero.y)) {
      const a = roomArea(sh);
      hero.x = (a.x0 + a.x1) / 2;
      hero.y = a.y0 + (a.y1 - a.y0) * 0.92;
    }
  });
  const loadPreset = (r) => kit.c.putRoom(r);
  const rooms = kept.rooms.all();
  add(
    p,
    h(
      'div',
      { class: 'card roomcard' },
      h('h3', {}, 'Room in one click'),
      roomPicker({ env: R.env || envOfTheme(theme), theme: d.level ? theme : '', onEnv: view((id) => (R.env = id)), onPick: (id) => lay(id, shape) }),
      chipRow(
        ROOM_SHAPES.map((s) => [s.id, s.name]),
        shape,
        (id) => lay(theme, id),
        { attr: 'data-shape' },
      ),
      h('div', { class: 'row' }, h('button', { class: 'grow', id: 'roomPaint', onclick: () => kit.enter('paint') }, 'Paint walls and floor by hand')),
    ),
    rooms.length > 0 &&
      h(
        'div',
        { class: 'card roomcard' },
        h('h3', {}, `Preset rooms (${rooms.length})`),
        h(
          'div',
          { class: 'row' },
          h(
            'select',
            {
              class: 'grow',
              id: 'roomPresets',
              onchange: (e) => {
                const r = rooms.find((x) => x.id === e.target.value);
                e.target.value = '';
                if (r) loadPreset(r);
              },
            },
            h('option', { value: '' }, 'Load a preset room…'),
            ...rooms.map((r) => h('option', { value: r.id }, r.name || 'Room')),
          ),
        ),
      ),
  );
}

/* ================= paint walls and floor by hand, on the stage ================= */
/** The brush, kept for the whole session: { tool, size, filled, cat, asset }. tool: brush | erase | pick | fill, or a
 *  shape (line | rect | square | circle | oval, shared/shapes.js) dragged on the stage; size: the brush, and how wide
 *  the edge of a shape is; filled: a shape filled in, or only its edge. */
/* asset: the tile painted with; from: the tile chosen in the list, when that is one of my own drawings (asset is then its
   copy sent into the story, 'c:<id>', so the other player sees it too); kind: 'wall' or 'floor', kept from the list */
const brush = () => (G.keep.paint ||= { tool: 'brush', size: 1, filled: false, cat: '', asset: '' });
/** Wall or floor: as chosen in the list, else as the library says. */
const brushKind = (P) => P.kind || pixelInfo(P.asset).kind;

/** Paint (or rub out) the tiles under a point of the stage with what is chosen on the Paint screen. */
export function paintAt(scene, x, y) {
  const P = G.keep.paint;
  if (!P || isShape(P.tool) || (P.tool !== 'erase' && P.tool !== 'pick' && !P.asset)) return false; // (a shape: shapeStart)
  const cx = Math.min(LEVEL_W - 1, Math.floor(x * LEVEL_W)),
    cy = Math.min(LEVEL_H - 1, Math.floor(y * LEVEL_H));
  if (P.tool === 'pick') {
    /* pick a tile: the one under the pointer becomes the brush */
    const t = scene.level && scene.level.pal[parseInt(scene.level.cells[cy * LEVEL_W + cx], 36) - 1];
    if (!t) return false;
    Object.assign(P, {
      asset: t.a,
      from: '',
      kind: t.k === 'w' ? 'wall' : 'floor',
      tool: 'brush',
      cat: (catsWithOwn('tile').find((c) => c.items.some((i) => i.asset === t.a)) || {}).id || P.cat,
    });
    return 'picked';
  }
  if (P.tool === 'fill') {
    /* the tile runs over every cell joined to this one that holds the same as it (an empty one: the empty ones) */
    const cells = (scene.level && scene.level.cells) || '0'.repeat(LEVEL_W * LEVEL_H),
      from = cells[cy * LEVEL_W + cx];
    return putTiles(
      scene,
      fillCells(LEVEL_W, LEVEL_H, cx, cy, (n) => cells[n] === from).map((i) => [i % LEVEL_W, Math.floor(i / LEVEL_W)]),
      P,
    );
  }
  return stampAt(scene, cx, cy, P);
}
/** The cell of the stage under a point. */
const cellAt = (x, y) => [Math.min(LEVEL_W - 1, Math.max(0, Math.floor(x * LEVEL_W))), Math.min(LEVEL_H - 1, Math.max(0, Math.floor(y * LEVEL_H)))];
/** Put the brush's tile (or nothing, rubbing out) on these cells. True if any changed. */
function putTiles(scene, cells, P) {
  const k = P.tool === 'erase' ? '' : brushKind(P) === 'wall' ? 'w' : 'f';
  let any = false;
  for (const [X, Y] of cells) {
    if (X < 0 || Y < 0 || X >= LEVEL_W || Y >= LEVEL_H) continue;
    if (setCell(scene, Y * LEVEL_W + X, k ? P.asset : '', k) !== false) any = true;
  }
  if (any && k && scene.backdrop !== 'b:black') scene.backdrop = 'b:black';
  return any;
}
/** The brush, as wide as chosen, on the cell (cx, cy). */
function stampAt(scene, cx, cy, P) {
  const cells = [];
  for (let j = 0; j < P.size; j++) for (let i = 0; i < P.size; i++) cells.push([cx + i - ((P.size - 1) >> 1), cy + j - ((P.size - 1) >> 1)]);
  return putTiles(scene, cells, P);
}

/** A shape dragged on the stage (Line, Rectangle, Square, Circle, Oval): where it starts, and the room as it was, so
 *  that every move draws the shape afresh over it. Null when no tile is chosen or the tool is not a shape. */
export function shapeStart(scene, x, y) {
  const P = G.keep.paint;
  if (!P || !isShape(P.tool) || !P.asset) return null;
  const st = {
    from: cellAt(x, y),
    to: null,
    level: scene.level && { pal: [...scene.level.pal], cells: scene.level.cells },
    backdrop: scene.backdrop,
  };
  shapeTo(scene, st, x, y);
  return st;
}
/** The shape now reaches the point (x, y): the room as it was, with the shape over it. True if it changed. */
export function shapeTo(scene, st, x, y) {
  const P = G.keep.paint,
    to = cellAt(x, y);
  if (st.to && to[0] === st.to[0] && to[1] === st.to[1]) return false;
  st.to = to;
  scene.level = st.level && { pal: [...st.level.pal], cells: st.level.cells };
  scene.backdrop = st.backdrop;
  const [x0, y0] = st.from;
  if (P.tool === 'line') for (const [cx, cy] of lineCells(x0, y0, ...to)) stampAt(scene, cx, cy, { ...P, tool: 'brush' });
  else putTiles(scene, shapeCells(P.tool, x0, y0, ...to, P.filled, P.size), { ...P, tool: 'brush' });
  return true;
}

export function screenPaint(kit) {
  const { p, d, head, doneBtn, edit, view, seg, chipRow, label, toggle } = kit;
  const cats = catsWithOwn('tile');
  const rooms = kept.rooms.all();
  const loadPreset = (r) => kit.c.putRoom(r);
  const P = brush(),
    cat = cats.find((x) => x.id === P.cat) || cats[cats.length - 1] || { id: '', label: '', items: [] };
  head(
    'Paint walls and floor',
    'Pick a tile, then drag on the stage — or draw a shape of tiles. The hero walks on floor tiles; wall tiles block the way.',
  );
  const count = (k) => (d.level ? [...d.level.cells].filter((ch) => (d.level.pal[parseInt(ch, 36) - 1] || {}).k === k).length : 0);
  /* choosing a tile: one of my own drawings is sent into the story first (once), as my objects are when put on the stage */
  const chosen = view((asset, i, kind) => Object.assign(P, { asset, from: asset === i.asset ? '' : i.asset, kind, tool: 'brush' }));
  const choose = async (i, kind) => {
    const asset = await inStory(i.asset);
    if (asset) chosen(asset, i, kind);
  };
  const tiles = (kind, title) => {
    const items = cat.items.filter((i) => (i.kind === 'wall' ? 'wall' : 'floor') === kind);
    return (
      items.length > 0 && [
        label(title),
        h(
          'div',
          { class: 'grid tiles', 'data-set': kind },
          items.map((i) =>
            h(
              'button',
              { title: i.title || i.name, class: P.asset === i.asset || (P.from && P.from === i.asset) ? 'on' : '', onclick: () => choose(i, kind) },
              h('img', { src: tileUrl(i.asset), alt: '', loading: 'lazy', decoding: 'async' }),
            ),
          ),
        ),
      ]
    );
  };
  add(
    p,
    seg(
      [
        ['brush', 'Brush'],
        ['erase', 'Rub out'],
        ['fill', 'Fill', { title: 'Click on the stage: the tile runs over all that is joined to that spot and the same as it' }],
        ['pick', 'Pick a tile', { title: 'Click a tile on the stage to paint with it' }],
      ],
      P.tool,
      view((t) => (P.tool = t)),
      { attr: 'data-tool' },
    ),
    /* shapes: dragged on the stage from one corner to the other (a line from one end to the other) */
    chipRow(
      SHAPES,
      P.tool,
      view((t) => (P.tool = t)),
      { attr: 'data-tool', id: 'paintShapes' },
    ),
    h(
      'div',
      { class: 'row' },
      toggle({
        id: 'paintFilled',
        on: !!P.filled,
        yes: 'Filled ✓',
        no: 'Filled',
        title: 'A rectangle, a square, a circle or an oval filled in, or only its edge (as wide as the size below)',
        onclick: view(() => (P.filled = !P.filled)),
      }),
      h('span', { class: 'dim small grow' }, 'A shape: drag from one corner to the other'),
    ),
    seg(
      [1, 2, 3, 4, 5].map((n) => [n, `${n}×${n}`]),
      P.size,
      view((n) => (P.size = n)),
      { attr: 'data-size', label: 'Size' },
    ),
    cats.length > 0 &&
      chipRow(
        cats.map((x) => [x.id, x.label]),
        cat.id,
        view((id) => (P.cat = id)),
        { attr: 'data-tcat', extra: 'envchips' },
      ),
    tiles('floor', 'Floor — can be walked on'),
    tiles('wall', 'Walls — block the way'),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'grow', id: 'paintClear', onclick: edit(() => (d.level = null)) }, 'Take all tiles away'),
      h(
        'button',
        {
          class: 'grow',
          id: 'paintFill',
          disabled: !P.asset,
          title: 'Cover the whole stage with the chosen tile',
          onclick: edit(() => {
            const k = brushKind(P) === 'wall' ? 'w' : 'f';
            for (let i = 0; i < LEVEL_W * LEVEL_H; i++) setCell(d, i, P.asset, k);
            d.backdrop = 'b:black';
          }),
        },
        'Fill the stage',
      ),
      h('span', { class: 'dim small grow', id: 'paintCount' }, `${count('f')} floor · ${count('w')} wall tiles`),
    ),
    rooms.length > 0 && [
      label(`Preset rooms (${rooms.length})`),
      h(
        'div',
        { class: 'row' },
        h(
          'select',
          {
            class: 'grow',
            id: 'paintPresets',
            onchange: (e) => {
              const r = rooms.find((x) => x.id === e.target.value);
              e.target.value = '';
              if (r) loadPreset(r);
            },
          },
          h('option', { value: '' }, 'Load a preset room…'),
          ...rooms.map((r) => h('option', { value: r.id }, r.name || 'Room')),
        ),
      ),
    ],
    doneBtn(() => 'The room is repainted'),
  );
}
