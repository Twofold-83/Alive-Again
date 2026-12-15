/* Ordinary: household machines, part 1 — a drum carder, a cherry stoner, an ice-cream freezer, a bread slicer, a grain mill, a raisin seeder, a gas fire, a copying press and a little printing press, drawn again finer than the stage's pixels (see _kit.js). */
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
  /** Draw a thing on a canvas of its own and lay it over on its side: its top comes to the right (or the left). */
  const topple = (c, w, h, dx, dy, fn, left = false) => {
    const t = canvas(w, h);
    fn(t);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const q = t.get(x, y);
        if (q) c.set(dx + (left ? y : h - 1 - y), dy + (left ? w - 1 - x : x), q);
      }
  };

  const CI = { hi: hex('#8e8e9a'), l: hex('#62626e'), m: hex('#464652'), d: hex('#32323c'), dd: hex('#22222a') }, // cast iron
    BEECH = { hi: hex('#e2c498'), l: hex('#c8a878'), m: hex('#a88a5e'), d: hex('#826a46'), dd: hex('#5a4a32') },
    MOVE = hex('#c8bea3');
  /** A crank: an arm from x, y to the grip at gx, gy, a wooden grip on it. */
  const crank = (c, x, y, gx, gy, p = CI) => {
    thick(c, x, y, gx, gy, p.m, 2);
    c.line(x, y, gx, gy, p.hi);
    c.rect(x - 1, y - 1, x + 2, y + 2, p.l);
    c.set(x, y, p.hi);
    c.rect(gx, gy - 1, gx + 4, gy + 2, WD.m);
    c.row(gy - 1, gx, gx + 4, WD.hi);
    c.row(gy + 2, gx, gx + 4, WD.dd);
  };
  /** Little bows that say: this is turning. */
  const whirl = (c, cx, cy, r, col = MOVE) => {
    for (let a = 0; a < 24; a++) {
      if (a % 8 > 4) continue;
      const t = (a / 24) * Math.PI * 2,
        x = Math.round(cx + Math.cos(t) * r),
        y = Math.round(cy + Math.sin(t) * r);
      if (!c.get(x, y)) c.set(x, y, col);
    }
  };

  /* ---------- the drum carder ---------- */
  {
    const WR = { hi: hex('#b4b8be'), l: hex('#90949c'), m: hex('#6e727c'), d: hex('#50545e'), dd: hex('#383a44') },
      FL = { hi: hex('#f2eee2'), l: hex('#d8d4c8'), m: hex('#b4b0a6'), d: hex('#8a8880') };
    const teeth = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) && (x + y * 2) % 3 === 0) c.set(x, y, y < (y0 + y1) / 2 ? WR.hi : WR.d);
    };
    const fluff = (c, x0, y0, x1, y1, seed) => {
      const r = rnd(seed);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const edge = x === x0 || x === x1 || y === y0 || y === y1;
          if (edge && r() < 0.45) continue;
          c.set(x, y, r() < 0.25 ? FL.hi : r() < 0.7 ? FL.l : FL.m);
        }
    };
    const frame = (c, x0, x1, b) => {
      c.rect(x0, b - 5, x1, b - 2, BEECH.m);
      c.row(b - 5, x0, x1, BEECH.hi);
      c.row(b - 2, x0, x1, BEECH.dd);
      c.set(x0 + 5, b - 4, BEECH.d);
      c.set(x1 - 8, b - 3, BEECH.d);
      c.rect(x0, b - 1, x0 + 3, b, BEECH.d);
      c.rect(x1 - 3, b - 1, x1, b, BEECH.dd);
    };
    add('drum-carder', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 30],
      su: [45, 30],
      f(c, used) {
        const b = c.h - 3,
          t = b - 22;
        frame(c, 2, 29, b);
        // the big drum, lengthwise, the small one in front of it and lower
        for (let y = t; y <= t + 13; y++) c.row(y, 5, 26, tone(WR, (y - t - 6.5) / 7));
        teeth(c, 5, t, 26, t + 13);
        for (let y = t + 12; y <= t + 16; y++) c.row(y, 5, 26, tone(WR, (y - t - 14) / 3));
        teeth(c, 5, t + 13, 26, t + 16);
        c.row(t + 11, 5, 26, WR.dd);
        c.rect(3, t + 2, 4, t + 17, BEECH.l); // the side cheeks
        c.rect(27, t + 2, 28, t + 17, BEECH.d);
        c.col(3, t + 2, t + 17, BEECH.hi);
        if (!used) {
          dots(c, `9,${t + 3} 10,${t + 3} 10,${t + 4} 19,${t + 8} 20,${t + 8} 15,${t + 14}`, FL.l); // tufts caught in the wire
          crank(c, 29, t + 6, 29, t + 12);
        } else {
          fluff(c, 5, t - 2, 26, t + 9, 3); // a batt wound round the drum
          fluff(c, 8, t + 13, 20, t + 16, 5);
          crank(c, 29, t + 6, 29, t + 1);
        }
      },
      s(c, used) {
        const b = c.h - 3,
          ox = used ? 9 : 0;
        frame(c, ox + 2, ox + 33, b);
        c.rect(ox + 12, b - 14, ox + 14, b - 6, BEECH.m); // the posts the axles run in
        c.rect(ox + 4, b - 9, ox + 6, b - 6, BEECH.m);
        ball(c, ox + 10, b - 22, ox + 27, b - 5, WR);
        for (let a = 0; a < 26; a++) {
          const tt = (a / 26) * Math.PI * 2;
          c.set(ox + 18.5 + Math.cos(tt) * 8.6, b - 13.5 + Math.sin(tt) * 8.6, a % 2 ? WR.hi : WR.dd); // wire teeth round the rim
        }
        c.rect(ox + 18, b - 14, ox + 19, b - 13, CI.m);
        ball(c, ox + 3, b - 13, ox + 10, b - 6, WR);
        for (let a = 0; a < 12; a++) {
          const tt = (a / 12) * Math.PI * 2;
          c.set(ox + 6.5 + Math.cos(tt) * 3.6, b - 9.5 + Math.sin(tt) * 3.6, a % 2 ? WR.hi : WR.dd);
        }
        if (!used) {
          dots(c, `${ox + 14},${b - 20} ${ox + 15},${b - 21} ${ox + 24},${b - 9}`, FL.l);
          crank(c, 18, b - 14, 27, b - 16);
        } else {
          for (let a = 0; a < 40; a++) {
            const tt = (a / 40) * Math.PI * 2;
            for (const rr of [9, 10, 11]) if ((a * 7 + rr) % 5) c.set(ox + 18.5 + Math.cos(tt) * rr, b - 13.5 + Math.sin(tt) * rr, (a + rr) % 3 ? FL.l : FL.hi);
          }
          fluff(c, 2, b - 9, ox + 3, b - 6, 7); // fleece fed in over the tray
          c.rect(2, b - 6, ox + 3, b - 6, BEECH.m);
          crank(c, ox + 18, b - 14, ox + 27, b - 9);
        }
      },
    });
  }

  /* ---------- the cherry stoner ---------- */
  {
    const CHE = { hi: hex('#e0705a'), l: hex('#b83a34'), m: hex('#8f1d24'), d: hex('#621420'), dd: hex('#400e18') },
      JUICE = hex('#7a1626');
    const cherry = (c, x, y) => {
      c.rect(x, y, x + 2, y + 2, CHE.m);
      c.set(x, y, CHE.hi);
      c.set(x + 1, y, CHE.l);
      c.set(x + 2, y + 2, CHE.d);
    };
    const stoner = (c, ox, down, w = 30) => {
      const cx = ox + 13;
      // three legs
      thick(c, cx - 3, 24, cx - 9, 32, CI.m, 2);
      thick(c, cx + 3, 24, cx + 8, 32, CI.d, 2);
      c.rect(cx - 1, 25, cx, 33, CI.d);
      c.rect(cx - 10, 32, cx - 7, 33, CI.l);
      c.rect(cx + 7, 32, cx + 10, 33, CI.d);
      // the body, stained
      c.rect(cx - 5, 16, cx + 5, 25, CI.m);
      c.col(cx - 5, 16, 25, CI.hi);
      c.col(cx - 4, 16, 25, CI.l);
      c.rect(cx + 4, 16, cx + 5, 25, CI.dd);
      dots(c, `${cx - 2},20 ${cx - 1},21 ${cx + 1},23 ${cx - 2},24`, JUICE);
      // the spout
      c.poly([[cx - 5, 20], [cx - 11, 24], [cx - 11, 26], [cx - 5, 24]], CI.l);
      c.line(cx - 5, 20, cx - 11, 24, CI.hi);
      // the hopper of cherries
      c.poly([[cx - 9, 9], [cx + 6, 9], [cx + 4, 16], [cx - 5, 16]], CI.m);
      c.line(cx - 9, 9, cx - 5, 16, CI.hi);
      c.line(cx + 6, 9, cx + 4, 16, CI.dd);
      c.row(9, cx - 9, cx + 6, CI.l);
      for (const [x, y] of [[-8, 6], [-5, 5], [-2, 6], [1, 5], [3, 7], [-6, 7], [-1, 8]]) cherry(c, cx + x, y);
      // the plunger and its knob
      const py = down ? 8 : 2;
      c.rect(cx + 7, py + 3, cx + 8, 20, ST.m);
      c.col(cx + 7, py + 3, 20, ST.hi);
      c.rect(cx + 5, py, cx + 10, py + 3, WD.m);
      c.row(py, cx + 6, cx + 9, WD.hi);
      c.row(py + 3, cx + 5, cx + 10, WD.dd);
      c.rect(cx + 6, 18, cx + 9, 21, CI.l); // the guide
    };
    const sideStoner = (c, down) => {
      thick(c, 9, 23, 4, 31, CI.m, 2);
      thick(c, 13, 23, 18, 31, CI.d, 2);
      c.rect(3, 31, 6, 32, CI.l);
      c.rect(17, 31, 20, 32, CI.d);
      c.rect(7, 15, 15, 24, CI.m);
      c.col(7, 15, 24, CI.hi);
      c.rect(14, 15, 15, 24, CI.dd);
      c.oval(9, 18, 13, 23, CI.d); // the spout, toward us
      c.oval(10, 19, 12, 22, INKY);
      c.poly([[4, 8], [17, 8], [15, 15], [7, 15]], CI.m);
      c.line(4, 8, 7, 15, CI.hi);
      c.row(8, 4, 17, CI.l);
      for (const [x, y] of [[5, 5], [8, 4], [11, 5], [14, 5], [9, 7]]) cherry(c, x, y);
      const py = down ? 6 : 2;
      c.rect(18, py + 3, 19, 18, ST.m); // the plunger behind
      c.rect(16, py, 21, py + 3, WD.m);
      c.row(py, 17, 20, WD.hi);
      c.rect(15, 16, 19, 18, CI.l);
    };
    add('cherry-stoner-clamp', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      sh: 33,
      u: [36, 36],
      f(c, used) {
        stoner(c, used ? 6 : 2, used);
        if (used) {
          cherry(c, 3, 29); // the cherry one way
          c.rect(2, 32, 8, 33, JUICE);
          c.set(4, 27, JUICE);
          c.rect(28, 30, 29, 31, PW.l); // the stone the other
          c.set(28, 30, PW.hi);
          dots(c, '9,26 9,28 10,30 30,33 27,33', JUICE);
        }
      },
      s(c, used) {
        sideStoner(c, used);
        if (used) {
          c.col(11, 23, 29, JUICE); // juice dripping
          c.set(11, 31, CHE.l);
          c.rect(9, 32, 13, 32, JUICE);
          dots(c, '10,24 12,25', CHE.m);
        }
      },
    });
  }

  /* ---------- the ice-cream freezer ---------- */
  {
    const SALT = hex('#e4e8e8'),
      ICE = hex('#b4d2d8');
    add('ice-cream-freezer-crank', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      u: [39, 36],
      su: [39, 42],
      f(c, used) {
        freezer(c, used, false);
      },
      s(c, used) {
        freezer(c, used, true);
      },
      after(c, view, used) {
        if (used && view === 'used') whirl(c, 30, 4, 5);
      },
    });
    function freezer(c, used, side) {
        const ox = used ? 6 : 0,
          oy = c.h - 36,
          cx = ox + 11.5,
          blur = c.h > 36;
        if (used) {
          c.oval(2, oy + 30, 36, oy + 33, hex('#587a88')); // the puddle
          c.row(oy + 31, 6, 14, WATERL);
        }
        // the pail
        for (let y = oy + 12; y <= oy + 33; y++) {
          const r = 9.5 - ((y - oy - 12) * 1.5) / 21;
          span(c, cx, y, r, PW);
          for (let x = Math.ceil(cx - r) + 1; x < cx + r - 1; x++) if ((x - ox + 40) % 4 === 1) c.set(x, y, x > cx + 3 ? PW.dd : PW.d);
        }
        for (const y of [oy + 16, oy + 28]) {
          const r = 9.5 - ((y - oy - 12) * 1.5) / 21;
          span(c, cx, y, r, CI);
          span(c, cx, y + 1, r, CI);
        }
        // the canister's lid, ice and salt round it
        c.rect(ox + 3, oy + 10, ox + 20, oy + 12, used ? ICE : PW.d);
        if (used) for (let x = ox + 3; x <= ox + 20; x += 2) c.set(x, oy + 10 + (x % 3 ? 0 : 1), SALT);
        c.rect(ox + 7, oy + 8, ox + 16, oy + 11, ST.m);
        c.row(oy + 8, ox + 7, ox + 15, ST.hi);
        c.col(ox + 16, oy + 8, oy + 11, ST.d);
        if (used) dots(c, `${ox + 9},${oy + 9} ${ox + 11},${oy + 10} ${ox + 13},${oy + 9} ${ox + 8},${oy + 10}`, hex('#f2fbfb')); // frost
        // the iron gear frame across the top
        c.rect(ox + 2, oy + 5, ox + 21, oy + 7, CI.m);
        c.row(oy + 5, ox + 2, ox + 21, CI.hi);
        c.row(oy + 7, ox + 2, ox + 21, CI.dd);
        c.rect(ox + 2, oy + 7, ox + 3, oy + 13, CI.l);
        c.rect(ox + 20, oy + 7, ox + 21, oy + 13, CI.d);
        c.rect(ox + 9, oy + 3, ox + 14, oy + 5, CI.l); // the gear housing
        c.row(oy + 3, ox + 9, ox + 14, CI.hi);
        // the crank
        if (side) {
          // turned a quarter: the crank comes at us from the gear housing, its wooden grip end-on
          const hx = ox + 11,
            hy = oy + 5,
            [gx, gy] = used ? [ox + 16, oy + 12] : [ox + 11, oy + 13];
          if (used && blur)
            for (let a = 0; a < 20; a++) {
              const t = (a / 20) * Math.PI * 2;
              if (a % 5 !== 4) c.set(hx + 0.5 + Math.cos(t) * 8, hy + 1 + Math.sin(t) * 6, a % 2 ? WD.l : CI.l);
            }
          thick(c, hx, hy, gx, gy, CI.m, 2);
          c.line(hx, hy, gx, gy, CI.hi);
          c.rect(hx - 1, hy - 1, hx + 2, hy + 2, CI.l);
          c.set(hx, hy, CI.hi);
          c.rect(gx - 1, gy - 1, gx + 2, gy + 2, WD.m);
          c.row(gy - 1, gx - 1, gx + 1, WD.hi);
          c.row(gy + 2, gx - 1, gx + 2, WD.dd);
          c.set(gx, gy, WD.hi);
        } else if (!used) crank(c, ox + 21, oy + 5, ox + 21, oy + 2 + 8);
        else if (!blur) crank(c, ox + 21, oy + 5, ox + 24, oy + 2);
        else {
          c.rect(ox + 20, oy + 4, ox + 23, oy + 7, CI.l);
          for (let a = 0; a < 16; a++) {
            const t = (a / 16) * Math.PI * 2;
            if (a % 4 !== 3) c.set(ox + 22 + Math.cos(t) * 6, oy + 6 + Math.sin(t) * 6, a % 2 ? WD.l : CI.l);
          }
          c.rect(ox + 26, oy + 1, ox + 29, oy + 3, WD.m);
        }
        // rock salt crusted round the foot
        for (let x = ox + 3; x <= ox + 20; x += 2) c.set(x, oy + 33 - (x % 3 ? 0 : 1), SALT);
        dots(c, `${ox + 1},${oy + 33} ${ox + 22},${oy + 33} ${ox + 6},${oy + 30} ${ox + 15},${oy + 31}`, SALT);
        if (used) dots(c, `${ox + 5},${oy + 20} ${ox + 6},${oy + 22} ${ox + 14},${oy + 21} ${ox + 9},${oy + 25}`, hex('#d2e4e4')); // sweat on the staves
    }
  }

  /* ---------- the bread slicer ---------- */
  {
    const LOAF = { hi: hex('#e2b070'), l: hex('#c88a48'), m: hex('#a86a30'), d: hex('#7e4a22'), dd: hex('#54301a') },
      CRUMB = { hi: hex('#f2e6c8'), l: hex('#e0cfa4'), m: hex('#c4b084') };
    const board = (c, x0, x1, b) => {
      c.rect(x0, b - 4, x1, b - 1, BEECH.m);
      c.row(b - 4, x0, x1, BEECH.hi);
      c.row(b - 1, x0, x1, BEECH.dd);
      for (let x = x0 + 3; x < x1 - 1; x += 3) c.col(x, b - 4, b - 3, BEECH.d); // the grooves
      c.rect(x0 + 1, b, x0 + 3, b, BEECH.dd);
      c.rect(x1 - 3, b, x1 - 1, b, BEECH.dd);
      dots(c, `${x0 + 5},${b - 5} ${x0 + 9},${b - 5} ${x1 - 12},${b - 5}`, CRUMB.l);
    };
    const slice = (c, x, y, w = 9) => {
      c.rect(x, y, x + w, y + 2, CRUMB.l);
      c.row(y, x, x + w, CRUMB.hi);
      c.row(y + 2, x, x + w, LOAF.m);
      c.set(x, y + 1, LOAF.l);
      c.set(x + w, y + 1, LOAF.d);
      dots(c, `${x + 3},${y + 1} ${x + 6},${y + 1}`, CRUMB.m);
    };
    add('bread-slicer-crank', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      u: [54, 30],
      su: [36, 27],
      f(c, used) {
        const b = c.h - 3;
        board(c, 2, 33, b);
        if (used) {
          // a loaf pushed in from the left
          c.rect(3, b - 13, 17, b - 5, LOAF.m);
          c.rect(4, b - 15, 16, b - 13, LOAF.l);
          c.row(b - 15, 5, 14, LOAF.hi);
          c.col(3, b - 13, b - 5, LOAF.l);
          c.row(b - 5, 3, 17, LOAF.dd);
          c.rect(16, b - 14, 17, b - 6, CRUMB.l); // its cut face
          dots(c, `7,${b - 14} 11,${b - 14} 9,${b - 10} 13,${b - 9}`, LOAF.d);
        }
        // the round blade on its pivot post, the crank
        c.rect(23, b - 10, 25, b - 5, CI.m);
        ball(c, 16, b - 21, 31, b - 6, ST);
        c.oval(22, b - 15, 25, b - 12, CI.m);
        c.set(23, b - 14, CI.hi);
        for (let a = 0; a < 20; a++) {
          const t = (a / 20) * Math.PI * 2;
          if (a % 2) c.set(23.5 + Math.cos(t) * 7.6, b - 13.5 + Math.sin(t) * 7.6, ST.dd);
        }
        crank(c, 23, b - 14, used ? 28 : 29, used ? b - 20 : b - 9);
        if (used) {
          slice(c, 36, b - 2);
          slice(c, 38, b - 5);
          slice(c, 34, b - 9, 8);
          dots(c, `47,${b} 49,${b - 1} 33,${b - 12}`, CRUMB.l);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        board(c, 3, 20, b);
        c.rect(10, b - 22, 11, b - 5, ST.m); // the blade, edge-on
        c.col(10, b - 22, b - 5, ST.hi);
        c.set(10, b - 23, ST.l);
        c.rect(9, b - 15, 12, b - 12, CI.m);
        crank(c, 12, b - 14, 15, b - 14);
        if (used) {
          c.rect(4, b - 13, 9, b - 5, CRUMB.l); // the loaf, end-on
          c.rect(4, b - 14, 9, b - 13, LOAF.l);
          c.col(4, b - 13, b - 5, LOAF.m);
          c.row(b - 5, 4, 9, LOAF.dd);
          dots(c, `6,${b - 10} 7,${b - 8}`, CRUMB.m);
          // a slice dropping
          c.poly([[22, b - 12], [24, b - 13], [31, b - 4], [29, b - 3]], CRUMB.l);
          c.line(22, b - 12, 29, b - 3, LOAF.m);
          c.line(24, b - 13, 31, b - 4, CRUMB.hi);
          dots(c, `27,${b} 32,${b}`, CRUMB.l);
        }
      },
      after(c, view, used) {
        if (used && view === 'used') whirl(c, 23, c.h - 17, 10);
      },
    });
  }

  /* ---------- the grain mill ---------- */
  {
    const TIN = { hi: hex('#d2d6d8'), l: hex('#aeb2b6'), m: hex('#8a8e92'), d: hex('#666a6e'), dd: hex('#44484c') },
      FLOUR = { hi: hex('#f6f2e6'), l: hex('#e4dfd0'), m: hex('#c4bfae'), d: hex('#9a9584') },
      WHEAT = hex('#c8a050'),
      SACK = { hi: hex('#d2c4a0'), l: hex('#b8a882'), m: hex('#9a8a66'), d: hex('#74664a'), dd: hex('#504634') };
    const mill = (c, ox, turned) => {
      // the tin hopper of wheat
      c.poly([[ox + 3, 2], [ox + 17, 2], [ox + 13, 11], [ox + 7, 11]], TIN.m);
      c.line(ox + 3, 2, ox + 7, 11, TIN.hi);
      c.line(ox + 4, 2, ox + 8, 11, TIN.l);
      c.line(ox + 17, 2, ox + 13, 11, TIN.dd);
      c.row(2, ox + 3, ox + 17, TIN.hi);
      c.row(3, ox + 5, ox + 15, WHEAT);
      for (let x = ox + 6; x <= ox + 14; x += 2) c.set(x, 3, hex('#e2c070'));
      // the grinding head
      ball(c, ox + 4, 11, ox + 16, 22, CI);
      c.rect(ox + 9, 15, ox + 11, 17, CI.hi);
      c.set(ox + 10, 16, CI.dd);
      // the spout, the body down to the clamp
      c.poly([[ox + 5, 19], [ox + 2, 23], [ox + 2, 25], [ox + 6, 22]], CI.l);
      c.rect(ox + 8, 22, ox + 12, 28, CI.m);
      c.col(ox + 8, 22, 28, CI.hi);
      c.col(ox + 12, 22, 28, CI.dd);
      c.rect(ox + 5, 28, ox + 15, 29, BEECH.m); // the edge of the bench
      c.row(28, ox + 5, ox + 15, BEECH.hi);
      c.rect(ox + 12, 26, ox + 14, 33, CI.m); // the clamp and its screw
      c.rect(ox + 8, 31, ox + 14, 33, CI.d);
      c.rect(ox + 9, 30, ox + 10, 30, ST.m);
      c.rect(ox + 7, 33, ox + 11, 33, ST.l);
      // dusted white all over
      dots(c, `${ox + 6},13 ${ox + 8},12 ${ox + 13},20 ${ox + 9},24 ${ox + 4},22 ${ox + 10},27`, FLOUR.l);
      if (turned) crank(c, ox + 16, 16, ox + 18, 9);
      else crank(c, ox + 16, 16, ox + 18, 23);
    };
    add('grain-mill-cast-iron', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      u: [39, 36],
      f(c, used) {
        mill(c, used ? 12 : 0, used);
        if (used) {
          // flour pouring into a sack
          c.col(13, 24, 27, FLOUR.hi);
          c.col(12, 26, 28, FLOUR.l);
          c.poly([[4, 26], [16, 26], [18, 33], [2, 33]], SACK.m);
          c.line(4, 26, 2, 33, SACK.hi);
          c.line(5, 26, 3, 33, SACK.l);
          c.line(16, 26, 18, 33, SACK.dd);
          c.row(33, 2, 18, SACK.dd);
          c.oval(5, 24, 15, 27, FLOUR.l);
          c.row(24, 8, 12, FLOUR.hi);
          c.set(3, 25, SACK.l);
          c.set(17, 25, SACK.d);
          dots(c, '8,30 12,29 6,31', SACK.d);
        }
      },
      s(c, used) {
        // the spout toward us
        c.poly([[4, 2], [18, 2], [14, 11], [8, 11]], TIN.m);
        c.line(4, 2, 8, 11, TIN.hi);
        c.line(18, 2, 14, 11, TIN.dd);
        c.row(2, 4, 18, TIN.hi);
        c.row(3, 6, 16, WHEAT);
        ball(c, 5, 11, 17, 22, CI);
        c.oval(8, 16, 14, 23, CI.l); // the mouth of the spout
        c.oval(9, 17, 13, 22, INKY);
        c.rect(9, 23, 13, 28, CI.m);
        c.col(9, 23, 28, CI.hi);
        c.rect(5, 28, 17, 29, BEECH.m);
        c.row(28, 5, 17, BEECH.hi);
        c.rect(9, 30, 13, 33, CI.d);
        c.rect(8, 33, 14, 33, ST.l);
        c.rect(18, 15, 20, 17, CI.l); // the crank, edge-on
        c.rect(19, used ? 9 : 17, 20, used ? 15 : 23, CI.m);
        dots(c, '7,13 15,20 11,25', FLOUR.l);
        if (used) {
          for (let y = 21; y <= 27; y++) c.set(11, y, y % 3 ? FLOUR.hi : FLOUR.l); // flour falling
          c.set(10, 24, FLOUR.l);
          c.set(12, 26, FLOUR.l);
          c.rect(8, 27, 14, 27, FLOUR.l);
          c.row(26, 10, 12, FLOUR.hi);
        }
      },
    });
  }

  /* ---------- the raisin seeder ---------- */
  {
    const RAI = hex('#4a2c34'),
      RAIL = hex('#7a4a52'),
      PIP = hex('#c8a878');
    const clampFoot = (c, cx, b) => {
      c.rect(cx - 6, b - 8, cx + 6, b - 7, BEECH.m); // the table's edge
      c.row(b - 8, cx - 6, cx + 6, BEECH.hi);
      c.rect(cx + 3, b - 10, cx + 5, b, CI.m);
      c.rect(cx - 3, b - 2, cx + 5, b, CI.d);
      c.rect(cx - 2, b - 5, cx - 1, b - 3, ST.m);
      c.rect(cx - 4, b - 6, cx + 1, b - 6, ST.l);
    };
    add('raisin-seeder-crank', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 39],
      su: [24, 39],
      f(c, used) {
        const b = c.h - 3,
          t = b - 28;
        clampFoot(c, 14, b);
        // the frame: two cheeks and a bridge
        c.rect(5, t + 4, 7, t + 20, CI.m);
        c.col(5, t + 4, t + 20, CI.hi);
        c.rect(21, t + 4, 23, t + 20, CI.d);
        c.rect(5, t + 2, 23, t + 4, CI.l);
        c.row(t + 2, 5, 23, CI.hi);
        c.rect(7, t + 18, 21, t + 20, CI.m);
        c.row(t + 20, 5, 23, CI.dd);
        // the toothed roller, and the rubber one under it
        for (let y = t + 7; y <= t + 12; y++) c.row(y, 8, 20, tone(ST, (y - t - 9.5) / 3.2));
        for (let x = 8; x <= 20; x += 2) {
          c.set(x, t + 7, ST.hi);
          c.set(x + 1, t + 10, ST.dd);
          c.set(x, t + 12, ST.dd);
        }
        for (let y = t + 13; y <= t + 17; y++) c.row(y, 8, 20, tone(BK, (y - t - 15) / 2.6));
        dots(c, `10,${t + 14} 15,${t + 16} 18,${t + 9} 12,${t + 19}`, RAI); // sticky and dark
        crank(c, 23, t + 9, used ? 26 : 25, used ? t + 3 : t + 15);
        if (used) {
          for (const [x, y] of [[9, t - 1], [12, t - 2], [15, t - 1], [18, t], [11, t + 1], [16, t + 1]]) {
            c.rect(x, y, x + 1, y + 1, RAI); // raisins fed in
            c.set(x, y, RAIL);
          }
          dots(c, `3,${t + 22} 2,${t + 25} 4,${t + 27} 2,${b} 5,${b}`, PIP); // pips dropping one way
        }
      },
      s(c, used) {
        const b = c.h - 3,
          t = b - 28;
        clampFoot(c, 9, b);
        c.rect(4, t + 2, 14, t + 20, CI.m);
        c.col(4, t + 2, t + 20, CI.hi);
        c.col(5, t + 2, t + 20, CI.l);
        c.rect(13, t + 3, 14, t + 20, CI.dd);
        c.row(t + 2, 4, 14, CI.hi);
        ball(c, 6, t + 6, 12, t + 12, ST); // the roller, end-on
        for (let a = 0; a < 10; a++) c.set(9 + Math.cos((a / 10) * 6.28) * 3.4, t + 9 + Math.sin((a / 10) * 6.28) * 3.4, a % 2 ? ST.hi : ST.dd);
        ball(c, 7, t + 13, 11, t + 17, BK);
        c.rect(15, t + 8, 17, t + 10, CI.l); // the crank, edge-on
        c.rect(16, used ? t + 3 : t + 10, 17, used ? t + 8 : t + 15, CI.m);
        if (used) {
          c.rect(7, t - 1, 8, t, RAI);
          c.rect(10, t, 11, t + 1, RAI);
          c.set(7, t - 1, RAIL);
          dots(c, `3,${t + 23} 2,${t + 26} 3,${b} 1,${b}`, PIP);
        }
      },
    });
  }

  /* ---------- the gas fire ---------- */
  {
    const EN = { hi: hex('#f6f0dc'), l: hex('#e6dcc0'), m: hex('#cfc4a2'), d: hex('#a69a7a'), dd: hex('#766c56') },
      CHR = { hi: hex('#e8eaec'), l: hex('#bcc0c8'), m: hex('#8e929c'), d: hex('#5e626e') },
      SOOT = hex('#4a443e');
    const front = (c, oy, lit) => {
      // the enamel frame, rounded at the top
      c.rect(2, oy + 6, 33, oy + 33, EN.m);
      c.rect(4, oy + 3, 31, oy + 6, EN.m);
      c.rect(6, oy + 2, 29, oy + 2, EN.l);
      c.row(oy + 3, 5, 28, EN.hi);
      c.rect(2, oy + 6, 3, oy + 33, EN.l);
      c.col(2, oy + 7, oy + 32, EN.hi);
      c.rect(32, oy + 7, 33, oy + 33, EN.d);
      c.rect(2, oy + 32, 33, oy + 33, EN.dd);
      dots(c, `14,${oy + 3} 15,${oy + 2} 16,${oy + 3} 17,${oy + 2} 18,${oy + 3} 19,${oy + 4} 15,${oy + 4} 17,${oy + 4} 20,${oy + 2}`, SOOT); // a sooty mark above
      // the dark mouth, the radiants in a row
      c.rect(6, oy + 8, 29, oy + 27, hex('#2a2420'));
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 4;
        const hot = lit ? [hex('#fff6c8'), hex('#f6c060'), hex('#e9803a'), hex('#b84a2a')] : [hex('#f2eee2'), hex('#dcd6c4'), hex('#b8b2a0'), hex('#8e8878')];
        c.rect(x, oy + 9, x + 2, oy + 24, hot[1]);
        c.col(x, oy + 9, oy + 24, hot[0]);
        c.col(x + 2, oy + 9, oy + 24, hot[2]);
        for (let y = oy + 11; y <= oy + 23; y += 3) c.set(x + 1, y, hot[3]); // the pierced holes
        if (lit) {
          c.rect(x, oy + 25, x + 2, oy + 26, hex('#5a8ad0')); // blue flames at the foot
          c.set(x + 1, oy + 24, hex('#9ec4f0'));
        }
      }
      // the chrome grille
      for (const y of [oy + 14, oy + 20]) c.row(y, 6, 29, CHR.l);
      c.rect(5, oy + 27, 30, oy + 28, CHR.m);
      c.row(oy + 27, 5, 30, CHR.hi);
      c.frame(5, oy + 7, 30, oy + 28, CHR.m);
      c.row(oy + 7, 5, 30, CHR.hi);
      c.rect(34, oy + 24, 34, oy + 25, CHR.m);
      c.clear(34, oy + 24);
      c.clear(34, oy + 25);
      c.rect(27, oy + 30, 30, oy + 31, CHR.m); // the tap
      c.set(27, oy + 30, CHR.hi);
      c.rect(2, oy + 33, 5, oy + 33, EN.dd);
    };
    add('gas-fire-radiants', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 18,
      u: [36, 45],
      su: [30, 36],
      f(c, used) {
        front(c, used ? 9 : 0, used);
      },
      s(c, used) {
        // a shallow box, its tap on the side
        c.rect(3, 4, 12, 33, EN.m);
        c.rect(4, 2, 11, 4, EN.l);
        c.col(3, 5, 33, EN.hi);
        c.col(4, 4, 33, EN.l);
        c.rect(11, 5, 12, 33, EN.d);
        c.rect(3, 32, 12, 33, EN.dd);
        c.rect(13, 7, 14, 28, CHR.m); // the grille, standing proud
        c.col(13, 7, 28, CHR.hi);
        c.col(12, 9, 26, used ? hex('#f6c060') : hex('#2a2420'));
        c.rect(6, 29, 8, 31, CHR.m);
        c.set(6, 29, CHR.hi);
        c.rect(7, 26, 7, 28, CHR.d);
        dots(c, '7,3 8,2 9,3', SOOT);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          for (const x of [9, 15, 21, 27]) for (let y = 2; y <= 8; y++) if ((y + x) % 4 < 3 && !c.get(x + [0, 1, 1, 0, -1, -1][(y + x) % 6], y)) c.set(x + [0, 1, 1, 0, -1, -1][(y + x) % 6], y, hex('#d99a5a'));
        } else {
          for (let y = 8; y <= 30; y++) for (let x = 16; x <= 27; x++) if ((x + y) % 3 === 0 && (x - 16) / 12 + Math.abs(y - 19) / 14 < 1 && !c.get(x, y)) c.set(x, y, x < 20 ? hex('#f6c060') : hex('#d98b2b'));
        }
      },
    });
  }

  /* ---------- the letter-copying press ---------- */
  {
    const JP = { hi: hex('#74707e'), l: hex('#4a4652'), m: hex('#302d36'), d: hex('#201d26'), dd: hex('#15131a') },
      GILT = C.gold,
      CLOTH = { l: hex('#b4b0a0'), m: hex('#8e8a7a'), d: hex('#66635a') };
    const press = (c, w, used, across = !used) => {
      const x0 = 3,
        x1 = w - 4,
        m = Math.round((x0 + x1) / 2),
        py = used ? 23 : 20;
      // the heavy bed
      c.rect(x0 - 1, 30, x1 + 1, 33, JP.m);
      c.row(30, x0 - 1, x1 + 1, JP.hi);
      c.row(33, x0 - 1, x1 + 1, JP.dd);
      c.row(31, x0 + 1, x1 - 1, GILT);
      // the arched frame
      c.rect(x0, 12, x0 + 2, 29, JP.m);
      c.col(x0, 12, 29, JP.hi);
      c.rect(x1 - 2, 12, x1, 29, JP.d);
      c.rect(x0, 9, x1, 12, JP.m);
      c.rect(x0 + 2, 8, x1 - 2, 8, JP.l);
      c.row(9, x0 + 1, x1 - 1, JP.hi);
      c.row(12, x0 + 3, x1 - 3, JP.dd);
      c.col(x0 + 1, 14, 28, GILT);
      c.row(10, x0 + 3, x1 - 3, GILT);
      // the screw, the platen
      c.rect(m - 1, 3, m, py - 1, ST.m);
      for (let y = 13; y < py; y += 2) c.set(m - 1, y, ST.hi);
      for (let y = 14; y < py; y += 2) c.set(m, y, ST.dd);
      c.rect(m - 3, 6, m + 2, 8, JP.l);
      c.rect(x0 + 3, py, x1 - 3, py + 2, JP.m);
      c.row(py, x0 + 3, x1 - 3, JP.hi);
      c.row(py + 2, x0 + 3, x1 - 3, JP.dd);
      // the damp copying book
      const by = used ? 26 : 25;
      c.rect(x0 + 4, by, x1 - 4, 29, PA.l);
      c.row(by, x0 + 4, x1 - 4, hex('#2e4835'));
      c.row(29, x0 + 4, x1 - 4, hex('#2e4835'));
      for (let y = by + 1; y < 29; y++) if (y % 2) c.row(y, x0 + 4, x1 - 4, PA.d);
      if (used) {
        c.poly([[x1 - 4, 26], [x1 + 1, 27], [x1 + 2, 31], [x1 - 2, 30], [x1 - 4, 28]], CLOTH.m); // a damp cloth hanging out
        c.line(x1 - 4, 26, x1 + 1, 27, CLOTH.l);
        c.line(x1 + 2, 28, x1 + 2, 31, CLOTH.d);
      }
      // the handle bar with its two balls: across, or turned end-on
      if (across) {
        c.rect(x0, 3, x1, 4, ST.m);
        c.row(3, x0, x1, ST.hi);
        ball(c, x0 - 1, 2, x0 + 3, 6, BR);
        ball(c, x1 - 3, 2, x1 + 1, 6, BR);
      } else {
        c.rect(m - 4, 3, m + 3, 4, ST.m);
        c.row(3, m - 4, m + 3, ST.hi);
        ball(c, m - 6, 1, m - 1, 6, BR);
        ball(c, m + 2, 2, m + 5, 5, BR);
      }
    };
    add('letter-copying-press', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      f(c, used) {
        press(c, 30, used);
      },
      s(c, used) {
        press(c, 24, used, used); // from the side the bar lies the other way
      },
    });
  }

  /* ---------- the table-top printing press ---------- */
  {
    const JP = { hi: hex('#74707e'), l: hex('#4a4652'), m: hex('#302d36'), d: hex('#201d26'), dd: hex('#15131a') },
      CARD = { hi: hex('#f2eee2'), l: hex('#dcd6c4'), d: hex('#a8a290') };
    const body = (c, ox, closed) => {
      // the base and the frame
      c.rect(ox + 2, 30, ox + 22, 33, JP.m);
      c.row(30, ox + 2, ox + 22, JP.hi);
      c.row(33, ox + 2, ox + 22, JP.dd);
      c.poly([[ox + 6, 30], [ox + 18, 30], [ox + 16, 12], [ox + 8, 12]], JP.m);
      c.line(ox + 6, 30, ox + 8, 12, JP.hi);
      c.line(ox + 7, 30, ox + 9, 12, JP.l);
      c.line(ox + 18, 30, ox + 16, 12, JP.dd);
      c.row(22, ox + 8, ox + 16, C.gold);
      // the type bed and the hinged platen
      c.rect(ox + 7, 13, ox + 17, 20, ST.d);
      c.rect(ox + 8, 14, ox + 16, 19, hex('#16141a')); // inked type
      dots(c, `${ox + 9},15 ${ox + 11},15 ${ox + 13},15 ${ox + 10},17 ${ox + 12},17 ${ox + 14},17`, ST.m);
      if (closed) {
        c.rect(ox + 6, 12, ox + 18, 21, JP.l); // the platen shut on the type
        c.row(12, ox + 6, ox + 18, JP.hi);
        c.rect(ox + 6, 20, ox + 18, 21, JP.dd);
        c.col(ox + 18, 13, 21, JP.d);
      } else {
        c.poly([[ox + 5, 22], [ox + 19, 22], [ox + 21, 27], [ox + 3, 27]], JP.l); // the platen, lying open
        c.row(22, ox + 5, ox + 19, JP.hi);
        c.row(27, ox + 3, ox + 21, JP.dd);
        c.rect(ox + 8, 23, ox + 16, 25, CARD.l); // a blank card on it
        c.row(23, ox + 8, ox + 16, CARD.hi);
      }
      // the round ink disc on top, black on the rollers
      c.oval(ox + 4, 3, ox + 20, 10, ST.m);
      c.oval(ox + 5, 3, ox + 19, 8, ST.l);
      c.oval(ox + 7, 4, ox + 17, 8, hex('#1e1b24'));
      c.row(5, ox + 9, ox + 13, hex('#4a4652'));
      c.rect(ox + 6, 10, ox + 18, 11, BK.m);
      c.row(10, ox + 6, ox + 16, BK.hi);
    };
    add('platen-press-tabletop', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      u: [39, 36],
      su: [36, 36],
      f(c, used) {
        body(c, 0, used);
        if (!used) {
          // the long lever, up
          thick(c, 19, 22, 25, 6, JP.m, 2);
          c.line(19, 22, 25, 6, JP.hi);
          c.rect(24, 2, 27, 6, WD.m);
          c.col(24, 2, 6, WD.hi);
          c.col(27, 3, 6, WD.dd);
        } else {
          thick(c, 19, 22, 31, 25, JP.m, 2); // pulled down
          c.line(19, 22, 31, 25, JP.hi);
          c.rect(31, 24, 36, 27, WD.m);
          c.row(24, 31, 36, WD.hi);
          c.row(27, 31, 36, WD.dd);
          // a printed card in the tray
          c.rect(24, 31, 35, 33, CARD.l);
          c.row(31, 24, 35, CARD.hi);
          c.row(33, 24, 35, CARD.d);
          c.row(32, 26, 33, hex('#302d36'));
        }
      },
      s(c, used) {
        // from the side: the bed leaning back, the lever arching up and over
        c.rect(3, 30, 24, 33, JP.m);
        c.row(30, 3, 24, JP.hi);
        c.row(33, 3, 24, JP.dd);
        c.poly([[8, 30], [18, 30], [15, 11], [11, 11]], JP.m);
        c.line(8, 30, 11, 11, JP.hi);
        c.line(18, 30, 15, 11, JP.dd);
        c.rect(7, 4, 18, 6, ST.m); // the ink disc, edge-on
        c.row(4, 7, 18, ST.hi);
        c.row(6, 7, 18, hex('#1e1b24'));
        c.rect(11, 7, 14, 10, JP.l);
        c.rect(9, 9, 16, 10, BK.m);
        if (!used) {
          c.poly([[17, 14], [19, 14], [23, 26], [21, 27]], JP.l); // the platen, swung open
          c.line(19, 14, 23, 26, JP.dd);
          const pts = [[15, 24], [20, 12], [24, 5], [26, 3]];
          for (let i = 0; i < 3; i++) thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], JP.m, 2);
          for (let i = 0; i < 3; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], JP.hi);
          c.rect(24, 2, 27, 4, WD.m);
          c.row(2, 24, 27, WD.hi);
        } else {
          c.rect(16, 12, 18, 24, JP.l); // shut
          c.col(18, 12, 24, JP.dd);
          const pts = [[15, 24], [22, 20], [28, 22], [32, 26]];
          for (let i = 0; i < 3; i++) thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], JP.m, 2);
          for (let i = 0; i < 3; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], JP.hi);
          c.rect(30, 26, 33, 29, WD.m);
          c.col(30, 26, 29, WD.hi);
          c.rect(25, 32, 32, 33, CARD.l);
          c.row(32, 25, 32, CARD.hi);
        }
      },
    });
  }

  return done();
};
