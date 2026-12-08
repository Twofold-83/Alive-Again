/* Graveyard creatures, first half: the graveyard, the chapel, the crypt. See be-castle.js. */
module.exports = (k, mk) => {
  const { C, K, hex, mix, blend, dark, lite, rnd, P, vd, fin } = k;
  const ST = C.steel,
    IR = C.iron,
    IRD = C.ironDark,
    SN = C.stone,
    SND = C.stoneDark,
    SNL = C.stoneLight,
    MOSS = C.moss,
    TURF = hex('#55633c'),
    GLIM = hex('#b8d6a2'); // the corpse light

  /* ---- the gravedigger ---- */
  mk('gravedigger-spade-arm', 'large tall gravedigger whose arm is a spade grave digger shovel grown into his arm earth in his mouth mud thin undead man sexton', 24, 48, (g, r) => {
    const CO = hex('#4a4034'),
      SK = hex('#9a927a'),
      CAP = hex('#33302e'),
      W = C.woodPale;
    const m = g.at(3, 2);
    m.man({
      skin: SK,
      top: CO,
      legs: hex('#3a3634'),
      shoe: P.MUD,
      tl: 13,
      ll: 20,
      coat: CO,
      coatLen: 9,
      arms: { l: 'long', r: 'none' },
      face: r ? 'scream' : 'hollow',
      eye: r ? C.white : hex('#6a6450'),
      over(v, yT, yL) {
        v.rect(4, 1, 11, 3, CAP); // the cap
        v.row(0, 5, 10, CAP);
        v.row(4, 2, 11, dark(CAP));
        v.row(1, 5, 8, lite(CAP));
        v.row(yL - 2, 5, 10, P.MUD); // a rope for a belt
        v.pts([[6, 15], [9, 18], [6, 21], [9, 27], [5, 31]], vd(CO));
        v.pts([[3, 12], [4, 11], [5, 11]], P.RAW); // a worm on the shoulder
        if (r) v.pts([[7, 12], [8, 13], [7, 14], [8, 16], [7, 18], [8, 19]], P.MUD); // earth runs out of his mouth
      },
    });
    if (!r) {
      m.rect(12, 12, 14, 20, CO);
      m.col(14, 13, 20, dark(CO));
      m.rect(12, 21, 15, 22, SK); // the hand has grown round the shaft
      m.pts([[12, 23], [15, 23]], dark(SK));
      m.rect(13, 23, 14, 36, W);
      m.col(14, 24, 36, dark(W));
      m.rect(11, 37, 16, 42, ST);
      m.row(37, 11, 16, IR);
      m.col(11, 38, 42, lite(ST));
      m.row(43, 12, 15, ST);
      m.row(44, 13, 14, ST);
      m.pts([[15, 39], [14, 41], [12, 40]], C.rust);
      m.pts([[12, 43], [15, 43], [13, 44], [14, 42]], P.MUD);
    } else {
      m.rect(12, 5, 14, 12, CO);
      m.col(14, 5, 12, dark(CO));
      m.rect(12, 3, 15, 4, SK);
      m.pts([[12, 2], [15, 2]], dark(SK));
      m.rect(13, -6, 14, 2, W);
      m.col(14, -6, 2, dark(W));
      m.rect(11, -13, 16, -7, ST);
      m.row(-7, 11, 16, IR);
      m.col(11, -13, -8, lite(ST));
      m.row(-14, 12, 15, ST);
      m.row(-15, 13, 14, ST);
      m.pts([[15, -10], [14, -12], [12, -9]], C.rust);
      m.pts([[12, -14], [14, -15], [16, -11], [17, -9], [17, -5], [10, -6]], P.MUD); // clods fall from the blade
    }
  }, { uh: 62 });

  /* ---- corpse candles ---- */
  mk('corpse-candles', 'corpse candles three small pale flames with faces floating grave lights will o the wisp ghost lights blue fire spirits', 22, 22, (g, r) => {
    const F0 = hex('#6f9a9a'),
      F1 = hex('#a9d0c4'),
      F2 = hex('#e2f0d8');
    const flame = (x, y, big) => {
      if (!big) {
        g.pts([[x + 2, y], [x + 2, y + 1], [x + 3, y + 1]], F0);
        g.row(y + 2, x + 1, x + 3, F0);
        g.rect(x, y + 3, x + 4, y + 6, F1);
        g.row(y + 7, x + 1, x + 3, F0);
        g.col(x, y + 4, y + 6, F0);
        g.rect(x + 1, y + 5, x + 3, y + 6, F2);
        g.pts([[x + 1, y + 4], [x + 3, y + 4]], K);
        g.set(x + 2, y + 6, K);
        g.pts([[x + 2, y + 8], [x + 3, y + 9]], F0); // the wisp under it
      } else {
        g.pts([[x + 3, y - 2], [x + 3, y - 1], [x + 4, y - 1], [x + 3, y], [x + 4, y], [x + 2, y + 1], [x + 3, y + 1], [x + 4, y + 1]], F0);
        g.rect(x + 1, y + 2, x + 5, y + 3, F0);
        g.rect(x, y + 4, x + 6, y + 9, F1);
        g.row(y + 10, x + 1, x + 5, F1);
        g.row(y + 11, x + 2, x + 4, F0);
        g.col(x, y + 5, y + 9, F0);
        g.rect(x + 2, y + 3, x + 4, y + 9, F2);
        g.rect(x + 1, y + 5, x + 2, y + 6, K); // a skull's face now
        g.rect(x + 4, y + 5, x + 5, y + 6, K);
        g.rect(x + 2, y + 8, x + 4, y + 10, K);
        g.pts([[x + 2, y + 8], [x + 4, y + 8], [x + 3, y + 10]], F2);
        g.pts([[x + 3, y + 12], [x + 2, y + 13], [x + 3, y + 14]], F0);
      }
    };
    if (!r) {
      flame(2, 8);
      flame(9, 2);
      flame(15, 9);
    } else {
      flame(-1, 3, 1);
      flame(8, -5, 1);
      flame(16, 4, 1);
    }
    for (const x of [3, 10, 16]) g.row(20, x, x + 2, K);
  }, { uw: 26, uh: 28 });

  /* ---- the grave worm ---- */
  mk('grave-worm-human-face', 'large long grave worm with a human face fat pale maggot coffin worm bald head segmented corpse worm monster', 48, 18, (g, r) => {
    const W = hex('#b9a596'),
      SK = hex('#c4b49c'),
      RG = hex('#8f7a70');
    const head = (x, y) => {
      g.oval(x - 1, y - 1, x + 8, y + 9, SK);
      g.face(x, y, SK);
      g.pts([[x + 2, y - 1], [x + 5, y - 2], [x + 6, y - 1]], dark(SK)); // a few hairs left
      g.col(x + 8, y + 1, y + 8, RG);
      if (!r) {
        g.row(y + 3, x + 1, x + 2, vd(SK));
        g.row(y + 3, x + 5, x + 6, vd(SK));
        g.row(y + 6, x + 3, x + 4, vd(SK));
        g.set(x + 2, y + 7, RG);
      } else {
        g.rect(x + 1, y + 2, x + 2, y + 3, C.white);
        g.rect(x + 5, y + 2, x + 6, y + 3, C.white);
        g.pts([[x + 1, y + 3], [x + 5, y + 3]], K);
        g.maw(x + 1, y + 5, x + 6, y + 10, P.BONE, { round: true, tongue: P.GUM });
        g.pts([[x, y + 9], [x + 7, y + 9]], SK);
      }
    };
    if (!r) {
      g.segworm([[45, 13], [38, 10], [29, 12], [20, 10], [10, 11.5]], 3, 4.5, W, 4, RG);
      g.clearRect(0, 17, 47, 20);
      head(2, 6);
    } else {
      g.segworm([[45, 13], [37, 11], [28, 12], [20, 7], [16, -3], [15, -9]], 3, 4.5, W, 4, RG);
      g.clearRect(0, 17, 47, 20);
      for (const [x, y] of [[13, 6], [11, 1], [11, -4]]) {
        g.rect(x, y, x + 2, y + 1, SK); // little hands down its front
        g.pts([[x - 1, y], [x - 1, y + 2], [x + 1, y + 2]], SK);
      }
      head(11, -17);
    }
    g.pts([[41, 16], [44, 16], [36, 16], [47, 16]], P.MUD);
  }, { uh: 38 });

  /* ---- the golem of headstones ---- */
  const slab = (v, x0, y0, x1, y1, c = SN, round = 0) => {
    v.rect(x0, y0 + round, x1, y1, c);
    for (let i = 0; i < round; i++) v.row(y0 + i, x0 + round - i, x1 - round + i, c);
    v.col(x0, y0 + round, y1, lite(c));
    v.row(y1, x0, x1, dark(c));
  };
  mk('headstone-golem', 'large tall golem of stacked headstones gravestone giant tombstone man stone slabs crosses for hands moss carved skull head monster', 30, 48, (g, r) => {
    // legs: two slabs on their plinths
    for (const x of [7, 17]) {
      slab(g, x, 36, x + 5, 43, SND);
      slab(g, x - 1, 45, x + 6, 46, SN);
      g.pts([[x + 2, 38], [x + 3, 40], [x + 2, 42]], dark(SND));
    }
    // the body: the big stone, its writing worn away
    g.oval(6, 10, 23, 24, SN);
    slab(g, 6, 17, 23, 34, SN);
    g.pts([[8, 12], [9, 11], [11, 10], [7, 14]], SNL);
    g.col(14, 13, 18, r ? GLIM : SND); // a cross cut in it
    g.col(15, 13, 18, r ? GLIM : SND);
    g.row(15, 12, 17, r ? GLIM : SND);
    for (const y of [21, 24, 27]) g.row(y, 9, 20, r ? GLIM : SND);
    g.row(30, 11, 18, r ? GLIM : SND);
    g.pts([[7, 32], [8, 33], [7, 33], [9, 33], [21, 13], [22, 15], [21, 15]], MOSS);
    if (r) {
      g.line(16, 19, 13, 25, K); // it cracks down the middle
      g.line(13, 25, 16, 29, K);
      g.line(16, 29, 14, 34, K);
    } else g.line(20, 18, 18, 23, vd(SN));
    // arms: small stones one on the other, and a stone cross for a hand
    for (const [v, e] of [[g, 0], [g.flip(29), 1]]) {
      const a = v.at(0, r ? -1 : 0);
      if (!r) {
        slab(a, 0, 14, 4, 21, e ? SND : SN, 2);
        slab(a, 0, 23, 4, 29, e ? SN : SND);
        a.rect(2, 31, 3, 38, SNL);
        a.rect(0, 33, 5, 34, SNL);
        a.pts([[1, 15], [2, 14], [0, 23]], MOSS);
      } else {
        slab(a, 0, 9, 4, 15, e ? SND : SN);
        slab(a, -2, 1, 2, 7, e ? SN : SND);
        a.rect(-1, -10, 0, -1, SNL);
        a.rect(-3, -7, 2, -6, SNL);
        a.pts([[0, 9], [-2, 1], [-1, 1]], MOSS);
      }
    }
    // the head: a little stone with a skull cut in it
    const h = g.at(0, r ? -3 : 0);
    slab(h, 11, 1, 18, 9, SNL, 2);
    h.rect(12, 4, 13, 5, K);
    h.rect(16, 4, 17, 5, K);
    if (r) h.pts([[13, 5], [17, 5]], GLIM);
    h.pts([[14, 6], [15, 6]], SND);
    h.row(8, 12, 17, SND);
    h.pts([[13, 8], [15, 8], [17, 8]], K);
    h.pts([[11, 3], [12, 2], [12, 1], [18, 4]], MOSS);
    if (r) g.pts([[13, 8], [16, 9], [14, 9], [12, 9], [17, 8]], P.MUD); // earth and roots between head and body
    g.pts([[5, 46], [14, 46], [24, 46]], P.MUD);
  }, { uw: 38, uh: 60 });

  /* ---- the stone angel ---- */
  mk('angel-off-its-plinth', 'large tall stone angel come down off its plinth cemetery statue moss one wing broken off black tears reaching pointing monument walking monster', 32, 48, (g, r) => {
    const A = hex('#8e8c8a'),
      AD = hex('#6a686c'),
      AL = hex('#aeaca4'),
      TEAR = hex('#26262c'),
      LICH = hex('#a8a468');
    // the plinth it left: two broken stubs where the feet were
    g.rect(22, 38, 29, 46, SND);
    g.rect(21, 36, 30, 37, SN);
    g.row(36, 21, 30, SNL);
    g.rect(21, 45, 30, 46, SN);
    g.rect(23, 34, 24, 35, AD);
    g.rect(27, 34, 28, 35, AD);
    g.line(26, 39, 28, 44, vd(SND));
    g.pts([[22, 40], [23, 41], [22, 42], [29, 38]], MOSS);
    // one wing whole, the other broken off short
    const f = g.flip(21);
    f.poly([[6, 6], [3, 9], [3, 16], [5, 14], [5, 19], [7, 17], [7, 12]], AD);
    f.line(4, 9, 4, 14, A);
    f.pts([[3, 16], [5, 19], [4, 15]], AL);
    if (!r) {
      g.poly([[6, 6], [3, 9], [2, 20], [3, 31], [6, 36], [7, 12]], AD);
      g.line(4, 9, 3, 30, A);
      g.line(5, 12, 5, 33, dark(AD));
      g.pts([[5, 6], [4, 8], [3, 10]], MOSS);
    } else {
      g.poly([[7, 13], [2, 4], [-7, -6], [-12, -3], [-12, 9], [-8, 19], [-2, 24], [6, 22]], AD);
      g.line(2, 4, -7, -6, AL);
      g.line(-7, -6, -12, -3, AL);
      for (const [a, b, c2, d] of [[-9, -3, -11, 10], [-6, -2, -7, 19], [-3, 1, -2, 23], [1, 5, 3, 22]]) g.line(a, b, c2, d, dark(AD));
      for (const [x, y] of [[-10, 14], [-10, 15], [-5, 22], [-5, 21], [1, 23], [2, 23]]) g.clear(x, y);
      g.pts([[0, 3], [-3, -1], [-6, -4], [-9, -4], [-11, 2], [-10, 3]], MOSS);
    }
    // the robe
    g.poly([[7, 15], [14, 15], [16, 46], [5, 46]], A);
    g.rect(6, 14, 15, 17, A);
    g.line(7, 16, 5, 46, AL);
    g.col(8, 26, 46, AD);
    g.col(11, 24, 46, AD);
    g.col(13, 27, 46, AD);
    g.row(46, 5, 16, AD);
    g.pts([[5, 45], [6, 44], [6, 45], [15, 45], [14, 44], [6, 14], [7, 14], [15, 14]], MOSS);
    g.pts([[13, 31], [9, 37], [12, 40]], LICH);
    // the head
    const bow = r ? 0 : 1;
    g.rect(10, 12, 11, 14, AD);
    g.rect(8, 5 + bow, 13, 11 + bow, AL);
    g.row(4 + bow, 9, 12, A);
    g.col(7, 6 + bow, 12 + bow, AD);
    g.col(14, 6 + bow, 12 + bow, AD);
    g.row(5 + bow, 8, 13, AD);
    g.pts([[8, 4 + bow], [9, 3 + bow], [10, 3 + bow]], MOSS);
    if (!r) {
      g.row(7, 8, 13, A); // bowed over its joined hands
      g.row(8, 8, 13, A);
      g.pts([[9, 9], [12, 9]], K);
      g.col(9, 10, 12, TEAR);
      g.col(12, 10, 11, TEAR);
      g.row(12, 10, 11, AD);
      for (const v of [g, f]) {
        v.rect(5, 16, 7, 22, A);
        v.col(5, 17, 22, AL);
        v.rect(7, 21, 9, 23, A);
        v.row(24, 6, 9, AD);
      }
      g.rect(9, 18, 12, 22, AL);
      g.col(11, 18, 22, AD);
      g.row(23, 9, 12, AD);
    } else {
      g.rect(9, 7, 10, 8, K);
      g.rect(12, 7, 13, 8, K);
      g.col(9, 9, 14, TEAR);
      g.col(13, 9, 12, TEAR);
      g.pts([[10, 15], [9, 17], [9, 19], [13, 14], [13, 16]], TEAR);
      g.rect(11, 10, 12, 11, K);
      // one arm points at you; the other still at its breast
      g.limb([[5, 16], [0, 21], [-5, 22]], 3, A, AD);
      g.row(22, -10, -6, AL);
      g.pts([[-6, 24], [-7, 25], [-6, 23], [-5, 25]], AL);
      g.rect(14, 16, 16, 21, A);
      g.rect(11, 20, 14, 22, AL);
      g.row(23, 11, 16, AD);
    }
  }, { uw: 46, ux: 13, uh: 56 });

  /* ---- the resurrection men ---- */
  mk('resurrection-men-fused', 'resurrection men body snatchers two grown into one grave robbers fused at the shoulder sack that moves pale arms out of the sack top hat crowbar', 30, 36, (g, r) => {
    const CO = hex('#3c3a44'),
      CO2 = hex('#4a4038'),
      SK = P.DEADF,
      SA = hex('#8a7c5c'),
      HAT = hex('#26232a');
    // the sack on the short one's back
    g.oval(18, 13, 28, 32, SA);
    g.col(27, 18, 28, dark(SA));
    g.line(21, 16, 26, 30, dark(SA));
    g.rect(24, 25, 26, 27, dark(SA));
    g.pts([[25, 19], [26, 20], [24, 22], [25, 23], [26, 24]], lite(SA)); // something presses out
    g.rect(22, 10, 25, 13, dark(SA));
    g.row(12, 21, 26, P.MUD);
    if (r) {
      g.oval(20, 7, 27, 12, K); // it has come open
      for (const [pts, x, y] of [[[[23, 10], [24, 3], [22, -3]], 22, -4], [[[26, 11], [31, 7], [32, 1]], 32, 0]]) {
        g.limb(pts, 2, P.PALE, dark(P.PALE));
        g.rect(x - 1, y - 2, x + 2, y, P.PALE);
        g.pts([[x - 2, y - 3], [x - 2, y - 4], [x, y - 3], [x, y - 4], [x, y - 5], [x + 2, y - 3], [x + 2, y - 4], [x + 2, y - 5], [x + 4, y - 2], [x + 4, y - 3]], P.PALE);
      }
    }
    const tall = g.at(0, 3),
      short = g.at(10, 6);
    tall.man({
      skin: SK, top: CO, legs: P.BLACK, tl: 10, ll: 10, coat: CO, coatLen: 6, arms: { l: r ? 'up' : 'down', r: 'none' }, face: r ? 'grin' : 'dead', eye: r ? P.YEL : K,
      over(v) {
        v.rect(4, -2, 11, 2, HAT);
        v.row(3, 3, 12, HAT);
        v.row(1, 4, 11, C.wine);
        v.col(4, -2, 2, lite(HAT));
      },
    });
    short.man({
      skin: SK, top: CO2, legs: P.BLACK, tl: 9, ll: 8, coat: CO2, coatLen: 5, arms: { l: 'none', r: 'none' }, face: r ? 'grin' : 'dead', eye: r ? P.YEL : K,
      over(v, yT) {
        v.rect(4, 1, 11, 2, CO2);
        v.row(0, 5, 9, CO2);
        v.row(3, 3, 11, dark(CO2));
        v.row(yT, 5, 10, C.wine);
      },
    });
    // grown together at the shoulder
    g.rect(11, 16, 15, 25, CO);
    g.row(15, 11, 14, CO);
    g.pts([[13, 17], [13, 19], [13, 21], [13, 23]], P.SHROUD);
    // the short one's arm up to the neck of the sack
    g.rect(22, 17, 24, 21, CO2);
    g.rect(22, 14, 24, 16, SK);
    // the crowbar
    if (!r) {
      g.col(0, 22, 32, IR);
      g.pts([[1, 32], [0, 21], [1, 21]], IR);
    } else {
      g.col(0, -10, 2, IR);
      g.pts([[1, -10], [2, -9], [0, 3]], IR);
    }
  }, { uw: 40, ux: 3, uh: 48 });

  /* ---- the bone hound ---- */
  mk('bone-hound-shroud', 'bone hound skeleton dog in ribbons of shroud grave hound bones winding sheet rags undead dog skull jaws', 30, 20, (g, r) => {
    const B = P.BONE,
      BD = P.BONED,
      SH = hex('#8f8c9c'),
      GL = hex('#9ebcc2');
    const ribbon = (pts) => {
      for (let i = 1; i < pts.length; i++) {
        g.line(pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], dark(SH));
        g.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], SH);
      }
    };
    // far legs
    g.limb(r ? [[13, 11], [16, 14], [14, 18]] : [[12, 11], [13, 15], [12, 18]], 2, BD, dark(BD));
    g.limb([[20, 10], [21, 14], [19, 18]], 2, BD, dark(BD));
    g.line(25, 8, 27, 4, B);
    g.set(28, 3, BD);
    g.rect(9, 7, 23, 8, B);
    for (let x = 10; x <= 22; x += 2) g.set(x, 8, BD);
    g.rect(21, 7, 25, 10, B);
    g.set(23, 9, K);
    for (const x of [11, 13, 15, 17]) g.line(x, 9, x - 1, x > 15 ? 13 : 14, B);
    g.rect(8, 8, 10, 11, B);
    g.limb(r ? [[9, 10], [5, 14], [3, 18]] : [[9, 10], [8, 14], [8, 18]], 2, B, BD);
    g.limb([[23, 10], [26, 14], [24, 18]], 2, B, BD);
    g.pts(r ? [[2, 18], [23, 18]] : [[7, 18], [23, 18]], B);
    // the head
    const h = g.at(r ? -1 : 0, r ? -4 : 0);
    g.limb(r ? [[9, 7], [6, 2]] : [[9, 7], [7, 5]], 2, B, BD);
    h.oval(3, 2, 9, 7, B);
    h.rect(0, 5, 4, 6, B);
    h.set(0, 5, BD);
    h.rect(5, 4, 6, 5, K);
    h.pts([[8, 1], [9, 2]], BD);
    if (!r) {
      h.pts([[0, 7], [2, 7], [4, 7]], B);
      h.row(8, 0, 6, BD);
    } else {
      h.set(6, 5, GL);
      h.pts([[0, 7], [0, 8], [2, 7], [4, 7], [4, 8]], B);
      h.limb([[6, 8], [2, 12]], 2, BD, dark(BD));
      h.pts([[3, 10], [1, 12], [5, 8]], B);
      h.pts([[3, 9], [4, 9], [5, 10]], P.GUM);
    }
    // what is left of the winding sheet
    if (!r) {
      ribbon([[8, 5], [7, 11], [9, 15]]);
      ribbon([[13, 6], [15, 13], [16, 17]]);
      ribbon([[23, 6], [26, 11], [25, 16]]);
    } else {
      ribbon([[7, 2], [13, -2], [19, -3]]);
      ribbon([[13, 6], [18, 2], [24, 1], [29, -2]]);
      ribbon([[23, 6], [28, 8], [32, 6]]);
    }
  }, { uw: 38, ux: 3, uh: 28 });

  /* ---- the wreath ---- */
  mk('wreath-crawler', 'funeral wreath with legs crawling wreath ring of leaves lilies black ribbon mouth of thorns small vermin', 18, 14, (g, r) => {
    const L = hex('#3d5238'),
      L2 = hex('#5a6c40'),
      RB = hex('#3a2a44'),
      TW = hex('#7a6846');
    const b = g.at(0, r ? -4 : 0),
      up = r ? 4 : 0;
    for (const v of [g, g.flip(17)]) {
      v.line(4, 10 - up, 2, 12, TW);
      v.line(6, 11 - up, 5, 12, TW);
      v.line(2, 7 - up, 0, r ? 5 : 9, TW);
      v.line(0, r ? 5 : 9, r ? -1 : 0, 12, TW);
    }
    b.oval(2, 1, 15, 11, L);
    b.speckle(2, 1, 15, 11, L2, 3, 2);
    b.speckle(2, 1, 15, 11, dark(L), 5, 4);
    for (let y = 4; y <= 8; y++) for (let x = 6; x <= 11; x++) if (!((y === 4 || y === 8) && (x === 6 || x === 11))) r ? b.set(x, y, K) : b.clear(x, y);
    for (const [x, y] of [[3, 3], [13, 3], [14, 8]]) {
      b.pts([[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]], C.white);
      b.set(x, y, P.YEL);
    }
    b.rect(7, 10, 10, 11, RB);
    b.pts([[8, 10], [9, 10]], lite(RB));
    if (!r) g.pts([[6, 12], [11, 12], [7, 12]], RB);
    else {
      b.pts([[7, 4], [10, 4], [6, 6], [11, 6], [7, 8], [10, 8], [9, 4], [8, 8]], P.BONE); // thorns for teeth
      b.set(9, 6, P.YEL);
      b.worm([[8, 9], [6, 13], [3, 15]], 1, 0.8, RB); // the ribbon is a tongue
      b.pts([[11, 12], [12, 13]], RB);
    }
  }, { uw: 22, uh: 18 });
  /* ---- the ivy strangler ---- */
  mk('ivy-strangler', 'ivy strangler skeleton held up by ivy grown through its bones creeper vines leaves skull tendrils green undead plant monster', 20, 36, (g, r) => {
    const B = P.BONE,
      BD = P.BONED,
      IV = hex('#35492f'),
      IV2 = hex('#56703e'),
      STEM = hex('#5a4a30');
    const leaf = (v, x, y, c = IV2) => v.pts([[x, y], [x - 1, y + 1], [x, y + 1], [x + 1, y + 1], [x, y + 2]], c);
    // legs
    g.limb([[7, 26], [6, 30], [7, 34]], 2, B, BD);
    g.limb([[11, 26], [12, 30], [11, 34]], 2, B, BD);
    g.pts([[5, 34], [6, 34], [13, 34], [14, 34]], B);
    g.worm([[4, 34], [9, 31], [13, 28], [8, 26]], 0.8, 0.8, STEM);
    // the ivy that holds it up
    g.oval(4, 11, 15, 27, IV);
    g.speckle(4, 11, 15, 27, IV2, 3, 7);
    for (const [x, y] of [[4, 12], [15, 13], [3, 17], [16, 19], [3, 23], [16, 24], [5, 26], [13, 26], [9, 27]]) leaf(g, x, y, IV);
    for (const [x, y] of [[5, 14], [14, 16], [5, 21], [13, 22], [8, 24]]) leaf(g, x, y);
    g.rect(7, 13, 12, 21, K); // through the leaves: the ribs
    g.ribs(9, 13, 4, 2, B);
    g.set(10, 13, BD);
    // arms
    if (!r) {
      for (const v of [g, g.flip(19)]) {
        v.limb([[3, 14], [2, 20], [2, 26]], 2, B, BD);
        v.pts([[2, 27], [3, 28]], B);
        leaf(v, 3, 18);
        leaf(v, 2, 23, IV);
      }
    } else {
      for (const [v, e] of [[g, 0], [g.flip(19), 1]]) {
        v.worm([[4, 14], [-1, 10 + e * 3], [-6, 12 + e * 3], [-9, 5 + e * 4], [-7, 2 + e * 4]], 1.2, 0.8, STEM);
        v.limb([[3, 14], [-2, 11 + e * 3], [-6, 13 + e * 3]], 2, B, BD);
        v.pts([[-7, 13 + e * 3], [-8, 15 + e * 3], [-7, 15 + e * 3]], B);
        for (const [x, y] of [[0, 9], [-4, 13], [-9, 8], [-8, 1]]) leaf(v, x, y + e * 3 + (x === -8 ? e : 0), x === -4 ? IV : IV2);
      }
    }
    // the skull, crowned with it
    const h = g.at(r ? 0 : 1, r ? -1 : 0);
    h.skull(5, 2, B, K, r ? GLIM : null);
    if (r) {
      h.rect(7, 10, 10, 12, K);
      h.row(13, 6, 11, BD);
      h.pts([[7, 13], [9, 13], [11, 13]], B);
      leaf(h, 8, 10); // it comes out of the mouth too
      leaf(h, 10, 11, IV);
    }
    for (const [x, y, c] of [[5, 0, IV], [8, -1, IV2], [11, 0, IV], [12, 2, IV2], [4, 3, IV2]]) leaf(h, x, y + 1, c);
    g.pts([[3, 34], [15, 34], [16, 33]], IV);
  }, { uw: 40, uh: 38 });

  /* ---- the hermit crab ---- */
  mk('skull-hermit-crab', 'hermit crab living in a human skull crab legs claw eye stalks out of the eye sockets small vermin bone scuttling', 18, 13, (g, r) => {
    const CR = hex('#a8664a'),
      CRL = hex('#c88a66');
    if (!r) {
      g.pts([[4, 11], [6, 11], [11, 11], [13, 11], [3, 10], [14, 10], [3, 9]], CR);
      g.skull(5, 2, P.BONE, K, P.YEL);
      g.pts([[5, 9], [12, 9]], P.BONED);
    } else {
      for (const v of [g, g.flip(17)]) {
        v.line(6, 4, 3, 2, CR);
        v.line(3, 2, 1, 11, CR);
        v.line(6, 6, 4, 6, CR);
        v.line(4, 6, 3, 11, CR);
        v.line(7, 7, 6, 11, CR);
      }
      g.rect(6, 5, 11, 8, CR); // the soft body under the bone
      g.row(8, 7, 10, CRL);
      g.skull(5, -3, P.BONE, K);
      // eye stalks out of the sockets
      for (const [v, e] of [[g, 0], [g.flip(17), 1]]) {
        v.line(6, 0, 3, -3, CR);
        v.line(3, -3, 3, -6 + e, CR);
        v.rect(2, -8 + e, 4, -6 + e, P.EYE);
        v.set(v === g ? 2 : 3, -7 + e, K);
      }
      // the big claw
      g.line(5, 7, 1, 6, CR);
      g.line(5, 8, 1, 7, CR);
      g.rect(-2, 3, 1, 8, CR);
      g.rect(-5, 2, -1, 3, CRL);
      g.rect(-5, 7, -1, 8, CR);
      g.pts([[-6, 3], [-6, 7]], P.BONE);
      g.pts([[-3, 4], [-3, 6]], P.BONE);
    }
  }, { uw: 28, ux: 7, uh: 22 });

  /* ---- the grave rat ---- */
  mk('grave-rat-ribcage', 'grave rat fat rat nesting in a rib cage ribs bones nest of hair and shroud red eyes more rats inside small vermin', 20, 12, (g, r) => {
    const F = hex('#5c5650'),
      FD = hex('#474039'),
      B = P.BONE,
      NEST = hex('#6a5e48');
    g.rect(4, 8, 16, 10, NEST);
    g.pts([[5, 9], [9, 10], [13, 9], [16, 10], [7, 8]], P.SHROUD);
    g.oval(r ? 8 : 5, 4, 15, 10, r ? FD : F);
    if (r) {
      // the others look out between the ribs
      for (const x of [8, 12]) {
        g.rect(x, 0, x + 2, 3, F);
        g.set(x, -1, P.RAW);
        g.set(x + 2, -1, P.RAW);
        g.set(x + 1, 1, P.RED);
        g.set(x + 1, 3, P.BONE);
      }
    }
    g.row(2, 5, 17, B); // the spine along the top
    for (let x = 6; x <= 16; x += 2) g.set(x, 2, P.BONED);
    for (const x of [6, 9, 12, 15]) {
      g.col(x, 3, 9, B);
      g.set(x, 10, P.BONED);
    }
    g.pts([[16, 9], [17, 10], [18, 10], [18, 9]], P.RAW);
    if (!r) {
      g.rect(1, 6, 5, 9, F);
      g.row(5, 2, 4, F);
      g.set(4, 4, P.RAW);
      g.set(2, 7, P.RED);
      g.set(0, 8, P.RAW);
      g.pts([[2, 10], [4, 10]], P.RAW);
      g.row(6, 2, 4, lite(F));
    } else {
      g.oval(1, 0, 7, 10, F); // it stands up out of the cage: fat
      g.col(2, 2, 8, lite(F));
      g.rect(1, -5, 5, -1, F);
      g.set(0, -3, F);
      g.pts([[3, -6], [5, -6]], P.RAW);
      g.set(2, -4, P.RED);
      g.set(-1, -3, P.RAW);
      g.rect(0, -1, 1, 0, K);
      g.pts([[0, -1], [0, 0]], P.BONE);
      g.pts([[0, 3], [-1, 3], [0, 5], [-1, 5]], P.RAW);
      g.pts([[2, 10], [5, 10]], P.RAW);
    }
  }, { uw: 22, ux: 2, uh: 20 });

  /* ---- the death's-head moth ---- */
  mk('death-moth', 'deaths head moth as big as a dog skull on its back hawk moth grave moth wings open into a face furry insect', 24, 16, (g, r) => {
    const WG = hex('#4a4038'),
      WG2 = hex('#746248'),
      OC = hex('#a8904e'),
      FUR = hex('#5a4634');
    if (!r) {
      for (const v of [g, g.flip(22)]) {
        v.poly([[9, 5], [2, 13], [4, 14], [10, 14]], WG);
        v.line(8, 7, 3, 13, WG2);
        v.line(9, 10, 6, 14, WG2);
        v.pts([[6, 11], [8, 12]], OC);
        v.line(9, 3, 6, 1, WG2); // feelers
        v.set(5, 1, WG2);
      }
      g.oval(8, 2, 14, 13, FUR);
      g.row(11, 9, 13, OC);
      g.row(13, 10, 12, OC);
      g.skullS(9, 3, P.BONE);
      g.pts([[5, 14], [17, 14]], K);
    } else {
      for (const v of [g, g.flip(22)]) {
        v.poly([[9, 3], [-6, -6], [-10, -2], [-6, 5], [8, 8]], WG);
        v.line(-7, -4, -3, 5, WG2);
        v.line(-2, -3, 2, 6, WG2);
        v.pts([[-8, -2], [3, 2], [5, 5]], OC);
        v.poly([[8, 7], [-4, 6], [-7, 11], [-1, 14], [9, 12]], OC);
        v.oval(-3, 8, 2, 12, K); // an eye on each hind wing
        v.rect(-1, 9, 0, 10, P.EYE);
        v.line(4, 8, 5, 13, WG);
        v.line(9, 1, 6, -4, WG2);
        v.pts([[5, -5], [5, -6], [7, -3]], WG2);
      }
      g.oval(8, -1, 14, 9, FUR);
      g.oval(9, 8, 13, 14, OC);
      g.row(10, 9, 13, K);
      g.row(12, 9, 13, K);
      g.set(11, 14, K);
      g.skullS(9, 0, P.BONE, GLIM, 1);
    }
  }, { uw: 46, uh: 24 });
  /* ---- sexton beetles ---- */
  mk('sexton-beetles', 'sexton beetles burying beetles swarm carrying a skull black and orange carrion beetles small vermin insects', 22, 11, (g, r) => {
    const BK = hex('#34303c'),
      OR = hex('#b86a2e');
    const beetle = (x, y) => {
      g.rect(x, y, x + 4, y + 1, BK);
      g.row(y, x + 1, x + 3, lite(BK));
      g.pts([[x + 1, y + 1], [x + 3, y]], OR);
      g.set(x - 1, y + 1, BK);
      g.set(x - 2, y, OR);
      g.pts([[x, y + 2], [x + 2, y + 2], [x + 4, y + 2]], BK);
    };
    const flier = (x, y) => {
      g.rect(x, y, x + 1, y + 3, BK);
      g.set(x, y + 1, OR);
      g.set(x + 1, y + 2, OR);
      for (const d of [-1, 1]) {
        const wx = d < 0 ? x - 1 : x + 2;
        g.pts([[wx, y], [wx + d, y - 1], [wx + d * 2, y - 2]], OR); // wing cases open
        g.pts([[wx, y + 1], [wx + d, y + 1], [wx + d * 2, y], [wx + d, y + 2]], P.SHROUD);
      }
    };
    if (!r) {
      beetle(3, 7);
      beetle(9, 7);
      beetle(15, 7);
      g.skullS(8, 2, P.BONE);
      beetle(14, 4);
    } else {
      beetle(3, 7);
      beetle(15, 7);
      beetle(9, 7); // a neck of beetles lifts it
      beetle(8, 4);
      beetle(9, 1);
      beetle(8, -2);
      g.skullS(8, -8, P.BONE, GLIM, 1);
      flier(2, -1);
      flier(18, -4);
    }
  }, { uw: 26, uh: 21 });

  /* ---- the mound that breathes ---- */
  mk('mound-turf-face', 'grave mound that breathes face of turf fresh grave earth grass mouth of coffin boards eyes in the soil wooden cross long', 36, 16, (g, r) => {
    const E = C.earth,
      ED = hex('#3b2b22'),
      TFL = hex('#73824a'),
      W = C.woodPale;
    const top = r ? 2 : 5; // it swells as it breathes in
    g.oval(1, top, 34, 26 - top, E);
    g.clearRect(-2, 15, 37, 30);
    g.speckle(1, top, 34, 14, ED, 7, 3);
    const rr = rnd(11);
    for (let x = 1; x <= 34; x++)
      for (let y = -6; y < 15; y++)
        if (g.get(x, y)) {
          const n = 2 + Math.floor(rr() * 2);
          for (let i = 0; i < n && y + i < 13; i++) g.set(x, y + i, i === 0 && rr() < 0.4 ? TFL : TURF);
          if (rr() < 0.3 && x > 2 && x < 33) g.set(x, y - 1, TURF);
          break;
        }
    g.pts([[6, top + 3], [15, top], [23, top + 1]], C.white); // daisies
    // the cross at its head
    if (!r) {
      g.rect(29, 2, 30, 10, W);
      g.rect(27, 4, 32, 5, W);
      g.col(30, 2, 10, dark(W));
      g.row(5, 27, 32, dark(W));
    } else {
      g.line(29, 8, 32, -3, W);
      g.line(30, 8, 33, -3, dark(W));
      g.line(28, -2, 34, 1, W);
      g.line(28, -1, 34, 2, dark(W));
    }
    if (!r) {
      for (const x of [8, 19]) {
        g.row(8, x, x + 4, lite(E)); // heavy lids, asleep
        g.row(9, x, x + 4, K);
        g.pts([[x - 1, 8], [x + 5, 8]], K);
      }
      g.rect(15, 9, 16, 10, lite(E));
      g.pts([[14, 11], [17, 11]], K);
      g.row(13, 9, 22, K);
      g.pts([[8, 12], [23, 12]], K);
      g.pts([[11, 14], [15, 14], [19, 14]], ED);
    } else {
      g.bigEye(10, 7, 3, 2, hex('#8a7a3a'), { k: 0.7 });
      g.bigEye(22, 7, 3, 2, hex('#8a7a3a'), { k: 0.7 });
      g.pts([[15, 9], [17, 9]], K);
      g.maw(7, 10, 25, 14, W, { step: 3, in: hex('#1a1014') });
      g.pts([[8, 10], [11, 10], [14, 10], [17, 10], [20, 10], [23, 10]], W);
      g.pts([[12, 12], [19, 11], [22, 12]], P.RAW); // roots hang inside
      g.worm([[14, 13], [10, 14], [6, 14]], 1, 0.8, P.SHROUD); // a rag of winding sheet for a tongue
    }
    g.pts([[0, 14], [35, 14]], ED);
  }, { uw: 38, uh: 22 });

  /* ---- grave lilies ---- */
  mk('lilies-tongued', 'grave lilies with tongues funeral flowers in a vase blooms that are mouths teeth wilted bouquet small vermin plant', 14, 20, (g, r) => {
    const SG = hex('#4f6b3c'),
      PET = hex('#d8d4c0'),
      PETD = hex('#a39f88'),
      TNG = hex('#a85a5e');
    g.poly([[4, 12], [9, 12], [8, 18], [5, 18]], IR);
    g.row(12, 3, 10, lite(IR));
    g.col(5, 13, 17, lite(IR));
    g.pts([[3, 18], [2, 18], [10, 18], [11, 18], [6, 18]], PETD); // rootlets it walks on
    const open = (cx, cy) => {
      g.oval(cx - 2, cy - 2, cx + 2, cy + 2, PET);
      g.pts([[cx, cy - 3], [cx - 3, cy + 1], [cx + 3, cy + 1], [cx - 2, cy + 3], [cx + 2, cy + 3]], PET);
      g.pts([[cx - 2, cy - 2], [cx + 2, cy - 2]], PETD);
      g.rect(cx - 1, cy - 1, cx + 1, cy + 1, K);
      g.pts([[cx - 1, cy - 1], [cx + 1, cy - 1], [cx, cy + 1]], P.BONE);
      g.col(cx, cy + 2, cy + 4, TNG);
      g.set(cx - 1, cy + 5, TNG);
    };
    if (!r) {
      g.line(6, 12, 4, 6, SG);
      g.line(4, 6, 2, 6, SG);
      g.rect(1, 7, 3, 9, PET);
      g.pts([[1, 10], [3, 10]], PETD);
      g.set(2, 10, TNG);
      g.line(7, 12, 7, 5, SG);
      g.rect(6, 2, 8, 4, PET);
      g.set(7, 1, PET);
      g.col(8, 2, 4, PETD);
      g.line(8, 12, 10, 7, SG);
      g.line(10, 7, 12, 8, SG);
      g.rect(10, 9, 12, 11, PET);
      g.pts([[10, 12], [12, 12]], PETD);
      g.set(8, 9, SG);
      g.set(5, 9, SG);
    } else {
      g.worm([[6, 12], [3, 9], [2, 5]], 0.8, 0.8, SG);
      g.worm([[7, 12], [8, 4], [7, 0]], 0.8, 0.8, SG);
      g.worm([[8, 12], [11, 10], [13, 7]], 0.8, 0.8, SG);
      open(1, 2);
      open(7, -4);
      open(13, 4);
    }
  }, { uw: 22, uh: 28 });

  /* ---- the funeral mute ---- */
  mk('funeral-mute', 'large tall funeral mute professional mourner top hat black crape weepers chalk face no eyes mouth sewn shut jaw to his chest undertaker man', 20, 48, (g, r) => {
    const CO = hex('#2e2c36'),
      CR = hex('#3e3846'),
      SKN = hex('#d6d2c6');
    const m = g.at(2, 5);
    // the weepers: crape streamers from the hat
    if (!r) {
      for (const [v, n] of [[m, 26], [m.flip(15), 22]]) {
        v.rect(-1, 3, 0, n, CR);
        v.col(-1, 3, n, lite(CR));
        v.pts([[-1, n + 1], [0, n + 2]], CR);
      }
    } else {
      for (const [v, e] of [[m, 0], [m.flip(15), 1]]) {
        v.worm([[2, 2], [-3, 4 + e], [-8, -1 + e], [-7, -8 + e * 2]], 1.6, 1, CR);
        v.worm([[2, 3], [-4, 9], [-9, 8 + e * 2], [-11, 14 - e]], 1.4, 0.8, CR);
      }
    }
    m.man({
      skin: SKN,
      top: CO,
      legs: CO,
      shoe: P.NIGHT,
      hand: hex('#c9c6ba'),
      tl: 13,
      ll: 17,
      coat: CO,
      coatLen: 8,
      arms: r ? 'long' : 'down',
      face: 'none',
      over(v, yT) {
        v.rect(4, -4, 11, 1, CO); // the hat
        v.row(2, 2, 13, CO);
        v.col(4, -4, 1, lite(CO));
        v.row(0, 4, 11, CR);
        v.row(1, 4, 11, CR);
        v.pts([[7, yT + 2], [7, yT + 5], [7, yT + 8]], CR);
        v.pts([[5, 6], [6, 6], [9, 6], [10, 6]], dark(SKN)); // where eyes would be
        if (!r) {
          v.row(9, 5, 10, K);
          v.pts([[5, 8], [7, 8], [9, 8], [6, 10], [8, 10], [10, 10]], hex('#5a5560'));
        } else {
          v.rect(5, 11, 10, 19, SKN); // the thread gives: the jaw hangs to his chest
          v.row(20, 6, 9, SKN);
          v.col(10, 12, 19, dark(SKN));
          v.rect(6, 8, 9, 18, K);
          v.pts([[6, 8], [9, 9], [6, 10], [9, 11], [6, 12], [9, 13], [6, 14], [9, 15], [6, 16], [9, 17]], P.BONE);
          v.pts([[5, 8], [10, 8], [4, 10], [11, 11]], hex('#5a5560'));
          v.col(7, 13, 16, P.GUM);
        }
      },
    });
  }, { uw: 40, uh: 56 });
};
