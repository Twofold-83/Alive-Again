/* The sprite editor: draw a thing pixel by pixel — all four of its pictures: as it stands, from the other side,
 * and each of the two after someone used it.
 *
 *   openSpriteEditor({ from, edit, onSave(assetId) })
 *     from   { name, slug, cat, base, res, urls: { '': url, side, used, sideUsed } }   a thing to start from (a
 *            library sprite, or the story's own; res: how fine it is drawn, 1 to 4); nothing: a new object
 *     edit   one of my own objects (see catalog.js OWN), to change it
 *
 * What is drawn is kept on this device (catalog.js: OWN, localStorage tf.objects) and sent into the story when it
 * is put on a stage, so the other player sees it too. Three ways to keep a drawing:
 *   a campaign sprite     an edited copy of a library thing; the original stays as it is
 *   permanently altered   from now on this drawing stands in for the library thing wherever it is offered here
 *   a new object          saved into "My objects" or into any category of the library
 */
import { h, toast } from '../core/dom.js';
import { ask } from '../core/ask.js';
import { topModal } from '../core/overlay.js';
import { act } from '../core/net.js';
import { app } from '../core/state.js';
import { OWN, keepOwn, PIXEL, knowCustom } from '../core/catalog.js';
import { FINE } from '../shared/limits.js';
import { SHAPES, isShape, shapeCells, lineCells, fillCells } from '../shared/shapes.js';
import { overlay, actBtn, dragOn, loadImage } from './overlay.js';

const PALETTE = [
  '#0b0a10',
  '#16141d',
  '#1e1b24',
  '#2e2e38',
  '#4a4a55',
  '#565663',
  '#77747a',
  '#8b8e98',
  '#9a979a',
  '#8d8a84',
  '#e4dfd0',
  '#d8d0b4',
  '#c8bea3',
  '#b5a47c',
  '#4a2f22',
  '#6b4630',
  '#8c6240',
  '#a8855c',
  '#584031',
  '#84482a',
  '#a0603a',
  '#9a7a34',
  '#b8963a',
  '#a8904e',
  '#d98b2b',
  '#e9c45a',
  '#d9d38a',
  '#8f1d1d',
  '#b3342c',
  '#6b2332',
  '#a8697a',
  '#48305a',
  '#28304e',
  '#34566b',
  '#5d7f8c',
  '#9ebcc2',
  '#2e5658',
  '#2e4835',
  '#4a5e36',
  '#4f6b3c',
  '#6f8a3c',
  '#7c9668',
  '#5fae5a',
  '#d6c2a6',
  '#c79f7c',
  '#a57a52',
  '#6d4c36',
  '#aebfc4',
];
const VIEWS = ['', 'side', 'used', 'sideUsed', 'back', 'backUsed'];
const ALL_VIEWS = [...VIEWS, 'down']; // down (fallen, lying on the floor): only for a thing that has that picture already
const NEW_MAX = 48; // a new object is at most three tiles each way: a car is 3 × 2 (48 × 32)
/** Ready sizes for a new object, in tiles. */
const PRESETS = [
  [1, 1],
  [1, 2],
  [2, 1],
  [2, 2],
  [3, 2],
  [2, 3],
];
const E = {
  o: null,
  pics: {},
  tab: '',
  base: 'front',
  col: '#e4dfd0', // bone white: it shows on the dark checkerboard (the last colour picked stays for next time)
  tool: 'pen', // pen | erase | fill | pick, or a shape: line | rect | square | circle | oval (shared/shapes.js)
  filled: false, // a shape is filled in, or only its edge is drawn (as wide as the brush)
  size: 1, // the brush: 1 to 4 pixels square
  undo: [],
  name: '',
  cat: 'own',
  from: null,
  edit: null,
  max: NEW_MAX,
  views: VIEWS, // the pictures this thing has tabs for (one that lies fallen has one more)
  res: 1, // how fine the thing is drawn: pixels to one pixel of a figure (a fine library thing stays as fine)
  thumbs: {}, // the picture on each tab, kept until that picture changes: view -> { sig, url }
};
const ov = overlay('#spriteed', draw, { make: true }),
  root = () => ov.el,
  close = () => {
    ov.close();
    document.removeEventListener('keydown', keys, true);
  };
