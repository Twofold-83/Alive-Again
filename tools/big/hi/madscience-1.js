/* Laboratory, asylum & hospital, part 1 — a trepan, an electrode helmet, a rack of test tubes and a gas mask, drawn again finer than the stage's pixels (see _kit.js). */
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

  const BLOOD = hex('#8f1d1d'),
    BLOODL = hex('#b3342c');

  /* ---------- the trepan ---------- */
  add('trepan-drill', {
    res: 3,
    w: 30,
    h: 33,
    need: 'used',
    f(c, used) {
      // the wooden T handle
      c.rect(3, 3, 26, 7, WD.m);
      c.rect(2, 4, 27, 6, WD.m);
      c.row(3, 3, 26, WD.hi);
      c.row(4, 2, 24, WD.l);
      c.row(7, 3, 26, WD.dd);
      c.rect(24, 4, 27, 6, WD.d);
      dots(c, '8,5 9,5 18,5', WD.d);
      c.rect(12, 7, 17, 9, BR.m); // the brass ferrule
      c.row(7, 12, 16, BR.hi);
      // the steel shaft, a stop collar on it
      c.rect(14, 10, 15, 23, ST.m);
      c.col(14, 10, 23, ST.hi);
      c.rect(12, 15, 17, 17, ST.m);
      c.row(15, 12, 17, ST.hi);
      c.row(17, 12, 17, ST.dd);
      c.rect(18, 15, 20, 16, IR.m); // its thumbscrew
      c.rect(20, 14, 21, 17, IR.l);
      // the chuck and the crown saw
      c.rect(12, 22, 17, 24, IR.m);
      c.row(22, 12, 16, IR.hi);
      c.rect(11, 25, 18, 29, ST.m);
      c.col(11, 25, 29, ST.hi);
      c.col(12, 25, 29, ST.l);
      c.rect(17, 25, 18, 29, ST.d);
      for (let x = 11; x <= 18; x += 2) c.set(x, 30, ST.l); // its teeth
      c.set(14, 30, ST.m);
      c.rect(14, 26, 15, 27, IR.d); // the centre pin's slot
      if (used) {
        c.rect(11, 28, 18, 29, BLOOD);
        for (let x = 11; x <= 18; x += 2) c.set(x, 30, BLOODL);
        dots(c, '12,27 16,26 17,27 13,26', BLOOD);
        dots(c, '11,28 12,28', BLOODL);
      }
    },
    after(c, view, used) {
      if (used) dots(c, '20,30 21,30 9,30 22,29', BLOOD);
    },
  });

  /* ---------- the electrode helmet ---------- */
  {
    const ARC = hex('#b6e2f2'),
      ARCL = hex('#f2fbff');
    add('electrode-helmet', {
      res: 3,
      w: 36,
      h: 27,
      need: 'used',
      f(c, used) {
        // the steel skull cap
        for (let y = 8; y <= 20; y++) {
          const r = 14 * Math.sqrt(1 - ((20 - y) / 13) ** 2);
          span(c, 17.5, y, r, ST);
        }
        c.rect(3, 21, 32, 24, hex('#5a4030')); // the leather band
        c.row(21, 3, 32, hex('#7a5a40'));
        c.row(24, 3, 32, hex('#3a281e'));
        for (let x = 5; x <= 31; x += 4) c.set(x, 22, BR.l); // rivets
        c.line(11, 10, 9, 20, ST.d); // seams between the plates
        c.line(24, 10, 26, 20, ST.dd);
        c.oval(8, 10, 12, 13, ST.hi);
        // the electrodes and their wires
        for (const [x, y] of [[9, 8], [17, 5], [26, 8]]) {
          c.rect(x - 1, y, x + 1, y + 2, BR.m);
          c.row(y, x - 1, x + 1, BR.hi);
          c.rect(x - 1, y - 2, x + 1, y - 1, used ? hex('#fff0a0') : BR.l);
          c.set(x, y - 3, used ? ARCL : BR.d);
        }
        c.line(9, 5, 5, 3, hex('#34313c'));
        c.line(5, 3, 2, 6, hex('#34313c'));
        c.col(2, 6, 14, hex('#34313c'));
        c.line(26, 5, 30, 3, RD.d);
        c.line(30, 3, 33, 6, RD.d);
        c.col(33, 6, 14, RD.d);
        // terminals on the band
        c.rect(2, 20, 4, 24, used ? hex('#f6c060') : BK.m);
        c.rect(31, 20, 33, 24, used ? hex('#f6c060') : RD.m);
      },
      after(c, view, used) {
        if (!used) return;
        const z = (x0, x1, y) => {
          for (let x = x0; x <= x1; x++) c.set(x, y + [0, -1, 0, 1, 0, -1][(x - x0) % 6], (x - x0) % 3 ? ARC : ARCL);
        };
        z(11, 15, 4);
        z(19, 24, 4);
        dots(c, '17,1 16,0 19,0', ARCL);
      },
    });
  }

  /* ---------- a rack of test tubes ---------- */
  {
    const tube = (c, x, fluid, level, empty) => {
      c.rect(x, 3, x + 3, 23, hex('#b6ccd0'));
      c.col(x, 3, 23, hex('#e6f2f2'));
      c.col(x + 3, 4, 23, hex('#7e9aa2'));
      c.row(2, x - 1, x + 4, hex('#d2e4e4')); // the lip
      c.set(x + 1, 24, hex('#b6ccd0'));
      c.set(x + 2, 24, hex('#7e9aa2'));
      if (empty) return c.set(x + 1, 22, mix(fluid, 0.8)); // a dreg
      c.rect(x + 1, level, x + 2, 23, fluid);
      c.rect(x, level + 1, x, 23, lite(fluid));
      c.rect(x + 3, level + 1, x + 3, 23, dark(fluid));
      c.row(level, x, x + 3, lite(lite(fluid)));
    };
    const rack = (c, x0, x1) => {
      c.rect(x0, 10, x1, 12, PW.m);
      c.row(10, x0, x1, PW.hi);
      c.row(12, x0, x1, PW.dd);
      c.rect(x0, 25, x1, 27, PW.m);
      c.row(25, x0, x1, PW.l);
      c.row(27, x0, x1, PW.dd);
      c.rect(x0, 10, x0 + 1, 27, PW.l);
      c.rect(x1 - 1, 10, x1, 27, PW.d);
    };
    const FL = [hex('#4f8a3c'), hex('#b3342c'), hex('#d0a050'), hex('#3e6a9e'), hex('#7a4a8e')];
    add('test-tubes-old', {
      res: 3,
      w: 33,
      h: 30,
      need: 'side used sideUsed',
      sw: 15,
      f(c, used) {
        [14, 9, 16, 12, 18].forEach((lv, i) => {
          if (used && i === 2) return; // one taken
          tube(c, 5 + i * 5, FL[i], used ? lv + 3 : lv, used && i === 4);
        });
        rack(c, 2, 30);
        if (used) {
          c.oval(14, 10, 19, 12, hex('#33201a')); // the empty hole
          dots(c, '11,10 12,9 10,8', hex('#f0c8c0')); // the red one froths
          c.rect(10, 4, 13, 11, hex('#b3342c'));
          c.row(3, 10, 13, hex('#f0c8c0'));
        }
      },
      s(c, used) {
        tube(c, 6, used ? FL[1] : FL[0], used ? 6 : 14);
        rack(c, 3, 11);
        c.rect(2, 26, 12, 27, PW.d); // the foot
        if (used) c.row(3, 6, 9, hex('#f0c8c0'));
      },
    });
  }

  /* ---------- the gas mask ---------- */
  {
    const RB = { hi: hex('#6a6c70'), l: hex('#484a50'), m: hex('#33353a'), d: hex('#24262a'), dd: hex('#17181c') },
      CAN = P(hex('#6e7068')),
      LENS = hex('#4a6a6e'),
      LENSL = hex('#8ab0b0'),
      LIT = hex('#c8dcd0');
    const lens = (c, x, y, used) => {
      c.oval(x, y, x + 8, y + 8, ST.m);
      c.oval(x, y, x + 7, y + 6, ST.l);
      c.oval(x + 1, y + 1, x + 7, y + 7, used ? LIT : LENS);
      c.set(x + 2, y + 2, used ? hex('#f2fbf6') : LENSL);
      c.set(x + 3, y + 2, used ? hex('#f2fbf6') : LENSL);
      c.set(x + 2, y + 3, LENSL);
      if (used) {
        c.rect(x + 4, y + 4, x + 5, y + 5, INKY); // an eye behind the glass
        c.set(x + 4, y + 4, hex('#4a4652'));
      }
    };
    add('gas-mask', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        // the rubber face piece
        c.oval(3, 2, 26, 26, RB.m);
        c.oval(4, 2, 18, 14, RB.l);
        c.oval(7, 3, 13, 5, RB.hi);
        c.poly([[7, 20], [22, 20], [19, 28], [10, 28]], RB.m);
        c.line(5, 20, 10, 27, RB.d);
        c.line(24, 20, 19, 27, RB.dd);
        c.col(14, 3, 8, RB.d); // the centre seam
        c.rect(2, 9, 3, 12, hex('#5a4030')); // strap ends
        c.rect(26, 9, 27, 12, hex('#3a281e'));
        lens(c, 5, 8, used);
        lens(c, 16, 8, used);
        // the filter canister
        lathe(c, 14.5, [[22, 4], [23, 5.5], [32, 5.5], [33, 5]], CAN);
        c.row(22, 11, 18, CAN.hi);
        for (let y = 25; y <= 31; y += 2) c.row(y, 10, 19, CAN.dd);
        c.col(11, 24, 31, CAN.hi);
        c.row(33, 10, 19, CAN.dd);
      },
      s(c, used) {
        // in profile, the snout to the right
        c.oval(3, 2, 22, 24, RB.m);
        c.oval(4, 2, 15, 12, RB.l);
        c.oval(6, 3, 11, 5, RB.hi);
        c.poly([[14, 12], [24, 14], [26, 22], [18, 26], [12, 24]], RB.m);
        c.line(14, 24, 20, 26, RB.dd);
        c.rect(2, 8, 8, 10, hex('#5a4030')); // the strap round the head
        c.row(8, 2, 8, hex('#7a5a40'));
        c.line(8, 9, 12, 5, hex('#5a4030'));
        lens(c, 13, 7, used);
        // the canister, hanging forward
        c.poly([[18, 22], [26, 19], [28, 30], [21, 33]], CAN.m);
        c.line(18, 22, 21, 33, CAN.hi);
        c.line(19, 22, 22, 33, CAN.l);
        c.line(26, 19, 28, 30, CAN.dd);
        c.line(20, 26, 27, 23, CAN.dd);
        c.line(21, 29, 27, 26, CAN.dd);
        c.line(21, 33, 28, 30, CAN.dd);
      },
    });
  }

  return done();
};
