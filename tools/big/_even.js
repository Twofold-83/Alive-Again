/*
 * Even pixels: a picture drawn finer than the stage (res 2, 3, 4 or 8 pixels of its file to one doll pixel) brought
 * down to one pixel of the file per doll pixel, in the house style of the pictures drawn at that size (the floor and
 * wall tiles, the people): flat colours, the edge shaded on the right, a one-pixel outline in the outline colour.
 *
 *   even(src, res, { shade, outline, rim })  src: { w, h, px } as kit.readPng gives it (px: null or [r, g, b(, a)]);
 *                                       returns a kit canvas of w / res x h / res; rim: how thick the fine outline
 *                                       is drawn (by default 1 at res 2, else 2: a thing drawn at res 4 and brought
 *                                       down by 2 still has an outline two fine pixels thick)
 *   evenFrames(frames, res, opts)       the same for every frame of a moving picture ({ w, h, rgba } each, as
 *                                       _apng.js composite() gives them), with one set of colours for them all
 *
 * How a doll pixel is worked out from its block of res x res fine pixels:
 *   - the fine outline (dark pixels at the picture's edge, as thick as half a doll pixel) is set aside;
 *   - a block that is at least half drawn and has enough of the picture itself in it takes the colour most of it has
 *     (a painted block, with many colours, their mean); one that is mostly
 *     outline becomes outline; one less than half drawn is empty;
 *   - a block that is split evenly between two colours takes the one that stands out more from its neighbours, so a
 *     seam, an eye or a highlight one fine pixel wide is kept;
 *   - a picture that comes out with many colours (painted rather than drawn) is brought down to sixteen of them;
 *   - then it is shaded and outlined like any drawing (kit.js canvas shade() and outline()).
 * Nothing here is random: the same picture always gives the same pixels.
 */
const kit = require('./kit.js');

const K = kit.K;
const luma = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const alphaOf = (p) => (p.length > 3 ? p[3] : 255);
const keyOf = (p) => (p[0] << 16) | (p[1] << 8) | p[2];

/** The colour a block of fine pixels stands for (list of [r, g, b, a]): returns [colour, alternative or null]. */
function blockColour(list) {
  const count = new Map();
  for (const p of list) {
    const k = keyOf(p);
    const e = count.get(k);
    if (e) e.n++;
    else count.set(k, { p, n: 1 });
  }
  const ranked = [...count.values()].sort((a, b) => b.n - a.n || luma(a.p) - luma(b.p));
  const alpha = Math.round(list.reduce((s, p) => s + alphaOf(p), 0) / list.length);
  const withA = (p) => (alpha >= 250 ? [p[0], p[1], p[2]] : [p[0], p[1], p[2], alpha]);
  /* a drawn block: few colours, one of them in most of it */
  if (ranked[0].n * 5 >= list.length * 2 || ranked.length <= 3) {
    const tie = ranked[1] && ranked[1].n === ranked[0].n ? withA(ranked[1].p) : null;
    return [withA(ranked[0].p), tie];
  }
  /* a painted block: its mean colour, as the picture looks when shown smaller */
  const mean = [0, 1, 2].map((k) => Math.round(list.reduce((s, p) => s + p[k], 0) / list.length));
  return [withA(mean), null];
}