/** Is the sprite editor open? (The character maker under it leaves the keys to it.) */
export const spriteEditorOpen = () => !root().hidden;
/** Close, or Escape: a drawing that is not kept yet is asked about first — nothing drawn is lost without a word. */
async function leave() {
  if (
    E.undo.length &&
    !(await ask('Leave the sprite editor? Your drawing is not saved yet.', { yes: 'Leave without it', no: 'Go on drawing', danger: true }))
  )
    return;
  close();
}
/** Escape leaves the editor, like Close (a field only loses the focus); Ctrl+Z (⌘Z) takes back the last change.
 * Nothing behind the editor hears these keys; a question open over it answers Escape itself. */
function keys(ev) {
  if (root().hidden || topModal() || ev.defaultPrevented) return; // (an Escape that just answered the question card)
  const a = document.activeElement,
    typing = a && root().contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'z' && !typing) {
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (E.undo.length) {
      undo();
      draw();
    }
    return;
  }
  if (ev.key !== 'Escape') return;
  ev.preventDefault();
  ev.stopImmediatePropagation();
  if (typing) return void a.blur();
  leave();
}
const blank = (w = 16, hh = 16) => ({ w, h: hh, px: new Array(w * hh).fill(null) });
const cur = () => E.pics[E.tab];
const tabName = (k) => {
  const [a, b] = E.base === 'side' ? ['Side', 'Front'] : ['Front', 'Side'];
  return { '': a, side: b, used: `${a}, used`, sideUsed: `${b}, used`, back: 'Back', backUsed: 'Back, used', down: 'Fallen' }[k];
};

/** Send one of my objects into this story (once): the main picture, then its other pictures. Returns the asset id. */
export async function useOwn(o) {
  const have = o.in && o.in[app.code];
  if (have && app.S.assets.some((a) => a.id === have)) return have;
  const main = await act('addAsset', { kind: 'sprite', name: o.name, dataUrl: o.pics[''], base: o.base, res: o.res });
  knowCustom(main.asset.id, o);
  for (const k of ALL_VIEWS.slice(1))
    if (o.pics[k]) await act('addAsset', { kind: 'sprite', name: o.name, dataUrl: o.pics[k], of: main.asset.id, view: k });
  o.in = { ...(o.in || {}), [app.code]: main.asset.id };
  keepOwn();
  return main.asset.id;
}
/** A picture ready to go on this story's stage: one of my own objects ('own:<id>') is sent in first (once).
 *  Null when that object is no longer on this device. */
export async function inStory(asset) {
  if (!asset.startsWith('own:')) return asset;
  const o = OWN.get(asset.slice(4));
  return o ? 'c:' + (await useOwn(o)) : null;
}
export function forgetOwn(id) {
  OWN.delete(id);
  keepOwn();
}

/** A picture as pixels (at most 160 x 160 of a figure's pixels: a creature roused can spread that wide):
 * { w, h, px: ['#rrggbb' or null, ...] }, or null if it cannot be loaded. */
