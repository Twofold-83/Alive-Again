/* Tools, science & medical, part 2 — the laboratory (a Bunsen burner, a magnifying glass, an atom, DNA, a petri
 * dish, a dropper, scales), the doctor's things (a first-aid kit with the green sign of first aid, a syringe, a
 * capsule, a bottle of pills, a plaster, a bandage, a thermometer, a stethoscope, crutches, cough syrup, a tooth, an
 * x-ray, a face mask) and cleaning (a broom, a mop and bucket, a sponge, a spray bottle, a dustpan and brush, a
 * feather duster, a plunger, a fire extinguisher), drawn again finer than the stage's pixels (see _kit.js). Every
 * thing is an old 16 x 16 icon: one picture each. The helpers are the ones of tools-1. */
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
  /** A feather from x0, y0 along the angle a: a quill of light down its middle, the vane parted here and there. */
  const feather = (c, x0, y0, a, len, wid, p) => {
    const ca = Math.cos(a),
      sa = Math.sin(a);
    each(c, (x, y) => {
      const dx = x - x0,
        dy = y - y0,
        u = dx * ca + dy * sa,
        v = -dx * sa + dy * ca;
      if (u < 0 || u > len) return;
      const half = (wid / 2) * Math.sin(Math.PI * Math.min(1, 0.15 + (u / len) * 0.85));
      if (Math.abs(v) > half + 0.25) return;
      if (Math.abs(v) > half * 0.5 && Math.floor(u - Math.abs(v) * 0.6) % 4 === 1) return;
      c.set(x, y, Math.abs(v) < 0.5 ? p.hi : Math.abs(v) > half - 0.7 ? p.d : v < 0 ? p.l : p.m);
    });
  };

  /* ---------- the laboratory ---------- */
  {
    icon('bunsen-burner', (c) => {
      // the flame: a tall blue cone, paler inside
      each(c, (x, y) => {
        const t = (y - 2) / 12.6;
        if (t < 0 || t > 1) return;
        const hw = 4.2 * Math.sin(Math.PI * 0.82 * t),
          d = Math.abs(x - 14.5),
          inner = (2 * (t - 0.42)) / 0.58;
        if (d > hw) return;
        c.set(x, y, d < inner ? (d < inner - 1 ? GL.hi : MBL.hi) : d > hw - 1 ? MBL.m : MBL.l);
      });
      // the barrel with its collar of brass and the hole that lets the air in; the gas pipe; the heavy foot
      upright(c, 14.5, 14, 24, () => 2.1, ST);
      upright(c, 14.5, 18, 20, () => 2.6, GD);
      dots(c, '13,19 14,19', GAP);
      lying(c, 17, 23, 21, 23, ST);
      for (const x of [21, 23]) c.col(x, 21, 23, ST.d);
      lying(c, 6, 23, 24, 27, DK);
      c.row(24, 7, 22, DK.hi);
    });

    icon('magnifying-glass', (c) => {
      // the handle of turned wood down to the lower right, the neck of brass
      tube(c, rod([17.6, 17.6, 1.4], [25.6, 25.6, 2]), WD);
      tube(c, rod([16, 16, 1.3], [18.6, 18.6, 1.3]), GD);
      // the lens, a gleam across it, in its brass ring
      each(c, (x, y) => {
        const d = Math.hypot(x - 11.4, y - 11.4),
          a = Math.atan2(y - 11.4, x - 11.4);
        if (d > 7.6) return;
        c.set(x, y, Math.abs(d - 5.2) < 0.6 && a < -1.75 && a > -2.9 ? CW.hi : x + y < 21 ? GL.l : GL.m);
      });
      ringAt(c, 11.4, 11.4, 8.2, 1.2, GD);
    });

    add('atom', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the orbits are fine lines
      f(c) {
        // three orbits crossing, an electron on each
        const orbits = [0, Math.PI / 3, -Math.PI / 3];
        for (const a of orbits)
          each(c, (x, y) => {
            const dx = x - 14.5,
              dy = y - 14.5,
              u = dx * Math.cos(a) + dy * Math.sin(a),
              v = -dx * Math.sin(a) + dy * Math.cos(a),
              d = Math.hypot(u / 12, v / 4.4),
              g = Math.hypot(u / 144, v / 19.36) / Math.max(d, 0.01);
            if (Math.abs(d - 1) / Math.max(g, 0.01) < 0.72) c.set(x, y, v < 0 ? MBL.l : MBL.m);
          });
        orbits.forEach((a, k) => {
          const t = 0.9 + k * 2.1,
            u = 12 * Math.cos(t),
            v = 4.4 * Math.sin(t);
          ball(c, 14.5 + u * Math.cos(a) - v * Math.sin(a), 14.5 + u * Math.sin(a) + v * Math.cos(a), 1.6, () => YL);
        });
        // the nucleus, a cluster of red and white
        for (const [x, y, p] of [
          [13.4, 13.6, RC],
          [15.8, 13.8, CW],
          [14.6, 15.8, RC],
          [12.8, 15.6, CW],
          [16.2, 16, RC],
          [14.5, 12.6, CW],
        ])
          ball(c, x, y, 1.6, () => p);
        within(c, 'atom');
      },
    });

    icon('dna', (c) => {
      // two strands winding round each other, the rungs between them joined in pairs of colours
      const k = 0.36,
        ph = 0.4,
        X = (s, y) => 14.5 + s * 6.6 * Math.sin(y * k + ph);
      for (let y = 5; y <= 26; y += 3) {
        const a = X(1, y),
          b = X(-1, y);
        if (Math.abs(a - b) < 2.6) continue;
        const [l, r] = a < b ? [a, b] : [b, a],
          [p, q] = (y / 3) % 2 ? [YL, LT] : [PK, CW];
        for (let x = Math.round(l); x <= Math.round(r); x++) c.set(x, y, x < (l + r) / 2 ? p.l : q.m);
      }
      // each strand in pieces, the pieces that pass behind drawn first and darker
      for (const front of [false, true])
        for (const [s, p] of [
          [1, RC],
          [-1, MBL],
        ]) {
          let run = [];
          const flush = () => {
            if (run.length > 1) tube(c, run, front ? p : deep(p));
            run = [];
          };
          for (let y = 3.6; y <= 26.6; y += 0.5) {
            if (s * Math.cos(y * k + ph) > 0 === front) run.push([X(s, y), y, 1.35]);
            else flush();
          }
          flush();
        }
    });

    icon('petri-dish', (c) => {
      const cx = 14.5,
        cy = 15.6,
        rx = 12.2,
        ry = 6.6;
      // the glass wall of the dish, a little of its side showing
      each(c, (x, y) => ov(cx, cy + 2.4, rx, ry)(x, y) && !ov(cx, cy, rx, ry)(x, y) && y > cy && c.set(x, y, x < cx - 4 ? GL.l : x > cx + 6 ? GL.d : GL.m));
      // its rim, the jelly in it, things growing on the jelly
      each(c, (x, y) => {
        if (!ov(cx, cy, rx, ry)(x, y)) return;
        const inner = ov(cx, cy + 0.4, rx - 1.4, ry - 1.2)(x, y);
        c.set(x, y, !inner ? (y < cy ? GL.hi : GL.l) : y < cy - 2 ? SP.l : SP.m);
      });
      for (const [x, y, a, b, p] of [
        [9.6, 14.6, 2.4, 1.4, LT],
        [18.6, 17, 1.8, 1.1, PK],
        [15, 12.4, 1.3, 0.9, CW],
        [12.4, 18.2, 1.1, 0.8, LT],
        [20.6, 13.6, 1.1, 0.8, LT],
        [6.8, 17.4, 1, 0.7, PK],
      ])
        egg(c, x, y, a, b, p);
    });

    icon('dropper', (c) => {
      // the rubber bulb and its collar
      form(c, ov(14.5, 6.6, 3.2, 4.2), RC, -0.2);
      lying(c, 11, 18, 10, 11, RC);
      // the glass tube narrowing to its tip, blue in its lower part
      for (let y = 12; y <= 23; y++) {
        const hw = 1.8 - ((y - 12) / 11) * 1.1;
        for (let x = Math.ceil(14.5 - hw); x <= Math.floor(14.5 + hw); x++) {
          const u = (x - 14.5 + hw) / (2 * hw);
          c.set(x, y, band(u, y > 16 ? MBL : GL));
        }
      }
      // a drop falling from it
      form(c, any(ov(14.5, 26, 1.4, 1.5), inPoly([[13.3, 25.6], [15.7, 25.6], [14.5, 23.8]])), MBL, -0.2);
    });

    add('balance-scale', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the cords stay fine
      f(c) {
        // the pans hanging from each end of the beam on two cords
        for (const px of [6.4, 22.6]) {
          c.line(Math.round(px), 8, Math.round(px - 3.6), 17, GD.d);
          c.line(Math.round(px), 8, Math.round(px + 3.6), 17, GD.d);
          each(c, (x, y) => ov(px, 17.4, 4.4, 2.8)(x, y) && y >= 17 && c.set(x, y, y === 17 ? GD.hi : band((x - px + 4.4) / 8.8, GD)));
        }
        // the beam, the pillar flaring to its foot, a knob on top
        lying(c, 5, 24, 6, 7, GD);
        upright(c, 14.5, 7, 24, (y) => (y > 21 ? 1.2 + (y - 21) * 0.6 : 1.1), GD);
        ball(c, 14.5, 4.4, 1.7, () => GD);
        lying(c, 8, 21, 25, 27, GD);
        settle(c, 'balance-scale');
      },
    });
  }

  /* ---------- the doctor's things ---------- */
  {
    icon('first-aid-kit', (c) => {
      const GR = T('#a6dcb0', '#5cb874', '#3c9a58', '#2c7444', '#1e5030'); // the green of first aid
      // the handle on top
      c.rect(10, 5, 19, 6, DK.l);
      c.row(5, 10, 19, DK.hi);
      c.rect(10, 5, 11, 9, DK.m);
      c.rect(18, 5, 19, 9, DK.m);
      // the case: green, the edge of its lid, latches, the white cross of first aid
      const box = rbox(3, 8.6, 26, 26.8, 2);
      cloth(c, box, GR);
      c.row(12, 4, 25, GR.dd);
      for (const x of [6, 22]) {
        c.rect(x, 11, x + 1, 13, ST.l);
        c.set(x + 1, 13, ST.d);
      }
      const cross = any(rbox(12, 14, 17, 25, 0.4), rbox(9, 17, 20, 22, 0.4));
      cloth(c, cross, CW);
    });

    icon('syringe', (c) =>
      along(c, 4, 26, 25.6, 4.4, (u, v) => {
        if (u < 0 || u > 29) return null;
        if (u < 7) return Math.abs(v) <= 0.5 + u * 0.02 ? (v < 0 ? ST.hi : ST.d) : null; // the needle
        if (u < 9) return Math.abs(v) <= 1.2 ? rodTone(GL, v / 1.2) : null; // its hub
        if (u < 21) {
          // the barrel of glass, blue below the stopper, marks along it
          if (Math.abs(v) > 2.6) return null;
          if (u > 16 && u < 17.2) return Math.abs(v) < 2.1 ? DK.m : GL.d;
          if (Math.abs(v) > 2) return v < 0 ? GL.hi : GL.d;
          if (v < -1 && Math.floor(u) % 2 === 0 && u > 10) return GL.dd;
          return rodTone(u < 16 ? MBL : GL, v / 2.6);
        }
        if (u < 22.2) return Math.abs(v) <= 4.2 ? (v < 0 ? CW.hi : CW.m) : null; // where the fingers go
        if (u < 27.6) return Math.abs(v) <= 1 ? rodTone(CW, v) : null; // the plunger
        return Math.abs(v) <= 3 ? (v < 0 ? CW.hi : CW.m) : null; // the thumb pad
      }),
    );

    icon('pill', (c) => {
      // a capsule lying at a slant, half red and half white, a shine along it
      along(c, 8.6, 19.6, 20.4, 8.4, (u, v, L) => {
        const r = 4.2,
          cu = Math.max(0, Math.min(L, u));
        if (Math.hypot(u - cu, v) > r) return null;
        const p = u < L / 2 ? CW : RC,
          t = rodTone(p, v / r);
        return Math.abs(u - L / 2) < 0.5 ? step(p, t) : t;
      });
      // a round white tablet beside it, scored across
      each(c, (x, y) => ov(21.4, 24.4, 4.2, 2.6)(x, y) && !ov(21.4, 23.2, 4.2, 2.4)(x, y) && y > 23 && c.set(x, y, x < 19 ? CW.m : CW.d));
      each(c, (x, y) => ov(21.4, 23.2, 4.2, 2.4)(x, y) && c.set(x, y, x + y < 42 ? CW.hi : CW.l));
      c.line(19, 22, 23, 24, CW.m);
    });

    icon('pill-bottle', (c) => {
      // an amber bottle, pills showing through it above a white label
      upright(c, 14.5, 10, 27, () => 7.4, OR);
      for (const [x, y] of [
        [10, 12],
        [13, 11],
        [16, 12],
        [19, 11],
      ])
        c.rect(x, y, x + 1, y + 1, OR.hi);
      c.rect(8, 15, 21, 23, CW.l);
      c.col(8, 15, 23, CW.hi);
      c.col(21, 15, 23, CW.m);
      for (const [y, x1] of [
        [17, 19],
        [19, 16],
        [21, 18],
      ])
        for (let x = 10; x <= x1; x++) if (x % 3 !== 2) c.set(x, y, CW.dd);
      // the neck and the white cap, ridged for the grip
      lying(c, 8, 21, 9, 10, OR);
      upright(c, 14.5, 3, 8, () => 8.2, (x, y, u) => (x % 2 ? CW : deep(CW)));
      c.row(3, 7, 22, CW.hi);
    });

    icon('plaster', (c) =>
      along(c, 4.4, 22.4, 24.6, 7.6, (u, v, L) => {
        // a sticking plaster: its rounded ends, tiny holes in it, the pad in the middle
        const hw = 4.2;
        if (Math.abs(v) > hw || u < 0 || u > L) return null;
        const cu = Math.max(2, Math.min(L - 2, u)),
          cv = Math.max(-hw + 2, Math.min(hw - 2, v));
        if (Math.hypot(u - cu, v - cv) > 2) return null;
        if (u > L / 2 - 4 && u < L / 2 + 4 && Math.abs(v) < 2.8) return (Math.floor(u) + Math.floor(v + 9)) % 2 ? CW.l : CW.m;
        if (Math.abs(v) > hw - 0.8) return v < 0 ? SK.l : SK.d;
        if (Math.floor(u) % 3 === 1 && Math.abs(Math.round(v)) === 1) return SK.d;
        return SK.m;
      }),
    );

    icon('bandage-roll', (c) => {
      // a roll of bandage lying on its side, wound round a small hole, a blue thread woven along each edge; its
      // loose end unrolled along the floor to the lower right, the threads loose where it was cut
      const fx = 9.6,
        fy = 13.8,
        R = 7,
        Ax = 5.2,
        Ay = -3.2,
        AA = Ax * Ax + Ay * Ay,
        AL = Math.sqrt(AA),
        Dx = 0.9,
        Dy = 0.44,
        det = Ax * Dy - Ay * Dx,
        S = 13.2,
        thread = (w) => Math.abs(w - 1.6) < 0.65 || Math.abs(w - AL + 1.6) < 0.65;
      each(c, (x, y) => {
        const qx = x - fx,
          qy = y - fy - R,
          t = (qx * Dy - qy * Dx) / det,
          s = (Ax * qy - Ay * qx) / det,
          w = t * AL;
        if (t < 0 || t > 1 || s < 0 || s > S) return;
        if (s > S - 1 && Math.floor(w) % 2 === 0) return;
        c.set(x, y, thread(w) ? MBL.l : Math.floor(w) % 2 === 1 && Math.floor(s) % 2 === 1 ? CW.m : CW.l);
      });
      each(c, (x, y) => {
        const qx = x - fx,
          qy = y - fy,
          qa = qx * Ax + qy * Ay,
          qq = qx * qx + qy * qy,
          tn = Math.max(0, Math.min(1, qa / AA));
        if ((qx - tn * Ax) ** 2 + (qy - tn * Ay) ** 2 > R * R) return;
        if (qq <= R * R) {
          // the face: the layers wound round, the hole at the middle
          const r = Math.sqrt(qq);
          if (r < 1.6) return c.set(x, y, qx - qy > 0.6 ? CW.d : GAP);
          const lit = qx + qy < -4 ? CW.hi : qx + qy > 5 ? CW.m : CW.l,
            k = (r - 1.6) / 1.8 - Math.atan2(qy, qx) / (2 * Math.PI) + 10;
          return c.set(x, y, k % 1 < 0.3 ? (lit === CW.hi ? CW.m : CW.d) : lit);
        }
        // the side, curving away from the light, the blue threads round it
        const t = (qa - Math.sqrt(Math.max(0, qa * qa - AA * (qq - R * R)))) / AA,
          ph = Math.atan2(qy - t * Ay, qx - t * Ax),
          lum = -0.6 * Math.cos(ph) - 0.8 * Math.sin(ph);
        if (thread(t * AL)) return c.set(x, y, lum > 0.15 ? MBL.l : MBL.m);
        c.set(x, y, lum > 0.6 ? CW.hi : lum > 0.15 ? CW.l : lum > -0.3 ? CW.m : CW.d);
      });
    });

    icon('thermometer', (c) =>
      along(c, 6.4, 23.6, 24.6, 5.4, (u, v, L) => {
        // a glass thermometer: the red bulb at its foot, the column rising in it, marks along it
        if (Math.hypot(u, v) <= 3.2) return Math.hypot(u + 1.2, v + 1.2) < 0.9 ? RC.hi : rodTone(RC, v / 3.2);
        if (u < 0 || u > L) return null;
        const hw = u > L - 1.6 ? 1.8 * Math.sqrt(Math.max(0, 1 - ((u - (L - 1.6)) / 1.6) ** 2)) : 1.8;
        if (Math.abs(v) > hw) return null;
        if (Math.abs(v) < 0.6) return u < 15 ? RC.m : GL.m;
        if (v < 0 && v > -1.5 && u > 4 && u < L - 3 && Math.floor(u) % 2 === 0) return DK.l;
        return rodTone(GL, v / hw);
      }),
    );

    icon('stethoscope', (c) => {
      // the ear tubes of steel, sprung apart at the top, their tips black
      tube(c, smooth([[7.4, 3.6], [8, 6.6], [10.4, 10.6]], 0.9), ST);
      tube(c, smooth([[21.6, 3.6], [21, 6.6], [18.6, 10.6]], 0.9), ST);
      ball(c, 7.4, 3, 1.5, () => DK);
      ball(c, 21.6, 3, 1.5, () => DK);
      // the tubing, black, joining into one and hanging down round to the chest piece
      tube(c, smooth([[10.4, 10.6], [12.4, 13.6], [14.5, 15.6]], 1.05), DK);
      tube(c, smooth([[18.6, 10.6], [16.6, 13.6], [14.5, 15.6]], 1.05), DK);
      tube(c, smooth([[14.5, 15.4], [14.4, 19.4], [15.6, 22.4], [18.6, 22.8]], 1.1), DK);
      // the chest piece: a steel disc, its face pale
      ball(c, 21.8, 22.4, 3.8, () => ST);
      egg(c, 21.8, 22.4, 2.2, 2.2, ST);
      c.set(20, 21, ST.hi);
    });
  }

  /* ---------- more of the doctor's things ---------- */
  {
    add('crutches', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the frame stays open
      f(c) {
        // a crutch leaning across: a rubber foot, a leg with holes for its height, two rails spreading from the
        // joint up to the padded top, the grip across them
        along(c, 5.2, 26.6, 23.4, 5.8, (u, v, L) => {
          const j = 0.42 * L,
            g = j + 0.38 * (L - 2 - j);
          if (u < 0 || u > L + 0.2) return null;
          if (u < 2) return Math.abs(v) <= 1.4 ? (v < 0 ? DK.l : DK.m) : null;
          if (u < j) {
            if (Math.abs(v) > 0.95) return null;
            return Math.abs(v) < 0.5 && Math.floor(u) % 2 === 0 && u > 4.5 ? ST.dd : v < 0 ? ST.l : ST.d;
          }
          const w = 1 + ((u - j) / (L - 2 - j)) * 2;
          if (u > L - 2) return Math.abs(v) <= 4.2 - Math.max(0, u - L + 0.4) * 1.5 ? (u > L - 0.9 ? DK.l : DK.m) : null;
          if (Math.abs(u - g) < 0.9 && Math.abs(v) < w) return u > g ? DK.l : DK.m;
          const s = Math.abs(v) - w;
          if (Math.abs(s) < 0.65) return v < 0 ? (s < 0 ? ST.l : ST.hi) : s < 0 ? ST.m : ST.d;
          return null;
        });
        settle(c, 'crutches');
      },
    });

    icon('medicine-bottle', (c) => {
      // a bottle of brown glass: its shoulders, its neck, its white cap; a label with a mark on it
      upright(c, 11.4, 9, 27, profile([[9, 1.8], [11, 1.8], [13.4, 5.6], [27, 5.6]]), CO);
      c.col(8, 14, 26, CO.hi);
      upright(c, 11.4, 4, 8, () => 2.6, (x) => (x % 2 ? CW : deep(CW)));
      c.rect(7, 16, 15, 23, CW.l);
      c.col(7, 16, 23, CW.hi);
      c.col(15, 16, 23, CW.m);
      for (const y of [21, 22]) for (let x = 8; x <= 14; x++) if (x % 3 !== 1) c.set(x, y, CW.dd);
      form(c, any(ov(11, 18.4, 1.4, 1.4), inPoly([[9.7, 18], [12.3, 18], [11, 16]])), RC);
      // a little measuring cup beside it, red syrup in it
      upright(c, 22.4, 19.4, 27, (y) => 3 + (y - 19.4) * 0.08, (x, y) => (y > 22 ? RC : GL));
      c.row(19, 19, 26, GL.hi);
      c.row(23, 20, 25, RC.hi);
    });

    thing(
      'tooth',
      (c) => {
        // a big back tooth: its crown with its cusps, its two roots, white and shining
        const crown = any(ov(9.6, 9, 5.2, 5.6), ov(19.4, 9, 5.2, 5.6), rbox(5, 8, 24, 16, 3)),
          rootL = inPoly([[6, 14], [13.6, 14], [12.6, 22], [10.4, 27], [8.4, 26.4], [7.4, 21]]),
          rootR = inPoly([[15.4, 14], [23, 14], [21.6, 21], [20.6, 26.4], [18.6, 27], [16.4, 22]]);
        form(c, any(crown, rootL, rootR), CW, -0.3);
        dots(c, '7,6 8,5 9,5 8,6', CW.hi);
        c.line(14, 5, 15, 8, CW.d);
      },
      { after: (c) => spark(c, 25, 4, GL.l) },
    );

    icon('x-ray', (c) => {
      // a sheet of film held up by two clips; on it a chest: the spine, the ribs, the collar bones, the hips
      const film = rbox(4, 4.6, 25, 27, 0.8);
      each(c, (x, y) => film(x, y) && c.set(x, y, (x * 3 + y * 5) % 11 === 0 ? NV.d : NV.dd));
      for (const x of [8, 19]) {
        c.rect(x, 3, x + 2, 6, ST.l);
        c.row(3, x, x + 2, ST.hi);
      }
      for (let y = 8; y <= 24; y++) {
        c.set(14, y, y % 2 ? GL.l : GL.m);
        c.set(15, y, y % 2 ? GL.m : GL.d);
      }
      for (let k = 0; k < 5; k++) {
        const y0 = 10 + k * 2.6;
        for (let i = 0; i <= 20; i++) {
          const t = i / 20,
            dx = 1.4 + 8 * t,
            y = y0 + 3.2 * t * t - 1.2 * Math.sin(Math.PI * t);
          c.set(Math.round(14.5 - dx), Math.round(y), GL.l);
          c.set(Math.round(14.5 + dx), Math.round(y), GL.m);
        }
      }
      c.line(13, 8, 7, 7, GL.hi);
      c.line(16, 8, 22, 7, GL.l);
      for (let i = 0; i <= 16; i++) {
        const t = i / 16,
          x = 7 + 15 * t,
          y = 24.6 - 1.8 * Math.sin(Math.PI * t);
        if (Math.abs(x - 14.5) > 1.6) c.set(Math.round(x), Math.round(y), GL.m);
      }
    });

    add('surgical-mask', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the ear loops are thin
      f(c) {
        // the ear loops
        each(c, (x, y) => {
          const dl = Math.hypot((x - 6.6) / 4.4, (y - 15.4) / 5.4),
            dr = Math.hypot((x - 22.4) / 4.4, (y - 15.4) / 5.4);
          if ((Math.abs(dl - 1) < 0.13 && x < 7) || (Math.abs(dr - 1) < 0.13 && x > 22)) c.set(x, y, CW.l);
        });
        // the mask, pale blue, folded in three pleats, a wire along its top edge
        const P = pale(MBL),
          mask = inPoly([[7, 9.6], [22, 9.6], [23.8, 12], [23.8, 19.4], [21.4, 21.8], [7.6, 21.8], [5.2, 19.4], [5.2, 12]]);
        each(c, (x, y) => {
          if (!mask(x, y)) return;
          const edge = !mask(x - 1, y) || !mask(x, y - 1) ? P.hi : !mask(x + 1, y) || !mask(x, y + 1) ? P.d : null;
          c.set(x, y, edge || ([13, 16, 19].includes(y) ? P.d : [14, 17, 20].includes(y) ? P.hi : x > 18 ? P.m : P.l));
        });
        c.row(10, 8, 21, ST.l);
        settle(c, 'surgical-mask');
      },
    });
  }

  /* ---------- cleaning ---------- */
  {
    icon('broom', (c) => {
      // the long handle
      upright(c, 14.5, 2, 15, () => 1.1, WD);
      // the bristles of straw fanning out, bound with two stitched red bands, their ends uneven
      const fan = (x, y) => y >= 14 && y <= 27 && Math.abs(x - 14.5) <= 4 + (y - 14) * 0.66 && !(y === 27 && (x * 7) % 3 === 0);
      each(c, (x, y) => {
        if (!fan(x, y)) return;
        const s = Math.floor((x - 14.5) / (1 + (y - 14) * 0.17) + 40) % 2,
          edge = !fan(x - 1, y) ? STR.l : !fan(x + 1, y) ? STR.d : null;
        c.set(x, y, edge || (s ? STR.m : STR.d));
      });
      for (const y0 of [16, 19])
        each(c, (x, y) => fan(x, y) && (y === y0 || y === y0 + 1) && c.set(x, y, y === y0 ? RC.l : (x % 2 ? RC.d : RC.m)));
    });

    icon('mop-bucket', (c) => {
      // the mop's handle leaning in the bucket
      tube(c, rod([13, 16, 1], [22.6, 2.6, 1]), WD);
      // the bucket: blue, wider at its top, its rim rolled; water in it, the mop's strings in the water and over the rim
      const bucket = inPoly([[3.6, 12.6], [24.4, 12.6], [22, 27], [6, 27]]);
      each(c, (x, y) => bucket(x, y) && c.set(x, y, band((x - 3.6) / 20.8, MBL)));
      lying(c, 3, 25, 11, 13, MBL);
      each(c, (x, y) => ov(14, 12, 9.4, 1.4)(x, y) && c.set(x, y, x < 10 ? MBL.hi : GL.m));
      for (const [x, n] of [
        [17, 5],
        [19, 8],
        [21, 9],
        [23, 7],
        [24, 4],
      ])
        for (let y = 10; y <= 10 + n; y++) c.set(x, y, (x + y) % 2 ? CW.l : CW.m);
      for (const x of [11, 13, 15]) c.rect(x, 10, x + 1, 11, CW.l);
      // the handle of the bucket, resting down against its front
      each(c, (x, y) => {
        const d = Math.hypot((x - 14) / 9.4, (y - 14) / 8);
        if (Math.abs(d - 1) < 0.07 && y > 14) c.set(x, y, ST.l);
      });
    });

    thing(
      'sponge',
      (c) => {
        // a block of yellow sponge seen a little from above and from the side, a green scouring pad on its foot
        const top = inPoly([[4, 11.6], [8.4, 7.4], [26.4, 7.4], [22, 11.6]]),
          front = (x, y) => x >= 4 && x <= 22 && y >= 11.6 && y <= 23.4,
          side = inPoly([[22, 11.6], [26.4, 7.4], [26.4, 19.2], [22, 23.4]]),
          pad = (x, y) => y >= 19.6 - Math.max(0, x - 22) * 0.95;
        each(c, (x, y) => {
          if (top(x, y)) return c.set(x, y, YL.l);
          if (front(x, y)) return c.set(x, y, pad(x, y) ? (y < 20.6 ? LF.l : LF.m) : YL.m);
          if (side(x, y)) return c.set(x, y, pad(x, y) ? LF.d : YL.d);
        });
        // holes all over it
        each(c, (x, y) => {
          if (!((x * 7 + y * 13) % 11 === 0 || (x * 5 + y * 3) % 17 === 0)) return;
          if (top(x, y)) c.set(x, y, YL.m);
          else if (front(x, y) && !pad(x, y)) c.set(x, y, YL.d);
          else if (side(x, y) && !pad(x, y)) c.set(x, y, YL.dd);
        });
      },
      { back: false },
    );

    icon('spray-bottle', (c) => {
      // the bottle, clear, half full of blue cleaner, the tube inside it, a label
      const body = rbox(9, 12.6, 21.4, 27, 2);
      each(c, (x, y) => body(x, y) && c.set(x, y, band((x - 9) / 12.4, y >= 17 ? MBL : GL)));
      c.col(16, 13, 26, GL.d);
      c.rect(11, 19, 19, 24, CW.l);
      c.col(11, 19, 24, CW.hi);
      c.col(19, 19, 24, CW.m);
      for (const y of [21, 23]) for (let x = 12; x <= 18; x++) if (x % 3 !== 0) c.set(x, y, MBL.m);
      // the collar; the head, red, its nozzle pointing left, the trigger hanging under it
      upright(c, 15.2, 10, 12, () => 2.4, DK);
      form(c, inPoly([[11, 4], [20.4, 4], [21.6, 6.4], [20.4, 10], [12.4, 10], [11, 8]]), RC, -0.2);
      lying(c, 6, 11, 5, 7, RC);
      c.rect(5, 5, 5, 7, DK.m);
      tube(c, bez([12.6, 8.4, 1], [9.4, 10.4, 1], [10.6, 14.6, 0.9], 12), RC);
    });

    icon('dustpan', (c) => {
      // the pan, red: its flat lip to the left, its floor, its back wall, the handle standing out from the back
      tube(c, rod([19.6, 17, 1.5], [26, 9.4, 1.3]), RC);
      c.set(25, 10, GAP);
      const pan = inPoly([[2.6, 26.6], [4.6, 17.6], [18.4, 14.6], [21.4, 26.6]]);
      cloth(c, pan, RC);
      each(c, (x, y) => inPoly([[5, 25.6], [6.4, 19.2], [17, 17], [19.4, 25.6]])(x, y) && c.set(x, y, RC.d));
      // the brush in front of it: a wooden back, straw bristles, its handle
      lying(c, 6, 22, 20, 22, WD);
      lying(c, 22, 27, 20, 22, WD);
      each(c, (x, y) => x >= 6 && x <= 21 && y >= 23 && y <= 27 && c.set(x, y, x % 2 ? STR.m : STR.d));
      c.row(23, 6, 21, STR.l);
    });

    icon('feather-duster', (c) => {
      // the handle, a knob at its end
      upright(c, 14.5, 15, 27, (y) => (y > 25 ? 1.7 : 1.2), WD);
      // the feathers, a full plume of pink: the ones behind darker
      for (const [a, len] of [
        [-2.55, 10],
        [-1.95, 11],
        [-1.25, 11],
        [-0.6, 10],
      ])
        feather(c, 14.5, 15, a, len, 5.6, deep(PK));
      for (const [a, len] of [
        [-2.95, 10],
        [-2.3, 11.4],
        [-1.6, 12],
        [-0.9, 11.4],
        [-0.2, 10],
      ])
        feather(c, 14.5, 15, a, len, 5, PK);
      // the band of brass that binds them to the handle
      lying(c, 13, 16, 14, 16, GD);
    });

    icon('plunger', (c) => {
      // the handle, a knob on its end
      upright(c, 14.5, 3, 19, () => 1.2, WD);
      ball(c, 14.5, 2.8, 1.6, () => WD);
      // the rubber cup: a dome, its rim flared at the foot
      const cup = (x, y) => (y >= 17 && y <= 26 && ov(14.5, 26, 8.8, 9)(x, y)) || (y > 24.6 && y <= 27 && Math.abs(x - 14.5) <= 10.6 - (27 - y) * 0.4);
      form(c, cup, RC, -0.1);
      c.row(25, 6, 23, RC.dd);
      dots(c, '10,20 11,19', RC.hi);
    });

    icon('fire-extinguisher', (c) => {
      // the hose, black, from the head down the side to its nozzle
      tube(c, smooth([[17.6, 6.6], [22.4, 8], [23.6, 13], [23.4, 20], [22, 23.6]], 1), DK);
      c.rect(21, 23, 23, 26, DK.l);
      // the body: a red cylinder, its shoulders round, a white label with marks (no writing)
      upright(c, 13.6, 9, 27, profile([[9, 3], [10.6, 5.6], [12, 6.2], [27, 6.2]]), RC);
      c.rect(9, 15, 18, 22, CW.l);
      c.col(9, 15, 22, CW.hi);
      c.col(18, 15, 22, CW.m);
      for (const y of [17, 19, 21]) for (let x = 10; x <= 17; x++) if ((x + y) % 4) c.set(x, y, y === 17 ? RC.m : CW.dd);
      // the valve head: the lever on top, the gauge at its side
      upright(c, 13.6, 5, 9, () => 2.2, ST);
      tube(c, rod([9.6, 4.6, 0.8], [19.6, 2.8, 0.8]), DK);
      ball(c, 10.2, 7.8, 1.9, () => CW);
      c.set(10, 7, RC.m);
    });
  }

  return done();
};
