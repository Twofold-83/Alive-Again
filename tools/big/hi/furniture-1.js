/* Old house furniture, part 1 — a footstool and a pile of old books, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the footstool ---------- */
  {
    const PL = { hi: hex('#c88a9a'), l: hex('#a86a7c'), m: hex('#884e62'), d: hex('#66384a'), dd: hex('#442434') };
    const stool = (c) => {
      c.rect(3, 4, 32, 14, PL.m); // the stuffed top
      c.rect(2, 6, 33, 13, PL.m);
      c.row(4, 4, 31, PL.hi);
      c.rect(3, 5, 28, 6, PL.l);
      c.col(2, 6, 12, PL.l);
      c.rect(31, 7, 33, 13, PL.d);
      c.row(14, 3, 32, PL.dd);
      c.row(13, 3, 32, PL.d);
      for (const x of [10, 17, 25]) {
        c.rect(x, 8, x + 1, 9, PL.dd); // buttons, the cloth pulled in around them
        c.set(x, 8, BR.l);
        c.set(x - 1, 9, PL.d);
        c.set(x + 2, 9, PL.d);
      }
      for (let x = 4; x <= 31; x += 3) c.set(x, 15, BR.m); // brass nails
      c.rect(3, 15, 32, 17, WD.m);
      c.row(16, 3, 32, WD.l);
      for (let x = 4; x <= 31; x += 3) c.set(x, 15, BR.l);
      c.row(17, 3, 32, WD.dd);
      for (const x of [5, 27]) {
        lathe(c, x + 1.5, [[18, 2], [19, 2.5], [20, 1.5], [22, 1.5], [24, 2.5]], WD);
      }
    };
    /* its short end: the top bulges, one button, the two legs of this end close together */
    const end = (c) => {
      c.rect(4, 4, 19, 14, PL.m);
      c.rect(2, 7, 21, 13, PL.m);
      c.rect(3, 5, 20, 13, PL.m);
      c.row(4, 5, 18, PL.hi);
      c.rect(4, 5, 15, 6, PL.l);
      c.col(2, 7, 12, PL.l);
      c.col(3, 5, 8, PL.l);
      c.rect(19, 7, 21, 13, PL.d);
      c.col(20, 5, 6, PL.d);
      c.row(14, 3, 20, PL.dd);
      c.row(13, 3, 20, PL.d);
      c.rect(11, 8, 12, 9, PL.dd); // the one button of this end
      c.set(11, 8, BR.l);
      c.set(10, 9, PL.d);
      c.set(13, 9, PL.d);
      c.line(6, 7, 9, 9, PL.d); // the cloth drawn in to it
      c.line(17, 7, 14, 9, PL.d);
      c.rect(3, 15, 20, 17, WD.m);
      c.row(16, 3, 20, WD.l);
      for (let x = 4; x <= 19; x += 3) c.set(x, 15, BR.l);
      c.row(17, 3, 20, WD.dd);
      for (const x of [4, 16]) lathe(c, x + 1.5, [[18, 2], [19, 2.5], [20, 1.5], [22, 1.5], [24, 2.5]], WD);
    };
    add('footstool', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      u: [27, 36],
      sw: 24,
      su: [27, 24],
      f(c, used) {
        used ? topple(c, 36, 27, 0, 0, stool) : stool(c);
      },
      s(c, used) {
        used ? topple(c, 24, 27, 0, 0, end) : end(c);
      },
    });
  }

  /* ---------- a pile of old books ---------- */
  {
    const COVERS = [hex('#6b2332'), hex('#28304e'), hex('#2e4835'), hex('#a07e2c'), hex('#565663')];
    const pile = (c, w, oy, side) => {
      const b = c.h - 3;
      let y = b;
      const rows = side ? [[2, w - 3, 6], [4, w - 4, 6], [3, w - 6, 7], [5, w - 4, 6], [6, w - 6, 6]] : [[2, w - 3, 6], [4, w - 5, 6], [3, w - 4, 7], [6, w - 5, 6], [7, w - 8, 6]];
      rows.forEach(([x0, x1, h], i) => {
        const p = P(COVERS[i]),
          y0 = y - h + 1;
        c.rect(x0, y0, x1, y, p.m);
        c.row(y0, x0, x1, p.l);
        c.row(y, x0, x1, p.dd);
        if (side) {
          // the fore-edge: pages between the boards
          c.rect(x0 + 1, y0 + 1, x1 - 1, y - 1, PA.l);
          for (let yy = y0 + 2; yy < y; yy += 2) c.row(yy, x0 + 1, x1 - 1, PA.d);
          c.col(x0 + 1, y0 + 1, y - 1, PA.hi);
          c.set(x1 - 3, y0 + 1, PA.d);
        } else {
          c.col(x0, y0, y, p.l);
          c.col(x0 + 3, y0 + 1, y - 1, p.d); // raised bands on the spine
          c.col(x1 - 3, y0 + 1, y - 1, p.d);
          c.rect(x0 + 6, y0 + 1, x0 + 13, y0 + (h > 4 ? 2 : 1), i === 3 ? hex('#4a3a1c') : BR.l); // a title bar
          c.set(x0 + 6, y0 + 1, i === 3 ? hex('#6e5626') : BR.hi);
          c.col(x1, y0, y, p.d);
          if (i % 2) dots(c, `${x1 - 6},${y - 1} ${x1 - 7},${y - 1}`, p.d);
        }
        y -= h;
      });
      dots(c, `5,${b - 4} ${w - 8},${b - 15} 9,${b - 21}`, hex('#8d8a84')); // dust
      return y;
    };
    const open = (c, w, y) => {
      const m = Math.round((w - 1) / 2);
      c.rect(4, y - 1, w - 5, y, hex('#4a2f22'));
      c.poly([[4, y - 2], [m - 1, y - 2], [m - 1, y - 6], [6, y - 5], [4, y - 3]], PA.l);
      c.poly([[m + 1, y - 2], [w - 5, y - 2], [w - 5, y - 3], [w - 7, y - 5], [m + 1, y - 6]], PA.m);
      c.col(m, y - 6, y - 1, PA.dd);
      c.line(6, y - 5, m - 1, y - 6, PA.hi);
      for (let x = 7; x < m - 1; x += 2) c.set(x, y - 4, PA.d);
      for (let x = m + 3; x < w - 7; x += 2) c.set(x, y - 4, PA.dd);
      c.col(m + 2, y - 4, y + 2, RD.d); // a ribbon marker
    };
    add('book-pile', {
      res: 3,
      w: 33,
      h: 36,
      need: 'side used sideUsed',
      sw: 27,
      u: [33, 42],
      su: [27, 42],
      f(c, used) {
        const y = pile(c, 33, 0, false);
        if (used) open(c, 33, y);
      },
      s(c, used) {
        const y = pile(c, 27, 0, true);
        if (used) open(c, 27, y);
      },
    });
  }

  return done();
};