async function readPixels(src, res = 1) {
  const im = await loadImage(src);
  if (!im) return null;
  const w = Math.min(160 * res, im.naturalWidth),
    hh = Math.min(160 * res, im.naturalHeight),
    cv = Object.assign(document.createElement('canvas'), { width: w, height: hh }),
    g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(im, 0, 0, w, hh);
  const d = g.getImageData(0, 0, w, hh).data,
    px = [];
  for (let i = 0; i < w * hh; i++)
    px.push(d[i * 4 + 3] < 128 ? null : '#' + [0, 1, 2].map((k) => d[i * 4 + k].toString(16).padStart(2, '0')).join(''));
  return { w, h: hh, px };
}
/** The small picture on a tab: made again only when its drawing changed. */
function tabThumb(k) {
  const p = E.pics[k],
    sig = p.w + 'x' + p.h + ':' + p.px.join(),
    had = E.thumbs[k];
  if (had && had.sig === sig) return had.url;
  return (E.thumbs[k] = { sig, url: toDataUrl(p) }).url;
}
/** After a click on a tool, a brush or a colour: only the buttons show it, the drawing stays as it is. */
function syncTools() {
  const el = root();
  for (const b of el.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === E.tool);
  for (const b of el.querySelectorAll('[data-brush]')) b.classList.toggle('on', +b.dataset.brush === (E.size || 1));
  const filled = el.querySelector('#spriteFilled');
  if (filled) {
    filled.classList.toggle('on', E.filled);
    filled.textContent = E.filled ? 'Filled ✓' : 'Filled';
  }
  for (const b of el.querySelectorAll('.swatches .sw')) b.classList.toggle('on', b.dataset.col === E.col);
  const any = el.querySelector('#spriteAnyCol');
  if (any && /^#[0-9a-f]{6}$/i.test(E.col)) any.value = E.col;
}
function toDataUrl(p) {
  const cv = Object.assign(document.createElement('canvas'), { width: p.w, height: p.h }),
    g = cv.getContext('2d');
  p.px.forEach((c, i) => {
    if (!c) return;
    g.fillStyle = c;
    g.fillRect(i % p.w, Math.floor(i / p.w), 1, 1);
  });
  return cv.toDataURL('image/png');
}
function resize(p, w, hh) {
  const px = new Array(w * hh).fill(null),
    ox = Math.floor((w - p.w) / 2),
    oy = hh - p.h; // a thing stands on its bottom row: keep the feet where they are
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const nx = x + ox,
        ny = y + oy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < hh) px[ny * w + nx] = p.px[y * p.w + x];
    }
  Object.assign(p, { w, h: hh, px });
}
const snap = () => {
  E.undo.push({ tab: E.tab, ...cur(), px: [...cur().px] });
  if (E.undo.length > 40) E.undo.shift();
};
/** Take back the last change (on whichever picture it was made). */
function undo() {
  const u = E.undo.pop();
  if (!u) return;
  E.tab = u.tab;
  E.pics[u.tab] = { w: u.w, h: u.h, px: u.px };
}
/** What a tab says: which picture, and a small copy of it (or that it is still empty). */
const tabLabel = (k) => [tabName(k), E.pics[k].px.some(Boolean) ? h('img', { src: tabThumb(k), alt: '' }) : h('small', { class: 'dim' }, ' empty')];
/** A stroke is done: Undo can take it back at once, and the tab shows the picture as it is now. */
function afterStroke() {
  const el = root(),
    u = el.querySelector('#spriteUndo'),
    tab = el.querySelector(`[data-pic="${E.tab || 'main'}"]`);
  if (u) u.disabled = !E.undo.length;
  if (tab) tab.replaceChildren(...tabLabel(E.tab));
}
/** Every pixel on the straight line from (x0, y0) to (x1, y1): a quick stroke leaves no gaps. */
const line = (x0, y0, x1, y1, put) => lineCells(x0, y0, x1, y1).forEach(([x, y]) => put(x, y));

/** Keep what is drawn: on this device, and in this story. kind: 'campaign' | 'alter' | 'new' | 'same' */
async function save(kind) {
  if (!E.pics[''].px.some(Boolean)) return toast('Draw the main picture first');
  const pics = {};
  for (const k of E.views) if (E.pics[k] && E.pics[k].px.some(Boolean)) pics[k] = toDataUrl(E.pics[k]);
  const name = E.name.trim() || (E.from && E.from.name) || 'My object';
  let o;
  const fine = E.res > 1 ? { res: E.res } : {};
  if (kind === 'same') {
    o = { ...E.edit, name, base: E.base, pics, in: {} };
    delete o.tinker; // drawn on by hand: no longer what Tinker together put together
  } else if (kind === 'alter') {
    /* asked twice: this replaces the thing wherever it is offered on this device */
    if (
      !(await ask(
        `Permanently alter “${E.from.name}”?\n\nFrom now on your drawing is what you get wherever “${E.from.name}” is offered on this device.`,
        { yes: 'Alter it', danger: true },
      ))
    )
      return;
    if (
      !(await ask('Are you sure? The original picture will no longer be offered here (you can undo this under “Something of your own”).', {
        yes: 'Yes, alter it',
        danger: true,
      }))
    )
      return;
    for (const x of [...OWN.values()]) if (x.slug === E.from.slug) OWN.delete(x.id);
    o = { id: 'o' + Date.now().toString(36), name, cat: E.from.cat || 'own', slug: E.from.slug, base: E.base, pics, in: {}, ...fine };
  } else o = { id: 'o' + Date.now().toString(36), name, cat: kind === 'campaign' ? 'campaign' : E.cat, base: E.base, pics, in: {}, ...fine };
  OWN.set(o.id, o);
  if (!(await keepOwn())) toast('This device could not keep the drawing: it is in this story only');
  try {
    const id = await useOwn(o);
    const done = E.o.onSave;
    close();
    toast(
      kind === 'alter'
        ? `“${name}” now stands in for the original`
        : kind === 'campaign'
          ? `“${name}” is kept under Campaign sprites`
          : `“${name}” is saved`,
    );
    if (done) done(id, o);
  } catch (e) {
    toast(e.message);
  }
}

