/* School, office & tech, part 1 — books (an open one with a ribbon, a spiral notebook, a stack of four), things to
 * write and draw with (a pencil, a ballpoint pen, a box of crayons, an eraser, a ruler, a glue stick, a pencil case),
 * scissors, a red rucksack, a desk globe, a blackboard on its feet, a calculator, a paper clip, a stapler, sticky
 * notes, a folder, a clipboard, a newspaper, a certificate with its seal, a marked test paper, and machines (a laptop,
 * a desktop computer with its tower, a keyboard, a mouse on its mat, a smartphone, a red push-button telephone, a
 * tablet on its stand, a camera with a big lens, a camcorder, a flat television and a little rounded one with rabbit ears).
 * Nothing written on them is legible: lines, bars, ticks and marks stand for writing. Each differs from the like
 * things already in the library: the telephone has buttons where the library's green one has a dial, the globe is a
 * small one for a desk, the television with rabbit ears is pale green where the library's are red and wooden. Every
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
  /** Fill a polygon: col one colour or (x, y) => colour. */
  const poly = (c, pts, col) => {
    const t = inPoly(pts);
    each(c, (x, y) => {
      if (!t(x, y)) return;
      const k = typeof col === 'function' ? col(x, y) : col;
      if (k) c.set(x, y, k);
    });
    return t;
  };
  /** A sheet turned by a about its middle cx, cy, w by h: u, v measured from its top left corner, or null outside it. */
  const sheet = (cx, cy, w, h, a) => (x, y) => {
    const dx = x - cx,
      dy = y - cy,
      u = dx * Math.cos(a) + dy * Math.sin(a) + w / 2,
      v = -dx * Math.sin(a) + dy * Math.cos(a) + h / 2;
    return u >= 0 && u <= w && v >= 0 && v <= h ? [u, v] : null;
  };
  /** The point u, v of such a sheet in the picture. */
  const onSheet = (cx, cy, w, h, a, u, v) => {
    const du = u - w / 2,
      dv = v - h / 2;
    return [cx + du * Math.cos(a) - dv * Math.sin(a), cy + du * Math.sin(a) + dv * Math.cos(a)];
  };
  /** A box seen from above and in front: its top a, b, c, d (back left, back right, front right, front left), t deep;
   * top(x, y) and front(x, y, s) give colours, s from 0 at the top edge of the front to 1 at its foot. */
  const box = (cv, [A, B, Cc, D], t, top, front, end) => {
    if (end) poly(cv, [Cc, B, [B[0], B[1] + t], [Cc[0], Cc[1] + t]], end);
    const f = inPoly([D, Cc, [Cc[0], Cc[1] + t], [D[0], D[1] + t]]);
    each(cv, (x, y) => {
      if (!f(x, y)) return;
      const k = (x - D[0]) / (Cc[0] - D[0]),
        y0 = D[1] + (Cc[1] - D[1]) * k;
      cv.set(x, y, front(x, y, Math.max(0, Math.min(1, (y - y0) / t))));
    });
    poly(cv, [A, B, Cc, D], top);
    return (x, y) => f(x, y) || inPoly([A, B, Cc, D])(x, y);
  };

  const BRD = T('#e88a7c', '#bc4a44', '#94343a', '#6c242c', '#48181e'), // a red book
    GRN = T('#9cc49a', '#6a9a6e', '#4a7a52', '#34583c', '#223c28'), // a green one
    TEAL2 = T('#9ad8d0', '#5cb0a8', '#3c8a84', '#2a6460', '#1c4442'), // teal card, teal plastic
    RED = T('#f08070', '#d0443c', '#a8302e', '#7c2226', '#521820'), // red cloth, red plastic
    BLE = T('#9ab4dc', '#5a7cb4', '#3e5c94', '#2c4270', '#1e2c4c'), // blue enamel
    LCD = T('#e0ead0', '#c4d2ac', '#a2b08a', '#7c8a68', '#58644a'), // a grey-green display
    SEA = T('#7ab8c8', '#4a8aa4', '#306a86', '#224c64', '#163446'), // the sea of a globe
    LAND = T('#f0dca0', '#d8b870', '#b49450', '#88703a', '#5c4c28'), // its land
    BB = T('#5c6470', '#424a56', '#323842', '#262a32', '#1a1d23'); // a black slate board

  /* ---------- books ---------- */
  {
    // a book lying open: its pages rising to the spine, the cover under them, a picture and lines, a red ribbon
    thing('open-book', (c) => {
      const L = [
          [3, 11.6],
          [6, 10.6],
          [9, 10],
          [12, 9.8],
          [13.6, 10.4],
          [14.5, 11.4],
        ],
        Lb = [
          [14.5, 22.6],
          [13.6, 21.8],
          [12, 21.4],
          [9, 21.4],
          [6, 21.8],
          [3, 22.6],
        ],
        widen = (pts) => pts.map(([x, y]) => [14.5 - (14.5 - x) * 1.07, y + 2.8]);
      poly(c, widen([...L, ...Lb]), (x) => (x < 4 ? NV.l : NV.m));
      poly(c, flip(widen([...L, ...Lb])), (x) => (x > 25 ? NV.d : NV.m));
      for (const side of [Lb, flip(Lb)]) poly(c, [...side, ...side.slice().reverse().map(([x, y]) => [x, y + 1.8])], (x, y) => (y % 2 ? CW.l : CW.m));
      const left = poly(c, [...L, ...Lb], (x) => (x > 13 ? CW.l : CW.hi)),
        right = poly(c, flip([...L, ...Lb]), (x) => (x < 16 ? CW.m : CW.l));
      // lines of writing, rising toward the spine as the pages do
      for (let k = 0; k < 6; k++)
        for (let x = 4; x <= 25; x++) {
          if (x > 12 && x < 17) continue;
          const t = x < 14.5 ? (x - 3) / 9 : (26 - x) / 9,
            y = Math.round(12.8 + k * 1.7 - 1.3 * Math.min(1, t));
          if (x > 17 && x < 24 && k < 2) continue;
          if ((x * 7 + k * 5) % 9 === 0) continue;
          if ((x < 14.5 ? left : right)(x, y)) c.set(x, y, x < 14.5 ? CW.m : CW.d);
        }
      // a small picture on the right-hand page: sky, a hill, the sun
      for (let x = 18; x <= 23; x++)
        for (let y = 11; y <= 14; y++) {
          const yy = y - (x > 20 ? 0 : 0);
          if (!right(x, yy)) continue;
          c.set(x, yy, y >= 13 - (x > 20 ? 1 : 0) ? LF.m : x === 22 && y === 11 ? YL.l : MBL.l);
        }
      c.col(14, 11, 22, CW.m);
      c.col(15, 11, 22, CW.d);
      // the ribbon
      c.rect(14, 22, 15, 25, RC.m);
      c.col(15, 22, 25, RC.d);
      c.set(14, 26, RC.d);
    });

    // a spiral-bound notebook with a teal card cover and a plain label
    thing('notebook', (c) => {
      const cx = 14.6,
        cy = 15.4,
        w = 19,
        h = 20,
        a = -0.08,
        pages = sheet(cx + 0.8, cy + 1.6, w, h, a),
        cover = sheet(cx, cy, w, h, a);
      each(c, (x, y) => {
        const p = pages(x, y);
        if (p) c.set(x, y, Math.round(p[1]) % 2 ? CW.l : CW.m);
      });
      each(c, (x, y) => {
        const q = cover(x, y);
        if (!q) return;
        const [u, v] = q,
          s = u / w + v / h;
        let col = s < 0.45 ? TEAL2.l : s > 1.55 ? TEAL2.d : TEAL2.m;
        if (u > 4.6 && u < 14.4 && v > 7.4 && v < 12.4) col = u > 13.4 || v > 11.4 ? CW.m : CW.hi;
        if (u > 6.8 && u < 12.2 && Math.abs(v - 9.6) < 0.5) col = KN.l;
        if (u > 0.6 && Math.abs(v - 1.6) < 0.5 && (u - 1.2) % 2.2 < 0.9) col = GAP;
        c.set(x, y, col);
      });
      // the coils of wire over its top edge
      for (let k = 0; k < 8; k++) {
        const [x, y] = onSheet(cx, cy, w, h, a, 1.6 + k * 2.2, 0).map(Math.round);
        c.set(x, y - 2, ST.hi);
        c.set(x, y - 1, ST.l);
        c.set(x, y, ST.m);
        c.set(x, y + 1, ST.d);
      }
    });

    // four books stacked, each turned a little: spines, page edges, a ribbon hanging from the top one
    thing('book-stack', (c) => {
      const spine = (p, bands) => (x, y, s) => (bands.some((b) => Math.abs(x - b) < 0.8) ? (s < 0.5 ? GD.l : GD.m) : s < 0.25 ? p.l : s > 0.8 ? p.d : p.m),
        pages = (p) => (x, y, s) => (s < 0.2 || s > 0.85 ? p.m : y % 2 ? CW.l : CW.m);
      box(
        c,
        [
          [4, 19.2],
          [24.6, 18.4],
          [26.2, 21.4],
          [4.6, 22.2],
        ],
        4,
        BRD.l,
        (x, y, s) => (x > 11 && x < 18 && s > 0.3 && s < 0.72 ? BRD.dd : spine(BRD, [6.5, 23.5])(x, y, s)),
        BRD.d,
      );
      box(
        c,
        [
          [5.2, 15.4],
          [23.4, 16.2],
          [24, 19],
          [5.6, 18.2],
        ],
        3.2,
        NV.l,
        pages(NV),
        NV.d,
      );
      box(
        c,
        [
          [6.2, 11.8],
          [22, 11.2],
          [22.8, 14],
          [6.8, 14.6],
        ],
        3,
        GRN.l,
        spine(GRN, [8.6, 20.6]),
        GRN.d,
      );
      box(
        c,
        [
          [8, 7.6],
          [20.6, 8.8],
          [20.2, 11.4],
          [7.6, 10.2],
        ],
        2.4,
        LTH.l,
        pages(LTH),
        LTH.d,
      );
      c.col(13, 11, 15, RC.m);
      c.set(13, 16, RC.d);
    });
  }

  /* ---------- to write and draw with ---------- */
  {
    // a yellow pencil with three faces, sharpened, a steel ferrule and a pink eraser
    thing('pencil', (c) =>
      along(c, 3.4, 26, 25.6, 4, (u, v, L) => {
        if (u < 0 || u > L) return null;
        const W = 2.3;
        let w = u < 5.6 ? 0.3 + (W - 0.3) * (u / 5.6) : W;
        if (u > L - 2.2) w = W * Math.sqrt(Math.max(0, 1 - ((u - (L - 2.2)) / 2.4) ** 2));
        if (Math.abs(v) > w) return null;
        const s = v / w,
          f = s < -0.34 ? 0 : s < 0.34 ? 1 : 2;
        if (u < 1.8) return [DK.l, DK.m, DK.d][f];
        if (u < 5.6 + 0.6 * Math.sin(v * 2.4)) return [WD.hi, WD.l, WD.m][f];
        if (u < L - 5.4) return f === 0 && s < -0.62 ? YL.hi : [YL.l, YL.m, YL.d][f];
        if (u < L - 2.4) return Math.floor(u * 1.6) % 2 ? [ST.l, ST.m, ST.d][f] : [ST.hi, ST.l, ST.m][f];
        return [PK.l, PK.m, PK.d][f];
      }),
    );

    // a ballpoint pen: a steel point, a ribbed grip, a clear barrel with the ink in it, a blue cap with a clip
    thing('pen', (c) =>
      along(c, 3.6, 25.6, 25.4, 3.8, (u, v, L) => {
        if (u < 0 || u > L) return null;
        if (u > L - 9 && u < L - 2 && v > -3 && v < -1.9) return u < L - 8.2 ? ST.m : SV.hi;
        let w = u < 1 ? 0.5 : u < 3.4 ? 0.5 + (u - 1) / 2.4 : u < 9.4 ? 1.9 : u < L - 6 ? 1.7 : u < L - 2 ? 1.8 : 1.1 * Math.sqrt(Math.max(0, 1 - ((u - L + 2) / 2.2) ** 2));
        if (Math.abs(v) > w) return null;
        const s = v / w;
        if (u < 1) return DK.m;
        if (u < 3.4) return rodTone(ST, s);
        if (u < 9.4) return Math.floor(u * 1.25) % 2 ? step(NV, rodTone(NV, s), 1) : rodTone(NV, s);
        if (u < L - 6) return Math.abs(v) < 0.55 ? (s < 0 ? BL.m : BL.d) : rodTone(GL, s);
        return rodTone(BL, s);
      }),
    );

    // a box of seven crayons standing in it, their points sharpened
    thing('crayons', (c) => {
      const cols = [RC, OR, YL, LF, MBL, PU, CO];
      c.rect(6, 12, 25, 14, NV.dd);
      cols.forEach((p, i) => {
        const x0 = 6 + Math.round(i * 2.7),
          top = 4 + ((i * 5) % 4);
        for (let y = top; y <= 15; y++)
          for (let k = 0; k <= 1; k++) {
            if (y === top && k === 1) continue;
            const col = y <= top + 1 ? (k ? p.d : p.hi) : y === top + 4 || y === top + 5 ? p.dd : k ? p.m : p.l;
            c.set(x0 + k, y, col);
          }
      });
      poly(
        c,
        [
          [24, 14],
          [26.6, 12.4],
          [26.6, 24.8],
          [24, 26.4],
        ],
        NV.d,
      );
      poly(
        c,
        [
          [5, 14],
          [24, 14],
          [24, 26.4],
          [5, 26.4],
        ],
        (x, y) => (y === 14 ? NV.l : y >= 18 && y <= 20 ? CW.l : x < 7 ? NV.l : NV.m),
      );
      cols.forEach((p, i) => c.set(7 + Math.round(i * 2.6), 19, p.m));
    });

    // a pink eraser in a blue card sleeve with a white band round it, its bare end worn round and grey
    thing('eraser', (c) => {
      const P0 = [3.6, 14.6],
        P1 = [21, 10],
        P2 = [26.2, 14.2],
        P3 = [8.8, 18.8],
        H = 4.6,
        dn = ([x, y], k = H) => [x, y + k],
        lerp = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
      poly(c, [P0, P3, dn(P3), dn(P0)], (x, y) => (y > 22 ? PK.m : PK.l));
      poly(c, [P3, P2, dn(P2), dn(P3)], (x, y) => (y >= 17.2 + (26.2 - x) * 0.264 + 3.6 ? PK.d : PK.m));
      poly(c, [P0, P1, P2, P3], (x, y) => (x < 8 && y < 17 ? PK.hi : PK.l));
      dots(c, '4,15 5,15 4,16 5,17 6,18', HEA.l);
      dots(c, '4,17 6,16', HEA.m);
      hole(c, 3, 14);
      hole(c, 4, 14);
      const t0 = 0.42,
        A0 = lerp(P0, P1, t0),
        B0 = lerp(P3, P2, t0),
        up = ([x, y]) => [x, y - 0.6];
      poly(c, [up(A0), up(P1), [P2[0] + 0.5, P2[1]], B0], BLE.l);
      poly(c, [lerp(A0, B0, 0.38), lerp(P1, P2, 0.38), lerp(P1, P2, 0.62), lerp(A0, B0, 0.62)], CW.hi);
      poly(c, [B0, [P2[0] + 0.5, P2[1]], dn([P2[0] + 0.5, P2[1]], H + 0.6), dn(B0, H + 0.6)], (x, y) => {
        const k = (x - B0[0]) / (P2[0] + 0.5 - B0[0]),
          y0 = B0[1] + (P2[1] - B0[1]) * k,
          s = (y - y0) / H;
        return s > 0.34 && s < 0.62 ? CW.l : s > 0.86 ? BLE.d : BLE.m;
      });
      c.line(Math.round(A0[0]), Math.round(A0[1] - 0.6), Math.round(B0[0]), Math.round(B0[1]), BLE.hi);
      c.col(Math.round(B0[0]), Math.round(B0[1]), Math.round(B0[1] + H), BLE.l);
    });

    // a wooden ruler lying aslant: its marks along one edge, a strip of steel along the other, a hole to hang it by
    thing('ruler', (c) =>
      along(c, 3.4, 24.4, 26, 6.2, (u, v, L) => {
        if (u < 0 || u > L || Math.abs(v) > 3.2) return null;
        if (Math.hypot(u - (L - 2.8), v + 0.2) < 1.1) return null;
        if (v > 2.2) return v > 2.8 ? ST.m : ST.l;
        if (v < -2.6) return WD.hi;
        const k = Math.round(u / 2.4),
          du = Math.abs(u - k * 2.4),
          len = k % 4 === 0 ? 2.6 : 1.4;
        if (u > 1.4 && u < L - 5 && du < 0.5 && v < -2.6 + len) return DK.m;
        return Math.sin(u * 0.9 + v * 0.3) > 0.8 ? WD.m : WD.l;
      }),
    );

    // open scissors: steel blades, a screw at the pivot, teal handles
    add('scissors', {
      res: 3,
      w: 30,
      h: 30,
      line: 1,
      f(c) {
        const px = 14,
          py = 15.4;
        tube(c, rod([9.2, 17.8, 1.2], [px, py, 1.0], 8), TEAL2);
        tube(c, rod([12, 20.6, 1.2], [px, py, 1.0], 8), TEAL2);
        ringAt(c, 6.6, 19.4, 2.7, 1.05, TEAL2);
        ringAt(c, 11, 23.6, 2.3, 1.05, TEAL2);
        const blade = (bx, by) =>
          along(c, px, py, bx, by, (u, v, L) => {
            if (u < -1.6 || u > L) return null;
            const w = u < 0 ? 1.6 : 1.9 * Math.max(0, 1 - u / L) ** 0.8 + 0.15;
            if (Math.abs(v) > w) return null;
            return v < -0.55 * w ? ST.hi : v < 0.2 * w ? ST.l : v < 0.7 * w ? ST.m : ST.d;
          });
        blade(18.75, 2.4);
        blade(27, 8.6);
        egg(c, px, py, 1.5, 1.5, SV);
        c.set(px, py, ST.d);
        c.set(px - 1, py + 1, ST.d);
        settle(c, 'scissors');
      },
    });

    // a glue stick with its cap off: a violet tube with a striped band, the white glue standing out of it
    thing('glue-stick', (c) => {
      const cx = 10.6;
      upright(c, cx, 4.6, 9.4, (y) => (y < 5.6 ? 2.6 : 3.1), CW);
      upright(c, cx, 9.4, 25.6, () => 4, (x, y) => (y >= 13 && y <= 20 ? CW : PU));
      each(c, (x, y) => y >= 15 && y <= 16 && Math.abs(x - cx) <= 4 && c.set(x, y, x < cx - 2 ? TEAL2.l : TEAL2.m));
      each(c, (x, y) => y === 18 && Math.abs(x - cx) <= 4 && c.set(x, y, x < cx - 2 ? YL.l : YL.m));
      c.row(9, 7, 14, PU.hi);
      each(c, (x, y) => y >= 23 && Math.abs(x - cx) <= 4 && x % 2 === 0 && c.set(x, y, PU.dd));
      // the cap, lying on its side, its open end toward us
      const cap = rbox(16.4, 19.6, 26.4, 25.6, 2.2);
      each(c, (x, y) => cap(x, y) && c.set(x, y, band((y - 19.6) / 6, PU)));
      each(c, (x, y) => ov(17.2, 22.6, 1.4, 3)(x, y) && c.set(x, y, ov(17.4, 22.6, 0.7, 2.1)(x, y) ? PU.dd : PU.l));
      sep(c, cap);
    });

    // a denim pencil case, half unzipped, a pencil, a red pen and a green felt pen standing out of it
    thing('pencil-case', (c) => {
      const pen = (ax, ay, bx, by, p, tip) =>
        along(c, ax, ay, bx, by, (u, v, L) => {
          if (u < 0 || u > L + 0.3) return null;
          const w = u > L - 2 ? 1.2 * Math.max(0.25, (L + 0.3 - u) / 2.3) : 1.2;
          if (Math.abs(v) > w) return null;
          return u > L - 1 ? tip : u > L - 2.4 ? (v < 0 ? WD.l : WD.m) : rodTone(p, v / w);
        });
      pen(9.6, 15, 6, 3.6, YL, DK.m);
      pen(12.4, 15, 14.6, 3.8, RC, RC.dd);
      pen(7.2, 15.4, 3.4, 6.6, LF, LF.dd);
      const body = rbox(2.6, 13.2, 26.6, 25.6, 4.6);
      form(c, body, DEN, -0.1);
      poly(
        c,
        [
          [5, 13.2],
          [13.8, 13.2],
          [13.4, 14.6],
          [5.4, 15.4],
        ],
        DEN.dd,
      );
      for (let x = 13; x <= 24; x++) c.set(x, 14, x % 2 ? ST.l : ST.d);
      c.rect(13, 15, 14, 17, ST.m);
      c.set(13, 15, ST.hi);
      for (let x = 5; x <= 24; x += 2) c.set(x, 23, DEN.l);
      for (let x = 5; x <= 13; x++) c.set(x, 15 + (x < 9 ? 0 : 0), DEN.m);
    });

    // a red rucksack: its loop, two zips, a front pocket with a pale strip, straps behind
    thing('school-bag', (c) => {
      for (const x0 of [4.6, 22.4]) poly(c, [
        [x0, 9],
        [x0 + 2, 8.4],
        [x0 + 2, 25],
        [x0, 25],
      ], RED.dd);
      tube(
        c,
        [
          [11.8, 7.6, 0.9],
          [12.4, 4.6, 0.9],
          [14.5, 3.6, 0.9],
          [16.6, 4.6, 0.9],
          [17.2, 7.6, 0.9],
        ],
        KN,
      );
      const body = rbox(6, 6, 23, 26.4, 5.4);
      form(c, body, RED, -0.15);
      for (let x = 8; x <= 21; x++) c.set(x, Math.round(9.4 + 0.02 * (x - 14.5) ** 2 - 1), x % 2 ? KN.l : KN.d);
      const pocket = rbox(8, 15, 21, 25.4, 3.6);
      each(c, (x, y) => pocket(x, y) && c.set(x, y, y === 15 || x === 8 ? RED.hi : x === 21 || y === 25 ? RED.d : RED.l));
      for (let x = 9; x <= 20; x++) c.set(x, Math.round(16 + 0.035 * (x - 14.5) ** 2), x % 2 ? KN.l : KN.d);
      c.rect(9, 20, 20, 21, HEA.l);
      c.row(20, 9, 20, HEA.hi);
      c.rect(19, 17, 19, 19, ST.l);
      c.rect(9, 9, 9, 11, ST.l);
      c.rect(20, 9, 20, 11, ST.l);
      c.row(26, 9, 20, KN.m);
    });
  }

  /* ---------- the classroom ---------- */
  {
    // a small globe for a desk: sea and land, a brass half ring and stem, a round wooden foot
    thing('globe', (c) => {
      const cx = 14.2,
        cy = 12,
        R = 8.4;
      each(c, (x, y) => ov(cx, 24.4, 6.2, 2.0)(x, y) && c.set(x, y, y < 24 ? STEM.l : STEM.d));
      c.rect(13, 20, 15, 23, GD.m);
      c.col(13, 20, 23, GD.l);
      ball(
        c,
        cx,
        cy,
        R,
        (px, py, pz) => {
          const f = Math.sin(3 * px + 1.3) * Math.sin(2.6 * py + 0.4) + Math.sin(4 * pz - 2 * px) * 0.6 + Math.cos(3.3 * py + pz * 2) * 0.4;
          if (f > 0.12) return f > 0.8 ? LT : LAND;
          if (Math.abs(py) < 0.04 || Math.abs(Math.abs(py) - 0.5) < 0.035) return SEA.l;
          return SEA;
        },
        0.35,
        0.6,
      );
      for (let a = -Math.PI / 2 - 0.42; a <= Math.PI / 2 - 0.42; a += 0.03) {
        const x = cx + Math.cos(a) * (R + 1.4),
          y = cy + Math.sin(a) * (R + 1.4);
        c.set(Math.round(x), Math.round(y), a < -0.6 ? GD.l : GD.m);
        c.set(Math.round(x + Math.cos(a) * 0.9), Math.round(y + Math.sin(a) * 0.9), GD.d);
      }
      const tx = Math.round(cx + Math.cos(-Math.PI / 2 - 0.42) * (R + 0.6)),
        ty = Math.round(cy + Math.sin(-Math.PI / 2 - 0.42) * (R + 0.6));
      c.rect(tx - 1, ty - 1, tx, ty, GD.l);
    });

    // a black slate board on two feet: a wooden frame, a chalk drawing of a house and the sun, chalk and a duster on its ledge
    thing('blackboard', (c) => {
      for (const x0 of [5, 22]) {
        c.rect(x0, 20, x0 + 1, 26, LTH.d);
        c.col(x0, 20, 26, LTH.m);
        c.rect(x0 - 2, 26, x0 + 3, 26, LTH.dd);
      }
      c.rect(2, 4, 27, 20, LTH.m);
      c.row(4, 2, 27, LTH.l);
      c.col(2, 4, 20, LTH.l);
      c.col(27, 4, 20, LTH.d);
      c.rect(4, 6, 25, 18, BB.m);
      each(c, (x, y) => x >= 4 && x <= 25 && y >= 6 && y <= 18 && (x * 7 + y * 3) % 11 === 0 && c.set(x, y, BB.l));
      c.rect(2, 19, 27, 21, LTH.l);
      c.row(21, 2, 27, LTH.d);
      // the drawing: a house with its roof and door, the sun with its rays, the ground
      c.col(7, 12, 17, CW.l);
      c.col(12, 12, 17, CW.l);
      c.line(6, 12, 9, 9, CW.l);
      c.line(10, 9, 13, 12, CW.l);
      c.row(12, 6, 13, CW.l);
      c.rect(9, 15, 10, 17, CW.m);
      c.row(17, 5, 24, CW.m);
      for (let a = 0; a < Math.PI * 2; a += 0.12) c.set(Math.round(19.5 + Math.cos(a) * 2.2), Math.round(10.5 + Math.sin(a) * 2.2), CW.l);
      for (let k = 0; k < 8; k++) c.set(Math.round(19.5 + Math.cos((k * Math.PI) / 4) * 4.2), Math.round(10.5 + Math.sin((k * Math.PI) / 4) * 4.2), CW.m);
      // chalk and a duster on the ledge
      c.row(18, 16, 19, CW.hi);
      c.row(18, 21, 22, CW.l);
      c.rect(6, 17, 11, 18, LTH.l);
      c.row(18, 6, 11, HEA.m);
      c.row(17, 6, 11, WD.l);
    });

    // a pocket calculator: a solar strip, a blank grey display, grey keys with an orange row and a teal one
    thing('calculator', (c) => {
      const body = rbox(5.6, 3, 23.4, 27, 2.2);
      each(c, (x, y) => body(x, y) && c.set(x, y, x < 7 || y < 4 ? KN.l : x > 22 || y > 26 ? KN.d : KN.m));
      c.rect(15, 5, 21, 6, PU.dd);
      for (const x of [16, 18, 20]) c.col(x, 5, 6, PU.d);
      c.rect(7, 8, 22, 12, KN.dd);
      c.rect(8, 9, 21, 11, LCD.l);
      c.row(9, 8, 21, LCD.m);
      c.row(10, 19, 20, LCD.dd);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const x = 7 + i * 4,
            y = 14 + j * 3,
            p = i === 3 ? OR : j === 0 ? (i === 0 ? TEAL2 : KN) : HEA;
          c.row(y, x, x + 2, p.l);
          c.row(y + 1, x, x + 2, p.d);
          c.set(x, y, p.hi);
        }
    });

    // a paper clip of steel wire, bent in its three loops
    add('paperclip', {
      res: 3,
      w: 30,
      h: 30,
      line: 1,
      f(c) {
        const d = 4.2,
          P = [],
          leg = (x, y0, y1) => {
            for (let t = 0; t <= 1; t += 0.04) P.push([x, y0 + (y1 - y0) * t]);
          },
          turn = (cx, cy, r, a0, a1) => {
            for (let i = 0; i <= 28; i++) {
              const a = a0 + ((a1 - a0) * i) / 28;
              P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
            }
          };
        leg(2 * d, 6, 13);
        turn(1.5 * d, 13, 0.5 * d, 0, Math.PI);
        leg(d, 13, 4);
        turn(2 * d, 4, d, Math.PI, 2 * Math.PI);
        leg(3 * d, 4, 15);
        turn(1.5 * d, 15, 1.5 * d, 0, Math.PI);
        leg(0, 15, 6.4);
        const a = 0.45,
          ox = 14.6,
          oy = 14.6,
          lx = 1.5 * d,
          ly = 10.5,
          pts = P.map(([x, y]) => [ox + (x - lx) * Math.cos(a) - (y - ly) * Math.sin(a), oy + (x - lx) * Math.sin(a) + (y - ly) * Math.cos(a)]);
        each(c, (x, y) => {
          let best = null;
          for (const [px, py] of pts) {
            const dd = Math.hypot(x - px, y - py);
            if (!best || dd < best.d) best = { d: dd, dx: x - px, dy: y - py };
          }
          if (best.d > 0.98) return;
          const lit = best.d < 0.3 ? 0 : -(best.dx + best.dy) / (best.d * Math.SQRT2);
          c.set(x, y, lit > 0.35 ? ST.hi : lit > -0.35 ? ST.l : lit > -0.8 ? ST.m : ST.d);
        });
        settle(c, 'paperclip');
      },
    });

    // a stapler seen from the side, open a little: a blue arm with a chrome cap, a black base, the hinge at the back
    thing('stapler', (c) => {
      const base = rbox(3, 22, 26.4, 25.6, 1.6);
      each(c, (x, y) => base(x, y) && c.set(x, y, y < 23 ? DK.l : y > 24.6 ? DK.d : DK.m));
      c.row(21, 4, 9, ST.l);
      c.set(4, 21, ST.hi);
      c.rect(21, 15, 26, 22, DK.m);
      c.col(21, 15, 22, DK.l);
      c.col(26, 15, 22, DK.d);
      const top = (x) => 14.4 + ((x - 6) * (12.4 - 14.4)) / 20.4,
        bottom = (x) => (x < 7 ? 18.6 + ((7 - x) / 2.8) * 1.6 : 18.6 + ((x - 7) * (17 - 18.6)) / 19.4);
      poly(
        c,
        [
          [6, 14.4],
          [26.4, 12.4],
          [26.4, 17],
          [7, 18.6],
          [4.2, 20.4],
          [2.6, 19.2],
          [2.8, 16],
        ],
        (x, y) => {
          if (x < 5) return x < 4 ? BLE.l : BLE.m;
          const dy = y - top(x),
            up = bottom(x) - y;
          return dy < 1 ? SV.hi : dy < 2 ? SV.m : up < 1 ? BLE.d : dy < 3 ? BLE.l : BLE.m;
        },
      );
      c.set(3, 16, SV.l);
      c.set(4, 15, SV.l);
      c.set(5, 15, SV.hi);
    });
  }

  /* ---------- paper ---------- */
  {
    /** A line of handwriting too small to read: a pen line that rises and dips, with gaps between its words. */
    const scrawl = (c, x0, x1, y, col, seed, test = () => true) => {
      const r = rng(seed);
      let gap = 0;
      for (let x = x0; x <= x1; x++) {
        if (gap > 0) {
          gap--;
          continue;
        }
        if (r() < 0.16 && x > x0 + 2 && x < x1 - 2) {
          gap = 1;
          continue;
        }
        const yy = y - (r() < 0.4 ? 1 : 0);
        if (test(x, yy)) c.set(x, yy, col);
      }
    };

    // a pad of yellow notes, the corner of its top sheet curling up, a scribbled note on it; a pink note stuck on behind
    thing('sticky-note', (c) => {
      const pink = sheet(10.4, 9.6, 13, 12, -0.26);
      each(c, (x, y) => {
        const q = pink(x, y);
        if (!q) return;
        c.set(x, y, q[0] < 1.1 || q[1] < 1.1 ? PK.hi : Math.abs(q[1] - 4.4) < 0.5 && q[0] > 2 && q[0] < 10 && (x + y) % 4 ? PK.dd : PK.l);
      });
      const X0 = 8,
        X1 = 25,
        Y0 = 8,
        Y1 = 22,
        F = 40;
      for (let y = Y1 + 1; y <= Y1 + 3; y++) c.row(y, X0, X1, y === Y1 + 3 ? YL.dd : y % 2 ? YL.d : YL.m);
      for (let y = Y0; y <= Y1; y++)
        for (let x = X0; x <= X1; x++) {
          if (x + y > F) c.set(x, y, x + y < F + 1.8 ? YL.d : YL.m);
          else c.set(x, y, x === X0 || y === Y0 ? YL.hi : YL.l);
        }
      const onTop = (x, y) => x >= X0 + 1 && y >= Y0 + 1 && x + y < F - 0.5;
      scrawl(c, 10, 22, 12, BL.d, 7, onTop);
      scrawl(c, 10, 21, 15, BL.d, 19, onTop);
      scrawl(c, 10, 18, 18, BL.d, 31, onTop);
      c.row(13, 10, 15, BL.m);
      poly(
        c,
        [
          [F - Y1 - 0.5, Y1 + 0.5],
          [X1 + 0.5, F - X1 - 0.5],
          [19.4, 16.4],
        ],
        (x, y) => (x + y > F - 1.3 ? YL.l : YL.hi),
      );
    });

    // a manila folder: its tab, two sheets standing out of it, a label on its front
    thing('folder', (c) => {
      const back = rbox(3, 7, 26, 26, 1.2),
        tab = rbox(16.6, 3.6, 25.4, 8, 1.4);
      each(c, (x, y) => (back(x, y) || tab(x, y)) && c.set(x, y, y < 5 ? STR.l : x < 4 ? STR.m : STR.d));
      c.rect(5, 5, 18, 14, CW.l);
      c.row(5, 5, 18, CW.hi);
      c.col(18, 5, 14, CW.d);
      for (const y of [7, 9]) c.row(y, 7, y === 9 ? 13 : 16, HEA.l);
      c.rect(8, 7, 20, 14, CW.hi);
      c.col(20, 7, 14, CW.m);
      for (const y of [9, 11]) c.row(y, 10, y === 11 ? 15 : 18, HEA.m);
      const front = poly(
        c,
        [
          [3, 11.6],
          [26.4, 12.8],
          [26.4, 26.4],
          [3, 26.4],
        ],
        (x, y) => (y > 24.6 ? STR.m : x < 4.4 ? STR.hi : STR.l),
      );
      for (let x = 3; x <= 26; x++) {
        const y = Math.ceil(11.6 + ((x - 3) / 23.4) * 1.2);
        c.set(x, y, Math.abs(x - 14.5) < 2.6 ? null : STR.hi);
      }
      each(c, (x, y) => ov(14.5, 12.2, 2.6, 1.5)(x, y) && front(x, y) && y > 11.6 && hole(c, x, y));
      each(c, (x, y) => ov(14.5, 12.2, 2.6, 1.5)(x, y) && y <= 14 && !c.get(x, y) && c.set(x, y, CW.m));
      c.rect(6, 17, 15, 21, CW.hi);
      c.col(15, 17, 21, CW.m);
      c.row(21, 6, 15, CW.m);
      c.row(19, 8, 13, KN.l);
      c.row(23, 4, 25, STR.m);
    });

    // a clipboard: a steel clip at its head, a sheet with a list on it, three of its boxes ticked
    thing('clipboard', (c) => {
      const board = rbox(4.6, 4, 24.4, 27, 2);
      each(c, (x, y) => board(x, y) && c.set(x, y, x < 6 || y < 5 ? LTH.l : x > 23 || y > 26 ? LTH.d : LTH.m));
      c.rect(8, 8, 22, 26, LTH.d);
      c.rect(7, 7, 21, 25, CW.hi);
      c.rect(7, 22, 21, 25, CW.l);
      c.row(10, 9, 16, KN.m);
      [13, 16, 19, 22].forEach((y, k) => {
        c.rect(9, y - 1, 11, y + 1, KN.l);
        c.set(10, y, CW.hi);
        c.row(y, 13, 19 - (k % 2) * 2, HEA.m);
        if (k < 3) dots(c, `9,${y} 10,${y + 1} 11,${y} 12,${y - 1} 13,${y - 2}`, LF.d);
      });
      const lever = rbox(10.4, 2, 18.6, 5.6, 1.6);
      each(c, (x, y) => lever(x, y) && c.set(x, y, y < 3 ? ST.hi : ST.l));
      each(c, (x, y) => ov(14.5, 3.6, 2, 0.8)(x, y) && hole(c, x, y));
      c.rect(9, 5, 20, 8, ST.m);
      c.row(5, 9, 20, ST.l);
      c.row(8, 9, 20, ST.d);
      dots(c, '10,7 19,7', ST.dd);
    });

    // a newspaper, its pages fanned a little at the side: a black title, a headline, a photograph, columns of print
    thing('newspaper', (c) => {
      c.rect(5, 6, 26, 26, CW.d);
      c.rect(4, 5, 25, 25, CW.m);
      c.rect(3, 4, 23, 24, CW.hi);
      c.rect(3, 22, 23, 24, CW.l);
      for (const [a, b] of [
        [5, 9],
        [11, 16],
        [18, 21],
      ])
        c.rect(a, 6, b, 8, DK.m);
      c.row(10, 4, 22, KN.l);
      for (const [a, b] of [
        [4, 10],
        [12, 15],
        [17, 22],
      ])
        c.rect(a, 12, b, 13, KN.d);
      for (let y = 15; y <= 21; y++)
        for (let x = 4; x <= 11; x++) {
          const hill = y >= 19 - Math.round(1.4 * Math.sin((x - 3) * 0.7));
          c.set(x, y, hill ? (y > 20 ? LF.dd : LF.d) : y < 17 ? MBL.l : MBL.hi);
        }
      c.set(9, 16, YL.l);
      c.row(23, 4, 10, HEA.l);
      for (const y of [15, 17, 19, 21, 23])
        for (const [a, b] of [
          [13, 17],
          [19, 22],
        ])
          for (let x = a; x <= b; x++) if ((x * 5 + y * 3) % 7 !== 0) c.set(x, y, HEA.m);
    });

    // a certificate: a gold border, a title in a fine hand, lines, a signature, a gold seal with two blue ribbons
    thing('certificate', (c) => {
      const X0 = 2,
        X1 = 27,
        Y0 = 5,
        Y1 = 22;
      c.rect(X0, Y0, X1, Y1, CR.l);
      c.row(Y0, X0, X1, CR.hi);
      c.col(X0, Y0, Y1, CR.hi);
      c.row(Y1, X0, X1, CR.m);
      for (let x = X0 + 1; x <= X1 - 1; x++) {
        c.set(x, Y0 + 1, GD.m);
        c.set(x, Y1 - 1, GD.d);
      }
      for (let y = Y0 + 1; y <= Y1 - 1; y++) {
        c.set(X0 + 1, y, GD.m);
        c.set(X1 - 1, y, GD.d);
      }
      for (const [x, y] of [
        [X0 + 3, Y0 + 3],
        [X1 - 3, Y0 + 3],
        [X1 - 3, Y1 - 3],
      ])
        c.set(x, y, GD.l);
      scrawl(c, 9, 20, 9, BLE.d, 5);
      scrawl(c, 10, 19, 10, BLE.m, 11);
      c.row(13, 7, 22, HEA.m);
      c.row(15, 9, 20, HEA.l);
      scrawl(c, 17, 24, 18, BL.d, 23);
      c.row(19, 16, 24, KN.l);
      // the ribbons, then the seal over them
      for (const [ax, bx] of [
        [7.4, 5.2],
        [9.6, 11.8],
      ])
        along(c, ax, 19.6, bx, 26.6, (u, v, L) => {
          if (u < 0 || u > L || Math.abs(v) > 1.05) return null;
          if (u > L - 1.2 + Math.abs(v)) return null;
          return v < 0 ? BLE.l : BLE.m;
        });
      const R = (x, y) => {
        const a = Math.atan2(y - 18.6, x - 8.5);
        return Math.hypot(x - 8.5, y - 18.6) <= 3.3 + 0.55 * Math.cos(a * 10);
      };
      each(c, (x, y) => {
        if (!R(x, y)) return;
        const d = Math.hypot(x - 8.5, y - 18.6),
          lit = litAt((x - 8.5) / 4, (y - 18.6) / 4);
        c.set(x, y, d < 1.6 ? (lit > 0.5 ? GD.hi : GD.l) : toneOf(GD, lit - 0.1));
      });
      c.set(8, 18, GD.hi);
    });

    // a marked test, two sheets stapled: rows of answer bubbles, a red tick by each, a gold star at the top
    thing('test-paper', (c) => {
      c.rect(8, 4, 25, 27, CW.m);
      c.col(25, 4, 27, CW.d);
      c.row(27, 8, 25, CW.d);
      c.rect(4, 2, 21, 25, CW.hi);
      c.rect(4, 23, 21, 25, CW.l);
      c.col(9, 2, 25, PK.l);
      c.row(5, 11, 15, KN.m);
      c.row(6, 11, 16, HEA.l);
      const star = inPoly(starPts(17.6, 5, 5, 3.2, 1.4, -Math.PI / 2));
      facets(c, star, 17.6, 5, 5, -Math.PI / 2, GD);
      [10, 13, 16, 19, 22].forEach((y, k) => {
        const pick = [1, 3, 0, 2, 1][k];
        for (let i = 0; i < 4; i++) {
          const x = 11 + i * 3;
          c.rect(x, y, x + 1, y + 1, i === pick ? DK.m : HEA.l);
          if (i === pick) c.set(x, y, DK.l);
        }
        dots(c, `5,${y} 6,${y + 1} 7,${y} 8,${y - 1}`, RC.m);
      });
      dots(c, '5,3 6,2 7,2', ST.m);
      c.set(5, 2, ST.hi);
    });
  }

  /* ---------- machines ---------- */
  {
    /** Keys in a checker: the keyboard of a laptop seen from above, its rows narrowing away from us. */
    const keysOn = (c, test, y0, y1, key, gap) => each(c, (x, y) => y >= y0 && y <= y1 && test(x, y) && c.set(x, y, (x + y) % 2 ? gap : key));

    // a laptop, open: a silver lid, a desktop on its screen with a window, the keys and the pad below
    thing('laptop', (c) => {
      const lid = rbox(5, 3, 24, 17, 1.2);
      each(c, (x, y) => lid(x, y) && c.set(x, y, x < 6 || y < 4 ? HEA.l : HEA.m));
      for (let y = 5; y <= 15; y++) for (let x = 7; x <= 22; x++) c.set(x, y, y < 8 ? TEAL2.m : y < 12 ? TEAL2.d : TEAL2.dd);
      c.rect(12, 7, 21, 13, TEAL2.dd);
      c.rect(11, 6, 20, 12, CW.l);
      c.row(6, 11, 20, BLE.l);
      c.set(20, 6, OR.m);
      for (const y of [8, 10]) c.row(y, 12, y === 8 ? 18 : 16, HEA.l);
      dots(c, '8,6 8,9 8,12', YL.l);
      dots(c, '9,6 9,9 9,12', CW.l);
      c.row(15, 7, 22, DK.m);
      c.set(8, 15, TEAL2.l);
      c.set(14, 4, DK.d);
      c.row(17, 6, 23, DK.m);
      const deck = poly(
        c,
        [
          [5, 18],
          [24, 18],
          [27.4, 25.2],
          [1.6, 25.2],
        ],
        (x, y) => (y === 18 ? HEA.hi : HEA.l),
      );
      keysOn(c, (x, y) => deck(x - 1, y) && deck(x + 1, y), 19, 21, KN.l, HEA.l);
      c.row(22, 10, 19, KN.l);
      c.rect(12, 23, 17, 24, HEA.m);
      c.row(23, 12, 17, HEA.d);
      c.rect(2, 25, 27, 26, HEA.d);
      c.row(26, 2, 27, HEA.dd);
    });

    // a desktop computer: a dark screen on its stand showing a window with a bar chart, the tower beside it, the keyboard
    thing('desktop-computer', (c) => {
      const tw = rbox(20, 7, 27, 25, 1);
      each(c, (x, y) => tw(x, y) && c.set(x, y, x === 20 ? DK.l : x === 27 ? DK.dd : DK.m));
      c.row(10, 21, 26, DK.dd);
      c.row(11, 21, 26, KN.m);
      c.rect(23, 14, 24, 15, KN.hi);
      c.set(24, 15, KN.l);
      c.set(26, 14, TEAL2.l);
      for (let y = 18; y <= 23; y += 2) c.row(y, 21, 26, DK.d);
      c.rect(9, 17, 12, 21, DK.d);
      c.col(9, 17, 21, DK.m);
      each(c, (x, y) => ov(10.5, 22.4, 5.4, 1.3)(x, y) && c.set(x, y, y < 22 ? DK.l : DK.m));
      const mon = rbox(2, 3, 19, 17, 1);
      each(c, (x, y) => mon(x, y) && c.set(x, y, x < 3 || y < 4 ? DK.l : DK.m));
      for (let y = 5; y <= 15; y++) for (let x = 4; x <= 17; x++) c.set(x, y, y < 9 ? MBL.m : y < 13 ? MBL.d : MBL.dd);
      c.rect(8, 7, 17, 14, MBL.dd);
      c.rect(7, 6, 16, 13, CW.l);
      c.row(6, 7, 16, OR.m);
      [
        [9, 11, LF.m],
        [11, 9, TEAL2.m],
        [13, 10, YL.m],
      ].forEach(([x, top, col]) => c.rect(x, top, x + 1, 12, col));
      dots(c, '5,6 5,9', YL.l);
      dots(c, '5,12', CW.l);
      c.set(10, 16, TEAL2.l);
      const kb = poly(
        c,
        [
          [3.6, 23.4],
          [17.4, 23.4],
          [18.6, 26.4],
          [2.4, 26.4],
        ],
        DK.m,
      );
      each(c, (x, y) => kb(x, y) && y < 26 && (x + y) % 2 === 0 && c.set(x, y, KN.hi));
      c.row(26, 3, 18, DK.d);
    });

    // a dark keyboard: charcoal keys on a black frame, an orange key at its corner, a teal enter key, its cable
    thing('keyboard', (c) => {
      for (let t = 0; t <= 1; t += 0.02) {
        const x = Math.round(19 + 6 * t * t),
          y = Math.round(9 - 6.4 * t);
        c.set(x, y, DK.m);
        c.set(x + 1, y, DK.d);
      }
      const top = rbox(2, 8, 27, 23, 1.6);
      each(c, (x, y) => top(x, y) && c.set(x, y, y < 9 || x < 3 ? DK.l : DK.m));
      c.rect(3, 24, 26, 25, DK.d);
      c.row(25, 3, 26, DK.dd);
      const key = (x, y, w, p = KN) => {
        c.row(y, x, x + w - 1, p.l);
        c.set(x, y, p.hi);
        c.row(y + 1, x, x + w - 1, p.d);
      };
      [
        [9, 0],
        [12, 1],
        [15, 2],
        [18, 0],
      ].forEach(([y, off], r) => {
        for (let x = 3 + off; x + 1 <= 26; x += 3) key(x, y, 2, r === 0 && x === 3 ? OR : r === 2 && x + 4 > 26 ? TEAL2 : KN);
      });
      key(3, 21, 2);
      key(6, 21, 2);
      key(9, 21, 11);
      key(21, 21, 2);
      key(24, 21, 2);
    });

    // a pale mouse on a navy mat: two buttons, a wheel between them, its cable running away over the top
    thing('computer-mouse', (c) => {
      const mat = rbox(2, 8, 27, 25, 2.4);
      each(c, (x, y) => mat(x, y) && c.set(x, y, y < 9 || x < 3 ? NV.l : NV.m));
      each(c, (x, y) => mat(x, y) && (Math.abs(x - 2.9) < 0.5 || Math.abs(x - 26.1) < 0.5 || Math.abs(y - 9) < 0.5 || Math.abs(y - 24) < 0.5) && (x + y) % 2 && c.set(x, y, NV.hi));
      c.row(26, 3, 26, NV.dd);
      c.row(25, 3, 26, NV.d);
      for (let t = 0; t <= 1; t += 0.02) {
        const x = Math.round(14.5 + 8 * t * t),
          y = Math.round(10 - 7.6 * t);
        c.set(x, y, DK.m);
        c.set(x + 1, y, DK.d);
      }
      eggBall(c, 14.5, 16.6, 5.2, 7, () => CW);
      const arc = (x) => 13.8 + 1.5 * (1 - ((x - 14.5) / 5.4) ** 2);
      each(c, (x, y) => {
        const g = c.get(x, y);
        if (!g || Math.abs(x - 14.5) > 4.9 || y > 22) return;
        if (Math.abs(y - arc(x)) < 0.5 && (x + y) % 3 !== 9) c.set(x, y, CW.d);
      });
      for (let y = 10; y <= Math.round(arc(14.5)); y++) c.set(14, y, CW.d);
      c.rect(14, 11, 15, 13, DK.d);
      c.set(15, 11, DK.l);
    });

    // a smartphone: a black body, its screen at dusk with a grid of coloured apps and a row of them at its foot
    thing('smartphone', (c) => {
      c.rect(22, 4, 22, 25, DK.m);
      c.rect(7, 8, 7, 11, DK.m);
      const body = rbox(8, 2, 21, 27, 2.6);
      each(c, (x, y) => body(x, y) && c.set(x, y, x < 9 ? DK.m : DK.d));
      const scr = rbox(9, 4, 20, 25, 1.4);
      each(c, (x, y) => {
        if (!scr(x, y)) return;
        const t = (y - 4) / 21;
        c.set(x, y, t < 0.25 ? PU.d : t < 0.5 ? PU.m : t < 0.72 ? PK.d : OR.m);
      });
      c.set(14, 3, KN.l);
      const apps = [TEAL2.l, OR.l, LF.l, MBL.l, YL.l, PK.l, CW.l, GRN.l, BLE.l];
      apps.forEach((col, k) => {
        const x = 10 + (k % 3) * 4,
          y = 6 + Math.floor(k / 3) * 4;
        c.rect(x, y, x + 1, y + 1, col);
      });
      for (let y = 20; y <= 23; y++) for (let x = 10; x <= 19; x++) c.set(x, y, y === 20 ? PK.l : PK.m);
      [RED.l, TEAL2.m, YL.m].forEach((col, k) => c.rect(11 + k * 3, 21, 12 + k * 3, 22, col));
      c.row(24, 12, 17, CW.m);
    });

    // a red push-button telephone: its handset lying on top, a keypad of twelve pale buttons, a curly cord
    thing('telephone', (c) => {
      for (let y = 11; y <= 23; y++) {
        const cx = 24 + 1.8 * Math.sin(((y - 11) / 12) * Math.PI),
          x0 = Math.round(cx - 0.8 + (y % 2) * 1.2);
        c.set(x0, y, RED.l);
        c.set(x0 + 1, y, RED.d);
      }
      poly(
        c,
        [
          [6, 12],
          [23, 12],
          [26, 26.4],
          [3, 26.4],
        ],
        (x, y) => (y > 25 ? RED.dd : x < 6 - ((y - 12) * 3) / 14 + 1.4 ? RED.l : x > 23 + ((y - 12) * 3) / 14 - 1.4 ? RED.d : RED.m),
      );
      c.rect(9, 13, 20, 26, RED.dd);
      c.row(13, 9, 20, RED.d);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4; j++) {
          const x = 10 + i * 4,
            y = 14 + j * 3;
          c.row(y, x, x + 1, CW.l);
          c.row(y + 1, x, x + 1, CW.d);
          c.set(x, y, CW.hi);
        }
      for (const x of [5, 21]) c.rect(x, 10, x + 3, 12, RED.d);
      tube(
        c,
        [
          [7, 8, 1.6],
          [11, 7.2, 1.5],
          [14.5, 7, 1.5],
          [18, 7.2, 1.5],
          [22, 8, 1.6],
        ],
        RED,
      );
      egg(c, 5.6, 9.2, 3.4, 2.6, RED);
      egg(c, 23.4, 9.2, 3.4, 2.6, RED);
      c.row(11, 4, 7, RED.dd);
      c.row(11, 22, 25, RED.dd);
    });

    // a tablet in landscape on a little stand, a picture of mountains over a lake on its screen
    thing('tablet', (c) => {
      poly(
        c,
        [
          [9.6, 21],
          [19.4, 21],
          [22.4, 26.4],
          [6.6, 26.4],
        ],
        (x, y) => (y > 25 ? HEA.d : x < 10 ? HEA.l : HEA.m),
      );
      const body = rbox(2, 4, 27, 21, 2);
      each(c, (x, y) => body(x, y) && c.set(x, y, x < 3 || y < 5 ? KN.m : KN.d));
      const m = (x) => Math.min(14, 7.4 + Math.abs(x - 11) * 0.95, 9.2 + Math.abs(x - 19.5) * 0.8);
      for (let y = 6; y <= 19; y++)
        for (let x = 4; x <= 25; x++) {
          let col;
          if (y >= 15) col = (x * 3 + y * 7) % 9 === 0 ? SEA.l : y > 17 ? SEA.d : SEA.m;
          else if (y === 14) col = LF.d;
          else if (y >= m(x)) {
            const peak = Math.abs(x - 11) * 0.95 + 7.4 < 9.2 + Math.abs(x - 19.5) * 0.8 ? 11 : 19.5;
            col = y < m(x) + 1.8 ? (x <= peak ? CW.hi : CW.m) : x <= peak ? PJ.d : PJ.m;
            if (y >= 13) col = LF.dd;
          } else col = y < 9 ? MBL.l : MBL.hi;
          c.set(x, y, col);
        }
      c.set(14, 5, DK.dd);
      c.row(21, 9, 20, HEA.l);
    });

    // a camera with a big lens: a black body, its grip and shutter button, the lens rings and the glass
    thing('camera', (c) => {
      poly(
        c,
        [
          [10.4, 9.6],
          [12.4, 5],
          [18.6, 5],
          [20.6, 9.6],
        ],
        (x, y) => (y < 6 ? DK.l : x < 13 ? DK.l : DK.m),
      );
      c.rect(13, 3, 18, 4, ST.m);
      c.row(3, 13, 18, ST.l);
      c.rect(21, 7, 24, 8, KN.m);
      for (const x of [21, 23]) c.set(x, 7, KN.hi);
      c.rect(5, 7, 7, 8, SV.l);
      c.row(7, 5, 7, SV.hi);
      const body = rbox(3, 9, 26.4, 24.4, 2.4);
      each(c, (x, y) => body(x, y) && c.set(x, y, y < 10 ? DK.l : x > 25 ? DK.d : DK.m));
      each(c, (x, y) => body(x, y) && x < 9 && c.set(x, y, x < 4 ? DK.l : (x + y * 2) % 3 === 0 ? DK.dd : DK.d));
      c.set(22, 11, OR.l);
      const cx = 16.4,
        cy = 16.8;
      each(c, (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          d = Math.hypot(dx, dy);
        if (d > 6.9) return;
        const a = Math.atan2(dy, dx),
          lit = -(dx + dy) / (d || 1);
        let col;
        if (d > 5.6) col = Math.floor((a + Math.PI) * 4) % 2 ? DK.d : lit > 0.3 ? DK.l : DK.m;
        else if (d > 4.8) col = lit > 0.5 ? ST.hi : lit > -0.3 ? ST.l : ST.d;
        else if (d > 3.4) col = DK.dd;
        else col = d > 2.6 ? BL.dd : lit > 0.2 ? BL.d : PU.dd;
        c.set(x, y, col);
      });
      dots(c, '15,15 15,16 16,15', CW.l);
      dots(c, '18,19', PU.l);
    });

    // a camcorder: its lens at the front, a handle on top with a microphone, the screen folded open, a red record button
    thing('video-camera', (c) => {
      const handle = (x, y) => (y >= 4 && y <= 5.6 && x >= 11 && x <= 24) || ((Math.abs(x - 12.5) < 1.1 || Math.abs(x - 23) < 1.1) && y >= 4 && y <= 9);
      each(c, (x, y) => handle(x, y) && c.set(x, y, y === 4 ? DK.l : DK.m));
      along(c, 4.6, 5, 11.6, 5, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 1.4 ? null : u < 0.8 ? HEA.d : Math.floor(u) % 2 ? HEA.m : HEA.d));
      const body = rbox(8, 9, 26.4, 22.4, 2.4);
      each(c, (x, y) => body(x, y) && c.set(x, y, y < 10 ? DK.l : y > 21 ? DK.d : DK.m));
      along(c, 2.6, 15.6, 9, 15.6, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 3.8 ? null : rodTone(DK, v / 3.8)));
      each(c, (x, y) => {
        const q = ((x - 2.8) / 1.3) ** 2 + ((y - 15.6) / 3.8) ** 2;
        if (q > 1) return;
        c.set(x, y, q > 0.55 ? ST.l : y < 15 ? BL.d : BL.dd);
      });
      c.rect(12, 11, 21, 19, KN.d);
      for (let y = 12; y <= 18; y++)
        for (let x = 13; x <= 20; x++) c.set(x, y, y >= 16 - (x > 16 ? 1 : 0) ? LF.m : y < 14 ? TEAL2.l : TEAL2.hi);
      c.set(18, 13, YL.hi);
      c.row(20, 12, 21, DK.dd);
      c.rect(23, 11, 24, 12, RC.m);
      c.set(23, 11, RC.l);
      dots(c, '24,15 24,17', KN.hi);
    });

    // a flat television on its foot, a sunset over the sea with a sailing boat on it
    thing('tv', (c) => {
      each(c, (x, y) => ov(14.5, 25.6, 7.4, 1.5)(x, y) && c.set(x, y, y < 25 ? DK.l : DK.m));
      c.rect(13, 21, 16, 24, DK.d);
      c.col(13, 21, 24, DK.m);
      const fr = rbox(2, 3, 27, 21, 0.8);
      each(c, (x, y) => fr(x, y) && c.set(x, y, DK.dd));
      for (let y = 4; y <= 19; y++)
        for (let x = 3; x <= 26; x++) {
          let col;
          if (y <= 12) {
            col = y < 6 ? PU.m : y < 8 ? PK.m : y < 10 ? OR.m : OR.l;
            if (Math.hypot(x - 18, y - 12.6) < 2.8) col = y > 10 ? YL.hi : YL.l;
          } else {
            col = y < 15 ? TEAL2.d : TEAL2.dd;
            if (y % 2 === 0 && Math.abs(x - 18) < 3.2 - (y - 13) * 0.45) col = y < 16 ? YL.l : YL.m;
          }
          c.set(x, y, col);
        }
      poly(
        c,
        [
          [9.5, 6.4],
          [9.5, 13.4],
          [13.6, 13.4],
        ],
        DK.d,
      );
      c.col(9, 6, 14, DK.dd);
      c.row(14, 6, 12, DK.dd);
      c.row(15, 7, 11, DK.dd);
      c.set(24, 20, TEAL2.l);
    });

    const MNT2 = T('#dcf4e4', '#ace0c0', '#80c4a0', '#5a9c80', '#3e7060'); // a pale sea green
    // a little round television of pale green plastic: rabbit ears, a bulging screen with colour bars, two knobs and a grille
    thing('retro-tv', (c) => {
      for (const [tx, ty] of [
        [5.6, 2.4],
        [24, 2],
      ]) {
        c.line(14, 9, Math.round(tx), Math.round(ty), ST.m);
        c.line(15, 9, Math.round(tx) + 1, Math.round(ty), ST.d);
        c.rect(Math.round(tx), Math.round(ty), Math.round(tx) + 1, Math.round(ty) + 1, SV.l);
        c.set(Math.round(tx), Math.round(ty), SV.hi);
      }
      egg(c, 14.5, 9.4, 3.2, 2.2, DK);
      const body = rbox(3, 9.6, 26, 25.4, 4);
      form(c, body, MNT2, -0.1);
      c.rect(6, 26, 8, 27, DK.d);
      c.rect(21, 26, 23, 27, DK.d);
      const fr = rbox(5, 11.4, 20, 24.4, 3.4),
        scr = rbox(6, 12.4, 19, 23.4, 2.8);
      each(c, (x, y) => fr(x, y) && !scr(x, y) && c.set(x, y, MNT2.dd));
      const bars = [CW.l, YL.l, TEAL2.l, LF.l, PK.m, BLE.l, BL.m];
      each(c, (x, y) => {
        if (!scr(x, y)) return;
        let col = y < 20.5 ? bars[Math.max(0, Math.min(6, Math.floor((x - 6) / 2)))] : x % 4 < 2 ? DK.m : CW.m;
        if (!scr(x - 1, y) || !scr(x + 1, y) || !scr(x, y + 1)) col = DK.d;
        c.set(x, y, col);
      });
      dots(c, '8,14 9,13 10,13', CW.hi);
      for (const ky of [14.2, 18.4]) {
        egg(c, 22.7, ky, 1.6, 1.6, CW);
        c.set(23, Math.round(ky) - 1, KN.m);
      }
      for (let y = 21; y <= 23; y++) c.row(y, 21, 24, y % 2 ? MNT2.dd : MNT2.d);
    });
  }

  return done();
};