/** Median cut: at most n colours for the list of pixels; returns a function from a colour to its stand-in. */
function palette(colours, n) {
  const boxes = [colours.slice()];
  const span = (box, k) => {
    let lo = 255,
      hi = 0;
    for (const p of box) {
      if (p[k] < lo) lo = p[k];
      if (p[k] > hi) hi = p[k];
    }
    return hi - lo;
  };
  while (boxes.length < n) {
    let best = -1,
      bk = 0,
      bs = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let k = 0; k < 3; k++) {
        const s = span(box, k) * Math.sqrt(box.length);
        if (s > bs) [bs, best, bk] = [s, i, k];
      }
    });
    if (best < 0 || bs === 0) break;
    const box = boxes[best].sort((p, q) => p[bk] - q[bk]),
      mid = box.length >> 1;
    boxes.splice(best, 1, box.slice(0, mid), box.slice(mid));
  }
  const means = boxes.map((box) => [0, 1, 2].map((k) => Math.round(box.reduce((s, p) => s + p[k], 0) / box.length)));
  const memo = new Map();
  return (p) => {
    const k = keyOf(p);
    if (!memo.has(k)) {
      let best = means[0],
        bd = Infinity;
      for (const m of means) {
        const d = dist2(m, p);
        if (d < bd) [bd, best] = [d, m];
      }
      memo.set(k, best);
    }
    const m = memo.get(k);
    return p.length > 3 ? [m[0], m[1], m[2], p[3]] : m.slice();
  };
}

/** Is this the outline colour (or within a shade of it)? */
const nearK = (p) => Math.abs(p[0] - K[0]) + Math.abs(p[1] - K[1]) + Math.abs(p[2] - K[2]) <= 12;

/** What each fine pixel of a picture is: 0 empty, 1 outline (the outline colour at the edge), 2 the picture itself. */
function kinds(src, r, rim = r <= 2 ? 1 : 2) {
  // (the fine outline is one pixel thick at res 2, two at res 3 to 8)
  const W = src.w,
    H = src.h,
    on = (p) => !!p && alphaOf(p) >= 128,
    kind = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) kind[i] = on(src.px[i]) ? 2 : 0;
  /* how far each drawn pixel is from empty space (chessboard steps; outside the picture is empty) */
  const far = new Uint8Array(W * H);
  let front = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!kind[i]) continue;
      let edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      for (let dy = -1; dy <= 1 && !edge; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if (!kind[(y + dy) * W + x + dx]) {
            edge = true;
            break;
          }
      if (edge) {
        far[i] = 1;
        front.push(i);
      }
    }
  for (let step = 2; step <= rim && front.length; step++) {
    const next = [];
    for (const i of front) {
      const x = i % W,
        y = (i - x) / W;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx,
            Y = y + dy,
            j = Y * W + X;
          if (X >= 0 && Y >= 0 && X < W && Y < H && kind[j] && !far[j]) {
            far[j] = step;
            next.push(j);
          }
        }
    }
    front = next;
  }
  for (let i = 0; i < W * H; i++) if (far[i] && nearK(src.px[i])) kind[i] = 1;
  return kind;
}

/** The best way to lay the doll-pixel grid over a picture: shifted by [dx, dy] fine pixels (less than a doll pixel,
 * and only into empty space, so nothing is cut off), where fewest blocks are half drawn or half outline. kindsList:
 * the kinds of one picture, or of every frame of a moving one. */
