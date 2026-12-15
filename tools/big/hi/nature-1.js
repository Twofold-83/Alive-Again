/* Nature, part 1 — a brown mushroom, a glowing blue one and a starfish, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- mushrooms ---------- */
  {
    const mushroom = (c, cap, spot, stem, bitten) => {
      // the stem, with its ring
      lathe(c, 16, [[14, 3], [20, 3.5], [27, 5]], stem);
      c.row(17, 12, 20, stem.l);
      c.row(18, 12, 20, stem.d);
      c.set(11, 18, stem.l);
      c.row(27, 12, 20, stem.dd);
      // the cap
      for (let y = 2; y <= 13; y++) {
        const r = 14 * Math.sqrt(1 - ((13 - y) / 12) ** 2);
        for (let x = Math.ceil(16 - r); x <= 16 + r; x++) {
          const t = (x - 16) / 14 + (y - 8) / 14;
          c.set(x, y, t < -0.55 ? cap.hi : t < -0.2 ? cap.l : t < 0.45 ? cap.m : cap.d);
        }
      }
      c.row(14, 3, 29, cap.dd); // the gills under the brim
      c.row(15, 6, 26, stem.dd);
      for (let x = 7; x <= 25; x += 2) c.set(x, 15, stem.d);
      for (const [x, y, w] of [[8, 6, 3], [15, 4, 2], [20, 8, 3], [11, 10, 2], [24, 11, 2], [5, 11, 2]]) {
        c.rect(x, y, x + w - 1, y + 1, spot);
        c.set(x + w - 1, y + 1, cap.d);
      }
      if (bitten) {
        // a bite out of the brim
        for (let y = 5; y <= 15; y++) for (let x = 22; x <= 31; x++) if ((x - 29) ** 2 + (y - 10) ** 2 <= 30) c.clear(x, y);
        for (let y = 4; y <= 15; y++)
          for (let x = 20; x <= 28; x++)
            if (c.get(x, y) && !c.get(x + 1, y) && y < 14) {
              c.set(x, y, stem.l);
              if (y % 2) c.set(x - 1, y, stem.m);
            }
      }
    };
    const BRN = { hi: hex('#c88a5a'), l: hex('#a8623a'), m: C.rust, d: hex('#623420'), dd: hex('#40221a') },
      BLU = { hi: hex('#c2ecf2'), l: hex('#7cc0dc'), m: hex('#4a94b8'), d: hex('#2e6a8e'), dd: hex('#1e4664') },
      ST1 = { hi: hex('#ece0c4'), l: hex('#d2c2a0'), m: hex('#b09c78'), d: hex('#86724e'), dd: hex('#5a4a34') },
      ST2 = { hi: hex('#e4f6f6'), l: hex('#b6dce2'), m: hex('#86b6c6'), d: hex('#5a8aa2'), dd: hex('#34587a') };
    add('mushroom-brown', {
      res: 3,
      w: 33,
      h: 30,
      need: 'used',
      f(c, used) {
        mushroom(c, BRN, C.woodPale, ST1, used);
      },
    });
    add('mushroom-glow', {
      res: 3,
      w: 33,
      h: 30,
      need: 'used',
      f(c, used) {
        mushroom(c, BLU, hex('#e4fbff'), ST2, used);
        dots(c, '14,21 17,23 15,25', hex('#e4fbff'));
      },
    });
  }

  /* ---------- a starfish ---------- */
  {
    const SF = { hi: hex('#f0b070'), l: hex('#d98b4a'), m: hex('#b86a34'), d: hex('#8a4a26'), dd: hex('#5e321c') };
    add('starfish', {
      res: 3,
      w: 36,
      h: 33,
      f(c) {
        const cx = 17.5,
          cy = 17.5,
          tips = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          tips.push([cx + Math.cos(a) * 15.5, cy + Math.sin(a) * 15]);
        }
        for (let y = 2; y <= 30; y++)
          for (let x = 2; x <= 33; x++) {
            // inside if close enough to one of the arms' centre lines, thinner toward the tip
            let best = 9;
            for (const [tx, ty] of tips) {
              const dx = tx - cx,
                dy = ty - cy,
                L = Math.hypot(dx, dy),
                t = Math.max(0, Math.min(1, ((x - cx) * dx + (y - cy) * dy) / (L * L))),
                d = Math.hypot(x - cx - dx * t, y - cy - dy * t),
                wid = 5.2 * (1 - t) + 0.9;
              best = Math.min(best, d / wid);
            }
            if (best > 1) continue;
            const t = (x - cx) / 16 + (y - cy) / 16;
            c.set(x, y, best < 0.28 ? (t < 0 ? SF.hi : SF.l) : t < -0.25 ? SF.l : t < 0.4 ? SF.m : SF.d);
          }
        for (const [tx, ty] of tips)
          for (let k = 2; k <= 8; k += 2) {
            const x = Math.round(cx + ((tx - cx) * k) / 10),
              y = Math.round(cy + ((ty - cy) * k) / 10);
            c.set(x, y, hex('#f6d6a0')); // the knobs along each arm
            c.set(x + 1, y + 1, SF.d);
          }
        c.rect(17, 17, 18, 18, SF.dd);
      },
    });
  }

  return done();
};
