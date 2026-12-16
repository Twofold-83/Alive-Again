/* Clothes & accessories, part 2 — socks, bags (a handbag, a suitcase, a paper shopping bag, a briefcase, a gym bag),
 * jewellery (pearls, a diamond ring, earrings, a bracelet of beads, a tiara), a wristwatch, four different pairs of
 * glasses (wire spectacles, sunglasses, swimming goggles, a disguise with a nose and a moustache), a wool scarf, a
 * glove, a tie and a bow tie, a belt, an umbrella, a hair bow, a coat hanger and costume pieces (a carnival mask, a
 * hero's cape, fairy wings, bunny ears), drawn again finer than the stage's pixels (see _kit.js). Every thing is an
 * old 16 x 16 icon: one picture each. The helpers are the ones of clothes-1; things that look alike (the glasses, the
 * two bows) are drawn as different things, never as one in other colours. */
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


  const TEAL = T('#a6e0d4', '#62bcac', '#409886', '#2e7064', '#204e46'); // the teal shell of a case

  /** A box with rounded corners, r across. */
  const rbox = (x0, y0, x1, y1, r) => (x, y) => {
    const dx = Math.max(x0 + r - x, 0, x - x1 + r),
      dy = Math.max(y0 + r - y, 0, y - y1 + r);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r;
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

  /* ---------- socks and bags ---------- */
  {
    icon('socks', (c) => {
      // a pair, the one behind a little higher: striped legs, a red top, heel and toe
      const sock = (x0, y0, p, q) => {
        const s = inPoly([[x0, 3 + y0], [x0 + 7.4, 3 + y0], [x0 + 7.4, 15.6 + y0], [x0 + 12, 16 + y0], [x0 + 14.2, 18.4 + y0], [x0 + 13.6, 22.2 + y0], [x0 + 11.4, 23.4 + y0], [x0 + 2.4, 23.4 + y0], [x0 + 0.2, 21 + y0], [x0, 18 + y0]]);
        cloth(c, s, (x, y) => {
          const v = y - y0;
          if (v <= 5 || (x - x0 < 3.6 && v > 18) || x - x0 > 10.6) return q;
          return v > 6 && v < 15 && (v - 7) % 4 < 2 ? q : p;
        });
        each(c, (x, y) => s(x, y) && y - y0 <= 5 && x % 2 && c.set(x, y, q.d));
      };
      sock(12.6, -1.4, deep(CW), deep(RD));
      sock(3, 0, CW, RD);
    });

    icon('handbag', (c) => {
      // the handle, an arch of leather
      tube(c, bez([8.6, 13, 1], [14.5, 0.6, 1], [20.4, 13, 1], 16), deep(PK));
      // the bag, a flap over its front with a gold clasp, stitching along its top
      const bag = inPoly([[5.4, 12.6], [23.6, 12.6], [25.8, 25], [24.6, 26.6], [4.4, 26.6], [3.2, 25]]);
      cloth(c, bag, PK);
      const flap = (x, y) => bag(x, y) && y <= 18 + 2.6 * (1 - ((x - 14.5) / 10) ** 2);
      each(c, (x, y) => flap(x, y) && !flap(x, y + 1) && c.set(x, y, PK.dd));
      stitch(c, bag, 6, 14, 23, 14, PK.d);
      c.rect(13, 19, 16, 21, GD.m);
      c.row(19, 13, 16, GD.l);
      c.col(16, 20, 21, GD.d);
    });

    icon('suitcase', (c) => {
      // the handle on top
      c.rect(11, 5, 18, 6, DK.m);
      c.row(5, 11, 18, DK.l);
      c.rect(11, 5, 12, 9, DK.m);
      c.rect(17, 5, 18, 9, DK.m);
      // the case: rounded, ribbed, its two halves meeting at a seam, catches and corners of steel
      const box = rbox(2.6, 9, 26.4, 26.6, 2.2);
      cloth(c, box, TEAL);
      for (const x of [7, 11, 18, 22]) each(c, (px, y) => px === x && box(px, y) && y > 13 && y < 25 && c.set(px, y, TEAL.d));
      each(c, (x, y) => box(x, y) && y === 12 && c.set(x, y, TEAL.dd));
      for (const x0 of [6, 21]) {
        c.rect(x0, 11, x0 + 2, 13, GD.m);
        c.row(11, x0, x0 + 2, GD.l);
      }
      for (const [x, y] of [
        [3, 10],
        [25, 10],
        [3, 25],
        [25, 25],
      ])
        c.rect(x, y, x + 1, y + 1, ST.l);
      // labels from its travels, with nothing written on them
      c.rect(14, 17, 19, 20, CW.l);
      c.row(18, 14, 19, RC.m);
    });

    icon('shopping-bag', (c) => {
      // two handles of twisted paper
      for (const [x0, col] of [
        [16, WD.dd],
        [11.6, WD.d],
      ])
        each(c, (x, y) => {
          const d = Math.hypot((x - x0) / 3.2, (y - 10) / 4.8);
          if (Math.abs(d - 1) < 0.17 && y < 10) c.set(x, y, col);
        });
      // the bag of brown paper: its front, its side folded in, a band of colour round it
      const front = inPoly([[4, 9.6], [20.4, 9.6], [20.4, 26.6], [4, 26.6]]),
        side = inPoly([[20.4, 9.6], [25.4, 9.6], [25.4, 26.6], [20.4, 26.6]]);
      cloth(c, front, WD);
      each(c, (x, y) => side(x, y) && c.set(x, y, x === 23 ? WD.dd : x < 23 ? WD.d : WD.m));
      each(c, (x, y) => (front(x, y) || side(x, y)) && y >= 9 && y <= 11 && c.set(x, y, y === 9 ? WD.hi : y === 11 ? WD.d : WD.l));
      each(c, (x, y) => (front(x, y) || side(x, y)) && y >= 19 && y <= 21 && c.set(x, y, side(x, y) ? RC.d : y === 19 ? RC.l : RC.m));
    });

    icon('briefcase', (c) => {
      // the handle
      tube(c, bez([10.6, 10, 0.9], [14.5, 3, 0.9], [18.4, 10, 0.9], 12), deep(LTH));
      // the case, a flap over its top, two brass catches, stitching
      const box = rbox(3, 9.6, 26, 26.6, 1.6);
      cloth(c, box, LTH);
      each(c, (x, y) => box(x, y) && y <= 14 && y > 10 && c.set(x, y, x < 6 ? LTH.hi : LTH.l));
      each(c, (x, y) => box(x, y) && y === 15 && c.set(x, y, LTH.dd));
      stitch(c, box, 4, 24.6, 25, 24.6, LTH.d);
      stitch(c, box, 4, 11, 25, 11, LTH.m);
      for (const x0 of [7, 20]) {
        c.rect(x0, 14, x0 + 2, 17, GD.m);
        c.row(14, x0, x0 + 2, GD.hi);
        c.col(x0 + 2, 15, 17, GD.d);
      }
    });

    icon('gym-bag', (c) => {
      // two handles rising from its top, wrapped together in a grip
      tube(c, bez([9.6, 14, 0.85], [10.2, 6.4, 0.85], [14.5, 6.4, 0.85], 12), DK);
      tube(c, bez([19.4, 14, 0.85], [18.8, 6.4, 0.85], [14.5, 6.4, 0.85], 12), DK);
      c.rect(12, 5, 17, 7, DK.l);
      c.row(5, 12, 17, DK.hi);
      for (const x of [13, 15]) c.col(x, 5, 7, DK.d);
      // the bag: long and round, the near end a round panel piped round its edge
      const body = any(rbox(6.4, 12.4, 23.2, 26.4, 2.4), ov(22.8, 19.4, 3.6, 7)),
        end = ov(6.6, 19.4, 3.8, 7);
      each(c, (x, y) => body(x, y) && c.set(x, y, band((y - 12.4) / 14, MBL)));
      each(c, (x, y) => {
        if (!end(x, y)) return;
        const q = ((x - 6.6) / 3.8) ** 2 + ((y - 19.4) / 7) ** 2;
        c.set(x, y, q > 0.6 ? (y < 18 ? DK.l : DK.m) : y < 16 ? MBL.l : y < 22 ? MBL.m : MBL.d);
      });
      // a white stripe along it; the zip along its top and the pull of the zip; the feet of the handles
      each(c, (x, y) => body(x, y) && !end(x, y) && x > 10 && (y === 19 || y === 20) && c.set(x, y, y === 19 ? CW.l : CW.m));
      for (let x = 10; x <= 22; x++) c.set(x, 13, x % 2 ? ST.l : ST.d);
      c.rect(21, 14, 22, 16, ST.l);
      c.set(22, 16, ST.d);
      c.rect(9, 13, 10, 14, DK.m);
      c.rect(19, 13, 20, 14, DK.m);
    });
  }

  /* ---------- jewellery and a watch ---------- */
  {
    icon('pearl-necklace', (c) => {
      // a string of pearls hanging as it would round a neck, the pearls growing towards the front, a drop below
      const pts = [];
      for (let i = 0; i <= 400; i++) {
        const t = -Math.PI / 2 + (Math.PI * i) / 400;
        pts.push([14.5 + 10 * Math.sin(t), 4.4 + 16.4 * Math.cos(t)]);
      }
      const len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const n = 12,
        beads = [];
      for (let k = 0; k < n; k++) {
        const s = k / (n - 1),
          i = len.findIndex((l) => l >= s * len[len.length - 1]);
        beads.push([...pts[Math.max(0, i)], 0.95 + 0.45 * Math.sin(Math.PI * s)]);
      }
      beads.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => ball(c, x, y, r + 0.3, () => CR));
      c.rect(14, 23, 15, 23, GD.m);
      eggBall(c, 14.5, 25.4, 1.7, 2, () => CR);
    });

    thing(
      'diamond-ring',
      (c) => {
        // the band of gold, seen a little from above
        ringAt(c, 14.5, 20.4, 7.6, 1.3, GD, 5.4);
        c.rect(13, 14, 16, 15, GD.d); // the setting
        // the stone: a flat top, sloping facets, a point below
        const gem = inPoly([[9.8, 10], [12, 6.6], [17, 6.6], [19.2, 10], [14.5, 15]]);
        each(c, (x, y) => {
          if (!gem(x, y)) return;
          if (y < 8 && x > 11 && x < 18) return c.set(x, y, y === 7 ? GL.hi : GL.l);
          if (y < 10) return c.set(x, y, x < 13 ? GL.l : x > 16 ? GL.d : GL.m);
          c.set(x, y, Math.abs(x - 14.5) < 0.6 ? CW.hi : x < 14.5 ? GL.m : GL.d);
        });
        dots(c, '10,10 19,10 12,7 17,7', GD.l); // its claws
      },
      { after: (c) => spark(c, 22, 6, GL.l) },
    );

    thing(
      'earrings',
      (c) => {
        for (const cx of [8.6, 20.4]) {
          // a bead of gold under the hook; a drop of gold hanging from it, a red stone set in it
          form(c, ov(cx, 12, 1.4, 1.4), GD);
          form(c, any(ov(cx, 23.4, 3.8, 4), inPoly([[cx - 3.3, 21.6], [cx + 3.3, 21.6], [cx, 14.2]])), GD, -0.2);
          egg(c, cx, 23.6, 1.8, 2.2, RC);
        }
      },
      {
        after: (c) => {
          // the hooks, thin wire
          for (const cx of [8.6, 20.4]) {
            const x = Math.round(cx);
            thread(c, [[x, 10], [x, 7], [x + 1, 6], [x + 2, 6], [x + 3, 7], [x + 3, 9]], GD.l);
          }
        },
      },
    );

    icon('bracelet', (c) => {
      // beads of many colours on a loop: the far ones smaller and darker, the near ones over them
      const cols = [RC, YL, LT, MBL, PU, OR],
        n = 14;
      Array.from({ length: n }, (_, k) => {
        const a = (k / n) * 2 * Math.PI;
        return { x: 14.5 + Math.cos(a) * 10, y: 16 + Math.sin(a) * 6.4, z: Math.sin(a), p: cols[k % cols.length] };
      })
        .sort((a, b) => a.z - b.z)
        .forEach((b) => ball(c, b.x, b.y, 2 + b.z * 0.35, () => (b.z < 0 ? deep(b.p) : b.p)));
    });

    icon('wristwatch', (c) => {
      // the strap, leather, stitched, holes in its tail
      const strap = (x, y) => x >= 11 && x <= 18 && ((y >= 2 && y <= 9) || (y >= 21 && y <= 27));
      cloth(c, strap, LTH);
      stitch(c, strap, 12, 3, 12, 27, LTH.l);
      stitch(c, strap, 17, 3, 17, 27, LTH.d);
      dots(c, '14,23 15,23 14,25 15,25', LTH.dd);
      // the crown to wind it; the case of gold; the white face, marks for the hours, the hands
      c.rect(22, 13, 24, 16, GD.m);
      c.row(13, 22, 24, GD.l);
      c.col(24, 14, 16, GD.d);
      ringAt(c, 14.5, 15, 6.5, 1, GD);
      egg(c, 14.5, 15, 5.6, 5.6, CW);
      dots(c, '14,10 15,10 19,15 14,20 15,20 10,15', DK.m);
      c.line(14, 15, 11, 12, DK.d);
      c.line(15, 15, 18, 11, DK.d);
      c.set(14, 15, GD.d);
      c.set(15, 15, GD.d);
    });

    icon('tiara', (c) => {
      // one band of silver rising to five points, open work between them, a pearl on every point, stones set in it
      const base = (x) => 23 + 3 * ((x - 14.5) / 11.5) ** 2,
        bump = (x, m, w, h) => h * Math.exp(-(((x - m) / w) ** 2)),
        high = (x) => 1.8 + bump(x, 14.5, 2.4, 10.4) + bump(x, 9.4, 1.9, 6.2) + bump(x, 19.6, 1.9, 6.2) + bump(x, 5, 1.6, 3.4) + bump(x, 24, 1.6, 3.4),
        tiara = (x, y) => x >= 3 && x <= 26 && y >= base(x) - high(x) && y <= base(x) + 1.4;
      each(c, (x, y) => {
        if (!tiara(x, y)) return;
        const top = !tiara(x, y - 1) || !tiara(x - 1, y),
          low = !tiara(x + 1, y) || !tiara(x, y + 1);
        c.set(x, y, top ? SV.hi : low ? SV.d : y >= base(x) - 1 ? SV.l : SV.m);
      });
      for (const [x, h] of [
        [12, 3.4],
        [17, 3.4],
        [7, 2.4],
        [22, 2.4],
      ]) {
        const y = Math.round(base(x) - h);
        dots(c, `${x},${y - 1} ${x - 1},${y} ${x},${y} ${x + 1},${y} ${x},${y + 1}`, SV.dd);
      }
      for (const x of [14.5, 9.4, 19.6, 5, 24]) ball(c, x, base(x) - high(x) - 0.2, 1.2, () => CR);
      egg(c, 14.5, base(14.5) - 6, 1.4, 1.9, PK);
      for (const x of [9.4, 19.6]) egg(c, x, base(x) - 4, 1.1, 1.4, MBL);
      for (const x of [6, 11, 18, 23]) c.set(x, Math.round(base(x)), PK.l);
    });
  }

  /* ---------- glasses: four different kinds ---------- */
  {
    add('eyeglasses', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // fine wire frames
      f(c) {
        for (const cx of [8, 21]) {
          // a clear lens with light across it, in a round rim of gold wire
          each(c, (x, y) => ov(cx, 16, 4.3, 4)(x, y) && c.set(x, y, x + y < cx + 13 ? GL.l : GL.m));
          dots(c, `${cx - 2},14 ${cx - 1},13 ${cx - 3},15`, CW.hi);
          ringAt(c, cx, 16, 4.6, 0.7, GD, 4.3);
        }
        // the bridge over the nose; the arms, folded back at the sides
        dots(c, '13,13 14,12 15,12 16,13', GD.l);
        dots(c, '3,13 2,12 26,13 27,12', GD.m);
        settle(c, 'eyeglasses');
      },
    });

    icon('sunglasses', (c) => {
      const lens = (cx) => inPoly([[cx - 5.2, 11.6], [cx + 5.2, 11.6], [cx + 4.8, 16.4], [cx + 2.6, 19.4], [cx - 2.6, 19.4], [cx - 4.8, 16.4]]),
        L = lens(8.4),
        R = lens(20.6);
      // thick black frames round the lenses, a heavy bar across the top
      each(c, (x, y) => {
        for (const t of [L, R]) if (!t(x, y) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => t(x + dx, y + dy)))) c.set(x, y, y < 13 ? DK.l : DK.m);
      });
      c.rect(3, 9, 26, 11, DK.m);
      c.row(9, 3, 26, DK.l);
      // dark lenses, a streak of light across each
      each(c, (x, y) => (L(x, y) || R(x, y)) && c.set(x, y, y < 14 ? NV.dd : y < 17 ? NV.d : NV.m));
      for (const cx of [8.4, 20.6]) c.line(Math.round(cx) - 3, 15, Math.round(cx), 12, NV.l);
    });

    icon('swim-goggles', (c) => {
      // the strap, round the back of the head
      each(c, (x, y) => {
        const d = Math.hypot((x - 14.5) / 11.8, (y - 15.4) / 8);
        if (Math.abs(d - 1) < 0.12 && y <= 17) c.set(x, y, y < 12 ? MBL.d : MBL.m);
      });
      // two cups: soft rubber round tinted lenses; a little strap over the nose
      c.rect(13, 17, 16, 18, DK.m);
      for (const cx of [8.8, 20.2]) {
        form(c, ov(cx, 17.4, 4.6, 3.6), DK, -0.2);
        egg(c, cx, 17.4, 3.2, 2.3, pale(MBL));
        dots(c, `${Math.round(cx) - 2},16 ${Math.round(cx) - 1},16`, CW.hi);
      }
    });
  }

  /* ---------- scarf, glove, ties, belt ---------- */
  {
    icon('wool-scarf', (c) => {
      // a scarf wound once round: the loop seen from a little above (its far side showing the inside), the two ends
      // hanging out from under its front, striped near the bottom, a fringe below
      const outer = ov(14.5, 9, 11, 6),
        inner = ov(14.5, 8.4, 6.6, 3),
        far = (x, y) => outer(x, y) && !inner(x, y) && y < 8.4,
        near = (x, y) => outer(x, y) && !inner(x, y) && y >= 8.4,
        endB = inPoly([[8.4, 11.4], [14.6, 11.4], [14.4, 24.4], [8, 24.4]]),
        endA = inPoly([[15.4, 11.4], [20.8, 11.4], [23.4, 22], [17.6, 22.8]]),
        bandsB = (y) => y === 19 || y === 20 || y === 22,
        bandsA = (x, y) => [17, 18, 20].includes(y + Math.round((x - 18) * 0.15));
      cloth(c, far, deep(RD));
      each(c, (x, y) => inner(x, y) && c.set(x, y, y < 8 ? GAP : RD.dd));
      cloth(c, endA, (x, y) => (bandsA(x, y) ? deep(CW) : deep(RD)));
      cloth(c, endB, (x, y) => (bandsB(y) ? CW : RD));
      // the knitting: ribs down the ends, along the loop
      each(c, (x, y) => {
        if (x % 2) return;
        if (endB(x, y) && endB(x - 1, y) && endB(x + 1, y)) c.set(x, y, step(bandsB(y) ? CW : RD, c.get(x, y)));
        else if (!endB(x, y) && endA(x, y) && endA(x - 1, y) && endA(x + 1, y)) c.set(x, y, step(bandsA(x, y) ? deep(CW) : deep(RD), c.get(x, y)));
      });
      cloth(c, near, RD);
      each(c, (x, y) => near(x, y) && near(x, y - 1) && near(x, y + 1) && y % 2 === 0 && c.set(x, y, step(RD, c.get(x, y))));
      // the fringes
      for (let x = 8; x <= 14; x += 2) c.col(x, 25, 27, x % 4 ? RD.m : RD.d);
      for (let x = 18; x <= 23; x += 2) c.col(x, 23, 25, RD.dd);
    });

    icon('glove', (c) => {
      // a knitted glove, its back to us: four fingers, the thumb out to the side, a white ribbed cuff
      const F = [
          [9.4, 12.6, 5.4],
          [12.8, 12.2, 3.4],
          [16.2, 12.2, 4.2],
          [19.4, 13, 7.2],
        ],
        palm = rbox(7.8, 11.6, 21.2, 23, 3),
        fingers = F.map(([x, b, t]) => (px, py) => seg(px, py, x, b, x, t) <= 1.62),
        thumb = (px, py) => seg(px, py, 9.6, 19, 4.8, 13.4) <= 1.8,
        hand = any(palm, thumb, ...fingers);
      form(c, hand, PU, -0.15);
      // the gaps between the fingers, and where the thumb leaves the hand
      for (let k = 0; k < 3; k++) {
        const x = Math.round((F[k][0] + F[k + 1][0]) / 2 - 0.2);
        for (let y = Math.round(Math.max(F[k][2], F[k + 1][2]) + 1.4); y <= 12; y++) c.set(x, y, PU.dd);
      }
      dots(c, '7,16 8,17 8,18', PU.dd);
      // knitting: a little row of stitches every third row
      each(c, (x, y) => hand(x, y) && hand(x - 1, y) && hand(x + 1, y) && y % 3 === 0 && x % 2 === 0 && c.set(x, y, step(PU, c.get(x, y))));
      // three lines of stitching down the back of the hand
      for (const x of [12, 14, 17]) stitch(c, palm, x, 13, x, 20, PU.l);
      const cuff = rbox(8.4, 21.6, 20.6, 27, 1);
      rib(c, cuff, CW);
      c.row(22, 9, 20, CW.l);
      c.row(27, 9, 20, CW.dd);
    });

    icon('neck-tie', (c) => {
      // the knot, the blade below it with stripes slanting across, its point
      const knot = inPoly([[11.4, 3], [17.6, 3], [16.6, 8.2], [12.4, 8.2]]),
        blade = inPoly([[12.4, 8.6], [16.6, 8.6], [19.8, 22.4], [14.5, 27.4], [9.2, 22.4]]),
        stripe = (x, y) => (x + y + 1) % 6;
      cloth(c, blade, (x, y) => (stripe(x, y) < 2 ? NV : stripe(x, y) === 2 ? GD : RD));
      cloth(c, knot, RD);
      // the knot is a fold over itself: lit on its left, a shadow under it, a dimple below
      c.col(12, 4, 7, RD.l);
      c.row(8, 13, 16, RD.dd);
      c.col(14, 9, 11, RD.dd);
      c.col(13, 9, 10, RD.l);
    });

    icon('bow-tie', (c) => {
      // two wings, broad and pinched in the middle of their outer edge, gathered into a narrow knot; dotted
      const wl = [
          [2.6, 8.4],
          [8, 10.8],
          [12.6, 13],
          [12.6, 17],
          [8, 19.2],
          [2.6, 21.6],
          [4.4, 15],
        ],
        wingL = inPoly(wl),
        wingR = inPoly(flip(wl)),
        wings = any(wingL, wingR),
        dot = (x, y) => (x % 4 === 1 && y % 4 === 1) || (x % 4 === 3 && y % 4 === 3);
      cloth(c, wings, NV);
      // the cloth gathered into the knot
      crease(c, wings, 11, 14, 5, 11, NV);
      crease(c, wings, 11, 16, 5, 19, NV);
      crease(c, wings, 18, 14, 24, 11, NV);
      crease(c, wings, 18, 16, 24, 19, NV);
      each(c, (x, y) => wings(x, y) && dot(x, y) && c.set(x, y, CW.l));
      const knot = rbox(12, 11.4, 17, 18.6, 1.2);
      cloth(c, knot, deep(NV));
      c.col(13, 12, 17, NV.m);
      c.set(15, 15, CW.m);
    });

    icon('belt', (c) => {
      // a belt laid out in a curve: its strap stitched along both edges, holes towards its pointed end, a brass
      // buckle at the other end and a keeper beside it
      const path = smooth([[6.4, 22.8], [11.6, 21.4], [16.4, 17.4], [19.8, 11.8], [23.8, 5.6]], 2.5),
        n = path.length;
      for (let i = n - 5; i < n; i++) path[i][2] = 2.5 - (i - (n - 6)) * 0.42;
      each(c, (x, y) => {
        const b = tubeAt(path, x, y);
        if (b.q > 1) return;
        const t = b.i / (n - 1);
        if (Math.abs(t - 0.2) < 0.028) return c.set(x, y, b.s < 0 ? LTH.l : LTH.d);
        c.set(x, y, b.q > 0.74 ? (b.s < 0 ? LTH.l : LTH.dd) : b.q > 0.42 && Math.floor(b.i * 2.2) % 2 && t > 0.08 && t < 0.92 ? (b.s < 0 ? LTH.hi : LTH.d) : LTH.m);
      });
      // a keeper, a little wider than the strap
      each(c, (x, y) => {
        const b = tubeAt(path, x, y);
        if (b.q > 1 && b.q < 1.3 && Math.abs(b.i / (n - 1) - 0.2) < 0.028) c.set(x, y, LTH.d);
      });
      for (const t of [0.66, 0.74, 0.82]) {
        const [x, y] = path[Math.round(t * (n - 1))];
        c.set(Math.round(x), Math.round(y), GAP);
      }
      // the buckle: a frame of brass round the end of the strap, the prong across it
      const outer = rbox(3, 18.4, 9.6, 27, 1.8),
        inner = rbox(4.8, 20.2, 7.8, 25.2, 0.6);
      each(c, (x, y) => outer(x, y) && !inner(x, y) && c.set(x, y, x < 4.6 || y < 19.6 ? GD.l : x > 8.2 || y > 25.6 ? GD.d : GD.m));
      c.row(22, 4, 9, GD.hi);
      c.row(23, 5, 9, GD.d);
    });
  }

  /* ---------- umbrella, hair bow, hanger ---------- */
  {
    icon('umbrella', (c) => {
      // the canopy: four panels between the ribs, each edge between two ribs curving up; the tip on top
      const cx = 14.5,
        cy = 15,
        rx = 12.6,
        ry = 11,
        ribs = [-1, -Math.SQRT1_2, 0, Math.SQRT1_2, 1].map((s) => cx + rx * s),
        edge = (x) => {
          for (let k = 0; k < 4; k++)
            if (x >= ribs[k] && x <= ribs[k + 1]) return cy + 0.6 - 2 * Math.sin((Math.PI * (x - ribs[k])) / (ribs[k + 1] - ribs[k]));
          return cy;
        },
        canopy = (x, y) => ov(cx, cy, rx, ry)(x, y) && y <= edge(x),
        lon = (x, y) => {
          const h = rx * Math.sqrt(Math.max(1e-6, 1 - ((y - cy) / ry) ** 2));
          return Math.asin(Math.max(-1, Math.min(1, (x - cx) / h)));
        };
      c.rect(14, 2, 15, 4, DK.m);
      c.set(14, 2, DK.l);
      each(c, (x, y) => {
        if (!canopy(x, y)) return;
        const L = lon(x, y),
          k = Math.floor((L + Math.PI / 2) / (Math.PI / 4)),
          f = (L + Math.PI / 2) / (Math.PI / 4) - k,
          nx = (x - cx) / rx,
          ny = Math.max(-1, (y - cy) / ry),
          // each panel is hollow between its ribs: lit on the side that faces the light
          l = litAt(nx * 0.9, ny * 0.9) + (f < 0.5 ? 0.12 : -0.12);
        c.set(x, y, Math.min(f, 1 - f) < 0.09 && y > 5 ? RC.dd : toneOf(RC, l));
      });
      // the tips of the ribs, below the edge
      for (const x of ribs.slice(1, 4)) c.set(Math.round(x), Math.round(cy + 1), DK.l);
      // the shaft and the crook of the handle
      c.rect(14, 16, 15, 22, DK.m);
      c.col(14, 16, 22, DK.l);
      tube(c, smooth([[14.6, 21.6], [14.6, 24.4], [13, 26], [11, 25.8], [10.2, 24]], 1.15), STEM);
    });

    icon('hair-bow', (c) => {
      // two long tails, their ends cut in a V; two full loops, the inside of each in shadow; the knot over all
      const tailL = inPoly([[12.4, 13], [15, 14.4], [11.8, 26.6], [10.4, 24.6], [8, 25.6]]),
        tailR = inPoly([[14.4, 14.4], [16.8, 13], [21.8, 24.4], [19.6, 23.8], [18.2, 26]]);
      cloth(c, tailR, deep(PK));
      cloth(c, tailL, PK);
      crease(c, tailL, 13, 16, 10, 24, PK);
      const loopL = rot(ov(7.8, 10.4, 6, 4.8), 7.8, 10.4, -0.28),
        loopR = rot(ov(21.2, 10.4, 6, 4.8), 21.2, 10.4, 0.28),
        holeL = rot(ov(9.8, 10.6, 3.2, 2.1), 9.8, 10.6, -0.28),
        holeR = rot(ov(19.2, 10.6, 3.2, 2.1), 19.2, 10.6, 0.28);
      form(c, loopL, PK, -0.2);
      form(c, loopR, PK, -0.1);
      each(c, (x, y) => (holeL(x, y) || holeR(x, y)) && c.set(x, y, y < 10 ? PK.dd : PK.d));
      // the folds that run into the knot; a shine on the satin
      crease(c, loopL, 11, 8, 4, 8, PK);
      crease(c, loopR, 18, 13, 25, 13, PK);
      dots(c, '4,9 5,8 6,8 21,7 22,7 23,8', PK.hi);
      const knot = rbox(12, 7.8, 17, 14.2, 1.4);
      cloth(c, knot, PK);
      c.col(14, 9, 13, PK.d);
      c.set(13, 9, PK.hi);
    });

    add('coat-hanger', {
      res: 3,
      w: 30,
      h: 30,
      line: 1, // so that the space inside the hanger stays open
      f(c) {
        // the wooden shoulders and the bar for trousers
        tube(c, [...bez([3, 22.2, 1.3], [7.6, 14.6, 1.5], [14.5, 13.6, 1.6], 14), ...bez([14.5, 13.6, 1.6], [21.4, 14.6, 1.5], [26, 22.2, 1.3], 14)], STEM);
        tube(c, rod([3.6, 23.6, 0.85], [25.4, 23.6, 0.85]), STEM);
        // the hook of steel wire, screwed in at the top
        const arc = Array.from({ length: 13 }, (_, i) => {
          const a = Math.PI + (i / 12) * Math.PI;
          return [17 + 2.5 * Math.cos(a), 7.6 + 2.5 * Math.sin(a), 0.8];
        });
        tube(c, [...rod([14.5, 12.6, 0.8], [14.5, 7.6, 0.8], 6), ...arc, [19.4, 8.8, 0.8]], ST);
        c.rect(14, 11, 15, 12, ST.l);
        settle(c, 'coat-hanger');
      },
    });
  }

  /* ---------- costume ---------- */
  {
    icon('carnival-mask', (c) => {
      // a mask for the eyes, its outer corners swept up, edged in gold; feathers rising from a jewel at one side
      const lobeL = rot(ov(9, 22, 7, 4.8), 9, 22, 0.22),
        lobeR = rot(ov(20, 22, 7, 4.8), 20, 22, -0.22),
        tipL = inPoly([[2.6, 20.4], [2.2, 16.2], [6.4, 18.2]]),
        tipR = inPoly([[26.4, 20.4], [26.8, 16.2], [22.6, 18.2]]),
        nose = ov(14.5, 27, 2.6, 2.8),
        mask = (x, y) => (lobeL(x, y) || lobeR(x, y) || tipL(x, y) || tipR(x, y)) && !nose(x, y),
        eyeL = rot(ov(9.8, 21.8, 3.2, 1.7), 9.8, 21.8, 0.22),
        eyeR = rot(ov(19.2, 21.8, 3.2, 1.7), 19.2, 21.8, -0.22),
        eyes = any(eyeL, eyeR);
      // the feathers first, so that the mask lies over their quills
      const feather = (x0, y0, a, len, wid, p) => {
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
          if (Math.abs(v) > half * 0.5 && Math.floor(u - Math.abs(v) * 0.6) % 4 === 1) return; // the vane parts here and there
          c.set(x, y, Math.abs(v) < 0.5 ? p.hi : Math.abs(v) > half - 0.7 ? p.d : v < 0 ? p.l : p.m);
        });
      };
      feather(21.6, 18.2, -2.2, 12, 4.2, PK);
      feather(21.6, 18.2, -1.18, 10.8, 3.8, LT);
      feather(21.6, 18.2, -1.66, 14.6, 4.6, YL);
      form(c, mask, PU, -0.1);
      // gold along its edges and round the eyes, which are dark
      each(c, (x, y) => {
        if (!mask(x, y) || eyes(x, y)) return;
        const out = !mask(x - 1, y) || !mask(x + 1, y) || !mask(x, y - 1) || !mask(x, y + 1),
          rim = eyes(x - 1, y) || eyes(x + 1, y) || eyes(x, y - 1) || eyes(x, y + 1);
        if (out) c.set(x, y, y < 18 && !mask(x, y - 1) ? GD.l : GD.d);
        else if (rim) c.set(x, y, GD.m);
      });
      each(c, (x, y) => eyes(x, y) && c.set(x, y, GAP));
      // the jewel that holds the feathers
      ball(c, 21.6, 18.2, 1.9, () => GD);
      egg(c, 21.6, 18.2, 1, 1, RC);
    });

    icon('hero-cape', (c) => {
      // a cape spread out as if on someone's back: folds fanning from the collar, the hem rising and falling with them
      const fold = (x, y) => Math.atan2(x - 14.5, y + 8) * 24 + 0.6,
        hem = (x) => 25.2 + 1.3 * Math.sin(fold(x, 26)),
        body = inPoly([[9.4, 5], [19.6, 5], [26.8, 28], [2.2, 28]]),
        cape = (x, y) => body(x, y) && y <= hem(x);
      each(c, (x, y) => {
        if (!cape(x, y)) return;
        const s = Math.sin(fold(x, y)),
          side = !cape(x - 1, y) ? 0.5 : !cape(x + 1, y) ? -0.5 : 0,
          v = s + side;
        c.set(x, y, v > 0.65 ? RC.l : v > -0.05 ? RC.m : v > -0.7 ? RC.d : RC.dd);
      });
      // the hem turned in: a dark line along it where the folds go back
      each(c, (x, y) => cape(x, y) && !cape(x, y + 1) && Math.sin(fold(x, y)) < 0.2 && c.set(x, y, RC.dd));
      // the collar standing up behind the neck, its inside in shadow
      const collar = inPoly([[6.4, 2.4], [22.6, 2.4], [19.8, 6.4], [9.2, 6.4]]);
      each(c, (x, y) => collar(x, y) && c.set(x, y, y < 3 ? RC.l : !collar(x - 1, y) ? RC.m : !collar(x + 1, y) ? RC.d : RC.dd));
      // two gold clasps with a chain between them
      ball(c, 9.6, 6.8, 1.7, () => GD);
      ball(c, 19.4, 6.8, 1.7, () => GD);
      for (let x = 12; x <= 17; x++) c.set(x, 7, x % 2 ? GD.l : GD.d);
    });

    thing(
      'fairy-wings',
      (c) => {
        // two pairs of wings, thin as glass, veined, pale towards their tips; a knot of ribbon where they join
        const upL = rot(ov(8.2, 10, 6.8, 4.6), 8.2, 10, 0.62),
          loL = rot(ov(9.4, 19.8, 5.4, 3.6), 9.4, 19.8, -0.55),
          half = any(upL, loL),
          wing = (x, y) => half(x, y) || half(29 - x, y);
        each(c, (x, y) => {
          if (!wing(x, y)) return;
          const d = Math.hypot(x - 14.5, y - 15) / 12;
          c.set(x, y, d < 0.38 ? PU.l : d < 0.66 ? GL.l : GL.hi);
        });
        each(c, (x, y) => wing(x, y) && (!wing(x - 1, y) || !wing(x + 1, y) || !wing(x, y - 1) || !wing(x, y + 1)) && c.set(x, y, y < 14 ? PU.m : PU.d));
        const vein = (x0, y0, x1, y1) => {
          const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
          for (let i = 0; i <= n; i++) {
            const x = Math.round(x0 + ((x1 - x0) * i) / n),
              y = Math.round(y0 + ((y1 - y0) * i) / n);
            for (const X of [x, 29 - x]) if (wing(X, y)) c.set(X, y, PU.m);
          }
        };
        vein(13, 13, 4, 6.4);
        vein(9, 10, 6, 12.6);
        vein(9, 10, 9, 5.6);
        vein(13, 17, 6, 22);
        vein(9.6, 19.6, 7, 18.4);
        // dots of colour on the upper wings
        for (const [x, y] of [
          [6, 8],
          [10, 7],
          [5, 11],
        ])
          for (const X of [x, 29 - x]) if (wing(X, y)) c.set(X, y, PK.l);
        const knot = ov(14.5, 15, 2.2, 3.6);
        form(c, knot, PK);
        c.set(14, 13, PK.hi);
      },
      {
        settle: false,
        after: (c) => {
          spark(c, 4, 17, GL.l, 1);
          spark(c, 25, 17, GL.l, 1);
          spark(c, 14, 4, GL.l);
        },
      },
    );

    icon('bunny-ears', (c) => {
      // two long white ears on a black headband, pink inside; the right one bends over at the top
      const earL = rot(ov(10, 10.8, 3.4, 8.6), 10, 10.8, -0.12),
        innerL = rot(ov(10.1, 11.6, 1.6, 6.4), 10.1, 11.6, -0.12),
        stem = (x, y) => ov(19.4, 14, 3.2, 6.4)(x, y) && y >= 10.6,
        innerR = (x, y) => ov(19.4, 15.2, 1.5, 4.4)(x, y) && y >= 12,
        flap = rot(ov(22.8, 11.4, 4.6, 2.3), 22.8, 11.4, 0.6);
      form(c, earL, CW, -0.2);
      form(c, innerL, PK, -0.4);
      form(c, stem, CW, -0.1);
      form(c, innerR, PK, -0.4);
      form(c, flap, CW, 0.05);
      // the fold, where the ear bends over
      each(c, (x, y) => flap(x, y) && !flap(x, y + 1) && stem(x, y + 1) && c.set(x, y, CW.dd));
      each(c, (x, y) => stem(x, y) && flap(x, y - 1) && !flap(x, y) && c.set(x, y, CW.d));
      // the headband
      each(c, (x, y) => {
        const d = Math.hypot((x - 14.5) / 11.6, (y - 27.6) / 9.6);
        if (d > 1 || d < 0.81 || y > 27) return;
        c.set(x, y, d < 0.86 ? DK.d : y < 22 && x < 15 ? DK.l : DK.m);
      });
    });

    icon('disguise-glasses', (c) => {
      // bushy brows over round black frames, a big pink nose below them, a thick moustache under that
      const HB = T('#a07858', '#7a5438', '#5a3a26', '#40281c', '#2a1a14'), // brown hair
        browL = (x, y) => ov(8.6, 4.8, 4.6, 1.9)(x, y) && !(y < 4 && x % 2 === 0),
        browR = (x, y) => ov(20.4, 4.8, 4.6, 1.9)(x, y) && !(y < 4 && x % 2 === 1);
      each(c, (x, y) => (browL(x, y) || browR(x, y)) && c.set(x, y, y < 4 ? HB.m : (x + y) % 3 ? HB.d : HB.dd));
      for (const cx of [8.6, 20.4]) {
        each(c, (x, y) => ov(cx, 11.4, 3.4, 3.4)(x, y) && c.set(x, y, x + y < cx + 10 ? GL.l : GL.m));
        dots(c, `${Math.round(cx) - 2},10 ${Math.round(cx) - 1},9`, CW.hi);
        ringAt(c, cx, 11.4, 4.3, 1.1, DK);
      }
      c.rect(12, 9, 17, 10, DK.m);
      // the nose, from the bridge of the glasses down to a round end with its nostrils
      form(c, any(rbox(12.6, 10, 16.4, 17, 1.4), ov(14.5, 17.6, 3.4, 2.8)), SK, -0.1);
      dots(c, '13,19 16,19', SK.dd);
      c.set(13, 12, SK.hi);
      // the moustache, two bushy halves curling up at their ends
      const mo = (x, y) => (ov(10.6, 22.4, 5, 2.2)(x, y) || ov(18.4, 22.4, 5, 2.2)(x, y) || ov(5.4, 20.8, 1.6, 1.4)(x, y) || ov(23.6, 20.8, 1.6, 1.4)(x, y)) && !(y > 23.6 && Math.abs(x - 14.5) < 1);
      each(c, (x, y) => mo(x, y) && c.set(x, y, y < 22 && x % 3 === 0 ? HB.m : x % 2 ? HB.d : HB.dd));
    });
  }

  return done();
};