function bestShift(kindsList, pxList, W, H, r) {
  let l = W,
    t = H,
    rr = W,
    b = H;
  for (const kind of kindsList)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (kind[y * W + x]) {
          l = Math.min(l, x);
          rr = Math.min(rr, W - 1 - x);
          t = Math.min(t, y);
          b = Math.min(b, H - 1 - y);
        }
  /* summed tables, one per kind of pixel: empty, outline, and the picture's own in four bands of lightness; a block
   * costs as many of its pixels as are not of its commonest kind */
  const band = (p) => Math.min(3, Math.floor(luma(p) / 64)),
    tables = kindsList.map((kind, f) => {
      const S = (W + 1) * (H + 1),
        T = Array.from({ length: 6 }, () => new Int32Array(S)),
        px = pxList[f];
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const k = kind[y * W + x],
            cls = k === 0 ? 0 : k === 1 ? 1 : 2 + band(px[y * W + x]),
            o = (y + 1) * (W + 1) + x + 1;
          for (let c = 0; c < 6; c++) T[c][o] = (c === cls ? 1 : 0) + T[c][o - 1] + T[c][o - W - 1] - T[c][o - W - 2];
        }
      return T;
    });
  const sum = (T, x0, y0, x1, y1) => {
    const X0 = Math.max(0, x0),
      Y0 = Math.max(0, y0),
      X1 = Math.min(W, x1),
      Y1 = Math.min(H, y1);
    if (X1 <= X0 || Y1 <= Y0) return 0;
    return T[Y1 * (W + 1) + X1] - T[Y0 * (W + 1) + X1] - T[Y1 * (W + 1) + X0] + T[Y0 * (W + 1) + X0];
  };
  const n = r * r;
  let best = [0, 0],
    bestCost = Infinity;
  for (let dy = -Math.min(r - 1, t); dy <= Math.min(r - 1, b); dy++)
    for (let dx = -Math.min(r - 1, l); dx <= Math.min(r - 1, rr); dx++) {
      let cost = 0;
      for (const T of tables)
        for (let cy = 0; cy < H / r; cy++)
          for (let cx = 0; cx < W / r; cx++) {
            /* the block of the shifted picture at (cx, cy) is the original's block moved back by (dx, dy) */
            const x0 = cx * r - dx,
              y0 = cy * r - dy;
            let most = 0,
              inside = 0;
            for (let c = 1; c < 6; c++) {
              const v = sum(T[c], x0, y0, x0 + r, y0 + r);
              inside += v;
              if (v > most) most = v;
            }
            most = Math.max(most, n - inside); // (empty: all that is not drawn, outside the picture too)
            cost += n - most;
          }
      cost += (Math.abs(dx) + Math.abs(dy)) * 0.01; // as little shift as will do
      if (cost < bestCost) [bestCost, best] = [cost, [dx, dy]];
    }
  return best;
}

/** Work out the doll pixels of one picture: { w, h, cells } with cells[i] = null | K | [r, g, b(, a)]. */
function cellsOf(src, r, kind, [dx, dy] = [0, 0]) {
  const W = src.w,
    H = src.h,
    w = W / r,
    h = H / r;
  const n = r * r,
    cells = new Array(w * h).fill(null),
    tie = new Array(w * h).fill(null),
    inners = new Array(w * h).fill(null);
  for (let cy = 0; cy < h; cy++)
    for (let cx = 0; cx < w; cx++) {
      let drawn = 0;
      const inner = [];
      for (let y = cy * r - dy; y < cy * r + r - dy; y++)
        for (let x = cx * r - dx; x < cx * r + r - dx; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const i = y * W + x;
          if (!kind[i]) continue;
          drawn++;
          if (kind[i] === 2) inner.push(src.px[i]);
        }
      const c = cy * w + cx;
      if (drawn * 2 < n) continue;
      if (inner.length * 8 >= n * 3) {
        const [col, alt] = blockColour(inner);
        cells[c] = col;
        tie[c] = alt;
        inners[c] = inner;
      } else cells[c] = K;
    }
  /* a small mark of its own — an eye, a button, the line between two drawers — much darker (or much lighter) than
   * the block it is in, and not the edge of something as dark beside it: the block takes the mark's colour, so it is
   * not lost (at res 2 a mark of one fine pixel is too small to keep: it would only be noise) */
  const least = r === 2 ? 3 : Math.max(2, Math.round(n / 8)),
    first = cells.slice();
  for (let c = 0; c < cells.length; c++) {
    const inner = inners[c],
      own = first[c];
    if (!inner || own === K) continue;
    const L = luma(own);
    for (const [darker, by] of [
      [true, 48],
      [false, 72],
    ]) {
      const mark = inner.filter((p) => (darker ? luma(p) <= L - by : luma(p) >= L + by));
      if (mark.length < least || mark.length * 2 > inner.length) continue;
      const m = [0, 1, 2].map((k) => Math.round(mark.reduce((s, p) => s + p[k], 0) / mark.length)),
        x = c % w,
        y = (c - x) / w;
      let alone = true;
      for (let ay = -1; ay <= 1 && alone; ay++)
        for (let ax = -1; ax <= 1; ax++) {
          const X = x + ax,
            Y = y + ay,
            q = (ax || ay) && X >= 0 && Y >= 0 && X < w && Y < h ? first[Y * w + X] : null;
          if (q && q !== K && Math.abs(luma(q) - luma(m)) < 28 && dist2(q, m) < 3600) {
            alone = false;
            break;
          }
        }
      if (!alone) continue;
      cells[c] = own.length > 3 ? [m[0], m[1], m[2], own[3]] : m;
      tie[c] = null;
      break;
    }
  }
  /* a block split evenly between two colours: the one that stands out more from the blocks around it */
  for (let c = 0; c < cells.length; c++) {
    if (!tie[c]) continue;
    const x = c % w,
      y = (c - x) / w,
      around = [];
    for (const [ax, ay] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const X = x + ax,
        Y = y + ay;
      const p = X >= 0 && Y >= 0 && X < w && Y < h ? cells[Y * w + X] : null;
      if (p && p !== K) around.push(p);
    }
    if (!around.length) continue;
    const mean = [0, 1, 2].map((k) => around.reduce((s, p) => s + p[k], 0) / around.length);
    if (dist2(tie[c], mean) > dist2(cells[c], mean)) cells[c] = tie[c];
  }
  return { w, h, cells };
}

