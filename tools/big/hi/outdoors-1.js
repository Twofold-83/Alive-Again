/* Plants & landscape (outdoors), part 1 — drawn afresh at the size each thing has beside a person, not one tile each:
 * the small things stay small (a clover, a sprout, an acorn, a pine cone, a leaf, a rose, a dandelion), a fern spreads
 * over a tile, reeds and kelp stand nearly as high as a person, bamboo three tiles high, a pond is two and a half tiles
 * across, and the land (two mountains, a volcano, a hill, a waterfall, an iceberg) is scenery from three to five tiles
 * across, taller than a person, as a backdrop stands on a stage. Plants: a clump of jointed bamboo canes with fans of
 * narrow leaves, a shoot and fallen leaves; a wild fern of spaced narrow fronds and a young one; reeds with three
 * cattails in a patch of water; a four-leaf clover turned so that it makes no cross; a seedling with its two seed
 * leaves, its first leaf and its husk; a red rose, its bloom curled in a spiral, with thorns and leaves; three daisies;
 * a bush of lavender spikes on grey-green leaves; a dandelion in flower beside its seed clock, seeds drifting off; a
 * pink lotus raised on its stalk above a cupped leaf, with a bud; kelp with floats on a stone. Things found outdoors:
 * an acorn on an oak leaf, a pine cone, a maple leaf (tilted, uneven, in the colours of autumn), a heap of dry leaves,
 * a forked stick with a snapped end, a woven nest with three blue eggs, a hollow stump where wild bees keep their comb
 * and honey runs, a mound of needles and twigs with its doors and its ants, five smooth pebbles, a small sand castle
 * of three bucket towers with a wall, a gate, a moat, a shell and a gull's feather, a dug bed of carrots and lettuces
 * with one carrot pulled and a trowel left in it, a ring of stones round blue water with pads and a white flower. The
 * land: a grey mountain of bare rock with two jagged peaks, ledges and firs at its foot; a snowy mountain that is a
 * different mountain, not the grey one in white (a broad dome and a long shoulder, rock showing on its steep ribs, a
 * glacier down its valley, a forest along its foot); a volcano with a glowing crater, a long river of lava down one
 * flank, a vent with a short flow on the other and smoke lit red from below; a grassy hill with a path winding up it,
 * stones, bushes and one small tree; a waterfall dropping between two mossy crags into a pool; an iceberg with a spire
 * and a shelf afloat in a patch of sea, its foot pale under the water. Each differs from the like things already in
 * the library: the stump hive from the straw skeps and the white box hives, the leaf heap (no rake) from the two
 * raked piles, the stone-ringed blue pond from the dark green lily pond among reeds, the raised lotus from the flat
 * lily pad, the dug bed from the wooden vegetable bed, the small sand castle with a feather from the big one with a
 * red flag, this dandelion from the giant one of dreams, the wild fern from the ferns in pots, the nest with blue eggs
 * from the grey eggs on a rafter. Nothing on them is written or numbered and no mark on them is a plus. Every one was
 * an old 16 x 16 icon: one picture each, its back mirrored by the build. */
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

  /* ---------- outdoors: plants, the ground and the land ---------- */
  const GRS = T('#b4c47c', '#8ea05a', '#6c8044', '#4e6034', '#344228'), // grass
    FRN = T('#9cbc7c', '#6e9658', '#4e7444', '#365434', '#243a26'), // a fern, a deep leaf
    CLV = T('#b0d08c', '#84ae62', '#628e4a', '#466e3a', '#304e2c'), // clover
    SPR = T('#e0eca8', '#b8d07c', '#90b05c', '#6a8a44', '#4a6432'), // a new shoot
    SAGE = T('#b8c4a4', '#93a284', '#728266', '#55634e', '#3a4638'), // grey-green leaves
    LAV = T('#c8b4e0', '#9c84c4', '#7a62a4', '#5a4880', '#3e3258'), // lavender
    ROS = T('#e07a78', '#b83a44', '#922a38', '#6c1e2e', '#481626'), // a red rose
    DYL = T('#f6e8a0', '#e8c858', '#cca23c', '#9c7a2e', '#6c5424'), // a flower's yellow
    FLUF = T('#f4f2ea', '#d8d6cc', '#b4b2aa', '#8a8984', '#64635e'), // a dandelion's seeds
    LOT = T('#f8d4dc', '#e8a4b8', '#cc7c98', '#a05a78', '#743e58'), // lotus pink
    PAD = T('#a4c088', '#78a062', '#56804a', '#3c6038', '#28422a'), // a lily pad
    WAT = T('#a8c8d4', '#7aa2b4', '#567e94', '#3c5c74', '#283e54'), // water
    ACN = T('#e0b878', '#bc8c50', '#966838', '#6c4a2a', '#48301e'), // an acorn
    CUP = T('#b4a07c', '#8c7a5a', '#6a5a42', '#4c3f30', '#322a22'), // an acorn's cup
    BRK = T('#b09a80', '#8a745c', '#6a5644', '#4c3c30', '#322822'), // bark
    CONE = T('#d4a070', '#a8744a', '#7e5234', '#583826', '#3a241a'), // a pine cone
    MAPL = T('#f4b07c', '#dc7444', '#b84a32', '#8a3228', '#5c2020'), // an autumn leaf
    BRN = T('#d0a070', '#a87a4c', '#845a38', '#5e3e28', '#3e281c'), // a dead leaf
    SOIL = T('#8c6c50', '#6c513c', '#54402f', '#3c2e24', '#2a2019'),
    NEST = T('#d4bc8c', '#ae9464', '#8a7048', '#645034', '#443624'), // dry grass and twigs
    EGB = T('#d4eef0', '#a8d4dc', '#80b4c0', '#5c8c9c', '#40687a'), // a blue egg
    HNY = T('#fbe09a', '#ecb85a', '#cc8e38', '#9c6628', '#6a441e'), // honey, wax
    SND = T('#f0e0b4', '#dcc490', '#c0a470', '#9a8054', '#6c5a3c'), // sand
    ICE = T('#f4fbff', '#d4eaf4', '#a8cee0', '#7aa8c4', '#527c9c'),
    SNW = T('#f8f8f8', '#e0e4ec', '#bcc4d4', '#9098b0', '#646c88'), // snow
    RCK = T('#b4b4bc', '#8e8e9a', '#6e6e7c', '#52525e', '#383842'), // grey rock
    WRM = T('#ccbca4', '#a89880', '#867864', '#64584a', '#463e36'), // warm stone
    BLU = T('#b4bcc4', '#8c96a2', '#6c7684', '#4e5664', '#363c48'), // blue-grey stone
    TER = T('#d4a490', '#b07c68', '#8c5c4c', '#664236', '#462c26'), // red stone
    BAS = T('#9c8478', '#76625a', '#584842', '#3e3230', '#2a2222'), // volcanic rock
    LAVA = T('#fff0a0', '#f8c050', '#e8803a', '#c04a2c', '#882a22'),
    SMK = T('#d8d4d0', '#b0aaa8', '#8c8686', '#686264', '#4a4448'), // smoke
    KLP = T('#b4b870', '#8c9450', '#6c743c', '#50582e', '#363c22'), // kelp
    BAM = T('#c4d090', '#9cb060', '#7a9044', '#5a6c34', '#3e4a26'), // bamboo
    CAT = T('#b08060', '#8a5a3c', '#6a402a', '#4c2c1e', '#321e16'); // a cattail's head
  const K0 = C.K;

  /** A thing of the outdoors at its own size: w x h doll pixels drawn res times finer, standing on its foot. With
   * o.after (fine stalks, drifting seeds, drawn after the outline) or o.stay it is not moved down onto its foot: it
   * must be drawn standing on the last row but two. */
  const big = (slug, w, h, res, fn, o = {}) =>
    add(slug, {
      res,
      w: w * res,
      h: h * res,
      line: 2,
      ...(o.outline === false ? { outline: false } : {}),
      f(c) {
        fn(c);
        if (o.after || o.stay) within(c, slug);
        else settle(c, slug);
      },
      after: o.after
        ? (c, view, used) => {
            o.after(c, view, used);
            if (!process.env.HI_CHECK) return;
            let y1 = -1;
            each(c, (x, y) => c.get(x, y) && c.get(x, y) !== K0 && (y1 = Math.max(y1, y)));
            if (y1 !== c.h - 3) console.warn(slug, 'stands on row', y1, 'not', c.h - 3);
          }
        : undefined,
    });
  /** In the rectangle x0..x1, y0..y1 (and test, if given). */
  const inR = (x0, y0, x1, y1, test) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && (!test || test(x, y));
  /** Fill a test with one colour, or (x, y) => colour. */
  const fill = (c, test, col) =>
    each(c, (x, y) => {
      if (!test(x, y)) return;
      const k = typeof col === 'function' ? col(x, y) : col;
      if (k) c.set(x, y, k);
    });
  /** A round disc about cx, cy, r across: col one colour or (d, l, x, y) => colour, l the light on it (-1 to 1). */
  const disc = (c, cx, cy, r, col) =>
    each(c, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > r) return;
      const l = d ? -(x - cx + (y - cy)) / (d * 1.414) : 0;
      const k = typeof col === 'function' ? col(d, l, x, y) : col;
      if (k) c.set(x, y, k);
    });
  /** A straight rod from a to b, w thick, rounded at its ends: lit along the side that faces the upper left. */
  const bar = (c, ax, ay, bx, by, w, p, test) => {
    const L = Math.hypot(bx - ax, by - ay) || 1,
      dx = (bx - ax) / L,
      dy = (by - ay) / L,
      lit = dy > dx ? 1 : -1;
    each(c, (x, y) => {
      if ((test && !test(x, y)) || seg(x, y, ax, ay, bx, by) > w / 2) return;
      const s = ((-(x - ax) * dy + (y - ay) * dx) / Math.max(w / 2, 0.5)) * lit;
      c.set(x, y, w < 2 ? p.m : s > 0.34 ? p.l : s < -0.34 ? p.d : p.m);
    });
  };
  /** Points along a smooth line through pts, each with a half width rf(t) (or rf), t from 0 at the first to 1. */
  const shaped = (pts, rf, n = 8) =>
    smooth(pts, 1, n).map(([x, y], i, a) => [x, y, typeof rf === 'function' ? rf(i / (a.length - 1)) : rf]);
  /** A strap of leaf or stem along [x, y, r] points (r: half its width there), lit along the edge that faces the upper
   * left; vein: a darker line down its middle. p: a palette or (x, y, t) => palette, t from 0 at its first point. */
  const strap = (c, pts, p, vein = false) => {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const [x, y, r] of pts) {
      x0 = Math.min(x0, x - r - 1);
      x1 = Math.max(x1, x + r + 1);
      y0 = Math.min(y0, y - r - 1);
      y1 = Math.max(y1, y + r + 1);
    }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(c.h - 1, Math.ceil(y1)); y++)
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(c.w - 1, Math.ceil(x1)); x++) {
        let best = null;
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay, ar] = pts[i],
            [bx, by, br] = pts[i + 1],
            dx = bx - ax,
            dy = by - ay,
            L2 = dx * dx + dy * dy || 1,
            t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)),
            px = ax + dx * t,
            py = ay + dy * t,
            r = Math.max(0.3, ar + (br - ar) * t),
            d = Math.hypot(x - px, y - py);
          if (d > r + 0.2 || (best && d / r >= best.q)) continue;
          const L = Math.sqrt(L2),
            nx = -dy / L,
            ny = dx / L;
          let s = ((x - px) * nx + (y - py) * ny) / Math.max(r, 0.5);
          if (nx + ny < 0) s = -s;
          best = { q: d / r, s, t: (i + t) / (pts.length - 1) };
        }
        if (!best) continue;
        const q = typeof p === 'function' ? p(x, y, best.t) : p;
        if (q) c.set(x, y, vein && Math.abs(best.s) < 0.3 ? q.d : best.s < -0.3 ? q.l : best.s < 0.5 ? q.m : q.d);
      }
  };
  /** A fine stalk drawn after the outline, over nothing or over the outline only: two pixels wide (its lit side
   * toward the upper left) or one; p a palette or one colour. */
  const stalk = (c, pts, p, w = 2) => {
    const s = smooth(pts, 1, 20),
      put = (x, y, k) => {
        const q = c.get(x, y);
        if (!q || q === K0) c.set(x, y, k);
      };
    let last = null;
    for (let i = 0; i < s.length; i++) {
      const X = Math.round(s[i][0]),
        Y = Math.round(s[i][1]);
      if (last && last[0] === X && last[1] === Y) continue;
      last = [X, Y];
      if (isCol(p)) put(X, Y, p);
      else if (w === 1) put(X, Y, p.m);
      else {
        const j = Math.min(s.length - 1, i + 1),
          k = Math.max(0, i - 1),
          flat = Math.abs(s[j][0] - s[k][0]) > Math.abs(s[j][1] - s[k][1]);
        if (flat) {
          put(X, Y, p.l);
          put(X, Y + 1, p.d);
        } else {
          put(X, Y, p.l);
          put(X + 1, Y, p.d);
        }
      }
    }
  };
  /** A leaf with round lobes along its edges (an oak's): as leaf(), its width waved n times along it. */
  const lobed = (c, x, y, a, len, wid, p, n = 4) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      lit = sa - ca > 0;
    each(c, (px, py) => {
      const dx = px - x,
        dy = py - y,
        u = dx * ca + dy * sa,
        v = -dx * sa + dy * ca;
      if (u < 0 || u > len) return;
      const t = u / len,
        env = Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 0.7,
        lob = 0.55 + 0.45 * Math.abs(Math.cos(t * n * Math.PI + 0.4)),
        half = (wid / 2) * env * lob;
      if (Math.abs(v) > half + 0.25) return;
      c.set(px, py, Math.abs(v) < 0.5 ? p.d : v > 0 === lit ? p.l : p.m);
    });
  };
  /** A petal laid over what is drawn: its shape (inside `within`) in p, lit from the upper left, a rolled rim of p.hi
   * along its top edge and a dark crease of p.dd just above that, where it lies on the flower. */
  const petal = (c, test, p, within0) => {
    const t = (x, y) => test(x, y) && (!within0 || within0(x, y));
    form(c, t, p, -0.25);
    each(c, (x, y) => {
      if (!t(x, y) || t(x, y - 1)) return;
      c.set(x, y, p.hi);
      if (c.get(x, y - 1) && (!within0 || within0(x, y - 1))) c.set(x, y - 1, p.dd);
    });
  };
  /** A flower head of n narrow petals about a domed middle, tipped back by tilt (1: it faces us), turned by a0;
   * pp the petals' palette, pd the middle's. */
  const flower = (c, cx, cy, R, tilt, n, a0, pp, pd, rd = 0.36) => {
    const step0 = (2 * Math.PI) / n;
    each(c, (x, y) => {
      const X = x - cx,
        Y = (y - cy) / tilt,
        r = Math.hypot(X, Y);
      if (r > R + 0.4 || r <= R * rd) return;
      const th = Math.atan2(Y, X) - a0,
        k = Math.round(th / step0),
        f = Math.abs(th / step0 - k), // 0 in the middle of a petal, 0.5 between two
        len = R * (0.84 + 0.16 * (((k * 7 + 11) % 5) / 4));
      if (r > len || (f > 0.34 && r > len - 1.4)) return; // the round tip of each petal
      const lit = -Math.cos(Math.atan2(Y, X) - Math.PI * 1.25);
      c.set(x, y, f > 0.4 ? pp.m : r < R * rd + 1.2 ? pp.m : lit > 0.25 ? pp.hi : lit > -0.55 ? pp.l : pp.m);
    });
    egg(c, cx, cy - 0.2, R * rd + 0.5, R * rd * tilt + 1, pd);
  };

  /** A mountain's face: inside(x, y) its shape; spurs are lines [[x, y], …] that run down from its peaks toward us.
   * Left of a spur the rock faces the light, right of it the shadow, and halfway between two spurs a gully parts the
   * shadowed side of the one from the lit side of the next. tone(x, y, lit, k) gives the colour, k from 0 on a spur's
   * crest to 1 deep in the gully. */
  const faces = (c, inside, spurs, tone, wob = () => 0) => {
    const at = (sp, y) => {
      for (let i = 0; i < sp.length - 1; i++) {
        const [ax, ay] = sp[i],
          [bx, by] = sp[i + 1];
        if (y >= Math.min(ay, by) && y <= Math.max(ay, by)) return by === ay ? ax : ax + ((bx - ax) * (y - ay)) / (by - ay);
      }
      return null;
    };
    each(c, (x, y) => {
      if (!inside(x, y)) return;
      let L = -Infinity,
        R = Infinity;
      for (const sp of spurs) {
        const sx = at(sp, y);
        if (sx === null) continue;
        if (sx <= x && sx > L) L = sx;
        if (sx > x && sx < R) R = sx;
      }
      let lit, k;
      if (L === -Infinity && R === Infinity) [lit, k] = [true, 0.6];
      else if (L === -Infinity) [lit, k] = [true, Math.min(1, (R - x) / 12)];
      else if (R === Infinity) [lit, k] = [false, Math.min(1, (x - L) / 12)];
      else {
        const g = (L + R) / 2 + wob(y, L, R);
        lit = x >= g;
        k = lit ? (R - x) / Math.max(1, R - g) : (x - L) / Math.max(1, g - L);
      }
      const col = tone(x, y, lit, Math.max(0, Math.min(1, k)));
      if (col) c.set(x, y, col);
    });
  };

  /* ---------- a four-leaf clover on its stalk: the leaves tipped back toward us and turned, so that they make no cross ---------- */
  big(
    'clover',
    10,
    10,
    3,
    (c) => {
      const hx = 15,
        hy = 11,
        a0 = 0.42,
        Lf = 9,
        sq = 0.84;
      const at = (k) => {
        const a = a0 + (k * Math.PI) / 2,
          ca = Math.cos(a),
          sa = Math.sin(a),
          side = sa - ca * sq > 0 ? 1 : -1;
        return (x, y) => {
          const X = x - hx,
            Z = (y - hy) / sq,
            u = X * ca + Z * sa,
            v = -X * sa + Z * ca;
          if (u < 0.4) return null;
          const lobe = Math.hypot(u - 0.64 * Lf, Math.abs(v) - 0.21 * Lf) < 0.23 * Lf,
            wedge = u <= 0.66 * Lf && Math.abs(v) <= 0.36 * Lf * (u / (0.66 * Lf));
          return lobe || wedge ? [u, v, side] : null;
        };
      };
      const ord = [0, 1, 2, 3].sort((p, q) => Math.sin(a0 + (p * Math.PI) / 2) - Math.sin(a0 + (q * Math.PI) / 2));
      for (const k of ord) {
        const t = at(k),
          p = Math.sin(a0 + (k * Math.PI) / 2) < -0.3 ? deep(CLV) : CLV;
        each(c, (x, y) => {
          const r = t(x, y);
          if (!r) return;
          const [u, v, side] = r;
          // its middle vein, the half toward the light paler, and the pale band clover leaves carry
          c.set(x, y, Math.abs(v) < 0.6 ? p.d : v * side > 0 ? (u > 0.42 * Lf && u < 0.54 * Lf ? p.hi : p.l) : p.m);
        });
        sep(c, (x, y) => !!t(x, y), CLV.dd);
      }
      c.rect(14, 10, 15, 11, CLV.d);
    },
    { after: (c) => stalk(c, [[15, 12], [15.6, 18], [14.3, 23], [15, 27]], CLV) },
  );

  /* ---------- a seedling: two round seed leaves and the first true one, the husk of its seed still on a tip ---------- */
  big('sprout', 10, 10, 3, (c) => {
    form(c, (x, y) => ov(15, 28, 11.5, 5.5)(x, y) && y <= 27, SOIL, -0.1);
    for (const [x, y] of [[8, 24], [12, 23], [19, 23], [22, 25], [16, 25]]) {
      c.set(x, y, SOIL.l);
      c.set(x + 1, y + 1, SOIL.dd);
    }
    strap(c, shaped([[15, 24.5], [15.8, 20.5], [14.6, 16.5], [15, 13]], 1.15), SPR);
    form(c, rot(ov(10, 11.4, 5.2, 2.6), 10, 11.4, 0.3), SPR, -0.15);
    form(c, rot(ov(20, 10.8, 5.1, 2.5), 20, 10.8, -0.36), SPR, 0);
    for (let x = 7; x <= 13; x++) c.set(x, 11.6 + (x - 10) * 0.3, SPR.d);
    for (let x = 17; x <= 23; x++) c.set(x, 10.9 - (x - 20) * 0.36, SPR.d);
    leaf(c, 15, 12.2, -1.6, 5.4, 2.6, LF);
    dots(c, '24,6 25,6 25,7', ACN.d);
    dots(c, '23,7 24,7', ACN.m);
    c.set(26, 8, ACN.dd);
  });

  /* ---------- one red rose on its stem: two leaves of three, the green cup under the bloom, two thorns ---------- */
  big(
    'rose',
    10,
    12,
    3,
    (c) => {
      for (const [x, y, a, l, w] of [
        [21, 24.5, -0.4, 6, 3.6],
        [19, 25.3, -1.45, 4.6, 3],
        [19, 25.5, 0.65, 4.6, 3],
        [9.5, 20, -2.85, 6, 3.6],
        [11.6, 20.6, -2.25, 4.6, 3],
        [11.6, 20.8, 2.5, 4.6, 3],
      ])
        leaf(c, x, y, a, l, w, FRN);
      leaf(c, 13.6, 13.8, 2.3, 3.6, 1.8, FRN);
      leaf(c, 16.4, 13.8, 0.85, 3.6, 1.8, FRN);
      leaf(c, 15, 14, 1.57, 3, 1.6, FRN);
      // the bloom: a cup of outer petals; its open top, seen a little from above, a spiral of the inner petals rolled
      // round one another; the edges of two outer petals wrapped round its side
      const topF = ov(15, 6.4, 6.1, 3.3),
        body = (x, y) => y >= 6 && y <= 14.5 && Math.abs(x - 15) <= 6.2 - Math.max(0, y - 9.2) * 0.9;
      form(c, (x, y) => body(x, y) || topF(x, y), ROS, 0.1);
      each(c, (x, y) => {
        if (!topF(x, y)) return;
        const X = (x - 15.4) / 6.1,
          Y = (y - 6.2) / 3.3,
          r = Math.hypot(X, Y),
          th = Math.atan2(Y, X),
          f = (((r * 2.5 - th / (2 * Math.PI)) % 1) + 1) % 1;
        c.set(x, y, f < 0.22 ? ROS.dd : f < 0.5 ? (X + Y < 0.2 ? ROS.hi : ROS.l) : r > 0.8 ? ROS.m : ROS.d);
      });
      each(c, (x, y) => topF(x, y) && !topF(x, y + 1) && body(x, y + 1) && c.set(x, y + 1, x < 16 ? ROS.hi : ROS.l));
      for (const [x0, x1, sgn] of [[11.4, 13.6, 1], [19, 16.8, -1]])
        for (let y = 9; y <= 13; y++) {
          const x = Math.round(x0 + ((x1 - x0) * (y - 9)) / 4);
          c.set(x, y, ROS.dd);
          c.set(x - sgn, y, sgn > 0 ? ROS.l : ROS.m);
        }
    },
    {
      after(c) {
        stalk(c, [[15, 14], [15.6, 19], [14.4, 25], [15, 33]], FRN);
        stalk(c, [[15.6, 26.5], [18.3, 25.4], [21, 24.5]], FRN, 1);
        stalk(c, [[14.6, 21.5], [12, 20.6], [9.5, 20]], FRN, 1);
        dots(c, '14,29 13,28', CUP.d);
        dots(c, '17,21 18,20', CUP.d);
      },
    },
  );

  /* ---------- a clump of ox-eye daisies: three heads at three heights, turned three ways, over their leaves ---------- */
  big(
    'daisy',
    12,
    10,
    3,
    (c) => {
      leaf(c, 17, 27, -2.75, 10, 3.4, LF);
      leaf(c, 17.5, 27, -2.3, 8, 3, LF);
      leaf(c, 19, 27, -0.42, 10, 3.4, LF);
      leaf(c, 18.5, 27, -0.85, 8, 3, LF);
      flower(c, 12, 8, 5.6, 0.82, 13, 0.1, CW, DYL);
      flower(c, 27, 11.5, 4.8, 0.55, 12, 0.3, CW, DYL);
      flower(c, 20.5, 15.6, 4, 0.45, 11, 0, CW, DYL);
    },
    {
      after(c) {
        stalk(c, [[17.5, 26], [15.2, 18], [12.6, 11.5]], LF);
        stalk(c, [[18.8, 26], [22.5, 19], [26, 14]], LF);
        stalk(c, [[18.4, 26], [19.3, 21], [20.2, 17.5]], LF);
      },
    },
  );

  /* ---------- a lavender bush: grey-green needles on a woody foot, a fan of purple spikes over it ---------- */
  const lavTop = (x) => 29.5 - 5.5 * Math.sqrt(Math.max(0, 1 - ((x - 21) / 13) ** 2));
  const LAVS = Array.from({ length: 13 }, (_, i) => {
    const bx = 10 + i * 1.85,
      j = ((i * 37) % 7) / 7 - 0.5;
    return [bx, lavTop(bx) + 2.5, 21 + (bx - 21) * 1.62 + j * 2, 3 + Math.abs(bx - 21) * 0.55 + j * 4];
  });
  big(
    'lavender',
    14,
    12,
    3,
    (c) => {
      for (const x of [16, 19.5, 23, 26]) strap(c, shaped([[x, 32.2], [x + (x - 21) * 0.15, 29]], 1), BRK);
      const dome = (x, y) => ov(21, 29.5, 13, 5.5)(x, y) && y <= 31;
      form(c, dome, SAGE, -0.05);
      each(c, (x, y) => dome(x, y) && (x % 2 === 0) && (y + x * 3) % 4 === 0 && c.set(x, y, step(SAGE, c.get(x, y))));
      for (let x = 9; x <= 33; x += 2) leaf(c, x, lavTop(x) + 1.6, -Math.PI / 2 + (x - 21) * 0.07, 3.6, 1.5, SAGE);
    },
    {
      after(c) {
        for (const [bx, by, tx, ty] of LAVS) {
          stalk(c, [[bx, by], [(bx + tx) / 2, (by + ty) / 2 + 2], [tx, ty + 6]], SAGE.m);
          for (let j = 0; j <= 6; j++) {
            const x = Math.round(tx + ((bx - tx) * j) / (by - ty) / 2),
              y = Math.round(ty + j);
            if (j % 2) {
              c.set(x, y, LAV.m);
              c.set(x + 1, y, LAV.d);
            } else {
              c.set(x - 1, y, LAV.l);
              c.set(x, y, LAV.m);
            }
          }
          c.set(Math.round(tx), Math.round(ty) - 1, LAV.hi);
        }
      },
    },
  );

  /* ---------- a dandelion: a rosette of toothed leaves, one yellow flower, one clock of seeds, three seeds blown off ---------- */
  /** A leaf whose teeth point back toward its root (a dandelion's): as leaf(), cut into n teeth. */
  const toothed = (c, x, y, a, len, wid, p, n = 5) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      lit = sa - ca > 0;
    each(c, (px, py) => {
      const dx = px - x,
        dy = py - y,
        u = dx * ca + dy * sa,
        v = -dx * sa + dy * ca;
      if (u < 0 || u > len) return;
      const t = u / len,
        env = Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.6,
        tooth = 0.42 + 0.58 * (1 - ((t * n) % 1)),
        half = (wid / 2) * env * (t > 0.82 ? 1 : tooth);
      if (Math.abs(v) > half + 0.25) return;
      c.set(px, py, Math.abs(v) < 0.5 ? p.d : v > 0 === lit ? p.l : p.m);
    });
  };
  big(
    'dandelion',
    10,
    12,
    3,
    (c) => {
      toothed(c, 15, 32.2, -2.95, 12, 4.4, LF);
      toothed(c, 15, 32.2, -0.2, 12, 4.4, LF);
      toothed(c, 15, 32, -2.5, 9, 3.8, LF, 4);
      toothed(c, 15, 32, -0.62, 9, 3.8, LF, 4);
      leaf(c, 5.8, 25, 2.3, 3.2, 1.6, SPR);
      leaf(c, 10.2, 25, 0.84, 3.2, 1.6, SPR);
      flower(c, 8, 21.4, 4.8, 0.78, 20, 0.15, DYL, deep(DYL), 0.22);
      each(c, (x, y) => {
        const dx = x - 18.5,
          dy = y - 9,
          r = Math.hypot(dx, dy),
          th = Math.atan2(dy, dx);
        if (r > 6 + 0.6 * Math.sin(th * 9) + 0.4 * Math.sin(th * 5 + 1)) return;
        if (th > -1.15 && th < -0.25 && r > 3.4) return; // the seeds already blown from it
        const l = -(dx + dy) / (Math.max(r, 0.5) * 1.414),
          ray = Math.abs((((th * 18) / Math.PI) % 1 + 1) % 1 - 0.5) < 0.18;
        c.set(x, y, r < 2.2 ? (ray ? FLUF.m : FLUF.l) : l > 0.3 ? FLUF.hi : ray ? FLUF.m : l > -0.4 ? FLUF.l : FLUF.m);
      });
    },
    {
      after(c) {
        stalk(c, [[13.5, 32], [11, 27], [8.5, 24]], SPR);
        stalk(c, [[15, 32], [16.6, 22], [18.5, 15]], SPR);
        for (const [x, y] of [[25, 4], [27, 9], [22.5, 2]]) {
          c.set(x, y, FLUF.hi);
          c.set(x + 1, y - 1, FLUF.l);
          c.set(x - 1, y, FLUF.l);
          c.set(x, y + 1, CUP.d);
        }
      },
    },
  );

  /* ---------- an acorn in its scaly cup, on its stalk, an oak leaf behind it ---------- */
  big('acorn', 10, 10, 3, (c) => {
    lobed(c, 14.5, 6, 2.7, 12, 7, LF, 3.5);
    each(c, (x, y) => {
      const v = (y - 17.6) / 8,
        w = 6.6 * (1 - 0.3 * Math.max(0, v)),
        u = (x - 15.2) / w;
      if (u * u + v * v > 1) return;
      c.set(x, y, toneOf(ACN, litAt(u, v) + (Math.abs(u) > 0.45 && x % 3 === 0 ? -0.14 : 0)));
    });
    dots(c, '15,25 15,26', ACN.dd);
    dots(c, '11,16 11,17 11,18 12,15', ACN.hi);
    strap(c, shaped([[15.5, 7.5], [16, 5.5], [17.2, 3.6]], 1.05), BRK);
    each(c, (x, y) => {
      const u = (x - 15.2) / 7.7,
        v = (y - 11.6) / 4.6;
      if (u * u + v * v > 1 || y < 7) return;
      const row = Math.floor((y - 7) / 2),
        off = (row % 2) * 1.5,
        fy = ((y - 7) / 2) % 1,
        fx = ((x + off) / 3) % 1;
      c.set(x, y, toneOf(CUP, litAt(u, v) + (fy < 0.5 ? 0.2 : -0.12) + (fx < 0.34 ? -0.22 : 0)));
    });
    for (let x = 9; x <= 21; x++) if (ov(15.2, 11.6, 7.7, 4.6)(x, 15.6)) c.set(x, 16, ACN.dd);
  });

  /* ---------- a pine cone standing on its foot, its scales in two crossing spirals, the gaps dark under their lips ---------- */
  big('pine-cone', 10, 10, 3, (c) => {
    const cx = 15,
      cy = 15.5,
      rx = 6.8,
      ry = 11,
      tl = -0.18,
      ct = Math.cos(tl),
      st = Math.sin(tl),
      tones = [CONE.hi, CONE.l, CONE.m, CONE.d, CONE.dd];
    each(c, (x, y) => {
      const dx = x - cx,
        dy = y - cy,
        X = dx * ct + dy * st,
        Y = -dx * st + dy * ct,
        v = Y / ry;
      if (Math.abs(v) > 1) return;
      const w = rx * Math.sqrt(1 - v * v) * (1 + 0.28 * v) * (v < -0.55 ? 0.82 + 0.4 * (v + 1) : 1),
        u = X / w;
      if (Math.abs(u) > 1) return;
      const phi = Math.asin(u),
        S = phi * 1.45 + v * 2.9,
        Tt = phi * 1.45 - v * 2.9,
        g = (S - Math.floor(S)) + (1 - (Tt - Math.floor(Tt))),
        L = litAt(u * 0.9, v * 0.7),
        sh = L > 0.7 ? -1 : L > 0.3 ? 0 : 1;
      if (Math.abs(u) > 0.84 && g >= 1.5) return; // the lips of the scales stand out along its edge
      // within a scale: tucked under the one above (dark), its face, its thick lip catching the light, the gap below it
      const i = g < 0.4 ? 3 : g < 1.05 ? 2 : g < 1.5 ? 1 : 4;
      c.set(x, y, tones[i === 4 ? 4 : Math.max(0, Math.min(4, i + sh))]);
    });
  });

  /* ---------- a maple leaf in its autumn: five lobes, each toothed, yellow by the stalk and red at the tips ---------- */
  big('maple-leaf', 10, 10, 3, (c) => {
    const cx = 15.2,
      cy = 13.5,
      up = -Math.PI / 2 + 0.24,
      lobes = [[0, 11.8], [-0.98, 10.6], [0.95, 10.1], [-1.92, 6.6], [1.88, 6.3]],
      off = (th, a) => Math.atan2(Math.sin(th - up - a), Math.cos(th - up - a)),
      rAt = (th) => {
        let r = 4.4;
        for (const [a, L] of lobes) {
          const d = Math.abs(off(th, a));
          r = Math.max(r, L * Math.max(0, 1 - d / 0.6) ** 0.85, 0.74 * L * Math.max(0, 1 - Math.abs(d - 0.3) / 0.12));
        }
        return r + 0.4 * Math.sin(th * 23);
      };
    each(c, (x, y) => {
      const dx = x - cx,
        dy = y - cy,
        r = Math.hypot(dx, dy),
        th = Math.atan2(dy, dx),
        R = rAt(th);
      if (r > R) return;
      let best = lobes[0],
        bd = 9;
      for (const lb of lobes) {
        const d = off(th, lb[0]);
        if (Math.abs(d) < Math.abs(bd)) [best, bd] = [lb, d];
      }
      const n = up + best[0] + (Math.sign(bd) * Math.PI) / 2,
        lit = Math.cos(n + 2.356) > 0,
        t = r / R,
        p = t < 0.32 ? OR : MAPL;
      let col = Math.abs(bd) * r < 0.6 && r > 1.2 ? p.d : lit ? p.l : p.m;
      if (t > 0.86 && !lit) col = p.d;
      if (Math.hypot(x - 18.5, y - 9.5) < 1.3 || Math.hypot(x - 10.5, y - 15) < 1) col = BRN.d;
      c.set(x, y, col);
    });
    strap(c, shaped([[cx + 0.4, cy + 2.5], [cx - 0.6, cy + 7.5], [cx - 2.2, cy + 11.5]], 0.85), BRN);
  });

  /* ---------- a stick from a fallen branch: a side twig, a stub, a knot, the snapped end and one dry leaf ---------- */
  big('stick', 16, 8, 3, (c) => {
    tube(c, shaped([[27, 13.4], [30.5, 9.2], [34.6, 4.6]], (t) => 1.25 - 0.55 * t), BRK);
    tube(c, shaped([[12.5, 16.2], [10.6, 13.6], [9.6, 12]], (t) => 1 - 0.3 * t), BRK);
    tube(c, shaped([[4.5, 17.4], [14, 16.2], [25, 14.2], [35, 12.6], [43.5, 10.6]], (t) => 2.3 - 0.6 * t), BRK);
    each(c, (x, y) => {
      const q = c.get(x, y);
      if (q && [BRK.l, BRK.m].includes(q) && (x * 2 + y * 5) % 9 === 0) c.set(x, y, BRK.d);
    });
    egg(c, 20.5, 14.8, 1.6, 1.3, BRK);
    c.set(20, 14, BRK.dd);
    c.set(21, 15, BRK.dd);
    dots(c, '44,10 45,10 44,11 45,11', WD.l);
    dots(c, '45,9 44,9', WD.m);
    c.set(45, 12, WD.d);
    disc(c, 4.4, 17.4, 2.1, (d) => (d < 0.8 ? WD.d : d < 1.6 ? WD.l : WD.m));
    leaf(c, 35, 4.8, 0.95, 5.2, 3, BRN);
  });

  /* ---------- pebbles off a river bed: five, each its own stone, one crossed by a band of quartz ---------- */
  big('pebbles', 12, 8, 3, (c) => {
    for (const [x, y, rx, ry, p] of [
      [12, 12.5, 7, 5, WRM],
      [23.5, 12, 6, 4.5, BLU],
      [8, 17.8, 4.6, 3.3, TER],
      [18, 17.4, 5.6, 3.9, RCK],
      [27.8, 18, 3.4, 2.6, SND],
    ]) {
      egg(c, x, y, rx, ry, p);
      sep(c, ov(x, y, rx, ry), p.dd);
      if (p === WRM) pores(c, ov(x, y, rx - 0.6, ry - 0.6), WRM, 3, 5, 13);
      if (p === BLU) each(c, (px, py) => ov(x, y, rx - 0.8, ry - 0.8)(px, py) && Math.abs((px - x) * 0.5 + (py - y) - 0.4 + Math.sin(px) * 0.3) < 0.75 && c.set(px, py, px < x ? CW.l : CW.m));
    }
  });

  /* ---------- a cup of a nest, woven of dry grass and twigs, three blue eggs in it and a down feather caught on it ---------- */
  big('bird-nest', 12, 9, 3, (c) => {
    const cx = 18,
      rimY = 11.5,
      outer = ov(cx, rimY, 14, 5.8),
      inner = ov(cx, rimY - 0.3, 11, 3.9),
      body = (x, y) => (y >= rimY && ov(cx, rimY - 1, 14.2, 12)(x, y)) || outer(x, y),
      woven = (x, y) => {
        const u = (x - cx) / 14,
          v = (y - rimY) / 11,
          L = -u * 0.8 - v * 0.6 + (y < rimY + 2 ? 0.4 : 0);
        let i = L > 0.45 ? 1 : L > -0.15 ? 2 : 3;
        if ((x + y * 2) % 6 === 0) i += 1;
        else if ((x * 2 - y + 70) % 7 === 0) i -= 1;
        return [NEST.hi, NEST.l, NEST.m, NEST.d, NEST.dd][Math.max(0, Math.min(4, i))];
      };
    for (const [a, b] of [
      [[6, 10], [2.6, 8]],
      [[30, 12.5], [32.6, 10.8]],
      [[9, 19], [4.6, 20.6]],
      [[27, 19.5], [31, 21.4]],
    ])
      strap(c, shaped([a, b], 0.7), BRK);
    fill(c, body, woven);
    fill(c, inner, (x, y) => (y < rimY ? NEST.dd : NEST.d));
    for (const [x, y] of [[13.4, 10.2], [20.4, 9.8], [16.9, 11.6]]) {
      egg(c, x, y, 3.4, 2.7, EGB);
      sep(c, ov(x, y, 3.4, 2.7), EGB.dd);
    }
    dots(c, '12,9 15,11 20,8 22,10 16,12 18,11', EGB.dd);
    fill(c, (x, y) => outer(x, y) && !inner(x, y) && y >= rimY, woven);
  });

  /* ---------- a clump of bamboo: three jointed canes, a new shoot in its sheaths, sprays of leaves on fine twigs ---------- */
  /** A cane of bamboo from its foot x0, y0 up to its tip x1, y1, r thick at the foot: lit from the left, jointed every
   * gap (a dark ring with a swelling over it and a pale band of bloom under it). */
  const cane = (c, x0, y0, x1, y1, r, p, gap = 11, ph = 0) => {
    const L = Math.hypot(x1 - x0, y1 - y0),
      dx = (x1 - x0) / L,
      dy = (y1 - y0) / L;
    each(c, (x, y) => {
      const px = x - x0,
        py = y - y0,
        u = px * dx + py * dy,
        v = -px * dy + py * dx;
      if (u < 0 || u > L) return;
      const nd = (u + ph) % gap,
        rr = r * (1 - 0.4 * (u / L)) * (u > L - 4 ? (L - u) / 4 + 0.25 : 1) + (nd < 1.4 ? 0.45 : 0);
      if (Math.abs(v) > rr) return;
      const s2 = v / rr;
      let i = s2 < -0.5 ? 1 : s2 < -0.25 ? 0 : s2 < 0.35 ? 2 : s2 < 0.75 ? 3 : 4;
      if (nd < 0.7) i = 4;
      else if (nd < 1.4 || nd > gap - 2) i = Math.max(0, i - 1);
      c.set(x, y, [p.hi, p.l, p.m, p.d, p.dd][i]);
    });
  };
  const BAMBOO_FANS = [
    [[13.6, 21], [10, 16], [1.75, 2.05, 2.35], [11, 10, 8.5]],
    [[30, 12], [30, 8], [1.05, 1.35, 1.7], [9, 11, 10]],
    [[14.6, 45], [7, 42], [1.7, 2.0], [10, 9]],
    [[28.9, 38], [33, 34], [1.2, 1.5, 0.9], [10, 9, 6]],
    [[23.5, 60], [31, 56], [1.3, 1.65], [9, 8]],
    [[13.2, 7], [13, 6], [2.4, 0.75], [8, 8]],
    [[24, 29], [24, 30], [0.6, 2.5, 1.2], [8, 8, 7]],
  ];
  big(
    'bamboo',
    20,
    48,
    2,
    (c) => {
      form(c, (x, y) => ov(20, 95.5, 16, 4)(x, y) && y <= 93, SOIL, -0.1);
      cane(c, 26, 92, 30, 12, 2.3, deep(BAM), 12, 3);
      cane(c, 17, 92, 13, 3, 2.9, BAM, 12, 0);
      cane(c, 22, 92, 24, 28, 2.7, BAM, 11, 5);
      strap(c, shaped([[9.5, 90.6], [9, 85], [8.2, 79]], (t) => 2.4 * (1 - t) + 0.3), BRN);
      for (const y of [82, 85, 88, 91]) for (let x = 6; x <= 12; x++) if (c.get(x, y)) c.set(x, y, BRN.dd);
      c.set(8, 79, SPR.m);
      c.set(8, 80, SPR.d);
      for (const [, base, angs, lens] of BAMBOO_FANS) angs.forEach((a, i) => leaf(c, base[0], base[1], a, lens[i] + 1.5, 2.3, FRN));
      leaf(c, 7, 92.2, -0.1, 6, 1.6, BRN);
      leaf(c, 31, 92.2, 0.12, 6, 1.6, BRN);
    },
    {
      after(c) {
        for (const [from, base] of BAMBOO_FANS) if (Math.hypot(from[0] - base[0], from[1] - base[1]) > 2) stalk(c, [from, [(from[0] + base[0]) / 2, (from[1] + base[1]) / 2 - 0.6], base], BAM.d);
      },
    },
  );

  /* ---------- a fern in the wild: fronds arching out from its crown, the far ones darker, a young one still curled ---------- */
  /** A frond along a bent line a, b, d: its stem and, on both sides, leaflets that grow longer toward its middle. */
  const frond = (c, a, b, d, len0, p, n = 22) => {
    const pts = bez(a, b, d, n);
    for (let i = 2; i < n; i += 2) {
      const t = i / n,
        [x, y] = pts[i],
        [x2, y2] = pts[i + 1],
        [x1, y1] = pts[i - 1],
        ang = Math.atan2(y2 - y1, x2 - x1),
        L = len0 * Math.sin(Math.PI * Math.min(1, t * 1.08)) ** 0.8 * (1 - 0.35 * t);
      if (L < 1.2) continue;
      for (const sd of [-1, 1]) leaf(c, x, y, ang + sd * 1.15, L, Math.max(1.4, L * 0.34), p);
    }
    for (let i = 0; i <= n; i++) c.set(pts[i][0], pts[i][1], p.d);
  };
  big('fern', 20, 14, 3, (c) => {
    const back = deep(FRN);
    frond(c, [30, 38], [17, 8], [6, 16], 6.5, back, 30);
    frond(c, [30, 38], [43, 8], [54, 17], 6.5, back, 30);
    frond(c, [30, 38], [14, 24], [6, 34], 5.5, FRN, 26);
    frond(c, [30, 38], [46, 23], [54, 34], 5.5, FRN, 26);
    frond(c, [30, 38], [24, 14], [16, 5], 6.5, FRN, 30);
    frond(c, [30, 38], [37, 14], [45, 5], 6.5, FRN, 30);
    frond(c, [30, 38], [31, 27], [34, 21], 2.6, SPR, 12);
    strap(c, shaped([[34, 21], [35.6, 19.6], [35.2, 18], [33.8, 18.6]], 1), SPR);
  });

  /* ---------- reeds at the edge of a pond: long leaves, some bent over, three brown velvet heads on their stalks ---------- */
  big(
    'reeds',
    14,
    30,
    3,
    (c) => {
      fill(c, (x, y) => ov(21, 86.5, 18.5, 2.6)(x, y) && y <= 87, (x, y) => (y < 86 ? WAT.l : (x + y) % 5 ? WAT.m : WAT.d));
      for (const [pts, r, back] of [
        [[[16, 85], [11, 70], [6, 63]], 1.4, true],
        [[[24, 85], [27, 62], [32, 47], [36, 43]], 1.6, true],
        [[[17, 85], [15, 60], [12, 42], [7, 34]], 1.7, false],
        [[[20, 85], [20, 55], [22, 30], [24, 18]], 1.8, false],
        [[[19, 85], [18, 66], [17, 52]], 1.5, false],
        [[[23, 85], [25, 70], [29, 61], [34, 58]], 1.5, false],
      ])
        strap(c, shaped(pts, (t) => r * (1 - t) + 0.35), back ? deep(GRS) : GRS, true);
      for (const [x, y0, y1] of [[17, 19, 31], [26, 28, 38], [13.5, 47, 56]]) {
        tube(c, rod([x, y0, 2.4], [x, y1, 2.4], 10), CAT);
        each(c, (px, py) => Math.abs(px - x) < 2 && py > y0 && py < y1 && (px * 3 + py * 5) % 7 === 0 && c.set(px, py, CAT.l));
      }
    },
    {
      after(c) {
        stalk(c, [[19, 85], [18, 55], [17, 32]], GRS);
        stalk(c, [[22, 85], [24, 60], [26, 39]], GRS);
        stalk(c, [[20, 85], [16, 70], [13.5, 57]], GRS);
        for (const [x, y0] of [[17, 19], [26, 28], [13.5, 47]]) for (let y = y0 - 8; y < y0 - 1; y++) c.set(Math.round(x), y, CAT.d);
      },
    },
  );

  /* ---------- kelp: its holdfast gripping a stone, three wavy fronds with ruffled edges, the floats that hold them up ---------- */
  const wave = (x0, y0, x1, y1, amp, k, ph) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return [x0 + (x1 - x0) * t + Math.sin(t * k + ph) * amp * t, y0 + (y1 - y0) * t];
    });
  big('seaweed', 14, 26, 3, (c) => {
    lumps(c, [[21, 71.5, 10, 4.5], [13, 73, 5.5, 3]], BLU);
    // each frond: a thin stem from the holdfast, a round float, then a long flat blade, its edges ruffled
    for (const [x0, xf, yf, x1, y1, amp, k, ph, w, p] of [
      [18, 12, 50, 6, 18, 2.5, 6, 0, 2.6, deep(KLP)],
      [23, 27, 46, 34, 10, 3, 7, 1, 3, KLP],
      [20, 17.5, 42, 14, 4, 3, 6.5, 2, 3.2, KLP],
    ]) {
      strap(c, shaped([[x0, 67.5], [(x0 + xf) / 2, (67.5 + yf) / 2], [xf, yf + 2]], 0.9), p);
      const blade = wave(xf, yf - 1, x1, y1, amp, k, ph);
      strap(c, shaped(blade, (t) => (0.8 + w * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) ** 0.7) * (0.8 + 0.2 * Math.sin(t * 60))), p, true);
      egg(c, xf, yf + 1.5, 2.1, 2.4, pale(p));
    }
    for (const [a, b] of [
      [[19, 67.5], [13.5, 70.5]],
      [[20, 67.5], [26, 69.6]],
      [[19.5, 67.5], [20.4, 71]],
    ])
      strap(c, shaped([a, b], 0.9), deep(KLP));
  });

  /* ---------- a water lily (a lotus) standing out of still water: its great round leaf, the open flower, one bud ---------- */
  big(
    'lotus-flower',
    14,
    14,
    3,
    (c) => {
      fill(c, (x, y) => ov(21, 38, 18.5, 3.2)(x, y) && y <= 39, (x, y) => (Math.abs(y - 36) < 0.5 && x % 6 < 3 ? WAT.hi : y < 37 ? WAT.l : WAT.m));
      each(c, (x, y) => {
        const dx = (x - 11) / 8.5,
          dy = (y - 23.5) / 4.2,
          r = Math.hypot(dx, dy),
          th = Math.atan2(dy, dx);
        if (r > 1 + 0.06 * Math.sin(th * 7)) return;
        const vein = Math.abs((((th * 7) / Math.PI) % 1 + 1) % 1 - 0.5) > 0.4 && r > 0.25;
        c.set(x, y, r > 0.8 ? (dy < 0 ? PAD.hi : PAD.d) : vein ? PAD.l : dy < 0 ? PAD.m : PAD.d);
      });
      for (const [a, l, w] of [[-1.57, 10, 4.4], [-2.2, 9.4, 4.2], [-0.94, 9.4, 4.2]]) leaf(c, 24, 19.5, a, l, w, deep(LOT));
      for (const [a, l, w] of [[-2.75, 7.6, 4], [-0.4, 7.6, 4]]) leaf(c, 24, 19.5, a, l, w, LOT);
      egg(c, 24, 14.6, 2.8, 1.7, DYL);
      for (const [a, l, w] of [[-2.15, 7.4, 4.4], [-1.0, 7.4, 4.4]]) leaf(c, 24, 19.5, a, l, w, LOT);
      leaf(c, 34, 30.5, -1.5, 9.5, 4.8, LOT);
      leaf(c, 34, 30.5, -1.95, 4, 2.4, PAD);
      leaf(c, 34, 30.5, -1.15, 4, 2.4, PAD);
    },
    {
      after(c) {
        stalk(c, [[24, 37], [24.4, 28], [24, 20]], PAD);
        stalk(c, [[33.6, 37], [34, 33], [34, 31]], PAD);
        stalk(c, [[12, 37], [11.8, 31], [11.5, 27]], PAD);
      },
    },
  );

  /* ---------- a heap of fallen leaves, raked together: oak, beech and maple, red, orange, brown and yellow, two blown off ---------- */
  big('leaf-pile', 22, 10, 3, (c) => {
    const heap = (x, y) => ov(32, 28.5, 25, 15.5)(x, y) && y <= 27;
    form(c, heap, deep(BRN), 0.1);
    const r = rng(77),
      list = [];
    for (let i = 0; i < 400 && list.length < 95; i++) {
      const x = 10 + r() * 44,
        y = 13 + r() * 14;
      if (!heap(x, y + 1)) continue;
      list.push([x, y, r() * 6.28, 4 + r() * 3, 2.4 + r() * 1.4, [MAPL, OR, BRN, BRN, DYL, MAPL, BRN][Math.floor(r() * 7)]]);
    }
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, a, l, w, p] of list) leaf(c, x, y, a, l, w, y > 23 || x > 48 ? deep(p) : p);
    leaf(c, 3.5, 26.6, -0.15, 6, 2.6, MAPL);
    leaf(c, 56.5, 26.6, 0.12, 6, 2.8, BRN);
  });

  /* ---------- an ant mound: earth heaped with pine needles and bits of twig, its doors, ants on it and a file going off ---------- */
  const ANT = [hex('#4a2420'), hex('#2c1618')];
  big(
    'anthill',
    20,
    11,
    3,
    (c) => {
      const top = (x) => 30 - 17 * (1 - Math.min(1, Math.abs(x - 30) / 26) ** 1.7),
        mound = (x, y) => y >= top(x) && y <= 30 && Math.abs(x - 30) < 26;
      form(c, mound, SOIL, -0.05);
      const r = rng(31);
      for (let i = 0; i < 300; i++) {
        const x = 6 + r() * 48,
          y = 12 + r() * 18;
        if (!mound(x, y)) continue;
        const a = r() * Math.PI,
          len = 2 + Math.floor(r() * 2),
          q = r(),
          col = q < 0.4 ? BRN.l : q < 0.6 ? CONE.m : q < 0.8 ? SOIL.dd : BRN.m;
        for (let k = 0; k < len; k++) {
          const px = x + Math.cos(a) * k,
            py = y + Math.sin(a) * k;
          if (mound(px, py)) c.set(px, py, col);
        }
      }
      strap(c, shaped([[18, 22], [24, 20]], 0.6), BRK);
      strap(c, shaped([[36, 17], [41, 21]], 0.6), BRK);
      for (const [x, y] of [[28, 16], [38, 23], [19, 25]]) {
        c.rect(x, y, x + 3, y + 1, SOIL.dd);
        c.row(y - 1, x, x + 3, SOIL.l);
      }
    },
    {
      after(c) {
        for (const [x, y] of [[25, 14], [33, 19], [41, 22], [29, 23], [15, 25], [45, 27], [50, 30], [54, 30]]) {
          c.set(x, y, ANT[0]);
          c.set(x + 1, y, ANT[1]);
          c.set(x + 2, y, ANT[0]);
        }
      },
    },
  );

  /* ---------- a beehive of wild bees in a hollow stump: its combs in the split side, honey running down, bees about it ---------- */
  big(
    'beehive',
    14,
    16,
    3,
    (c) => {
      for (const [a, b] of [
        [[12, 40], [5, 44.4]],
        [[30, 40], [37, 44.4]],
        [[17, 42], [13, 44.4]],
        [[25, 42], [28.5, 44.4]],
      ])
        strap(c, shaped([a, b], (t) => 2.2 * (1 - t) + 0.6), BRK);
      upright(c, 21, 11, 44, (y) => 11 + (y > 37 ? (y - 37) * 0.5 : 0), BRK);
      each(c, (x, y) => {
        const q = c.get(x, y);
        if (q && y > 12 && Math.abs(x - 21) < 11 && (x * 7 + Math.floor(y / 4) * 3) % 5 === 0) c.set(x, y, step(BRK, q));
      });
      fill(c, ov(21, 11, 11, 3.2), (x, y) => (ov(21, 11.2, 7.5, 2.1)(x, y) ? (y < 11 ? BRK.dd : SOIL.dd) : y < 10 ? WD.l : WD.m));
      for (const [x, y] of [[12, 12], [13, 13], [14, 12], [29, 14], [30, 15]]) c.set(x, y, GRS.m);
      const cleft = (x, y) => {
        const v = (y - 26) / 9;
        return Math.abs(v) < 1 && Math.abs(x - 22) < 4.6 * Math.sqrt(1 - v * v);
      };
      each(c, (x, y) => {
        if (!cleft(x, y)) return;
        const row = Math.floor(y / 2.6),
          off = (row % 2) * 1.5,
          fx = (((x + off) / 3) % 1 + 1) % 1,
          fy = (y / 2.6) % 1,
          h = (row * 7 + Math.floor((x + off) / 3) * 13) % 5;
        c.set(x, y, fx < 0.34 || fy < 0.36 ? HNY.d : h === 0 ? HNY.dd : h < 3 ? HNY.l : HNY.m);
      });
      each(c, (x, y) => {
        if (!cleft(x, y) && (cleft(x + 1, y) || cleft(x - 1, y) || cleft(x, y + 1) || cleft(x, y - 1))) c.set(x, y, x < 22 ? BRK.hi : BRK.dd);
      });
      for (const [x, y0, y1] of [[20, 35, 39], [24, 34, 37]]) {
        for (let y = y0; y <= y1; y++) {
          c.set(x, y, HNY.l);
          c.set(x + 1, y, HNY.m);
        }
        c.row(y1 + 1, x, x + 1, HNY.d);
      }
    },
    {
      after(c) {
        for (const [x, y] of [[6, 20], [35, 16], [30, 5], [12, 5], [37, 28], [7, 31]]) {
          c.set(x, y, HNY.l);
          c.set(x + 1, y, DK.m);
          c.set(x, y - 1, CW.hi);
        }
      },
    },
  );

  /* ---------- a vegetable patch: a dug bed, a row of carrots, a row of lettuces, a carrot pulled and a trowel left in ---------- */
  big('vegetable-patch', 26, 11, 3, (c) => {
    // dug earth: a low bed, two ridges heaped along it, crumbs on them
    const bed = (x, y) => ov(39, 24, 36, 7)(x, y) && y <= 30;
    form(c, bed, deep(SOIL), 0);
    form(c, ov(39, 20.6, 33, 2.8), SOIL, -0.2);
    form(c, ov(39.5, 26.2, 34.5, 3), SOIL, -0.2);
    const rr = rng(5);
    each(c, (x, y) => bed(x, y) && rr() < 0.07 && c.set(x, y, SOIL.hi));
    each(c, (x, y) => bed(x, y) && rr() < 0.05 && c.set(x, y, SOIL.dd));
    bar(c, 68, 10, 69.6, 15.5, 2, WD);
    poly(c, [[67.5, 15.5], [71.5, 15.5], [70.6, 20.5], [69.4, 22]], (x) => (x < 69.5 ? ST.l : ST.d));
    // carrot tops: a few feathery fronds each, splayed and of uneven height, little leaflets off their sides
    const rt = rng(11);
    for (let i = 0; i < 7; i++) {
      const x = 11 + i * 7.5,
        hgt = 6.4 + rt() * 2.2,
        n = 3 + (i % 2);
      for (let j = 0; j < n; j++) {
        const a = -1.57 + (j - (n - 1) / 2) * 0.52 + (rt() - 0.5) * 0.24,
          len = hgt - Math.abs(a + 1.57) * 1.3,
          ca = Math.cos(a),
          sa = Math.sin(a);
        leaf(c, x, 19.5, a, len, 1.3, CLV);
        for (const [t, sd] of [[0.4, 1], [0.58, -1], [0.76, 1], [0.9, -1]]) {
          const px = x + ca * len * t,
            py = 19.5 + sa * len * t;
          c.set(Math.round(px - sa * sd * 1.4), Math.round(py + ca * sd * 1.4), sd > 0 ? CLV.m : CLV.l);
        }
      }
      c.row(20, Math.round(x) - 1, Math.round(x) + 1, OR.m);
      c.set(Math.round(x) - 1, 20, OR.l);
    }
    for (const x of [19, 36, 53]) {
      egg(c, x, 25.4, 6.4, 3.6, deep(LT));
      egg(c, x - 0.4, 24.2, 4.2, 2.8, LT);
      for (const dx of [-2, 1]) c.set(x + dx, 24 + (dx > 0 ? 1 : 0), LT.d);
    }
    strap(c, shaped([[61.5, 27], [66, 28], [72, 29.2]], (t) => 1.9 * (1 - t) + 0.35), OR);
    for (const xx of [64, 67]) c.set(xx, 27.6, OR.d);
    leaf(c, 61, 26.6, -2.6, 6, 2.2, CLV);
    leaf(c, 61, 26.6, -2.05, 5.5, 2, CLV);
  });

  /* ---------- a sand castle turned out of a bucket: three towers, a wall, a gate, a moat dug round, a shell and a feather ---------- */
  big('sand-castle', 18, 14, 3, (c) => {
    const heap = ov(27, 39.5, 24, 6);
    form(c, (x, y) => heap(x, y) && y <= 39, SND, 0.1);
    each(c, (x, y) => {
      const d = Math.abs(Math.hypot((x - 27) / 21, (y - 31) / 7.5) - 1);
      if (y > 34 && y <= 39 && d < 0.06 && heap(x, y)) c.set(x, y, y > 36 ? WAT.m : SND.d);
    });
    const tower = (cx, y0, y1, w0, w1) => {
      upright(c, cx, y0, y1, (y) => w1 + ((w0 - w1) * (y - y0)) / (y1 - y0), SND);
      const xa = Math.round(cx - w1);
      for (let x = xa; x <= cx + w1; x++)
        if ((x - xa) % 4 >= 2 && x > xa && x < cx + w1 - 1) {
          c.clear(x, y0);
          c.clear(x, y0 + 1);
        }
      for (const yy of [y0 + Math.round((y1 - y0) * 0.38), y0 + Math.round((y1 - y0) * 0.72)])
        for (let x = 0; x < c.w; x++) {
          const q = c.get(x, yy);
          if (q && Math.abs(x - cx) <= w1 + ((w0 - w1) * (yy - y0)) / (y1 - y0)) {
            c.set(x, yy, step(SND, q));
            c.set(x, yy + 1, step(SND, c.get(x, yy + 1), -1));
          }
        }
    };
    upright(c, 27, 26, 35, () => 15, SND);
    for (let x = 13; x <= 41; x++) if ((x - 13) % 4 >= 2) c.clear(x, 26);
    tower(11, 21, 35, 5.8, 4.6);
    tower(43, 21, 35, 5.8, 4.6);
    tower(27, 11, 35, 7.8, 6);
    fill(c, (x, y) => (y >= 30 && y <= 35 && Math.abs(x - 27) <= 2.2) || Math.hypot((x - 27) / 2.2, (y - 30) / 2) <= 1, (x, y) => (y > 33 ? SND.d : SND.dd));
    pores(c, heap, SND, 3, 7, 17);
    egg(c, 8.5, 36.8, 2.4, 1.6, PK);
    dots(c, '8,36 9,37 10,37', PK.dd);
    // a gull's feather stuck in its top: curved, its vane ragged, its quill showing below
    strap(c, shaped([[28.6, 10.6], [29.4, 7.6], [31.4, 4.6], [33.6, 3]], (t) => (t < 0.18 ? 0.5 : 1.5 * Math.sin(Math.PI * Math.min(1, (t - 0.1) * 1.1)) * (0.75 + 0.25 * ((t * 9) % 1)) + 0.3)), FLUF);
    for (const [x, y] of [[28, 11], [29, 10], [29, 9], [29, 8], [30, 7], [31, 6], [32, 5]]) c.set(x, y, FLUF.d);
    dots(c, '33,3 34,3', FLUF.m);
  });

  /* ---------- a lily pond ringed with stones: still water, three pads, one white flower, grass between the stones ---------- */
  big('pond', 40, 12, 2, (c) => {
    const cx = 40,
      cy = 12.5;
    fill(c, ov(cx, cy, 32, 5.6), (x, y) => {
      const v = (y - cy) / 5.6;
      return v < -0.55 ? WAT.l : Math.abs(v + 0.1) < 0.14 && x % 9 < 5 ? WAT.hi : v < 0.2 ? WAT.m : WAT.d;
    });
    const stones = (front) => {
      for (let i = 0; i < 22; i++) {
        const t = (i / 22) * 2 * Math.PI + 0.13,
          x = cx + Math.cos(t) * 33.4,
          y = cy + Math.sin(t) * 6.6;
        if (Math.sin(t) > 0 !== front) continue;
        const rx = 3 + ((i * 5) % 3) * 0.6 + (front ? 0.6 : 0),
          ry = 1.8 + ((i * 3) % 2) * 0.5 + (front ? 0.6 : 0),
          p = [RCK, WRM, BLU][i % 3];
        egg(c, x, y, rx, ry, p);
        sep(c, ov(x, y, rx, ry), p.dd);
      }
    };
    stones(false);
    for (const [x, y] of [[18, 7], [52, 6], [66, 8.5]])
      for (const a of [-2.1, -1.6, -1.15]) strap(c, shaped([[x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], (t) => 0.8 * (1 - t) + 0.3), GRS);
    for (const [x, y, rx] of [[26, 12.5, 4.6], [47, 11.2, 4], [57, 14.6, 3.6]])
      fill(c, (px, py) => ov(x, y, rx, rx * 0.38)(px, py) && !(px > x && Math.abs(py - y) < (px - x) * 0.45), (px, py) => (py < y ? PAD.l : PAD.m));
    flower(c, 46.5, 10.2, 2.6, 0.6, 8, 0.2, CW, DYL, 0.35);
    stones(true);
  });

  /* ---------- the land: two mountains, a volcano, a hill, a waterfall and an iceberg, each a piece of scenery ---------- */
  /** A number from 0 to 1 for a pixel, the same every time. */
  const hsh = (x, y, s = 0) => {
    let n = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  /** Smooth noise from 0 to 1, the same every time: cells s pixels across, blended between their corners. */
  const vnoise = (seed) => (x, y, s) => {
    const fx = x / s,
      fy = y / s,
      i = Math.floor(fx),
      j = Math.floor(fy),
      u = fx - i,
      v = fy - j,
      a = hsh(i, j, seed),
      b = hsh(i + 1, j, seed),
      d = hsh(i, j + 1, seed),
      e = hsh(i + 1, j + 1, seed),
      su = u * u * (3 - 2 * u),
      sv = v * v * (3 - 2 * v);
    return a + (b - a) * su + (d - a) * sv + (a - b - d + e) * su * sv;
  };
  /** A ridge against the sky through [x, y] corners, each stretch broken again and again by up to rough of its length
   * (the same every time). Gives the height of the ridge at x (Infinity off its ends). */
  const ridgeLine = (pts, rough, seed) => {
    const r = rng(seed);
    let a = pts.map(([x, y]) => [x, y]);
    for (let pass = 0; pass < 4; pass++) {
      const o = [a[0]];
      for (let i = 1; i < a.length; i++) {
        const [ax, ay] = a[i - 1],
          [bx, by] = a[i],
          L = bx - ax;
        if (L > 3) o.push([(ax + bx) / 2, (ay + by) / 2 + (r() - 0.5) * L * rough]);
        o.push(a[i]);
      }
      a = o;
    }
    return (x) => {
      if (x < a[0][0] || x > a[a.length - 1][0]) return Infinity;
      for (let i = 1; i < a.length; i++)
        if (x <= a[i][0]) {
          const [ax, ay] = a[i - 1],
            [bx, by] = a[i];
          return ay + ((by - ay) * (x - ax)) / Math.max(1e-6, bx - ax);
        }
      return Infinity;
    };
  };
  /** Where a line of [x, y] points (running down) crosses the row y, or null. */
  const xAt = (sp, y) => {
    for (let i = 0; i < sp.length - 1; i++) {
      const [ax, ay] = sp[i],
        [bx, by] = sp[i + 1];
      if (y >= ay && y <= by) return by === ay ? ax : ax + ((bx - ax) * (y - ay)) / (by - ay);
    }
    return null;
  };
  /** How far ridges running down a slope toward us stand out at x, y: [line, height, half width] each, rising out of
   * the slope below its top, the line wavering by wob(i, y). */
  const ridgesAt = (list, x, y, wob) => {
    let z = 0;
    list.forEach(([sp, a, w], i) => {
      const sx = xAt(sp, y);
      if (sx === null) return;
      const d = Math.abs(x - sx - (wob ? wob(i, y) : 0)) / w;
      if (d < 1) z += a * (1 - d) ** 1.5 * Math.min(1, (y - sp[0][1]) / 7);
    });
    return z;
  };
  /** Land seen from in front, shaded by its relief: z(x, y) is how far each point stands out toward us. The land leans
   * back by tilt as it climbs, and the light falls from the upper left; tone(x, y, l, gx, gy) gives the colour for the
   * light l there (about 0.2 to 1) and its slopes gx (across) and gy (down). */
  const relief = (c, inside, z, tone, tilt = 0.6) =>
    each(c, (x, y) => {
      if (!inside(x, y)) return;
      const gx = (z(x + 1, y) - z(x - 1, y)) / 2,
        gy = (z(x, y + 1) - z(x, y - 1)) / 2,
        n = Math.hypot(gx, gy + tilt, 1),
        l = (-gx * LIGHT[0] - (gy + tilt) * LIGHT[1] + LIGHT[2]) / n,
        col = tone(x, y, l, gx, gy);
      if (col) c.set(x, y, col);
    });
  /** A little order in the shading: from -0.5 to 0.5 by turns, so that two tones meet in a checker. */
  const dith = (x, y) => [[-0.375, 0.125], [0.375, -0.125]][y & 1][x & 1];
  /** A fir standing on x, y (the foot of its trunk), h tall: drooping tiers of boughs, lit on the left. p its green;
   * snow: a palette whose light tones lie along the top of each tier. */
  const fir = (c, x, y, h, p, snow) => {
    const tiers = Math.max(2, Math.round(h / 4.2)),
      y0 = y - h;
    for (let yy = Math.round(y0); yy <= y - 2; yy++) {
      const t = (yy - y0) / (h - 2),
        k = (t * tiers) % 1,
        half = 0.5 + t * h * 0.23 * (0.5 + 0.5 * k);
      for (let xx = Math.round(x - half); xx <= Math.round(x + half); xx++) {
        const u = (xx - x) / Math.max(1, half);
        let col = k > 0.78 && u > -0.3 ? p.dd : u < -0.3 ? p.m : u < 0.35 ? p.d : p.dd;
        if (snow && k < 0.15 && u < -0.45 && t > 0.15 && t < 0.75 && hsh(xx, yy, 2) < 0.7) col = u < -0.7 ? snow.hi : snow.l;
        c.set(xx, yy, col);
      }
    }
    c.set(Math.round(x), y - 1, BRK.dd);
    c.set(Math.round(x), y, BRK.dd);
  };

  /* ---------- a grey mountain: two jagged peaks of bare rock, ridges running down toward us, beds of rock in ledges,
     firs at its foot ---------- */
  big('mountain', 72, 44, 2, (c) => {
    const vn = vnoise(3),
      top = ridgeLine(
        [
          [2, 85], [8, 78], [14, 72], [20, 69], [26, 63], [31, 59], [34, 58], [38, 52], [42, 47], [45, 44], [48, 38],
          [51, 33], [53, 29], [55, 25], [56, 21], [58, 17], [59, 13], [61, 10], [62, 6], [64, 5], [65, 7], [66, 10],
          [68, 11], [70, 15], [72, 18], [74, 20], [76, 22], [78, 21], [80, 24], [83, 28], [86, 31], [88, 30], [90, 27],
          [91, 25], [93, 24], [94, 22], [96, 21], [97, 19], [99, 20], [100, 19], [102, 22], [104, 23], [106, 27],
          [108, 31], [110, 36], [113, 41], [116, 46], [120, 52], [124, 58], [128, 63], [132, 68], [136, 74], [140, 80],
          [141, 85],
        ],
        0.45,
        7,
      ),
      inside = (x, y) => y <= 85 && y + 0.5 >= top(x),
      spurs = [
        [[[64, 5], [60, 20], [57, 36], [53, 52], [50, 68], [47, 92]], 8, 12],
        [[[66, 9], [69, 24], [72, 42], [75, 60], [79, 92]], 7, 11],
        [[[45, 44], [40, 58], [35, 72], [31, 92]], 6, 10],
        [[[97, 19], [95, 34], [97, 52], [101, 70], [105, 92]], 7, 11],
        [[[113, 41], [118, 60], [125, 92]], 5, 10],
        [[[26, 63], [22, 74], [18, 92]], 4, 8],
        [[[86, 31], [85, 50], [88, 92]], 3, 7],
      ],
      smoothstep = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a))) ** 2 * (3 - 2 * Math.max(0, Math.min(1, (v - a) / (b - a)))),
      z = (x, y) =>
        Math.max(-Math.abs(x - 64) * 0.42, -Math.abs(x - 97) * 0.42 - 4) +
        ridgesAt(spurs, x, y, (i, yy) => (vn(i * 40, yy, 6) - 0.5) * 5) +
        3 * vn(x, y, 9) +
        1.5 * vn(x, y, 4.5) +
        0.8 * vn(x, y, 2.2) +
        // the rock lies in beds that dip a little to the right: a ledge every few rows, here and there
        1.1 * (((y - x * 0.16 + 400) / 7) % 1) * smoothstep(0.45, 0.65, vn(x + 300, y, 9)),
      A = [RCK.hi, RCK.l, RCK.m, RCK.d, RCK.dd];
    relief(c, inside, z, (x, y, l) => {
      const v = l - Math.max(0, y - 58) * 0.004 + dith(x, y) * 0.05;
      return A[v > 0.95 ? 0 : v > 0.84 ? 1 : v > 0.67 ? 2 : v > 0.47 ? 3 : 4];
    });
    for (const [x, h] of [[9, 10], [15, 14], [22, 9], [43, 12], [50, 16], [57, 10], [86, 11], [92, 15], [99, 10], [118, 12], [125, 16], [132, 10]])
      fir(c, x, 85, h, FRN);
  });

  /* ---------- a snowy mountain: a broad white dome and a long shoulder, rock showing on its steep ribs, a glacier down
     its valley, the snow giving out into bare rock low down, and a forest of firs along its foot ---------- */
  big('snowy-mountain', 76, 48, 2, (c) => {
    const vn = vnoise(11),
      top = ridgeLine(
        [
          [2, 93], [8, 86], [14, 80], [20, 74], [26, 68], [32, 60], [37, 52], [41, 44], [45, 36], [48, 30], [51, 24],
          [54, 19], [57, 15], [61, 12], [65, 10], [69, 9], [73, 9], [77, 10], [81, 12], [85, 15], [89, 19], [93, 22],
          [98, 25], [103, 27], [108, 28], [113, 30], [116, 30], [118, 27], [120, 26], [122, 28], [124, 29], [127, 31],
          [131, 36], [135, 44], [139, 54], [143, 66], [147, 80], [149, 93],
        ],
        0.18,
        3,
      ),
      inside = (x, y) => y <= 93 && y + 0.5 >= top(x),
      gx = (y) => 71 + Math.sin((y - 40) / 10) * 2.4 - (y - 40) * 0.05,
      gw = (y) => 4.6 + Math.max(0, 50 - y) * 0.42,
      spurs = [
        [[[63, 11], [58, 30], [53, 50], [48, 72], [44, 98]], 8, 14],
        [[[84, 14], [88, 34], [90, 56], [93, 76], [97, 98]], 8, 14],
        [[[41, 44], [34, 62], [27, 80], [23, 98]], 6, 11],
        [[[110, 29], [113, 46], [118, 66], [124, 98]], 7, 12],
        [[[132, 38], [137, 62], [141, 98]], 5, 10],
        [[[120, 26], [121, 40], [126, 60]], 4, 7],
      ],
      z = (x, y) => {
        const d = Math.abs(x - gx(y)) / (gw(y) + 5);
        return (
          -Math.abs(x - 73) * 0.36 +
          ridgesAt(spurs, x, y, (i, yy) => (vn(i * 50, yy, 7) - 0.5) * 4) +
          (y > 38 && d < 1 ? -5 * (1 - d) ** 2 * Math.min(1, (y - 38) / 8) : 0) +
          1.6 * vn(x, y, 10) +
          0.6 * vn(x, y, 4)
        );
      },
      S = [SNW.hi, SNW.l, SNW.m, SNW.d, SNW.dd],
      R = [BLU.m, BLU.m, BLU.d, BLU.dd, BLU.dd];
    relief(c, inside, z, (x, y, l, sx, sy) => {
      const v = l + dith(x, y) * 0.05,
        bare = (y - 60) / 20 + (vn(x, y, 5) - 0.5) * 0.9,
        steep = Math.hypot(sx, sy) > 1.05 && y > 22 && vn(x, y, 3) > 0.3;
      if (steep || bare > 0.5 || (bare > 0.3 && hsh(x, y, 4) < (bare - 0.3) * 5)) return R[v > 0.9 ? 1 : v > 0.7 ? 2 : v > 0.5 ? 3 : 4];
      return S[v > 0.93 ? 0 : v > 0.8 ? 1 : v > 0.62 ? 2 : v > 0.44 ? 3 : 4];
    });
    // the glacier: a tongue of ice down the valley, its crevasses short arcs across it, stones along its sides, a blue snout
    const glacier = (x, y) => y >= 40 && y <= 79 && Math.abs(x - gx(y)) <= gw(y) * (y > 74 ? Math.sqrt(Math.max(0, 1 - ((y - 74) / 5.4) ** 2)) : 1);
    each(c, (x, y) => {
      if (!glacier(x, y) || !inside(x, y)) return;
      const u = (x - gx(y)) / gw(y);
      if (y < 50 && hsh(x, y, 7) < (50 - y) / 10) return; // its head is still snow
      let col = u < -0.55 ? ICE.hi : u < 0.45 ? ICE.l : ICE.m;
      if (Math.abs(u) > 0.82 && y > 52 && hsh(x, y, 8) < 0.5) col = BLU.m; // its moraines
      if (y > 70) col = u < -0.4 ? ICE.l : y > 76 ? ICE.d : ICE.m;
      c.set(x, y, col);
    });
    const rc = rng(41);
    for (let y = 50; y < 69; y += 3 + Math.round(rc() * 2)) {
      const len = 2 + Math.round(rc() * 3),
        x0 = Math.round(gx(y) - gw(y) * 0.6 + rc() * (gw(y) * 1.2 - len));
      for (let k = 0; k < len; k++) {
        const x = x0 + k,
          yy = y + (k === 0 || k === len - 1 ? -1 : 0);
        if (glacier(x, yy)) c.set(x, yy, k < len / 2 ? ICE.d : ICE.m);
      }
    }
    dots(c, `${Math.round(gx(78)) - 1},78 ${Math.round(gx(78))},78 ${Math.round(gx(78))},79`, ICE.dd);
    // the forest along its foot
    const rr = rng(23);
    for (let x = 5; x <= 146; x += 4.6 + rr() * 2.2) {
      const h = 10 + Math.round(rr() * 7),
        y = 93 - Math.round(rr() * 2);
      if (x > 63 && x < 79) continue;
      fir(c, Math.round(x), y, h, FRN, rr() < 0.6 ? SNW : null);
    }
    for (const x of [65, 76]) fir(c, x, 93, 9, FRN, SNW);
  });

  /* ---------- a volcano: a cone of dark ash and rock, its crater a ring of fire, a long river of lava down one flank
     and a short one on the other, smoke billowing up lit red from below, and bright bombs of lava thrown out ---------- */
  big(
    'volcano',
    64,
    48,
    2,
    (c) => {
      const vn = vnoise(5),
        cx = 63.5,
        half = (y) => 15 + 46 * Math.max(0, (y - 44) / 49) ** 1.6 + (vn(0, y, 5) - 0.5) * 2.4,
        bump = (x, y) => (x > cx && y > 64 && y < 84 ? 3.4 * Math.sin(((y - 64) / 20) * Math.PI) : 0),
        cone = (x, y) => y >= 44 && y <= 93 && Math.abs(x - cx) <= half(y) + bump(x, y),
        crater = ov(cx, 44, 15, 3.6),
        B = [BAS.hi, BAS.l, BAS.m, BAS.d, BAS.dd],
        GLOW = T('#f0b088', '#c87858', '#985040', '#6c3430', '#4a2428'),
        ribs = [
          [[[50, 46], [40, 66], [24, 96]], 2.4, 6],
          [[[57, 47], [53, 70], [46, 96]], 2.4, 6],
          [[[67, 47], [68, 70], [72, 96]], 2.4, 6],
          [[[76, 46], [85, 68], [98, 96]], 2.4, 6],
          [[[44, 47], [31, 70], [12, 96]], 2, 6],
          [[[83, 47], [98, 70], [114, 96]], 2, 6],
        ],
        z = (x, y) => {
          const h = half(y) + bump(x, y);
          return Math.sqrt(Math.max(0, h * h - (x - cx) ** 2)) * 0.5 + ridgesAt(ribs, x, y) + 1.4 * vn(x, y, 6) + 0.7 * vn(x, y, 2.6);
        };
      // smoke first: the cone and its crater are drawn over its foot
      lumps(
        c,
        [
          [60, 37, 8, 6], [68, 32, 9, 6.5], [57, 29, 6.5, 5.5], [75, 25, 9.5, 7.5], [64, 22, 7, 6], [84, 17, 9, 7.5],
          [73, 14, 8, 6.5], [92, 11, 8, 5.5], [82, 8, 7, 5], [100, 9, 5.5, 4], [53, 34, 4.5, 3.5], [88, 23, 4.5, 3.5],
          [69, 7, 4, 3.4], [104, 13, 3.5, 2.8],
        ],
        SMK,
        0.05,
      );
      each(c, (x, y) => {
        const q = c.get(x, y);
        if (!q || y < 31) return;
        const i = [SMK.hi, SMK.l, SMK.m, SMK.d, SMK.dd].indexOf(q);
        if (i >= 0 && (y > 36 || i >= 3)) c.set(x, y, [GLOW.hi, GLOW.l, GLOW.m, GLOW.d, GLOW.dd][Math.min(4, i + (y > 39 ? 0 : 1))]);
      });
      relief(
        c,
        (x, y) => cone(x, y) || (crater(x, y) && y < 44),
        z,
        (x, y, l) => {
          const v = l + dith(x, y) * 0.05 - Math.max(0, y - 70) * 0.003;
          return B[v > 0.95 ? 0 : v > 0.83 ? 1 : v > 0.66 ? 2 : v > 0.45 ? 3 : 4];
        },
        0.7,
      );
      // the crater: its far wall glowing, a pool of fire in it, its near lip lit
      fill(c, crater, (x, y) => (y < 43 ? (hsh(x, y, 3) < 0.3 ? LAVA.m : LAVA.d) : y < 45 ? LAVA.m : (x + y) % 5 === 0 ? LAVA.m : LAVA.l));
      dots(c, '58,45 59,45 66,46 67,46 70,45', LAVA.hi);
      each(c, (x, y) => crater(x, y) && !crater(x, y + 1) && c.set(x, y, x < cx - 4 ? BAS.hi : x < cx + 6 ? BAS.l : BAS.m));
      each(c, (x, y) => crater(x, y) && !crater(x - 1, y) && y < 45 && c.set(x, y, BAS.m));
      // a long river of lava winding down the left flank, a short one spilling to the right; white-hot at the top,
      // cooling to red with a dark crust lower down
      const lava = (t) => (t < 0.3 ? { l: LAVA.l, m: LAVA.hi, d: LAVA.m } : t < 0.65 ? { l: LAVA.m, m: LAVA.l, d: LAVA.d } : { l: LAVA.d, m: LAVA.m, d: LAVA.dd });
      strap(c, shaped([[55, 47], [52, 52], [51, 57], [47, 61], [46, 66], [42, 71], [41, 76], [37, 81], [36, 86], [32, 91]], (t) => 2.3 - t * 0.5), (x, y, t) => lava(t));
      // a vent low on the right flank, glowing, with its own short flow
      egg(c, 92, 70, 3.6, 2.2, BAS);
      egg(c, 92, 69.4, 2, 0.9, { hi: LAVA.hi, l: LAVA.l, m: LAVA.m, d: LAVA.d, dd: LAVA.dd });
      strap(c, shaped([[93, 71], [95, 75], [96, 79], [99, 83], [100, 86]], (t) => 1.6 - t * 0.5), (x, y, t) => lava(0.2 + t * 0.7));
      strap(c, shaped([[47, 62], [44, 64], [42, 67]], (t) => 1.1 - t * 0.3), (x, y, t) => lava(0.5 + t * 0.4));
      each(c, (x, y) => {
        const q = c.get(x, y);
        if ((q === LAVA.d || q === LAVA.m) && y > 72 && hsh(x, y, 9) < 0.24) c.set(x, y, BAS.dd);
      });
      egg(c, 31.5, 91.6, 4.2, 1.6, { hi: LAVA.l, l: LAVA.m, m: LAVA.m, d: LAVA.d, dd: LAVA.dd });
      egg(c, 100.5, 86.4, 2.4, 1.2, { hi: LAVA.l, l: LAVA.m, m: LAVA.m, d: LAVA.d, dd: LAVA.dd });
    },
    {
      after(c) {
        // bombs of lava thrown from the crater, and their trails
        for (const [x, y, k] of [[46, 36, 0], [44, 34, 1], [42, 33, 1], [48, 29, 0], [46, 27, 1], [90, 36, 0], [92, 34, 1], [94, 33, 1], [86, 41, 0], [95, 63, 0], [96, 61, 1]])
          if (!c.get(x, y) || c.get(x, y) === K0) c.set(x, y, k ? LAVA.m : LAVA.hi);
      },
    },
  );

  /* ---------- a grassy hill: a round green back, a path worn winding up it, a few stones, two bushes and one small tree ---------- */
  big('hill', 64, 22, 2, (c) => {
    const vn = vnoise(9),
      base = (x) => 41 - 29 * Math.exp(-(((x - 54) / (x < 54 ? 30 : 40)) ** 2)),
      top = (x) => base(x) + (vn(x, 0, 4) - 0.5) * 1.2,
      inside = (x, y) => x >= 2 && x <= 125 && y <= 41 && y + 0.5 >= top(x);
    each(c, (x, y) => {
      if (!inside(x, y)) return;
      const u = (x - 54) / (x < 54 ? 52 : 71),
        v = Math.max(-1, (y - 41) / 30),
        l = litAt(u, v) - 0.06 + (vn(x, y, 5) - 0.5) * 0.12 + dith(x, y) * 0.06;
      c.set(x, y, toneOf(GRS, l));
    });
    // blades of grass: short strokes in the sward, and tufts standing up along its skyline
    each(c, (x, y) => {
      if (!inside(x, y) || !inside(x, y + 1) || hsh(x, y, 5) > 0.035) return;
      const q = c.get(x, y);
      c.set(x, y, step(GRS, q, 1));
      c.set(x, y + 1, step(GRS, q, 1));
    });
    for (let x = 4; x <= 123; x++) {
      if (hsh(x, 0, 8) > 0.34) continue;
      c.set(x, Math.ceil(top(x) - 0.5) - 1, x < 54 ? GRS.l : GRS.m);
    }
    // a path worn up it, winding, wider near us
    const path = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      path.push([66 - t * 13 + Math.sin(t * Math.PI * 1.7) * 11 * (1 - t * 0.55), 41.5 - t * (41.5 - base(53) - 1.5), 3.1 * (1 - t) + 0.8]);
    }
    strap(c, path, (x, y) => (inside(x, y) ? WRM : null));
    each(c, (x, y) => c.get(x, y) === WRM.m && hsh(x, y, 10) < 0.08 && c.set(x, y, WRM.d));
    // stones beside the path, bushes on the slopes
    egg(c, 31, 35.2, 3.4, 2.4, RCK);
    egg(c, 34.6, 36.4, 2.4, 1.8, RCK);
    sep(c, ov(34.6, 36.4, 2.4, 1.8), RCK.dd);
    egg(c, 96, 37, 2.8, 2, WRM);
    lumps(c, [[15, 37.4, 4.6, 3.2], [19.6, 36.4, 3.8, 3.2], [12, 38.6, 3, 2.2]], FRN);
    lumps(c, [[108, 36, 5, 3.6], [113.4, 37.4, 3.8, 3], [104, 38, 3, 2.4]], FRN);
    // a small tree on its shoulder
    const tx = 84,
      ty = Math.round(base(84)) + 2;
    bar(c, tx, ty, tx + 0.6, ty - 9, 2.4, BRK);
    bar(c, tx + 0.4, ty - 6, tx + 4, ty - 10, 1.4, BRK);
    lumps(c, [[tx - 4, ty - 13, 5, 4.2], [tx + 3.5, ty - 12.5, 4.8, 4], [tx, ty - 17, 5.4, 4.4], [tx + 6, ty - 16.4, 3.4, 3]], FRN);
    // flowers in the grass, white and yellow, in a few loose drifts
    const rf = rng(31);
    for (const [fx, fy, n, col] of [[24, 33, 7, CW.hi], [44, 27, 5, DYL.l], [72, 36, 7, CW.hi], [100, 33, 5, DYL.l], [60, 20, 4, CW.hi]])
      for (let k = 0; k < n; k++) {
        const x = Math.round(fx + (rf() - 0.5) * 12),
          y = Math.round(fy + (rf() - 0.5) * 5),
          q = c.get(x, y);
        if (q && [GRS.hi, GRS.l, GRS.m, GRS.d].includes(q)) c.set(x, y, col);
      }
  });

  /* ---------- a waterfall: a stream dropping through a notch between two crags of bedded rock into a pool, moss on
     their ledges, white with foam where it lands, mist rising off it ---------- */
  big('waterfall-rocks', 36, 44, 2, (c) => {
    const vn = vnoise(13),
      topL = ridgeLine([[3, 62], [4, 54], [6, 46], [8, 38], [10, 31], [12, 25], [14, 20], [17, 15], [20, 12], [23, 11], [26, 12], [29, 15], [33, 18]], 0.5, 21),
      topR = ridgeLine([[41, 19], [44, 17], [47, 15], [50, 14], [53, 15], [56, 17], [58, 20], [60, 24], [62, 30], [64, 37], [66, 45], [68, 53], [69, 62]], 0.5, 22),
      lb = (y) => 3 + vn(0, y, 6) * 1.5,
      rb = (y) => 69 - vn(9, y, 6) * 1.5,
      crag = (x, y) => y <= 77 && ((x >= lb(y) && x <= 33 && y + 0.5 >= topL(x)) || (x >= 41 && x <= rb(y) && y + 0.5 >= topR(x))),
      bedAt = (x, y) => ((y - x * 0.1 + 4 * vn(x, 0, 10) + 300) / 7.5) % 1,
      z = (x, y) =>
        (x < 37 ? -Math.max(0, x - 25) * 0.7 : -Math.max(0, 49 - x) * 0.7) +
        3.2 * vn(x, y, 8) +
        1.6 * vn(x, y, 4) +
        0.6 * vn(x, y, 2) +
        bedAt(x, y),
      R = [BLU.hi, BLU.l, BLU.m, BLU.d, BLU.dd],
      M = [GRS.hi, GRS.l, GRS.m, GRS.d, GRS.dd];
    // the pool below
    const pool = ov(36, 77.5, 31, 7.6);
    fill(c, (x, y) => pool(x, y) && y <= 85, (x, y) => (y < 74 ? WAT.d : (y + (x >> 2)) % 5 === 0 && x % 6 < 4 ? WAT.l : WAT.m));
    // the crags either side, moss along the tops of their ledges and on their crowns
    relief(c, crag, z, (x, y, l) => {
      const v = l + dith(x, y) * 0.05,
        i = v > 0.95 ? 0 : v > 0.84 ? 1 : v > 0.66 ? 2 : v > 0.46 ? 3 : 4,
        crown = y - (x < 37 ? topL(x) : topR(x)) < 2.5 + vn(x, 0, 3) * 2,
        ledge = bedAt(x, y) < 0.2 && vn(x, y, 4) > 0.56 && i < 3;
      return crown || ledge ? M[Math.min(4, i + 1)] : R[i];
    });
    // the stream behind the lip, and the fall
    const xl = (y) => 30.5 - (y - 18) * 0.07,
      xr = (y) => 43.5 + (y - 18) * 0.07,
      ph = (x) => Math.floor(hsh(x, 0, 12) * 9);
    fill(c, (x, y) => y >= 15 && y <= 20 && x >= 28 && x <= 46 && !crag(x, y), (x, y) => (y < 17 ? WAT.m : y < 19 ? WAT.l : WAT.hi));
    each(c, (x, y) => {
      if (y < 19 || y > 74 || x < xl(y) || x > xr(y)) return;
      const u = (x - xl(y)) / (xr(y) - xl(y)),
        len = 9 + (x % 4) * 2,
        streak = (y + ph(x) * 5) % len < 3 + (x % 2);
      let col = u < 0.12 ? WAT.l : u > 0.86 ? WAT.d : streak ? WAT.l : WAT.m;
      if (streak && hsh(x, Math.floor((y + ph(x) * 5) / len), 4) < 0.3) col = FLUF.hi;
      if (y < 22) col = u < 0.5 ? WAT.hi : WAT.l;
      c.set(x, y, col);
    });
    // foam where it lands, ripples running out across the pool
    lumps(c, [[37, 72, 9, 3.4], [30, 73.6, 5, 2.4], [44.5, 73.8, 5, 2.6], [37, 75, 6, 2]], FLUF);
    for (const [y, x0, x1] of [[78, 14, 22], [80, 48, 58], [82, 24, 34], [77, 54, 60], [83, 44, 50]]) c.row(y, x0, x1, WAT.l);
    // mist over the foot of the fall
    each(c, (x, y) => {
      const d = Math.hypot((x - 37) / 16, (y - 70) / 8);
      if (d < 1 && (x + y) % 2 === 0 && hsh(x, y, 14) > d * 0.9 + 0.1 && c.get(x, y)) c.set(x, y, FLUF.hi);
    });
    // stones along the near edge of the pool
    for (const [x, y, rx, ry, p] of [[8, 83, 5, 2.6, RCK], [17.5, 85, 4, 1.8, WRM], [57, 83.6, 5, 2.4, BLU], [65, 81, 3.4, 2.8, RCK]]) {
      egg(c, x, y, rx, ry, p);
      sep(c, ov(x, y, rx, ry), p.dd);
    }
    // tufts of grass standing up along the crowns of the crags
    for (let x = 5; x <= 67; x++) {
      if ((x > 31 && x < 43) || hsh(x, 0, 15) > 0.3) continue;
      const y = Math.ceil((x < 37 ? topL(x) : topR(x)) - 0.5) - 1;
      c.set(x, y, x < 37 ? GRS.l : GRS.m);
    }
  });

  /* ---------- an iceberg: a jagged berg of white and blue ice, a spire and a shelf, afloat in a patch of dark sea,
     its great foot pale under the water ---------- */
  big('iceberg', 40, 30, 2, (c) => {
    const vn = vnoise(17),
      sea = ov(40, 50, 37, 7.4);
    fill(c, (x, y) => sea(x, y) && y <= 57, (x, y) => ((y + (x >> 3)) % 4 === 0 && x % 7 < 4 ? WAT.m : WAT.d));
    // the berg's foot seen through the water
    fill(c, (x, y) => sea(x, y) && ov(40, 47, 32, 6.4)(x, y) && y > 46, (x, y) => (y < 50 ? WAT.l : y < 52 ? WAT.m : null));
    const top = ridgeLine(
        [
          [9, 46], [12, 41], [15, 36], [17, 30], [19, 23], [22, 16], [25, 10], [27, 6], [30, 3], [32, 4], [33, 8], [35, 12],
          [37, 16], [40, 18], [44, 17], [48, 19], [52, 18], [56, 21], [60, 25], [63, 30], [66, 36], [69, 42], [71, 46],
        ],
        0.3,
        5,
      ),
      inside = (x, y) => y <= 46 && y + 0.5 >= top(x),
      I = [ICE.hi, ICE.l, ICE.m, ICE.d, ICE.dd];
    faces(
      c,
      inside,
      [
        [[30, 3], [27, 20], [24, 34], [22, 47]],
        [[33, 8], [38, 22], [41, 34], [43, 47]],
        [[48, 19], [51, 32], [54, 47]],
        [[60, 25], [63, 36], [65, 47]],
      ],
      (x, y, lit, k) => {
        let i = lit ? (k < 0.3 ? 0 : k < 0.72 ? 1 : 2) : k < 0.55 ? 2 : 3;
        // a few bands of old snow, and blue cracks down it
        if ((y - x * 0.08 + 300) % 9 < 1 && vn(x, y, 4) > 0.55) i += lit ? 1 : -1;
        if (lit && (x * 3 + (y >> 2)) % 17 === 0 && vn(x, y, 3) > 0.5) i = 3;
        if (y > 43) i = Math.max(i, 2);
        return I[Math.max(0, Math.min(4, i))];
      },
      (y) => (vn(0, y, 5) - 0.5) * 3,
    );
    // its top edges catch the light
    for (let x = 0; x < c.w; x++)
      for (let y = 0; y < c.h; y++)
        if (inside(x, y)) {
          if (c.get(x, y) !== ICE.d) c.set(x, y, ICE.hi);
          break;
        }
    // where it meets the sea: a lace of foam, broken
    for (let x = 0; x < c.w; x++) if (inside(x, 46) && vn(x, 0, 3) > 0.4) c.set(x, 47, hsh(x, 47, 3) < 0.5 ? WAT.hi : ICE.l);
    // ripples
    for (const [y, x0, x1] of [[52, 7, 14], [54, 60, 69], [55, 22, 30], [51, 72, 75], [53, 41, 47]]) c.row(y, x0, x1, WAT.m);
    for (const [y, x0, x1] of [[52, 8, 11], [54, 62, 65]]) c.row(y, x0, x1, WAT.l);
  });

  return done();
};
