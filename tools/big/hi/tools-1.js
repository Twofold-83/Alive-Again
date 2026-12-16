/* Tools, science & medical, part 1 — tools for the bench (a claw hammer, a screwdriver, a spanner, pliers, a hand
 * saw, a power drill, a tape measure, a toolbox, a screw, a nut and bolt, a paint roller, a paintbrush, a crowbar, a
 * torch, a roll of tape, a chainsaw, a magnet), garden tools (a rake, a fork, a trowel, secateurs, a packet of seeds)
 * and science (a microscope, a telescope, a test tube, a rack of them, a beaker, a flask), drawn again finer than the
 * stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each. The helpers are the ones of the
 * clothes batches; along() draws a long thing lying at a slant, measured along it and across it. */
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
   * to say: o.after draws what has no outline, o.back = false shows its front mirrored from behind, o.outline = false
   * and o.shade = false leave it flat (a print in the mud). */
  const thing = (slug, fn, o = {}) =>
    add(slug, {
      res: 3,
      w: 30,
      h: 30,
      ...(o.back === false ? { back: false } : {}),
      ...(o.outline === false ? { outline: false } : {}),
      ...(o.shade === false ? { shade: false } : {}),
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

  /** The distance from x, y to the segment from a to b. */
  const seg = (x, y, ax, ay, bx, by) => {
    const dx = bx - ax,
      dy = by - ay,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
  };
  /** Numbers from 0 to 1 that look random but are the same every time it is drawn. */
  const rng = (seed) => {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  /** A darker or a paler palette of the same stuff (the far side of a thing, a band of thinner cloud). */
  const deep = (p) => ({ hi: p.l, l: p.m, m: p.d, d: p.dd, dd: p.dd });
  const pale = (p) => ({ hi: p.hi, l: p.hi, m: p.l, d: p.m, dd: p.d });
  /** The tone of a palette for so much light (from litAt). */
  const toneOf = (p, l) => (l > 0.93 ? p.hi : l > 0.62 ? p.l : l > 0.3 ? p.m : l > 0.02 ? p.d : p.dd);
  /** A smooth round body, rx by ry, lit from the upper left; test cuts it, p a palette or (x, y) => palette. */
  const egg = (c, cx, cy, rx, ry, p, test) =>
    each(c, (x, y) => {
      const nx = (x - cx) / rx,
        ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1 || (test && !test(x, y))) return;
      c.set(x, y, toneOf(typeof p === 'function' ? p(x, y) : p, litAt(nx, ny)));
    });

  /** Round lumps grown together (a nugget, a rock): each pixel is lit as the lump that stands highest there. */
  const lumps = (c, list, p, bias = 0) =>
    each(c, (x, y) => {
      let best = null;
      for (const [cx, cy, rx, ry] of list) {
        const nx = (x - cx) / rx,
          ny = (y - cy) / ry,
          q = nx * nx + ny * ny;
        if (q > 1) continue;
        const z = Math.sqrt(1 - q) * Math.min(rx, ry);
        if (!best || z > best.z) best = { z, nx, ny };
      }
      if (best) c.set(x, y, toneOf(p, litAt(best.nx, best.ny) + bias));
    });

  /** A ring of round wire (a hoop, a cuff) about cx, cy, R across and ry high, the wire w thick each side of R. */
  const ringAt = (c, cx, cy, R, w, p, ry = R) =>
    each(c, (x, y) => {
      const dx = x - cx,
        dy = ((y - cy) * R) / ry,
        d = Math.hypot(dx, dy),
        t = (d - R) / w;
      if (Math.abs(t) > 1) return;
      const nz = Math.sqrt(1 - t * t),
        ux = d ? dx / d : 0,
        uy = d ? dy / d : 0;
      c.set(x, y, toneOf(p, ux * t * LIGHT[0] + uy * t * LIGHT[1] + nz * LIGHT[2]));
    });
  /** An egg standing up, fuller below: pat(u, v, nz) gives a palette (lit) or one colour for each point of it. */
  const eggBall = (c, cx, cy, rx, ry, pat) =>
    each(c, (x, y) => {
      const v = (y - cy) / ry,
        u = (x - cx) / (rx * (1 + 0.13 * v));
      if (u * u + v * v > 1) return;
      const p = pat(u, v, Math.sqrt(1 - u * u - v * v));
      if (p) c.set(x, y, isCol(p) ? p : toneOf(p, litAt(u, v)));
    });
  /** The corners of a star of n points, the first at the angle a0. */
  const starPts = (cx, cy, n, R1, R0, a0) =>
    Array.from({ length: 2 * n }, (_, k) => {
      const a = a0 + (k * Math.PI) / n,
        r = k % 2 ? R0 : R1;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
  /** A star struck in metal: each point has a ridge down its middle, one face of it lit and the other not. */
  const facets = (c, test, cx, cy, n, a0, p) =>
    each(c, (x, y) => {
      if (!test(x, y)) return;
      const a = Math.atan2(y - cy, x - cx),
        k = Math.round((a - a0) / ((2 * Math.PI) / n)),
        ta = a0 + (k * 2 * Math.PI) / n,
        side = Math.sin(a - ta),
        na = ta + (Math.sign(side) * Math.PI) / 2,
        l = -(Math.cos(na) * 0.7 + Math.sin(na) * 0.7);
      c.set(x, y, Math.abs(side) < 0.07 ? p.hi : l > 0.2 ? p.l : l > -0.2 ? p.m : p.d);
    });
  /** Make a pixel empty again (a hole through a thing). */
  const hole = (c, x, y) => {
    if (x >= 0 && y >= 0 && x < c.w && y < c.h) c.px[y * c.w + x] = null;
  };

  const NV = T('#8a96bc', '#5a6690', '#3e486e', '#2c3452', '#1e243a'), // navy cloth
    LTH = T('#d8a06a', '#b07444', '#8a5530', '#623a22', '#422616'), // leather
    HEA = T('#e2e2e6', '#bcbcc4', '#96969f', '#70707a', '#50505a'), // grey marl
    DEN = T('#9ab8dc', '#6a8ec0', '#4a6ca0', '#34507c', '#243858'), // denim
    STR = T('#fff0b8', '#f4d888', '#dcb860', '#b08e44', '#7e6630'), // straw
    PJ = T('#f6faff', '#dce8f4', '#b8cce4', '#8ea4c2', '#66789a'); // pale blue cotton

  /** Cloth laid flat: lit along its upper left edges, shadowed along its lower right ones. p: a palette or (x, y) => palette. */
  const cloth = (c, test, p) => {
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
    each(c, (x, y) => {
      if (!test(x, y)) return;
      const q = typeof p === 'function' ? p(x, y) : p;
      if (!q) return;
      const t = ((x - x0) / Math.max(1, x1 - x0) + (y - y0) / Math.max(1, y1 - y0)) - 1,
        lit = !test(x - 1, y) || !test(x, y - 1),
        dim = !test(x + 1, y) || !test(x, y + 1);
      c.set(x, y, lit && dim ? q.m : lit ? q.l : dim ? q.d : t < -0.62 ? q.l : t > 0.66 ? q.d : q.m);
    });
  };
  /** A crease in cloth: a dark line with a lit one beside it. */
  const crease = (c, test, x0, y0, x1, y1, p) => {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n),
        y = Math.round(y0 + ((y1 - y0) * i) / n);
      if (test(x, y)) c.set(x, y, p.d);
      if (test(x - 1, y) && test(x - 2, y)) c.set(x - 1, y, p.l);
    }
  };
  /** Stitches: every other pixel of a line, on the cloth only. */
  const stitch = (c, test, x0, y0, x1, y1, col) => {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i += 2) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n),
        y = Math.round(y0 + ((y1 - y0) * i) / n);
      if (test(x, y)) c.set(x, y, col);
    }
  };
  /** Ribbing (a cuff, a waistband): columns of knit, light and dark by turns. */
  const rib = (c, test, p) => each(c, (x, y) => test(x, y) && c.set(x, y, x % 2 ? p.d : p.m));
  /** Mirror a list of [x, y] corners about the middle of the picture (the left half of a thing, made whole). */
  const both = (half) => [...half, ...half.slice().reverse().map(([x, y]) => [29 - x, y])];


  /** The same corners mirrored about the middle of the picture (the right leg from the left one). */
  const flip = (pts) => pts.map(([x, y]) => [29 - x, y]);
  /** Pixels of a shape that lie next to (but not in) another shape: an edging round a neck, a hem. */
  const edging = (shape, hole) => (x, y) => shape(x, y) && !hole(x, y) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => hole(x + dx, y + dy)));


  /** A box with rounded corners, r across. */
  const rbox = (x0, y0, x1, y1, r) => (x, y) => {
    const dx = Math.max(x0 + r - x, 0, x - x1 + r),
      dy = Math.max(y0 + r - y, 0, y - y1 + r);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r;
  };
  /** Along the line from a to b: fn(u, v, L, x, y) gives the colour of the point u along it (0 at a) and v across
   * it (v < 0 on its upper left side, which faces the light, when b lies above a or to its right). */
  const along = (c, ax, ay, bx, by, fn) => {
    const L = Math.hypot(bx - ax, by - ay),
      dx = (bx - ax) / L,
      dy = (by - ay) / L;
    each(c, (x, y) => {
      const px = x - ax,
        py = y - ay,
        col = fn(px * dx + py * dy, -px * dy + py * dx, L, x, y);
      if (col) c.set(x, y, col);
    });
  };
  /** The tone of a round rod at s across it (-1 its lit edge, 1 its shadowed one). */
  const rodTone = (p, s) => (s < -0.6 ? p.l : s < -0.2 ? p.hi : s < 0.3 ? p.m : s < 0.7 ? p.d : p.dd);

  /* ---------- tools for the bench ---------- */
  {
    icon('claw-hammer', (c) => {
      // the handle of pale wood, a rubber grip on its end
      upright(c, 14.5, 9, 27, (y) => (y > 18 ? 2.5 : 2), (x, y) => (y > 18 ? (y % 2 ? DK : deep(DK)) : WD));
      // the head of steel: its round face on the left, the eye in the middle, the claw curving down to the right
      const face = rbox(3, 3, 8.6, 10, 1.4),
        neck = (x, y) => x >= 8 && x <= 10 && y >= 4.4 && y <= 8.6,
        eye = rbox(9.6, 3.2, 17.8, 9.6, 1);
      tube(c, bez([16.4, 6.4, 2.9], [22.4, 5.4, 2], [26, 11.4, 0.8], 14), ST);
      c.line(19, 6, 25, 10, ST.dd);
      each(c, (x, y) => (face(x, y) || neck(x, y) || eye(x, y)) && c.set(x, y, band((y - 3) / 7, ST)));
      c.col(3, 5, 8, ST.l);
      // the end of the handle through the eye, a wedge driven into it
      c.rect(12, 3, 16, 4, WD.m);
      c.row(3, 12, 16, WD.l);
      c.col(14, 3, 4, WD.dd);
    });

    icon('screwdriver', (c) =>
      along(c, 5.2, 25.6, 24.8, 4.6, (u, v) => {
        if (u < 0 || u > 27.4) return null;
        if (u < 11) {
          // the handle, red, fluted
          const hw = u < 1.6 ? 1.6 + 1.3 * Math.sqrt(Math.max(0, 1 - ((1.6 - u) / 1.6) ** 2)) : u > 9.6 ? 2.9 - (u - 9.6) * 0.5 : 2.9;
          if (Math.abs(v) > hw) return null;
          const t = rodTone(RC, v / hw);
          return u > 2 && u < 9.4 && Math.abs(Math.abs(v) - 1.3) < 0.4 ? step(RC, t) : t;
        }
        // the ferrule, the shaft, the flat tip
        const hw = u < 12.6 ? 1.7 : u < 25.8 ? 0.95 : 1.3;
        return Math.abs(v) > hw ? null : rodTone(ST, v / hw);
      }),
    );

    icon('spanner', (c) => {
      // a spanner with an open jaw at one end and a ring at the other
      const A = [6.8, 23.2],
        B = [22.4, 7.6],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
        ja = Math.atan2(d[1], d[0]) - 0.3,
        sd = [Math.cos(ja), Math.sin(ja)],
        hex = (x, y) => {
          const qx = Math.abs(x - A[0]),
            qy = Math.abs(y - A[1]);
          return qy <= 1.9 && qx * 0.866 + qy * 0.5 <= 1.9;
        };
      each(c, (x, y) => {
        const px = x - A[0],
          py = y - A[1],
          u = px * d[0] + py * d[1],
          v = -px * d[1] + py * d[0],
          qx = x - B[0],
          qy = y - B[1],
          su = qx * sd[0] + qy * sd[1],
          sv = -qx * sd[1] + qy * sd[0],
          slot = (su > -0.4 && Math.abs(sv) < 1.9) || Math.hypot(su + 0.4, sv) < 1.9,
          head = Math.hypot(qx, qy) <= 4.9 && !slot,
          ring = Math.hypot(px, py) <= 4.1,
          shaft = u > 2 && u < L - 2 && Math.abs(v) <= 1.6;
        if (ring && hex(x, y)) return c.set(x, y, GAP);
        if (!head && !ring && !shaft) return;
        // flat steel: lit along its upper left edges, a polished stripe down the middle of the handle
        const t = head ? (qx + qy) / 7 : ring ? (px + py) / 5.8 : v / 1.6,
          edge = head ? Math.hypot(qx, qy) > 3.9 : ring ? Math.hypot(px, py) > 3.1 : Math.abs(v) > 1;
        c.set(x, y, edge ? (t < 0 ? ST.hi : ST.d) : shaft && !head && !ring && Math.abs(v) < 0.5 ? ST.l : t < -0.3 ? ST.l : t > 0.4 ? ST.d : ST.m);
      });
    });

    icon('pliers', (c) => {
      // the handles, bare steel by the joint and dipped in blue below
      const grip = (t) => (t < 0.24 ? ST : MBL);
      tube(c, bez([13.4, 13, 1.5], [10.4, 19.4, 1.9], [7.2, 26.4, 1.9], 14), grip);
      tube(c, bez([15.6, 13, 1.5], [18.6, 19.4, 1.9], [21.8, 26.4, 1.9], 14), grip);
      // the jaws, a long nose with teeth where they meet
      form(c, inPoly([[11.2, 12.4], [13.4, 4.4], [14.5, 2.6], [15.6, 4.4], [17.8, 12.4]]), ST, -0.1);
      for (let y = 4; y <= 10; y++) {
        c.set(14, y, ST.dd);
        c.set(15, y, y % 2 ? ST.l : ST.d);
      }
      // the joint, riveted
      ball(c, 14.5, 12.6, 3.4, () => ST);
      c.rect(14, 12, 15, 13, ST.d);
      c.set(14, 12, ST.hi);
    });

    icon('hand-saw', (c) => {
      // the blade narrowing to its tip, a sheen across the steel, teeth all along its lower edge
      const blade = inPoly([[9.4, 9.2], [27, 13.2], [27, 18.2], [9.4, 18.8]]);
      each(c, (x, y) => {
        if (!blade(x, y)) return;
        const sheen = (((x - y * 1.4 + 40) % 11) + 11) % 11;
        c.set(x, y, !blade(x, y - 1) ? ST.hi : sheen < 1.2 || (sheen > 2.4 && sheen < 3.2) ? ST.hi : y > 16.6 ? ST.m : ST.l);
      });
      for (let x = 10; x <= 26; x++) {
        c.set(x, 19, ST.d);
        if (x % 2 === 0) c.set(x, 20, ST.d);
      }
      // the handle of wood, rounded at its back, a slot through it for the fingers, two brass screws
      const grip = inPoly([[12.4, 8], [8.6, 6.2], [4.6, 6.6], [2.4, 9.6], [2.6, 18.6], [4.4, 22.6], [8.4, 23.8], [12.4, 21.6]]),
        hole = rbox(5.4, 11, 9.4, 19, 1.9);
      cloth(c, (x, y) => grip(x, y) && !hole(x, y), WD);
      each(c, (x, y) => hole(x, y) && c.set(x, y, GAP));
      c.col(3, 11, 17, WD.hi);
      for (const y of [9, 19]) {
        c.rect(10, y, 11, y + 1, GD.m);
        c.set(10, y, GD.hi);
      }
    });

    icon('power-drill', (c) => {
      // the bit, twisted, in the chuck
      for (let x = 23; x <= 27; x++) {
        c.set(x, 9, x % 2 ? ST.l : ST.d);
        if (x < 27) c.set(x, 10, x % 2 ? ST.d : ST.m);
      }
      const chuck = rbox(19.4, 6.4, 23.6, 13, 1.2);
      each(c, (x, y) => chuck(x, y) && c.set(x, y, band((y - 6.4) / 6.6, x >= 22 ? ST : DK)));
      // the body, with vents at its back
      const body = rbox(4.4, 4.6, 20.2, 13.8, 3.4);
      each(c, (x, y) => body(x, y) && c.set(x, y, band((y - 4.6) / 9.2, OR)));
      for (const x of [7, 9, 11]) c.col(x, 7, 10, OR.dd);
      // the grip, sloping back, the trigger in front of it, the battery under it
      cloth(c, inPoly([[8.6, 13], [15.2, 13], [13.6, 22.4], [7.2, 22.4]]), DK);
      c.rect(15, 14, 16, 16, ST.l);
      c.set(16, 16, ST.d);
      const bat = rbox(4.4, 21.4, 16.8, 26.6, 1.2);
      each(c, (x, y) => bat(x, y) && c.set(x, y, band((y - 21.4) / 5.2, OR)));
      c.row(23, 5, 16, OR.dd);
    });

    icon('tape-measure', (c) => {
      // the tape run out along the floor, marked along its edge, its hook bent down at the end
      each(c, (x, y) => x >= 17 && x <= 25 && y >= 21 && y <= 23 && c.set(x, y, y === 21 ? YL.l : y === 23 ? YL.d : YL.m));
      for (let x = 18; x <= 25; x += 2) c.col(x, 21, x % 4 ? 21 : 22, DK.m);
      c.col(26, 19, 24, ST.l);
      c.col(27, 19, 24, ST.d);
      // the case: a black rubber rim round a yellow face, a steel boss in the middle, the lock on top
      const cas = rbox(2.6, 6.4, 19.6, 24.4, 4.4),
        face = rbox(4.6, 8.4, 17.6, 22.4, 3);
      c.rect(9, 5, 13, 6, DK.l);
      c.row(5, 9, 13, DK.hi);
      cloth(c, cas, DK);
      cloth(c, face, YL);
      ringAt(c, 11.1, 15.4, 3.8, 0.7, deep(YL));
      ball(c, 11.1, 15.4, 2.1, () => ST);
    });

    icon('toolbox', (c) => {
      // the wooden bar to carry it by, between its two ends
      c.rect(3, 6, 4, 14, RC.d);
      c.col(3, 6, 14, RC.m);
      c.rect(25, 6, 26, 14, RC.dd);
      tube(c, rod([3.4, 7.2, 1], [25.6, 7.2, 1]), WD);
      // tools standing in it: a hammer, a screwdriver, a spanner
      tube(c, rod([8.6, 16, 1], [7.6, 6, 1]), WD);
      lying(c, 4, 11, 3, 5, ST);
      tube(c, rod([13.2, 16, 1.5], [13.6, 9.6, 1.5]), YL);
      tube(c, rod([13.6, 9.6, 0.6], [13.9, 3.4, 0.6]), ST);
      tube(c, rod([19.6, 16, 1.1], [21, 7.4, 1.1]), ST);
      each(c, (x, y) => Math.hypot(x - 21.2, y - 5.6) <= 2.6 && !(Math.abs(x - 21.2) < 1 && y < 5.6) && c.set(x, y, x + y < 26 ? ST.l : ST.d));
      // the box: red steel, wider at the top, its rim rolled, rivets at its corners
      const box = inPoly([[2.4, 13.4], [26.6, 13.4], [25.2, 27], [3.8, 27]]);
      cloth(c, box, RC);
      c.row(14, 3, 26, RC.l);
      c.row(15, 3, 26, RC.d);
      dots(c, '5,17 24,17 6,24 23,24', ST.l);
    });

    icon('screw', (c) => {
      // the shank, threaded, coming to a point; the threads wind round it
      const half = (y) => (y < 21.6 ? 2.5 : 2.5 * Math.max(0, (27.6 - y) / 6));
      for (let y = 9; y <= 27; y++) {
        const h = half(y);
        if (h <= 0.2) continue;
        for (let x = 8; x <= 21; x++) {
          const crest = (y - (x > 14.5 ? 1 : 0)) % 3 === 0,
            w = crest ? h + 1 : h;
          if (Math.abs(x - 14.5) > w) continue;
          const t = band((x - 14.5 + w) / (2 * w), GD);
          c.set(x, y, crest ? t : step(GD, t));
        }
      }
      // the countersunk head, its top seen a little from above with a cross cut in it
      for (let y = 6; y <= 9; y++) {
        const h = 6.4 - (y - 6) * 1.1;
        for (let x = Math.ceil(14.5 - h); x <= Math.floor(14.5 + h); x++) c.set(x, y, band((x - 14.5 + h) / (2 * h), GD));
      }
      each(c, (x, y) => ov(14.5, 5.4, 6.4, 2.2)(x, y) && c.set(x, y, y < 4.6 ? GD.hi : GD.l));
      c.row(5, 11, 18, GD.dd);
      c.rect(14, 4, 15, 6, GD.dd);
    });

    icon('nut-and-bolt', (c) => {
      // the shank, threaded
      for (let y = 9; y <= 26; y++) {
        const crest = y % 2 === 0,
          w = y === 26 ? 2.2 : crest ? 3.3 : 2.7;
        for (let x = Math.ceil(14.5 - w); x <= Math.floor(14.5 + w); x++) {
          const t = band((x - 14.5 + w) / (2 * w), ST);
          c.set(x, y, crest ? t : step(ST, t));
        }
      }
      // a hexagon seen from the side: three faces, the middle one facing us, the corners taken off
      const hexSide = (x0, x1, y0, y1) =>
        each(c, (x, y) => {
          if (x < x0 || x > x1 || y < y0 || y > y1) return;
          if ((y - y0 < 1 || y1 - y < 1) && (x - x0 < 1 || x1 - x < 1)) return;
          const w = x1 - x0,
            a = x0 + w * 0.25,
            b = x1 - w * 0.25;
          c.set(x, y, y - y0 < 1 ? ST.hi : x < a ? ST.l : x > b ? ST.d : y1 - y < 1 ? ST.d : ST.m);
        });
      hexSide(7.6, 21.4, 3.4, 9.2);
      hexSide(6.4, 22.6, 15, 21.2);
    });

    icon('paint-roller', (c) => {
      // the frame of steel wire, from the end of the roller round and down into the handle
      tube(c, smooth([[22, 7.6], [25, 8], [25.4, 11], [23, 13.6], [17, 14.2], [14.8, 15.6], [14.6, 18]], 0.85), ST);
      // the roller: a sleeve of blue paint, its nap rough, a drip hanging under it
      const sleeve = rbox(3, 3.6, 22.6, 11.4, 1.6);
      each(c, (x, y) => sleeve(x, y) && c.set(x, y, band((y - 3.6) / 7.8, MBL)));
      pores(c, (x, y) => sleeve(x, y) && y > 4 && y < 11, MBL, 3, 5, 7);
      c.col(3, 5, 10, MBL.d);
      c.rect(22, 6, 23, 9, ST.m);
      c.rect(8, 12, 9, 12, MBL.m);
      c.set(8, 13, MBL.d);
      // the handle, a hole through its end to hang it by
      upright(c, 14.6, 17, 27, (y) => (y < 19 ? 1.4 : y > 25.6 ? 2.3 - (y - 25.6) : 2.3), RC);
      c.rect(14, 24, 15, 25, GAP);
    });

    icon('paintbrush', (c) =>
      along(c, 4.4, 26, 24.6, 4.4, (u, v) => {
        if (u < 0 || u > 28.2) return null;
        if (u < 13) {
          // the handle of wood, a hole through its end
          const hw = 1.25 + 0.6 * Math.sin((Math.PI * Math.min(12, Math.max(0, u - 1))) / 12);
          if (Math.abs(v) > hw) return null;
          return Math.hypot(u - 2.4, v) < 0.7 ? GAP : rodTone(WD, v / hw);
        }
        if (u < 18) {
          // the ferrule, crimped twice
          if (Math.abs(v) > 2.5) return null;
          const t = rodTone(ST, v / 2.5);
          return (u > 14 && u < 14.8) || (u > 15.8 && u < 16.6) ? step(ST, t) : t;
        }
        // the bristles, their ends dipped in red paint
        let hw = 2.6 + (u - 18) * 0.06;
        if (u > 26) hw *= Math.sqrt(Math.max(0, 1 - ((u - 26) / 2.3) ** 2));
        if (Math.abs(v) > hw) return null;
        const p = u > 23.6 ? RC : SP,
          lit = v < -hw + 0.8;
        return lit ? p.l : Math.floor((v + 4) * 1.4) % 2 ? p.m : p.d;
      }),
    );
  }

  /* ---------- more tools ---------- */
  {
    icon('crowbar', (c) => {
      // a bar painted red lying at a slant: its foot bent a little, its top curled over into a claw that points back
      const path = smooth(
        [
          [4.2, 26.4],
          [5.6, 24.2],
          [8, 22.6],
          [18, 11.4],
          [20, 8.4],
          [22.4, 6.2],
          [24.8, 6.4],
          [26, 8.6],
          [25, 11.2],
          [23, 12.4],
        ],
        1.4,
      );
      path.forEach((p, i) => {
        const t = i / (path.length - 1);
        if (t > 0.9) p[2] = 1.4 + (t - 0.9) * 4;
        if (t < 0.06) p[2] = 1.1;
      });
      tube(c, path, (t) => (t < 0.08 || t > 0.86 ? ST : RC));
      // the cleft of the claw
      dots(c, '23,12 24,12', ST.dd);
    });

    icon('flashlight', (c) => {
      // the barrel, black, knurled where the hand holds it, the switch on top
      const barrel = rbox(3, 11, 19, 17.8, 1.4);
      each(c, (x, y) => barrel(x, y) && c.set(x, y, band((y - 11) / 6.8, DK)));
      each(c, (x, y) => barrel(x, y) && x >= 5 && x <= 12 && y >= 12 && y <= 16 && (x + y) % 2 === 0 && c.set(x, y, step(DK, c.get(x, y), -1)));
      c.rect(14, 9, 16, 10, RC.m);
      c.row(9, 14, 16, RC.l);
      // the head flaring out, chrome; the glass glowing
      const head = inPoly([[18.4, 11], [23.6, 8.8], [23.6, 20], [18.4, 17.8]]);
      each(c, (x, y) => head(x, y) && c.set(x, y, band((y - 8.8) / 11.2, ST)));
      each(c, (x, y) => ov(24.4, 14.4, 1.6, 5.4)(x, y) && c.set(x, y, x < 24 ? FL.l : FL.hi));
    });

    icon('duct-tape', (c) => {
      const cx = 12.6,
        cy = 14,
        R = 10;
      // the loose end hanging from the roll, torn across
      const strip = inPoly([[19.4, 20.6], [23.4, 16], [26.4, 24], [25.4, 25.2], [24.6, 24.4], [23.6, 26], [22.6, 25], [21.4, 26.6]]);
      each(c, (x, y) => strip(x, y) && c.set(x, y, !strip(x - 1, y) ? ST.l : !strip(x + 1, y) ? ST.dd : (x + y) % 3 ? ST.m : ST.d));
      // the side of the roll, turned a little from us
      each(c, (x, y) => {
        if (Math.hypot(x - cx, y - cy) <= R || Math.hypot(x - cx - 2.6, y - cy) > R) return;
        c.set(x, y, y < cy - 4 ? ST.m : y < cy + 3 ? ST.d : ST.dd);
      });
      // its face: the wound tape, the cardboard core, the hole
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > R) return;
        if (d < 4.3) return c.set(x, y, GAP);
        if (d < 5.9) return c.set(x, y, d < 4.9 ? WD.dd : x + y < cx + cy ? WD.l : WD.m);
        c.set(x, y, Math.abs(d - 8) < 0.4 ? ST.d : toneOf(ST, litAt(((x - cx) / R) * 0.7, ((y - cy) / R) * 0.7)));
      });
    });

    icon('chainsaw', (c) => {
      // the bar, the chain running round its edge
      const bar = rbox(14, 14.4, 27, 20.4, 3);
      each(c, (x, y) => {
        if (!bar(x, y)) return;
        const edge = !bar(x - 1, y) || !bar(x + 1, y) || !bar(x, y - 1) || !bar(x, y + 1);
        c.set(x, y, edge ? ((x + y) % 2 ? DK.m : ST.d) : y < 16 ? ST.l : ST.m);
      });
      // the engine, red, with its cooling fins and the cap of its tank
      const body = rbox(3.6, 9.6, 16, 23.6, 2.6);
      each(c, (x, y) => body(x, y) && c.set(x, y, band((y - 9.6) / 14, RC)));
      for (let y = 13; y <= 19; y += 2) c.row(y, 6, 11, RC.dd);
      c.rect(12, 20, 14, 21, DK.l);
      // the handle over the top and the guard in front of it
      tube(c, bez([5, 10.4, 1.1], [8.4, 2.6, 1.1], [15, 9.4, 1.1], 14), DK);
      c.rect(16, 5, 17, 13, DK.m);
      c.col(16, 5, 13, DK.l);
    });

    icon('magnet', (c) => {
      // a horseshoe magnet painted red, its two ends bare steel
      const cx = 14.5,
        cy = 14.4,
        R = 11,
        r = 4.4,
        U = (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          return y >= cy ? d <= R && d >= r : y >= 3 && ((x >= cx - R && x <= cx - r) || (x >= cx + r && x <= cx + R));
        };
      cloth(c, U, (x, y) => (y < 8 ? ST : RC));
      each(c, (x, y) => U(x, y) && y === 8 && c.set(x, y, RC.dd));
      // a shine along its curve and up its left arm
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (U(x, y) && x < cx && Math.abs(d - 8) < 0.5 && (y >= cy || x === Math.round(cx - 8))) c.set(x, y, y < 8 ? ST.hi : RC.l);
      });
    });
  }

  /* ---------- the garden ---------- */
  {
    icon('rake', (c) => {
      // a long handle; the head across the bottom, its teeth in a row
      upright(c, 14.5, 2, 18, () => 1.2, WD);
      c.rect(13, 16, 16, 18, ST.d);
      c.col(13, 16, 18, ST.l);
      lying(c, 3, 26, 18, 20, deep(ST));
      for (let x = 4; x <= 25; x += 3) {
        c.col(x, 21, 25, ST.l);
        c.set(x, 26, ST.m);
      }
    });

    icon('garden-fork', (c) => {
      // the handle, shaped like a D, its grip red
      const D = rbox(10.4, 2.4, 18.6, 8.6, 2.2),
        hole = rbox(12.4, 4.2, 16.6, 6.6, 0.8);
      cloth(c, (x, y) => D(x, y) && !hole(x, y), (x, y) => (y < 4.2 ? RC : WD));
      each(c, (x, y) => hole(x, y) && c.set(x, y, GAP));
      upright(c, 14.5, 8, 15, () => 1.3, WD);
      // the socket of steel, the shoulder, four flat tines
      upright(c, 14.5, 14, 16, (y) => 1.6 + (y - 14) * 0.5, ST);
      lying(c, 7, 22, 16, 18, ST);
      for (const x of [8, 12, 16, 20]) {
        c.rect(x, 19, x + 1, 25, ST.m);
        c.col(x, 19, 25, ST.l);
        c.set(x, 26, ST.d);
      }
    });

    icon('trowel', (c) =>
      along(c, 4.4, 25.6, 25.2, 4.8, (u, v) => {
        if (u < 0) return null;
        if (u < 13.4) {
          // the blade, a pointed scoop: its rim, the hollow in it, the spine where the neck joins
          const hw = u < 10 ? 4.6 * Math.sqrt(u / 10) : 4.6 - (u - 10) * 0.3;
          if (Math.abs(v) > hw) return null;
          const s = v / hw;
          if (Math.abs(v) > hw - 0.8) return s < 0 ? ST.hi : ST.d;
          if (u > 7 && Math.abs(v) < 0.5) return ST.l;
          return s < -0.2 ? ST.m : s < 0.5 ? ST.d : ST.m;
        }
        if (u < 17.8) return Math.abs(v) <= 0.9 ? rodTone(ST, v / 0.9) : null;
        if (u < 19) return Math.abs(v) <= 1.7 ? rodTone(ST, v / 1.7) : null;
        if (u < 28.6) {
          // the handle, green
          const hw = u > 27 ? 1.9 * Math.sqrt(Math.max(0, 1 - ((u - 27) / 1.6) ** 2)) : 1.9;
          return Math.abs(v) <= hw ? rodTone(LT, v / 1.9) : null;
        }
        return null;
      }),
    );

    icon('garden-shears', (c) => {
      // the handles, their grips red, curving apart; the spring between them
      const grip = (t) => (t < 0.3 ? ST : RC);
      tube(c, bez([12.6, 13, 1.5], [8.6, 18, 2], [6.4, 26.2, 1.9], 14), grip);
      tube(c, bez([15.4, 13.4, 1.5], [20, 18, 2], [21.6, 26.2, 1.9], 14), grip);
      dots(c, '12,18 13,17 14,18 15,17 16,18', GD.l);
      // the blades: the sharp one curving up, the hooked one beside it, the bolt that holds them
      form(c, inPoly([[13.6, 12.6], [11.4, 9], [10.4, 5.4], [10.8, 2.6], [12.6, 4.6], [14.4, 8], [15.4, 11.6]]), ST, -0.2);
      form(c, inPoly([[14.6, 12], [16.4, 8.6], [17.8, 5], [16.8, 3.4], [15.6, 6.4], [13.8, 10]]), DK, -0.2);
      c.line(11, 4, 13, 9, ST.hi);
      ball(c, 14.4, 12.4, 2.4, () => GD);
    });

    icon('seed-packet', (c) => {
      // a paper packet, its top crimped
      const pack = (x, y) => x >= 5 && x <= 24 && y >= 4 && y <= 27 && !(y === 4 && x % 2);
      cloth(c, pack, CR);
      c.row(5, 5, 24, CR.d);
      // the picture on it: a sunflower against the sky
      const win = rbox(7.4, 7, 21.6, 19.6, 0.6);
      each(c, (x, y) => win(x, y) && c.set(x, y, y > 17 ? LT.m : y > 14 ? MBL.l : MBL.hi));
      c.col(14, 13, 19, LF.d);
      c.col(15, 13, 19, LF.m);
      leaf(c, 14, 17, Math.PI + 0.5, 5, 2.4);
      leaf(c, 15, 16, -0.5, 5, 2.4);
      each(c, (x, y) => {
        const d = Math.hypot(x - 14.5, y - 11.4),
          a = Math.atan2(y - 11.4, x - 14.5);
        if (d <= 4.4 && d > 2 && Math.cos(a * 8) > -0.5) c.set(x, y, d > 3.4 ? YL.m : YL.l);
      });
      egg(c, 14.5, 11.4, 2.2, 2.2, CO);
      // marks for its print (no letters), and seeds drawn below
      for (let x = 8; x <= 21; x++) if (x % 4 !== 3) c.set(x, 21, CR.dd);
      for (let x = 8; x <= 17; x++) if (x % 4 !== 3) c.set(x, 23, CR.d);
      for (const x of [9, 13, 17, 21]) {
        c.rect(x, 25, x + 1, 25, WD.d);
        c.set(x, 26, WD.dd);
      }
    });
  }

  /* ---------- science ---------- */
  {
    icon('microscope', (c) => {
      // the foot and the arm, black enamel
      const foot = rbox(4.4, 23.6, 24.2, 27, 1.4);
      each(c, (x, y) => foot(x, y) && c.set(x, y, band((y - 23.6) / 3.4, DK)));
      tube(c, smooth([[19.6, 24], [21.4, 18.6], [21, 12], [18.4, 7.8]], 2.3), DK);
      lying(c, 13, 18, 7, 9, DK);
      // the stage with a slide on it, the lamp under it
      lying(c, 5, 20, 17, 18, DK);
      c.row(16, 8, 15, GL.l);
      c.set(11, 16, PK.m);
      c.set(12, 16, PK.d);
      c.rect(11, 19, 12, 20, DK.m);
      ball(c, 11.6, 21.6, 1.5, () => FL);
      // the tube, chrome, the eyepiece at its top, the turret and its lens at its foot
      upright(c, 11.6, 4, 12, () => 2.3, ST);
      upright(c, 11.6, 2, 3, () => 1.8, DK);
      upright(c, 11.6, 12, 13, () => 3, DK);
      upright(c, 11.6, 14, 15, () => 1.2, ST);
      // the knob to focus it
      ball(c, 21.6, 15, 2.2, () => ST);
    });

    icon('telescope', (c) => {
      // the tripod of wood: two legs behind, one in front
      tube(c, rod([14.6, 17.4, 0.9], [5.6, 27, 0.9]), deep(WD));
      tube(c, rod([14.6, 17.4, 0.9], [24, 27, 0.9]), deep(WD));
      tube(c, rod([14.6, 17.4, 1], [15.4, 27, 1]), WD);
      c.rect(14, 13, 15, 17, DK.m);
      c.rect(12, 16, 17, 17, DK.l);
      // the tube of brass, banded, wider at its mouth; the eyepiece at its lower end; a small finder on top
      along(c, 4.6, 17.6, 25, 6, (u, v) => {
        if (u < 5.6 || u > 10.4 || Math.abs(v + 3.2) > 0.75) return null;
        return rodTone(DK, (v + 3.2) / 0.75);
      });
      along(c, 4.6, 17.6, 25, 6, (u, v) => {
        if (u < 7 || u > 9 || v > -1 || v < -2.6) return null;
        return DK.d;
      });
      along(c, 4.6, 17.6, 25, 6, (u, v) => {
        if (u < -1.6 || u > 22.6) return null;
        const hw = u < 0 ? 0.9 : u < 15.6 ? 1.7 + u * 0.04 : 2.8;
        if (Math.abs(v) > hw) return null;
        const p = u < 0 ? DK : Math.abs(u - 6) < 0.6 || Math.abs(u - 15.6) < 0.7 || u > 22 ? deep(GD) : GD;
        return rodTone(p, v / hw);
      });
    });

    icon('test-tube', (c) =>
      along(c, 12.8, 26.8, 16.6, 3.2, (u, v, L) => {
        // a glass tube, green to half way, bubbles in it, a lip at its mouth
        const R = 2.6;
        if (u < 0 || u > L) return null;
        let hw = u < R ? Math.sqrt(Math.max(0, R * R - (R - u) ** 2)) : R;
        if (u > L - 1.2) hw = R + 0.6;
        if (Math.abs(v) > hw) return null;
        const s = v / hw;
        if (u > L - 1.2) return s < 0 ? GL.hi : GL.m;
        if (Math.abs(v) > hw - 0.7) return s < 0 ? GL.l : GL.d;
        if (u < 13.6) {
          if ([[4, 0.4], [7.4, -0.6], [10.2, 0.8]].some(([bu, bv]) => Math.hypot(u - bu, v - bv) < 0.6)) return LT.hi;
          return Math.abs(u - 13.1) < 0.5 ? LT.hi : s > -0.75 && s < -0.35 ? LT.l : s < 0.3 ? LT.m : LT.d;
        }
        return s > -0.75 && s < -0.35 ? GL.hi : GL.l;
      }),
    );

    icon('test-tube-rack', (c) => {
      // four tubes of different things, each filled to its own mark
      const tubes = [
        [7.4, 17, RC],
        [12.4, 13.4, YL],
        [17.4, 19, LT],
        [22.2, 11.6, MBL],
      ];
      for (const [x0, lv, p] of tubes)
        each(c, (x, y) => {
          const R = 1.9;
          if (y < 6 || y > 23.8) return;
          const hw = y > 23.8 - R ? Math.sqrt(Math.max(0, R * R - (y - (23.8 - R)) ** 2)) : y < 7 ? R + 0.5 : R,
            dx = x - x0;
          if (Math.abs(dx) > hw) return;
          const s = dx / Math.max(hw, 0.5);
          if (y < 7) return c.set(x, y, s < 0 ? GL.hi : GL.m);
          if (y >= lv) return c.set(x, y, y === Math.round(lv) ? p.hi : s < -0.3 ? p.l : s < 0.4 ? p.m : p.d);
          c.set(x, y, s < -0.3 ? GL.hi : s > 0.4 ? GL.m : GL.l);
        });
      // the rack: a board with holes the tubes stand through, the base they stand on, its two ends
      const top = rbox(2.6, 13.2, 26.4, 15.6, 0.6),
        base = rbox(2.4, 24.2, 26.6, 27, 0.6);
      each(c, (x, y) => top(x, y) && c.set(x, y, y < 14 ? WD.l : y > 15 ? WD.d : WD.m));
      each(c, (x, y) => base(x, y) && c.set(x, y, y < 25 ? WD.l : y > 26 ? WD.dd : WD.m));
      c.rect(3, 13, 4, 24, WD.m);
      c.col(3, 13, 24, WD.l);
      c.rect(25, 13, 26, 24, WD.d);
    });

    icon('beaker', (c) => {
      // a glass beaker with a spout, half full of something blue, marked for measuring (no numbers)
      const body = rbox(6.4, 6, 22.6, 26.8, 1.6),
        spout = inPoly([[6.8, 7.4], [3.8, 4.4], [7.4, 5]]),
        glass = (x, y) => body(x, y) || spout(x, y) || (y >= 5 && y < 6.4 && x >= 6 && x <= 23);
      each(c, (x, y) => {
        if (!glass(x, y)) return;
        const wall = !glass(x - 1, y) || !glass(x + 1, y) || !glass(x, y + 1) || y < 6;
        if (wall) return c.set(x, y, x < 14 ? GL.l : GL.d);
        if (y >= 14) return c.set(x, y, y === 14 ? MBL.hi : x < 10 ? MBL.l : x > 19 ? MBL.d : MBL.m);
        c.set(x, y, x < 10 ? GL.hi : GL.l);
      });
      for (const y of [9, 12, 15, 18, 21, 24]) for (let x = 9; x <= (y % 6 === 0 ? 12 : 11); x++) c.set(x, y, y >= 14 ? MBL.dd : GL.d);
      c.col(20, 8, 12, GL.hi);
    });

    thing(
      'science-flask',
      (c) => {
        // a flask with a narrow neck and a wide foot, pink and bubbling
        const half = (y) => (y < 8.6 ? 3.2 : y < 14 ? 2.4 : Math.min(11.2, 2.4 + (y - 14) * 0.72) - (y > 25.6 ? (y - 25.6) * 1.6 : 0)),
          flask = (x, y) => y >= 7.6 && y <= 27 && Math.abs(x - 14.5) <= half(y);
        each(c, (x, y) => {
          if (!flask(x, y)) return;
          const s = (x - 14.5) / half(y),
            wall = !flask(x - 1, y) || !flask(x + 1, y) || !flask(x, y + 1) || y < 8.6;
          if (wall) return c.set(x, y, s < 0 ? GL.l : GL.d);
          if (y >= 17) return c.set(x, y, y === 17 ? PK.hi : s < -0.5 ? PK.l : s < 0.4 ? PK.m : PK.d);
          c.set(x, y, s < -0.3 ? GL.hi : GL.l);
        });
        for (const [x, y] of [
          [11, 22],
          [16, 20],
          [18, 24],
          [13, 19],
          [9, 25],
        ])
          c.set(x, y, PK.hi);
        dots(c, '17,23 19,24 18,25 17,24', PK.l);
      },
      {
        after: (c) => {
          // bubbles rising out of its mouth
          for (const [x, y] of [
            [13, 4],
            [16, 2],
          ])
            for (const [dx, dy] of [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ])
              if (!c.get(x + dx, y + dy)) c.set(x + dx, y + dy, PK.l);
        },
      },
    );
  }

  return done();
};
