/* Tinker together: put pictures together into a new object. Any thing of the library, any object of mine, any picture
 * of this story is a piece on the table; a piece is moved, made larger or smaller, stretched, turned, leaned, flipped,
 * coloured, made lighter or darker, made see-through, cut away from any side, copied, mirrored and laid over or under
 * the others. What the table shows is saved as one new object, as fine as chosen.
 *
 *   openTinker({ from, edit, onSave(assetId, object) })
 *     from   [{ name, src, res }]   pictures to start with (the thing chosen on the stage); nothing: an empty table
 *     edit   one of my own objects that was tinkered together (it keeps how: object.tinker), to go on with it
 *
 * The new object is one of my own (catalog.js OWN, kept on this device) and is sent into the story like a drawing of
 * the sprite editor — which can draw on it afterwards.
 *   object.res      how fine it is: so many of its pixels to one pixel of a figure (1 to 4, or 8: sharp)
 *   object.tinker   { res, pics: [src], parts: [{ pic, name, res, x, y, size, wide, tall, rot, fx, fy, tint, amt,
 *                   lean, light, alpha, l, r, t, b }] } — the table as it was, so it can be opened again
 */
import { h, toast } from '../core/dom.js';
import { ask } from '../core/ask.js';
import { topModal } from '../core/overlay.js';
import { app } from '../core/state.js';
import { OWN, keepOwn, allItems, picturesOf, plainName, assetUrl } from '../core/catalog.js';
import { overlay, actBtn, dragOn, loadImage } from './overlay.js';
import { useOwn } from './spriteed.js';
import { FINE } from '../shared/limits.js';
import { shapeCells } from '../shared/shapes.js';

/** The table: so many of a figure's pixels each way (six tiles). */
export const BOARD = 96;
const SHOW = 5; // the marks over the table (grid, the frame of the chosen piece) are drawn so many times finer
const IDEAS = ['wing', 'wheel', 'horn', 'chair', 'lamp', 'skull', 'tree', 'hat', 'tail', 'eye'];
const TINTS = ['#b3342c', '#d98b2b', '#e9c45a', '#5fae5a', '#34566b', '#48305a', '#a8697a', '#e4dfd0', '#0b0a10'];
/** Plain shapes to lay down, as wide and as tall as so many of a figure's pixels (drawn as fine as the table). */
const SHAPE_PIECES = [
  ['square', 'Square', 16, 16],
  ['rect', 'Rectangle', 24, 12],
  ['circle', 'Circle', 16, 16],
  ['oval', 'Oval', 24, 14],
];
/** A plain shape as a picture: grey, to be coloured (or filled with a colour) like any piece. */
function shapePicture(kind, w, hh, res) {
  const W = w * res,
    H = hh * res,
    cv = Object.assign(document.createElement('canvas'), { width: W, height: H }),
    g = cv.getContext('2d');
  g.fillStyle = '#9a979a';
  for (const [x, y] of shapeCells(kind, 0, 0, W - 1, H - 1, true)) g.fillRect(x, y, 1, 1);
  return cv.toDataURL('image/png');
}
/** A piece as it is first laid down. */
const PLAIN = {
  size: 100,
  wide: 100,
  tall: 100,
  rot: 0,
  lean: 0,
  fx: false,
  fy: false,
  tint: TINTS[0],
  amt: 0,
  flat: false, // filled with its colour: all of it that shows is that one colour
  light: 0,
  alpha: 100,
  l: 0,
  r: 0,
  t: 0,
  b: 0,
};

const T = {
  o: {},
  parts: [], // from the bottom of the pile to the top
  sel: null,
  undo: [],
  name: '',
  res: 2,
  resSet: false, // the fineness was chosen by hand: a new piece no longer changes it
  q: '',
  edit: null,
  dirty: false,
  n: 0,
};
const ov = overlay('#tinker', draw, { make: true }),
  root = () => ov.el,
  close = () => {
    ov.close();
    document.removeEventListener('keydown', keys, true);
  };
