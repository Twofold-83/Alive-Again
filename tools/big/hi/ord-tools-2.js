/* Ordinary: tools, part 2 — smith's and joiner's tools, measuring and marking, lamps and pots, power tools, garden
 * tools, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas.
 * Scales and marks are rows of ticks, never figures. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  const T = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
  const tone = (p, t) => (t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
  /** The tones across a bar n pixels thick, from the lit side to the dark one. */
  const bands = (n, p) =>
    n <= 1 ? [p.m] : n === 2 ? [p.l, p.d] : n === 3 ? [p.l, p.m, p.d] : n === 4 ? [p.l, p.m, p.m, p.d] : Array.from({ length: n }, (_, i) => (i === 0 ? p.l : i === 1 ? p.hi : i === n - 1 ? p.dd : i >= n - 1 - Math.floor(n / 4) ? p.d : p.m));
  /** A straight bar t thick from x0,y0 to x1,y1 (the upper or left edge), lit from the upper left. */
  const bar = (c, x0, y0, x1, y1, t, p) => {
    const b = bands(t, p),
      n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1,
      flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n),
        y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let k = 0; k < t; k++) flat ? c.set(x, y + k, b[k]) : c.set(x + k, y, b[k]);
    }
  };
  /** One row of a round upright thing: flat bands of tone, light from the left. */
  const span = (c, cx, y, r, p) => {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) c.set(x, y, tone(p, (x - cx) / (r || 1)));
  };
  /** A thing turned on a lathe, standing: pts = [[y, half width], …] from the top down. */
  const lathe = (c, cx, pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i],
        [y1, r1] = pts[i + 1];
      for (let y = y0; y <= y1; y++) span(c, cx, y, y1 === y0 ? r0 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), p);
    }
  };
  /** The same lying down: pts = [[x, half height], …] from left to right, light from above. */
  const turn = (c, cy, pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, r0] = pts[i],
        [x1, r1] = pts[i + 1];
      for (let x = x0; x <= x1; x++) {
        const r = x1 === x0 ? r0 : r0 + ((r1 - r0) * (x - x0)) / (x1 - x0);
        for (let y = Math.ceil(cy - r); y <= Math.floor(cy + r); y++) c.set(x, y, tone(p, (y - cy) / (r || 1)));
      }
    }
  };
  /** A ball or a disc seen face-on, lit from the upper left. */
  const ball = (c, cx, cy, r, p, flat) => {
    for (let y = Math.ceil(cy - r); y <= Math.floor(cy + r); y++)
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
        if (d > 1.02) continue;
        const t = ((x - cx) * 0.6 + (y - cy) * 0.8) / r;
        c.set(x, y, flat ? (d > 0.6 ? (t < 0 ? p.l : p.d) : p.m) : t < -0.5 ? p.l : t < 0.2 ? p.m : t < 0.62 ? p.d : p.dd);
      }
  };
  /** A rectangle with its corners cut. */
  const rrect = (c, x0, y0, x1, y1, col, r = 1) => {
    for (let y = y0; y <= y1; y++) {
      const k = Math.max(0, r - Math.min(y - y0, y1 - y));
      c.row(y, x0 + k, x1 - k, col);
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
  /** Something drawn over the finished picture, after the outline: sparks, smoke, mist, a twist line. */
  const late = (c, fn) => (c.late = c.late || []).push(fn);
  const thing = (slug, d) => add(slug, { ...d, after: (c) => (c.late || []).forEach((fn) => fn()) });
  /** A thread of smoke or a waver of heat rising from x, y1 up to y0. */
  const wisp = (c, x, y0, y1, col, ph = 0) => {
    for (let y = y1; y >= y0; y--) c.set(x + [0, 1, 1, 0, -1, -1][(y1 - y + ph) % 6], y, col);
  };
  /** A spray of small bits from x, y toward dx, dy: cols from the near ones to the far ones. */
  const spray = (c, x, y, dx, dy, len, n, seed, cols, fan = 0.5) => {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) {
      const t = 0.15 + 0.85 * r(),
        s = (r() - 0.5) * 2 * fan * t;
      c.set(x + (dx * t - dy * s) * len, y + (dy * t + dx * s) * len + t * t * (dy < 0.5 ? 2 : 0), cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]);
    }
  };
  /** A plank seen from above or the side: grain lines and a knot. */
  const plank = (c, x0, y0, x1, y1, p, seed = 1) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.row(y1, x0, x1, p.dd);
    const r = rnd(seed);
    for (let y = y0 + 2; y < y1; y += 2 + Math.floor(r() * 2)) {
      const a = x0 + 1 + Math.floor(r() * (x1 - x0) * 0.4);
      c.row(y, a, Math.min(x1 - 1, a + 3 + Math.floor(r() * (x1 - x0) * 0.5)), p.d);
    }
  };

  const IR = T('#8b8e98', '#62626e', '#4a4a55', '#34343e', '#24242c'),
    ST = T('#d6d8dc', '#a9acb4', '#8b8e98', '#666974', '#484a54'),
    BR = T('#e0c878', '#c0a04c', '#9a7a34', '#725826', '#4e3c1c'),
    BEECH = T('#e2c494', '#c9a472', '#b08a58', '#8a6840', '#624a2e'),
    BOX = T('#efdc9c', '#dcc47c', '#c4a85e', '#9a8044', '#6e5a30'),
    PINE = T('#d8ba8a', '#c4a070', '#a8855c', '#86664a', '#644a36'),
    OAK = T('#a87c54', '#8c6240', '#6b4630', '#4a2f22', '#33201a'),
    COPPER = T('#e8a070', '#cc7c48', '#a85e34', '#7c4226', '#56301c'),
    RUBBER = T('#5a5a64', '#3c3c46', '#2a2a32', '#1e1e26', '#15151b'),
    HOT = [hex('#f6e9a6'), hex('#f0c85a'), C.flame, hex('#c8641e'), C.red],
    SMOKE = hex('#9a9aa0'),
    HEAT = hex('#c88a5a');

  /* ---------- smith's and joiner's tools ---------- */
  {
    /** Tongs from above, the rivet on ox, oy: jaws to the left, reins to the right. */
    const tongs = (c, ox, oy, open) => {
      bar(c, ox + 2, oy - 2, ox + 22, oy - 4 - open, 2, IR); // the reins
      bar(c, ox + 2, oy + 1, ox + 22, oy + 3 + open, 2, IR);
      bar(c, ox - 9, oy - 2 - open, ox - 2, oy - 2, 2, IR); // the flat jaws
      bar(c, ox - 9, oy + 1 + open, ox - 2, oy + 1, 2, IR);
      if (!open) c.row(oy, ox - 9, ox - 3, IR.dd);
      c.row(oy - 3, ox - 6, ox - 3, IR.l); // the bow behind the lips
      c.row(oy + 3, ox - 6, ox - 3, IR.dd);
      rrect(c, ox - 2, oy - 2, ox + 2, oy + 2, IR.m); // the boss and its rivet
      c.row(oy - 2, ox - 1, ox + 1, IR.l);
      c.row(oy + 2, ox - 1, ox + 1, IR.dd);
      c.set(ox, oy, IR.hi);
      c.set(ox + 1, oy + 1, IR.dd);
      c.col(ox + 17, oy - 5 - open, oy + 5 + open, IR.l); // the ring that locks the reins
      c.col(ox + 18, oy - 4 - open, oy + 4 + open, IR.dd);
      c.set(ox + 17, oy - 4 - open, IR.hi);
      dots(c, `${ox + 6},${oy - 2} ${ox + 11},${oy + 3} ${ox - 7},${oy - 1} ${ox + 14},${oy - 3}`, IR.dd); // scale
      dots(c, `${ox + 9},${oy + 2} ${ox - 5},${oy + 2} ${ox + 20},${oy - 4 - open}`, C.rust);
    };
    thing('blacksmiths-tongs', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sh: 12,
      u: [48, 24],
      su: [18, 21],
      f(c, used) {
        if (!used) return tongs(c, 11, 7, 0);
        c.rect(2, 15, 20, 17, HOT[2]); // the bar, hottest at its far end
        c.row(15, 2, 13, HOT[0]);
        c.row(15, 14, 18, HOT[1]);
        c.row(16, 2, 9, HOT[1]);
        c.row(17, 2, 12, HOT[3]);
        c.rect(17, 16, 20, 17, HOT[4]);
        c.row(15, 19, 20, HOT[3]);
        tongs(c, 23, 16, 1);
        dots(c, '15,14 17,14 16,18', hex('#7a3a2a')); // the glow on the jaws
        late(c, () => {
          wisp(c, 4, 5, 11, HEAT);
          wisp(c, 9, 3, 10, HEAT, 2);
          wisp(c, 14, 6, 11, HEAT, 4);
        });
      },
      s(c, used) {
        if (!used) {
          c.row(6, 12, 33, IR.l); // one rein on the other
          c.row(7, 12, 33, IR.m);
          c.row(8, 12, 33, IR.dd);
          c.row(9, 12, 33, IR.d);
          c.rect(2, 6, 11, 9, IR.m); // the jaws, thicker
          c.row(5, 3, 9, IR.l);
          c.row(6, 2, 11, IR.l);
          c.row(9, 2, 11, IR.dd);
          c.row(7, 2, 8, IR.dd);
          c.rect(10, 4, 12, 5, IR.l); // the rivet head
          c.set(11, 4, IR.hi);
          c.col(27, 3, 9, IR.l);
          c.col(28, 3, 9, IR.d);
          c.set(27, 3, IR.hi);
          dots(c, '17,7 23,6 31,7 5,8', IR.dd);
          dots(c, '20,9 14,6', C.rust);
          return;
        }
        c.rect(6, 11, 11, 16, HOT[2]); // the end of the bar
        c.rect(7, 12, 10, 15, HOT[1]);
        c.rect(8, 12, 9, 14, HOT[0]);
        c.row(16, 6, 11, HOT[3]);
        c.rect(4, 9, 13, 10, IR.m); // a jaw above, a jaw below
        c.row(9, 4, 13, IR.l);
        c.rect(4, 17, 13, 18, IR.d);
        c.row(18, 4, 13, IR.dd);
        c.rect(12, 11, 13, 16, IR.d); // the boss behind
        dots(c, '6,10 9,10 11,10 7,17 10,17', hex('#7a3a2a'));
        dots(c, '5,9 12,18', IR.dd);
        late(c, () => {
          wisp(c, 6, 3, 7, HEAT);
          wisp(c, 11, 2, 6, HEAT, 3);
        });
      },
    });

    /** A cabinet screwdriver standing on its tip, the handle on top (rows y0 … y0 + 22); thin: seen edge-on. */
    const driver = (c, cx, y0, thin) => {
      lathe(c, cx, [[y0, 1.5], [y0 + 1, 2.5], [y0 + 3, 3], [y0 + 7, 3], [y0 + 9, 2.5], [y0 + 10, 2]], BEECH);
      c.col(cx - 1, y0 + 2, y0 + 7, BEECH.hi);
      dots(c, `${cx + 1},${y0 + 4} ${cx},${y0 + 6} ${cx + 1},${y0 + 8}`, BEECH.d);
      lathe(c, cx, [[y0 + 11, 2], [y0 + 13, 2]], BR);
      c.row(y0 + 11, cx - 2, cx + 2, BR.dd);
      if (thin) {
        c.rect(cx - 1, y0 + 14, cx, y0 + 21, ST.m);
        c.col(cx - 1, y0 + 14, y0 + 21, ST.l);
        c.set(cx, y0 + 22, ST.d);
        return;
      }
      lathe(c, cx, [[y0 + 14, 1], [y0 + 18, 1], [y0 + 19, 2], [y0 + 21, 2]], ST);
      c.col(cx - 1, y0 + 14, y0 + 20, ST.hi);
    };
    thing('cabinet-screwdriver-wood', {
      res: 3,
      w: 27,
      h: 12,
      need: 'side used sideUsed',
      sw: 18,
      u: [30, 33],
      su: [18, 30],
      f(c, used) {
        if (!used) {
          turn(c, 6, [[15, 1.5], [16, 2.5], [18, 3], [22, 3], [24, 2], [24, 1]], BEECH); // the oval handle
          c.row(4, 18, 22, BEECH.hi);
          c.col(17, 4, 8, BEECH.d);
          dots(c, '20,6 22,7 19,8', BEECH.d);
          turn(c, 6, [[12, 2], [14, 2]], BR); // the ferrule
          c.col(14, 4, 8, BR.dd);
          c.row(5, 12, 13, BR.hi);
          c.row(5, 6, 11, ST.l); // the blade, flattened and worn round at the tip
          c.row(6, 6, 11, ST.m);
          c.row(7, 6, 11, ST.d);
          c.rect(3, 4, 5, 8, ST.m);
          c.row(4, 3, 5, ST.l);
          c.row(5, 2, 5, ST.hi);
          c.row(6, 2, 2, ST.m);
          c.row(7, 2, 5, ST.d);
          c.row(8, 3, 5, ST.dd);
          return;
        }
        c.rect(3, 25, 26, 30, BR.m); // the hinge
        c.row(25, 3, 26, BR.l);
        c.row(30, 3, 26, BR.dd);
        c.rect(15, 24, 17, 30, BR.l); // its knuckles
        c.col(15, 24, 30, BR.hi);
        c.col(17, 24, 30, BR.d);
        dots(c, '15,26 16,26 17,26 15,28 16,28 17,28', BR.dd);
        c.rect(21, 27, 23, 28, BR.hi); // a screw home already
        c.row(28, 21, 23, BR.dd);
        c.rect(5, 27, 6, 28, BR.dd); // a hole still waiting
        driver(c, 11, 2, false);
        c.row(24, 9, 13, BR.hi); // the screw going in
        c.row(25, 9, 13, BR.d);
        late(c, () => {
          dots(c, '15,17 16,18 16,19 15,20 14,21 7,20 6,19 6,18 7,17 8,16', C.ghost); // the twist
          dots(c, '13,21 14,22 9,16 8,15', C.ghost);
        });
      },
      s(c, used) {
        if (!used) {
          c.rect(2, 5, 7, 6, ST.m); // the blade, coming toward us
          c.row(5, 2, 7, ST.l);
          c.row(6, 2, 7, ST.d);
          c.rect(6, 4, 8, 7, BR.m);
          c.row(4, 6, 8, BR.hi);
          c.row(7, 6, 8, BR.dd);
          ball(c, 11.5, 5.5, 4, BEECH); // the handle, end-on
          dots(c, '10,4 11,4 10,5', BEECH.hi);
          dots(c, '12,6 13,7 11,8 13,5', BEECH.d);
          c.set(12, 5, BEECH.dd);
          return;
        }
        c.rect(4, 26, 15, 27, BR.m); // the hinge, edge-on
        c.row(26, 4, 15, BR.l);
        c.row(27, 4, 15, BR.dd);
        ball(c, 3.5, 25.5, 2, BR);
        c.set(3, 25, BR.hi);
        driver(c, 9, 2, true);
        c.rect(7, 25, 10, 25, BR.hi);
        c.set(10, 25, BR.d);
        late(c, () => dots(c, '12,18 13,19 13,20 12,21 11,22 5,20 4,19 5,18', C.ghost));
      },
    });

    const NI = T('#e2e4e6', '#b8bcc2', '#989ca6', '#70747e', '#50525c');
    thing('spiral-ratchet-screwdriver', {
      res: 3,
      w: 36,
      h: 12,
      need: 'side used sideUsed',
      u: [24, 39],
      f(c, used) {
        if (!used) {
          turn(c, 6, [[25, 2.5], [26, 3], [31, 3], [32, 2.5], [33, 1.5]], BEECH); // the handle
          c.row(4, 26, 31, BEECH.hi);
          dots(c, '28,6 30,7 27,8', BEECH.d);
          turn(c, 6, [[21, 2], [22, 3], [24, 3]], NI); // the nickel collar and its shifter
          c.row(4, 22, 24, NI.hi);
          c.col(24, 4, 8, NI.dd);
          c.set(23, 6, IR.dd);
          for (let x = 8; x <= 20; x++) {
            c.set(x, 5, ST.l); // the spiral shaft
            c.set(x, 6, ST.m);
            c.set(x, 7, ST.d);
            c.set(x, 5 + (x % 3), ST.dd);
          }
          turn(c, 6, [[4, 1.5], [5, 2], [7, 2]], NI); // the chuck
          c.col(6, 4, 8, NI.d);
          c.row(5, 4, 5, NI.hi);
          c.set(3, 6, ST.m); // the bit
          c.col(2, 5, 7, ST.l);
          c.set(2, 7, ST.d);
          return;
        }
        lathe(c, 11, [[2, 1.5], [3, 2.5], [4, 3], [9, 3], [10, 2.5]], BEECH);
        c.col(10, 4, 9, BEECH.hi);
        dots(c, '12,5 11,7 12,8', BEECH.d);
        lathe(c, 11, [[11, 4], [13, 4], [14, 3]], NI);
        c.col(9, 11, 13, NI.hi);
        c.row(11, 7, 15, NI.d);
        c.set(12, 12, IR.dd);
        for (let y = 15; y <= 22; y++) {
          c.set(10, y, ST.l);
          c.set(11, y, ST.m);
          c.set(12, y, ST.d);
          c.set(10 + (y % 3), y, ST.dd);
        }
        lathe(c, 11, [[23, 2], [26, 2]], NI);
        c.row(24, 9, 13, NI.d);
        c.col(10, 23, 26, NI.hi);
        c.rect(10, 27, 12, 28, ST.m);
        c.col(10, 27, 28, ST.l);
        c.row(29, 9, 13, ST.l);
        c.row(30, 9, 13, BR.hi); // the screw driving in
        c.set(13, 30, BR.d);
        plank(c, 3, 31, 20, 36, PINE, 3);
        c.row(31, 9, 13, BR.d);
        late(c, () => dots(c, '7,16 6,17 6,18 7,19 8,20 15,16 16,17 16,18 15,19 14,20 5,21 17,21', C.ghost)); // spinning
      },
    });

    thing('folding-rule-boxwood', {
      res: 3,
      w: 30,
      h: 12,
      need: 'side used sideUsed',
      sw: 12,
      u: [69, 24],
      su: [21, 24],
      f(c, used) {
        if (!used) {
          c.rect(2, 3, 27, 7, BOX.m); // the top leaf
          c.row(3, 2, 27, BOX.l);
          c.row(8, 2, 27, BOX.dd);
          c.row(9, 2, 27, BOX.d); // the leaves under it
          for (let x = 6; x <= 23; x++) {
            if (x % 2 === 0) c.set(x, 3, BOX.d);
            if (x % 6 === 0) c.col(x, 3, 4, BOX.dd);
            if (x % 3 === 1) c.set(x, 7, BOX.d);
            if (x % 6 === 3) c.set(x, 5, BOX.d); // figures too fine to read
          }
          c.rect(2, 3, 4, 9, BR.m); // the hinge end
          c.col(2, 3, 9, BR.l);
          c.col(4, 3, 9, BR.d);
          c.set(3, 5, BR.hi);
          c.set(3, 9, BR.dd);
          c.rect(25, 3, 27, 7, BR.m); // the brass tips
          c.row(3, 25, 27, BR.hi);
          c.col(25, 3, 7, BR.d);
          c.row(9, 25, 27, BR.d);
          dots(c, '12,6 18,4', BOX.hi);
          dots(c, '15,6 21,6', BOX.d);
          return;
        }
        plank(c, 2, 2, 66, 21, OAK, 5);
        c.row(20, 2, 66, OAK.d);
        dots(c, '48,12 49,12 48,13', OAK.dd); // a knot
        const v = [[5, 14], [20, 5], [35, 14], [50, 5], [63, 14]];
        for (let i = 0; i < 4; i++) {
          bar(c, v[i][0], v[i][1] + 3, v[i + 1][0], v[i + 1][1] + 3, 1, { m: OAK.dd }); // its shadow
          bar(c, v[i][0], v[i][1], v[i + 1][0], v[i + 1][1], 3, BOX);
          for (let k = 2; k < 14; k += 2) c.set(v[i][0] + k, Math.round(v[i][1] + ((v[i + 1][1] - v[i][1]) * k) / 15), k % 4 ? BOX.d : BOX.dd);
        }
        v.forEach(([x, y], i) => {
          c.rect(x - 1, y, x + 1, y + 2, BR.m); // hinges and tips
          c.row(y, x - 1, x + 1, BR.l);
          c.row(y + 2, x - 1, x + 1, BR.dd);
          c.set(x, y + 1, i % 4 ? BR.hi : BR.l);
        });
      },
      s(c, used) {
        if (!used) {
          c.rect(2, 5, 8, 9, BOX.m); // two leaves, end-on
          c.col(2, 5, 9, BOX.l);
          c.col(5, 5, 9, BOX.dd);
          c.col(6, 5, 9, BOX.l);
          c.row(9, 2, 8, BOX.d);
          dots(c, '3,7 7,6 7,8', BOX.d);
          c.rect(2, 2, 8, 4, BR.m); // the hinge
          c.row(2, 2, 8, BR.l);
          c.row(4, 2, 8, BR.dd);
          c.rect(4, 2, 6, 3, BR.hi);
          c.set(6, 3, BR.d);
          return;
        }
        c.rect(2, 2, 18, 21, OAK.m); // the end of the board
        c.row(2, 2, 18, OAK.l);
        c.row(21, 2, 18, OAK.dd);
        dots(c, '5,18 6,19 8,20 11,20 13,19 14,18 7,17 9,18 11,18 12,17 15,20 4,20', OAK.d); // the rings
        const v = [[3, 14], [7, 5], [10, 14], [13, 5], [16, 14]];
        for (let i = 0; i < 4; i++) bar(c, v[i][0], v[i][1], v[i + 1][0], v[i + 1][1], 2, BOX);
        v.forEach(([x, y]) => {
          c.rect(x, y, x + 1, y + 1, BR.m);
          c.set(x, y, BR.hi);
        });
      },
    });

    const TAPE = T('#f0dc7a', '#dcc050', '#c4a53a', '#96792a', '#6a541e');
    /** The chrome case face-on, its mouth at the lower left. */
    const tapeCase = (c, ox, oy) => {
      rrect(c, ox + 4, oy + 2, ox + 17, oy + 17, ST.m, 2);
      c.row(oy + 2, ox + 6, ox + 15, ST.l);
      c.col(ox + 4, oy + 4, oy + 15, ST.l);
      c.row(oy + 3, ox + 6, ox + 12, ST.hi);
      c.col(ox + 5, oy + 5, oy + 9, ST.hi);
      c.row(oy + 16, ox + 5, ox + 16, ST.d);
      c.row(oy + 17, ox + 6, ox + 15, ST.dd);
      c.col(ox + 17, oy + 4, oy + 15, ST.d);
      c.col(ox + 16, oy + 6, oy + 15, ST.d);
      ball(c, ox + 10.5, oy + 9.5, 4, { l: ST.dd, m: ST.d, d: ST.l, dd: ST.hi }, true); // the sunk plate
      ball(c, ox + 10.5, oy + 9.5, 3, IR);
      c.rect(ox + 10, oy + 9, ox + 11, oy + 10, BR.l);
      c.set(ox + 10, oy + 9, BR.hi);
      c.set(ox + 11, oy + 10, BR.d);
      c.line(ox + 13, oy + 4, ox + 15, oy + 6, ST.hi); // scratches
      c.line(ox + 6, oy + 13, ox + 8, oy + 15, ST.d);
      dots(c, `${ox + 14},${oy + 13} ${ox + 15},${oy + 14} ${ox + 7},${oy + 5}`, ST.d);
      c.rect(ox + 4, oy + 14, ox + 5, oy + 16, ST.dd); // the mouth
    };
    /** The case from its narrow side, with the belt clip. */
    const tapeSide = (c) => {
      rrect(c, 4, 2, 11, 17, ST.m, 1);
      c.col(4, 3, 16, ST.l);
      c.col(5, 4, 13, ST.hi);
      c.col(7, 2, 17, ST.dd); // the seam of the two shells
      c.col(8, 2, 17, ST.l);
      c.col(11, 3, 16, ST.d);
      c.row(17, 5, 10, ST.dd);
      dots(c, '6,4 9,4 9,12', IR.d); // screws
      dots(c, '10,7 9,9', ST.d);
      c.col(12, 5, 13, ST.l); // the belt clip
      c.col(13, 6, 14, ST.d);
      c.set(12, 5, ST.hi);
      c.set(12, 14, ST.dd);
    };
    thing('steel-tape-measure', {
      res: 4,
      w: 20,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      u: [64, 24],
      su: [16, 32],
      f(c, used) {
        if (!used) {
          tapeCase(c, 0, 0);
          c.rect(3, 15, 5, 16, TAPE.m);
          c.row(15, 3, 5, TAPE.l);
          c.col(2, 14, 17, ST.l); // the hook
          c.set(3, 17, ST.d);
          return;
        }
        tapeCase(c, 42, 4);
        const pts = [[3, 13], [16, 17], [30, 19], [47, 19]];
        for (let i = 0; i < 3; i++) bar(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, { l: TAPE.l, d: TAPE.d });
        for (let x = 5; x <= 45; x += 3) {
          const y = x < 16 ? 13 + Math.round(((x - 3) * 4) / 13) : x < 30 ? 17 + Math.round(((x - 16) * 2) / 14) : 19;
          c.set(x, y, TAPE.dd);
          if (x % 4 === 1) c.set(x, y + 1, TAPE.dd);
        }
        c.row(13, 3, 9, TAPE.hi);
        c.col(2, 12, 16, ST.l);
        c.set(3, 16, ST.d);
        c.set(3, 12, ST.hi);
      },
      s(c, used) {
        tapeSide(c);
        if (!used) {
          c.rect(5, 14, 10, 16, ST.dd); // the mouth, the tape cupped in it
          dots(c, '5,14 10,14 5,15 10,15', TAPE.m);
          c.rect(6, 14, 9, 16, ST.l); // the hook plate
          c.row(14, 6, 9, ST.hi);
          c.row(16, 6, 9, ST.d);
          dots(c, '7,15 8,15', ST.dd);
          return;
        }
        c.poly([[5, 15], [10, 15], [12, 27], [3, 27]], TAPE.m); // the tape, coming toward us
        c.line(5, 15, 3, 27, TAPE.l);
        c.line(10, 15, 12, 27, TAPE.d);
        c.col(7, 16, 26, TAPE.l);
        for (let y = 17; y <= 26; y += 2) c.row(y, y > 20 ? 4 : 5, y % 3 ? 6 : 8, TAPE.dd);
        c.rect(3, 28, 12, 29, ST.m); // the hook
        c.row(28, 3, 12, ST.hi);
        c.row(29, 3, 12, ST.d);
        dots(c, '6,28 9,28', ST.dd);
      },
    });
  }

  return done();
};
