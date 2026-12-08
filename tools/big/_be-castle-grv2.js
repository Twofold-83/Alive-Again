/* Graveyard creatures, second half: the graveyard, the chapel, the crypt. See be-castle.js. */
module.exports = (k, mk) => {
  const { C, K, hex, mix, blend, dark, lite, rnd, P, vd, fin } = k;
  const ST = C.steel,
    IR = C.iron,
    IRD = C.ironDark,
    SN = C.stone,
    SND = C.stoneDark,
    SNL = C.stoneLight,
    MOSS = C.moss,
    GLIM = hex('#b8d6a2'); // the corpse light

  /* ---- the mausoleum that walks ---- */
  mk('mausoleum-walker', 'large tall mausoleum that walks on two great pale arms tomb house crypt door is a mouth one round window eye stone building monster', 32, 48, (g, r) => {
    const PA = hex('#b4ae9c'),
      DR = hex('#4f6a5c');
    const lift = r ? 9 : 0,
      b = g.at(0, -lift);
    // the arms it walks on
    for (const v of [g, g.flip(31)]) {
      if (!r) {
        v.limb([[6, 26], [2, 32], [2, 42]], 3, PA, dark(PA));
        v.rect(1, 43, 5, 46, PA);
        v.pts([[1, 46], [3, 46], [5, 46]], dark(PA));
      } else {
        v.limb([[6, 18], [-1, 26], [0, 42]], 3, PA, dark(PA));
        v.rect(-2, 43, 3, 46, PA);
        v.pts([[-2, 46], [0, 46], [2, 46]], dark(PA));
        v.pts([[0, 26], [-1, 27]], lite(PA));
      }
    }
    if (r) {
      // what hangs under it
      g.rect(8, 37, 23, 39, P.MUD);
      g.strands(8, 23, 39, 1, 5, hex('#6a5a3a'), 4, 2);
      g.strands(9, 23, 39, 0, 3, P.MUD, 6, 3);
    }
    // the house
    b.rect(5, 44, 26, 46, SND);
    b.row(44, 5, 26, SN);
    b.rect(7, 19, 24, 43, SN);
    b.rect(6, 16, 25, 18, SNL);
    b.row(18, 6, 25, SND);
    b.poly([[5, 16], [15, 7], [16, 7], [26, 16]], SN);
    b.line(5, 16, 15, 7, SNL);
    b.rect(15, 2, 16, 7, SNL);
    b.row(4, 13, 18, SNL);
    for (const x of [8, 22]) {
      b.rect(x, 19, x + 1, 43, SNL); // columns
      b.col(x + 1, 19, 43, SND);
    }
    b.pts([[7, 42], [8, 43], [7, 43], [24, 20], [23, 19], [6, 17], [12, 11], [13, 10]], MOSS);
    b.line(20, 24, 22, 33, vd(SN));
    // the round window in the gable
    if (!r) {
      b.oval(13, 10, 18, 15, hex('#22202a'));
      b.pts([[14, 11], [15, 11]], C.glass);
    } else b.bigEye(15.5, 12.5, 3, 3, hex('#9a9a4a'), { slit: true });
    // the door
    b.rect(11, 25, 20, 43, SND);
    b.row(24, 12, 19, SND);
    if (!r) {
      b.rect(12, 26, 19, 43, DR);
      b.row(25, 13, 18, DR);
      b.col(12, 27, 43, lite(DR));
      b.col(15, 26, 43, dark(DR));
      b.col(16, 26, 43, dark(DR));
      b.pts([[13, 30], [18, 30], [13, 37], [18, 37]], C.brass);
      b.pts([[14, 34], [17, 34]], C.brass);
    } else {
      b.rect(12, 26, 19, 43, K);
      b.row(25, 13, 18, K);
      b.pts([[12, 26], [14, 26], [16, 26], [18, 26], [13, 27], [17, 27]], P.BONE); // teeth
      b.pts([[12, 43], [14, 43], [16, 43], [18, 43], [13, 42], [17, 42]], P.BONE);
      b.worm([[16, 38], [14, 46], [12, 52], [9, 55]], 2, 1.2, hex('#8a4a52')); // a tongue to the ground
      b.pts([[14, 31], [17, 33]], GLIM);
    }
  }, { uw: 38, uh: 58 });

  /* ---- the hearse horse ---- */
  mk('hearse-horse', 'large long hearse horse skeleton horse in black funeral cloth plumes bones bone mare undertaker caparison skull undead animal', 48, 32, (g, r) => {
    const B = P.BONE,
      BD = P.BONED,
      CL = hex('#2c2a36'),
      CLL = hex('#444050'),
      PL = hex('#3a3644');
    // legs
    const leg = (pts, far) => {
      g.limb(pts, 2, far ? BD : B, far ? dark(BD) : BD);
      const [x, y] = pts[pts.length - 1];
      g.rect(x - 1, y - 1, x + 2, y, IRD);
    };
    leg([[17, 20], [18, 25], [17, 30]], 1);
    leg([[40, 20], [42, 25], [40, 30]], 1);
    leg(r ? [[12, 20], [7, 22], [6, 27]] : [[12, 20], [11, 25], [12, 30]]);
    leg([[35, 20], [37, 25], [35, 30]]);
    // the tail
    g.strands(43, 45, 12, 8, 14, PL, 3);
    // the cloth
    g.poly([[9, 10], [40, 9], [44, 13], [43, 22], [8, 22], [7, 13]], CL);
    g.line(9, 10, 40, 9, CLL);
    g.line(8, 13, 8, 21, CLL);
    for (const x of [14, 18, 22, 26]) g.line(x, 13, x - 1, 19, CLL); // the ribs show through
    g.rect(8, 22, 43, 23, CL);
    for (let x = 9; x <= 43; x += 4) {
      g.clear(x, 23);
      g.set(x + 2, 24, ST); // tassels
    }
    g.row(21, 8, 43, ST);
    g.pts([[30, 12], [31, 12], [30, 13], [31, 13], [29, 13], [32, 13], [30, 14], [31, 14], [30, 15], [31, 15]], ST); // a cross worked on the cloth
    // neck and head
    const skullH = (h, open) => {
      h.poly([[5, 0], [9, 1], [10, 4], [8, 6], [1, 5], [-2, 4], [-2, 2], [1, 1]], B);
      h.rect(6, 2, 7, 3, K);
      if (r) h.set(6, 3, GLIM);
      h.pts([[-1, 2], [0, 3]], BD);
      h.pts([[-2, 5], [0, 6], [2, 6], [4, 6]], B);
      if (!open) h.row(7, -1, 7, BD);
      else {
        h.limb([[8, 7], [0, 11]], 2, BD, dark(BD));
        h.pts([[1, 9], [3, 8], [5, 7]], B);
      }
    };
    if (!r) {
      g.limb([[11, 10], [7, 12], [5, 15]], 3, B, BD);
      g.pts([[9, 12], [7, 14]], dark(BD));
      // head hanging: drawn down the page
      g.poly([[4, 14], [8, 15], [9, 18], [7, 21], [4, 27], [2, 27], [2, 22], [3, 17]], B);
      g.rect(5, 17, 6, 18, K);
      g.pts([[3, 25], [3, 26]], BD);
      g.col(6, 21, 25, BD);
      g.pts([[5, 26], [5, 24]], B);
      g.worm([[6, 13], [7, 8], [10, 4], [9, 2]], 1.6, 1, PL); // the plume droops
      g.pts([[8, 3], [11, 5], [6, 9]], CLL);
    } else {
      g.limb([[11, 10], [8, 2], [8, -6]], 3, B, BD);
      g.pts([[10, 4], [9, -1], [9, -5]], dark(BD));
      skullH(g.at(1, -14), 1);
      g.worm([[9, -14], [10, -20], [14, -24], [17, -22]], 1.8, 1, PL);
      g.worm([[8, -14], [6, -19], [8, -23]], 1.4, 0.8, PL);
      g.pts([[11, -21], [15, -24], [7, -20]], CLL);
      g.pts([[4, 26], [9, 29], [2, 29]], P.MUD);
    }
  }, { uw: 52, ux: 4, uh: 58 });

  /* ---- the yew ---- */
  mk('yew-faces', 'large tall old yew tree with faces in its bark churchyard yew dark needles red berries branch arms sleeping faces wake tree monster', 32, 48, (g, r) => {
    const BK = hex('#5e4238'),
      BKD = hex('#3f2c28'),
      F1 = hex('#263a2c'),
      F2 = hex('#3a5236');
    // boughs that reach when it wakes
    if (r)
      for (const [v, e] of [[g, 0], [g.flip(31), 1]]) {
        v.limb([[11, 19], [4, 22 + e], [1, 30 + e], [3, 37 + e]], 2, BK, BKD);
        v.pts([[2, 38 + e], [4, 39 + e], [3, 40 + e], [5, 38 + e], [1, 40 + e]], BK);
        v.pts([[5, 21 + e], [1, 28 + e]], F2);
      }
    // the trunk
    g.poly([[11, 46], [12, 32], [10, 20], [12, 14], [19, 14], [21, 20], [20, 32], [22, 46]], BK);
    g.poly([[6, 46], [11, 38], [11, 46]], BK);
    g.poly([[21, 46], [21, 39], [26, 46]], BK);
    g.pts([[4, 46], [5, 46], [27, 46], [28, 46], [15, 46]], BKD);
    for (const [x, y0, y1] of [[13, 15, 24], [18, 16, 28], [12, 30, 44], [16, 26, 33], [20, 34, 45], [15, 40, 46], [8, 43, 46], [24, 43, 46]]) g.col(x, y0, y1, BKD);
    g.col(11, 22, 36, lite(BK));
    // the crown
    g.blob(16, 9, 13, 7, F1, 4, 6);
    g.oval(1, 11, 9, 20, F1);
    g.oval(22, 11, 30, 20, F1);
    g.clearRect(0, 0, 31, 0);
    g.speckle(1, 1, 30, 20, F2, 4, 2);
    g.speckle(1, 1, 30, 20, hex('#1c2a22'), 6, 5);
    g.pts([[5, 14], [12, 5], [20, 8], [26, 15], [9, 10], [24, 6]], P.RED); // berries
    // the faces in the bark
    const faceB = (x, y, w) => {
      if (!r) {
        g.row(y, x, x + 1, K);
        g.row(y, x + w - 1, x + w, K);
        g.row(y - 1, x, x + 1, lite(BK));
        g.row(y - 1, x + w - 1, x + w, lite(BK));
        g.row(y + 3, x + 1, x + w - 1, K);
      } else {
        g.rect(x, y - 1, x + 1, y, K);
        g.rect(x + w - 1, y - 1, x + w, y, K);
        g.set(x + 1, y, GLIM);
        g.set(x + w, y, GLIM);
        g.rect(x + 1, y + 2, x + w - 1, y + 5, K);
        g.pts([[x + 1, y + 2], [x + w - 1, y + 2]], BK);
        g.set(x + (w >> 1), y + 2, P.BONE);
      }
      g.set(x + (w >> 1), y + 1, BKD);
    };
    faceB(13, 18, 5);
    faceB(12, 28, 5);
    faceB(15, 38, 5);
  }, {});

  /* ---- the fog ---- */
  mk('fog-figures', 'large long fog with figures in it graveyard mist bank three pale shapes walking in the fog arms reaching ghost haze', 48, 26, (g, r) => {
    const F = hex('#aebfc4'),
      FL = hex('#d2dcd8'),
      FD = hex('#8497a0'),
      FG = hex('#6f828e');
    const up = r ? 6 : 0;
    // the bank
    g.oval(1, 13, 20, 28, F);
    g.oval(11, 10, 35, 28, F);
    g.oval(27, 14, 46, 28, F);
    if (r) {
      g.oval(-5, 17, 8, 27, F);
      g.oval(4, 8, 30, 20, F);
    }
    g.clearRect(-6, 25, 50, 30);
    for (const x of [5, 6, 18, 31, 32, 40]) g.clear(x, 24);
    for (const x of [6, 19, 33, 12, 26, 44]) g.clear(x, 23 + (x % 2));
    // the figures in it
    const fig = (x, y, tall) => {
      g.oval(x, y, x + 4, y + 4, FD);
      g.rect(x - 1, y + 5, x + 5, y + 6 + tall, FD);
      g.row(y + 5, x, x + 4, FD);
      g.dither(x - 1, y + 7, x + 5, y + 7 + tall, F);
      g.pts([[x + 1, y + 2], [x + 3, y + 2]], r ? K : FG);
      if (r) {
        g.rect(x + 1, y + 1, x + 1, y + 2, K);
        g.rect(x + 3, y + 1, x + 3, y + 2, K);
        g.rect(x + 2, y + 4, x + 2, y + 5, K);
        // arms out of the fog
        g.limb([[x - 1, y + 6], [x - 5, y + 8], [x - 8, y + 6]], 2, FD, FG);
        g.pts([[x - 9, y + 5], [x - 10, y + 6], [x - 9, y + 8], [x - 10, y + 4]], FD);
        g.limb([[x - 1, y + 9], [x - 4, y + 12], [x - 7, y + 12]], 2, FD, FG);
        g.pts([[x - 8, y + 11], [x - 9, y + 12], [x - 8, y + 14]], FD);
      }
    };
    fig(8, 11 - up, 4 + up);
    fig(21, 6 - up, 8 + up);
    fig(35, 12 - up, 4 + up);
    // light on the top of the bank
    for (const [x0, x1, y] of [[5, 12, 14], [15, 19, 11], [28, 32, 12], [33, 34, 15], [40, 44, 16]]) g.row(y + (r && x0 < 30 ? 0 : 0), x0, x1, FL);
    g.pts([[3, 20], [14, 22], [27, 21], [38, 22], [44, 20]], FL);
  }, { uw: 56, ux: 7, uh: 34 });
};
