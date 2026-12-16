/* Adventure & holidays, part 1 — pirates (a flag, a spyglass, a bottle with a letter in it, a cutlass, a map), the
 * west (a sheriff's star, a horseshoe, a poster, a tumbleweed, a lasso, a boot, dynamite, a skull, a nugget), space
 * (a saucer, four planets, a satellite, a station, a rock, a ray gun, a helmet, a rover, a shuttle, a comet) and
 * spies (binoculars, a radio, a fingerprint, a file, footprints), drawn again finer than the stage's pixels (see
 * _kit.js). Every thing is an old 16 x 16 icon: one picture each. The helpers are the ones of meals-3 and play-3. */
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


  const IR = T('#8a8a98', '#62626e', '#4a4a55', '#34343e', '#24242c'), // cast iron
    RW = T('#e8b888', '#c48c5c', '#a06c44', '#784e32', '#523422'), // reddish wood
    PA = T('#fbf0d0', '#f0dcaa', '#dcc088', '#b89a68', '#8a7050'), // parchment
    SG = T('#e8f6f0', '#bfe2d6', '#94c4b4', '#6c9a8c', '#4c7066'), // sea glass
    PG = T('#f0f4dc', '#dce4bc', '#c4cc9c', '#a0a87c', '#7c8460'), // paper seen through green glass
    MR = T('#f0a07a', '#d0663e', '#ac4a2e', '#7e3424', '#56241c'), // the dust of a red planet
    IC = T('#e8f8fc', '#bce4f0', '#8cc4dc', '#6098b8', '#406c8c'), // ice, the clouds of an ice giant
    OC = T('#8cc4ec', '#4c8cc8', '#30689e', '#244c78', '#1a3454'), // ocean
    RK = T('#b4aca4', '#8c847c', '#6c645e', '#4e4844', '#36322f'), // a rock in space
    VS = T('#fff0a0', '#e0b048', '#a87c2c', '#6c4c20', '#3c2a14'), // a gold visor
    HN = T('#f4ecd8', '#d8ccb0', '#b4a68a', '#8a7c66', '#5e5446'), // old horn
    MUD = T('#b08a68', '#8c6a4c', '#6c5038', '#4e3a2a', '#36281e'), // wet mud
    TW = T('#e0c89c', '#c0a274', '#9c8058', '#78603f', '#54432d'); // dry twigs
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

  /* ---------- pirates ---------- */
  {
    thing(
      'pirate-flag',
      (c) => {
        // the pole, and a brass ball on top
        c.rect(3, 4, 4, 27, RW.m);
        c.col(3, 4, 27, RW.l);
        c.col(4, 4, 27, RW.d);
        c.rect(3, 2, 4, 3, GD.m);
        c.set(3, 2, GD.hi);
        c.set(4, 3, GD.d);
        // the black cloth, waving, a skull over crossed bones on it
        const bones = (u, v) => {
          for (const [ax, ay, bx, by] of [[5, 6.8, 17, 12], [17, 6.8, 5, 12]]) {
            if (seg(u, v, ax, ay, bx, by) < 0.72) return true;
            const nx = (ay - by) / 13.1,
              ny = (bx - ax) / 13.1;
            for (const [ex, ey] of [[ax, ay], [bx, by]]) for (const k of [-0.95, 0.95]) if (Math.hypot(u - ex - k * nx, v - ey - k * ny) < 0.9) return true;
          }
          return false;
        };
        for (let x = 5; x <= 26; x++) {
          const u = x - 5,
            dy = Math.round(1.3 * Math.sin(u * 0.38)),
            fold = Math.cos(u * 0.38);
          for (let v = 0; v <= 13; v++) {
            if ((u === 21 && [2, 3, 8, 11].includes(v)) || (u === 20 && [3, 8].includes(v))) continue; // the fly end, worn ragged
            let col = v === 0 || fold > 0.45 ? DK.m : fold < -0.45 ? DK.dd : DK.d;
            if (bones(u, v)) col = v > 10 ? CW.m : CW.l;
            if (ov(11, 3.4, 3.6, 3)(u, v) || (u >= 9 && u <= 13 && v >= 5 && v <= 7)) col = u < 10 || v < 2 ? CW.hi : u > 12 ? CW.m : CW.l;
            if ((u === 9 || u === 10 || u === 12 || u === 13) && (v === 3 || v === 4)) col = DK.dd; // its eyes
            if (u === 11 && v === 5) col = DK.d; // its nose
            if (v === 7 && (u === 10 || u === 12)) col = DK.d; // between its teeth
            c.set(x, 4 + v + dy, col);
          }
        }
      },
      { back: false },
    );

    icon('spyglass', (c) => {
      const at = (t) => [5 + t * 19, 25 - t * 19], // along the glass, from the eyepiece (0) to the far end (1)
        sec = (t0, t1, r, p) => tube(c, rod([...at(t0), r], [...at(t1), r], 10), p);
      sec(0, 0.14, 1.2, GD); // the eyepiece and the two brass draws
      sec(0.12, 0.33, 1.6, GD);
      sec(0.31, 0.52, 2, GD);
      sec(0.5, 0.9, 2.6, CO); // the body, bound in leather
      sec(0.88, 1, 2.9, GD); // the hood over the lens
      for (const [t, r] of [[0.33, 1.9], [0.52, 2.3], [0.505, 2.9]]) sec(t - 0.012, t + 0.012, r, GD); // rims
      for (let t = 0.56; t <= 0.85; t += 0.058) {
        const [x, y] = at(t);
        c.set(Math.round(x - 0.9), Math.round(y - 0.9), CO.l); // stitches down the leather
      }
    });

    icon('message-in-bottle', (c) => {
      const B = [7.4, 21.5],
        d = [0.858, -0.515],
        n = [0.515, 0.858],
        at = (t, o = 0) => [B[0] + d[0] * t + n[0] * o, B[1] + d[1] * t + n[1] * o];
      tube(c, [...rod([...at(0.6), 4.4], [...at(10.8), 4.4], 12), ...rod([...at(10.8), 4.4], [...at(13.4), 1.8], 4), ...rod([...at(13.4), 1.8], [...at(16.6), 1.8], 4)], SG);
      tube(c, rod([...at(16.4), 2.2], [...at(17.2), 2.2], 2), SG); // its lip
      tube(c, rod([...at(17.2), 1.5], [...at(19.4), 1.5], 4), WD); // the cork
      // the letter inside, rolled and tied, seen through the glass
      tube(c, rod([...at(1.8, 1), 2], [...at(9.6, 1), 2], 10), PG);
      tube(c, rod([...at(5.4, 1), 2.2], [...at(6.1, 1), 2.2], 2), RC);
      for (let t = 1.5; t <= 9.6; t += 0.5) {
        const [x, y] = at(t, -3.1);
        c.set(Math.round(x), Math.round(y), SG.hi); // light along the glass
      }
    });

    icon('cutlass', (c) => {
      tube(c, bez([9.6, 20.6, 1.8], [20.8, 15.2, 2.4], [26, 3.4, 0.6], 30), { l: ST.hi, m: ST.l, d: ST.m, dd: ST.d }); // the blade, curved, broad towards its point
      const grip = rod([8.8, 21.6, 1.3], [5.8, 24.8, 1.3], 8);
      tube(c, grip, CO); // the grip, bound with cord
      each(c, (x, y) => tubeAt(grip, x, y).q <= 1 && (x - y + 99) % 3 === 0 && c.set(x, y, step(CO, c.get(x, y))));
      tube(c, bez([11.6, 22.6, 0.8], [10.2, 27.2, 0.8], [5.4, 26, 0.8], 16), GD); // the brass bow over the knuckles
      form(c, rot(ov(10.2, 20.6, 3.6, 1.7), 10.2, 20.6, 1.12), GD, -0.2); // the shell of the guard
      form(c, ov(5.2, 25.4, 1.4, 1.4), GD); // the pommel
    });

    icon('treasure-map-x', (c) => {
      // the sheet between its two rolled ends, its edges a little torn
      for (let y = 6; y <= 24; y++) {
        const l = 5 + ((y * 7) % 5 === 0 ? 1 : 0),
          r = 24 - ((y * 3) % 7 === 0 ? 1 : 0);
        for (let x = l; x <= r; x++) c.set(x, y, x === l ? PA.hi : x === r ? PA.m : (x * 7 + y * 13) % 17 === 0 ? PA.m : PA.l);
      }
      lying(c, 4, 25, 3, 6, PA);
      lying(c, 4, 25, 24, 27, PA);
      // an island ringed in ink, a palm and a hill on it
      const isle = any(ov(14, 15.6, 7, 4.6), ov(9.4, 13, 3.2, 2.6), ov(19, 18.4, 3.4, 2.4));
      each(c, (x, y) => isle(x, y) && c.set(x, y, !isle(x - 1, y) || !isle(x + 1, y) || !isle(x, y - 1) || !isle(x, y + 1) ? CO.d : x + y < 27 ? LT.l : LT.m));
      c.col(9, 12, 13, CO.m); // the palm
      dots(c, '8,11 10,11 9,11', LT.d);
      dots(c, '10,17 11,16 12,17', CO.m); // a hill
      // the cross where it lies buried
      c.line(15, 13, 19, 17, RC.d);
      c.line(19, 13, 15, 17, RC.d);
      c.line(16, 13, 19, 16, RC.m);
      c.line(18, 13, 15, 16, RC.m);
      // waves on the sea, a compass in a corner
      dots(c, '7,9 8,8 9,9 16,22 17,21 18,22 6,20 7,19 8,20', CO.m);
      dots(c, '20,9 22,9 21,10', CO.m);
      c.set(21, 8, RC.d);
      c.set(21, 9, CO.dd);
    });
  }

  /* ---------- the west ---------- */
  {
    icon('sheriff-star', (c) => {
      const cx = 14.5,
        cy = 15.5,
        R1 = 9.6,
        R0 = 5.8,
        pts = [];
      for (let k = 0; k < 12; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 6,
          r = k % 2 ? R0 : R1;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      const star = inPoly(pts);
      each(c, (x, y) => {
        if (!star(x, y)) return;
        const a = Math.atan2(y - cy, x - cx),
          k = Math.round((a + Math.PI / 2) / (Math.PI / 3)),
          ta = -Math.PI / 2 + (k * Math.PI) / 3, // the point this pixel is on
          side = Math.sin(a - ta), // and which half of it
          na = ta + (Math.sign(side) * Math.PI) / 2,
          l = -(Math.cos(na) * 0.7 + Math.sin(na) * 0.7);
        c.set(x, y, Math.abs(side) < 0.07 ? GD.hi : l > 0.2 ? GD.l : l > -0.2 ? GD.m : GD.d);
      });
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 3;
        form(c, ov(cx + Math.cos(a) * (R1 + 0.6), cy + Math.sin(a) * (R1 + 0.6), 1.5, 1.5), GD, -0.2); // a ball on each point
      }
      form(c, ov(cx, cy, 3.6, 3.6), GD, -0.1); // the boss in the middle, a ring round it
      each(c, (x, y) => ov(cx, cy, 3.6, 3.6)(x, y) && !ov(cx, cy, 2.6, 2.6)(x, y) && c.set(x, y, x + y < cx + cy ? GD.hi : GD.d));
    });

    icon('horseshoe', (c) => {
      const cx = 14.5,
        cy = 14,
        shoe = (x, y) => {
          if (y < 4) return false;
          if (y >= cy) return ov(cx, cy, 11, 12.6)(x, y) && !ov(cx, cy, 6.4, 7.8)(x, y);
          const d = Math.abs(x - cx);
          return d <= 11 - (cy - y) * 0.12 && d >= 6.4 - (cy - y) * 0.05;
        };
      form(c, shoe, IR, -0.1);
      // the groove along it, and the nail holes in the groove
      each(c, (x, y) => {
        if (!shoe(x, y) || y < 5) return;
        const mid = y >= cy ? Math.abs(Math.hypot((x - cx) / 8.7, (y - cy) / 10.2) - 1) * 9 : Math.abs(Math.abs(x - cx) - 8.6);
        if (mid < 0.5) c.set(x, y, IR.d);
      });
      for (const th of [0.55, 1.1, 1.6]) for (const s of [-1, 1]) c.col(Math.round(cx + s * 8.7 * Math.sin(th)), Math.round(cy + 10.2 * Math.cos(th)) - 1, Math.round(cy + 10.2 * Math.cos(th)), IR.dd);
      for (const s of [-1, 1]) c.col(Math.round(cx + s * 8.6), 8, 9, IR.dd);
      c.row(4, 5, 8, IR.hi); // the heels catch the light
      c.row(4, 21, 24, IR.l);
    });

    icon('wanted-poster', (c) => {
      // the paper, nailed up, one corner torn away
      for (let y = 3; y <= 27; y++)
        for (let x = 5; x <= 24; x++) {
          if (x + y > 47) continue;
          c.set(x, y, x + y === 47 ? PA.d : x === 5 || y === 3 ? PA.hi : x === 24 || y === 27 ? PA.m : (x * 11 + y * 7) % 19 === 0 ? PA.m : PA.l);
        }
      c.set(14, 4, ST.m); // the nail
      c.set(15, 4, ST.dd);
      c.rect(7, 6, 22, 8, CO.d); // a heading in heavy ink
      c.row(6, 7, 22, CO.m);
      // the likeness, framed: a hat, a hard look, a scarf over the mouth
      c.rect(8, 10, 21, 20, CO.m);
      c.rect(9, 11, 20, 19, PA.m);
      form(c, ov(14.5, 16.4, 3.4, 3.2), CO, -0.2);
      c.rect(11, 11, 18, 13, CO.dd);
      c.row(14, 9, 20, CO.dd);
      c.row(11, 12, 17, CO.d);
      c.set(13, 16, DK.dd);
      c.set(16, 16, DK.dd);
      c.row(15, 12, 14, CO.dd); // the brows, drawn down
      c.row(15, 15, 17, CO.dd);
      c.rect(11, 18, 18, 19, CO.d);
      c.row(18, 11, 18, CO.m);
      // the reward: a sack of gold, coins spilt beside it
      form(c, ov(14.5, 24.2, 3.4, 2.6), WD, -0.1);
      c.rect(13, 21, 16, 21, WD.d);
      c.rect(9, 25, 10, 25, GD.m);
      c.set(9, 25, GD.hi);
      c.rect(19, 25, 20, 26, GD.m);
      c.set(19, 25, GD.hi);
    });

    icon('tumbleweed', (c) => {
      // a ball woven of dry twigs: each twig runs round the ball, those on the far side seen dark through the gaps
      const r = rng(11),
        cx = 14.5,
        cy = 15.4,
        R = 10.6,
        twigs = Array.from({ length: 9 }, () => {
          const z = 0.35 + r() * 0.6,
            t = r() * Math.PI * 2,
            s = Math.sqrt(1 - z * z);
          return [s * Math.cos(t), s * Math.sin(t), z * (r() < 0.5 ? 1 : -1), (r() - 0.5) * 1.1];
        });
      each(c, (x, y) => {
        const nx = (x - cx) / R,
          ny = (y - cy) / R,
          q = nx * nx + ny * ny;
        if (q > 1) return;
        const nz = Math.sqrt(1 - q);
        let col = (x + y) % 2 ? CO.dd : DK.dd;
        for (const [ax, ay, az, k] of twigs) if (Math.abs(ax * nx + ay * ny - az * nz - k) < 0.055) col = (x * 3 + y) % 4 ? CO.d : CO.m; // far twigs
        for (const [ax, ay, az, k] of twigs) if (Math.abs(ax * nx + ay * ny + az * nz - k) < 0.055) col = toneOf(TW, litAt(nx, ny)); // near twigs
        c.set(x, y, col);
      });
      for (const [a, len] of [[0.3, 2], [1.25, 1.5], [2.5, 2.5], [3.4, 1.5], [4.3, 2], [5.5, 2.5]]) {
        for (let d = R - 0.4; d <= R + len; d += 0.5) {
          const x = Math.round(cx + Math.cos(a) * d),
            y = Math.round(cy + Math.sin(a) * d);
          if (x >= 2 && x <= 27 && y >= 2 && !c.get(x, y)) c.set(x, y, a > 3.2 && a < 6 ? TW.l : TW.d); // twigs poking out
        }
      }
    });

    icon('lasso', (c) => {
      const rope = (x, y, k) => [WD.d, WD.l, WD.m][(((x + y + k) % 3) + 3) % 3],
        ring = (cx, cy, rx, ry, w) => (x, y) => ov(cx, cy, rx, ry)(x, y) && !ov(cx, cy, rx - w, ry - w * 0.8)(x, y);
      const noose = ring(19, 8.6, 5.2, 6, 1.8); // the noose, standing up behind the coil
      each(c, (x, y) => noose(x, y) && c.set(x, y, rope(x, y, 1)));
      for (const [cy, k] of [[19, 0], [17, 1], [15, 2]]) {
        const turn = ring(14, cy, 10.6, 4.2, 1.9); // the coil: three turns lying one on another
        each(c, (x, y) => turn(x, y) && c.set(x, y, y > cy ? rope(x, y, k) : step(WD, rope(x, y, k), 1)));
      }
      form(c, ov(16.4, 14.4, 1.6, 1.3), WD, -0.2); // the knot where the noose runs
      tube(c, rod([23.8, 18.4, 1], [26, 24.6, 1], 8), WD); // the loose end, frayed
      dots(c, '25,26 26,26 27,25', WD.l);
    });

    icon('cowboy-boot', (c) => {
      const boot = inPoly([[8.6, 4], [18.6, 4], [17.8, 15], [20, 18], [24.4, 20.6], [27, 22.8], [27, 24.4], [25, 25.6], [15, 25.6], [13, 24.4], [9, 24], [8.4, 18], [8.5, 9]]);
      form(c, boot, CO, -0.15);
      // stitching up the shaft, the straps to pull it on
      const st = bez([10.6, 6, 0], [13.6, 16, 0], [16.6, 6, 0], 14);
      for (const [x, y] of st) c.set(Math.round(x), Math.round(y), CR.m);
      c.line(12, 5, 14.5, 12, CR.d);
      c.line(17, 5, 14.5, 12, CR.d);
      c.rect(9, 2, 10, 3, CO.d);
      c.rect(17, 2, 18, 3, CO.dd);
      c.row(4, 9, 18, CO.l);
      // the sole and the stacked heel
      c.rect(15, 26, 26, 27, DK.m);
      c.row(26, 15, 26, DK.l);
      c.set(27, 25, DK.m);
      each(c, (x, y) => inPoly([[8.2, 23.6], [12.8, 23.6], [12.2, 27.6], [8.8, 27.6]])(x, y) && c.set(x, y, y % 2 ? CO.d : CO.dd));
      // the spur: its strap, its shank, a wheel of points behind the heel
      c.line(8, 21, 13, 22, DK.m);
      c.row(22, 6, 7, ST.m);
      dots(c, '2,20 4,20 6,20 3,21 4,21 5,21 2,22 3,22 5,22 6,22 3,23 4,23 5,23 2,24 4,24 6,24', ST.m);
      dots(c, '3,21 4,20 2,22', ST.l);
      c.set(4, 22, ST.hi);
    });

    thing(
      'dynamite',
      (c) => {
        const stick = (cx, y0, y1, far) => {
          upright(c, cx, y0 + 1, y1, () => 2.6, far ? deep(RC) : RC);
          form(c, ov(cx, y0 + 0.6, 2.6, 1), far ? flat(CR.d) : { l: CR.hi, m: CR.l, d: CR.m, dd: CR.d }); // the paper at its end
          c.set(Math.round(cx), Math.round(y0 + 0.6), CR.dd);
        };
        stick(11.8, 9, 25, true);
        stick(17.2, 9, 25, true);
        stick(9, 11, 27, false);
        stick(14.5, 10.4, 27, false);
        stick(20, 11, 27, false);
        for (const y of [15, 22])
          for (let x = 7; x <= 22; x++) {
            const [a, b] = x <= 11 ? [7, 11] : x <= 17 ? [12, 17] : [18, 22],
              u = (x - a) / (b - a);
            c.set(x, y, u < 0.3 ? DK.l : u < 0.75 ? DK.m : DK.d); // two bands of black tape
            c.set(x, y + 1, u < 0.3 ? DK.m : u < 0.75 ? DK.d : DK.dd);
          }
      },
      {
        settle: false,
        after: (c) => {
          thread(c, [[14.5, 9.4], [15, 7], [16.6, 5.4], [19, 4.4], [20, 3.6]], ST.m, ST.d); // the fuse
          dots(c, '21,2 20,3 22,3 21,4', YL.l); // and its spark
          dots(c, '21,1 19,3 23,3 21,5', OR.l);
          dots(c, '19,1 23,1 23,5', YL.m);
          c.set(21, 3, CW.hi);
        },
      },
    );

    icon('cow-skull', (c) => {
      // the horns, curving out and up to their points
      tube(c, bez([10.8, 9.2, 1.9], [3.6, 10.2, 1.5], [3.4, 3.4, 0.5], 20), (t) => (t > 0.55 ? HN : CR));
      tube(c, bez([18.2, 9.2, 1.9], [25.4, 10.2, 1.5], [25.6, 3.4, 0.5], 20), (t) => (t > 0.55 ? HN : CR));
      // the skull: a broad brow, a long face down to the muzzle
      const skull = any(ov(14.5, 9.6, 6.4, 3.6), inPoly([[8.4, 9.4], [20.6, 9.4], [18.8, 17.5], [17.6, 24.2], [16.2, 26.2], [12.8, 26.2], [11.4, 24.2], [10.2, 17.5]]));
      form(c, skull, CR, -0.2);
      c.row(7, 11, 17, CR.hi);
      // deep sockets for the eyes, the hollow of the nose, cracks in the bone
      form(c, rot(ov(11.2, 13, 1.7, 2.3), 11.2, 13, 0.4), flat(CO.dd));
      form(c, rot(ov(17.8, 13, 1.7, 2.3), 17.8, 13, -0.4), flat(CO.dd));
      each(c, (x, y) => inPoly([[13, 19], [16, 19], [15.3, 22.8], [14.5, 23.6], [13.7, 22.8]])(x, y) && c.set(x, y, CO.dd));
      c.line(14, 6, 15, 9, CR.d);
      c.line(15, 9, 14, 11, CR.d);
      c.line(18, 17, 17, 20, CR.d);
      dots(c, '13,25 16,25', CR.d);
    });

    icon('gold-nugget', (c) => {
      const L = [[13.4, 19.4, 7.2, 5.4], [9.4, 16.2, 4.4, 4], [17.6, 15.4, 5, 4.4], [21.2, 20.2, 4.2, 3.8], [7.4, 21.2, 4, 3.4], [13.8, 13.4, 3.6, 3], [16.4, 22.6, 4.4, 2.6]];
      lumps(c, L, GD);
      pores(c, (x, y) => L.some(([a, b, rx, ry]) => ov(a, b, rx, ry)(x, y)), GD, 3, 7, 13); // pits in it
      dots(c, '19,22 20,22 21,23', CW.l); // a vein of white stone
      lumps(c, [[4.6, 25.2, 1.9, 1.6]], GD); // two small nuggets beside it
      lumps(c, [[25, 25.5, 1.7, 1.4]], GD);
    });
  }

  /* ---------- space ---------- */
  {
    icon('ufo', (c) => {
      tube(c, rod([9.6, 17.4, 0.9], [5.6, 24.4, 0.9], 10), ST); // a leg at each side
      tube(c, rod([19.4, 17.4, 0.9], [23.4, 24.4, 0.9], 10), ST);
      form(c, ov(5.6, 25, 2.2, 0.9), ST);
      form(c, ov(23.4, 25, 2.2, 0.9), ST);
      egg(c, 14.5, 17.6, 8.8, 2.8, deep(TN)); // the underside, a hatch glowing in it
      each(c, (x, y) => ov(14.5, 18.8, 3.2, 1)(x, y) && c.set(x, y, y < 19 ? LT.hi : LT.l));
      tube(c, rod([14.5, 19.6, 1], [14.5, 25.6, 1], 8), ST); // the leg that comes towards us
      form(c, ov(14.5, 26.4, 2.6, 1), ST);
      egg(c, 14.5, 14.8, 12.6, 3.6, TN); // the saucer
      for (const [k, th] of [0.4, 0.9, 1.35, 1.8, 2.25, 2.75].entries()) {
        const x = Math.round(14.5 + 11 * Math.cos(th)),
          y = Math.round(14.8 + 2.3 * Math.sin(th));
        c.set(x, y, [RC.l, YL.l, LT.l][k % 3]); // lights round its rim
      }
      // the dome, and someone looking out of it
      egg(c, 14.5, 12.6, 6.2, 5.8, GL, (x, y) => y <= 12);
      form(c, ov(14.5, 10.8, 2.4, 2.6), LT, -0.1);
      dots(c, '13,10 16,10', DK.dd);
      dots(c, '13,11 16,11', DK.d);
      dots(c, '10,10 10,9 11,8 12,7', GL.hi); // light on the glass
      c.col(14, 5, 6, ST.m);
      c.set(14, 4, RC.l);
    });

    icon('planet-earth', (c) => {
      const lands = [[-0.5, -0.32, 0.8, 0.44], [0.4, 0.2, 0.9, 0.36], [0.12, 0.68, 0.72, 0.24], [0.74, -0.52, 0.42, 0.3], [-0.66, 0.44, 0.6, 0.17]].map(([x, y, z, r]) => {
          const n = Math.hypot(x, y, z);
          return [x / n, y / n, z / n, r];
        }),
        wob = (px, py, pz) => 0.08 * Math.sin(9 * px + 4 * py) + 0.06 * Math.sin(7 * pz - 8 * py + 1) + 0.05 * Math.sin(13 * px - 11 * pz);
      ball(c, 14.5, 15, 12.4, (px, py, pz) => {
        if (Math.abs(py) > 0.92 + 0.03 * Math.sin(px * 11)) return CW; // ice at the poles
        if (Math.sin(7 * py + 2.2 * Math.sin(3 * px + 2 * pz)) > 0.988) return CW; // wisps of cloud
        for (const [x, y, z, r] of lands) {
          const d = Math.hypot(px - x, py - y, pz - z);
          if (d < r + wob(px, py, pz)) return Math.abs(py) < 0.34 && d < r * 0.6 && Math.sin(6 * px + 5 * pz) > 0 ? SP : LT; // land, its deserts
        }
        return OC;
      });
      each(c, (x, y) => ov(14.5, 15, 12.4, 12.4)(x, y) && !ov(14.5, 15, 11.4, 11.4)(x, y) && x + y < 26 && c.set(x, y, GL.l)); // the air, lit at its edge
    });

    icon('planet-ringed', (c) => {
      const cx = 14.5,
        cy = 15.5,
        R = 7.4,
        a = -0.32,
        ca = Math.cos(a),
        sa = Math.sin(a),
        tl = 0.5;
      const ring = (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          u = dx * ca + dy * sa,
          v = -dx * sa + dy * ca,
          r = Math.hypot(u, v / Math.sin(tl)) / 12.9;
        return r <= 1 && r >= 0.76 ? { r, u, v } : null;
      };
      const ringCol = (g, far) => (far ? deep(GL) : GL)[g.r > 0.95 ? 'm' : g.r > 0.87 ? 'l' : g.r > 0.84 ? 'd' : 'l'];
      each(c, (x, y) => {
        const g = ring(x, y);
        if (g && g.v < 0) c.set(x, y, ringCol(g, true)); // the far half, behind the planet
      });
      ball(c, cx, cy, R, (px, py, pz, nx, ny) => {
        const Y = -nx * sa + ny * ca,
          X = nx * ca + ny * sa,
          Z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)),
          lat = -Y * Math.cos(tl) + Z * Math.sin(tl),
          b = Math.floor((lat + 1) * 3.5 + 0.2 * Math.sin(X * 7));
        return [SP, OR, SP, OR, WD, OR, SP][Math.max(0, Math.min(6, b))];
      });
      each(c, (x, y) => {
        const g = ring(x, y),
          above = ring(x, y - 1);
        if (g && g.v >= 0) c.set(x, y, ringCol(g)); // the near half, over the planet
        else if (above && above.v >= 0 && Math.hypot(x - cx, y - cy) < R) c.set(x, y, step(OR, c.get(x, y), 2)); // and its shadow on it
      });
    });

    icon('planet-red', (c) => {
      const crater = [[0.3, -0.2, 0.93, 0.2], [-0.38, 0.3, 0.87, 0.16], [0.12, 0.46, 0.88, 0.12], [-0.12, -0.5, 0.86, 0.11], [0.6, 0.3, 0.74, 0.13]].map(([x, y, z, s]) => {
        const n = Math.hypot(x, y, z);
        return [x / n, y / n, z / n, s];
      });
      ball(
        c,
        14.5,
        16.2,
        10.8,
        (px, py, pz) => {
          if (py < -0.86 + 0.04 * Math.sin(px * 9)) return CW; // frost at its pole
          for (const [x, y, z, s] of crater) {
            const d = Math.hypot(px - x, py - y, pz - z);
            if (d < s) return d > s * 0.62 ? pale(MR) : deep(MR);
          }
          const n = Math.sin(4 * px + 2 * pz) + Math.sin(3 * py - 3.5 * pz + 2) + 0.6 * Math.sin(7 * px - 5 * py);
          return n > 0.75 ? deep(MR) : MR;
        },
        0.25,
        0.9,
      );
    });

    icon('planet-ice', (c) => {
      ball(
        c,
        14.5,
        15.6,
        11.4,
        (px, py, pz, nx, ny) => {
          if (((nx - 0.3) / 0.27) ** 2 + ((ny - 0.3) / 0.13) ** 2 < 1) return deep(deep(IC)); // a storm
          if (Math.abs(Math.sin(py * 17 + px * 2.2)) > 0.975) return CW; // streaks of white cloud
          const b = Math.sin(py * 10 + 0.7 * Math.sin(px * 4 + pz * 3));
          return b > 0.45 ? pale(IC) : b < -0.6 ? deep(IC) : IC;
        },
        0.2,
        0.4,
      );
    });

    icon('satellite', (c) => {
      // the wings of cells catching the sun
      for (const x0 of [2, 21])
        for (let y = 10; y <= 18; y++)
          for (let x = x0; x <= x0 + 6; x++) {
            const fx = x - x0,
              fy = y - 10;
            c.set(x, y, fx === 0 || fy === 0 ? ST.l : fx === 6 || fy === 8 ? ST.d : fx === 3 || fy === 4 ? MBL.dd : (fx === 1 || fx === 4) && (fy === 1 || fy === 5) ? MBL.l : MBL.m);
          }
      c.row(14, 9, 10, ST.m); // the arms that hold them
      c.row(14, 19, 20, ST.d);
      // the body, wrapped in crinkled gold foil
      const r = rng(7);
      crate(
        c,
        11,
        10,
        7,
        10,
        1,
        () => {
          const q = r();
          return q < 0.18 ? GD.l : q > 0.86 ? GD.d : GD.m;
        },
        () => GD.hi,
        () => (r() < 0.2 ? GD.dd : GD.d),
      );
      // the dish on top, the antenna below
      c.col(14, 6, 8, ST.m);
      form(c, rot(ov(12.6, 5, 4.4, 1.7), 12.6, 5, -0.45), ST, -0.2);
      each(c, (x, y) => rot(ov(12.6, 5, 3.2, 0.9), 12.6, 5, -0.45)(x, y) && c.set(x, y, ST.d));
      c.set(13, 5, ST.hi);
      c.col(14, 20, 24, ST.m);
      c.set(14, 25, RC.l);
    });

    icon('space-station', (c) => {
      // four wings of cells on masts, a long truss between them
      for (const [x0, y0] of [[2, 4], [2, 18], [21, 4], [21, 18]])
        for (let y = y0; y <= y0 + 7; y++)
          for (let x = x0; x <= x0 + 6; x++) c.set(x, y, x === x0 || x === x0 + 6 || y === y0 || y === y0 + 7 ? ST.d : (x - x0) % 2 === 0 || (y - y0) % 3 === 0 ? MBL.d : MBL.m);
      c.col(5, 12, 17, ST.m);
      c.col(24, 12, 17, ST.m);
      for (let x = 2; x <= 27; x++) {
        c.set(x, 14, x % 2 ? ST.l : ST.m);
        c.set(x, 15, x % 2 ? ST.d : ST.dd);
      }
      // the modules where they live, crossed, with windows and a port to dock at
      upright(c, 14.5, 5, 25, (y) => (y < 7 || y > 23 ? 1.6 : 2.8), CW);
      lying(c, 9, 20, 12, 17, CW);
      for (const y of [9, 20]) c.row(y, 12, 17, CW.d);
      for (const x of [10, 19]) c.col(x, 12, 17, CW.d);
      dots(c, '13,7 13,10 13,19 11,13 18,13', GL.m);
      c.rect(14, 3, 15, 4, ST.m);
      c.set(14, 3, ST.l);
    });

    icon('asteroid', (c) => {
      const cx = 14.5,
        cy = 15.4,
        rad = (a) => 9.4 + 1.3 * Math.sin(3 * a + 1) + 0.8 * Math.sin(5 * a + 2) + 0.5 * Math.sin(7 * a),
        pits = [[11, 11, 2.6], [18, 17, 3.2], [10, 19, 1.8], [18, 10, 1.6], [14, 22, 1.5]];
      each(c, (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          r = rad(Math.atan2(dy, dx)),
          d = Math.hypot(dx, dy);
        if (d > r) return;
        let col = toneOf(RK, litAt(dx / (r + 0.5), dy / (r + 0.5)));
        for (const [px, py, pr] of pits) {
          const ex = x - px,
            ey = y - py;
          if (Math.hypot(ex, ey) <= pr) col = ex + ey < -pr * 0.3 ? step(RK, col, 2) : ex + ey > pr * 0.5 ? step(RK, col, -1) : step(RK, col, 1);
        }
        c.set(x, y, col);
      });
      pores(c, (x, y) => !!c.get(x, y), RK, 5, 3, 13);
    });

    icon('ray-gun', (c) => {
      // the grip, in wood, and the trigger
      const grip = inPoly([[7.4, 15], [13, 15], [11.6, 23.4], [11, 26.2], [6.6, 26.2], [6, 24]]);
      form(c, grip, RW, -0.1);
      each(c, (x, y) => grip(x, y) && y >= 18 && y <= 24 && y % 2 === 0 && x >= 7 && x <= 11 && c.set(x, y, RW.d));
      c.line(13, 16, 15, 19, ST.d);
      c.row(19, 12, 15, ST.d);
      c.col(13, 16, 17, ST.l);
      // the fins
      form(c, inPoly([[7, 10], [5, 4.6], [7.6, 4.6], [11.4, 9.6]]), ST, -0.2);
      form(c, inPoly([[6.4, 10.4], [2.6, 8.4], [2.6, 17.2], [6.4, 15]]), ST, -0.2);
      // the body, a window of light along it, a little dial
      egg(c, 12, 12.6, 7, 4.4, RC);
      c.row(14, 9, 15, LT.m);
      c.row(14, 9, 10, LT.l);
      form(c, ov(10.4, 11, 1.4, 1.4), GL);
      c.set(10, 10, RC.d);
      // the barrel, its rings, the end that glows
      tube(c, rod([17.6, 12.6, 1.4], [24.4, 12.6, 1.4], 10), ST);
      for (const x of [19.5, 21.5, 23.5]) form(c, ov(x, 12.6, 0.8, 2.6), GD);
      each(c, (x, y) => ov(25.6, 12.6, 1.6, 1.8)(x, y) && c.set(x, y, Math.hypot(x - 25.6, y - 12.6) < 0.9 ? CW.hi : LT.l));
    });

    icon('space-helmet', (c) => {
      upright(c, 14.5, 22, 27, (y) => 8.4 - (y - 22) * 0.12, ST); // the ring that locks it to the suit
      c.row(24, 7, 22, ST.dd);
      egg(c, 14.5, 13.6, 10.6, 10.6, CW, (x, y) => y <= 23);
      // the visor, gold, with light across it
      const vis = ov(14.5, 13.4, 7.8, 6.6);
      each(c, (x, y) => ov(14.5, 13.4, 8.9, 7.6)(x, y) && !vis(x, y) && c.set(x, y, x + y < 27 ? ST.l : ST.d));
      egg(c, 14.5, 13.4, 7.8, 6.6, VS);
      each(c, (x, y) => vis(x, y) && Math.abs(x - 14.5 + (y - 13.4) * 0.9 + 4) < 0.8 && c.set(x, y, VS.hi));
      each(c, (x, y) => vis(x, y) && Math.abs(x - 14.5 + (y - 13.4) * 0.9 + 1.8) < 0.4 && c.set(x, y, VS.l));
      // lamps at the sides, small lights under the chin
      for (const x of [5, 23]) {
        c.rect(x, 11, x + 1, 14, ST.m);
        c.rect(x, 12, x + 1, 13, YL.l);
      }
      dots(c, '12,21', RC.l);
      dots(c, '14,21', LT.l);
      dots(c, '16,21', YL.l);
    });

    icon('moon-rover', (c) => {
      // the mast, its dish open like an umbrella
      c.col(23, 6, 16, ST.m);
      each(c, (x, y) => ov(23, 5.4, 3.6, 1.8)(x, y) && y <= 5 && c.set(x, y, x < 22 ? ST.l : ST.m));
      c.row(5, 20, 26, ST.d);
      // two seats, a post to steer by, a camera at the front, a pallet of gear wrapped in foil behind
      for (const x of [10, 15]) {
        c.rect(x, 11, x + 1, 16, TN.m);
        c.col(x, 11, 16, TN.l);
        c.rect(x + 2, 15, x + 3, 16, TN.d);
      }
      c.col(20, 12, 16, ST.d);
      c.rect(19, 11, 21, 12, DK.m);
      c.rect(24, 13, 26, 15, DK.m);
      c.set(26, 14, GL.l);
      c.rect(3, 13, 7, 16, GD.m);
      c.row(13, 3, 7, GD.l);
      dots(c, '4,15 6,14', GD.d);
      // the deck
      c.rect(3, 17, 26, 18, ST.m);
      c.row(17, 3, 26, ST.l);
      c.row(18, 3, 26, ST.d);
      // the wheels of woven wire, their fenders
      for (const cx of [7.5, 21.6]) {
        each(c, (x, y) => ov(cx, 22.6, 5.4, 5.4)(x, y) && !ov(cx, 22.6, 4.4, 4.4)(x, y) && y <= 20 && c.set(x, y, ST.l));
        each(c, (x, y) => {
          if (!ov(cx, 22.6, 4.4, 4.4)(x, y)) return;
          const d = Math.hypot(x - cx, y - 22.6);
          c.set(x, y, d < 1.3 ? ST.l : d > 3.5 ? ((x + y) % 2 ? DK.m : DK.l) : (x + y) % 2 ? ST.d : ST.m);
        });
      }
    });

    icon('space-shuttle', (c) => {
      // the wings, a double delta, their leading edges black
      const wing = inPoly([[14.5, 8.6], [16.6, 13.6], [25.4, 22.8], [25.4, 24.6], [3.6, 24.6], [3.6, 22.8], [12.4, 13.6]]);
      each(c, (x, y) => {
        if (!wing(x, y)) return;
        const lead = x < 14.5 ? !wing(x - 1, y - 1) || !wing(x - 2, y - 1) : !wing(x + 1, y - 1) || !wing(x + 2, y - 1);
        c.set(x, y, lead && y < 23 ? DK.m : y >= 24 ? CW.d : x < 14.5 ? CW.l : CW.m);
      });
      // the body: the nose, the windows, the doors of the bay
      upright(c, 14.5, 2, 24, (y) => (y < 9 ? 2.9 * Math.sqrt(Math.max(0, (y - 1.6) / 7.4)) : 2.9), CW);
      c.row(5, 13, 16, DK.m);
      dots(c, '12,6 17,6', DK.d);
      c.col(14, 9, 20, CW.m);
      for (const y of [12, 16]) c.row(y, 12, 17, CW.m);
      // the pods for the small engines, the fin seen from above, the three bells of the main engines
      for (const x of [11, 18]) c.rect(x, 19, x, 23, CW.l);
      c.col(15, 18, 24, CW.d);
      for (const x of [12, 14, 16]) {
        c.rect(x, 25, x + 1, 27, ST.m);
        c.set(x, 25, ST.l);
        c.set(x + 1, 27, ST.dd);
      }
    });

    thing(
      'comet',
      (c) => {
        const H = [8.4, 21.6],
          D = [0.7, -0.714],
          L = 24;
        each(c, (x, y) => {
          const dx = x - H[0],
            dy = y - H[1],
            u = dx * D[0] + dy * D[1],
            w = -dx * D[1] + dy * D[0],
            d = Math.hypot(dx, dy),
            hw = 3.2 + Math.max(0, u) * 0.11;
          let I = d < 3.8 ? 1.3 - d * 0.2 : 0; // the head and the haze round it
          if (u > 0 && u < L && Math.abs(w) < hw) I = Math.max(I, (1 - u / L) * (1 - 0.8 * (w / hw) ** 2) + 0.1 * Math.cos(w * 2.3)); // the tail, streaked
          const col = I > 1.02 ? CW.hi : I > 0.84 ? CW.l : I > 0.68 ? GL.l : I > 0.52 ? GL.m : I > 0.38 ? MBL.l : I > 0.25 ? MBL.m : I > 0.13 && (x + y) % 2 ? MBL.d : null;
          if (col) c.set(x, y, col);
        });
      },
      { outline: false, shade: false },
    );
  }

  /* ---------- spies and sleuths ---------- */
  {
    icon('binoculars', (c) => {
      for (const cx of [8, 21]) {
        // each barrel, from the eyepiece at the back to the big lens at the front
        const body = any(ov(cx, 10, 3.4, 3.4), ov(cx, 19.4, 5.6, 5.6), inPoly([[cx - 3.4, 10], [cx + 3.4, 10], [cx + 5.6, 19.4], [cx - 5.6, 19.4]]));
        form(c, body, DK, -0.1);
      }
      // the bridge between them, the wheel to focus them
      c.rect(12, 9, 17, 16, DK.m);
      c.row(9, 12, 17, DK.l);
      c.row(16, 12, 17, DK.d);
      for (let x = 12; x <= 17; x++) c.col(x, 6, 8, x % 2 ? ST.d : ST.l);
      for (const cx of [8, 21])
        each(c, (x, y) => {
          const d = Math.hypot(x - cx, y - 19.4);
          if (d > 4.8) return;
          if (d > 3.8) return c.set(x, y, x - cx + y - 19.4 < 0 ? ST.l : ST.d); // the rim
          const a = Math.atan2(y - 19.4, x - cx);
          c.set(x, y, d > 2.2 && d < 3.2 && a > -2.7 && a < -1.5 ? GL.hi : x - cx + y - 19.4 > 2 ? PU.d : d < 1.6 ? MBL.d : MBL.dd); // the glass
        });
    });

    icon('walkie-talkie', (c) => {
      // the stubby aerial, the knob
      upright(c, 10, 2, 8, () => 1.2, DK);
      upright(c, 17, 5, 7, () => 1.4, ST);
      c.col(16, 5, 7, ST.d);
      c.col(18, 5, 7, ST.dd);
      // the body
      for (let y = 8; y <= 27; y++)
        for (let x = 7; x <= 22; x++) {
          if ((x === 7 || x === 22) && (y === 8 || y === 27)) continue;
          c.set(x, y, x === 7 || y === 8 ? DK.l : x === 22 ? DK.d : y === 27 ? DK.dd : DK.m);
        }
      // the screen, its bars of signal
      c.rect(10, 10, 19, 13, LT.d);
      c.rect(11, 11, 18, 12, LT.l);
      c.set(16, 12, LT.dd);
      c.col(17, 11, 12, LT.dd);
      c.set(11, 11, LT.hi);
      // three buttons
      for (const [x, p] of [[10, RC], [14, YL], [18, LT]]) {
        c.rect(x, 15, x + 1, 16, p.m);
        c.set(x, 15, p.l);
      }
      // the grille, and the button to talk on the side
      for (const y of [18, 20, 22, 24]) {
        c.row(y, 10, 19, DK.dd);
        c.row(y + 1, 10, 19, DK.l);
      }
      c.rect(6, 12, 6, 17, ST.m);
      c.set(6, 12, ST.l);
    });

    icon('fingerprint', (c) => {
      // the card, a thin box printed on it, a line to write on
      for (let y = 3; y <= 27; y++) for (let x = 6; x <= 23; x++) c.set(x, y, x === 23 || y === 27 ? CW.m : x === 6 || y === 3 ? CW.hi : CW.l);
      for (let x = 8; x <= 21; x++) {
        c.set(x, 5, CW.d);
        c.set(x, 22, CW.d);
      }
      c.col(8, 5, 22, CW.d);
      c.col(21, 5, 22, CW.d);
      c.row(25, 8, 21, CW.d);
      // the print: ridges of ink, whorled
      each(c, (x, y) => {
        const dx = x - 14.5,
          dy = (y - 13.5) * 0.8,
          d = Math.hypot(dx, dy),
          th = Math.atan2(dy, dx),
          f = d / 2 + (th + Math.PI) / (2 * Math.PI) + 0.08 * Math.sin(3 * th);
        if (!ov(14.5, 13.5, 6.6, 8.2)(x, y) || d < 0.6) return;
        if (f - Math.floor(f) < 0.5) c.set(x, y, ov(14.5, 13.5, 5.6, 7.2)(x, y) ? MBL.d : MBL.m);
      });
    });

    icon('secret-file', (c) => {
      // the back of the folder and its tab
      c.rect(4, 7, 25, 25, WD.m);
      c.rect(5, 4, 11, 6, WD.m);
      c.row(4, 5, 11, WD.l);
      c.row(7, 12, 25, WD.l);
      // papers inside, a clip holding them
      c.rect(8, 5, 23, 10, CW.l);
      c.row(5, 8, 23, CW.hi);
      c.col(23, 5, 10, CW.m);
      c.col(19, 4, 9, ST.l);
      c.col(21, 3, 7, ST.m);
      c.set(20, 3, ST.l);
      c.set(20, 9, ST.m);
      // the front of the folder, a stamp on it: an eye in a box
      for (let y = 11; y <= 27; y++) for (let x = 4; x <= 24; x++) c.set(x, y, y === 11 ? WD.hi : x === 4 ? WD.l : x === 24 || y === 27 ? WD.d : WD.l);
      for (let y = 15; y <= 23; y++)
        for (let x = 8; x <= 21; x++) {
          const edge = (y === 15 || y === 23 || x === 8 || x === 21) && !((x === 8 || x === 21) && (y === 15 || y === 23));
          if (edge && (x * 7 + y * 3) % 6) c.set(x, y, RC.m);
        }
      each(c, (x, y) => ov(14.5, 19, 4.6, 2.4)(x, y) && !ov(14.5, 19, 3.4, 1.4)(x, y) && c.set(x, y, RC.m));
      c.rect(14, 18, 15, 19, RC.d);
    });

    thing(
      'footprints',
      (c) => {
        for (const [x, y, o] of [[8.4, 19.8, -1], [20.8, 10.6, 1]]) {
          const a = o * 0.12,
            sole = rot(any(ov(x, y - 3.6, 3.8, 4), ov(x, y - 0.4, 2.8, 2.8)), x, y, a),
            heel = rot(ov(x, y + 5.6, 3, 2.1), x, y, a),
            print = any(sole, heel);
          each(c, (px, py) => {
            if (!print(px, py)) return;
            const shadow = !print(px - 1, py - 1) || !print(px - 1, py), // the wall in shadow
              lit = !print(px + 1, py + 1) || !print(px, py + 1); // the wall that faces the light
            c.set(px, py, shadow ? MUD.dd : lit ? MUD.m : (py + 99) % 2 === 0 ? MUD.d : MUD.dd); // ridges across the sole
          });
        }
      },
      { outline: false, shade: false },
    );
  }

  return done();
};
