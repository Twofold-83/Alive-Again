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

  /* a crow sitting, looking left (6 x 4), and one on the wing */
  const CROW = hex('#1c1b24'),
    CROW2 = hex('#3c3b50');
  const crowSit = (g, x, y) => {
    g.rect(x + 1, y + 1, x + 4, y + 3, CROW);
    g.rect(x + 1, y, x + 2, y + 1, CROW);
    g.set(x + 5, y + 3, CROW);
    g.row(y + 2, x + 2, x + 3, CROW2);
    g.set(x, y + 1, P.BONE);
    g.set(x + 1, y, P.EYE);
  };
  const crowFly = (g, x, y, up) => {
    g.rect(x, y, x + 2, y + 1, CROW);
    g.set(x + 3, y + 1, CROW);
    g.line(x + 1, y, x - 1, y + (up ? -3 : 3), CROW);
    g.line(x + 1, y, x + 4, y + (up ? -3 : 2), CROW2);
    g.line(x + 2, y, x + 5, y + (up ? -3 : 2), CROW);
    g.set(x - 1, y, P.BONE);
    g.set(x, y, P.EYE);
  };

  /* ---- the coffin that crawls ---- */
  mk('coffin-crawler', 'large long coffin that crawls on pale arms lid ajar eyes in the dark casket wooden box hands shroud tongue undead monster', 48, 20, (g, r) => {
    const WD = hex('#553a2c'),
      WL = hex('#76563c'),
      BR = hex('#a8883a'),
      AR = P.PALE;
    for (const x of [16, 28, 40]) {
      g.limb([[x, 13], [x + 1, 17]], 2, dark(AR), vd(AR));
      g.row(18, x - 1, x + 2, dark(AR));
    }
    g.rect(6, 8, 45, 14, WD);
    g.row(8, 6, 45, lite(WD));
    g.row(14, 6, 45, vd(WD));
    g.row(11, 7, 44, dark(WD));
    g.col(45, 8, 14, dark(WD));
    for (const x of [22, 34]) {
      g.frame(x, 10, x + 3, 12, BR);
      g.set(x, 10, lite(BR));
    }
    g.row(7, 6, 45, K);
    if (!r) {
      g.rect(5, 5, 46, 6, WL);
      g.row(5, 5, 46, lite(WL));
      g.pts([[9, 7], [12, 7]], GLIM);
      for (const x of [11, 24, 37]) {
        g.limb([[x, 8], [x - 3, 6], [x - 4, 12], [x - 3, 17]], 2, AR, dark(AR));
        g.pts([[x - 5, 18], [x - 3, 18], [x - 1, 18]], AR);
      }
    } else {
      for (let x = 5; x <= 46; x++) {
        const y = 5 - Math.round(((46 - x) * 11) / 41);
        g.col(x, y + 2, 7, K);
        g.col(x, y, y + 1, WL);
        g.set(x, y, lite(WL));
        if (x < 30 && x % 3 === 0) g.set(x, y + 2, P.BONE); // the coffin nails
      }
      for (const x of [7, 10, 13, 16, 19]) g.set(x, 7, P.BONE);
      for (const [x, y] of [[10, 1], [19, 3], [27, 5]]) g.pts([[x, y], [x + 3, y]], GLIM);
      g.worm([[14, 6], [6, 8], [1, 13], [-3, 16]], 2, 1, P.SHROUD);
      for (const x of [24, 37]) {
        g.limb([[x, 8], [x - 3, 6], [x - 4, 12], [x - 3, 17]], 2, AR, dark(AR));
        g.pts([[x - 5, 18], [x - 3, 18], [x - 1, 18]], AR);
      }
      g.limb([[11, 9], [6, 2], [-1, 3]], 2, AR, dark(AR));
      g.pts([[-2, 2], [-3, 3], [-2, 5], [-3, 1]], AR);
      g.limb([[9, 12], [3, 9], [-2, 10]], 2, AR, dark(AR));
      g.pts([[-3, 9], [-4, 10], [-3, 12]], AR);
    }
  }, { uw: 56, ux: 6, uh: 28 });

  /* ---- a parliament of crows in the shape of a man ---- */
  mk('crow-parliament-man', 'parliament of crows in the shape of a man figure made of black birds beaks eyes feathers bursts apart flock rooks nothing inside one eye monster', 22, 38, (g, r) => {
    // the legs stay
    g.rect(6, 25, 9, 35, CROW);
    g.rect(12, 25, 15, 35, CROW);
    g.rect(5, 35, 9, 36, CROW);
    g.rect(11, 35, 15, 36, CROW);
    g.rect(5, 20, 16, 26, CROW);
    for (const [x, y] of [[6, 28], [12, 31], [7, 33], [13, 26], [9, 22]]) {
      g.set(x, y, P.BONE);
      g.set(x + 1, y - 1, P.EYE);
      g.row(y + 1, x + 1, x + 2, CROW2);
    }
    g.pts([[4, 27], [10, 29], [16, 30], [4, 33], [16, 34], [10, 34]], CROW);
    if (!r) {
      g.oval(7, 2, 14, 9, CROW);
      g.rect(6, 11, 15, 20, CROW);
      g.row(10, 8, 13, CROW);
      g.rect(1, 11, 20, 13, CROW);
      g.rect(1, 12, 3, 25, CROW);
      g.rect(18, 12, 20, 25, CROW);
      g.pts([[0, 16], [0, 21], [21, 15], [21, 22], [6, 3], [15, 4], [3, 10], [18, 10], [2, 26], [19, 26], [10, 1], [12, 1]], CROW);
      for (const [x, y] of [[6, 5], [9, 14], [1, 15], [12, 17], [1, 21], [7, 18], [17, 14], [10, 7], [18, 20]]) {
        g.set(x, y, P.BONE);
        g.set(x + 1, y - 1, P.EYE);
        g.row(y + 1, x + 1, x + 3, CROW2);
      }
      g.pts([[12, 4], [14, 18], [18, 20]], CROW2);
    } else {
      g.ragged(5, 16, 20, 2, 7);
      g.rect(6, 19, 15, 20, CROW);
      g.pts([[5, 18], [8, 17], [12, 18], [16, 17], [10, 16]], CROW);
      g.bigEye(10, 11, 3, 3, P.YEL, { k: 0.5 });
      crowFly(g, 3, 4, 1);
      crowFly(g, 13, 2, 0);
      crowFly(g, 8, -3, 1);
      crowFly(g, -5, 10, 0);
      crowFly(g, 19, 9, 1);
      crowFly(g, -3, 19, 1);
      crowFly(g, 18, 17, 0);
      crowFly(g, 0, -4, 0);
      crowFly(g, 18, -4, 1);
      crowSit(g, 2, 14);
      crowSit(g, 14, 12);
    }
  }, { uw: 34, ux: 7, uh: 46 });

  /* ---- the sexton with a lantern for a head ---- */
  mk('lantern-head-sexton', 'sexton with a lantern for a head churchyard keeper iron lamp head flame with a face black coat hand bell fire monster', 16, 36, (g, r) => {
    const CO = hex('#2c2a34'),
      GLD = hex('#8a742e'),
      OR = C.flame;
    const bell = (x, y) => {
      g.rect(x + 1, y, x + 2, y, IR);
      g.rect(x, y + 1, x + 3, y + 3, hex('#a8883a'));
      g.col(x, y + 1, y + 3, hex('#c8a84a'));
      g.set(x + 2, y + 4, IRD);
    };
    g.man({ head: false, top: CO, coat: CO, coatLen: 8, legs: P.BLACK, hand: P.DEADF, tl: 11, ll: 12, arms: r ? { l: 'reach', r: 'out' } : { l: 'down', r: 'down' } });
    g.pts([[8, 15], [8, 18], [8, 21]], IR);
    if (r) bell(-7, 20);
    else bell(0, 24);
    // the lantern
    g.rect(7, 11, 8, 12, IRD);
    g.rect(5, 10, 10, 11, IR);
    g.rect(3, 4, 12, 9, r ? P.YEL : GLD);
    g.frame(3, 3, 12, 10, IR);
    g.col(3, 3, 10, lite(IR));
    g.row(2, 4, 11, IR);
    g.row(1, 7, 8, IRD);
    if (!r) {
      g.col(6, 4, 9, IR);
      g.col(9, 4, 9, IR);
      g.rect(7, 7, 8, 8, C.flameLight);
      g.set(7, 6, OR);
      g.pts([[4, 4], [10, 4]], lite(GLD));
    } else {
      g.rect(4, 4, 11, 9, C.flameLight);
      g.pts([[6, 6], [9, 6]], K);
      g.rect(6, 8, 9, 9, K);
      g.pts([[6, 8], [8, 8]], P.YEL);
      // the door is open and the fire is out of it
      g.col(13, 3, 10, IR);
      g.col(14, 4, 9, IRD);
      for (const [x, y0, y1, c] of [[6, -4, 1, OR], [7, -7, 1, OR], [8, -5, 1, P.YEL], [9, -3, 1, OR], [5, -1, 1, OR], [10, 0, 1, OR], [3, 3, 7, OR], [2, 4, 5, OR], [7, -3, 0, P.YEL]]) g.col(x, y0, y1, c);
      g.pts([[5, -4], [9, -6], [1, 2]], OR);
    }
  }, { uw: 30, ux: 8, uh: 44 });

  /* ---- the bride buried too soon ---- */
  mk('bride-buried-too-soon', 'bride buried too soon dead bride in a yellowed wedding dress veil withered bouquet earth fingers worn to the bone clawing undead woman ghost', 16, 36, (g, r) => {
    const DR = hex('#b9b196'),
      VE = hex('#d8d4c4'),
      SK = P.CORPSE,
      HR = hex('#3a3028');
    g.man({ skin: SK, top: DR, robe: DR, hand: P.BONE, tl: 10, ll: 13, face: r ? 'scream' : 'dead', arms: r ? { l: 'up', r: 'up' } : { l: 'hold', r: 'hold' } });
    g.speckle(3, 27, 12, 34, P.MUD, 3, 4);
    g.speckle(4, 14, 11, 26, P.MUD, 9, 2);
    g.ragged(3, 12, 34, 2, 5);
    g.row(21, 5, 10, dark(DR));
    // hair
    g.row(2, 5, 10, HR);
    g.row(3, 4, 11, HR);
    g.pts([[4, 4], [11, 4]], HR);
    if (!r) {
      // the veil is down
      g.rect(4, 1, 11, 2, VE);
      g.col(3, 2, 17, VE);
      g.col(12, 2, 17, dark(VE));
      g.col(2, 10, 16, VE);
      g.col(13, 10, 16, dark(VE));
      for (let y = 3; y <= 12; y++) for (let x = 4; x <= 11; x++) if ((x + y) % 2 === 0) g.set(x, y, VE);
      g.rect(5, 6, 6, 6, K);
      g.rect(9, 6, 10, 6, K);
      g.row(9, 6, 9, vd(SK));
      // what is left of the flowers
      g.pts([[6, 15], [8, 14], [9, 15], [7, 14]], hex('#6a5a3a'));
      g.pts([[6, 14], [9, 14], [7, 13]], hex('#8a7a5a'));
      g.col(7, 17, 20, hex('#4a4a30'));
      g.col(8, 17, 19, hex('#5a5a38'));
    } else {
      g.rect(4, 1, 12, 2, VE);
      g.col(12, 2, 20, VE);
      g.col(13, 3, 22, dark(VE));
      g.col(14, 6, 19, dark(VE));
      g.pts([[5, 5], [6, 5], [9, 5], [10, 5]], K);
      g.pts([[6, 6], [10, 6]], GLIM);
      g.pts([[-3, 3], [18, 5], [0, 17], [15, 24], [-1, 26]], P.MUD);
      g.pts([[6, 34], [9, 33]], hex('#6a5a3a'));
    }
  }, { uw: 24, ux: 4, uh: 40 });

  /* ---- the ash out of the urn ---- */
  mk('urn-ash-figure', 'ash figure out of an urn cremation urn bronze vessel grey ashes rise into a tall shape ember eyes cinders dust ghost monster', 16, 16, (g, r) => {
    const BZ = hex('#5e6e62'),
      ASH = hex('#9a9690'),
      AD = hex('#6e6a68');
    if (r) {
      // the column of ash
      g.worm([[7, 4], [10, -3], [6, -10], [8, -16]], 2, 4.5, ASH, AD);
      g.worm([[4, -15], [-2, -12], [-5, -5], [-4, 0]], 2, 1, ASH, AD);
      g.worm([[12, -15], [17, -19], [18, -26]], 2, 1, ASH, AD);
      g.pts([[-5, 1], [-3, 2], [-6, 3], [17, -28], [19, -27], [18, -29]], ASH);
      g.oval(4, -28, 11, -19, ASH);
      g.speckle(-6, -28, 20, 4, AD, 5, 3);
      g.speckle(-6, -28, 20, 4, lite(ASH), 7, 9);
      g.rect(5, -25, 6, -24, K);
      g.rect(9, -25, 10, -24, K);
      g.pts([[6, -24], [10, -24]], P.RED);
      g.rect(6, -22, 9, -21, K);
      g.pts([[2, -9], [12, -6], [13, 0], [3, 1], [1, -20], [14, -11], [-1, -17]], AD);
      g.rect(12, 13, 15, 14, BZ); // the lid, thrown off
      g.set(13, 12, dark(BZ));
    }
    g.rect(5, 13, 10, 14, dark(BZ));
    g.oval(2, 5, 13, 13, BZ);
    g.rect(5, 4, 10, 5, BZ);
    g.row(4, 4, 11, lite(BZ));
    g.pts([[4, 7], [3, 8], [3, 9], [5, 6]], lite(BZ));
    g.pts([[12, 9], [12, 10], [11, 11], [10, 12]], dark(BZ));
    g.row(9, 4, 11, dark(BZ));
    g.pts([[5, 10], [7, 10], [9, 10]], hex('#a8883a'));
    g.pts([[1, 6], [1, 7], [14, 6], [14, 7]], dark(BZ));
    if (!r) {
      g.poly([[5, 3], [10, 1], [10, 2], [5, 4]], BZ); // the lid lifts
      g.rect(7, 0, 8, 1, dark(BZ));
      g.pts([[4, 3], [3, 4], [4, 5], [3, 6]], ASH); // grey fingers over the rim
      g.pts([[6, 4], [8, 3]], P.RED);
    } else g.row(4, 5, 10, AD);
  }, { uw: 28, ux: 7, uh: 48 });

  /* ---- the knight on his tomb ---- */
  mk('effigy-knight-sits-up', 'large long tomb effigy of a knight who sits up stone knight lying on a tomb chest crusader carved statue sword moss marble undead monster', 48, 20, (g, r) => {
    const S = SN,
      SD = SND,
      SL = SNL;
    // the chest
    g.rect(3, 10, 44, 18, SD);
    g.rect(1, 8, 46, 9, S);
    g.row(8, 1, 46, SL);
    g.row(18, 2, 45, vd(SD));
    for (let x = 5; x <= 40; x += 7) {
      g.rect(x, 12, x + 4, 17, vd(SD));
      g.row(11, x + 1, x + 3, vd(SD));
      g.col(x + 2, 13, 16, SD);
    }
    g.pts([[4, 10], [18, 10], [19, 10], [33, 10], [43, 14], [3, 16]], MOSS);
    // the pillow, the legs, the little dog at his feet
    g.rect(3, 6, 10, 7, SL);
    g.rect(26, 5, 40, 7, S);
    g.row(5, 26, 40, SL);
    g.row(7, 26, 40, SD);
    g.col(33, 5, 7, SD);
    g.rect(40, 3, 41, 7, S);
    g.rect(42, 5, 45, 7, SD);
    g.rect(44, 3, 45, 5, SD);
    g.set(43, 4, SD);
    if (!r) {
      g.oval(4, 2, 10, 7, S);
      g.row(4, 5, 8, vd(S));
      g.rect(10, 4, 26, 7, S);
      g.row(4, 11, 26, SL);
      g.row(7, 11, 26, SD);
      g.rect(15, 2, 17, 4, S); // hands together
      g.set(15, 2, SL);
      g.row(6, 12, 30, SD); // his sword lies along him
      g.col(13, 5, 7, SD);
      g.pts([[20, 5], [24, 6]], MOSS);
    } else {
      g.row(5, 4, 9, SD); // the dent he left
      g.poly([[19, 7], [26, 7], [25, -7], [17, -7]], S);
      g.line(18, -6, 20, 7, SL);
      g.col(24, -6, 6, SD);
      g.row(-1, 19, 24, SD);
      g.row(3, 20, 24, SD);
      g.oval(17, -15, 24, -7, S);
      g.row(-14, 19, 21, SL);
      g.row(-11, 17, 22, K);
      g.pts([[18, -11], [21, -11]], GLIM);
      g.col(20, -10, -8, SD);
      g.limb([[17, -5], [11, -3], [8, -10]], 3, S, SD);
      g.rect(7, -12, 10, -10, SD);
      g.line(8, -13, 4, -27, ST);
      g.line(9, -13, 5, -27, lite(ST));
      g.row(-13, 6, 11, IRD);
      g.limb([[25, -5], [29, 0], [27, 5]], 3, SD, vd(SD));
      g.pts([[14, 1], [12, 5], [28, -9], [15, -17], [30, 3]], SL); // dust
      g.pts([[22, -4], [19, 1]], MOSS);
    }
  }, { uw: 48, ux: 0, uh: 48 });

  /* ---- the cemetery cat ---- */
  mk('cat-two-tails', 'cemetery cat with two tails and a mans eyes black cat human eyes human teeth graveyard cat sits on graves arched back familiar monster', 22, 16, (g, r) => {
    const F = hex('#24222c'),
      FL = hex('#3c3a4a');
    if (!r) {
      g.worm([[15, 12], [19, 10], [18, 4]], 1.2, 1, F);
      g.worm([[15, 13], [20, 13], [20, 8]], 1.2, 1, F);
      g.oval(7, 5, 16, 14, F);
      g.rect(7, 10, 8, 14, F);
      g.rect(10, 11, 11, 14, FL);
      g.row(14, 6, 16, F);
      g.oval(3, 2, 10, 8, F);
      g.poly([[3, 3], [4, 0], [6, 2]], F);
      g.poly([[8, 2], [10, 0], [10, 3]], F);
      g.pts([[8, 6], [10, 8], [12, 6]], FL);
      g.row(4, 4, 5, P.EYE);
      g.row(4, 7, 8, P.EYE);
      g.pts([[5, 4], [8, 4]], hex('#4a5a6a'));
      g.set(5, 6, P.RAW);
    } else {
      g.worm([[18, 6], [21, 0], [18, -6]], 1.4, 1, F);
      g.worm([[18, 7], [23, 5], [25, -2]], 1.4, 1, F);
      for (const x of [6, 9, 15, 18]) g.limb([[x, 8], [x, 14]], 2, x % 2 ? FL : F, K);
      g.worm([[6, 7], [12, 1], [18, 7]], 3, 3, F);
      g.ridge(8, 17, 2, F, 2, 4);
      g.oval(0, 3, 8, 10, F);
      g.poly([[0, 4], [0, 0], [3, 3]], F);
      g.poly([[5, 3], [8, 0], [8, 4]], F);
      g.rect(1, 5, 2, 6, P.EYE);
      g.rect(5, 5, 6, 6, P.EYE);
      g.pts([[2, 6], [5, 6]], hex('#4a5a6a'));
      g.rect(1, 8, 7, 10, K);
      g.row(8, 1, 7, P.BONE);
      g.row(10, 2, 6, P.BONE);
      g.pts([[3, 8], [5, 8], [4, 10]], P.BONED);
    }
  }, { uw: 30, ux: 2, uh: 24 });

  /* ---- the owl with a skull for a face ---- */
  mk('skull-faced-owl', 'owl with a skull for a face churchyard owl perched on a stone cross bare bone face empty sockets wings spread night bird monster', 16, 26, (g, r) => {
    const FE = hex('#6a5a48'),
      FD = hex('#4a3e34'),
      FL = hex('#8a7a60');
    // the cross it sits on
    g.rect(7, 15, 9, 24, SN);
    g.col(7, 15, 24, SNL);
    g.col(9, 15, 24, SND);
    g.rect(3, 17, 13, 18, SN);
    g.row(17, 3, 13, SNL);
    g.pts([[8, 21], [4, 18], [12, 17]], MOSS);
    if (r) {
      for (const v of [g, g.flip(16)]) {
        v.poly([[5, 7], [-8, 0], [-10, 5], [-6, 7], [-7, 11], [-2, 11], [-2, 14], [3, 13]], FE);
        v.poly([[5, 7], [-8, 0], [-9, 3], [0, 7], [4, 10]], FD);
        v.line(-6, 4, -6, 9, FL);
        v.line(-2, 6, -1, 12, FL);
        v.pts([[-10, 6], [-7, 12], [-2, 15]], FD);
      }
    }
    g.oval(3, 6, 13, 16, FE);
    g.pts([[6, 10], [9, 9], [7, 12], [10, 12], [8, 14], [5, 13]], FL);
    if (!r) {
      g.oval(2, 7, 5, 15, FD);
      g.oval(11, 7, 14, 15, FD);
    }
    g.pts([[6, 16], [10, 16]], P.YEL);
    g.pts([[6, 17], [10, 17]], K);
    // the face
    const j = r ? 2 : 0;
    g.poly([[3, 3], [3, 0], [5, 2]], FD);
    g.poly([[11, 2], [13, 0], [13, 3]], FD);
    g.oval(3, 1, 13, 7, P.BONE);
    g.row(8, 5, 11, P.BONE);
    g.rect(5, 3, 6, 5, K);
    g.rect(10, 3, 11, 5, K);
    g.pts([[8, 5], [8, 6]], vd(P.BONE));
    g.pts([[4, 2], [5, 1]], lite(P.BONE));
    if (j) {
      g.rect(5, 8, 11, 9, K);
      g.pts([[5, 8], [7, 8], [9, 8], [11, 8]], P.BONE);
      g.row(10, 5, 11, P.BONED);
      g.pts([[6, 10], [8, 10], [10, 10]], P.BONE);
      g.pts([[6, 4], [11, 4]], GLIM);
    } else g.pts([[6, 8], [8, 8], [10, 8]], P.BONED);
  }, { uw: 38, ux: 11, uh: 28 });

  /* ---- a centipede of linked spines ---- */
  mk('spine-centipede', 'large long centipede of linked spines backbones vertebrae chain ribs for legs skull head crawling bones ossuary worm rears up monster', 48, 14, (g, r) => {
    const B = P.BONE,
      BD = P.BONED;
    const up = [[11, -7], [12, -3], [14, 0], [17, 3], [20, 6], [23, 8]];
    const at = (i) => (r && i < 6 ? up[i] : [9 + i * 3, 8 - (i > 9 ? 0 : 0)]);
    for (let i = 12; i >= 0; i--) {
      const [x, y] = at(i),
        raised = r && i < 5;
      if (i < 12) {
        const [nx, ny] = at(i + 1);
        g.line(x + 1, y, nx, ny, BD);
      }
      if (raised) {
        g.limb([[x, y + 1], [x - 4, y + 2], [x - 6, y + 5]], 1, i % 2 ? BD : B);
        g.set(x - 6, y + 6, B);
      } else {
        g.line(x, y + 2, x - 1 - (i % 2), 12, i % 2 ? BD : B);
        g.line(x + 1, y + 2, x + 2, 12, BD);
      }
      g.rect(x, y - 1, x + 1, y + 1, B);
      g.set(x + 1, y + 1, BD);
      g.set(x, y - 1, lite(B));
      if (raised) g.line(x + 2, y - 1, x + 4, y - 2, B);
      else g.col(x + (i % 2), y - 3, y - 2, B);
    }
    g.line(47 - 1, 8, 43, 8, BD);
    g.pts([[45, 9], [46, 10]], BD);
    if (!r) g.skull(1, 3, B, K);
    else {
      g.skull(3, -15, B, K, P.RED);
      g.rect(5, -6, 9, -5, K);
      g.row(-4, 5, 9, BD);
      g.pts([[5, -4], [7, -4], [9, -4]], B);
    }
  }, { uw: 48, ux: 0, uh: 30 });

  /* ---- the pallbearers ---- */
  mk('pallbearers-six-legs', 'large long pallbearers one coffin walking on six legs in black trousers funeral bearers no bodies black pall cloth polished coffin faces under the lid monster', 46, 32, (g, r) => {
    const WD = hex('#40302a'),
      WL = hex('#5e463a'),
      BR = hex('#a8883a'),
      TR = P.BLACK,
      PL = P.DUSK;
    // six legs
    [7, 13, 20, 26, 33, 39].forEach((x, i) => {
      const c = i % 2 ? hex('#15131a') : TR;
      if (r && i % 2 === 0) {
        g.limb([[x, 16], [x - 4, 22], [x - 3, 28]], 3, c, K);
        g.rect(x - 5, 29, x - 1, 30, P.NIGHT);
      } else if (r) {
        g.limb([[x, 16], [x + 2, 22], [x + 5, 27]], 3, c, K);
        g.rect(x + 4, 28, x + 8, 29, P.NIGHT);
      } else {
        g.rect(x, 16, x + 2, 29, c);
        if (!(i % 2)) g.col(x, 17, 28, lite(TR));
        g.rect(x - 1, 29, x + 2, 30, P.NIGHT);
      }
    });
    // the pall
    g.rect(4, 12, 42, 18, PL);
    for (let x = 4; x <= 42; x++) if (x % 6 < 2) g.clear(x, 18), x % 6 === 0 && g.clear(x, 17);
    for (const x of [8, 15, 21, 28, 34, 40]) g.col(x, 13, 17, dark(PL));
    g.row(12, 4, 42, lite(PL));
    // the coffin
    const t = r ? -4 : 0;
    g.rect(3, 4, 43, 11, WD);
    g.row(11, 3, 43, vd(WD));
    g.row(7, 4, 42, dark(WD));
    g.col(43, 4, 11, dark(WD));
    for (const x of [9, 22, 35]) {
      g.frame(x, 7, x + 3, 9, BR);
      g.set(x, 7, lite(BR));
    }
    if (r) {
      g.rect(4, 0, 42, 3, K);
      for (const x of [7, 14, 22, 29, 37]) {
        g.rect(x, 1, x + 3, 3, P.DEADF);
        g.pts([[x, 2], [x + 2, 2]], K);
        g.set(x + 3, 3, dark(P.DEADF));
      }
      for (const x of [4, 11, 19, 26, 34, 41]) g.col(x, 3, 5, P.PALE); // fingers over the rim
      g.limb([[5, 13], [-1, 11], [-5, 14]], 2, TR, K);
      g.rect(-7, 13, -5, 15, C.white);
      g.pts([[-8, 13], [-8, 15], [-7, 16]], C.white);
      g.limb([[5, 16], [0, 19], [-4, 18]], 2, TR, K);
      g.rect(-6, 17, -4, 19, C.white);
      g.pts([[-7, 17], [-7, 19]], C.white);
    }
    g.rect(2, 2 + t, 44, 3 + t, WL);
    g.row(2 + t, 2, 44, lite(WL));
    g.rect(20, 1 + t, 26, 1 + t, BR);
  }, { uw: 58, ux: 10, uh: 38 });

  /* ---- hands out of the mound ---- */
  mk('mound-of-hands', 'hands coming up out of a grave mound fingers in the earth pale arms reaching out of the ground buried dead small vermin soil', 20, 12, (g, r) => {
    const E = P.MUD,
      A = P.DEADF;
    const hand = (x, y, c) => {
      g.rect(x, y, x + 4, y + 1, c);
      g.col(x, y - 3, y - 1, c);
      g.col(x + 2, y - 4, y - 1, c);
      g.col(x + 4, y - 3, y - 1, c);
      g.set(x - 1, y + 1, c);
    };
    if (r) {
      g.worm([[5, 7], [2, 0], [5, -8]], 1.4, 1.2, A);
      hand(3, -10, A);
      g.worm([[10, 5], [12, -4], [9, -12]], 1.4, 1.2, A);
      hand(7, -14, A);
      g.worm([[14, 6], [18, 1], [17, -5]], 1.4, 1.2, dark(A));
      hand(15, -7, dark(A));
      g.worm([[7, 7], [0, 4], [-4, 6]], 1.2, 1, A);
      g.pts([[-5, 5], [-6, 6], [-5, 8], [-6, 4]], A);
      g.pts([[1, -3], [13, -8], [19, 2], [7, 2]], E);
    }
    g.oval(1, 4, 18, 16, E);
    g.clearRect(-2, 11, 22, 18);
    g.row(10, 1, 18, vd(E));
    g.pts([[4, 6], [5, 5], [8, 4], [9, 4]], lite(E));
    g.speckle(1, 4, 18, 10, dark(E), 5, 3);
    g.pts([[2, 8], [3, 7], [16, 7], [12, 4], [17, 9]], MOSS);
    if (!r) {
      g.col(6, 3, 5, A);
      g.col(8, 2, 4, A);
      g.col(10, 3, 5, A);
      g.col(14, 5, 6, dark(A));
      g.col(16, 6, 7, dark(A));
      g.rect(6, 5, 10, 5, dark(A));
    }
  }, { uw: 30, ux: 7, uh: 28 });
};
