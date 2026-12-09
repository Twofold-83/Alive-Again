/* Ordinary: luxuries, part 2 — sweet things on silver, the smoking room, the silver and porcelain of a grand table,
 * clockwork toys and treasures, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the
 * bottom edge of its canvas. Smoke, steam and the one bright glint go on after the outline. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const T = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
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
  /** Draw a thing on a canvas of its own and turn it by deg (clockwise) about its middle, the middle put on cx, cy of c. */
  const tilted = (c, w, h, draw, deg, cx, cy) => {
    const t = canvas(w, h),
      co = Math.cos((deg * Math.PI) / 180),
      si = Math.sin((deg * Math.PI) / 180);
    draw(t);
    for (let Y = 0; Y < c.h; Y++)
      for (let X = 0; X < c.w; X++) {
        const p = t.get(Math.round(w / 2 - 0.5 + (X - cx) * co + (Y - cy) * si), Math.round(h / 2 - 0.5 - (X - cx) * si + (Y - cy) * co));
        if (p) c.set(X, Y, p);
      }
  };
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** Recolour what is drawn in a box: only pixels that are there already. */
  const over = (c, x0, y0, x1, y1, col) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y)) c.set(x, y, col);
  };
  /** A wooden panel: light on top, dark below and right, a few strokes of grain. */
  const panel = (c, x0, y0, x1, y1, p, seed = 1) => {
    c.rect(x0, y0, x1, y1, p.m);
    const r = rnd(seed);
    for (let y = y0 + 2; y < y1; y += 2) {
      const x = x0 + 1 + Math.floor(r() * (x1 - x0 - 3)),
        n = 2 + Math.floor(r() * 4);
      c.row(y, x, Math.min(x1 - 1, x + n), r() < 0.7 ? p.d : p.l);
    }
    c.row(y0, x0, x1, p.l);
    c.row(y1, x0, x1, p.d);
    c.col(x1, y0, y1, p.d);
  };
  /** A four-pointed glint, for after the outline. */
  const star = (c, x, y, big) => {
    c.set(x, y, GLINT);
    if (!big) return;
    dots(c, `${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, GLINT);
  };
  /** A thread of smoke or steam rising n pixels from x, y, for after the outline. */
  const wisp = (c, x, y, n, a = SMOKE, b2 = SMOKE2) => {
    const dx = [0, 0, 1, 1, 1, 0, -1, -1, -1, 0];
    for (let i = 0; i < n; i++) {
      if (i > n * 0.55 && i % 4 === 3) continue;
      c.set(x + dx[i % 10], y - i, i > n * 0.5 ? b2 : a);
    }
  };

  /* ---------- materials ---------- */
  const GLINT = hex('#f4f0e2'),
    SMOKE = hex('#b4b8ba'),
    SMOKE2 = hex('#8d8a84'),
    GOLD = T('#ecd98a', '#d4b85a', '#b8963a', '#8a6e2c', '#6e5626'),
    BR = T('#d4b85a', '#b8963a', '#9a7a34', '#6e5626', '#4e3c1c'),
    SIL = T('#eef0ee', '#cdd0d2', '#a4a8ae', '#787c86', '#565860'),
    WAL = T('#a07a58', '#7a5c44', '#5c4030', '#3e2c20', '#2c1e16'),
    CED = T('#d0a070', '#b08258', '#946846', '#6e4a32', '#4c3222'),
    MAH = T('#b0644a', '#8a4432', '#6a2e24', '#4a1e18', '#321410'),
    OAK = T('#c4a472', '#a48454', '#84663c', '#60482a', '#44321e'),
    OX = T('#b85a58', '#93393e', '#6e2630', '#4a1a22', '#341218'),
    NV = T('#5a6690', '#3a4468', '#28304e', '#1c2238', '#141828'),
    IV = T('#ece6d4', '#dcd4be', '#c8bea3', '#a39a82', '#857c68'),
    POR = T('#f2eee2', '#e0dccf', '#c6c2b6', '#9c998f', '#76746c'),
    BLK = T('#6a6674', '#4a4654', '#3a3742', '#26232c', '#1a1820'),
    CRY = T('#f4f0e2', '#c4d2d0', '#9ebcc2', '#5d7f8c', '#3e5a66'),
    AMB = T('#e6bc6a', '#c8963e', '#a86a2a', '#7c4a1e', '#563214'),
    TOB = T('#a8764a', '#865a38', '#6a442c', '#4a2e20', '#342016'),
    LEAF = T('#7c9a5c', '#5a7a44', '#3e5c38', '#2c4430', '#1e3024'),
    FIRE = hex('#d98b2b'),
    FIRE2 = hex('#e9c45a'),
    ASH = hex('#a4a29c'),
    ASH2 = hex('#77747a');

  /* ---------- sweet things on silver ---------- */
  {
    const PEAR = T('#e2d890', '#c4b866', '#a09448', '#786e34', '#564e26'),
      FIG = T('#a07090', '#7a4a68', '#5a3450', '#40243a', '#2c1828'),
      ORA = T('#f0c060', '#e09a3a', '#c4762a', '#94541e', '#6a3a16'),
      CHE = T('#e07a6a', '#c0403a', '#96282c', '#6a1c22', '#481418');
    const fig = (c, x, y) => {
      c.oval(x, y + 1, x + 3, y + 4, FIG.m);
      c.set(x + 1, y, FIG.d);
      dots(c, `${x + 1},${y + 1} ${x + 2},${y + 1}`, FIG.m);
      dots(c, `${x},${y + 2} ${x + 1},${y + 2}`, FIG.l);
      c.set(x + 1, y + 2, GLINT);
      dots(c, `${x + 3},${y + 3} ${x + 2},${y + 4} ${x + 3},${y + 2}`, FIG.d);
    };
    const fork = (c, x, y, n) => {
      // tines down at x..x+2, y; the handle up and to the right for n pixels
      dots(c, `${x},${y} ${x + 2},${y} ${x},${y - 1} ${x + 1},${y - 1} ${x + 2},${y - 1}`, SIL.l);
      c.set(x + 1, y, SIL.d);
      c.set(x + 1, y - 2, SIL.m);
      for (let i = 0; i < n; i++) {
        c.set(x + 2 + i, y - 3 - i, SIL.l);
        c.set(x + 3 + i, y - 3 - i, SIL.d);
      }
    };
    const lace = (c, x0, x1, y) => {
      c.row(y, x0, x1, IV.hi);
      for (let x = x0; x <= x1; x++) if ((x - x0) % 2 === 0) c.set(x, y + 1, IV.l);
      for (let x = x0 + 1; x <= x1; x += 4) c.set(x, y, IV.d);
    };
    const wall = (c, x0, x1, b, seed) => {
      panel(c, x0, b - 5, x1, b, CED, seed);
      c.row(b - 5, x0, x1, CED.hi);
      c.col(x0, b - 4, b, CED.l);
    };
    add('candied-fruit-box', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [27, 27],
      su: [18, 27],
      f(c, used) {
        const b = c.h - 3;
        // the pear
        c.oval(3, b - 10, 7, b - 5, PEAR.m);
        c.rect(4, b - 12, 6, b - 10, PEAR.m);
        c.set(5, b - 13, WAL.d);
        dots(c, `4,${b - 11} 4,${b - 9} 3,${b - 8} 4,${b - 8}`, PEAR.l);
        c.set(4, b - 10, GLINT);
        dots(c, `7,${b - 8} 7,${b - 7} 6,${b - 6} 6,${b - 11}`, PEAR.d);
        if (!used) fig(c, 8, b - 11);
        else {
          c.rect(8, b - 8, 11, b - 6, FIG.dd); // the sticky gap
          dots(c, `9,${b - 7} 11,${b - 8}`, AMB.m);
          fig(c, 8, b - 17);
          fork(c, 9, b - 17, 5);
          dots(c, `10,${b - 12} 10,${b - 11}`, AMB.l); // a thread of syrup
        }
        // a slice of orange on its edge
        c.oval(12, b - 12, 18, b - 2, ORA.d);
        c.oval(13, b - 11, 17, b - 3, ORA.l);
        c.col(15, b - 11, b - 6, ORA.m);
        dots(c, `14,${b - 9} 16,${b - 9} 13,${b - 7} 17,${b - 7}`, ORA.m);
        dots(c, `14,${b - 10} 14,${b - 8}`, ORA.hi);
        c.set(13, b - 10, GLINT);
        // a cherry and a second fig
        c.oval(19, b - 9, 21, b - 6, CHE.m);
        dots(c, `19,${b - 8} 20,${b - 9}`, CHE.l);
        c.set(21, b - 7, CHE.d);
        c.set(20, b - 10, LEAF.d);
        fig(c, 21, b - 11);
        wall(c, 2, 24, b, 5);
        dots(c, `3,${b - 3} 3,${b - 1} 23,${b - 3} 23,${b - 1}`, CED.dd); // nail heads
        lace(c, 2, 24, b - 6);
      },
      s(c, used) {
        const b = c.h - 3;
        c.oval(3, b - 10, 7, b - 5, PEAR.m);
        c.rect(4, b - 12, 6, b - 10, PEAR.m);
        c.set(5, b - 13, WAL.d);
        dots(c, `4,${b - 11} 4,${b - 9} 3,${b - 8}`, PEAR.l);
        c.set(4, b - 10, GLINT);
        dots(c, `7,${b - 8} 7,${b - 7} 6,${b - 11}`, PEAR.d);
        c.rect(8, b - 11, 9, b - 5, ORA.d); // the slice edge-on
        c.col(8, b - 11, b - 5, ORA.l);
        c.set(8, b - 10, GLINT);
        if (!used) fig(c, 11, b - 11);
        else {
          c.rect(11, b - 8, 14, b - 6, FIG.dd);
          c.set(12, b - 7, AMB.m);
          fig(c, 9, b - 17);
          fork(c, 10, b - 17, 3);
          dots(c, `11,${b - 12} 11,${b - 11}`, AMB.l);
        }
        wall(c, 2, 15, b, 8);
        c.col(3, b - 4, b, CED.d); // the ends of the long boards
        c.col(14, b - 4, b, CED.dd);
        dots(c, `2,${b - 3} 2,${b - 1} 15,${b - 3} 15,${b - 1}`, CED.dd);
        lace(c, 2, 15, b - 6);
      },
    });

    /* a silver tazza: a dish of half width r on a stem and a foot, its rim on row y */
    const tazza = (c, cx, y, r, b) => {
      span(c, cx, y, r, SIL);
      c.row(y, Math.ceil(cx - r), Math.floor(cx + r) - 2, SIL.hi);
      span(c, cx, y + 1, r - 1.5, SIL);
      for (let yy = y + 2; yy <= b - 2; yy++) span(c, cx, yy, 1, SIL);
      span(c, cx, b - 1, 3, SIL);
      span(c, cx, b, 4, SIL);
      c.set(cx - 2, b - 1, SIL.hi);
      c.row(b, cx - 1, cx + 4, SIL.d);
    };
    const PINE = T('#e8c060', '#c89a3e', '#a87a2e', '#805622', '#5a3a1a');
    const lattice = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) if (c.get(x, y) && ((x + y) % 3 === 0 || (x - y + 60) % 3 === 0)) c.set(x, y, x > (x0 + x1) / 2 + 1 ? PINE.dd : PINE.d);
    };
    add('hothouse-pineapple-stand', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      u: [24, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          // the crown
          c.line(7, 9, 7, 2, LEAF.m);
          c.line(6, 9, 4, 3, LEAF.l);
          c.line(8, 9, 10, 3, LEAF.d);
          c.line(5, 9, 2, 6, LEAF.l);
          c.line(9, 9, 12, 6, LEAF.dd);
          c.line(6, 8, 5, 5, LEAF.m);
          c.line(8, 8, 9, 5, LEAF.d);
          dots(c, '6,6 7,5 8,7', LEAF.d);
          lathe(c, 7, [[9, 3], [11, 4.5], [16, 4.5], [18, 3.4]], PINE);
          lattice(c, 2, 9, 12, 18);
          dots(c, '4,12 5,15 7,13', PINE.hi);
          dots(c, '9,16 8,17 10,14', hex('#6a4420')); // going over
          tazza(c, 7, b - 5, 5, b);
          return;
        }
        tazza(c, 11, b - 5, 7, b);
        // the fruit on its side, the crown to the left
        c.oval(6, b - 13, 15, b - 6, PINE.m);
        c.oval(6, b - 13, 13, b - 9, PINE.l);
        c.rect(8, b - 8, 13, b - 6, PINE.d);
        lattice(c, 6, b - 13, 15, b - 6);
        c.line(6, b - 10, 2, b - 12, LEAF.l);
        c.line(6, b - 9, 2, b - 9, LEAF.m);
        c.line(6, b - 8, 3, b - 6, LEAF.d);
        c.line(7, b - 11, 4, b - 14, LEAF.l);
        // the cut face
        c.oval(13, b - 13, 17, b - 6, PINE.dd);
        c.oval(14, b - 12, 17, b - 7, hex('#e8cc70'));
        dots(c, `15,${b - 10} 16,${b - 9}`, hex('#c8a04a'));
        dots(c, `15,${b - 11} 14,${b - 9}`, hex('#f4e29a'));
        // a slice lying on the dish
        c.oval(17, b - 8, 21, b - 6, hex('#e8cc70'));
        c.row(b - 6, 18, 20, PINE.d);
        c.set(19, b - 7, hex('#c8a04a'));
        c.set(18, b - 8, hex('#f4e29a'));
      },
    });

    const HON = T('#f0cc70', '#dca83e', '#bc842a', '#8c5c1e', '#623c16');
    const comb = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, HON.m);
      c.row(y0, x0, x1, hex('#e6d49a')); // the wax capping
      c.row(y0 + 1, x0, x1, HON.l);
      for (let y = y0 + 2; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x + ((y - y0) % 2) * 2) % 4 === 0) c.set(x, y, HON.d);
      c.col(x1, y0 + 1, y1, HON.d);
      c.col(x0, y0 + 1, y1, HON.l);
      c.set(x0 + 1, y0, GLINT);
    };
    const dish = (c, x0, x1, b) => {
      c.row(b - 4, x0, x1, SIL.l);
      c.row(b - 4, x0, x0 + 6, SIL.hi);
      c.row(b - 3, x0 + 1, x1 - 1, SIL.m);
      c.row(b - 2, x0 + 2, x1 - 2, SIL.m);
      c.row(b - 1, x0 + 4, x1 - 4, SIL.d);
      c.row(b, x0 + 5, x1 - 5, SIL.m);
      c.row(b, x0 + 5, x0 + 7, SIL.l);
      for (let x = x0 + 2; x <= x1 - 2; x += 2) c.set(x, b - 3, x < (x0 + x1) / 2 ? SIL.hi : SIL.d); // chasing
      for (let x = x0 + 3; x <= x1 - 3; x += 2) c.set(x, b - 2, SIL.d);
      c.set(x1, b - 4, SIL.d);
    };
    const spoon = (c, x, y, n) => {
      // the bowl at x, y, the handle up and to the right
      dots(c, `${x},${y} ${x + 1},${y} ${x},${y - 1} ${x + 1},${y - 1}`, SIL.l);
      c.set(x + 1, y, SIL.d);
      c.set(x, y - 1, SIL.hi);
      for (let i = 0; i < n; i++) {
        c.set(x + 2 + i, y - 2 - i, SIL.l);
        c.set(x + 2 + i, y - 1 - i, SIL.d);
      }
    };
    add('honeycomb-silver-dish', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 18,
      u: [27, 24],
      su: [21, 21],
      f(c, used) {
        const b = c.h - 3;
        comb(c, 6, b - 10, 17, b - 4);
        if (used) {
          c.clearRect(14, b - 10, 17, b - 8); // the cut
          c.row(b - 7, 14, 17, HON.hi);
          c.col(13, b - 10, b - 8, HON.d);
          spoon(c, 14, b - 9, 9);
          dots(c, `18,${b - 6} 18,${b - 5} 19,${b - 5} 19,${b - 4}`, HON.l);
        }
        dish(c, 2, 21, b);
        c.row(b - 5, 5, 18, HON.d); // honey standing in the dish
        c.row(b - 5, 5, 8, HON.l);
        if (used) {
          dots(c, `20,${b - 4} 21,${b - 4} 21,${b - 3} 21,${b - 2}`, HON.l); // a slow drop over the rim
          dots(c, `21,${b - 1} 22,${b - 1} 21,${b} 22,${b}`, HON.m);
          c.set(21, b - 1, HON.hi);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        comb(c, 5, b - 10, 12, b - 4);
        dish(c, 2, 15, b);
        c.row(b - 5, 4, 13, HON.d);
        c.row(b - 5, 4, 6, HON.l);
        if (used) {
          c.clearRect(9, b - 10, 12, b - 9);
          c.row(b - 8, 9, 12, HON.hi);
          spoon(c, 9, b - 14, 6);
          dots(c, `9,${b - 13} 10,${b - 13} 9,${b - 12} 9,${b - 11} 9,${b - 9}`, HON.l); // honey running from the spoon
          c.set(10, b - 14, HON.m);
        }
      },
    });
  }

  /* ---------- the smoking room ---------- */
  {
    const PAP = T('#e6dcc0', '#d2c6a4', '#b8aa88', '#968a6c', '#766c54'),
      BAND = hex('#8f3a30');
    /* a cigar standing on end: x, rows y0..y1 */
    const medal = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, PAP.m);
      c.frame(x0, y0, x1, y1, GOLD.d);
      c.oval(x0 + 2, y0 + 1, x1 - 2, y1 - 1, blend(BAND, PAP.m, 0.35));
      c.set((x0 + x1) >> 1, (y0 + y1) >> 1, GOLD.l);
      c.set(((x0 + x1) >> 1) - 1, ((y0 + y1) >> 1) - 1, blend(BAND, PAP.m, 0.15));
    };
    add('cigar-box-cedar', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 18,
      u: [27, 27],
      su: [18, 27],
      f(c, used) {
        const b = c.h - 3;
        panel(c, 2, b - 6, 24, b, CED, 4);
        c.col(2, b - 6, b, CED.l);
        // the paper border round the ends, faded
        for (const x of [3, 21]) {
          c.rect(x, b - 6, x + 2, b, PAP.m);
          c.col(x, b - 6, b, GOLD.d);
          c.col(x + 2, b - 6, b, GOLD.d);
          dots(c, `${x + 1},${b - 4} ${x + 1},${b - 1}`, PAP.d);
        }
        medal(c, 9, b - 5, 17, b - 1);
        if (!used) {
          c.rect(2, 2, 24, 4, CED.l); // the lid
          c.row(2, 2, 24, CED.hi);
          c.row(5, 2, 24, CED.dd);
          c.rect(2, 3, 24, 4, PAP.m); // its paper edge
          c.row(3, 2, 24, GOLD.m);
          dots(c, '6,4 7,4 12,4 18,4 19,4 22,4', PAP.d);
          dots(c, '9,3 10,3 15,3 20,3', PAP.l); // the gilt rubbed away
          c.rect(13, 4, 14, 6, BR.m); // the nail clasp
          c.set(13, 4, BR.hi);
          c.set(14, 6, BR.d);
          return;
        }
        // the lid up
        panel(c, 2, 2, 24, b - 11, CED, 9);
        c.row(2, 2, 24, CED.hi);
        c.rect(4, 4, 22, b - 13, PAP.l);
        c.frame(4, 4, 22, b - 13, GOLD.d);
        c.frame(5, 5, 21, b - 14, PAP.d);
        c.oval(9, 6, 17, b - 15, blend(BAND, PAP.m, 0.4));
        dots(c, `13,7 12,8 14,8 13,9`, GOLD.l);
        dots(c, `11,7 12,7`, blend(BAND, PAP.m, 0.15));
        dots(c, `6,${b - 15} 7,6 19,6 20,${b - 15}`, PAP.d); // foxing
        // the cigars, one gone
        c.rect(2, b - 10, 24, b - 7, CED.dd);
        for (let i = 0; i < 7; i++) {
          if (i === 4) continue;
          const x = 3 + i * 3;
          c.rect(x, b - 10, x + 2, b - 7, TOB.m);
          c.col(x, b - 10, b - 7, TOB.l);
          c.col(x + 2, b - 10, b - 7, TOB.d);
          c.row(b - 9, x, x + 2, BAND);
          c.set(x + 1, b - 9, GOLD.l);
        }
        c.row(b - 7, 15, 17, CED.d);
        c.row(b - 6, 2, 24, CED.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        panel(c, 2, b - 6, 15, b, CED, 6);
        c.col(2, b - 6, b, CED.l);
        dots(c, `3,${b - 4} 3,${b - 1} 14,${b - 4} 14,${b - 1}`, CED.dd); // nails
        c.rect(8, b - 6, 10, b - 2, PAP.m); // the paper seal over the edge
        c.col(8, b - 6, b - 2, GOLD.d);
        c.col(10, b - 6, b - 2, GOLD.d);
        c.set(9, b - 2, PAP.d);
        if (!used) {
          c.rect(2, 2, 15, 4, CED.l);
          c.row(2, 2, 15, CED.hi);
          c.row(5, 2, 15, CED.dd);
          c.rect(2, 3, 15, 4, PAP.m);
          c.row(3, 2, 15, GOLD.m);
          dots(c, '5,4 11,4 12,4', PAP.d);
          c.rect(8, 2, 10, 5, PAP.l);
          c.col(8, 2, 5, GOLD.d);
          c.col(10, 2, 5, GOLD.d);
          return;
        }
        c.rect(13, 2, 15, b - 7, CED.m); // the lid on edge, at the back
        c.col(13, 2, b - 7, PAP.l);
        c.col(14, 2, b - 7, CED.l);
        c.row(2, 13, 15, CED.hi);
        c.rect(3, b - 9, 12, b - 7, TOB.m); // the nearest cigar, lying along
        c.row(b - 9, 3, 12, TOB.l);
        c.row(b - 7, 3, 12, TOB.d);
        c.col(5, b - 9, b - 7, BAND);
        c.set(5, b - 9, GOLD.l);
        c.set(3, b - 9, TOB.d);
        c.row(b - 6, 2, 15, CED.hi);
      },
    });

    const tray = (c, x0, x1, b) => {
      // heavy cut crystal: a thick rim, wedge cuts below
      c.rect(x0, b - 6, x1, b, CRY.m);
      c.row(b - 6, x0, x1, CRY.hi);
      c.row(b - 5, x0, x1, CRY.l);
      for (let x = x0; x <= x1; x++) {
        for (let y = b - 4; y <= b - 1; y++) {
          const j = y - (b - 4),
            k = (x - x0 + (j < 2 ? j : 3 - j)) % 4;
          c.set(x, y, k === 0 ? CRY.dd : k === 1 ? (j < 2 ? CRY.hi : CRY.l) : k === 2 ? (j < 3 ? CRY.l : CRY.m) : CRY.d);
        }
      }
      c.row(b, x0, x1, CRY.d);
      c.row(b, x0 + 2, x0 + 6, CRY.l);
      c.clear(x0, b - 6);
      c.clear(x1, b - 6);
      c.clear(x0, b);
      c.clear(x1, b);
    };
    add('cigar-in-crystal-ashtray', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 27],
      su: [21, 27],
      f(c, used) {
        const b = c.h - 3;
        for (let x = 4; x <= 27; x++) {
          const y = Math.round(b - 6 - ((x - 4) * 3) / 23);
          const band = x === 20 || x === 21;
          c.set(x, y - 2, x < 7 ? ASH : band ? hex('#b85a48') : TOB.l);
          c.set(x, y - 1, x < 7 ? ASH : band ? (x === 20 ? GOLD.l : BAND) : TOB.m);
          c.set(x, y, x < 7 ? ASH2 : band ? hex('#6e2a24') : TOB.d);
        }
        c.clear(27, b - 11);
        c.clear(27, b - 9);
        dots(c, `10,${b - 8} 15,${b - 9} 24,${b - 10}`, TOB.d); // the veins of the leaf
        if (used) {
          dots(c, `7,${b - 8} 7,${b - 7}`, FIRE);
          c.set(7, b - 6, hex('#a8501e'));
          c.set(6, b - 7, FIRE2);
        }
        tray(c, 3, 25, b);
        dots(c, `6,${b - 6} 7,${b - 6} 8,${b - 6} 18,${b - 6} 19,${b - 6} 20,${b - 6}`, CRY.d); // the notches
        dots(c, `10,${b - 5} 11,${b - 5} 13,${b - 5}`, ASH2); // ash seen through the glass
      },
      s(c, used) {
        const b = c.h - 3;
        c.oval(7, b - 11, 12, b - 6, TOB.d);
        c.oval(7, b - 11, 11, b - 7, TOB.m);
        c.oval(8, b - 10, 11, b - 7, used ? hex('#a8501e') : ASH2);
        dots(c, `9,${b - 9} 10,${b - 8}`, used ? FIRE : ASH);
        if (used) c.set(9, b - 9, FIRE2);
        dots(c, `8,${b - 11} 7,${b - 10}`, TOB.l);
        tray(c, 2, 18, b);
        dots(c, `8,${b - 6} 9,${b - 6} 10,${b - 6} 11,${b - 6}`, CRY.d);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') wisp(c, 6, b - 10, 13);
        else wisp(c, 9, b - 13, 11);
      },
    });
  }

  return done();
};
