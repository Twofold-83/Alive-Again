/* Adventure & holidays, part 2 — the law and the ninja (handcuffs, a badge, a throwing star, nunchucks, a sword), the
 * fair and the circus (a lantern, juggling balls, a unicycle, a ring of fire, a rabbit in a hat), camping (a sleeping
 * bag, a marshmallow on a stick, a boot, a canteen, a pocket knife), Christmas (a stocking, a candy cane, a bauble, a
 * snow globe, a gingerbread man, a sleigh), Halloween (a lantern pumpkin, a bag of sweets, candy corn), Easter (three
 * painted eggs, a basket, a chocolate bunny) and the rest (fireworks, a box of chocolates, a big wheel), drawn again
 * finer than the stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each. The helpers are
 * the ones of meals-3, play-3 and adventure-1. */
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

  const RW = T('#e8b888', '#c48c5c', '#a06c44', '#784e32', '#523422'), // reddish wood
    FT = T('#a4b46c', '#7c8c4c', '#5c6c3a', '#42502c', '#2e3a22'), // army felt
    GG = T('#c4e07c', '#94c054', '#6c9c3c', '#4c7430', '#345224'); // the grass in a basket

  /* ---------- the law, and ninjas ---------- */
  {
    add('handcuffs', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // a thin outline, so that the links of the chain stay apart
      f(c) {
        // two cuffs of round steel
        ringAt(c, 8.2, 19.6, 4.6, 1.2, ST);
        ringAt(c, 20.8, 19.6, 4.6, 1.2, ST);
        // a lock on each, where its arm goes in, a keyhole in it
        for (const x0 of [9, 17]) {
          c.rect(x0, 12, x0 + 3, 14, ST.m);
          c.row(12, x0, x0 + 3, ST.hi);
          c.col(x0, 13, 14, ST.l);
          c.col(x0 + 3, 13, 14, ST.d);
          c.set(x0 + (x0 < 14 ? 1 : 2), 13, DK.dd);
        }
        // the chain: a swivel on each lock, a link between them
        ringAt(c, 11, 10, 1, 0.45, ST);
        ringAt(c, 18, 10, 1, 0.45, ST);
        ringAt(c, 14.5, 8.5, 1.5, 0.5, ST);
        settle(c, 'handcuffs');
      },
    });

    icon('police-badge', (c) => {
      const shield = inPoly([[14.5, 2.4], [17.4, 4.4], [21, 3.4], [25.4, 4.6], [25.6, 9.4], [24.2, 15], [20.6, 21.4], [14.5, 26.6], [8.4, 21.4], [4.8, 15], [3.4, 9.4], [3.6, 4.6], [8, 3.4], [11.6, 4.4]]);
      form(c, shield, GD, -0.15);
      // a raised rim, a groove inside it
      each(c, (x, y) => {
        if (!shield(x, y)) return;
        const edge = !shield(x - 1, y) || !shield(x + 1, y) || !shield(x, y - 1) || !shield(x, y + 1),
          inner = !shield(x - 2, y) || !shield(x + 2, y) || !shield(x, y - 2) || !shield(x, y + 2);
        if (edge) c.set(x, y, x + y < 29 ? GD.hi : GD.d);
        else if (inner) c.set(x, y, x + y < 29 ? GD.d : GD.l);
      });
      // a disc of blue enamel in a ring, a star on it
      each(c, (x, y) => ov(14.5, 12.4, 7.7, 7.7)(x, y) && c.set(x, y, x + y < 27 ? GD.l : GD.d));
      egg(c, 14.5, 12.4, 6.8, 6.8, deep(MBL));
      const star = ['....XX....', '....XX....', '...XXXX...', 'XXXXXXXXXX', '.XXXXXXXX.', '..XXXXXX..', '..XXXXXX..', '.XXX..XXX.', '.XX....XX.'];
      star.forEach((r, j) => [...r].forEach((ch, i) => ch === 'X' && c.set(10 + i, 8 + j, i < 5 ? GD.hi : GD.l)));
      // a ribbon across its foot, with nothing written on it
      for (let x = 5; x <= 24; x++) {
        const notch = x === 5 || x === 24;
        c.set(x, 20, notch ? GD.d : GD.l);
        c.set(x, 21, GD.m);
        c.set(x, 22, notch ? GD.d : GD.d);
      }
      hole(c, 5, 21);
      hole(c, 24, 21);
    });

    icon('shuriken', (c) => {
      const a0 = -Math.PI / 2 + 0.26,
        star = inPoly(starPts(14.5, 15, 4, 12.4, 3.4, a0));
      facets(c, star, 14.5, 15, 4, a0, ST);
      each(c, (x, y) => {
        const d = Math.hypot(x - 14.5, y - 15);
        if (d < 1.5) hole(c, x, y);
        else if (d < 2.6) c.set(x, y, x + y < 29.5 ? ST.d : ST.hi); // the bevel round the hole
      });
    });

    icon('nunchucks', (c) => {
      // the chain, hung between the two sticks
      const ch = bez([9.8, 8.4], [14.8, 0.8], [19.6, 9], 14);
      for (const [i, [x, y]] of ch.entries()) {
        c.set(Math.round(x), Math.round(y), i % 2 ? ST.l : ST.d);
        if (i % 3 === 0) c.set(Math.round(x), Math.round(y) + 1, ST.m);
      }
      // two sticks of wood, capped in steel at the chain end, a band to grip by
      for (const [a, b] of [[[7.6, 26.4, 2.1], [9.6, 10.4, 2.1]], [[24.8, 26.4, 2.1], [19.6, 11, 2.1]]]) {
        tube(c, rod(a, b, 12), RW);
        const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 2.15];
        tube(c, rod(at(0.18), at(0.24), 2), deep(RW));
        tube(c, rod(at(0.32), at(0.38), 2), deep(RW));
        tube(c, rod(at(0.96), at(1.06), 2), ST);
      }
    });

    icon('katana', (c) => {
      // the blade, curved a little, its edge bright
      tube(c, bez([10.6, 19.4, 1.3], [19.4, 12.6, 1.3], [26.6, 2.8, 0.4], 30), { l: ST.hi, m: ST.l, d: ST.m, dd: ST.d });
      const q = (a, b, d, t) => a * (1 - t) ** 2 + 2 * b * t * (1 - t) + d * t * t;
      for (let t = 0.1; t < 0.9; t += 0.04) {
        const x = q(10.6, 19.4, 26.6, t),
          y = q(19.4, 12.6, 2.8, t);
        c.set(Math.round(x + 0.5), Math.round(y + 0.6), Math.sin(t * 40) > 0 ? CW.hi : ST.l); // the wavy line of its temper
      }
      // the collar, the round guard
      form(c, rot(ov(10.4, 19.6, 0.9, 1.5), 10.4, 19.6, 0.87), GD);
      form(c, rot(ov(9.2, 20.8, 3.4, 1.1), 9.2, 20.8, 0.87), DK, -0.2);
      each(c, (x, y) => rot(ov(9.2, 20.8, 3.4, 1.1), 9.2, 20.8, 0.87)(x, y) && !rot(ov(9.2, 20.8, 2.4, 0.4), 9.2, 20.8, 0.87)(x, y) && x + y < 30 && c.set(x, y, GD.m));
      // the grip, bound in black cord over pale skin, a cap on its end
      const grip = rod([8.2, 22, 1.5], [3.8, 26.4, 1.4], 10);
      tube(c, grip, DK);
      each(c, (x, y) => tubeAt(grip, x, y).q <= 0.6 && (x + y) % 2 === 0 && c.set(x, y, CW.d));
      form(c, ov(3.6, 26.6, 1.4, 1.2), GD);
    });
  }

  /* ---------- festivals and the circus ---------- */
  {
    icon('paper-lantern', (c) => {
      const cx = 14.5,
        half = profile([[5, 4.4], [7, 7.6], [10, 9.4], [14.6, 9.9], [19, 9.4], [22, 7.6], [24, 4.4]]);
      for (let y = 5; y <= 24; y++) {
        const h = half(y),
          v = (y - 14.6) / 9.8;
        for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) {
          const u = (x - cx) / h,
            I = (1 - u * u) * (1 - v * v) * 0.95 + 0.12 * (-u - v),
            rib = [-0.92, -0.62, -0.31, 0, 0.31, 0.62, 0.92].some((k) => Math.abs(u - k) < 0.07),
            col = I > 0.72 ? OR.l : I > 0.5 ? RC.l : I > 0.26 ? RC.m : I > 0.08 ? RC.d : RC.dd; // lit from within
          c.set(x, y, rib || y === 10 || y === 19 ? step(RC, col === OR.l ? RC.l : col, 1) : col);
        }
      }
      // its caps, the loop it hangs by, its tassel
      for (const [y0, y1] of [[3, 5], [24, 25]]) {
        c.rect(10, y0, 19, y1, DK.m);
        c.row(y0, 10, 19, GD.m);
        c.set(10, y0, GD.l);
      }
      c.rect(14, 2, 15, 2, DK.l);
      c.rect(14, 26, 15, 26, GD.m);
      dots(c, '13,27 14,27 15,27 16,27', RC.m);
    });

    icon('juggling-balls', (c) => {
      const jb = (cx, cy, R, p, q, rx, ry) => ball(c, cx, cy, R, (px, py, pz) => ((px > 0) ^ (py > 0) ^ (pz > 0) ? p : q), rx, ry);
      jb(9.2, 21.4, 5.6, RC, YL, 0.5, 0.3);
      jb(20, 21.4, 5.6, MBL, CW, 0.4, -0.5);
      jb(14.8, 12.4, 5.4, LT, PU, 0.8, 0.9);
    });

    const UW = [14.5, 19.4, 7.8]; // the unicycle's wheel: its hub and its size
    add('unicycle', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // a thin outline, so that the wheel stays open between its spokes
      f(c) {
        const [hx, hy, R] = UW;
        // the wheel: a black tyre, a steel rim (its spokes are drawn after the outline)
        each(c, (x, y) => {
          const d = Math.hypot(x - hx, y - hy);
          if (d > R) return;
          if (d > R - 1.6) c.set(x, y, x + y < hx + hy - 4 ? DK.l : DK.m);
          else if (d > R - 2.5) c.set(x, y, x + y < hx + hy ? ST.l : ST.d);
        });
        // the fork down to the hub, its crown, the post and the saddle
        tube(c, rod([14.5, 9.6, 0.9], [14.5, hy, 0.8], 10), ST);
        c.rect(12, 9, 17, 10, ST.m);
        c.row(9, 12, 17, ST.l);
        c.col(17, 9, 10, ST.d);
        tube(c, rod([14.5, 5.4, 0.8], [14.5, 9, 0.8], 4), ST);
        form(c, inPoly([[8.4, 4.4], [12, 3], [18.6, 3.4], [21.2, 4.8], [18.2, 6.4], [11, 6.4]]), RC, -0.2);
        c.row(6, 11, 18, DK.m);
        // the hub, a crank and its pedal
        form(c, ov(hx, hy, 1.5, 1.5), GD);
        tube(c, rod([hx, hy, 0.7], [18.6, 23.2, 0.7], 6), ST);
        c.rect(17, 23, 21, 24, DK.m);
        c.row(23, 17, 21, DK.l);
        within(c, 'unicycle');
      },
      after(c) {
        const [hx, hy, R] = UW;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + 0.39;
          for (let r = 2; r <= R - 2.6; r += 0.5) {
            const x = Math.round(hx + Math.cos(a) * r),
              y = Math.round(hy + Math.sin(a) * r);
            if ((Math.abs(x - 14.5) > 1 || y > hy + 1) && seg(x, y, hx, hy, 18.6, 23.2) > 1.3) c.set(x, y, ST.m); // not over the fork or the crank
          }
        }
      },
    });

    icon('ring-of-fire', (c) => {
      const cx = 14.5,
        cy = 14.8,
        R = 6.4;
      // the stand
      c.rect(14, 21, 15, 25, ST.m);
      c.col(14, 21, 25, ST.l);
      c.rect(8, 26, 21, 27, DK.m);
      c.row(26, 8, 21, DK.l);
      ringAt(c, cx, cy, R, 1, ST); // the hoop
      // tongues of flame rising from all round it, but not from under it, where the stand is
      const tongues = [];
      for (let k = 0; k < 16; k++) {
        const th = (k / 16) * 2 * Math.PI + 0.2;
        if (Math.sin(th) > 0.8) continue;
        tongues.push([cx + Math.cos(th) * (R + 0.4), cy + Math.sin(th) * (R + 0.4), 3.4 + ((k * 7) % 5) * 0.5]);
      }
      each(c, (x, y) => {
        let f = -1;
        for (const [tx, ty, h] of tongues) {
          const up = ty + 1.4 - y;
          if (up < 0 || up > h) continue;
          const w = 2 * (1 - up / h) ** 0.6 + 0.2,
            dx = Math.abs(x - tx - Math.sin(up * 0.9 + tx) * 0.5);
          if (dx <= w) f = Math.max(f, 1 - Math.max(up / h, dx / w));
        }
        if (f >= 0) c.set(x, y, f > 0.62 ? FL.hi : f > 0.4 ? FL.l : f > 0.2 ? FL.m : FL.d);
      });
      ringAt(c, cx, cy, R - 0.5, 0.5, ST); // the inside edge of the hoop, steel through the fire
    });

    icon('rabbit-in-hat', (c) => {
      // the hat, upside down on the table, a red band by its brim
      upright(c, 14.5, 16, 27, () => 6.4, DK);
      upright(c, 14.5, 17, 19, () => 6.4, RC);
      egg(c, 14.5, 15.4, 10.4, 2.4, DK);
      each(c, (x, y) => ov(14.5, 15.1, 7.4, 1.4)(x, y) && c.set(x, y, GAP)); // the dark inside of it
      // the rabbit coming out of it: ears, a head, paws on the brim
      form(c, rot(ov(12.2, 6.4, 1.6, 3.8), 12.2, 6.4, -0.2), CW, -0.2);
      form(c, rot(ov(16.9, 6.2, 1.6, 3.8), 16.9, 6.2, 0.25), CW, -0.2);
      form(c, rot(ov(12.3, 6.8, 0.6, 2.6), 12.3, 6.8, -0.2), flat(PK.m));
      form(c, rot(ov(16.8, 6.6, 0.6, 2.6), 16.8, 6.6, 0.25), flat(PK.m));
      egg(c, 14.5, 11.8, 4.2, 3.4, CW, (x, y) => y <= 15);
      dots(c, '13,11 16,11', DK.dd);
      dots(c, '12,10 15,10', DK.m);
      c.rect(14, 13, 15, 13, PK.d); // its nose
      form(c, ov(10.4, 14.2, 1.6, 1), CW);
      form(c, ov(18.6, 14.2, 1.6, 1), CW);
      // the near lip of the brim, over the rabbit
      each(c, (x, y) => ov(14.5, 15.4, 10.4, 2.4)(x, y) && !ov(14.5, 15.1, 7.4, 1.4)(x, y) && y >= 15 && c.set(x, y, y > 16 ? DK.d : DK.l));
    });
  }

  /* ---------- camping ---------- */
  {
    icon('sleeping-bag', (c) => {
      // the bag lying along the ground, quilted in rows
      lying(c, 6, 25, 14, 26, MBL);
      for (const [x, y] of [[25, 14], [25, 26], [6, 14], [6, 26], [5, 14], [5, 15], [5, 25], [5, 26]]) hole(c, x, y);
      for (let x = 9; x <= 23; x += 4) {
        c.col(x, 15, 25, MBL.dd);
        c.col(x + 1, 15, 24, MBL.l);
      }
      // the hood and its open mouth, the lining folded back at a corner
      form(c, ov(6.4, 20, 3.6, 6.6), MBL, -0.2);
      form(c, ov(6.6, 19.4, 2.2, 4.6), OR, -0.3);
      form(c, inPoly([[8, 14.4], [12.6, 14.4], [8, 19]]), OR, -0.2);
      // the zip along its side
      for (let x = 10; x <= 24; x++) c.set(x, 23, x % 2 ? ST.l : ST.d);
      c.rect(9, 23, 9, 24, ST.hi);
    });

    thing(
      'marshmallow-stick',
      (c) => {
        const ax = 4.2,
          ay = 26.8,
          bx = 25,
          by = 6,
          L = Math.hypot(bx - ax, by - ay),
          ux = (bx - ax) / L,
          uy = (by - ay) / L;
        tube(c, rod([ax, ay, 0.9], [bx, by, 0.5], 20), STEM); // the stick, its end sharpened
        // marshmallows pushed onto it: soft blocks, the one nearest the end toasted brown
        const mm = (t, p) => {
          const cx = ax + (bx - ax) * t,
            cy = ay + (by - ay) * t;
          each(c, (x, y) => {
            const u = Math.abs((x - cx) * ux + (y - cy) * uy),
              v = -(x - cx) * uy + (y - cy) * ux,
              av = Math.abs(v);
            if (u > 2.7 || av > 3.3 || (u > 1.7 && av > 2.3 && Math.hypot(u - 1.7, av - 2.3) > 1)) return;
            const q = v / 3.3,
              col = q < -0.55 ? p.hi : q < 0.1 ? p.l : q < 0.6 ? p.m : p.d;
            c.set(x, y, p === SY && (x * 5 + y * 3) % 13 === 0 ? step(SY, col, 1) : col);
          });
        };
        mm(0.5, CR);
        mm(0.76, SY);
      },
    );

    icon('hiking-boot', (c) => {
      const boot = inPoly([[7.4, 5.4], [16.6, 5.4], [17.2, 11.6], [20.4, 15.6], [25, 17.8], [27, 20.4], [27, 23.6], [3.8, 23.6], [4, 17], [6.4, 12]]);
      form(c, boot, CO, -0.15);
      // a stitched seam round the ankle, a rubber guard round the toe
      for (const [x, y] of bez([5, 15], [11, 19], [19.6, 17], 12)) c.set(Math.round(x), Math.round(y), CO.l);
      each(c, (x, y) => boot(x, y) && y >= 21 && x >= 17 && c.set(x, y, y === 21 ? DK.l : DK.m));
      // the padded collar, the tongue, laces crossing between hooks
      c.rect(7, 4, 17, 5, RC.m);
      c.row(4, 7, 17, RC.l);
      c.rect(14, 2, 17, 3, CO.m);
      c.row(2, 14, 17, CO.l);
      for (const [y, a, b] of [[7, 12, 16], [9, 12, 16], [11, 13, 17], [13, 14, 18], [15, 16, 20]]) {
        c.set(a, y, ST.l);
        c.set(b, y, ST.l);
      }
      for (const [a, b] of [[[12, 7], [16, 9]], [[16, 7], [12, 9]], [[12, 9], [17, 11]], [[16, 9], [13, 11]], [[13, 11], [18, 13]], [[17, 11], [14, 13]], [[14, 13], [20, 15]], [[18, 13], [16, 15]]]) c.line(a[0], a[1], b[0], b[1], CR.m);
      // the sole: thick, its lugs biting
      c.rect(3, 24, 27, 26, DK.m);
      c.row(24, 3, 27, DK.l);
      for (let x = 3; x <= 27; x++) if (x % 3) c.set(x, 27, DK.d);
    });

    icon('canteen', (c) => {
      // the strap over the top, behind the neck
      tube(c, bez([4.4, 13, 0.9], [14.5, -3.2, 0.9], [24.6, 13, 0.9], 24), CO);
      // the flask, round and flat, in a cover of felt stitched round its edge
      egg(c, 14.5, 17, 9.8, 9.6, FT);
      each(c, (x, y) => {
        const d = Math.hypot((x - 14.5) / 9.8, (y - 17) / 9.6);
        if (d > 0.84 && d < 0.92 && (x + y) % 2) c.set(x, y, step(FT, c.get(x, y), -1));
      });
      // the rings for the strap
      for (const x of [4.6, 24.4]) ringAt(c, x, 13.4, 1.1, 0.6, GD);
      // the neck, the screw cap on its little chain
      upright(c, 14.5, 4, 8, () => 2.4, ST);
      for (let x = 13; x <= 16; x += 2) c.col(x, 4, 6, ST.d);
      c.row(4, 12, 17, ST.l);
      c.row(8, 12, 17, ST.dd);
      dots(c, '18,7 19,8 19,9 20,10', ST.l);
    });

    icon('pocket-knife', (c) => {
      // the blades: a broad one open, a small one half open; a bright bevel along each edge
      const blade = (px, py, a, len, wid) => {
        const dx = Math.cos(a),
          dy = Math.sin(a),
          P = (s, w) => [px + dx * s - dy * w, py + dy * s + dx * w],
          shape = inPoly([P(0, wid), P(len * 0.86, wid * 0.9), P(len, wid * 0.3), P(len * 0.88, -wid * 0.6), P(len * 0.62, -wid), P(len * 0.2, -wid), P(0, -wid * 0.9)]);
        each(c, (x, y) => {
          if (!shape(x, y)) return;
          const w = -(x - px) * dy + (y - py) * dx;
          c.set(x, y, w > wid * 0.45 ? ST.m : w < -wid * 0.5 ? ST.hi : ST.l);
        });
      };
      blade(21.6, 17.4, -1.2, 12.6, 1.7);
      blade(7.4, 17.6, -2.15, 8, 1.2);
      // the handle: red, rounded, steel along its edges, rivets, a little oval of silver
      const body = any(ov(7, 19.6, 3.2, 3.4), ov(21.6, 19.6, 3.2, 3.4), (x, y) => x >= 7 && x <= 21.6 && y >= 16.6 && y <= 22.8);
      each(c, (x, y) => body(x, y) && c.set(x, y, ST.m));
      const scale = (x, y) => body(x, y) && body(x, y - 1) && body(x, y + 1);
      form(c, scale, RC, -0.2);
      dots(c, '7,19 22,19', ST.l);
      dots(c, '7,20 22,20', ST.d);
      egg(c, 14.5, 19.6, 2.2, 1.4, SV);
    });

    icon('christmas-stocking', (c) => {
      const sock = inPoly([[9, 7.6], [19, 7.6], [19, 16.4], [23.6, 18.6], [26.6, 21.4], [26.4, 25], [23.6, 26.8], [14, 26.8], [10.4, 25.2], [8.8, 21.6]]);
      form(c, sock, RC, -0.1);
      // a green heel and toe, snow on the leg
      form(c, (x, y) => sock(x, y) && ((x <= 13 && y >= 22) || x >= 23), LF, -0.1);
      dots(c, '12,10 16,12 11,14 15,16 12,18 17,20 20,22', CW.l);
      // a cuff of white fur, a loop to hang it by
      form(c, (x, y) => x >= 7 && x <= 20 && y >= 3 && y <= 7 + ((x * 5) % 3 ? 1 : 0), CW, -0.2);
      pores(c, (x, y) => x >= 7 && x <= 20 && y >= 3 && y <= 8, CW, 3, 5, 7);
      c.rect(5, 2, 7, 2, CW.m);
      c.col(5, 2, 4, CW.m);
      c.set(6, 4, CW.d);
    });
  }

  /* ---------- Christmas ---------- */
  {
    icon('candy-cane', (c) => {
      const pts = [...rod([17.4, 26.6, 1.7], [17.4, 10, 1.7], 12), ...Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI;
        return [13.2 + Math.cos(a) * 4.2, 10 - Math.sin(a) * 4.2, 1.7];
      }), [9, 11.4, 1.7], [9, 12.4, 1.7]];
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        const p = Math.floor(b.i * 0.55 + b.s * 1.1) % 2 ? CW : RC; // stripes winding round it
        c.set(x, y, b.s < -0.45 ? p.hi : b.s < 0.2 ? p.l : b.s < 0.65 ? p.m : p.d);
      });
    });

    icon('bauble', (c) => {
      // the cap and the loop it hangs by
      ringAt(c, 14.5, 3.4, 1.3, 0.5, ST);
      upright(c, 14.5, 5, 7, () => 2.6, GD);
      for (let x = 13; x <= 16; x += 2) c.col(x, 5, 7, GD.d);
      // the glass ball, red, a band of gold zigzag round it
      ball(
        c,
        14.5,
        17,
        9.8,
        (px, py) => {
          const z = 0.12 * (Math.abs(((px * 3 + 9.5) % 2) - 1) * 2 - 1);
          if (Math.abs(py - z) < 0.09) return GD;
          if (Math.abs(py + 0.42) < 0.05 || Math.abs(py - 0.42) < 0.05) return GD;
          return RC;
        },
        0.25,
      );
      glint(c, 9, 11, CW.hi);
    });

    icon('snow-globe', (c) => {
      // the base: turned wood, a band of gold
      upright(c, 14.5, 21, 27, (y) => 7.4 + (y - 21) * 0.35, RW);
      upright(c, 14.5, 23, 23, () => 8.3, GD);
      // the glass ball, and the winter inside it
      const cx = 14.5,
        cy = 12.4,
        R = 9.6;
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > R) return;
        let col = y < cy - 2 ? GL.l : GL.m; // water
        if (y >= 17 + Math.round(Math.sin(x * 0.9)) * 0.6) col = x + y < 34 ? CW.hi : CW.l; // snow on the ground
        c.set(x, y, col);
      });
      // a fir tree, snowflakes in the water, light on the glass
      for (let y = 6; y <= 16; y++) {
        const h = Math.floor((y - 5) * 0.45 + ((y - 5) % 3) * 0.4);
        c.row(y, 14 - h, 15 + h, y % 3 === 0 ? LF.l : LF.m);
        if (h > 0) c.set(15 + h, y, LF.d);
      }
      c.rect(14, 17, 15, 18, STEM.m);
      dots(c, '9,8 12,5 19,6 21,10 8,13 20,14 17,9 11,11', CW.hi);
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy),
          a = Math.atan2(y - cy, x - cx);
        if (d > R - 1.6 && d <= R - 0.6 && a > -2.7 && a < -1.7) c.set(x, y, CW.hi);
      });
    });

    icon('gingerbread-man', (c) => {
      const limbs = [[10.6, 13.4, 4.4, 16, 2.3], [18.4, 13.4, 24.6, 16, 2.3], [12, 20, 8.8, 26, 2.5], [17, 20, 20.2, 26, 2.5]],
        man = (x, y) => ov(14.5, 7, 4.6, 4.4)(x, y) || ov(14.5, 16.2, 5.2, 6.2)(x, y) || limbs.some(([ax, ay, bx, by, r]) => seg(x, y, ax, ay, bx, by) < r);
      // baked darker round its edge
      each(c, (x, y) => {
        if (!man(x, y)) return;
        const edge = !man(x - 1, y) || !man(x + 1, y) || !man(x, y - 1) || !man(x, y + 1);
        c.set(x, y, edge ? (x + y < 30 ? SY.m : SY.d) : !man(x - 2, y - 2) ? SY.hi : SY.l);
      });
      pores(c, man, SY, 3, 5, 11);
      // icing: a zigzag at each wrist and ankle, eyes, a smile; three sweets for buttons
      for (const [ax, ay, bx, by, r] of limbs) {
        const t = 0.78,
          mx = ax + (bx - ax) * t,
          my = ay + (by - ay) * t,
          l = Math.hypot(bx - ax, by - ay),
          [ux, uy] = [(bx - ax) / l, (by - ay) / l];
        for (let s = -r + 0.6; s <= r - 0.6; s += 1) {
          const o = (Math.round(s + 9) % 2 ? 0.6 : -0.6);
          c.set(Math.round(mx - uy * s + ux * o), Math.round(my + ux * s + uy * o), CW.hi);
        }
      }
      dots(c, '13,6 16,6', CW.hi);
      dots(c, '12,8 13,9 14,9 15,9 16,8', CW.l);
      for (const [y, p] of [[13, RC], [16, LT], [19, YL]]) {
        c.rect(14, y, 15, y + 1, p.m);
        c.set(14, y, p.l);
      }
    });

    icon('sleigh', (c) => {
      // the runners, curling up at the front, and their struts
      tube(c, [...rod([3.4, 25.6, 0.8], [21.6, 25.6, 0.8], 10), ...bez([21.6, 25.6, 0.8], [27.4, 25.8, 0.8], [26, 20.4, 0.7], 8)], GD);
      ringAt(c, 25, 20.4, 1, 0.5, GD);
      c.rect(7, 21, 8, 24, GD.d);
      c.rect(18, 21, 19, 24, GD.d);
      // presents piled on the seat
      const box = (x0, y0, x1, y1, p, q) => {
        c.rect(x0, y0, x1, y1, p.m);
        c.row(y0, x0, x1, p.l);
        c.col(x1, y0 + 1, y1, p.d);
        // one band of ribbon round it with its knot (tied both ways, it would make a cross)
        const mx = Math.floor((x0 + x1) / 2),
          my = Math.floor((y0 + y1) / 2);
        c.row(my, x0, x1, q.m);
        c.set(mx, my, q.l);
      };
      box(9, 10, 14, 16, LF, RC);
      box(15, 12, 19, 16, MBL, YL);
      box(11, 6, 15, 9, YL, RC);
      // the body: red, the back high behind, the front rising in a curl, gold along its edges
      const body = inPoly([[3.4, 13.6], [7.6, 13.6], [9.6, 16.2], [18.4, 16.2], [21, 11.2], [24.6, 9.2], [26.4, 10.4], [24.6, 13.6], [23.4, 18.6], [21.6, 21.6], [5.2, 21.6], [3.4, 18.6]]);
      form(c, body, RC, -0.1);
      each(c, (x, y) => body(x, y) && (!body(x, y + 1) || !body(x, y - 1)) && c.set(x, y, y > 18 ? GD.d : GD.l));
      ringAt(c, 24.8, 10.6, 1.2, 0.5, GD);
      dots(c, '6,17 6,18 7,19 9,19 10,18', GD.m); // a scroll painted on the side
    });
  }

  /* ---------- Halloween ---------- */
  {
    icon('jack-o-lantern', (c) => {
      const cx = 14.5,
        cy = 17.4,
        rx = 12.2,
        ry = 9.6;
      egg(c, cx, cy, rx, ry, OR);
      // the grooves running from its top to its bottom
      each(c, (x, y) => {
        const u = (x - cx) / rx,
          v = (y - cy) / ry;
        if (u * u + v * v > 1) return;
        const s = Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(Math.max(1e-4, 1 - v * v))))) / (Math.PI / 2);
        if ([-0.62, -0.25, 0.25, 0.62].some((k) => Math.abs(s - k) < 0.045)) c.set(x, y, step(OR, c.get(x, y), 2));
        else if ([-0.62, -0.25, 0.25, 0.62].some((k) => s - k > 0.045 && s - k < 0.12)) c.set(x, y, step(OR, c.get(x, y), -1));
      });
      tube(c, bez([14.4, 8.8, 1.5], [14, 5.6, 1.2], [16.6, 3.6, 0.9], 10), LF); // the stem
      // the face cut through it, lit from inside
      const face = any(
        inPoly([[7, 16.6], [12.8, 16.6], [10, 11]]),
        inPoly([[16.2, 16.6], [22, 16.6], [19, 11]]),
        inPoly([[12.9, 19.5], [16.1, 19.5], [14.5, 16.8]]),
        (x, y) => {
          const k = 1 - ((x - 14.5) / 8.6) ** 2;
          if (k < 0) return false;
          const top = 20.4 + 1.2 * k + (x === 11 || x === 18 ? 1 : 0),
            bot = 20.8 + 4.2 * k - (x === 14 || x === 15 ? 1 : 0);
          return y >= top && y <= bot;
        },
      );
      each(c, (x, y) => {
        if (!face(x, y)) return;
        const wall = !face(x, y - 1) || !face(x - 1, y);
        c.set(x, y, wall ? OR.dd : !face(x + 1, y) || !face(x, y + 1) ? FL.l : FL.hi);
      });
    });

    icon('candy-bag', (c) => {
      // the handles, behind the mouth of the bag
      for (const x0 of [10, 19]) tube(c, bez([x0 - 2.6, 12.4, 0.7], [x0, 3.2, 0.7], [x0 + 2.6, 12.4, 0.7], 12), PU);
      // the bag: dark violet, creased, a pumpkin printed on it
      const bag = inPoly([[6, 12], [23, 12], [24.6, 27.4], [4.4, 27.4]]);
      form(c, bag, PU, -0.1);
      c.row(12, 6, 23, PU.l);
      c.line(9, 14, 8, 26, PU.d);
      c.line(20, 14, 21, 26, PU.dd);
      egg(c, 14.5, 21, 3.8, 3.1, OR);
      c.col(14, 17, 18, LF.m);
      c.col(13, 19, 23, OR.d);
      c.col(16, 19, 23, OR.d);
      // sweets heaped in its mouth
      const sweet = (x, y, p) => {
        c.rect(x - 1, y - 1, x + 1, y + 1, p.m);
        c.set(x - 1, y - 1, p.l);
        c.set(x + 1, y + 1, p.d);
        dots(c, `${x - 2},${y - 1} ${x - 2},${y + 1} ${x + 2},${y - 1} ${x + 2},${y + 1}`, p.d);
        dots(c, `${x - 2},${y} ${x + 2},${y}`, p.m);
      };
      sweet(9, 11, YL);
      sweet(20, 11, LT);
      c.col(15, 5, 10, CW.m); // a lollipop
      form(c, ov(15, 4.6, 2.2, 2.2), RC);
      dots(c, '14,4 15,5 16,4', CW.l);
      sweet(13, 10, RC);
      sweet(17, 10, OR);
    });

    icon('candy-corn', (c) => {
      const half = profile([[3, 0.8], [5, 2.6], [9, 4.8], [14, 6.8], [19, 8.2], [23, 9], [25.6, 8.8], [27, 7.2]]);
      upright(c, 14.5, 3, 27, half, (x, y) => (y < 10 ? CW : y < 19 ? OR : YL));
      // a gloss down its left side
      dots(c, '13,5 12,7 11,9 10,12 9,15 8,18 8,20 7,22', CW.hi);
    });
  }

  /* ---------- Easter ---------- */
  {
    const tri = (t) => Math.abs((((t % 2) + 2) % 2) - 1);
    icon('easter-egg', (c) => {
      eggBall(c, 14.5, 15.6, 8.4, 11, (u, v) => {
        if (Math.abs(v + 0.44) < 0.07 || Math.abs(v - 0.5) < 0.07) return MBL; // two bands of blue
        if (Math.abs(v - 0.04 - 0.22 * (tri(u * 3.2 + 0.5) - 0.5)) < 0.1) return PK; // a zigzag of pink
        return YL;
      });
    });

    icon('easter-egg-dotty', (c) => {
      const spots = [[0, 0], [0.56, -0.08], [-0.56, -0.08], [0.3, 0.5], [-0.3, 0.5], [0.3, -0.55], [-0.3, -0.55], [0, -0.92], [0.8, 0.42], [-0.8, 0.42], [0, 0.86], [0.78, -0.5], [-0.78, -0.5]].map(([u, v]) => [u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))]);
      eggBall(c, 14.5, 15.6, 8.4, 11, (u, v, nz) => (spots.some(([a, b, z]) => Math.hypot(u - a, v - b, nz - z) < 0.2) ? CW : MBL));
    });

    icon('easter-egg-pink', (c) => {
      eggBall(c, 14.5, 15.6, 8.4, 11, (u, v) => (Math.abs(v - 0.04 - 0.08 * Math.sin(u * 9)) < 0.09 ? CW : Math.abs(v + 0.7) < 0.035 || Math.abs(v - 0.74) < 0.035 ? CW : PK));
      // little flowers painted on it
      for (const [x, y, p] of [[10, 11, YL], [15, 10, LT], [19, 12, YL], [11, 20, LT], [17, 21, YL]]) {
        dots(c, `${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, CW.l);
        c.set(x, y, p.m);
      }
    });

    icon('easter-basket', (c) => {
      // the handle, woven, arching over
      const h = bez([5, 16, 1], [14.5, -6, 1], [24, 16, 1], 28);
      each(c, (x, y) => tubeAt(h, x, y).q <= 1 && c.set(x, y, (x + y) % 3 ? WD.m : WD.d));
      // eggs and grass in it
      for (const [x, p] of [[9.6, PK], [14.6, YL], [19.6, MBL]]) eggBall(c, x, 13.2, 3, 4, () => p);
      for (const x of [6, 8, 12, 17, 22, 23]) c.col(x, 13 + (x % 2), 15, x % 3 ? GG.m : GG.l);
      c.row(15, 5, 24, GG.d);
      // the basket, woven, its rim rolled
      for (let y = 16; y <= 27; y++) {
        const a = Math.round(4 + (y - 16) * 0.25),
          b = Math.round(25 - (y - 16) * 0.25);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a),
            weave = (Math.floor(x / 2) + Math.floor(y / 2)) % 2;
          c.set(x, y, y <= 17 ? (y === 16 ? WD.l : WD.m) : band(u, weave ? WD : deep(WD)));
        }
      }
    });

    icon('chocolate-bunny', (c) => {
      // its ears, its body sitting up, its feet, its head, its paws
      for (const [x, a] of [[11.8, -0.18], [17.4, 0.22]]) {
        form(c, rot(ov(x, 6.2, 1.9, 4.6), x, 6.2, a), CO, -0.2);
        form(c, rot(ov(x, 6.6, 0.7, 3.2), x, 6.6, a), flat(CO.d));
      }
      egg(c, 14.5, 21, 7.2, 6.4, CO);
      egg(c, 10.4, 26, 2.6, 1.4, CO);
      egg(c, 18.6, 26, 2.6, 1.4, CO);
      egg(c, 11.6, 21.2, 1.7, 2, CO);
      egg(c, 17.4, 21.2, 1.7, 2, CO);
      egg(c, 14.5, 11.4, 5, 4.4, CO);
      // a face moulded in it, fur pressed into its sides
      dots(c, '12,10 17,10', CO.dd);
      dots(c, '12,9 17,9', CO.hi);
      dots(c, '14,13 15,13', CO.dd);
      dots(c, '9,22 10,23 20,22 19,23 9,25 20,25', CO.l);
      // a red bow tied under its chin
      bow(c, 14, 17, RC);
    });
  }

  /* ---------- celebrations and the fair ---------- */
  {
    thing(
      'fireworks',
      (c) => {
        tube(c, rod([6.4, 26.8, 0.6], [8.4, 19.6, 0.6], 8), WD); // its stick
        tube(c, rod([8.2, 21, 2.1], [11.2, 11.4, 2.1], 12), (t) => (Math.floor(t * 5) % 2 ? CW : RC)); // the rocket, red and white
        form(c, inPoly([[9.2, 10.8], [13.2, 12], [12.3, 7.4]]), YL, -0.2); // its cone
      },
      {
        after: (c) => {
          // the burst it makes, high up
          const bx = 20.4,
            by = 9.4;
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * 2 * Math.PI + 0.13,
              far = [RC.l, MBL.l, LT.l][k % 3];
            for (let d = 2; d <= 7; d++) {
              if (d === 4) continue;
              const x = Math.round(bx + Math.cos(a) * d),
                y = Math.round(by + Math.sin(a) * d);
              if (x >= 2 && x <= 27 && y >= 2 && !c.get(x, y)) c.set(x, y, d < 4 ? YL.hi : d < 6 ? YL.l : far);
            }
          }
          c.set(20, 9, CW.hi);
          // sparks falling from the rocket
          for (const [x, y, col] of [[3, 22, OR.l], [2, 25, OR.l], [4, 26, YL.l], [3, 19, YL.l], [5, 27, OR.l]]) if (!c.get(x, y)) c.set(x, y, col);
        },
      },
    );

    icon('heart-box', (c) => {
      const heart = any(ov(9, 10.4, 6.6, 6.2), ov(20, 10.4, 6.6, 6.2), inPoly([[2.6, 12], [26.4, 12], [14.5, 26.4]]));
      form(c, heart, RC, -0.2);
      // the tray inside, lined with gold paper
      const inner = (x, y) => heart(x, y) && heart(x - 2, y) && heart(x + 2, y) && heart(x, y - 2) && heart(x, y + 2);
      each(c, (x, y) => {
        if (!inner(x, y)) return;
        const shadow = !inner(x - 1, y) || !inner(x, y - 1) || !inner(x - 1, y - 1),
          lit = !inner(x + 1, y) || !inner(x, y + 1);
        c.set(x, y, shadow ? GD.dd : lit ? GD.l : (x * 3 + y * 2) % 7 === 0 ? GD.l : GD.m);
      });
      // chocolates in their paper cups
      for (const [x, y, k] of [[9, 9.6, 0], [14.5, 11.4, 1], [20, 9.6, 2], [11, 15.6, 3], [18, 15.6, 4], [14.5, 20.6, 5]]) {
        each(c, (px, py) => ov(x, y + 0.6, 2.4, 2)(px, py) && c.set(px, py, CO.dd));
        egg(c, x, y - 0.2, 2, 1.8, CO);
        if (k % 2) c.row(Math.round(y), Math.round(x - 1), Math.round(x + 1), k === 3 ? CW.l : PK.l); // a swirl of icing
      }
    });

    add('ferris-wheel', { res: 3, w: 30, h: 30, line: 1, f: (c) => {
      const cx = 14.5,
        cy = 12.6,
        R = 9.6;
      // the legs of its frame and the ground they stand on
      tube(c, rod([cx, cy, 0.8], [6.4, 26.2, 0.9], 12), ST);
      tube(c, rod([cx, cy, 0.8], [22.6, 26.2, 0.9], 12), ST);
      c.rect(4, 26, 25, 27, DK.m);
      c.row(26, 4, 25, DK.l);
      // the wheel: spokes, the rim, the hub
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + 0.2;
        c.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, ST.d);
      }
      ringAt(c, cx, cy, R, 0.8, ST);
      form(c, ov(cx, cy, 1.6, 1.6), GD);
      // its cars, hanging level from the rim, each a colour of its own
      const cars = [RC, YL, MBL, LT, PK, OR, PU, CW];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + 0.2,
          x = Math.round(cx + Math.cos(a) * R),
          y = Math.round(cy + Math.sin(a) * R),
          p = cars[k];
        c.rect(x - 1, y + 1, x + 1, y + 3, p.m);
        c.row(y + 1, x - 1, x + 1, p.l);
        c.set(x + 1, y + 3, p.d);
        c.set(x, y + 2, GL.l);
      }
      settle(c, 'ferris-wheel');
    } });
  }

  return done();
};
