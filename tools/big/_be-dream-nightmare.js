/* The nightmare: bad dreams, the asylum, the wrong nursery. Drawn for be-dream.js (see _be-dream-kit.js). */
module.exports = (kit, H, mk) => {
  const { C, K, hex, mix, blend, dark, lite, rnd } = kit;
  const { man, face, FACES, vd, NIGHT, EYE, GUM, TOOTH } = H;
  const PALE = hex('#d2c4b0'),
    GREY = hex('#565868'),
    SICK = hex('#9aa088'),
    HAIRC = hex('#262228'),
    SUIT = hex('#2e2c3a'),
    GOWN = hex('#b9c0b4'),
    CANV = hex('#c4b894'),
    DOORC = hex('#6e5540'),
    RED = hex('#c23a2e'),
    RAW = hex('#b0606a'),
    BRUISE = hex('#5a4668'),
    PAPER = hex('#e0d8c0'),
    SHEET = hex('#cfd0c8');

  /** A head of the doll's size with a cap of hair: its face at x, y (8 x 9). */
  const head = (g, x, y, skin, hair, kind, eye = K) => {
    face(g, x, y, skin);
    (FACES[kind] || FACES.calm)(g, x, y, skin, eye);
    if (hair) {
      g.row(y - 1, x + 1, x + 6, hair);
      g.row(y, x, x + 7, hair);
      g.set(x, y + 1, hair);
      g.set(x + 7, y + 1, dark(hair));
    }
  };

  /* ---------- the tall ones ---------- */
  mk('foot-of-the-bed', 'thing at the foot of the bed thin grey figure bent under the ceiling white eyes long arms sleep paralysis demon large tall', 22, 48, (g, r) => {
    g.limb([[17, 20], [19, 33], [17, 45]], 2, dark(GREY)); // far leg
    g.limb([[13, 20], [11, 33], [13, 45]], 3, GREY);
    g.row(46, 10, 14, GREY);
    g.row(46, 15, 19, dark(GREY));
    g.tube([[15, 21], [17, 11], [13, 3], [7, 3]], 2.4, 1.8, GREY); // the back, bent where the ceiling is
    const [hx, hy] = r ? [-8, 12] : [0, 4];
    if (r) g.tube([[7, 3], [0, 5], [-4, 13]], 1.5, 1.5, GREY);
    if (!r) {
      g.limb([[12, 6], [12, 22], [11, 35]], 2, dark(GREY));
      g.hand(11, 35, 'd', dark(GREY), 3);
      g.limb([[9, 5], [7, 20], [8, 31]], 2, GREY);
      g.hand(8, 31, 'd', GREY, 3);
    } else {
      g.limb([[12, 6], [8, 27], [-3, 39]], 2, dark(GREY));
      g.hand(-3, 39, 'l', dark(GREY), 3);
      g.limb([[9, 5], [3, 24], [-9, 29]], 2, GREY);
      g.hand(-9, 29, 'l', GREY, 3);
    }
    g.oval(hx, hy, hx + 7, hy + (r ? 12 : 9), GREY);
    g.bevel();
    for (const [x, y] of [[16, 8], [16, 11], [15, 14], [15, 17]]) g.row(y, x - 1, x + 1, vd(GREY)); // ribs
    g.rect(hx + 1, hy + 3, hx + 2, hy + 4, C.white);
    g.rect(hx + 5, hy + 3, hx + 6, hy + 4, C.white);
    if (r) {
      g.rect(hx + 2, hy + 7, hx + 5, hy + 11, K);
      g.pts([[hx + 2, hy + 7], [hx + 4, hy + 7], [hx + 3, hy + 11], [hx + 5, hy + 11]], TOOTH);
    }
  }, { w: 36, dx: 14 });

  mk('keyhole-door', 'door that watches eye at the keyhole long arms from behind the door fingers round the edge large tall', 22, 46, (g, r) => {
    if (r) {
      g.limb([[4, 14], [-4, 20], [-9, 30]], 3, PALE);
      g.hand(-9, 30, 'd', PALE, 3);
      g.limb([[19, 18], [26, 14], [30, 6]], 3, PALE);
      g.hand(30, 6, 'u', PALE, 3);
      g.limb([[19, 34], [25, 38], [28, 43]], 3, dark(PALE));
      g.hand(28, 42, 'r', dark(PALE), 2);
    }
    g.rect(2, 1, 19, 45, dark(DOORC)); // frame
    g.rect(4, 3, 17, 45, DOORC);
    g.bevel();
    for (const [y0, y1] of [[5, 17], [29, 42]]) {
      g.frame(6, y0, 10, y1, dark(DOORC));
      g.frame(12, y0, 15, y1, dark(DOORC));
    }
    g.rect(13, 21, 15, 22, C.brass); // knob
    if (!r) {
      g.rect(13, 24, 14, 27, K); // keyhole
      g.set(13, 24, EYE);
      g.set(14, 24, K);
      g.pts([[18, 12], [18, 14], [18, 16]], PALE); // fingers round the edge
      g.pts([[19, 12], [19, 14], [19, 16]], dark(PALE));
    } else {
      g.rect(16, 3, 17, 45, K); // it stands ajar
      g.pts([[16, 9], [17, 15], [16, 26], [17, 33], [16, 39]], EYE);
      g.disc(10, 24, 4, K); // the keyhole has grown
      g.eye(10, 24, 3, RED, [-1, 0]);
      g.rect(9, 28, 11, 33, K);
    }
  }, { w: 44, dx: 12 });

  mk('clock-invigilator', 'invigilator with a clock for a face tall thin man in a black suit exam time running out large tall', 18, 48, (g, r) => {
    const f = g.at(1, 4);
    man(f, { head: false, top: SUIT, legs: SUIT, shoe: NIGHT, tl: 14, ll: 18, shirt: C.cream, tie: K, hand: PALE, arms: r ? { l: 'reach', r: 'up' } : { l: 'hold', r: 'down' }, al: 16, claw: r ? 2 : 0 });
    f.rect(7, 10, 8, 12, PALE);
    f.disc(7.5, 5, 5.2, C.brass);
    if (!r) {
      f.rect(5, 17, 9, 22, PAPER); // the papers
      f.pts([[6, 18], [7, 18], [8, 18], [6, 20], [7, 20]], C.ash);
    }
    g.bevel();
    f.disc(7.5, 5, 4, PAPER);
    f.pts([[7, 2], [8, 2], [4, 5], [11, 5], [7, 8], [8, 8]], K);
    if (!r) {
      f.line(7, 5, 7, 2, K);
      f.line(7, 5, 10, 6, K);
      f.set(7, 5, RED);
    } else {
      f.rect(5, 5, 10, 8, K); // it is time
      f.teeth(5, 10, 5, C.white, 2);
      f.teeth(6, 10, 8, C.white, 2);
      f.pts([[5, 3], [10, 3]], RED);
      f.pts([[1, -3], [14, -3], [-1, 1], [16, 1], [7, -4]], C.brass); // ringing
    }
  }, { w: 28, h: 52, dx: 8 });

  mk('drain-hair', 'hair that came up the drain tall column of wet black hair with one eye in it plughole large tall', 18, 46, (g, r) => {
    g.oval(3, 42, 14, 45, C.ash); // the drain
    g.oval(5, 43, 12, 44, K);
    if (r) {
      g.tube([[8, 16], [0, 12], [-6, 18], [-9, 28]], 2, 1, HAIRC);
      g.tube([[9, 18], [18, 12], [24, 16], [26, 26]], 2, 1, HAIRC);
      g.tube([[8, 24], [1, 28], [-3, 36]], 1.6, 1, HAIRC);
    }
    g.tube([[8.5, 43], [7, 34], [10, 24], [7, 14], [9, 5]], 2.2, r ? 4.6 : 3.4, HAIRC, HAIRC);
    g.strands(4, 13, 4, r ? 26 : 20, HAIRC, 7);
    g.bevel(g.x0, g.y0, g.x1, 40, 1.5, 0.7);
    for (const [x, y] of [[8, 20], [9, 28], [7, 35], [10, 12]]) g.col(x, y, y + 4, lite(lite(HAIRC)));
    g.pts([[4, 44], [13, 43]], lite(C.ash));
    if (!r) {
      g.rect(7, 8, 9, 9, EYE);
      g.set(8, 9, K);
    } else {
      g.eye(8, 9, 3, SICK, [-1, 1]);
      g.rect(6, 15, 11, 16, K);
      g.teeth(6, 11, 15, TOOTH, 2);
    }
  }, { w: 40, dx: 11 });

  mk('corner-stander', 'one who stands in the corner facing the wall patient in a gown back turned head turns right round large tall', 16, 44, (g, r) => {
    const f = g.at(0, 4);
    man(f, { skin: PALE, face: 'none', top: GOWN, sleeve: GOWN, robe: GOWN, tl: 12, ll: 16, hand: PALE, arms: 'down', al: 15 });
    f.rect(5, 38, 6, 39, PALE); // heels
    f.rect(9, 38, 10, 39, PALE);
    if (r) f.rect(6, 10, 9, 13, PALE);
    g.bevel();
    f.col(8, 12, 38, dark(GOWN)); // the gown ties at the back
    f.pts([[7, 15], [9, 15], [7, 22], [9, 22], [7, 29], [9, 29]], C.white);
    const HR = hex('#8a8680');
    if (!r) {
      f.rect(4, 2, 11, 6, HR); // the back of a cropped head
      f.row(1, 5, 10, HR);
      f.row(7, 5, 10, HR);
      f.pts([[3, 6], [3, 7], [12, 6], [12, 7]], PALE); // ears
      f.row(9, 6, 9, vd(PALE));
    } else {
      f.rect(4, 2, 11, 3, HR);
      f.row(1, 5, 10, HR);
      f.pts([[3, 6], [3, 7], [12, 6], [12, 7]], PALE);
      FACES.wide(f, 4, 3, PALE, RED);
      FACES.smile(f, 4, 3, PALE, RED);
      f.pts([[6, 12], [8, 13], [7, 14], [9, 12], [7, 12]], vd(PALE)); // the neck, wrung
      f.pts([[1, 26], [2, 27], [3, 26], [12, 26], [13, 27], [14, 26]], PALE); // the hands are still the wrong way
    }
  });

  mk('string-hand', 'hand from above with strings great pale hand and the small puppet man it works marionette large tall', 24, 48, (g, r) => {
    const SK = hex('#c8b8a8');
    g.rect(8, 0, 16, 6, SK); // wrist, out of the dark above
    g.rect(5, 5, 19, 12, SK);
    const tips = r ? [[2, 15], [6, 20], [11, 22], [16, 20], [21, 15]] : [[4, 17], [8, 19], [11, 20], [15, 19], [19, 17]];
    tips.forEach(([x, y], i) => g.limb([[5 + i * 3.5, 11], [x, y]], 3, SK));
    g.bevel();
    g.pts([[8, 8], [12, 8], [16, 8]], dark(SK)); // knuckles
    if (r) g.eye(12, 6, 2, RED, [0, 1]);
    const py = r ? 26 : 31; // the little man
    const P = hex('#8a6a4a');
    const parts = r ? [[5, py + 2], [9, py + 1], [12, py - 1], [15, py + 1], [19, py + 3]] : [[8, py + 8], [10, py + 2], [12, py], [14, py + 2], [16, py + 8]];
    tips.forEach(([x, y], i) => g.line(x, y + 1, parts[i][0], parts[i][1], C.ash));
    g.rect(10, py, 14, py + 4, PALE);
    g.rect(10, py + 5, 14, py + 10, SUIT);
    g.set(12, py + 6, C.cream);
    if (!r) {
      g.rect(8, py + 5, 9, py + 9, SUIT);
      g.rect(15, py + 5, 16, py + 9, SUIT);
      g.rect(10, py + 11, 11, py + 15, P);
      g.rect(13, py + 11, 14, py + 15, P);
      g.pts([[11, py + 2], [13, py + 2]], K);
    } else {
      g.line(9, py + 5, 5, py + 2, SUIT);
      g.line(9, py + 6, 5, py + 3, SUIT);
      g.line(15, py + 5, 19, py + 3, SUIT);
      g.line(15, py + 6, 19, py + 4, SUIT);
      g.limb([[10, py + 11], [7, py + 14], [9, py + 18]], 2, P);
      g.limb([[14, py + 11], [17, py + 15], [15, py + 19]], 2, P);
      g.pts([[11, py + 1], [13, py + 1]], K);
      g.rect(11, py + 3, 13, py + 4, K);
    }
    g.shadow(8, 16, 46);
  });

  mk('long-legged-hatter', 'long legged man in a hat tall dark shape in a long coat and wide brim no face two pale eyes large tall', 20, 48, (g, r) => {
    const f = g.at(2, 3);
    const CT = hex('#24222c');
    if (r) {
      g.limb([[8, 23], [1, 34], [-4, 45]], 4, CT);
      g.limb([[11, 23], [17, 33], [15, 45]], 4, dark(CT));
      g.rect(-8, 46, -2, 47, K);
      g.rect(11, 46, 17, 47, K);
    }
    man(f, { skin: NIGHT, face: 'none', hat: ['brim', CT], top: CT, legs: r ? false : CT, shoe: K, tl: 9, ll: r ? 0 : 24, coat: CT, coatLen: 9, arms: r ? { l: 'reach', r: 'down' } : 'down', al: 19, hand: PALE, claw: 3 });
    f.rect(1, 2, 14, 3, CT); // the brim, wider
    g.bevel(g.x0, g.y0, g.x1, g.y1, 1.7, 0.7);
    f.pts([[6, 7], [9, 7]], C.white);
    if (r) {
      f.rect(6, 9, 9, 10, K);
      f.teeth(6, 9, 9, C.white, 1);
    }
  }, { w: 34, dx: 10 });

  mk('tree-line-antlers', 'antlered shape at the tree line tall dark thing of bark and branches two small lights for eyes large tall', 28, 48, (g, r) => {
    const BK = hex('#3a342e');
    const br = (pts) => g.limb(pts, 2, BK);
    g.poly([[10, 12], [17, 12], [21, 47], [6, 47]], BK); // the body, a trunk
    g.oval(9, 6, 18, 16, BK);
    if (!r) {
      br([[11, 7], [7, 3], [3, 4]]);
      br([[7, 3], [6, 0]]);
      br([[16, 7], [20, 3], [24, 4]]);
      br([[20, 3], [21, 0]]);
      g.limb([[9, 16], [6, 28], [7, 38]], 2, BK);
      g.limb([[18, 16], [21, 28], [20, 38]], 2, dark(BK));
    } else {
      br([[11, 7], [4, 0], [-4, -2]]);
      br([[4, 0], [3, -6]]);
      br([[7, 3], [0, 5]]);
      br([[16, 7], [23, 0], [31, -2]]);
      br([[23, 0], [24, -6]]);
      br([[20, 3], [27, 5]]);
      g.hand(-5, -2, 'l', BK, 2);
      g.hand(32, -2, 'r', BK, 2);
      g.hand(3, -7, 'u', BK, 2);
      g.hand(24, -7, 'u', BK, 2);
      g.limb([[9, 16], [1, 24], [-4, 34]], 2, BK);
      g.hand(-4, 34, 'd', BK, 3);
      g.limb([[18, 16], [26, 24], [31, 34]], 2, dark(BK));
      g.hand(31, 34, 'd', dark(BK), 3);
    }
    g.bevel(g.x0, g.y0, g.x1, g.y1, 1.5, 0.7);
    for (const [x, y, n] of [[11, 22, 8], [15, 28, 10], [9, 36, 8], [17, 38, 7], [13, 18, 5]]) g.col(x, y, y + n, vd(BK)); // bark
    g.pts([[11, 10], [15, 10]], C.flameLight);
    if (r) {
      g.jaws((v) => v.poly([[12, 20], [15, 20], [17, 40], [10, 40]], 1), { len: 2 }); // it opens down the middle
      g.pts([[10, 10], [16, 10], [11, 9], [15, 9]], C.flame);
    }
  }, { w: 46, h: 58, dx: 9 });

  /* ---------- the long ones ---------- */
  mk('three-faceless', 'three faceless ones grown together side by side in one gown blank heads joined at the shoulder six legs large long', 44, 36, (g, r) => {
    const hs = [[4, 2], [18, 1], [32, 2]];
    for (const [x] of hs) {
      g.hleg(x, 25, 35, PALE, -1, PALE);
      g.hleg(x + 5, 25, 35, PALE, 1, PALE);
    }
    g.rect(10, 15, 34, 22, dark(GOWN)); // one gown between the three
    for (const [x, y] of hs) {
      g.rect(x - 1, 12, x + 8, 27, GOWN);
      g.row(11, x + 1, x + 6, GOWN);
      g.rect(x + 3, y + 9, x + 4, 11, dark(PALE));
      face(g, x, y, PALE);
    }
    if (!r) {
      g.rect(0, 13, 2, 24, GOWN);
      g.rect(0, 25, 2, 27, PALE);
      g.rect(41, 13, 43, 24, GOWN);
      g.rect(41, 25, 43, 27, PALE);
    } else {
      g.limb([[3, 14], [-3, 12], [-7, 6]], 3, GOWN);
      g.hand(-7, 5, 'u', PALE, 2);
      g.limb([[41, 14], [47, 12], [51, 6]], 3, GOWN);
      g.hand(51, 5, 'u', PALE, 2);
      g.limb([[14, 18], [13, 24], [9, 29]], 2, PALE); // and hands from where they join
      g.hand(9, 29, 'd', PALE, 2);
      g.limb([[29, 18], [30, 24], [34, 29]], 2, PALE);
      g.hand(34, 29, 'd', PALE, 2);
    }
    g.bevel();
    for (const [x] of hs) {
      g.col(x + 3, 14, 26, dark(GOWN));
      g.col(x + 6, 17, 26, dark(GOWN));
    }
    for (const x of [13, 15, 27, 29]) g.set(x, 18, vd(GOWN)); // stitches
    for (const [x, y] of hs) {
      if (!r) {
        g.row(y + 3, x + 2, x + 5, dark(PALE)); // a dent where the eyes would be
        g.set(x + 4, y + 4, PALE);
      } else {
        g.rect(x + 3, y + 1, x + 4, y + 7, K); // each opens down the middle
        g.pts([[x + 2, y + 2], [x + 5, y + 3], [x + 2, y + 4], [x + 5, y + 5], [x + 2, y + 6]], C.white);
      }
    }
  }, { w: 62, dx: 9 });

  mk('hound-that-chases', 'hound that chases lean black dog with a human mouth full of flat teeth and human eyes never tires large long', 42, 24, (g, r) => {
    const DG = hex('#2e2c34');
    g.limb([[30, 12], [32, 18], [30, 22]], 2, dark(DG));
    g.limb([[19, 12], [20, 18], [19, 22]], 2, dark(DG));
    g.limb([[34, 12], [37, 17], [34, 22]], 3, DG);
    g.limb([[15, 12], [13, 17], [14, 22]], 3, DG);
    g.row(23, 12, 15, DG);
    g.row(23, 32, 35, DG);
    g.limb([[36, 8], [40, 5], [41, 1]], 2, DG);
    g.oval(12, 5, 37, 14, DG);
    g.rect(22, 12, 30, 14, 0);
    g.clearRect(22, 13, 30, 14); // a starved waist
    g.oval(4, 1, 14, 12, DG);
    g.rect(0, 6, 7, r ? 13 : 11, DG);
    g.pts([[10, 0], [11, 0], [13, 0], [13, 1]], DG);
    g.bevel(g.x0, g.y0, g.x1, g.y1, 1.6, 0.7);
    for (const x of [19, 22, 25]) g.col(x, 7, 11, lite(DG));
    if (!r) {
      g.rect(6, 4, 7, 5, C.white);
      g.set(6, 5, K);
      g.rect(0, 9, 9, 10, K);
      g.teeth(0, 9, 9, C.white, 1);
      g.pts([[10, 8], [11, 7]], K);
    } else {
      g.rect(5, 3, 7, 5, C.white);
      g.set(6, 4, RED);
      g.rect(9, 3, 11, 5, C.white);
      g.set(10, 4, RED);
      g.rect(0, 8, 10, 12, GUM);
      g.teeth(0, 10, 8, C.white, 1);
      g.teeth(0, 9, 12, C.white, 1);
      g.row(10, 1, 6, RAW);
      g.pts([[11, 7], [12, 6]], K);
    }
  });

  mk('sheet-crawler', 'something long under the bedsheet crawling white sheet with a spine showing many bare feet a hand at the hem large long', 48, 18, (g, r) => {
    for (const x of [12, 18, 25, 31, 38, 43]) g.rect(x, 16, x + 2, 17, x % 2 ? PALE : dark(PALE));
    const back = r ? [[46, 13], [38, 9], [28, 11], [18, 6], [10, -2], [6, -8]] : [[46, 13], [38, 9], [28, 11], [18, 7], [9, 10]];
    g.tube(back, 2.5, r ? 5.5 : 5, SHEET, SHEET);
    g.poly(r ? [[14, 6], [47, 12], [47, 15], [12, 15]] : [[5, 11], [47, 12], [47, 15], [4, 15]], SHEET);
    if (r) g.poly([[1, -8], [12, -8], [16, 15], [0, 15]], SHEET);
    g.bevel();
    for (const [x, y] of [[40, 9], [35, 9], [30, 10], [25, 9], [20, 7], [15, 7]]) g.row(y + (r && x < 22 ? -1 : 0), x, x + 1, dark(SHEET)); // a spine under it
    for (const [x, y, n] of [[42, 11, 4], [33, 11, 4], [23, 10, 5], [13, 11, 4]]) g.col(x, y, y + n, dark(SHEET));
    if (!r) {
      g.rect(2, 15, 4, 17, PALE); // a hand at the hem
      g.pts([[1, 17], [3, 17], [5, 17]], dark(PALE));
      g.pts([[7, 9], [10, 9]], vd(SHEET)); // where the eyes press
    } else {
      g.poly([[3, -4], [11, -5], [13, 15], [2, 15]], K); // it lifts the hem
      g.rect(5, -2, 6, -1, EYE);
      g.rect(9, -2, 10, -1, EYE);
      g.pts([[4, 3], [7, 4], [10, 3], [6, 7], [9, 8], [5, 11]], EYE);
      g.limb([[7, 10], [-1, 9], [-7, 14]], 2, PALE);
      g.hand(-7, 14, 'l', PALE, 2);
      g.limb([[9, 13], [2, 16], [-2, 17]], 2, dark(PALE));
    }
  }, { w: 58, h: 30, dx: 10 });

  mk('great-head', 'great head that crawls on its fingers enormous bald sleeping head walking on many fingers large long', 40, 30, (g, r) => {
    const SK = hex('#c9b8a4');
    const l = r ? 7 : 0;
    for (let i = 0; i < 8; i++) {
      const x = 6 + i * 4;
      g.limb([[x, 20 - l], [x + (i % 2 ? 2 : -2), 25 - l * 0.6], [x, 28]], 2, i % 2 ? dark(SK) : SK);
      g.set(x - 1, 29, dark(SK));
      g.set(x, 29, TOOTH);
    }
    g.oval(3, -l, 36, 22 - l, SK);
    g.oval(34, 8 - l, 38, 15 - l, SK);
    g.bevel();
    g.col(18, 9 - l, 14 - l, dark(SK));
    g.row(14 - l, 16, 19, dark(SK));
    g.set(36, 11 - l, vd(SK));
    g.pts([[14, 1 - l], [20, -l + 1], [26, 2 - l]], vd(SK)); // a few hairs
    if (!r) {
      g.row(10, 8, 13, vd(SK));
      g.row(10, 22, 27, vd(SK));
      g.pts([[8, 11], [13, 11], [22, 11], [27, 11]], dark(SK));
      g.row(18, 13, 23, vd(SK));
    } else {
      g.eye(11, 9 - l, 3, SICK, [-1, 1]);
      g.eye(25, 9 - l, 3, SICK, [-1, 1]);
      g.maw(9, 16 - l, 27, 20 - l, { tongue: RAW });
    }
  }, { h: 37 });

  mk('wheelchair-follower', 'wheelchair that follows empty chair pushed along by its own two long pale arms tartan rug asylum', 34, 30, (g, r) => {
    const ST = hex('#8a8c90');
    const ring = (cx, cy, rad, col) => {
      for (let a = 0; a < 64; a++) g.set(Math.round(cx + Math.cos((a * Math.PI) / 32) * rad), Math.round(cy + Math.sin((a * Math.PI) / 32) * rad), col);
    };
    g.rect(23, 3, 24, 17, ST); // the back
    g.row(3, 24, 29, ST);
    g.rect(9, 15, 24, 17, hex('#5a3a36'));
    g.line(9, 17, 5, 24, ST);
    g.row(25, 2, 6, ST);
    g.line(11, 17, 8, 25, ST);
    ring(8, 26, 2.4, ST);
    g.rect(11, r ? 6 : 10, 22, 14, BRUISE); // the rug
    if (r) g.oval(12, 3, 21, 10, BRUISE);
    ring(20, 20, 9, ST);
    ring(20, 20, 8.4, dark(ST));
    for (const [dx, dy] of [[0, 8], [8, 0], [6, 6], [-6, 6]]) g.line(20 - dx, 20 - dy, 20 + dx, 20 + dy, dark(ST));
    g.disc(20, 20, 1.2, ST);
    if (!r) {
      g.limb([[24, 6], [29, 11], [24, 12]], 2, PALE); // it wheels itself
      g.rect(20, 10, 23, 12, PALE);
      g.limb([[23, 8], [15, 9], [13, 13]], 2, dark(PALE));
    } else {
      g.limb([[24, 6], [14, 4], [2, 9]], 2, PALE);
      g.hand(2, 9, 'l', PALE, 3);
      g.limb([[23, 9], [12, 12], [1, 17]], 2, dark(PALE));
      g.hand(1, 17, 'l', dark(PALE), 3);
    }
    g.bevel();
    g.over(11, 3, 22, 14, dark(BRUISE), (x, y) => x % 4 === 0 || y % 4 === 0);
    if (r) {
      g.rect(14, 6, 15, 7, EYE);
      g.rect(18, 6, 19, 7, EYE);
      g.pts([[14, 7], [18, 7]], K);
    }
  }, { w: 40, dx: 6 });

  /* ---------- the ones your own size ---------- */
  mk('night-hag', 'night hag old woman who squats on the sleeper chest crouched in a shawl long hands wild grey hair', 22, 24, (g, r) => {
    const SH = hex('#3c3444'),
      HS = hex('#cbc6a8'),
      HR = hex('#56545e');
    g.oval(3, 9, 18, 23, SH);
    g.oval(4, 0, 17, 12, HR);
    g.strands(4, 17, 6, 17, HR, 3, 3);
    g.oval(3, 13, 9, 21, dark(SH)); // knees up
    g.oval(12, 13, 18, 21, dark(SH));
    g.rect(3, 21, 8, 23, HS);
    g.rect(13, 21, 18, 23, HS);
    if (!r) {
      g.limb([[4, 11], [2, 15], [5, 17]], 2, HS);
      g.hand(5, 17, 'd', HS, 2);
      g.limb([[17, 11], [19, 15], [16, 17]], 2, HS);
      g.hand(16, 17, 'd', HS, 2);
    } else {
      g.limb([[4, 11], [-3, 8], [-6, 13]], 2, HS);
      g.hand(-6, 13, 'd', HS, 4);
      g.limb([[17, 11], [24, 8], [27, 13]], 2, HS);
      g.hand(27, 13, 'd', HS, 4);
    }
    g.bevel();
    head(g, 7, 2, HS, null, r ? 'fangs' : 'stare', r ? RED : K);
    g.row(1, 8, 13, HR);
    g.pts([[7, 2], [14, 2], [7, 3], [14, 4]], HR);
    g.pts([[4, 23], [6, 23], [8, 23], [14, 23], [16, 23], [18, 23]], dark(HS)); // toes
    g.pts([[9, 12], [12, 12]], vd(SH));
  }, { w: 38, dx: 8 });

  mk('keyhole-mother', 'mother with the wrong face a keyhole where the face should be woman in an apron hair in a bun', 16, 34, (g, r) => {
    const DR = hex('#6a5a6e');
    const f = g.at(0, 1);
    man(f, { skin: PALE, face: 'none', hair: ['bun', C.woodDark], top: DR, robe: DR, apron: C.cream, tl: 10, ll: 11, hand: PALE, arms: r ? { l: 'reach', r: 'fwd' } : 'hold' });
    g.bevel();
    if (!r) {
      f.rect(7, 5, 8, 6, K);
      f.set(7, 7, K);
      f.rect(7, 8, 8, 9, K);
      f.set(8, 7, K);
    } else {
      f.disc(7.5, 6, 2.2, K); // somebody is looking out
      f.rect(6, 8, 9, 11, K);
      f.rect(7, 5, 8, 6, EYE);
      f.set(7, 6, RED);
      f.pts([[6, 10], [9, 10], [7, 11]], PALE); // and has fingers
      f.pts([[3, 0], [12, 1], [2, 3], [13, 4]], C.woodDark);
    }
  }, { w: 24, dx: 8 });

  mk('all-teeth-head', 'head that is all teeth bald floating head with no eyes only rows and rows of teeth', 16, 17, (g, r) => {
    const SK = hex('#bfae98');
    const u = r ? -4 : 0;
    g.disc(7.5, 7, 6.6, SK);
    if (r) {
      g.rect(1, -3, 14, 4, SK);
      g.oval(1, -6, 14, 2, SK);
    }
    g.pts([[0, 6 + u], [15, 6 + u]], SK); // ears
    g.bevel();
    if (!r) {
      for (const y of [3, 6, 9, 12]) {
        const a = y === 3 || y === 12 ? 4 : 2;
        g.row(y + 1, a, 15 - a, GUM);
        g.teeth(a, 15 - a, y, TOOTH, 1);
      }
    } else {
      g.rect(2, 2, 13, 10, K);
      g.fangs(2, 13, 2, 3, 1, TOOTH, 2);
      g.fangs(3, 13, 10, 3, -1, TOOTH, 2);
      g.teeth(3, 12, -2, TOOTH, 1);
      g.row(-1, 3, 12, GUM);
      g.teeth(4, 11, 12, TOOTH, 1);
      g.rect(6, 6, 9, 7, RAW);
    }
    g.shadow(4, 11, 15);
  }, { h: 24 });

  mk('falling-man', 'falling man upside down in his suit and tie hanging in the air always falling never landing', 18, 38, (g, r) => {
    const v = H.view((x, y, c) => g.set(x + 1, 32 - y, c), (x, y) => g.get(x + 1, 32 - y), (x, y) => g.clear(x + 1, 32 - y));
    v.root = g.root;
    man(v, { skin: PALE, face: r ? 'scream' : 'wide', eye: r ? C.white : K, hair: ['parted', C.woodDark], top: SUIT, legs: SUIT, shoe: C.woodDark, shirt: C.cream, tl: 10, ll: 10, arms: r ? 'out' : 'up', hand: PALE });
    g.bevel();
    v.pts([[8, 12], [9, 11], [10, 11], [11, 10]], RED); // the tie hangs the wrong way
    v.col(12, 5, 10, RED);
    v.set(13, 5, RED);
    if (r) {
      v.pts([[3, 0], [5, -1], [10, -1], [12, 0], [4, 1], [11, 1]], C.woodDark); // hair on end
      for (const x of [2, 8, 15]) g.col(x, -8, -4, C.ash); // the air going by
    }
    g.shadow(4, 13, 36);
  }, { w: 26, h: 48, dx: 4 });

  mk('melted-runner', 'runner whose legs have melted into the floor man sunk to the waist in a pool of himself cannot run', 18, 30, (g, r) => {
    const TR = hex('#4a4e5e');
    const s = r ? 7 : 0;
    const f = g.at(1, s);
    g.oval(0, 25, 17, 29, TR); // the pool
    g.poly([[5, 20 + s], [12, 20 + s], [15, 27], [2, 27]], TR);
    man(f, { skin: PALE, face: r ? 'scream' : 'wide', hair: ['crop', C.woodDark], top: hex('#8a8a70'), legs: false, ll: 0, tl: 9, arms: r ? 'up' : { l: 'reach', r: 'hip' }, hand: PALE });
    g.bevel();
    for (const [x, y, n] of [[5, 21 + s, 4], [8, 22 + s, 3], [11, 21 + s, 5], [14, 26, 1]]) g.col(x, y, Math.min(27, y + n), lite(TR)); // running down
    g.row(27, 3, 9, lite(TR));
    g.pts([[2, 28], [13, 28], [15, 27]], dark(TR));
    if (r) {
      g.rect(1, 23, 2, 25, PALE); // his own feet come up beside him
      g.pts([[0, 22], [2, 22]], PALE);
      g.rect(14, 24, 16, 25, C.woodDark);
    }
  }, { w: 26, h: 34, dx: 4 });

  mk('spider-mouth', 'sleeper with spiders pouring out of the mouth man in striped pyjamas head tipped back black spiders', 16, 34, (g, r) => {
    const PJ = hex('#8a9aa8');
    const f = g.at(0, 1);
    man(f, { skin: SICK, face: r ? 'hollow' : 'shut', eye: C.white, hair: ['thin', C.ash], top: PJ, legs: PJ, shoe: false, tl: 10, ll: 11, arms: r ? 'out' : 'down', hand: SICK });
    f.rect(4, 31, 6, 32, SICK);
    f.rect(9, 31, 11, 32, SICK);
    g.bevel();
    f.over(1, 12, 14, 30, dark(PJ), (x) => x % 2 === 0);
    const sp = (x, y) => {
      g.pts([[x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]], HAIRC);
      g.set(x, y, K);
    };
    if (!r) {
      f.row(9, 7, 8, K);
      sp(10, 12);
    } else {
      f.rect(6, 8, 9, 11, K);
      f.rect(7, 12, 8, 22, K);
      for (const [x, y] of [[6, 14], [10, 15], [5, 18], [9, 19], [11, 22], [4, 23], [7, 25], [10, 27], [3, 29], [13, 31], [1, 33], [15, 28], [-3, 33], [18, 33], [-2, 27], [18, 22], [13, 11], [2, 12]]) sp(x, y);
    }
  }, { w: 26, dx: 5 });

  mk('jacket-patient', 'patient in a strait jacket with a second face under the canvas tall bald asylum inmate arms bound large tall', 16, 42, (g, r) => {
    const f = g.at(0, 2);
    man(f, { skin: SICK, face: r ? 'dead' : 'stare', top: CANV, legs: GOWN, shoe: false, tl: 14, ll: 14, arms: 'none' });
    f.rect(2, 13, 13, 22, CANV); // the arms, crossed and strapped
    f.rect(4, 38, 6, 39, SICK);
    f.rect(9, 38, 11, 39, SICK);
    if (r) f.oval(2, 12, 13, 25, CANV);
    g.bevel();
    f.row(17, 2, 13, dark(CANV));
    f.row(21, 2, 13, dark(CANV));
    f.pts([[2, 19], [13, 19]], C.woodDark);
    f.col(1, 18, 20, C.woodDark); // straps
    f.col(14, 18, 20, C.woodDark);
    if (!r) {
      f.pts([[5, 15], [9, 15]], dark(CANV)); // something presses from inside
      f.row(19, 5, 9, dark(CANV));
      f.pts([[7, 17], [11, 23], [4, 23]], C.ash);
    } else {
      f.rect(4, 14, 5, 15, K); // and tears its way to the light
      f.rect(9, 14, 10, 15, K);
      f.pts([[4, 14], [9, 14]], RED);
      f.rect(3, 18, 11, 23, GUM);
      f.rect(4, 19, 10, 22, K);
      f.teeth(3, 11, 18, TOOTH, 2);
      f.teeth(4, 11, 23, TOOTH, 2);
      f.pts([[2, 17], [12, 17], [2, 24], [12, 24], [1, 16], [13, 25]], PAPER); // torn canvas
    }
  });

  mk('paper-grandmother', 'grandmother with skin of paper old woman white and creased shawl stick the paper tears', 16, 32, (g, r) => {
    const SHL = hex('#5a4a52');
    const f = g.at(0, -1);
    man(f, { skin: PAPER, face: r ? 'none' : 'shut', hair: ['bun', C.ash], top: SHL, robe: hex('#48444e'), tl: 10, ll: 11, hand: PAPER, arms: r ? { l: 'reach', r: 'down' } : { l: 'hold', r: 'down' } });
    if (!r) f.col(0, 16, 32, C.woodDark); // her stick
    g.bevel();
    f.pts([[5, 5], [10, 8], [6, 10], [9, 4]], C.ash); // creases
    f.row(15, 4, 11, dark(SHL));
    f.pts([[5, 17], [7, 18], [9, 17], [11, 18]], lite(SHL));
    if (!r) f.pts([[5, 6], [6, 6], [9, 6], [10, 6]], C.brass);
    else {
      f.poly([[6, 3], [11, 4], [10, 10], [7, 11]], K); // the face comes away
      f.pts([[7, 6], [9, 6]], EYE);
      f.row(9, 7, 9, TOOTH);
      f.pts([[12, 4], [13, 5], [13, 6], [14, 7], [12, 9], [13, 10], [5, 11], [4, 12]], PAPER); // in strips
      f.pts([[-6, 20], [-5, 22], [14, 24], [15, 26]], PAPER);
    }
  }, { w: 26, dx: 8 });

  mk('smile-gloves', 'smile in the dark a wide white grin and two white gloves and nothing else floating', 22, 22, (g, r) => {
    const WG = hex('#dcd8cc');
    if (!r) {
      g.poly([[2, 1], [19, 1], [15, 6], [6, 6]], K);
      g.pts([[1, 0], [20, 0]], K);
      g.teeth(4, 17, 2, C.white, 1);
      g.teeth(5, 16, 3, C.white, 1);
      g.teeth(7, 14, 4, C.white, 1);
      g.rect(1, 12, 4, 15, WG);
      g.rect(17, 12, 20, 15, WG);
      g.pts([[1, 16], [3, 16], [18, 16], [20, 16], [5, 13], [16, 13]], WG);
      g.rect(1, 10, 4, 11, dark(WG));
      g.rect(17, 10, 20, 11, dark(WG));
    } else {
      g.poly([[2, 0], [19, 0], [15, 9], [6, 9]], K);
      g.teeth(3, 18, 1, C.white, 1);
      g.row(2, 4, 17, C.white);
      g.teeth(7, 14, 8, C.white, 1);
      g.rect(9, 5, 12, 6, RAW);
      g.pts([[6, -4], [15, -4]], C.white); // and now two eyes
      g.hand(-3, 10, 'u', WG, 3);
      g.hand(24, 10, 'u', WG, 3);
      g.rect(-4, 11, -2, 13, dark(WG));
      g.rect(23, 11, 25, 13, dark(WG));
    }
    g.shadow(6, 15, 20);
  }, { w: 34, h: 28, dx: 6 });

  mk('ownerless-shadow', 'shadow with no owner getting up off the floor flat black shape of a man peeling itself upright', 26, 20, (g, r) => {
    const SH = hex('#1c1a24');
    g.oval(4, 15, 25, 19, SH); // lying where it fell
    if (!r) {
      g.poly([[5, 16], [10, 16], [9, 6], [5, 5]], SH); // one shoulder up
      g.disc(6, 3, 3, SH);
      g.limb([[5, 8], [1, 12], [2, 17]], 2, SH);
    } else {
      g.poly([[8, 17], [15, 17], [13, -6], [7, -8]], SH);
      g.disc(9, -12, 3.4, SH);
      g.rect(8, -9, 10, -7, SH);
      g.limb([[7, -6], [0, -2], [-5, 4]], 2, SH);
      g.hand(-5, 4, 'd', SH, 4);
      g.limb([[13, -6], [19, -1], [20, 7]], 2, SH);
      g.hand(20, 7, 'd', SH, 4);
    }
    g.bevel(g.x0, g.y0, g.x1, g.y1, 1.9, 0.8);
    if (!r) g.pts([[4, 3], [7, 3]], C.white);
    else {
      g.pts([[7, -13], [8, -13], [10, -13], [11, -13]], C.white);
      g.row(-10, 8, 10, C.white);
    }
  }, { w: 34, h: 40, dx: 7 });

  mk('sack-pointer', 'man with a sack over his head who points at you rope round the neck old work clothes', 16, 34, (g, r) => {
    const f = g.at(0, 1);
    man(f, { head: false, top: hex('#5e5a4e'), legs: hex('#3e3a36'), shoe: C.woodDark, tl: 10, ll: 11, hand: PALE, arms: r ? { l: 'out', r: 'out' } : { l: 'out', r: 'down' }, claw: r ? 2 : 1, belt: C.woodDark });
    f.rect(4, 3, 11, 11, CANV);
    f.row(2, 5, 10, CANV);
    f.pts([[4, 1], [11, 1], [3, 12], [12, 12]], CANV); // the corners of the sack
    f.row(12, 4, 11, CANV);
    g.bevel();
    f.row(11, 4, 11, C.woodDark); // rope
    f.col(9, 12, 15, C.woodDark);
    f.pts([[6, 4], [9, 9], [5, 8]], dark(CANV));
    if (!r) f.pts([[6, 6], [9, 6]], vd(CANV));
    else {
      f.rect(5, 5, 6, 6, K); // holes, torn from inside
      f.rect(9, 5, 10, 6, K);
      f.set(6, 6, EYE);
      f.set(9, 6, EYE);
      f.poly([[6, 8], [9, 8], [8, 10], [7, 10]], K);
    }
  }, { w: 28, dx: 6 });

  /* ---------- the small ones ---------- */
  mk('pillow-mouth', 'pillow with a mouth striped ticking pillow that bites feathers', 16, 10, (g, r) => {
    const PL = hex('#d4d0c0');
    g.rect(1, r ? 0 : 2, 14, 8, PL);
    g.pts([[0, r ? -1 : 1], [15, r ? -1 : 1], [0, 9], [15, 9]], PL);
    g.bevel();
    g.over(1, -1, 14, 8, hex('#8a9ab0'), (x) => x % 4 === 1);
    if (!r) {
      g.row(6, 3, 12, dark(PL));
      g.pts([[2, 5], [13, 5]], dark(PL));
    } else {
      g.maw(2, 2, 13, 7, { tongue: RAW });
      g.pts([[3, -4], [8, -6], [12, -3], [17, -1]], C.white); // feathers
    }
  }, { w: 20, h: 16 });

  mk('eye-cluster', 'eyes in the dark a floating cluster of watching eyes in a blot of black', 14, 16, (g, r) => {
    const DK = hex('#1c1a24');
    g.oval(1, 1, 12, 11, DK);
    if (r) {
      g.oval(-2, -1, 15, 13, DK);
      g.strands(0, 13, 12, 17, DK, 4, 3);
    }
    g.bevel(g.x0, g.y0, g.x1, g.y1, 1.8, 0.8);
    if (!r) {
      g.eye(4, 4, 1, K);
      g.eye(9, 6, 1, K, [-1, 0]);
      g.row(9, 4, 6, EYE);
      g.set(11, 3, EYE);
      g.set(3, 8, EYE);
    } else {
      g.eye(3, 3, 2, RED, [0, 1]);
      g.eye(10, 6, 2, SICK, [-1, 0]);
      g.eye(5, 9, 1, K);
      g.eye(11, 1, 1, K, [-1, 1]);
      g.eye(0, 8, 1, K, [1, 0]);
      g.eye(8, 12, 1, K, [0, -1]);
      g.pts([[7, 0], [13, 10], [1, 12]], EYE);
    }
    g.shadow(3, 10, 14);
  }, { w: 20, h: 22, dx: 3 });

  mk('alarm-screamer', 'alarm clock that screams twin bell clock on two thin legs running with a mouth for a face', 12, 14, (g, r) => {
    const BR = hex('#a8763a');
    g.rect(3, 10, 4, 12, K);
    g.rect(8, 10, 9, 12, K);
    g.row(13, r ? 1 : 2, 4, K);
    g.row(13, 8, r ? 11 : 10, K);
    g.disc(2.5, 1.5, 1.6, BR); // bells
    g.disc(9.5, 1.5, 1.6, BR);
    g.rect(5, 0, 6, 1, C.ash);
    g.disc(5.5, 6, 4.6, BR);
    g.bevel();
    g.disc(5.5, 6, 3.2, PAPER);
    if (!r) {
      g.line(5, 6, 5, 4, K);
      g.line(5, 6, 7, 7, K);
      g.pts([[5, 3], [8, 6], [3, 6], [5, 9]], C.ash);
    } else {
      g.rect(3, 5, 8, 8, K);
      g.teeth(3, 8, 5, C.white, 2);
      g.teeth(4, 8, 8, C.white, 2);
      g.pts([[4, 3], [7, 3]], RED);
      g.pts([[0, -2], [12, -2], [-2, 1], [14, 1], [-1, 4], [13, 4]], C.brass); // the din
    }
  }, { w: 18, h: 18, dx: 3 });

  mk('bed-worms', 'worms in the bedclothes knot of pale blind worms with little mouths squirming', 16, 8, (g, r) => {
    const WM = hex('#d8c0b4');
    if (!r) {
      g.tube([[1, 6], [4, 3], [7, 6], [10, 4]], 1, 1, WM);
      g.tube([[5, 7], [9, 6], [12, 7], [15, 5]], 1, 1, dark(WM));
      g.tube([[2, 2], [6, 1], [9, 2]], 0.8, 0.8, WM);
    } else {
      g.tube([[2, 7], [4, 2], [2, -4]], 1.2, 1, WM);
      g.tube([[7, 7], [8, 1], [11, -5]], 1.2, 1, WM);
      g.tube([[12, 7], [14, 3], [13, -2]], 1.2, 1, dark(WM));
      g.tube([[4, 7], [9, 6], [15, 7]], 1, 1, dark(WM));
    }
    g.bevel();
    if (!r) g.pts([[10, 4], [15, 5], [9, 2]], RAW);
    else for (const [x, y] of [[2, -4], [11, -5], [13, -2]]) {
      g.rect(x - 1, y - 1, x + 1, y, K);
      g.pts([[x - 1, y - 1], [x + 1, y - 1]], C.white);
    }
    g.over(0, -6, 15, 7, mix(WM, 0.8), (x, y) => (x + y) % 3 === 0);
  }, { h: 14 });

  mk('floorboard-heart', 'heart under the floorboards beating heart on thin legs dark red scuttling', 12, 12, (g, r) => {
    const HT = hex('#8a3a42');
    for (const [x, d] of [[2, -1], [4, -1], [7, 1], [9, 1]]) g.jleg(x, 8, x + d * 2, r ? 8 : 9, x + d * (r ? 3 : 1), 11, K, 1);
    g.oval(r ? 1 : 2, 2, r ? 10 : 9, r ? 10 : 9, HT);
    g.rect(3, 0, 4, 2, HT); // the pipes
    g.rect(6, 0, 8, 2, hex('#6a4a6e'));
    g.set(9, 1, hex('#6a4a6e'));
    g.bevel();
    g.pts([[5, 4], [6, 5], [6, 6], [5, 7], [4, 8]], dark(HT));
    g.pts([[3, 4], [3, 5]], lite(HT));
    if (r) {
      g.eye(6, 6, 1, K);
      g.pts([[0, 0], [11, 0], [-1, 4], [12, 4]], HT); // it beats
    }
  }, { w: 16, dx: 2 });

  mk('exam-bat', 'exam paper bat folded test paper that flies marked in red ink with a bite along the fold', 18, 12, (g, r) => {
    if (!r) {
      g.poly([[8, 2], [1, 0], [0, 6], [8, 7]], PAPER);
      g.poly([[9, 2], [16, 0], [17, 6], [9, 7]], dark(PAPER));
    } else {
      g.poly([[8, 1], [-2, -5], [-4, 3], [8, 7]], PAPER);
      g.poly([[9, 1], [19, -5], [21, 3], [9, 7]], dark(PAPER));
    }
    g.bevel();
    const ln = (x0, y, x1, c) => g.over(x0, y, x1, y, c);
    for (const y of r ? [-1, 1, 3] : [2, 4]) {
      ln(r ? 0 : 2, y, 6, C.ash);
      ln(11, y, r ? 17 : 15, C.ash);
    }
    g.pts(r ? [[13, 2], [14, 1], [15, 0], [16, -1], [12, 1]] : [[12, 4], [13, 3], [14, 2], [11, 3]], RED); // marked
    if (r) {
      g.rect(7, 2, 10, 7, K);
      g.pts([[7, 2], [9, 2], [8, 7], [10, 7], [7, 5], [10, 4]], C.white);
      g.pts([[5, -1], [12, -1]], RED);
    } else g.col(8, 2, 7, vd(PAPER));
    g.shadow(5, 12, 10);
  }, { w: 28, h: 20, dx: 5 });

  mk('bed-hand', 'hand from under the bed grey hand crawling on long fingers out of the dark an eye in its palm', 14, 10, (g, r) => {
    const HN = hex('#7e8690');
    g.oval(9, 6, 13, 9, K); // the dark it comes out of
    if (!r) {
      g.rect(7, 5, 12, 7, HN);
      g.path([[7, 5], [5, 2], [2, 4], [1, 9]], HN);
      g.path([[8, 5], [7, 1], [5, 4], [4, 9]], lite(HN));
      g.path([[9, 5], [10, 2], [8, 4], [7, 9]], HN);
      g.path([[10, 7], [10, 9]], dark(HN));
    } else {
      g.rect(6, 0, 11, 6, HN);
      g.rect(8, 6, 11, 8, HN);
      for (const [x, y] of [[2, -6], [5, -8], [8, -8], [11, -6]]) g.limb([[x < 6 ? 7 : 10, 0], [x, y]], 2, HN);
      g.limb([[6, 4], [2, 2], [1, -1]], 2, HN);
    }
    g.bevel();
    if (!r) g.pts([[7, 5], [9, 5]], dark(HN));
    else g.eye(8, 3, 1, RED);
  }, { h: 20, w: 16 });
};
