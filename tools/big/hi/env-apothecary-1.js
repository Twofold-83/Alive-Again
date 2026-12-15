/* Apothecary, part 1 — a brass pestle and mortar and a stack of round pill boxes, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the pestle and mortar ---------- */
  {
    const POW = { hi: hex('#f2eee2'), l: hex('#dcd6c4'), m: hex('#b8b2a0'), d: hex('#8e8878') };
    const mortar = (c, powder) => {
      lathe(c, 13.5, [[12, 11.5], [14, 10.5], [16, 8.5], [22, 8], [27, 9], [29, 7], [30, 5], [31, 8], [33, 9.5]], BR);
      c.row(12, 2, 25, BR.hi);
      c.row(13, 3, 16, BR.l);
      c.row(19, 5, 22, BR.d); // two turned bands
      c.row(20, 5, 14, BR.hi);
      c.row(25, 5, 22, BR.d);
      c.row(33, 4, 23, BR.dd);
      c.col(8, 15, 27, BR.hi);
      c.oval(3, 10, 24, 14, BR.dd); // the mouth
      c.row(10, 6, 20, BR.l);
      if (powder) {
        c.oval(5, 9, 22, 13, POW.l);
        c.oval(8, 8, 18, 11, POW.hi);
        c.row(13, 8, 19, POW.d);
        dots(c, '12,10 16,9 9,12', POW.m);
      }
    };
    add('apoth-pestle-mortar-brass', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      u: [48, 36],
      f(c, used) {
        if (!used) {
          // the pestle, standing in the bowl
          thick(c, 14, 11, 23, 3, BR.m, 3);
          c.line(14, 11, 23, 3, BR.hi);
          c.line(16, 13, 25, 5, BR.d);
          c.oval(22, 2, 27, 6, BR.l);
          c.set(23, 3, BR.hi);
        }
        mortar(c, used);
        if (used) {
          // the pestle laid down beside it, white at the business end
          c.rect(27, 30, 43, 32, BR.m);
          c.row(30, 27, 43, BR.hi);
          c.row(32, 27, 43, BR.d);
          c.oval(41, 28, 45, 33, BR.l);
          c.rect(26, 29, 29, 33, POW.l);
          c.col(26, 30, 32, POW.hi);
          dots(c, '24,33 23,33 30,33 31,33 25,32', POW.m);
        }
      },
    });
  }

  /* ---------- pill boxes, stacked ---------- */
  {
    const CHIP = { hi: hex('#ece0c0'), l: hex('#d8c8a2'), m: hex('#bca982'), d: hex('#948262'), dd: hex('#665a44') };
    const pill = (c, cx, y0, y1, r, label, off = 0) => {
      lathe(c, cx, [[y0 + 3, r], [y1, r]], CHIP);
      lathe(c, cx + off, [[y0, r + 0.6], [y0 + 2, r + 0.6]], CHIP); // the lid
      c.row(y0, Math.ceil(cx + off - r), Math.floor(cx + off + r - 3), CHIP.hi);
      c.row(y0 + 3, Math.ceil(cx - r), Math.floor(cx + r), CHIP.dd);
      c.row(y1, Math.ceil(cx - r), Math.floor(cx + r), CHIP.dd);
      const lw = Math.round(r * 0.55);
      c.rect(Math.round(cx) - lw, y0 + 4, Math.round(cx) + lw, y1 - 1, PA.l); // a paper label
      c.row(y0 + 5, Math.round(cx) - lw + 1, Math.round(cx) + lw - 1, label);
      if (y1 - y0 > 7) c.row(y0 + 6, Math.round(cx) - lw + 1, Math.round(cx) + lw - 3, PA.d);
    };
    add('apoth-pill-boxes-stack', {
      res: 3,
      w: 33,
      h: 30,
      need: 'side used sideUsed',
      u: [36, 30],
      f(c, used) {
        pill(c, 16, 19, 27, 13.5, hex('#8f1d1d'));
        pill(c, 16, 11, 18, 10.5, hex('#3e4e6e'));
        pill(c, 16, 3, 10, 7.5, hex('#4a5e36'), used ? 3 : 0);
        if (used) {
          // the top lid pushed askew, pills rolled out
          c.rect(10, 2, 14, 2, WH.hi);
          for (const [x, y] of [[30, 26], [32, 23], [27, 17], [33, 27]]) {
            c.rect(x, y, x + 1, y + 1, WH.l);
            c.set(x, y, WH.hi);
            c.set(x + 1, y + 1, WH.d);
          }
        }
      },
    });
  }

  return done();
};
