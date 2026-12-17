/* Weapons & armour, part 1 — swords (iron, gold, fire, ice and a cursed one, each its own shape), a dagger, axes, a
 * war hammer, a spiked mace, a club, a spear, a trident, a scythe, bows and arrows, staffs and a wand, a boomerang, a
 * bomb, a pick and a spade, three shields, two helms, a breastplate, a boot, a gauntlet, a ring, an amulet, a crown
 * and a wizard's hat, drawn again finer than the stage's pixels (see _kit.js). No two of them are one thing in other
 * colours: the five swords, the two staffs, the two helms and the three shields differ in shape. Every thing is an old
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
  /** Specks of light drawn after the outline, only where nothing is drawn yet. */
  const motes = (c, s, col) => {
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      if (!c.get(x, y)) c.set(x, y, col);
    }
  };
  /** A grip along a to b, r thick each side of its middle, bound in a strap wound round it: p the grip, q the strap
   * (or p a tone darker). Lit on its upper left when b lies above a. */
  const grip = (c, ax, ay, bx, by, r, p, q = null, pitch = 1.6) =>
    along(c, ax, ay, bx, by, (u, v, L) => {
      if (u < 0 || u > L || Math.abs(v) > r) return null;
      const s = v / r;
      return Math.floor((u + s * 0.9) / pitch + 100) % 2 ? rodTone(p, s) : q ? rodTone(q, s) : step(p, rodTone(p, s));
    });
  /** A blade from a (at the hilt) to b (its point), half(u, l) wide each side of its middle (u from a, l its length):
   * its lit face pale with a bright edge, its far face darker, a ridge where they meet. o.side: the sign of v on the lit
   * face (-1 when b lies above a); o.fuller: how far from a a groove runs down it. */
  const blade = (c, ax, ay, bx, by, half, p, o = {}) =>
    along(c, ax, ay, bx, by, (u, v, L) => {
      if (u < 0 || u > L) return null;
      const h = half(u, L);
      if (h <= 0 || Math.abs(v) > h) return null;
      const k = (-(o.side || -1) * v) / Math.max(h, 0.5);
      if (o.fuller && u < o.fuller && Math.abs(k) < 0.3) return p.d;
      return k < -0.66 ? p.hi : k < 0 ? p.l : k < 0.66 ? p.m : p.d;
    });

  const ICE = T('#f4fdff', '#c4ecf8', '#8ccce8', '#5aa0c8', '#3c70a0'), // ice
    IR = deep(ST); // dark iron

  /* ---------- swords: five, each its own shape ---------- */
  {
    thing('sword', (c) => {
      // an iron sword: a straight blade with a groove down it, a plain cross-guard of darker iron, a grip bound in
      // leather, a round pommel
      const ax = 4.2,
        ay = 25.8,
        bx = 26.4,
        by = 3.6,
        L = Math.hypot(bx - ax, by - ay),
        P = (u) => [ax + ((bx - ax) * u) / L, ay + ((by - ay) * u) / L];
      blade(c, ...P(9.8), bx, by, (u, l) => (u > l - 4.8 ? 2.1 * ((l - u) / 4.8) ** 0.9 : 2.1 - (0.3 * u) / l), ST, { fuller: 12 });
      grip(c, ...P(3), ...P(9.2), 1.2, LTH);
      along(c, ax, ay, bx, by, (u, v) => {
        if (u < 8.9 || u > 10.5 || Math.abs(v) > 5.2 || (Math.abs(v) > 4.4 && Math.abs(u - 9.7) > 0.55)) return null;
        return v < -1 ? (u > 9.7 ? IR.hi : IR.l) : u > 9.7 ? IR.m : IR.d;
      });
      egg(c, ...P(1.6), 2, 2, IR);
    });

    thing('sword-gold', (c) => {
      // a sword of gold made for a king's hall, standing on its pommel: a broad blade shaped like a leaf, a guard of two
      // wings curling up with a ruby where they meet, a grip of red velvet wound with gold wire, a pommel of gold
      blade(
        c,
        14.5,
        15.6,
        14.5,
        2.4,
        (u, l) => {
          const w = 2 + 1.2 * Math.sin(Math.PI * Math.min(1, u / 10.4));
          return u > l - 3 ? w * ((l - u) / 3) ** 0.85 : w;
        },
        GD,
      );
      for (const m of [1, -1])
        tube(
          c,
          smooth(
            [
              [15.6, 16.8],
              [18.6, 16.6],
              [21.2, 15.4],
              [22.4, 13.2],
              [21.8, 11.6],
            ],
            1,
          ).map(([x, y], i, a) => [m > 0 ? x : 29 - x, y, 1.25 - (0.65 * i) / (a.length - 1)]),
          GD,
        );
      egg(c, 14.5, 16.8, 2.3, 2.1, GD);
      egg(c, 14.5, 16.8, 1.2, 1.1, RD);
      c.set(14, 16, RD.hi);
      grip(c, 14.5, 22.8, 14.5, 18.6, 1.3, RD, GD, 1.4);
      egg(c, 14.5, 25, 2.3, 2.2, GD);
      egg(c, 14.5, 25.1, 1, 1, RD);
    });

    thing(
      'sword-fire',
      (c) => {
        // a sword on fire: a waved blade of dark steel glowing red along its edges, flames of gold and orange licking up
        // off it; a guard of black iron like two horns bending toward the point; a red stone in the pommel
        const ax = 4.4,
          ay = 25.8,
          bx = 25.2,
          by = 5,
          L = Math.hypot(bx - ax, by - ay),
          dx = (bx - ax) / L,
          dy = (by - ay) / L,
          P = (u) => [ax + dx * u, ay + dy * u],
          ug = 10.2,
          half = (u) => (1.5 + 0.5 * Math.sin((u - ug) * 1.15)) * (u > L - 4.6 ? ((L - u) / 4.6) ** 0.9 : 1);
        // the flames first, rising off the upper edge, so that the blade lies over their roots
        for (const [f, hgt, w, sway] of [
          [0.16, 5.2, 1.7, 0.6],
          [0.36, 7, 2.2, -0.8],
          [0.56, 6.4, 2.1, 0.9],
          [0.76, 5.4, 1.8, -0.6],
          [0.92, 3.6, 1.3, 0.4],
        ]) {
          const u = ug + f * (L - ug),
            [px, py] = P(u),
            h = half(u),
            ex = px + dy * h,
            ey = py - dx * h;
          flame(c, ex, ey - hgt, ey + 1.6, w, sway);
        }
        // and small ones off the lower edge, rising behind the blade
        for (const f of [0.3, 0.62]) {
          const u = ug + f * (L - ug),
            [px, py] = P(u),
            h = half(u);
          flame(c, px - dy * h + 0.6, py + dx * h - 5, py + dx * h - 0.4, 1.4, 0.5);
        }
        along(c, ax, ay, bx, by, (u, v) => {
          if (u < ug || u > L) return null;
          const h = half(u);
          if (Math.abs(v) > h) return null;
          const k = v / Math.max(h, 0.5);
          return k < -0.55 ? OR.l : k < 0 ? RD.d : k < 0.55 ? RD.dd : RD.m;
        });
        // the guard: two horns of black iron bending toward the point, an ember set where they meet
        along(c, ax, ay, bx, by, (u, v) => {
          const a = Math.abs(v),
            g = 9.2 + 0.16 * v * v;
          if (a > 5.4 || Math.abs(u - g) > 1.15 - 0.12 * a) return null;
          return u > g ? (v < 0 ? KN.hi : KN.l) : v < 0 ? KN.l : KN.m;
        });
        along(c, ax, ay, bx, by, (u, v) =>
          u >= 8.4 && u <= 10.4 && Math.abs(v) <= 1.7 ? (Math.abs(v) < 0.8 && Math.abs(u - 9.4) < 0.8 ? FL.l : v < 0 ? KN.l : KN.m) : null,
        );
        grip(c, ...P(3.2), ...P(8.4), 1.15, DK, RD);
        egg(c, ...P(1.6), 2, 2, KN);
        egg(c, ...P(1.6), 0.9, 0.9, RD);
      },
      { after: (c) => motes(c, '9,12 12,8 16,4 21,2 26,7', FL.l) },
    );

    thing(
      'sword-ice',
      (c) => {
        // a sword of ice, its point up to the left: a blade of clear blue crystal, faceted, its edges grown into jagged
        // teeth; a guard of ice with icicles hanging from it; a grip bound in dark blue leather and silver wire; a
        // crystal for a pommel
        const ax = 25.2,
          ay = 25.4,
          bx = 4,
          by = 4.2,
          L = Math.hypot(bx - ax, by - ay),
          dx = (bx - ax) / L,
          dy = (by - ay) / L,
          P = (u) => [ax + dx * u, ay + dy * u],
          ug = 9.6,
          teeth = (u, ph) => 1.6 + 1.0 * (((u - ug) / 3.3 + ph) % 1),
          taper = (u) => (u > L - 5.2 ? ((L - u) / 5.2) ** 0.9 : 1);
        // here v > 0 is the side up to the right, the one toward the light
        along(c, ax, ay, bx, by, (u, v) => {
          if (u < ug || u > L) return null;
          const h = (v > 0 ? teeth(u, 0) : teeth(u, 0.5)) * taper(u);
          if (Math.abs(v) > h) return null;
          const k = v / Math.max(h, 0.5),
            f = Math.floor((u - ug) / 3.3 + (v > 0 ? 0 : 0.5)) % 2;
          if (Math.abs(k) < 0.18) return ICE.hi;
          if (k > 0.72) return ICE.hi;
          if (k < -0.72) return ICE.d;
          return k > 0 ? (f ? ICE.l : ICE.hi) : f ? ICE.m : ICE.l;
        });
        // the guard, and its icicles
        along(c, ax, ay, bx, by, (u, v) =>
          u >= 8.2 && u <= 9.6 && Math.abs(v) <= 5 ? (v > 1 ? ICE.hi : v < -1 ? ICE.m : ICE.l) : null,
        );
        for (const [v, len] of [
          [-4.2, 3.4],
          [-1.8, 2.6],
          [1.8, 3],
          [4.2, 2.2],
        ]) {
          const [gx, gy] = P(8.9),
            x = gx - dy * v,
            y = gy + dx * v + 0.4,
            drip = inPoly([
              [x - 1, y],
              [x + 1, y],
              [x, y + len],
            ]);
          each(c, (px, py) => drip(px, py) && c.set(px, py, px < x ? ICE.l : ICE.m));
        }
        grip(c, ...P(8.2), ...P(2.8), 1.15, NV, SV, 1.5);
        const [qx, qy] = P(1.4);
        each(c, (x, y) => {
          if (Math.abs(x - qx) + Math.abs(y - qy) > 2.4) return;
          c.set(x, y, x < qx ? (y < qy ? ICE.hi : ICE.l) : y < qy ? ICE.m : ICE.d);
        });
      },
      {
        after: (c) => {
          spark(c, 10, 3, ICE.l, 1);
          spark(c, 3, 11, ICE.l, 1);
          motes(c, '8,9 14,6', ICE.hi);
        },
      },
    );

    thing(
      'sword-dark',
      (c) => {
        // a cursed sword: a curved blade of black steel, broader toward its point, its back grown with barbs; a violet
        // light along its edge and in a crack down it; a guard of grey thorns with a violet eye; a grip bound in black
        // and violet; a spiked pommel
        const G = [9.6, 20.4],
          C = [11.6, 7],
          E = [24.8, 3.8],
          N = 48,
          pts = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N,
            a = (1 - t) * (1 - t),
            b = 2 * (1 - t) * t,
            d = t * t;
          pts.push([a * G[0] + b * C[0] + d * E[0], a * G[1] + b * C[1] + d * E[1]]);
        }
        const width = (t) => (t > 0.84 ? (1.3 + 0.9 * 0.84) * ((1 - t) / 0.16) ** 0.8 : 1.3 + 0.9 * t),
          barb = (t) => Math.max(0, ...[0.3, 0.48, 0.66].map((k) => (t >= k && t <= k + 0.07 ? 2.3 * (1 - (t - k) / 0.07) : 0)));
        each(c, (x, y) => {
          let best = null;
          for (let i = 0; i < N; i++) {
            const [ax, ay] = pts[i],
              [bx, by] = pts[i + 1],
              ex = bx - ax,
              ey = by - ay,
              s = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))),
              d = Math.hypot(x - ax - ex * s, y - ay - ey * s);
            if (!best || d < best.d) best = { d, t: (i + s) / N, side: ex * (y - ay) - ey * (x - ax) };
          }
          const w = width(best.t),
            k = (Math.sign(best.side) * best.d) / Math.max(w, 0.5);
          if (best.d <= w) {
            if (Math.abs(k) < 0.22 && best.t > 0.1 && best.t < 0.8 && Math.floor(best.t * 22) % 3) return c.set(x, y, best.t * 22 < 9 ? PU.m : PU.hi);
            return c.set(x, y, k < -0.55 ? PU.l : k < 0 ? DK.l : k < 0.6 ? DK.m : DK.dd);
          }
          if (best.side > 0 && best.d <= w + barb(best.t)) c.set(x, y, best.d < w + 0.8 ? DK.m : KN.l);
        });
        // the guard of thorns, its eye
        const guard = inPoly([
          [4.6, 22.4],
          [5.6, 20.2],
          [8.4, 20.6],
          [10.8, 20.6],
          [13.8, 19.8],
          [15.6, 17.4],
          [15.4, 20.2],
          [12.6, 22],
          [9.6, 22.4],
          [6.8, 21.8],
        ]);
        each(c, (x, y) => {
          if (!guard(x, y)) return;
          c.set(x, y, !guard(x - 1, y) || !guard(x, y - 1) ? KN.hi : !guard(x + 1, y) || !guard(x, y + 1) ? KN.d : KN.m);
        });
        each(c, (x, y) => ov(9.8, 21.3, 1.7, 1.1)(x, y) && c.set(x, y, PU.hi));
        c.set(10, 21, DK.dd);
        grip(c, 9, 25.4, 9.8, 22.4, 1.1, DK, PU, 1.3);
        each(c, (x, y) => Math.abs(x - 8.8) + Math.abs(y - 26) <= 1.4 && c.set(x, y, x < 8.8 ? KN.l : KN.d));
      },
      { after: (c) => motes(c, '6,10 7,5 20,9 24,8 27,2', PU.l) },
    );
  }

  /* ---------- a dagger, axes, a hammer, a mace, a club ---------- */
  {
    thing('dagger', (c) => {
      // a dagger standing on its point: a short broad blade with a ridge down it, an S-shaped guard of brass with a
      // ball at each end, a grip of dark wood wound with brass wire, a brass ball for a pommel
      const ax = 11.8,
        ay = 3.4,
        bx = 17.4,
        by = 27.2,
        L = Math.hypot(bx - ax, by - ay),
        dx = (bx - ax) / L,
        dy = (by - ay) / L,
        P = (u) => [ax + dx * u, ay + dy * u];
      blade(c, ...P(10.8), bx, by, (u, l) => 2.7 * ((l - u) / l) ** 0.7, ST, { side: 1 });
      along(c, ax, ay, bx, by, (u, v) => {
        const g = 10.2 + 0.07 * v * Math.abs(v);
        if (Math.abs(v) > 5 || Math.abs(u - g) > 0.85) return null;
        return v > 1 ? (u < g ? GD.hi : GD.l) : v < -1 ? (u < g ? GD.m : GD.d) : GD.l;
      });
      for (const v of [5, -5]) {
        const g = 10.2 + 0.07 * v * Math.abs(v),
          [gx, gy] = P(g);
        egg(c, gx - dy * v, gy + dx * v, 1.1, 1.1, GD);
      }
      grip(c, ...P(9.2), ...P(3.6), 1.2, CO, GD, 1.3);
      egg(c, ...P(1.8), 2, 2, GD);
    });

    thing('axe', (c) => {
      // a woodsman's axe: a haft of pale wood with a knob at its end, its top wedged through the eye of a steel head; a
      // bit bearded below, its edge ground bright; a square poll behind
      along(c, 17.8, 25.6, 14.2, 4.6, (u, v, L) =>
        u >= -0.8 && u <= L && Math.abs(v) <= (u < 1.4 ? 1.6 : 1.15) ? rodTone(WD, v / 1.3) : null,
      );
      const bit = inPoly([
          [12.8, 4.6],
          [9.6, 4.2],
          [6.6, 3.4],
          [4.6, 3],
          [3.6, 5.4],
          [3.2, 8.2],
          [3.6, 11],
          [4.6, 13.8],
          [6.4, 12.6],
          [8.6, 10.8],
          [11, 9.8],
          [12.8, 9.8],
        ]),
        eye = rbox(12.2, 3.8, 16.6, 10.4, 0.8),
        poll = rbox(16, 4.6, 18.6, 9.6, 0.6);
      each(c, (x, y) => {
        if (eye(x, y)) return c.set(x, y, x < 13 ? ST.l : x > 15.8 ? ST.d : ST.m);
        if (poll(x, y)) return c.set(x, y, y < 5.6 ? ST.m : ST.d);
        if (!bit(x, y)) return;
        if (!bit(x, y + 1)) return c.set(x, y, ST.d);
        c.set(x, y, x < 5.4 ? ST.hi : x < 9 ? ST.l : ST.m);
      });
      c.row(3, 13, 15, WD.m);
      c.set(14, 3, WD.dd);
    });

    thing('battle-axe', (c) => {
      // a battle axe with two bits, broad crescents back to back with an etched line along each edge; a spike on top, a
      // collar of steel, the haft of dark wood bound in leather, a steel cap at its foot
      const half = [
          [13.4, 8.6],
          [10.4, 7.6],
          [7.6, 5.4],
          [5.4, 2.8],
          [4.2, 5.6],
          [3.4, 9],
          [3.2, 11],
          [3.4, 13],
          [4.2, 16.4],
          [5.4, 19.2],
          [7.6, 16.6],
          [10.4, 14.4],
          [13.4, 13.4],
        ],
        left = inPoly(half),
        right = inPoly(half.map(([x, y]) => [29 - x, y]));
      upright(c, 14.5, 4, 25, () => 1.1, CO);
      upright(c, 14.5, 18, 23, () => 1.35, LTH);
      for (let y = 18; y <= 23; y += 2) for (let x = 13; x <= 16; x++) if (c.get(x, y)) c.set(x, y, step(LTH, c.get(x, y)));
      upright(c, 14.5, 24, 27, (y) => 1.4 - (y - 24) * 0.25, IR);
      each(c, (x, y) => y >= 1.8 && y <= 5 && Math.abs(x - 14.5) <= (y - 1.8) * 0.42 && c.set(x, y, x < 14.5 ? ST.l : ST.m));
      each(c, (x, y) => {
        if (left(x, y)) {
          if (!left(x - 2, y)) return c.set(x, y, ST.hi);
          if (!left(x - 4, y) && left(x - 3, y)) return c.set(x, y, ST.d);
          return c.set(x, y, !left(x, y + 1) ? ST.m : ST.l);
        }
        if (right(x, y)) {
          if (!right(x + 2, y)) return c.set(x, y, ST.l);
          if (!right(x + 4, y) && right(x + 3, y)) return c.set(x, y, ST.dd);
          return c.set(x, y, !right(x, y + 1) ? ST.d : !right(x, y - 1) ? ST.l : ST.m);
        }
      });
      const collar = rbox(12.6, 6.8, 16.4, 15.2, 0.8);
      each(c, (x, y) => collar(x, y) && c.set(x, y, x < 13.4 ? ST.l : x > 15.6 ? ST.d : y % 3 === 0 ? ST.d : ST.m));
    });

    thing('hammer', (c) => {
      // a war hammer: a square-faced hammer on one side, a curved beak on the other, a short spike on top, iron straps
      // down the haft; the haft of dark wood with a leather grip and a steel cap
      upright(c, 14.5, 10, 25, () => 1.1, CO);
      upright(c, 14.5, 19.6, 24.6, () => 1.35, LTH);
      for (let y = 20; y <= 24; y += 2) for (let x = 13; x <= 16; x++) if (c.get(x, y)) c.set(x, y, step(LTH, c.get(x, y)));
      upright(c, 14.5, 25, 27, () => 1.3, IR);
      for (const x of [13, 16]) c.col(x, 12, 16, x < 14 ? ST.l : ST.d);
      dots(c, '13,14 16,14', ST.hi);
      const block = rbox(5, 5.4, 12.6, 11.4, 0.6),
        face = rbox(3.8, 4.6, 5.6, 12.2, 0.4),
        socket = rbox(12.2, 4.4, 16.8, 12.4, 0.8),
        beak = inPoly([
          [16.6, 5.6],
          [20.8, 6.4],
          [24.2, 8.4],
          [26.4, 12.2],
          [23.2, 10.4],
          [19.8, 9.8],
          [16.6, 10.2],
        ]);
      each(c, (x, y) => {
        if (socket(x, y)) return c.set(x, y, x < 13.2 ? ST.l : x > 15.8 ? ST.d : ST.m);
        if (face(x, y)) return c.set(x, y, x < 5 ? ST.hi : y > 11 ? ST.d : ST.l);
        if (block(x, y)) return c.set(x, y, y < 6.5 ? ST.l : y > 10.4 ? ST.d : ST.m);
        if (beak(x, y)) return c.set(x, y, !beak(x, y - 1) ? ST.l : !beak(x, y + 1) ? ST.dd : ST.m);
      });
      each(c, (x, y) => y >= 1.6 && y < 4.6 && Math.abs(x - 14.5) <= (y - 1.6) * 0.45 && c.set(x, y, x < 14.5 ? ST.l : ST.m));
    });

    thing('mace', (c) => {
      // a spiked mace: a ball of dark iron set with spikes, out round its edge and toward us on its face; a shaft of
      // steel with a leather grip and a knob at its foot
      const cx = 14.5,
        cy = 10,
        lit = (a) => Math.cos(a) * -0.48 + Math.sin(a) * -0.62;
      upright(c, 14.5, 14, 25, () => 1, ST);
      upright(c, 14.5, 19.4, 24.4, () => 1.3, LTH);
      for (let y = 20; y <= 24; y += 2) for (let x = 13; x <= 16; x++) if (c.get(x, y)) c.set(x, y, step(LTH, c.get(x, y)));
      egg(c, 14.5, 25.8, 1.6, 1.4, IR);
      for (const a of [-90, -45, 0, 45, 135, 180, -135].map((d) => (d * Math.PI) / 180)) {
        const tip = [cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 7.4],
          l = [cx + Math.cos(a - 0.32) * 4.4, cy + Math.sin(a - 0.32) * 4.4],
          r = [cx + Math.cos(a + 0.32) * 4.4, cy + Math.sin(a + 0.32) * 4.4],
          one = inPoly([l, tip, [cx, cy]]),
          two = inPoly([tip, r, [cx, cy]]),
          t1 = lit(a - Math.PI / 2) > 0 ? ST.l : ST.d,
          t2 = lit(a + Math.PI / 2) > 0 ? ST.l : ST.d;
        each(c, (x, y) => (one(x, y) ? c.set(x, y, t1) : two(x, y) ? c.set(x, y, t2) : null));
      }
      egg(c, cx, cy, 5, 5, IR);
      for (const [x, y] of [
        [12, 8],
        [16, 7],
        [17, 11],
        [13, 12],
      ]) {
        c.set(x, y, ST.hi);
        c.set(x + 1, y, ST.m);
        c.set(x, y + 1, ST.m);
        c.set(x + 1, y + 1, ST.dd);
      }
    });

    thing('club', (c) => {
      // a club cut from a knotted bough: thin where it is held, swelling to a heavy knobbled head; cracks in its bark,
      // a knot-hole, a leather strap wound round the handle
      lumps(
        c,
        [
          [6.4, 25.2, 1.5, 1.5],
          [7.6, 23.8, 1.5, 1.5],
          [8.8, 22.4, 1.6, 1.6],
          [10, 21, 1.7, 1.7],
          [11.2, 19.6, 1.9, 1.9],
          [13, 17.4, 2.6, 2.6],
          [14.8, 15, 3.2, 3.2],
          [16.8, 12.6, 3.7, 3.7],
          [19, 10.2, 4, 4],
          [21, 8, 3.8, 3.8],
          [22.6, 6.4, 3, 3],
          [16.4, 9.4, 1.4, 1.4],
          [20.6, 13.4, 1.5, 1.5],
          [13.2, 13.8, 1.2, 1.2],
          [24.6, 9.2, 1.3, 1.3],
          [18.6, 4.8, 1.3, 1.3],
        ],
        STEM,
      );
      along(c, 5.4, 26.4, 11.6, 19.2, (u, v, L, x, y) =>
        u >= 0.6 && u <= 6.4 && c.get(x, y) && Math.floor(u / 1.3) % 2 === 0 ? (v < -0.4 ? LTH.l : v < 0.8 ? LTH.m : LTH.d) : null,
      );
      dots(c, '19,10 20,11', STEM.dd);
      dots(c, '20,10 19,11', STEM.d);
      dots(c, '18,9', STEM.hi);
      for (const [x0, y0, x1, y1] of [
        [15, 13, 17, 11],
        [21, 6, 23, 5],
        [17, 16, 18, 15],
        [12, 17, 13, 16],
      ])
        c.line(x0, y0, x1, y1, STEM.dd);
    });
  }

  /* ---------- poles: a spear, a trident, a scythe ---------- */
  {
    thing('spear', (c) => {
      // a spear: a long shaft of ash with a leather grip and a spike at its foot, a leaf-shaped head of steel on a
      // socket, a red cloth tied below it with its two ends hanging
      const ax = 3.6,
        ay = 26.8,
        bx = 26.6,
        by = 3.6,
        L = Math.hypot(bx - ax, by - ay),
        P = (u) => [ax + ((bx - ax) * u) / L, ay + ((by - ay) * u) / L],
        hs = L - 8;
      along(c, ax, ay, bx, by, (u, v) => (u >= 1.2 && u <= hs - 2.2 && Math.abs(v) <= 0.95 ? rodTone(WD, v / 0.95) : null));
      grip(c, ...P(8.4), ...P(13.4), 1.15, LTH);
      along(c, ax, ay, bx, by, (u, v) => (u >= -0.4 && u < 1.2 && Math.abs(v) <= 0.4 + u * 0.5 ? (v < 0 ? ST.l : ST.d) : null));
      along(c, ax, ay, bx, by, (u, v) =>
        u >= hs - 2.6 && u < hs && Math.abs(v) <= 1.3 - (u - (hs - 2.6)) * 0.15 ? (v < 0 ? ST.l : ST.d) : null,
      );
      blade(
        c,
        ...P(hs),
        bx,
        by,
        (u, l) => {
          const w = u / l;
          return 2.4 * (w < 0.35 ? Math.sin((w / 0.35) * (Math.PI / 2)) : ((1 - w) / 0.65) ** 0.85);
        },
        ST,
      );
      const [kx, ky] = P(hs - 3.2);
      tube(
        c,
        [
          [kx - 0.2, ky + 0.4, 0.75],
          [kx - 0.8, ky + 2.6, 0.7],
          [kx + 0.2, ky + 4.8, 0.6],
        ],
        RD,
      );
      tube(
        c,
        [
          [kx + 0.6, ky + 0.2, 0.75],
          [kx + 1.9, ky + 2.4, 0.7],
          [kx + 1.7, ky + 4.4, 0.6],
        ],
        RD,
      );
      egg(c, kx, ky, 1.4, 1.2, RD);
    });

    thing('trident', (c) => {
      // a golden trident: three prongs with barbed points, the side ones rising from the curved ends of a crossbar, a
      // collar where the head meets a shaft of dark wood with bands of gold and a gold foot
      upright(c, 14.5, 13, 25.4, () => 1.1, CO);
      for (const y of [17, 21]) upright(c, 14.5, y, y + 1, () => 1.4, GD);
      upright(c, 14.5, 25.6, 27, (y) => 1.4 - (y - 25.6) * 0.4, GD);
      each(c, (x, y) => {
        const d = x - 14.5;
        if (Math.abs(d) > 7.6) return;
        const yc = 12.6 - 0.05 * d * d;
        if (Math.abs(y - yc) <= 1.1) c.set(x, y, y < yc - 0.4 ? GD.l : y > yc + 0.4 ? GD.d : GD.m);
      });
      upright(c, 7.4, 5.6, 10.4, () => 0.85, GD);
      upright(c, 21.6, 5.6, 10.4, () => 0.85, GD);
      upright(c, 14.5, 5.4, 12, () => 0.95, GD);
      for (const [x, tip, w, base] of [
        [14.5, 2.2, 2.5, 6.6],
        [7.4, 3.6, 2, 7.4],
        [21.6, 3.6, 2, 7.4],
      ]) {
        const head = inPoly([
          [x, tip],
          [x + w, base],
          [x + 0.9, base - 1],
          [x - 0.9, base - 1],
          [x - w, base],
        ]);
        each(c, (px, py) => head(px, py) && c.set(px, py, !head(px - 1, py) || !head(px, py - 1) ? GD.hi : px < x ? GD.l : GD.m));
      }
      const collar = rbox(12.6, 12.2, 16.4, 14.6, 0.6);
      each(c, (x, y) => collar(x, y) && c.set(x, y, x < 13.4 ? GD.l : x > 15.6 ? GD.d : GD.m));
    });

    thing('scythe', (c) => {
      // a scythe: a long snath of wood, a little bent, with two grips standing out from it, and at its top a long blade
      // curving to a point, its back dark and its edge honed bright, held by a ring of iron
      tube(
        c,
        smooth(
          [
            [22.6, 26.6],
            [22, 20],
            [21.2, 13],
            [21, 7],
            [21.4, 3.8],
          ],
          1,
        ),
        STEM,
      );
      tube(
        c,
        [
          [21.2, 19.6, 0.8],
          [19.4, 19, 0.8],
          [17.8, 18.4, 0.95],
        ],
        WD,
      );
      tube(
        c,
        [
          [21, 11.8, 0.8],
          [19.4, 11.2, 0.8],
          [18, 10.6, 0.95],
        ],
        WD,
      );
      const steel = inPoly([
        [22.6, 3],
        [18, 2.4],
        [13, 2.6],
        [8.6, 3.6],
        [5.2, 5.4],
        [2.8, 8.2],
        [6, 6.6],
        [10, 5.4],
        [14.4, 5],
        [18.6, 5.4],
        [22.4, 6.6],
      ]);
      each(c, (x, y) => steel(x, y) && c.set(x, y, !steel(x, y + 1) ? ST.hi : !steel(x, y - 1) ? ST.d : x < 12 ? ST.l : ST.m));
      const ring = rbox(19.8, 2.6, 22.8, 7.4, 0.6);
      each(c, (x, y) => ring(x, y) && c.set(x, y, x < 20.6 ? IR.l : y % 2 ? IR.m : IR.d));
    });
  }

  const GLOWB = T('#eafcff', '#a6e0f8', '#62acdc', '#3c72b4', '#2a4a80'), // a blue glow
    TEAL = T('#d4fff4', '#7ce4cc', '#3cb4a2', '#26847a', '#185a58'), // a green-blue stone
    WZ = T('#a4b8f0', '#6c88d6', '#4a64b4', '#344888', '#24305c'), // a wizard's blue
    IRN = T('#dfe2e8', '#b0b4bf', '#868a97', '#5f6270', '#42444f'); // armour
  /** The edge of a shape, n pixels deep. */
  const rimOf = (shape, n = 2) => (x, y) => {
    for (let k = 1; k <= n; k++) if (!shape(x - k, y) || !shape(x + k, y) || !shape(x, y - k) || !shape(x, y + k)) return true;
    return false;
  };

  /* ---------- shooting and throwing ---------- */
  {
    add('bow', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the space between the bow and its string stays open
      f(c) {
        // a longbow of yew: its limbs bending back from a grip bound in dark leather to tips of horn, the string taut
        // between them
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const t = -1 + i / 12;
          pts.push([8.8 + 9.6 * (1 - t * t), 14.6 + 11.8 * t, 0.7 + 0.65 * (1 - t * t)]);
        }
        tube(c, pts, (k) => (Math.abs(k - 0.5) < 0.1 ? CO : Math.abs(k - 0.5) > 0.45 ? DK : SY));
        c.col(8, 3, 26, CW.l);
        settle(c, 'bow');
      },
    });

    add('crossbow', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // its string and its stirrup stay open
      f(c) {
        // a crossbow seen from above, pointing to the right: a stock of dark wood broad at the butt, a bow of steel
        // across its front, the string drawn back to the nut, a bolt with red flights laid ready, a stirrup at the front
        const ax = 3.4,
          ay = 15.4,
          fx = 21.4,
          L = fx - ax;
        along(c, ax, ay, fx, ay, (u, v) => {
          if (u < 0 || u > L) return null;
          const h = u < 5.6 ? 2.5 - u * 0.12 : u > L - 3 ? 1.2 : 1.5;
          return Math.abs(v) <= h ? rodTone(STEM, v / h) : null;
        });
        const arc = [];
        for (let s = -9.6; s <= 9.6; s += 0.8) arc.push([fx - 0.6 - 0.05 * s * s, ay + s, 1.05 - 0.04 * Math.abs(s)]);
        tube(c, arc, ST);
        ringAt(c, fx + 3, ay, 1.8, 0.55, IR);
        const nut = [11.4, ay];
        for (const t of [arc[0], arc[arc.length - 1]]) c.line(Math.round(t[0]), Math.round(t[1]), Math.round(nut[0]), Math.round(nut[1]), CW.m);
        along(c, 11.8, ay, fx + 0.8, ay, (u, v, l) => {
          if (u < 0 || u > l) return null;
          const a = Math.abs(v);
          if (u > l - 2.2) return a <= (l - u) * 0.6 + 0.3 ? (v < 0 ? ST.hi : ST.m) : null;
          if (u < 2.8 && a <= 1.4) return a < 0.5 ? WD.l : v < 0 ? RD.l : RD.m;
          return a <= 0.5 ? WD.l : null;
        });
        egg(c, nut[0], nut[1], 1.1, 1.1, CW);
        settle(c, 'crossbow');
      },
    });

    thing('arrow', (c) => {
      // an arrow: a shaft of pale wood with a nock at its end, red flights with a white band across them, a binding of
      // black thread, a broad steel head
      along(c, 3.6, 26.6, 26.4, 3.8, (u, v, l) => {
        if (u < -0.4 || u > l) return null;
        const a = Math.abs(v);
        if (u > l - 5.6) return a <= (2.3 * (l - u)) / 5.6 + 0.01 ? (v < 0 ? ST.l : ST.m) : null;
        if (u > l - 6.8) return a <= 0.9 ? DK.m : null;
        if (u < 1) return a <= 0.8 ? DK.l : null;
        if (u < 7.4) {
          const w = u < 2.2 ? (u - 1) * 2 : 2.4 - (u - 2.2) * 0.3;
          if (a <= 0.6) return WD.m;
          if (a > w) return null;
          if (u > 4 && u < 4.9) return CW.l;
          return Math.floor(u * 1.5 - a) % 2 ? (v < 0 ? RD.l : RD.m) : v < 0 ? RD.m : RD.d;
        }
        return a <= 0.7 ? (v < 0 ? WD.l : WD.d) : null;
      });
    });

    thing(
      'boomerang',
      (c) => {
        // a boomerang of polished wood lying on the ground, its edge showing below it, bands of red ochre painted near
        // its ends and dots of white across its elbow
        const pts = smooth(
          [
            [25, 9.8],
            [20, 8.6],
            [14.6, 7.8],
            [10, 8],
            [7, 10.2],
            [7, 14.2],
            [8.6, 19],
            [11.6, 24.4],
          ],
          1,
        ).map(([x, y], i, a) => [x, y, 2 + 0.8 * Math.sin((Math.PI * i) / (a.length - 1))]);
        tube(
          c,
          pts.map(([x, y, r]) => [x, y + 1.3, r]),
          deep(LTH),
        );
        tube(c, pts, (k) => ((k > 0.06 && k < 0.13) || (k > 0.87 && k < 0.94) ? RD : LTH));
        dots(c, '7,12 8,10 10,9', CW.l);
      },
      {},
    );

    thing(
      'bomb',
      (c) => {
        // a bomb: a ball of black iron with the light caught on it, a cap of steel at its shoulder, a fuse of tarred
        // cord curling out of it, burning at its end
        egg(c, 13.6, 17.6, 8.4, 8.4, DK);
        dots(c, '9,12 10,11 9,13 11,11', KN.hi);
        along(c, 17.4, 11.6, 19.4, 9.6, (u, v, L) => (u >= 0 && u <= L && Math.abs(v) <= 2.1 ? rodTone(ST, v / 2.1) : null));
        tube(
          c,
          smooth(
            [
              [19.2, 9.6],
              [20.6, 7.4],
              [22.8, 6.2],
              [24, 4.4],
            ],
            0.7,
          ),
          STR,
        );
      },
      {
        after: (c) => {
          spark(c, 25, 4, FL.m, 2);
          motes(c, '23,2 27,6 22,4', FL.l);
        },
      },
    );
  }

  /* ---------- staffs and a wand ---------- */
  {
    thing(
      'staff-blue',
      (c) => {
        // a druid's staff: a twisted shaft of dark wood with leaves sprouting from it, its top split in three roots that
        // clutch a glowing blue orb
        tube(
          c,
          smooth(
            [
              [15.6, 26.8],
              [14.2, 22],
              [15, 17],
              [14, 12.6],
            ],
            1.2,
          ),
          (k, x, y) => (Math.floor((x * 0.6 + y * 0.9) / 1.6) % 3 ? STEM : CO),
        );
        tube(
          c,
          [
            [14.2, 12.6, 0.9],
            [14.6, 10.4, 0.8],
          ],
          STEM,
        );
        egg(c, 14.6, 7.2, 3.9, 3.9, GLOWB);
        each(c, (x, y) => Math.hypot(x - 14.2, y - 6.8) < 1.6 && c.set(x, y, GLOWB.hi));
        for (const arm of [
          [
            [13.8, 12.8],
            [11.6, 10.8],
            [10.2, 7.8],
            [10.6, 4.6],
            [12.2, 3],
          ],
          [
            [14.4, 12.6],
            [17.4, 10.8],
            [18.8, 7.6],
            [18.6, 4.6],
            [17, 3],
          ],
        ])
          tube(
            c,
            smooth(arm, 1).map(([x, y], i, a) => [x, y, 1 - (0.5 * i) / (a.length - 1)]),
            STEM,
          );
        leaf(c, 15.8, 19, -0.6, 3.6, 1.8, LF);
        leaf(c, 13.6, 22, Math.PI + 0.6, 3.2, 1.6, LF);
      },
      {
        after: (c) => {
          spark(c, 8, 5, GLOWB.l, 1);
          spark(c, 21, 8, GLOWB.l, 1);
          motes(c, '9,9 20,3', GLOWB.l);
        },
      },
    );

    thing(
      'staff-red',
      (c) => {
        // a fire staff: a straight rod of black iron banded with gold, and at its top a gold cradle of two horns holding
        // a red crystal shaped like a flame, with fire burning inside it
        upright(c, 14.5, 12.6, 25.4, () => 1, DK);
        for (const y of [16, 21]) upright(c, 14.5, y, y + 1, () => 1.4, GD);
        upright(c, 14.5, 25.6, 27, (y) => 1.2 - (y - 25.6) * 0.5, GD);
        const drop = (x, y, cx, y0, y1, w) => {
          const t = (y - y0) / (y1 - y0);
          if (t < 0 || t > 1) return false;
          const f = t < 0.62 ? Math.sin((Math.PI / 2) * (t / 0.62)) ** 1.1 : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2));
          return Math.abs(x - cx - (1 - t) * (1 - t) * 0.8) <= w * f;
        };
        each(c, (x, y) => {
          if (!drop(x, y, 14.5, 2.4, 12, 3.5)) return;
          if (drop(x, y, 14.5, 6.8, 11.2, 1.6)) return c.set(x, y, y < 9 ? FL.l : FL.hi);
          const s = (x - 14.5) / 3.5;
          c.set(x, y, !drop(x - 1, y, 14.5, 2.4, 12, 3.5) || !drop(x, y - 1, 14.5, 2.4, 12, 3.5) ? RD.hi : s < -0.3 ? RD.l : s < 0.35 ? RD.m : RD.d);
        });
        for (const m of [1, -1])
          tube(
            c,
            smooth(
              [
                [14, 12.8],
                [11.4, 11.6],
                [10, 9],
                [10.2, 6.2],
                [11.4, 4.8],
              ],
              1,
            ).map(([x, y], i, a) => [m > 0 ? x : 29 - x, y, 0.95 - (0.45 * i) / (a.length - 1)]),
            GD,
          );
        const collar = rbox(12.6, 11.6, 16.4, 13.8, 0.6);
        each(c, (x, y) => collar(x, y) && c.set(x, y, x < 13.4 ? GD.l : x > 15.6 ? GD.d : GD.m));
      },
      { after: (c) => motes(c, '11,2 18,3 16,1 20,6', FL.m) },
    );

    thing(
      'wand',
      (c) => {
        // a magic wand: a slim rod of pale wood with a carved dark handle and a ring of gold, a five-pointed gold star
        // at its tip, specks of light about it
        along(c, 5.2, 25.6, 18.4, 12.4, (u, v, L) => {
          if (u < -0.4 || u > L) return null;
          const r = 1.25 - (0.55 * u) / L;
          if (Math.abs(v) > r) return null;
          const s = v / r;
          if (u < 4.6) return Math.floor(u / 1.1) % 2 ? rodTone(CO, s) : rodTone(deep(CO), s);
          if (u < 5.8) return rodTone(GD, s);
          return rodTone(WD, s);
        });
        facets(c, inPoly(starPts(21.4, 9, 5, 5.6, 2.4, -Math.PI / 2)), 21.4, 9, 5, -Math.PI / 2, GD);
      },
      {
        after: (c) => {
          spark(c, 25, 17, YL.l, 1);
          spark(c, 15, 5, YL.l, 1);
          motes(c, '13,10 26,4 11,15', YL.m);
        },
      },
    );
  }

  /* ---------- digging ---------- */
  {
    thing('pickaxe', (c) => {
      // a miner's pick: a handle of pale wood with a grip bound in leather, a head of steel curving down to a point at
      // each end, a collar where they meet
      along(c, 16, 26.2, 14.4, 5.2, (u, v, L) =>
        u >= 0 && u <= L && Math.abs(v) <= 1.1 ? (u > 1 && u < 6.4 ? rodTone(Math.floor(u / 1.2) % 2 ? LTH : deep(LTH), v / 1.1) : rodTone(WD, v / 1.1)) : null,
      );
      tube(
        c,
        smooth(
          [
            [3.2, 10.4],
            [7.4, 6.4],
            [14.4, 4.2],
            [21.6, 6.4],
            [25.8, 10.4],
          ],
          1,
        ).map(([x, y], i, a) => [x, y, 0.45 + 1.25 * Math.sin((Math.PI * i) / (a.length - 1))]),
        ST,
      );
      const boss = rbox(12.6, 3, 16.4, 7.6, 0.8);
      each(c, (x, y) => boss(x, y) && c.set(x, y, x < 13.4 ? IR.hi : x > 15.6 ? IR.d : IR.l));
    });

    add('shovel', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the hole in its grip stays open
      f(c) {
        // a garden spade: a pointed blade of steel with a tread folded over its top and a crease up its middle, a
        // socket, a shaft of pale wood, a grip shaped like a D
        along(c, 4.4, 26.6, 24.6, 4.4, (u, v, L) => {
          const a = Math.abs(v);
          if (u < 0 || u > L) return null;
          if (u < 9.6) {
            const h = u < 4.6 ? 4 * Math.sin((u / 4.6) * (Math.PI / 2)) ** 0.7 : u > 8.6 ? 4.3 : 4;
            if (a > h) return null;
            if (u > 8.6) return v < 0 ? ST.m : ST.d;
            if (u > 5 && a < 0.5) return ST.d;
            return v < -h + 1.2 || u < 1.2 ? ST.hi : v < 0 ? ST.l : ST.m;
          }
          if (u < 12.6) return a <= 1.8 - (u - 9.6) * 0.23 ? rodTone(IR, v / 1.8) : null;
          if (u < L - 5.4) return a <= 1 ? rodTone(WD, v) : null;
          if (u > L - 1.4) return a <= 2.8 ? (v < 0 ? WD.l : WD.m) : null;
          const pv = 0.4 + (u - (L - 5.4)) * 0.55;
          return Math.abs(a - pv) <= 0.6 ? (v < 0 ? WD.l : WD.d) : null;
        });
        settle(c, 'shovel');
      },
    });
  }

  /* ---------- shields: a round one, a kite, a heater ---------- */
  {
    thing('shield-wood', (c) => {
      // a round shield of planks: an iron rim nailed round it, a domed iron boss in its middle, the planks each a little
      // different in tone, with grain in them
      const cx = 14.5,
        cy = 14.6,
        R = 11.4;
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > R) return;
        const l = 0.62 + 0.5 * (litAt((x - cx) / (R + 7), (y - cy) / (R + 7)) - 0.62);
        if (d > R - 1.5) return c.set(x, y, toneOf(IR, l + 0.15));
        if ([7, 11, 15, 19, 23].includes(x)) return c.set(x, y, STEM.dd);
        const k = x < 7 ? 0 : x < 11 ? 1 : x < 15 ? 2 : x < 19 ? 3 : x < 23 ? 4 : 5,
          col = toneOf(STEM, l + [0.06, -0.08, 0.1, -0.04, 0.08, -0.1][k]);
        c.set(x, y, (x * 7 + y * 3 + k * 5) % 13 === 0 ? step(STEM, col) : col);
      });
      egg(c, cx, cy, 3.4, 3.4, IR);
      c.set(13, 13, ST.hi);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + Math.PI / 8;
        c.set(Math.round(cx + Math.cos(a) * (R - 0.8)), Math.round(cy + Math.sin(a) * (R - 0.8)), ST.hi);
      }
    });

    thing('shield-iron', (c) => {
      // a kite shield: a steel rim round a field painted blue, a silver chevron across it, rivets round its edge
      const kite = inPoly([
          [4.4, 5.6],
          [6, 3.6],
          [10, 2.6],
          [14.5, 2.4],
          [19, 2.6],
          [23, 3.6],
          [24.6, 5.6],
          [24.2, 10],
          [22.6, 15],
          [19.6, 20],
          [14.5, 26.8],
          [9.4, 20],
          [6.4, 15],
          [4.8, 10],
        ]),
        rim = rimOf(kite);
      each(c, (x, y) => {
        if (!kite(x, y)) return;
        const l = 0.62 + 0.55 * (litAt((x - 14.5) / 17, (y - 13) / 22) - 0.62);
        if (rim(x, y)) return c.set(x, y, toneOf(ST, l + 0.12));
        const yc = 9.4 + 0.86 * Math.abs(x - 14.5);
        if (Math.abs(y - yc) <= 1.5) return c.set(x, y, y < yc - 0.6 ? SV.hi : y > yc + 0.6 ? SV.m : SV.l);
        c.set(x, y, toneOf(BL, l));
      });
      dots(c, '7,4 14,3 22,4 5,9 24,9 7,15 22,15 11,21 18,21', ST.hi);
    });

    thing('shield-gold', (c) => {
      // a heater shield: a rim of gold round a field of red, a golden sun with eight rays in the middle of it
      const heater = inPoly([
          [4.4, 3.4],
          [24.6, 3.4],
          [24.6, 12],
          [23.6, 17],
          [20.6, 22],
          [14.5, 26.8],
          [8.4, 22],
          [5.4, 17],
          [4.4, 12],
        ]),
        rim = rimOf(heater),
        rays = inPoly(starPts(14.5, 12.6, 8, 6.8, 3.4, -Math.PI / 2));
      each(c, (x, y) => {
        if (!heater(x, y)) return;
        const l = 0.62 + 0.55 * (litAt((x - 14.5) / 17, (y - 13) / 22) - 0.62);
        c.set(x, y, rim(x, y) ? toneOf(GD, l + 0.12) : toneOf(RD, l));
      });
      facets(c, (x, y) => rays(x, y) && !rim(x, y), 14.5, 12.6, 8, -Math.PI / 2, GD);
      egg(c, 14.5, 12.6, 3, 3, GD);
      dots(c, '6,5 23,5 6,14 23,14 14,24', GD.hi);
    });
  }

  /* ---------- armour ---------- */
  {
    thing('helmet', (c) => {
      // an iron great helm seen from the front: a flat-topped barrel, a raised strip down its middle, two slits to see
      // through, rows of holes to breathe through, rivets round its brow and its foot
      const helm = inPoly([
        [6.4, 7],
        [7.8, 4.8],
        [10.4, 3.6],
        [14.5, 3.2],
        [18.6, 3.6],
        [21.2, 4.8],
        [22.6, 7],
        [22.8, 21.6],
        [21.8, 25.2],
        [14.5, 26.8],
        [7.2, 25.2],
        [6.2, 21.6],
      ]);
      each(c, (x, y) => {
        if (!helm(x, y)) return;
        const u = (x - 6.2) / 16.6;
        if (y < 7) return c.set(x, y, u < 0.4 ? IRN.hi : u < 0.75 ? IRN.l : IRN.m);
        if (y === 7) return c.set(x, y, IRN.d);
        c.set(x, y, band(u, IRN));
      });
      for (let y = 4; y <= 25; y++) {
        if (!helm(14, y)) continue;
        c.set(13, y, IRN.hi);
        c.set(14, y, IRN.l);
        c.set(15, y, IRN.d);
      }
      for (const [x0, x1] of [
        [8, 12],
        [16, 20],
      ]) {
        c.row(11, x0, x1, GAP);
        c.row(12, x0, x1, GAP);
        c.row(13, x0, x1, IRN.hi);
      }
      dots(c, '8,17 10,17 8,19 10,19 8,21 10,21 19,17 21,17 19,19 21,19 19,21 21,21', GAP);
      dots(c, '8,9 11,9 18,9 21,9 9,23 12,23 17,23 20,23', IRN.hi);
      dots(c, '8,10 11,10 18,10 21,10 9,24 12,24 17,24 20,24', IRN.dd);
    });

    thing('helmet-gold', (c) => {
      // a golden helm of the old style seen from the front: a smooth dome under a crest of red horsehair, a ridge over
      // the brows, cheek guards that come down almost to meet, leaving a dark opening like a T for the eyes, the nose
      // and the mouth
      const crest = (x, y) => y >= 1.8 && y <= 6 && (((x - 14.5) / 5.4) ** 2 + ((y - 3.9) / 2.3) ** 2 <= 1 || (Math.abs(x - 14.5) <= 1.6 && y >= 3.9));
      each(c, (x, y) => crest(x, y) && c.set(x, y, !crest(x, y - 1) ? RD.l : x < 12 ? (x % 2 ? RD.l : RD.m) : x % 2 ? RD.m : RD.d));
      const outer = inPoly([
          [6.2, 13],
          [6.8, 9.6],
          [8.8, 7],
          [11.6, 5.6],
          [14.5, 5.2],
          [17.4, 5.6],
          [20.2, 7],
          [22.2, 9.6],
          [22.8, 13],
          [22.6, 20.4],
          [21.2, 24.6],
          [18.6, 26.8],
          [10.4, 26.8],
          [7.8, 24.6],
          [6.4, 20.4],
        ]),
        nose = (x, y) => y >= 11.8 && y < 16.6 && Math.abs(x - 14.5) <= 0.9,
        gap = (x, y) =>
          !nose(x, y) && (ov(10.8, 14.2, 2.9, 1.5)(x, y) || ov(18.2, 14.2, 2.9, 1.5)(x, y) || (y >= 15 && y <= 17 && Math.abs(x - 14.5) <= 2.4) || (y >= 16.6 && Math.abs(x - 14.5) <= 1.1 + (y - 16.6) * 0.12));
      each(c, (x, y) => {
        if (!outer(x, y)) return;
        if (gap(x, y)) return c.set(x, y, GAP);
        if (y === 11 && x >= 8 && x <= 21) return c.set(x, y, GD.hi);
        if (y === 12 && x >= 8 && x <= 21) return c.set(x, y, GD.d);
        c.set(x, y, toneOf(GD, litAt((x - 14.5) / 10, (y - 13) / 14)));
      });
      c.rect(13, 5, 16, 5, GD.m);
    });

    thing('chestplate', (c) => {
      // a breastplate of steel shaped to the chest with a ridge down its middle, its neck and arm holes rolled, leather
      // straps with buckles at the shoulders, three lames below the waist riveted at their ends
      for (let k = 0; k < 3; k++) {
        const y0 = 20.4 + 2.2 * k,
          hw = 7.8 + 0.6 * k,
          bot = (x) => y0 + 2.4 + 0.6 * (1 - ((x - 14.5) / hw) ** 2);
        each(c, (x, y) => {
          if (Math.abs(x - 14.5) > hw || y < y0 || y > bot(x)) return;
          c.set(x, y, y < y0 + 1 ? IRN.l : y > bot(x) - 1 ? IRN.dd : band((x - 14.5 + hw) / (2 * hw), IRN));
        });
        dots(c, `${Math.round(14.5 - hw + 1)},${Math.round(y0 + 1.4)} ${Math.round(14.5 + hw - 1)},${Math.round(y0 + 1.4)}`, IRN.hi);
      }
      const plate = inPoly(
        both([
          [14.5, 6.6],
          [12.6, 5.8],
          [11.4, 3.8],
          [8, 4.2],
          [5, 5.4],
          [3.8, 7.2],
          [5, 8.6],
          [6.6, 10.4],
          [7.6, 13],
          [7.4, 16.4],
          [7, 19.6],
          [9, 20.6],
          [12, 21],
          [14.5, 21.2],
        ]),
      );
      each(c, (x, y) => {
        if (!plate(x, y)) return;
        if (!plate(x, y - 1)) return c.set(x, y, IRN.hi);
        if (!plate(x, y - 2) && y < 14) return c.set(x, y, IRN.dd);
        if (x === 14 && y < 20) return c.set(x, y, IRN.hi);
        if (x === 15 && y < 20) return c.set(x, y, IRN.d);
        c.set(x, y, band((x - 3.8) / 21.4, IRN));
      });
      for (const x of [7, 20]) {
        c.rect(x, 3, x + 2, 6, LTH.m);
        c.col(x, 3, 6, LTH.l);
        c.set(x + 1, 5, GD.l);
      }
    });

    thing('boot', (c) => {
      // a tall boot of brown leather seen from the side, its toe to the left: its top turned down in a cuff, two
      // straps buckled round the leg, a heel and a sole of dark leather
      const leg = inPoly([
          [10, 7.6],
          [20.4, 7.6],
          [20.6, 14],
          [21, 20.6],
          [21.6, 24.6],
          [21.8, 26.8],
          [16.6, 26.8],
          [16.2, 25.2],
          [13.2, 25.2],
          [12.4, 26.8],
          [4.4, 26.8],
          [3, 25.8],
          [2.8, 23.8],
          [4.2, 22],
          [6.6, 20.6],
          [9, 19.2],
          [10.4, 17],
        ]),
        cuff = rbox(9.2, 2.6, 21.4, 8.6, 0.8);
      cloth(c, leg, LTH);
      each(c, (x, y) => {
        if (!leg(x, y)) return;
        if (x >= 16.4 && y >= 23.6) return c.set(x, y, y < 24.4 ? DK.l : DK.m);
        if (y >= 25.6) return c.set(x, y, y < 26.4 ? DK.l : DK.d);
      });
      for (const y0 of [11, 15.4])
        each(c, (x, y) => leg(x, y) && y >= y0 && y <= y0 + 1.4 && c.set(x, y, y < y0 + 0.6 ? CO.l : CO.d));
      for (const y0 of [11, 15]) {
        c.rect(17, y0, 19, y0 + 2, GD.l);
        c.set(18, y0 + 1, CO.d);
        c.set(19, y0 + 2, GD.d);
      }
      cloth(c, cuff, pale(LTH));
      each(c, (x, y) => cuff(x, y) && !cuff(x, y + 1) && c.set(x, y, LTH.dd));
      c.row(3, 10, 20, LTH.m);
      dots(c, '5,22 6,21 4,23', LTH.hi);
    });

    thing('gauntlet', (c) => {
      // a gauntlet of steel plates seen from the back of the hand: a flared cuff with a rolled edge, overlapping plates
      // over the hand, four fingers of jointed scales, a thumb turned out to the side
      for (const [x0, x1, top] of [
        [8.6, 10.8, 5.2],
        [11.4, 13.8, 3.4],
        [14.4, 16.8, 3.8],
        [17.4, 19.6, 5.8],
      ]) {
        const f = rbox(x0, top, x1, 13, 1.1);
        each(c, (x, y) => {
          if (!f(x, y)) return;
          c.set(x, y, Math.round(y - top) % 3 === 2 ? IRN.dd : x < x0 + 0.9 ? IRN.l : x > x1 - 0.9 ? IRN.d : IRN.m);
        });
      }
      const thumb = inPoly([
        [8.8, 18],
        [5, 14.2],
        [3.6, 11.4],
        [4.8, 10.4],
        [6.8, 12],
        [9.4, 14.6],
      ]);
      each(c, (x, y) => {
        if (!thumb(x, y)) return;
        c.set(x, y, !thumb(x - 1, y) || !thumb(x, y - 1) ? IRN.l : !thumb(x + 1, y) || !thumb(x, y + 1) ? IRN.d : IRN.m);
      });
      c.line(5, 14, 7, 12, IRN.dd);
      const hand = rbox(8.4, 11.6, 20.8, 20.4, 1.6);
      each(c, (x, y) => {
        if (!hand(x, y)) return;
        if (y < 12.6) return c.set(x, y, IRN.hi);
        if ([14.6, 17.4].some((b) => Math.abs(y - b) < 0.5)) return c.set(x, y, IRN.dd);
        if ([15.6, 18.4].some((b) => Math.abs(y - b) < 0.5)) return c.set(x, y, IRN.l);
        c.set(x, y, band((x - 8.4) / 12.4, IRN));
      });
      const cuff = inPoly([
        [9, 19.6],
        [20, 19.6],
        [22.6, 27],
        [6.4, 27],
      ]);
      each(c, (x, y) => {
        if (!cuff(x, y)) return;
        if (y >= 25.6) return c.set(x, y, y < 26.4 ? IRN.hi : IRN.d);
        if (y < 20.6) return c.set(x, y, IRN.dd);
        c.set(x, y, band((x - 6.4) / 16.2, IRN));
      });
    });
  }

  /* ---------- jewels and a hat ---------- */
  {
    add('ring-ruby', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the hole through the ring stays open
      f(c) {
        // a gold ring with a ruby: the band seen a little from above, a cup of gold on top of it holding a cushion-cut
        // ruby in four claws
        ringAt(c, 14.5, 19.2, 8.2, 1.5, GD, 5.4);
        const cup = inPoly([
          [11.2, 12.2],
          [17.8, 12.2],
          [16.4, 15.2],
          [12.6, 15.2],
        ]);
        each(c, (x, y) => cup(x, y) && c.set(x, y, x < 13 ? GD.l : x > 16 ? GD.d : GD.m));
        const cx = 14.5,
          cy = 9.6;
        each(c, (x, y) => {
          const u = (x - cx) / 3.9,
            v = (y - cy) / 3.1,
            r = Math.hypot(u, v);
          if (r > 1) return;
          if (r < 0.48) return c.set(x, y, u + v < -0.3 ? RD.hi : RD.l);
          const a = Math.atan2(v, u),
            k = Math.floor((a + Math.PI) / (Math.PI / 4)),
            lit = -(Math.cos(a) * 0.6 + Math.sin(a) * 0.8);
          c.set(x, y, lit > 0.3 ? (k % 2 ? RD.l : RD.m) : lit > -0.3 ? (k % 2 ? RD.m : RD.d) : k % 2 ? RD.d : RD.dd);
        });
        for (const [x, y] of [
          [11, 7],
          [18, 7],
          [11, 11],
          [18, 11],
        ]) {
          c.set(x, y, GD.l);
          c.set(x, y + 1, GD.m);
        }
        settle(c, 'ring-ruby');
      },
    });

    add('amulet', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // the space inside its chain stays open
      f(c) {
        // an amulet on a gold chain: the chain hanging in a V to a small loop, a round medallion with a raised rim and a
        // ring of beads, a green-blue stone in the middle of it
        for (const m of [1, -1])
          tube(
            c,
            smooth(
              [
                [5.6, 2.8],
                [7.4, 6.4],
                [10.4, 9.6],
                [13.6, 12],
              ],
              0.75,
            ).map(([x, y]) => [m > 0 ? x : 29 - x, y, 0.75]),
            (k) => (Math.floor(k * 14) % 2 ? GD : deep(GD)),
          );
        ringAt(c, 14.5, 12.8, 1.4, 0.55, GD);
        const cx = 14.5,
          cy = 19.8;
        each(c, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 6.4) return;
          const l = litAt((x - cx) / 6.4, (y - cy) / 6.4);
          c.set(x, y, d > 5.2 ? toneOf(GD, l) : toneOf(GD, 0.45 - (l - 0.62) * 0.6));
        });
        for (let k = 0; k < 12; k++) {
          const a = (k * Math.PI) / 6;
          c.set(Math.round(cx + Math.cos(a) * 4.2), Math.round(cy + Math.sin(a) * 4.2), GD.hi);
        }
        egg(c, cx, cy, 2.7, 2.7, TEAL);
        c.set(13, 18, TEAL.hi);
        settle(c, 'amulet');
      },
    });

    thing('crown', (c) => {
      // a crown of gold seen a little from above: a band set with a red stone between two blue ones and pearls, five
      // points rising from it each tipped with a pearl, the points of its far side showing darker between them
      const yTop = (x) => 15.6 + 1.6 * (1 - ((x - 14.5) / 10.2) ** 2),
        yBot = (x) => 22 + 1.6 * (1 - ((x - 14.5) / 10.2) ** 2);
      for (const [x, tip] of [
        [7.8, 9],
        [12.2, 7.2],
        [16.8, 7.2],
        [21.2, 9],
      ]) {
        const tri = inPoly([
          [x - 2, yTop(x) - 1.4],
          [x + 2, yTop(x) - 1.4],
          [x, tip],
        ]);
        each(c, (px, py) => tri(px, py) && c.set(px, py, px < x ? GD.d : GD.dd));
      }
      for (const [x, tip] of [
        [5.4, 9.2],
        [10, 7.4],
        [14.5, 5.4],
        [19, 7.4],
        [23.6, 9.2],
      ]) {
        const tri = inPoly([
          [x - 2.5, yTop(x) + 0.5],
          [x + 2.5, yTop(x) + 0.5],
          [x, tip],
        ]);
        each(c, (px, py) => tri(px, py) && c.set(px, py, px < x - 0.3 ? GD.l : px > x + 0.3 ? GD.m : GD.hi));
        egg(c, x, tip - 0.4, 1.3, 1.3, CW);
      }
      each(c, (x, y) => {
        if (x < 4.2 || x > 24.8 || y < yTop(x) || y > yBot(x)) return;
        c.set(x, y, y < yTop(x) + 1 ? GD.hi : y > yBot(x) - 1 ? GD.d : band((x - 4.2) / 20.6, GD));
      });
      egg(c, 14.5, 19.8, 1.9, 1.5, RD);
      egg(c, 9, 19.4, 1.5, 1.3, BL);
      egg(c, 20, 19.4, 1.5, 1.3, BL);
      dots(c, '6,19 12,20 17,20 23,19', CW.hi);
    });

    thing('wizard-hat', (c) => {
      // a wizard's hat of deep blue: a wide brim, a tall cone that bends over at its tip, a gold band round it with a
      // crescent moon over it, small stars sown over the cone
      each(c, (x, y) => {
        if (!ov(14.5, 23.4, 12, 3.2)(x, y)) return;
        c.set(x, y, ov(14.5, 22.8, 11.2, 2.4)(x, y) ? (x < 10 ? WZ.l : x > 20 ? WZ.d : WZ.m) : WZ.dd);
      });
      const cone = inPoly([
        [7.6, 22.4],
        [9.4, 15],
        [11, 9.6],
        [13, 5.8],
        [16.6, 3.4],
        [20.4, 3.2],
        [23.6, 5.2],
        [20.2, 4.8],
        [17.2, 5.6],
        [16, 8.2],
        [18.2, 15],
        [21.4, 22.4],
      ]);
      const rows = {};
      each(c, (x, y) => {
        if (!cone(x, y)) return;
        rows[y] = rows[y] || [99, -1];
        rows[y][0] = Math.min(rows[y][0], x);
        rows[y][1] = Math.max(rows[y][1], x);
      });
      each(c, (x, y) => {
        if (!cone(x, y)) return;
        const [a, b] = rows[y];
        if (y < 7 && !cone(x, y - 1)) return c.set(x, y, WZ.l);
        if (y >= 19 && y <= 20) return c.set(x, y, band(b > a ? (x - a) / (b - a) : 0.5, GD));
        c.set(x, y, band(b > a ? (x - a) / (b - a) : 0.5, WZ));
      });
      each(c, (x, y) => cone(x, y) && ov(13.6, 13.4, 2.3, 2.3)(x, y) && !ov(14.6, 12.6, 1.9, 1.9)(x, y) && c.set(x, y, GD.l));
      dots(c, '12,17 16,10 15,7 18,4 17,17 11,11', YL.l);
      dots(c, '13,8 17,15', YL.hi);
    });
  }

  return done();
};
