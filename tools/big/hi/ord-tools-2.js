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
    TINC = T('#c4c8cc', '#9ea2aa', '#80848e', '#5e626c', '#42444e'),
    RUBBER = T('#5a5a64', '#3c3c46', '#2a2a32', '#1e1e26', '#15151b'),
    HOT = [hex('#f6e9a6'), hex('#f0c85a'), C.flame, hex('#c8641e'), C.red],
    SMOKE = hex('#9a9aa0'),
    HEAT = hex('#c88a5a');

  /* ---------- smith's and joiner's tools ---------- */
  {
    /** Tongs from above, the rivet on ox, oy: jaws to the left, reins to the right. */
    const tongs = (c, ox, oy, open) => {
      bar(c, ox + 2, oy - 2, ox + 22, oy - 5 - open, 2, IR); // the reins
      bar(c, ox + 2, oy + 1, ox + 22, oy + 4 + open, 2, IR);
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
      dots(c, `${ox + 9},${oy + 2} ${ox - 5},${oy + 2} ${ox + 20},${oy - 5 - open}`, C.rust);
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
        c.rect(2, 14, 20, 16, HOT[2]); // the bar, hottest at its far end
        c.row(14, 2, 13, HOT[0]);
        c.row(14, 14, 18, HOT[1]);
        c.row(15, 2, 9, HOT[1]);
        c.row(16, 2, 12, HOT[3]);
        c.rect(17, 15, 20, 16, HOT[4]);
        c.row(14, 19, 20, HOT[3]);
        tongs(c, 23, 15, 1);
        dots(c, '15,13 17,13 16,17', hex('#7a3a2a')); // the glow on the jaws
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

  /** A board lying flat, seen a little from above: its face, and e rows of its near edge. */
  const slab = (c, x0, y0, x1, y1, e, p, seed = 2) => {
    plank(c, x0, y0, x1, y1 - e, p, seed);
    c.rect(x0, y1 - e + 1, x1, y1, p.d);
    c.row(y1 - e, x0, x1, p.m);
    c.row(y1, x0, x1, p.dd);
  };

  /** Part of the edge of an ellipse, from and to in turns. */
  const ringOn = (c, cx, cy, rx, ry, col, from = 0, to = 1) => {
    for (let i = Math.round(from * 80); i <= to * 80; i++) c.set(cx + Math.cos((i / 80) * 6.283) * rx, cy + Math.sin((i / 80) * 6.283) * ry, col);
  };

  /* ---------- measuring and marking ---------- */
  {
    const ROSE = T('#a8604a', '#84463a', '#6a3430', '#4c2424', '#341a1c');
    thing('try-square-rosewood', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 16,
      u: [56, 40],
      su: [28, 24],
      f(c, used) {
        if (!used) {
          c.rect(10, 14, 25, 21, ST.m); // the blade
          c.row(14, 10, 25, ST.l);
          c.row(15, 10, 24, ST.hi);
          c.row(21, 10, 25, ST.dd);
          c.row(20, 10, 25, ST.d);
          for (let x = 11; x <= 24; x += 2) c.col(x, 14, x % 3 === 0 ? 16 : 15, ST.dd);
          c.rect(22, 18, 23, 19, IR.dd); // the hole to hang it by
          dots(c, '14,18 15,19 18,17', ST.l);
          c.rect(2, 2, 9, 21, ROSE.m); // the stock
          c.col(2, 2, 21, ROSE.l);
          c.row(2, 2, 9, ROSE.l);
          c.col(3, 3, 12, ROSE.hi);
          c.row(21, 2, 9, ROSE.dd);
          c.col(5, 4, 12, ROSE.d);
          c.col(6, 7, 20, ROSE.d);
          c.col(4, 14, 20, ROSE.d);
          c.col(8, 2, 21, BR.l); // the brass face
          c.col(9, 2, 21, BR.d);
          c.set(8, 2, BR.hi);
          dots(c, '4,15 6,18 4,20', BR.hi); // the rivets
          dots(c, '5,15 7,18 5,20', BR.d);
          return;
        }
        plank(c, 2, 2, 53, 30, PINE, 7);
        c.row(30, 2, 53, PINE.d);
        dots(c, '40,10 41,10 40,11 41,11 42,11', PINE.dd);
        c.rect(24, 6, 31, 30, ST.m); // the blade across the board
        c.col(24, 6, 30, ST.l);
        c.col(25, 6, 29, ST.hi);
        c.col(31, 6, 30, ST.dd);
        c.col(30, 7, 30, ST.d);
        c.row(6, 24, 31, ST.l);
        for (let y = 8; y <= 28; y += 2) c.row(y, y % 3 === 0 ? 28 : 29, 31, ST.dd);
        c.rect(27, 8, 28, 9, IR.dd);
        c.rect(14, 31, 41, 37, ROSE.m); // the stock under the edge
        c.row(31, 14, 41, BR.l);
        c.row(32, 14, 41, BR.d);
        c.row(33, 14, 41, ROSE.l);
        c.row(37, 14, 41, ROSE.dd);
        c.row(35, 17, 23, ROSE.d);
        c.row(36, 30, 39, ROSE.d);
        c.col(14, 33, 36, ROSE.l);
        dots(c, '25,34 28,35 30,34', BR.hi);
        c.col(22, 3, 30, hex('#5a5650')); // the pencil line
        dots(c, '22,4 22,13 22,21', hex('#77736a'));
        bar(c, 8, 2, 18, 5, 3, T('#e0c060', '#c8a040', '#a8842e', '#806424', '#5a461a')); // the pencil
        dots(c, '19,6 20,6 19,7 20,7', PINE.hi);
        dots(c, '21,7 21,8', hex('#3c3a38'));
        c.col(8, 2, 4, C.red);
      },
      s(c, used) {
        if (!used) {
          c.rect(4, 2, 11, 21, BR.m); // the brass face of the stock
          c.col(4, 2, 21, ROSE.l);
          c.col(11, 2, 21, ROSE.d);
          c.row(2, 4, 11, BR.l);
          c.col(5, 3, 20, BR.l);
          c.row(21, 4, 11, BR.dd);
          dots(c, '7,4 8,4 7,10 8,10', BR.dd);
          dots(c, '7,5 8,11 6,7 9,8', BR.hi);
          c.rect(7, 13, 8, 21, ST.l); // the blade, edge-on
          c.col(8, 13, 21, ST.d);
          c.set(7, 13, ST.hi);
          return;
        }
        c.rect(7, 12, 25, 21, PINE.m); // the end of the board
        c.row(12, 7, 25, PINE.l);
        c.row(21, 7, 25, PINE.dd);
        dots(c, '11,19 12,18 14,17 17,17 19,18 20,19 13,20 18,20 15,15 16,15 22,16 23,18', PINE.d);
        c.rect(5, 10, 22, 11, ST.m); // the blade lying on it
        c.row(10, 5, 22, ST.hi);
        c.row(11, 5, 22, ST.d);
        c.rect(2, 6, 6, 19, ROSE.m); // the stock against its edge
        c.col(2, 6, 19, ROSE.l);
        c.row(6, 2, 6, ROSE.l);
        c.row(19, 2, 6, ROSE.dd);
        c.col(4, 8, 17, ROSE.d);
        c.col(6, 6, 19, BR.l);
        c.set(6, 6, BR.hi);
        dots(c, '3,10 3,14', BR.hi);
      },
    });

    const OLDBR = T('#d8b060', '#b08840', '#8a6a30', '#644a24', '#44301a');
    /** The bob alone, its top on row y0 (15 rows). */
    const bob = (c, cx, y0) => {
      lathe(c, cx, [[y0, 1], [y0 + 1, 2], [y0 + 2, 2], [y0 + 3, 4], [y0 + 7, 4], [y0 + 12, 1], [y0 + 14, 0.5]], OLDBR);
      c.row(y0 + 2, cx - 2, cx + 2, OLDBR.dd);
      c.row(y0 + 4, cx - 3, cx + 3, OLDBR.d);
      c.row(y0 + 8, cx - 3, cx + 2, OLDBR.d);
      c.col(cx - 2, y0 + 5, y0 + 7, OLDBR.hi);
      c.set(cx - 1, y0 + 9, OLDBR.hi);
      c.rect(cx, y0 + 13, cx, y0 + 14, ST.m); // the steel point
      dots(c, `${cx + 1},${y0 + 6} ${cx - 1},${y0 + 11}`, hex('#5a6a4a')); // a touch of green
    };
    thing('plumb-bob-brass', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      u: [33, 33],
      f(c, used) {
        if (!used) {
          c.col(7, 2, 9, C.bone);
          dots(c, '7,4 7,7', C.parchment);
          return bob(c, 7, 10);
        }
        c.line(20, 2, 17, 13, C.bone);
        tilted(c, 15, 17, (t) => bob(t, 7, 1), 15, 15, 21);
        late(c, () => {
          dots(c, '17,29 18,29 19,29 20,29 21,29 22,29 23,29 20,28 20,30', C.bone); // the mark
          dots(c, '6,20 5,22 6,24 24,23 25,21 8,26', C.ghost); // the swing
        });
      },
    });

    /** Calipers lying flat: the beam along the top, the jaws down on the left, open so many pixels. */
    const calipers = (c, ox, oy, open, x1) => {
      c.rect(ox, oy + 1, x1, oy + 4, BR.m); // the beam
      c.row(oy + 1, ox, x1, BR.l);
      c.row(oy + 4, ox, x1, BR.d);
      for (let x = ox + 4; x < x1; x += 2) c.col(x, x % 6 === 0 ? oy + 2 : oy + 3, oy + 4, BR.dd);
      c.set(x1, oy + 2, BR.hi);
      c.rect(ox, oy + 1, ox + 2, oy + 7, ST.m); // the fixed jaw
      c.col(ox, oy + 1, oy + 7, ST.l);
      c.col(ox + 2, oy + 5, oy + 9, ST.hi);
      c.rect(ox + 1, oy + 8, ox + 2, oy + 9, ST.m);
      c.set(ox + 2, oy + 10, ST.m);
      c.set(ox + 1, oy + 4, BR.hi);
      const sx = ox + 3 + open;
      c.rect(sx, oy, sx + 6, oy + 5, BR.l); // the slide
      c.row(oy, sx, sx + 6, BR.hi);
      c.row(oy + 5, sx, sx + 6, BR.dd);
      c.col(sx + 6, oy, oy + 5, BR.d);
      c.row(oy + 3, sx + 1, sx + 5, C.bone); // its fine scale
      dots(c, `${sx + 1},${oy + 4} ${sx + 3},${oy + 4} ${sx + 5},${oy + 4}`, BR.dd);
      c.set(sx + 1, oy + 1, BR.m);
      c.rect(sx + 3, oy + 6, sx + 4, oy + 7, BR.m); // the clamp screw
      c.set(sx + 3, oy + 6, BR.hi);
      c.rect(sx, oy + 6, sx + 2, oy + 7, ST.m); // the sliding jaw
      c.col(sx, oy + 5, oy + 9, ST.l);
      c.col(sx + 2, oy + 6, oy + 7, ST.d);
      c.rect(sx, oy + 8, sx + 1, oy + 9, ST.m);
      c.col(sx, oy + 8, oy + 10, ST.l);
    };
    const COG = T('#b8bcc2', '#989ca6', '#74767e', '#54565e', '#3a3a44');
    thing('vernier-calipers-brass', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 9,
      u: [33, 21],
      su: [15, 21],
      f(c, used) {
        if (!used) return calipers(c, 2, 2, 5, 24);
        calipers(c, 2, 5, 9, 30);
        ball(c, 9, 14, 3.6, COG); // the cog
        c.rect(8, 9, 10, 10, COG.l);
        c.rect(8, 18, 10, 18, COG.dd);
        c.rect(5, 13, 5, 15, COG.l);
        c.rect(13, 13, 13, 15, COG.dd);
        dots(c, '6,11 12,11', COG.l);
        dots(c, '6,17 12,17', COG.dd);
        ball(c, 9, 14, 2, { l: COG.dd, m: COG.d, d: COG.d, dd: COG.m });
        c.set(9, 14, IR.dd);
        dots(c, '7,12 8,11', COG.hi);
      },
      s(c, used) {
        if (used) {
          c.rect(4, 10, 10, 18, COG.m); // the cog, edge-on
          for (let y = 10; y <= 18; y += 2) c.row(y, 4, 10, y === 10 ? COG.l : COG.dd);
          c.col(4, 11, 17, COG.l);
          c.col(10, 11, 17, COG.dd);
        }
        const y = used ? 5 : 2,
          x = used ? 6 : 3;
        c.rect(x, y, x + 2, y + 5, BR.m); // the end of the beam and the slide
        c.col(x, y, y + 5, BR.l);
        c.row(y, x, x + 2, BR.hi);
        c.col(x + 2, y + 1, y + 5, BR.d);
        c.row(y + 5, x, x + 2, BR.dd);
        c.set(x + 3, y + 2, BR.l); // the clamp screw
        c.rect(x, y + 6, x + 2, y + 8, ST.m); // the jaw
        c.col(x, y + 6, y + 8, ST.l);
        c.col(x + 2, y + 6, y + 8, ST.d);
        c.col(x + 1, y + 9, y + 10, ST.l);
      },
    });

    thing('marking-gauge-beech', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [42, 30],
      su: [24, 18],
      f(c, used) {
        if (!used) {
          c.rect(2, 6, 21, 8, BEECH.m); // the stem
          c.row(6, 2, 21, BEECH.l);
          c.row(8, 2, 21, BEECH.d);
          dots(c, '5,7 6,7 18,7 19,7 20,7', BEECH.d);
          c.col(21, 6, 8, BEECH.dd);
          c.col(3, 9, 11, ST.l); // the pin
          c.set(3, 12, ST.hi);
          c.set(3, 8, ST.d);
          c.rect(9, 2, 15, 12, BEECH.l); // the fence
          c.col(9, 2, 12, BR.l); // its wear plate
          c.col(10, 2, 12, BR.d);
          c.set(9, 2, BR.hi);
          c.row(2, 11, 15, BEECH.hi);
          c.row(12, 11, 15, BEECH.dd);
          c.col(15, 3, 12, BEECH.d);
          c.rect(11, 6, 15, 8, BEECH.dd); // the mortise
          c.rect(11, 7, 15, 8, BEECH.m);
          c.row(8, 11, 15, BEECH.d);
          c.rect(12, 5, 17, 5, BOX.l); // the wedge
          c.set(18, 5, BOX.d);
          c.row(6, 16, 18, BOX.d);
          dots(c, '12,3 13,10 14,4', BEECH.m);
          return;
        }
        plank(c, 2, 2, 39, 18, PINE, 4);
        c.row(18, 2, 39, PINE.d);
        c.row(9, 4, 26, PINE.hi); // the scribed line
        c.row(10, 4, 26, PINE.d);
        c.rect(26, 7, 28, 27, BEECH.m); // the stem
        c.col(26, 7, 27, BEECH.l);
        c.col(28, 7, 27, BEECH.d);
        c.row(27, 26, 28, BEECH.dd);
        dots(c, '27,12 27,13 27,16', BEECH.d);
        c.set(27, 9, ST.hi);
        c.set(25, 9, PINE.hi); // a curl of shaving
        c.set(24, 8, PINE.hi);
        c.rect(21, 19, 33, 24, BEECH.l); // the fence under the edge
        c.row(19, 21, 33, BR.l);
        c.row(20, 21, 33, BR.d);
        c.row(21, 21, 33, BEECH.hi);
        c.row(24, 21, 33, BEECH.dd);
        c.col(33, 21, 24, BEECH.d);
        c.rect(26, 21, 28, 24, BEECH.m);
        c.col(25, 21, 24, BEECH.dd);
        c.col(29, 21, 24, BOX.l);
        c.rect(29, 25, 29, 26, BOX.l);
        dots(c, '23,22 31,23', BEECH.m);
      },
      s(c, used) {
        if (!used) {
          rrect(c, 2, 2, 12, 12, BEECH.l, 1); // the fence, face-on
          c.row(2, 3, 11, BEECH.hi);
          c.col(12, 3, 11, BEECH.d);
          c.row(12, 3, 11, BEECH.dd);
          c.rect(3, 4, 11, 4, BR.l); // the wear strips
          c.rect(3, 10, 11, 10, BR.l);
          dots(c, '3,4 11,4 3,10 11,10', BR.dd);
          dots(c, '5,4 8,10', BR.hi);
          c.rect(5, 5, 9, 9, BEECH.dd); // the stem, end-on, and the wedge over it
          c.rect(6, 6, 8, 8, BEECH.m);
          dots(c, '7,7 8,8', BEECH.d);
          c.set(6, 6, BEECH.l);
          c.row(5, 6, 8, BOX.l);
          dots(c, '4,7 10,6 9,11', BEECH.m);
          return;
        }
        c.rect(2, 6, 14, 15, PINE.m); // the end of the board
        c.row(6, 2, 14, PINE.l);
        c.row(15, 2, 14, PINE.dd);
        dots(c, '5,13 6,12 8,11 10,12 11,13 7,14 9,14 4,9 12,9', PINE.d);
        c.rect(4, 3, 21, 5, BEECH.m); // the stem lying on it
        c.row(3, 4, 21, BEECH.l);
        c.row(5, 4, 21, BEECH.d);
        c.set(5, 6, ST.hi);
        c.set(5, 7, ST.d);
        c.rect(15, 2, 19, 13, BEECH.l); // the fence against its edge
        c.col(15, 2, 13, BR.l);
        c.set(15, 2, BR.hi);
        c.row(2, 16, 19, BEECH.hi);
        c.col(19, 3, 13, BEECH.d);
        c.row(13, 15, 19, BEECH.dd);
        c.row(6, 16, 19, BEECH.dd);
        c.rect(16, 3, 19, 5, BEECH.m);
        c.row(2, 17, 21, BOX.l);
      },
    });

    const CH = T('#c8dcec', '#8fb0d4', '#5a86b8', '#3e628c', '#2a4464'),
      TIN = T('#c4c8cc', '#9ea2aa', '#80848e', '#5e626c', '#42444e');
    /** The teardrop case face-on, its tip to the left on ox + 5. */
    const reel = (c, ox, oy) => {
      c.poly([[ox + 5, oy + 9], [ox + 12, oy + 3], [ox + 12, oy + 16], [ox + 5, oy + 10]], TIN.m);
      ball(c, ox + 14, oy + 9.5, 7.5, TIN);
      c.line(ox + 6, oy + 8, ox + 11, oy + 4, TIN.l);
      c.line(ox + 6, oy + 11, ox + 11, oy + 15, TIN.dd);
      dots(c, `${ox + 11},${oy + 5} ${ox + 12},${oy + 4} ${ox + 13},${oy + 4} ${ox + 10},${oy + 6}`, TIN.hi);
      c.rect(ox + 16, oy + 12, ox + 18, oy + 13, TIN.dd); // a dent
      c.row(oy + 14, ox + 16, ox + 18, TIN.l);
      c.rect(ox + 13, oy + 3, ox + 16, oy + 4, TIN.d); // the filler door
      c.row(oy + 3, ox + 13, ox + 16, TIN.dd);
      dots(c, `${ox + 6},${oy + 9} ${ox + 7},${oy + 10} ${ox + 8},${oy + 9} ${ox + 7},${oy + 8} ${ox + 9},${oy + 11} ${ox + 12},${oy + 5}`, CH.m); // chalk round the mouth
      dots(c, `${ox + 6},${oy + 10} ${ox + 9},${oy + 9}`, CH.l);
      ball(c, ox + 14, oy + 10, 2, IR); // the hub and the crank
      c.line(ox + 14, oy + 10, ox + 18, oy + 6, ST.l);
      c.line(ox + 15, oy + 10, ox + 19, oy + 6, ST.d);
      c.rect(ox + 18, oy + 5, ox + 19, oy + 6, RUBBER.m);
      c.set(ox + 18, oy + 5, RUBBER.hi);
    };
    const reelSide = (c, ox, oy) => {
      rrect(c, ox + 6, oy + 2, ox + 12, oy + 17, TIN.m, 2);
      c.col(ox + 6, oy + 4, oy + 15, TIN.l);
      c.col(ox + 7, oy + 4, oy + 9, TIN.hi);
      c.col(ox + 12, oy + 4, oy + 15, TIN.dd);
      c.col(ox + 11, oy + 5, oy + 16, TIN.d);
      c.col(ox + 9, oy + 2, oy + 17, TIN.d); // the seam
      c.rect(ox + 8, oy + 9, ox + 10, oy + 11, IR.dd); // the mouth
      dots(c, `${ox + 7},${oy + 10} ${ox + 8},${oy + 12} ${ox + 10},${oy + 12} ${ox + 11},${oy + 9} ${ox + 9},${oy + 8}`, CH.m);
      c.rect(ox + 13, oy + 9, ox + 14, oy + 10, IR.m); // the crank sticking out
      c.col(ox + 15, oy + 5, oy + 10, ST.l);
      c.rect(ox + 16, oy + 4, ox + 17, oy + 6, RUBBER.m);
      c.row(oy + 4, ox + 16, ox + 17, RUBBER.hi);
    };
    const hook = (c, x, y) => {
      c.col(x, y, y + 4, ST.l);
      c.set(x + 1, y + 4, ST.d);
      c.set(x + 1, y, ST.hi);
    };
    thing('chalk-line-reel', {
      res: 4,
      w: 24,
      h: 20,
      need: 'side used sideUsed',
      sw: 20,
      u: [76, 28],
      su: [28, 28],
      f(c, used) {
        if (!used) {
          reel(c, 0, 0);
          c.row(9, 3, 5, C.bone);
          c.set(4, 9, CH.l);
          return hook(c, 2, 8);
        }
        reel(c, 52, 8);
        hook(c, 2, 15);
        c.row(25, 6, 54, CH.m); // the line it left
        late(c, () => {
          c.row(17, 4, 56, C.bone); // the string, still humming
          c.row(18, 4, 56, CH.dd);
          for (let x = 6; x < 56; x += 5) c.set(x, 17, CH.l);
          spray(c, 30, 20, 0, -1, 9, 26, 3, [CH.l, CH.m, CH.m], 2.4); // a puff of chalk
          spray(c, 30, 22, 0, 1, 2, 10, 5, [CH.l, CH.m], 9);
        });
      },
      s(c, used) {
        if (!used) {
          reelSide(c, 0, 0);
          c.col(9, 11, 13, C.bone);
          c.rect(8, 14, 10, 15, ST.l);
          c.set(10, 15, ST.d);
          c.set(8, 16, ST.m);
          return;
        }
        reelSide(c, 4, 8);
        c.col(13, 19, 25, C.bone);
        dots(c, '13,21 13,24', CH.l);
        late(c, () => {
          spray(c, 13, 24, -1, -0.3, 9, 12, 2, [CH.l, CH.m, CH.m], 0.9);
          spray(c, 13, 24, 1, -0.3, 9, 12, 4, [CH.l, CH.m, CH.m], 0.9);
          c.row(25, 9, 17, CH.m);
        });
      },
    });

    /** Dividers: the hinge on hx, hy, the points on (lx, py) and (rx, py). */
    const dividers = (c, hx, hy, lx, rx, py) => {
      const n = py - hy - 5;
      bar(c, Math.floor(hx) - 2, hy + 2, lx, py - 3, 2, IR); // the legs
      bar(c, Math.ceil(hx) + 1, hy + 2, rx - 1, py - 3, 2, IR);
      c.col(lx, py - 2, py, IR.l);
      c.col(rx, py - 2, py, IR.l);
      c.set(lx, py, ST.hi);
      c.set(rx, py, ST.hi);
      const wy = hy + Math.round(n * 0.5),
        a = hx + ((lx - hx) * (wy - hy)) / (py - hy),
        b = hx + ((rx - hx) * (wy - hy)) / (py - hy);
      for (let x = Math.round(a); x <= Math.round(b) + 3; x++) {
        const y = wy + 1 - Math.round((((x - hx) / (b - hx + 3)) ** 2) * 2); // the wing
        c.set(x, y, IR.l);
        c.set(x, y + 1, IR.dd);
      }
      c.rect(Math.round(b), wy - 2, Math.round(b) + 1, wy - 1, IR.l); // the thumbscrew
      c.set(Math.round(b), wy - 2, IR.hi);
      ball(c, hx, hy, 2.5, IR);
      c.set(Math.floor(hx), hy, IR.hi);
      c.set(Math.floor(hx) - 1, hy - 1, IR.hi);
      dots(c, `${lx + 1},${py - 8} ${rx - 1},${py - 12}`, C.rust);
    };
    thing('wing-dividers-iron', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      u: [48, 39],
      su: [24, 36],
      f(c, used) {
        if (!used) return dividers(c, 8.5, 4, 3, 14, 24);
        slab(c, 2, 20, 45, 36, 3, PINE, 6);
        ringOn(c, 20, 26, 14, 4, PINE.dd, 0, 0.8); // the scratched circle
        ringOn(c, 20, 27, 14, 4, PINE.hi, 0.05, 0.45);
        dividers(c, 27.5, 4, 20, 34, 26);
        dots(c, '35,25 36,24 33,28', PINE.hi);
      },
      s(c, used) {
        if (!used) {
          c.rect(5, 6, 6, 21, IR.m); // the two legs as one
          c.col(5, 6, 21, IR.l);
          c.col(6, 6, 21, IR.d);
          c.col(5, 22, 24, IR.l);
          c.set(5, 24, ST.hi);
          rrect(c, 4, 2, 7, 6, IR.m);
          c.col(4, 3, 5, IR.l);
          c.col(7, 3, 5, IR.dd);
          dots(c, '3,4 8,4', IR.l); // the rivet's two heads
          c.set(5, 3, IR.hi);
          c.rect(7, 13, 8, 14, IR.l); // the thumbscrew
          c.set(7, 13, IR.hi);
          c.row(15, 4, 7, IR.dd);
          dots(c, '6,10 5,18', C.rust);
          return;
        }
        slab(c, 2, 19, 21, 33, 3, PINE, 8);
        ringOn(c, 11, 24, 8, 3, PINE.dd, 0, 0.8);
        dividers(c, 11.5, 4, 9, 15, 24);
        dots(c, '16,23 17,22', PINE.hi);
      },
    });
  }

  /* ---------- lamps, pots and the decorator's things ---------- */
  {
    const BLUE = [hex('#e8f4fa'), hex('#9fd0f0'), hex('#4a7ec8'), hex('#2e4e8c')];
    const lamp = (c, ox, oy) => {
      lathe(c, ox + 11, [[oy + 12, 3.5], [oy + 13, 5], [oy + 20, 5], [oy + 21, 4.5]], BR); // the tank
      c.col(ox + 8, oy + 14, oy + 18, BR.hi);
      c.row(oy + 14, ox + 6, ox + 16, BR.d);
      c.row(oy + 20, ox + 6, ox + 16, BR.dd);
      dots(c, `${ox + 9},${oy + 12} ${ox + 12},${oy + 13} ${ox + 13},${oy + 12} ${ox + 14},${oy + 16} ${ox + 10},${oy + 18}`, BR.dd); // soot and dents
      c.rect(ox + 10, oy + 8, ox + 11, oy + 11, IR.m); // the riser
      c.col(ox + 10, oy + 8, oy + 11, IR.l);
      c.rect(ox + 9, oy + 7, ox + 12, oy + 8, IR.d);
      turn(c, oy + 5, [[ox + 3, 2], [ox + 11, 2]], IR); // the burner
      c.row(oy + 3, ox + 3, ox + 11, IR.l);
      c.row(oy + 4, ox + 4, ox + 9, IR.hi);
      c.col(ox + 2, oy + 3, oy + 7, IR.l);
      c.col(ox + 3, oy + 3, oy + 7, IR.dd);
      dots(c, `${ox + 5},${oy + 6} ${ox + 7},${oy + 6} ${ox + 9},${oy + 6}`, IR.dd); // air holes
      c.rect(ox + 12, oy + 4, ox + 13, oy + 6, BR.m); // the valve wheel
      c.col(ox + 12, oy + 4, oy + 6, BR.hi);
      c.set(ox + 13, oy + 6, BR.dd);
      c.col(ox + 14, oy + 9, oy + 11, BR.l); // the pump
      c.rect(ox + 13, oy + 8, ox + 15, oy + 9, BR.m);
      c.row(oy + 8, ox + 13, ox + 15, BR.hi);
      c.col(ox + 18, oy + 10, oy + 18, IR.m); // the handle
      dots(c, `${ox + 17},${oy + 10} ${ox + 18},${oy + 10}`, IR.l);
      c.set(ox + 17, oy + 18, IR.d);
    };
    thing('paraffin-blowlamp-brass', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [39, 30],
      f(c, used) {
        if (!used) return lamp(c, 0, 0);
        lamp(c, 18, 6);
        c.poly([[19, 9], [19, 13], [9, 12], [3, 11], [9, 10]], BLUE[2]); // the jet
        c.row(13, 14, 19, BLUE[3]);
        c.row(10, 13, 19, BLUE[1]);
        c.row(11, 7, 19, BLUE[1]);
        c.row(12, 13, 19, BLUE[1]);
        c.row(11, 12, 19, BLUE[0]);
        late(c, () => {
          wisp(c, 6, 3, 8, HEAT);
          wisp(c, 11, 2, 7, HEAT, 2);
          wisp(c, 16, 3, 6, HEAT, 4);
        });
      },
      s(c, used) {
        lathe(c, 9, [[12, 3.5], [13, 5], [20, 5], [21, 4.5]], BR);
        c.col(6, 14, 18, BR.hi);
        c.row(14, 4, 14, BR.d);
        c.row(20, 4, 14, BR.dd);
        dots(c, '7,12 10,13 12,16 8,18', BR.dd);
        c.rect(12, 9, 13, 11, BR.m); // the pump, behind
        c.row(9, 12, 13, BR.hi);
        c.rect(8, 9, 10, 11, IR.d);
        ball(c, 9, 6, 3.6, IR); // the burner, mouth-on
        ball(c, 9, 6, 2.2, used ? { l: BLUE[2], m: BLUE[2], d: BLUE[2], dd: BLUE[3] } : { l: IR.dd, m: IR.dd, d: RUBBER.dd, dd: RUBBER.dd });
        if (used) {
          dots(c, '8,5 9,5 10,6 8,6 9,7 8,7 10,7 10,5', BLUE[1]);
          c.set(9, 6, BLUE[0]);
          late(c, () => {
            wisp(c, 5, 2, 3, HEAT);
            wisp(c, 13, 2, 4, HEAT, 3);
          });
        } else c.set(9, 6, BR.d);
        dots(c, '12,5 13,6', BR.l); // the valve wheel
      },
    });

    const CORK = T('#dcc090', '#c4a070', '#a88454', '#80603c', '#5a4228'),
      SPONGE = T('#e0cc80', '#c8b060', '#a89048', '#806c34', '#5a4c24'),
      PCB = T('#7a9a6a', '#5e7e56', '#4a6a4a', '#365036', '#263a28');
    /** The iron lying level on a canvas of 27 x 7, its tip to the left. */
    const iron = (t) => {
      turn(t, 3, [[2, 1], [4, 1]], COPPER);
      t.rect(0, 3, 1, 3, ST.hi);
      t.set(2, 3, ST.l);
      turn(t, 3, [[5, 1.5], [13, 1.5]], ST);
      t.row(2, 5, 13, ST.hi);
      dots(t, '7,3 9,3 11,3', ST.dd);
      t.col(14, 1, 5, IR.m);
      t.set(14, 1, IR.l);
      rrect(t, 15, 1, 24, 5, CORK.m);
      t.row(1, 16, 23, CORK.l);
      t.row(2, 16, 22, CORK.hi);
      t.row(5, 16, 23, CORK.dd);
      t.row(4, 15, 24, CORK.d);
      dots(t, '17,3 20,4 22,3 19,2 23,4', CORK.dd);
      t.rect(25, 2, 26, 4, RUBBER.m);
      t.row(2, 25, 26, RUBBER.hi);
    };
    thing('soldering-iron-stand', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      u: [33, 30],
      su: [21, 30],
      f(c, used) {
        if (!used) {
          c.rect(2, 16, 30, 18, IR.m); // the base
          c.row(16, 2, 30, IR.l);
          c.row(18, 2, 30, IR.dd);
          c.rect(3, 14, 8, 15, SPONGE.m); // the damp sponge
          c.row(14, 3, 8, SPONGE.l);
          dots(c, '4,15 6,14 7,15', SPONGE.dd);
          c.rect(22, 11, 28, 15, ST.m); // the reel of solder
          c.row(11, 22, 28, IR.l);
          c.row(15, 22, 28, IR.d);
          c.col(23, 12, 14, ST.hi);
          dots(c, '25,12 27,12 26,13 24,14 27,14', ST.d);
          c.col(9, 13, 15, ST.d); // the legs of the stand
          c.col(17, 12, 15, ST.d);
          c.col(30, 6, 15, RUBBER.l); // the flex
          tilted(c, 27, 7, iron, -12, 17, 8);
          for (let x = 9; x <= 17; x += 2) {
            const y = Math.round(8 - (x - 17) * 0.21); // the coil it lies in
            c.col(x, y - 3, y - 2, ST.l);
            c.set(x, y - 3, ST.hi);
            c.col(x, y + 2, y + 3, ST.d);
            c.set(x, y, ST.l);
          }
          return;
        }
        c.rect(4, 25, 28, 27, PCB.m); // the board
        c.row(25, 4, 28, PCB.l);
        c.row(27, 4, 28, PCB.dd);
        dots(c, '6,25 7,25 15,25 16,25 17,25 22,25 23,25 26,26 8,26', COPPER.l);
        c.col(14, 22, 24, ST.d); // the leg of some part
        tilted(c, 27, 7, iron, -50, 20, 13);
        c.rect(11, 23, 12, 24, ST.hi); // the bead
        c.set(12, 24, ST.l);
        c.set(13, 24, ST.m);
        late(c, () => {
          wisp(c, 9, 12, 21, SMOKE);
          wisp(c, 8, 4, 11, SMOKE, 3);
        });
      },
      s(c, used) {
        if (!used) {
          c.rect(2, 16, 15, 18, IR.m);
          c.row(16, 2, 15, IR.l);
          c.row(18, 2, 15, IR.dd);
          c.rect(8, 13, 9, 15, ST.d);
          ball(c, 8.5, 8, 3.5, CORK); // the grip behind
          ball(c, 8.5, 8, 2, ST);
          c.rect(8, 8, 9, 8, COPPER.d);
          c.set(8, 8, ST.hi);
          ringOn(c, 8.5, 8, 5, 5, ST.l);
          ringOn(c, 8.5, 8, 5, 5, ST.d, 0.02, 0.4);
          c.rect(3, 14, 6, 15, SPONGE.m);
          c.row(14, 3, 6, SPONGE.l);
          c.set(5, 15, SPONGE.dd);
          c.rect(11, 14, 14, 15, ST.m);
          c.row(14, 11, 14, IR.l);
          return;
        }
        c.rect(3, 25, 17, 27, PCB.m);
        c.row(25, 3, 17, PCB.l);
        c.row(27, 3, 17, PCB.dd);
        dots(c, '5,25 6,25 13,25 14,25', COPPER.l);
        bar(c, 10, 10, 8, 20, 3, ST); // the barrel, coming toward us
        c.rect(8, 21, 9, 23, COPPER.m);
        c.set(8, 23, ST.hi);
        ball(c, 11.5, 7, 3.5, CORK);
        dots(c, '10,5 11,5', CORK.hi);
        dots(c, '12,8 13,7 11,9', CORK.dd);
        c.line(14, 4, 17, 2, RUBBER.l);
        c.rect(7, 24, 8, 24, ST.hi);
        late(c, () => {
          wisp(c, 5, 12, 22, SMOKE);
          wisp(c, 4, 3, 11, SMOKE, 3);
        });
      },
    });

    const GLUE = T('#d8a050', '#a87030', '#7a4a22', '#5a3418', '#3e2410');
    const gluePot = (c, oy) => {
      late(c, () => {
        for (let x = 2; x <= 18; x++) c.set(x, oy + 11 - Math.round(8 * Math.sqrt(Math.max(0, 1 - ((x - 10) / 8) ** 2))), x < 9 ? ST.m : ST.d); // the wire handle
      });
      lathe(c, 10, [[oy + 11, 7.5], [oy + 12, 7], [oy + 19, 6.5], [oy + 21, 6]], IR);
      c.row(oy + 10, 3, 17, IR.l);
      c.row(oy + 8, 5, 15, IR.l); // the inner pot
      c.row(oy + 9, 5, 15, IR.d);
      c.row(oy + 9, 6, 14, GLUE.m);
      dots(c, `7,${oy + 9} 8,${oy + 9} 12,${oy + 9}`, GLUE.l);
      c.row(oy + 12, 4, 16, IR.dd);
      c.col(5, oy + 13, oy + 18, IR.hi);
      dots(c, `2,${oy + 12} 18,${oy + 12}`, IR.l);
      dots(c, `8,${oy + 15} 11,${oy + 17} 14,${oy + 14} 9,${oy + 19} 13,${oy + 19} 15,${oy + 17}`, IR.dd); // the rough casting
      c.col(7, oy + 10, oy + 15, GLUE.m); // drips down the side
      c.set(7, oy + 10, GLUE.hi);
      c.set(7, oy + 16, GLUE.l);
      c.col(13, oy + 10, oy + 13, GLUE.d);
      c.set(13, oy + 14, GLUE.m);
      dots(c, `6,${oy + 10} 12,${oy + 10} 14,${oy + 10}`, GLUE.m);
    };
    thing('glue-pot-cast-iron', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      u: [21, 36],
      f(c, used) {
        if (!used) {
          gluePot(c, 0);
          bar(c, 12, 8, 15, 2, 2, BEECH); // the brush left standing in it
          dots(c, '12,8 13,7 12,7', GLUE.d);
          return;
        }
        gluePot(c, 12);
        bar(c, 10, 11, 14, 3, 2, BEECH); // the brush lifted
        c.rect(8, 12, 11, 13, TINC.m);
        c.row(12, 8, 11, TINC.l);
        c.rect(8, 14, 11, 17, GLUE.m);
        c.col(8, 14, 17, GLUE.l);
        c.col(11, 14, 17, GLUE.d);
        dots(c, '9,15 9,16', GLUE.hi);
        c.col(9, 18, 20, GLUE.l); // the drip it lifts
        c.set(10, 18, GLUE.m);
        late(c, () => {
          wisp(c, 5, 8, 18, hex('#c8c4bc'));
          wisp(c, 15, 5, 17, hex('#c8c4bc'), 2);
          wisp(c, 12, 2, 6, hex('#c8c4bc'), 4);
        });
      },
    });

    const OIL = hex('#2e2416'),
      OILHI = hex('#6a5430');
    const oilCan = (c) => {
      lathe(c, 17, [[8, 1.5], [9, 3.5], [10, 5], [11, 6], [20, 6], [21, 5.5]], TINC);
      c.row(12, 11, 23, TINC.d);
      c.row(20, 11, 23, TINC.d);
      c.col(13, 13, 18, TINC.hi);
      c.col(19, 12, 16, TINC.dd); // grease
      c.col(15, 12, 14, OIL);
      c.set(15, 15, OILHI);
      dots(c, '21,15 20,18 16,17', TINC.dd);
      dots(c, '16,16 20,17', TINC.l); // a dent
      bar(c, 3, 3, 15, 8, 2, TINC); // the long spout
      c.rect(14, 8, 16, 9, BR.m);
      c.row(8, 14, 16, BR.hi);
      dots(c, '2,2 3,2', BR.l);
      c.col(20, 6, 8, ST.l); // the thumb pump
      c.rect(19, 4, 21, 5, TINC.m);
      c.row(4, 19, 21, TINC.hi);
      c.col(24, 9, 17, TINC.d); // the handle
      dots(c, '23,9 24,9', TINC.l);
      c.set(23, 17, TINC.dd);
    };
    const oilSide = (c, oy) => {
      lathe(c, 9, [[oy + 8, 1.5], [oy + 9, 3.5], [oy + 10, 5], [oy + 11, 6], [oy + 20, 6], [oy + 21, 5.5]], TINC);
      c.row(oy + 12, 3, 15, TINC.d);
      c.row(oy + 20, 3, 15, TINC.d);
      c.col(5, oy + 13, oy + 18, TINC.hi);
      c.col(12, oy + 12, oy + 16, TINC.dd);
      dots(c, `13,${oy + 17} 7,${oy + 18}`, TINC.dd);
      c.rect(11, oy + 5, 13, oy + 6, TINC.m); // the pump, behind
      c.row(oy + 5, 11, 13, TINC.hi);
      c.col(12, oy + 7, oy + 8, ST.l);
      c.rect(8, oy + 5, 9, oy + 8, TINC.m); // the spout, toward us
      c.col(8, oy + 5, oy + 8, TINC.l);
      c.rect(7, oy + 3, 10, oy + 5, BR.m);
      c.row(oy + 3, 7, 10, BR.hi);
      c.rect(8, oy + 4, 9, oy + 4, OIL);
    };
    thing('pump-oil-can', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [30, 30],
      su: [18, 27],
      f(c, used) {
        if (!used) return oilCan(c);
        tilted(c, 27, 24, oilCan, -18, 14.5, 17);
        c.set(2, 15, OIL); // the drop
        c.rect(2, 16, 3, 18, OIL);
        c.set(2, 17, OILHI);
        c.row(27, 2, 5, OIL);
      },
      s(c, used) {
        oilSide(c, used ? 3 : 0);
        if (!used) return;
        c.col(8, 8, 10, OIL);
        c.rect(8, 14, 9, 16, OIL);
        c.set(8, 13, OIL);
        c.set(8, 15, OILHI);
      },
    });

    const SAGE = T('#c4d0b0', '#a9b898', '#8fa080', '#70805e', '#525e44'),
      TRAY = T('#9a9ea2', '#7c8086', '#62666c', '#484c52', '#303238'),
      GRIP = T('#b86a58', '#94483c', '#763430', '#582424', '#3c181a');
    const tray = (c, oy) => {
      c.poly([[2, oy + 11], [22, oy + 11], [22, oy + 12], [10, oy + 15], [2, oy + 15]], TRAY.m);
      c.row(oy + 9, 3, 21, TRAY.l); // the far rim
      c.row(oy + 10, 3, 12, SAGE.m); // the pool
      c.row(oy + 10, 4, 7, SAGE.l);
      for (let x = 13; x <= 21; x++) c.set(x, oy + 10, x % 2 ? TRAY.dd : TRAY.d); // the ribbed slope
      c.row(oy + 11, 2, 22, TRAY.hi);
      c.row(oy + 15, 2, 10, TRAY.dd);
      c.col(2, oy + 12, oy + 15, TRAY.l);
      c.rect(19, oy + 13, 20, oy + 15, TRAY.d); // a foot
      dots(c, `5,${oy + 13} 8,${oy + 14} 12,${oy + 13}`, TRAY.d);
      dots(c, `6,${oy + 11} 6,${oy + 12} 11,${oy + 11} 15,${oy + 11} 15,${oy + 12} 16,${oy + 11}`, SAGE.m); // drips on the rim
      c.set(6, oy + 13, SAGE.d);
    };
    const roller = (c, y, wet) => {
      turn(c, y + 2, [[4, 2.5], [16, 2.5]], SAGE);
      dots(c, `6,${y + 1} 9,${y} 12,${y + 1} 14,${y} 7,${y + 2} 11,${y + 2}`, SAGE.hi);
      dots(c, `5,${y + 3} 8,${y + 4} 10,${y + 3} 13,${y + 4} 15,${y + 3}`, SAGE.dd);
      c.col(16, y, y + 4, SAGE.dd);
      c.row(y + 2, 17, 20, ST.l); // the wire frame and the grip
      c.col(20, y + 2, y + 5, ST.d);
      bar(c, 20, y + 5, 26, y + 8, 3, GRIP);
      c.set(26, y + 9, GRIP.hi);
      if (!wet) return;
      c.col(6, y + 5, y + 6, SAGE.m);
      c.col(12, y + 5, y + 8, SAGE.m);
      c.set(12, y + 9, SAGE.l);
      late(c, () => {
        dots(c, `6,${y + 10} 6,${y + 11} 12,${y + 13} 12,${y + 14} 9,${y + 12}`, SAGE.m);
        dots(c, `6,${y + 9} 12,${y + 12}`, SAGE.l);
      });
    };
    thing('paint-roller-and-tray', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 30],
      su: [21, 30],
      f(c, used) {
        tray(c, used ? 12 : 0);
        roller(c, used ? 4 : 4, used);
      },
      s(c, used) {
        const oy = used ? 12 : 0;
        c.rect(2, oy + 10, 18, oy + 15, TRAY.m); // the deep end of the tray
        c.row(oy + 9, 2, 18, TRAY.hi);
        c.row(oy + 10, 2, 18, TRAY.l);
        c.row(oy + 15, 2, 18, TRAY.dd);
        c.col(2, oy + 10, oy + 15, TRAY.l);
        for (let x = 5; x <= 15; x += 3) c.col(x, oy + 11, oy + 14, TRAY.d);
        dots(c, `7,${oy + 10} 7,${oy + 11} 12,${oy + 10} 12,${oy + 11} 12,${oy + 12} 16,${oy + 10}`, SAGE.m);
        c.row(5, 13, 17, ST.l); // the frame
        c.col(17, 5, 9, ST.d);
        ball(c, 10, 5.5, 3.6, SAGE); // the roller, end-on
        dots(c, '8,3 9,4 11,3', SAGE.hi);
        ball(c, 10, 5.5, 1.5, TRAY);
        c.set(10, 5, ST.hi);
        c.rect(16, 10, 18, 12, GRIP.m); // the grip, end-on
        c.row(10, 16, 18, GRIP.l);
        c.row(12, 16, 18, GRIP.dd);
        if (!used) return;
        c.col(8, 9, 10, SAGE.m);
        c.col(11, 9, 12, SAGE.m);
        c.set(11, 13, SAGE.l);
        late(c, () => {
          dots(c, '8,14 8,15 11,17 11,18 9,19', SAGE.m);
          dots(c, '8,13 11,16', SAGE.l);
        });
      },
    });

    const PLA = T('#d6d2ca', '#bab6ae', '#9c9890', '#7c7874', '#5c5a58');
    /** A heap of plaster on the row y1, between x0 and x1. */
    const mound = (c, x0, x1, y1, h, seed = 3) => {
      const r = rnd(seed),
        mid = (x0 + x1) / 2,
        half = (x1 - x0) / 2 + 0.5;
      for (let x = x0; x <= x1; x++) {
        const top = y1 - Math.max(0, Math.round(h * Math.sqrt(1 - ((x - mid) / half) ** 2) - r() * 1.2));
        for (let y = top; y <= y1; y++) c.set(x, y, y === top ? PLA.l : x > mid + half * 0.4 ? PLA.d : PLA.m);
        if (r() < 0.4) c.set(x, top, PLA.hi);
        if (r() < 0.3) c.set(x, Math.min(y1, top + 2), PLA.d);
      }
    };
    const hawk = (c, cx, py, half) => {
      c.row(py - 1, cx - half, cx + half, ST.hi); // the square plate, edge-on
      c.row(py, cx - half, cx + half, ST.l);
      c.row(py + 1, cx - half, cx + half, ST.d);
      dots(c, `${cx - half + 2},${py} ${cx + half - 3},${py - 1} ${cx + 4},${py}`, ST.m);
      dots(c, `${cx + half - 1},${py - 1} ${cx + half - 4},${py - 1} ${cx + 3},${py - 1}`, PLA.l); // smears
      lathe(c, cx, [[py + 3, 1.5], [py + 4, 2], [py + 8, 2], [py + 9, 1.5], [py + 10, 2]], BEECH);
      c.rect(cx - 2, py + 2, cx + 2, py + 2, RUBBER.l);
      c.set(cx + 2, py + 2, RUBBER.dd);
      dots(c, `${cx + 1},${py + 6} ${cx},${py + 8}`, PLA.l); // crusted
    };
    /** The wooden float, its sole on the row y1. */
    const float = (c, x0, y1) => {
      c.rect(x0, y1 - 2, x0 + 9, y1, PINE.m);
      c.row(y1 - 2, x0, x0 + 9, PINE.l);
      c.row(y1, x0, x0 + 9, PINE.dd);
      dots(c, `${x0 + 1},${y1} ${x0 + 4},${y1} ${x0 + 5},${y1 - 1} ${x0 + 8},${y1}`, PLA.l);
      c.rect(x0 + 2, y1 - 6, x0 + 7, y1 - 5, PINE.m);
      c.row(y1 - 6, x0 + 2, x0 + 7, PINE.hi);
      c.row(y1 - 5, x0 + 3, x0 + 6, PINE.d);
      c.rect(x0 + 2, y1 - 4, x0 + 2, y1 - 3, PINE.l);
      c.rect(x0 + 7, y1 - 4, x0 + 7, y1 - 3, PINE.d);
    };
    thing('plasterers-hawk-and-float', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      u: [33, 30],
      su: [24, 27],
      f(c, used) {
        if (!used) {
          hawk(c, 11, 8, 9);
          mound(c, 5, 12, 7, 3);
          return float(c, 21, 18);
        }
        hawk(c, 12, 17, 10);
        mound(c, 4, 12, 16, 4, 5);
        dots(c, '17,17 19,17 20,17 22,17', PLA.m);
        tilted(c, 12, 9, (t) => float(t, 1, 7), 35, 20, 10);
      },
      s(c, used) {
        if (!used) {
          hawk(c, 10, 8, 8);
          mound(c, 6, 13, 7, 3, 4);
          c.rect(14, 16, 18, 18, PINE.m); // the float, end-on
          c.row(16, 14, 18, PINE.l);
          c.row(18, 14, 18, PLA.l);
          c.rect(15, 13, 17, 15, PINE.m);
          c.row(13, 15, 17, PINE.hi);
          c.col(17, 14, 15, PINE.d);
          return;
        }
        tilted(
          c,
          21,
          21,
          (t) => {
            hawk(t, 10, 8, 8);
            mound(t, 10, 17, 7, 3, 6);
          },
          14,
          10,
          15,
        );
        dots(c, '19,15 20,15 20,16 20,17 21,18 21,19', PLA.m); // sliding off
        dots(c, '19,14 20,14', PLA.l);
        c.rect(20, 22, 21, 23, PLA.m);
      },
    });
  }

  /* ---------- power tools ---------- */
  {
    const GREY = T('#c0c4c8', '#9a9ea6', '#7c8088', '#5a5e66', '#3e4048'),
      DISC = T('#9a9086', '#7c7268', '#625a52', '#4a443e', '#34302c'),
      ORG = T('#f0a868', '#d8823e', '#b8642c', '#8c4a22', '#60341a'),
      DUST = [PINE.hi, PINE.l, PINE.m];
    /** The upper half of a disc. */
    const dome = (c, cx, cy, r, p) => {
      for (let y = Math.ceil(cy - r); y <= cy; y++)
        for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
          if ((x - cx) ** 2 + (y - cy) ** 2 > r * r * 1.02) continue;
          const t = ((x - cx) * 0.6 + (y - cy) * 0.8) / r;
          c.set(x, y, t < -0.62 ? p.l : t < -0.05 ? p.m : p.d);
        }
    };
    const grinder = (c, ox, oy) => {
      const cx = ox + 8,
        cy = oy + 11;
      ball(c, cx, cy, 6.6, DISC, true); // the cutting disc
      ringOn(c, cx, cy, 4, 4, DISC.d, 0.3, 0.8);
      for (let y = oy + 4; y <= oy + 18; y++)
        for (let x = cx + 1; x <= cx + 8; x++) {
          const d = (x - cx) ** 2 + (y - cy) ** 2;
          if (d <= 53) c.set(x, y, d > 38 ? (y < cy ? RUBBER.hi : RUBBER.d) : RUBBER.m); // the guard
        }
      turn(c, cy, [[ox + 12, 3], [ox + 13, 3.5], [ox + 26, 3.5], [ox + 27, 3]], GREY); // the motor
      c.row(oy + 9, ox + 14, ox + 25, GREY.hi);
      for (let x = ox + 20; x <= ox + 24; x += 2) c.col(x, oy + 10, oy + 12, GREY.dd);
      c.rect(ox + 15, oy + 8, ox + 17, oy + 8, RUBBER.m); // the switch
      c.rect(ox + 15, oy + 12, ox + 18, oy + 13, GREY.d);
      dots(c, `${ox + 14},${oy + 14} ${ox + 22},${oy + 14} ${ox + 18},${oy + 10}`, GREY.dd); // scuffs
      ball(c, cx + 1, cy, 3.6, GREY); // the gear head
      c.set(cx, cy, ST.hi);
      c.set(cx + 1, cy + 1, IR.dd);
      c.set(cx + 1, cy, IR.d);
      turn(c, cy, [[ox + 28, 2.5], [ox + 31, 2]], RUBBER); // the tail and the cable
      c.row(oy + 9, ox + 28, ox + 30, RUBBER.hi);
      dots(c, `${ox + 32},${oy + 11} ${ox + 33},${oy + 12} ${ox + 33},${oy + 13} ${ox + 33},${oy + 14} ${ox + 33},${oy + 15} ${ox + 33},${oy + 16}`, RUBBER.l);
      c.rect(ox + 8, oy + 2, ox + 10, oy + 6, RUBBER.m); // the side handle
      c.col(ox + 8, oy + 2, oy + 6, RUBBER.hi);
      c.col(ox + 10, oy + 2, oy + 6, RUBBER.dd);
      dots(c, `${ox + 9},${oy + 3} ${ox + 9},${oy + 5}`, RUBBER.d);
    };
    const grinderEnd = (c, ox, oy) => {
      c.row(oy + 17, ox + 2, ox + 15, DISC.l); // the disc, edge-on
      c.row(oy + 18, ox + 2, ox + 15, DISC.d);
      rrect(c, ox + 3, oy + 13, ox + 14, oy + 16, RUBBER.m, 1); // the guard
      c.row(oy + 13, ox + 4, ox + 13, RUBBER.hi);
      c.row(oy + 16, ox + 3, ox + 14, RUBBER.dd);
      rrect(c, ox + 5, oy + 6, ox + 11, oy + 12, GREY.m, 1); // the gear head
      c.row(oy + 6, ox + 6, ox + 10, GREY.l);
      c.col(ox + 5, oy + 7, oy + 11, GREY.l);
      c.col(ox + 6, oy + 7, oy + 9, GREY.hi);
      c.col(ox + 11, oy + 7, oy + 11, GREY.dd);
      c.row(oy + 12, ox + 5, ox + 11, GREY.dd);
      ball(c, ox + 8, oy + 9, 1.5, GREY);
      c.set(ox + 8, oy + 9, IR.d);
      turn(c, oy + 9, [[ox + 12, 1.5], [ox + 15, 1.5]], RUBBER); // the side handle
      c.row(oy + 8, ox + 12, ox + 15, RUBBER.hi);
      c.rect(ox + 7, oy + 2, ox + 9, oy + 5, RUBBER.m); // the tail, behind
      c.col(ox + 7, oy + 2, oy + 5, RUBBER.l);
    };
    thing('angle-grinder', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      u: [54, 27],
      su: [24, 30],
      f(c, used) {
        if (!used) return grinder(c, 0, 0);
        c.rect(12, 22, 30, 24, ST.m); // the steel it cuts
        c.row(22, 12, 30, ST.hi);
        c.row(24, 12, 30, ST.dd);
        grinder(c, 18, 6);
        dots(c, '19,21 20,22 20,21', HOT[0]);
        late(c, () => {
          spray(c, 20, 21, -1, -0.3, 17, 46, 7, HOT, 0.45);
          spray(c, 20, 22, -1, 0.05, 12, 16, 9, HOT, 0.2);
        });
      },
      s(c, used) {
        if (!used) return grinderEnd(c, 0, 0);
        grinderEnd(c, 3, 9);
        dots(c, '11,26 12,26 13,26', HOT[0]);
        late(c, () => {
          spray(c, 9, 25, -0.6, -0.8, 13, 22, 3, HOT, 0.5);
          spray(c, 15, 25, 0.5, -0.85, 14, 22, 5, HOT, 0.5);
        });
      },
    });

    const saw = (c, ox, oy, run) => {
      rrect(c, ox + 15, oy + 8, ox + 24, oy + 15, RUBBER.m, 1); // the motor
      c.row(oy + 8, ox + 16, ox + 23, RUBBER.hi);
      c.row(oy + 10, ox + 20, ox + 23, RUBBER.dd);
      c.row(oy + 12, ox + 20, ox + 23, RUBBER.dd);
      dots(c, `${ox + 21},${oy + 10} ${ox + 23},${oy + 12} ${ox + 20},${oy + 12}`, PINE.m); // sawdust in the vents
      c.rect(ox + 15, oy + 2, ox + 26, oy + 4, RUBBER.m); // the handle
      c.row(oy + 2, ox + 16, ox + 25, RUBBER.hi);
      c.row(oy + 4, ox + 15, ox + 26, RUBBER.dd);
      c.rect(ox + 24, oy + 5, ox + 26, oy + 9, RUBBER.m);
      c.col(ox + 24, oy + 5, oy + 8, RUBBER.l);
      c.set(ox + 19, oy + 5, ORG.d); // the trigger
      c.col(ox + 27, oy + 5, oy + 10, RUBBER.l);
      dome(c, ox + 11, oy + 14, 9.5, ORG); // the guard
      ringOn(c, ox + 11, oy + 14, 6, 6, ORG.d, 0.5, 1);
      ringOn(c, ox + 11, oy + 14, 8.6, 8.6, ORG.hi, 0.56, 0.72);
      dots(c, `${ox + 6},${oy + 9} ${ox + 15},${oy + 11} ${ox + 9},${oy + 7}`, ORG.dd); // chips in the paint
      ball(c, ox + 11, oy + 13, 1.8, ST);
      c.set(ox + 11, oy + 13, IR.dd);
      c.rect(ox + 4, oy + 15, ox + 18, oy + 16, TINC.m); // the lower guard
      c.row(oy + 15, ox + 4, ox + 18, TINC.l);
      for (let x = ox + 3; x <= ox + 7; x++) {
        c.set(x, oy + 15, x % 2 ? ST.hi : ST.dd); // the teeth
        c.set(x, oy + 16, x % 2 ? ST.dd : ST.hi);
      }
      if (run) dots(c, `${ox + 3},${oy + 15} ${ox + 5},${oy + 16} ${ox + 7},${oy + 15} ${ox + 4},${oy + 14}`, C.ghost);
      c.set(ox + 21, oy + 16, BR.l);
      c.row(oy + 17, ox + 2, ox + 27, ST.l); // the base plate
      c.row(oy + 17, ox + 4, ox + 14, ST.hi);
      c.row(oy + 18, ox + 2, ox + 27, ST.d);
      c.set(ox + 2, oy + 16, ST.l);
    };
    const sawEnd = (c, ox, oy) => {
      c.row(oy + 17, ox + 2, ox + 18, ST.l);
      c.row(oy + 17, ox + 3, ox + 8, ST.hi);
      c.row(oy + 18, ox + 2, ox + 18, ST.d);
      turn(c, oy + 11, [[ox + 10, 4], [ox + 16, 4], [ox + 17, 3]], RUBBER); // the motor, sticking out
      c.row(oy + 8, ox + 10, ox + 16, RUBBER.hi);
      for (let x = ox + 12; x <= ox + 16; x += 2) c.col(x, oy + 10, oy + 12, RUBBER.dd);
      dots(c, `${ox + 13},${oy + 11} ${ox + 15},${oy + 12}`, PINE.m);
      c.rect(ox + 8, oy + 2, ox + 11, oy + 7, RUBBER.m); // the handle
      c.col(ox + 8, oy + 2, oy + 7, RUBBER.hi);
      c.col(ox + 11, oy + 2, oy + 7, RUBBER.dd);
      rrect(c, ox + 4, oy + 5, ox + 9, oy + 16, ORG.m, 2); // the guard, a curve
      c.col(ox + 4, oy + 7, oy + 16, ORG.l);
      c.col(ox + 5, oy + 6, oy + 12, ORG.hi);
      c.col(ox + 9, oy + 7, oy + 16, ORG.dd);
      c.col(ox + 8, oy + 6, oy + 16, ORG.d);
      c.rect(ox + 6, oy + 13, ox + 7, oy + 16, IR.dd); // the slot, and the blade in it
      c.col(ox + 6, oy + 12, oy + 16, ST.hi);
      dots(c, `${ox + 7},${oy + 8} ${ox + 6},${oy + 10}`, ORG.dd);
    };
    thing('circular-saw-handheld', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      u: [48, 33],
      su: [27, 30],
      f(c, used) {
        if (!used) return saw(c, 0, 0, false);
        plank(c, 2, 28, 45, 30, PINE, 3);
        c.row(28, 22, 45, PINE.dd); // the cut behind it
        saw(c, 6, 9, true);
        late(c, () => {
          spray(c, 31, 22, 1, -0.55, 15, 40, 4, DUST, 0.5);
          spray(c, 9, 26, -1, -0.4, 6, 8, 6, DUST, 0.5);
        });
      },
      s(c, used) {
        if (!used) return sawEnd(c, 0, 0);
        c.rect(2, 25, 24, 27, PINE.m);
        c.row(25, 2, 24, PINE.l);
        c.row(27, 2, 24, PINE.dd);
        dots(c, '5,26 12,26 13,26 18,26 21,26', PINE.d);
        c.col(9, 25, 27, IR.dd); // the kerf
        sawEnd(c, 3, 6);
        late(c, () => {
          spray(c, 9, 24, -0.75, -0.65, 12, 20, 3, DUST, 0.6);
          spray(c, 10, 24, 0.4, -0.9, 9, 12, 8, DUST, 0.7);
        });
      },
    });

    const SAND = T('#c89868', '#a67850', '#885c3c', '#66422c', '#483020'),
      BLU = T('#9ab0c0', '#7a92a4', '#5f788a', '#465c6c', '#30404c'),
      BAG = T('#cec6ae', '#b0a890', '#928a74', '#706a5a', '#504c40');
    const sander = (c, ox, oy, run) => {
      rrect(c, ox + 3, oy + 9, ox + 19, oy + 15, SAND.m, 2); // the belt round its rollers
      c.row(oy + 15, ox + 5, ox + 17, SAND.dd);
      c.row(oy + 14, ox + 4, ox + 18, SAND.d);
      c.col(ox + 3, oy + 11, oy + 13, SAND.l);
      for (let x = ox + 5; x <= ox + 17; x += run ? 2 : 3) c.set(x, oy + 14, run ? SAND.hi : SAND.l);
      c.rect(ox + 6, oy + 11, ox + 16, oy + 13, BLU.dd);
      ball(c, ox + 6, oy + 12, 1.5, IR);
      ball(c, ox + 16, oy + 12, 1.5, IR);
      c.rect(ox + 5, oy + 5, ox + 18, oy + 9, BLU.m); // the body
      c.rect(ox + 4, oy + 7, ox + 4, oy + 9, BLU.l);
      c.row(oy + 5, ox + 5, ox + 18, BLU.l);
      c.row(oy + 6, ox + 6, ox + 10, BLU.hi);
      c.row(oy + 9, ox + 4, ox + 18, BLU.dd);
      c.col(ox + 18, oy + 6, oy + 9, BLU.d);
      for (let x = ox + 12; x <= ox + 16; x += 2) c.col(x, oy + 7, oy + 8, BLU.dd);
      dots(c, `${ox + 7},${oy + 8} ${ox + 8},${oy + 8} ${ox + 13},${oy + 6} ${ox + 15},${oy + 6}`, PINE.l); // dust on it
      c.rect(ox + 5, oy + 2, ox + 7, oy + 4, RUBBER.m); // the front knob
      c.row(oy + 2, ox + 5, ox + 7, RUBBER.hi);
      c.rect(ox + 10, oy + 2, ox + 18, oy + 3, RUBBER.m); // the handle
      c.row(oy + 2, ox + 11, ox + 17, RUBBER.hi);
      c.rect(ox + 10, oy + 4, ox + 11, oy + 4, RUBBER.m);
      c.rect(ox + 17, oy + 4, ox + 18, oy + 4, RUBBER.d);
      c.rect(ox + 19, oy + 7, ox + 20, oy + 10, RUBBER.m); // the spout, and the dust bag on it
      c.oval(ox + 20, oy + 4, ox + 27, oy + 13, BAG.m);
      c.line(ox + 22, oy + 5, ox + 25, oy + 5, BAG.hi);
      c.line(ox + 21, oy + 7, ox + 21, oy + 10, BAG.l);
      c.line(ox + 22, oy + 12, ox + 26, oy + 11, BAG.dd);
      dots(c, `${ox + 23},${oy + 8} ${ox + 24},${oy + 9} ${ox + 25},${oy + 7} ${ox + 26},${oy + 9} ${ox + 23},${oy + 11}`, BAG.d); // creases
      dots(c, `${ox + 24},${oy + 6} ${ox + 22},${oy + 9}`, BAG.l);
    };
    const sanderEnd = (c, ox, oy) => {
      c.rect(ox + 3, oy + 9, ox + 12, oy + 15, SAND.m); // the belt, coming round the front roller
      c.row(oy + 9, ox + 3, ox + 12, SAND.d);
      c.row(oy + 10, ox + 3, ox + 12, SAND.l);
      c.row(oy + 11, ox + 3, ox + 12, SAND.hi);
      c.row(oy + 14, ox + 3, ox + 12, SAND.d);
      c.row(oy + 15, ox + 3, ox + 12, SAND.dd);
      dots(c, `${ox + 4},${oy + 12} ${ox + 7},${oy + 13} ${ox + 10},${oy + 12} ${ox + 6},${oy + 10} ${ox + 11},${oy + 14} ${ox + 8},${oy + 11}`, SAND.d); // the grit
      c.rect(ox + 3, oy + 5, ox + 13, oy + 8, BLU.m);
      c.row(oy + 5, ox + 3, ox + 13, BLU.l);
      c.col(ox + 3, oy + 5, oy + 8, BLU.l);
      c.row(oy + 8, ox + 3, ox + 13, BLU.dd);
      c.rect(ox + 13, oy + 6, ox + 15, oy + 12, BLU.d); // the motor at the side
      c.col(ox + 15, oy + 7, oy + 11, BLU.dd);
      c.row(oy + 6, ox + 13, ox + 15, BLU.m);
      c.rect(ox + 6, oy + 2, ox + 9, oy + 4, RUBBER.m);
      c.row(oy + 2, ox + 6, ox + 9, RUBBER.hi);
      c.col(ox + 9, oy + 3, oy + 4, RUBBER.dd);
    };
    const dustCloud = (c, x0, x1, y, seed) => {
      const r = rnd(seed);
      for (let i = 0; i < (x1 - x0) * 1.3; i++) {
        const x = x0 + r() * (x1 - x0),
          h = r() * r() * 7;
        c.set(x, y - h, h > 4 ? PINE.m : h > 1.5 ? PINE.l : PINE.hi);
      }
    };
    thing('belt-sander', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [42, 27],
      su: [24, 27],
      f(c, used) {
        if (!used) return sander(c, 0, 0, false);
        plank(c, 2, 22, 39, 24, PINE, 5);
        sander(c, 6, 6, true);
        late(c, () => {
          dustCloud(c, 2, 10, 21, 3);
          dustCloud(c, 24, 39, 21, 5);
          dustCloud(c, 3, 8, 14, 7);
        });
      },
      s(c, used) {
        if (!used) return sanderEnd(c, 0, 0);
        c.rect(2, 22, 21, 24, PINE.m);
        c.row(22, 2, 21, PINE.l);
        c.row(24, 2, 21, PINE.dd);
        dots(c, '5,23 9,23 10,23 15,23 18,23', PINE.d);
        sanderEnd(c, 3, 6);
        late(c, () => {
          dustCloud(c, 2, 7, 21, 3);
          dustCloud(c, 15, 21, 21, 5);
          dustCloud(c, 2, 21, 12, 9);
        });
      },
    });

    const NG = T('#e4c668', '#caa646', '#aa8832', '#826626', '#5c481c');
    const nailer = (c, ox, oy) => {
      bar(c, ox + 7, oy + 14, ox + 23, oy + 10, 3, IR); // the magazine and its strip of nails
      for (let x = ox + 9; x <= ox + 21; x += 2) c.set(x, oy + 15 - Math.round((x - ox - 7) / 4), ST.hi);
      c.rect(ox + 10, oy + 5, ox + 24, oy + 9, RUBBER.m); // the grip
      c.row(oy + 5, ox + 11, ox + 23, RUBBER.hi);
      c.row(oy + 9, ox + 10, ox + 24, RUBBER.dd);
      for (let x = ox + 14; x <= ox + 22; x += 2) c.col(x, oy + 6, oy + 8, RUBBER.d);
      c.rect(ox + 22, oy + 9, ox + 24, oy + 10, NG.d);
      c.rect(ox + 25, oy + 6, ox + 26, oy + 8, BR.m); // the air fitting and the hose
      c.row(oy + 6, ox + 25, ox + 26, BR.hi);
      c.col(ox + 27, oy + 7, oy + 16, RUBBER.l);
      lathe(c, ox + 7, [[oy + 2, 2.5], [oy + 3, 3.5], [oy + 11, 3.5], [oy + 12, 3]], NG); // the head
      c.rect(ox + 5, oy + 2, ox + 9, oy + 2, RUBBER.m);
      c.rect(ox + 4, oy + 3, ox + 10, oy + 3, RUBBER.m);
      c.row(oy + 2, ox + 5, ox + 7, RUBBER.hi);
      c.row(oy + 6, ox + 4, ox + 10, NG.dd);
      c.col(ox + 5, oy + 7, oy + 10, NG.hi);
      dots(c, `${ox + 8},${oy + 8} ${ox + 9},${oy + 10} ${ox + 6},${oy + 5}`, NG.dd); // knocks
      c.rect(ox + 11, oy + 10, ox + 12, oy + 11, RUBBER.l); // the trigger
      c.rect(ox + 6, oy + 13, ox + 8, oy + 16, ST.m); // the nose and its safety tip
      c.col(ox + 6, oy + 13, oy + 16, ST.l);
      c.col(ox + 8, oy + 13, oy + 16, ST.d);
      c.rect(ox + 5, oy + 17, ox + 9, oy + 18, ST.l);
      c.row(oy + 18, ox + 5, ox + 9, ST.d);
      dots(c, `${ox + 6},${oy + 17} ${ox + 8},${oy + 18}`, ST.dd);
      c.set(ox + 5, oy + 17, ST.hi);
    };
    const nailerEnd = (c, ox, oy) => {
      c.rect(ox + 10, oy + 12, ox + 11, oy + 16, IR.m); // the magazine, behind
      c.col(ox + 11, oy + 12, oy + 16, IR.dd);
      lathe(c, ox + 8, [[oy + 2, 2.5], [oy + 3, 3.5], [oy + 11, 3.5], [oy + 12, 3]], NG);
      c.rect(ox + 6, oy + 2, ox + 10, oy + 2, RUBBER.m);
      c.rect(ox + 5, oy + 3, ox + 11, oy + 3, RUBBER.m);
      c.row(oy + 2, ox + 6, ox + 8, RUBBER.hi);
      c.row(oy + 6, ox + 5, ox + 11, NG.dd);
      c.col(ox + 6, oy + 7, oy + 10, NG.hi);
      dots(c, `${ox + 9},${oy + 9} ${ox + 8},${oy + 5}`, NG.dd);
      c.rect(ox + 7, oy + 13, ox + 9, oy + 16, ST.m);
      c.col(ox + 7, oy + 13, oy + 16, ST.l);
      c.col(ox + 9, oy + 13, oy + 16, ST.d);
      c.rect(ox + 6, oy + 17, ox + 10, oy + 18, ST.l);
      c.row(oy + 18, ox + 6, ox + 10, ST.d);
      c.set(ox + 8, oy + 17, IR.dd);
      c.set(ox + 6, oy + 17, ST.hi);
      c.col(ox + 13, oy + 8, oy + 16, RUBBER.l); // the hose
      dots(c, `${ox + 12},${oy + 8}`, BR.l);
    };
    thing('nail-gun-framing', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      u: [39, 30],
      su: [24, 30],
      f(c, used) {
        if (!used) return nailer(c, 0, 0);
        plank(c, 2, 24, 36, 27, PINE, 2);
        nailer(c, 5, 5);
        c.rect(11, 24, 13, 24, ST.hi); // the nail, flush
        c.set(13, 24, ST.d);
        late(c, () => {
          dots(c, '5,5 4,4 3,3 14,3 15,2 9,2 9,1', C.ghost); // the jolt
          dots(c, '7,22 6,21 17,22 18,21', PINE.hi);
        });
      },
      s(c, used) {
        if (!used) return nailerEnd(c, 0, 0);
        c.rect(2, 24, 21, 27, PINE.m);
        c.row(24, 2, 21, PINE.l);
        c.row(27, 2, 21, PINE.dd);
        dots(c, '5,26 8,25 14,26 15,26 18,25', PINE.d);
        nailerEnd(c, 3, 5);
        late(c, () => {
          dots(c, '6,5 5,4 4,3 16,5 17,4 18,3 11,3 11,2', C.ghost);
          dots(c, '7,22 6,21 15,22 16,21', PINE.hi);
        });
      },
    });

    const CAST = T('#a8b4b0', '#86928e', '#6a7672', '#4e5a56', '#36403e'),
      STONE = T('#bcb8b0', '#9e9a92', '#827e78', '#62605c', '#464442');
    const wheelEdge = (c, x0, run) => {
      rrect(c, x0, 6, x0 + 3, 17, STONE.m, 1); // the wheel, edge-on
      c.col(x0, 7, 16, STONE.l);
      c.col(x0 + 3, 7, 16, STONE.d);
      dots(c, `${x0 + 1},12 ${x0 + 2},16 ${x0 + 1},15`, run ? STONE.hi : STONE.d);
      c.rect(x0 - 1, 4, x0 + 4, 10, CAST.m); // its hood
      c.row(4, x0 - 1, x0 + 4, CAST.l);
      c.col(x0 - 1, 4, 10, CAST.l);
      c.row(10, x0 - 1, x0 + 4, CAST.dd);
      c.col(x0 + 4, 5, 10, CAST.d);
      c.set(x0 + 1, 7, CAST.dd);
      c.row(13, x0 - 1, x0 + 4, ST.hi); // the rest
      c.row(14, x0 - 1, x0 + 4, ST.d);
      c.rect(x0 - 1, 2, x0 + 3, 3, C.glassLight); // the eye shield
      c.set(x0 - 1, 2, hex('#cfe0e2'));
      c.row(3, x0, x0 + 3, C.glass);
    };
    const benchGrinder = (c, ox, run) => {
      turn(c, 11, [[ox + 10, 4], [ox + 11, 5], [ox + 24, 5], [ox + 25, 4]], CAST); // the motor
      c.row(7, ox + 12, ox + 23, CAST.hi);
      c.row(9, ox + 13, ox + 22, CAST.d);
      c.row(14, ox + 13, ox + 22, CAST.dd);
      c.rect(ox + 16, 11, ox + 19, 12, BR.m); // the maker's plate, worn blank
      c.row(11, ox + 16, ox + 19, BR.l);
      c.rect(ox + 12, 16, ox + 23, 18, CAST.d); // the foot
      c.row(16, ox + 12, ox + 23, CAST.m);
      c.set(ox + 17, 17, RUBBER.m);
      c.set(ox + 18, 17, C.red);
      dots(c, `${ox + 13},18 ${ox + 22},18`, ST.l);
      c.rect(ox + 4, 19, ox + 31, 21, OAK.m); // the block
      c.row(19, ox + 4, ox + 31, OAK.l);
      c.row(21, ox + 4, ox + 31, OAK.dd);
      dots(c, `${ox + 8},20 ${ox + 9},20 ${ox + 15},20 ${ox + 24},20 ${ox + 25},20 ${ox + 28},20`, OAK.d);
      wheelEdge(c, ox + 5, run);
      wheelEdge(c, ox + 27, run);
    };
    const grinderSide = (c, ox, run) => {
      c.rect(ox + 3, 19, ox + 20, 21, OAK.m);
      c.row(19, ox + 3, ox + 20, OAK.l);
      c.row(21, ox + 3, ox + 20, OAK.dd);
      c.rect(ox + 7, 16, ox + 16, 18, CAST.d);
      c.row(16, ox + 7, ox + 16, CAST.m);
      ball(c, ox + 11.5, 10, 8, CAST); // the hood, open at the front
      c.clearRect(ox + 2, 12, ox + 7, 15);
      ball(c, ox + 11.5, 10.5, 6, STONE, true);
      ringOn(c, ox + 11.5, 10.5, 4, 4, run ? STONE.hi : STONE.d, 0.3, run ? 1.2 : 0.7);
      ball(c, ox + 11.5, 10.5, 2.2, CAST);
      c.set(ox + 11, 10, ST.hi);
      c.set(ox + 12, 11, IR.dd);
      c.rect(ox + 2, 13, ox + 5, 13, ST.hi); // the rest
      c.rect(ox + 2, 14, ox + 5, 14, ST.d);
      c.col(ox + 5, 15, 16, CAST.d);
      c.line(ox + 2, 5, ox + 5, 2, C.glassLight); // the eye shield
      c.line(ox + 3, 5, ox + 6, 2, C.glass);
    };
    const chisel = (c, x, y) => {
      c.rect(x, y, x + 5, y + 1, BEECH.m);
      c.row(y, x, x + 5, BEECH.l);
      c.row(y + 1, x, x + 5, BEECH.d);
      c.col(x + 6, y, y + 1, BR.l);
      c.row(y, x + 7, x + 12, ST.hi);
      c.row(y + 1, x + 7, x + 11, ST.d);
    };
    thing('bench-grinder-electric', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [48, 24],
      su: [30, 24],
      f(c, used) {
        if (!used) return benchGrinder(c, 0, false);
        benchGrinder(c, 10, true);
        chisel(c, 2, 11);
        late(c, () => {
          spray(c, 15, 13, -0.25, 1, 8, 26, 3, HOT, 0.5);
          dots(c, '15,12 14,13', HOT[0]);
        });
      },
      s(c, used) {
        if (!used) return grinderSide(c, 0, false);
        grinderSide(c, 6, true);
        c.clearRect(2, 11, 12, 12);
        chisel(c, 2, 11);
        late(c, () => {
          spray(c, 13, 13, -0.2, 1, 8, 24, 5, HOT, 0.5);
          dots(c, '13,12 12,13', HOT[0]);
        });
      },
    });
  }

  /* ---------- the garden, and the box it all goes in ---------- */
  {
    const RED = T('#d87060', '#b84034', '#962a22', '#6e1c1a', '#4a1212'),
      LEAF = T('#8aa468', '#6a8650', '#4f6b3c', '#3a5030', '#283a24'),
      ROSE = T('#d06a7c', '#a8405a', '#802a40', '#5c1a2e', '#3e101e'),
      STRAW = T('#ecd890', '#d4bc6a', '#b89e4e', '#8c7636', '#5e5024'),
      WET = [hex('#e8f2f2'), C.glassLight, C.glass],
      VERD = hex('#5a9a8a'),
      SOIL = T('#9a7a58', '#7c5e44', '#604632', '#463224', '#30221a');
    /** Secateurs lying flat, the bolt on px, py; open: 0 shut, 1 wide. */
    const secateurs = (c, px, py, o) => {
      bar(c, px + 1, py - 3, px + 12, py - 5 - 3 * o, 3, RED); // the handles
      bar(c, px + 1, py + 1, px + 12, py + 3 + 3 * o, 3, RED);
      dots(c, `${px + 6},${py - 3 - o} ${px + 9},${py + 5 + 2 * o}`, RED.dd);
      dots(c, `${px + 12},${py - 5 - 3 * o} ${px + 12},${py + 3 + 3 * o}`, RED.hi);
      for (let x = px + 2; x <= px + 6 + o; x++) c.set(x, py + ((x - px) % 2 ? 0 : -1) + (o && x > px + 3 ? (x % 2 ? -1 : 1) : 0), x % 2 ? ST.l : ST.dd); // the spring
      bar(c, px - 6, py + 1 + 3 * o, px, py + 1, 2, { l: ST.d, d: IR.d }); // the hook
      c.set(px - 7, py + 3 * o, ST.d);
      bar(c, px - 7, py - 1 - 3 * o, px, py - 2, 2, ST); // the blade
      c.row(py - 3 - o, px - 4, px - 1, ST.l);
      c.row(py - 2 - o * 2, px - 5, px - 2, ST.hi);
      dots(c, `${px - 3},${py - 1 - o} ${px - 5},${py - 1 - o * 2}`, hex('#6a7048')); // sap
      rrect(c, px - 1, py - 2, px + 1, py + 1, ST.m); // the bolt
      c.set(px, py - 1, ST.hi);
      c.set(px, py, IR.dd);
    };
    const rose = (c, x, y) => {
      ball(c, x, y, 3, ROSE);
      dots(c, `${x - 1},${y - 1} ${x},${y - 2}`, ROSE.hi);
      dots(c, `${x},${y} ${x + 1},${y - 1} ${x - 1},${y + 1} ${x + 1},${y + 1}`, ROSE.dd);
    };
    const leaf = (c, x, y, d) => {
      c.rect(x, y, x + 2 * d, y, LEAF.m);
      c.set(x + d, y - 1, LEAF.l);
      c.set(x + d, y + 1, LEAF.d);
    };
    thing('bypass-secateurs', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      sh: 9,
      u: [33, 36],
      su: [21, 36],
      f(c, used) {
        if (!used) return secateurs(c, 9, 7, 0);
        bar(c, 10, 21, 10, 33, 2, LEAF); // the stem left standing
        leaf(c, 12, 27, 1);
        leaf(c, 9, 30, -1);
        dots(c, '9,24 12,31', LEAF.dd); // thorns
        c.row(20, 10, 11, LEAF.hi);
        bar(c, 5, 6, 8, 15, 2, LEAF); // the cut end, falling
        leaf(c, 4, 11, -1);
        rose(c, 5, 5);
        dots(c, '4,8 6,8', LEAF.d);
        secateurs(c, 17, 18, 1);
        late(c, () => dots(c, '3,13 2,15 11,12 12,10', C.ghost));
      },
      s(c, used) {
        if (!used) {
          c.rect(2, 4, 6, 5, ST.m); // the blades, edge-on
          c.row(4, 2, 6, ST.hi);
          c.row(5, 3, 6, ST.d);
          c.rect(6, 3, 7, 6, ST.m);
          c.set(6, 3, ST.hi);
          c.set(7, 6, IR.d);
          c.rect(8, 3, 12, 5, RED.m); // the handles, one on the other
          c.row(3, 8, 12, RED.l);
          c.row(5, 8, 12, RED.dd);
          c.set(12, 4, RED.d);
          c.set(9, 3, RED.hi);
          return;
        }
        bar(c, 9, 21, 9, 33, 2, LEAF);
        leaf(c, 11, 27, 1);
        leaf(c, 8, 30, -1);
        c.row(20, 9, 10, LEAF.hi);
        bar(c, 6, 7, 8, 15, 2, LEAF);
        rose(c, 6, 5);
        c.rect(7, 17, 12, 19, ST.m); // the blades round the stem
        c.row(17, 7, 12, ST.hi);
        c.row(19, 7, 12, ST.d);
        c.set(10, 18, IR.dd);
        ball(c, 14, 15, 2, RED); // the two handles, end-on
        ball(c, 14, 22, 2, RED);
        c.col(14, 17, 20, ST.d);
        dots(c, '13,14 13,21', RED.hi);
        late(c, () => dots(c, '3,12 2,14 11,10', C.ghost));
      },
    });

    const sickle = (c, cx, cy, R) => {
      for (let i = 0; i <= 260; i++) {
        const a = (i / 260) * 3.6,
          t = 3.4 - 2.5 * (i / 260);
        for (let k = 0; k <= t * 2; k++) {
          const r = R - k / 2;
          c.set(cx + r * Math.cos(a), cy - r * Math.sin(a), k < 2 ? IR.l : k / 2 > t - 0.9 ? (Math.floor(i / 7) % 2 ? ST.l : IR.dd) : IR.m); // the back, the flat, the toothed edge
        }
      }
      dots(c, `${cx + R - 3},${cy - 5} ${cx - 2},${cy - R + 1} ${cx - R + 2},${cy - 2}`, C.rust);
      lathe(c, cx + R - 1, [[cy + 1, 1.5], [cy + 2, 1.5], [cy + 3, 2], [cy + 7, 2], [cy + 8, 1.5], [cy + 9, 2]], OAK); // the handle
      c.row(cy + 1, cx + R - 2, cx + R, BR.l);
      c.col(cx + R - 2, cy + 3, cy + 7, OAK.hi);
    };
    const stalk = (c, x0, y0, x1, y1) => {
      bar(c, x0, y0, x1, y1, 2, STRAW);
      c.rect(x0 - 1, y0 - 5, x0 + 2, y0, STRAW.l); // the ear
      c.col(x0 - 1, y0 - 5, y0, STRAW.hi);
      dots(c, `${x0},${y0 - 4} ${x0 + 1},${y0 - 2} ${x0},${y0} ${x0 + 2},${y0 - 5} ${x0 + 2},${y0 - 1}`, STRAW.d);
      dots(c, `${x0 - 1},${y0 - 7} ${x0 + 2},${y0 - 7} ${x0},${y0 - 6} ${x0 + 1},${y0 - 6}`, STRAW.m); // the awns
    };
    thing('sickle-crescent', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [48, 45],
      su: [30, 42],
      f(c, used) {
        if (!used) return sickle(c, 11, 12, 9);
        for (const x of [4, 9, 14]) stalk(c, x, 10 + (x % 3), x + 1, 42); // the standing wheat
        for (const x of [22, 27]) c.rect(x, 37, x + 1, 42, STRAW.d); // stubble
        stalk(c, 8, 20, 20, 30); // the cut stalks, falling
        stalk(c, 15, 12, 25, 28);
        sickle(c, 30, 32, 9);
        late(c, () => dots(c, '22,24 20,22 28,20 30,18', STRAW.l));
      },
      s(c, used) {
        if (!used) {
          c.col(6, 2, 12, IR.l); // the blade, edge-on
          c.col(5, 3, 12, IR.dd);
          c.set(6, 2, ST.hi);
          dots(c, '6,6 6,10', C.rust);
          lathe(c, 6, [[13, 1.5], [14, 1.5], [15, 2], [19, 2], [20, 1.5], [21, 2]], OAK);
          c.row(13, 5, 7, BR.l);
          c.col(5, 15, 19, OAK.hi);
          return;
        }
        for (const x of [4, 22]) stalk(c, x, 9, x, 39);
        for (const x of [10, 17]) c.rect(x, 34, x + 1, 39, STRAW.d);
        stalk(c, 6, 16, 11, 30);
        stalk(c, 23, 20, 18, 31);
        c.col(14, 18, 30, IR.l);
        c.col(13, 19, 30, IR.dd);
        c.set(14, 18, ST.hi);
        lathe(c, 14, [[31, 1.5], [32, 1.5], [33, 2], [37, 2], [38, 1.5], [39, 2]], OAK);
        c.row(31, 13, 15, BR.l);
        c.col(13, 33, 37, OAK.hi);
      },
    });

    const LEATHER = T('#8a6444', '#6e4c34', '#543828', '#3c281e', '#281a14');
    /** The tank from the front on ox, oy: straps, hoops, the cap. */
    const tank = (c, ox, oy) => {
      lathe(c, ox + 10.5, [[oy + 5, 3], [oy + 6, 5.5], [oy + 8, 7.5], [oy + 10, 8], [oy + 28, 8], [oy + 30, 7.5]], COPPER);
      c.col(ox + 5, oy + 12, oy + 24, COPPER.hi);
      c.rect(ox + 8, oy + 2, ox + 13, oy + 4, BR.m); // the cap
      c.row(oy + 2, ox + 9, ox + 12, BR.hi);
      c.row(oy + 4, ox + 8, ox + 13, BR.dd);
      for (const y of [oy + 11, oy + 26]) {
        c.row(y, ox + 3, ox + 18, BR.l); // the hoops
        c.row(y + 1, ox + 3, ox + 18, BR.dd);
      }
      dots(c, `${ox + 4},${oy + 13} ${ox + 9},${oy + 10} ${ox + 16},${oy + 25} ${ox + 11},${oy + 28} ${ox + 17},${oy + 13}`, VERD);
      c.rect(ox + 10, oy + 17, ox + 12, oy + 19, COPPER.dd); // a dent
      c.row(oy + 20, ox + 10, ox + 12, COPPER.hi);
      dots(c, `${ox + 9},${oy + 22} ${ox + 16},${oy + 16} ${ox + 4},${oy + 22}`, COPPER.dd);
      for (const x of [ox + 6, ox + 14]) {
        c.rect(x, oy + 8, x + 1, oy + 29, LEATHER.m); // the straps
        c.col(x, oy + 8, oy + 29, LEATHER.l);
        c.rect(x, oy + 15, x + 1, oy + 16, BR.l);
        c.set(x + 1, oy + 16, BR.dd);
        dots(c, `${x + 1},${oy + 21} ${x},${oy + 24}`, LEATHER.dd);
      }
    };
    const tankSide = (c, ox, oy) => {
      lathe(c, ox + 10, [[oy + 5, 2], [oy + 6, 3.5], [oy + 8, 4.5], [oy + 10, 5], [oy + 28, 5], [oy + 30, 4.5]], COPPER);
      c.col(ox + 7, oy + 12, oy + 24, COPPER.hi);
      c.rect(ox + 8, oy + 2, ox + 12, oy + 4, BR.m);
      c.row(oy + 2, ox + 9, ox + 11, BR.hi);
      c.row(oy + 4, ox + 8, ox + 12, BR.dd);
      for (const y of [oy + 11, oy + 26]) {
        c.row(y, ox + 5, ox + 15, BR.l);
        c.row(y + 1, ox + 5, ox + 15, BR.dd);
      }
      dots(c, `${ox + 6},${oy + 13} ${ox + 13},${oy + 25} ${ox + 9},${oy + 28}`, VERD);
      dots(c, `${ox + 11},${oy + 18} ${ox + 12},${oy + 19} ${ox + 9},${oy + 22}`, COPPER.dd);
      c.col(ox + 2, oy + 12, oy + 23, LEATHER.m); // a strap, standing off the back
      c.col(ox + 3, oy + 12, oy + 23, LEATHER.dd);
      dots(c, `${ox + 3},${oy + 10} ${ox + 3},${oy + 11} ${ox + 4},${oy + 9} ${ox + 3},${oy + 24} ${ox + 4},${oy + 25}`, LEATHER.m);
      c.rect(ox + 2, oy + 16, ox + 3, oy + 17, BR.l);
      bar(c, ox + 17, oy + 7, ox + 15, oy + 20, 1, { m: IR.l }); // the pump lever
      c.rect(ox + 16, oy + 3, ox + 18, oy + 7, OAK.m);
      c.col(ox + 16, oy + 3, oy + 7, OAK.hi);
      c.rect(ox + 15, oy + 20, ox + 16, oy + 21, IR.m);
    };
    const mist = (c, x, y, seed) => {
      spray(c, x, y, -1, -0.1, 12, 60, seed, WET, 0.9);
      spray(c, x, y, -1, 0.25, 8, 20, seed + 3, WET, 0.6);
    };
    thing('knapsack-sprayer-brass', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      sw: 21,
      u: [51, 36],
      su: [42, 33],
      f(c, used) {
        if (!used) {
          tank(c, 0, 0);
          c.rect(21, 4, 22, 26, BR.m); // the lance, hooked on the side
          c.col(21, 4, 26, BR.l);
          c.rect(20, 2, 23, 3, BR.m);
          c.row(2, 20, 23, BR.hi);
          c.rect(20, 20, 23, 21, BR.d);
          c.rect(19, 9, 20, 10, BR.l); // the hook
          dots(c, '19,28 20,29 21,29 22,28 22,27', RUBBER.l); // the hose
          c.set(21, 12, VERD);
          return;
        }
        tank(c, 24, 3);
        bar(c, 15, 8, 27, 20, 2, BR); // the lance held out
        c.rect(13, 6, 15, 8, BR.l);
        c.set(13, 6, BR.hi);
        c.rect(24, 17, 26, 19, BR.d);
        dots(c, '27,22 26,24 26,26 27,28 28,30', RUBBER.l);
        late(c, () => mist(c, 12, 6, 3));
      },
      s(c, used) {
        if (!used) return tankSide(c, 0, 0);
        tankSide(c, 21, 0);
        bar(c, 14, 10, 26, 19, 2, BR);
        c.rect(12, 8, 14, 10, BR.l);
        c.set(12, 8, BR.hi);
        dots(c, '26,21 25,23 25,25 26,27', RUBBER.l);
        late(c, () => mist(c, 11, 8, 6));
      },
    });

    const HOSE = T('#a8c080', '#86a060', '#6a8448', '#4e6434', '#364824'),
      FRM = T('#7a9a7a', '#5c7c5e', '#456048', '#324836', '#223226');
    const wheel = (c, x, y) => {
      ball(c, x, y, 3.5, RUBBER);
      ball(c, x, y, 1.3, ST);
    };
    const reelFront = (c, ox, rmin) => {
      const cx = ox + 17.5,
        cy = 17;
      c.rect(ox + 8, 2, ox + 27, 3, FRM.m); // the handle
      c.row(2, ox + 8, ox + 27, FRM.l);
      c.rect(ox + 8, 4, ox + 9, 9, FRM.m);
      c.rect(ox + 26, 4, ox + 27, 9, FRM.d);
      c.rect(ox + 13, 2, ox + 22, 3, RUBBER.m);
      c.row(2, ox + 13, ox + 22, RUBBER.hi);
      c.rect(ox + 16, 29, ox + 19, 33, FRM.d); // the foot
      wheel(c, ox + 7.5, 30);
      wheel(c, ox + 27.5, 30);
      ball(c, cx, cy, 12, FRM, true); // the reel
      for (let r = 10.5; r >= rmin; r -= 1.5) {
        ball(c, cx, cy, r, HOSE);
        ringOn(c, cx, cy, r - 1, r - 1, HOSE.dd);
      }
      ball(c, cx, cy, rmin - 1.5, FRM, true);
      for (const a of [0.3, 2.4, 4.5]) c.line(cx, cy, cx + Math.cos(a) * (rmin - 2.5), cy + Math.sin(a) * (rmin - 2.5), FRM.l);
      dots(c, `${ox + 10},13 ${ox + 12},24 ${ox + 24},22 ${ox + 21},9 ${ox + 15},26`, HOSE.dd); // cracks
      dots(c, `${ox + 11},10 ${ox + 26},14`, FRM.dd);
      c.line(cx, cy, cx + 5, cy - 5, ST.l); // the crank
      c.line(cx + 1, cy, cx + 6, cy - 5, ST.d);
      c.rect(ox + 22, 10, ox + 23, 11, RUBBER.m);
      c.set(ox + 22, 10, RUBBER.hi);
      ball(c, cx, cy, 1.3, ST);
    };
    const reelSide = (c, ox, loose) => {
      c.rect(ox + 5, 2, ox + 24, 3, FRM.m);
      c.row(2, ox + 5, ox + 24, FRM.l);
      c.rect(ox + 5, 4, ox + 6, 27, FRM.m);
      c.col(ox + 5, 4, 27, FRM.l);
      c.rect(ox + 23, 4, ox + 24, 27, FRM.d);
      c.rect(ox + 10, 2, ox + 19, 3, RUBBER.m);
      c.row(2, ox + 10, ox + 19, RUBBER.hi);
      c.row(30, ox + 7, ox + 22, ST.d); // the axle
      c.rect(ox + 4, 27, ox + 6, 33, RUBBER.m);
      c.col(ox + 4, 28, 32, RUBBER.hi);
      c.rect(ox + 23, 27, ox + 25, 33, RUBBER.m);
      c.col(ox + 25, 28, 32, RUBBER.dd);
      c.rect(ox + 8, 5, ox + 9, 29, FRM.m); // the two cheeks
      c.col(ox + 8, 5, 29, FRM.l);
      c.rect(ox + 20, 5, ox + 21, 29, FRM.d);
      const k = loose ? 3 : 0;
      c.rect(ox + 10, 13, ox + 19, 21, FRM.dd);
      for (let x = ox + 10; x <= ox + 19; x++) {
        const odd = (x - ox) % 2;
        c.col(x, 7 + k + odd, 27 - k - odd, odd ? HOSE.dd : HOSE.m); // turn after turn of hose
        if (!odd) {
          c.col(x, 7 + k, 12 + k, HOSE.l);
          c.col(x, 23 - k, 27 - k, HOSE.d);
          c.set(x, 8 + k, HOSE.hi);
        }
      }
      dots(c, `${ox + 12},16 ${ox + 16},20 ${ox + 14},11 ${ox + 18},23`, HOSE.dd);
      c.row(17, ox + 22, ox + 26, ST.l); // the crank
      c.rect(ox + 26, 14, ox + 27, 17, RUBBER.m);
      c.set(ox + 26, 14, RUBBER.hi);
    };
    /** A hose along the ground through the points, a brass nozzle on its first one. */
    const hoseOut = (c, pts) => {
      for (let i = 0; i < pts.length - 1; i++) bar(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, HOSE);
      const [x, y] = pts[0];
      c.rect(x - 3, y, x, y + 1, BR.m);
      c.row(y, x - 3, x, BR.hi);
      c.set(x - 3, y - 1, BR.l);
    };
    thing('hose-reel-cart', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 30,
      u: [72, 36],
      su: [54, 36],
      f(c, used) {
        if (!used) {
          reelFront(c, 0, 6);
          c.col(5, 20, 27, HOSE.m); // the loose end and its nozzle
          c.col(4, 21, 27, HOSE.l);
          c.rect(4, 28, 5, 30, BR.m);
          c.set(4, 28, BR.hi);
          return;
        }
        reelFront(c, 36, 9);
        hoseOut(c, [[19, 29], [26, 31], [33, 30], [40, 32], [45, 28]]);
        dots(c, '24,30 31,31 38,31', HOSE.dd);
        late(c, () => {
          spray(c, 15, 29, -1, -0.75, 14, 46, 4, WET, 0.35);
          dots(c, '3,31 5,32 2,33 7,33 9,31', WET[1]);
        });
      },
      s(c, used) {
        if (!used) return reelSide(c, 0, false);
        reelSide(c, 24, true);
        hoseOut(c, [[14, 30], [20, 32], [27, 31], [34, 28], [36, 24]]);
        dots(c, '19,31 26,32', HOSE.dd);
        late(c, () => {
          spray(c, 10, 30, -1, -0.8, 9, 26, 8, WET, 0.4);
          dots(c, '3,32 5,33 7,32', WET[1]);
        });
      },
    });

    const MESH = hex('#463e34');
    const riddle = (c, ox, oy, stones) => {
      c.oval(ox + 2, oy + 5, ox + 27, oy + 15, BEECH.m); // the bentwood hoop
      for (let y = oy + 9; y <= oy + 15; y++)
        for (let x = ox + 2; x <= ox + 27; x++) if (c.get(x, y)) c.set(x, y, x < ox + 9 ? BEECH.l : x > ox + 21 ? BEECH.dd : y > oy + 13 ? BEECH.d : BEECH.m);
      c.oval(ox + 2, oy + 2, ox + 27, oy + 12, BEECH.l);
      ringOn(c, ox + 14.5, oy + 7, 12.5, 5, BEECH.hi, 0.5, 0.74);
      ringOn(c, ox + 14.5, oy + 7.5, 12.5, 5, BEECH.d, 0.02, 0.2);
      c.oval(ox + 4, oy + 3, ox + 25, oy + 11, MESH);
      for (let y = oy + 3; y <= oy + 11; y++)
        for (let x = ox + 4; x <= ox + 25; x++) {
          if (c.get(x, y) !== MESH) continue;
          const v = (x - ox) % 3 === 0,
            h = (y - oy) % 2 === 1 && y > oy + 4;
          if (y <= oy + 4) c.set(x, y, BEECH.dd); // the far side of the hoop, inside
          else if (v || h) c.set(x, y, v && h ? ST.l : ST.d);
        }
      dots(c, `${ox + 7},${oy + 8} ${ox + 8},${oy + 10} ${ox + 20},${oy + 10} ${ox + 22},${oy + 8} ${ox + 14},${oy + 10}`, SOIL.m); // soil caught in it
      c.col(ox + 20, oy + 11, oy + 14, BEECH.dd); // the split
      c.set(ox + 21, oy + 11, BEECH.dd);
      c.col(ox + 9, oy + 12, oy + 14, BEECH.d);
      dots(c, `${ox + 8},${oy + 13} ${ox + 11},${oy + 13}`, IR.d);
      dots(c, `${ox + 5},${oy + 12} ${ox + 15},${oy + 14} ${ox + 24},${oy + 12}`, SOIL.d);
      if (!stones) return;
      for (const [x, y] of [[9, 6], [14, 8], [19, 6], [12, 5]]) {
        c.rect(ox + x, oy + y, ox + x + 1, oy + y + 1, C.stone);
        c.set(ox + x, oy + y, C.stoneLight);
      }
    };
    const riddleSide = (c, ox, oy) => {
      rrect(c, ox + 2, oy + 3, ox + 27, oy + 9, BEECH.m, 1);
      c.row(oy + 3, ox + 3, ox + 26, BEECH.hi);
      c.row(oy + 4, ox + 2, ox + 27, BEECH.l);
      c.row(oy + 8, ox + 2, ox + 27, BEECH.d);
      c.row(oy + 9, ox + 3, ox + 26, BEECH.dd);
      c.row(oy + 2, ox + 5, ox + 24, BEECH.d); // a sliver of the far rim
      c.col(ox + 20, oy + 4, oy + 8, BEECH.dd);
      c.col(ox + 9, oy + 5, oy + 9, BEECH.d);
      dots(c, `${ox + 8},${oy + 6} ${ox + 11},${oy + 6} ${ox + 8},${oy + 8}`, IR.d);
      dots(c, `${ox + 5},${oy + 7} ${ox + 15},${oy + 8} ${ox + 24},${oy + 6} ${ox + 16},${oy + 5}`, SOIL.d);
    };
    const soilFall = (c, x0, x1, y0, y1, seed) => {
      const r = rnd(seed);
      for (let x = x0; x <= x1; x += 2) for (let y = y0 + Math.floor(r() * 4); y <= y1; y += 2 + Math.floor(r() * 3)) c.set(x + (r() < 0.3 ? 1 : 0), y, r() < 0.5 ? SOIL.l : SOIL.m);
    };
    const heap = (c, x0, x1, y1, h) => {
      for (let x = x0; x <= x1; x++) {
        const top = y1 - Math.round(h * (1 - Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 1)) ** 1.5));
        for (let y = top; y <= y1; y++) c.set(x, y, y === top ? SOIL.l : x > (x0 + x1) / 2 + 3 ? SOIL.d : SOIL.m);
      }
      c.speckle(x0, y1 - h, x1, y1, SOIL.d, 6, 4);
      c.speckle(x0, y1 - h, x1, y1, SOIL.hi, 14, 9);
    };
    thing('garden-riddle-sieve', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sh: 12,
      u: [42, 36],
      su: [36, 30],
      f(c, used) {
        if (!used) return riddle(c, 0, 0, false);
        riddle(c, 6, 1, true);
        heap(c, 10, 32, 33, 4);
        late(c, () => {
          soilFall(c, 11, 31, 18, 28, 3);
          dots(c, '4,5 3,8 4,11 37,5 38,8 37,11', C.ghost); // shaken
        });
      },
      s(c, used) {
        if (!used) return riddleSide(c, 0, 0);
        riddleSide(c, 3, 2);
        heap(c, 8, 28, 27, 4);
        late(c, () => {
          soilFall(c, 8, 28, 13, 22, 5);
          dots(c, '2,4 2,8 33,4 33,8', C.ghost);
        });
      },
    });

    const wcan = (c) => {
      c.col(33, 12, 18, COPPER.m); // the back handle
      dots(c, '31,10 32,11 31,20 32,19', COPPER.l);
      c.col(32, 12, 18, COPPER.dd);
      ringOn(c, 24, 9, 5, 6, COPPER.l, 0.5, 1); // the carrying handle
      ringOn(c, 24, 9, 4, 5, COPPER.dd, 0.5, 1);
      lathe(c, 24, [[9, 5.5], [10, 6], [23, 6], [24, 5.5]], COPPER);
      c.row(8, 19, 29, COPPER.l);
      c.row(8, 19, 23, COPPER.hi);
      c.row(12, 18, 30, COPPER.d);
      c.row(22, 18, 30, COPPER.d);
      c.col(20, 13, 20, COPPER.hi);
      dots(c, '19,12 22,12 23,12 27,22 21,22 25,13 28,21', VERD); // verdigris in the seams
      dots(c, '26,16 27,17 23,19', COPPER.dd);
      bar(c, 5, 6, 18, 18, 2, COPPER); // the long spout
      bar(c, 14, 15, 18, 19, 3, COPPER);
      c.line(11, 11, 18, 10, COPPER.d); // its stay
      dots(c, '17,17 12,12', VERD);
      c.poly([[2, 4], [4, 2], [7, 6], [5, 8]], BR.m); // the rose
      c.line(2, 4, 4, 2, BR.hi);
      c.line(3, 5, 5, 3, BR.l);
      dots(c, '5,7 6,6', BR.dd);
    };
    const wcanSide = (c, ox, oy, tip) => {
      ringOn(c, ox + 9, oy + 9, 4, 6, COPPER.l, 0.5, 1);
      lathe(c, ox + 9, [[oy + 9, 5.5], [oy + 10, 6], [oy + 23, 6], [oy + 24, 5.5]], COPPER);
      c.row(oy + 8, ox + 4, ox + 14, COPPER.l);
      c.row(oy + 12, ox + 3, ox + 15, COPPER.d);
      c.row(oy + 22, ox + 3, ox + 15, COPPER.d);
      c.col(ox + 5, oy + 13, oy + 20, COPPER.hi);
      dots(c, `${ox + 4},${oy + 12} ${ox + 12},${oy + 22} ${ox + 13},${oy + 12} ${ox + 6},${oy + 22}`, VERD);
      c.rect(ox + 8, oy + 12 + tip, ox + 10, oy + 20, COPPER.l); // the spout, toward us
      c.col(ox + 10, oy + 12 + tip, oy + 20, COPPER.d);
      c.col(ox + 8, oy + 12 + tip, oy + 20, COPPER.hi);
      ball(c, ox + 9, oy + 10 + tip, 3.6, BR, true); // the rose, face-on
      dots(c, `${ox + 8},${oy + 9 + tip} ${ox + 10},${oy + 9 + tip} ${ox + 9},${oy + 11 + tip} ${ox + 7},${oy + 11 + tip} ${ox + 11},${oy + 11 + tip} ${ox + 9},${oy + 8 + tip}`, BR.dd);
      c.set(ox + 7, oy + 8 + tip, BR.hi);
    };
    thing('watering-can-copper-long', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 18,
      u: [42, 42],
      su: [24, 36],
      f(c, used) {
        if (!used) return wcan(c);
        tilted(c, 36, 27, wcan, -30, 21.5, 14.5);
        late(c, () => {
          for (let k = 0; k < 6; k++)
            for (let y = 18; y <= 38; y++) if ((y + k * 3) % 4 < 2) c.set(4 + k * 1.3 + (y - 18) * 0.13 * (k - 2.5), y, WET[(y + k) % 3 ? 1 : 0]);
          dots(c, '2,39 5,39 9,38 12,39 7,39', WET[1]);
        });
      },
      s(c, used) {
        if (!used) return wcanSide(c, 0, 0, 0);
        wcanSide(c, 3, 6, 3);
        late(c, () => {
          for (let k = 0; k < 5; k++) for (let y = 24; y <= 33; y++) if ((y + k * 3) % 4 < 2) c.set(8 + k * 2 + (y - 24) * 0.15 * (k - 2), y, WET[(y + k) % 3 ? 1 : 0]);
        });
      },
    });

    /** One of the box's trays (or its bin), w wide and h high, its rim on y0. */
    const bin = (c, x0, y0, w, h) => {
      c.rect(x0, y0, x0 + w - 1, y0 + h - 1, RED.m);
      c.row(y0, x0, x0 + w - 1, RED.l);
      c.col(x0, y0, y0 + h - 1, RED.l);
      c.row(y0 + h - 1, x0, x0 + w - 1, RED.dd);
      c.row(y0 + Math.floor(h / 2), x0 + 2, x0 + w - 3, RED.d);
      dots(c, `${x0 + 2},${y0 + 1} ${x0 + w - 3},${y0 + h - 2}`, ST.d); // chipped paint
      c.set(x0 + w - 4, y0 + 1, C.rust);
    };
    /** A flat steel arm from one rivet to another. */
    const arm = (c, x0, y0, x1, y1) => {
      c.line(x0, y0, x1, y1, ST.l);
      c.line(x0 + 1, y0, x1 + 1, y1, ST.d);
      c.set(x0, y0, ST.hi);
      c.set(x1, y1, ST.hi);
    };
    const tools = (c, x, y, k) => {
      if (k % 3 === 0) {
        c.rect(x, y - 3, x + 1, y, BEECH.m); // a handle or two
        c.col(x, y - 3, y, BEECH.l);
        c.rect(x + 4, y - 2, x + 4, y, ST.l);
        c.rect(x + 3, y - 4, x + 5, y - 3, ST.m);
        c.set(x + 4, y - 3, IR.dd);
      } else if (k % 3 === 1) {
        c.rect(x, y - 2, x + 3, y, IR.m); // a hammer head
        c.row(y - 2, x, x + 3, IR.hi);
        c.rect(x + 5, y - 4, x + 6, y, OAK.m);
        c.col(x + 5, y - 4, y, OAK.hi);
      } else {
        c.rect(x, y - 1, x + 2, y, BR.m); // a tin, a file
        c.row(y - 1, x, x + 2, BR.hi);
        c.rect(x + 4, y - 4, x + 4, y, ST.d);
        c.rect(x + 4, y - 1, x + 5, y, PINE.m);
      }
    };
    thing('cantilever-toolbox-steel', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [66, 33],
      su: [42, 33],
      f(c, used) {
        if (!used) {
          bin(c, 2, 8, 32, 14);
          c.rect(3, 6, 32, 7, RED.l); // the two lids
          c.row(6, 3, 32, RED.hi);
          c.row(14, 2, 33, RED.dd); // trays above, bin below
          c.row(15, 2, 33, RED.l);
          c.row(18, 5, 30, RED.d);
          c.row(11, 4, 15, RED.d);
          c.row(11, 20, 31, RED.d);
          c.col(17, 6, 13, RED.dd);
          c.col(18, 6, 13, RED.l);
          c.rect(16, 12, 19, 15, ST.m); // the catch
          c.row(12, 16, 19, ST.hi);
          c.row(15, 16, 19, ST.d);
          c.rect(17, 13, 18, 14, IR.dd);
          c.rect(12, 2, 23, 3, ST.m); // the handle
          c.row(2, 12, 23, ST.hi);
          c.row(3, 12, 23, ST.d);
          c.rect(12, 4, 13, 5, ST.d);
          c.rect(22, 4, 23, 5, ST.d);
          dots(c, '6,9 28,19 10,20 30,10 24,16 8,17', ST.d);
          dots(c, '7,10 29,20 25,9', C.rust);
          return;
        }
        for (const m of [0, 1]) {
          const X = (x) => (m ? 65 - x : x);
          tools(c, m ? 52 : 4, 6, m);
          tools(c, m ? 48 : 9, 14, m + 1);
          bin(c, m ? 50 : 2, 6, 14, 6); // the upper trays, outermost
          bin(c, m ? 45 : 7, 14, 14, 6); // the lower ones
          arm(c, X(m ? 12 : 11), 9, X(m ? 18 : 17), 17);
          arm(c, X(m ? 17 : 16), 17, X(m ? 23 : 22), 25);
          c.rect(X(15) - (m ? 1 : 0), 3, X(15) + (m ? 0 : 1), 5, ST.d); // half the handle on each
          c.rect(m ? 50 : 12, 2, m ? 53 : 15, 3, ST.l);
        }
        tools(c, 26, 22, 1);
        tools(c, 35, 22, 0);
        bin(c, 18, 22, 30, 9);
      },
      s(c, used) {
        if (!used) {
          bin(c, 3, 8, 18, 14);
          c.rect(4, 6, 19, 7, RED.l);
          c.row(6, 4, 19, RED.hi);
          c.row(14, 3, 20, RED.dd);
          c.row(15, 3, 20, RED.l);
          c.col(11, 6, 13, RED.dd);
          c.col(12, 6, 13, RED.l);
          arm(c, 9, 10, 6, 19); // the arms that carry the trays
          arm(c, 14, 10, 17, 19);
          c.rect(10, 2, 13, 5, ST.m); // the handle, end-on
          c.col(10, 2, 5, ST.hi);
          c.rect(11, 4, 12, 5, IR.dd);
          dots(c, '5,10 18,18 16,9', ST.d);
          c.set(17, 12, C.rust);
          return;
        }
        for (const m of [0, 1]) {
          tools(c, m ? 33 : 2, 6, m + 2);
          tools(c, m ? 27 : 8, 14, m);
          bin(c, m ? 32 : 2, 6, 8, 6);
          bin(c, m ? 26 : 8, 14, 8, 6);
          arm(c, m ? 34 : 6, 9, m ? 29 : 11, 17);
          arm(c, m ? 29 : 11, 17, m ? 24 : 16, 25);
        }
        tools(c, 17, 22, 1);
        bin(c, 14, 22, 14, 9);
      },
    });
  }

  return done();
};
