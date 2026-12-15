/* Old time, part 1 — a chamberstick, a school hand bell and a slate with its chalk, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the chamberstick ---------- */
  {
    const WAX = { hi: hex('#f6f0dc'), l: hex('#e4dcc2'), m: hex('#c8bea0'), d: hex('#9c9274'), dd: hex('#6e6650') };
    add('oldtime-chamberstick-candle', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        // a scroll handle on the right
        art(c, 22, 22, ['.hhh..', 'h..mm.', '...mm.', '..mmd.', '.mmd..', 'mmd...'], { h: BR.l, m: BR.m, d: BR.d });
        // the pan and its foot
        lathe(c, 13, [[27, 10.5], [28, 11], [29, 9], [30, 4], [31, 4], [32, 8], [33, 9]], BR);
        c.row(27, 3, 22, BR.hi);
        c.row(33, 5, 21, BR.dd);
        // the tall stem and the drip cup
        lathe(c, 13, [[17, 4], [18, 4.5], [19, 2], [22, 1.5], [23, 3], [24, 1.5], [26, 2.5]], BR);
        c.row(17, 9, 17, BR.hi);
        c.rect(11, 6, 15, 16, WAX.m);
        c.col(11, 6, 16, WAX.hi);
        c.col(12, 6, 16, WAX.l);
        c.col(15, 7, 16, WAX.d);
        dots(c, '14,7 14,8 15,9 10,12 10,13', WAX.l);
        c.col(13, 4, 5, INKY);
        if (used) {
          art(c, 11, 0, ['..o..', '.oyo.', '.oyo.', 'oywyo', '.obo.'], { o: C.flame, y: C.flameLight, w: hex('#fff6c8'), b: hex('#5d7f8c') });
          c.row(6, 11, 15, hex('#f6e6b0'));
        }
      },
      s(c, used) {
        // turned a quarter: the scroll handle points at us, seen end-on before the pan
        lathe(c, 13, [[27, 10.5], [28, 11], [29, 9], [30, 4], [31, 4], [32, 8], [33, 9]], BR);
        c.row(27, 3, 22, BR.hi);
        c.row(33, 5, 21, BR.dd);
        lathe(c, 13, [[17, 4], [18, 4.5], [19, 2], [22, 1.5], [23, 3], [24, 1.5], [26, 2.5]], BR);
        c.row(17, 9, 17, BR.hi);
        c.rect(11, 6, 15, 16, WAX.m);
        c.col(11, 6, 16, WAX.hi);
        c.col(12, 6, 16, WAX.l);
        c.col(15, 7, 16, WAX.d);
        dots(c, '12,7 13,8 16,10 16,11 13,12', WAX.l);
        c.col(13, 4, 5, INKY);
        art(c, 11, 21, ['.hhh.', 'hlmmd', 'hm.md', 'hm.md', 'hlmmd', '.lmd.', '.lmd.', '.lmd.', '.mdd.'], { h: BR.hi, l: BR.l, m: BR.m, d: BR.d });
        c.rect(13, 23, 13, 24, BR.dd); // the eye of the scroll
        if (used) {
          art(c, 11, 0, ['..o..', '.oyo.', '.oyo.', 'oywyo', '.obo.'], { o: C.flame, y: C.flameLight, w: hex('#fff6c8'), b: hex('#5d7f8c') });
          c.row(6, 11, 15, hex('#f6e6b0'));
        }
      },
      sw: 27,
      after(c, view, used) {
        if (used) halo(c, 13, 3, 8, 5, hex('#d9a84a'), 3);
      },
    });
  }

  /* ---------- the school hand bell ---------- */
  {
    const HW = { hi: hex('#6e5a48'), l: hex('#4e3e32'), m: hex('#382c24'), d: hex('#261e1a'), dd: hex('#181412') };
    const bell = (c) => {
      lathe(c, 13, [[2, 2], [4, 3], [6, 2], [10, 2.5], [13, 2], [15, 2.5]], HW); // the turned handle
      c.rect(11, 15, 15, 16, BR.d); // the ferrule
      lathe(c, 13, [[17, 3.5], [19, 5], [24, 6.5], [29, 8], [32, 10.5], [33, 11]], BR);
      c.row(17, 10, 16, BR.hi);
      c.row(30, 4, 22, BR.d); // a turned line near the lip
      c.row(33, 2, 24, BR.dd);
      c.col(8, 22, 29, BR.hi);
      c.col(9, 20, 24, BR.hi);
    };
    add('oldtime-school-hand-bell', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      u: [36, 30],
      f(c, used) {
        if (!used) return bell(c);
        topple(c, 27, 36, 0, 3, bell); // swung: the mouth to the left, the handle in the hand
        c.rect(4, 17, 6, 19, IR.m); // the clapper, seen in the mouth
        c.set(4, 17, IR.hi);
      },
      after(c, view, used) {
        if (!used) return;
        dots(c, '3,2 5,1 7,2 9,1 2,5', hex('#c8bea3')); // it rings
      },
    });
  }

  /* ---------- the slate and its chalk ---------- */
  {
    const SL = { hi: hex('#6e7078'), l: hex('#565862'), m: hex('#40424c'), d: hex('#30323a'), dd: hex('#22232a') },
      CHK = hex('#e4dfd0');
    add('oldtime-slate-and-chalk', {
      res: 3,
      w: 33,
      h: 36,
      need: 'side used sideUsed',
      sw: 18,
      f(c, used) {
        c.rect(2, 2, 26, 33, PW.m);
        c.rect(2, 2, 26, 3, PW.hi);
        c.rect(2, 2, 3, 33, PW.l);
        c.rect(25, 4, 26, 33, PW.d);
        c.rect(4, 32, 26, 33, PW.dd);
        dots(c, '3,3 25,3 3,32 25,32', IR.l); // pegged corners
        c.rect(5, 5, 23, 30, SL.m);
        c.row(5, 5, 23, SL.dd);
        c.col(5, 5, 30, SL.dd);
        c.line(8, 26, 14, 20, SL.l); // an old sheen, a chip
        c.set(21, 8, SL.hi);
        c.col(14, 0, 1, hex('#84482a')); // a loop of string
        if (!used) dots(c, '9,9 10,9 11,10 17,14', SL.l); // ghosts of old chalk
        else {
          // a sum in strokes: tally marks, a line, an answer
          for (const x of [8, 10, 12, 14]) c.col(x, 8, 12, CHK);
          c.line(7, 12, 15, 8, CHK);
          for (const x of [18, 20]) c.col(x, 8, 12, CHK);
          for (const x of [9, 11, 13]) c.col(x, 15, 19, CHK);
          c.row(21, 7, 21, CHK);
          for (const x of [8, 10, 12, 14]) c.col(x, 23, 27, CHK);
          c.line(7, 27, 15, 23, CHK);
          for (const x of [17, 19, 21]) c.col(x, 23, 27, CHK);
          dots(c, '16,16 17,17 16,18 18,16 6,29 9,29', hex('#8d8a84'));
        }
        c.rect(27, 32, 30, 33, CHK); // the chalk
        c.set(27, 32, hex('#fbf8ee'));
        c.set(30, 33, hex('#a09a8a'));
      },
      s(c, used) {
        // leaning, edge-on
        c.poly([[4, 33], [7, 33], [13, 3], [10, 2]], PW.m);
        c.line(4, 33, 10, 2, PW.hi);
        c.line(7, 33, 13, 3, PW.d);
        c.line(6, 31, 11, 5, used ? CHK : SL.m);
        c.line(6, 33, 12, 3, SL.dd);
        c.rect(12, 32, 15, 33, CHK);
        c.set(12, 32, hex('#fbf8ee'));
      },
    });
  }

  return done();
};
