/*
 * Pets, farm animals, beasts of far countries and birds of the first library, drawn afresh at paper-doll scale
 * (see lo.js and kit.js). Plain nature, side on and facing right (a few sit and look at us), standing on the
 * bottom edge. Each picture is laid out by hand from ovals, tapering tubes and single pixels.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd, canvas }) => {
  const S = {};
  const prep = (c) => {
    c.pts = (list, col) => {
      for (const [x, y] of list) c.set(x, y, col);
    };
    return c;
  };
  const sp = (slug, w, h, draw, more) => (S[slug] = { w, h, shade: false, draw: (c) => draw(prep(c)), ...more });
  const vd = (col) => mix(col, 0.42);
  const EYE = hex('#e8e2c0'),
    YEL = hex('#d9c04a'),
    PINK = hex('#c48a8a'),
    HOOF = hex('#2a2428');

  /** Light on the top edge and shadow on the under edge of everything painted in exactly this colour. */
  function rim(c, col, hi, lo, deep = 1) {
    const todo = [];
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        if (c.get(x, y) !== col) continue;
        if (!c.get(x, y - 1)) todo.push([x, y, hi]);
        else if (!c.get(x, y + 1) || (deep > 1 && !c.get(x, y + 2))) todo.push([x, y, lo]);
      }
    for (const [x, y, t] of todo) if (t) c.set(x, y, t);
  }
  /** Repaint one colour inside a box (to put a belly or a saddle of another tone on a body). */
  function swap(c, x0, y0, x1, y1, from, to) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) === from) c.set(x, y, to);
  }
  /** Paint only where something of the given colours is already drawn. */
  function over(c, list, col, on) {
    for (const [x, y] of list) {
      const p = c.get(x, y);
      if (p && (!on || on.includes(p))) c.set(x, y, col);
    }
  }
  const lineOver = (c, x0, y0, x1, y1, col, on) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1,
      l = [];
    for (let i = 0; i <= n; i++) l.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
    over(c, l, col, on);
  };

  /* ---------- a thick line that tapers: necks, tails, trunks ---------- */
  function tube(c, pts, r0, r1, col, under) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d);
      total += d;
    }
    const pass = (colr, ox, oy, shrink) => {
      let run = 0;
      for (let i = 1; i < pts.length; i++) {
        const n = Math.ceil(segs[i - 1] * 2) || 1;
        for (let k = 0; k <= n; k++) {
          const t = (run + (segs[i - 1] * k) / n) / total,
            r = Math.max(0.5, r0 + (r1 - r0) * t - shrink),
            x = pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * k) / n + ox,
            y = pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * k) / n + oy;
          for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++)
            for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r) c.set(xx, yy, colr);
        }
        run += segs[i - 1];
      }
    };
    if (under !== false) pass(under || col, 0, 0, 0);
    else pass(col, 0, 0, 0);
  }
  const curve = (pts, n = 8) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)],
        p1 = pts[i],
        p2 = pts[i + 1],
        p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n,
          f = (a, b, d, e) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (-a + 3 * b - 3 * d + e) * t * t * t);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  /** A straight leg with a foot of another tone; `toe` lets the foot stick out to the right. */
  function leg(c, x, y0, y1, w, col, foot, toe = 0, fh = 1) {
    c.rect(x, y0, x + w - 1, y1, col);
    if (foot) c.rect(x, y1 - fh + 1, x + w - 1 + toe, y1, foot);
  }

  /* ---------- pets ---------- */
  sp('kitten', 14, 13, (c) => {
    const G = hex('#8a8790'),
      L = hex('#aaa7ae'),
      D = hex('#5f5c68');
    tube(c, [[9, 11], [12, 10], [12, 7]], 1, 0.6, D); // the tail, round its side
    c.oval(2, 6, 9, 12, G); // sitting
    c.poly([[1, 4], [1, 0], [4, 2]], G);
    c.poly([[10, 4], [10, 0], [7, 2]], G);
    c.pts([[2, 2], [9, 2]], PINK);
    c.oval(1, 2, 10, 8, G);
    c.row(2, 4, 7, L);
    c.pts([[2, 3], [3, 3], [1, 4]], L);
    c.pts([[3, 5], [8, 5]], hex('#b7c46a'));
    c.pts([[3, 6], [8, 6]], K);
    c.pts([[5, 6], [6, 6]], PINK);
    c.pts([[5, 7], [6, 7]], C.white);
    c.rect(5, 9, 6, 10, C.white); // the bib
    c.pts([[3, 12], [4, 12], [7, 12], [8, 12]], C.white);
    c.pts([[5, 12], [6, 12], [9, 9], [9, 10], [2, 10]], D);
    c.pts([[5, 3], [6, 3], [4, 3], [7, 3]], D); // the tabby mark
    c.pts([[4, 3], [7, 3]], G);
  });

  sp('cat-sleeping', 20, 10, (c) => {
    const O = hex('#b8703a'),
      L = hex('#d8a05c'),
      D = hex('#8a4c26'),
      W = hex('#e0cfae');
    c.oval(5, 1, 18, 9, O); // curled into a loaf
    for (const x of [11, 14, 16]) c.line(x, 1, x + 1, 3, D); // the stripes of its back
    rim(c, O, L, D);
    c.poly([[1, 5], [1, 2], [4, 4]], L); // the head, laid on its paws
    c.poly([[9, 5], [9, 2], [6, 4]], L);
    c.oval(1, 4, 9, 9, L);
    c.pts([[2, 4], [8, 4]], PINK);
    c.pts([[5, 4], [5, 5]], D);
    c.pts([[2, 7], [3, 7], [7, 7], [8, 7]], vd(O)); // eyes shut
    c.set(5, 8, PINK);
    c.pts([[4, 9], [5, 9], [6, 9]], W);
    c.col(10, 5, 8, D); // the shadow behind the head
    c.row(9, 10, 16, D); // the tail wrapped round
    c.row(8, 14, 17, D);
    c.pts([[10, 9], [9, 9]], W);
  });

  sp('puppy', 14, 14, (c) => {
    const B = hex('#a47443'),
      L = hex('#c4955c'),
      D = hex('#6e4526'),
      W = hex('#e0d2b4');
    tube(c, [[10, 11], [12, 10], [13, 8]], 0.8, 0.5, B);
    c.oval(3, 7, 10, 13, B);
    c.rect(5, 9, 8, 13, W); // chest and forelegs
    c.col(6, 11, 13, hex('#b9aa8c'));
    c.pts([[3, 13], [4, 13], [9, 13], [10, 13]], L);
    c.oval(2, 1, 11, 8, B);
    c.row(1, 4, 9, L);
    c.rect(1, 2, 2, 7, D); // the ears hang
    c.rect(11, 2, 12, 7, D);
    c.pts([[1, 2], [12, 2], [1, 7], [12, 7]], null);
    c.clear(1, 2), c.clear(12, 2);
    c.oval(4, 4, 9, 8, W);
    c.rect(6, 1, 7, 4, W); // the blaze
    c.pts([[4, 3], [9, 3]], K);
    c.rect(6, 5, 7, 5, K);
    c.pts([[6, 7], [7, 7], [6, 8]], hex('#b3545c')); // the tongue out
    c.pts([[5, 7], [8, 7]], D);
  });

  sp('dachshund', 28, 11, (c) => {
    const B = hex('#8a4a2a'),
      L = hex('#aa6438'),
      D = hex('#5e2f1c'),
      T = hex('#b98952');
    leg(c, 8, 7, 10, 2, D, vd(B));
    leg(c, 17, 7, 10, 2, D, vd(B));
    tube(c, [[4, 4], [2, 3], [1, 1]], 0.8, 0.5, B);
    c.rect(4, 3, 21, 7, B); // the long back
    c.clear(4, 3), c.clear(4, 7);
    c.oval(17, 2, 23, 8, B); // the deep chest
    leg(c, 5, 7, 10, 2, B, T, 1);
    leg(c, 20, 7, 10, 2, B, T, 1);
    c.oval(20, 1, 25, 6, B);
    c.rect(24, 3, 26, 5, B); // the long muzzle
    c.row(5, 23, 26, T);
    c.set(26, 3, K);
    c.set(24, 2, K);
    c.rect(20, 2, 21, 7, D); // the ear
    c.set(20, 2, B);
    rim(c, B, L, D);
    c.row(7, 7, 16, D);
    c.pts([[21, 8], [22, 8]], T);
  });

  sp('bulldog', 20, 16, (c) => {
    const F = hex('#b08a5e'),
      L = hex('#cba878'),
      D = hex('#7c5a3a'),
      W = hex('#ddd3bd'),
      WD = hex('#aba08a');
    c.rect(4, 8, 15, 13, F); // the barrel chest
    c.rect(7, 9, 12, 14, W);
    c.rect(2, 9, 5, 15, F); // bowed forelegs
    c.rect(14, 9, 17, 15, F);
    c.rect(2, 14, 5, 15, W);
    c.rect(14, 14, 17, 15, W);
    c.pts([[3, 15], [15, 15], [16, 15]], WD);
    c.col(5, 10, 13, D);
    c.col(14, 10, 13, D);
    c.rect(8, 13, 11, 15, D); // between the legs
    c.oval(3, 1, 16, 10, F);
    c.rect(2, 1, 4, 2, D); // rose ears
    c.rect(15, 1, 17, 2, D);
    c.row(1, 6, 13, L);
    c.rect(9, 1, 10, 4, W);
    c.oval(5, 5, 14, 11, W); // the jowls
    c.rect(8, 5, 11, 6, K);
    c.pts([[6, 4], [13, 4]], K);
    c.pts([[5, 3], [6, 3], [13, 3], [14, 3]], D); // the frown
    c.row(9, 6, 13, vd(F));
    c.pts([[5, 10], [14, 10], [9, 7], [10, 7], [9, 8], [10, 8]], vd(F));
    c.pts([[7, 8], [12, 8]], C.white); // the under teeth
    c.pts([[6, 11], [13, 11], [7, 11], [12, 11]], WD);
  });

  sp('poodle', 23, 21, (c) => {
    const W = hex('#dcd6c8'),
      L = hex('#f0ece0'),
      D = hex('#a9a296'),
      SK = hex('#c0b6aa');
    const puff = (x0, y0, x1, y1) => c.oval(x0, y0, x1, y1, W);
    c.rect(8, 15, 8, 20, D); // far legs
    c.rect(15, 15, 15, 20, D);
    c.line(5, 10, 3, 6, SK); // the tail and its pompom
    puff(1, 2, 5, 6);
    c.rect(5, 10, 12, 13, SK); // the clipped loins
    puff(10, 7, 18, 15); // the mane
    puff(3, 8, 8, 14); // the hip rosette
    c.rect(5, 14, 6, 20, SK);
    c.rect(13, 15, 14, 20, SK);
    puff(3, 16, 8, 19); // bracelets
    puff(11, 16, 16, 19);
    c.pts([[5, 20], [6, 20], [7, 20], [13, 20], [14, 20], [15, 20]], SK);
    c.rect(14, 5, 16, 8, W);
    c.oval(14, 3, 19, 7, SK); // the head
    c.rect(18, 5, 21, 6, SK);
    c.set(21, 5, K);
    c.set(18, 4, K);
    puff(13, 0, 18, 4); // the topknot
    puff(12, 3, 15, 10); // the ear
    rim(c, W, L, D);
    c.pts([[12, 9], [14, 12], [6, 11], [4, 17], [13, 18], [2, 4], [15, 2], [13, 6]], D);
    c.row(13, 6, 11, D);
  });

  sp('hamster', 11, 9, (c) => {
    const O = hex('#c48444'),
      L = hex('#dba463'),
      W = hex('#e6dcc6');
    c.oval(1, 1, 9, 8, O);
    c.row(1, 3, 7, L);
    c.pts([[1, 1], [2, 1], [8, 1], [9, 1]], O);
    c.pts([[2, 1], [8, 1]], PINK);
    c.oval(1, 4, 9, 8, W); // cheeks full of seed
    c.rect(4, 2, 6, 5, W);
    c.pts([[3, 4], [7, 4]], K);
    c.set(5, 5, PINK);
    c.set(5, 6, dark(W));
    c.pts([[3, 8], [7, 8]], PINK);
    c.pts([[4, 7], [6, 7]], PINK);
  });

  sp('guinea-pig', 15, 9, (c) => {
    const B = hex('#7a5232'),
      L = hex('#9b6d42'),
      D = hex('#55361f'),
      W = hex('#e0d6be');
    c.oval(1, 1, 13, 7, B);
    c.rect(11, 3, 13, 6, B);
    swap(c, 7, 0, 9, 8, B, W); // the white saddle
    swap(c, 12, 4, 14, 8, B, W);
    c.set(11, 3, K);
    c.set(13, 5, PINK);
    c.rect(9, 1, 10, 2, D);
    rim(c, B, L, D);
    rim(c, W, null, dark(W));
    c.pts([[3, 8], [4, 8], [10, 8], [11, 8]], PINK);
    c.pts([[4, 3], [2, 5], [5, 5]], L);
  });

  sp('goldfish-bowl', 16, 16, (c) => {
    const GL = hex('#a9c4c4'),
      WA = hex('#4f7f94'),
      WL = hex('#6b9cae'),
      F = hex('#d9822b');
    c.oval(1, 2, 14, 15, GL);
    c.rect(4, 1, 11, 2, GL); // the lip
    c.row(15, 4, 11, GL);
    for (let y = 5; y <= 14; y++) for (let x = 2; x <= 13; x++) if (c.get(x, y) && c.get(x - 1, y) && c.get(x + 1, y) && c.get(x, y + 1)) c.set(x, y, WA);
    c.row(5, 3, 12, WL);
    c.rect(5, 2, 10, 3, hex('#7fa0a4')); // open at the top
    c.row(4, 4, 11, hex('#c4dada'));
    c.rect(3, 13, 12, 14, hex('#b0a070')); // gravel
    c.pts([[4, 13], [7, 14], [10, 13]], hex('#807450'));
    c.col(11, 8, 12, hex('#4f7a3c')); // a weed
    c.pts([[10, 9], [12, 10], [10, 11]], hex('#4f7a3c'));
    c.oval(5, 8, 9, 10, F); // the fish
    c.pts([[4, 8], [4, 10], [3, 7], [3, 11], [4, 9]], hex('#e9a84a'));
    c.set(8, 8, K);
    c.set(7, 7, hex('#e9a84a'));
    c.pts([[3, 6], [3, 7], [4, 5]], hex('#dfeceb')); // the shine of the glass
    c.pts([[8, 6], [9, 7]], hex('#9fc4cf')); // bubbles
  });

  function macaw(c, P) {
    c.poly([[5, 10], [7, 12], [2, 21], [1, 21]], P.tail); // the long tail down to the ground
    c.line(6, 12, 3, 20, P.tail2);
    c.oval(4, 5, 10, 14, P.body);
    c.oval(6, 1, 11, 7, P.body);
    c.oval(3, 6, 7, 14, P.wing); // the folded wing
    c.rect(4, 7, 6, 8, P.shoulder);
    c.pts([[4, 12], [5, 13], [4, 14], [5, 11]], P.tip);
    c.oval(8, 8, 10, 13, P.belly);
    c.rect(9, 3, 10, 5, P.face); // the bare cheek
    c.set(9, 3, K);
    c.rect(11, 3, 12, 4, P.beak);
    c.set(12, 5, P.beak);
    c.set(11, 5, K);
    c.set(11, 6, K);
    c.row(1, 7, 9, lite(P.body));
    c.pts([[7, 15], [9, 15], [7, 16], [9, 16]], hex('#55505a')); // the grey feet
    c.pts([[8, 16], [10, 16]], hex('#55505a'));
  }
  sp('parrot', 14, 17, (c) => {
    const R = hex('#b3342c');
    macaw(c, { body: R, belly: hex('#c9483a'), wing: hex('#8f2420'), shoulder: hex('#d2b03c'), tip: hex('#34599a'), tail: hex('#8f2420'), tail2: hex('#34599a'), face: hex('#e6dfd0'), beak: hex('#d8cfae') });
    c.shift = 0;
  });

  sp('parrot-blue', 14, 17, (c) => {
    const B = hex('#2f62a8'),
      Y = hex('#d6a92e');
    macaw(c, { body: B, belly: Y, wing: hex('#234a86'), shoulder: hex('#3f7cc4'), tip: hex('#1b3562'), tail: hex('#234a86'), tail2: Y, face: hex('#e6dfd0'), beak: hex('#2a2630') });
    swap(c, 8, 5, 11, 8, B, Y); // the golden throat
    c.set(9, 6, Y);
  });

  sp('hedgehog', 17, 10, (c) => {
    const Q = hex('#5a4634'),
      QL = hex('#b9a37a'),
      QD = hex('#33261c'),
      F = hex('#b79a70');
    c.oval(1, 1, 12, 9, Q); // the coat of spines
    c.poly([[10, 4], [15, 7], [15, 8], [10, 9]], F); // the pointed face
    c.rect(4, 8, 12, 9, F);
    c.set(15, 7, K);
    c.set(12, 6, K);
    c.set(10, 4, hex('#8c7250')); // a small ear
    c.pts([[4, 9], [5, 9], [10, 9], [11, 9]], hex('#8c7250'));
    for (let y = 1; y <= 7; y++) for (let x = 1; x <= 11; x++) if (c.get(x, y) === Q && (x * 2 + y * 3) % 5 === 0) c.set(x, y, QL);
    for (let y = 1; y <= 7; y++) for (let x = 1; x <= 11; x++) if (c.get(x, y) === Q && (x * 2 + y * 3) % 5 === 2) c.set(x, y, QD);
    c.pts([[0, 4], [1, 1], [3, 0], [6, 0], [9, 0], [12, 2], [0, 7]], Q); // spines break the outline
  });

  /* ---------- hoofed beasts share a lay-out: far legs, barrel, near legs, neck and head as tapering tubes ---------- */
  function ung(c, o) {
    const col = o.col,
      far = o.far || dark(col),
      hoof = o.hoof === undefined ? HOOF : o.hoof,
      lw = o.lw || 2,
      bx0 = o.x0,
      bx1 = bx0 + o.L - 1,
      yb = o.yb,
      y1 = yb + o.B - 1,
      yf = y1 + o.ll,
      fh = o.fh || 1;
    const fx = bx1 - lw - (o.fin == null ? 3 : o.fin),
      hx = bx0 + (o.hin == null ? 3 : o.hin),
      gap = o.gap == null ? lw + 1 : o.gap;
    const mid = y1 + Math.floor(o.ll * 0.45);
    leg(c, hx + gap + 1, y1 - 2, yf, lw, far, hoof && vd(far), 0, fh);
    leg(c, fx - gap, y1 - 2, yf, lw, far, hoof && vd(far), 0, fh);
    c.oval(bx0, yb, bx1, y1, col);
    c.oval(bx1 - o.B - 1, yb, bx1, y1 + (o.chest == null ? 1 : o.chest), col);
    c.oval(bx0, yb + (o.rump || 0), bx0 + o.B + 1, y1, col);
    c.rect(bx0 + 4, yb, bx1 - 4, y1 - 1, col);
    c.oval(hx - 2, y1 - 6, hx + lw + 2, y1 + 3, col); // the thigh
    c.rect(hx - 1, y1, hx + lw - 1, mid, col); // down to the hock
    leg(c, hx, mid - 1, yf, lw, col, hoof, 0, fh);
    c.rect(fx, y1 - 2, fx + lw, mid, col);
    leg(c, fx, mid, yf, lw, col, hoof, 0, fh);
    c.set(fx + lw, mid, o.knee || dark(col));
    const sh = [bx1 - 2 + (o.shx || 0), yb + 3 + (o.shy || 0)],
      hd = [sh[0] + o.neck[0], sh[1] + o.neck[1]],
      ms = [hd[0] + o.head[0], hd[1] + o.head[1]];
    tube(c, [sh, hd], o.nr0 || 3, o.nr1 || 2, o.neckc || col);
    tube(c, [hd, ms], o.hr0 || 2.2, o.hr1 || 1.3, o.headc || col);
    return { bx0, bx1, yb, y1, yf, fx, hx, sh, hd, ms, lw };
  }

  /* ---------- the farmyard ---------- */
  sp('rooster', 17, 19, (c) => {
    const W = hex('#dcd6c8'),
      D = hex('#aaa294'),
      T = hex('#2e5644'),
      TL = hex('#4b7a5c'),
      R = hex('#b3342c'),
      Y = hex('#c49a34');
    for (const [a, b, col] of [[[5, 11], [1, 12], T], [[5, 10], [1, 8], TL], [[6, 9], [2, 4], T], [[7, 9], [4, 2], TL], [[7, 9], [6, 3], T]]) {
      tube(c, curve([a, [(a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2 - 2], b]), 0.9, 0.6, col); // the sickle tail
    }
    c.col(8, 14, 18, Y);
    c.col(10, 14, 18, Y);
    c.pts([[9, 18], [11, 18], [7, 18]], Y);
    c.oval(5, 8, 12, 15, W);
    tube(c, [[11, 10], [12, 5]], 2, 1.6, W);
    c.oval(10, 3, 14, 7, W);
    c.oval(6, 10, 10, 14, D); // the wing
    c.row(10, 7, 9, W);
    c.pts([[10, 2], [11, 1], [12, 2], [13, 1], [13, 2], [11, 2], [14, 2]], R); // the comb
    c.pts([[14, 7], [14, 8], [13, 8]], R); // the wattle
    c.rect(15, 5, 15, 5, Y);
    c.set(14, 5, Y);
    c.set(13, 4, K);
    c.pts([[11, 8], [12, 9], [10, 9]], hex('#c9b068')); // the golden hackle
    rim(c, W, hex('#f0ece0'), D);
  });

  sp('turkey', 24, 22, (c) => {
    const B = hex('#5e4028'),
      BD = hex('#3c281a'),
      BL = hex('#8a6038'),
      TIP = hex('#d8ccae'),
      R = hex('#a8342c'),
      H = hex('#7f9aa6');
    c.oval(1, 1, 22, 21, BL); // the fan
    c.clearRect(0, 16, 23, 21);
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1.04 + (0.92 * i) / 10) - Math.PI * 1.0 + Math.PI,
        x = 11.5 + Math.cos(a) * 11,
        y = 12 + Math.sin(a) * 11.5;
      lineOver(c, 11, 12, Math.round(x), Math.round(y), BD);
    }
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 24; x++) {
        if (!c.get(x, y)) continue;
        const d = Math.hypot((x - 11.5) / 11, (y - 12) / 11.5);
        if (d > 0.88) c.set(x, y, TIP);
        else if (d > 0.72 && d < 0.8) c.set(x, y, BD);
      }
    c.col(9, 18, 21, hex('#a07e4c'));
    c.col(14, 18, 21, hex('#a07e4c'));
    c.pts([[8, 21], [10, 21], [13, 21], [15, 21]], hex('#a07e4c'));
    c.oval(6, 9, 17, 19, B); // the body
    c.oval(4, 11, 8, 17, BD); // drooped wings
    c.oval(15, 11, 19, 17, BD);
    c.pts([[5, 16], [6, 17], [17, 17], [18, 16]], TIP);
    for (const [x, y] of [[9, 12], [12, 12], [14, 13], [10, 15], [13, 16], [8, 14]]) c.set(x, y, BL);
    c.rect(11, 5, 12, 10, H); // the bare neck and head
    c.rect(10, 3, 13, 6, H);
    c.pts([[10, 4], [13, 4]], K);
    c.pts([[11, 6], [12, 6]], hex('#c9a94a'));
    c.pts([[12, 7], [12, 8], [12, 9], [11, 8], [11, 9], [11, 10], [12, 10]], R); // snood and wattle
    c.row(3, 11, 12, lite(H));
  });

  sp('donkey', 38, 30, (c) => {
    const G = hex('#7d7a80'),
      L = hex('#9a979c'),
      D = hex('#55525c'),
      W = hex('#d0c8b6');
    tube(c, [[3, 12], [1, 15], [1, 20]], 0.8, 0.8, D); // the tail and its tuft
    c.rect(0, 20, 2, 23, vd(G));
    const g = ung(c, { x0: 3, yb: 10, L: 23, B: 9, ll: 11, col: G, far: D, neck: [5, -7], head: [5, 5], nr0: 3.4, nr1: 2.4, hr0: 2.8, hr1: 1.8 });
    c.poly([[27, 4], [26, 0], [28, 0], [30, 4]], G); // the long ears
    c.poly([[30, 4], [31, 0], [32, 0], [32, 5]], D);
    c.col(27, 1, 3, PINK);
    swap(c, 6, 17, 22, 19, G, W); // pale belly
    rim(c, G, L, D);
    c.oval(33, 9, 36, 13, W); // the mealy muzzle
    c.set(36, 10, K);
    c.row(12, 34, 36, D);
    c.set(32, 6, K);
    c.set(31, 5, W);
    for (let i = 0; i < 4; i++) c.set(24 + i, 9 - i * 2, vd(G)); // a stiff short mane
    for (let i = 0; i < 4; i++) c.set(25 + i, 8 - i * 2, vd(G));
    c.row(10, 6, 22, D); // the dorsal stripe and the cross on the shoulder
    c.col(22, 10, 15, D);
  });

  sp('llama', 30, 38, (c) => {
    const W = hex('#d8c9a0'),
      L = hex('#ece0bc'),
      D = hex('#a8966c'),
      SK = hex('#bba77c');
    c.oval(1, 18, 5, 23, W); // a stub of a tail
    const g = ung(c, { x0: 3, yb: 16, L: 18, B: 10, ll: 12, col: W, far: D, hoof: hex('#4a3c30'), neck: [1, -13], head: [5, 1], nr0: 3.4, nr1: 2.4, hr0: 2.4, hr1: 1.6, shx: -1 });
    for (const [x, y] of [[4, 16], [8, 15], [12, 15], [16, 15], [3, 21], [6, 25], [10, 26], [14, 26], [18, 25], [20, 12], [17, 10], [21, 8]]) c.oval(x, y, x + 3, y + 3, W); // the wool
    swap(c, g.hx, 30, g.hx + 2, 36, W, SK); // clean shanks
    swap(c, g.fx, 30, g.fx + 2, 36, W, SK);
    c.poly([[19, 4], [19, 0], [21, 3]], W); // ears pricked
    c.poly([[22, 4], [23, 0], [24, 4]], D);
    rim(c, W, L, D);
    c.rect(25, 7, 27, 8, SK); // the split lip
    c.set(27, 7, K);
    c.row(9, 25, 27, D);
    c.set(23, 6, K);
    c.pts([[18, 13], [20, 16], [9, 19], [13, 22], [16, 19], [6, 21], [19, 22]], D);
    c.pts([[7, 18], [12, 18], [15, 21], [21, 11]], L);
  });

  sp('bull', 46, 30, (c) => {
    const B = hex('#6a4630'),
      L = hex('#8a6040'),
      D = hex('#472c1e'),
      V = hex('#2e1c14'),
      HN = hex('#d8ceb0');
    tube(c, [[4, 8], [2, 11], [2, 19]], 0.8, 0.8, D);
    c.rect(1, 19, 3, 23, V);
    leg(c, 12, 18, 29, 3, D, V, 0, 2);
    leg(c, 25, 18, 29, 3, D, V, 0, 2);
    c.oval(4, 6, 30, 21, B); // the barrel
    c.oval(18, 2, 35, 23, B); // the hump of the shoulder
    c.oval(3, 6, 14, 20, B);
    c.rect(5, 14, 9, 22, B);
    leg(c, 6, 20, 29, 3, B, HOOF, 0, 2);
    c.rect(28, 18, 32, 23, B);
    leg(c, 29, 20, 29, 3, B, HOOF, 0, 2);
    c.oval(32, 15, 37, 24, B); // the dewlap
    rim(c, B, L, D, 2);
    c.line(20, 7, 22, 19, D);
    c.pts([[24, 9], [27, 12], [29, 16], [25, 15], [12, 12], [16, 15], [10, 9]], D);
    c.pts([[16, 21], [17, 22], [16, 22]], D); // the sheath
    c.pts([[6, 24], [29, 24]], L);
    tube(c, curve([[33, 6], [32, 3], [35, 1]]), 1.1, 0.5, dark(HN)); // the far horn
    c.oval(32, 5, 42, 17, D); // the head held low, darker than the body
    c.rect(38, 12, 44, 19, D);
    c.rect(34, 5, 40, 6, B);
    c.row(5, 35, 40, L);
    c.rect(41, 14, 44, 19, hex('#a08672')); // the muzzle
    c.pts([[43, 15], [44, 15]], K);
    c.row(18, 41, 43, V);
    c.pts([[43, 20], [44, 21], [43, 22], [42, 21]], C.gold); // the ring in its nose
    c.rect(39, 9, 40, 9, C.white);
    c.set(40, 9, hex('#c9483a'));
    c.row(8, 38, 41, V); // the brow
    tube(c, curve([[38, 5], [41, 3], [43, 0]]), 1.2, 0.5, HN); // the near horn
    c.oval(31, 7, 35, 9, B); // the ear
    c.row(7, 32, 34, L);
  });

  sp('goose', 19, 19, (c) => {
    const G = hex('#8a8784'),
      L = hex('#aaa7a2'),
      D = hex('#625f60'),
      W = hex('#dcd6c8'),
      O = hex('#c97a2c');
    c.col(8, 14, 18, O);
    c.col(10, 14, 18, O);
    c.row(18, 8, 12, O);
    c.poly([[5, 8], [1, 7], [3, 11]], D); // the tail
    c.oval(3, 7, 13, 15, G);
    tube(c, curve([[12, 10], [14, 7], [13, 3]]), 1.8, 1.3, G);
    c.oval(12, 1, 15, 4, G);
    c.oval(4, 9, 11, 13, D); // the wing
    c.row(9, 6, 9, G);
    c.pts([[5, 12], [7, 13], [9, 12]], L);
    swap(c, 2, 13, 9, 15, G, W); // white under the tail
    rim(c, G, L, D);
    c.rect(16, 3, 17, 3, O);
    c.set(16, 2, O);
    c.set(14, 2, K);
  });

  sp('swan', 26, 20, (c) => {
    const W = hex('#e4dfd0'),
      L = hex('#f6f3ea'),
      D = hex('#b0aa9c'),
      O = hex('#c9742c');
    c.oval(2, 9, 19, 19, W); // the body afloat
    c.poly([[2, 13], [1, 7], [6, 10]], W); // the tail tipped up
    c.poly([[4, 10], [6, 5], [12, 6], [16, 11]], W); // the wings arched
    tube(c, curve([[17, 13], [21, 10], [20, 5], [17, 3], [18, 1]], 10), 1.7, 1.3, W);
    c.oval(17, 1, 21, 4, W);
    c.clearRect(0, 19, 25, 19);
    rim(c, W, L, D);
    c.rect(22, 3, 24, 3, O);
    c.set(22, 4, O);
    c.rect(21, 2, 22, 2, K); // the black knob
    c.set(20, 2, K);
    c.line(6, 8, 13, 9, D);
    c.line(5, 12, 14, 13, D);
    c.pts([[15, 12], [8, 15], [11, 16], [18, 15]], D);
    c.pts([[0, 18], [1, 18], [21, 18], [22, 18], [23, 18]], hex('#6b9cae')); // a ripple
    c.row(18, 3, 19, D);
  });

  /* ---------- the great cats: one lay-out, five coats ---------- */
  function bigcat(c, o) {
    const col = o.col,
      dk = o.dk,
      L = o.L || 28,
      LL = o.ll || 8,
      x0 = 5,
      yb = o.yb,
      y1 = yb + 9,
      yf = y1 + LL,
      bx1 = x0 + L - 1,
      hy = yb + (o.hy || 0),
      paw = o.paw || dk;
    const tp = o.tail || [[x0 + 1, yb + 3], [x0 - 2, yb + 7], [x0 - 3, yb + 12], [x0 - 1, yb + 15]];
    tube(c, curve(tp), 1.1, 0.8, col);
    leg(c, x0 + 9, y1 - 2, yf, 3, dk, vd(dk), 1);
    leg(c, bx1 - 8, y1 - 2, yf, 3, dk, vd(dk), 1);
    c.oval(x0, yb + 1, bx1, y1, col);
    c.oval(bx1 - 12, yb, bx1 + 1, y1 + 1, col); // the chest
    c.oval(x0 - 1, yb, x0 + 10, y1 + 1, col); // the haunch
    c.oval(x0, yb + 4, x0 + 8, y1 + 3, col);
    c.rect(x0 + 1, y1 + 2, x0 + 3, yf - 3, col); // the hock
    c.rect(x0 + 2, yf - 4, x0 + 4, yf, col);
    c.row(yf, x0 + 2, x0 + 6, paw);
    c.rect(bx1 - 4, y1 - 2, bx1 - 1, yf - 3, col);
    c.rect(bx1 - 3, yf - 3, bx1 - 1, yf, col);
    c.row(yf, bx1 - 3, bx1 + 1, paw);
    if (o.before) o.before({ x0, bx1, yb, y1, yf, hy });
    tube(c, [[bx1 - 2, yb + 4], [bx1 + 3, hy]], 3.6, 3.2, col); // the neck
    c.oval(bx1, hy - 5, bx1 + 8, hy + 4, col); // the head
    c.rect(bx1 + 6, hy - 1, bx1 + 10, hy + 3, col);
    c.clear(bx1 + 10, hy - 1);
    c.oval(bx1 + 1, hy - 6, bx1 + 3, hy - 4, col); // the ear
    return { x0, bx1, yb, y1, yf, hy };
  }
  function catFace(c, g, o) {
    const { bx1, hy } = g;
    c.set(bx1 + 2, hy - 5, o.ear || K);
    c.row(hy + 3, bx1 + 6, bx1 + 9, o.chin);
    c.row(hy + 2, bx1 + 7, bx1 + 10, o.mouth || K);
    c.set(bx1 + 10, hy, o.nose || K);
    c.set(bx1 + 9, hy - 1, o.nose || K);
    c.set(bx1 + 6, hy - 2, o.eye || YEL);
    c.set(bx1 + 5, hy - 2, K);
    c.set(bx1 + 6, hy - 3, o.brow || K);
    if (o.cheek) c.pts([[bx1 + 4, hy + 2], [bx1 + 5, hy + 3], [bx1 + 4, hy + 3], [bx1 + 3, hy + 3]], o.cheek);
  }

  sp('lioness', 45, 24, (c) => {
    const T = hex('#b08a54'),
      L = hex('#caa66c'),
      D = hex('#80603a'),
      W = hex('#dccfae');
    const g = bigcat(c, { col: T, dk: D, yb: 6, ll: 8 });
    c.oval(1, 20, 3, 23, vd(T)); // the dark tuft
    swap(c, 10, 14, 28, 16, T, W);
    rim(c, T, L, D);
    catFace(c, g, { chin: W, cheek: W, mouth: vd(T) });
    c.line(12, 8, 14, 15, D);
    c.line(27, 9, 28, 15, D);
    c.pts([[20, 8], [17, 11], [23, 12]], L);
  });

  sp('lion', 47, 27, (c) => {
    const T = hex('#b08a54'),
      L = hex('#caa66c'),
      D = hex('#80603a'),
      W = hex('#dccfae'),
      M = hex('#6e4424'),
      ML = hex('#8f5e30'),
      MD = hex('#4a2c18');
    const g = bigcat(c, {
      col: T,
      dk: D,
      yb: 9,
      ll: 8,
      before: ({ bx1, hy }) => {
        c.oval(bx1 - 9, hy - 8, bx1 + 6, hy + 9, M); // the mane
        c.oval(bx1 - 6, hy + 4, bx1 + 3, hy + 13, M);
      },
    });
    const { bx1, hy } = g;
    c.oval(1, 23, 3, 26, MD);
    swap(c, 10, 17, 22, 19, T, W);
    rim(c, T, L, D);
    c.oval(bx1 + 2, hy - 4, bx1 + 8, hy + 4, T);
    c.rect(bx1 + 6, hy - 1, bx1 + 10, hy + 3, T);
    c.clear(bx1 + 10, hy - 1);
    c.row(hy - 4, bx1 + 4, bx1 + 6, L);
    catFace(c, g, { chin: W, mouth: vd(T) });
    c.oval(bx1 + 1, hy - 6, bx1 + 3, hy - 4, T);
    c.set(bx1 + 2, hy - 5, MD);
    rim(c, M, ML, MD);
    for (const [x, y] of [[-6, -4], [-3, -6], [-7, 1], [-4, 3], [-2, -2], [0, 2], [-5, 7], [-2, 9], [1, 6], [0, -5], [-1, 12], [2, 9]]) c.set(bx1 + x, hy + y, (x + y) % 2 ? ML : MD);
    c.col(bx1 + 1, hy - 2, hy + 3, MD);
    c.line(12, 11, 14, 18, D);
  });

  sp('tiger', 45, 23, (c) => {
    const O = hex('#c0702c'),
      L = hex('#da8f42'),
      D = hex('#8c4a1c'),
      W = hex('#e0d6c0'),
      S = hex('#1e1a20');
    const g = bigcat(c, { col: O, dk: D, yb: 5, ll: 8 });
    swap(c, 9, 13, 30, 16, O, W);
    rim(c, O, L, D);
    catFace(c, g, { chin: W, cheek: W, mouth: S });
    const on = [O, L, D, W];
    for (const [x, a, b] of [[8, 6, 12], [11, 5, 13], [14, 5, 11], [17, 6, 13], [20, 5, 10], [23, 6, 13], [26, 5, 11], [29, 6, 13], [32, 6, 10]]) lineOver(c, x, a, x + 1, b, S, on);
    for (const [x, y] of [[6, 17], [7, 19], [6, 21], [29, 17], [30, 19], [14, 18], [15, 20], [25, 18], [24, 20], [3, 12], [2, 15], [3, 18], [4, 20], [35, 4], [37, 2], [36, 6], [34, 8], [38, 0]]) over(c, [[x, y], [x + 1, y]], S);
    c.pts([[40, 3], [41, 4]], W);
  });

  function spotted(c, on, spot, seed, ring) {
    const r = rnd(seed);
    for (let y = 2; y < c.h - 1; y += 2)
      for (let x = 2 + (y % 4 ? 1 : 0); x < c.w - 1; x += 3) {
        const xx = x + Math.floor(r() * 2),
          yy = y + Math.floor(r() * 2);
        if (on.includes(c.get(xx, yy))) {
          c.set(xx, yy, spot);
          if (ring && on.includes(c.get(xx + 1, yy)) && r() < 0.5) c.set(xx + 1, yy, spot);
        }
      }
  }
  sp('leopard', 41, 20, (c) => {
    const Y = hex('#c49a4c'),
      L = hex('#dcb868'),
      D = hex('#8f6a30'),
      W = hex('#e2d8bc'),
      S = hex('#2a2018');
    const g = bigcat(c, { col: Y, dk: D, yb: 4, ll: 6, L: 25, hy: 2, tail: [[6, 7], [3, 10], [2, 14], [1, 11]] });
    swap(c, 9, 12, 26, 14, Y, W);
    rim(c, Y, L, D);
    spotted(c, [Y, L, D], S, 7, true);
    c.oval(g.bx1 + 3, g.hy - 4, g.bx1 + 9, g.hy + 3, Y);
    catFace(c, g, { chin: W, cheek: W, mouth: S });
    c.pts([[g.bx1 + 2, g.hy - 2], [g.bx1 + 3, g.hy + 1], [g.bx1 + 4, g.hy - 4]], S);
  });

  sp('panther', 41, 20, (c) => {
    const P = hex('#2c2a36'),
      L = hex('#4c4a60'),
      D = hex('#1a1820'),
      V = hex('#121018');
    const g = bigcat(c, { col: P, dk: D, yb: 4, ll: 6, L: 25, hy: 2, tail: [[6, 7], [3, 10], [2, 14], [1, 11]], paw: hex('#3c3a4a') });
    rim(c, P, L, D);
    catFace(c, g, { chin: L, mouth: V, nose: hex('#5c5a70'), eye: hex('#d9c04a'), brow: V, ear: L });
    c.line(11, 6, 13, 12, D);
    c.line(25, 7, 26, 13, D);
    c.pts([[17, 6], [20, 7], [15, 9], [22, 10], [32, 4], [8, 16], [28, 15]], L);
  });

  return S;
};
