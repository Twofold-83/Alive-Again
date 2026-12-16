/* Shapes for every editor that paints: which cells of a grid a line, a rectangle, a square, a circle or an oval
 * covers, and which a fill reaches — the sprite editor's pixels, the stage's wall and floor tiles and the castle's
 * tiles all use these — and the same shapes as lines on the stage (shapePoints). Pure functions on whole cells; each
 * editor paints the cells its own way.
 *
 *   kind     'line' | 'rect' | 'square' | 'circle' | 'oval' — a shape dragged from one cell to another: a line joins
 *            them; a rectangle or an oval fills the box between them; a square or a circle has equal sides (the
 *            longer of the two, towards where it was dragged)
 *   filled   the inside too, or only the edge
 *   thick    how many cells wide the edge is (the brush) */

/** The kinds of shape, with what an editor's button says. */
export const SHAPES = [
  ['line', 'Line'],
  ['rect', 'Rectangle'],
  ['square', 'Square'],
  ['circle', 'Circle'],
  ['oval', 'Oval'],
];
export const isShape = (tool) => SHAPES.some(([k]) => k === tool);

/** Every cell on the straight line from (x0, y0) to (x1, y1), in order: a quick drag leaves no gaps. */
export function lineCells(x0, y0, x1, y1) {
  const out = [],
    dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  for (let err = dx + dy; ;) {
    out.push([x0, y0]);
    if (x0 === x1 && y0 === y1) return out;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

/** The box [left, top, right, bottom] (cells, both ends in) a drag makes for a shape: as dragged, or with equal sides
 *  for a square and a circle. `aspect`: how wide a cell is to how tall (cells that are not square, like the stage's). */
export function shapeBox(kind, x0, y0, x1, y1, aspect = 1) {
  if (kind === 'square' || kind === 'circle') {
    const w = Math.abs(x1 - x0) * aspect,
      hh = Math.abs(y1 - y0),
      n = Math.max(w, hh);
    x1 = x0 + Math.sign(x1 - x0 || 1) * Math.round(n / aspect);
    y1 = y0 + Math.sign(y1 - y0 || 1) * Math.round(n);
  }
  return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
}

/** For each row of an oval that fills the box: its first and last cell — the pixel art way (Zingl's ellipse), so a
 *  small circle is round and a large one touches all four sides of its box. Returns Map(y -> [x0, x1]). */
function ovalRows(l, t, r, b) {
  const rows = new Map(),
    put = (x, y) => {
      if (y < t || y > b) return;
      const s = rows.get(y);
      rows.set(y, s ? [Math.min(s[0], x), Math.max(s[1], x)] : [x, x]);
    };
  let x0 = l,
    x1 = r,
    a = r - l,
    bb = b - t,
    b1 = bb & 1,
    dx = 4 * (1 - a) * bb * bb,
    dy = 4 * (b1 + 1) * a * a,
    err = dx + dy + b1 * a * a,
    y0 = t + ((bb + 1) >> 1),
    y1 = y0 - b1;
  a *= 8 * a;
  b1 = 8 * bb * bb;
  do {
    put(x1, y0);
    put(x0, y0);
    put(x0, y1);
    put(x1, y1);
    const e2 = 2 * err;
    if (e2 <= dy) {
      y0++;
      y1--;
      err += dy += a;
    }
    if (e2 >= dx || 2 * err > dy) {
      x0++;
      x1--;
      err += dx += b1;
    }
  } while (x0 <= x1);
  while (y0 - y1 <= bb) {
    // a flat oval stops early: finish its tips
    put(x0 - 1, y0);
    put(x1 + 1, y0++);
    put(x0 - 1, y1);
    put(x1 + 1, y1--);
  }
  return rows;
}

/** The cells a shape covers, as [[x, y], ...] (a line: from where it was started to where it ends). */
export function shapeCells(kind, x0, y0, x1, y1, filled = false, thick = 1, aspect = 1) {
  if (kind === 'line') return lineCells(x0, y0, x1, y1);
  const [l, t, r, b] = shapeBox(kind, x0, y0, x1, y1, aspect),
    w = r - l + 1,
    hh = b - t + 1,
    inside = new Uint8Array(w * hh);
  if (kind === 'rect' || kind === 'square') inside.fill(1);
  else for (const [y, [a, z]] of ovalRows(l, t, r, b)) for (let x = Math.max(a, l); x <= Math.min(z, r); x++) inside[(y - t) * w + (x - l)] = 1;
  /* the edge: what is inside but within `thick` steps of the outside (the inside worn away `thick` times) */
  let keep = inside;
  if (!filled)
    for (let k = 0; k < Math.max(1, thick); k++) {
      const worn = new Uint8Array(w * hh);
      for (let y = 0; y < hh; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          worn[i] = keep[i] && x > 0 && y > 0 && x < w - 1 && y < hh - 1 && keep[i - 1] && keep[i + 1] && keep[i - w] && keep[i + w] ? 1 : 0;
        }
      keep = worn;
    }
  const out = [];
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (inside[y * w + x] && (filled || !keep[y * w + x])) out.push([l + x, t + y]);
  return out;
}

/** A fill: every cell reached from (x, y) through cells that are the same as it (side by side, not across corners).
 *  `same(i)` says whether cell i (y * w + x) is like the first. Returns the cells as indices. */
export function fillCells(w, hh, x, y, same) {
  if (x < 0 || y < 0 || x >= w || y >= hh) return [];
  const seen = new Uint8Array(w * hh),
    todo = [y * w + x],
    out = [];
  seen[todo[0]] = 1;
  while (todo.length) {
    const k = todo.pop();
    out.push(k);
    const kx = k % w;
    for (const n of [kx > 0 ? k - 1 : -1, kx < w - 1 ? k + 1 : -1, k >= w ? k - w : -1, k < w * (hh - 1) ? k + w : -1])
      if (n >= 0 && !seen[n]) {
        seen[n] = 1;
        if (same(n)) todo.push(n);
      }
  }
  return out;
}

/** A shape as a line on the stage: the points [x, y, x, y, ...] of a drag from (x0, y0) to (x1, y1) in stage units
 *  (0 to 1 each way; `aspect` is how wide the stage is to how tall, so a square and a circle come out even). */
export function shapePoints(kind, x0, y0, x1, y1, aspect = 4 / 3) {
  if (kind === 'line') return [x0, y0, x1, y1];
  if (kind === 'square' || kind === 'circle') {
    const n = Math.max(Math.abs(x1 - x0) * aspect, Math.abs(y1 - y0));
    x1 = x0 + (Math.sign(x1 - x0) || 1) * (n / aspect);
    y1 = y0 + (Math.sign(y1 - y0) || 1) * n;
  }
  const l = Math.min(x0, x1),
    r = Math.max(x0, x1),
    t = Math.min(y0, y1),
    b = Math.max(y0, y1);
  if (kind === 'rect' || kind === 'square') return [l, t, r, t, r, b, l, b, l, t];
  const cx = (l + r) / 2,
    cy = (t + b) / 2,
    out = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    out.push(cx + Math.cos(a) * ((r - l) / 2), cy + Math.sin(a) * ((b - t) / 2));
  }
  return out;
}
