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

  /* ---- the lady with nothing inside ---- */
  A('lady-nobody-inside', 'lady with no reflection empty ball gown and gloves with nobody inside veiled hat hand mirror that holds her face invisible woman ghost dress', (g, r) => {
    const DR = hex('#6a5668'),
      GV = hex('#c9c2b4'),
      VL = hex('#3a3440'),
      SV = hex('#9a9aa2');
    const up = r ? -3 : 0;
    g.poly([[4, 22], [11, 22], [16, 40], [-1, 40]], DR); // the skirt
    g.line(4, 22, -1, 40, lite(DR));
    for (const x of [3, 7, 11]) g.line(x + 1, 25, x, 39, dark(DR));
    g.row(40, -1, 16, dark(DR));
    g.rect(5, 13, 10, 21, DR);
    g.row(21, 5, 10, hex('#3a2a3a'));
    g.rect(2, 13, 4, 17, DR); // puffed sleeves, and nothing in them
    g.rect(11, 13, 13, 17, DR);
    g.row(18, 2, 4, K);
    g.row(18, 11, 13, K);
    g.row(12, 6, 9, K); // the neck of the dress is empty
    g.row(13, 6, 9, dark(DR));
    g.rect(1, 3 + up, 14, 4 + up, VL); // the hat
    g.rect(4, up, 11, 2 + up, VL);
    g.row(2 + up, 4, 11, hex('#5a2630'));
    if (!r) {
      g.oval(4, 4, 11, 11, VL); // the veil hangs as if round a head
      g.dither(4, 5, 11, 11, hex('#4c4654'));
      g.rect(12, 21, 14, 25, GV); // a glove at her side
      g.pts([[12, 26], [14, 26]], GV);
    } else {
      g.pts([[4, 2], [3, 4], [11, 3], [12, 5], [5, 6], [10, 7]], VL); // the veil lifts: no head
      g.rect(15, 14, 19, 16, GV);
      g.pts([[20, 13], [20, 15], [20, 17]], GV);
      g.ragged(-1, 16, 40, 3, 4);
    }
    // the other glove holds the mirror
    const mx = r ? -10 : -6,
      my = r ? 6 : 10;
    g.oval(mx, my, mx + 6, my + 8, SV);
    g.oval(mx + 1, my + 1, mx + 5, my + 7, hex('#b9b6a4'));
    g.rect(mx + 3, my + 9, mx + 3, my + 11, SV);
    g.rect(mx + 2, my + 11, mx + 5, my + 13, GV);
    g.set(mx + 6, my + 12, GV);
    g.pts([[mx + 2, my + 3], [mx + 4, my + 3]], K); // her face is in the glass
    if (!r) g.row(my + 5, mx + 2, mx + 4, hex('#7a6a5a'));
    else {
      g.rect(mx + 2, my + 5, mx + 4, my + 7, K);
      g.pts([[mx + 2, my + 2], [mx + 4, my + 2]], K);
    }
  });

  /* ---- the cloak of masks ---- */
  A('cloak-of-masks', 'masked figure in an opera cloak tricorn hat white mask nobody under the cloak only more masks carnival stranger many faces', (g, r) => {
    const CK = BLK,
      LN = hex('#4a2030'),
      MK = hex('#d6d0c0');
    const mask = (x, y, kind) => {
      g.oval(x, y, x + 5, y + 6, MK);
      g.set(x + 1, y + 1, lite(MK));
      g.pts([[x + 1, y + 2], [x + 4, y + 2]], K);
      if (kind === 0) g.row(y + 4, x + 2, x + 3, K);
      else if (kind === 1) g.pts([[x + 1, y + 4], [x + 2, y + 5], [x + 3, y + 5], [x + 4, y + 4]], K);
      else if (kind === 2) g.pts([[x + 1, y + 5], [x + 2, y + 4], [x + 3, y + 4], [x + 4, y + 5]], K);
      else g.rect(x + 2, y + 4, x + 3, y + 5, K);
    };
    if (!r) {
      g.poly([[3, 11], [12, 11], [16, 38], [-1, 38]], CK);
      g.line(3, 11, -1, 38, lite(CK));
      g.col(7, 14, 38, K);
      g.col(8, 14, 38, LN);
      g.rect(6, 22, 8, 23, MK); // one white glove holds it shut
    } else {
      g.poly([[3, 11], [12, 11], [26, 36], [16, 38], [-1, 38], [-11, 36]], CK);
      g.poly([[5, 13], [10, 13], [20, 35], [-5, 35]], LN);
      g.poly([[6, 14], [9, 14], [15, 34], [0, 34]], K);
      mask(-2, 26, 2);
      mask(5, 16, 3);
      mask(4, 25, 1);
      mask(11, 27, 3);
      mask(-8, 30, 0);
      mask(17, 30, 2);
      g.rect(-13, 33, -11, 35, MK);
      g.rect(26, 33, 28, 35, MK);
    }
    g.ragged(r ? -11 : -1, r ? 26 : 16, 38, 2, 5);
    g.oval(4, 3, 11, 12, K);
    mask(5, 4, r ? 1 : 0);
    g.poly([[1, 3], [14, 3], [11, 0], [4, 0]], CK); // a three-cornered hat
    g.row(3, 0, 15, CK);
    g.row(2, 2, 13, hex('#3a3644'));
    g.pts([[0, 2], [15, 2]], CK);
  });

  /* ---- the spectral hound ---- */
  A('spectral-hound', 'large long spectral hound gaunt pale ghost dog with a sick green light about it ribs showing burning eyes legs fading into mist moor hound', (g, r) => {
    const H = hex('#8fa39a'),
      HD = hex('#66786f'),
      GL = hex('#b8d6a2');
    const hx = r ? -6 : 0,
      hy = r ? 4 : 0;
    g.worm([[38, 10], [44, 8], [47, 3]], 1.4, 0.7, H); // tail
    for (const [x, d] of [[14, -1], [19, 1], [33, -1], [38, 1]]) {
      const f = r ? d * 4 * (x < 25 ? -1.5 : 1) : d;
      g.limb([[x, 14], [x + f * 0.5, 20], [x + f, 27]], 3, x === 19 || x === 38 ? HD : H);
      g.dither(Math.min(x, x + f) - 1, 22, Math.max(x, x + f) + 4, 27, HD);
      for (let xx = Math.min(x, x + f) - 1; xx <= Math.max(x, x + f) + 4; xx++) if ((xx + 1) % 2) g.clear(xx, 27);
    }
    g.oval(11, 5, 24, 18, H); // the deep chest
    g.oval(20, 6, 40, 14, H);
    g.poly([[22, 14], [36, 12], [38, 14], [30, 16]], H);
    for (const x of [14, 17, 20, 23]) g.line(x, 8, x - 1, 16, HD); // ribs
    g.line(13, 5, 38, 7, lite(H));
    g.worm([[13, 8], [8 + hx / 2, 6 + hy / 2], [5 + hx, 5 + hy]], 3, 2.5, H);
    g.rect(1 + hx, 2 + hy, 8 + hx, 8 + hy, H); // the head
    g.rect(-5 + hx, 4 + hy, 1 + hx, 7 + hy, H);
    g.row(4 + hy, -5 + hx, 0 + hx, lite(H));
    g.set(-5 + hx, 4 + hy, K);
    g.pts([[7 + hx, 1 + hy], [8 + hx, 0 + hy], [8 + hx, 1 + hy], [9 + hx, 2 + hy]], HD); // ear
    g.rect(3 + hx, 3 + hy, 4 + hx, 4 + hy, K);
    g.set(3 + hx, 4 + hy, GL);
    if (!r) {
      g.row(8, -4, 1, HD);
      g.pts([[-3, 8], [-1, 8]], C.white);
    } else {
      g.rect(-5 + hx, 8 + hy, 1 + hx, 11 + hy, K);
      g.rect(-4 + hx, 12 + hy, 2 + hx, 12 + hy, H);
      g.pts([[-5 + hx, 8 + hy], [-3 + hx, 8 + hy], [-1 + hx, 8 + hy], [-4 + hx, 11 + hy], [-2 + hx, 11 + hy], [0 + hx, 11 + hy]], C.white);
      g.row(10 + hy, -3 + hx, -1 + hx, P.GUM);
    }
    fin(g);
    const rr = rnd(7);
    for (let i = 0; i < (r ? 26 : 12); i++) {
      const x = Math.round(-6 + rr() * 54),
        y = Math.round(-4 + rr() * 30);
      if (!g.get(x, y) && !g.get(x + 1, y) && !g.get(x - 1, y) && !g.get(x, y + 1) && !g.get(x, y - 1)) g.set(x, y, GL); // the light about it
    }
    if (r) for (const x of [14, 18, 22, 26, 30]) g.col(x, 1, 3, GL);
    return false;
  });

  /* ---- the spire climber ---- */
  A('spire-climber', 'large tall spire climber long thin thing wrapped round a stone pinnacle steeple crawler coiled limbs pale eyes cathedral roof monster', (g, r) => {
    const CR = hex('#3e3c48'),
      CL = hex('#5a5866');
    g.poly([[6, 0], [7, 0], [11, 44], [2, 44]], SN); // the pinnacle
    g.line(6, 0, 2, 44, SNL);
    for (let y = 6; y < 42; y += 6) {
      g.pts([[5 - Math.round(y / 11) - 1, y], [8 + Math.round(y / 11) + 1, y]], SND); // crockets
      g.row(y + 3, 6 - Math.round(y / 11), 7 + Math.round(y / 11), SND);
    }
    g.rect(5, -3, 8, -1, SN);
    g.rect(6, -5, 7, -4, SN);
    g.box(0, 44, 13, 47, SND);
    for (let y = 38; y >= (r ? 20 : 14); y -= 7) g.tube([[1, y], [6, y - 2], [12, y - 5]], 1.8, 1.8, CR, K); // the coils
    g.pts([[0, 39], [0, 32], [13, 26], [13, 19]], CL);
    if (!r) {
      g.oval(2, 6, 9, 12, CR); // the head rests near the top, looking down
      g.pts([[3, 9], [6, 9]], P.EYE);
      g.limb([[3, 13], [0, 17], [2, 21]], 2, CR);
      g.claws(1, 22, 3, 1, CL, 1, 2);
      g.limb([[9, 12], [12, 8], [10, 4]], 2, CR);
      g.claws(8, 3, 3, -1, CL, 1, 2);
    } else {
      g.worm([[6, 16], [1, 8], [-6, 6], [-11, 11]], 2, 1.6, CR, K); // it leans out a very long way
      g.oval(-17, 9, -9, 16, CR);
      g.rect(-15, 11, -14, 12, P.EYE);
      g.rect(-12, 11, -11, 12, P.EYE);
      g.pts([[-15, 12], [-12, 12]], K);
      g.rect(-15, 14, -11, 15, K);
      g.pts([[-15, 14], [-13, 14], [-11, 14]], C.bone);
      g.limb([[3, 18], [-6, 20], [-12, 28]], 2, CR);
      g.claws(-14, 29, 3, 1, CL, 2, 2);
      g.limb([[2, 26], [-4, 32], [-8, 40]], 2, CR);
      g.claws(-10, 41, 3, 1, CL, 2, 2);
      g.limb([[10, 14], [15, 8], [13, 2]], 2, CR);
      g.claws(11, 1, 3, -1, CL, 1, 2);
    }
  });

  /* ---- the stoup ---- */
  A('stoup-tongue', 'holy water stoup with a tongue small stone basin on a stem that licks vermin mimic font teeth round the rim eye', (g, r) => {
    g.poly([[0, 3], [11, 3], [9, 8], [2, 8]], SN);
    g.row(3, 0, 11, SNL);
    g.row(4, 1, 10, hex('#3f6074'));
    g.rect(4, 9, 7, 13, SN);
    g.col(4, 9, 13, SNL);
    g.rect(2, 14, 9, 15, SND);
    g.pts([[3, 6], [8, 7]], C.moss);
    if (!r) {
      g.rect(1, 3, 2, 5, P.RAW); // the tip of it over the rim
      g.set(1, 6, P.GUM);
      g.set(7, 4, C.glassLight);
    } else {
      for (let x = 0; x <= 11; x += 2) g.col(x, 1, 2, C.bone);
      g.row(4, 1, 10, K);
      g.worm([[6, 4], [8, -3], [3, -8], [-3, -5], [-4, 0]], 1.7, 1, P.RAW, P.GUM);
      g.rect(5, 10, 6, 11, P.EYE);
      g.set(5, 11, K);
      g.pts([[-2, 4], [-3, 7], [13, 5]], hex('#3f6074'));
    }
  });

  /* ---- the book that prays ---- */
  A('praying-book', 'book that prays prayer book with a withered hand for a bookmark small vermin walking missal pages mouth muttering breviary', (g, r) => {
    const LE = hex('#5a2630'),
      PG = C.paper,
      SK = hex('#a89a80');
    if (!r) {
      g.rect(0, 3, 13, 9, LE);
      g.row(3, 0, 13, lite(LE));
      g.rect(1, 5, 13, 7, PG);
      g.row(6, 2, 13, dark(PG));
      g.col(0, 3, 9, dark(LE));
      g.rect(5, 3, 6, 4, C.gold);
      g.rect(-3, 6, 0, 7, SK); // the hand hangs out between the pages
      g.pts([[-4, 8], [-2, 8], [-1, 9], [-4, 6]], SK);
    } else {
      g.poly([[-1, 0], [5, 3], [5, 14], [-1, 12]], LE); // it stands open and the pages are a mouth
      g.poly([[8, 3], [14, 0], [14, 12], [8, 14]], LE);
      g.poly([[1, 2], [5, 4], [5, 13], [1, 11]], PG);
      g.poly([[8, 4], [12, 2], [12, 11], [8, 13]], PG);
      g.rect(6, 3, 7, 14, K);
      for (let y = 4; y <= 12; y += 2) {
        g.set(5, y, C.bone);
        g.set(8, y + 1, C.bone);
        g.row(y + 1, 2, 3, dark(PG));
        g.row(y, 10, 11, dark(PG));
      }
      g.limb([[6, 8], [1, 12], [-5, 8]], 2, SK);
      g.hand(-8, 7, -1, SK);
      g.pts([[3, 6], [10, 5]], P.RED); // two eyes among the rubrics
    }
  });

  /* ---- the raven with a skull for a head ---- */
  A('raven-skull-head', 'raven with a skull for a head black bird bare bone bird skull long beak small vermin carrion crow omen of death', (g, r) => {
    const RV = hex('#22202a'),
      SH = hex('#3c3a4a');
    if (r) {
      g.wing(10, 6, 12, 8, SH, RV, 1, 6);
      g.wing(6, 6, 9, 8, SH, RV, -1, 7);
    }
    g.oval(4, 5, 13, 13, RV);
    g.poly([[11, 9], [18, 13], [17, 15], [10, 13]], RV); // tail
    if (!r) {
      g.line(7, 7, 13, 11, SH);
      g.line(8, 9, 14, 12, SH);
    }
    g.col(7, 14, 16, hex('#4a4034'));
    g.col(10, 14, 16, hex('#4a4034'));
    g.row(17, 5, 7, hex('#4a4034'));
    g.row(17, 9, 11, hex('#4a4034'));
    const y = r ? -1 : 0;
    g.oval(1, 1 + y, 7, 7 + y, P.BONE);
    g.rect(-4, 4 + y, 2, 5 + y, P.BONE);
    g.row(6 + y, -2, 2, P.BONED);
    g.set(-5, 5 + y, P.BONED);
    g.rect(3, 3 + y, 4, 4 + y, K);
    g.pts([[5, 8], [4, 9], [6, 9]], RV); // a ruff of feathers where bone meets bird
    if (r) {
      g.set(4, 4 + y, P.RED);
      g.rect(-3, 6 + y, 1, 7 + y, K);
      g.row(8 + y, -3, 2, P.BONED);
      g.pts([[-9, 10], [20, 3], [15, 17]], RV); // feathers
    }
  });

  /* ---- the censer wraith ---- */
  A('censer-wraith', 'censer wraith smoke with a face rising from a swinging censer floating incense ghost brass thurible on chains smoke hands', (g, r) => {
    const SM = hex('#8e8e98'),
      SL = hex('#b4b4ba'),
      BR = C.brass;
    const cx = r ? -5 : 4,
      cy = r ? 24 : 26;
    if (!r) {
      g.oval(1, 0, 14, 10, SM);
      g.oval(3, 1, 11, 6, SL);
      g.worm([[3, 9], [0, 16], [2, 24]], 1.8, 0.8, SM, SM);
      g.worm([[12, 9], [15, 17], [12, 25]], 1.8, 0.8, SM, SM);
      g.row(5, 4, 5, K);
      g.row(5, 9, 10, K);
      g.row(8, 6, 8, dark(SM));
    } else {
      g.blob(7, 2, 10, 8, SM, 4, 6);
      g.oval(1, -3, 12, 4, SL);
      g.rect(3, 0, 5, 2, K);
      g.rect(9, 0, 11, 2, K);
      g.pts([[4, 1], [10, 1]], FL);
      g.oval(5, 5, 9, 10, K);
      g.worm([[-1, 6], [-9, 4], [-14, 10]], 2.4, 1.4, SM, SM);
      g.hand(-17, 11, 1, SL);
      g.worm([[15, 6], [21, 10], [22, 18]], 2.4, 1.4, SM, SM);
      g.hand(21, 19, 1, SL);
      g.worm([[7, 10], [5, 18], [0, 22]], 2.5, 1, SM, SM);
    }
    g.chain(7, 10, cx + 1, cy, IR);
    g.chain(8, 10, cx + 6, cy, IR);
    g.oval(cx, cy, cx + 7, cy + 7, BR); // the censer
    g.row(cy + 3, cx, cx + 7, dark(BR));
    g.pts([[cx + 2, cy + 2], [cx + 4, cy + 2], [cx + 6, cy + 2]], r ? FLL : FL);
    g.set(cx + 1, cy + 1, lite(BR));
    g.rect(cx + 2, cy + 8, cx + 5, cy + 8, dark(BR));
    if (r) g.pts([[cx - 2, cy - 1], [cx - 3, cy + 4], [cx + 9, cy + 9]], FL);
    fin(g);
    shadow(g, 7, 38, 5);
    return false;
  });

  /* ---- the misericord imp ---- */
  A('misericord-imp', 'misericord imp small carved oak imp from under a choir seat wooden grotesque squatting grinning vermin holds a ledge on its head', (g, r) => {
    const W = C.wood,
      WD = C.woodDark,
      WL = C.woodLight;
    const y = r ? -3 : 0;
    g.rect(-1, y - (r ? 4 : 0), 12, y + 1 - (r ? 4 : 0), WD); // the ledge it was carved to carry
    g.row(y - (r ? 4 : 0), -1, 12, WL);
    g.oval(1, 2 + y, 10, 10 + y, W); // all head
    g.pts([[0, 3 + y], [-1, 2 + y], [11, 3 + y], [12, 2 + y]], W); // ears
    g.line(2, 3 + y, 9, 3 + y, WL);
    g.rect(3, 5 + y, 4, 6 + y, K);
    g.rect(7, 5 + y, 8, 6 + y, K);
    g.pts([[4, 6 + y], [8, 6 + y]], P.EYE);
    g.set(5, 7 + y, WD);
    if (!r) {
      g.row(8, 2, 9, K);
      g.pts([[3, 8], [5, 8], [7, 8]], P.BONE);
      g.rect(2, 11, 4, 13, W); // squat legs
      g.rect(7, 11, 9, 13, W);
      g.row(13, 1, 4, WD);
      g.row(13, 7, 10, WD);
      g.col(0, 2, 6, W); // arms up under the ledge
      g.col(11, 2, 6, WD);
    } else {
      g.rect(2, 8 + y, 9, 10 + y, K);
      g.pts([[2, 8 + y], [4, 8 + y], [6, 8 + y], [8, 8 + y], [3, 10 + y], [7, 10 + y]], P.BONE);
      g.rect(5, 9 + y, 6, 12 + y, P.GUM);
      g.limb([[3, 8], [1, 10], [2, 13]], 2, W);
      g.limb([[8, 8], [10, 10], [9, 13]], 2, WD);
      g.row(13, 0, 3, WD);
      g.row(13, 8, 11, WD);
      g.limb([[0, 4 + y], [-3, 2 + y], [-4, -2 + y]], 2, W);
      g.limb([[11, 4 + y], [14, 2 + y], [15, -2 + y]], 2, WD);
      g.claws(-5, -3 + y, 3, -1, WL, 1, 2);
      g.claws(13, -3 + y, 3, -1, WL, 1, 2);
    }
  });

  /* -- next -- */
};
