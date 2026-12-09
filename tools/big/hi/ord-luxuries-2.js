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
    ASH2 = hex('#77747a'),
    TEA2 = hex('#8a5a2e'),
    PL = T('#94709a', '#7a5478', '#5c3a5a', '#442a44', '#301c32');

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
            cut = (x - x0 + j) % 4 === 0 || (x - x0 - j + 8) % 4 === 0;
          c.set(x, y, cut ? (j < 2 ? CRY.hi : CRY.l) : (x - x0 + 2) % 4 === 0 && j % 2 === 0 ? CRY.dd : j < 2 ? CRY.m : CRY.d);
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

  /** A brass corner piece at x, y, its arms pointing dx, dy. */
  const corner = (c, x, y, dx, dy, n = 3) => {
    for (let i = 0; i < n; i++) {
      c.set(x + i * dx, y, BR.m);
      c.set(x, y + i * dy, BR.m);
    }
    c.set(x + dx, y + dy, BR.d);
    c.set(x, y, BR.hi);
  };
  /** A row of cigars seen from the front, each 3 wide, from x on rows y0..y1; skip: the one that is gone. */
  const cigars = (c, x, n, y0, y1, skip) => {
    for (let i = 0; i < n; i++, x += 3) {
      if (i === skip) continue;
      c.rect(x, y0, x + 2, y1, TOB.m);
      c.col(x, y0, y1, TOB.l);
      c.col(x + 2, y0, y1, TOB.d);
      c.row(y0 + 1, x, x + 2, hex('#8f3a30'));
      c.set(x + 1, y0 + 1, GOLD.l);
    }
  };

  {
    add('humidor-mahogany', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 36],
      su: [21, 36],
      f(c, used) {
        const b = c.h - 3;
        panel(c, 2, b - 11, 27, b - 2, MAH, 3);
        c.col(2, b - 11, b - 2, MAH.l);
        c.line(6, b - 4, 10, b - 10, MAH.l); // the gloss
        c.line(7, b - 4, 11, b - 10, MAH.hi);
        c.line(20, b - 4, 22, b - 8, MAH.l);
        dots(c, `15,${b - 4} 16,${b - 5} 16,${b - 6} 17,${b - 6} 24,${b - 9} 25,${b - 8} 13,${b - 9}`, MAH.dd); // crazed varnish
        c.rect(2, b - 1, 27, b, MAH.d); // the plinth
        c.row(b - 1, 2, 27, MAH.l);
        c.row(b, 2, 27, MAH.dd);
        corner(c, 2, b - 2, 1, -1);
        corner(c, 27, b - 2, -1, -1);
        c.rect(14, b - 10, 15, b - 8, BR.m); // the lock
        c.set(14, b - 10, BR.hi);
        c.set(15, b - 9, MAH.dd);
        if (!used) {
          panel(c, 2, 2, 27, b - 13, MAH, 7);
          c.row(2, 2, 27, MAH.hi);
          c.col(2, 2, b - 13, MAH.l);
          c.row(b - 12, 2, 27, MAH.dd);
          corner(c, 2, 2, 1, 1);
          corner(c, 27, 2, -1, 1);
          dots(c, `5,5 6,4 7,4 22,6 23,5`, MAH.hi);
          c.oval(11, 2, 18, 8, BR.m); // the hygrometer
          c.oval(11, 2, 16, 6, BR.l);
          c.oval(12, 3, 17, 7, IV.l);
          dots(c, '13,4 16,4 12,5 17,5', IV.d);
          c.line(14, 6, 16, 4, BLK.d);
          c.set(14, 6, BR.d);
          c.set(13, 3, GLINT);
          return;
        }
        panel(c, 2, 2, 27, b - 15, MAH, 7); // the lid up
        c.row(2, 2, 27, MAH.hi);
        c.col(2, 2, b - 15, MAH.l);
        panel(c, 4, 4, 25, b - 17, CED, 2);
        c.frame(4, 4, 25, b - 17, CED.d);
        c.rect(11, 7, 18, 12, BR.m); // the brass damper
        c.row(7, 11, 18, BR.hi);
        c.row(12, 11, 18, BR.d);
        dots(c, '13,9 15,9 17,9 12,10 14,10 16,10', BR.dd);
        c.rect(2, b - 14, 27, b - 12, CED.dd); // the tray
        cigars(c, 3, 8, b - 14, b - 12, 6);
        c.row(b - 12, 2, 27, CED.l);
        c.row(b - 11, 2, 27, MAH.hi);
        c.rect(19, b - 16, 25, b - 14, SIL.m); // the cutter
        c.row(b - 16, 19, 25, SIL.hi);
        c.row(b - 14, 19, 25, SIL.d);
        c.rect(21, b - 15, 23, b - 15, BLK.dd);
        c.set(25, b - 15, SIL.dd);
      },
      s(c, used) {
        const b = c.h - 3;
        panel(c, 2, b - 11, 18, b - 2, MAH, 4);
        c.col(2, b - 11, b - 2, MAH.l);
        c.line(5, b - 4, 8, b - 10, MAH.l);
        c.line(6, b - 4, 9, b - 10, MAH.hi);
        dots(c, `12,${b - 5} 13,${b - 6} 13,${b - 7} 15,${b - 9}`, MAH.dd);
        c.rect(2, b - 1, 18, b, MAH.d);
        c.row(b - 1, 2, 18, MAH.l);
        c.row(b, 2, 18, MAH.dd);
        corner(c, 2, b - 2, 1, -1);
        corner(c, 18, b - 2, -1, -1);
        if (!used) {
          panel(c, 2, 2, 18, b - 13, MAH, 8);
          c.row(2, 2, 18, MAH.hi);
          c.col(2, 2, b - 13, MAH.l);
          c.row(b - 12, 2, 18, MAH.dd);
          corner(c, 2, 2, 1, 1);
          corner(c, 18, 2, -1, 1);
          dots(c, '5,5 6,4 7,4', MAH.hi);
          dots(c, `16,${b - 12} 17,${b - 12}`, BR.m); // a hinge
          return;
        }
        c.rect(15, 2, 18, b - 12, MAH.m); // the lid on edge, at the back
        c.col(15, 3, b - 13, CED.l);
        c.col(16, 2, b - 12, MAH.l);
        c.row(2, 15, 18, MAH.hi);
        corner(c, 18, 2, -1, 1, 2);
        dots(c, `16,${b - 12} 17,${b - 12}`, BR.m);
        c.row(b - 12, 2, 14, CED.l);
        for (let x = 3; x <= 12; x += 3) {
          c.rect(x, b - 14, x + 1, b - 13, TOB.m); // cigar ends
          c.set(x, b - 14, TOB.l);
          c.set(x + 1, b - 13, TOB.dd);
        }
        c.row(b - 11, 2, 18, MAH.hi);
      },
    });

    const ONX = T('#b8d4ac', '#86ac88', '#5e886a', '#40664e', '#2a4636');
    const egg = (c, cx, b) => {
      lathe(
        c,
        cx,
        [
          [b - 17, 4.2],
          [b - 14, 6.6],
          [b - 9, 7.5],
          [b - 5, 6.6],
          [b - 2, 4.4],
        ],
        ONX,
      );
      for (let k = 0; k < 4; k++)
        for (let x = 2; x <= 17; x++) {
          const y = b - 15 + k * 4 + Math.round(Math.sin(x * 0.8 + k * 2) * 1.3);
          if (c.get(x, y) && y > b - 17 && y < b - 1) c.set(x, y, k % 2 ? (x > cx + 2 ? ONX.dd : ONX.d) : x > cx + 3 ? ONX.m : ONX.hi);
        }
      dots(c, `6,${b - 12} 6,${b - 11} 5,${b - 10}`, hex('#d8e8cc')); // the shine
      c.clear(6, b - 2); // the chip
      c.clear(6, b - 3);
      dots(c, `7,${b - 2} 7,${b - 3} 6,${b - 4}`, hex('#d8e8cc'));
      span(c, cx, b - 1, 4.6, SIL);
      span(c, cx, b, 5.2, SIL);
      c.row(b - 1, 5, 8, SIL.hi);
      c.row(b, 9, 14, SIL.d);
      span(c, cx, b - 19, 3.6, SIL); // the collar
      span(c, cx, b - 18, 4.2, SIL);
      c.row(b - 19, 6, 8, SIL.hi);
    };
    add('table-lighter-onyx', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [24, 36],
      f(c, used) {
        const b = c.h - 3;
        egg(c, 9.5, b);
        if (!used) {
          c.rect(6, b - 23, 13, b - 20, SIL.m); // the cap
          c.row(b - 23, 6, 13, SIL.hi);
          c.col(6, b - 22, b - 20, SIL.l);
          c.col(13, b - 23, b - 20, SIL.d);
          c.row(b - 20, 7, 13, SIL.d);
          dots(c, `8,${b - 21} 10,${b - 21}`, SIL.dd);
          c.rect(14, b - 21, 15, b - 20, SIL.d); // the thumb wheel
          dots(c, `14,${b - 21} 15,${b - 20}`, SIL.dd);
          c.set(7, b - 22, GLINT);
          return;
        }
        c.rect(8, b - 22, 11, b - 20, SIL.m); // the wind guard
        c.col(8, b - 22, b - 20, SIL.hi);
        c.col(11, b - 22, b - 20, SIL.d);
        dots(c, `9,${b - 21} 10,${b - 20}`, SIL.dd);
        c.rect(14, b - 21, 15, b - 20, SIL.d);
        dots(c, `14,${b - 21} 15,${b - 20}`, SIL.dd);
        c.rect(15, b - 27, 18, b - 22, SIL.m); // the cap flicked back
        c.col(15, b - 27, b - 22, SIL.hi);
        c.col(18, b - 27, b - 22, SIL.d);
        c.row(b - 27, 15, 18, SIL.l);
        c.rect(16, b - 25, 17, b - 23, SIL.dd);
        art(c, 7, b - 30, ['..y...', '..yy..', '.yyy..', '.yoyy.', 'yyowy.', 'yowwy.', '.ybby.', '..bb..'], {
          y: FIRE2,
          o: FIRE,
          w: hex('#f4eeb8'),
          b: hex('#5a7a9c'),
        });
      },
      after(c, view, used) {
        if (!used) star(c, 6, c.h - 3 - 12, true);
      },
    });

    const LEA = T('#8e6e54', '#6e523c', '#52392a', '#38281c', '#261a12'),
      VB = T('#7084b4', '#4e6090', '#384870', '#263252', '#1a2238'),
      MEE = T('#f2e4b8', '#dec890', '#c2a468', '#987a4c', '#705636'),
      MP = { h: MEE.hi, l: MEE.l, m: MEE.m, d: MEE.d, K: MEE.dd, e: FIRE, f: hex('#5a3a22') };
    const faceFront = ['.dffffd.', 'hllmmmmd', '.lllmmd.', '.dKlmKd.', '.llhmmd.', '.lmddmd.', 'hlhlhmdd', '.hlhlhd.', '.lhlhmd.', '..lhmd..'],
      faceSide = ['..dffffd', '.hllmmmd', '..llmmmd', '.dKlmmd.', 'hllmmmd.', 'hhlmmmd.', '.ddlmmd.', 'hlhlmmd.', 'lhlhmmd.', '.lhlmd..'];
    add('meerschaum-pipe-in-case', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      u: [24, 24],
      su: [15, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 21, 9, LEA.m); // the lid, standing
          c.row(2, 2, 21, LEA.l);
          c.rect(3, 3, 20, 9, VB.m);
          c.row(3, 3, 20, VB.l);
          c.oval(5, 4, 10, 8, VB.d); // the hollow for the bowl
          c.rect(10, 6, 18, 7, VB.d);
          c.row(8, 6, 9, VB.dd);
          c.row(7, 11, 18, VB.dd);
          dots(c, '4,4 13,4 14,4 19,5', VB.hi);
          c.row(10, 2, 21, LEA.dd);
          c.rect(2, 11, 21, 16, VB.m); // the bed
          c.col(2, 11, 16, LEA.l);
          c.col(21, 11, 16, LEA.d);
          dots(c, '4,11 12,11 19,15 18,11', VB.l);
          c.rect(5, 16, 19, 16, VB.dd);
          c.oval(4, 11, 9, 16, MEE.m); // the bowl, the face up
          c.oval(4, 11, 8, 14, MEE.l);
          c.row(11, 5, 8, MEE.dd);
          dots(c, '5,13 7,13', MEE.dd);
          dots(c, '5,15 6,15 7,15 6,16 5,14 7,14', MEE.hi);
          dots(c, '9,14 9,15 8,16', MEE.d);
          c.rect(10, 13, 14, 14, MEE.m); // the shank
          c.row(13, 10, 14, MEE.l);
          c.col(15, 13, 14, SIL.l);
          art(c, 16, 12, ['..ll', 'llmd', 'md..'], { l: AMB.l, m: AMB.m, d: AMB.d }); // the amber stem
          c.rect(2, 17, 21, b, LEA.m); // the front of the case
          c.row(17, 2, 21, LEA.l);
          c.row(b, 2, 21, LEA.dd);
          dots(c, '6,18 16,18 19,17', LEA.d);
          c.rect(11, 17, 12, b, BR.m);
          c.set(11, 17, BR.hi);
          return;
        }
        art(c, 3, b - 9, faceSide, MP);
        dots(c, `6,${b - 9} 7,${b - 9}`, FIRE);
        c.rect(10, b - 3, 14, b - 1, MEE.m); // the shank
        c.row(b - 3, 10, 14, MEE.l);
        c.row(b - 1, 10, 14, MEE.d);
        c.rect(15, b - 3, 15, b - 1, SIL.l);
        for (let i = 0; i < 6; i++) {
          c.set(16 + i, b - 3 - i, AMB.l);
          c.set(16 + i, b - 2 - i, AMB.m);
          if (i < 5) c.set(16 + i, b - 1 - i, AMB.d);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(16, 2, 18, b - 4, LEA.m); // the lid on edge
          c.col(16, 3, b - 4, VB.l);
          c.col(17, 2, b - 4, LEA.l);
          c.oval(6, b - 10, 11, b - 4, MEE.m); // the bowl in its bed
          c.oval(6, b - 10, 10, b - 6, MEE.l);
          c.row(b - 10, 7, 10, MEE.dd);
          dots(c, `7,${b - 8}`, MEE.hi);
          dots(c, `11,${b - 6} 10,${b - 5} 11,${b - 7}`, MEE.d);
          c.rect(2, b - 4, 18, b, LEA.m);
          c.row(b - 4, 3, 15, VB.m);
          c.row(b - 3, 2, 18, LEA.l);
          c.row(b, 2, 18, LEA.dd);
          dots(c, `5,${b - 1} 12,${b - 2}`, LEA.d);
          dots(c, `17,${b - 4} 18,${b - 4}`, BR.m);
          return;
        }
        c.rect(10, b - 13, 11, b - 8, AMB.m); // the stem behind
        c.col(10, b - 13, b - 8, AMB.l);
        art(c, 3, b - 9, faceFront, MP);
        dots(c, `5,${b - 9} 6,${b - 9}`, FIRE);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') wisp(c, 8, b - 12, 9);
        else wisp(c, 6, b - 12, 11);
      },
    });

    const SKY = hex('#a8c0c8'),
      HILL = hex('#7a9a64'),
      HILL2 = hex('#4e6e4a');
    const chased = (c, x0, x1, b) => {
      c.rect(x0, b - 5, x1, b, GOLD.m);
      c.row(b - 5, x0, x1, GOLD.hi);
      c.row(b - 4, x0, x1, GOLD.d);
      c.row(b, x0, x1, GOLD.dd);
      for (let x = x0 + 1; x < x1; x++) {
        if ((x - x0) % 3 === 1) dots(c, `${x},${b - 3} ${x + 1},${b - 2} ${x},${b - 1}`, GOLD.l);
        if ((x - x0) % 3 === 0) c.set(x, b - 2, GOLD.d);
      }
      c.col(x0, b - 5, b, GOLD.l);
    };
    add('snuff-box-enamel', {
      res: 4,
      w: 24,
      h: 16,
      need: 'side used sideUsed',
      sw: 16,
      u: [24, 32],
      su: [20, 24],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 21, b - 6, GOLD.l); // the lid, seen from above
          c.row(2, 2, 21, GOLD.hi);
          c.col(21, 2, b - 6, GOLD.d);
          c.rect(4, 3, 19, 6, SKY);
          dots(c, '6,3 7,3 13,3', hex('#d0dcd8')); // a cloud
          c.row(5, 4, 19, HILL);
          c.row(6, 4, 19, HILL2);
          c.row(4, 5, 9, HILL);
          c.row(4, 13, 18, HILL2);
          dots(c, '16,3 15,3 17,3 16,4', hex('#34503a')); // a tree
          dots(c, '8,5 9,5', POR.hi); // two sheep
          c.set(11, 5, hex('#b85a58')); // and a shepherdess
          c.set(11, 4, C.flesh);
          dots(c, '5,3 6,4 7,4 8,5 9,6', hex('#5a5a52')); // the crack
          chased(c, 2, 21, b);
          c.rect(11, b - 6, 12, b - 5, GOLD.hi); // the thumb piece
          return;
        }
        c.rect(2, b - 18, 21, b - 7, GOLD.m); // the lid flipped up
        c.frame(2, b - 18, 21, b - 7, GOLD.l);
        c.row(b - 18, 2, 21, GOLD.hi);
        c.frame(3, b - 17, 20, b - 8, GOLD.d);
        c.line(6, b - 9, 12, b - 16, GOLD.l);
        c.line(7, b - 9, 13, b - 16, GOLD.hi);
        c.line(15, b - 9, 18, b - 13, GOLD.l);
        c.rect(3, b - 6, 20, b - 6, TOB.d); // the snuff
        c.row(b - 6, 2, 21, GOLD.d);
        c.rect(3, b - 6, 20, b - 6, TOB.m);
        dots(c, `5,${b - 6} 9,${b - 6} 14,${b - 6} 18,${b - 6}`, TOB.l);
        dots(c, `7,${b - 6} 11,${b - 6} 12,${b - 6} 16,${b - 6}`, TOB.dd);
        chased(c, 2, 21, b);
        c.rect(10, b - 23, 12, b - 22, TOB.m); // a pinch
        c.set(10, b - 23, TOB.l);
        c.set(12, b - 22, TOB.d);
      },
      s(c, used) {
        const b = c.h - 3;
        chased(c, 2, 13, b);
        if (!used) {
          c.rect(2, b - 8, 13, b - 6, GOLD.l);
          c.row(b - 8, 3, 12, SKY);
          dots(c, `6,${b - 8} 7,${b - 8} 10,${b - 8}`, HILL);
          c.row(b - 7, 2, 13, GOLD.hi);
          c.row(b - 6, 2, 13, GOLD.d);
          dots(c, `13,${b - 6} 13,${b - 5}`, GOLD.dd); // the hinge
          return;
        }
        c.rect(12, b - 17, 14, b - 6, GOLD.m); // the lid on edge
        c.col(12, b - 17, b - 6, GOLD.hi);
        c.col(14, b - 16, b - 7, SKY);
        dots(c, `14,${b - 10} 14,${b - 9} 14,${b - 13}`, HILL);
        c.row(b - 6, 3, 11, TOB.m);
        dots(c, `4,${b - 6} 8,${b - 6}`, TOB.l);
        c.rect(6, b - 14, 8, b - 13, TOB.m);
        c.set(6, b - 14, TOB.l);
        c.set(8, b - 13, TOB.d);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3,
          x = view === 'used' ? 11 : 7,
          y = view === 'used' ? b - 25 : b - 16;
        dots(c, `${x - 2},${y} ${x + 1},${y - 1} ${x - 1},${y - 2} ${x + 3},${y} ${x},${y + 5} ${x + 1},${y + 7}`, hex('#a8906a'));
        dots(c, `${x + 2},${y - 2} ${x - 3},${y - 1} ${x},${y - 3}`, hex('#7a6448'));
      },
    });

    const BZ = T('#7a9a6a', '#587a52', '#3e5e42', '#2c4634', '#1e3026');
    const oakBody = (c, x0, x1, b, seed) => {
      panel(c, x0, b - 12, x1, b, OAK, seed);
      c.col(x0, b - 12, b, OAK.l);
      c.row(b, x0, x1, OAK.dd);
      c.row(b - 1, x0, x1, OAK.d);
    };
    const oakLid = (c, x0, x1, seed) => {
      panel(c, x0, 2, x1, 7, OAK, seed);
      c.row(2, x0, x1, OAK.hi);
      c.col(x0, 2, 7, OAK.l);
      c.row(8, x0, x1, OAK.dd);
    };
    const forkUp = (c, x, y, p) => {
      dots(c, `${x},${y} ${x + 2},${y} ${x},${y + 1} ${x + 2},${y + 1} ${x},${y + 2} ${x + 1},${y + 2} ${x + 2},${y + 2}`, p.l);
      c.set(x + 1, y + 1, p.d);
      c.col(x + 1, y + 3, y + 8, p.m);
      c.set(x + 1, y + 3, p.l);
      dots(c, `${x},${y + 8} ${x + 2},${y + 8} ${x + 1},${y + 9}`, p.m);
      c.set(x, y, p.hi);
    };
    const spoonUp = (c, x, y, p) => {
      c.oval(x, y, x + 2, y + 3, p.m);
      c.col(x, y + 1, y + 2, p.hi);
      c.set(x + 2, y + 2, p.d);
      c.col(x + 1, y + 4, y + 8, p.m);
      dots(c, `${x},${y + 8} ${x + 2},${y + 8} ${x + 1},${y + 9}`, p.m);
    };
    add('cutlery-canteen-open', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 36],
      su: [24, 33],
      f(c, used) {
        const b = c.h - 3;
        oakBody(c, 2, 33, b, 5);
        corner(c, 2, b, 1, -1);
        corner(c, 33, b, -1, -1);
        c.rect(17, b - 11, 18, b - 8, BR.m); // the keyhole plate
        c.set(17, b - 11, BR.hi);
        dots(c, `17,${b - 10} 18,${b - 9}`, OAK.dd);
        if (!used) {
          oakLid(c, 2, 33, 3);
          corner(c, 2, 2, 1, 1);
          corner(c, 33, 2, -1, 1);
          c.rect(14, 3, 21, 6, BR.m); // a blank brass plate let into the lid
          c.row(3, 14, 21, BR.hi);
          c.row(6, 14, 21, BR.d);
          c.col(21, 3, 6, BR.d);
          dots(c, '14,3 21,3 14,6 21,6', OAK.m);
          dots(c, '16,4 17,5', BR.l);
          return;
        }
        panel(c, 2, 2, 33, b - 17, OAK, 3); // the lid up
        c.row(2, 2, 33, OAK.hi);
        c.col(2, 2, b - 17, OAK.l);
        c.rect(4, 4, 31, b - 18, BZ.m);
        c.row(4, 4, 31, BZ.d);
        c.col(4, 4, b - 18, BZ.d);
        dots(c, '9,13 24,6 30,11', OAK.d); // the moth has been at it
        dots(c, '17,14 5,8', BZ.dd);
        forkUp(c, 6, 5, SIL);
        forkUp(c, 10, 5, SIL);
        forkUp(c, 14, 5, { hi: BZ.d, l: BZ.d, m: BZ.d, d: BZ.m }); // the shape where one was
        spoonUp(c, 19, 5, SIL);
        spoonUp(c, 23, 5, SIL);
        spoonUp(c, 27, 5, SIL);
        c.rect(2, b - 16, 33, b - 13, BZ.d); // the tray: knives lying along
        c.row(b - 16, 2, 33, OAK.dd);
        c.row(b - 15, 5, 17, SIL.hi);
        c.row(b - 15, 18, 24, IV.m);
        c.set(4, b - 15, SIL.l);
        c.row(b - 14, 11, 23, SIL.l);
        c.row(b - 14, 24, 30, IV.d);
        c.set(10, b - 14, SIL.m);
        dots(c, `27,${b - 15} 30,${b - 15}`, BZ.m);
        c.row(b - 13, 2, 33, BZ.dd);
        c.row(b - 12, 2, 33, OAK.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        oakBody(c, 2, 21, b, 8);
        corner(c, 2, b, 1, -1);
        corner(c, 21, b, -1, -1);
        dots(c, `8,${b - 9} 15,${b - 9}`, BR.hi); // the carrying handle
        c.col(8, b - 8, b - 6, BR.m);
        c.col(15, b - 8, b - 6, BR.d);
        c.row(b - 5, 9, 14, BR.m);
        c.row(b - 4, 9, 14, OAK.dd);
        if (!used) {
          oakLid(c, 2, 21, 4);
          corner(c, 2, 2, 1, 1);
          corner(c, 21, 2, -1, 1);
          return;
        }
        c.rect(18, 2, 21, b - 13, OAK.m); // the lid on edge
        c.col(18, 3, b - 14, BZ.m);
        c.col(19, 2, b - 13, OAK.l);
        c.row(2, 18, 21, OAK.hi);
        dots(c, `19,${b - 13} 20,${b - 13}`, BR.m);
        c.row(b - 13, 3, 17, BZ.d);
        for (let x = 4; x <= 16; x += 3) dots(c, `${x},${b - 14} ${x},${b - 13}`, x === 10 ? BZ.dd : SIL.l);
        dots(c, `4,${b - 14} 7,${b - 14}`, SIL.hi);
        c.row(b - 12, 2, 21, OAK.hi);
      },
    });
  }

  /* ---------- the silver of a grand table ---------- */
  /** Rows of a hand-shaped thing: [[y, x0, x1], …], toned from light on the left to dark on the right. */
  const rowsT = (c, rows, p) => {
    for (const [y, x0, x1] of rows) for (let x = x0; x <= x1; x++) c.set(x, y, tone(p, x1 === x0 ? 0 : ((x - x0) / (x1 - x0)) * 2 - 1));
  };
  /** A line two pixels thick: a on the path, b2 one pixel to the right of it. */
  const pipe = (c, pts, a, b2) => {
    for (let i = 0; i < pts.length - 1; i++) {
      c.line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], b2);
    }
    for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a);
  };
  const TARN = hex('#5e5a6a');
  {
    const GRV = T('#b88a58', '#94683e', '#74502e', '#543820', '#3a2616');
    const stand = (c, x0, x1, b) => {
      c.row(b - 1, x0, x1, SIL.m);
      c.row(b - 1, x0, x0 + 7, SIL.hi);
      c.row(b - 1, x1 - 3, x1, SIL.d);
      c.row(b, x0 + 2, x1 - 2, SIL.d);
      c.row(b, x0 + 2, x0 + 5, SIL.m);
    };
    /* the boat side-on, the lip at ox, oy + 1; 20 wide and 11 tall with its feet */
    const boat = (c, ox, oy, feet = true) => {
      rowsT(
        c,
        [
          [oy + 2, ox, ox + 16],
          [oy + 3, ox + 1, ox + 16],
          [oy + 4, ox + 3, ox + 16],
          [oy + 5, ox + 4, ox + 16],
          [oy + 6, ox + 5, ox + 15],
          [oy + 7, ox + 6, ox + 14],
          [oy + 8, ox + 8, ox + 13],
        ],
        SIL,
      );
      c.row(oy + 2, ox, ox + 14, SIL.hi);
      dots(c, `${ox},${oy + 1} ${ox + 1},${oy + 1} ${ox + 15},${oy + 1} ${ox + 16},${oy + 1}`, SIL.l);
      c.row(oy + 3, ox + 3, ox + 12, TARN); // the tarnish line
      dots(c, `${ox + 6},${oy + 4} ${ox + 7},${oy + 5} ${ox + 7},${oy + 4}`, SIL.hi);
      dots(
        c,
        `${ox + 17},${oy + 1} ${ox + 18},${oy} ${ox + 19},${oy + 1} ${ox + 19},${oy + 2} ${ox + 19},${oy + 3} ${ox + 18},${oy + 4} ${ox + 17},${oy + 5} ${ox + 18},${oy + 6}`,
        SIL.m,
      ); // the scroll handle
      dots(c, `${ox + 18},${oy} ${ox + 17},${oy + 1}`, SIL.hi);
      dots(c, `${ox + 19},${oy + 3} ${ox + 18},${oy + 6}`, SIL.d);
      if (!feet) return;
      for (const x of [ox + 7, ox + 10, ox + 13]) {
        c.set(x, oy + 9, SIL.m);
        c.set(x, oy + 10, SIL.dd);
        c.set(x - 1, oy + 10, SIL.d);
      }
    };
    add('gravy-boat-silver', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 24],
      su: [21, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          boat(c, 2, b - 12);
          stand(c, 4, 19, b);
          return;
        }
        tilted(c, 22, 13, (t) => boat(t, 1, 1), -22, 15, 9);
        c.rect(4, 10, 5, b - 1, GRV.m); // the gravy, thick
        c.col(4, 10, b - 1, GRV.l);
        dots(c, '5,9 6,9', GRV.m);
        dots(c, `4,13 4,17`, GRV.hi);
        stand(c, 3, 24, b);
        c.row(b - 1, 2, 8, GRV.m);
        c.row(b - 1, 3, 5, GRV.l);
      },
      s(c, used) {
        const b = c.h - 3,
          o = used ? 3 : 0;
        dots(c, `9,${b - 12 - o} 10,${b - 13 - o} 11,${b - 12 - o} 10,${b - 11 - o}`, SIL.m); // the top of the scroll, behind
        c.set(10, b - 13 - o, SIL.hi);
        rowsT(
          c,
          [
            [b - 10 - o, 5, 15],
            [b - 9 - o, 5, 15],
            [b - 8 - o, 5, 15],
            [b - 7 - o, 6, 14],
            [b - 6 - o, 6, 14],
            [b - 5 - o, 7, 13],
            [b - 4 - o, 8, 12],
          ],
          SIL,
        );
        c.row(b - 10 - o, 5, 13, SIL.hi);
        c.row(b - 9 - o, 6, 14, TARN);
        c.row(b - 9 - o, 8, 12, used ? GRV.d : SIL.dd); // the lip, toward us
        c.row(b - 8 - o, 8, 12, SIL.hi);
        c.row(b - 7 - o, 9, 11, SIL.hi);
        c.set(10, b - 6 - o, SIL.l);
        for (const x of [7, 10, 13]) {
          c.set(x, b - 3 - o, SIL.m);
          c.set(x, b - 2 - o, SIL.dd);
        }
        stand(c, 3, 17, b);
        if (used) {
          c.col(10, b - 8 - o, b - 2, GRV.m);
          dots(c, `10,${b - 9} 10,${b - 5}`, GRV.l);
          c.row(b - 1, 8, 12, GRV.m);
          c.set(9, b - 1, GRV.l);
        }
      },
    });

    const castor = (c, cx, t) => {
      lathe(
        c,
        cx,
        [
          [t, 0.6],
          [t + 1, 1.2],
          [t + 2, 1.6],
          [t + 4, 2.8],
          [t + 7, 3.4],
          [t + 8, 3.9],
          [t + 9, 3.4],
          [t + 10, 2.6],
          [t + 11, 2.6],
          [t + 12, 3.2],
          [t + 14, 5],
          [t + 15, 5],
          [t + 16, 4.2],
          [t + 17, 2],
          [t + 18, 3.6],
          [t + 19, 4.6],
        ],
        SIL,
      );
      for (let y = t + 3; y <= t + 7; y += 2) for (let x = cx - 3; x <= cx + 3; x++) if (c.get(x, y) && (x + (y >> 1)) % 2 === 0) c.set(x, y, SIL.dd); // the piercing
      c.row(t + 8, cx - 3, cx, SIL.hi);
      dots(c, `${cx - 3},${t + 14} ${cx - 3},${t + 15} ${cx - 2},${t + 13}`, SIL.hi);
      dots(c, `${cx + 2},${t + 14} ${cx + 3},${t + 15}`, SIL.dd); // the dent
      c.set(cx + 2, t + 15, SIL.hi);
      c.row(t + 19, cx - 3, cx - 1, SIL.hi);
    };
    add('silver-sugar-castor', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [21, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return castor(c, 7, 2);
        tilted(c, 15, 24, (t) => castor(t, 7, 2), 180, 10, 12);
        c.row(b, 6, 15, POR.m); // the sugar, heaping
        c.row(b - 1, 8, 13, POR.l);
        c.row(b - 2, 10, 11, POR.hi);
        c.set(15, b, POR.d);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        dots(c, `9,${b - 5} 11,${b - 4} 10,${b - 7} 12,${b - 6} 8,${b - 4} 13,${b - 4}`, POR.hi);
        dots(c, `11,${b - 6} 9,${b - 4} 12,${b - 5}`, POR.m);
      },
    });

    const pot = (c, cx, b, side) => {
      if (!side) {
        pipe(
          c,
          [
            [cx - 6, b - 6],
            [cx - 9, b - 8],
            [cx - 10, b - 11],
            [cx - 10, b - 15],
            [cx - 11, b - 17],
          ],
          SIL.l,
          SIL.d,
        ); // the swan neck
        c.set(cx - 11, b - 17, SIL.hi);
        c.set(cx - 9, b - 7, SIL.m);
        pipe(
          c,
          [
            [cx + 5, b - 17],
            [cx + 8, b - 19],
            [cx + 10, b - 16],
            [cx + 10, b - 10],
            [cx + 8, b - 6],
            [cx + 6, b - 5],
          ],
          BLK.m,
          BLK.dd,
        ); // the ebony handle
        dots(c, `${cx + 8},${b - 19} ${cx + 7},${b - 18} ${cx + 10},${b - 15} ${cx + 10},${b - 14}`, BLK.hi);
      }
      lathe(
        c,
        cx,
        [
          [b - 25, 0.8],
          [b - 24, 1.4],
          [b - 23, 0.8],
          [b - 22, 2],
          [b - 20, 4.2],
          [b - 19, 5],
          [b - 18, 5.6],
          [b - 17, 4.6],
          [b - 14, 4],
          [b - 13, 4.2],
          [b - 9, 6.4],
          [b - 6, 7],
          [b - 4, 6.2],
          [b - 3, 4.5],
          [b - 2, 3],
          [b - 1, 4.6],
          [b, 5.6],
        ],
        SIL,
      );
      c.row(b - 18, cx - 5, cx + 1, SIL.hi);
      c.row(b - 13, cx - 4, cx + 4, SIL.d); // a reeded band
      c.row(b - 13, cx - 3, cx - 1, SIL.l);
      dots(c, `${cx - 4},${b - 9} ${cx - 5},${b - 8} ${cx - 5},${b - 7} ${cx - 5},${b - 6} ${cx - 2},${b - 21}`, SIL.hi);
      c.row(b - 1, cx - 4, cx - 2, SIL.hi);
      dots(c, `${cx + 1},${b - 8} ${cx + 2},${b - 7} ${cx},${b - 5}`, SIL.l); // worn soft
      if (side) {
        c.rect(cx - 1, b - 10, cx + 1, b - 5, SIL.l); // the spout, toward us
        c.col(cx, b - 16, b - 5, SIL.hi);
        c.col(cx + 1, b - 15, b - 5, SIL.d);
        c.col(cx - 1, b - 15, b - 11, SIL.l);
        c.row(b - 17, cx - 1, cx + 1, SIL.l);
        c.set(cx, b - 17, BLK.dd);
        c.row(b - 4, cx - 1, cx + 1, SIL.d);
      } else {
        dots(c, `${cx + 5},${b - 17} ${cx + 5},${b - 16} ${cx + 6},${b - 5} ${cx + 6},${b - 4}`, SIL.l); // the sockets
      }
    };
    const COF = hex('#3a2418');
    add('coffee-pot-georgian', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 36],
      su: [21, 39],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return pot(c, 13, b);
        tilted(c, 27, 30, (t) => pot(t, 13, 27), -35, 21, 15);
        c.col(8, 18, b, COF);
        dots(c, `8,20 8,25`, hex('#6a4428'));
        c.row(b, 6, 10, COF);
      },
      s(c) {
        pot(c, 10, c.h - 3, true);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') {
          wisp(c, 5, 16, 9);
          wisp(c, 11, b - 3, 5);
        } else wisp(c, 10, b - 19, 15);
      },
    });

    const OIL = hex('#b8a44e'),
      VIN = hex('#7a3a30');
    const bottle = (c, x, top, b0, liquid) => {
      c.rect(x + 1, top, x + 3, top + 1, CRY.l); // the stopper
      c.set(x + 1, top, CRY.hi);
      c.set(x + 3, top + 1, CRY.d);
      c.rect(x + 1, top + 2, x + 3, top + 4, CRY.m);
      c.col(x + 1, top + 2, top + 4, CRY.l);
      c.col(x + 3, top + 2, top + 4, CRY.d);
      c.row(top + 2, x + 1, x + 3, SIL.l); // a silver collar
      c.rect(x, top + 5, x + 4, b0, CRY.m);
      c.rect(x, top + 8, x + 4, b0, liquid);
      c.row(top + 8, x, x + 4, lite(liquid));
      c.col(x, top + 5, b0, CRY.l);
      c.col(x + 1, top + 6, b0 - 2, blend(liquid, CRY.hi, 0.6));
      c.col(x + 4, top + 5, b0, dark(liquid));
      c.col(x + 4, top + 5, top + 7, CRY.d);
      c.row(b0, x, x + 4, dark(liquid));
      dots(c, `${x + 2},${top + 6} ${x + 3},${top + 10}`, CRY.l); // gone cloudy
    };
    const shaker = (c, x, top, b0, salt) => {
      c.row(top, x + 1, x + 3, SIL.l);
      c.rect(x, top + 1, x + 4, top + 2, SIL.m);
      c.row(top + 1, x, x + 2, SIL.hi);
      c.set(x + 4, top + 2, SIL.d);
      dots(c, `${x + 1},${top + 1} ${x + 3},${top + 1} ${x + 2},${top}`, SIL.dd);
      c.rect(x, top + 3, x + 4, b0, CRY.m);
      c.rect(x, top + 5, x + 4, b0, salt);
      c.col(x, top + 3, b0, CRY.l);
      c.col(x + 1, top + 4, b0 - 1, blend(salt, CRY.hi, 0.6));
      c.col(x + 4, top + 3, b0, dark(salt));
      c.row(b0, x, x + 4, dark(salt));
    };
    const frame = (c, x0, x1, b, cx) => {
      c.rect(cx, 8, cx + 1, b - 4, SIL.m); // the stem
      c.col(cx, 8, b - 4, SIL.l);
      c.oval(cx - 2, 2, cx + 3, 8, SIL.m); // the ring handle
      c.clearRect(cx, 4, cx + 1, 6);
      dots(c, `${cx - 1},3 ${cx},2 ${cx - 2},4 ${cx - 2},5`, SIL.hi);
      dots(c, `${cx + 3},5 ${cx + 3},6 ${cx + 2},7 ${cx + 1},8`, SIL.d);
    };
    const tray = (c, x0, x1, b) => {
      c.rect(x0, b - 3, x1, b - 2, SIL.m);
      c.row(b - 3, x0, x1, SIL.l);
      c.row(b - 3, x0, x0 + 9, SIL.hi);
      c.row(b - 2, x0 + 8, x1, SIL.d);
      for (const x of [x0 + 1, x1 - 2]) {
        c.rect(x, b - 1, x + 1, b, SIL.m);
        c.set(x, b - 1, SIL.l);
        c.set(x + 1, b, SIL.dd);
      }
      c.row(b - 10, x0, x1, SIL.l); // the gallery rail
      c.row(b - 10, x0, x0 + 4, SIL.hi);
      c.col(x0, b - 9, b - 4, SIL.l);
      c.col(x1, b - 10, b - 4, SIL.d);
    };
    add('cruet-set-silver', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 20,
      u: [36, 32],
      su: [20, 36],
      f(c, used) {
        const b = c.h - 3,
          t = b - 20;
        frame(c, 2, 25, b, 13);
        if (used) {
          for (let i = 0; i < 4; i++) c.set(13, 8 + i, SIL.hi);
          c.rect(2, 2, 25, t + 6, null);
        }
        bottle(c, 3, t, b - 4, OIL);
        if (!used) bottle(c, 8, t, b - 4, VIN);
        shaker(c, 15, t + 7, b - 4, hex('#d0ccc0'));
        shaker(c, 20, t + 7, b - 4, hex('#77706a'));
        tray(c, 2, 25, b);
        if (used) {
          c.rect(8, b - 5, 12, b - 4, SIL.d); // the empty ring
          c.row(b - 5, 8, 12, SIL.dd);
          tilted(c, 7, 18, (q) => bottle(q, 1, 0, 16, VIN), 38, 28, 10);
        }
      },
      s(c, used) {
        const b = c.h - 3,
          t = b - 20;
        frame(c, 2, 17, b, 9);
        bottle(c, 3, t, b - 4, OIL);
        if (!used) bottle(c, 11, t, b - 4, VIN);
        shaker(c, 4, t + 7, b - 4, hex('#d0ccc0'));
        shaker(c, 12, t + 7, b - 4, hex('#77706a'));
        tray(c, 2, 17, b);
        if (used) tilted(c, 7, 18, (q) => bottle(q, 1, 0, 16, VIN), 18, 13, 11);
      },
    });

    const WINE = T('#b85a58', '#93393e', '#6e2630', '#4a1a22', '#341218');
    const punchBowl = (c, cx, b, full) => {
      lathe(
        c,
        cx,
        [
          [b - 5, 5],
          [b - 4, 4],
          [b - 3, 4.5],
          [b - 2, 6.5],
          [b - 1, 8.5],
          [b, 9.5],
        ],
        SIL,
      );
      for (let y = b - 15; y <= b - 6; y++) {
        const t = (y - (b - 15)) / 9;
        span(c, cx, y, 15.5 * Math.sqrt(1 - 0.85 * t * t), SIL);
      }
      c.oval(2, b - 18, 33, b - 13, SIL.l);
      c.oval(2, b - 18, 22, b - 14, SIL.hi);
      c.oval(3, b - 17, 32, b - 14, full ? WINE.m : SIL.dd);
      if (!full) {
        c.row(b - 14, 6, 29, SIL.d);
        c.row(b - 15, 9, 24, TARN);
      } else {
        c.row(b - 17, 8, 26, WINE.d);
        c.row(b - 14, 8, 20, WINE.l);
      }
      for (let x = 4; x <= 31; x += 2) c.set(x, b - 12, x < 18 ? SIL.hi : SIL.dd); // a gadrooned edge
      c.row(b - 1, 11, 14, SIL.hi);
      dots(c, `7,${b - 10} 8,${b - 9} 8,${b - 8} 9,${b - 7} 8,${b - 10}`, SIL.hi);
      dots(c, `22,${b - 8} 23,${b - 9} 24,${b - 8} 23,${b - 7} 20,${b - 6} 26,${b - 10} 21,${b - 9} 18,${b - 7}`, TARN); // tarnish blooming
      for (const [x, d] of [
        [3, 1],
        [32, -1],
      ]) {
        c.rect(x, b - 11, x + d, b - 9, SIL.m); // the lion masks and their rings
        c.set(x, b - 11, SIL.hi);
        c.set(x + d, b - 10, SIL.dd);
        c.col(x - d, b - 8, b - 6, SIL.l);
        c.row(b - 5, x, x + 2 * d, SIL.m);
        c.col(x + 3 * d, b - 8, b - 6, SIL.dd);
      }
    };
    add('punch-bowl-silver-ladle', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 36],
      f(c, used) {
        const b = c.h - 3;
        punchBowl(c, 17.5, b, used);
        if (!used) {
          pipe(
            c,
            [
              [22, b - 15],
              [29, b - 21],
            ],
            SIL.l,
            SIL.d,
          );
          dots(c, `30,${b - 22} 31,${b - 22} 31,${b - 21}`, SIL.m); // the hooked end
          c.set(30, b - 22, SIL.hi);
          return;
        }
        // fruit afloat
        c.rect(8, b - 16, 10, b - 15, hex('#e09a3a'));
        c.set(9, b - 16, hex('#f0c060'));
        c.rect(14, b - 15, 15, b - 15, hex('#d8cc6a'));
        c.rect(26, b - 16, 28, b - 16, hex('#e09a3a'));
        c.set(12, b - 16, hex('#c0403a'));
        // the ladle, lifting a scoop
        c.row(b - 25, 17, 23, SIL.hi);
        c.row(b - 25, 18, 22, WINE.m);
        c.row(b - 25, 18, 19, WINE.l);
        rowsT(
          c,
          [
            [b - 24, 17, 23],
            [b - 23, 17, 23],
            [b - 22, 18, 22],
            [b - 21, 19, 21],
          ],
          SIL,
        );
        dots(c, `20,${b - 20} 20,${b - 18}`, WINE.l);
        pipe(
          c,
          [
            [24, b - 25],
            [30, b - 30],
          ],
          SIL.l,
          SIL.d,
        );
        dots(c, `31,${b - 31} 32,${b - 31} 32,${b - 30}`, SIL.m);
        c.set(31, b - 31, SIL.hi);
      },
    });

    const ROSE = hex('#d8a0a0'),
      ROSE2 = hex('#b47480'),
      TEA = hex('#8a5a2e');
    const teacup = (c, cx, b, tea, side) => {
      const l = Math.floor(cx);
      rowsT(
        c,
        [
          [b - 3, l - 10, l + 11],
          [b - 2, l - 9, l + 10],
          [b - 1, l - 6, l + 7],
          [b, l - 3, l + 4],
        ],
        POR,
      );
      c.row(b - 3, l - 10, l + 3, POR.hi);
      dots(c, `${l - 10},${b - 3} ${l - 9},${b - 3} ${l + 10},${b - 3} ${l + 11},${b - 3}`, GOLD.m);
      c.row(b - 1, l - 6, l + 7, POR.d);
      for (let y = b - 15; y <= b - 5; y++) {
        const t = Math.max(0, (y - (b - 14)) / 9);
        span(c, cx, y, 7.5 * Math.sqrt(1 - 0.7 * t * t), POR);
      }
      span(c, cx, b - 4, 3.5, { ...POR, l: POR.d, m: POR.d });
      c.oval(l - 7, b - 17, l + 8, b - 14, GOLD.m);
      c.oval(l - 7, b - 17, l + 2, b - 15, GOLD.hi);
      c.oval(l - 6, b - 16, l + 7, b - 15, tea ? TEA : POR.d);
      if (tea) c.row(b - 15, l - 3, l + 2, hex('#b07a40'));
      else c.row(b - 16, l - 4, l + 5, POR.dd);
      c.row(b - 12, l - 6, l + 7, GOLD.d); // a gilt line
      c.row(b - 12, l - 6, l - 1, GOLD.l);
      if (side) {
        c.rect(l, b - 11, l + 1, b - 6, POR.hi); // the handle, toward us
        c.col(l + 2, b - 10, b - 6, POR.d);
        c.row(b - 11, l, l + 1, GOLD.m);
        c.row(b - 5, l, l + 1, POR.d);
        return;
      }
      art(c, l - 3, b - 10, ['.pp.g', 'pqpg.', 'pppq.', '.gq..', 'g....'], { p: ROSE, q: ROSE2, g: hex('#7a9a64') }); // a pale rose
      dots(c, `${l - 5},${b - 11} ${l - 5},${b - 10} ${l - 4},${b - 9} ${l - 4},${b - 8} ${l - 4},${b - 7}`, POR.dd); // the hairline crack
      dots(
        c,
        `${l + 9},${b - 12} ${l + 10},${b - 13} ${l + 11},${b - 13} ${l + 12},${b - 12} ${l + 13},${b - 11} ${l + 13},${b - 10} ${l + 12},${b - 9} ${l + 11},${b - 8} ${l + 10},${b - 7} ${l + 9},${b - 7}`,
        POR.l,
      );
      dots(c, `${l + 10},${b - 12} ${l + 11},${b - 12} ${l + 12},${b - 11} ${l + 12},${b - 10} ${l + 11},${b - 9} ${l + 10},${b - 8}`, POR.d);
      dots(c, `${l + 10},${b - 13} ${l + 11},${b - 13}`, GOLD.m);
    };
    add('teacup-gilt-porcelain', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [28, 36],
      su: [24, 36],
      f(c, used) {
        teacup(c, 12.5, c.h - 3, used, false);
      },
      s(c, used) {
        teacup(c, 11.5, c.h - 3, used, true);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3,
          x = view === 'used' ? 12 : 11;
        wisp(c, x, b - 18, 12, hex('#d0d4d2'), SMOKE);
        wisp(c, x + 3, b - 19, 6, SMOKE, SMOKE2);
      },
    });
  }

  /* ---------- porcelain and glass ---------- */
  {
    const NVB = T('#8a9cc8', '#5a70a8', '#3e5288', '#2c3c66', '#1e2a48');
    const plateEdge = (c, y, x0, x1, chip) => {
      for (let x = x0; x <= x1; x++) {
        const t = ((x - x0) / (x1 - x0)) * 2 - 1;
        c.set(x, y, tone(NVB, t));
      }
      dots(c, `${x0},${y} ${x0 + 1},${y}`, GOLD.l);
      dots(c, `${x1 - 1},${y} ${x1},${y}`, GOLD.d);
      rowsT(c, [[y + 1, x0 + 3, x1 - 3]], POR);
      if (chip) {
        c.set(x0 + 7, y, POR.dd);
        c.set(x0 + 8, y, POR.hi);
      }
    };
    const stack = (c, b, n) => {
      c.row(b, 9, 20, POR.d);
      const y = b - 2 * n;
      c.oval(2, y - 4, 27, y + 1, NVB.m); // the face of the top plate
      c.oval(4, y - 3, 25, y, GOLD.m);
      c.oval(5, y - 3, 24, y, POR.l);
      c.oval(8, y - 2, 21, y - 1, POR.hi);
      dots(c, `13,${y - 2} 14,${y - 2} 15,${y - 1} 16,${y - 2}`, NVB.l);
      c.row(y - 4, 10, 16, NVB.l);
      for (let i = 0; i < n; i++) plateEdge(c, b - 2 - 2 * i, 2 + (i % 3 === 1 ? 1 : 0), 27 - (i % 4 === 2 ? 1 : 0), i === 2);
    };
    const plateFace = (t) => {
      t.oval(1, 1, 22, 18, GOLD.m);
      t.oval(2, 2, 21, 17, NVB.m);
      t.oval(2, 2, 16, 12, NVB.l);
      t.oval(3, 3, 20, 16, NVB.m);
      for (let a = 0; a < 16; a++) t.set(11.5 + Math.cos(a * 0.3927) * 8.3, 9.5 + Math.sin(a * 0.3927) * 6.3, a % 2 ? GOLD.l : GOLD.d);
      t.oval(5, 5, 18, 14, GOLD.d);
      t.oval(6, 6, 17, 13, POR.l);
      t.oval(6, 6, 14, 11, POR.hi);
      art(t, 9, 7, ['..b.b.', '.bBb..', 'b.b.gb', '..g.b.', '.g....'], { b: NVB.m, B: GOLD.m, g: NVB.d }); // a painted sprig
      t.set(3, 12, POR.dd); // the chip
      t.set(2, 11, POR.hi);
    };
    add('dinner-plates-gilt-stack', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      u: [30, 39],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return stack(c, b, 6);
        stack(c, b, 5);
        tilted(c, 24, 20, plateFace, -12, 15, 12);
      },
    });

    const SOUP = hex('#c8964e');
    const tureen = (c, cx, b, R, open, side) => {
      const l = Math.floor(cx),
        sx = side ? 1 : 2;
      rowsT(
        c,
        [
          [b - 1, l - R - sx, l + R + sx],
          [b, l - R + 2, l + R - 2],
        ],
        POR,
      ); // its stand
      c.row(b - 1, l - R - sx, l, POR.hi);
      for (let x = l - R - sx + 1; x < l + R + sx; x += 2) c.set(x, b - 1, NVB.m);
      c.row(b, l - R + 2, l + R - 2, POR.d);
      span(c, cx, b - 3, R * 0.45, POR);
      span(c, cx, b - 2, R * 0.55, POR);
      c.row(b - 2, l - Math.floor(R * 0.55) + 1, l + Math.floor(R * 0.55) - 1, NVB.m);
      for (let y = b - 12; y <= b - 4; y++) {
        const t = (y - (b - 12)) / 8;
        span(c, cx, y, R * Math.sqrt(1 - 0.66 * t * t), POR);
      }
      for (let x = l - R; x <= l + R; x++) {
        if (c.get(x, b - 12)) c.set(x, b - 12, x > l + R * 0.4 ? NVB.d : NVB.m);
        if ((x - l) % 2 === 0 && c.get(x, b - 11)) c.set(x, b - 11, NVB.l);
      }
      if (!side) {
        art(c, l - 8, b - 10, ['.b...b.', 'bBb.b..', '.b.bbb.', '..b.b.b', '.b...b.'], { b: NVB.m, B: NVB.d }); // painted sprigs
        art(c, l + 2, b - 10, ['..b.b..', '.b.bBb.', 'b.bb.b.', '.b..b..', '..b....'], { b: NVB.m, B: NVB.d });
        dots(c, `${l - 1},${b - 6} ${l},${b - 5} ${l + 1},${b - 6}`, NVB.l);
        for (const d of [-1, 1]) {
          dots(c, `${l + d * (R + 1)},${b - 11} ${l + d * (R + 2)},${b - 10} ${l + d * (R + 2)},${b - 9} ${l + d * (R + 1)},${b - 8}`, d < 0 ? POR.l : POR.d); // the handles
          c.set(l + d * (R + 2), b - 10, NVB.m);
        }
      } else {
        c.oval(l - 2, b - 11, l + 2, b - 7, POR.hi); // the handle, facing out
        c.oval(l - 1, b - 10, l + 1, b - 8, POR.dd);
        dots(c, `${l - 2},${b - 9} ${l + 2},${b - 9} ${l},${b - 11}`, NVB.m);
        dots(c, `${l - 4},${b - 6} ${l + 4},${b - 6} ${l - 5},${b - 9} ${l + 5},${b - 9} ${l},${b - 5}`, NVB.m);
      }
      dots(c, `${l - R + 3},${b - 8} ${l - R + 4},${b - 7} ${l - R + 4},${b - 6}`, POR.d); // the crazing
      if (open) {
        c.oval(l - R, b - 15, l + R, b - 12, POR.l);
        c.oval(l - R, b - 15, l + 2, b - 13, POR.hi);
        c.oval(l - R + 1, b - 14, l + R - 1, b - 13, SOUP);
        c.row(b - 13, l - R + 3, l, lite(SOUP));
        dots(c, `${l - 3},${b - 14} ${l + 4},${b - 13}`, hex('#7c9668'));
        pipe(
          c,
          side
            ? [
                [l + 2, b - 14],
                [l + 6, b - 21],
              ]
            : [
                [l + 3, b - 14],
                [l + 10, b - 22],
              ],
          SIL.l,
          SIL.d,
        ); // the ladle
        return;
      }
      span(c, cx, b - 13, R + 0.5, POR);
      c.row(b - 13, l - R, l + 2, POR.hi);
      for (let y = b - 19; y <= b - 14; y++) span(c, cx, y, (R - 0.5) * Math.sqrt(1 - ((b - 13 - y) / 7) ** 2), POR);
      for (let x = l - R; x <= l + R; x++) if ((x - l) % 2 === 0 && c.get(x, b - 14)) c.set(x, b - 14, NVB.m);
      dots(c, `${l - 4},${b - 17} ${l - 3},${b - 16} ${l - 5},${b - 16} ${l - 4},${b - 16} ${l + 3},${b - 17} ${l + 4},${b - 16} ${l + 2},${b - 16}`, NVB.m);
      c.row(b - 19, l - 2, l + 3, NVB.l);
      lathe(
        c,
        cx,
        [
          [b - 22, 0.8],
          [b - 21, 1.8],
          [b - 20, 1.3],
        ],
        NVB,
      ); // the pine cone
      c.set(l, b - 21, NVB.hi);
    };
    add('porcelain-tureen-blue', {
      res: 3,
      w: 33,
      h: 27,
      need: 'side used sideUsed',
      sw: 21,
      u: [33, 30],
      su: [21, 33],
      f(c, used) {
        tureen(c, 16, c.h - 3, 12, used, false);
      },
      s(c, used) {
        tureen(c, 10, c.h - 3, 7, used, true);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') {
          wisp(c, 10, b - 16, 9);
          wisp(c, 16, b - 17, 6);
        } else {
          wisp(c, 7, b - 16, 12);
          wisp(c, 11, b - 20, 8);
        }
      },
    });

    const teapot = (c, cx, b, side) => {
      const l = Math.floor(cx);
      if (!side) {
        pipe(
          c,
          [
            [l - 7, b - 4],
            [l - 10, b - 7],
            [l - 11, b - 10],
            [l - 12, b - 12],
          ],
          OX.l,
          OX.d,
        );
        c.set(l - 12, b - 12, GOLD.m);
        pipe(
          c,
          [
            [l + 7, b - 11],
            [l + 10, b - 12],
            [l + 12, b - 9],
            [l + 12, b - 6],
            [l + 10, b - 3],
            [l + 7, b - 2],
          ],
          OX.m,
          OX.dd,
        );
        dots(c, `${l + 10},${b - 12} ${l + 11},${b - 11}`, OX.hi);
      }
      for (let y = b - 13; y <= b - 1; y++) {
        const t = (y - (b - 7)) / 6;
        span(c, cx, y, 8.5 * Math.sqrt(1 - 0.5 * t * t), OX);
      }
      span(c, cx, b, 5, OX);
      c.row(b - 1, l - 5, l + 6, GOLD.d);
      c.row(b - 1, l - 5, l - 1, GOLD.m);
      dots(c, `${l - 5},${b - 10} ${l - 6},${b - 9} ${l - 6},${b - 8}`, OX.hi);
      span(c, cx, b - 14, 4.6, GOLD); // the gilt collar
      span(c, cx, b - 15, 4, OX);
      span(c, cx, b - 16, 3, OX);
      span(c, cx, b - 17, 1.6, OX);
      span(c, cx, b - 18, 1, GOLD);
      span(c, cx, b - 19, 0.6, GOLD);
      c.set(l - 1, b - 16, OX.hi);
      if (side) {
        c.rect(l, b - 9, l + 1, b - 4, OX.l); // the spout, toward us
        c.col(l, b - 11, b - 4, OX.hi);
        c.col(l + 2, b - 9, b - 4, OX.dd);
        c.row(b - 11, l, l + 1, GOLD.m);
        c.set(l + 1, b - 10, OX.dd);
        dots(c, `${l - 5},${b - 9} ${l - 4},${b - 10} ${l - 5},${b - 6} ${l - 4},${b - 5} ${l - 3},${b - 4} ${l - 6},${b - 7}`, GOLD.m); // the dragon's tail coming round
        dots(c, `${l + 5},${b - 9} ${l + 6},${b - 8} ${l + 5},${b - 5} ${l + 6},${b - 6}`, GOLD.d);
        return;
      }
      art(c, l - 5, b - 11, ['..gg.....gg.', '.gKgg...g..g', '.wg.gg.gg..g', '.....ggg..gd', '..g.gg...gd.', '.gg.g..gdd..', '.g..gggd..d.', '..gd....d...'], {
        g: GOLD.m,
        K: OX.dd,
        w: GOLD.hi,
        d: GOLD.d,
      });
      dots(c, `${l - 4},${b - 12} ${l - 2},${b - 12}`, GOLD.l); // its horns
    };
    add('teapot-gilt-dragon', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [33, 30],
      su: [21, 30],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return teapot(c, 14.5, b);
        tilted(c, 30, 24, (t) => teapot(t, 14.5, 21), -30, 18, 12);
        c.col(5, 17, b, TEA2);
        c.col(6, 16, 19, TEA2);
        dots(c, `5,19 5,23`, hex('#c08a48'));
        c.clear(5, b - 2);
        c.clear(5, b - 1);
      },
      s(c) {
        teapot(c, 10.5, c.h - 3, true);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') wisp(c, 3, 14, 9);
        else wisp(c, 10, b - 13, 12);
      },
    });

    const ROS = T('#c06a68', '#a04048', '#7a2a34', '#561c26', '#3a121a');
    const roseBowl = (c, cx, b) => {
      for (let y = b - 12; y <= b; y++) {
        const t = (y - (b - 6)) / 6.5;
        span(c, cx, y, 11 * Math.sqrt(1 - 0.6 * t * t), { ...CRY, l: CRY.m, m: CRY.m });
      }
      for (let y = b - 10; y <= b - 2; y++)
        for (let x = 2; x <= 30; x++) if (c.get(x, y) && ((x + y) % 6 === 0 || (x - y + 42) % 6 === 0)) c.set(x, y, x < cx + 4 ? CRY.hi : CRY.l);
      for (let x = Math.ceil(cx - 8); x <= cx + 8; x += 3) c.row(b - 8, x, x + 1, hex('#c8c4b0')); // the water stain
      c.row(b - 12, Math.ceil(cx - 7), Math.floor(cx + 5), CRY.hi);
      c.row(b, Math.ceil(cx - 6), Math.floor(cx + 6), CRY.dd);
      lathe(
        c,
        cx,
        [
          [b - 16, 4],
          [b - 15, 6.5],
          [b - 14, 8],
          [b - 13, 8.6],
        ],
        SIL,
      ); // the grille
      c.row(b - 16, Math.ceil(cx - 4), Math.floor(cx), SIL.hi);
      for (let y = b - 15; y <= b - 14; y++) for (let x = Math.ceil(cx - 6); x <= cx + 6; x++) if ((x + y * 2) % 3 === 0 && c.get(x, y)) c.set(x, y, SIL.dd);
    };
    const rose = (c, x, y) => art(c, x, y, ['.rRr.', 'rRdRr', 'RdrdR', 'rRdRd', '.dDd.'], { r: ROS.hi, R: ROS.l, d: ROS.m, D: ROS.d });
    add('rose-bowl-cut-glass', {
      res: 3,
      w: 27,
      h: 21,
      need: 'side used sideUsed',
      u: [33, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return roseBowl(c, 13, b);
        roseBowl(c, 14, b);
        dots(c, `7,${b - 17} 12,${b - 18} 18,${b - 17} 21,${b - 16} 9,${b - 21} 15,${b - 16} 6,${b - 16} 20,${b - 19} 13,${b - 22}`, LEAF.m);
        dots(c, `8,${b - 17} 19,${b - 17} 14,${b - 17} 21,${b - 17}`, LEAF.d);
        rose(c, 8, b - 22);
        rose(c, 14, b - 22);
        rose(c, 5, b - 19);
        rose(c, 17, b - 19);
        rose(c, 11, b - 19);
        c.rect(27, b - 1, 29, b, ROS.l); // a petal, fallen
        c.set(27, b - 1, ROS.hi);
        c.set(29, b, ROS.d);
        c.clear(29, b - 1);
      },
    });

    const CHOC = hex('#4a2a1c'),
      CHOC2 = hex('#7a4c30');
    const chocPot = (c, cx, b, side, used) => {
      c.col(cx, 4, b - 22, WAL.l); // the stirring stick
      c.rect(cx - 1, 2, cx + 1, 3, WAL.m);
      c.set(cx - 1, 2, WAL.hi);
      c.set(cx + 1, 3, WAL.d);
      span(c, cx, b - 21, 3, POR);
      span(c, cx, b - 20, 4.4, POR);
      span(c, cx, b - 19, 5, POR);
      c.row(b - 19, cx - 5, cx + 5, GOLD.d);
      c.row(b - 19, cx - 5, cx - 1, GOLD.l);
      for (let y = b - 18; y <= b; y++) span(c, cx, y, 4.6 + (2 * (y - (b - 18))) / 18, POR);
      c.row(b, cx - 6, cx + 6, POR.dd);
      c.row(b - 1, cx - 6, cx + 6, GOLD.d);
      c.row(b - 1, cx - 6, cx - 2, GOLD.l);
      c.col(cx - 3, b - 16, b - 4, POR.hi);
      const fl = { g: GOLD.m, G: GOLD.l, d: GOLD.d };
      art(c, cx - 2, b - 16, ['.g.', 'gGg', '.g.', '.d.'], fl); // gilt flowers
      art(c, cx + 2, b - 12, ['.g.', 'gdg', '.g.'], fl);
      art(c, cx - 4, b - 7, ['.g.', 'gGg', '.g.', 'd..'], fl);
      art(c, cx + 1, b - 6, ['.g.', 'gdg', '.g.'], fl);
      if (!side) {
        rowsT(
          c,
          [
            [b - 17, cx - 8, cx - 5],
            [b - 16, cx - 7, cx - 5],
            [b - 15, cx - 6, cx - 5],
          ],
          { ...POR, m: POR.l },
        ); // the lip
        c.set(cx - 8, b - 17, GOLD.m);
        c.oval(cx - 1, b - 12, cx + 2, b - 9, WAL.m); // the handle, toward us
        dots(c, `${cx},${b - 12} ${cx - 1},${b - 11}`, WAL.hi);
        dots(c, `${cx + 1},${b - 10} ${cx + 2},${b - 10} ${cx + 1},${b - 9}`, WAL.dd);
        return;
      }
      c.row(b - 17, cx - 2, cx + 2, POR.hi); // the lip, toward us
      c.row(b - 16, cx - 1, cx + 1, used ? CHOC : POR.dd);
      c.row(b - 15, cx - 2, cx + 2, POR.hi);
      c.row(b - 14, cx - 1, cx + 1, POR.l);
      c.set(cx, b - 13, POR.l);
      if (used) {
        c.col(cx, b - 15, b - 3, CHOC);
        dots(c, `${cx},${b - 12} ${cx},${b - 7}`, CHOC2);
        dots(c, `${cx},${b - 2} ${cx},${b}`, CHOC);
      }
      c.rect(cx + 6, b - 13, cx + 7, b - 10, POR.m); // the socket and the turned handle
      c.row(b - 13, cx + 6, cx + 7, POR.hi);
      c.rect(cx + 8, b - 13, cx + 12, b - 11, WAL.m);
      c.row(b - 13, cx + 8, cx + 12, WAL.l);
      c.row(b - 11, cx + 8, cx + 12, WAL.dd);
      c.col(cx + 10, b - 13, b - 11, WAL.d);
      c.set(cx + 12, b - 12, WAL.hi);
    };
    add('chocolate-pot-porcelain', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      sw: 24,
      u: [24, 30],
      su: [24, 30],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return chocPot(c, 10, b, false);
        tilted(c, 21, 30, (t) => chocPot(t, 10, 27, false), -12, 12, 14);
        c.rect(2, 13, 3, b, CHOC);
        c.col(2, 13, b, CHOC2);
        dots(c, `3,12 4,12`, CHOC);
        c.clearRect(2, b - 3, 3, b - 2);
        c.clear(3, b - 4);
        c.clear(3, b);
      },
      s(c, used) {
        chocPot(c, 9, c.h - 3, true, used);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') dots(c, '5,2 4,3 11,1 12,2 4,5', SMOKE); // the stick twirling
        else dots(c, '6,1 5,2 12,1 13,2 5,4 13,4', SMOKE);
      },
    });
  }

  /* ---------- clockwork, games and treasure ---------- */
  {
    const EN = T('#7a8cc8', '#4a5ca0', '#2e3c7c', '#1e2858', '#14193c'),
      SKY = hex('#a8c0c8'),
      HILL = hex('#7a9a64');
    const BIRD = { t: hex('#5a9a8a'), T: hex('#2e6a62'), r: hex('#b3342c'), y: hex('#e9c45a'), K: hex('#16141d'), w: hex('#8abcae'), W: hex('#3e7a70'), p: GOLD.d, m: IV.d };
    const birdWall = (c, b, side) => {
      c.rect(2, b - 11, 25, b - 1, GOLD.m);
      c.row(b - 11, 2, 25, GOLD.hi);
      c.row(b - 10, 2, 25, GOLD.d);
      c.row(b - 1, 2, 25, GOLD.dd);
      c.col(2, b - 10, b - 1, GOLD.l);
      for (const [x0, x1] of side ? [[7, 20]] : [[4, 12], [15, 23]]) {
        c.rect(x0, b - 8, x1, b - 3, EN.m); // enamel panels
        c.frame(x0, b - 8, x1, b - 3, GOLD.d);
        for (let x = x0 + 1; x < x1; x++) for (let y = b - 7; y <= b - 4; y++) if ((x + y) % 3 === 0) c.set(x, y, EN.l);
        c.row(b - 7, x0 + 1, x0 + 3, EN.hi);
      }
      c.rect(3, b, 5, b, GOLD.dd);
      c.rect(22, b, 24, b, GOLD.dd);
      if (side) {
        c.rect(22, b - 7, 25, b - 6, GOLD.l); // the winding lever
        c.set(25, b - 6, GOLD.d);
        c.set(22, b - 7, GOLD.hi);
      } else {
        c.rect(13, b - 7, 14, b - 5, GOLD.l); // the slide that starts it
        c.set(14, b - 5, GOLD.dd);
      }
    };
    const birdTop = (c, b, x0, x1, open) => {
      c.rect(2, b - 19, 25, b - 12, GOLD.m);
      c.row(b - 19, 2, 25, GOLD.hi);
      c.col(2, b - 19, b - 12, GOLD.l);
      dots(c, `4,${b - 17} 4,${b - 14} 23,${b - 17} 23,${b - 14} ${x0 - 2},${b - 16} ${x1 + 2},${b - 15}`, GOLD.d); // chasing
      dots(c, `5,${b - 18} 22,${b - 13}`, GOLD.l);
      c.oval(x0, b - 18, x1, b - 13, GOLD.d);
      if (open) {
        c.oval(x0 + 1, b - 17, x1 - 1, b - 14, BLK.dd);
        for (let x = x0 + 2; x < x1 - 1; x += 2) dots(c, `${x},${b - 16} ${x + 1},${b - 15}`, GOLD.d); // the grille
        return;
      }
      c.oval(x0 + 1, b - 17, x1 - 1, b - 14, SKY); // the painted lid
      c.row(b - 15, x0 + 2, x1 - 2, HILL);
      c.row(b - 14, x0 + 3, x1 - 3, hex('#4e6e4a'));
      const m = (x0 + x1) >> 1;
      dots(c, `${m - 2},${b - 16} ${m - 1},${b - 16}`, HILL);
      dots(c, `${m + 2},${b - 17} ${m + 2},${b - 16} ${m + 3},${b - 17}`, hex('#34503a'));
      c.set(m, b - 16, hex('#b85a58'));
    };
    add('singing-bird-box', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      u: [32, 36],
      su: [28, 32],
      f(c, used) {
        const b = c.h - 3;
        if (used) {
          c.oval(15, b - 28, 26, b - 16, GOLD.m); // the lid sprung up
          c.oval(15, b - 28, 23, b - 19, GOLD.l);
          c.oval(16, b - 27, 25, b - 17, GOLD.d);
          c.oval(17, b - 26, 24, b - 18, GOLD.m);
          dots(c, `19,${b - 25} 20,${b - 25} 18,${b - 24}`, GOLD.hi);
        }
        birdTop(c, b, 7, 20, used);
        birdWall(c, b, false);
        if (used) {
          art(c, 8, b - 24, ['...tt..w.', 'y.tTtt.wW', '.ytKTtwW.', 'y.rTtTWw.', '..rrTmWw.', '...rTTw..', '....TT...', '....p....', '....p....'], BIRD);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        if (used) {
          c.rect(18, b - 24, 19, b - 17, GOLD.m); // the lid on edge
          c.col(18, b - 24, b - 17, GOLD.hi);
          c.set(19, b - 24, GOLD.l);
        }
        birdTop(c, b, 10, 17, used);
        birdWall(c, b, true);
        if (used) art(c, 9, b - 23, ['..tt....', 'ytKtt...', '.rTTtw..', '.rrTWWw.', '..rTmWWw', '...TT..w', '...p....', '...p....'], BIRD);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') dots(c, `5,${b - 25} 4,${b - 22} 6,${b - 28} 3,${b - 27}`, GLINT); // its song
        else dots(c, `6,${b - 24} 5,${b - 21} 7,${b - 27} 4,${b - 26}`, GLINT);
      },
    });

    const FUR = T('#a8845c', '#86643f', '#66492e', '#483220', '#302016'),
      COAT = T('#c0605a', '#9a4444', '#783236', '#56242a', '#3a181e'),
      MUZ = hex('#c8a680'),
      EYE = hex('#d9a040');
    const plinth = (c, x0, x1, b) => {
      c.rect(x0, b - 4, x1, b, PL.m);
      c.row(b - 4, x0, x1, GOLD.m);
      c.row(b - 4, x0, x0 + 6, GOLD.l);
      c.row(b - 3, x0, x1, PL.l);
      c.row(b, x0, x1, PL.dd);
      for (let x = x0 + 1; x < x1; x += 2) c.set(x, b - 1, GOLD.d); // the fringe
      c.rect(x1 + 1, b - 3, x1 + 2, b - 2, BR.m); // the key
      c.set(x1 + 2, b - 3, BR.hi);
    };
    const note = (c, x, y) => {
      dots(c, `${x},${y + 3} ${x + 1},${y + 3} ${x},${y + 4} ${x + 1},${y + 4} ${x + 1},${y} ${x + 1},${y + 1} ${x + 1},${y + 2} ${x + 2},${y} ${x + 2},${y + 1}`, IV.l);
    };
    add('automaton-monkey-violinist', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      sw: 24,
      u: [30, 42],
      su: [27, 42],
      f(c, used) {
        const b = c.h - 3,
          hx = used ? -1 : 0,
          hy = used ? 1 : 0;
        plinth(c, 4, 22, b);
        dots(c, `19,${b - 8} 20,${b - 7} 21,${b - 7} 22,${b - 8} 22,${b - 9} 21,${b - 10}`, FUR.d); // the tail
        c.rect(10, b - 10, 12, b - 6, FUR.m); // legs
        c.col(10, b - 10, b - 6, FUR.l);
        c.rect(14, b - 10, 16, b - 6, FUR.d);
        c.row(b - 5, 9, 12, FUR.d);
        c.row(b - 5, 14, 17, FUR.dd);
        c.rect(8, b - 20, 18, b - 11, COAT.m); // the velvet coat
        c.col(8, b - 20, b - 11, COAT.l);
        c.col(18, b - 20, b - 11, COAT.d);
        c.row(b - 11, 8, 18, COAT.d);
        c.rect(8, b - 10, 9, b - 9, COAT.m);
        c.rect(17, b - 10, 18, b - 9, COAT.d);
        c.line(11, b - 20, 13, b - 17, COAT.dd);
        c.line(15, b - 20, 13, b - 17, COAT.dd);
        c.row(b - 20, 12, 14, IV.l);
        dots(c, `13,${b - 15} 13,${b - 13}`, GOLD.l);
        dots(c, `10,${b - 14} 11,${b - 13} 16,${b - 16} 9,${b - 18}`, COAT.hi); // the pile worn away
        c.oval(9 + hx, b - 28 + hy, 17 + hx, b - 21 + hy, FUR.m); // the head
        c.oval(9 + hx, b - 28 + hy, 14 + hx, b - 24 + hy, FUR.l);
        dots(c, `${16 + hx},${b - 23 + hy} ${17 + hx},${b - 24 + hy} ${16 + hx},${b - 22 + hy}`, FUR.d);
        c.col(8 + hx, b - 26 + hy, b - 24 + hy, MUZ);
        c.col(18 + hx, b - 26 + hy, b - 24 + hy, dark(MUZ));
        c.oval(11 + hx, b - 25 + hy, 15 + hx, b - 21 + hy, MUZ);
        dots(c, `${11 + hx},${b - 26 + hy} ${15 + hx},${b - 26 + hy}`, FUR.dd);
        dots(c, `${11 + hx},${b - 25 + hy} ${15 + hx},${b - 25 + hy}`, EYE);
        c.set(13 + hx, b - 24 + hy, FUR.dd);
        c.row(b - 22 + hy, 12 + hx, 14 + hx, FUR.d);
        dots(c, `${12 + hx},${b - 28 + hy} ${15 + hx},${b - 27 + hy}`, MUZ); // going bald
        c.row(b - 17, 3, 8, COAT.l); // the arm under the fiddle
        c.row(b - 16, 4, 8, COAT.m);
        c.oval(4, b - 22, 10, b - 18, AMB.m); // the fiddle
        c.row(b - 22, 6, 8, AMB.l);
        c.row(b - 18, 6, 8, AMB.d);
        dots(c, `6,${b - 20} 9,${b - 20}`, AMB.dd);
        c.rect(2, b - 21, 4, b - 20, WAL.d);
        c.set(2, b - 21, WAL.l);
        c.rect(2, b - 19, 3, b - 18, FUR.m);
        c.rect(19, b - 19, 21, b - 15, COAT.d); // the bowing arm
        c.col(19, b - 19, b - 15, COAT.m);
        if (!used) {
          c.line(21, b - 13, 6, b - 23, IV.l);
          c.rect(20, b - 15, 21, b - 14, FUR.m);
        } else {
          c.line(23, b - 17, 3, b - 22, IV.l);
          c.rect(20, b - 17, 21, b - 16, FUR.m);
        }
      },
      s(c, used) {
        const b = c.h - 3,
          hy = used ? 1 : 0;
        plinth(c, 3, 19, b);
        dots(c, `16,${b - 8} 17,${b - 7} 18,${b - 7} 19,${b - 8} 19,${b - 9} 18,${b - 10}`, FUR.d);
        c.rect(11, b - 10, 14, b - 6, FUR.m);
        c.col(11, b - 10, b - 6, FUR.l);
        c.row(b - 5, 9, 14, FUR.d);
        c.rect(10, b - 20, 16, b - 11, COAT.m);
        c.col(10, b - 20, b - 11, COAT.l);
        c.col(16, b - 20, b - 9, COAT.d);
        c.col(15, b - 11, b - 9, COAT.m);
        c.row(b - 11, 10, 14, COAT.d);
        dots(c, `12,${b - 14} 13,${b - 17}`, COAT.hi);
        c.oval(9, b - 28 + hy, 16, b - 21 + hy, FUR.m);
        c.oval(9, b - 28 + hy, 13, b - 24 + hy, FUR.l);
        c.rect(7, b - 25 + hy, 10, b - 22 + hy, MUZ);
        c.set(7, b - 25 + hy, FUR.dd);
        c.set(10, b - 26 + hy, FUR.dd);
        c.set(10, b - 25 + hy, EYE);
        c.row(b - 22 + hy, 7, 9, FUR.d);
        c.rect(14, b - 26 + hy, 14, b - 24 + hy, MUZ);
        dots(c, `12,${b - 28 + hy} 15,${b - 22 + hy}`, MUZ);
        c.oval(4, b - 22, 9, b - 18, AMB.m); // the fiddle, its neck toward us
        c.row(b - 22, 5, 7, AMB.l);
        c.row(b - 18, 5, 8, AMB.d);
        c.rect(2, b - 21, 4, b - 20, WAL.d);
        c.set(2, b - 21, WAL.l);
        c.rect(8, b - 17, 12, b - 15, COAT.m); // the arm
        c.row(b - 17, 8, 12, COAT.l);
        c.rect(6, b - 17, 7, b - 16, FUR.m);
        if (!used) c.line(7, b - 13, 5, b - 27, IV.l);
        else c.line(9, b - 13, 3, b - 26, IV.l);
      },
      after(c, view, used) {
        if (!used) return;
        note(c, view === 'used' ? 20 : 17, 2);
        note(c, view === 'used' ? 5 : 20, 5);
      },
    });

    const PEARL = hex('#e4e0d0'),
      EBON = hex('#2a2630');
    const die = (c, x, y) => {
      c.rect(x, y, x + 3, y + 3, IV.l);
      c.row(y, x, x + 3, IV.hi);
      c.col(x + 3, y, y + 3, IV.d);
      c.row(y + 3, x, x + 3, IV.d);
      dots(c, `${x + 1},${y + 1} ${x + 2},${y + 2}`, EBON);
    };
    add('backgammon-board-inlaid', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [48, 30],
      su: [36, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          panel(c, 2, 2, 33, b, WAL, 3);
          c.row(2, 2, 33, WAL.hi);
          c.rect(2, 2, 3, b, WAL.dd); // the hinged back
          dots(c, `2,6 3,6 2,${b - 4} 3,${b - 4}`, BR.m);
          c.frame(5, 4, 31, b - 2, IV.d); // stringing
          c.frame(5, 4, 20, b - 2, IV.m);
          for (let i = 0; i < 6; i++) {
            const x = 7 + i * 4,
              col = i % 2 ? EBON : PEARL;
            c.row(6, x, x + 2, col); // inlaid points
            c.set(x + 1, 7, col);
            c.row(b - 4, x, x + 2, i % 2 ? PEARL : EBON);
            c.set(x + 1, b - 5, i % 2 ? PEARL : EBON);
          }
          art(c, 15, 9, ['...p...', '..pgp..', '.pgPgp.', 'pgPPPgp', '.pgPgp.', '..pgp..', '...p...'], { p: PEARL, g: GOLD.m, P: hex('#b8c8c4') });
          dots(c, `9,12 27,12 9,13 27,13`, PEARL);
          c.rect(32, 7, 33, 8, BR.m); // the clasps
          c.rect(32, b - 6, 33, b - 5, BR.m);
          dots(c, `32,7 32,${b - 6}`, BR.hi);
          return;
        }
        panel(c, 2, 7, 45, b, WAL, 3);
        c.row(7, 2, 45, WAL.hi);
        c.rect(4, 9, 43, b - 2, hex('#3e5244')); // the baize-green field
        c.rect(22, 7, 25, b, WAL.m); // the bar
        c.col(22, 7, b, WAL.l);
        c.col(25, 7, b, WAL.dd);
        dots(c, `23,12 24,12 23,${b - 5} 24,${b - 5}`, BR.m);
        for (let h = 0; h < 2; h++)
          for (let i = 0; i < 6; i++) {
            const x = (h ? 26 : 4) + i * 3,
              a = (i + h) % 2 ? PEARL : hex('#7a2a34'),
              z = (i + h) % 2 ? hex('#7a2a34') : PEARL;
            c.rect(x, 9, x + 2, 11, a);
            c.rect(x, 12, x + 1, 13, a);
            c.col(x + 1, 14, 15, a);
            c.rect(x, b - 4, x + 2, b - 2, z);
            c.rect(x + 1, b - 6, x + 2, b - 5, z);
            c.col(x + 1, b - 8, b - 7, z);
          }
        const counter = (x, y, col) => {
          c.rect(x, y, x + 2, y + 1, col);
          c.set(x, y, lite(lite(col)));
          c.set(x + 2, y + 1, dark(col));
        };
        for (const [x, y, k] of [
          [4, 9, 0],
          [4, 11, 0],
          [16, 9, 1],
          [16, 11, 1],
          [16, 13, 1],
          [26, b - 3, 0],
          [26, b - 5, 0],
          [26, b - 7, 0],
          [41, 9, 1],
          [41, 11, 1],
          [10, b - 3, 1],
          [10, b - 5, 1],
          [35, b - 3, 0],
          [35, b - 5, 0],
        ])
          counter(x, y, k ? hex('#3a3742') : IV.l);
        die(c, 28, 2);
        tilted(c, 6, 6, (t) => die(t, 1, 1), 45, 36, 5);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(4, 2, 7, b, WAL.m);
          c.col(4, 2, b, WAL.l);
          c.col(5, 2, b, WAL.dd); // where the two halves meet
          c.col(7, 2, b, WAL.d);
          c.row(2, 4, 7, WAL.hi);
          c.row(b, 4, 7, WAL.dd);
          dots(c, `5,7 5,8 5,${b - 6} 5,${b - 5}`, BR.m);
          dots(c, `6,5 6,12 6,16`, WAL.l);
          return;
        }
        c.rect(2, b - 2, 33, b, WAL.m);
        c.row(b - 2, 2, 33, WAL.hi);
        c.row(b, 2, 33, WAL.dd);
        c.rect(17, b - 3, 18, b, BR.m); // the hinge
        c.set(17, b - 3, BR.hi);
        dots(c, `6,${b - 1} 12,${b - 1} 24,${b - 1} 29,${b - 1}`, WAL.d);
        for (const [x, n, k] of [
          [4, 2, 0],
          [10, 1, 1],
          [22, 3, 1],
          [28, 2, 0],
        ])
          for (let i = 0; i < n; i++) {
            c.rect(x, b - 4 - i * 2, x + 2, b - 3 - i * 2, k ? hex('#3a3742') : IV.l);
            c.set(x + 2, b - 3 - i * 2, k ? EBON : IV.d);
          }
        tilted(c, 6, 6, (t) => die(t, 1, 1), 30, 13, 5);
        die(c, 19, 3);
      },
    });

    const eggCurve = [
      [0, 1.5],
      [2, 3.6],
      [6, 5],
      [9, 4.6],
      [12, 2.8],
    ];
    const trellis = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (!c.get(x, y)) continue;
          const a = (x + y) % 4 === 0,
            d = (x - y + 40) % 4 === 0;
          if (a && d) c.set(x, y, GLINT);
          else if (a || d) c.set(x, y, x > (x0 + x1) / 2 + 1 ? GOLD.d : GOLD.m);
        }
    };
    const goldStand = (c, cx, b) => {
      lathe(
        c,
        cx,
        [
          [b - 6, 3],
          [b - 5, 1],
          [b - 4, 2],
          [b - 3, 1],
          [b - 2, 2.5],
          [b - 1, 4],
          [b, 5],
        ],
        GOLD,
      );
      c.row(b - 1, cx - 3, cx - 1, GOLD.hi);
      c.set(cx - 1, b - 4, GOLD.hi);
    };
    add('jewelled-egg-on-stand', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [21, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            7,
            eggCurve.map(([y, r]) => [y + 2, r]),
            EN,
          );
          trellis(c, 2, 4, 12, 13);
          c.row(8, 2, 12, GOLD.m); // the girdle
          c.row(8, 2, 6, GOLD.l);
          c.set(7, 2, GOLD.l);
          c.set(4, 5, EN.hi);
          goldStand(c, 7, b);
          return;
        }
        const t = b - 19;
        lathe(
          c,
          8,
          eggCurve.filter(([y]) => y >= 6).map(([y, r]) => [y + t, r]),
          EN,
        ); // the lower half
        trellis(c, 3, t + 7, 13, t + 12);
        c.row(t + 6, 3, 13, GOLD.m);
        c.row(t + 6, 3, 7, GOLD.hi);
        goldStand(c, 8, b);
        // the upper half, hinged back
        for (let x = 13; x <= 18; x++) {
          const r = [5, 4.6, 4.2, 3.6, 2.6, 1.5][x - 13];
          for (let y = Math.ceil(t - 0.5 - r); y <= t - 0.5 + r; y++) c.set(x, y, x === 13 ? GOLD.l : y < t - 1 ? EN.m : EN.d);
        }
        c.col(14, t - 4, t + 3, GOLD.d);
        dots(c, `16,${t - 2} 17,${t} 15,${t + 2} 16,${t + 1}`, GOLD.m);
        dots(c, `15,${t - 3} 16,${t - 3}`, EN.l);
        // the surprise: a tiny coach
        art(c, 4, t - 2, ['.ggggg.', 'gGkgkGg', 'gGGGGGg', '.dgggd.', 'dkd.dkd', '.d...d.'], { g: GOLD.m, G: GOLD.hi, k: hex('#3a2a1c'), d: GOLD.d });
        c.col(7, t + 4, t + 5, GOLD.d);
      },
      after(c, view, used) {
        if (used) star(c, 5, c.h - 3 - 23, true);
        else star(c, 5, 6, false);
      },
    });

    const BUL = T('#e6d07a', '#c8aa54', '#a68a3c', '#7e662c', '#5a4820');
    /* a bar end-on: 8 wide, 6 tall */
    const barEnd = (c, x, y) => {
      c.row(y, x + 1, x + 6, BUL.hi);
      c.rect(x + 1, y + 1, x + 6, y + 4, BUL.m);
      c.col(x, y + 2, y + 5, BUL.l);
      c.col(x + 7, y + 2, y + 5, BUL.dd);
      c.col(x + 6, y + 1, y + 4, BUL.d);
      c.row(y + 5, x, x + 7, BUL.d);
      c.row(y + 1, x + 1, x + 5, BUL.l);
      c.frame(x + 2, y + 2, x + 4, y + 4, BUL.d); // the assay mark
      c.set(x + 3, y + 3, BUL.l);
    };
    /* a bar from the side: x0..x1, 6 tall */
    const barLong = (c, x0, x1, y, seed) => {
      c.row(y, x0 + 1, x1 - 1, BUL.hi);
      c.rect(x0, y + 1, x1, y + 4, BUL.m);
      c.row(y + 1, x0 + 1, x1 - 1, BUL.l);
      c.col(x0, y + 2, y + 5, BUL.l);
      c.col(x1, y + 1, y + 5, BUL.dd);
      c.row(y + 5, x0, x1, BUL.d);
      c.clear(x0, y + 1);
      const m = x0 + 5 + (seed % 3) * 4;
      c.frame(m, y + 2, m + 2, y + 4, BUL.d);
      dots(c, `${m + 5},${y + 3} ${m + 7},${y + 3} ${m + 9},${y + 3} ${m + 13},${y + 2} ${m + 13},${y + 4}`, BUL.d);
      dots(c, `${x1 - 5},${y + 2} ${x1 - 8},${y + 4}`, BUL.l); // knocks
    };
    add('gold-bullion-stack', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 42,
      u: [30, 27],
      su: [42, 27],
      f(c, used) {
        const b = c.h - 3;
        for (const x of [2, 11, 20]) barEnd(c, x, b - 5);
        barEnd(c, 6, b - 12);
        if (!used) barEnd(c, 16, b - 12);
        else tilted(c, 10, 8, (t) => barEnd(t, 1, 1), -18, 20, b - 17);
      },
      s(c, used) {
        const b = c.h - 3;
        barLong(c, 2, 39, b - 5, 1);
        if (!used) barLong(c, 5, 36, b - 12, 2);
        else {
          barLong(c, 6, 37, b - 12, 0);
          c.clearRect(2, 2, 39, b - 12);
          c.rect(6, b - 11, 37, b - 7, BUL.d); // the bar behind, in shadow
          c.row(b - 11, 7, 36, BUL.m);
          c.row(b - 7, 6, 37, BUL.dd);
          tilted(c, 36, 8, (t) => barLong(t, 1, 34, 1, 2), -8, 20, b - 18);
        }
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') star(c, 18, b - 18, true);
        else star(c, 12, b - 18, true);
      },
    });

    const IRON = T('#8a8a96', '#62626e', '#4a4a55', '#34343e', '#22222a'),
      COIN = T('#f0d87a', '#d4b24e', '#b08e36', '#846828', '#5e4a1e');
    const coin = (c, x, y) => {
      c.row(y, x, x + 2, COIN.l);
      c.set(x, y, COIN.hi);
      c.row(y + 1, x, x + 2, COIN.d);
    };
    const chestBody = (c, x0, x1, b, straps) => {
      panel(c, x0, b - 11, x1, b, OAK, 4);
      c.col(x0, b - 11, b, OAK.l);
      c.row(b, x0, x1, OAK.dd);
      c.row(b - 6, x0, x1, OAK.d); // between the planks
      for (const x of straps) {
        c.rect(x, b - 11, x + 2, b, IRON.m);
        c.col(x, b - 11, b, IRON.l);
        c.col(x + 2, b - 11, b, IRON.dd);
        dots(c, `${x + 1},${b - 9} ${x + 1},${b - 4} ${x + 1},${b - 1}`, IRON.hi);
      }
      c.row(b - 11, x0, x1, IRON.m); // the iron rim
      c.row(b - 11, x0, x0 + 6, IRON.l);
    };
    const chestLid = (c, x0, x1, b, straps) => {
      // a barrel lid, rows b - 19 .. b - 12
      const rows = [3, 1, 0, 0, 0, 0, 0, 0];
      rows.forEach((d, i) => rowsT(c, [[b - 19 + i, x0 + d, x1 - d]], OAK));
      c.row(b - 19, x0 + 3, x1 - 6, OAK.hi);
      c.row(b - 16, x0, x1, OAK.d);
      c.row(b - 12, x0, x1, OAK.dd);
      for (const x of straps) {
        c.rect(x, b - 19, x + 2, b - 12, IRON.m);
        c.col(x, b - 19, b - 12, IRON.l);
        c.col(x + 2, b - 19, b - 12, IRON.dd);
        dots(c, `${x + 1},${b - 17} ${x + 1},${b - 14}`, IRON.hi);
      }
    };
    add('coin-chest-overflowing', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 36],
      su: [30, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          chestBody(c, 2, 27, b, [6, 21]);
          chestLid(c, 2, 27, b, [6, 21]);
          c.rect(13, b - 13, 16, b - 10, IRON.m); // the hasp
          c.row(b - 13, 13, 16, IRON.l);
          c.rect(12, b - 9, 17, b - 5, IRON.d); // the padlock
          c.frame(12, b - 9, 17, b - 5, IRON.dd);
          c.row(b - 9, 12, 17, IRON.l);
          dots(c, `14,${b - 7} 15,${b - 7} 14,${b - 6}`, hex('#16141d'));
          c.set(13, b - 8, IRON.hi);
          return;
        }
        const o = 3; // the chest sits 3 in from the left
        rowsT(
          c,
          [
            [b - 24, o + 5, o + 22],
            [b - 23, o + 3, o + 24],
            [b - 22, o + 2, o + 25],
          ],
          OAK,
        ); // the lid thrown back
        c.rect(o + 2, b - 21, o + 25, b - 13, OAK.d);
        c.rect(o + 4, b - 21, o + 23, b - 13, OAK.dd);
        c.row(b - 21, o + 4, o + 23, hex('#1e1810'));
        for (const x of [o + 6, o + 21]) {
          c.rect(x, b - 24, x + 2, b - 13, IRON.d);
          c.col(x, b - 24, b - 13, IRON.m);
          dots(c, `${x + 1},${b - 22} ${x + 1},${b - 17}`, IRON.l);
        }
        // the heap
        c.oval(o + 3, b - 18, o + 24, b - 8, COIN.m);
        c.oval(o + 4, b - 18, o + 18, b - 11, COIN.l);
        for (const [x, y] of [
          [6, 14],
          [11, 16],
          [16, 17],
          [20, 14],
          [9, 13],
          [14, 14],
          [18, 12],
          [5, 12],
          [22, 12],
        ])
          coin(c, o + x - 1, b - y);
        dots(c, `${o + 8},${b - 16} ${o + 13},${b - 13} ${o + 19},${b - 16} ${o + 12},${b - 17}`, COIN.d);
        chestBody(c, o + 2, o + 27 - 2, b, [o + 6, o + 21]);
        // spilling over the rim
        for (const [x, y] of [
          [10, 11],
          [12, 9],
          [15, 11],
          [13, 7],
          [11, 5],
          [1, 1],
          [-1, 1],
          [26, 1],
          [28, 1],
          [27, 3],
          [0, 3],
          [12, 3],
        ])
          coin(c, o + x, b - y);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          chestBody(c, 2, 21, b, []);
          for (let y = b - 19; y <= b - 12; y++) {
            const t = (b - 12 - y) / 8;
            span(c, 11.5, y, 10 * Math.sqrt(1 - t * t * 0.9), OAK); // the round end of the lid
          }
          for (let y = b - 19; y <= b - 12; y++) {
            const t = (b - 12 - y) / 8,
              r = Math.floor(10 * Math.sqrt(1 - t * t * 0.9));
            c.set(Math.ceil(11.5 - r), y, IRON.l);
            c.set(Math.floor(11.5 + r), y, IRON.dd);
          }
          c.row(b - 19, 8, 15, IRON.m);
          c.row(b - 12, 2, 21, OAK.dd);
          dots(c, `9,${b - 8} 14,${b - 8}`, IRON.hi); // the iron handle
          c.col(9, b - 7, b - 5, IRON.m);
          c.col(14, b - 7, b - 5, IRON.dd);
          c.row(b - 4, 9, 14, IRON.d);
          return;
        }
        const o = 6;
        c.rect(o + 15, b - 24, o + 21, b - 12, OAK.d); // the lid leaning back
        c.col(o + 15, b - 23, b - 12, OAK.dd);
        c.rect(o + 18, b - 24, o + 21, b - 14, OAK.m);
        c.col(o + 21, b - 22, b - 14, IRON.dd);
        c.row(b - 24, o + 16, o + 20, IRON.l);
        c.clear(o + 21, b - 24);
        c.oval(o + 3, b - 17, o + 16, b - 9, COIN.m);
        c.oval(o + 3, b - 17, o + 12, b - 12, COIN.l);
        for (const [x, y] of [
          [5, 14],
          [9, 16],
          [12, 14],
          [7, 12],
        ])
          coin(c, o + x, b - y);
        chestBody(c, o + 2, o + 21, b, []);
        dots(c, `${o + 9},${b - 8} ${o + 14},${b - 8}`, IRON.hi);
        c.col(o + 9, b - 7, b - 5, IRON.m);
        c.col(o + 14, b - 7, b - 5, IRON.dd);
        c.row(b - 4, o + 9, o + 14, IRON.d);
        for (const [x, y] of [
          [2, 11],
          [0, 9],
          [1, 7],
          [-1, 5],
          [0, 3],
          [-3, 1],
          [-1, 1],
          [-4, 3],
          [3, 10],
        ])
          coin(c, o + x, b - y);
      },
    });
  }

  /* ---------- treasures of the boudoir ---------- */
  {
    const MAL = T('#7ac89a', '#3e9a6e', '#2a7a56', '#1c5a40', '#123c2c');
    const malachite = (c, x0, y0, x1, y1, seed) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const v = y + 2.2 * Math.sin(x * 0.55 + seed) + 1.5 * Math.sin(x * 0.21 + seed * 2),
            k = ((Math.floor(v / 1.5) % 4) + 4) % 4;
          c.set(x, y, [MAL.l, MAL.m, MAL.d, MAL.m][k]);
        }
    };
    const eye = (c, x, y) => {
      c.oval(x, y, x + 5, y + 3, MAL.d);
      c.oval(x + 1, y + 1, x + 4, y + 2, MAL.l);
      c.row(y + 1, x + 2, x + 3, MAL.dd);
    };
    const ball = (c, x, b) => {
      c.rect(x, b - 1, x + 2, b, GOLD.m);
      c.set(x, b - 1, GOLD.hi);
      c.set(x + 2, b, GOLD.dd);
    };
    const casketBody = (c, x0, x1, b, seed) => {
      malachite(c, x0, b - 12, x1, b - 3, seed);
      c.col(x1, b - 12, b - 3, MAL.dd);
      c.row(b - 2, x0, x1, GOLD.d); // the gilt-bronze foot moulding
      c.row(b - 2, x0, x0 + 5, GOLD.l);
      c.row(b - 12, x0, x1, GOLD.m);
      c.row(b - 12, x0, x0 + 6, GOLD.hi);
      ball(c, x0 + 1, b);
      ball(c, x1 - 3, b);
      for (const x of [x0, x1]) c.col(x, b - 11, b - 3, x === x0 ? GOLD.l : GOLD.d); // corner mounts
    };
    const casketLid = (c, x0, x1, b, seed) => {
      malachite(c, x0, b - 18, x1, b - 13, seed + 3);
      c.clearRect(x0, b - 19, x0 + 1, b - 18);
      c.clearRect(x1 - 1, b - 19, x1, b - 18);
      malachite(c, x0 + 2, b - 19, x1 - 2, b - 19, seed + 3);
      c.row(b - 19, x0 + 2, x1 - 2, MAL.hi);
      c.col(x1, b - 17, b - 13, MAL.dd);
      c.row(b - 13, x0, x1, GOLD.d);
      c.row(b - 13, x0, x0 + 6, GOLD.l);
      dots(c, `${x0},${b - 17} ${x0},${b - 16} ${x1},${b - 17}`, GOLD.m);
    };
    add('malachite-casket', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [24, 27],
      su: [21, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          casketBody(c, 2, 21, b, 1);
          casketLid(c, 2, 21, b, 1);
          eye(c, 5, b - 17);
          eye(c, 13, b - 9);
          c.rect(11, b - 11, 12, b - 8, GOLD.m); // the escutcheon
          c.set(11, b - 11, GOLD.hi);
          c.set(12, b - 9, BLK.dd);
          return;
        }
        malachite(c, 2, 2, 21, b - 14, 4); // the lid raised
        c.frame(2, 2, 21, b - 14, GOLD.d);
        c.row(2, 2, 21, GOLD.l);
        c.rect(4, 4, 19, b - 15, BLK.d);
        c.row(4, 4, 19, BLK.dd);
        c.col(4, 4, b - 15, BLK.dd);
        dots(c, `7,6 15,7 16,5`, BLK.m);
        c.rect(3, b - 14, 20, b - 13, BLK.m); // the velvet bed
        c.row(b - 14, 5, 18, BLK.l);
        c.oval(10, b - 17, 13, b - 14, hex('#d8d2c2')); // one large pearl
        dots(c, `10,${b - 16} 11,${b - 17}`, GLINT);
        dots(c, `13,${b - 15} 12,${b - 14}`, hex('#8c867a'));
        casketBody(c, 2, 21, b, 1);
        eye(c, 13, b - 9);
        c.rect(11, b - 11, 12, b - 8, GOLD.m);
        c.set(11, b - 11, GOLD.hi);
        c.set(12, b - 9, BLK.dd);
      },
      s(c, used) {
        const b = c.h - 3;
        casketBody(c, 2, 15, b, 6);
        c.oval(7, b - 10, 10, b - 7, GOLD.m); // a gilt mount: a mask and its ring
        dots(c, `7,${b - 9} 8,${b - 10}`, GOLD.hi);
        dots(c, `8,${b - 8} 9,${b - 9}`, GOLD.dd);
        dots(c, `7,${b - 6} 7,${b - 5} 8,${b - 4} 9,${b - 4} 10,${b - 5} 10,${b - 6}`, GOLD.d);
        if (!used) {
          casketLid(c, 2, 15, b, 6);
          eye(c, 6, b - 17);
          return;
        }
        malachite(c, 15, 2, 18, b - 13, 2); // the lid, standing at the back
        c.col(15, 3, b - 13, BLK.d);
        c.col(18, 2, b - 13, MAL.dd);
        c.row(2, 15, 18, GOLD.l);
        c.rect(3, b - 14, 14, b - 13, BLK.m);
        c.row(b - 14, 4, 13, BLK.l);
        c.oval(7, b - 17, 10, b - 14, hex('#d8d2c2'));
        dots(c, `7,${b - 16} 8,${b - 17}`, GLINT);
        dots(c, `10,${b - 15} 9,${b - 14}`, hex('#8c867a'));
      },
    });

    const ORC = { W: hex('#f2eee2'), w: hex('#dcd8cc'), s: hex('#b4b0a8'), p: hex('#a8507a'), y: hex('#d9b84a'), u: hex('#a898b0') };
    const bloom = (c, x, y, bruised) => {
      art(c, x, y, ['..W..', 'WWwWw', 'WwpWs', '.wyw.', '.w.s.'], ORC);
      if (bruised) c.set(x + 4, y + 1, ORC.u);
    };
    const cachepot = (c, cx, b) => {
      const l = Math.floor(cx);
      for (let y = b - 8; y <= b; y++) span(c, cx, y, 5.6 - (y - (b - 8)) * 0.12, SIL);
      span(c, cx, b - 8, 6.4, SIL);
      c.row(b - 8, l - 5, l + 2, SIL.hi);
      c.row(b - 7, l - 5, l + 6, SIL.d);
      c.row(b, l - 4, l + 5, SIL.dd);
      c.col(l - 3, b - 6, b - 2, SIL.hi);
      c.row(b - 3, l - 5, l + 5, SIL.d); // a reeded band
      c.row(b - 3, l - 4, l - 1, SIL.l);
      c.row(b - 9, l - 4, l + 5, hex('#4a3a2a')); // bark and moss
      dots(c, `${l - 2},${b - 9} ${l + 3},${b - 9}`, C.moss);
    };
    add('orchid-in-silver-cachepot', {
      res: 3,
      w: 24,
      h: 33,
      need: 'side used sideUsed',
      u: [27, 36],
      su: [24, 36],
      f(c, used) {
        const b = c.h - 3;
        // strap leaves
        rowsT(
          c,
          [
            [b - 12, 4, 8],
            [b - 11, 3, 11],
            [b - 10, 5, 12],
          ],
          LEAF,
        );
        rowsT(
          c,
          [
            [b - 13, 17, 20],
            [b - 12, 15, 21],
            [b - 11, 14, 20],
            [b - 10, 14, 17],
          ],
          { ...LEAF, l: LEAF.m, m: LEAF.d },
        );
        c.row(b - 11, 5, 9, LEAF.hi);
        pipe(
          c,
          [
            [13, b - 9],
            [14, b - 16],
            [13, b - 22],
            [10, b - 25],
            [6, b - 25],
            [3, b - 22],
            [2, b - 18],
          ],
          LEAF.l,
          LEAF.d,
        );
        c.col(15, b - 20, b - 10, WAL.l); // a cane to hold it up
        cachepot(c, 13.5, b);
        bloom(c, 10, b - 28, true);
        bloom(c, 5, b - 27);
        bloom(c, 2, b - 23, true);
        if (used) bloom(c, 2, b - 17);
        else {
          c.rect(2, b - 17, 3, b - 16, hex('#b8c49a')); // a bud
          c.set(3, b - 15, LEAF.l);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        rowsT(
          c,
          [
            [b - 12, 4, 8],
            [b - 11, 3, 10],
            [b - 10, 5, 10],
          ],
          LEAF,
        );
        rowsT(
          c,
          [
            [b - 12, 15, 20],
            [b - 11, 14, 21],
            [b - 10, 14, 18],
          ],
          { ...LEAF, l: LEAF.m, m: LEAF.d },
        );
        c.row(b - 11, 5, 8, LEAF.hi);
        pipe(
          c,
          [
            [11, b - 9],
            [12, b - 18],
            [11, b - 25],
          ],
          LEAF.l,
          LEAF.d,
        );
        c.col(13, b - 20, b - 10, WAL.l);
        cachepot(c, 11.5, b);
        bloom(c, 9, b - 28, true);
        bloom(c, 7, b - 24);
        bloom(c, 11, b - 22);
        bloom(c, 8, b - 19, true);
        if (used) bloom(c, 12, b - 17);
        else c.rect(13, b - 16, 14, b - 15, hex('#b8c49a'));
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3,
          drop = hex('#9ebcc2');
        if (view === 'used') {
          dots(c, `11,${b - 27} 7,${b - 25} 3,${b - 21} 4,${b - 15} 14,${b - 24}`, GLINT);
          dots(c, `9,${b - 21} 5,${b - 19} 16,${b - 26} 18,${b - 22} 8,${b - 31} 20,${b - 28}`, drop);
        } else {
          dots(c, `10,${b - 27} 9,${b - 22} 13,${b - 20} 13,${b - 15}`, GLINT);
          dots(c, `6,${b - 28} 16,${b - 26} 5,${b - 21} 17,${b - 19} 12,${b - 31}`, drop);
        }
      },
    });

    const ERM = T('#f2ecd8', '#e2d9c0', '#cfc4a6', '#a89e84', '#857c68'),
      GLOVE = T('#a8a294', '#8a8478', '#6c675e', '#504c46', '#383530'),
      CORD = hex('#8a6e2c');
    const tip = (c, x, y) => {
      c.set(x, y, ERM.hi);
      c.set(x, y + 1, BLK.d);
      c.set(x, y + 2, BLK.dd);
    };
    add('fur-muff-ermine', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 30,
      sh: 21,
      u: [24, 30],
      su: [39, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          dots(c, `9,${b - 16} 9,${b - 17} 10,${b - 18} 11,${b - 19} 12,${b - 19} 13,${b - 18} 14,${b - 17} 14,${b - 16}`, CORD); // the silk cord
        } else {
          dots(c, `8,${b - 16} 7,${b - 17} 6,${b - 18} 5,${b - 19} 4,${b - 19} 3,${b - 18} 3,${b - 17} 4,${b - 16} 5,${b - 15}`, CORD); // swinging
        }
        c.oval(2, b - 16, 21, b, ERM.m);
        c.oval(2, b - 16, 17, b - 4, ERM.l);
        c.oval(4, b - 15, 12, b - 8, ERM.hi);
        dots(c, `2,${b - 6} 3,${b - 3} 5,${b - 1} 20,${b - 12} 21,${b - 5} 18,${b - 1} 10,${b} 14,${b}`, ERM.d); // the fur's edge
        dots(c, `19,${b - 6} 17,${b - 3} 12,${b - 1} 20,${b - 9}`, ERM.d);
        c.oval(7, b - 12, 16, b - 4, hex('#5a2a34')); // the silk lining
        c.oval(8, b - 11, 15, b - 5, hex('#1c161c'));
        c.row(b - 5, 10, 13, hex('#3a1a22'));
        tip(c, 4, b - 9);
        tip(c, 6, b - 3);
        tip(c, 18, b - 10);
        tip(c, 17, b - 4);
        tip(c, 11, b - 15);
        tip(c, 12, b - 3);
        tip(c, 5, b - 13);
        if (used) {
          // a gloved hand, in from the front
          c.oval(9, b - 10, 14, b - 5, GLOVE.d);
          rowsT(
            c,
            [
              [b - 8, 12, 16],
              [b - 9, 13, 18],
              [b - 10, 14, 20],
              [b - 11, 15, 21],
              [b - 12, 16, 21],
              [b - 13, 17, 21],
              [b - 14, 18, 21],
              [b - 15, 19, 21],
              [b - 16, 20, 21],
            ],
            GLOVE,
          );
          dots(c, `17,${b - 11} 18,${b - 12} 19,${b - 13}`, GLOVE.dd); // the stitched back
          dots(c, `20,${b - 15} 21,${b - 16} 21,${b - 15}`, OX.m); // a cuff
        }
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) dots(c, `11,${b - 13} 12,${b - 14} 13,${b - 15} 14,${b - 15} 15,${b - 15} 16,${b - 14} 17,${b - 13}`, CORD);
        else dots(c, `10,${b - 13} 9,${b - 14} 8,${b - 15} 7,${b - 16} 6,${b - 16} 5,${b - 15} 5,${b - 14} 6,${b - 13}`, CORD);
        for (let y = b - 12; y <= b; y++) {
          const t = (y - (b - 6)) / 6.5,
            d = Math.round(3 * (1 - Math.sqrt(1 - t * t)));
          for (let x = 2 + d; x <= 27 - d; x++) c.set(x, y, y < b - 8 ? ERM.l : y < b - 2 ? ERM.m : ERM.d);
        }
        c.row(b - 12, 5, 20, ERM.hi);
        c.row(b - 11, 4, 14, ERM.hi);
        c.oval(2, b - 11, 5, b - 1, hex('#5a2a34')); // the opening at the end
        c.oval(2, b - 10, 4, b - 2, hex('#1c161c'));
        for (let i = 0; i < 5; i++) {
          tip(c, 8 + i * 4, b - 10);
          tip(c, 10 + i * 4, b - 5);
        }
        if (used) {
          rowsT(
            c,
            [
              [b - 9, 26, 34],
              [b - 8, 26, 35],
              [b - 7, 26, 35],
              [b - 6, 26, 35],
              [b - 5, 26, 34],
            ],
            { ...GLOVE, l: GLOVE.m },
          ); // the wrist going in
          c.row(b - 9, 27, 33, GLOVE.l);
          c.row(b - 5, 27, 34, GLOVE.dd);
          c.rect(32, b - 10, 35, b - 4, OX.m); // the sleeve
          c.row(b - 10, 32, 35, OX.l);
          c.col(32, b - 9, b - 4, OX.d);
          c.col(31, b - 9, b - 5, IV.l); // a white cuff
          for (let y = b - 11; y <= b - 3; y++) c.set(27, y, ERM.d);
        }
      },
    });

    const PINK = hex('#c08a88'),
      CRM = hex('#d8ccb0'),
      SAGE = hex('#7a9478'),
      GREYB = hex('#5e6a84'),
      TOPLID = hex('#8a5a5e');
    const drum = (c, x0, x1, y0, y1, lid, pat, open) => {
      const sh = (col, x) => {
        const t = (x - x0) / (x1 - x0);
        return t > 0.82 ? mix(col, 0.66) : t > 0.62 ? mix(col, 0.84) : t < 0.1 ? mix(col, 1.1) : col;
      };
      for (let y = y0 + 3; y <= y1; y++) for (let x = x0 + 1; x <= x1 - 1; x++) c.set(x, y, sh(pat(x - x0, y - y0), x));
      for (let x = x0 + 1; x <= x1 - 1; x++) c.set(x, y1, sh(mix(pat(x - x0, y1 - y0), 0.7), x));
      if (open) {
        for (let x = x0 + 1; x <= x1 - 1; x++) {
          c.set(x, y0 + 2, sh(mix(lid, 0.5), x)); // the dark inside
          c.set(x, y0 + 3, sh(lite(pat(x - x0, 3)), x));
        }
        return;
      }
      for (let x = x0; x <= x1; x++) {
        c.set(x, y0, sh(lite(lid), x));
        c.set(x, y0 + 1, sh(lid, x));
        c.set(x, y0 + 2, sh(dark(lid), x));
      }
    };
    const swag = (c, x, y, n) => {
      for (let i = 0; i <= n; i++) c.set(x + i, y + Math.round(2 * Math.sin((i / n) * Math.PI)), CORD);
      c.set(x, y, GOLD.l);
      c.set(x + n, y, GOLD.l);
    };
    const stripes = (a, b2, n) => (x) => (Math.floor(x / n) % 2 ? a : b2);
    const floral = (x, y) => ((x % 5 === 2 && y % 4 === 1) || (x % 5 === 4 && y % 4 === 3) ? PINK : x % 5 === 3 && y % 4 === 1 ? CRM : SAGE);
    const hatboxes = (c, b, open) => {
      drum(c, 2, 24, b - 11, b, GREYB, stripes(GREYB, CRM, 3));
      swag(c, 9, b - 6, 8);
      drum(c, 4, 22, b - 21, b - 12, hex('#5a7460'), floral);
      swag(c, 10, b - 17, 6);
      drum(c, 7, 19, b - 28, b - 22, TOPLID, stripes(PINK, CRM, 2), open);
      dots(c, `5,${b - 4} 20,${b - 15} 8,${b - 19}`, hex('#a89c84')); // scuffs
    };
    add('hatbox-stack-striped', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      u: [36, 45],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          hatboxes(c, b, false);
          dots(c, `11,${b - 29} 12,${b - 29} 13,${b - 29} 14,${b - 29} 15,${b - 29}`, CORD); // the cord handle
          return;
        }
        // a feathered hat peeking out
        const PLUME = T('#d8e0d4', '#a8c0b4', '#7a9c94', '#567a74', '#3a5854');
        for (let i = 0; i < 14; i++) {
          const x = 14 + Math.round(5 * Math.sin(i / 5)),
            y = b - 29 - i;
          c.row(y, x - 2 + (i > 10 ? 1 : 0), x + 2 - (i > 11 ? 1 : 0), i % 2 ? PLUME.l : PLUME.m);
          c.set(x, y, PLUME.hi);
          c.set(x + 2 - (i > 11 ? 1 : 0), y, PLUME.d);
        }
        dots(c, `20,${b - 41} 21,${b - 40} 21,${b - 39} 20,${b - 38}`, PLUME.m); // its curled tip
        c.oval(8, b - 30, 18, b - 25, PL.m); // the crown of the hat
        c.oval(8, b - 30, 15, b - 27, PL.l);
        c.row(b - 27, 8, 18, BLK.d); // a ribbon
        hatboxes(c, b, true);
        // the lid, leaning against the stack
        c.oval(22, b - 11, 33, b, TOPLID);
        c.oval(22, b - 11, 30, b - 3, lite(TOPLID));
        c.oval(24, b - 9, 31, b - 2, CRM);
        for (let x = 25; x <= 31; x += 2) for (let y = b - 9; y <= b - 2; y++) if (c.get(x, y) === CRM) c.set(x, y, PINK);
        dots(c, `32,${b - 3} 31,${b - 1} 30,${b}`, dark(TOPLID));
      },
    });

    const NAVY = T('#a85058', '#84343c', '#64242e', '#461a22', '#301218'), // the case: wine leather
      SAT = T('#f2ead2', '#e0d6ba', '#c8bea3', '#a39a82', '#857c68'),
      INKB = hex('#1c2238');
    /* the pen lying along, capped: from x, 3 thick, n long */
    const pen = (c, x, y, n, capped) => {
      c.rect(x, y, x + n - 1, y + 2, BLK.d);
      c.row(y, x + 1, x + n - 2, BLK.hi);
      c.row(y + 2, x, x + n - 1, BLK.dd);
      c.clear(x, y);
      c.clear(x + n - 1, y);
      c.clear(x + n - 1, y + 2);
      c.col(x + n - 2, y, y + 2, GOLD.d);
      if (capped) {
        c.col(x + 6, y, y + 2, GOLD.m); // the cap band
        c.set(x + 6, y, GOLD.hi);
        c.row(y, x + 1, x + 5, GOLD.l); // the clip
        c.set(x, y + 1, GOLD.m);
      } else {
        c.col(x + 3, y, y + 2, GOLD.m); // the section and the nib
        c.set(x + 3, y, GOLD.hi);
        c.rect(x, y, x + 2, y + 2, GOLD.l);
        c.row(y + 1, x - 2, x + 2, GOLD.hi);
        c.row(y + 1, x, x + 2, GOLD.dd); // the slit
        c.set(x - 1, y + 1, GOLD.l);
        c.clear(x, y);
        c.clear(x, y + 2);
        c.set(x - 2, y + 1, INKB);
      }
    };
    add('fountain-pen-gold-case', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [36, 27],
      su: [24, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 21, 7, NAVY.m); // the lid, standing
          c.row(2, 2, 21, NAVY.l);
          c.rect(3, 3, 20, 7, SAT.m);
          c.row(3, 3, 20, SAT.hi);
          c.row(5, 4, 19, SAT.d); // a fold in the satin
          dots(c, '6,4 7,4 14,6 15,6', SAT.hi);
          c.row(8, 2, 21, NAVY.dd);
          c.rect(2, 9, 21, b - 2, SAT.m); // the bed
          c.col(2, 9, b - 2, NAVY.l);
          c.col(21, 9, b - 2, NAVY.d);
          c.row(9, 3, 20, SAT.d);
          c.row(b - 3, 4, 19, SAT.dd); // the groove
          pen(c, 4, b - 6, 16, true);
          c.rect(2, b - 1, 21, b, NAVY.m); // the front edge
          c.row(b - 1, 2, 21, NAVY.l);
          c.row(b, 2, 21, NAVY.dd);
          c.rect(11, b - 1, 12, b, GOLD.m);
          c.set(11, b - 1, GOLD.hi);
          return;
        }
        c.oval(2, b - 3, 9, b, INKB); // a blot
        dots(c, `10,${b} 11,${b - 1} 1,${b - 1} 6,${b - 4}`, INKB);
        c.set(4, b - 2, NAVY.hi);
        tilted(c, 28, 5, (t) => pen(t, 4, 1, 22, false), -32, 19, b - 11);
        // the cap, lying by
        c.rect(22, b - 2, 31, b, BLK.d);
        c.row(b - 2, 23, 30, BLK.hi);
        c.row(b, 22, 31, BLK.dd);
        c.col(22, b - 2, b, GOLD.m);
        c.row(b - 2, 24, 29, GOLD.l);
        c.clear(31, b - 2);
        c.clear(31, b);
      },
      s(c, used) {
        const b = c.h - 3;
        c.rect(2, b - 3, 15, b, NAVY.m); // the case, edge-on
        c.row(b - 3, 2, 15, NAVY.l);
        c.row(b, 2, 15, NAVY.dd);
        c.row(b - 4, 3, 12, SAT.m);
        c.row(b - 4, 3, 6, SAT.hi);
        c.rect(13, b - 12, 15, b - 4, NAVY.m); // the lid on edge
        c.col(13, b - 11, b - 4, SAT.l);
        c.col(14, b - 12, b - 4, NAVY.l);
        c.col(15, b - 12, b - 4, NAVY.d);
        dots(c, `14,${b - 3} 15,${b - 3}`, GOLD.m);
        if (!used) {
          c.oval(6, b - 7, 9, b - 4, BLK.d); // the pen, end-on
          dots(c, `7,${b - 7} 6,${b - 6}`, BLK.hi);
          dots(c, `7,${b - 6} 8,${b - 5}`, GOLD.m);
          return;
        }
        tilted(c, 20, 5, (t) => pen(t, 4, 1, 15, false), -60, 9, b - 13);
        c.set(3, b - 5, INKB);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        if (view === 'used') star(c, 8, b - 5, true);
        else star(c, 4, b - 8, false);
      },
    });
  }

  return done();
};
