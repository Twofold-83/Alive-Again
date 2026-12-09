/* Ordinary: accessories, part 3 — bags, purses and cases, then pins, badges, combs, belts and a wig, drawn again
 * in fine detail. Shapes are laid down in one flat tone, lit from the upper left in bands (relight, cyl), and
 * finished by hand. Thin strings, chains and pins are drawn after the outline (wire). */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, canvas } = kit;
  const K = kit.K;

  /* ---------- shared helpers ---------- */
  /** Five flat tones of one material: deep shadow, dark, mid, light, highlight. A fresh one is its own "layer". */
  const ramp = (base, cool = 0.2) => [
    blend(mix(base, 0.5), C.night, cool),
    blend(mix(base, 0.72), C.night, cool * 0.5),
    base.slice(),
    mix(base, 1.18),
    blend(mix(base, 1.38), C.white, 0.15),
  ];
  const idx = (R, p) => R.indexOf(p);
  /** Light every pixel that has the mid tone of R by where it sits in its row and its column. */
  const relight = (c, R, o = {}) => {
    const { lx = 0.55, ly = 0.7, hi = 0.8, lite = 0.38, dark = -0.36, deep = -0.82, x0 = 0, y0 = 0, x1 = c.w - 1, y1 = c.h - 1 } = o;
    const m = R[2],
      rows = {},
      cols = {};
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (c.get(x, y) === m) {
          const r = (rows[y] = rows[y] || [x, x]),
            k = (cols[x] = cols[x] || [y, y]);
          r[0] = Math.min(r[0], x);
          r[1] = Math.max(r[1], x);
          k[0] = Math.min(k[0], y);
          k[1] = Math.max(k[1], y);
        }
    const todo = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (c.get(x, y) === m) {
          const r = rows[y],
            k = cols[x],
            nx = r[1] > r[0] ? ((x - r[0]) / (r[1] - r[0])) * 2 - 1 : 0,
            ny = k[1] > k[0] ? ((y - k[0]) / (k[1] - k[0])) * 2 - 1 : 0,
            L = -(nx * lx + ny * ly);
          todo.push([x, y, L > hi ? R[4] : L > lite ? R[3] : L > dark ? R[2] : L > deep ? R[1] : R[0]]);
        }
    for (const [x, y, p] of todo) c.set(x, y, p);
  };
  /** Change what is drawn in a box: to(x, y, p) gives the new colour (or nothing to leave it). */
  const over = (c, x0, y0, x1, y1, to) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const p = c.get(x, y);
        if (!p) continue;
        const q = typeof to === 'function' ? to(x, y, p) : to;
        if (q) c.set(x, y, q);
      }
  };
  /** The pixels of material A in a box become material B, keeping their light (shift: so many tones darker). */
  const remap = (c, x0, y0, x1, y1, A, B, shift = 0) =>
    over(c, x0, y0, x1, y1, (x, y, p) => {
      const i = idx(A, p);
      return i < 0 ? null : B[Math.max(0, Math.min(4, i - shift))];
    });
  /** Darken (d > 0) or lighten single pixels of a material where when(x, y) says so: weave, scales, ribs. */
  const weave = (c, x0, y0, x1, y1, A, when, d = 1) =>
    over(c, x0, y0, x1, y1, (x, y, p) => {
      const i = idx(A, p);
      return i < 0 || !when(x, y) ? null : A[Math.max(0, Math.min(4, i - d))];
    });
  /** Light the mid tone of R as an upright cylinder between x0 and x1: a glint left of the middle, dark on the right. */
  const cyl = (c, R, x0, y0, x1, y1) =>
    over(c, x0, y0, x1, y1, (x, y, p) => {
      if (p !== R[2]) return null;
      const t = (x - x0) / Math.max(1, x1 - x0);
      return t < 0.1 ? R[2] : t < 0.3 ? R[4] : t < 0.46 ? R[3] : t < 0.76 ? R[2] : t < 0.92 ? R[1] : R[0];
    });
  /** A filled ellipse round a centre that may lie between pixels; hole: leave out the inner part (a ring). */
  const ell = (c, cx, cy, rx, ry, col, hole = 0) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        if (hole && ((x - cx) / (rx - hole)) ** 2 + ((y - cy) / (ry - hole)) ** 2 <= 1) continue;
        c.set(x, y, col);
      }
  };
  /** Draw on a spare canvas, then lay it turned by deg (clockwise) round ox, oy of that canvas onto c at dx, dy. */
  const turned = (c, w, h, deg, ox, oy, dx, dy, draw) => {
    const t = canvas(w, h);
    draw(t);
    const a = (deg * Math.PI) / 180,
      cs = Math.cos(a),
      sn = Math.sin(a);
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const rx = x - dx,
          ry = y - dy,
          sx = Math.round(ox + rx * cs + ry * sn),
          sy = Math.round(oy - rx * sn + ry * cs),
          p = t.get(sx, sy);
        if (p) c.set(x, y, p);
      }
  };
  /** A thin thing (a string, a chain, a pin) drawn after the outline, with its own one-pixel dark edge. */
  const wire = (c, pts, col, edge = K) => {
    const all = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = i ? 1 : 0; k <= n; k++) all.push([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n)]);
    }
    if (edge)
      for (const [x, y] of all)
        for (const [i, j] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (!c.get(x + i, y + j)) c.set(x + i, y + j, edge);
    all.forEach(([x, y], i) => c.set(x, y, typeof col === 'function' ? col(i, all.length) : col));
  };
  /** A soft tube along a path of points, r0 thick at the start and r1 at the end (a strap, a stem, a curl). */
  const tube = (c, pts, r0, r1, col) => {
    let total = 0;
    const seg = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      seg.push(d);
      total += d;
    }
    let done2 = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const n = Math.ceil(seg[i] * 2) || 1;
      for (let k = 0; k <= n; k++) {
        const t = (done2 + (seg[i] * k) / n) / total,
          r = r0 + (r1 - r0) * t,
          x = pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * k) / n,
          y = pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * k) / n;
        for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let h = Math.floor(x - r); h <= Math.ceil(x + r); h++) if ((h - x) ** 2 + (j - y) ** 2 <= r * r + 0.3) c.set(h, j, col);
      }
      done2 += seg[i];
    }
  };
  /** Lay a spare canvas (the size of c) over what is drawn, with a one-pixel line of shadow round it on what lies beneath. */
  const lay = (c, t, shadow) => {
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++)
        if (!t.get(x, y) && c.get(x, y) && (t.get(x - 1, y) || t.get(x + 1, y) || t.get(x, y - 1) || t.get(x, y + 1))) c.set(x, y, shadow);
    c.stamp(t, 0, 0);
  };
  /** Set single pixels: dots(c, col, [x, y], [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));
  /** Draw a part on a spare canvas of c's size and lay it over c with a line of shadow beneath it. */
  const part = (c, shadow, draw) => {
    const t = canvas(c.w, c.h);
    draw(t);
    lay(c, t, shadow);
  };
  const BR = ramp(C.brass, 0.15),
    GOLD = ramp(C.gold, 0.12),
    STEEL = [hex('#3e4048'), hex('#5e616c'), hex('#8b8e98'), hex('#b4b8bc'), hex('#dcdfdc')],
    SILVER = [hex('#4a4c54'), hex('#6c6f78'), hex('#9a9ca2'), hex('#bfc1c0'), hex('#e2e3dc')],
    LINEN = [hex('#7f7b70'), hex('#a8a393'), hex('#c9c3b0'), C.white, hex('#f0ecdf')],
    HOLLOW = hex('#1a1620'),
    COPPER = [hex('#4e2c1e'), hex('#7a452a'), hex('#a0623a'), hex('#c08552')];
  /** A small coin lying flat or tilted: a disc with a rim light and a shadow under it. */
  const coin = (c, cx, cy, rx, ry, R = GOLD) => {
    ell(c, cx, cy + 0.6, rx, ry, R[0]);
    ell(c, cx, cy, rx, ry, R[2]);
    over(c, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), (x, y, p) => (p === R[2] && (x - cx) / rx + (y - cy) / ry < -0.5 ? R[R.length - 1] : null));
  };

  /* ---------- drawstring reticule ---------- */
  {
    const V = ramp(hex('#56704f'), 0.3),
      SILK = [hex('#6e6038'), hex('#93824e'), hex('#b8a878'), hex('#d6c99c')];
    // the velvet bag, its neck gathered at cx, 11 (shut) or loose and gaping (used)
    const bag = (c, cx, used) => {
      ell(c, cx, 18, 7.6, 6.2, V[2]);
      c.poly([[cx - 3, 11], [cx + 3, 11], [cx + 7, 17], [cx - 7, 17]], V[2]);
      if (used) c.poly([[cx - 6, 9], [cx + 6, 9], [cx + 7, 14], [cx - 7, 14]], V[2]);
      relight(c, V, { hi: 0.72, lite: 0.3 });
      // folds running down from the neck
      const fold = (x0, y0, x1, y1, d) => {
        const n = y1 - y0;
        for (let i = 0; i <= n; i++) {
          const x = Math.round(x0 + ((x1 - x0) * i) / n),
            p = c.get(x, y0 + i),
            k = idx(V, p);
          if (k >= 0) c.set(x, y0 + i, V[Math.max(0, Math.min(4, k - d))]);
        }
      };
      fold(cx - 2, 12, cx - 4, 19, 1);
      fold(cx + 1, 12, cx + 2, 20, 1);
      fold(cx + 3, 12, cx + 6, 18, 1);
      fold(cx - 1, 12, cx - 2, 17, -1);
      fold(cx - 4, 13, cx - 6, 17, -1);
      // worn patches where the pile has rubbed away
      dots(c, V[1], [cx - 1, 21], [cx, 22], [cx + 4, 21]);
      dots(c, V[3], [cx - 5, 20], [cx - 3, 22]);
      // the tassel at the foot: a silk knot and a fringe
      c.rect(cx - 1, 24, cx + 1, 24, SILK[2]);
      c.set(cx - 1, 24, SILK[3]);
      c.set(cx + 1, 24, SILK[0]);
      for (let x = cx - 1; x <= cx + 1; x++) c.col(x, 25, 27, x === cx ? SILK[1] : x < cx ? SILK[3] : SILK[2]);
      c.set(cx + 1, 27, SILK[0]);
    };
    add('reticule-drawstring', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      u: [27, 30],
      f(c, used) {
        const cx = used ? 12 : 10;
        bag(c, cx, used);
        if (!used) {
          // the frill above the string, pleated
          for (let x = cx - 4; x <= cx + 4; x++) c.col(x, 7 + (Math.abs(x - cx) % 2), 10, Math.abs(x - cx) % 2 ? V[1] : x < cx ? V[4] : V[3]);
          c.set(cx + 4, 8, V[0]);
          c.row(10, cx - 3, cx + 3, V[0]);
          // the string drawn tight, a little bow
          c.row(11, cx - 3, cx + 3, SILK[2]);
          c.set(cx - 3, 11, SILK[3]);
          c.set(cx + 3, 11, SILK[0]);
          dots(c, SILK[3], [cx + 3, 12], [cx + 4, 13]);
          dots(c, SILK[1], [cx + 5, 12]);
        } else {
          // the mouth fallen open: the frill wide, the dark inside
          for (let x = cx - 7; x <= cx + 7; x++) c.col(x, 8 + (Math.abs(x - cx) % 2), 10, Math.abs(x - cx) % 2 ? V[1] : x < cx ? V[4] : V[3]);
          ell(c, cx, 10, 5.5, 2, HOLLOW);
          c.row(12, cx - 5, cx + 5, V[1]);
          // the loose string threaded round the neck
          for (let x = cx - 6; x <= cx + 6; x += 3) c.row(13, x, x + 1, SILK[2]);
          // a lace handkerchief poking out
          c.poly([[cx - 2, 10], [cx - 3, 4], [cx, 5], [cx + 2, 2], [cx + 4, 5], [cx + 7, 4], [cx + 5, 10]], LINEN[2]);
          relight(c, LINEN, { hi: 0.7, lite: 0.1 });
          c.line(cx, 6, cx + 1, 10, LINEN[1]);
          c.line(cx + 4, 6, cx + 3, 10, LINEN[1]);
          // the lace edge: holes and scallops
          dots(c, LINEN[0], [cx - 2, 6], [cx + 1, 4], [cx + 3, 4], [cx + 5, 6], [cx - 1, 8], [cx + 5, 8]);
          dots(c, LINEN[4], [cx - 3, 3], [cx + 2, 1], [cx + 7, 3], [cx + 5, 3], [cx - 1, 4]);
        }
      },
      after(c, view, used) {
        const s = (i) => (i % 3 === 2 ? SILK[1] : SILK[2]);
        if (!used) {
          wire(c, [[8, 8], [8, 5], [9, 3], [10, 2], [11, 3], [12, 5], [12, 8]], s);
        } else {
          // the strings hang loose at both sides
          wire(c, [[4, 12], [2, 14], [2, 19], [3, 22], [5, 23]], s);
          wire(c, [[20, 12], [23, 14], [24, 18], [23, 22], [21, 24]], s);
        }
      },
    });
  }

  /* ---------- crocodile frame bag ---------- */
  {
    const L = ramp(hex('#6e4a30'), 0.25),
      H = ramp(hex('#4a3020'), 0.25),
      WORN = hex('#9a7a56'),
      RED = ramp(hex('#7a3434'), 0.2);
    // the scales: rows of tiles, the joins dark, a light corner on each
    const scales = (c, x0, y0, x1, y1, oy = 0) => {
      const g = (x, y) => [(x + (Math.floor((y - oy) / 3) % 2) * 2) % 4, (y - oy) % 3];
      weave(c, x0, y0, x1, y1, L, (x, y) => g(x, y)[1] === 2 || g(x, y)[0] === 3, 1);
      weave(c, x0, y0, x1, y1, L, (x, y) => g(x, y)[1] === 0 && g(x, y)[0] === 0, -1);
    };
    const body = (c, x0, x1, y0, y1) => {
      c.poly([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 5], [x1, y1 - 2], [x1 - 2, y1], [x0 + 2, y1], [x0, y1 - 2], [x0, y0 + 5]], L[2]);
      relight(c, L, { hi: 0.85, lite: 0.35 });
      scales(c, x0, y0, x1, y1, y0);
      // the corners rubbed pale
      dots(c, WORN, [x0, y1 - 2], [x0 + 1, y1 - 1], [x0 + 2, y1], [x0 + 1, y1 - 2], [x1 - 1, y1 - 1], [x1 - 2, y1], [x0, y0 + 5]);
      dots(c, L[0], [x1, y1 - 2], [x1 - 1, y1]);
    };
    add('frame-bag-crocodile', {
      res: 3,
      w: 27,
      h: 27,
      need: 'side used sideUsed',
      sw: 18,
      u: [30, 24],
      su: [18, 24],
      f(c, used) {
        if (!used) {
          // the short handle, standing
          ell(c, 13, 8.5, 5.5, 6.5, H[2], 2);
          relight(c, H, { hi: 0.6, lite: 0.2 });
          dots(c, H[4], [10, 4], [11, 3]);
          body(c, 2, 24, 12, 24);
          // the brass frame and its clasp
          c.rect(3, 9, 23, 11, BR[2]);
          c.row(9, 4, 22, BR[4]);
          c.row(11, 3, 23, BR[0]);
          dots(c, BR[3], [3, 9], [23, 9]);
          c.clear(3, 9);
          c.clear(23, 9);
          c.rect(11, 7, 12, 8, BR[3]);
          c.rect(14, 7, 15, 8, BR[2]);
          dots(c, BR[4], [11, 7], [14, 7]);
          dots(c, BR[0], [12, 8], [15, 8]);
          dots(c, BR[1], [8, 10], [18, 10]);
        } else {
          // the far jaw of the frame, the lining, what lies inside
          ell(c, 15, 8, 12, 5, BR[1]);
          ell(c, 15, 8.5, 10.6, 4, HOLLOW);
          // a compact, a handkerchief, a purse
          ell(c, 9, 6, 3, 3, GOLD[2]);
          relight(c, GOLD, { hi: 0.5, lite: 0.1 });
          dots(c, GOLD[0], [9, 6], [10, 7]);
          c.poly([[13, 8], [13, 3], [15, 5], [17, 2], [18, 8]], LINEN[2]);
          relight(c, LINEN, { hi: 0.6 });
          c.col(15, 6, 8, LINEN[1]);
          c.rect(20, 5, 23, 9, RED[2]);
          c.row(5, 20, 23, BR[3]);
          dots(c, BR[4], [21, 4], [22, 4]);
          c.col(23, 6, 9, RED[1]);
          c.col(20, 6, 8, RED[3]);
          body(c, 3, 26, 9, 21);
          // the near jaw, swung forward and down
          for (let x = 3; x <= 26; x++) {
            const y = Math.round(9.5 + 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 14.5) / 12) ** 2)));
            c.set(x, y, BR[3]);
            c.set(x, y + 1, BR[1]);
            for (let j = 9; j < y; j++) c.set(x, j, HOLLOW);
          }
          dots(c, BR[4], [7, 11], [8, 12], [9, 12], [10, 12]);
          c.rect(14, 13, 15, 14, BR[3]);
          dots(c, BR[4], [14, 13]);
          dots(c, BR[0], [15, 14]);
          // the things again, in front of the dark
          ell(c, 9, 6, 3, 3, GOLD[2]);
          relight(c, GOLD, { hi: 0.5, lite: 0.1 });
          dots(c, GOLD[0], [9, 7], [10, 6], [8, 8]);
          c.poly([[13, 9], [13, 3], [15, 5], [17, 2], [18, 9]], LINEN[2]);
          relight(c, LINEN, { hi: 0.6 });
          c.col(15, 6, 9, LINEN[1]);
          dots(c, LINEN[0], [14, 5], [16, 4], [17, 6]);
          c.rect(20, 6, 23, 9, RED[2]);
          c.row(5, 20, 23, BR[2]);
          dots(c, BR[4], [21, 4], [22, 4]);
          c.col(23, 6, 9, RED[1]);
          c.col(20, 6, 9, RED[3]);
          // the handle fallen forward over the front
          part(c, L[0], (t) => {
            for (let x = 9; x <= 20; x++) {
              const y = Math.round(15 + 3.2 * Math.sqrt(Math.max(0, 1 - ((x - 14.5) / 5.5) ** 2)));
              t.set(x, y, H[3]);
              t.set(x, y + 1, H[1]);
            }
            t.col(9, 14, 15, H[3]);
            t.col(20, 14, 15, H[1]);
            dots(t, BR[3], [9, 13], [20, 13]);
          });
        }
      },
      s(c, used) {
        if (!used) {
          // the handle seen edge-on
          c.rect(8, 2, 9, 8, H[2]);
          c.col(8, 2, 8, H[3]);
          c.set(8, 2, H[4]);
          // the gusset: a wedge, folded in down the middle
          c.poly([[6, 12], [11, 12], [14, 20], [14, 24], [3, 24], [3, 20]], L[2]);
          relight(c, L, { hi: 0.85, lite: 0.3 });
          c.line(8, 13, 8, 22, L[0]);
          c.line(9, 13, 9, 21, L[1]);
          c.line(7, 14, 5, 23, L[3]);
          c.line(10, 14, 12, 22, L[1]);
          scales(c, 3, 22, 14, 24, 12);
          dots(c, WORN, [3, 23], [4, 24], [3, 24], [13, 24]);
          // the frame's end and the clasp above
          c.rect(5, 9, 12, 11, BR[2]);
          c.row(9, 6, 11, BR[4]);
          c.row(11, 5, 12, BR[0]);
          c.clear(5, 9);
          c.clear(12, 9);
          c.rect(8, 7, 9, 8, BR[3]);
          c.set(8, 7, BR[4]);
        } else {
          // the two jaws pulled apart, the gusset spread
          c.poly([[3, 9], [14, 9], [15, 17], [15, 21], [2, 21], [2, 17]], L[2]);
          relight(c, L, { hi: 0.85, lite: 0.3 });
          c.poly([[5, 9], [12, 9], [9, 16], [8, 16]], L[0]);
          c.line(8, 16, 8, 20, L[0]);
          c.line(6, 12, 4, 20, L[3]);
          scales(c, 2, 19, 15, 21, 9);
          dots(c, WORN, [2, 20], [3, 21], [2, 21], [14, 21]);
          c.rect(5, 7, 12, 9, HOLLOW);
          // the compact and the handkerchief showing between
          c.rect(6, 5, 8, 8, GOLD[2]);
          c.col(6, 5, 8, GOLD[4]);
          c.col(8, 6, 8, GOLD[1]);
          c.poly([[9, 9], [9, 3], [10, 2], [12, 5], [12, 9]], LINEN[2]);
          c.col(9, 4, 8, LINEN[3]);
          c.col(12, 6, 8, LINEN[1]);
          c.rect(2, 6, 4, 10, BR[2]);
          c.col(2, 6, 10, BR[4]);
          c.row(10, 2, 4, BR[0]);
          c.rect(13, 6, 15, 10, BR[2]);
          c.col(13, 6, 10, BR[3]);
          c.col(15, 6, 10, BR[0]);
          dots(c, BR[4], [3, 5], [14, 5]);
          // the handle hanging down the near side
          c.rect(15, 12, 16, 18, H[2]);
          c.col(15, 12, 18, H[3]);
        }
      },
    });
  }

  /* ---------- leather belt pouch ---------- */
  {
    const L = ramp(hex('#6a482e'), 0.25),
      F = ramp(hex('#5a3c26'), 0.25),
      IN = ramp(hex('#8a6a48'), 0.2),
      BONE = [hex('#8e8468'), hex('#b5ac8c'), C.bone, hex('#ece6cf')];
    add('belt-pouch-leather', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      f(c, used) {
        // the loop for the belt
        c.rect(7, 2, 13, 8, F[2]);
        relight(c, F, { hi: 0.7 });
        c.rect(9, 4, 11, 5, HOLLOW);
        c.row(6, 9, 11, F[3]);
        dots(c, F[4], [7, 3], [7, 5], [13, 3], [13, 5]);
        // the pouch
        c.rect(2, 8, 18, 15, L[2]);
        ell(c, 10, 15, 8.4, 6.4, L[2]);
        relight(c, L, { hi: 0.85, lite: 0.35 });
        // scuffs and a row of stitches round the edge
        dots(c, L[1], [5, 18], [6, 19], [12, 19], [13, 18], [9, 20]);
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.08 + (0.84 * i) / 8);
          c.set(Math.round(10 + 6.6 * Math.cos(a)), Math.round(15 + 4.6 * Math.sin(a)), i % 2 ? L[0] : L[4]);
        }
        if (!used) {
          // the flap, its edge stitched, a bone toggle through a loop of thong
          part(c, L[0], (t) => {
            t.rect(2, 7, 18, 11, F[2]);
            ell(t, 10, 11, 8.4, 4.6, F[2]);
            relight(t, F, { hi: 0.8, lite: 0.3 });
            for (let i = 0; i < 7; i++) {
              const a = Math.PI * (0.1 + (0.8 * i) / 6);
              t.set(Math.round(10 + 6.8 * Math.cos(a)), Math.round(11 + 3 * Math.sin(a)), F[4]);
            }
            dots(t, F[1], [5, 9], [6, 10], [14, 9]);
          });
          c.col(10, 15, 18, F[0]);
          c.col(9, 16, 17, F[0]);
          c.col(11, 16, 17, F[0]);
          c.rect(8, 16, 12, 17, BONE[2]);
          c.row(16, 8, 12, BONE[3]);
          dots(c, BONE[0], [12, 17], [8, 17]);
          c.set(10, 16, BONE[1]);
        } else {
          // the flap thrown up: its pale inside, the thong loop dangling from its tip
          c.poly([[3, 7], [17, 7], [16, 4], [13, 2], [7, 2], [4, 4]], IN[2]);
          relight(c, IN, { hi: 0.8, lite: 0.3 });
          for (let x = 5; x <= 15; x += 2) c.set(x, 6 - (Math.abs(x - 10) < 4 ? 3 : Math.abs(x - 10) < 6 ? 2 : 0), IN[0]);
          c.row(7, 3, 17, IN[0]);
          // the dark mouth, coins and a bone die
          ell(c, 10, 10, 7, 2.6, HOLLOW);
          c.row(12, 4, 16, L[4]);
          coin(c, 6.5, 9.5, 2, 1.6, GOLD);
          coin(c, 10, 10.5, 2, 1.5, SILVER);
          c.rect(12, 8, 15, 11, BONE[2]);
          c.row(8, 12, 15, BONE[3]);
          c.col(15, 9, 11, BONE[1]);
          c.row(11, 12, 15, BONE[0]);
          dots(c, HOLLOW, [13, 9], [14, 10]);
          // the toggle left on the front
          c.rect(8, 16, 12, 17, BONE[2]);
          c.row(16, 8, 12, BONE[3]);
          dots(c, BONE[0], [12, 17], [8, 17]);
          c.set(10, 16, F[0]);
          c.set(10, 17, F[0]);
        }
      },
      s(c, used) {
        // the belt loop standing up the back
        c.rect(3, 2, 5, 9, F[2]);
        c.col(3, 2, 9, F[3]);
        c.col(5, 3, 9, F[1]);
        c.set(6, 3, F[2]);
        c.set(6, 7, F[2]);
        // the thin pouch, flat at the back and bellied in front
        c.poly([[3, 8], [8, 8], [11, 12], [12, 16], [11, 19], [8, 21], [5, 21], [3, 19]], L[2]);
        relight(c, L, { hi: 0.85, lite: 0.3 });
        c.col(4, 10, 19, L[1]);
        dots(c, L[4], [5, 11], [5, 13], [5, 15], [5, 17]);
        if (!used) {
          part(c, L[0], (t) => {
            t.poly([[3, 7], [8, 7], [11, 10], [12, 14], [11, 15], [9, 12], [7, 10], [3, 10]], F[2]);
            relight(t, F, { hi: 0.8 });
            dots(t, F[4], [8, 8], [10, 10], [11, 12]);
          });
          // the toggle sticks out in front
          c.rect(12, 16, 13, 17, BONE[2]);
          c.set(12, 16, BONE[3]);
          c.set(13, 17, BONE[0]);
        } else {
          // the flap standing straight up, the mouth open, a coin's edge
          c.poly([[3, 8], [5, 8], [6, 5], [7, 2], [5, 2], [3, 5]], IN[2]);
          c.col(5, 3, 7, IN[0]);
          dots(c, IN[4], [5, 2], [4, 4]);
          c.rect(5, 8, 10, 9, HOLLOW);
          c.rect(6, 7, 8, 8, GOLD[2]);
          c.row(7, 6, 8, GOLD[4]);
          c.rect(9, 6, 10, 8, BONE[2]);
          c.set(9, 6, BONE[3]);
          c.set(10, 8, BONE[0]);
          c.rect(12, 16, 13, 17, BONE[2]);
          c.set(12, 16, BONE[3]);
          c.set(13, 17, BONE[0]);
        }
      },
    });
  }

  /* ---------- kiss-lock coin purse ---------- */
  {
    const T = ramp(hex('#8a8266'), 0.2),
      ROSE = [hex('#6e3440'), hex('#96505a'), hex('#b87a80')],
      LEAF = [hex('#3e5238'), hex('#5c7350')],
      LIN = [hex('#3a1c26'), hex('#562a36'), hex('#70384a')];
    // a faded rose of the tapestry, with its leaves
    const rose = (c, x, y, big = true) => {
      const put = (i, j, col) => {
        if (idx(T, c.get(x + i, y + j)) >= 0) c.set(x + i, y + j, col);
      };
      put(-2, 1, LEAF[0]);
      put(-3, 0, LEAF[1]);
      put(2, -1, LEAF[1]);
      put(3, 0, LEAF[0]);
      if (big) put(2, 2, LEAF[0]);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1]]) put(i, j, ROSE[1]);
      put(0, 0, ROSE[0]);
      put(1, 1, ROSE[0]);
      put(-1, 0, ROSE[2]);
      put(0, -1, ROSE[2]);
    };
    const cloth = (c, cx, cy, rx, ry) => {
      ell(c, cx, cy, rx, ry, T[2]);
      relight(c, T, { hi: 0.9, lite: 0.4 });
      // the weave of the tapestry
      weave(c, 0, 0, c.w - 1, c.h - 1, T, (x, y) => (x + y) % 4 === 0 && y % 2 === 0, 1);
    };
    const ball = (c, x, y, lit) => {
      c.rect(x, y, x + 2, y + 2, BR[2]);
      c.set(x, y, lit ? BR[4] : BR[3]);
      c.set(x + 1, y, BR[3]);
      c.set(x, y + 1, BR[3]);
      c.set(x + 2, y + 2, BR[0]);
      c.set(x + 2, y + 1, BR[1]);
      c.set(x + 1, y + 2, BR[1]);
    };
    add('coin-purse-kiss-lock', {
      res: 4,
      w: 24,
      h: 28,
      need: 'side used sideUsed',
      sw: 20,
      u: [32, 36],
      f(c, used) {
        if (!used) {
          cloth(c, 11.5, 16, 9.6, 9.4);
          rose(c, 8, 16);
          rose(c, 15, 20);
          rose(c, 15, 13, false);
          rose(c, 6, 22, false);
          dots(c, T[0], [10, 24], [12, 23], [18, 16]);
          // the brass frame arching over the top, hinged at both ends
          for (let x = 2; x <= 21; x++) {
            const y = Math.round(13 - 7.4 * Math.sqrt(Math.max(0, 1 - ((x - 11.5) / 9.6) ** 2)));
            for (let j = Math.max(2, y - 2); j < y; j++) c.clear(x, j);
            c.set(x, y, x < 9 ? BR[4] : BR[3]);
            c.set(x, y + 1, BR[2]);
            c.set(x, y + 2, x > 14 ? BR[0] : BR[1]);
          }
          c.clearRect(0, 0, 23, 4);
          dots(c, BR[0], [2, 13], [2, 14], [21, 13], [21, 14]);
          dots(c, BR[4], [3, 12], [20, 12]);
          // the two balls of the clasp, touching
          ball(c, 9, 2, true);
          ball(c, 12, 3, false);
          c.set(11, 5, BR[1]);
          c.set(12, 6, BR[0]);
        } else {
          // the far jaw, standing; the lining; the coins inside
          cloth(c, 15.5, 24, 12.4, 9.6);
          rose(c, 11, 28);
          rose(c, 21, 29);
          rose(c, 16, 31, false);
          rose(c, 7, 24, false);
          dots(c, T[0], [14, 32], [24, 25]);
          ell(c, 15.5, 16, 12.6, 9.6, BR[2]);
          ell(c, 15.5, 16.6, 11, 8.4, LIN[1]);
          over(c, 3, 6, 28, 26, (x, y, p) => (p === LIN[1] ? (y < 12 ? LIN[0] : y > 20 && x < 14 ? LIN[2] : null) : p === BR[2] ? (x < 12 && y < 14 ? BR[4] : x > 22 ? BR[1] : y > 16 ? BR[1] : BR[3]) : null));
          coin(c, 11, 18, 3.4, 2.4, GOLD);
          coin(c, 18, 19, 3, 2.2, SILVER);
          coin(c, 14.5, 21, 3, 2, COPPER);
          coin(c, 21, 16, 2.4, 1.8, COPPER);
          dots(c, GOLD[0], [11, 18], [12, 18]);
          dots(c, SILVER[0], [18, 19]);
          // the near jaw swung down towards us
          for (let x = 3; x <= 28; x++) {
            const y = Math.round(17 + 8.2 * Math.sqrt(Math.max(0, 1 - ((x - 15.5) / 12.6) ** 2)));
            c.set(x, y - 1, x < 12 ? BR[4] : BR[3]);
            c.set(x, y, BR[2]);
            c.set(x, y + 1, BR[0]);
          }
          ball(c, 13, 3, true);
          ball(c, 16, 25, true);
          dots(c, BR[0], [3, 16], [3, 17], [28, 16], [28, 17]);
        }
      },
      s(c, used) {
        // edge-on: a flat cushion of cloth
        ell(c, 9.5, 17, 4.6, 8.4, T[2]);
        relight(c, T, { hi: 0.9, lite: 0.4 });
        weave(c, 0, 0, c.w - 1, c.h - 1, T, (x, y) => (x + y) % 4 === 0 && y % 2 === 0, 1);
        c.col(10, 14, 24, T[1]);
        c.col(9, 15, 23, T[3]);
        dots(c, ROSE[1], [7, 18], [7, 19], [12, 21], [12, 16]);
        dots(c, LEAF[0], [6, 20], [13, 18]);
        if (!used) {
          // the frame's edge up the top, the hinge, one ball hiding the other
          c.rect(8, 5, 11, 13, BR[2]);
          c.col(8, 5, 13, BR[4]);
          c.col(11, 5, 13, BR[0]);
          c.col(10, 6, 13, HOLLOW);
          dots(c, BR[1], [8, 14], [11, 14], [9, 14], [10, 14]);
          ball(c, 8, 2, true);
          c.set(11, 3, BR[1]);
          c.set(11, 4, BR[0]);
        } else {
          // the jaws splayed in a V, a coin's rim between
          c.poly([[9, 14], [10, 14], [14, 8], [5, 8]], LIN[0]);
          c.rect(8, 8, 11, 10, GOLD[2]);
          c.row(8, 8, 11, GOLD[4]);
          c.row(10, 8, 11, GOLD[0]);
          for (let i = 0; i <= 8; i++) {
            const xl = Math.round(8 - i * 0.62),
              xr = Math.round(11 + i * 0.62);
            c.set(xl, 13 - i, BR[4]);
            c.set(xl + 1, 13 - i, BR[2]);
            c.set(xr, 13 - i, BR[0]);
            c.set(xr - 1, 13 - i, BR[2]);
          }
          ball(c, 2, 2, true);
          ball(c, 15, 2, false);
          dots(c, BR[1], [8, 14], [11, 14], [9, 14], [10, 14]);
        }
      },
    });
  }

  /* ---------- hard vanity case ---------- */
  {
    const B = ramp(hex('#8ba6b0'), 0.22),
      CREAM = [hex('#8d8672'), hex('#b3ab92'), hex('#d2cab0'), hex('#e8e2cc')],
      GL = [hex('#56707c'), hex('#7f9ea8'), hex('#a9c4c8'), hex('#d8e6e2')],
      AMBER = [hex('#6a3c1c'), hex('#a0622a'), hex('#c98a3e')],
      PINK = [hex('#7c4652'), hex('#a8707a'), hex('#c9989c')];
    const catchPlate = (c, x, y, open) => {
      c.rect(x, y, x + 2, y + 3, BR[2]);
      c.col(x, y, y + 3, BR[4]);
      c.col(x + 2, y, y + 3, BR[0]);
      c.set(x + 1, y + (open ? 2 : 1), BR[0]);
    };
    add('vanity-case-hard', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 30],
      su: [21, 30],
      f(c, used) {
        if (!used) {
          // the carrying handle and its two brass mounts
          ell(c, 14.5, 7, 6, 5, CREAM[2], 1.8);
          c.clearRect(0, 8, 29, 26);
          over(c, 8, 2, 21, 7, (x, y, p) => (p === CREAM[2] ? (x < 13 && y < 5 ? CREAM[3] : x > 17 ? CREAM[1] : null) : null));
          c.rect(8, 6, 10, 7, BR[2]);
          c.rect(19, 6, 21, 7, BR[2]);
          dots(c, BR[4], [8, 6], [19, 6]);
          dots(c, BR[0], [10, 7], [21, 7]);
          // the case
          c.rect(2, 8, 27, 24, B[2]);
          for (const [x, y] of [[2, 8], [27, 8], [2, 24], [27, 24]]) c.clear(x, y);
          relight(c, B, { hi: 0.88, lite: 0.5, dark: -0.5, deep: -0.9 });
          // where the lid meets the base, a line of piping above it
          c.row(13, 2, 27, B[0]);
          c.row(12, 3, 26, B[4]);
          c.row(14, 3, 26, B[3]);
          // stitching round the edge
          for (let x = 4; x <= 25; x += 2) {
            c.set(x, 10, B[1]);
            c.set(x, 22, B[0]);
          }
          for (let y = 16; y <= 21; y += 2) {
            c.set(4, y, B[1]);
            c.set(25, y, B[0]);
          }
          // scuffs on the vinyl
          dots(c, B[1], [9, 18], [10, 19], [18, 17], [21, 20], [22, 20]);
          dots(c, CREAM[2], [3, 23], [26, 23], [3, 9]);
          catchPlate(c, 6, 11, false);
          catchPlate(c, 21, 11, false);
          // the little lock between
          c.rect(14, 12, 15, 14, BR[2]);
          c.set(14, 12, BR[4]);
          c.set(15, 14, HOLLOW);
        } else {
          // the lid standing open: its rim, the mirror inside it
          c.rect(2, 2, 27, 16, B[2]);
          for (const [x, y] of [[2, 2], [27, 2]]) c.clear(x, y);
          relight(c, B, { hi: 0.85, lite: 0.5, dark: -0.5, deep: -0.95 });
          c.rect(4, 4, 25, 15, GL[1]);
          c.frame(4, 4, 25, 15, B[0]);
          for (let y = 5; y <= 14; y++)
            for (let x = 5; x <= 24; x++) {
              const d = x + y;
              c.set(x, y, d < 13 ? GL[2] : d === 15 || d === 16 || d === 19 ? GL[3] : d > 32 ? GL[0] : GL[1]);
            }
          // the base, the tray's dark rim
          c.rect(2, 17, 27, 27, B[2]);
          for (const [x, y] of [[2, 27], [27, 27]]) c.clear(x, y);
          relight(c, B, { hi: 0.9, lite: 0.5, dark: -0.5, deep: -0.9, y0: 17 });
          c.row(17, 2, 27, B[0]);
          c.rect(3, 18, 26, 19, HOLLOW);
          c.row(20, 3, 26, B[4]);
          for (let x = 4; x <= 25; x += 2) c.set(x, 25, B[0]);
          dots(c, B[1], [9, 23], [10, 24], [19, 22]);
          dots(c, CREAM[2], [3, 26], [26, 26]);
          catchPlate(c, 6, 20, true);
          catchPlate(c, 21, 20, true);
          // bottles and a brush standing in the tray
          c.rect(6, 12, 9, 19, AMBER[1]);
          c.col(6, 12, 19, AMBER[2]);
          c.col(9, 12, 19, AMBER[0]);
          c.rect(7, 10, 8, 11, HOLLOW);
          c.set(7, 10, STEEL[2]);
          c.rect(11, 15, 14, 19, PINK[1]);
          c.col(11, 15, 19, PINK[2]);
          c.col(14, 15, 19, PINK[0]);
          c.rect(12, 13, 13, 14, GOLD[2]);
          c.set(12, 13, GOLD[4]);
          c.rect(16, 16, 19, 19, CREAM[2]);
          c.row(16, 16, 19, CREAM[3]);
          c.row(15, 16, 19, STEEL[3]);
          c.col(19, 16, 19, CREAM[0]);
          // the brush: bristles up, a tortoiseshell handle
          c.rect(22, 15, 23, 19, hex('#5a3424'));
          c.col(22, 15, 19, hex('#8a5632'));
          c.rect(21, 10, 24, 14, hex('#3a3030'));
          for (let x = 21; x <= 24; x++) c.set(x, 10, x % 2 ? hex('#6a5c54') : hex('#3a3030'));
          c.col(21, 11, 14, hex('#6a5c54'));
          c.row(14, 21, 24, hex('#8a5632'));
        }
      },
      s(c, used) {
        if (!used) {
          // the handle seen end-on
          c.rect(9, 3, 11, 7, CREAM[2]);
          c.col(9, 3, 7, CREAM[3]);
          c.col(11, 4, 7, CREAM[1]);
          c.rect(8, 6, 12, 7, BR[2]);
          c.set(8, 6, BR[4]);
          c.set(12, 7, BR[0]);
          c.rect(2, 8, 18, 24, B[2]);
          for (const [x, y] of [[2, 8], [18, 8], [2, 24], [18, 24]]) c.clear(x, y);
          relight(c, B, { hi: 0.88, lite: 0.5, dark: -0.5, deep: -0.9 });
          c.row(13, 2, 18, B[0]);
          c.row(12, 3, 17, B[4]);
          c.row(14, 3, 17, B[3]);
          for (let x = 4; x <= 16; x += 2) {
            c.set(x, 10, B[1]);
            c.set(x, 22, B[0]);
          }
          for (let y = 16; y <= 21; y += 2) {
            c.set(4, y, B[1]);
            c.set(16, y, B[0]);
          }
          dots(c, B[1], [8, 18], [9, 19], [12, 17]);
          dots(c, CREAM[2], [3, 23], [17, 23]);
          // the hinge's end at the back
          c.rect(16, 12, 17, 14, BR[2]);
          c.set(16, 12, BR[4]);
          c.set(17, 14, BR[0]);
        } else {
          // the lid standing up at the back, the mirror's edge catching the light
          c.rect(14, 2, 18, 16, B[2]);
          c.clear(18, 2);
          relight(c, B, { hi: 0.85, lite: 0.4 });
          c.col(14, 3, 15, GL[3]);
          c.col(15, 3, 15, B[0]);
          c.rect(2, 17, 18, 27, B[2]);
          for (const [x, y] of [[2, 27], [18, 27]]) c.clear(x, y);
          relight(c, B, { hi: 0.9, lite: 0.5, dark: -0.5, deep: -0.9, y0: 17 });
          c.row(17, 2, 18, B[0]);
          c.rect(3, 18, 13, 19, HOLLOW);
          c.row(20, 3, 17, B[4]);
          for (let x = 4; x <= 16; x += 2) c.set(x, 25, B[0]);
          dots(c, CREAM[2], [3, 26], [17, 26]);
          c.rect(16, 16, 17, 18, BR[2]);
          c.set(16, 16, BR[4]);
          // a bottle and the brush standing in the tray
          c.rect(4, 12, 7, 19, AMBER[1]);
          c.col(4, 12, 19, AMBER[2]);
          c.col(7, 12, 19, AMBER[0]);
          c.rect(5, 10, 6, 11, HOLLOW);
          c.set(5, 10, STEEL[2]);
          c.rect(9, 15, 12, 19, PINK[1]);
          c.col(9, 15, 19, PINK[2]);
          c.col(12, 15, 19, PINK[0]);
          c.rect(10, 13, 11, 14, GOLD[2]);
          c.set(10, 13, GOLD[4]);
          // an open catch on the front
          c.rect(2, 20, 2, 23, BR[2]);
        }
      },
    });
  }

  return done();
};