/** The colours of a set of pictures brought down together: sixteen if they have many (painted), else as they are. */
function sameColours(sets) {
  const seen = new Map();
  for (const { cells } of sets) for (const p of cells) if (p && p !== K) seen.set(keyOf(p), p);
  if (seen.size <= 24) return;
  const all = [];
  for (const { cells } of sets) for (const p of cells) if (p && p !== K) all.push(p);
  const to = palette(all, 16);
  for (const set of sets) set.cells = set.cells.map((p) => (p && p !== K ? to(p) : p));
}

/** A dot brought down from a round mark (a drop of blood, a spot) can come out as a plus (a small patch of one colour
 * shaped like a cross): no picture may hold one (the owner's rule: no cross shapes, above all no red ones). Each such
 * patch becomes a drop: the two corners below its crossing filled (or above it, where there is nothing below). */
const red = (p) => p[0] >= 120 && p[0] > p[1] * 1.8 && p[0] > p[2] * 1.8;
function unplus(cells, w, h, alike) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? cells[y * w + x] : null),
    col = (p) => p && p !== K,
    seen = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const c = cells[i];
    if (seen[i] || !col(c) || !alike(c, c)) continue;
    /* the patch of this colour (or of this family of colours) that this pixel is in */
    const patch = [i],
      inPatch = new Set([i]);
    seen[i] = 1;
    for (let q = 0; q < patch.length && patch.length <= 24; q++) {
      const j = patch[q],
        x = j % w,
        y = (j - x) / w;
      for (const [X, Y] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        const k = Y * w + X,
          p = at(X, Y);
        if (!inPatch.has(k) && col(p) && alike(p, c)) {
          inPatch.add(k);
          seen[k] = 1;
          patch.push(k);
        }
      }
    }
    if (patch.length < 5 || patch.length > 24) continue;
    let x0 = w,
      x1 = -1,
      y0 = h,
      y1 = -1;
    for (const j of patch) {
      const x = j % w,
        y = (j - x) / w;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    if (x1 - x0 < 2 || y1 - y0 < 2) continue;
    const has = (x, y) => inPatch.has(y * w + x),
      cols = [],
      rows = [];
    for (let x = x0; x <= x1; x++) {
      let full = true;
      for (let y = y0; y <= y1 && full; y++) full = has(x, y);
      if (full) cols.push(x);
    }
    for (let y = y0; y <= y1; y++) {
      let full = true;
      for (let x = x0; x <= x1 && full; x++) full = has(x, y);
      if (full) rows.push(y);
    }
    if (!cols.length || !rows.length) continue;
    const cl = cols[0],
      cr = cols[cols.length - 1],
      rt = rows[0],
      rb = rows[rows.length - 1];
    if (cl === x0 || cr === x1 || rt === y0 || rb === y1) continue; // (an arm missing: not a cross)
    let cross = true;
    for (let y = y0; y <= y1 && cross; y++)
      for (let x = x0; x <= x1; x++)
        if (has(x, y) !== (rows.includes(y) || cols.includes(x))) {
          cross = false;
          break;
        }
    if (!cross) continue;
    let corners = [
      [cl - 1, rb + 1],
      [cr + 1, rb + 1],
    ];
    if (!corners.every(([X, Y]) => col(at(X, Y))))
      corners = [
        [cl - 1, rt - 1],
        [cr + 1, rt - 1],
      ];
    for (const [X, Y] of corners) if (X >= 0 && Y >= 0 && X < w && Y < h) cells[Y * w + X] = c.slice();
  }
}

