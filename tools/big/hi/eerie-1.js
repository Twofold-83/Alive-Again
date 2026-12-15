/* Eerie things, part 1 — a crystal ball on its stand and a rat hole in the skirting, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the crystal ball ---------- */
  {
    const CB = { hi: hex('#f2fbfb'), l: hex('#c4dee2'), m: hex('#94bcc8'), d: hex('#6a94a8'), dd: hex('#486e88') };
    add('crystal-ball-seance', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        // the brass stand: a claw collar, a turned stem, a wide foot
        lathe(c, 13, [[21, 6], [23, 5], [24, 2.5], [27, 2.5], [28, 4], [30, 9], [33, 10.5]], BR);
        c.row(21, 7, 19, BR.hi);
        c.row(30, 4, 22, BR.l);
        c.row(33, 3, 23, BR.dd);
        dots(c, '6,20 6,19 20,20 20,19 13,20', BR.l);
        ball(c, 3, 2, 23, 22, CB);
        // mist turning in the glass
        if (!used) {
          art(c, 7, 8, ['....mm.....', '..mmddmm...', '.md....dm..', '.d..mm..dm.', '.m.m..d..m.', '..mm..d.mm.', '....ddmm...'], { m: CB.l, d: CB.d });
          dots(c, '12,13 16,9 10,16', C.glow);
        } else {
          // a face in the glass
          art(c, 7, 6, ['..wwwwwww..', '.wwwwwwwww.', 'wwwwwwwwwww', 'ww..www..ww', 'ww..www..ww', 'wwwww.wwwww', '.wwww.wwww.', '..wwwwwww..', '..w.w.w.w..', '..wwwwwww..'], { w: hex('#e8f2ee') });
          dots(c, '9,15 15,15 12,13', CB.d);
          dots(c, '8,7 17,7 7,8', CB.l);
        }
        c.oval(6, 4, 10, 7, CB.hi); // the window's gleam
        c.set(7, 9, CB.hi);
      },
    });
  }

  /* ---------- the rat hole ---------- */
  {
    const HOLE = hex('#0f0e13'),
      FUR = { hi: hex('#9a9088'), l: hex('#7a7068'), m: hex('#5c544e'), d: hex('#403a38'), dd: hex('#2a2626') },
      EYE = hex('#e9d45a'),
      PINK = hex('#c88a8a');
    add('rat-hole', {
      res: 3,
      w: 36,
      h: 27,
      need: 'used',
      f(c, used) {
        c.oval(7, 3, 28, 40, HOLE);
        c.clearRect(0, 25, 36, 41);
        c.rect(7, 16, 28, 24, HOLE);
        // gnawed wood and crumbs at the foot of it
        dots(c, '4,24 5,24 5,23 30,24 31,24 30,23 32,24', WD.l);
        dots(c, '6,24 29,24', WD.m);
        dots(c, '7,10 6,14 28,9 29,13', WD.d);
        if (!used) {
          c.rect(12, 14, 14, 16, EYE);
          c.rect(20, 14, 22, 16, EYE);
          c.set(13, 15, HOLE);
          c.set(21, 15, HOLE);
          c.set(12, 14, hex('#fff6b0'));
          c.set(20, 14, hex('#fff6b0'));
          return;
        }
        // it comes out
        c.oval(9, 9, 26, 26, FUR.m);
        c.clearRect(0, 25, 36, 28);
        c.oval(10, 9, 20, 17, FUR.l);
        c.oval(8, 7, 13, 12, FUR.d); // the ears
        c.oval(22, 7, 27, 12, FUR.d);
        c.oval(9, 8, 11, 10, PINK);
        c.oval(23, 8, 25, 10, PINK);
        c.poly([[13, 17], [22, 17], [19, 24], [16, 24]], FUR.l); // the snout
        c.rect(16, 22, 19, 24, PINK);
        c.row(22, 16, 19, hex('#e0a8a0'));
        c.rect(12, 14, 14, 16, EYE);
        c.rect(21, 14, 23, 16, EYE);
        c.set(13, 15, HOLE);
        c.set(22, 15, HOLE);
        c.set(12, 14, hex('#fff6b0'));
        c.set(21, 14, hex('#fff6b0'));
        c.row(24, 10, 14, FUR.d);
        c.row(24, 21, 25, FUR.dd);
        // whiskers
        c.line(15, 21, 9, 19, FUR.hi);
        c.line(15, 22, 8, 23, FUR.hi);
        c.line(20, 21, 26, 19, FUR.hi);
        c.line(20, 22, 27, 23, FUR.hi);
      },
    });
  }

  return done();
};
