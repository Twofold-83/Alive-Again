/* Ordinary: appliances, part 1 — cookers and kettles, toasters and coffee pots, mixers and choppers, irons,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas.
 * Steam, smoke and heat are drawn after the outline, so they stay thin and pale. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material, from five colours: highlight, light, mid, dark, deep shadow. */
  const pal = (s) => {
    const [hi, l, m, d, dd] = s.split(' ').map(hex);
    return { hi, l, m, d, dd };
  };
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
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pl) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pl[ch] && c.set(x + i, y + j, pl[ch])));
  };
  /** Draw a thing of w x h on a canvas of its own and stand it on the bottom edge of c, its left edge at x.
   *  Returns the row of c its top lands on (the pictures in use are taller: steam needs room). */
  const stand = (c, w, h, x, fn) => {
    const t = canvas(w, h);
    fn(t);
    c.stamp(t, x, c.h - h);
    return c.h - h;
  };
  const STM = hex('#cfd6d2'),
    STM2 = hex('#96a2a4'),
    SMK = hex('#8d8a84'),
    SMK2 = hex('#5e5c5c');
  /** A wisp of steam (or smoke) rising n pixels from x, y, swaying as it goes, two pixels thick. */
  const wisp = (c, x, y, n, ph = 0, a = STM, b = STM2) => {
    for (let i = 0; i < n; i++) {
      if ((i + ph) % 7 === 6) continue;
      const xx = x + Math.round(Math.sin((i + ph) / 1.4) * 1.3);
      c.set(xx, y - i, a);
      c.set(xx + 1, y - i, i < n - 3 ? a : b);
      if (i % 3 === 1) c.set(xx + 2, y - i, b);
    }
  };
  /** A little cloud of steam. */
  const puff = (c, x, y, r, a = STM, b = STM2) => {
    c.oval(x - r, y - r + 1, x + r, y + r - 1, b);
    c.oval(x - r, y - r + 1, x + r - 1, y + r - 2, a);
  };
  /** A ring, or the part of it above yMax: handles, hoops. th: how thick. */
  const arc = (c, cx, cy, rx, ry, th, col, yMax = 1e9, yMin = -1e9) => {
    for (let y = Math.max(yMin, Math.floor(cy - ry)); y <= Math.min(yMax, Math.ceil(cy + ry)); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ((x - cx) / (rx - th)) ** 2 + ((y - cy) / (ry - th)) ** 2 > 1) c.set(x, y, col);
  };
  /** The upper half of a ball, from y0 down to y1, r wide at the bottom. */
  const dome = (c, cx, y0, y1, r, p, pw = 2) => {
    for (let y = y0; y <= y1; y++) span(c, cx, y, r * (1 - ((y1 - y) / (y1 - y0 + 1)) ** pw) ** (1 / pw), p);
  };
  /** Heat shimmering over something hot: short broken wavy threads. */
  const shimmer = (c, x0, x1, y, n, col = hex('#c9a890')) => {
    for (let x = x0, k = 0; x <= x1; x += 4, k++)
      for (let i = 0; i < n - (k % 2) * 2; i++) if ((i + k) % 4 !== 3) c.set(x + (((i + k) >> 1) % 2), y - i, col);
  };
  /** A cloth-covered flex along points: two tones, turn about. */
  const flex = (c, s, a = hex('#8a7654'), b = hex('#55483a')) => {
    s.trim()
      .split(/\s+/)
      .forEach((p, i) => {
        const [x, y] = p.split(',').map(Number);
        c.set(x, y, i % 2 ? b : a);
      });
  };
  /** A round knob of w x w (w 4 or 5) with a pale pointer; on: the pointer turned. */
  const knob = (c, x, y, p, on, w = 4) => {
    c.rect(x, y + 1, x + w - 1, y + w - 2, p.m);
    c.row(y, x + 1, x + w - 2, p.l);
    c.row(y + w - 1, x + 1, x + w - 2, p.d);
    c.col(x + w - 1, y + 1, y + w - 2, p.d);
    c.set(x + 1, y + 1, p.hi);
    if (on) c.set(x + w - 2, y + 2, WH.hi);
    else c.set(x + (w >> 1), y + 1, WH.hi);
  };

  const CR = pal('#eee6cc #ddd3b2 #c9bd98 #a29676 #776c54'), // cream enamel
    WH = pal('#f0ebdc #dfd9c6 #cbc4ae #a59e8a #7c7666'), // white plastic, a little yellowed
    JW = pal('#f0e8c8 #e2d8b0 #cfc398 #aa9e76 #82775a'), // white plastic gone yellow
    CH = pal('#eceee8 #bcc0c4 #8f939c #62656f #3e404a'), // chrome
    ST = pal('#dcdedc #b4b7ba #90939a #6a6d76 #484a54'), // steel
    BK = pal('#6a6570 #454049 #2a2730 #1c1a22 #131117'), // bakelite, black plastic
    IR = pal('#77747c #57555e #3e3d46 #2c2b33 #1d1c23'), // cast iron
    GY = pal('#c2c4c0 #a3a6a4 #878a8a #666a6c #484b50'), // grey enamel
    OR = pal('#f0a050 #d97a30 #c06020 #91441a #642e14'), // orange enamel
    HOT = pal('#f6d070 #f0a040 #e0702a #b04420 #7a2a1a'), // a glowing element
    CZ = pal('#f4e08a #e6c85a #d2ac3c #a8842c #7a5e20'), // melted cheese
    GREASE = hex('#9a7a48'),
    CHIP = hex('#4a4640'),
    LAMP = hex('#e8442e'),
    LAMP0 = hex('#5a2420'),
    AMBER = hex('#d98b2b'),
    GLASS = hex('#5d7f8c'),
    GLASSL = hex('#9ebcc2');

  /** A steel saucepan standing with its bottom row on yb, its left edge at x; the handle to the right. */
  const pan = (c, x, yb, beans) => {
    c.rect(x, yb - 5, x + 7, yb, ST.m);
    c.col(x, yb - 5, yb, ST.l);
    c.col(x + 1, yb - 5, yb, ST.hi);
    c.rect(x + 6, yb - 5, x + 7, yb, ST.d);
    c.row(yb - 5, x, x + 7, ST.hi);
    c.row(yb, x + 1, x + 6, ST.dd);
    c.rect(x + 8, yb - 4, x + 13, yb - 3, BK.m);
    c.row(yb - 4, x + 8, x + 13, BK.l);
    if (beans) {
      c.row(yb - 6, x + 1, x + 6, hex('#b4522a'));
      dots(c, `${x + 2},${yb - 6} ${x + 5},${yb - 6}`, hex('#dc8040'));
    }
  };

  /* ---------- cookers ---------- */
  {
    const ring = (t, x, w, on) => {
      t.row(3, x + 2, x + w - 3, on ? HOT.l : IR.l);
      t.row(4, x, x + w - 1, on ? HOT.m : IR.m);
      t.row(5, x + 1, x + w - 2, on ? HOT.d : IR.dd);
      for (let i = x + 3; i < x + w - 2; i += 3) t.set(i, 4, on ? HOT.hi : IR.dd);
    };
    const front = (t, on) => {
      ring(t, 5, 10, on);
      ring(t, 21, 10, on);
      t.rect(2, 6, 33, 7, CR.l);
      t.row(6, 2, 33, CR.hi);
      if (on) {
        t.row(6, 6, 13, blend(CR.hi, HOT.l, 0.6));
        t.row(6, 22, 29, blend(CR.hi, HOT.l, 0.6));
      }
      t.row(8, 2, 33, CH.l);
      dots(t, '3,8 4,8 12,8 20,8', CH.hi);
      t.rect(2, 9, 33, 27, CR.m);
      t.col(2, 9, 27, CR.l);
      t.col(3, 10, 26, CR.l);
      t.row(9, 2, 33, CR.d);
      t.row(27, 2, 33, CR.d);
      t.rect(4, 11, 24, 26, CH.m); // the oven door in its chrome rim
      t.row(11, 4, 24, CH.hi);
      t.col(4, 12, 26, CH.l);
      t.row(26, 5, 24, CH.d);
      t.col(24, 12, 26, CH.d);
      t.rect(5, 12, 23, 25, CR.l);
      t.row(12, 5, 23, CR.hi);
      t.row(25, 5, 23, CR.m);
      t.row(13, 8, 20, CH.hi); // the handle
      t.row(14, 8, 20, CH.d);
      dots(t, '8,14 20,14 8,15 20,15', CH.dd);
      t.oval(10, 16, 18, 24, CH.l); // the round window
      dots(t, '11,17 12,16 13,16', CH.hi);
      t.oval(11, 17, 17, 23, on ? AMBER : BK.d);
      if (on) {
        t.oval(12, 18, 15, 21, hex('#e9c45a'));
        t.row(21, 12, 16, hex('#8a4a1c')); // the shelf
        t.row(22, 12, 16, hex('#b86a24'));
      } else {
        dots(t, '12,19 13,18 12,18', GLASS);
        t.set(13, 19, hex('#34464e'));
      }
      knob(t, 27, 12, BK, on);
      knob(t, 27, 18, BK, on);
      t.rect(28, 24, 29, 25, on ? LAMP : LAMP0);
      if (on) t.set(28, 24, hex('#f6a080'));
      dots(t, '3,10 5,10 6,10 13,10 16,10 26,10 27,10 31,10 32,11 32,10 25,10', GREASE); // browned with grease
      dots(t, '26,11 26,12 6,9 14,9 31,9 30,16 31,17', hex('#84683c'));
      dots(t, '2,26 3,27 33,9 6,24 22,13 32,26 31,27', CHIP); // chips in the enamel
      dots(t, '4,27 30,27', C.rust);
      for (const x of [4, 28]) {
        t.rect(x, 28, x + 3, 30, BK.m);
        t.col(x, 28, 30, BK.l);
        t.row(30, x, x + 3, BK.dd);
      }
    };
    const side = (t, on) => {
      ring(t, 8, 14, on);
      t.rect(3, 6, 27, 7, CR.l);
      t.row(6, 3, 27, CR.hi);
      if (on) t.row(6, 9, 20, blend(CR.hi, HOT.l, 0.6));
      t.row(8, 3, 27, CH.l);
      dots(t, '4,8 5,8 13,8', CH.hi);
      t.rect(5, 9, 26, 27, CR.m);
      t.col(5, 9, 27, CH.m); // the edge of the door
      t.col(6, 9, 27, CR.l);
      t.row(9, 6, 26, CR.d);
      t.row(27, 5, 26, CR.d);
      t.rect(3, 13, 4, 14, CH.l); // the door handle and the knobs, standing out in front
      t.set(3, 13, CH.hi);
      t.rect(3, 18, 4, 19, BK.m);
      t.rect(3, 22, 4, 23, BK.m);
      for (const y of [12, 14, 16, 18]) {
        t.row(y, 12, 21, CR.dd); // louvres
        t.row(y + 1, 12, 21, CR.hi);
      }
      t.rect(14, 22, 19, 24, CH.m); // the maker's plate, worn blank
      t.row(22, 14, 19, CH.hi);
      t.row(24, 14, 19, CH.d);
      dots(t, '14,22 19,22 14,24 19,24', CH.dd);
      dots(t, '7,10 9,10 10,10 15,10 22,10 24,11 25,10 8,11', GREASE);
      dots(t, '6,26 7,27 26,9 24,25 9,20', CHIP);
      flex(t, '27,22 27,23 27,24 27,25 27,26 27,27 27,28 27,29 27,30');
      for (const x of [7, 21]) {
        t.rect(x, 28, x + 3, 30, BK.m);
        t.col(x, 28, 30, BK.l);
        t.row(30, x, x + 3, BK.dd);
      }
    };
    add('tabletop-cooker-two-ring', {
      res: 3,
      w: 36,
      h: 33,
      need: 'side used sideUsed',
      sw: 30,
      u: [36, 51],
      su: [30, 51],
      f(c, used) {
        const oy = stand(c, 36, 33, 0, (t) => front(t, used));
        if (used) pan(c, 6, oy + 3, true);
      },
      s(c, used) {
        const oy = stand(c, 30, 33, 0, (t) => side(t, used));
        if (used) pan(c, 11, oy + 3, true);
      },
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 8 : 13;
        wisp(c, x, c.h - 33 - 6, 11);
        wisp(c, x + 4, c.h - 33 - 5, 8, 3);
      },
    });

    /* the single hot plate */
    const RED = pal('#e0704a #c8482a #a03222 #74241c #4e1a18');
    const hpFront = (t, on) => {
      const p = on ? RED : IR;
      t.row(4, 7, 17, p.l);
      t.row(5, 5, 19, p.m);
      t.row(6, 5, 19, p.d);
      dots(t, '8,4 9,4 10,4', on ? RED.hi : IR.hi);
      t.row(7, 4, 20, CH.l);
      dots(t, '5,7 6,7 7,7', CH.hi);
      t.rect(3, 8, 21, 13, GY.m);
      t.row(8, 3, 21, GY.hi);
      t.col(3, 9, 13, GY.l);
      t.row(13, 3, 21, GY.d);
      t.col(21, 9, 13, GY.d);
      knob(t, 10, 9, BK, on, 4);
      dots(t, '8,10 15,10 8,12 15,12', GY.dd); // the marks round the dial
      dots(t, '5,10 6,11 18,12', GY.l);
      dots(t, '19,9 4,12', CHIP);
      for (const x of [4, 18]) t.rect(x, 14, x + 2, 15, BK.m);
      for (const x of [9, 14]) t.rect(x, 14, x + 1, 14, BK.dd);
      flex(t, '22,11 23,11 24,12 24,13 23,14 22,15 23,15 24,15');
      dots(t, '24,14 21,14', hex('#b0a080')); // fraying
    };
    const hpSide = (t, on) => {
      const p = on ? RED : IR;
      t.rect(3, 6, 21, 13, GY.m);
      t.col(3, 6, 13, GY.l);
      t.row(13, 3, 21, GY.d);
      t.rect(18, 9, 21, 13, GY.d);
      t.oval(3, 2, 21, 10, CH.l); // the chrome rim, then the plate, seen a little from above
      dots(t, '6,3 7,3 5,4 4,5', CH.hi);
      t.oval(4, 2, 20, 9, p.d);
      t.oval(5, 3, 19, 8, p.m);
      t.oval(7, 4, 17, 7, p.d);
      t.oval(8, 4, 16, 7, p.m);
      t.oval(10, 5, 14, 6, p.d);
      dots(t, '7,3 8,3 9,3 6,4', p.l);
      if (on) dots(t, '9,5 10,4 11,4 15,5 16,6', RED.hi);
      t.row(11, 4, 20, GY.l);
      knob(t, 21, 9, BK, on, 3);
      t.rect(22, 10, 23, 11, BK.m);
      dots(t, '6,12 12,12', CHIP);
      for (const x of [4, 18]) t.rect(x, 14, x + 2, 15, BK.m);
    };
    add('hot-plate-single-ring', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      u: [27, 30],
      su: [27, 30],
      f(c, used) {
        stand(c, 27, 18, 0, (t) => hpFront(t, used));
      },
      s(c, used) {
        stand(c, 27, 18, 0, (t) => hpSide(t, used));
      },
      after(c, view, used) {
        if (used) shimmer(c, 6, 18, c.h - 18 + (view === 'used' ? 2 : 0), 9, hex('#d0907a'));
      },
    });
  }

  /* ---------- the food slicer ---------- */
  {
    const HAM = hex('#c8786a'),
      FAT = hex('#e6c8b0'),
      BRN = pal('#9a7a5c #7a5c42 #5e4432 #443226 #2e221a');
    const blade = (t, cx, cy, on) => {
      t.oval(cx - 8, cy - 8, cx + 8, cy + 8, on ? ST.l : ST.d);
      t.oval(cx - 7, cy - 7, cx + 7, cy + 7, on ? ST.hi : ST.l);
      t.oval(cx - 5, cy - 5, cx + 5, cy + 5, on ? ST.l : ST.m);
      t.oval(cx - 4, cy - 4, cx + 4, cy + 4, on ? ST.hi : ST.l);
      if (on) {
        t.oval(cx - 2, cy - 2, cx + 2, cy + 2, ST.l);
        for (const [a, b] of [
          [-6, -1],
          [5, 2],
          [-1, 6],
          [2, -6],
        ])
          t.row(cy + b, cx + a, cx + a + 1, ST.m); // streaks of the spin
        return;
      }
      for (let a = 0; a < 24; a++) {
        const x = Math.round(cx + Math.cos((a * Math.PI) / 12) * 8.2),
          y = Math.round(cy + Math.sin((a * Math.PI) / 12) * 8.2);
        if (a % 2) t.set(x, y, ST.dd); // the teeth
      }
      dots(t, `${cx - 5},${cy - 3} ${cx - 4},${cy - 5} ${cx - 3},${cy - 6} ${cx - 6},${cy - 1}`, ST.hi);
      t.oval(cx - 2, cy - 2, cx + 2, cy + 2, ST.d);
      t.rect(cx - 1, cy - 1, cx, cy, BK.m);
      t.set(cx - 1, cy - 1, ST.hi);
      dots(t, `${cx - 4},${cy + 4} ${cx - 3},${cy + 5} ${cx - 5},${cy + 3} ${cx - 2},${cy + 5}`, FAT); // a smear of ham fat
    };
    const plate = (c, x, b) => {
      c.row(b - 1, x, x + 11, WH.l);
      c.row(b - 1, x, x + 4, WH.hi);
      c.row(b, x + 2, x + 9, WH.d);
      c.row(b - 2, x + 2, x + 9, HAM); // the slices
      c.row(b - 3, x + 3, x + 8, hex('#d48c7c'));
      c.row(b - 4, x + 3, x + 7, HAM);
      dots(c, `${x + 2},${b - 2} ${x + 9},${b - 2} ${x + 8},${b - 3} ${x + 3},${b - 4}`, FAT);
    };
    const front = (t, on) => {
      t.rect(18, 8, 33, 16, WH.m); // the motor housing behind the blade
      t.row(8, 19, 32, WH.l);
      t.rect(30, 9, 33, 16, WH.d);
      t.clear(18, 8);
      t.clear(33, 8);
      t.rect(2, 17, 33, 20, WH.m); // the sledge
      t.row(17, 2, 33, WH.hi);
      t.row(20, 2, 33, WH.d);
      t.col(2, 18, 19, WH.l);
      for (const x of [4, 28]) t.rect(x, 21, x + 2, 21, BK.m);
      t.rect(2, 5, 4, 16, WH.l); // the carriage: its back plate, its tray and the pusher
      t.col(2, 5, 16, WH.hi);
      t.col(4, 6, 16, WH.d);
      t.rect(5, 13, 14, 16, WH.m);
      t.row(13, 5, 14, WH.l);
      t.row(16, 5, 14, WH.d);
      t.rect(6, 7, 11, 12, WH.l);
      t.row(7, 6, 11, WH.hi);
      t.col(11, 8, 12, WH.d);
      t.row(12, 6, 11, WH.d);
      dots(t, '8,9 8,10 9,9 9,10', WH.d); // the finger grip
      t.rect(5, 15, 14, 15, ST.m); // the rail
      knob(t, 8, 17, BRN, on, 4); // the thickness dial
      dots(t, '6,18 13,18 6,19 13,19', WH.d);
      dots(t, '20,18 21,18 22,19', FAT);
      dots(t, '31,19 3,19', CHIP);
      blade(t, 24, 10, on);
    };
    const side = (t, on) => {
      t.rect(15, 7, 20, 16, WH.m); // the housing
      t.row(7, 15, 20, WH.l);
      t.rect(19, 8, 20, 16, WH.d);
      for (const y of [10, 12, 14]) t.row(y, 16, 18, WH.dd);
      t.rect(3, 17, 21, 20, WH.m);
      t.row(17, 3, 21, WH.hi);
      t.row(20, 3, 21, WH.d);
      for (const x of [4, 18]) t.rect(x, 21, x + 2, 21, BK.m);
      t.col(12, 2, 18, on ? ST.hi : ST.l); // the blade, edge on
      t.col(13, 2, 18, on ? ST.l : ST.d);
      if (on) {
        t.col(11, 4, 16, ST.l);
        t.col(14, 4, 16, ST.m);
      } else {
        for (let y = 3; y < 18; y += 2) t.set(13, y, ST.dd);
        t.rect(12, 9, 13, 11, ST.m);
        dots(t, '12,14 12,15', FAT);
      }
      t.rect(3, 7, 10, 16, WH.l); // the carriage, facing us
      t.row(7, 3, 10, WH.hi);
      t.col(3, 7, 16, WH.hi);
      t.col(10, 8, 16, WH.d);
      t.row(16, 3, 10, WH.d);
      t.rect(5, 9, 8, 13, WH.m);
      t.row(9, 5, 8, WH.d);
      t.col(5, 9, 13, WH.d);
      dots(t, '6,11 7,11 6,12 7,12', WH.hi);
      knob(t, 5, 17, BRN, on, 3);
      dots(t, '9,15 4,18', CHIP);
    };
    add('food-slicer-rotary-home', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [51, 24],
      su: [36, 24],
      f(c, used) {
        front(c, used);
        if (!used) return;
        plate(c, 37, 21);
        c.line(35, 9, 37, 13, HAM); // a slice on its way down
        c.line(36, 9, 38, 13, hex('#d48c7c'));
        dots(c, '35,9 38,14', FAT);
      },
      s(c, used) {
        side(c, used);
        if (!used) return;
        plate(c, 22, 21);
        c.line(23, 9, 25, 13, HAM);
        c.line(24, 9, 26, 13, hex('#d48c7c'));
        dots(c, '23,9 26,14', FAT);
      },
    });
  }

  /* ---------- the fondue set ---------- */
  {
    const TIPS = [C.red, hex('#3f5a80'), C.gold, hex('#4f6b3c'), WH.l, hex('#6b2332')];
    const FORKS = [
      [3, 8],
      [7, 10],
      [11, 12],
      [15, 14],
      [19, 16],
      [22, 18],
    ];
    const set = (t, on) => {
      FORKS.forEach(([a, b], i) => {
        if (on && i === 3) return; // that one is in the hand
        t.line(a, 5, b, 8, ST.l);
        t.rect(a, 2, a + 1, 4, TIPS[i]);
        t.set(a, 2, lite(TIPS[i]));
      });
      lathe(
        t,
        13,
        [
          [9, 9],
          [11, 9],
          [14, 7.5],
          [15, 6],
        ],
        OR,
      );
      t.row(8, 4, 22, OR.l); // the rim
      t.row(8, 4, 12, OR.hi);
      t.row(9, 5, 21, OR.d);
      dots(t, '6,10 7,10 6,11', OR.hi);
      for (let x = 7; x <= 19; x += 3) {
        t.set(x, 12, CR.l); // a band of little flowers
        dots(t, `${x - 1},12 ${x + 1},12 ${x},11 ${x},13`, OR.dd);
      }
      t.rect(23, 10, 24, 11, BK.m); // the stub of a handle
      t.row(16, 6, 20, BK.l); // the stand
      t.rect(7, 16, 8, 18, BK.m);
      t.rect(18, 16, 19, 18, BK.m);
      t.row(17, 10, 16, on ? HOT.m : IR.m); // the element
      if (on) dots(t, '11,17 14,17', HOT.hi);
      t.rect(5, 18, 21, 20, BK.m);
      t.row(18, 5, 21, BK.hi);
      t.row(20, 5, 21, BK.d);
      t.rect(12, 19, 13, 19, on ? LAMP : LAMP0);
      t.set(17, 19, BK.hi); // the dial
      t.set(18, 19, BK.l);
      t.rect(6, 21, 8, 21, BK.d);
      t.rect(18, 21, 20, 21, BK.d);
      if (!on) return;
      t.row(8, 6, 20, CZ.m); // the cheese, bubbling
      t.row(7, 7, 19, CZ.m);
      dots(t, '8,6 9,6 13,6 14,6 18,6 9,7 14,7 17,7', CZ.l);
      dots(t, '8,7 13,7', CZ.hi);
      dots(t, '11,8 16,8 19,8', CZ.d);
      dots(t, '4,10 4,11 5,12', CZ.m); // a run down the side
    };
    add('fondue-set-electric', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      u: [27, 33],
      su: [27, 33],
      f(c, used) {
        const oy = stand(c, 27, 24, 0, (t) => set(t, used));
        if (!used) return;
        c.line(15, oy - 1, 20, oy - 5, ST.l); // the fork lifted out, a strand hanging from it
        c.rect(20, oy - 7, 22, oy - 6, TIPS[3]);
        c.set(20, oy - 7, lite(TIPS[3]));
        c.rect(13, oy - 1, 14, oy, CZ.l);
        c.set(13, oy - 1, CZ.hi);
        c.col(13, oy + 1, oy + 6, CZ.m);
        c.col(14, oy + 1, oy + 3, CZ.d);
      },
    });
  }

  /* ---------- kettles ---------- */
  {
    const jugFront = (t, on) => {
      t.rect(5, 25, 17, 27, GY.d); // the round base
      t.row(25, 5, 17, GY.m);
      t.row(27, 5, 17, GY.dd);
      flex(t, '18,26 19,25 20,25 21,26 21,27 20,27 19,27', GY.dd, BK.m); // the coiled flex
      t.rect(16, 6, 21, 8, JW.m); // the chunky handle
      t.rect(19, 6, 21, 23, JW.m);
      t.rect(16, 20, 21, 23, JW.m);
      t.row(6, 16, 21, JW.l);
      t.col(19, 9, 19, JW.d);
      t.col(21, 7, 22, JW.d);
      t.row(23, 16, 21, JW.d);
      t.row(20, 17, 19, JW.l);
      t.rect(18, 21, 19, 22, on ? LAMP : LAMP0); // the rocker switch
      if (on) t.set(18, 21, hex('#f6a080'));
      lathe(
        t,
        11,
        [
          [5, 5],
          [24, 6.5],
        ],
        JW,
      );
      t.row(24, 5, 17, JW.dd);
      t.row(4, 7, 15, JW.d); // the lid
      t.row(3, 7, 15, JW.l);
      t.row(2, 10, 12, JW.m);
      t.set(10, 2, JW.hi);
      t.poly(
        [
          [6, 5],
          [2, 4],
          [3, 6],
          [6, 10],
        ],
        JW.l,
      ); // the spout
      t.row(4, 2, 5, JW.hi);
      t.line(3, 6, 6, 10, JW.d);
      t.rect(8, 9, 10, 21, JW.d); // the water gauge
      t.col(9, 10, 20, GLASSL);
      t.col(9, 14, 20, GLASS);
      dots(t, '9,12 9,16 9,19', on ? WH.hi : hex('#b8c4bc')); // scale, or bubbles
      if (on) dots(t, '9,14 9,17', GLASSL);
      for (const y of [11, 14, 17, 20]) t.set(11, y, hex('#a8685a'));
      dots(t, '13,22 14,23 15,21 14,19', JW.d); // yellowed
      dots(t, '7,23 12,24', hex('#b09a60'));
    };
    const jugSide = (t, on) => {
      t.rect(4, 25, 16, 27, GY.d);
      t.row(25, 4, 16, GY.m);
      t.row(27, 4, 16, GY.dd);
      lathe(
        t,
        10,
        [
          [5, 5],
          [24, 6.5],
        ],
        JW,
      );
      t.row(24, 4, 16, JW.dd);
      t.row(4, 6, 14, JW.d);
      t.row(3, 6, 14, JW.l);
      t.row(2, 9, 11, JW.m);
      t.poly(
        [
          [7, 5],
          [13, 5],
          [10, 10],
        ],
        JW.hi,
      ); // the lip, towards us
      t.row(5, 8, 12, JW.dd);
      t.line(7, 6, 10, 10, JW.d);
      t.line(13, 6, 10, 10, JW.d);
      t.col(14, 9, 21, JW.dd); // the gauge on the flank
      t.col(13, 10, 20, GLASSL);
      t.col(13, 14, 20, GLASS);
      dots(t, '13,12 13,17', on ? WH.hi : hex('#b8c4bc'));
      t.rect(16, 7, 17, 9, JW.d); // the handle, behind
      t.rect(17, 19, 17, 22, JW.d);
      dots(t, '7,22 8,23 6,20', JW.d);
    };
    add('kettle-jug-white-plastic', {
      res: 3,
      w: 24,
      h: 30,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 42],
      su: [21, 45],
      f(c, used) {
        stand(c, 24, 30, used ? 3 : 0, (t) => jugFront(t, used));
      },
      s(c, used) {
        stand(c, 21, 30, 0, (t) => jugSide(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        const oy = c.h - 30;
        if (view === 'used') {
          wisp(c, 4, oy + 2, 13);
          wisp(c, 13, oy, 9, 2);
          puff(c, 6, 4, 2);
        } else {
          wisp(c, 9, oy + 3, 16);
          wisp(c, 12, oy, 10, 3);
          puff(c, 10, 5, 2);
        }
      },
    });
  }

  /* the copper dome kettle */
  {
    const COP = pal('#e2a474 #c47e4c #a05e38 #764228 #522c1e'),
      COPB = pal('#f6c08c #e09a5c #c47844 #925432 #643824'), // flushed with the heat
      VERD = hex('#6a9078');
    const body = (t, p, cx) => {
      dome(t, cx, 14, 24, 10, p, 3);
      t.row(25, cx - 9.5, cx + 9.5, p.d); // the foot band
      t.row(25, cx - 9.5, cx - 5.5, p.m);
      t.row(26, cx - 9.5, cx + 9.5, p.dd);
      t.row(24, cx - 8.5, cx + 9.5, p.dd);
      t.row(14, cx - 5.5, cx + 5.5, p.dd); // the lid's seam
      t.row(13, cx - 3.5, cx + 3.5, p.l);
      t.row(13, cx + 1.5, cx + 3.5, p.d);
      t.speckle(6, 16, 24, 23, p.d, 14, 3); // tarnish
      t.speckle(6, 17, 16, 23, blend(p.m, hex('#5a4030'), 0.5), 18, 8);
      dots(t, `${cx - 6.5},17 ${cx - 5.5},16 ${cx - 4.5},16 ${cx - 6.5},18 ${cx - 7.5},19 ${cx - 5.5},17`, p.hi);
      dots(t, `${cx - 7.5},24 ${cx - 6.5},25 ${cx - 1.5},24 ${cx + 3.5},25 ${cx + 6.5},24 ${cx + 3.5},14 ${cx - 2.5},14 ${cx - 3.5},14`, VERD);
      t.rect(cx - 1.5, 10, cx + 1.5, 12, BK.m); // the knob
      t.row(10, cx - 1.5, cx + 1.5, BK.hi);
      t.col(cx + 1.5, 11, 12, BK.d);
    };
    const front = (t, on) => {
      const p = on ? COPB : COP;
      arc(t, 14.5, 13, 9, 10.6, 1.9, BK.m, 15); // the handle over the top
      dots(t, '8,6 9,5 10,4 11,3 12,3 7,8 7,7', BK.hi);
      dots(t, '6,14 7,14 6,15 7,15 22,14 23,14 22,15 23,15', CH.d);
      t.poly(
        [
          [7, 17],
          [4, 11],
          [2, 11],
          [2, 13],
          [5, 22],
          [7, 22],
        ],
        p.m,
      ); // the spout
      t.line(4, 11, 6, 15, p.l);
      t.line(2, 13, 5, 22, p.d);
      t.row(11, 2, 4, p.dd);
      body(t, p, 14.5);
      dots(t, '6,18 6,21 5,22', VERD);
      t.rect(25, 20, 26, 22, BK.m); // the plug in its back
      t.set(25, 20, BK.hi);
      flex(t, '27,22 27,23 27,24 26,25 26,26 27,27');
    };
    const side = (t, on) => {
      const p = on ? COPB : COP;
      arc(t, 14.5, 10, 3.6, 7.6, 1.8, BK.m, 10); // the handle, end on
      dots(t, '12,5 13,3 12,6', BK.hi);
      body(t, p, 14.5);
      t.oval(11, 16, 18, 22, p.d); // the spout, pointing at us
      t.oval(11, 16, 18, 21, p.l);
      t.oval(12, 17, 17, 20, p.dd);
      t.row(20, 13, 16, BK.d);
      dots(t, '12,16 13,16 11,17 11,18', p.hi);
      dots(t, '11,22 18,21', VERD);
      flex(t, '25,23 26,23 27,24 28,25 28,26 29,27 30,27 30,26');
    };
    add('kettle-dome-copper-electric', {
      res: 3,
      w: 30,
      h: 30,
      need: 'side used sideUsed',
      sw: 33,
      u: [39, 39],
      su: [33, 39],
      f(c, used) {
        stand(c, 30, 30, used ? 9 : 0, (t) => front(t, used));
      },
      s(c, used) {
        stand(c, 33, 30, 0, (t) => side(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        const oy = c.h - 30;
        if (view === 'used') {
          c.line(10, oy + 10, 7, oy + 6, STM); // a long whistling plume
          c.line(10, oy + 9, 7, oy + 5, STM);
          puff(c, 6, oy + 3, 2);
          puff(c, 5, oy - 1, 3);
          puff(c, 7, oy - 5, 2);
          dots(c, `9,${oy - 7} 10,${oy - 8} 3,${oy + 6}`, STM2);
        } else {
          wisp(c, 18, oy + 14, 12);
          puff(c, 19, oy, 3);
          puff(c, 17, oy - 5, 2);
          dots(c, `19,${oy - 8} 20,${oy - 7}`, STM2);
        }
      },
    });
  }

  /* ---------- toasters ---------- */
  {
    const TOAST = pal('#d8a468 #c08a4c #a06c36 #7a4a24 #54301a'),
      REFL = hex('#8c7a68'),
      REFL2 = hex('#6c5e56');
    /** A loaf of chrome from x0 to x1: bands of light, a brown room mirrored low down. */
    const loaf = (t, x0, x1) => {
      const ins = [4, 2, 1, 0];
      for (let y = 4; y <= 18; y++) {
        const i = y < 8 ? ins[y - 4] : 0;
        t.row(y, x0 + i, x1 - i, y < 6 ? CH.l : y < 8 ? CH.hi : y < 11 ? CH.l : y < 13 ? CH.m : y < 14 ? REFL2 : y < 16 ? REFL : y < 18 ? CH.d : CH.dd);
      }
      t.col(x0, 8, 17, CH.l);
      t.col(x0 + 1, 9, 12, CH.hi);
      t.rect(x0, 19, x1, 20, BK.m); // the bakelite foot
      t.row(19, x0, x1, BK.l);
      t.rect(x0 + 2, 21, x0 + 4, 21, BK.d);
      t.rect(x1 - 4, 21, x1 - 2, 21, BK.d);
    };
    const front = (t, on) => {
      loaf(t, 4, 28);
      for (const x of [9, 18]) {
        t.row(4, x, x + 5, on ? HOT.m : BK.d); // the slots
        if (on) t.row(4, x + 1, x + 4, HOT.hi);
        t.row(5, x, x + 5, on ? blend(CH.l, HOT.l, 0.5) : CH.m);
      }
      t.col(16, 9, 17, CH.d); // a pressed seam down the middle
      t.col(15, 9, 17, CH.hi);
      dots(t, '8,10 9,11 22,9 23,10 24,10 11,15 20,16 7,14', CH.hi); // smears
      dots(t, '12,12 13,12 21,13 25,12 6,16', REFL);
      t.rect(2, 11, 3, 14, BK.m); // end handles
      t.set(2, 11, BK.hi);
      t.rect(29, 12, 30, 15, BK.m);
      t.rect(29, on ? 6 : 8, 30, on ? 7 : 9, BK.l); // the lever
    };
    const side = (t, on) => {
      loaf(t, 5, 18);
      for (const x of [9, 13]) t.row(4, x, x + 1, on ? HOT.m : BK.d);
      dots(t, '8,9 15,10 9,16', CH.hi);
      t.rect(11, 6, 12, 10, BK.dd); // the lever in its slot
      t.rect(10, on ? 6 : 8, 13, on ? 7 : 9, BK.l);
      t.row(on ? 6 : 8, 10, 13, BK.hi);
      t.rect(8, 12, 15, 14, BK.m); // the handle
      t.row(12, 8, 15, BK.hi);
      t.row(14, 8, 15, BK.d);
      t.row(15, 9, 14, REFL2);
    };
    const slice = (c, x, y, w) => {
      c.rect(x, y, x + w - 1, y + 5, TOAST.m);
      c.row(y, x + 1, x + w - 2, TOAST.d);
      c.set(x, y, null);
      c.col(x, y + 1, y + 5, TOAST.d);
      c.col(x + w - 1, y + 1, y + 5, TOAST.dd);
      if (w > 3) dots(c, `${x + 2},${y + 2} ${x + 3},${y + 4} ${x + 1},${y + 3}`, TOAST.l);
      if (w > 3) dots(c, `${x + 3},${y + 2} ${x + 2},${y + 4}`, TOAST.dd);
    };
    add('toaster-chrome-rounded-1950s', {
      res: 3,
      w: 33,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [33, 39],
      su: [24, 39],
      f(c, used) {
        if (used) {
          const oy = c.h - 24;
          slice(c, 9, oy - 2, 6);
          slice(c, 18, oy - 2, 6);
        }
        stand(c, 33, 24, 0, (t) => front(t, used));
      },
      s(c, used) {
        if (used) {
          const oy = c.h - 24;
          slice(c, 9, oy - 2, 2);
          slice(c, 13, oy - 2, 2);
        }
        stand(c, 24, 24, 0, (t) => side(t, used));
      },
      after(c, view, used) {
        if (used) wisp(c, view === 'used' ? 15 : 11, c.h - 24 - 5, 9, 1, SMK, SMK2);
      },
    });

    /* the sandwich toaster */
    const GRN = hex('#58c060'),
      GRN0 = hex('#3a5a3e'),
      BURNT = hex('#5a3a1c');
    const half = (t, x0, x1, y, lid) => {
      if (lid) {
        t.row(y, x0 + 2, x1 - 2, WH.hi);
        t.row(y + 1, x0 + 1, x1 - 1, WH.l);
        t.rect(x0, y + 2, x1, y + 3, WH.l);
        t.row(y + 3, x0, x1, WH.m);
      } else {
        t.rect(x0, y, x1, y + 2, WH.m);
        t.row(y + 2, x0, x1, WH.d);
        t.row(y + 3, x0 + 1, x1 - 1, WH.d);
        t.col(x0, y, y + 2, WH.l);
        t.rect(x0 + 3, y + 4, x0 + 5, y + 4, BK.m);
        t.rect(x1 - 5, y + 4, x1 - 3, y + 4, BK.m);
      }
    };
    const lights = (t, y, on) => {
      t.rect(5, y, 6, y + 1, on ? GRN : GRN0);
      t.rect(8, y, 9, y + 1, LAMP0);
      if (on) t.set(5, y, hex('#b0f0a0'));
    };
    /** Two toasted triangles lying in the plate, seen from the front and a little above. */
    const sandwiches = (t, y) => {
      t.rect(3, y, 26, y + 3, BK.d);
      for (const x of [4, 15]) {
        t.rect(x, y, x + 10, y + 3, TOAST.l);
        t.row(y, x, x + 10, TOAST.hi);
        t.line(x, y + 3, x + 10, y, TOAST.dd); // the brand of the cutting ridge
        dots(t, `${x + 2},${y + 1} ${x + 7},${y + 3} ${x + 8},${y + 2}`, TOAST.d);
        t.row(y + 3, x, x + 10, TOAST.d);
      }
      dots(t, `14,${y + 2} 26,${y + 3}`, CZ.l); // cheese got out
    };
    add('sandwich-toaster-clam', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 27,
      u: [30, 33],
      su: [27, 27],
      f(c, used) {
        const b = c.h - 3,
          y = b - 8;
        if (!used) {
          half(c, 2, 27, y, true);
          c.row(y + 4, 2, 27, WH.dd);
          half(c, 2, 27, y + 5, false);
          lights(c, y + 5, false);
          c.rect(11, y + 1, 18, y + 7, BK.m); // the clip handle
          c.row(y + 1, 11, 18, BK.hi);
          c.row(y + 4, 11, 18, BK.dd);
          c.rect(13, y + 5, 16, y + 6, BK.l);
          c.col(18, y + 2, y + 7, BK.d);
          dots(c, `23,${y + 4} 24,${y + 5} 22,${y + 4}`, BURNT);
          dots(c, `3,${y + 2} 26,${y + 6} 21,${y + 1}`, CHIP);
          return;
        }
        c.rect(2, y - 10, 27, y, WH.m); // the lid thrown back: its ribbed plate
        c.row(y - 10, 3, 26, WH.hi);
        c.clear(2, y - 10);
        c.clear(27, y - 10);
        c.col(2, y - 9, y, WH.l);
        c.rect(4, y - 8, 25, y - 1, IR.d);
        c.row(y - 8, 4, 25, IR.dd);
        for (const x of [4, 15]) {
          c.line(x, y - 1, x + 10, y - 8, IR.l);
          c.line(x, y - 2, x + 9, y - 8, IR.m);
        }
        c.col(14, y - 8, y - 1, IR.m);
        dots(c, `7,${y - 3} 20,${y - 6} 22,${y - 4}`, CZ.d);
        c.rect(11, y - 12, 18, y - 11, BK.m); // the clip, on top now
        c.row(y - 12, 11, 18, BK.hi);
        sandwiches(c, y + 1);
        c.row(y + 5, 2, 27, WH.l);
        half(c, 2, 27, y + 5, false);
        c.row(y + 5, 2, 27, WH.l);
        lights(c, y + 6, true);
        dots(c, `26,${y + 6} 20,${y + 7}`, CHIP);
      },
      s(c, used) {
        const b = c.h - 3,
          y = b - 8;
        half(c, 4, 22, y + 5, false);
        c.rect(23, y + 3, 24, y + 6, WH.d); // the hinge, burnt cheese on it
        c.set(23, y + 3, WH.m);
        dots(c, `23,${y + 5} 24,${y + 4} 22,${y + 5}`, BURNT);
        if (!used) {
          half(c, 4, 22, y, true);
          c.row(y + 4, 4, 22, WH.dd);
          c.rect(2, y + 2, 3, y + 7, BK.m);
          c.set(2, y + 2, BK.hi);
          dots(c, `6,${y + 2} 18,${y + 6}`, CHIP);
          return;
        }
        c.row(y + 4, 5, 21, TOAST.l); // the sandwich in the plate
        c.row(y + 3, 6, 19, TOAST.m);
        dots(c, `8,${y + 3} 13,${y + 3} 17,${y + 3}`, TOAST.dd);
        c.poly(
          [
            [24, y + 3],
            [20, y + 3],
            [14, y - 9],
            [18, y - 11],
          ],
          WH.m,
        ); // the lid up on its hinge
        c.line(20, y + 3, 14, y - 9, IR.d);
        c.line(21, y + 3, 15, y - 9, IR.m);
        c.line(24, y + 3, 18, y - 11, WH.hi);
        c.line(23, y + 3, 17, y - 10, WH.l);
        c.rect(14, y - 13, 16, y - 11, BK.m);
        c.set(14, y - 13, BK.hi);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          wisp(c, 7, c.h - 25, 7);
          wisp(c, 21, c.h - 25, 6, 3);
        } else wisp(c, 10, c.h - 10, 12, 2);
      },
    });
  }

  /* ---------- coffee ---------- */
  {
    const COF = hex('#3a2418'),
      COF2 = hex('#2a1a12'),
      COFL = hex('#6a4428'),
      GL = pal('#d4e4e4 #a6c2c6 #84a4ac #64848e #46606a');
    const pot = (t, cx, on) => {
      t.rect(cx - 6, 31, cx + 6, 33, BK.m); // the base, with its lamp
      t.row(31, cx - 6, cx + 6, BK.hi);
      t.row(33, cx - 6, cx + 6, BK.dd);
      t.rect(cx - 4, 32, cx - 3, 32, on ? LAMP : LAMP0);
      lathe(
        t,
        cx,
        [
          [8, 4],
          [30, 6.5],
        ],
        ST,
      );
      t.row(8, cx - 4, cx + 4, ST.d);
      t.row(12, cx - 4, cx + 4, ST.d); // pressed bands
      t.row(28, cx - 6, cx + 6, ST.d);
      t.row(30, cx - 6, cx + 6, ST.dd);
      for (let y = 14; y < 27; y += 3) dots(t, `${cx - 3},${y} ${cx - 2},${y} ${cx + 1},${y + 1} ${cx + 2},${y + 1}`, ST.l); // the brushing
      dots(t, `${cx - 1},22 ${cx},23 ${cx + 3},19 ${cx - 4},26`, ST.d); // gone dull
      t.row(7, cx - 4, cx + 4, ST.l); // the lid
      t.row(6, cx - 3, cx + 3, ST.hi);
      t.row(6, cx + 1, cx + 3, ST.m);
      t.rect(cx - 1, 2, cx + 1, 5, on ? COF : GL.l); // the glass knob
      t.col(cx + 1, 2, 5, on ? COF2 : GL.d);
      t.set(cx - 1, 2, GL.hi);
      t.row(5, cx - 1, cx + 1, GL.d);
      if (on) dots(t, `${cx},3 ${cx - 1},4`, COFL);
    };
    const front = (t, on) => {
      t.rect(16, 11, 21, 12, BK.m); // the handle
      t.rect(20, 11, 21, 24, BK.m);
      t.rect(17, 23, 21, 24, BK.m);
      t.row(11, 16, 21, BK.hi);
      t.col(21, 12, 24, BK.d);
      t.poly(
        [
          [7, 10],
          [2, 7],
          [2, 8],
          [6, 17],
        ],
        ST.l,
      ); // the spout
      t.row(7, 2, 3, ST.hi);
      t.line(2, 8, 6, 17, ST.d);
      pot(t, 11, on);
      dots(t, '3,9 4,11 4,12 5,14 5,15', hex('#5a3620')); // a brown drip
    };
    const side = (t, on) => {
      pot(t, 10, on);
      t.rect(8, 10, 12, 12, ST.hi); // the spout, at us
      t.rect(9, 13, 11, 15, ST.hi);
      t.col(10, 16, 18, ST.l);
      t.row(9, 8, 12, ST.dd);
      dots(t, '8,11 8,12 9,14 9,15 12,11 12,12 11,14 11,15 9,13 11,13', ST.d);
      dots(t, '10,19 10,20 10,22', hex('#5a3620'));
    };
    add('coffee-percolator-electric', {
      res: 3,
      w: 24,
      h: 36,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 45],
      su: [21, 45],
      f(c, used) {
        stand(c, 24, 36, used ? 3 : 0, (t) => front(t, used));
      },
      s(c, used) {
        stand(c, 21, 36, 0, (t) => side(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        const oy = c.h - 36;
        if (view === 'used') {
          wisp(c, 4, oy + 5, 11);
          puff(c, 5, oy - 6, 2);
        } else {
          wisp(c, 14, oy + 5, 10, 2);
        }
      },
    });

    /* the filter machine */
    const BR = pal('#a07c5c #80603f #664a34 #4a3426 #32231a'),
      SW = hex('#f08a30'),
      SW0 = hex('#7a4a20');
    /** The glass jug: cx its middle, level: the row the coffee comes up to. */
    const jug = (t, cx, level) => {
      t.rect(cx - 4, 16, cx + 4, 17, BK.m); // its lid
      t.row(16, cx - 3, cx + 3, BK.hi);
      lathe(
        t,
        cx,
        [
          [18, 5],
          [20, 6.5],
          [22, 7.5],
          [29, 7.5],
        ],
        GL,
      );
      for (let y = level; y <= 29; y++)
        for (let x = cx - 8; x <= cx + 8; x++) {
          const g = t.get(x, y);
          if (g === GL.l || g === GL.m || g === GL.d || g === GL.dd) t.set(x, y, g === GL.l ? COFL : g === GL.dd ? COF2 : COF);
        }
      t.row(level, cx - 5, cx + 5, COFL);
      dots(t, `${cx - 5},19 ${cx - 6},21 ${cx - 6},22`, GL.hi);
      t.row(29, cx - 6, cx + 6, COF2);
    };
    const fFront = (t, on) => {
      t.rect(3, 2, 23, 29, BR.dd); // the tower, the jug's bay dark in it
      t.rect(3, 2, 23, 14, BR.m);
      t.row(2, 3, 23, BR.hi);
      t.col(3, 3, 14, BR.l);
      t.col(3, 15, 29, BR.d);
      t.rect(19, 4, 21, 10, BK.d); // the water window
      t.col(20, 5, 9, on ? GL.d : GL.dd);
      dots(t, '20,5 20,7', GL.m);
      t.rect(5, 6, 17, 12, BR.l); // the swing-out filter holder
      t.row(6, 5, 17, BR.hi);
      t.col(17, 7, 12, BR.d);
      t.row(13, 6, 16, BR.d);
      t.row(14, 8, 14, BR.d);
      t.rect(9, 8, 13, 9, BR.dd);
      t.row(8, 9, 13, BR.m);
      t.rect(11, 15, 12, 15, BK.m);
      if (on) t.col(11, 15, 15, COF);
      jug(t, 12, on ? 22 : 26);
      t.rect(20, 18, 21, 26, BK.m); // its handle
      t.col(20, 18, 26, BK.hi);
      t.rect(2, 30, 24, 33, BR.m); // the base and the warming plate
      t.row(30, 4, 21, BK.m);
      t.row(30, 4, 8, BK.l);
      dots(t, '9,30 15,30 16,30', COFL); // stains
      t.row(31, 2, 24, BR.hi);
      t.row(33, 2, 24, BR.dd);
      t.rect(20, 31, 22, 32, on ? SW : SW0);
      if (on) t.set(20, 31, hex('#f8c070'));
      dots(t, '6,32 7,32 12,32', BR.d);
    };
    const fSide = (t, on) => {
      t.rect(16, 2, 24, 33, BR.m); // the tower at the back
      t.row(2, 16, 24, BR.hi);
      t.col(16, 15, 29, BR.dd);
      t.rect(22, 3, 24, 33, BR.d);
      for (const y of [18, 20, 22]) t.row(y, 18, 22, BR.dd);
      t.rect(18, 5, 19, 11, BK.d);
      t.col(18, 6, 10, on ? GL.d : GL.dd);
      t.rect(5, 3, 16, 11, BR.l); // the filter holder hanging out over the jug
      t.row(3, 5, 16, BR.hi);
      t.col(5, 4, 11, BR.hi);
      t.row(12, 6, 15, BR.d);
      t.row(13, 7, 14, BR.d);
      t.row(14, 9, 12, BR.dd);
      t.row(7, 5, 15, BR.d);
      if (on) t.col(10, 15, 15, COF);
      jug(t, 10, on ? 22 : 26);
      t.rect(2, 19, 3, 20, BK.m); // the handle, out in front
      t.rect(2, 19, 2, 26, BK.m);
      t.rect(2, 25, 3, 26, BK.m);
      t.set(2, 19, BK.hi);
      t.rect(3, 30, 24, 33, BR.m);
      t.row(30, 4, 16, BK.m);
      t.row(31, 3, 24, BR.hi);
      t.row(33, 3, 24, BR.dd);
      t.rect(5, 31, 6, 32, on ? SW : SW0);
    };
    add('filter-coffee-machine-1980s', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      su: [30, 36],
      f(c, used) {
        fFront(c, used);
      },
      s(c, used) {
        stand(c, 27, 36, used ? 3 : 0, (t) => fSide(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          dots(c, '6,15 6,13 7,12 17,15 17,14 18,12 18,11', STM);
          dots(c, '7,14 18,13 7,11', STM2);
        } else {
          dots(c, '6,15 5,14 4,12 4,11 3,9 3,8 4,6', STM);
          dots(c, '5,13 4,10 2,7 4,5', STM2);
        }
      },
    });
  }

  /* ---------- mixers and choppers ---------- */
  const GLC = pal('#e6eeec #c6d6d6 #a8bcbe #889ca0 #6a7e84'), // clear plastic, clouded
    BRN = pal('#9a7a5c #7a5c42 #5e4432 #443226 #2e221a'); // brown plastic
  {
    const GD = pal('#ecd078 #d8b450 #bc963a #8e6e2a #624a1e'),
      BAT = hex('#e6dcb4');
    /** One beater: a wire cage on a shaft, x its middle, from y0 down to y1. */
    const beater = (t, x, y0, y1) => {
      t.col(x, y0, y1, ST.m);
      arc(t, x, (y0 + 2 + y1) / 2, 2.6, (y1 - y0 - 1) / 2, 1.1, ST.l);
      t.set(x - 2, y0 + 4, ST.hi);
      t.row(y1, x - 1, x + 1, ST.d);
    };
    const whirl = (t, x0, x1, y0, y1) => {
      t.oval(x0, y0, x1, y1, ST.l);
      t.oval(x0 + 1, y0 + 1, x1 - 2, y1 - 2, ST.hi);
      for (let y = y0 + 1; y < y1; y += 2) t.row(y, x0 + 2 + (y % 3), x1 - 2 - (y % 4), ST.l);
      t.row((y0 + y1) >> 1, x0 + 1, x1 - 1, ST.m);
    };
    const front = (t, on) => {
      t.rect(5, 2, 20, 4, WH.l); // the handle
      t.row(2, 6, 19, WH.hi);
      t.row(4, 5, 20, WH.d);
      t.rect(5, 4, 7, 8, WH.l);
      t.rect(18, 4, 20, 8, WH.m);
      t.col(20, 3, 8, WH.d);
      t.rect(3, 9, 21, 15, GD.m); // the body
      t.row(9, 4, 20, GD.hi);
      t.row(10, 3, 21, GD.l);
      t.rect(3, 14, 21, 15, GD.d);
      t.row(15, 4, 20, GD.dd);
      t.clear(3, 9);
      t.clear(21, 9);
      t.clear(3, 15);
      t.rect(2, 11, 2, 13, GD.l); // its blunt nose
      t.rect(9, 11, 14, 12, BK.d); // the slide switch
      t.rect(on ? 12 : 9, 11, on ? 14 : 11, 12, WH.l);
      for (const x of [17, 19]) t.col(x, 11, 13, GD.dd); // vents
      dots(t, '5,12 6,12 6,13', GD.hi);
      dots(t, '15,13 8,14', GD.d);
      flex(t, '22,13 23,14 23,15 22,16 21,17 22,18 23,19 23,20 22,21 22,22 23,23 23,24', BK.l, BK.dd); // a kinked flex
      if (on) return whirl(t, 3, 14, 17, 24);
      beater(t, 6, 16, 24);
      beater(t, 11, 16, 24);
    };
    const side = (t, on) => {
      t.rect(5, 2, 9, 8, WH.l); // the handle, end on
      t.row(2, 6, 8, WH.hi);
      t.col(9, 3, 8, WH.d);
      t.col(5, 3, 8, WH.hi);
      t.rect(4, 9, 10, 15, GD.m);
      t.row(9, 5, 9, GD.hi);
      t.col(4, 10, 14, GD.l);
      t.rect(9, 10, 10, 15, GD.d);
      t.row(15, 5, 9, GD.dd);
      t.clear(4, 9);
      t.clear(10, 9);
      t.clear(4, 15);
      t.clear(10, 15);
      t.oval(6, 11, 8, 13, GD.l); // the maker's badge, rubbed off
      t.set(7, 12, GD.hi);
      if (on) return whirl(t, 3, 11, 17, 24);
      beater(t, 7, 16, 24);
      dots(t, '6,18 8,18 6,22 8,22', ST.d); // the second one behind
    };
    add('hand-mixer-electric', {
      res: 3,
      w: 24,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 27],
      su: [27, 27],
      f(c, used) {
        stand(c, 24, 27, used ? 6 : 0, (t) => front(t, used));
      },
      s(c, used) {
        stand(c, 15, 27, used ? 6 : 0, (t) => side(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        const x1 = view === 'used' ? 23 : 20;
        dots(c, `5,19 3,16 2,21 6,23 4,24 ${x1},18 ${x1 + 2},16 ${x1 + 3},21 ${x1 + 1},23`, BAT); // spatters
        dots(c, `4,19 2,22 ${x1 + 1},18 ${x1 + 3},22 7,15`, hex('#b8ae88'));
      },
    });

    /* the food processor */
    const CAR = hex('#d8823a'),
      CARL = hex('#eca658'),
      CARD = hex('#a85c26');
    const bowl = (t, x0, x1, on) => {
      t.rect(x0, 9, x1, 23, GLC.m);
      t.rect(x0 + 1, 10, x1 - 4, 22, GLC.l);
      t.col(x0, 9, 23, GLC.hi);
      t.rect(x1 - 1, 9, x1, 23, GLC.d);
      t.row(23, x0, x1, GLC.d);
      t.rect(x0 - 1, 7, x1 + 1, 8, GLC.l); // the lid
      t.row(7, x0 - 1, x1 + 1, GLC.hi);
      t.row(8, x0 - 1, x1 + 1, GLC.d);
      const mx = (x0 + x1) >> 1;
      if (on) {
        t.rect(x0 + 1, 13, x1 - 1, 22, CAR); // carrot, whirling
        t.row(13, x0 + 3, x1 - 4, CARL);
        for (const y of [15, 18, 21]) t.row(y, x0 + 2 + (y % 4), x1 - 3 - (y % 3), CARL);
        for (const y of [16, 20]) t.row(y, x0 + 4, x1 - 2, CARD);
        t.col(x0 + 1, 13, 22, CARL);
        dots(t, `${x0 + 3},11 ${x0 + 7},10 ${x1 - 4},11 ${x1 - 7},12 ${mx},11`, CAR);
        return;
      }
      t.col(mx, 12, 22, WH.d); // the spindle and the blade
      t.col(mx - 1, 14, 22, WH.l);
      t.row(21, mx - 6, mx + 5, ST.m);
      t.row(20, mx - 6, mx - 2, ST.hi);
      t.row(22, mx + 1, mx + 5, ST.d);
      dots(t, `${x0 + 2},12 ${x0 + 3},13 ${x0 + 4},14 ${x1 - 5},17 ${x1 - 4},18 ${x0 + 3},19 ${x0 + 4},20`, GLC.hi); // scratches
      dots(t, `${x0 + 6},16 ${x0 + 7},16 ${x1 - 6},12 ${x1 - 7},13 ${x1 - 3},21`, GLC.m); // clouded
    };
    const tube = (t, x) => {
      t.rect(x, 2, x + 5, 6, GLC.m);
      t.col(x, 2, 6, GLC.hi);
      t.col(x + 5, 2, 6, GLC.d);
      t.rect(x + 1, 2, x + 4, 3, WH.l); // the pusher
      t.row(2, x + 1, x + 4, WH.hi);
      t.row(4, x + 1, x + 4, GLC.d);
    };
    const base = (t, x0, x1) => {
      t.rect(x0, 24, x1, 32, WH.m);
      t.row(24, x0, x1, WH.hi);
      t.col(x0, 25, 32, WH.l);
      t.row(32, x0, x1, WH.d);
      t.rect(x0 + 2, 33, x0 + 4, 33, BK.m);
      t.rect(x1 - 4, 33, x1 - 2, 33, BK.m);
    };
    const pFront = (t, on) => {
      tube(t, 5);
      bowl(t, 4, 22, on);
      base(t, 3, 23);
      for (const [i, x] of [6, 11, 16].entries()) {
        t.rect(x, 27, x + 3, 29, on && i === 1 ? SWO : BRN.m);
        t.row(27, x, x + 3, on && i === 1 ? hex('#f8c070') : BRN.hi);
        t.row(29, x, x + 3, on && i === 1 ? hex('#b05c20') : BRN.dd);
      }
      t.row(31, 6, 19, WH.d);
      dots(t, '21,26 5,30', CHIP);
    };
    const pSide = (t, on) => {
      tube(t, 9);
      t.rect(22, 11, 26, 12, WH.m); // the bowl's handle
      t.rect(25, 11, 26, 21, WH.m);
      t.rect(22, 20, 26, 21, WH.d);
      t.row(11, 22, 26, WH.hi);
      t.col(26, 12, 21, WH.d);
      bowl(t, 4, 21, on);
      base(t, 3, 22);
      for (const y of [27, 29]) t.row(y, 8, 17, WH.dd); // vents
      t.row(28, 8, 17, WH.l);
      flex(t, '23,30 24,31 25,32 26,33 27,33', WH.d, WH.dd);
    };
    const SWO = hex('#f08a30');
    add('food-processor-1980s', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 30,
      f(c, used) {
        pFront(c, used);
      },
      s(c, used) {
        pSide(c, used);
      },
    });

    /* the can opener */
    const TINR = pal('#d86050 #c04438 #a8322c #7c2420 #561a18');
    const tin = (c, x, y) => {
      c.rect(x, y, x + 8, y + 9, ST.m);
      c.row(y, x, x + 8, ST.hi);
      c.row(y + 1, x, x + 8, ST.d);
      c.rect(x, y + 2, x + 8, y + 7, TINR.m); // its label
      c.col(x, y + 2, y + 7, TINR.l);
      c.rect(x + 7, y + 2, x + 8, y + 7, TINR.d);
      c.rect(x + 2, y + 3, x + 5, y + 5, CR.l);
      dots(c, `${x + 3},${y + 4} ${x + 4},${y + 4}`, TINR.d);
      c.row(y + 6, x + 1, x + 6, hex('#d8b450'));
      c.row(y + 8, x, x + 8, ST.l);
      c.row(y + 9, x, x + 8, ST.d);
      c.line(x, y - 1, x + 8, y - 3, ST.hi); // the lid coming away
      c.line(x + 1, y - 1, x + 8, y - 2, ST.d);
    };
    const oFront = (t, on) => {
      t.rect(3, 5, 14, 23, CR.m);
      t.row(5, 4, 13, CR.hi);
      t.col(3, 6, 23, CR.l);
      t.rect(13, 6, 14, 23, CR.d);
      t.clear(3, 5);
      t.clear(14, 5);
      t.rect(2, 22, 15, 24, CR.d); // the foot
      t.row(22, 2, 15, CR.m);
      t.row(24, 2, 15, CR.dd);
      t.rect(5, 7, 12, 13, CR.d); // the works, set into the front
      t.row(7, 5, 12, CR.dd);
      t.rect(6, 2, 11, 5, CH.m); // the lever, coming at us
      t.row(2, 6, 11, CH.hi);
      t.col(6, 3, 5, CH.l);
      t.row(5, 6, 11, CH.d);
      t.oval(5, 8, 9, 12, C.rust); // the cutter wheel in its ring of rust
      t.oval(6, 9, 8, 11, ST.l);
      t.set(7, 10, BK.m);
      t.set(6, 9, ST.hi);
      t.rect(10, 8, 12, 9, BK.m); // the magnet arm
      t.rect(10, 10, 12, 11, IR.l);
      t.row(10, 10, 12, IR.hi);
      t.rect(6, 16, 11, 17, CH.m); // a blank plate
      t.row(16, 6, 11, CH.hi);
      for (const y of [19, 20]) t.row(y, 6, 11, y % 2 ? CR.dd : CR.hi);
      dots(t, '4,14 12,15 5,21', CHIP);
      dots(t, '4,8 4,9 9,13 8,14', GREASE);
    };
    const oSide = (t, on) => {
      t.rect(8, 5, 14, 23, CR.m);
      t.row(5, 9, 13, CR.hi);
      t.col(8, 6, 23, CR.l);
      t.rect(13, 6, 14, 23, CR.d);
      t.clear(8, 5);
      t.clear(14, 5);
      t.rect(6, 22, 15, 24, CR.d);
      t.row(22, 6, 15, CR.m);
      t.row(24, 6, 15, CR.dd);
      t.rect(2, on ? 5 : 3, 9, on ? 6 : 4, CH.m); // the lever, sticking out
      t.row(on ? 5 : 3, 2, 9, CH.hi);
      t.rect(2, on ? 5 : 3, 3, on ? 7 : 5, CH.l);
      t.rect(6, 8, 7, 11, C.rust); // the cutter
      t.col(6, 9, 10, ST.l);
      t.rect(5, 7, 7, 7, BK.m); // the magnet
      t.row(8, 4, 5, IR.l);
      for (const y of [10, 12, 14]) t.row(y, 10, 12, CR.dd);
      flex(t, '15,20 15,21', CR.dd, BK.m);
      dots(t, '9,17 11,19', CHIP);
    };
    add('can-opener-electric', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      su: [27, 27],
      f(c, used) {
        oFront(c, used);
        if (used) tin(c, 4, 12);
      },
      s(c, used) {
        stand(c, 18, 27, used ? 9 : 0, (t) => oSide(t, used));
        if (used) tin(c, 5, 10);
      },
    });
  }

  /* ---------- the slow cooker and the fryer ---------- */
  {
    const FLO = hex('#d07a34'),
      FLOD = hex('#a85a26'),
      LEAF = hex('#7a8a4c'),
      STEW = hex('#6a4028'),
      CROCK = hex('#6b4630');
    const flower = (t, x, y, big) => {
      dots(t, `${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, FLO);
      t.set(x, y, FLOD);
      if (big) dots(t, `${x - 1},${y - 1} ${x + 1},${y + 1}`, hex('#dc9a5c'));
      t.set(x + (big ? 2 : -1), y + (big ? 2 : 1), LEAF);
    };
    const cooker = (t, on, crack) => {
      const ly = crack ? -2 : 0;
      dome(t, 16, 5 + ly, 8 + ly, 11, GLC, 2.4); // the glass lid
      if (on) {
        for (let y = 6 + ly; y <= 8 + ly; y++)
          for (let x = 7; x <= 25; x++) if (t.get(x, y)) t.set(x, y, blend(STEW, GLC.m, y === 6 + ly ? 0.6 : (x + y) % 3 ? 0.3 : 0.45));
        dots(t, `9,${7 + ly} 13,${6 + ly} 18,${7 + ly} 22,${8 + ly} 15,${8 + ly}`, GLC.hi); // the wet running down inside
        dots(t, `9,${8 + ly} 18,${8 + ly}`, GLC.l);
      } else dots(t, `8,${7 + ly} 9,${6 + ly} 10,${6 + ly} 20,${7 + ly} 14,${7 + ly}`, GLC.hi);
      t.rect(14, 3 + ly, 18, 4 + ly, BK.m); // its knob
      t.row(2 + ly, 15, 17, BK.l);
      t.set(15, 2 + ly, BK.hi);
      if (crack) {
        t.rect(6, 7, 26, 8, STEW);
        t.row(7, 7, 25, hex('#8a5a34'));
        dots(t, '9,7 14,7 20,7', hex('#b07a40'));
      }
      t.row(9, 4, 28, CROCK); // the crock's lip
      t.row(9, 4, 12, hex('#8c6240'));
      lathe(
        t,
        16,
        [
          [10, 12.5],
          [18, 12.5],
          [20, 11.5],
        ],
        CR,
      );
      t.row(20, 5, 27, CR.dd);
      t.rect(2, 11, 3, 13, BK.m); // side handles
      t.set(2, 11, BK.hi);
      t.rect(29, 11, 30, 13, BK.m);
      flower(t, 8, 13, true);
      flower(t, 24, 14, true);
      flower(t, 11, 17, false);
      flower(t, 21, 18, false);
      flower(t, 6, 17, false);
      flower(t, 26, 11, false);
      dots(t, '9,16 23,17', LEAF);
      knob(t, 14, 13, BK, on, 5); // the dial
      dots(t, '13,12 19,12 12,15 20,15', CR.dd);
      t.rect(16, 19, 17, 19, on ? LAMP : LAMP0);
      dots(t, '5,19 27,16 12,11', CHIP);
      t.rect(7, 21, 9, 21, BK.m);
      t.rect(23, 21, 25, 21, BK.m);
    };
    add('slow-cooker-orange-flowers', {
      res: 3,
      w: 33,
      h: 24,
      need: 'side used sideUsed',
      su: [33, 39],
      f(c, used) {
        stand(c, 33, 24, 0, (t) => cooker(t, used, c.h > 24));
      },
      after(c, view) {
        if (view !== 'sideUsed') return;
        wisp(c, 9, c.h - 20, 12);
        wisp(c, 22, c.h - 20, 14, 3);
        puff(c, 10, c.h - 34, 2);
      },
    });

    /* the deep fat fryer */
    const OIL = hex('#c8962c'),
      OILL = hex('#e8c050'),
      FRY = pal('#f0d478 #e0b848 #c89a34 #9c7426 #6e501c');
    const fBody = (t, x0, x1, y) => {
      t.rect(x0, y, x1, y + 14, WH.m);
      t.col(x0, y, y + 13, WH.l);
      t.row(y, x0, x1, WH.l);
      t.rect(x1 - 1, y + 1, x1, y + 14, WH.d);
      t.row(y + 14, x0 + 1, x1 - 1, WH.d);
      t.clear(x0, y + 14);
      t.clear(x1, y + 14);
      t.rect(x0 + 2, y + 15, x0 + 4, y + 15, BK.m);
      t.rect(x1 - 4, y + 15, x1 - 2, y + 15, BK.m);
    };
    const fLid = (t, x0, x1) => {
      t.rect(x0, 5, x1, 8, WH.l);
      t.row(4, x0 + 2, x1 - 2, WH.hi);
      t.row(5, x0 + 1, x1 - 1, WH.hi);
      t.clear(x0, 5);
      t.clear(x1, 5);
      t.row(8, x0, x1, WH.dd); // where the lid meets the tub
    };
    const basket = (c, x0, x1, y) => {
      c.rect(x0, y, x1, y + 5, ST.d);
      for (let x = x0; x <= x1; x += 2) c.col(x, y, y + 5, ST.l);
      c.row(y, x0, x1, ST.hi);
      c.row(y + 3, x0, x1, ST.m);
      c.row(y + 5, x0, x1, ST.dd);
      for (let x = x0 + 1; x < x1; x += 3) {
        c.line(x, y - 1, x + 1, y - 3, FRY.l); // chips
        c.set(x + 2, y - 1, FRY.m);
        c.set(x + 1, y - 2, FRY.hi);
      }
      c.row(y - 1, x0 + 1, x1 - 1, FRY.d);
      for (let x = x0 + 2; x < x1; x += 5) c.set(x, y - 1, FRY.l);
      dots(c, `${x0 + 2},${y + 6} ${x0 + 2},${y + 7} ${x1 - 3},${y + 6} ${(x0 + x1) >> 1},${y + 6} ${(x0 + x1) >> 1},${y + 7}`, OILL); // dripping oil
    };
    const yFront = (t, on) => {
      fBody(t, 3, 29, 9);
      if (!on) {
        fLid(t, 3, 29);
        t.rect(10, 5, 22, 7, BK.d); // the window in the lid
        t.row(5, 10, 22, BK.dd);
        dots(t, '12,6 13,6 14,7', GLASS);
      }
      t.rect(13, 11, 19, 15, BK.m); // the basket handle, jutting at us
      t.row(11, 13, 19, BK.hi);
      t.rect(14, 12, 18, 14, BK.l);
      t.row(14, 14, 18, BK.m);
      t.col(19, 12, 15, BK.d);
      knob(t, 22, 16, BK, on, 5); // the dial, and the fingerprints round it
      dots(t, '21,15 27,16 21,21 27,20 24,22 28,18', GREASE);
      dots(t, '20,17 26,22 23,23', hex('#b89a64'));
      t.rect(6, 18, 7, 19, on ? LAMP : LAMP0);
      dots(t, '5,12 6,13 5,14 9,21 10,22 11,17', hex('#d8caa0')); // greasy runs
      dots(t, '8,16 9,22 27,11', WH.d);
    };
    const ySide = (t, on) => {
      fBody(t, 7, 28, 9);
      if (!on) {
        fLid(t, 7, 28);
        t.rect(27, 6, 29, 9, WH.d); // the hinge
        t.rect(2, 11, 4, 14, BK.m); // the handle, a stick at the front end
        t.row(11, 2, 4, BK.hi);
        t.rect(5, 12, 6, 13, BK.l);
      }
      for (const y of [13, 15, 17]) t.row(y, 14, 22, WH.dd);
      for (const y of [14, 16, 18]) t.row(y, 14, 22, WH.hi);
      dots(t, '9,12 10,13 9,14 11,20 24,21', hex('#d8caa0'));
      dots(t, '9,20 25,12', WH.d);
      flex(t, '29,20 29,21 29,22 29,23 29,24', WH.dd, BK.m);
    };
    add('deep-fat-fryer', {
      res: 3,
      w: 33,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 36],
      su: [33, 36],
      f(c, used) {
        const oy = stand(c, 33, 27, 0, (t) => yFront(t, used));
        if (!used) return;
        c.rect(4, oy - 6, 28, oy + 3, WH.m); // the lid up at the back
        c.row(oy - 6, 5, 27, WH.hi);
        c.clear(4, oy - 6);
        c.clear(28, oy - 6);
        c.col(4, oy - 5, oy + 3, WH.l);
        c.rect(6, oy - 4, 26, oy + 2, WH.d);
        c.rect(10, oy - 3, 22, oy, GLASSL);
        c.row(oy - 3, 10, 22, GLASS);
        dots(c, `12,${oy - 1} 13,${oy - 2}`, WH.hi);
        c.rect(4, oy + 4, 28, oy + 8, hex('#4a3a20')); // the tub open, the oil dark in it
        c.rect(5, oy + 7, 27, oy + 8, OIL);
        dots(c, `8,${oy + 7} 15,${oy + 8} 22,${oy + 7}`, OILL);
        basket(c, 8, 24, oy + 1);
      },
      s(c, used) {
        const oy = stand(c, 33, 27, 0, (t) => ySide(t, used));
        if (!used) return;
        c.poly(
          [
            [28, oy + 8],
            [25, oy + 8],
            [22, oy - 6],
            [25, oy - 7],
          ],
          WH.m,
        ); // the lid up on its hinge
        c.line(25, oy + 8, 22, oy - 6, WH.d);
        c.line(28, oy + 8, 25, oy - 7, WH.hi);
        c.row(oy + 8, 7, 24, hex('#4a3a20'));
        basket(c, 9, 20, oy);
        c.rect(2, oy + 2, 8, oy + 3, BK.m); // the handle holding it up
        c.row(oy + 2, 2, 8, BK.hi);
        c.rect(2, oy + 1, 4, oy + 4, BK.m);
        c.set(2, oy + 1, BK.hi);
      },
      after(c, view, used) {
        if (!used) return;
        const oy = c.h - 27;
        wisp(c, view === 'used' ? 30 : 14, oy - (view === 'used' ? 1 : 5), 6, 2);
        dots(c, view === 'used' ? `31,${oy + 4} 32,${oy + 2}` : `17,${oy - 6} 18,${oy - 8}`, STM2);
      },
    });
  }

  return done();
};
