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
  /* -- next -- */
};
