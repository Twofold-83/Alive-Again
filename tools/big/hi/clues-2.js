/* Clues and small things, part 2 — what is found on the floor of a bad house: a vial, a razor, teeth, feathers,
 * jars and keepsakes, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom
 * edge of its canvas. Writing is specks and scribbles, never letters. */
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
  /** A line through points [[x, y], …]. */
  const path = (c, pts, col) => {
    for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col);
  };
  /** A ring of twisted rope seen from above: bands winds side by side, the twist drawn as slanting ticks. */
  const ropeRing = (c, cx, cy, rx, ry, hole, p, bands = 2, n = 22) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx,
          dy = (y - cy) / ry,
          r = Math.hypot(dx, dy);
        if (r > 1 || r < hole) continue;
        const f = ((r - hole) / (1 - hole)) * bands,
          b = Math.min(bands - 1, Math.floor(f)),
          g = f - b,
          lit = -(dx + dy) / (r * 1.414 || 1),
          a = Math.atan2(dy, dx) / (2 * Math.PI) + 1;
        let col = lit > 0.35 ? p.l : lit < -0.45 ? p.d : p.m;
        if (b > 0 && g < 0.22) col = p.dd;
        else if ((a * (n - (bands - 1 - b) * 8) + g * 1.1) % 1 < 0.3) col = col === p.l ? p.m : col === p.m ? p.d : p.dd;
        c.set(x, y, col);
      }
  };
  const BONE = { hi: hex('#ece6d0'), l: hex('#d8d0b4'), m: hex('#bdb394'), d: hex('#978d72'), dd: hex('#6f6652') },
    WHT = { hi: hex('#eeeadd'), l: hex('#dcd7c8'), m: hex('#c4bfb0'), d: hex('#a09b8e'), dd: hex('#77736a') },
    STL = { hi: hex('#d4d8de'), l: hex('#a9adb6'), m: hex('#8b8e98'), d: hex('#666973'), dd: hex('#454750') },
    BRS = { hi: hex('#e2c877'), l: hex('#c0a04a'), m: hex('#9a7a34'), d: hex('#735826'), dd: hex('#4e3b1a') },
    GLS = { hi: hex('#b4cccc'), l: hex('#7da0a2'), m: hex('#4f7378'), d: hex('#36545a'), dd: hex('#243a40') },
    BLD = { hi: hex('#c8463c'), l: hex('#a82a26'), m: hex('#8f1d1d'), d: hex('#6a1418'), dd: hex('#470e12') },
    HEMP = { hi: hex('#d2bc7c'), l: hex('#b89e5c'), m: hex('#9a8048'), d: hex('#756036'), dd: hex('#514226') },
    PAP = { hi: hex('#e2dac2'), l: hex('#d4cab0'), m: hex('#c2b89c'), d: hex('#a39a82'), dd: hex('#857c68') },
    INK = hex('#4a4640'),
    FADE = hex('#8a836e'),
    INKY = hex('#15121c'),
    SHEEN = hex('#3d3852');

  /* ---------- the vial of black that moves ---------- */
  {
    const CORK = P(C.woodPale);
    const vial = (c, x, empty) => {
      c.row(2, x + 11, x + 28, GLS.l);
      c.row(3, x + 10, x + 29, GLS.m);
      c.rect(x + 9, 4, x + 30, 10, GLS.m);
      c.row(11, x + 10, x + 29, GLS.d);
      c.row(12, x + 11, x + 28, GLS.dd);
      c.col(x + 30, 5, 9, GLS.d);
      c.col(x + 9, 5, 9, GLS.l);
      c.rect(x + 6, 5, x + 8, 9, GLS.m); // the neck
      c.row(5, x + 6, x + 8, GLS.l);
      c.row(9, x + 6, x + 8, GLS.d);
      c.col(x + 5, 4, 10, GLS.l); // the lip
      c.set(x + 5, 4, GLS.hi);
      c.set(x + 5, 10, GLS.d);
      if (!empty) {
        c.rect(x + 10, 6, x + 29, 10, INKY);
        c.row(11, x + 11, x + 28, INKY);
        c.rect(x + 6, 7, x + 9, 8, INKY); // creeping up the neck
        c.set(x + 9, 6, INKY);
        dots(c, `${x + 11},5 ${x + 12},5 ${x + 13},5 ${x + 12},4 ${x + 25},5 ${x + 26},5 ${x + 27},5 ${x + 28},5 ${x + 27},4 ${x + 28},4 ${x + 28},3`, INKY); // it climbs the glass
        dots(c, `${x + 11},7 ${x + 12},7 ${x + 13},7 ${x + 25},8 ${x + 26},8 ${x + 7},7`, SHEEN);
      } else {
        c.row(11, x + 12, x + 27, INKY); // what is left behind
        c.row(10, x + 10, x + 16, INKY);
        c.rect(x + 5, 8, x + 9, 9, INKY);
        dots(c, `${x + 20},10 ${x + 21},10 ${x + 25},10 ${x + 28},9 ${x + 28},10`, INKY);
        dots(c, `${x + 13},10 ${x + 14},10`, SHEEN);
        c.rect(x + 10, 4, x + 29, 4, GLS.l);
      }
      c.rect(x + 15, 3, x + 22, 10, PAP.l); // the label
      c.row(3, x + 15, x + 22, PAP.hi);
      c.row(10, x + 15, x + 22, PAP.d);
      c.col(x + 22, 4, 10, PAP.d);
      c.row(5, x + 16, x + 20, INK);
      c.row(7, x + 17, x + 20, FADE);
      dots(c, `${x + 16},8 ${x + 17},9 ${x + 18},8 ${x + 19},9 ${x + 20},8`, hex('#7a2a26')); // a crossed mark
      dots(c, `${x + 11},3 ${x + 12},3 ${x + 13},3 ${x + 24},3 ${x + 25},3`, GLS.hi);
    };
    add('bottle-message-dark', {
      res: 3,
      w: 33,
      h: 15,
      need: 'used',
      u: [39, 15],
      f(c, used) {
        if (!used) {
          vial(c, 0, false);
          c.rect(2, 5, 4, 9, CORK.m); // the cork
          c.row(5, 2, 4, CORK.l);
          c.row(9, 2, 4, CORK.d);
          dots(c, '3,7 2,8', CORK.d);
          return;
        }
        vial(c, 6, true);
        c.rect(2, 9, 5, 12, CORK.m); // the cork, pushed out
        c.row(9, 2, 5, CORK.l);
        c.row(12, 2, 5, CORK.dd);
        c.col(5, 10, 12, CORK.d);
        dots(c, '3,10 4,11', CORK.d);
        c.rect(7, 11, 14, 12, INKY); // and the black, out and reaching
        c.row(10, 8, 12, INKY);
        c.row(9, 10, 11, INKY);
        dots(c, '7,10 7,9 6,12 8,7 8,8 8,9 7,6', INKY);
        dots(c, '9,11 10,11 12,10', SHEEN);
      },
    });
  }

  /* ---------- pills from a bottle on its side ---------- */
  {
    const AMB = { hi: hex('#d9a060'), l: hex('#b0733a'), m: hex('#8a5226'), d: hex('#643a1c'), dd: hex('#452712') };
    const pill = (c, x, y) => {
      c.row(y, x + 1, x + 2, WHT.hi);
      c.row(y + 1, x, x + 3, WHT.l);
      c.row(y + 2, x + 1, x + 2, WHT.d);
      c.set(x, y + 1, WHT.hi);
      c.set(x + 2, y + 1, WHT.d); // the score
    };
    add('pills-spilled', {
      res: 3,
      w: 27,
      h: 21,
      need: 'used',
      f(c, used) {
        c.row(4, 4, 12, AMB.l);
        c.row(5, 3, 13, AMB.m);
        c.rect(2, 6, 13, 11, AMB.m);
        c.row(12, 3, 13, AMB.d);
        c.row(13, 4, 12, AMB.dd);
        c.col(2, 7, 10, AMB.d); // the foot
        c.col(14, 6, 11, AMB.d); // the shoulder
        c.rect(15, 7, 16, 10, AMB.m); // the neck
        c.row(7, 15, 16, AMB.l);
        c.row(10, 15, 16, AMB.d);
        c.rect(17, 6, 18, 11, AMB.l); // the lip
        c.col(18, 7, 10, AMB.dd); // the open mouth
        c.set(17, 6, AMB.hi);
        c.row(11, 17, 18, AMB.d);
        c.rect(5, 5, 10, 12, PAP.l); // the label
        c.row(5, 5, 10, PAP.hi);
        c.row(12, 5, 10, PAP.d);
        c.row(7, 6, 9, INK);
        c.row(9, 6, 8, FADE);
        c.row(10, 6, 9, FADE);
        dots(c, '3,5 4,5 11,5 12,5 3,6', AMB.hi);
        c.row(11, 11, 13, AMB.d);
        if (!used) {
          dots(c, '12,9 13,10 11,10 12,10 13,8', WHT.l); // more inside
          dots(c, '12,11 13,11', WHT.d);
          pill(c, 20, 8);
          pill(c, 21, 12);
          pill(c, 15, 14);
          pill(c, 9, 16);
        }
        pill(c, 3, 15);
        pill(c, 20, 16);
      },
    });
  }

  /* ---------- the razor ---------- */
  {
    const HORN = { hi: hex('#8c6a4c'), l: hex('#5e4334'), m: hex('#3e2c26'), d: hex('#2a1d1c'), dd: hex('#1a1214') };
    const handle = (c, x, y) => {
      c.row(y, x + 2, x + 14, HORN.l);
      c.rect(x, y + 1, x + 15, y + 2, HORN.m);
      c.row(y + 3, x + 1, x + 15, HORN.d);
      c.row(y + 4, x + 3, x + 13, HORN.dd);
      c.set(x, y + 1, HORN.l);
      dots(c, `${x + 4},${y + 1} ${x + 5},${y + 1} ${x + 6},${y + 2} ${x + 9},${y + 1} ${x + 10},${y + 1}`, HORN.hi); // the grain of the horn
      dots(c, `${x + 7},${y + 2} ${x + 11},${y + 2}`, HORN.l);
      dots(c, `${x + 2},${y + 2} ${x + 13},${y + 2}`, BRS.l); // the pins
    };
    add('razor-open', {
      res: 3,
      w: 33,
      h: 15,
      need: 'used',
      u: [21, 15],
      f(c, used) {
        if (used) {
          c.row(5, 4, 15, STL.m); // the back of the blade, folded in
          c.row(5, 4, 8, STL.l);
          handle(c, 2, 6);
          path(c, [[16, 6], [17, 5], [18, 4], [18, 3]], STL.m); // the tail
          c.set(18, 3, STL.l);
          dots(c, '6,9 7,9 7,10 10,10', BLD.m); // a thumb's worth
          return;
        }
        c.rect(15, 3, 30, 4, STL.d); // the back
        c.row(3, 16, 29, STL.m);
        c.rect(15, 5, 30, 7, STL.l); // the hollow
        c.row(5, 15, 30, STL.m);
        c.row(8, 16, 29, STL.hi); // the edge
        c.col(30, 4, 7, STL.m);
        c.row(6, 17, 23, STL.hi);
        c.rect(11, 5, 14, 6, STL.d); // the tang
        c.row(5, 11, 14, STL.m);
        path(c, [[10, 5], [9, 4], [8, 3], [7, 3]], STL.m); // the tail
        handle(c, 2, 8);
        c.set(13, 9, STL.hi); // the pivot
        c.row(8, 23, 29, BLD.m); // blood along the edge
        c.row(7, 25, 29, BLD.l);
        dots(c, '27,6 28,6 22,8', BLD.m);
        dots(c, '26,9 26,10 26,11 29,9', BLD.m); // and a drip
        c.set(26, 12, BLD.d);
        dots(c, '5,10 6,10 6,11', BLD.m);
      },
    });
  }

  /* ---------- rope ---------- */
  {
    const LOW = { l: HEMP.m, m: HEMP.d, d: HEMP.dd, dd: dark(HEMP.dd) };
    add('rope-coil', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      u: [21, 27],
      f(c, used) {
        if (used) {
          for (let y = 2; y <= 9; y++) {
            c.row(y, 9, 11, HEMP.m); // the rope up to the beam
            c.set(9, y, HEMP.l);
            c.set(11, y, HEMP.d);
            c.set(9 + ((y + 1) % 3), y, HEMP.dd);
          }
          ropeRing(c, 10, 19, 7.6, 5.6, 0.56, HEMP, 1, 16); // the loop
          for (let y = 8; y <= 14; y++) {
            c.row(y, 8, 12, y % 2 ? HEMP.l : HEMP.d); // the turns of the knot
            c.set(8, y, y % 2 ? HEMP.hi : HEMP.m);
            c.set(12, y, y % 2 ? HEMP.m : HEMP.dd);
          }
          c.row(15, 9, 11, HEMP.dd);
          return;
        }
        ropeRing(c, 11.5, 13.5, 10, 6.4, 0.34, LOW);
        ropeRing(c, 11.5, 11, 10, 6.4, 0.34, LOW);
        ropeRing(c, 11.5, 8.5, 10, 6.4, 0.34, HEMP);
        path(c, [[17, 18], [19, 19], [20, 20], [20, 21]], HEMP.m); // the loose end
        path(c, [[17, 19], [18, 20], [19, 21]], HEMP.d);
        dots(c, '18,19 20,21', HEMP.l);
        dots(c, '21,21 19,20', HEMP.dd);
      },
    });
  }

  /* ---------- the tape ---------- */
  {
    const SH = { hi: hex('#6c6976'), l: hex('#4b4854'), m: hex('#34323c'), d: hex('#25232c'), dd: hex('#18161e') },
      TAPE = { l: hex('#7a5a40'), m: hex('#56402e'), d: hex('#3a2a20') };
    add('cassette-tape', {
      res: 3,
      w: 30,
      h: 18,
      need: 'used',
      u: [30, 27],
      f(c, used) {
        c.rect(2, 2, 27, 15, SH.m);
        c.row(2, 2, 27, SH.l);
        c.col(2, 2, 15, SH.l);
        c.row(15, 2, 27, SH.dd);
        c.col(27, 3, 15, SH.d);
        c.rect(4, 3, 25, 10, PAP.l); // the label
        c.row(3, 4, 25, PAP.hi);
        c.row(10, 4, 25, hex('#8f4a40'));
        c.row(9, 4, 25, hex('#a8584a'));
        path(c, [[6, 5], [7, 4], [8, 5], [9, 5], [10, 4], [11, 5]], INK); // a hand has written on it
        path(c, [[13, 5], [14, 4], [15, 5], [16, 5], [17, 4]], INK);
        dots(c, '19,5 20,5 22,4', INK);
        c.rect(8, 6, 21, 9, SH.dd); // the window
        c.rect(9, 6, 13, 9, TAPE.m); // the fuller reel
        c.col(13, 6, 9, TAPE.d);
        c.rect(17, 6, 19, 9, TAPE.m);
        c.rect(10, 7, 12, 8, WHT.l); // the hubs
        c.rect(17, 7, 19, 8, WHT.l);
        dots(c, '11,7 18,8', SH.dd);
        dots(c, '10,7 17,7', WHT.hi);
        c.rect(7, 12, 22, 15, SH.d); // the raised foot
        c.row(12, 7, 22, SH.l);
        c.row(15, 7, 22, SH.dd);
        dots(c, '9,14 20,14', SH.dd);
        dots(c, '12,14 17,14', SH.hi);
        c.row(15, 11, 18, TAPE.m);
        dots(c, '3,3 26,3 3,14 26,14', STL.m); // the screws
        if (used) {
          c.row(15, 11, 18, TAPE.d);
          path(c, [[11, 16], [8, 18], [5, 20], [5, 23], [8, 24], [12, 23], [14, 20], [13, 18], [16, 17], [18, 16]], TAPE.m); // pulled out and tangled
          path(c, [[12, 16], [10, 19], [11, 22], [16, 24], [21, 24], [24, 22], [23, 19], [19, 18], [17, 20], [19, 22]], TAPE.l);
          path(c, [[18, 16], [21, 18], [25, 20]], TAPE.m);
          path(c, [[6, 20], [6, 22]], TAPE.l);
          dots(c, '9,24 13,21 22,24 24,21', TAPE.d);
        }
      },
    });
  }

  return done();
};