/** Finish the doll pixels as a kit canvas: shade the right edge of the colours, then the outline. */
function finish({ w, h, cells }, { shade = true, outline = true } = {}) {
  const c = kit.canvas(w, h);
  cells.forEach((p, i) => (c.px[i] = p && p !== K ? p : null));
  if (shade) c.shade();
  cells.forEach((p, i) => {
    if (p === K) c.px[i] = K;
  });
  /* where the picture runs to the edge of its canvas there is no room for the outline outside it: it goes inside */
  if (outline)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (c.px[i] && c.px[i] !== K && (x === 0 || y === 0 || x === w - 1 || y === h - 1)) c.px[i] = K;
      }
  unplus(c.px, w, h, (p, q) => dist2(p, q) < 900); // a patch of one colour
  unplus(c.px, w, h, (p, q) => red(p) && red(q)); // a patch of reds
  /* the outline: around the colours only (a block that was outline already is not outlined again) */
  if (outline) {
    const add = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (c.px[y * w + x]) continue;
        const col = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && c.px[Y * w + X] && c.px[Y * w + X] !== K;
        if (col(x - 1, y) || col(x + 1, y) || col(x, y - 1) || col(x, y + 1)) add.push(y * w + x);
      }
    for (const i of add) c.px[i] = K;
  }
  return c;
}

/** One picture brought down to even pixels (a kit canvas). */
function even(src, res, opts = {}) {
  if (res === 1) {
    const c = kit.canvas(src.w, src.h);
    src.px.forEach((p, i) => (c.px[i] = p ? p.slice() : null));
    return c;
  }
  if (!Number.isInteger(src.w / res) || !Number.isInteger(src.h / res))
    throw new Error(`even: ${src.w} x ${src.h} is not a whole number of ${res} x ${res} blocks`);
  const kind = kinds(src, res, opts.rim),
    set = cellsOf(src, res, kind, bestShift([kind], [src.px], src.w, src.h, res));
  sameColours([set]);
  return finish(set, opts);
}

/** The frames of a moving picture ({ w, h, rgba } each) brought down together: an array of kit canvases. */
function evenFrames(frames, res, opts = {}) {
  const srcs = frames.map((f) => {
      const px = new Array(f.w * f.h);
      for (let i = 0; i < px.length; i++) {
        const a = f.rgba[i * 4 + 3];
        px[i] = a >= 128 ? [f.rgba[i * 4], f.rgba[i * 4 + 1], f.rgba[i * 4 + 2]] : null;
      }
      return { w: f.w, h: f.h, px };
    }),
    W = srcs[0].w,
    H = srcs[0].h;
  if (!Number.isInteger(W / res) || !Number.isInteger(H / res)) throw new Error(`even: ${W} x ${H} is not a whole number of ${res} x ${res} blocks`);
  const all = srcs.map((s) => kinds(s, res, opts.rim)),
    shift = bestShift(
      all,
      srcs.map((s) => s.px),
      W,
      H,
      res,
    ),
    sets = srcs.map((s, i) => cellsOf(s, res, all[i], shift));
  sameColours(sets);
  return sets.map((s) => finish(s, opts));
}

module.exports = { even, evenFrames };
