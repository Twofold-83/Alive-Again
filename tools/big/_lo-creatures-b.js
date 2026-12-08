/*
 * Sea creatures, insects, reptiles, the great lizards of old, visitors from the stars, clockwork pets and a few
 * beasts of legend from the first library, drawn afresh at paper-doll scale (see lo.js and kit.js). Plain nature
 * and plain folklore, side on and facing right (a few look at us), resting on the bottom edge. The large ones are
 * laid out from ovals and tapering bodies along a curve, the small ones are pixel art in text.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd, canvas }) => {
  const S = {};
  const vd = (col) => mix(col, 0.45); // a very dark tone of a colour
  const EYE = hex('#e8e2c0'),
    YEL = hex('#d9c04a'),
    WHITE = hex('#e4dfd0'),
    HOOF = hex('#2e2a2c'),
    FOAM = hex('#a9cdd6'),
    SEA = hex('#34566b');
  const NORIM = new Set([K, EYE, YEL, WHITE]); // colours the light leaves alone

  /* ---------- light: a paler top edge, a darker underside ---------- */
  const rim = (c, deep) => {
    const top = [],
      bot = [],
      bot2 = [];
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const p = c.get(x, y);
        if (!p || NORIM.has(p)) continue;
        if (!c.get(x, y - 1)) top.push([x, y, p]);
        else if (!c.get(x, y + 1)) bot.push([x, y, p]);
        else if (deep && !c.get(x, y + 2)) bot2.push([x, y, p]);
      }
    for (const [x, y, p] of top) c.set(x, y, lite(p));
    for (const [x, y, p] of bot) c.set(x, y, dark(p));
    for (const [x, y, p] of bot2) c.set(x, y, mix(p, 0.86));
  };
  const prep = (c) => {
    c.pts = (list, col) => {
      for (const [x, y] of list) c.set(x, y, col);
    };
    return c;
  };
  /** A sprite drawn with the canvas calls; o.rim: false leaves the light out, o.deep: a second row of shadow. */
  const sp = (slug, w, h, draw, o = {}) =>
    (S[slug] = {
      w,
      h,
      shade: false,
      draw(c) {
        draw(prep(c));
        if (o.rim !== false) rim(c, o.deep);
        if (o.after) o.after(c);
      },
    });

  /* ---------- pixel art in text ---------- */
  /** Put rows of letters on the canvas at x, y: one letter one pixel, '.' empty; pal: letter -> colour. */
  const put = (c, x, y, rows, pal, flip = false) => {
    rows.forEach((ln, j) => {
      for (let i = 0; i < ln.length; i++) {
        const col = pal[ln[i]];
        if (col) c.set(x + (flip ? ln.length - 1 - i : i), y + j, col);
      }
    });
  };
  /**
   * A sprite wholly in text: its canvas is as big as the rows need, a pixel free all round. The letters in `late`
   * are put on after the outline: legs and feelers a single pixel thin, which a line around them would drown.
   */
  const T = (slug, pal, rows, late = '') => {
    const first = {},
      last = {};
    for (const k of Object.keys(pal)) (late.includes(k) ? last : first)[k] = pal[k];
    S[slug] = {
      w: Math.max(...rows.map((r) => r.length)) + 2,
      h: rows.length + 2,
      shade: false,
      draw(c) {
        put(c, 1, 1, rows, first);
        if (!late) return;
        c.outline();
        put(c, 1, 1, rows, last);
        return false;
      },
    };
  };
  /** Draw behind what is there: only empty pixels take the paint. */
  const back = (c, draw) => {
    const t = prep(canvas(c.w, c.h));
    draw(t);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (t.get(x, y) && !c.get(x, y)) c.set(x, y, t.get(x, y));
  };
  /** Three tones of a coat and the usual extras, as a palette for text art. */
  const coat = (col, more = {}) => ({ h: col, l: lite(col), d: dark(col), D: vd(col), k: K, y: EYE, w: WHITE, ...more });

  /* ---------- bodies ---------- */
  /** A smooth curve through points [x, y, r]: every value is carried along. */
  const curve = (pts, n = 10) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)],
        p1 = pts[i],
        p2 = pts[i + 1],
        p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n,
          f = (a, b, d, e) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (-a + 3 * b - 3 * d + e) * t * t * t);
        out.push(p1.map((_, j) => f(p0[j], p1[j], p2[j], p3[j])));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const disc = (c, x, y, r, col) => {
    if (r < 0.7) return c.set(Math.round(x), Math.round(y), col);
    for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++)
      for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r + 0.2) c.set(xx, yy, col);
  };
  /** A body along a curve through [x, y, radius] points: fish, necks, tails, worms. */
  const body = (c, pts, col) => {
    const cv = curve(pts);
    for (let i = 0; i < cv.length - 1; i++) {
      const a = cv[i],
        b = cv[i + 1],
        n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2) || 1;
      for (let k = 0; k <= n; k++) disc(c, a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, Math.max(0.4, a[2] + ((b[2] - a[2]) * k) / n), col);
    }
  };
  /** The lowest n pixels of every column, where they have the colour `only`, become `to`: a pale belly. */
  const under = (c, n, to, only, x0 = 0, x1 = 999) => {
    for (let x = Math.max(0, x0); x <= Math.min(c.w - 1, x1); x++) {
      let k = typeof n === 'function' ? n(x) : n;
      for (let y = c.h - 1; y >= 0 && k > 0; y--) {
        const p = c.get(x, y);
        if (!p) continue;
        if (p !== only) break;
        c.set(x, y, to);
        k--;
      }
    }
  };
  /** The topmost n pixels of every column likewise: a dark back. */
  const over = (c, n, to, only, x0 = 0, x1 = 999) => {
    for (let x = Math.max(0, x0); x <= Math.min(c.w - 1, x1); x++) {
      let k = typeof n === 'function' ? n(x) : n;
      for (let y = 0; y < c.h && k > 0; y++) {
        const p = c.get(x, y);
        if (!p) continue;
        if (p !== only) break;
        c.set(x, y, to);
        k--;
      }
    }
  };
  /** Paint single pixels only where something of the colour `on` is drawn. */
  const dots = (c, list, col, on) => {
    for (const [x, y] of list) if (c.get(x, y) && (!on || c.get(x, y) === on)) c.set(x, y, col);
  };
  const swap = (c, x0, y0, x1, y1, from, to) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) === from) c.set(x, y, to);
  };
  /** Repaint one colour inside an oval: a patch on a hide. */
  const patch = (c, x0, y0, x1, y1, from, to) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (c.get(x, y) === from && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c.set(x, y, to);
  };
  /** Scatter a second tone over one colour in a box. */
  const fleck = (c, x0, y0, x1, y1, on, col, every = 6, seed = 1) => {
    const r = rnd(seed);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) === on && r() < 1 / every) c.set(x, y, col);
  };

  /* ================= THE SEA ================= */
  sp(
    'whale',
    88, 38,
    (c) => {
      const B = hex('#3f5f86'),
        P = hex('#aab4b8'),
        D = dark(B);
      c.poly([[9, 16], [2, 7], [6, 7], [10, 11], [14, 6], [18, 7], [13, 17]], B); // the flukes, raised
      body(c, [[11, 17, 2], [18, 24, 4], [30, 25, 8], [48, 23, 12], [66, 22, 12.5], [77, 24, 9.5], [81, 26, 5.5]], B);
      c.poly([[29, 16], [27, 12], [34, 15]], B); // a small fin far back
      under(c, (x) => (x < 40 ? 0 : x < 48 ? 3 : 8), P, B, 36, 86);
      for (let x = 44; x <= 86; x++) for (let y = 26; y <= 36; y++) if (c.get(x, y) === P && y % 2 === 0 && c.get(x, y + 1)) c.set(x, y, dark(P)); // the throat grooves
      c.line(85, 25, 72, 27, vd(B)); // the mouth
      c.line(72, 27, 67, 24, vd(B));
      c.set(66, 22, EYE);
      c.set(66, 21, vd(B));
      c.poly([[58, 29], [50, 35], [54, 36], [62, 31]], D); // the flipper
      fleck(c, 14, 10, 80, 24, B, D, 14, 4);
      dots(c, [[40, 14], [52, 12], [60, 12], [70, 13], [46, 13]], lite(B), B);
      // the spout
      c.col(70, 4, 9, FOAM);
      c.pts([[69, 3], [68, 2], [67, 3], [71, 3], [72, 2], [73, 3], [66, 5], [74, 5], [70, 1], [68, 6], [72, 6]], FOAM);
      c.pts([[70, 6], [70, 8]], WHITE);
    },
    { deep: true },
  );

  sp('dolphin', 42, 28, (c) => {
    const B = hex('#5a7896'),
      P = hex('#b9c4c4'),
      D = dark(B);
    c.poly([[6, 22], [1, 21], [3, 25], [7, 25], [10, 27], [11, 23]], D); // the flukes
    body(c, [[7, 22, 1.5], [10, 15, 3], [17, 8, 5], [25, 6, 5.5], [32, 9, 4.8], [35, 14, 3.5]], B);
    c.poly([[17, 4], [16, 0], [22, 3], [23, 5]], B); // the back fin
    c.poly([[34, 15], [37, 14], [40, 18], [39, 20], [35, 19]], B); // the beak
    // the pale belly on the inside of the leap
    for (let x = 10; x <= 40; x++) {
      let k = x < 14 ? 1 : 2;
      for (let y = c.h - 1; y >= 0 && k > 0; y--) if (c.get(x, y) === B) (c.set(x, y, P), k--);
        else if (c.get(x, y)) break;
    }
    c.poly([[26, 12], [24, 17], [27, 16], [29, 12]], D); // the flipper
    c.set(33, 11, K);
    c.set(33, 10, lite(B));
    c.line(36, 18, 38, 19, vd(B));
    dots(c, [[14, 9], [19, 5], [24, 3], [29, 4]], lite(B), B);
    c.pts([[4, 27], [14, 26], [1, 26]], FOAM); // drops of the leap
  });

  sp(
    'orca',
    62, 30,
    (c) => {
      const B = hex('#24242e'),
        W = hex('#dcd8cc'),
        G = hex('#6c6e7a');
      c.poly([[8, 17], [1, 9], [5, 10], [9, 13], [12, 9], [16, 9], [12, 18]], B);
      body(c, [[10, 18, 2], [18, 20, 4.5], [32, 19, 8], [46, 19, 8], [54, 21, 6], [58, 22, 3.5]], B);
      c.poly([[30, 12], [34, 1], [36, 1], [39, 12]], B); // the tall fin
      under(c, (x) => (x < 26 ? 2 : x < 50 ? 4 : 5), W, B, 18, 60);
      c.poly([[40, 24], [34, 28], [39, 28], [45, 25]], B); // the flipper
      c.oval(48, 15, 53, 17, W); // the white patch behind the eye
      c.set(54, 18, EYE);
      patch(c, 22, 12, 30, 15, B, G); // the grey saddle
      c.line(59, 23, 55, 24, K);
      dots(c, [[34, 3], [35, 6], [42, 13], [48, 13]], hex('#3c3c4a'), B);
    },
    { deep: true },
  );

  sp('seal', 32, 18, (c) => {
    const G = hex('#7d7f8a'),
      D = dark(G),
      P = hex('#a9aab0');
    c.poly([[5, 13], [0, 10], [1, 14], [0, 16], [5, 16]], D); // the hind flippers
    body(c, [[5, 14, 2], [12, 13, 3.6], [19, 11, 4.4], [23, 7, 3.6], [25, 4, 3]], G);
    c.oval(22, 1, 29, 7, G); // the head
    c.rect(27, 4, 30, 6, G);
    under(c, 2, P, G, 8, 24);
    c.poly([[19, 13], [22, 16], [27, 16], [23, 13]], D); // the front flipper
    c.set(26, 3, K);
    c.set(30, 4, K);
    c.pts([[29, 6], [31, 6], [31, 7]], P); // whiskers
    fleck(c, 6, 9, 22, 13, G, D, 7, 3);
  });

  sp('walrus', 38, 26, (c) => {
    const B = hex('#7a5238'),
      D = dark(B),
      P = hex('#a8846a');
    c.poly([[5, 20], [0, 18], [1, 24], [7, 24]], D);
    c.oval(3, 9, 27, 24, B);
    c.oval(17, 5, 34, 24, B);
    c.oval(23, 1, 35, 13, B); // the head
    c.oval(28, 7, 36, 13, P); // the whiskered muzzle
    c.pts([[30, 9], [32, 10], [34, 9], [31, 11], [33, 11], [29, 11]], D);
    c.rect(31, 7, 33, 8, vd(B));
    c.col(29, 13, 20, WHITE); // the tusks
    c.col(30, 13, 19, WHITE);
    c.col(33, 13, 19, WHITE);
    c.col(34, 13, 18, WHITE);
    c.set(27, 5, K);
    c.set(33, 5, K);
    c.poly([[20, 21], [16, 24], [28, 24], [26, 21]], D); // the front flipper
    c.line(22, 23, 26, 23, vd(B));
    for (const [x, y, l] of [[10, 12, 4], [14, 16, 5], [8, 18, 4], [20, 13, 3], [22, 17, 3]]) c.line(x, y, x + 1, y + l, D); // folds of the hide
    dots(c, [[8, 12], [14, 10], [20, 8], [26, 3]], lite(B), B);
  }, { deep: true });

  T('seahorse', coat(hex('#c08a2c')), [
    '...dhd...',
    '..hhhhd..',
    '.hhkhhhhh',
    '.hhhhdd..',
    '..hhhd...',
    '.dhhhh...',
    'dhllhhd..',
    '.hllhhh..',
    '.hllhhd..',
    '..hlhh...',
    '..hhhd...',
    '...hhd...',
    '...hhd.h.',
    '....hd..h',
    '....hhhhh',
    '.....hhd.',
  ]);

  sp('lobster', 22, 20, (c) => {
    const R = hex('#a83a2a'),
      D = dark(R),
      L = hex('#c9583c');
    // seen from above, the claws raised
    for (const s of [0, 1]) {
      const X = (x) => (s ? 21 - x : x);
      c.line(X(8), 9, X(4), 6, D); // the arm
      c.line(X(8), 10, X(4), 7, R);
      c.oval(Math.min(X(1), X(5)), 1, Math.max(X(1), X(5)), 7, s ? D : R); // the claw
      c.set(X(3), 1, null);
      c.col(X(3), 1, 3, K);
      c.set(X(2), 2, L);
      for (const y of [11, 13, 15]) c.line(X(8), y, X(4), y + 2, D); // the legs
      c.line(X(9), 5, X(7), 0, D); // feelers
    }
    c.clear(3, 1);
    c.clear(18, 1);
    c.rect(8, 5, 13, 11, R); // the head and back
    c.row(4, 9, 12, R);
    c.rect(9, 12, 12, 16, R); // the tail in rings
    for (const y of [12, 14, 16]) c.row(y, 9, 12, D);
    c.poly([[7, 19], [8, 17], [13, 17], [14, 19]], R); // the fan
    c.pts([[9, 18], [12, 18]], D);
    c.pts([[9, 5], [12, 5]], K);
    c.col(8, 6, 10, L);
    c.col(13, 6, 11, D);
    c.set(10, 8, D);
  }, { rim: false });

  T('shrimp', coat(hex('#c98a80'), { a: hex('#5a2420'), f: hex('#5a2420'), t: hex('#b0665c') }), [
    '.............a..',
    '...llll.....a...',
    '..lhhdhll..a..a.',
    '.lhdhhdhhlla.a..',
    '.hdhhhdhhkha....',
    'lhd..dhhhhhh....',
    'hhd...f.f.f.....',
    'hhd..f.f.f......',
    '.hhd............',
    '..thtt..........',
    '.tt.tt..........',
  ], 'af');

  sp('squid', 18, 30, (c) => {
    const P = hex('#b05a6a'),
      D = dark(P),
      L = lite(P);
    c.poly([[5, 3], [1, 8], [5, 11]], D); // the fins
    c.poly([[12, 3], [16, 8], [12, 11]], D);
    c.poly([[8, 1], [9, 1], [12, 7], [12, 15], [5, 15], [5, 7]], P); // the mantle
    c.rect(6, 16, 11, 19, P);
    c.rect(4, 16, 5, 18, WHITE); // the eyes
    c.rect(12, 16, 13, 18, WHITE);
    c.pts([[5, 17], [12, 17]], K);
    const r = rnd(5);
    for (let i = 0; i < 6; i++) {
      const x = 6 + i,
        n = 4 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) c.set(x + (i < 3 ? -1 : 1) * Math.round(k / 3), 20 + k, i % 2 ? D : P);
    }
    c.line(5, 20, 3, 26, P); // the two long arms
    c.line(3, 26, 4, 28, P);
    c.rect(3, 27, 5, 28, D);
    c.line(12, 20, 14, 25, P);
    c.line(14, 25, 13, 28, P);
    c.rect(12, 27, 14, 28, D);
    c.col(6, 4, 14, L);
    c.pts([[8, 6], [10, 9], [8, 12], [10, 13], [9, 4]], D);
  }, { rim: false });

  sp('stingray', 36, 26, (c) => {
    const B = hex('#4a5a78'),
      D = dark(B),
      P = hex('#8f9ab0');
    body(c, [[18, 14, 1.4], [17, 19, 1], [20, 22, 0.6], [24, 24, 0.4]], D); // the tail
    c.poly([[17, 2], [26, 4], [34, 10], [26, 12], [18, 15], [9, 12], [1, 10], [9, 4]], B);
    c.poly([[14, 2], [13, 0], [16, 1]], B); // horns at the mouth
    c.poly([[21, 2], [22, 0], [19, 1]], B);
    c.line(2, 10, 9, 12, D);
    c.line(9, 12, 18, 15, D);
    c.line(18, 15, 26, 12, D);
    c.line(26, 12, 33, 10, D);
    c.line(9, 5, 15, 3, lite(B));
    c.line(3, 9, 9, 5, lite(B));
    c.pts([[14, 5], [21, 5]], EYE);
    c.pts([[14, 6], [21, 6]], K);
    c.col(17, 6, 13, D); // the spine
    dots(c, [[8, 8], [12, 9], [23, 9], [27, 8], [11, 6], [24, 6], [20, 11], [14, 11], [6, 10], [29, 10]], P, B);
  }, { rim: false });

  sp('pufferfish', 18, 16, (c) => {
    const Y = hex('#c2a04a'),
      P = hex('#e0d6b0'),
      D = dark(Y);
    c.poly([[3, 7], [0, 5], [1, 8], [0, 11], [3, 9]], D); // the tail
    c.oval(3, 3, 14, 13, Y);
    under(c, 3, P, Y, 4, 13);
    for (const [x, y, dx, dy] of [[5, 3, -1, -1], [8, 2, 0, -1], [11, 3, 1, -1], [14, 5, 1, -1], [15, 8, 1, 0], [14, 11, 1, 1], [11, 13, 1, 1], [8, 14, 0, 1], [5, 13, -1, 1], [3, 11, -1, 1], [3, 5, -1, -1]])
      c.set(x + dx, y + dy, D); // the spines
    dots(c, [[6, 5], [9, 4], [8, 7], [5, 8], [11, 9], [7, 10], [10, 11]], D, Y);
    c.rect(11, 5, 12, 6, EYE);
    c.set(12, 6, K);
    c.set(14, 8, vd(Y)); // a small mouth
    c.set(15, 9, hex('#a8584a'));
    c.pts([[9, 8], [10, 9]], hex('#a8843a')); // the side fin
  }, { rim: false });

  T('clownfish', coat(hex('#c9682c'), { W: WHITE }), [
    '.....Dhhd.....',
    'DD..hWhhWlll..',
    'DhDhhWhhhWhhl.',
    'hhDhhWhhhWhkh.',
    'DhDhhWhhhWhhd.',
    'DD..hWhhWhdd..',
    '.....Dhhd.....',
  ]);

  T('angelfish', coat(hex('#c9b04a'), { s: hex('#2e2a34'), t: hex('#a8904e') }), [
    '.....ll.........',
    '....lhh.........',
    '...lhhs.........',
    '...hhshh........',
    '..hhhshhh.......',
    't.hhshhshhh.....',
    'tthhshhshhhh....',
    'tthhshhshhkhh...',
    'tthhshhshhhhd...',
    't.hhshhshhhd....',
    '..hhhshhhd......',
    '...hhshhd.......',
    '...hhhs.........',
    '....hhd.........',
    '.....dd.........',
    '......d.........',
  ]);

  sp('eel', 34, 13, (c) => {
    const G = hex('#3f6a5a'),
      D = dark(G),
      P = hex('#a8b08a');
    body(c, [[2, 9, 0.6], [7, 5, 1.4], [13, 8, 1.9], [19, 5, 2.2], [25, 8, 2.4], [30, 6, 2.6]], G);
    c.rect(29, 4, 32, 7, G);
    over(c, 1, D, G, 3, 27); // the fin along the back
    under(c, 1, P, G, 6, 30);
    c.row(7, 30, 32, K); // the mouth, open
    c.pts([[31, 8], [32, 8]], G);
    c.set(30, 5, YEL);
    dots(c, [[9, 6], [15, 7], [21, 6], [26, 7]], D, G);
  }, { rim: false });

  sp('clam', 20, 15, (c) => {
    const P = hex('#b98a86'),
      D = dark(P),
      L = lite(P);
    c.oval(1, 1, 18, 11, P); // the upper shell, open
    for (const x of [4, 7, 10, 13, 16]) for (let y = 1; y <= 8; y++) if (c.get(x, y) === P) c.set(x + Math.round((x - 9.5) * (8 - y) * -0.04), y, D);
    c.rect(2, 8, 17, 10, hex('#3a2430')); // the dark inside
    c.oval(8, 6, 12, 10, WHITE); // the pearl
    c.set(9, 7, hex('#ffffff'));
    c.pts([[11, 9], [12, 8]], hex('#b0b4b8'));
    c.row(10, 2, 17, P);
    c.row(11, 1, 18, P);
    c.row(12, 2, 17, P);
    c.row(13, 4, 15, D);
    c.row(10, 3, 16, L);
    for (const x of [4, 7, 10, 13, 16]) c.set(x, 12, D);
    c.pts([[5, 2], [8, 1], [3, 4]], L);
  }, { rim: false });

  sp('swordfish', 52, 22, (c) => {
    const B = hex('#34567a'),
      P = hex('#b0bcc0'),
      D = dark(B);
    c.poly([[9, 12], [2, 3], [4, 3], [10, 10], [11, 13], [5, 20], [3, 20]], D); // the crescent tail
    body(c, [[8, 12, 1], [16, 12, 3], [26, 11, 4.6], [34, 11, 4], [40, 12, 2]], B);
    c.line(40, 12, 50, 12, B); // the sword
    c.line(40, 11, 45, 11, B);
    c.poly([[24, 7], [27, 1], [29, 1], [30, 5], [33, 7]], D); // the sail
    c.line(16, 9, 20, 8, D);
    under(c, (x) => (x < 14 ? 1 : 3), P, B, 10, 39);
    c.poly([[30, 14], [27, 19], [30, 18], [33, 15]], D);
    c.poly([[18, 15], [16, 18], [20, 16]], D);
    c.set(36, 10, EYE);
    c.set(37, 10, K);
    c.line(31, 9, 31, 13, D); // the gill
    dots(c, [[18, 10], [24, 8], [34, 8]], lite(B), B);
  });

  sp('narwhal', 64, 26, (c) => {
    const G = hex('#9aa2a8'),
      P = hex('#d0d0c4'),
      D = hex('#5c6470');
    c.poly([[8, 14], [1, 7], [5, 8], [9, 11], [12, 7], [16, 8], [12, 16]], D);
    body(c, [[10, 16, 2], [18, 18, 4], [30, 17, 6.5], [40, 17, 6.5], [46, 18, 5], [48, 19, 4]], G);
    under(c, (x) => (x < 22 ? 2 : 4), P, G, 14, 52);
    fleck(c, 12, 9, 50, 20, G, D, 5, 7);
    c.poly([[38, 22], [33, 25], [37, 25], [42, 23]], D);
    c.line(50, 16, 62, 7, C.bone); // the long twisted tooth
    c.line(50, 17, 58, 11, C.bone);
    c.pts([[52, 15], [55, 13], [58, 11], [60, 9]], hex('#a89c7a'));
    c.set(47, 17, K);
    c.line(51, 21, 48, 21, D);
    dots(c, [[26, 11], [34, 11], [42, 12]], lite(G), G);
  }, { deep: true });

  /* ================= CRAWLING AND FLYING THINGS ================= */
  T('ant', coat(hex('#6b2a24'), { a: K }), [
    '..........a.a',
    '.lhh......a..',
    'lhhhh.lhh.lh.',
    'hhhhhdhhhdhkh',
    'dhhhd.dhd.hh.',
    '.a...a.a.a...',
    'a...a..a..a..',
  ], 'a');
  T('caterpillar', coat(hex('#5a8a3c'), { a: K, f: K, s: hex('#c9b04a') }), [
    '..............a.a',
    '.....lll......a..',
    '.ll.lhshl.ll.lhh.',
    'lhslhd.hdlhslhhkh',
    'hhdhhd.hhdhdhhhhh',
    'f.f.f...f.f.f.d..',
  ], 'af');
  T('dragonfly', coat(hex('#3f7a86'), { w: hex('#a9cdd6'), W: hex('#7fa2ac'), e: hex('#8f1d1d') }), [
    '.......ee.......',
    '.wwwww.hh.wwwww.',
    'wWWWWWwhhwWWWWWw',
    '.wwwww.hh.wwwww.',
    '.......dh.......',
    '.wwwww.hd.wwwww.',
    'wWWWWWwdhwWWWWWw',
    '.wwww..hd..wwww.',
    '.......dh.......',
    '.......hd.......',
    '.......dh.......',
    '.......hd.......',
    '.......d........',
  ]);
  T('grasshopper', coat(hex('#5a8a3c'), { a: K }), [
    '............a..',
    '....d........a.',
    '...dh.....lll..',
    '..dh.llllhhhkh.',
    '.dhhhhhhhhhhhh.',
    '.d.hhhddhh.....',
    'a...a...a..a...',
    'a..a....a...a..',
  ], 'a');
  T('beetle', coat(hex('#2e6a66')), [
    '..D......D..',
    '...D.DD.D...',
    '....DDDD....',
    '.D.lhhDhh.D.',
    '..DlhhDhhD..',
    '..lhhhDhhd..',
    '.DlhhhDhhdD.',
    'D.hhhhDhhd.D',
    '...hhhDhd...',
    '....ddDd....',
  ]);
  T('fly', coat(hex('#3a3a46'), { D: K, w: hex('#a9cdd6'), W: hex('#7fa2ac'), r: hex('#a83a2a') }), [
    '...ww.....',
    '..wWww....',
    '..wwWwlh..',
    '.lhhhhhrr.',
    'hhhhhhhrr.',
    '.D.D.D....',
    '.D..D.D...',
  ], 'D');
  T('mosquito', coat(hex('#4a4652'), { a: K, w: hex('#a9cdd6'), W: hex('#7fa2ac'), p: hex('#8f1d1d') }), [
    '....ww........',
    '...wWww.......',
    '....wwWw......',
    '..lhhhhhlh....',
    'hhh...hhdhkpp.',
    '....a.a.a...pp',
    '...a..a..a....',
    '..a...a...a...',
    '..a..a....a...',
  ], 'ap');
  T('firefly', coat(hex('#3a3440'), { D: K, g: hex('#a8a04a'), G: hex('#f0e88a'), w: hex('#a9cdd6'), r: hex('#a83a2a') }), [
    '.g.........',
    'gGg...ww...',
    'GGGg.wwww..',
    'GGGhhhhhlk.',
    'gGghhhhhrh.',
    '.g..D.D.D..',
  ], 'D');
  T('slug', coat(hex('#9a6e48'), { s: hex('#a9cdd6') }), [
    '.............k.k',
    '.............d.d',
    '....lllll...hhh.',
    '..llhhhhhllhhhh.',
    '.lhhhdhhdhhhhhd.',
    'lhhdhhhhhhdhhd..',
    'sdddddddddddd...',
    's.s.............',
  ]);

  const lizard = (slug, col, o = {}) =>
    sp(slug, 28, o.h || 11, (c) => {
      const D = dark(col),
        P = o.belly || lite(col),
        g = o.h ? o.h - 11 : 0;
      for (const [x, d] of [[13, -1], [20, 1]]) {
        c.line(x, 6 + g, x + d * 2, 8 + g, D); // the far legs
        c.row(9 + g, x + d * 2, x + d * 3, D);
      }
      if (o.curl) body(c, [[5, 2, 0.5], [2, 3, 0.7], [1, 6, 0.9], [4, 8 + g - 1, 1.1], [10, 7 + g, 1.5], [16, 6 + g, 2.2], [21, 6 + g, 2], [24, 5 + g, 1.6]], col);
      else body(c, [[1, 8, 0.4], [6, 8, 0.8], [11, 7, 1.5], [16, 6, 2.1], [21, 6, 1.9], [24, 5, 1.6]], col);
      c.rect(23, 4 + g, 26, 6 + g, col); // the head
      c.row(3 + g, 23, 25, col);
      under(c, 1, P, col, 8, 26);
      for (const [x, d] of [[11, -1], [18, 1]]) {
        c.line(x, 7 + g, x + d * 2, 9 + g, col); // the near legs, splayed
        c.row(9 + g, x + d * 2 - 1, x + d * 2 + 1, o.toe || col);
      }
      c.set(25, 4 + g, o.eye || YEL);
      if (o.big) c.set(25, 3 + g, K);
      c.set(26, 6 + g, D);
      dots(c, o.marks || [[8, 7], [11, 6], [14, 5], [17, 5], [20, 5]], o.mark || D, col);
    });
  lizard('lizard', hex('#55803c'), { belly: hex('#b7b06a') });
  lizard('gecko', hex('#c0762c'), {
    h: 13,
    curl: true,
    belly: hex('#e0c890'),
    toe: hex('#e0c890'),
    big: true,
    mark: WHITE,
    marks: [[10, 8], [13, 7], [16, 7], [19, 7], [22, 6], [3, 8], [1, 5]],
  });

  sp('chameleon', 30, 22, (c) => {
    const G = hex('#5a8a3c'),
      D = dark(G),
      L = hex('#8ab04a'),
      BR = hex('#6b4630');
    c.rect(1, 17, 28, 18, BR); // the branch
    c.row(17, 1, 28, hex('#8c6240'));
    c.line(22, 18, 27, 20, BR);
    c.poly([[27, 20], [29, 19], [28, 21]], hex('#4f6b3c'));
    c.poly([[3, 16], [1, 14], [4, 14]], hex('#4f6b3c'));
    // the tail, rolled up
    c.oval(2, 8, 9, 15, G);
    c.oval(4, 10, 7, 13, D);
    c.set(5, 11, G);
    c.set(6, 12, G);
    c.oval(7, 4, 21, 14, G); // the humped body
    c.poly([[18, 6], [20, 1], [26, 5], [27, 9], [20, 12]], G); // the head and its helmet
    c.rect(25, 8, 28, 10, G);
    c.row(10, 23, 28, vd(G)); // the mouth
    c.oval(21, 5, 25, 9, L); // the turning eye
    c.set(23, 7, K);
    c.set(24, 6, D);
    over(c, 1, D, G, 8, 20); // a ridge down the back
    for (const x of [10, 13, 16]) c.line(x, 6, x + 1, 12, L); // bands
    dots(c, [[9, 9], [12, 11], [15, 9], [18, 11]], hex('#c9b04a'), G);
    c.rect(10, 13, 11, 17, D); // the legs, gripping
    c.rect(16, 13, 17, 17, G);
    c.pts([[9, 17], [12, 17], [15, 17], [18, 17], [10, 18], [17, 18]], D);
  }, { rim: false });

  sp('cobra', 20, 28, (c) => {
    const B = hex('#8a6a3a'),
      D = dark(B),
      P = hex('#d8c89a'),
      PD = hex('#b0a070');
    c.oval(1, 19, 18, 26, B); // the coils
    c.oval(3, 16, 16, 22, B);
    c.row(22, 3, 16, D);
    c.row(23, 5, 14, D);
    c.pts([[2, 22], [17, 22], [1, 23], [18, 23]], D);
    c.line(16, 25, 19, 23, B); // the tip of the tail
    c.rect(8, 12, 11, 18, B); // the neck
    c.oval(3, 3, 16, 14, B); // the hood, spread
    c.oval(6, 0, 13, 7, B); // the head
    c.rect(8, 8, 11, 18, P); // the belly plates
    c.oval(6, 7, 13, 13, P);
    for (let y = 8; y <= 18; y += 2) c.row(y, 6, 13, PD);
    for (let y = 8; y <= 18; y++) for (let x = 5; x <= 14; x++) if (c.get(x, y) === PD && (x < 8 || x > 11) && y > 13) c.set(x, y, B);
    swap(c, 3, 3, 16, 18, PD, PD);
    c.pts([[4, 7], [15, 7], [4, 10], [15, 10]], D); // marks on the hood
    c.pts([[7, 3], [12, 3]], YEL);
    c.pts([[7, 4], [12, 4]], K);
    c.row(6, 8, 11, vd(B));
    c.col(9, 7, 9, C.red); // the tongue
    c.pts([[8, 10], [10, 10]], C.red);
    dots(c, [[5, 20], [9, 21], [13, 20], [7, 25], [12, 25], [4, 24], [15, 24]], D, B);
    dots(c, [[7, 1], [5, 5], [4, 18]], lite(B), B);
  });

  /* ================= THE GREAT LIZARDS OF OLD ================= */
  const BELLY = hex('#b7b06a'),
    BONE = C.bone;
  sp('t-rex', 66, 48, (c) => {
    const G = hex('#5a7a40'),
      D = dark(G),
      V = vd(G);
    body(c, [[2, 21, 0.8], [12, 22, 3], [22, 23, 6], [32, 23, 8.5], [40, 20, 7.5], [45, 15, 5.5]], G);
    under(c, (x) => (x < 14 ? 1 : x < 24 ? 2 : 4), BELLY, G, 6, 47);
    for (let x = 20; x <= 46; x += 3) for (let y = 20; y < 34; y++) if (c.get(x, y) === BELLY && c.get(x, y - 1) === BELLY) c.set(x, y, dark(BELLY));
    // the head
    c.oval(42, 3, 58, 14, G);
    c.rect(50, 6, 62, 12, G);
    c.row(5, 52, 60, G);
    c.poly([[44, 13], [61, 14], [60, 17], [47, 19]], G);
    c.line(47, 13, 62, 13, K);
    for (let x = 49; x <= 61; x += 2) c.set(x, 13, WHITE);
    for (let x = 50; x <= 60; x += 2) c.set(x, 14, WHITE);
    c.row(18, 48, 58, D);
    c.rect(48, 7, 49, 8, YEL);
    c.set(49, 8, K);
    c.line(46, 5, 51, 6, V); // the brow
    c.set(60, 7, V);
    c.pts([[52, 4], [56, 5]], lite(G));
    // the small arms
    c.line(43, 25, 47, 28, D);
    c.line(43, 26, 47, 29, G);
    c.pts([[48, 30], [49, 28]], BONE);
    // the near leg
    c.oval(24, 22, 37, 37, G);
    c.poly([[27, 35], [34, 35], [32, 43], [28, 43]], G);
    c.rect(28, 43, 37, 45, G);
    c.pts([[34, 45], [36, 45], [38, 45]], BONE);
    c.pts([[25, 27], [26, 24], [29, 22], [33, 22], [36, 25]], D);
    back(c, (t) => {
      t.oval(33, 26, 44, 37, D);
      t.poly([[37, 35], [43, 35], [42, 43], [38, 43]], D);
      t.rect(38, 43, 46, 45, D);
      t.pts([[43, 45], [45, 45]], vd(BONE));
    });
    fleck(c, 6, 14, 46, 26, G, D, 8, 3);
    for (const [x, y] of [[14, 20], [19, 18], [24, 16], [29, 15], [34, 14], [39, 13]]) dots(c, [[x, y], [x + 1, y + 1], [x + 1, y + 2]], V, G);
  }, { deep: true });

  sp('triceratops', 64, 36, (c) => {
    const T = hex('#5a8482'),
      D = dark(T),
      V = vd(T),
      P = hex('#a8b49a');
    body(c, [[2, 26, 0.8], [8, 22, 2.5], [16, 18, 7], [28, 17, 9.5], [38, 19, 8]], T);
    under(c, (x) => (x < 12 ? 1 : 3), P, T, 6, 44);
    c.rect(12, 24, 18, 33, T); // the near legs
    c.rect(33, 24, 39, 33, T);
    c.pts([[13, 33], [15, 33], [17, 33], [34, 33], [36, 33], [38, 33]], BONE);
    back(c, (t) => {
      t.rect(20, 25, 25, 33, D);
      t.rect(27, 25, 32, 33, D);
    });
    // the frill
    c.oval(35, 2, 49, 22, T);
    c.oval(38, 5, 46, 18, D);
    c.col(42, 5, 18, T);
    for (const [x, y] of [[36, 6], [35, 10], [35, 14], [37, 18], [39, 3], [43, 2], [47, 4]]) c.set(x, y, BONE);
    // the face
    c.poly([[44, 11], [56, 15], [60, 20], [58, 25], [48, 25], [43, 20]], T);
    c.poly([[58, 20], [62, 24], [58, 26]], hex('#8a7a52')); // the beak
    c.line(52, 24, 59, 24, V);
    c.line(48, 12, 56, 4, BONE); // the brow horns
    c.line(49, 12, 57, 4, BONE);
    c.line(49, 13, 55, 7, dark(BONE));
    c.line(57, 16, 59, 11, BONE); // the nose horn
    c.line(56, 16, 58, 12, dark(BONE));
    c.set(51, 17, K);
    c.set(51, 16, lite(T));
    c.set(59, 20, V);
    fleck(c, 8, 10, 40, 22, T, D, 9, 5);
    dots(c, [[20, 12], [26, 10], [32, 11]], lite(T), T);
  }, { deep: true });

  sp('stegosaurus', 66, 40, (c) => {
    const G = hex('#5a7a40'),
      D = dark(G),
      O = hex('#b3692c');
    body(c, [[2, 27, 0.6], [10, 25, 2.5], [20, 20, 7], [32, 18, 9.5], [42, 21, 7], [50, 28, 3.5], [56, 31, 2.4]], G);
    c.rect(55, 29, 61, 32, G); // a small head, held low
    c.row(33, 56, 60, G);
    c.set(58, 30, K);
    c.row(32, 58, 61, vd(G));
    under(c, (x) => (x < 14 ? 1 : 3), BELLY, G, 8, 54);
    c.rect(19, 26, 25, 37, G); // the legs: the hind ones longer
    c.rect(39, 28, 44, 37, G);
    c.pts([[20, 37], [22, 37], [24, 37], [40, 37], [42, 37], [44, 37]], BONE);
    back(c, (t) => {
      t.rect(27, 28, 32, 37, D);
      t.rect(45, 29, 49, 37, D);
      // the plates along the back, the far row between the near
      for (const [x, s, far] of [[16, 3, 1], [22, 5, 1], [29, 6, 1], [36, 6, 1], [43, 4, 1], [13, 3], [19, 5], [25, 7], [32, 8], [39, 7], [46, 5], [51, 3]]) {
        let y = 0;
        while (y < 40 && !c.get(x, y)) y++;
        t.poly([[x - s / 2 - 1, y + 1], [x, y - s - (far ? 0 : 1)], [x + s / 2 + 1, y + 1]], far ? dark(O) : O);
        if (!far) t.line(x, y - s + 1, x, y, dark(O));
      }
      for (const x of [3, 6]) {
        t.line(x + 1, 25, x - 2, 20, BONE); // the spikes of the tail
        t.line(x + 2, 26, x + 3, 21, dark(BONE));
      }
    });
    fleck(c, 8, 12, 52, 26, G, D, 8, 2);
  }, { deep: true });

  sp('brontosaurus', 94, 58, (c) => {
    const B = hex('#5a6e8e'),
      D = dark(B),
      P = hex('#a8b0b0');
    body(c, [[1, 53, 0.5], [10, 50, 1.6], [22, 42, 4], [34, 35, 10], [46, 33, 12], [58, 35, 10]], B);
    body(c, [[58, 32, 7], [68, 21, 4.6], [75, 11, 3.3], [80, 6, 2.8]], B);
    c.oval(78, 2, 88, 8, B); // the small head
    c.rect(84, 5, 90, 8, B);
    c.row(8, 82, 90, vd(B));
    c.set(84, 4, K);
    c.set(89, 5, vd(B));
    // the pale underside, up the throat
    under(c, (x) => (x < 20 ? 1 : x < 60 ? 4 : 2), P, B, 12, 80);
    c.rect(30, 42, 37, 55, B); // the pillar legs
    c.rect(53, 42, 60, 55, B);
    for (const x of [30, 53]) c.pts([[x + 1, 55], [x + 3, 55], [x + 5, 55], [x + 7, 55]], BONE);
    back(c, (t) => {
      t.rect(39, 44, 45, 55, D);
      t.rect(62, 42, 67, 55, D);
    });
    fleck(c, 12, 20, 78, 40, B, D, 10, 6);
    dots(c, [[40, 23], [48, 22], [56, 25], [66, 19], [73, 9]], lite(B), B);
    for (const [x, y] of [[64, 24], [69, 17], [73, 11]]) dots(c, [[x, y], [x + 1, y + 1]], D, B); // folds of the neck
  }, { deep: true });

  sp('pterodactyl', 56, 32, (c) => {
    const R = hex('#8a5234'),
      M = hex('#b0804e'),
      D = dark(R);
    c.poly([[30, 14], [36, 4], [51, 1], [53, 3], [43, 8], [40, 13], [36, 16]], dark(M)); // the far wing
    c.line(30, 14, 36, 4, D);
    c.line(36, 4, 52, 2, D);
    body(c, [[18, 23, 0.8], [24, 19, 2.2], [29, 16, 3], [33, 13, 2.2]], R);
    c.oval(32, 9, 38, 14, R); // the head
    c.poly([[25, 4], [33, 9], [32, 12]], hex('#a83a2a')); // the crest
    c.poly([[36, 10], [51, 14], [36, 14]], hex('#c9a84a')); // the long beak
    c.line(38, 13, 49, 14, vd(R));
    c.set(36, 11, K);
    // the near wing
    c.poly([[28, 16], [22, 3], [5, 7], [1, 10], [9, 11], [13, 16], [18, 15], [22, 21]], M);
    c.line(22, 3, 9, 11, dark(M));
    c.line(22, 3, 18, 15, dark(M));
    c.line(28, 16, 22, 3, R);
    c.line(27, 16, 21, 3, R);
    c.line(22, 3, 5, 7, R);
    c.line(5, 7, 1, 10, R);
    c.pts([[23, 2], [24, 1]], BONE); // the claws of the hand
    c.line(21, 22, 18, 27, R); // the legs, trailing
    c.line(23, 22, 22, 28, D);
    c.pts([[17, 28], [22, 29], [19, 28]], BONE);
  }, { rim: false });

  sp('raptor', 40, 28, (c) => {
    const O = hex('#b3692c'),
      D = dark(O),
      V = vd(O),
      P = hex('#d8c08a');
    body(c, [[1, 9, 0.5], [10, 11, 1.6], [18, 14, 4], [24, 13, 4.2], [28, 9, 2.6], [30, 5, 2.2]], O);
    under(c, (x) => (x < 14 ? 0 : 2), P, O, 10, 31);
    c.rect(29, 2, 37, 5, O); // the long head
    c.row(1, 30, 34, O);
    c.row(6, 30, 36, O);
    c.row(7, 31, 34, D);
    c.row(5, 32, 37, K);
    c.pts([[33, 5], [35, 5], [37, 5]], WHITE);
    c.set(31, 3, YEL);
    c.row(2, 30, 32, V);
    c.line(26, 15, 29, 18, O); // the arm, the claws
    c.pts([[30, 19], [30, 17]], BONE);
    c.oval(16, 13, 23, 20, O); // the leg
    c.line(20, 20, 18, 23, O);
    c.line(21, 20, 19, 23, O);
    c.line(18, 23, 19, 26, O);
    c.row(26, 19, 23, O);
    c.pts([[24, 26], [22, 24], [22, 25]], BONE); // the raised claw
    back(c, (t) => {
      t.oval(21, 15, 27, 20, D);
      t.line(25, 20, 24, 23, D);
      t.line(24, 23, 25, 26, D);
      t.row(26, 25, 29, D);
    });
    for (const [x, y] of [[6, 10], [10, 10], [14, 11], [18, 11], [22, 10], [26, 9]]) dots(c, [[x, y], [x, y + 1], [x + 1, y + 2]], V, O); // stripes
    c.pts([[29, 2], [28, 4], [27, 6]], V); // a few quills on the neck
  });

  sp('dino-egg', 16, 19, (c) => {
    const E = hex('#d8ceaa'),
      D = hex('#b0a47c'),
      G = hex('#6a7a4a');
    c.oval(2, 1, 13, 17, E);
    c.oval(1, 6, 14, 17, E);
    for (let y = 1; y <= 17; y++) for (let x = 0; x < 16; x++) if (c.get(x, y) && !c.get(x + 2, y)) c.set(x, y, D);
    for (let x = 2; x <= 13; x++) for (let y = 17; y > 13; y--) if (c.get(x, y) && !c.get(x, y + 2)) c.set(x, y, D);
    c.oval(4, 5, 6, 7, G); // the spots
    c.oval(9, 3, 10, 4, G);
    c.oval(9, 9, 11, 11, G);
    c.oval(4, 12, 5, 13, G);
    c.pts([[7, 15], [12, 13], [3, 9], [7, 10]], G);
    c.pts([[4, 3], [5, 2], [3, 5]], hex('#f0ead2'));
  }, { rim: false });

  sp('baby-dino', 20, 22, (c) => {
    const E = hex('#d8ceaa'),
      D = hex('#b0a47c'),
      G = hex('#6a9a4a'),
      GD = dark(G);
    c.oval(4, 2, 15, 12, G); // the head
    c.rect(6, 12, 13, 15, G);
    c.rect(4, 8, 15, 10, G);
    c.rect(5, 5, 7, 7, EYE); // large eyes
    c.rect(12, 5, 14, 7, EYE);
    c.rect(6, 6, 7, 7, K);
    c.rect(12, 6, 13, 7, K);
    c.pts([[9, 9], [10, 9]], GD);
    c.row(11, 7, 12, vd(G));
    c.pts([[8, 12], [11, 12]], WHITE);
    c.pts([[8, 2], [10, 1], [12, 3]], GD);
    c.poly([[8, 0], [12, 0], [13, 2], [7, 2]], E); // a piece of shell for a cap
    c.set(10, 1, D);
    c.oval(2, 11, 17, 20, E); // the lower shell, broken open
    for (const [x, y] of [[2, 12], [3, 11], [5, 12], [6, 11], [7, 12], [9, 12], [10, 11], [12, 12], [13, 11], [14, 12], [16, 12], [17, 13], [4, 11], [8, 11], [11, 11], [15, 11], [16, 11]]) c.clear(x, y);
    c.rect(6, 12, 13, 13, G);
    c.pts([[5, 13], [4, 14], [14, 13], [15, 14]], G); // the hands on the rim
    c.pts([[4, 15], [15, 15]], GD);
    for (let y = 12; y <= 20; y++) for (let x = 0; x < 20; x++) if (c.get(x, y) === E && (!c.get(x + 2, y) || !c.get(x, y + 2))) c.set(x, y, D);
    c.oval(5, 16, 6, 17, hex('#6a7a4a'));
    c.oval(11, 17, 13, 18, hex('#6a7a4a'));
    c.line(8, 14, 9, 17, D); // a crack
    c.line(9, 17, 8, 19, D);
  }, { rim: false });

  /* ---------- a four-legged beast, side on, facing right: the same lay-out as the horses of the animals ---------- */
  function quad(slug, o) {
    const tl = o.tl == null ? 2 : o.tl,
      up = o.up || 0,
      L = o.len,
      D = o.depth,
      LL = o.leg,
      w = 1 + tl + L + (o.front || 0) + 1,
      h = 1 + up + D + LL + 1;
    S[slug] = {
      w,
      h,
      draw(c) {
        prep(c);
        const x0 = 1 + tl,
          x1 = x0 + L - 1,
          yb = 1 + up,
          y1 = yb + D - 1,
          G = y1 + LL,
          col = o.col,
          far = o.far || dark(col),
          lw = o.lw || 2,
          hq = o.hq || Math.round(L * 0.42),
          ch = o.ch || Math.round(L * 0.42),
          cr = o.croup || 0,
          wi = o.wither || 0,
          tuck = o.tuck || 0,
          bris = o.brisket || 0,
          legc = o.legc || col,
          foot = o.foot || dark(legc),
          lo = o.thin ? Math.max(1, lw - 1) : lw,
          hock = o.hock == null ? 1 : o.hock,
          knee = G - Math.round(LL * (o.kn == null ? 0.5 : o.kn)),
          fx = x1 - (o.fx == null ? 1 : o.fx) - lw + 1,
          rx = x0 + (o.rx == null ? 1 : o.rx),
          ax = x1 + (o.hx || 0),
          ay = yb + (o.hy || 0);
        const g = { c, x0, x1, yb, y1, G, col, far, lw, ax, ay, fx, rx, knee };
        const front = (x, cl, ft) => {
          c.rect(x, y1 - 2, x + lw - 1, knee, cl);
          c.rect(x + lw - lo, knee, x + lw - 1, G, o.sock ? (cl === legc ? o.sock : dark(o.sock)) : cl);
          c.row(G, x + lw - lo, x + lw - 1 + (o.paw ? 1 : 0), ft);
        };
        const rear = (x, cl, ft) => {
          c.poly(
            [
              [x + hock, y1 - 3],
              [x + hock + lw + (o.thigh == null ? 1 : o.thigh), y1 - 3],
              [x + lo - 1, knee],
              [x, knee],
            ],
            cl,
          );
          c.rect(x, knee, x + lo - 1, G, o.sock ? (cl === legc ? o.sock : dark(o.sock)) : cl);
          c.row(G, x, x + lo - 1 + (o.paw ? 1 : 0), ft);
        };
        if (LL > 0) {
          front(fx - (o.fgap == null ? lw + 1 : o.fgap), dark(legc), vd(legc));
          rear(rx + (o.rgap == null ? lw + 1 : o.rgap), dark(legc), vd(legc));
        }
        if (o.tail) o.tail(g);
        c.oval(x0, yb + cr, x0 + hq - 1, y1 - tuck, col);
        c.oval(x1 - ch + 1, yb + wi, x1, y1 + bris, col);
        c.poly(
          [
            [x0 + (hq >> 1), yb + cr],
            [x1 - (ch >> 1), yb + wi],
            [x1 - (ch >> 1), y1 + bris],
            [x0 + (hq >> 1), y1 - tuck],
          ],
          col,
        );
        if (o.sag) c.oval(x0 + (hq >> 1) - 1, y1 - 4, x1 - (ch >> 1) + 1, y1 + o.sag, col);
        if (o.belly) for (let x = x0 + 2; x <= x1 - 1; x++) for (let y = y1 + bris + (o.sag || 0); y > yb + D * 0.6; y--) if (c.get(x, y) === col && !c.get(x, y + 1)) c.set(x, y, o.belly);
        if (LL > 0) {
          front(fx, legc, foot);
          rear(rx, legc, foot);
        }
        const nt = o.nt == null ? 3 : o.nt,
          nth = o.nth == null ? 4 : o.nth;
        c.poly(
          [
            [x1 - (o.nb == null ? ch >> 1 : o.nb), yb + wi],
            [ax, ay],
            [ax + nt, ay + nth],
            [x1, yb + wi + (o.nd == null ? Math.round(D * 0.6) : o.nd)],
          ],
          o.neckc || col,
        );
        if (o.marks) o.marks(g);
        if (o.head) put(c, ax + (o.hax || 0), ay + (o.hay || 0), o.head, o.pal || coat(col));
        rim(c, D >= 9);
        if (o.after) o.after(g);
      },
    };
  }

  /* ================= VISITORS FROM THE STARS ================= */
  sp('alien-green', 18, 28, (c) => {
    const G = hex('#6a9a4a'),
      D = dark(G),
      PU = hex('#5d4274'),
      PD = dark(PU);
    c.line(6, 4, 4, 1, D); // the feelers
    c.line(11, 4, 13, 1, D);
    c.rect(3, 0, 4, 1, hex('#c9b04a'));
    c.rect(13, 0, 14, 1, hex('#c9b04a'));
    c.oval(2, 3, 15, 13, G); // a large head
    c.row(13, 6, 11, G);
    c.poly([[4, 6], [7, 7], [7, 10], [5, 10], [3, 8]], K); // slanted black eyes
    c.poly([[13, 6], [10, 7], [10, 10], [12, 10], [14, 8]], K);
    c.pts([[5, 7], [12, 7]], hex('#8fa6bb'));
    c.row(12, 8, 9, vd(G));
    c.pts([[1, 8], [16, 8]], G); // ears
    c.rect(8, 14, 9, 14, D);
    c.rect(5, 15, 12, 21, PU); // a little suit
    c.rect(3, 15, 4, 20, PU);
    c.rect(13, 15, 14, 20, PD);
    c.row(15, 6, 11, hex('#c9b04a'));
    c.set(8, 18, hex('#c9b04a'));
    c.col(12, 16, 21, PD);
    c.rect(3, 21, 4, 22, G); // the hands
    c.rect(13, 21, 14, 22, D);
    c.rect(5, 22, 7, 25, PU);
    c.rect(10, 22, 12, 25, PD);
    c.rect(4, 26, 7, 26, HOOF);
    c.rect(10, 26, 13, 26, HOOF);
    c.pts([[5, 4], [4, 6]], lite(G));
    c.pts([[14, 10], [13, 12], [12, 13]], D);
  }, { rim: false });

  sp('alien-grey', 18, 34, (c) => {
    const G = hex('#9a9aa2'),
      D = dark(G),
      L = lite(G);
    c.oval(2, 1, 15, 11, G); // the great skull
    c.poly([[3, 8], [14, 8], [11, 15], [6, 15]], G);
    c.poly([[4, 7], [7, 8], [7, 10], [6, 11], [4, 9]], K); // the eyes
    c.poly([[13, 7], [10, 8], [10, 10], [11, 11], [13, 9]], K);
    c.pts([[5, 8], [12, 8]], hex('#5d7f8c'));
    c.pts([[8, 13], [9, 13]], vd(G)); // two slits for a nose
    c.row(14, 8, 9, D);
    c.rect(8, 16, 9, 17, D); // a thin neck
    c.rect(6, 18, 11, 25, G); // the narrow body
    c.row(18, 5, 12, G);
    c.col(11, 19, 25, D);
    c.pts([[7, 20], [10, 20], [8, 22], [9, 22]], D);
    c.rect(4, 18, 4, 27, G); // long arms
    c.rect(13, 18, 13, 27, D);
    c.col(3, 27, 30, G);
    c.col(14, 27, 30, D);
    c.pts([[2, 31], [4, 31], [3, 32], [13, 31], [15, 31], [14, 32]], G); // long fingers
    c.rect(6, 26, 7, 31, G); // thin legs
    c.rect(10, 26, 11, 31, D);
    c.rect(5, 32, 7, 32, G);
    c.rect(10, 32, 12, 32, D);
    c.pts([[4, 3], [5, 2], [6, 2]], L);
    c.pts([[14, 5], [14, 7], [13, 10]], D);
  }, { rim: false });

  sp('alien-blob', 24, 22, (c) => {
    const P = hex('#6a4a8a'),
      D = dark(P),
      L = hex('#8a6aa8');
    for (const [x, h] of [[7, 3], [12, 5], [17, 3]]) {
      c.col(x, 5 - h, 6, D); // eye stalks
      c.set(x, 4 - h, hex('#c9b04a'));
    }
    c.oval(2, 5, 21, 20, P);
    c.rect(2, 14, 21, 19, P);
    for (const x of [1, 6, 11, 16, 20]) c.oval(x - 1, 17, x + 3, 20, P); // it stands on its own slime
    c.clear(1, 14);
    c.clear(22, 14);
    for (const x of [6, 11, 16]) {
      c.oval(x - 1, 8, x + 2, 11, EYE); // three eyes
      c.rect(x, 9, x + 1, 10, K);
    }
    c.row(14, 7, 16, K); // a wide mouth
    c.pts([[6, 13], [17, 13]], K);
    c.pts([[9, 15], [14, 15]], WHITE);
    c.pts([[4, 8], [5, 7], [3, 11]], L);
    dots(c, [[4, 16], [19, 12], [18, 17], [8, 18], [13, 18], [20, 15]], D, P);
    dots(c, [[3, 13], [10, 6], [15, 6]], L, P);
  });

  sp('alien-one-eye', 18, 28, (c) => {
    const T = hex('#3f8a86'),
      D = dark(T),
      L = lite(T);
    c.line(9, 4, 10, 1, D); // one feeler
    c.rect(10, 0, 11, 1, hex('#c9b04a'));
    c.oval(3, 4, 14, 16, T); // head and body are one
    c.oval(2, 10, 15, 24, T);
    c.oval(5, 6, 12, 13, EYE); // the eye
    c.oval(7, 8, 11, 12, hex('#c9b04a'));
    c.rect(8, 9, 10, 11, K);
    c.set(8, 9, WHITE);
    c.row(5, 6, 11, D);
    c.row(17, 6, 11, K); // the mouth
    c.pts([[7, 18], [10, 18]], WHITE);
    c.rect(0, 14, 1, 19, T); // short arms
    c.rect(16, 14, 17, 19, D);
    c.pts([[0, 20], [1, 21], [17, 20], [16, 21]], T);
    c.rect(4, 24, 6, 25, T);
    c.rect(11, 24, 13, 25, D);
    c.rect(3, 26, 7, 26, D); // the feet
    c.rect(10, 26, 14, 26, D);
    c.oval(6, 20, 11, 23, hex('#7ab0a4')); // a pale belly
    dots(c, [[4, 12], [13, 14], [4, 18], [13, 20]], D, T);
    c.pts([[4, 7], [3, 13]], L);
  }, { rim: false });

  /* ================= CLOCKWORK ================= */
  const ST = hex('#8b8e98'),
    SD = hex('#5c5e6a'),
    SV = hex('#3a3a46'),
    SL = hex('#b4b6bc'),
    LAMP = hex('#d98b2b');
  sp('robot-dog', 30, 22, (c) => {
    c.line(4, 9, 1, 4, SD); // an aerial for a tail
    c.set(1, 3, C.red);
    for (const x of [9, 20]) {
      c.rect(x, 14, x + 1, 19, SV); // the far legs
    }
    c.box(5, 8, 20, 14, ST); // the trunk
    c.row(11, 6, 19, SD);
    c.pts([[7, 9], [18, 9], [7, 13], [18, 13]], SV); // rivets
    c.rect(11, 9, 14, 10, SV); // a hatch
    for (const x of [6, 17]) {
      c.rect(x, 13, x + 2, 16, ST); // the near legs, jointed
      c.set(x + 1, 16, SV);
      c.rect(x, 17, x + 1, 19, ST);
      c.rect(x, 20, x + 3, 20, SV);
    }
    c.rect(9, 20, 12, 20, SV);
    c.rect(20, 20, 23, 20, SV);
    c.rect(19, 6, 21, 8, SD); // the neck
    c.box(20, 1, 27, 7, ST); // the head
    c.rect(26, 5, 28, 7, SD); // the muzzle
    c.row(8, 22, 28, SV);
    c.rect(23, 9, 27, 9, SD);
    c.pts([[24, 8], [26, 8]], WHITE);
    c.rect(24, 3, 25, 4, LAMP); // a lamp for an eye
    c.set(24, 3, hex('#e9c45a'));
    c.rect(20, 0, 21, 3, SD); // the ear
    c.set(28, 5, K);
  }, { rim: false });

  sp('robot-ball', 18, 22, (c) => {
    c.col(8, 0, 3, SD); // the aerial
    c.set(8, 0, C.red);
    c.oval(1, 3, 16, 18, hex('#b8b4a8')); // the ball
    for (let y = 3; y <= 18; y++) for (let x = 1; x <= 16; x++) if (c.get(x, y) && (!c.get(x + 2, y) || !c.get(x, y + 2))) c.set(x, y, hex('#8d8a84'));
    for (let x = 1; x <= 16; x++) for (const y of [12, 13]) if (c.get(x, y)) c.set(x, y, y === 12 ? hex('#a05a2c') : hex('#84482a')); // a band of rust
    c.oval(5, 5, 11, 11, SV); // the one lens
    c.oval(6, 6, 10, 10, hex('#34566b'));
    c.rect(7, 7, 8, 8, hex('#9ebcc2'));
    c.set(9, 9, K);
    c.pts([[3, 13], [8, 13], [13, 13], [5, 16], [11, 16]], SV); // rivets
    c.pts([[4, 5], [3, 7], [5, 4]], hex('#e4dfd0'));
    c.rect(4, 19, 6, 20, SD); // two small feet
    c.rect(11, 19, 13, 20, SV);
    c.row(20, 3, 6, SV);
    c.row(20, 11, 14, SV);
  }, { rim: false });

  sp('robot-tank', 32, 28, (c) => {
    const O = hex('#a8622c'),
      OD = dark(O);
    // the tracks
    c.rect(4, 20, 27, 26, SV);
    c.rect(2, 22, 29, 24, SV);
    c.rect(3, 21, 28, 25, SV);
    for (let x = 3; x <= 28; x += 2) c.pts([[x, 20], [x + 1, 26]], SD);
    for (const x of [5, 11, 17, 23]) {
      c.oval(x, 21, x + 4, 25, SD);
      c.set(x + 2, 23, SL);
    }
    c.box(8, 10, 23, 19, O); // the trunk
    c.rect(11, 12, 20, 16, SV); // a grille
    for (const x of [12, 14, 16, 18]) c.col(x, 13, 15, LAMP);
    c.pts([[9, 11], [22, 11], [9, 18], [22, 18]], OD);
    c.rect(13, 8, 18, 9, SD); // the neck
    c.box(10, 2, 21, 8, ST); // the head
    c.rect(12, 4, 14, 6, hex('#e9c45a'));
    c.rect(17, 4, 19, 6, hex('#e9c45a'));
    c.pts([[13, 5], [18, 5]], K);
    c.col(15, 0, 1, SD);
    c.set(15, 0, C.red);
    for (const s of [0, 1]) {
      const X = (x) => (s ? 31 - x : x);
      c.rect(Math.min(X(5), X(7)), 11, Math.max(X(5), X(7)), 13, s ? SD : ST); // the arms
      c.rect(Math.min(X(3), X(4)), 12, Math.max(X(3), X(4)), 17, s ? SD : ST);
      c.pts([[X(2), 18], [X(2), 19], [X(3), 20], [X(5), 18], [X(5), 19], [X(4), 20]], s ? SV : SD); // the claw
      c.set(X(4), 12, SL);
    }
  }, { rim: false });

  /* ================= BEASTS OF LEGEND ================= */
  const steed = (slug, col, mane, o = {}) =>
    quad(slug, {
      col,
      len: 28,
      depth: 13,
      leg: 15,
      tl: 4,
      up: o.up || 12,
      front: 14,
      hq: 14,
      ch: 13,
      tuck: 1,
      brisket: 1,
      lw: 3,
      thin: true,
      hock: 1,
      thigh: 4,
      kn: 0.5,
      fx: 2,
      rx: 1,
      fgap: 4,
      rgap: 4,
      foot: o.hoof || HOOF,
      hx: 4,
      hy: -10,
      nb: 11,
      nt: 5,
      nth: 8,
      nd: 10,
      pal: coat(col, { m: mane, n: vd(col), e: dark(col) }),
      head: ['.e.........', 'ee.........', 'hhhh.......', 'hhhkhh.....', 'hhhhhhh....', 'hhhhhhhh...', '.hhhdhhhh..', '.hhd.dhhhh.', '..d...hhnh.', '.......dhh.'],
      hay: -2,
      tail(g) {
        const { c, x0, yb } = g;
        c.poly([[x0 + 1, yb + 1], [x0 + 2, yb + 3], [x0 - 1, yb + 15], [x0 - 4, yb + 16], [x0 - 2, yb + 5]], mane);
        if (o.behind) o.behind(g);
      },
      marks(g) {
        const { c, x1, yb, ax, ay } = g;
        c.line(ax - 1, ay - 1, x1 - 11, yb - 1, mane);
        c.line(ax - 1, ay, x1 - 10, yb, mane);
        c.line(ax - 1, ay + 1, x1 - 9, yb + 1, mane);
        c.line(ax, ay - 2, ax + 1, ay - 2, mane);
        if (o.marks) o.marks(g);
      },
      after: o.after,
    });
  steed('unicorn', hex('#d6d2c6'), hex('#b07a8e'), {
    up: 19,
    hoof: hex('#8a7a4a'),
    after({ c, ax, ay }) {
      // the horn, twisted
      c.line(ax + 3, ay - 2, ax + 7, ay - 9, hex('#d8c078'));
      c.line(ax + 4, ay - 2, ax + 7, ay - 8, hex('#d8c078'));
      c.pts([[ax + 4, ay - 3], [ax + 5, ay - 5], [ax + 6, ay - 7]], hex('#9a7a34'));
      c.set(ax + 7, ay - 9, EYE);
    },
  });
  {
    const F = hex('#c4ccd0'),
      FD = hex('#8f9aa6'),
      FV = hex('#66707e');
    const feathers = (c, sx, sy, far) => {
      // a wing raised from the shoulder, swept back
      const P = [[sx, sy], [sx - 3, sy - 10], [sx - 9, sy - 17], [sx - 18, sy - 19], [sx - 24, sy - 16], [sx - 19, sy - 14], [sx - 22, sy - 10], [sx - 16, sy - 9], [sx - 18, sy - 5], [sx - 12, sy - 4], [sx - 12, sy], [sx - 6, sy + 2]];
      c.poly(P, far ? FD : F);
      if (far) return;
      c.line(sx, sy, sx - 3, sy - 10, WHITE);
      c.line(sx - 3, sy - 10, sx - 9, sy - 17, WHITE);
      c.line(sx - 9, sy - 17, sx - 18, sy - 19, WHITE);
      for (const [a, b, d, e] of [[sx - 8, sy - 14, sx - 19, sy - 15], [sx - 5, sy - 10, sx - 20, sy - 11], [sx - 3, sy - 6, sx - 16, sy - 6], [sx - 2, sy - 2, sx - 11, sy - 1]]) c.line(a, b, d, e, FD);
      c.pts([[sx - 24, sy - 16], [sx - 22, sy - 10], [sx - 18, sy - 5], [sx - 12, sy]], FV);
    };
    steed('pegasus', hex('#d6d2c6'), hex('#9aa4b0'), {
      up: 19,
      behind({ c, x1, yb }) {
        feathers(c, x1 - 7, yb + 1, true);
      },
      after({ c, x1, yb }) {
        feathers(c, x1 - 12, yb + 4);
      },
    });
  }

  sp('phoenix', 44, 40, (c) => {
    const R = hex('#a83a2a'),
      O = hex('#d98b2b'),
      Y = hex('#e9c45a'),
      RD = dark(R);
    // the left half; the right is its mirror
    c.poly([[19, 14], [14, 4], [8, 1], [3, 2], [1, 7], [2, 14], [5, 19], [7, 15], [10, 21], [12, 17], [15, 23], [18, 20]], R); // the wing, raised
    c.poly([[18, 15], [13, 6], [8, 4], [5, 5], [4, 9], [6, 13], [8, 11], [11, 15], [13, 13], [16, 18]], O);
    c.poly([[17, 14], [13, 8], [9, 7], [8, 9], [11, 11], [14, 14]], Y);
    c.pts([[5, 19], [10, 21], [15, 23], [2, 14]], RD);
    // the tail: long feathers of flame
    c.poly([[19, 24], [14, 30], [11, 37], [14, 35], [17, 30], [20, 27]], R);
    c.poly([[20, 24], [18, 32], [19, 38], [21, 38], [21, 24]], O);
    c.pts([[11, 38], [12, 36], [19, 38]], Y);
    c.line(16, 29, 13, 34, O);
    c.oval(16, 11, 27, 27, RD);
    c.oval(17, 12, 26, 26, R); // the body
    c.oval(19, 15, 24, 24, O);
    c.oval(20, 18, 23, 23, Y);
    c.oval(17, 5, 26, 14, RD);
    c.oval(18, 6, 25, 13, R); // the head
    c.poly([[20, 6], [18, 1], [21, 4], [21, 6]], O); // the crest
    c.col(21, 2, 5, Y);
    c.mirror();
    c.poly([[21, 1], [22, 1], [22, 6], [21, 6]], Y);
    c.set(21, 0, O);
    c.set(22, 0, O);
    c.pts([[19, 9], [24, 9]], K); // the eyes
    c.pts([[19, 8], [24, 8]], Y);
    c.poly([[21, 10], [22, 10], [22, 13], [21, 13]], hex('#c9a84a')); // the beak
    c.pts([[21, 13], [22, 13]], hex('#8a6a2a'));
    c.pts([[20, 27], [23, 27], [19, 26], [24, 26]], hex('#8a6a2a')); // the claws
    c.pts([[6, 23], [38, 25], [3, 28], [40, 30], [9, 30], [34, 34]], O); // sparks
    c.pts([[31, 30], [8, 26]], Y);
  }, { rim: false });

  sp('sea-serpent', 62, 40, (c) => {
    const G = hex('#3f6a5a'),
      D = dark(G),
      P = hex('#a8b08a'),
      F = hex('#7a9a6a');
    back(c, (t) => {
      for (const [x, y] of [[9, 26], [13, 24], [17, 26], [27, 24], [31, 22], [35, 24], [44, 26], [43, 20], [45, 14]]) t.poly([[x - 2, y + 3], [x - 1, y - 2], [x + 2, y + 3]], F);
    });
    body(c, [[1, 30, 0.6], [3, 35, 1.4]], G); // the tip of the tail, out of the water
    body(c, [[7, 38, 3.5], [10, 29, 4], [14, 27, 4], [18, 30, 4], [20, 38, 3.5]], G); // the humps
    body(c, [[24, 38, 4], [27, 27, 4.5], [31, 25, 4.5], [35, 28, 4.5], [37, 38, 4]], G);
    body(c, [[47, 38, 5], [46, 26, 4.6], [47, 15, 4], [51, 9, 3.6]], G); // the neck
    for (let y = 12; y <= 34; y++)
      for (let x = 61; x > 40; x--)
        if (c.get(x, y)) {
          if (x < 55) {
            c.set(x, y, P); // the pale throat
            c.set(x - 1, y, y % 2 ? P : dark(P));
          }
          break;
        }
    c.oval(48, 3, 58, 11, G); // the head
    c.rect(54, 6, 60, 10, G);
    c.row(11, 52, 58, D);
    c.row(9, 53, 60, K);
    c.pts([[55, 9], [57, 9], [59, 9]], WHITE);
    c.rect(52, 5, 53, 6, YEL);
    c.set(53, 6, K);
    c.set(59, 6, vd(G));
    c.poly([[49, 4], [45, 1], [47, 6]], F); // fins behind the head
    c.poly([[48, 7], [44, 6], [47, 10]], F);
    fleck(c, 4, 12, 56, 34, G, D, 14, 3);
    over(c, 1, lite(G), G, 6, 38);
    dots(c, [[12, 24], [30, 22], [49, 5], [45, 18]], lite(G), G);
    // the water
    for (let x = 0; x < 62; x++) {
      c.col(x, 35 + ((x >> 2) % 2 ? 0 : 1), 38, SEA);
      if (c.get(x, 34) && (x >> 2) % 2 === 0) c.set(x, 35, SEA);
    }
    for (const x of [5, 9, 19, 22, 25, 36, 39, 43, 51, 53]) c.set(x, 35, FOAM);
    for (const x of [2, 13, 29, 33, 57]) c.row(37, x, x + 2, hex('#4a7286'));
    c.pts([[6, 34], [21, 34], [23, 34], [38, 34], [42, 34], [52, 34]], FOAM);
  }, { rim: false });

  sp('swamp-monster', 28, 40, (c) => {
    const G = hex('#4f6b3c'),
      D = hex('#33482c'),
      V = hex('#22301e'),
      L = hex('#7a9050'),
      MUD = hex('#584a31');
    c.rect(8, 28, 12, 37, G); // short legs in the mud
    c.rect(15, 28, 19, 37, D);
    c.rect(6, 36, 12, 38, MUD);
    c.rect(15, 36, 21, 38, dark(MUD));
    c.oval(5, 7, 22, 30, G); // the bulk
    c.oval(7, 1, 20, 14, G); // a head with no neck
    body(c, [[5, 12, 3], [2, 20, 2.6], [2, 28, 2.4], [3, 32, 2]], G); // long arms
    body(c, [[22, 12, 3], [25, 20, 2.6], [25, 28, 2.4], [24, 32, 2]], D);
    c.pts([[1, 35], [3, 36], [5, 35], [22, 35], [24, 36], [26, 35], [1, 34], [5, 34], [22, 34], [26, 34]], V); // claws
    for (let y = 8; y <= 30; y++) for (let x = 14; x <= 22; x++) if (c.get(x, y) === G && x > 15 + ((y * 7) % 3)) c.set(x, y, D);
    c.row(6, 8, 19, V); // a heavy brow
    c.rect(9, 7, 11, 8, YEL);
    c.rect(15, 7, 17, 8, YEL);
    c.pts([[10, 8], [16, 8]], K);
    c.row(11, 10, 17, V); // the mouth
    c.pts([[11, 12], [14, 12], [16, 12]], V);
    // weed and slime hanging from it
    for (const [x, y, n] of [[8, 2, 5], [12, 1, 3], [17, 2, 6], [5, 9, 6], [21, 9, 5], [10, 15, 7], [15, 16, 5], [7, 20, 5], [18, 22, 6], [12, 24, 4]]) {
      c.col(x, y, y + n, L);
      c.set(x, y + n + 1, dark(L));
    }
    for (const [x, y, n] of [[1, 22, 4], [4, 24, 5], [23, 23, 5], [26, 21, 4], [3, 14, 3], [24, 14, 3]]) c.col(x, y, y + n, L);
    dots(c, [[9, 18], [13, 20], [16, 26], [8, 26], [11, 4], [15, 4]], V, G);
    c.pts([[9, 3], [8, 5], [6, 11]], L);
  }, { rim: false });

  sp('furry-monster', 26, 28, (c) => {
    const P = hex('#6a4a8a'),
      D = dark(P),
      L = hex('#8a6aa8');
    for (const s of [0, 1]) {
      const X = (x) => (s ? 25 - x : x);
      c.line(X(6), 6, X(3), 3, C.bone); // the horns
      c.line(X(7), 6, X(4), 3, C.bone);
      c.line(X(3), 3, X(4), 0, C.bone);
      c.set(X(4), 1, dark(C.bone));
      c.rect(Math.min(X(6), X(9)), 24, Math.max(X(6), X(9)), 26, s ? vd(P) : D); // the feet
      c.pts([[X(0), 14], [X(0), 17], [X(1), 20], [X(2), 23], [X(1), 11], [X(3), 7], [X(8), 4]], s ? D : P); // tufts
      c.rect(Math.min(X(0), X(2)), 15, Math.max(X(0), X(2)), 16, s ? D : P);
    }
    c.oval(2, 4, 23, 24, P);
    const r = rnd(9);
    for (let y = 5; y <= 23; y++) for (let x = 2; x <= 23; x++) if (c.get(x, y) === P && r() < 0.16) (c.set(x, y, x > 13 ? D : L), c.get(x, y + 1) === P && c.set(x, y + 1, x > 13 ? D : L));
    for (let y = 5; y <= 23; y++) for (let x = 19; x <= 23; x++) if (c.get(x, y) === P) c.set(x, y, D);
    c.oval(8, 7, 17, 15, EYE); // the one eye
    c.oval(10, 9, 15, 14, hex('#c9b04a'));
    c.rect(12, 10, 13, 13, K);
    c.set(11, 9, WHITE);
    c.row(6, 9, 16, D);
    c.row(18, 7, 18, K); // a wide grin
    c.row(19, 8, 17, K);
    c.pts([[6, 17], [19, 17]], K);
    c.pts([[9, 19], [12, 19], [13, 19], [16, 19], [9, 20], [16, 20]], WHITE);
  }, { rim: false });

  sp('baby-dragon', 28, 26, (c) => {
    const G = hex('#5a8a44'),
      D = dark(G),
      V = vd(G),
      M = hex('#8a9a4a');
    c.poly([[10, 13], [3, 4], [1, 9], [3, 11], [2, 15], [6, 15], [9, 17]], M); // a small wing
    c.line(10, 13, 3, 4, D);
    c.line(3, 5, 3, 11, D);
    c.line(5, 8, 6, 15, D);
    body(c, [[9, 21, 2.5], [4, 23, 1.6], [1, 20, 1], [2, 17, 0.6]], G); // the tail
    c.poly([[2, 17], [0, 14], [4, 15]], D);
    c.oval(7, 11, 19, 24, G); // sitting
    c.oval(11, 14, 18, 23, BELLY);
    for (const y of [16, 18, 20, 22]) for (let x = 11; x <= 18; x++) if (c.get(x, y) === BELLY) c.set(x, y, dark(BELLY));
    c.oval(6, 18, 12, 24, G); // the haunch and feet
    c.rect(8, 23, 14, 24, G);
    c.rect(16, 23, 20, 24, D);
    c.pts([[13, 24], [15, 24], [19, 24], [21, 24]], C.bone);
    c.line(17, 16, 20, 18, G); // a small arm
    c.set(21, 19, C.bone);
    c.oval(12, 2, 22, 11, G); // a head too large for it
    c.rect(19, 6, 25, 10, G);
    c.row(5, 20, 24, G);
    c.row(11, 16, 23, D);
    c.rect(17, 4, 19, 6, EYE);
    c.rect(18, 5, 19, 6, K);
    c.row(3, 16, 20, V);
    c.pts([[24, 6], [25, 9], [22, 9]], V);
    c.row(9, 20, 25, V);
    c.set(21, 10, WHITE);
    c.line(13, 3, 10, 0, C.bone); // little horns
    c.line(15, 2, 13, 0, dark(C.bone));
    for (const [x, y] of [[11, 6], [9, 10], [8, 14]]) c.pts([[x, y], [x - 1, y]], D); // the crest
    dots(c, [[14, 5], [15, 8], [9, 14], [8, 20]], D, G);
    dots(c, [[14, 3], [9, 12]], lite(G), G);
    c.pts([[27, 5], [27, 3], [26, 2]], hex('#8d8a84')); // a wisp of smoke
  });

  return S;
};
