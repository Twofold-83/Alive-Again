/* City & travel, part 1 — drawn afresh at the size each thing has beside a person, not one tile each: a car is three
 * tiles long, a box van taller, a tractor stands as high as a person, a digger reaches higher, a train is four or five
 * tiles long, a rocket stands three tiles high, a sign on its post is taller than a person, a cone comes to the knee.
 * Vehicles seen from the side: a yellow taxi (a saloon with a blank lamp on its roof, no checks), an ambulance (a white
 * box van with one row of green and yellow checks and blue lamps, no cross), a green tractor with a glass cab and grey
 * rims, a yellow excavator on tracks, a red sport bike under its fairing, a teal step-through moped with a basket, a
 * blue racing bicycle with drop bars and open wheels, a lime kick scooter, a deep blue pram with a folding hood, a
 * light wheelchair with a blue seat, a black steam engine and its tender, a silver metro car with a blue band, an
 * airliner in white and blue, a red biplane, a blue helicopter, a white rocket with red fins, an orange research
 * submersible on skids (not a cartoon boat), a yellow sea kayak with its paddle. Things of the street: three traffic
 * lights (a head with a white-edged backboard on its post, a yellow head hanging from a mast arm, a dark head with a
 * second one low on the post), signs on posts (an eight-sided stop sign, a red-edged yellow triangle with a moose, a
 * blue crossing sign, a red ring round a speed dial, a blue one-way arrow), a red post box on a post, a house-shaped
 * mailbox, a slim red pillar hydrant, a twin-headed parking meter, a green bin on a post, a traffic cone, a plastic
 * road barrier, a billboard on one leg with a picture of coffee, a round domed news kiosk, a slim petrol pump.
 * Nothing on them is written or numbered, no sign on them is a plus, and each differs from the like things already
 * in the library (the night taxi, the parked cars, the pillar box, the yellow hydrant, the cast-iron bin, the plank
 * barrier with its lamp, the roadside billboard, the night newsagent's). The signs, the lights, the post box, the
 * mailbox, the meter, the billboard and the kiosk have their backs drawn by hand (a bare grey plate and its clamps, a
 * dark casing, a door); the rest turn round as the build mirrors them. */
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


  /* ---------- city & travel ---------- */
  const TXY = T('#fbe8a0', '#f2cc58', '#d8a838', '#a87a2a', '#74521e'), // taxi yellow
    VAN = T('#ffffff', '#f0f2f4', '#d6dae0', '#aab0ba', '#7c828e'), // white paint
    GRN = T('#c8eca0', '#8cc860', '#5ca040', '#3e7830', '#2a5224'), // signal green
    TG = T('#b8dc8c', '#7cb456', '#548e3c', '#3a6a2e', '#264a22'), // tractor green
    DGY = T('#fde6a0', '#f4c454', '#dc9c30', '#a87228', '#744e1e'), // digger yellow
    TEAL = T('#a8e0d4', '#6cc0b0', '#46988c', '#306e66', '#204c48'),
    LIME = T('#e4f6a0', '#c4e060', '#9cc040', '#709030', '#4c6424'),
    GLS = T('#c8dce8', '#8aa8bc', '#5c7890', '#3e566c', '#2a3c4e'), // window glass
    TYRE = T('#5a5866', '#3e3c48', '#2e2c36', '#222028', '#18161e'),
    LAMP = hex('#fff8d8'); // a lit lamp
  const K0 = C.K;

  /** A thing of the street at its own size: w x h doll pixels drawn res times finer, standing on its foot. Parts
   * drawn after the outline (o.after) are placed for a foot on the last row but two, so the drawing must stand there.
   * o.rear(c) draws its back as seen from behind (a sign's bare plate), where the back made from the front would show
   * its face again. */
  const big = (slug, w, h, res, fn, o = {}) =>
    add(slug, {
      res,
      w: w * res,
      h: h * res,
      line: 2,
      ...(o.back === false ? { back: false } : {}),
      f(c) {
        if (o.rear && kit.facing === 'back') {
          // its back, drawn by hand as it is seen from behind; the build mirrors a back it is given, so it is mirrored
          // here first, and its light still falls from the left
          o.rear(c);
          for (let y = 0; y < c.h; y++)
            for (let x = 0; x < c.w >> 1; x++) {
              const a = y * c.w + x,
                b = y * c.w + c.w - 1 - x;
              [c.px[a], c.px[b]] = [c.px[b], c.px[a]];
            }
          settle(c, slug);
          kit.facing = 'drawn';
          return;
        }
        fn(c);
        if (o.after && process.env.HI_CHECK) {
          let y1 = -1;
          each(c, (x, y) => c.get(x, y) && (y1 = Math.max(y1, y)));
          if (y1 !== c.h - 3) console.warn(slug, 'stands on row', y1, 'not', c.h - 3, '(its after-parts would slip)');
        }
        settle(c, slug);
      },
      after: o.after,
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
  /** Glass in a window: dark, paler at its top and left edges, crossed by streaks of sky running up to the right. */
  const glassIn = (c, test, ph = 0) =>
    each(c, (x, y) => {
      if (!test(x, y)) return;
      const s = (((x + y * 1.3 + ph) % 26) + 26) % 26;
      c.set(x, y, s < 2.5 ? GLS.l : s < 3.5 ? GLS.m : !test(x, y - 1) || !test(x - 1, y) ? GLS.m : GLS.d);
    });
  /** A wheel side on: a tyre R across about cx, cy, a dished rim r across in p, a hub and n nuts (never four, which
   * would make a cross). */
  const wheel = (c, cx, cy, R, r, p = HEA, n = 5) => {
    disc(c, cx, cy, R, (d, l) => {
      if (d > r) return d > R - 1.1 && l > 0.3 ? TYRE.hi : l > 0.35 ? TYRE.l : l < -0.45 ? TYRE.dd : TYRE.d;
      if (d > r - 1.1) return l > 0.1 ? p.hi : p.d; // the lip
      if (d > r - 2.1) return l > 0 ? p.d : p.l; // the dish inside it
      return d < 1.5 ? p.d : p.m; // the face and the hub
    });
    c.set(cx - 0.6, cy - 0.6, p.l);
    if (r < 6.5) return;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
      c.set(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, p.d);
    }
  };
  /** A tyre alone (the rest of the wheel is open and drawn after the outline): a ring from r0 to r1. */
  const tyre = (c, cx, cy, r0, r1) =>
    disc(c, cx, cy, r1, (d, l) => (d <= r0 ? null : d > r1 - 1.2 && l > 0.45 ? TYRE.hi : l > 0.2 ? TYRE.l : l < -0.5 ? TYRE.dd : TYRE.d));
  /** The rest of an open wheel, after the outline: a rim from r0 to r1 (on what is empty or outline only), n spokes
   * from the hub to it where nothing is drawn (turned by half a spoke, so that none runs level or upright), the hub. */
  const openWheel = (c, cx, cy, r0, r1, n, p, spoke, hub = 2.2) => {
    disc(c, cx, cy, r1, (d, l, x, y) => {
      if (d <= r0) return null;
      const q = c.get(x, y);
      if (q && q !== K0) return null;
      return l > 0.5 ? p.hi : l > -0.3 ? p.l : p.m;
    });
    for (let k = 0; k < n; k++) {
      const a = Math.PI / n + (k * 2 * Math.PI) / n;
      for (let t = hub; t <= r0; t += 0.3) {
        const x = Math.round(cx + Math.cos(a) * t),
          y = Math.round(cy + Math.sin(a) * t);
        if (!c.get(x, y)) c.set(x, y, spoke);
      }
    }
    disc(c, cx, cy, hub, (d, l) => (d < 0.6 ? p.hi : l > 0 ? p.l : p.d));
  };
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
  /** A rod along several points. */
  const bars = (c, pts, w, p) => {
    for (let i = 0; i < pts.length - 1; i++) bar(c, ...pts[i], ...pts[i + 1], w, p);
  };
  /** Cut a wheel arch into a body: dark within r of the wheel, a lip of the body's own dark tone round it. */
  const arch = (c, body, cx, cy, r, lip) =>
    each(c, (x, y) => {
      if (!body(x, y)) return;
      const d = Math.hypot(x - cx, y - cy);
      if (d < r) c.set(x, y, GAP);
      else if (d < r + 1.2) c.set(x, y, lip);
    });

  /* ---------- the taxi: a yellow saloon seen from its side, a blank lamp on its roof ---------- */
  big('taxi', 48, 24, 2, (c) => {
    const body = inPoly([[5, 40.5], [3, 37], [3, 30], [5, 25], [24, 22], [35.5, 11.5], [39, 10], [56, 10], [59.5, 11.5], [70, 21], [88, 23.5], [92, 26], [93.4, 31], [93.4, 37], [91, 40.5]]);
    fill(c, body, (x, y) => (!body(x, y - 1) ? TXY.hi : y < 27 ? TXY.l : y === 27 ? TXY.hi : y === 28 ? TXY.d : y < 35 ? TXY.m : y < 39 ? TXY.d : TXY.dd));
    // the glass: two windows and a black pillar between them, a black seal under them
    const glass = inPoly([[28, 21], [37.5, 12.6], [56, 12.6], [65.6, 21]]);
    glassIn(c, glass, 4);
    fill(c, inR(46, 12, 48, 21, glass), DK.m);
    c.row(21, 28, 66, DK.m);
    // doors: seams, handles, the mirror
    c.col(47, 22, 38, TXY.dd);
    c.col(67, 22, 34, TXY.dd);
    c.col(30, 22, 27, TXY.dd);
    for (const x of [36, 53]) {
      c.row(25, x, x + 3, TXY.dd);
      c.row(24, x, x + 3, TXY.hi);
    }
    fill(c, inR(65, 17, 68, 20), (x, y) => (y === 17 ? TXY.hi : x === 68 || y === 20 ? TXY.dd : TXY.m));
    // a black sill between the wheels, bumpers, lamps
    c.rect(30, 38, 66, 39, DK.m);
    c.row(38, 30, 66, DK.l);
    fill(c, inR(85, 35, 93, 39), (x, y) => (y === 35 ? HEA.hi : y === 39 ? HEA.d : HEA.l));
    fill(c, inR(2, 34, 9, 38), (x, y) => (y === 34 ? HEA.hi : y === 38 ? HEA.d : HEA.l));
    fill(c, inR(88, 25, 93, 28, body), (x, y) => (y === 28 ? CR.m : LAMP));
    fill(c, inR(90, 29, 93, 30, body), OR.l);
    fill(c, inR(91, 31, 93, 34, body), (x, y) => (y % 2 ? DK.m : HEA.d));
    fill(c, inR(3, 26, 5, 30, body), (x, y) => (y === 26 ? RC.l : RC.m));
    // the lamp on the roof: lit, with nothing written on it
    c.row(5, 42, 52, CR.hi);
    c.rect(41, 6, 53, 7, CR.l);
    c.set(41, 6, CR.hi);
    c.row(8, 41, 53, CR.m);
    c.row(9, 42, 52, DK.m);
    // wheels in their arches
    for (const cx of [22, 74]) {
      arch(c, body, cx, 36.5, 10.4, TXY.d);
      wheel(c, cx, 36.5, 8.5, 5.4, HEA, 5);
    }
  });

  /* ---------- the ambulance: a white box van, a band of green and yellow checks, blue lamps on its roof ---------- */
  big('ambulance', 52, 30, 2, (c) => {
    const box = rbox(4, 5, 76, 50, 3),
      cab = inPoly([[74, 17], [86, 17], [89.5, 18.5], [96, 29], [100, 31], [101.4, 36], [101.4, 48], [99, 50.5], [74, 50.5]]),
      all = (x, y) => box(x, y) || cab(x, y);
    fill(c, all, (x, y) => (!all(x, y - 1) ? VAN.hi : y < 30 ? VAN.l : y < 44 ? VAN.m : y < 48 ? VAN.d : VAN.dd));
    c.col(5, 6, 49, VAN.hi);
    // the checks: one row along the side, the cab door too
    fill(c, inR(5, 33, 100, 40, all), (x, y) => {
      const g = Math.floor((x - 5) / 8) % 2 === 0;
      return y === 40 ? (g ? GRN.d : YL.m) : g ? GRN.m : YL.l;
    });
    c.row(32, 5, 99, VAN.d);
    c.row(41, 5, 100, VAN.d);
    // the seam between box and cab, the sliding door, a frosted window
    c.col(75, 17, 50, VAN.d);
    c.col(44, 9, 49, VAN.d);
    c.col(68, 9, 49, VAN.d);
    c.rect(65, 26, 66, 27, DK.m);
    fill(c, inR(48, 11, 64, 22), (x, y) => (y === 11 || x === 48 ? VAN.d : y === 22 || x === 64 ? VAN.hi : (x + y) % 7 === 0 ? GL.hi : y < 15 ? GL.l : GL.m));
    // the cab: door glass, the door, a big mirror
    const glass = inPoly([[78, 20], [87.5, 20], [93.5, 29.6], [78, 29.6]]);
    glassIn(c, glass, 2);
    c.col(77, 19, 48, VAN.d);
    c.col(94, 31, 47, VAN.d);
    c.rect(81, 31, 83, 31, DK.m);
    fill(c, inR(95, 20, 97, 27), (x, y) => (x === 95 ? DK.l : DK.d));
    // blue lamps: a bar on the cab, one at each top corner of the box
    for (const [x0, x1, y0] of [[77, 87, 14], [64, 73, 2], [6, 12, 2]]) {
      c.row(y0, x0 + 1, x1 - 1, BL.hi);
      c.rect(x0, y0 + 1, x1, y0 + 2, BL.l);
      c.row(y0 + 2, x0, x1, BL.m);
      c.set(x0 + 1, y0 + 1, LAMP);
    }
    c.row(16, 77, 87, DK.m);
    c.row(4, 64, 73, DK.m);
    c.row(4, 6, 12, DK.m);
    // lamps, bumpers, a black sill
    fill(c, inR(97, 33, 101, 36, cab), (x, y) => (y === 36 ? CR.m : LAMP));
    fill(c, inR(98, 37, 101, 38, cab), OR.l);
    fill(c, inR(4, 37, 5, 44, box), (x, y) => (x === 4 ? RC.l : RC.m));
    c.rect(30, 48, 77, 50, DK.m);
    c.row(48, 30, 77, DK.l);
    fill(c, inR(95, 44, 101, 49), (x, y) => (y === 44 ? HEA.hi : y === 49 ? HEA.d : HEA.l));
    fill(c, inR(2, 45, 10, 49), (x, y) => (y === 45 ? HEA.hi : y === 49 ? HEA.d : HEA.l));
    for (const cx of [22, 86]) {
      arch(c, all, cx, 48, 11, VAN.d);
      wheel(c, cx, 48, 9, 5.6, HEA, 5);
    }
  });

  /* ---------- the tractor: green, a glass cab over a great lugged wheel, grey rims ---------- */
  big('tractor', 44, 32, 2, (c) => {
    const [rx, ry, rr] = [25, 41, 20],
      [fx, fy, fr] = [72, 50, 11];
    // the engine and its hood, the front weights, the sump
    const hp = inPoly([[40, 25], [78, 26.5], [82.6, 28], [84.6, 32], [84.6, 45], [40, 45]]),
      hood = (x, y) => hp(x, y) && Math.hypot(x - rx, y - ry) > 20.6;
    fill(c, hood, (x, y) => (!hood(x, y - 1) ? TG.hi : y < 29 ? TG.l : y < 40 ? TG.m : TG.d));
    for (let y = 30; y <= 43; y += 2) c.row(y, 80, 84, TG.dd);
    c.col(79, 28, 44, TG.dd);
    fill(c, inR(80, 30, 82, 32), LAMP);
    c.rect(46, 44, 78, 49, DK.m);
    c.row(44, 46, 78, DK.l);
    fill(c, inR(78, 44, 85, 50), (x, y) => (y === 44 ? DK.l : y % 2 ? DK.d : DK.m));
    // side panels of the hood: louvres
    for (let x = 52; x <= 74; x += 4) c.col(x, 31, 39, TG.d);
    c.row(30, 50, 76, TG.l);
    // the exhaust, standing up from the hood
    bar(c, 57, 27, 57, 7, 3, DK);
    c.rect(55, 5, 59, 6, DK.l);
    c.row(5, 55, 59, HEA.d);
    // the cab: roof, pillars and glass, the step under the door
    fill(c, inR(9, 2, 45, 6), (x, y) => (y === 2 ? TG.hi : y === 6 ? TG.d : TG.l));
    const above = (x, y) => Math.hypot(x - rx, y - ry) > 25.2;
    fill(c, inR(11, 7, 43, 30, above), (x, y) => (x <= 12 || x >= 42 ? DK.m : null));
    glassIn(c, inR(13, 7, 41, 30, above), 6);
    c.col(27, 7, 30, DK.m);
    // the wide mudguard the cab stands on, over the great wheel; the great wheel and its lugs
    each(c, (x, y) => {
      const d = Math.hypot(x - rx, y - ry),
        a = Math.atan2(y - ry, x - rx);
      if (d > 20.6 && d <= 25.2 && a > -2.6 && a < -0.3) c.set(x, y, d < 21.7 ? TG.dd : d > 24.2 ? TG.hi : d > 23.2 ? TG.l : TG.m);
    });
    disc(c, rx, ry, rr, (d, l, x, y) => {
      const a = Math.atan2(y - ry, x - rx),
        lug = Math.floor(((a + Math.PI) / (2 * Math.PI)) * 22) % 2 === 0;
      if (d > rr - 2 && !lug) return null;
      if (d > 12.5) return d > rr - 2 ? (l > 0.3 ? TYRE.l : TYRE.d) : l > 0.4 ? TYRE.l : l < -0.4 ? TYRE.dd : TYRE.d;
      return d > 11.4 ? (l > 0.1 ? HEA.hi : HEA.m) : d > 10.3 ? (l > 0 ? HEA.d : HEA.l) : d < 3.6 ? (d < 2 ? HEA.l : HEA.d) : HEA.m;
    });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k * Math.PI) / 4;
      c.set(rx + Math.cos(a) * 6.5, ry + Math.sin(a) * 6.5, HEA.dd);
    }
    // the small front wheel
    wheel(c, fx, fy, fr, 6.6, HEA, 5);
  });

  /* ---------- the digger: a yellow excavator on tracks, its arm reaching forward, its bucket on the ground ---------- */
  big('digger', 56, 36, 2, (c) => {
    // the track
    const track = rbox(12, 54, 82, 69, 7.5);
    fill(c, track, (x, y) => {
      const edge = !track(x, y - 2) || !track(x, y + 2) || !track(x - 2, y) || !track(x + 2, y);
      return edge ? ((x + (y < 60 ? 0 : 2)) % 4 === 0 ? DK.dd : y < 60 ? DK.l : DK.m) : DK.d;
    });
    for (const cx of [20.5, 74]) disc(c, cx, 61.5, 4.6, (d, l) => (d > 3.4 ? (l > 0 ? HEA.l : HEA.d) : d < 1.5 ? HEA.d : HEA.m));
    for (const cx of [32, 42, 52, 62]) disc(c, cx, 63.5, 2.4, (d, l) => (l > 0.2 ? HEA.m : HEA.d));
    // the turntable, the house, the weight at its back, the engine louvres, a rail
    c.rect(22, 50, 62, 54, DK.m);
    c.row(50, 22, 62, DK.l);
    const house = inPoly([[9, 37], [62, 37], [64, 41], [64, 51], [7, 51], [6, 46]]);
    fill(c, house, (x, y) => (!house(x, y - 1) ? DGY.hi : y < 41 ? DGY.l : y < 47 ? DGY.m : DGY.d));
    fill(c, inR(6, 38, 15, 51, house), (x, y) => (x === 15 ? DGY.dd : y < 42 ? DGY.m : DGY.d));
    for (let y = 40; y <= 46; y += 2) c.row(y, 19, 34, DGY.dd);
    c.row(35, 12, 34, DK.m);
    for (const x of [13, 24, 33]) c.col(x, 36, 37, DK.m);
    // the cab: a yellow shell round black-framed glass
    const cab = inPoly([[40, 13], [57, 13], [62.5, 19], [62.5, 38], [40, 38]]);
    fill(c, cab, (x, y) => (!cab(x, y - 1) ? DGY.hi : x < 42 ? DGY.l : DGY.m));
    const glass = inPoly([[43, 16], [56, 16], [60, 20.5], [60, 35], [43, 35]]);
    fill(c, glass, (x, y) => (!glass(x - 1, y) || !glass(x, y - 1) || !glass(x + 1, y) || !glass(x, y + 1) ? DK.m : null));
    glassIn(c, inPoly([[44, 17], [55.6, 17], [59, 20.8], [59, 34], [44, 34]]), 5);
    c.col(51, 17, 34, DK.m);
    // the boom, the arm and the bucket
    const boom = inPoly([[58, 43], [84, 7], [92, 7.5], [95, 12], [68, 50], [61, 50]]);
    fill(c, boom, (x, y) => (!boom(x - 1, y) || !boom(x, y - 1) ? DGY.hi : !boom(x + 2, y) || !boom(x, y + 2) ? DGY.d : DGY.m));
    const arm = inPoly([[88, 4], [94, 3], [108, 49], [102, 52]]);
    fill(c, arm, (x, y) => (!arm(x - 1, y) || !arm(x, y - 1) ? DGY.hi : !arm(x + 1, y) ? DGY.d : DGY.l));
    const bucket = inPoly([[100, 49], [108, 47], [109, 54], [105.5, 63], [97, 68], [90, 68], [92, 63], [98, 58]]);
    fill(c, bucket, (x, y) => (!bucket(x - 1, y) || !bucket(x, y - 1) ? DGY.l : y > 64 ? DGY.dd : DGY.d));
    for (const x of [91, 95, 99]) c.rect(x, 68, x + 1, 69, HEA.m);
    // the rams: yellow barrels, bright rods, and the pins
    bar(c, 66, 51, 76, 40, 4, DGY);
    bar(c, 76, 40, 82.5, 31, 2, SV);
    bar(c, 77, 19, 85, 12, 4, DGY);
    bar(c, 85, 12, 91, 6.5, 2, SV);
    bar(c, 98, 18, 102, 32, 3, DGY);
    bar(c, 102, 32, 105, 44, 2, SV);
    for (const [x, y] of [[66, 51], [91, 9], [104, 50], [91, 4.5]]) disc(c, x, y, 1.6, (d, l) => (l > 0 ? HEA.l : HEA.d));
  });

  /* ---------- the motorbike: a red sport bike under a fairing, a smoked screen ---------- */
  big('motorbike', 36, 22, 2, (c) => {
    const sportWheel = (cx, cy, front) => {
      disc(c, cx, cy, 11, (d, l) =>
        d > 8.4 ? (d > 9.9 && l > 0.3 ? TYRE.hi : l > 0.35 ? TYRE.l : l < -0.4 ? TYRE.dd : TYRE.d) : d > 7.4 ? (l > 0 ? RC.l : RC.d) : DK.dd,
      );
      if (front) disc(c, cx, cy, 5.2, (d, l, x, y) => (d > 4.2 ? (l > 0 ? SV.l : SV.d) : (x + y) % 3 === 0 ? SV.d : SV.m));
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
        bar(c, cx + Math.cos(a) * 1.5, cy + Math.sin(a) * 1.5, cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6, 1.6, RC);
      }
      disc(c, cx, cy, 1.8, (d, l) => (l > 0 ? HEA.l : HEA.d));
    };
    sportWheel(14, 30, false);
    sportWheel(58, 30, true);
    // the swing arm, the exhaust can, the engine
    bar(c, 31, 29, 14, 30, 3, DK);
    const can = inPoly([[13, 21], [28, 23.5], [28, 28.5], [14, 26]]);
    fill(c, can, (x, y) => (x < 15 ? DK.m : !can(x, y - 1) ? SV.hi : y < 24.5 ? SV.l : y < 26.5 ? SV.m : SV.d));
    fill(c, inR(26, 18, 44, 33), (x, y) => (y === 18 ? DK.l : y % 2 ? DK.m : DK.d));
    disc(c, 33, 27, 3.4, (d, l) => (d > 2.4 ? (l > 0 ? SV.l : SV.d) : SV.m));
    // the tail and its lamp, the seat, the tank
    const tail = inPoly([[7, 7], [20, 9.5], [34, 12], [34, 19], [22, 18], [12, 13]]);
    fill(c, tail, (x, y) => (!tail(x, y - 1) ? RC.hi : y < 13 ? RC.l : y < 16 ? RC.m : RC.d));
    c.rect(7, 7, 9, 8, RC.hi);
    c.set(7, 8, LAMP);
    const seat = inPoly([[18, 9.4], [34, 11.4], [34, 14], [20, 12.6]]);
    fill(c, seat, (x, y) => (!seat(x, y - 1) ? DK.l : DK.m));
    const tank = inPoly([[33, 11], [44, 7.5], [49, 10], [47, 19], [33, 18.5]]);
    fill(c, tank, (x, y) => (!tank(x, y - 1) ? RC.hi : x < 38 || y < 11 ? RC.l : y < 16 ? RC.m : RC.d));
    // the fairing, clear of the front wheel, its belly pan, a white stripe, the lamp and the screen
    const fair = inPoly([[46, 8], [52, 6.2], [60, 9.5], [64.4, 15.5], [62.5, 16.6], [60.3, 16.9], [55.7, 16.9], [51.3, 18.5], [47.7, 21.5], [45.8, 24.5], [45, 28], [42, 26], [43, 19]]);
    fill(c, fair, (x, y) => (!fair(x, y - 1) || !fair(x - 1, y) ? RC.hi : y < 13 ? RC.l : y < 20 ? RC.m : RC.d));
    const belly = inPoly([[30, 32], [45, 27], [46.5, 30], [44, 35.5], [33, 35.5]]);
    fill(c, belly, (x, y) => (!belly(x, y - 1) ? RC.l : y < 33 ? RC.m : RC.d));
    for (let x = 44; x <= 62; x++) {
      const y = Math.round(13.4 + (x - 44) * 0.05);
      if (fair(x, y)) c.set(x, y, VAN.l);
      if (fair(x, y + 1)) c.set(x, y + 1, VAN.m);
    }
    const lamp = inPoly([[59, 11], [63.5, 15], [62.5, 16.6], [58.5, 13.6]]);
    fill(c, lamp, LAMP);
    const screen = inPoly([[47.5, 3], [53, 2], [59, 6.4], [52, 7.4]]);
    fill(c, screen, (x, y) => (!screen(x, y - 1) ? GLS.l : (x + y) % 6 === 0 ? GLS.l : GLS.m));
    bar(c, 43, 8, 47, 9, 2, DK);
    c.rect(29, 31, 32, 32, DK.l);
    // the mudguard that hugs the front wheel, and the fork in front of it
    each(c, (x, y) => {
      const d = Math.hypot(x - 58, y - 30),
        a = Math.atan2(y - 30, x - 58);
      if (d > 11.2 && d < 13.2 && a > -2.5 && a < -0.9) c.set(x, y, d < 12.2 ? RC.d : RC.l);
    });
    bar(c, 52, 15, 58, 30, 3, GD);
    disc(c, 58, 30, 1.8, (d, l) => (l > 0 ? HEA.l : HEA.d));
  });

  /* ---------- the moped: a teal step-through with a legshield, a basket in front ---------- */
  big('moped', 30, 22, 2, (c) => {
    // the exhaust and the engine under the cowl
    fill(c, inR(5, 31, 18, 34), (x, y) => (x < 7 ? DK.m : y === 31 ? SV.hi : y === 34 ? SV.d : SV.l));
    fill(c, inR(18, 28, 27, 35), (x, y) => (y % 2 ? DK.m : DK.d));
    // the rear cowl, round as an egg, the seat on it, the rack behind
    const cowl = inPoly([[4, 23], [7, 18], [14, 16], [24, 16], [28.5, 19.5], [29.5, 26], [27, 30], [20, 32.5], [10, 32.5], [5, 29]]);
    form(c, cowl, TEAL, -0.15);
    fill(c, cowl, (x, y) => (!cowl(x, y - 1) ? TEAL.hi : null));
    c.row(26, 8, 27, TEAL.d);
    const seat = inPoly([[6, 15.5], [9, 11.5], [25, 11.5], [28, 15.5]]);
    fill(c, seat, (x, y) => (!seat(x, y - 1) ? DK.l : y > 14 ? DK.d : DK.m));
    bar(c, 3, 13, 8, 13, 2, HEA);
    bar(c, 3, 13, 5, 18, 2, HEA);
    // the floor, the legshield, the steering head and its lamp, the bars, a mirror
    fill(c, inR(26, 29, 40, 33), (x, y) => (y === 29 ? DK.l : y === 30 ? DK.m : y === 33 ? TEAL.d : TEAL.m));
    const shield = inPoly([[35, 30], [39.5, 13], [44, 9], [47.5, 10], [46.5, 21], [43.5, 33.5], [35, 33.5]]);
    fill(c, shield, (x, y) => (!shield(x - 1, y) || !shield(x, y - 1) ? TEAL.hi : x < 41 ? TEAL.l : TEAL.m));
    bar(c, 47, 26, 47, 34, 2, HEA);
    const head = inPoly([[41, 5.5], [50, 4], [53, 6.5], [51.5, 9.5], [43, 10]]);
    fill(c, head, (x, y) => (!head(x, y - 1) ? TEAL.hi : y < 7 ? TEAL.l : TEAL.m));
    disc(c, 52.6, 7, 2.2, (d) => (d > 1.5 ? HEA.m : LAMP));
    bar(c, 37, 6.5, 42, 6.5, 3, DK);
    bar(c, 44, 5, 45, 2, 1.2, HEA);
    c.rect(43, 2, 46, 2, HEA.l);
    // the mudguard over the front wheel, the basket on its bracket
    const guard = inPoly([[40, 27.5], [45, 24.5], [51, 24.5], [55, 28.5], [54.6, 30.2], [50.5, 27.4], [45, 27.4], [41, 29.6]]);
    fill(c, guard, (x, y) => (!guard(x, y - 1) ? TEAL.hi : TEAL.m));
    bar(c, 52, 18, 52, 24, 2, HEA);
    fill(c, inR(50, 9, 57, 18), (x, y) => (y === 9 ? STR.hi : y === 10 ? CO.d : x === 50 ? STR.l : x === 57 ? STR.d : (x + 2 * y) % 4 < 2 ? STR.m : STR.d));
    // the small wheels
    wheel(c, 14, 34, 7, 4.2, HEA, 5);
    wheel(c, 47, 34, 7, 4.2, HEA, 5);
  });

  /* ---------- the bicycle: a blue racing bike, drop bars, open spoked wheels ---------- */
  const cycleAfter = (c) => {
    for (const cx of [21, 74]) openWheel(c, cx, 39, 13.2, 15.2, 18, HEA, HEA.d, 2.4);
    // the chain from the ring to the sprocket
    thread(c, [[44, 39.5], [21, 36.5]], DK.l);
    thread(c, [[44, 50.5], [21, 41.5]], DK.l);
    disc(c, 21, 39, 3, (d, l) => (d > 1.5 ? (l > 0 ? HEA.l : HEA.d) : HEA.hi));
  };
  big(
    'bicycle',
    32,
    20,
    3,
    (c) => {
      tyre(c, 21, 39, 16.2, 18);
      tyre(c, 74, 39, 16.2, 18);
      // the frame: stays, seat tube, top tube, down tube, head tube, fork
      bar(c, 44, 45, 21, 39, 3, MBL);
      bar(c, 37, 18, 21, 39, 3, MBL);
      bar(c, 44, 45, 37, 16, 3.4, MBL);
      bar(c, 37, 16, 66, 15, 3.4, MBL);
      bar(c, 68, 24, 44, 45, 4, MBL);
      bar(c, 66, 14, 68.5, 25, 4, MBL);
      bars(c, [[68, 24], [70.5, 32], [74, 39]], 3, MBL);
      // the seat post and the saddle
      bar(c, 37, 16, 36, 9, 2.4, SV);
      const saddle = inPoly([[27, 7], [39, 6], [42, 7.4], [37, 9.6], [29, 9.6]]);
      fill(c, saddle, (x, y) => (!saddle(x, y - 1) ? DK.l : DK.m));
      // the stem and the drop bars, a brake lever
      bar(c, 66, 14, 72, 12.5, 3, DK);
      bars(c, [[71, 12.5], [77, 12.5], [79.6, 16], [78.6, 21], [74.5, 22.2]], 3, DK);
      bar(c, 77, 13, 78, 18, 2, HEA);
      // the chain ring, its crank and the pedal
      disc(c, 44, 45, 6.2, (d, l, x, y) => (d > 5.2 ? ((x + y) % 2 ? HEA.d : HEA.m) : d > 4.2 ? HEA.l : d < 1.6 ? HEA.hi : Math.floor(((Math.atan2(y - 45, x - 44) + 7) * 10) / (2 * Math.PI)) % 2 ? DK.d : HEA.m));
      bar(c, 44, 45, 50, 51, 3, SV);
      fill(c, inR(46, 51, 54, 53), (x, y) => (y === 51 ? DK.l : DK.m));
    },
    { after: cycleAfter },
  );

  /* ---------- the kick scooter: a lime deck, fat wheels, a folding catch and a T-bar ---------- */
  big('kick-scooter', 16, 20, 3, (c) => {
    // the stem and its bar, a catch at the neck
    bar(c, 39, 38, 36, 9, 4, SV);
    fill(c, inR(34, 22, 39, 25), (x, y) => (y === 22 ? LIME.hi : y === 25 ? LIME.d : LIME.l));
    bar(c, 27, 6, 43, 6, 3.4, SV);
    bar(c, 27, 6, 31, 6, 4, DK);
    bar(c, 39, 6, 43, 6, 4, DK);
    // the neck, the fork, the folding catch
    const neck = inPoly([[32, 42], [36, 36], [42, 36], [41, 47], [32, 47]]);
    fill(c, neck, (x, y) => (!neck(x, y - 1) || !neck(x - 1, y) ? LIME.hi : x > 39 ? LIME.d : LIME.m));
    bar(c, 41, 38, 44, 41, 2.4, DK);
    bar(c, 40, 44, 39, 51, 3, SV);
    // the deck: a black grip on lime, and the brake over the back wheel
    fill(c, inR(9, 42, 37, 47), (x, y) => (y === 42 ? DK.l : y === 43 ? DK.m : y === 47 ? LIME.d : y === 44 ? LIME.l : LIME.m));
    each(c, (x, y) => {
      const d = Math.hypot(x - 9, y - 51),
        a = Math.atan2(y - 51, x - 9);
      if (d > 6.6 && d < 8.8 && a > -2.4 && a < -0.75) c.set(x, y, d < 7.6 ? SV.d : SV.l);
    });
    // the fat wheels
    for (const cx of [9, 39])
      disc(c, cx, 51, 6, (d, l) => (d > 3.6 ? (d > 5 && l > 0.3 ? TYRE.hi : l > 0.3 ? TYRE.l : l < -0.4 ? TYRE.dd : TYRE.d) : d > 2.6 ? (l > 0 ? LIME.l : LIME.d) : l > 0.5 && d > 0.8 ? SV.hi : SV.m));
  });

  /* ---------- the pram: a deep blue cot under a folding hood, a basket below, grey rims ---------- */
  big('pram', 20, 22, 3, (c) => {
    // the frame: the push bar from the back wheel, the strut to the front wheel, a joint
    bar(c, 14, 55, 9, 9, 3, DK);
    bar(c, 46, 56, 27, 40, 3, DK);
    disc(c, 6.5, 7, 3.2, (d, l) => (l > 0.2 ? DK.l : DK.d));
    // the basket under the cot
    const basket = inPoly([[18, 43], [42, 43], [39, 51], [22, 51]]);
    fill(c, basket, (x, y) => (!basket(x, y - 1) ? DK.l : y % 2 ? DK.d : DK.m));
    // the cot, the rim round its top
    const cot = (x, y) => y >= 25 && ((x - 32) / 18) ** 2 + ((y - 25) / 17) ** 2 <= 1;
    form(c, cot, NV, 0.1);
    c.rect(14, 25, 50, 26, NV.hi);
    c.row(26, 15, 49, CW.m);
    // the hood: a quarter dome over the head end, folded in three
    const hood = (x, y) => x <= 34 && y <= 26 && ((x - 34) / 22) ** 2 + ((y - 26) / 19) ** 2 <= 1;
    form(c, hood, NV, -0.2);
    each(c, (x, y) => {
      if (!hood(x, y)) return;
      const q = Math.sqrt(((x - 34) / 22) ** 2 + ((y - 26) / 19) ** 2);
      if (Math.abs(q - 0.5) < 0.04 || Math.abs(q - 0.76) < 0.035) c.set(x, y, NV.dd);
      else if (Math.abs(q - 0.55) < 0.03 || Math.abs(q - 0.8) < 0.03) c.set(x, y, NV.l);
    });
    c.col(34, 8, 25, NV.d);
    disc(c, 27, 40, 2.4, (d, l) => (l > 0 ? HEA.l : HEA.d));
    // the wheels
    wheel(c, 14, 55, 8, 5, HEA, 5);
    wheel(c, 46, 56, 7, 4.4, HEA, 5);
  });

  /* ---------- the wheelchair: a light chair with a blue seat, a great wheel with a rim to push it by ---------- */
  big(
    'wheelchair',
    22,
    22,
    3,
    (c) => {
      tyre(c, 24, 43, 18, 20);
      // the frame: the seat rail, the back with its handle, the hanger to the foot plate, the caster fork
      bar(c, 17, 37, 51, 37, 3, DK);
      bar(c, 18, 37, 16, 10, 3, DK);
      bar(c, 16, 10, 9, 11, 3, DK);
      bar(c, 9, 11, 12, 11, 4, KN);
      bar(c, 50, 37, 56, 52, 3, DK);
      bar(c, 50, 37, 51, 48, 3, DK);
      fill(c, inR(52, 52, 61, 54), (x, y) => (y === 52 ? DK.l : DK.m));
      bar(c, 51, 47, 53, 58, 2, DK);
      // the seat, the back, the arm rest on its posts
      const seat = rbox(17, 31, 49, 36, 1.5);
      fill(c, seat, (x, y) => (!seat(x, y - 1) ? NV.hi : y < 33 ? NV.l : NV.m));
      const back = rbox(17, 11, 23, 34, 1.5);
      fill(c, back, (x, y) => (!back(x - 1, y) || !back(x, y - 1) ? NV.l : x > 21 ? NV.d : NV.m));
      bar(c, 38, 26, 38, 31, 2, DK);
      fill(c, rbox(22, 23, 41, 26, 1), (x, y) => (y === 23 ? DK.l : DK.m));
      // the little caster
      disc(c, 53, 58, 5, (d, l) => (d > 2.4 ? (l > 0.3 ? TYRE.l : l < -0.4 ? TYRE.dd : TYRE.d) : d < 1 ? HEA.hi : HEA.m));
    },
    {
      after(c) {
        openWheel(c, 24, 43, 14.8, 17, 14, HEA, HEA.d, 2.7);
        // the rim it is pushed by, standing out from the wheel
        disc(c, 24, 43, 13.2, (d, l, x, y) => (d < 12 ? null : c.get(x, y) && c.get(x, y) !== K0 && c.get(x, y) !== HEA.d ? null : l > 0.4 ? SV.hi : l > -0.4 ? SV.l : SV.d));
      },
    },
  );

  /** A spoked wheel of an engine: a steel tyre, a rim and n spokes in p, a weight across from the crank, its pin at the
   * angle ph. */
  const spokeWheel = (c, cx, cy, R, p, n = 12, ph = 0.6) => {
    disc(c, cx, cy, R, (d, l, x, y) => {
      if (d > R - 1.2) return l > 0.2 ? HEA.l : l < -0.4 ? HEA.dd : HEA.d;
      if (d > R - 2.4) return l > 0 ? p.l : p.d;
      if (d < 2.6) return d < 1.5 ? p.l : p.m;
      const a = Math.atan2(y - cy, x - cx),
        off = Math.abs(((a - ph - Math.PI + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (off < 0.85 && d > 3.4) return d > R - 3.4 || off > 0.72 ? p.d : p.m;
      const k = ((a + 7 * Math.PI) * n) / (2 * Math.PI),
        s = Math.abs(k - Math.round(k));
      return s < 0.8 / ((2 * Math.PI * d) / n) ? (l > 0 ? p.l : p.m) : DK.dd;
    });
    disc(c, cx + Math.cos(ph) * R * 0.48, cy + Math.sin(ph) * R * 0.48, 1.6, (d, l) => (l > 0 ? HEA.hi : HEA.d));
  };

  /* ---------- the steam engine: black, red wheels and lining, brass bands and dome, its tender behind ---------- */
  big('steam-train', 64, 36, 2, (c) => {
    // the tender: a black box of coal on small red wheels
    fill(c, inR(6, 58, 36, 61), (x, y) => (y === 58 ? DK.l : DK.d));
    for (const cx of [12, 29]) spokeWheel(c, cx, 63, 6, RD, 8, 0.6);
    const tender = rbox(4, 30, 36, 58, 2);
    fill(c, tender, (x, y) => (!tender(x, y - 1) ? KN.l : x < 6 ? KN.m : y > 55 ? KN.dd : KN.d));
    fill(c, inR(7, 33, 33, 55), (x, y) => (x === 7 || x === 33 || y === 33 || y === 55 ? RD.m : null));
    lumps(c, [[10, 30, 4, 3], [16, 28, 5, 4], [23, 27, 5, 4.5], [30, 29, 4.5, 3.5], [34, 30.5, 2.5, 2]], DK, 0.1);
    fill(c, inR(36, 54, 41, 56), DK.m);
    // the cab: a roof that overhangs, a framed window, red lining
    const cab = rbox(40, 16, 62, 58, 1);
    fill(c, cab, (x, y) => (x < 42 ? KN.m : y > 55 ? KN.dd : KN.d));
    fill(c, inR(38, 11, 65, 15), (x, y) => (y === 11 ? KN.hi : y === 12 ? KN.l : y === 15 ? DK.dd : KN.m));
    fill(c, inR(45, 21, 57, 32), (x, y) => (x === 45 || y === 21 ? CR.l : x === 57 || y === 32 ? CR.d : null));
    glassIn(c, inR(46, 22, 56, 31), 3);
    fill(c, inR(43, 36, 59, 55), (x, y) => (x === 43 || x === 59 || y === 36 || y === 55 ? RD.m : null));
    // the boiler with its brass bands, the smoke box, the chimney, the dome and the safety valve
    lying(c, 62, 112, 24, 50, KN);
    for (const x0 of [76, 92, 106]) for (let y = 24; y <= 50; y++) c.row(y, x0, x0 + 1, band((y - 24) / 26, GD));
    lying(c, 112, 121, 22, 52, DK);
    for (let y = 22; y <= 52; y++) c.set(121, y, band((y - 22) / 30, HEA));
    upright(c, 116, 8, 22, () => 3.4, DK);
    upright(c, 116, 5, 8, () => 5, GD);
    each(c, (x, y) => y <= 24 && ((x - 92) / 6) ** 2 + ((y - 24) / 8.5) ** 2 <= 1 && c.set(x, y, toneOf(GD, litAt((x - 92) / 6, (y - 24) / 8.5 + 0.3))));
    upright(c, 70, 18, 24, () => 2.2, GD);
    upright(c, 64, 9, 16, () => 1.2, GD);
    // the running plate, the red valance under it, the buffer beam and its buffers, a lamp
    c.row(50, 40, 123, DK.l);
    c.row(51, 40, 123, DK.m);
    fill(c, inR(62, 52, 120, 55), (x, y) => (y === 52 ? RD.l : y === 55 ? RD.d : RD.m));
    fill(c, inR(118, 48, 123, 60), (x, y) => (y === 48 || x === 118 ? RD.l : y === 60 ? RD.d : RD.m));
    fill(c, inR(123, 51, 125, 55), (x, y) => (y === 51 ? HEA.hi : y === 55 ? HEA.d : HEA.l));
    fill(c, inR(116, 43, 120, 47), (x, y) => (y === 43 ? CW.hi : x === 120 ? CW.d : CW.l));
    // the steps under the cab
    fill(c, inR(40, 58, 45, 63), (x, y) => (y === 58 || y === 62 ? DK.l : x === 40 || x === 45 ? DK.m : null));
    // the cylinder, the wheels, the rods
    fill(c, rbox(102, 54, 119, 64, 2), (x, y) => (x < 104 || x > 117 ? HEA.d : y === 54 ? HEA.hi : y < 58 ? HEA.l : y < 62 ? HEA.m : HEA.d));
    for (const cx of [50, 72, 94]) spokeWheel(c, cx, 59, 10, RD, 12, 0.6);
    const pin = (cx) => [cx + Math.cos(0.6) * 4.8, 59 + Math.sin(0.6) * 4.8];
    bar(c, ...pin(50), ...pin(94), 3, SV);
    bar(c, 103, 58.5, ...pin(72), 2.6, SV);
    for (const cx of [50, 72, 94]) disc(c, ...pin(cx), 1.6, (d, l) => (l > 0 ? HEA.hi : HEA.d));
  });

  /* ---------- the metro car: white, a blue band, wide doors, a sloping glass front ---------- */
  big('metro-train', 80, 30, 2, (c) => {
    const body = (x, y) => rbox(3, 6, 150, 48, 4)(x, y) || inPoly([[140, 6], [148, 6], [152, 9], [155.4, 16], [156.4, 26], [156.4, 46], [154, 48.4], [140, 48.4]])(x, y);
    fill(c, body, (x, y) => (!body(x, y - 1) ? VAN.hi : y < 10 ? VAN.l : y < 38 ? VAN.l : y < 44 ? VAN.m : VAN.d));
    c.col(3, 9, 45, VAN.hi);
    // the window band and the windows in it
    for (const [x0, x1] of [[8, 34], [60, 96], [122, 138]]) {
      glassIn(c, rbox(x0, 13, x1, 27, 2), x0);
      for (let x = x0 + 12; x < x1 - 4; x += 12) c.col(x, 13, 27, VAN.m);
    }
    // the blue band, a grey line under the windows
    c.row(29, 4, 155, VAN.m);
    fill(c, inR(3, 32, 157, 36, body), (x, y) => (y === 32 ? BL.l : y === 36 ? BL.d : BL.m));
    // two pairs of doors, each leaf with a tall window
    for (const x0 of [38, 100]) {
      fill(c, inR(x0, 11, x0 + 17, 46), (x, y) => (x === x0 || x === x0 + 17 || y === 11 ? DK.m : x === x0 + 8 || x === x0 + 9 ? VAN.d : null));
      glassIn(c, rbox(x0 + 2, 14, x0 + 7, 29, 1), x0);
      glassIn(c, rbox(x0 + 10, 14, x0 + 15, 29, 1), x0 + 3);
    }
    // the front: a deep windscreen, a dark board above it, lamps below
    const screen = inPoly([[143, 10], [150, 10], [153.8, 16.5], [154.8, 27], [143, 27]]);
    glassIn(c, screen, 7);
    c.rect(141, 8, 148, 9, DK.m);
    fill(c, inR(151, 39, 155, 41, body), LAMP);
    c.col(140, 9, 46, VAN.m);
    // gear on the roof, the underframe, the bogies and their wheels
    for (const x0 of [50, 92]) fill(c, rbox(x0, 2, x0 + 22, 6, 1), (x, y) => (y === 2 ? HEA.hi : y === 6 ? HEA.d : HEA.l));
    fill(c, inR(8, 46, 150, 49), (x, y) => (y === 46 ? DK.l : DK.m));
    for (const x0 of [14, 110]) {
      for (const cx of [x0 + 7, x0 + 25]) wheel(c, cx, 51.5, 5.5, 3.2, HEA, 5);
      fill(c, rbox(x0, 46, x0 + 32, 51, 1), (x, y) => (y === 46 ? DK.l : y === 51 ? DK.d : DK.m));
      c.rect(x0 + 14, 50, x0 + 18, 53, DK.d);
    }
    fill(c, inR(2, 40, 3, 44), DK.m);
  });

  /* ---------- the airliner: white, a blue line and a blue tail, wheels down on the ground ---------- */
  big('airplane', 64, 24, 2, (c) => {
    // the tail fin and the tail plane
    const fin = inPoly([[6, 17.5], [3.6, 3], [12, 3], [28.5, 17.5]]);
    fill(c, fin, (x, y) => (!fin(x + 1, y) || !fin(x, y - 1) ? BL.l : x < 9 ? BL.d : BL.m));
    // the body
    const body = inPoly([[6, 17], [108, 17], [113, 17.6], [118, 19.2], [122, 21.6], [124.6, 24.6], [123.8, 27], [120, 29.6], [114, 31], [30, 31], [20, 28.5], [12, 25], [6, 21]]);
    fill(c, body, (x, y) => (!body(x, y - 1) ? VAN.hi : y < 20 ? VAN.l : y < 25 ? VAN.l : y < 28 ? VAN.m : HEA.l));
    // the blue line along it, the windows, the cockpit, two doors
    for (let x = 10; x <= 121; x++) {
      const y0 = x > 112 ? 25 + Math.round((x - 112) * 0.12) : 25;
      if (body(x, y0)) c.set(x, y0, BL.m);
      if (body(x, y0 + 1)) c.set(x, y0 + 1, BL.d);
    }
    for (let x = 32; x <= 100; x += 4) c.rect(x, 21, x + 1, 22, GLS.d);
    const cockpit = inPoly([[110, 19.6], [116.6, 19.6], [119.4, 21.8], [110, 21.8]]);
    glassIn(c, cockpit, 1);
    c.col(114, 19, 21, VAN.m);
    for (const x0 of [103, 25]) fill(c, inR(x0, 18, x0 + 3, 27), (x, y) => (x === x0 || x === x0 + 3 || y === 18 ? HEA.m : null));
    const tp = inPoly([[2.6, 21], [20, 21.6], [22, 23], [5, 23.6]]);
    fill(c, tp, (x, y) => (y < 22 ? VAN.hi : HEA.l));
    // the wing, its engine slung under it on a pylon
    const wing = inPoly([[44, 29.6], [80, 29.6], [86, 33.2], [50, 33.2]]);
    fill(c, wing, (x, y) => (y < 31 ? VAN.l : y < 33 ? VAN.m : HEA.m));
    fill(c, inR(70, 33, 74, 35), HEA.d);
    const pod = rbox(60, 34, 84, 41, 3.5);
    fill(c, pod, (x, y) => (!pod(x, y - 1) ? VAN.hi : x > 81 ? HEA.d : y < 37 ? VAN.l : y < 40 ? VAN.m : HEA.m));
    fill(c, inR(82, 35, 84, 40, pod), (x, y) => (x === 82 ? HEA.l : DK.m));
    fill(c, inR(56, 36, 60, 39), (x, y) => (x === 56 ? HEA.d : HEA.m));
    // the wheels: two under the wing, one under the nose
    bar(c, 50, 32, 50, 40, 2, HEA);
    bar(c, 112, 30, 112, 40, 2, HEA);
    for (const cx of [47, 53, 112]) disc(c, cx, 42, 3, (d, l) => (d < 1 ? HEA.l : l > 0.3 ? TYRE.l : TYRE.d));
  });

  /* ---------- the small plane: a red biplane resting nose up on its wheels and its tail skid ---------- */
  big('small-plane', 44, 20, 2, (c) => {
    const A = 0.21,
      ca = Math.cos(A),
      sa = Math.sin(A),
      P = (u, v) => [8 + u * ca + v * sa, 32.6 - u * sa + v * ca],
      shape = (pts) => inPoly(pts.map(([u, v]) => P(u, v)));
    // the wheel's legs, the tail skid
    bar(c, ...P(46, 5.5), ...P(50, 15), 2, DK);
    bar(c, ...P(54, 5.2), ...P(50, 15), 2, DK);
    bar(c, ...P(4, 1.4), ...P(2, 10), 1.6, DK);
    // the lower wing, the body, the cowl
    const lower = shape([[30, 5.6], [36, 4.6], [45, 3.8], [50, 4], [52.4, 5.2], [51.4, 6.6], [45, 6.8], [36, 6.8], [30, 6.4]]);
    fill(c, lower, (x, y) => (!lower(x, y - 1) ? RC.l : RC.d));
    const tail = shape([[0, -1.4], [-1, -9], [1, -11], [6, -10.6], [12, -2.8]]);
    fill(c, tail, (x, y) => (!tail(x, y - 1) || !tail(x - 1, y) ? RC.hi : RC.m));
    const body = shape([[0, -1.4], [10, -2.8], [38, -5.2], [58, -5.8], [66, -5.8], [70, -4.4], [72, -1], [72, 1], [70, 4.4], [66, 5.8], [58, 5.8], [38, 4.8], [10, 2.4], [0, 1]]);
    const cowl = (x, y) => {
      const [u] = [(x - 8) * ca - (y - 32.6) * sa];
      return u > 60;
    };
    each(c, (x, y) => {
      if (!body(x, y)) return;
      const v = (x - 8) * sa + (y - 32.6) * ca,
        u = (x - 8) * ca - (y - 32.6) * sa,
        w = u < 10 ? 2.4 : u < 38 ? 2.4 + ((u - 10) / 28) * 2.6 : 5.6,
        t = v / w;
      const p = cowl(x, y) ? SV : RC;
      c.set(x, y, !body(x, y - 1) ? p.hi : t < -0.5 ? p.l : t < 0.35 ? p.m : t < 0.75 ? p.d : p.dd);
    });
    const ring = shape([[60, -5.9], [61.6, -5.9], [61.6, 5.9], [60, 5.9]]);
    fill(c, ring, SV.d);
    const tp = shape([[-2, -0.2], [4, -1.2], [14, -1], [14, 0.6], [4, 1], [-2, 0.6]]);
    fill(c, tp, (x, y) => (!tp(x, y - 1) ? RC.l : RC.d));
    // the cockpit and its little screen
    const pit = shape([[28, -4.9], [36, -5.3], [36, -3.4], [28, -3.2]]);
    fill(c, pit, DK.dd);
    const scr = shape([[36, -5.3], [38, -8.6], [39.6, -8.4], [38.4, -5.4]]);
    fill(c, scr, (x, y) => (!scr(x - 1, y) ? GL.hi : GL.l));
    // the upper wing, the struts between the wings and above the body
    bar(c, ...P(36, -11.4), ...P(34, 4.9), 2, WD);
    bar(c, ...P(50, -11.3), ...P(48, 4.1), 2, WD);
    bar(c, ...P(44, -5.3), ...P(46, -11.2), 1.6, DK);
    const upper = shape([[32, -12.2], [38, -13.2], [47, -14.3], [52, -14.1], [54.4, -12.8], [53.6, -11.4], [47, -11.2], [38, -11.4], [32, -11.8]]);
    fill(c, upper, (x, y) => (!upper(x, y - 1) ? RC.hi : !upper(x, y + 1) ? RC.d : RC.l));
    // the propeller, upright and still, on its spinner
    bar(c, ...P(73.6, -13), ...P(73.6, 13), 2.2, WD);
    disc(c, ...P(73.2, 0), 2.4, (d, l) => (l > 0.2 ? SV.hi : SV.m));
    // the wheel
    disc(c, ...P(50, 15), 5, (d, l) => (d < 1.5 ? HEA.d : d < 3 ? (l > 0 ? HEA.l : HEA.m) : l > 0.3 ? TYRE.l : l < -0.4 ? TYRE.dd : TYRE.d));
  });

  /* ---------- the helicopter: blue over white, a glass nose, skids, a long blade above ---------- */
  big('helicopter', 52, 24, 2, (c) => {
    // the tail boom, the fin, its little rotor, the small wing on the tail
    const boom = inPoly([[36, 17.5], [12, 20.8], [7, 21.4], [7, 25.2], [12, 25.4], [36, 31]]);
    fill(c, boom, (x, y) => (!boom(x, y - 1) ? MBL.hi : y < 23 ? MBL.l : y < 27 ? MBL.m : MBL.d));
    const fin = inPoly([[5, 7.5], [9.5, 7.5], [16, 21], [14, 26], [5, 26]]);
    fill(c, fin, (x, y) => (!fin(x, y - 1) || !fin(x - 1, y) ? MBL.hi : x < 9 ? MBL.l : MBL.m));
    fill(c, inR(14, 24, 24, 26), (x, y) => (y === 24 ? MBL.l : MBL.d));
    bar(c, 3, 10, 16, 20, 2, DK);
    disc(c, 9.5, 15, 1.6, (d, l) => (l > 0 ? HEA.hi : HEA.d));
    // the skids and their legs
    bar(c, 38, 43, 40, 35, 2.6, HEA);
    bar(c, 68, 43, 66, 35, 2.6, HEA);
    bars(c, [[26, 43.5], [77, 43.5], [82, 40]], 3, HEA);
    // the cabin: blue above, white below, a glass nose and a door window
    const cab = inPoly([[34, 18], [44, 13], [66, 12], [80, 13.5], [90, 18], [95, 25], [94.4, 31], [88, 36], [72, 38.4], [44, 38.4], [36, 34.4], [33, 26]]);
    fill(c, cab, (x, y) => (!cab(x, y - 1) ? MBL.hi : y < 17 ? MBL.l : y < 29 ? MBL.m : y < 31 ? VAN.hi : y < 36 ? VAN.l : VAN.m));
    c.row(29, 33, 95, MBL.d);
    const glass = inPoly([[70, 13.6], [80, 14], [89, 18.6], [94, 25.5], [93.4, 29], [86, 29], [76, 25], [70, 24]]);
    glassIn(c, glass, 2);
    c.col(79, 14, 25, MBL.d);
    glassIn(c, rbox(50, 16, 64, 26, 2), 6);
    fill(c, inR(47, 14, 67, 37), (x, y) => (x === 47 || x === 67 ? MBL.dd : null));
    c.rect(61, 31, 63, 32, DK.m);
    // the engine on top, its intake, the mast, the hub and the long blade
    const eng = rbox(42, 7, 74, 13, 3);
    fill(c, eng, (x, y) => (!eng(x, y - 1) ? MBL.l : y < 10 ? MBL.m : MBL.d));
    for (let y = 9; y <= 11; y++) c.row(y, 66, 71, y % 2 ? DK.d : DK.m);
    c.rect(41, 9, 43, 11, DK.m);
    c.rect(58, 3, 60, 7, DK.m);
    fill(c, inR(53, 3, 65, 5), (x, y) => (y === 3 ? HEA.hi : HEA.m));
    bars(c, [[4, 4.2], [30, 3.2], [54, 3]], 2, DK);
    bars(c, [[64, 3], [80, 3.2], [100, 4.2]], 2, DK);
  });

  /* ---------- the rocket: white, standing on three red fins, a red nose, a round window ---------- */
  big('rocket', 20, 48, 2, (c) => {
    // the nozzle under it
    upright(c, 20, 80, 88, (y) => 5 + ((y - 80) / 8) * 2.4, HEA);
    for (let y = 80; y <= 88; y += 4) c.row(y, 14, 26, HEA.d);
    // the body and the nose
    upright(c, 20, 20, 81, () => 8, VAN);
    upright(c, 20, 2, 19, (y) => 8 * (1 - (1 - (y - 1.5) / 18) ** 2), RC);
    c.row(20, 12, 28, VAN.d);
    for (const y of [48, 66]) {
      c.row(y, 12, 28, VAN.m);
      c.row(y + 1, 12, 28, VAN.hi);
    }
    // the round window
    disc(c, 20, 34, 4.6, (d, l) => (d > 3.4 ? (l > 0 ? HEA.hi : HEA.d) : d < 1.2 && l > 0 ? GL.hi : l > 0.4 ? GLS.l : l > -0.3 ? GLS.m : GLS.d));
    // the fins: two side on, one edge on in front
    const left = inPoly([[12.5, 61], [3, 79], [3, 92.4], [12.5, 84]]),
      right = inPoly([[27.5, 61], [37, 79], [37, 92.4], [27.5, 84]]);
    fill(c, left, (x, y) => (!left(x - 1, y) || !left(x, y - 1) ? RC.hi : RC.l));
    fill(c, right, (x, y) => (!right(x + 1, y) ? RC.dd : RC.d));
    fill(c, inR(18, 68, 22, 92), (x, y) => (x === 18 ? RC.hi : x === 22 ? RC.d : RC.m));
  });

  /* ---------- the submersible: an orange hull on skids, a great glass dome in front, lamps and a folded arm ---------- */
  big('submarine', 56, 22, 2, (c) => {
    // the skids and their legs, the thruster in its duct, the fins
    bar(c, 30, 39, 32, 32, 2.6, HEA);
    bar(c, 80, 39, 78, 32, 2.6, HEA);
    bars(c, [[20, 39.5], [90, 39.5], [95, 36]], 3, HEA);
    const topFin = inPoly([[10, 11], [13, 4], [19, 4], [19, 11]]),
      lowFin = inPoly([[10, 33], [13, 37], [19, 37], [19, 33]]);
    fill(c, topFin, (x, y) => (!topFin(x, y - 1) ? OR.hi : OR.d));
    fill(c, lowFin, (x, y) => (!lowFin(x, y - 1) ? VAN.l : VAN.d));
    // the hull: orange above, white below
    const hull = rbox(8, 10, 104, 34, 12);
    fill(c, hull, (x, y) => (!hull(x, y - 1) ? OR.hi : y < 14 ? OR.l : y < 25 ? OR.m : y === 25 ? OR.d : y < 30 ? VAN.l : y < 33 ? VAN.m : VAN.d));
    for (const x of [32, 70]) c.col(x, 11, 24, OR.d);
    for (const x of [36, 48, 60]) c.set(x, 27, HEA.d);
    const duct = rbox(2, 13, 12, 31, 3);
    fill(c, duct, (x, y) => (x > 3 && x < 11 && y > 15 && y < 29 ? (y % 3 ? DK.d : DK.m) : !duct(x, y - 1) ? HEA.hi : HEA.m));
    // the sail with its hatch
    const sail = rbox(44, 4, 66, 13, 4);
    fill(c, sail, (x, y) => (!sail(x, y - 1) ? OR.hi : y < 7 ? OR.l : OR.m));
    fill(c, rbox(51, 2, 59, 4, 1), (x, y) => (y === 2 ? HEA.hi : HEA.m));
    // lamps over and under the dome, the folded arm
    fill(c, inR(82, 6, 91, 9), (x, y) => (x > 89 ? LAMP : y === 6 ? HEA.hi : HEA.m));
    bars(c, [[80, 31], [92, 37], [99, 34]], 2.4, DK);
    bar(c, 99, 34, 102, 31, 1.6, HEA);
    bar(c, 99, 34, 103, 35, 1.6, HEA);
    // the dome of glass at the bow
    disc(c, 97, 22, 9.4, (d, l) =>
      d > 7.6 ? (l > 0.1 ? HEA.hi : HEA.d) : d < 6 && d > 4.6 && l > 0.55 ? GL.hi : l > 0.45 ? GLS.l : l > -0.2 ? GLS.m : GLS.d,
    );
  });

  /* ---------- the sea kayak: long and yellow, seen a little from above, its cockpit open, the paddle on its deck ---------- */
  big('kayak', 50, 14, 2, (c) => {
    const t = (x) => (x - 50) / 47,
      top = (x) => 13 - 3 * t(x) ** 4, // the edge between deck and side
      deck = (x) => 3.2 * Math.max(0, 1 - t(x) ** 2) ** 0.7, // how much of the deck shows above it
      keel = (x) => top(x) + 11 * Math.max(0, 1 - t(x) ** 2) ** 0.85;
    each(c, (x, y) => {
      if (x < 3 || x > 97) return;
      const y0 = top(x) - deck(x),
        y1 = keel(x);
      if (y < y0 - 0.5 || y > y1 + 0.5) return;
      if (y < top(x) - 0.5) c.set(x, y, y < y0 + 0.6 ? YL.hi : YL.l);
      else if (y < top(x) + 0.5) c.set(x, y, YL.dd);
      else c.set(x, y, y > y1 - 0.6 ? YL.dd : y < top(x) + 3 ? YL.m : y < top(x) + 7 ? YL.d : YL.dd);
    });
    // the cockpit: a dark hole in a black rim, a little raised
    each(c, (x, y) => {
      const q = ((x - 51) / 8.5) ** 2 + ((y - 10.2) / 2.3) ** 2;
      if (q <= 1) c.set(x, y, q < 0.5 ? DK.dd : y < 10 ? DK.l : DK.m);
    });
    // deck lines fore and aft
    for (const [x0, x1] of [[64, 84], [16, 37]]) for (let x = x0; x <= x1; x += 3) c.set(x, Math.round(top(x) - deck(x) * 0.5), DK.m);
    // the paddle laid along the deck: a pale shaft, one blade flat, the other turned edge on
    bar(c, 24, 8.4, 77, 7.6, 1.8, SV);
    each(c, (x, y) => {
      if (((x - 18) / 7) ** 2 + ((y - 8.6) / 2.4) ** 2 <= 1) c.set(x, y, y < 8 ? NV.l : y < 10 ? NV.m : NV.d);
    });
    bar(c, 77, 7.6, 90, 7.2, 1.6, NV);
  });

  /* ---------- the street ---------- */
  const OFF = { r: T('#7a4040', '#5e3030', '#4a2626', '#381c1e', '#281416'), a: T('#86703c', '#6a5630', '#544426', '#40321e', '#2e2416'), g: T('#4e7258', '#3a5a44', '#2c4836', '#20362a', '#16261e') },
    GREEN = T('#e8ffd8', '#a8f088', '#6cd058', '#48a040', '#2e7030'), // a green lamp, lit
    AMBER = T('#fff2c0', '#ffd060', '#f0a030', '#c07424', '#80501c'), // an amber lamp, lit
    RED = T('#ffd8c8', '#ff8a6a', '#e84a3a', '#b02a2a', '#701c20'), // a red lamp, lit
    BRICK = T('#d88a6a', '#b4583e', '#8e4030', '#6a2e26', '#4a201c'),
    KG = T('#9cc4a4', '#6a9a78', '#4a7a5a', '#345a42', '#22402e'), // kiosk green
    BINGR = T('#8cb890', '#5e9068', '#406e4c', '#2e5038', '#1e3626'),
    MTR = T('#a8c4b0', '#7a9a84', '#587866', '#3e584a', '#2a3e34');

  /** A post standing from y0 to the foot y1 about cx, half across, on a flange. */
  const post = (c, cx, y0, y1, half, p = HEA) => {
    upright(c, cx, y0, y1, () => half, p);
    upright(c, cx, y1 - 2, y1, () => half + 2, p);
    c.row(y1 - 2, Math.ceil(cx - half - 2), Math.floor(cx + half + 2), p.l);
  };
  /** A signal lamp about cx, cy, r across: lit (bright within, a small square of light up to its left) or dark; the
   * shadow of its visor over its top. */
  const lamp = (c, cx, cy, r, p, lit) =>
    disc(c, cx, cy, r + 1.3, (d, l, x, y) => {
      if (d > r) return y < cy - 0.4 ? (d > r + 0.7 ? DK.l : DK.dd) : null;
      const glint = x - cx >= -1.6 && x - cx <= 0.1 && y - cy >= -1.6 && y - cy <= 0.1;
      if (!lit) return glint && x - cx < -0.5 && y - cy < -0.5 ? p.l : y < cy - r * 0.55 ? p.dd : l > 0.2 ? p.m : p.d;
      return glint ? p.hi : y < cy - r * 0.6 ? p.d : d < r - 0.9 ? p.l : p.m;
    });
  /** Fill a sign's face: lit along its upper left edge, darker along its lower right one. */
  const face = (c, test, p) => fill(c, test, (x, y) => (!test(x - 1, y) || !test(x, y - 1) ? p.hi : !test(x + 1, y) || !test(x, y + 1) ? p.d : p.m));
  /** The ring of a test that lies within w of its edge. */
  const rim = (test, w) => (x, y) => test(x, y) && (!test(x - w, y) || !test(x + w, y) || !test(x, y - w) || !test(x, y + w) || !test(x - w, y - w) || !test(x + w, y + w) || !test(x - w, y + w) || !test(x + w, y - w));

  /** The bare back of a sign: its plate in grey metal, a lip round it, the post up its middle held by two clamps. */
  const bareBack = (c, test, cx, y0, y1, half, clamps) => {
    fill(c, test, (x, y) => (rim(test, 1)(x, y) ? (x < cx ? HEA.l : HEA.m) : x < cx - 4 ? HEA.m : HEA.d));
    upright(c, cx, y0, y1, () => half, HEA);
    for (const y of clamps) fill(c, inR(Math.round(cx - half - 1.6), y, Math.round(cx + half + 1.6), y + 1), (x, yy) => (yy === y ? HEA.hi : DK.l));
  };

  /* ---------- the traffic lights ---------- */
  big('traffic-light-red', 12, 44, 2, (c) => {
    post(c, 11.5, 33, 85, 2, HEA);
    const board = rbox(2, 2, 21, 34, 2);
    fill(c, board, (x, y) => (rim(board, 1.5)(x, y) ? (x < 6 || y < 6 ? CW.hi : CW.l) : DK.d));
    const head = rbox(6, 4, 17, 32, 2);
    fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? DK.l : DK.m));
    lamp(c, 11.5, 9.5, 3.2, RED, true);
    lamp(c, 11.5, 18.5, 3.2, OFF.a, false);
    lamp(c, 11.5, 27.5, 3.2, OFF.g, false);
  }, {
    rear(c) {
      post(c, 11.5, 22, 85, 2, HEA);
      const board = rbox(2, 2, 21, 34, 2);
      fill(c, board, (x, y) => (rim(board, 1)(x, y) ? DK.l : x < 8 ? DK.m : DK.d));
      upright(c, 11.5, 14, 30, () => 2, HEA);
      for (const y of [16, 27]) fill(c, inR(8, y, 15, y + 1), (x, yy) => (yy === y ? HEA.hi : DK.l));
    },
  });
  big('traffic-light-amber', 30, 44, 2, (c) => {
    post(c, 8, 8, 85, 2.4, HEA);
    bar(c, 8, 9.5, 56, 9, 3.2, HEA);
    fill(c, inR(5, 5, 11, 7), (x, y) => (y === 5 ? HEA.hi : HEA.m));
    c.rect(41, 11, 42, 14, DK.m);
    const head = rbox(25, 14, 57, 26, 2);
    fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? TXY.hi : y > 24 ? TXY.d : TXY.l));
    fill(c, rbox(27, 16, 55, 24, 1.5), DK.d);
    lamp(c, 31.5, 20.2, 3.2, OFF.r, false);
    lamp(c, 41.2, 20.2, 3.2, AMBER, true);
    lamp(c, 50.9, 20.2, 3.2, OFF.g, false);
  }, {
    rear(c) {
      // seen from behind, the post stands on the right and the arm reaches left
      post(c, 51, 8, 85, 2.4, HEA);
      bar(c, 51, 9.5, 3, 9, 3.2, HEA);
      fill(c, inR(48, 5, 54, 7), (x, y) => (y === 5 ? HEA.hi : HEA.m));
      c.rect(17, 11, 18, 14, DK.m);
      const head = rbox(2, 14, 34, 26, 2);
      fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? TXY.hi : y > 24 ? TXY.d : TXY.m));
      for (const x of [11, 25]) c.col(x, 15, 25, TXY.d);
    },
  });
  big('traffic-light-green', 14, 44, 2, (c) => {
    post(c, 13, 30, 85, 2.2, KN);
    const head = rbox(6, 2, 20, 30, 2);
    fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? KN.l : KN.d));
    lamp(c, 13, 7.6, 3.3, OFF.r, false);
    lamp(c, 13, 16, 3.3, OFF.a, false);
    lamp(c, 13, 24.4, 3.3, GREEN, true);
    // a second, smaller head low on the post, for those who wait under it
    c.rect(15, 49, 17, 51, DK.m);
    const low = rbox(17, 43, 25, 65, 1.5);
    fill(c, low, (x, y) => (!low(x - 1, y) || !low(x, y - 1) ? KN.l : KN.d));
    lamp(c, 21, 48, 2.4, OFF.r, false);
    lamp(c, 21, 54, 2.4, OFF.a, false);
    lamp(c, 21, 60, 2.4, GREEN, true);
  }, {
    rear(c) {
      // seen from behind, the low head hangs on the left of the post
      post(c, 14, 30, 85, 2.2, KN);
      for (const [x0, y0, x1, y1] of [[7, 2, 21, 30], [2, 43, 10, 65]]) {
        const h = rbox(x0, y0, x1, y1, 2);
        fill(c, h, (x, y) => (!h(x - 1, y) || !h(x, y - 1) ? KN.l : KN.m));
        c.col(Math.round((x0 + x1) / 2), y0 + 2, y1 - 2, KN.d);
      }
      c.rect(10, 49, 12, 51, DK.m);
    },
  });

  /* ---------- signs on posts ---------- */
  const oct = (cx, cy, h) => (x, y) => Math.abs(x - cx) <= h && Math.abs(y - cy) <= h && Math.abs(x - cx) + Math.abs(y - cy) <= h * 1.4142;
  big('stop-sign', 14, 40, 2, (c) => {
    post(c, 13.5, 24, 77, 1.6, HEA);
    const outer = oct(13.5, 13.5, 10.6),
      inner = oct(13.5, 13.5, 9);
    fill(c, outer, (x, y) => (inner(x, y) ? null : x + y < 25 ? CW.hi : CW.m));
    face(c, inner, RC);
    fill(c, oct(13.5, 13.5, 7.2), (x, y) => (x + y < 22 && !oct(13.5, 13.5, 6.4)(x, y) ? RC.l : null));
  }, {
    rear(c) {
      post(c, 13.5, 24, 77, 1.6, HEA);
      bareBack(c, oct(13.5, 13.5, 10.6), 13.5, 5, 24, 1.6, [7, 19]);
    },
  });
  const tri = (cx, y0, y1, half) => (x, y) => y >= y0 && y <= y1 && Math.abs(x - cx) <= ((y - y0) / (y1 - y0)) * half;
  big('road-warning-sign', 18, 40, 2, (c) => {
    post(c, 17.5, 30, 77, 1.6, HEA);
    const outer = tri(17.5, 2.5, 31, 15),
      inner = tri(17.5, 7.6, 28.5, 11);
    fill(c, outer, (x, y) => (inner(x, y) ? null : x < 17 && y < 24 ? RC.l : RC.m));
    fill(c, inner, (x, y) => (y > 27 ? YL.m : YL.l));
    // a moose on the road, its head low
    const M = DK.dd,
      blob = (cx, cy, rx, ry) => each(c, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && c.set(x, y, M));
    blob(21, 22.5, 5.2, 2.6);
    blob(17.6, 21.2, 2.7, 2.3);
    bar(c, 16.5, 21, 14.6, 20.6, 2.6, { l: M, m: M, d: M });
    blob(13.3, 21.6, 2.4, 1.3);
    c.set(11, 22, M);
    blob(14.8, 18.6, 2, 0.9);
    for (const [x, y] of [[13, 17], [14.6, 17], [16.4, 17.4]]) c.set(x, y, M);
    for (const x of [16.6, 18.2, 23, 24.6]) bar(c, x, 24, x + (x < 20 ? -0.4 : 0.4), 28, 1.3, { l: M, m: M, d: M });
  }, {
    rear(c) {
      post(c, 17.5, 30, 77, 1.6, HEA);
      bareBack(c, tri(17.5, 2.5, 31, 15), 17.5, 12, 30, 1.6, [14, 26]);
    },
  });
  big('crossing-sign', 16, 40, 2, (c) => {
    post(c, 15.5, 28, 77, 1.6, HEA);
    const sq = rbox(2, 2, 29, 29, 2.5);
    fill(c, sq, (x, y) => (rim(sq, 1)(x, y) ? CW.l : x + y < 18 ? BL.l : BL.m));
    const t = tri(15.5, 5, 26, 11);
    fill(c, t, CW.hi);
    // someone walking, on a line of ground
    disc(c, 16, 10.6, 1.6, DK.dd);
    bar(c, 15.6, 12.6, 14.4, 18.2, 2.4, DK);
    bar(c, 15.6, 13.6, 18.2, 16.4, 1.6, DK);
    bar(c, 15, 13.6, 12.4, 16, 1.6, DK);
    bar(c, 14.4, 18.2, 17.6, 23.2, 1.8, DK);
    bar(c, 14.4, 18.2, 11.4, 23.2, 1.8, DK);
    c.row(24, 8, 23, DK.d);
  }, {
    rear(c) {
      post(c, 15.5, 28, 77, 1.6, HEA);
      bareBack(c, rbox(2, 2, 29, 29, 2.5), 15.5, 4, 28, 1.6, [6, 24]);
    },
  });
  big('speed-limit-sign', 16, 40, 2, (c) => {
    post(c, 15.5, 28, 77, 1.6, HEA);
    disc(c, 15.5, 15.5, 13.4, (d, l) => (d > 10 ? (l > 0.4 ? RC.l : l < -0.4 ? RC.d : RC.m) : l > 0 ? CW.hi : CW.l));
    // a dial: an arc with its marks, a needle, the pin it turns on
    each(c, (x, y) => {
      const d = Math.hypot(x - 15.5, y - 18.5),
        a = Math.atan2(y - 18.5, x - 15.5);
      if (a < -0.25 && a > -2.9 && d > 6 && d < 7.2) c.set(x, y, DK.d);
    });
    for (const a of [-2.7, -2.1, -1.57, -1.05, -0.45]) c.line(15.5 + Math.cos(a) * 4.4, 18.5 + Math.sin(a) * 4.4, 15.5 + Math.cos(a) * 5.4, 18.5 + Math.sin(a) * 5.4, DK.d);
    bar(c, 15.5, 18.5, 19.8, 13.2, 1.6, RC);
    c.rect(15, 18, 16, 19, DK.dd);
  }, {
    rear(c) {
      post(c, 15.5, 28, 77, 1.6, HEA);
      bareBack(c, (x, y) => Math.hypot(x - 15.5, y - 15.5) <= 13.4, 15.5, 4, 28, 1.6, [7, 23]);
    },
  });
  big('one-way-sign', 22, 38, 2, (c) => {
    post(c, 21.5, 22, 73, 1.6, HEA);
    const sign = rbox(2, 4, 41, 24, 2);
    fill(c, sign, (x, y) => (rim(sign, 1)(x, y) ? CW.l : x + y < 20 ? BL.l : BL.m));
    const arrow = inPoly([[8, 12], [27, 12], [27, 8], [36, 14], [27, 20], [27, 16], [8, 16]]);
    fill(c, arrow, (x, y) => (!arrow(x, y + 1) || !arrow(x + 1, y) ? CW.l : CW.hi));
  }, {
    rear(c) {
      post(c, 21.5, 22, 73, 1.6, HEA);
      bareBack(c, rbox(2, 4, 41, 24, 2), 21.5, 5, 22, 1.6, [7, 20]);
    },
  });

  /* ---------- the red post box on its post ---------- */
  big('post-box', 14, 30, 2, (c) => {
    post(c, 13.5, 33, 57, 2.6, KN);
    const box = (x, y) => x >= 4 && x <= 23 && y <= 34 && (y >= 12 || ((x - 13.5) / 9.6) ** 2 + ((y - 12) / 6.4) ** 2 <= 1);
    each(c, (x, y) => box(x, y) && c.set(x, y, band((x - 4) / 19, RC)));
    c.row(6, 10, 17, RC.hi);
    fill(c, inR(5, 13, 22, 15, box), (x, y) => (y === 13 ? RC.hi : RC.l));
    c.row(16, 6, 21, RC.dd);
    c.rect(8, 17, 19, 17, DK.dd);
    fill(c, inR(8, 21, 19, 27), (x, y) => (x === 8 || y === 21 ? CW.hi : x === 19 || y === 27 ? CW.d : CW.l));
    fill(c, inR(4, 31, 23, 34, box), (x, y) => (y === 31 ? RC.d : RC.dd));
  }, {
    rear(c) {
      post(c, 13.5, 33, 57, 2.6, KN);
      const box = (x, y) => x >= 4 && x <= 23 && y <= 34 && (y >= 12 || ((x - 13.5) / 9.6) ** 2 + ((y - 12) / 6.4) ** 2 <= 1);
      each(c, (x, y) => box(x, y) && c.set(x, y, band((x - 4) / 19, RC)));
      c.row(6, 10, 17, RC.hi);
      for (const y of [14, 22]) fill(c, inR(10, y, 17, y + 1), (x, yy) => (yy === y ? KN.l : KN.d));
      fill(c, inR(4, 31, 23, 34, box), (x, y) => (y === 31 ? RC.d : RC.dd));
    },
  });

  /* ---------- the mailbox: a little teal house on a white post, its red flag up ---------- */
  big('mailbox', 16, 28, 2, (c) => {
    post(c, 16, 30, 53, 2.2, VAN);
    const body = inR(6, 13, 25, 31);
    fill(c, body, (x, y) => (x === 6 ? TEAL.l : x === 25 ? TEAL.d : y === 31 ? TEAL.dd : TEAL.m));
    const roof = inPoly([[2.6, 15.4], [15.5, 3.6], [28.4, 15.4], [26, 15.4], [15.5, 6.4], [5, 15.4]]),
      gable = inPoly([[5, 15.4], [15.5, 6.4], [26, 15.4]]);
    fill(c, gable, (x, y) => (y > 13 ? TEAL.d : TEAL.l));
    fill(c, roof, (x, y) => (x < 15.5 ? (y % 3 === 0 ? BRICK.d : BRICK.l) : y % 3 === 0 ? BRICK.dd : BRICK.m));
    fill(c, inR(11, 17, 20, 28), (x, y) => (x === 11 || y === 17 ? TEAL.hi : x === 20 || y === 28 ? TEAL.dd : TEAL.l));
    c.row(21, 13, 18, DK.dd);
    c.rect(18, 24, 18, 25, GD.m);
    // the flag on its arm
    bar(c, 26, 24, 27, 10, 1.6, DK);
    fill(c, inR(26, 9, 29, 13), (x, y) => (y === 9 ? RC.hi : y === 13 ? RC.d : RC.l));
  }, {
    rear(c) {
      post(c, 16, 30, 53, 2.2, VAN);
      fill(c, inR(6, 13, 25, 31), (x, y) => (x === 6 ? TEAL.l : x === 25 ? TEAL.d : y === 31 ? TEAL.dd : y % 6 === 0 ? TEAL.d : TEAL.m));
      const roof = inPoly([[2.6, 15.4], [15.5, 3.6], [28.4, 15.4], [26, 15.4], [15.5, 6.4], [5, 15.4]]),
        gable = inPoly([[5, 15.4], [15.5, 6.4], [26, 15.4]]);
      fill(c, gable, (x, y) => (y > 13 ? TEAL.d : TEAL.l));
      fill(c, roof, (x, y) => (x < 15.5 ? (y % 3 === 0 ? BRICK.d : BRICK.l) : y % 3 === 0 ? BRICK.dd : BRICK.m));
      // seen from behind, the flag is on the left
      bar(c, 5, 24, 4, 10, 1.6, DK);
      fill(c, inR(2, 9, 5, 13), (x, y) => (y === 9 ? RC.hi : y === 13 ? RC.d : RC.l));
    },
  });

  /* ---------- the hydrant: a slim red pillar, a white band, a cap to the front and one outlet at its side ---------- */
  big('fire-hydrant', 10, 18, 3, (c) => {
    upright(c, 14.5, 47, 51, () => 8.5, RC);
    c.row(47, 6, 23, RC.l);
    for (const x of [8, 14, 20]) c.set(x, 49, RC.dd);
    upright(c, 14.5, 14, 47, () => 5.6, RC);
    upright(c, 14.5, 18, 21, () => 5.8, CW);
    upright(c, 14.5, 6, 14, (y) => 5.6 * Math.sqrt(Math.max(0, 1 - ((14 - y) / 8.4) ** 2)), RC);
    upright(c, 14.5, 3, 6, () => 2.2, HEA);
    // the outlet at its side, and the round cap on its front
    fill(c, inR(5, 33, 9, 38), (x, y) => (x === 5 ? HEA.m : y === 33 ? RC.l : y === 38 ? RC.dd : RC.m));
    c.col(4, 34, 37, HEA.d);
    disc(c, 14.5, 29, 3.6, (d, l) => (d > 2.6 ? (l > 0 ? RC.hi : RC.dd) : d < 1.5 ? (l > 0 ? HEA.l : HEA.d) : l > 0 ? RC.l : RC.m));
  });

  /* ---------- the parking meter: two heads on one post ---------- */
  big('parking-meter', 14, 28, 2, (c) => {
    post(c, 13.5, 27, 53, 1.8, KN);
    fill(c, inR(6, 25, 21, 28), (x, y) => (y === 25 ? KN.l : KN.m));
    for (const x0 of [2, 15]) {
      const head = (x, y) => x >= x0 && x <= x0 + 10 && y <= 26 && (y >= 11 || ((x - x0 - 5) / 5.4) ** 2 + ((y - 11) / 5.4) ** 2 <= 1);
      fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? MTR.hi : x > x0 + 8 ? MTR.d : MTR.m));
      const win = (x, y) => x >= x0 + 2 && x <= x0 + 8 && y <= 15 && (y >= 10 || ((x - x0 - 5) / 3.4) ** 2 + ((y - 10) / 3.4) ** 2 <= 1);
      fill(c, win, (x, y) => (y < 10 && x < x0 + 5 ? GL.hi : GL.l));
      c.rect(x0 + 4, 11, x0 + 6, 13, x0 < 5 ? OR.l : GL.m);
      c.row(18, x0 + 3, x0 + 7, DK.dd);
      c.rect(x0 + 4, 21, x0 + 6, 23, HEA.d);
      c.set(x0 + 4, 21, HEA.hi);
    }
  }, {
    rear(c) {
      post(c, 13.5, 27, 53, 1.8, KN);
      fill(c, inR(6, 25, 21, 28), (x, y) => (y === 25 ? KN.l : KN.m));
      for (const x0 of [2, 15]) {
        const head = (x, y) => x >= x0 && x <= x0 + 10 && y <= 26 && (y >= 11 || ((x - x0 - 5) / 5.4) ** 2 + ((y - 11) / 5.4) ** 2 <= 1);
        fill(c, head, (x, y) => (!head(x - 1, y) || !head(x, y - 1) ? MTR.hi : x > x0 + 8 ? MTR.d : MTR.m));
        fill(c, inR(x0 + 2, 12, x0 + 8, 23), (x, y) => (x === x0 + 2 || y === 12 ? MTR.d : x === x0 + 8 || y === 23 ? MTR.l : null));
        c.rect(x0 + 6, 17, x0 + 6, 18, HEA.d);
      }
    },
  });

  /* ---------- the litter bin: green, open at the top, a black bag folded over its rim, hung on a post ---------- */
  big('litter-bin', 12, 20, 3, (c) => {
    post(c, 17.5, 8, 57, 1.8, HEA);
    upright(c, 17.5, 15, 46, (y) => 12.4 - (y > 40 ? (y - 40) * 0.35 : 0), BINGR);
    for (let y = 22; y <= 40; y += 5) for (let x = 9; x <= 26; x += 4) c.set(x + (y % 2), y, BINGR.dd);
    each(c, (x, y) => {
      const q = ((x - 17.5) / 12.9) ** 2 + ((y - 15) / 3.4) ** 2;
      if (q <= 1) c.set(x, y, q < 0.62 ? DK.dd : y < 15 ? DK.l : DK.m);
    });
    fill(c, inR(5, 15, 30, 18), (x, y) => (y === 18 ? DK.d : (x * 3 + y) % 7 === 0 ? DK.l : DK.m));
  });

  /* ---------- the traffic cone ---------- */
  big('traffic-cone', 10, 13, 3, (c) => {
    fill(c, inR(3, 32, 26, 36), (x, y) => (y === 32 ? DK.l : x === 26 || y === 36 ? DK.d : DK.m));
    const half = (y) => 1 + (y - 3) * (8.6 / 29);
    upright(c, 14.5, 3, 31, half, OR);
    for (const [y0, y1] of [[11, 14], [20, 23]]) upright(c, 14.5, y0, y1, half, CW);
  });

  /* ---------- the road barrier: plastic blocks, one orange, one white, slotted to lift and locked end to end ---------- */
  big('road-barrier', 30, 18, 2, (c) => {
    const unit = (x0, x1, p) => {
      const u = inPoly([[x0 + 2.5, 6], [x1 - 2.5, 6], [x1, 30], [x0, 30]]);
      fill(c, u, (x, y) => (!u(x, y - 1) || !u(x - 1, y) ? p.hi : !u(x + 1, y) ? p.d : y === 17 || y === 23 ? p.d : y === 18 || y === 24 ? p.hi : y < 12 ? p.l : p.m));
      fill(c, rbox(x0 + 8, 9, x1 - 8, 13, 2), (x, y) => (y === 9 ? DK.dd : DK.d));
      fill(c, inR(x0, 30, x1, 33), (x, y) => (y === 30 ? p.d : p.m));
      for (const fx of [x0 + 5, x1 - 11]) fill(c, inR(fx, 31, fx + 6, 33), DK.d);
    };
    unit(28, 57, CW);
    unit(2, 31, OR);
  });

  /* ---------- the billboard: one leg, a walk under the board, lamps over it, a picture of coffee ---------- */
  big('billboard', 48, 42, 2, (c) => {
    post(c, 48, 50, 81, 4, HEA);
    bar(c, 44, 60, 30, 52, 2, HEA);
    bar(c, 52, 60, 66, 52, 2, HEA);
    fill(c, inR(6, 50, 90, 52), (x, y) => (y === 50 ? DK.l : x % 3 === 0 ? DK.d : DK.m));
    // the frame and the picture in it
    fill(c, inR(4, 10, 92, 49), (x, y) => (y === 10 || x === 4 ? HEA.hi : y === 49 || x === 92 ? HEA.d : HEA.l));
    fill(c, inR(7, 13, 89, 46), (x, y) => (y < 22 ? TEAL.l : y < 34 ? TEAL.m : TEAL.d));
    // the cup on its saucer, coffee in it, steam over it, beans beside it
    each(c, (x, y) => ((x - 36) / 19) ** 2 + ((y - 43) / 2.6) ** 2 <= 1 && c.set(x, y, y < 43 ? CW.hi : CW.m));
    each(c, (x, y) => {
      const dx = x - 51,
        dy = y - 33,
        d = Math.hypot(dx, dy * 1.2);
      if (d > 3 && d < 6 && x > 46) c.set(x, y, dy < 0 ? CW.l : CW.m);
    });
    const cup = (x, y) => y >= 26 && y <= 42 && Math.abs(x - 36) <= 12 - ((y - 26) / 16) ** 2 * 4;
    each(c, (x, y) => cup(x, y) && c.set(x, y, band((x - 24) / 24, CW)));
    each(c, (x, y) => ((x - 36) / 11.5) ** 2 + ((y - 26.5) / 2.4) ** 2 <= 1 && c.set(x, y, y < 26 ? CO.d : CO.m));
    for (const [x0, ph, y0] of [[31, 0, 16], [36, 2.2, 13], [41, 4, 15]])
      for (let y = y0; y <= 23; y++) {
        const x = Math.round(x0 + Math.sin((y + ph) * 0.55) * 1.6);
        c.set(x, y, y < y0 + 2 ? TEAL.hi : CW.l);
        c.set(x + 1, y, y < y0 + 2 ? TEAL.l : TEAL.hi);
      }
    for (const [bx, by, a] of [[66, 22, 0.5], [76, 31, -0.4], [64, 37, 0.2]])
      each(c, (x, y) => {
        const u = (x - bx) * Math.cos(a) + (y - by) * Math.sin(a),
          v = -(x - bx) * Math.sin(a) + (y - by) * Math.cos(a);
        if ((u / 4.4) ** 2 + (v / 3) ** 2 > 1) return;
        c.set(x, y, Math.abs(v + Math.sin(u) * 0.6) < 0.5 ? CO.dd : v < -1 ? CO.l : CO.m);
      });
    // lamps on arms over the top
    for (const x0 of [22, 48, 74]) {
      bar(c, x0, 10, x0, 6, 1.6, DK);
      fill(c, inR(x0 - 3, 3, x0 + 3, 5), (x, y) => (y === 5 ? LAMP : y === 3 ? DK.l : DK.m));
    }
  }, {
    rear(c) {
      post(c, 47, 50, 81, 4, HEA);
      bar(c, 43, 60, 29, 52, 2, HEA);
      bar(c, 51, 60, 65, 52, 2, HEA);
      fill(c, inR(5, 49, 89, 51), (x, y) => (y === 49 ? DK.l : DK.m));
      // the back of the board: plain sheets on a frame of beams
      fill(c, inR(3, 10, 91, 48), (x, y) => (y === 10 || x === 3 ? HEA.l : y === 48 || x === 91 ? HEA.dd : x % 22 === 3 ? HEA.d : y === 21 || y === 35 ? HEA.d : y === 22 || y === 36 ? HEA.l : HEA.m));
      for (const x0 of [21, 47, 73]) {
        bar(c, x0, 10, x0, 6, 1.6, DK);
        fill(c, inR(x0 - 3, 3, x0 + 3, 5), (x, y) => (y === 3 ? DK.l : DK.m));
      }
    },
  });

  /* ---------- the news kiosk: round, domed, dark green; papers on the counter and on its sides ---------- */
  big('news-kiosk', 30, 38, 2, (c) => {
    fill(c, inR(4, 68, 55, 73), (x, y) => (y === 68 ? HEA.hi : y === 73 ? HEA.d : HEA.l));
    upright(c, 29.5, 21, 68, () => 23.4, KG);
    upright(c, 29.5, 6, 20, (y) => 26 * Math.sqrt(Math.max(0, 1 - ((20.5 - y) / 15) ** 2)), KG);
    upright(c, 29.5, 19, 21, () => 26, GD);
    upright(c, 29.5, 2, 6, (y) => (y < 4 ? 1.2 : 2), GD);
    for (const x of [12, 21, 38, 47]) c.col(x, 23, 66, KG.d);
    // the open hatch, its little awning, the papers inside and the counter
    fill(c, inR(16, 31, 43, 48), DK.dd);
    const cols = [RC.m, MBL.l, YL.l, TEAL.l, PK.l, CW.l];
    for (const [y0, k0] of [[34, 0], [41, 3]]) for (let i = 0; i < 5; i++) fill(c, inR(18 + i * 5, y0, 21 + i * 5, y0 + 5), (x, y) => (y === y0 ? CW.hi : cols[(i + k0) % cols.length]));
    for (let x = 14; x <= 45; x++) {
      const k = Math.floor((x - 14) / 4) % 2;
      for (let y = 26; y <= 29; y++) c.set(x, y, k ? CW.l : KG.l);
      if ((x - 14) % 4 !== 3) c.set(x, 30, k ? CW.m : KG.m);
    }
    fill(c, inR(14, 48, 45, 50), (x, y) => (y === 48 ? WD.hi : y === 50 ? WD.d : WD.l));
    // papers hung on the sides
    for (let i = 0; i < 6; i++) fill(c, inR(10 + i * 7, 54, 15 + i * 7, 62), (x, y) => (y === 54 ? CW.hi : x === 15 + i * 7 ? DK.m : cols[(i + 2) % cols.length]));
  }, {
    rear(c) {
      fill(c, inR(4, 68, 55, 73), (x, y) => (y === 68 ? HEA.hi : y === 73 ? HEA.d : HEA.l));
      upright(c, 29.5, 21, 68, () => 23.4, KG);
      upright(c, 29.5, 6, 20, (y) => 26 * Math.sqrt(Math.max(0, 1 - ((20.5 - y) / 15) ** 2)), KG);
      upright(c, 29.5, 19, 21, () => 26, GD);
      upright(c, 29.5, 2, 6, (y) => (y < 4 ? 1.2 : 2), GD);
      for (const x of [12, 21, 38, 47]) c.col(x, 23, 66, KG.d);
      // a narrow door with its handle
      fill(c, inR(24, 30, 35, 66), (x, y) => (x === 24 || y === 30 ? KG.dd : x === 35 ? KG.l : null));
      c.rect(32, 46, 33, 49, GD.m);
    },
  });

  /* ---------- the petrol pump: slim, white over red, a blank screen, a hose looped to its nozzle ---------- */
  big('petrol-pump', 16, 32, 2, (c) => {
    fill(c, inR(2, 57, 29, 61), (x, y) => (y === 57 ? HEA.hi : y === 61 ? HEA.d : HEA.l));
    const cab = inR(7, 6, 26, 57);
    fill(c, cab, (x, y) => {
      const p = y < 31 ? VAN : RC;
      return x === 7 ? p.hi : x > 24 ? p.d : y === 6 ? p.hi : p.l;
    });
    fill(c, inR(7, 6, 26, 9), (x, y) => (y === 6 ? RC.hi : y === 9 ? LAMP : RC.m));
    fill(c, inR(10, 12, 23, 19), (x, y) => (x === 10 || y === 12 ? DK.m : DK.dd));
    c.row(15, 12, 18, GREEN.m);
    c.row(17, 12, 15, GREEN.d);
    for (let k = 0; k < 4; k++) for (const y of [23, 26]) c.rect(11 + k * 3, y, 12 + k * 3, y + 1, k === 3 && y === 26 ? GRN.m : HEA.d);
    c.row(34, 7, 26, VAN.l);
    c.row(35, 7, 26, VAN.m);
    // the holster and its nozzle, the hose
    fill(c, inR(3, 26, 6, 36), (x, y) => (x === 3 ? DK.l : DK.m));
    bars(c, [[5, 28], [3, 27], [3, 33]], 2, DK);
    tube(c, bez([4.6, 36, 1.3], [3.2, 54, 1.3], [7, 47, 1.3]), DK);
  });

  return done();
};
