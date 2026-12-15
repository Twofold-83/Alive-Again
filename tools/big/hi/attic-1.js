/* Nursery & attic, part 1 — an open music box with its dancer, drawn again finer than the stage's pixels (see _kit.js). */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  const tone = (p, t) => (t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
  /** One row of a round thing: flat bands of tone, light from the upper left. */
  const span = (c, cx, y, r, p) => {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) c.set(x, y, tone(p, (x - cx) / (r || 1)));
  };
  /** A thing turned on a lathe: pts = [[y, half width], …] from the top down, straight between the points. */
  const lathe = (c, cx, pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i],
        [y1, r1] = pts[i + 1];
      for (let y = y0; y <= y1; y++) span(c, cx, y, y1 === y0 ? r0 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), p);
    }
  };
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** Draw a thing on a canvas of its own size and put it at dx, dy (optionally mirrored). */
  const sub = (c, w, h, dx, dy, fn, flip = false) => {
    const t = canvas(w, h);
    fn(t);
    c.stamp(t, dx, dy, flip);
  };
  /** A ball lit from the upper left. */
  const ball = (c, x0, y0, x1, y1, p) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx,
          v = (y - cy) / ry,
          d = u * u + v * v;
        if (d > 1) continue;
        const t = (u + v) * 0.7 + d * 0.25;
        c.set(x, y, t < -0.62 ? p.hi : t < -0.2 ? p.l : t < 0.45 ? p.m : t < 0.9 ? p.d : p.dd);
      }
  };
  /** A slab with a light top and left edge, a dark bottom and right edge, in the tones of p. */
  const slab = (c, x0, y0, x1, y1, p) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.col(x0, y0, y1, p.l);
    c.row(y1, x0, x1, p.d);
    c.col(x1, y0, y1, p.d);
  };
  /** A thick line. */
  const thick = (c, x0, y0, x1, y1, col, t = 2) => {
    for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) c.line(x0 + i, y0 + j, x1 + i, y1 + j, col);
  };
  /* effects, only ever on empty pixels */
  const e = (c, x, y, col) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < c.w && y < c.h && !c.get(x, y)) c.set(x, y, col);
  };
  /** A soft halo: a checker of the colour on the empty pixels near x, y. */
  const halo = (c, cx, cy, rx, ry, col, step = 2) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (x + y) % step === 0) e(c, x, y, col);
  };
  const ST = P(C.steel),
    IR = { hi: hex('#8a8a96'), l: hex('#62626e'), m: C.iron, d: hex('#383842'), dd: C.ironDark },
    BK = { hi: hex('#7a7688'), l: hex('#4c4856'), m: hex('#34313c'), d: hex('#24212a'), dd: hex('#16141a') },
    WD = { hi: C.woodPale, l: C.woodLight, m: C.wood, d: C.woodDark, dd: hex('#33201a') },
    PW = { hi: hex('#d2b48a'), l: C.woodPale, m: hex('#93714c'), d: hex('#6f5238'), dd: hex('#4a3626') }, // pale wood
    BR = { hi: hex('#e2c878'), l: C.gold, m: C.brass, d: hex('#6e5626'), dd: hex('#4a3a1c') },
    WH = { hi: hex('#f2eee2'), l: C.white, m: hex('#c9c4b4'), d: hex('#9c9788'), dd: hex('#6e6a60') },
    PA = { hi: hex('#e2dac2'), l: C.paper, m: hex('#b0a688'), d: hex('#8a8068'), dd: hex('#5e5848') },
    GL = { hi: hex('#d2e4e4'), l: C.glassLight, m: C.glass, d: hex('#40606c'), dd: hex('#2c4450') },
    RD = { hi: hex('#d86a52'), l: hex('#c84a3a'), m: C.red, d: C.blood, dd: hex('#5e1414') },
    WATER = hex('#7fa6b4'),
    WATERL = hex('#b6d2d6'),
    GLOW = C.glow,
    INKY = hex('#1e1b24');
  /** Draw a thing on a canvas of its own and lay it over on its side: its top comes to the right (or the left). */
  const topple = (c, w, h, dx, dy, fn, left = false) => {
    const t = canvas(w, h);
    fn(t);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const q = t.get(x, y);
        if (q) c.set(dx + (left ? y : h - 1 - y), dy + (left ? w - 1 - x : x), q);
      }
  };

  {
    const TUTU = hex('#d49aa8'),
      TUTUL = hex('#f0c4cc'),
      SKIN = hex('#e0c0a0'),
      HAIR = hex('#5a3a26');
    const dancer = (c, x, y, side) => {
      c.rect(x, y, x + 1, y + 1, SKIN); // the head, the bun
      c.set(x, y - 1, HAIR);
      c.set(x + 1, y - 1, HAIR);
      c.set(x + (side ? -1 : 2), y, HAIR);
      c.rect(x, y + 2, x + 1, y + 4, TUTUL);
      if (!side) {
        c.line(x - 1, y + 2, x - 3, y, SKIN); // arms raised
        c.line(x + 2, y + 2, x + 4, y, SKIN);
      } else c.line(x + 2, y + 2, x + 4, y + 1, SKIN);
      c.row(y + 5, x - 3, x + 4, TUTU);
      c.row(y + 6, x - 2, x + 3, TUTUL);
      c.set(x - 3, y + 5, TUTUL);
      c.col(x, y + 7, y + 10, SKIN); // on one point, the other leg bent
      c.set(x + 1, y + 7, SKIN);
      c.set(x + 2, y + 8, SKIN);
    };
    const box = (c, x0, x1, y0, y1, closed) => {
      slab(c, x0, y0, x1, y1, WD);
      c.row(y0 + 1, x0 + 1, x1 - 1, WD.d);
      c.rect(x0, y1 - 1, x1, y1, WD.dd);
      const m = Math.round((x0 + x1) / 2);
      c.rect(m - 2, y0 + 3, m + 2, y0 + 6, BR.m); // the clasp plate
      c.row(y0 + 3, m - 2, m + 2, BR.hi);
      c.set(m, y0 + 5, BR.dd);
      for (const x of [x0, x1 - 1]) {
        c.rect(x, y0, x + 1, y0 + 1, BR.l); // brass corners
        c.rect(x, y1 - 2, x + 1, y1 - 1, BR.m);
      }
      if (closed) {
        slab(c, x0, y0 - 5, x1, y0 - 1, WD);
        c.row(y0 - 5, x0, x1, WD.hi);
        c.row(y0 - 1, x0, x1, WD.dd);
        c.rect(m - 1, y0 - 2, m + 1, y0 + 1, BR.l);
        c.rect(x0, y0 - 5, x0 + 1, y0 - 4, BR.l);
        c.rect(x1 - 1, y0 - 5, x1, y0 - 4, BR.m);
        c.rect(m - 5, y0 - 4, m + 5, y0 - 3, WD.l); // an inlaid band
      }
    };
    add('music-box-open', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      u: [30, 21],
      su: [24, 21],
      f(c, used) {
        if (used) return box(c, 2, 27, 8, 18, true);
        // the lid stood up, a mirror inside it
        slab(c, 2, 2, 27, 22, WD);
        c.rect(5, 5, 24, 20, GL.l);
        c.frame(4, 4, 25, 21, BR.m);
        c.row(4, 4, 25, BR.hi);
        c.line(7, 12, 12, 6, GL.hi);
        c.line(8, 14, 15, 6, hex('#b4d0d2'));
        c.rect(16, 12, 23, 20, GL.m);
        dots(c, '13,9 16,9 14,8 15,8', hex('#b08a94')); // her reflection, dim
        c.rect(14, 10, 15, 14, hex('#b08a94'));
        box(c, 2, 27, 23, 33);
        c.rect(3, 23, 26, 24, hex('#6b2332')); // the velvet inside
        c.rect(12, 22, 17, 23, BR.m); // the little turning stand
        dancer(c, 14, 11);
      },
      s(c, used) {
        if (used) {
          box(c, 2, 18, 8, 18, true);
          c.rect(19, 12, 21, 13, BR.m); // the winding key
          c.rect(21, 10, 22, 15, BR.l);
          return;
        }
        c.rect(2, 2, 5, 22, WD.m); // the lid, edge-on
        c.col(2, 2, 22, WD.hi);
        c.col(5, 3, 22, GL.l);
        c.row(2, 2, 5, WD.l);
        box(c, 2, 18, 23, 33);
        c.rect(3, 23, 17, 24, hex('#6b2332'));
        c.rect(9, 22, 13, 23, BR.m);
        dancer(c, 10, 11, true);
        c.rect(19, 27, 21, 28, BR.m);
        c.rect(21, 25, 22, 30, BR.l);
      },
    });
  }

  return done();
};
