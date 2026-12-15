/* Ordinary: commodities, part 2 — a block of ice in sawdust, a stack of lead ingots and soap bars stacked to dry, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- a block of ice in sawdust ---------- */
  {
    const IC = { hi: hex('#e6f2f2'), l: hex('#b4d2d8'), m: hex('#86b0be'), d: hex('#5e8a9e'), dd: hex('#40667c') },
      SD = { l: hex('#d0b078'), m: hex('#b09058'), d: hex('#866a3e') };
    const dust = (c, x0, x1, y) => {
      c.row(y, x0, x1, SD.m);
      c.row(y - 1, x0 + 2, x1 - 2, SD.m);
      for (let x = x0 + 1; x < x1; x += 2) c.set(x, y - ((x * 7) % 3 === 0 ? 1 : 0), (x * 5) % 3 ? SD.l : SD.d);
      for (let x = x0 + 4; x < x1 - 3; x += 5) c.set(x, y - 2, SD.m);
    };
    const block = (c, x0, x1) => {
      const y0 = 11,
        y1 = 31;
      c.rect(x0, y0, x1, y1, IC.m);
      c.rect(x0, y0, x1, y0 + 3, IC.l); // the top face
      c.row(y0, x0, x1, IC.hi);
      c.col(x0, y0, y1, IC.l);
      c.rect(x1 - 2, y0 + 4, x1, y1, IC.d);
      c.rect(x0, y1 - 1, x1, y1, IC.d);
      c.row(y0 + 4, x0 + 1, x1 - 3, IC.d);
      // streaks and trapped air
      c.line(x0 + 3, y0 + 14, x0 + 9, y0 + 7, IC.hi);
      c.line(x0 + 4, y0 + 16, x0 + 12, y0 + 7, IC.l);
      c.line(x1 - 9, y1 - 3, x1 - 5, y1 - 8, IC.l);
      dots(c, `${x0 + 12},${y0 + 12} ${x0 + 13},${y0 + 13} ${x1 - 6},${y0 + 9} ${x0 + 6},${y1 - 4}`, IC.dd);
      // sawdust stuck to it
      for (let x = x0 + 1; x < x1; x += 3) c.set(x, y1 - ((x * 3) % 4), (x * 5) % 3 ? SD.l : SD.m);
      dots(c, `${x0 + 2},${y0 + 2} ${x0 + 8},${y0 + 1} ${x1 - 4},${y0 + 2} ${x1 - 8},${y0 + 16}`, SD.l);
    };
    const melt = (c, w) => {
      c.oval(2, 15, w - 3, 21, hex('#587a88')); // the puddle
      c.oval(5, 16, w - 10, 19, hex('#7fa6b4'));
      c.row(17, 8, 16, WATERL);
      dust(c, 2, 12, 21);
      dust(c, w - 16, w - 3, 21);
      const x0 = Math.round(w * 0.22),
        x1 = Math.round(w * 0.72);
      c.oval(x0, 2, x1, 30, IC.m);
      c.clearRect(0, 21, w, 30);
      c.rect(x0, 13, x1, 20, IC.m);
      c.oval(x0 + 1, 2, x1 - 3, 12, IC.l);
      c.oval(x0 + 4, 3, x0 + 12, 6, IC.hi);
      c.col(x0, 12, 20, IC.l);
      c.rect(x1 - 2, 10, x1, 20, IC.d);
      c.row(20, x0, x1, IC.d);
      c.line(x0 + 4, 17, x0 + 9, 10, IC.hi);
      dots(c, `${x0 + 6},19 ${x1 - 6},18 ${x0 + 12},15`, SD.l);
      dots(c, `${x0 - 1},19 ${x0 - 1},20 ${x1 + 1},18 ${x1 + 1},19`, WATERL); // drips
    };
    add('ice-block-sawdust', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 30,
      u: [51, 24],
      su: [42, 24],
      f(c, used) {
        if (used) return melt(c, 51);
        dust(c, 2, 33, 33);
        block(c, 6, 29);
        // iron tongs biting the top
        c.oval(15, 2, 20, 5, IR.m);
        c.rect(17, 3, 18, 4, null);
        thick(c, 16, 5, 7, 9, IR.m, 2);
        thick(c, 18, 5, 27, 9, IR.d, 2);
        c.rect(4, 10, 5, 15, IR.m);
        c.rect(29, 10, 30, 15, IR.d);
        c.rect(5, 9, 7, 10, IR.l);
        c.rect(28, 9, 30, 10, IR.m);
        c.set(6, 15, IR.hi);
        c.set(29, 15, IR.m);
      },
      s(c, used) {
        if (used) return melt(c, 42);
        dust(c, 2, 27, 33);
        block(c, 5, 24);
        c.oval(13, 2, 16, 5, IR.m);
        c.rect(14, 5, 15, 16, IR.m); // the tongs edge-on
        c.col(14, 5, 16, IR.hi);
        c.rect(13, 14, 16, 16, IR.d);
      },
    });
  }

  /* ---------- lead ingots, stacked crosswise (the main picture is the long side) ---------- */
  {
    const LD = { hi: hex('#a4a6b0'), l: hex('#84868f'), m: hex('#686a74'), d: hex('#4c4e58'), dd: hex('#34353e') };
    /** An ingot seen from its long side: x0..x1, 6 high from y. */
    const long = (c, x0, x1, y) => {
      c.poly([[x0 + 2, y], [x1 - 2, y], [x1, y + 5], [x0, y + 5]], LD.m);
      c.row(y, x0 + 2, x1 - 2, LD.hi);
      c.row(y + 1, x0 + 2, x1 - 3, LD.l);
      c.row(y + 5, x0, x1, LD.dd);
      c.row(y + 4, x0 + 1, x1, LD.d);
      c.rect(x0 + 8, y + 2, x0 + 12, y + 3, LD.d); // a stamp, worn blank
      c.row(y + 3, x0 + 8, x0 + 12, LD.l);
      c.set(x1 - 6, y + 2, LD.d);
    };
    /** An ingot seen from its end: a trapezoid 8 wide. */
    const end = (c, x, y) => {
      c.poly([[x + 2, y], [x + 6, y], [x + 8, y + 5], [x, y + 5]], LD.m);
      c.row(y, x + 2, x + 6, LD.hi);
      c.line(x + 1, y + 1, x, y + 4, LD.l);
      c.line(x + 7, y + 1, x + 8, y + 4, LD.d);
      c.row(y + 5, x, x + 8, LD.dd);
      c.set(x + 4, y + 3, LD.d);
    };
    const pile = (c, x0, n, first, used, gapLong) => {
      const b = c.h - 3;
      for (let i = 0; i < 4; i++) {
        const y = b - 5 - i * 6,
          isLong = (i % 2 === 0) === first,
          top = i === 3 && used;
        if (isLong) long(c, x0 + (top ? 5 : 0), x0 + n * 10 - 2 - (top && gapLong ? 0 : 0), y);
        else for (let k = 0; k < n; k++) if (!(top && k === 1)) end(c, x0 + k * 10, y);
      }
    };
    add('lead-ingots-stacked', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 30,
      u: [66, 30],
      su: [45, 30],
      f(c, used) {
        pile(c, 3, 3, true, used);
        if (used) long(c, 36, 62, 22);
      },
      s(c, used) {
        pile(c, 0, 3, false, used, true);
        if (used) {
          c.clearRect(0, 3, 7, 8); // the top bar shoved askew
          end(c, 34, 22);
        }
      },
    });
  }

  /* ---------- soap bars stacked to dry ---------- */
  {
    const SP = { hi: hex('#f0e6b8'), l: hex('#dcd09a'), m: hex('#c2b47c'), d: hex('#9a8c5c'), dd: hex('#6e6440') };
    const bar = (c, x0, x1, y) => {
      c.rect(x0, y, x1, y + 3, SP.m);
      c.row(y, x0, x1, SP.hi);
      c.col(x0, y + 1, y + 3, SP.l);
      c.row(y + 3, x0, x1, SP.d);
      c.col(x1, y, y + 3, SP.d);
      c.set(x0 + 3, y + 2, SP.d); // rough cut
      if (x1 - x0 > 10) dots(c, `${x1 - 5},${y + 1} ${x0 + 9},${y + 2}`, SP.l);
    };
    const tower = (c, x0, first, lean) => {
      const b = c.h - 3;
      c.rect(x0 - 3, b - 1, x0 + 28, b, PW.m); // the board
      c.row(b - 1, x0 - 3, x0 + 28, PW.l);
      c.row(b, x0 - 3, x0 + 28, PW.dd);
      for (let i = 0; i < 6; i++) {
        const y = b - 5 - i * 4,
          o = x0 + (lean ? Math.round(i * i * 0.2) : 0);
        if ((i % 2 === 0) === first) bar(c, o + 1, o + 24, y);
        else {
          bar(c, o + 2, o + 8, y);
          bar(c, o + 17, o + 23, y);
          if (!(lean && i === 5)) bar(c, o + 10, o + 15, y);
        }
      }
    };
    const halves = (c, x) => {
      const b = c.h - 3;
      bar(c, x, x + 7, b - 3);
      bar(c, x + 11, x + 18, b - 3);
      c.col(x + 7, b - 3, b, SP.hi); // the fresh cut faces
      c.col(x + 11, b - 3, b, SP.hi);
      dots(c, `${x + 9},${b} ${x + 8},${b}`, SP.l); // crumbs
    };
    add('soap-bars-drying', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      u: [60, 30],
      su: [57, 30],
      f(c, used) {
        tower(c, 5, true, used);
        if (used) halves(c, 39);
      },
      s(c, used) {
        tower(c, 5, false, used);
        if (used) halves(c, 37);
      },
    });
  }

  return done();
};
