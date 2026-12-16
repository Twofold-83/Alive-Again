/* Clothes & accessories, part 1 — hats (a cap, a top hat, a cowboy hat, a straw hat, a woolly hat, a party hat, a
 * hard hat, a chef's hat, a police cap, a pirate's hat, a cycling helmet), tops (two T-shirts that are two different
 * shirts, a striped one, a hoodie, a sweater, a leather jacket, a raincoat), a dress, a skirt, jeans, shorts, a
 * swimsuit, pyjamas and shoes (a trainer, wellies, a high heel, flip-flops, slippers), drawn again finer than the
 * stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each. The helpers are the ones of
 * meals-3, play-3 and the adventure batches; cloth() lays a garment flat. */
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

  /* ---------- hats ---------- */
  {
    icon('baseball-cap', (c) => {
      // the crown: six panels sewn into a dome, a button on top
      egg(c, 13, 19.8, 10, 10.2, RC, (x, y) => y <= 19);
      each(c, (x, y) => {
        const v = (y - 19.8) / 10.2;
        if (y > 19 || Math.abs(v) > 1) return;
        const w = 10 * Math.sqrt(1 - v * v),
          u = (x - 13) / w;
        if (Math.abs(u) <= 1 && y > 10 && [-0.52, 0.14, 0.7].some((k) => Math.abs(u - k) < 0.07)) c.set(x, y, step(RC, c.get(x, y), 1));
      });
      form(c, ov(13, 9.8, 1.5, 1.1), RC);
      c.row(19, 4, 22, RC.d); // its foot
      // the bill, reaching forward, lit on top, its underside in shadow
      for (let x = 17; x <= 27; x++) {
        const s = (x - 17) / 10,
          top = 17.8 + s * s * 1.6,
          bot = top + 3.4 - s * 0.8;
        for (let y = Math.ceil(top); y <= Math.floor(bot); y++) c.set(x, y, y < top + 1 ? (x < 23 ? RC.hi : RC.l) : y < top + 2 ? RC.m : RC.dd);
      }
    });

    icon('top-hat', (c) => {
      const brim = (x, y) => {
        const s = (x - 14.5) / 12.4;
        if (Math.abs(s) > 1) return null;
        const yc = 23.6 - 1.8 * s ** 4,
          h = 2.4 * Math.sqrt(1 - s * s) + 0.7;
        return Math.abs(y - yc) <= h ? y - yc : null;
      };
      // the brim, its sides curled up; the crown standing on it, a little wider at the top; a band of dark red silk
      each(c, (x, y) => {
        const d = brim(x, y);
        if (d !== null) c.set(x, y, d < -1 ? (x < 12 ? DK.l : DK.m) : DK.m);
      });
      upright(c, 14.5, 5, 23, (y) => 6.2 - (y - 23) * 0.03, DK);
      upright(c, 14.5, 19, 22, () => 6.3, deep(RC));
      egg(c, 14.5, 5, 6.7, 1.6, pale(DK));
      // the near edge of the brim, over the foot of the crown
      each(c, (x, y) => {
        const d = brim(x, y);
        if (d !== null && d >= 0.3) c.set(x, y, d > 1.6 ? DK.dd : DK.d);
      });
    });

    icon('cowboy-hat', (c) => {
      const brimAt = (x) => {
        const s = (x - 14.5) / 12.6;
        return Math.abs(s) > 1 ? null : { top: 19.6 - 3.8 * s ** 4 - 0.6 * s * s, mid: 21.2 + 0.3 * (1 - s * s) - 3.6 * s ** 4, bot: 22.6 + 0.8 * (1 - s * s) - 3.4 * s ** 4, s };
      };
      // the brim, its sides rolled up, seen a little from above
      each(c, (x, y) => {
        const b = brimAt(x);
        if (!b || y < b.top || y > b.bot) return;
        c.set(x, y, y < b.mid - 0.5 ? (b.s < 0.15 ? STEM.l : STEM.m) : y < b.mid + 0.8 ? STEM.m : STEM.d);
      });
      // the crown, pinched down its middle, a dark band round its foot
      const crown = (x, y) => {
        const d = (x - 14.5) / 5.8;
        if (Math.abs(d) > 1 + (y - 9) * 0.012) return false;
        return y >= 8 + 2.4 * d * d + 1.7 * Math.exp(-(((x - 14.5) / 1.5) ** 2)) && y <= 20.4;
      };
      let a = 99,
        b = -1;
      each(c, (x, y) => crown(x, y) && ((a = Math.min(a, x)), (b = Math.max(b, x))));
      each(c, (x, y) => {
        if (!crown(x, y)) return;
        const u = (x - a) / (b - a);
        if (y >= 17 && y <= 19) return c.set(x, y, band(u, DK));
        c.set(x, y, Math.abs(x - 14.5) < 1 && y < 13 ? STEM.d : !crown(x, y - 1) && x < 14 ? STEM.l : band(u, STEM));
      });
      // the near edge of the brim, over the foot of the crown
      each(c, (x, y) => {
        const q = brimAt(x);
        if (q && y >= q.mid + 0.8 && y <= q.bot && Math.abs(x - 14.5) < 7) c.set(x, y, STEM.d);
      });
    });

    icon('straw-hat', (c) => {
      // the brim, wide and flat, woven round and round
      each(c, (x, y) => {
        const nx = (x - 14.5) / 12.6,
          ny = (y - 20.6) / 4.8,
          r = Math.hypot(nx, ny);
        if (r > 1) return;
        const edge = r > 0.86,
          ring = Math.floor(r * 10) % 2;
        c.set(x, y, edge ? (ny > 0.2 ? STR.d : nx < 0 ? STR.hi : STR.l) : ring ? STR.l : STR.m);
      });
      // the crown, round, woven in coils
      each(c, (x, y) => {
        const nx = (x - 14.5) / 6.6,
          ny = (y - 19.4) / 7.2;
        if (nx * nx + ny * ny > 1 || y > 19) return;
        const l = litAt(nx, ny) - (y % 2 ? 0.16 : 0);
        c.set(x, y, toneOf(STR, l));
      });
      // a red ribbon round it, its two ends lying on the brim
      each(c, (x, y) => ov(14.5, 19.4, 6.7, 7.3)(x, y) && y >= 16 && y <= 18 && c.set(x, y, y === 16 ? RC.l : x > 17 ? RC.d : RC.m));
      tube(c, rod([20, 18.2, 0.8], [22.6, 22.4, 0.8], 5), RC);
      tube(c, rod([19.4, 18.6, 0.8], [20, 23.2, 0.8], 5), RC);
    });

    icon('woolly-hat', (c) => {
      // the bobble, fluffy
      each(c, (x, y) => {
        const dx = x - 14.5,
          dy = y - 6.4,
          a = Math.atan2(dy, dx);
        if (Math.hypot(dx, dy) > 3.5 + 0.5 * Math.sin(a * 7)) return;
        c.set(x, y, toneOf(CW, litAt(dx / 4, dy / 4) - ((x * 3 + y * 5) % 4 ? 0 : 0.3)));
      });
      // the knitted crown, a white stripe round it, columns of stitches
      each(c, (x, y) => {
        const nx = (x - 14.5) / 8.8,
          ny = (y - 20.4) / 11.4;
        if (nx * nx + ny * ny > 1 || y > 20) return;
        const p = y >= 14 && y <= 15 ? CW : MBL,
          l = litAt(nx, ny * 0.8) - (x % 2 ? 0.14 : 0);
        c.set(x, y, toneOf(p, l));
      });
      // the cuff, turned up and ribbed
      const cuff = (x, y) => y >= 19 && y <= 25 && Math.abs(x - 14.5) <= 9.4 - (y === 19 || y === 25 ? 0.6 : 0);
      each(c, (x, y) => cuff(x, y) && c.set(x, y, y === 19 ? MBL.l : x % 2 ? (x > 19 ? MBL.dd : MBL.d) : x < 9 ? MBL.l : MBL.m));
    });

    icon('party-hat', (c) => {
      // a cone of card, striped round and round
      upright(c, 14.5, 6, 25, (y) => ((y - 5) / 20) * 8, (x, y) => ((x * 0.7 + y) % 6 < 3 ? PU : YL));
      // a frill of paper round its foot, a pompom on its point
      for (let x = 6; x <= 23; x++) {
        c.set(x, 25, x % 2 ? PK.l : PK.m);
        if (x % 2) c.set(x, 26, PK.d);
      }
      ball(c, 14.5, 4.6, 2.5, () => OR);
    });

    icon('hard-hat', (c) => {
      const brim = ov(14.5, 21.6, 12.6, 2.3);
      each(c, (x, y) => brim(x, y) && c.set(x, y, y < 21 ? (x < 11 ? YL.l : YL.m) : YL.m));
      // the shell, and the ridge that runs over it from front to back
      egg(c, 14.5, 21, 9.8, 11, YL, (x, y) => y <= 20.6);
      for (let y = 10; y <= 20; y++) {
        c.set(13, y, YL.hi);
        c.set(14, y, YL.l);
        c.set(15, y, YL.l);
        c.set(16, y, YL.d);
      }
      glint(c, 8, 13, YL.hi);
      // the near edge of the brim
      each(c, (x, y) => brim(x, y) && y >= 22 && c.set(x, y, y > 22 ? YL.dd : YL.d));
    });

    icon('chef-hat', (c) => {
      // the band, pleated all round
      upright(c, 14.5, 17, 26, () => 6.4, (x) => (x % 2 ? CW : deep(CW)));
      // the puffed top, billowing over it
      lumps(
        c,
        [
          [9.4, 12.6, 5, 4.6],
          [14.5, 10, 5.8, 5.4],
          [19.6, 12.6, 5, 4.6],
          [11.6, 15.4, 4.6, 3.2],
          [17.4, 15.4, 4.6, 3.2],
        ],
        CW,
        0.1,
      );
    });

    icon('police-cap', (c) => {
      // the band, under the wide top
      upright(c, 14.5, 13, 20, () => 8.2, NV);
      // the top, wide and flat, seen a little from above
      each(c, (x, y) => {
        const nx = (x - 14.5) / 12,
          ny = (y - 10.4) / 3.8;
        if (nx * nx + ny * ny > 1) return;
        c.set(x, y, ny < 0.15 ? (nx < -0.3 ? NV.hi : NV.l) : ny < 0.6 ? NV.m : NV.d);
      });
      // a cord of gold over the peak, a button at each end; a crest on the front
      c.row(18, 7, 22, GD.m);
      dots(c, '7,18 22,18', GD.l);
      const crest = ['XXXX', 'XXXX', '.XX.'];
      crest.forEach((r, j) => [...r].forEach((ch, i) => ch === 'X' && c.set(13 + i, 11 + j, i < 2 ? GD.l : GD.d)));
      // the peak, black and glossy
      egg(c, 14.5, 19, 9.4, 3.6, DK, (x, y) => y >= 19);
      c.row(20, 9, 13, DK.hi);
    });

    icon('pirate-hat', (c) => {
      const hat = (x, y) => {
        const s = (x - 14.5) / 12.2;
        if (Math.abs(s) > 1) return false;
        return y >= 7 + 10 * s * s - 2 * s ** 4 && y <= 18 + 4.8 * (1 - Math.abs(s)) ** 1.3;
      };
      form(c, hat, DK, -0.2);
      // gold braid along its turned-up edge
      each(c, (x, y) => hat(x, y) && (!hat(x, y - 1) || !hat(x, y - 2)) && c.set(x, y, !hat(x, y - 1) ? GD.l : GD.d));
      // crossed bones behind a skull, in white
      for (const [ax, ay, bx, by] of [
        [9.6, 10.6, 19.4, 19.4],
        [19.4, 10.6, 9.6, 19.4],
      ]) {
        c.line(ax, ay, bx, by, CW.l);
        for (const [x, y] of [
          [ax, ay],
          [bx, by],
        ])
          c.rect(Math.round(x) - (x < 14 ? 1 : 0), Math.round(y) - (y < 14 ? 1 : 0), Math.round(x) + (x < 14 ? 0 : 1), Math.round(y) + (y < 14 ? 0 : 1), CW.m);
      }
      const skull = ['..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'X..XX..X', 'X..XX..X', 'XXX..XXX', '.XXXXXX.', '.X.XX.X.'];
      skull.forEach((r, j) => [...r].forEach((ch, i) => c.set(11 + i, 10 + j, ch === 'X' ? (i < 4 ? CW.hi : CW.l) : j > 1 && j < 7 && i > 0 && i < 7 ? DK.dd : null)));
    });

    icon('bike-helmet', (c) => {
      // straps down to a buckle under the chin
      tube(c, rod([8, 19.6, 0.55], [11.6, 26, 0.55], 6), DK);
      tube(c, rod([20, 20, 0.55], [12.6, 26, 0.55], 6), DK);
      c.rect(11, 26, 13, 26, ST.l);
      // the shell: high over the head, its lower edge arched up over the ear, drawn out to a point behind
      const bot = (x) => 20.6 - 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 14) / 9) ** 2)),
        shell = (x, y) => y <= bot(x) && (ov(14, 20.6, 11.2, 12.4)(x, y) || inPoly([[21.4, 13.2], [27.4, 20.4], [22.2, 21]])(x, y));
      form(c, shell, MBL, -0.15);
      each(c, (x, y) => shell(x, y) && !shell(x, y + 2) && c.set(x, y, !shell(x, y + 1) ? GAP : DK.m));
      // long slots for the air, streaming back over it in two rows, lit along their upper edges
      const slot = (x, y) => {
        const nx = (x - 14) / 11.2,
          ny = (y - 20.6) / 12.4,
          r = Math.hypot(nx, ny),
          a = Math.atan2(ny, nx);
        return [
          [0.73, 0.87, [[-2.6, -2.02], [-1.86, -1.3], [-1.14, -0.5]]],
          [0.49, 0.63, [[-2.4, -1.76], [-1.56, -0.86]]],
        ].some(([r0, r1, arcs]) => r > r0 && r < r1 && arcs.some(([a0, a1]) => a > a0 && a < a1));
      };
      each(c, (x, y) => shell(x, y) && shell(x, y + 2) && slot(x, y) && c.set(x, y, slot(x, y - 1) ? DK.d : MBL.hi));
      form(c, inPoly([[1.8, 15.2], [6.6, 13], [7.8, 15.4], [3, 17]]), DK); // a little peak at the front
    });
  }

  /** The same corners mirrored about the middle of the picture (the right leg from the left one). */
  const flip = (pts) => pts.map(([x, y]) => [29 - x, y]);
  /** Pixels of a shape that lie next to (but not in) another shape: an edging round a neck, a hem. */
  const edging = (shape, hole) => (x, y) => shape(x, y) && !hole(x, y) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => hole(x + dx, y + dy)));

  /* ---------- tops ---------- */
  {
    icon('t-shirt', (c) => {
      const shirt = inPoly(both([[11.2, 4.4], [6.4, 6.2], [2.4, 12.4], [5.6, 15.2], [8.2, 12.2], [8, 26.6]]));
      cloth(c, shirt, RD);
      // the neck: the inside of the back seen through it, a ribbed collar round it
      each(c, (x, y) => {
        if (!shirt(x, y)) return;
        const d = Math.hypot((x - 14.5) / 3.4, (y - 4.2) / 2.6);
        if (d <= 1) c.set(x, y, RD.dd);
        else if (d <= 1.42) c.set(x, y, x < 14 ? RD.l : RD.m);
      });
      // hems stitched round the sleeves and the foot, a pocket on the chest, two soft folds
      stitch(c, shirt, 3.6, 11.2, 6.6, 13.8, RD.d);
      stitch(c, shirt, 25.4, 11.2, 22.4, 13.8, RD.d);
      stitch(c, shirt, 9, 25, 20, 25, RD.d);
      c.rect(16, 9, 19, 12, RD.m);
      c.row(9, 16, 19, RD.l);
      c.col(19, 10, 12, RD.d);
      c.row(12, 16, 19, RD.d);
      crease(c, shirt, 10, 14, 11, 19, RD);
      crease(c, shirt, 19, 18, 18, 23, RD);
    });

    icon('t-shirt-blue', (c) => {
      // not the red one in blue: a V-neck edged in white, white bands round the sleeves, the sleeves set on slanting seams
      const shirt = inPoly(both([[11, 4.2], [6.2, 6], [2.2, 12.8], [5.8, 15.6], [8.4, 12.6], [8.8, 19], [8, 26.6]])),
        vee = inPoly([[11.2, 3.2], [17.8, 3.2], [14.5, 10.4]]);
      cloth(c, shirt, MBL);
      each(c, (x, y) => shirt(x, y) && vee(x, y) && c.set(x, y, MBL.dd));
      each(c, (x, y) => edging(shirt, vee)(x, y) && c.set(x, y, x < 15 ? CW.l : CW.m));
      each(c, (x, y) => shirt(x, y) && (seg(x, y, 2.2, 12.8, 5.8, 15.6) < 1.7 || seg(x, y, 26.8, 12.8, 23.2, 15.6) < 1.7) && c.set(x, y, x < 15 ? CW.l : CW.m));
      for (const [ax, ay, bx, by] of [
        [10.8, 5, 8.4, 12.4],
        [18.2, 5, 20.6, 12.4],
      ])
        stitch(c, shirt, ax, ay, bx, by, MBL.dd);
      stitch(c, shirt, 9, 25, 20, 25, MBL.d);
      crease(c, shirt, 11, 16, 11, 21, MBL);
    });

    icon('striped-shirt', (c) => {
      const shirt = inPoly(both([[9.6, 4.6], [5.4, 6], [2, 18.6], [5, 19.8], [7.8, 11.6], [7.8, 26.6]]));
      cloth(c, shirt, (x, y) => (y > 6 && (y - 7) % 4 < 2 ? NV : CW));
      // a wide, shallow neck; the cuffs plain blue
      each(c, (x, y) => shirt(x, y) && ov(14.5, 4.4, 5, 1.8)(x, y) && c.set(x, y, NV.dd));
      each(c, (x, y) => shirt(x, y) && (seg(x, y, 2, 18.6, 5, 19.8) < 1.8 || seg(x, y, 27, 18.6, 24, 19.8) < 1.8) && c.set(x, y, x < 15 ? NV.l : NV.m));
    });

    icon('hoodie', (c) => {
      const body = inPoly(both([[9.6, 8.4], [5.4, 9.4], [2, 21], [5, 22], [7.6, 13.4], [7.6, 24.4]]));
      cloth(c, body, HEA);
      // the hood, lying back from the neck, the dark inside of it
      const hood = (x, y) => y <= 12.6 && ov(14.5, 8, 7.2, 5.8)(x, y),
        inside = (x, y) => y <= 12.6 && ov(14.5, 9.4, 4.4, 4.2)(x, y);
      each(c, (x, y) => {
        if (!hood(x, y)) return;
        if (inside(x, y)) c.set(x, y, y < 8 ? HEA.dd : HEA.d);
        else c.set(x, y, !hood(x - 1, y) || !hood(x, y - 1) ? HEA.l : x > 17 ? HEA.d : HEA.m);
      });
      // its drawstrings
      for (const [ax, bx] of [
        [12.6, 12.2],
        [16.4, 16.8],
      ]) {
        c.line(ax, 12, bx, 16, CW.l);
        c.set(bx, 17, ST.m);
      }
      // the pocket across its front, ribbed cuffs and waistband
      const pocket = inPoly([[9.6, 17.2], [19.4, 17.2], [20.6, 23.4], [8.4, 23.4]]);
      each(c, (x, y) => pocket(x, y) && (!pocket(x, y - 1) || !pocket(x + 1, y) || !pocket(x - 1, y)) && c.set(x, y, y === 17 ? HEA.d : HEA.dd));
      rib(c, (x, y) => body(x, y) && y >= 24, HEA);
      rib(c, (x, y) => body(x, y) && (seg(x, y, 2, 21, 5, 22) < 1.8 || seg(x, y, 27, 21, 24, 22) < 1.8), HEA);
    });

    icon('sweater', (c) => {
      const body = inPoly(both([[11, 4.4], [5.6, 6], [2, 20], [5, 21], [7.6, 11.6], [7.4, 26.6]]));
      cloth(c, body, LF);
      // knitted: a stitch in every other column
      each(c, (x, y) => body(x, y) && x % 2 === 0 && y % 2 === 0 && c.set(x, y, step(LF, c.get(x, y), -1)));
      // a band of white pattern across the chest and the arms
      each(c, (x, y) => {
        if (!body(x, y)) return;
        const tri = Math.abs((((x + 1) % 4) + 4) % 4 - 2);
        if (y === 9 || y === 15) c.set(x, y, x < 12 ? CW.l : CW.m);
        else if (y >= 10 && y <= 14 && Math.abs(y - 12) === tri) c.set(x, y, x < 12 ? CW.l : CW.m);
        else if (y === 12 && tri === 2) c.set(x, y, RC.m);
      });
      // the ribbed neck, cuffs and waistband
      each(c, (x, y) => {
        if (!body(x, y)) return;
        const d = Math.hypot((x - 14.5) / 3.4, (y - 4.2) / 2.4);
        if (d <= 1) c.set(x, y, LF.dd);
        else if (d <= 1.45) c.set(x, y, x % 2 ? LF.d : LF.l);
      });
      rib(c, (x, y) => body(x, y) && y >= 24, LF);
      rib(c, (x, y) => body(x, y) && (seg(x, y, 2, 20, 5, 21) < 1.8 || seg(x, y, 27, 20, 24, 21) < 1.8), LF);
    });

    icon('jacket', (c) => {
      const coat = inPoly(both([[10.4, 4.4], [5.6, 6], [2, 21], [5, 22], [7.4, 12], [7.2, 24.4]]));
      cloth(c, coat, LTH);
      // shine on the leather
      for (const [ax, ay, bx, by] of [
        [8, 9, 9, 12],
        [4, 12, 5, 15],
        [17, 18, 17, 21],
      ])
        c.line(ax, ay, bx, by, LTH.hi);
      // a zip from the neck to the waist, its pull at the top
      for (let y = 7; y <= 23; y++) c.set(14, y, y % 2 ? ST.l : ST.d);
      c.rect(14, 8, 15, 9, ST.hi);
      // the collar, lying open, the dark inside of the neck between its points
      each(c, (x, y) => coat(x, y) && inPoly([[12.2, 3.8], [16.8, 3.8], [14.5, 6.6]])(x, y) && c.set(x, y, DK.d));
      for (const pts of [
        [
          [10.4, 4.2],
          [14.2, 5.4],
          [11.8, 9.6],
          [9, 6.6],
        ],
        flip([
          [10.4, 4.2],
          [14.2, 5.4],
          [11.8, 9.6],
          [9, 6.6],
        ]),
      ])
        cloth(c, inPoly(pts), LTH);
      // flaps over two pockets, a button on each
      for (const x0 of [8, 17]) {
        c.row(15, x0, x0 + 4, LTH.l);
        c.row(16, x0, x0 + 4, LTH.dd);
        c.set(x0 + 2, 15, GD.m);
      }
      // knitted cuffs and waistband, darker than the leather
      rib(c, (x, y) => coat(x, y) && y >= 24, deep(LTH));
      rib(c, (x, y) => coat(x, y) && (seg(x, y, 2, 21, 5, 22) < 1.8 || seg(x, y, 27, 21, 24, 22) < 1.8), deep(LTH));
      each(c, (x, y) => y >= 24 && y <= 26 && x >= 8 && x <= 21 && c.set(x, y, x % 2 ? LTH.dd : LTH.d));
    });

    icon('raincoat', (c) => {
      // the hood, down behind the neck
      form(c, ov(14.5, 4.6, 5.6, 2.8), deep(YL), -0.2);
      const coat = inPoly(both([[10.4, 4.6], [5.4, 6.2], [2, 20], [5, 21], [7.4, 12], [6, 27]]));
      cloth(c, coat, YL);
      // the inside of the neck, a collar turned down round it
      each(c, (x, y) => coat(x, y) && inPoly([[12.4, 4.2], [16.6, 4.2], [14.5, 7.2]])(x, y) && c.set(x, y, YL.dd));
      for (const pts of [
        [
          [10.4, 4.6],
          [14, 5.6],
          [12, 8.8],
          [9.4, 7],
        ],
        flip([
          [10.4, 4.6],
          [14, 5.6],
          [12, 8.8],
          [9.4, 7],
        ]),
      ])
        cloth(c, inPoly(pts), YL);
      // a flap down its front, closed with toggles; two pocket flaps
      c.col(15, 8, 26, YL.d);
      c.col(14, 8, 26, YL.l);
      for (const y of [10, 14, 18, 22]) {
        c.rect(16, y, 17, y, DK.m);
        c.set(15, y, DK.l);
      }
      for (const x0 of [8, 18]) {
        c.row(17, x0, x0 + 3, YL.l);
        c.row(18, x0, x0 + 3, YL.dd);
      }
    });
  }

  /* ---------- dresses, skirts and trousers ---------- */
  {
    icon('pink-dress', (c) => {
      // the straps, the bodice with its neckline dipping in the middle
      c.rect(10, 3, 11, 8, PK.m);
      c.col(10, 3, 8, PK.l);
      c.rect(18, 3, 19, 8, PK.m);
      c.col(19, 3, 8, PK.d);
      const bodice = (x, y) => y <= 13 && Math.abs(x - 14.5) <= 4.9 - (y > 11 ? 0.6 : 0) && y >= 7.4 + 1.2 * Math.exp(-(((x - 14.5) / 1.7) ** 2));
      cloth(c, bodice, PK);
      // the skirt, flared, folds falling from the waist, its hem waving
      const skirt = (x, y) => y >= 14 && y <= 26.4 + 0.6 * Math.sin(x * 1.3) && Math.abs(x - 14.5) <= 4.4 + (y - 14) * 0.66;
      cloth(c, skirt, PK);
      for (let k = -3; k <= 3; k++) if (k) crease(c, skirt, 14.5 + k * 1.3, 16, 14.5 + k * 3.2, 26, PK);
      // a sash at the waist, tied in a bow
      each(c, (x, y) => (y === 13 || y === 14) && Math.abs(x - 14.5) <= 4.6 && c.set(x, y, y === 13 ? RC.m : RC.d));
      bow(c, 14, 13, RC);
    });

    icon('pleated-skirt', (c) => {
      // the waistband, a button at its side
      const wb = (x, y) => y >= 5 && y <= 7 && Math.abs(x - 14.5) <= 6.2;
      cloth(c, wb, deep(MBL));
      c.set(18, 6, GD.l);
      // the pleats, pressed sharp, falling wider to the hem, each ending in a point
      each(c, (x, y) => {
        if (y < 8) return;
        const h = 6 + (y - 8) * 0.36,
          f = (x - 14.5) / h;
        if (Math.abs(f) > 1) return;
        const k = (f + 1) * 3,
          t = k - Math.floor(k);
        if (y > 26 + (t > 0.25 && t < 0.75 ? 1 : 0)) return;
        const p = f > 0.5 ? deep(MBL) : MBL;
        c.set(x, y, t < 0.2 ? p.dd : t < 0.5 ? p.l : p.m);
      });
    });

    icon('jeans', (c) => {
      const leg = [
          [7, 5.4],
          [14.6, 5.4],
          [14.4, 12.6],
          [13.4, 27],
          [7.6, 27],
          [6.8, 14],
        ],
        legs = any(inPoly(leg), inPoly(flip(leg)));
      cloth(c, legs, DEN);
      // worn paler down the fronts of the thighs
      each(c, (x, y) => legs(x, y) && y >= 8 && y <= 16 && (x === 10 || x === 19) && y % 3 && c.set(x, y, DEN.l));
      // the waistband, belt loops, a copper button, orange stitching
      const wb = (x, y) => y >= 3 && y <= 5 && x >= 7 && x <= 22;
      cloth(c, wb, DEN);
      for (const x of [8, 12, 17, 21]) c.col(x, 3, 5, DEN.d);
      c.set(14, 4, GD.l);
      c.set(15, 4, GD.d);
      stitch(c, wb, 7, 5, 22, 5, OR.d);
      // the fly, the curves of the front pockets, rivets at their corners
      c.col(15, 6, 11, DEN.d);
      stitch(c, legs, 16, 6, 16, 11, OR.d);
      dots(c, '8,8 9,8 10,7 11,6', DEN.dd);
      dots(c, '21,8 20,8 19,7 18,6', DEN.dd);
      dots(c, '8,6 21,6', GD.l);
      // the hems, turned up
      each(c, (x, y) => legs(x, y) && y >= 25 && c.set(x, y, y === 25 ? DEN.d : x === 8 || x === 16 ? DEN.hi : DEN.l));
    });

    icon('orange-shorts', (c) => {
      const leg = [
          [7, 10.6],
          [14.6, 10.6],
          [14.2, 15.4],
          [13.6, 22.4],
          [5.4, 22.4],
          [6, 15],
        ],
        legs = any(inPoly(leg), inPoly(flip(leg)));
      cloth(c, legs, OR);
      // a ribbed waistband, a drawstring tied at the front
      rib(c, (x, y) => y >= 8 && y <= 10 && x >= 7 && x <= 22, OR);
      c.line(13.6, 11, 12.4, 15, CW.l);
      c.line(15.4, 11, 16.6, 14.6, CW.l);
      c.set(14, 10, CW.hi);
      c.set(15, 10, CW.hi);
      // white stripes down the sides, the hems stitched
      each(c, (x, y) => legs(x, y) && y > 10 && y < 21 && (!legs(x - 1, y) && x < 14 ? true : !legs(x + 1, y) && x > 15) && c.set(x, y, CW.l));
      stitch(c, legs, 6, 21, 13, 21, OR.dd);
      stitch(c, legs, 16, 21, 23, 21, OR.dd);
    });

    icon('swimsuit', (c) => {
      // the straps
      c.rect(10, 3, 11, 7, TO.m);
      c.col(10, 3, 7, TO.l);
      c.rect(18, 3, 19, 7, TO.m);
      c.col(19, 3, 7, TO.d);
      // one piece, cut high at the legs, white piping down its sides
      const suit = inPoly([
        [9.6, 6.6],
        [12.6, 6.6],
        [14.5, 9.6],
        [16.4, 6.6],
        [19.4, 6.6],
        [20.8, 9.8],
        [19.4, 16],
        [20.8, 20.4],
        [16.4, 25.4],
        [16, 27],
        [13, 27],
        [12.6, 25.4],
        [8.2, 20.4],
        [9.6, 16],
        [8.2, 9.8],
      ]);
      cloth(c, suit, TO);
      each(c, (x, y) => suit(x, y) && y > 8 && y < 21 && (!suit(x - 1, y) || !suit(x + 1, y)) && c.set(x, y, CW.l));
    });

    icon('pyjamas', (c) => {
      const stripe = (x) => (x % 3 === 0 ? pale(MBL) : PJ),
        leg = [
          [8.4, 15.4],
          [14.6, 15.4],
          [14.2, 20],
          [13.4, 27],
          [8, 27],
          [7.8, 20],
        ];
      // the trousers, under the top
      cloth(c, any(inPoly(leg), inPoly(flip(leg))), stripe);
      // the top: long sleeves, a collar, buttons down its front, a pocket
      const top = inPoly(both([[10.6, 3.6], [6, 5], [2.4, 15], [5.2, 16], [7.8, 9], [7.6, 17]]));
      cloth(c, top, stripe);
      each(c, (x, y) => top(x, y) && inPoly([[12.6, 3.2], [16.4, 3.2], [14.5, 7.4]])(x, y) && c.set(x, y, PJ.dd));
      for (const pts of [
        [
          [10.6, 3.4],
          [14.2, 4.2],
          [12.4, 7.6],
        ],
        flip([
          [10.6, 3.4],
          [14.2, 4.2],
          [12.4, 7.6],
        ]),
      ])
        cloth(c, inPoly(pts), PJ);
      c.col(14, 8, 16, PJ.d);
      for (const y of [9, 12, 15]) c.set(15, y, CW.hi);
      c.row(8, 17, 19, PJ.d);
      c.col(19, 8, 10, PJ.d);
      c.row(10, 17, 19, PJ.d);
    });
  }

  /* ---------- shoes ---------- */
  {
    icon('trainer', (c) => {
      // the sole: thick white rubber, its toe turned up, a tread underneath
      const sole = (x, y) => x >= 2 && x <= 27 && y >= 22.6 - (x < 7 ? (7 - x) * 0.5 : 0) && y <= 26.6 - (x < 6 ? (6 - x) * 0.8 : 0);
      cloth(c, sole, CW);
      each(c, (x, y) => sole(x, y) && !sole(x, y + 1) && x % 2 === 0 && c.set(x, y, CW.dd));
      // the upper: red canvas, a white toe cap and heel tab, a seam along its side
      const upper = inPoly([[3, 22.8], [4.6, 19.4], [9, 17.6], [13.6, 14.6], [16.6, 11.2], [20.6, 9.4], [24.6, 10.4], [26.8, 14.4], [27, 22.8]]);
      cloth(c, upper, (x, y) => (x < 7.5 || (x > 24.5 && y < 19) ? CW : RC));
      stitch(c, upper, 8, 21, 25, 19, RC.dd);
      // the opening, the tongue, laces crossing the instep
      each(c, (x, y) => ov(22.2, 10.8, 2.8, 1.3)(x, y) && c.set(x, y, DK.d));
      c.rect(17, 9, 19, 11, RC.l);
      for (let k = 0; k < 4; k++) {
        const x = Math.round(10.8 + k * 2.2),
          y = Math.round(16.4 - k * 1.6);
        c.line(x - 1, y - 1, x + 1, y + 1, CW.hi);
        c.set(x + 1, y - 1, CW.l);
      }
    });

    icon('rain-boots', (c) => {
      const boot = (x0, p) => {
        const b = inPoly([[x0, 4.6], [x0 + 8.4, 4.6], [x0 + 8.8, 25], [x0 + 8.6, 27], [x0 - 4.6, 27], [x0 - 4.9, 24.6], [x0 - 2.8, 21.8], [x0, 20.8]]);
        cloth(c, b, p);
        glint(c, x0 + 1, 8, p.hi);
        c.col(x0 + 1, 11, 17, p.l);
        // a rim round the top, the dark inside; a black sole with a heel
        each(c, (x, y) => b(x, y) && y <= 6 && c.set(x, y, y < 6 ? (x < x0 + 3 ? p.hi : p.l) : p.d));
        each(c, (x, y) => ov(x0 + 4.2, 4.4, 3.6, 1)(x, y) && c.set(x, y, DK.dd));
        each(c, (x, y) => b(x, y) && y >= 26 && c.set(x, y, y === 26 ? DK.l : DK.m));
      };
      boot(17, deep(YL));
      boot(7, YL);
    });

    icon('high-heel', (c) => {
      // the heel, thin as a pencil
      tube(c, rod([23.6, 19.4, 1.1], [24.4, 26.6, 0.6], 8), DK);
      // the shoe: a pointed toe, the arch rising to the heel; the inside seen over its edge; the sole under the front
      const shoe = inPoly([[2.4, 24.6], [3.6, 22.4], [7, 21], [10.6, 20.4], [13.6, 21], [18, 18.6], [22.6, 15], [25.4, 14.6], [26.2, 17], [25.4, 19.6], [22.4, 20.4], [15, 24.2], [10.4, 26.4], [4, 26.4]]);
      cloth(c, shoe, SJ);
      each(c, (x, y) => shoe(x, y) && !shoe(x, y - 2) && x > 11 && x < 24 && c.set(x, y, !shoe(x, y - 1) ? SJ.l : SJ.dd));
      each(c, (x, y) => shoe(x, y) && !shoe(x, y + 1) && x < 16 && c.set(x, y, DK.m));
      glint(c, 5, 22, SJ.hi);
    });

    icon('flip-flops', (c) => {
      const one = (cx, a, inner) => {
        const ca = Math.cos(a),
          sa = Math.sin(a),
          P = (u, v) => [cx + ca * u - sa * v, 16 + sa * u + ca * v],
          sole = rot((x, y) => ov(cx + inner, 10.6, 4.4, 6.2)(x, y) || ov(cx, 21, 3.6, 5)(x, y) || (y >= 10.6 && y <= 21 && Math.abs(x - cx - inner * (21 - y) / 10.4) <= 4.4 - (y - 10.6) * 0.077), cx, 16, a),
          bed = (x, y) => sole(x, y) && sole(x + 1, y) && sole(x, y + 1) && sole(x + 1, y + 1) && sole(x - 1, y);
        each(c, (x, y) => sole(x, y) && c.set(x, y, bed(x, y) ? (sole(x - 2, y - 2) ? MBL.l : MBL.hi) : MBL.d));
        // the strap: a post between the toes, an arm out to each side
        const [px, py] = P(inner * 0.6, -8.6);
        for (const s of [-1, 1]) {
          const [qx, qy] = P(s * 4 + inner * 0.2, -1.6);
          tube(c, rod([px, py, 0.8], [qx, qy, 0.8], 8), YL);
        }
        c.set(px, py, YL.dd);
      };
      one(8.4, -0.12, 0.6);
      one(20.6, 0.12, -0.6);
    });

    icon('slippers', (c) => {
      // a pair seen from the side, the one behind a little higher: a puffed toe, fur round the opening, a thin sole
      const one = (x0, y0, p) => {
        const top = (u) => (u < 8 ? 25.6 - 6.6 * Math.sqrt(Math.max(0, 1 - ((u - 8) / 8) ** 2)) : 19 + (u - 8) * 0.3) + y0,
          upper = (x, y) => x - x0 >= 0 && x - x0 <= 15 && y >= top(x - x0) && y <= 25.6 + y0;
        cloth(c, upper, p);
        each(c, (x, y) => upper(x, y) && (x * 3 + y * 5) % 7 === 0 && c.set(x, y, step(p, c.get(x, y), -1)));
        for (let x = Math.ceil(x0 + 7); x <= x0 + 15; x++) {
          const t = Math.round(top(x - x0)) - (x % 3 === 0 ? 1 : 0);
          for (let y = t; y <= t + 1 + (x % 2); y++) c.set(x, y, y === t ? CW.hi : CW.l);
        }
        c.row(Math.round(26 + y0), Math.ceil(x0 + 1), Math.floor(x0 + 15), PK.dd);
      };
      one(12, -2.6, deep(PK));
      one(2.6, 0, PK);
    });
  }

  return done();
};
