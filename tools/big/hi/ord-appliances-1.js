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
      if ((i + ph) % 6 === 5) continue;
      const xx = x + Math.round(Math.sin((i + ph) / 2.3) * 1.7);
      c.set(xx, y - i, a);
      if (i < n - 2) c.set(xx + 1, y - i, b);
    }
  };
  /** A little cloud of steam. */
  const puff = (c, x, y, r, a = STM, b = STM2) => {
    c.oval(x - r, y - r + 1, x + r, y + r - 1, b);
    c.oval(x - r, y - r + 1, x + r - 1, y + r - 2, a);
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

  return done();
};
