/* Items & treasure, part 1 — potions and the bottles they come in (a round flask of healing, a drop of mana, a square
 * bottle of stamina, a cut decanter of magic, a slim vial, a heart of a love philtre, a squat flask of elixir, poison
 * in a coffin of green glass, an empty bottle), gems (a diamond from the side, a cushion-cut ruby, a star sapphire, an
 * emerald in steps, a geode of amethyst, a pear-cut topaz, a pearl in its shell, a cluster of mana crystal), keys (a
 * gold skeleton key, a silver one with a tassel, a boss's key with a skull for a bow) and coins (gold with a crown,
 * silver with a moon), drawn again finer than the stage's pixels (see _kit.js). The old icons were the same shapes
 * in other colours; every one has a shape of its own now. Every thing is an old 16 x 16 icon: one picture each. */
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
  /** A curve of light on round glass: the arc about cx, cy (rx by ry) from the angle a0 to a1. */
  const shine = (c, cx, cy, rx, ry, a0, a1, col) => {
    for (let a = a0; a <= a1; a += 0.04) c.set(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), col);
  };

  const CK = T('#e8c890', '#c9a06c', '#a47a4a', '#7a5836', '#523c26'), // cork
    GN = T('#d4f6b0', '#90dc74', '#58b65a', '#357f44', '#20542e'), // a bright green brew
    MN = T('#d4f2ff', '#88d0f6', '#48a0e0', '#2c6cb0', '#1c4678'), // the blue light of mana
    LV = T('#ffd4e8', '#ff96c4', '#ec5ca0', '#b6407e', '#7c2a58'), // a love philtre's pink
    PG = T('#86c49a', '#4e8c64', '#2f6446', '#1f4431', '#132b21'); // dark green glass

  /** A vessel of glass: inside(x, y) its shape, lit(x, y) the light on it there (as litAt gives it); a liquid of the
   * palette p from the row lv down (none if p is null). Its wall is the pixel at its edge. */
  const vessel = (c, inside, lit, lv, p) =>
    each(c, (x, y) => {
      if (!inside(x, y)) return;
      const l = lit(x, y),
        wall = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1) || !inside(x, y - 1);
      if (wall) return c.set(x, y, l > 0.7 ? GL.hi : l > 0.35 ? GL.l : GL.d);
      if (p && y >= lv) return c.set(x, y, y < lv + 1 ? (l > 0.5 ? p.hi : p.l) : toneOf(p, l));
      c.set(x, y, l > 0.85 ? GL.hi : GL.l);
    });
  /** Light on a round body about cx, cy, rx by ry. */
  const roundLit = (cx, cy, rx, ry) => (x, y) => litAt((x - cx) / rx, (y - cy) / ry);
  /** A cork from row y0 to y1, half wide about cx, flecked, the corners of its top worn round. */
  const cork = (c, cx, y0, y1, half) => {
    upright(c, cx, y0, y1, () => half, CK);
    const a = Math.ceil(cx - half),
      b = Math.floor(cx + half);
    hole(c, a, y0);
    hole(c, b, y0);
    for (let y = y0 + 1; y <= y1; y += 2) c.set(a + 1 + ((y * 7) % Math.max(1, b - a - 1)), y, CK.d);
  };

  /* ---------- potions and bottles ---------- */
  {
    icon('potion-red', (c) => {
      // the round flask of a healing draught: red to above its middle, bubbles rising in it, a long neck, a cork
      const bulb = (x, y) => Math.hypot(x - 14.5, y - 19.4) <= 7.8,
        neck = (x, y) => Math.abs(x - 14.5) <= 2.3 && y >= 6 && y <= 13,
        lip = (x, y) => Math.abs(x - 14.5) <= 3 && y >= 5 && y < 6.6;
      vessel(
        c,
        (x, y) => bulb(x, y) || neck(x, y) || lip(x, y),
        (x, y) => (y < 12 ? litAt((x - 14.5) / 2.8, -0.1) : litAt((x - 14.5) / 7.8, (y - 19.4) / 7.8)),
        15.6,
        RD,
      );
      shine(c, 14.5, 19.4, 5.4, 5.4, 3.55, 4.3, CW.hi);
      dots(c, '17,19 12,22 16,24 11,18', RD.hi);
      c.col(14, 7, 12, GL.hi);
      cork(c, 14.5, 2, 5, 2);
    });

    icon('potion-blue', (c) => {
      // a tall drop of a bottle with mana in it, motes of light rising, a silver band, a stopper cut like a crystal
      const top = 8.4,
        H = 27.2 - top,
        hw = (y) => {
          const s = (y - top) / H;
          return s <= 0 || s >= 1 ? 0 : (7.2 * s ** 1.1 * (1 - s) ** 0.3) / 0.483;
        },
        w = (y) => Math.max(hw(y), y >= 6 && y <= 12 ? 1.6 : 0),
        inside = (x, y) => Math.abs(x - 14.5) <= w(y);
      vessel(c, inside, (x, y) => litAt((x - 14.5) / (w(y) + 0.6), (y - 20.4) / 10), 14.6, MN);
      shine(c, 14.5, 20.6, 4.6, 5.4, 3.5, 4.15, CW.hi);
      dots(c, '16,18 13,23 17,24 15,21', MN.hi);
      dots(c, '11,20 13,20 12,19 12,21', MN.hi);
      c.set(12, 20, CW.hi);
      upright(c, 14.5, 9, 10, () => 2.3, SV);
      const gem = inPoly([
        [14.5, 1.6],
        [17.3, 4.4],
        [15.8, 6.8],
        [13.2, 6.8],
        [11.7, 4.4],
      ]);
      each(c, (x, y) => gem(x, y) && c.set(x, y, x < 14.5 ? (y < 4.4 ? CW.hi : GL.l) : y < 4.4 ? MN.hi : MN.l));
    });

    icon('potion-green', (c) => {
      // a square bottle of the apothecary's, green to the shoulder, a leaf on its paper label, a fat cork
      const body = rbox(7.4, 12, 21.6, 27, 1.2),
        shoulder = (x, y) => y >= 8.8 && y < 12.6 && Math.abs(x - 14.5) <= 2.4 + 4.7 * Math.sqrt((y - 8.8) / 3.8),
        neck = (x, y) => y >= 6.6 && y < 9 && Math.abs(x - 14.5) <= 2.4,
        lip = (x, y) => y >= 6 && y < 7 && Math.abs(x - 14.5) <= 3.1;
      vessel(
        c,
        (x, y) => body(x, y) || shoulder(x, y) || neck(x, y) || lip(x, y),
        (x, y) => (x <= 8.5 ? litAt(-0.75, -0.1) : x >= 20.5 ? litAt(0.75, -0.1) : y < 12 ? litAt(0, -0.45) : 0.5 - (x - 14.5) / 60),
        12.6,
        GN,
      );
      // the label, its edges, a leaf drawn on it
      c.rect(11, 17, 18, 23, CR.l);
      c.row(17, 11, 18, CR.hi);
      c.col(11, 17, 23, CR.hi);
      c.col(18, 18, 23, CR.m);
      c.row(23, 12, 18, CR.m);
      leaf(c, 12.6, 22.2, -0.95, 5.6, 3.2, LF);
      c.line(12, 22, 13, 21, LF.dd);
      dots(c, '13,15 17,14 10,20 19,21 13,25 16,26', GN.hi);
      c.col(9, 14, 25, GN.hi);
      cork(c, 14.5, 2, 6, 2.6);
    });

    icon('potion-purple', (c) => {
      // a decanter cut like a gem on a glass foot, violet to its waist, gold motes in it, a round stopper
      const gem = inPoly([
          [14.5, 8.4],
          [23.8, 17.4],
          [14.5, 24.4],
          [5.2, 17.4],
        ]),
        neck = (x, y) => y >= 5.6 && y < 10.6 && Math.abs(x - 14.5) <= 1.6,
        face = (x, y) => (x < 14.5 ? (y < 17.4 ? 0.96 : 0.5) : y < 17.4 ? 0.66 : 0.12);
      vessel(c, (x, y) => gem(x, y) || neck(x, y), (x, y) => (y < 9.6 ? litAt((x - 14.5) / 2, -0.1) : face(x, y)), 12.6, PU);
      // the ridges where its faces meet
      for (let y = 10; y <= 23; y++) if (y !== 13) c.set(14, y, y < 13 ? GL.hi : PU.l);
      for (let x = 7; x <= 22; x++) if (gem(x - 1, 17) && gem(x + 1, 17) && x !== 14) c.set(x, 17, x < 14 ? PU.l : PU.m);
      dots(c, '10,16 11,15 12,15 13,16 16,19 17,20 18,20 19,19', PU.hi);
      dots(c, '11,19 17,15 13,22 20,17 9,17 16,22', GD.hi);
      // the stem and foot
      upright(c, 14.5, 24, 25, () => 1.3, GL);
      each(c, (x, y) => ov(14.5, 26.2, 4.8, 1.3)(x, y) && c.set(x, y, y < 26 ? GL.l : x < 13 ? GL.m : GL.d));
      upright(c, 14.5, 6, 6, () => 2.4, GD);
      egg(c, 14.5, 3.9, 2.4, 2, PU);
    });

    icon('vial-red', (c) => {
      // a slim vial of something red, corked, twine round its neck and a paper tag on it
      const body = rbox(11.6, 9.6, 17.4, 27, 1.6),
        neck = (x, y) => y >= 7.4 && y < 10 && Math.abs(x - 14.5) <= 2.1,
        lip = (x, y) => y >= 6.6 && y < 7.6 && Math.abs(x - 14.5) <= 2.8;
      vessel(c, (x, y) => body(x, y) || neck(x, y) || lip(x, y), (x) => litAt((x - 14.5) / 3.4, -0.1), 12.4, SJ);
      c.col(13, 14, 23, SJ.hi);
      c.col(13, 10, 12, GL.hi);
      cork(c, 14.5, 3, 7, 1.9);
      // the twine and the tag
      for (let x = 12; x <= 17; x++) c.set(x, 8, x % 2 ? WD.l : WD.d);
      dots(c, '18,9 18,10 19,11 19,12', WD.d);
      const tag = inPoly([
        [18.4, 12.8],
        [24, 14.2],
        [22.8, 20.4],
        [17.2, 19],
      ]);
      each(c, (x, y) => tag(x, y) && c.set(x, y, !tag(x + 1, y) || !tag(x, y + 1) ? CR.m : !tag(x, y - 1) ? CR.hi : CR.l));
      c.set(19, 14, GAP);
      dots(c, '19,16 20,16 21,16 22,17 19,18 20,18 21,18', CR.dd);
    });

    icon('vial-pink', (c) => {
      // a love philtre: a heart of glass on a little foot, pink nearly to the brim, a red bow at its neck, a cork
      const lobes = (x, y) => Math.hypot(x - 9.9, y - 12.6) <= 4.9 || Math.hypot(x - 19.1, y - 12.6) <= 4.9,
        point = inPoly([
          [5.3, 14.2],
          [23.7, 14.2],
          [14.5, 25.6],
        ]),
        heart = (x, y) => lobes(x, y) || point(x, y),
        neck = (x, y) => y >= 5.6 && y < 10 && Math.abs(x - 14.5) <= 1.7,
        lip = (x, y) => y >= 5 && y < 6 && Math.abs(x - 14.5) <= 2.3;
      vessel(c, (x, y) => heart(x, y) || neck(x, y) || lip(x, y), roundLit(14.5, 15.4, 9.6, 10), 10.6, LV);
      shine(c, 9.9, 12.6, 3.2, 3.2, 3.3, 4.5, CW.hi);
      dots(c, '17,15 12,18 15,21 18,18 20,12', LV.hi);
      each(c, (x, y) => ov(14.5, 26.4, 3.6, 1.2)(x, y) && c.set(x, y, y < 26 ? GL.l : GL.d));
      cork(c, 14.5, 2, 5, 1.6);
      for (let x = 12; x <= 17; x++) c.set(x, 8, x < 14 ? RC.l : RC.m);
      dots(c, '17,9 18,10', RC.d);
    });

    icon('flask-orange', (c) => {
      // a big squat flask of elixir, orange and glowing, its cork tied down with twine
      const body = (x, y) => ((x - 14.5) / 11.2) ** 2 + ((y - 18.4) / 8.8) ** 2 <= 1 && y <= 26.8,
        neck = (x, y) => y >= 6 && y < 11.4 && Math.abs(x - 14.5) <= 3.2,
        lip = (x, y) => y >= 5.2 && y < 6.6 && Math.abs(x - 14.5) <= 3.9;
      vessel(
        c,
        (x, y) => body(x, y) || neck(x, y) || lip(x, y),
        (x, y) => (y < 10.4 ? litAt((x - 14.5) / 3.8, -0.1) : litAt((x - 14.5) / 11.2, (y - 18.4) / 8.8)),
        12.8,
        OR,
      );
      shine(c, 14.5, 18.4, 8.4, 6.2, 3.55, 4.2, CW.hi);
      dots(c, '9,18 12,22 17,16 20,21 15,24 22,17', FL.hi);
      dots(c, '18,20 10,22', CW.hi);
      cork(c, 14.5, 2, 6, 3.2);
      for (let x = 11; x <= 18; x++) {
        c.set(x, 8, x % 2 ? WD.l : WD.d);
        c.set(x, 9, x % 2 ? WD.d : WD.l);
      }
      dots(c, '19,8 19,9 20,10 20,11 19,12', WD.d);
      c.set(19, 10, WD.m);
    });

    icon('poison', (c) => {
      // a bottle shaped like a coffin, of dark green glass ribbed to be known by touch; something green and bright
      // in it; a skull and crossed bones on it; a black stopper
      const body = inPoly([
          [11.2, 10],
          [17.8, 10],
          [22, 14.4],
          [19.8, 27],
          [9.2, 27],
          [7, 14.4],
        ]),
        neck = (x, y) => y >= 6 && y < 10.6 && Math.abs(x - 14.5) <= 1.9,
        lip = (x, y) => y >= 5.4 && y < 6.6 && Math.abs(x - 14.5) <= 2.5,
        inside = (x, y) => body(x, y) || neck(x, y) || lip(x, y);
      each(c, (x, y) => {
        if (!inside(x, y)) return;
        const wall = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1) || !inside(x, y - 1),
          s = (x - 14.5) / 7;
        if (wall) return c.set(x, y, s < 0 ? PG.l : PG.d);
        if (y >= 15) return c.set(x, y, y < 16 ? GN.l : s < -0.45 ? GN.m : s < 0.45 ? GN.d : PG.m);
        c.set(x, y, s < -0.3 ? PG.m : PG.d);
      });
      for (const x of [9, 20]) for (let y = 15; y <= 25; y++) if (inside(x - 1, y) && inside(x + 1, y)) c.set(x, y, x < 14 ? PG.hi : PG.dd);
      // the bones crossed behind the skull, their knobbed ends
      for (const [ax, ay, bx, by] of [
        [9.8, 15.2, 19.2, 25],
        [19.2, 15.2, 9.8, 25],
      ])
        each(c, (x, y) => seg(x, y, ax, ay, bx, by) < 0.75 && c.set(x, y, CW.m));
      dots(c, '9,15 10,14 19,14 20,15 9,25 10,26 19,26 20,25', CW.l);
      const skull = [' WWWWW ', 'WWWWWWW', 'WddWddW', 'WddWddW', ' WWdWW ', ' WWWWW ', ' W W W '];
      skull.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (ch === 'W') c.set(11 + i, 15 + j, i < 2 ? CW.hi : i > 4 ? CW.m : CW.l);
          else if (ch === 'd') c.set(11 + i, 15 + j, PG.dd);
        }),
      );
      upright(c, 14.5, 2, 5, () => 2, DK);
      c.set(13, 2, DK.hi);
    });

    icon('bottle-empty', (c) => {
      // an empty bottle of clear glass with a long neck and an open mouth: light through it, the thick glass of its foot
      const hw = (y) => (y < 9 ? 1.9 : y < 13.4 ? 1.9 + 4.3 * Math.sqrt((y - 9) / 4.4) : 6.2),
        body = (x, y) => y >= 3 && y <= 27 && Math.abs(x - 14.5) <= hw(y) - (y > 25.8 ? (y - 25.8) * 1.4 : 0),
        lip = (x, y) => y >= 2 && y < 4 && Math.abs(x - 14.5) <= 2.6,
        inside = (x, y) => body(x, y) || lip(x, y);
      vessel(c, inside, (x, y) => litAt((x - 14.5) / (hw(y) + 0.4), -0.1), 99, null);
      for (let x = 10; x <= 19; x++) {
        c.set(x, 25, x < 13 ? GL.l : GL.m);
        c.set(x, 26, GL.d);
      }
      c.col(10, 14, 23, CW.hi);
      c.col(11, 15, 19, GL.hi);
      c.col(19, 16, 22, GL.hi);
      c.col(14, 5, 9, GL.hi);
      dots(c, '14,2 15,2', GL.d);
    });
  }

  const DM = T('#ffffff', '#e6f6fe', '#b8dcf0', '#86acc8', '#5c7e9a'), // a diamond's ice
    RB = T('#ffa4b4', '#f2506c', '#c82444', '#901634', '#5c0e24'), // ruby
    SPH = T('#b4d0ff', '#6494f2', '#3462cc', '#234494', '#162c60'), // sapphire
    EM = T('#bef4cc', '#64d494', '#30a866', '#1e7848', '#124e30'), // emerald
    TPZ = T('#ffe6a8', '#ffbc52', '#ec8e28', '#b4641c', '#7c4214'), // topaz
    STN = T('#cfc6ba', '#a69e90', '#80786a', '#5c564c', '#3e3a34'), // stone
    PRL = T('#ffffff', '#f8f2f0', '#e4d8da', '#bcadbc', '#8e8098'); // pearl
  /** The tone of a palette by number: 0 its highlight to 4 its deepest shadow. */
  const toneN = (p, n) => [p.hi, p.l, p.m, p.d, p.dd][Math.max(0, Math.min(4, Math.round(n)))];
  /** How far out a point lies in a shape that grows from cx, cy: 1 on its edge (found by halving). */
  const scaleOf = (inside, cx, cy) => (x, y) => {
    const dx = x - cx,
      dy = y - cy;
    if (!dx && !dy) return 0;
    let lo = 0.02,
      hi = 1.6;
    if (!inside(cx + dx / hi, cy + dy / hi)) return 2;
    for (let i = 0; i < 14; i++) {
      const m = (lo + hi) / 2;
      if (inside(cx + dx / m, cy + dy / m)) hi = m;
      else lo = m;
    }
    return hi;
  };
  /** A stone cut brilliant, seen from above: rho(x, y) how far out (1 at its girdle), ang(x, y) the angle about its
   * middle. A flat table inside rho 0.5 standing up from the rest, n facets round it in two rings (the inner one
   * paler), each flat and lit as it faces; a bevel of light and shade at the girdle. */
  const cutStone = (c, rho, ang, p, n) => {
    const sec = (2 * Math.PI) / n,
      table = (x, y) => rho(x, y) < 0.5;
    each(c, (x, y) => {
      const r = rho(x, y);
      if (r > 1) return;
      const th = ang(x, y),
        s = Math.cos(th) * 0.7 + Math.sin(th) * 0.7;
      if (r < 0.5) {
        const edge = !table(x - 1, y) || !table(x + 1, y) || !table(x, y - 1) || !table(x, y + 1);
        return c.set(x, y, edge ? (s < 0 ? p.hi : p.dd) : r > 0.18 && s < -0.25 ? p.l : r > 0.22 && s > 0.45 ? p.d : p.m);
      }
      if (r > 0.92) return c.set(x, y, s < -0.2 ? p.l : s > 0.2 ? p.dd : p.d);
      const tc = Math.round(th / sec) * sec,
        lit = -(Math.cos(tc) * 0.7 + Math.sin(tc) * 0.7);
      c.set(x, y, toneN(p, 2.1 - lit * 1.7 + (r < 0.72 ? -0.6 : 0.2)));
    });
  };

  /* ---------- gems ---------- */
  {
    thing(
      'diamond',
      (c) => {
        // a brilliant seen from the side: its table on top, the crown's facets fanning down to the girdle, the
        // pavilion's narrowing to the point, each facet lit or dark as it catches the light
        const shape = inPoly([
          [9.6, 7],
          [19.4, 7],
          [25.4, 12.2],
          [25.4, 13],
          [14.5, 26.6],
          [3.6, 13],
          [3.6, 12.2],
        ]);
        each(c, (x, y) => {
          if (!shape(x, y)) return;
          if (y < 8) return c.set(x, y, x < 12 ? DM.hi : x > 17 ? DM.m : DM.l);
          if (y < 12.2) {
            const xg = 14.5 + ((x - 14.5) * (12.2 - 3.5)) / (y - 3.5),
              upper = y < 10,
              k = Math.floor((xg - 3.6) / (21.8 / 4) + (upper ? 0 : 0.5));
            return c.set(x, y, toneN(DM, 0.6 + ((xg - 14.5) / 10.9) * 1.8 + (k % 2 ? 0.7 : -0.5) + (upper ? 0 : 0.3)));
          }
          if (y < 13) return c.set(x, y, x < 14.5 ? DM.m : DM.d);
          const xg = 14.5 + ((x - 14.5) * (26.6 - 13)) / (26.6 - y),
            k = Math.floor((xg - 3.6) / (21.8 / 6) + (y < 18 ? 0.5 : 0));
          c.set(x, y, toneN(DM, 1.6 + ((xg - 14.5) / 10.9) * 1.6 + (k % 2 ? -0.9 : 0.5)));
        });
      },
      {
        after: (c) => {
          spark(c, 24, 6, DM.m);
          spark(c, 4, 19, DM.m, 1);
        },
      },
    );

    thing('ruby', (c) => {
      // a cushion-cut ruby from above: a square with its sides bowed and its corners round, the flat table in its
      // middle, the facets round it lit or dark as they face the light
      const cush = (x, y) => Math.abs((x - 14.5) / 10.2) ** 3.2 + Math.abs((y - 15.8) / 10.2) ** 3.2 <= 1;
      cutStone(c, scaleOf(cush, 14.5, 15.8), (x, y) => Math.atan2(y - 15.8, x - 14.5), RB, 8);
      dots(c, '11,13 13,13 12,12 12,14', RB.hi);
      c.set(12, 13, CW.hi);
    });

    thing('sapphire', (c) => {
      // an oval sapphire from above, deep blue, cut with ten facets round its table
      cutStone(c, (x, y) => Math.hypot((x - 14.5) / 8.4, (y - 16) / 10.8), (x, y) => Math.atan2((y - 16) / 10.8, (x - 14.5) / 8.4), SPH, 10);
      dots(c, '12,12 13,13 12,14 11,13', SPH.hi);
      c.set(12, 13, CW.hi);
    });

    thing('emerald', (c) => {
      // an emerald in its own cut: an oblong with its corners taken off, cut in steps down to a flat table, each
      // step on each side lit as it faces
      const x0 = 7.6,
        x1 = 21.4,
        y0 = 5.4,
        y1 = 26.6,
        k = 3,
        base = [0.6, 3, 1, 3.8, 0, 2, 2.2, 4]; // left, right, top, bottom, then the corners
      each(c, (x, y) => {
        const dl = x - x0,
          dr = x1 - x,
          dt = y - y0,
          db = y1 - y,
          ds = [dl, dr, dt, db, (dl + dt - k) / Math.SQRT2, (dr + dt - k) / Math.SQRT2, (dl + db - k) / Math.SQRT2, (dr + db - k) / Math.SQRT2],
          m = Math.min(...ds);
        if (m < 0) return;
        const step2 = Math.floor(m / 2.4),
          b = base[ds.indexOf(m)],
          edge = m > 1 && m % 2.4 < 0.7;
        if (step2 >= 2) return c.set(x, y, edge ? toneN(EM, b - 1.6) : (x - y + 60) % 9 < 2 ? EM.l : y > 19 && x > 15 ? EM.d : EM.m);
        c.set(x, y, edge ? toneN(EM, b - 1.6) : toneN(EM, step2 ? 2 + (b - 2) * 0.55 : b));
      });
    });

    thing('amethyst', (c) => {
      // a geode broken open: a crust of grey stone, rings of pale agate, and within, crowded points of amethyst,
      // the far wall of the hollow in shadow
      lumps(
        c,
        [
          [14.5, 16.4, 11.8, 10.4],
          [8.4, 12.2, 5.6, 5],
          [21.2, 20.6, 5.8, 5.4],
          [19.6, 10.6, 5, 4.4],
          [9.2, 21.6, 5, 4.6],
        ],
        STN,
        -0.1,
      );
      const cx = 14.8,
        cy = 16.4,
        rx = 9.2,
        ry = 8,
        R = rng(7),
        pts = [];
      for (let gy = 0; gy < 7; gy++)
        for (let gx = 0; gx < 8; gx++) pts.push([cx - 10 + gx * 2.9 + (gy % 2) * 1.45 + (R() - 0.5) * 1.2, cy - 8.6 + gy * 2.7 + (R() - 0.5)]);
      each(c, (x, y) => {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1) return;
        if (d > 0.79) return c.set(x, y, d > 0.93 ? CW.m : d > 0.86 ? CW.l : PU.hi);
        let best = 1e9,
          bp = pts[0];
        for (const p of pts) {
          const q = (x - p[0]) ** 2 + (y - p[1]) ** 2;
          if (q < best) {
            best = q;
            bp = p;
          }
        }
        const r = Math.sqrt(best),
          facing = r < 0.5 ? 1 : -((x - bp[0]) * 0.7 + (y - bp[1]) * 0.7) / r,
          deepness = ((x - cx) * 0.6 + (y - cy) * 0.6) / rx;
        const t = facing > 0.3 ? 1 : facing > -0.3 ? 2 : 3;
        c.set(x, y, r < 0.7 ? (deepness > -0.35 ? PU.hi : PU.l) : toneN(PU, t - (deepness > 0.25 ? 1 : deepness < -0.35 ? -0.6 : 0)));
      });
    });

    thing('topaz', (c) => {
      // a pear-cut topaz from above, its point upward, the table in the middle, the facets fanning round it
      const top = 4.2,
        H = 26.8 - top,
        hw = (y) => {
          const s = (y - top) / H;
          return s <= 0 || s >= 1 ? 0 : (8.6 * s ** 0.85 * (1 - s) ** 0.45) / 0.432;
        },
        pear = (x, y) => Math.abs(x - 14.5) <= hw(y);
      cutStone(c, scaleOf(pear, 14.5, 17.6), (x, y) => Math.atan2(y - 17.6, x - 14.5), TPZ, 8);
      dots(c, '12,15 13,14', TPZ.hi);
      c.set(12, 14, CW.hi);
    });

    thing('pearl', (c) => {
      // a pearl lying in an opened shell: the shell's upper half stood open behind it, ribbed, pearly within; its
      // lower half a bowl in front; the pearl round and soft, a sheen of rose on it
      const hx = 14.5,
        hy = 23.4,
        R = 13,
        a0 = -Math.PI + 0.36,
        per = (Math.PI - 0.72) / 9;
      each(c, (x, y) => {
        const dx = x - hx,
          dy = y - hy,
          r = Math.hypot(dx, dy),
          a = Math.atan2(dy, dx);
        if (dy >= 0 || a < a0 || a > -0.36) return;
        const ph = (a - a0) / per,
          f = ph - Math.floor(ph),
          bump = Math.sin(Math.PI * f);
        if (r > R - 1.2 + 1.2 * bump) return;
        if (r > R - 1.4 + 1.2 * bump) return c.set(x, y, a < -1.6 ? PK.l : PK.m);
        c.set(x, y, f < 0.16 || f > 0.9 ? PK.l : r < 5 ? CR.m : a < -1.9 ? CR.hi : PK.hi);
      });
      // the inside of the lower half, where the pearl lies
      each(c, (x, y) => ov(14.5, 22.4, 12.4, 1.8)(x, y) && y < 22.6 && c.set(x, y, x < 12 ? CR.hi : CR.l));
      // the pearl
      egg(c, 14.5, 18, 5, 5, PRL);
      each(c, (x, y) => {
        const d = Math.hypot(x - 14.5, y - 18);
        if (d > 3.8 && d <= 5 && x + y > 33.6) c.set(x, y, PK.hi);
      });
      dots(c, '12,15 12,16 13,15', CW.hi);
      // the lower half: a ribbed bowl
      each(c, (x, y) => {
        if (!ov(14.5, 22.4, 12.4, 4.6)(x, y) || y < 22.6) return;
        const a = Math.atan2(y - 16, x - 14.5),
          rib = Math.floor(a / 0.13) % 2;
        c.set(x, y, y < 23.4 ? CR.hi : rib ? (x < 12 ? PK.l : PK.m) : x < 12 ? PK.m : PK.d);
      });
    });

    thing(
      'mana-crystal',
      (c) => {
        // a cluster of mana crystal grown out of a dark stone: six-sided points of blue light, each with a lit face, a
        // face toward us and a face in shadow, a gleam down its middle
        const prism = (ax, ay, bx, by, hw) =>
          along(c, ax, ay, bx, by, (u, v, L) => {
            if (u < 0 || u > L) return null;
            const tip = hw * 1.5,
              w = u > L - tip ? (hw * (L - u)) / tip : hw;
            if (Math.abs(v) > w + 0.2) return null;
            const f = v / Math.max(w, 0.4);
            if (u > L - tip) return f < -0.05 ? CW.hi : f < 0.45 ? MN.hi : MN.m;
            if (Math.abs(f + 0.05) < 0.14) return CW.hi;
            return f < -0.4 ? MN.hi : f < 0.35 ? MN.l : MN.m;
          });
        prism(9.6, 26, 4.6, 11.4, 2.4);
        prism(19.6, 26, 24.4, 12.6, 2.6);
        prism(14.4, 26.4, 14.9, 2.6, 3.6);
        prism(11.6, 26.6, 8.4, 19.2, 1.7);
        prism(17.4, 26.6, 20.4, 20.4, 1.6);
        lumps(
          c,
          [
            [14.5, 25.8, 9.6, 2.6],
            [7.4, 26, 4.4, 2.2],
            [21.6, 25.8, 4.6, 2.4],
          ],
          KN,
        );
      },
      {
        after: (c) => {
          spark(c, 4, 7, MN.l, 1);
          spark(c, 23, 6, MN.l);
          spark(c, 6, 16, MN.l, 1);
        },
      },
    );
  }

  /* ---------- keys ---------- */
  {
    add('key-gold', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the hole in its bow stays open
      f(c) {
        // an old skeleton key of gold lying at a slant: a round bow with a four-lobed hole, a collar, a long shaft,
        // a bit with a ward cut in it
        ringAt(c, 8.2, 8.2, 4.2, 1.6, GD);
        for (let k = 0; k < 4; k++) {
          const a = Math.PI / 4 + (k * Math.PI) / 2;
          egg(c, 8.2 + Math.cos(a) * 2.7, 8.2 + Math.sin(a) * 2.7, 1.1, 1.1, GD);
        }
        along(c, 8.2, 8.2, 24.6, 24.6, (u, v, L) => {
          if (u < 5.4 || u > L) return null;
          if (u > 6.2 && u < 7.8 && Math.abs(v) <= 2.4) return rodTone(GD, v / 2.4);
          if (u > L - 6.4 && v > 0.6 && v < 5.8 && !(u > L - 4.4 && u < L - 2.4 && v > 3.2))
            return v > 4.8 || u > L - 0.9 ? GD.d : u < L - 5.6 ? GD.l : GD.m;
          if (Math.abs(v) <= 1.25) return rodTone(GD, v / 1.25);
          return null;
        });
        settle(c, 'key-gold');
      },
    });

    add('key-silver', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the hole in its bow stays open
      f(c) {
        // a silver key standing up: a bow of three round lobes with a hole at its heart, a collar, a shaft, a bit
        // cut like a comb; a red cord through its bow ending in a tassel
        for (const [x, y] of [
          [14.5, 5.4],
          [11.4, 9.6],
          [17.6, 9.6],
        ])
          egg(c, x, y, 3.1, 3.1, SV);
        egg(c, 14.5, 8.4, 3, 3, SV);
        dots(c, '14,4 11,9 17,9', SV.m);
        dots(c, '15,5 12,10 18,10', SV.d);
        each(c, (x, y) => {
          const dx = x - 14.5;
          if (y >= 12 && y <= 26.8 && Math.abs(dx) <= 1.4) c.set(x, y, rodTone(SV, dx / 1.4));
          if (y >= 13 && y <= 14.4 && Math.abs(dx) <= 2.6) c.set(x, y, rodTone(SV, dx / 2.6));
          if (x >= 15.9 && x <= 20.6 && y >= 20.4 && y <= 26.8 && !(x > 17.6 && ((y > 21.8 && y < 23.4) || (y > 24.6 && y < 25.6))))
            c.set(x, y, y < 21 ? SV.l : x > 19.9 ? SV.d : SV.m);
        });
        each(c, (x, y) => Math.hypot(x - 14.5, y - 8.6) < 1.7 && hole(c, x, y));
        // the cord through the hole, over the bow, down to its tassel
        tube(c, smooth([[14, 8.4], [11.2, 7.4], [7.6, 9.8], [6.6, 13.4]], 0.6), RC);
        egg(c, 6.6, 14, 1.4, 1.2, RC);
        c.row(15, 5, 8, GD.m);
        for (const [x, y1, col] of [
          [5, 20, RC.m],
          [6, 21, RC.l],
          [7, 21, RC.m],
          [8, 20, RC.d],
        ])
          c.col(x, 16, y1, col);
        settle(c, 'key-silver');
      },
    });

    add('key-boss', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the eyes of its bow stay open
      f(c) {
        // the key to the last door: heavy and gilt, its bow a skull whose eyes are the holes, a red stone in its brow,
        // iron collars on a thick shaft, a big bit cut like battlements and a smaller one opposite
        egg(c, 14.5, 8.4, 6.6, 6, GD);
        const jaw = rbox(10.4, 11.6, 18.6, 15.6, 1.2);
        each(c, (x, y) => jaw(x, y) && c.set(x, y, x < 12 ? GD.l : x > 17 ? GD.d : GD.m));
        for (const x of [12, 14, 16]) c.col(x + (x > 13 ? 1 : 0), 14, 15, GD.dd);
        c.row(13, 11, 18, GD.d);
        dots(c, '14,11 15,11 14,12 15,12', GD.dd);
        egg(c, 14.5, 4.8, 1.6, 1.4, RB);
        each(c, (x, y) => {
          const dx = x - 14.5;
          if (y >= 15 && y <= 26.8 && Math.abs(dx) <= 1.8) c.set(x, y, rodTone(GD, dx / 1.8));
          for (const [a, b] of [
            [16.6, 17.8],
            [19.4, 20.4],
          ])
            if (y >= a && y <= b && Math.abs(dx) <= 3) c.set(x, y, rodTone(DK, dx / 3));
          if (x >= 16.2 && x <= 23 && y >= 19.6 && y <= 25.4 && !(x > 20.8 && y > 21.2 && y < 23) && !(x > 18.6 && x < 20 && y > 23.8))
            c.set(x, y, y < 20.4 ? GD.l : x > 22.2 || y > 24.6 ? GD.d : GD.m);
        });
        each(c, (x, y) => (ov(11.8, 8.8, 1.8, 2.1)(x, y) || ov(17.2, 8.8, 1.8, 2.1)(x, y)) && hole(c, x, y));
        settle(c, 'key-boss');
      },
    });
  }

  /* ---------- coins ---------- */
  {
    thing(
      'coin-gold',
      (c) => {
        // a gold coin face on: a raised rim milled round its edge, a ring of beads, a crown struck in the middle
        const cx = 14.5,
          cy = 16.2;
        each(c, (x, y) => {
          const dx = x - cx,
            dy = y - cy,
            d = Math.hypot(dx, dy);
          if (d > 9 || d > 10.6) return;
          c.set(x, y, dx + dy < -8 ? GD.l : dx + dy > 8 ? GD.d : GD.m);
        });
        ringAt(c, cx, cy, 9.8, 0.9, GD);
        each(c, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 10.1 && d <= 10.8 && Math.floor((Math.atan2(y - cy, x - cx) + Math.PI) * 6) % 2 === 0) c.set(x, y, GD.d);
        });
        for (let k = 0; k < 24; k++) {
          const a = (k * Math.PI) / 12,
            x = Math.round(cx + Math.cos(a) * 7.7),
            y = Math.round(cy + Math.sin(a) * 7.7);
          c.set(x, y, GD.l);
        }
        const crown = inPoly([
          [10, 20.4],
          [10, 13.4],
          [12.3, 16.2],
          [14.5, 12],
          [16.7, 16.2],
          [19, 13.4],
          [19, 20.4],
        ]);
        each(c, (x, y) => crown(x, y) && c.set(x, y, !crown(x - 1, y) || !crown(x, y - 1) ? GD.hi : !crown(x + 1, y) || !crown(x, y + 1) ? GD.dd : GD.l));
        c.row(18, 11, 17, GD.m);
        dots(c, '12,19 14,19 16,19', GD.d);
        dots(c, '10,12 14,10 19,12', GD.hi);
      },
      { after: (c) => spark(c, 6, 8, GD.l) },
    );

    thing('coin-silver', (c) => {
      // a silver coin stood on its edge and turned: its face an oval, its milled edge showing on its right, a
      // crescent moon and a star struck on it
      const cx = 13.2,
        cy = 16.4,
        rx = 7.4,
        ry = 10.6,
        face = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
      each(c, (x, y) => {
        for (let s = 0.25; s <= 2.6; s += 0.25)
          if (((x - cx - s) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) return c.set(x, y, y % 2 ? SV.m : SV.d);
      });
      each(c, (x, y) => {
        if (!face(x, y)) return;
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry),
          s = ((x - cx) / rx) * 0.6 + ((y - cy) / ry) * 0.8;
        if (d > 0.84) return c.set(x, y, d > 0.93 ? (s < 0 ? SV.hi : SV.m) : s < 0 ? SV.d : SV.hi);
        c.set(x, y, s < -0.55 ? SV.l : SV.m);
      });
      const moon = (x, y) => ((x - 12.4) / 0.72) ** 2 + (y - 16.6) ** 2 <= 24 && ((x - 14.4) / 0.72) ** 2 + (y - 13.6) ** 2 > 13;
      each(c, (x, y) => moon(x, y) && c.set(x, y, !moon(x - 1, y) || !moon(x, y - 1) ? SV.hi : !moon(x + 1, y) || !moon(x, y + 1) ? SV.dd : SV.l));
      dots(c, '15,13 16,12 16,14 17,13', SV.l);
      c.set(16, 13, SV.hi);
      dots(c, '17,14 16,15', SV.dd);
    });
  }

  return done();
};
