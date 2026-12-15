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
      leaf(c, 15, 7, -0.4, 9, 5);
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
        c.poly([[x0, 14], [x1, 14], [tx, ty + 2]], col);
        c.line((x0 + x1) / 2, 13, tx, ty + 3, rib);
      };
      blade(8, 12, 4, 5, CR.d, CR.dd);
      blade(17, 21, 25, 5, CR.dd, CR.d);
      blade(10, 14, 8, 2, CR.m, CR.d);
      blade(15, 19, 21, 2, CR.d, CR.dd);
      blade(12, 17, 14, 0, CR.l, CR.m);
      blade(11, 14, 10, 6, CR.l, CR.hi);
      blade(15, 18, 19, 7, CR.m, CR.l);
      const t = ov(14.5, 20, 8.4, 7.6);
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
      leaf(c, 16, 7, -0.35, 9, 5);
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

  /* ---------- vegetables ---------- */
  {
    const PO = T('#d8bc88', '#bc9c68', '#a08050', '#7a5e3c', '#54402c');
    icon('potato', (c) => {
      const t = any(rot(ov(12, 19, 10, 7.4), 12, 19, 0.2), ov(20, 17.5, 7.4, 7.2), ov(16, 19.5, 9, 8));
      form(c, t, PO);
      pores(c, t, PO, 5, 3, 23);
      for (const [x, y] of [[8, 16], [14, 21], [20, 15], [22, 21], [10, 23], [16, 14]]) {
        c.row(y, x, x + 1, PO.dd); // an eye
        c.row(y - 1, x, x + 1, step(PO, c.get(x, y - 1), -1));
        c.set(x + 2, y + 1, PO.d);
      }
      dots(c, '6,20 7,21 18,24 19,25 12,13 24,18', C.earth);
      glint(c, 8, 13, PO.hi);
    });

    const ON = T('#f0c880', '#d8a04c', '#bc7e36', '#8e5a2a', '#623c22');
    icon('onion', (c) => {
      const t = (x, y) => ov(14.5, 17.5, 11, 8.6)(x, y) || (y >= 3 && y <= 12 && Math.abs(x - 14.5 - (y < 6 ? (6 - y) * 0.5 : 0)) <= 0.8 + Math.max(0, y - 5) * 0.75);
      form(c, t, ON);
      // the lines of the skin, pole to pole
      for (const k of [-0.8, -0.42, 0, 0.42, 0.8])
        for (let y = 6; y <= 25; y++) {
          const v = (y - 17.5) / 8.9,
            x = Math.round(14.5 + k * 11 * Math.sqrt(Math.max(0, 1 - v * v)) + (y < 10 ? k * (y - 10) * 0.2 : 0));
          if (t(x, y) && (k !== 0 || y % 5)) c.set(x, y, step(ON, c.get(x, y), 1));
        }
      c.rect(7, 13, 8, 17, ON.hi);
      c.rect(9, 12, 10, 12, ON.hi);
      dots(c, '15,3 16,2 16,3', C.straw); // the dry tail
      dots(c, '14,4 14,5', lite(C.straw));
      // the roots
      c.row(26, 12, 17, ON.dd);
      dots(c, '11,27 13,27 15,27 16,27 18,27', C.parchment);
    });

    const BR = T('#86a850', '#5f8440', '#466a36', '#30502c', '#203822'),
      BS = T('#d0dc94', '#aec068', '#8ea452', '#6c8440', '#4a6030');
    icon('broccoli', (c) => {
      // the stalk and its arms
      c.poly([[11, 16], [18, 16], [18, 27], [11, 27]], BS.m);
      c.poly([[5, 13], [8, 12], [13, 18], [11, 20]], BS.m);
      c.poly([[24, 13], [21, 12], [16, 18], [18, 20]], BS.d);
      c.rect(11, 17, 12, 27, BS.l);
      c.rect(17, 18, 18, 27, BS.d);
      c.col(14, 20, 26, BS.d);
      c.row(27, 11, 18, BS.dd);
      c.row(27, 12, 16, PITH);
      const head = (cx, cy, r, b = 0) => {
        const t = ov(cx, cy, r, r);
        form(c, t, BR, b);
        each(c, (x, y) => {
          if (!t(x, y)) return;
          const k = (x * 3 + y * 5) % 7;
          if (k === 0) c.set(x, y, step(BR, c.get(x, y), -1));
          else if (k === 4) c.set(x, y, step(BR, c.get(x, y), 1));
        });
      };
      head(20.5, 12.5, 6, 0.25);
      head(8, 12.5, 6);
      head(14.5, 14.5, 5, 0.2);
      head(17.5, 8, 5.6, 0.1);
      head(11, 7.5, 5.6);
      dots(c, '8,5 9,4 5,10 6,9 15,5', BR.hi);
    });

    const LT = T('#d4e69a', '#a8c868', '#82a84c', '#5c843c', '#3c602e');
    icon('lettuce', (c) => {
      const frill = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        frill.push(ov(14.5 + Math.cos(a) * 10.2, 16 + Math.sin(a) * 9.2, 2.6, 2.6));
      }
      form(c, any(ov(14.5, 16, 10.6, 9.6), ...frill), LT, 0.3);
      // leaf over leaf, each with a dark lip
      const shell = (cx, cy, rx, ry, b) => {
        form(c, ov(cx + 1, cy + 1, rx, ry), { l: LT.dd, m: LT.dd, d: LT.dd, dd: LT.dd });
        form(c, ov(cx, cy, rx, ry), LT, b);
      };
      shell(12.5, 17, 9, 8.6, 0.15);
      shell(16, 14.5, 7, 7, 0);
      shell(13, 15, 4.4, 5.4, -0.15);
      // the ribs
      c.line(13, 12, 12, 19, LT.hi);
      c.line(18, 10, 20, 17, LT.hi);
      c.line(6, 15, 8, 23, LT.hi);
      c.line(12, 19, 11, 21, PITH);
      dots(c, '19,13 21,14 7,19 6,20 14,14 11,16', LT.hi);
      c.rect(12, 26, 16, 27, PITH); // the cut stump
      c.row(27, 12, 16, LT.d);
    });

    const CU = T('#8fb060', '#5f8844', '#446c38', '#2f502e', '#1f3824');
    icon('cucumber', (c) => {
      const pts = bez([5.5, 22.5, 3.6], [13, 17, 5.4], [23.5, 6.5, 3.8], 16);
      tube(c, pts, CU);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q > 1) return;
        if (b.s > -0.62 && b.s < -0.42 && Math.floor(b.i) % 4 !== 3) c.set(x, y, CU.hi); // the pale stripe
        else if ((x * 3 + y * 7) % 11 === 0 && b.q < 0.85) c.set(x, y, step(CU, c.get(x, y), 1)); // warts
        if (b.i < 0.9) c.set(x, y, b.s < 0 ? BS.l : BS.m); // the pale flower end
      });
      dots(c, '25,3 26,3 25,4 24,4', LF.d); // the stalk
      c.set(26, 2, LF.m);
    });

    const pepper = (slug, p, flip) =>
      icon(slug, (c) => {
        const m = (x) => (flip ? 29 - x : x);
        const t = (x0, y) => {
          const x = m(x0);
          return any(ov(8.6, 17, 6.6, 10), ov(20.4, 16.6, 6.6, 9.6), ov(14.5, 18, 6.4, 10))(x, y) && !ov(11.3, 28.5, 1.5, 2)(x, y) && !ov(17.8, 28.5, 1.5, 2.4)(x, y);
        };
        form(c, t, p);
        // the folds between the lobes
        for (let y = 9; y <= 26; y++) {
          const b = Math.sin(((y - 9) / 17) * Math.PI);
          for (const x of [Math.round(11.2 - b * 1.2), Math.round(17.8 + b * 1.2)]) c.set(m(x), y, step(p, c.get(m(x), y), 1));
        }
        for (let y = 11; y <= 20; y++) c.set(m(Math.round(11.2 - Math.sin(((y - 9) / 17) * Math.PI) * 1.2) + 1), y, step(p, p.m, -1));
        for (const [x, y, x1, y1] of [[4, 12, 5, 18], [6, 10, 7, 11], [13, 12, 13, 17], [20, 11, 20, 13]]) c.rect(Math.min(m(x), m(x1)), y, Math.max(m(x), m(x1)), y1, p.hi);
        // the hollow and the stalk
        c.rect(Math.min(m(11), m(18)), 8, Math.max(m(11), m(18)), 9, p.d);
        c.rect(Math.min(m(12), m(17)), 9, Math.max(m(12), m(17)), 10, LF.d);
        for (let y = 2; y <= 9; y++) {
          const x = Math.round(14 + (9 - y) * 0.4);
          c.set(m(x), y, flip ? LF.m : LF.l);
          c.set(m(x + 1), y, flip ? LF.l : LF.m);
          c.set(m(x + 2), y, flip ? LF.m : LF.d);
        }
        c.row(2, Math.min(m(16), m(19)), Math.max(m(16), m(19)), LF.hi);
      });
    pepper('bell-pepper', T('#f08a70', '#d04a3a', '#b3342c', '#882428', '#5c1a20'), false);
    pepper('bell-pepper-yellow', T('#f8e890', '#e8c64c', '#d0a434', '#a07a2c', '#705426'), true);

    const CH = T('#f0806a', '#d2443a', '#b02c2c', '#842026', '#58181e');
    icon('chili', (c) => {
      const pts = bez([21.5, 8, 4], [21, 20, 3.4], [4, 25.5, 0.7], 20);
      tube(c, pts, CH);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q <= 1 && b.s > -0.66 && b.s < -0.44 && b.i > 2 && b.i < 13) c.set(x, y, CH.hi);
      });
      tube(c, [[20.5, 6, 3.6], [22.5, 6.6, 3.6]], LF); // the cap
      dots(c, '18,9 20,9 22,10 24,9 25,8', LF.d);
      tube(c, bez([21.5, 5, 1.3], [21, 2.5, 1.2], [24.5, 2.6, 1.2], 8), { l: LF.l, m: LF.m, d: LF.d, dd: LF.d });
    });

    const EG = T('#b494cc', '#7a5494', '#56386e', '#3e2850', '#2a1c38');
    icon('eggplant', (c) => {
      const pts = bez([20.5, 8.5, 3.8], [15, 13, 6], [10, 20, 7.2], 14);
      tube(c, pts, EG);
      each(c, (x, y) => {
        const b = tubeAt(pts, x, y);
        if (b.q <= 1 && b.s > -0.7 && b.s < -0.5 && b.i > 3 && b.i < 12) c.set(x, y, EG.hi);
      });
      dots(c, '6,17 6,18 7,16', EG.hi);
      // the green cap, its points and the stalk
      tube(c, [[20.5, 7.5, 4], [21.5, 6.5, 4]], LF);
      leaf(c, 20, 9, 2.2, 7, 3.4);
      leaf(c, 21, 9, 1.5, 6, 3.2);
      leaf(c, 18, 7, 2.9, 5, 3);
      tube(c, bez([22.5, 5, 1.5], [24, 3.4, 1.4], [26, 3.2, 1.3], 8), { l: LF.l, m: LF.m, d: LF.d, dd: LF.d });
    });

    const PD = T('#c2dc80', '#94bc58', '#6e9c44', '#4e7a38', '#34582c'),
      PA = T('#dcf0a0', '#b4d868', '#8cbc50', '#689840', '#487434');
    icon('peas', (c) => {
      const ax = bez([4, 15], [14.5, 27], [25, 15], 24);
      const pod = ax.map(([x, y], i) => [x, y, 0.8 + Math.sin((i / 24) * Math.PI) ** 0.7 * 5]);
      tube(c, pod, PD);
      // the pod stands open: the dark inside, and the peas in a row
      const slit = ax.map(([x, y], i) => [x, y - 1.8, Math.max(0.3, Math.sin((i / 24) * Math.PI) ** 0.6 * 3.5)]);
      tube(c, slit, { l: PD.dd, m: PD.dd, d: PD.dd, dd: PD.dd });
      for (const i of [4.5, 9.5, 14.5, 19.5]) {
        const a = ax[Math.floor(i)],
          b = ax[Math.ceil(i)],
          x = (a[0] + b[0]) / 2,
          y = (a[1] + b[1]) / 2 - 2,
          r = i < 6 || i > 18 ? 2 : 2.5;
        form(c, ov(x, y, r, r), { l: PA.hi, m: PA.l, d: PA.m, dd: PA.dd });
        c.set(Math.round(x - 1), Math.round(y - 1), hex('#f0fac4'));
      }
      dots(c, '3,14 2,13 2,12 3,11', LF.m); // the stalk
      dots(c, '26,14 27,13 27,11 26,10 25,11 27,12', LF.l); // a tendril
    });

    const GW = T('#f6f2e2', '#e4dcc8', '#c8beaa', '#9c9088', '#6e6468'),
      GP = hex('#b090a8');
    icon('garlic', (c) => {
      const t = (x, y) => any(ov(8.6, 18.5, 6.4, 7.6), ov(20.4, 18.5, 6.4, 7.6), ov(14.5, 18, 7, 8.2))(x, y) || (y >= 3 && y <= 12 && Math.abs(x - 14.5) <= 1 + Math.max(0, y - 6) * 0.8);
      form(c, t, GW);
      // the cloves under the skin
      for (const k of [-0.62, -0.22, 0.22, 0.62])
        for (let y = 8; y <= 26; y++) {
          const v = (y - 18) / 8.4,
            x = Math.round(14.5 + k * 12 * Math.sqrt(Math.max(0, 1 - v * v)) ** 1.3 * (y < 12 ? 0.6 : 1));
          if (t(x, y)) c.set(x, y, k < 0 && y % 4 === 0 ? GP : step(GW, c.get(x, y), 1));
        }
      dots(c, '6,17 6,18 6,19 13,15 13,16 13,17 21,16 21,17', GP);
      c.rect(8, 15, 9, 17, GW.hi);
      c.rect(13, 3, 16, 3, C.parchment); // the cut stalk
      c.row(4, 13, 16, GW.d);
      c.row(26, 11, 18, GW.dd);
      dots(c, '10,27 12,27 13,27 15,27 17,27 19,27', C.straw); // roots
    });

    const RD = T('#f08aa0', '#d4506e', '#b23454', '#862642', '#5c1c32');
    icon('radish', (c) => {
      // leaves on their stalks
      const LS = T('#d4e69a', '#a8c868', '#82a84c', '#5c843c', '#3c602e');
      leaf(c, 13, 11, -2.15, 9, 6);
      leaf(c, 16, 11, -0.95, 9, 6);
      leaf(c, 14.5, 10, -Math.PI / 2 + 0.05, 8, 5.6);
      c.line(14, 12, 10, 6, LS.l);
      c.line(15, 12, 15, 4, LS.l);
      c.line(16, 12, 20, 6, LS.m);
      const t = ov(14.5, 17, 8, 6.4);
      form(c, t, RD);
      c.rect(9, 14, 10, 16, RD.hi);
      c.rect(11, 13, 12, 13, RD.hi);
      dots(c, '10,20 11,21 18,21 19,20', RD.d); // rings near the root
      // the pale root
      c.row(22, 12, 17, RD.l);
      c.row(23, 13, 16, hex('#e8b4c0'));
      c.row(24, 14, 16, PITH);
      c.row(25, 14, 15, PITH);
      c.set(16, 24, GW.m);
      c.set(15, 26, PITH);
      c.set(16, 27, GW.l);
    });
  }

  /* ---------- on the table ---------- */
  {
    const WD = T('#b89468', '#9a7448', '#7c5a38', '#5a3f2a', '#3c2a1e'),
      LT = T('#d4e69a', '#a8c868', '#82a84c', '#5c843c', '#3c602e'),
      TO = T('#f29078', '#d2503c', '#b3342c', '#8a2426', '#5e1a20');
    icon('salad-bowl', (c) => {
      // the heap
      const lump = (cx, cy, rx, ry, b) => {
        form(c, ov(cx + 1, cy + 1, rx, ry), { l: LT.dd, m: LT.dd, d: LT.dd, dd: LT.dd });
        form(c, ov(cx, cy, rx, ry), LT, b);
      };
      lump(8, 12, 5, 4.4, 0.2);
      lump(21.5, 12, 5, 4.6, 0.4);
      lump(14.5, 9.5, 6, 5, 0);
      lump(11, 13, 3.6, 3, -0.2);
      c.line(13, 6, 15, 11, LT.hi);
      c.line(6, 10, 8, 13, LT.hi);
      c.line(20, 9, 22, 13, LT.hi);
      // a wedge of tomato, slices of cucumber, a ring of onion
      c.poly([[16, 11], [21, 10], [22, 14], [16, 14]], TO.m);
      c.row(10, 17, 21, TO.l);
      c.rect(18, 12, 20, 13, TO.hi);
      c.set(19, 13, PITH);
      c.col(22, 11, 14, TO.d);
      form(c, ov(6.5, 13.5, 3, 2.4), { l: PITH, m: hex('#cfe08a'), d: hex('#b4cc6c'), dd: LT.d });
      dots(c, '4,13 5,12 6,11 7,11 8,12 9,13', LT.dd);
      dots(c, '6,13 7,14', LT.m);
      form(c, ov(13, 13.5, 2.6, 2), { l: PITH, m: hex('#cfe08a'), d: hex('#b4cc6c'), dd: LT.d });
      dots(c, '11,12 12,11 13,11 14,11 15,12', LT.dd);
      dots(c, '23,8 24,7 25,7 26,8 26,9 25,10', hex('#a888b8'));
      c.set(9, 7, TO.m);
      c.set(10, 7, TO.l);
      c.set(10, 8, TO.d);
      // the wooden bowl
      const bowl = (x, y) => y >= 14 && ov(14.5, 14, 12.6, 12.4)(x, y) && y <= 25;
      form(c, bowl, WD, -0.1);
      c.row(14, 2, 27, WD.hi);
      c.row(15, 2, 27, WD.l);
      c.row(16, 3, 26, WD.d);
      for (let y = 18; y <= 24; y += 3) each(c, (x, yy) => yy === y && bowl(x, yy) && (x * 3 + y) % 7 < 4 && c.set(x, yy, step(WD, c.get(x, yy), 1))); // the grain
      c.rect(9, 26, 20, 27, WD.d);
      c.row(26, 9, 14, WD.m);
      c.row(27, 9, 20, WD.dd);
      c.rect(5, 17, 6, 19, WD.hi);
    });

    const BU = T('#f0c88a', '#d8a05c', '#bc7e40', '#8e5a2e', '#623c22'),
      PT = T('#8a5a40', '#6a4030', '#4e2e24', '#38201c', '#261616'),
      CZ = T('#f8e08a', '#ecc050', '#d4a038', '#a87a2c', '#785624');
    icon('burger', (c) => {
      // the bun's lid
      const top = (x, y) => y <= 12 && ov(14.5, 12.5, 12.4, 9.4)(x, y);
      form(c, top, BU);
      c.row(12, 3, 26, BU.d);
      for (const [x, y] of [[8, 7], [12, 5], [17, 6], [21, 8], [14, 9], [6, 10], [19, 10], [10, 10]]) {
        c.row(y, x, x + 1, hex('#f6ecc8')); // sesame
        c.set(x + 1, y + 1, BU.d);
      }
      dots(c, '6,7 7,6 8,5', BU.hi);
      // lettuce: a frilled edge
      c.rect(2, 13, 27, 14, LT.m);
      c.row(13, 2, 27, LT.l);
      for (let x = 2; x <= 27; x++) if (x % 4 < 2) c.set(x, 15, x % 8 < 4 ? LT.m : LT.d);
      dots(c, '4,13 9,13 15,13 22,13', LT.hi);
      dots(c, '6,14 12,14 18,14 25,14', LT.d);
      // tomato
      c.rect(4, 15, 25, 16, TO.m);
      c.row(15, 4, 12, TO.l);
      for (let x = 2; x <= 27; x++) if (x % 4 < 2) c.set(x, 15, x % 8 < 4 ? LT.m : LT.d);
      c.row(16, 18, 25, TO.d);
      // cheese, melting over the meat
      c.rect(2, 17, 27, 18, CZ.l);
      c.row(17, 2, 27, CZ.hi);
      c.row(18, 16, 27, CZ.m);
      // the patty
      c.rect(3, 19, 26, 22, PT.m);
      c.row(19, 3, 26, PT.l);
      c.row(22, 4, 25, PT.d);
      c.clear(3, 22);
      c.clear(26, 22);
      for (let x = 4; x <= 25; x++) if ((x * 5) % 7 < 2) c.set(x, 20 + (x % 2), (x * 3) % 5 < 2 ? PT.hi : PT.dd);
      c.poly([[6, 19], [11, 19], [8, 22]], CZ.l); // drips
      c.col(8, 19, 22, CZ.hi);
      c.poly([[19, 19], [24, 19], [22, 21]], CZ.m);
      c.set(22, 19, CZ.l);
      // the bun's base
      const base = (x, y) => y >= 23 && y <= 27 && x >= 3 && x <= 26 && !(y === 27 && (x < 5 || x > 24)) && !(y === 26 && (x < 4 || x > 25));
      each(c, (x, y) => base(x, y) && c.set(x, y, y === 23 ? BU.hi : y < 26 ? (x < 9 ? BU.l : x > 21 ? BU.d : BU.m) : x > 16 ? BU.dd : BU.d));
      c.row(23, 14, 26, PITH);
      c.row(23, 14, 26, BU.l);
    });
  }

  return done();
};