const canvasOf = (w, hh) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, hh) });
const sel = () => T.parts.find((p) => p.id === T.sel) || null;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

async function leave() {
  if (
    T.dirty &&
    !(await ask('Leave the table? What you put together is not saved yet.', { yes: 'Leave without it', no: 'Go on tinkering', danger: true }))
  )
    return;
  close();
}
/** Escape leaves (a field only loses the focus), Ctrl+Z takes back, the arrows nudge the chosen piece, Delete removes it. */
function keys(ev) {
  if (root().hidden || topModal() || ev.defaultPrevented) return;
  const a = document.activeElement,
    typing = a && root().contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== 'range';
  const mine = () => {
    ev.preventDefault();
    ev.stopImmediatePropagation();
  };
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'z' && !typing) {
    mine();
    if (T.undo.length) {
      undo();
      draw();
    }
    return;
  }
  if (ev.key === 'Escape') {
    mine();
    if (typing) return void a.blur();
    return void leave();
  }
  const p = sel();
  if (!p || typing) return;
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
  if (step) {
    mine();
    snap();
    const far = ev.shiftKey ? 8 : 1;
    p.x = clamp(p.x + step[0] * far, 0, BOARD);
    p.y = clamp(p.y + step[1] * far, 0, BOARD);
    paint();
    syncUndo();
  } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
    mine();
    remove(p);
    draw();
  }
}

/* ---------- the pieces ---------- */
const snap = () => {
  T.undo.push({ parts: T.parts.map((p) => ({ ...p })), sel: T.sel });
  if (T.undo.length > 60) T.undo.shift();
  T.dirty = true;
};
function undo() {
  const u = T.undo.pop();
  if (!u) return;
  T.parts = u.parts;
  T.sel = u.sel;
}
function syncUndo() {
  const u = root().querySelector('#tkUndo');
  if (u) u.disabled = !T.undo.length;
}
/** A picture that lasts: a library file or a picture written out — a picture of one story is written out. */
function lasting(img, src) {
  if (src.startsWith('data:') || src.startsWith('px/')) return src;
  const cv = canvasOf(img.naturalWidth, img.naturalHeight);
  cv.getContext('2d').drawImage(img, 0, 0);
  return cv.toDataURL('image/png');
}
/** Lay a picture on the table. `as`: how it lies (a copy, a piece of a table opened again). */
async function addPart(src, name, res = 1, as = null) {
  const img = await loadImage(src);
  if (!img) return null;
  const n = T.parts.length,
    part = {
      ...PLAIN,
      x: BOARD / 2 + ((n % 5) - 2) * 3, // (a little beside the last one: nothing lies hidden under another)
      y: BOARD / 2 + ((n % 3) - 1) * 3,
      ...(as || {}),
      id: ++T.n,
      src: lasting(img, src),
      name: name || 'piece',
      res: FINE.includes(res) ? res : 1,
      img,
      cache: null,
      sig: '',
    };
  T.parts.push(part);
  T.sel = part.id;
  if (!T.resSet) T.res = Math.max(T.res, part.res);
  return part;
}
function remove(p) {
  snap();
  T.parts = T.parts.filter((x) => x !== p);
  T.sel = T.parts.length ? T.parts[T.parts.length - 1].id : null;
}
function copy(p, mirrored) {
  snap();
  const c = { ...p, id: ++T.n, cache: null, sig: '' };
  if (mirrored) {
    /* its twin on the other side of the table's middle: a second wing, the other horn */
    c.x = BOARD - p.x;
    c.fx = !p.fx;
    c.rot = -p.rot;
    c.lean = -(p.lean || 0);
    if (Math.abs(c.x - p.x) < 1) c.x = clamp(p.x + (p.img.naturalWidth / p.res) * (p.size / 100) * (p.wide / 100), 0, BOARD);
  } else {
    c.x = clamp(p.x + 6, 0, BOARD);
    c.y = clamp(p.y + 6, 0, BOARD);
  }
  T.parts.splice(T.parts.indexOf(p) + 1, 0, c);
  T.sel = c.id;
}
function order(p, up) {
  const i = T.parts.indexOf(p),
    j = i + (up ? 1 : -1);
  if (j < 0 || j >= T.parts.length) return;
  snap();
  T.parts.splice(i, 1);
  T.parts.splice(j, 0, p);
}

