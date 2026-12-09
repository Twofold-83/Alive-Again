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
          ell(c, 13, 9, 7.6, 7, H[2], 2);
          relight(c, H, { hi: 0.6, lite: 0.2 });
          dots(c, H[4], [8, 4], [9, 3], [10, 3]);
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
          c.rect(8, 15, 12, 17, F[0]);
          c.rect(9, 14, 11, 18, BONE[2]);
          c.col(9, 14, 18, BONE[3]);
          c.col(11, 15, 18, BONE[1]);
          c.row(16, 8, 12, F[0]);
          dots(c, F[3], [8, 15], [12, 15]);
          c.set(10, 14, BONE[3]);
          c.set(11, 18, BONE[0]);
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
          c.rect(9, 15, 11, 19, BONE[2]);
          c.col(9, 15, 19, BONE[3]);
          c.col(11, 16, 19, BONE[1]);
          c.row(17, 9, 11, F[0]);
          c.set(11, 19, BONE[0]);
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
          relight(c, B, { lx: 0.2, ly: 0.9, hi: 0.86, lite: 0.5, dark: -0.45, deep: -0.86 });
          // where the lid meets the base, a line of piping above it
          c.row(13, 2, 27, B[0]);
          c.row(12, 3, 26, B[4]);
          c.row(14, 3, 26, B[3]);
          // stitching round the edge
          for (let x = 4; x <= 25; x += 2) {
            c.set(x, 10, B[2]);
            c.set(x, 22, B[0]);
          }
          for (let y = 16; y <= 21; y += 2) {
            c.set(4, y, B[3]);
            c.set(25, y, B[1]);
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
          relight(c, B, { lx: 0.2, ly: 0.9, hi: 0.86, lite: 0.5, dark: -0.45, deep: -0.86, y0: 17 });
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
          relight(c, B, { lx: 0.2, ly: 0.9, hi: 0.86, lite: 0.5, dark: -0.45, deep: -0.86 });
          c.row(13, 2, 18, B[0]);
          c.row(12, 3, 17, B[4]);
          c.row(14, 3, 17, B[3]);
          for (let x = 4; x <= 16; x += 2) {
            c.set(x, 10, B[2]);
            c.set(x, 22, B[0]);
          }
          for (let y = 16; y <= 21; y += 2) {
            c.set(4, y, B[3]);
            c.set(16, y, B[1]);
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
          relight(c, B, { lx: 0.2, ly: 0.9, hi: 0.86, lite: 0.5, dark: -0.45, deep: -0.86, y0: 17 });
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

  /* ---------- nylon bum bag ---------- */
  {
    const PU = ramp(hex('#66507a'), 0.2),
      TE = ramp(hex('#3f7474'), 0.2),
      WEB = [hex('#2c2a34'), hex('#3c3a46'), hex('#4f4d5a'), hex('#666472')],
      PL = [hex('#121118'), hex('#201e28'), hex('#34323e'), hex('#56545f')];
    // the pouch with its left edge at x0, lying on y1
    const pouch = (c, x0, x1, y0, y1, open) => {
      const cx = (x0 + x1) / 2;
      ell(c, cx, y0 + 5, (x1 - x0) / 2 + 0.4, 5.4, PU[2]);
      c.rect(x0 + 1, y0 + 5, x1 - 1, y1, PU[2]);
      c.row(y1 - 1, x0, x1, PU[2]);
      c.row(y1 - 2, x0, x1, PU[2]);
      c.row(y1 - 3, x0, x1, PU[2]);
      relight(c, PU, { hi: 0.8, lite: 0.35 });
      // the teal front pocket, its seam
      remap(c, x0 + 2, y0 + 7, x1 - 2, y1, PU, TE);
      c.row(y0 + 6, x0 + 2, x1 - 2, PU[0]);
      for (let x = x0 + 3; x <= x1 - 3; x += 2) c.set(x, y0 + 8, TE[4]);
      dots(c, TE[1], [x0 + 5, y1 - 2], [x0 + 6, y1 - 1], [x1 - 6, y1 - 2]);
      // creases in the nylon
      dots(c, PU[4], [x0 + 3, y0 + 2], [x0 + 4, y0 + 1], [x0 + 5, y0 + 1]);
      dots(c, PU[1], [x1 - 5, y0 + 2], [x1 - 4, y0 + 3]);
      if (!open) {
        // the zip, shut, its tab hanging
        for (let x = x0 + 3; x <= x1 - 3; x++) c.set(x, y0 + 3, (x - x0) % 2 ? STEEL[3] : STEEL[1]);
        c.rect(x1 - 4, y0 + 4, x1 - 3, y0 + 5, STEEL[2]);
        c.set(x1 - 4, y0 + 4, STEEL[4]);
      } else {
        // the zip open: the dark inside, the teeth along both lips
        ell(c, cx, y0 + 3, (x1 - x0) / 2 - 2.6, 2, HOLLOW);
        for (let x = x0 + 3; x <= x1 - 3; x += 2) {
          if (c.get(x, y0 + 1) !== HOLLOW && c.get(x, y0 + 2) === HOLLOW) c.set(x, y0 + 1, STEEL[2]);
          c.set(x, y0 + 5, STEEL[3]);
        }
        c.rect(x0 + 1, y0 + 3, x0 + 2, y0 + 4, STEEL[2]);
        c.set(x0 + 1, y0 + 3, STEEL[4]);
      }
    };
    const clip = (c, x, y) => {
      c.rect(x, y, x + 2, y + 4, PL[2]);
      c.col(x, y, y + 4, PL[3]);
      c.col(x + 2, y + 1, y + 4, PL[1]);
      c.set(x + 1, y + 2, PL[0]);
    };
    add('bum-bag-nylon', {
      res: 3,
      w: 33,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [33, 21],
      su: [21, 21],
      f(c, used) {
        const o = used ? 3 : 0;
        // the webbing strap trailing away, its end in a buckle
        tube(c, [[20, 9 + o], [23, 11 + o], [26, 14 + o], [29, 13 + o]], 1, 1, WEB[2]);
        over(c, 20, 6 + o, 31, 16 + o, (x, y, p) => (p === WEB[2] ? (!c.get(x, y - 1) || c.get(x, y - 1) === PU[2] ? WEB[3] : (x + y) % 2 ? WEB[1] : null) : null));
        clip(c, 28, 11 + o);
        // the other half of the buckle on its short strap
        c.rect(3, 8 + o, 5, 10 + o, WEB[2]);
        c.row(8 + o, 3, 5, WEB[3]);
        c.rect(2, 7 + o, 3, 11 + o, PL[2]);
        c.col(2, 7 + o, 11 + o, PL[3]);
        c.set(3, 9 + o, PL[0]);
        pouch(c, 5, 20, 4 + o, 15 + o, used);
        if (used) {
          // a key standing in the mouth, coins at the lip
          c.col(14, 3, 8, BR[2]);
          c.col(15, 5, 6, BR[1]);
          c.set(15, 7, BR[2]);
          ell(c, 14, 3.5, 1.6, 1.6, BR[3], 0.8);
          c.set(13, 2, BR[4]);
          coin(c, 9, 7, 1.8, 1.3, GOLD);
          coin(c, 11.5, 8, 1.6, 1.2, SILVER);
        }
      },
      s(c, used) {
        const o = used ? 3 : 0;
        // the strap coming round, the clip on its end
        c.rect(13, 8 + o, 17, 10 + o, WEB[2]);
        c.row(8 + o, 13, 17, WEB[3]);
        c.row(10 + o, 13, 17, WEB[1]);
        clip(c, 16, 7 + o);
        pouch(c, 3, 13, 4 + o, 15 + o, used);
        if (used) {
          c.col(8, 3, 8, BR[2]);
          c.set(9, 6, BR[1]);
          ell(c, 8, 3.5, 1.6, 1.6, BR[3], 0.8);
          c.set(7, 2, BR[4]);
          coin(c, 6, 8, 1.4, 1.1, GOLD);
        }
      },
    });
  }

  /* ---------- postman's bag ---------- */
  {
    const L = ramp(hex('#7a5436'), 0.25),
      F = ramp(hex('#62412a'), 0.25),
      ST = ramp(hex('#4a3022'), 0.25),
      PAPER = [hex('#8e856c'), hex('#b0a688'), C.paper, hex('#ddd5bc')],
      STAMP = hex('#8a3a34');
    // an envelope: a pale oblong with its flap's V and a stamp
    const letter = (c, x, y, w, h, tone = 0, stamp = true) => {
      const P = tone ? LINEN.slice(1) : PAPER;
      c.rect(x, y, x + w - 1, y + h - 1, P[2]);
      c.row(y, x, x + w - 1, P[3]);
      c.row(y + h - 1, x, x + w - 1, P[1]);
      c.col(x + w - 1, y, y + h - 1, P[1]);
      c.line(x, y, x + (w >> 1), y + Math.min(h - 2, w >> 1) - 1, P[0]);
      c.line(x + w - 1, y, x + (w >> 1), y + Math.min(h - 2, w >> 1) - 1, P[0]);
      if (stamp) c.set(x + w - 2, y + 1, STAMP);
    };
    const buckle = (c, x, y) => {
      c.rect(x - 1, y, x + 2, y + 3, BR[2]);
      c.rect(x, y + 1, x + 1, y + 2, ST[1]);
      c.row(y, x - 1, x + 2, BR[4]);
      c.row(y + 3, x - 1, x + 2, BR[0]);
      c.set(x + 1, y + 1, BR[3]);
    };
    const bodyFront = (c, y0) => {
      c.rect(2, y0, 30, 30, L[2]);
      for (const [x, y] of [[2, 30], [3, 30], [2, 29], [30, 30], [29, 30], [30, 29]]) c.clear(x, y);
      relight(c, L, { hi: 0.9, lite: 0.5, dark: -0.3, deep: -0.8 });
      // stitching, scuffs, a crease
      for (let x = 4; x <= 28; x += 2) c.set(x, 28, L[0]);
      dots(c, L[1], [12, 25], [13, 26], [14, 26], [20, 24], [21, 25]);
      dots(c, L[4], [3, 28], [4, 29], [28, 29]);
      // the two straps and their brass buckles
      for (const x of [7, 24]) {
        c.rect(x, y0, x + 1, 27, ST[2]);
        c.col(x, y0, 27, ST[3]);
        dots(c, ST[0], [x, 26], [x + 1, 24]);
      }
    };
    add('postman-bag-leather', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 21,
      u: [42, 33],
      su: [27, 33],
      f(c, used) {
        // the wide strap, hanging from a point
        tube(c, [[4, 13], [9, 8], [15, 4], [16, 3.6], [17, 4], [23, 8], [28, 13]], 1.1, 1.1, ST[2]);
        over(c, 2, 2, 31, 13, (x, y, p) => (p === ST[2] ? (!c.get(x, y - 1) ? ST[4] : x > 17 && !c.get(x, y + 1) ? ST[0] : x > 22 ? ST[1] : null) : null));
        dots(c, ST[0], [8, 9], [13, 5], [24, 9]);
        if (!used) {
          bodyFront(c, 12);
          // the flap, buckled down
          part(c, L[0], (t) => {
            t.rect(2, 11, 30, 22, F[2]);
            for (const [x, y] of [[2, 22], [3, 22], [2, 21], [30, 22], [29, 22], [30, 21], [2, 11], [30, 11]]) t.clear(x, y);
            relight(t, F, { hi: 0.86, lite: 0.45, dark: -0.4 });
            for (let x = 4; x <= 28; x += 2) t.set(x, 20, F[4]);
            dots(t, F[1], [11, 15], [12, 16], [13, 16], [19, 14], [20, 14], [16, 18]);
            dots(t, F[4], [5, 13], [6, 12], [26, 21]);
            for (const x of [7, 24]) {
              t.rect(x, 14, x + 1, 22, ST[2]);
              t.col(x, 14, 22, ST[3]);
              t.row(13, x, x + 1, ST[4]);
            }
          });
          buckle(c, 7, 22);
          buckle(c, 24, 22);
        } else {
          // the flap thrown back, the letters standing in the mouth
          c.rect(3, 9, 29, 13, F[1]);
          c.row(9, 4, 28, F[3]);
          c.row(13, 3, 29, HOLLOW);
          c.row(12, 3, 29, HOLLOW);
          turned(c, 12, 12, -14, 0, 11, 6, 14, (t) => letter(t, 0, 0, 9, 11));
          turned(c, 12, 12, 8, 0, 11, 13, 14, (t) => letter(t, 0, 0, 10, 10, 1));
          letter(c, 21, 6, 7, 9, 0, false);
          bodyFront(c, 14);
          c.row(14, 2, 30, L[4]);
          // the undone straps hang, the buckles on the front
          buckle(c, 7, 22);
          buckle(c, 24, 22);
          // letters spilled on the ground beside it
          letter(c, 30, 26, 10, 5, 1);
          turned(c, 12, 8, 24, 0, 6, 31, 25, (t) => letter(t, 0, 0, 9, 6));
          c.rect(33, 27, 39, 30, PAPER[2]);
          c.row(27, 33, 39, PAPER[3]);
          c.row(30, 33, 39, PAPER[0]);
          c.line(33, 27, 36, 29, PAPER[0]);
          c.line(39, 27, 36, 29, PAPER[0]);
          c.set(38, 28, STAMP);
        }
      },
      s(c, used) {
        // the strap straight up, its ring on the gusset
        c.rect(8, 2, 10, 12, ST[2]);
        c.col(8, 2, 12, ST[3]);
        c.col(10, 3, 12, ST[1]);
        dots(c, ST[0], [9, 5], [9, 8]);
        // the thick gusset
        c.rect(3, 12, 15, 30, L[2]);
        for (const [x, y] of [[3, 30], [15, 30], [3, 12], [15, 12]]) c.clear(x, y);
        relight(c, L, { hi: 0.9, lite: 0.45 });
        c.col(5, 14, 29, L[0]);
        c.col(13, 14, 29, L[0]);
        for (let y = 15; y <= 28; y += 2) {
          c.set(6, y, L[4]);
          c.set(12, y, L[1]);
        }
        dots(c, L[1], [9, 22], [10, 23], [8, 26]);
        c.rect(8, 12, 10, 14, BR[2]);
        c.set(9, 13, ST[0]);
        c.set(8, 12, BR[4]);
        if (!used) {
          // the flap coming over the top and down the front
          c.rect(2, 11, 15, 13, F[2]);
          c.row(11, 3, 14, F[4]);
          c.rect(2, 13, 4, 22, F[2]);
          c.col(2, 12, 22, F[3]);
          c.col(4, 14, 22, F[0]);
          c.clear(2, 11);
          c.clear(15, 11);
          // a strap and buckle seen from the side
          c.rect(2, 22, 3, 25, BR[2]);
          c.set(2, 22, BR[4]);
          c.set(3, 25, BR[0]);
          c.rect(8, 11, 10, 12, ST[2]);
        } else {
          // the flap flung back, letters standing out of the top
          c.poly([[15, 13], [15, 11], [22, 7], [23, 8], [23, 9], [17, 13]], F[2]);
          c.line(15, 11, 22, 7, F[4]);
          c.line(17, 13, 23, 9, F[0]);
          c.rect(4, 11, 14, 12, HOLLOW);
          c.rect(4, 5, 6, 12, PAPER[2]);
          c.col(4, 5, 12, PAPER[3]);
          c.rect(7, 7, 8, 12, LINEN[2]);
          c.col(8, 7, 12, LINEN[0]);
          c.rect(11, 6, 13, 12, PAPER[2]);
          c.col(13, 6, 12, PAPER[0]);
          c.set(12, 7, STAMP);
          c.rect(8, 8, 10, 12, ST[2]);
          c.col(8, 8, 12, ST[3]);
          c.rect(2, 22, 3, 25, BR[2]);
          c.set(2, 22, BR[4]);
          // one fallen at its foot
          c.rect(16, 28, 24, 30, PAPER[2]);
          c.row(28, 16, 24, PAPER[3]);
          c.row(30, 16, 24, PAPER[0]);
          c.set(23, 29, STAMP);
        }
      },
    });
  }

  /* ---------- gas mask box on a string ---------- */
  {
    const B = ramp(hex('#a08c62'), 0.18),
      LAB = [hex('#9a8a66'), hex('#bca880'), hex('#d0c098')],
      STR = [hex('#8e856c'), hex('#c2b89c')],
      RUB = [hex('#22262a'), hex('#333a3a'), hex('#4a524e'), hex('#69726a')],
      EYE = [hex('#4a6670'), C.glass, C.glassLight, hex('#dce8e4')];
    const box = (c, x0, x1, y0, y1, label) => {
      c.rect(x0, y0, x1, y1, B[2]);
      relight(c, B, { lx: 0.3, ly: 0.8, hi: 0.9, lite: 0.5, dark: -0.4, deep: -0.85, y0 });
      // the lid's deep rim, the shadow under it
      c.row(y0 + 4, x0, x1, B[0]);
      c.row(y0, x0, x1, B[4]);
      c.row(y0 + 3, x0, x1, B[1]);
      c.row(y0 + 5, x0 + 1, x1 - 1, B[3]);
      // scuffed corners, a dent, a torn edge
      dots(c, B[4], [x0, y1], [x0 + 1, y1], [x0, y1 - 1], [x1 - 1, y0 + 1]);
      dots(c, B[1], [x0 + 3, y1 - 2], [x0 + 4, y1 - 1], [x1 - 4, y0 + 7], [x1 - 3, y0 + 8], [x1 - 3, y0 + 2]);
      if (label) {
        c.rect(x0 + 5, y0 + 7, x1 - 5, y0 + 10, LAB[1]);
        c.row(y0 + 7, x0 + 5, x1 - 5, LAB[2]);
        c.row(y0 + 9, x0 + 6, x1 - 7, LAB[0]);
        c.set(x1 - 5, y0 + 10, B[2]);
      }
    };
    const eye = (c, cx, cy) => {
      ell(c, cx, cy, 2.4, 2.4, STEEL[1]);
      ell(c, cx, cy, 1.5, 1.5, EYE[1]);
      c.set(Math.floor(cx), Math.floor(cy), EYE[3]);
      c.set(Math.ceil(cx + 0.5), Math.ceil(cy + 0.5), EYE[0]);
    };
    add('gas-mask-box-string', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      su: [24, 27],
      f(c, used) {
        if (used) {
          // the lid tipped back, the mask rising out with its round eyes
          c.rect(3, 6, 17, 9, B[1]);
          c.row(6, 3, 17, B[3]);
          ell(c, 10, 9, 6.6, 5.6, RUB[2]);
          relight(c, RUB.concat([RUB[3]]), { hi: 0.75, lite: 0.3 });
          eye(c, 7, 8.5);
          eye(c, 13, 8.5);
          // the head straps, the top of the snout
          dots(c, RUB[0], [10, 4], [10, 5], [4, 7], [16, 7]);
          c.rect(8, 11, 12, 12, RUB[1]);
          c.row(11, 8, 12, RUB[3]);
          dots(c, RUB[0], [9, 12], [11, 12]);
          box(c, 2, 18, 13, 24, true);
          c.row(13, 2, 18, HOLLOW);
        } else box(c, 2, 18, 11, 24, true);
      },
      s(c, used) {
        if (used) {
          // the lid hinged up at the back, the mask in profile: the snout and its filter
          c.poly([[19, 13], [20, 13], [21, 4], [20, 3], [19, 4]], B[2]);
          c.col(19, 4, 13, B[4]);
          c.col(21, 4, 8, B[0]);
          ell(c, 12, 9, 5.6, 5.6, RUB[2]);
          relight(c, RUB.concat([RUB[3]]), { hi: 0.75, lite: 0.3 });
          ell(c, 9, 8.5, 1.4, 2.4, STEEL[1]);
          c.col(9, 7, 9, EYE[1]);
          c.set(9, 7, EYE[3]);
          c.rect(4, 10, 7, 13, RUB[1]);
          c.col(4, 10, 13, RUB[3]);
          c.col(3, 10, 13, STEEL[1]);
          c.set(3, 10, STEEL[3]);
          dots(c, RUB[0], [13, 4], [14, 5], [15, 6], [16, 8]);
          box(c, 4, 20, 13, 24, false);
          c.row(13, 4, 20, HOLLOW);
        } else box(c, 2, 18, 11, 24, false);
      },
      after(c, view, used) {
        const s = (i) => (i % 2 ? STR[0] : STR[1]);
        if (view === 'front') wire(c, [[3, 10], [6, 6], [10, 2], [14, 6], [17, 10]], s);
        else if (view === 'side') wire(c, [[10, 10], [10, 2]], s);
        else if (view === 'used') {
          wire(c, [[2, 14], [1, 18], [2, 22]], s);
          wire(c, [[18, 14], [19, 18], [18, 22]], s);
        } else wire(c, [[12, 15], [10, 19], [12, 23], [14, 24]], s);
      },
    });
  }

  /* ---------- hair sporran ---------- */
  {
    const HAIR = [hex('#8e897c'), hex('#b0aa9a'), hex('#cfc9b8'), hex('#e2ddce'), hex('#f1eee2')],
      TAR = [hex('#3c3e44'), hex('#5a5d64'), hex('#7e8188'), hex('#a4a6a8'), hex('#cfd0c8')],
      BLK = [hex('#15131a'), hex('#24222c'), hex('#3a3844')],
      PKT = [hex('#33221a'), hex('#4a3224'), hex('#6a4a34')];
    // long goat hair between x0 and x1 from y0 down to a ragged end near y1
    const hair = (c, x0, x1, y0, y1, seed = 0) => {
      for (let x = x0; x <= x1; x++) {
        const k = (x * 7 + seed * 3) % 5,
          end = y1 - (k === 0 ? 2 : k === 3 ? 1 : 0) - (x === x0 || x === x1 ? 2 : 0),
          t = (x - x0) / Math.max(1, x1 - x0);
        for (let y = y0; y <= end; y++) {
          const strand = (x * 3 + seed) % 4;
          let i = t < 0.18 ? 3 : t > 0.85 ? 1 : 2;
          if (strand === 0) i = Math.max(0, i - 1);
          else if (strand === 2 && t < 0.6) i = Math.min(4, i + 1);
          if (y > end - 2 && strand !== 2) i = Math.max(0, i - 1);
          c.set(x, y, HAIR[i]);
        }
      }
    };
    // a black tassel hanging from a silver cone
    const tassel = (c, x, y, len) => {
      c.rect(x, y, x + 2, y + 1, TAR[2]);
      c.set(x + 1, y - 1, TAR[3]);
      c.set(x, y, TAR[4]);
      c.set(x + 2, y + 1, TAR[0]);
      c.rect(x, y + 2, x + 2, y + len, BLK[1]);
      c.col(x, y + 2, y + len - 1, BLK[2]);
      c.col(x + 2, y + 3, y + len, BLK[0]);
      c.set(x + 1, y + len + 1, BLK[1]);
    };
    const cantle = (c0, cx, y, rx) => {
      const c = canvas(c0.w, c0.h);
      ell(c, cx, y + 5, rx, 5.4, TAR[2]);
      c.clearRect(0, y + 6, c.w - 1, y + 12);
      relight(c, TAR, { hi: 0.7, lite: 0.3, dark: -0.3, y0: y, y1: y + 5 });
      // the chased rim and studs, tarnished dark in the hollows
      for (let x = Math.ceil(cx - rx + 1); x <= cx + rx - 1; x++) c.set(x, y + 5, (x + 1) % 2 ? TAR[0] : TAR[3]);
      if (rx > 5) dots(c, TAR[0], [cx - 5, y + 3], [cx, y + 2], [cx + 5, y + 3], [cx - 3, y + 2], [cx + 3, y + 2]);
      if (rx > 5) dots(c, TAR[4], [cx - 5, y + 2], [cx, y + 1], [cx - 3, y + 1]);
      c0.stamp(c, 0, 0);
    };
    add('sporran-hair', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      sw: 15,
      u: [27, 33],
      su: [15, 33],
      f(c, used) {
        const o = used ? 5 : 0;
        hair(c, 2, 24, 8 + o, (used ? 25 : 27) + o, 1);
        // the leather pocket hidden under the hair shows when the top is lifted
        if (used) {
          c.rect(3, 7, 23, 13, PKT[1]);
          ell(c, 13, 9.6, 8.6, 2.6, HOLLOW);
          c.row(13, 3, 23, PKT[2]);
          c.row(12, 5, 21, PKT[0]);
          coin(c, 10, 10, 2, 1.3, GOLD);
          coin(c, 15.5, 10.6, 1.8, 1.2, SILVER);
          // the hinge pins at both ends
          c.rect(2, 7, 3, 10, TAR[1]);
          c.rect(23, 7, 24, 10, TAR[0]);
        }
        cantle(c, 13, used ? 1 : 3, 11.4);
        tassel(c, 6, 10 + o, 7);
        tassel(c, 12, 11 + o, 8);
        tassel(c, 18, 10 + o, 7);
      },
      s(c, used) {
        const o = used ? 5 : 0;
        hair(c, 4, 10, 8 + o, (used ? 25 : 27) + o, 2);
        if (used) {
          c.rect(4, 7, 9, 13, PKT[1]);
          c.rect(6, 8, 10, 11, HOLLOW);
          c.row(13, 4, 9, PKT[2]);
          c.rect(7, 10, 8, 11, GOLD[2]);
          c.set(7, 10, GOLD[4]);
          c.rect(4, 7, 4, 10, TAR[1]);
        }
        cantle(c, 7, used ? 1 : 3, 4.4);
        dots(c, TAR[0], [7, used ? 3 : 5]);
        dots(c, TAR[4], [5, used ? 3 : 5]);
        tassel(c, 9, 10 + o, 7);
      },
      after(c, view, used) {
        const ch = (i) => (i % 2 ? TAR[1] : TAR[3]);
        if (view === 'front') {
          wire(c, [[7, 3], [4, 0]], ch);
          wire(c, [[19, 3], [22, 0]], ch);
        } else if (view === 'side') wire(c, [[7, 2], [7, 0]], ch);
      },
    });
  }

  /* ---------- canvas tote bag ---------- */
  {
    const N = ramp(hex('#b8ad8c'), 0.15),
      HD = ramp(hex('#8e8464'), 0.15),
      TREE = [hex('#55664a'), hex('#6a7a5c'), hex('#8a977a')],
      TRUNK = hex('#7a6a54'),
      TIN = [hex('#565a62'), hex('#8b8e98'), hex('#b4b8bc'), hex('#dcdfdc')],
      BREAD = [hex('#7c5a30'), hex('#a57c44'), hex('#c8a060'), hex('#e0c088')],
      APPLE = [hex('#5e1c1c'), hex('#9a3a32'), hex('#c2584a')],
      ORANGE = [hex('#7c4818'), hex('#b8742e'), hex('#d89a48')],
      GREEN = [hex('#34502e'), hex('#5a7a4a'), hex('#86a268')];
    // the faded print: a tree, its crown at cx, cy
    const tree = (c, cx, cy, lying) => {
      const put = (i, j, col) => {
        const x = lying ? cx - j : cx + i,
          y = lying ? cy + i : cy + j;
        if (idx(N, c.get(x, y)) >= 0) c.set(x, y, col);
      };
      for (let j = -4; j <= 3; j++) for (let i = -5; i <= 5; i++) if ((i / 5.4) ** 2 + ((j + 0.5) / 4.2) ** 2 <= 1 && (i * 3 + j * 5) % 7 !== 0) put(i, j, (i + j) % 3 === 0 ? TREE[0] : i < -1 && j < 0 ? TREE[2] : TREE[1]);
      for (let j = 2; j <= 8; j++) put(0, j, TRUNK);
      put(-1, 3, TRUNK);
      put(1, 2, TRUNK);
      put(-1, 8, TRUNK);
      put(1, 8, TRUNK);
    };
    add('tote-bag-canvas', {
      res: 3,
      w: 30,
      h: 30,
      need: 'side used sideUsed',
      sw: 15,
      u: [45, 18],
      su: [24, 18],
      f(c, used) {
        if (!used) {
          // the bag, slumped: its top edge sagging in the middle
          // the far handle, flopped to the right behind the bag
          tube(c, [[16, 11], [19, 6], [23, 4.6], [25, 7], [22, 11]], 0.7, 0.7, HD[1]);
          // the bag, slumped: its top edge sagging in the middle
          c.poly([[3, 10], [8, 9], [14, 11], [21, 10], [26, 9], [27, 14], [27, 27], [2, 27], [2, 14]], N[2]);
          relight(c, N, { hi: 0.9, lite: 0.5, dark: -0.45 });
          // the hem, slump folds
          for (let x = 3; x <= 26; x++) if (idx(N, c.get(x, 12)) >= 0 && x % 2) c.set(x, 12 + (x > 10 && x < 18 ? 1 : 0), N[1]);
          c.line(4, 15, 6, 22, N[1]);
          c.line(24, 14, 23, 19, N[1]);
          c.line(23, 21, 25, 26, N[1]);
          c.line(4, 23, 6, 26, N[3]);
          tree(c, 14, 18, false);
          // the near handle, fallen forward to the left
          tube(c, [[13, 11], [12, 6], [8, 3.6], [5, 6], [7, 11]], 0.7, 0.7, HD[2]);
          over(c, 3, 2, 15, 12, (x, y, p) => (p === HD[2] ? (!c.get(x - 1, y) || !c.get(x, y - 1) ? HD[4] : null) : null));
          for (const x of [7, 12]) c.rect(x, 11, x + 1, 13, HD[3]);
          dots(c, HD[0], [7, 14], [8, 14], [12, 14], [13, 14]);
          dots(c, N[4], [2, 27], [3, 27]);
        } else {
          // tipped over: the bag lying, its mouth to the right
          c.poly([[2, 6], [8, 4], [20, 4], [26, 3], [27, 15], [3, 15], [2, 12]], N[2]);
          relight(c, N, { hi: 0.85, lite: 0.4, dark: -0.45 });
          c.line(6, 6, 9, 13, N[1]);
          c.line(21, 5, 22, 10, N[1]);
          tree(c, 15, 9, true);
          // the dark mouth
          c.poly([[24, 4], [27, 3], [29, 6], [29, 15], [24, 15]], HOLLOW);
          c.col(24, 5, 15, N[0]);
          c.col(23, 4, 15, N[4]);
          c.row(3, 24, 27, N[3]);
          // a handle lying on the ground, one flopped over the top
          tube(c, [[26, 3], [30, 2.6], [33, 3], [31, 5]], 0.7, 0.7, HD[2]);
          relight(c, HD, { hi: 0.6, lite: 0.2 });
          // the groceries rolled out: a loaf, greens, a tin, an apple, an orange
          tube(c, [[26, 8], [33, 9], [38, 11]], 1.8, 1.6, BREAD[2]);
          over(c, 24, 5, 41, 13, (x, y, p) => (p === BREAD[2] ? (!c.get(x, y - 1) || idx(BREAD, c.get(x, y - 1)) < 0 ? BREAD[3] : !c.get(x, y + 1) ? BREAD[0] : null) : null));
          dots(c, BREAD[0], [29, 8], [32, 9], [35, 10]);
          dots(c, BREAD[3], [30, 8], [33, 9], [36, 10]);
          tube(c, [[27, 13], [32, 14]], 1, 1, GREEN[1]);
          c.row(12, 27, 31, GREEN[2]);
          dots(c, GREEN[0], [28, 14], [30, 15], [32, 15]);
          c.rect(26, 12, 27, 15, LINEN[2]);
          c.rect(33, 12, 37, 15, TIN[1]);
          c.row(12, 33, 37, TIN[3]);
          c.row(15, 33, 37, TIN[0]);
          c.rect(34, 13, 36, 14, APPLE[1]);
          c.set(34, 13, hex('#d8c890'));
          ell(c, 40.5, 13.5, 2, 2, APPLE[1]);
          dots(c, APPLE[2], [39, 12], [40, 12]);
          dots(c, APPLE[0], [41, 15], [42, 14]);
          c.set(41, 11, GREEN[0]);
          ell(c, 40, 8, 1.8, 1.8, ORANGE[1]);
          dots(c, ORANGE[2], [39, 7]);
          dots(c, ORANGE[0], [41, 9], [40, 9]);
        }
      },
      s(c, used) {
        if (!used) {
          // thin: a slumped fold of canvas, a handle drooping over
          c.poly([[5, 7], [9, 6], [11, 12], [11, 27], [3, 27], [3, 14]], N[2]);
          relight(c, N, { hi: 0.88, lite: 0.4 });
          c.line(7, 9, 7, 26, N[0]);
          c.line(6, 10, 5, 25, N[3]);
          c.line(9, 12, 9, 24, N[1]);
          for (let y = 12; y <= 26; y += 2) c.set(4, y, N[1]);
          tube(c, [[6, 7], [4, 10], [5, 14]], 0.8, 0.8, HD[2]);
          tube(c, [[8, 7], [11, 9], [12, 13]], 0.8, 0.8, HD[2]);
          relight(c, HD, { hi: 0.6, lite: 0.2 });
        } else {
          // looking into the fallen bag's mouth, the groceries before it
          ell(c, 10, 9, 8.4, 6.4, N[2]);
          c.rect(2, 9, 18, 15, N[2]);
          relight(c, N, { hi: 0.85, lite: 0.4 });
          ell(c, 10, 9.6, 6.4, 4.8, HOLLOW);
          c.rect(4, 10, 16, 14, HOLLOW);
          c.row(15, 2, 18, N[1]);
          dots(c, HD[3], [5, 3], [6, 2], [14, 2], [15, 3]);
          // the loaf's end, the tin, an apple, an orange
          ell(c, 8, 10, 2.4, 2.4, BREAD[2]);
          dots(c, BREAD[3], [7, 8], [7, 9], [8, 8]);
          dots(c, BREAD[0], [9, 12], [10, 11]);
          c.rect(11, 10, 15, 15, TIN[1]);
          ell(c, 13, 10, 2.4, 1.2, TIN[3]);
          c.rect(11, 12, 15, 14, APPLE[1]);
          c.col(15, 11, 15, TIN[0]);
          c.set(12, 12, hex('#d8c890'));
          ell(c, 5, 13.5, 2, 2, GREEN[1]);
          dots(c, GREEN[2], [4, 12]);
          ell(c, 19.5, 13.5, 2, 2, APPLE[1]);
          dots(c, APPLE[2], [18, 12], [19, 12]);
          dots(c, APPLE[0], [20, 15], [21, 14]);
          c.set(20, 11, GREEN[0]);
        }
      },
    });
  }

  /* ---------- leather music case ---------- */
  {
    const L = ramp(hex('#7a5436'), 0.25),
      D = ramp(hex('#4a3022'), 0.25),
      PAPER = [hex('#8e856c'), hex('#b0a688'), C.paper, hex('#ddd5bc')],
      INKY = hex('#6a6558');
    // a sheet of music: staves ruled across it, a few notes
    const sheet = (c, x0, y0, x1, y1, tone) => {
      const P = tone ? LINEN.slice(1) : PAPER;
      c.rect(x0, y0, x1, y1, P[2]);
      c.row(y0, x0, x1, P[3]);
      c.col(x1, y0, y1, P[1]);
      for (let y = y0 + 2; y < y1; y += 3) c.row(y, x0 + 1, x1 - 1, INKY);
      for (let x = x0 + 2; x < x1 - 1; x += 3) c.set(x, y0 + 1 + ((x * 5) % 3) * 3, HOLLOW);
    };
    add('music-case-leather', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      sw: 15,
      u: [45, 27],
      su: [15, 24],
      f(c, used) {
        // the handle on the bar
        ell(c, 17.5, 8, 6, 6, D[2], 1.8);
        c.clearRect(0, 8, c.w - 1, c.h - 1);
        relight(c, D, { hi: 0.6, lite: 0.2 });
        if (used) {
          // the music sliding out of the end
          sheet(c, 30, 9, 40, 17, 0);
          turned(c, 14, 12, 10, 0, 0, 31, 8, (t) => sheet(t, 0, 0, 11, 9, 1));
          sheet(c, 31, 12, 42, 18, 0);
        }
        // the case folded over its steel bar, the bar's capped ends
        c.rect(3, 8, 32, 18, L[2]);
        for (const [x, y] of [[3, 18], [32, 18]]) c.clear(x, y);
        relight(c, L, { lx: 0.25, ly: 0.9, hi: 0.8, lite: 0.4, dark: -0.4, deep: -0.85 });
        c.rect(2, 8, 33, 9, STEEL[2]);
        c.row(8, 2, 33, STEEL[4]);
        c.rect(4, 8, 31, 9, L[3]);
        c.row(8, 4, 31, L[4]);
        c.row(10, 3, 32, L[1]);
        // stitching, scuffs, a pupil's wear at the corners
        for (let x = 5; x <= 30; x += 2) c.set(x, 16, L[0]);
        dots(c, L[1], [9, 13], [10, 14], [24, 12], [25, 13], [26, 13], [13, 15]);
        dots(c, L[4], [3, 17], [4, 18], [31, 18], [32, 17]);
        if (used) c.col(32, 10, 17, HOLLOW);
        // the strap and its buckle
        if (!used) {
          c.rect(16, 8, 18, 18, D[2]);
          c.col(16, 8, 18, D[3]);
          c.col(18, 9, 18, D[1]);
          c.rect(15, 12, 19, 15, BR[2]);
          c.row(12, 15, 19, BR[4]);
          c.row(15, 15, 19, BR[0]);
          c.rect(16, 13, 18, 14, D[1]);
          c.set(17, 13, BR[3]);
        } else {
          c.rect(16, 8, 18, 11, D[2]);
          c.col(16, 8, 11, D[3]);
          // the strap undone, hanging with its buckle
          c.rect(16, 17, 18, 24, D[2]);
          c.col(16, 17, 24, D[3]);
          c.col(18, 18, 24, D[1]);
          dots(c, D[0], [17, 19], [17, 21]);
          c.rect(15, 21, 19, 24, BR[2]);
          c.row(21, 15, 19, BR[4]);
          c.row(24, 15, 19, BR[0]);
          c.rect(16, 22, 18, 23, D[1]);
          c.set(17, 22, BR[3]);
          dots(c, L[0], [17, 13], [17, 15]);
        }
      },
      s(c, used) {
        // the handle edge-on, the bar's round end
        c.rect(6, 2, 8, 7, D[2]);
        c.col(6, 2, 7, D[3]);
        c.col(8, 3, 7, D[1]);
        if (!used) {
          // the two leaves of the case hanging together from the bar
          c.rect(3, 8, 11, 18, L[2]);
          for (const [x, y] of [[3, 8], [11, 8], [3, 18], [11, 18]]) c.clear(x, y);
          relight(c, L, { hi: 0.85, lite: 0.4 });
          c.col(7, 11, 18, HOLLOW);
          c.col(6, 12, 18, L[1]);
          for (let y = 11; y <= 17; y += 2) c.set(4, y, L[4]);
        } else {
          // the leaves fallen apart, the pages between, the strap hanging
          c.poly([[5, 8], [7, 8], [5, 18], [2, 18]], L[2]);
          c.poly([[7, 8], [9, 8], [12, 18], [9, 18]], L[2]);
          relight(c, L, { hi: 0.85, lite: 0.3 });
          c.poly([[7, 10], [8, 18], [6, 18]], PAPER[2]);
          c.col(7, 11, 18, PAPER[3]);
          c.set(6, 18, PAPER[0]);
          c.set(8, 18, LINEN[3]);
          c.rect(11, 14, 12, 21, D[2]);
          c.col(11, 14, 21, D[3]);
          c.rect(11, 19, 12, 21, BR[2]);
          c.set(11, 19, BR[4]);
        }
        ell(c, 7, 8.5, 1.6, 1.6, STEEL[2]);
        c.set(6, 8, STEEL[4]);
        c.set(8, 9, STEEL[0]);
      },
    });
  }

  /* ---------- clamshell spectacle case ---------- */
  {
    const J = [hex('#141219'), hex('#211f28'), hex('#34323c'), hex('#4e4c58'), hex('#6e6c76')],
      VEL = [hex('#3c1e28'), hex('#562c38'), hex('#6a3a44'), hex('#84505a')],
      LENS = [hex('#6a8a94'), C.glassLight, hex('#dce8e4')];
    const shell = (c, x0, y0, x1, y1) => {
      c.rect(x0 + 2, y0, x1 - 2, y1, J[2]);
      c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, J[2]);
      c.rect(x0, y0 + 2, x1, y1 - 2, J[2]);
      relight(c, J, { lx: 0.3, ly: 0.85, hi: 0.75, lite: 0.35, dark: -0.3, deep: -0.8 });
      // the grain of the leatherette, the edges worn grey
      weave(c, x0, y0, x1, y1, J, (x, y) => (x * 3 + y * 5) % 7 === 0, 1);
      dots(c, J[4], [x0, y0 + 2], [x0 + 1, y0 + 1], [x0 + 2, y0], [x0 + 3, y0], [x1 - 2, y0], [x1 - 1, y0 + 1], [x0, y1 - 2], [x0 + 1, y1 - 1]);
      dots(c, hex('#8a8892'), [x0 + 1, y0 + 2], [x1 - 3, y0]);
    };
    add('spectacle-case-clam', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [24, 21],
      su: [18, 21],
      f(c, used) {
        if (!used) {
          shell(c, 2, 4, 21, 12);
          // the seam where the halves meet, a nick for the thumb
          c.row(8, 2, 21, J[0]);
          c.row(9, 3, 20, J[3]);
          c.rect(11, 7, 12, 8, STEEL[1]);
          c.set(11, 7, STEEL[3]);
        } else {
          // the lid thrown up: its plush lining
          shell(c, 2, 2, 21, 10);
          c.rect(4, 3, 19, 9, VEL[2]);
          c.rect(3, 4, 20, 8, VEL[2]);
          over(c, 3, 3, 20, 9, (x, y, p) => (p === VEL[2] ? (y < 5 ? VEL[0] : y < 6 || x > 18 ? VEL[1] : y > 8 && x < 12 ? VEL[3] : null) : null));
          // the base, the spring hinge between
          shell(c, 2, 11, 21, 18);
          c.row(11, 4, 19, VEL[1]);
          c.row(12, 3, 20, VEL[0]);
          c.row(10, 2, 21, J[0]);
          dots(c, STEEL[2], [5, 10], [6, 10], [17, 10], [18, 10]);
          // the glasses lying in it
          for (const x of [8, 15]) {
            ell(c, x, 12, 3, 2.4, STEEL[3]);
            ell(c, x, 12, 2, 1.5, LENS[1]);
            c.set(x - 1, 11, LENS[2]);
            c.set(x + 1, 13, LENS[0]);
          }
          c.rect(11, 11, 12, 11, STEEL[4]);
          dots(c, STEEL[2], [4, 11], [19, 11], [4, 12], [19, 12]);
        }
      },
      s(c, used) {
        if (!used) {
          // edge-on: a small flat oval, the hinge at the back
          ell(c, 7, 8, 4.6, 4.2, J[2]);
          relight(c, J, { hi: 0.7, lite: 0.3 });
          c.row(8, 3, 11, J[0]);
          dots(c, J[4], [4, 5], [5, 4], [6, 4]);
          c.rect(11, 7, 12, 9, STEEL[2]);
          c.set(11, 7, STEEL[4]);
          c.set(12, 9, STEEL[0]);
        } else {
          // open: the lid standing at the back, the lining, a lens and an arm of the glasses
          c.poly([[10, 11], [12, 3], [14, 2], [15, 4], [14, 12]], J[2]);
          relight(c, J, { hi: 0.7, lite: 0.3 });
          c.line(11, 10, 13, 4, VEL[2]);
          c.line(11, 9, 12, 5, VEL[3]);
          ell(c, 8, 14.6, 5.6, 3.6, J[2]);
          c.clearRect(0, 10, 17, 12);
          relight(c, J, { hi: 0.7, lite: 0.3, y0: 13 });
          c.row(13, 3, 13, VEL[1]);
          dots(c, J[4], [3, 15], [4, 16]);
          c.rect(13, 11, 14, 13, STEEL[2]);
          c.set(13, 11, STEEL[4]);
          ell(c, 6, 11.5, 2.2, 2, STEEL[3]);
          c.rect(5, 11, 6, 12, LENS[1]);
          c.set(5, 11, LENS[2]);
          c.row(10, 7, 11, STEEL[3]);
          c.set(11, 11, STEEL[1]);
        }
      },
    });
  }

  /* ---------- jet hatpin ---------- */
  {
    const J = [hex('#0e0d13'), hex('#1b1a22'), hex('#2e2c38'), hex('#55536a'), hex('#9a98ae')],
      RED = ramp(hex('#8a3a34'), 0.25);
    // the faceted jet head round cx, cy
    const head = (c, cx, cy) => {
      c.poly([[cx - 1, cy - 4], [cx + 1, cy - 4], [cx + 3, cy - 2], [cx + 3, cy + 1], [cx + 1, cy + 4], [cx - 1, cy + 4], [cx - 3, cy + 1], [cx - 3, cy - 2]], J[1]);
      // facets: a lit table, bright upper left, deep lower right
      c.poly([[cx - 1, cy - 2], [cx + 1, cy - 2], [cx + 1, cy + 1], [cx - 1, cy + 1]], J[2]);
      c.line(cx - 3, cy - 2, cx - 1, cy - 4, J[3]);
      c.line(cx - 2, cy - 1, cx - 2, cy - 2, J[3]);
      dots(c, J[4], [cx - 1, cy - 3], [cx - 2, cy - 2]);
      dots(c, J[3], [cx, cy - 4], [cx - 1, cy - 1], [cx, cy - 2], [cx - 3, cy]);
      dots(c, J[0], [cx + 2, cy + 1], [cx + 2, cy + 2], [cx + 1, cy + 3], [cx + 3, cy], [cx, cy + 4], [cx + 1, cy + 2]);
      dots(c, J[3], [cx + 1, cy + 1]);
      // the little silver collar
      c.rect(cx - 1, cy + 5, cx + 1, cy + 6, SILVER[2]);
      c.set(cx - 1, cy + 5, SILVER[4]);
      c.set(cx + 1, cy + 6, SILVER[0]);
    };
    add('hatpin-jet', {
      res: 3,
      w: 15,
      h: 30,
      need: 'side used sideUsed',
      u: [24, 27],
      f(c, used) {
        if (!used) {
          // the long steel pin is laid on afterwards, thin
          head(c, 7, 6);
        } else {
          // a red pincushion, stitched into segments
          ell(c, 11.5, 19, 9.6, 5.4, RED[2]);
          c.rect(4, 19, 19, 24, RED[2]);
          c.clear(4, 24);
          c.clear(19, 24);
          relight(c, RED, { hi: 0.8, lite: 0.35 });
          for (const [x0, x1] of [[11, 11], [8, 5], [15, 18]]) {
            const n = 10;
            for (let i = 0; i <= n; i++) {
              const x = Math.round(x0 + ((x1 - x0) * i) / n),
                k = idx(RED, c.get(x, 14 + i));
              if (k > 0) c.set(x, 14 + i, RED[k - 1]);
            }
          }
          dots(c, RED[4], [6, 16], [7, 15], [13, 15]);
          // the dimple where the pin goes in, a plain pin beside it
          dots(c, RED[0], [11, 15], [12, 15], [11, 16]);
          c.col(17, 12, 16, STEEL[3]);
          c.rect(16, 10, 18, 11, LINEN[2]);
          c.set(16, 10, LINEN[4]);
          c.set(18, 11, LINEN[0]);
          head(c, 9, 6);
          c.line(10, 13, 11, 15, STEEL[3]);
        }
      },
      after(c, view, used) {
        if (!used) {
          wire(c, [[7, 15], [7, 27]], (i, n) => (i > n - 3 ? STEEL[4] : i % 5 === 1 ? STEEL[4] : STEEL[3]));
        }
      },
    });
  }

  /* ---------- sweetheart brooch ---------- */
  {
    const EN = [hex('#5e1c1c'), hex('#8a2a26'), hex('#a03a32'), hex('#c2584a')],
      TAR = [hex('#3c3e44'), hex('#5a5d64'), hex('#7e8188'), hex('#a4a6a8'), hex('#c4c6c2')];
    add('sweetheart-brooch-regimental', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      f(c, used) {
        const S = used ? TAR : SILVER;
        // two sprays of laurel spreading like wings from a shield, a crown above it
        c.poly([[10, 16], [6, 15], [3, 12], [2, 6], [4, 8], [5, 4], [7, 8], [9, 6], [9, 10], [11, 12]], S[2]);
        c.poly([[17, 16], [21, 15], [24, 12], [25, 6], [23, 8], [22, 4], [20, 8], [18, 6], [18, 10], [16, 12]], S[2]);
        c.poly([[9, 6], [18, 6], [18, 12], [15, 16], [14, 17], [13, 17], [12, 16], [9, 12]], S[2]);
        c.rect(11, 3, 16, 5, S[2]);
        dots(c, S[2], [11, 2], [13, 2], [14, 2], [16, 2]);
        relight(c, S, { hi: 0.7, lite: 0.3, dark: -0.3, deep: -0.8 });
        if (!used) {
          // the leaves, veined
          for (const [x0, y0, x1, y1] of [[3, 7, 4, 11], [5, 6, 6, 12], [7, 9, 8, 13], [4, 12, 8, 14]]) {
            c.line(x0, y0, x1, y1, SILVER[0]);
            c.line(27 - x0, y0, 27 - x1, y1, SILVER[0]);
          }
          dots(c, SILVER[4], [2, 6], [5, 4], [3, 8], [22, 4], [19, 7]);
          // the crown: its arches and jewels
          c.row(5, 11, 16, SILVER[0]);
          dots(c, EN[2], [12, 4], [15, 4]);
          dots(c, SILVER[4], [11, 2], [13, 2], [11, 3]);
          dots(c, SILVER[0], [12, 2], [15, 2]);
          // the shield in red enamel, a small silver device on it
          c.poly([[10, 7], [17, 7], [17, 12], [14, 16], [13, 16], [10, 12]], EN[2]);
          over(c, 10, 7, 17, 16, (x, y, p) => (p === EN[2] ? (x + y < 20 ? EN[3] : x + y > 27 ? EN[1] : null) : null));
          dots(c, EN[0], [16, 12], [15, 13], [14, 15]);
          c.rect(13, 9, 14, 13, SILVER[3]);
          c.rect(12, 10, 15, 11, SILVER[3]);
          dots(c, SILVER[4], [13, 9], [12, 10]);
          dots(c, SILVER[1], [14, 13], [15, 11]);
          dots(c, hex('#f0e0d8'), [11, 8]);
        } else {
          // the back: flat and tarnished, a name and a date scratched in
          over(c, 0, 0, 27, 19, (x, y, p) => (idx(TAR, p) > 2 ? TAR[2] : null));
          for (const [x0, x1, y] of [[10, 13, 5], [15, 17, 5], [10, 16, 7], [11, 13, 14], [15, 16, 14]]) for (let x = x0; x <= x1; x++) c.set(x, y + ((x * 7) % 3 === 0 ? -1 : 0), (x * 5) % 4 === 0 ? TAR[4] : TAR[0]);
          dots(c, TAR[0], [4, 9], [5, 12], [22, 8], [23, 11]);
          // the brass pin across it: hinge, pin and catch
          c.row(10, 4, 23, BR[3]);
          c.row(11, 4, 22, BR[0]);
          c.rect(3, 9, 5, 11, BR[2]);
          c.set(3, 9, BR[4]);
          c.rect(21, 9, 22, 11, BR[2]);
          c.set(21, 9, BR[4]);
          c.set(23, 10, STEEL[4]);
          c.set(24, 10, STEEL[4]);
        }
      },
      s(c, used) {
        const S = used ? TAR : SILVER,
          x = used ? 8 : 6,
          d = used ? -1 : 1;
        // edge-on: a thin plate, the crown's bump, the pin standing off behind
        c.rect(x, 3, x + 1, 17, S[2]);
        c.col(used ? x + 1 : x, 3, 17, S[used ? 1 : 4]);
        c.col(used ? x : x + 1, 4, 17, S[used ? 3 : 1]);
        if (!used) {
          c.rect(5, 8, 5, 12, EN[2]);
          c.set(5, 8, EN[3]);
          c.set(5, 2, SILVER[3]);
        } else c.set(9, 2, TAR[2]);
        const px = used ? 5 : 9;
        c.col(px, 5, 15, BR[3]);
        c.rect(Math.min(px, px - d), 5, Math.max(px, px - d), 6, BR[2]);
        c.rect(Math.min(px, px - d), 14, Math.max(px, px - d), 15, BR[2]);
        c.set(px, 5, BR[4]);
        c.set(px, 16, STEEL[4]);
      },
    });
  }

  /* ---------- paper poppy pin ---------- */
  {
    const R = ramp(hex('#a03a32'), 0.2),
      WET = ramp(hex('#6a2a28'), 0.3),
      STEM = [hex('#2e4028'), hex('#4a5e36'), hex('#6a8050')],
      WSTEM = [hex('#262e20'), hex('#3e5234'), hex('#56683e')],
      BLK = [hex('#15131a'), hex('#2a2830'), hex('#55535f')];
    add('poppy-pin-paper', {
      res: 4,
      w: 20,
      h: 24,
      need: 'side used sideUsed',
      sw: 16,
      u: [24, 24],
      f(c, used) {
        const G = used ? WSTEM : STEM;
        if (!used) {
          // the stem and a paper leaf
          c.line(9, 13, 10, 21, G[1]);
          c.line(10, 13, 11, 21, G[0]);
          c.poly([[11, 16], [14, 14], [16, 15], [14, 18], [11, 18]], G[1]);
          dots(c, G[2], [13, 15], [14, 15]);
          c.line(11, 17, 15, 15, G[0]);
          // two paper petals, overlapping; the notch between them
          ell(c, 6.5, 8, 4.8, 6, R[2]);
          ell(c, 12.5, 8, 4.8, 6, R[2]);
          relight(c, R, { hi: 0.75, lite: 0.3 });
          c.line(9, 2, 10, 5, R[0]);
          c.line(10, 11, 9, 14, R[0]);
          c.clear(9, 2);
          c.clear(10, 2);
          // crimps pressed into the paper
          for (const [x0, y0, x1, y1] of [[4, 4, 7, 7], [3, 9, 6, 9], [5, 13, 7, 10], [15, 4, 12, 7], [16, 10, 13, 9], [14, 13, 12, 11]]) {
            const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let i = 0; i <= n; i++) {
              const x = Math.round(x0 + ((x1 - x0) * i) / n),
                y = Math.round(y0 + ((y1 - y0) * i) / n),
                k = idx(R, c.get(x, y));
              if (k > 0) c.set(x, y, R[k - 1]);
            }
          }
          // the black button at the heart
          ell(c, 9.5, 8.5, 2, 2, BLK[1]);
          c.set(9, 8, BLK[2]);
          c.set(10, 9, BLK[0]);
          c.set(11, 9, BLK[0]);
        } else {
          // rained on: dark, limp, crumpled out of round
          c.line(13, 13, 17, 20, G[1]);
          c.line(14, 13, 18, 20, G[0]);
          c.poly([[15, 15], [19, 13], [21, 15], [18, 17]], G[1]);
          c.line(15, 16, 20, 14, G[0]);
          c.poly([[3, 6], [6, 3], [10, 5], [13, 3], [17, 5], [18, 9], [16, 12], [17, 15], [12, 16], [9, 14], [5, 16], [2, 12], [4, 9]], WET[2]);
          relight(c, WET, { hi: 0.8, lite: 0.35 });
          // hard creases, a torn edge, a stain running
          c.line(6, 3, 8, 8, WET[0]);
          c.line(13, 3, 11, 7, WET[0]);
          c.line(4, 9, 8, 10, WET[0]);
          c.line(16, 12, 12, 10, WET[0]);
          c.line(9, 14, 10, 11, WET[0]);
          c.line(7, 4, 9, 6, WET[4]);
          c.line(5, 10, 6, 13, WET[3]);
          c.line(14, 5, 16, 8, WET[3]);
          c.clear(17, 15);
          c.clear(2, 12);
          dots(c, WET[1], [12, 17], [12, 18], [6, 17]);
          ell(c, 10, 9, 2, 1.8, BLK[1]);
          c.set(9, 8, BLK[2]);
          c.set(11, 10, BLK[0]);
        }
      },
      s(c, used) {
        const G = used ? WSTEM : STEM,
          P = used ? WET : R;
        c.line(6, 13, 7, 21, G[1]);
        c.line(7, 13, 8, 21, G[0]);
        if (!used) {
          // edge-on: the petals a thin curled disc, the button standing out
          c.poly([[5, 2], [7, 3], [8, 8], [7, 13], [5, 14], [4, 8]], P[2]);
          relight(c, P, { hi: 0.7, lite: 0.2 });
          c.line(6, 4, 6, 12, P[0]);
          c.rect(8, 7, 9, 9, BLK[1]);
          c.set(8, 7, BLK[2]);
          c.set(9, 9, BLK[0]);
          c.rect(8, 15, 9, 16, G[1]);
        } else {
          c.poly([[4, 4], [7, 2], [9, 5], [7, 8], [10, 11], [8, 15], [5, 14], [6, 10], [3, 8]], P[2]);
          relight(c, P, { hi: 0.7, lite: 0.2 });
          c.line(7, 3, 6, 9, P[0]);
          c.line(6, 10, 8, 14, P[0]);
          c.rect(8, 7, 9, 9, BLK[1]);
          c.set(8, 7, BLK[2]);
          dots(c, P[1], [7, 16], [7, 17]);
        }
      },
      after(c, view, used) {
        const s = (i, n) => (i < 2 ? SILVER[4] : used ? SILVER[1] : SILVER[3]);
        if (view === 'front') wire(c, [[4, 17], [15, 21]], s);
        else if (view === 'used') wire(c, [[10, 19], [21, 21]], s);
        else wire(c, [[3, 17], [11, 20]], s);
      },
    });
  }

  /* ---------- blank name badge ---------- */
  {
    const W = [hex('#7c7a78'), hex('#a8a59c'), hex('#cfcbbd'), C.white, hex('#f4f1e6')],
      SCR = [hex('#55535e'), hex('#7a7882'), hex('#a09ea6')],
      CL = ramp(hex('#74757c'), 0.2);
    // the badge with its top left corner at x, y
    const badge = (c, x, y) => {
      c.rect(x, y, x + 19, y + 12, W[2]);
      for (const [i, j] of [[0, 0], [19, 0], [0, 12], [19, 12]]) c.clear(x + i, y + j);
      c.row(y, x + 1, x + 18, W[4]);
      c.col(x, y + 1, y + 11, W[4]);
      c.row(y + 12, x + 1, x + 18, W[0]);
      c.col(x + 19, y + 1, y + 11, W[1]);
      c.rect(x + 1, y + 1, x + 18, y + 2, W[3]);
      // the window for the name: the card in it, the name scratched out
      c.rect(x + 2, y + 4, x + 17, y + 10, W[3]);
      c.frame(x + 2, y + 4, x + 17, y + 10, W[1]);
      c.row(y + 4, x + 2, x + 17, W[0]);
      for (let i = 0; i < 12; i++) {
        c.set(x + 4 + i, y + 6 + (i % 3 === 1 ? 1 : 0), SCR[i % 4 === 0 ? 0 : 1]);
        c.set(x + 4 + i, y + 8 - (i % 4 === 2 ? 1 : 0), SCR[i % 3 === 0 ? 0 : 1]);
      }
      c.line(x + 4, y + 9, x + 9, y + 5, SCR[0]);
      c.line(x + 10, y + 9, x + 15, y + 5, SCR[0]);
      dots(c, SCR[2], [x + 3, y + 7], [x + 16, y + 7], [x + 8, y + 9], [x + 14, y + 9]);
      // a crack across a corner
      dots(c, W[1], [x + 16, y + 1], [x + 17, y + 2], [x + 18, y + 3]);
    };
    add('name-badge-blank', {
      res: 4,
      w: 24,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      u: [36, 28],
      su: [16, 28],
      f(c, used) {
        if (!used) {
          // the head of the safety pin showing over the top
          c.rect(15, 2, 17, 3, SILVER[2]);
          c.set(15, 2, SILVER[4]);
          badge(c, 2, 4);
        } else {
          // a scrap of grey cloth, torn, its threads loose
          c.poly([[4, 4], [12, 2], [20, 4], [30, 3], [33, 9], [31, 16], [33, 22], [25, 25], [16, 23], [8, 25], [2, 20], [4, 12]], CL[2]);
          relight(c, CL, { hi: 0.85, lite: 0.4 });
          weave(c, 0, 0, 35, 27, CL, (x, y) => (x + y) % 3 === 0, 1);
          dots(c, CL[2], [1, 21], [9, 26], [17, 24], [26, 26], [34, 23], [34, 8], [12, 1], [3, 3]);
          c.line(6, 9, 5, 18, CL[1]);
          c.line(29, 6, 30, 14, CL[1]);
          part(c, CL[0], (t) => badge(t, 8, 8));
          // the pin's bar through the cloth above it
          c.row(6, 12, 22, SILVER[3]);
          dots(c, SILVER[4], [12, 6], [13, 6]);
          dots(c, CL[0], [11, 6], [23, 6]);
          c.rect(22, 5, 24, 7, SILVER[2]);
          c.set(22, 5, SILVER[4]);
        }
      },
      s(c, used) {
        if (!used) {
          // edge-on: a sliver of plastic, the pin sprung behind it
          c.rect(6, 4, 7, 16, W[2]);
          c.col(6, 4, 16, W[4]);
          c.col(7, 5, 16, W[1]);
          c.rect(8, 5, 9, 6, SILVER[2]);
          c.col(10, 5, 15, SILVER[3]);
          c.rect(8, 14, 10, 15, SILVER[1]);
          c.set(10, 5, SILVER[4]);
        } else {
          // the cloth hanging, the badge standing off it
          c.poly([[8, 2], [10, 3], [10, 12], [11, 20], [9, 25], [7, 22], [8, 12]], CL[2]);
          relight(c, CL, { hi: 0.8, lite: 0.3 });
          weave(c, 0, 0, 15, 27, CL, (x, y) => (x + y) % 3 === 0, 1);
          c.rect(5, 8, 6, 20, W[2]);
          c.col(5, 8, 20, W[4]);
          c.col(6, 9, 20, W[1]);
          c.row(7, 7, 11, SILVER[3]);
          c.rect(11, 6, 12, 8, SILVER[2]);
          c.set(11, 6, SILVER[4]);
        }
      },
    });
  }

  /* ---------- buttonhole carnation ---------- */
  {
    const PET = [hex('#8a8676'), hex('#b0ab98'), hex('#cfcab8'), hex('#e6e2d2'), hex('#f6f3e8')],
      BRN = [hex('#4a3422'), hex('#6a4c30'), hex('#8a6a44'), hex('#a88a5c'), hex('#c2a676')],
      ST = [hex('#2e4028'), hex('#4a5e36'), hex('#6a8050')],
      DRY = [hex('#3a3c24'), hex('#5a5e34'), hex('#787a48')],
      FERN = [hex('#3c5230'), hex('#5f7a48'), hex('#7e9a60')];
    // the frilled bloom round cx, cy: layers of pinked petals
    const bloom = (c, cx, cy, rx, ry, P) => {
      const t = canvas(c.w, c.h);
      ell(t, cx, cy, rx, ry, P[2]);
      // the pinked edge
      for (let a = 0; a < 24; a++) {
        const x = Math.round(cx + (rx + 0.6) * Math.cos((a * Math.PI) / 12)),
          y = Math.round(cy + (ry + 0.6) * Math.sin((a * Math.PI) / 12));
        if (a % 2) t.set(x, y, P[2]);
        else t.clear(x, y);
      }
      relight(t, P, { hi: 0.7, lite: 0.25, dark: -0.4, deep: -0.85 });
      // the folds between the petals, a deep heart
      for (let a = 0; a < 9; a++) {
        const an = (a * Math.PI * 2) / 9 + 0.4;
        for (const r of [0.45, 0.75]) {
          const x = Math.round(cx + rx * r * Math.cos(an + r)),
            y = Math.round(cy + ry * r * Math.sin(an + r)),
            k = idx(P, t.get(x, y));
          if (k > 0) t.set(x, y, P[Math.max(0, k - 2)]);
          const k2 = idx(P, t.get(x - 1, y - 1));
          if (k2 >= 0 && r > 0.5) t.set(x - 1, y - 1, P[Math.min(4, k2 + 1)]);
        }
      }
      t.set(Math.round(cx), Math.round(cy), P[0]);
      t.set(Math.round(cx) + 1, Math.round(cy), P[1]);
      c.stamp(t, 0, 0);
    };
    const frond = (c, x0, y0, x1, y1, F) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n),
          y = Math.round(y0 + ((y1 - y0) * i) / n);
        c.set(x, y, F[1]);
        if (i % 2 === 0 && i < n) {
          c.set(x - 1, y, F[2]);
          c.set(x + 1, y + (x1 > x0 ? -1 : 1), F[0]);
        }
      }
    };
    add('buttonhole-carnation', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [28, 28],
      su: [20, 28],
      f(c, used) {
        if (!used) {
          // the sprig of fern behind
          frond(c, 9, 20, 3, 11, FERN);
          frond(c, 10, 20, 16, 12, FERN);
          frond(c, 10, 19, 15, 17, FERN);
          // the stem, bound with wire
          c.rect(9, 14, 10, 25, ST[1]);
          c.col(9, 14, 25, ST[2]);
          for (let y = 18; y <= 24; y += 2) c.set(y % 4 ? 9 : 10, y, SILVER[3]);
          c.set(10, 25, ST[0]);
          // the calyx and the bloom
          c.poly([[7, 12], [12, 12], [11, 16], [8, 16]], ST[1]);
          c.col(8, 13, 15, ST[2]);
          c.col(11, 13, 15, ST[0]);
          bloom(c, 9.5, 7.5, 6.6, 5.2, PET);
          // the first brown at the petals' tips
          dots(c, BRN[3], [15, 10], [13, 12], [4, 11]);
        } else {
          // browned and drooping: the stem bowed over, the head hanging
          frond(c, 7, 20, 3, 13, DRY);
          frond(c, 8, 21, 13, 17, DRY);
          tube(c, [[8, 25], [7, 16], [8, 9], [12, 5], [17, 6], [19, 10]], 0.7, 0.7, DRY[1]);
          over(c, 5, 3, 21, 26, (x, y, p) => (p === DRY[1] && (!c.get(x - 1, y) || !c.get(x, y - 1)) ? DRY[2] : null));
          for (let y = 16; y <= 24; y += 2) c.set(y % 4 ? 7 : 8, y, SILVER[1]);
          c.poly([[17, 9], [22, 9], [21, 13], [18, 13]], DRY[1]);
          c.col(18, 10, 12, DRY[2]);
          bloom(c, 19.5, 17.5, 5.6, 5.4, BRN);
          // petals shed beneath it
          dots(c, BRN[2], [14, 24], [15, 25], [23, 25]);
          dots(c, BRN[3], [14, 25], [24, 25], [22, 24]);
          dots(c, BRN[1], [15, 24], [23, 24]);
        }
      },
      s(c, used) {
        if (!used) {
          frond(c, 8, 21, 12, 13, FERN);
          c.rect(7, 14, 8, 25, ST[1]);
          c.col(7, 14, 25, ST[2]);
          for (let y = 17; y <= 24; y += 2) c.set(y % 4 === 1 ? 7 : 8, y, SILVER[3]);
          dots(c, SILVER[3], [9, 20], [10, 21], [9, 24], [10, 25]);
          // the calyx long from the side, the bloom a frilled cup on top of it
          c.poly([[6, 9], [9, 9], [9, 15], [6, 15]], ST[1]);
          c.col(6, 9, 15, ST[2]);
          c.col(9, 10, 15, ST[0]);
          dots(c, ST[0], [7, 11], [8, 13]);
          bloom(c, 7.5, 6, 5.2, 3.8, PET);
          dots(c, BRN[3], [12, 7], [3, 8]);
        } else {
          frond(c, 6, 21, 10, 15, DRY);
          tube(c, [[6, 25], [6, 15], [7, 8], [10, 5], [14, 7]], 0.7, 0.7, DRY[1]);
          over(c, 4, 3, 16, 26, (x, y, p) => (p === DRY[1] && (!c.get(x - 1, y) || !c.get(x, y - 1)) ? DRY[2] : null));
          for (let y = 16; y <= 24; y += 2) c.set(y % 4 ? 5 : 6, y, SILVER[1]);
          c.poly([[13, 8], [16, 8], [16, 13], [13, 13]], DRY[1]);
          c.col(13, 9, 12, DRY[2]);
          bloom(c, 14.5, 16, 3.8, 4.6, BRN);
          dots(c, BRN[2], [11, 25], [16, 25]);
          dots(c, BRN[3], [12, 25]);
        }
      },
      after(c, view, used) {
        const s = (i) => (i < 2 ? SILVER[4] : used ? SILVER[1] : SILVER[3]);
        if (view === 'front') wire(c, [[5, 19], [15, 23]], s);
        else if (view === 'used') wire(c, [[3, 18], [13, 22]], s);
        else if (view === 'side') wire(c, [[4, 18], [12, 22]], s);
        else wire(c, [[2, 18], [10, 22]], s);
      },
    });
  }

  /* ---------- tall mantilla comb ---------- */
  {
    const T = [hex('#3e2414'), hex('#5e3a20'), hex('#8a5a2e'), hex('#b07a3a'), hex('#d6a45a')],
      LACE = [hex('#1c1a22'), hex('#2c2a34'), hex('#3e3a48'), hex('#5a5664')];
    // the comb standing with its left edge at x0, its crest's top at y0
    const comb = (c, x0, y0) => {
      const cx = x0 + 8.5;
      // the tall carved crest, scalloped along the top
      ell(c, cx, y0 + 7, 8.9, 7.4, T[2]);
      c.rect(x0, y0 + 7, x0 + 17, y0 + 14, T[2]);
      for (const x of [x0 + 3, x0 + 8, x0 + 9, x0 + 14]) c.clear(x, y0 + (x === x0 + 3 || x === x0 + 14 ? 1 : 0));
      // the teeth
      for (let i = 0; i < 5; i++) c.rect(x0 + i * 4, y0 + 15, x0 + i * 4 + 1, y0 + 22, T[2]);
      for (let i = 0; i < 5; i++) c.clear(x0 + i * 4 + (i < 2 ? 0 : 1), y0 + 22);
      relight(c, T, { hi: 0.8, lite: 0.4, dark: -0.3, deep: -0.8 });
      // the mottle of the shell
      for (const [x, y] of [[3, 5], [4, 5], [4, 6], [11, 3], [12, 3], [12, 4], [13, 8], [14, 8], [14, 9], [6, 12], [7, 12], [2, 12], [10, 13], [15, 12], [0, 17], [5, 19], [8, 16], [13, 18], [16, 20], [16, 16]]) {
        const k = idx(T, c.get(x0 + x, y0 + y));
        if (k > 0) c.set(x0 + x, y0 + y, T[k - 1]);
      }
      // the pierced work: a fan of slots and a row of holes, dark
      for (let a = 0; a < 5; a++) {
        const an = Math.PI * (1.17 + a * 0.165);
        for (const r of [3.4, 4.6, 5.8]) c.set(Math.round(cx + r * 1.15 * Math.cos(an)), Math.round(y0 + 10 + r * Math.sin(an)), HOLLOW);
      }
      for (let x = x0 + 2; x <= x0 + 15; x += 2) c.set(x + (x > cx ? 1 : 0), y0 + 11, HOLLOW);
      c.row(y0 + 13, x0 + 1, x0 + 16, T[1]);
      c.row(y0 + 12, x0 + 1, x0 + 16, T[4]);
      dots(c, T[4], [x0 + 3, y0 + 3], [x0 + 4, y0 + 2], [x0 + 5, y0 + 2]);
    };
    // lace: a net of two dark tones with holes that let what is behind show
    const laceOn = (c, shape) => {
      const t = canvas(c.w, c.h);
      shape(t);
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          if (!t.get(x, y)) continue;
          const edge = !t.get(x - 1, y) || !t.get(x + 1, y) || !t.get(x, y + 1) || !t.get(x, y - 1),
            m = (x + y * 2) % 4,
            flower = (x % 6 === 2 && y % 6 === 3) || (x % 6 === 5 && y % 6 === 0);
          if (edge) c.set(x, y, LACE[2]);
          else if (flower) c.set(x, y, LACE[3]);
          else if (m === 0 && c.get(x, y)) continue;
          else c.set(x, y, m === 0 ? LACE[0] : m === 2 ? LACE[2] : LACE[1]);
        }
    };
    add('hair-comb-mantilla', {
      res: 3,
      w: 22,
      h: 27,
      need: 'side used sideUsed',
      sw: 9,
      u: [33, 30],
      su: [18, 27],
      f(c, used) {
        if (!used) comb(c, 2, 2);
        else {
          comb(c, 8, 5);
          // the black lace thrown over the crest and falling at both sides
          laceOn(c, (t) => {
            t.poly([[12, 2], [21, 2], [26, 8], [7, 8]], LACE[1]);
            t.poly([[7, 8], [12, 8], [10, 14], [10, 27], [2, 27], [2, 19], [4, 12]], LACE[1]);
            t.poly([[21, 8], [26, 8], [29, 12], [31, 19], [31, 27], [23, 27], [23, 14]], LACE[1]);
            for (let x = 2; x <= 31; x += 2) t.clear(x, 27);
          });
        }
      },
      s(c, used) {
        // edge-on: a thin bowed blade
        const bow = (y) => (y < 8 ? 4 : y < 18 ? 3 : 4);
        for (let y = 2; y <= 24; y++) {
          c.set(bow(y), y, y > 16 ? T[2] : T[3]);
          c.set(bow(y) + 1, y, T[1]);
        }
        dots(c, T[4], [4, 3], [4, 5], [3, 10]);
        if (used) {
          laceOn(c, (t) => {
            t.poly([[4, 1], [8, 3], [11, 9], [14, 18], [15, 24], [9, 24], [8, 14], [6, 9], [3, 8], [2, 3]], LACE[1]);
            for (let x = 9; x <= 15; x += 2) t.clear(x, 24);
          });
        }
      },
    });
  }

  /* ---------- clip-on braces ---------- */
  {
    const M = [hex('#3e1c22'), hex('#52242c'), hex('#6a3038'), hex('#844650')],
      G = [hex('#5e5e62'), hex('#8a8a8e'), hex('#a8a8a8')],
      L = ramp(hex('#7a5436'), 0.25),
      FRAY = hex('#b8b4a6');
    // a striped elastic strap from one point to another, three pixels wide
    const strap = (c, x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n),
          y = Math.round(y0 + ((y1 - y0) * i) / n);
        c.set(x - 1, y, M[3]);
        c.set(x, y, i % 4 === 3 ? G[0] : G[1]);
        c.set(x + 1, y, M[1]);
      }
    };
    const clip = (c, x, y, up) => {
      c.rect(x - 1, y, x + 1, y + 3, SILVER[2]);
      c.col(x - 1, y, y + 3, SILVER[4]);
      c.col(x + 1, y, y + 3, SILVER[1]);
      c.set(x, y + (up ? 1 : 2), SILVER[0]);
      c.row(up ? y : y + 3, x - 1, x + 1, SILVER[3]);
      dots(c, SILVER[0], [x - 1, up ? y : y + 3], [x + 1, up ? y : y + 3]);
    };
    const slide = (c, x, y) => {
      c.rect(x - 2, y, x + 2, y + 1, SILVER[2]);
      c.row(y, x - 2, x + 2, SILVER[4]);
      c.set(x + 2, y + 1, SILVER[0]);
    };
    add('braces-clip-on', {
      res: 3,
      w: 24,
      h: 36,
      need: 'side used sideUsed',
      sw: 12,
      su: [15, 36],
      f(c, used) {
        // the two straps crossing, a leather patch where they meet
        strap(c, 4, 6, 10, 16);
        strap(c, 19, 6, 13, 16);
        strap(c, 10, 21, 4, 29);
        if (!used) strap(c, 13, 21, 19, 29);
        else {
          // one strap snapped: its frayed stump, the rest fallen with its clip
          strap(c, 13, 21, 15, 24);
          dots(c, FRAY, [15, 25], [16, 25], [14, 25], [16, 26]);
          strap(c, 13, 32, 17, 32);
          c.row(31, 13, 17, M[3]);
          c.row(33, 13, 17, M[1]);
          dots(c, FRAY, [12, 31], [12, 33], [11, 32]);
          c.rect(18, 31, 21, 33, SILVER[2]);
          c.row(31, 18, 21, SILVER[4]);
          c.row(33, 18, 21, SILVER[1]);
          c.set(20, 32, SILVER[0]);
        }
        c.poly([[11.5, 14], [15, 18], [11.5, 23], [8, 18]], L[2]);
        relight(c, L, { hi: 0.6, lite: 0.2 });
        dots(c, L[4], [11, 16], [12, 16], [10, 18], [13, 18], [11, 21], [12, 21]);
        dots(c, L[0], [11, 18], [12, 19]);
        slide(c, 7, 10);
        slide(c, 16, 10);
        clip(c, 4, 2, true);
        clip(c, 19, 2, true);
        clip(c, 4, 30, false);
        if (!used) clip(c, 19, 30, false);
      },
      s(c, used) {
        // turned: one thin strap over the other
        for (let y = 6; y <= 29; y++) {
          if (used && y > 23) break;
          c.set(5, y, M[3]);
          c.set(6, y, y % 4 === 3 ? G[0] : G[1]);
          c.set(7, y, M[1]);
        }
        c.rect(5, 15, 8, 22, L[2]);
        c.col(5, 15, 22, L[3]);
        c.col(8, 16, 22, L[0]);
        dots(c, L[4], [6, 16], [6, 21]);
        c.rect(4, 10, 8, 11, SILVER[2]);
        c.row(10, 4, 8, SILVER[4]);
        clip(c, 6, 2, true);
        if (!used) clip(c, 6, 30, false);
        else {
          // the near strap snapped and sprung out
          dots(c, FRAY, [5, 24], [7, 24], [6, 25]);
          for (let i = 0; i <= 5; i++) {
            c.set(8 + i, 22 + i, M[3]);
            c.set(8 + i, 23 + i, i % 3 === 2 ? G[0] : G[1]);
            c.set(8 + i, 24 + i, M[1]);
          }
          dots(c, FRAY, [14, 29], [14, 30]);
          // the far one still hanging
          c.rect(5, 26, 6, 29, M[1]);
          clip(c, 5, 30, false);
        }
      },
    });
  }

  /* ---------- black mourning armband ---------- */
  {
    const J = [hex('#121118'), hex('#1e1c24'), hex('#2e2c38'), hex('#44424e'), hex('#5e5c68')],
      CL = ramp(hex('#74757c'), 0.2);
    // crepe: a crinkled, lustreless weave
    const crepe = (c, x0, y0, x1, y1) => weave(c, x0, y0, x1, y1, J, (x, y) => (x + y * 2) % 3 === 0, 1);
    const pin = (c, x, y, len) => {
      c.row(y, x, x + len, SILVER[3]);
      c.row(y + 2, x + 1, x + len - 1, SILVER[1]);
      c.rect(x + len, y, x + len + 1, y + 2, SILVER[2]);
      c.set(x + len, y, SILVER[4]);
      c.set(x, y + 1, SILVER[2]);
      c.set(x, y, SILVER[4]);
    };
    add('armband-black-mourning', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      sw: 20,
      sh: 16,
      u: [48, 24],
      su: [24, 24],
      f(c, used) {
        if (!used) {
          // the band standing in a loop: its near wall, the far wall inside, the ground's shadow
          for (let k = 0; k <= 5; k++) ell(c, 13.5, 7 + k, 11.6, 4.6, J[2]);
          relight(c, J, { lx: 0.8, ly: 0.3, hi: 0.7, lite: 0.3, dark: -0.3, deep: -0.75 });
          ell(c, 13.5, 7, 10, 3.4, J[1]);
          over(c, 3, 3, 24, 11, (x, y, p) => (p === J[1] ? (y > 7 ? HOLLOW : x < 9 ? J[3] : x > 18 ? J[0] : null) : null));
          // the rim catching the light
          for (let x = 3; x <= 24; x++) {
            const y = Math.round(7 + 3.9 * Math.sqrt(Math.max(0, 1 - ((x - 13.5) / 10.6) ** 2)));
            c.set(x, y, x < 12 ? J[4] : J[3]);
          }
          crepe(c, 2, 8, 25, 17);
          pin(c, 10, 13, 6);
        } else {
          // a grey coat sleeve, empty, its cuff to the right; the band pinned round it
          c.rect(3, 5, 43, 19, CL[2]);
          ell(c, 3, 12, 2, 7.4, CL[2]);
          ell(c, 43, 12, 2.6, 7.4, CL[2]);
          relight(c, CL, { lx: 0.1, ly: 0.95, hi: 0.75, lite: 0.35, dark: -0.35, deep: -0.8 });
          weave(c, 0, 0, 47, 23, CL, (x, y) => (x + y) % 4 === 0 && y % 2 === 0, 1);
          // the cuff: its turned edge, the dark inside, two buttons
          ell(c, 43.5, 12, 1.6, 5.6, HOLLOW);
          c.col(38, 5, 19, CL[0]);
          c.col(39, 5, 19, CL[3]);
          dots(c, hex('#33323a'), [35, 16], [35, 13]);
          dots(c, CL[4], [34, 16], [34, 13]);
          // folds where the arm should be
          c.line(7, 7, 11, 11, CL[1]);
          c.line(27, 6, 30, 10, CL[1]);
          c.line(6, 15, 9, 17, CL[1]);
          part(c, CL[0], (t) => {
            t.rect(16, 4, 24, 20, J[2]);
            relight(t, J, { lx: 0.1, ly: 0.95, hi: 0.75, lite: 0.35, dark: -0.3, deep: -0.8 });
            crepe(t, 16, 4, 24, 20);
            t.col(16, 5, 19, J[3]);
          });
          turned(c, 10, 4, 90, 0, 0, 22, 8, (t) => pin(t, 0, 0, 6));
        }
      },
      s(c, used) {
        if (!used) {
          // edge-on: the band flattened, one fold over the other, the pin at its end
          c.rect(2, 6, 15, 12, J[2]);
          for (const [x, y] of [[2, 6], [2, 12], [15, 6], [15, 12]]) c.clear(x, y);
          relight(c, J, { lx: 0.2, ly: 0.9, hi: 0.6, lite: 0.2 });
          crepe(c, 2, 6, 15, 12);
          c.row(9, 3, 14, J[0]);
          c.row(10, 3, 13, J[3]);
          turned(c, 10, 4, 90, 0, 0, 16, 5, (t) => pin(t, 0, 0, 5));
        } else {
          // the sleeve seen down its length: the round cuff, the band a black ring behind it
          ell(c, 11.5, 12, 9.4, 9.4, J[2]);
          relight(c, J, { hi: 0.75, lite: 0.35 });
          crepe(c, 0, 0, 23, 23);
          ell(c, 11.5, 12, 7.6, 7.6, CL[2]);
          relight(c, CL, { hi: 0.8, lite: 0.4 });
          ell(c, 11.5, 12, 5.4, 5.4, HOLLOW);
          over(c, 5, 6, 18, 18, (x, y, p) => (p === HOLLOW && y < 9 ? CL[0] : null));
          dots(c, CL[4], [6, 7], [7, 6]);
          pin(c, 15, 17, 4);
        }
      },
    });
  }

  /* ---------- powdered wig ---------- */
  {
    const W = [hex('#7c7972'), hex('#a09c92'), hex('#c4c0b4'), hex('#dedacd'), hex('#f0ede2')],
      RIB = [hex('#15131a'), hex('#24222c'), hex('#44424e')],
      DUST = [hex('#c8c4b8'), hex('#e4e0d4'), hex('#a8a498')];
    // a rolled curl lying sideways: a sausage with its spiral end at one side
    const roll = (c, x0, y0, x1, endLeft) => {
      c.rect(x0, y0, x1, y0 + 3, W[2]);
      c.clear(x0, y0);
      c.clear(x1, y0);
      c.clear(x0, y0 + 3);
      c.clear(x1, y0 + 3);
      c.row(y0, x0 + 1, x1 - 1, W[4]);
      c.row(y0 + 1, x0, x1, W[3]);
      c.row(y0 + 3, x0 + 1, x1 - 1, W[0]);
      const e = endLeft ? x0 + 1 : x1 - 1;
      c.set(e, y0 + 1, W[1]);
      c.set(e, y0 + 2, W[0]);
      c.set(e + (endLeft ? 1 : -1), y0 + 2, W[1]);
    };
    // a curl seen end-on: a ring with a dark eye
    const curl = (c, cx, cy) => {
      ell(c, cx, cy, 2.4, 2.2, W[2]);
      over(c, cx - 3, cy - 3, cx + 3, cy + 3, (x, y, p) => (p === W[2] ? (x + y < cx + cy - 1 ? W[4] : x + y > cx + cy + 1 ? W[1] : W[3]) : null));
      c.set(Math.round(cx), Math.round(cy), W[0]);
      c.set(Math.round(cx) + 1, Math.round(cy) + 1, W[0]);
    };
    // a fat side curl seen end-on: a coil with a dark edge beneath it and a dark eye
    const bigCurl = (c, cx, cy, right) => {
      ell(c, cx, cy + 0.6, 3.4, 3, W[0]);
      ell(c, cx, cy, 3.2, 2.5, W[3]);
      over(c, cx - 4, cy - 3, cx + 4, cy + 3, (x, y, p) => (p === W[3] ? (x - cx + (y - cy) * 1.3 < -2.4 ? W[4] : x - cx + (y - cy) * 1.3 > 2.2 ? W[1] : null) : null));
      c.set(cx, cy, W[0]);
      c.set(cx + (right ? -1 : 1), cy, W[1]);
      c.set(cx + (right ? -1 : 1), cy - 1, W[1]);
      c.set(cx, cy + 1, W[2]);
    };
    const front = (c, ox, oy) => {
      // the crown, combed back from a parting
      ell(c, ox + 13, oy + 8, 10.4, 8.4, W[2]);
      c.rect(ox + 3, oy + 8, ox + 23, oy + 14, W[2]);
      relight(c, W, { hi: 0.7, lite: 0.3, dark: -0.35, deep: -0.8 });
      for (const [x0, y0, x1, y1] of [[13, 1, 13, 7], [9, 3, 6, 9], [17, 3, 20, 9], [11, 2, 9, 8], [15, 2, 17, 8]]) {
        const n = y1 - y0;
        for (let i = 0; i <= n; i++) {
          const x = ox + Math.round(x0 + ((x1 - x0) * i) / n),
            k = idx(W, c.get(x, oy + y0 + i));
          if (k > 0) c.set(x, oy + y0 + i, W[k - 1]);
        }
      }
      // the hollow where the face goes, arched, the net of the cap showing inside
      ell(c, ox + 13, oy + 13, 4.6, 4.6, HOLLOW);
      c.rect(ox + 9, oy + 13, ox + 17, oy + 23, HOLLOW);
      c.clear(ox + 9, oy + 23);
      c.clear(ox + 17, oy + 23);
      dots(c, RIB[2], [ox + 11, oy + 11], [ox + 13, oy + 10], [ox + 15, oy + 11], [ox + 12, oy + 13], [ox + 14, oy + 13]);
      c.col(ox + 8, oy + 13, oy + 22, W[1]);
      c.col(ox + 18, oy + 13, oy + 22, W[0]);
      // three rolled curls down each side, seen end-on
      for (let i = 0; i < 3; i++) {
        bigCurl(c, ox + 4, oy + 12 + i * 5 - (i === 2 ? 1 : 0), false);
        bigCurl(c, ox + 22, oy + 12 + i * 5 - (i === 2 ? 1 : 0), true);
      }
    };
    const side = (c, ox, oy) => {
      // the queue hanging behind
      c.rect(ox + 23, oy + 13, ox + 26, oy + 23, W[2]);
      c.col(ox + 23, oy + 13, oy + 23, W[4]);
      c.col(ox + 26, oy + 13, oy + 22, W[0]);
      dots(c, W[1], [ox + 25, oy + 16], [ox + 24, oy + 17], [ox + 25, oy + 19], [ox + 24, oy + 20], [ox + 25, oy + 22]);
      c.clear(ox + 23, oy + 23);
      c.set(ox + 25, oy + 24, W[1]);
      // the crown in profile
      ell(c, ox + 13, oy + 8, 11.4, 8.4, W[2]);
      c.rect(ox + 3, oy + 8, ox + 23, oy + 11, W[2]);
      relight(c, W, { hi: 0.7, lite: 0.3, dark: -0.35, deep: -0.8, x1: ox + 22 });
      for (const [x0, y0, x1, y1] of [[6, 4, 14, 2], [5, 7, 18, 4], [8, 9, 22, 7]]) {
        const n = x1 - x0;
        for (let i = 0; i <= n; i++) {
          const y = oy + Math.round(y0 + ((y1 - y0) * i) / n),
            k = idx(W, c.get(ox + x0 + i, y));
          if (k > 0) c.set(ox + x0 + i, y, W[k - 1]);
        }
      }
      // the edge round the face, dark inside
      c.rect(ox + 2, oy + 10, ox + 4, oy + 21, HOLLOW);
      c.col(ox + 5, oy + 10, oy + 21, W[1]);
      // the side curls, three long rolls one above the other
      for (let i = 0; i < 3; i++) roll(c, ox + 6 + (i === 2 ? 1 : 0), oy + 11 + i * 4 + (i ? 1 : 0), ox + 19 - (i === 2 ? 1 : 0), true);
      c.row(oy + 15, ox + 7, ox + 18, W[0]);
      c.row(oy + 20, ox + 8, ox + 17, W[0]);
      // the black ribbon: a bow with two tails
      c.poly([[ox + 25, oy + 12], [ox + 22, oy + 9], [ox + 21, oy + 12], [ox + 22, oy + 15]], RIB[1]);
      c.poly([[ox + 26, oy + 12], [ox + 29, oy + 9], [ox + 30, oy + 12], [ox + 29, oy + 15]], RIB[1]);
      c.rect(ox + 25, oy + 11, ox + 26, oy + 13, RIB[0]);
      c.line(ox + 22, oy + 9, ox + 24, oy + 11, RIB[2]);
      c.line(ox + 29, oy + 9, ox + 27, oy + 11, RIB[2]);
      dots(c, RIB[0], [ox + 22, oy + 12], [ox + 29, oy + 12], [ox + 23, oy + 13], [ox + 28, oy + 13]);
      c.line(ox + 27, oy + 14, ox + 29, oy + 19, RIB[1]);
      c.line(ox + 28, oy + 14, ox + 30, oy + 18, RIB[2]);
    };
    add('wig-powdered-curled', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 33,
      u: [42, 33],
      su: [42, 33],
      f(c, used) {
        front(c, used ? 8 : 2, used ? 6 : 0);
      },
      s(c, used) {
        side(c, used ? 6 : 1, used ? 6 : 0);
      },
      after(c, view, used) {
        if (!used) return;
        // powder shaken out: small soft puffs and motes, lightest at their hearts
        const puff = (x, y, big) => {
          if (c.get(x, y) && c.get(x, y) !== K) return;
          c.set(x, y, DUST[1]);
          c.set(x + 1, y, DUST[0]);
          c.set(x, y + 1, DUST[0]);
          if (big) {
            c.set(x - 1, y, DUST[0]);
            c.set(x, y - 1, DUST[1]);
            c.set(x + 1, y + 1, DUST[2]);
            c.set(x - 1, y + 1, DUST[2]);
            c.set(x + 1, y - 1, DUST[0]);
          }
        };
        const P = view === 'used' ? [[4, 9, 1], [2, 16, 0], [5, 23, 1], [3, 29, 0], [38, 8, 1], [40, 15, 0], [38, 21, 1], [39, 29, 0], [12, 2, 0], [22, 2, 1], [31, 3, 0], [10, 30, 0], [32, 30, 1], [21, 31, 0], [36, 2, 0], [7, 3, 0]] : [[3, 8, 1], [2, 17, 0], [4, 25, 1], [38, 5, 1], [40, 13, 0], [38, 23, 1], [39, 29, 0], [11, 2, 0], [21, 2, 1], [30, 3, 0], [9, 30, 0], [31, 30, 1], [20, 31, 0], [36, 30, 0]];
        for (const [x, y, b] of P) puff(x, y, b);
      },
    });
  }

  /* ---------- Albert watch chain and fob ---------- */
  {
    const WAX = [hex('#4e1a18'), hex('#782622'), hex('#96302a'), hex('#b8443a'), hex('#d87060')],
      SEAL = [hex('#4a1c1a'), hex('#7a2e2a'), hex('#a04a40')];
    // heavy curb links along a path, two pixels thick, laid on after the outline with a dark edge
    const chain = (c, pts) => {
      const link = (i) => (i % 3 === 2 ? GOLD[0] : i % 3 === 0 ? GOLD[4] : GOLD[2]);
      wire(c, pts, link);
      wire(c, pts.map(([x, y]) => [x, y + 1]), (i) => (i % 3 === 2 ? GOLD[0] : GOLD[1]));
    };
    // the T-bar that goes through the buttonhole
    const tbar = (c, x, y0, y1) => {
      c.rect(x, y0, x + 1, y1, GOLD[2]);
      c.col(x, y0, y1, GOLD[4]);
      c.set(x + 1, y1, GOLD[0]);
      c.set(x, y0, GOLD[3]);
      c.set(x + 2, (y0 + y1) >> 1, GOLD[2]);
    };
    // the seal fob: a gold mount, the stone seal at its foot (down: standing on its face)
    const fob = (c, x, y, down) => {
      if (!down) {
        c.rect(x, y, x + 1, y + 1, GOLD[2]);
        c.rect(x - 1, y + 2, x + 2, y + 4, GOLD[2]);
        c.col(x - 1, y + 2, y + 4, GOLD[4]);
        c.col(x + 2, y + 2, y + 4, GOLD[0]);
        c.set(x, y, GOLD[4]);
        c.rect(x - 2, y + 5, x + 3, y + 6, SEAL[1]);
        c.row(y + 5, x - 2, x + 2, SEAL[2]);
        c.set(x + 3, y + 6, SEAL[0]);
      } else {
        c.rect(x, y, x + 1, y + 1, GOLD[2]);
        c.set(x, y, GOLD[4]);
        c.rect(x - 1, y + 2, x + 2, y + 5, GOLD[2]);
        c.col(x - 1, y + 2, y + 5, GOLD[4]);
        c.col(x + 2, y + 2, y + 5, GOLD[0]);
        c.row(y + 3, x - 1, x + 2, GOLD[1]);
        c.rect(x - 2, y + 6, x + 3, y + 7, SEAL[1]);
        c.row(y + 6, x - 2, x + 2, SEAL[2]);
      }
    };
    const wax = (c, cx, cy) => {
      ell(c, cx, cy, 6.4, 2.8, WAX[2]);
      dots(c, WAX[2], [cx - 7, cy + 1], [cx + 7, cy], [cx - 4, cy + 3], [cx + 5, cy + 3]);
      relight(c, WAX, { hi: 0.6, lite: 0.2, dark: -0.3, deep: -0.8 });
      dots(c, WAX[4], [cx - 4, cy - 1], [cx - 3, cy - 2]);
    };
    add('albert-chain-fob', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sh: 12,
      u: [30, 21],
      su: [30, 15],
      f(c, used) {
        if (!used) {
          tbar(c, 2, 3, 10);
          fob(c, 21, 5, false);
        } else {
          tbar(c, 2, 5, 12);
          wax(c, 20, 15);
          fob(c, 20, 6, true);
          c.row(14, 18, 23, WAX[0]);
          c.row(13, 18, 23, WAX[4]);
        }
      },
      s(c, used) {
        if (!used) {
          tbar(c, 2, 3, 9);
          // the fob lying on its side
          c.rect(18, 5, 19, 6, GOLD[2]);
          c.rect(20, 4, 22, 8, GOLD[2]);
          c.row(4, 20, 22, GOLD[4]);
          c.row(8, 20, 22, GOLD[0]);
          c.rect(23, 3, 24, 9, SEAL[1]);
          c.col(23, 3, 8, SEAL[2]);
          c.set(24, 9, SEAL[0]);
        } else {
          tbar(c, 2, 5, 12);
          wax(c, 20, 10);
          fob(c, 20, 1, true);
          c.row(9, 18, 23, WAX[0]);
          c.row(8, 18, 23, WAX[4]);
        }
      },
      after(c, view, used) {
        if (view === 'front') chain(c, [[5, 6], [7, 9], [10, 11], [13, 10], [15, 6], [17, 3], [20, 3], [21, 4]]);
        else if (view === 'used') chain(c, [[5, 8], [7, 12], [10, 15], [13, 14], [15, 9], [17, 5], [19, 4], [20, 5]]);
        else if (view === 'side') chain(c, [[5, 7], [9, 8], [13, 7], [17, 6]]);
        else chain(c, [[5, 9], [8, 11], [12, 11], [15, 7], [17, 2], [19, 0], [20, 0]]);
      },
    });
  }

  /* ---------- lead pilgrim badge ---------- */
  {
    const PB = [hex('#3e4048'), hex('#5e6068'), hex('#7e8088'), hex('#9c9ea6'), hex('#bcbec2')],
      FELT = ramp(hex('#5a4a3c'), 0.25),
      BAND = hex('#33281f');
    // a scallop shell: the fan of ribs spreading up from the hinge at cx, cy (r: its size)
    const shell = (c0, cx, cy, r) => {
      const c = canvas(c0.w, c0.h),
        G = r > 6 ? [-0.66, -0.22, 0.22, 0.66] : [-0.36, 0.36],
        H = r * 1.62;
      for (let y = Math.floor(cy - H - 1); y <= cy; y++)
        for (let x = Math.floor(cx - r * 1.1); x <= Math.ceil(cx + r * 1.1); x++) {
          const dx = x - cx,
            dy = cy - y,
            d = Math.hypot(dx / 1.05, dy / 1.62),
            a = Math.atan2(dx, dy * 0.8);
          if (Math.abs(a) > 1.12) continue;
          // the rim is scalloped: it dips where each groove meets it
          let near = 9;
          for (const g of G) near = Math.min(near, Math.abs(a - g));
          if (d <= r + (near < 0.09 ? -0.8 : 0.3)) c.set(x, y, PB[2]);
        }
      // light on the upper left of the fan, shadow low on the right
      over(c, 0, 0, c.w - 1, c.h - 1, (x, y) => {
        const t = (x - cx) / r + (y - (cy - H * 0.55)) / H;
        return t < -0.62 ? PB[4] : t < -0.2 ? PB[3] : t > 0.62 ? PB[1] : null;
      });
      // the grooves between the ribs, running up from the hinge
      for (const g of G)
        for (let k = 2; k < H; k++) {
          const x = Math.round(cx + Math.sin(g) * k * 0.92),
            y = Math.round(cy - Math.cos(g) * k);
          if (c.get(x, y) && c.get(x, y - 1)) c.set(x, y, g < 0 ? PB[1] : PB[0]);
        }
      // the two ears beside the hinge
      c.rect(Math.round(cx - r * 0.55), Math.round(cy - 1), Math.round(cx + r * 0.55), Math.round(cy), PB[2]);
      c.set(Math.round(cx - r * 0.55), Math.round(cy - 1), PB[4]);
      c.set(Math.round(cx + r * 0.55), Math.round(cy), PB[0]);
      c.row(Math.round(cy - 2), Math.round(cx - r * 0.3), Math.round(cx + r * 0.3), PB[1]);
      c0.stamp(c, 0, 0);
    };
    add('pilgrim-badge-lead', {
      res: 4,
      w: 20,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      u: [44, 28],
      su: [36, 28],
      f(c, used) {
        if (!used) {
          shell(c, 9.5, 17, 7.4);
          // pits and white bloom on the old lead
          dots(c, PB[0], [12, 11]);
          dots(c, hex('#c8cac8'), [5, 9], [14, 8], [9, 5]);
        } else {
          // a pilgrim's broad felt hat, the brim turned up in front, the badge pinned there
          ell(c, 21.5, 11, 9.6, 9.4, FELT[2]);
          c.rect(12, 11, 31, 16, FELT[2]);
          ell(c, 21.5, 19, 19.6, 6.4, FELT[2]);
          relight(c, FELT, { hi: 0.8, lite: 0.4, dark: -0.3, deep: -0.8 });
          c.rect(12, 13, 31, 14, BAND);
          for (let x = 4; x <= 39; x++) {
            const y = Math.round(19 + 5.4 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 18.6) ** 2)));
            c.set(x, y, FELT[0]);
          }
          for (let x = 8; x <= 35; x++) {
            const y = Math.round(15 + 1.6 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 14) ** 2)));
            if (idx(FELT, c.get(x, y)) >= 0) c.set(x, y, FELT[4]);
          }
          dots(c, FELT[1], [7, 20], [8, 21], [33, 21], [27, 5], [28, 6]);
          part(c, FELT[0], (t) => shell(t, 21.5, 23, 4.6));
        }
      },
      s(c, used) {
        if (!used) {
          // edge-on: a thin curved plate of lead, the pin and its catch behind
          for (let y = 5; y <= 17; y++) {
            const x = y < 8 ? 7 : y < 14 ? 6 : 7;
            c.set(x, y, PB[3]);
            c.set(x + 1, y, PB[1]);
          }
          dots(c, PB[4], [7, 5], [6, 9]);
          c.rect(9, 8, 9, 9, PB[2]);
          c.rect(9, 15, 10, 16, PB[2]);
          c.col(10, 8, 15, SILVER[3]);
          c.set(10, 8, SILVER[4]);
        } else {
          // the hat from the side: the turned-up front of the brim to the left, the badge a grey edge on it
          ell(c, 19, 11, 8.6, 9.4, FELT[2]);
          c.rect(11, 11, 27, 16, FELT[2]);
          ell(c, 19, 20, 14.6, 4.6, FELT[2]);
          c.poly([[4, 20], [5, 11], [8, 11], [10, 20]], FELT[2]);
          relight(c, FELT, { hi: 0.8, lite: 0.4, dark: -0.3, deep: -0.8 });
          c.rect(11, 13, 27, 14, BAND);
          c.line(8, 12, 10, 19, FELT[0]);
          dots(c, FELT[1], [25, 5], [26, 6], [29, 21]);
          c.rect(3, 12, 4, 19, PB[2]);
          c.col(3, 12, 19, PB[4]);
          c.col(4, 13, 19, PB[1]);
          c.clear(3, 12);
        }
      },
    });
  }

  /* ---------- powder compact ---------- */
  {
    const EN = [hex('#4a6270'), hex('#6a8494'), hex('#7f9aa6'), hex('#a0b8c0'), hex('#c8dad8')],
      MIR = [hex('#3a4a52'), C.glass, hex('#86a6b0'), C.glassLight, hex('#dce8e4')],
      PUFF = [hex('#8a6862'), hex('#b08a84'), hex('#c8a09a'), hex('#dcbab2'), hex('#ecd4cc')];
    // a gilt disc with whatever fills it, round cx, cy
    const disc = (c, cx, cy, fill) => {
      ell(c, cx, cy, 9.6, 9.6, GOLD[2]);
      relight(c, GOLD, { hi: 0.72, lite: 0.3, dark: -0.3, deep: -0.75, y0: Math.floor(cy - 10), y1: Math.ceil(cy + 10) });
      ell(c, cx, cy, 7.4, 7.4, fill);
      // the engine-turned rim: nicks all the way round
      for (let a = 0; a < 16; a++) {
        const x = Math.round(cx + 8.6 * Math.cos((a * Math.PI) / 8 + 0.2)),
          y = Math.round(cy + 8.6 * Math.sin((a * Math.PI) / 8 + 0.2)),
          k = idx(GOLD, c.get(x, y));
        if (k > 0) c.set(x, y, GOLD[k - 1]);
      }
    };
    add('powder-compact-mirror', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sh: 12,
      u: [24, 40],
      su: [24, 24],
      f(c, used) {
        if (!used) {
          // the hinge at the back, the thumb catch in front
          c.rect(9, 1, 14, 2, GOLD[1]);
          c.rect(10, 21, 13, 22, GOLD[3]);
          c.row(22, 10, 13, GOLD[0]);
          disc(c, 11.5, 11.5, EN[2]);
          // the enamel lid: a sunburst from a small flower, light across the upper left
          over(c, 4, 4, 19, 19, (x, y, p) => {
            if (p !== EN[2]) return null;
            const dx = x - 11.5,
              dy = y - 11.5,
              a = Math.atan2(dy, dx),
              d = Math.hypot(dx, dy),
              ray = Math.cos(a * 8) > 0.55 && d > 3;
            return ray ? (dx + dy < 0 ? EN[4] : EN[1]) : dx + dy < -5 ? EN[3] : dx + dy > 6 ? EN[1] : null;
          });
          for (const [i, j] of [[0, -2], [2, 0], [0, 2], [-2, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) c.set(11.5 + i - 0.5, 11.5 + j - 0.5, i && j ? hex('#c8a09a') : hex('#e0c4bc'));
          c.rect(11, 11, 12, 12, GOLD[3]);
          c.set(11, 11, GOLD[4]);
          dots(c, EN[4], [7, 6], [6, 7], [8, 5]);
          dots(c, EN[0], [17, 15], [16, 17], [15, 18]);
        } else {
          // open: the mirror in the lid, cracked across
          disc(c, 11.5, 11.5, MIR[2]);
          over(c, 4, 4, 19, 19, (x, y, p) => (p === MIR[2] ? (x + y < 17 ? MIR[3] : x + y > 29 ? MIR[1] : x + y === 21 || x + y === 22 ? MIR[4] : null) : null));
          for (const [x0, y0, x1, y1] of [[6, 14, 10, 11], [10, 11, 13, 12], [13, 12, 18, 8], [10, 11, 9, 5], [13, 12, 15, 18]]) c.line(x0, y0, x1, y1, MIR[0]);
          dots(c, MIR[4], [7, 14], [11, 10], [14, 11], [16, 9], [10, 7], [14, 16]);
          // the hinge between the halves
          c.rect(8, 20, 15, 22, GOLD[1]);
          c.row(20, 8, 15, GOLD[3]);
          dots(c, GOLD[0], [10, 21], [13, 21]);
          // the powder and its puff
          disc(c, 11.5, 28.5, hex('#d8b8a8'));
          ell(c, 11.5, 28.5, 7.4, 7.4, PUFF[0]);
          ell(c, 11.5, 28.5, 6.4, 6.4, PUFF[2]);
          over(c, 4, 21, 19, 36, (x, y, p) => (p === PUFF[2] ? (x + y - 40 < -5 ? PUFF[4] : x + y - 40 < -1 ? PUFF[3] : x + y - 40 > 5 ? PUFF[1] : (x * 3 + y * 5) % 7 === 0 ? PUFF[3] : null) : null));
          // the puff's ribbon loop
          c.rect(9, 28, 14, 29, hex('#8a5a62'));
          c.row(28, 9, 14, hex('#b07a84'));
          dots(c, PUFF[0], [8, 29], [15, 29]);
          // spilt powder on the rim
          dots(c, PUFF[4], [4, 33], [5, 34], [18, 34], [12, 37]);
        }
      },
      s(c, used) {
        if (!used) {
          // edge-on: a thin gilt disc, the seam, the hinge and the catch
          c.rect(3, 4, 20, 8, GOLD[2]);
          c.rect(2, 5, 21, 7, GOLD[2]);
          relight(c, GOLD, { lx: 0.3, ly: 0.85, hi: 0.6, lite: 0.2, dark: -0.3, deep: -0.8 });
          c.row(6, 2, 21, GOLD[0]);
          c.row(3, 5, 18, EN[2]);
          c.row(3, 5, 9, EN[4]);
          c.rect(21, 5, 22, 7, GOLD[1]);
          c.set(2, 6, GOLD[4]);
          dots(c, GOLD[4], [6, 5], [7, 5], [8, 5]);
        } else {
          // the base lying, the lid stood up on its hinge, the puff a pink cushion
          c.rect(3, 18, 20, 20, GOLD[2]);
          c.row(21, 4, 19, GOLD[2]);
          relight(c, GOLD, { lx: 0.3, ly: 0.85, hi: 0.6, lite: 0.2, dark: -0.3, deep: -0.8 });
          ell(c, 11, 17, 6, 2, PUFF[2]);
          c.row(15, 7, 12, PUFF[4]);
          c.row(17, 6, 16, PUFF[1]);
          c.rect(9, 14, 12, 14, hex('#b07a84'));
          c.rect(18, 2, 21, 19, GOLD[2]);
          c.col(18, 3, 17, MIR[3]);
          c.col(19, 3, 18, GOLD[3]);
          c.col(20, 3, 18, EN[2]);
          c.col(21, 3, 18, EN[0]);
          c.clear(18, 2);
          c.clear(21, 2);
          c.set(18, 9, MIR[0]);
          c.set(18, 4, MIR[4]);
          c.rect(19, 18, 21, 20, GOLD[1]);
        }
      },
    });
  }

  /* ---------- daisy chain crown ---------- */
  {
    const FR = { w: [hex('#a8a393'), hex('#d6d1c0'), hex('#f0ecdf')], y: [hex('#9a7e3a'), hex('#c8a84a'), hex('#e6cc6a')], g: [hex('#3c5230'), hex('#5a7a48'), hex('#7e9a60')] },
      OLD = { w: [hex('#8a8068'), hex('#b8ae90'), hex('#cfc6a8')], y: [hex('#6e5a2a'), hex('#9a7e3a'), hex('#b0944a')], g: [hex('#4a4a2c'), hex('#6a6a40'), hex('#84845a')] },
      BROWN = hex('#7a6240');
    // one daisy: petals round a yellow eye; small: a far one, foreshortened; wilt: petals missing and browned
    const daisy = (c, x, y, P, small, wilt) => {
      const pet = (i, j, k) => c.set(x + i, y + j, wilt && (i + j + x) % 3 === 0 ? BROWN : P.w[k]);
      if (small) {
        pet(-1, 0, 1);
        pet(1, 0, 0);
        pet(0, -1, 2);
        if (!wilt) pet(-1, -1, 1);
        if (!wilt) pet(1, -1, 1);
        c.set(x, y, P.y[1]);
      } else {
        pet(-1, -1, 2);
        pet(0, -2, 2);
        pet(1, -1, 1);
        pet(-2, 0, 2);
        pet(2, 0, 0);
        pet(-1, 1, 1);
        if (!wilt) pet(0, 2, 0);
        pet(1, 1, 0);
        pet(-1, 0, 2);
        pet(1, 0, 1);
        pet(0, -1, 2);
        pet(0, 1, 1);
        c.set(x, y, P.y[wilt ? 0 : 2]);
      }
    };
    // the ring of slit stems round cx, cy, daisies at the given angles (in twelfths of a turn)
    const ring = (c, cx, cy, rx, ry, P, at, wilt) => {
      for (let a = 0; a < 96; a++) {
        if (wilt && a > 64 && a < 70) continue;
        const an = (a * Math.PI) / 48,
          x = Math.round(cx + rx * Math.cos(an)),
          y = Math.round(cy + ry * Math.sin(an));
        c.set(x, y, Math.sin(an) < -0.2 ? P.g[0] : a % 5 === 0 ? P.g[2] : P.g[1]);
      }
      // far ones first, near ones over them
      for (const pass of [0, 1])
        for (const t of at) {
          const an = (t * Math.PI) / 6,
            far = Math.sin(an) < -0.1;
          if (far === !pass) daisy(c, Math.round(cx + rx * Math.cos(an)), Math.round(cy + ry * Math.sin(an)), P, far, wilt);
        }
    };
    add('daisy-chain-crown', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      u: [33, 18],
      su: [27, 18],
      f(c, used) {
        if (!used) ring(c, 13, 7, 9, 3.4, FR, [0.4, 2, 3.6, 5.4, 6.8, 8.2, 9.6, 11], false);
        else {
          ring(c, 15, 8, 11, 3.6, OLD, [0.4, 2.2, 4, 6, 7.4, 9.2, 11], true);
          // the chain parted: a loose stem trailing
          c.line(9, 4, 6, 2, OLD.g[1]);
          c.set(5, 2, OLD.g[2]);
        }
      },
      s(c, used) {
        if (!used) ring(c, 10, 7, 6, 3.4, FR, [0.6, 3, 5.4, 7.4, 9, 10.6], false);
        else {
          ring(c, 12, 8, 8, 3.6, OLD, [0.6, 3.2, 5.6, 7.6, 10.6], true);
          c.line(8, 4, 6, 2, OLD.g[1]);
        }
      },
      after(c, view, used) {
        if (!used) return;
        // fallen petals, each a pale fleck with a dark edge
        const P = view === 'used' ? [[3, 14], [8, 15], [20, 15], [28, 14], [30, 5], [2, 7]] : [[3, 14], [9, 15], [19, 15], [23, 13], [24, 5]];
        P.forEach(([x, y], i) => wire(c, [[x, y], [x + 1, y + (i % 2 ? 0 : -1)]], (k) => (k ? OLD.w[1] : i % 3 ? OLD.w[2] : BROWN)));
      },
    });
  }

  /* ---------- Sam Browne belt ---------- */
  {
    const L = ramp(hex('#7a5436'), 0.25),
      D = ramp(hex('#553a26'), 0.25);
    // a brass buckle frame with its tongue, round a strap
    const buckle = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, BR[2]);
      c.row(y0, x0, x1, BR[4]);
      c.col(x0, y0, y1, BR[4]);
      c.row(y1, x0, x1, BR[0]);
      c.col(x1, y0 + 1, y1, BR[0]);
      c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, D[1]);
      c.row((y0 + y1) >> 1, x0 + 1, x1, BR[3]);
    };
    // a length of strap between two points, three or four pixels wide, stitched
    const strapTo = (c, R, x0, y0, x1, y1, w = 3) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n),
          y = Math.round(y0 + ((y1 - y0) * i) / n);
        c.set(x, y, R[4]);
        for (let k = 1; k < w - 1; k++) c.set(x + k, y, i % 3 === 1 && k === 1 ? R[1] : R[2]);
        c.set(x + w - 1, y, R[0]);
      }
    };
    add('sam-browne-belt', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 21],
      su: [24, 15],
      f(c, used) {
        if (!used) {
          // the strap behind, hanging straight from the peg
          strapTo(c, D, 4, 3, 4, 16, 3);
          // the cross strap running down from the same peg to the far hip
          strapTo(c, L, 5, 2, 21, 16, 4);
          buckle(c, 12, 8, 17, 12);
          c.rect(4, 2, 7, 3, BR[2]);
          c.set(4, 2, BR[4]);
          c.set(7, 3, BR[0]);
          // the broad waist belt
          c.rect(2, 16, 27, 24, L[2]);
          for (const [x, y] of [[2, 16], [2, 24], [27, 16], [27, 24]]) c.clear(x, y);
          relight(c, L, { lx: 0.2, ly: 0.9, hi: 0.7, lite: 0.35, dark: -0.35, deep: -0.8, y0: 16 });
          for (let x = 4; x <= 26; x += 2) {
            c.set(x, 17, L[1]);
            c.set(x, 23, L[0]);
          }
          // its big brass buckle with two tongues, the keeper, the punched holes, D rings for the straps
          buckle(c, 11, 15, 17, 25);
          c.row(18, 12, 17, BR[3]);
          c.row(22, 12, 17, BR[3]);
          c.row(20, 12, 16, D[1]);
          c.rect(19, 16, 20, 24, D[2]);
          c.col(19, 16, 24, D[3]);
          dots(c, HOLLOW, [22, 18], [22, 22], [24, 18], [24, 22]);
          c.rect(4, 15, 6, 16, BR[3]);
          c.rect(21, 15, 23, 16, BR[3]);
          dots(c, BR[4], [4, 15], [21, 15]);
          dots(c, L[1], [7, 20], [8, 21]);
        } else {
          // unbuckled and coiled on the ground: the belt on its edge, turn inside turn
          for (let k = 0; k <= 5; k++) ell(c, 14, 7 + k, 11.6, 4.8, L[2]);
          relight(c, L, { lx: 0.85, ly: 0.2, hi: 0.72, lite: 0.3, dark: -0.3, deep: -0.75 });
          ell(c, 14, 7, 10.2, 3.8, D[1]);
          over(c, 3, 3, 25, 12, (x, y, p) => (p === D[1] ? (x < 9 ? D[3] : x > 19 ? D[0] : null) : null));
          for (let k = 0; k <= 2; k++) ell(c, 14, 8 + k, 6.6, 2.4, L[2]);
          over(c, 6, 5, 22, 13, (x, y, p) => (p === L[2] ? (x < 11 ? L[4] : x > 17 ? L[1] : L[3]) : null));
          ell(c, 14, 8, 5.2, 1.5, HOLLOW);
          // the rims of both turns catching the light
          for (let x = 3; x <= 25; x++) {
            const y = Math.round(7 + 4 * Math.sqrt(Math.max(0, 1 - ((x - 14) / 11) ** 2)));
            c.set(x, y, x < 13 ? L[4] : L[3]);
          }
          for (let x = 4; x <= 24; x += 2) {
            const y = Math.round(7 + 4 * Math.sqrt(Math.max(0, 1 - ((x - 14) / 11) ** 2)));
            c.set(x, y + 4, L[0]);
          }
          dots(c, HOLLOW, [8, 12], [11, 13], [14, 14]);
          // the loose end with its buckle, the cross strap trailing
          c.rect(24, 10, 29, 14, L[2]);
          c.row(10, 24, 29, L[4]);
          c.row(14, 24, 29, L[0]);
          buckle(c, 28, 8, 33, 16);
          c.row(11, 29, 33, BR[3]);
          c.row(14, 29, 33, BR[3]);
          strapTo(c, D, 18, 15, 24, 18, 3);
          strapTo(c, D, 24, 18, 31, 18, 1);
          c.rect(24, 17, 31, 18, D[2]);
          c.row(17, 24, 31, D[4]);
          c.rect(31, 16, 33, 18, BR[2]);
          c.set(31, 16, BR[4]);
          c.set(32, 17, D[1]);
        }
      },
      s(c, used) {
        if (!used) {
          // turned: the straps one thin line, the belt's end, the buckle standing proud
          strapTo(c, D, 6, 3, 6, 16, 3);
          c.rect(6, 2, 8, 3, BR[2]);
          c.set(6, 2, BR[4]);
          c.rect(6, 9, 9, 11, BR[2]);
          c.set(6, 9, BR[4]);
          c.set(9, 11, BR[0]);
          c.rect(4, 16, 10, 24, L[2]);
          for (const [x, y] of [[4, 16], [4, 24], [10, 16], [10, 24]]) c.clear(x, y);
          relight(c, L, { hi: 0.75, lite: 0.35, y0: 16 });
          c.col(6, 17, 23, L[1]);
          c.col(8, 17, 23, L[0]);
          for (let y = 18; y <= 22; y += 2) c.set(5, y, L[4]);
          c.rect(2, 16, 3, 24, BR[2]);
          c.col(2, 16, 24, BR[4]);
          c.set(3, 24, BR[0]);
          c.set(3, 20, D[1]);
        } else {
          // the coil seen from the side: a low drum of leather, the buckle at its end
          c.rect(2, 4, 17, 12, L[2]);
          for (const [x, y] of [[2, 4], [2, 12], [17, 4], [17, 12]]) c.clear(x, y);
          cyl(c, L, 2, 4, 17, 12);
          c.row(4, 3, 16, L[4]);
          c.row(12, 3, 16, L[0]);
          for (let x = 4; x <= 16; x += 2) c.set(x, 6, L[1]);
          for (let x = 4; x <= 16; x += 2) c.set(x, 10, L[0]);
          c.col(13, 5, 11, L[0]);
          buckle(c, 17, 3, 21, 12);
          c.row(6, 18, 21, BR[3]);
          c.row(9, 18, 21, BR[3]);
        }
      },
    });
  }

  return done();
};
