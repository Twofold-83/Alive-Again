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
        if (!used) for (let y = 11; y <= 15; y++) c.set(cx + 7, y, y % 2 ? BR.l : BR.d); // the pull chain
        if (!used) c.rect(cx + 7, 16, cx + 7, 17, BR.hi);
      }
      c.row(9, cx - sw, cx + sw, used ? GL3 : BR.m); // the brass lip under the glass
      if (!used) {
        c.row(9, cx - sw, cx - 2, BR.l);
        c.row(9, cx + sw - 3, cx + sw, BR.d);
      } else if (!side) {
        for (let y = 11; y <= 15; y++) c.set(cx + 7, y, y % 2 ? BR.m : BR.dd);
        c.rect(cx + 7, 16, cx + 7, 17, BR.l);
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

  return done();
};
