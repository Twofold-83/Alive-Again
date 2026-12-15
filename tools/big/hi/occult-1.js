/* Occult & ritual, part 1 — a plague mask, a goat mask, a reliquary, a withered hand, a dreamcatcher and a goat's skull, drawn again finer than the stage's pixels (see _kit.js). */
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

  const BONE = { hi: hex('#f2ecd8'), l: hex('#e0d8bc'), m: hex('#c4ba9a'), d: hex('#988e72'), dd: hex('#6a624e') };

  /* ---------- the plague mask ---------- */
  {
    const LE = { hi: hex('#6e6672'), l: hex('#4a444e'), m: hex('#332e38'), d: hex('#24202a'), dd: hex('#17141c') },
      STITCH = hex('#8d8a84');
    const goggle = (c, x, y, lit) => {
      c.oval(x, y, x + 7, y + 7, BR.m);
      c.oval(x, y, x + 6, y + 5, BR.l);
      c.oval(x + 1, y + 1, x + 6, y + 6, lit ? hex('#e9c45a') : hex('#3e6a6e'));
      c.rect(x + 2, y + 2, x + 3, y + 2, lit ? hex('#fff6c8') : hex('#8ab0b0'));
      c.set(x + 2, y + 3, lit ? hex('#fff6c8') : hex('#8ab0b0'));
      if (lit) c.rect(x + 4, y + 4, x + 5, y + 5, hex('#d98b2b'));
    };
    add('mask-plague', {
      res: 3,
      w: 33,
      h: 30,
      need: 'side used sideUsed',
      f(c, used) {
        // turned a little: the hood, the long beak down to the right
        c.oval(2, 2, 23, 21, LE.m);
        c.oval(3, 2, 15, 11, LE.l);
        c.oval(6, 3, 11, 5, LE.hi);
        c.poly([[11, 13], [22, 9], [27, 16], [30, 27], [24, 22], [15, 21]], LE.m);
        c.line(22, 9, 27, 16, LE.l);
        c.line(27, 16, 30, 27, LE.l);
        c.line(15, 21, 24, 22, LE.dd);
        c.line(24, 22, 30, 27, LE.dd);
        for (let i = 0; i < 6; i++) c.set(16 + i * 2, 15 + i, STITCH); // the seam along the beak
        dots(c, '27,22 28,24', LE.dd); // breathing holes
        c.rect(4, 20, 19, 21, LE.d);
        goggle(c, 4, 7, used);
        goggle(c, 14, 5, used);
        c.rect(2, 10, 3, 12, hex('#5a4030')); // the strap
      },
      s(c, used) {
        // in profile
        c.oval(2, 2, 17, 23, LE.m);
        c.oval(3, 2, 12, 12, LE.l);
        c.oval(5, 3, 9, 5, LE.hi);
        c.poly([[12, 7], [17, 8], [25, 15], [30, 24], [22, 21], [13, 20]], LE.m);
        c.line(17, 8, 25, 15, LE.l);
        c.line(25, 15, 30, 24, LE.l);
        c.line(13, 20, 22, 21, LE.dd);
        c.line(22, 21, 30, 24, LE.dd);
        for (let i = 0; i < 6; i++) c.set(15 + i * 2, 14 + i, STITCH);
        dots(c, '26,20 27,22', LE.dd);
        goggle(c, 8, 7, used);
        c.rect(2, 9, 7, 11, hex('#5a4030'));
        c.row(9, 2, 7, hex('#7a5a40'));
        c.rect(4, 22, 14, 23, LE.d);
      },
      after(c, view, used) {
        if (!used) return;
        for (const [x, y] of view === 'used' ? [[8, 11], [18, 9]] : [[12, 11]]) halo(c, x, y, 6, 6, hex('#d9a84a'), 3);
      },
    });
  }

  /* ---------- goats: a black mask, a bare skull ---------- */
  {
    const BLK = { hi: hex('#6a6676'), l: hex('#46424e'), m: hex('#2c2932'), d: hex('#1e1b24'), dd: hex('#141218') };
    const horn = (c, pts, p) => {
      for (let i = 0; i < pts.length - 1; i++) thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i > pts.length - 3 ? p.m : p.m, i > pts.length - 3 ? 2 : 3);
      for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], p.hi);
      for (let i = 0; i < pts.length - 1; i++) {
        const mx = Math.round((pts[i][0] + pts[i + 1][0]) / 2),
          my = Math.round((pts[i][1] + pts[i + 1][1]) / 2);
        c.set(mx + 1, my + 1, p.d); // growth rings
      }
    };
    /** The long face, seen from the front, centred on cx; top at y0, h high. */
    const face = (c, cx, y0, h, p, eye, eyeL, teeth) => {
      const y1 = y0 + h;
      c.poly([[cx - 8, y0], [cx + 8, y0], [cx + 9, y0 + 6], [cx + 4, y1 - 3], [cx + 3, y1], [cx - 3, y1], [cx - 4, y1 - 3], [cx - 9, y0 + 6]], p.m);
      c.poly([[cx - 7, y0 + 1], [cx, y0 + 1], [cx - 1, y1 - 4], [cx - 4, y1 - 4], [cx - 8, y0 + 6]], p.l);
      c.line(cx - 6, y0 + 1, cx - 1, y0 + 1, p.hi);
      c.col(cx, y0 + 2, y1 - 6, p.d); // the ridge of the nose
      c.line(cx + 8, y0 + 1, cx + 9, y0 + 6, p.dd);
      c.line(cx + 9, y0 + 6, cx + 4, y1 - 3, p.dd);
      // the sockets
      for (const s of [-1, 1]) {
        c.rect(cx + s * 6 - 2, y0 + 5, cx + s * 6 + 1, y0 + 8, INKY);
        c.rect(cx + s * 6 - 1, y0 + 6, cx + s * 6, y0 + 7, eye);
        c.set(cx + s * 6 - 1, y0 + 6, eyeL);
        c.set(cx + s * 2 - (s > 0 ? 0 : 1), y1 - 4, INKY); // nostrils
        c.set(cx + s * 2 - (s > 0 ? 0 : 1), y1 - 5, INKY);
      }
      if (teeth) for (let x = cx - 2; x <= cx + 2; x += 2) c.col(x, y1 - 1, y1, teeth);
      c.row(y1 - 2, cx - 3, cx + 3, p.d);
    };
    const profile = (c, p, hp, eye, eyeL) => {
      // facing right
      horn(c, [[9, 10], [6, 5], [8, 2], [13, 2]], hp);
      c.poly([[5, 9], [15, 8], [19, 14], [23, 26], [22, 32], [17, 33], [13, 24], [5, 20]], p.m);
      c.poly([[6, 10], [14, 9], [17, 14], [12, 18], [6, 17]], p.l);
      c.line(15, 8, 19, 14, p.hi);
      c.line(19, 14, 23, 26, p.l);
      c.line(5, 20, 13, 24, p.dd);
      c.line(13, 24, 17, 33, p.dd);
      c.poly([[4, 10], [2, 14], [5, 15], [7, 12]], p.d); // the ear
      c.rect(12, 13, 15, 16, INKY);
      c.rect(13, 14, 14, 15, eye);
      c.set(13, 14, eyeL);
      c.set(21, 28, INKY);
      c.row(31, 18, 22, p.dd);
      for (let x = 18; x <= 21; x += 2) c.set(x, 33, hp.l);
    };
    const RED = hex('#b3342c'),
      REDL = hex('#f0603a'),
      YEL = hex('#e9c45a'),
      YELL = hex('#fff6c8');
    add('mask-goat', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 27,
      f(c, used) {
        horn(c, [[9, 11], [5, 8], [3, 4], [5, 2]], BONE);
        horn(c, [[19, 11], [23, 8], [25, 4], [23, 2]], BONE);
        c.poly([[5, 12], [2, 15], [5, 17], [8, 14]], BLK.l); // ears
        c.poly([[24, 12], [27, 15], [24, 17], [21, 14]], BLK.d);
        face(c, 14.5, 10, 23, BLK, used ? YEL : RED, used ? YELL : REDL, BONE.l);
        dots(c, '13,31 16,31', BLK.hi);
        c.col(14, 33, 33, BLK.m); // a wisp of beard
      },
      s(c, used) {
        profile(c, BLK, BONE, used ? YEL : RED, used ? YELL : REDL);
      },
      after(c, view, used) {
        if (!used) return;
        for (const [x, y] of view === 'used' ? [[8, 17], [20, 17]] : [[14, 15]]) halo(c, x, y, 4, 4, hex('#d9a84a'), 2);
      },
    });
    add('goat-skull', {
      res: 3,
      w: 36,
      h: 33,
      need: 'used',
      f(c, used) {
        horn(c, [[11, 10], [6, 9], [3, 5], [2, 2]], BONE);
        horn(c, [[23, 10], [28, 9], [31, 5], [32, 2]], BONE);
        face(c, 17.5, 8, 22, BONE, used ? RED : hex('#33201a'), used ? REDL : hex('#33201a'), BONE.hi);
        dots(c, '14,20 20,22 16,25', BONE.d); // cracks
        c.line(19, 10, 21, 13, BONE.dd);
        c.line(21, 13, 20, 15, BONE.dd);
      },
      after(c, view, used) {
        if (!used) return;
        for (const x of [11, 23]) halo(c, x, 15, 4, 4, hex('#b3342c'), 2);
      },
    });
  }

  /* ---------- the reliquary ---------- */
  {
    const GD = { hi: hex('#f2dc8a'), l: hex('#d4b450'), m: C.gold, d: C.brass, dd: hex('#5e4a20') },
      VEL = hex('#3e7a7a'),
      VELD = hex('#285858'),
      GEM = hex('#b3342c');
    const casket = (c, x1, used) => {
      c.rect(2, 4, x1, 24, GD.m);
      c.rect(3, 2, x1 - 1, 4, GD.l); // the lid's ridge
      c.row(2, 3, x1 - 1, GD.hi);
      c.col(2, 4, 24, GD.l);
      c.rect(x1 - 1, 5, x1, 24, GD.d);
      c.rect(2, 23, x1, 24, GD.dd);
      c.row(5, 2, x1, GD.dd);
      c.row(17, 3, x1 - 1, GD.d);
      for (let x = 4; x <= x1 - 2; x += 3) c.set(x, 3, GD.hi); // beading
      // the glass window, the finger bone on its velvet
      c.rect(6, 8, x1 - 4, 15, used ? INKY : VEL);
      c.frame(5, 7, x1 - 3, 16, GD.d);
      c.row(7, 5, x1 - 3, GD.hi);
      const m = Math.round((2 + x1) / 2);
      if (!used) {
        c.row(15, 6, x1 - 4, VELD);
        c.rect(m - 5, 11, m + 4, 12, BONE.l);
        c.row(11, m - 5, m + 4, BONE.hi);
        c.rect(m - 6, 10, m - 5, 13, BONE.l); // its knuckle ends
        c.rect(m + 4, 10, m + 5, 13, BONE.m);
        c.set(m - 1, 12, BONE.d);
        c.line(x1 - 8, 8, x1 - 5, 11, hex('#b6ccd0')); // the glass
      } else {
        // the glass broken, the bone gone
        c.rect(6, 14, x1 - 4, 15, VELD);
        dots(c, `7,8 8,8 7,9 ${x1 - 5},8 ${x1 - 5},9 ${x1 - 6},8 ${m},15 ${m + 1},14 8,15 ${x1 - 6},14`, hex('#b6ccd0'));
        c.set(m - 3, 14, BONE.d);
      }
      // gems along the foot
      for (let x = 6; x <= x1 - 5; x += 6) {
        c.rect(x, 19, x + 2, 21, GEM);
        c.set(x, 19, hex('#f0603a'));
        c.set(x + 2, 21, hex('#5e1414'));
      }
      c.rect(2, 25, 4, 25, GD.dd);
      c.rect(x1 - 2, 25, x1, 25, GD.dd);
      c.clearRect(0, 25, 40, 26);
    };
    add('relic-box', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      f(c, used) {
        casket(c, 33, used);
      },
      s(c, used) {
        casket(c, 21, used);
      },
    });
  }

  /* ---------- the withered hand ---------- */
  {
    const HD = { hi: hex('#d8ceb0'), l: hex('#b8ac8c'), m: hex('#968a6c'), d: hex('#6e644e'), dd: hex('#484234') };
    const hand = (c, oy, lit) => {
      // the brass foot and the wrist
      lathe(c, 14.5, [[oy + 26, 7], [oy + 27, 9], [oy + 30, 10.5]], BR);
      c.row(oy + 26, 8, 21, BR.hi);
      c.row(oy + 30, 4, 25, BR.dd);
      c.rect(11, oy + 20, 18, oy + 25, HD.m);
      c.col(11, oy + 20, oy + 25, HD.l);
      c.col(18, oy + 20, oy + 25, HD.dd);
      c.row(oy + 23, 12, 17, HD.d); // a binding of cord
      c.row(oy + 24, 12, 17, hex('#5a4030'));
      // the palm
      c.rect(8, oy + 13, 21, oy + 20, HD.m);
      c.rect(8, oy + 13, 9, oy + 20, HD.l);
      c.rect(20, oy + 14, 21, oy + 20, HD.d);
      c.line(11, oy + 15, 17, oy + 18, HD.d);
      c.line(12, oy + 18, 18, oy + 16, HD.dd);
      // four fingers, bony, and the thumb
      [[8, 5], [12, 2], [16, 3], [20, 6]].forEach(([x, top]) => {
        c.rect(x, oy + top, x + 1, oy + 13, HD.m);
        c.col(x, oy + top, oy + 13, HD.l);
        c.set(x, oy + top, HD.hi); // the nail
        c.set(x + 1, oy + top + 4, HD.dd); // knuckles
        c.set(x + 1, oy + top + 7, HD.dd);
        c.set(x - 1, oy + top + 4, HD.m);
      });
      c.line(22, oy + 16, 25, oy + 11, HD.m);
      c.line(23, oy + 16, 26, oy + 11, HD.d);
      c.set(25, oy + 10, HD.hi);
      if (lit) {
        for (const [x, top] of [[8, 5], [12, 2], [16, 3], [20, 6], [25, 9]]) {
          c.rect(x, oy + top - 3, x + 1, oy + top - 1, C.flame); // each finger burns like a candle
          c.set(x, oy + top - 4, C.flame);
          c.set(x, oy + top - 2, C.flameLight);
          c.set(x + 1, oy + top - 1, hex('#fff6c8'));
        }
      }
    };
    add('relic-hand', {
      res: 3,
      w: 30,
      h: 33,
      need: 'used',
      u: [30, 39],
      f(c, used) {
        hand(c, used ? 6 : 0, used);
      },
      after(c, view, used) {
        if (used) halo(c, 15, 7, 14, 6, hex('#d9a84a'), 3);
      },
    });
  }

  /* ---------- the dreamcatcher ---------- */
  {
    const HOOP = { hi: hex('#a8855c'), l: hex('#8c6240'), m: hex('#6b4630'), d: hex('#4a2f22') },
      TH = hex('#d8d0b4'),
      THD = hex('#a09a84');
    const feather = (c, x, y, len, col) => {
      c.col(x, y, y + 3, TH);
      c.rect(x - 1, y + 1, x, y + 2, hex('#3e7a7a')); // a bead
      for (let i = 0; i < len; i++) {
        const w = i < 2 || i > len - 3 ? 0 : 1;
        c.rect(x - w, y + 4 + i, x + w, y + 4 + i, col);
        c.set(x, y + 4 + i, lite(col));
        if (w) c.set(x + 1, y + 4 + i, dark(col));
      }
    };
    add('dreamcatcher', {
      res: 3,
      w: 33,
      h: 36,
      need: 'used',
      f(c, used) {
        const cx = 16,
          cy = 12;
        c.col(16, 0, 2, TH);
        c.clearRect(16, 0, 16, 1);
        if (!used) c.oval(6, 2, 26, 22, hex('#1e1b24'));
        for (let a = 0; a < 80; a++) {
          const t = (a / 80) * Math.PI * 2,
            x = cx + Math.cos(t) * 10.5,
            y = cy + Math.sin(t) * 10.5,
            k = Math.cos(t) + Math.sin(t);
          c.set(x, y, k < -0.6 ? HOOP.hi : k < 0.5 ? HOOP.l : HOOP.d);
          c.set(cx + Math.cos(t) * 9.6, cy + Math.sin(t) * 9.6, a % 5 === 0 ? TH : k < 0.5 ? HOOP.m : HOOP.d); // the binding
        }
        if (!used) {
          for (let i = 0; i < 8; i++) {
            const a0 = (i / 8) * Math.PI * 2,
              a1 = ((i + 1) / 8) * Math.PI * 2;
            c.line(cx + Math.cos(a0) * 9, cy + Math.sin(a0) * 9, cx + Math.cos(a1 + 0.4) * 5.5, cy + Math.sin(a1 + 0.4) * 5.5, TH);
            c.line(cx + Math.cos(a0 + 0.4) * 5.5, cy + Math.sin(a0 + 0.4) * 5.5, cx + Math.cos(a1 + 0.8) * 2.5, cy + Math.sin(a1 + 0.8) * 2.5, THD);
          }
          c.rect(15, 11, 16, 12, hex('#b3342c')); // the bead at the heart of the web
          c.set(15, 11, hex('#f0603a'));
        } else {
          // torn: the threads hang
          c.line(8, 9, 12, 12, TH);
          c.line(12, 12, 11, 17, THD);
          c.line(23, 8, 20, 11, TH);
          c.line(20, 11, 21, 18, THD);
          c.line(13, 3, 15, 7, TH);
          c.line(15, 7, 14, 10, THD);
          c.line(18, 20, 17, 16, TH);
          c.set(21, 19, hex('#b3342c'));
        }
        feather(c, 9, 21, 9, hex('#8d8a84'));
        feather(c, 16, 23, 10, hex('#c8bea3'));
        feather(c, 23, 21, used ? 5 : 9, hex('#6b4630'));
      },
    });
  }

  return done();
};