/** A piece's own picture after its colour, its light and what is cut away of it (made again only when those change). */
function treated(p) {
  const sig = [p.tint, p.amt, p.flat, p.light, p.l, p.r, p.t, p.b].join();
  if (p.cache && p.sig === sig) return p.cache;
  const w = p.img.naturalWidth,
    hh = p.img.naturalHeight,
    cv = canvasOf(w, hh),
    g = cv.getContext('2d');
  g.drawImage(p.img, 0, 0);
  if (p.flat) {
    g.fillStyle = p.tint; // filled with the colour: one colour all over (its shape stays its own, below)
    g.fillRect(0, 0, w, hh);
  } else if (p.amt > 0) {
    g.globalCompositeOperation = 'color'; // the colour changes, light and shade stay
    g.globalAlpha = p.amt / 100;
    g.fillStyle = p.tint;
    g.fillRect(0, 0, w, hh);
  }
  if (p.light) {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = (Math.abs(p.light) / 100) * 0.85;
    g.fillStyle = p.light > 0 ? '#ffffff' : '#000000';
    g.fillRect(0, 0, w, hh);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-in'; // ...and its shape stays its own
  g.drawImage(p.img, 0, 0);
  g.globalCompositeOperation = 'source-over';
  const cut = (pc, len) => Math.round((len * pc) / 100);
  g.clearRect(0, 0, cut(p.l, w), hh);
  g.clearRect(w - cut(p.r, w), 0, cut(p.r, w), hh);
  g.clearRect(0, 0, w, cut(p.t, hh));
  g.clearRect(0, hh - cut(p.b, hh), w, cut(p.b, hh));
  p.cache = cv;
  p.sig = sig;
  return cv;
}
/** How large one pixel of a piece's picture lies on the table, in a figure's pixels: [across, down]. */
const grain = (p) => [((p.size / 100) * (p.wide / 100)) / p.res, ((p.size / 100) * (p.tall / 100)) / p.res];
/** How far a leaning piece goes sideways for each pixel down. */
const slant = (p) => Math.tan(((p.lean || 0) * Math.PI) / 180);
/** Draw a piece where it lies, `f` pixels to one of a figure's. */
function put(g, p, f) {
  const cv = treated(p),
    [kx, ky] = grain(p);
  g.save();
  g.translate(Math.round(p.x * f), Math.round(p.y * f));
  g.rotate((p.rot * Math.PI) / 180);
  g.transform(1, 0, slant(p), 1, 0, 0); // leaning: its top goes one way, its foot the other
  g.scale((p.fx ? -1 : 1) * kx * f, (p.fy ? -1 : 1) * ky * f);
  g.globalAlpha = p.alpha / 100;
  g.drawImage(cv, -Math.floor(cv.width / 2), -Math.floor(cv.height / 2));
  g.restore();
}
/** The whole table as one picture, `f` pixels to one of a figure's. */
function flat(f) {
  const cv = canvasOf(BOARD * f, BOARD * f),
    g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  for (const p of T.parts) put(g, p, f);
  return cv;
}
/** A point of the table in a piece's own picture: [x, y] in its pixels (outside the picture too). */
function inPiece(p, x, y) {
  const a = (p.rot * Math.PI) / 180,
    dx = x - p.x,
    dy = y - p.y,
    [kx, ky] = grain(p),
    v0 = -dx * Math.sin(a) + dy * Math.cos(a),
    u = (dx * Math.cos(a) + dy * Math.sin(a) - slant(p) * v0) / kx,
    v = v0 / ky,
    cv = treated(p);
  return [Math.floor((p.fx ? -u : u) + Math.floor(cv.width / 2)), Math.floor((p.fy ? -v : v) + Math.floor(cv.height / 2))];
}
/** The piece under a point of the table: the topmost one painted there, else the topmost whose frame holds it. */
function pieceAt(x, y) {
  let framed = null;
  for (const p of [...T.parts].reverse()) {
    const cv = treated(p),
      [sx, sy] = inPiece(p, x, y);
    if (sx < 0 || sy < 0 || sx >= cv.width || sy >= cv.height) continue;
    if (cv.getContext('2d').getImageData(sx, sy, 1, 1).data[3] > 20) return p;
    framed = framed || p;
  }
  return framed;
}
/** The four corners of a piece on the table. */
function corners(p) {
  const w = p.img.naturalWidth,
    hh = p.img.naturalHeight,
    [kx, ky] = grain(p),
    a = (p.rot * Math.PI) / 180,
    x0 = -Math.floor(w / 2),
    y0 = -Math.floor(hh / 2);
  return [
    [x0, y0],
    [x0 + w, y0],
    [x0 + w, y0 + hh],
    [x0, y0 + hh],
  ].map(([u, v]) => {
    const Y = v * ky * (p.fy ? -1 : 1),
      X = u * kx * (p.fx ? -1 : 1) + slant(p) * Y;
    return [p.x + X * Math.cos(a) - Y * Math.sin(a), p.y + X * Math.sin(a) + Y * Math.cos(a)];
  });
}

/** Draw the table again (not the tools): after a piece moved, or a slider did. */
function paint() {
  const el = root(),
    cv = el.querySelector('#tinkerCanvas'),
    marks = el.querySelector('#tinkerMarks');
  if (!cv) return;
  const f = T.res;
  if (cv.width !== BOARD * f) cv.width = cv.height = BOARD * f;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, cv.width, cv.height);
  g.imageSmoothingEnabled = false;
  for (const p of T.parts) put(g, p, f);
  const m = marks.getContext('2d'),
    s = SHOW;
  m.clearRect(0, 0, marks.width, marks.height);
  m.fillStyle = 'rgba(255,255,255,.1)'; // tile lines: a tile is 16 of a figure's pixels
  for (let i = 16; i < BOARD; i += 16) {
    m.fillRect(i * s, 0, 1, BOARD * s);
    m.fillRect(0, i * s, BOARD * s, 1);
  }
  const p = sel();
  if (p) {
    const c = corners(p);
    m.strokeStyle = '#e9c45a';
    m.lineWidth = 2;
    m.setLineDash([6, 4]);
    m.beginPath();
    c.forEach(([x, y], i) => (i ? m.lineTo(x * s, y * s) : m.moveTo(x * s, y * s)));
    m.closePath();
    m.stroke();
    m.setLineDash([]);
  }
  const size = el.querySelector('#tinkerSize');
  if (size) size.textContent = sizeText();
}
/** Where the painted pixels lie on a flat table: [x0, y0, x1, y1] in its pixels (x1, y1 past the last), or null. */
function bounds(cv) {
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let x0 = cv.width,
    y0 = cv.height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++)
      if (d[(y * cv.width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
}
/** What is on the table as one picture, cut to what is painted (to whole pixels of a figure): { url, w, h } or null. */
function result() {
  const f = T.res,
    cv = flat(f),
    b = bounds(cv);
  if (!b) return null;
  const x0 = Math.floor(b[0] / f) * f,
    y0 = Math.floor(b[1] / f) * f,
    x1 = Math.ceil(b[2] / f) * f,
    y1 = Math.ceil(b[3] / f) * f,
    out = canvasOf(x1 - x0, y1 - y0);
  out.getContext('2d').drawImage(cv, -x0, -y0);
  return { url: out.toDataURL('image/png'), w: (x1 - x0) / f, h: (y1 - y0) / f };
}
function sizeText() {
  if (!T.parts.length) return 'An empty table: six tiles each way';
  const b = bounds(flat(1));
  if (!b) return 'Nothing of it shows';
  const tiles = (n) => Math.round((n / 16) * 10) / 10;
  return `${b[2] - b[0]} × ${b[3] - b[1]} of a figure’s pixels — ${tiles(b[2] - b[0])} × ${tiles(b[3] - b[1])} tiles (a person is 1 × 2)`;
}

/** Keep what is on the table as an object of my own, and send it into this story. */
async function save(asNew) {
  if (!T.parts.length) return toast('Lay at least one picture on the table first');
  const pic = result();
  if (!pic) return toast('Nothing of it shows: make a piece less see-through, or cut less away');
  const name = T.name.trim() || 'Tinkered thing',
    pics = [...new Set(T.parts.map((p) => p.src))],
    tinker = {
      res: T.res,
      pics,
      parts: T.parts.map((p) => ({
        pic: pics.indexOf(p.src),
        name: p.name,
        res: p.res,
        ...Object.fromEntries(['x', 'y', ...Object.keys(PLAIN)].map((k) => [k, p[k]])),
      })),
    },
    made = { name, base: 'front', pics: { '': pic.url }, in: {}, res: T.res, tinker },
    o = T.edit && !asNew ? { ...T.edit, ...made } : { id: 'o' + Date.now().toString(36), cat: 'own', ...made };
  OWN.set(o.id, o);
  if (!(await keepOwn())) toast('This device could not keep the object: it is in this story only');
  try {
    const id = await useOwn(o);
    const done = T.o.onSave;
    T.dirty = false;
    close();
    toast(`“${name}” is saved under My objects`);
    if (done) done(id, o);
  } catch (e) {
    toast(e.message);
  }
}

/* ---------- the screen ---------- */
/** What a search finds, as pieces to lay down: { name, src, res }. Nothing typed: my objects and this story's pictures. */
function finds() {
  const code = app.code,
    piece = (asset, name) => {
      const all = picturesOf(code, asset, true); // a thing drawn finer than the stage lays its fine picture down
      return all ? { name, src: all.pics[''].url, res: all.res || 1, asset } : null;
    };
  const words = T.q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    const story = ((app.S && app.S.assets) || []).filter((a) => a.kind === 'sprite' && !a.part),
      sent = new Set([...OWN.values()].map((o) => o.in && o.in[code]).filter(Boolean));
    return [
      ...[...OWN.values()].map((o) => piece('own:' + o.id, o.name)),
      ...story.filter((a) => !sent.has(a.id)).map((a) => ({ name: a.name, src: assetUrl(code, 'c:' + a.id), res: a.res || 1, asset: 'c:' + a.id })),
    ].filter(Boolean);
  }
  const out = [];
  for (const i of allItems()) {
    const text = (i.name + ' ' + (i.title || '')).toLowerCase();
    if (!words.every((w) => text.includes(w))) continue;
    const it = piece(i.asset, i.own ? i.name : i.title || plainName(i.asset) || i.name);
    if (it) out.push(it);
    if (out.length >= 60) break;
  }
  return out;
}

function draw() {
  const el = root(),
    p = sel(),
    btn = (label, fn, o = {}) => actBtn(label, fn, o, draw);
  /* the table: the picture itself, and over it the marks that are not part of it */
  const cv = Object.assign(canvasOf(BOARD * T.res, BOARD * T.res), { id: 'tinkerCanvas' }),
    marks = Object.assign(canvasOf(BOARD * SHOW, BOARD * SHOW), { id: 'tinkerMarks' }),
    table = h('div', { class: 'tinkertable' + (T.res >= 8 ? ' sharp' : ''), id: 'tinkerTable' }, cv, marks); // sharp: shown smaller than drawn, so smoothly
  const at = (ev) => {
    const r = table.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * BOARD, ((ev.clientY - r.top) / r.height) * BOARD];
  };
  dragOn(table, {
    down(ev) {
      const [x, y] = at(ev),
        hit = pieceAt(x, y);
      if (!hit) return null;
      const was = T.sel;
      T.sel = hit.id;
      if (was !== hit.id) paint();
      return { p: hit, x, y, px: hit.x, py: hit.y, moved: false, picked: was !== hit.id };
    },
    move(ev, it) {
      const [x, y] = at(ev);
      if (!it.moved) {
        if (Math.hypot(x - it.x, y - it.y) < 0.6) return;
        snap();
        it.moved = true;
      }
      const f = T.res;
      it.p.x = clamp(Math.round((it.px + x - it.x) * f) / f, 0, BOARD);
      it.p.y = clamp(Math.round((it.py + y - it.y) * f) / f, 0, BOARD);
      paint();
    },
    up(ev, it) {
      if (it.picked || it.moved) draw(); // the tools are those of the piece now chosen
    },
  });

  /* one slider of the chosen piece: it changes the table as it moves; the whole move is one step to take back */
  const slider = (id, label, key, min, max, show, step = 1) => {
    let live = false;
    const out = h('small', { class: 'dim tkval' }, show(p[key]));
    const s = h('input', {
      type: 'range',
      id,
      min,
      max,
      step,
      value: p[key],
      oninput: () => {
        if (!live) snap();
        live = true;
        p[key] = +s.value;
        out.textContent = show(p[key]);
        paint();
        syncUndo();
      },
      onchange: () => (live = false),
    });
    return h('label', { class: 'row tkrow' }, h('span', { class: 'tklab' }, label), s, out);
  };
  const pc = (v) => v + '%',
    deg = (v) => v + '°',
    change = (fn) => () => {
      snap();
      fn();
    };
  const name = h('input', {
    id: 'tinkerName',
    class: 'grow',
    placeholder: 'What is it?',
    maxlength: 30,
    value: T.name,
    oninput: () => (T.name = name.value),
  });
  /* the pictures to lay down */
  const picks = h('div', { class: 'tinkerpicks', id: 'tinkerPicks' });
  const fill = () => {
    const found = finds();
    picks.replaceChildren(
      ...found.map((f) =>
        h(
          'button',
          {
            class: 'tinkerpick',
            title: f.name,
            'aria-label': f.name,
            'data-asset': f.asset,
            onclick: async () => {
              snap();
              if (!(await addPart(f.src, f.name, f.res))) {
                T.undo.pop();
                return toast('That picture could not be loaded');
              }
              draw();
            },
          },
          h('img', { src: f.src, alt: '', draggable: 'false' }),
        ),
      ),
    );
    if (!found.length)
      picks.append(
        h(
          'p',
          { class: 'dim small' },
          T.q.trim() ? 'Nothing found.' : 'Type a word to look through everything: a wing, a wheel, a horn… Your own objects are offered here too.',
        ),
      );
  };
  fill();
  const find = h('input', {
    type: 'search',
    id: 'tinkerFind',
    class: 'grow',
    placeholder: 'Find a picture: wing, wheel, chair…',
    value: T.q,
    enterkeyhint: 'search',
    oninput: () => {
      T.q = find.value;
      fill();
    },
  });

  el.replaceChildren(
    h(
      'div',
      { class: 'sheet spritesheet tinkersheet' },
      h(
        'header',
        {},
        h('b', {}, 'Tinker together'),
        h(
          'span',
          { class: 'dim small' },
          T.edit ? `Going on with “${T.edit.name}”` : 'Lay pictures on the table, reshape them, and save the lot as a new object',
        ),
        h('span', { class: 'grow' }),
        h('button', { id: 'tinkerClose', onclick: leave }, 'Close'),
      ),
      h(
        'div',
        { class: 'spritebody tinkerbody' },
        h(
          'div',
          { class: 'tinkerleft' },
          table,
          h('small', { class: 'dim', id: 'tinkerSize' }, ''),
          h(
            'div',
            { class: 'row' },
            btn('↶ Undo', undo, { id: 'tkUndo', disabled: !T.undo.length, title: 'Take back the last change (Ctrl+Z)' }),
            h('span', { class: 'dim small' }, 'Drawn'),
            [1, 2, 3, 4, 8].map((n) =>
              btn(
                { 1: 'coarse', 2: 'fine', 3: 'finer', 4: 'finest', 8: 'sharp' }[n],
                () => {
                  T.res = n;
                  T.resSet = true;
                  T.dirty = true;
                },
                { 'data-tkres': n, class: T.res === n ? 'on' : '', title: `${n} × ${n} pixels to one pixel of a figure` },
              ),
            ),
          ),
          h(
            'small',
            { class: 'dim' },
            'Coarse is the plain pixel of the old pictures. Finer keeps more of a piece when it is shrunk or turned; sharp is as fine as the sharpest things of the library.',
          ),
          T.parts.length > 0 && h('b', { class: 'actlab' }, 'On the table (the top one first)'),
          h(
            'div',
            { class: 'tkparts', id: 'tkParts' },
            [...T.parts]
              .reverse()
              .map((x) =>
                btn([h('img', { src: x.src, alt: '', draggable: 'false' }), h('span', {}, x.name)], () => (T.sel = x.id), {
                  class: 'tkpart' + (x.id === T.sel ? ' on' : ''),
                  'data-part': x.id,
                }),
              ),
          ),
        ),
        h(
          'div',
          { class: 'spritetools tinkertools' },
          h('div', { class: 'row' }, find),
          h(
            'div',
            { class: 'row tkideas' },
            IDEAS.map((w) => btn(w, () => (T.q = w), { class: 'tkidea' + (T.q === w ? ' on' : ''), 'data-idea': w })),
          ),
          /* plain shapes, to build with: stretched, turned, coloured and cut like any piece */
          h(
            'div',
            { class: 'row tkideas', id: 'tkShapes' },
            h('span', { class: 'dim small' }, 'A shape'),
            SHAPE_PIECES.map(([k, label, w, hh]) =>
              h(
                'button',
                {
                  class: 'tkidea',
                  'data-tkshape': k,
                  title: `Lay a plain ${label.toLowerCase()} on the table`,
                  onclick: async () => {
                    snap();
                    await addPart(shapePicture(k, w, hh, T.res), label.toLowerCase(), T.res);
                    draw();
                  },
                },
                label,
              ),
            ),
          ),
          picks,
          p
            ? h(
                'div',
                { class: 'card tkcard', id: 'tkControls' },
                h('b', {}, p.name),
                slider('tkSize', 'Size', 'size', 10, 400, pc),
                slider('tkWide', 'Wider', 'wide', 20, 300, pc),
                slider('tkTall', 'Taller', 'tall', 20, 300, pc),
                slider('tkTurn', 'Turn', 'rot', -180, 180, deg),
                slider('tkLean', 'Lean', 'lean', -60, 60, deg),
                h(
                  'div',
                  { class: 'row' },
                  btn(
                    '↶ 90°',
                    change(() => (p.rot = ((p.rot - 90 + 540) % 360) - 180)),
                    { id: 'tkTurnL', title: 'A quarter turn to the left' },
                  ),
                  btn(
                    '↷ 90°',
                    change(() => (p.rot = ((p.rot + 90 + 540) % 360) - 180)),
                    { id: 'tkTurnR', title: 'A quarter turn to the right' },
                  ),
                  btn(
                    'Flip ↔',
                    change(() => (p.fx = !p.fx)),
                    { id: 'tkFlipX', class: p.fx ? 'on' : '' },
                  ),
                  btn(
                    'Flip ↕',
                    change(() => (p.fy = !p.fy)),
                    { id: 'tkFlipY', class: p.fy ? 'on' : '' },
                  ),
                ),
                h(
                  'div',
                  { class: 'row tkrow' },
                  h('span', { class: 'tklab' }, 'Colour'),
                  h('input', {
                    type: 'color',
                    id: 'tkTint',
                    value: p.tint,
                    oninput: (ev) => {
                      if (p.tint === ev.target.value) return;
                      snap();
                      p.tint = ev.target.value;
                      if (!p.amt) p.amt = 70;
                      paint();
                    },
                    onchange: draw,
                  }),
                  TINTS.map((c) =>
                    btn(
                      '',
                      change(() => {
                        p.tint = c;
                        if (!p.amt) p.amt = 70;
                      }),
                      { class: 'sw tksw' + (p.amt && p.tint === c ? ' on' : ''), style: `background:${c}`, 'data-tint': c, title: c },
                    ),
                  ),
                ),
                slider('tkTintAmt', 'How much', 'amt', 0, 100, pc),
                h(
                  'div',
                  { class: 'row' },
                  btn(
                    p.flat ? 'Filled with the colour ✓' : 'Fill with the colour',
                    change(() => (p.flat = !p.flat)),
                    { id: 'tkFlat', class: p.flat ? 'on' : '', title: 'All of the piece that shows becomes that one colour' },
                  ),
                ),
                slider('tkLight', 'Light', 'light', -100, 100, (v) => (v > 0 ? 'lighter ' + v : v < 0 ? 'darker ' + -v : 'as it is')),
                slider('tkAlpha', 'Solid', 'alpha', 10, 100, pc),
                h('b', { class: 'actlab' }, 'Cut away'),
                slider('tkCropL', 'Left', 'l', 0, 95, pc),
                slider('tkCropR', 'Right', 'r', 0, 95, pc),
                slider('tkCropT', 'Top', 't', 0, 95, pc),
                slider('tkCropB', 'Bottom', 'b', 0, 95, pc),
                h(
                  'div',
                  { class: 'row' },
                  btn('Copy', () => copy(p, false), { id: 'tkCopy' }),
                  btn('Mirrored copy', () => copy(p, true), { id: 'tkMirror', title: 'Its twin on the other side of the middle: the second wing' }),
                  btn('▲ Over', () => order(p, true), { id: 'tkUp', disabled: T.parts.indexOf(p) === T.parts.length - 1 }),
                  btn('▼ Under', () => order(p, false), { id: 'tkDown', disabled: T.parts.indexOf(p) === 0 }),
                ),
                h(
                  'div',
                  { class: 'row' },
                  btn(
                    'As it was',
                    change(() => Object.assign(p, PLAIN)),
                    { id: 'tkReset', title: 'Its own size, colour and shape again' },
                  ),
                  btn('Take it off', () => remove(p), { id: 'tkRemove', class: 'danger' }),
                ),
              )
            : h(
                'small',
                { class: 'dim', id: 'tkNone' },
                'Pick a picture above to lay it on the table. Press a piece on the table to reshape it; drag it to move it.',
              ),
          h('div', { class: 'row' }, name),
          h(
            'div',
            { class: 'card' },
            T.edit && h('button', { class: 'primary', id: 'tinkerSave', onclick: () => save(false) }, 'Save changes'),
            h(
              'button',
              { class: T.edit ? '' : 'primary', id: T.edit ? 'tinkerSaveNew' : 'tinkerSave', onclick: () => save(true) },
              T.edit ? 'Save as another object' : 'Save as a new object',
            ),
            h(
              'small',
              { class: 'dim' },
              'It is kept under My objects on this device and goes into this story. The sprite editor can draw on it afterwards.',
            ),
          ),
        ),
      ),
    ),
  );
  paint();
}

/** Is the table open? */
export const tinkerOpen = () => !root().hidden;

export async function openTinker(o = {}) {
  Object.assign(T, { o, parts: [], sel: null, undo: [], name: '', res: 2, resSet: false, q: '', edit: o.edit || null, dirty: false });
  const made = o.edit && o.edit.tinker;
  if (made) {
    T.name = o.edit.name || '';
    T.res = [1, ...FINE].includes(made.res) ? made.res : 2;
    T.resSet = true;
    for (const part of made.parts || []) {
      const { pic, name, res, ...as } = part;
      if (made.pics[pic]) await addPart(made.pics[pic], name, res, as); // (a picture that is gone is left out)
    }
  } else if (o.edit) {
    T.edit = null; // drawn by hand: it is one piece of a new object
    await addPart(o.edit.pics[''], o.edit.name, o.edit.res);
  }
  for (const f of o.from || []) await addPart(f.src, f.name, f.res);
  if (T.parts.length) T.sel = T.parts[T.parts.length - 1].id;
  ov.open();
  document.removeEventListener('keydown', keys, true);
  document.addEventListener('keydown', keys, true);
}
