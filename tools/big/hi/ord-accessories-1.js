/* Ordinary: accessories, part 1 — hats and caps, and the first of the eyeglasses, drawn again in fine detail.
 * Every thing is built from a silhouette in one flat tone that is then lit from the upper left in bands
 * (relight), and finished by hand: bands, seams, dents, stains. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, canvas } = kit;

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
  /** Darken (d > 0) or lighten single pixels of a material where when(x, y) says so: weave, check, ribs. */
  const weave = (c, x0, y0, x1, y1, A, when, d = 1) =>
    over(c, x0, y0, x1, y1, (x, y, p) => {
      const i = idx(A, p);
      return i < 0 || !when(x, y) ? null : A[Math.max(0, Math.min(4, i - d))];
    });
  /** A dome: flat at the bottom (yb), rounded at the top; n = 2 a half ellipse, higher = squarer shoulders. */
  const dome = (c, x0, y0, x1, yb, col, n = 2) => {
    const cx = (x0 + x1) / 2,
      rx = (x1 - x0 + 1) / 2;
    for (let y = y0; y <= yb; y++) {
      const t = (yb - y) / (yb - y0 + 0.5);
      for (let x = x0; x <= x1; x++) if ((Math.abs(x - cx) / rx) ** n + t ** n <= 1) c.set(x, y, col);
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
  /** A drop of water with its glint; and a few falling ones. */
  const WATER = hex('#6f93a0'),
    WATERL = hex('#b6d0d4'),
    WATERD = hex('#46687a');
  const drop = (c, x, y, long = 2) => {
    c.col(x, y, y + long, WATER);
    c.set(x, y, WATERL);
    c.set(x, y + long, WATERD);
  };
  /** A thin thing (a pin, a string, a chain) drawn after the outline, with its own one-pixel dark edge. */
  const wire = (c, pts, col, edge = kit.K) => {
    const all = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) all.push([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n)]);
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
  /** A soft tube along a path of points, r0 thick at the start and r1 at the end (a sleeve, a tail, a ribbon). */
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
  const STEEL = [hex('#5e616c'), hex('#8b8e98'), hex('#c4c8cc')];
  const FELT = ramp(hex('#35323c'), 0.3),
    NET = hex('#5c5a66'),
    LENS = hex('#9ebcc2');

  /* ---------- bowler ---------- */
  {
    const RUST = hex('#6a4c3c');
    const crownR = () => [FELT[1], mix(hex('#35323c'), 1.05), hex('#55402f'), RUST, hex('#86654d')];
    const BAND = ramp(hex('#2b2934'), 0.2);
    BAND[3] = hex('#454252');
    BAND[4] = hex('#5a5768');
    // the hat seen level: front (dent on the left) or from the side
    const level = (c, side, by) => {
      const B = ramp(hex('#3b3843'), 0.3),
        Cr = crownR();
      // brim: thin, its edge curled up
      c.oval(2, by - 3, 27, by, B[2]);
      if (!side) {
        c.rect(2, by - 4, 4, by - 3, B[2]);
        c.rect(25, by - 4, 27, by - 3, B[2]);
        c.clearRect(2, by - 1, 3, by);
        c.clearRect(26, by - 1, 27, by);
      } else {
        c.clearRect(2, by - 3, 4, by - 3);
        c.clearRect(25, by - 3, 27, by - 3);
        c.row(by, 2, 5, B[2]);
        c.row(by, 24, 27, B[2]);
      }
      relight(c, B, { lite: 0.2, hi: 0.75 });
      c.row(by, 8, 21, B[0]);
      c.row(by - 2, 5, 15, B[4]);
      c.row(by - 2, 16, 22, B[3]);
      if (!side) {
        c.set(2, by - 4, B[4]);
        c.set(3, by - 4, B[4]);
        c.set(25, by - 4, B[3]);
      }
      // crown
      dome(c, 7, by - 13, 22, by - 3, Cr[2], 2.7);
      if (!side) {
        c.clear(8, by - 11);
        c.clear(8, by - 10);
        c.clear(7, by - 9);
        c.clear(8, by - 9);
        c.clear(7, by - 10);
        c.clear(9, by - 12);
      }
      relight(c, Cr, { hi: 0.7, lite: 0.25, dark: -0.3, deep: -0.75 });
      if (!side) {
        // the dent: a dark crease and its lit lip
        c.line(10, by - 12, 9, by - 8, Cr[0]);
        c.line(11, by - 12, 10, by - 8, Cr[1]);
        c.line(12, by - 12, 11, by - 9, Cr[4]);
      } else {
        // the dent seen from the side: a dimple
        c.oval(11, by - 11, 15, by - 8, Cr[1]);
        c.line(11, by - 10, 13, by - 11, Cr[0]);
        c.line(13, by - 8, 15, by - 9, Cr[4]);
      }
      // the band
      remap(c, 5, by - 6, 24, by - 4, Cr, BAND);
      over(c, 5, by - 6, 24, by - 6, (x, y, p) => (idx(BAND, p) >= 0 && x < 18 ? BAND[4] : null));
      weave(c, 5, by - 5, 24, by - 4, BAND, (x) => x % 2 === 0, -1);
      c.row(by - 3, 8, 21, BAND[0]);
      // its flat bow
      const bx = side ? 13 : 18;
      c.rect(bx, by - 6, bx + 3, by - 4, BAND[0]);
      c.set(bx + 1, by - 5, BAND[4]);
      c.set(bx + 2, by - 5, BAND[3]);
    };
    add('bowler-hat-dented', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      u: [30, 24],
      su: [30, 24],
      f(c, used) {
        if (!used) return level(c, false, 15);
        // tipped forward: we look onto the crown, the brim swings down toward us
        const B = ramp(hex('#3b3843'), 0.3),
          Cr = crownR();
        c.oval(2, 11, 27, 21, B[2]);
        relight(c, B, { lite: 0.3 });
        c.row(21, 9, 20, B[0]);
        c.row(12, 8, 21, B[0]);
        over(c, 2, 19, 27, 20, (x, y, p) => (p === B[1] || p === B[2] ? B[1] : null));
        c.set(3, 14, B[4]);
        c.set(4, 13, B[4]);
        c.row(18, 6, 12, B[3]);
        dome(c, 7, 2, 22, 13, Cr[2], 2.4);
        c.oval(7, 10, 22, 17, Cr[2]);
        c.clear(8, 5);
        c.clear(8, 6);
        c.clear(7, 7);
        c.clear(8, 7);
        c.clear(9, 4);
        relight(c, Cr, { hi: 0.7, lite: 0.25, dark: -0.3, deep: -0.75 });
        c.line(10, 4, 9, 7, Cr[0]);
        c.line(11, 4, 10, 8, Cr[1]);
        c.line(12, 4, 11, 7, Cr[4]);
        // the band dips toward us
        for (let x = 7; x <= 22; x++) {
          const y = 13 + Math.round(2.4 * (1 - ((x - 14.5) / 8) ** 2));
          for (let j = 0; j < 3; j++) if (c.get(x, y + j) && idx(Cr, c.get(x, y + j)) >= 0) c.set(x, y + j, j === 0 && x < 17 ? BAND[4] : x % 2 ? BAND[1] : BAND[2]);
        }
        c.rect(19, 14, 21, 16, BAND[0]);
        c.set(20, 15, BAND[4]);
      },
      s(c, used) {
        if (!used) return level(c, true, 15);
        turned(c, 30, 18, -17, 15, 15, 15, 19, (t) => level(t, true, 15));
      },
    });
  }

  /* ---------- cloche ---------- */
  {
    const PLUM = hex('#5e4460'),
      BAND = ramp(hex('#3a2a40'), 0.2);
    const bell = (c, ox, side) => {
      const P = ramp(PLUM, 0.25);
      dome(c, ox + 5, 2, ox + 21, 11, P[2], 2.3);
      if (!side) c.poly([[ox + 5, 11], [ox + 21, 11], [ox + 24, 15], [ox + 2, 15]], P[2]);
      else {
        // the brim deep over the brow (left), cut up short at the nape (right)
        c.poly([[ox + 5, 11], [ox + 21, 11], [ox + 22, 13], [ox + 14, 14], [ox + 9, 15], [ox + 2, 15]], P[2]);
      }
      relight(c, P, { hi: 0.72, lite: 0.28 });
      // the turn of the brim and its stitching
      over(c, ox + 2, 12, ox + 24, 12, (x, y, p) => (idx(P, p) > 0 ? P[idx(P, p) - 1] : null));
      over(c, ox + 2, 14, ox + 24, 14, (x, y, p) => (x % 3 === 0 && idx(P, p) > 0 ? P[0] : null));
      // a tuck in the felt of the crown
      c.line(ox + 14, 3, ox + 17, 7, P[1]);
      c.line(ox + 15, 3, ox + 18, 7, P[4]);
      // the band
      remap(c, ox + 3, 9, ox + 23, 10, P, BAND, -1);
      over(c, ox + 3, 9, ox + 16, 9, (x, y, p) => (idx(BAND, p) >= 0 ? BAND[4] : null));
      if (!side) {
        // the paste brooch
        c.rect(ox + 7, 8, ox + 10, 11, hex('#6e7078'));
        c.rect(ox + 8, 8, ox + 9, 11, hex('#9aa6a8'));
        c.rect(ox + 7, 9, ox + 10, 10, hex('#9aa6a8'));
        c.rect(ox + 8, 9, ox + 9, 10, hex('#cfd6d2'));
        c.set(ox + 8, 9, C.white);
        c.set(ox + 9, 10, hex('#7fa0a8'));
      } else {
        // the band's flat bow at the side
        c.rect(ox + 11, 8, ox + 15, 11, BAND[1]);
        c.rect(ox + 13, 9, ox + 13, 10, BAND[4]);
        c.row(8, ox + 11, ox + 12, BAND[3]);
        c.row(8, ox + 14, ox + 15, BAND[3]);
        c.set(ox + 11, 11, BAND[0]);
        c.set(ox + 15, 11, BAND[0]);
      }
    };
    add('cloche-hat-felt', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      u: [33, 18],
      su: [33, 18],
      f: (c, used) => bell(c, used ? 3 : 0, false),
      s: (c, used) => bell(c, used ? 3 : 0, true),
      after(c, view, used) {
        if (!used) return;
        // the hatpin: in at the left, out at the right
        wire(c, [[3, 3], [9, 6]], STEEL[1]);
        wire(c, [[25, 12], [30, 14]], (i, n) => (i > n - 3 ? STEEL[2] : STEEL[1]));
        c.rect(1, 1, 3, 3, kit.K);
        c.rect(1, 1, 2, 2, hex('#cfd6d2'));
        c.set(1, 1, C.white);
        c.set(2, 2, hex('#8f9aa0'));
        c.set(3, 2, kit.K);
      },
    });
  }

  /* ---------- fedora ---------- */
  {
    const G = hex('#8e8e96'),
      BAND = ramp(hex('#34323c'), 0.3),
      STAIN = hex('#7a7468');
    const front = (c, used) => {
      const B = ramp(G, 0.25),
        Cr = ramp(G, 0.25);
      // brim
      if (used) {
        c.oval(2, 10, 30, 18, B[2]);
        c.clearRect(2, 10, 30, 10);
      } else {
        c.oval(2, 11, 30, 15, B[2]);
        c.row(10, 2, 4, B[2]);
        c.row(10, 28, 30, B[2]);
      }
      relight(c, B, { lite: 0.2, hi: 0.72 });
      const eb = used ? 18 : 15;
      c.row(eb, 9, 23, B[0]);
      if (used) {
        // the snapped front brim: its fold catches the light
        over(c, 4, 14, 28, 14, (x, y, p) => (idx(B, p) >= 0 ? B[x < 18 ? 4 : 3] : null));
        over(c, 4, 15, 28, 17, (x, y, p) => (idx(B, p) >= 2 ? B[1] : null));
      } else c.row(13, 6, 14, B[4]);
      // the stain on the brim
      const sy = used ? 15 : 13;
      c.row(sy, 22, 26, STAIN);
      c.row(sy + 1, 21, 25, STAIN);
      c.set(23, sy + 1, mix(STAIN, 0.82));
      // crown: tapered, the top pinched into a crease
      c.poly([[10, 3], [22, 3], [24, 12], [8, 12]], Cr[2]);
      c.row(2, 11, 14, Cr[2]);
      c.row(2, 18, 21, Cr[2]);
      relight(c, Cr, { hi: 0.7, lite: 0.3 });
      c.line(13, 3, 15, 7, Cr[0]);
      c.line(14, 3, 15, 5, Cr[1]);
      c.line(19, 3, 17, 7, Cr[1]);
      c.line(18, 3, 17, 5, Cr[0]);
      c.col(16, 3, 8, Cr[4]);
      c.set(15, 8, Cr[1]);
      c.set(17, 8, Cr[1]);
      // band and bow
      remap(c, 7, 9, 25, 11, Cr, BAND, -1);
      over(c, 7, 9, 18, 9, (x, y, p) => (idx(BAND, p) >= 0 ? BAND[4] : null));
      c.rect(9, 8, 11, 11, BAND[1]);
      c.set(10, 9, BAND[4]);
      c.set(10, 10, BAND[4]);
      c.set(9, 8, BAND[3]);
      if (used) {
        // rain
        drop(c, 12, 5, 1);
        drop(c, 20, 6, 1);
        drop(c, 6, 13, 1);
        drop(c, 26, 12, 1);
        drop(c, 16, 15, 1);
        drop(c, 10, 16, 1);
        drop(c, 19, 19, 2);
      }
    };
    const side = (c, used) => {
      const B = ramp(G, 0.25),
        Cr = ramp(G, 0.25);
      // brim: down over the brow (left), flipped up at the back
      if (used) c.poly([[2, 17], [4, 14], [9, 11], [26, 11], [30, 9], [30, 11], [27, 14], [9, 14], [5, 18], [2, 19]], B[2]);
      else c.poly([[2, 13], [8, 12], [26, 12], [30, 10], [30, 12], [27, 15], [8, 15], [2, 15]], B[2]);
      relight(c, B, { lite: 0.2, hi: 0.72 });
      c.row(used ? 14 : 15, 9, 24, B[0]);
      c.row(used ? 12 : 13, 9, 17, B[4]);
      const sx = 21,
        sy = used ? 12 : 13;
      c.row(sy, sx, sx + 4, STAIN);
      c.row(sy + 1, sx - 1, sx + 3, STAIN);
      // crown: higher at the back, dipping to the pinch at the front
      const by = used ? 11 : 12;
      c.poly([[8, by], [9, 5], [12, 3], [16, 4], [20, 2], [23, 3], [25, by]], Cr[2]);
      relight(c, Cr, { hi: 0.7, lite: 0.3 });
      // the crease along the top and the pinch at the front
      c.line(11, 5, 15, 6, Cr[1]);
      c.line(15, 6, 22, 4, Cr[1]);
      c.line(12, 6, 15, 7, Cr[4]);
      c.line(10, 6, 12, 8, Cr[0]);
      remap(c, 7, by - 3, 26, by - 1, Cr, BAND, -1);
      over(c, 7, by - 3, 17, by - 3, (x, y, p) => (idx(BAND, p) >= 0 ? BAND[4] : null));
      c.rect(15, by - 4, 18, by - 1, BAND[1]);
      c.rect(16, by - 3, 17, by - 2, BAND[4]);
      c.set(15, by - 4, BAND[3]);
      if (used) {
        drop(c, 13, 5, 1);
        drop(c, 21, 6, 1);
        drop(c, 27, 11, 1);
        drop(c, 6, 13, 1);
        drop(c, 3, 19, 2);
      }
    };
    add('fedora-grey-band', { res: 3, w: 33, h: 18, need: 'side used sideUsed', u: [33, 24], su: [33, 24], f: front, s: side });
  }

  /* ---------- flat cap ---------- */
  {
    const TW = hex('#7a6248'),
      PEAK = hex('#8a7252'),
      LIN = hex('#a89a7c');
    const herring = (c, T) => weave(c, 0, 0, c.w - 1, c.h - 1, T, (x, y) => (((Math.floor(x / 3) % 2 ? x + y : x - y) % 3) + 3) % 3 === 0);
    const coin = (c, x, y) => {
      c.rect(x, y, x + 2, y + 1, C.gold);
      c.set(x, y, hex('#e0c66a'));
      c.set(x + 2, y + 1, C.brass);
    };
    add('flat-cap-tweed', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      f(c, used) {
        const T = ramp(TW, 0.25),
          P = ramp(PEAK, 0.25);
        if (!used) {
          // the stiff peak toward us
          c.poly([[5, 9], [24, 9], [21, 12], [8, 12]], P[2]);
          relight(c, P, { lite: -0.2, hi: 2 });
          c.row(12, 9, 20, P[0]);
          c.row(11, 7, 22, P[1]);
          c.row(10, 6, 15, P[4]);
          // the body, pulled forward over it
          dome(c, 2, 2, 27, 8, T[2], 2.3);
          c.row(9, 3, 26, T[2]);
          relight(c, T, { hi: 0.75 });
          herring(c, T);
          // seams from the button, the greasy band
          c.line(14, 3, 6, 8, T[0]);
          c.line(15, 3, 23, 8, T[0]);
          c.col(14, 4, 8, T[1]);
          c.rect(14, 2, 15, 3, T[0]);
          c.set(14, 2, T[3]);
          over(c, 3, 9, 26, 9, (x, y, p) => (idx(T, p) >= 0 ? hex('#3e3024') : null));
          over(c, 3, 8, 26, 8, (x, y, p) => (idx(T, p) > 1 ? T[1] : null));
          // frayed at the seam
          c.set(7, 7, T[4]);
          c.set(9, 6, T[4]);
          c.set(5, 8, T[4]);
          return;
        }
        // upturned: the cracked lining, the sweatband, a few coins
        const L = ramp(LIN, 0.2);
        c.poly([[6, 9], [23, 9], [21, 12], [8, 12]], P[2]);
        relight(c, P, { lite: 0.1 });
        c.row(12, 9, 20, P[0]);
        c.oval(2, 2, 27, 11, T[2]);
        relight(c, T);
        herring(c, T);
        c.oval(3, 2, 26, 9, hex('#3e3024'));
        c.oval(5, 3, 24, 8, L[2]);
        relight(c, L, { lx: -0.3, ly: -0.8, hi: 2 });
        c.line(8, 4, 11, 6, L[0]);
        c.line(11, 6, 10, 8, L[0]);
        c.line(19, 3, 21, 5, L[0]);
        c.line(21, 5, 20, 6, L[0]);
        coin(c, 12, 5);
        coin(c, 16, 6);
        coin(c, 15, 3);
      },
      s(c, used) {
        const T = ramp(TW, 0.25),
          P = ramp(PEAK, 0.25);
        const cap = (t) => {
          t.poly([[2, 11], [9, 9], [10, 12], [3, 12]], P[2]);
          relight(t, P, { lite: 0.1 });
          t.row(12, 3, 9, P[0]);
          t.poly([[8, 10], [12, 6], [18, 3], [23, 2], [26, 4], [27, 8], [27, 12], [9, 12]], T[2]);
          relight(t, T, { hi: 0.75 });
          herring(t, T);
          t.line(21, 3, 14, 11, T[0]);
          t.line(22, 3, 24, 11, T[0]);
          t.rect(21, 2, 22, 2, T[0]);
          over(t, 9, 12, 27, 12, () => hex('#3e3024'));
          t.set(13, 8, T[4]);
          t.set(15, 7, T[4]);
        };
        if (!used) return cap(c);
        // upside down, the lining and the coins showing over the rim
        const t = canvas(30, 15);
        cap(t);
        for (let y = 2; y <= 12; y++) for (let x = 0; x < 30; x++) if (t.get(x, y)) c.set(x, 14 - y + 1, t.get(x, y));
        const L = ramp(LIN, 0.2);
        c.row(3, 10, 26, L[2]);
        c.row(3, 10, 16, L[3]);
        c.row(2, 12, 25, L[1]);
        c.set(15, 2, L[0]);
        c.set(21, 2, L[0]);
        coin(c, 13, 1);
        coin(c, 19, 1);
      },
    });
  }

  /* ---------- deerstalker ---------- */
  {
    const BR = hex('#7a6a52'),
      GR = hex('#66666c'),
      RIB = ramp(hex('#5a3e30'), 0.2);
    const check = (c, T, Gy) => over(c, 0, 0, c.w - 1, c.h - 1, (x, y, p) => (idx(T, p) >= 0 && (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? Gy[idx(T, p)] : null));
    const bow = (c, x, y) => {
      c.rect(x - 3, y, x - 1, y + 2, RIB[2]);
      c.rect(x + 1, y, x + 3, y + 2, RIB[2]);
      c.set(x - 3, y, RIB[4]);
      c.set(x + 1, y, RIB[3]);
      c.set(x - 2, y + 1, RIB[0]);
      c.set(x + 2, y + 1, RIB[0]);
      c.rect(x, y + 1, x, y + 2, RIB[4]);
    };
    add('deerstalker-checked', {
      res: 3,
      w: 33,
      h: 18,
      need: 'side used sideUsed',
      u: [33, 24],
      su: [33, 24],
      f(c, used) {
        const T = ramp(BR, 0.25),
          Gy = ramp(GR, 0.25),
          P = ramp(mix(BR, 0.82), 0.25),
          Pg = ramp(mix(GR, 0.82), 0.25),
          F = ramp(mix(BR, 1.08), 0.25),
          Fg = ramp(mix(GR, 1.08), 0.25),
          top = used ? 2 : 5;
        if (used) {
          // the ear-flaps let down, their ties dangling
          c.rect(4, top + 6, 9, top + 15, F[2]);
          c.rect(23, top + 6, 28, top + 15, F[2]);
          c.row(top + 16, 5, 8, F[2]);
          c.row(top + 16, 24, 27, F[2]);
          relight(c, F, { hi: 2 });
          check(c, F, Fg);
          c.col(9, top + 9, top + 15, F[0]);
          c.col(23, top + 9, top + 15, F[0]);
          c.rect(6, top + 17, 7, top + 19, RIB[2]);
          c.rect(25, top + 17, 26, top + 19, RIB[2]);
          c.set(6, top + 17, RIB[4]);
          c.set(25, top + 17, RIB[4]);
          c.set(7, top + 19, RIB[0]);
          c.set(26, top + 19, RIB[0]);
        }
        // the front peak
        c.poly([[6, top + 7], [26, top + 7], [23, top + 10], [9, top + 10]], P[2]);
        relight(c, P, { lite: 0.1, hi: 2 });
        check(c, P, Pg);
        c.row(top + 10, 10, 22, P[0]);
        // the crown
        dome(c, 7, top, 25, top + 8, T[2], 2.2);
        relight(c, T, { hi: 0.75 });
        check(c, T, Gy);
        over(c, 7, top + 8, 25, top + 8, (x, y, p) => (idx(T, p) >= 0 || idx(Gy, p) >= 0 ? T[0] : null));
        if (!used) {
          // the flaps tied up over the crown: their edges, the ribbons, the bow
          c.line(9, top + 7, 12, top + 2, T[0]);
          c.line(23, top + 7, 20, top + 2, T[0]);
          c.line(10, top + 7, 13, top + 2, F[4]);
          c.line(12, top + 1, 15, top, RIB[2]);
          c.line(20, top + 1, 17, top, RIB[2]);
          bow(c, 16, 2);
        } else {
          c.rect(15, top, 17, top + 1, T[0]);
          c.set(15, top, F[4]);
          c.line(9, top + 7, 11, top + 3, T[0]);
          c.line(23, top + 7, 21, top + 3, T[0]);
        }
      },
      s(c, used) {
        const T = ramp(BR, 0.25),
          Gy = ramp(GR, 0.25),
          P = ramp(mix(BR, 0.82), 0.25),
          Pg = ramp(mix(GR, 0.82), 0.25),
          F = ramp(mix(BR, 1.1), 0.25),
          Fg = ramp(mix(GR, 1.1), 0.25),
          top = used ? 2 : 5;
        // a peak before and a peak behind
        c.poly([[2, top + 9], [9, top + 6], [9, top + 8], [4, top + 10], [2, top + 10]], P[2]);
        c.poly([[30, top + 9], [23, top + 6], [23, top + 8], [28, top + 10], [30, top + 10]], P[2]);
        relight(c, P, { hi: 2 });
        check(c, P, Pg);
        dome(c, 7, top, 25, top + 8, T[2], 2.2);
        relight(c, T, { hi: 0.75 });
        check(c, T, Gy);
        over(c, 7, top + 8, 25, top + 8, (x, y, p) => (idx(T, p) >= 0 || idx(Gy, p) >= 0 ? T[0] : null));
        if (!used) {
          // the flap buttoned up on this side
          dome(c, 11, top + 1, 21, top + 7, F[2], 2.4);
          relight(c, F, { hi: 2 });
          check(c, F, Fg);
          c.col(10, top + 4, top + 7, T[0]);
          c.col(22, top + 4, top + 7, T[0]);
          c.col(16, top - 1, top + 1, RIB[2]);
          bow(c, 16, 2);
        } else {
          c.rect(11, top + 5, 21, top + 15, F[2]);
          c.row(top + 16, 12, 20, F[2]);
          c.row(top + 17, 14, 18, F[2]);
          relight(c, F, { hi: 2 });
          check(c, F, Fg);
          c.col(10, top + 5, top + 8, T[0]);
          c.col(22, top + 5, top + 8, T[0]);
          c.row(top + 4, 11, 21, T[0]);
          c.rect(16, top + 17, 16, top + 19, RIB[2]);
          c.set(16, top + 17, RIB[4]);
          c.set(17, top + 19, RIB[2]);
          c.rect(15, top, 17, top, T[0]);
        }
      },
    });
  }

  /* ---------- net: a mesh of light threads on a dark see-through ground ---------- */
  const NETD = hex('#25232d');
  const mesh = (x, y, n = 4) => (x + y) % n === 0 || (((x - y) % n) + n) % n === 0;
  /** Fill what fn says is inside with net; fold(x) true = a darker fold where the threads go dull. */
  const netFill = (c, x0, y0, x1, y1, inside, line = NET, ground = NETD, n = 4) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) c.set(x, y, mesh(x, y, n) ? line : ground);
  };

  /* ---------- mourning hat ---------- */
  {
    const STRAW = hex('#3a3741'),
      RIBBON = ramp(hex('#4a4a5c'), 0.2);
    const hat = (c, side) => {
      const B = ramp(STRAW, 0.3),
        Cr = ramp(STRAW, 0.3);
      c.oval(3, 13, 26, 18, B[2]);
      relight(c, B, { lite: 0.15, hi: 0.7 });
      c.row(18, 9, 20, B[0]);
      // the plaited straw: rings round the brim
      over(c, 3, 15, 26, 15, (x, y, p) => (idx(B, p) > 0 && x % 2 ? B[idx(B, p) - 1] : null));
      over(c, 3, 17, 26, 17, (x, y, p) => (idx(B, p) > 0 && x % 2 === 0 ? B[idx(B, p) - 1] : null));
      dome(c, 8, 4, 21, 14, Cr[2], 3);
      relight(c, Cr, { hi: 0.7, lite: 0.25 });
      for (const y of [6, 8]) over(c, 8, y, 21, y, (x, y2, p) => (idx(Cr, p) > 0 && (x + y) % 2 ? Cr[idx(Cr, p) - 1] : null));
      // the ribbon and its bow
      remap(c, 8, 10, 21, 12, Cr, RIBBON, -1);
      over(c, 8, 10, 16, 10, (x, y, p) => (idx(RIBBON, p) >= 0 ? RIBBON[4] : null));
      const bx = side ? 13 : 18;
      c.rect(bx - 2, 9, bx + 2, 12, RIBBON[2]);
      c.set(bx - 2, 9, RIBBON[4]);
      c.set(bx + 1, 9, RIBBON[4]);
      c.rect(bx, 10, bx, 11, RIBBON[0]);
      c.set(bx - 2, 12, RIBBON[0]);
      c.set(bx + 2, 12, RIBBON[0]);
      c.col(bx - 1, 13, 14, RIBBON[1]);
      c.col(bx + 1, 13, 14, RIBBON[2]);
    };
    add('mourning-hat-veiled', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      u: [30, 30],
      su: [30, 30],
      f(c, used) {
        hat(c, false);
        if (!used) {
          // the veil gathered up along the brim in soft bunches
          netFill(c, 3, 12, 26, 16, (x, y) => ((x - 14.5) / 12.5) ** 2 + ((y - 14.2) / (1.6 + ((x + 1) % 6 < 3 ? 1 : 0.3))) ** 2 <= 1, NET, NETD, 3);
          for (let x = 5; x <= 24; x += 6) c.set(x, 13, hex('#7c7a88'));
        } else {
          // lowered: a curtain of net before the face
          netFill(c, 4, 14, 25, 27, (x, y) => y >= 14 + Math.round(1.5 * ((x - 14.5) / 11) ** 2 * -1 + 1.5) && y <= 26 + ((x + 2) % 6 < 3 ? 1 : 0) && Math.abs(x - 14.5) <= 10.5 + (y > 20 ? 0 : 0.5));
          over(c, 4, 15, 25, 27, (x, y, p) => (p === NET && (x === 9 || x === 15 || x === 21) ? hex('#3e3c48') : null));
          over(c, 4, 26, 25, 27, (x, y, p) => (p === NETD && !c.get(x, y + 1) ? NET : null));
          for (const [x, y] of [[7, 19], [12, 23], [18, 18], [23, 22], [13, 17], [19, 24]]) c.set(x, y, hex('#8a8896'));
        }
      },
      s(c, used) {
        hat(c, true);
        if (!used) {
          netFill(c, 2, 11, 13, 16, (x, y) => ((x - 7) / 5.5) ** 2 + ((y - 13.8) / (2 + (x % 5 < 2 ? 0.8 : 0))) ** 2 <= 1, NET, NETD, 3);
          c.set(4, 12, hex('#7c7a88'));
          c.set(9, 12, hex('#7c7a88'));
        } else {
          netFill(c, 2, 13, 13, 27, (x, y) => x >= 2 + (y < 16 ? 16 - y : 0) && x <= 12 - (y > 22 ? (y - 22) >> 1 : 0) && y <= 26 + (x % 5 < 2 ? 1 : 0));
          over(c, 2, 15, 13, 27, (x, y, p) => (p === NET && (x === 6 || x === 10) ? hex('#3e3c48') : null));
          for (const [x, y] of [[4, 19], [8, 23], [11, 18], [5, 25]]) c.set(x, y, hex('#8a8896'));
        }
      },
    });
  }

  /* ---------- sou'wester ---------- */
  {
    const Y = hex('#a8913e'),
      SALT = hex('#cfc8a8'),
      TIE = ramp(hex('#6e5c30'), 0.2);
    const salt = (c, x, y) => {
      c.row(y, x, x + 3, SALT);
      c.row(y + 1, x + 1, x + 4, SALT);
      c.set(x + 2, y + 1, mix(SALT, 0.85));
    };
    const tie = (c, x, y0, y1) => {
      c.col(x, y0, y1, TIE[2]);
      c.set(x, y0, TIE[3]);
      c.rect(x, y1 - 1, x + 1, y1, TIE[1]);
      c.set(x, y1 + 1, TIE[2]);
    };
    add('sou-wester-oilskin', {
      res: 3,
      w: 33,
      h: 18,
      need: 'side used sideUsed',
      u: [33, 27],
      su: [33, 24],
      f(c, used) {
        const Bk = ramp(mix(Y, 0.8), 0.25),
          B = ramp(Y, 0.25),
          Cr = ramp(Y, 0.25);
        // the long back brim, behind and wider
        c.oval(2, 7, 30, 13, Bk[2]);
        relight(c, Bk, { hi: 2, lite: 0.5 });
        // the short front brim, turned up
        c.oval(5, 10, 27, 15, B[2]);
        relight(c, B, { lite: 0.15, hi: 0.7 });
        c.row(15, 11, 21, B[0]);
        c.row(11, 9, 23, B[1]);
        // the crown in gores
        dome(c, 9, 2, 23, 11, Cr[2], 2.2);
        relight(c, Cr, { hi: 0.72 });
        c.line(16, 3, 16, 11, Cr[1]);
        c.line(15, 3, 11, 10, Cr[1]);
        c.line(17, 3, 21, 10, Cr[0]);
        c.line(14, 4, 11, 9, Cr[4]);
        c.rect(15, 2, 17, 2, Cr[1]);
        over(c, 9, 11, 23, 11, (x, y, p) => (idx(Cr, p) >= 0 ? Cr[0] : null));
        salt(c, 18, 6);
        salt(c, 6, 12);
        c.row(9, 25, 28, SALT);
        if (used) {
          tie(c, 6, 14, 22);
          tie(c, 26, 14, 20);
          drop(c, 12, 16, 2);
          drop(c, 20, 15, 1);
          drop(c, 16, 21, 3);
          drop(c, 29, 13, 2);
          drop(c, 3, 13, 1);
          c.set(13, 6, WATERL);
          c.set(21, 12, WATERL);
          c.set(10, 13, WATERL);
        }
      },
      s(c, used) {
        const B = ramp(Y, 0.25),
          Cr = ramp(Y, 0.25);
        // short brim before (left), long sloping brim behind
        c.poly([[2, 10], [8, 10], [20, 10], [30, 14], [30, 15], [26, 15], [16, 13], [6, 13], [2, 12]], B[2]);
        relight(c, B, { lite: 0.1, hi: 0.7 });
        c.line(17, 13, 26, 15, B[0]);
        c.row(13, 6, 16, B[0]);
        c.row(10, 2, 6, B[4]);
        dome(c, 5, 2, 20, 10, Cr[2], 2.2);
        relight(c, Cr, { hi: 0.72 });
        c.line(12, 3, 8, 9, Cr[1]);
        c.line(13, 3, 14, 10, Cr[1]);
        c.line(14, 3, 19, 9, Cr[0]);
        c.line(11, 4, 8, 8, Cr[4]);
        c.rect(12, 2, 14, 2, Cr[1]);
        over(c, 5, 10, 20, 10, (x, y, p) => (idx(Cr, p) >= 0 ? Cr[0] : null));
        salt(c, 14, 6);
        salt(c, 22, 12);
        if (used) {
          tie(c, 11, 13, 20);
          drop(c, 3, 13, 1);
          drop(c, 29, 16, 2);
          drop(c, 22, 15, 1);
          drop(c, 17, 18, 3);
          c.set(9, 6, WATERL);
          c.set(25, 12, WATERL);
        }
      },
    });
  }

  /* ---------- pith helmet ---------- */
  {
    const W = hex('#cfc8b2'),
      PUG = ramp(hex('#b0a88e'), 0.2),
      STAIN = hex('#a89878'),
      NETG = hex('#8a9080'),
      NETGD = hex('#4a5044'),
      LEATHER = hex('#6b4630');
    // cx: the middle of the crown; l, r: how far the brim runs out to the left and the right
    const helmet = (c, cx, l, r) => {
      const B = ramp(W, 0.2),
        Cr = ramp(W, 0.2);
      c.poly([[cx - 8, 12], [cx + 8, 12], [r, 16], [r, 18], [l, 18], [l, 16]], B[2]);
      c.clear(l, 16);
      c.clear(r, 16);
      relight(c, B, { lite: 0.1, hi: 0.8 });
      over(c, l, 18, r, 18, (x, y, p) => (idx(B, p) >= 0 ? B[0] : null));
      over(c, l, 17, r, 17, (x, y, p) => (idx(B, p) >= 0 && x > cx + 2 ? B[1] : null));
      dome(c, cx - 8, 3, cx + 8, 13, Cr[2], 2.1);
      relight(c, Cr, { hi: 0.74 });
      // cloth seams, the vent on top
      c.line(cx, 4, cx, 10, Cr[1]);
      c.line(cx - 2, 4, cx - 6, 10, Cr[1]);
      c.line(cx + 2, 4, cx + 6, 10, Cr[0]);
      c.rect(cx - 1, 2, cx + 1, 3, hex('#8f8a7a'));
      c.set(cx - 1, 2, hex('#b4ae9c'));
      c.set(cx + 1, 3, hex('#6c685c'));
      // the folded pugaree
      remap(c, cx - 9, 11, cx + 9, 13, Cr, PUG);
      over(c, cx - 9, 12, cx + 9, 12, (x, y, p) => (idx(PUG, p) > 0 ? PUG[idx(PUG, p) - 1] : null));
      over(c, cx - 9, 11, cx + 2, 11, (x, y, p) => (idx(PUG, p) >= 0 ? PUG[4] : null));
      // the strap laid over the front brim, and the stains of years
      over(c, cx - 8, 14, cx + 8, 14, () => LEATHER);
      c.set(cx - 3, 14, C.brass);
      c.set(cx - 2, 14, C.gold);
      c.set(cx - 8, 14, mix(LEATHER, 1.3));
      c.row(6, cx + 2, cx + 4, STAIN);
      c.row(7, cx + 1, cx + 4, STAIN);
      c.set(cx + 3, 8, STAIN);
      c.row(16, l + 4, l + 7, STAIN);
      c.row(17, l + 5, l + 9, STAIN);
    };
    const netOver = (c, cx, l, r) => {
      // the net lies over the helmet, is tied round the band and hangs to a gathered knot
      over(c, 0, 0, 32, 18, (x, y, p) => (mesh(x, y, 3) ? blend(p, NETG, 0.7) : blend(p, NETG, 0.12)));
      over(c, cx - 9, 12, cx + 9, 12, () => hex('#5a5e50'));
      const m = (l + r) >> 1;
      netFill(c, l, 19, r, 30, (x, y) => Math.abs(x - m - 0.5) <= (r - l) / 2 - (y - 19) * 0.25 - Math.max(0, (y - 27) * 2.6), NETG, NETGD, 3);
      over(c, l, 19, r, 30, (x, y, p) => (p === NETG && Math.abs(x - m) % 6 === 3 ? hex('#5e6456') : null));
      c.rect(m - 2, 30, m + 3, 31, hex('#6c7264'));
      c.row(30, m - 2, m, NETG);
      c.rect(m - 1, 32, m + 2, 33, NETGD);
      c.set(m - 1, 32, NETG);
      c.set(m + 1, 33, NETG);
    };
    add('pith-helmet', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      u: [33, 36],
      su: [33, 36],
      f(c, used) {
        helmet(c, 16, 2, 30);
        if (used) netOver(c, 16, 3, 29);
      },
      s(c, used) {
        helmet(c, 12, 2, 30);
        if (used) netOver(c, 12, 3, 29);
      },
    });
  }

  /* ---------- tin helmet ---------- */
  {
    const OL = hex('#5e6448'),
      STRAP = ramp(hex('#6a5238'), 0.2);
    const chip = (c, x, y, big) => {
      c.set(x, y, C.rust);
      c.set(x + 1, y, hex('#a8623a'));
      if (big) {
        c.set(x, y + 1, hex('#4a2c1e'));
        c.set(x + 1, y + 1, C.rust);
        c.set(x + 2, y, C.rust);
      }
    };
    const helmet = (c, side, used) => {
      const B = ramp(OL, 0.25),
        Cr = ramp(OL, 0.25);
      c.oval(2, 8, 30, 12, B[2]);
      relight(c, B, { lite: 0.2, hi: 0.72 });
      // the rolled rim
      over(c, 2, 11, 30, 12, (x, y, p) => (idx(B, p) >= 0 && !c.get(x, y + 1) ? B[0] : null));
      over(c, 2, 10, 30, 11, (x, y, p) => (idx(B, p) >= 1 && c.get(x, y + 1) === B[0] && x < 20 ? B[4] : null));
      dome(c, side ? 6 : 8, 2, side ? 26 : 24, 9, Cr[2], 2);
      relight(c, Cr, { hi: 0.7, lite: 0.25 });
      over(c, 6, 9, 26, 9, (x, y, p) => (idx(Cr, p) >= 0 ? Cr[0] : null));
      c.row(3, 12, 15, Cr[4]);
      chip(c, 19, 5, true);
      chip(c, 25, 10);
      c.set(10, 7, C.rust);
      c.set(6, 10, hex('#4a2c1e'));
      c.set(7, 10, C.rust);
      if (side) {
        // the lug of the chinstrap, riveted on
        c.rect(15, 8, 17, 9, STRAP[1]);
        c.set(16, 8, C.steel);
      }
      if (!used) {
        // the chinstrap pulled up over the brim
        if (side) {
          c.line(15, 9, 5, 10, STRAP[2]);
          c.line(4, 10, 3, 9, STRAP[3]);
          c.set(9, 10, C.steel);
        } else {
          over(c, 7, 10, 25, 10, () => STRAP[2]);
          over(c, 7, 10, 12, 10, () => STRAP[3]);
          c.set(8, 9, STRAP[2]);
          c.set(24, 9, STRAP[1]);
          c.rect(14, 10, 15, 10, C.steel);
        }
        return;
      }
      // the bullet's dent: a black hole, bright torn steel, cracks in the paint
      const hx = side ? 12 : 14;
      c.rect(hx, 4, hx + 2, 6, hex('#14131a'));
      c.set(hx + 1, 3, hex('#14131a'));
      c.set(hx - 1, 5, hex('#14131a'));
      c.set(hx, 3, hex('#b0b4a0'));
      c.set(hx - 1, 4, hex('#b0b4a0'));
      c.set(hx + 3, 6, hex('#8b8e80'));
      c.set(hx + 2, 7, hex('#b0b4a0'));
      c.line(hx + 3, 4, hx + 5, 3, Cr[0]);
      c.line(hx - 1, 6, hx - 3, 8, Cr[0]);
      c.line(hx + 1, 7, hx + 1, 8, Cr[0]);
      c.set(hx + 3, 3, C.rust);
      // the strap broken: two ends hanging
      if (side) {
        c.col(16, 10, 17, STRAP[2]);
        c.col(17, 10, 15, STRAP[1]);
        c.set(16, 18, STRAP[1]);
        c.set(16, 13, C.steel);
      } else {
        c.col(6, 12, 15, STRAP[2]);
        c.col(7, 12, 16, STRAP[1]);
        c.rect(7, 16, 8, 18, STRAP[2]);
        c.set(9, 18, STRAP[1]);
        c.set(6, 12, STRAP[3]);
        c.rect(6, 14, 7, 14, C.steel);
        c.col(25, 12, 15, STRAP[2]);
        c.col(26, 12, 14, STRAP[1]);
        c.set(25, 16, STRAP[0]);
      }
    };
    add('brodie-helmet-tin', {
      res: 3,
      w: 33,
      h: 15,
      need: 'side used sideUsed',
      u: [33, 21],
      su: [33, 21],
      f: (c, used) => helmet(c, false, used),
      s: (c, used) => helmet(c, true, used),
    });
  }

  /* ---------- nurse's cap ---------- */
  {
    const W = hex('#d8d4c6'),
      INK = hex('#2a2830'),
      SMUDGE = hex('#a03028');
    const starch = () => {
      const R = ramp(W, 0.1);
      R[0] = hex('#8f8c88');
      R[1] = hex('#b0ab9c');
      R[4] = hex('#f0ece0');
      R[3] = hex('#e4dfd0');
      return R;
    };
    const smudge = (c, x, y) => {
      c.rect(x, y, x + 2, y + 1, SMUDGE);
      c.set(x + 3, y + 1, SMUDGE);
      c.set(x + 1, y + 2, hex('#b85a4e'));
      c.set(x - 1, y, hex('#b85a4e'));
      c.set(x + 3, y, hex('#c98478'));
      c.set(x + 1, y, hex('#7c1d1d'));
    };
    add('nurse-cap-starched', {
      res: 3,
      w: 24,
      h: 18,
      sw: 18,
      need: 'side used sideUsed',
      f(c, used) {
        const Wg = starch(),
          Bd = starch();
        // the two wings, folded back
        c.poly([[5, 10], [2, 4], [4, 2], [9, 2], [11, 5], [12, 5], [14, 2], [19, 2], [21, 4], [18, 10]], Wg[2]);
        relight(c, Wg, { hi: 0.6, lite: 0.2 });
        c.line(11, 6, 6, 3, Wg[1]);
        c.line(12, 6, 17, 3, Wg[0]);
        c.line(11, 6, 11, 9, Wg[1]);
        c.line(3, 4, 6, 9, Wg[4]);
        c.line(19, 3, 20, 5, Wg[0]);
        // the turned-up band with its black stripe
        c.rect(3, 9, 20, 15, Bd[2]);
        c.clear(3, 15);
        c.clear(20, 15);
        relight(c, Bd, { hi: 0.7, lite: 0.3 });
        c.row(9, 3, 20, Bd[4]);
        c.row(15, 4, 19, Bd[0]);
        c.rect(3, 11, 20, 12, INK);
        c.row(11, 3, 12, hex('#45434e'));
        c.col(11, 13, 14, Bd[1]);
        // the pin
        c.row(10, 15, 18, C.brass);
        c.set(18, 10, C.gold);
        c.set(19, 10, hex('#e0c66a'));
        if (used) smudge(c, 6, 5);
      },
      s(c, used) {
        const Wg = starch(),
          Bd = starch();
        // from the side: one stiff wing sweeping back, like folded paper
        c.poly([[4, 10], [3, 5], [6, 2], [13, 2], [15, 5], [12, 10]], Wg[2]);
        relight(c, Wg, { hi: 0.6, lite: 0.2 });
        c.line(5, 9, 12, 3, Wg[1]);
        c.line(4, 6, 6, 3, Wg[4]);
        c.line(13, 4, 11, 9, Wg[0]);
        c.poly([[2, 9], [12, 9], [14, 15], [3, 15]], Bd[2]);
        relight(c, Bd, { hi: 0.7, lite: 0.3 });
        c.row(9, 2, 12, Bd[4]);
        c.row(15, 4, 13, Bd[0]);
        over(c, 2, 11, 14, 12, () => INK);
        over(c, 2, 11, 7, 11, () => hex('#45434e'));
        c.row(10, 7, 10, C.brass);
        c.set(10, 10, C.gold);
        c.set(11, 10, hex('#e0c66a'));
        if (used) smudge(c, 7, 5);
      },
    });
  }

  /* ---------- poke bonnet ---------- */
  {
    const ST = hex('#b09a62'),
      HOLLOW = hex('#3a3028'),
      RIB = hex('#6f8494');
    const plait = (c, S) => weave(c, 0, 0, c.w - 1, c.h - 1, S, (x, y) => (x + y * 2) % 4 === 0);
    const bowUnder = (c, x, y, R) => {
      // a bow with two loops and two tails
      c.rect(x - 5, y - 1, x - 1, y + 2, R[2]);
      c.rect(x + 1, y - 1, x + 5, y + 2, R[2]);
      c.clear(x - 5, y - 1);
      c.clear(x + 5, y + 2);
      c.row(y - 1, x - 4, x - 2, R[4]);
      c.row(y - 1, x + 1, x + 3, R[3]);
      c.set(x - 3, y + 1, R[0]);
      c.set(x + 3, y + 1, R[0]);
      c.row(y + 2, x - 5, x - 1, R[1]);
      c.row(y + 2, x + 1, x + 4, R[1]);
      c.rect(x - 1, y - 1, x + 1, y + 2, R[3]);
      c.set(x, y, R[4]);
      c.set(x + 1, y + 2, R[1]);
      c.line(x - 1, y + 3, x - 3, y + 7, R[2]);
      c.line(x - 2, y + 3, x - 4, y + 7, R[3]);
      c.line(x + 1, y + 3, x + 2, y + 6, R[1]);
      c.line(x + 2, y + 3, x + 3, y + 6, R[2]);
    };
    add('poke-bonnet-ribboned', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      u: [30, 36],
      su: [30, 33],
      f(c, used) {
        const S = ramp(ST, 0.25),
          In = ramp(mix(ST, 0.72), 0.3),
          R = ramp(RIB, 0.2),
          R2 = ramp(RIB, 0.2);
        // the ribbons, behind
        if (!used) {
          tube(c, [[6, 16], [4, 19], [2.5, 21]], 1.2, 1, R[2]);
          tube(c, [[23, 16], [26, 18], [26.5, 21]], 1.2, 1, R[2]);
          c.row(21, 2, 6, R[2]);
          c.row(21, 23, 27, R[2]);
        } else {
          tube(c, [[6, 17], [8, 23], [13, 27]], 1.2, 1, R[2]);
          tube(c, [[23, 17], [21, 23], [16, 27]], 1.2, 1, R[2]);
        }
        relight(c, R, { hi: 0.6 });
        // the deep brim, seen into
        c.oval(4, 2, 25, 21, S[2]);
        c.rect(6, 19, 23, 21, S[2]);
        relight(c, S, { hi: 0.72 });
        plait(c, S);
        c.oval(6, 4, 23, 20, In[2]);
        c.rect(8, 19, 21, 21, In[2]);
        relight(c, In, { lx: -0.4, ly: -0.75, hi: 2 });
        plait(c, In);
        c.oval(8, 7, 21, 21, HOLLOW);
        c.rect(9, 19, 20, 21, HOLLOW);
        c.oval(10, 10, 19, 21, hex('#241e1c'));
        c.rect(11, 19, 18, 21, hex('#241e1c'));
        // a ribbon rosette on the brim
        c.rect(19, 3, 22, 6, R2[2]);
        c.set(19, 3, R2[4]);
        c.set(20, 4, R2[0]);
        c.set(22, 6, R2[1]);
        c.set(21, 5, R2[3]);
        if (used) bowUnder(c, 14, 27, R2);
      },
      s(c, used) {
        const S = ramp(ST, 0.25),
          Cr = ramp(mix(ST, 0.92), 0.25),
          R = ramp(RIB, 0.2),
          R2 = ramp(RIB, 0.2);
        // the crown at the back, a frill of silk at the nape
        c.poly([[15, 6], [23, 6], [27, 9], [27, 17], [24, 19], [15, 19]], Cr[2]);
        relight(c, Cr, { hi: 0.75 });
        weave(c, 15, 6, 27, 19, Cr, (x, y) => y % 2 === 0 && x % 2 === 0);
        c.poly([[19, 19], [27, 18], [27, 21], [20, 21]], R2[2]);
        relight(c, R2, { hi: 2 });
        c.col(22, 19, 21, R2[0]);
        c.col(25, 19, 21, R2[0]);
        // the brim: a scoop reaching far before the face
        c.poly([[16, 5], [9, 2], [4, 2], [2, 6], [2, 17], [4, 21], [9, 21], [16, 19]], S[2]);
        relight(c, S, { hi: 0.72 });
        for (const x0 of [5, 8, 11, 14]) over(c, x0, 2, x0, 21, (x, y, p) => (idx(S, p) > 0 && y % 2 ? S[idx(S, p) - 1] : null));
        c.col(2, 7, 16, S[4]);
        c.col(3, 4, 19, hex('#3a3028'));
        // the ribbon round the crown, and its end
        c.rect(15, 5, 17, 19, R[2]);
        relight(c, R, { hi: 0.7 });
        c.col(15, 6, 18, R[4]);
        if (!used) {
          c.line(16, 20, 18, 21, R[2]);
          c.line(15, 20, 13, 21, R[3]);
          c.row(21, 10, 13, R[2]);
        } else {
          c.line(16, 20, 13, 25, R[2]);
          c.line(15, 20, 12, 25, R[3]);
          bowUnder(c, 11, 24, R2);
        }
      },
    });
  }

  /* ---------- nightcap ---------- */
  {
    const W = hex('#d2caae'),
      TAS = ramp(hex('#b09a62'), 0.2);
    const tassel = (c, x, y, dx = 0) => {
      c.rect(x, y, x + 1, y + 1, TAS[1]);
      c.set(x, y, TAS[3]);
      for (let j = 2; j <= 6; j++) {
        const o = Math.round((dx * (j - 2)) / 4);
        c.set(x - 1 + o, y + j, j < 6 ? TAS[3] : null);
        c.set(x + o, y + j, TAS[2]);
        c.set(x + 1 + o, y + j, TAS[j % 2 ? 1 : 2]);
        c.set(x + 2 + o, y + j, j > 2 && j < 6 ? TAS[1] : null);
      }
    };
    const cap = (c, cuffX0, cuffX1, path, tip) => {
      const B = ramp(W, 0.12),
        Cf = ramp(mix(W, 0.95), 0.12);
      B[0] = hex('#8a8474');
      B[1] = hex('#b0a88e');
      tube(c, path, (cuffX1 - cuffX0) / 2 - 0.5, 1.2, B[2]);
      c.clearRect(0, 16, c.w - 1, c.h - 1);
      relight(c, B, { hi: 0.7, lite: 0.25 });
      // the knitted cuff
      c.rect(cuffX0, 16, cuffX1, 21, Cf[2]);
      c.clear(cuffX0, 21);
      c.clear(cuffX1, 21);
      relight(c, Cf, { hi: 0.8 });
      over(c, cuffX0, 17, cuffX1, 20, (x, y, p) => (idx(Cf, p) > 0 && x % 2 ? Cf[idx(Cf, p) - 1] : null));
      c.row(16, cuffX0, cuffX1 - 3, Cf[4]);
      c.row(21, cuffX0 + 1, cuffX1 - 1, hex('#8a8474'));
      return B;
    };
    add('nightcap-tasselled', {
      res: 3,
      w: 30,
      h: 24,
      sw: 21,
      need: 'side used sideUsed',
      f(c, used) {
        if (!used) {
          const B = cap(c, 2, 15, [[8.5, 16], [9.5, 10], [13, 5.5], [19, 5], [23, 8], [25, 12.5]]);
          c.line(12, 9, 15, 11, B[1]);
          c.line(13, 8, 16, 9, B[1]);
          c.line(6, 13, 10, 14, B[1]);
          c.line(20, 6, 22, 8, B[4]);
          tassel(c, 25, 13);
        } else {
          const B = cap(c, 2, 15, [[8.5, 16], [9.5, 10], [13, 6.5], [18, 7], [22, 5], [24.5, 2.5]]);
          c.line(12, 10, 15, 11, B[1]);
          c.line(6, 13, 10, 14, B[1]);
          c.line(17, 9, 20, 8, B[1]);
          // the tassel flung out on the draught
          c.rect(25, 2, 26, 3, TAS[1]);
          c.set(25, 2, TAS[3]);
          c.row(4, 26, 27, TAS[2]);
          c.row(5, 26, 27, TAS[3]);
          c.row(6, 27, 27, TAS[1]);
          c.set(27, 3, TAS[2]);
        }
      },
      s(c, used) {
        if (!used) {
          const B = cap(c, 3, 15, [[9, 16], [9.5, 10], [11, 5.5], [14, 5], [16, 8]]);
          c.line(8, 11, 12, 12, B[1]);
          c.line(6, 13, 10, 14, B[1]);
          tassel(c, 15, 9);
        } else {
          const B = cap(c, 3, 15, [[9, 16], [9.5, 10], [11, 6], [14, 5], [15.5, 2.5]]);
          c.line(8, 11, 12, 12, B[1]);
          c.line(6, 13, 10, 14, B[1]);
          c.rect(16, 2, 17, 3, TAS[1]);
          c.set(16, 2, TAS[3]);
          c.row(4, 17, 18, TAS[2]);
          c.row(5, 17, 18, TAS[3]);
          c.set(18, 6, TAS[1]);
        }
      },
    });
  }

  /* ---------- headscarf ---------- */
  {
    const RU = hex('#9a5a3a'),
      CREAM = hex('#cdbf9c'),
      CREAMD = hex('#a89a7a');
    const HORSE = ['..XX............', '.XXXX...........', 'XXXXXX.........X', 'XX.XXXXXXXXXXXXX', '....XXXXXXXXXXX.', '....XXXXXXXXXX.X', '....XXXXXXXXXX.X', '....XX.X..XX.X..', '....X..X..X..X..', '...XX.XX.XX.XX..'],
      STIRRUP = ['..X..', '.XXX.', 'X...X', 'X...X', 'XXXXX'];
    const motif = (c, rows, x, y, col) => rows.forEach((l, j) => [...l].forEach((ch, i) => ch === 'X' && c.set(x + i, y + j, col)));
    const flat = (c) => {
      const R = ramp(RU, 0.2);
      c.rect(2, 2, 30, 30, R[2]);
      // hem, a cream border, a fine line inside it
      c.frame(2, 2, 30, 30, R[1]);
      c.frame(4, 4, 28, 28, CREAM);
      c.frame(5, 5, 27, 27, CREAM);
      c.frame(7, 7, 25, 25, R[1]);
      for (let i = 6; i <= 26; i += 4) {
        c.set(i, 5, R[2]);
        c.set(i, 27, R[2]);
        c.set(5, i, R[2]);
        c.set(27, i, R[2]);
      }
      motif(c, HORSE, 9, 14, CREAM);
      c.set(10, 16, R[0]);
      motif(c, STIRRUP, 9, 8, CREAMD);
      motif(c, STIRRUP, 19, 8, CREAMD);
      motif(c, STIRRUP, 14, 8, CREAM);
      // the creases of its folding, lit along the upper side
      over(c, 2, 16, 30, 16, (x, y, p) => (p === R[2] ? R[1] : p === CREAM ? CREAMD : null));
      over(c, 16, 2, 16, 30, (x, y, p) => (p === R[2] ? R[1] : p === CREAM ? CREAMD : null));
      over(c, 2, 15, 30, 15, (x, y, p) => (p === R[2] ? R[3] : null));
      over(c, 15, 2, 15, 30, (x, y, p) => (p === R[2] ? R[3] : null));
      over(c, 2, 2, 30, 30, (x, y, p) => (p === R[2] && x + y > 44 ? R[1] : null));
    };
    add('headscarf-knotted-print', {
      res: 3,
      w: 27,
      h: 24,
      sw: 18,
      need: 'side used sideUsed',
      u: [33, 33],
      su: [21, 33],
      f(c, used) {
        if (used) return flat(c);
        const R = ramp(RU, 0.2),
          Kn = ramp(mix(RU, 0.85), 0.2);
        // the tails below the knot
        c.poly([[11, 18], [5, 20], [5, 21], [10, 21], [13, 19]], Kn[2]);
        c.poly([[15, 18], [21, 20], [21, 21], [16, 21], [13, 19]], Kn[2]);
        relight(c, Kn, { hi: 2 });
        c.row(21, 5, 9, CREAM);
        c.row(21, 17, 21, CREAMD);
        // the hood of the scarf
        dome(c, 3, 2, 23, 12, R[2], 2);
        c.poly([[3, 12], [23, 12], [16, 18], [10, 18]], R[2]);
        relight(c, R, { hi: 0.72 });
        // the cream border along the edges that framed the face
        c.line(4, 13, 10, 18, CREAM);
        c.line(5, 13, 11, 18, CREAM);
        c.line(22, 13, 16, 18, CREAMD);
        c.line(21, 13, 15, 18, CREAMD);
        // the print: stirrups and dots
        motif(c, STIRRUP, 7, 5, CREAM);
        motif(c, STIRRUP, 15, 4, CREAMD);
        c.set(12, 4, CREAM);
        c.set(20, 9, CREAMD);
        c.set(13, 11, CREAM);
        c.set(5, 10, CREAM);
        // folds running into the knot
        c.line(12, 13, 9, 7, R[1]);
        c.line(14, 13, 17, 9, R[0]);
        c.line(13, 14, 13, 10, R[1]);
        c.rect(11, 16, 15, 19, R[2]);
        c.row(16, 11, 14, R[4]);
        c.row(19, 12, 15, R[0]);
        c.col(15, 17, 18, R[1]);
        c.set(13, 17, R[1]);
        c.set(12, 18, CREAM);
      },
      s(c, used) {
        if (used) {
          // the spread square seen aslant
          const t = canvas(33, 33);
          flat(t);
          for (let y = 2; y <= 30; y++)
            for (let x = 2; x <= 18; x++) {
              const u = (x - 2) / 16,
                v = (y - 4 - Math.round((u - 0.5) * 4)) / 24;
              if (v >= 0 && v <= 1) c.set(x, y, t.get(2 + Math.round(u * 28), 2 + Math.round(v * 28)));
            }
          return;
        }
        const R = ramp(RU, 0.2),
          Kn = ramp(mix(RU, 0.85), 0.2);
        // the point of the scarf hanging at the back, the knot under the chin
        c.poly([[10, 12], [15, 13], [15, 18], [12, 15]], Kn[2]);
        c.poly([[5, 18], [3, 21], [7, 21], [8, 19]], Kn[2]);
        relight(c, Kn, { hi: 2 });
        c.row(21, 3, 6, CREAM);
        c.line(14, 14, 15, 17, CREAMD);
        dome(c, 4, 2, 14, 12, R[2], 2);
        c.poly([[4, 12], [14, 12], [9, 18], [5, 18]], R[2]);
        relight(c, R, { hi: 0.72 });
        c.line(4, 13, 6, 17, CREAM);
        c.line(5, 13, 7, 17, CREAM);
        motif(c, STIRRUP, 7, 4, CREAM);
        c.set(12, 9, CREAMD);
        c.set(6, 10, CREAM);
        c.line(9, 13, 11, 8, R[0]);
        c.rect(5, 16, 8, 19, R[2]);
        c.row(16, 5, 7, R[4]);
        c.row(19, 6, 8, R[0]);
        c.set(7, 17, R[1]);
      },
    });
  }

  /* ---------- beret ---------- */
  {
    const BASE = hex('#3b3843'),
      BIND = hex('#1e1c24');
    const moth = (c, x, y, F) => {
      c.set(x, y, hex('#15131a'));
      c.set(x + 1, y + 1, F[4]);
    };
    const disc = (c, y0, sag) => {
      const F = ramp(BASE, 0.3);
      F[3] = hex('#55525f');
      F[4] = hex('#6c6976');
      c.oval(2, y0, 24, 12, F[2]);
      if (sag) c.poly([[2, 9], [9, y0 - 1], [18, y0], [24, 10], [20, 12], [5, 12]], F[2]);
      relight(c, F, { hi: 0.7, lite: 0.25 });
      // the bound edge showing below, soft creases, the stalk
      over(c, 2, 11, 24, 12, (x, y, p) => (idx(F, p) >= 0 && !c.get(x, y + 1) ? BIND : null));
      over(c, 5, 11, 21, 11, (x, y, p) => (idx(F, p) >= 0 && c.get(x, y + 1) === BIND ? F[0] : null));
      c.line(8, y0 + 3, 12, y0 + 2, F[1]);
      c.line(15, y0 + 4, 20, y0 + 3, F[1]);
      c.line(9, y0 + 4, 12, y0 + 3, F[4]);
      const sx = sag ? 12 : 13;
      c.rect(sx, y0 - 2, sx + 1, y0, F[2]);
      c.set(sx, y0 - 2, F[4]);
      c.set(sx + 1, y0, F[0]);
      moth(c, 18, y0 + 5, F);
      moth(c, 6, y0 + 5, F);
      return F;
    };
    const badge = (c, x, y) => {
      c.rect(x, y, x + 2, y + 2, hex('#a03028'));
      c.set(x, y, hex('#d06a58'));
      c.set(x + 2, y + 2, hex('#6e1d1d'));
      c.set(x + 1, y + 1, C.gold);
    };
    // as worn, tilted: the band level, the felt pulled over to one side
    const worn = (c, pts, b0, b1, bx, by) => {
      const F = ramp(BASE, 0.3);
      F[3] = hex('#55525f');
      F[4] = hex('#6c6976');
      c.poly(pts, F[2]);
      relight(c, F, { hi: 0.7, lite: 0.25 });
      c.rect(b0, 16, b1, 18, BIND);
      c.row(16, b0, b1 - 4, hex('#3a3842'));
      over(c, b0 - 3, 15, b1 + 4, 15, (x, y, p) => (idx(F, p) >= 0 ? F[0] : null));
      c.line(b0 + 2, 8, b0 + 6, 6, F[1]);
      c.line(b0 + 3, 9, b0 + 7, 7, F[4]);
      c.line(b1 - 4, 11, b1 + 1, 9, F[1]);
      c.rect(13, 1, 14, 3, F[2]);
      c.set(13, 1, F[4]);
      moth(c, b1 - 2, 6, F);
      badge(c, bx, by);
    };
    add('beret-black-felt', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      u: [27, 21],
      su: [27, 21],
      f(c, used) {
        if (!used) return disc(c, 4, false);
        worn(c, [[7, 16], [3, 12], [3, 7], [8, 3], [16, 3], [22, 6], [24, 11], [21, 16]], 7, 19, 6, 12);
      },
      s(c, used) {
        if (!used) return disc(c, 6, true);
        worn(c, [[9, 16], [6, 11], [8, 6], [14, 3], [21, 4], [24, 8], [25, 13], [19, 16]], 9, 19, 9, 12);
      },
    });
  }

  /* ---------- balaclava ---------- */
  {
    const GK = hex('#7e7c80'),
      DARK = hex('#26242c'),
      PATCH = hex('#8a7a5e');
    const knit = (c, G) => {
      weave(c, 0, 0, c.w - 1, c.h - 1, G, (x, y) => y % 3 === 0 && x % 4 !== 0);
    };
    const darn = (c, x, y) => {
      c.rect(x, y, x + 3, y + 3, PATCH);
      c.row(y, x, x + 3, mix(PATCH, 1.2));
      for (const [i, j] of [[0, 1], [2, 1], [1, 2], [3, 2], [0, 3], [2, 3]]) c.set(x + i, y + j, mix(PATCH, 0.7));
      c.set(x - 1, y + 1, mix(PATCH, 0.7));
      c.set(x + 4, y + 2, mix(PATCH, 0.7));
    };
    add('balaclava-knitted', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      u: [24, 27],
      su: [24, 27],
      f(c, used) {
        const G = ramp(GK, 0.25);
        if (!used) {
          dome(c, 3, 2, 17, 10, G[2], 2.2);
          c.rect(3, 10, 17, 15, G[2]);
          c.poly([[3, 15], [17, 15], [15, 18], [16, 21], [4, 21], [5, 18]], G[2]);
          relight(c, G, { hi: 0.75 });
          knit(c, G);
          // the face opening, its ribbed edge
          c.oval(5, 5, 15, 14, G[1]);
          c.oval(6, 6, 14, 13, DARK);
          c.row(6, 8, 12, hex('#15131a'));
          c.row(7, 7, 13, hex('#15131a'));
          c.line(7, 13, 13, 13, hex('#3a3842'));
          c.set(5, 8, G[4]);
          c.set(6, 6, G[4]);
          // the ribbed neck
          over(c, 4, 17, 16, 21, (x, y, p) => (idx(G, p) > 0 && x % 2 ? G[Math.max(0, idx(G, p) - 1)] : null));
          c.row(16, 5, 15, G[1]);
          darn(c, 11, 16);
        } else {
          // stretched over nothing: only a slit for the eyes
          dome(c, 4, 2, 19, 11, G[2], 2.1);
          c.rect(4, 11, 19, 17, G[2]);
          c.poly([[4, 17], [19, 17], [17, 20], [18, 24], [5, 24], [6, 20]], G[2]);
          relight(c, G, { hi: 0.75 });
          knit(c, G);
          c.oval(6, 8, 17, 12, G[1]);
          c.oval(7, 9, 16, 11, hex('#15131a'));
          c.row(11, 9, 14, DARK);
          c.set(6, 9, G[4]);
          c.set(8, 8, G[4]);
          // the knit pulled taut round it
          c.line(5, 6, 7, 8, G[1]);
          c.line(18, 6, 16, 8, G[1]);
          c.line(5, 14, 7, 12, G[1]);
          c.line(18, 14, 16, 12, G[0]);
          over(c, 5, 20, 18, 24, (x, y, p) => (idx(G, p) > 0 && x % 2 ? G[Math.max(0, idx(G, p) - 1)] : null));
          c.row(19, 6, 17, G[1]);
          darn(c, 12, 15);
        }
      },
      s(c, used) {
        const G = ramp(GK, 0.25);
        if (!used) {
          dome(c, 3, 2, 17, 10, G[2], 2.1);
          c.rect(3, 10, 17, 14, G[2]);
          c.poly([[4, 14], [17, 14], [15, 18], [16, 21], [6, 21], [7, 18]], G[2]);
          relight(c, G, { hi: 0.75 });
          knit(c, G);
          // the opening seen from the side: a dark bite at the front
          c.oval(1, 5, 8, 14, G[1]);
          c.oval(0, 6, 7, 13, DARK);
          c.clearRect(0, 0, 1, 23);
          c.set(4, 5, G[4]);
          over(c, 6, 17, 16, 21, (x, y, p) => (idx(G, p) > 0 && x % 2 ? G[Math.max(0, idx(G, p) - 1)] : null));
          c.row(16, 7, 15, G[1]);
          darn(c, 11, 11);
        } else {
          dome(c, 4, 2, 20, 11, G[2], 2.1);
          c.rect(4, 11, 20, 16, G[2]);
          c.poly([[5, 16], [20, 16], [18, 20], [19, 24], [8, 24], [9, 20]], G[2]);
          relight(c, G, { hi: 0.75 });
          knit(c, G);
          c.oval(2, 8, 9, 12, G[1]);
          c.oval(1, 9, 8, 11, hex('#15131a'));
          c.clearRect(0, 0, 1, 26);
          c.set(5, 8, G[4]);
          c.line(10, 7, 12, 5, G[1]);
          c.line(10, 13, 12, 15, G[1]);
          over(c, 8, 20, 19, 24, (x, y, p) => (idx(G, p) > 0 && x % 2 ? G[Math.max(0, idx(G, p) - 1)] : null));
          c.row(19, 9, 18, G[1]);
          darn(c, 13, 12);
        }
      },
    });
  }

  /* ---------- coif ---------- */
  {
    const LN = hex('#c2b89c'),
      INSIDE = hex('#4a4438'),
      SWEAT = hex('#b0a070');
    const lin = () => {
      const R = ramp(LN, 0.12);
      R[0] = hex('#7c745e');
      R[1] = hex('#a0977c');
      return R;
    };
    const tieDown = (c, x, y0, y1, sway, T) => {
      for (let y = y0; y <= y1; y++) {
        const o = Math.round(Math.sin((y - y0) / 2.2) * sway);
        c.set(x + o, y, T[3]);
        c.set(x + o + 1, y, T[1]);
      }
    };
    const smallBow = (c, x, y, T) => {
      c.rect(x - 4, y - 1, x - 1, y + 1, T[2]);
      c.rect(x + 1, y - 1, x + 4, y + 1, T[2]);
      c.row(y - 1, x - 4, x - 2, T[4]);
      c.row(y + 1, x - 3, x - 1, T[1]);
      c.row(y + 1, x + 1, x + 4, T[1]);
      c.rect(x, y - 1, x, y + 1, T[1]);
      c.line(x - 1, y + 2, x - 3, y + 7, T[3]);
      c.line(x, y + 2, x - 2, y + 7, T[1]);
      c.line(x + 1, y + 2, x + 3, y + 6, T[2]);
      c.line(x + 2, y + 2, x + 4, y + 6, T[1]);
    };
    add('coif-linen', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      u: [28, 36],
      su: [28, 32],
      f(c, used) {
        const L = lin(),
          T = lin();
        dome(c, 4, 2, 23, 13, L[2], 2.1);
        c.rect(4, 13, 23, 18, L[2]);
        c.poly([[4, 18], [9, 18], [8, 20], [5, 20]], L[2]);
        c.poly([[23, 18], [18, 18], [19, 20], [22, 20]], L[2]);
        relight(c, L, { hi: 0.74 });
        // the opening for the face: the inside of the cap behind it
        c.oval(8, 7, 19, 24, INSIDE);
        c.clearRect(0, 19, 27, 27);
        c.rect(5, 19, 8, 20, L[1]);
        c.rect(19, 19, 22, 20, L[0]);
        c.oval(10, 10, 17, 26, hex('#2e2a24'));
        c.clearRect(9, 19, 18, 27);
        // its hemmed edge, the seam over the crown, a few creases
        for (let y = 7; y <= 18; y++) for (let x = 7; x <= 20; x++) if (c.get(x, y) === INSIDE && [c.get(x - 1, y), c.get(x + 1, y), c.get(x, y - 1)].some((p) => idx(L, p) >= 0)) c.set(x, y, x < 14 ? L[4] : L[1]);
        c.col(13, 2, 6, L[1]);
        c.col(14, 2, 6, L[4]);
        c.line(6, 9, 5, 15, L[1]);
        c.line(21, 8, 22, 14, L[0]);
        c.line(17, 4, 20, 7, L[1]);
        if (!used) {
          tieDown(c, 6, 21, 25, 1, T);
          tieDown(c, 20, 21, 24, -1, T);
        } else {
          // tied under a chin that is not there; the brow yellowed with sweat
          c.line(6, 21, 12, 27, T[3]);
          c.line(7, 21, 13, 27, T[1]);
          c.line(21, 21, 16, 27, T[2]);
          c.line(20, 21, 15, 27, T[1]);
          smallBow(c, 14, 27, T);
          c.row(5, 9, 13, SWEAT);
          c.row(6, 8, 11, SWEAT);
          c.row(6, 15, 19, SWEAT);
          c.row(5, 16, 18, mix(SWEAT, 0.9));
          c.set(6, 12, mix(SWEAT, 0.85));
          c.col(5, 12, 15, SWEAT);
          c.col(22, 11, 13, mix(SWEAT, 0.85));
        }
      },
      s(c, used) {
        const L = lin(),
          T = lin();
        c.poly([[7, 5], [12, 2], [19, 2], [24, 6], [25, 12], [24, 17], [20, 20], [9, 20], [6, 16]], L[2]);
        relight(c, L, { hi: 0.74 });
        // the edge that frames the face (left), the seam over the crown, gathers at the nape
        c.line(7, 5, 6, 16, L[4]);
        c.line(8, 5, 7, 16, L[1]);
        c.line(6, 16, 9, 20, L[1]);
        for (let x = 9; x <= 24; x++) {
          const y = 5 - Math.round(2.4 * Math.sin(((x - 8) / 17) * Math.PI));
          if (idx(L, c.get(x, y)) >= 0) c.set(x, y, L[1]);
        }
        c.line(20, 15, 21, 19, L[1]);
        c.line(22, 14, 23, 17, L[0]);
        c.line(18, 16, 18, 19, L[1]);
        c.line(11, 9, 14, 13, L[1]);
        c.row(20, 10, 19, L[0]);
        if (!used) {
          tieDown(c, 9, 21, 25, 1, T);
          tieDown(c, 12, 21, 24, -1, T);
        } else {
          c.line(8, 21, 5, 24, T[3]);
          c.line(9, 21, 6, 24, T[1]);
          smallBow(c, 6, 23, T);
          c.rect(8, 6, 11, 7, SWEAT);
          c.row(8, 8, 9, SWEAT);
          c.set(10, 8, mix(SWEAT, 0.85));
          c.col(8, 11, 14, SWEAT);
        }
      },
    });
  }

  /* ---------- chaperon ---------- */
  {
    const RD = hex('#8a3e36'),
      HOLE = hex('#2a1418');
    // the dagged edge of the cape: tongues of cloth along y, from x0 to x1
    const dags = (c, x0, x1, y, R) => {
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) % 4;
        if (k === 3) continue;
        c.col(x, y, y + (k === 1 ? 2 : 1), R[k === 0 ? 3 : k === 1 ? 2 : 1]);
      }
    };
    add('chaperon-hood', {
      res: 3,
      w: 30,
      h: 30,
      need: 'side used sideUsed',
      u: [30, 21],
      su: [30, 21],
      f(c, used) {
        const R = ramp(RD, 0.25),
          Tl = ramp(mix(RD, 0.9), 0.25),
          Cp = ramp(mix(RD, 0.95), 0.25);
        if (used) {
          // wound into a turban: the roll, the cape standing up as a cockscomb, the tail's end let fall
          for (const [x, yT] of [[5, 5], [8, 3], [11, 2], [14, 3], [17, 5]]) c.poly([[x, yT], [x + 2, yT], [x + 3, 10], [x - 1, 10]], Cp[2]);
          relight(c, Cp, { hi: 0.7 });
          for (const x of [8, 11, 14, 17]) c.col(x - 1, 5, 9, Cp[0]);
          tube(c, [[22, 9], [26, 11], [26.5, 17]], 1.8, 1.2, Tl[2]);
          relight(c, Tl, { hi: 2 });
          c.oval(2, 8, 25, 18, R[2]);
          relight(c, R, { hi: 0.72 });
          for (let x = 3; x <= 28; x += 5) {
            c.line(x, 18, x + 4, 8, null);
            over(c, x - 1, 8, x + 5, 18, (px, py, p) => (idx(R, p) > 0 && Math.round(x + ((18 - py) * 4) / 10) === px ? R[idx(R, p) - 1] : null));
          }
          c.row(18, 8, 19, R[0]);
          return;
        }
        // the tail, hanging from the point of the hood
        tube(c, [[20, 4], [25, 6], [26.5, 13], [26, 21], [25, 27]], 2.2, 1, Tl[2]);
        relight(c, Tl, { hi: 2, lite: 0.3 });
        // the short cape with its dagged edge
        c.poly([[6, 13], [22, 13], [25, 21], [2, 21]], Cp[2]);
        relight(c, Cp, { hi: 2, lite: 0.3 });
        dags(c, 2, 25, 22, Cp);
        c.line(8, 16, 6, 21, Cp[1]);
        c.line(14, 16, 14, 21, Cp[1]);
        c.line(20, 16, 22, 21, Cp[0]);
        // the hood and its dark opening
        dome(c, 6, 2, 22, 10, R[2], 2.1);
        c.rect(6, 10, 22, 15, R[2]);
        relight(c, R, { hi: 0.72 });
        c.oval(8, 4, 20, 16, R[1]);
        c.oval(9, 5, 19, 15, HOLE);
        c.oval(11, 8, 17, 15, hex('#14131a'));
        c.line(9, 6, 8, 10, R[4]);
        c.row(16, 7, 21, R[0]);
      },
      s(c, used) {
        const R = ramp(RD, 0.25),
          Tl = ramp(mix(RD, 0.9), 0.25),
          Cp = ramp(mix(RD, 0.95), 0.25);
        if (used) {
          for (const [x, yT] of [[9, 4], [12, 2], [15, 2], [18, 4]]) c.poly([[x, yT], [x + 2, yT], [x + 3, 10], [x - 1, 10]], Cp[2]);
          relight(c, Cp, { hi: 0.7 });
          for (const x of [12, 15, 18]) c.col(x - 1, 5, 9, Cp[0]);
          tube(c, [[21, 9], [25, 11], [26.5, 17]], 1.8, 1.2, Tl[2]);
          relight(c, Tl, { hi: 2 });
          c.oval(4, 8, 23, 18, R[2]);
          relight(c, R, { hi: 0.72 });
          for (let x = 5; x <= 26; x += 5) over(c, x - 1, 8, x + 5, 18, (px, py, p) => (idx(R, p) > 0 && Math.round(x + ((18 - py) * 4) / 10) === px ? R[idx(R, p) - 1] : null));
          c.row(18, 9, 18, R[0]);
          // the opening it was once worn by, turned to the side
          c.oval(4, 11, 7, 15, HOLE);
          return;
        }
        tube(c, [[17, 4], [23, 5], [26, 10], [26, 18], [23, 23], [24.5, 27]], 2.4, 1, Tl[2]);
        relight(c, Tl, { hi: 2, lite: 0.3 });
        c.poly([[5, 13], [19, 13], [22, 21], [3, 21]], Cp[2]);
        relight(c, Cp, { hi: 2, lite: 0.3 });
        dags(c, 3, 22, 22, Cp);
        c.line(9, 16, 8, 21, Cp[1]);
        c.line(15, 16, 16, 21, Cp[0]);
        c.poly([[5, 15], [5, 6], [9, 2], [15, 2], [19, 5], [20, 10], [19, 15]], R[2]);
        relight(c, R, { hi: 0.72 });
        // the face opening seen from the side
        c.poly([[5, 5], [8, 6], [9, 10], [8, 14], [5, 15]], HOLE);
        c.line(8, 5, 10, 10, R[4]);
        c.line(10, 10, 9, 14, R[3]);
        c.row(15, 6, 19, R[0]);
        c.line(13, 4, 17, 8, R[1]);
      },
    });
  }

  /* ---------- pillbox ---------- */
  {
    const NV = hex('#343c5a');
    add('pillbox-hat-netted', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      u: [28, 32],
      f(c, used) {
        const Wl = ramp(NV, 0.25),
          Tp = ramp(hex('#46507a'), 0.2),
          Tr = ramp(hex('#262c44'), 0.2),
          top = used ? 4 : 8;
        // the wall of the drum, its flat top, a grosgrain trim
        c.rect(4, top + 3, 23, top + 10, Wl[2]);
        c.oval(4, top + 7, 23, top + 13, Wl[2]);
        relight(c, Wl, { ly: 0.2, lx: 0.9, hi: 0.8, lite: 0.4 });
        c.oval(4, top, 23, top + 6, Tp[2]);
        relight(c, Tp, { hi: 0.75 });
        for (let x = 4; x <= 23; x++) for (let y = top + 3; y <= top + 7; y++) if (c.get(x, y) && idx(Tp, c.get(x, y)) >= 0 && idx(Wl, c.get(x, y + 1)) >= 0) c.set(x, y, Tp[4]);
        c.rect(13, top + 2, 14, top + 3, Tp[1]);
        c.set(13, top + 2, Tp[4]);
        for (let x = 4; x <= 23; x++) {
          const y = top + 10 + Math.round(2.6 * Math.sqrt(Math.max(0, 1 - ((x - 13.5) / 10) ** 2)));
          c.set(x, y - 1, Tr[3]);
          c.set(x, y, x % 2 ? Tr[2] : Tr[1]);
        }
        c.rect(17, top + 9, 21, top + 11, Tr[2]);
        c.rect(19, top + 9, 19, top + 11, Tr[4]);
        c.set(17, top + 9, Tr[4]);
        c.set(21, top + 11, Tr[0]);
        if (!used) {
          // the veil thrown back in a puff on top
          netFill(c, 3, 2, 24, 11, (x, y) => ((x - 13.5) / 10.5) ** 2 + ((y - 6.2) / (3.6 + (x % 7 < 3 ? 0.8 : 0))) ** 2 <= 1, NET, NETD, 3);
          for (const [x, y] of [[7, 4], [13, 3], [19, 5], [10, 7], [17, 8]]) c.set(x, y, hex('#8a8896'));
        } else {
          // lowered: the net falls from the crown over the eyes
          over(c, 3, top + 4, 24, top + 14, (x, y, p) => (mesh(x, y) ? NET : null));
          netFill(c, 3, top + 6, 24, 29, (x, y) => !c.get(x, y) && y > top + 8 && y <= 28 + ((x + 1) % 6 < 3 ? 1 : 0) && Math.abs(x - 13.5) <= 10.5);
          for (const [x, y] of [[6, 20], [11, 24], [16, 19], [21, 23], [9, 27], [18, 27]]) c.rect(x, y, x + 1, y + 1, hex('#8a8896'));
        }
      },
    });
  }

  /* ---------- fur earmuffs ---------- */
  {
    const FUR = hex('#8a8890'),
      WIRE = [hex('#4c4e58'), hex('#6e7078'), hex('#a4a6ae')];
    // a pad of fur: a tufted ball with strands
    const pad = (c, x0, y0, x1, y1, seed = 0) => {
      const F = ramp(FUR, 0.25);
      c.oval(x0, y0, x1, y1, F[2]);
      // tufts breaking the edge
      const cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        rx = (x1 - x0 + 1) / 2,
        ry = (y1 - y0 + 1) / 2;
      for (let i = 0; i < 12; i++) {
        const a = ((i + (seed % 2) * 0.5) / 12) * Math.PI * 2;
        if (i % 2 === seed % 2) c.set(Math.round(cx + Math.cos(a) * (rx + 0.2)), Math.round(cy + Math.sin(a) * (ry + 0.2)), F[2]);
      }
      relight(c, F, { hi: 0.7, lite: 0.25 });
      for (let i = 0; i < 9; i++) {
        const x = Math.round(x0 + 1.5 + ((i * 5 + seed * 3) % (x1 - x0 - 2))),
          y = Math.round(y0 + 1.5 + ((i * 7 + seed) % (y1 - y0 - 2))),
          p = c.get(x, y),
          k = idx(F, p);
        if (k < 0) continue;
        c.set(x, y, F[Math.min(4, k + 1)]);
        if (idx(F, c.get(x + 1, y + 1)) > 0) c.set(x + 1, y + 1, F[Math.max(0, k - 1)]);
      }
      return F;
    };
    const tuft = (c, x, y) => {
      c.set(x, y, mix(FUR, 1.2));
      c.set(x + 1, y, FUR);
      c.set(x + 1, y + 1, mix(FUR, 0.72));
    };
    add('fur-earmuffs', {
      res: 3,
      w: 33,
      h: 24,
      sw: 21,
      need: 'side used sideUsed',
      u: [39, 24],
      su: [27, 24],
      f(c, used) {
        // the wire band
        for (let x = 5; x <= 27; x++) {
          const t = (x - 16) / 11,
            y = 2 + Math.round(11 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
          c.col(x, y, y + 1, x < 14 ? WIRE[2] : x < 22 ? WIRE[1] : WIRE[0]);
        }
        c.col(5, 8, 14, WIRE[2]);
        c.col(6, 8, 14, WIRE[1]);
        c.col(26, 8, 14, WIRE[1]);
        c.col(27, 8, 14, WIRE[0]);
        c.rect(5, 8, 6, 9, hex('#34343e'));
        c.rect(26, 8, 27, 9, hex('#34343e'));
        pad(c, 2, 11, 11, 21, 1);
        if (!used) return void pad(c, 21, 11, 30, 21, 2);
        // the right pad torn open: the two halves, the stuffing, fur on the floor
        const F = pad(c, 21, 11, 30, 21, 2);
        c.line(24, 11, 26, 15, kit.K);
        c.line(26, 15, 25, 18, kit.K);
        c.line(25, 18, 27, 21, kit.K);
        c.line(25, 11, 27, 15, hex('#c8bea3'));
        c.line(27, 15, 26, 18, hex('#a89a7c'));
        c.line(26, 18, 28, 21, hex('#c8bea3'));
        c.set(28, 16, F[0]);
        tuft(c, 32, 17);
        tuft(c, 34, 20);
        tuft(c, 31, 20);
        c.set(35, 15, FUR);
        c.set(33, 13, mix(FUR, 1.2));
      },
      s(c, used) {
        // one pad before the other, the band edge-on between them
        pad(c, 7, 10, 17, 21, 2);
        over(c, 7, 10, 17, 21, (x, y, p) => mix(p, 0.72));
        c.rect(9, 2, 11, 12, WIRE[1]);
        c.col(9, 2, 12, WIRE[2]);
        c.col(11, 3, 12, WIRE[0]);
        c.clear(9, 2);
        c.rect(9, 8, 11, 9, hex('#34343e'));
        const F = pad(c, 3, 10, 14, 21, 1);
        if (!used) return;
        c.line(8, 10, 10, 14, kit.K);
        c.line(10, 14, 8, 18, kit.K);
        c.line(8, 18, 10, 21, kit.K);
        c.line(9, 10, 11, 14, hex('#c8bea3'));
        c.line(11, 14, 9, 18, hex('#a89a7c'));
        c.line(9, 18, 11, 21, hex('#c8bea3'));
        c.set(12, 16, F[0]);
        tuft(c, 20, 18);
        tuft(c, 22, 20);
        tuft(c, 19, 20);
        c.set(23, 16, FUR);
      },
    });
  }

  /* ---------- bathing cap ---------- */
  {
    const RB = hex('#d2cec0'),
      PINK = hex('#c49a94'),
      YEL = hex('#cbbd84');
    const petal = (c, x, y, col, R) => {
      if (idx(R, c.get(x, y)) < 0 || idx(R, c.get(x + 2, y + 1)) < 0) return;
      c.rect(x, y, x + 2, y + 1, col);
      c.set(x, y, mix(col, 1.18));
      c.set(x + 2, y + 1, mix(col, 0.8));
      if (idx(R, c.get(x + 1, y + 2)) >= 0) c.set(x + 1, y + 2, mix(col, 0.66));
    };
    const cap = (c, x0, x1, side, used) => {
      const R = ramp(RB, 0.15);
      R[0] = hex('#8e8a80');
      R[1] = hex('#b0ac9e');
      dome(c, x0, 2, x1, 12, R[2], side ? 2.4 : 2.1);
      c.rect(x0, 12, x1, 14, R[2]);
      c.clear(x0, 14);
      c.clear(x1, 14);
      relight(c, R, { hi: 0.72 });
      // rubber petals in rows
      for (let j = 0, y = 3; y <= 9; y += 3, j++) for (let x = x0 + (j % 2 ? 1 : 3), i = 0; x <= x1 - 2; x += 4, i++) petal(c, x, y, (i + j) % 2 ? YEL : PINK, R);
      // the rolled rim and the chin strap with its stud
      c.row(12, x0, x1, R[1]);
      c.row(13, x0, x1 - 4, R[4]);
      c.row(14, x0 + 1, x1 - 1, R[0]);
      if (side) {
        c.rect(10, 13, 12, 15, R[2]);
        c.col(12, 13, 15, R[1]);
        c.set(11, 14, C.steel);
      } else {
        c.rect(x0 + 1, 15, x0 + 2, 15, R[1]);
        c.rect(x1 - 2, 15, x1 - 1, 15, R[0]);
        c.set(x0 + 1, 13, C.steel);
        c.set(x1 - 1, 13, hex('#5e616c'));
      }
      if (used) {
        drop(c, x0 + 2, 16, 2);
        drop(c, x0 + 7, 15, 1);
        drop(c, x1 - 3, 16, 3);
        drop(c, x0 + 9, 21, 3);
        c.set(x0 + 4, 4, C.white);
        c.set(x0 + 5, 5, WATERL);
        c.set(x1 - 4, 8, WATERL);
        c.set(x0 + 8, 10, WATERL);
      }
    };
    add('bathing-cap-flowered', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      u: [24, 27],
      su: [24, 27],
      f: (c, used) => cap(c, 3, 20, false, used),
      s: (c, used) => cap(c, 2, 21, true, used),
      after(c, view, used) {
        if (!used) return;
        // one long hair caught under the rim
        wire(c, [[15, 14], [16, 17], [15, 20], [17, 23]], hex('#3a2c24'), null);
      },
    });
  }

  return done();
};
