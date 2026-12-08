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

  sp('cat-sleeping', 19, 9, (c) => {
    const O = hex('#b8703a'),
      L = hex('#d39350'),
      D = hex('#8a4c26'),
      W = hex('#e0cfae');
    c.oval(1, 1, 17, 8, O); // curled into a loaf
    c.row(1, 6, 12, L);
    c.pts([[4, 2], [5, 2], [13, 2], [14, 2]], L);
    for (const x of [8, 11, 14]) c.line(x, 1, x + 1, 4, D); // the stripes of its back
    c.set(16, 4, D);
    c.oval(1, 3, 8, 8, O); // the head, laid on its paws
    c.poly([[1, 4], [1, 1], [3, 3]], O);
    c.poly([[8, 4], [8, 2], [6, 3]], O);
    c.set(2, 3, PINK);
    c.row(3, 3, 6, L);
    c.pts([[2, 6], [3, 6], [6, 6], [7, 6]], D); // eyes shut
    c.pts([[4, 7], [5, 7]], PINK);
    c.pts([[3, 8], [4, 8], [5, 8], [6, 8]], W);
    c.pts([[4, 4], [5, 4]], D);
    tube(c, [[17, 6], [14, 8], [9, 8]], 0.8, 0.8, D); // the tail wrapped round
    c.pts([[15, 7], [12, 8]], O);
    c.pts([[9, 8], [8, 8]], W);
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
    c.clearRect(5, 2, 10, 3); // open at the top
    c.pts([[5, 3], [10, 3], [4, 3], [11, 3]], GL);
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

  return S;
};
