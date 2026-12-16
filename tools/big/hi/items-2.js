/* Items & treasure, part 2 — money (an old copper coin with a square hole, stacks of gold, a sack of coins), things of
 * paper and leather (a scroll, a book of spells, a treasure map, a sealed letter), remains (a bone, a skull), a gold
 * bell, a compass, an hourglass, light (a torch, a candle in its chamberstick, a lantern), a quill, a crystal ball, a
 * pack, a pair of dice, a trophy and a coil of rope, drawn again finer than the stage's pixels (see _kit.js). The
 * copper coin lies flat, so that it is not the gold one or the silver one in another colour. Every thing is an old
 * 16 x 16 icon: one picture each. */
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


  /* ---------- helpers of this batch ---------- */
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
  /** A spark of light: a small cross, drawn after the outline where nothing is drawn. */
  const spark = (c, x, y, col, n = 2) => {
    for (let k = -n; k <= n; k++)
      for (const [px, py] of [
        [x + k, y],
        [x, y + k],
      ])
        if (!c.get(px, py)) c.set(px, py, Math.abs(k) === n ? col : CW.hi);
  };
  /** The tone of a round rod at s across it (-1 its lit edge, 1 its shadowed one). */
  const rodTone = (p, s) => (s < -0.6 ? p.l : s < -0.2 ? p.hi : s < 0.3 ? p.m : s < 0.7 ? p.d : p.dd);
  /** A curve of light on something round: the arc about cx, cy (rx by ry) from the angle a0 to a1. */
  const shine = (c, cx, cy, rx, ry, a0, a1, col) => {
    for (let a = a0; a <= a1; a += 0.04) c.set(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), col);
  };
  /** A flame from its tip at y0 down to its root at y1, w wide at most, about cx; it sways by sway. */
  const flame = (c, cx, y0, y1, w, sway = 0) =>
    each(c, (x, y) => {
      const t = (y - y0) / (y1 - y0);
      if (t < 0 || t > 1) return;
      const mid = cx + Math.sin(t * 4.2 + 0.6) * sway * (1 - t),
        f = t < 0.7 ? Math.sin((Math.PI / 2) * (t / 0.7)) ** 1.25 : Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)),
        d = Math.abs(x - mid) / Math.max(w * f, 0.45);
      if (d > 1) return;
      c.set(x, y, d < 0.45 && t > 0.42 ? FL.hi : d < 0.78 && t > 0.16 ? FL.l : t > 0.86 || d > 0.92 ? FL.d : FL.m);
    });

  const CU = T('#f6c09a', '#dc8c5c', '#b66a3e', '#86482a', '#5a2e1c'), // copper
    SAK = T('#ecd4a4', '#ccaa74', '#a6824e', '#7c5c36', '#523c24'), // sacking
    PCH = T('#fff6da', '#f2e0b0', '#d8c088', '#b09864', '#7c6a46'), // parchment
    LR = T('#e8806e', '#c04a40', '#98302e', '#6c2024', '#481618'), // red leather
    BN = T('#fffaf0', '#efe4cc', '#d4c4a4', '#a8977a', '#786a54'), // bone
    SND = T('#fff2c4', '#f2d896', '#dab86c', '#b0904e', '#7e663a'), // sand
    KH = T('#dcd09c', '#b8aa70', '#928652', '#6a6038', '#484026'), // canvas
    HMP = T('#f2dca4', '#d6b87c', '#b29258', '#886a3e', '#5c482a'); // hemp

  /* ---------- money ---------- */
  {
    thing('coin-copper', (c) => {
      // an old copper coin with a square hole, lying on the floor seen from in front: its edge below it, a raised rim
      // that catches the light, a raised square round the hole, marks struck round it
      const cx = 14.5,
        cy = 15.8,
        rx = 11.4,
        ry = 7.4,
        face = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
      each(c, (x, y) => {
        if (face(x, y)) return;
        for (let s = 0.3; s <= 2.4; s += 0.3)
          if (((x - cx) / rx) ** 2 + ((y - cy - s) / ry) ** 2 <= 1) return c.set(x, y, x < 8 ? CU.m : x < 19 ? CU.d : CU.dd);
      });
      each(c, (x, y) => {
        if (!face(x, y)) return;
        const u = (x - cx) / rx,
          v = (y - cy) / ry,
          d = Math.hypot(u, v),
          s = u * 0.6 + v * 0.8;
        if (d > 0.82) return c.set(x, y, s < -0.25 ? CU.hi : s < 0.35 ? CU.l : CU.m);
        if (d > 0.72) return c.set(x, y, s < 0 ? CU.d : CU.hi);
        c.set(x, y, s < -0.35 ? CU.l : s > 0.45 ? CU.d : CU.m);
      });
      // the square hole, its far wall in shadow; the raised square round it
      each(c, (x, y) => {
        const dx = Math.abs(x - cx),
          dy = Math.abs(y - cy);
        if (dx <= 2.6 && dy <= 1.8) return c.set(x, y, y < cy ? CU.dd : GAP);
        if (dx <= 4 && dy <= 2.9) return c.set(x, y, x - cx + (y - cy) * 1.4 < 0 ? CU.hi : CU.d);
      });
      for (const [x0, x1, y] of [
        [6, 8, 15],
        [21, 23, 15],
        [14, 15, 10],
        [14, 15, 20],
      ]) {
        c.row(y, x0, x1, CU.hi);
        c.row(y + 1, x0, x1, CU.dd);
      }
      dots(c, '7,11 8,10', CW.hi);
    });

    thing(
      'coin-stack',
      (c) => {
        // gold coins stacked: a tall pile and a short one behind it, the milled edges of each, the top coin's face
        const coin = (cx, cy, top) => {
          const rx = 6.4,
            ry = 2.3;
          const band = (x, y) => {
            for (let s = 0; s <= 1.9; s += 0.3) if (((x - cx) / rx) ** 2 + ((y - cy - s) / ry) ** 2 <= 1) return true;
            return false;
          };
          each(c, (x, y) => {
            if (!band(x, y)) return;
            const u = (x - cx) / rx,
              k = u < -0.6 ? 0 : u < 0.1 ? 1 : u < 0.6 ? 2 : 3;
            c.set(x, y, band(x, y + 1) ? [GD.hi, GD.l, GD.m, GD.d][k] : [GD.m, GD.d, GD.d, GD.dd][k]);
          });
          each(c, (x, y) => {
            if (!ov(cx, cy, rx, ry)(x, y)) return;
            const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
            c.set(x, y, d > 0.8 ? (y < cy ? GD.hi : GD.m) : top && d > 0.5 && d < 0.66 ? GD.m : top && d < 0.2 ? GD.d : GD.l);
          });
        };
        for (const [x, k] of [
          [20.6, 0],
          [20.2, 1],
          [20.8, 2],
          [20.4, 3],
        ])
          coin(x, 24.4 - k * 2.1, k === 3);
        for (const [x, k] of [
          [10.4, 0],
          [10.8, 1],
          [10.2, 2],
          [10.6, 3],
          [10.4, 4],
          [10.9, 5],
          [10.5, 6],
        ])
          coin(x, 24.4 - k * 2.1, k === 6);
      },
      { after: (c) => spark(c, 17, 7, GD.l) },
    );

    thing('money-bag', (c) => {
      // a sack of coins: fat at the bottom, gathered at the neck under a red cord, its mouth frilled above it, a coin
      // sewn on its front, two coins spilled at its foot
      eggBall(c, 14.5, 19.6, 9.8, 7.6, () => SAK);
      upright(c, 14.5, 9, 12, (y) => 3 + (y - 9) * 0.5, SAK);
      for (const [x0, x1] of [
        [12, 10],
        [17, 19],
      ])
        c.line(x0, 12, x1, 16, SAK.d);
      c.line(14, 12, 14, 15, SAK.d);
      each(c, (x, y) => {
        if (y < 3.6 || y > 9.4) return;
        const t = (9.4 - y) / 5.8,
          dx = x - 14.5;
        if (Math.abs(dx) > 2.6 + 3.6 * t || y < 4 + Math.abs(Math.sin(dx * 1.05)) * 1.6) return;
        c.set(x, y, Math.round(dx + 0.5) % 3 === 0 ? SAK.d : dx < -1 ? SAK.l : dx > 2 ? SAK.m : SAK.hi);
      });
      for (let x = 11; x <= 18; x++) {
        c.set(x, 9, RC.m);
        c.set(x, 10, RC.d);
      }
      dots(c, '19,10 20,11 20,12 19,13 21,12', RC.m);
      // the coin sewn on it
      egg(c, 14.5, 20.4, 3.6, 3.4, GD);
      ringAt(c, 14.5, 20.4, 2.2, 0.45, deep(GD));
      dots(c, '14,20 15,20', GD.d);
      // spilled
      each(c, (x, y) => (ov(5.6, 26.2, 2.9, 1.2)(x, y) || ov(23.6, 26.4, 2.9, 1.2)(x, y)) && c.set(x, y, y < 26 ? GD.l : GD.d));
    });
  }

  /* ---------- paper and leather ---------- */
  {
    thing('scroll', (c) => {
      // a scroll of parchment hung open between two rolls with turned wooden ends; lines of writing on it (marks,
      // not letters) and a red mark at its head
      each(c, (x, y) => {
        if (y < 6 || y > 23.4) return;
        const w = Math.sin(y * 0.7) * 0.4;
        if (x < 7.2 + w || x > 21.8 + w) return;
        c.set(x, y, x < 8.4 + w ? PCH.hi : x > 20.6 + w ? PCH.m : PCH.l);
      });
      const R = rng(11);
      for (let y = 10; y <= 20; y += 2) {
        let x = y === 10 ? 12 : 9;
        while (x < 20) {
          const n = 2 + Math.floor(R() * 4);
          for (let k = 0; k < n && x + k < 20; k++) c.set(x + k, y, CO.d);
          x += n + 1;
        }
      }
      c.rect(9, 9, 10, 10, RC.m);
      c.set(9, 9, RC.l);
      c.set(10, 11, RC.d);
      const roll = (y0) =>
        each(c, (x, y) => {
          const v = (y - y0) / 1.9;
          if (Math.abs(v) > 1) return;
          if (x >= 5.6 && x <= 23.4) c.set(x, y, v < -0.4 ? PCH.hi : v < 0.3 ? PCH.l : v < 0.7 ? PCH.m : PCH.d);
          else if (x >= 3.2 && x <= 25.8 && Math.abs(v) < 0.8) c.set(x, y, v < -0.2 ? CO.l : v < 0.4 ? CO.m : CO.d);
        });
      roll(5.2);
      roll(24.6);
    });

    thing('book-red', (c) => {
      // a book of spells bound in red leather, stood up and turned a little: gilt corners, a gilt star in a ring on
      // its cover, its pages showing along its right side, a strap and clasp holding it shut
      each(c, (x, y) => {
        if (x < 21 || x > 25.4) return;
        if (y < 4.4 + (x - 21) * 0.3 || y > 26.4) return;
        c.set(x, y, x > 24.2 ? LR.dd : y % 2 ? CR.l : CR.m);
      });
      each(c, (x, y) => {
        if (x < 4 || x > 7 || y < 4.2 || y > 25.8) return;
        c.set(x, y, x < 5 ? LR.m : LR.d);
      });
      c.row(8, 4, 6, GD.d);
      c.row(21, 4, 6, GD.d);
      const cover = rbox(6.2, 3.4, 21.6, 26, 1);
      each(c, (x, y) => {
        if (!cover(x, y)) return;
        const rim = x < 7.2 || y < 4.4;
        c.set(x, y, rim ? LR.l : x > 20.6 || y > 25 ? LR.d : LR.m);
      });
      each(c, (x, y) => {
        const a = x - 6.2,
          b = 21.6 - x,
          t = y - 3.4,
          d = 26 - y;
        if (cover(x, y) && (a + t < 4 || b + t < 4 || a + d < 4 || b + d < 4)) c.set(x, y, a + t < 4 ? GD.hi : b + d < 4 ? GD.d : GD.m);
      });
      ringAt(c, 13.9, 14.6, 4.4, 0.6, GD);
      const star = inPoly(starPts(13.9, 14.6, 4, 3.4, 1.1, -Math.PI / 2));
      each(c, (x, y) => star(x, y) && c.set(x, y, x < 14 ? GD.hi : GD.m));
      // the strap from behind over the pages to the clasp
      c.rect(19, 13, 25, 16, LR.d);
      c.row(13, 19, 25, LR.m);
      c.rect(18, 12, 20, 17, GD.m);
      c.col(18, 12, 17, GD.hi);
      c.col(20, 12, 17, GD.d);
      c.set(19, 14, GAP);
    });

    thing('map', (c) => {
      // a treasure map: parchment curled at its top and bottom edges, an island inked on it in a pale sea, a dotted
      // way across to a cross, a star in its corner for north
      const sheet = inPoly([
          [3.4, 6.2],
          [25.8, 4.6],
          [26.4, 24.2],
          [3, 25.8],
        ]),
        sea = inPoly([
          [5.6, 9],
          [24, 7.8],
          [24.4, 21.8],
          [5.2, 23],
        ]),
        island = (x, y) => ov(13.4, 15.8, 6.6, 4.4)(x, y) || ov(17.8, 13.2, 3.6, 3.2)(x, y) || ov(10.4, 18.6, 3.4, 2.4)(x, y);
      each(c, (x, y) => {
        if (!sheet(x, y)) return;
        if (island(x, y)) {
          const coast = !island(x - 1, y) || !island(x + 1, y) || !island(x, y - 1) || !island(x, y + 1);
          return c.set(x, y, coast ? CO.m : (x * 3 + y * 5) % 11 === 0 ? PCH.d : PCH.m);
        }
        if (sea(x, y)) return c.set(x, y, (x + y * 3) % 9 === 0 || (x + 1 + y * 3) % 9 === 0 ? MBL.l : MBL.hi);
        c.set(x, y, (x * 7 + y * 13) % 23 === 0 ? PCH.m : PCH.l);
      });
      // two hills
      dots(c, '11,15 12,14 13,15 14,14 15,15', CO.d);
      // the way and the cross
      dots(c, '6,20 8,20 10,21 12,20 14,19 15,17 16,16', RC.m);
      dots(c, '17,12 19,12 18,13 17,14 19,14', RC.d);
      // the north star
      dots(c, '22,8 22,9 22,10 21,9 23,9', CO.d);
      c.set(22, 7, CO.m);
      // the curls: the top rolled back, the bottom rolled toward us
      each(c, (x, y) => {
        if (!sheet(x, y)) return;
        const top = 6.2 - ((x - 3.4) * 1.6) / 22.4,
          bot = 25.8 - ((x - 3) * 1.6) / 23.4;
        if (y - top < 1) c.set(x, y, PCH.hi);
        else if (y - top < 2) c.set(x, y, PCH.d);
        if (bot - y < 3.2) c.set(x, y, bot - y < 1 ? PCH.d : bot - y < 2 ? PCH.l : PCH.hi);
      });
    });

    thing('letter', (c) => {
      // a letter sealed in its envelope, its back to us: the flap folded down to a seal of red wax, the folds of its
      // sides; the envelope tipped a little
      const a = -0.1,
        ca = Math.cos(a),
        sa = Math.sin(a),
        cx = 14.5,
        cy = 16.6,
        loc = (x, y) => [(x - cx) * ca + (y - cy) * sa, -(x - cx) * sa + (y - cy) * ca];
      each(c, (x, y) => {
        const [u, v] = loc(x, y);
        if (Math.abs(u) > 11.4 || Math.abs(v) > 7.2) return;
        const flapW = (11.4 * (1.4 - v)) / 8.6;
        if (Math.abs(u) <= flapW) return c.set(x, y, Math.abs(u) > flapW - 0.9 ? CR.d : v < -6.4 ? CR.l : CR.hi);
        const fl = (11.4 * (v - 0.8)) / 6.4;
        if (v > 0.8 && Math.abs(Math.abs(u) - fl) < 0.6) return c.set(x, y, CR.d);
        c.set(x, y, v > 0.8 && Math.abs(u) < fl ? CR.l : CR.m);
      });
      const [sx, sy] = [cx + 1.4 * -sa, cy + 1.4 * ca];
      egg(c, sx, sy, 2.8, 2.7, RD);
      ringAt(c, sx, sy, 1.5, 0.4, deep(RD));
      dots(c, `${Math.round(sx)},${Math.round(sy + 3)} ${Math.round(sx)},${Math.round(sy + 4)}`, RD.d);
    });
  }

  /* ---------- remains, and a bell ---------- */
  {
    thing('bone', (c) => {
      // a bone lying at a slant: its shaft, thickening toward its ends, the two round knobs at each
      const ax = 6.6,
        ay = 21.4,
        bx = 22.4,
        by = 9.6;
      along(c, ax, ay, bx, by, (u, v, L) => {
        if (u < 0 || u > L) return null;
        const hw = 1.6 + 0.7 * (1 - Math.sin((Math.PI * u) / L));
        return Math.abs(v) <= hw ? rodTone(BN, v / hw) : null;
      });
      for (const [x, y] of [
        [4.9, 20.1],
        [7.4, 23.4],
        [21.6, 7.6],
        [24.1, 10.9],
      ])
        egg(c, x, y, 2.7, 2.7, BN);
    });

    thing('skull', (c) => {
      // a skull turned a little to our left: its dome, the dark sockets and the hole of the nose, the cheekbones, a row
      // of teeth, the jaw beneath; a crack across its crown
      const cx = 15,
        cy = 11.2,
        head = (x, y) => ov(cx, cy, 9.8, 8.6)(x, y) || rbox(8, 13, 21.8, 21.4, 3)(x, y);
      each(c, (x, y) => head(x, y) && c.set(x, y, toneOf(BN, litAt((x - cx) / 11, (y - cy - 1) / 12) + (x > 20 ? -0.2 : 0))));
      const jaw = inPoly([
        [9.4, 21],
        [20.6, 21],
        [20, 24.2],
        [17.6, 26.6],
        [12.4, 26.6],
        [10, 24.2],
      ]);
      each(c, (x, y) => jaw(x, y) && c.set(x, y, x < 12 ? BN.l : x > 18 ? BN.d : BN.m));
      dots(c, '9,10 10,10 11,10', BN.hi);
      each(c, (x, y) => {
        if (ov(10.8, 13.8, 2.8, 2.9)(x, y) || ov(18.8, 13.8, 2.4, 2.8)(x, y)) c.set(x, y, y < 13 ? GAP : DK.d);
        if (
          inPoly([
            [13.6, 16],
            [16.4, 16],
            [15.5, 19],
            [14.5, 19],
          ])(x, y)
        )
          c.set(x, y, GAP);
      });
      dots(c, '8,17 9,18 21,17 20,18', BN.d);
      for (let x = 10; x <= 19; x++) {
        c.set(x, 20, BN.d);
        c.set(x, 21, x % 2 ? BN.hi : BN.d);
        c.set(x, 22, x % 2 ? BN.l : BN.d);
        c.set(x, 23, BN.d);
      }
      c.line(18, 3, 19, 5, BN.dd);
      c.line(19, 5, 18, 7, BN.dd);
      c.set(20, 6, BN.dd);
    });

    add('bell', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the loop on its crown stays open
      f(c) {
        // a bell of gold: a loop on its crown, its waist, rings cast round it, its lip flared wide, the clapper hanging
        ringAt(c, 14.5, 4.4, 1.9, 0.7, GD);
        const half = profile([
          [6, 3.2],
          [7.2, 4.3],
          [9.6, 4.7],
          [14, 5.4],
          [17.2, 6.8],
          [19.4, 8.8],
          [21, 10.4],
          [22.4, 11],
          [23.4, 10.8],
        ]);
        upright(c, 14.5, 6, 23, half, GD);
        for (const [y, w] of [
          [9, 4.8],
          [19, 9],
        ]) {
          c.row(y, Math.ceil(14.5 - w), Math.floor(14.5 + w), GD.d);
          c.row(y + 1, Math.ceil(14.5 - w), Math.floor(14.5 + w) - 1, GD.hi);
        }
        each(c, (x, y) => ov(14.5, 23.4, 9.4, 1.2)(x, y) && y > 23 && c.set(x, y, GD.dd));
        egg(c, 14.5, 25, 1.9, 1.8, deep(GD));
        settle(c, 'bell');
      },
    });
  }

  /* ---------- for finding the way and keeping the time ---------- */
  {
    thing('compass', (c) => {
      // a brass compass lying on the table, seen from in front: its thick round case, the bezel round the glass, a pale
      // card with a dark star of the four ways and brown points between them, the needle red to the north and steel
      // to the south, a pin through its middle
      const cx = 14.5,
        cy = 13.8,
        rx = 11.6,
        ry = 9.2,
        el = (dy) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy - dy) / ry) ** 2 <= 1;
      each(c, (x, y) => {
        if (el(0)(x, y)) return;
        for (let s = 0.3; s <= 3.3; s += 0.3) if (el(s)(x, y)) return c.set(x, y, x < 8 ? GD.m : x < 20 ? GD.d : GD.dd);
      });
      each(c, (x, y) => {
        if (!el(0)(x, y)) return;
        const u = (x - cx) / rx,
          v = (y - cy) / ry,
          d = Math.hypot(u, v),
          s = u * 0.6 + v * 0.8;
        if (d > 0.88) return c.set(x, y, s < -0.3 ? GD.hi : s < 0.3 ? GD.l : GD.m);
        if (d > 0.8) return c.set(x, y, s < 0 ? GD.dd : GD.hi);
        c.set(x, y, s < -0.3 ? CR.hi : CR.l);
      });
      // the points of the star, each split in a light half and a dark half
      const at = (r, a) => [cx + Math.cos(a) * r * rx * 0.8, cy + Math.sin(a) * r * ry * 0.8];
      const star = (n0, R, r, light, dark) => {
        for (let k = 0; k < 4; k++) {
          const a = n0 + (k * Math.PI) / 2,
            tip = at(R, a),
            o = [cx, cy];
          const one = inPoly([o, at(r, a - Math.PI / 4), tip]),
            two = inPoly([o, tip, at(r, a + Math.PI / 4)]);
          each(c, (x, y) => (one(x, y) ? c.set(x, y, light) : two(x, y) ? c.set(x, y, dark) : null));
        }
      };
      star(-Math.PI / 4, 0.72, 0.3, CO.l, CO.d);
      star(-Math.PI / 2, 0.98, 0.34, DK.l, DK.dd);
      // the needle, a little off north
      const na = -Math.PI / 2 + 0.7,
        nx = Math.cos(na) * 0.9 * rx * 0.8,
        ny = Math.sin(na) * 0.9 * ry * 0.8;
      along(c, cx, cy, cx + nx, cy + ny, (u, v, L) => (u >= 0 && u <= L && Math.abs(v) <= 2 * (1 - u / L) ? (v < 0 ? RD.l : RD.d) : null));
      along(c, cx, cy, cx - nx, cy - ny, (u, v, L) => (u >= 0 && u <= L && Math.abs(v) <= 2 * (1 - u / L) ? (v < 0 ? ST.d : ST.hi) : null));
      dots(c, '14,13 15,14', GD.l);
      dots(c, '15,13 14,14', GD.d);
    });

    thing('hourglass', (c) => {
      // an hourglass in a frame of dark turned wood: the sand running from the upper glass through the neck to a heap
      // below
      for (const px of [7.2, 21.8])
        upright(c, px, 5, 24, (y) => ([10, 15, 20].some((b) => Math.abs(y - b) < 0.8) ? 1.5 : 0.9), CO);
      const half = (y) => 0.9 + 4.7 * (Math.abs(y - 15) / 9.4) ** 0.55;
      each(c, (x, y) => {
        if (y < 5.6 || y > 24.4) return;
        const dx = x - 14.5,
          h = half(y);
        if (Math.abs(dx) > h) return;
        if (Math.abs(dx) > h - 1) return c.set(x, y, dx < 0 ? GL.l : GL.d);
        const s = dx / h,
          sand = (y < 15 && y > 9 + 1.8 * Math.max(0, 1 - (dx / 3.6) ** 2)) || (y > 15 && y >= 19 + 5.4 * (Math.abs(dx) / 5.4) ** 1.3);
        if (sand) return c.set(x, y, s < -0.4 ? SND.l : s < 0.35 ? SND.m : SND.d);
        c.set(x, y, s < -0.45 ? GL.hi : GL.l);
      });
      c.col(14, 15, 19, SND.l);
      for (const y0 of [2.6, 24.2]) {
        const plate = rbox(4.6, y0, 24.4, y0 + 3, 1.2);
        each(c, (x, y) => plate(x, y) && c.set(x, y, y < y0 + 1 ? CO.l : y > y0 + 2 ? CO.d : CO.m));
      }
    });
  }

  /* ---------- light ---------- */
  {
    thing(
      'torch',
      (c) => {
        // a burning torch: a stick of dark wood, its head bound in rags soaked in pitch, a tall flame licking up
        along(c, 13.4, 27, 15.2, 12.4, (u, v, L) => (u >= 0 && u <= L && Math.abs(v) <= 1.3 ? rodTone(CO, v / 1.3) : null));
        each(c, (x, y) => {
          if (y < 9.4 || y > 14.6) return;
          const hx = 15.3,
            hw = 2.8 - Math.abs(y - 12) * 0.16;
          if (Math.abs(x - hx) > hw) return;
          const wrap = Math.floor((y + (x - hx) * 0.6) / 1.5) % 2;
          c.set(x, y, x - hx < -1.4 ? (wrap ? DK.hi : DK.l) : wrap ? DK.m : DK.d);
        });
        flame(c, 11.4, 4.8, 11, 2, -0.8);
        flame(c, 19.2, 4, 10.8, 2.1, 0.9);
        flame(c, 15.2, 2, 11.6, 4.6, 1.2);
      },
      {
        after: (c) => {
          dots(c, '11,2 20,1', FL.l);
          c.set(17, 0, FL.m);
        },
      },
    );

    add('candle', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the ring to hold it by stays open
      f(c) {
        // a candle in a brass chamberstick: the dish, the ring to carry it by, the socket, wax run down its side, the
        // flame
        ringAt(c, 24, 22.2, 2.2, 0.7, GD);
        each(c, (x, y) => ov(13.4, 24.8, 10.2, 2.6)(x, y) && c.set(x, y, y < 24 ? GD.l : y > 25.6 ? GD.d : GD.m));
        each(c, (x, y) => ov(13.4, 24, 8.6, 1.4)(x, y) && c.set(x, y, x < 11 ? GD.hi : GD.l));
        upright(c, 13.4, 20, 23, () => 3, GD);
        upright(c, 13.4, 9, 20, () => 3.1, CR);
        c.row(9, 11, 16, CR.hi);
        c.row(10, 12, 15, CR.l);
        for (const [x, y1] of [
          [11, 14],
          [16, 12],
        ])
          for (let y = 9; y <= y1; y++) c.set(x, y, y === y1 ? CR.m : CR.hi);
        c.col(13, 7, 8, DK.m);
        flame(c, 13.4, 1.8, 7.6, 2.3);
        settle(c, 'candle');
      },
    });

    add('lantern', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the ring to carry it by stays open
      f(c) {
        // an iron lantern: a ring to carry it by, a pointed cap with holes for the smoke, panes of glass lit gold by
        // the candle inside, bars between them, a heavy foot
        ringAt(c, 14.5, 3.4, 1.8, 0.6, DK);
        each(c, (x, y) => {
          if (y < 5 || y > 8.6) return;
          if (Math.abs(x - 14.5) <= 2 + (y - 5) * 1.9) c.set(x, y, x < 13 ? DK.l : x > 17 ? DK.d : DK.m);
        });
        dots(c, '12,7 14,7 16,7', GAP);
        each(c, (x, y) => {
          if (y < 8.6 || y > 22.6 || Math.abs(x - 14.5) > 7.2) return;
          const d = Math.hypot((x - 14.5) / 7, (y - 16) / 7.4);
          c.set(x, y, d < 0.32 ? FL.hi : d < 0.6 ? FL.l : d < 0.86 ? FL.m : FL.d);
        });
        upright(c, 14.5, 17, 21, () => 1.4, CR);
        flame(c, 14.5, 12.4, 16.6, 1.3);
        for (const x of [7, 22]) c.col(x, 9, 22, x < 14 ? DK.l : DK.d);
        for (const x of [11, 18]) c.col(x, 9, 22, DK.m);
        for (const y of [9, 22]) c.row(y, 7, 22, DK.m);
        c.row(8, 7, 22, DK.l);
        each(c, (x, y) => y >= 23 && y <= 26.6 && Math.abs(x - 14.5) <= 8.4 - (y > 25.6 ? 0.8 : 0) && c.set(x, y, y < 24 ? DK.l : x < 9 ? DK.m : DK.d));
        settle(c, 'lantern');
      },
    });
  }

  /* ---------- the quill, the ball, the pack ---------- */
  {
    thing('feather', (c) => {
      // a quill pen: a long white feather, its vane wide on one side and narrow on the other and parted here and
      // there; its bare barrel cut to a nib, dark with ink
      along(c, 5.4, 26.2, 24.8, 3.2, (u, v, L) => {
        if (u < 0 || u > L) return null;
        if (u < 3) return Math.abs(v) <= 0.3 + u * 0.32 ? (u < 1.6 ? DK.m : v < 0 ? ST.l : ST.m) : null;
        if (u < 8) return Math.abs(v) <= 1 ? (v < 0 ? CW.hi : CW.m) : null;
        const k = (u - 8) / (L - 8),
          left = 1.8 * Math.sin(Math.PI * Math.min(1, k * 1.05)),
          right = 3.9 * Math.sin(Math.PI * k ** 0.75);
        if (v < -left - 0.5 || v > right + 0.5) return null;
        if (Math.abs(v) < 0.55) return CW.m;
        if (v > 1.2 && Math.floor(u - v * 0.9) % 6 === 0) return null;
        if (v < -0.9 && Math.floor(u + v * 0.9) % 7 === 0) return null;
        return v < 0 ? CW.hi : v > right * 0.65 ? CW.m : CW.l;
      });
    });

    thing('crystal-ball', (c) => {
      // a crystal ball on its stand: a globe of glass with a violet mist turning in it, light caught on its rim; a
      // ring of gold holding it on a stepped foot of dark wood
      const cx = 14.5,
        cy = 11.8,
        R = 9.2;
      each(c, (x, y) => {
        const dx = (x - cx) / R,
          dy = (y - cy) / R,
          r = Math.hypot(dx, dy);
        if (r > 1) return;
        const sw = Math.sin(Math.atan2(dy, dx) * 2 + r * 7);
        let col = sw > 0.55 ? PU.hi : sw > -0.2 ? PU.l : PU.m;
        if (r > 0.82 && dx + dy < -0.2) col = PU.d;
        if (r > 0.78 && dx + dy > 0.45) col = PU.hi;
        c.set(x, y, col);
      });
      shine(c, cx, cy, 6.4, 6.4, 3.65, 4.3, CW.hi);
      dots(c, '10,8 11,7', CW.hi);
      upright(c, cx, 19, 21, () => 5.6, GD);
      upright(c, cx, 22, 24, () => 6.6, CO);
      upright(c, cx, 25, 27, () => 8.4, CO);
    });

    thing('backpack', (c) => {
      // an adventurer's pack of canvas: a leather flap over its top, strapped and buckled, a pocket on its front, a
      // red blanket rolled and strapped on top
      const body = rbox(5.6, 7.6, 23.4, 26.8, 3.2);
      each(c, (x, y) => body(x, y) && c.set(x, y, x < 7.6 ? KH.l : x > 21.4 || y > 25 ? KH.d : KH.m));
      const pocket = rbox(8.6, 17.6, 20.4, 25.4, 1.6);
      each(c, (x, y) => pocket(x, y) && c.set(x, y, !pocket(x, y - 1) ? KH.hi : !pocket(x + 1, y) || !pocket(x, y + 1) ? KH.dd : KH.l));
      for (let x = 10; x <= 19; x += 2) c.set(x, 19, KH.d);
      const flap = (x, y) => Math.abs(x - 14.5) <= 8.6 && y >= 7 && y <= 15.6 - 3 * (Math.abs(x - 14.5) / 8.6) ** 3;
      each(c, (x, y) => flap(x, y) && c.set(x, y, !flap(x, y + 1) ? LTH.dd : x < 8 ? LTH.l : x > 21 ? LTH.d : LTH.m));
      for (const x of [10, 18]) {
        c.rect(x, 12, x + 1, 20, LTH.d);
        c.col(x, 12, 20, LTH.m);
        c.rect(x - 1, 17, x + 2, 19, GD.m);
        c.row(17, x - 1, x + 2, GD.hi);
        c.row(18, x, x + 1, LTH.dd);
      }
      each(c, (x, y) => {
        const v = (y - 4.8) / 2.6;
        if (Math.abs(v) > 1 || x < 4.4 || x > 24.6) return;
        const t = v < -0.4 ? 1 : v < 0.35 ? 2 : 3;
        c.set(x, y, x % 4 === 0 ? CR.m : x % 4 === 2 ? [RC.m, RC.d, RC.dd][t - 1] : [RC.l, RC.m, RC.d][t - 1]);
      });
      each(c, (x, y) => ov(4.6, 4.8, 1.2, 2.6)(x, y) && c.set(x, y, (x + y) % 2 ? RC.d : RC.m));
      for (const x of [8, 20]) {
        c.rect(x, 2, x + 1, 7, LTH.d);
        c.set(x, 2, LTH.m);
      }
    });
  }

  /* ---------- games and winning ---------- */
  {
    thing('dice', (c) => {
      // a pair of dice of white bone with dark pips, a big one for the one: the near die shows five, three and one;
      // the far die two, four and six
      const PIPS = {
        1: [[0.5, 0.5]],
        2: [
          [0.27, 0.27],
          [0.73, 0.73],
        ],
        3: [
          [0.25, 0.25],
          [0.5, 0.5],
          [0.75, 0.75],
        ],
        4: [
          [0.27, 0.27],
          [0.73, 0.27],
          [0.27, 0.73],
          [0.73, 0.73],
        ],
        5: [
          [0.25, 0.25],
          [0.75, 0.25],
          [0.5, 0.5],
          [0.25, 0.75],
          [0.75, 0.75],
        ],
        6: [
          [0.27, 0.2],
          [0.27, 0.5],
          [0.27, 0.8],
          [0.73, 0.2],
          [0.73, 0.5],
          [0.73, 0.8],
        ],
      };
      const side = (O, A, B, col, edge, n, pr) => {
        const det = A[0] * B[1] - A[1] * B[0],
          la = Math.hypot(...A),
          lb = Math.hypot(...B);
        each(c, (x, y) => {
          const px = x - O[0],
            py = y - O[1],
            s = (px * B[1] - py * B[0]) / det,
            t = (A[0] * py - A[1] * px) / det;
          if (s < 0 || s > 1 || t < 0 || t > 1) return;
          const pip = PIPS[n].some(([ps, pt]) => Math.hypot((s - ps) * la, (t - pt) * lb) < (n === 1 ? 2.3 : pr));
          c.set(x, y, pip ? DK.m : s < 0.07 || t < 0.07 || s > 0.93 || t > 0.93 ? edge : col);
        });
      };
      side([14.6, 7.2], [5.8, 2.6], [6, -2.8], CW.hi, CW.l, 2, 1);
      side([20.4, 9.8], [6, -2.8], [0, 6.8], CW.m, CW.d, 6, 0.9);
      side([14.6, 7.2], [5.8, 2.6], [0, 6.8], CW.l, CW.m, 4, 0.9);
      side([4.2, 14.2], [8.2, 3.6], [8.2, -3.6], CW.hi, CW.l, 5, 1.2);
      side([4.2, 14.2], [8.2, 3.6], [0, 9], CW.l, CW.m, 3, 1.2);
      side([12.4, 17.8], [8.2, -3.6], [0, 9], CW.m, CW.d, 1, 1.2);
    });

    thing('trophy', (c) => {
      // a cup of gold for the winner: a wide bowl with a star on it, a handle each side, a knot on its stem, its foot
      // on a block of dark wood with a plate of brass
      ringAt(c, 6.2, 8.6, 3, 0.85, GD);
      ringAt(c, 22.8, 8.6, 3, 0.85, GD);
      const half = profile([
        [3, 8.6],
        [5, 8.4],
        [8, 7.6],
        [10.6, 6],
        [12.6, 4],
        [13.8, 2.4],
      ]);
      upright(c, 14.5, 3, 14, half, GD);
      c.row(3, 7, 22, GD.hi);
      c.row(4, 7, 22, GD.d);
      const star = inPoly(starPts(14.5, 8.4, 5, 3, 1.25, -Math.PI / 2));
      each(c, (x, y) => star(x, y) && c.set(x, y, x < 14.5 ? GD.hi : GD.l));
      upright(c, 14.5, 14, 19, (y) => (Math.abs(y - 16.4) < 1.1 ? 2.4 : 1.2), GD);
      upright(c, 14.5, 19, 21, (y) => 2.4 + (y - 19) * 1.4, GD);
      const block = rbox(7, 21.6, 22, 27, 0.6);
      each(c, (x, y) => block(x, y) && c.set(x, y, y < 22.6 ? CO.l : x < 8 ? CO.m : x > 21 || y > 26 ? CO.dd : CO.d));
      c.rect(11, 23, 18, 25, GD.l);
      c.row(23, 11, 18, GD.hi);
      c.row(25, 12, 18, GD.d);
      c.col(18, 23, 25, GD.d);
    });

    thing('rope', (c) => {
      // a coil of hemp rope seen from above and in front: two and a half turns, its strands twisting along it; the
      // loose end run out and round to the front, bound with twine before its frayed tip
      const cx = 12.2,
        cy = 15.6,
        coil = [];
      for (let a = 5 * Math.PI; a >= 0; a -= 0.12) {
        const r = 10.2 - (6 * a) / (5 * Math.PI);
        coil.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.68, 1.25]);
      }
      const tail = smooth(
          [
            [22.4, 15.6],
            [25.4, 17.6],
            [26, 21.6],
            [23.6, 25.4],
            [19.4, 26.4],
          ],
          1.25,
        ),
        pts = coil.concat(tail.slice(1)),
        cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = cum[cum.length - 1];
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        const i = Math.min(pts.length - 2, Math.floor(b.i)),
          len = cum[i] + (cum[i + 1] - cum[i]) * (b.i - i),
          left = total - len;
        const tone = b.s < -0.4 ? HMP.l : b.s < 0.3 ? HMP.m : b.s < 0.72 ? HMP.d : HMP.dd;
        if (left < 1.6) return (x + y) % 2 ? c.set(x, y, HMP.hi) : null;
        if (left < 3) return c.set(x, y, b.s < 0 ? WD.d : WD.dd);
        c.set(x, y, Math.floor(len / 1.4 + b.s * 1.6) % 2 ? step(HMP, tone) : tone);
      });
    });
  }

  return done();
};
