/* Sports, music & toys, part 2 — the podium and its medal, goals, targets, a rod, a ring, a flag and a rope, the
 * instruments of a band and a teddy bear, drawn again finer than the stage's pixels (see _kit.js). Every thing is an
 * old 16 x 16 icon: one picture each, standing on the bottom edge. The helpers are the ones of meals-2 and meals-3. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material from five colours: highlight, light, mid, dark, deep shadow. */
  const T = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
  const P = (m) => ({ hi: lite(lite(m)), l: lite(m), m, d: dark(m), dd: dark(dark(m)) });
  /** The next darker tone of a palette (n steps). */
  const step = (p, col, n = 1) => {
    const a = [p.hi, p.l, p.m, p.d, p.dd],
      i = a.indexOf(col);
    return i < 0 ? col : a[Math.max(0, Math.min(4, i + n))];
  };
  /* shapes: a test (x, y) => inside */
  const ov = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const any = (...ts) => (x, y) => ts.some((t) => t(x, y));
  const rot = (t, cx, cy, a) => {
    const ca = Math.cos(a),
      sa = Math.sin(a);
    return (x, y) => t(cx + (x - cx) * ca + (y - cy) * sa, cy - (x - cx) * sa + (y - cy) * ca);
  };
  const each = (c, fn) => {
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) fn(x, y);
  };
  /** Fill a shape in flat bands of tone, light from the upper left. p: a palette or (x, y) => palette. */
  const form = (c, test, p, bias = 0) => {
    let x0 = 99,
      x1 = -1,
      y0 = 99,
      y1 = -1;
    each(c, (x, y) => {
      if (!test(x, y)) return;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    });
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    each(c, (x, y) => {
      if (!test(x, y)) return;
      const u = (x - cx) / rx,
        v = (y - cy) / ry,
        t = (u + v) * 0.7 + (u * u + v * v) * 0.25 + bias,
        q = typeof p === 'function' ? p(x, y) : p;
      c.set(x, y, t < -0.3 ? q.l : t < 0.4 ? q.m : t < 0.85 ? q.d : q.dd);
    });
  };
  /** A bent rod: pts [[x, y, r], …]; thick where r is large; lit from the upper left. */
  const bez = (a, b, d, n = 24) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        k = 1 - t;
      o.push(a.map((v, j) => k * k * v + 2 * k * t * b[j] + t * t * d[j]));
    }
    return o;
  };
  const tubeAt = (pts, x, y) => {
    let best = null;
    for (let i = 0; i < pts.length - 1; i++)
      for (let j = 0; j < 6; j++) {
        const t = j / 6,
          sx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
          sy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t,
          r = pts[i][2] + (pts[i + 1][2] - pts[i][2]) * t,
          q = Math.hypot(x - sx, y - sy) / r;
        if (!best || q < best.q) best = { q, s: ((x - sx) * 0.7 + (y - sy) * 0.7) / r, i: i + t };
      }
    return best;
  };
  const tube = (c, pts, p) => {
    each(c, (x, y) => {
      const b = tubeAt(pts, x, y);
      if (b.q > 1) return;
      const q = typeof p === 'function' ? p(b.i / (pts.length - 1), x, y) : p;
      c.set(x, y, b.s < -0.4 ? q.l : b.s < 0.3 ? q.m : b.s < 0.72 ? q.d : q.dd);
    });
  };
  /** Small pits in a skin: a lattice of pixels one tone darker. */
  const pores = (c, test, p, a = 3, b = 5, n = 11) => {
    each(c, (x, y) => {
      if (test(x, y) && (x * a + y * b) % n === 0) c.set(x, y, step(p, c.get(x, y)));
    });
  };
  const dots = (c, s, col) => {
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A window of light on a shiny skin. */
  const glint = (c, x, y, col, big = false) => {
    c.rect(x, y, x + (big ? 3 : 2), y, col);
    c.rect(x, y + 1, x + 1, y + (big ? 2 : 1), col);
  };
  /** A pointed leaf from x, y along the angle a. */
  const leaf = (c, x, y, a, len, wid, p = LF) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      mx = x + (ca * len) / 2,
      my = y + (sa * len) / 2;
    each(c, (px, py) => {
      const dx = px - mx,
        dy = py - my,
        u = dx * ca + dy * sa,
        v = -dx * sa + dy * ca,
        k = 1 - ((2 * u) / len) ** 2;
      if (k < 0 || Math.abs(v) > (wid / 2) * k + 0.3) return;
      c.set(px, py, Math.abs(v) < 0.5 ? p.d : v * ca < 0 || (ca === 0 && v > 0) ? p.l : p.m);
    });
  };
  /** Let the thing stand on the bottom edge (room for the outline below). */
  const settle = (c, slug) => {
    let y1 = -1,
      y0 = 99,
      x0 = 99,
      x1 = -1;
    each(c, (x, y) => {
      if (!c.get(x, y)) return;
      y1 = Math.max(y1, y);
      y0 = Math.min(y0, y);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
    });
    const d = c.h - 3 - y1;
    if (d) {
      const o = c.px.slice();
      c.px.fill(null);
      each(c, (x, y) => {
        const s = y - d;
        if (s >= 0 && s < c.h) c.px[y * c.w + x] = o[s * c.w + x];
      });
    }
    if (process.env.HI_CHECK && (x0 < 2 || x1 > c.w - 3 || y0 + d < 2)) console.warn(slug, 'leaves no room for the outline', x0, x1, y0 + d);
  };
  const icon = (slug, fn, after) =>
    add(slug, {
      res: 3,
      w: 30,
      h: 30,
      f(c) {
        fn(c);
        settle(c, slug);
      },
      after,
    });

  const LF = T('#8fae5c', '#6c8c46', '#4f6b3c', '#38502f', '#263a26'), // leaf
    STEM = T('#a8855c', '#8c6240', '#6b4630', '#4a2f22', '#33201a'),
    INK = hex('#1e1b24'),
    PITH = hex('#e6e2c4');


  const BUN = T('#f0c88a', '#d8a05c', '#bc7e40', '#8e5a2e', '#623c22'),
    SA = T('#e89474', '#c0603e', '#9c4430', '#722e26', '#4c1e1c'),
    CZ = T('#f8e08a', '#ecc050', '#d4a038', '#a87a2c', '#785624'),
    LT = T('#d4e69a', '#a8c868', '#82a84c', '#5c843c', '#3c602e'),
    TO = T('#f29078', '#d2503c', '#b3342c', '#8a2426', '#5e1a20'),
    CW = T('#f8f4e6', '#e6e0ce', '#cac2ae', '#a2998c', '#767068'), // china, rice, egg white
    BL = T('#8eaad2', '#5c7cac', '#405c8c', '#2e426a', '#1f2e4a'),
    RD = T('#f08a70', '#d04a3a', '#b3342c', '#882428', '#5c1a20'),
    PT = T('#b88058', '#8e5a3c', '#6c402c', '#4c2c22', '#321d19'), // cooked meat
    NORI = T('#5e7e6e', '#3e584c', '#2c4038', '#20302c', '#162220'),
    SY = T('#e09a48', '#b8682c', '#8e4822', '#68321a', '#462212'), // syrup
    ST = T('#eef0f2', '#c4c8d0', '#989ca8', '#6c707c', '#484a56'), // steel, foil
    BUT = T('#fdf2a8', '#f4dc70', '#dcb848', '#b08e34', '#7e6428'),
    flat = (col) => ({ hi: col, l: col, m: col, d: col, dd: col });

  /** A bowl seen a little from above: the body, a foot, the rim, and whatever is in it (fill(x, y) => colour). */
  const bowl = (c, p, cy, depth, fill, o = {}) => {
    const body = (x, y) => y >= cy && y <= cy + depth - 2 && ov(14.5, cy, 12.5, depth)(x, y),
      rim = ov(14.5, cy, 12.5, o.ry || 4.6),
      well = ov(14.5, cy + 0.2, 11, (o.ry || 4.6) - 1.2);
    form(c, body, p, -0.1);
    if (o.band) each(c, (x, y) => body(x, y) && y >= cy + 6 && y <= cy + 7 && c.set(x, y, y === cy + 6 && x % 3 === 0 ? c.get(x, y) : step(p, c.get(x, y), -2)));
    c.rect(10, cy + depth - 1, 19, cy + depth, p.d);
    c.row(cy + depth - 1, 10, 14, p.m);
    c.row(cy + depth, 10, 19, p.dd);
    each(c, (x, y) => {
      if (!rim(x, y)) return;
      c.set(x, y, well(x, y) ? fill(x, y) : y < cy ? p.m : x < 12 ? p.hi : p.l);
    });
    c.rect(4, cy + 5, 5, cy + 7, p.hi);
  };
  /** A smooth line through points (for a rope of dough). */
  const smooth = (pts, r, n = 6) => {
    const o = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)],
        p1 = pts[i],
        p2 = pts[i + 1],
        p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n,
          f = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
        o.push([f(0), f(1), r]);
      }
    }
    o.push([...pts[pts.length - 1], r]);
    return o;
  };
  /* steam, drawn after the outline on empty pixels */
  const W6 = [0, 1, 1, 0, -1, -1];
  const steam = (c, x, y0, y1, ph = 0) => {
    for (let y = y0; y <= y1; y++) if ((y + ph) % 7 < 5 && !c.get(x + W6[(y + ph) % 6], y)) c.set(x + W6[(y + ph) % 6], y, C.ghost);
  };

  /* ---------- helpers of this batch ---------- */
  /** Tones across a round body standing up (a can, a cup, a bottle): u from 0 (its left edge) to 1 (its right). */
  const band = (u, p) => (u < 0.08 ? p.m : u < 0.2 ? p.hi : u < 0.38 ? p.l : u < 0.66 ? p.m : u < 0.86 ? p.d : p.dd);
  /** A round body standing up from row y0 to y1, half(y) wide about cx; p: a palette or (x, y, u) => palette. */
  const upright = (c, cx, y0, y1, half, p) => {
    for (let y = y0; y <= y1; y++) {
      const h = half(y),
        a = Math.ceil(cx - h),
        b = Math.floor(cx + h);
      for (let x = a; x <= b; x++) {
        const u = b > a ? (x - a) / (b - a) : 0.5,
          q = typeof p === 'function' ? p(x, y, u) : p;
        if (q) c.set(x, y, band(u, q));
      }
    }
  };
  /** A plate seen a little from above, its foot on the bottom row. */
  const plate = (c, cy = 25.4, rx = 12.6) => {
    form(c, ov(14.5, cy, rx, 2.2), CW, 0.2);
    each(c, (x, y) => ov(14.5, cy - 0.4, rx - 1.2, 1.4)(x, y) && c.set(x, y, x < 10 ? CW.hi : CW.l));
  };
  /** A small round berry or bead: three by three, lit from the upper left. */
  const bead = (c, x, y, p) => {
    c.rect(x - 1, y - 1, x + 1, y + 1, p.d);
    c.set(x - 1, y - 1, p.l);
    c.set(x, y - 1, p.m);
    c.set(x - 1, y, p.m);
    c.set(x, y, p.m);
    c.set(x + 1, y + 1, p.dd);
    c.set(x - 1, y - 1, p.hi);
  };

  const PK = T('#fde0e6', '#f4b4c4', '#e08ca4', '#b86a86', '#864c66'), // pink icing, sugar
    SP = T('#fff4d0', '#f8e0a0', '#e8c478', '#c09c58', '#8c7040'), // sponge
    FL = T('#fffbe0', '#f8e08a', '#eeb050', '#d07a30', '#a04e20'), // a flame
    RC = T('#f8a490', '#de5e50', '#bc3c3e', '#902a34', '#621e28'), // candy red, ketchup
    CR = T('#fffbf0', '#f6eedc', '#e0d4b8', '#b8aa90', '#8a7e6a'), // cream
    OR = T('#fcc890', '#f09850', '#d4763a', '#a8582e', '#783e24'), // orange
    YL = T('#fff4b0', '#f8dc68', '#e4bc44', '#b48e34', '#806428'), // lemon yellow
    WD = T('#f4dcb0', '#dcbc88', '#c09c68', '#94744c', '#6a5236'), // pale wood
    GL = T('#f4fafc', '#d4e8ee', '#a8c8d4', '#7c9eac', '#56727e'), // glass
    CO = T('#c09070', '#946448', '#704832', '#503224', '#342018'), // cocoa, chocolate
    SJ = T('#f68a84', '#d84a4e', '#b8303c', '#8a2232', '#5e1828'), // strawberry jam, strawberries, cherries
    MBL = T('#a8c4ec', '#6e94cc', '#4c70aa', '#384f80', '#283858'); // the blue of a carton, a cap, a band

  const LD = T('#787690', '#56546a', '#403e52', '#2e2c3a', '#201e28'), // black rubber, grip tape
    DK = T('#6a6878', '#46444f', '#33313b', '#25232c', '#1a1820'), // black lacquer, leather
    GD = T('#fff0a0', '#f0cc58', '#d4a438', '#a87c2c', '#785822'), // gold, brass
    SV = T('#ffffff', '#dcdfe6', '#b4b8c4', '#868a98', '#5c606c'), // silver
    BZ = T('#fcd0a0', '#e0a068', '#bc7c48', '#8c5a34', '#603c24'), // bronze
    RW = T('#e8b888', '#c48c5c', '#a06c44', '#784e32', '#523422'), // reddish wood
    GAP = hex('#2a2834'); // what shows between strings and through a net
  /** A straight rod for tube(): many points, so that its light runs along it unbroken. */
  const rod = (a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
  /** A turned shape standing up: a profile of [row, half width] points, joined straight. */
  const profile = (P) => (y) => {
    if (y <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * (y - P[i - 1][0])) / (P[i][0] - P[i - 1][0]);
    return P[P.length - 1][1];
  };

  /* ---------- prizes and sport ---------- */
  {
    icon('medal-bronze', (c) => {
      c.poly([[4, 2], [9, 2], [16, 13], [11, 13]], RC.m);
      c.line(4, 2, 11, 13, RC.l);
      c.line(9, 2, 16, 13, RC.d);
      c.poly([[20, 2], [25, 2], [18, 13], [13, 13]], MBL.m);
      c.line(20, 2, 13, 13, MBL.l);
      c.line(25, 2, 18, 13, MBL.d);
      c.rect(12, 13, 17, 14, BZ.d);
      form(c, ov(14.5, 21, 6.8, 6.8), BZ, -0.1);
      each(c, (x, y) => ov(14.5, 21, 5.2, 5.2)(x, y) && !ov(14.5, 21, 4.4, 4.4)(x, y) && c.set(x, y, x + y < 35 ? BZ.d : BZ.l));
      // three raised pips for the third place, set in a triangle: each lit above, shadowed below
      for (const [x, y] of [[14, 18], [11, 22], [17, 22]]) {
        c.rect(x, y, x + 1, y + 1, BZ.l);
        c.set(x, y, BZ.hi);
        c.set(x + 1, y + 1, BZ.m);
        c.row(y + 2, x, x + 1, BZ.dd);
        c.set(x + 2, y + 1, BZ.dd);
      }
    });

    icon('podium', (c) => {
      const block = (x0, x1, top, p, pips) => {
        c.rect(x0, top, x1, 27, p.m);
        c.row(top, x0, x1, p.hi); // the top, catching the light
        c.row(top + 1, x0, x1, p.l);
        c.col(x0, top + 2, 27, p.l);
        c.col(x1, top + 2, 27, p.d);
        c.row(27, x0, x1, p.dd);
        for (let i = 0; i < pips; i++) {
          const y = top + 4 + i * 3,
            x = Math.round((x0 + x1) / 2);
          c.rect(x - 1, y, x, y + 1, p.dd);
          c.set(x - 1, y, p.d);
        }
      };
      block(3, 10, 14, SV, 2);
      block(19, 26, 18, BZ, 3);
      block(10, 19, 7, GD, 1);
      c.col(10, 14, 27, GD.l);
      c.col(19, 18, 27, GD.d);
    });

    icon('football-goal', (c) => {
      // the net behind the frame: dark through its holes, its cords pale
      for (let y = 8; y <= 26; y++)
        for (let x = 5; x <= 24; x++) c.set(x, y, x % 3 === 0 || y % 3 === 0 ? (x + y) % 2 ? CR.m : CR.l : GAP);
      for (let x = 5; x <= 24; x++) c.set(x, 26, ST.d); // the bar along the ground at the back
      // the posts and the crossbar
      c.rect(3, 6, 26, 7, CW.l);
      c.row(6, 3, 26, CW.hi);
      c.rect(3, 6, 4, 27, CW.l);
      c.col(3, 6, 27, CW.hi);
      c.rect(25, 6, 26, 27, CW.m);
      c.col(26, 8, 27, CW.d);
    });

    icon('basketball-hoop', (c) => {
      // the board
      c.rect(4, 2, 25, 12, CW.l);
      c.row(2, 4, 25, CW.hi);
      c.col(4, 2, 12, CW.hi);
      c.col(25, 3, 12, CW.d);
      c.row(12, 4, 25, CW.d);
      for (const [a, b] of [[11, 6], [18, 6]]) c.col(a, b, 11, RC.m);
      c.row(6, 11, 18, RC.m);
      // the pole behind
      c.rect(13, 20, 16, 27, ST.m);
      c.col(13, 20, 27, ST.l);
      c.col(16, 20, 27, ST.d);
      c.row(27, 11, 18, ST.dd);
      // the net, tapering
      for (let y = 14; y <= 21; y++) {
        const h = 6.4 - (y - 14) * 0.42;
        for (let x = Math.ceil(14.5 - h); x <= Math.floor(14.5 + h); x++) c.set(x, y, (x + y) % 3 === 0 || (x - y + 30) % 3 === 0 ? (x < 14 ? CW.hi : CW.m) : GAP);
      }
      // the rim
      each(c, (x, y) => ov(14.5, 13, 7, 1.8)(x, y) && !ov(14.5, 12.8, 5.6, 0.9)(x, y) && c.set(x, y, y < 13 ? OR.m : x < 12 ? OR.l : OR.d));
    });

    icon('dartboard', (c) => {
      const cx = 14.5,
        cy = 14.5;
      each(c, (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        if (r > 12.4) return;
        const a = Math.atan2(y - cy, x - cx),
          s = Math.floor(((a + Math.PI) / (2 * Math.PI)) * 20 + 0.5) % 2;
        let col;
        if (r > 10.6) col = r > 11.6 ? DK.d : DK.m; // the black rim
        else if (r > 9.4 || (r > 5.6 && r < 6.8)) col = s ? RC.m : LT.m; // the doubles and the trebles
        else if (r < 1.5) col = RC.m; // the bull
        else if (r < 2.8) col = LT.m;
        else col = s ? DK.l : CR.l;
        c.set(x, y, col);
      });
      dots(c, '6,6 7,5 5,8', DK.hi);
      // a dart in the treble, its flights towards us
      c.line(18, 11, 21, 7, ST.l);
      c.line(21, 7, 22, 6, RC.d);
      c.rect(22, 3, 23, 6, RC.m);
      c.rect(21, 4, 24, 5, RC.l);
      c.set(23, 3, RC.hi);
    });

    icon('archery-target', (c) => {
      // the stand: two legs and a third behind
      c.line(8, 15, 4, 27, RW.m);
      c.line(9, 15, 5, 27, RW.d);
      c.line(21, 15, 25, 27, RW.m);
      c.line(20, 15, 24, 27, RW.l);
      c.line(14, 18, 14, 26, RW.d);
      // the face, ring by ring
      const R = 10.6,
        RING = [GD, RC, MBL, DK, CW];
      each(c, (x, y) => {
        const r = Math.hypot(x - 14.5, y - 12.5) / R;
        if (r > 1) return;
        const p = RING[Math.min(4, Math.floor(r * 5))],
          edge = (r * 5) % 1 > 0.86;
        c.set(x, y, edge ? p.d : x + y < 25 ? p.l : p.m);
      });
      // an arrow in the gold
      c.line(15, 12, 22, 5, WD.l);
      c.line(16, 12, 23, 5, WD.d);
      c.rect(22, 3, 24, 5, RC.m);
      c.set(22, 3, RC.l);
      c.set(25, 2, RC.l);
      c.set(25, 4, RC.d);
      c.set(24, 2, RC.m);
    });

    icon(
      'fishing-rod',
      (c) => {
        const pts = rod([3.4, 26.4, 1.5], [21.6, 3.2, 0.6], 20);
        tube(c, pts, RW);
        each(c, (x, y) => {
          const b = tubeAt(pts, x, y);
          if (b.q <= 1 && b.i < 5) c.set(x, y, b.s < -0.3 ? WD.l : b.s < 0.4 ? WD.m : WD.d); // the cork handle
        });
        // the reel
        form(c, ov(9.6, 21.8, 2.6, 2.6), ST);
        c.set(9, 21, ST.hi);
        c.set(11, 23, DK.m);
        for (const [x, y] of [[13, 15], [16, 11], [19, 7]]) c.set(x + 1, y + 1, ST.l); // the guides the line runs through
        // the float
        form(c, ov(24.5, 21.4, 2, 2.6), { l: RC.l, m: RC.m, d: RC.d, dd: RC.dd });
        each(c, (x, y) => ov(24.5, 21.4, 2, 2.6)(x, y) && y >= 22 && c.set(x, y, x < 24 ? CW.hi : CW.m));
        c.col(24, 17, 18, DK.m);
      },
      (c) => {
        // the line hangs from the tip to the float
        c.line(22, 2, 24, 4, C.ghost);
        c.line(25, 5, 25, 15, C.ghost);
      }
    );

    icon('swim-ring', (c) => {
      const cx = 14.5,
        cy = 16;
      each(c, (x, y) => {
        const u = (x - cx) / 12.6,
          v = (y - cy) / 9.2,
          r = Math.hypot(u, v);
        if (r > 1 || r < 0.44) return;
        const t = (r - 0.72) / 0.28, // across the tube: -1 at the hole, 1 at the outside
          seg = Math.floor(((Math.atan2(v, u) + Math.PI) / (2 * Math.PI)) * 8 + 0.5) % 2,
          p = seg ? CW : RC,
          k = (u + v) * 0.5 + t * t * 0.7 - (1 - Math.abs(t)) * 0.3 + (v < 0 && t < 0 ? 0.4 : 0);
        c.set(x, y, k < -0.25 ? p.hi : k < 0.15 ? p.l : k < 0.5 ? p.m : k < 0.8 ? p.d : p.dd);
      });
    });

    const flag = (slug, fn) => add(slug, { res: 3, w: 30, h: 30, back: false, f: (c) => (fn(c), settle(c, slug)) });
    flag('chequered-flag', (c) => {
      c.rect(4, 3, 5, 27, WD.m); // the pole
      c.col(4, 3, 27, WD.l);
      form(c, ov(4.5, 2.6, 1.6, 1.4), GD); // its knob
      for (let x = 6; x <= 25; x++) {
        const w = 1.6 * Math.sin(((x - 6) / 19) * Math.PI * 2),
          slope = Math.cos(((x - 6) / 19) * Math.PI * 2);
        for (let y = 4; y <= 17; y++) {
          const yy = Math.round(y + w),
            sq = (Math.floor((x - 6) / 3) + Math.floor((y - 4) / 3)) % 2;
          c.set(x, yy, sq ? (slope > 0.3 ? DK.d : DK.m) : slope > 0.3 ? CW.m : slope < -0.3 ? CW.hi : CW.l);
        }
      }
    });

    icon('jump-rope', (c) => {
      tube(c, smooth([[6.5, 10], [6.2, 16], [7.6, 22], [11, 25.6], [14.5, 26.4], [18, 25.6], [21.4, 22], [22.8, 16], [22.5, 10]], 0.9), MBL);
      for (const x of [5, 21]) {
        c.rect(x, 3, x + 2, 10, RC.m); // the handles
        c.col(x, 3, 10, RC.l);
        c.col(x + 2, 3, 10, RC.d);
        c.row(3, x, x + 2, CW.l); // their caps
        c.row(4, x, x + 2, CW.m);
        c.set(x + 1, 7, RC.dd);
      }
    });

    icon('frisbee', (c) => {
      form(c, (x, y) => ov(14.5, 16.4, 12.6, 4.8)(x, y) && y >= 16, { l: OR.m, m: OR.d, d: OR.dd, dd: OR.dd }); // the rim, under
      each(c, (x, y) => {
        if (!ov(14.5, 15, 12.4, 4.4)(x, y)) return;
        const r = Math.hypot((x - 14.5) / 12.4, (y - 15) / 4.4);
        c.set(x, y, r > 0.88 ? OR.m : Math.abs(r - 0.7) < 0.07 ? OR.m : x - y * 2 < -14 ? OR.hi : OR.l);
      });
      dots(c, '7,13 8,12 10,12', CR.hi);
    });
  }

  /* ---------- music ---------- */
  {
    /** Along the neck of a guitar or a violin: from the body at (x0, y0) to the head at (x1, y1). */
    const neckDir = (x0, y0, x1, y1) => {
      const l = Math.hypot(x1 - x0, y1 - y0);
      return [(x1 - x0) / l, (y1 - y0) / l];
    };
    icon('acoustic-guitar', (c) => {
      const [dx, dy] = neckDir(9, 21, 24, 4),
        body = any(ov(9.4, 20.6, 6.6, 6.6), ov(9.4 + dx * 7, 20.6 + dy * 7, 5, 5));
      form(c, body, WD, -0.1);
      each(c, (x, y) => body(x, y) && (!body(x - 1, y) || !body(x + 1, y) || !body(x, y + 1) || !body(x, y - 1)) && c.set(x, y, RW.d)); // the binding
      form(c, ov(9.4 + dx * 5.2, 20.6 + dy * 5.2, 2.2, 2.2), flat(DK.dd)); // the sound hole
      each(c, (x, y) => ov(9.4 + dx * 5.2, 20.6 + dy * 5.2, 3, 3)(x, y) && !ov(9.4 + dx * 5.2, 20.6 + dy * 5.2, 2.3, 2.3)(x, y) && c.set(x, y, RW.m)); // the rosette
      c.line(5, 21, 8, 24, DK.m); // the bridge
      c.line(6, 21, 9, 24, RW.d);
      tube(c, rod([13.2, 15.6, 1.2], [22.4, 5.4, 1.2], 14), { hi: RW.m, l: RW.m, m: RW.d, d: RW.dd, dd: RW.dd }); // the neck
      for (let i = 1; i < 6; i++) c.set(13.6 + i * 1.6, 15.2 - i * 1.8, CR.d); // frets
      tube(c, rod([22.2, 5.6, 1.6], [24.2, 3.6, 1.6], 4), RW); // the head
      dots(c, '22,4 25,5 21,6', ST.l); // pegs
      c.line(7, 22, 22, 5, CR.m); // the strings
    });

    icon('electric-guitar', (c) => {
      const body = any(ov(10, 20.4, 7.4, 6.4), ov(15.6, 14.6, 2.4, 3.6), ov(10.4, 13.6, 2.4, 3.2), ov(7, 17, 4.4, 4.4));
      form(c, body, RC, -0.1);
      form(c, ov(11, 19.6, 4.4, 3.6), { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d }); // the pickguard
      for (const [x, y] of [[9, 19], [12, 16.6]]) {
        c.rect(x, y, x + 3, y + 1, DK.m); // pickups
        c.row(y, x, x + 3, DK.l);
      }
      c.rect(6, 22, 9, 23, ST.l); // the bridge
      dots(c, '13,23 15,22 15,24', CR.hi); // knobs
      tube(c, rod([13.6, 15.4, 1.1], [22, 6.2, 1.1], 14), WD); // the neck, maple
      for (let i = 1; i < 6; i++) c.set(14 + i * 1.5, 14.8 - i * 1.65, RW.d);
      tube(c, rod([22, 6.2, 1.5], [24.8, 2.8, 1.8], 4), DK); // the head
      dots(c, '21,4 23,2 25,5', ST.l);
      c.line(8, 22, 22, 6, CR.d);
    });

    icon('drum', (c) => {
      // the shell
      for (let y = 12; y <= 25; y++)
        for (let x = 3; x <= 26; x++) {
          const u = (x - 14.5) / 11.6;
          if (Math.abs(u) > 1 || y > 23 + 2.4 * Math.sqrt(1 - u * u)) continue;
          c.set(x, y, band((u + 1) / 2, RC));
        }
      // the cords between the hoops
      for (let x = 4; x <= 25; x++) {
        const u = (x - 14.5) / 11.6,
          lift = 2.4 * Math.sqrt(Math.max(0, 1 - u * u)),
          k = (x - 4) % 6,
          y = 14 + lift * 0.9 + (k < 3 ? k * 2.6 : (6 - k) * 2.6);
        c.set(x, y, CR.l);
        c.set(x, Math.round(12 + lift) + 1, GD.m); // the top hoop
        c.set(x, Math.round(23 + lift) - 1, GD.d); // the bottom hoop
      }
      // the head
      each(c, (x, y) => ov(14.5, 12, 11.8, 3)(x, y) && c.set(x, y, x < 9 ? CR.hi : y > 12 && x > 18 ? CR.m : CR.l));
      // two sticks across it
      tube(c, rod([4, 3.6, 1], [17, 10.4, 1], 12), WD);
      tube(c, rod([25, 3.6, 1], [12, 10.4, 1], 12), WD);
      dots(c, '4,3 25,3', WD.hi);
    });

    icon('drum-kit', (c) => {
      // the cymbals on their stands
      for (const [x, s] of [[6, 1], [23, -1]]) {
        c.col(x, 6, 26, ST.d);
        c.col(x + s, 26, 27, ST.m);
        c.col(x - s, 26, 27, ST.m);
        each(c, (px, py) => ov(x, 5, 4.6, 1.2)(px, py) && c.set(px, py, py < 5 ? GD.l : px < x ? GD.m : GD.d));
        c.set(x, 4, GD.hi);
      }
      // the bass drum, its front to us
      form(c, ov(14.5, 20, 7.6, 7.2), RC, 0);
      each(c, (x, y) => ov(14.5, 20, 6, 5.8)(x, y) && c.set(x, y, x + y < 32 ? CR.hi : x + y > 40 ? CR.m : CR.l));
      each(c, (x, y) => ov(14.5, 20, 3.6, 3.4)(x, y) && !ov(14.5, 20, 2.6, 2.4)(x, y) && c.set(x, y, MBL.m)); // a ring painted on it
      // two toms on top
      for (const x of [9.5, 19.5]) {
        upright(c, x, 10, 14, () => 3.6, RC);
        each(c, (px, py) => ov(x, 10, 3.6, 1.2)(px, py) && c.set(px, py, px < x ? CR.hi : CR.l));
      }
      c.rect(14, 11, 15, 13, ST.m); // the mount between them
    });

    const BR = T('#fff0a8', '#ecc860', '#cca040', '#9c7430', '#6c5024'); // brass
    icon('trumpet', (c) => {
      // the loop of tubing under the valves
      tube(c, smooth([[8, 16.5], [7, 19], [9, 21], [16, 21], [18, 19], [17.4, 16.5]], 1), BR);
      // the long pipe from the mouthpiece to the bell
      tube(c, rod([3, 15.5, 0.8], [18, 15.5, 1.1], 14), BR);
      // the bell
      each(c, (x, y) => {
        if (x < 17 || x > 26) return;
        const h = 1.1 + Math.pow((x - 17) / 9, 2.4) * 5.6;
        if (Math.abs(y - 15.5) > h) return;
        c.set(x, y, x === 26 ? (y < 15 ? BR.l : BR.d) : y < 14.5 - h * 0.3 ? BR.hi : y < 15.5 ? BR.l : y < 15.5 + h * 0.6 ? BR.m : BR.d);
      });
      c.col(26, 11, 20, BR.dd);
      c.col(25, 12, 19, BR.l);
      // three valves with their buttons
      for (const x of [10, 13, 16]) {
        c.rect(x, 10, x + 1, 17, BR.m);
        c.col(x, 10, 17, BR.l);
        c.rect(x - 1, 8, x + 2, 9, CR.l);
        c.row(8, x - 1, x + 2, CR.hi);
        c.col(x, 6, 7, BR.d);
      }
      c.rect(2, 14, 3, 17, BR.d); // the mouthpiece
      c.set(2, 15, BR.l);
    });

    icon('saxophone', (c) => {
      const pts = smooth(
        [[21.6, 4], [19.6, 5.6], [17.8, 8.4], [17.4, 12], [17.6, 17], [17, 21.5], [14.6, 24.8], [11, 25.6], [8.4, 23.4], [7.6, 19.6], [7.6, 16.4]],
        1
      ).map(([x, y], i, a) => [x, y, 0.9 + (i / (a.length - 1)) * 2.8]);
      tube(c, pts, BR);
      // the bell, open upwards
      each(c, (x, y) => ov(7.6, 14.6, 4.6, 1.8)(x, y) && c.set(x, y, ov(7.6, 14.8, 3.2, 1)(x, y) ? BR.dd : x < 7 ? BR.hi : BR.l));
      // keys down the body
      for (const y of [11, 14, 17, 20]) {
        c.set(16, y, CR.hi);
        c.set(17, y + 1, CR.m);
      }
      dots(c, '12,24 10,23 9,21', CR.l);
      c.rect(21, 3, 23, 4, DK.m); // the mouthpiece
      c.set(21, 3, DK.l);
    });

    const VN = T('#f8c088', '#dc8c4c', '#b8683a', '#8a4a2c', '#5e3220'); // varnished maple
    icon('violin', (c) => {
      const [dx, dy] = neckDir(9, 21, 24, 5),
        px = -dy,
        py = dx, // across the body
        at = (s, t) => [9.2 + dx * s + px * t, 21 + dy * s + py * t],
        body = (x, y) => {
          const s = (x - 9.2) * dx + (y - 21) * dy,
            t = (x - 9.2) * px + (y - 21) * py;
          if (s < -6 || s > 7.4) return false;
          // the outline: wide below, a waist, narrower above
          const w = s < 0 ? 5.6 * Math.sqrt(1 - (s / 6) ** 2) : s < 2.4 ? 5.6 - s * 0.9 + Math.max(0, s - 1.2) * 0.4 : 4.4 * Math.sqrt(Math.max(0, 1 - ((s - 2.6) / 4.8) ** 2)) + (s < 4 ? 0.4 : 0);
          return Math.abs(t) <= w;
        };
      form(c, body, VN, -0.1);
      each(c, (x, y) => body(x, y) && (!body(x - 1, y) || !body(x + 1, y) || !body(x, y - 1) || !body(x, y + 1)) && c.set(x, y, VN.dd));
      // the f-holes
      for (const s of [-1, 1]) {
        const [a, b] = at(1, s * 2.4),
          [e, f] = at(3.2, s * 2.2);
        c.line(a, b, e, f, DK.dd);
      }
      // the tailpiece, the bridge, the fingerboard, the scroll
      tube(c, rod([...at(-5, 0), 0.9], [...at(-2.4, 0), 1.1], 4), DK);
      const [bx, by] = at(-0.6, 0);
      c.line(bx - px * 2, by - py * 2, bx + px * 2, by + py * 2, WD.l);
      tube(c, rod([...at(1, 0), 1.1], [24, 5, 0.9], 14), DK);
      form(c, ov(24.4, 4.2, 1.8, 1.8), VN);
      c.set(24, 4, VN.dd);
      c.line(...at(-2.4, 0), 23, 6, CR.d); // the strings
    });

    icon('recorder', (c) => {
      const pts = rod([5, 26, 1.7], [23.4, 4.2, 1.4], 22);
      tube(c, pts, WD);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        if (Math.abs(b.i - 6) < 0.25 || Math.abs(b.i - 16) < 0.25) c.set(x, y, WD.dd); // the joints
      });
      for (const i of [8, 9.5, 11, 12.5, 14.2]) {
        const [x, y] = [5 + (18.4 * i) / 22, 26 - (21.8 * i) / 22];
        c.set(x - 0.6, y - 0.6, DK.dd); // finger holes
      }
      c.rect(19, 7, 20, 8, DK.d); // the window
      c.set(19, 7, DK.dd);
      dots(c, '23,3 24,3 24,4', WD.l); // the beak
    });

    const XY = [RC, OR, YL, LT, MBL, T('#d4b4ec', '#a888cc', '#8868ac', '#664c86', '#46345e')];
    icon('xylophone', (c) => {
      // the frame: two rails going back and narrowing
      c.line(3, 23, 23, 19, RW.d);
      c.line(3, 24, 23, 20, RW.dd);
      c.line(3, 11, 23, 15, RW.m);
      c.line(3, 10, 23, 14, RW.l);
      // the bars, longest on the left
      XY.forEach((p, i) => {
        const x0 = 3 + i * 3.6,
          top = 9 + i * 1.1,
          bot = 24 - i * 0.9;
        for (let x = Math.round(x0); x <= Math.round(x0) + 2; x++)
          for (let y = Math.round(top); y <= Math.round(bot); y++) c.set(x, y, x === Math.round(x0) ? p.l : x === Math.round(x0) + 2 ? p.d : y === Math.round(top) ? p.hi : p.m);
        c.set(Math.round(x0) + 1, Math.round(top) + 2, ST.l); // the pins
        c.set(Math.round(x0) + 1, Math.round(bot) - 2, ST.l);
      });
      // two beaters
      tube(c, rod([16, 6, 0.6], [25.4, 2.6, 0.6], 8), WD);
      tube(c, rod([18, 8, 0.6], [26, 5.6, 0.6], 8), WD);
      form(c, ov(15.6, 6.2, 1.7, 1.7), RC);
      form(c, ov(17.6, 8.2, 1.7, 1.7), RC);
    });

    icon('tambourine', (c) => {
      // the wooden hoop: its side, then the skin on top
      for (let x = 3; x <= 26; x++) {
        const u = (x - 14.5) / 11.6;
        if (Math.abs(u) > 1) continue;
        const y0 = Math.round(14 + 8 * Math.sqrt(1 - u * u));
        for (let y = y0 - 3; y <= y0 + 1; y++) c.set(x, y, band((u + 1) / 2, RW));
      }
      each(c, (x, y) => ov(14.5, 14, 11.8, 8)(x, y) && c.set(x, y, ov(14.5, 14, 10.2, 6.6)(x, y) ? (x + y < 22 ? CR.hi : x + y > 36 ? CR.m : CR.l) : y < 14 ? RW.l : RW.m));
      // jingles set into the hoop
      for (const a of [0.35, 0.95, 1.57, 2.19, 2.79]) {
        const x = 14.5 + Math.cos(a) * 11.6,
          y = 14 + Math.sin(a) * 8 + 1.4;
        c.rect(x - 1, y - 1, x + 1, y + 1, GD.m);
        c.set(x - 1, y - 1, GD.hi);
        c.set(x + 1, y + 1, GD.d);
      }
    });

    icon('maracas', (c) => {
      const one = (hx, hy, ex, ey, p, s) => {
        tube(c, rod([ex, ey, 1], [hx, hy, 1.2], 10), RW); // the handle
        form(c, rot(ov(hx, hy - 3.6, 4.4, 5.4), hx, hy - 3.6, s * 0.25), p, -0.1);
        each(c, (x, y) => rot(ov(hx, hy - 3.6, 4.4, 5.4), hx, hy - 3.6, s * 0.25)(x, y) && Math.abs(y - (hy - 3.6) - Math.sin(x * 1.6) * 0.8) < 0.6 && c.set(x, y, YL.l)); // a painted zigzag
        dots(c, `${Math.round(hx - 1)},${Math.round(hy - 7)} ${Math.round(hx + 2)},${Math.round(hy - 5)} ${Math.round(hx - 2)},${Math.round(hy - 1)} ${Math.round(hx + 1)},${Math.round(hy)}`, YL.m);
      };
      one(9, 12, 12, 26, RC, 1);
      one(20, 13, 17, 27, LT, -1);
    });

    icon('microphone', (c) => {
      upright(c, 14.5, 15, 27, (y) => 3.4 - (y - 15) * 0.09, DK); // the handle
      c.rect(16, 18, 16, 20, CR.l); // the switch
      upright(c, 14.5, 13, 14, () => 4, GD); // the band under the head
      each(c, (x, y) => {
        const dx = (x - 14.5) / 6.2,
          dy = (y - 7.4) / 6.2;
        if (dx * dx + dy * dy > 1) return;
        const grid = (x + y) % 2 === 0, // the mesh of the head
          t = (dx + dy) * 0.7 + (dx * dx + dy * dy) * 0.3;
        c.set(x, y, grid ? (t < -0.3 ? ST.hi : t < 0.3 ? ST.l : ST.m) : t < 0 ? ST.m : ST.d);
      });
      dots(c, '11,4 12,3', CW.hi);
    });

    icon('harp', (c) => {
      // the space inside the frame, its strings
      for (let x = 7; x <= 22; x++) {
        const top = Math.round(6 + ((x - 7) / 15) * 6 + Math.sin(((x - 7) / 15) * Math.PI) * -2),
          bot = Math.round(26 - ((x - 7) / 15) * 11);
        for (let y = top; y <= bot; y++) c.set(x, y, x % 2 ? (x % 6 === 1 ? RC.l : x % 6 === 3 ? MBL.l : CR.l) : GAP);
      }
      // the pillar, the neck curling over, the sound box
      c.rect(4, 4, 6, 27, GD.m);
      c.col(4, 4, 27, GD.l);
      c.col(6, 4, 27, GD.d);
      tube(c, smooth([[5, 4.4], [9, 3.4], [13, 6], [17, 8.6], [21, 9.4], [24.4, 12]], 1.4), GD);
      form(c, ov(24.6, 11.4, 2, 2), GD); // the scroll
      c.set(24, 11, GD.dd);
      tube(c, rod([8, 26.4, 1.6], [24, 13.6, 2.2], 16), RW);
      c.rect(3, 26, 10, 27, RW.d); // the foot
      c.row(26, 3, 10, RW.m);
    });
  }

  /* ---------- a toy ---------- */
  {
    const TD = T('#e0b080', '#bc8854', '#9a6a3e', '#744e2e', '#4e3420'),
      TL = T('#fcecd0', '#f0d4a8', '#d8b484', '#ac8a60', '#7c6444');
    icon('teddy-bear', (c) => {
      const bear = any(ov(14.5, 9.6, 6.4, 5.8), ov(8.6, 5, 2.6, 2.6), ov(20.4, 5, 2.6, 2.6), ov(14.5, 20.4, 7.4, 6.8), ov(7.4, 18, 2.8, 4), ov(21.6, 18, 2.8, 4), ov(9.4, 25, 3.6, 2.6), ov(19.6, 25, 3.6, 2.6));
      form(c, bear, TD, 0);
      pores(c, bear, TD, 3, 5, 7); // the fur
      form(c, ov(8.6, 5, 1.2, 1.2), flat(TL.m)); // inside the ears
      form(c, ov(20.4, 5, 1.2, 1.2), flat(TL.d));
      form(c, ov(14.5, 21.6, 4, 4.2), TL, 0.1); // the tummy
      form(c, ov(8.6, 25.4, 2, 1.6), TL); // the paws of the feet
      form(c, ov(20.4, 25.4, 2, 1.6), TL, 0.2);
      form(c, ov(14.5, 11.6, 2.8, 2), TL); // the muzzle
      c.row(10, 14, 15, DK.dd); // the nose
      c.set(14, 10, DK.l);
      c.set(11, 8, DK.dd); // the eyes
      c.set(18, 8, DK.dd);
      c.set(11, 7, CR.hi);
      // a bow at the neck
      c.rect(11, 14, 13, 16, RC.m);
      c.rect(16, 14, 18, 16, RC.d);
      c.rect(14, 15, 15, 15, RC.dd);
      c.set(11, 14, RC.l);
    });
  }

  return done();
};
