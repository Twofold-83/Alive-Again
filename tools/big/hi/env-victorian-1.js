/* Victorian, part 1 — a brass chamber candlestick with its snuffer, drawn again finer than the stage's pixels (see _kit.js). */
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
    const WAX = { hi: hex('#f6f0dc'), l: hex('#e4dcc2'), m: hex('#c8bea0'), d: hex('#9c9274'), dd: hex('#6e6650') };
    add('chamber-candlestick-brass', {
      res: 3,
      w: 33,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        // the ring handle, the thumb plate on it
        c.oval(24, 22, 30, 30, BR.m);
        c.oval(26, 24, 28, 28, null);
        for (let y = 24; y <= 28; y++) for (let x = 26; x <= 28; x++) c.clear(x, y);
        c.rect(27, 20, 30, 21, BR.l);
        c.row(20, 27, 30, BR.hi);
        // the wide dish
        lathe(c, 14, [[28, 11], [29, 12], [31, 12], [32, 10], [33, 8]], BR);
        c.row(28, 3, 25, BR.hi);
        c.row(29, 3, 18, BR.l);
        c.row(33, 6, 22, BR.dd);
        // the socket and the candle
        lathe(c, 13, [[22, 3.5], [23, 3], [26, 2.5], [27, 4]], BR);
        c.row(22, 10, 16, BR.hi);
        c.rect(11, 9, 15, 21, WAX.m);
        c.col(11, 9, 21, WAX.hi);
        c.col(12, 9, 21, WAX.l);
        c.col(15, 10, 21, WAX.d);
        c.row(9, 11, 15, WAX.l);
        dots(c, '14,10 14,11 14,12 15,13 11,12 11,13', WAX.hi); // runs of wax
        c.set(10, 14, WAX.l);
        c.set(10, 15, WAX.m);
        c.col(13, 7, 8, INKY);
        // the snuffer, a little brass cone resting in the dish
        c.poly([[19, 27], [24, 27], [22, 20], [21, 20]], BR.m);
        c.line(19, 27, 21, 20, BR.hi);
        c.line(24, 27, 22, 20, BR.d);
        c.set(21, 19, BR.l);
        c.set(22, 18, BR.l);
        if (used) {
          art(c, 11, 1, ['..o..', '..o..', '.oyo.', '.oyo.', 'oywyo', 'oywyo', '.obo.'], { o: C.flame, y: C.flameLight, w: hex('#fff6c8'), b: hex('#5d7f8c') });
          c.row(9, 11, 15, hex('#f6e6b0'));
          c.col(11, 10, 14, hex('#fff6dc'));
        }
      },
      s(c, used) {
        // turned a quarter: the ring handle comes towards us, the snuffer sits behind the candle
        c.poly([[5, 27], [10, 27], [8, 20], [7, 20]], BR.m);
        c.line(5, 27, 7, 20, BR.hi);
        c.line(10, 27, 8, 20, BR.d);
        c.set(7, 19, BR.l);
        c.set(8, 18, BR.l);
        lathe(c, 14, [[28, 11], [29, 12], [31, 12], [32, 10], [33, 8]], BR);
        c.row(28, 3, 25, BR.hi);
        c.row(29, 3, 18, BR.l);
        c.row(33, 6, 22, BR.dd);
        lathe(c, 14, [[22, 3.5], [23, 3], [26, 2.5], [27, 4]], BR);
        c.row(22, 11, 17, BR.hi);
        c.rect(12, 9, 16, 21, WAX.m);
        c.col(12, 9, 21, WAX.hi);
        c.col(13, 9, 21, WAX.l);
        c.col(16, 10, 21, WAX.d);
        c.row(9, 12, 16, WAX.l);
        dots(c, '13,10 13,11 14,12 15,10 15,11 12,14', WAX.hi);
        c.set(17, 13, WAX.l);
        c.set(17, 14, WAX.m);
        c.col(14, 7, 8, INKY);
        // the ring seen edge-on, under its thumb plate
        c.rect(13, 25, 15, 32, BR.m);
        c.col(13, 25, 32, BR.hi);
        c.col(15, 25, 32, BR.dd);
        c.rect(12, 23, 16, 24, BR.l);
        c.row(23, 12, 16, BR.hi);
        c.set(16, 24, BR.d);
        if (used) {
          art(c, 12, 1, ['..o..', '..o..', '.oyo.', '.oyo.', 'oywyo', 'oywyo', '.obo.'], { o: C.flame, y: C.flameLight, w: hex('#fff6c8'), b: hex('#5d7f8c') });
          c.row(9, 12, 16, hex('#f6e6b0'));
          c.col(12, 10, 14, hex('#fff6dc'));
        }
      },
      sw: 30,
      after(c, view, used) {
        if (used) halo(c, /^side/.test(view) ? 14 : 13, 5, 8, 6, hex('#d9a84a'), 3);
      },
    });
  }

  return done();
};
