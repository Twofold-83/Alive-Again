/* Gothic creatures, second half: the crypt, the tower, the old dark house. See be-castle.js. */
module.exports = (k, mk) => {
  const { C, K, hex, mix, blend, dark, lite, rnd, P, vd, fin } = k;
  const ST = C.steel,
    IR = C.iron,
    IRD = C.ironDark,
    SN = C.stone,
    SND = C.stoneDark,
    SNL = C.stoneLight,
    BLK = hex('#24212b'),
    HAB = hex('#3d3530'), // a monk's habit
    FL = C.flame,
    FLL = C.flameLight;

  /*
   * A(slug, name, fn): the creature is drawn by fn(g, r) in coordinates of its own (any, also negative); both
   * pictures are measured and get a canvas that fits, with a free pixel all round for the outline.
   */
  const measure = (fn, r) => {
    const big = k.canvas(200, 200),
      res = fn(k.pen(big, 70, 70), r);
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < 200; y++)
      for (let x = 0; x < 200; x++)
        if (big.get(x, y)) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    const pad = res === false ? 0 : 1;
    return { w: x1 - x0 + 1 + 2 * pad, h: y1 - y0 + 1 + 2 * pad, dx: pad + 70 - x0, dy: pad + 70 - y0 };
  };
  const A = (slug, name, fn) => {
    const a = measure(fn, 0),
      b = measure(fn, 1);
    mk(slug, name, a.w, a.h, (g, r) => (r ? fn(g.at(b.dx, b.dy - (b.h - a.h)), 1) : fn(g.at(a.dx, a.dy), 0)), { uw: b.w, uh: b.h, ux: 0 });
  };
  /** A flame standing on cx, yb, h tall. */
  const flame = (g, cx, yb, h, col = FL, tip = FLL) => {
    const wm = Math.max(1, h / 2.6);
    for (let i = 0; i < h; i++) {
      const t = i / Math.max(1, h - 1),
        hw = t < 0.25 ? wm * (0.6 + t * 1.6) : wm * Math.pow(1 - t, 0.8) * 1.15;
      g.row(yb - i, Math.round(cx - hw), Math.round(cx + hw), col);
      if (t < 0.6 && hw >= 1.2) g.row(yb - i, Math.round(cx - hw * 0.45), Math.round(cx + hw * 0.45), tip);
    }
  };
  /** A shadow on the floor under something that floats (draw it after fin). */
  const shadow = (g, cx, y, hw) => g.row(y, cx - hw, cx + hw, hex('#1a1820'));

  /* ---- the headless coachman ---- */
  A('coachman-lantern-head', 'large tall headless coachman whose head is his lantern caped greatcoat whip coach lamp with a face no head driver of the black coach ghost', (g, r) => {
    const CO = hex('#2c3330'),
      CP = hex('#3a433e'),
      GL = hex('#d9c66a');
    g.man({
      skin: P.ASHEN,
      top: CO,
      legs: hex('#1e2022'),
      shoe: K,
      tl: 14,
      ll: 17,
      coat: CO,
      coatLen: 12,
      head: false,
      hand: hex('#1a181c'),
      arms: { l: r ? 'up' : 'out', r: 'down' },
      over(m, yT, yL) {
        m.rect(3, yT - 1, 12, yT + 4, CP); // the capes of the coat
        m.row(yT + 5, 2, 13, CP);
        m.row(yT + 6, 2, 13, dark(CP));
        m.row(yT + 2, 3, 12, dark(CP));
        m.rect(6, yT - 3, 9, yT - 2, CP); // a collar, and nothing in it
        m.row(yT - 3, 7, 8, K);
        m.pts([[7, yT + 9], [7, yT + 12], [7, yT + 15]], C.brass);
      },
    });
    // the whip
    g.col(14, 14, 26, C.woodDark);
    if (!r) g.pts([[15, 13], [16, 14], [17, 16], [17, 18], [16, 20]], C.woodDark);
    else {
      const c = k.curve([[14, 14], [18, 4], [24, 2], [27, 8], [23, 12]], 6);
      c.forEach(([x, y]) => g.set(x, y, C.woodDark));
    }
    // the lantern that is his head
    const lx = r ? -4 : -8,
      ly = r ? -10 : 18;
    g.rect(lx, ly, lx + 6, ly + 9, IRD);
    g.rect(lx + 1, ly + 1, lx + 5, ly + 8, GL);
    g.row(ly - 1, lx + 1, lx + 5, IR);
    g.rect(lx + 2, ly - 3, lx + 4, ly - 2, IR);
    g.row(ly + 10, lx + 1, lx + 5, IRD);
    g.col(lx + 1, ly + 1, ly + 8, lite(GL));
    g.rect(lx + 1, ly + 3, lx + 2, ly + 4, K);
    g.rect(lx + 4, ly + 3, lx + 5, ly + 4, K);
    if (!r) {
      g.row(ly + 7, lx + 2, lx + 4, K);
      g.col(lx + 3, ly - 6, ly - 4, IR); // it hangs from his fist
    } else {
      g.rect(lx + 2, ly + 6, lx + 4, ly + 8, K);
      g.pts([[lx + 2, ly + 6], [lx + 4, ly + 6]], C.bone);
      flame(g, lx + 3, ly - 4, 4);
      g.pts([[lx - 2, ly + 2], [lx + 8, ly + 5], [lx - 2, ly + 8]], GL);
    }
  });

  /* ---- three skulls grown together ---- */
  A('skulls-three-rolling', 'three skulls grown together rolling cluster of fused skulls small vermin bone ball crypt chattering teeth red eyes', (g, r) => {
    const B = P.BONE;
    if (!r) {
      g.oval(3, 5, 12, 14, P.BONED);
      g.skull(4, 0, B);
      g.skull(0, 8, B);
      g.skull(8, 8, lite(P.BONED));
      g.pts([[7, 9], [8, 10]], vd(B));
    } else {
      g.oval(3, 3, 13, 13, P.BONED);
      g.skull(-1, 0, B, K, P.RED);
      g.skull(9, 1, lite(P.BONED), K, P.RED);
      g.skull(4, 9, B, K, P.RED);
      for (const [x, y] of [[-1, 9], [9, 10], [4, 18]]) {
        g.rect(x + 2, y, x + 5, y + 1, K); // the jaws drop
        g.row(y + 2, x + 1, x + 6, P.BONED);
        g.pts([[x + 2, y + 1], [x + 4, y + 1]], B);
      }
      g.pts([[-4, 17], [-6, 19], [15, 18]], P.BONED); // it sheds teeth as it comes
    }
  });

  /* ---- the weeping statue ---- */
  A('statue-weeping-arms', 'large tall weeping statue with too many arms veiled marble lady on a plinth six arms hands over her face black tears stone mourner', (g, r) => {
    const M = hex('#a5a49c'),
      MD = hex('#7c7b78'),
      ML = hex('#c2c1b6'),
      TR = hex('#2c3438');
    g.box(1, 43, 18, 47, MD); // plinth
    g.rect(2, 41, 17, 42, M);
    g.poly([[6, 12], [13, 12], [16, 40], [3, 40]], M); // the gown
    for (const x of [6, 9, 12]) g.line(x, 20, x - 1 + (x > 9 ? 2 : 0), 40, MD);
    g.col(4, 30, 40, ML);
    g.oval(5, 1, 14, 12, M); // veiled head
    g.poly([[5, 6], [3, 16], [16, 16], [14, 6]], M);
    g.line(5, 5, 3, 16, ML);
    g.rect(7, 4, 12, 10, MD);
    if (!r) {
      g.rect(6, 5, 13, 9, ML); // two hands over the face
      for (const x of [7, 9, 11]) g.col(x, 5, 8, MD);
      g.limb([[3, 15], [4, 10], [6, 8]], 2, M);
      g.limb([[15, 15], [14, 10], [12, 8]], 2, M);
      g.rect(5, 18, 14, 19, ML); // two arms crossed on the breast
      g.rect(5, 21, 14, 22, M);
      g.pts([[5, 18], [14, 21]], MD);
      g.limb([[3, 17], [2, 26], [7, 30]], 2, M); // two more, clasped below
      g.limb([[15, 17], [16, 26], [11, 30]], 2, M);
      g.rect(8, 29, 11, 31, ML);
      g.pts([[8, 10], [8, 12], [11, 11], [11, 14]], TR);
    } else {
      g.rect(8, 6, 9, 7, K);
      g.rect(11, 6, 12, 7, K);
      g.rect(9, 9, 11, 10, K);
      for (const x of [8, 12]) g.col(x, 8, 15 + (x & 3), TR); // the tears are black
      g.pts([[9, 17], [11, 19], [10, 23], [9, 27]], TR);
      for (const d of [0, 1]) {
        const v = d ? g.flip(19) : g;
        v.limb([[4, 14], [-2, 8], [-4, 0]], 2, M);
        v.hand(-6, -1, -1, ML);
        v.limb([[3, 16], [-5, 16], [-10, 12]], 2, M);
        v.hand(-12, 11, -1, ML);
        v.limb([[3, 19], [-3, 25], [-9, 24]], 2, M);
        v.hand(-12, 22, 1, ML);
      }
    }
    g.pts([[5, 36], [14, 30], [3, 45]], C.moss);
  });

  /* ---- the winged skull ---- */
  A('winged-skull', 'winged skull flying deaths head small vermin floats skull with bat wings memento mori crypt carving come alive', (g, r) => {
    const B = P.BONE,
      W = hex('#4a4450'),
      WB = hex('#6a6470');
    if (!r) {
      for (const d of [0, 1]) {
        const v = d ? g.flip(7) : g;
        v.poly([[0, 2], [-4, 0], [-5, 8], [-2, 10], [0, 7]], W); // wings folded round it like a collar
        v.line(-4, 0, -5, 8, WB);
        v.line(-3, 1, -2, 9, WB);
      }
      g.skull(0, 0, B);
    } else {
      g.wing(1, 3, 10, 6, WB, W, -1, 5);
      g.wing(6, 3, 10, 6, WB, W, 1, 5);
      g.skull(0, 0, B, K, P.RED);
      g.rect(2, 9, 5, 10, K);
      g.row(11, 1, 6, P.BONED);
      g.pts([[2, 10], [4, 10]], B);
    }
    fin(g);
    shadow(g, 3, r ? 18 : 14, 3);
    return false;
  });

  /* ---- the clock-tower knight ---- */
  A('clock-knight-hammer', 'large tall clock tower knight automaton with a hammer bronze jack that strikes the hours clockwork dial in his chest winding key verdigris', (g, r) => {
    const BZ = hex('#665a3e'),
      BD = hex('#4a4230'),
      VG = hex('#5f8a72');
    g.rect(-1, 43, 16, 46, IRD); // the turning plate he stands on
    g.row(43, -1, 16, IR);
    g.rect(6, 41, 9, 42, IR);
    g.man({
      skin: BZ,
      top: BZ,
      legs: BD,
      shoe: BD,
      tl: 14,
      ll: 16,
      face: 'none',
      hand: BD,
      arms: r ? 'up' : { l: 'fwd', r: 'down' },
      over(m, yT, yL) {
        m.oval(5, yT + 2, 10, yT + 8, C.bone); // the dial
        m.line(7, yT + 5, 7, yT + 3, K);
        m.line(7, yT + 5, 9, yT + 6, K);
        m.row(yL - 1, 4, 11, BD);
        m.pts([[4, yT + 1], [11, yT + 1], [4, yL - 3], [11, yL - 3], [5, yL + 4], [10, yL + 4]], lite(BZ)); // rivets
        m.pts([[10, yT + 10], [5, yL + 8], [9, yL + 11]], VG);
        m.rect(12, yT + 4, 14, yT + 5, IR); // the key in his back
        m.frame(15, yT + 2, 17, yT + 7, IR);
      },
    });
    g.rect(4, 2, 11, 5, BD); // helm
    g.row(1, 5, 10, BD);
    g.col(7, -2, 0, BD);
    g.set(8, -2, P.RED);
    g.row(6, 4, 11, r ? P.YEL : K); // the visor slit
    g.row(7, 4, 11, K);
    g.pts([[5, 9], [7, 9], [9, 9], [5, 10], [7, 10], [9, 10]], BD);
    if (!r) {
      g.rect(1, 20, 2, 44, C.woodDark); // the hammer grounded
      g.box(-2, 38, 5, 44, IR);
    } else {
      g.rect(-2, -1, 17, 0, C.woodDark); // the hour comes round
      g.box(-8, -5, -1, 4, IR);
      g.pts([[-10, 6], [-11, 8], [-5, 7]], ST);
    }
  });

  /* ---- the worm of the catacomb ---- */
  A('catacomb-worm-monks', 'large long worm of the catacomb monks grown into one long body of brown cowls faces along its sides praying hands for legs crypt monster', (g, r) => {
    const SK = hex('#b9b09a');
    const path = r ? [[5, -5], [9, 4], [17, 11], [27, 9], [37, 12], [47, 14]] : [[4, 10], [13, 8], [23, 12], [33, 8], [42, 12], [48, 14]];
    g.segworm(path, 6, 2.5, HAB, 5);
    const c = k.curve(path, 6);
    for (let i = 7; i < c.length - 4; i += 6) {
      const [x, y] = c[i];
      const t = i / c.length,
        s = t < 0.6 ? 1 : 0;
      g.rect(x - 1 - s, y - 2, x + 1 + s, y + 1, P.NIGHT); // a cowl in every ring
      g.rect(x - s, y - 1, x + s, y + 1, SK);
      g.set(x - s, y - 1, K);
      if (s) g.set(x + 1, y - 1, K);
      if (r) g.set(x, y + 1, K);
      if (y > 2) {
        g.rect(x - 1, 16, x, 17, SK); // and a pair of hands under it
        g.rect(x + 2, 16, x + 3, 17, dark(SK));
        g.col(x, 13, 15, dark(HAB));
      }
    }
    const [hx, hy] = path[0];
    g.oval(hx - 7, hy - 7, hx + 6, hy + 6, HAB); // the first cowl
    g.oval(hx - 6, hy - 5, hx + 2, hy + 5, P.NIGHT);
    g.line(hx - 4, hy - 7, hx + 5, hy - 3, lite(HAB));
    if (!r) {
      g.skullS(hx - 5, hy - 3, SK);
      g.rect(hx - 6, 15, hx - 4, 17, SK);
      g.rect(hx - 1, 15, hx + 1, 17, dark(SK));
    } else {
      g.skullS(hx - 5, hy - 4, SK, P.RED, 1);
      g.rect(hx - 4, hy, hx - 2, hy + 3, K);
      g.pts([[hx - 4, hy], [hx - 2, hy]], SK);
      g.limb([[hx + 2, hy + 6], [hx - 6, hy + 10], [hx - 10, hy + 6]], 2, HAB);
      g.hand(hx - 12, hy + 5, -1, SK);
      g.limb([[hx + 5, hy + 10], [hx - 2, hy + 15], [hx - 7, hy + 13]], 2, HAB);
      g.hand(hx - 9, hy + 12, -1, SK);
    }
  });

  /* -- next -- */
};
