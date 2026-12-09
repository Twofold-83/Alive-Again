/* Home & garden, part 1 — the lamp and the picture, the plant and the vase, cushions, the kitchen's pots, cutlery and
 * crockery, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  const pal = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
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
  /** A thread of steam rising from x, y0 up to y1 (drawn after the outline: it has none). */
  const STEAM = hex('#d9dcd4'),
    STEAM2 = hex('#a9b3b0');
  const steam = (c, x, y0, y1, lean = 1) => {
    for (let y = y0, i = 0; y >= y1; y--, i++) {
      const o = [0, 0, 1, 1, 1, 0, -1, -1][i % 8] * lean;
      c.set(x + o, y, i % 5 === 4 ? STEAM2 : STEAM);
      if (i % 4 < 2) c.set(x + o + 1, y, STEAM2);
    }
  };
  /** A leaf from its stalk x0, y0 to its tip x1, y1, wd pixels to either side at its widest; lit from the upper left. */
  const leaf = (c, x0, y0, x1, y1, wd, p) => {
    const dx = x1 - x0,
      dy = y1 - y0,
      len = Math.hypot(dx, dy),
      ux = dx / len,
      uy = dy / len;
    for (let y = Math.floor(Math.min(y0, y1) - wd); y <= Math.max(y0, y1) + wd; y++)
      for (let x = Math.floor(Math.min(x0, x1) - wd); x <= Math.max(x0, x1) + wd; x++) {
        const t = ((x - x0) * ux + (y - y0) * uy) / len,
          s = (x - x0) * -uy + (y - y0) * ux;
        if (t < 0 || t > 1) continue;
        const hw = t < 0.12 ? 0.5 : wd * Math.sin(Math.PI * Math.pow(t, 0.75)) + 0.3;
        if (Math.abs(s) > hw) continue;
        const up = s * -uy + s * ux < 0; // which side of the rib looks at the light
        c.set(x, y, Math.abs(s) < 0.5 ? (t > 0.85 ? p.hi : p.l) : up ? p.m : p.d);
      }
  };
  const BR = pal('#e0c878', '#c4a04c', '#9a7a34', '#6e5524', '#4a3818'), // brass
    WD = pal('#a8855c', '#8c6240', '#6b4630', '#4a2f22', '#2e1c14'), // wood
    ST = pal('#d4d7dc', '#aeb2ba', '#8b8e98', '#646672', '#44454f'), // steel
    IR = pal('#6c6c78', '#56565f', '#3e3e48', '#2c2c35', '#1c1b24'), // black iron, black plastic
    WH = pal('#f0ece0', '#e0dbcc', '#c6c0b0', '#a39d90', '#7d786e'), // white china, white linen
    LF = pal('#84a058', '#5f7e44', '#42603a', '#2e4835', '#1f3226'), // leaves
    TC = pal('#d08a5c', '#b56e44', '#96552f', '#6e3c22', '#4c2818'); // terracotta

  /* ---------- the living room and the bedroom ---------- */
  {
    const GRN = pal('#9cc79a', '#5f9468', '#3f7050', '#2b5038', '#1c3626'),
      LIT = pal('#d6efb4', '#9cc79a', '#6fa878', '#4a7c58', '#2f5a40'),
      GL1 = hex('#c2ae5c'),
      GL2 = hex('#e4d890'),
      GL3 = hex('#f2ecc0');
    /** A banker's lamp: a green glass trough on a brass stem. sw: half the shade's width. */
    const lamp = (c, cx, used, side) => {
      const b = c.h - 3,
        sw = side ? 6 : 11,
        bw = side ? 4 : 6,
        G = used ? LIT : GRN;
      if (used) {
        c.poly([[cx - sw, 10], [cx + sw, 10], [cx + sw + 3, b], [cx - sw - 3, b]], GL1); // the pool of light
        c.poly([[cx - sw + 3, 10], [cx + sw - 3, 10], [cx + sw - 1, b], [cx - sw + 1, b]], GL2);
        c.row(b, cx - sw, cx + sw, GL3);
        c.row(b - 1, cx - bw - 2, cx + bw + 2, GL3);
      }
      c.rect(cx - bw, b - 2, cx + bw, b, BR.m); // the foot, in two steps
      c.row(b - 2, cx - bw, cx + bw, BR.l);
      c.row(b - 2, cx - bw + 1, cx - 1, BR.hi);
      c.row(b, cx - bw, cx + bw, BR.d);
      c.col(cx + bw, b - 1, b, BR.dd);
      c.rect(cx - bw + 2, b - 4, cx + bw - 2, b - 3, BR.m);
      c.row(b - 4, cx - bw + 2, cx + bw - 3, BR.l);
      c.col(cx + bw - 2, b - 4, b - 3, BR.d);
      c.rect(cx - 1, 10, cx + 1, b - 5, BR.m); // the stem
      c.col(cx - 1, 10, b - 5, BR.l);
      c.col(cx + 1, 10, b - 5, BR.d);
      c.rect(cx - 2, 15, cx + 2, 16, BR.m); // a turned knob on it
      c.row(15, cx - 2, cx, BR.hi);
      c.row(16, cx - 1, cx + 2, BR.d);
      c.row(b - 5, cx - 2, cx + 2, BR.d);
      if (side) {
        c.rect(cx - sw, 4, cx + sw, 8, G.m); // the shade, end on: a half-round cap
        c.row(3, cx - sw + 1, cx + sw - 1, G.m);
        c.row(2, cx - sw + 3, cx + sw - 3, G.l);
        c.row(3, cx - sw + 1, cx - 1, G.l);
        c.col(cx - sw, 4, 8, G.l);
        c.col(cx - sw + 1, 4, 6, G.hi);
        c.rect(cx + sw - 2, 4, cx + sw, 8, G.d);
        c.col(cx + sw, 5, 8, G.dd);
        c.row(8, cx - sw + 1, cx + sw - 1, G.d);
        c.rect(cx - 1, 5, cx, 6, BR.l); // the screw it tilts on
        c.set(cx, 6, BR.d);
      } else {
        c.rect(cx - sw, 6, cx + sw, 8, G.m); // the shade: a long trough of green glass
        c.rect(cx - sw + 1, 4, cx + sw - 1, 5, G.m);
        c.row(3, cx - sw + 2, cx + sw - 2, G.l);
        c.row(2, cx - sw + 4, cx + sw - 4, G.l);
        c.row(2, cx - sw + 5, cx - 2, G.hi);
        c.row(4, cx - sw + 1, cx + 3, G.l);
        c.rect(cx - sw + 3, 4, cx - sw + 5, 5, G.hi); // a glint along the glass
        c.set(cx - sw + 7, 4, G.hi);
        c.row(8, cx - sw, cx + sw, G.d);
        c.rect(cx + sw - 3, 5, cx + sw, 8, G.d);
        c.col(cx + sw, 6, 8, G.dd);
        c.row(8, cx + sw - 5, cx + sw, G.dd);
        c.col(cx - sw, 6, 8, G.l);
      }
      c.row(9, cx - sw, cx + sw, used ? GL3 : BR.m); // the brass lip under the glass
      if (!used) {
        c.row(9, cx - sw, cx - 2, BR.l);
        c.row(9, cx + sw - 3, cx + sw, BR.d);
      }
    };
    add('table-lamp', {
      res: 3,
      w: 27,
      h: 27,
      need: 'side used sideUsed',
      sw: 18,
      u: [33, 27],
      su: [24, 27],
      f: (c, used) => lamp(c, used ? 16 : 13, used, false),
      s: (c, used) => lamp(c, used ? 11 : 8, used, true),
      after(c, view, used) {
        if (view !== 'front' && view !== 'used') return;
        const x = used ? 23 : 20;
        for (let y = 10; y <= 15; y++) c.set(x, y, y % 2 ? BR.l : BR.d); // the pull chain
        c.rect(x, 16, x, 17, BR.hi);
      },
    });

    const MAT = hex('#cfc6ac'),
      SEP = pal('#d6c29a', '#b8a47c', '#94825e', '#6a5a42', '#3e342a'),
      CRK = hex('#e6eae2');
    add('photo-frame', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      su: [18, 24],
      f(c, used) {
        c.rect(2, 2, 27, 21, WD.m); // the moulding
        c.row(2, 2, 27, WD.l);
        c.col(2, 2, 21, WD.l);
        c.row(2, 3, 12, WD.hi);
        c.row(21, 2, 27, WD.dd);
        c.col(27, 3, 21, WD.dd);
        c.frame(4, 4, 25, 19, WD.d);
        c.row(19, 5, 25, WD.l);
        c.col(25, 5, 19, WD.l);
        dots(c, '2,2 27,2 2,21 27,21', WD.d); // mitred corners
        dots(c, '3,3 26,3 3,20 26,20', WD.d);
        c.rect(5, 5, 24, 18, MAT); // the mount
        c.row(5, 5, 24, hex('#a8a08a'));
        c.col(5, 5, 18, hex('#a8a08a'));
        c.rect(7, 7, 22, 16, SEP.m); // the portrait, gone brown
        c.rect(7, 7, 22, 9, SEP.l);
        c.row(16, 7, 22, SEP.d);
        c.rect(8, 12, 12, 16, SEP.dd); // father
        c.rect(9, 8, 11, 10, SEP.hi);
        c.row(8, 9, 11, SEP.dd);
        c.set(10, 11, SEP.hi);
        dots(c, '9,9 11,9', SEP.d);
        c.set(10, 12, MAT);
        c.rect(16, 12, 21, 16, SEP.d); // mother
        c.rect(17, 9, 19, 11, SEP.hi);
        c.rect(16, 8, 20, 8, SEP.dd);
        c.col(16, 9, 11, SEP.dd);
        c.col(20, 9, 11, SEP.dd);
        dots(c, '17,10 19,10', SEP.d);
        c.row(12, 17, 19, SEP.l);
        c.rect(13, 14, 15, 16, SEP.hi); // the child between them
        c.rect(13, 11, 14, 12, SEP.hi);
        c.row(10, 13, 14, SEP.d);
        c.set(15, 16, SEP.l);
        if (!used) {
          dots(c, '8,7 9,7 7,8 7,9 20,15 21,14 22,13', blend(SEP.hi, CRK, 0.5)); // light on the glass
          return;
        }
        c.line(16, 11, 7, 8, CRK); // the glass cracked: a star from one blow
        c.line(16, 11, 22, 7, CRK);
        c.line(16, 11, 10, 16, CRK);
        c.line(16, 11, 22, 15, CRK);
        c.line(16, 11, 18, 16, CRK);
        c.line(16, 11, 14, 7, CRK);
        dots(c, '16,11 17,11 16,12 15,10', SEP.dd);
        dots(c, '12,9 20,9 12,15 19,14', SEP.dd);
        dots(c, '6,8 23,6 9,17 23,16', CRK);
      },
      s(c, used) {
        const b = c.h - 3;
        for (let y = 8; y <= b; y++) {
          const x = Math.round(5 - ((y - 8) * 3) / (b - 8)); // the strut at the back
          c.set(x, y, WD.m);
          c.set(x + 1, y, WD.d);
        }
        for (let y = 2; y <= b; y++) {
          const x = y < 9 ? 5 : y < 16 ? 6 : 7; // the frame, edge on, leaning back
          c.set(x, y, hex('#4a4038')); // the backing card
          c.set(x + 1, y, WD.l);
          c.set(x + 2, y, WD.m);
          c.set(x + 3, y, y > 4 && y < b - 2 ? (used && y > 8 && y < 14 ? SEP.dd : C.glassLight) : WD.d);
        }
        dots(c, '6,2 7,2', WD.hi);
        dots(c, '8,21 9,21 10,21', WD.dd);
        if (used) {
          dots(c, '9,9 10,13', CRK);
          dots(c, '12,21 13,21 13,20 15,21 12,19', C.glassLight); // splinters on the floor
          dots(c, '14,21 12,20', C.glass);
        }
      },
    });

    add('houseplant', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      f(c, used) {
        const b = c.h - 3,
          back = { hi: LF.l, l: LF.m, m: LF.d, d: LF.dd, dd: LF.dd };
        if (!used) {
          for (const [x, y, w] of [[16, 2, 3], [8, 4, 3], [24, 4, 3], [3, 10, 2.5], [29, 10, 2.5]]) leaf(c, 16, 21, x, y, w, back);
          for (const [x, y, w] of [[12, 3, 3], [20, 3, 3], [5, 6, 3], [27, 7, 3], [2, 15, 2.5], [30, 15, 2.5]]) leaf(c, 16, 21, x, y, w, LF);
          for (const [x, y, w] of [[10, 9, 3], [22, 9, 3], [16, 7, 3], [5, 19, 2.5], [27, 19, 2.5]]) leaf(c, 16, 22, x, y, w, LF);
          lathe(c, 16, [[21, 7.5], [23, 7.5]], TC); // the pot's rim
          c.row(21, 9, 15, TC.hi);
          lathe(c, 16, [[24, 6.3], [29, 5]], TC);
          c.row(24, 10, 22, TC.dd); // the rim's shadow
          c.col(12, 25, 28, TC.hi);
          lathe(c, 16, [[b - 1, 7], [b, 6.5]], TC); // the saucer
          c.row(b - 1, 9, 14, TC.hi);
          c.row(b, 10, 22, TC.dd);
          dots(c, '19,26 20,27 15,27', TC.d); // a chip, a water mark
          return;
        }
        /* knocked over: the pot on its side, the earth out of it */
        for (const [x, y, w] of [[20, 9, 3], [27, 11, 3], [30, 18, 3]]) leaf(c, 12, 24, x, y, w, back);
        for (const [x, y, w] of [[15, 12, 2.5], [24, 8, 3], [30, 13, 3], [30, 23, 3], [28, 29, 2.5]]) leaf(c, 12, 24, x, y, w, LF);
        for (const [x, y, w] of [[23, 15, 3], [27, 20, 3], [24, 26, 3]]) leaf(c, 12, 25, x, y, w, LF);
        const P2 = (y, r) => (y - 24.5) / r,
          colr = (x0, x1, r, top) => {
            for (let x = x0; x <= x1; x++)
              for (let y = Math.ceil(24.5 - r); y <= Math.floor(24.5 + r); y++) c.set(x, y, top && y === Math.ceil(24.5 - r) ? TC.hi : tone(TC, P2(y, r)));
          };
        for (let x = 2; x <= 8; x++) colr(x, x, 4 + ((x - 2) * 1.3) / 6, x > 2);
        colr(9, 11, 6, true);
        c.col(9, 19, 30, TC.d);
        c.col(11, 20, 29, TC.d);
        c.col(2, 21, 28, TC.d);
        c.poly([[11, 27], [15, 26], [22, 29], [24, b], [9, b]], C.earth); // the earth
        dots(c, '13,28 17,28 20,29 12,30 22,30', lite(C.earth));
        dots(c, '15,29 18,30 11,29 14,27', dark(C.earth));
        dots(c, '26,30 28,30', C.earth);
      },
    });

    const VS = pal('#d2e2e2', '#9ebcc2', '#6f93a0', '#4d6f7e', '#34505e'),
      RD = pal('#de7c6c', '#c9544a', '#a8342c', '#7a2020', '#521616'),
      PT = pal('#f4f0e2', '#e6e0d0', '#cbc4b2', '#a29c8c', '#7c766a'),
      BRN = pal('#a8805c', '#8a6244', '#6b4630', '#4a2f22', '#2e1c14');
    const bloom = (c, x, y, p, eye = C.gold) => {
      art(c, x - 2, y - 2, ['.lml.', 'lhlmm', 'mlemd', 'mmmdd', '.mdd.'], { h: p.hi, l: p.l, m: p.m, d: p.d, e: eye });
    };
    add('vase-flowers', {
      res: 3,
      w: 27,
      h: 27,
      need: 'side used sideUsed',
      u: [27, 30],
      f(c, used) {
        if (used) {
          c.oval(4, 23, 24, 27, C.water); // the water run out of it
          c.row(27, 8, 20, dark(C.water));
          dots(c, '7,25 8,25 9,24 19,26 20,26 15,25', C.glass);
          dots(c, '10,25 11,25', C.glassLight);
          c.rect(2, 26, 3, 27, RD.m); // fallen petals
          c.set(2, 26, RD.l);
          dots(c, '22,25 23,25', RD.m);
          dots(c, '12,26', PT.l);
        }
        const st = LF.m;
        if (!used) {
          c.line(13, 13, 7, 7, st); // the stems
          c.line(13, 13, 13, 6, st);
          c.line(14, 13, 19, 8, st);
          c.line(12, 13, 10, 10, LF.d);
          leaf(c, 11, 11, 7, 12, 1.2, LF);
          leaf(c, 15, 11, 20, 12, 1.2, LF);
          leaf(c, 13, 9, 16, 6, 1, LF);
          bloom(c, 7, 6, RD);
          bloom(c, 19, 7, RD);
          bloom(c, 13, 4, PT);
          art(c, 9, 9, ['.r.', 'rrd'], { r: RD.l, d: RD.d }); // a bud
        } else {
          c.line(13, 13, 8, 8, LF.d); // the stems gone limp
          c.line(8, 8, 5, 9, LF.d);
          c.line(5, 9, 4, 11, LF.d);
          c.line(13, 13, 13, 6, LF.d);
          c.line(14, 13, 19, 9, LF.d);
          c.line(19, 9, 22, 10, LF.d);
          c.line(22, 10, 23, 12, LF.d);
          leaf(c, 11, 11, 8, 14, 1, { ...LF, m: LF.d, l: LF.m });
          leaf(c, 15, 11, 18, 14, 1, { ...LF, m: LF.d, l: LF.m });
          bloom(c, 4, 13, { hi: RD.m, l: RD.m, m: RD.d, d: RD.dd }, BRN.m);
          bloom(c, 23, 14, { hi: RD.m, l: RD.m, m: RD.d, d: RD.dd }, BRN.m);
          art(c, 11, 3, ['.ll.', 'lemd', '.md.'], { l: PT.m, m: PT.d, d: PT.dd, e: BRN.m });
        }
        lathe(c, 13, [[13, 3.5], [14, 3], [15, 2.6], [16, 3], [18, 6.2], [21, 6.6], [23, 5], [24, 4]], VS); // the vase
        c.row(13, 10, 16, VS.l);
        c.row(13, 10, 12, VS.hi);
        c.col(9, 18, 21, VS.hi);
        c.set(10, 17, VS.hi);
        c.row(24, 10, 16, VS.dd);
        c.row(19, 8, 18, blend(VS.m, VS.d, 0.5)); // a painted band
        dots(c, '8,19 9,19 10,19', VS.l);
        if (used) {
          dots(c, '15,16 15,17 16,18 15,19 16,20 17,21 16,22 16,23', VS.dd); // the crack
          dots(c, '14,17 17,19 15,21', VS.dd);
          dots(c, '17,22 17,23 16,24', C.glassLight); // a last trickle
        }
      },
    });

    const WN = pal('#b25468', '#8f3447', '#6b2332', '#4c1824', '#34101a');
    /** A plump cushion between x0 and x1, buttoned in the middle; sat on: the top sunk in. */
    const cushion = (c, x0, x1, used) => {
      const y0 = 2,
        y1 = c.h - 3,
        cx = (x0 + x1) >> 1,
        cy = (y0 + y1) >> 1,
        dent = (x) => (used ? Math.round(3.4 * Math.exp(-(((x - cx - 0.5) / ((x1 - x0) * 0.24)) ** 2))) : 0);
      for (let x = x0; x <= x1; x++) {
        const e = Math.min(x - x0, x1 - x), // the edges bow in between the corners
          top = y0 + (e > 2 ? 1 : 0) + dent(x) + (e === 0 ? 1 : 0),
          bot = y1 - (e > 2 ? 1 : 0) - (e === 0 ? 1 : 0);
        for (let y = top; y <= bot; y++) {
          if ((e === 0 && y > y0 + 3 && y < y1 - 3) || 0) continue;
          const v = (y - top) / (bot - top),
            h = (x - x0) / (x1 - x0);
          c.set(x, y, v + h * 0.5 < 0.32 ? WN.l : v > 0.82 || h > 0.9 ? WN.d : WN.m);
        }
        c.set(x, top, dent(x) ? WN.d : WN.l); // the piping
        if (dent(x) > 1) c.set(x, top + 1, WN.dd);
        c.set(x, bot, WN.dd);
      }
      c.col(x0 + 1, y0 + 3, y1 - 3, WN.l);
      c.col(x1 - 1, y0 + 3, y1 - 3, WN.dd);
      dots(c, `${x0 + 4},${y0 + 3} ${x0 + 5},${y0 + 3} ${x0 + 3},${y0 + 4} ${x0 + 3},${y0 + 5}`, WN.hi); // the sheen
      c.rect(cx, cy, cx + 1, cy + 1, C.gold); // the button
      c.set(cx, cy, BR.hi);
      c.set(cx + 1, cy + 1, BR.d);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = sx < 0 ? cx - 1 : cx + 2,
          by = sy < 0 ? cy - 1 : cy + 2;
        c.set(bx, by, WN.dd); // the pleats pulled to it
        c.set(bx + sx, by + sy, WN.d);
        if (x1 - x0 > 18) c.set(bx + sx * 2, by + sy * 2, WN.d);
        c.set(bx + sx, by + sy - 1, sy < 0 ? WN.l : WN.m);
      }
      dots(c, `${x0 + 1},${y0 + 1} ${x1 - 1},${y0 + 1}`, WN.l); // tufted corners
      dots(c, `${x0 + 1},${y1 - 1} ${x1 - 1},${y1 - 1}`, WN.d);
    };
    add('cushion', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      f: (c, used) => cushion(c, 2, 27, used),
      s: (c, used) => cushion(c, 2, 15, used),
    });

    /** A white pillow lying down between x0 and x1; slept on: the hollow of a head in it. */
    const pillow = (c, x0, x1, used) => {
      const cx = (x0 + x1) / 2,
        hw = (x1 - x0) / 2 + 0.5,
        mid = (c.h - 1) / 2,
        full = mid - 2;
      for (let x = x0; x <= x1; x++) {
        const t = Math.abs(x - cx) / hw,
          hh = 1.6 + (full - 1.6) * Math.sqrt(1 - t ** 2.6),
          dent = used ? Math.round(3 * Math.exp(-(((x - cx) / (hw * 0.36)) ** 2))) : 0,
          top = Math.round(mid - hh) + dent,
          bot = Math.round(mid + hh);
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / (bot - top || 1);
          c.set(x, y, v < 0.14 ? WH.hi : v < 0.5 ? WH.l : v < 0.8 ? WH.m : WH.d);
        }
        if (dent > 1) {
          c.set(x, top, x < cx ? WH.d : WH.l); // the hollow: its near wall in shadow
          c.set(x, top + 1, x < cx ? WH.m : WH.hi);
        }
        if (x - x0 > hw * 1.3) for (let y = top + 1; y <= bot; y++) if ((y - top) / (bot - top || 1) < 0.5) c.set(x, y, WH.m);
      }
      c.col(x0 + 1, mid - 1, mid + 1, WH.d); // the seams at the ends
      c.col(x1 - 1, mid - 2, mid + 1, WH.d);
      dots(c, `${x0},${mid - 2} ${x0},${mid + 2}`, WH.m); // the corners' ears
      dots(c, `${x1},${mid - 2} ${x1},${mid + 2}`, WH.d);
      const q = Math.round(hw / 2);
      dots(c, `${x0 + q - 1},${mid + 1} ${x0 + q},${mid + 2} ${x0 + q + 1},${mid + 2}`, WH.d); // creases
      dots(c, `${x1 - q},${mid} ${x1 - q + 1},${mid + 1}`, WH.d);
      dots(c, `${x0 + 3},${mid - 1} ${x0 + 4},${mid - 2}`, WH.hi);
      if (used) dots(c, `${Math.round(cx) - 3},${mid + 1} ${Math.round(cx) - 2},${mid + 2} ${Math.round(cx) + 2},${mid + 1} ${Math.round(cx)},${mid}`, WH.d);
    };
    add('pillow', {
      res: 3,
      w: 33,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      f: (c, used) => pillow(c, 2, 30, used),
      s: (c, used) => pillow(c, 2, 18, used),
    });
  }

  /* ---------- the kitchen: things that plug in, things on the stove ---------- */
  {
    const SW = pal('#dcc680', '#c2a95e', '#a8904e', '#806a36', '#564622'),
      NV = pal('#5a6690', '#3e4870', '#28304e', '#1c2238', '#121626'),
      WN = pal('#b25468', '#8f3447', '#6b2332', '#4c1824', '#34101a'),
      TS = pal('#e0b878', '#c8964e', '#a87436', '#7c5226', '#553618');
    /** A wicker basket between x0 and x1, heaped with washing; used: emptied. */
    const basket = (c, x0, x1, used) => {
      const b = c.h - 3,
        w = x1 - x0,
        cx = (x0 + x1) >> 1;
      c.row(7, x0 + 3, x1 - 3, SW.d); // the far rim, the dark inside
      c.rect(x0 + 1, 8, x1 - 1, 9, hex('#3e3218'));
      for (let x = x0 + 3; x < x1 - 2; x += 4) c.set(x, 8, hex('#5a4a26'));
      for (let y = 13; y <= b; y++) {
        const inset = y === b ? 3 : y > 20 ? 2 : 1,
          band = (y - 13) >> 1;
        for (let x = x0 + inset; x <= x1 - inset; x++) {
          const k = (x - x0 + (band % 2) * 2) % 4,
            top = (y - 13) % 2 === 0,
            far = x > x1 - w * 0.28;
          let t = k === 0 ? SW.d : k === 3 ? SW.m : top ? SW.l : SW.m;
          if (far) t = t === SW.l ? SW.m : t === SW.m ? SW.d : SW.dd;
          else if (x < x0 + w * 0.2 && t === SW.l && top) t = SW.hi;
          c.set(x, y, t);
        }
      }
      c.rect(x0 + 2, b - 1, x1 - 2, b - 1, SW.d); // the foot
      c.row(b, x0 + 3, x1 - 3, SW.dd);
      c.rect(x0, 10, x1, 12, SW.m); // the rim: a twisted rope of cane
      for (let x = x0; x <= x1; x++) {
        c.set(x, 10, (x - x0) % 3 === 0 ? SW.l : SW.hi);
        c.set(x, 11, (x - x0) % 3 === 1 ? SW.d : SW.l);
        c.set(x, 12, (x - x0) % 3 === 2 ? SW.dd : SW.d);
      }
      c.rect(x1 - 3, 10, x1, 12, SW.d);
      c.row(12, x1 - 3, x1, SW.dd);
      c.rect(cx - 3, 15, cx + 3, 16, hex('#3e3218')); // the hand hole
      c.row(17, cx - 3, cx + 3, SW.hi);
      c.row(14, cx - 3, cx + 3, SW.d);
      if (used) return;
      const a = x0 + 1,
        m1 = Math.round(x0 + w * 0.36),
        m2 = Math.round(x0 + w * 0.66);
      c.oval(m1 - 3, 2, m2 + 2, 12, NV.m); // a navy jersey on top
      c.oval(m1 - 1, 2, m2 - 3, 6, NV.l);
      c.row(3, m1 + 2, m2 - 5, NV.hi);
      c.oval(a, 4, m1 + 1, 13, WH.l); // a white shirt
      c.oval(a + 1, 4, m1 - 3, 7, WH.hi);
      c.line(a + 3, 9, m1 - 2, 7, WH.d);
      c.line(a + 2, 10, a + 5, 11, WH.m);
      c.set(m1 - 1, 8, WH.d);
      c.oval(m2 - 2, 4, x1 - 1, 13, WN.m); // something wine red
      c.oval(m2, 4, x1 - 5, 7, WN.l);
      c.line(m2 + 1, 9, x1 - 3, 8, WN.d);
      c.col(x1 - 1, 8, 10, WN.d);
      c.rect(x0, 10, x1, 12, SW.m); // the rim again, in front of the heap
      for (let x = x0; x <= x1; x++) {
        c.set(x, 10, (x - x0) % 3 === 0 ? SW.l : SW.hi);
        c.set(x, 11, (x - x0) % 3 === 1 ? SW.d : SW.l);
        c.set(x, 12, (x - x0) % 3 === 2 ? SW.dd : SW.d);
      }
      c.rect(x1 - 3, 10, x1, 12, SW.d);
      c.row(12, x1 - 3, x1, SW.dd);
      c.rect(m1 + 1, 8, m1 + 4, 17, NV.m); // a sleeve hanging out over the rim
      c.col(m1 + 1, 8, 17, NV.l);
      c.col(m1 + 4, 9, 17, NV.d);
      c.rect(m1 + 1, 18, m1 + 4, 19, NV.l);
      c.row(19, m1 + 1, m1 + 4, NV.d);
      c.rect(a + 2, 9, a + 5, 11, WH.l); // a cuff over the edge
      c.row(11, a + 2, a + 5, WH.d);
    };
    add('laundry-basket', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      f: (c, used) => basket(c, 2, 33, used),
      s: (c, used) => basket(c, 2, 24, used),
    });

    const slice = (c, x0, x1) => {
      c.rect(x0, 3, x1, 7, TS.l); // a slice of toast, its crust
      c.row(2, x0 + 1, x1 - 1, TS.d);
      c.col(x0, 3, 7, TS.m);
      c.col(x1, 3, 7, TS.dd);
      c.row(3, x0 + 1, x1 - 1, TS.m);
      dots(c, `${x0 + 2},4 ${x0 + 3},5`, TS.hi);
      dots(c, `${x1 - 2},5 ${x0 + 4},6 ${x1 - 3},4`, TS.m);
    };
    const toaster = (c, used, side) => {
      const x0 = 2,
        x1 = side ? 17 : 30;
      if (!used) {
        if (side) {
          c.rect(8, 3, 11, 7, TS.d); // a slice edge on
          c.row(2, 9, 10, TS.d);
          c.col(8, 3, 7, TS.m);
          c.col(11, 3, 7, TS.dd);
        } else {
          slice(c, 6, 13);
          slice(c, 17, 24);
        }
      }
      c.rect(x0, 9, x1, 18, ST.m); // the shell
      c.row(8, x0 + 1, x1 - 1, ST.l);
      c.row(7, x0 + 2, x1 - 2, ST.l);
      c.row(7, x0 + 3, x0 + (side ? 6 : 12), ST.hi);
      c.row(9, x0, x1, ST.l);
      c.col(x0, 9, 15, ST.l);
      c.col(x0 + 2, 10, 14, ST.hi); // a streak of light down the steel
      c.col(x0 + 3, 10, 12, ST.hi);
      c.rect(x1 - 2, 9, x1, 15, ST.d);
      c.col(x1, 10, 15, ST.dd);
      c.row(13, x0 + 5, x1 - (side ? 4 : 8), ST.d); // a pressed line
      c.row(14, x0 + 5, x1 - (side ? 4 : 8), ST.l);
      if (side) c.row(7, 7, 12, IR.dd);
      else {
        c.row(7, 5, 14, IR.dd); // the slots
        c.row(7, 16, 25, IR.dd);
        c.col(27, 10, 14, IR.dd); // the lever in its slot, sprung up
        c.rect(26, 9, 28, 10, IR.m);
        c.row(9, 26, 27, IR.hi);
        c.rect(6, 11, 7, 12, IR.d); // the browning dial
        c.set(6, 11, C.red);
      }
      c.rect(x0, 16, x1, 18, IR.m); // the black skirt
      c.row(16, x0, x1 - 3, IR.l);
      c.row(18, x0, x1, IR.dd);
      c.col(x1, 16, 18, IR.dd);
      c.rect(x0 + 1, 19, x0 + 4, 21, IR.d); // feet
      c.rect(x1 - 4, 19, x1 - 1, 21, IR.d);
      c.col(x0 + 1, 19, 21, IR.m);
      c.col(x1 - 4, 19, 21, IR.m);
      if (side) {
        c.rect(18, 10, 20, 11, IR.m); // the lever, sticking out
        c.row(10, 18, 20, IR.hi);
      }
      if (used) {
        if (side) dots(c, '8,21 9,21 11,20 11,21', TS.m);
        else dots(c, '9,21 10,21 11,21 13,20 13,21 16,21 19,21 20,21 20,20', TS.m); // crumbs
        dots(c, side ? '9,21' : '10,21 19,21', TS.l);
      }
    };
    add('toaster', {
      res: 3,
      w: 33,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      f: (c, used) => toaster(c, used, false),
      s: (c, used) => toaster(c, used, true),
    });

    /** A steel kettle on a black base. front: seen spout on. oy: pushed down, to leave room for the steam. */
    const kettle = (c, oy, front) => {
      const cx = front ? 12 : 15,
        Y = (y) => y + oy;
      if (!front) {
        c.rect(2, Y(9), 3, Y(18), IR.m); // the handle
        c.col(2, Y(9), Y(18), IR.l);
        c.rect(3, Y(7), 8, Y(8), IR.m);
        c.row(Y(7), 3, 8, IR.l);
        c.rect(3, Y(19), 6, Y(20), IR.m);
        c.row(Y(20), 3, 6, IR.dd);
        c.poly([[23, Y(13)], [23, Y(9)], [25, Y(5)], [27, Y(5)], [27, Y(7)], [25, Y(13)]], ST.m); // the spout
        c.line(23, Y(9), 25, Y(5), ST.l);
        c.line(25, Y(13), 27, Y(7), ST.d);
        c.row(Y(5), 25, 27, ST.hi);
      }
      lathe(c, cx, [[Y(5), 4.5], [Y(7), 7.4], [Y(10), 9], [Y(14), 9.6], [Y(21), 9.6]], ST); // the body
      lathe(c, cx, [[Y(3), 2.6], [Y(4), 4.6]], { ...ST, m: ST.l, l: ST.hi }); // the lid
      c.row(Y(5), cx - 4, cx + 4, ST.d);
      c.rect(cx - 1, Y(2), cx + 1, Y(2), IR.m); // its knob
      c.set(cx - 1, Y(2), IR.hi);
      c.col(cx - 6, Y(9), Y(17), ST.hi); // the shine
      c.col(cx - 5, Y(10), Y(13), ST.hi);
      c.set(cx - 4, Y(8), ST.hi);
      c.row(Y(19), cx - 9, cx + 9, ST.d);
      c.row(Y(20), cx - 9, cx + 4, ST.l);
      lathe(c, cx, [[Y(22), 9.6], [Y(24), 9.6]], IR); // the base
      c.row(Y(22), cx - 9, cx + 2, IR.hi);
      c.row(Y(24), cx - 9, cx + 9, IR.dd);
      if (front) {
        c.poly([[cx - 2, Y(8)], [cx + 1, Y(8)], [cx + 2, Y(13)], [cx - 3, Y(13)]], ST.l); // the spout, mouth on
        c.col(cx + 2, Y(10), Y(13), ST.d);
        c.row(Y(14), cx - 3, cx + 2, ST.d);
        c.rect(cx - 1, Y(8), cx, Y(9), IR.dd);
        c.set(cx - 3, Y(13), ST.hi);
        c.set(cx + 5, Y(23), C.red); // the little lamp
      } else {
        dots(c, `8,${Y(8)} 6,${Y(19)}`, ST.dd); // where the handle is riveted on
        c.set(cx + 6, Y(23), C.red);
      }
    };
    add('kettle', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      u: [30, 36],
      su: [24, 36],
      f: (c, used) => kettle(c, used ? 9 : 0, false),
      s: (c, used) => kettle(c, used ? 9 : 0, true),
      after(c, view) {
        if (view === 'used') steam(c, 26, 11, 1);
        if (view === 'sideUsed') steam(c, 11, 15, 1);
      },
    });

    const SM = pal('#eab4b0', '#d48c8c', '#b86a70', '#8e4c56', '#64343e'),
      GLS = pal('#dcecec', '#b4cdd0', '#8fb0b8', '#6a8e9a', '#4c6c7a'); // glass
    add('blender', {
      res: 3,
      w: 24,
      h: 33,
      need: 'side used sideUsed',
      f(c, used) {
        const b = c.h - 3,
          cx = 11.5,
          R = (y) => 7 - ((y - 5) * 2) / 14;
        c.rect(20, 8, 21, 15, IR.m); // the jug's handle
        c.col(20, 9, 14, IR.l);
        c.rect(18, 8, 19, 9, IR.m);
        c.rect(17, 14, 19, 15, IR.m);
        c.row(8, 18, 21, IR.l);
        for (let y = 5; y <= 19; y++) {
          const r = R(y),
            xa = Math.ceil(cx - r),
            xb = Math.floor(cx + r);
          c.row(y, xa, xb, C.glass); // the jug: thick glass
          if (!used && y >= 8) for (let x = xa + 1; x <= xb - 1; x++) c.set(x, y, tone(SM, (x - cx) / r)); // the smoothie
          if (used && y >= 16) for (let x = xa + 1; x <= xb - 1; x++) c.set(x, y, y === 16 ? SM.l : tone(SM, (x - cx) / r)); // the dregs
          c.set(xa, y, GLS.l);
          c.set(xb, y, GLS.d);
        }
        c.row(5, 5, 18, GLS.hi); // the rim and its lip
        c.set(4, 5, GLS.l);
        if (!used) {
          c.row(8, 6, 16, SM.hi); // froth on top
          c.row(6, 6, 17, GLS.m);
          c.row(7, 6, 17, GLS.m);
          dots(c, '8,9 12,9 15,10 10,8', SM.l);
        } else {
          c.rect(6, 6, 17, 7, GLS.d);
          dots(c, '7,9 7,10 7,12 8,14 15,11 14,13 15,14', SM.l); // what clung to the glass
          dots(c, '9,15 13,15', SM.m);
        }
        c.col(7, 7, 14, GLS.hi); // light on the glass
        c.col(8, 10, 12, GLS.l);
        dots(c, '15,9 16,9 15,12 16,12 15,15', GLS.l); // the measure
        dots(c, '10,18 11,17 12,17 13,18', ST.l); // the blades
        c.set(11, 18, ST.d);
        c.rect(6, 20, 17, 21, IR.m); // the collar
        c.row(20, 6, 14, IR.l);
        lathe(c, cx, [[22, 6.5], [27, 8.5], [b, 8.5]], IR); // the motor
        c.row(22, 5, 14, IR.hi);
        c.row(b, 3, 20, IR.dd);
        c.col(5, 25, 28, IR.hi);
        c.rect(8, 25, 9, 26, C.red); // the button
        c.set(8, 25, hex('#de7c6c'));
        c.set(9, 26, C.blood);
        c.rect(13, 25, 15, 27, ST.m); // the speed knob
        c.row(25, 13, 14, ST.hi);
        c.set(14, 26, IR.dd);
        c.row(27, 13, 15, ST.d);
        if (!used) {
          c.rect(6, 3, 17, 4, IR.m); // the lid
          c.row(3, 6, 14, IR.l);
          c.row(4, 6, 17, IR.d);
          c.rect(10, 2, 13, 2, IR.m);
          c.set(10, 2, IR.hi);
        }
      },
    });

    add('cooking-pot', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      u: [36, 27],
      f(c, used) {
        const oy = used ? 6 : 0,
          Y = (y) => y + oy;
        c.row(Y(2), 7, 28, ST.d); // the far rim, the dark inside
        c.rect(6, Y(3), 29, Y(4), IR.dd);
        c.row(Y(3), 9, 26, IR.d);
        for (let y = 7; y <= 18; y++) span(c, 17.5, Y(y), y === 18 ? 10.5 : y === 17 ? 11.5 : 12, ST);
        c.rect(5, Y(5), 30, Y(6), ST.m); // the rolled rim
        c.row(Y(5), 5, 30, ST.l);
        c.row(Y(5), 6, 17, ST.hi);
        c.row(Y(6), 22, 30, ST.d);
        c.row(Y(7), 6, 29, ST.d);
        c.rect(9, Y(9), 10, Y(14), ST.hi); // the shine
        c.col(12, Y(9), Y(12), ST.hi);
        c.row(Y(15), 6, 29, ST.d); // the thick bottom
        c.row(Y(16), 6, 20, ST.l);
        c.row(Y(18), 7, 28, ST.dd);
        c.rect(2, Y(7), 5, Y(8), IR.m); // two black lugs
        c.row(Y(7), 2, 5, IR.hi);
        c.rect(30, Y(7), 33, Y(8), IR.m);
        c.row(Y(7), 30, 32, IR.l);
        c.row(Y(8), 30, 33, IR.dd);
        dots(c, `7,${Y(9)} 28,${Y(9)}`, ST.dd); // rivets
        if (!used) return;
        c.oval(6, 5, 17, 13, WH.l); // boiling over: a head of froth
        c.oval(12, 2, 24, 12, WH.l);
        c.oval(19, 4, 29, 13, WH.l);
        c.oval(8, 6, 13, 9, WH.hi);
        c.oval(14, 3, 20, 6, WH.hi);
        c.oval(21, 5, 25, 7, WH.hi);
        dots(c, '11,11 12,12 16,9 17,10 22,10 23,11 26,9 27,10 19,7 15,12', WH.m);
        dots(c, '13,12 18,11 24,12 28,11 10,12', WH.d);
        c.rect(22, 12, 25, 19, WH.l); // and down the side
        c.col(25, 13, 19, WH.m);
        c.row(20, 23, 24, WH.m);
        c.set(22, 13, WH.hi);
        c.rect(10, 12, 11, 16, WH.l);
        c.set(11, 17, WH.m);
        c.col(11, 13, 16, WH.m);
      },
    });
  }

  /* ---------- the kitchen: cutlery and crockery ---------- */
  const SP = pal('#f0c070', '#dca044', '#c08030', '#946024', '#6a4218'), // soup, yolk, honey
    TS0 = pal('#e0b878', '#c8964e', '#a87436', '#7c5226', '#553618'), // crumbs
    WT = pal('#a4c4d0', '#6f9cb0', '#4a7890', '#34566b', '#243e50'), // water
    GLS = pal('#dcecec', '#b4cdd0', '#8fb0b8', '#6a8e9a', '#4c6c7a'), // glass
    BLU = hex('#6c8298'); // the blue line on the china
  /** The handle of a fork or a spoon, from the neck at y0 down to the floor. */
  const stalk = (c, y0) => {
    const b = c.h - 3;
    c.rect(9, y0, 10, 18, ST.m);
    c.col(9, y0, 18, ST.l);
    c.rect(8, 19, 11, b, ST.m);
    c.col(8, 19, b - 1, ST.l);
    c.col(9, 19, 22, ST.hi);
    c.col(11, 19, b - 1, ST.d);
    c.clear(8, b);
    c.clear(11, b);
    c.row(b, 9, 10, ST.d);
    dots(c, `9,${b - 2} 10,${b - 2} 10,${b - 3}`, ST.d); // a pressed leaf on the end
  };
  /** The same, edge on: a thin strip, bent where the head begins. */
  const stalkSide = (c) => {
    const b = c.h - 3;
    c.rect(4, 13, 5, b, ST.m);
    c.col(4, 13, b, ST.l);
    c.set(5, b, ST.d);
    c.rect(5, 10, 6, 12, ST.m);
    c.col(5, 10, 12, ST.l);
  };
  {
    add('kitchen-knife', {
      res: 3,
      w: 36,
      h: 12,
      need: 'side used sideUsed',
      sw: 12,
      sh: 27,
      f(c, used) {
        for (let x = 2; x <= 20; x++) {
          const bot = Math.min(9, 3 + Math.round(6 * Math.sqrt((x - 2) / 15))); // the belly of the edge
          for (let y = 3; y <= bot; y++) {
            let t = y === 3 ? ST.l : y === bot ? ST.hi : y === bot - 1 ? ST.l : y === bot - 2 && bot > 7 ? ST.d : ST.m;
            if (used && (x < 8 || (x < 12 && y >= bot - 1 - (11 - x)))) t = y === 3 || (x + y) % 5 === 0 ? C.red : C.blood;
            c.set(x, y, t);
          }
        }
        dots(c, '14,5 15,5 16,5 17,5', ST.l); // the maker's line, worn off
        if (used) dots(c, '13,9 14,9 16,9 12,8 9,5', C.blood);
        c.rect(21, 3, 22, 7, ST.m); // the bolster
        c.row(3, 21, 22, ST.hi);
        c.col(22, 4, 7, ST.d);
        c.rect(23, 3, 33, 6, IR.m); // the handle
        c.row(3, 23, 32, IR.hi);
        c.row(6, 23, 32, IR.dd);
        c.clear(33, 3);
        c.clear(33, 6);
        c.col(33, 4, 5, IR.d);
        dots(c, '25,4 28,4 31,4', BR.l); // three rivets
        dots(c, '25,5 28,5 31,5', IR.d);
      },
      s(c, used) {
        for (let y = 2; y <= 15; y++) {
          const left = 7 - Math.min(3, Math.round(3 * Math.sqrt((y - 2) / 8)));
          for (let x = left; x <= 7; x++) {
            let t = x === left ? ST.hi : x === 7 ? ST.d : x === left + 1 ? ST.l : ST.m;
            if (used && (y < 8 || (y < 11 && x === left))) t = x === left || y === 4 ? C.red : C.blood;
            c.set(x, y, t);
          }
        }
        if (used) dots(c, '5,12 6,9', C.blood);
        c.rect(4, 16, 7, 16, ST.l); // the bolster
        c.set(7, 16, ST.d);
        c.rect(5, 17, 7, 24, IR.m); // the handle
        c.col(5, 17, 23, IR.hi);
        c.col(7, 17, 24, IR.dd);
        c.row(24, 5, 7, IR.dd);
        dots(c, '6,18 6,21 6,23', BR.l);
      },
    });

    const tines = (c, y0, y1) => {
      for (const x of [3, 7, 11, 15]) {
        c.rect(x, Math.max(y0, 3), x + 1, y1, ST.m);
        c.col(x, Math.max(y0, 3), y1, x === 3 ? ST.hi : ST.l);
        if (y0 <= 2) c.set(x, 2, ST.l);
      }
    };
    add('fork', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      f(c, used) {
        tines(c, 2, 10);
        c.rect(3, 10, 16, 12, ST.m); // the root of the tines
        c.row(10, 5, 14, ST.d);
        c.row(11, 3, 12, ST.l);
        c.col(3, 10, 11, ST.hi);
        c.clear(3, 12);
        c.clear(16, 12);
        c.row(13, 6, 13, ST.m);
        c.row(13, 6, 9, ST.l);
        c.row(14, 8, 11, ST.m);
        c.set(8, 14, ST.l);
        c.col(16, 10, 11, ST.d);
        stalk(c, 15);
        if (!used) return;
        c.oval(2, 4, 17, 10, TC.m); // a bite of meat on it
        c.oval(3, 4, 12, 7, TC.l);
        c.row(5, 5, 9, TC.hi);
        c.oval(9, 8, 17, 10, TC.d);
        dots(c, '6,8 11,7 14,6 8,9', TC.dd);
        dots(c, '13,8 15,7', TC.m);
        tines(c, 2, 3);
        for (const x of [3, 7, 11, 15]) c.set(x + 1, 4, TC.dd);
      },
      s(c, used) {
        stalkSide(c);
        c.rect(6, 6, 7, 9, ST.m); // the head, curving forward
        c.col(6, 6, 9, ST.l);
        c.rect(7, 3, 8, 5, ST.m);
        c.col(7, 3, 5, ST.l);
        c.set(8, 2, ST.l);
        if (!used) return;
        c.oval(4, 3, 9, 8, TC.m);
        c.oval(4, 3, 7, 5, TC.l);
        c.set(5, 4, TC.hi);
        dots(c, '8,7 7,8 9,6', TC.d);
        dots(c, '6,6', TC.dd);
        c.set(8, 2, ST.l);
      },
    });

    add('spoon', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      f(c, used) {
        c.oval(4, 2, 15, 11, ST.l); // the bowl: its rim
        c.oval(5, 3, 14, 10, ST.d); // the hollow, dark where the light cannot reach
        c.oval(6, 4, 14, 10, ST.m);
        dots(c, '12,8 13,7 12,9 11,9', ST.hi);
        dots(c, '5,4 6,3 7,2 8,2', ST.hi);
        dots(c, '13,10 14,9 15,7 15,8 12,11', ST.d);
        if (used) {
          c.oval(5, 3, 14, 10, SP.m); // a spoonful of soup
          c.oval(6, 4, 11, 7, SP.l);
          dots(c, '7,5 8,4', SP.hi);
          dots(c, '12,9 13,8 11,10 10,10', SP.d);
          dots(c, '10,7', hex('#7c8c4c')); // a shred of something green
        }
        c.rect(8, 12, 11, 12, ST.m);
        c.set(8, 12, ST.l);
        stalk(c, 13);
      },
      s(c, used) {
        stalkSide(c);
        c.rect(6, 9, 7, 10, ST.m); // the bowl, edge on: a shallow curve
        c.rect(7, 5, 8, 8, ST.m);
        c.rect(6, 3, 7, 4, ST.m);
        c.set(5, 2, ST.m);
        c.set(6, 2, ST.l);
        dots(c, '6,9 6,10 7,5 7,6 7,7 7,8 6,3 6,4', ST.l);
        c.col(8, 5, 8, ST.d);
        if (!used) return;
        c.rect(5, 4, 6, 8, SP.m); // the soup heaped in it
        c.col(5, 5, 7, SP.l);
        c.set(4, 6, SP.l);
        c.set(6, 8, SP.d);
        c.set(6, 3, SP.m);
      },
    });

    /** A ring of dots round an ellipse: the painted line on a plate. */
    const ring = (c, cx, cy, rx, ry, col, n = 20) => {
      for (let i = 0; i < n; i++) if (i % 2 === 0) c.set(cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI), col);
    };
    add('plate', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      u: [30, 18],
      f(c, used) {
        const o = used ? 3 : 0;
        c.oval(2, 3 + o, 27, 12 + o, WH.d); // the thickness of it
        c.oval(2, 2 + o, 27, 11 + o, WH.l); // the rim
        c.oval(3, 2 + o, 20, 6 + o, WH.hi);
        c.oval(4, 3 + o, 25, 10 + o, WH.l);
        ring(c, 14.5, 6.5 + o, 11.5, 4, BLU, 28);
        c.oval(6, 4 + o, 23, 9 + o, WH.d); // the well: its near wall in shade
        c.oval(7, 5 + o, 23, 9 + o, WH.l);
        c.oval(8, 5 + o, 18, 7 + o, WH.hi);
        c.row(9 + o, 11, 20, WH.m);
        if (!used) return;
        const GV = hex('#7a5632'),
          B1 = hex('#f0e8cc'),
          B2 = hex('#b4a47c'),
          B3 = hex('#5e4a30');
        c.oval(8, 9, 22, 12, GV); // what is left of the gravy
        c.row(10, 11, 17, hex('#96703f'));
        dots(c, '6,10 24,9 23,11 7,8', GV);
        dots(c, '5,9 19,13 25,10', TS0.m); // crumbs
        c.line(11, 11, 19, 7, B3); // a gnawed bone, one end up on the rim
        c.line(11, 10, 19, 6, B2);
        c.line(11, 9, 19, 5, B1);
        art(c, 7, 8, ['.ww.', 'wwww', 'wwss', '.wsd', '.sd.'], { w: B1, s: B2, d: B3 });
        art(c, 19, 2, ['.ww.', 'wwws', '.wws', 'wwss', '.sd.'], { w: B1, s: B2, d: B3 });
        dots(c, '14,8 15,7', hex('#8f5a4a')); // a shred of meat left on it
      },
    });

    add('bowl', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      u: [30, 21],
      f(c, used) {
        const o = used ? 3 : 0,
          cx = 14.5;
        if (used) {
          c.oval(5, 2, 24, 10, SP.m); // filled to the brim and over
          c.oval(6, 2, 18, 6, SP.l);
          c.row(3, 9, 14, SP.hi);
          dots(c, '8,5 9,5 20,5 21,6 15,5', hex('#b8683a')); // carrot
          dots(c, '12,4 18,3 22,5', hex('#7c8c4c')); // a green leaf or two
          dots(c, '17,6 11,6 23,7 7,7', SP.d);
        }
        lathe(c, cx, [[5 + o, 13], [7 + o, 12.2], [10 + o, 10], [13 + o, 6.5]], WH); // the bowl
        lathe(c, cx, [[14 + o, 5.5], [15 + o, 5.5]], { ...WH, m: WH.d, l: WH.m }); // its foot
        c.row(8 + o, 3, 26, BLU); // the blue line
        dots(c, `3,${8 + o} 4,${8 + o}`, hex('#8fa2b4'));
        c.rect(6, 6 + o, 7, 11 + o, WH.hi); // the shine
        c.set(8, 12 + o, WH.hi);
        c.oval(2, 2 + o, 27, 5 + o, WH.l); // the rim
        c.row(2 + o, 6, 16, WH.hi);
        c.row(5 + o, 5, 24, WH.m);
        if (!used) {
          c.oval(4, 3, 25, 4, WH.d); // looking a little way in
          c.row(3, 6, 23, WH.dd);
          c.row(4, 6, 23, WH.d);
        } else {
          c.row(3 + o, 4, 25, SP.d);
          c.row(4 + o, 5, 24, SP.m);
          c.row(4 + o, 6, 14, SP.l);
          c.rect(20, 5 + o, 21, 9 + o, SP.m); // a dribble down the front
          c.set(21, 10 + o, SP.d);
          c.col(21, 6 + o, 9 + o, SP.d);
        }
      },
    });

    add('glass', {
      res: 4,
      w: 24,
      h: 28,
      need: 'side used sideUsed',
      f(c, used) {
        const b = c.h - 3,
          cx = 11.5,
          R = (y) => 9.5 - ((y - 2) * 2.5) / (b - 2);
        for (let y = 2; y <= b; y++) {
          const r = R(y),
            xa = Math.ceil(cx - r),
            xb = Math.floor(cx + r),
            wet = !used && y >= 8 && y <= b - 3;
          for (let x = xa; x <= xb; x++) {
            const t = (x - cx) / r;
            c.set(x, y, wet ? tone(WT, t) : t > 0.5 ? hex('#4f6f7c') : C.glass);
          }
          c.set(xa, y, GLS.l); // the wall of the glass
          c.set(xa + 1, y, wet ? WT.hi : GLS.m);
          c.set(xb, y, GLS.d);
          c.set(xb - 1, y, wet ? WT.d : GLS.m);
        }
        c.oval(2, 2, 21, 4, GLS.l); // the mouth
        c.row(3, 4, 19, hex('#4f6f7c'));
        c.row(2, 5, 13, GLS.hi);
        c.row(4, 5, 18, GLS.m);
        if (!used) {
          c.row(8, 4, 19, WT.hi); // the water's skin
          c.row(9, 5, 14, WT.l);
          dots(c, '15,14 15,15 16,17 9,19', WT.hi); // bubbles
        } else {
          dots(c, '9,21 10,21 11,21 12,21 13,21 14,21', WT.m); // a last mouthful
          dots(c, '8,21 15,21', WT.l);
          dots(c, '14,12 14,13 15,16', WT.hi); // drops on the wall
        }
        c.col(6, 6, 18, GLS.hi); // light down the side
        c.col(7, 7, 12, GLS.hi);
        c.col(17, 10, 14, GLS.l);
        c.rect(5, b - 2, 18, b, GLS.m); // the thick foot
        c.row(b - 2, 5, 18, GLS.d);
        c.row(b - 1, 6, 12, GLS.hi);
        c.row(b, 6, 17, GLS.d);
        c.set(5, b, GLS.d);
      },
    });
  }

  /* ---------- the kitchen: tea, and the baking drawer ---------- */
  {
    const TEA = pal('#c89058', '#a06a38', '#7c4a28', '#5a3218', '#3c2010'),
      RD = pal('#de7c6c', '#c9544a', '#a8342c', '#7a2020', '#521616'),
      PW = pal('#d6b888', '#bc9a68', '#a8855c', '#86663f', '#63492c'), // pale wood
      CR = pal('#f6f0dc', '#e8dfc2', '#d2c6a2', '#b0a47e', '#8a7e5e'); // cream
    const teacup = (c, used, side) => {
      const cx = 10;
      if (!side) {
        c.rect(17, 6, 20, 7, WH.l); // the handle
        c.row(6, 17, 20, WH.hi);
        c.rect(20, 7, 21, 11, WH.m);
        c.col(21, 8, 11, WH.d);
        c.rect(16, 11, 20, 12, WH.m);
        c.row(12, 16, 20, WH.d);
      }
      lathe(c, cx, [[5, 7.5], [8, 7], [11, 5.5], [13, 4]], WH); // the cup
      c.row(14, cx - 3, cx + 3, WH.d);
      c.row(7, 3, 17, BLU); // the blue line
      dots(c, '3,7 4,7', hex('#8fa2b4'));
      c.col(5, 8, 10, WH.hi);
      c.set(6, 11, WH.hi);
      lathe(c, cx, [[15, 8.5], [16, 8.5]], { ...WH, m: WH.l, l: WH.hi }); // the saucer
      c.row(15, cx - 4, cx + 4, WH.m);
      c.row(16, 4, 16, BLU);
      c.row(17, 4, 16, WH.m);
      c.row(18, 7, 13, WH.d);
      c.oval(2, 2, 18, 5, WH.l); // the rim
      c.row(2, 5, 12, WH.hi);
      c.row(5, 5, 15, WH.m);
      if (!used) {
        c.row(3, 4, 16, TEA.d); // tea to the brim
        c.row(4, 4, 16, TEA.m);
        c.row(4, 6, 9, TEA.hi);
        c.set(13, 4, TEA.l);
      } else {
        c.row(3, 4, 16, WH.dd); // drunk: a ring, the dregs
        c.row(4, 4, 16, WH.d);
        dots(c, '4,4 5,4 16,4 15,3', TEA.l);
        dots(c, '9,4 10,4 11,4', TEA.d);
        c.rect(12, 5, 12, 10, TEA.m); // a stain run down the side
        c.set(13, 5, TEA.m);
        c.set(12, 11, TEA.d);
        c.set(13, 15, TEA.l);
      }
      if (side) {
        c.rect(cx - 1, 7, cx, 11, WH.l); // the handle, turned to us
        c.row(6, cx - 1, cx, WH.hi);
        c.col(cx + 1, 7, 11, WH.d);
        c.col(cx - 2, 8, 11, WH.m);
        c.row(12, cx - 1, cx + 1, WH.d);
      }
    };
    add('teacup', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      f: (c, used) => teacup(c, used, false),
      s: (c, used) => teacup(c, used, true),
    });

    /** A white china teapot. front: seen spout on. oy: pushed down, to leave room for the steam. */
    const teapot = (c, oy, front) => {
      const cx = front ? 11.5 : 15,
        Y = (y) => y + oy;
      if (!front) {
        c.rect(3, Y(9), 7, Y(10), WH.l); // the handle
        c.row(Y(9), 3, 7, WH.hi);
        c.rect(2, Y(10), 3, Y(17), WH.l);
        c.col(3, Y(11), Y(16), WH.m);
        c.rect(3, Y(17), 6, Y(18), WH.m);
        c.row(Y(18), 3, 6, WH.d);
        c.poly([[24, Y(13)], [26, Y(12)], [28, Y(8)], [30, Y(8)], [30, Y(10)], [28, Y(14)], [25, Y(19)], [24, Y(19)]], WH.m); // the spout
        c.line(25, Y(12), 28, Y(8), WH.hi);
        c.line(29, Y(12), 26, Y(18), WH.d);
        c.row(Y(8), 28, 29, WH.l);
        c.set(30, Y(8), WH.dd);
      }
      lathe(c, cx, [[Y(7), 5.5], [Y(9), 8], [Y(13), 9.5], [Y(17), 9.5], [Y(21), 7.5], [Y(22), 6], [Y(24), 6]], WH); // the belly
      c.row(Y(22), Math.ceil(cx - 6), Math.floor(cx + 6), WH.dd);
      c.row(Y(24), Math.ceil(cx - 6), Math.floor(cx + 6), WH.d);
      lathe(c, cx, [[Y(5), 3.5], [Y(6), 5.5]], { ...WH, m: WH.l, l: WH.hi }); // the lid and its knob
      c.row(Y(7), Math.ceil(cx - 5), Math.floor(cx + 5), WH.d);
      lathe(c, cx, [[Y(2), 1], [Y(3), 1.6]], { ...WH, m: WH.l, l: WH.hi });
      c.row(Y(4), Math.ceil(cx - 0.6), Math.floor(cx + 0.6), WH.d);
      c.row(Y(11), Math.ceil(cx - 8.7), Math.floor(cx + 8.7), BLU); // two blue lines
      c.row(Y(19), Math.ceil(cx - 8.5), Math.floor(cx + 8.5), BLU);
      const xl = Math.ceil(cx - 6);
      c.col(xl, Y(12), Y(17), WH.hi); // the shine
      c.col(xl + 1, Y(13), Y(15), WH.hi);
      c.set(xl + 1, Y(9), WH.hi);
      if (front) {
        c.rect(10, Y(10), 13, Y(16), WH.l); // the spout, mouth on
        c.rect(11, Y(9), 12, Y(9), WH.l);
        c.rect(11, Y(10), 12, Y(11), TEA.dd);
        c.col(10, Y(11), Y(16), WH.hi);
        c.col(13, Y(11), Y(16), WH.d);
        c.row(Y(17), 10, 13, WH.d);
        c.col(14, Y(13), Y(17), WH.m);
      } else {
        dots(c, `14,${Y(15)} 16,${Y(15)} 15,${Y(14)} 15,${Y(16)} 12,${Y(15)} 18,${Y(15)}`, BLU); // a painted flower
        c.set(15, Y(15), SP.m);
      }
    };
    add('teapot', {
      res: 3,
      w: 33,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      u: [33, 33],
      su: [24, 33],
      f: (c, used) => teapot(c, used ? 6 : 0, false),
      s: (c, used) => teapot(c, used ? 6 : 0, true),
      after(c, view) {
        if (view === 'used') steam(c, 29, 11, 1);
        if (view === 'sideUsed') steam(c, 11, 14, 1);
      },
    });

    const board = (c, used, side) => {
      const x0 = 2,
        x1 = side ? 21 : 33;
      c.rect(x0, 7, x1, 9, PW.l); // the top of the board
      c.row(6, x0 + 1, x1 - 1, PW.hi);
      c.row(9, x0, x1, PW.m);
      c.rect(x0, 10, x1, 12, WD.l); // its near edge
      c.row(10, x0, x1, PW.d);
      c.row(12, x0, x1, WD.m);
      c.row(11, x0 + 2, x0 + (side ? 7 : 12), PW.m);
      for (let x = x0 + 4; x < x1 - 1; x += side ? 5 : 6) c.set(x, 11, WD.d); // the glued staves
      dots(c, `${x0 + 3},8 ${x0 + 4},8 ${x0 + 5},7 ${x1 - 9},8 ${x1 - 8},8 ${x1 - 7},9 ${x0 + 9},9`, PW.d); // knife marks
      if (side) {
        c.rect(11, 3, 12, 5, ST.m); // the knife, point on
        c.col(11, 3, 5, ST.hi);
        c.set(12, 3, IR.m);
      } else {
        c.rect(x1 - 4, 7, x1 - 3, 8, WD.dd); // the hole it hangs by
        c.rect(11, 3, 20, 5, ST.m); // the knife left lying on it
        c.row(3, 12, 20, ST.l);
        c.row(5, 10, 20, ST.hi);
        c.clear(11, 3);
        c.set(10, 4, ST.m);
        c.rect(21, 3, 27, 4, IR.m);
        c.row(3, 21, 27, IR.hi);
        dots(c, '23,4 26,4', BR.l);
        c.row(6, 11, 22, PW.d); // its shadow
      }
      if (!used) return;
      art(c, 3, 2, ['..rrr..', '.rhrrd.', 'rhrrrdd', 'rrrrrdd'], { r: RD.m, h: RD.hi, d: RD.d }); // half a tomato, cut side down
      c.set(6, 2, LF.m);
      c.row(6, 3, 9, RD.dd);
      if (side) {
        dots(c, '5,8 6,8 8,7 14,8', RD.l); // juice and pips
        dots(c, '7,8 15,9', hex('#e0c880'));
        c.set(11, 5, RD.m);
        return;
      }
      art(c, 4, 7, ['.rrrr.', 'rpyrpr', '.rrrr.'], { r: RD.l, p: RD.hi, y: hex('#e0c880') }); // a slice lying flat
      dots(c, '12,8 14,7 15,9 9,11 13,11', RD.m); // juice
      dots(c, '13,8 16,8', hex('#e0c880'));
      dots(c, '12,5 13,5 14,5 15,4', RD.m); // and on the blade
    };
    add('chopping-board', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sw: 24,
      f: (c, used) => board(c, used, false),
      s: (c, used) => board(c, used, true),
    });

    add('rolling-pin', {
      res: 3,
      w: 36,
      h: 9,
      need: 'side used sideUsed',
      sw: 15,
      sh: 15,
      f(c, used) {
        [PW.hi, PW.l, PW.m, PW.m, PW.d].forEach((t, i) => c.row(2 + i, 8, 27, t)); // the roller
        c.col(8, 2, 6, PW.d);
        c.col(27, 2, 6, PW.dd);
        c.col(9, 3, 5, PW.l);
        c.row(3, 10, 14, PW.hi);
        dots(c, '13,4 14,4 15,4 16,4 20,5 21,5 22,5 23,5 24,5 11,5 12,5', PW.d); // the grain
        dots(c, '18,4 19,4 20,4 24,3 25,3', PW.l);
        for (const [a, n, e] of [[3, 7, 2], [32, 28, 33]]) {
          c.rect(Math.min(a, a + (n > a ? 3 : -3)), 3, Math.max(a, a + (n > a ? 3 : -3)), 5, WD.m); // a turned handle at each end
          c.row(3, Math.min(a, a + (n > a ? 3 : -3)), Math.max(a, a + (n > a ? 3 : -3)), WD.l);
          c.row(5, Math.min(a, a + (n > a ? 3 : -3)), Math.max(a, a + (n > a ? 3 : -3)), WD.d);
          c.set(n, 4, WD.dd);
          c.set(e, 4, n > a ? WD.l : WD.d);
        }
        c.set(4, 3, WD.hi);
        if (!used) return;
        dots(c, '11,2 12,2 13,2 17,2 18,2 22,2 13,3 14,3 16,3 21,3 22,3 23,3 15,4 21,4 25,2', WH.hi); // flour
        dots(c, '12,3 19,3 24,4 17,5 10,4', WH.m);
      },
      s(c, used) {
        c.oval(2, 2, 12, 12, PW.m); // end on: the roller's end, the handle in the middle
        dots(c, '5,2 6,2 4,3 3,3 3,4 2,5 2,6 7,2 3,5', PW.hi);
        c.oval(3, 3, 8, 8, PW.l);
        c.oval(4, 4, 10, 10, PW.d);
        dots(c, '11,10 10,11 12,8 9,12 12,9 11,9 9,11', PW.d);
        c.oval(5, 5, 9, 9, WD.m);
        dots(c, '6,5 5,6 6,6 7,5', WD.l);
        dots(c, '8,9 9,8 9,7 7,9', WD.d);
        c.set(7, 7, WD.dd);
        if (used) {
          dots(c, '5,3 7,2 3,6 4,4 9,3 8,2 2,7 3,9', WH.hi);
          dots(c, '10,4 6,3', WH.m);
        }
      },
    });

    add('whisk', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      f(c, used) {
        const cx = 10,
          hw = (y) => (y < 2 || y > 15 ? -1 : y <= 8 ? Math.sqrt(42.25 - (8 - y) ** 2) : 6.5 - ((y - 8) * 5) / 7),
          inside = (x, y) => Math.abs(x - cx) <= hw(y);
        for (let y = 2; y <= 15; y++)
          for (let x = 3; x <= 17; x++) {
            if (!inside(x, y)) continue;
            const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1),
              k = Math.abs(x - cx) / (hw(y) || 1),
              mid = Math.abs(Math.abs(x - cx) - Math.round(hw(y) * 0.5)) < 0.5 && y > 3;
            c.set(x, y, edge ? (x <= cx ? ST.l : ST.m) : x === cx ? ST.hi : mid ? (x < cx ? ST.l : ST.d) : k > 2 ? ST.m : hex('#23232d')); // the wires, the dark between them
          }
        c.row(2, 8, 10, ST.hi);
        c.rect(8, 15, 12, 16, ST.m); // the ferrule
        c.row(15, 8, 11, ST.hi);
        c.row(16, 8, 12, ST.d);
        lathe(c, cx, [[17, 1.5], [20, 2.5], [23, 2.2], [24, 1.5]], IR); // the handle
        c.col(9, 18, 22, IR.hi);
        c.set(10, 23, hex('#121018'));
        if (!used) return;
        c.oval(3, 2, 17, 9, CR.l); // whipped cream on it
        c.oval(4, 7, 9, 11, CR.l);
        c.oval(11, 7, 16, 10, CR.l);
        c.oval(5, 2, 12, 5, CR.hi);
        c.rect(6, 11, 7, 13, CR.l);
        c.set(7, 13, CR.m);
        dots(c, '13,6 14,7 15,5 12,9 15,8 8,10 9,8', CR.m);
        dots(c, '16,6 14,9 8,11 16,7', CR.d);
        dots(c, '7,6 8,7', CR.hi);
      },
    });

    const DARK = hex('#121018');
    add('spatula', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      f(c, used) {
        c.rect(3, 3, 14, 10, IR.m); // the blade
        c.row(2, 4, 13, IR.hi);
        c.row(3, 3, 14, IR.l);
        c.col(3, 3, 9, IR.l);
        c.col(4, 4, 8, IR.hi);
        c.row(10, 4, 13, IR.d);
        c.col(14, 3, 9, IR.d);
        c.clear(3, 10);
        c.clear(14, 10);
        c.col(6, 4, 8, DARK); // its slots
        c.rect(8, 4, 9, 8, DARK);
        c.col(11, 4, 8, DARK);
        c.row(11, 6, 11, IR.m);
        c.rect(8, 12, 9, 15, IR.m); // the neck
        c.col(8, 11, 15, IR.l);
        c.rect(7, 16, 10, 24, WD.d); // a wooden handle
        c.col(7, 17, 23, WD.m);
        c.col(8, 18, 21, WD.l);
        c.col(10, 16, 24, WD.dd);
        c.row(16, 7, 10, ST.m);
        c.set(7, 16, ST.hi);
        c.clear(7, 24);
        c.clear(10, 24);
        c.row(24, 8, 9, WD.dd);
        c.rect(8, 22, 9, 22, DARK);
        if (!used) return;
        c.oval(2, 2, 15, 8, WH.l); // a fried egg on it
        c.oval(3, 5, 9, 9, WH.l);
        c.oval(4, 2, 10, 4, WH.hi);
        dots(c, '13,7 14,6 8,9 12,8 5,9', WH.m);
        dots(c, '2,5 15,5 4,9 14,7', TS0.m); // crisp at the edge
        c.oval(7, 3, 11, 6, SP.m);
        dots(c, '8,4 9,3', SP.hi);
        dots(c, '10,6 11,5 9,6', SP.d);
      },
      s(c, used) {
        c.rect(4, 16, 6, 24, WD.d);
        c.col(4, 17, 23, WD.m);
        c.col(6, 16, 24, WD.dd);
        c.row(16, 4, 6, ST.m);
        c.rect(5, 11, 6, 15, IR.m); // edge on: the neck bends up into the blade
        c.col(5, 11, 15, IR.l);
        c.rect(6, 6, 7, 10, IR.m);
        c.col(6, 6, 10, IR.l);
        c.rect(7, 2, 8, 5, IR.m);
        c.col(7, 2, 5, IR.hi);
        if (!used) return;
        c.oval(4, 2, 9, 6, WH.l);
        c.set(8, 7, WH.m);
        c.set(6, 2, WH.hi);
        c.rect(4, 3, 6, 4, SP.m);
        c.set(4, 3, SP.hi);
        c.set(6, 4, SP.d);
        c.set(9, 5, TS0.m);
      },
    });
  }

  return done();
};
