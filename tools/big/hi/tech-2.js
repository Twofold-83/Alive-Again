/* School, office & tech, part 2 — things that play and listen (a portable radio with its aerial, headphones, a
 * bookshelf speaker, a games console with a cartridge, a gamepad, a handheld game, a remote control, a headset for
 * virtual worlds), machines (an inkjet printer, a memory stick, batteries, a satellite dish on a wall bracket, a drone,
 * a watching camera on its arm, a robot vacuum), time (a wall clock in an eight-sided frame, an alarm clock with one
 * bell, a wall calendar), post (two postcards, a parcel, a stamp) and money and passes (a banknote, bundles of notes, a
 * bank card, a wallet, a piggy bank, a safe with a keypad, a shop till, a price tag, playing cards, a pass on a lanyard,
 * a ticket with its stub, a passport). Nothing written on them is legible, and no sign on them is a plus. Each differs
 * from the like things already in the library: the piggy bank is pale blue and seen from the front where the
 * library's are pink and side on, the safe has a keypad where theirs have dials, the wall clock is eight-sided where
 * theirs are round, the till is a modern one where theirs are brass. Every thing is an old 16 x 16 icon: one picture
 * each. */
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


  const TEAL2 = T('#9ad8d0', '#5cb0a8', '#3c8a84', '#2a6460', '#1c4442'), // teal plastic, teal card
    RED = T('#f08070', '#d0443c', '#a8302e', '#7c2226', '#521820'), // red card
    BLE = T('#9ab4dc', '#5a7cb4', '#3e5c94', '#2c4270', '#1e2c4c'), // blue enamel, a blue card
    LCD = T('#e0ead0', '#c4d2ac', '#a2b08a', '#7c8a68', '#58644a'), // a grey-green display
    SEA = T('#7ab8c8', '#4a8aa4', '#306a86', '#224c64', '#163446'), // the sea in a picture
    MNY = T('#c8e4b4', '#98c488', '#6e9e64', '#4e7a4c', '#345638'), // the green of banknotes
    CARD = T('#ecc890', '#d4a86c', '#b4884e', '#8c663a', '#604628'), // cardboard
    BURG = T('#c86878', '#9c3c50', '#7a2a3e', '#5a1e2e', '#3e1420'), // a burgundy cover
    PIG = T('#e4f2fc', '#b4d4ee', '#88b0d8', '#6488b0', '#465f82'); // a pale blue glaze

  /* ---------- sound, games and machines ---------- */
  {
    // a portable radio of teal plastic: a chrome handle, its aerial drawn out, a round grille, the tuning scale, two knobs
    thing('radio', (c) => {
      c.rect(7, 4, 22, 5, ST.l);
      c.row(4, 7, 22, ST.hi);
      c.rect(6, 5, 7, 9, ST.m);
      c.rect(22, 5, 23, 9, ST.d);
      along(c, 24.6, 10, 15.6, 2.6, (u, v, L) => {
        if (u < 0 || u > L) return null;
        const w = u < 4 ? 0.8 : u < 8 ? 0.62 : 0.48;
        if (Math.abs(v) > w) return null;
        return v < 0 ? ST.hi : ST.m;
      });
      c.rect(15, 2, 16, 3, SV.l);
      c.set(15, 2, SV.hi);
      const body = rbox(3, 8.6, 26, 25, 2.4);
      each(c, (x, y) => body(x, y) && c.set(x, y, y < 9.6 || x < 4 ? TEAL2.l : x > 25 || y > 24 ? TEAL2.d : TEAL2.m));
      each(c, (x, y) => {
        const d = Math.hypot(x - 10, y - 17);
        if (d > 5.6) return;
        c.set(x, y, d > 4.7 ? TEAL2.dd : (x + y) % 2 ? KN.m : d < 3.4 && x + y < 26 ? ST.m : ST.d);
      });
      c.rect(16, 11, 24, 15, CR.l);
      c.row(11, 16, 24, CR.hi);
      c.row(15, 16, 24, CR.m);
      for (let x = 17; x <= 23; x += 2) c.set(x, 12, KN.m);
      c.col(20, 11, 15, RC.m);
      for (const kx of [18, 22.4]) {
        egg(c, kx, 20, 1.7, 1.7, CW);
        c.set(Math.round(kx), 19, KN.m);
      }
      c.rect(5, 26, 7, 26, DK.d);
      c.rect(22, 26, 24, 26, DK.d);
    });

    // over-ear headphones: a padded black band, steel sliders, teal cups with their dark cushions facing each other
    thing('headphones', (c) => {
      each(c, (x, y) => {
        if (y > 15) return;
        const o = ((x - 14.5) / 11) ** 2 + ((y - 16) / 13.4) ** 2,
          i = ((x - 14.5) / 8.6) ** 2 + ((y - 16) / 11) ** 2;
        if (o > 1 || i < 1) return;
        c.set(x, y, i < 1.14 && y < 9 && Math.abs(x - 14.5) < 5.5 ? KN.l : y < 5 ? DK.l : o > 0.82 ? DK.m : DK.d);
      });
      c.rect(4, 14, 5, 17, ST.l);
      c.col(4, 14, 17, ST.hi);
      c.rect(24, 14, 25, 17, ST.m);
      for (const [cx, k] of [
        [5.6, 1],
        [23.4, -1],
      ]) {
        egg(c, cx, 21, 3.4, 5.2, TEAL2);
        egg(c, cx + 2.6 * k, 21, 1.9, 4.4, KN);
      }
    });

    // a bookshelf speaker: a black front with a small dome tweeter, a big woofer dished in its rubber ring, a port, its
    // walnut sides and top
    thing('speaker', (c) => {
      poly(
        c,
        [
          [20.5, 4],
          [25.6, 2.4],
          [25.6, 24.4],
          [20.5, 26.4],
        ],
        (x, y) => (x < 22 ? LTH.m : (x * 3 + Math.floor(y / 2)) % 7 === 0 ? LTH.dd : LTH.d),
      );
      poly(
        c,
        [
          [4, 4],
          [20.5, 4],
          [25.6, 2.4],
          [9, 2.4],
        ],
        LTH.l,
      );
      c.rect(4, 4, 20, 26, DK.m);
      c.row(4, 4, 20, DK.l);
      c.col(4, 4, 26, DK.l);
      c.row(26, 4, 20, DK.d);
      each(c, (x, y) => {
        const dx = x - 12,
          dy = y - 17.2,
          d = Math.hypot(dx, dy);
        if (d > 5.7) return;
        const lit = -(dx + dy) / (d || 1);
        let col;
        if (d > 4.9) col = DK.dd;
        else if (d > 3.8) col = lit > 0.25 ? KN.l : lit < -0.25 ? KN.d : KN.m;
        else if (d > 1.6) col = lit < -0.2 ? KN.m : KN.d;
        else col = lit > 0 ? KN.hi : KN.l;
        c.set(x, y, col);
      });
      each(c, (x, y) => {
        const d = Math.hypot(x - 12, y - 7.6);
        if (d > 2.7) return;
        c.set(x, y, d > 1.9 ? DK.dd : x + y < 19 ? ST.hi : ST.m);
      });
      c.rect(9, 24, 15, 24, DK.dd);
      dots(c, '6,6 18,6 6,24 18,24', DK.l);
    });

    // a games console seen from above in front: black, a cartridge standing in its slot, two ports, its buttons and a teal light
    thing('game-console', (c) => {
      box(
        c,
        [
          [5, 11],
          [24, 11],
          [26.6, 16],
          [2.4, 16],
        ],
        8,
        (x, y) => (y === 11 ? DK.l : Math.abs(y - 14.5) < 0.5 ? TEAL2.d : DK.m),
        (x, y, s) => (s < 0.12 ? DK.m : s > 0.88 ? DK.dd : DK.d),
      );
      c.row(13, 8, 17, DK.dd);
      c.rect(9, 3, 16, 12, HEA.m);
      c.col(9, 3, 12, HEA.l);
      c.col(16, 3, 12, HEA.d);
      for (let x = 10; x <= 15; x += 2) c.set(x, 3, HEA.d);
      for (let y = 5; y <= 10; y++) for (let x = 10; x <= 15; x++) c.set(x, y, y >= 9 - (x > 12 ? 1 : 0) ? LF.m : MBL.l);
      c.set(14, 6, YL.l);
      for (const x0 of [5, 9]) {
        c.rect(x0, 19, x0 + 2, 20, KN.l);
        c.row(20, x0, x0 + 2, KN.d);
      }
      c.rect(18, 19, 19, 19, KN.hi);
      c.rect(21, 19, 22, 19, KN.m);
      c.set(24, 19, TEAL2.l);
      for (let x = 5; x <= 23; x += 2) c.set(x, 22, DK.dd);
    });

    // a gamepad of pale grey: two grips, two sticks, two round buttons, a teal light, the shoulder buttons
    thing('gamepad', (c) => {
      const grip = (cx) => (x, y) => ((x - cx) / 4.6) ** 2 + ((y - 18.6) / 6) ** 2 <= 1,
        mid = rbox(4.4, 8.4, 24.6, 18, 4.2),
        body = (x, y) => mid(x, y) || grip(8.2)(x, y) || grip(20.8)(x, y);
      c.rect(5, 7, 10, 8, HEA.d);
      c.rect(19, 7, 24, 8, HEA.d);
      c.row(7, 5, 10, HEA.m);
      c.row(7, 19, 24, HEA.m);
      form(c, body, HEA, -0.2);
      const stick = (cx, cy) =>
        each(c, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 2.4) return;
          c.set(x, y, d > 1.7 ? DK.d : x - cx + (y - cy) < -0.6 ? DK.l : DK.m);
        });
      stick(9.4, 12.4);
      stick(17.8, 16.2);
      c.rect(20, 10, 21, 11, TEAL2.m);
      c.set(20, 10, TEAL2.l);
      c.rect(22, 12, 23, 13, OR.m);
      c.set(22, 12, OR.l);
      c.row(10, 14, 15, TEAL2.l);
    });

    // a handheld games machine of mustard plastic: a screen with a little platform game on it, a round pad, two buttons, a speaker
    thing('handheld-game', (c) => {
      c.rect(4, 8, 8, 9, CZ.d);
      c.rect(21, 8, 25, 9, CZ.d);
      const body = rbox(2, 9, 27, 23, 3.4);
      form(c, body, CZ, -0.15);
      c.rect(8, 10, 21, 21, DK.d);
      for (let y = 11; y <= 20; y++) for (let x = 9; x <= 20; x++) c.set(x, y, y < 14 ? MBL.l : MBL.hi);
      c.rect(9, 18, 20, 20, LF.m);
      c.row(18, 9, 20, LF.l);
      c.row(15, 15, 18, STEM.l);
      c.row(16, 15, 18, STEM.d);
      dots(c, '11,16 11,17', RC.m);
      c.set(11, 15, SK.l);
      c.set(17, 13, YL.l);
      each(c, (x, y) => {
        const d = Math.hypot(x - 5.5, y - 14.5);
        if (d <= 2.7) c.set(x, y, d > 1.9 ? DK.d : x + y < 19 ? DK.l : DK.m);
      });
      c.rect(22, 14, 23, 15, TEAL2.m);
      c.set(22, 14, TEAL2.l);
      c.rect(24, 12, 25, 13, TEAL2.m);
      c.set(24, 12, TEAL2.l);
      dots(c, '4,19 6,19 5,20 4,21 6,21', CZ.dd);
      c.row(19, 22, 23, CZ.d);
      c.row(19, 25, 26, CZ.d);
    });

    // an inkjet printer: paper waiting at its back, a sheet with a coloured picture coming out at its front, a small display
    thing('printer', (c) => {
      poly(
        c,
        [
          [8, 2.4],
          [21, 2.4],
          [22, 10],
          [7, 10],
        ],
        (x, y) => (y < 3.4 ? CW.hi : CW.l),
      );
      box(
        c,
        [
          [4, 9.4],
          [25, 9.4],
          [27, 13.4],
          [2, 13.4],
        ],
        9,
        (x, y) => (y < 10.4 ? HEA.hi : HEA.l),
        (x, y, s) => (s < 0.12 ? HEA.l : s > 0.88 ? HEA.d : HEA.m),
      );
      c.row(12, 4, 25, HEA.m);
      c.rect(18, 10, 23, 11, KN.d);
      c.row(10, 19, 21, LCD.l);
      c.set(23, 10, TEAL2.l);
      c.row(16, 5, 24, DK.d);
      poly(
        c,
        [
          [6.6, 16.6],
          [22.4, 16.6],
          [24.2, 24.6],
          [4.8, 24.6],
        ],
        (x, y) => (y < 17.6 ? CW.l : CW.hi),
      );
      for (let y = 18; y <= 23; y++)
        for (let x = 9; x <= 20; x++) {
          const hill = y >= 22 - Math.round(1.6 * Math.sin((x - 8) * 0.5));
          c.set(x, y, hill ? LF.m : y < 20 ? MBL.m : MBL.l);
        }
      c.set(17, 19, YL.l);
      c.set(18, 19, YL.l);
    });

    // a memory stick with its cap pulled off: an orange body, the steel plug with its two holes, a key ring through its end, the cap by it
    thing('usb-stick', (c) => {
      ringAt(c, 6, 22, 2.5, 0.7, ST);
      along(c, 7.2, 20, 22.6, 6.4, (u, v, L) => {
        if (u < 0 || u > L) return null;
        if (u > L - 5.4) {
          if (Math.abs(v) > 1.7) return null;
          if (Math.abs(v + 0.5) < 0.55 && (Math.abs(u - (L - 3.4)) < 0.6 || Math.abs(u - (L - 1.6)) < 0.6)) return DK.m;
          return v < -0.6 ? ST.hi : v < 0.6 ? ST.l : ST.m;
        }
        const w = u < 1.4 ? 1.8 + u * 0.55 : 2.6;
        if (Math.abs(v) > w) return null;
        if (Math.hypot(u - 1.1, v) < 0.75) return null;
        if (u > L - 7.2) return rodTone(DK, v / w);
        return Math.floor(u * 1.2) % 3 === 0 && u > 3 ? rodTone(deep(OR), v / w) : rodTone(OR, v / w);
      });
      along(c, 16.6, 25.4, 23.4, 22, (u, v, L) => {
        if (u < 0 || u > L || Math.abs(v) > 2.2) return null;
        if (u > L - 0.9 && Math.abs(v) < 1.4) return DK.d;
        return rodTone(OR, v / 2.2);
      });
    });

    // a big violet battery standing, a cream band with an orange disc round it, a small teal one lying in front of it
    thing('battery', (c) => {
      c.rect(9, 3, 12, 5, ST.l);
      c.row(3, 9, 12, ST.hi);
      upright(c, 10.5, 6, 24, () => 6, (x, y) => (y < 8 || y > 22 ? ST : y >= 12 && y <= 17 ? CR : PU));
      egg(c, 10.5, 14.5, 2.2, 2.2, OR);
      along(c, 13.6, 25.6, 26.6, 21.6, (u, v, L) => {
        if (u < 0 || u > L || Math.abs(v) > 2.3) return null;
        if (u > L - 0.8) return Math.abs(v) < 1 ? ST.l : null;
        if (u > L - 2.4 || u < 1.2) return rodTone(ST, v / 2.3);
        return rodTone(TEAL2, v / 2.3);
      });
      sep(c, (x, y) => {
        const L = Math.hypot(13, 4),
          px = x - 13.6,
          py = y - 25.6,
          u = (px * 13 - py * 4) / L,
          v = (px * 4 + py * 13) / L;
        return u >= 0 && u <= L && Math.abs(v) <= 2.3;
      });
    });

    // a satellite dish on a wall bracket, seen from the side: its white bowl turned up to the sky, the arm and the receiver in front of it
    thing('satellite-dish', (c) => {
      const plate = rbox(23, 12, 27, 25, 1);
      each(c, (x, y) => plate(x, y) && c.set(x, y, x === 23 ? HEA.l : HEA.m));
      dots(c, '25,14 25,23', HEA.d);
      tube(c, rod([24, 18.6, 1.1], [15.6, 15.6, 1.1], 10), HEA);
      const a = -0.62,
        cx = 12.4,
        cy = 11.4,
        rx = 9.4,
        ry = 3.4,
        frame = (x, y) => {
          const dx = x - cx,
            dy = y - cy;
          return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)];
        };
      each(c, (x, y) => {
        const [u, v] = frame(x, y);
        if (v <= 0 || (u / rx) ** 2 + (v / (ry + 3)) ** 2 > 1) return;
        c.set(x, y, v > ry + 1.6 ? HEA.d : HEA.m);
      });
      each(c, (x, y) => {
        const [u, v] = frame(x, y),
          q = (u / rx) ** 2 + (v / ry) ** 2;
        if (q > 1) return;
        c.set(x, y, q > 0.72 ? (v < 0 ? CW.m : CW.hi) : v > 0.8 ? CW.hi : v > -1 ? CW.l : CW.m);
      });
      const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)],
        [fx, fy] = at(0, -6.2),
        [bx, by] = at(-rx * 0.62, ry * 0.75);
      along(c, bx, by, fx, fy, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 0.6 ? null : v < 0 ? HEA.l : HEA.d));
      egg(c, fx, fy, 1.6, 1.4, DK);
      c.set(Math.round(fx) - 1, Math.round(fy) - 1, DK.l);
    });

    // a drone seen from above in front: a white body with an orange stripe, four arms with spinning rotors, a camera slung under it
    thing('drone', (c) => {
      const motors = [
        [8.4, 9.6],
        [20.6, 9.6],
        [5.6, 17],
        [23.4, 17],
      ];
      c.line(11, 17, 10, 23, HEA.m);
      c.line(18, 17, 19, 23, HEA.m);
      c.row(23, 8, 12, HEA.d);
      c.row(23, 17, 21, HEA.d);
      for (const [mx, my] of motors) tube(c, rod([14.5, 14, 0.75], [mx, my + 1, 0.75], 10), CW);
      egg(c, 14.5, 14.4, 5.6, 3.6, CW);
      c.row(16, 11, 18, OR.m);
      each(c, (x, y) => ov(14.5, 13, 2.6, 1.2)(x, y) && c.set(x, y, KN.d));
      c.set(13, 12, KN.l);
      egg(c, 14.5, 19.4, 1.8, 1.6, DK);
      c.set(14, 19, BL.l);
      for (const [mx, my] of motors) {
        c.rect(Math.round(mx) - 1, Math.round(my), Math.round(mx), Math.round(my) + 1, DK.m);
        each(c, (x, y) => {
          const q = ((x - mx) / 3.3) ** 2 + ((y - my + 0.6) / 1.25) ** 2;
          if (q > 1) return;
          c.set(x, y, q > 0.6 ? GL.m : Math.abs(y - my + 0.6) < 0.5 && Math.abs(x - mx) > 0.8 ? ST.m : GL.l);
        });
      }
    });

    // a television remote: black, a red power button, a ring round a middle button, two rockers, rows of little keys
    thing('remote-control', (c) =>
      along(c, 9.4, 26.4, 19.6, 2.4, (u, v, L) => {
        const W = 3.6;
        if (u < 0 || u > L) return null;
        const end = u < 1.6 ? Math.sqrt(1 - ((1.6 - u) / 1.6) ** 2) : u > L - 1.6 ? Math.sqrt(1 - ((u - L + 1.6) / 1.6) ** 2) : 1;
        if (Math.abs(v) > W * (0.55 + 0.45 * end)) return null;
        if (Math.hypot(u - (L - 3), v + 1.2) < 1.15) return v < -1.4 ? RC.l : RC.m;
        const d = Math.hypot(u - (L - 8.4), v);
        if (d < 1) return KN.hi;
        if (d > 1.5 && d < 2.6) return d < 2 ? HEA.m : HEA.d;
        if (u > 12 && u < 14.6 && Math.abs(Math.abs(v) - 1.8) < 0.6) return KN.l;
        for (let r = 0; r < 3; r++)
          for (const kv of [-1.4, 1.4]) if (Math.abs(u - (3.6 + r * 2.8)) < 0.8 && Math.abs(v - kv) < 0.7) return kv < 0 ? KN.hi : KN.l;
        return rodTone(DK, v / W);
      }),
    );

    // a headset for virtual worlds: a white visor with a black glass front and four little cameras, the foam below, its straps
    thing('vr-headset', (c) => {
      each(c, (x, y) => {
        const q = ((x - 14.5) / 12.6) ** 2 + ((y - 14) / 6.4) ** 2;
        if (q <= 1 && q > 0.7) c.set(x, y, y < 14 ? DK.m : DK.d);
      });
      c.rect(12, 2, 17, 9, DK.m);
      c.col(12, 2, 9, DK.l);
      const shell = rbox(3.4, 7.6, 25.6, 20.4, 4.2);
      form(c, shell, HEA, -0.2);
      const glass = rbox(5, 9, 24, 18.6, 3.4);
      each(c, (x, y) => glass(x, y) && c.set(x, y, x - y === -4 || x - y === -3 ? DK.l : DK.dd));
      for (const [x, y] of [
        [7, 11],
        [22, 11],
        [7, 16],
        [22, 16],
      ])
        c.set(x, y, KN.hi);
      const foam = rbox(6, 19.6, 23, 23, 1.4);
      each(c, (x, y) => foam(x, y) && !(y > 20.6 && ov(14.5, 23.4, 2.6, 2.6)(x, y)) && c.set(x, y, y < 20.6 ? KN.m : KN.d));
    });

    // a box camera for watching, looking down at us: a white housing, its round lens in front, a grey sun hood over it,
    // held on an arm from a plate on the wall
    thing('security-camera', (c) => {
      const plate = rbox(23.4, 13.6, 27, 24, 1);
      each(c, (x, y) => plate(x, y) && c.set(x, y, x < 24.6 ? CW.l : CW.m));
      dots(c, '25,15 25,22', HEA.m);
      tube(
        c,
        [
          [24, 21.2, 1.1],
          [20.4, 21.4, 1.0],
          [18.8, 19.8, 1.0],
        ],
        HEA,
      );
      const A = [15, 7.6],
        B = [22, 9.6],
        Cc = [11.5, 14.6],
        D = [4.5, 12.6],
        t = 7.4;
      box(
        c,
        [A, B, Cc, D],
        t,
        CW.hi,
        (x, y, s) => (s > 0.86 ? CW.m : CW.l),
        (x, y) => (y > 22 - (x - 11.5) * 0.476 - 1.3 ? CW.d : CW.m),
      );
      const f = [-0.903 * 2.2, 0.43 * 2.2],
        up = (p, k = 1.3) => [p[0], p[1] - k],
        C2 = up([Cc[0] + f[0], Cc[1] + f[1]]),
        D2 = up([D[0] + f[0], D[1] + f[1]]),
        A2 = up(A),
        B2 = up(B);
      poly(c, [D2, C2, [C2[0], C2[1] + 1.2], [D2[0], D2[1] + 1.2]], HEA.m);
      poly(c, [C2, B2, [B2[0], B2[1] + 1.2], [C2[0], C2[1] + 1.2]], HEA.d);
      poly(c, [A2, B2, C2, D2], HEA.l);
      egg(c, 8.2, 18.2, 2.6, 2.7, DK);
      egg(c, 8.2, 18.2, 1.5, 1.6, BL);
      dots(c, '7,17', CW.hi);
      c.set(14, 18, RC.m);
    });

    // a robot vacuum: a low round body, white on top with a seam and a teal light, a black bumper and its little side brush
    thing('robot-vacuum', (c) => {
      for (const [ex, ey] of [
        [3, 21],
        [4, 24],
        [7, 25],
      ])
        c.line(6, 22, ex, ey, HEA.m);
      const top = ov(14.5, 15, 12, 6.2);
      each(c, (x, y) => {
        if (top(x, y) || !(top(x, y - 1) || top(x, y - 2) || top(x, y - 3))) return;
        c.set(x, y, top(x, y - 1) ? KN.l : x < 8 ? DK.l : x > 22 ? DK.d : DK.m);
      });
      egg(c, 14.5, 15, 12, 6.2, CW);
      each(c, (x, y) => {
        const q = ((x - 14.5) / 8.4) ** 2 + ((y - 14.6) / 4.2) ** 2;
        if (q <= 1 && q > 0.8) c.set(x, y, CW.d);
      });
      each(c, (x, y) => ov(14.5, 11.2, 2.8, 1.6)(x, y) && c.set(x, y, y < 11 ? DK.m : DK.d));
      each(c, (x, y) => ov(14.5, 10.2, 2.8, 1.3)(x, y) && c.set(x, y, DK.l));
      each(c, (x, y) => ov(14.5, 17.4, 1.7, 0.9)(x, y) && c.set(x, y, TEAL2.l));
    });

    // a wall clock in an eight-sided wooden frame: a brass ring, a cream face with dots for the hours, the hands at ten past ten
    thing('wall-clock', (c) => {
      const cx = 14.5,
        cy = 14.5,
        oct = (x, y, r) => Math.abs(x - cx) <= r && Math.abs(y - cy) <= r && Math.abs(x - cx) + Math.abs(y - cy) <= r * 1.414;
      each(c, (x, y) => {
        if (!oct(x, y, 12.4)) return;
        const lit = -(x - cx) - (y - cy);
        c.set(x, y, oct(x, y, 11.2) ? (lit > 4 ? LTH.l : lit < -4 ? LTH.d : LTH.m) : lit > 0 ? LTH.hi : LTH.dd);
      });
      each(c, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 9.6) c.set(x, y, d > 8.7 ? (x - cx + (y - cy) < 0 ? GD.l : GD.d) : CR.hi);
      });
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6,
          px = cx + Math.sin(a) * 7.2,
          py = cy - Math.cos(a) * 7.2;
        c.set(Math.round(px), Math.round(py), KN.d);
        if (k % 3 === 0) c.set(Math.round(px + Math.sin(a) * 0.9), Math.round(py - Math.cos(a) * 0.9), KN.d);
      }
      const hand = (a, len, col, wide) => {
        for (let t = 0; t <= len; t += 0.25) {
          const x = Math.round(cx + Math.sin(a) * t),
            y = Math.round(cy - Math.cos(a) * t);
          c.set(x, y, col);
          if (wide && t < len - 0.8) c.set(x + 1, y, col);
        }
      };
      hand((305 * Math.PI) / 180, 4.4, DK.dd, true);
      hand((60 * Math.PI) / 180, 6.4, DK.dd, false);
      hand((205 * Math.PI) / 180, 6.6, RC.m, false);
      c.rect(14, 14, 15, 15, DK.dd);
    });

    // an alarm clock of teal enamel: one steel bell on top with its hammer, a cream face, the alarm hand in red, two feet
    thing('alarm-clock', (c) => {
      c.line(9, 22, 6, 26, ST.d);
      c.line(10, 22, 7, 26, ST.m);
      c.line(19, 22, 22, 26, ST.d);
      c.line(20, 22, 23, 26, ST.d);
      each(c, (x, y) => {
        const nx = (x - 14.5) / 5.6,
          ny = (y - 7.6) / 4.4;
        if (nx * nx + ny * ny <= 1 && y <= 7.6) c.set(x, y, toneOf(ST, litAt(nx, ny)));
      });
      c.row(8, 9, 20, ST.d);
      c.rect(14, 2, 15, 3, ST.l);
      c.rect(14, 8, 15, 9, ST.d);
      c.line(21, 10, 20, 7, ST.d);
      c.rect(19, 5, 20, 6, ST.l);
      each(c, (x, y) => {
        const d = Math.hypot(x - 14.5, y - 16.4);
        if (d > 8.4) return;
        c.set(x, y, d > 6.8 ? toneOf(TEAL2, litAt((x - 14.5) / 8.4, (y - 16.4) / 8.4)) : d > 6.2 ? TEAL2.dd : CR.hi);
      });
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        c.set(Math.round(14.5 + Math.sin(a) * 5), Math.round(16.4 - Math.cos(a) * 5), k % 3 ? CR.d : KN.d);
      }
      const hand = (a, len, col) => {
        for (let t = 0; t <= len; t += 0.25) c.set(Math.round(14.5 + Math.sin(a) * t), Math.round(16.4 - Math.cos(a) * t), col);
      };
      hand((120 * Math.PI) / 180, 3.4, DK.dd);
      hand(0, 4.8, DK.dd);
      hand((270 * Math.PI) / 180, 2.8, RC.m);
      c.rect(14, 16, 15, 16, DK.dd);
    });
  }

  /* ---------- paper, money and cards ---------- */
  {
    /** A slab seen from above in front (a bundle of notes): its top A, B, C, D (back left, back right, front right, front
     * left) and t deep; top(k, j) and front(k, s) give colours, k along A to B, j from A toward D, s down the front. */
    const slab = (c, A, B, Cc, D, t, top, front) => {
      const ex = [B[0] - A[0], B[1] - A[1]],
        ey = [D[0] - A[0], D[1] - A[1]],
        det = ex[0] * ey[1] - ex[1] * ey[0];
      poly(c, [D, Cc, [Cc[0], Cc[1] + t], [D[0], D[1] + t]], (x, y) => {
        const k = (x - D[0]) / (Cc[0] - D[0]),
          y0 = D[1] + (Cc[1] - D[1]) * k;
        return front(k, (y - y0) / t);
      });
      poly(c, [A, B, Cc, D], (x, y) => {
        const px = x - A[0],
          py = y - A[1];
        return top((px * ey[1] - py * ey[0]) / det, (ex[0] * py - ex[1] * px) / det);
      });
    };

    // a wall calendar on a nail: a picture of an autumn tree above, the spiral, a coloured bar and a grid of days with one ringed in red
    thing('calendar', (c) => {
      c.line(14, 3, 9, 6, KN.l);
      c.line(15, 3, 20, 6, KN.l);
      c.rect(14, 2, 15, 3, ST.m);
      c.set(14, 2, ST.l);
      for (let y = 6; y <= 15; y++) for (let x = 4; x <= 25; x++) c.set(x, y, y < 9 ? OR.hi : YL.l);
      for (let x = 4; x <= 25; x++) {
        const h = 12.6 - 1.4 * Math.sin((x - 4) * 0.24);
        for (let y = Math.ceil(h); y <= 15; y++) c.set(x, y, y > h + 1.4 ? LF.d : LF.m);
      }
      c.rect(14, 9, 15, 13, STEM.d);
      lumps(
        c,
        [
          [12.4, 8.8, 2.8, 2.2],
          [16.6, 8.6, 2.8, 2.2],
          [14.5, 7, 3, 2.2],
        ],
        OR,
      );
      dots(c, '9,14 10,15 20,13 22,14', OR.m);
      c.rect(4, 16, 25, 26, CW.hi);
      c.col(25, 16, 26, CW.l);
      for (let x = 5; x <= 24; x += 2) {
        c.set(x, 15, ST.l);
        c.set(x, 16, ST.d);
      }
      c.rect(4, 17, 25, 18, RED.m);
      c.row(17, 4, 25, RED.l);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) c.row(20 + r * 2, 5 + k * 3, 6 + k * 3, HEA.l);
      dots(c, '16,21 17,20 18,20 19,21 19,22 18,23 17,23 16,22', RC.m);
    });

    // two postcards: one turned to show its writing and stamp, over it one with a lighthouse by the sea
    thing('postcard', (c) => {
      const back = sheet(15.6, 10.6, 21, 13, -0.14);
      each(c, (x, y) => {
        const q = back(x, y);
        if (!q) return;
        const [u, v] = q;
        let col = u < 0.8 || v < 0.8 ? CW.hi : CW.l;
        if (Math.abs(u - 11) < 0.45 && v > 2 && v < 11.5) col = HEA.m;
        if (u > 12.4 && u < 19 && v > 6.4 && v < 11 && Math.abs((v - 6.6) % 2) < 0.5) col = HEA.l;
        if (u > 1.6 && u < 9.6 && v > 2 && v < 10.4 && Math.abs((v - 2.4) % 2.2) < 0.5 && Math.round(u * 1.5) % 5) col = BL.m;
        if (u > 15.6 && u < 19.8 && v > 1.2 && v < 5.6) col = u < 16.3 || u > 19.1 || v < 1.9 || v > 4.9 ? CW.hi : TEAL2.m;
        c.set(x, y, col);
      });
      const front = sheet(12.4, 19.4, 19, 12.6, 0.1);
      each(c, (x, y) => {
        const q = front(x, y);
        if (!q) return;
        const [u, v] = q;
        let col;
        if (u < 1 || u > 18 || v < 1 || v > 11.6) col = u < 1 || v < 1 ? CW.hi : CW.l;
        else if (v > 8.4) col = Math.round(u + v * 2) % 5 === 0 ? SEA.l : SEA.m;
        else col = v < 4 ? MBL.l : MBL.hi;
        if (u >= 1 && u < 9.4 && v > 8.6 - Math.abs(u - 5) * 0.5 && v <= 11.6) col = u < 4.6 ? KN.l : KN.m;
        if (Math.abs(u - 5) < 1.25 && v > 3 && v < 8.4) col = Math.floor(v) % 2 ? (u < 5 ? CW.hi : CW.m) : u < 5 ? RED.l : RED.m;
        if (Math.abs(u - 5) < 0.8 && v > 1.8 && v <= 3) col = YL.l;
        if (u > 6.2 && u < 12 && Math.abs(v - 2.4) < 0.3 + (u - 6.2) * 0.14) col = col === MBL.l || col === MBL.hi ? YL.hi : col;
        c.set(x, y, col);
      });
      sep(c, (x, y) => !!front(x, y));
    });

    // a parcel in a cardboard box, seen at its corner: tape along the seam of its lid and down one side, an address label
    // with a little blue stamp
    thing('parcel', (c) => {
      const A = [3.6, 11],
        B = [17, 7.6],
        Cc = [26.4, 11.4],
        D = [13, 14.8],
        t = 11;
      poly(c, [A, D, [D[0], D[1] + t], [A[0], A[1] + t]], (x) => (x < 5 ? CARD.l : CARD.m));
      poly(c, [D, Cc, [Cc[0], Cc[1] + t], [D[0], D[1] + t]], CARD.d);
      poly(c, [A, B, Cc, D], CARD.l);
      c.line(4, 11, 13, 15, CARD.hi);
      const m1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2],
        m2 = [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2];
      along(c, m1[0], m1[1], m2[0], m2[1], (u, v, L) => (u < -0.6 || u > L || Math.abs(v) > 1.15 ? null : v < -0.3 ? CW.l : CW.m));
      each(c, (x, y) => Math.abs(x - m1[0]) <= 1.15 && y >= m1[1] && y <= m1[1] + t - 0.4 && c.set(x, y, x < m1[0] ? CW.l : CW.m));
      const s0 = (x) => 16.2 - 0.254 * (x - 16);
      each(c, (x, y) => {
        if (x < 16 || x > 23.4) return;
        const s = y - s0(x);
        if (s < 0 || s > 6) return;
        let col = CW.hi;
        if (x >= 21 && x <= 22 && s > 0.6 && s < 2.8) col = x < 22 ? MBL.l : MBL.m;
        else if (x > 16 && [[2.9, 20], [4.5, 21]].some(([l, x1]) => Math.abs(s - l) < 0.5 && x <= x1)) col = HEA.m;
        c.set(x, y, col);
      });
    });

    // a postage stamp with a tulip on it under a blue sky, its perforated edge and a strip below the picture
    thing('stamp', (c) => {
      c.rect(6, 4, 23, 25, CW.hi);
      c.col(23, 4, 25, CW.l);
      c.row(25, 6, 23, CW.l);
      for (let x = 7; x <= 22; x += 2) {
        hole(c, x, 4);
        hole(c, x, 25);
      }
      for (let y = 5; y <= 24; y += 2) {
        hole(c, 6, y);
        hole(c, 23, y);
      }
      for (let y = 6; y <= 19; y++) for (let x = 8; x <= 21; x++) c.set(x, y, y < 12 ? MBL.hi : MBL.l);
      c.rect(8, 18, 21, 19, LF.m);
      c.col(14, 10, 18, LF.d);
      c.col(15, 11, 18, LF.m);
      dots(c, '11,15 11,16 12,16 12,17 13,17', LF.m);
      dots(c, '18,14 18,15 17,15 17,16 16,16 16,17', LF.d);
      dots(c, '12,6 16,6 12,7 13,7 14,7 15,7 16,7 12,8 13,8 14,8 15,8 16,8 13,9 14,9 15,9', TO.m);
      dots(c, '12,6 12,7 13,7', TO.hi);
      dots(c, '14,6 15,9 16,8', TO.d);
      c.rect(8, 21, 21, 23, CW.l);
      c.row(22, 9, 13, KN.l);
      c.rect(18, 22, 20, 22, RC.m);
    });

    // a banknote in violet: a fine border, waves of fine lines, a round rosette, a pale watermark window, one corner turned up
    thing('banknote', (c) => {
      const S = sheet(14.5, 15, 25, 13.4, 0);
      each(c, (x, y) => {
        const q = S(x, y);
        if (!q) return;
        const [u, v] = q;
        if (u + v > 33.4) return;
        let col = PU.l;
        if (u + v > 32.2) col = PU.d;
        else if (u < 0.8 || u > 24.2 || v < 0.8 || v > 12.6) col = PU.m;
        else if (u < 1.6 || u > 23.4 || v < 1.6 || v > 11.8) col = PU.hi;
        else {
          if (u < 13.6 && Math.abs(v - 8.2 - 1.4 * Math.sin(u * 0.7)) < 0.45) col = PU.m;
          if (u < 13.6 && Math.abs(v - 4.6 - 1.2 * Math.sin(u * 0.7 + 1)) < 0.4) col = PU.m;
          const dr = Math.hypot(u - 5.6, v - 6.7);
          if (dr < 2.7 && dr > 1.7) col = PU.d;
          if (dr <= 1) col = PU.d;
          const po = ((x - 20.5) / 3.6) ** 2 + ((y - 15) / 4.4) ** 2;
          if (po <= 1) col = PU.hi;
        }
        c.set(x, y, col);
      });
      const fold = inPoly([
        [27, 16.4],
        [23.7, 21.7],
        [24.1, 16.8],
      ]);
      each(c, (x, y) => fold(x, y) && c.set(x, y, PU.hi));
    });

    // two bundles of green banknotes, one laid across the other, each held by a paper band
    thing('cash-stack', (c) => {
      const top = (k, j) => (k < 0.06 || k > 0.94 || j < 0.08 || j > 0.92 ? MNY.m : Math.abs(k - 0.5) < 0.09 ? (j < 0.3 ? CR.hi : CR.l) : Math.hypot((k - 0.22) * 3, j - 0.5) < 0.22 || Math.hypot((k - 0.78) * 3, j - 0.5) < 0.22 ? MNY.d : MNY.l),
        front = (t) => (k, s) => (Math.abs(k - 0.5) < 0.09 ? CR.m : Math.floor(s * t) % 2 ? MNY.d : MNY.m);
      slab(c, [3, 17.4], [21, 16], [24.6, 19.8], [6.6, 21.2], 5, top, front(5));
      slab(c, [7.6, 10.8], [24, 13.2], [21.6, 17], [5.2, 14.6], 4.4, top, front(4.4));
      sep(c, inPoly([
        [7.6, 10.8],
        [24, 13.2],
        [21.6, 17],
        [21.6, 21.4],
        [5.2, 19],
        [5.2, 14.6],
      ]));
    });

    // a bank card in deep blue with a lighter wave across it: a gold chip, a little hologram, a row of raised dots
    thing('credit-card', (c) => {
      const a = -0.16,
        cx = 14.4,
        cy = 15.2,
        w = 24,
        h = 15.2,
        E = sheet(cx + 0.7, cy + 0.9, w, h, a),
        F = sheet(cx, cy, w, h, a),
        round = ([u, v]) => {
          const ru = Math.min(u, w - u),
            rv = Math.min(v, h - v);
          return !(ru < 1.4 && rv < 1.4 && Math.hypot(1.4 - ru, 1.4 - rv) > 1.4);
        };
      each(c, (x, y) => {
        const q = E(x, y);
        if (q && round(q)) c.set(x, y, BLE.dd);
      });
      each(c, (x, y) => {
        const q = F(x, y);
        if (!q || !round(q)) return;
        const [u, v] = q,
          wave = 3.4 * Math.sin(u * 0.26);
        let col = v > 3.4 + wave && v < 6.6 + wave ? BLE.m : BLE.d;
        if (u < 0.8 || v < 0.8) col = BLE.l;
        if (u > 3 && u < 7.4 && v > 4.4 && v < 7.8) col = Math.abs(v - 5.5) < 0.35 || Math.abs(v - 6.8) < 0.35 ? GD.d : u < 4 ? GD.hi : GD.l;
        if (u > 16.6 && u < 21.4 && v > 4.2 && v < 7.8) col = (u + v) % 3 < 1 ? PK.l : (u + v) % 3 < 2 ? CW.hi : MBL.hi;
        if (Math.abs(v - 10.4) < 0.5 && u > 2.2 && u < 21.8) {
          const i = Math.round((u - 2.6) / 1.2);
          if (Math.abs(u - 2.6 - i * 1.2) < 0.45 && i % 5 !== 4) col = CW.l;
        }
        if (Math.abs(v - 12.6) < 0.4 && u > 2.4 && u < 11) col = BLE.l;
        c.set(x, y, col);
      });
    });

    // a brown leather wallet, stitched round its edge: a green note and a card standing out of it, a strap with a brass snap
    thing('wallet', (c) => {
      c.rect(6, 6, 16, 12, MNY.l);
      c.row(6, 6, 16, MNY.hi);
      c.rect(8, 8, 10, 10, MNY.m);
      c.row(11, 6, 16, MNY.m);
      c.rect(15, 7, 23, 12, TEAL2.l);
      c.row(7, 15, 23, TEAL2.hi);
      c.row(9, 15, 23, TEAL2.dd);
      const body = rbox(3, 10, 26, 24.6, 2.4),
        o = rbox(4.6, 11.6, 24.4, 23, 1.6),
        i = rbox(5.6, 12.6, 23.4, 22, 1.2);
      each(c, (x, y) => {
        if (!body(x, y)) return;
        let col = x < 5 ? LTH.l : y > 23.6 ? LTH.d : y < 11 ? LTH.l : LTH.m;
        if (o(x, y) && !i(x, y) && (x + y) % 2) col = LTH.hi;
        c.set(x, y, col);
      });
      const strap = rbox(19, 14, 27, 19.6, 1.2);
      each(c, (x, y) => strap(x, y) && c.set(x, y, y < 15 ? LTH.l : y > 19 ? LTH.dd : LTH.d));
      egg(c, 22.6, 16.8, 1.6, 1.6, GD);
    });

    // a piggy bank in pale blue glaze, seen from the front at a turn: its snout, ears and four legs, a gold coin going into the slot on its back
    thing('piggy-bank', (c) => {
      c.rect(19, 21, 21, 24, PIG.d);
      c.rect(23, 20, 25, 23, PIG.dd);
      eggBall(c, 15.6, 16, 10.4, 7.4, () => PIG);
      dots(c, '26,14 27,13 27,12 26,11', PIG.d);
      poly(
        c,
        [
          [7.2, 11.8],
          [8.6, 7.4],
          [11.8, 10.6],
        ],
        PIG.m,
      );
      dots(c, '9,9 9,10 10,10', PK.l);
      poly(
        c,
        [
          [12.2, 9.8],
          [14.4, 6.4],
          [16.2, 9.6],
        ],
        PIG.l,
      );
      dots(c, '14,8 14,9 15,9', PK.l);
      egg(c, 6.4, 16.8, 2.8, 2.4, PIG);
      dots(c, '5,16 7,16', PIG.dd);
      dots(c, '10,13 14,12', DK.dd);
      dots(c, '10,12', CW.hi);
      c.rect(8, 22, 10, 25, PIG.m);
      c.col(8, 22, 25, PIG.l);
      c.rect(13, 23, 15, 26, PIG.m);
      c.col(13, 23, 26, PIG.l);
      c.row(10, 16, 20, PIG.dd);
      each(c, (x, y) => {
        if (y > 9) return;
        const nx = (x - 18) / 2.4,
          ny = (y - 7) / 3;
        if (nx * nx + ny * ny <= 1) c.set(x, y, Math.abs(nx) > 0.7 ? GD.d : toneOf(GD, litAt(nx, ny)));
      });
    });

    // a small charcoal safe seen at its corner: a keypad with a little display, a lever handle, its hinges and short feet
    thing('safe', (c) => {
      poly(
        c,
        [
          [3, 6],
          [20, 6],
          [25, 3.6],
          [8, 3.6],
        ],
        DK.l,
      );
      poly(
        c,
        [
          [20, 6],
          [25, 3.6],
          [25, 23.6],
          [20, 26],
        ],
        DK.d,
      );
      c.rect(3, 6, 20, 26, DK.m);
      c.row(6, 3, 20, DK.l);
      c.col(3, 6, 26, DK.l);
      each(c, (x, y) => x >= 5 && x <= 18 && y >= 8 && y <= 24 && (x === 5 || x === 18 || y === 8 || y === 24) && c.set(x, y, x === 18 || y === 24 ? DK.l : DK.dd));
      c.rect(7, 10, 11, 12, KN.d);
      c.row(11, 8, 10, TEAL2.l);
      for (const x of [7, 9, 11]) for (const y of [14, 16, 18]) c.set(x, y, HEA.m);
      c.set(11, 18, TEAL2.m);
      egg(c, 14.6, 16, 1.7, 1.7, ST);
      c.row(16, 16, 17, SV.l);
      c.row(17, 16, 17, ST.d);
      c.rect(4, 10, 4, 12, ST.d);
      c.rect(4, 20, 4, 22, ST.d);
      c.rect(4, 27, 6, 27, DK.dd);
      c.rect(17, 27, 19, 27, DK.dd);
    });

    // a shop till: a touch screen of coloured tiles on its stand, a receipt curling out of the printer, the cash drawer below
    thing('cash-register', (c) => {
      box(
        c,
        [
          [4, 17],
          [25, 17],
          [26.6, 20],
          [2.4, 20],
        ],
        6.4,
        (x, y) => (y < 18 ? DK.l : KN.m),
        (x, y, s) => (s < 0.15 ? KN.l : Math.abs(s - 0.55) < 0.12 && x > 8 && x < 21 ? DK.dd : s > 0.88 ? DK.d : DK.m),
      );
      c.rect(19, 22, 20, 22, ST.l);
      c.rect(13, 12, 16, 17, DK.d);
      c.col(13, 12, 17, DK.m);
      const scr = rbox(4, 2.6, 21, 13, 1);
      each(c, (x, y) => scr(x, y) && c.set(x, y, x < 5 || y < 3.6 ? DK.l : DK.m));
      c.rect(5, 4, 20, 11, CW.l);
      [OR.l, TEAL2.l, YL.l, PK.l, LF.l, MBL.l].forEach((col, k) => c.rect(6 + (k % 3) * 4, 5 + Math.floor(k / 3) * 3, 8 + (k % 3) * 4, 6 + Math.floor(k / 3) * 3, col));
      c.rect(18, 5, 19, 10, LCD.l);
      c.rect(6, 10, 15, 10, TEAL2.m);
      box(
        c,
        [
          [19.6, 12],
          [25.4, 12],
          [26.2, 13.6],
          [18.8, 13.6],
        ],
        3.4,
        HEA.l,
        (x, y, s) => (s > 0.7 ? HEA.d : HEA.m),
      );
      along(c, 22.4, 12.6, 24.2, 5.4, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 1.3 + Math.max(0, u - L + 2) * 0.3 ? null : v < -0.5 ? CW.hi : v > 0.7 ? CW.d : CW.l));
      dots(c, '23,10 23,8', HEA.m);
    });

    // a price tag on a loop of string: an orange card cut to a point, its punched hole ringed in white, two printed lines
    thing('price-tag', (c) => {
      const a = 0.78,
        w = 19,
        h = 11,
        tx = 6.6,
        ty = 6.2,
        pts = [
          [0, 0],
          [4, -h / 2],
          [w, -h / 2],
          [w, h / 2],
          [4, h / 2],
        ].map(([u, v]) => [tx + u * Math.cos(a) - v * Math.sin(a), ty + u * Math.sin(a) + v * Math.cos(a)]),
        test = inPoly(pts),
        hx = tx + 3.2 * Math.cos(a),
        hy = ty + 3.2 * Math.sin(a);
      for (const [x, y] of bez([hx, hy], [1, 1], [9, 2.6], 40)) c.set(Math.round(x), Math.round(y), KN.m);
      for (const [x, y] of bez([9, 2.6], [12, 3.6], [hx + 0.6, hy + 0.2], 30)) c.set(Math.round(x), Math.round(y), KN.l);
      each(c, (x, y) => {
        if (!test(x, y)) return;
        const dx = x - tx,
          dy = y - ty,
          u = dx * Math.cos(a) + dy * Math.sin(a),
          v = -dx * Math.sin(a) + dy * Math.cos(a),
          r = Math.hypot(u - 3.2, v);
        if (r < 0.9) return hole(c, x, y);
        let col = v < -h / 2 + 1.2 ? OR.hi : v > h / 2 - 1.2 ? OR.d : u > w - 1 ? OR.m : OR.l;
        if (r < 1.9) col = CW.l;
        if (u > 8 && u < w - 2.6 && (Math.abs(v + 1.4) < 0.5 || (Math.abs(v - 1.6) < 0.5 && u < w - 6))) col = OR.dd;
        c.set(x, y, col);
      });
    });

    // three playing cards fanned in a hand: a club peeping out on the left, one face down on the right, a big heart in front
    thing('playing-card', (c) => {
      const W = 10,
        H = 14.4,
        card = (a, face) => {
          const cx = 14.5 + 10 * Math.sin(a),
            cy = 27 - 10 * Math.cos(a),
            S = sheet(cx, cy, W, H, a);
          each(c, (x, y) => {
            const q = S(x, y);
            if (!q) return;
            const [u, v] = q,
              ru = Math.min(u, W - u),
              rv = Math.min(v, H - v);
            if (ru < 1.2 && rv < 1.2 && Math.hypot(1.2 - ru, 1.2 - rv) > 1.2) return;
            c.set(x, y, face(u, v) || (u > W - 0.8 || v > H - 0.8 ? CW.m : CW.hi));
          });
          return (x, y) => !!S(x, y);
        },
        heart = (u, v) => Math.hypot(u + 1.85, v + 1.1) < 1.95 || Math.hypot(u - 1.85, v + 1.1) < 1.95 || (v > -1.2 && v < 3.8 && Math.abs(u) < 3.8 * (1 - (v + 1.2) / 5)),
        club = (u, v) => Math.hypot(u, v + 1.5) < 1.45 || Math.hypot(u + 1.5, v + 0.2) < 1.4 || Math.hypot(u - 1.5, v + 0.2) < 1.4 || (v > -0.2 && v < 3 && Math.abs(u) < 0.4 + (v + 0.2) * 0.3);
      card(-0.46, (u, v) => (club(u - 3.2, v - 4.2) ? (u < 3 && v < 4 ? DK.m : DK.d) : null));
      sep(
        c,
        card(0.46, (u, v) => {
          if (u < 0.8 || v < 0.8 || u > W - 0.8 || v > H - 0.8) return null;
          if (u < 1.6 || v < 1.6 || u > W - 1.6 || v > H - 1.6) return TEAL2.m;
          return Math.round(u + v) % 3 === 0 || Math.round(u - v) % 3 === 0 ? TEAL2.l : TEAL2.m;
        }),
      );
      sep(
        c,
        card(0, (u, v) => (heart(u - W / 2, v - H / 2 + 0.4) ? (u < W / 2 - 1.4 && v < H / 2 - 1.6 ? RC.l : RC.m) : null)),
      );
    });

    // a pass on a lanyard: a navy strap, a steel clip, a white card with a teal band, a photograph, lines and a bar code
    thing('id-card', (c) => {
      along(c, 14, 8.6, 6.4, 2, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 1.2 ? null : v < 0 ? NV.l : NV.m));
      along(c, 15, 8.6, 22.6, 2, (u, v, L) => (u < 0 || u > L || Math.abs(v) > 1.2 ? null : v < 0 ? NV.m : NV.d));
      c.rect(13, 7, 16, 10, ST.l);
      c.row(7, 13, 16, ST.hi);
      c.rect(14, 10, 15, 12, ST.m);
      const card = rbox(4, 11, 25, 26, 1.4);
      each(c, (x, y) => card(x, y) && c.set(x, y, y < 14 ? (y < 12 ? TEAL2.l : TEAL2.m) : x < 5 ? CW.hi : x > 24 || y > 25 ? CW.m : CW.l));
      c.rect(12, 12, 17, 12, TEAL2.dd);
      c.rect(6, 15, 12, 23, MBL.hi);
      upright(c, 9, 20, 23, (y) => 1.4 + (y - 20) * 0.8, () => BLE);
      egg(c, 9, 17.8, 1.8, 2.1, SK);
      c.row(16, 8, 10, STEM.d);
      c.set(7, 17, STEM.d);
      c.row(16, 14, 22, KN.m);
      c.row(18, 14, 20, HEA.m);
      [1, 0, 1, 1, 0, 1, 0, 0, 1, 1].forEach((b, k) => b && c.col(14 + k, 21, 23, DK.m));
    });

    // a teal admission ticket with a star on it, its stub torn off at the dotted line and lying by it
    thing('ticket', (c) => {
      const paint = (S, w, h, stub) =>
        each(c, (x, y) => {
          const q = S(x, y);
          if (!q) return;
          const [u, v] = q,
            nu = stub ? u : w - u;
          if (Math.hypot(nu, v) < 1.6 || Math.hypot(nu, h - v) < 1.6) return;
          if (stub && u < 0.7 && Math.round(v * 1.4) % 2) return;
          let col = v < 0.8 ? TEAL2.hi : v > h - 0.8 ? TEAL2.m : TEAL2.l;
          if (!stub && u > 1.2 && u < w - 1.8 && (Math.abs(v - 1.6) < 0.4 || Math.abs(v - (h - 1.6)) < 0.4)) col = TEAL2.m;
          if (!stub && u > w - 0.9 && Math.round(v * 1.4) % 2 === 0) col = TEAL2.m;
          if (!stub && u > 9.6 && u < w - 2.4 && [3.6, 5.4, 7.2].some((l) => Math.abs(v - l) < 0.4) && Math.round(u * 1.3) % 6) col = TEAL2.dd;
          if (stub && u > 1.4 && u < w - 1.2 && [3.4, 7.2].some((l) => Math.abs(v - l) < 0.4)) col = TEAL2.dd;
          c.set(x, y, col);
        });
      const main = sheet(12.2, 14.4, 19, 10.6, -0.12);
      paint(main, 19, 10.6, false);
      const star = inPoly(starPts(8, 15, 5, 4.5, 2.1, -Math.PI / 2));
      each(c, (x, y) => star(x, y) && c.set(x, y, x + y < 21 ? OR.hi : x + y > 24 ? OR.m : OR.l));
      paint(sheet(23.6, 17.8, 5.4, 10.6, 0.16), 5.4, 10.6, true);
    });

    // a passport in burgundy: a gold seal and two gold lines on its cover, a boarding pass standing out of it
    thing('passport', (c) => {
      const bp = sheet(19.4, 9.6, 7.4, 14, 0.34);
      each(c, (x, y) => {
        const q = bp(x, y);
        if (!q) return;
        const [u, v] = q;
        c.set(x, y, v < 3.2 ? (u < 1 ? OR.l : OR.m) : Math.abs(v - 5.2) < 0.5 && u > 1.4 && u < 6 ? HEA.m : u < 0.8 ? CW.hi : CW.l);
      });
      const S = sheet(13.2, 16.4, 17, 21, 0);
      each(c, (x, y) => {
        const q = S(x, y);
        if (!q) return;
        const [u, v] = q;
        let col = u < 1.2 ? BURG.d : u < 1.9 ? BURG.l : v < 1 ? BURG.l : u > 16.2 || v > 20.2 ? BURG.d : BURG.m;
        const nx = (u - 9.2) / 3.6,
          ny = (v - 10.4) / 3.6;
        if (nx * nx + ny * ny <= 1) col = nx + ny > 0.85 ? GD.d : nx + ny > 0.3 ? GD.m : nx + ny < -0.85 ? GD.hi : GD.l;
        if (Math.abs(v - 4.2) < 0.55 && u > 4.6 && u < 13.8) col = GD.l;
        if (Math.abs(v - 16.8) < 0.55 && u > 6.2 && u < 12.2) col = GD.m;
        c.set(x, y, col);
      });
      sep(c, (x, y) => !!S(x, y));
    });
  }

  return done();
};
