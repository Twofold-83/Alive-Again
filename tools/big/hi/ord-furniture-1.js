/* Ordinary: furniture, part 1 — an oak joint stool and a set of mahogany bed steps, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- an oak joint stool ---------- */
  {
    const OK = { hi: hex('#8e6e4c'), l: hex('#6e5038'), m: hex('#523a2a'), d: hex('#3a281e'), dd: hex('#261a14') },
      PEW = P(hex('#84868c')),
      TAL = { l: hex('#ece0a8'), m: hex('#c8b87a'), d: hex('#94804a') };
    const stool = (c, oy, splay) => {
      // the moulded top
      c.rect(2, oy + 4, 27, oy + 6, OK.m);
      c.row(oy + 4, 2, 27, OK.hi);
      c.row(oy + 5, 2, 27, OK.l);
      c.row(oy + 7, 3, 26, OK.d);
      c.row(oy + 6, 2, 27, OK.d);
      // the apron, with a little carving
      c.rect(5, oy + 8, 24, oy + 12, OK.m);
      c.row(oy + 8, 5, 24, OK.l);
      c.row(oy + 12, 5, 24, OK.dd);
      for (let x = 8; x <= 21; x += 3) {
        c.set(x, oy + 10, OK.dd);
        c.set(x + 1, oy + 10, OK.l);
      }
      // the turned legs
      for (const [x, dir] of [[5, -1], [22, 1]]) {
        for (let y = oy + 8; y <= oy + 33; y++) {
          const o = Math.round((y - oy - 8) * splay) * dir,
            k = y - oy,
            fat = (k >= 14 && k <= 16) || (k >= 20 && k <= 22) ? 1 : k >= 17 && k <= 19 ? -0 : 0,
            thin = k === 17 || k === 19 || k === 13 || k === 23 ? 1 : 0;
          c.rect(x + o - fat + thin, y, x + 2 + o + fat - thin, y, OK.m);
          c.set(x + o - fat + thin, y, OK.l);
          c.set(x + 2 + o + fat - thin, y, OK.d);
        }
      }
      // the low stretcher, worn by feet
      const so = Math.round(19 * splay);
      c.rect(6 - so, oy + 27, 23 + so, oy + 29, OK.m);
      c.row(oy + 27, 6 - so, 23 + so, OK.l);
      c.row(oy + 27, 11, 18, OK.hi);
      c.row(oy + 29, 6 - so, 23 + so, OK.dd);
    };
    const things = (c) => {
      // a pewter tankard
      c.rect(7, 9, 14, 18, PEW.m);
      c.col(7, 9, 18, PEW.hi);
      c.col(8, 10, 17, PEW.l);
      c.rect(13, 9, 14, 18, PEW.d);
      c.row(9, 7, 14, PEW.l);
      c.row(13, 7, 14, PEW.d);
      c.row(18, 6, 15, PEW.dd);
      c.rect(7, 7, 14, 8, PEW.l); // its lid and thumb piece
      c.row(7, 8, 13, PEW.hi);
      c.rect(14, 5, 15, 7, PEW.m);
      art(c, 15, 10, ['mm.', '.md', '..d', '..d', '.md', 'md.'], { m: PEW.m, d: PEW.d });
      // a candle stub in its own wax
      c.rect(20, 13, 22, 18, TAL.m);
      c.col(20, 13, 18, TAL.l);
      c.col(22, 14, 18, TAL.d);
      c.row(18, 18, 24, TAL.m);
      c.set(19, 17, TAL.l);
      c.set(23, 16, TAL.m);
      c.col(21, 11, 12, INKY);
    };
    add('joint-stool-oak', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      u: [30, 51],
      su: [30, 51],
      f(c, used) {
        stool(c, used ? 15 : 0, 0.06);
        if (used) things(c);
      },
      s(c, used) {
        stool(c, used ? 15 : 0, 0.14);
        if (used) sub(c, 30, 20, 0, 0, things, true);
      },
    });
  }

  /* ---------- mahogany bed steps ---------- */
  {
    const MH = { hi: hex('#b8684a'), l: hex('#964a36'), m: hex('#783428'), d: hex('#58241e'), dd: hex('#3a1816') },
      LT = { hi: hex('#7a9478'), l: hex('#587258'), m: hex('#405642'), d: hex('#2c3e30'), dd: hex('#1c2a22') },
      POT = WH;
    const pot = (c, x, y) => {
      c.rect(x, y, x + 8, y + 4, POT.l);
      c.row(y, x - 1, x + 9, POT.hi);
      c.col(x + 8, y + 1, y + 4, POT.d);
      c.row(y + 4, x + 1, x + 7, POT.d);
      c.rect(x + 9, y + 1, x + 10, y + 3, POT.m); // its handle
      dots(c, `${x + 2},${y + 2} ${x + 4},${y + 2} ${x + 3},${y + 3}`, hex('#4a6a8e')); // a sprig of blue
    };
    add('bed-steps-mahogany', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      u: [36, 45],
      su: [36, 45],
      f(c, used) {
        const oy = used ? 9 : 0;
        // three risers, each tread a strip of leather, a brass rod at the foot of each riser
        [[2, 33, 24, 33], [4, 31, 14, 23], [6, 29, 4, 13]].forEach(([x0, x1, y0, y1], i) => {
          const open = used && i === 1;
          c.rect(x0, oy + y0, x1, oy + y1, MH.m);
          c.col(x0, oy + y0, oy + y1, MH.l);
          c.rect(x1 - 1, oy + y0, x1, oy + y1, MH.d);
          c.rect(x0, oy + y0, x1, oy + y0 + 2, open ? MH.dd : LT.m); // the tread
          if (!open) {
            c.row(oy + y0, x0, x1, LT.hi);
            c.row(oy + y0 + 2, x0, x1, LT.dd);
            for (let x = x0 + 1; x < x1; x += 3) c.set(x, oy + y0 + 2, BR.l); // brass nails
          }
          c.frame(x0 + 3, oy + y0 + 4, x1 - 3, oy + y1 - 2, MH.d); // a sunk panel
          c.row(oy + y1 - 2, x0 + 3, x1 - 3, MH.l);
          if (i < 2) {
            c.row(oy + y1 + 1 - 10 - 1, x0 + 1, x1 - 1, BR.m);
          }
          if (i === 1) c.rect(17, oy + y0 + 5, 18, oy + y0 + 6, BR.l); // the knob of the lifting tread
        });
        c.rect(2, oy + 32, 4, oy + 33, MH.dd);
        c.rect(31, oy + 32, 33, oy + 33, MH.dd);
        c.row(oy + 33, 2, 33, MH.dd);
        if (used) {
          // the middle tread lifted on its hinge, the pot inside
          c.rect(4, oy + 4, 31, oy + 13, LT.m);
          c.rect(4, oy + 4, 31, oy + 5, LT.l);
          c.frame(4, oy + 4, 31, oy + 13, MH.m);
          c.row(oy + 4, 4, 31, MH.hi);
          for (let x = 6; x < 31; x += 3) c.set(x, oy + 6, BR.l);
          c.rect(6, oy + 2, 29, oy + 3, MH.d); // the top step behind it
          c.rect(6, oy + 0, 29, oy + 1, LT.m);
          c.clearRect(0, 0, 35, 1);
          c.rect(6, 2, 29, 4, LT.m);
          c.row(2, 6, 29, LT.hi);
          c.rect(6, 5, 29, 12, MH.m);
          c.col(6, 5, 12, MH.l);
          c.rect(5, oy + 14, 30, oy + 16, MH.dd);
          pot(c, 12, oy + 12);
        }
      },
      s(c, used) {
        const oy = used ? 9 : 0;
        // the steps in profile, like a little stair climbing to the right
        [[2, 24], [13, 14], [24, 4]].forEach(([x0, y0], i) => {
          const open = used && i === 1;
          c.rect(x0, oy + y0, 33, oy + 33, MH.m);
          c.col(x0, oy + y0 + 3, oy + 33, MH.l);
          if (!open) {
            c.rect(x0 - (i ? 0 : 0), oy + y0, Math.min(33, x0 + 11), oy + y0 + 2, LT.m);
            c.row(oy + y0, x0, Math.min(33, x0 + 11), LT.hi);
            c.row(oy + y0 + 2, x0, Math.min(33, x0 + 11), LT.dd);
            c.set(x0, oy + y0 + 1, BR.l);
          } else c.rect(x0, oy + y0, x0 + 10, oy + y0 + 2, MH.dd);
          if (i) c.rect(x0 - 1, oy + y0 + 9, x0, oy + y0 + 9, BR.l); // the end of a stair rod
        });
        c.frame(5, oy + 27, 30, oy + 31, MH.d);
        c.frame(16, oy + 18, 30, oy + 24, MH.d);
        c.frame(26, oy + 8, 31, oy + 14, MH.d);
        c.col(33, oy + 4, oy + 33, MH.dd);
        c.row(oy + 33, 2, 33, MH.dd);
        if (used) {
          c.poly([[22, oy + 14], [24, oy + 14], [16, oy + 3], [14, oy + 4]], LT.m); // the tread, lifted
          c.line(14, oy + 4, 22, oy + 15, LT.hi);
          c.line(16, oy + 3, 24, oy + 14, MH.d);
          c.rect(14, oy + 11, 20, oy + 13, POT.l); // the rim of the pot
          c.row(oy + 11, 13, 21, POT.hi);
          c.row(oy + 13, 14, 20, POT.d);
        }
      },
    });
  }

  return done();
};
