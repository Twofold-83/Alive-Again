/* Food & drink, part 3 — sweets, cakes, drinks in cups, cans, cartons and bottles, and the larder (butter, eggs,
 * flour), drawn again finer than the stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture
 * each, standing on the bottom edge. The helpers are the ones of meals-2. */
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

  /* ---------- cakes and sweets ---------- */
  {
    icon('birthday-cake', (c) => {
      plate(c);
      const cx = 14.5,
        R = 9.6;
      // the drum of the cake, iced pink on the sides
      for (let y = 12; y <= 25; y++)
        for (let x = 5; x <= 24; x++) {
          const u = (x - cx) / R;
          if (Math.abs(u) > 1 || y > 23 + 1.8 * Math.sqrt(1 - u * u)) continue;
          c.set(x, y, band((u + 1) / 2, PK));
        }
      // a border of piped cream along the foot
      for (let x = 5; x <= 24; x++) {
        const u = (x - cx) / R,
          yb = Math.round(23 + 1.8 * Math.sqrt(Math.max(0, 1 - u * u)));
        if ((x - 5) % 3 === 2) continue;
        c.set(x, yb, x < 15 ? CW.l : CW.m);
        c.set(x, yb - 1, x < 15 ? CW.hi : CW.l);
      }
      // white icing over the top, running down the sides
      const drip = [3, 1, 4, 2, 5, 1, 3, 4, 2, 3];
      for (let x = 5; x <= 24; x++) {
        const u = (x - cx) / R,
          y0 = Math.round(12 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u))),
          n = drip[(x - 5) >> 1];
        for (let y = y0; y <= y0 + n; y++) c.set(x, y, y === y0 + n && n > 1 ? step(CW, band((u + 1) / 2, CW), 1) : band((u + 1) / 2, CW));
      }
      each(c, (x, y) => ov(cx, 12, R + 0.2, 2.6)(x, y) && c.set(x, y, y > 12 && x > 16 ? CW.l : x < 11 ? CW.hi : CW.l));
      each(c, (x, y) => ov(cx, 11.6, R - 1.4, 1.6)(x, y) && y < 11 && c.set(x, y, CW.m)); // the far edge of the top, in shade
      dots(c, '8,12 12,13 17,11 21,12 10,11 19,13', BL.l); // sugar beads
      dots(c, '11,12 16,13 20,11 7,11', PK.m);
      dots(c, '14,12 9,13 22,12', BUT.m);
      // three candles, the middle one further back
      const candle = (x, yb, yt, p) => {
        for (let y = yt; y <= yb; y++) {
          const s = (y - yt) % 3 === 1;
          c.set(x, y, s ? CW.hi : p.l);
          c.set(x + 1, y, s ? CW.m : p.d);
        }
        c.set(x, yt - 1, INK); // the wick
        c.set(x, yt - 2, FL.m);
        c.set(x + 1, yt - 2, FL.d);
        c.set(x, yt - 3, FL.hi);
        c.set(x + 1, yt - 3, FL.l);
        c.set(x, yt - 4, FL.l);
      };
      candle(9, 12, 7, BL);
      candle(14, 11, 6, LT);
      candle(19, 12, 7, RC);
    });

    icon('lollipop', (c) => {
      c.rect(14, 18, 15, 27, CW.l); // the stick
      c.col(15, 18, 27, CW.d);
      c.set(14, 27, CW.m);
      c.set(15, 27, CW.dd);
      c.row(19, 14, 15, CW.dd); // in the shade of the sweet
      const cx = 14.5,
        cy = 10,
        R = 8.6;
      each(c, (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          r = Math.hypot(dx, dy);
        if (r > R) return;
        const a = Math.atan2(dy, dx),
          k = (((a / (2 * Math.PI) + r / 5.4) % 1) + 1) % 1,
          q = k < 0.5 ? RC : CR,
          t = ((dx + dy) / R) * 0.7 + (r / R) ** 2 * 0.3;
        c.set(x, y, t < -0.35 ? q.l : t < 0.35 ? q.m : t < 0.75 ? q.d : q.dd);
      });
      glint(c, 9, 5, CR.hi, true);
      dots(c, '19,15 20,14', CR.l); // light thrown back on the far rim
      // a ribbon tied round the stick
      dots(c, '11,20 12,20 12,21 13,21 16,21 17,21 17,20 18,20 11,22 18,22', BL.l);
      dots(c, '14,21 15,21 12,22 17,22', BL.m);
      dots(c, '13,23 16,23 14,22 15,22', BL.d);
    });

    icon('ice-lolly', (c) => {
      // the stick
      c.rect(13, 20, 16, 27, WD.m);
      c.col(13, 20, 27, WD.l);
      c.col(16, 20, 27, WD.d);
      c.clear(13, 27);
      c.clear(16, 27);
      c.row(27, 14, 15, WD.d);
      c.row(20, 13, 16, WD.dd); // in the shade of the ice
      // the ice: a block with a rounded top in three flavours, a bite out of one corner
      const ice = (x, y) => (x >= 7 && x <= 22 && y >= 8 && y <= 20) || (y <= 8 && ov(14.5, 8, 7.9, 5.6)(x, y)),
        bite = ov(22.4, 4.6, 3.4, 3.2),
        nick = ov(22.4, 4.6, 4.6, 4.4);
      each(c, (x, y) => {
        if (!ice(x, y) || bite(x, y)) return;
        const w = [0, 1, 1, 0][x % 4],
          p = y < 9 + w ? RC : y < 15 + w ? OR : YL,
          u = (x - 7) / 15;
        c.set(x, y, nick(x, y) ? p.l : y === 20 ? p.d : band(u, p));
      });
      dots(c, '9,4 10,4 8,5', RC.hi); // frost on the top
      dots(c, '9,21 10,21 9,22', YL.m); // a drop running off
      dots(c, '10,22', YL.d);
      c.set(15, 22, YL.l);
      c.set(15, 23, YL.d);
    });

    const JL = T('#ffb4a8', '#ec6c68', '#cc4450', '#9c3040', '#6a2232');
    icon(
      'jelly',
      (c) => {
        plate(c);
        /* a fluted mould turned out: two tiers and a crown; the fluting is drawn by the angle round the middle */
        const tier = (y0, y1, hb, ht, lift) => {
          for (let y = y0; y <= y1 + lift; y++) {
            const h = ht + ((hb - ht) * Math.min(1, (y - y0) / (y1 - y0))),
              a = Math.ceil(14.5 - h),
              b = Math.floor(14.5 + h);
            for (let x = a; x <= b; x++) {
              const u = (x - 14.5) / h;
              if (y > y1 + lift * Math.sqrt(Math.max(0, 1 - u * u))) continue;
              const f = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 7);
              let tone = band((x - a) / (b - a), JL);
              if (f % 2) tone = step(JL, tone, 1);
              c.set(x, y, tone);
            }
          }
        };
        tier(16, 23, 10.4, 9.4, 1.6);
        each(c, (x, y) => ov(14.5, 16, 9.4, 1.6)(x, y) && c.set(x, y, x < 12 ? JL.hi : JL.l)); // the ledge
        tier(9, 15, 7.6, 6.6, 1.4);
        each(c, (x, y) => ov(14.5, 9, 6.6, 1.5)(x, y) && c.set(x, y, x < 12 ? JL.hi : JL.l)); // the crown
        form(c, (x, y) => y < 9 && ov(14.5, 9, 4.2, 3)(x, y), JL, -0.2);
        dots(c, '13,6 12,7', JL.hi);
        // windows of light
        dots(c, '9,11 9,12 9,13 10,11', CW.hi);
        dots(c, '7,18 7,19 7,20 8,18', CW.hi);
        dots(c, '19,19 20,19', JL.l);
      },
      (c) => {
        // it wobbles
        dots(c, '4,11 3,12 3,13 4,14 25,11 26,12 26,13 25,14 2,17 2,18 27,17 27,18', C.ghost);
      }
    );

    const MB = T('#f0c488', '#d49a58', '#b47a40', '#86562e', '#5c3a20'), // the baked top
      BB = T('#a8a8d8', '#6a6aa8', '#4a4a84', '#33335e', '#222240'), // blueberries
      PC = T('#fff8d8', '#f4e4a8', '#dcc480', '#b09c60', '#7c6c44'); // the paper case
    icon('muffin', (c) => {
      each(c, (x, y) => {
        const half = 8.4 - (y - 16) * 0.18;
        if (y < 16 || y > 27 || Math.abs(x - 14.5) > half) return;
        const u = (x - 14.5) / half,
          k = Math.floor((u + 1) * 5.5);
        c.set(x, y, k % 2 ? (u > 0.35 ? PC.dd : PC.d) : u > 0.35 ? PC.d : u < -0.5 ? PC.l : PC.m);
      });
      c.row(27, 7, 22, PC.dd);
      // the top, risen over the case
      const top = (x, y) => ov(14.5, 12.5, 11.6, 7.2)(x, y) && (y <= 15 || ov(14.5, 15, 11.6, 2.8)(x, y));
      form(c, top, MB, -0.05);
      pores(c, top, MB, 3, 5, 11);
      // cracks where it rose
      c.line(10, 9, 13, 11, MB.dd);
      c.line(13, 11, 15, 10, MB.dd);
      c.line(17, 8, 19, 11, MB.d);
      dots(c, '10,8 13,10 18,7', MB.hi);
      // blueberries
      for (const [x, y] of [[8, 12], [13, 7], [19, 9], [22, 13], [12, 15], [17, 14], [5, 15]]) bead(c, x, y, BB);
      dots(c, '6,9 7,8 9,6 11,5 15,5 21,7 16,9 10,13 20,12 14,13', CR.hi); // sugar
    });

    icon('cake-slice', (c) => {
      plate(c, 25.6, 12.8);
      /* a wedge seen from its cut side: the point on the left, the iced back on the right, layers across */
      const top = (x) => 23 - (x - 3) * 0.6;
      for (let x = 3; x <= 25; x++)
        for (let y = Math.round(top(x)); y <= 24; y++) {
          const d = y - top(x); // depth below the icing
          let col;
          if (x >= 24) col = x === 24 ? CW.l : CW.m; // the iced back
          else if (d < 1.6) col = CW.l;
          else if (y >= 17 && y <= 18) col = y === 17 ? SJ.m : SJ.d;
          else if (y === 16) col = CW.m;
          else col = (x * 5 + y * 3) % 11 === 0 ? SP.d : x < 8 ? SP.l : SP.m;
          c.set(x, y, col);
        }
      for (let x = 3; x <= 23; x++) c.set(x, Math.round(top(x)) - 1, CW.hi); // the icing on top catches the light
      c.row(24, 4, 23, SP.d);
      // a dollop of cream and a strawberry
      form(c, ov(21, 10.6, 3.6, 1.8), { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d });
      form(c, ov(21, 7.6, 2.8, 3), SJ, -0.1);
      dots(c, '20,7 22,6 21,9 22,8', BUT.l); // seeds
      c.set(20, 6, SJ.hi);
      leaf(c, 21, 4.6, Math.PI, 3.4, 2.2);
      leaf(c, 21, 4.6, 0, 3.4, 2.2);
      c.set(21, 3, LF.d);
    });

    icon('cotton-candy', (c) => {
      // the paper cone
      each(c, (x, y) => {
        const half = 3.2 - (y - 17) * 0.22;
        if (y < 17 || y > 27 || Math.abs(x - 14.5) > half) return;
        const u = (x - 14.5) / half;
        c.set(x, y, (x + y) % 5 === 0 ? PK.m : u < -0.3 ? CW.hi : u < 0.4 ? CW.l : CW.m);
      });
      const fl = any(ov(14.5, 10.5, 9.4, 6.8), ov(8, 8, 4.6, 4.4), ov(20.5, 7.5, 5, 4.8), ov(14, 5, 5.4, 3.4), ov(8.6, 14, 4.4, 3.8), ov(20.4, 14, 4.6, 3.8), ov(14.5, 16, 5, 2.4));
      form(c, fl, PK, -0.1);
      // wisps of spun sugar
      each(c, (x, y) => {
        if (!fl(x, y)) return;
        const k = Math.sin(x * 1.3 + y * 0.6) + Math.sin(y * 1.7 - x * 0.4);
        if (k > 1.3) c.set(x, y, step(PK, c.get(x, y), -1));
        else if (k < -1.4) c.set(x, y, step(PK, c.get(x, y), 1));
      });
      dots(c, '7,6 8,5 12,3 13,3 18,4 19,4 6,11 10,8', PK.hi);
    });

    const HN = T('#fff0a0', '#f8cc58', '#e0a030', '#b07420', '#7c5018'), // honey
      TC = T('#e8a070', '#c4744a', '#a05838', '#784028', '#522c1e'); // glazed clay
    icon('honey-pot', (c) => {
      form(c, (x, y) => y >= 11 && ov(14.5, 18.6, 10.6, 8.6)(x, y), TC, -0.1); // the belly
      upright(c, 14.5, 9, 11, () => 6.9, TC); // the neck
      upright(c, 14.5, 7, 8, () => 7.9, TC); // the rim
      form(c, (x, y) => y <= 6 && ov(14.5, 6.6, 7, 3.4)(x, y), TC); // the lid
      c.rect(13, 2, 16, 3, TC.m); // its knob
      c.row(2, 13, 15, TC.l);
      c.col(16, 2, 3, TC.d);
      // honey oozing from under the lid and running down
      c.row(8, 8, 21, HN.m);
      c.row(7, 9, 12, HN.l);
      for (const [x, n] of [[8, 4], [9, 3], [12, 6], [13, 5], [17, 3], [20, 5], [21, 4]]) {
        c.col(x, 8, 8 + n, HN.m);
        c.set(x, 8 + n, HN.d);
      }
      dots(c, '12,10 12,11 20,9 20,10 8,9', HN.hi);
      // the label: a piece of honeycomb
      c.rect(10, 15, 19, 21, CR.l);
      c.col(10, 15, 21, CR.hi);
      c.col(19, 15, 21, CR.d);
      c.row(21, 11, 19, CR.d);
      for (let y = 16; y <= 20; y++)
        for (let x = 11; x <= 18; x++) {
          const r = (y - 16) >> 1,
            wall = (y - 16) % 2 === 0 || (x + (r % 2 ? 2 : 0)) % 4 === 0;
          c.set(x, y, wall ? HN.d : x < 14 ? HN.hi : HN.l);
        }
      // the dipper resting in the notch of the lid
      tube(c, [[17.6, 8, 1], [24.6, 2.6, 1]], WD);
      c.set(24, 2, WD.l);
    });

    const MC = T('#ffe4ec', '#f8bccc', '#e498b0', '#bc7494', '#8a5474'); // macaron shells
    icon('macaron', (c) => {
      const frill = (y) => {
        for (let x = 3; x <= 26; x++) c.set(x, y, x % 2 ? MC.l : x > 20 ? MC.dd : MC.d);
      };
      form(c, (x, y) => y >= 20 && ov(14.5, 20, 11.6, 6.4)(x, y), MC, 0.1); // the bottom shell
      frill(20);
      frill(19);
      // the cream between
      for (let x = 4; x <= 25; x++) {
        c.set(x, 17, x < 10 ? CR.hi : x > 21 ? CR.m : CR.l);
        c.set(x, 18, x < 10 ? CR.l : x > 21 ? CR.d : CR.m);
      }
      frill(16);
      frill(15);
      form(c, (x, y) => y <= 15 && ov(14.5, 15, 11.6, 6.6)(x, y), MC, -0.1); // the top shell
      for (let x = 3; x <= 26; x++) c.set(x, 15, x % 2 ? MC.m : x > 20 ? MC.dd : MC.d);
      glint(c, 8, 10, MC.hi, true);
      dots(c, '14,10 18,11 11,12', MC.hi);
    });

    const IC = T('#f8eee0', '#ecdcc4', '#d4bea0', '#ac9478', '#7c6a56'); // vanilla
    icon('sundae', (c) => {
      // the foot and the stem of the glass
      form(c, ov(14.5, 26, 6.4, 1.6), GL, 0.1);
      c.rect(14, 22, 15, 24, GL.l);
      c.col(15, 22, 24, GL.d);
      // the bowl of the glass: ice cream inside, glass at the edges
      for (let y = 13; y <= 21; y++) {
        const h = 9.4 - ((y - 13) / 8) ** 2 * 5,
          a = Math.ceil(14.5 - h),
          b = Math.floor(14.5 + h);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a),
            p = y <= 15 ? IC : y <= 18 ? PK : CO;
          c.set(x, y, x === a ? GL.hi : x === b ? GL.d : x === a + 1 ? GL.l : band(u, p));
        }
      }
      c.row(13, 6, 23, GL.l); // the rim
      // three scoops, a chocolate one behind
      form(c, ov(14.5, 8.4, 4.6, 3.8), CO);
      form(c, ov(10, 10.8, 4.8, 3.8), PK, -0.1);
      form(c, ov(19, 10.8, 4.8, 3.8), IC);
      dots(c, '8,8 9,8 7,9 17,8 18,8', CR.hi);
      // chocolate sauce running over them
      for (const [x, n] of [[9, 2], [11, 3], [17, 2], [20, 3], [13, 1]]) c.col(x, 9, 9 + n, CO.d);
      dots(c, '9,11 20,12 11,12', CO.dd);
      // whipped cream and a cherry
      form(c, ov(14.5, 6.6, 3.8, 2.4), { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d });
      form(c, ov(14.5, 3.8, 1.9, 1.7), SJ);
      c.set(14, 3, SJ.hi);
      c.set(16, 2, STEM.d);
      c.set(17, 2, STEM.m);
      // a wafer stuck in at the side
      c.poly([[4, 4], [7, 3], [9, 10], [6, 11]], WD.l);
      c.line(5, 6, 8, 5, WD.d);
      c.line(5, 8, 8, 7, WD.d);
      c.line(6, 4, 8, 10, WD.m);
    });

    const GB = T('#ffb4a4', '#f06a5c', '#d03e46', '#a02c3a', '#6c2030');
    icon('gummy-bear', (c) => {
      const bear = any(ov(14.5, 8.6, 5.6, 4.8), ov(9.4, 4.8, 2.2, 2.2), ov(19.6, 4.8, 2.2, 2.2), ov(14.5, 18.4, 6.8, 6.6), ov(7.6, 15.6, 2.8, 3.4), ov(21.4, 15.6, 2.8, 3.4), ov(9.8, 24, 3.4, 3), ov(19.2, 24, 3.4, 3));
      form(c, bear, GB, 0);
      // light passes through the jelly: the belly glows
      each(c, (x, y) => ov(14.5, 19, 3.6, 4.2)(x, y) && c.set(x, y, y < 18 ? GB.l : GB.m));
      // the creases where the limbs meet the body
      dots(c, '10,13 10,14 19,13 19,14 12,22 17,22', GB.dd);
      // the face
      c.set(12, 8, GB.dd);
      c.set(17, 8, GB.dd);
      form(c, ov(14.5, 10.6, 2.4, 1.6), { l: GB.hi, m: GB.l, d: GB.m, dd: GB.m });
      c.row(10, 14, 15, GB.dd); // the nose
      // shine
      glint(c, 10, 5, GB.hi);
      dots(c, '9,3 8,4 18,3 10,16 9,17 6,14', GB.hi);
    });
  }

  /* ---------- drinks ---------- */
  {
    const LD = T('#787690', '#56546a', '#403e52', '#2e2c3a', '#201e28'), // a black plastic lid
      SL = T('#e0b080', '#c08c5c', '#9c6c44', '#744e32', '#503624'); // cardboard
    icon(
      'coffee-cup',
      (c) => {
        const half = (y) => 6.2 + ((27 - y) / 16) * 2.2; // wider at the top
        upright(c, 14.5, 11, 27, half, CW);
        c.row(27, 9, 20, CW.d);
        upright(c, 14.5, 15, 22, (y) => half(y) + 0.6, SL); // the sleeve
        for (let y = 16; y <= 21; y++) if (y % 2) for (let x = 7; x <= 22; x++) c.get(x, y) && c.set(x, y, step(SL, c.get(x, y), 1)); // its ribs
        form(c, ov(14.5, 18.5, 2, 1.4), flat(SL.dd)); // a bean printed on it
        c.row(18, 13, 16, SL.l);
        // the lid: a rim, a raised top and a hole to drink from
        upright(c, 14.5, 9, 11, () => 9.2, LD);
        c.row(11, 5, 24, LD.dd);
        upright(c, 14.5, 6, 8, (y) => 7.4 - (8 - y) * 0.8, LD);
        c.row(6, 9, 15, LD.hi);
        c.rect(17, 7, 18, 7, INK);
        c.set(17, 6, LD.l);
      },
      (c) => {
        steam(c, 17, 0, 4, 2);
        steam(c, 12, 1, 4, 5);
      }
    );

    icon('milk-carton', (c) => {
      /* a gable-topped carton turned a little: the front, the right side going back, the roof and the sealed fin */
      c.rect(4, 12, 17, 27, CR.l); // the front
      c.col(4, 12, 27, CR.hi);
      c.col(17, 12, 27, CR.m);
      for (let X = 18; X <= 21; X++) c.col(X, 12 - (X - 17), 27 - (X - 17), X === 21 ? CR.dd : CR.d); // the side
      c.poly([[4, 11], [17, 11], [19, 6], [6, 6]], CR.hi); // the roof, facing up to the light
      c.row(11, 4, 17, CR.d); // the fold
      c.poly([[18, 11], [21, 8], [19, 6]], CR.m); // the gable folded in at the side
      c.line(18, 10, 19, 7, CR.dd);
      c.rect(6, 3, 19, 5, CR.l); // the fin
      c.row(3, 6, 19, CR.hi);
      c.row(5, 6, 19, CR.d);
      c.col(19, 3, 5, CR.d);
      // a blue band and a drop of milk
      c.rect(4, 21, 17, 24, MBL.m);
      c.row(21, 4, 17, MBL.l);
      c.row(24, 4, 17, MBL.d);
      c.col(4, 21, 24, MBL.l);
      for (let X = 18; X <= 21; X++) c.col(X, 21 - (X - 17), 24 - (X - 17), MBL.dd);
      form(c, any(ov(10.5, 17.2, 2.3, 2.3), (x, y) => y < 17 && y >= 13 && Math.abs(x - 10.5) <= (y - 13) * 0.6), MBL, -0.1);
      c.set(10, 16, MBL.hi);
      c.row(26, 5, 16, CR.m);
    });

    icon('juice-box', (c) => {
      c.rect(6, 12, 17, 27, OR.m); // the front
      c.col(6, 12, 27, OR.l);
      c.col(17, 12, 27, OR.d);
      for (let X = 18; X <= 21; X++) c.col(X, 12 - (X - 17), 27 - (X - 17), X === 21 ? OR.dd : OR.d); // the side
      c.poly([[6, 11], [17, 11], [21, 7], [10, 7]], OR.l); // the top
      c.row(11, 6, 17, OR.hi);
      // the label: an orange on a pale ground
      c.rect(7, 16, 16, 24, CR.l);
      c.col(7, 16, 24, CR.hi);
      c.row(24, 7, 16, CR.d);
      form(c, ov(11.5, 20.5, 3, 3), OR, -0.1);
      c.set(10, 19, OR.hi);
      leaf(c, 13, 17.6, -0.6, 3.4, 2);
      for (let X = 18; X <= 21; X++) c.col(X, 16 - (X - 17), 24 - (X - 17), CR.d);
      // the straw, bent over
      c.rect(15, 4, 16, 9, CW.l);
      c.col(16, 4, 9, CW.m);
      c.set(17, 3, CW.l);
      c.set(18, 2, CW.l);
      c.set(17, 4, CW.m);
      c.set(18, 3, CW.m);
      c.set(19, 2, CW.d);
      c.row(9, 15, 16, ST.d); // the foil it goes through
    });

    const OJ = T('#ffd898', '#f8b050', '#e89030', '#c06c24', '#8c4e1c');
    icon('orange-juice', (c) => {
      for (let y = 8; y <= 27; y++) {
        const h = 7.2 - ((y - 8) / 19) * 1.2,
          a = Math.ceil(13.5 - h),
          b = Math.floor(13.5 + h);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a),
            edge = x === a || x === b;
          if (y >= 25) c.set(x, y, band(u, GL)); // the thick bottom
          else if (y >= 11 && !edge) c.set(x, y, band(u, OJ));
          else c.set(x, y, edge ? (x === a ? GL.hi : GL.d) : u < 0.3 ? GL.hi : GL.l);
        }
      }
      c.row(11, 8, 19, OJ.hi); // the top of the juice
      c.row(8, 7, 20, GL.l); // the rim
      dots(c, '9,15 11,19 16,14 15,21 10,23 17,18', OJ.l); // pulp, bubbles
      // a slice of orange on the rim
      each(c, (x, y) => {
        const r = Math.hypot(x - 21, y - 9);
        if (r > 4.6 || y > 10) return;
        c.set(x, y, r > 3.7 ? OR.d : r > 2.9 ? CR.l : (Math.round(Math.atan2(y - 9, x - 21) * 2.2) % 2 ? OJ.m : OJ.l));
      });
      c.set(21, 9, CR.l);
      // a straw
      c.line(10, 10, 7, 3, CR.hi);
      c.line(11, 10, 8, 3, RC.m);
      c.set(7, 2, RC.l);
    });

    icon('soda-can', (c) => {
      upright(c, 14.5, 6, 27, (y) => (y <= 7 ? 6 : y >= 25 ? 7 - (y - 24) * 0.6 : 7), (x, y, u) => {
        if (y <= 7 || y >= 25) return ST;
        const w = 15.5 + 2 * Math.sin(u * Math.PI * 1.6 + 0.4);
        return y >= w - 1 && y <= w + 1 ? CR : y === Math.round(w + 2) ? flat(RC.dd) : RC;
      });
      each(c, (x, y) => ov(14.5, 5.4, 5.6, 1.5)(x, y) && c.set(x, y, x < 12 ? ST.hi : x > 18 ? ST.m : ST.l)); // the lid
      c.row(4, 14, 17, ST.d); // the tab
      c.set(16, 5, ST.dd);
      dots(c, '10,12 11,20 18,10 19,22 16,13', RC.hi); // dew
    });

    icon('soda-cup', (c) => {
      const half = (y) => 5.8 + ((27 - y) / 17) * 2.6;
      upright(c, 14.5, 10, 27, half, (x, y, u) => {
        const w = 18 + 1.6 * Math.sin(u * Math.PI * 2);
        return y >= w - 1.2 && y <= w + 1.2 ? CR : RC;
      });
      c.row(27, 9, 20, RC.dd);
      // the lid
      upright(c, 14.5, 8, 9, () => 9.4, CW);
      c.row(9, 5, 24, CW.d);
      form(c, (x, y) => y <= 8 && ov(14.5, 8, 7.6, 2.4)(x, y), CW, -0.2);
      c.row(6, 10, 16, CW.hi);
      // a striped straw
      for (let i = 0; i <= 5; i++) {
        const x = 16 + i * 0.6,
          y = 7 - i;
        c.set(x, y, i % 3 ? CW.hi : RC.m);
        c.set(x + 1, y, i % 3 ? CW.m : RC.d);
      }
    });

    const WB = T('#f0f8fc', '#cce8f2', '#a0d0e0', '#72a8bc', '#4c7c90'); // water in clear plastic
    icon('water-bottle', (c) => {
      const half = (y) => (y <= 4 ? 2.6 : y === 5 ? 2.2 : y <= 9 ? 2.2 + (y - 5) * 0.65 : y === 12 || y === 13 || y === 22 || y === 23 ? 4.2 : y === 27 ? 4.3 : 4.9);
      upright(c, 14.5, 2, 27, half, (x, y) => (y <= 4 ? MBL : y >= 15 && y <= 20 ? MBL : WB));
      for (let x = 12; x <= 17; x += 2) c.col(x, 2, 4, MBL.d); // ribs of the cap
      c.row(5, 12, 17, WB.d);
      // the label: blue, with a pale wave
      for (let x = 10; x <= 19; x++) {
        const y = 17 + Math.round(Math.sin((x - 10) * 0.9));
        c.set(x, y, WB.hi);
        c.set(x, y + 1, WB.l);
      }
      c.row(15, 10, 19, MBL.l);
      c.row(20, 10, 19, MBL.dd);
      c.col(11, 7, 24, WB.hi); // a long glint
    });

    icon('milkshake', (c) => {
      form(c, ov(14.5, 26.2, 5.4, 1.4), GL, 0.1); // the foot
      c.rect(14, 22, 15, 24, GL.l);
      c.col(15, 22, 24, GL.d);
      for (let y = 11; y <= 21; y++) {
        const h = 7 - (y - 11) * 0.24,
          a = Math.ceil(14.5 - h),
          b = Math.floor(14.5 + h);
        for (let x = a; x <= b; x++) c.set(x, y, x === a ? GL.hi : x === b ? GL.d : band((x - a) / (b - a), PK));
      }
      c.row(11, 8, 21, GL.l);
      // whipped cream, a cherry, a straw
      const CC = { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d };
      form(c, ov(14.5, 9.4, 7.2, 2.4), CC);
      form(c, ov(14.5, 6.8, 5, 2.2), CC, -0.1);
      form(c, ov(14.5, 4.8, 2.8, 1.6), CC, -0.2);
      form(c, ov(16, 3.4, 1.8, 1.6), SJ);
      c.set(15, 3, SJ.hi);
      c.set(17, 2, STEM.d);
      c.line(10, 9, 7, 3, CW.hi);
      c.line(11, 9, 8, 3, RC.m);
      dots(c, '8,5 9,7', RC.m);
      dots(c, '10,17 12,14 17,19 16,13', PK.hi); // bubbles
    });

    icon('lemonade', (c) => {
      const cx = 13.5,
        half = (y) => 7 + Math.sin(((y - 6) / 21) * Math.PI) * 1.4;
      tube(c, smooth([[20, 10], [25, 11.2], [25.6, 16], [24.4, 21], [20, 22.6]], 1.2), GL); // the handle
      for (let y = 6; y <= 27; y++) {
        const h = half(y),
          a = Math.ceil(cx - h),
          b = Math.floor(cx + h);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a),
            edge = x === a || x === b || y === 27;
          c.set(x, y, edge ? (x === a ? GL.hi : GL.d) : y >= 10 ? band(u, YL) : u < 0.3 ? GL.hi : GL.l);
        }
      }
      c.row(10, 7, 20, YL.hi);
      c.poly([[3, 5], [7, 5], [7, 8]], GL.l); // the lip
      c.row(5, 3, 20, GL.l);
      // ice and slices of lemon
      for (const [x, y] of [[8, 11], [15, 12], [11, 14]]) {
        c.rect(x, y, x + 2, y + 2, GL.hi);
        c.col(x + 2, y, y + 2, GL.m);
        c.row(y + 2, x, x + 2, GL.m);
      }
      for (const [x, y] of [[16, 19], [9, 21]]) {
        form(c, ov(x, y, 2.6, 2.6), { l: YL.l, m: YL.l, d: YL.m, dd: YL.d });
        dots(c, `${x},${y} ${x - 1},${y - 1} ${x + 1},${y + 1}`, CR.hi);
      }
      dots(c, '12,18 18,15 10,25 17,24', YL.l); // bubbles
    });

    const MR = T('#f49c84', '#d0604c', '#ac4038', '#802e30', '#561f24'); // a red glazed mug
    icon(
      'hot-chocolate',
      (c) => {
        tube(c, smooth([[19.5, 14], [24.2, 14.8], [25, 19], [23.4, 22.6], [19.5, 23]], 1.5), MR); // the handle
        upright(c, 12.5, 11, 27, (y) => (y === 27 ? 7 : 7.6), MR);
        each(c, (x, y) => ov(12.5, 11, 7.6, 2.2)(x, y) && c.set(x, y, ov(12.5, 11.2, 6.4, 1.4)(x, y) ? CO.m : y < 11 ? MR.l : MR.hi));
        c.row(11, 8, 12, CO.l);
        // marshmallows
        const mallow = (x, y, p) => {
          c.rect(x, y, x + 2, y + 2, p.l);
          c.row(y, x, x + 2, p.hi);
          c.col(x + 2, y + 1, y + 2, p.m);
          c.set(x + 2, y + 2, p.d);
        };
        mallow(7, 8, CW);
        mallow(11, 7, PK);
        mallow(15, 8, CW);
        mallow(10, 10, PK);
        mallow(13, 10, CW);
      },
      (c) => {
        steam(c, 9, 0, 5, 0);
        steam(c, 13, 0, 4, 3);
        steam(c, 17, 0, 5, 1);
      }
    );

    const MT = T('#f6e2c4', '#e2c29c', '#c8a278', '#a07c58', '#745a40'), // milk tea
      PU = T('#d8bce8', '#a888cc', '#8464aa', '#604880', '#42325a'), // a fat straw
      BP = T('#7a6058', '#54403a', '#3c2c28', '#2a1e1b', '#1c1412'); // tapioca pearls
    icon('bubble-tea', (c) => {
      const half = (y) => 6 + ((27 - y) / 18) * 2;
      for (let y = 9; y <= 27; y++) {
        const h = half(y),
          a = Math.ceil(14.5 - h),
          b = Math.floor(14.5 + h);
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a);
          c.set(x, y, x === a ? GL.hi : x === b ? GL.d : y >= 12 ? band(u, MT) : u < 0.3 ? GL.hi : GL.l);
        }
      }
      c.row(12, 8, 21, MT.hi);
      for (const [x, y] of [[9.5, 25], [13, 25.4], [16.6, 25], [20, 25.2], [11.2, 22.6], [15, 22.4], [18.6, 22.6]]) {
        form(c, ov(x, y, 1.7, 1.7), BP);
        c.set(Math.round(x - 1), Math.round(y - 1), BP.hi);
      }
      tube(c, [[16.4, 24, 1.5], [18.4, 4, 1.5]], PU); // the straw
      // the domed lid
      each(c, (x, y) => y <= 9 && ov(14.5, 9, 8.2, 4)(x, y) && c.set(x, y, Math.abs(x - 17.4) < 1.6 && y > 5 ? c.get(x, y) || GL.l : x < 11 ? GL.hi : x > 19 ? GL.m : GL.l));
      c.row(9, 6, 23, GL.m);
      tube(c, [[17.6, 8, 1.5], [18.4, 3.6, 1.5]], PU);
    });

    const TT = T('#fff0d8', '#f4d4a8', '#dcb07c', '#b08658', '#7e6040'); // a rubber teat
    icon('baby-bottle', (c) => {
      upright(c, 14.5, 3, 5, (y) => (y === 3 ? 1.1 : 1.6), TT);
      upright(c, 14.5, 6, 8, (y) => 2.4 + (y - 6) * 1.1, TT);
      upright(c, 14.5, 9, 11, () => 5.6, MBL); // the collar
      for (let x = 10; x <= 19; x += 2) c.col(x, 9, 11, MBL.d);
      upright(c, 14.5, 12, 27, (y) => (y === 27 ? 4.2 : 4.9), (x, y) => (y >= 15 ? CW : GL));
      c.row(15, 10, 19, CW.hi); // the top of the milk
      for (const y of [16, 19, 22, 25]) c.row(y, 17, 18, MBL.m); // marks
      c.row(19, 16, 18, MBL.m);
      c.row(25, 16, 18, MBL.m);
    });
  }

  /* ---------- the larder: sauces, butter, eggs, flour ---------- */
  {
    icon('ketchup', (c) => {
      upright(c, 14.5, 2, 3, () => 2.2, CW); // the flip lid
      upright(c, 14.5, 4, 8, () => 3.6, CW); // the cap
      c.row(4, 11, 18, CW.d); // the hinge
      c.row(8, 11, 18, CW.d);
      upright(c, 14.5, 9, 27, (y) => (y === 9 ? 4.6 : y === 10 ? 5.8 : y === 27 ? 6.2 : 6.8), (x, y) => (y >= 14 && y <= 22 ? CR : RC));
      c.row(14, 8, 21, CR.d);
      c.row(22, 8, 21, CR.d);
      // a tomato on the label
      form(c, ov(14.5, 18.6, 2.8, 2.4), RC, -0.1);
      c.set(13, 17, RC.hi);
      leaf(c, 14.5, 16.2, Math.PI, 2.6, 1.6);
      leaf(c, 14.5, 16.2, 0, 2.6, 1.6);
      c.row(27, 9, 20, RC.dd);
    });

    const MS = T('#fff4a8', '#f8d858', '#e0b434', '#b08828', '#7c601e'); // mustard
    icon('mustard', (c) => {
      for (let y = 2; y <= 8; y++) upright(c, 14.5, y, y, () => 0.5 + (y - 2) * 0.42, CW); // the nozzle
      c.set(14, 2, MS.m); // a bead of mustard at its tip
      upright(c, 14.5, 9, 10, () => 3.8, CW); // the collar
      c.row(10, 11, 18, CW.d);
      upright(c, 14.5, 11, 27, (y) => (y === 11 ? 4.4 : y === 12 ? 5.2 : y === 27 ? 5.2 : 5.8), (x, y) => (y >= 15 && y <= 22 ? CR : MS));
      c.row(15, 9, 20, CR.d);
      c.row(22, 9, 20, CR.d);
      // a dollop of mustard on the label, a sprig of the plant
      form(c, ov(14.5, 19, 2.6, 1.8), MS, -0.1);
      c.set(13, 18, MS.hi);
      c.line(16, 17, 18, 16, LF.m);
      c.set(18, 15, BUT.m);
      c.row(27, 10, 19, MS.dd);
    });

    const BT = T('#fffad0', '#fbe88c', '#ecca5c', '#c4a044', '#8c7030'); // butter
    icon('butter', (c) => {
      // the dish
      form(c, ov(14.5, 24.6, 12.8, 3), CW, 0.2);
      each(c, (x, y) => ov(14.5, 24, 11.2, 1.9)(x, y) && c.set(x, y, x < 9 ? CW.hi : CW.l));
      // the block, turned a little: a front, a top, a cut end
      c.rect(6, 17, 20, 23, BT.m); // the front
      c.row(23, 6, 20, BT.d);
      c.col(6, 17, 23, BT.l);
      c.poly([[6, 16], [20, 16], [24, 12], [10, 12]], BT.l); // the top
      c.row(16, 6, 20, BT.hi);
      c.poly([[21, 16], [24, 13], [24, 19], [21, 23]], BT.d); // the end
      c.col(24, 13, 19, BT.dd);
      // knife marks on the top, a curl of butter on the dish
      c.line(11, 15, 13, 13, BT.m);
      c.line(15, 15, 17, 13, BT.m);
      // a curl of butter on the dish, in front
      form(c, ov(10, 24, 3.4, 1.8), BT, -0.1);
      c.line(8, 24, 11, 23, BT.d);
      c.row(23, 8, 9, BT.hi);
    });

    const PB = T('#e6e2d6', '#cac4b6', '#aca698', '#888274', '#605c52'), // grey pulp
      EG = T('#fffaf0', '#f4ead8', '#dccdb4', '#b4a48a', '#847660'), // white eggs
      EB = T('#f8d8b0', '#e0b486', '#c49264', '#9a6e48', '#6c4e34'); // brown eggs
    icon('egg-carton', (c) => {
      // the lid, open behind
      c.poly([[4, 14], [25, 14], [24, 5], [5, 5]], PB.m);
      c.row(5, 5, 24, PB.hi);
      c.row(6, 5, 24, PB.l);
      for (const x of [8, 14, 20]) {
        form(c, ov(x + 0.5, 10, 2.6, 2.6), { l: PB.l, m: PB.m, d: PB.d, dd: PB.d }); // the hollows inside the lid
        c.set(x, 9, PB.d);
      }
      // the eggs: a back row and a front row
      const egg = (x, y, p) => {
        form(c, ov(x, y, 3, 3.6), p, -0.1);
        c.set(Math.round(x - 1), Math.round(y - 2), p.hi);
      };
      egg(8.5, 13, EB);
      egg(14.5, 12.6, EG);
      egg(20.5, 13, EB);
      egg(8.5, 16.4, EG);
      egg(14.5, 16, EB);
      egg(20.5, 16.4, EG);
      // the tray: a front with three cups
      for (let x = 3; x <= 26; x++) for (let y = 18; y <= 22; y++) c.set(x, y, y === 18 ? PB.l : x < 6 ? PB.l : PB.m);
      for (const x of [8.5, 14.5, 20.5]) form(c, (px, py) => py >= 19 && ov(x, 19, 3.6, 8)(px, py), PB, 0.1);
      c.row(18, 3, 26, PB.hi);
      dots(c, '11,22 12,24 17,22 18,24', PB.d);
    });

    const KP = T('#fbf6ea', '#eee6d2', '#d8ccb2', '#b2a488', '#827660'), // a paper sack
      WH = T('#f8e0a0', '#e8c070', '#cc9c4c', '#a07438', '#74522a'); // wheat
    icon('flour-bag', (c) => {
      // the sack: a front and a gusset on the right
      for (let y = 9; y <= 27; y++) {
        const b = Math.round(Math.sin(((y - 9) / 18) * Math.PI) * 0.8);
        for (let x = 6 - b; x <= 23 + b; x++) c.set(x, y, x <= 6 - b ? KP.hi : x >= 20 ? (x >= 22 + b ? KP.dd : KP.d) : x < 9 ? KP.l : KP.m);
      }
      c.col(19, 9, 27, KP.d);
      c.row(27, 6, 23, KP.d);
      // the top, rolled over twice
      c.rect(7, 5, 22, 8, KP.l);
      c.row(5, 7, 22, KP.hi);
      c.row(7, 7, 22, KP.d);
      c.row(8, 6, 23, KP.dd);
      c.col(22, 5, 8, KP.d);
      // a blue band
      c.rect(6, 21, 23, 23, MBL.m);
      c.row(21, 6, 23, MBL.l);
      c.rect(20, 21, 23, 23, MBL.d);
      c.row(23, 6, 19, MBL.d);
      // a sheaf of wheat
      c.line(13, 19, 13, 12, WH.d);
      c.line(12, 19, 10, 14, WH.d);
      c.line(14, 19, 16, 14, WH.d);
      for (const [x, y] of [[13, 11], [10, 13], [16, 13], [12, 13], [14, 13], [11, 15], [15, 15]]) {
        c.set(x, y, WH.l);
        c.set(x, y + 1, WH.m);
      }
      c.set(13, 10, WH.hi);
      // flour dust on the sack
      dots(c, '8,24 10,25 15,26 9,26 17,25', CR.hi);
    });
  }

  return done();
};
