/* Ordinary: decorations, part 1 — dried flowers in a jug, glass floats in a net, a pair of china dogs, a brass orrery and a concrete swan planter, drawn again finer than the stage's pixels (see _kit.js). */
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

  /** Draw on a canvas of its own and stamp it slanted: each row moves k pixels further per row from the top. */
  const shear = (c, w, h, k, dx, fn) => {
    const t = canvas(w, h);
    fn(t);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (t.get(x, y)) c.set(dx + x + Math.round(k * y), y, t.get(x, y));
  };

  /* ---------- dried flowers in a stoneware jug ---------- */
  {
    const SG = { hi: hex('#d2c6a8'), l: hex('#b4a888'), m: hex('#968a6e'), d: hex('#6e6450'), dd: hex('#4a4438') },
      SB = { hi: hex('#b89468'), l: hex('#96724c'), m: hex('#785838'), d: hex('#56402a'), dd: hex('#3a2c1e') },
      HON = hex('#d8d0b4'),
      HOND = hex('#aaa288'),
      LAV = hex('#7a6a8e'),
      LAVD = hex('#564a68'),
      HY = hex('#8a6a4a'),
      HYD = hex('#5e4632'),
      HYL = hex('#a88a62'),
      STEM = hex('#6e6440');
    const honesty = (c, x, y) => {
      c.oval(x, y, x + 3, y + 4, HON);
      c.col(x + 3, y + 1, y + 3, HOND);
      c.set(x + 1, y + 1, hex('#ece6d0'));
      c.set(x + 2, y + 3, HOND);
    };
    const lav = (c, x, y, n = 5) => {
      for (let i = 0; i < n; i++) {
        c.set(x, y + i, i % 2 ? LAV : LAVD);
        if (i % 2 === 0) c.set(x + 1, y + i, LAV);
      }
    };
    const hyd = (c, x, y) => {
      c.oval(x, y, x + 6, y + 5, HY);
      dots(c, `${x + 1},${y + 1} ${x + 3},${y + 1} ${x + 2},${y + 3}`, HYL);
      dots(c, `${x + 4},${y + 2} ${x + 1},${y + 4} ${x + 5},${y + 4} ${x + 3},${y + 4}`, HYD);
    };
    const bunch = (c, cx, thin) => {
      for (const [x0, y0] of [[-5, 6], [-2, 3], [1, 5], [4, 4], [6, 9], [-7, 11]]) c.line(cx + x0, y0 + 3, cx + Math.sign(x0), 19, STEM);
      hyd(c, cx - 4, 9);
      hyd(c, cx + 1, 11);
      honesty(c, cx - 8, 5);
      honesty(c, cx + 2, 3);
      honesty(c, cx + 5, 7);
      honesty(c, cx - 3, 2);
      lav(c, cx - 5, 3);
      lav(c, cx + 1, 2, 4);
      if (!thin) lav(c, cx + 7, 3, 4);
      lav(c, cx - 9, 11, 4);
    };
    const jug = (c, cx, side) => {
      lathe(c, cx, [[18, 3.5], [20, 3.5], [23, 7], [28, 7.5], [33, 5.5]], SG);
      lathe(c, cx, [[18, 3.5], [20, 3.5], [22, 6]], SB); // the brown dipped shoulder
      c.row(17, cx - 4, cx + 4, SB.l);
      c.row(17, cx - 4, cx - 1, SB.hi);
      c.row(26, cx - 7, cx + 7, SG.d); // an incised band
      c.row(33, cx - 5, cx + 5, SG.dd);
      c.col(cx - 5, 24, 30, SG.hi);
      if (side) {
        c.rect(cx - 1, 19, cx + 1, 28, SB.m); // the handle, toward us
        c.col(cx - 1, 19, 28, SB.hi);
        c.col(cx + 1, 20, 28, SB.d);
        c.row(29, cx - 1, cx + 1, SB.dd);
      } else {
        art(c, cx + 5, 19, ['.hhh.', 'h..mm', '...mm', '...md', '..mmd', '.mmd.', 'mdd..'], { h: SB.l, m: SB.m, d: SB.d });
      }
    };
    const crumbs = (c, x0, x1, y) => {
      for (let x = x0; x <= x1; x += 2) c.set(x, y - ((x * 3) % 5 === 0 ? 1 : 0), [HON, HY, LAV, HOND][(x * 7) % 4]);
    };
    add('dried-flowers-stoneware-jug', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 21,
      u: [42, 36],
      su: [30, 36],
      f(c, used) {
        bunch(c, 11, used);
        jug(c, 11);
        if (used) {
          c.line(22, 33, 34, 32, STEM); // the pulled stem, crumbling
          c.line(27, 32, 31, 33, STEM);
          hyd(c, 33, 28);
          dots(c, '35,29 37,31', null);
          crumbs(c, 20, 39, 33);
          dots(c, '30,27 36,26 39,30', HYL);
        }
      },
      s(c, used) {
        bunch(c, 10, true);
        jug(c, 10, true);
        if (used) {
          crumbs(c, 18, 27, 33);
          dots(c, '20,14 23,19 21,24 25,28 24,10', HON); // petals falling
          dots(c, '22,16 24,23 20,29', HY);
        }
      },
    });
  }

  /* ---------- glass fishing floats in a net ---------- */
  {
    const GR = { hi: hex('#c8e2c0'), l: hex('#86b08a'), m: hex('#4e7e62'), d: hex('#345a4a'), dd: hex('#223e36') },
      AM = { hi: hex('#f0d8a0'), l: hex('#d0a050'), m: hex('#a87430'), d: hex('#7a5022'), dd: hex('#523618') },
      NET = hex('#6b4a30'),
      NETL = hex('#8c6a44'),
      WEED = hex('#3e4a2a');
    const mesh = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) && ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0)) c.set(x, y, (x + y) % 12 === 0 ? NETL : NET);
    };
    const hung = (t, w, side) => {
      const cx = w / 2 - 0.5;
      // the net, gathered at the hook and bagging out
      t.poly([[cx - 1, 5], [cx + 1, 5], [w - 4, 19], [w - 5, 29], [4, 29], [3, 19]], NET);
      for (let y = 6; y <= 29; y++) for (let x = 0; x < w; x++) if (t.get(x, y) && !((x + y) % 6 === 0 || (x - y + 60) % 6 === 0)) t.clear(x, y);
      if (side) {
        ball(t, 2, 13, 14, 25, GR);
        ball(t, 8, 18, 20, 30, AM);
        mesh(t, 2, 13, 20, 30);
        dots(t, '5,16 6,16 5,17 11,21 12,21 11,22', '#');
      } else {
        ball(t, 3, 11, 15, 23, GR);
        ball(t, 16, 13, 28, 25, AM);
        ball(t, 9, 19, 21, 31, GR);
        mesh(t, 3, 11, 28, 31);
      }
      t.rect(Math.floor(cx), 4, Math.ceil(cx), 7, NETL); // the knot
      art(t, Math.floor(cx) - 1, 0, ['.ii.', 'i..i', '...i', '..ii'], { i: IR.l }); // the hook
      // dried seaweed in the mesh
      dots(t, `${w - 8},26 ${w - 7},27 ${w - 7},28 ${w - 8},29 ${w - 6},29 5,24 5,25 4,26`, WEED);
    };
    const shine = (t, side) => {
      if (side) dots(t, '5,16 6,16 5,17 11,21 12,21 11,22', GR.hi);
      else dots(t, '6,14 7,14 6,15 19,16 20,16 19,17 12,22 13,22 12,23', hex('#f2f6e8'));
    };
    const glint = (c, x, y) => {
      const G = hex('#bfe6c0');
      for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) c.set(x + i, y + j, i || j ? G : hex('#f2fbe8'));
    };
    add('glass-floats-fishing-net', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 27,
      sh: 33,
      u: [45, 36],
      su: [36, 33],
      f(c, used) {
        if (!used) {
          sub(c, 32, 34, 2, 0, (t) => (hung(t, 32), shine(t)));
          c.clearRect(0, 0, 35, 1);
          return sub(c, 32, 34, 2, 0, (t) => art(t, 14, 2, ['.ii.', 'i..i', '...i', '..ii'], { i: IR.l }));
        }
        shear(c, 32, 34, 0.26, 2, (t) => (hung(t, 32), shine(t)));
      },
      s(c, used) {
        if (!used) return sub(c, 23, 32, 2, 0, (t) => (hung(t, 23, true), shine(t, true)));
        shear(c, 23, 32, 0.26, 2, (t) => (hung(t, 23, true), shine(t, true)));
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          glint(c, 13, 15);
          glint(c, 27, 17);
          glint(c, 21, 24);
        } else {
          glint(c, 10, 17);
          glint(c, 17, 23);
        }
      },
    });
  }

  /* ---------- a pair of china dogs ---------- */
  {
    const CH = { hi: hex('#f6f2e6'), l: hex('#e4dfd0'), m: hex('#c8c2b0'), d: hex('#a09a8a'), dd: hex('#74706a') },
      SPOT = hex('#9a5232'),
      SPOTD = hex('#6e3822'),
      GILT = C.gold;
    /** One dog, 15 wide and 23 high, its body side-on facing right; stare: the head turned to the viewer. */
    const dog = (t, stare) => {
      t.oval(0, 11, 10, 22, CH.m); // the haunch
      t.oval(1, 11, 8, 18, CH.l);
      t.rect(7, 10, 12, 22, CH.l); // the chest and front legs
      t.col(12, 11, 22, CH.d);
      t.col(10, 15, 22, CH.d);
      t.rect(8, 21, 13, 22, CH.m);
      t.row(22, 1, 13, CH.d);
      dots(t, '3,14 4,14 3,15 6,18 7,18 2,19', SPOT);
      dots(t, '4,15 7,19', SPOTD);
      // the gilt chain and locket
      dots(t, '7,11 8,12 9,13 10,13 11,12 12,11', GILT);
      t.rect(9, 14, 10, 15, GILT);
      t.set(9, 14, hex('#e2c878'));
      if (!stare) {
        t.oval(5, 1, 12, 9, CH.l);
        t.rect(11, 5, 14, 8, CH.l); // the muzzle
        t.row(8, 11, 14, CH.d);
        t.rect(13, 4, 14, 5, INKY);
        t.oval(5, 0, 8, 2, CH.hi);
        t.rect(4, 2, 6, 9, SPOT); // the ear
        t.col(6, 3, 9, SPOTD);
        t.set(5, 10, SPOT);
        t.rect(9, 3, 10, 4, INKY); // the painted eye
        t.set(9, 3, hex('#4a4652'));
        t.set(10, 2, SPOTD);
      } else {
        t.oval(3, 1, 12, 9, CH.l);
        t.oval(5, 0, 9, 2, CH.hi);
        t.rect(2, 2, 3, 9, SPOT); // both ears
        t.set(4, 2, SPOT);
        t.rect(12, 2, 13, 9, SPOTD);
        t.set(11, 2, SPOT);
        t.rect(5, 3, 6, 4, INKY); // both eyes
        t.rect(9, 3, 10, 4, INKY);
        t.set(5, 3, hex('#4a4652'));
        t.set(9, 3, hex('#4a4652'));
        t.rect(6, 6, 9, 8, CH.hi); // the muzzle
        t.rect(7, 6, 8, 6, INKY);
        t.set(7, 8, CH.d);
        t.set(8, 8, CH.d);
      }
    };
    /** A dog seen from behind (or, staring, with its head turned right round). */
    const back = (t, stare, far) => {
      t.oval(2, 9, 14, 23, CH.m);
      t.oval(3, 9, 11, 19, CH.l);
      t.row(22, 3, 13, CH.d);
      t.clearRect(0, 23, 16, 24);
      t.oval(3, 1, 13, 10, CH.l);
      t.oval(5, 1, 9, 3, CH.hi);
      t.rect(2, 3, 3, 10, SPOT);
      t.rect(13, 3, 14, 10, SPOTD);
      t.set(4, 2, SPOT);
      t.set(12, 2, SPOT);
      dots(t, '5,11 11,11', GILT);
      if (stare || far) {
        t.rect(5, 4, 6, 5, INKY);
        t.rect(10, 4, 11, 5, INKY);
        t.rect(7, 7, 9, 9, CH.hi);
        t.row(7, 7, 9, INKY);
        t.set(8, 9, CH.d);
        dots(t, '6,11 7,12 8,12 9,12 10,11', GILT);
        if (!far) t.rect(8, 13, 9, 14, GILT);
      } else {
        dots(t, '6,14 7,14 6,15 10,17 11,18 5,19', SPOT);
        t.rect(12, 19, 14, 21, CH.l); // the tail
        t.set(14, 19, SPOT);
      }
    };
    add('staffordshire-dogs-pair', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 21,
      u: [39, 27],
      su: [24, 27],
      f(c, used) {
        sub(c, 15, 23, 2, 2, (t) => dog(t, used));
        sub(c, 15, 23, c.w - 17, 2, (t) => dog(t, used), true);
      },
      s(c, used) {
        sub(c, 17, 24, c.w - 17, 1, (t) => back(t, false, true));
        sub(c, 17, 24, 0, 1, (t) => back(t, used));
      },
    });
  }

  /* ---------- a brass orrery ---------- */
  {
    const SUN = { hi: hex('#fff0a8'), l: hex('#ecc860'), m: C.gold, d: C.brass, dd: hex('#6e5626') },
      IV = P(hex('#c8c0a4')),
      BLU = P(hex('#4a6a8e')),
      RED = P(hex('#9a4a3a')),
      TAN = P(hex('#a8855c'));
    const arm = (c, y, x, p, r, ring) => {
      const cx = 17.5;
      c.row(y, Math.min(cx, x), Math.max(cx, x), BR.m);
      c.row(y, Math.min(cx, x) + 1, Math.max(cx, x) - 1, x < cx ? BR.l : BR.d);
      c.col(x, y - 4, y, BR.m); // the little post
      ball(c, x - r, y - 4 - 2 * r, x + r, y - 4, p);
      if (ring) c.row(y - 4 - r, x - r - 2, x + r + 2, IV.l);
    };
    add('orrery-brass-planets', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        // the wooden base and its crank
        slab(c, 6, 28, 29, 33, WD);
        c.row(27, 8, 27, WD.l);
        c.row(30, 7, 28, WD.d);
        c.rect(30, 30, 32, 31, BR.m);
        c.rect(32, used ? 31 : 27, 33, used ? 33 : 30, BR.m);
        c.rect(31, used ? 33 : 26, 33, used ? 33 : 26, BR.hi);
        // the column and its gear
        c.rect(17, 14, 18, 27, BR.m);
        c.col(17, 14, 27, BR.hi);
        c.rect(14, 25, 21, 26, BR.m);
        c.row(25, 14, 21, BR.l);
        for (let x = 14; x <= 21; x += 2) c.set(x, 26, BR.dd);
        if (!used) {
          arm(c, 23, 4, IV, 2);
          arm(c, 21, 31, BLU, 2);
          arm(c, 18, 10, RED, 1);
          arm(c, 16, 26, TAN, 2, true);
        } else {
          arm(c, 23, 30, IV, 2);
          arm(c, 21, 5, BLU, 2);
          arm(c, 18, 24, RED, 1);
          arm(c, 16, 9, TAN, 2, true);
        }
        ball(c, 13, 4, 22, 13, SUN); // the gilt sun
        dots(c, '17,2 18,2 11,8 24,8 12,4 23,4', SUN.l);
      },
    });
  }

  /* ---------- a concrete swan planter (the main picture is its side) ---------- */
  {
    const CN = { hi: hex('#d2d0c8'), l: hex('#b0aea8'), m: hex('#8e8c88'), d: hex('#6a6866'), dd: hex('#4a4848') },
      LICH = hex('#a0a058'),
      LICHD = hex('#6e7a44'),
      BEAK = hex('#b87a48'),
      SOIL = hex('#3e2e24'),
      GER = { l: hex('#d05a4a'), m: C.red, d: C.blood },
      LF = { l: C.leafLight, m: hex('#3e5a36'), d: C.leaf };
    const blooms = (c, x0, x1, y, seed) => {
      const r = rnd(seed);
      for (let x = x0; x <= x1; x += 4) {
        const h = 3 + Math.floor(r() * 5);
        c.col(x + 1, y - h, y, LF.d);
        c.rect(x, y - 2, x + 3, y, LF.m);
        c.set(x, y - 2, LF.l);
        c.set(x + 2, y - 1, LF.l);
        c.rect(x, y - h - 2, x + 2, y - h, GER.m);
        c.set(x, y - h - 2, GER.l);
        c.set(x + 1, y - h - 3, GER.l);
        c.set(x + 2, y - h, GER.d);
        c.set(x + 3, y - h - 1, GER.m);
      }
    };
    const sideSwan = (c, oy) => {
      // the body, a boat with a raised tail
      c.poly([[9, oy + 15], [30, oy + 14], [33, oy + 11], [33, oy + 18], [30, oy + 25], [12, oy + 25], [8, oy + 20]], CN.m);
      c.rect(11, oy + 26, 30, oy + 27, CN.d);
      c.line(9, oy + 15, 30, oy + 14, CN.hi);
      c.rect(12, oy + 14, 29, oy + 14, SOIL); // the hollow back
      // the wing
      c.line(13, oy + 18, 28, oy + 16, CN.l);
      c.line(15, oy + 20, 29, oy + 18, CN.d);
      c.line(17, oy + 22, 30, oy + 20, CN.d);
      c.line(13, oy + 18, 17, oy + 23, CN.l);
      c.line(12, oy + 25, 30, oy + 25, CN.dd);
      // the neck, curved, and the head
      const pts = [[10, oy + 17], [6, oy + 14], [5, oy + 10], [8, oy + 6], [8, oy + 3]];
      for (let i = 0; i < pts.length - 1; i++) {
        thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], CN.m, 3);
        c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], CN.l);
      }
      c.rect(5, oy + 2, 10, oy + 5, CN.l);
      c.row(oy + 2, 6, 9, CN.hi);
      c.rect(2, oy + 4, 5, oy + 5, BEAK);
      c.set(2, oy + 6, BEAK);
      c.set(5, oy + 3, INKY);
      c.set(7, oy + 3, INKY); // the eye
      // old paint, lichen
      dots(c, `14,${oy + 16} 20,${oy + 19} 25,${oy + 22} 9,${oy + 9} 31,${oy + 14}`, CN.hi);
      dots(c, `18,${oy + 23} 19,${oy + 24} 27,${oy + 17} 7,${oy + 12} 32,${oy + 16} 22,${oy + 26}`, LICH);
      dots(c, `19,${oy + 23} 28,${oy + 18} 13,${oy + 22}`, LICHD);
    };
    const frontSwan = (c, oy, ox) => {
      c.oval(ox + 2, oy + 13, ox + 21, oy + 27, CN.m);
      c.oval(ox + 3, oy + 13, ox + 16, oy + 22, CN.l);
      c.oval(ox + 4, oy + 12, ox + 19, oy + 15, SOIL);
      c.rect(ox + 5, oy + 26, ox + 18, oy + 27, CN.d);
      c.rect(ox + 10, oy + 6, ox + 13, oy + 24, CN.m); // the neck, straight up
      c.col(ox + 10, oy + 6, oy + 24, CN.hi);
      c.col(ox + 13, oy + 6, oy + 24, CN.d);
      c.oval(ox + 9, oy + 2, ox + 14, oy + 8, CN.l);
      c.row(oy + 2, ox + 10, ox + 12, CN.hi);
      c.rect(ox + 11, oy + 6, ox + 12, oy + 9, BEAK);
      c.set(ox + 10, oy + 4, INKY);
      c.set(ox + 13, oy + 4, INKY);
      c.line(ox + 4, oy + 18, ox + 8, oy + 24, CN.d); // wing edges
      c.line(ox + 19, oy + 18, ox + 15, oy + 24, CN.dd);
      dots(c, `${ox + 5},${oy + 22} ${ox + 17},${oy + 20} ${ox + 11},${oy + 14} ${ox + 7},${oy + 25}`, LICH);
      dots(c, `${ox + 16},${oy + 22} ${ox + 6},${oy + 20}`, CN.hi);
    };
    add('concrete-swan-planter', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 39],
      su: [30, 39],
      f(c, used) {
        if (used) blooms(c, 12, 28, 23, 4);
        sideSwan(c, used ? 9 : 0);
      },
      s(c, used) {
        if (!used) return frontSwan(c, 0, 0);
        frontSwan(c, 9, 3);
        blooms(c, 4, 9, 23, 2);
        blooms(c, 18, 24, 23, 5);
        dots(c, '3,26 4,27 3,28 26,26 26,27 27,28', LF.m); // spilling over
        dots(c, '2,29 27,29 25,25', GER.m);
      },
    });
  }

  return done();
};
