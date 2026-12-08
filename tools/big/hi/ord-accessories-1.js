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
          c.poly([[6, 9], [23, 9], [21, 12], [8, 12]], P[2]);
          relight(c, P, { lite: 0.1 });
          c.row(12, 9, 20, P[0]);
          over(c, 6, 11, 23, 11, (x, y, p) => (x % 2 && idx(P, p) >= 0 ? P[1] : null));
          // the body, pulled forward over it
          dome(c, 2, 2, 27, 9, T[2], 2.3);
          c.row(10, 4, 25, T[2]);
          relight(c, T, { hi: 0.75 });
          herring(c, T);
          // seams from the button, the greasy band
          c.line(14, 3, 6, 9, T[0]);
          c.line(15, 3, 23, 9, T[0]);
          c.col(14, 4, 9, T[1]);
          c.rect(14, 2, 15, 3, T[0]);
          c.set(14, 2, T[3]);
          over(c, 3, 10, 26, 10, () => hex('#3e3024'));
          over(c, 3, 9, 26, 9, (x, y, p) => (idx(T, p) > 1 ? T[1] : null));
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

  return done();
};
