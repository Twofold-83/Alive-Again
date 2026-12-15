/* Porch, garden & graveyard, part 1 — a rotten pumpkin, drawn again finer than the stage's pixels (see _kit.js). */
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
    const PM = { hi: hex('#d89a52'), l: hex('#c07a38'), m: hex('#a05e2c'), d: hex('#7a4424'), dd: hex('#52301e') },
      MOULD = hex('#8a9a78'),
      MOULDL = hex('#c2ccb4'),
      ROT = hex('#2a1c16');
    add('pumpkin-rotten', {
      res: 3,
      w: 36,
      h: 30,
      need: 'used',
      f(c, used) {
        // slumped: wide and low, the crown fallen in
        for (let y = 7; y <= 27; y++)
          for (let x = 2; x <= 33; x++) {
            const u = (x - 17.5) / 16,
              v = (y - 18) / 10.5,
              sag = 0.16 * Math.cos(u * 5),
              d = u * u + (v + (v < 0 ? sag : 0)) ** 2;
            if (d > 1) continue;
            const rib = Math.abs(((u * 2.6 + 4) % 1) - 0.5),
              t = u * 0.7 + v * 0.6;
            c.set(x, y, rib < 0.08 ? PM.d : t < -0.5 ? PM.hi : t < -0.1 ? PM.l : t < 0.45 ? PM.m : PM.d);
          }
        c.row(27, 6, 29, PM.dd);
        // the stem, bent over
        c.rect(15, 4, 18, 8, hex('#4a5e36'));
        c.rect(17, 2, 21, 4, hex('#4a5e36'));
        c.row(2, 17, 20, hex('#6e8250'));
        c.col(15, 5, 8, hex('#6e8250'));
        // the face, caved in
        const IN = used ? hex('#e9a03a') : ROT,
          INL = used ? hex('#fff0a0') : hex('#3e2a20');
        c.poly([[8, 13], [13, 15], [9, 17]], IN);
        c.poly([[26, 13], [21, 15], [25, 17]], IN);
        c.poly([[9, 21], [13, 20], [17, 22], [21, 20], [26, 21], [23, 24], [18, 25], [12, 24]], IN);
        dots(c, '10,15 24,15 14,22 19,23 22,22', INL);
        if (used) dots(c, '11,15 25,15 13,22 17,23 21,22 16,24', hex('#f6d27a'));
        c.rect(14, 20, 15, 21, PM.m); // a tooth left
        c.rect(19, 23, 20, 24, PM.m);
        // mould, wet rot
        dots(c, '5,19 6,20 5,21 6,22 28,22 29,23 30,20 20,10 21,10 22,11 12,9 4,16', MOULD);
        dots(c, '6,21 29,22 21,11 5,20', MOULDL);
        dots(c, '16,12 17,13 18,12 27,25 8,25 9,26', PM.dd);
      },
      after(c, view, used) {
        if (used) halo(c, 17, 17, 17, 13, hex('#d98b2b'), 3);
      },
    });
  }

  return done();
};
