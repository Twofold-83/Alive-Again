/* Sports, music & toys, part 1 — balls, rackets and bats, skates and boards, the gym, the referee and the prizes,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each,
 * standing on the bottom edge. The helpers are the ones of meals-2 and meals-3; the balls are points on a turning sphere. */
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

  const LD = T('#787690', '#56546a', '#403e52', '#2e2c3a', '#201e28'), // black rubber, grip tape
    DK = T('#6a6878', '#46444f', '#33313b', '#25232c', '#1a1820'), // black leather
    IR = T('#8a8a98', '#62626e', '#4a4a55', '#34343e', '#24242c'), // cast iron
    GD = T('#fff0a0', '#f0cc58', '#d4a438', '#a87c2c', '#785822'), // gold
    SV = T('#ffffff', '#dcdfe6', '#b4b8c4', '#868a98', '#5c606c'); // silver

  /* ---------- balls: each pixel is a point on a turning sphere, lit from the upper left ---------- */
  const LIGHT = (() => {
    const v = [-0.48, -0.62, 0.62],
      n = Math.hypot(...v);
    return v.map((a) => a / n);
  })();
  const isCol = (p) => typeof p === 'string' || Array.isArray(p) || (p && p.length === 3);
  /** pat(px, py, pz) gives a palette (shaded by the light) or one colour (left as it is) for the point of the ball. */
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
  /** A straight rod for tube(): many points, so that its light runs along it unbroken. */
  const rod = (a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
  const nrm = (v) => {
    const n = Math.hypot(...v);
    return v.map((a) => a / n);
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* the twelve corners of an icosahedron: where a football has its black pentagons */
  const PHI = (1 + Math.sqrt(5)) / 2,
    ICO = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) ICO.push(nrm([0, a, b * PHI]), nrm([a, b * PHI, 0]), nrm([b * PHI, 0, a]));
  const EDGES = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (dot(ICO[i], ICO[j]) > 0.4) EDGES.push([ICO[i], ICO[j], nrm(cross(ICO[i], ICO[j]))]);
  /** The seam of a tennis ball or a baseball: a curve round the sphere in two lobes (b: how deep the lobes are). */
  const seamPts = (b, n = 240) => {
    const a = 1 - b,
      k = 2 * Math.sqrt(a * b),
      o = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * Math.PI;
      o.push([a * Math.cos(t) + b * Math.cos(3 * t), a * Math.sin(t) - b * Math.sin(3 * t), k * Math.sin(2 * t)]);
    }
    return o;
  };
  /** The nearest point of a seam: its angle away and its number along the curve. */
  const nearSeam = (pts, p) => {
    let best = -2,
      at = 0;
    for (let i = 0; i < pts.length; i++) {
      const d = dot(pts[i], p);
      if (d > best) {
        best = d;
        at = i;
      }
    }
    return [Math.acos(Math.min(1, best)), at];
  };

  {
    icon('football', (c) => {
      ball(
        c,
        14.5,
        14.5,
        12.6,
        (px, py, pz) => {
          const p = [px, py, pz];
          let V = null,
            best = -2;
          for (const v of ICO) {
            const d = dot(v, p);
            if (d > best) {
              best = d;
              V = v;
            }
          }
          const ang = Math.acos(Math.min(1, best));
          // the pentagon round V: its corners point along the edges to the neighbouring corners
          const N = ICO.find((v) => v !== V && dot(v, V) > 0.4),
            e1 = nrm(N.map((a, i) => a - V[i] * dot(N, V))),
            e2 = cross(V, e1),
            t = p.map((a, i) => a - V[i] * best),
            th = (((Math.atan2(dot(t, e2), dot(t, e1)) % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4)) - Math.PI * 0.2,
            edge = ang * Math.cos(th);
          if (edge < 0.29) return DK;
          if (edge < 0.33) return CW.d; // the seam round it
          for (const [A, B, n] of EDGES) if (Math.abs(dot(p, n)) < 0.035 && dot(p, A) > 0.43 && dot(p, B) > 0.43) return CW.d; // seams between the white patches
          return CW;
        },
        0.42,
        0.26
      );
    });

    const BK = T('#fcc080', '#f0904c', '#d06c34', '#a04e28', '#70361e');
    icon('basketball', (c) => {
      ball(
        c,
        14.5,
        14.5,
        12.6,
        (px, py, pz) => {
          const w = 0.06;
          if (Math.abs(px) < w || Math.abs(py) < w || Math.abs(Math.abs(px) - 0.72) < w * 0.9) return DK.d;
          return BK;
        },
        0.5,
        0.38
      );
      each(c, (x, y) => {
        const v = c.get(x, y);
        if (v === BK.m && (x * 3 + y * 5) % 9 === 0) c.set(x, y, BK.d);
        else if (v === BK.l && (x * 5 + y * 3) % 11 === 0) c.set(x, y, BK.m);
      });
    });

    const TB = T('#f4fca8', '#dcec70', '#b8cc4c', '#8ca03e', '#62702e'),
      TSEAM = seamPts(0.28);
    icon('tennis-ball', (c) => {
      ball(
        c,
        14.5,
        17.5,
        9.6,
        (px, py, pz) => {
          const [d] = nearSeam(TSEAM, [px, py, pz]);
          return d < 0.11 ? CR : TB;
        },
        0.7,
        0.5
      );
      // fuzz
      each(c, (x, y) => {
        const v = c.get(x, y);
        if (v === TB.m && (x * 7 + y * 3) % 8 === 0) c.set(x, y, TB.l);
        else if (v === TB.d && (x * 3 + y * 7) % 7 === 0) c.set(x, y, TB.m);
        else if (v === TB.l && (x * 5 + y * 2) % 9 === 0) c.set(x, y, TB.hi);
      });
    });

    const BSEAM = seamPts(0.26),
      RZ = Math.PI / 4; // turned so that the two loops of the seam face each other, left and right
    icon('baseball', (c) => {
      ball(
        c,
        14.5,
        15.5,
        11.6,
        (px, py, pz) => {
          const [d, i] = nearSeam(BSEAM, [px * Math.cos(RZ) - py * Math.sin(RZ), px * Math.sin(RZ) + py * Math.cos(RZ), pz]);
          if (d < 0.035) return CR.d;
          if (d > 0.05 && d < 0.17 && Math.floor(i / 2) % 2 === 0) return d < 0.11 ? RC.m : RC.d; // stitches
          return CR;
        },
        0.15,
        0.15
      );
    });

    const AF = T('#d8a070', '#b47448', '#925634', '#6c3e26', '#4a2a1c');
    icon('american-football', (c) => {
      const cx = 14.5,
        cy = 15,
        a = -0.38,
        ca = Math.cos(a),
        sa = Math.sin(a),
        loc = (x, y) => [(x - cx) * ca + (y - cy) * sa, -(x - cx) * sa + (y - cy) * ca],
        inside = (x, y) => {
          const [X, Y] = loc(x, y),
            u = X / 12.6;
          return Math.abs(u) <= 1 && Math.abs(Y) <= 7.6 * Math.pow(1 - u * u, 0.8);
        };
      form(c, inside, AF, -0.05);
      pores(c, inside, AF, 3, 7, 13);
      each(c, (x, y) => {
        if (!inside(x, y)) return;
        const [X, Y] = loc(x, y);
        if (Math.abs(Math.abs(X) - 8.4) < 0.8) c.set(x, y, Y < 0 ? CR.l : CR.m); // the white bands
        if (Math.abs(X) < 5.6 && Math.abs(Y + 2.6) < 0.6) c.set(x, y, CR.m); // the seam the laces close
        if (Math.abs(X) < 4.6 && Y > -4.4 && Y < -0.8 && Math.abs(((X + 4.6) % 2.3) - 1.15) < 0.55) c.set(x, y, Y < -2.6 ? CR.hi : CR.l); // laces
      });
      dots(c, '7,10 8,9 10,8', AF.hi);
    });

    icon('volleyball', (c) => {
      ball(
        c,
        14.5,
        14.5,
        12.6,
        (px, py, pz) => {
          const ax = [Math.abs(px), Math.abs(py), Math.abs(pz)],
            m = Math.max(...ax),
            k = ax.indexOf(m),
            second = [...ax].sort((p, q) => q - p)[1];
          if (m - second < 0.075) return CW.d; // where one face meets the next
          const s = [py / m, pz / m, px / m][k];
          if (Math.abs(Math.abs(s) - 0.36) < 0.075) return CW.d; // between the strips
          return k === 1 && Math.abs(s) < 0.36 ? CR : CW;
        },
        0.5,
        0.6
      );
    });

    const BCOL = [RC, CW, YL, MBL, LT, CW];
    icon('beach-ball', (c) => {
      ball(
        c,
        14.5,
        14.5,
        12.6,
        (px, py, pz) => {
          if (py < -0.9) return py < -0.97 ? ST : CW; // the cap and its valve
          const g = Math.floor(((Math.atan2(pz, px) / (2 * Math.PI)) * 6 + 6.25) % 6);
          return BCOL[g];
        },
        0.62,
        0.3
      );
    });

    const BW = T('#c8a8e8', '#9a78c8', '#7a58a8', '#5a4080', '#3e2c5a');
    icon('bowling-ball', (c) => {
      const holes = [[-0.04, -0.44], [0.24, -0.4], [0.1, -0.06]].map(([x, y]) => [x, y, Math.sqrt(1 - x * x - y * y)]);
      ball(c, 14.5, 15, 11.8, (px, py, pz, nx, ny) => {
        const p = [px, py, pz];
        for (const h of holes) {
          const d = Math.acos(Math.min(1, dot(h, p)));
          if (d < 0.1) return nx - h[0] + (ny - h[1]) < 0 ? DK.dd : DK.m;
          if (d < 0.13) return BW.dd;
        }
        return BW;
      });
      each(c, (x, y) => {
        const v = c.get(x, y);
        if ((v === BW.m || v === BW.d) && Math.sin(x * 0.9 + y * 0.5) + Math.sin(y * 0.8 - x * 0.3) > 1.55) c.set(x, y, step(BW, v, -1)); // a swirl in the resin
      });
      glint(c, 8, 7, BW.hi, true);
    });
  }

  /* ---------- rackets, bats, clubs, sticks ---------- */
  {
    icon('tennis-racket', (c) => {
      const outer = ov(14.5, 9.6, 7.6, 8.2),
        inner = ov(14.5, 9.6, 5.7, 6.3);
      each(c, (x, y) => {
        if (!outer(x, y)) return;
        if (inner(x, y)) {
          const s = x % 2 === 1,
            t = y % 2 === 0;
          c.set(x, y, s && t ? CR.hi : s || t ? CR.m : hex('#2a2834'));
        } else c.set(x, y, x + y < 20 ? RC.l : x + y > 30 ? RC.d : RC.m);
      });
      // the throat, the handle in grip tape, its butt
      c.line(10, 17, 13, 20, MBL.m);
      c.line(9, 16, 12, 19, MBL.l);
      c.line(19, 17, 16, 20, MBL.d);
      c.line(20, 16, 17, 19, MBL.m);
      c.rect(13, 20, 16, 21, MBL.m);
      for (let y = 22; y <= 27; y++) for (let x = 13; x <= 16; x++) c.set(x, y, (x + y) % 3 === 0 ? LD.d : x === 13 ? LD.l : x === 16 ? LD.d : LD.m);
      c.row(27, 12, 17, LD.dd);
    });

    const BT2 = T('#f4d8a8', '#dcb47c', '#bc9058', '#8e6a40', '#644a2e');
    icon('baseball-bat', (c) => {
      const pts = [[5, 26, 1.9], [6.2, 24.8, 1.6], [7, 24, 1.1], [12, 18.8, 1.2], [17.6, 12.9, 2.3], [21.6, 8.6, 3], [23.8, 6.3, 3]];
      tube(c, pts, BT2);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        if (b.i > 1.6 && b.i < 3.1) c.set(x, y, Math.round(b.i * 6) % 2 ? (b.s < 0 ? LD.l : LD.m) : b.s < 0 ? LD.m : LD.d); // grip tape
        else if (b.i >= 4 && (x * 3 + y * 7) % 13 === 0) c.set(x, y, step(BT2, c.get(x, y), 1)); // grain
      });
      dots(c, '20,8 21,7 22,6', BT2.hi);
    });

    icon('golf-club', (c) => {
      // the turf, the ball on its tee
      for (let x = 3; x <= 26; x++) {
        c.set(x, 26, x % 3 ? LF.m : LF.l);
        c.set(x, 27, LF.d);
        if (x % 4 === 1) c.set(x, 25, LF.l);
      }
      c.rect(19, 22, 20, 25, WD.l);
      c.col(20, 22, 25, WD.d);
      ball(c, 19.5, 18.6, 3.4, (px, py) => ((Math.round(px * 7) + Math.round(py * 7)) % 2 ? CW : CR));
      // the shaft, its grip, the head of an iron
      tube(c, rod([25.5, 3, 0.75], [10, 22, 0.75]), ST);
      tube(c, rod([25.8, 2.6, 1.3], [22.6, 6.6, 1.3], 4), LD);
      c.poly([[4, 22], [10, 21], [12, 24], [11, 25], [4, 25]], ST.m);
      c.row(22, 4, 9, ST.hi);
      c.row(25, 4, 11, ST.dd);
      c.line(5, 23, 10, 23, ST.d);
      c.line(5, 24, 10, 24, ST.l);
      c.col(4, 22, 25, ST.l);
    });

    icon('hockey-stick', (c) => {
      // the puck
      c.rect(18, 23, 26, 26, LD.m);
      c.col(18, 23, 26, LD.l);
      c.col(26, 23, 26, LD.d);
      c.row(26, 18, 26, LD.dd);
      each(c, (x, y) => ov(22, 23, 4.6, 1.5)(x, y) && c.set(x, y, x < 21 ? LD.hi : LD.l));
      // the shaft, the blade taped round
      tube(c, rod([24.5, 3, 1.5], [10.4, 21.6, 1.5]), BT2);
      tube(c, rod([24.8, 2.6, 1.6], [22.4, 5.8, 1.6], 4), LD);
      c.poly([[3, 23], [11, 21], [12, 24], [3, 26]], RC.m);
      c.row(23, 4, 10, RC.l);
      c.line(3, 26, 12, 24, RC.dd);
      for (const x of [5, 8, 11]) c.line(x, 22 + (x > 9 ? 0 : 1), x - 1, 25 + (x > 9 ? 0 : 1), RC.d);
    });
  }

  /** A turned shape standing up: a profile of [row, half width] points, joined straight. */
  const profile = (P) => (y) => {
    if (y <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * (y - P[i - 1][0])) / (P[i][0] - P[i - 1][0]);
    return P[P.length - 1][1];
  };

  /* ---------- pins, shuttles, skates, boards ---------- */
  {
    icon('bowling-pin', (c) => {
      const half = profile([[2, 1.0], [3, 2.3], [4, 2.9], [6, 3.3], [8, 2.9], [10, 2.2], [12, 2.1], [14, 2.8], [16, 4.0], [18, 5.3], [20, 6.1], [22, 6.4], [24, 6.0], [26, 5.0], [27, 4.4]]);
      upright(c, 14.5, 2, 27, half, (x, y) => (y === 11 || y === 13 ? RC : CW));
      c.row(27, 11, 18, CW.d);
    });

    icon('shuttlecock', (c) => {
      // the cork, round below, banded where the feathers go in
      form(c, (x, y) => y >= 22 && ov(14.5, 22, 4.2, 5.4)(x, y), CR, 0.1);
      upright(c, 14.5, 21, 22, () => 4.2, RC);
      // the skirt of feathers, scalloped at the top
      for (let y = 3; y <= 20; y++) {
        const h = 3.4 + (20 - y) * 0.36,
          a = Math.ceil(14.5 - h),
          b = Math.floor(14.5 + h);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a),
            f = u * 8,
            k = Math.floor(f),
            top = 3 + 2.4 * (2 * Math.abs(f - k - 0.5)) ** 2;
          if (y < top) continue;
          const shaft = Math.abs(f - k - 0.5) < 0.12;
          c.set(x, y, y === 14 || y === 15 ? (y === 14 ? CR.d : CR.m) : shaft ? CR.d : band(u, CR));
        }
      }
    });

    /** A boot seen from its side, the toe to the right: the leg from x0 to x1 and the foot down to the sole at row sole. */
    const bootTest = (x0, x1, top, sole, toe) => (x, y) =>
      (x >= x0 && x <= x1 && y >= top && y <= sole) || (x >= x0 && y >= sole - 8 && y <= sole && ov(x1 + 1, sole - 2, toe - x1 - 1, 6.2)(x, y));
    icon('ice-skate', (c) => {
      const boot = bootTest(6, 14, 4, 22, 25);
      form(c, boot, CR, -0.1);
      c.rect(12, 3, 15, 6, CR.hi); // the tongue
      c.col(15, 3, 6, CR.m);
      for (let i = 0; i < 5; i++) {
        const y = 7 + i * 2.4,
          x = 14 + i * 0.6;
        c.line(x - 1.5, y, x + 1.5, y + 1.6, MBL.m); // the laces cross the front
        c.line(x - 1.5, y + 1.6, x + 1.5, y, MBL.l);
      }
      c.rect(6, 23, 25, 23, LD.m); // the sole
      c.rect(6, 22, 10, 24, LD.m); // the heel
      c.row(22, 6, 10, LD.l);
      // the blade on two posts
      c.rect(8, 24, 9, 25, ST.m);
      c.rect(20, 24, 21, 25, ST.m);
      c.row(26, 4, 24, ST.l);
      c.row(27, 5, 24, ST.d);
      c.set(25, 26, ST.l);
      c.set(26, 25, ST.l);
      c.set(26, 24, ST.m);
      c.set(25, 25, ST.m);
    });

    const PS = T('#fcd0dc', '#f0a0b8', '#d87c9c', '#ae5e7c', '#7e445c');
    icon('roller-skate', (c) => {
      const boot = bootTest(6, 14, 3, 20, 25);
      form(c, boot, PS, -0.1);
      c.rect(12, 2, 15, 5, PS.l); // the tongue
      c.col(15, 2, 5, PS.m);
      for (let i = 0; i < 5; i++) {
        const y = 6 + i * 2.3,
          x = 14 + i * 0.6;
        c.line(x - 1.5, y, x + 1.5, y + 1.6, CW.hi);
        c.line(x - 1.5, y + 1.6, x + 1.5, y, CW.l);
      }
      c.rect(5, 21, 25, 22, YL.m); // the plate
      c.row(21, 5, 25, YL.l);
      c.row(22, 5, 25, YL.d);
      c.rect(23, 19, 26, 23, LD.m); // the toe stop
      c.row(19, 23, 26, LD.l);
      for (const x of [9.5, 20.5]) {
        form(c, ov(x, 24.6, 2.8, 2.8), LD, -0.1); // the wheels
        c.set(Math.round(x) - 1, 24, ST.l);
        c.set(Math.round(x), 24, ST.m);
        c.set(Math.round(x) - 1, 25, ST.m);
        c.set(Math.round(x), 25, ST.d);
      }
    });

    icon('skateboard', (c) => {
      const lift = (x) => (x < 6 ? (6 - x) * 0.6 : x > 23 ? (x - 23) * 0.6 : 0); // the kicked-up tail and nose
      for (let x = 2; x <= 27; x++) {
        const d = Math.round(lift(x));
        if ((x === 2 || x === 27) && d) c.set(x, 15 - d, LD.m);
        c.set(x, 15 - d, LD.l); // the grip on top
        c.set(x, 16 - d, x % 3 ? LD.m : LD.l);
        c.set(x, 17 - d, MBL.m); // the edge of the deck
        c.set(x, 18 - d, MBL.d);
        c.set(x, 19 - d, RC.m); // a stripe of the picture underneath
      }
      c.clear(2, 14 - Math.round(lift(2)));
      // the trucks and the wheels
      for (const x of [7, 20]) {
        c.rect(x, 20, x + 2, 21, ST.m);
        c.row(20, x, x + 2, ST.l);
        form(c, ov(x + 1, 23.6, 2.6, 2.6), CR, -0.1);
        c.set(x, 23, CR.hi);
        c.set(x + 1, 24, ST.m); // the axle
      }
    });

    const SB = T('#eaf6fa', '#bfe0ec', '#92c4d8', '#6898b0', '#4a6e84');
    icon('surfboard', (c) => {
      const half = profile([[2, 0.6], [3, 1.6], [5, 3.0], [8, 4.4], [12, 5.6], [16, 6.1], [20, 5.9], [23, 5.1], [25, 4.2], [26, 3.4], [27, 2.4]]);
      upright(c, 14.5, 2, 27, half, (x, y, u) => (Math.abs(u - 0.5) < 0.12 && y > 3 ? RC : SB));
      for (let y = 4; y <= 26; y++) c.set(14, y, WD.l); // the stringer
      c.set(14, 24, LD.m); // the plug for the leash
    });

    icon('skis', (c) => {
      for (const x0 of [5, 20]) {
        const half = (y) => (y <= 3 ? 1.2 : y === 4 ? 2.0 : 2.4);
        upright(c, x0 + 2, 2, 27, half, (x, y, u) => (y < 5 ? RC : Math.abs(u - 0.5) < 0.2 ? CR : RC));
        c.rect(x0, 15, x0 + 4, 18, LD.m); // the binding
        c.row(15, x0, x0 + 4, LD.l);
        c.rect(x0 + 1, 16, x0 + 3, 16, ST.l);
      }
      for (const x of [12, 17]) {
        c.col(x, 4, 25, ST.l); // the poles
        c.col(x + 1, 4, 25, ST.d);
        c.rect(x, 2, x + 1, 7, LD.m); // their grips
        c.col(x, 2, 7, LD.l);
        c.row(22, x - 2, x + 3, LD.m); // the baskets
        c.row(23, x - 1, x + 2, LD.d);
        c.set(x, 26, ST.m);
      }
    });

    icon('sled', (c) => {
      // runners of iron, curled up at the front
      tube(c, [[3, 25.6, 0.9], [22, 25.6, 0.9], [25, 24.2, 0.9], [26.2, 21.4, 0.9], [25.2, 18.8, 0.9], [22.8, 17.8, 0.9]], ST);
      // the posts and the seat of red-painted slats
      for (const x of [6, 12, 18]) {
        c.rect(x, 19, x + 1, 24, WD.m);
        c.col(x + 1, 19, 24, WD.d);
      }
      c.rect(3, 16, 23, 18, RC.m);
      c.row(16, 3, 23, RC.l);
      c.row(15, 4, 22, RC.hi);
      c.row(18, 3, 23, RC.d);
      for (const x of [8, 14, 20]) c.col(x, 15, 18, RC.dd); // the gaps between the slats
      // a rope from the front
      c.line(23, 16, 25, 13, WD.l);
      c.line(25, 13, 23, 11, WD.l);
      c.set(22, 11, WD.m);
    });
  }

  /* ---------- gym, referee, prizes ---------- */
  {
    icon('boxing-glove', (c) => {
      const fist = any(ov(13.6, 11.6, 10.2, 9.2), ov(21.6, 15.4, 3.8, 4.8));
      form(c, (x, y) => fist(x, y) && y <= 21, SJ, -0.05);
      c.line(18, 13, 19, 18, SJ.dd); // where the thumb lies against the fist
      c.line(19, 18, 18, 21, SJ.d);
      glint(c, 8, 5, SJ.hi, true);
      dots(c, '12,4 13,4', SJ.l);
      // the cuff, laced
      for (let y = 21; y <= 27; y++)
        for (let x = 7; x <= 21; x++) c.set(x, y, y === 21 ? CR.d : x < 9 ? CR.hi : x > 19 ? CR.m : CR.l);
      c.col(14, 22, 27, CR.d);
      for (let y = 22; y <= 26; y += 2) {
        c.set(13, y, RC.m);
        c.set(15, y + 1, RC.m);
        c.set(14, y, RC.d);
      }
      c.row(27, 7, 21, CR.d);
    });

    icon('dumbbell', (c) => {
      for (let x = 9; x <= 20; x++) {
        c.set(x, 14, ST.l);
        c.set(x, 15, x > 10 && x < 19 && x % 2 ? ST.l : ST.hi);
        c.set(x, 16, x > 10 && x < 19 && x % 2 ? ST.d : ST.m);
        c.set(x, 17, ST.d);
      }
      const plate = (x0, x1, y0, y1) => {
        c.rect(x0, y0, x1, y1, IR.m);
        c.col(x0, y0, y1, IR.l);
        c.row(y0, x0, x1, IR.l);
        c.col(x1, y0, y1, IR.d);
        c.row(y1, x0, x1, IR.dd);
        c.clear(x0, y0);
        c.clear(x1, y0);
        c.clear(x0, y1);
        c.clear(x1, y1);
        c.set(x0 + 1, y0 + 1, IR.hi);
      };
      plate(3, 5, 9, 22);
      plate(6, 9, 6, 25);
      plate(20, 23, 6, 25);
      plate(24, 26, 9, 22);
    });

    icon('whistle', (c) => {
      // the ring for the cord
      each(c, (x, y) => ov(6.5, 9.5, 2.8, 2.8)(x, y) && !ov(6.5, 9.5, 1.4, 1.4)(x, y) && c.set(x, y, x + y < 15 ? ST.l : ST.d));
      // the round chamber and the mouthpiece
      c.rect(14, 12, 26, 17, YL.m);
      c.row(12, 14, 26, YL.l);
      c.row(17, 14, 26, YL.d);
      c.col(26, 12, 17, YL.d);
      form(c, ov(10.5, 18, 6.6, 6.6), YL, -0.1);
      c.rect(16, 11, 26, 12, ST.l); // the metal top
      c.row(11, 16, 26, ST.hi);
      c.rect(17, 12, 19, 13, LD.dd); // the window the breath comes out of
      dots(c, '7,14 8,13 9,13', YL.hi);
    });

    icon('stopwatch', (c) => {
      c.rect(13, 3, 16, 5, ST.m); // the stem
      c.col(13, 3, 5, ST.l);
      c.rect(11, 2, 18, 3, ST.l); // the button
      c.row(2, 11, 17, ST.hi);
      c.rect(21, 6, 23, 8, ST.m); // a second button
      form(c, ov(14.5, 16.6, 10.6, 10.6), ST, -0.05); // the case
      form(c, ov(14.5, 16.6, 8.4, 8.4), CR, 0.2); // the face
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2,
          r = k % 3 ? 7 : 6.6;
        c.set(14.5 + Math.sin(a) * r, 16.6 - Math.cos(a) * r, k % 3 ? CR.d : LD.m);
        if (k % 3 === 0) c.set(14.5 + Math.sin(a) * (r - 1), 16.6 - Math.cos(a) * (r - 1), LD.m);
      }
      c.line(14.5, 16.6, 19, 13, RC.m); // the hand
      c.set(14, 16, INK);
      c.set(15, 17, INK);
    });

    const ribbon = (c) => {
      c.poly([[4, 2], [9, 2], [16, 13], [11, 13]], RC.m);
      c.line(4, 2, 11, 13, RC.l);
      c.line(9, 2, 16, 13, RC.d);
      c.poly([[20, 2], [25, 2], [18, 13], [13, 13]], MBL.m);
      c.line(20, 2, 13, 13, MBL.l);
      c.line(25, 2, 18, 13, MBL.d);
    };
    const star = (x, y, cx, cy, r) => {
      const a = Math.atan2(x - cx, -(y - cy)),
        d = Math.hypot(x - cx, y - cy),
        k = ((a % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4);
      return d <= (r * 0.45) / Math.cos(Math.abs(k - Math.PI * 0.2) * 1.6) || d <= r * 0.42;
    };
    icon('medal-gold', (c) => {
      ribbon(c);
      c.rect(12, 13, 17, 14, GD.d); // the clasp
      form(c, ov(14.5, 21, 6.8, 6.8), GD, -0.1);
      each(c, (x, y) => ov(14.5, 21, 5.2, 5.2)(x, y) && !ov(14.5, 21, 4.4, 4.4)(x, y) && c.set(x, y, x + y < 35 ? GD.d : GD.l)); // the raised rim
      each(c, (x, y) => star(x, y, 14.5, 21, 3.8) && c.set(x, y, star(x - 1, y - 1, 14.5, 21, 3.8) ? GD.l : GD.hi));
      each(c, (x, y) => star(x - 1, y - 1, 14.5, 21, 3.8) && !star(x, y, 14.5, 21, 3.8) && c.set(x, y, GD.dd));
    });

    icon('medal-silver', (c) => {
      ribbon(c);
      c.rect(12, 13, 17, 14, SV.d);
      form(c, ov(14.5, 21, 6.8, 6.8), SV, -0.1);
      each(c, (x, y) => ov(14.5, 21, 5.2, 5.2)(x, y) && !ov(14.5, 21, 4.4, 4.4)(x, y) && c.set(x, y, x + y < 35 ? SV.d : SV.l));
      // a wreath of laurel
      for (let i = 0; i < 5; i++) {
        const a = 0.5 + i * 0.42;
        for (const s of [-1, 1]) {
          const x = 14.5 + s * Math.sin(a) * 3.2,
            y = 21.6 - Math.cos(a) * 3.2;
          c.set(x, y, SV.hi);
          c.set(x + s, y + 1, SV.dd);
        }
      }
      c.set(14, 25, SV.dd);
      c.set(15, 25, SV.dd);
    });
  }

  return done();
};
