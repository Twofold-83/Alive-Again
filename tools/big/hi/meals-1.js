/* Food & drink, part 1 — fruit, vegetables, a bowl of salad and a burger, drawn again finer than the stage's
 * pixels (see _kit.js). Every thing is an old 16 x 16 icon: one picture each, standing on the bottom edge. */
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
  const icon = (slug, fn) =>
    add(slug, {
      res: 3,
      w: 30,
      h: 30,
      f(c) {
        fn(c);
        settle(c, slug);
      },
    });

  const LF = T('#8fae5c', '#6c8c46', '#4f6b3c', '#38502f', '#263a26'), // leaf
    STEM = T('#a8855c', '#8c6240', '#6b4630', '#4a2f22', '#33201a'),
    INK = hex('#1e1b24'),
    PITH = hex('#e6e2c4');

  /* ---------- fruit ---------- */
  {
    const OR = T('#f2b866', '#de8e36', '#c67026', '#9c5420', '#703c1c');
    icon('orange', (c) => {
      const t = ov(14.5, 16, 12, 11.5);
      leaf(c, 16, 6, -0.32, 10, 5.4);
      form(c, t, OR);
      pores(c, t, OR);
      glint(c, 8, 10, OR.hi, true);
      c.rect(14, 5, 15, 6, LF.d); // the stalk's button
      c.set(14, 5, LF.l);
      dots(c, '13,7 16,7 14,8 15,8 12,6 17,6', OR.d);
      c.row(26, 12, 18, OR.dd);
    });

    const LE = T('#f4ea9a', '#e4d058', '#cbb03c', '#9f8532', '#705e2a');
    icon('lemon', (c) => {
      const t = rot(any(ov(14.5, 16, 10, 8), ov(5, 16, 3.2, 2.6), ov(24.4, 16, 3.4, 3)), 14.5, 16, -0.4);
      form(c, t, LE);
      pores(c, t, LE, 3, 5, 13);
      glint(c, 9, 9, LE.hi, true);
      dots(c, '25,11 26,10 26,11', LF.d); // where the stalk sat
      dots(c, '3,20 3,21', LE.d);
    });

    const LI = T('#c6dc7c', '#9ebc4c', '#7c9c3a', '#587832', '#3c562a'),
      LIF = T('#e8f0b0', '#cfe08a', '#b4cc6c', '#94b054', '#6c8c40');
    icon('lime', (c) => {
      const t = any(ov(11.5, 14, 9, 8.5), ov(3.4, 14, 1.6, 1.8));
      form(c, t, LI);
      pores(c, t, LI, 3, 5, 13);
      glint(c, 7, 9, LI.hi);
      dots(c, '19,8 20,8 20,9', LF.dd);
      // a half, cut face to us
      const cx = 19,
        cy = 19.5;
      each(c, (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          r = Math.hypot(dx, dy);
        if (r > 7.6) return;
        const a = (Math.atan2(dy, dx) + Math.PI * 2 + 0.3) % (Math.PI / 4);
        c.set(x, y, r > 6.5 ? (dx + dy > 3 ? LI.d : LI.m) : r > 5.5 ? PITH : r < 1.1 ? PITH : a < 0.2 && r > 1 ? PITH : dx + dy > 4 ? LIF.d : dx + dy < -3 ? LIF.l : LIF.m);
      });
      dots(c, '16,16 17,16', LIF.hi);
    });

    const PE = T('#e2e596', '#bfc666', '#9faa4c', '#75853a', '#4d5d2e');
    icon('pear', (c) => {
      const t = any(ov(14.5, 20, 9.5, 7.5), ov(14.5, 11.5, 5.2, 5.5), ov(14.5, 15.5, 7, 6));
      leaf(c, 16, 5, 0.15, 9, 4.6);
      form(c, t, PE);
      pores(c, t, PE, 5, 3, 17);
      glint(c, 9, 16, PE.hi, true);
      dots(c, '12,9 12,10', PE.hi);
      c.line(15, 6, 16, 2, STEM.m);
      c.line(16, 6, 17, 2, STEM.d);
      c.set(16, 2, STEM.l);
      dots(c, '13,27 14,27 15,27 16,26', PE.dd); // the dried flower end
    });

    const PC = T('#f6cf9c', '#eaa870', '#d98858', '#b0623e', '#7c402e'),
      PCR = T('#ee9a78', '#d8684e', '#bc4a3c', '#933630', '#682628');
    icon('peach', (c) => {
      const t = ov(14.5, 16.5, 11.5, 11),
        blush = ov(20, 21, 10, 9.5);
      leaf(c, 15, 6, -0.5, 10, 5);
      form(c, t, (x, y) => (blush(x, y) ? PCR : PC));
      // the cleft
      for (let y = 6; y <= 22; y++) {
        const x = Math.round(16 - Math.sin(((y - 6) / 16) * Math.PI * 0.55) * 4.2);
        c.set(x, y, step(PC, c.get(x, y), 1) === c.get(x, y) ? step(PCR, c.get(x, y), 1) : step(PC, c.get(x, y), 1));
        if (y < 17) c.set(x - 1, y, PC.hi);
      }
      glint(c, 7, 12, PC.hi);
      c.rect(15, 4, 16, 6, STEM.m);
      c.set(16, 5, STEM.d);
    });

    const PI = T('#e8c468', '#cc9a3c', '#aa7a2e', '#7e5826', '#553a1e');
    icon('pineapple', (c) => {
      // the crown
      const CR = T('#8fae5c', '#6c8c46', '#4f6b3c', '#38502f', '#263a26');
      const blade = (x0, x1, tx, ty, col, rib) => {
        c.poly([[x0, 12], [x1, 12], [tx, ty]], col);
        c.line((x0 + x1) / 2, 11, tx, ty + 1, rib);
      };
      blade(8, 12, 4, 5, CR.d, CR.dd);
      blade(17, 21, 25, 5, CR.dd, CR.d);
      blade(10, 14, 8, 2, CR.m, CR.d);
      blade(15, 19, 21, 2, CR.d, CR.dd);
      blade(12, 17, 14, 0, CR.l, CR.m);
      blade(11, 14, 10, 6, CR.l, CR.hi);
      blade(15, 18, 19, 7, CR.m, CR.l);
      const t = ov(14.5, 19.5, 8.4, 9);
      form(c, t, PI);
      each(c, (x, y) => {
        if (!t(x, y)) return;
        const a = (x + y + 40) % 6,
          b = (x - y + 40) % 6;
        if (a === 0 || b === 0) c.set(x, y, step(PI, c.get(x, y), 1));
        else if (a === 3 && b === 3) c.set(x, y, step(PI, c.get(x, y), 2));
        else if (a === 2 && b === 2) c.set(x, y, step(PI, c.get(x, y), -1));
      });
    });

    const WM = T('#f08a80', '#d85a56', '#bc3e42', '#962e38', '#6c2230'),
      RI = T('#8fae5c', '#6c8c46', '#3f6238', '#2c4a2e', '#1e3424');
    icon('watermelon-slice', (c) => {
      each(c, (x, y) => {
        const dx = x - 14.5,
          dy = y - 2.5,
          r = Math.hypot(dx, dy),
          a = Math.atan2(dx, dy);
        if (dy < 1 || r > 25 || Math.abs(a) > 0.51) return;
        c.set(
          x,
          y,
          r > 23 ? (Math.floor((a + 2) * 11) % 2 ? RI.d : RI.m) : r > 22 ? RI.l : r > 20.4 ? PITH : r > 19.2 ? WM.hi : a < -0.36 ? WM.l : a > 0.3 ? WM.d : WM.m
        );
      });
      c.line(13, 5, 5, 20, WM.hi);
      for (const [x, y] of [[14, 9], [11, 13], [17, 13], [14, 16], [9, 18], [19, 18], [13, 20]]) {
        c.rect(x, y, x, y + 1, INK);
        c.set(x + 1, y + 1, INK);
        c.set(x, y - 1, WM.l);
      }
      c.row(24, 8, 12, RI.hi);
    });

    const KS = T('#a8855c', '#8c6a44', '#6e5034', '#503826', '#36261c'),
      KF = T('#d6e08a', '#b4c85c', '#94ac48', '#728c3a', '#506a2e');
    icon('kiwi', (c) => {
      form(c, ov(15, 16.5, 12, 11.5), KS, 0.2);
      each(c, (x, y) => {
        const dx = x - 14,
          dy = y - 15.5,
          r = Math.hypot(dx / 11, dy / 10.5),
          a = Math.atan2(dy, dx);
        if (r > 1) return;
        const ray = ((a + Math.PI) * 14) / (Math.PI * 2);
        const k = Math.abs(ray - Math.round(ray));
        c.set(x, y, r > 0.9 ? KF.d : r < 0.3 ? PITH : r < 0.36 ? KF.hi : k < 0.16 && r < 0.82 ? KF.hi : r > 0.74 ? KF.m : KF.l);
      });
      for (let i = 0; i < 14; i++) {
        const a = ((i + 0.5) / 14) * Math.PI * 2,
          x = Math.round(14 + Math.cos(a) * 5.4),
          y = Math.round(15.5 + Math.sin(a) * 5.1);
        c.set(x, y, INK);
        if (i % 2) c.set(Math.round(14 + Math.cos(a) * 6.6), Math.round(15.5 + Math.sin(a) * 6.3), INK);
      }
      dots(c, '13,14 14,14 13,15', hex('#f6f2dc'));
      // the fuzz of the skin
      dots(c, '25,12 26,17 24,23 20,26 15,27 9,26 26,20', KS.l);
    });

    const BB = T('#a4b0d8', '#6472a8', '#444f84', '#2e365e', '#20243e');
    icon('blueberries', (c) => {
      const berry = (cx, cy, r, crown) => {
        form(c, ov(cx, cy, r, r), BB);
        // the bloom: a dusty band
        each(c, (x, y) => {
          const d = Math.hypot(x - cx + r * 0.25, y - cy + r * 0.3);
          if (d < r * 0.42) c.set(x, y, d < r * 0.2 ? BB.hi : BB.l);
        });
        if (crown) {
          const [x, y] = crown;
          dots(c, `${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, BB.dd);
          dots(c, `${x - 2},${y - 1} ${x + 2},${y - 1} ${x - 2},${y + 1} ${x + 2},${y + 1}`, BB.d);
          c.set(x, y, BB.d);
        }
      };
      leaf(c, 19, 9, -0.6, 9, 5);
      berry(10, 11.5, 5.6, [11, 9]);
      berry(19.5, 13, 5.4, [21, 13]);
      berry(7.5, 21.5, 5.6, null);
      berry(21.5, 22, 5.6, [22, 23]);
      berry(14.5, 21.5, 6, [16, 20]);
    });

    const CO = T('#a8805a', '#86603e', '#6c4a32', '#4c3324', '#33221a'),
      CW = T('#f4f0e0', '#e4dec8', '#c8c0a8', '#a39a86', '#7a7264');
    icon('coconut', (c) => {
      const body = ov(14.5, 17, 12.4, 10.5);
      form(c, body, CO, 0.1);
      each(c, (x, y) => {
        if (!body(x, y)) return;
        const k = (x * 2 + y * 7) % 13;
        if (k < 2 && y % 2 === 0) c.set(x, y, step(CO, c.get(x, y), 1));
        else if (k === 6 && y % 3 === 0) c.set(x, y, step(CO, c.get(x, y), -1));
      });
      const rim = ov(14.5, 12.5, 12, 6.6),
        meat = ov(14.5, 12.5, 11, 5.7),
        hole = ov(14.5, 13.2, 8, 3.6);
      each(c, (x, y) => {
        if (!rim(x, y)) return;
        c.set(x, y, !meat(x, y) ? (y < 12 ? CO.l : CO.d) : !hole(x, y) ? (y > 14 && x > 12 ? CW.l : CW.hi) : ov(13.5, 12.6, 8, 3.6)(x, y) && y < 14 ? CW.d : CW.m);
      });
      dots(c, '18,15 19,15 20,14', CW.l);
      dots(c, '8,12 9,11 10,11', CW.dd);
    });

    const AS = T('#5f7a46', '#46603a', '#34492f', '#263626', '#1a261c'),
      AF = T('#f0eca8', '#dfe08a', '#c4cf70', '#9db458', '#789646'),
      PIT = T('#c08a58', '#9a6840', '#7c5032', '#5a3826', '#3c261c');
    icon('avocado', (c) => {
      const sh = (k, ox = 0, oy = 0) => any(ov(14 + ox, 19 + oy, 9.5 * k, 8.5 * k), ov(14 + ox, 9.5 + oy, 5.6 * k, 6 * k), ov(14 + ox, 14 + oy, 7.4 * k, 7 * k));
      form(c, any(sh(1), sh(1, 1.2, 0.6)), AS);
      const f1 = sh(0.86),
        f2 = sh(0.66);
      each(c, (x, y) => {
        if (!f1(x, y)) return;
        c.set(x, y, f2(x, y) ? (x + y > 36 ? AF.l : AF.hi) : x + y > 38 ? AF.d : AF.m);
      });
      form(c, ov(14.5, 20, 5.2, 5.2), PIT);
      dots(c, '19,23 18,24 17,25 16,25 15,25', AF.d); // the pit's shadow
      glint(c, 12, 17, PIT.hi);
      dots(c, '11,7 11,8 10,10', hex('#f8f4c4'));
      pores(c, (x, y) => !f1(x, y) && sh(1)(x, y), AS, 3, 5, 7);
    });

    const RA = T('#ee8a92', '#d04c62', '#b0304a', '#84223c', '#5a1a30');
    icon('raspberry', (c) => {
      const body = any(ov(14.5, 14.5, 10, 7.5), ov(14.5, 19.5, 7.6, 8));
      each(c, (x, y) => body(x, y) && c.set(x, y, RA.dd));
      for (let j = 0; j < 7; j++)
        for (let i = -1; i < 7; i++) {
          const x = 4 + i * 4 + (j % 2) * 2,
            y = 8 + j * 3;
          if (!body(x + 1, y + 1)) continue;
          const u = (x + 1 - 14.5) / 10 + (y + 1 - 17) / 10.5,
            col = u < -0.35 ? RA.l : u < 0.45 ? RA.m : RA.d;
          c.rect(x, y, x + 2, y + 2, col);
          c.set(x, y, step(RA, col, -1));
          c.set(x + 2, y + 2, step(RA, col, 1));
          c.set(x + 1, y + 2, step(RA, col, 1));
        }
      each(c, (x, y) => c.get(x, y) && !any(ov(14.5, 14.5, 10.6, 8.1), ov(14.5, 19.5, 8.2, 8.6))(x, y) && c.clear(x, y));
      // the green star and its stalk
      leaf(c, 14.5, 7.5, Math.PI - 0.25, 7, 3.6);
      leaf(c, 14.5, 7.5, 0.25, 7, 3.6);
      leaf(c, 14.5, 7, Math.PI / 2 - 0.5, 5, 3);
      leaf(c, 14.5, 7, Math.PI / 2 + 0.5, 5, 3);
      c.rect(14, 3, 15, 7, LF.m);
      c.col(14, 3, 6, LF.l);
      c.set(15, 3, LF.d);
    });

    const GA = T('#e0eca0', '#aec45c', '#8aa844', '#628236', '#425c2c');
    icon('green-apple', (c) => {
      const t = (x, y) => any(ov(10.3, 16.5, 8.4, 10.6), ov(18.7, 16.5, 8.4, 10.6))(x, y) && !ov(14.5, 28.6, 3, 2)(x, y);
      leaf(c, 16, 6, -0.45, 10, 5);
      form(c, t, GA);
      pores(c, t, GA, 5, 3, 19);
      dots(c, '13,8 14,8 15,8 16,8 14,9 15,9 13,7 16,7', GA.d); // the hollow
      dots(c, '14,10 15,10', GA.dd);
      c.line(14, 9, 15, 3, STEM.m);
      c.line(15, 8, 16, 3, STEM.d);
      c.set(15, 3, STEM.l);
      c.rect(7, 10, 8, 14, GA.hi);
      c.rect(9, 9, 10, 10, GA.hi);
      c.set(7, 16, GA.hi);
    });

    const TO = T('#f29078', '#d2503c', '#b3342c', '#8a2426', '#5e1a20');
    icon('tomato', (c) => {
      const t = any(ov(9.5, 18, 7.6, 9.4), ov(19.5, 18, 7.6, 9.4), ov(14.5, 18, 8, 9.8));
      form(c, t, TO);
      c.rect(7, 13, 8, 16, TO.hi);
      c.rect(9, 12, 11, 12, TO.hi);
      c.set(7, 18, TO.hi);
      for (let i = 0; i < 5; i++) leaf(c, 14.5, 9.5, -Math.PI / 2 + 0.3 + (i * Math.PI * 2) / 5, 7, 3.2);
      c.rect(14, 5, 15, 9, LF.m);
      c.col(14, 5, 8, LF.l);
      c.row(5, 14, 16, LF.d);
    });
  }

  return done();
};
