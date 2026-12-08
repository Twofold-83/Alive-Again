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
  /** A sprite wholly in text: its canvas is as big as the rows need, a pixel free all round. */
  const T = (slug, pal, rows) => {
    S[slug] = { w: Math.max(...rows.map((r) => r.length)) + 2, h: rows.length + 2, shade: false, draw: (c) => put(c, 1, 1, rows, pal) };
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

  T('shrimp', coat(hex('#c98a80'), { a: hex('#8a4a44'), f: hex('#a05a52'), t: hex('#b0665c') }), [
    '.............a..',
    '...llll.....a...',
    '..lhhdhll..a..a.',
    '.lhdhhdhhlla.a..',
    '.hdhhhdhhkhaa...',
    'lhd..dhhhhhh....',
    'hhd...f.f.fd....',
    'hhd.............',
    '.hhd............',
    '..thtt..........',
    '.tt.tt..........',
  ]);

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
  T('ant', coat(hex('#6b2a24'), { a: hex('#3a1a18') }), [
    '.........a.a',
    '.lhh.....a..',
    'lhhhh.lh.lh.',
    'hhhhhdhhdhkh',
    'dhhhd.dd.hh.',
    '.a..a.a.a...',
    'a...a..a.a..',
  ]);
  T('caterpillar', coat(hex('#5a8a3c'), { a: hex('#2e4424'), f: hex('#2e4424'), s: hex('#c9b04a') }), [
    '..............a.a',
    '.....lll......a..',
    '.ll.lhshl.ll.lhh.',
    'lhslhd.hdlhslhhkh',
    'hhdhhd.hhdhdhhhhh',
    'f.f.f...f.f.f.d..',
  ]);
  T('dragonfly', coat(hex('#3f7a86'), { w: hex('#a9cdd6'), W: hex('#7fa2ac'), e: hex('#8f1d1d') }), [
    '...ww......www....',
    '....wWw...wWw.....',
    '.....wWw.wWw......',
    '......wwWww.......',
    'dhdhdhdhlhhhee....',
    '........dhhdee....',
    '.........D.D......',
  ]);
  T('grasshopper', coat(hex('#5a8a3c'), { a: hex('#2e4424') }), [
    '............a..',
    '....d........a.',
    '...dh.....lll..',
    '..dh.llllhhhkh.',
    '.dhhhhhhhhhhhh.',
    '.d.hhhddhh.d...',
    'a...a...a..a...',
    'a..a....a...a..',
  ]);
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
  T('fly', coat(hex('#3a3a46'), { w: hex('#a9cdd6'), W: hex('#7fa2ac'), r: hex('#a83a2a') }), [
    '...ww.....',
    '..wWww....',
    '..wwWwlh..',
    '.lhhhhhrr.',
    'hhhhhhhrr.',
    '.D.D.D.h..',
    '.D..D.D...',
  ]);
  T('mosquito', coat(hex('#4a4652'), { w: hex('#a9cdd6'), W: hex('#7fa2ac'), p: hex('#8f1d1d') }), [
    '...ww.........',
    '..wWww........',
    '...wwWlh......',
    '.lhhhhhhkh....',
    'h....hhd.hpp..',
    '....D.D.D..pp.',
    '...D..D..D...p',
    '..D...D...D...',
    '..D..D....D...',
  ]);
  T('firefly', coat(hex('#3a3440'), { g: hex('#a8a04a'), G: hex('#f0e88a'), w: hex('#a9cdd6'), r: hex('#a83a2a') }), [
    '.g.........',
    'gGg...ww...',
    'GGGg.wwww..',
    'GGGhhhhhlk.',
    'gGghhhhhrh.',
    '.g..D.D.D..',
  ]);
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

  return S;
};
