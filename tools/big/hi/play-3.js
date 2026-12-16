/* Sports, music & toys, part 3 — a doll, wind-up toys, blocks and bricks, a yo-yo and a top, a kite and balloons, a
 * rocking horse, a jack in the box, puzzles and games, marbles, a paper plane, beach toys and a party, drawn again
 * finer than the stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each. A balloon
 * floats on its string and a kite on its tail: those are drawn where they belong rather than set on the bottom edge,
 * and their strings come after the outline, one pixel thin. The helpers are the ones of meals-2 and meals-3. */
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
  const SK = T('#fde8d4', '#f6cfae', '#e4ae8c', '#bc8468', '#8a5c4c'), // a doll's skin
    HR = T('#fff2b4', '#f4d878', '#dcb450', '#b08838', '#7c5e2c'), // a doll's yellow hair
    TN = T('#eef4fa', '#c2d0e0', '#94a8c4', '#6a7e9e', '#4a5874'), // painted tin
    PU = T('#d4b4ec', '#a888cc', '#8868ac', '#664c86', '#46345e'), // violet
    KN = T('#8c8aa0', '#5e5c70', '#424052', '#2e2c3a', '#201e28'), // a black chess piece
    DK = T('#6a6878', '#46444f', '#33313b', '#25232c', '#1a1820'), // black lacquer
    GD = T('#fff0a0', '#f0cc58', '#d4a438', '#a87c2c', '#785822'), // gold, brass
    SV = T('#ffffff', '#dcdfe6', '#b4b8c4', '#868a98', '#5c606c'), // silver
    GAP = hex('#2a2834'); // a window, the dark inside of a box

  /* ---------- balls: each pixel is a point on a turning sphere, lit from the upper left ---------- */
  const LIGHT = (() => {
    const v = [-0.48, -0.62, 0.62],
      n = Math.hypot(...v);
    return v.map((a) => a / n);
  })();
  const isCol = (p) => typeof p === 'string' || Array.isArray(p) || (p && p.length === 3);
  /** pat(px, py, pz, nx, ny) gives a palette (shaded by the light) or one colour (left as it is) for the point of the ball. */
  const ball = (c, cx, cy, R, pat, rx = 0, ry = 0) => {
    const cX = Math.cos(rx),
      sX = Math.sin(rx),
      cY = Math.cos(ry),
      sY = Math.sin(ry);
    each(c, (x, y) => {
      const nx = (x - cx) / R,
        ny = (y - cy) / R,
        q = nx * nx + ny * ny;
      if (q > 1) return;
      const nz = Math.sqrt(1 - q);
      let px = nx,
        py = ny * cX - nz * sX,
        pz = ny * sX + nz * cX;
      [px, pz] = [px * cY + pz * sY, -px * sY + pz * cY];
      const p = pat(px, py, pz, nx, ny);
      if (!p) return;
      if (isCol(p)) return c.set(x, y, p);
      const lit = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      c.set(x, y, lit > 0.93 ? p.hi : lit > 0.62 ? p.l : lit > 0.3 ? p.m : lit > 0.02 ? p.d : p.dd);
    });
  };
  /** How much light falls on a point of a ball seen from the front (nx, ny from -1 to 1). */
  const litAt = (nx, ny) => nx * LIGHT[0] + ny * LIGHT[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LIGHT[2];
  /** A straight rod for tube(): many points, so that its light runs along it unbroken. */
  const rod = (a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
  /** A turned shape standing up: a profile of [row, half width] points, joined straight. */
  const profile = (P) => (y) => {
    if (y <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * (y - P[i - 1][0])) / (P[i][0] - P[i - 1][0]);
    return P[P.length - 1][1];
  };
  /** Inside a polygon of [x, y] corners, hollows and all. */
  const inPoly = (pts) => (x, y) => {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i],
        [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  /** A round body lying along x (a boiler, a log): its tones from the top row to the bottom one. */
  const lying = (c, x0, x1, y0, y1, p) => {
    for (let y = y0; y <= y1; y++) c.row(y, x0, x1, band(y1 > y0 ? (y - y0) / (y1 - y0) : 0.5, p));
  };
  /** A thread drawn after the outline, only where nothing is drawn yet (a string, a wire), one pixel wide. */
  const thread = (c, pts, col, col2) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n),
          y = Math.round(y0 + ((y1 - y0) * k) / n);
        if (x >= 0 && y >= 0 && x < c.w && y < c.h && !c.get(x, y)) c.set(x, y, col2 && (x + y) % 2 ? col2 : col);
      }
    }
  };
  /** Within the picture, with room for the outline? (for the things that are not settled on the bottom edge) */
  const within = (c, slug) => {
    let x0 = 99,
      x1 = -1,
      y0 = 99,
      y1 = -1;
    each(c, (x, y) => {
      if (!c.get(x, y)) return;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    });
    if (process.env.HI_CHECK && (x0 < 2 || x1 > c.w - 3 || y0 < 2 || y1 > c.h - 3)) console.warn(slug, 'leaves no room for the outline', x0, x1, y0, y1);
  };
  /** A thing drawn where it is meant to be, not set on the bottom edge (a balloon held by its string), or with more
   * to say: o.after draws what has no outline, o.back = false shows its front mirrored from behind. */
  const thing = (slug, fn, o = {}) =>
    add(slug, {
      res: 3,
      w: 30,
      h: 30,
      ...(o.back === false ? { back: false } : {}),
      f(c) {
        fn(c);
        if (o.settle === false) within(c, slug);
        else settle(c, slug);
      },
      after: o.after,
    });
  /** A small bow tied in a ribbon, five by five, its knot at x, y. */
  const bow = (c, x, y, p) => {
    for (const [dx, dy] of [[-2, -2], [-2, -1], [-1, -1], [-2, 0], [-1, 0], [-2, 1], [-1, 1], [-2, 2]]) c.set(x + dx, y + dy, dx === -2 && dy < 1 ? p.l : p.m);
    for (const [dx, dy] of [[2, -2], [2, -1], [1, -1], [2, 0], [1, 0], [2, 1], [1, 1], [2, 2]]) c.set(x + dx, y + dy, dy > 0 ? p.dd : p.d);
    c.set(x, y, p.l);
  };
  /** A wooden box seen a little from the left and above: its front from x0, y0 (s wide, t tall), d deep. */
  const crate = (c, x0, y0, s, t, d, front, top, side) => {
    for (let k = 1; k <= d; k++) for (let y = y0 - k; y <= y0 + t - 1 - k; y++) c.set(x0 + s - 1 + k, y, side(k, y));
    for (let r = 1; r <= d; r++) for (let x = x0 + r; x <= x0 + s - 1 + r; x++) c.set(x, y0 - r, top(x, r));
    for (let y = y0; y < y0 + t; y++) for (let x = x0; x < x0 + s; x++) c.set(x, y, front(x - x0, y - y0));
  };

  /* ---------- dolls and wind-up toys ---------- */
  {
    icon('doll', (c) => {
      // long yellow hair, falling behind the shoulders
      form(c, any(ov(14.5, 8.4, 6.6, 6.2), (x, y) => y >= 8 && y <= 16.4 && ((x >= 7.6 && x <= 10.4) || (x >= 18.6 && x <= 21.4))), HR, -0.1);
      // the dress, a bell to the knees, its sleeves puffed
      upright(c, 14.5, 15, 24, (y) => 3.4 + (y - 15) * 0.56, PK);
      form(c, ov(9.4, 16.4, 2, 1.8), PK, -0.3);
      form(c, ov(19.6, 16.4, 2, 1.8), PK, 0.2);
      c.row(15, 12, 17, CR.hi); // a round white collar
      c.row(16, 11, 13, CR.l);
      c.row(16, 16, 18, CR.m);
      c.row(19, 9, 20, MBL.m); // the sash, tied at the side
      c.row(19, 9, 12, MBL.l);
      c.set(20, 19, MBL.d);
      for (let x = 7; x <= 22; x++) c.set(x, 24, x % 2 ? CR.hi : CR.m); // the lace of the hem
      c.set(22, 24, CR.d);
      // the arms and the hands
      tube(c, rod([8.8, 17.4, 1.1], [7.8, 21.2, 1.1], 8), SK);
      tube(c, rod([20.2, 17.4, 1.1], [21.2, 21.2, 1.1], 8), SK);
      form(c, ov(7.8, 21.8, 1.3, 1.2), SK);
      form(c, ov(21.2, 21.8, 1.3, 1.2), SK, 0.3);
      // white stockings and red shoes
      c.rect(12, 25, 13, 25, CW.hi);
      c.rect(16, 25, 17, 25, CW.m);
      c.rect(11, 26, 13, 27, RC.m);
      c.rect(16, 26, 18, 27, RC.d);
      c.set(11, 26, RC.l);
      c.row(27, 11, 13, RC.d);
      c.row(27, 16, 18, RC.dd);
      // the face, the fringe across the brow
      c.rect(13, 14, 16, 14, SK.d);
      const face = ov(14.5, 9.2, 4.4, 4.6);
      form(c, face, SK, -0.25);
      each(c, (x, y) => face(x, y) && y <= (x % 3 === 0 ? 6 : 7) && c.set(x, y, x < 13 ? HR.l : x < 17 ? HR.m : HR.d));
      c.rect(11, 9, 12, 10, DK.dd); // big glass eyes, the light in them
      c.rect(16, 9, 17, 10, DK.dd);
      c.set(11, 9, MBL.hi);
      c.set(16, 9, MBL.hi);
      c.set(11, 11, PK.m); // cheeks
      c.set(18, 11, PK.d);
      c.set(14, 12, RC.m); // a small red mouth
      c.set(15, 12, RC.d);
    });

    icon('toy-train', (c) => {
      // the plank it all stands on
      c.rect(3, 19, 25, 21, WD.m);
      c.row(19, 3, 25, WD.l);
      c.row(21, 3, 25, WD.d);
      dots(c, '6,20 7,20 13,20 19,20 20,20 24,20', WD.d);
      c.rect(26, 20, 27, 20, ST.d); // the hook behind
      c.set(2, 20, RC.d); // and the buffer in front
      // the boiler, its round front, the funnel and the dome
      lying(c, 4, 15, 12, 18, RC);
      form(c, ov(4, 15, 1.4, 3.4), RC, 0.5);
      c.set(3, 15, GD.m); // the lamp
      c.rect(6, 8, 9, 11, DK.m);
      c.col(6, 8, 11, DK.l);
      c.col(9, 8, 11, DK.dd);
      c.rect(5, 6, 10, 7, DK.m);
      c.row(6, 5, 10, DK.l);
      c.set(10, 7, DK.dd);
      c.rect(11, 10, 13, 11, YL.m);
      c.set(11, 10, YL.hi);
      c.set(12, 10, YL.l);
      c.set(13, 11, YL.d);
      c.row(16, 5, 15, GD.m); // a brass band round the boiler
      c.set(15, 16, GD.d);
      // the cab, its window and the roof over it
      c.rect(15, 8, 24, 18, MBL.m);
      c.col(15, 8, 18, MBL.l);
      c.col(23, 8, 18, MBL.d);
      c.col(24, 8, 18, MBL.dd);
      c.rect(18, 10, 21, 13, GAP);
      c.set(18, 10, GL.m);
      c.set(19, 10, GL.d);
      c.set(18, 11, GL.d);
      c.rect(14, 6, 25, 7, YL.m);
      c.row(6, 14, 25, YL.l);
      c.set(25, 7, YL.d);
      // the wheels: black, with brass hubs
      const wheel = (cx, cy, r) => {
        form(c, ov(cx, cy, r, r), DK, -0.15);
        c.rect(Math.round(cx) - 1, Math.round(cy) - 1, Math.round(cx), Math.round(cy), GD.m);
        c.set(Math.round(cx) - 1, Math.round(cy) - 1, GD.hi);
        c.set(Math.round(cx), Math.round(cy), GD.d);
      };
      wheel(7.5, 24.2, 2.9);
      wheel(13.5, 24.2, 2.9);
      wheel(21, 23.6, 3.5);
    });

    icon('toy-robot', (c) => {
      const plate = (x0, y0, x1, y1, p) => {
        c.rect(x0, y0, x1, y1, p.m);
        c.row(y0, x0, x1, p.hi);
        c.col(x0, y0 + 1, y1, p.l);
        c.col(x1, y0 + 1, y1, p.d);
        c.row(y1, x0 + 1, x1, p.dd);
      };
      // the antenna and its red lamp
      c.col(14, 4, 5, ST.m);
      c.col(15, 4, 5, ST.d);
      c.rect(13, 2, 16, 3, RC.m);
      c.set(13, 2, RC.hi);
      c.set(14, 2, RC.l);
      c.row(3, 15, 16, RC.d);
      // the head: bolts for ears, round lamps for eyes, a grille for a mouth
      plate(9, 6, 20, 13, TN);
      c.rect(7, 8, 8, 11, RC.m);
      c.col(7, 8, 11, RC.l);
      c.rect(21, 8, 22, 11, RC.d);
      c.col(22, 8, 11, RC.dd);
      for (const ex of [11, 16]) {
        c.rect(ex, 7, ex + 2, 9, DK.d);
        dots(c, `${ex + 1},7 ${ex},8 ${ex + 2},8 ${ex + 1},9`, YL.m);
        c.set(ex + 1, 8, YL.hi);
      }
      c.rect(12, 11, 17, 12, DK.d);
      for (let x = 13; x <= 17; x += 2) c.col(x, 11, 12, TN.l);
      dots(c, '10,7 19,7 10,12 19,12', TN.hi); // rivets
      // the neck and the body, a panel of lamps on its chest
      c.row(14, 12, 17, ST.d);
      c.set(12, 14, ST.m);
      plate(8, 15, 21, 22, TN);
      c.rect(10, 16, 19, 20, DK.m);
      c.row(16, 10, 19, DK.d);
      c.rect(11, 17, 12, 18, RC.m);
      c.set(11, 17, RC.hi);
      c.rect(14, 17, 15, 18, YL.m);
      c.set(14, 17, YL.hi);
      c.rect(17, 17, 18, 18, LT.m);
      c.set(17, 17, LT.hi);
      c.row(20, 11, 18, DK.dd);
      dots(c, '9,16 20,16 9,21 20,21', TN.hi);
      // legs and big red feet
      c.rect(10, 23, 12, 25, ST.d);
      c.col(10, 23, 25, ST.m);
      c.rect(17, 23, 19, 25, ST.d);
      c.col(17, 23, 25, ST.m);
      c.rect(8, 26, 13, 27, RC.m);
      c.row(26, 8, 13, RC.l);
      c.row(27, 9, 13, RC.d);
      c.rect(16, 26, 21, 27, RC.m);
      c.row(26, 16, 21, RC.l);
      c.row(27, 17, 21, RC.d);
      // one arm down, one waving, pincers for hands
      tube(c, rod([7.2, 16.6, 1.2], [5.8, 20.6, 1.2], 8), TN);
      c.rect(4, 21, 7, 22, ST.m);
      c.set(4, 21, ST.l);
      c.set(4, 23, ST.d);
      c.set(7, 23, ST.dd);
      tube(c, rod([21.8, 16.4, 1.2], [24.6, 11.4, 1.2], 8), TN);
      c.rect(23, 9, 26, 10, ST.m);
      c.set(23, 9, ST.l);
      c.set(23, 8, ST.l);
      c.set(26, 8, ST.d);
      form(c, ov(7.2, 16.4, 1.5, 1.5), RC, -0.2);
      form(c, ov(21.8, 16.4, 1.5, 1.5), RC, 0.2);
      // the key that winds it up, at its side
      c.row(20, 22, 23, GD.d);
      form(c, ov(25.2, 18.6, 1.4, 1.5), GD, -0.2);
      form(c, ov(25.2, 21.6, 1.4, 1.5), GD, 0.2);
      c.rect(24, 20, 25, 20, GD.m);
    });
  }

  /* ---------- blocks and bricks ---------- */
  {
    const SHAPES = {
      circle: ['.####.', '######', '######', '######', '######', '.####.'],
      triangle: ['..##..', '..##..', '.####.', '.####.', '######', '######'],
      plus: ['..##..', '..##..', '######', '######', '..##..', '..##..'],
    };
    /** A raised shape on a face: lit on its upper left, a shadow on its lower right. */
    const mark = (c, x0, y0, rows) => {
      const at = (i, j) => rows[j] && rows[j][i] === '#';
      for (let j = 0; j < rows.length; j++)
        for (let i = 0; i < rows[j].length; i++) {
          if (!at(i, j)) continue;
          c.set(x0 + i, y0 + j, !at(i + 1, j) || !at(i, j + 1) ? CR.d : !at(i - 1, j) || !at(i, j - 1) ? CR.hi : CR.l);
        }
    };
    icon('building-blocks', (c) => {
      const block = (x0, y0, p, shape) => {
        crate(
          c,
          x0,
          y0,
          10,
          10,
          3,
          (i, j) =>
            i === 0 || j === 0 ? (i + j === 0 ? WD.hi : WD.l) : i === 9 || j === 9 ? WD.d : i === 1 || j === 1 ? p.l : i === 8 || j === 8 ? p.d : p.m,
          (x, r) => (r === 1 ? WD.hi : WD.l),
          (k) => (k === 1 ? WD.d : WD.dd),
        );
        mark(c, x0 + 2, y0 + 2, SHAPES[shape]);
      };
      block(3, 17, MBL, 'triangle');
      block(13, 17, LT, 'plus');
      block(8, 7, RC, 'circle');
    });

    icon('toy-brick', (c) => {
      const X0 = 3,
        Y0 = 17,
        S = 19;
      crate(
        c,
        X0,
        Y0,
        S,
        10,
        5,
        (i, j) => (j === 0 ? RC.l : i === 0 ? RC.l : j === 9 ? RC.d : RC.m),
        (x, r) => (r === 1 ? RC.hi : RC.l),
        (k, y) => (y >= Y0 + 9 - k ? RC.dd : RC.d),
      );
      // two rows of four studs on its top
      for (const r of [4, 2])
        for (const u of [2, 7, 12, 17]) {
          const x = X0 + u + r,
            y = Y0 - r;
          if (x + 2 <= X0 + S - 1 + r) c.set(x + 2, y, RC.m); // its shadow on the top
          c.col(x - 1, y - 1, y, RC.l);
          c.col(x, y - 1, y, RC.m);
          c.col(x + 1, y - 1, y, RC.d);
          c.row(y - 2, x - 1, x + 1, RC.hi);
          c.set(x + 1, y - 2, RC.l);
        }
    });

    thing(
      'yo-yo',
      (c) => {
        form(c, ov(16.2, 19.6, 6.6, 7.6), RC, 0.5); // the far half
        each(c, (x, y) => ov(14.8, 19.6, 6.6, 7.6)(x, y) && c.set(x, y, DK.d)); // the groove between, where the string winds
        const front = ov(13.2, 19.6, 6.6, 7.6);
        form(c, front, RC, -0.1);
        each(c, (x, y) => front(x, y) && !ov(13.2, 19.6, 5.2, 6.2)(x, y) && c.set(x, y, step(RC, c.get(x, y), x + y < 33 ? -1 : 1))); // its rounded rim
        form(c, ov(13.2, 19.6, 2.3, 2.5), YL, -0.2); // the cap in the middle
        c.set(12, 18, YL.hi);
      },
      {
        after: (c) => {
          thread(c, [[15, 11], [15, 6]], CR.d);
          dots(c, '14,2 15,2 13,3 16,3 13,4 16,4 14,5 15,5', CR.d); // the loop for a finger
        },
      },
    );

    icon('spinning-top', (c) => {
      const half = profile([[7, 6], [9, 9.6], [11.5, 11.6], [13.5, 11.4], [16.5, 8.8], [20, 5.4], [23, 2.6], [25, 1]]),
        COLS = [RC, YL, MBL, LT, OR, PU];
      upright(c, 14.5, 7, 25, half, (x, y) => {
        const k = (x - 14.5) / Math.max(1, half(y)),
          s = y - 1.8 * Math.sqrt(Math.max(0, 1 - k * k)); // the stripes curve round it
        return COLS[(((Math.floor((s - 4) / 2.6) % 6) + 6) % 6)];
      });
      form(c, ov(14.5, 7.2, 6, 1.9), { l: RC.hi, m: RC.l, d: RC.m, dd: RC.d }); // its top
      tube(c, rod([14.5, 3, 1.4], [14.5, 7, 1.4], 8), WD); // the handle
      form(c, ov(14.5, 2.8, 1.8, 1.1), WD);
      c.rect(14, 25, 15, 27, ST.m); // the steel point
      c.set(14, 25, ST.l);
      c.col(15, 26, 27, ST.d);
    });
  }

  /* ---------- things that fly ---------- */
  {
    thing(
      'kite',
      (c) => {
        const T0 = [15, 2],
          R0 = [25, 7.5],
          B0 = [13, 17.5],
          L0 = [4.5, 8.5],
          kite = inPoly([T0, R0, B0, L0]);
        each(c, (x, y) => {
          if (!kite(x, y)) return;
          const left = (B0[0] - T0[0]) * (y - T0[1]) - (B0[1] - T0[1]) * (x - T0[0]) > 0,
            top = (R0[0] - L0[0]) * (y - L0[1]) - (R0[1] - L0[1]) * (x - L0[0]) < 0,
            p = top ? (left ? RC : YL) : left ? MBL : LT,
            edge = !kite(x + 1, y + 1) || !kite(x + 1, y) || !kite(x, y + 1);
          c.set(x, y, edge ? p.d : !kite(x - 1, y - 1) ? p.l : (x + y) % 9 === 0 && y > 9 ? p.d : p.m);
        });
        c.line(15, 3, 13, 16, WD.d); // the spars, seen through the cloth
        c.line(6, 8, 24, 8, WD.d);
      },
      {
        settle: false,
        after: (c) => {
          thread(c, [[13, 19], [12, 21], [13, 23], [15.5, 24.4], [18, 25.4], [21, 27]], CR.d); // the tail, and bows tied on it
          for (const [x, y, p] of [[12, 21, RC], [16, 24, YL], [20, 26, MBL]]) {
            dots(c, `${x - 2},${y - 1} ${x - 1},${y - 1} ${x - 2},${y + 1} ${x - 1},${y + 1} ${x - 1},${y}`, p.l);
            dots(c, `${x + 2},${y - 1} ${x + 1},${y - 1} ${x + 2},${y + 1} ${x + 1},${y + 1} ${x + 1},${y}`, p.d);
            c.set(x, y, p.m);
          }
        },
      },
    );

    const egg = (cx, cy, rx, ry) => (x, y) => {
      const v = (y - cy) / ry,
        w = rx * (1 - 0.13 * v);
      return ((x - cx) / w) ** 2 + v * v <= 1;
    };
    /** A rubber balloon: lit, a window of light on it, and its knot. */
    const balloon = (c, cx, cy, rx, ry, p, knot = true) => {
      form(c, egg(cx, cy, rx, ry), p, -0.1);
      each(c, (x, y) => ov(cx - rx * 0.52, cy - ry * 0.42, Math.max(1, rx * 0.18), ry * 0.3)(x, y) && egg(cx, cy, rx, ry)(x, y) && c.set(x, y, p.hi));
      each(c, (x, y) => egg(cx, cy, rx, ry)(x, y) && !egg(cx - 0.6, cy - 0.6, rx - 0.6, ry - 0.6)(x, y) && x > cx && y > cy && c.set(x, y, p.m)); // light through the skin
      if (!knot) return;
      const kx = Math.round(cx - 0.5),
        ky = Math.round(cy + ry);
      c.row(ky, kx, kx + 1, p.d);
      c.row(ky + 1, kx - 1, kx + 2, p.m);
      c.set(kx - 1, ky + 1, p.l);
    };
    thing(
      'party-balloon',
      (c) => {
        balloon(c, 14.5, 9.8, 6.8, 7.8, RC);
        c.set(10, 5, CR.hi);
      },
      { settle: false, after: (c) => thread(c, [[14.5, 22], [15.5, 23], [15, 25], [14, 26], [14, 27]], CR.d) },
    );

    thing(
      'balloon-bunch',
      (c) => {
        balloon(c, 14.5, 7, 4.4, 5.2, LT, false);
        balloon(c, 9, 9.6, 4.4, 5.2, RC);
        balloon(c, 20, 9.6, 4.4, 5.2, YL);
        balloon(c, 14.5, 13.2, 4.4, 5.2, MBL);
        // the weight they are tied to, in gold foil, crimped at its neck
        form(c, ov(14.5, 25.6, 2.8, 1.9), GD, -0.1);
        c.rect(13, 23, 16, 23, GD.m);
        c.set(13, 23, GD.hi);
        c.set(16, 23, GD.d);
        dots(c, '13,25 15,26', GD.hi);
      },
      {
        settle: false,
        after: (c) => {
          thread(c, [[9, 17], [14, 22]], CR.d);
          thread(c, [[20, 17], [15, 22]], CR.d);
          thread(c, [[14.5, 21], [14.5, 22]], CR.d);
        },
      },
    );
  }

  /* ---------- the rocking horse and the box with the clown ---------- */
  {
    icon('rocking-horse', (c) => {
      const top = (x) => Math.round(27 - 4.4 * ((x - 14.5) / 12.5) ** 2) - 2,
        FAR = { hi: WD.l, l: WD.m, m: WD.d, d: WD.dd, dd: WD.dd };
      tube(c, rod([8.6, 15.6, 1.1], [4.8, top(5) + 0.4, 1.1], 8), FAR); // the far legs
      tube(c, rod([17.4, 15.6, 1.1], [24.2, top(24) + 0.4, 1.1], 8), FAR);
      for (let x = 2; x <= 27; x++) {
        const t = top(x);
        c.set(x, t, RC.l); // the rocker, a red bow of wood
        c.set(x, t + 1, RC.m);
        c.set(x, t + 2, RC.d);
      }
      tube(c, rod([10, 15.6, 1.1], [6.6, top(6.6) + 0.4, 1.1], 8), WD); // the near legs
      tube(c, rod([18.6, 15.6, 1.1], [22.4, top(22.4) + 0.4, 1.1], 8), WD);
      tube(c, bez([6.4, 11.2, 1.4], [2.8, 11.6, 1.3], [3.4, 17, 0.9]), CO); // the tail
      form(c, ov(13, 13.4, 7.2, 3.8), WD, -0.1); // the body
      form(c, inPoly([[15.5, 11], [18.8, 5.6], [22, 4.2], [22.6, 8], [20.4, 13.6], [16.5, 15]]), WD, -0.2); // the neck
      form(c, rot(ov(22.8, 6.4, 3.8, 2.1), 22.8, 6.4, -0.7), WD, -0.2); // the head
      c.poly([[20, 4.6], [21, 2], [22.2, 4.2]], WD.m); // an ear
      c.set(21, 3, WD.d);
      tube(c, rod([20.4, 3.8, 1.2], [16, 10.6, 1.2], 10), CO); // the mane
      dots(c, '19,4 18,6 17,8 16,10', CO.dd);
      // the saddle, its cloth and its stirrup
      c.rect(10, 11, 15, 14, RC.m);
      c.row(11, 10, 15, RC.l);
      c.col(15, 12, 14, RC.d);
      c.row(14, 10, 15, GD.m);
      form(c, (x, y) => ov(12.6, 10.6, 3.4, 1.6)(x, y) && y <= 10.6, RC, -0.3);
      c.col(12, 15, 16, ST.d);
      c.row(17, 11, 13, ST.m);
      c.set(22, 6, DK.dd); // its eye
      c.set(25, 9, WD.dd); // its nostril
      c.line(21, 8, 24, 10, RC.m); // the bridle
      dots(c, '8,13 11,16 16,14', WD.d); // the grain of the wood
    });

    icon('jack-in-the-box', (c) => {
      // the lid, swung open behind
      c.poly([[8, 14], [24, 14], [26, 9], [10, 9]], MBL.d);
      c.line(10, 9, 26, 9, MBL.l);
      c.line(10, 9, 8, 13, MBL.m);
      // the box: an open top, its blue sides with yellow diamonds, a crank on the side
      crate(
        c,
        4,
        18,
        17,
        10,
        4,
        (i, j) => (j === 0 ? MBL.l : i === 0 ? MBL.l : j === 9 ? MBL.d : MBL.m),
        (x, r) => (r === 1 ? MBL.hi : r === 4 ? MBL.m : x <= 4 + r || x >= 20 + r ? MBL.m : DK.dd),
        (k, y) => (y >= 27 - k ? MBL.dd : MBL.d),
      );
      for (const [x, y] of [[8, 21], [15, 21], [11, 25], [18, 25]]) dots(c, `${x},${y - 1} ${x - 1},${y} ${x},${y} ${x + 1},${y} ${x},${y + 1}`, YL.m);
      for (const [x, y] of [[8, 20], [15, 20], [11, 24], [18, 24]]) c.set(x, y, YL.hi);
      c.row(21, 24, 26, ST.m);
      c.col(26, 21, 23, ST.d);
      c.rect(26, 24, 27, 25, RC.m);
      c.set(26, 24, RC.l);
      // the spring
      for (let y = 13; y <= 16; y++) c.row(y, 13, 16, y % 2 ? ST.l : ST.d);
      // the clown: a white face, orange hair, a striped hat, a ruff
      form(c, ov(9.8, 8.4, 1.8, 2.2), OR, -0.2);
      form(c, ov(19.2, 8.4, 1.8, 2.2), OR, 0.2);
      form(c, ov(14.5, 8.2, 4.2, 3.6), CW, -0.3);
      c.poly([[14.5, 3], [11, 5.8], [18, 5.8]], RC.m);
      each(c, (x, y) => y >= 3 && y <= 5 && inPoly([[14.5, 2.6], [10.6, 6], [18.4, 6]])(x, y) && c.set(x, y, (x - y) % 3 === 0 ? YL.m : x < 14 ? RC.l : RC.m));
      c.rect(14, 2, 15, 3, CW.hi); // the pompom
      c.set(15, 3, CW.m);
      c.set(12, 7, DK.dd); // eyes, painted marks above them
      c.set(17, 7, DK.dd);
      c.set(12, 6, MBL.m);
      c.set(17, 6, MBL.m);
      c.rect(14, 8, 15, 9, RC.m); // a red nose
      c.set(14, 8, RC.hi);
      dots(c, '12,10 13,11 14,11 15,11 16,11 17,10', RC.d); // a smile
      for (let x = 10; x <= 19; x++) c.set(x, 12, x % 2 ? CW.hi : CW.d); // the ruff
      c.row(13, 11, 18, CW.m);
    });
  }

  /* ---------- puzzles ---------- */
  {
    icon('puzzle-piece', (c) => {
      const piece = (x, y) =>
        ((x >= 3 && x <= 19 && y >= 9 && y <= 25) || ov(11.5, 6.4, 3, 3)(x, y) || ov(22.2, 17, 3, 3)(x, y)) && !ov(3.2, 17, 2.6, 2.6)(x, y) && !ov(11, 25.4, 2.6, 2.6)(x, y);
      // the edge of the card, seen below and to the right
      each(c, (x, y) => !piece(x, y) && (piece(x, y - 1) || piece(x, y - 2) || piece(x - 1, y - 1) || piece(x - 1, y - 2)) && c.set(x, y, piece(x, y - 1) || piece(x - 1, y - 1) ? CW.d : CW.dd));
      // its face: a piece of a picture, sky and a green hill and a cloud
      each(c, (x, y) => {
        if (!piece(x, y)) return;
        const h = 16.5 + 2 * Math.sin(x * 0.38);
        let col = y < h ? (y < 8 ? MBL.hi : y < 13 ? MBL.l : MBL.m) : y < h + 1 ? LT.l : y < h + 5 ? LT.m : LT.d;
        if (ov(8.5, 12, 2.8, 1.2)(x, y) || ov(10.5, 11.2, 2, 1.3)(x, y)) col = y < 12 ? CW.hi : CW.l;
        if (!piece(x - 1, y) || !piece(x, y - 1)) col = step(y < h ? MBL : LT, col, -1);
        if (!piece(x + 1, y) || !piece(x, y + 1)) col = y < h ? MBL.d : LT.dd;
        c.set(x, y, col);
      });
    });
  }

  {
    icon('puzzle-cube', (c) => {
      const W = CW,
        R = RC,
        B = MBL,
        Y = YL,
        G = LT,
        O = OR,
        TOP = [[W, Y, W], [R, W, W], [W, G, W]],
        LEFT = [[R, R, G], [R, R, R], [O, R, R]],
        RIGHT = [[B, B, B], [Y, B, B], [B, G, B]],
        near = (v) => Math.abs(v - Math.round(v)),
        fr = (v) => v - Math.floor(v);
      each(c, (x, y) => {
        // the top: a corner at 14, 2; one square along is 4 across and 2 down
        const a = (x - 14) / 4,
          b = (y - 2) / 2,
          u = (a + b) / 2,
          v = (b - a) / 2;
        if (u >= 0 && u <= 3 && v >= 0 && v <= 3) {
          if (fr(u) < 0.24 || fr(v) < 0.24) return c.set(x, y, DK.dd); // two pixels wide on each row, the lines run unbroken
          const p = TOP[Math.min(2, Math.floor(v))][Math.min(2, Math.floor(u))];
          return c.set(x, y, fr(u) < 0.42 && fr(v) < 0.42 ? p.hi : p.l);
        }
        // the two sides below it, the one on the left in the light
        const left = x <= 14,
          s = left ? (x - 2) / 4 : (x - 14) / 4,
          w = left ? (y - 8 - 2 * s) / (13 / 3) : (y - 14 + 2 * s) / (13 / 3);
        if (s < 0 || s > 3 || w < 0 || w > 3) return;
        if (near(s) < 0.13 || near(w) < 0.13) return c.set(x, y, DK.dd);
        const p = (left ? LEFT : RIGHT)[Math.min(2, Math.floor(w))][Math.min(2, Math.floor(s))];
        c.set(x, y, left ? (fr(s) < 0.3 && fr(w) < 0.3 ? p.l : p.m) : fr(w) > 0.72 ? p.dd : p.d);
      });
    });

    icon('board-game', (c) => {
      const Y0 = 8,
        Y1 = 21,
        span = (y) => {
          const t = (y - Y0) / (Y1 - Y0);
          return [5 - 3 * t, 24 + 3 * t];
        },
        TRACK = [RC, YL, MBL, LT];
      // the board: a ring of squares round a green field, its thickness in front
      c.rect(2, 22, 27, 23, CO.m);
      c.row(22, 2, 27, CO.l);
      c.row(23, 3, 27, CO.d);
      for (let y = Y0; y <= Y1; y++) {
        const [xl, xr] = span(y);
        for (let x = Math.ceil(xl); x <= Math.floor(xr); x++) {
          const bu = ((x - xl) / (xr - xl)) * 6,
            bv = ((y - Y0) / (Y1 - Y0)) * 6,
            i = Math.min(5, Math.floor(bu)),
            j = Math.min(5, Math.floor(bv)),
            ring = i === 0 || i === 5 || j === 0 || j === 5;
          let col;
          if (ring) col = bu % 1 < 0.16 || bv % 1 < 0.2 ? CW.d : (i + j) % 2 ? TRACK[(i + j) % 4].l : CW.hi;
          else col = ov(14.5, 14.6, 3.4, 1.9)(x, y) ? YL.m : bu < 1.3 || bv < 1.35 ? LT.d : LT.m;
          c.set(x, y, col);
        }
      }
      // a pawn: a ball on a cone
      const pawn = (x, yb, p) => {
        for (let r = 0; r <= 4; r++) {
          const h = 0.8 + r * 0.36;
          for (let px = Math.ceil(x - h); px <= Math.floor(x + h); px++) c.set(px, yb - 4 + r, px < x - 0.5 ? p.l : px > x + 0.5 ? p.d : p.m);
        }
        c.row(yb, Math.ceil(x - 2.3), Math.floor(x + 2.3), p.dd);
        c.rect(Math.round(x) - 1, yb - 7, Math.round(x) + 1, yb - 5, p.m);
        c.set(Math.round(x) - 1, yb - 7, p.hi);
        c.set(Math.round(x), yb - 7, p.l);
        c.set(Math.round(x) - 1, yb - 6, p.l);
        c.set(Math.round(x) + 1, yb - 5, p.d);
      };
      pawn(8, 10, RC);
      // a die on the field: its face, its top and its side, with pips
      crate(
        c,
        13,
        14,
        5,
        5,
        2,
        (i, j) => (i === 0 || j === 0 ? CW.hi : i === 4 || j === 4 ? CW.m : CW.l),
        () => CW.hi,
        () => CW.d,
      );
      dots(c, '14,15 15,16 16,17', DK.dd);
      c.set(16, 13, DK.m);
      pawn(22.5, 19, MBL);
    });

    icon('chess-knight', (c) => {
      const head = inPoly([[9, 20.5], [9.5, 17], [11, 14.5], [9, 13.5], [6.5, 12.6], [4.8, 11.2], [4.6, 9.6], [6.5, 7.6], [9.5, 5.2], [11, 3.4], [12.2, 2], [13.6, 4], [16.5, 4.2], [19.5, 6.5], [21.4, 10], [22.2, 14.5], [21.6, 18], [20.5, 20.5]]);
      form(c, head, KN, -0.2);
      // the mane: a notched ridge down the back of the neck
      each(c, (x, y) => head(x, y) && y >= 5 && y <= 18 && (!head(x + 1, y) || !head(x + 2, y)) && c.set(x, y, y % 2 ? KN.l : KN.d));
      c.set(12, 4, KN.dd); // inside the ear
      c.set(10, 8, KN.dd); // the eye, lit from above
      c.set(10, 7, KN.hi);
      c.set(6, 10, KN.dd); // the nostril
      c.line(5, 12, 8, 13, KN.dd); // the mouth
      // the base: a collar, a waist and a round foot
      upright(c, 14.5, 20, 27, profile([[20, 6.4], [21, 6.4], [21.4, 5.2], [22.6, 5.4], [23.6, 7.6], [24.6, 8.6], [27, 8.6]]), KN);
      c.row(23, 9, 20, KN.l);
    });

    icon('marbles', (c) => {
      const marble = (cx, cy, R, p, q, a) => {
        ball(c, cx, cy, R, (px, py, pz, nx, ny) => {
          const r = Math.hypot(nx, ny),
            th = Math.atan2(ny, nx);
          if (r < 0.78 && Math.abs(Math.sin(1.5 * th + r * 2.6 + a)) < 0.16 + 0.14 * (1 - r)) return q; // a twist of colour inside
          if (nx * 0.6 + ny * 0.7 > 0.5 && r > 0.55) return p.l; // light through the glass, on its far side
          return r > 0.86 ? p.d : p;
        });
        const gx = Math.round(cx - R * 0.45),
          gy = Math.round(cy - R * 0.5);
        c.set(gx, gy, CR.hi);
        if (R > 3) c.set(gx + 1, gy, CR.hi);
      };
      marble(17, 17.6, 4.2, LT, YL, 0.9);
      marble(4.6, 25.6, 2.2, OR, CR, 0.3);
      marble(9.8, 22.2, 4.8, RC, CR, 0.5);
      marble(20.2, 23.4, 4.4, MBL, CR, -0.6);
    });

    icon('paper-plane', (c) => {
      const N = [3, 20],
        S = [23, 15],
        NEAR = [26, 22],
        FAR = [25, 8];
      c.poly([N, S, FAR], CW.m); // the far wing
      c.line(4, 19, 24, 9, CW.l);
      c.poly([N, S, NEAR], CW.hi); // the near wing
      c.line(3, 20, 23, 15, CW.d); // the fold down the middle
      c.line(5, 20, 25, 21, CW.l); // and the crease of the wing
      c.line(22, 16, 25, 21, CW.l);
    });

    icon('water-pistol', (c) => {
      const grip = inPoly([[6, 14], [12, 14], [10.6, 25.6], [4.6, 25.6]]);
      form(c, grip, LT, -0.1);
      for (let y = 17; y <= 24; y += 2) each(c, (x, yy) => yy === y && grip(x, yy) && grip(x - 1, yy) && grip(x + 1, yy) && c.set(x, yy, LT.d));
      form(c, any((x, y) => x >= 5 && x <= 22 && y >= 10 && y <= 15, ov(5, 12.5, 2, 2.6), ov(22, 12.5, 2, 2.6)), LT, -0.1); // the body
      c.row(11, 6, 21, LT.l);
      c.rect(24, 11, 26, 13, OR.m); // the nozzle
      c.row(11, 24, 26, OR.l);
      c.row(13, 24, 26, OR.d);
      c.set(27, 12, OR.d);
      each(c, (x, y) => y > 15 && ov(14.5, 16, 2.6, 3)(x, y) && !ov(14.5, 16, 1.4, 1.9)(x, y) && c.set(x, y, LT.m)); // the trigger guard
      c.col(14, 16, 18, OR.m); // the trigger
      c.rect(17, 15, 22, 17, OR.m); // the pump
      c.row(15, 17, 22, OR.l);
      c.col(18, 15, 17, OR.d);
      c.col(20, 15, 17, OR.d);
      c.set(22, 17, OR.dd);
      // the tank on top: clear, half full of water, with a cap
      const tank = ov(15.5, 6.6, 4.4, 3.2);
      form(c, tank, GL, -0.2);
      each(c, (x, y) => tank(x, y) && y >= 7 && c.set(x, y, y === 7 ? MBL.hi : x < 13 ? MBL.l : MBL.m));
      c.set(13, 5, CW.hi);
      c.set(14, 5, CW.hi);
      c.rect(14, 2, 17, 3, OR.m);
      c.set(14, 2, OR.l);
      c.set(17, 3, OR.d);
    });

    thing(
      'bucket-and-spade',
      (c) => {
        // the spade, leaning on the far side of the bucket
        tube(c, rod([24.6, 3.6, 1.1], [22.6, 17.4, 1.1], 12), RC);
        c.rect(23, 2, 26, 3, RC.m);
        c.row(2, 23, 26, RC.l);
        upright(c, 22.4, 17, 27, profile([[17, 2.2], [19, 3], [23, 3.3], [25.5, 2.4], [27, 1]]), YL);
        c.col(22, 19, 25, YL.d);
        // the bucket: red, a white band, sand in it
        upright(c, 11.5, 10, 26, (y) => 8 - (y - 10) * 0.11, (x, y) => (y === 13 || y === 14 ? CW : RC));
        each(c, (x, y) => ov(11.5, 10, 8.2, 2)(x, y) && c.set(x, y, ov(11.5, 10.4, 6.8, 1.3)(x, y) ? (x < 10 ? SP.l : SP.m) : y < 10 ? RC.m : RC.l));
        dots(c, '9,10 13,10 11,11', SP.d);
        c.rect(15, 18, 16, 19, RC.l); // a little star moulded on it
        dots(c, '15,17 14,18 17,19 15,20', RC.l);
      },
      {
        settle: false,
        after: (c) => {
          const pts = [];
          for (let i = 0; i <= 16; i++) {
            const a = (i / 16) * Math.PI;
            pts.push([11.5 - 8 * Math.cos(a), 10 - 6.6 * Math.sin(a)]);
          }
          thread(c, pts, ST.l, ST.m); // the handle, a thin wire
        },
      },
    );

    icon('rattle', (c) => {
      tube(c, rod([13.6, 13.2, 1.6], [20.4, 20.4, 1.6], 12), YL); // the handle
      form(c, (x, y) => ov(22, 22.4, 4.2, 4.2)(x, y) && !ov(22, 22.4, 2, 2)(x, y), PK, -0.1); // the ring at its end
      // the head: a clear dome with beads in it
      const beads = [[8, 10.6, 1.6, RC], [11.8, 11.2, 1.5, YL], [10.8, 7.6, 1.5, LT], [7.4, 7, 1.3, MBL]];
      ball(c, 10.2, 9.2, 6.4, (px, py, pz, nx, ny) => {
        const x = 10.2 + nx * 6.4,
          y = 9.2 + ny * 6.4;
        for (const [bx, by, r, p] of beads) if ((x - bx) ** 2 + (y - by) ** 2 <= r * r) return p;
        return GL;
      });
      dots(c, '6,4 7,4 6,5', CW.hi);
      form(c, rot(ov(14.4, 14, 2.6, 1.4), 14.4, 14, -0.8), PK); // the collar where they join
    });

    icon('gift', (c) => {
      const X0 = 4,
        Y0 = 14,
        S = 17,
        H = 14,
        D = 4,
        dotty = (x, y, base) => ((x * 3 + y * 2) % 7 === 0 ? step(MBL, base, -1) : base);
      crate(
        c,
        X0,
        Y0,
        S,
        H,
        D,
        (i, j) => (i >= 7 && i <= 9 ? (i === 7 ? RC.l : i === 9 ? RC.d : RC.m) : j === 3 ? MBL.d : dotty(X0 + i, Y0 + j, j === 0 || i === 0 ? MBL.l : j === H - 1 ? MBL.d : MBL.m)),
        (x, r) => {
          const i = x - X0 - r;
          return i >= 7 && i <= 9 ? (i === 7 ? RC.hi : RC.l) : r === 2 || r === 3 ? (r === 2 ? RC.l : RC.m) : dotty(x, Y0 - r, MBL.l);
        },
        (k, y) => (k === 2 || k === 3 ? RC.d : y === Y0 + 3 - k ? MBL.dd : dotty(X0 + S - 1 + k, y, MBL.d)),
      );
      c.col(X0 - 1, Y0, Y0 + 3, MBL.l); // the lid, a little wider than the box
      // the bow on top, where the ribbons cross
      const loop = (cx, a) => {
        form(c, rot(ov(cx, 9, 3, 2), cx, 9, a), RC, -0.1);
        each(c, (x, y) => rot(ov(cx, 9, 1.2, 0.7), cx, 9, a)(x, y) && c.set(x, y, RC.dd));
      };
      loop(11.4, 0.35);
      loop(18, -0.35);
      c.rect(14, 9, 15, 11, RC.m);
      c.set(14, 9, RC.hi);
      c.set(15, 11, RC.d);
      c.line(13, 12, 11, 13, RC.d);
      c.line(16, 12, 18, 13, RC.d);
    });
  }

  /* ---------- a party ---------- */
  {
    thing(
      'party-popper',
      (c) => {
        const T0 = [4, 27.4],
          M = [13.2, 15.8],
          L = Math.hypot(M[0] - T0[0], M[1] - T0[1]),
          d = [(M[0] - T0[0]) / L, (M[1] - T0[1]) / L],
          n = [-d[1], d[0]],
          R = 4.6;
        each(c, (x, y) => {
          const along = (x - T0[0]) * d[0] + (y - T0[1]) * d[1],
            across = (x - T0[0]) * n[0] + (y - T0[1]) * n[1],
            r = (R * along) / L;
          if (along < 0 || along > L || Math.abs(across) > r + 0.3) return;
          const p = Math.floor((along + across * 0.8) / 2.4) % 2 ? YL : OR;
          c.set(x, y, band((across / Math.max(0.6, r) + 1) / 2, p));
        });
        c.set(4, 27, OR.d); // its tip
        // the mouth, a gold rim round the dark inside
        each(c, (x, y) => {
          const a = (x - M[0]) * n[0] + (y - M[1]) * n[1],
            b = (x - M[0]) * d[0] + (y - M[1]) * d[1],
            q = (a / R) ** 2 + (b / 1.7) ** 2;
          if (q <= 1) c.set(x, y, q < 0.45 ? DK.dd : a < 0 ? GD.hi : GD.m);
        });
      },
      {
        settle: false,
        after: (c) => {
          const wave = (x0, y0, x1, y1, k, col) => {
            const pts = [];
            for (let i = 0; i <= 12; i++) {
              const t = i / 12;
              pts.push([x0 + (x1 - x0) * t + Math.sin(t * k) * 1.4, y0 + (y1 - y0) * t + Math.cos(t * k) * 1.2]);
            }
            thread(c, pts, col);
          };
          wave(15, 12, 22, 3, 9, RC.l); // streamers
          wave(16, 14, 26, 9, 8, MBL.l);
          wave(13, 11, 11, 3, 7, LT.l);
          for (const [x, y, p, up] of [[19, 6, RC, 0], [24, 4, YL, 1], [16, 3, MBL, 0], [26, 13, LT, 1], [22, 11, PK, 0], [19, 9, YL, 1], [14, 6, OR, 0], [24, 16, MBL, 0], [9, 7, PK, 1], [21, 2, LT, 0], [26, 7, OR, 0], [17, 11, CR, 1]]) {
            if (!c.get(x, y)) c.set(x, y, p.l); // confetti
            if (!c.get(x + (up ? 0 : 1), y + (up ? 1 : 0))) c.set(x + (up ? 0 : 1), y + (up ? 1 : 0), p.m);
          }
        },
      },
    );

    icon('pinata', (c) => {
      const COL = [PK, YL, LT, MBL, OR, PU],
        legs = (x, y) => y >= 20 && y <= 27 && [5, 9, 14, 18].some((a) => x >= a && x <= a + 2),
        shape = any(
          (x, y) => x >= 4 && x <= 20 && y >= 10 && y <= 19 && !((x === 4 || x === 20) && (y === 10 || y === 19)),
          inPoly([[16, 12], [19.5, 5.5], [23.5, 5.5], [21, 13]]),
          ov(22.6, 5.8, 3, 2.4),
          ov(25.2, 7.2, 2.4, 1.8),
          legs,
        );
      // paper frills in stripes, two rows each: the lower row frilled into the next colour
      each(c, (x, y) => {
        if (!shape(x, y)) return;
        const k = Math.floor((y - 1) / 2),
          frill = (y - 1) % 2 === 1 && x % 2 === 1,
          p = COL[(k + (frill ? 1 : 0)) % 6],
          col = !shape(x - 1, y) || !shape(x, y - 1) ? p.l : !shape(x + 1, y) || !shape(x, y + 1) ? p.d : p.m;
        c.set(x, y, col);
      });
      c.poly([[20.2, 4.6], [21.2, 1.8], [22.2, 4.2]], PK.m); // the ears
      c.poly([[22.8, 4.2], [24, 1.8], [24.6, 4.4]], PK.d);
      c.set(21, 3, PK.dd);
      for (let i = 0; i < 3; i++) tube(c, rod([4.6, 11.6 + i, 0.7], [2.6, 16 + i * 1.4, 0.7], 6), COL[i + 3]); // the tail of streamers
      c.set(23, 5, DK.dd); // its eye
      c.set(27, 7, DK.d); // and nostril
      for (const a of [5, 9, 14, 18]) c.row(27, a, a + 2, DK.m); // hooves
    });

    thing(
      'bunting',
      (c) => {
        const cord = (x) => 4 + 3 * (1 - ((x - 14.5) / 12.5) ** 2),
          FLAGS = [RC, YL, MBL, LT];
        [4, 10, 16, 22].forEach((x0, i) => {
          const p = FLAGS[i],
            tipY = Math.round(cord(x0 + 2)) + 12;
          for (let x = x0; x < x0 + 5; x++) {
            const t0 = Math.round(cord(x)) + 2,
              half = Math.abs(x - (x0 + 2));
            for (let y = t0; y <= tipY; y++) if (half <= 2.5 * ((tipY - y) / (tipY - t0 + 0.01)) + 0.3) c.set(x, y, x === x0 ? p.l : x === x0 + 4 ? p.d : y > tipY - 3 ? p.d : p.m);
          }
        });
        for (let x = 2; x <= 27; x++) {
          const y = Math.round(cord(x));
          c.set(x, y, x % 2 ? CR.l : CR.d); // the cord, twisted
          c.set(x, y + 1, x % 2 ? CR.d : CR.m);
        }
      },
      { back: false },
    );

    thing(
      'disco-ball',
      (c) => {
        const TINT = [hex('#a8c4ec'), hex('#f4b4c4'), hex('#fff4b0')];
        ball(
          c,
          14.5,
          17.4,
          10,
          (px, py, pz, nx, ny) => {
            const lat = Math.asin(Math.max(-1, Math.min(1, py))),
              rr = (lat + Math.PI / 2) / 0.21,
              ri = Math.floor(rr),
              latC = (ri + 0.5) * 0.21 - Math.PI / 2,
              n = Math.max(6, Math.round((2 * Math.PI * Math.cos(latC)) / 0.21)),
              cc = ((Math.atan2(px, pz) + Math.PI) / (2 * Math.PI)) * n,
              ci = Math.floor(cc),
              lit = litAt(nx, ny);
            if (rr - ri < 0.16 || (cc - ci < 0.16 && lit > -0.2)) return SV.dd; // the lines between the mirrors
            const h = (ri * 73 + ci * 37) % 11,
              v = lit + (h - 5) * 0.05;
            if (h === 3 && v > 0.25) return TINT[0];
            if (h === 7 && v > 0.25) return TINT[1];
            if (h === 9 && v > 0.45) return TINT[2];
            return v > 0.9 ? SV.hi : v > 0.68 ? SV.l : v > 0.42 ? SV.m : v > 0.16 ? SV.d : SV.dd;
          },
          0.35,
          0.2,
        );
        c.rect(12, 6, 17, 8, ST.m); // the cap and the chain it hangs by
        c.row(6, 12, 17, ST.l);
        c.set(12, 7, ST.l);
        c.set(17, 8, ST.d);
        for (let y = 2; y <= 5; y++) {
          c.set(14, y, y % 2 ? ST.l : ST.d);
          c.set(15, y, y % 2 ? ST.d : ST.m);
        }
      },
      {
        back: false,
        after: (c) => {
          const twinkle = (x, y, big) => {
            c.set(x, y, SV.hi);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              c.set(x + dx, y + dy, SV.hi);
              if (big) c.set(x + 2 * dx, y + 2 * dy, SV.l);
            }
          };
          twinkle(9, 12, true);
          twinkle(19, 22, false);
        },
      },
    );
  }

  return done();
};
