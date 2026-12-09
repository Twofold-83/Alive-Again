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
  /** Lay a spare canvas (the size of c) over what is drawn, with a one-pixel line of shadow round it on what lies beneath. */
  const lay = (c, t, shadow) => {
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++)
        if (!t.get(x, y) && c.get(x, y) && (t.get(x - 1, y) || t.get(x + 1, y) || t.get(x, y - 1) || t.get(x, y + 1))) c.set(x, y, shadow);
    c.stamp(t, 0, 0);
  };
  /** Set single pixels: dots(c, col, [x, y], [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));
  const SOUND = hex('#b8b4a8'), // a line of sound
    BR = ramp(C.brass, 0.15),
    STEEL = [hex('#3e4048'), hex('#5e616c'), hex('#8b8e98'), hex('#b4b8bc'), hex('#dcdfdc')],
    PEARL = hex('#ddd8c8');
  /** A curved line of sound, like a bracket, from y0 to y1 at x, bulging the way dir points; drawn after the outline. */
  const paren = (c, x, y0, y1, dir = 1) => wire(c, [[x, y0], [x + dir, y0 + 1], [x + dir, y1 - 1], [x, y1]], SOUND);
  /** A sharp jagged line of sound from x, y, n teeth long, stepping dx, dy each tooth. */
  const squeal = (c, x, y, n, dx, dy) => {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([x + i * dx + (i % 2 ? -dy : 0), y + i * dy + (i % 2 ? dx : 0)]);
    wire(c, pts, SOUND);
  };
  /** Lay a spare canvas onto c at x, y, each row pushed sideways by kx per row, each column down by ky per column. */
  const shear = (c, t, x, y, kx = 0, ky = 0) => {
    for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (t.get(i, j)) c.set(x + i + Math.round(j * kx), y + j + Math.round(i * ky), t.get(i, j));
  };
  /** A band standing in a ring, seen from just above: the far wall's inside, the rim, the near wall (tall).
   *  o: wall, rim, inner [dark, mid, light], floor (colour, or nothing: see through), gap (half the opening at the back), th. */
  const hoop = (c, cx, cy, rx, ry, tall, o) => {
    const { wall, rim, inner, floor = null, gap = 0, th = 1.5 } = o,
      hx = rx - th,
      hy = ry - th * 0.9,
      inE = (x, y, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const back = gap && Math.abs(x - cx) < gap && y < cy;
        if (inE(x, y, hx, hy)) {
          if (back) continue;
          if (inE(x, y - tall, hx, hy)) {
            if (floor) c.set(x, y, floor);
            continue;
          }
          const t = (x - cx) / rx;
          c.set(x, y, t < -0.45 ? inner[2] : t > 0.5 ? inner[0] : inner[1]);
        } else if (inE(x, y, rx, ry) && y < cy) {
          if (!back) c.set(x, y, rim);
        } else {
          let w = false;
          for (let k = 0; k <= tall; k++) if (inE(x, y - k, rx, ry)) w = true;
          if (w) c.set(x, y, inE(x, y - 1, hx, hy) ? rim : wall);
        }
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
    // the long side, from the earpiece at x0, y0 to the middle of the bell's mouth at x1, y1
    const horn = (c, x0, y0, x1, y1) => {
      const len = Math.hypot(x1 - x0, y1 - y0),
        ux = (x1 - x0) / len,
        uy = (y1 - y0) / len;
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          const rx = x - x0,
            ry = y - y0,
            t = rx * ux + ry * uy,
            d = -rx * uy + ry * ux,
            hw = t < -0.5 || t > len ? -1 : t < 1 ? 2.4 : t < 3.5 ? 1.5 : t < 13 ? 1.5 + (t - 3.5) * 0.06 : 2.1 + ((t - 13) / (len - 13)) ** 1.6 * 3.3;
          if (((t - len - 0.4) / 1.5) ** 2 + (d / 4.3) ** 2 <= 1) c.set(x, y, J[0]);
          else if (((t - len) / 2.5) ** 2 + (d / 5.4) ** 2 <= 1) c.set(x, y, d < -2 && t < len ? J[4] : d > 2.5 ? J[1] : J[3]);
          else if (hw > 0 && Math.abs(d) <= hw + 0.25) {
            const nd = d / hw;
            if (t < 3.5) c.set(x, y, t > 2.6 ? BR[0] : nd < -0.4 ? BR[4] : nd > 0.5 ? BR[1] : BR[2]);
            else if (Math.abs(t - 15) < 0.5) c.set(x, y, nd < -0.4 ? BR[4] : nd > 0.5 ? BR[0] : BR[2]); // a line of gilt
            else if (Math.abs(t - 9) < 1 && nd < -0.3) c.set(x, y, J[0]); // the dent
            else if (Math.abs(t - 10.5) < 0.6 && nd < 0.3) c.set(x, y, J[4]);
            else c.set(x, y, nd < -0.75 ? J[3] : nd < -0.3 ? (t < 14 ? J[4] : J[3]) : nd < 0.35 ? J[2] : nd < 0.75 ? J[1] : J[0]);
          }
        }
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
        if (!used) return horn(c, 2, 7, 22, 7);
        horn(c, 4, 16, 21.8, 7.9);
      },
      s: (c) => bell(c),
      after(c, view) {
        // sound going in
        if (view === 'used') {
          paren(c, 28, 3, 8);
          paren(c, 30, 1, 10);
        }
        if (view === 'sideUsed') {
          paren(c, 15, 5, 9);
          paren(c, 17, 3, 11);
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
      G = hex('#b89c4c'),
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
          // the pin lying beside it
          c.line(38, 11, 40, 12, STEEL[2]);
          c.set(40, 12, STEEL[4]);
          pin(c, 36, 10);
          return;
        }
        const Wb = ramp(mix(WINE, 0.82), 0.2),
          W2 = ramp(mix(WINE, 0.74), 0.25),
          W1 = ramp(WINE, 0.2),
          Wk = ramp(mix(WINE, 1.12), 0.15);
        // the band round the neck, rising at both sides
        c.poly([[2, 2], [5, 3], [12, 3], [15, 2], [15, 4], [12, 6], [5, 6], [2, 4]], Wb[2]);
        relight(c, Wb);
        // the end behind (shorter), then the end in front
        c.poly([[9, 8], [13, 8], [15, 15], [14, 18], [10, 17]], W2[2]);
        relight(c, W2, { lite: 0.6, hi: 2 });
        c.poly([[5, 8], [10, 8], [11, 18], [7, 21], [3, 18]], W1[2]);
        relight(c, W1, { lite: 0.25 });
        // the front end's shadow on the one behind, folds falling from the knot
        c.line(11, 9, 12, 17, W2[0]);
        c.line(7, 9, 6, 16, W1[1]);
        c.line(8, 9, 8, 14, W1[0]);
        c.line(6, 9, 5, 15, W1[4]);
        c.line(13, 9, 14, 15, W2[1]);
        // the knot: wider above, pulled tight below
        c.poly([[5, 3], [12, 3], [11, 8], [6, 8]], Wk[2]);
        relight(c, Wk, { hi: 0.7 });
        c.row(8, 6, 11, Wk[0]);
        c.col(12, 3, 4, Wk[0]);
        c.line(6, 4, 7, 7, Wk[1]);
        drop(c, 3, 3);
        drop(c, 14, 3, true);
        drop(c, 5, 12);
        drop(c, 9, 15, true);
        drop(c, 6, 18);
        drop(c, 13, 12);
        drop(c, 13, 16, true);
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
        c.col(8, 9, 17, Wb[1]);
        c.col(7, 9, 18, Wb[2]);
        c.poly([[3, 9], [6, 9], [7, 19], [5, 21], [4, 19]], W[2]);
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
      RIM = hex('#ecead8'),
      IN = [hex('#6e6a5c'), hex('#8e8a78'), hex('#aaa692')];
    // the brass stud lying loose: two discs on a short post
    const stud = (c, x, y) => {
      c.rect(x + 1, y, x + 2, y, BR[4]);
      c.rect(x + 1, y + 1, x + 2, y + 1, BR[1]);
      c.rect(x, y + 2, x + 3, y + 3, BR[2]);
      c.row(y + 2, x, x + 2, BR[4]);
      c.row(y + 3, x + 1, x + 3, BR[0]);
    };
    // the band seen from just above: a ring (gap 0) or sprung open at the back
    const band = (c, cx, cy, rx, ry, tall, gap) => {
      const W = mk();
      hoop(c, cx, cy, rx, ry, tall, { wall: W[2], rim: RIM, inner: IN, floor: gap ? null : hex('#2c2a30'), gap, th: 1.6 });
      cyl(c, W, cx - rx, 0, cx + rx, c.h - 1);
      // yellowed along both edges
      over(c, 0, 0, c.w - 1, Math.floor(cy), (x, y, p) => (p === RIM && !c.get(x, y - 1) ? YEL : null));
      for (let x = 0; x < c.w; x++)
        for (let y = c.h - 1; y >= 0; y--)
          if (idx(W, c.get(x, y)) >= 0) {
            c.set(x, y, idx(W, c.get(x, y)) < 2 ? YELD : YEL);
            if (x % 5 === 2 && idx(W, c.get(x, y - 1)) >= 2) c.set(x, y - 1, YEL);
            break;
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
          const W = band(c, 13.5, 9.5, 11.5, 6, 6, 0);
          // where the ends lap at the back, and the stud through them
          c.col(16, 5, 9, IN[0]);
          c.rect(13, 2, 14, 4, BR[2]);
          c.set(13, 2, BR[4]);
          c.set(14, 4, BR[0]);
          c.rect(13, 6, 14, 7, BR[1]);
          c.set(13, 6, BR[3]);
          // a hairline crack in the celluloid
          c.line(19, 16, 20, 19, W[0]);
          return;
        }
        const W = band(c, 17.5, 9.5, 15.5, 6.5, 5, 7);
        // the two ends, each with its stud hole
        for (const x of [10, 25]) {
          c.col(x, 3, 4, RIM);
          c.col(x, 5, 8, x < 17 ? IN[2] : IN[0]);
        }
        dots(c, K, [8, 6], [27, 6]);
        c.line(25, 16, 26, 19, W[0]);
        stud(c, 38, 18);
      },
      s(c, used) {
        const W = mk(),
          x1 = used ? 29 : 23;
        // level and edge-on: the band, rounded away at both ends
        c.rect(2, 4, x1, 13, W[2]);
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

  /* ---------- velvet choker with a cameo ---------- */
  {
    const mkV = () => [hex('#121016'), hex('#1e1b24'), hex('#34323c'), hex('#55525e'), hex('#807d8c')];
    const VRIM = hex('#4a4753'),
      PINK = hex('#c49a94'),
      PINKD = hex('#a27872'),
      SHELL = hex('#ddd0c0'),
      SHELLL = hex('#f2ebe0'),
      GOLD = [hex('#7a6226'), C.gold, hex('#e0c66a')],
      GLASS = [hex('#7f9aa2'), hex('#9ebcc2'), hex('#d4e2e0')],
      HAIR = [hex('#4a2f22'), hex('#6a4630'), hex('#8c6240')];
    const art = (c, x, y, rows, pal) => rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.get(x + i, y + j) && c.set(x + i, y + j, pal[ch])));
    // the cameo in its gold rim; back: the lock of hair under glass
    const cameo = (c, cx, cy, back) => {
      ell(c, cx, cy, 3.7, 4.4, GOLD[1]);
      over(c, cx - 4, cy - 5, cx + 4, cy + 5, (x, y, p) => (p !== GOLD[1] ? null : x - cx + (y - cy) < -2.4 ? GOLD[2] : x - cx + (y - cy) > 2.6 ? GOLD[0] : null));
      ell(c, cx, cy, 2.7, 3.4, back ? GLASS[1] : PINK);
      const x = Math.round(cx - 2.5),
        y = Math.round(cy - 3.5);
      if (!back) {
        over(c, x, y, x + 5, y + 7, (i, j, p) => (p === PINK && i - cx + (j - cy) > 2 ? PINKD : null));
        // a woman in profile, looking left: brow, nose, chin, the hair in a knot behind
        art(c, x, y, ['..hh..', '.fhhh.', 'fffhhh', '.ffhh.', '..fh..', '..ff..', '.ffff.', '..ff..'], { f: SHELLL, h: SHELL });
      } else {
        over(c, x, y, x + 5, y + 7, (i, j, p) => (p === GLASS[1] && i - cx + (j - cy) > 2 ? GLASS[0] : null));
        art(c, x, y, ['......', '..bB..', '.b..b.', '.d..B.', '.bd.b.', '..bbd.', '...b..', '......'], { b: HAIR[1], B: HAIR[2], d: HAIR[0] });
        c.set(x + 1, y + 1, GLASS[2]);
        c.set(x + 2, y, GLASS[2]);
      }
    };
    add('velvet-choker-cameo', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sh: 16,
      f(c, used) {
        const V = mkV();
        hoop(c, 13.5, 8.5, 11.5, 6, 3, { wall: V[2], rim: VRIM, inner: [V[0], V[1], V[1]], th: 1.5 });
        cyl(c, V, 2, 0, 25, 23);
        // velvet worn shiny along the folds
        over(c, 2, 12, 25, 21, (x, y, p) => (idx(V, p) >= 0 && x % 6 === 4 && idx(V, p) < 4 ? V[idx(V, p) + 1] : null));
        over(c, 2, 12, 25, 21, (x, y, p) => (idx(V, p) >= 0 && !c.get(x, y + 1) ? V[0] : null));
        // the hook and eye at the back
        dots(c, STEEL[3], [13, 2], [14, 3]);
        cameo(c, 13.5, 16.8, used);
      },
      s(c, used) {
        const V = mkV();
        // level and edge-on: the ribbon, the cameo at the front a thin oval
        c.rect(4, 9, 25, 12, V[2]);
        c.clear(25, 9);
        c.clear(25, 12);
        cyl(c, V, 0, 0, 25, 15);
        c.row(9, 5, 24, VRIM);
        c.row(12, 4, 24, V[0]);
        dots(c, V[4], [8, 10], [9, 10], [15, 11]);
        dots(c, STEEL[3], [25, 10], [25, 11]);
        ell(c, 3.5, 9, 1.6, 4.6, GOLD[1]);
        c.col(2, 6, 11, GOLD[2]);
        c.col(4, 7, 12, GOLD[0]);
        c.col(3, 7, 11, used ? GLASS[1] : PINK);
        c.set(3, 7, used ? GLASS[2] : SHELLL);
        c.set(3, 9, used ? HAIR[1] : SHELL);
        c.set(3, 10, used ? HAIR[1] : SHELL);
      },
    });
  }

  /* ---------- amber bead necklace ---------- */
  {
    const AM = [hex('#5e3a16'), hex('#9a6426'), hex('#c08a3a'), hex('#d2a04e'), hex('#f0d088')],
      THREAD = hex('#8a7a5e'),
      BUG = hex('#2a1a10');
    // a bead with its glint: 3 x 3 (or 2 x 2 small), tone 0 honey, 1 darker
    const bead = (c, x, y, tone = 0, small = false) => {
      const m = tone ? AM[1] : AM[2];
      if (small) {
        c.rect(x, y, x + 1, y + 1, m);
        c.set(x, y, tone ? AM[3] : AM[4]);
        c.set(x + 1, y + 1, AM[0]);
        return;
      }
      c.rect(x, y, x + 2, y + 2, m);
      c.set(x, y, tone ? AM[3] : AM[4]);
      c.set(x + 1, y, tone ? AM[2] : AM[3]);
      c.set(x, y + 1, tone ? AM[2] : AM[3]);
      c.set(x + 2, y + 2, AM[0]);
      c.set(x + 1, y + 2, tone ? AM[0] : AM[1]);
      c.set(x + 2, y + 1, tone ? AM[0] : AM[1]);
    };
    // the big bead, an insect caught in it
    const big = (c, x, y) => {
      ell(c, x + 2, y + 2, 2.5, 2.5, AM[2]);
      dots(c, AM[3], [x + 1, y], [x + 2, y], [x, y + 1], [x, y + 2], [x + 2, y + 1]);
      dots(c, AM[4], [x + 1, y + 1]);
      dots(c, AM[1], [x + 4, y + 2], [x + 4, y + 3], [x + 3, y + 4], [x + 2, y + 4], [x + 1, y + 4]);
      dots(c, AM[0], [x + 3, y + 4], [x + 4, y + 3]);
      dots(c, BUG, [x + 2, y + 2], [x + 3, y + 3], [x + 3, y + 2]);
      dots(c, hex('#6a4420'), [x + 1, y + 3], [x + 3, y + 1]);
    };
    add('amber-bead-necklace', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      u: [39, 12],
      sw: 9,
      su: [24, 12],
      f(c, used) {
        if (used) {
          // the thread snapped: beads rolled away over the ground
          bead(c, 2, 7);
          bead(c, 8, 7, 1);
          bead(c, 13, 7, 0, false);
          big(c, 18, 5);
          bead(c, 25, 7, 1);
          bead(c, 28, 7);
          bead(c, 34, 7, 0);
          bead(c, 31, 4, 1, true);
          bead(c, 5, 4, 0, true);
          return;
        }
        // hanging in a loop: small beads at the nape, bigger toward the big one at the bottom
        const N = 16;
        for (let i = N / 2; i >= 1; i--)
          for (const sgn of i === N / 2 ? [1] : [-1, 1]) {
            const a = (i / N) * Math.PI * 2,
              x = 10 + sgn * 6.6 * Math.sin(a),
              y = 11.6 + 8.6 * Math.cos(a);
            if (i >= 7) bead(c, Math.round(x - 0.5), Math.round(y - 0.5), i % 2, true);
            else bead(c, Math.round(x - 1), Math.round(y - 1), (i + (sgn > 0 ? 1 : 0)) % 2);
          }
        big(c, 8, 20);
      },
      s(c, used) {
        if (used) {
          bead(c, 2, 7, 1);
          big(c, 8, 5);
          bead(c, 15, 7);
          bead(c, 19, 7, 1);
          bead(c, 5, 4, 0, true);
          return;
        }
        // edge-on: a line of beads
        bead(c, 3, 2, 1, true);
        bead(c, 4, 4, 0, true);
        for (let i = 0; i < 5; i++) bead(c, 3, 6 + i * 3, i % 2);
        big(c, 2, 20);
      },
      after(c, view) {
        // the broken thread, knotted between the beads
        const col = (i) => (i % 3 === 2 ? hex('#5e5240') : THREAD);
        if (view === 'used') {
          wire(c, [[24, 9], [22, 9]], col);
          wire(c, [[31, 9], [33, 9]], col);
          wire(c, [[37, 8], [37, 6], [35, 4], [36, 2]], col);
          wire(c, [[11, 9], [12, 9]], col);
        }
        if (view === 'sideUsed') wire(c, [[18, 9], [18, 6], [21, 5], [21, 3]], col);
      },
    });
  }

  /* ---------- dog tags ---------- */
  {
    const TIN = hex('#8f9296');
    // one tag, 7 x 11: a rolled rim, a hole, three stamped lines, a notch
    const tag = (c, x, y, base, notch = true) => {
      const R = ramp(base, 0.25);
      c.rect(x, y, x + 6, y + 10, R[2]);
      for (const [i, j] of [[0, 0], [6, 0], [0, 10], [6, 10]]) c.clear(x + i, y + j);
      relight(c, R, { x0: x, y0: y, x1: x + 6, y1: y + 10, lite: 0.25, hi: 0.9 });
      c.col(x + 6, y + 1, y + 9, R[1]);
      c.row(y + 10, x + 1, x + 5, R[0]);
      c.row(y, x + 1, x + 5, R[4]);
      c.set(x + 3, y + 1, K);
      c.set(x + 3, y + 2, R[4]);
      for (const j of [4, 6, 8]) {
        c.row(y + j, x + 1, x + (j === 8 ? 3 : 5), R[0]);
        c.row(y + j + 1, x + 1, x + (j === 8 ? 3 : 5), R[3]);
      }
      c.row(y + 9, x + 1, x + 5, R[2]);
      if (notch) {
        c.clear(x + 4, y + 10);
        c.set(x + 4, y + 9, R[0]);
      }
      // a scratch
      c.set(x + 5, y + 2, R[1]);
      c.set(x + 4, y + 3, R[1]);
    };
    const chain = (i) => (i % 2 ? STEEL[1] : STEEL[4]);
    add('dog-tags-chain', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      su: [9, 27],
      f(c, used) {
        if (!used) tag(c, 6, 13, mix(TIN, 0.8), false);
        tag(c, used ? 4 : 2, 14, TIN);
      },
      s(c, used) {
        // edge-on: thin slips of steel
        const R = ramp(TIN, 0.25);
        c.col(4, 14, 24, R[4]);
        c.col(5, 14, 24, R[1]);
        c.set(4, 24, R[2]);
        if (!used) {
          c.line(7, 14, 8, 24, R[3]);
          c.line(8, 14, 9, 24, R[0]);
        }
      },
      after(c, view, used) {
        if (view === 'front') wire(c, [[5, 15], [4, 11], [4, 5], [7, 2], [10, 5], [10, 10], [9, 14]], chain);
        else if (view === 'used') wire(c, [[7, 15], [5, 11], [4, 5], [7, 2], [10, 5], [9, 11], [7, 15]], chain);
        else {
          wire(c, [[4, 14], [5, 9], [5, 2]], chain);
          if (!used) wire(c, [[7, 14], [6, 9], [6, 5]], chain);
        }
      },
    });
  }

  /* ---------- lanyard and keycard ---------- */
  {
    const LAN = [hex('#4e4f56'), hex('#62636a'), hex('#7c7d82'), hex('#9a9ba0')],
      CARD = [hex('#9c9a90'), hex('#bab6aa'), hex('#d6d2c4'), hex('#e8e5da')],
      PHOTO = [hex('#7c888c'), hex('#9aa6aa'), hex('#b4bec0')],
      PRINT = hex('#8a8a90'),
      MAG = [hex('#16141a'), hex('#26242c'), hex('#44424e')];
    // the card, 12 x 14, its top-left corner at x, y; back: the magnetic stripe
    const card = (c, x, y, back) => {
      c.rect(x, y, x + 11, y + 13, CARD[2]);
      for (const [i, j] of [[0, 0], [11, 0], [0, 13], [11, 13]]) c.clear(x + i, y + j);
      c.col(x, y + 1, y + 12, CARD[3]);
      c.row(y, x + 1, x + 10, CARD[3]);
      c.col(x + 11, y + 1, y + 12, CARD[1]);
      c.row(y + 13, x + 1, x + 10, CARD[0]);
      c.row(y + 1, x + 4, x + 7, K); // the slot for the clip
      if (back) {
        c.rect(x, y + 3, x + 11, y + 5, MAG[1]);
        c.row(y + 3, x, x + 11, MAG[2]);
        c.row(y + 5, x, x + 11, MAG[0]);
        c.row(y + 8, x + 2, x + 9, CARD[1]);
        c.row(y + 10, x + 2, x + 7, PRINT);
        c.row(y + 11, x + 2, x + 5, PRINT);
        c.set(x + 9, y + 11, CARD[0]);
        return;
      }
      // the blank photo, three lines of print, the grey stripe
      c.rect(x + 2, y + 3, x + 6, y + 8, PHOTO[1]);
      c.row(y + 3, x + 2, x + 6, PHOTO[0]);
      c.col(x + 2, y + 3, y + 8, PHOTO[0]);
      dots(c, PHOTO[2], [x + 5, y + 5], [x + 4, y + 6], [x + 5, y + 7], [x + 6, y + 6]);
      c.row(y + 4, x + 8, x + 10, PRINT);
      c.row(y + 6, x + 8, x + 9, PRINT);
      c.row(y + 8, x + 8, x + 10, CARD[1]);
      c.rect(x + 1, y + 10, x + 10, y + 11, PRINT);
      c.row(y + 10, x + 1, x + 10, hex('#a2a2a8'));
    };
    const straps = (c) => {
      c.line(3, 2, 7, 10, LAN[3]);
      c.line(4, 2, 8, 10, LAN[1]);
      c.line(13, 2, 9, 10, LAN[2]);
      c.line(14, 2, 10, 10, LAN[0]);
      // frayed where it has rubbed
      dots(c, LAN[3], [3, 6], [13, 5]);
      // the clip
      c.rect(7, 10, 10, 12, STEEL[2]);
      c.row(10, 7, 10, STEEL[4]);
      c.row(12, 7, 10, STEEL[1]);
      c.set(8, 11, STEEL[0]);
      c.set(9, 11, STEEL[0]);
    };
    add('lanyard-keycard', {
      res: 3,
      w: 18,
      h: 30,
      need: 'side used sideUsed',
      u: [24, 30],
      sw: 9,
      su: [18, 30],
      f(c, used) {
        if (!used) {
          card(c, 3, 14, false);
          c.rect(8, 13, 9, 15, STEEL[3]);
          return straps(c);
        }
        // swung round on its clip: the back of the card
        const t = canvas(12, 14);
        card(t, 0, 0, true);
        shear(c, t, 3, 14, 0.34);
        c.rect(8, 13, 9, 15, STEEL[3]);
        straps(c);
      },
      s(c, used) {
        // edge-on: the strap, the clip, the thin card
        c.col(4, 2, 9, LAN[3]);
        c.col(5, 2, 9, LAN[0]);
        c.set(3, 6, LAN[3]);
        c.rect(3, 10, 6, 12, STEEL[2]);
        c.row(10, 3, 6, STEEL[4]);
        c.row(12, 3, 6, STEEL[1]);
        if (!used) {
          c.col(4, 13, 27, CARD[3]);
          c.col(5, 13, 27, CARD[0]);
        } else {
          c.line(4, 13, 10, 27, CARD[3]);
          c.line(5, 13, 11, 27, CARD[0]);
          c.line(6, 16, 7, 18, MAG[1]);
        }
      },
    });
  }

  /* ---------- hearing aid ---------- */
  {
    const BEIGE = hex('#b9a78a'),
      YELLOWED = hex('#a8925e'),
      MOULD = hex('#c7a48c'),
      TUBE = hex('#a8b8ba'),
      TUBEL = hex('#d4e0de'),
      DARK = hex('#3e3c46');
    const tubing = (i, n) => (i % 4 === 1 ? TUBEL : TUBE);
    add('hearing-aid-beige', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [36, 28],
      sw: 12,
      su: [24, 24],
      f(c, used) {
        const oy = used ? 4 : 0,
          B = ramp(BEIGE, 0.15),
          M = ramp(MOULD, 0.15);
        // the ear mould, with the nub that goes into the ear
        ell(c, 17, 16.5 + oy, 3.6, 4.6, M[2]);
        c.rect(13, 17 + oy, 14, 19 + oy, M[2]);
        relight(c, M, { lite: 0.3 });
        dots(c, M[0], [16, 15 + oy], [17, 15 + oy], [16, 16 + oy]);
        c.set(18, 13 + oy, M[4]);
        c.set(13, 18 + oy, DARK);
        // the body: a curve of beige plastic that sits behind the ear
        tube(c, [[10, 6 + oy], [7, 7 + oy], [5, 11 + oy], [5, 15 + oy], [7, 18.4 + oy]], 1.9, 2.6, B[2]);
        relight(c, B, { lite: 0.3, hi: 0.75 });
        // the battery door and its seam, the switch, the volume wheel, the grille of the microphone
        c.line(4, 16 + oy, 8, 15 + oy, B[0]);
        c.set(8, 18 + oy, B[0]);
        c.col(3, 10 + oy, 12 + oy, DARK);
        c.set(3, used ? 10 + oy : 12 + oy, C.white);
        c.set(3, 14 + oy, STEEL[1]);
        c.set(3, 15 + oy, STEEL[3]);
        dots(c, DARK, [8, 7 + oy], [7, 9 + oy]);
        // yellowed with age
        dots(c, YELLOWED, [6, 12 + oy], [7, 13 + oy], [6, 19 + oy], [7, 20 + oy], [9, 5 + oy]);
        dots(c, B[4], [5, 9 + oy], [5, 10 + oy]);
      },
      s(c, used) {
        const B = ramp(BEIGE, 0.15),
          M = ramp(MOULD, 0.15);
        // edge-on: a thin crescent, the mould behind it
        ell(c, 8, 17, 1.6, 4, M[2]);
        relight(c, M);
        tube(c, [[6, 6], [5, 9], [5, 15], [6, 19.6]], 1, 1.4, B[2]);
        relight(c, B, { lite: 0.3 });
        c.set(4, 11, DARK);
        c.set(4, used ? 10 : 12, C.white);
        c.row(16, 4, 6, B[0]);
        c.set(5, 19, YELLOWED);
      },
      after(c, view, used) {
        if (view === 'front' || view === 'used') {
          const oy = used ? 4 : 0;
          wire(c, [[11, 5 + oy], [13, 3 + oy], [17, 3 + oy], [19, 6 + oy], [19, 10 + oy], [18, 12 + oy]], tubing);
          // whistling
          if (used) {
            squeal(c, 23, 8, 4, 2, -1);
            squeal(c, 24, 14, 4, 2, 0);
            squeal(c, 24, 21, 3, 2, 1);
          }
        } else {
          wire(c, [[6, 5], [7, 3], [8, 5], [8, 12]], tubing);
          if (used) {
            squeal(c, 12, 6, 4, 2, -1);
            squeal(c, 13, 12, 4, 2, 0);
          }
        }
      },
    });
  }

  /* ---------- silver crucifix ---------- */
  {
    const SIL = [hex('#3a3c44'), hex('#6a6c72'), hex('#8f9296'), hex('#b4b8bc'), hex('#e2e5e0')],
      TARN = hex('#22222a');
    // the cross, 9 x 12, its top at x + 4, y; flip: upside-down
    const cross = (c, x, y, flip) => {
      const bar = flip ? y + 7 : y + 3;
      c.rect(x + 3, y, x + 5, y + 11, SIL[2]);
      c.rect(x, bar, x + 8, bar + 2, SIL[2]);
      // lit edges
      c.col(x + 3, y, y + 11, SIL[4]);
      c.col(x + 5, y, y + 11, SIL[1]);
      c.row(bar, x, x + 8, SIL[4]);
      c.row(bar + 2, x, x + 8, SIL[1]);
      c.set(x + 3, bar + 2, SIL[3]);
      c.set(x + 5, bar, SIL[3]);
      // black in the grooves: a cut line down each arm, a dot where they meet
      c.col(x + 4, y + 1, y + 10, TARN);
      c.row(bar + 1, x + 1, x + 7, TARN);
      c.set(x + 4, bar + 1, SIL[4]);
      dots(c, SIL[3], [x + 4, flip ? y + 11 : y], [x, bar + 1], [x + 8, bar + 1]);
      c.set(x + 4, flip ? y : y + 11, SIL[0]);
    };
    const fine = (i) => (i % 2 ? SIL[1] : SIL[3]);
    add('crucifix-pendant-silver', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 9,
      f(c, used) {
        cross(c, 3, 10, used);
        // the bail
        c.rect(7, 8, 7, 9, SIL[3]);
      },
      s(c, used) {
        // edge-on: a thin line, the arms a small knob
        c.col(4, 10, 21, SIL[4]);
        c.col(5, 10, 21, SIL[1]);
        const bar = used ? 17 : 13;
        c.rect(3, bar, 6, bar + 2, SIL[2]);
        c.col(3, bar, bar + 2, SIL[4]);
        c.col(6, bar, bar + 2, SIL[0]);
        c.row(bar + 1, 4, 5, TARN);
        c.rect(4, 8, 5, 9, SIL[3]);
      },
      after(c, view) {
        if (view === 'front' || view === 'used') wire(c, [[7, 8], [5, 6], [4, 4], [5, 2], [7, 1], [9, 2], [10, 4], [9, 6], [7, 8]], fine);
        else wire(c, [[4, 8], [4, 1]], fine);
      },
    });
  }

  /* ---------- whistle on a lanyard ---------- */
  {
    const CH = [hex('#4a4c56'), hex('#74777c'), hex('#a9adb4'), hex('#c8ccd0'), hex('#f0f2ee')],
      CORD = [hex('#5e2420'), hex('#8a3a34'), hex('#a65046'), hex('#c66a5c')],
      CORK = hex('#b09060');
    // the pea whistle: barrel at the left (its middle at x + 5.5, y + 6), mouthpiece to the right; 22 x 12
    const whistle = (c, x, y) => {
      // the mouthpiece: flat, tapering to the lips
      c.poly([[x + 7, y], [x + 21, y + 1], [x + 21, y + 5], [x + 9, y + 6]], CH[2]);
      c.line(x + 7, y, x + 21, y + 1, CH[4]);
      c.line(x + 8, y + 1, x + 20, y + 2, CH[3]);
      c.line(x + 10, y + 5, x + 21, y + 4, CH[1]);
      c.line(x + 9, y + 6, x + 21, y + 5, CH[0]);
      c.col(x + 21, y + 2, y + 4, K);
      c.set(x + 20, y + 3, CH[0]);
      // the barrel
      const B = CH.slice();
      ell(c, x + 5.5, y + 6, 5.5, 5.5, B[2]);
      relight(c, B, { hi: 0.6, lite: 0.2, dark: -0.3, deep: -0.75 });
      // its flat side: a pressed ring, a glint
      for (let a = 0; a < 24; a++) {
        const px = Math.round(x + 5.5 + 3.4 * Math.cos((a / 24) * Math.PI * 2)),
          py = Math.round(y + 6 + 3.4 * Math.sin((a / 24) * Math.PI * 2));
        c.set(px, py, a > 14 && a < 22 ? B[1] : a > 2 && a < 10 ? B[4] : B[1]);
      }
      dots(c, CH[4], [x + 3, y + 3], [x + 4, y + 2], [x + 3, y + 2]);
      dots(c, CH[3], [x + 5, y + 6], [x + 6, y + 7]);
      // the window, the cork pea behind it
      c.rect(x + 10, y, x + 12, y + 1, K);
      c.set(x + 10, y + 2, CH[0]);
      c.set(x + 11, y + 2, CORK);
      c.set(x + 12, y + 2, CH[0]);
    };
    // the braided cord in a loop
    const loop = (c, cx, cy, rx, ry, th = 2) => {
      ell(c, cx, cy, rx, ry, CORD[2], th);
      over(c, 0, 0, c.w - 1, c.h - 1, (x, y, p) => {
        if (p !== CORD[2]) return null;
        const a = Math.atan2(y - cy, x - cx),
          k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * Math.round((rx + ry) * 1.6));
        return k % 2 ? (x - cx + (y - cy) < 0 ? CORD[3] : CORD[2]) : x - cx + (y - cy) < 0 ? CORD[1] : CORD[0];
      });
    };
    const ring = (c, x, y) => {
      c.rect(x, y, x + 1, y + 1, STEEL[3]);
      c.set(x, y, STEEL[4]);
      c.set(x + 1, y + 1, STEEL[1]);
    };
    add('whistle-on-lanyard', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      u: [39, 33],
      sw: 21,
      sh: 33,
      su: [21, 30],
      f(c, used) {
        if (!used) {
          loop(c, 11.5, 10.5, 8, 8.5);
          ring(c, 11, 20);
          return whistle(c, 3, 22);
        }
        // held up and blown: the barrel end tipped up, the cord hanging slack below
        const t = canvas(22, 12);
        whistle(t, 0, 0);
        shear(c, t, 9, 8, 0, 0.16);
        ring(c, 16, 22);
        loop(c, 16.5, 27, 5, 4, 1.8);
      },
      s(c, used) {
        const y = used ? 6 : 19,
          B = CH.slice();
        if (!used) {
          loop(c, 10, 10.5, 5, 8.5);
          ring(c, 9, 17);
        } else {
          ring(c, 9, 18);
          loop(c, 10, 23.5, 4, 4, 1.7);
        }
        // the mouth toward us: the slot between the lips, the barrel round behind
        ell(c, 10, y + 6.5, 5.5, 5.5, B[2]);
        relight(c, B, { hi: 0.6, lite: 0.2 });
        c.rect(6, y, 14, y + 5, CH[2]);
        c.row(y, 6, 14, CH[4]);
        c.col(6, y + 1, y + 5, CH[3]);
        c.col(14, y + 1, y + 5, CH[1]);
        c.row(y + 5, 7, 14, CH[0]);
        c.rect(8, y + 2, 12, y + 3, K);
        c.row(y + 1, 8, 12, CH[3]);
        c.set(10, y + 3, CORK);
      },
      after(c, view) {
        // a sharp note from the window
        if (view === 'used') {
          wire(c, [[19, 5], [19, 1]], SOUND);
          wire(c, [[15, 6], [12, 2]], SOUND);
          wire(c, [[23, 6], [26, 2]], SOUND);
        }
        if (view === 'sideUsed') {
          wire(c, [[10, 3], [10, 1]], SOUND);
          wire(c, [[5, 4], [3, 2]], SOUND);
          wire(c, [[15, 4], [17, 2]], SOUND);
        }
      },
    });
  }

  /* ---------- lace ruff ---------- */
  {
    const RF = [hex('#5e5c58'), hex('#8e8b84'), hex('#bdbab0'), hex('#d2cfc4'), hex('#e8e5da')],
      NECK = hex('#3a3840');
    add('ruff-lace-collar', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      f(c, used) {
        // from just above: a wheel of folds round the neck hole, the stacked figure-of-eights along the near edge
        const cx = 17.5,
          N = 17;
        const at = (x, y) => {
          const limp = used && x > 21,
            cy = limp ? 9.5 : 7,
            ry = limp ? 4.2 : 5,
            dx = (x - cx) / 15.5,
            dy = (y - cy) / ry,
            u = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1) * (limp ? N / 2 : N),
            k = Math.floor(u),
            fr = u - k,
            rim = limp ? 0.96 - (k % 3) * 0.05 : 1 - 0.13 * (Math.cos(fr * Math.PI * 2) * 0.5 + 0.5);
          return { in: Math.hypot(dx, dy) <= rim, edge: Math.hypot(dx, dy) > rim - 0.13, fr, k, limp, cy };
        };
        for (let y = 2; y <= 15; y++)
          for (let x = 2; x <= 33; x++) {
            const p = at(x, y);
            if (p.in) {
              if (Math.hypot((x - cx) / 6.5, (y - 7) / 1.9) <= 1) c.set(x, y, NECK);
              else if (Math.hypot((x - cx) / 8.2, (y - 7) / 2.7) <= 1) c.set(x, y, y < 7 ? RF[0] : RF[1]);
              else if (p.limp) c.set(x, y, p.fr > 0.85 ? RF[0] : p.edge ? RF[2] : p.fr < 0.3 ? RF[2] : RF[1]);
              else if (p.fr > 0.86 || p.fr < 0.06) c.set(x, y, RF[0]);
              else if (p.edge) c.set(x, y, p.fr < 0.5 ? RF[4] : RF[3]);
              else c.set(x, y, p.fr < 0.3 ? RF[4] : p.fr < 0.55 ? RF[3] : p.fr < 0.72 ? RF[2] : RF[1]);
            } else if (y > p.cy && !p.limp) {
              let j = 0;
              for (let k = 1; k <= 4; k++) if (!j && at(x, y - k).in) j = k;
              if (j) {
                const q = at(x, y - j);
                c.set(x, y, q.fr > 0.86 || q.fr < 0.06 ? RF[0] : j === 2 && q.fr > 0.3 && q.fr < 0.62 ? NECK : j === 4 ? RF[1] : q.fr < 0.5 ? RF[3] : RF[2]);
              }
            } else if (p.limp && y > p.cy && (at(x, y - 1).in || at(x, y - 2).in)) c.set(x, y, at(x, y - 1).in ? RF[1] : RF[0]);
          }
        // the tie at the back
        dots(c, RF[4], [16, 4], [19, 4]);
        dots(c, RF[2], [17, 4], [18, 4], [15, 3], [20, 3]);
      },
      s(c, used) {
        // level: a thick band of standing folds
        for (let x = 2; x <= 33; x++) {
          const limp = used && x > 20,
            ph = limp ? Math.floor(((x - 2) % 8) / 2) : (x - 2) % 4,
            wide = ph === 1 || ph === 2,
            top = limp ? 10 + (ph === 0 ? 1 : 0) + (x > 30 ? 1 : 0) : 4 + (wide ? 0 : 1),
            bot = 15 - (wide || limp ? 0 : 1);
          let col = limp ? [RF[2], RF[1], RF[1], RF[0]][ph] : [RF[3], RF[4], RF[2], RF[0]][ph];
          if (!limp && x > 27 && ph !== 3) col = RF[idx(RF, col) - 1];
          for (let y = top; y <= bot; y++) c.set(x, y, col);
          if (!limp) {
            c.set(x, top, ph === 3 ? RF[1] : RF[4]);
            c.set(x, bot, ph === 3 ? RF[0] : RF[1]);
            if (ph === 1) {
              c.set(x, 6, RF[1]);
              c.set(x, 13, RF[1]);
            }
            // the band they are sewn to
            if (ph !== 3) c.set(x, 10, RF[idx(RF, col) - 1]);
          } else c.set(x, top, RF[2]);
        }
      },
    });
  }

  /* ---------- long evening gloves ---------- */
  {
    const IV = hex('#cfc8b0');
    const mk = (k = 1) => {
      const R = ramp(mix(IV, k), 0.12);
      R[0] = mix(hex('#8a8474'), k);
      R[1] = mix(hex('#aaa48e'), k);
      return R;
    };
    // a glove lying, cuff at the top (x + 1, y), fingers at the bottom: 8 wide, 32 long; thumb on the left (or right)
    const lying = (c, x, y, R, right) => {
      c.rect(x + 1, y, x + 6, y + 16, R[2]);
      c.rect(x + 2, y + 17, x + 6, y + 19, R[2]);
      c.rect(x, y + 20, x + 7, y + 25, R[2]);
      [4, 6, 6, 5].forEach((n, i) => c.rect(x + i * 2, y + 26, x + i * 2 + 1, y + 25 + n, R[2]));
      const tx = right ? x + 8 : x - 1;
      c.col(tx, y + 21, y + 25, R[2]);
      c.col(right ? tx + 1 : tx - 1, y + 23, y + 27, R[2]);
      relight(c, R, { lite: 0.3, hi: 0.9, lx: 0.9, ly: 0.2 });
      // the open cuff, creases at the elbow, the slit at the wrist with its three pearl buttons
      c.row(y, x + 2, x + 5, R[0]);
      c.row(y + 1, x + 1, x + 6, R[4]);
      c.row(y + 7, x + 3, x + 6, R[1]);
      c.row(y + 9, x + 2, x + 5, R[1]);
      c.col(x + 4, y + 13, y + 19, R[0]);
      for (const j of [14, 16, 18]) c.set(x + 3, y + j, C.white);
      // the fingers
      for (let i = 0; i < 4; i++) c.col(x + i * 2 + 1, y + 25, y + 25 + [4, 6, 6, 5][i], i === 3 ? R[1] : R[0]);
      c.row(y + 20, x + 1, x + 6, R[1]);
      c.set(right ? tx : tx, y + 21, R[1]);
    };
    // a glove standing on its cuff with a hand in it that is not there: the fingers curl forward (to the left)
    const standing = (c, x, R) => {
      c.rect(x + 1, 17, x + 6, 33, R[2]);
      c.rect(x + 2, 14, x + 6, 16, R[2]);
      c.rect(x, 7, x + 7, 13, R[2]);
      // four fingers hooking over, the thumb out to the right
      for (let i = 0; i < 4; i++) {
        const fx = x + i * 2 - 1,
          top = [5, 3, 2, 4][i];
        c.rect(fx, top, fx + 1, 7, R[2]);
        c.rect(fx - 1, top, fx, top + 1, R[2]);
        c.rect(fx - 2, top + 1, fx - 1, top + 3 + (i % 2), R[2]);
      }
      c.rect(x + 8, 8, x + 9, 11, R[2]);
      c.rect(x + 9, 5, x + 10, 9, R[2]);
      relight(c, R, { lite: 0.3, hi: 0.9, lx: 0.9, ly: 0.2 });
      for (let i = 1; i < 4; i++) c.col(x + i * 2 - 2, [5, 3, 2, 4][i] + 2, 9, R[0]);
      c.row(13, x + 1, x + 6, R[1]);
      c.col(x + 4, 14, 20, R[0]);
      for (const j of [15, 17, 19]) c.set(x + 3, j, C.white);
      c.row(25, x + 3, x + 6, R[1]);
      c.row(27, x + 2, x + 5, R[1]);
      c.row(33, x + 1, x + 6, R[0]);
      c.row(32, x + 1, x + 6, R[1]);
    };
    // the other glove dropped in a heap
    const heap = (c, x, y, R) => {
      tube(c, [[x, y + 4], [x + 3, y + 1], [x + 7, y + 2], [x + 9, y + 4.6]], 1.8, 2.2, R[2]);
      c.rect(x - 1, y + 4, x + 3, y + 6, R[2]);
      relight(c, R, { lite: 0.3 });
      c.line(x + 3, y + 1, x + 4, y + 5, R[0]);
      c.line(x + 7, y + 1, x + 7, y + 5, R[1]);
      c.set(x + 5, y + 3, C.white);
      dots(c, R[0], [x, y + 5], [x + 2, y + 5]);
    };
    add('evening-gloves-long', {
      res: 3,
      w: 24,
      h: 36,
      need: 'side used sideUsed',
      u: [30, 36],
      sw: 12,
      su: [24, 36],
      f(c, used) {
        if (used) {
          heap(c, 17, 27, mk(0.86));
          return standing(c, 6, mk());
        }
        // crossed: the darker one underneath
        const a = canvas(11, 33),
          b = canvas(11, 33);
        lying(b, 2, 0, mk(0.76), false);
        lying(a, 1, 0, mk(), true);
        shear(c, b, 12, 2, -0.385);
        const top = canvas(24, 36);
        shear(top, a, 1, 2, 0.385);
        lay(c, top, hex('#5e5a4c'));
      },
      s(c, used) {
        const R = mk(),
          D = mk(0.84);
        if (used) {
          heap(c, 10, 27, D);
          // the standing glove in profile: the fingers hook forward
          c.rect(6, 14, 9, 33, R[2]);
          c.rect(5, 6, 9, 13, R[2]);
          c.rect(3, 3, 8, 6, R[2]);
          c.rect(2, 5, 4, 10, R[2]);
          c.clear(8, 3);
          c.clear(3, 3);
          relight(c, R, { lite: 0.3, lx: 0.9, ly: 0.2 });
          c.col(5, 7, 10, R[0]);
          c.col(9, 6, 33, R[1]);
          for (const j of [15, 17, 19]) c.set(7, j, C.white);
          c.row(26, 6, 8, R[1]);
          c.row(33, 6, 9, R[0]);
          return;
        }
        // edge-on: the pair lying thin, one on the other
        c.rect(6, 3, 8, 32, D[2]);
        relight(c, D);
        c.rect(3, 2, 6, 33, R[2]);
        c.clear(3, 33);
        c.clear(6, 33);
        relight(c, R, { lite: 0.3, lx: 0.9, ly: 0.2 });
        c.col(6, 2, 32, R[1]);
        c.row(2, 4, 5, R[0]);
        c.row(21, 3, 6, R[1]);
        c.row(9, 4, 6, R[1]);
        for (const j of [16, 18, 20]) c.set(4, j, C.white);
        c.col(5, 28, 33, R[0]);
      },
    });
  }

  /* ---------- mittens on a string ---------- */
  {
    const RED = hex('#8e3a34'),
      CUFF = hex('#b87868'),
      STR = [hex('#5a2622'), hex('#7a3430'), hex('#a65046')];
    // one mitten, cuff at the top: 8 wide, 14 tall, the thumb sticking out to the right (or the left)
    const mitten = (c, x, y, k, thumbLeft, hole) => {
      const R = ramp(mix(RED, k), 0.2),
        Cu = ramp(mix(CUFF, k), 0.2),
        tx = thumbLeft ? x - 2 : x + 8;
      c.rect(x, y + 3, x + 7, y + 11, R[2]);
      c.rect(x + 1, y + 12, x + 6, y + 13, R[2]);
      c.rect(tx, y + 5, tx + 1, y + 8, R[2]);
      c.set(thumbLeft ? tx + 1 : tx, y + 9, R[2]);
      relight(c, R, { lite: 0.3, hi: 0.85 });
      // rows of knitting
      weave(c, x - 2, y + 3, x + 9, y + 13, R, (i, j) => j % 2 === 0 && (i + (j >> 1)) % 2 === 0);
      // the ribbed cuff
      c.rect(x + 1, y, x + 6, y + 2, Cu[2]);
      relight(c, Cu);
      weave(c, x + 1, y, x + 6, y + 2, Cu, (i) => i % 2 === 0, 2);
      c.row(y + 3, x, x + 7, R[0]);
      if (hole) {
        // the hole worn in the thumb
        c.set(thumbLeft ? tx : tx + 1, y + 6, hex('#2a1a1a'));
        c.set(thumbLeft ? tx : tx + 1, y + 5, R[4]);
        c.set(thumbLeft ? tx + 1 : tx, y + 6, hex('#2a1a1a'));
      }
    };
    const peg = (c, x) => {
      c.rect(x, 2, x + 5, 4, C.woodLight);
      c.row(2, x, x + 5, C.woodPale);
      c.row(4, x, x + 5, C.woodDark);
      c.set(x + 4, 3, C.wood);
    };
    const knit = (i) => STR[1 + (i % 2)];
    add('mittens-on-string', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 18,
      f(c, used) {
        peg(c, 12);
        mitten(c, 2, 11, 1, false, false);
        if (!used) mitten(c, 20, 11, 1, true, true);
      },
      s(c, used) {
        // turned a quarter: the peg end-on, one mitten in front of the other
        ell(c, 8.5, 3.5, 1.6, 1.6, C.woodLight);
        c.set(8, 3, C.woodPale);
        c.set(9, 4, C.woodDark);
        if (!used) {
          const R = ramp(mix(RED, 0.74), 0.2);
          c.rect(8, 12, 13, 24, R[2]);
          c.clear(13, 24);
          relight(c, R);
          c.rect(9, 11, 12, 12, mix(CUFF, 0.74));
        }
        // the near one, edge-on: its thumb toward us
        const R = ramp(RED, 0.2),
          Cu = ramp(CUFF, 0.2);
        c.rect(4, 14, 8, 22, R[2]);
        c.rect(5, 23, 7, 24, R[2]);
        relight(c, R, { lite: 0.3 });
        weave(c, 4, 14, 8, 24, R, (i, j) => j % 2 === 0 && (i + (j >> 1)) % 2 === 0);
        c.rect(5, 16, 7, 20, R[3]);
        c.col(7, 16, 20, R[1]);
        c.row(20, 5, 7, R[0]);
        if (used) c.set(6, 18, R[4]);
        c.rect(5, 11, 7, 13, Cu[2]);
        relight(c, Cu);
        weave(c, 5, 11, 7, 13, Cu, (i) => i % 2 === 0, 2);
        c.row(14, 4, 8, R[0]);
      },
      after(c, view, used) {
        if (view === 'front') {
          wire(c, [[6, 10], [7, 8], [11, 5], [13, 4]], knit);
          wire(c, [[16, 4], [18, 5], [22, 8], [23, 10]], knit);
        } else if (view === 'used') {
          wire(c, [[6, 10], [7, 8], [11, 5], [13, 4]], knit);
          // the cut end
          wire(c, [[16, 4], [18, 5], [20, 8], [20, 12]], knit);
          dots(c, STR[2], [19, 13], [21, 13]);
        } else {
          wire(c, [[6, 10], [7, 7], [8, 5]], knit);
          if (!used) wire(c, [[11, 10], [10, 7], [9, 5]], knit);
          else {
            wire(c, [[10, 5], [11, 7], [11, 10]], knit);
            dots(c, STR[2], [10, 11], [12, 11]);
          }
        }
      },
    });
  }

  /* ---------- leather driving gloves ---------- */
  {
    const TAN = hex('#a07848'),
      CRO = [hex('#857a5c'), hex('#a89c7a'), hex('#c8bc98'), hex('#ddd3b4')];
    // a glove lying palm down, fingers up, on its own 13 x 16 canvas; thumb at the left (or the right)
    const flat = (k, right) => {
      const t = canvas(13, 16),
        R = ramp(mix(TAN, k), 0.2),
        tops = [2, 0, 1, 3];
      for (let i = 0; i < 4; i++) t.rect(2 + i * 3, tops[i], 3 + i * 3, 6, R[2]);
      t.rect(2, 6, 12, 11, R[2]);
      t.rect(0, 7, 1, 10, R[2]);
      t.set(1, 11, R[2]);
      t.clear(0, 7);
      t.rect(3, 12, 11, 13, R[2]);
      t.rect(2, 14, 12, 15, R[2]);
      relight(t, R, { lite: 0.3, hi: 0.85 });
      // the crocheted string back, with the hole over each knuckle
      for (let y = 6; y <= 11; y++) for (let x = 4; x <= 10; x++) t.set(x, y, (x + y) % 2 ? CRO[2] : CRO[1]);
      t.row(6, 4, 10, CRO[3]);
      for (let i = 0; i < 4; i++) t.set(2 + i * 3, 5, K);
      // the strap and its snap, the stitched cuff
      t.row(12, 3, 11, R[0]);
      t.set(7, 13, STEEL[4]);
      t.set(8, 13, STEEL[1]);
      t.row(14, 2, 12, R[3]);
      for (let x = 3; x <= 11; x += 2) t.set(x, 15, R[4]);
      for (let i = 0; i < 4; i++) t.set(3 + i * 3, tops[i] + 2, R[1]);
      if (!right) return t;
      const m = canvas(13, 16);
      m.stamp(t, 0, 0, true);
      return m;
    };
    add('driving-gloves-leather', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      u: [30, 24],
      sw: 24,
      sh: 12,
      su: [24, 24],
      f(c, used) {
        if (!used) {
          // crossed at the wrists
          c.stamp(flat(0.8, false), 3, 3);
          const top = canvas(30, 21);
          top.stamp(flat(1, true), 14, 3);
          lay(c, top, hex('#4a3420'));
          return;
        }
        c.stamp(flat(0.86, false), 2, 6);
        // the other one clenched as if round a wheel: knuckles toward us, the thumb folded across
        const R = ramp(TAN, 0.2);
        c.rect(17, 3, 27, 10, R[2]);
        c.clear(17, 3);
        c.clear(27, 3);
        c.rect(18, 11, 26, 18, R[2]);
        c.rect(17, 19, 27, 21, R[2]);
        relight(c, R, { lite: 0.3, hi: 0.85 });
        for (const x of [19, 22, 25]) c.col(x, 3, 10, R[0]);
        for (const x of [17, 20, 23, 26]) c.row(3, x, x + (x === 26 ? 1 : 1), R[4]);
        c.row(7, 17, 27, R[1]);
        c.row(8, 17, 27, R[0]);
        for (const x of [19, 22, 25]) c.set(x, 3, K);
        // the thumb
        c.rect(16, 10, 23, 12, R[3]);
        c.row(10, 16, 23, R[4]);
        c.row(13, 16, 24, R[0]);
        c.set(23, 11, R[1]);
        c.set(16, 12, R[1]);
        // the string back, the strap and snap, the cuff
        for (let y = 14; y <= 16; y++) for (let x = 19; x <= 25; x++) c.set(x, y, (x + y) % 2 ? CRO[2] : CRO[1]);
        c.row(17, 18, 26, R[0]);
        c.set(22, 18, STEEL[4]);
        c.set(23, 18, STEEL[1]);
        c.row(19, 17, 27, R[3]);
        for (let x = 18; x <= 26; x += 2) c.set(x, 21, R[4]);
      },
      s(c, used) {
        const R = ramp(TAN, 0.2),
          D = ramp(mix(TAN, 0.8), 0.2);
        if (!used) {
          // edge-on: the pair lying flat, one on the other
          c.rect(2, 7, 20, 9, D[2]);
          c.clear(2, 7);
          relight(c, D);
          c.row(9, 3, 20, D[0]);
          c.rect(3, 4, 21, 6, R[2]);
          c.clear(3, 4);
          c.clear(21, 4);
          relight(c, R, { lite: 0.2 });
          for (let x = 9; x <= 15; x++) for (let y = 4; y <= 5; y++) c.set(x, y, (x + y) % 2 ? CRO[2] : CRO[1]);
          c.row(4, 9, 15, CRO[3]);
          c.col(16, 4, 6, R[0]);
          c.set(19, 5, STEEL[4]);
          c.row(6, 3, 21, R[0]);
          c.set(8, 5, K);
          return;
        }
        // the fist in profile, its thumb over the fingers
        c.rect(6, 3, 15, 11, R[2]);
        for (const [x, y] of [[6, 3], [7, 3], [6, 4], [15, 3], [15, 11], [14, 11]]) c.clear(x, y);
        c.rect(8, 12, 14, 18, R[2]);
        c.rect(7, 19, 15, 21, R[2]);
        relight(c, R, { lite: 0.3 });
        c.row(7, 6, 11, R[0]);
        c.col(11, 7, 10, R[0]);
        c.rect(5, 8, 10, 10, R[3]);
        c.row(8, 5, 10, R[4]);
        c.row(11, 5, 11, R[0]);
        for (let y = 13; y <= 16; y++) for (let x = 10; x <= 14; x++) c.set(x, y, (x + y) % 2 ? CRO[2] : CRO[1]);
        c.row(17, 8, 14, R[0]);
        c.set(9, 18, STEEL[4]);
        c.row(19, 7, 15, R[3]);
        for (let x = 8; x <= 14; x += 2) c.set(x, 21, R[4]);
      },
    });
  }

  /* ---------- yellow rubber gloves ---------- */
  {
    const YEL = hex('#b8a24a'),
      SPLIT = hex('#4a3e1c');
    const mk = (k = 1) => {
      const R = ramp(mix(YEL, k), 0.15);
      R[4] = mix(hex('#e6d690'), k);
      return R;
    };
    // a limp glove hanging from its cuff, on its own 14 x 20 canvas; thumb at the left (or the right)
    const limp = (k, right, split) => {
      const t = canvas(14, 20),
        R = mk(k);
      t.rect(4, 0, 10, 8, R[2]);
      t.rect(3, 5, 11, 9, R[2]);
      t.rect(2, 9, 12, 13, R[2]);
      [4, 6, 6, 5].forEach((n, i) => t.rect(2 + i * 3, 14, 3 + i * 3, 13 + n, R[2]));
      t.rect(0, 9, 1, 12, R[2]);
      t.clear(0, 9);
      t.set(1, 8, R[2]);
      relight(t, R, { lite: 0.3, hi: 0.8 });
      // the rolled rim of the cuff, the gloss of the wet rubber
      t.row(0, 4, 10, R[4]);
      t.row(1, 4, 10, R[1]);
      t.col(5, 3, 8, R[4]);
      t.set(4, 10, R[4]);
      t.set(4, 11, R[4]);
      t.row(13, 3, 11, R[1]);
      t.line(8, 5, 10, 8, R[1]);
      if (split) {
        t.col(8, 15, 18, SPLIT);
        t.set(9, 16, R[4]);
      }
      // a drop of water
      t.set(11, 10, hex('#b6d0d4'));
      t.set(11, 11, hex('#6f93a0'));
      if (!right) return t;
      const m = canvas(14, 20);
      m.stamp(t, 0, 0, true);
      return m;
    };
    add('rubber-gloves-yellow', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      u: [36, 30],
      sw: 15,
      su: [21, 30],
      f(c, used) {
        if (!used) {
          c.stamp(limp(0.78, true, false), 13, 2);
          const top = canvas(30, 24);
          top.stamp(limp(1, false, true), 2, 2);
          lay(c, top, hex('#5a4c20'));
          return;
        }
        // blown up like a balloon: the fingers swollen and standing, the cuff knotted below
        const R = mk();
        [[8.5, 6], [13.5, 3.5], [18.5, 3.5], [23.5, 5.5]].forEach(([x, y]) => tube(c, [[x, y], [x + (x - 16) * 0.12, 12]], 1.9, 2.2, R[2]));
        tube(c, [[24, 17], [28, 14], [31, 11.5]], 2.6, 2, R[2]);
        ell(c, 16, 17, 10, 8, R[2]);
        c.rect(14, 24, 18, 26, R[2]);
        relight(c, R, { hi: 0.72, lite: 0.3 });
        // the big glint, the creases between the fingers, the knotted cuff
        c.rect(9, 12, 10, 14, R[4]);
        c.set(11, 11, R[4]);
        c.set(8, 15, C.white);
        for (const x of [11, 16, 21]) c.col(x, 9, 11, R[0]);
        c.line(24, 14, 26, 15, R[0]);
        c.row(25, 14, 18, R[0]);
        c.rect(13, 26, 19, 27, R[3]);
        c.row(26, 13, 19, R[4]);
        c.row(27, 14, 19, R[1]);
        c.col(19, 6, 9, SPLIT);
        c.set(20, 7, R[4]);
      },
      s(c, used) {
        const R = mk(),
          D = mk(0.8);
        if (!used) {
          // edge-on: the pair hanging thin
          c.rect(8, 3, 11, 18, D[2]);
          c.rect(9, 19, 10, 20, D[2]);
          relight(c, D);
          c.rect(5, 2, 9, 9, R[2]);
          c.rect(4, 9, 9, 14, R[2]);
          c.rect(5, 15, 7, 21, R[2]);
          c.rect(8, 15, 9, 19, R[2]);
          c.rect(3, 10, 4, 13, R[2]);
          relight(c, R, { lite: 0.3 });
          c.row(2, 5, 9, R[4]);
          c.row(3, 5, 9, R[1]);
          c.col(8, 15, 19, R[0]);
          c.row(14, 5, 9, R[1]);
          c.col(6, 4, 8, R[4]);
          return;
        }
        // the swollen glove edge-on: the thumb toward us
        tube(c, [[8, 4], [8, 11]], 1.9, 2.2, R[2]);
        tube(c, [[12.5, 5.5], [12, 11]], 1.9, 2.2, R[2]);
        ell(c, 10, 17, 6.4, 8, R[2]);
        c.rect(8, 24, 12, 26, R[2]);
        relight(c, R, { hi: 0.72, lite: 0.3 });
        c.col(10, 9, 11, R[0]);
        ell(c, 11, 17, 2.4, 2.8, R[3]);
        dots(c, R[4], [10, 15], [10, 16], [6, 12], [6, 13]);
        dots(c, R[1], [13, 18], [12, 19], [11, 20], [13, 17]);
        c.row(25, 8, 12, R[0]);
        c.rect(7, 26, 13, 27, R[3]);
        c.row(26, 7, 13, R[4]);
        c.row(27, 8, 13, R[1]);
      },
    });
  }

  /* ---------- worn wedding band ---------- */
  {
    const mkG = () => [hex('#4e3e1c'), hex('#7a6430'), hex('#a88c44'), hex('#c4a858'), hex('#e6d08a')];
    const INNER = [hex('#4a3a1a'), hex('#5e4a22'), hex('#7a6230')],
      RIM = hex('#d8c078');
    add('wedding-band-worn', {
      res: 4,
      w: 20,
      h: 20,
      need: 'side used sideUsed',
      u: [24, 20],
      sw: 12,
      su: [20, 20],
      f(c, used) {
        const G = mkG();
        if (used) {
          // lying flat: inside it a line of engraving catches the light
          hoop(c, 11.5, 9, 9.5, 5.5, 3, { wall: G[2], rim: RIM, inner: INNER, th: 1.4 });
          cyl(c, G, 2, 0, 21, 19);
          over(c, 2, 15, 21, 17, (x, y, p) => (idx(G, p) >= 0 && !c.get(x, y + 1) ? G[Math.max(0, idx(G, p) - 1)] : null));
          for (let x = 8; x <= 15; x++) if (x !== 11) c.set(x, x < 9 || x > 14 ? 7 : 6, x % 3 ? C.glow : C.white);
          return;
        }
        // standing on its edge: thin, worn thinner still at the palm side
        for (let y = 2; y <= 17; y++)
          for (let x = 2; x <= 17; x++) {
            const dx = x - 9.5,
              dy = y - 9.5,
              r = Math.hypot(dx, dy),
              th = dy > 4 ? 1.5 : 2.2;
            if (r > 8.1 || r < 8.1 - th) continue;
            const outer = r > 7,
              ul = dx + dy < -1;
            c.set(x, y, outer ? (ul ? (dx + dy < -8 ? G[4] : G[3]) : dx + dy > 7 ? G[0] : G[1]) : ul ? G[1] : dx + dy > 5 ? G[4] : G[2]);
          }
        dots(c, G[0], [4, 12], [14, 4]);
      },
      s(c, used) {
        const G = mkG();
        if (used) {
          hoop(c, 9.5, 9.5, 7.5, 5, 3, { wall: G[2], rim: RIM, inner: INNER, th: 1.4 });
          cyl(c, G, 2, 0, 17, 19);
          over(c, 2, 15, 17, 17, (x, y, p) => (idx(G, p) >= 0 && !c.get(x, y + 1) ? G[Math.max(0, idx(G, p) - 1)] : null));
          for (let x = 5; x <= 9; x++) c.set(x, x < 7 ? 8 : 7, x % 3 ? C.glow : C.white);
          return;
        }
        // turned a quarter: a narrow oval, the inside of the far wall showing
        ell(c, 5.5, 9.5, 3.6, 8, G[2]);
        relight(c, G, { hi: 0.7, lite: 0.25 });
        ell(c, 5.9, 9.5, 2, 6.4, INNER[1]);
        c.col(4, 5, 14, INNER[0]);
        c.col(7, 6, 13, INNER[2]);
        for (let y = 6; y <= 13; y++) c.clear(6, y);
        c.clear(5, 8);
        c.clear(5, 9);
        c.clear(5, 10);
        c.clear(5, 11);
      },
    });
  }

  /* ---------- caged trench watch ---------- */
  {
    const mkS = () => [hex('#3e4048'), hex('#5e616c'), hex('#8b8e98'), hex('#b4b8bc'), hex('#dcdfdc')],
      FACE = [hex('#a8a086'), C.bone, hex('#ece6d0')],
      HAND = hex('#2a2830');
    const strap = (c, x, y0, y1, holes) => {
      const L = ramp(hex('#6a4630'), 0.25);
      c.rect(x, y0, x + 7, y1, L[2]);
      c.col(x, y0, y1, L[4]);
      c.col(x + 1, y0, y1, L[3]);
      c.col(x + 7, y0, y1, L[0]);
      c.col(x + 6, y0, y1, L[1]);
      for (let y = y0; y <= y1; y += 2) {
        c.set(x + 1, y, L[4]);
        c.set(x + 6, y, L[3]);
      }
      // cracked across
      c.row(y0 + 2, x + 2, x + 5, L[0]);
      c.row(y0 + 3, x + 3, x + 6, L[1]);
      if (holes) dots(c, K, [x + 3, y1 - 1], [x + 4, y1 - 1]);
      else {
        c.rect(x + 1, y0, x + 6, y0 + 1, STEEL[2]);
        c.row(y0, x + 1, x + 6, STEEL[4]);
        c.rect(x + 3, y0 + 1, x + 4, y0 + 2, STEEL[3]);
      }
    };
    // a pierced guard: a ring, a cross and a small ring, the openings left clear (or showing the face)
    const grille = (c, cx, cy, r, S, clearAll) => {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const dx = x - cx,
            dy = y - cy,
            d = Math.hypot(dx, dy);
          if (d > r) continue;
          const bar = d > r - 1.2 || Math.abs(dx) < 0.8 || Math.abs(dy) < 0.8 || Math.abs(d - r * 0.52) < 0.7;
          if (bar) c.set(x, y, dx + dy < -1.5 ? S[4] : dx + dy > 2.5 ? S[1] : S[3]);
          else if (clearAll) c.clear(x, y);
        }
    };
    const watch = (c, cx, open) => {
      const S = mkS(),
        cy = 13;
      strap(c, cx - 3.5, 2, 8, false);
      strap(c, cx - 3.5, 18, 24, true);
      // the wire lugs, the crown
      for (const y of [7, 19]) c.row(y, cx - 4.5, cx + 4.5, S[1]);
      c.rect(cx + 6.5, cy - 1, cx + 8.5, cy + 1, S[3]);
      c.row(cy - 1, cx + 6.5, cx + 8.5, S[4]);
      c.row(cy + 1, cx + 6.5, cx + 8.5, S[1]);
      c.col(cx + 7.5, cy - 1, cy + 1, S[0]);
      // the case and the face
      ell(c, cx, cy, 6.5, 6.5, S[2]);
      relight(c, S, { hi: 0.65, lite: 0.25 });
      ell(c, cx, cy, 5, 5, FACE[1]);
      over(c, cx - 5, cy - 5, cx + 5, cy + 5, (x, y, p) => (p === FACE[1] ? (x - cx + (y - cy) > 4 ? FACE[0] : x - cx + (y - cy) < -5 ? FACE[2] : null) : null));
      // the hours marked round the edge
      for (let h = 0; h < 12; h++) c.set(Math.round(cx + 4.2 * Math.sin((h / 6) * Math.PI)), Math.round(cy - 4.2 * Math.cos((h / 6) * Math.PI)), h % 3 ? FACE[0] : HAND);
      if (!open) return grille(c, cx, cy, 5, S, false);
      // stopped at a quarter to six
      c.line(cx - 0.5, cy, cx - 4, cy, HAND);
      c.line(cx, cy, cx - 0.5, cy + 3, HAND);
      c.set(Math.round(cx), cy, hex('#8f1d1d'));
    };
    add('trench-watch-caged', {
      res: 3,
      w: 24,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 27],
      sw: 15,
      su: [21, 27],
      f(c, used) {
        if (!used) return watch(c, 11.5, false);
        watch(c, 23.5, true);
        // the cage swung open on its hinge
        const S = mkS();
        ell(c, 8, 13, 5.6, 5.6, S[2]);
        grille(c, 8, 13, 5.6, S, true);
        c.rect(14, 12, 17, 14, S[2]);
        c.row(12, 14, 17, S[4]);
        c.row(14, 14, 17, S[0]);
      },
      s(c, used) {
        const S = mkS(),
          L = ramp(hex('#6a4630'), 0.25),
          ox = used ? 6 : 0;
        // edge-on: the thin strap, the thick case, the crown toward us
        c.col(ox + 6, 2, 24, L[4]);
        c.col(ox + 7, 2, 24, L[2]);
        c.col(ox + 8, 2, 24, L[0]);
        c.row(4, ox + 6, ox + 8, L[0]);
        c.row(21, ox + 6, ox + 8, L[0]);
        c.rect(ox + 6, 2, ox + 8, 3, STEEL[3]);
        c.rect(ox + 4, 8, ox + 10, 18, S[2]);
        for (const [x, y] of [[4, 8], [10, 8], [4, 18], [10, 18]]) c.clear(ox + x, y);
        relight(c, S, { lite: 0.3 });
        c.col(ox + 9, 9, 17, S[1]);
        ell(c, ox + 7, 13, 1.6, 1.6, S[3]);
        c.set(ox + 6, 12, S[4]);
        c.set(ox + 8, 14, S[0]);
        c.set(ox + 7, 13, S[1]);
        if (!used) {
          // the cage domed over the glass
          c.col(3, 10, 16, S[3]);
          dots(c, S[0], [3, 11], [3, 13], [3, 15]);
          c.col(2, 12, 14, S[4]);
        } else {
          // the cage thrown open, the bare face
          c.col(9, 10, 16, FACE[1]);
          c.set(9, 13, HAND);
          c.line(9, 8, 3, 4, S[3]);
          c.line(9, 7, 4, 3, S[4]);
          dots(c, S[0], [7, 6], [5, 5]);
          c.rect(2, 3, 3, 4, S[3]);
        }
      },
    });
  }

  /* ---------- black digital watch ---------- */
  {
    const BK = [hex('#121016'), hex('#1a181f'), hex('#26242c'), hex('#3a3842'), hex('#56535f')],
      BTN = [hex('#56575c'), hex('#7c7d82'), hex('#a2a3a8')],
      LCD = [hex('#666c64'), hex('#7f857c'), hex('#8d938a')],
      LIT = [hex('#86b07c'), hex('#a8cc9a'), hex('#d4e8c4')],
      INKD = hex('#243a26');
    const DIG = { 1: ['..#', '..#', '..#', '..#', '..#'], 2: ['###', '..#', '###', '#..', '###'], 0: ['###', '#.#', '#.#', '#.#', '###'] };
    const digit = (c, x, y, d, col) => DIG[d].forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && c.set(x + i, y + j, col)));
    const band = (c, y0, y1, holes) => {
      for (let y = y0; y <= y1; y++) {
        c.row(y, 9, 18, y % 2 ? BK[2] : BK[3]);
        c.set(9, y, BK[4]);
        c.set(18, y, BK[0]);
        if (holes && y % 2 === 0) c.rect(13, y, 14, y, K);
      }
    };
    add('digital-watch-black', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      f(c, used) {
        band(c, 2, 7, false);
        band(c, 20, 25, true);
        // the four buttons
        for (const y of [9, 16])
          for (const x of [2, 25]) {
            c.rect(x, y, x, y + 1, BTN[1]);
            c.set(x, y, BTN[2]);
          }
        // the case, its corners cut off
        c.rect(3, 7, 24, 20, BK[2]);
        for (const [x, y] of [[3, 7], [4, 7], [3, 8], [24, 7], [23, 7], [24, 8], [3, 20], [4, 20], [3, 19], [24, 20], [23, 20], [24, 19]]) c.clear(x, y);
        c.row(7, 5, 22, BK[4]);
        c.col(3, 9, 18, BK[3]);
        c.row(20, 5, 22, BK[0]);
        c.col(24, 9, 18, BK[1]);
        dots(c, BK[4], [4, 8], [4, 19], [23, 8]);
        // the screen in its frame
        c.rect(4, 9, 23, 17, BK[0]);
        const G = used ? LIT : LCD;
        c.rect(5, 10, 22, 16, G[1]);
        c.row(10, 5, 22, G[0]);
        c.col(5, 10, 16, G[0]);
        if (!used) {
          // blank: the ghosts of the figures, a glint across the glass
          c.line(17, 11, 20, 14, LCD[2]);
          c.line(18, 11, 21, 14, LCD[2]);
          for (const x of [8, 12, 16, 19]) c.col(x, 12, 15, LCD[0]);
        } else {
          c.rect(8, 11, 20, 15, LIT[2]);
          digit(c, 5, 11, 1, INKD);
          digit(c, 9, 11, 2, INKD);
          dots(c, INKD, [13, 12], [13, 14]);
          digit(c, 15, 11, 0, INKD);
          digit(c, 19, 11, 0, INKD);
        }
        // marks under the screen
        c.row(18, 6, 8, hex('#8a3a34'));
        c.row(18, 18, 21, BK[4]);
        c.row(8, 10, 17, BK[3]);
      },
      s(c, used) {
        // edge-on: the thin strap, the case, two buttons toward us
        c.col(7, 2, 25, BK[4]);
        c.col(8, 2, 25, BK[2]);
        c.col(9, 2, 25, BK[0]);
        for (let y = 3; y <= 25; y += 2) if (y < 8 || y > 19) c.set(8, y, BK[3]);
        c.rect(5, 8, 11, 19, BK[2]);
        for (const [x, y] of [[5, 8], [11, 8], [5, 19], [11, 19]]) c.clear(x, y);
        c.col(5, 9, 18, BK[4]);
        c.col(6, 9, 18, BK[3]);
        c.col(11, 9, 18, BK[0]);
        c.row(19, 6, 10, BK[0]);
        // the glass, standing a little proud
        c.col(4, 10, 17, used ? LIT[1] : LCD[1]);
        c.set(4, 10, used ? LIT[2] : LCD[2]);
        if (used) c.col(3, 11, 16, LIT[2]);
        for (const y of [10, 16]) {
          c.rect(8, y, 9, y + 1, BTN[1]);
          c.set(8, y, BTN[2]);
          c.set(9, y + 1, BTN[0]);
        }
      },
    });
  }

  /* ---------- nurse's fob watch ---------- */
  {
    const mkC = () => [hex('#4a4c56'), hex('#74777c'), hex('#9da1a8'), hex('#c0c4c8'), hex('#eef0ec')],
      FACE = [hex('#a8a086'), C.bone, hex('#ece6d0')],
      HAND = hex('#2a2830'),
      SEC = hex('#a03028'),
      SECL = hex('#c89488');
    const fob = (c, cx, ticking) => {
      const S = mkC(),
        cy = 15;
      // the bar pin
      c.rect(cx - 6, 2, cx + 6, 4, S[2]);
      c.clear(cx - 6, 2);
      c.clear(cx + 6, 2);
      c.clear(cx - 6, 4);
      c.clear(cx + 6, 4);
      c.row(2, cx - 5, cx + 5, S[4]);
      c.row(4, cx - 5, cx + 5, S[1]);
      dots(c, S[0], [cx - 4, 3], [cx + 4, 3]);
      // two links
      c.rect(cx - 1, 5, cx + 1, 8, S[3]);
      c.set(cx, 6, K);
      c.set(cx, 7, S[1]);
      c.col(cx + 1, 5, 8, S[1]);
      // the case and the face: twelve is at the bottom, so that she reads it looking down
      ell(c, cx, cy, 6.4, 6.4, S[2]);
      relight(c, S, { hi: 0.62, lite: 0.25 });
      ell(c, cx, cy, 5, 5, FACE[1]);
      over(c, cx - 5, cy - 5, cx + 5, cy + 5, (x, y, p) => (p === FACE[1] ? (x - cx + (y - cy) > 4 ? FACE[0] : x - cx + (y - cy) < -5 ? FACE[2] : null) : null));
      for (let h = 0; h < 12; h++) c.set(Math.round(cx + 4.2 * Math.sin((h / 6) * Math.PI)), Math.round(cy + 4.2 * Math.cos((h / 6) * Math.PI)), h % 3 ? FACE[0] : HAND);
      c.rect(cx - 1, cy + 4, cx + 1, cy + 4, HAND);
      c.line(cx, cy, cx + 3, cy + 1, HAND);
      c.line(cx, cy, cx - 2, cy + 2, HAND);
      if (ticking) {
        // the second hand caught between two ticks
        c.line(cx, cy, cx - 1, cy - 4, SECL);
        c.line(cx, cy, cx + 1, cy - 4, SECL);
        c.line(cx, cy, cx + 3, cy - 3, SEC);
      } else c.line(cx, cy, cx - 1, cy - 4, SEC);
      c.set(cx, cy, HAND);
    };
    const side = (c, cx) => {
      const S = mkC();
      // edge-on: the end of the pin, the links, the thin case with its domed glass
      c.rect(cx - 1, 2, cx + 1, 4, S[2]);
      c.set(cx - 1, 2, S[4]);
      c.set(cx + 1, 4, S[0]);
      c.col(cx, 5, 8, S[3]);
      c.set(cx, 6, S[1]);
      c.rect(cx - 1, 9, cx + 1, 21, S[2]);
      c.clear(cx - 1, 9);
      c.clear(cx + 1, 9);
      c.clear(cx - 1, 21);
      c.clear(cx + 1, 21);
      c.col(cx - 1, 10, 20, S[4]);
      c.col(cx + 1, 10, 20, S[0]);
      c.col(cx - 2, 12, 18, hex('#b6d0d4'));
      c.set(cx - 2, 13, C.white);
    };
    add('nurse-fob-watch', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      u: [33, 24],
      sw: 9,
      su: [21, 24],
      f: (c, used) => fob(c, used ? 16 : 10, used),
      s: (c, used) => side(c, used ? 10 : 4),
      after(c, view) {
        // tick, tick
        const cx = view === 'used' ? 16 : view === 'sideUsed' ? 10 : 0,
          d = view === 'used' ? 11 : 6;
        if (!cx) return;
        for (const sg of [-1, 1]) {
          wire(c, [[cx + sg * d, 12], [cx + sg * (d + 2), 11]], SOUND);
          wire(c, [[cx + sg * d, 17], [cx + sg * (d + 2), 18]], SOUND);
        }
      },
    });
  }

  /* ---------- charm bracelet ---------- */
  {
    const SV = [hex('#5e616c'), hex('#8b8e98'), hex('#b4b8bc'), hex('#e2e5e0')],
      art = (c, x, y, rows, pal) => rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch]))),
      PAL = {
        h: hex('#5a5c68'),
        H: hex('#8a8c98'),
        d: hex('#3a3c46'),
        o: C.brass,
        O: hex('#d0b25a'),
        q: hex('#6a5220'),
        b: hex('#6f8494'),
        B: hex('#9ab0bc'),
        n: hex('#4a5c6a'),
        k: hex('#b8963a'),
        W: hex('#e4dfd0'),
        w: hex('#b8b09a'),
        e: hex('#1e1b24'),
      },
      SHOE = ['H...h', 'H...h', 'Hh.hd', '.hhd.'],
      KEY = ['OOo', 'O.o', 'ooq', '.o.', '.oo', '.oq'],
      BIRD = ['...Bb.', 'n.BBbk', 'bbbbn.', '.bnn..'],
      SKULL = ['.WWW.', 'WWWWw', 'WeWew', '.WWw.', '.WwW.'];
    const link = (i) => (i % 2 ? SV[1] : SV[3]);
    add('charm-bracelet', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      u: [27, 24],
      sh: 12,
      su: [18, 24],
      f(c, used) {
        if (!used) {
          art(c, 2, 10, SHOE, PAL);
          art(c, 8, 10, KEY, PAL);
          art(c, 12, 12, BIRD, PAL);
          art(c, 19, 11, SKULL, PAL);
          return;
        }
        // held up by the clasp: the charms swing out
        art(c, 3, 12, SHOE, PAL);
        art(c, 11, 16, KEY, PAL);
        art(c, 16, 17, BIRD, PAL);
        art(c, 19, 9, SKULL, PAL);
      },
      s(c, used) {
        if (!used) {
          art(c, 2, 6, SHOE, PAL);
          art(c, 9, 4, KEY, PAL);
          art(c, 13, 6, BIRD, PAL);
          art(c, 20, 5, SKULL, PAL);
          return;
        }
        art(c, 2, 11, SHOE, PAL);
        art(c, 7, 16, KEY, PAL);
        art(c, 10, 6, SKULL, PAL);
        art(c, 10, 13, BIRD, PAL);
      },
      after(c, view) {
        if (view === 'front') {
          const pts = [];
          for (let i = 0; i <= 20; i++) pts.push([Math.round(13 + 9.6 * Math.cos((i / 20) * Math.PI * 2)), Math.round(6.5 + 4.2 * Math.sin((i / 20) * Math.PI * 2))]);
          wire(c, pts, link);
          c.rect(12, 2, 14, 2, C.white);
          c.set(13, 3, SV[0]);
        } else if (view === 'used') {
          wire(c, [[13, 3], [11, 5], [10, 10], [11, 13], [13, 15], [15, 13], [16, 10], [15, 5], [13, 3]], link);
          wire(c, [[9, 12], [10, 11]], link);
          wire(c, [[17, 10], [18, 10]], link);
          wire(c, [[15, 14], [17, 16]], link);
          c.rect(12, 2, 14, 2, C.white);
          c.set(13, 1, SV[2]);
        } else if (view === 'side') {
          wire(c, [[2, 3], [8, 4], [18, 4], [24, 3]], link);
          wire(c, [[4, 5], [4, 4]], link);
          wire(c, [[15, 5], [15, 4]], link);
          c.rect(12, 4, 13, 4, C.white);
        } else {
          wire(c, [[8, 3], [8, 15]], link);
          wire(c, [[7, 11], [6, 11]], link);
          wire(c, [[9, 8], [9, 7]], link);
          c.rect(7, 2, 9, 2, C.white);
        }
      },
    });
  }

  /* ---------- enamel cufflinks ---------- */
  {
    const GOLD = [hex('#7a6226'), C.gold, hex('#e0c66a')],
      GRN = [hex('#1c3026'), hex('#2e4a3a'), hex('#3e6450'), hex('#7aa088')],
      BAR = [hex('#5e5430'), hex('#8a7a44'), hex('#b8a660')],
      LIN = [hex('#8e8a7a'), hex('#a6a292'), hex('#d2cdbc'), hex('#e4dfd0')];
    // the square face, 9 x 9: enamel in a thin gold border
    const face = (c, x, y) => {
      c.rect(x, y, x + 8, y + 8, GOLD[1]);
      c.row(y, x, x + 8, GOLD[2]);
      c.col(x, y, y + 8, GOLD[2]);
      c.row(y + 8, x + 1, x + 8, GOLD[0]);
      c.col(x + 8, y + 1, y + 8, GOLD[0]);
      for (let j = 1; j <= 7; j++) for (let i = 1; i <= 7; i++) c.set(x + i, y + j, i + j <= 6 ? GRN[2] : i + j >= 12 ? GRN[0] : GRN[1]);
      dots(c, GRN[3], [x + 2, y + 3], [x + 3, y + 2]);
      c.set(x + 2, y + 2, C.white);
      c.set(x + 6, y + 6, GRN[1]);
    };
    // from the side: the face a thin plate, the post, the swivel bar
    const profile = (c, x, y) => {
      c.col(x, y, y + 8, GOLD[2]);
      c.col(x + 1, y, y + 8, GOLD[0]);
      c.set(x + 1, y, GOLD[1]);
      c.rect(x + 2, y + 3, x + 6, y + 5, STEEL[2]);
      c.row(y + 3, x + 2, x + 6, STEEL[4]);
      c.row(y + 5, x + 2, x + 6, STEEL[0]);
      c.rect(x + 7, y + 1, x + 8, y + 7, BAR[1]);
      c.col(x + 7, y + 1, y + 7, BAR[2]);
      c.set(x + 8, y + 7, BAR[0]);
      c.set(x + 8, y + 1, BAR[0]);
    };
    add('cufflinks-enamel-pair', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      u: [27, 21],
      sw: 15,
      su: [21, 21],
      f(c, used) {
        if (!used) {
          face(c, 3, 4);
          face(c, 15, 4);
          return;
        }
        // fastened through a folded shirt cuff
        c.rect(2, 3, 18, 18, LIN[2]);
        c.clear(2, 3);
        c.clear(2, 18);
        c.row(3, 3, 18, LIN[3]);
        c.col(2, 4, 17, LIN[3]);
        c.row(18, 3, 18, LIN[0]);
        c.row(17, 3, 18, LIN[1]);
        // the turned-back fold, its stitching, the gathers of the sleeve
        c.row(6, 2, 18, LIN[1]);
        c.row(7, 2, 18, LIN[3]);
        for (let x = 4; x <= 17; x += 2) c.set(x, 15, LIN[1]);
        for (let y = 8; y <= 14; y += 2) c.set(16, y, LIN[1]);
        c.col(5, 8, 13, LIN[1]);
        c.col(8, 9, 12, LIN[1]);
        c.col(6, 8, 13, LIN[3]);
        c.rect(13, 9, 14, 11, LIN[0]);
        face(c, 15, 6);
      },
      s(c, used) {
        if (!used) return profile(c, 3, 4);
        // through the four thicknesses of the cuff
        profile(c, 4, 6);
        c.rect(6, 9, 13, 11, STEEL[2]);
        c.row(9, 6, 13, STEEL[4]);
        c.row(11, 6, 13, STEEL[0]);
        c.rect(14, 7, 15, 13, BAR[1]);
        c.col(14, 7, 13, BAR[2]);
        c.clearRect(11, 7, 12, 13);
        for (const x of [7, 10]) {
          c.col(x, 3, 18, LIN[3]);
          c.col(x + 1, 3, 18, LIN[1]);
          c.set(x + 1, 18, LIN[0]);
        }
        c.row(3, 8, 9, LIN[2]);
        c.row(2, 8, 10, LIN[3]);
        c.set(7, 3, LIN[2]);
      },
    });
  }

  /* ---------- pocket hand warmer ---------- */
  {
    const TINC = hex('#8f9296'),
      VENT = hex('#2a2a32'),
      VELVET = hex('#8a4a44');
    const warmer = (c, oy, glow) => {
      const T = ramp(TINC, 0.2),
        B = ramp(VELVET, 0.2);
      B[3] = hex('#a0605a');
      // the flat oval tin
      c.rect(3, oy, 15, oy + 9, T[2]);
      c.col(2, oy + 2, oy + 7, T[2]);
      for (const [x, y] of [[3, 0], [3, 9], [4, 0], [4, 9], [3, 1], [3, 8]]) c.clear(x, oy + y);
      relight(c, T, { lite: 0.3, hi: 0.8 });
      c.row(oy + 1, 6, 11, T[4]);
      c.row(oy + 8, 5, 15, T[0]);
      // the pierced vents: two rows of holes round a middle slot
      for (let x = 5; x <= 11; x += 2) {
        c.set(x, oy + 3, glow ? C.flame : VENT);
        c.set(x, oy + 6, glow ? C.flame : VENT);
        c.set(x, oy + 4, glow ? hex('#a86a4a') : T[3]);
      }
      c.row(oy + 5, 6, 10, glow ? C.flameLight : VENT);
      if (glow) {
        c.set(6, oy + 5, C.flame);
        c.set(10, oy + 5, C.flame);
        c.row(oy + 7, 5, 11, hex('#9a7a6a'));
      }
      c.set(3, oy + 4, T[0]); // the catch
      c.set(3, oy + 5, T[4]);
      // the faded velvet bag it is half out of
      c.poly([[12, oy - 1], [21, oy - 1], [24, oy + 2], [24, oy + 6], [21, oy + 9], [12, oy + 9]], B[2]);
      relight(c, B, { lite: 0.3, hi: 0.85 });
      c.col(12, oy - 1, oy + 9, B[4]);
      c.col(13, oy, oy + 8, B[0]);
      c.line(16, oy, 18, oy + 4, B[1]);
      c.line(18, oy + 5, 16, oy + 8, B[1]);
      c.line(21, oy + 1, 22, oy + 4, B[0]);
      dots(c, B[4], [15, oy + 2], [19, oy + 2], [20, oy + 6], [16, oy + 6]);
      // its drawstring
      dots(c, hex('#c8bea3'), [23, oy + 3], [24, oy + 4], [23, oy + 5]);
    };
    const edge = (c, oy, glow) => {
      const T = ramp(TINC, 0.2),
        B = ramp(VELVET, 0.2);
      c.rect(3, oy, 9, oy + 3, T[2]);
      c.col(2, oy + 1, oy + 2, T[2]);
      relight(c, T, { lite: 0.2 });
      c.row(oy, 4, 8, T[4]);
      c.row(oy + 2, 2, 9, glow ? C.flame : T[0]);
      if (glow) dots(c, C.flameLight, [4, oy + 2], [6, oy + 2]);
      c.row(oy + 3, 3, 9, T[1]);
      c.rect(8, oy - 1, 14, oy + 3, B[2]);
      c.col(15, oy, oy + 2, B[2]);
      relight(c, B, { lite: 0.3 });
      c.col(8, oy - 1, oy + 3, B[4]);
      c.col(9, oy, oy + 3, B[0]);
      c.set(15, oy + 1, hex('#c8bea3'));
    };
    const smoke = (c, x, y) => wire(c, [[x, y], [x - 1, y - 2], [x + 1, y - 4], [x, y - 6], [x + 1, y - 8]], (i) => (i % 3 === 1 ? hex('#b0ada6') : C.ash), null);
    add('pocket-hand-warmer-tin', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      u: [27, 24],
      sw: 18,
      sh: 12,
      su: [18, 21],
      f: (c, used) => warmer(c, used ? 12 : 3, used),
      s: (c, used) => edge(c, used ? 15 : 6, used),
      after(c, view) {
        if (view === 'used') smoke(c, 8, 9);
        if (view === 'sideUsed') smoke(c, 5, 12);
      },
    });
  }

  /* ---------- hospital bracelet ---------- */
  {
    const mkW = () => [hex('#8e8a7c'), hex('#b0ab9c'), hex('#cfcabb'), hex('#dedacc'), hex('#f0ede2')],
      RIMW = hex('#e8e5d8'),
      INW = [hex('#77736a'), hex('#959084'), hex('#aaa598')],
      BLUE = [hex('#566e7a'), hex('#7f9aa6'), hex('#b4c8d0')],
      SLIP = hex('#f4f2ea');
    const studAt = (c, x, y) => {
      c.rect(x, y, x + 1, y + 1, BLUE[1]);
      c.set(x, y, BLUE[2]);
      c.set(x + 1, y + 1, BLUE[0]);
    };
    // the cut band lying flat, x0..x1, its left end curling up
    const strip = (c, x0, x1, long) => {
      const W = mkW();
      c.rect(x0 + 2, 9, x1, 13, W[2]);
      c.poly([[x0, 5], [x0 + 2, 5], [x0 + 4, 9], [x0 + 4, 13], [x0 + 2, 13], [x0, 8]], W[2]);
      c.row(9, x0 + 4, x1, W[4]);
      c.row(13, x0 + 3, x1, W[1]);
      c.row(12, x0 + 4, x1, W[3]);
      c.line(x0, 5, x0 + 2, 9, W[4]);
      c.line(x0 + 1, 9, x0 + 2, 12, W[1]);
      // snipped across: a slanting cut
      c.clear(x1, 9);
      c.clear(x1, 10);
      c.clear(x1 - 1, 9);
      c.clear(x0, 5);
      if (long) {
        for (const x of [x0 + 6, x0 + 9, x0 + 12]) c.set(x, 11, K);
        c.rect(x0 + 15, 10, x0 + 26, 12, BLUE[2]);
        c.rect(x0 + 16, 10, x0 + 25, 11, SLIP);
        studAt(c, x1 - 5, 10);
      } else {
        c.set(x0 + 5, 11, K);
        c.rect(x0 + 7, 10, x0 + 10, 12, BLUE[2]);
        c.rect(x0 + 7, 10, x0 + 10, 11, SLIP);
        studAt(c, x1 - 3, 10);
      }
    };
    add('hospital-id-bracelet', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      u: [40, 16],
      sw: 12,
      su: [20, 16],
      f(c, used) {
        if (used) return strip(c, 2, 37, true);
        const W = mkW();
        hoop(c, 13.5, 8, 11.5, 5, 5, { wall: W[2], rim: RIMW, inner: INW, th: 1.4 });
        cyl(c, W, 2, 0, 25, 19);
        over(c, 2, 10, 25, 18, (x, y, p) => (idx(W, p) >= 0 && !c.get(x, y + 1) ? W[Math.max(0, idx(W, p) - 1)] : null));
        // the blank name slip under its window, the holes for the stud, the stud
        c.rect(8, 13, 19, 17, BLUE[2]);
        c.rect(9, 14, 18, 16, SLIP);
        c.row(17, 8, 19, BLUE[1]);
        dots(c, K, [4, 13], [6, 14]);
        studAt(c, 22, 13);
        c.col(21, 12, 16, W[1]);
      },
      s(c, used) {
        if (used) return strip(c, 2, 16, false);
        // edge-on: a thin band, the stud at the middle
        const W = mkW();
        c.rect(4, 2, 7, 17, W[2]);
        c.col(4, 2, 17, W[4]);
        c.col(5, 2, 17, W[3]);
        c.col(7, 2, 17, W[1]);
        c.clear(4, 2);
        c.clear(7, 2);
        c.clear(4, 17);
        c.clear(7, 17);
        dots(c, K, [5, 4], [5, 6]);
        studAt(c, 5, 9);
        c.rect(4, 12, 7, 16, BLUE[2]);
        c.rect(5, 12, 6, 16, SLIP);
        c.row(12, 4, 7, BLUE[1]);
      },
    });
  }

  /* ---------- beaded clutch bag ---------- */
  {
    const SIL = [hex('#5e6068'), hex('#777a84'), hex('#8e9096'), hex('#b0b2b6'), hex('#d2d4d6')],
      JET = [hex('#16141c'), hex('#2e2c36'), hex('#4c4a58')],
      BASE = hex('#010203'),
      BARE = hex('#4a3a40'),
      LINING = hex('#3a2a34');
    // cover what is drawn in BASE with beads: chevrons of jet between rows of tarnished silver
    const beads = (c, cy) =>
      over(c, 0, 0, c.w - 1, c.h - 1, (x, y, p) => {
        if (p !== BASE) return null;
        const v = (((x + Math.abs(y - cy)) % 6) + 6) % 6;
        if (v < 2) return (x + y) % 2 ? JET[1] : y < cy ? JET[2] : JET[0];
        if (v === 2) return y <= cy ? SIL[4] : SIL[3];
        return x + y > 8 + cy * 2 ? ((x + y) % 2 ? SIL[1] : SIL[2]) : (x + y) % 2 ? SIL[2] : SIL[3];
      });
    const frame = (c, x0, x1, y) => {
      c.rect(x0, y, x1, y + 1, SIL[2]);
      c.row(y, x0 + 1, x1 - 1, SIL[4]);
      c.row(y + 1, x0, x1, SIL[1]);
      dots(c, SIL[0], [x0 + 2, y + 1], [x1 - 2, y + 1]);
    };
    const body = (c, y) => {
      c.poly([[3, y], [23, y], [24, y + 3], [24, y + 7], [22, y + 9], [4, y + 9], [2, y + 7], [2, y + 3]], BASE);
      beads(c, y + 5);
      // beads lost here and there
      dots(c, BARE, [7, y + 7], [8, y + 7], [18, y + 2], [20, y + 6]);
      c.row(y + 9, 4, 22, JET[0]);
    };
    add('clutch-bag-beaded', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      u: [27, 24],
      sw: 15,
      su: [15, 21],
      f(c, used) {
        if (!used) {
          body(c, 6);
          frame(c, 3, 23, 4);
          // the kiss clasp
          c.rect(11, 2, 12, 3, SIL[3]);
          c.rect(14, 2, 15, 3, SIL[3]);
          c.set(11, 2, C.white);
          c.set(14, 2, C.white);
          c.set(13, 3, SIL[0]);
          return;
        }
        // open: the far half of the frame lifted, the lining dark between
        body(c, 12);
        c.rect(4, 8, 22, 11, LINING);
        c.row(8, 4, 22, hex('#241a22'));
        frame(c, 4, 22, 6);
        c.rect(12, 5, 13, 5, SIL[4]);
        // a lipstick, a key, a folded note
        c.rect(7, 5, 9, 10, hex('#b8963a'));
        c.col(7, 5, 10, hex('#e0c66a'));
        c.col(9, 5, 10, hex('#7a6226'));
        c.rect(7, 2, 9, 4, hex('#9a2e2e'));
        c.clear(9, 2);
        c.set(7, 2, hex('#c45a50'));
        c.set(7, 3, hex('#c45a50'));
        c.set(9, 4, hex('#6a1c1c'));
        c.rect(13, 2, 15, 4, C.brass);
        c.set(14, 3, K);
        c.set(13, 2, hex('#d0b25a'));
        c.col(14, 5, 10, C.brass);
        c.set(15, 8, C.brass);
        c.set(15, 10, hex('#6a5220'));
        c.poly([[18, 4], [21, 3], [22, 10], [18, 10]], C.paper);
        c.col(18, 4, 10, hex('#e0d8c0'));
        c.line(19, 6, 21, 5, hex('#8a8068'));
        c.line(19, 8, 21, 7, hex('#8a8068'));
        c.set(21, 3, hex('#a89e84'));
        frame(c, 3, 23, 10);
        c.rect(12, 9, 13, 9, SIL[4]);
      },
      s(c, used) {
        const y = used ? 9 : 6;
        // edge-on: thin, the beads running round the gusset
        c.poly([[6, y], [8, y], [10, y + 3], [10, y + 7], [8, y + 9], [6, y + 9], [4, y + 7], [4, y + 3]], BASE);
        beads(c, y + 5);
        c.col(4, y + 3, y + 7, SIL[3]);
        c.row(y + 9, 6, 8, JET[0]);
        if (!used) {
          c.rect(5, 4, 9, 5, SIL[2]);
          c.row(4, 5, 9, SIL[4]);
          c.row(5, 5, 9, SIL[1]);
          c.rect(6, 2, 8, 3, SIL[3]);
          c.set(6, 2, C.white);
          c.set(7, 3, SIL[0]);
          return;
        }
        // open: the two halves of the frame apart, a lipstick between
        c.poly([[5, 9], [9, 9], [11, 5], [3, 5]], LINING);
        c.line(5, 9, 3, 4, SIL[4]);
        c.line(6, 9, 4, 4, SIL[1]);
        c.line(9, 9, 11, 4, SIL[3]);
        c.line(8, 9, 10, 4, SIL[1]);
        dots(c, C.white, [3, 3], [11, 3]);
        c.rect(6, 2, 8, 4, hex('#9a2e2e'));
        c.set(6, 2, hex('#c45a50'));
        c.clear(8, 2);
        c.rect(6, 5, 8, 7, hex('#b8963a'));
        c.col(6, 5, 7, hex('#e0c66a'));
      },
    });
  }

  return done();
};
