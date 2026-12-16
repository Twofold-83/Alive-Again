/* Tools that work on the stage as a picture: the camera, narration under it, drawing on it. */
import { h, clamp, add, taps } from '../../../core/dom.js';
import { G, short, endOnEnter } from '../../guided.js';
import { SHAPES } from '../../../shared/shapes.js';

/* ================= camera ================= */
export function screenCamera(kit) {
  const { p, d, head, doneBtn, edit, seg, label, entityGrid } = kit;
  head('Camera', 'The yellow frame shows what the Player will see. The camera moves there when this step plays.');
  const z = d.cam ? d.cam.z : 1;
  const look = (x, y) => edit(() => (d.cam = { x, y, z: d.cam ? d.cam.z : 2 }));
  add(
    p,
    label('Zoom'),
    seg(
      [1, 1.5, 2, 3].map((n) => [n, n === 1 ? 'Whole stage' : `${n}×`]),
      z,
      edit((n) => (d.cam = n === 1 ? null : { x: d.cam ? d.cam.x : 0.5, y: d.cam ? d.cam.y : 0.6, z: n })),
      { attr: 'data-zoom' },
    ),
    label('Look at'),
    entityGrid(d.entities, { pick: (e) => look(e.x, clamp(e.y - 0.08 * e.scale, 0, 1))() }),
    h(
      'div',
      { class: 'row' },
      [
        ['↖', 0.25, 0.3],
        ['↗', 0.75, 0.3],
        ['Centre', 0.5, 0.5],
        ['↙', 0.25, 0.75],
        ['↘', 0.75, 0.75],
      ].map(([l, x, y]) => h('button', { class: 'grow', onclick: look(x, y) }, l)),
    ),
    doneBtn(() => (d.cam ? `Camera zooms in ${d.cam.z}×` : 'Camera shows the whole stage')),
  );
}

/* ================= narrate ================= */
export function screenNarrate(kit) {
  const { p, d, head, doneBtn, field } = kit;
  head('Narrate', 'Appears under the stage in this step. For another line later, start the next step and narrate again.');
  add(
    p,
    field({
      area: true,
      class: 'line',
      rows: 2,
      placeholder: '“Suddenly, the lights go out.”',
      maxlength: 240,
      value: d.narration,
      enterkeyhint: 'done',
      onkeydown: endOnEnter,
      set: (v) => (d.narration = v),
    }),
    doneBtn(() => (d.narration ? `Narration “${short(d.narration)}”` : 'The narration clears')),
  );
}

/* ================= draw ================= */
const PENS = ['#ffffff', '#15131c', '#ff5a5a', '#ffb454', '#ffe14d', '#57d38c', '#4db8ff', '#c77dff'];
export function screenDraw(kit) {
  const { p, c, d, head, doneBtn, edit, view, toggle, segButtons, chipRow } = kit;
  head('Draw on the stage', 'Drag on the stage to draw. New lines draw themselves when the step plays.');
  /* the pen is the Director's own, not part of the turn */
  const usePen = view((col) => {
    c.pen.c = col;
    G.pickPen = false;
  });
  add(
    p,
    h(
      'div',
      { class: 'row pens' },
      PENS.map((col) =>
        h('button', {
          class: 'pen' + (c.pen.c === col ? ' on' : ''),
          style: `background:${col}`,
          'aria-label': 'Colour',
          onclick: () => usePen(col),
        }),
      ),
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'label',
        { class: 'row anycol grow' },
        h('span', { class: 'dim small' }, 'Any colour'),
        h('input', { type: 'color', id: 'penAnyCol', value: c.pen.c, onchange: (ev) => usePen(ev.target.value) }),
      ),
      toggle({
        id: 'penPick',
        grow: true,
        on: G.pickPen,
        yes: taps('Click a line…'),
        no: 'Pick a colour',
        title: 'Click a line on the stage to draw in its colour',
        onclick: view(() => (G.pickPen = !G.pickPen)),
      }),
    ),
    h(
      'div',
      { class: 'row' },
      segButtons(
        [
          [1, 'Fine'],
          [2, 'Thin'],
          [4, 'Medium'],
          [9, 'Thick'],
          [14, 'Heavy'],
        ],
        c.pen.w,
        view((w) => (c.pen.w = w)),
      ),
    ),
    /* what a drag draws: a line where the pointer goes, or a shape from one corner to the other */
    chipRow(
      [['free', 'Free'], ...SHAPES],
      c.pen.shape || 'free',
      view((k) => (c.pen.shape = k)),
      { attr: 'data-pshape', id: 'penShapes' },
    ),
    h(
      'div',
      { class: 'row' },
      toggle({
        id: 'penFill',
        on: !!c.pen.fill,
        yes: 'Filled ✓',
        no: 'Filled',
        title: 'A shape (or a line drawn round) filled in with its colour, or only its edge',
        onclick: view(() => (c.pen.fill = !c.pen.fill)),
      }),
      h('span', { class: 'dim small grow' }, 'A shape: drag from one corner to the other'),
    ),
    /* the lines drawn: one back, or all of them (a row of their own, so the five widths keep their room) */
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'grow', disabled: !d.drawing.length, onclick: edit(() => d.drawing.pop()) }, '↶ Undo the last line'),
      h('button', { class: 'grow', disabled: !d.drawing.length, onclick: edit(() => (d.drawing = [])) }, 'Clear the drawing'),
    ),
    doneBtn(() => (d.drawing.length ? 'A drawing' : '')),
  );
}