function draw() {
  const el = root(),
    p = cur(),
    cell = Math.max(E.res > 1 ? 2 : 5, Math.floor(Math.min(500, innerWidth - 40) / Math.max(p.w, p.h))),
    cv = Object.assign(document.createElement('canvas'), { width: p.w * cell, height: p.h * cell, id: 'spriteCanvas' }),
    g = cv.getContext('2d');
  const bg = (x, y) => ((x + y) % 2 ? '#2a2631' : '#221f29');
  const paint = () => {
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        g.fillStyle = p.px[y * p.w + x] || bg(x, y);
        g.fillRect(x * cell, y * cell, cell, cell);
      }
    /* tile lines: a tile is 16 pixels of a figure */
    const tile = 16 * E.res;
    g.fillStyle = 'rgba(255,255,255,.12)';
    for (let x = tile; x < p.w; x += tile) g.fillRect(x * cell, 0, 1, p.h * cell);
    for (let y = p.h - tile; y > 0; y -= tile) g.fillRect(0, y * cell, p.w * cell, 1);
  };
  paint();
  const at = (ev) => {
    const r = cv.getBoundingClientRect();
    return [Math.floor(((ev.clientX - r.left) / r.width) * p.w), Math.floor(((ev.clientY - r.top) / r.height) * p.h)];
  };
  /** A shape dragged from one pixel to another, laid over the picture as it was when the drag began: drawn again at
   * every move, so it follows the pointer; a line takes the brush along it, an edge is as wide as the brush. */
  const shape = (it) => {
    p.px = [...it.before];
    const [x0, y0] = it.from,
      [x1, y1] = it.to;
    if (E.tool === 'line') line(x0, y0, x1, y1, (x, y) => stamp(x, y, null));
    else
      for (const [x, y] of shapeCells(E.tool, x0, y0, x1, y1, E.filled, E.size || 1))
        if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.px[y * p.w + x] = E.col;
    paint();
  };
  const apply = (x, y) => stamp(x, y, g);
  /** The brush (or the fill, or the colour picker) at one pixel; `ctx`: where to show it at once (none while a shape
   *  is dragged: the picture is painted once it is all there). */
  const stamp = (x, y, ctx) => {
    if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
    const i = y * p.w + x;
    if (E.tool === 'pick') {
      if (p.px[i]) E.col = p.px[i];
      E.tool = 'pen';
      return syncTools();
    }
    if (E.tool === 'fill') {
      /* the colour runs over every pixel joined to this one that is the same as it (the see-through ones too) */
      const from = p.px[i];
      if (from === E.col) return;
      for (const k of fillCells(p.w, p.h, x, y, (n) => p.px[n] === from)) p.px[k] = E.col;
      return paint();
    }
    const n = E.size || 1,
      o = (n - 1) >> 1;
    for (let dy = 0; dy < n; dy++)
      for (let dx = 0; dx < n; dx++) {
        const X = x + dx - o,
          Y = y + dy - o;
        if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
        const k = Y * p.w + X;
        p.px[k] = E.tool === 'erase' ? null : E.col;
        if (!ctx) continue;
        ctx.fillStyle = p.px[k] || bg(X, Y);
        ctx.fillRect(X * cell, Y * cell, cell, cell);
      }
  };
  dragOn(cv, {
    down(ev) {
      if (E.tool !== 'pick') snap(); // picking a colour changes no pixel: nothing to undo
      if (isShape(E.tool)) {
        const it = { shape: true, from: at(ev), to: at(ev), before: [...p.px] };
        shape(it);
        return it;
      }
      const it = { paint: E.tool === 'pen' || E.tool === 'erase', last: at(ev) };
      apply(...it.last);
      return it;
    },
    move(ev, it) {
      if (it.shape) {
        const to = at(ev);
        if (to[0] !== it.to[0] || to[1] !== it.to[1]) shape(Object.assign(it, { to }));
        return;
      }
      if (!it.paint) return;
      const [x, y] = at(ev);
      line(...it.last, x, y, apply); // the pen joins the points of a drag, however fast it goes
      it.last = [x, y];
    },
    up: afterStroke,
  });
  const btn = (label, fn, o = {}) => actBtn(label, fn, o, draw);
  const tool = (id, label) => actBtn(label, () => (E.tool = id), { 'data-tool': id, class: E.tool === id ? 'on' : '' }, syncTools);
  const name = h('input', {
    id: 'spriteName',
    class: 'grow',
    placeholder: 'What is it?',
    maxlength: 30,
    value: E.name,
    oninput: () => (E.name = name.value),
  });
  const sizes = (k) => {
    const all = [8, 12, 16, 20, 24, 28, 32, 40, 48, 64].map((n) => n * E.res).filter((n) => n <= E.max);
    const s = h(
      'select',
      {
        'data-size': k,
        onchange: () => {
          snap();
          resize(p, k === 'w' ? +s.value : p.w, k === 'h' ? +s.value : p.h);
          draw();
        },
      },
      [...new Set([...all, p[k]])]
        .sort((a, b) => a - b)
        .map((n) => h('option', { value: n, selected: n === p[k] }, String(Math.round((n / E.res) * 10) / 10))), // in a figure's pixels
    );
    return s;
  };
  const others = E.views.filter((k) => k !== E.tab && E.pics[k] && E.pics[k].px.some(Boolean));
  const cats = [['own', 'My objects'], ...PIXEL.filter((c) => c.group === 'thing').map((c) => [c.id, c.label])];
  const catSel = h(
    'select',
    { id: 'spriteCat', onchange: () => (E.cat = catSel.value) },
    cats.map(([id, label]) => h('option', { value: id, selected: id === E.cat }, label)),
  );
  el.replaceChildren(
    h(
      'div',
      { class: 'sheet spritesheet' },
      h(
        'header',
        {},
        h('b', {}, 'Sprite editor'),
        h(
          'span',
          { class: 'dim small' },
          (E.from ? `Editing “${E.from.name}”` : E.edit ? `Editing “${E.edit.name}”` : 'A new object — up to 3 × 2 tiles (a car, a wagon)') +
            (E.res > 1 ? ` — finely drawn: ${E.res} × ${E.res} pixels to one of a figure’s` : ''),
        ),
        h('span', { class: 'grow' }),
        h('button', { id: 'spriteClose', onclick: leave }, 'Close'),
      ),
      h(
        'div',
        { class: 'spritebody' },
        h(
          'div',
          { class: 'spritecanvas' },
          h(
            'div',
            { class: 'tabs spritetabs' },
            E.views.map((k) => btn(tabLabel(k), () => (E.tab = k), { 'data-pic': k || 'main', class: E.tab === k ? 'on' : '' })),
          ),
          cv,
        ),
        h(
          'div',
          { class: 'spritetools' },
          h('div', { class: 'row' }, tool('pen', 'Draw'), tool('erase', 'Erase'), tool('fill', 'Fill'), tool('pick', 'Pick colour')),
          h(
            'div',
            { class: 'row', id: 'spriteShapes' },
            SHAPES.map(([k, label]) => tool(k, label)),
            actBtn(
              E.filled ? 'Filled ✓' : 'Filled',
              () => (E.filled = !E.filled),
              {
                id: 'spriteFilled',
                class: E.filled ? 'on' : '',
                title: 'A rectangle, a square, a circle or an oval filled in, or only its edge (as wide as the brush)',
              },
              syncTools,
            ),
          ),
          h(
            'div',
            { class: 'row', id: 'brushSizes' },
            h('span', { class: 'dim small' }, 'Brush'),
            [1, 2, 3, 4, ...(E.res >= 8 ? [8] : [])].map((n) =>
              actBtn(`${n}×${n}`, () => (E.size = n), { 'data-brush': n, class: (E.size || 1) === n ? 'on' : '' }, syncTools),
            ),
            h('span', { class: 'grow' }),
            h(
              'label',
              { class: 'row anycol', title: 'Any colour at all' },
              h('span', { class: 'dim small' }, 'Any colour'),
              h('input', {
                type: 'color',
                id: 'spriteAnyCol',
                value: /^#[0-9a-f]{6}$/i.test(E.col) ? E.col : '#888888',
                oninput: (ev) => {
                  E.col = ev.target.value;
                  if (E.tool === 'erase' || E.tool === 'pick') E.tool = 'pen';
                },
                onchange: syncTools,
              }),
            ),
          ),
          h(
            'div',
            { class: 'swatches' },
            PALETTE.map((c) =>
              actBtn(
                '',
                () => {
                  E.col = c;
                  if (E.tool === 'erase' || E.tool === 'pick') E.tool = 'pen'; // (a shape or the fill stays chosen)
                },
                { class: 'sw' + (c === E.col ? ' on' : ''), style: `background:${c}`, 'data-col': c, title: c },
                syncTools,
              ),
            ),
          ),
          h(
            'div',
            { class: 'row' },
            h('span', { class: 'dim small' }, 'Wide'),
            sizes('w'),
            h('span', { class: 'dim small' }, 'Tall'),
            sizes('h'),
            h('span', { class: 'dim small' }, '(a tile is 16, a person 16 × 33)'),
          ),
          E.max === NEW_MAX &&
            h(
              'div',
              { class: 'row', id: 'sizePresets' },
              h('span', { class: 'dim small' }, 'Tiles'),
              PRESETS.map(([tw, th]) =>
                h(
                  'button',
                  {
                    'data-tiles': `${tw}x${th}`,
                    class: p.w === tw * 16 && p.h === th * 16 ? 'on' : '',
                    title: tw === 3 ? 'Large: a car, a cart, a wagon' : '',
                    onclick: () => {
                      snap();
                      resize(p, tw * 16, th * 16);
                      draw();
                    },
                  },
                  `${tw} × ${th}`,
                ),
              ),
            ),
          h(
            'div',
            { class: 'row' },
            btn('↶ Undo', undo, { id: 'spriteUndo', disabled: !E.undo.length, title: 'Take back the last change (Ctrl+Z)' }),
            btn('Mirror', () => {
              snap();
              const px = [];
              for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) px.push(p.px[y * p.w + (p.w - 1 - x)]);
              p.px = px;
            }),
            btn('Clear', () => {
              snap();
              p.px = new Array(p.w * p.h).fill(null);
            }),
          ),
          others.length > 0 &&
            h(
              'div',
              { class: 'row' },
              h('span', { class: 'dim small' }, 'Start this picture from'),
              others.map((k) =>
                btn(tabName(k), () => {
                  snap();
                  E.pics[E.tab] = { w: E.pics[k].w, h: E.pics[k].h, px: [...E.pics[k].px] };
                }),
              ),
            ),
          h(
            'label',
            { class: 'row' },
            h('input', {
              type: 'checkbox',
              checked: E.base === 'side',
              onchange: (ev) => {
                E.base = ev.target.checked ? 'side' : 'front';
                draw();
              },
            }),
            h('span', {}, 'The first picture shows the thing from the side'),
          ),
          h('div', { class: 'row' }, name),
          /* how to keep it */
          E.from && E.from.slug
            ? h(
                'div',
                { class: 'card' },
                h('button', { class: 'primary', id: 'spriteSave', onclick: () => save('campaign') }, 'Save to campaign sprites'),
                h('small', { class: 'dim' }, 'An edited copy with all its pictures. The original stays as it is.'),
                h('button', { id: 'spriteAlter', class: 'danger', onclick: () => save('alter') }, 'Permanently alter asset'),
                h('small', { class: 'dim' }, 'Your drawing stands in for the original wherever it is offered on this device.'),
              )
            : E.edit
              ? h('div', { class: 'card' }, h('button', { class: 'primary', id: 'spriteSave', onclick: () => save('same') }, 'Save changes'))
              : h(
                  'div',
                  { class: 'card' },
                  h('div', { class: 'row' }, h('span', { class: 'dim small' }, 'Save into'), catSel),
                  h('button', { class: 'primary', id: 'spriteSave', onclick: () => save('new') }, 'Save object'),
                ),
          h(
            'small',
            { class: 'dim' },
            'Drawings are kept on this device. Put on a stage they are sent into the story, so the other player sees them too.',
          ),
        ),
      ),
    ),
  );
}
export async function openSpriteEditor(o = {}) {
  Object.assign(E, { o, tab: '', undo: [], tool: 'pen', from: o.from || null, edit: o.edit || null, cat: 'own', pics: {}, thumbs: {} });
  const urls = o.edit ? o.edit.pics : o.from ? o.from.urls : {};
  E.base = (o.edit ? o.edit.base : o.from && o.from.base) || 'front';
  E.name = o.edit ? o.edit.name : o.from ? o.from.name : '';
  E.res = FINE.includes((o.edit || o.from || {}).res) ? (o.edit || o.from).res : 1;
  E.views = urls.down ? ALL_VIEWS : VIEWS;
  for (const k of E.views) E.pics[k] = (urls[k] && (await readPixels(urls[k], E.res))) || blank(16 * E.res, 16 * E.res);
  /* an empty picture starts at the size of the main one */
  for (const k of E.views.slice(1)) if (!E.pics[k].px.some(Boolean)) E.pics[k] = blank(E.pics[''].w, E.pics[''].h);
  E.max = o.from || o.edit ? 64 * E.res : NEW_MAX;
  ov.open();
  document.removeEventListener('keydown', keys, true);
  document.addEventListener('keydown', keys, true);
}
