/* Gothic creatures, first half: the cathedral, the abbey ruin, the old dark house. See be-castle.js. */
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

  /* ---- the gargoyle come down from its gutter ---- */
  A('gargoyle-come-down', 'gargoyle come down from its gutter stone grotesque crouching horned waterspout demon wings spread moss grey monster', (g, r) => {
    if (r) {
      g.wing(17, 8, 17, 13, SNL, SND, 1, 9);
      g.wing(11, 8, 15, 13, SNL, SND, -1, 11);
    } else {
      g.poly([[14, 7], [21, 2], [24, 5], [23, 20], [16, 17]], SND); // the wings folded on its back
      g.line(21, 2, 22, 19, SN);
      g.line(18, 5, 19, 17, SN);
    }
    g.worm([[22, 25], [27, 27], [29, 23], [27, 19]], 1.4, 0.7, SN); // tail
    g.oval(9, 9, 21, 22, SN); // the hunched back
    g.oval(14, 17, 23, 28, SN); // haunch
    g.rect(13, 27, 21, 29, SN);
    g.claws(12, 29, 3, 1, SNL, 1, 2);
    g.row(29, 12, 21, SND);
    g.pts([[12, 29], [14, 29], [16, 29]], SNL);
    g.rect(7, 14, 10, 28, SN); // forearms straight down
    g.rect(11, 16, 13, 28, SND);
    g.rect(5, 28, 10, 29, SN);
    g.pts([[5, 29], [7, 29], [9, 29]], SNL);
    g.col(7, 15, 27, SNL);
    g.pts([[15, 12], [17, 14], [18, 20], [16, 23], [19, 24]], SND); // cracks
    g.pts([[12, 10], [13, 10], [18, 11], [20, 18]], C.moss);
    const hy = r ? -2 : 0; // the head: long jaw, horns
    g.oval(3, 5 + hy, 12, 13 + hy, SN);
    g.rect(0, 9 + hy, 7, 12 + hy, SN); // the snout, a spout
    g.row(9 + hy, 1, 6, SNL);
    g.pts([[4, 4 + hy], [3, 3 + hy], [3, 2 + hy], [2, 1 + hy]], SNL); // horns
    g.pts([[10, 4 + hy], [11, 3 + hy], [12, 2 + hy], [12, 1 + hy]], SND);
    g.pts([[12, 8 + hy], [13, 7 + hy], [13, 9 + hy]], SND); // ear
    if (!r) {
      g.rect(6, 7, 7, 8, K);
      g.row(12, 0, 6, SND);
      g.set(0, 11, K);
      g.col(1, 13, 15, C.water); // it still drips
      g.set(1, 18, C.water);
    } else {
      g.rect(6, 5, 7, 6, K);
      g.set(6, 6, P.YEL);
      g.rect(0, 11, 7, 15, SN);
      g.maw(0, 10, 6, 14, SNL, { in: K });
      g.row(15, 1, 7, SND);
      g.pts([[2, 16], [2, 18], [3, 20], [2, 22]], C.water);
      g.pts([[13, 4], [15, 6]], SND);
    }
  });

  /* ---- the count ---- */
  A('count-bat-faced', 'large tall count thin bat faced nobleman in a high collar black cloak vampire nosferatu long fingers fangs pale ears', (g, r) => {
    const SK = hex('#a9a89a'),
      CL = BLK,
      LIN = hex('#5a2630');
    if (r) {
      // the cloak opens: it is his wings
      g.poly([[5, 14], [-9, 6], [-12, 10], [-10, 24], [-7, 21], [-4, 30], [-1, 26], [3, 34], [5, 30]], CL);
      g.poly([[10, 14], [24, 6], [27, 10], [25, 24], [22, 21], [19, 30], [16, 26], [12, 34], [10, 30]], CL);
      g.line(5, 14, -9, 6, LIN);
      g.line(-9, 6, -10, 23, LIN);
      g.line(-8, 8, -4, 29, LIN);
      g.line(10, 14, 24, 6, LIN);
      g.line(24, 6, 25, 23, LIN);
      g.line(23, 8, 19, 29, LIN);
      g.pts([[-10, 5], [-11, 4], [-9, 4], [25, 5], [26, 4], [24, 4]], SK); // the fingers at the wing tips
    }
    g.poly([[2, 4], [5, 9], [10, 9], [13, 4], [13, 14], [2, 14]], LIN); // the high collar
    g.col(2, 4, 13, CL);
    g.col(13, 4, 13, CL);
    g.pts([[3, 6], [12, 6]], CL);
    g.man({
      skin: SK,
      top: CL,
      legs: CL,
      shoe: K,
      tl: 14,
      ll: 20,
      arms: r ? 'none' : 'long',
      face: 'none',
      body(v, yT, yL) {
        v.col(7, yT + 1, yL - 1, hex('#8a8880')); // a grey shirt front
        v.col(8, yT + 1, yL - 1, hex('#6a6860'));
        v.set(7, yT + 1, P.RED);
      },
    });
    if (!r) {
      g.rect(3, 26, 12, 40, CL); // the cloak hangs to the calf
      g.col(7, 27, 40, dark(CL));
      g.col(3, 26, 40, lite(CL));
      g.ragged(3, 12, 40, 3, 5);
    }
    g.pts([[4, 2], [4, 1], [3, 0], [5, 2], [11, 2], [11, 1], [12, 0], [10, 2], [3, 3], [12, 3]], SK); // ears
    g.pts([[4, 1], [11, 1]], LIN);
    g.rect(5, 5, 6, 6, K);
    g.rect(9, 5, 10, 6, K);
    g.pts([[6, 6], [10, 6]], r ? P.RED : hex('#7a7468'));
    g.pts([[7, 8], [8, 8]], K); // a bat's nose
    g.row(7, 7, 8, dark(SK));
    if (!r) {
      g.row(10, 6, 9, vd(SK));
      g.pts([[6, 11], [9, 11]], C.white);
    } else {
      g.rect(6, 9, 9, 11, K);
      g.pts([[6, 9], [9, 9], [6, 10], [9, 10], [7, 11], [8, 11]], C.white);
      g.row(12, 7, 8, K);
    }
  });

  /* ---- three brides, one head of hair ---- */
  A('brides-one-hair', 'three brides with one head of hair pale women in white shifts joined by black hair sisters vampire brides ghost hair monster', (g, r) => {
    const SK = hex('#c9c2b0'),
      SH = hex('#b9b5a8'),
      HR = hex('#1e1a22');
    // the hair behind them all
    g.rect(1, 3, 36, r ? 20 : 30, HR);
    g.oval(0, -1, 37, 9, HR);
    if (r) {
      for (const [x, y, x2, y2] of [[2, 3, -6, -6], [10, 0, 6, -9], [19, 0, 19, -11], [27, 0, 31, -9], [35, 3, 43, -6], [0, 12, -8, 14], [37, 12, 45, 14]]) {
        g.worm([[x, y + 3], [(x + x2) / 2 + 2, (y + y2) / 2], [x2, y2]], 2, 0.6, HR, HR);
      }
    }
    g.ragged(1, 36, r ? 20 : 30, 6, 4);
    const bride = (x, face, arms, hy) => {
      const v = g.at(x, hy);
      v.man({ skin: SK, top: SH, robe: SH, tl: 9, ll: 11, arms, face, eye: r ? P.RED : K, hand: SK });
      v.rect(4, 2, 11, 4, HR); // the hair comes down over each brow
      v.col(4, 4, 9, HR);
      v.col(11, 4, 10, HR);
      v.pts([[5, 5], [10, 5]], HR);
    };
    bride(0, r ? 'scream' : 'dead', { l: r ? 'reach' : 'down', r: 'none' }, 2);
    bride(22, r ? 'scream' : 'dead', { l: 'none', r: r ? 'out' : 'down' }, 2);
    bride(11, r ? 'grin' : 'calm', r ? 'up' : 'fwd', 0);
    g.pts([[9, 18], [10, 21], [9, 25], [27, 17], [28, 22], [27, 26]], HR); // strands across the shifts
    g.pts([[7, 33], [18, 31], [29, 33]], dark(SH));
  });

  /* ---- the monk with a candle in his cowl ---- */
  A('monk-candle-cowl', 'large tall monk whose cowl holds a candle flame instead of a face hooded friar brown habit faceless fire head wax hands abbey ghost', (g, r) => {
    const WX = P.WAX;
    g.man({
      skin: WX,
      top: HAB,
      robe: HAB,
      tl: 15,
      ll: 21,
      hood: HAB,
      face: 'void',
      hand: WX,
      arms: r ? 'up' : 'hold',
      over(v, yT, yL, yF) {
        v.row(yL - 1, 4, 11, C.straw); // a rope girdle
        v.col(5, yL, yL + 8, C.straw);
        v.pts([[5, yL + 3], [5, yL + 7]], dark(C.straw));
        v.pts([[6, 20], [9, 24], [5, 36], [10, 40], [8, 44]], vd(HAB));
        v.ragged(3, 12, yF, 2, 7);
      },
    });
    if (!r) {
      g.rect(7, 8, 8, 10, WX); // a stub of candle where the face should be
      g.set(8, 9, dark(WX));
      flame(g, 7.5, 7, 3);
      g.pts([[5, 6], [10, 6]], hex('#6a4a2a')); // its light on the cloth
      g.set(7, 12, WX); // wax down the breast
      g.set(7, 14, WX);
    } else {
      g.rect(4, 3, 11, 11, P.NIGHT); // the cowl gapes
      g.rect(6, 8, 9, 11, WX);
      g.row(8, 6, 9, lite(WX));
      g.pts([[6, 12], [6, 13], [9, 12], [8, 14], [8, 16], [6, 16]], WX);
      flame(g, 7.5, 7, 13);
      g.pts([[6, 5], [9, 5]], K); // and the flame has eyes
      g.row(7, 7, 8, K);
      g.pts([[-1, -1], [16, -1], [0, 1], [15, 1]], WX); // the hands are wax too, and run
    }
  });

  /* ---- the organ that howls ---- */
  A('organ-pipe-howler', 'large tall thing of organ pipes that howls walking pipe organ tin pipes with mouths keyboard teeth bellows lungs cathedral monster', (g, r) => {
    const TN = hex('#8a8c8a'),
      BR = C.brass,
      WD = C.woodDark,
      LE = hex('#6a4a3a');
    const hs = [19, 25, 31, 36, 31, 25, 19];
    // the wind chest, with a keyboard for a jaw
    g.rect(1, 30, 28, 36, WD);
    g.row(30, 1, 28, lite(WD));
    g.rect(0, 36, 29, 37, C.wood);
    const jy = r ? 42 : 38;
    if (r) {
      g.rect(3, 38, 26, 41, K);
      g.rect(8, 39, 21, 41, P.GUM);
      g.col(14, 39, 41, dark(P.GUM));
    }
    g.rect(2, jy, 27, jy + 1, C.bone); // the keys
    for (let x = 4; x <= 26; x += 2) g.set(x, jy + 1, K);
    for (let x = 3; x <= 26; x += 3) g.set(x, jy, dark(C.bone));
    g.rect(2, jy + 2, 27, jy + 3, WD);
    // legs: the pedals
    for (const x of [5, 12, 17, 24]) {
      g.rect(x, jy + 4, x + 1, 49, WD);
      g.rect(x - 1, 50, x + 2, 50, C.wood);
    }
    // bellows at the sides
    for (const d of [0, 1]) {
      const v = d ? g.flip(29) : g;
      const w = r ? 5 : 2;
      v.poly([[0, 31], [-w, 28], [-w, 37], [0, 36]], LE);
      v.line(-w + 1, 30, 0, 32, dark(LE));
      v.line(-w + 1, 33, 0, 34, dark(LE));
    }
    hs.forEach((h, i) => {
      const x = 1 + i * 4,
        lean = r ? (i - 3) * 2 : 0,
        top = 30 - h;
      for (let y = 29; y >= top; y--) {
        const xx = x + Math.round((lean * (29 - y)) / h);
        g.row(y, xx, xx + 2, i === 3 ? BR : TN);
        g.set(xx, y, lite(i === 3 ? BR : TN));
        g.set(xx + 2, y, dark(i === 3 ? BR : TN));
      }
      const mx = x + Math.round((lean * 5) / h);
      // each pipe's mouth
      if (!r) g.row(24, mx, mx + 2, K);
      else {
        g.rect(mx, 22, mx + 2, 25, K);
        g.pts([[mx, 22], [mx + 2, 22], [mx + 1, 25]], C.bone);
      }
      const tx = x + lean;
      g.row(top, tx, tx + 2, K);
      if (r) g.pts([[tx + 1, top - 2], [tx + 1 + Math.sign(i - 3), top - 4]], hex('#9a9aa6')); // the howl
    });
    if (r) g.pts([[12, 18], [16, 18]], P.YEL);
  });
  /* ---- the bell with legs ---- */
  A('bell-on-legs', 'bell with legs walking church bell bronze verdigris clapper is a tongue mouth under the rim teeth tolling monster belfry', (g, r) => {
    const BZ = hex('#7d6a3c'),
      VG = hex('#5f8a72'),
      LG = hex('#4a4034');
    const t = r ? -4 : 0;
    // legs like a wading bird's, from under the rim
    if (!r) {
      g.limb([[6, 19], [5, 24], [7, 29]], 2, LG);
      g.limb([[13, 19], [14, 24], [12, 29]], 2, LG);
      g.row(30, 4, 8, LG);
      g.row(30, 10, 14, LG);
    } else {
      g.limb([[6, 16], [1, 22], [4, 29]], 2, LG);
      g.limb([[13, 16], [18, 21], [15, 29]], 2, LG);
      g.row(30, 1, 5, LG);
      g.row(30, 13, 17, LG);
    }
    for (let y = 3; y <= 18; y++) {
      const hw = 4 + (y - 3) * 0.22 + (y > 13 ? (y - 13) * 0.75 : 0);
      g.row(y + t, Math.round(9.5 - hw), Math.round(9.5 + hw), BZ);
      g.set(Math.round(9.5 - hw), y + t, lite(BZ));
      g.set(Math.round(9.5 - hw) + 1, y + t, lite(BZ));
    }
    g.rect(7, t, 12, 2 + t, IR); // the headstock
    g.row(t, 6, 13, IRD);
    g.row(6 + t, 6, 13, dark(BZ));
    g.row(15 + t, 4, 15, dark(BZ));
    g.pts([[12, 8 + t], [13, 11 + t], [7, 12 + t], [11, 13 + t], [5, 17 + t], [14, 17 + t]], VG);
    g.line(11, 3 + t, 12, 9 + t, vd(BZ)); // a crack
    if (!r) {
      g.rect(9, 19, 10, 22, P.GUM); // the clapper hangs out: a tongue
      g.rect(8, 23, 11, 25, P.RAW);
      g.set(8, 23, lite(P.RAW));
    } else {
      g.oval(1, 12, 18, 18, K); // it tips its mouth at you
      for (let x = 3; x <= 16; x += 2) g.set(x, 13 + (x < 5 || x > 14 ? 1 : 0), C.bone);
      for (let x = 4; x <= 15; x += 2) g.set(x, 17, C.bone);
      g.worm([[9, 16], [6, 21], [0, 22], [-4, 18]], 1.6, 1, P.RAW, P.GUM);
      g.rect(5, 3, 6, 4, K);
      g.rect(12, 3, 13, 4, K);
      g.pts([[6, 4], [13, 4]], P.YEL);
    }
  });

  /* ---- the stained-glass saint ---- */
  A('glass-saint-walking', 'large tall stained glass saint that walks flat figure of coloured shards lead lines halo window come down from the cathedral broken glass', (g, r) => {
    const GD = hex('#b99a3a'),
      SK = hex('#c9bfa0'),
      BL = hex('#3f5f86'),
      RD = hex('#8a2f38'),
      GR = hex('#4f7a52'),
      PU = hex('#6a4a7a'),
      AM = hex('#b07a30');
    const sh = [
      [[[1, 11], [6, 11], [6, 16], [0, 16]], BL],
      [[[9, 11], [14, 11], [15, 16], [9, 16]], RD],
      [[[0, 18], [6, 18], [6, 24], [0, 24]], RD],
      [[[9, 18], [15, 18], [15, 24], [9, 24]], BL],
      [[[0, 26], [4, 26], [3, 35], [-1, 35]], GR],
      [[[6, 26], [9, 26], [9, 35], [5, 35]], AM],
      [[[11, 26], [15, 26], [16, 35], [11, 35]], PU],
      [[[-1, 37], [7, 37], [7, 46], [-2, 46]], PU],
      [[[9, 37], [16, 37], [17, 46], [9, 46]], GR],
    ];
    const put = (pts, col, ox, oy) => {
      const q = pts.map(([x, y]) => [x + ox, y + oy]);
      g.poly(q, col);
      g.line(q[0][0], q[0][1], q[3][0], q[3][1], lite(col));
      g.set(q[0][0] + 2, q[0][1] + 2, lite(col));
    };
    sh.forEach(([pts, col], i) => {
      const cx = (pts[0][0] + pts[2][0]) / 2,
        cy = (pts[0][1] + pts[2][1]) / 2;
      put(pts, col, r ? Math.round((cx - 7.5) * 0.45) : 0, r ? Math.round((cy - 30) * 0.12) + (i % 2) : 0);
    });
    const hy = r ? -4 : 0;
    g.oval(2, hy - 1, 13, 9 + hy, GD); // the halo
    g.oval(3, hy, 12, 8 + hy, lite(GD));
    g.oval(5, 1 + hy, 10, 9 + hy, SK);
    g.pts([[4, hy + 1], [11, hy + 1], [7, hy - 1]], GD);
    if (!r) {
      g.row(4, 6, 7, K);
      g.row(4, 9, 9, K);
      g.set(8, 7, dark(SK));
      g.rect(7, 13, 8, 20, SK); // praying hands
      g.set(8, 14, dark(SK));
    } else {
      g.rect(6, hy + 3, 7, hy + 4, K);
      g.rect(9, hy + 3, 9, hy + 4, K);
      g.rect(7, hy + 6, 8, hy + 8, K);
      g.line(5, hy + 1, 8, hy + 5, K); // cracked across
      g.poly([[5, 13], [-6, 8], [-7, 10], [5, 16]], SK); // the arms are long splinters
      g.poly([[10, 13], [21, 6], [22, 8], [10, 16]], SK);
      g.pts([[-9, 6], [-10, 12], [24, 3], [20, 30], [-5, 40], [7, 21]], hex('#d9d38a')); // light through the gaps
      g.pts([[-8, 22], [22, 20]], RD);
    }
    return fin(g) && false;
  });

  /* ---- the reliquary hand ---- */
  A('reliquary-hand', 'reliquary hand jewelled golden relic of a saint running on spider fingers small vermin gold cuff red gem withered crawling hand', (g, r) => {
    const GD = C.gold,
      BN = hex('#b8a888');
    if (!r) {
      g.rect(9, 6, 15, 11, GD); // the cuff
      g.row(6, 9, 15, lite(GD));
      g.row(11, 9, 15, dark(GD));
      g.rect(11, 8, 12, 9, P.RED);
      g.set(14, 8, hex('#4f7a8a'));
      g.rect(3, 6, 9, 10, BN); // the hand lies as it was left, fingers out
      for (const [y, x] of [[5, -4], [7, -5], [9, -4], [11, -2]]) {
        g.rect(x, y, 4, y + 1, BN);
        g.set(x, y + 1, dark(BN));
        g.set(x + 3, y, GD); // rings
      }
      g.rect(5, 3, 6, 6, BN); // the thumb
      g.pts([[1, 6], [1, 8], [1, 10]], dark(BN));
    } else {
      for (const [k0, k1, f] of [[[4, 6], [0, 0], [-3, 12]], [[5, 5], [3, -2], [1, 12]], [[6, 6], [-3, 4], [-6, 12]], [[9, 6], [11, 0], [9, 12]], [[10, 7], [14, 2], [13, 12]]]) {
        g.limb([k0, k1], 2, BN);
        g.limb([k1, f], 2, BN);
        g.set(k1[0], k1[1], GD);
      }
      g.oval(3, 3, 10, 8, BN);
      g.rect(9, 0, 15, 5, GD); // the cuff rears up like a head
      g.row(0, 9, 15, lite(GD));
      g.row(5, 9, 15, dark(GD));
      g.rect(11, 2, 12, 3, P.RED);
      g.set(11, 2, hex('#e8a090'));
      g.set(14, 2, hex('#4f7a8a'));
      g.row(6, 4, 8, K); // a mouth in the palm
      g.pts([[5, 6], [7, 6]], C.bone);
    }
  });

  /* ---- the confessional ---- */
  A('confessional-mouth', 'large tall confessional with a mouth behind its curtain booth of dark oak purple curtain teeth long tongue eyes in the lattice church mimic', (g, r) => {
    const WD = C.woodDark,
      W2 = C.wood,
      CU = hex('#4a2f52');
    g.poly([[-1, 7], [11, 0], [23, 7]], W2);
    g.line(-1, 7, 11, 0, lite(W2));
    g.rect(10, -4, 11, 0, C.brass);
    g.row(-3, 9, 12, C.brass);
    g.box(0, 7, 22, 45, WD);
    g.rect(-1, 44, 23, 46, W2);
    g.row(44, -1, 23, lite(W2));
    for (const x of [2, 17]) {
      g.rect(x, 12, x + 3, 22, K); // the lattices
      g.dither(x, 12, x + 3, 22, W2);
      g.frame(x - 1, 11, x + 4, 23, W2);
      g.rect(x, 27, x + 3, 40, dark(WD));
    }
    g.frame(6, 10, 16, 42, W2);
    if (!r) {
      g.rect(7, 11, 15, 41, CU);
      for (const x of [8, 11, 13]) g.col(x, 12, 41, dark(CU));
      g.col(7, 11, 41, lite(CU));
      g.row(11, 7, 15, C.brass);
      g.pts([[3, 16], [18, 16]], hex('#8a8050')); // something looks through the grille
    } else {
      g.rect(7, 11, 15, 41, K);
      g.col(7, 11, 41, CU);
      g.col(15, 11, 41, dark(CU));
      g.pts([[8, 12], [8, 13], [14, 12], [14, 40], [8, 40]], CU);
      for (let x = 8; x <= 14; x += 2) {
        g.col(x, 11, 13 + (x % 4 ? 1 : 0), C.bone);
        g.col(x + (x < 14 ? 1 : -1), 39 - (x % 4 ? 0 : 1), 41, C.bone);
      }
      g.rect(9, 30, 13, 38, P.GUM);
      g.worm([[11, 34], [10, 42], [3, 45], [-6, 44], [-10, 40]], 2.4, 1.2, P.RAW, P.GUM);
      g.rect(2, 15, 5, 17, K);
      g.rect(17, 15, 20, 17, K);
      g.pts([[3, 16], [4, 16], [18, 16], [19, 16]], P.YEL);
    }
  });

  /* ---- the choir in one surplice ---- */
  A('choir-one-surplice', 'large long choir in one surplice five singers grown into one body many heads many mouths white robe black cassock choristers singing monster', (g, r) => {
    const SK = hex('#c4b8a2'),
      WH = hex('#c9c6b8'),
      CS = BLK;
    const xs = [1, 10, 19, 28, 37],
      up = r ? [5, 11, 3, 13, 7] : [0, 0, 0, 0, 0],
      y0 = [3, 1, 2, 1, 3];
    g.poly([[0, 12], [45, 12], [47, 28], [-2, 28]], WH); // one surplice
    g.row(12, 0, 45, lite(WH));
    for (const x of [4, 9, 15, 22, 30, 36, 41]) g.col(x, 15, 27, dark(WH));
    g.rect(-1, 29, 46, 33, CS);
    g.ragged(-2, 47, 28, 2, 9);
    for (const x of [2, 8, 15, 21, 28, 34, 41]) {
      g.rect(x, 33, x + 2, 34, K); // too many shoes
      g.col(x + 3, 30, 33, dark(CS));
    }
    g.box(14, 17, 31, 23, C.parchment); // one long hymn sheet
    for (const y of [19, 21]) for (let x = 16; x <= 29; x += 2) g.set(x, y + ((x >> 1) % 2 ? 0 : 0), vd(C.parchment));
    g.rect(11, 18, 13, 20, SK);
    g.rect(32, 18, 34, 20, SK);
    xs.forEach((x, i) => {
      const y = y0[i] - up[i];
      g.rect(x + 3, y + 8, x + 4, 12, dark(SK)); // the neck
      if (up[i]) g.col(x + 3, y + 9, 12, SK);
      g.face(x, y, SK);
      g.row(y, x + 1, x + 6, hex('#4a3c30'));
      g.faceOn(g.at(x - 4, y - 3), r ? 'scream' : i % 2 ? 'dead' : 'calm', SK, r ? C.white : K);
      g.row(13, x + 1, x + 6, dark(WH)); // a collar
    });
  });

  /* ---- bats in the shape of a cloak ---- */
  A('bat-cloak', 'bats in the shape of a cloak floating hooded figure made of bats empty hood red eyes swarm vampire shape black wings', (g, r) => {
    const BT = hex('#2a2630'),
      B2 = hex('#45404e');
    const bat = (x, y, s = 1) => {
      g.rect(x + 3, y + 1, x + 4, y + 2, BT);
      g.pts([[x, y], [x + 1, y], [x + 1, y + 1], [x + 2, y + 1], [x + 5, y + 1], [x + 6, y + 1], [x + 6, y], [x + 7, y], [x, y + 1 * s], [x + 7, y + 1 * s]], BT);
      g.pts([[x + 3, y], [x + 4, y]], B2);
    };
    const w = r ? 3 : 0;
    g.poly([[3, 8], [12, 8], [16 + w, 27], [-1 - w, 27]], BT);
    g.oval(2, -1, 13, 10, BT);
    g.oval(4, 2, 11, 9, K);
    g.ragged(-1 - w, 16 + w, 27, 4, 6);
    for (const [x, y] of [[4, 13], [9, 16], [2, 19], [11, 22], [6, 23], [8, 11]]) {
      g.pts([[x, y], [x + 1, y - 1], [x + 2, y], [x + 3, y - 1], [x + 4, y]], B2); // wings folded in the cloth
    }
    g.pts([[5, 14], [7, 14], [10, 18], [12, 18], [3, 21], [5, 21], [7, 25], [9, 25]], hex('#8a3a34'));
    g.pts([[1, 12], [0, 15], [14, 12], [15, 16], [-1, 20], [16, 21]], BT);
    if (!r) g.pts([[6, 5], [9, 5]], hex('#8a3a34'));
    else {
      g.rect(5, 4, 6, 5, P.RED);
      g.rect(9, 4, 10, 5, P.RED);
      g.pts([[6, 7], [8, 7], [10, 7], [7, 8], [9, 8]], C.bone);
      for (const [x, y] of [[-10, 2], [17, 0], [-13, 12], [20, 10], [-9, 21], [19, 20], [3, -7]]) bat(x, y);
      g.poly([[2, 10], [-5, 6], [-6, 9], [1, 14]], BT); // an arm of them reaches
      bat(-10, 8);
    }
    fin(g);
    shadow(g, 7, 31, 6);
    return false;
  });

  /* ---- the wolf in a cassock ---- */
  A('wolf-in-cassock', 'wolf in a cassock priest with a wolf head black soutane white collar prayer book grey fur werewolf parson teeth claws', (g, r) => {
    const FU = P.GREYF,
      CS = BLK;
    const v = r ? g.at(-1, 1) : g;
    g.man({
      skin: FU,
      top: CS,
      robe: CS,
      tl: 11,
      ll: 12,
      head: false,
      hand: FU,
      arms: r ? { l: 'reach', r: 'out' } : 'hold',
      over(m, yT, yL, yF) {
        for (let y = yT + 2; y < yF - 1; y += 3) m.set(7, y, hex('#5a5560')); // buttons
        if (!r) {
          m.rect(6, yT + 3, 9, yT + 7, hex('#5a2630')); // the book
          m.col(6, yT + 3, yT + 7, C.paper);
          m.set(8, yT + 5, C.gold);
        } else {
          m.pts([[2, yT - 1], [3, yT - 2], [12, yT - 1], [13, yT - 2], [1, yT + 1]], FU); // the fur comes through the seams
          m.pts([[-7, yT + 5], [-7, yT + 7], [-6, yT + 8]], C.bone);
        }
        m.ragged(3, 12, yF, r ? 3 : 1, 8);
      },
    });
    v.rect(5, 11, 10, 12, C.white); // the collar
    v.rect(4, 3, 11, 10, FU);
    v.row(2, 5, 10, FU);
    v.pts([[5, 1], [5, 0], [6, 1], [10, 1], [11, 0], [11, 1]], FU); // ears
    v.pts([[5, 1], [10, 1]], P.RAW);
    v.rect(-1, 6, 5, 9, FU); // the muzzle
    v.row(6, 0, 4, lite(FU));
    v.rect(-2, 6, -1, 7, K);
    v.col(11, 4, 10, dark(FU));
    v.pts([[9, 9], [10, 11], [6, 11]], dark(FU));
    v.rect(5, 5, 6, 5, r ? P.YEL : K);
    v.set(4, 4, K);
    if (!r) {
      v.row(9, -1, 4, K);
      v.pts([[0, 9], [2, 9]], C.white);
    } else {
      v.rect(-1, 9, 5, 12, K);
      v.rect(-1, 13, 5, 13, FU);
      v.set(6, 12, FU);
      v.pts([[-1, 9], [1, 9], [3, 9], [0, 12], [2, 12], [4, 12]], C.white);
      v.row(11, 1, 3, P.GUM);
    }
  });

  /* ---- the abbess ---- */
  A('abbess-stitched-mouth', 'abbess with keys and a stitched mouth tall nun black habit white wimple sewn lips ring of iron keys mother superior convent ghost', (g, r) => {
    const SK = hex('#c2bcaa'),
      HB = hex('#201d26'),
      WH = hex('#cfcabb');
    g.man({
      skin: SK,
      top: HB,
      robe: HB,
      tl: 13,
      ll: 17,
      hood: HB,
      face: 'none',
      hand: SK,
      arms: r ? { l: 'up', r: 'long' } : { l: 'down', r: 'long' },
      over(m, yT, yL, yF) {
        m.rect(5, yT, 10, yT + 3, WH); // the wimple's bib
        m.row(yT + 4, 6, 9, WH);
        m.col(8, yT + 6, yT + 10, C.gold); // a cross on a cord
        m.row(yT + 8, 7, 9, C.gold);
        m.row(yL - 1, 4, 11, K);
      },
    });
    g.rect(4, 4, 11, 4, WH);
    g.col(4, 4, 11, WH);
    g.col(11, 4, 11, dark(WH));
    g.rect(5, 5, 10, 11, SK);
    g.rect(6, 6, 7, 7, K);
    g.rect(9, 6, 10, 7, K);
    // the ring of keys
    const kx = r ? -2 : 0,
      ky = r ? -4 : 27;
    for (const [dx, n] of [[0, 5], [2, 7], [4, 4]]) {
      g.col(kx + dx, ky + 2, ky + 2 + n, IR);
      g.set(kx + dx + 1, ky + 2 + n, IR);
      g.set(kx + dx + 1, ky + n, IR);
    }
    g.frame(kx, ky - 1, kx + 4, ky + 2, ST);
    if (!r) {
      g.row(9, 6, 9, K); // the lips are sewn
      g.pts([[6, 8], [8, 8], [7, 10], [9, 10]], hex('#5a3a34'));
    } else {
      g.pts([[7, 7], [10, 7]], C.white);
      g.rect(6, 9, 9, 15, K); // the thread gives: the mouth opens down to her breast
      g.col(5, 9, 15, SK);
      g.col(10, 9, 15, dark(SK));
      g.row(16, 6, 9, SK);
      g.pts([[6, 9], [8, 9], [7, 15], [9, 15]], C.bone);
      g.pts([[6, 11], [9, 12], [6, 13]], hex('#5a3a34')); // the broken stitches
      g.rect(7, 12, 8, 14, P.GUM);
    }
  });

  /* ---- the chandelier of bones ---- */
  A('chandelier-bone-crawler', 'large long chandelier of bones that crawls on arm bones ring of bones and skulls candles broken chain ossuary lamp spider monster', (g, r) => {
    const B = P.BONE,
      BD = P.BONED;
    const ring = [];
    for (let a = 0; a <= 32; a++) ring.push([21.5 + Math.cos((a / 32) * 6.283) * 19, 12 + Math.sin((a / 32) * 6.283) * 4]);
    const lift = r ? 1 : 0;
    // far legs
    for (const x of [12, 30]) g.limb([[x, 14], [x + (x < 20 ? -2 : 2), 20], [x + (x < 20 ? -1 : 1), 25]], 2, BD);
    g.tube(ring, 1.3, 1.3, B, BD);
    // near legs: arm bones, the hands on the floor
    for (const [x, d] of [[5, -1], [38, 1], [20, -1]]) {
      if (r && x === 5) {
        g.limb([[x, 12], [x - 6, 6], [x - 8, -2]], 2, B); // the front ones come up
        g.claws(x - 9, -3, 3, -1, B, 2, 2);
        g.limb([[x + 4, 12], [x, 3], [x - 1, -4]], 2, B);
        g.claws(x - 2, -5, 3, -1, B, 2, 2);
        continue;
      }
      g.limb([[x, 13], [x + d * 3, 19], [x + d * 2, 25]], 2, B);
      g.set(x + d * 3, 19, K);
      g.claws(x + d * 2 - 1, 26, 3, 1, B, 1, 2);
    }
    for (const x of [3, 12, 30, 39, 21]) {
      const y = x === 21 ? 15 : x === 3 || x === 39 ? 11 : 15;
      g.rect(x, y - 5, x + 1, y - 1, P.WAX); // candles
      g.set(x - 1, y - 2, P.WAX);
      if (r) flame(g, x + 0.5, y - 6, 5);
      else {
        g.set(x, y - 6, FL);
        g.set(x, y - 7, FLL);
      }
    }
    g.chain(22, 2 - lift * 3, 30, -6 - lift * 3, IR); // the chain it tore out of the vault
    g.skull(18, 2 - lift * 3, B, K, r ? P.RED : null);
    if (r) {
      g.rect(19, 8, 24, 10, K);
      g.rect(19, 11, 24, 12, B);
      g.pts([[20, 10], [22, 10], [24, 10]], B);
    }
    for (const x of [8, 34]) g.skullT(x, 15, BD); // small skulls strung under the ring
  });

  /* ---- the cathedral rat ---- */
  A('rosary-rat', 'cathedral rat with a rosary for a tail fat grey church rat prayer beads cross small vermin red eyes teeth', (g, r) => {
    const F = hex('#5f5a5c'),
      BE = hex('#3a2a22'),
      BR = C.brass;
    const beads = (pts) => {
      const c = k.curve(pts, 5);
      c.forEach(([x, y], i) => g.set(x, y, i % 2 ? BE : hex('#7a5a40')));
      const [ex, ey] = c[c.length - 1];
      g.col(ex, ey - 1, ey + 2, BR); // the cross on the end
      g.row(ey, ex - 1, ex + 1, BR);
    };
    if (!r) {
      g.oval(4, 3, 14, 9, F);
      g.oval(0, 5, 6, 9, F);
      g.pts([[5, 3], [6, 3], [5, 2]], P.RAW);
      g.set(2, 6, K);
      g.set(-1, 7, P.RAW);
      g.row(10, 4, 6, P.RAW);
      g.row(10, 11, 13, P.RAW);
      g.pts([[7, 5], [10, 4], [12, 6]], dark(F));
      beads([[14, 8], [17, 9], [20, 7], [22, 8]]);
    } else {
      g.oval(5, 2, 12, 12, F); // up on its haunches
      g.oval(2, -2, 8, 4, F);
      g.pts([[7, -3], [8, -3], [7, -4]], P.RAW);
      g.set(4, 0, P.RED);
      g.set(1, 1, P.RAW);
      g.rect(2, 3, 4, 4, K);
      g.pts([[2, 3], [4, 3]], C.white);
      g.rect(2, 6, 5, 7, F);
      g.pts([[1, 6], [1, 8]], P.RAW);
      g.row(13, 4, 7, P.RAW);
      g.row(13, 10, 13, P.RAW);
      g.pts([[8, 5], [10, 8]], dark(F));
      beads([[12, 10], [16, 8], [16, 1], [11, -5], [6, -8]]);
    }
  });

  /* ---- candle moths ---- */
  A('candle-moths', 'candle moths swarm of pale wax moths that carry flames in their tails small vermin candle stub altar insects fire', (g, r) => {
    const WX = P.WAX,
      MD = hex('#8a8068');
    const moth = (x, y, open) => {
      if (open) {
        g.pts([[x - 3, y - 1], [x - 2, y - 1], [x - 2, y], [x - 1, y], [x - 3, y], [x + 1, y], [x + 2, y], [x + 2, y - 1], [x + 3, y - 1], [x + 3, y], [x - 2, y + 1], [x + 2, y + 1]], WX);
        g.pts([[x - 2, y], [x + 2, y]], MD);
      } else g.pts([[x - 1, y], [x + 1, y], [x - 1, y + 1], [x + 1, y + 1]], WX);
      g.col(x, y - 1, y + 1, hex('#4a4034'));
      g.set(x, y + 2, FL);
      if (open) g.set(x, y + 3, FLL);
    };
    g.rect(5, 12, 9, 19, WX); // the stub they hatch from
    g.col(5, 12, 19, lite(WX));
    g.col(9, 13, 19, dark(WX));
    g.pts([[4, 14], [4, 15], [10, 16], [10, 17], [10, 18]], WX);
    g.row(19, 3, 11, dark(WX));
    g.pts([[6, 15], [8, 17], [7, 13]], MD); // grubs in the wax
    if (!r) {
      g.col(7, 10, 11, K);
      flame(g, 7, 9, 3);
      moth(5, 14, 0);
      moth(9, 15, 0);
      moth(1, 7, 1);
    } else {
      g.rect(6, 12, 8, 14, K); // the stub splits open
      for (const [x, y] of [[0, 8], [7, 4], [14, 9], [-4, 0], [12, -1], [4, -5], [18, 3]]) moth(x, y, 1);
    }
  });

  /* -- next -- */
};
