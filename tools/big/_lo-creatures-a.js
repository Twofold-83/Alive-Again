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
    for (let y = 2; y < c.h - 1; y += 3)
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
    swap(c, 9, 13, 26, 14, Y, W);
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

  /* ---------- beasts of far countries ---------- */
  sp('elephant', 60, 45, (c) => {
    const G = hex('#77747c'),
      L = hex('#95929a'),
      D = hex('#55525c'),
      V = hex('#3e3c46'),
      T = hex('#ddd4b8');
    tube(c, [[5, 14], [2, 20], [2, 28]], 1, 0.7, D);
    c.rect(1, 28, 3, 31, V);
    c.rect(14, 26, 21, 44, D); // far legs
    c.rect(35, 26, 41, 44, D);
    c.row(44, 14, 21, V);
    c.row(44, 35, 41, V);
    c.oval(4, 7, 44, 32, G); // the body
    c.oval(4, 10, 18, 34, G);
    c.rect(6, 26, 14, 44, G); // near legs, like pillars
    c.rect(27, 26, 35, 44, G);
    c.oval(36, 3, 52, 25, G); // the head
    tube(c, curve([[49, 14], [54, 20], [55, 30], [54, 38], [56, 42]]), 3.6, 1.6, G); // the trunk
    rim(c, G, L, D, 2);
    c.poly([[46, 23], [48, 22], [53, 29], [57, 29], [57, 30], [52, 31]], T); // the tusk
    c.row(30, 53, 56, dark(T));
    c.oval(29, 6, 42, 27, D); // the ear, a great leaf
    c.oval(30, 7, 41, 26, G);
    c.oval(31, 8, 40, 20, L);
    c.pts([[33, 22], [36, 24], [38, 21], [32, 17], [39, 13]], D);
    c.col(41, 10, 22, D);
    c.set(46, 12, K);
    c.pts([[45, 11], [46, 11], [47, 11]], V);
    for (const [x, y] of [[51, 19], [53, 23], [53, 27], [52, 31], [52, 35], [53, 39]]) c.row(y, x, x + 3, D); // the wrinkles of the trunk
    c.pts([[55, 43], [56, 43]], PINK);
    for (const x of [7, 10, 13, 28, 31, 34]) c.set(x, 44, T); // toenails
    c.row(43, 6, 14, D);
    c.row(43, 27, 35, D);
    c.col(14, 28, 42, D);
    c.col(35, 28, 42, D);
    c.pts([[10, 14], [14, 18], [20, 12], [24, 20], [18, 26], [22, 29], [9, 24], [26, 15]], D);
    c.pts([[16, 9], [22, 8], [28, 9]], L);
  });

  sp('giraffe', 37, 68, (c) => {
    const Y = hex('#d2b46a'),
      L = hex('#e6cf8c'),
      D = hex('#a08444'),
      P = hex('#8a5a2c'),
      PD = hex('#6a4220');
    tube(c, [[4, 36], [2, 40], [2, 48]], 0.8, 0.6, D);
    c.rect(1, 48, 3, 51, PD);
    const g = ung(c, { x0: 3, yb: 33, L: 21, B: 11, ll: 24, col: Y, far: D, rump: 3, neck: [5, -26], head: [6, 3], nr0: 4.4, nr1: 2.2, hr0: 2.5, hr1: 1.5, hoof: hex('#3c3028'), fh: 2 });
    c.poly([[10, 34], [20, 30], [22, 36], [8, 38]], Y); // the back slopes up to the withers
    rim(c, Y, L, D);
    for (let y = 8; y < 52; y++)
      for (let x = 2; x < 30; x++) {
        const p = c.get(x, y);
        if (p !== Y && p !== D && p !== L) continue;
        const row = Math.floor(y / 5),
          xx = x + (row % 2) * 3;
        if (xx % 6 !== 0 && y % 5 !== 0 && !((xx % 6 === 1 || xx % 6 === 5) && (y % 5 === 1 || y % 5 === 4))) c.set(x, y, p === D ? PD : P);
      }
    for (let i = 0; i < 12; i++) c.set(21 + Math.round(i * 0.2), 31 - i * 2, PD); // the mane
    c.rect(25, 1, 25, 4, PD); // the horns
    c.rect(28, 1, 28, 4, PD);
    c.poly([[23, 6], [20, 4], [21, 7]], Y); // the ear
    c.oval(31, 9, 34, 12, hex('#8c7250')); // the muzzle
    c.set(34, 10, K);
    c.set(29, 7, K);
    c.set(28, 6, L);
  });

  sp('zebra', 38, 30, (c) => {
    const W = hex('#dcd6c8'),
      L = hex('#f0ece0'),
      D = hex('#aaa498'),
      S = hex('#201c22');
    tube(c, [[3, 12], [1, 15], [1, 20]], 0.8, 0.8, W);
    c.rect(0, 20, 2, 23, S);
    const g = ung(c, { x0: 3, yb: 10, L: 23, B: 9, ll: 11, col: W, far: D, neck: [5, -7], head: [5, 5], nr0: 3.4, nr1: 2.4, hr0: 2.8, hr1: 1.8 });
    c.poly([[28, 4], [27, 1], [29, 1], [30, 4]], W);
    rim(c, W, L, D);
    const on = [W, L, D];
    for (let x = 11; x <= 23; x += 3) lineOver(c, x, 9, x - 1, 19, S, on); // the barrel
    for (let i = 0; i < 4; i++) lineOver(c, 3, 11 + i * 3, 9, 9 + i * 3, S, on); // the haunch
    for (let i = 0; i < 4; i++) lineOver(c, 24 + i * 2, 13 - i * 3, 28 + i * 2, 14 - i * 3, S, on); // the neck
    for (const lx of [g.hx - 1, g.fx, g.hx + 4, g.fx - 3]) for (let y = 21; y <= 27; y += 2) over(c, [[lx, y], [lx + 1, y], [lx + 2, y]], S, on);
    for (let i = 0; i < 5; i++) c.set(24 + i, 9 - i * 2, i % 2 ? S : W); // the stiff mane
    for (let i = 0; i < 4; i++) c.set(25 + i, 8 - i * 2, S);
    lineOver(c, 30, 5, 33, 9, S, on);
    lineOver(c, 31, 4, 34, 8, S, on);
    c.oval(33, 9, 36, 13, S); // the black muzzle
    c.set(32, 6, K);
    c.set(1, 14, S);
    c.set(1, 17, S);
  });

  sp('hippo', 46, 25, (c) => {
    const G = hex('#7a6e7c'),
      L = hex('#988c98'),
      D = hex('#574c5a'),
      PK = hex('#b08a8a'),
      V = hex('#3a3040');
    c.rect(12, 17, 17, 24, D);
    c.rect(24, 17, 29, 24, D);
    c.pts([[2, 8], [1, 9], [1, 10], [1, 11]], D); // a peg of a tail
    c.oval(2, 2, 34, 20, G); // the barrel
    c.rect(5, 15, 11, 24, G);
    c.rect(29, 15, 35, 24, G);
    c.oval(28, 3, 41, 18, G); // the head
    c.oval(34, 6, 44, 19, G); // the great muzzle
    c.rect(36, 12, 44, 18, G);
    c.oval(29, 1, 31, 3, G); // ears
    c.oval(33, 1, 35, 3, G);
    c.oval(40, 5, 43, 7, G); // the nostril rides high
    swap(c, 12, 19, 28, 22, G, PK);
    swap(c, 37, 16, 44, 19, G, PK);
    rim(c, G, L, D, 2);
    c.set(34, 2, PINK);
    c.set(36, 6, K);
    c.row(5, 35, 37, V);
    c.set(42, 6, V);
    c.line(35, 15, 43, 16, V); // the mouth
    c.set(34, 14, V);
    c.rect(41, 17, 41, 18, C.white); // a peg tooth
    for (const x of [6, 8, 10, 30, 32, 34]) c.set(x, 24, V);
    c.line(27, 5, 29, 16, D);
    c.pts([[10, 6], [16, 9], [22, 7], [14, 13], [21, 14], [7, 11]], D);
  });

  sp('rhino', 54, 27, (c) => {
    const G = hex('#84807c'),
      L = hex('#a29e98'),
      D = hex('#5e5a5a'),
      V = hex('#3e3a40'),
      HN = hex('#cfc6a8');
    tube(c, [[3, 8], [1, 11], [1, 15]], 0.7, 0.7, D);
    c.rect(12, 18, 17, 26, D);
    c.rect(25, 18, 30, 26, D);
    c.oval(2, 3, 33, 21, G);
    c.oval(19, 1, 36, 21, G); // the shoulder
    c.rect(5, 15, 11, 26, G);
    c.rect(29, 16, 35, 26, G);
    rim(c, G, L, D, 2);
    c.line(20, 3, 22, 20, D); // the folds of its armour
    c.line(11, 4, 10, 16, D);
    c.row(16, 29, 35, D);
    c.row(16, 5, 11, D);
    for (const x of [6, 8, 10, 30, 32, 34]) c.set(x, 26, HN);
    c.pts([[14, 8], [17, 12], [26, 9], [25, 14], [6, 9], [15, 16]], D);
    const H = hex('#8e8a86');
    c.poly([[36, 8], [36, 3], [38, 7]], D); // ears
    c.poly([[39, 8], [40, 3], [42, 8]], H);
    c.oval(35, 7, 47, 21, H); // the long head carried low
    c.rect(42, 12, 50, 20, H);
    c.clear(50, 20);
    rim(c, H, L, D);
    c.col(35, 10, 18, D);
    c.set(41, 5, PINK);
    c.poly([[46, 12], [50, 1], [51, 1], [50, 13]], HN); // the horn
    c.col(50, 4, 12, dark(HN));
    c.poly([[42, 10], [44, 6], [45, 11]], HN);
    c.set(40, 12, K);
    c.row(11, 39, 41, V);
    c.row(18, 44, 50, V); // the mouth
    c.set(49, 15, V);
    c.pts([[38, 16], [39, 18], [43, 15]], D);
  });

  sp('gorilla', 30, 31, (c) => {
    const B = hex('#2e2c34'),
      L = hex('#4a4854'),
      D = hex('#1c1a22'),
      F = hex('#4e4a50'),
      SL = hex('#8a8a92');
    c.rect(9, 22, 13, 30, D); // short legs
    c.rect(16, 22, 20, 30, D);
    c.rect(8, 29, 13, 30, B);
    c.rect(16, 29, 21, 30, B);
    c.oval(6, 9, 23, 26, B); // the trunk
    c.oval(2, 7, 27, 18, B); // the shoulders
    c.oval(9, 12, 14, 17, F); // the bare chest
    c.oval(15, 12, 20, 17, F);
    c.rect(11, 18, 18, 22, F);
    c.pts([[11, 19], [14, 20], [17, 19], [12, 22], [16, 22]], B);
    tube(c, [[4, 12], [3, 20], [4, 27]], 3, 2.6, B); // the arms down to the knuckles
    tube(c, [[25, 12], [26, 20], [25, 27]], 3, 2.6, B);
    c.rect(1, 27, 7, 30, B);
    c.rect(22, 27, 28, 30, B);
    c.oval(9, 1, 20, 12, B); // the head and its crest
    c.rect(12, 0, 17, 2, B);
    rim(c, B, L, D);
    c.oval(10, 4, 19, 12, F); // the face
    c.rect(10, 4, 19, 5, D); // the brow
    c.pts([[12, 6], [17, 6]], hex('#c98a3a'));
    c.pts([[13, 6], [16, 6]], D);
    c.pts([[13, 8], [16, 8]], K);
    c.row(10, 12, 17, D);
    c.pts([[14, 7], [15, 7]], lite(F));
    c.pts([[2, 30], [4, 30], [6, 30], [23, 30], [25, 30], [27, 30]], D);
    c.pts([[5, 9], [8, 8], [21, 8], [6, 13], [23, 13], [7, 11]], SL); // silver on the back
    c.col(7, 16, 24, D);
    c.col(22, 16, 24, D);
  });

  sp('panda', 26, 26, (c) => {
    const W = hex('#dcd6c8'),
      L = hex('#f0ece0'),
      D = hex('#aaa498'),
      B = hex('#26232a'),
      BL = hex('#44414c');
    c.oval(4, 0, 8, 4, B); // ears
    c.oval(17, 0, 21, 4, B);
    c.oval(4, 11, 21, 25, W); // the body, sitting
    c.oval(5, 1, 20, 13, W);
    c.oval(2, 12, 8, 21, B); // arms and shoulders
    c.oval(17, 12, 23, 21, B);
    c.rect(7, 12, 18, 13, B);
    c.oval(2, 19, 9, 25, B); // the feet towards us
    c.oval(16, 19, 23, 25, B);
    c.oval(4, 21, 7, 24, BL);
    c.oval(18, 21, 21, 24, BL);
    rim(c, W, L, D);
    c.poly([[8, 5], [10, 4], [11, 7], [9, 8], [8, 7]], B); // the eye patches
    c.poly([[17, 5], [15, 4], [14, 7], [16, 8], [17, 7]], B);
    c.pts([[10, 6], [15, 6]], C.white);
    c.rect(12, 8, 13, 9, B);
    c.pts([[11, 11], [12, 11], [13, 11], [14, 11], [12, 10]], D);
    c.line(22, 6, 17, 22, hex('#5f8a44')); // a stalk of bamboo
    c.pts([[21, 10], [19, 15], [18, 19]], hex('#3f6a30'));
    c.pts([[23, 6], [24, 5], [23, 8], [24, 8]], hex('#5f8a44'));
    c.oval(16, 14, 19, 17, B);
    c.pts([[3, 14], [18, 13], [3, 20]], BL);
  });

  sp('koala', 17, 18, (c) => {
    const G = hex('#8c8a8e'),
      L = hex('#aaa8ac'),
      D = hex('#636168'),
      W = hex('#dcd6c8');
    c.oval(1, 1, 6, 7, G); // the great fluffy ears
    c.oval(10, 1, 15, 7, G);
    c.oval(3, 9, 13, 17, G);
    c.oval(3, 2, 13, 11, G);
    rim(c, G, L, D);
    c.oval(2, 3, 4, 5, W);
    c.oval(12, 3, 14, 5, W);
    c.oval(6, 11, 10, 16, W); // the bib
    c.oval(7, 5, 9, 9, K); // the leather nose
    c.set(8, 5, hex('#4a4854'));
    c.pts([[5, 5], [11, 5]], K);
    c.pts([[7, 10], [8, 10], [9, 10]], D);
    c.rect(2, 11, 4, 15, G); // arms
    c.rect(12, 11, 14, 15, G);
    c.pts([[2, 15], [3, 15], [4, 15], [12, 15], [13, 15], [14, 15]], D);
    c.rect(4, 16, 6, 17, D);
    c.rect(10, 16, 12, 17, D);
  });

  sp('kangaroo', 31, 35, (c) => {
    const R = hex('#a0633a'),
      L = hex('#c08450'),
      D = hex('#703f22'),
      W = hex('#d8c6a4');
    tube(c, curve([[11, 25], [7, 30], [1, 33]]), 2.8, 1, R); // the heavy tail
    tube(c, [[12, 23], [20, 11]], 5.4, 3.4, R); // the body, leaning
    c.oval(7, 19, 18, 30, R); // the thigh
    c.rect(11, 27, 13, 32, R);
    c.rect(11, 32, 22, 34, R); // the long foot
    tube(c, [[20, 10], [23, 6]], 2.4, 2, R);
    tube(c, [[23, 6], [28, 8]], 2.6, 1.4, R);
    c.poly([[21, 4], [20, 0], [22, 0], [23, 4]], R); // ears
    c.poly([[24, 4], [25, 0], [26, 0], [26, 4]], D);
    swap(c, 17, 13, 24, 26, R, W); // the pale front
    swap(c, 14, 20, 24, 26, R, W);
    rim(c, R, L, D);
    rim(c, W, null, dark(W));
    tube(c, [[20, 14], [24, 17], [25, 20]], 1, 0.8, D); // the small arm
    c.set(25, 21, K);
    c.set(29, 7, K);
    c.set(25, 5, K);
    c.col(21, 1, 3, PINK);
    c.line(9, 22, 12, 28, D);
    c.row(34, 12, 22, D);
    c.pts([[21, 33], [22, 33]], K);
  });

  sp('camel', 46, 40, (c) => {
    const S = hex('#b4905a'),
      L = hex('#cfae74'),
      D = hex('#84663a'),
      V = hex('#5a4426');
    tube(c, [[4, 17], [2, 20], [2, 27]], 0.8, 0.6, D);
    c.set(2, 28, V);
    const g = ung(c, { x0: 3, yb: 14, L: 25, B: 10, ll: 16, col: S, far: D, hoof: V, neck: [3, 3], head: [0, 0], nr0: 3, nr1: 3, hr0: 3, hr1: 3 });
    c.oval(9, 6, 22, 20, S); // the hump
    tube(c, curve([[27, 19], [32, 20], [35, 14], [35, 6]], 10), 3.2, 2.2, S); // the neck, a low loop and up
    tube(c, [[35, 5], [41, 7]], 2.6, 1.6, S);
    c.oval(33, 1, 35, 3, S); // a small ear
    rim(c, S, L, D);
    c.rect(41, 6, 43, 8, S);
    c.set(43, 6, K);
    c.row(9, 39, 43, D);
    c.set(43, 9, S); // the hanging lip
    c.set(38, 4, K);
    c.row(3, 37, 39, V); // the heavy lid
    c.pts([[12, 9], [15, 7], [18, 9], [11, 12], [20, 12]], D); // the shaggy hump
    c.pts([[31, 21], [32, 22], [33, 21], [30, 22]], D); // the fringe of the throat
    c.pts([[g.hx, 30], [g.fx + 2, 30], [g.hx + 4, 30]], V); // the knee pads
    c.rect(g.hx - 1, 38, g.hx + 2, 39, V); // broad feet
    c.rect(g.fx - 1, 38, g.fx + 2, 39, V);
    c.pts([[7, 18], [14, 20], [22, 17], [26, 20]], D);
  });

  sp('crocodile', 52, 12, (c) => {
    const G = hex('#4f6b3c'),
      L = hex('#6f8c50'),
      D = hex('#33482a'),
      Bl = hex('#b9b47e'),
      V = hex('#1f2c1c');
    tube(c, curve([[18, 6], [9, 7], [1, 9]]), 2.8, 0.7, G); // the tail
    c.rect(20, 8, 22, 10, D); // far legs
    c.rect(31, 8, 33, 10, D);
    c.oval(13, 2, 36, 9, G);
    c.rect(33, 4, 49, 7, G); // the long head
    c.rect(34, 3, 38, 3, G);
    c.rect(47, 3, 49, 3, G); // the knob of the nostril
    c.rect(16, 7, 18, 9, G); // near legs, splayed
    c.rect(15, 10, 19, 11, G);
    c.rect(28, 7, 30, 9, G);
    c.rect(27, 10, 31, 11, G);
    swap(c, 12, 8, 34, 9, G, Bl);
    c.rect(36, 7, 48, 8, Bl); // the lower jaw
    rim(c, G, L, D);
    c.row(6, 37, 49, V); // the mouth
    for (let x = 38; x <= 48; x += 2) c.set(x, 6, C.white);
    for (let x = 39; x <= 47; x += 4) c.set(x, 7, C.white);
    c.set(36, 3, YEL);
    c.set(37, 3, K);
    c.set(48, 3, V);
    for (let x = 3; x <= 32; x += 2) if (c.get(x, 5)) c.set(x, c.get(x, 2) ? 1 : c.get(x, 3) ? 2 : c.get(x, 4) ? 3 : c.get(x, 5) ? 4 : 5, D); // scutes down the back
    for (let x = 14; x <= 34; x += 3) for (let y = 4; y <= 6; y += 2) if (c.get(x + (y % 4 ? 1 : 0), y) === G) c.set(x + (y % 4 ? 1 : 0), y, D);
    c.pts([[15, 11], [17, 11], [19, 11], [27, 11], [29, 11], [31, 11]], Bl);
  });

  /* ---------- tall birds ---------- */
  sp('flamingo', 18, 35, (c) => {
    const P = hex('#d08a94'),
      L = hex('#e6aab0'),
      D = hex('#a8606c'),
      LG = hex('#b87078');
    c.col(8, 19, 33, LG); // it stands on one leg
    c.row(34, 7, 10, LG);
    c.line(10, 19, 12, 23, LG); // the other folded up
    c.line(12, 23, 9, 25, LG);
    c.poly([[4, 13], [1, 15], [1, 17], [5, 18]], D); // the tail
    c.oval(3, 11, 13, 19, P);
    tube(c, curve([[12, 14], [15, 11], [13, 7], [11, 4], [13, 2]], 10), 1.3, 1.1, P);
    c.oval(11, 1, 15, 4, P);
    c.oval(4, 12, 10, 17, L); // the wing
    c.pts([[4, 16], [5, 17], [6, 17]], K);
    c.pts([[6, 14], [8, 15], [9, 13]], D);
    rim(c, P, L, D);
    c.rect(15, 3, 16, 4, hex('#e0d2c0')); // the bent bill
    c.pts([[16, 5], [15, 6], [16, 4]], K);
    c.set(13, 2, K);
    c.set(8, 26, D); // the knee
  });

  sp('ostrich', 25, 41, (c) => {
    const B = hex('#2a2830'),
      BL = hex('#4a4854'),
      W = hex('#dcd6c8'),
      N = hex('#c09a8c'),
      ND = hex('#8f6c62');
    tube(c, [[12, 24], [13, 31]], 2, 1.2, ND); // the far leg
    c.col(14, 31, 39, ND);
    c.row(40, 14, 17, ND);
    c.oval(1, 13, 8, 21, W); // the tail plumes
    c.pts([[2, 16], [4, 18], [6, 15], [3, 20]], hex('#aaa498'));
    tube(c, curve([[15, 18], [18, 13], [18, 5]]), 1.6, 1.1, N); // the bare neck
    c.oval(4, 13, 17, 25, B);
    c.oval(6, 15, 14, 22, BL); // the wing
    c.pts([[6, 21], [8, 22], [10, 23], [12, 22], [7, 23]], W);
    tube(c, [[9, 24], [10, 31]], 2.2, 1.2, N); // the near leg
    c.col(10, 31, 39, N);
    c.row(40, 10, 13, N);
    c.set(13, 39, N);
    c.set(11, 31, ND);
    c.oval(17, 2, 20, 5, N);
    c.rect(21, 4, 23, 4, hex('#a8906a'));
    c.set(21, 5, hex('#a8906a'));
    c.set(19, 3, K);
    c.set(19, 2, W);
    c.row(13, 7, 13, BL);
    c.pts([[17, 9], [19, 8]], ND);
    c.pts([[5, 17], [9, 14], [15, 20]], hex('#1a1820'));
  });

  sp('peacock', 38, 34, (c) => {
    const G = hex('#3f7a50'),
      GD = hex('#2a5638'),
      GL = hex('#62a064'),
      B = hex('#2f5fa8'),
      BL = hex('#4f86cc'),
      Y = hex('#d2b03c');
    const cx = 18.5,
      cy = 22;
    for (let y = 1; y <= 27; y++)
      for (let x = 1; x <= 36; x++) {
        const d = Math.hypot(x - cx, (y - cy) * 0.95),
          a = Math.atan2(cy - y, x - cx);
        if (d > 18 || a < -0.22 || a > Math.PI + 0.22) continue;
        const k = Math.round(((a + 0.22) / (Math.PI + 0.44)) * 26);
        c.set(x, y, d > 17 && k % 2 ? null : k % 2 ? G : GD); // the feathers of the train
      }
    for (const [r, n, off] of [[15, 9, 0], [10.5, 7, 0.5], [6.5, 4, 0]]) {
      for (let i = 0; i < n; i++) {
        const a = -0.1 + ((Math.PI + 0.2) * (i + 0.5 + off * 0)) / n,
          x = Math.round(cx + Math.cos(a) * r),
          y = Math.round(cy - Math.sin(a) * r);
        c.oval(x - 1, y - 1, x + 1, y + 1, Y); // the eyes of the train
        c.set(x, y, B);
        c.set(x, y - 1, GL);
      }
    }
    c.col(17, 28, 33, hex('#8c7a5a'));
    c.col(20, 28, 33, hex('#8c7a5a'));
    c.pts([[16, 33], [18, 33], [19, 33], [21, 33]], hex('#8c7a5a'));
    c.oval(15, 17, 22, 29, B); // the body
    c.rect(17, 11, 20, 18, B);
    c.oval(16, 8, 21, 13, B);
    c.col(15, 20, 26, hex('#234a86'));
    c.col(22, 20, 26, hex('#1b3a6a'));
    c.pts([[17, 9], [18, 8], [17, 12], [17, 15], [16, 19], [17, 22]], BL);
    c.pts([[17, 10], [20, 10]], K);
    c.pts([[16, 10], [21, 10], [17, 11], [20, 11]], C.white);
    c.rect(18, 11, 19, 12, hex('#c9c0a0')); // the beak
    c.pts([[16, 5], [18, 4], [21, 5]], BL); // the crest
    c.pts([[17, 6], [18, 6], [20, 6], [17, 7], [18, 7], [20, 7], [18, 5]], hex('#234a86'));
    c.pts([[18, 25], [19, 27], [17, 27]], hex('#234a86'));
  });

  /* ---------- small beasts ---------- */
  sp('sloth', 28, 23, (c) => {
    const BR = hex('#5e4430'),
      BRL = hex('#7c5c3e'),
      F = hex('#8c8068'),
      L = hex('#a89c80'),
      D = hex('#64593f'),
      W = hex('#d8ccae'),
      LF = hex('#4f6b3c');
    tube(c, [[8, 4], [7, 9], [9, 12]], 1.8, 1.6, F); // long arms hooked over
    tube(c, [[20, 4], [21, 9], [19, 12]], 1.8, 1.6, F);
    c.rect(0, 2, 27, 4, BR); // the bough
    c.row(2, 0, 27, BRL);
    c.row(4, 0, 27, vd(BRL));
    c.pts([[3, 3], [12, 3], [16, 3], [24, 3]], vd(BRL));
    c.oval(23, 0, 27, 2, LF);
    c.oval(0, 5, 3, 7, LF);
    c.set(1, 6, hex('#6f8c50'));
    c.oval(7, 8, 21, 21, F); // the body hangs
    c.oval(5, 15, 10, 21, F); // knees drawn up
    c.oval(18, 15, 23, 21, F);
    rim(c, F, L, D);
    for (const [x, y] of [[9, 12], [12, 17], [16, 18], [19, 13], [10, 19], [14, 20], [18, 19], [7, 18], [21, 18], [8, 7], [21, 7]]) c.col(x, y, y + 1, D); // shaggy
    c.rect(7, 0, 9, 1, W); // the claws over the bough
    c.rect(19, 0, 21, 1, W);
    c.pts([[7, 2], [9, 2], [19, 2], [21, 2]], W);
    c.oval(10, 8, 18, 15, W); // the face
    c.row(8, 12, 16, L);
    c.line(10, 12, 13, 10, hex('#4a3c2c')); // the dark stripes of the eyes
    c.line(18, 12, 15, 10, hex('#4a3c2c'));
    c.pts([[12, 11], [16, 11]], K);
    c.rect(13, 12, 15, 12, hex('#4a3c2c'));
    c.pts([[12, 14], [13, 14], [14, 14], [15, 14], [16, 14], [11, 13], [17, 13]], D); // it smiles
    c.pts([[6, 21], [7, 22], [20, 22], [22, 21]], W);
  });

  sp('meerkat', 11, 20, (c) => {
    const T = hex('#b0905e'),
      L = hex('#cdb07c'),
      D = hex('#80643c'),
      W = hex('#d8c8a0'),
      V = hex('#3a2c20');
    tube(c, [[6, 16], [9, 17], [9, 13]], 0.8, 0.6, D); // the tail
    c.set(9, 13, V);
    c.rect(2, 6, 7, 17, T); // standing sentry
    c.clear(2, 6), c.clear(7, 6);
    c.rect(1, 12, 8, 16, T);
    c.clear(1, 12), c.clear(8, 12);
    c.oval(2, 1, 7, 6, T);
    c.rect(4, 7, 5, 15, W);
    c.rect(3, 12, 6, 15, W);
    rim(c, T, L, D);
    c.pts([[1, 2], [8, 2]], V); // ears
    c.pts([[3, 3], [6, 3]], V);
    c.pts([[3, 2], [6, 2], [2, 3], [7, 3]], V); // the dark round the eyes
    c.pts([[3, 3], [6, 3]], EYE);
    c.rect(4, 4, 5, 5, W);
    c.rect(4, 5, 5, 5, V);
    c.col(3, 8, 11, D); // the forepaws hang
    c.col(6, 8, 11, D);
    c.pts([[3, 11], [6, 11]], V);
    c.rect(1, 18, 3, 19, D);
    c.rect(6, 18, 8, 19, D);
    c.pts([[2, 17], [7, 17]], T);
  });

  /** A low small beast, side on: far legs, body, near legs, a head with a snout. */
  function low(c, o) {
    const { col, dk, x0, x1, y0, y1, yf } = o,
      lc = o.legc || dk,
      lw = o.lw || 2;
    leg(c, x0 + 4, y1 - 1, yf, lw, vd(lc));
    leg(c, x1 - 5, y1 - 1, yf, lw, vd(lc));
    c.oval(x0, y0, x1, y1, col);
    leg(c, x0 + 1, y1 - 2, yf, lw, lc, null);
    leg(c, x1 - 2, y1 - 2, yf, lw, lc, null);
    c.set(x0 + 1 + lw, yf, lc);
    c.set(x1 - 2 + lw, yf, lc);
    const [hx0, hy0, hx1, hy1] = o.head;
    c.oval(hx0, hy0, hx1, hy1, o.headc || col);
  }

  sp('raccoon', 26, 14, (c) => {
    const G = hex('#7c7a7c'),
      L = hex('#9c9a98'),
      D = hex('#555358'),
      S = hex('#24222a'),
      W = hex('#dcd6c8');
    tube(c, curve([[6, 8], [3, 6], [3, 2]]), 2.2, 1.6, G); // the ringed tail
    low(c, { col: G, dk: S, x0: 5, x1: 18, y0: 4, y1: 11, yf: 13, head: [15, 3, 22, 10] });
    c.rect(21, 7, 24, 9, G);
    c.poly([[16, 4], [16, 1], [18, 3]], G); // ears
    c.poly([[20, 3], [21, 1], [22, 4]], G);
    rim(c, G, L, D);
    for (const y of [1, 4, 7]) for (let x = 0; x <= 8; x++) if ([G, L, D].includes(c.get(x, y)) && x < 6) c.set(x, y, S);
    c.set(3, 0, S);
    c.rect(18, 5, 22, 6, S); // the mask
    c.set(20, 5, EYE);
    c.row(4, 18, 21, W);
    c.rect(22, 7, 24, 8, W);
    c.set(24, 7, K);
    c.set(17, 2, W);
    c.set(21, 2, W);
    c.pts([[9, 6], [12, 8], [14, 6], [8, 9]], D);
  });

  sp('skunk', 26, 16, (c) => {
    const B = hex('#26232a'),
      L = hex('#44414c'),
      D = hex('#16141a'),
      W = hex('#e4dfd0');
    tube(c, curve([[8, 10], [3, 8], [3, 3], [8, 2]], 10), 3, 2.2, B); // the plume of a tail
    low(c, { col: B, dk: B, x0: 7, x1: 20, y0: 7, y1: 13, yf: 15, head: [17, 7, 22, 12] });
    c.poly([[21, 9], [25, 11], [25, 12], [21, 12]], B);
    c.rect(18, 6, 19, 7, B);
    rim(c, B, L, D);
    c.row(7, 9, 20, W); // the white stripe
    c.row(8, 10, 16, W);
    c.line(20, 8, 23, 10, W);
    tube(c, curve([[8, 8], [4, 7], [4, 3], [8, 2]], 10), 1, 1, W);
    c.set(25, 11, PINK);
    c.set(22, 10, K);
    c.set(22, 11, EYE);
    c.set(22, 10, EYE);
    c.set(22, 11, B);
    c.pts([[9, 15], [10, 15], [19, 15], [20, 15]], L);
  });

  sp('beaver', 26, 13, (c) => {
    const B = hex('#6e4a2c'),
      L = hex('#8f663e'),
      D = hex('#4a301c'),
      T = hex('#3e3a3c'),
      TL = hex('#5c5658');
    c.oval(1, 8, 10, 12, T); // the flat tail
    for (let y = 8; y <= 12; y++) for (let x = 1; x <= 9; x++) if (c.get(x, y) === T && (x + y) % 3 === 0) c.set(x, y, TL);
    low(c, { col: B, dk: D, x0: 7, x1: 20, y0: 2, y1: 11, yf: 12, head: [16, 2, 23, 9] });
    c.rect(22, 5, 24, 8, B);
    c.oval(17, 1, 19, 3, B);
    rim(c, B, L, D);
    c.set(18, 2, D);
    c.set(21, 4, K);
    c.set(24, 5, K);
    c.rect(23, 9, 24, 10, hex('#d9922b')); // the orange teeth
    c.row(8, 21, 24, D);
    c.pts([[10, 5], [13, 7], [11, 9], [15, 5]], D);
    c.pts([[9, 12], [10, 12], [19, 12], [20, 12], [21, 12]], hex('#3a2a20'));
  });

  sp('badger', 27, 12, (c) => {
    const G = hex('#77757a'),
      L = hex('#99979a'),
      D = hex('#525056'),
      S = hex('#1e1c22'),
      W = hex('#e4dfd0');
    c.oval(1, 4, 5, 7, L); // a stump of a tail
    low(c, { col: G, dk: S, x0: 3, x1: 19, y0: 2, y1: 9, yf: 11, lw: 3, head: [16, 3, 22, 9], headc: W });
    c.poly([[21, 5], [25, 7], [25, 8], [21, 9]], W); // the long face
    rim(c, G, L, D);
    c.row(9, 5, 17, S); // the black belly
    c.line(17, 4, 24, 7, S); // the stripe through the eye
    c.line(17, 5, 23, 7, S);
    c.rect(16, 4, 17, 6, S);
    c.set(25, 7, K);
    c.set(21, 6, EYE);
    c.rect(16, 2, 17, 3, S); // the ear, white tipped
    c.set(16, 2, W);
    c.row(9, 19, 24, D);
    for (const [x, y] of [[6, 4], [9, 6], [12, 4], [14, 7], [7, 7]]) c.set(x, y, D);
    c.pts([[5, 11], [6, 11], [19, 11], [20, 11]], W); // long claws
  });

  sp('mole', 22, 14, (c) => {
    const E = hex('#4e3628'),
      EL = hex('#7a5a40'),
      ED = hex('#32221a'),
      M = hex('#34313a'),
      ML = hex('#55525e'),
      PK = hex('#d09a94');
    c.oval(1, 7, 20, 19, E); // the molehill
    c.clearRect(0, 14, 21, 19);
    rim(c, E, EL, null);
    c.speckle(1, 7, 20, 13, ED, 5, 3);
    c.speckle(1, 8, 20, 13, EL, 8, 5);
    c.pts([[0, 13], [21, 13], [3, 7], [18, 8], [1, 9]], EL); // crumbs thrown up
    c.oval(7, 1, 14, 10, M); // the mole, half out
    c.row(1, 9, 12, ML);
    c.pts([[8, 2], [8, 3]], ML);
    c.oval(9, 4, 12, 8, ML);
    c.rect(10, 5, 11, 7, PK); // the snout
    c.pts([[10, 5], [11, 5]], hex('#e6b8b0'));
    c.pts([[9, 3], [12, 3]], K); // eyes it hardly has
    c.rect(3, 7, 6, 9, PK); // the spade hands
    c.rect(15, 7, 18, 9, PK);
    c.pts([[3, 6], [5, 6], [16, 6], [18, 6], [2, 8], [19, 8]], hex('#e6dcc6'));
    c.pts([[4, 9], [17, 9]], hex('#a87870'));
  });

  sp('moose', 48, 43, (c) => {
    const B = hex('#4e3a2c'),
      L = hex('#6c5440'),
      D = hex('#34261e'),
      SH = hex('#8a8074'),
      AN = hex('#b8a47c'),
      AD = hex('#8a7854');
    c.poly([[30, 12], [25, 8], [19, 6], [18, 8], [24, 11]], AD); // the far antler
    for (const [x, y] of [[19, 6], [22, 6], [25, 8]]) c.line(x, y, x - 1, y - 4, AD);
    const g = ung(c, { x0: 3, yb: 14, L: 25, B: 11, ll: 18, col: B, far: D, lw: 2, neck: [5, -2], head: [8, 5], nr0: 4, nr1: 3.2, hr0: 3, hr1: 2.2, fh: 2 });
    c.oval(17, 10, 29, 22, B); // the hump of the withers
    c.pts([[3, 17], [2, 18], [2, 19]], B);
    c.oval(31, 20, 33, 26, B); // the bell under the throat
    c.poly([[29, 13], [26, 10], [30, 11]], B); // the ear
    swap(c, g.hx - 1, 33, g.hx + 3, 40, B, SH); // pale stockings
    swap(c, g.fx - 1, 33, g.fx + 3, 40, B, SH);
    c.oval(37, 17, 42, 23, B); // the long overhung muzzle
    rim(c, B, L, D);
    c.poly([[31, 12], [33, 7], [40, 4], [45, 5], [44, 8], [37, 10], [33, 13]], AN); // the palm of the near antler
    for (const [x, y, u, v] of [[35, 6, 34, 2], [38, 5, 38, 1], [41, 4, 42, 0], [44, 5, 46, 2]]) c.line(x, y, u, v, AN); // its tines
    c.line(34, 12, 39, 13, AN); // the brow tine
    c.line(35, 9, 42, 7, AD);
    c.oval(39, 18, 42, 22, L);
    c.set(42, 19, K);
    c.row(23, 38, 41, D);
    c.set(34, 15, K);
    c.set(34, 16, L);
    c.set(33, 14, D);
    c.pts([[20, 13], [23, 16], [14, 17], [10, 20], [26, 20], [18, 21]], D);
    c.line(27, 13, 28, 22, D);
  });

  /* ---------- birds ---------- */
  sp('woodpecker', 16, 28, (c) => {
    const T = hex('#5e4632'),
      TL = hex('#7c6044'),
      TD = hex('#3e2c20'),
      B = hex('#24222a'),
      W = hex('#e4dfd0'),
      R = hex('#b3342c');
    c.rect(1, 0, 7, 27, T); // a length of trunk
    c.col(1, 0, 27, TL);
    c.col(7, 0, 27, TD);
    for (const [x, y, n] of [[3, 2, 4], [5, 8, 5], [2, 13, 3], [4, 19, 5], [3, 24, 3], [5, 1, 2]]) c.col(x, y, y + n, TD);
    c.oval(3, 7, 6, 10, K); // the hole it has made
    c.pts([[7, 11], [8, 12], [7, 13]], hex('#c8a878')); // chips
    c.poly([[9, 17], [11, 17], [9, 25], [8, 25]], B); // the tail braced on the bark
    c.oval(8, 9, 13, 19, B);
    c.oval(8, 4, 13, 10, W);
    c.rect(9, 3, 13, 5, R); // the red cap
    c.row(3, 10, 12, hex('#d2483a'));
    c.rect(10, 8, 13, 9, B);
    c.col(13, 5, 9, B); // the black nape
    c.rect(6, 6, 7, 7, hex('#8a8a92')); // the chisel beak
    c.set(5, 7, hex('#8a8a92'));
    c.set(9, 6, K);
    c.rect(8, 11, 9, 16, W); // the white breast
    for (const y of [11, 13, 15, 17]) c.pts([[11, y], [12, y]], W); // the barred wing
    c.pts([[7, 15], [7, 17], [8, 17]], hex('#8a8a92')); // the feet gripping
    c.set(9, 18, R);
  });

  sp('eagle', 46, 21, (c) => {
    const B = hex('#5a3e28'),
      L = hex('#7a5a3a'),
      D = hex('#3a2618'),
      W = hex('#e4dfd0'),
      Y = hex('#d2a82c');
    c.poly([[21, 8], [12, 3], [3, 2], [1, 5], [4, 9], [10, 12], [20, 14]], B); // the left wing
    for (const [x, y] of [[1, 6], [2, 8], [4, 10], [6, 12], [9, 13]]) c.line(x, y, x - 1 + (x > 5 ? 1 : 0), y + 3, B); // the fingers of its feathers
    c.poly([[20, 15], [25, 15], [27, 20], [18, 20]], W); // the white tail
    for (let x = 0; x < 23; x++) for (let y = 0; y < 21; y++) if (c.get(x, y)) c.set(45 - x, y, c.get(x, y));
    c.oval(19, 6, 26, 16, B); // the body
    rim(c, B, L, D);
    for (const s of [0, 1]) {
      const X = (x) => (s ? 45 - x : x);
      c.line(X(18), 10, X(6), 6, D); // the rows of coverts
      c.line(X(18), 12, X(8), 9, D);
      c.pts([[X(4), 4], [X(8), 4], [X(12), 5]], L);
    }
    c.oval(20, 2, 25, 8, W); // the white head
    c.pts([[21, 5], [24, 5]], K);
    c.row(4, 21, 24, hex('#b0aa9c')); // the frown
    c.rect(22, 6, 23, 8, Y); // the hooked beak
    c.set(22, 9, Y);
    c.pts([[20, 16], [21, 17], [24, 17], [25, 16], [20, 17], [25, 17]], Y); // talons
    c.pts([[20, 19], [23, 20], [25, 19]], hex('#b0aa9c'));
    c.pts([[21, 11], [24, 12], [22, 14]], D);
  });

  sp('pigeon', 14, 11, (c) => {
    const G = hex('#84868e'),
      L = hex('#a2a4ac'),
      D = hex('#5c5e68');
    c.poly([[3, 5], [0, 6], [0, 7], [4, 8]], D); // the tail
    c.oval(2, 3, 10, 9, G);
    c.oval(8, 1, 11, 5, G);
    c.rect(8, 4, 10, 6, G);
    rim(c, G, L, D);
    c.oval(3, 4, 8, 7, L); // the wing and its two bars
    c.col(5, 5, 7, hex('#2e2e38'));
    c.col(7, 5, 7, hex('#2e2e38'));
    c.pts([[9, 5], [8, 6]], hex('#4f8a6a')); // the sheen of the neck
    c.pts([[10, 5], [9, 6]], hex('#7a5a8c'));
    c.set(10, 2, hex('#c9742c'));
    c.set(12, 3, hex('#3a3840'));
    c.set(11, 2, G);
    c.pts([[6, 10], [8, 10], [7, 10]], hex('#b3545c'));
    c.set(11, 3, hex('#e4dfd0'));
  });

  sp('seagull', 16, 12, (c) => {
    const W = hex('#e4dfd0'),
      L = hex('#f6f3ea'),
      D = hex('#b0aa9c'),
      G = hex('#8a8e98'),
      Y = hex('#d2a82c');
    c.poly([[4, 5], [0, 5], [0, 6], [4, 8]], hex('#2a2830')); // black wing tips
    c.oval(3, 3, 11, 9, W);
    c.oval(9, 1, 13, 5, W);
    c.rect(9, 4, 11, 6, W);
    rim(c, W, L, D);
    c.oval(2, 4, 9, 7, G); // the grey mantle
    c.row(4, 4, 8, lite(G));
    c.pts([[1, 6], [2, 7]], hex('#2a2830'));
    c.rect(14, 3, 15, 3, Y);
    c.set(14, 4, hex('#b3342c')); // the red spot on the bill
    c.set(12, 2, K);
    c.pts([[7, 10], [9, 10], [7, 11], [8, 11], [9, 11], [10, 11]], Y);
  });

  sp('toucan', 20, 17, (c) => {
    const B = hex('#24222a'),
      L = hex('#44414c'),
      W = hex('#e6dcb4'),
      O = hex('#d98b2b'),
      Y = hex('#e0bc48');
    c.poly([[4, 11], [1, 14], [2, 16], [6, 13]], B); // the tail
    c.oval(3, 6, 9, 14, B);
    c.oval(5, 1, 11, 8, B);
    rim(c, B, L, null);
    c.oval(8, 5, 11, 11, W); // the bib
    c.rect(11, 2, 17, 6, O); // the great bill
    c.rect(17, 4, 18, 7, O);
    c.row(2, 11, 16, Y);
    c.row(3, 11, 17, Y);
    c.row(6, 11, 16, hex('#b3642a'));
    c.row(5, 12, 17, hex('#8a3a24')); // where it closes
    c.rect(18, 5, 18, 7, hex('#3a2a2a')); // the dark tip
    c.set(17, 7, hex('#3a2a2a'));
    c.col(11, 2, 6, hex('#2a2830'));
    c.oval(7, 2, 9, 4, hex('#4f86cc')); // the blue round the eye
    c.set(8, 3, K);
    c.pts([[6, 15], [8, 15], [6, 16], [8, 16], [7, 16], [9, 16]], hex('#5d7f8c'));
    c.pts([[4, 13], [5, 13]], hex('#b3342c')); // red under the tail
    c.pts([[4, 9], [5, 11]], L);
  });

  sp('hummingbird', 15, 10, (c) => {
    const G = hex('#3f8a5c'),
      L = hex('#62b07a'),
      D = hex('#2a5e40'),
      W = hex('#e4dfd0');
    c.poly([[6, 4], [3, 0], [5, 0], [8, 3]], hex('#c8d4cc')); // the wing, a blur
    c.pts([[4, 1], [6, 3]], hex('#9fb4aa'));
    c.poly([[4, 6], [1, 8], [2, 9], [5, 8]], D); // the tail
    c.oval(3, 4, 8, 8, G);
    c.oval(7, 2, 10, 5, G);
    rim(c, G, L, D);
    c.row(4, 11, 13, hex('#2a2830')); // the needle of a bill
    c.pts([[8, 5], [9, 6], [8, 6]], hex('#b3342c')); // the ruby throat
    c.pts([[6, 7], [7, 7], [7, 8]], W);
    c.set(9, 3, K);
  });

  return S;
};
