/* Furniture & props, part 1 — a wooden bucket, empty and full, and a stool, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the bucket ---------- */
  {
    const bucket = (c, water) => {
      const cx = 14.5;
      // the bail, up over the top
      for (let a = 0; a <= 40; a++) {
        const t = (a / 40) * Math.PI,
          x = cx - Math.cos(t) * 11.5,
          y = 13 - Math.sin(t) * 11;
        c.set(x, y, a < 16 ? IR.hi : a < 30 ? IR.m : IR.d);
        c.set(x, y + 1, IR.d);
      }
      for (let y = 12; y <= 33; y++) {
        const r = 12.5 - ((y - 12) * 2.5) / 21;
        span(c, cx, y, r, WD);
        for (let x = Math.ceil(cx - r) + 1; x < cx + r - 1; x++) if ((x + 40) % 4 === 1) c.set(x, y, x > cx + 4 ? WD.dd : WD.d); // the staves
      }
      for (const y of [15, 28]) {
        const r = 12.5 - ((y - 12) * 2.5) / 21;
        span(c, cx, y, r, IR); // iron hoops
        span(c, cx, y + 1, r, IR);
        c.row(y, Math.ceil(cx - r), cx - 3, IR.hi);
        c.set(cx + 2, y, IR.dd); // a rivet
      }
      c.oval(2, 9, 27, 14, WD.l); // the rim, and what is inside
      c.oval(3, 10, 26, 13, water ? hex('#34566b') : hex('#2a1c16'));
      if (water) {
        c.row(11, 6, 15, WATER);
        c.row(12, 12, 20, hex('#4a7088'));
        c.set(8, 11, WATERL);
        c.set(9, 11, WATERL);
      } else c.row(13, 6, 22, hex('#4a2f22'));
      c.row(9, 8, 20, WD.hi);
      c.rect(2, 11, 3, 13, IR.m); // the ears the bail hangs from
      c.rect(26, 11, 27, 13, IR.d);
      c.row(33, 5, 24, WD.dd);
    };
    add('bucket', {
      res: 3,
      w: 30,
      h: 36,
      need: 'used',
      f(c, used) {
        bucket(c, used);
      },
    });
    add('bucket-water', {
      res: 3,
      w: 30,
      h: 36,
      need: 'used',
      f(c, used) {
        bucket(c, !used);
      },
    });
  }

  /* ---------- the stool ---------- */
  {
    const stool = (c) => {
      // the far legs, darker
      thick(c, 9, 9, 7, 30, WD.dd, 2);
      thick(c, 19, 9, 21, 30, WD.dd, 2);
      // the seat, a thick round of wood
      c.rect(2, 3, 27, 8, WD.m);
      c.row(2, 4, 25, WD.l);
      c.row(3, 2, 27, WD.hi);
      c.rect(2, 4, 27, 5, WD.l);
      c.rect(2, 7, 27, 8, WD.d);
      c.row(9, 4, 25, WD.dd);
      dots(c, '8,5 9,5 15,4 20,6 21,6', WD.m);
      // the near legs, splayed, and the rungs
      for (let y = 10; y <= 30; y++) {
        const o = Math.round((y - 10) * 0.12);
        c.rect(4 - o, y, 6 - o, y, WD.m);
        c.set(4 - o, y, WD.l);
        c.rect(23 + o, y, 25 + o, y, WD.m);
        c.set(25 + o, y, WD.d);
      }
      c.rect(5, 21, 24, 22, WD.m);
      c.row(21, 5, 24, WD.l);
      c.row(23, 6, 23, WD.dd);
    };
    add('stool', {
      res: 3,
      w: 30,
      h: 33,
      need: 'used',
      u: [33, 30],
      f(c, used) {
        used ? topple(c, 30, 33, 0, 0, stool) : stool(c);
      },
    });
  }

  return done();
};
