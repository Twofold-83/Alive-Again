/* Basement, part 1 — a box of rat poison, and what it does, drawn again finer than the stage's pixels (see _kit.js). */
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
    const YB = { hi: hex('#e8d070'), l: hex('#d0b44a'), m: hex('#b0942e'), d: hex('#8a7222'), dd: hex('#5e4e1a') },
      LAB = hex('#8f1d1d'),
      LABL = hex('#b3342c'),
      PEL = hex('#3e8a86'),
      PELL = hex('#6ebcb4'),
      FUR = { hi: hex('#9a9088'), l: hex('#847a72'), m: hex('#6a625c'), d: hex('#4c4642'), dd: hex('#33302e') },
      PINK = hex('#c88a8a');
    const skull = (c, x, y) => {
      art(c, x, y, ['.wwwww.', 'wwwwwww', 'wkkwkkw', 'wkkwkkw', 'wwwkwww', '.wwwww.', '.wkwkw.'], { w: WH.l, k: INKY });
      c.row(y, x + 1, x + 3, WH.hi);
    };
    const pellets = (c, x0, x1, y, n = 2) => {
      for (let x = x0; x <= x1; x += n + 1) {
        c.rect(x, y - ((x * 3) % 2), x + 1, y, PEL);
        c.set(x, y - ((x * 3) % 2), PELL);
      }
    };
    const box = (c, w) => {
      const x1 = w - 3;
      slab(c, 4, 4, x1 - 2, 33, YB);
      c.rect(3, 2, x1 - 1, 5, YB.l); // the lid flaps
      c.row(2, 3, x1 - 1, YB.hi);
      c.row(5, 4, x1 - 2, YB.d);
      c.rect(4, 31, x1 - 2, 33, YB.d);
      if (w > 30) {
        c.rect(8, 9, 25, 27, LAB);
        c.frame(8, 9, 25, 27, LABL);
        skull(c, 13, 11);
        c.line(11, 20, 22, 25, WH.l); // crossed bones
        c.line(22, 20, 11, 25, WH.l);
        dots(c, '10,20 23,20 10,25 23,25', WH.hi);
        c.rect(11, 29, 22, 29, YB.dd);
      } else {
        c.rect(7, 9, x1 - 5, 27, YB.d); // the plain side
        c.rect(8, 10, x1 - 6, 12, YB.dd);
        c.rect(8, 15, x1 - 8, 15, YB.dd);
        c.rect(8, 18, x1 - 7, 18, YB.dd);
      }
      pellets(c, 2, 5, 33, 2);
      pellets(c, x1 - 3, x1, 33, 2);
    };
    const fallen = (c, w, side) => {
      // the box on its back, the dead rat beside it
      const bw = side ? 22 : 30;
      slab(c, 2, 18, bw, 33, YB);
      c.rect(2, 15, bw, 18, YB.l);
      c.row(15, 2, bw, YB.hi);
      c.row(18, 2, bw, YB.d);
      c.rect(2, 31, bw, 33, YB.d);
      if (!side) {
        c.rect(8, 20, 24, 30, LAB);
        skull(c, 13, 22);
        c.frame(8, 20, 24, 30, LABL);
      } else c.rect(6, 22, bw - 5, 29, YB.d);
      const rx = bw + 6;
      pellets(c, bw + 2, w - 4, 33, 4);
      c.oval(rx, 22, rx + 22, 33, FUR.m); // the rat, on its back
      c.clearRect(rx, 34, rx + 24, 36);
      c.oval(rx + 1, 22, rx + 16, 28, FUR.l);
      c.oval(rx + 3, 23, rx + 9, 25, FUR.hi);
      c.oval(rx + 16, 24, rx + 26, 33, FUR.m); // its head
      c.poly([[rx + 24, 27], [rx + 29, 31], [rx + 24, 33]], FUR.l);
      c.set(rx + 29, 31, PINK);
      c.set(rx + 28, 31, PINK);
      c.oval(rx + 17, 21, rx + 20, 25, PINK); // an ear
      art(c, rx + 21, 27, ['k.k', '.k.', 'k.k'], { k: INKY }); // a crossed-out eye
      c.col(rx + 5, 18, 22, PINK); // stiff feet in the air
      c.col(rx + 11, 18, 22, PINK);
      c.set(rx + 4, 18, PINK);
      c.set(rx + 12, 18, PINK);
      c.row(33, rx + 2, rx + 24, FUR.dd);
      // the tail
      c.line(rx, 30, rx - 3, 32, PINK);
      c.row(33, rx - 4, rx - 1, PINK);
    };
    add('rat-poison-box', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 27,
      u: [72, 36],
      su: [57, 36],
      f(c, used) {
        used ? fallen(c, 72, false) : box(c, 36);
      },
      s(c, used) {
        used ? fallen(c, 57, true) : box(c, 27);
      },
    });
  }

  return done();
};
