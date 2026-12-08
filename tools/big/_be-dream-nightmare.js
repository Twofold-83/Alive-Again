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
};
