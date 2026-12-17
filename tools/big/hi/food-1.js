/* Food, part 1 — fruit (a streaked red apple beside half of one cut open, a pair of cherries, a strawberry, a bunch
 * of grapes, a hand of three bananas, half a watermelon), bread and cheese (a scored loaf with its end cut off, a
 * wedge of holed cheese), meat and fish (a roast drumstick, a grilled fish on a platter with lemon), a crock of stew,
 * baking (a chocolate drip cake with a slice taken out, a lattice cherry pie, two chocolate-chip biscuits, an iced
 * ring doughnut), sweets (two twist-wrapped sweets, a cone of two scoops), a whole pizza on its board with a slice
 * drawn out, two brown eggs in straw, two carrots, a cob of corn in its husk, a pumpkin with its leaf, a red toadstool
 * and a small one, a wooden tankard of ale and a bottle of red wine with a glass. Each is drawn so that it is not a
 * near copy of a food already in the library: the apple is red and halved where the library's is whole and green, the
 * pizza is whole where the library has a slice, the melon is a half where the library has a wedge, the stew is in a
 * tall crock where the soup is in a wide bowl, the tankard is wooden where the others are pewter and enamel. Every
 * thing is an old 16 x 16 icon: one picture each. */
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
  /** Specks drawn after the outline, only where nothing is drawn yet (crumbs, a seed of light). */
  const motes = (c, s, col) => {
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      if (!c.get(x, y)) c.set(x, y, col);
    }
  };
  /** A dark line inside the edge of a shape where it lies over something drawn before it, so that the two stay apart. */
  const sep = (c, test, col = GAP) => {
    const o = [];
    each(c, (x, y) => {
      if (!test(x, y) || !c.get(x, y)) return;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (!test(x + dx, y + dy) && c.get(x + dx, y + dy)) return o.push([x, y]);
    });
    for (const [x, y] of o) c.set(x, y, col);
  };
  /** The nearest point of a line of [x, y, r] points to x, y: q is the distance over r there, nx and ny the way out from
   * it, k how far along (0 at the first point, 1 at the last). */
  const nearOn = (pts, x, y) => {
    let best = null;
    for (let i = 0; i < pts.length - 1; i++)
      for (let j = 0; j <= 4; j++) {
        const t = j / 4,
          [ax, ay, ar] = pts[i],
          [bx, by, br] = pts[i + 1],
          sx = ax + (bx - ax) * t,
          sy = ay + (by - ay) * t,
          r = ar + (br - ar) * t,
          q = Math.hypot(x - sx, y - sy) / r;
        if (!best || q < best.q) best = { q, nx: (x - sx) / r, ny: (y - sy) / r, k: (i + t) / (pts.length - 1) };
      }
    return best;
  };
  /** A round body along a line of [x, y, r] points (a drumstick, a banana), lit as a ball across it; pat(k, x, y)
   * gives a palette (lit) or one colour. */
  const swell = (c, pts, pat) =>
    each(c, (x, y) => {
      const b = nearOn(pts, x, y);
      if (b.q > 1) return;
      const p = pat(b.k, x, y);
      if (p) c.set(x, y, isCol(p) ? p : toneOf(p, litAt(b.nx, b.ny)));
    });
  const inSwell = (pts) => (x, y) => nearOn(pts, x, y).q <= 1;
  /** An egg tipped over by a (radians; its narrow end turns to the right), fuller at its foot. */
  const tilted = (cx, cy, rx, ry, a) => (x, y) => {
    const dx = x - cx,
      dy = y - cy,
      lx = dx * Math.cos(a) + dy * Math.sin(a),
      ly = -dx * Math.sin(a) + dy * Math.cos(a),
      v = ly / ry,
      u = lx / (rx * (1 + 0.13 * v));
    return u * u + v * v <= 1 ? { u, v, nx: u * Math.cos(a) - v * Math.sin(a), ny: u * Math.sin(a) + v * Math.cos(a) } : null;
  };
  const tiltEgg = (c, cx, cy, rx, ry, a, p) => {
    const at = tilted(cx, cy, rx, ry, a);
    each(c, (x, y) => {
      const e = at(x, y);
      if (e) c.set(x, y, toneOf(p, litAt(e.nx, e.ny)));
    });
  };
  /** A tendril curling in to x, y from r0 away at the angle a0: single pixels after the outline where nothing is drawn yet. */
  const curl = (c, x, y, r0, turns, a0, dir, col) => {
    const n = turns * Math.PI * 2;
    for (let t = 0; t <= n; t += 0.1) {
      const r = r0 * (1 - (0.78 * t) / n),
        px = Math.round(x + Math.cos(a0 + dir * t) * r),
        py = Math.round(y + Math.sin(a0 + dir * t) * r);
      if (!c.get(px, py)) c.set(px, py, col);
    }
  };
  /** How far settle() moves a picture down (after() draws in the settled picture). */
  const drop = (c) => {
    let y1 = -1;
    each(c, (x, y) => {
      if (c.get(x, y)) y1 = Math.max(y1, y);
    });
    return c.h - 3 - y1;
  };

  const AP = T('#f8a088', '#dc4c3e', '#b22e2e', '#821e28', '#56141e'), // a red apple
    APS = T('#fcc48c', '#ee8a50', '#cc5c36', '#9a3a28', '#66241c'), // its yellower streaks
    FLS = T('#fffef4', '#fbf2d8', '#eedfb8', '#d2be8e', '#a89268'), // the flesh of an apple
    BN = T('#fffaf0', '#efe4cc', '#d4c4a4', '#a8977a', '#786a54'), // bone
    CRM = T('#fffaf0', '#fbefd4', '#ecd8b0', '#d0b888', '#a88e64'), // the crumb of bread
    CH = T('#fff6c4', '#fbe48c', '#f0cc5e', '#cfa33e', '#9a782c'), // a pale holed cheese
    RND = T('#f0cc78', '#d8a850', '#b88a3c', '#8c6830', '#604622'), // its rind
    SKN = T('#f8c47c', '#e2924a', '#be6c32', '#8e4a26', '#5c2e1c'), // roast skin
    GFS = T('#f8d890', '#e8b45c', '#c48a3c', '#94622c', '#62401e'), // a grilled fish
    EW = T('#d89c74', '#b06c48', '#8a4e34', '#643826', '#42241a'), // glazed earthenware
    CLY = T('#f2d4ac', '#dcb282', '#bf9262', '#946a42', '#684a2c'), // bare clay
    GRV = T('#d4945c', '#aa6a3c', '#84492a', '#5e3320', '#3e2116'), // gravy
    DCH = T('#a87458', '#7a4e36', '#5c3826', '#42281c', '#2c1a14'), // dark chocolate
    CHR = T('#f8a0a0', '#d83c4c', '#ac1e34', '#7a142a', '#4c0e1e'), // cherries
    CK = T('#f8d498', '#e4b068', '#c88c48', '#9c6634', '#6a4424'), // a baked biscuit
    CN = T('#f8dca0', '#e8bc74', '#cc9a52', '#a0743a', '#70502a'), // a wafer cone
    MNT = T('#dcf4dc', '#a6dcb4', '#72ba8c', '#4e8c68', '#305e48'), // mint
    MCH = T('#d8a880', '#b07c58', '#8c5a3e', '#683e2c', '#46281e'), // milk chocolate
    STK = T('#c8c890', '#9ca064', '#76804a', '#546036', '#384426'); // a green stalk

  /* ---------- fruit, bread and cheese ---------- */
  {
    // a red apple, streaked, with its stalk and a leaf, and half of one cut open in front of it (whole: a bitten apple
    // is a known sign)
    const appleIn = (cx, cy, R) => (x, y) => {
      const dx = x - cx,
        dy = (y - cy) / 0.92,
        a = Math.atan2(dx, -dy),
        d = Math.hypot(dx, dy) / R;
      return d <= 1 - 0.14 * Math.exp(-((a / 0.34) ** 2)) - 0.07 * ((1 - Math.cos(a)) / 2) ** 2 + 0.03 * Math.cos(2 * a);
    };
    thing('apple', (c) => {
      const cx = 11.6,
        cy = 14.2,
        R = 9.4,
        body = appleIn(cx, cy, R);
      each(c, (x, y) => {
        if (!body(x, y)) return;
        const nx = Math.max(-0.99, Math.min(0.99, (x - cx) / R)),
          ny = Math.max(-0.99, Math.min(0.99, (y - cy) / (R * 0.92))),
          nz = Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny)),
          lon = Math.atan2(nx, nz),
          streak = Math.sin(lon * 7 + Math.sin(ny * 4) * 0.9) > 0.5 && ny > -0.7;
        c.set(x, y, toneOf(streak ? APS : AP, litAt(nx, ny)));
      });
      // the hollow at the top, the stalk and a leaf
      dots(c, '11,7 12,7 11,8', AP.dd);
      tube(c, rod([11.8, 7.8, 0.85], [13.2, 2.9, 0.75], 8), STEM);
      leaf(c, 13.2, 4.6, -0.26, 8.6, 3.8, LF);
      // light on the skin and a few pale specks
      dots(c, '6,10 7,9', CW.hi);
      dots(c, '6,11 8,9', AP.hi);
      dots(c, '9,13 14,11 15,16 8,17 12,19 17,12', AP.l);
      // the half lies cut side up: a bowl of red skin under the cream face, a star of core with a pip in it
      const hx = 21.2,
        hy = 21.4,
        face = ov(hx, hy, 5.6, 2.6),
        bowlOf = (x, y) => y >= hy && ov(hx, hy, 5.6, 5.0)(x, y),
        star = inPoly(starPts(0, 0, 5, 2.6, 1.1, -Math.PI / 2));
      each(c, (x, y) => {
        if (bowlOf(x, y) && !face(x, y)) c.set(x, y, toneOf(AP, litAt((x - hx) / 5.6, Math.min(0.99, (y - hy) / 5.0))));
        if (!face(x, y)) return;
        const e = ((x - hx) / 5.6) ** 2 + ((y - hy) / 2.6) ** 2;
        if (e > 0.66) return c.set(x, y, y < hy ? AP.l : AP.m);
        c.set(x, y, star(x - hx, (y - hy) / 0.5) ? FLS.d : x < hx - 1 ? FLS.hi : x < hx + 2 ? FLS.l : FLS.m);
      });
      dots(c, '22,21', CO.dd);
      sep(c, (x, y) => bowlOf(x, y) || face(x, y));
    });

    // a scored loaf with its end cut off, the crumb showing
    thing('bread', (c) => {
      const cx = 13.4,
        cy = 17,
        rx = 11.6,
        ry = 7.8,
        loaf = (x, y) => ov(cx, cy, rx, ry)(x, y) && y <= 23.4 && x <= 23,
        cut = (x, y) => ov(23.2, 17.4, 3.2, 6.6)(x, y) && y <= 23.4;
      egg(c, cx, cy, rx, ry, BUN, loaf);
      each(c, (x, y) => loaf(x, y) && y >= 23 && c.set(x, y, BUN.dd));
      // three slashes opened in the oven: a lifted lip, the pale crumb under it
      for (const [ax, ay, bx, by] of [
        [4.4, 16.2, 8.4, 11.2],
        [9.8, 15, 13.8, 9.8],
        [15.4, 15, 19.2, 10.4],
      ])
        along(c, ax, ay, bx, by, (u, v, L, x, y) => {
          if (!loaf(x, y) || u < 0 || u > L) return null;
          const h = 1.55 * Math.sin((Math.PI * u) / L) ** 0.6;
          if (Math.abs(v) > h) return null;
          return v < -0.45 * h ? BUN.hi : v < 0 ? BUN.dd : SP.l;
        });
      // flour on the crust
      const r = rng(3301);
      for (let i = 0; i < 16; i++) {
        const x = Math.round(3 + r() * 19),
          y = Math.round(9.5 + r() * 6);
        if (loaf(x, y) && c.get(x, y) !== SP.l) c.set(x, y, r() < 0.5 ? CW.hi : CW.l);
      }
      // the cut end: a ring of crust round the crumb, full of small holes
      each(c, (x, y) => {
        if (!cut(x, y)) return;
        const e = ((x - 23.2) / 3.2) ** 2 + ((y - 17.4) / 6.6) ** 2;
        c.set(x, y, e > 0.6 ? (y < 14 ? BUN.m : BUN.d) : (x + y * 3) % 7 === 0 || (x * 5 + y) % 11 === 0 ? CRM.m : y < 16 ? CRM.hi : CRM.l);
      });
      sep(c, cut);
    });

    // a wedge of holed cheese, its rind on the round side, holes in its faces and two bitten into its edges
    thing('cheese', (c) => {
      const T0 = [3, 13],
        F = [19, 18],
        B = [26, 9],
        H = 8,
        arc = bez([19, 18], [26.8, 15.6], [26, 9], 12),
        top = inPoly([T0, ...arc]),
        front = inPoly([T0, F, [F[0], F[1] + H], [T0[0], T0[1] + H]]),
        rind = inPoly([...arc, ...arc.slice().reverse().map(([x, y]) => [x, y + H])]);
      each(c, (x, y) => {
        if (rind(x, y) && !front(x, y)) {
          const u = (x - 19) / 7.5;
          c.set(x, y, y >= 25 - (x - 19) * 1.1 + 0.4 ? RND.dd : u < 0.3 ? RND.l : u < 0.7 ? RND.m : RND.d);
        }
        if (front(x, y)) c.set(x, y, x <= 3 ? CH.l : y >= 20.4 + (x - 3) * 0.31 ? CH.d : CH.m);
        if (top(x, y)) c.set(x, y, y >= 12.4 + (x - 3) * 0.31 || x <= 4 ? CH.hi : CH.l);
      });
      // holes in the front face: dark under their top edges, lit on their bottom ones
      for (const [hx, hy, r] of [
        [7.6, 18.4, 1.6],
        [12.6, 21, 2.1],
        [16.8, 23.6, 1.2],
        [5.4, 22.6, 1.0],
        [16.6, 19.6, 1.0],
        [9.6, 24.2, 0.9],
      ])
        each(c, (x, y) => {
          if (!front(x, y) || Math.hypot(x - hx, y - hy) > r) return;
          const s = x - hx + (y - hy);
          c.set(x, y, s < -0.4 ? CH.dd : s < 0.6 ? CH.d : CH.l);
        });
      // holes in the top face, seen aslant
      for (const [hx, hy, rx] of [
        [10.6, 13.6, 1.6],
        [17, 14.4, 1.7],
        [21.6, 11.8, 1.2],
        [14.2, 12, 1.0],
      ])
        each(c, (x, y) => {
          if (!top(x, y) || !ov(hx, hy, rx, 0.95)(x, y)) return;
          c.set(x, y, y < hy ? CH.d : CH.m);
        });
      // holes cut by the back edge and by the rind
      each(c, (x, y) => {
        if (Math.hypot(x - 14.5, y - 11) <= 1.6 || Math.hypot(x - 26.4, y - 14.4) <= 1.5) hole(c, x, y);
      });
    });
  }

  /* ---------- meat and fish ---------- */
  {
    // a roast drumstick: the browned meat and the knuckle of its bone
    thing('meat', (c) => {
      swell(c, [
        [18, 18, 1.7],
        [23.2, 23.2, 1.5],
      ], () => BN);
      for (const [x, y, r] of [
        [24.6, 22.6, 2.0],
        [22.6, 24.6, 2.0],
        [24.4, 24.4, 1.7],
      ])
        egg(c, x, y, r, r, BN);
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        pts.push([10.6 + 9.4 * t, 10.6 + 9.4 * t, 2.5 + 5.9 * (1 - t) ** 1.6]);
      }
      const meat = inSwell(pts);
      swell(c, pts, () => SKN);
      // crisp skin: pits, a few burnt spots, a shine
      pores(c, meat, SKN, 3, 5, 9);
      dots(c, '15,9 7,15 14,15 18,16 12,6 9,11', SKN.dd);
      shine(c, 10.6, 10.6, 6.2, 6.2, Math.PI * 1.08, Math.PI * 1.42, SKN.hi);
      dots(c, '8,7 7,8', CW.hi);
      sep(c, meat);
    });

    // a grilled fish lying on an oval platter with a thin gold line, a slice of lemon and a sprig of parsley
    thing('cooked-fish', (c) => {
      form(c, ov(14.5, 19.2, 12.8, 6.4), CW, 0.3);
      each(c, (x, y) => {
        const e = ((x - 14.5) / 12.8) ** 2 + ((y - 18.2) / 6.4) ** 2;
        if (e > 1) return;
        const w = ((x - 14.5) / 10.6) ** 2 + ((y - 18.4) / 4.8) ** 2;
        c.set(x, y, w <= 1 ? (x < 11 && y < 19 ? CW.hi : CW.l) : Math.abs(e - 0.86) < 0.07 ? GD.m : y < 18 ? CW.l : CW.m);
      });
      const fy = 16.6,
        hh = (x) => (x < 3.6 || x > 20 ? 0 : 4.5 * Math.sin((Math.PI * (x - 3.6)) / 16.4) ** 0.42),
        body = (x, y) => hh(x) > 0 && (y < fy ? fy - y <= hh(x) * 0.94 : y - fy <= hh(x) * 1.06),
        tail = (x, y) => x >= 18.6 && x <= 25.6 && Math.abs(y - fy) <= 1 + (x - 18.6) * 0.66 && !(x > 23 && Math.abs(y - fy) < (x - 23) * 1.25),
        fin = (x, y) => x >= 8.6 && x <= 16 && y < fy - hh(x) * 0.94 && y >= fy - hh(x) * 0.94 - 1.8 * Math.sin((Math.PI * (x - 8.6)) / 7.4),
        pec = inPoly([
          [9, 17.4],
          [12.2, 19],
          [9.6, 19.8],
        ]),
        fish = (x, y) => body(x, y) || tail(x, y) || fin(x, y);
      each(c, (x, y) => {
        if (tail(x, y) && !body(x, y)) {
          const t = (y - fy) / (x - 18.2 + 0.5);
          c.set(x, y, x > 24.4 ? GFS.dd : Math.floor(t * 2.4 + 10) % 2 ? GFS.d : GFS.dd);
        }
        if (fin(x, y)) c.set(x, y, x % 2 ? GFS.d : GFS.dd);
        if (!body(x, y)) return;
        const v = (y - fy) / hh(x);
        let col = v < -0.6 ? GFS.dd : v < -0.2 ? GFS.d : v < 0.35 ? GFS.m : v < 0.8 ? GFS.l : GFS.m;
        // thin bars burnt by the grill across its side
        if (x > 9 && Math.abs(v) < 0.8 && [10.6, 13.8, 17].some((k) => Math.abs(x - 0.5 * (y - fy) - k) < 0.55)) col = CO.dd;
        // the head, a shade lighter, and its gill cover
        if (x < 8 && v > -0.6 && v < 0.6) col = GFS.l;
        if (x > 6.4 && Math.abs(Math.hypot(x - 3.4, (y - fy) * 1.05) - 4.8) < 0.5) col = GFS.dd;
        c.set(x, y, col);
      });
      each(c, (x, y) => pec(x, y) && c.set(x, y, y > 18.8 ? GFS.d : GFS.m));
      dots(c, '5,15 6,15', CW.hi);
      dots(c, '5,16', CW.l);
      dots(c, '6,16', GAP);
      dots(c, '3,17 4,17', GFS.dd);
      sep(c, fish);
      // a slice of lemon: its rind round the pale fruit, the pith between its segments
      const lemon = ov(21.4, 22.4, 3.1, 1.6);
      each(c, (x, y) => {
        if (!lemon(x, y)) return;
        const e = ((x - 21.4) / 3.1) ** 2 + ((y - 22.4) / 1.6) ** 2,
          seg = Math.floor((Math.atan2(y - 22.4, (x - 21.4) / 1.8) + Math.PI) / (Math.PI / 3));
        c.set(x, y, e > 0.5 ? (y < 22.4 ? YL.l : YL.m) : x === 21 && y === 22 ? CW.hi : seg % 2 ? YL.hi : CW.l);
      });
      sep(c, lemon);
      // parsley
      leaf(c, 8.4, 22.4, -2.6, 2.8, 1.8, LF);
      leaf(c, 8.4, 22.4, -1.4, 2.6, 1.7, LT);
      leaf(c, 8.4, 22.4, 2.8, 2.6, 1.7, LT);
      leaf(c, 8.4, 22.4, 0.5, 2.4, 1.6, LF);
    });

    // a tall stoneware crock of stew, glazed brown above and bare clay below, with ears, a wooden spoon and steam
    let d = 0;
    thing(
      'stew',
      (c) => {
        const cx = 14.5,
          half = (y) => (y < 23.6 ? 9.6 - (y - 11) * 0.07 : 8.7 * Math.sqrt(Math.max(0, 1 - ((y - 23.6) / 2.8) ** 2))),
          glaze = (x) => 19.6 + 1.1 * Math.sin(x * 1.3) + ([8, 13, 19].includes(x) ? 2.4 : [9, 14, 20].includes(x) ? 1.6 : 0);
        // its ears
        for (const ex of [4.6, 24.4]) egg(c, ex, 14.4, 2.4, 1.7, EW);
        upright(c, cx, 11, 26.4, half, (x, y) => (y < glaze(x) ? EW : CLY));
        // the rim and the stew in it: gravy, carrot, potato, meat, peas
        const rim = ov(cx, 11, 9.6, 3.6),
          well = ov(cx, 11.2, 8.4, 2.8),
          bits = [
            [10.6, 10.2, 1.5, 0.9, OR],
            [17.8, 12, 1.4, 0.9, OR],
            [14.2, 11.8, 1.7, 1.1, BUT],
            [8.4, 11.8, 1.5, 0.9, BUT],
            [12.2, 12.6, 1.4, 0.9, PT],
            [19.8, 10.2, 1.4, 0.8, PT],
            [15.6, 9.4, 1.2, 0.7, BUT],
          ];
        each(c, (x, y) => {
          if (!rim(x, y)) return;
          if (!well(x, y)) return c.set(x, y, x < 10 && y < 11 ? EW.hi : y < 11 ? EW.l : EW.m);
          const b = bits.find(([bx, by, rx, ry]) => ov(bx, by, rx, ry)(x, y));
          if (b) return c.set(x, y, y < b[1] ? b[4].l : b[4].m);
          c.set(x, y, y > 12.6 ? GRV.d : x < 12 && y < 11 ? GRV.l : GRV.m);
        });
        dots(c, '10,12 16,10 21,12 13,10', LF.l);
        dots(c, '9,10 15,13', LT.l);
        // the spoon leaning on the back of the rim
        tube(c, rod([17.6, 10.4, 0.95], [23.8, 3.4, 0.85], 10), WD);
        d = drop(c);
      },
      {
        after: (c) => {
          steam(c, 9, 2 + d, 8 + d, 0);
          steam(c, 13, 1 + d, 7 + d, 3);
        },
      },
    );
  }

  /* ---------- baking ---------- */
  {
    // a chocolate drip cake on a plate, cream round its side and cherries on cream round its top; a slice is cut out
    // of its front, so its layers show
    thing('cake', (c) => {
      const cx = 14.5,
        top = 9.6,
        H = 10,
        RX = 10.6,
        RZ = 3.8,
        g0 = 0.3,
        g1 = 1.35,
        inGap = (X, Z) => {
          const a = Math.atan2(Z, X);
          return a > g0 && a < g1;
        },
        lay = (h) => (h < 2.8 ? 0 : h < 3.9 ? 1 : h < 6.4 ? 0 : h < 7.5 ? 1 : h < 9.3 ? 0 : 2);
      // the plate
      each(c, (x, y) => {
        if (ov(14.5, 22.4, 12.5, 4.3)(x, y)) c.set(x, y, x < 13 ? PJ.d : PJ.dd);
        if (!ov(14.5, 21.4, 12.5, 4.3)(x, y)) return;
        const e = ((x - 14.5) / 12.5) ** 2 + ((y - 21.4) / 4.3) ** 2;
        c.set(x, y, e > 0.74 ? (y < 21 ? PJ.l : PJ.m) : x < 12 ? PJ.l : PJ.m);
      });
      // the cake, found point by point from the front backward
      each(c, (x, y) => {
        const X = (x - cx) / RX;
        if (Math.abs(X) > 1) return;
        let was = null;
        for (let Z = 1.04; Z >= -1.04; Z -= 0.02) {
          const h = H - (y - top) + RZ * Z,
            inCyl = X * X + Z * Z <= 1;
          if (inCyl && h >= 0 && h <= H && !inGap(X, Z)) {
            let col;
            if (!was || was.h > H) {
              const s = X * 0.8 + Z * 0.6;
              col = s < -0.55 ? DCH.l : s < 0.35 ? DCH.m : DCH.d;
            } else if (!was.inCyl) {
              const drip = 1.6 + 4.6 * Math.max(0, Math.sin(Math.atan2(Z, X) * 9 + 0.7)) ** 2;
              col = band((X + 1) / 2, h > H - drip ? DCH : CR);
            } else {
              const lit = Math.atan2(was.Z, X) < (g0 + g1) / 2,
                L = lay(h);
              col = X * X + Z * Z > 0.86 ? (lit ? CR.l : CR.m) : L === 1 ? (lit ? CR.hi : CR.l) : L === 2 ? DCH.d : lit ? CO.l : CO.m;
            }
            c.set(x, y, col);
            return;
          }
          was = { h, inCyl, Z };
        }
      });
      // cream piped round the top, a cherry on every other one
      const ros = [1.75, 2.3, 2.85, 3.4, 3.95, 4.5, 5.05, 5.6, 6.15]
        .map((a, i) => [Math.round(cx + RX * 0.8 * Math.cos(a)), Math.round(top + RZ * 0.8 * Math.sin(a)), i])
        .sort((p, q) => p[1] - q[1]);
      for (const [x, y, i] of ros) {
        c.rect(x - 1, y - 1, x + 1, y + 1, CR.l);
        dots(c, `${x - 1},${y - 1} ${x},${y - 1}`, CR.hi);
        c.row(y + 1, x - 1, x + 1, CR.m);
        if (i % 2 === 0) bead(c, x, y - 2, CHR);
      }
    });

    // a lattice cherry pie in a fluted blue dish
    thing('pie', (c) => {
      const cx = 14.5,
        cy = 13.6,
        rx = 12.4,
        ry = 6.6,
        lat = [-0.5, 0, 0.5];
      each(c, (x, y) => {
        for (let s = 0; s <= 1.0001; s += 0.05) {
          const ey = cy + 0.6 + 4.6 * s,
            erx = rx - 0.4 - 1.8 * s,
            ery = ry - 0.8 * s;
          if (((x - cx) / erx) ** 2 + ((y - ey) / ery) ** 2 <= 1) {
            const col = band((x - (cx - erx)) / (2 * erx), MBL);
            return c.set(x, y, x % 3 === 0 && s > 0.15 ? step(MBL, col, 1) : col);
          }
        }
      });
      each(c, (x, y) => {
        const u = (x - cx) / rx,
          w = (y - cy) / ry,
          r = Math.hypot(u, w),
          phi = Math.atan2(w, u),
          crimp = Math.cos(phi * 15);
        if (r > 1 - 0.035 * (1 - crimp)) return;
        if (r > 0.8) {
          // the crimped crust round the edge, lit from the upper left
          const lit = -(u * 0.6 + w * 0.8) / r;
          return c.set(x, y, crimp > 0.35 ? (lit > 0.2 ? BUN.hi : BUN.l) : crimp > -0.4 ? (lit > -0.3 ? BUN.l : BUN.m) : BUN.d);
        }
        const vi = lat.findIndex((a) => Math.abs(u - a) < 0.09),
          hi = lat.findIndex((a) => Math.abs(w - a) < 0.12);
        let col;
        if (vi >= 0 || hi >= 0) {
          // the strips, woven: over and under by turns, the one under in the other's shade
          const onV = vi >= 0 && (hi < 0 || (vi + hi) % 2 === 0),
            dd = onV ? (u - lat[vi]) / 0.09 : (w - lat[hi]) / 0.12;
          col = dd < -0.3 ? BUN.hi : dd < 0.45 ? BUN.l : BUN.m;
          if (vi >= 0 && hi < 0) {
            const j = lat.findIndex((a) => Math.abs(w - a) < 0.27);
            if (j >= 0 && (vi + j) % 2 === 1) col = BUN.d;
          }
          if (hi >= 0 && vi < 0) {
            const j = lat.findIndex((a) => Math.abs(u - a) < 0.18);
            if (j >= 0 && (j + hi) % 2 === 0) col = BUN.d;
          }
          if ((x * 3 + y * 7) % 13 === 0) col = CW.hi;
        } else {
          // the cherries between
          const near = lat.some((a) => Math.abs(u - a) < 0.15) || lat.some((a) => Math.abs(w - a) < 0.22);
          col = near ? CHR.dd : (x * 5 + y * 3) % 7 === 0 ? CHR.l : (x + y) % 2 ? CHR.m : CHR.d;
        }
        c.set(x, y, col);
      });
    });

    // two chocolate-chip biscuits: one lying behind, one standing in front with a bite out of it; crumbs
    thing('cookie', (c) => {
      const chip = (x, y, big) => {
        c.rect(x, y, x + 1, y + (big ? 1 : 0), CO.dd);
        c.set(x, y, CO.m);
        if (big) c.set(x + 1, y + 1, CO.d);
      };
      each(c, (x, y) => ov(18.6, 12.6, 8.4, 5.0)(x, y) && c.set(x, y, x < 17 ? CK.d : CK.dd));
      form(c, ov(18.6, 11.2, 8.4, 5.0), CK, -0.25);
      for (const [x, y] of [
        [15, 9],
        [20, 8],
        [23, 11],
        [18, 12],
        [13, 11],
      ])
        chip(x, y, false);
      const bite = (x, y) => Math.hypot(x - 17.6, y - 11.6) <= 2.4 || Math.hypot(x - 19.4, y - 14.4) <= 2.1,
        face = (x, y) => ov(11.2, 18.4, 8.6, 8.3)(x, y) && !bite(x, y),
        edge = (x, y) => ov(12.4, 19, 8.6, 8.3)(x, y) && !bite(x - 1.2, y - 0.6) && !face(x, y);
      each(c, (x, y) => edge(x, y) && c.set(x, y, y < 16 ? CK.m : CK.d));
      const r = rng(5150);
      each(c, (x, y) => {
        if (!face(x, y)) return;
        const t = (x - 11.2) / 8.6 + (y - 18.4) / 8.3,
          n = r();
        c.set(x, y, t < -0.75 || n < 0.1 ? CK.l : t > 1.0 || n > 0.93 ? CK.d : CK.m);
        if (bite(x - 0.8, y) || bite(x, y + 0.8)) c.set(x, y, CK.hi);
      });
      for (const [x0, y0, x1, y1] of [
        [8, 16, 10, 17],
        [12, 19, 14, 18],
        [6, 23, 8, 24],
        [15, 23, 16, 21],
      ])
        c.line(x0, y0, x1, y1, CK.d);
      for (const [x, y] of [
        [6, 14],
        [11, 12],
        [14, 16],
        [9, 20],
        [13, 22],
        [5, 19],
        [16, 19],
      ])
        chip(x, y, true);
      sep(c, (x, y) => face(x, y) || edge(x, y));
      dots(c, '21,26 23,25 24,26', CK.m);
    });

    // a ring doughnut iced pink, sprinkled, seen from above: its icing runs down its sides in places
    thing('donut', (c) => {
      const cx = 14.5,
        cy = 14.4,
        RX = 12.2,
        RY = 7.4,
        HS = 7.2,
        R0 = 0.66,
        A = 0.34,
        L = [-0.5, 0.72, 0.48].map((a, _, v) => a / Math.hypot(...v)),
        r = rng(4242),
        iced = new Set(),
        spr = [];
      each(c, (x, y) => {
        const X = (x - cx) / RX;
        if (Math.abs(X) > 1.02) return;
        for (let Z = 1.05; Z >= -1.05; Z -= 0.01) {
          const h = (cy + RY * Z - y) / HS,
            rho = Math.hypot(X, Z);
          if (Math.hypot(rho - R0, h) > A) continue;
          const nX = ((X / rho) * (rho - R0)) / A,
            nZ = ((Z / rho) * (rho - R0)) / A,
            nY = h / A,
            lit = nX * L[0] + nY * L[1] + nZ * L[2],
            phi = Math.atan2(Z, X),
            edge = 0.12 - 0.2 * Math.sin(phi * 6 + 1) - 0.62 * Math.max(0, Math.sin(phi * 4 + 0.4)) ** 8;
          if (nY > edge) {
            c.set(x, y, toneOf(PK, lit + 0.12));
            iced.add(x + ',' + y);
            if (nY > 0.4 && r() < 0.075) spr.push([x, y]);
          } else c.set(x, y, toneOf(BUN, lit * 1.1 + 0.05));
          return;
        }
      });
      const cols = [CW.hi, YL.l, MBL.l, LT.l, OR.l, PU.hi];
      spr.forEach(([x, y], i) => {
        const col = cols[i % cols.length],
          [dx, dy] = [
            [1, 0],
            [0, 1],
            [1, 1],
          ][Math.floor(r() * 3)];
        c.set(x, y, col);
        if (iced.has(x + dx + ',' + (y + dy))) c.set(x + dx, y + dy, col);
      });
    });
  }

  /* ---------- sweets ---------- */
  {
    // two sweets twisted in their wrappers: a gold one behind, a striped mint one in front
    thing('candy', (c) => {
      const wrap = (x0, y0, a, bx, by, fan, p, q) => {
        const inside = (x, y) => {
          const dx = x - x0,
            dy = y - y0,
            u = dx * Math.cos(a) + dy * Math.sin(a),
            v = -dx * Math.sin(a) + dy * Math.cos(a);
          return { u, v, au: Math.abs(u) };
        };
        each(c, (x, y) => {
          const { u, v, au } = inside(x, y);
          let col = null;
          if ((u / bx) ** 2 + (v / by) ** 2 <= 1) {
            const nu = u / bx,
              nv = v / by,
              nx = nu * Math.cos(a) - nv * Math.sin(a),
              ny = nu * Math.sin(a) + nv * Math.cos(a),
              pp = q && (u * 0.9 + v * 0.7 + 30) % 3.4 < 1.4 ? q : p;
            col = toneOf(pp, litAt(nx, ny));
          } else if (au >= bx - 0.6 && au <= bx + 1.4 && Math.abs(v) <= 1.0) col = au < bx + 0.4 ? p.d : p.m;
          else if (au > bx + 1.0 && au <= bx + fan) {
            const k = au - bx - 1.0,
              wv = 0.9 + k * 0.78,
              end = bx + fan - 0.8 * (1 + Math.cos(v * 2.6)) * 0.5;
            if (Math.abs(v) <= wv && au <= end) {
              const pl = Math.floor((v / wv + 1) * 2.5);
              col = au > end - 0.8 ? p.hi : pl % 2 ? (u < 0 ? p.l : p.m) : u < 0 ? p.m : p.d;
            }
          }
          if (col) c.set(x, y, col);
        });
        return (x, y) => {
          const { u, v, au } = inside(x, y);
          return (u / bx) ** 2 + (v / by) ** 2 <= 1 || (au <= bx + fan && Math.abs(v) <= 0.9 + Math.max(0, au - bx - 1) * 0.78);
        };
      };
      wrap(15.6, 9.2, 0.3, 4.2, 3.2, 5.4, GD, null);
      const front = wrap(14.2, 19.2, -0.28, 5.6, 4.4, 6.4, MNT, CW);
      sep(c, front);
    });

    // a wafer cone of two scoops, mint with chocolate chips under milk chocolate; the mint runs down the cone
    thing('ice-cream', (c) => {
      const cone = (x, y) => y >= 15.6 && y <= 27 && Math.abs(x - 14.5) <= (6.2 * (27.4 - y)) / 11.8;
      each(c, (x, y) => {
        if (!cone(x, y)) return;
        const u = (x - 14.5) / Math.max(0.6, (6.2 * (27.4 - y)) / 11.8),
          col = u < -0.45 ? CN.l : u < 0.25 ? CN.m : u < 0.7 ? CN.d : CN.dd;
        c.set(x, y, (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? step(CN, col, 1) : col);
      });
      each(c, (x, y) => y >= 14.6 && y <= 16.6 && Math.abs(x - 14.5) <= 6.8 && c.set(x, y, y > 16 ? CN.d : x < 12 ? CN.hi : CN.l));
      egg(c, 14.5, 11.6, 6.4, 5.8, MNT, (x, y) => y <= 15.6);
      lumps(
        c,
        [8.8, 11.4, 14, 16.6, 19.6].map((x, i) => [x, 15.4 + (i % 2) * 0.5, 1.9, 1.5]),
        MNT,
      );
      dots(c, '11,9 16,8 13,12 18,12 10,14 15,15 19,15 9,11', CO.dd);
      c.rect(18, 16, 19, 20, MNT.l);
      dots(c, '19,17 19,18 19,19', MNT.m);
      dots(c, '18,21', MNT.m);
      dots(c, '19,21', MNT.d);
      const scoop = (x, y) => ov(14.2, 6.8, 5.0, 4.6)(x, y) || ov(11.4, 10.2, 1.9, 1.3)(x, y) || ov(14.4, 10.6, 2.0, 1.4)(x, y) || ov(17.2, 10.2, 1.9, 1.3)(x, y);
      egg(c, 14.2, 6.8, 5.0, 4.6, MCH);
      lumps(
        c,
        [
          [11.4, 10.2, 1.9, 1.3],
          [14.4, 10.6, 2.0, 1.4],
          [17.2, 10.2, 1.9, 1.3],
        ],
        MCH,
      );
      dots(c, '12,4 15,3 17,6 13,7', DCH.d);
      dots(c, '11,5', MCH.hi);
      sep(c, scoop);
      sep(c, (x, y) => (x === 18 || x === 19) && y >= 16 && y <= 21);
    });
  }

  const EGB = T('#fbe4c8', '#eec29a', '#d4a074', '#a87652', '#76523a'), // a brown egg
    EGP = T('#fdf2e0', '#f2dab8', '#dcba92', '#b0926c', '#7c664e'), // a paler, speckled one
    KRN = T('#fff2a8', '#f8d860', '#e8b83c', '#b88a2c', '#86621e'), // corn
    HSK = T('#e6f0bc', '#c2d68c', '#9ab664', '#708c48', '#4c6434'), // its husk
    PMK = T('#fcd09a', '#f4a058', '#dc7a34', '#ac5a26', '#7a3c1c'), // a pumpkin
    AMN = T('#ff9a78', '#e8503a', '#c43228', '#8e2222', '#5e161a'), // a toadstool's cap
    STB = T('#ff9c90', '#ec4a4e', '#c82c3c', '#921e30', '#601424'), // a strawberry
    GRP = T('#c8a8e0', '#9a70c0', '#74509c', '#523874', '#36244e'), // grapes
    WMF = T('#ffb4a4', '#f4706e', '#dc4a56', '#b02e44', '#7c2032'), // the flesh of a watermelon
    WRN = T('#f6f8e0', '#e4eebe', '#cad8a2', '#a4b47e', '#7a8a5c'), // its pale inner rind
    WMD = T('#7ca85c', '#4e7e3c', '#36602c', '#264622', '#18301a'), // its dark stripes
    WML = T('#c4e09a', '#9cc470', '#78a254', '#56803e', '#3a5c2c'), // its pale ones
    OAK = T('#e8c08c', '#c8965c', '#a4743e', '#7a5430', '#523822'), // the staves of a tankard
    HOOP = T('#b4b8c4', '#868a98', '#5c606c', '#43464f', '#2e3038'), // its iron hoops
    FOAM = T('#ffffff', '#f8f4ec', '#e8e0d0', '#c8bca8', '#9c907c'), // the head on ale
    BTL = T('#6e8a6a', '#3e5a44', '#2a4032', '#1c2c24', '#121c18'), // dark bottle glass
    CAPS = T('#f08a8a', '#c43a46', '#962434', '#6c1a28', '#46101c'), // a red foil capsule
    LBL = T('#fffbea', '#f4ecd0', '#dcd0ac', '#b0a482', '#80765c'), // a paper label
    WN = T('#e86478', '#b0283c', '#86182e', '#5e1024', '#3c0a18'); // red wine

  /* ---------- a pizza and eggs ---------- */
  {
    // a whole pizza on a round board, one slice drawn a little out of it
    thing('pizza', (c) => {
      const cx = 14.5,
        cy = 14.8,
        rx = 11,
        ry = 7,
        g0 = 0.86,
        g1 = 1.62,
        ox = 1.4,
        oy = 3.4,
        inGap = (u, w) => {
          const a = Math.atan2(w, u);
          return a > g0 && a < g1;
        },
        pep = [
          [-0.5, -0.28],
          [0.12, -0.52],
          [0.56, -0.1],
          [-0.14, 0.2],
          [-0.55, 0.42],
          [0.24, 0.58],
        ],
        olive = [
          [-0.3, -0.62],
          [0.62, -0.42],
        ],
        basil = [
          [-0.1, -0.12],
          [0.36, 0.22],
        ],
        top = (u, w, x, y) => {
          const r = Math.hypot(u, w);
          if (r > 0.86) {
            const t = (r - 0.86) / 0.14;
            return (x * 7 + y * 3) % 11 === 0 ? BUN.d : t < 0.45 ? (u + w < -0.3 ? BUN.hi : BUN.l) : t < 0.8 ? BUN.m : BUN.d;
          }
          if (r > 0.8) return TO.m;
          for (const [pu, pw] of pep) {
            const d = Math.hypot(u - pu, w - pw) / 0.17;
            if (d <= 1) return d > 0.7 ? SA.d : u - pu < -0.03 && w - pw < -0.03 && d < 0.55 ? SA.l : SA.m;
          }
          for (const [pu, pw] of olive) {
            const d = Math.hypot(u - pu, w - pw) / 0.085;
            if (d <= 1) return d > 0.45 ? DK.m : DK.dd;
          }
          for (const [pu, pw] of basil) if (Math.hypot((u - pu) / 1.4, w - pw) < 0.08) return u < pu ? LF.l : LF.m;
          const n = Math.sin(u * 7 + w * 3) + Math.sin(w * 9 - u * 4);
          return n > 1.45 ? TO.m : n < -1.55 ? CZ.d : u + w < -0.6 ? BUT.hi : BUT.l;
        },
        slice = (x, y) => {
          const u = (x - ox - cx) / rx,
            w = (y - oy - cy) / ry;
          return u * u + w * w <= 1 && inGap(u, w);
        };
      // the board: its edge, then its top with the grain
      each(c, (x, y) => {
        if (ov(14.5, 17.4, 12.7, 8.4)(x, y)) c.set(x, y, x < 12 ? STEM.d : STEM.dd);
        if (ov(14.5, 16, 12.7, 8.4)(x, y)) c.set(x, y, Math.sin(y * 1.4 + Math.sin(x * 0.4) * 1.2) > 0.75 ? STEM.m : x + y < 20 ? STEM.hi : STEM.l);
      });
      const whole = (x, y) => {
        const u = (x - cx) / rx,
          w = (y - cy) / ry;
        return u * u + w * w <= 1 && !inGap(u, w);
      };
      each(c, (x, y) => whole(x, y) && c.set(x, y, top((x - cx) / rx, (y - cy) / ry, x, y)));
      sep(c, whole, STEM.dd);
      each(c, (x, y) => slice(x, y) && c.set(x, y, top((x - ox - cx) / rx, (y - oy - cy) / ry, x, y)));
      sep(c, slice);
    });

    // two brown eggs in a nest of straw
    thing('egg', (c) => {
      const r = rng(9157),
        mound = (x) => 20.2 + 0.022 * (x - 14.5) ** 2,
        straw = (n, lo, hi) => {
          for (let i = 0; i < n; i++) {
            const x0 = 3 + r() * 21,
              y0 = mound(x0) + lo + r() * (hi - lo),
              a = (r() - 0.5) * (r() < 0.25 ? 2.4 : 1.2),
              len = 2.5 + r() * 4.5,
              col = [STR.l, STR.m, STR.m, STR.d, STR.l, STR.hi][Math.floor(r() * 6)];
            c.line(Math.round(x0), Math.round(y0), Math.round(Math.min(26, Math.max(3, x0 + Math.cos(a) * len))), Math.round(Math.min(26.6, y0 + Math.sin(a) * len)), col);
          }
        };
      each(c, (x, y) => x >= 3 && x <= 26 && y >= mound(x) + 0.6 && y <= 26.6 && c.set(x, y, (x * 3 + y * 5) % 7 ? STR.dd : STR.d));
      straw(46, -1.2, 3);
      // the far egg lies on its side, speckled; the near one stands
      const far = tilted(19.4, 16.8, 5.2, 7.0, 1.1);
      tiltEgg(c, 19.4, 16.8, 5.2, 7.0, 1.1, EGP);
      for (let i = 0; i < 26; i++) {
        const x = Math.round(14 + r() * 13),
          y = Math.round(10 + r() * 12);
        if (far(x, y) && far(x + 1, y) && far(x - 1, y)) c.set(x, y, r() < 0.5 ? EGP.d : CO.m);
      }
      const near = (x, y) => {
        const v = (y - 14.6) / 8,
          u = (x - 10.4) / (6 * (1 + 0.13 * v));
        return u * u + v * v <= 1;
      };
      eggBall(c, 10.4, 14.6, 6, 8, () => EGB);
      sep(c, near);
      straw(40, 1.4, 6.4);
    });
  }

  /* ---------- vegetables ---------- */
  {
    // two carrots with their leafy tops
    thing('carrot', (c) => {
      const root = (tx, ty, bx, by, W) => {
        const test = [];
        along(c, tx, ty, bx, by, (u, v, L, x, y) => {
          if (u < -0.4 || u > L + 0.4) return null;
          const k = Math.max(0, Math.min(1, (L + 0.4 - u) / 2.2)),
            w = (0.35 + W * Math.min(1, Math.max(0, u + 0.4) / L) ** 0.85) * Math.sqrt(k);
          if (Math.abs(v) > w) return null;
          test.push(x + ',' + y);
          const s = v / w;
          let col = rodTone(OR, s);
          if ((u + 0.3) % 2.6 < 0.7 && s > -0.3 && u > 1 && u < L - 1.2) col = step(OR, col, 1);
          return col;
        });
        return (x, y) => test.includes(x + ',' + y);
      };
      for (const [x, y, ang, len, p] of [
        [22.6, 10.8, -0.8, 5.4, LT],
        [22.4, 10.6, -1.05, 8.4, LF],
        [22.2, 10.6, -1.5, 7.6, LT],
        [19.4, 9.2, -1.25, 7.4, LT],
        [19.2, 9.2, -1.75, 7.6, LF],
        [19, 9.2, -2.25, 7.2, LT],
        [18.8, 9.4, -2.7, 6.2, LF],
      ])
        leaf(c, x, y, ang, len, 2.6, p);
      const b = root(12.6, 26.6, 22.4, 11.6, 3.0);
      const a = root(4.4, 25.4, 18.8, 9.6, 3.3);
      sep(c, a);
      dots(c, '18,9 19,9 19,8 22,11 22,10', LF.d);
      void b;
    });

    // a cob of corn, its husk peeled back from it, silk at its tip
    let d = 0;
    thing(
      'corn',
      (c) => {
        const ax = 10,
          ay = 22.4,
          bx = 19.6,
          by = 4.6;
        leaf(c, 11.4, 20.6, -1.95, 15, 6.2, deep(HSK));
        tube(c, rod([9.6, 22.8, 1.4], [7.4, 26, 1.2], 6), HSK);
        along(c, ax, ay, bx, by, (u, v, L) => {
          const t = u / L;
          if (t < -0.04 || t > 1.03) return null;
          const w = 5 * Math.sqrt(Math.max(0, 1 - ((t - 0.36) / 0.7) ** 2));
          if (Math.abs(v) > w) return null;
          const s = Math.max(-1, Math.min(1, v / w)),
            ang = Math.asin(s) / (Math.PI / 8),
            k = Math.round(ang),
            ph = ang - k,
            pu = (((u + (k & 1) * 1.1) % 2.2) + 2.2) % 2.2,
            base = rodTone(KRN, s * 0.9 - 0.1);
          if (pu < 0.5 || Math.abs(ph) > 0.4) return step(KRN, base, 2);
          return pu < 1.2 && ph < 0 ? (base === KRN.dd ? KRN.d : base === KRN.d ? KRN.m : base === KRN.m ? KRN.l : KRN.hi) : base;
        });
        leaf(c, 9.8, 21.2, 2.75, 8, 4.8, HSK);
        leaf(c, 10.6, 21.8, 0.55, 10.4, 5.2, HSK);
        leaf(c, 9.6, 22.4, 1.95, 6, 3.8, deep(HSK));
        d = drop(c);
      },
      {
        after: (c) => {
          for (const [pts, col] of [
            [
              [
                [19, 4],
                [20, 2],
                [22, 1],
              ],
              SY.l,
            ],
            [
              [
                [20, 5],
                [22, 3],
                [24, 3],
                [25, 4],
              ],
              GD.m,
            ],
            [
              [
                [18, 4],
                [17, 2],
                [17, 1],
              ],
              GD.l,
            ],
          ])
            thread(
              c,
              pts.map(([x, y]) => [x, y + d]),
              col,
            );
        },
      },
    );

    // a pumpkin, deeply ribbed, its stalk, a leaf behind it and a curling tendril
    let e = 0;
    thing(
      'pumpkin',
      (c) => {
        leaf(c, 11.8, 9.8, -2.75, 10.2, 6.4, LF);
        for (const k of [-3, 3, -2, 2, -1, 1, 0]) {
          const x0 = 14.5 + k * 2.9,
            y0 = 17.4 + Math.abs(k) * 0.25,
            rx = 3.6 + (3 - Math.abs(k)) * 0.4,
            ry = 8.4 - Math.abs(k) * 0.5;
          each(c, (x, y) => {
            const nx = (x - x0) / rx,
              ny = (y - y0) / ry;
            if (nx * nx + ny * ny > 1) return;
            c.set(x, y, toneOf(PMK, litAt(nx, ny) - k * 0.05));
          });
        }
        each(c, (x, y) => ov(14.5, 9.6, 2.6, 1.0)(x, y) && c.set(x, y, PMK.dd));
        tube(
          c,
          [
            [14.4, 10.2, 1.8],
            [14.6, 7.6, 1.5],
            [15.6, 5.2, 1.3],
            [17, 3.8, 1.2],
          ],
          STK,
        );
        dots(c, '17,3 18,4', STK.hi);
        e = drop(c);
      },
      { after: (c) => curl(c, 20.6, 6.4 + e, 2.6, 1.4, Math.PI * 1.1, 1, STK.l) },
    );

    // a red toadstool with white warts, a skirt on its stem and a swollen foot, and a small one in front
    thing('mushroom-food', (c) => {
      const cx = 13.2,
        edge = (x) => 12.2 + 0.03 * (x - cx) ** 2,
        cap = (x, y) => ov(cx, 12.4, 10.6, 8.2)(x, y) && y <= edge(x);
      upright(c, cx, 13, 22.4, (y) => 2.4 + (y - 13) * 0.06, CW);
      egg(c, cx, 23.6, 4.4, 2.9, CW);
      for (const [x, y] of [
        [10, 22],
        [11, 21],
        [15, 21],
        [16, 22],
        [9, 24],
        [17, 24],
      ])
        c.set(x, y, CW.d);
      each(c, (x, y) => {
        if (y < 15 || y > 18 || Math.abs(x - cx) > 3.2 + (y - 15) * 0.35 || y > 17 + 0.8 * Math.sin(x * 2.2)) return;
        c.set(x, y, x < cx - 1 ? CW.hi : x < cx + 1.5 ? CW.l : CW.m);
      });
      each(c, (x, y) => y > edge(x) && y <= edge(x) + 1.6 && Math.abs(x - cx) < 8.6 && y < 15.4 && c.set(x, y, x % 2 ? CR.m : CR.d));
      egg(c, cx, 12.4, 10.6, 8.2, AMN, cap);
      for (const [sx, sy, r] of [
        [8.4, 7.2, 1.6],
        [13.4, 5.6, 1.5],
        [18.2, 7.6, 1.5],
        [5.6, 11.4, 1.1],
        [11, 10, 1.3],
        [16.2, 10.6, 1.2],
        [21.2, 11.6, 1.0],
        [8.6, 13.0, 0.9],
      ])
        each(c, (x, y) => cap(x, y) && Math.hypot(x - sx, y - sy) <= r && c.set(x, y, x - sx + (y - sy) < 0 ? CW.hi : CW.m));
      // the small one
      const sc = 22.6,
        small = (x, y) => (ov(sc, 20.6, 4.0, 3.2)(x, y) && y <= 21.2 + 0.05 * (x - sc) ** 2) || (Math.abs(x - sc) <= 1.4 && y >= 21 && y <= 25.5) || ov(sc, 25.6, 2.2, 1.6)(x, y);
      upright(c, sc, 21, 25.5, () => 1.4, CW);
      egg(c, sc, 25.6, 2.2, 1.6, CW);
      egg(c, sc, 20.6, 4.0, 3.2, AMN, (x, y) => y <= 21.2 + 0.05 * (x - sc) ** 2);
      dots(c, '21,19 24,19', CW.hi);
      dots(c, '22,18', CW.l);
      sep(c, small);
    });
  }

  /* ---------- fruit ---------- */
  {
    // a pair of cherries on joined stalks, a leaf at the joint
    thing('cherry', (c) => {
      const berry = (cx, cy, R) => {
        each(c, (x, y) => {
          const nx = (x - cx) / R,
            ny = (y - cy) / (R * 0.94);
          if (nx * nx + ny * ny > 1) return;
          c.set(x, y, ny < -0.6 && Math.abs(nx) < 0.25 ? CHR.d : toneOf(CHR, litAt(nx, ny)));
        });
        const gx = Math.round(cx - R * 0.45),
          gy = Math.round(cy - R * 0.45);
        dots(c, `${gx},${gy} ${gx + 1},${gy}`, CW.hi);
        dots(c, `${gx},${gy + 1}`, CHR.hi);
        return ov(cx, cy, R, R * 0.94);
      };
      berry(19.6, 21.2, 5.4);
      sep(c, berry(9.6, 20, 5.6));
      tube(c, bez([9.6, 15], [10.8, 6.4], [16.6, 4], 14).map(([x, y]) => [x, y, 0.8]), STK);
      tube(c, bez([19.6, 16.4], [19.4, 9], [17.2, 4.2], 14).map(([x, y]) => [x, y, 0.8]), STK);
      leaf(c, 17.2, 4.4, -0.16, 9.4, 4.2, LF);
      dots(c, '16,4 17,4', STEM.d);
    });

    // a strawberry, its seeds in their pits, its green crown and stalk
    thing('strawberry', (c) => {
      const cx = 14.4,
        a = 0.22,
        ca = Math.cos(a),
        sa = Math.sin(a),
        half = (y) => (y < 11.5 ? 9.4 * Math.sqrt(Math.max(0, 1 - ((11.5 - y) / 4.4) ** 2)) : 9.4 * Math.max(0, (26.6 - y) / 15.1) ** 0.72),
        un = (x, y) => [cx + (x - cx) * ca + (y - 16) * sa, 16 - (x - cx) * sa + (y - 16) * ca],
        to = (x, y) => [cx + (x - cx) * ca - (y - 16) * sa, 16 + (x - cx) * sa + (y - 16) * ca],
        berry = (x, y) => {
          const [ux, uy] = un(x, y);
          return Math.abs(ux - cx) <= half(uy);
        };
      each(c, (x, y) => {
        const [ux, uy] = un(x, y),
          h = half(uy);
        if (Math.abs(ux - cx) > h || h <= 0) return;
        c.set(x, y, toneOf(STB, litAt(Math.max(-0.99, Math.min(0.99, (ux - cx) / (h + 0.5))), Math.max(-0.99, Math.min(0.99, (uy - 17) / 10.5)))));
      });
      for (let j = 0; j < 7; j++) {
        const uy = 11 + j * 2.4;
        for (let i = -4; i <= 4; i++) {
          const ux = cx + (i + (j % 2) * 0.5) * 3.1;
          if (Math.abs(ux - cx) > half(uy) - 1.6) continue;
          const [sx, sy] = to(ux, uy).map(Math.round);
          if (!berry(sx + 1, sy + 1) || !berry(sx - 1, sy - 1)) continue;
          c.set(sx, sy, YL.l);
          c.set(sx + 1, sy, step(STB, c.get(sx + 1, sy) || STB.m, 1));
        }
      }
      const [tx, ty] = to(cx, 8.4);
      for (const [ang, len, p] of [
        [2.95, 6.6, LF],
        [2.2, 6, LT],
        [1.35, 5.4, LF],
        [0.5, 6.2, LT],
        [-0.25, 6.4, LF],
        [-2.7, 5.4, LT],
      ])
        leaf(c, tx, ty, ang, len, 2.8, p);
      tube(c, rod([tx, ty, 0.9], [tx + 1.4, ty - 5, 0.8], 8), LF);
    });

    // a bunch of grapes, a vine leaf behind it and a tendril
    let d = 0;
    thing(
      'grapes',
      (c) => {
        for (const [a, len, wid] of [
          [Math.PI, 7, 5.4],
          [-2.45, 6.4, 5],
          [2.55, 6, 4.6],
        ])
          leaf(c, 9.4, 8, a, len, wid, LF);
        tube(
          c,
          [
            [15.4, 8, 1.0],
            [15.8, 5.6, 0.9],
            [17.2, 3.2, 0.8],
          ],
          STEM,
        );
        const back = [
            [12, 11.6],
            [17, 11.6],
            [21.6, 12.2],
            [7.6, 12.8],
            [14.6, 15.6],
            [19.6, 16],
            [10, 16.4],
            [12.4, 20.2],
            [17, 20.2],
          ],
          front = [
            [10, 9.6],
            [15, 9.4],
            [20, 9.8],
            [7.6, 13.4],
            [12.6, 13.4],
            [17.6, 13.4],
            [22.2, 13.8],
            [10.2, 17.2],
            [15.2, 17.2],
            [20, 17.4],
            [12.6, 21],
            [17.4, 21],
            [15, 24.4],
          ];
        for (const [x, y] of back) egg(c, x, y, 2.6, 2.6, deep(GRP));
        for (const [x, y] of front) {
          egg(c, x, y, 2.8, 2.8, GRP);
          sep(c, (px, py) => Math.hypot(px - x, py - y) <= 2.8);
          dots(c, `${Math.round(x - 1)},${Math.round(y - 1)}`, PU.hi);
        }
        d = drop(c);
      },
      { after: (c) => curl(c, 22.4, 4.6 + d, 2.2, 1.2, Math.PI, 1, LF.l) },
    );

    // a hand of three bananas on one crown
    thing('banana', (c) => {
      const one = (a, b, e, w) => {
        const pts = bez(a, b, e, 20).map(([x, y], i, all) => [x, y, 0.75 + w * Math.sin((Math.PI * i) / (all.length - 1)) ** 0.55]);
        swell(c, pts, (k) => (k > 0.95 ? CO.dd : k > 0.91 ? CO.d : k < 0.1 ? LT : YL));
        return inSwell(pts);
      };
      one([21.6, 7.6], [12, 15.6], [3.2, 9.4], 2.5);
      sep(c, one([22.2, 8.6], [13.6, 21.4], [3.8, 16.8], 2.6));
      sep(c, one([22.8, 9.4], [16, 26.6], [7.6, 23.6], 2.7));
      dots(c, '9,12 14,17 8,19 17,22 12,23 11,13', YL.d);
      tube(
        c,
        [
          [22.4, 8.4, 1.7],
          [24.4, 5.6, 1.4],
          [25.2, 3.4, 1.2],
        ],
        STK,
      );
    });

    // half a watermelon, its cut face up: red flesh with black pips, its rind striped from end to end
    thing('melon', (c) => {
      const cx = 14.5,
        cy = 12.4,
        RX = 12.4,
        FY = 6.3,
        HY = 13.6;
      each(c, (x, y) => {
        const u = (x - cx) / RX;
        if (Math.abs(u) > 1) return;
        const w = (y - cy) / FY,
          f = u * u + w * w;
        if (f <= 1) {
          const rr = Math.sqrt(f);
          return c.set(
            x,
            y,
            rr > 0.94 ? (y < cy ? WMD.l : WMD.m) : rr > 0.85 ? (u + w < 0 ? WRN.hi : WRN.l) : (x * 7 + y * 13) % 17 === 0 ? WMF.hi : u + w < -0.55 ? WMF.l : u + w > 0.75 ? WMF.d : WMF.m,
          );
        }
        if (y > cy && ((y - cy) / HY) ** 2 + u * u <= 1) {
          const v = (y - cy) / (HY * Math.sqrt(1 - u * u)),
            dark = (v * 4.4 + 0.1 * Math.sin(u * 11) + 10) % 1 < 0.42;
          c.set(x, y, toneOf(dark ? WMD : WML, litAt(u * 0.9, 0.2 + v * 0.75)));
        }
      });
      for (const [k, n, rr] of [
        [0, 10, 0.56],
        [0.3, 5, 0.27],
      ])
        for (let i = 0; i < n; i++) {
          const ph = k + 0.35 + (i * Math.PI * 2) / n,
            sx = Math.round(cx + rr * RX * Math.cos(ph)),
            sy = Math.round(cy + rr * FY * Math.sin(ph));
          c.set(sx, sy, DK.dd);
          c.set(sx + 1, sy, DK.d);
        }
    });
  }

  /* ---------- drink ---------- */
  {
    // a wooden tankard of ale bound with iron hoops, its head of foam running over
    thing('mug', (c) => {
      const cx = 12.4,
        y0 = 9.6,
        y1 = 25.4,
        half = (y) => 7.8 + (y - y0) * 0.035,
        handle = (x, y) => rbox(19.6, 11.4, 26.4, 22.6, 3)(x, y) && !rbox(19.6, 13.8, 24, 20.2, 1.6)(x, y) && x > 19;
      each(c, (x, y) => {
        if (!handle(x, y)) return;
        c.set(x, y, y >= 16.4 && y <= 17.6 && x > 23 ? HOOP.m : y < 13.8 ? (y < 12.4 ? OAK.l : OAK.m) : x > 24 ? OAK.d : y > 20.2 ? OAK.d : OAK.m);
      });
      upright(c, cx, y0, y1, half, (x, y, u) => ((u * 5.2 + 0.5) % 1 < 0.13 ? deep(OAK) : OAK));
      for (const [a, b] of [
        [11.4, 12.6],
        [21.6, 22.8],
      ]) {
        upright(c, cx, a, b, (y) => half(y) + 0.3, HOOP);
        for (const u of [0.26, 0.6, 0.86]) c.set(Math.round(cx - half(a) + u * 2 * half(a)), Math.round(a + 0.6), HOOP.hi);
      }
      const head = [
        [8.2, 8.6, 3.2, 2.6],
        [12.6, 7.4, 3.8, 3.2],
        [16.8, 8.4, 3.2, 2.6],
        [10, 10, 3.4, 2.0],
        [15, 10.2, 3.2, 1.9],
        [19.2, 9.8, 1.8, 1.6],
        [5.6, 9.8, 1.6, 1.4],
      ];
      lumps(c, head, FOAM);
      c.rect(7, 10, 8, 13, FOAM.l);
      dots(c, '7,14', FOAM.m);
      dots(c, '8,14 8,13', FOAM.d);
      c.rect(15, 10, 16, 12, FOAM.l);
      dots(c, '16,12 15,13', FOAM.m);
      dots(c, '11,6 14,8 17,7 9,9', FOAM.m);
      sep(c, (x, y) => head.some(([hx, hy, rx, ry]) => ov(hx, hy, rx, ry)(x, y)) || (x >= 7 && x <= 8 && y >= 10 && y <= 14) || (x >= 15 && x <= 16 && y >= 10 && y <= 13));
    });

    // a bottle of red wine: dark glass, a red foil capsule, a plain cream label with a bunch of grapes on it; a glass
    thing('wine', (c) => {
      const bx = 9.6,
        bhalf = profile([
          [2.6, 1.7],
          [8.2, 1.7],
          [10.4, 3.4],
          [12.6, 4.6],
          [26.4, 4.6],
        ]);
      upright(c, bx, 2.6, 26.4, bhalf, (x, y) => (y < 7.4 ? CAPS : y >= 15.6 && y <= 22.4 ? LBL : BTL));
      c.row(7, 8, 11, CAPS.d);
      c.row(16, 6, 13, CAPS.m);
      c.row(17, 6, 13, CAPS.d);
      dots(c, '9,19 11,19 10,20 9,21 11,21 10,22', PU.m);
      dots(c, '10,19', PU.l);
      dots(c, '10,18', LF.m);
      // the glass: red wine in its bowl, the empty glass above it, its stem and foot
      const gx = 20.6,
        ghalf = profile([
          [9.6, 4.0],
          [12.6, 4.5],
          [15.4, 4.2],
          [17.6, 3.0],
          [19.2, 1.2],
        ]);
      upright(c, gx, 9.6, 19.2, ghalf, (x, y) => (y >= 13.6 ? WN : GL));
      each(c, (x, y) => y >= 13 && y <= 14 && Math.abs(x - gx) <= ghalf(y) - 0.4 && c.set(x, y, x < gx - 1 ? WN.hi : WN.l));
      c.row(9, 17, 24, GL.hi);
      c.rect(20, 19, 21, 24, GL.m);
      c.col(20, 19, 24, GL.l);
      each(c, (x, y) => ov(gx, 25.4, 4.2, 1.2)(x, y) && c.set(x, y, y < 25.4 ? GL.l : GL.m));
    });
  }

  return done();
};
