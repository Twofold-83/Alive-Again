/* Food & drink, part 2 — fast food, breakfasts, bowls and plates, meat, a lunch box and a cupcake, drawn again finer
 * than the stage's pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each, standing on the bottom edge. */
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

  /* ---------- fast food ---------- */
  {
    icon('hot-dog', (c) => {
      form(c, ov(14.5, 13.5, 11.6, 5.4), BUN, 0.35); // the far half of the bun
      tube(c, [[5.8, 15.5, 3.7], [23.2, 15.5, 3.7]], SA);
      c.row(13, 6, 19, SA.hi);
      for (let x = 5; x <= 24; x++) {
        const y = 14 + [0, 1, 2, 1][x % 4];
        c.set(x, y, hex('#f0cc48')); // mustard
        c.set(x, y + 1, x % 4 === 2 ? SA.d : hex('#c89a30'));
      }
      const near = (x, y) => y >= 17 && ov(14.5, 18.5, 12.5, 7)(x, y);
      form(c, near, BUN, -0.1);
      each(c, (x, y) => near(x, y) && y === 17 && c.set(x, y, BUN.hi));
      dots(c, '6,20 7,20 12,22 13,22 19,21 20,21 9,23', BUN.hi);
      dots(c, '5,12 6,11 7,10', BUN.hi);
    });

    const FR = T('#fbeea0', '#f0cc5c', '#d8aa3e', '#ac8030', '#7a5a28');
    icon('fries', (c) => {
      const stick = (x, y, w, p = 0) => {
        c.rect(x, y, x + w - 1, 18, p ? FR.d : FR.m);
        c.col(x, y, 18, p ? FR.m : FR.l);
        if (w > 2) c.col(x + w - 1, y, 18, p ? FR.dd : FR.d);
        c.row(y, x, x + w - 1, p ? FR.l : FR.hi);
      };
      stick(6, 8, 3, 1);
      stick(12, 4, 3, 1);
      stick(18, 6, 3, 1);
      stick(22, 9, 2, 1);
      stick(4, 11, 3);
      stick(8, 5, 3);
      stick(11, 9, 2);
      stick(14, 2, 3);
      stick(17, 8, 2);
      stick(20, 4, 3);
      stick(23, 11, 3);
      each(c, (x, y) => {
        const top = 13 + Math.round(Math.sin(((x - 4) / 21) * Math.PI) * 3.4),
          half = 10.6 - (y - 13) * 0.17;
        if (y < top || y > 27 || Math.abs(x - 14.5) > half) return;
        const u = (x - 14.5) / half;
        c.set(x, y, y === top ? RD.hi : y >= 21 && y <= 23 ? (u > 0.4 ? CW.d : CW.l) : u < -0.5 ? RD.l : u < 0.35 ? RD.m : RD.d);
      });
      c.row(27, 7, 22, RD.dd);
    });

    icon('pizza-slice', (c) => {
      each(c, (x, y) => {
        const half = Math.max(0.6, (12.5 * (27.5 - y)) / 21);
        if (y < 6 || y > 27 || Math.abs(x - 14.5) > half) return;
        const u = (x - 14.5) / 12.5;
        c.set(x, y, y < 9 ? TO.m : Math.abs(x - 14.5) > half - 1 ? CZ.d : u + (y - 16) / 30 < -0.15 ? CZ.l : CZ.m);
      });
      tube(c, [[4.6, 5.4, 2.6], [24.4, 5.4, 2.6]], BUN);
      dots(c, '5,4 6,4 11,3 12,3 18,4 22,3', BUN.hi);
      dots(c, '8,6 15,7 21,6', BUN.d);
      for (const [x, y, r] of [[9.5, 12, 2.6], [18.5, 11.5, 2.6], [14, 18, 2.6], [15, 23.4, 1.6]]) {
        form(c, ov(x, y, r, r), { l: TO.l, m: TO.m, d: TO.d, dd: TO.dd });
        c.set(Math.round(x - 1), Math.round(y - 1), TO.hi);
        c.set(Math.round(x + 1), Math.round(y), TO.dd);
      }
      dots(c, '13,11 14,13 6,10 21,15 11,16 17,15 12,21', CZ.hi);
      dots(c, '15,14 7,12 19,16 12,24 16,20', LF.m); // herbs
    });

    const SH = T('#f8e090', '#eac058', '#cea03c', '#a2782e', '#725426');
    icon('taco', (c) => {
      form(c, (x, y) => y <= 14 && y >= 7 && ov(15.5, 14, 11.6, 8.4)(x, y), { l: SH.m, m: SH.d, d: SH.d, dd: SH.dd }); // the far side of the shell
      c.rect(4, 11, 25, 13, PT.m);
      dots(c, '5,12 8,11 11,12 16,11 19,12 23,11', PT.dd);
      const lump = (cx, cy, rx, ry, b) => {
        form(c, ov(cx + 1, cy + 1, rx, ry), flat(LT.dd));
        form(c, ov(cx, cy, rx, ry), LT, b);
      };
      lump(7, 10.5, 3.6, 3, 0);
      lump(20.5, 9.5, 4, 3.4, 0.2);
      lump(13.5, 9, 4.2, 3.6, 0);
      lump(24, 11.5, 2.6, 2.2, 0.3);
      c.rect(9, 8, 11, 10, TO.m);
      c.row(8, 9, 11, TO.l);
      c.set(9, 8, TO.hi);
      c.rect(17, 6, 19, 8, TO.m);
      c.row(6, 17, 19, TO.l);
      c.col(19, 7, 8, TO.d);
      c.line(12, 6, 14, 9, CZ.hi);
      c.line(21, 7, 23, 10, CZ.l);
      c.line(5, 9, 6, 12, CZ.l);
      c.line(15, 10, 17, 12, CZ.hi);
      const shell = (x, y) => y >= 13 && ov(14.5, 13, 12.5, 14.6)(x, y);
      form(c, shell, SH, -0.15);
      each(c, (x, y) => shell(x, y) && y === 13 && c.set(x, y, SH.hi));
      pores(c, (x, y) => shell(x, y) && y > 14, SH, 5, 3, 13);
      dots(c, '8,18 9,18 15,22 16,22 20,17', SH.d); // blisters from the pan
      c.rect(5, 16, 6, 18, SH.hi);
    });

    const CRUMB = T('#fbf2d8', '#ecdfbc', '#d8c69c', '#b4a078', '#887858'),
      HAM = T('#f8bcb4', '#e4908e', '#cc6e76', '#a0505c', '#743a48');
    icon('sandwich', (c) => {
      const slice = (y0, y1, top) => {
        c.rect(3, y0, 26, y1, CRUMB.l);
        c.rect(17, y0, 26, y1, CRUMB.m);
        c.col(3, y0, y1, BUN.m);
        c.col(26, y0, y1, BUN.d);
        c.row(top ? y0 : y1, 4, 25, top ? BUN.l : BUN.d);
        c.row(top ? y0 + 1 : y1 - 1, 4, 25, top ? BUN.m : BUN.m);
        c.clear(3, top ? y0 : y1);
        c.clear(26, top ? y0 : y1);
        for (let x = 5; x <= 24; x++) for (let y = y0 + 2; y <= y1 - 2; y++) if ((x * 5 + y * 3) % 11 === 0) c.set(x, y, CRUMB.d);
        c.row(top ? y0 + 2 : y0, 4, 12, CRUMB.hi);
      };
      slice(8, 13, true);
      slice(21, 27, false);
      c.rect(2, 14, 27, 15, LT.m); // lettuce
      c.row(14, 2, 27, LT.l);
      dots(c, '4,14 10,14 17,14 23,14', LT.hi);
      for (let x = 2; x <= 27; x++) if (x % 4 < 2) c.set(x, 16, x % 8 < 4 ? LT.m : LT.d);
      c.rect(4, 16, 25, 17, TO.m);
      c.row(16, 4, 13, TO.l);
      for (let x = 2; x <= 27; x++) if (x % 4 < 2) c.set(x, 16, x % 8 < 4 ? LT.m : LT.d);
      c.rect(3, 18, 26, 18, CZ.l); // cheese, a corner hanging
      c.row(18, 3, 10, CZ.hi);
      c.poly([[19, 19], [26, 19], [24, 22]], CZ.m);
      c.row(19, 19, 26, CZ.l);
      c.rect(3, 19, 18, 20, HAM.m); // ham
      c.row(19, 3, 18, HAM.l);
      for (let x = 3; x <= 18; x++) if (x % 5 === 0) c.set(x, 20, HAM.d);
      dots(c, '2,20 2,19', HAM.m);
    });

    const SAL = T('#f8b488', '#ec8e5c', '#d47244', '#a85434', '#783a28');
    icon('sushi', (c) => {
      const body = (x, y) => (y >= 12 && y <= 22 && Math.abs(x - 14.5) <= 11.6) || ov(14.5, 22, 11.6, 5.5)(x, y);
      form(c, body, NORI, -0.1);
      c.rect(5, 17, 6, 23, NORI.hi);
      c.col(8, 18, 22, NORI.l);
      dots(c, '13,25 17,24 21,22 11,21 19,19', NORI.d);
      const rim = ov(14.5, 12, 11.6, 6.2),
        rice = ov(14.5, 12, 10.4, 5.1);
      each(c, (x, y) => {
        if (!rim(x, y)) return;
        c.set(x, y, !rice(x, y) ? (y < 12 ? NORI.l : NORI.m) : (x * 3 + y * 5) % 7 === 0 ? CW.m : x + y > 34 ? CW.l : CW.hi);
      });
      form(c, ov(12.5, 12.4, 3.4, 2.4), SAL);
      dots(c, '11,11 13,12 12,13', SAL.hi);
      form(c, ov(17.4, 12.6, 2.4, 1.9), { l: LT.l, m: LT.m, d: LT.d, dd: LT.d });
      form(c, ov(15.6, 9.9, 2.2, 1.3), { l: BUT.l, m: BUT.m, d: BUT.d, dd: BUT.d });
    });

    icon('burrito', (c) => {
      const TT = T('#fdf2d2', '#eedcaa', '#d6bc82', '#aa905c', '#7a6442');
      const pts = [[7.2, 21.8, 5], [12, 17, 5.2], [20, 9, 5.4]];
      tube(c, pts, (t, x, y) => (x - y < -11 ? ST : TT));
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        const k = x - y;
        if (k < -11) {
          if ((x * 2 + y * 3) % 7 === 0) c.set(x, y, step(ST, c.get(x, y), 1)); // the foil's creases
          else if ((x * 3 + y) % 9 === 0) c.set(x, y, ST.hi);
          if (k === -12 || (k === -11 && x % 3 === 0)) c.set(x, y, ST.d);
        } else if ((x * 5 + y * 3) % 17 === 0) c.set(x, y, BUN.m); // toasted spots
      });
      c.line(10, 12, 18, 5, TT.hi);
      c.line(13, 19, 22, 10, TT.d); // the fold
      // the open end
      const mouth = rot(ov(21.5, 7.5, 4.6, 3), 21.5, 7.5, 0.78);
      each(c, (x, y) => mouth(x, y) && c.set(x, y, PT.d));
      dots(c, '20,5 21,6 23,8 22,7', CW.hi); // rice
      dots(c, '19,6 20,7 24,9 21,8', LT.l);
      dots(c, '22,6 23,7 21,4', TO.m);
      dots(c, '22,9 23,10 20,8', CZ.l);
    });
  }

  /* ---------- bowls and plates ---------- */
  {
    const NO = T('#fbeeb0', '#f0d47c', '#d8b45a', '#ac8a42', '#7a6030');
    icon('ramen', (c) => {
      bowl(c, RD, 15, 11, (x, y) => ((y + Math.round(Math.sin(x * 0.9) * 1.3)) % 2 === 0 ? (x < 13 ? NO.hi : NO.l) : NO.d), { band: true });
      c.rect(18, 8, 23, 14, NORI.m); // a sheet of seaweed, standing
      c.col(18, 8, 14, NORI.l);
      c.col(23, 9, 14, NORI.d);
      dots(c, '20,10 21,12', NORI.d);
      form(c, ov(8.5, 14.5, 3.2, 2.5), { l: CW.hi, m: CW.hi, d: CW.l, dd: CW.m }); // half an egg
      form(c, ov(8.5, 14.6, 1.6, 1.3), { l: BUT.l, m: hex('#f0a838'), d: hex('#d88828'), dd: hex('#d88828') });
      form(c, ov(14, 16.5, 2.4, 1.8), { l: CW.hi, m: CW.hi, d: CW.l, dd: CW.m }); // a slice of fish cake
      dots(c, '13,16 14,17 15,16', hex('#e88aa0'));
      dots(c, '11,13 12,17 17,15 16,13 20,16', LT.m); // spring onion
      // chopsticks
      c.line(13, 14, 25, 2, STEM.l);
      c.line(14, 14, 26, 2, STEM.d);
      c.line(16, 15, 27, 5, STEM.l);
      c.line(17, 15, 27, 6, STEM.d);
    });

    const PA = T('#fbeeb0', '#f0d47c', '#d8b45a', '#ac8a42', '#7a6030');
    icon('spaghetti', (c) => {
      form(c, ov(14.5, 22.5, 12.6, 5), CW, -0.2);
      each(c, (x, y) => ov(14.5, 22.2, 10, 3.4)(x, y) && !ov(14.5, 21.8, 10, 3.2)(x, y) && c.set(x, y, CW.d));
      const heap = ov(14.5, 16.5, 9.6, 6.6);
      form(c, heap, PA);
      each(c, (x, y) => {
        if (!heap(x, y)) return;
        const dx = x - 14.5,
          dy = (y - 16.5) * 1.4,
          k = (Math.hypot(dx, dy) * 1.1 + Math.atan2(dy, dx) * 1.4 + 20) % 3;
        if (k < 1) c.set(x, y, step(PA, c.get(x, y), 1));
        else if (k > 2.3) c.set(x, y, step(PA, c.get(x, y), -1));
      });
      form(c, any(ov(14.5, 12.8, 6.4, 3), ov(9, 15, 2, 1.6), ov(20, 15.5, 2.2, 1.6), ov(16, 16.4, 1.6, 2)), TO); // the sauce
      for (const [x, y] of [[10.5, 12.5], [17.5, 11.2], [14.2, 14.6]]) {
        form(c, ov(x, y, 2.7, 2.6), PT);
        c.set(Math.round(x - 1), Math.round(y - 1), PT.hi);
      }
      leaf(c, 13, 10.5, -0.5, 5, 3);
      dots(c, '8,13 20,13 12,17 18,18 15,9', CW.hi); // cheese
    });

    icon('rice-bowl', (c) => {
      bowl(c, BL, 15, 11, () => CW.m, { band: true });
      const mound = (x, y) => y <= 17 && ov(14.5, 15.5, 11, 9)(x, y) && (y < 15 || ov(14.5, 15.2, 11, 3.4)(x, y));
      form(c, mound, { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d }, -0.1);
      each(c, (x, y) => {
        if (!mound(x, y)) return;
        const k = (x * 3 + y * 5) % 9;
        if (k === 0) c.set(x, y, step(CW, c.get(x, y), 1));
        else if (k === 4 && x + y < 26) c.set(x, y, CW.hi);
      });
      form(c, ov(14.5, 8.5, 2.2, 2), { l: TO.l, m: TO.m, d: TO.d, dd: TO.dd }); // a pickled plum
      c.set(14, 8, TO.hi);
      dots(c, '9,11 11,9 18,10 20,12 12,13 17,13', INK); // sesame
    });

    const SO = T('#f4a078', '#dc6c40', '#c04e32', '#943628', '#68261e');
    icon(
      'soup',
      (c) => {
        bowl(c, CW, 16, 10, (x, y) => (x + y * 2 < 40 ? SO.l : x + y * 2 > 56 ? SO.d : SO.m), { band: false });
        dots(c, '10,16 11,15 12,15 13,15 14,16 15,17 16,17 17,17 18,16 19,15 18,14 17,14', CW.hi); // a swirl of cream
        leaf(c, 13, 17.5, -0.2, 5, 2.6);
        each(c, (x, y) => y >= 21 && y <= 22 && c.get(x, y) && ov(14.5, 16, 12.5, 10)(x, y) && y > 16 && c.set(x, y, (x + y) % 4 < 2 ? BL.l : BL.m));
        // a spoon in it
        c.line(19, 15, 26, 9, ST.l);
        c.line(20, 15, 27, 9, ST.d);
        c.set(26, 8, ST.hi);
        c.set(27, 8, ST.m);
      },
      (c) => {
        steam(c, 9, 4, 11, 0);
        steam(c, 15, 2, 10, 3);
        steam(c, 20, 5, 9, 1);
      }
    );

    const CE = T('#fbe6a0', '#ecc060', '#d09a3c', '#a4742c', '#745024');
    icon('cereal', (c) => {
      bowl(c, BL, 15, 11, (x, y) => (x + y > 34 ? CW.l : CW.hi), { band: true });
      for (const [x, y, k] of [[6, 14, 0], [10, 12, 1], [10, 16, 0], [14, 14, 1], [15, 17, 0], [18, 12, 0], [19, 16, 1], [22, 14, 0], [14, 11, 0]]) {
        const p = k ? { l: TO.l, m: TO.m, d: TO.d } : CE;
        c.rect(x, y, x + 2, y + 1, p.m);
        c.row(y, x, x + 1, p.l);
        c.set(x + 1, y + (k ? 1 : 0), k ? p.d : CE.dd); // the hole of a ring
        c.set(x + 2, y + 2, CW.d);
      }
      // the spoon
      c.line(19, 14, 26, 5, ST.l);
      c.line(20, 14, 27, 5, ST.m);
      c.line(21, 14, 27, 6, ST.d);
      c.set(26, 4, ST.hi);
      c.set(27, 4, ST.l);
    });

    icon('dumpling', (c) => {
      const DP = T('#fdf8ea', '#eee4cc', '#d6c8aa', '#ac9c84', '#7e7062');
      const bumps = [];
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (1.08 + (i / 8) * 0.84);
        bumps.push(ov(14.5 + Math.cos(a) * 11, 22.5 + Math.sin(a) * 10.4, 2.4, 2.4));
      }
      const t = (x, y) => y <= 25 && (ov(14.5, 22.5, 12.4, 10.6)(x, y) || bumps.some((b) => b(x, y))) && !(y > 23 && Math.abs(x - 14.5) > 11.5 - (y - 23));
      form(c, t, DP, -0.15);
      // the pleats and the seam under them
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (1.08 + ((i + 0.5) / 8) * 0.84);
        c.line(14.5 + Math.cos(a) * 11.6, 22.5 + Math.sin(a) * 11, 14.5 + Math.cos(a + 0.12) * 7.6, 22.5 + Math.sin(a + 0.12) * 7, i < 3 ? DP.d : DP.dd);
        c.set(Math.round(14.5 + Math.cos(a - 0.1) * 10.6), Math.round(22.5 + Math.sin(a - 0.1) * 10), DP.hi);
      }
      for (let a = 1.1; a <= 1.9; a += 0.02) {
        const x = Math.round(14.5 + Math.cos(Math.PI * a) * 7.2),
          y = Math.round(22.5 + Math.sin(Math.PI * a) * 6.4);
        c.set(x, y, DP.d);
      }
      c.rect(6, 19, 7, 21, DP.hi);
      each(c, (x, y) => t(x, y) && y >= 24 && c.set(x, y, y === 25 ? BUN.d : (x + y) % 3 ? BUN.l : BUN.m)); // browned in the pan
    });
  }

  /* ---------- breakfast and baking ---------- */
  {
    const YO = T('#fde490', '#f6bc44', '#e2982a', '#b47022', '#7e4c1c');
    icon('fried-egg', (c) => {
      const t = any(ov(13, 19.5, 11, 6.6), ov(20.5, 17.5, 7, 5.6), ov(8, 22, 6, 4.6), ov(19.5, 22.5, 7.4, 4.6));
      form(c, t, { l: CW.hi, m: CW.hi, d: CW.l, dd: CW.m });
      each(c, (x, y) => t(x, y) && (!t(x + 1, y + 1) || !t(x + 2, y)) && (x + y) % 3 !== 0 && c.set(x, y, x + y > 40 ? BUN.m : BUN.l)); // the crisp edge
      form(c, ov(15.5, 19.2, 5.6, 4.6), flat(CW.m));
      form(c, ov(15, 18.5, 5.4, 4.4), YO);
      glint(c, 12, 16, YO.hi);
      dots(c, '6,20 9,23 22,16 23,21 20,24', INK); // pepper
      dots(c, '5,19 8,17 20,14', CW.l);
    });

    const BC = T('#ee9480', '#c8544a', '#a43a34', '#782a2a', '#501e20'),
      FAT = hex('#f4dcbc'),
      FATD = hex('#d8b694');
    icon('bacon', (c) => {
      const rasher = (y0, ph, x0, x1) => {
        for (let x = x0; x <= x1; x++) {
          const w = (x + ph) * 0.62,
            y = y0 + Math.round(1.6 * Math.sin(w)),
            up = Math.cos(w) > 0.2, // the slope that faces the light
            dn = Math.cos(w) < -0.5,
            fat = up ? FAT : FATD,
            cols = [fat, fat, up ? BC.l : dn ? BC.d : BC.m, up ? BC.m : dn ? BC.dd : BC.d, fat, up ? BC.l : dn ? BC.d : BC.m, up ? BC.m : dn ? BC.dd : BC.d, dn ? BC.dd : BC.d];
          cols.forEach((col, i) => c.set(x, y + i, col));
        }
        for (const x of [x0, x1]) {
          const y = y0 + Math.round(1.6 * Math.sin((x + ph) * 0.62));
          c.clear(x, y);
          c.clear(x, y + 7);
        }
      };
      rasher(6, 0, 4, 27);
      rasher(17, 3, 2, 25);
    });

    const PK = T('#f8d490', '#e0a85c', '#bc7e3c', '#8e582a', '#603a1e');
    icon('pancakes', (c) => {
      form(c, ov(14.5, 25, 12.6, 2.8), CW, -0.2);
      for (let i = 0; i < 4; i++) {
        const y = 22 - i * 4,
          o = [0, 0.6, -0.2, 0.5][i];
        tube(c, [[6.2 + o, y, 2.3], [22.8 + o, y, 2.3]], { l: PK.l, m: PK.l, d: PK.m, dd: PK.d });
        c.row(y + 2, 7, 22, PK.dd);
      }
      form(c, ov(15.5, 8.6, 10.6, 2.8), { l: PK.m, m: PK.m, d: PK.d, dd: PK.d }); // the top one's face
      form(c, ov(15.5, 8.6, 7.4, 1.8), { l: SY.l, m: SY.m, d: SY.m, dd: SY.d }); // syrup
      for (const [x, y1] of [[7, 16], [11, 13], [20, 19], [24, 13]]) {
        c.rect(x, 9, x + 1, y1, SY.m);
        c.col(x, 9, y1 - 1, SY.l);
        c.set(x, y1 - 1, SY.hi);
      }
      c.rect(13, 5, 18, 8, BUT.m); // butter
      c.rect(13, 5, 18, 6, BUT.l);
      c.row(5, 13, 17, BUT.hi);
      c.col(18, 6, 8, BUT.d);
    });

    const WF = T('#fbdc90', '#ecb85c', '#d0923e', '#a46c2e', '#724a22');
    icon('waffle', (c) => {
      c.rect(2, 2, 27, 27, WF.l);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const x = 4 + i * 6,
            y = 4 + j * 6;
          c.rect(x, y, x + 3, y + 3, WF.d);
          c.row(y, x, x + 3, WF.dd);
          c.col(x, y, y + 3, WF.dd);
          c.set(x + 3, y + 3, WF.m);
          c.row(y - 1, x - 1, x + 3, WF.hi);
          c.col(x - 1, y - 1, y + 3, WF.hi);
          c.row(y + 4, x, x + 4, WF.m);
          c.col(x + 4, y, y + 4, WF.m);
        }
      c.row(27, 2, 27, WF.d);
      c.col(27, 2, 27, WF.d);
      for (const [x, y] of [[2, 2], [27, 2], [2, 27], [27, 27]]) c.clear(x, y);
      // syrup in the pits, and butter
      for (const [i, j] of [[1, 2], [2, 2], [2, 3], [0, 1]]) {
        c.rect(4 + i * 6, 5 + j * 6, 7 + i * 6, 7 + j * 6, SY.m);
        c.set(5 + i * 6, 5 + j * 6, SY.hi);
      }
      c.rect(11, 9, 18, 15, BUT.m);
      c.rect(11, 9, 17, 10, BUT.hi);
      c.rect(11, 11, 12, 14, BUT.l);
      c.col(18, 10, 15, BUT.d);
      c.row(15, 12, 18, BUT.d);
      dots(c, '10,16 11,16 12,17 19,14 19,15', BUT.l); // it melts
    });

    const TS = T('#f8e0a8', '#e6bc78', '#cc9a54', '#a4743c', '#76522a');
    icon('toast', (c) => {
      const t = (x, y) => (x >= 4 && x <= 25 && y >= 9 && y <= 27) || any(ov(9, 9, 6.6, 5.4), ov(20, 9, 6.6, 5.4), ov(14.5, 8.4, 6, 4.6))(x, y);
      const face = (x, y) => t(x - 2, y) && t(x + 2, y) && t(x, y - 2) && t(x, y + 2) && t(x - 1, y - 1) && t(x + 1, y - 1);
      form(c, t, { l: BUN.m, m: BUN.d, d: BUN.d, dd: BUN.dd });
      form(c, face, TS, -0.1);
      const brown = ov(14.5, 16, 8, 9);
      each(c, (x, y) => {
        if (!face(x, y)) return;
        if (brown(x, y)) c.set(x, y, step(TS, c.get(x, y), 1));
        if ((x * 5 + y * 3) % 13 === 0) c.set(x, y, step(TS, c.get(x, y), 1)); // holes in the crumb
      });
      // butter, melting
      form(c, ov(14.5, 17.5, 6.4, 3.6), flat(BUT.d));
      form(c, ov(14.5, 17, 6.2, 3.4), flat(BUT.l));
      c.rect(11, 12, 17, 16, BUT.m);
      c.rect(11, 12, 16, 13, BUT.hi);
      c.col(11, 13, 15, BUT.l);
      c.col(17, 13, 16, BUT.d);
      c.row(16, 12, 17, BUT.d);
      dots(c, '9,18 19,19', BUT.hi);
    });

    const CRO = T('#fbe09c', '#eeb862', '#d0903e', '#a2682c', '#70441e');
    icon('croissant', (c) => {
      const pts = bez([4.6, 23], [14.5, 0], [24.4, 23], 24).map(([x, y], i) => [x, y, 2 + Math.sin((i / 24) * Math.PI) ** 0.8 * 4.8]);
      tube(c, pts, CRO);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        const k = ((b.i + 2.4) % 4.8) - 2.4;
        if (Math.abs(k) < 0.45) c.set(x, y, step(CRO, c.get(x, y), 1)); // where the dough was rolled
        else if (k > 0.45 && k < 1.2 && b.s < 0.1) c.set(x, y, step(CRO, c.get(x, y), -1));
      });
      dots(c, '10,9 11,8 16,7 17,7 7,15', CRO.hi);
      dots(c, '4,25 5,25 24,25 25,25', CRO.d);
    });

    const PZ = T('#e0a260', '#b8763c', '#92562c', '#6a3c20', '#462818');
    icon('pretzel', (c) => {
      const pts = smooth(
        [[9, 24.5], [12, 19.5], [14.5, 15], [17.5, 10.5], [21, 5.5], [24.6, 6.4], [25.6, 11], [24.4, 16.5], [20.6, 22], [14.5, 25], [8.4, 22], [4.6, 16.5], [3.4, 11], [4.4, 6.4], [8, 5.5], [11.5, 10.5], [14.5, 15], [17, 19.5], [20, 24.5]],
        1.9
      );
      tube(c, pts, PZ);
      dots(c, '5,8 6,7 22,6 23,6 5,14 12,23 13,23 15,13', PZ.hi);
      dots(c, '7,6 10,8 23,8 25,13 22,19 17,24 9,22 5,12 13,17 16,12 18,21 11,21 14,25', CW.hi); // salt
    });

    const PINK = T('#fdd4dc', '#f2a4b8', '#da7c98', '#ae5a78', '#7e3e5a'),
      CS = T('#e4c8a0', '#c4a074', '#a07c50', '#785a38', '#503c26');
    icon('cupcake', (c) => {
      each(c, (x, y) => {
        const half = 8.6 - (y - 17) * 0.22;
        if (y < 17 || y > 27 || Math.abs(x - 14.5) > half) return;
        const k = Math.floor(((x - 14.5) / half + 1) * 5.5),
          u = (x - 14.5) / half;
        c.set(x, y, y === 17 ? CS.hi : k % 2 ? (u > 0.35 ? CS.dd : CS.d) : u > 0.35 ? CS.d : u < -0.5 ? CS.l : CS.m);
      });
      c.row(16, 6, 23, PK.m); // the cake under the icing
      c.row(16, 6, 12, PK.l);
      form(c, ov(14.5, 13.4, 10.6, 3.4), flat(PINK.dd));
      form(c, ov(14.5, 12.8, 10.6, 3.4), PINK);
      form(c, ov(14.5, 10.4, 8, 3), flat(PINK.dd));
      form(c, ov(14.5, 9.8, 8, 3), PINK);
      form(c, ov(14.5, 7.4, 5, 2.6), flat(PINK.dd));
      form(c, ov(14.5, 6.8, 5, 2.6), PINK);
      dots(c, '6,12 7,11 9,9 10,8 12,6', PINK.hi);
      dots(c, '8,13 13,12 19,13 16,10 11,10', hex('#f8f4e6')); // sprinkles
      dots(c, '11,14 17,12 21,12 13,9', BL.l);
      dots(c, '15,14 9,11 18,9', BUT.m);
      form(c, ov(14.5, 4.6, 2.5, 2.4), { l: TO.l, m: TO.m, d: TO.d, dd: TO.dd }); // the cherry
      c.set(14, 4, TO.hi);
      c.line(15, 2, 17, 2, STEM.m);
      c.set(18, 3, STEM.d);
    });
  }

  /* ---------- meat ---------- */
  {
    const MT = T('#ee8e80', '#c8584e', '#a43e3c', '#7a2e32', '#541f28'),
      FAT = hex('#f4e0c0'),
      FATD = hex('#d8bc98');
    icon('steak', (c) => {
      const t = any(rot(ov(13, 19, 10.6, 7.2), 13, 19, -0.25), ov(20.5, 16.5, 7, 6.6), ov(8, 21, 6, 5.4));
      form(c, t, MT);
      each(c, (x, y) => t(x, y) && (!t(x - 2, y - 1) || !t(x - 1, y - 2)) && c.set(x, y, !t(x - 1, y) || !t(x, y - 1) ? FAT : FATD)); // the rim of fat
      c.line(9, 19, 15, 23, MT.dd); // marks of the grill
      c.line(13, 16, 20, 21, MT.dd);
      c.line(18, 14, 24, 18, MT.dd);
      c.line(6, 22, 10, 25, MT.dd);
      dots(c, '11,17 12,17 16,19 21,15 8,20', MT.hi);
      form(c, ov(19.5, 12.6, 2.8, 2.2), { l: CW.hi, m: CW.l, d: CW.m, dd: CW.d }); // the bone
      c.set(19, 12, MT.d);
      c.set(20, 13, MT.dd);
      dots(c, '13,21 14,20 17,23 22,20', FATD); // marbling
    });

    const RC = T('#f8c880', '#e09c48', '#c07632', '#905226', '#62361c');
    icon('roast-chicken', (c) => {
      form(c, ov(14.5, 24, 12.6, 3.8), CW, -0.2);
      form(c, ov(6, 22, 3.4, 2.4), LT);
      form(c, ov(23.5, 22.5, 3.4, 2.2), LT, 0.3);
      dots(c, '4,23 25,24', TO.m);
      // the far leg, the body, the near leg
      tube(c, [[15, 13, 3.2], [18.5, 8.5, 1.8], [19.6, 6, 1.1]], { l: RC.m, m: RC.d, d: RC.d, dd: RC.dd });
      dots(c, '19,4 20,4 20,5 21,3 19,3', CW.l);
      form(c, ov(12.5, 17, 9.8, 6.6), RC);
      c.rect(7, 13, 9, 14, RC.hi);
      c.rect(6, 15, 7, 16, RC.hi);
      dots(c, '11,12 12,12', RC.hi);
      form(c, ov(8.5, 19.5, 3.6, 2.4), { l: RC.l, m: RC.m, d: RC.d, dd: RC.dd }); // a wing
      dots(c, '5,20 6,21 7,22 8,22 9,22 10,22 11,21', RC.dd);
      tube(c, [[17.5, 18.5, 4], [22, 13, 2.4], [24, 9.5, 1.2]], RC);
      dots(c, '15,16 16,15 17,15', RC.hi);
      dots(c, '13,20 14,21 15,22 16,22', RC.dd);
      c.rect(24, 6, 25, 8, CW.hi); // the bone
      dots(c, '23,5 26,5 23,6 26,6', CW.hi);
      c.set(25, 8, CW.m);
      dots(c, '10,17 13,15 14,18 19,19 20,16', RC.d); // crackled skin
    });

    icon('sausage', (c) => {
      const pts = bez([6, 21.5, 3.9], [13, 20.5, 3.9], [23.4, 8.4, 3.9], 16);
      tube(c, [[3.4, 24.6, 1.2], [4.6, 23.4, 1.6]], flat(SA.d)); // the tied ends
      tube(c, [[25.4, 5.6, 1.6], [26.4, 4.4, 1.2]], flat(SA.d));
      tube(c, pts, SA);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        if (b.s > -0.68 && b.s < -0.46 && b.i > 2 && b.i < 14) c.set(x, y, SA.hi);
        else if (b.i % 3.6 < 0.7 && b.i > 2 && b.s > -0.3 && b.q < 0.9) c.set(x, y, SA.dd); // marks of the grill
      });
      dots(c, '3,25 26,4', SA.l);
    });

    icon('kebab', (c) => {
      c.line(2, 27, 27, 2, STEM.hi);
      c.line(3, 27, 27, 3, STEM.m);
      const chunk = (cx, cy, p, half = 2.5, wide = 3.7) =>
        form(
          c,
          (x, y) => {
            const u = (x - cx + (cy - y)) / 1.414,
              v = (x - cx - (cy - y)) / 1.414;
            return Math.abs(u) <= half && Math.abs(v) <= wide && Math.abs(u) + Math.abs(v) <= half + wide - 1;
          },
          p
        );
      const GP = T('#b4d078', '#86a850', '#64883c', '#486830', '#304a26'),
        ONI = T('#fbf0f2', '#ecd4e0', '#d0a8c4', '#a47c9c', '#765672');
      chunk(7.5, 21.5, PT);
      chunk(11.5, 17.5, GP);
      chunk(15.5, 13.5, TO, 2.5, 3.4);
      chunk(19.5, 9.5, ONI, 2.3, 3.6);
      chunk(23, 6, PT, 2.3, 3.4);
      dots(c, '6,19 7,20 22,4 23,5', PT.hi);
      dots(c, '8,23 9,22 24,7 25,6 7,22', PT.dd); // charred
      dots(c, '10,15 11,16', GP.hi);
      dots(c, '14,11 15,12', TO.hi);
      dots(c, '19,8 20,9 21,10 18,11', ONI.d);
    });
  }

  /* ---------- boxes ---------- */
  {
    const PC = T('#fffbe8', '#f8eec4', '#e6d494', '#c0aa6a', '#8c7a4a');
    icon('popcorn', (c) => {
      const puff = (x, y, r = 2.8) => {
        form(c, ov(x + 0.6, y + 0.6, r, r), flat(PC.dd));
        form(c, ov(x, y, r, r), { l: PC.hi, m: PC.l, d: PC.m, dd: PC.d });
        c.set(Math.round(x + 1), Math.round(y + 1), PC.d);
      };
      puff(12, 4.8, 2.6);
      puff(17.5, 5.2, 2.8);
      puff(9, 8.4);
      puff(20.5, 8.6);
      puff(14.6, 8, 3);
      puff(6.6, 12);
      puff(22.6, 12.2);
      puff(11.4, 12.2, 3);
      puff(17.6, 12.4, 3);
      dots(c, '13,6 19,9 10,11', BUT.m); // a few unpopped, buttery
      each(c, (x, y) => {
        const half = 9.6 - (y - 14) * 0.2;
        if (y < 14 || y > 27 || Math.abs(x - 14.5) > half) return;
        const u = (x - 14.5) / half,
          k = Math.floor((u + 1) * 3.5);
        c.set(x, y, k % 2 ? (u > 0.4 ? CW.m : y === 14 ? CW.hi : CW.l) : u > 0.4 ? RD.d : y === 14 ? RD.hi : u < -0.5 ? RD.l : RD.m);
      });
      c.row(27, 8, 21, RD.dd);
      for (let x = 5; x <= 24; x++) if ((x - 5) % 3 !== 2) c.set(x, 13, Math.floor(((x - 14.5) / 9.6 + 1) * 3.5) % 2 ? CW.hi : RD.l); // the cut edge
    });

    icon('lunchbox', (c) => {
      // the handle
      c.rect(9, 4, 20, 5, ST.m);
      c.row(4, 10, 19, ST.hi);
      c.rect(9, 5, 10, 10, ST.m);
      c.rect(19, 5, 20, 10, ST.d);
      c.clear(9, 4);
      c.clear(20, 4);
      c.rect(11, 6, 18, 6, ST.dd);
      c.clearRect(11, 7, 18, 9);
      // the box
      c.rect(2, 10, 27, 27, BL.m);
      c.rect(2, 10, 27, 11, BL.l);
      c.row(10, 3, 26, BL.hi);
      c.col(2, 11, 26, BL.l);
      c.rect(26, 12, 27, 27, BL.d);
      c.rect(2, 26, 27, 27, BL.d);
      c.row(27, 3, 26, BL.dd);
      for (const [x, y] of [[2, 10], [27, 10], [2, 27], [27, 27]]) c.clear(x, y);
      c.row(17, 2, 27, BL.dd); // the lid's edge
      c.row(18, 2, 26, BL.l);
      c.rect(4, 12, 5, 15, BL.hi);
      c.row(12, 6, 9, BL.hi);
      c.rect(5, 21, 24, 21, BL.d); // a pressed rib
      c.rect(5, 22, 24, 22, BL.l);
      // the catch and the hinges' rivets
      c.rect(12, 14, 17, 20, ST.m);
      c.row(14, 12, 17, ST.hi);
      c.col(12, 15, 19, ST.l);
      c.col(17, 15, 20, ST.d);
      c.row(20, 12, 17, ST.dd);
      c.rect(14, 16, 15, 18, ST.dd);
      c.set(14, 16, ST.d);
      dots(c, '4,19 25,19', ST.l);
      dots(c, '4,20 25,20', BL.dd);
    });
  }

  return done();
};
