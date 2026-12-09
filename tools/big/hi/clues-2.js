/* Clues and small things, part 2 — what is found on the floor of a bad house: a vial, a razor, teeth, feathers,
 * jars and keepsakes, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom
 * edge of its canvas. Writing is specks and scribbles, never letters. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, dark, lite, canvas, rnd } = kit;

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
    const CORK = P(C.woodPale),
      GLS = { hi: hex('#a8c4a0'), l: hex('#6f946c'), m: hex('#46684a'), d: hex('#2f4a36'), dd: hex('#1f3226') }; // bottle green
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

  /** A picture in letters put down turned: o 0 as written, 1 lying with its top to the left, 2 lying with its top to the right, 3 upside down. */
  const artT = (c, x, y, rows, pal, o) => {
    const h = rows.length,
      w = Math.max(...rows.map((r) => r.length));
    rows.forEach((r, j) =>
      [...r].forEach((ch, i) => {
        if (!pal[ch]) return;
        if (o === 1) c.set(x + j, y + i, pal[ch]);
        else if (o === 2) c.set(x + h - 1 - j, y + i, pal[ch]);
        else if (o === 3) c.set(x + i, y + h - 1 - j, pal[ch]);
        else c.set(x + i, y + j, pal[ch]);
      })
    );
    return w;
  };
  /** Blood soaked into whatever is drawn inside an oval: every tone turns to its red. */
  const soak = (c, cx, cy, rx, ry, from) => {
    const to = [BLD.l, BLD.m, BLD.m, BLD.d, BLD.dd];
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const p = c.get(x, y),
          r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (!p || r > 1) continue;
        const i = [from.hi, from.l, from.m, from.d, from.dd].indexOf(p);
        if (i >= 0) c.set(x, y, r < 0.3 && i < 4 ? to[i + 1] : to[i]);
      }
  };

  /* ---------- teeth ---------- */
  {
    const TP = { h: BONE.hi, w: BONE.l, s: BONE.m, d: BONE.d, r: BLD.m, R: BLD.l, q: BLD.d },
      MOLAR = ['.hw.ww', 'hwwwws', 'wwwwws', 'wwwwss', '.wwss.', '.ws.sr', '.wr.sr', '.r...r'],
      FANG = ['.hw.', 'hwws', 'wwws', 'wwss', '.wss', '.ws.', '.sr.', '.r..'];
    add('teeth-pulled', {
      res: 3,
      w: 27,
      h: 15,
      need: 'used',
      f(c, used) {
        if (used) {
          c.row(12, 3, 23, BLD.m); // the blood has run together under them
          c.row(11, 6, 21, BLD.m);
          c.row(12, 7, 15, BLD.d);
          dots(c, '8,10 13,10 20,10 8,9', BLD.m);
          dots(c, '8,11 13,11 20,11', BLD.l);
        }
        artT(c, 2, 5, MOLAR, TP, 3); // crowns down, roots in the air
        artT(c, 9, 5, FANG, TP, 3);
        artT(c, 14, 5, MOLAR, TP, 0);
        artT(c, 21, 5, FANG, TP, 3);
        dots(c, '15,11 15,12 19,11', BLD.q);
        if (used) dots(c, '3,7 6,7 10,7 22,7 15,10 19,10 4,8', BLD.R);
      },
    });
    const G = { h: hex('#f0dc8c'), l: hex('#d8b84e'), m: hex('#b8963a'), d: hex('#8a6c28'), k: hex('#5c471c'), B: BONE.hi, b: BONE.l, s: BONE.d, r: BLD.m, q: BLD.d };
    add('tooth-gold', {
      res: 4,
      w: 20,
      h: 20,
      need: 'used',
      f(c, used) {
        art(c, 2, 2, [
          '...hhl....ll....',
          '..hllmm..lmmmd..',
          '.hllmmmmmmmmmdd.',
          '.hlmmmmmmmmmmdd.',
          '.llmkmmmmmkmmdd.',
          '.lmmkkmmmmkkmdk.',
          '.lmmmmmmmmmmddk.',
          '..dmmmmmmmmddk..',
          '..bBBbbbbbbss...',
          '..BBbbbsbbbbs...',
          '..Bbbbs.sbbbs...',
          '..Bbbs...bbbs...',
          '..Bbbs...bbss...',
          '...bbs....bs....',
          '...bs.....bs....',
          '...s......s.....',
        ], G);
        if (used)
          art(c, 2, 12, ['..rrbs...rbbs...', '..rrrs...rrss...', '...rrq....rq....', '...rq.....rq....', '...q......q.....'], G); // fresh from the jaw
      },
    });
  }

  /* ---------- the rag ---------- */
  add('cloth-bloody', {
    res: 3,
    w: 27,
    h: 21,
    need: 'used',
    f(c, used) {
      c.poly([[4, 6], [9, 4], [14, 5], [20, 3], [24, 7], [23, 12], [24, 16], [20, 18], [16, 17], [12, 18], [7, 18], [2, 17], [3, 12], [2, 9]], WHT.l);
      c.poly([[15, 5], [20, 3], [24, 7], [23, 12], [19, 10]], WHT.m); // a corner folded over
      c.poly([[3, 13], [8, 14], [10, 18], [2, 17]], WHT.m);
      path(c, [[9, 4], [10, 8], [9, 12], [8, 14]], WHT.d); // the creases
      path(c, [[15, 5], [19, 10], [23, 12]], WHT.d);
      path(c, [[10, 18], [13, 14], [17, 13], [19, 10]], WHT.d);
      path(c, [[10, 5], [11, 8], [10, 12]], WHT.hi);
      path(c, [[5, 6], [8, 5]], WHT.hi);
      path(c, [[14, 14], [17, 14]], WHT.hi);
      dots(c, '4,7 3,10 20,4 21,5', WHT.hi);
      c.row(18, 7, 12, WHT.d);
      c.row(17, 16, 20, WHT.d);
      c.clearRect(5, 18, 5, 18); // the torn edge
      c.clearRect(9, 18, 9, 18);
      c.clearRect(13, 17, 14, 18);
      c.clearRect(22, 16, 24, 16);
      c.clear(2, 13);
      c.clear(24, 10);
      dots(c, '14,19 6,19', WHT.m); // loose threads
      if (used) {
        soak(c, 13, 11, 10.5, 7.2, WHT);
        dots(c, '3,16 22,16 5,5', BLD.m);
      } else {
        soak(c, 13, 10.5, 4.6, 3.6, WHT);
        dots(c, '19,13 7,12 17,15 8,8 18,7', BLD.m);
        dots(c, '6,15', BLD.l);
      }
    },
  });

  /* ---------- bones ---------- */
  {
    /** One finger bone lying along a row: knuckles at both ends, a waist between. */
    const phalanx = (c, x, y, len, r, tip) => {
      c.row(y - 1, x + 1, x + len - 2, BONE.l);
      c.row(y, x + 1, x + len - 2, BONE.m);
      if (r > 1) c.row(y + 1, x + 1, x + len - 2, BONE.d);
      c.rect(x, y - r, x + 1, y + r, BONE.l); // the knuckle
      c.row(y - r, x, x + 1, BONE.hi);
      c.row(y + r, x, x + 1, BONE.d);
      c.set(x, y, BONE.d);
      c.set(x + 2, y - r + 1, BONE.l);
      c.set(x + 2, y + r - 1, BONE.d);
      if (tip) {
        c.set(x + len - 1, y, BONE.m); // the last one comes to a point
        c.set(x + len - 1, y - 1, BONE.l);
        return;
      }
      c.rect(x + len - 2, y - r + 1, x + len - 1, y + r - 1, BONE.l);
      c.row(y - r + 1, x + len - 2, x + len - 1, BONE.hi);
      c.row(y + r - 1, x + len - 2, x + len - 1, BONE.d);
      c.col(x + len - 1, y - r + 2, y + r - 1, BONE.m);
    };
    add('bone-finger', {
      res: 3,
      w: 27,
      h: 15,
      need: 'used',
      u: [27, 18],
      f(c, used) {
        if (!used) {
          phalanx(c, 2, 9, 10, 3);
          phalanx(c, 13, 9, 7, 2);
          phalanx(c, 21, 10, 4, 2, true);
          dots(c, '5,8 6,8 15,8', BONE.hi);
          dots(c, '8,10 17,10', BONE.dd); // old cracks
          return;
        }
        phalanx(c, 2, 6, 10, 3); // crooked, as if it beckons
        tilted(c, 9, 7, (t) => phalanx(t, 1, 3, 7, 2), 40, 15.5, 9);
        tilted(c, 7, 7, (t) => phalanx(t, 1, 3, 4, 2, true), 100, 19, 13.5);
        dots(c, '5,5 6,5', BONE.hi);
        dots(c, '8,7', BONE.dd);
      },
    });
    const J = { h: BONE.hi, l: BONE.l, m: BONE.m, d: BONE.d, k: BONE.dd };
    add('bone-jaw', {
      res: 3,
      w: 27,
      h: 18,
      need: 'used',
      u: [33, 18],
      f(c, used) {
        art(c, 2, 2, [
          'hl...................hl',
          'll...................lm',
          'lm...................md',
          'lmm.................lmd',
          'lmm.................mmd',
          'lmm.................mmd',
          '.lm.................md.',
          '.lmm...............mmd.',
          '.lmmlllllllllllllllmmd.',
          '..lmmmmmmmmmmmmmmmmmd..',
          '..lmmkmmmmmmmmmmmkmdd..',
          '...mmmmmmmmmmmmmmmdd...',
          '....dmmmmlllmmmmddd....',
          '......ddddmmdddd.......',
        ], J);
        const gone = used ? [1, 4] : [];
        for (let i = 0; i < 6; i++) {
          const x = 6 + i * 3 - (i > 2 ? 0 : 1),
            tall = i === 0 || i === 5 ? 2 : 3;
          if (gone.includes(i)) {
            c.row(10, x, x + 1, BONE.dd); // an empty socket
            continue;
          }
          c.rect(x, 10 - tall, x + 1, 9, WHT.l);
          c.set(x, 10 - tall, WHT.hi);
          c.col(x + 1, 11 - tall, 9, WHT.m);
          c.set(x + 1, 9, WHT.d);
        }
        dots(c, '9,13 18,12', BONE.dd); // a hairline crack
        dots(c, '10,13', BONE.d);
        if (used) {
          art(c, 27, 11, ['.hw.', 'hwws', 'wwws', '.ws.', '.ws.'], { h: WHT.hi, w: WHT.l, s: WHT.d }); // knocked out
          art(c, 28, 7, ['hw', 'ws', 'ws'], { h: WHT.hi, w: WHT.l, s: WHT.d });
        }
      },
    });
  }

  /* ---------- feathers ---------- */
  /** A feather from the tip of its quill x0, y0 to its point x1, y1: p the vane's tones, q the quill, cuts: where the vane has split. */
  const feather = (c, x0, y0, x1, y1, wide, p, q, cuts = []) => {
    const L = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / L,
      uy = (y1 - y0) / L;
    for (let y = Math.min(y0, y1) - 6; y <= Math.max(y0, y1) + 6; y++)
      for (let x = Math.min(x0, x1) - 6; x <= Math.max(x0, x1) + 6; x++) {
        const t = ((x - x0) * ux + (y - y0) * uy) / L,
          d = (x - x0) * uy - (y - y0) * ux; // > 0: the side toward the light for a feather leaning right
        if (t < 0 || t > 1) continue;
        let w = t < 0.2 ? 0 : t < 0.5 ? wide * Math.sqrt((t - 0.2) / 0.3) : wide * (1 - ((t - 0.5) / 0.5) ** 2 * 0.85);
        for (const [ct, side] of cuts) if (Math.abs(t - ct) < 0.035 && Math.sign(d) === side) w *= 0.35;
        const a = Math.abs(d);
        if (a <= 0.55) c.set(x, y, t < 0.22 ? q.l : t > 0.9 ? p.m : q.m);
        else if (a <= w) {
          const barb = Math.floor(t * L * 1.3 + a * 0.9) % 3 === 0;
          c.set(x, y, d > 0 ? (barb ? p.m : a > w - 1 ? p.l : p.hi) : barb ? p.dd : a > w - 1 ? p.d : p.m);
        }
      }
  };
  {
    const CROW = { hi: hex('#56607c'), l: hex('#3c4258'), m: hex('#2a2c3a'), d: hex('#1e1d28'), dd: hex('#14131a') },
      QUILL = { l: hex('#b0aa98'), m: hex('#6e6c74') },
      DOVE = { hi: WHT.hi, l: WHT.l, m: WHT.m, d: WHT.d, dd: WHT.dd },
      DQ = { l: hex('#c8c0a8'), m: hex('#a8a294') };
    add('feather-black', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      u: [24, 27],
      f(c, used) {
        feather(c, 2, 21, 20, 3, 4.6, CROW, QUILL, [[0.48, 1], [0.7, -1], [0.82, 1]]);
        if (used) {
          feather(c, 12, 24, 21, 19, 2.2, CROW, QUILL); // and a smaller one fallen after it
          dots(c, '5,24 6,23 7,24', CROW.m); // a pinch of down
          dots(c, '6,24', CROW.l);
        }
      },
    });
    add('feathers-white', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      f(c, used) {
        feather(c, 13, 21, 24, 9, 3.2, DOVE, DQ, [[0.6, 1]]);
        feather(c, 15, 9, 23, 2, 2.2, DOVE, DQ);
        feather(c, 2, 20, 13, 3, 3.8, DOVE, DQ, [[0.5, -1], [0.75, 1]]);
        dots(c, '12,4 13,3 12,5 11,6 12,6', BLD.m); // a red tip
        dots(c, '11,5', BLD.l);
        if (used) {
          dots(c, '8,11 9,11 9,12 8,12 7,13 10,10 20,13 21,13 21,12 22,12 19,15 20,5 21,4 20,4 4,18 5,17', BLD.m);
          dots(c, '9,10 21,11 6,15 17,17 18,7', BLD.l);
          dots(c, '8,13 20,14', BLD.d);
        }
      },
    });
  }

  /* ---------- jars ---------- */
  {
    const DEEP = hex('#1c2a2e'),
      TIN = P(hex('#7a7468'));
    /** A screw-top jar at x: inside draws what is in it; open: no lid. */
    const jar = (c, x, open, inside) => {
      c.rect(x + 3, 5, x + 13, 6, GLS.m); // the neck
      c.rect(x, 8, x + 16, 20, GLS.m);
      c.row(7, x + 1, x + 15, GLS.m);
      c.row(21, x + 1, x + 15, GLS.dd);
      c.rect(x + 1, 8, x + 15, 20, DEEP);
      c.rect(x + 4, 6, x + 12, 7, DEEP);
      c.row(20, x + 1, x + 15, GLS.d);
      c.col(x, 8, 20, GLS.l);
      c.col(x + 16, 8, 20, GLS.d);
      if (inside) inside(x);
      c.col(x + 2, 9, 16, GLS.l); // the shine down the glass
      c.col(x + 3, 9, 11, GLS.hi);
      c.set(x + 2, 18, GLS.l);
      c.col(x + 14, 10, 13, GLS.d);
      dots(c, `${x + 1},7 ${x + 2},7 ${x + 4},5`, GLS.l);
      if (open) {
        c.row(5, x + 3, x + 13, GLS.l); // the bare thread of the neck
        c.row(4, x + 3, x + 13, GLS.hi);
        c.row(4, x + 5, x + 11, DEEP);
        dots(c, `${x + 3},6 ${x + 13},6`, GLS.d);
        return;
      }
      lid(c, x + 2, 2);
    };
    const lid = (c, x, y) => {
      c.rect(x, y, x + 12, y + 3, TIN.m);
      c.row(y, x + 1, x + 11, TIN.l);
      c.row(y + 3, x, x + 12, TIN.dd);
      c.col(x, y + 1, y + 2, TIN.l);
      for (let i = 2; i <= 11; i += 2) c.col(x + i, y + 1, y + 2, TIN.d); // the grip
      dots(c, `${x + 1},${y + 1} ${x + 3},${y}`, TIN.hi);
    };
    const GLOW = hex('#e6e08a'),
      HALO = hex('#7c8a4a'),
      BUG = hex('#4a3a2c'),
      DULL = hex('#6a6a48');
    const dead = (c, x) => {
      dots(c, `${x + 3},19 ${x + 4},19 ${x + 7},19 ${x + 8},18 ${x + 11},19 ${x + 12},19 ${x + 5},18 ${x + 13},18 ${x + 9},19 ${x + 6},17`, BUG);
      dots(c, `${x + 5},19 ${x + 9},18 ${x + 13},19 ${x + 2},19 ${x + 6},18 ${x + 10},19`, DULL);
    };
    const firefly = (c, x, y) => {
      dots(c, `${x - 1},${y} ${x + 2},${y} ${x},${y - 1} ${x + 1},${y + 2} ${x - 1},${y + 1} ${x + 2},${y + 1} ${x},${y + 2} ${x + 1},${y - 1}`, HALO);
      c.rect(x, y, x + 1, y + 1, GLOW);
      c.set(x, y, hex('#f6f2c0'));
    };
    add('jar-fireflies', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      u: [30, 24],
      f(c, used) {
        jar(c, 2, used, (x) => {
          dead(c, x);
          if (!used) firefly(c, x + 9, 12);
        });
        if (used) {
          lid(c, 20, 18);
        }
      },
      after(c, view, used) {
        if (!used) return;
        firefly(c, 22, 5); // the last light, out and away
        dots(c, '20,9 19,11', HALO);
      },
    });
    const BUTTONS = [hex('#a8322a'), hex('#d4cab0'), hex('#2c3654'), hex('#b8963a'), hex('#3d6a64'), hex('#5a3a66'), hex('#d8d0b4'), hex('#6b4630')];
    const button = (c, x, y, col) => {
      c.row(y, x + 1, x + 2, lite(col));
      c.row(y + 1, x, x + 3, col);
      c.row(y + 2, x + 1, x + 2, dark(col));
      c.set(x, y + 1, lite(col));
      c.set(x + 3, y + 1, dark(col));
      if (col === BUTTONS[1] || col === BUTTONS[6]) dots(c, `${x + 1},${y + 1} ${x + 2},${y + 1}`, INKY); // two holes, like eyes
      else c.set(x + 1, y + 1, lite(col));
    };
    add('jar-buttons', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      u: [33, 24],
      f(c, used) {
        jar(c, 2, used, (x) => {
          const r = rnd(7);
          for (let j = 0; j < (used ? 3 : 4); j++)
            for (let i = 0; i < 4; i++) {
              const bx = x + 1 + i * 4 - (j % 2 ? 1 : 0) + (i === 3 && j % 2 === 0 ? -1 : 0),
                by = 17 - j * 3;
              button(c, bx, by, BUTTONS[Math.floor(r() * BUTTONS.length)]);
            }
          c.col(x + 16, 8, 20, GLS.d);
          c.col(x, 8, 20, GLS.l);
        });
        if (used) {
          lid(c, 20, 18); // the lid, and three that rolled
          button(c, 21, 14, BUTTONS[0]);
          button(c, 26, 14, BUTTONS[1]);
          button(c, 27, 10, BUTTONS[3]);
        }
      },
    });
  }

  /* ---------- the lock of hair ---------- */
  {
    const HAIR = { hi: hex('#a06c40'), l: hex('#7c4e2e'), m: hex('#5c3822'), d: hex('#42281a'), dd: hex('#2c1a12') },
      RIB = { l: hex('#4a4658'), m: hex('#2a2834'), d: hex('#18161e') };
    const lock = (c, ox, loose) => {
      for (let y = 2; y <= 21; y++) {
        const cx = ox + (y < 6 ? 0 : 1.8 * Math.sin((y - 6) / 2.9)),
          w = y < 6 ? 1.6 + (5 - y) * 0.3 : (loose ? 3.4 : 2.6) + (loose ? 2.4 : 1.4) * Math.sin((Math.PI * (y - 6)) / 17) - (y > 19 ? (y - 19) * 0.8 : 0),
          tones = [HAIR.l, HAIR.hi, HAIR.m, HAIR.l, HAIR.d, HAIR.m, HAIR.dd, HAIR.d, HAIR.dd];
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const i = Math.min(8, Math.floor(((x - cx + w) / (2 * w + 0.01)) * 9));
          if (y > 18 && (i === 2 || i === 6) && !loose) continue; // the ends part into wisps
          c.set(x, y, tones[i]);
        }
        if (loose && y > 14) {
          c.set(cx - w - 1 - (y > 18 ? 1 : 0), y, HAIR.l); // strands coming away
          c.set(cx + w + 1 + (y > 17 ? 1 : 0), y, HAIR.d);
        }
      }
    };
    add('hair-lock', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      u: [24, 24],
      f(c, used) {
        lock(c, 10, used);
        if (!used) {
          c.rect(8, 5, 12, 7, RIB.m); // the knot
          c.row(5, 8, 12, RIB.l);
          c.row(7, 8, 12, RIB.d);
          art(c, 3, 3, ['.ll..', 'lmml.', 'lmmmm', '.mmd.', '..d..'], RIB); // the bow
          art(c, 13, 3, ['..ll.', '.lmmd', 'mmmmd', '.mdd.', '..d..'], RIB);
          path(c, [[7, 8], [6, 9], [6, 11], [5, 12]], RIB.m); // its tails
          path(c, [[13, 8], [14, 9], [14, 11], [15, 13]], RIB.m);
          dots(c, '6,10 14,10', RIB.l);
          return;
        }
        path(c, [[14, 21], [16, 20], [18, 21], [20, 20], [21, 19]], RIB.m); // the ribbon, undone beside it
        path(c, [[15, 21], [17, 21], [19, 20]], RIB.l);
        path(c, [[21, 18], [20, 17], [19, 17]], RIB.m);
        c.set(21, 21, RIB.m);
      },
    });
  }

  /* ---------- the candle stub ---------- */
  {
    const WAX = { hi: hex('#efe6c8'), l: hex('#ddd2ae'), m: hex('#c4b78e'), d: hex('#a0946e'), dd: hex('#786e52') },
      DISH = { hi: hex('#d4dade'), l: hex('#aab4ba'), m: hex('#869096'), d: hex('#626c74'), dd: hex('#454c54') };
    add('candle-stub', {
      res: 4,
      w: 24,
      h: 28,
      need: 'used',
      f(c, used) {
        lathe(c, 11.5, [[20, 9.5], [21, 9.5], [22, 9], [23, 7.5], [24, 5], [25, 4.5]], DISH); // the saucer
        c.row(20, 3, 20, DISH.hi);
        c.row(21, 4, 19, DISH.dd); // its hollow
        c.row(21, 5, 18, WAX.d); // wax run into it
        c.row(21, 6, 13, WAX.m);
        c.rect(8, 13, 15, 21, WAX.m); // the stub
        c.col(8, 13, 21, WAX.l);
        c.col(9, 13, 20, WAX.hi);
        c.col(10, 14, 21, WAX.l);
        c.rect(14, 13, 15, 21, WAX.d);
        c.col(15, 14, 21, WAX.dd);
        c.row(12, 9, 14, WAX.l); // the melted top
        c.row(13, 9, 14, WAX.d);
        c.row(13, 10, 12, WAX.dd);
        dots(c, '8,12 15,12 8,13 15,13', WAX.l);
        art(c, 6, 13, ['.l', 'lh', 'lh', 'lm', 'lm', '.m', '.m'], { l: WAX.l, h: WAX.hi, m: WAX.m }); // runs of wax
        art(c, 12, 14, ['hl', 'hl', 'hl', '.l', '.l', '.d'], { l: WAX.l, h: WAX.hi, d: WAX.d });
        art(c, 16, 15, ['d.', 'dd', 'dd', '.d', '.d', '.d'], { d: WAX.d });
        dots(c, '6,20 7,20 16,21 17,21 5,21', WAX.l);
        c.col(11, 10, 12, INKY); // the wick
        c.set(12, 9, INKY);
        if (used) {
          c.set(12, 9, hex('#b3342c')); // a last red point
          return;
        }
        art(c, 9, 3, ['..o..', '..o..', '.oyo.', '.oyo.', 'oyyyo', 'oywyo', '.bwb.'], { o: C.flame, y: C.flameLight, w: hex('#f6eec0'), b: hex('#4a6a9c') });
      },
      after(c, view, used) {
        if (!used) return;
        path(c, [[12, 7], [13, 6], [13, 5], [12, 4], [11, 3], [11, 2], [12, 1]], hex('#8d8a84')); // a thread of smoke
        dots(c, '13,5 11,2', hex('#aebfc4'));
      },
    });
  }

  /* ---------- the whistle ---------- */
  add('whistle-dog', {
    res: 3,
    w: 27,
    h: 15,
    f(c) {
      const CORD = { l: hex('#96705a'), m: hex('#6e4e3e'), d: hex('#4a3428') };
      path(c, [[19, 5], [21, 3], [23, 3], [24, 5], [24, 8], [22, 10], [19, 11], [16, 12], [13, 11]], CORD.m); // the cord
      path(c, [[21, 3], [23, 3]], CORD.l);
      path(c, [[21, 10], [17, 12]], CORD.l);
      dots(c, '12,11 11,12 12,12', CORD.m); // its knot
      dots(c, '10,12 13,12', CORD.d);
      c.rect(2, 5, 9, 8, BRS.m); // the pipe, bent in the middle
      c.rect(9, 4, 17, 7, BRS.m);
      c.row(5, 2, 9, BRS.l);
      c.row(4, 9, 17, BRS.l);
      c.row(6, 3, 8, BRS.hi);
      c.row(5, 10, 16, BRS.hi);
      c.row(8, 2, 9, BRS.dd);
      c.row(7, 10, 17, BRS.dd);
      c.col(9, 5, 7, BRS.d); // the kink
      c.set(8, 8, BRS.d);
      c.col(2, 5, 8, BRS.l); // the mouthpiece
      c.rect(5, 5, 6, 6, INKY); // the slot
      c.col(15, 4, 7, BRS.d); // a band
      c.rect(18, 4, 19, 7, BRS.d); // the ring for the cord
      c.set(18, 4, BRS.l);
      c.set(19, 5, INKY);
      c.set(12, 6, hex('#5a7a62')); // verdigris
    },
  });

  /* ---------- the black king ---------- */
  {
    const EB = { hi: hex('#77758e'), l: hex('#4c4a62'), m: hex('#302e3e'), d: hex('#201e2a'), dd: hex('#14131a') };
    const king = (c) => {
      c.rect(6, 0, 7, 4, EB.m); // the cross
      c.rect(4, 1, 9, 2, EB.m);
      c.col(6, 0, 4, EB.l);
      c.row(1, 4, 6, EB.hi);
      c.set(9, 2, EB.d);
      lathe(c, 6.5, [[5, 3.5], [6, 3.5], [7, 2.5], [8, 2.5], [9, 3.5], [10, 3.5], [11, 2.5], [15, 2.5], [16, 3.5], [17, 3.5], [18, 4.5], [19, 4.5], [20, 5.5], [21, 6.5], [22, 6.5]], EB);
      c.row(5, 3, 9, EB.l);
      dots(c, '3,5 5,5 7,5 9,5', EB.hi); // the points of the crown
      c.row(10, 3, 10, EB.d); // the collar
      c.row(19, 2, 11, EB.d);
      c.row(22, 1, 12, EB.dd);
      dots(c, '4,12 4,13 4,14 4,15 3,20 5,6 5,7', EB.hi); // the polish
      dots(c, '8,15 9,14', EB.l); // a chip
    };
    add('chess-piece', {
      res: 3,
      w: 18,
      h: 27,
      need: 'used',
      u: [27, 27],
      f(c, used) {
        const t = canvas(14, 23);
        king(t);
        if (!used) return c.stamp(t, 2, 2);
        for (let y = 0; y < 23; y++) for (let x = 0; x < 14; x++) if (t.get(x, y)) c.set(2 + y, 11 + x, t.get(x, y)); // fallen
      },
    });
  }

  /* ---------- the ace of spades ---------- */
  {
    const CARD = { hi: hex('#f0ecde'), l: hex('#e0dbc8'), m: hex('#c8c2ae'), d: hex('#a6a08e'), dd: hex('#7e7868') },
      BACK = hex('#9a3a34'),
      SPADE = ['....k....', '...kkk...', '..kkkkk..', '.kkkkkkk.', 'kkkkkkkkk', 'kkkkkkkkk', 'kkk.k.kkk', '.k..k..k.', '...kkk...', '..kkkkk..'];
    const blank = (c) => {
      c.rect(2, 2, 18, 24, CARD.l);
      c.clear(2, 2);
      c.clear(2, 24);
      c.clear(18, 24);
      c.row(2, 3, 14, CARD.hi);
      c.col(2, 3, 23, CARD.hi);
      c.row(24, 3, 17, CARD.d);
      c.col(18, 6, 23, CARD.m);
      c.clearRect(15, 2, 18, 5); // the corner bent over
      c.poly([[15, 2], [15, 5], [18, 5]], CARD.m);
      c.set(15, 2, null);
      path(c, [[15, 3], [15, 5], [17, 5]], CARD.d);
      c.set(16, 4, CARD.hi);
      path(c, [[5, 16], [9, 14], [14, 15]], CARD.m); // an old crease
    };
    const blood = (c) => {
      c.poly([[2, 19], [5, 20], [8, 23], [9, 24], [3, 24], [2, 23]], BLD.m);
      c.clear(2, 24);
      dots(c, '3,20 4,21 5,22 6,23', BLD.d);
      dots(c, '3,22 4,23 3,23', BLD.l);
      dots(c, '7,20 10,23 6,18', BLD.m);
    };
    add('card-ace-spades', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used',
      sw: 9,
      f(c, used) {
        blank(c);
        if (used) {
          c.rect(4, 4, 16, 22, BACK); // its back
          c.clearRect(15, 2, 18, 5);
          c.poly([[15, 2], [15, 5], [18, 5]], CARD.m);
          c.set(15, 2, null);
          c.rect(14, 4, 14, 5, BACK);
          for (let y = 5; y <= 21; y++) for (let x = 5; x <= 15; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) c.set(x, y, CARD.l); // a lattice
          c.frame(4, 4, 16, 22, BACK);
          c.clearRect(15, 2, 18, 5);
          c.poly([[15, 2], [15, 5], [18, 5]], CARD.m);
          c.set(15, 2, null);
          path(c, [[15, 3], [15, 5], [17, 5]], CARD.d);
          c.oval(8, 11, 12, 15, BACK);
          c.set(10, 13, CARD.l);
        } else {
          art(c, 6, 8, SPADE, { k: INKY });
          art(c, 4, 4, ['.k.', 'kkk', 'kkk', '.k.'], { k: INKY }); // the corner marks
          art(c, 14, 19, ['.k.', 'kkk', 'kkk', '.k.'], { k: INKY });
        }
        blood(c);
      },
      s(c) {
        for (let y = 2; y <= 24; y++) {
          const x = y < 6 ? 5 : y < 16 ? 4 : 3; // it has taken a bend
          c.set(x, y, CARD.l);
          c.set(x + 1, y, CARD.d);
        }
        dots(c, '6,2 6,3', CARD.m);
        dots(c, '3,21 3,22 3,23 3,24 4,23 4,24', BLD.m);
      },
    });
  }

  /* ---------- the bone dice ---------- */
  {
    const PIP = hex('#2a1e1c');
    /** One die, seen a little from above: front, top and side are which pips show (1 to 6). */
    const die = (c, x, y, front, top, side) => {
      for (let j = 0; j < 4; j++) c.row(y + j, x + 3 - j, x + 12 - j, j ? BONE.hi : BONE.l); // the top
      c.rect(x, y + 4, x + 9, y + 13, BONE.l); // the front
      c.row(y + 13, x, x + 9, BONE.m);
      c.col(x, y + 5, y + 12, BONE.hi);
      for (let i = 1; i <= 3; i++) c.col(x + 9 + i, y + 4 - i, y + 13 - i, i === 3 ? BONE.dd : BONE.d); // the side
      c.row(y + 4, x, x + 9, BONE.hi);
      const on = (n, k) => [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n - 1].includes(k);
      for (let k = 0; k < 9; k++) {
        const i = k % 3,
          j = Math.floor(k / 3);
        if (on(front, k)) {
          c.rect(x + 1 + i * 3, y + 5 + j * 3, x + 2 + i * 3, y + 6 + j * 3, PIP);
          c.set(x + 2 + i * 3, y + 6 + j * 3, hex('#5a4038'));
        }
        if (on(top, k)) c.set(x + 5 + i * 3 - j - (j > 1 ? 1 : 0), y + j + (j > 1 ? 1 : 0), PIP);
        if (on(side, k)) c.set(x + 10 + i, y + 5 + j * 3 - i, PIP);
      }
      dots(c, `${x + 6},${y + 12} ${x + 7},${y + 11} ${x + 8},${y + 11}`, BONE.d); // a crack
    };
    add('dice-bone', {
      res: 3,
      w: 33,
      h: 21,
      need: 'used',
      f(c, used) {
        if (used) {
          die(c, 17, 2, 1, 4, 2); // one and one
          die(c, 2, 5, 1, 2, 3);
        } else {
          die(c, 17, 2, 3, 2, 6);
          die(c, 2, 5, 5, 4, 1);
        }
      },
    });
  }

  /* ---------- thimble, needle and black thread ---------- */
  add('thimble-needle', {
    res: 3,
    w: 27,
    h: 18,
    need: 'used',
    u: [30, 21],
    f(c, used) {
      const b = c.h - 3,
        y0 = b - 11,
        THR = hex('#45415a'),
        THL = hex('#6a6682');
      lathe(c, 6.5, [[y0, 2.5], [y0 + 1, 3.5], [y0 + 2, 4.5], [y0 + 9, 4.5], [y0 + 10, 5.5], [y0 + 11, 5.5]], STL); // the thimble
      c.row(y0, 5, 7, STL.l);
      c.row(y0 + 10, 1, 12, STL.l);
      c.row(y0 + 10, 2, 5, STL.hi);
      c.row(y0 + 11, 1, 12, STL.d);
      c.row(y0 + 9, 2, 11, STL.dd);
      for (let j = 0; j < 6; j++) for (let x = 3 + (j % 2); x <= 10; x += 2) c.set(x, y0 + 2 + j, x < 6 ? STL.m : STL.dd); // the dimples
      dots(c, `3,${y0 + 4} 3,${y0 + 6}`, STL.hi);
      const nx = 15;
      c.line(nx, b, nx + 4, b - 11, STL.l); // the needle
      c.line(nx + 1, b, nx + 5, b - 11, STL.d);
      c.set(nx, b, STL.hi);
      c.set(nx + 4, b - 10, INKY); // its eye
      c.set(nx + 4, b - 12, STL.l);
      if (!used) {
        path(c, [[20, 5], [22, 5], [24, 7], [24, 11], [22, 14], [23, 15], [24, 15]], THR); // the thread
        dots(c, '24,8 24,9 22,5', THL);
        return;
      }
      path(c, [[20, 8], [23, 8], [26, 10], [27, 13], [25, 16], [22, 17], [23, 18], [27, 18]], THR); // run out long across the floor
      dots(c, '27,11 27,12 24,16 22,8', THL);
    },
  });

  /* ---------- the broken spectacles ---------- */
  {
    const LENS = { hi: hex('#d6e4e4'), l: hex('#a9c2c6'), m: hex('#86a4aa'), d: hex('#66868e') };
    const rim = (c, x, y, glass) => {
      c.oval(x, y, x + 10, y + 10, BRS.m);
      for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) if (c.get(x + i, y + j) === BRS.m) c.set(x + i, y + j, i + j < 7 ? BRS.hi : i + j > 13 ? BRS.d : BRS.l);
      c.oval(x + 1, y + 1, x + 9, y + 9, glass ? LENS.m : BRS.dd);
      if (!glass) {
        for (let j = 2; j <= 8; j++) for (let i = 2; i <= 8; i++) if (((i - 5) / 3.6) ** 2 + ((j - 5) / 3.6) ** 2 <= 1) c.clear(x + i, y + j); // nothing in it
        return;
      }
      c.oval(x + 1, y + 1, x + 8, y + 8, LENS.l);
      c.line(x + 3, y + 5, x + 5, y + 3, LENS.hi); // the shine
      c.line(x + 3, y + 7, x + 7, y + 3, LENS.hi);
      dots(c, `${x + 7},${y + 8} ${x + 8},${y + 7} ${x + 8},${y + 6}`, LENS.d);
    };
    add('spectacles-broken', {
      res: 3,
      w: 33,
      h: 18,
      need: 'used',
      f(c, used) {
        rim(c, 3, 5, !used);
        rim(c, 19, 5, true);
        path(c, [[14, 9], [15, 8], [17, 8], [18, 9]], BRS.l); // the bridge
        path(c, [[14, 10], [15, 9], [17, 9], [18, 10]], BRS.d);
        path(c, [[3, 8], [2, 7], [2, 5], [3, 4]], BRS.m); // one arm folded behind
        path(c, [[29, 8], [30, 6], [30, 4], [29, 2]], BRS.m); // the other bent up and away
        c.set(30, 5, BRS.hi);
        c.set(29, 2, BRS.l);
        path(c, [[24, 10], [22, 7], [21, 7]], WHT.hi); // the cracked glass
        path(c, [[24, 10], [26, 7], [26, 6]], WHT.hi);
        path(c, [[24, 10], [27, 12], [28, 12]], WHT.hi);
        path(c, [[24, 10], [23, 13], [22, 14]], WHT.hi);
        c.set(24, 10, INKY);
        c.poly([[24, 11], [26, 12], [25, 14]], INKY); // a piece gone
        if (used) {
          c.poly([[21, 8], [23, 10], [22, 13], [20, 11]], INKY); // and more of it
          c.poly([[25, 7], [27, 8], [28, 11], [25, 10]], INKY);
          dots(c, '9,16 12,15 13,16', LENS.l); // the other lens, in bits on the floor
          dots(c, '10,16', LENS.hi);
        }
      },
    });
  }

  /* ---------- the glove ---------- */
  {
    const LEA = { h: hex('#716d82'), l: hex('#4b485e'), m: hex('#302e3e'), d: hex('#201e2a'), k: hex('#14131a'), s: hex('#57546a'), b: BRS.l, r: BLD.m, R: BLD.l, q: BLD.d };
    add('glove-single', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      f(c, used) {
        art(c, 2, 2, [
          '......hl..hl........',
          '.....lmmdlmmd.hl....',
          '..hl.lmmdlmmdlmmd...',
          '.lmmdlmmdlmmdlmmd...',
          '.lmmdlmmdlmmdlmmd...',
          '.lmmdlmmdlmmdlmmd...',
          '.lmmdhmmdhmmdlmmd...',
          '.lmmdlmmdlmmdlmmd.hl',
          '.lmmklmmklmmklmmdlmd',
          '.lmmmmmmmmmmmmmmkmmd',
          '.lmmmmmmmmmmmmmmmmmd',
          '.lmmsmmmsmmmsmmmmmd.',
          '.lhmsmmmsmmmsmmmmd..',
          '.lhmsmmmsmmmsmmmd...',
          '..lmmmmmmmmmmmmd....',
          '..lmmmmmmmmmmmdd....',
          '...kkkkkkkkkkkk.....',
          '...lhmmmmbmmmmd.....',
          '...lmmmmmmmmmmd.....',
          '...ddddddddddd......',
        ], LEA);
        if (used)
          art(c, 2, 2, [
            '......RR..RR........',
            '.....RrrqRrrq.RR....',
            '..RR.rrrqrrrqRrrq...',
            '.RrrqrqrqrrqqRrrq...',
            '.rrrq.r...r..rqrq...',
            '.rqrq.........r.....',
            '..r.................',
          ], LEA); // the fingers have been in something
      },
    });
  }

  /* ---------- the child's shoe ---------- */
  {
    const SH = { h: hex('#8a5a48'), l: hex('#6a4034'), m: hex('#4e2e28'), d: hex('#38201e'), k: hex('#1e1416'), s: hex('#5c3830'), g: BRS.hi, G: BRS.m, w: hex('#a8926c'), o: hex('#2a2024'), e: C.earth, E: hex('#7a5c44'), f: hex('#3e2c22') };
    add('shoe-child', {
      res: 3,
      w: 24,
      h: 18,
      need: 'used',
      u: [27, 18],
      f(c, used) {
        art(c, 2, 2, [
          '..hlll..............',
          '.lkkkkl.............',
          '.lkkkkml............',
          '.lmkkkmssG..........',
          '.lmmkmmsgGsl........',
          '.lmmmmmmssmmlll.....',
          '.lmmmmmmmmmmmhhll...',
          '.lmmmmmmmmmmhhhmml..',
          '.lmmmmmmmmmmmhmmmml.',
          '.dmmmmmmmmmmmmmmmmd.',
          '.dddmmmmmmmmmmmmddd.',
          'wwwwwwwwwwwwwwwwwwww',
          'oooooooooooooooooooo',
          'oooo..oooooooooooo..',
        ], SH);
        dots(c, '8,11 10,11 12,11 14,12', SH.d); // punched holes over the toe
        if (!used) return;
        art(c, 2, 9, [
          '....................',
          '..............eE....',
          '...e.......eeEeeee..',
          '..eEe....eeefeeeeeEe.',
          '.eeefe..eeeeeeefeeeeeE.',
          'eefe....efeeeeeeefeeeeee',
        ], SH); // clogged with mud
      },
    });
  }

  /* ---------- the hair ribbon ---------- */
  {
    const RR = { hi: hex('#d2604e'), l: hex('#b3382e'), m: hex('#8f2a26'), d: hex('#6a1e1e'), dd: hex('#481418') },
      DIRT = hex('#5c4434');
    add('ribbon-hair', {
      res: 4,
      w: 28,
      h: 28,
      need: 'used',
      u: [40, 20],
      f(c, used) {
        if (used) {
          for (let x = 2; x <= 37; x++) {
            const y = 10 + Math.round(3.4 * Math.sin((x - 2) / 4.4)),
              up = Math.cos((x - 2) / 4.4) < 0; // undone: it lies in waves
            c.col(x, y, y + 4, up ? RR.l : RR.d);
            c.set(x, y, up ? RR.hi : RR.m);
            c.set(x, y + 4, up ? RR.m : RR.dd);
          }
          c.clear(2, 12);
          c.clear(3, 12);
          c.clear(2, 11);
          c.clear(2, 13);
          c.clear(37, 9);
          c.clear(36, 9);
          c.clear(37, 8);
          c.clear(37, 10);
          dots(c, '8,14 9,15 17,9 18,10 18,9 26,13 27,14 30,10 12,13', DIRT);
          dots(c, '21,8 22,9', RR.dd); // where the knot was
          return;
        }
        c.poly([[10, 13], [5, 25], [9, 25], [13, 14]], RR.d); // the tails
        c.poly([[14, 14], [17, 25], [22, 24], [16, 13]], RR.m);
        c.col(6, 22, 25, RR.m);
        c.clear(7, 25);
        c.clear(19, 25);
        c.clear(20, 25);
        path(c, [[15, 14], [18, 24]], RR.l);
        c.poly([[12, 10], [5, 3], [2, 5], [2, 14], [5, 16], [12, 12]], RR.m); // the loops
        c.poly([[14, 10], [21, 3], [25, 5], [25, 14], [22, 16], [14, 12]], RR.m);
        path(c, [[5, 3], [11, 9]], RR.hi);
        path(c, [[4, 4], [2, 5], [2, 13]], RR.l);
        path(c, [[21, 3], [15, 9]], RR.l);
        path(c, [[22, 3], [25, 5]], RR.hi);
        c.poly([[6, 8], [11, 11], [6, 13]], RR.dd); // the dark inside the folds
        c.poly([[21, 8], [16, 11], [21, 13]], RR.dd);
        path(c, [[3, 15], [5, 16], [11, 12]], RR.d);
        path(c, [[25, 14], [22, 16], [15, 12]], RR.dd);
        c.col(25, 6, 13, RR.d);
        c.rect(11, 8, 15, 13, RR.l); // the knot
        c.row(8, 12, 14, RR.hi);
        c.row(13, 11, 15, RR.d);
        c.col(15, 9, 12, RR.d);
        c.col(13, 10, 12, RR.m);
        dots(c, '4,10 5,11 20,6 23,11 8,20 7,22 18,20 19,21 9,6', DIRT); // dirt from where it lay
      },
    });
  }

  /* ---------- coffin nails ---------- */
  {
    const FE = { hi: hex('#9a9aa6'), l: hex('#70707c'), m: hex('#50505c'), d: hex('#383842'), dd: hex('#25252c') },
      RUST = hex('#84482a');
    /** A cut nail, point down: head at x, y, len long. */
    const nail = (c, x, y, len) => {
      c.rect(x, y, x + 7, y + 2, FE.m); // the hammered head
      c.row(y, x + 1, x + 6, FE.hi);
      c.row(y + 2, x, x + 7, FE.d);
      c.set(x, y + 1, FE.l);
      for (let j = 3; j < len; j++) {
        const w = j < len * 0.5 ? 4 : j < len * 0.75 ? 3 : j < len - 2 ? 2 : 1,
          x0 = x + 2 + (w < 3 ? 1 : 0);
        c.row(y + j, x0, x0 + w - 1, FE.m);
        c.set(x0, y + j, FE.l);
        if (w > 1) c.set(x0 + w - 1, y + j, FE.dd);
      }
      dots(c, `${x + 3},${y + 6} ${x + 4},${y + 11} ${x + 3},${y + 12} ${x + 5},${y + 1}`, RUST);
    };
    add('nail-coffin', {
      res: 4,
      w: 20,
      h: 28,
      need: 'used',
      u: [24, 24],
      f(c, used) {
        if (!used) {
          tilted(c, 8, 20, (t) => nail(t, 0, 0, 20), 24, 7, 15.5); // one leaning behind
          tilted(c, 8, 18, (t) => nail(t, 0, 0, 18), -20, 13.5, 16.5);
          nail(c, 6, 2, 24);
          return;
        }
        nail(c, 2, 2, 13); // bent over double by the claw of a hammer
        art(c, 4, 15, [
          'lmmd..............',
          'lmmmd.............',
          '.lmmmllllllll.....',
          '.lmmmmmmmmmmmlll..',
          '..dmmmmmmmmmmmmml.',
          '...ddddddddddd....',
        ], { l: FE.l, m: FE.m, d: FE.dd });
        dots(c, '7,17 12,18 6,10 5,8', RUST);
        dots(c, '8,17 9,17', FE.hi);
      },
    });
  }

  /* ---------- the servants' bell ---------- */
  {
    const WD = P(C.wood),
      FE = P(C.iron);
    const bell = (c, swing) => {
      lathe(c, 13.5, [[2, 1.5], [3, 2.5], [6, 2.5], [7, 1.5], [8, 1.5], [9, 2.5]], WD); // the handle
      c.row(5, 11, 16, WD.d);
      lathe(c, 13.5, [[10, 2.5], [11, 3.5], [12, 4.5], [14, 5.5], [18, 6.5], [20, 7.5], [21, 8.5], [22, 10.5], [23, 11.5]], BRS);
      c.row(10, 11, 16, BRS.hi); // the ferrule
      c.row(23, 2, 25, BRS.d);
      c.row(22, 3, 12, BRS.hi); // the lip
      c.row(19, 6, 20, BRS.d); // a turned line
      dots(c, '9,13 9,14 8,15 8,16 8,17 7,20', BRS.hi);
      const x = 12 + swing;
      c.rect(x, 24, x + 2, 25, FE.m); // the clapper
      c.set(x, 24, FE.l);
      c.set(x + 2, 25, FE.dd);
    };
    add('bell-small', {
      res: 4,
      w: 28,
      h: 28,
      need: 'used',
      f(c, used) {
        if (!used) return bell(c, 0);
        tilted(c, 28, 28, (t) => bell(t, 5), 14, 14.5, 14);
      },
      after(c, view, used) {
        if (!used) return;
        const W = hex('#e4dfd0');
        path(c, [[2, 7], [3, 5], [5, 3]], W); // it rings
        path(c, [[5, 9], [6, 7]], W);
        path(c, [[24, 2], [26, 4], [27, 6]], W);
        path(c, [[23, 5], [24, 7]], W);
      },
    });
  }

  /* ---------- the hourglass ---------- */
  {
    const WD = P(C.woodDark, { hi: hex('#9a7252'), l: hex('#73503a') }),
      SAND = { l: hex('#d2ba74'), m: hex('#a8904e'), d: hex('#7e6a38') },
      DEEP = hex('#22323a');
    add('hourglass-sand', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      f(c, used) {
        for (let y = 5; y <= 18; y++) {
          const r = y <= 11 ? 0.5 + 5 * Math.sqrt((11.5 - y) / 6.5) : 0.5 + 5 * Math.sqrt((y - 11.5) / 6.5);
          for (let x = Math.ceil(10 - r); x <= Math.floor(10 + r); x++) c.set(x, y, DEEP);
          c.set(Math.ceil(10 - r), y, GLS.l); // the glass
          c.set(Math.floor(10 + r), y, GLS.d);
        }
        dots(c, '6,6 6,7 7,8 6,16 6,17 7,15', GLS.hi);
        if (!used) {
          c.row(9, 9, 11, SAND.m); // the last of it
          c.row(10, 9, 11, SAND.d);
          c.set(10, 8, SAND.l);
          c.col(10, 11, 14, SAND.l); // falling
          c.row(18, 6, 14, SAND.d);
          c.row(17, 6, 14, SAND.m);
          c.row(16, 7, 13, SAND.m);
          c.row(15, 9, 11, SAND.l);
          c.row(16, 8, 10, SAND.l);
        } else {
          c.row(18, 6, 14, SAND.d); // all of it, run through
          c.rect(6, 16, 14, 17, SAND.m);
          c.row(15, 7, 13, SAND.m);
          c.row(14, 9, 11, SAND.l);
          c.row(15, 8, 10, SAND.l);
          c.row(16, 7, 9, SAND.l);
        }
        for (const y of [2, 19]) {
          c.rect(2, y, 18, y + 2, WD.m); // the plates
          c.row(y, 2, 18, WD.l);
          c.row(y + 2, 2, 18, WD.dd);
          c.row(y, 3, 8, WD.hi);
        }
        for (const x of [3, 16]) {
          c.rect(x, 5, x + 1, 18, WD.m); // the posts
          c.col(x, 5, 18, WD.l);
          dots(c, `${x},8 ${x + 1},8 ${x},15 ${x + 1},15`, WD.dd);
          dots(c, `${x},11 ${x},12`, WD.hi);
        }
      },
    });
  }

  /* ---------- the compass ---------- */
  add('compass-broken', {
    res: 3,
    w: 24,
    h: 21,
    need: 'used',
    f(c, used) {
      const FACE = { hi: hex('#e6e0cc'), l: hex('#d2caae'), m: hex('#b8ae90'), d: hex('#948a70') };
      ball(c, 2, 2, 21, 18, { hi: BRS.hi, l: BRS.l, m: BRS.m, d: BRS.d, dd: BRS.dd });
      c.oval(4, 4, 19, 16, BRS.dd);
      c.oval(5, 5, 18, 15, FACE.l);
      c.oval(5, 5, 17, 14, FACE.hi);
      c.oval(6, 6, 18, 15, FACE.l);
      dots(c, '11,6 12,6 6,10 17,10 11,14 12,14', INK); // the four quarters
      dots(c, '8,7 8,13 15,13', FADE);
      const RED = hex('#b3342c'),
        DARK = hex('#3a3644');
      if (used) {
        c.line(11, 10, 8, 7, hex('#d0a8a0')); // where it was a moment ago
        c.line(12, 10, 15, 13, hex('#a8a498'));
        c.line(12, 9, 15, 6, hex('#d0a8a0'));
        c.line(11, 11, 8, 14, hex('#a8a498'));
        c.rect(12, 10, 17, 11, RED); // the needle, going round
        c.rect(6, 10, 11, 11, DARK);
        c.clear(17, 11);
        c.set(17, 11, hex('#d2caae'));
        c.set(6, 11, hex('#d2caae'));
      } else
        for (const o of [0, 1]) {
          c.line(11 + o, 10, 7 + o, 6, RED); // the needle
          c.line(11 + o, 10, 15 + o, 14, DARK);
        }
      c.rect(11, 10, 12, 10, BRS.hi);
      path(c, [[15, 5], [16, 8], [15, 10], [17, 12], [17, 14]], hex('#8a9ea2')); // the cracked glass
      path(c, [[16, 8], [18, 8]], hex('#8a9ea2'));
      dots(c, '19,16 18,17 20,14', BRS.dd); // and the split case
      c.set(19, 15, INKY);
    },
  });

  return done();
};
