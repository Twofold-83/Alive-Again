/* Ordinary: accessories, part 2 — goggles, a horn and a fan, things worn round the neck, gloves, watches and
 * small jewellery, drawn again in fine detail. Shapes are laid down in one flat tone, lit from the upper left
 * in bands (relight, cyl), and finished by hand. Thin chains and cords are drawn after the outline (wire). */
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
  /** Darken (d > 0) or lighten single pixels of a material where when(x, y) says so: weave, knit, ribs. */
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
  /** A thin thing (a chain, a cord, a line of sound) drawn after the outline, with its own one-pixel dark edge. */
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
  /** A soft tube along a path of points, r0 thick at the start and r1 at the end (a strip of silk, a finger). */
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
  /** Set single pixels: dots(c, col, [x, y], [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));
  const SOUND = hex('#b8b4a8'), // a line of sound
    BR = ramp(C.brass, 0.15),
    STEEL = [hex('#3e4048'), hex('#5e616c'), hex('#8b8e98'), hex('#b4b8bc'), hex('#dcdfdc')],
    PEARL = hex('#ddd8c8');
  /** Little arcs of sound, opening to the right (dir 1) or the left (-1), drawn after the outline. */
  const arcs = (c, x, y, dir = 1, n = 2) => {
    for (let i = 0; i < n; i++) {
      const r = 2 + i * 2,
        px = x + dir * i * 3;
      wire(c, [[px, y - r], [px + dir, y - r + 1], [px + dir, y + r - 1], [px, y + r]], SOUND);
    }
  };

  /* ---------- motoring goggles ---------- */
  {
    const GL = [hex('#2e4650'), C.glass, hex('#7fa0aa'), C.glassLight, hex('#d4e2e0')],
      FOG = [hex('#8e9694'), hex('#a8aeaa'), hex('#c2c6c2'), hex('#d6d9d2')],
      MUD = C.earth,
      MUDD = hex('#3c2c22'),
      ELAST = [hex('#2e2e38'), C.iron, hex('#62626e')];
    // one round lens in its brass rim; cx, cy may be halves
    const lens = (c, cx, cy, rx, ry, used) => {
      const B = ramp(C.brass, 0.15);
      ell(c, cx, cy, rx, ry, B[2]);
      relight(c, B, { hi: 0.6, lite: 0.2 });
      const g = used ? FOG : GL;
      ell(c, cx, cy, rx - 1, ry - 1, used ? g[2] : g[1]);
      over(c, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), (x, y, p) => {
        if (p !== (used ? g[2] : g[1])) return null;
        const d = (x - cx) / rx + (y - cy) / ry;
        if (used) return d > 0.55 ? g[0] : d > 0.1 ? g[1] : d < -0.7 ? g[3] : null;
        return d > 0.6 ? g[0] : d < -0.75 ? g[2] : null;
      });
      if (!used) {
        // the glint: a short slanting stroke
        c.set(Math.round(cx - rx / 2), Math.round(cy - ry / 2) + 1, g[4]);
        c.set(Math.round(cx - rx / 2) + 1, Math.round(cy - ry / 2), g[4]);
        c.set(Math.round(cx - rx / 2), Math.round(cy - ry / 2), g[3]);
      }
    };
    add('motoring-goggles-leather', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      f(c, used) {
        const L = ramp(hex('#6a4630'), 0.25);
        // the elastic strap, cut off at both sides
        for (const x of [2, 3, 23, 24]) for (let y = 5; y <= 9; y++) c.set(x, y, y % 2 ? ELAST[1] : ELAST[2]);
        // the leather mask, pinched over the nose
        c.rect(4, 2, 22, 12, L[2]);
        for (const [x, y] of [[4, 2], [5, 2], [4, 3], [22, 2], [21, 2], [22, 3], [4, 12], [5, 12], [4, 11], [22, 12], [21, 12], [22, 11], [13, 2], [12, 12], [13, 12], [14, 12], [13, 11], [13, 10]]) c.clear(x, y);
        relight(c, L, { lite: 0.3, hi: 0.85 });
        c.col(13, 4, 8, L[0]);
        dots(c, L[4], [12, 4], [12, 6], [12, 8], [14, 4], [14, 6], [14, 8]);
        dots(c, BR[3], [4, 7], [22, 7]);
        lens(c, 8.5, 7, 4, 4.5, used);
        lens(c, 17.5, 7, 4, 4.5, used);
        if (used) {
          // mud thrown up from the road
          dots(c, MUD, [10, 8], [10, 9], [11, 9], [9, 9], [16, 5], [17, 5], [16, 6], [19, 9], [7, 5], [6, 10], [20, 3], [12, 9], [14, 3], [15, 4]);
          dots(c, MUDD, [10, 10], [11, 10], [17, 6], [19, 10], [7, 6], [15, 5]);
          c.col(10, 10, 11, MUDD);
        }
      },
      s(c, used) {
        const L = ramp(hex('#6a4630'), 0.25);
        // the strap running back, its brass slide
        for (let x = 11; x <= 18; x++) for (let y = 5; y <= 9; y++) c.set(x, y, x % 2 ? ELAST[1] : ELAST[2]);
        c.row(5, 11, 18, ELAST[2]);
        c.row(9, 11, 18, ELAST[0]);
        c.rect(14, 4, 15, 10, BR[2]);
        c.col(14, 4, 10, BR[4]);
        c.row(10, 14, 15, BR[0]);
        // the cup of leather, the far cup behind it
        c.poly([[5, 2], [9, 3], [12, 5], [12, 9], [9, 11], [5, 12]], L[2]);
        relight(c, L, { lite: 0.3 });
        c.col(9, 4, 10, L[0]);
        dots(c, L[4], [10, 5], [10, 7], [10, 9]);
        lens(c, 4.5, 7, 2.6, 5.4, used);
        if (used) {
          dots(c, MUD, [4, 9], [5, 9], [7, 4], [8, 10], [11, 6]);
          dots(c, MUDD, [5, 10], [8, 11]);
        }
      },
    });
  }

  /* ---------- ear trumpet ---------- */
  {
    const J = [hex('#121118'), hex('#1e1c24'), hex('#34323c'), hex('#55535f'), hex('#8a8894')];
    // the long side: earpiece at the left (2, 7), bell at the right
    const horn = (c) => {
      const T = J.slice();
      c.poly([[5, 6], [16, 5], [21, 2], [22, 2], [22, 12], [21, 12], [16, 9], [5, 8]], T[2]);
      relight(c, T, { lx: 0.1, ly: 1, hi: 0.7, lite: 0.2, dark: -0.3, deep: -0.8 });
      // the gloss along the top, the soldered seam below
      c.line(7, 6, 15, 5, T[4]);
      c.line(16, 5, 19, 3, T[3]);
      // a dent, and a line of gilt
      dots(c, T[0], [10, 6], [11, 6], [11, 7]);
      dots(c, T[4], [12, 7], [11, 8]);
      c.col(17, 5, 9, BR[2]);
      c.set(17, 5, BR[4]);
      c.set(17, 9, BR[0]);
      // the mouth of the bell, turned a little toward us
      ell(c, 22, 7, 2.5, 5.4, T[3]);
      ell(c, 22.3, 7, 1.6, 4.4, T[0]);
      dots(c, T[4], [20, 4], [20, 5], [21, 3]);
      dots(c, T[1], [23, 9], [23, 8], [22, 10]);
      // the brass earpiece
      c.rect(3, 6, 5, 8, BR[2]);
      c.col(2, 5, 9, BR[3]);
      c.set(2, 5, BR[4]);
      c.row(6, 3, 5, BR[4]);
      c.row(8, 3, 5, BR[1]);
      c.set(2, 9, BR[1]);
      c.col(6, 6, 8, BR[0]);
    };
    const bell = (c) => {
      const T = J.slice();
      ell(c, 7, 7, 5.4, 5.4, T[2]);
      relight(c, T, { hi: 0.62, lite: 0.25 });
      ell(c, 7, 7, 4.2, 4.2, T[1]);
      ell(c, 7.2, 7.2, 3, 3, T[0]);
      // the throat, and the brass earpiece far down it
      dots(c, T[2], [5, 9], [6, 10], [4, 8]);
      c.rect(7, 7, 8, 8, BR[1]);
      c.set(7, 7, BR[3]);
      // the line of gilt inside the rim, a dent in the rim
      dots(c, BR[2], [4, 4], [5, 3], [3, 5], [6, 3]);
      dots(c, T[4], [3, 3], [4, 2], [2, 5], [5, 2]);
      c.clear(11, 11);
      c.clear(12, 9);
      c.set(11, 10, T[0]);
      c.set(10, 10, T[3]);
    };
    add('hearing-trumpet', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      u: [33, 21],
      sw: 15,
      su: [21, 15],
      f(c, used) {
        if (!used) return horn(c);
        turned(c, 27, 15, -27, 2, 7, 4, 17, horn);
      },
      s: (c) => bell(c),
      after(c, view) {
        // the curl of sound going in
        if (view === 'used') {
          wire(c, [[30, 2], [28, 2], [27, 4], [28, 6], [30, 6], [30, 4]], SOUND);
          wire(c, [[29, 10], [30, 11]], SOUND);
        }
        if (view === 'sideUsed') {
          wire(c, [[18, 3], [16, 3], [15, 5], [16, 7], [18, 7], [18, 5]], SOUND);
          wire(c, [[16, 10], [17, 11]], SOUND);
        }
      },
    });
  }

  /* ---------- black lace fan ---------- */
  {
    const E = ramp(hex('#3a3038'), 0.2);
    E[3] = hex('#54464e');
    E[4] = hex('#7a6a70');
    const LACE = hex('#5e5c68'),
      LACE2 = hex('#7c7a86'),
      LACE3 = hex('#9a98a2'),
      HOLE = hex('#2a2832'),
      TAS = [hex('#32303a'), hex('#4a4650'), hex('#6a6672')],
      GOLD = [hex('#7a6226'), C.gold, hex('#e0c66a')];
    add('folding-fan-lace', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      u: [45, 30],
      sw: 12,
      su: [12, 30],
      f(c, used) {
        if (!used) {
          // closed and lying: the stack of sticks under the guard, the folded lace along its far end
          c.poly([[7, 10], [27, 6], [27, 12], [7, 12]], E[2]);
          for (let x = 13; x <= 27; x++) {
            const top = Math.round(10 - ((x - 7) * 4) / 20);
            c.set(x, top - 2, x % 3 ? LACE2 : LACE3);
            c.set(x, top - 1, x % 2 ? LACE : HOLE);
            if (x % 3 === 0) c.clear(x, top - 2);
          }
          c.line(8, 10, 26, 6, E[4]);
          c.line(8, 11, 26, 7, E[3]);
          c.line(14, 10, 26, 8, E[1]);
          c.line(12, 11, 26, 10, E[0]);
          c.row(12, 7, 27, E[0]);
          for (let y = 6; y <= 12; y++) c.set(27, y, y % 2 ? E[3] : E[0]);
          // the rivet and the tassel
          c.rect(8, 10, 9, 11, GOLD[1]);
          c.set(8, 10, GOLD[2]);
          c.set(9, 11, GOLD[0]);
          c.rect(5, 10, 6, 11, TAS[1]);
          c.set(5, 10, TAS[2]);
          for (let x = 2; x <= 4; x++) for (let y = 10; y <= 12; y++) c.set(x, y, (x + y) % 2 ? TAS[1] : TAS[2]);
          c.set(5, 12, TAS[1]);
          c.row(12, 2, 4, TAS[0]);
          return;
        }
        /* spread: sticks fanning from the rivet, the lace leaf above them, scalloped at the rim, torn in one place */
        const cx = 22,
          cy = 24,
          A0 = 0.1,
          N = 13;
        for (let y = 2; y <= cy; y++)
          for (let x = 2; x <= 42; x++) {
            const dx = x - cx,
              dy = cy - y,
              r = Math.hypot(dx, dy),
              a = Math.atan2(dy, dx);
            if (a < A0 || a > Math.PI - A0 || r > 20.4) continue;
            const u = ((Math.PI - A0 - a) / (Math.PI - 2 * A0)) * N,
              k = Math.min(N - 1, Math.floor(u)),
              fr = u - k,
              guard = (k === 0 && fr < 0.5) || (k === N - 1 && fr > 0.5),
              rim = 20.4 - (Math.abs(fr - 0.5) > 0.3 ? 1.3 : 0);
            if (r < 2.4) c.set(x, y, E[1]);
            else if (guard) c.set(x, y, k === 0 ? E[4] : E[1]);
            else if (r < 9.6) c.set(x, y, fr < 0.16 && r > 4 ? E[0] : k % 2 ? E[2] : E[3]);
            else if (r <= rim) {
              // the tear: a jagged gap two pleats wide
              if ((k === 8 && r > 12.5 + fr * 3) || (k === 9 && fr < 0.55 && r > 15.5)) continue;
              const ri = Math.floor(r);
              let p = fr < 0.5 ? LACE2 : LACE;
              if (r < 11) p = LACE3;
              else if (r > rim - 1.2) p = LACE3;
              else if (ri % 3 === 1 && Math.floor(fr * 4) % 2 === 0) p = HOLE;
              else if (ri % 3 === 2 && Math.floor(fr * 4) % 2 === 1) p = HOLE;
              else if (fr < 0.14) p = E[2];
              c.set(x, y, p);
            }
          }
        c.rect(cx - 1, cy - 1, cx, cy, GOLD[1]);
        c.set(cx - 1, cy - 1, GOLD[2]);
        c.set(cx, cy, GOLD[0]);
        c.col(cx, cy + 1, cy + 1, TAS[1]);
        c.rect(cx - 1, cy + 2, cx + 1, cy + 3, TAS[1]);
        c.set(cx - 1, cy + 2, TAS[2]);
        c.set(cx, cy + 3, TAS[2]);
        c.set(cx + 1, cy + 3, TAS[0]);
      },
      s(c, used) {
        if (!used) {
          // end-on: the stack of sticks, the folded lace above
          for (let x = 4; x <= 7; x++) c.col(x, 5, 12, [E[4], E[1], E[3], E[0]][x - 4]);
          c.row(12, 4, 7, E[0]);
          for (let x = 3; x <= 8; x++) {
            c.set(x, 3 + (x % 2), LACE2);
            c.set(x, 4 + (x % 2), LACE);
          }
          c.row(2, 4, 4, LACE3);
          c.row(2, 6, 6, LACE3);
          c.rect(5, 10, 6, 11, GOLD[1]);
          c.set(5, 10, GOLD[2]);
          c.col(8, 10, 12, TAS[1]);
          c.col(9, 11, 12, TAS[2]);
          return;
        }
        // edge-on and spread: the guard stick upright, the pleats of the lace in a zigzag
        c.rect(5, 6, 6, 24, E[2]);
        c.col(5, 6, 24, E[4]);
        c.col(6, 14, 24, E[1]);
        for (let y = 4; y <= 14; y++) {
          const z = y % 4 < 2 ? 0 : 1;
          c.set(4 + z, y, LACE3);
          c.set(5 + z, y, LACE2);
          c.set(6 + z, y, LACE);
          c.set(7 + z, y, y % 2 ? HOLE : LACE);
        }
        c.row(3, 5, 6, LACE3);
        c.rect(5, 23, 6, 24, GOLD[1]);
        c.set(5, 23, GOLD[2]);
        c.col(5, 25, 25, TAS[1]);
        c.rect(4, 26, 6, 27, TAS[1]);
        c.set(4, 26, TAS[2]);
        c.set(6, 27, TAS[0]);
      },
    });
  }

  /* ---------- paisley cravat ---------- */
  {
    const WINE = hex('#7a3040'),
      G = hex('#b09448'),
      GD = hex('#8a6c30');
    // a paisley drop: a gold bud with a curled tail
    const drop = (c, x, y, flip) => {
      if (!c.get(x, y)) return;
      c.set(x, y, G);
      if (c.get(x + (flip ? -1 : 1), y)) c.set(x + (flip ? -1 : 1), y, G);
      if (c.get(x, y + 1)) c.set(x, y + 1, GD);
      if (c.get(x + (flip ? 1 : -1), y - 1)) c.set(x + (flip ? 1 : -1), y - 1, GD);
    };
    const pin = (c, x, y) => {
      c.rect(x, y, x + 1, y + 1, PEARL);
      c.set(x, y, C.white);
      c.set(x + 1, y + 1, hex('#a8a294'));
    };
    add('cravat-paisley', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      u: [42, 15],
      sw: 12,
      su: [18, 15],
      f(c, used) {
        if (used) {
          // untied: a long crumpled strip, wide at its ends
          const W = ramp(WINE, 0.2);
          tube(c, [[4, 9], [8, 6], [13, 8], [18, 10]], 2.8, 1.9, W[2]);
          tube(c, [[18, 10], [23, 9], [27, 6], [31, 8], [33, 10]], 1.9, 2.6, W[2]);
          c.rect(2, 8, 4, 12, W[2]);
          relight(c, W, { lite: 0.3, hi: 0.85 });
          // creases where it was knotted
          c.line(15, 7, 16, 11, W[0]);
          c.line(17, 8, 18, 12, W[0]);
          c.line(20, 8, 21, 11, W[0]);
          c.line(16, 7, 17, 10, W[4]);
          c.line(9, 5, 10, 8, W[1]);
          c.line(28, 5, 29, 9, W[1]);
          c.line(3, 9, 5, 12, W[1]);
          drop(c, 5, 8);
          drop(c, 11, 7, true);
          drop(c, 13, 10);
          drop(c, 24, 9, true);
          drop(c, 27, 6);
          drop(c, 32, 9);
          drop(c, 7, 10, true);
          // the pin lying beside it
          c.line(37, 11, 40, 12, STEEL[2]);
          c.set(40, 12, STEEL[4]);
          pin(c, 35, 10);
          return;
        }
        const Wb = ramp(mix(WINE, 0.85), 0.2),
          W2 = ramp(mix(WINE, 0.8), 0.25),
          W1 = ramp(WINE, 0.2),
          Wk = ramp(mix(WINE, 1.08), 0.15);
        // the band round the neck
        c.poly([[2, 2], [15, 2], [15, 4], [12, 6], [5, 6], [2, 4]], Wb[2]);
        relight(c, Wb);
        // the end behind, then the end in front
        c.poly([[8, 8], [13, 8], [15, 19], [10, 21]], W2[2]);
        relight(c, W2, { lite: 0.5 });
        c.poly([[4, 8], [10, 8], [11, 19], [7, 21], [2, 18]], W1[2]);
        relight(c, W1, { lite: 0.25 });
        c.line(11, 9, 12, 19, W2[0]);
        // folds falling from the knot
        c.line(6, 9, 5, 17, W1[1]);
        c.line(8, 9, 8, 15, W1[0]);
        c.line(7, 9, 7, 13, W1[4]);
        c.line(13, 9, 14, 17, W2[1]);
        // the knot
        c.rect(5, 3, 12, 8, Wk[2]);
        dots(c, Wb[1], [5, 3], [12, 3]);
        c.clear(5, 8);
        c.clear(12, 8);
        relight(c, Wk, { hi: 0.7 });
        c.row(8, 6, 11, Wk[0]);
        c.line(6, 4, 7, 7, Wk[1]);
        c.line(11, 4, 10, 7, Wk[1]);
        drop(c, 3, 3);
        drop(c, 14, 3, true);
        drop(c, 4, 12);
        drop(c, 9, 12, true);
        drop(c, 5, 17);
        drop(c, 9, 17);
        drop(c, 13, 13);
        drop(c, 13, 18, true);
        drop(c, 7, 20);
        pin(c, 8, 5);
        c.set(10, 7, Wk[0]);
      },
      s(c, used) {
        const W = ramp(WINE, 0.2);
        if (used) {
          tube(c, [[4, 10], [7, 7], [10, 9], [12, 10]], 2.3, 1.8, W[2]);
          c.rect(2, 9, 4, 12, W[2]);
          relight(c, W, { lite: 0.3 });
          c.line(8, 6, 9, 10, W[0]);
          c.line(3, 10, 4, 12, W[1]);
          drop(c, 5, 9);
          drop(c, 11, 10, true);
          pin(c, 14, 11);
          return;
        }
        const Wb = ramp(mix(WINE, 0.8), 0.2);
        // the band going back, the knot in profile, the ends hanging thin
        c.rect(6, 2, 9, 5, Wb[2]);
        relight(c, Wb);
        c.col(8, 9, 19, Wb[1]);
        c.col(7, 9, 19, Wb[2]);
        c.poly([[3, 9], [6, 9], [7, 21], [4, 20]], W[2]);
        ell(c, 5, 5.5, 3, 3.6, W[2]);
        relight(c, W, { lite: 0.3 });
        c.row(9, 3, 7, W[0]);
        c.line(4, 10, 5, 19, W[1]);
        drop(c, 5, 13);
        drop(c, 5, 18, true);
        drop(c, 7, 4);
        pin(c, 2, 5);
      },
    });
  }

  /* ---------- clerical collar ---------- */
  {
    const mk = () => [hex('#8e8870'), hex('#b4ae96'), hex('#d4d0c2'), hex('#e3e0d4'), hex('#f2f0e6')];
    const YEL = hex('#c2b890'),
      YELD = hex('#a09670'),
      IN = [hex('#6e6a5c'), hex('#8e8a78'), hex('#aaa692')];
    // the brass stud lying loose: two discs on a short post
    const stud = (c, x, y) => {
      c.rect(x + 1, y, x + 2, y, BR[4]);
      c.rect(x + 1, y + 1, x + 2, y + 1, BR[1]);
      c.rect(x, y + 2, x + 3, y + 3, BR[2]);
      c.row(y + 2, x, x + 2, BR[4]);
      c.row(y + 3, x + 1, x + 3, BR[0]);
    };
    // the band seen from just above: a ring (gap 0) or sprung open at the back (gap: half its width there)
    const band = (c, cx, cy, rx, ry, tall, gap) => {
      const W = mk();
      const inE = (x, y, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1;
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          const top = inE(x, y, rx, ry),
            hole = inE(x, y, rx - 1.6, ry - 1.4);
          let wall = false;
          for (let k = 0; k <= tall; k++) if (inE(x, y - k, rx, ry)) wall = true;
          const back = gap && Math.abs(x - cx) < gap;
          if (hole) {
            // the inside of the far wall
            if (back || (gap && !inE(x, y - tall + 1, rx - 1.6, ry - 1.4) && y > cy)) continue;
            const t = (x - cx) / rx;
            c.set(x, y, y > cy + ry * 0.35 ? IN[0] : t < -0.5 ? IN[2] : t > 0.55 ? IN[0] : IN[1]);
          } else if (top && y < cy) {
            if (!back) c.set(x, y, YEL);
          } else if (wall) c.set(x, y, W[2]);
        }
      cyl(c, W, cx - rx, 0, cx + rx, c.h - 1);
      // yellowed along both edges
      for (let x = 0; x < c.w; x++) {
        let last = -1;
        for (let y = c.h - 1; y >= 0; y--)
          if (idx(W, c.get(x, y)) >= 0) {
            last = y;
            break;
          }
        if (last >= 0) {
          c.set(x, last, idx(W, c.get(x, last)) < 2 ? YELD : YEL);
          if (x % 5 === 2 && idx(W, c.get(x, last - 1)) >= 2) c.set(x, last - 1, YEL);
        }
      }
      return W;
    };
    add('clerical-collar', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      u: [44, 24],
      sh: 16,
      su: [36, 16],
      f(c, used) {
        if (!used) {
          const W = band(c, 13.5, 8.5, 11.5, 5, 8, 0);
          // where the ends lap at the back, and the stud through them
          c.col(16, 5, 8, IN[0]);
          c.rect(13, 2, 14, 4, BR[2]);
          c.set(13, 2, BR[4]);
          c.set(14, 4, BR[0]);
          c.rect(13, 6, 14, 7, BR[1]);
          c.set(13, 6, BR[3]);
          // a hairline crack in the celluloid
          c.line(19, 14, 20, 18, W[0]);
          return;
        }
        const W = band(c, 17.5, 8.5, 15.5, 5, 8, 6);
        // the two ends, each with its stud hole
        for (const x of [11, 12, 23, 24]) c.col(x, 4, 5, x < 17 ? W[4] : W[3]);
        dots(c, K, [9, 5], [26, 5]);
        c.line(25, 15, 26, 19, W[0]);
        stud(c, 38, 18);
      },
      s(c, used) {
        const W = mk(),
          x1 = used ? 29 : 23;
        // level and edge-on: the band, rounded away at both ends
        c.rect(2, 4, x1, 13, W[2]);
        dots(c, null);
        c.clear(2, 4);
        c.clear(2, 13);
        c.clear(x1, 4);
        c.clear(x1, 13);
        cyl(c, W, 2, 0, x1, 15);
        c.row(4, 3, x1 - 1, YEL);
        c.row(5, 4, x1 - 8, W[4]);
        over(c, 2, 13, x1, 13, (x, y, p) => (idx(W, p) < 2 ? YELD : YEL));
        for (let x = 5; x < x1; x += 5) c.set(x, 12, YEL);
        c.line(x1 - 9, 7, x1 - 8, 11, W[1]);
        if (!used) {
          // the stud at the back
          c.rect(24, 7, 25, 9, BR[2]);
          c.set(24, 7, BR[4]);
          c.row(9, 24, 25, BR[0]);
        } else {
          // sprung open: the loose end and its hole, the stud beside it
          c.col(x1 - 1, 5, 12, W[1]);
          c.rect(x1 - 4, 8, x1 - 3, 9, K);
          stud(c, 31, 10);
        }
      },
    });
  }

  return done();
};
