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
        if (b > 0 && g < 0.3) col = p.dd;
        else if ((a * (n - (bands - 1 - b) * 8) + g * 1.1) % 1 < 0.25) col = col === p.l ? p.m : col === p.m ? p.d : p.dd;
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
      c.row(y, x + 1, x + 3, WHT.hi);
      c.row(y + 1, x, x + 4, WHT.l);
      c.row(y + 2, x, x + 4, WHT.m);
      c.row(y + 3, x + 1, x + 3, WHT.dd);
      c.set(x, y + 1, WHT.hi);
      c.row(y + 2, x + 2, x + 3, WHT.d); // the score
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
          pill(c, 20, 7);
          pill(c, 15, 14);
          pill(c, 9, 15);
        }
        pill(c, 2, 15);
        pill(c, 20, 14);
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
        c.oval(2, 8, 21, 20, HEMP.d); // the turns underneath
        c.oval(2, 6, 21, 18, LOW.dd);
        c.oval(2, 5, 21, 17, HEMP.d);
        c.oval(2, 3, 21, 15, LOW.dd);
        for (let x = 3; x <= 20; x += 3) {
          dots(c, `${x},${x < 6 || x > 17 ? 14 : 17} ${x + 1},${x < 6 || x > 17 ? 17 : 20}`, HEMP.dd);
          dots(c, `${x + 1},${x < 6 || x > 17 ? 14 : 17} ${x + 2},${x < 6 || x > 17 ? 16 : 19}`, HEMP.m);
        }
        ropeRing(c, 11.5, 8.5, 10, 6.4, 0.44, HEMP, 2, 20);
        c.oval(8, 7, 15, 10, LOW.dd); // down the middle
        c.row(10, 9, 14, HEMP.dd);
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

  /** A ball lit from the upper left: flat tones in crescents. */
  const ball = (c, x0, y0, x1, y1, p) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx,
          dy = (y - cy) / ry,
          r = Math.hypot(dx, dy),
          t = (dx + dy) / 1.414;
        if (r > 1) continue;
        c.set(x, y, r > 0.84 && t > 0.25 ? p.dd : t > 0.42 ? p.d : t > 0.05 || (r > 0.86 && t > -0.5) ? p.m : Math.hypot(dx + 0.4, dy + 0.4) < 0.26 ? p.hi : p.l);
      }
  };

  /* ---------- the reel of film ---------- */
  {
    const IR = { hi: hex('#a2a2b0'), l: hex('#737381'), m: hex('#555561'), d: hex('#3b3b46'), dd: hex('#26262e') },
      FILM = { l: hex('#6e5a48'), m: hex('#3e3028'), d: hex('#241c1a') };
    const reel = (c) => {
      ball(c, 2, 2, 21, 21, { hi: IR.l, l: IR.l, m: IR.m, d: IR.m, dd: IR.d });
      for (const [x, y] of [[5, 5], [14, 5], [5, 14], [14, 14]]) {
        c.oval(x, y, x + 4, y + 4, FILM.d); // the film, seen through the holes
        c.row(y + 2, x, x + 4, FILM.m);
        c.set(x + 1, y + 1, FILM.l);
      }
      c.oval(5, 4, 9, 8, FILM.d);
      c.oval(14, 4, 18, 8, FILM.d);
      c.oval(5, 15, 9, 19, FILM.d);
      c.oval(14, 15, 18, 19, FILM.d);
      c.oval(4, 5, 8, 9, FILM.m);
      c.oval(15, 5, 19, 9, FILM.m);
      c.oval(4, 14, 8, 18, FILM.m);
      c.oval(15, 14, 19, 18, FILM.m);
      dots(c, '5,6 6,5 16,5 17,6 5,15 16,15', FILM.l);
      dots(c, '7,8 18,8 7,17 18,17 6,9 17,9', FILM.d);
      c.oval(8, 8, 15, 15, IR.m); // the hub
      c.oval(9, 9, 14, 14, IR.l);
      c.row(9, 10, 13, IR.hi);
      c.rect(11, 11, 12, 12, IR.dd);
      dots(c, '11,10 13,12 10,13', IR.d);
      c.rect(11, 2, 12, 7, IR.m); // the spokes
      c.rect(11, 16, 12, 21, IR.m);
      c.rect(2, 11, 7, 12, IR.m);
      c.rect(16, 11, 21, 12, IR.d);
      c.col(11, 2, 7, IR.l);
      c.row(11, 2, 7, IR.l);
      dots(c, '4,5 5,4 6,3 7,3 3,6 3,7 8,2 9,2', IR.hi); // the rim catches the light
      dots(c, '19,17 18,18 17,19 16,20 20,16 20,15', IR.dd);
    };
    add('film-reel', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      u: [42, 24],
      f(c, used) {
        if (used) {
          const top = (x) => 17 + Math.round(1.4 * Math.sin((x - 20) / 2.6)) - (x > 34 ? Math.round(((x - 34) * (x - 34)) / 5) : 0);
          for (let x = 17; x <= 39; x++) {
            const y = top(x);
            c.col(x, y, y + 4, FILM.m);
            c.set(x, y, FILM.l);
            c.set(x, y + 4, FILM.d);
            if (x % 5 < 3) c.col(x, y + 1, y + 2, hex('#8a7a66')); // the frames
            if (x % 5 === 1) c.set(x, y + 1, hex('#b0a088'));
            if (x % 2) c.set(x, y + 3, hex('#1a1414')); // the holes
          }
        } else {
          c.rect(18, 19, 21, 21, FILM.m); // the loose end
          c.row(19, 18, 21, FILM.l);
          dots(c, '19,20 21,20', hex('#8a7a66'));
        }
        reel(c);
      },
    });
  }

  /* ---------- the key of a music box ---------- */
  {
    const pal = { h: BRS.hi, l: BRS.l, m: BRS.m, d: BRS.d, k: BRS.dd };
    add('music-box-key', {
      res: 4,
      w: 20,
      h: 28,
      need: 'used',
      u: [16, 28],
      f(c, used) {
        if (used) {
          art(c, 2, 2, [
            '.....ll.....',
            '....hlmd....',
            '....hlmd....',
            '....hlmd....',
            '....hlmd....',
            '....hlmd....',
            '....hlmd....',
            '....hlmd....',
            '....lmmd....',
            '....lmmd....',
            '...hlmmdk...',
            '...hlmmdk...',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '....lmmd....',
            '...hlmmdk...',
            '...lmkkmd...',
            '...lmkkmd...',
          ], pal);
          return;
        }
        art(c, 2, 2, [
          '.hll........lll.',
          'hlmml......lmmmd',
          'lm.mml....lmm.md',
          'lm..mml..lmm..md',
          'lm...mmllmm...md',
          'lm....mmmm....md',
          '.lm...lmmd...md.',
          '..lmmmlmmdmmmd..',
          '...dddlmmdddk...',
          '......lmmd......',
          '.....hlmmdk.....',
          '.....hlmmdk.....',
          '......lmmd......',
          '......lmmd......',
          '......hmmd......',
          '......hmmd......',
          '......lmmd......',
          '......lmmd......',
          '......lmmd......',
          '......lmmd......',
          '......lmmd......',
          '.....hlmmdk.....',
          '.....lmkkmd.....',
          '.....lmkkmd.....',
        ], pal);
      },
    });
  }

  /* ---------- the tin soldier ---------- */
  {
    const RED = P(hex('#a8322a')),
      NAVY = P(hex('#2c3654')),
      FL = P(hex('#c79f7c')),
      pal = { k: hex('#1e1b24'), K: hex('#3a3644'), y: BRS.l, g: BRS.hi, f: FL.m, F: FL.l, d: FL.d, e: hex('#2a2030'), m: hex('#5a3a2a'), n: STL.d, t: STL.l, T: STL.hi, R: RED.l, r: RED.m, q: RED.d, w: WHT.l, j: NAVY.m, J: NAVY.l, i: NAVY.d, p: hex('#b3342c') };
    const head = (c, x, y) =>
      art(c, x, y, ['...pp....', '..kkkkk..', '.kKkkkkk.', '.kKkgkkk.', '.kkkgkkk.', '.yyyyyyy.', 'kkkkkkkk.', '.fFffffd.', '.Feffefd.', '.ffmmmfd.', '..fffdd..'], pal);
    const BODY = [
      '....ntnnn.....',
      '..yRrrwrrqy...',
      '.RRrwrgrwrqq..',
      '.RRrrwgwrrqq..',
      '.Rrrrwgrwrqq..',
      '.fRwwwwwwwqf..',
      '...rrrgrrq....',
      '...jJjj.tn....',
      '...jJjj.......',
      '...jJji.......',
      '...kKkk.......',
      '..kkkkk.......',
    ];
    add('toy-soldier-broken', {
      res: 3,
      w: 27,
      h: 18,
      need: 'used',
      u: [18, 27],
      f(c, used) {
        if (used) {
          head(c, 4, 2);
          art(c, 2, 13, BODY, pal); // mended, on the one leg
          return;
        }
        head(c, 2, 5); // the head stands where it rolled
        const t = canvas(14, 12);
        art(t, 0, 0, BODY, pal);
        for (let y = 0; y < 12; y++) for (let x = 0; x < 14; x++) if (t.get(x, y)) c.set(13 + y, 4 + x, t.get(x, y)); // the rest lies on its back
        dots(c, '13,9 13,11', STL.hi); // the bright break at the neck
      },
    });
  }

  /* ---------- the doll's head and the doll's eye ---------- */
  {
    const HAIR = { h: hex('#7a5238'), H: hex('#4e3224'), k: hex('#2e1e18') },
      PORC = { W: hex('#efe8da'), w: hex('#ddd3c2'), s: hex('#bfb3a2'), d: hex('#9a8e80') },
      IRIS = P(hex('#3f6f9c'));
    add('dolls-head', {
      res: 3,
      w: 24,
      h: 21,
      need: 'used',
      f(c, used) {
        const pal = { ...HAIR, ...PORC, c: hex('#3a3238'), b: hex('#6a4a38'), E: WHT.hi, i: IRIS.m, I: IRIS.l, p: INKY, l: hex('#8a7466'), P: hex('#d0a09a'), r: hex('#a83a36'), R: hex('#c85a50'), n: hex('#b8a898') };
        art(c, 2, 2, [
          '.....hhHHHHHhh......',
          '...hHHHhHHHHHHHh....',
          '..hHHhHHHHHHhHHHH...',
          '.hHHwWWwwwwwwwHHHk..',
          '.HHwWWWwwwcwwwwHHk..',
          'hHHWWwwwwwwcwwwsHHk.',
          'hHwbbbbwwwwcbbbbsHk.',
          'HHwEiIEwwwcwwwwwsHH.',
          'HHwEipEwwwwcllllsHk.',
          'hHwwEEwwnwwwcwwssHk.',
          'hHwPPwwwnnwwwcPPsHk.',
          '.HHwPwwwwwwwwwPsHk..',
          '.kHwwwwrRRrwwwssHk..',
          '..kwwwwwrrwwwssk....',
          '...swwwwwwwwssd.....',
          '.....sswwwssd.......',
          '......swcccd........',
        ], pal);
        if (used) {
          art(c, 13, 9, ['bbbb', 'EiIE', 'EipE', '.EE.'], { ...pal, i: BLD.l, I: BLD.hi }); // the other eye, open
          art(c, 5, 9, ['EiIE', 'EipE'], { ...pal, i: BLD.l, I: BLD.hi });
          dots(c, '13,8 14,8 15,8 16,8', pal.w);
          dots(c, '13,9 14,9 15,9 16,9', pal.b);
          dots(c, '14,12 15,12', pal.E);
        }
      },
    });
    const eye = (c, ix, iy, look) => {
      ball(c, 2, 2, 21, 21, { hi: WHT.hi, l: WHT.hi, m: WHT.l, d: WHT.m, dd: WHT.d });
      c.oval(ix, iy, ix + 9, iy + 9, IRIS.d);
      c.oval(ix + 1, iy + 1, ix + 8, iy + 8, IRIS.m);
      for (let a = 0; a < 8; a++) c.set(ix + 4.5 + 3.4 * Math.cos(a * 0.785 + 0.4), iy + 4.5 + 3.4 * Math.sin(a * 0.785 + 0.4), IRIS.l); // the spokes of the iris
      c.oval(ix + 3, iy + 3, ix + 6, iy + 6, INKY);
      c.rect(ix + 2, iy + 2, ix + 3, iy + 3, WHT.hi); // the glint
      c.set(ix + 6, iy + 7, IRIS.hi);
      if (look) {
        path(c, [[18, 5], [17, 6], [16, 6], [15, 7]], hex('#b86a64')); // little veins
        path(c, [[19, 9], [18, 9], [17, 10]], hex('#b86a64'));
        dots(c, '14,4 13,5', hex('#c8908a'));
      } else {
        path(c, [[4, 15], [5, 15], [6, 14], [7, 14]], hex('#b86a64'));
        path(c, [[8, 19], [8, 18], [9, 17]], hex('#b86a64'));
        dots(c, '5,12 6,17', hex('#c8908a'));
      }
    };
    add('dolls-eye', {
      res: 4,
      w: 24,
      h: 24,
      need: 'used',
      f(c, used) {
        if (used) eye(c, 4, 9, true);
        else eye(c, 9, 4, false);
      },
    });
  }

  return done();
};
