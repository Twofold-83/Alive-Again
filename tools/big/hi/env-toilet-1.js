/* Toilet, part 1 — the cleaner's tin bucket with its floor cloth, drawn again finer than the stage's pixels (see _kit.js). */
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
    const G = { hi: hex('#c6cad0'), l: hex('#a4a8b2'), m: C.steel, d: hex('#666a76'), dd: hex('#484a56') },
      CL = { hi: hex('#b4b0a0'), l: hex('#96927f'), m: hex('#787464'), d: hex('#5a574c'), dd: hex('#3e3c36') },
      DIRTY = hex('#5c6460'),
      DIRTYL = hex('#7e8a84');
    const pail = (c) => {
      // the bail, fallen to one side
      for (let a = 0; a <= 30; a++) {
        const t = (a / 30) * Math.PI,
          x = 14.5 - Math.cos(t) * 12,
          y = 9 - Math.sin(t) * 6;
        c.set(x, y, IR.l);
        c.set(x, y + 1, IR.d);
      }
      for (let y = 9; y <= 33; y++) {
        const r = 12.5 - ((y - 9) * 3.5) / 24;
        span(c, 14.5, y, r, G);
      }
      c.oval(2, 6, 27, 11, G.l);
      c.oval(3, 7, 26, 10, DIRTY);
      c.row(8, 6, 14, DIRTYL);
      c.row(6, 8, 20, G.hi);
      for (const y of [16, 30]) {
        const r = 12.5 - ((y - 9) * 3.5) / 24;
        c.row(y, Math.ceil(14.5 - r), Math.floor(14.5 + r), G.d); // rolled ribs
        c.row(y - 1, Math.ceil(14.5 - r), 12, G.hi);
      }
      c.row(33, 6, 23, G.dd);
      c.rect(2, 9, 3, 12, IR.m);
      c.rect(26, 9, 27, 12, IR.d);
      dots(c, '9,22 10,23 18,26 8,27', G.dd); // dents and a little rust
      dots(c, '19,27 9,23', C.rust);
      // the floor cloth, hung over the rim
      c.poly([[15, 7], [24, 7], [26, 10], [25, 21], [22, 19], [19, 22], [16, 18]], CL.m);
      c.line(15, 7, 16, 18, CL.hi);
      c.line(18, 9, 19, 21, CL.l);
      c.line(22, 9, 22, 18, CL.d);
      c.line(25, 11, 25, 20, CL.dd);
      c.row(7, 15, 24, CL.l);
    };
    const spilt = (c) => {
      // on its side, the mouth to the right
      c.oval(20, 18, 56, 27, DIRTY);
      c.oval(24, 20, 50, 25, hex('#6c7672'));
      c.row(22, 28, 40, DIRTYL);
      for (let x = 2; x <= 24; x++) {
        const r = 8.5 + ((x - 2) * 3.5) / 22;
        for (let y = Math.ceil(15.5 - r); y <= 27; y++) c.set(x, y, tone(G, (y - 15.5) / r));
      }
      c.col(6, 7, 27, G.d);
      c.col(19, 4, 27, G.d);
      c.col(18, 4, 20, G.hi);
      c.oval(21, 3, 27, 27, G.l);
      c.oval(22, 4, 26, 26, hex('#3c4044'));
      c.col(21, 8, 20, G.hi);
      c.col(2, 8, 27, G.dd);
      // the cloth in the puddle
      c.poly([[38, 24], [43, 20], [52, 21], [56, 25], [50, 27], [40, 27]], CL.m);
      c.line(39, 24, 43, 20, CL.hi);
      c.line(44, 22, 51, 22, CL.l);
      c.line(46, 25, 54, 25, CL.d);
      c.row(27, 40, 50, CL.dd);
    };
    add('wc-bucket-tin', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      u: [60, 30],
      f(c, used) {
        used ? spilt(c) : pail(c);
      },
    });
  }

  return done();
};
