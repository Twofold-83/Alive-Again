/*
 * The school after hours: the staff who stayed on, the pupils who are not children any more (figures in a uniform
 * with the wrong face), and the things made of chalk, ink, lockers and gym kit. See be-city.js.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd }, { fig, head, vd, P }, be) => {
  const { EYE, RED, YEL, BONE, NIGHT, MOUTH, GUM, TONGUE, PALE, ASHEN, LAMP, SICK, RAW } = P;
  const BOARD = hex('#2c3b36'),
    CHALK = hex('#dedacb'),
    BLAZER = hex('#3a3f5a'),
    SHIRT = hex('#c6c1b0'),
    TIE = hex('#8a4038'),
    TROU = hex('#44434f'),
    STEEL = hex('#8b8e98'),
    IRON = hex('#4a4a55'),
    GOWN = hex('#24212c'),
    FOLD = hex('#403c4e'),
    BRASS = hex('#a8883a');
  /** n teeth on an ellipse. */
  const ring = (g, cx, cy, rx, ry, n, col, a0 = 0) => {
    for (let i = 0; i < n; i++) g.set(Math.round(cx + Math.cos(a0 + (i / n) * 6.283) * rx), Math.round(cy + Math.sin(a0 + (i / n) * 6.283) * ry), col);
  };
  /** A view turned upside down about row m (for a head that hangs the wrong way up). */
  const upside = (g, m) => {
    const s = (x, y, col) => g.set(x, m - y, col);
    return {
      set: s,
      rect: (a, b, d, e, col) => g.rect(a, m - e, d, m - b, col),
      row: (y, a, b, col) => g.row(m - y, a, b, col),
      col: (x, a, b, col) => g.col(x, m - b, m - a, col),
      pts: (l, col) => l.forEach(([x, y]) => s(x, y, col)),
      teeth: (x0, x1, y, dir = 1, col = BONE, step = 2, len = 1) => {
        for (let x = x0; x <= x1; x += step) for (let k = 0; k < len; k++) s(x, y + dir * k, col);
      },
    };
  };

  /* ================= LARGE, TALL ================= */
  be('school-blackboard-teacher', 'blackboard teacher large tall schoolmistress whose head is a blackboard chalk face pointer stick long skirt monster', 22, 46, (g, R) => {
    const CARD = hex('#6a5a4c'),
      SK = hex('#3c3644'),
      W = C.wood;
    g.poly([[7, 29], [14, 29], [16, 42], [5, 42]], SK);
    g.line(7, 30, 5, 42, lite(SK));
    g.col(9, 31, 42, dark(SK));
    g.col(13, 32, 42, dark(SK));
    g.rect(6, 43, 9, 44, NIGHT);
    g.rect(12, 43, 15, 44, NIGHT);
    g.rect(6, 16, 15, 29, CARD);
    g.col(6, 16, 29, lite(CARD));
    g.col(10, 18, 29, vd(CARD));
    g.pts([[11, 20], [11, 23], [11, 26]], BRASS);
    g.rect(9, 16, 12, 17, SHIRT);
    g.rect(10, 14, 11, 15, PALE);
    if (!R) {
      g.rect(3, 16, 5, 30, CARD);
      g.col(3, 17, 30, lite(CARD));
      g.col(5, 18, 30, vd(CARD));
      g.rect(3, 31, 5, 32, PALE);
      g.line(4, 32, 1, 16, C.woodPale);
      g.rect(16, 16, 18, 30, CARD);
      g.col(16, 18, 30, vd(CARD));
      g.rect(16, 31, 18, 32, PALE);
    } else {
      g.limb([[5, 17], [0, 21], [-3, 18]], CARD, 3);
      g.rect(-5, 17, -3, 19, PALE);
      g.line(-4, 18, -13, 12, C.woodPale);
      g.limb([[16, 17], [21, 14], [22, 7]], CARD, 3);
      g.claws(22, 6, 4, [0.1, -1], 5, CHALK);
    }
    g.rect(2, 1, 19, 13, W);
    g.row(1, 2, 19, lite(W));
    g.col(2, 1, 13, lite(W));
    g.rect(4, 3, 17, 11, BOARD);
    g.row(13, 1, 20, C.woodPale);
    g.pts([[6, 12], [7, 12], [15, 12]], CHALK);
    if (!R) {
      g.speckle(4, 3, 17, 11, hex('#3f524b'), 5, 2);
      g.col(8, 5, 6, CHALK);
      g.col(13, 5, 6, CHALK);
      g.row(9, 8, 13, CHALK);
    } else {
      g.line(5, 3, 8, 5, CHALK);
      g.line(16, 3, 13, 5, CHALK);
      g.rect(7, 5, 8, 6, EYE);
      g.rect(13, 5, 14, 6, EYE);
      g.pts([[8, 6], [13, 6]], RED);
      g.rect(5, 8, 16, 11, K);
      g.teeth(5, 16, 8, 1, CHALK, 2, 2);
      g.teeth(6, 16, 11, -1, CHALK, 2, 1);
      g.line(17, 2, 15, 6, hex('#18211e'));
      g.pts([[0, 4], [21, 9], [-2, 9], [23, 1], [-1, 0]], CHALK);
    }
  }, { u: [42, 46, 14] });

  be('school-headmaster-eyeless', 'headmaster large tall black gown mortar board cap no eyes blank face cane tall thin master principal monster', 26, 47, (g, R) => {
    const SKN = hex('#b7b09c'),
      SUIT = hex('#55505e'),
      CANE = hex('#b09858');
    g.rect(8, 44, 11, 45, NIGHT);
    g.rect(14, 44, 17, 45, NIGHT);
    g.poly([[8, 19], [17, 19], [20, 30], [21, 44], [4, 44], [5, 30]], GOWN);
    if (!R) {
      g.rect(11, 20, 14, 43, SUIT);
      g.col(11, 20, 43, lite(SUIT));
      g.pts([[13, 25], [13, 29], [13, 33]], BRASS);
      g.line(7, 23, 5, 43, FOLD);
      g.line(9, 25, 8, 43, FOLD);
      g.line(17, 25, 18, 43, FOLD);
      for (const v of [g, g.flip(25)]) {
        v.poly([[8, 19], [5, 21], [2, 33], [6, 35], [8, 26]], GOWN);
        v.line(5, 22, 3, 33, FOLD);
        v.rect(3, 35, 5, 36, SKN);
      }
      g.col(2, 31, 45, CANE);
      g.pts([[3, 30], [4, 30], [5, 31]], CANE);
    } else {
      g.poly([[11, 21], [14, 21], [18, 44], [7, 44]], K);
      for (const [x, y] of [[11, 26], [13, 30], [9, 34], [14, 36], [11, 40], [8, 41], [15, 41]]) {
        g.set(x, y, EYE);
        g.set(x + 2, y, EYE);
      }
      g.line(6, 30, 5, 43, FOLD);
      g.line(19, 30, 20, 43, FOLD);
      for (const v of [g, g.flip(25)]) {
        v.poly([[8, 19], [-2, 9], [-8, 13], [-7, 24], [-1, 30], [6, 29]], GOWN);
        v.line(6, 20, -3, 11, FOLD);
        v.line(-1, 16, -6, 23, FOLD);
        v.line(3, 20, 0, 29, FOLD);
        v.rect(-7, 8, -5, 10, SKN);
      }
      g.line(-6, 9, -9, -4, CANE);
      g.line(-5, 9, -8, -4, dark(CANE));
      g.pts([[-8, -5], [-7, -5], [-6, -4]], CANE);
    }
    g.rect(12, 18, 13, 21, CHALK);
    g.rect(9, 7, 16, 14, SKN);
    g.row(15, 10, 15, SKN);
    g.row(R ? 18 : 16, 11, 14, SKN);
    g.col(9, 7, 13, lite(SKN));
    g.col(16, 8, 14, dark(SKN));
    g.pts([[8, 10], [17, 10]], dark(SKN));
    g.row(9, 10, 15, dark(SKN));
    g.set(13, 12, dark(SKN));
    if (!R) g.row(14, 11, 14, vd(SKN));
    else {
      g.rect(10, 16, 15, 17, SKN);
      g.rect(11, 13, 14, 17, MOUTH);
      g.teeth(11, 14, 13, 1, BONE, 1);
      g.teeth(11, 14, 17, -1, BONE, 2);
    }
    g.rect(9, 5, 16, 6, GOWN);
    g.rect(5, 3, 20, 4, GOWN);
    g.row(3, 5, 20, FOLD);
    g.set(13, 2, BRASS);
    if (!R) {
      g.line(13, 3, 20, 5, BRASS);
      g.col(20, 5, 9, BRASS);
      g.pts([[19, 10], [20, 10], [21, 10]], BRASS);
    } else {
      g.line(13, 3, 22, 1, BRASS);
      g.pts([[23, 0], [23, 1], [23, 2], [24, 1]], BRASS);
    }
  }, { u: [44, 54, 9] });

  be('school-caretaker-keys', 'caretaker large tall janitor keys for fingers mop for hair brown overall coat keyhole face bunch of keys monster', 22, 48, (g0, R) => {
    const g = g0.at(0, 2),
      COAT = hex('#7a6a4a'),
      MOP = hex('#b5ad96'),
      TR = hex('#4a4640');
    g.rect(6, 37, 9, 43, TR);
    g.rect(12, 37, 15, 43, TR);
    g.rect(5, 43, 9, 44, NIGHT);
    g.rect(12, 43, 16, 44, NIGHT);
    g.rect(6, 15, 15, 36, COAT);
    g.col(6, 15, 36, lite(COAT));
    g.col(10, 17, 36, vd(COAT));
    g.frame(7, 27, 9, 30, dark(COAT));
    g.frame(12, 27, 14, 30, dark(COAT));
    g.pts([[11, 19], [11, 23], [11, 27], [11, 31]], dark(COAT));
    g.pts([[13, 26], [14, 26], [14, 25]], hex('#8a3a34'));
    for (const v of [g, g.flip(21)]) {
      if (!R) {
        v.rect(3, 15, 5, 16, COAT);
        v.rect(2, 16, 4, 31, COAT);
        v.col(2, 17, 31, lite(COAT));
        v.rect(2, 32, 4, 33, ASHEN);
        for (const [x, y] of [[1, 40], [3, 43], [5, 41]]) {
          v.col(x, 34, y, BRASS);
          v.set(x, 34, lite(BRASS));
          v.set(x - 1, y - 1, BRASS);
          v.set(x - 1, y, BRASS);
        }
      } else {
        v.limb([[5, 17], [-2, 21], [-5, 13]], COAT, 3);
        v.rect(-6, 10, -4, 12, ASHEN);
        for (const [dx, dy] of [[-4, -6], [-1, -8], [2, -7], [-6, -2]]) {
          v.line(-5, 10, -5 + dx, 10 + dy, BRASS);
          v.set(-5 + dx + (dx < 0 ? 1 : -1), 10 + dy, BRASS);
        }
      }
    }
    g.oval(6, 4, 15, 14, ASHEN);
    g.rect(10, -2, 11, 3, C.woodPale);
    g.col(11, -2, 3, C.wood);
    if (!R) {
      g.rect(5, 2, 16, 5, MOP);
      g.row(2, 6, 15, lite(MOP));
      for (const [x, y] of [[5, 14], [6, 17], [7, 12], [8, 16], [9, 7], [12, 6], [13, 15], [14, 18], [15, 13], [16, 16]]) {
        g.col(x, 5, y, x % 2 ? MOP : dark(MOP));
        g.set(x, y, lite(MOP));
      }
      g.set(10, 9, EYE);
      g.set(11, 9, K);
      g.row(12, 9, 11, vd(ASHEN));
    } else {
      g.rect(6, 2, 15, 4, MOP);
      for (const v of [g, g.flip(21)])
        for (const [x, y, i] of [[-1, 3, 0], [1, -1, 1], [4, -3, 0], [7, -3, 1], [0, 7, 1]]) {
          v.line(7, 4, x, y, i ? MOP : dark(MOP));
          v.line(7, 3, x, y - 1, MOP);
        }
      g.oval(9, 6, 12, 9, K);
      g.rect(10, 9, 11, 12, K);
      g.row(12, 9, 12, K);
      g.set(10, 8, YEL);
      g.set(11, 8, RED);
    }
  }, { u: [38, 53, 8] });

  be('school-prefect-long-neck', 'prefect large tall long neck stretched neck reaches over the door school blazer badge head boy head hangs upside down monster', 18, 48, (g0, R) => {
    const g = g0.at(1, 15),
      SKN = PALE,
      HAIR = hex('#4a3a2c');
    const path = R ? [[7.5, 12], [9, 2], [7, -8], [1, -12], [-6, -10], [-9.5, -4]] : [[7.5, 12], [6.5, 6], [8.5, 0], [7.5, -4]];
    const p = g.tube(path, 1.3, 1.3, SKN);
    g.rings(p, 1, 4, dark(SKN));
    fig(g, {
      skin: SKN,
      top: BLAZER,
      legs: TROU,
      shirt: SHIRT,
      tie: TIE,
      head: false,
      neck: false,
      arms: R ? { l: [-1, 21, -2, 16], r: [-1, 21, -2, 16] } : 'down',
      body: (b) => {
        b.rect(9, 15, 10, 16, BRASS);
        b.set(5, 20, lite(BLAZER));
      },
    });
    if (!R) {
      head(g.at(0, -14), SKN, {
        hair: HAIR,
        face: (h) => {
          h.pts([[6, 6], [9, 6]], K);
          h.row(9, 5, 10, vd(SKN));
          h.pts([[5, 8], [10, 8]], vd(SKN));
        },
      });
    } else {
      const h = upside(g.at(-17, 0), 8);
      head(h, SKN, { hair: HAIR, face: 'wide' });
      for (const [x, y] of [[-13, 8], [-11, 10], [-9, 9], [-7, 11], [-6, 8]]) g.col(x, 6, y, HAIR);
      for (const v of [g, g.flip(15)]) v.claws(-1, 23, 3, [0, 1], 3, SKN);
    }
  }, { u: [36, 48, 15, 0] });

  be('school-rope-serpent', 'climbing rope serpent large tall gym rope snake hangs from the ceiling knot head frayed end hemp python monster', 12, 48, (g, R) => {
    const RP = hex('#a89264'),
      RD = hex('#6e5c3a');
    g.rect(3, 1, 8, 2, IRON);
    g.rect(5, 3, 6, 4, IRON);
    const path = R ? [[5.5, 4], [6, 14], [9, 24], [7, 33], [0, 37], [-6, 33], [-9, 27]] : [[5.5, 4], [5.5, 14], [6.5, 26], [5.5, 35]];
    const p = g.tube(path, 1.6, 1.6, RP, RD);
    for (let i = 2; i < p.length - 1; i += 3) {
      const [x, y] = p[i];
      for (const k of [-1, 0, 1]) g.over(Math.round(x) + k, Math.round(y) + k, RD);
    }
    if (!R) {
      g.oval(3, 34, 8, 40, RP);
      g.line(3, 36, 8, 38, RD);
      g.line(4, 39, 8, 36, RD);
      g.pts([[4, 36], [7, 36]], K);
      for (const [x, y] of [[4, 44], [5, 43], [6, 44], [7, 43]]) g.col(x, 41, y, x % 2 ? RP : lite(RP));
      g.shadow(2, 9, 46);
    } else {
      g.poly([[-10, 24], [-18, 20], [-14, 26]], MOUTH);
      g.poly([[-10, 29], [-18, 31], [-14, 26]], MOUTH);
      g.oval(-13, 22, -6, 30, RP);
      g.line(-12, 24, -7, 28, RD);
      g.line(-12, 28, -8, 23, RD);
      g.line(-12, 23, -19, 19, RP);
      g.line(-12, 29, -19, 32, RP);
      g.pts([[-14, 23], [-16, 22], [-14, 28], [-16, 29]], BONE);
      g.line(-13, 26, -17, 26, TONGUE);
      g.pts([[-18, 25], [-18, 27]], TONGUE);
      g.set(-10, 24, YEL);
      g.set(-9, 24, K);
      g.shadow(-14, 6, 46);
    }
  }, { u: [34, 48, 21, 0] });

  /* ================= LARGE, LONG ================= */
  be('school-locker-tongues', 'three lockers with tongues large long row of school lockers doors are jaws teeth eyes in the vents metal cabinet monster', 41, 32, (g, R) => {
    const LOCK = hex('#5f7468'),
      LD = dark(LOCK);
    const up = R ? [5, 9, 4] : [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const s = up[i],
        v = g.at(1 + i * 13, 0);
      v.rect(1, 29, 2, 30, IRON);
      v.rect(9, 29, 10, 30, IRON);
      if (R) {
        v.rect(1, 13 - s, 10, 16, MOUTH);
        v.col(0, 13 - s, 16, LD);
        v.col(11, 13 - s, 16, LD);
      }
      v.rect(0, 16, 11, 28, LOCK);
      v.col(0, 16, 28, lite(LOCK));
      v.row(28, 0, 11, LD);
      v.row(16, 0, 11, LD);
      v.col(9, 19, 22, STEEL);
      v.rect(0, 1 - s, 11, 14 - s, LOCK);
      v.row(1 - s, 0, 11, lite(LOCK));
      v.col(0, 1 - s, 14 - s, lite(LOCK));
      v.row(14 - s, 0, 11, LD);
      for (const y of [4, 6, 8]) v.row(y - s, 3, 8, R ? K : LD);
      v.rect(4, 11 - s, 7, 12 - s, hex('#b9b39c'));
      v.set(5 + (i % 2), 11 - s, LD);
      if (R) {
        v.pts([[4, 6 - s], [7, 6 - s]], YEL);
        v.teeth(1, 10, 15 - s, 1, BONE, 2, 2);
        v.teeth(2, 10, 15, -1, BONE, 2, 1);
      }
    }
    g.speckle(1, 1, 39, 28, C.rust, 30, 2);
    if (!R) {
      g.pts([[17, 6], [20, 6]], EYE);
      g.rect(18, 14, 21, 15, TONGUE);
      g.row(16, 19, 20, dark(TONGUE));
      g.line(31, 20, 35, 24, LD);
      g.line(35, 20, 32, 25, LD);
      g.rect(9, 12, 10, 14, BRASS);
    } else {
      g.tube([[6, 14], [5, 20], [2, 27], [-3, 30]], 2, 1.3, TONGUE);
      g.tube([[19, 13], [21, 19], [19, 25], [21, 30]], 2.2, 1.5, TONGUE);
      g.tube([[33, 14], [36, 18], [41, 16], [43, 10]], 2, 1.2, TONGUE);
      for (const [x, y] of [[4, 21], [20, 21], [38, 17]]) g.over(x, y, dark(TONGUE));
    }
  }, { u: [50, 42, 5] });

  be('school-desk-crawler', 'crawling desk large long old wooden school desk on four human arms lid is a jaw inkwell eye teeth tongue monster', 44, 24, (g, R) => {
    const SK = hex('#c2b49c'),
      W = C.wood,
      WL = C.woodLight,
      y = R ? -6 : 0;
    const hand = (v, x, yy) => {
      v.rect(x - 1, yy, x + 1, yy + 1, SK);
      v.pts([[x - 2, yy + 1], [x + 2, yy + 1], [x - 3, yy + 1]], SK);
    };
    for (const v of [g, g.flip(43)]) {
      v.limb([[14, 14 + y], [10, 17 + y / 2], [13, 20]], SK, 2);
      hand(v, 13, 20);
    }
    g.limb([[34, 13 + y], [41, 9 + y], [41, 20]], SK, 2);
    hand(g.flip(43), 2, 20);
    if (!R) {
      g.limb([[9, 13], [2, 9], [2, 20]], SK, 2);
      hand(g, 2, 20);
    } else {
      g.limb([[9, 13 + y], [2, 12 + y], [-3, 3 + y]], SK, 2);
      g.claws(-3, 2 + y, 4, [-0.3, -1], 4, SK);
      g.poly([[8, 9 + y], [37, 7 + y], [10, -6 + y]], MOUTH);
    }
    g.rect(8, 9 + y, 35, 15 + y, W);
    g.col(8, 9 + y, 15 + y, lite(W));
    g.row(15 + y, 8, 35, dark(W));
    g.frame(11, 10 + y, 32, 14 + y, dark(W));
    for (const [x, yy] of [[14, 12], [16, 12], [18, 12], [26, 11], [27, 12], [28, 11], [27, 13]]) g.set(x, yy + y, vd(W));
    if (!R) {
      g.rect(6, 6, 37, 8, WL);
      g.row(6, 6, 37, lite(WL));
      g.row(8, 6, 37, dark(WL));
      g.rect(29, 4, 32, 5, hex('#1c2140'));
      g.set(30, 4, EYE);
      g.row(7, 10, 22, dark(WL));
      g.pts([[6, 9], [7, 9]], BONE);
    } else {
      g.poly([[37, 5 + y], [37, 8 + y], [9, -6 + y], [8, -9 + y]], WL);
      g.line(37, 5 + y, 8, -9 + y, lite(WL));
      g.eye(27, -3 + y, 3, K);
      for (let x = 12; x <= 32; x += 3) {
        const yu = Math.round(8 - ((37 - x) * 14) / 28) + y;
        g.col(x, yu, yu + 1, BONE);
        g.col(x + 1, 7 + y, 8 + y, BONE);
      }
      g.tube([[24, 7 + y], [16, 5 + y], [8, 8 + y], [4, 14 + y]], 1.8, 1.2, TONGUE);
    }
  }, { u: [50, 38, 4] });

  be('school-class-photograph', 'class photograph large long row of blurred pupils grown together at the shoulder school photo smeared faces many heads one body sepia uniform monster', 47, 32, (g, R) => {
    const SK = hex('#b9aa90'),
      BZ = hex('#4c453b'),
      SH = hex('#c4b99c'),
      TR = hex('#6a6456'),
      HAIRS = [hex('#3a3028'), hex('#6a5a40'), hex('#2e2a26'), hex('#5a4634'), hex('#3a3028')];
    const up = R ? [3, 9, 5, 8, 2] : [0, 1, 0, 1, 0];
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 8;
      g.rect(x, 23, x + 2, 28, TR);
      g.rect(x + 4, 23, x + 6, 28, TR);
      g.col(x, 23, 26, lite(TR));
      g.col(x + 4, 23, 26, lite(TR));
      g.rect(x, 27, x + 2, 28, SH);
      g.rect(x + 4, 27, x + 6, 28, SH);
      g.rect(x, 29, x + 2, 30, NIGHT);
      g.rect(x + 4, 29, x + 6, 30, NIGHT);
    }
    g.rect(3, 13, 43, 22, BZ);
    g.row(13, 3, 43, lite(BZ));
    g.row(22, 3, 43, dark(BZ));
    for (const v of [g, g.flip(46)]) {
      if (!R) {
        v.rect(1, 14, 2, 22, BZ);
        v.rect(1, 23, 2, 24, SK);
      } else {
        v.limb([[2, 14], [-1, 9], [0, 2]], BZ, 2);
        v.claws(0, 1, 3, [0, -1], 3, SK);
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 8,
        y = -up[i];
      if (i) g.col(x - 1, 15, 21, dark(BZ));
      g.rect(x + 2, 11 + y, x + 4, 13, SK);
      if (R) for (let yy = 12 + y; yy < 12; yy += 2) g.row(yy, x + 2, x + 4, dark(SK));
      g.rect(x + 2, 13, x + 4, 14, SH);
      g.col(x + 3, 13, 17, TIE);
      g.oval(x, 3 + y, x + 6, 11 + y, SK);
      g.rect(x + 1, 2 + y, x + 5, 3 + y, HAIRS[i]);
      g.pts([[x, 4 + y], [x + 6, 4 + y], [x, 5 + y]], HAIRS[i]);
      if (!R) {
        g.rect(x + 1, 6 + y, x + 5, 6 + y, dark(SK));
        g.pts([[x + 2, 7 + y], [x + 4, 7 + y], [x + 5, 7 + y]], blend(SK, dark(SK)));
        g.row(9 + y, x + 3, x + 5, blend(SK, dark(SK)));
        g.set(x + 7, 6 + y, SK);
      } else if (i % 2 === 0) {
        g.rect(x + 1, 6 + y, x + 2, 7 + y, K);
        g.rect(x + 4, 6 + y, x + 5, 7 + y, K);
        g.rect(x + 2, 9 + y, x + 4, 10 + y, MOUTH);
        g.row(9 + y, x + 2, x + 4, BONE);
      } else {
        g.eye(x + 1, 5 + y, 5, K);
        g.set(x + 3, 7 + y, RED);
      }
    }
  }, { u: [51, 42, 2] });

  be('school-radiator-centipede', 'radiator centipede large long cast iron radiator sections for segments many legs pipes clanking valve head steam hot monster', 48, 18, (g, R) => {
    const EN = hex('#b3ae9c'),
      ED = hex('#6f6b60'),
      HOT = hex('#c8702a');
    const ry = R ? [-15, -13, -9, -5, -2] : [],
      rx = R ? [7, 5, 3, 1, 0] : [];
    g.limb([[43, 9], [45, 9], [45, 15]], IRON, 2);
    for (let i = 10; i >= 0; i--) {
      const x = 6 + i * 3.5 + (rx[i] || 0),
        x0 = Math.round(x),
        y = (ry[i] || 0) + (i % 3 === 1 ? 1 : 0),
        up = i < ry.length;
      if (!up) {
        g.line(x0 + 1, 12 + y, x0, 15, IRON);
        g.set(x0 - 1, 15, IRON);
      } else {
        g.line(x0, 11 + y, x0 - 3, 13 + y, IRON);
        g.set(x0 - 4, 12 + y, IRON);
      }
      g.rect(x0, 4 + y, x0 + 2, 12 + y, EN);
      g.col(x0, 4 + y, 12 + y, lite(EN));
      g.col(x0 + 2, 5 + y, 12 + y, ED);
      g.set(x0 + 3, 6 + y, R ? HOT : ED);
      g.set(x0 + 3, 10 + y, R ? HOT : ED);
      if (R) g.col(x0 + 3, 7 + y, 9 + y, hex('#8a3a24'));
      g.set(x0 + 1, 7 + y, ED);
      if (i % 4 === 2) g.rect(x0, 11 + y, x0 + 1, 12 + y, C.rust);
      if (i % 5 === 1) g.set(x0 + 1, 5 + y, C.rust);
    }
    const hx = 6 + (rx[0] || 0),
      hy = ry[0] || 0;
    g.rect(hx - 2, 6 + hy, hx - 1, 10 + hy, STEEL);
    g.oval(hx - 6, 5 + hy, hx - 3, 10 + hy, hex('#7a3830'));
    g.set(hx - 5, 6 + hy, hex('#a85a4a'));
    if (!R) {
      g.pts([[hx - 5, 11], [hx - 6, 12], [hx - 3, 11], [hx - 3, 12]], STEEL);
      g.set(hx - 4, 8, K);
    } else {
      g.limb([[hx - 5, 11 + hy], [hx - 9, 13 + hy], [hx - 8, 17 + hy]], STEEL);
      g.limb([[hx - 3, 11 + hy], [hx - 3, 15 + hy], [hx - 6, 18 + hy]], STEEL);
      g.pts([[hx - 5, 7 + hy], [hx - 4, 9 + hy]], YEL);
      for (const [x, yy] of [[hx - 8, 1 + hy], [hx - 10, -1 + hy], [hx - 7, -2 + hy], [hx - 11, 3 + hy], [hx - 9, 4 + hy]]) g.set(x, yy, CHALK);
    }
  }, { u: [50, 36, 2] });

  be('school-vaulting-horse', 'vaulting horse with real legs large long gym pommel horse leather body hooves stitched mouth no head sports hall monster', 42, 28, (g, R) => {
    const LE = hex('#7a5236'),
      HIDE = hex('#4a3a30'),
      HOOF = hex('#1e1b24'),
      WL = C.woodLight;
    const leg = (pts) => {
      g.limb(pts, HIDE, 2);
      const [x, yy] = pts[pts.length - 1];
      g.rect(x - 1, yy, x + 2, yy + 1, HOOF);
      g.rect(pts[1][0], pts[1][1] - 1, pts[1][0] + 2, pts[1][1], HIDE);
    };
    leg([[31, 15], [34, 20], [32, 24]]);
    leg([[27, 15], [29, 20], [27, 24]]);
    leg([[13, 15], [12, 20], [13, 24]]);
    if (!R) leg([[9, 15], [8, 20], [9, 24]]);
    else leg([[9, 14], [3, 15], [4, 20]]);
    g.tube(R ? [[36, 9], [40, 4], [42, 8]] : [[36, 9], [39, 12], [39, 20]], 1.2, 0.7, HOOF);
    if (R) {
      g.clearRect(0, 0, 0, 0);
      g.poly([[16, 11], [3, 2], [3, 17]], MOUTH);
    }
    g.rect(R ? 16 : 6, 6, 35, 15, LE);
    g.col(36, 8, 13, LE);
    if (!R) {
      g.col(5, 8, 13, LE);
      g.col(8, 9, 12, K);
      g.pts([[7, 9], [9, 10], [7, 11], [9, 12]], BONE);
    } else {
      g.poly([[16, 6], [16, 10], [3, 1], [5, -3]], LE);
      g.poly([[16, 12], [16, 15], [4, 18], [3, 16]], LE);
      g.line(16, 6, 5, -3, lite(LE));
      for (let x = 5; x <= 13; x += 3) {
        const yu = Math.round(1 + ((x - 3) * 9) / 13);
        g.rect(x, yu + 1, x + 1, yu + 2, BONE);
        g.rect(x + 1, 14 - Math.round((x - 4) / 5), x + 2, 15 - Math.round((x - 4) / 5), BONE);
      }
      g.tube([[13, 11], [8, 11], [3, 12]], 1.5, 1, TONGUE);
      g.eye(9, 0, 3, K);
      g.pts([[15, 10], [16, 11], [15, 12]], hex('#b0a080'));
    }
    g.row(6, R ? 16 : 7, 35, lite(LE));
    g.row(15, R ? 16 : 7, 35, dark(LE));
    for (let x = 18; x <= 34; x += 2) g.set(x, 11, dark(LE));
    g.col(21, 7, 14, dark(LE));
    g.col(30, 7, 14, dark(LE));
    for (const x of [18, 25]) {
      g.col(x, 3, 5, WL);
      g.col(x + 4, 3, 5, dark(WL));
      g.row(2, x + 1, x + 3, WL);
    }
  }, { u: [46, 36, 3] });

  /* ================= DOG- TO PERSON-SIZED ================= */
  /** Leave only the edge of what is drawn in the colour tmp, in the colour col: a chalk outline. */
  const hollow = (g, x0, y0, x1, y1, tmp, col) => {
    const edge = [],
      all = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (g.get(x, y) === tmp) {
          all.push([x, y]);
          if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g.get(x + a, y + b) !== tmp)) edge.push([x, y]);
        }
    for (const [x, y] of all) g.clear(x, y);
    for (const [x, y] of edge) g.set(x, y, col);
  };
  be('school-chalk-outline', 'chalk figure come off the blackboard white outline of a person with nothing inside hollow chalk man drawing ghost', 18, 36, (g, R) => {
    const T = [1, 2, 3];
    g.rect(5, 23, 7, 33, T);
    g.rect(10, 23, 12, 33, T);
    g.rect(3, 32, 7, 33, T);
    g.rect(10, 32, 14, 33, T);
    g.rect(5, 11, 12, 23, T);
    g.rect(8, 9, 9, 11, T);
    if (!R) {
      g.oval(5, 1, 12, 9, T);
      for (const v of [g, g.flip(17)]) {
        v.rect(2, 11, 4, 13, T);
        v.rect(1, 13, 3, 23, T);
      }
      hollow(g, 0, 0, 17, 35, T, CHALK);
      g.pts([[7, 4], [10, 4], [7, 7], [8, 7], [9, 7], [10, 7]], CHALK);
      g.pts([[15, 33], [16, 31], [1, 30]], CHALK);
    } else {
      g.oval(3, -5, 14, 9, T);
      g.poly([[5, 11], [5, 16], [-4, 6], [-6, -5], [-3, -6], [-1, 4]], T);
      g.poly([[12, 11], [12, 16], [20, 12], [24, 3], [21, 2], [18, 9]], T);
      hollow(g, -8, -8, 26, 35, T, CHALK);
      g.claws(-5, -6, 4, [-0.2, -1], 4, CHALK);
      g.claws(23, 2, 4, [0.4, -1], 4, CHALK);
      g.rect(6, 2, 11, 6, K);
      g.frame(5, 1, 12, 7, CHALK);
      g.pts([[7, 2], [9, 2], [11, 2], [6, 6], [8, 6], [10, 6]], CHALK);
      g.rect(5, -3, 6, -2, CHALK);
      g.rect(11, -3, 12, -2, CHALK);
      g.pts([[5, -2], [12, -2]], RED);
      g.pts([[15, 33], [16, 30], [1, 29], [0, 33], [17, 26], [-2, 20]], CHALK);
    }
  }, { u: [36, 46, 9] });

  be('school-anatomy-skeleton', 'biology room skeleton wearing the plastic torso model anatomy teaching model organs bones science eye inside walks monster', 18, 37, (g0, R) => {
    const g = g0.at(1, 1),
      PL = hex('#c49a8c'),
      LUNG = hex('#a8727a'),
      LIV = hex('#7a4a3a'),
      GUT = hex('#c8b08a');
    for (const v of [g, g.flip(15)]) {
      v.rect(5, 25, 6, 28, BONE);
      v.rect(4, 29, 6, 29, lite(BONE));
      v.rect(5, 30, 6, 33, BONE);
      v.col(6, 25, 33, dark(BONE));
      v.rect(3, 33, 6, 34, BONE);
      if (!R) {
        v.rect(1, 13, 2, 18, BONE);
        v.set(1, 19, lite(BONE));
        v.rect(1, 20, 2, 25, BONE);
        v.col(2, 14, 25, dark(BONE));
        v.pts([[0, 26], [1, 26], [2, 26], [1, 27]], BONE);
        v.row(13, 2, 3, BONE);
      }
    }
    if (R) {
      g.limb([[3, 13], [-2, 10], [-3, 3]], BONE, 2);
      g.claws(-3, 2, 4, [0, -1], 3, BONE);
      g.limb([[12, 13], [17, 16], [19, 22]], BONE, 2);
      g.claws(19, 23, 4, [0.3, 1], 3, BONE);
    }
    g.row(23, 4, 11, BONE);
    g.row(24, 5, 10, BONE);
    g.rect(7, 24, 8, 24, K);
    g.rect(7, 11, 8, 12, dark(BONE));
    g.rect(4, 13, 11, 22, PL);
    g.row(12, 5, 10, PL);
    g.col(4, 13, 22, lite(PL));
    if (!R) {
      g.rect(5, 14, 6, 17, LUNG);
      g.rect(9, 14, 10, 17, LUNG);
      g.rect(7, 15, 8, 16, hex('#8a3a34'));
      g.col(7, 13, 14, hex('#8a94a8'));
      g.rect(5, 18, 8, 19, LIV);
      g.rect(9, 18, 10, 19, dark(GUT));
      g.rect(5, 20, 10, 21, GUT);
      g.pts([[6, 20], [8, 21], [9, 20]], dark(GUT));
    } else {
      g.rect(5, 14, 10, 21, K);
      g.eye(6, 14, 4, K);
      g.set(8, 16, RED);
      g.teeth(5, 10, 19, 1, BONE, 2);
      g.teeth(6, 10, 21, -1, BONE, 2);
      g.rect(12, 13, 13, 22, dark(PL));
      g.pts([[12, 14], [12, 17]], LUNG);
      g.set(12, 19, LIV);
    }
    const jy = R ? 2 : 0;
    g.row(2, 5, 10, BONE);
    g.rect(4, 3, 11, 8, BONE);
    g.rect(5, 9, 10, 10 + jy, BONE);
    g.col(4, 3, 7, lite(BONE));
    g.col(11, 4, 8, dark(BONE));
    g.rect(5, 5, 6, 6, K);
    g.rect(9, 5, 10, 6, K);
    g.set(8, 8, K);
    if (!R) g.pts([[6, 10], [8, 10]], dark(BONE));
    else {
      g.rect(6, 9, 9, 10, MOUTH);
      g.pts([[6, 9], [8, 9], [7, 11], [9, 11]], lite(BONE));
      g.pts([[6, 5], [10, 5]], YEL);
    }
  }, { u: [28, 39, 6] });

  be('school-dinner-lady-eyes', 'dinner lady with a ladle and a pot of eyes canteen cook stout woman hairnet apron eyeballs soup smile too wide monster', 25, 34, (g, R) => {
    const OV = hex('#6f8a88'),
      AP = hex('#cfc9b6'),
      SKN = hex('#c2a68a'),
      HAIR = hex('#8f8a80'),
      STK = hex('#8a7460');
    g.rect(10, 28, 12, 31, STK);
    g.rect(15, 28, 17, 31, STK);
    g.rect(9, 31, 12, 32, NIGHT);
    g.rect(15, 31, 18, 32, NIGHT);
    g.rect(8, 13, 19, 27, OV);
    g.row(12, 10, 17, OV);
    g.col(8, 14, 27, lite(OV));
    g.rect(10, 16, 17, 27, AP);
    g.rect(11, 13, 16, 15, AP);
    g.col(17, 16, 27, dark(AP));
    g.pts([[12, 20], [13, 21], [15, 24], [12, 25]], hex('#9a8a6a'));
    if (!R) {
      g.limb([[19, 14], [22, 18], [22, 12]], OV, 2);
      g.rect(21, 10, 23, 11, SKN);
      g.col(22, 4, 9, STEEL);
      g.rect(20, 3, 23, 3, STEEL);
      g.pts([[20, 2], [23, 2]], STEEL);
      g.pts([[21, 2], [21, 1], [22, 1]], EYE);
      g.set(22, 2, K);
    } else {
      g.limb([[19, 14], [24, 11], [24, 3]], OV, 2);
      g.rect(23, 1, 25, 2, SKN);
      g.line(24, 0, 21, -7, STEEL);
      g.rect(18, -9, 21, -8, STEEL);
      g.pts([[18, -10], [21, -10]], STEEL);
      g.eye(15, -6, 3, K);
    }
    head(g.at(6, 0), SKN, {
      hair: HAIR,
      face: (h) => {
        if (!R) {
          h.pts([[6, 6], [9, 6]], K);
          h.row(9, 5, 10, MOUTH);
          h.pts([[6, 9], [8, 9], [10, 9]], BONE);
        } else {
          h.rect(5, 5, 6, 6, EYE);
          h.rect(9, 5, 10, 6, EYE);
          h.pts([[5, 6], [9, 6]], K);
          h.rect(5, 8, 10, 11, MOUTH);
          h.teeth(5, 10, 8, 1, BONE, 1);
          h.teeth(5, 10, 11, -1, BONE, 2);
        }
      },
    });
    g.dither(10, 1, 17, 3, hex('#b5b0a4'));
    g.rect(7, 14, 8, 19, OV);
    g.rect(1, 18, 9, 25, STEEL);
    g.col(1, 18, 25, lite(STEEL));
    g.row(25, 2, 8, dark(STEEL));
    g.row(17, 0, 10, lite(STEEL));
    g.pts([[0, 20], [10, 20]], dark(STEEL));
    g.rect(8, 19, 9, 20, SKN);
    if (!R) {
      g.eye(1, 14, 3, K);
      g.eye(5, 14, 3, K);
      g.pts([[8, 16], [9, 16]], EYE);
      g.set(9, 16, K);
    } else {
      for (const [a, b, d, e] of [[2, 16, -2, 7], [5, 16, 3, 3], [8, 16, 7, 9], [3, 16, 0, 12]]) {
        g.line(a, b, d, e, GUM);
        g.eye(d - 1, e - 2, 3, K);
      }
      g.pts([[4, 16], [6, 16], [9, 16]], EYE);
      g.col(3, 18, 21, GUM);
      g.col(7, 18, 20, GUM);
    }
  }, { u: [32, 46, 4] });

  be('school-lost-property-heap', 'lost property heap pile of coats with hands in the sleeves duffel coat anorak scarf mound of old clothes rises hood eyes monster', 30, 22, (g, R) => {
    const DUF = hex('#7a6248'),
      ANO = hex('#4a5a6e'),
      HND = hex('#c9bca6');
    const hand = (x, y, dir) => {
      g.rect(x - 1, y - 1, x + 1, y + 1, HND);
      g.claws(x, y, 3, dir, 3, HND);
    };
    if (!R) {
      g.poly([[5, 20], [7, 10], [13, 6], [20, 7], [25, 13], [27, 20]], ANO);
      g.line(21, 9, 24, 19, dark(ANO));
      g.line(18, 8, 20, 19, lite(ANO));
      g.poly([[1, 20], [3, 14], [9, 12], [11, 20]], BLAZER);
      g.line(4, 15, 6, 20, lite(BLAZER));
      g.pts([[7, 15], [7, 17]], BRASS);
      g.poly([[8, 20], [10, 10], [18, 10], [21, 20]], DUF);
      g.col(14, 11, 20, vd(DUF));
      g.rect(12, 13, 15, 13, BONE);
      g.rect(12, 17, 15, 17, BONE);
      g.oval(9, 2, 18, 10, DUF);
      g.row(2, 12, 15, lite(DUF));
      g.oval(11, 4, 16, 9, K);
      g.pts([[12, 7], [15, 7]], EYE);
      g.tube([[21, 11], [26, 14], [27, 18]], 1.6, 1.4, ANO);
      g.pts([[26, 20], [27, 20], [28, 20], [28, 19]], HND);
      g.tube([[9, 12], [5, 15], [3, 18]], 1.6, 1.4, DUF);
      g.pts([[1, 20], [2, 20], [3, 20], [2, 19]], HND);
      for (let i = 0; i < 6; i++) g.rect(15 + i, 17 + (i >> 1), 15 + i, 18 + (i >> 1), i % 2 ? CHALK : TIE);
    } else {
      g.poly([[4, 20], [6, 2], [11, -6], [19, -6], [24, 3], [27, 20]], ANO);
      g.line(21, 0, 25, 19, dark(ANO));
      g.poly([[1, 20], [4, 8], [9, 6], [11, 20]], BLAZER);
      g.line(5, 9, 6, 20, lite(BLAZER));
      g.pts([[8, 11], [8, 14]], BRASS);
      g.poly([[8, 20], [9, -6], [19, -6], [22, 20]], DUF);
      g.col(14, -4, 20, vd(DUF));
      for (const y of [-2, 3, 8, 13]) g.rect(12, y, 16, y, BONE);
      g.oval(8, -17, 20, -5, DUF);
      g.row(-17, 12, 16, lite(DUF));
      g.oval(10, -15, 18, -7, K);
      g.pts([[12, -12], [16, -12]], YEL);
      g.teeth(11, 17, -9, 1, BONE, 2);
      g.tube([[10, -4], [3, -7], [-1, -13]], 1.8, 1.5, DUF);
      hand(-1, -15, [-0.2, -1]);
      g.tube([[20, -3], [26, -4], [30, -10]], 1.8, 1.5, ANO);
      hand(31, -12, [0.3, -1]);
      g.tube([[5, 9], [0, 10], [-3, 6]], 1.6, 1.4, BLAZER);
      hand(-4, 4, [-0.6, -1]);
      g.tube([[23, 6], [29, 9], [32, 5]], 1.6, 1.4, ANO);
      hand(33, 3, [0.6, -1]);
      for (let i = 0; i < 6; i++) g.rect(16 + i, 15 + (i >> 1), 16 + i, 16 + (i >> 1), i % 2 ? CHALK : TIE);
      g.pts([[6, 20], [7, 20], [8, 20], [18, 20], [19, 20], [24, 20], [25, 20]], HND);
    }
  }, { u: [44, 42, 7] });

  be('school-detention-writer', 'pupil in detention writing lines with an arm far too long uniform face of lined paper no features chalk long arm reaches monster', 26, 34, (g0, R) => {
    const g = g0.at(9, 1),
      SKN = hex('#cfc8b4'),
      LINE = hex('#8a9ab0');
    if (!R) {
      g.limb([[2, 21], [2, 29], [-5, 30]], SKN, 2);
      g.rect(-8, 29, -6, 31, SKN);
      g.pts([[-9, 31], [-9, 30]], CHALK);
    } else {
      g.limb([[2, 13], [-2, 8]], BLAZER, 3);
      g.limb([[-2, 8], [-6, -3], [-12, 1], [-15, 12]], SKN, 2);
      g.pts([[-6, -4], [-12, 0]], dark(SKN));
      g.claws(-15, 13, 4, [-0.3, 1], 5, SKN);
      g.set(-17, 19, CHALK);
    }
    fig(g, {
      skin: SKN,
      top: BLAZER,
      legs: TROU,
      shirt: SHIRT,
      tie: TIE,
      hair: hex('#3a3028'),
      arms: { l: 'none', r: 'down' },
      face: (h) => {
        for (const y of [5, 7, 9]) h.row(y, 4, 11, LINE);
        h.col(5, 4, 10, hex('#b07a70'));
        if (R) {
          h.rect(6, 5, 7, 6, K);
          h.rect(9, 5, 10, 6, K);
          h.col(6, 7, 8, K);
          h.col(10, 7, 7, K);
          h.poly([[5, 9], [8, 8], [11, 9], [9, 11], [6, 11]], MOUTH);
          h.pts([[6, 9], [8, 9], [10, 9]], C.white);
        }
      },
    });
    if (!R) {
      g.rect(1, 12, 3, 20, BLAZER);
      g.col(1, 13, 20, lite(BLAZER));
      g.row(20, 1, 3, dark(BLAZER));
    }
  }, { u: [40, 40, 13] });

  be('school-globe-head', 'globe head geography master figure with a globe for a head wrong continents one eye tweed jacket splits at the equator teeth monster', 18, 39, (g0, R) => {
    const g = g0.at(1, 6),
      TW = hex('#6a5a44'),
      SEA = hex('#4f7482'),
      LAND = hex('#a8904e');
    fig(g, {
      top: TW,
      legs: hex('#4a4640'),
      shirt: SHIRT,
      tie: hex('#4a5e36'),
      head: false,
      hand: PALE,
      arms: R ? { l: [-3, 14, -2, 18], r: [-3, 14, -2, 18] } : 'down',
      body: (b) => {
        b.pts([[5, 16], [5, 19], [10, 17]], dark(TW));
        b.rect(1, 17, 2, 18, hex('#8a744e'));
      },
    });
    if (R) for (const v of [g, g.flip(15)]) v.claws(-3, 13, 3, [-0.4, -1], 3, PALE);
    g.rect(7, 10, 8, 11, BRASS);
    g.row(11, 5, 10, BRASS);
    const land = (x, y) => [[4.5, -1, 2.6, 2.2], [11, 5, 2.3, 2.4], [10.5, -2, 1.6, 1], [4, 6.5, 2, 1.1], [8, 2.5, 1.2, 0.8]].some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
    const half = (dy, y0, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = 1; x <= 14; x++)
          if (((x - 7.5) / 7) ** 2 + ((y - 2.5) / 7) ** 2 <= 1) {
            const edge = ((x - 7.5) / 6) ** 2 + ((y - 2.5) / 6) ** 2 > 1;
            g.set(x, y + dy, land(x, y) ? (edge ? dark(LAND) : LAND) : x < 4 && !edge ? lite(SEA) : SEA);
          }
    };
    if (!R) {
      g.rect(7, -6, 8, -5, BRASS);
      half(0, -4, 9);
      for (let x = 2; x <= 13; x += 2) g.over(x, 3, dark(SEA));
      g.eye(7, 0, 3, K);
      for (const [x, y] of [[14, -2], [15, 0], [15, 2], [15, 4], [14, 7]]) g.set(x, y, BRASS);
    } else {
      g.rect(3, -2, 12, 4, MOUTH);
      half(0, 4, 9);
      half(-5, -4, 1);
      g.rect(8, -11, 9, -10, BRASS);
      g.teeth(3, 12, -3, 1, BONE, 2, 2);
      g.teeth(4, 12, 3, -1, BONE, 2, 2);
      g.eye(5, -8, 5, K);
      g.set(8, -6, RED);
      g.rect(6, 1, 9, 2, TONGUE);
      for (const [x, y] of [[15, -6], [16, -3], [16, 0], [15, 5], [14, 7]]) g.set(x, y, BRASS);
    }
  }, { u: [26, 44, 5] });

  be('school-hall-monitor-sash', 'hall monitor with eyes all over its sash uniform no eyes in the face watching eyes ribbon band many eyes points monster', 18, 34, (g0, R) => {
    const g = g0.at(1, 1),
      SASH = hex('#b09a4a'),
      SD = dark(SASH);
    if (R) {
      const p = g.tube([[4, 13], [0, 8], [-4, 0], [-2, -8], [3, -11]], 1.6, 1.6, SASH, SD);
      for (const i of [5, 11, 17]) g.eye(Math.round(p[i][0]) - 1, Math.round(p[i][1]) - 1, 3, K);
      g.oval(2, -14, 8, -8, SASH);
      g.eye(3, -13, 5, K);
      g.set(6, -11, RED);
    }
    fig(g, {
      skin: PALE,
      top: BLAZER,
      legs: TROU,
      shirt: SHIRT,
      hair: hex('#2e2a2a'),
      arms: R ? { l: [-3, 20, -2, 15], r: 'down' } : 'down',
      face: (h, skin) => {
        h.row(6, 5, 10, dark(skin));
        if (!R) h.row(9, 6, 9, vd(skin));
        else {
          h.rect(6, 8, 9, 10, MOUTH);
          h.teeth(6, 9, 8, 1, BONE, 1);
        }
      },
      after: (b) => {
        for (let i = 0; i <= 9; i++) {
          const x = Math.round(4 + i * 0.75);
          b.rect(x - 1, 12 + i, x + 1, 12 + i, SASH);
          b.set(x + 1, 12 + i, SD);
        }
        b.rect(10, 22, 12, 27, SASH);
        b.col(12, 22, 27, SD);
        b.pts([[10, 28], [12, 28]], SASH);
        for (const [x, y] of [[4, 13], [6, 16], [8, 19], [11, 24]]) {
          if (!R) b.row(y, x, x + 1, K);
          else {
            b.set(x, y, EYE);
            b.set(x + 1, y, K);
          }
        }
      },
    });
    if (R) {
      g.pts([[-3, 22], [-4, 23], [-5, 24], [-2, 23], [-2, 24]], PALE);
      g.set(-3, 20, EYE);
    }
  }, { u: [26, 48, 7] });

  be('school-mascot-empty', 'mascot costume with nobody inside zip for a mouth school owl suit fancy dress empty arm reaches out of the mouth feathered monster', 22, 38, (g, R) => {
    const FUR = hex('#75604a'),
      FD = dark(FUR),
      CRM = hex('#cdbf9a'),
      BEAK = hex('#b8963a');
    for (const v of [g, g.flip(21)]) {
      v.rect(7, 31, 8, 34, BEAK);
      v.rect(5, 35, 9, 36, BEAK);
      v.pts([[5, 34], [9, 34]], BEAK);
      v.poly([[3, 6], [3, 0], [8, 4]], FUR);
      v.line(3, 1, 3, 5, lite(FUR));
    }
    g.oval(4, 16, 17, 32, FUR);
    g.oval(7, 19, 14, 30, CRM);
    for (let y = 21; y <= 28; y += 2) for (let x = 8 + ((y >> 1) % 2); x <= 13; x += 2) g.set(x, y, FD);
    for (const v of [g, g.flip(21)]) {
      v.poly(R ? [[5, 18], [-1, 21], [-2, 27], [3, 25]] : [[5, 18], [2, 21], [1, 30], [4, 28]], FUR);
      v.line(R ? -1 : 2, 22, R ? -2 : 1, R ? 27 : 30, FD);
    }
    g.oval(2, 3, 19, 17, FUR);
    g.oval(3, 5, 10, 12, CRM);
    g.oval(11, 5, 18, 12, CRM);
    g.oval(5, 6, 9, 10, EYE);
    g.oval(12, 6, 16, 10, EYE);
    g.rect(10, 10, 11, 12, BEAK);
    g.set(10, 13, dark(BEAK));
    g.pts([[6, 3], [9, 3], [12, 3], [15, 3]], FD);
    if (!R) {
      g.rect(6, 8, 7, 9, K);
      g.rect(14, 7, 15, 8, K);
      for (let x = 4; x <= 17; x++) g.set(x, 15, x % 2 ? STEEL : IRON);
      g.rect(2, 15, 3, 16, STEEL);
      g.set(2, 17, STEEL);
    } else {
      g.rect(7, 6, 8, 6, K);
      g.rect(13, 6, 14, 6, K);
      g.poly([[3, 14], [10, 13], [18, 14], [11, 21]], K);
      for (let i = 0; i <= 7; i++) {
        g.set(3 + i, 14 - (i > 3 ? 1 : 0), i % 2 ? STEEL : IRON);
        g.set(18 - i, 14 - (i > 3 ? 1 : 0), i % 2 ? STEEL : IRON);
        g.set(3 + i, Math.round(14 + i * 0.9), i % 2 ? STEEL : IRON);
        g.set(18 - i, Math.round(14 + i * 0.9), i % 2 ? STEEL : IRON);
      }
      g.pts([[9, 15], [12, 15]], YEL);
      g.tube([[10, 17], [5, 23], [-3, 21], [-6, 27]], 1.4, 1.1, PALE);
      g.claws(-6, 28, 4, [-0.2, 1], 4, PALE);
      g.rect(19, 16, 20, 17, STEEL);
    }
  }, { u: [36, 38, 11] });

  be('school-supply-teacher-backwards', 'supply teacher whose face is on the back of the head hair where the face should be grey suit head on the wrong way round grin monster', 18, 34, (g0, R) => {
    const g = g0.at(1, 1),
      SUIT = hex('#62604e'),
      HAIR = hex('#5a4630');
    fig(g, {
      top: SUIT,
      legs: dark(SUIT),
      shirt: SHIRT,
      tie: hex('#4a3a5a'),
      skin: PALE,
      hair: HAIR,
      arms: R ? { l: [-2, 7, -3, 15], r: [-2, 7, -3, 15] } : 'down',
      body: (b) => b.pts([[6, 18], [6, 20], [9, 14]], dark(SUIT)),
      face: (h, skin) => {
        h.rect(4, 4, 11, 9, HAIR);
        h.row(10, 5, 10, HAIR);
        h.pts([[3, 6], [12, 6], [3, 7], [12, 7]], skin);
        if (!R) {
          for (const x of [5, 7, 10]) h.col(x, 3, 10, dark(HAIR));
          h.col(8, 2, 9, lite(HAIR));
          h.row(11, 6, 9, dark(skin));
        } else {
          h.rect(6, 3, 9, 10, skin);
          h.pts([[5, 5], [10, 5], [5, 6], [10, 6]], skin);
          h.rect(5, 5, 6, 6, EYE);
          h.rect(9, 5, 10, 6, EYE);
          h.pts([[6, 6], [9, 6]], K);
          h.rect(3, 8, 12, 9, MOUTH);
          h.teeth(3, 12, 8, 1, BONE, 1);
          h.teeth(4, 12, 9, -1, BONE, 2);
          h.pts([[4, 11], [11, 11], [3, 12]], HAIR);
        }
      },
    });
    if (!R) {
      g.rect(12, 18, 15, 23, hex('#7a5236'));
      g.rect(13, 19, 14, 21, hex('#d2cbb4'));
    } else {
      for (const v of [g, g.flip(15)]) v.claws(-2, 6, 4, [0.3, -1], 4, PALE);
      g.rect(7, 12, 8, 12, PALE);
      g.pts([[7, 12]], dark(PALE));
    }
  }, { u: [24, 38, 3] });

  be('school-ink-blot', 'ink blot that got up spilled ink figure black blue symmetrical blot wings drips white eyes inkwell stain monster', 20, 32, (g, R) => {
    const INK = hex('#232a52'),
      SH = hex('#46508a');
    for (const v of [g, g.flip(19)]) {
      v.oval(1, 26, 9, 29, INK);
      v.poly([[6, 28], [7, 18], [5, 12], [9, 9], [9, 28]], INK);
      if (!R) {
        v.oval(5, 3, 9, 11, INK);
        v.poly([[6, 5], [3, 1], [5, 7]], INK);
        v.poly([[6, 12], [2, 15], [1, 22], [3, 22], [4, 17], [7, 16]], INK);
        v.col(1, 22, 24, INK);
        v.set(3, 24, INK);
        v.pts([[2, 6], [0, 18]], INK);
      } else {
        v.oval(5, -5, 9, 10, INK);
        v.poly([[6, -2], [2, -8], [5, 0]], INK);
        v.poly([[9, 9], [3, 3], [-4, 1], [-7, 6], [-5, 13], [1, 14], [7, 17]], INK);
        v.poly([[7, 17], [0, 17], [-3, 21], [1, 25], [7, 23]], INK);
        v.clearRect(-3, 6, -2, 9);
        v.clearRect(0, 19, 1, 21);
        v.clear(-4, 8);
        v.clear(-1, 20);
        for (const [x, y, l] of [[-6, 13, 4], [-2, 14, 3], [-2, 25, 3], [3, 26, 2], [-4, 1, 0]]) v.col(x, y, y + l, INK);
        v.pts([[-8, 2], [-6, 20], [1, -9]], INK);
      }
    }
    g.line(8, R ? 12 : 13, 8, 25, SH);
    g.line(3, 27, 7, 27, SH);
    if (!R) {
      g.col(7, 4, 6, SH);
      g.pts([[8, 7], [11, 7]], CHALK);
      g.rect(15, 27, 18, 29, C.glass);
      g.row(27, 15, 18, C.glassLight);
      g.rect(13, 28, 14, 29, IRON);
    } else {
      g.col(7, -3, 1, SH);
      g.rect(7, 1, 8, 2, CHALK);
      g.rect(11, 1, 12, 2, CHALK);
      g.pts([[8, 5], [9, 6], [10, 6], [11, 5], [9, 4], [10, 4], [9, 8], [10, 8]], CHALK);
      g.pts([[8, 2], [11, 2]], RED);
    }
  }, { u: [36, 42, 8] });

  be('school-dissection-frog', 'dissection frog pinned open specimen biology lesson stands up on its hind legs ribs for teeth pins long tongue dead frog monster', 20, 20, (g, R) => {
    const F = hex('#7d8a5e'),
      FL = hex('#c0b890'),
      INS = hex('#b08a84'),
      y = R ? -11 : 0;
    const pin = (x, yy) => {
      g.set(x, yy, STEEL);
      g.set(x, yy - 1, YEL);
    };
    for (const v of [g, g.flip(19)]) {
      if (!R) {
        v.oval(1, 12, 6, 17, F);
        v.line(2, 13, 5, 16, dark(F));
        v.pts([[0, 18], [1, 18], [2, 18], [3, 18], [5, 18]], F);
        v.limb([[6, 9], [4, 13], [6, 17]], F);
        v.set(6, 18, FL);
      } else {
        v.limb([[7, 5], [3, 10], [6, 16]], F, 2);
        v.pts([[2, 18], [3, 18], [4, 18], [5, 18], [6, 18], [7, 17], [4, 17], [5, 17]], F);
        v.limb([[6, 9 + y], [1, 6 + y], [-2, 11 + y]], F);
        v.pts([[-3, 12 + y], [-2, 12 + y], [-1, 12 + y]], FL);
        v.line(-2, 12 + y, -4, 16 + y, STEEL);
        v.set(-2, 11 + y, YEL);
      }
    }
    g.oval(5, 6 + y, 14, 17 + y, F);
    g.rect(8, 9 + y, 11, 16 + y, R ? MOUTH : INS);
    for (const v of [g, g.flip(19)]) {
      if (!R) v.poly([[8, 9], [5, 10], [5, 15], [8, 16]], FL);
      else v.poly([[8, 8 + y], [2, 9 + y], [1, 16 + y], [8, 17 + y]], FL);
      v.col(R ? 7 : 8, 9 + y, 16 + y, dark(FL));
    }
    if (!R) {
      g.pts([[9, 10], [10, 12], [9, 14]], dark(INS));
      g.rect(10, 13, 11, 15, hex('#c8b89a'));
      for (const [x, yy] of [[5, 10], [5, 15], [14, 10], [14, 15]]) pin(x, yy);
    } else {
      for (let yy = 9; yy <= 16; yy += 2) g.pts([[8, yy + y], [11, yy + y + 1]], BONE);
      for (const [x, yy] of [[1, 9], [1, 16], [18, 9], [18, 16]]) pin(x, yy + y);
    }
    g.oval(4, 1 + y, 15, 8 + y, F);
    g.row(2 + y, 6, 13, lite(F));
    for (const v of [g, g.flip(19)]) {
      v.oval(3, -1 + y, 7, 3 + y, F);
      v.rect(4, 0 + y, 6, 2 + y, R ? YEL : hex('#c8c4a0'));
      v.row(1 + y, R ? 5 : 4, R ? 5 : 6, K);
    }
    if (!R) g.row(7, 6, 13, vd(F));
    else {
      g.rect(6, 6 + y, 13, 7 + y, MOUTH);
      g.tube([[8, 7 + y], [3, 9 + y], [-3, 4 + y], [-6, 7 + y]], 1, 0.9, TONGUE);
      g.rect(-8, 6 + y, -6, 8 + y, TONGUE);
    }
  }, { u: [36, 34, 9] });

  be('school-ruler-mantis', 'ruler mantis insect made of wooden rulers set square head folding rule arms geometry set praying mantis strikes monster', 26, 26, (g, R) => {
    const RUL = hex('#c8a85a'),
      MK = hex('#6a5230'),
      SQ = hex('#9ab0a4');
    const rule = (a, b, d, e, w = 2) => {
      g.limb([[a, b], [d, e]], RUL, w, dark(RUL));
      const n = Math.max(Math.abs(d - a), Math.abs(e - b));
      for (let i = 1; i < n; i += 2) g.over(Math.round(a + ((d - a) * i) / n), Math.round(b + ((e - b) * i) / n), MK);
    };
    for (const [a, b, d, e, f] of [[14, 18, 11, 21, 10], [16, 18, 15, 21, 15], [19, 19, 21, 21, 20], [22, 19, 24, 21, 24]]) {
      g.limb([[a, b], [d, e], [f, 24]], IRON);
      g.set(f - 1, 24, IRON);
    }
    g.rect(13, 15, 23, 18, RUL);
    g.row(15, 13, 23, lite(RUL));
    g.row(18, 13, 23, dark(RUL));
    for (let x = 14; x <= 22; x += 2) g.col(x, 15, x % 4 ? 15 : 16, MK);
    const hx = R ? 3 : 0,
      hy = R ? -6 : 0;
    rule(8 + hx, 8 + hy, 14, 16, 3);
    if (!R) {
      rule(8, 9, 3, 14);
      rule(3, 14, 7, 12);
      rule(10, 10, 5, 17);
      rule(5, 17, 9, 15);
      g.pts([[3, 14], [5, 17]], BRASS);
    } else {
      rule(11, 3, 3, -3);
      rule(3, -3, -2, -12);
      rule(12, 5, 3, 7);
      rule(3, 7, -5, 16);
      g.pts([[3, -3], [3, 7]], BRASS);
      for (const [x, yy] of [[2, -7], [0, -10], [0, 12], [-2, 14], [-4, 17]]) g.set(x - 1, yy, BONE);
    }
    g.poly([[2 + hx, 2 + hy], [10 + hx, 2 + hy], [6 + hx, 8 + hy]], SQ);
    g.row(2 + hy, 2 + hx, 10 + hx, lite(SQ));
    g.clear(6 + hx, 4 + hy);
    g.rect(5 + hx, 4 + hy, 7 + hx, 4 + hy, dark(SQ));
    g.set(6 + hx, 5 + hy, dark(SQ));
    g.rect(1 + hx, 1 + hy, 2 + hx, 2 + hy, R ? RED : K);
    g.rect(10 + hx, 1 + hy, 11 + hx, 2 + hy, R ? RED : K);
    g.line(4 + hx, 1 + hy, 3 + hx, -2 + hy + (R ? 0 : 2), IRON);
    g.line(8 + hx, 1 + hy, 9 + hx, -2 + hy + (R ? 0 : 2), IRON);
    if (R) g.pts([[5 + hx, 9 + hy], [4 + hx, 10 + hy], [7 + hx, 9 + hy], [8 + hx, 10 + hy]], IRON);
  }, { u: [34, 40, 7] });

  be('school-roundabout-hands', 'playground roundabout that turns by its own hands merry go round arms underneath pushing rails painted deck eye in the hub monster', 32, 20, (g, R) => {
    const k = R ? 0.42 : 0,
      T = (x, y) => [x, y - Math.round((29 - x) * k)],
      SK = hex('#c2b49c'),
      PA = hex('#8a4038'),
      PB = hex('#6f8a6a');
    const tl = (a, b, d, e, col, w = 1) => g.limb([T(a, b), T(d, e)], col, w);
    for (const [x, long] of [[6, 1], [12, 1], [19, 0], [25, 0]]) {
      const [tx, ty] = T(x, 14);
      if (!R || !long) g.limb([[tx, ty], [tx + (R ? 1 : 0), 17]], SK, 2);
      else g.limb([[tx, ty], [tx - 3, (ty + 17) / 2], [tx, 17]], SK, 2);
      g.pts([[x - 1, 18], [x, 18], [x + 1, 18], [x + 2, 18], [x - 2, 18]], SK);
    }
    if (R) {
      g.limb([T(3, 12), [-2, 6], [-3, 13]], SK, 2);
      g.claws(-3, 14, 4, [-0.2, 1], 4, SK);
      g.limb([T(9, 13), [6, 12], [3, 16]], SK, 2);
      g.claws(3, 17, 4, [-0.4, 1], 3, SK);
    }
    for (let x = 2; x <= 29; x++)
      for (let y = 8; y <= 15; y++) {
        const top = ((x - 15.5) / 14) ** 2 + ((y - 10.5) / 3) ** 2 <= 1,
          rim = ((x - 15.5) / 14) ** 2 + ((y - 12.5) / 3) ** 2 <= 1;
        if (!top && !rim) continue;
        const [tx, ty] = T(x, y),
          a = Math.floor(((Math.atan2((y - 10.5) * 4.6, x - 15.5) + Math.PI) / Math.PI) * 4);
        g.set(tx, ty, top ? (a % 2 ? PA : PB) : IRON);
      }
    tl(15, 4, 4, 5, STEEL);
    tl(4, 5, 4, 10, STEEL);
    tl(16, 4, 27, 5, STEEL);
    tl(27, 5, 27, 10, dark(STEEL));
    tl(15, 4, 10, 7, STEEL);
    tl(10, 7, 10, 12, STEEL);
    tl(17, 4, 21, 7, dark(STEEL));
    tl(21, 7, 21, 11, dark(STEEL));
    const [hx, hy] = T(14, 3);
    g.rect(hx, hy, hx + 3, hy + 7, IRON);
    g.col(hx, hy, hy + 7, lite(IRON));
    g.row(hy - 1, hx, hx + 3, STEEL);
    if (!R) g.row(5, 15, 16, K);
    else {
      g.eye(hx, hy + 1, 4, K);
      g.set(hx + 2, hy + 2, RED);
    }
  }, { u: [38, 34, 5] });

  /* ==== more below ==== */

  /* ================= VERMIN ================= */
  be('school-gum-teeth', 'lump of chewing gum from under the desk with teeth stuck in it small vermin pink grey wad strings stretches up into a mouth milk teeth monster', 16, 10, (g, R) => {
    const GM = hex('#b48e92'),
      GD = hex('#84626a');
    if (!R) {
      g.oval(2, 3, 13, 8, GM);
      g.oval(5, 1, 11, 6, GM);
      g.row(8, 3, 12, GD);
      g.pts([[12, 6], [12, 7], [10, 3], [11, 4]], GD);
      g.pts([[6, 2], [7, 2], [3, 5]], lite(GM));
      g.rect(4, 6, 5, 7, BONE);
      g.rect(8, 3, 9, 4, BONE);
      g.set(11, 6, BONE);
      g.set(9, 4, dark(BONE));
      g.pts([[7, 6], [8, 6]], GD);
    } else {
      g.oval(2, 5, 13, 8, GM);
      g.row(8, 3, 12, GD);
      g.tube([[8, 6], [10, 1], [8, -4]], 3, 2.6, GM, GD);
      g.oval(2, -10, 12, -1, GM);
      g.pts([[4, -9], [5, -9], [3, -7]], lite(GM));
      g.maw(3, -7, 9, -3, { oval: true, teeth: 2, len: 1, tongue: GUM });
      g.rect(10, -8, 11, -7, EYE);
      g.set(10, -7, K);
      g.pts([[11, -4], [12, -5]], GD);
      g.rect(4, 6, 5, 7, BONE);
      g.set(11, 6, BONE);
      g.rect(11, 0, 12, 1, BONE);
      for (const [a, b, d, e] of [[3, -2, 1, 7], [5, -1, 4, 3], [12, -3, 14, 7]]) {
        g.line(a, b, d, e, GM);
        g.line(a + 1, b, d + 1, e, GD);
      }
    }
  }, { u: [18, 22, 1] });

  be('school-compass-spider', 'pair of compasses walking as a spider small vermin geometry set steel legs sharp points pencil stub brass hinge one eye scuttles monster', 18, 14, (g, R) => {
    const up = R ? -4 : 0,
      PEN = hex('#c2a048');
    g.limb([[10, 5 + up], [14, 7 + up], [15, 12]], dark(STEEL), 2);
    g.limb([[9, 5 + up], [11, 8 + up], [11, 12]], STEEL, 2);
    if (!R) {
      g.limb([[8, 5], [6, 8], [6, 12]], STEEL, 2);
      g.limb([[7, 5], [3, 7]], STEEL, 2);
      g.limb([[3, 7], [2, 11]], PEN, 2);
      g.set(2, 12, K);
    } else {
      g.limb([[8, 1], [6, -4], [1, 2]], STEEL, 2);
      g.set(0, 3, lite(STEEL));
      g.limb([[7, 1], [3, -6]], STEEL, 2);
      g.limb([[3, -6], [-2, -3]], PEN, 2);
      g.pts([[-3, -3], [-3, -2]], K);
    }
    g.rect(7, 2 + up, 10, 5 + up, BRASS);
    g.row(2 + up, 7, 10, lite(BRASS));
    g.col(10, 3 + up, 5 + up, dark(BRASS));
    g.rect(8, up, 9, 1 + up, IRON);
    g.set(8, up, STEEL);
    g.rect(8, 3 + up, 9, 4 + up, R ? EYE : K);
    if (R) g.set(8, 4 + up, RED);
    else g.set(8, 3, STEEL);
  }, { u: [24, 22, 5] });

  be('school-library-book-overdue', 'overdue library book with pages for teeth small vermin old book snaps open ribbon bookmark tongue biting book red cover eye in the spine monster', 20, 9, (g, R) => {
    const CV = hex('#5e3438'),
      PG = hex('#d0c8ac');
    g.rect(16, R ? 1 : 3, 17, 7, CV);
    g.col(17, R ? 1 : 3, 7, dark(CV));
    g.row(7, 3, 17, dark(CV));
    if (!R) {
      g.rect(3, 4, 15, 6, PG);
      g.row(5, 3, 15, dark(PG));
      g.row(3, 3, 17, CV);
      g.row(3, 3, 15, lite(CV));
      g.row(6, 1, 2, TIE);
      g.set(16, 5, BRASS);
    } else {
      g.rect(3, 5, 15, 6, PG);
      g.row(6, 3, 15, dark(PG));
      for (let x = 2; x <= 16; x++) {
        const y = Math.round(-7 + ((x - 2) * 8) / 14);
        if (x >= 4) g.col(x, Math.min(4, y + 3), 4, MOUTH);
        g.col(x, y - 1, y, CV);
        g.set(x, y - 1, lite(CV));
        if (x <= 14) g.col(x, y + 1, y + 2, x % 3 ? PG : dark(PG));
        if (x <= 12 && x % 2 === 0) g.col(x, y + 3, y + 4, PG);
      }
      g.teeth(3, 13, 4, -1, PG, 2, 2);
      g.limb([[12, 3], [7, 2], [2, 5], [0, 8]], TIE, 2);
      g.rect(16, 3, 17, 4, EYE);
      g.set(16, 4, RED);
    }
  }, { u: [22, 19, 2] });

  be('school-paper-plane-bats', 'flock of paper aeroplanes that are bats small vermin floats flying paper darts folded exercise book pages ruled lines wings red eyes fangs swarm monster', 26, 20, (g, R) => {
    const PA = hex('#d6d2c2'),
      RU = hex('#8a9ab8'),
      PD = hex('#a8a498');
    const plane = (x, y) => {
      g.poly([[x, y + 2], [x + 9, y], [x + 9, y + 2]], PA);
      g.poly([[x + 2, y + 3], [x + 9, y + 3], [x + 8, y + 5]], PD);
      g.row(y + 2, x + 3, x + 9, RU);
      g.set(x + 9, y, PD);
    };
    const bat = (x, y, hi) => {
      for (const v of [g.at(x, y), g.at(x, y).flip(10)]) {
        if (hi) v.poly([[4, 3], [-2, -3], [-1, 1], [1, 0], [2, 3], [4, 5]], PA);
        else v.poly([[4, 3], [-2, 5], [-1, 2], [1, 3], [2, 1], [4, 2]], PA);
        v.line(4, 3, -1, hi ? -2 : 4, RU);
        v.set(-2, hi ? -3 : 5, PD);
      }
      g.rect(x + 4, y + 2, x + 6, y + 5, PD);
      g.pts([[x + 4, y + 1], [x + 6, y + 1]], PD);
      g.pts([[x + 4, y + 3], [x + 6, y + 3]], RED);
      g.pts([[x + 4, y + 6], [x + 6, y + 6]], CHALK);
      g.set(x + 5, y + 5, K);
    };
    if (!R) {
      plane(2, 2);
      plane(14, 6);
      plane(5, 11);
    } else {
      bat(1, 0, 1);
      bat(15, 4, 1);
      bat(4, 11, 1);
    }
    g.shadow(5, 20, 18);
  }, { u: [30, 24, 2] });

  be('school-satchel-biter', 'satchel that bites small vermin leather school bag flap is a jaw teeth tongue buckles for eyes walks on its straps monster', 16, 13, (g, R) => {
    const LE = hex('#7a5236'),
      LF = hex('#946a44');
    const b = g.at(0, R ? -3 : 0);
    if (R) {
      g.limb([[4, 6], [1, 9], [2, 11]], LE, 2);
      g.limb([[11, 6], [14, 9], [13, 11]], dark(LE), 2);
      g.pts([[1, 11], [2, 11], [13, 11], [14, 11]], BRASS);
      g.limb([[13, 3], [17, -2], [15, -7]], dark(LE), 2);
      g.set(15, -8, BRASS);
    }
    b.rect(2, 4, 13, 11, LE);
    b.col(2, 4, 11, lite(LE));
    b.row(11, 2, 13, vd(LE));
    if (!R) {
      g.frame(6, 1, 9, 3, dark(LE));
      g.rect(2, 3, 13, 8, LF);
      g.row(3, 3, 12, lite(LF));
      g.pts([[2, 8], [13, 8]], LE);
      g.row(8, 3, 12, dark(LF));
      for (const x of [4, 10]) {
        g.rect(x, 6, x + 1, 10, dark(LE));
        g.rect(x, 8, x + 1, 9, BRASS);
        g.set(x, 9, K);
      }
    } else {
      b.poly([[2, 3], [13, 3], [14, -3], [1, -3]], LF);
      b.row(-3, 2, 13, lite(LF));
      b.row(3, 2, 13, dark(LF));
      b.rect(3, -2, 5, 0, BRASS);
      b.rect(10, -2, 12, 0, BRASS);
      b.pts([[4, -1], [11, -1]], RED);
      b.maw(2, 4, 13, 9, { teeth: 2, len: 2, tongue: true });
      b.limb([[7, 9], [6, 12], [4, 13]], TONGUE, 2);
    }
  }, { u: [22, 22, 2] });

  be('school-pencil-hedgehog', 'hedgehog of sharpened pencils small vermin pencil shavings body coloured pencils for spines sharp points bristles up snout teeth monster', 20, 12, (g, R) => {
    const SH = hex('#b89a6a'),
      cols = [YEL, TIE, hex('#6f8a6a'), hex('#5a6a8a'), YEL, TIE, hex('#6f8a6a')];
    cols.forEach((c, i) => {
      const bx = 6 + i * 2,
        a = R ? 2.5 - i * 0.3 : 1.25 - i * 0.12,
        len = R ? 8 : 6,
        ex = bx + Math.cos(a) * len * (R ? 1 : 1),
        ey = 6 - Math.sin(a) * len;
      g.limb([[bx, 6], [ex, ey]], c, 2);
      g.set(Math.round(ex), Math.round(ey), PALE);
      g.set(Math.round(ex + Math.cos(a)), Math.round(ey - Math.sin(a)), K);
    });
    g.oval(4, 5, 17, 10, SH);
    g.poly([[1, 9], [5, 6], [5, 10]], SH);
    g.speckle(5, 5, 17, 10, dark(SH), 4, 3);
    g.speckle(5, 5, 17, 10, lite(SH), 6, 5);
    g.set(1, 9, K);
    g.rect(6, 10, 7, 10, dark(SH));
    g.rect(13, 10, 14, 10, dark(SH));
    if (!R) g.set(5, 7, K);
    else {
      g.rect(5, 7, 6, 7, EYE);
      g.set(5, 7, RED);
      g.rect(2, 9, 7, 10, MOUTH);
      g.teeth(2, 7, 9, 1, BONE, 2);
    }
  }, { u: [24, 18, 2] });

  be('school-head-lice', 'head lice the size of cats small vermin two giant lice louse nits pale grey bloated blood in the belly hooked claws crawling insects monster', 28, 11, (g, R) => {
    const LO = hex('#b6ae98'),
      GUT = hex('#6a3a40');
    const louse = (x, tilt) => {
      const hx = x + 2,
        hy = 5 - tilt;
      for (const [lx, far] of [[x + 9, 1], [x + 6, 0], [x + 4, 1]]) {
        const y0 = 6 - Math.round((tilt * (x + 11 - lx)) / 9);
        if (tilt && lx < x + 9) {
          g.limb([[lx, y0], [lx - 3, y0 - 2], [lx - 5, y0 + 1]], far ? dark(LO) : LO, 2);
          g.set(lx - 6, y0 + 2, K);
        } else {
          g.limb([[lx, y0], [lx - 1, 8]], far ? dark(LO) : LO, 2);
          g.pts([[lx - 2, 9], [lx - 1, 9]], K);
        }
      }
      g.tube([[x + 10, 5], [x + 7, 5 - tilt * 0.4], [x + 4, 5 - tilt * 0.8]], 3, 2.2, LO, dark(LO), 0);
      g.over(x + 9, 5, GUT);
      g.over(x + 8, 5, GUT);
      g.over(x + 9, 6, GUT);
      g.over(x + 8, 4 , GUT);
      g.over(x + 10, 5, GUT);
      g.over(x + 6, Math.round(4 - tilt * 0.5), dark(LO));
      g.over(x + 6, Math.round(6 - tilt * 0.5), dark(LO));
      g.rect(hx - 1, hy - 1, hx + 1, hy + 1, dark(LO));
      g.set(hx, hy - 1, tilt ? RED : K);
      g.line(hx - 1, hy - 1, hx - 2, hy - 3, LO);
      g.set(hx - 2, hy + 1, tilt ? RED : K);
    };
    louse(15, R ? 2 : 0);
    louse(1, R ? 5 : 0);
  }, { u: [30, 16, 2] });

  be('school-flask-homunculus', 'homunculus in the chemistry flask small vermin little pale man grown in a glass flask science lab green liquid arm out of the neck cracked glass monster', 14, 17, (g, R) => {
    const GL = hex('#8fa8a2'),
      LQ = hex('#6f8456'),
      SKN = hex('#cdbfa8');
    g.oval(1, 6, 12, 15, GL);
    g.rect(5, 2, 8, 7, GL);
    g.row(1, 4, 9, lite(GL));
    g.oval(2, 7, 11, 14, hex('#3a4a44'));
    g.rect(6, 3, 7, 7, hex('#3a4a44'));
    for (let y = 11; y <= 14; y++) for (let x = 2; x <= 11; x++) if (g.get(x, y) && g.get(x, y) !== GL) g.over(x, y, LQ);
    g.row(11, 3, 10, lite(LQ));
    // the little man, knees drawn up
    g.oval(4, 8, 8, 12, SKN);
    g.rect(5, 12, 9, 13, SKN);
    g.rect(8, 10, 9, 12, dark(SKN));
    g.set(4, 13, SKN);
    if (!R) {
      g.row(10, 5, 6, vd(SKN));
      g.rect(6, 0, 7, 1, C.wood);
      g.pts([[2, 8], [3, 7]], lite(GL));
    } else {
      g.rect(5, 9, 6, 10, EYE);
      g.set(5, 10, K);
      g.row(12, 5, 6, K);
      g.limb([[7, 8], [7, 2], [4, -3], [1, -2]], SKN, 2);
      g.claws(0, -2, 3, [-1, 0.4], 3, SKN);
      g.line(10, 7, 12, 10, K);
      g.line(12, 10, 10, 12, K);
      g.pts([[11, 13], [13, 9]], K);
      g.drip(12, 12, 2, LQ);
      g.pts([[10, -1], [11, -2]], C.wood);
    }
  }, { u: [18, 23, 3] });
};
