/*
 * The laboratory, the server room and the old machines: what the cables, tubes, tapes and relays grew into, and the
 * people who stayed too long among them. See be-city.js. Every creature is drawn in free coordinates by one
 * function fn(g, R); E() measures both pictures and hands them to the loader with the sizes that fit.
 */
module.exports = (kit, { fig, head, vd, P, view }, be) => {
  const { C, K, hex, mix, blend, dark, lite, rnd, canvas } = kit;
  const { EYE, RED, YEL, BONE, NIGHT, MOUTH, GUM, TONGUE, PALE, ASHEN, LAMP, SICK, RAW, BRUISE } = P;
  const STEEL = hex('#8b8e98'),
    IRON = hex('#4a4a55'),
    IROND = hex('#2e2e38'),
    BEIGE = hex('#b5ac94'),
    CASE = hex('#7c776a'),
    SCR = hex('#1b2622'),
    PHOS = hex('#7fc48a'),
    PHL = hex('#cfe8c4'),
    CABLE = hex('#2a2830'),
    CABL = hex('#4b4856'),
    COPPER = hex('#a8683a'),
    PCB = hex('#3f6b4a'),
    AMBER = hex('#d9a03a'),
    SPARK = hex('#cfe2ee'),
    RUBBER = hex('#33323a'),
    LEDG = hex('#6fc070'),
    BRASS = hex('#a8883a'),
    GLASS = hex('#5d7f8c'),
    GLASSL = hex('#9ebcc2'),
    PAPER = hex('#d2cbb4'),
    TAPE = hex('#4a3426'),
    SUIT = hex('#5a5a66');

  /** The box that a drawing fills: [x0, y0, x1, y1]. */
  const bounds = (fn, R) => {
    const c = canvas(240, 240);
    fn(view(c).at(90, 90), R);
    let x0 = 999,
      x1 = -1,
      y0 = 999,
      y1 = -1;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++)
        if (c.get(x, y)) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    return [x0 - 90, y0 - 90, x1 - 90, y1 - 90];
  };
  /** Declare a creature whose pictures are cut to fit (one free pixel all round for the outline). */
  const E = (slug, name, fn) => {
    const [a, b, d, e] = bounds(fn, false),
      [A, B, D, F] = bounds(fn, true);
    be(slug, name, d - a + 3, e - b + 3, (g, R) => fn(g.at(1 - a, 1 - b), R), { u: [D - A + 3, F - B + 3, a - A, b - B] });
  };
  /** n points on an ellipse. */
  const ring = (g, cx, cy, rx, ry, n, col, a0 = 0) => {
    for (let i = 0; i < n; i++) g.set(Math.round(cx + Math.cos(a0 + (i / n) * 6.283) * rx), Math.round(cy + Math.sin(a0 + (i / n) * 6.283) * ry), col);
  };
  /** A zigzag of lightning through the points. */
  const bolt = (g, pts, col = SPARK, seed = 1) => {
    const r = rnd(seed);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1],
        [d, e] = pts[i],
        mx = (a + d) / 2 + (r() - 0.5) * 4,
        my = (b + e) / 2 + (r() - 0.5) * 4;
      g.line(a, b, mx, my, col);
      g.line(mx, my, d, e, col);
    }
  };
  /** A mains plug at x, y pointing up (dir -1) or down (1). */
  const plug = (g, x, y, dir = -1, col = BEIGE) => {
    g.rect(x - 1, Math.min(y, y + dir * 2), x + 1, Math.max(y, y + dir * 2), col);
    g.set(x - 1, y + dir * 3, STEEL);
    g.set(x + 1, y + dir * 3, STEEL);
    g.set(x - 1, y + dir * 4, STEEL);
    g.set(x + 1, y + dir * 4, STEEL);
  };

  /* ================= LARGE, TALL ================= */
  E('electronics-tube-head-man', 'tube head man large tall man in a grey suit with a television picture tube for a head static face on the screen aerial tv set monster', (g, R) => {
    const WD = hex('#5e4636');
    g.tube(R ? [[11, 27], [17, 31], [20, 26], [23, 32]] : [[11, 27], [15, 32], [18, 35], [22, 36]], 0.8, 0.8, CABLE);
    if (R) plug(g, 23, 33, 1);
    else g.rect(22, 35, 24, 36, BEIGE);
    fig(g, { top: SUIT, legs: hex('#44434f'), shirt: hex('#c6c1b0'), tie: K, head: false, neck: false, tl: 12, ll: 13, hand: ASHEN, arms: R ? { l: [-4, 15], r: [-3, 20] } : 'down' });
    g.rect(6, 10, 9, 12, CABLE);
    g.col(7, 10, 12, CABL);
    g.box(0, -4, 15, 9, WD);
    g.rect(1, -3, 11, 8, IROND);
    g.rect(2, -2, 10, 7, SCR);
    g.pts([[13, -1], [13, 2]], BRASS);
    g.pts([[13, 5], [13, 7]], dark(WD));
    g.rect(7, -5, 8, -5, IRON);
    if (!R) {
      g.line(7, -6, 3, -11, STEEL);
      g.line(8, -6, 12, -11, STEEL);
      const r = rnd(7);
      for (let y = -2; y <= 7; y++) for (let x = 2; x <= 10; x++) g.set(x, y, r() < 0.4 ? hex('#8c9490') : r() < 0.5 ? hex('#4b5552') : SCR);
      g.rect(3, 0, 4, 1, SCR);
      g.rect(8, 0, 9, 1, SCR);
      g.row(5, 4, 8, SCR);
    } else {
      g.line(7, -6, 0, -10, STEEL);
      g.line(8, -6, 15, -10, STEEL);
      g.pts([[-1, -12], [1, -12], [16, -12], [14, -12], [-2, -9], [17, -9]], YEL);
      g.rect(2, -2, 10, 7, PHL);
      for (let y = -2; y <= 7; y += 2) g.row(y, 2, 10, hex('#a9c9a6'));
      g.rect(3, -1, 4, 1, K);
      g.rect(8, -1, 9, 1, K);
      g.pts([[4, 0], [8, 0]], RED);
      g.rect(3, 3, 9, 7, K);
      g.teeth(3, 9, 3, 1, PHL, 2, 2);
      g.teeth(4, 9, 7, -1, PHL, 2, 1);
      g.pts([[-2, 0], [-2, 4], [17, 2]], PHL);
    }
  });

  E('electronics-server-rack-maw', 'server rack large tall computer cabinet with a mouth of drive bays teeth arms of cable blinking lights mainframe monster', (g, R) => {
    const RIB = hex('#9a9aa2');
    if (!R) {
      g.tube([[1, 8], [-2, 20], [-1, 34], [-3, 46]], 1, 1, CABLE);
      g.tube([[18, 8], [21, 22], [20, 36], [22, 46]], 1, 1, CABLE);
    } else {
      g.tube([[1, 10], [-6, 13], [-10, 5], [-9, -3]], 1.3, 1, CABLE);
      plug(g, -9, -4, -1);
      g.tube([[18, 10], [25, 9], [29, 16], [33, 12]], 1.3, 1, CABLE);
      g.rect(33, 10, 35, 13, BEIGE);
      g.pts([[36, 10], [37, 10], [36, 13], [37, 13]], STEEL);
      g.tube([[1, 38], [-5, 42], [-9, 39], [-12, 43]], 1, 1, CABLE);
      g.pts([[-13, 42], [-13, 44], [-14, 43]], BRASS);
    }
    g.box(0, 0, 19, 45, IRON);
    g.rect(1, 1, 18, 2, IROND);
    for (let y = 4; y < 44; y += 5) {
      g.rect(2, y, 17, y + 3, IROND);
      g.row(y, 2, 17, hex('#3c3c48'));
      g.set(3, y + 1, LEDG);
      g.set(5, y + 1, (y / 5) % 2 < 1 ? AMBER : LEDG);
      g.col(16, y + 1, y + 2, STEEL);
      g.row(y + 2, 8, 13, K);
    }
    g.rect(1, 46, 3, 47, RUBBER);
    g.rect(16, 46, 18, 47, RUBBER);
    if (!R) {
      g.pts([[7, 10], [12, 10]], RED);
      g.rect(4, 24, 15, 25, MOUTH);
      g.teeth(5, 14, 24, 1, STEEL, 3);
    } else {
      g.rect(4, 8, 8, 11, K);
      g.rect(11, 8, 15, 11, K);
      g.rect(5, 9, 7, 10, RED);
      g.rect(12, 9, 14, 10, RED);
      g.pts([[6, 9], [13, 9]], YEL);
      g.rect(2, 16, 17, 34, MOUTH);
      g.teeth(3, 15, 16, 1, lite(STEEL), 3, 4);
      g.teeth(4, 16, 16, 1, STEEL, 3, 4);
      g.teeth(4, 15, 34, -1, lite(STEEL), 3, 3);
      g.teeth(5, 16, 34, -1, STEEL, 3, 3);
      const p = g.tube([[10, 29], [5, 36], [-2, 40], [-7, 46]], 2, 1.6, RIB);
      g.rings(p, 2, 3, dark(RIB));
      g.pts([[-8, 47], [-6, 47]], RED);
    }
  });

  E('electronics-aerial-stalker', 'aerial stalker large tall thin walker made of antenna rods roof aerial ribs telescopic arms ring head one red light monster', (g, R) => {
    const A = STEEL,
      AL = lite(STEEL);
    g.limb([[6, 28], [5, 38], [5, 46]], A, 2);
    g.limb([[9, 28], [10, 38], [10, 46]], A, 2);
    g.row(47, 3, 6, IRON);
    g.row(47, 10, 13, IRON);
    g.rect(7, 7, 8, 28, A);
    g.col(8, 7, 28, dark(A));
    [7, 6, 6, 5, 4, 3].forEach((hw, i) => {
      const y = 11 + i * 3;
      if (!R) g.row(y, 7 - hw, 8 + hw, AL);
      else {
        g.line(7, y, 7 - hw, y - 3, AL);
        g.line(8, y, 8 + hw, y - 3, AL);
      }
    });
    for (const [v, up] of [
      [g, false],
      [g.flip(15), true],
    ]) {
      if (!R) {
        v.limb([[5, 9], [2, 21], [2, 33]], A, 2);
        v.line(2, 33, 1, 44, AL);
        v.rect(0, 45, 1, 46, IRON);
      } else if (!up) {
        v.limb([[5, 9], [-4, 5], [-11, 13]], A, 2);
        v.line(-11, 13, -17, 24, AL);
        v.line(-11, 13, -19, 19, AL);
        v.line(-11, 13, -14, 27, AL);
      } else {
        v.limb([[5, 9], [-2, 2], [-4, -5]], A, 2);
        v.line(-4, -5, -6, -12, AL);
        v.line(-4, -5, -9, -9, AL);
        v.line(-4, -5, -2, -12, AL);
      }
    }
    g.oval(3, -3, 12, 6, A);
    g.oval(5, -1, 10, 4, NIGHT);
    if (!R) g.rect(7, 1, 8, 2, RED);
    else {
      ring(g, 7.5, 1.5, 3, 3, 9, BONE);
      g.rect(7, 1, 8, 2, RED);
      g.set(7, 1, YEL);
      g.pts([[1, -5], [14, -4], [0, 2], [15, 7]], YEL);
    }
  });

  E('electronics-coil-wraith', 'coil wraith large tall high voltage coil ghost copper winding body torus head two horns lightning between them sparks electric demon', (g, R) => {
    const HOOD = hex('#22222e');
    g.box(2, 42, 17, 47, IRON);
    g.pts([[4, 44], [15, 44]], BRASS);
    g.rect(7, 18, 12, 41, COPPER);
    for (let y = 19; y <= 41; y += 2) g.row(y, 7, 12, R ? lite(COPPER) : dark(COPPER));
    g.col(7, 18, 41, lite(COPPER));
    g.col(12, 18, 41, vd(COPPER));
    g.poly([[4, 15], [15, 15], [16, 30], [13, 27], [12, 32], [7, 32], [6, 27], [3, 31]], HOOD);
    g.line(5, 17, 4, 28, hex('#3a3a4a'));
    g.rect(6, 17, 13, 23, NIGHT);
    g.oval(0, 8, 19, 16, STEEL);
    g.row(10, 4, 14, lite(STEEL));
    g.row(15, 3, 16, dark(STEEL));
    for (const v of [g, g.flip(19)]) {
      v.limb([[5, 9], [3, 3], [4, -2]], IRON, 2);
      v.rect(3, -5, 5, -3, STEEL);
    }
    if (!R) {
      g.pts([[8, 20], [11, 20]], SPARK);
      bolt(g, [[6, -4], [10, -5], [13, -4]], SPARK, 3);
    } else {
      g.rect(7, 19, 8, 20, SPARK);
      g.rect(11, 19, 12, 20, SPARK);
      g.pts([[8, 22], [9, 23], [10, 22], [11, 23]], SPARK);
      bolt(g, [[5, -5], [8, -9], [11, -6], [14, -5]], SPARK, 3);
      bolt(g, [[5, -4], [10, -2], [14, -4]], C.white, 5);
      bolt(g, [[3, -4], [-5, 2], [-7, 12], [-12, 20], [-10, 30]], SPARK, 2);
      bolt(g, [[-12, 20], [-16, 24], [-15, 30]], SPARK, 4);
      bolt(g, [[16, -4], [24, 3], [25, 14], [30, 22], [28, 31]], SPARK, 6);
      bolt(g, [[30, 22], [33, 27], [32, 32]], SPARK, 8);
      g.pts([[-10, 31], [-15, 31], [28, 32], [32, 33]], C.white);
    }
  });

  E('electronics-switchboard-operator', 'switchboard operator large tall telephone exchange woman with plug cords for hair headset blank eyes long skirt cables medusa monster', (g, R) => {
    const SKN = hex('#b9b3a2'),
      BL = hex('#b8b29c'),
      SK = hex('#2f3a44');
    const cord = (pts) => {
      const p = g.tube(pts, 0.8, 0.8, CABLE);
      const [x, y] = p[p.length - 1],
        [px, py] = p[p.length - 3],
        dx = Math.sign(Math.round(x - px)),
        dy = Math.sign(Math.round(y - py)) || (dx ? 0 : 1);
      g.rect(Math.round(x) - 0, Math.round(y), Math.round(x) + (dx ? dx : 0), Math.round(y) + (dy ? dy : 0), BRASS);
      g.set(Math.round(x) + dx * 2, Math.round(y) + dy * 2, lite(STEEL));
      g.set(Math.round(x) + dx, Math.round(y) + dy, BRASS);
    };
    if (!R) {
      cord([[4, 3], [1, 10], [1, 20], [0, 27]]);
      cord([[11, 3], [14, 10], [14, 22], [15, 30]]);
      cord([[5, 2], [-1, 6], [-2, 16], [-3, 22]]);
      cord([[10, 2], [16, 6], [17, 14], [18, 24]]);
    } else {
      cord([[4, 3], [-3, 2], [-7, 8], [-10, 5]]);
      cord([[5, 2], [0, -5], [-6, -4], [-8, -9]]);
      cord([[7, 1], [5, -6], [8, -10], [6, -14]]);
      cord([[9, 1], [12, -6], [16, -8], [17, -13]]);
      cord([[11, 3], [18, 0], [22, 5], [25, 1]]);
      cord([[11, 4], [17, 8], [21, 14], [25, 13]]);
      cord([[4, 4], [-2, 12], [-6, 14], [-9, 18]]);
    }
    fig(g, {
      skin: SKN,
      top: BL,
      robe: SK,
      tl: 11,
      ll: 19,
      hair: CABLE,
      arms: R ? { l: [-3, 17], r: [-3, 15] } : 'down',
      face: (h) => {
        if (!R) {
          h.pts([[6, 6], [9, 6]], EYE);
          h.row(9, 7, 8, vd(SKN));
        } else {
          h.rect(5, 5, 6, 6, EYE);
          h.rect(9, 5, 10, 6, EYE);
          h.rect(6, 8, 9, 11, MOUTH);
          h.teeth(6, 9, 8, 1, BONE, 1);
        }
      },
      body: (b, yT, yL) => {
        b.row(yL - 1, 5, 10, IROND);
        b.pts([[7, 14], [7, 16], [7, 18]], dark(BL));
      },
    });
    g.row(1, 4, 11, IRON);
    g.rect(3, 5, 3, 7, IRON);
    g.rect(12, 5, 12, 7, IRON);
    g.line(3, 8, 5, 10, IRON);
  });

  E('electronics-camera-watcher', 'camera watcher large tall studio film camera head on a tripod of long legs lens eye reels spider legs surveillance monster', (g, R) => {
    if (!R) {
      g.limb([[8, 16], [4, 32], [2, 46]], STEEL, 2);
      g.limb([[9, 16], [10, 32], [10, 46]], STEEL, 2);
      g.limb([[11, 16], [15, 32], [17, 46]], STEEL, 2);
      g.row(32, 5, 15, IRON);
      g.rect(1, 47, 3, 47, RUBBER);
      g.rect(9, 47, 11, 47, RUBBER);
      g.rect(16, 47, 18, 47, RUBBER);
    } else {
      g.limb([[8, 16], [-3, 20], [-7, 46]], STEEL, 2);
      g.limb([[9, 16], [4, 30], [8, 46]], STEEL, 2);
      g.limb([[11, 16], [22, 20], [25, 46]], STEEL, 2);
      g.rect(-8, 47, -6, 47, RUBBER);
      g.rect(7, 47, 9, 47, RUBBER);
      g.rect(24, 47, 26, 47, RUBBER);
      const p = g.tube([[2, 10], [-5, 14], [-10, 23], [-6, 31], [-9, 36]], 1.2, 1.2, TAPE);
      for (let i = 2; i < p.length; i += 3) g.over(p[i][0], p[i][1], hex('#a89472'));
    }
    g.rect(8, 14, 11, 16, IRON);
    g.oval(2, -7, 9, 0, IROND);
    g.oval(10, -7, 17, 0, IROND);
    g.pts([[5, -4], [13, -4]], STEEL);
    if (R) g.pts([[4, -6], [7, -2], [12, -2], [15, -6]], STEEL);
    g.box(1, 1, 18, 13, IRON);
    g.rect(19, 5, 21, 8, IROND);
    g.set(16, 3, R ? RED : hex('#6a2a2a'));
    g.oval(4, 2, 13, 11, IROND);
    if (!R) {
      g.oval(5, 3, 12, 10, GLASS);
      g.oval(7, 5, 10, 8, NIGHT);
      g.pts([[6, 5], [7, 4]], GLASSL);
    } else {
      g.oval(5, 3, 12, 10, EYE);
      g.oval(6, 4, 10, 8, RED);
      g.rect(7, 5, 8, 6, K);
      g.pts([[11, 8], [10, 9], [6, 9]], hex('#b06a60'));
      g.rect(5, 12, 13, 14, MOUTH);
      g.teeth(5, 13, 12, 1, BONE, 2);
    }
  });

  E('electronics-arcade-cabinet-walker', 'arcade cabinet large tall coin machine that walks on legs face on its screen joystick coin door mouth video game machine monster', (g0, R) => {
    const CAB = hex('#3b3350'),
      STR = hex('#a0683a');
    const g = R ? g0.at(0, -8) : g0;
    if (!R) {
      g.rect(3, 46, 6, 47, RUBBER);
      g.rect(15, 46, 18, 47, RUBBER);
    } else {
      g.limb([[5, 45], [1, 50], [4, 54]], IRON, 2);
      g.limb([[16, 45], [20, 50], [17, 54]], IRON, 2);
      g.row(55, 1, 5, RUBBER);
      g.row(55, 16, 20, RUBBER);
      for (const v of [g, g.flip(21)]) {
        v.limb([[2, 24], [-4, 29], [-7, 22]], IRON, 2);
        v.claws(-7, 21, 3, [-0.2, -1], 4, STEEL);
      }
    }
    g.box(2, 10, 19, 45, CAB);
    g.col(3, 16, 45, STR);
    g.col(18, 16, 45, dark(STR));
    g.rect(3, 11, 18, 14, R ? AMBER : hex('#8a6a34'));
    g.pts([[5, 12], [6, 12], [5, 13], [8, 12], [8, 13], [9, 13], [11, 12], [12, 12], [12, 13], [14, 13], [15, 12], [15, 13]], hex('#5a2a2a'));
    g.rect(4, 16, 17, 28, NIGHT);
    g.rect(5, 17, 16, 27, SCR);
    g.rect(1, 29, 20, 32, lite(CAB));
    g.row(29, 1, 20, hex('#77708c'));
    g.col(6, 26, 29, STEEL);
    g.rect(5, 25, 7, 26, RED);
    g.pts([[11, 30], [15, 30]], RED);
    g.set(13, 30, YEL);
    g.box(7, 35, 14, 43, IROND);
    if (!R) {
      g.rect(8, 20, 9, 21, PHOS);
      g.rect(13, 20, 14, 21, PHOS);
      g.row(24, 9, 13, PHOS);
      g.rect(9, 37, 9, 39, RED);
      g.rect(12, 37, 12, 39, RED);
    } else {
      g.pts([[7, 18], [8, 19], [14, 18], [13, 19]], RED);
      g.rect(7, 20, 9, 21, RED);
      g.rect(13, 20, 15, 21, RED);
      g.pts([[8, 21], [14, 21]], YEL);
      g.rect(7, 23, 15, 26, PHL);
      g.pts([[8, 23], [10, 23], [12, 23], [14, 23], [7, 26], [9, 26], [11, 26], [13, 26], [15, 26]], K);
      g.row(24, 8, 14, K);
      g.pts([[9, 25], [11, 25], [13, 25]], K);
      g.rect(8, 36, 13, 42, MOUTH);
      g.teeth(8, 13, 36, 1, lite(STEEL), 2);
      const p = g.tube([[10, 41], [6, 47], [0, 50], [-5, 55]], 1.5, 1.5, hex('#c9b46a'));
      g.rings(p, 2, 4, hex('#8a7a40'));
    }
  });

  /* ================= LARGE, LONG ================= */
  E('electronics-cable-serpent', 'cable serpent large long thick black power cable snake with a mains plug for a head prongs for fangs frayed copper tail monster', (g, R) => {
    const path = R ? [[46, 18], [38, 15], [30, 18], [23, 15], [17, 17], [12, 11], [15, 3], [11, -4], [6, -4]] : [[46, 18], [38, 15], [30, 18], [22, 14], [14, 18], [7, 15], [8, 9], [12, 8]];
    g.pts([[47, 16], [48, 18], [49, 17], [48, 15], [49, 19]], COPPER);
    const p = g.tube(path, 2.4, 2.4, CABLE, K);
    g.rings(p, 2, 3, CABL);
    const [hx, hy] = path[path.length - 1].map(Math.round);
    if (!R) {
      g.rect(hx - 7, hy - 3, hx, hy + 2, BEIGE);
      g.row(hy - 3, hx - 7, hx, lite(BEIGE));
      g.col(hx, hy - 3, hy + 2, dark(BEIGE));
      g.rect(hx - 11, hy - 2, hx - 8, hy - 2, STEEL);
      g.rect(hx - 11, hy + 1, hx - 8, hy + 1, STEEL);
      g.set(hx - 3, hy - 2, RED);
    } else {
      g.rect(hx - 7, hy - 5, hx, hy - 2, BEIGE);
      g.row(hy - 5, hx - 7, hx, lite(BEIGE));
      g.rect(hx - 6, hy + 2, hx, hy + 4, dark(BEIGE));
      g.rect(hx - 5, hy - 1, hx, hy + 1, MOUTH);
      g.line(hx - 7, hy - 2, hx - 11, hy + 1, STEEL);
      g.line(hx - 7, hy - 3, hx - 12, hy, STEEL);
      g.line(hx - 6, hy + 2, hx - 10, hy + 4, STEEL);
      g.rect(hx - 3, hy - 4, hx - 2, hy - 4, RED);
      g.set(hx - 3, hy - 4, YEL);
      g.pts([[hx - 13, hy + 3], [hx - 14, hy - 2], [hx - 12, hy + 6], [hx - 15, hy + 2]], YEL);
      g.tube([[hx - 3, hy], [hx - 8, hy + 1]], 0.6, 0.6, COPPER);
    }
  });

  E('electronics-robot-arm-scorpion', 'robot arm scorpion large long factory welding arm that crawls as a scorpion orange steel grippers for claws needle sting hydraulic monster', (g, R) => {
    const O = hex('#b0703a'),
      J = IRON;
    for (let i = 0; i < 4; i++) g.limb([[17 + i * 5, 19], [14 + i * 5, 21], [13 + i * 5, 24]], J, 2);
    const tail = R ? [[32, 14], [37, 2], [27, -7], [13, -5]] : [[32, 14], [39, 6], [35, -3], [26, -5]];
    g.limb(tail, O, 3);
    for (const [x, y] of tail.slice(1)) g.oval(x - 2, y - 2, x + 2, y + 2, J);
    const [tx, ty] = tail[3];
    if (!R) {
      g.limb([[tx, ty], [tx - 4, ty + 3]], STEEL, 2);
      g.set(tx - 5, ty + 5, hex('#6a2a2a'));
      g.line(36, 4, 38, 12, CABLE);
    } else {
      g.limb([[tx, ty], [tx - 6, ty + 6]], STEEL, 2);
      g.pts([[tx - 7, ty + 8], [tx - 9, ty + 9], [tx - 6, ty + 10], [tx - 10, ty + 6]], YEL);
      g.set(tx - 7, ty + 7, C.white);
      g.line(34, 0, 37, 10, CABLE);
    }
    g.box(14, 13, 35, 20, O);
    g.rect(16, 15, 33, 15, dark(O));
    g.pts([[20, 18], [26, 18], [32, 18]], J);
    g.dither(27, 16, 34, 19, hex('#8f5a30'));
    g.rect(15, 14, 18, 17, IROND);
    if (!R) g.rect(16, 15, 17, 16, RED);
    else {
      g.rect(15, 14, 18, 17, RED);
      g.rect(16, 15, 17, 16, YEL);
    }
    const claw = (ax, ay, bx, by, cx, cy, open) => {
      g.limb([[ax, ay], [bx, by], [cx, cy]], O, 2);
      g.oval(bx - 1, by - 1, bx + 1, by + 1, J);
      g.limb([[cx, cy], [cx - 3, cy - 1 - open], [cx - 6, cy - open]], STEEL, 2);
      g.limb([[cx, cy + 1], [cx - 3, cy + 2 + open], [cx - 6, cy + 1 + open]], STEEL, 2);
    };
    if (!R) {
      claw(14, 15, 9, 13, 6, 15, 0);
      claw(14, 19, 10, 22, 6, 21, 0);
    } else {
      claw(14, 15, 8, 10, 3, 8, 2);
      claw(14, 19, 8, 21, 3, 19, 2);
    }
  });

  E('electronics-keyboard-centipede', 'keyboard centipede large long crawling thing with typewriter keys for scales many legs beige keys curled cord feelers computer monster', (g, R) => {
    const KD = hex('#6f6a5c');
    const seg = [];
    for (let i = 0; i < 14; i++) seg.push([7 + i * 3, 10 + (i % 4 < 2 ? 0 : 1)]);
    if (R) [[11, -7], [11, -3], [13, 1], [15, 5], [19, 8]].forEach((q, i) => (seg[i] = q));
    g.tube([[48, 10], [50, 12], [52, 11]], 0.7, 0.7, CABLE);
    g.rect(52, 10, 53, 12, BEIGE);
    seg.forEach(([x, y], i) => {
      if (R && i < 5) {
        g.line(x - 1, y - 2, x - 5, y - 4 + (i % 2) * 3, IROND);
        g.line(x - 1, y - 3, x - 5, y - 5 + (i % 2) * 3, IROND);
      } else {
        const fx = x + (i % 2 ? 0 : 2);
        g.line(x + 1, y, fx, 13, IROND);
        g.line(x + 2, y, fx + 1, 13, IROND);
        g.set(fx - 1, 14, IROND);
        g.set(fx, 14, IROND);
      }
      g.rect(x, y - 5, x + 2, y, KD);
      const kc = i === 6 ? RED : i === 9 || i === 3 ? CASE : BEIGE;
      g.rect(x, y - 5, x + 1, y - 4, kc);
      g.rect(x, y - 2, x + 1, y - 1, i === 11 ? IROND : BEIGE);
      g.set(x, y - 5, lite(kc));
      g.set(x, y - 2, lite(BEIGE));
    });
    const [hx, hy] = seg[0];
    g.box(hx - 6, hy - 6, hx - 1, hy + 1, CASE);
    g.tube([[hx - 4, hy - 6], [hx - 6, hy - 10], [hx - 3, hy - 12], [hx - 6, hy - 14]], 0.6, 0.6, CABLE);
    g.tube([[hx - 2, hy - 6], [hx, hy - 10], [hx + 3, hy - 12], [hx + 1, hy - 15]], 0.6, 0.6, CABLE);
    if (!R) {
      g.pts([[hx - 5, hy - 4], [hx - 3, hy - 4]], LEDG);
      g.row(hy - 1, hx - 5, hx - 3, KD);
      g.limb([[hx - 6, hy], [hx - 8, hy + 2]], STEEL, 2);
      g.limb([[hx - 2, hy + 1], [hx - 3, hy + 3]], STEEL, 2);
    } else {
      g.rect(hx - 5, hy - 5, hx - 4, hy - 4, RED);
      g.rect(hx - 3, hy - 5, hx - 2, hy - 4, RED);
      g.rect(hx - 5, hy - 2, hx - 2, hy + 1, MOUTH);
      g.teeth(hx - 5, hx - 2, hy - 2, 1, BONE, 1);
      g.limb([[hx - 6, hy], [hx - 10, hy + 1], [hx - 10, hy + 5]], STEEL, 2);
      g.limb([[hx - 1, hy + 1], [hx + 1, hy + 4], [hx - 3, hy + 6]], STEEL, 2);
    }
  });

  E('electronics-printer-beast', 'printer beast large long line printer on four legs with a tongue of fanfold paper pin teeth beige office machine monster', (g, R) => {
    const GB = hex('#9ab894');
    const paper = (pts, r) => {
      const p = g.tube(pts, r, r, PAPER, hex('#a39c88'));
      g.rings(p, Math.ceil(r), 3, GB);
    };
    for (const x of [11, 19, 30, 37]) g.limb([[x, 18], [x - 2, 21], [x - 1, 24]], IRON, 3);
    g.rect(35, 1, 44, 5, PAPER);
    for (let y = 2; y <= 5; y += 2) g.row(y, 35, 44, hex('#a39c88'));
    g.line(36, 5, 33, 8, PAPER);
    g.box(8, 8, 40, 18, BEIGE);
    g.rect(9, 15, 39, 15, dark(BEIGE));
    g.pts([[34, 12], [36, 12], [38, 12]], IRON);
    g.set(32, 12, LEDG);
    if (!R) {
      g.box(8, 5, 32, 9, CASE);
      g.rect(10, 11, 24, 13, MOUTH);
      g.teeth(10, 24, 11, 1, STEEL, 2);
      g.pts([[27, 7], [29, 7]], AMBER);
      g.poly([[11, 13], [20, 13], [19, 21], [10, 21]], PAPER);
      for (let y = 15; y <= 21; y += 2) g.row(y, 11, 19, GB);
      g.col(20, 14, 20, hex('#a39c88'));
    } else {
      g.poly([[8, 9], [32, 9], [31, 5], [6, -3], [4, 1]], CASE);
      g.line(7, -2, 30, 6, lite(CASE));
      g.pts([[25, 3], [27, 4]], RED);
      g.rect(9, 9, 27, 14, MOUTH);
      g.teeth(9, 27, 14, -1, STEEL, 2, 2);
      for (let x = 8; x <= 26; x += 3) g.line(x, 8, x - 1, 5 - (26 - x) / 4, STEEL);
      g.rect(20, 10, 23, 12, IROND);
      g.set(21, 11, RED);
      paper([[14, 13], [7, 18], [-1, 16], [-7, 8], [-4, 1], [-9, -3]], 2.4);
      g.pts([[-10, -5], [-8, -5]], K);
    }
  });

  E('electronics-console-technician', 'console technician large long man grown into his chair and control desk cables from his skull arms become wires operator fused with the machine', (g, R) => {
    const COAT = hex('#b4b0a0'),
      SKN = hex('#a8a898'),
      TR = hex('#44434f');
    // the chair
    g.rect(34, 9, 36, 25, IROND);
    g.rect(22, 24, 36, 26, IRON);
    g.rect(29, 27, 30, 30, STEEL);
    g.row(31, 23, 36, IROND);
    g.pts([[23, 32], [29, 32], [36, 32]], RUBBER);
    // the man, seen from his left
    g.rect(18, 20, 30, 23, TR);
    g.rect(24, 12, 32, 23, COAT);
    g.col(24, 12, 23, lite(COAT));
    g.col(32, 13, 23, dark(COAT));
    g.rect(27, 10, 29, 11, dark(SKN));
    const hy = R ? -2 : 0;
    g.oval(24, 2 + hy, 32, 10 + hy, SKN);
    g.set(23, 6 + hy, SKN);
    g.rect(29, 1 + hy, 32, 4 + hy, STEEL);
    g.pts([[30, 2 + hy], [32, 3 + hy]], IROND);
    for (const [i, x] of [[0, 30], [1, 32], [2, 31]]) g.tube([[x, 1 + hy], [26 - i * 3, -6 - i * 2 + hy / 2], [14 - i * 2, -3 - i], [8 + i * 4, 9]], 0.8, 0.8, i === 1 ? hex('#5a2e2e') : CABLE);
    // the desk
    g.poly([[0, 14], [14, 9], [18, 9], [18, 32], [0, 32]], CASE);
    g.line(0, 14, 14, 9, lite(CASE));
    g.col(0, 14, 32, lite(CASE));
    g.rect(2, 20, 16, 20, dark(CASE));
    g.rect(3, 12, 11, 18, IROND);
    g.rect(4, 13, 10, 17, SCR);
    for (let x = 3; x <= 15; x += 3) {
      g.col(x, 22, 23, STEEL);
      g.set(x, 25, x % 2 ? AMBER : LEDG);
    }
    g.frame(4, 27, 14, 30, dark(CASE));
    // his arms run into it
    g.tube([[25, 14], [20, 17], [17, 16]], 1.5, 1.2, COAT);
    g.tube([[17, 16], [14, 15], [12, 12]], 1, 0.7, SKN);
    g.tube([[20, 22], [16, 25], [12, 24]], 1.2, 0.8, TR);
    if (!R) {
      g.row(6, 24, 26, vd(SKN));
      g.row(9, 24, 26, vd(SKN));
      g.row(15, 5, 9, PHOS);
      g.set(7, 14, PHOS);
    } else {
      g.rect(24, 3, 26, 4, PHOS);
      g.set(25, 4, C.white);
      g.rect(23, 6, 26, 9, MOUTH);
      g.teeth(23, 26, 6, 1, BONE, 2);
      g.rect(5, 13, 6, 14, PHL);
      g.rect(8, 13, 9, 14, PHL);
      g.rect(5, 16, 9, 17, PHL);
      g.pts([[6, 16], [8, 16]], K);
      for (const [y, ex, ey] of [[23, -9, 17], [28, -11, 28]]) {
        g.tube([[1, y], [-4, y + 2], [ex, ey]], 1, 1, CABLE);
        g.rect(ex - 2, ey - 1, ex, ey + 1, SKN);
        g.claws(ex - 2, ey, 3, [-1, 0.2], 3, SKN);
      }
    }
  });

  E('electronics-tape-worm', 'tape worm large long worm of brown magnetic tape crawling out of a steel reel blind round mouth of reading heads loops of tape monster', (g, R) => {
    const TL = hex('#7a5a44');
    g.oval(34, 1, 48, 15, STEEL);
    g.oval(36, 3, 46, 13, TAPE);
    g.oval(39, 6, 43, 10, lite(STEEL));
    g.pts([[41, 8], [41, 4], [38, 10], [44, 10]], K);
    g.row(16, 36, 46, IROND);
    const path = R ? [[37, 13], [29, 11], [21, 14], [14, 10], [11, 2], [6, -4]] : [[37, 13], [29, 11], [21, 14], [12, 11], [5, 13]];
    if (R) {
      g.tube([[24, 12], [20, 3], [26, -2], [30, 4]], 0.7, 0.7, TAPE);
      g.tube([[14, 9], [18, 0], [13, -6], [16, -10]], 0.7, 0.7, TAPE);
      g.tube([[30, 11], [33, 5], [30, 1]], 0.7, 0.7, TAPE);
    } else g.tube([[26, 12], [23, 6], [28, 5], [29, 10]], 0.7, 0.7, TAPE);
    const p = g.tube(path, 2.8, 2.4, TAPE, hex('#2c1e16'));
    for (let i = 1; i < p.length - 1; i++) if (i % 5) g.over(Math.round(p[i][0]), Math.round(p[i][1] - 1), TL);
    g.rings(p, 3, 5, hex('#2c1e16'));
    if (!R) {
      g.rect(2, 12, 3, 14, MOUTH);
      g.pts([[2, 11], [2, 15]], STEEL);
    } else {
      g.oval(1, -9, 8, -2, TAPE);
      g.oval(2, -8, 7, -3, MOUTH);
      ring(g, 4.5, -5.5, 2.6, 2.6, 8, lite(STEEL));
      g.set(4, -6, RED);
    }
  });

  /* ================= DOG- TO PERSON-SIZED ================= */
  E('electronics-reel-eyes', 'reel eyes tape drive cabinet with two tape reels for eyes walks on thin legs ribbons of tape for arms blue grey computer monster', (g0, R) => {
    const CB = hex('#5f6a78');
    const g = R ? g0.at(0, -5) : g0;
    if (!R) {
      g.limb([[5, 27], [4, 30], [5, 32]], IRON, 2);
      g.limb([[12, 27], [13, 30], [12, 32]], IRON, 2);
      g.row(33, 3, 7, RUBBER);
      g.row(33, 11, 15, RUBBER);
    } else {
      g.limb([[5, 27], [1, 32], [4, 37]], IRON, 2);
      g.limb([[12, 27], [17, 32], [14, 37]], IRON, 2);
      g.row(38, 2, 6, RUBBER);
      g.row(38, 13, 17, RUBBER);
      g.tube([[4, 16], [-3, 18], [-6, 12], [-10, 15]], 1.2, 0.8, TAPE);
      g.tube([[13, 16], [20, 19], [23, 13], [27, 17]], 1.2, 0.8, TAPE);
      g.tube([[8, 18], [6, 24], [1, 26], [-3, 31]], 1, 0.7, TAPE);
    }
    g.box(0, 0, 17, 26, CB);
    g.rect(1, 1, 16, 14, IROND);
    g.oval(1, 1, 8, 8, STEEL);
    g.oval(9, 1, 16, 8, STEEL);
    g.line(3, 8, 8, 12, TAPE);
    g.line(14, 8, 9, 12, TAPE);
    g.rect(7, 11, 10, 13, lite(STEEL));
    g.rect(2, 16, 15, 16, dark(CB));
    g.pts([[3, 18], [5, 18], [7, 18]], BEIGE);
    g.set(14, 18, R ? RED : AMBER);
    if (!R) {
      g.oval(3, 3, 6, 6, TAPE);
      g.oval(11, 3, 14, 6, TAPE);
      g.pts([[4, 4], [12, 4]], K);
      for (let y = 21; y <= 24; y += 2) g.row(y, 4, 13, dark(CB));
    } else {
      g.oval(2, 2, 7, 7, EYE);
      g.oval(10, 2, 15, 7, EYE);
      g.rect(3, 4, 4, 5, RED);
      g.rect(11, 4, 12, 5, RED);
      g.pts([[3, 4], [11, 4]], K);
      g.rect(3, 19, 14, 24, MOUTH);
      g.teeth(3, 14, 19, 1, BEIGE, 2, 2);
      g.teeth(4, 14, 24, -1, BEIGE, 2, 1);
    }
  });

  E('electronics-valve-cluster', 'valve cluster of glowing vacuum tube heads on a metal chassis little faces in the glass amber glow radio valves on legs monster', (g0, R) => {
    const g = R ? g0.at(0, -3) : g0,
      GL = R ? hex('#d9a850') : hex('#56666c'),
      GD = R ? hex('#b0702c') : hex('#3c4a50');
    for (const x of [3, 9, 16, 22]) {
      const d = x < 12 ? -1 : 1;
      if (!R) g.limb([[x, 21], [x + d, 24]], IRON, 2);
      else g.limb([[x, 21], [x + d * 3, 24], [x + d * 2, 28]], IRON, 2);
    }
    for (const [x, y, w] of [[1, 8, 4], [7, 2, 5], [14, 6, 4], [20, 10, 4]]) {
      const lean = R ? Math.round((x - 11) / 5) : 0,
        v = g.at(lean, R && w === 5 ? -3 : 0);
      g.rect(x, 16, x + w - 1, 17, BRASS);
      v.rect(x, y + 1, x + w - 1, 15, GL);
      v.row(y, x + 1, x + w - 2, GL);
      v.col(x, y + 2, 14, lite(GL));
      v.col(x + w - 1, y + 2, 15, GD);
      v.set(x + 1, y - 1, GD);
      if (!R) {
        v.col(x + 1 + (w > 4 ? 1 : 0), y + 5, 14, hex('#8a8a8a'));
        v.set(x + 1 + (w > 4 ? 1 : 0), y + 4, AMBER);
      } else {
        v.set(x + 1, y + 3, K);
        v.set(x + w - 2, y + 3, K);
        v.rect(x + 1, y + 5, x + w - 2, y + 7, K);
        v.set(x + 1, y + 5, PHL);
        v.col(x + 1, y + 9, 14, hex('#f0dc9a'));
      }
    }
    g.box(0, 18, 25, 21, IRON);
    g.pts([[2, 19], [23, 19]], STEEL);
    g.pts([[10, 20], [15, 20]], R ? RED : IROND);
  });

  E('electronics-scope-ghost', 'oscilloscope ghost green wave that became a face rising out of the round screen phosphor trace spectre floats laboratory instrument', (g, R) => {
    const wave = (pts, r) => g.tube(pts, r, r * 0.7, PHOS, hex('#3f7a52'));
    g.box(0, 19, 16, 29, CASE);
    g.rect(1, 30, 3, 30, RUBBER);
    g.rect(13, 30, 15, 30, RUBBER);
    g.oval(1, 20, 10, 28, IROND);
    g.oval(2, 21, 9, 27, R ? PHOS : SCR);
    g.pts([[12, 21], [14, 21], [12, 24], [14, 24]], BEIGE);
    g.set(13, 27, R ? RED : LEDG);
    if (!R) {
      wave([[6, 23], [8, 18], [5, 14], [7, 10]], 1.3);
      g.oval(3, 2, 11, 10, PHOS);
      g.dither(3, 7, 11, 10, hex('#3f7a52'));
      g.row(3, 5, 9, PHL);
      g.rect(5, 5, 6, 6, SCR);
      g.rect(9, 5, 10, 6, SCR);
      g.pts([[5, 8], [6, 9], [7, 8], [8, 9], [9, 8]], SCR);
      g.pts([[3, 23], [4, 24], [5, 23], [7, 25], [8, 24]], PHOS);
    } else {
      wave([[6, 23], [9, 17], [4, 12], [7, 6]], 1.8);
      wave([[4, 8], [-2, 4], [-6, 10], [-10, 5], [-13, 9]], 1.1);
      wave([[11, 8], [17, 4], [21, 10], [25, 5], [28, 9]], 1.1);
      g.claws(-13, 9, 3, [-0.6, 1], 3, PHL);
      g.claws(28, 9, 3, [0.6, 1], 3, PHL);
      g.oval(0, -9, 15, 6, PHOS);
      g.row(-8, 4, 10, PHL);
      g.col(1, -4, 1, PHL);
      g.rect(3, -5, 5, -2, SCR);
      g.rect(10, -5, 12, -2, SCR);
      g.pts([[4, -4], [11, -4]], C.white);
      g.poly([[3, 1], [5, 3], [7, 0], [9, 3], [11, 0], [13, 2], [11, 5], [9, 4], [7, 5], [5, 4]], SCR);
      g.pts([[5, 1], [9, 1], [7, 4], [11, 4]], PHL);
      g.pts([[-3, -6], [18, -8], [20, 0]], PHL);
    }
  });

  E('electronics-dish-flower', 'dish flower satellite dish on a stalk of cables that turns to follow you circuit board leaves eye in the middle tracking plant monster', (g, R) => {
    const D = hex('#bdbbae');
    g.box(4, 31, 15, 36, IRON);
    g.pts([[6, 33], [13, 33]], STEEL);
    const st = R ? [[9, 31], [12, 25], [7, 19], [10, 13]] : [[9, 31], [11, 25], [8, 19], [11, 13], [9, 9]];
    g.tube(st, 1.6, 1.3, CABLE);
    const leaf = (x, y, dx, dy) => {
      g.poly([[x, y], [x + dx, y + dy - 2], [x + dx * 1.6, y + dy], [x + dx * 0.6, y + dy + 2]], PCB);
      g.line(x, y, x + dx * 1.3, y + dy, hex('#b8963a'));
    };
    if (!R) {
      leaf(10, 25, -6, 1);
      leaf(9, 20, 5, 2);
      g.oval(1, 2, 18, 10, D);
      g.oval(3, 3, 16, 8, dark(D));
      g.row(9, 5, 14, hex('#8a887c'));
      g.line(9, 5, 5, -2, STEEL);
      g.line(10, 5, 6, -2, IRON);
      g.rect(4, -4, 6, -2, IROND);
    } else {
      leaf(11, 26, -7, -4);
      leaf(8, 20, 7, -5);
      g.claws(0, 21, 3, [-0.8, -1], 3, PCB);
      g.claws(19, 14, 3, [0.8, -1], 3, PCB);
      g.oval(-2, -8, 21, 14, D);
      g.oval(0, -6, 19, 12, dark(D));
      g.oval(1, -5, 18, 11, D);
      g.oval(4, -2, 15, 8, hex('#8a887c'));
      g.oval(5, -1, 14, 7, MOUTH);
      ring(g, 9.5, 3, 4, 3.5, 10, BONE);
      g.line(-1, -4, 8, 2, STEEL);
      g.line(20, -4, 11, 2, STEEL);
      g.line(9, 13, 9, 5, STEEL);
      g.rect(8, 1, 11, 4, IROND);
      g.rect(9, 2, 10, 3, RED);
      g.set(9, 2, YEL);
    }
  });

  E('electronics-fan-lamprey', 'fan lamprey ribbed air duct worm with a cooling fan for a mouth blades for teeth ventilation hose rearing server room monster', (g, R) => {
    const AL = hex('#9a9ca4');
    const path = R ? [[25, 28], [17, 29], [9, 25], [15, 15], [9, 5]] : [[25, 28], [17, 29], [10, 26], [14, 19], [10, 13]];
    const p = g.tube(path, 3.6, 3.6, AL, IRON);
    g.rings(p, 4, 3, IRON);
    const [hx, hy] = R ? [5, 0] : [8, 9];
    g.oval(hx - 7, hy - 7, hx + 6, hy + 6, IRON);
    g.oval(hx - 6, hy - 6, hx + 5, hy + 5, R ? MOUTH : NIGHT);
    if (!R) {
      for (const [dx, dy] of [[-4, -3], [3, -4], [4, 3], [-3, 4]]) {
        g.line(hx - 0.5, hy - 0.5, hx - 0.5 + dx, hy - 0.5 + dy, STEEL);
        g.line(hx - 0.5, hy + 0.5, hx - 0.5 + dx, hy + 0.5 + dy, IRON);
      }
      g.rect(hx - 1, hy - 1, hx, hy, lite(STEEL));
      for (let y = hy - 5; y <= hy + 4; y += 3) g.row(y, hx - 5, hx + 4, IRON);
    } else {
      ring(g, hx - 0.5, hy - 0.5, 5, 5, 14, BONE);
      ring(g, hx - 0.5, hy - 0.5, 4.2, 4.2, 14, BONE);
      ring(g, hx - 0.5, hy - 0.5, 2.6, 2.6, 7, lite(STEEL), 0.4);
      g.rect(hx - 1, hy - 1, hx, hy, RED);
      g.pts([[hx - 10, hy - 3], [hx - 9, hy + 5], [hx - 11, hy + 1], [hx + 9, hy - 6]], hex('#77747a'));
    }
  });

  E('electronics-android-unfinished', 'unfinished android robot man with half its face on steel skull red lens eye bare frame skin sheets hanging artificial person', (g, R) => {
    const SK = hex('#c9b59a'),
      FR = hex('#6a6c78');
    fig(g, {
      skin: SK,
      top: FR,
      sleeve: SK,
      legs: FR,
      shoe: IROND,
      hand: STEEL,
      arms: R ? { l: [-4, 16], r: 'down' } : 'down',
      body: (b, yT, yL, yF) => {
        b.rect(5, yT, 7, yL - 1, SK);
        b.rect(4, yL, 6, yF - 2, SK);
        b.pts([[8, 14], [9, 16], [8, 18], [9, 20]], IROND);
        b.row(yL, 4, 11, IROND);
        if (R) {
          b.rect(7, 14, 10, 20, K);
          b.pts([[8, 15], [9, 17]], RED);
          b.tube([[8, 19], [7, 24], [9, 27]], 0.7, 0.7, hex('#5a2e2e'));
          b.tube([[9, 18], [11, 23], [10, 29]], 0.7, 0.7, CABLE);
        }
      },
      face: (h) => {
        h.rect(8, 3, 11, 10, FR);
        h.row(11, 8, 9, FR);
        h.col(8, 3, 11, IROND);
        h.rect(9, 5, 10, 6, K);
        h.set(R ? 9 : 10, 6, RED);
        h.rect(9, 9, 10, 10, K);
        h.pts([[9, 9], [10, 10]], BONE);
        h.set(6, 6, K);
        h.row(9, 6, 7, vd(SK));
        if (R) {
          h.rect(4, 3, 7, 6, FR);
          h.rect(5, 5, 6, 6, K);
          h.set(6, 6, RED);
          h.rect(5, 8, 10, 12, K);
          h.teeth(5, 10, 8, 1, BONE, 1);
          h.teeth(5, 10, 12, -1, BONE, 2);
          h.rect(3, 7, 4, 13, SK);
          h.pts([[3, 14], [4, 15], [2, 10]], SK);
        }
      },
    });
    g.row(2, 5, 7, hex('#5a4630'));
    g.row(1, 5, 6, hex('#5a4630'));
  });

  E('electronics-magnet-ball', 'magnet thing rolling ball of nails scissors screws and razor blades stuck to a magnet with one eye in the middle floats when angry', (g0, R) => {
    const g = R ? g0.at(0, -4) : g0;
    if (R) g0.shadow(3, 13, 19);
    const r = rnd(4);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283 + 0.2,
        len = 2 + Math.floor(r() * 3) + (R ? 3 : 0),
        col = i % 3 ? STEEL : lite(STEEL);
      g.line(8 + Math.cos(a) * 4, 9 + Math.sin(a) * 4, 8 + Math.cos(a) * (4.5 + len), 9 + Math.sin(a) * (4.5 + len), col);
      if (i % 4 === 0) g.line(8.6 + Math.cos(a) * 4, 9 + Math.sin(a) * 4, 8.6 + Math.cos(a) * (4 + len), 9 + Math.sin(a) * (4 + len), IRON);
    }
    if (!R) {
      g.limb([[9, 6], [2, -1]], lite(STEEL), 2);
      g.limb([[10, 6], [4, -2]], STEEL, 2);
    } else {
      g.limb([[9, 6], [-2, 1]], lite(STEEL), 2);
      g.limb([[10, 6], [5, -6]], STEEL, 2);
    }
    g.oval(13, 11, 16, 15, hex('#8a3a34'));
    g.oval(10, 13, 14, 17, hex('#8a3a34'));
    g.set(14, 13, K);
    g.set(12, 15, K);
    g.oval(3, 4, 13, 14, IROND);
    g.pts([[4, 11], [11, 5], [6, 13]], BRASS);
    g.row(4, 6, 10, hex('#8a3a34'));
    if (!R) {
      g.oval(6, 7, 10, 11, EYE);
      g.rect(6, 7, 10, 8, IROND);
      g.rect(8, 9, 9, 10, K);
    } else {
      g.oval(5, 6, 11, 12, EYE);
      g.rect(7, 8, 9, 10, RED);
      g.set(8, 9, K);
      g.pts([[5, 9], [11, 11]], hex('#b06a60'));
    }
  });

  E('electronics-wireless-jaw', 'wireless set that answers back old wooden valve radio with a speaker for a jaw teeth dial eye aerial wire talking radio monster', (g, R) => {
    const W = C.wood,
      CL = hex('#8a7a52');
    if (R) {
      g.limb([[4, 19], [2, 21], [3, 23]], C.woodDark, 2);
      g.limb([[11, 19], [13, 21], [12, 23]], C.woodDark, 2);
      g.tube([[12, 0], [17, -6], [14, -11], [19, -15]], 0.6, 0.6, COPPER);
    } else g.tube([[12, 1], [16, 3], [17, 12], [19, 19]], 0.6, 0.6, COPPER);
    g.oval(1, 0, 14, 13, W);
    g.rect(1, 7, 14, 19, W);
    g.col(1, 6, 19, lite(W));
    g.rect(0, R ? 19 : 19, 15, 20, C.woodDark);
    g.pts([[3, 17], [12, 17]], BRASS);
    if (!R) {
      g.oval(3, 2, 12, 10, CL);
      for (let x = 4; x <= 11; x += 2) g.col(x, 3, 9, dark(CL));
      g.rect(5, 13, 10, 15, hex('#8a6a34'));
      g.col(8, 13, 15, K);
    } else {
      g.oval(2, 1, 13, 11, MOUTH);
      g.teeth(4, 11, 2, 1, BONE, 2, 2);
      g.teeth(3, 12, 10, -1, BONE, 2, 2);
      g.tube([[8, 8], [5, 13], [0, 14], [-3, 11]], 1.4, 1, TONGUE);
      g.rect(5, 13, 10, 16, hex('#e9c45a'));
      g.rect(7, 13, 8, 16, K);
      g.set(7, 14, RED);
      g.line(2, 1, 4, -1, C.woodDark);
      for (const [x, y] of [[-5, 2], [-6, 5], [-5, 8], [-9, 0], [-10, 5], [-9, 10]]) g.set(x, y, PALE);
    }
  });

  E('electronics-lab-monkey-wired', 'laboratory monkey with a metal skull cap and wires in its head test animal electrodes dragging a box glowing eyes screaming ape', (g, R) => {
    const F = hex('#7a6a54'),
      FC = hex('#c9a08a'),
      h = R ? g.at(0, -4) : g;
    g.box(18, 11, 23, 17, CASE);
    g.set(20, 13, R ? RED : AMBER);
    g.tube([[5, R ? -8 : -4], [11, -9], [19, -3], [20, 10]], 0.6, 0.6, hex('#5a2e2e'));
    g.tube([[10, R ? -8 : -4], [16, -6], [22, 2], [21, 10]], 0.6, 0.6, CABLE);
    g.tube(R ? [[12, 12], [16, 9], [15, 4]] : [[12, 15], [16, 16], [17, 12], [15, 10]], 0.8, 0.8, F);
    if (!R) {
      g.oval(4, 7, 13, 17, F);
      g.rect(3, 16, 6, 17, dark(FC));
      g.rect(10, 16, 13, 17, dark(FC));
      g.limb([[5, 9], [3, 13], [5, 15]], F, 2);
      g.limb([[12, 9], [13, 13], [11, 15]], F, 2);
      g.oval(6, 10, 11, 16, hex('#8f7f66'));
    } else {
      g.oval(4, 4, 13, 14, F);
      g.oval(6, 7, 11, 13, hex('#8f7f66'));
      g.limb([[6, 13], [4, 15], [5, 17]], F, 2);
      g.limb([[11, 13], [13, 15], [12, 17]], F, 2);
      g.rect(3, 17, 6, 17, dark(FC));
      g.rect(11, 17, 14, 17, dark(FC));
      g.limb([[5, 6], [0, 3], [1, -3]], F, 2);
      g.limb([[12, 6], [17, 3], [16, -3]], F, 2);
      g.claws(1, -4, 3, [0, -1], 2, FC);
      g.claws(16, -4, 3, [0, -1], 2, FC);
    }
    h.oval(3, -1, 12, 8, F);
    h.pts([[2, 3], [13, 3]], FC);
    h.oval(5, 2, 10, 8, FC);
    h.rect(4, -2, 11, 0, STEEL);
    h.row(-2, 4, 11, lite(STEEL));
    h.pts([[5, -3], [8, -3], [10, -3]], BRASS);
    if (!R) {
      h.pts([[6, 4], [9, 4]], K);
      h.row(7, 7, 8, vd(FC));
    } else {
      h.rect(5, 3, 6, 4, PHOS);
      h.rect(9, 3, 10, 4, PHOS);
      h.rect(6, 5, 9, 8, MOUTH);
      h.pts([[6, 5], [9, 5], [6, 8], [9, 8]], BONE);
      h.pts([[3, -5], [12, -5], [7, -6]], YEL);
    }
  });

  E('electronics-clean-suit-empty', 'clean suit worker white coverall hood and dark visor with nothing in the suit empty laboratory overall opens on darkness limp sleeves', (g, R) => {
    const W = hex('#c8c8c0'),
      GLV = hex('#7f9ab0');
    const zip = (b) => {
      b.col(7, 13, 21, dark(W));
      b.row(17, 5, 10, dark(W));
    };
    if (!R) {
      fig(g, {
        skin: W,
        top: W,
        legs: W,
        shoe: GLV,
        hand: GLV,
        body: zip,
        face: (h) => {
          h.row(2, 5, 10, W);
          h.col(3, 4, 9, W);
          h.col(12, 4, 9, dark(W));
          h.rect(5, 5, 10, 8, NIGHT);
          h.pts([[6, 5], [7, 5], [6, 6]], GLASS);
        },
      });
    } else {
      g.tube([[3, 14], [-2, 11], [-4, 4], [-1, -1]], 1.7, 1.5, W);
      g.rect(-3, -4, 0, -2, GLV);
      g.pts([[-3, -1], [0, -5], [1, -3]], GLV);
      g.tube([[12, 14], [17, 12], [20, 17], [19, 23]], 1.7, 1.5, W);
      g.rect(18, 24, 20, 26, GLV);
      g.pts([[18, 27], [20, 27]], GLV);
      fig(g, { skin: W, top: W, legs: W, shoe: GLV, head: false, neck: false, arms: 'none' });
      g.poly([[6, 12], [9, 12], [11, 20], [8, 24], [5, 20]], K);
      for (let y = 13; y <= 21; y += 2) {
        g.set(5 + (y > 19 ? 1 : 0), y, STEEL);
        g.set(10 + (y > 17 ? 1 : 0) - (y > 21 ? 2 : 0), y, STEEL);
      }
      g.oval(6, 1, 16, 12, W);
      g.col(6, 5, 9, lite(W));
      g.rect(9, 5, 14, 9, K);
      g.row(12, 8, 12, dark(W));
      g.pts([[7, 9], [8, 6], [4, 8]], ASHEN);
    }
  });

  E('electronics-screen-arms', 'screen lying on its back with long pale arms reaching out of the glass computer monitor on the floor hands face under the screen', (g, R) => {
    const AR = hex('#b9dcb4'),
      AD = hex('#6f9e7c');
    g.box(0, 13, 23, 23, BEIGE);
    for (let y = 16; y <= 20; y += 2) g.row(y, 14, 21, dark(BEIGE));
    g.set(3, 20, R ? RED : LEDG);
    g.oval(1, 8, 22, 16, CASE);
    g.oval(3, 9, 20, 15, R ? PHOS : hex('#2f4a3c'));
    if (!R) {
      g.pts([[10, 12], [14, 12]], PHOS);
      g.row(9, 5, 9, AR);
      g.pts([[5, 8], [7, 8], [9, 8], [5, 10], [7, 10], [9, 10]], AR);
    } else {
      g.oval(9, 6, 16, 13, AR);
      g.rect(10, 8, 11, 9, K);
      g.rect(14, 8, 15, 9, K);
      g.rect(11, 11, 14, 12, K);
      g.limb([[6, 12], [3, 2], [-4, -3]], AR, 2, AD);
      g.claws(-5, -4, 4, [-1, -0.6], 4, AR);
      g.limb([[11, 6], [10, -4], [14, -11]], AR, 2, AD);
      g.claws(14, -12, 4, [0.2, -1], 4, AR);
      g.limb([[18, 12], [23, 2], [29, 5]], AR, 2, AD);
      g.claws(30, 6, 4, [1, 0.5], 4, AR);
    }
  });

  /* ================= VERMIN ================= */
  E('electronics-solder-spiders', 'solder spiders small swarm of silver blobs of molten tin on wire legs hot feet smoke vermin spider', (g, R) => {
    const S = lite(STEEL),
      sp = (cx, cy, s, yf, lift) => {
        g.spiderLegs(cx, cy, s, yf, hex('#6a6c78'), { n: 3, lift, step: 3 });
        g.oval(cx - s - 1, cy - s - 1, cx + s + 1, cy + s, S);
        g.pts([[cx, cy - s - 2], [cx + 1, cy - s - 3]], S);
        g.row(cy + s, cx - s, cx + s, STEEL);
        g.set(cx - s, cy - s, C.white);
        g.set(cx - 1, cy, RED);
        g.set(cx + 1, cy, RED);
      };
    if (!R) {
      sp(8, 6, 2, 11);
      sp(24, 8, 1, 11);
    } else {
      sp(8, 4, 2, 11, 2);
      sp(25, 7, 1, 11, 1);
      sp(17, -2, 1, 2);
      for (const [x, y] of [[0, 11], [14, 11], [17, 11], [27, 11]]) g.set(x, y, AMBER);
      g.pts([[7, -1], [8, -3], [6, -5]], hex('#77747a'));
    }
  });

  E('electronics-feral-mice', 'feral computer mice swarm of beige office mice gone wild cable tails teeth underneath red eye vermin pack', (g, R) => {
    const m = (x, y, up, tail) => {
      g.tube(tail, 0.6, 0.6, CABLE);
      if (!up) {
        g.oval(x, y, x + 8, y + 5, BEIGE);
        g.rect(x, y + 3, x + 8, y + 5, BEIGE);
        g.row(y + 5, x, x + 8, dark(BEIGE));
        g.col(x + 3, y + 1, y + 2, dark(BEIGE));
        g.row(y + 3, x, x + 3, dark(BEIGE));
        g.set(x + 1, y + 2, RED);
      } else {
        g.oval(x, y - 4, x + 6, y + 5, BEIGE);
        g.oval(x, y - 2, x + 4, y + 4, dark(BEIGE));
        g.oval(x, y - 1, x + 3, y + 2, MOUTH);
        g.pts([[x, y - 1], [x + 2, y - 1], [x + 1, y + 2], [x + 3, y + 2]], BONE);
        g.set(x + 3, y - 3, RED);
        g.set(x + 1, y - 3, RED);
      }
    };
    if (!R) {
      m(0, 5, false, [[8, 8], [12, 10], [14, 6]]);
      m(14, 0, false, [[22, 3], [26, 5], [28, 1]]);
      m(19, 5, false, [[27, 8], [31, 10], [33, 7]]);
    } else {
      m(0, 5, true, [[6, 8], [11, 6], [9, 0], [13, -4]]);
      m(12, 3, true, [[18, 6], [22, 2], [20, -3]]);
      m(22, 5, false, [[30, 8], [34, 4], [32, -1]]);
    }
  });

  E('electronics-circuit-beetle', 'circuit board beetle small green printed circuit bug with chips on its back pin legs gold traces wing cases open red glow vermin', (g0, R) => {
    const g = R ? g0.at(0, -1) : g0,
      GD = hex('#b8963a');
    for (const x of [6, 9, 12]) g.limb([[x, 8], [x - 1, 10], [x - 2, R ? 12 : 11]], STEEL, 2);
    if (!R) {
      g.oval(3, 2, 15, 9, PCB);
      g.line(5, 4, 9, 3, GD);
      g.line(9, 3, 13, 5, GD);
      g.row(8, 6, 12, GD);
      g.rect(7, 4, 10, 6, IROND);
      g.pts([[7, 7], [9, 7], [12, 6]], STEEL);
      g.col(9, 2, 3, dark(PCB));
    } else {
      g.oval(4, 4, 14, 9, hex('#7a3030'));
      g.pts([[7, 6], [10, 7], [12, 5]], RED);
      g.set(9, 6, YEL);
      g.poly([[5, 4], [9, 4], [5, -5], [1, -3]], PCB);
      g.line(7, 3, 4, -3, GD);
      g.poly([[10, 4], [14, 4], [19, -3], [15, -5]], PCB);
      g.line(12, 3, 16, -3, GD);
      g.rect(15, -2, 16, -1, IROND);
    }
    g.rect(0, 4, 3, 8, IROND);
    g.set(1, 5, R ? RED : LEDG);
    g.line(1, 3, -2, 0, COPPER);
    g.line(3, 3, 3, -1, COPPER);
    if (!R) g.pts([[-1, 6], [-1, 8]], STEEL);
    else {
      g.limb([[0, 6], [-3, 4]], STEEL, 2);
      g.limb([[0, 8], [-3, 10]], STEEL, 2);
    }
  });

  E('electronics-battery-slug', 'leaking battery slug small crawling dry cell with a slimy foot eye stalks acid crust corrosion trail vermin snail', (g, R) => {
    const SL = hex('#9db8a8'),
      SD = hex('#6f8a7c'),
      AC = hex('#c9cf7a');
    g.row(9, 0, 22, SD);
    g.pts([[20, 8], [23, 9], [25, 9]], SL);
    g.rect(5, 2, 16, 8, IROND);
    g.row(2, 5, 16, hex('#4b4b58'));
    g.rect(5, 2, 8, 8, COPPER);
    g.col(5, 2, 8, lite(COPPER));
    g.rect(11, 4, 14, 6, AMBER);
    g.speckle(5, 2, 16, 8, hex('#c9d6d2'), 6, 2);
    if (!R) {
      g.oval(-1, 4, 5, 9, SL);
      g.line(0, 4, -1, 1, SL);
      g.line(3, 4, 4, 1, SL);
      g.pts([[-1, 0], [4, 0]], K);
      g.row(8, 0, 3, SD);
    } else {
      g.poly([[9, 2], [13, 2], [12, 0], [10, -1]], AC);
      g.drip(15, 9, 1, AC);
      g.pts([[10, -3], [12, -2]], AC);
      g.oval(-3, -3, 5, 9, SL);
      g.col(4, 0, 8, SD);
      g.line(-1, -3, -4, -8, SL);
      g.line(3, -3, 5, -8, SL);
      g.pts([[-4, -9], [5, -9]], RED);
      g.oval(-2, 1, 3, 6, MOUTH);
      g.teeth(-1, 2, 1, 1, BONE, 1);
      g.drip(0, 7, 2, AC);
    }
  });

  E('electronics-floppy-bat', 'floppy disk bat small black diskette with torn leathery wings hub hole for an eye slot mouth flying vermin floats', (g, R) => {
    const D = hex('#26252e'),
      WG = hex('#3a3846');
    g.shadow(1, 9, 17);
    for (const v of [g, g.flip(10)]) {
      if (!R) {
        v.poly([[0, 2], [-5, 0], [-6, 6], [-3, 5], [0, 8]], WG);
        v.line(0, 3, -5, 1, D);
      } else {
        v.poly([[0, 2], [-8, -6], [-14, -3], [-13, 4], [-9, 2], [-6, 7], [-3, 5], [0, 9]], WG);
        v.line(0, 3, -8, -5, D);
        v.line(0, 3, -13, -2, D);
        v.line(0, 4, -6, 6, D);
      }
    }
    g.rect(0, 0, 10, 10, D);
    g.col(0, 0, 10, hex('#3c3a48'));
    g.rect(1, 0, 6, 1, PAPER);
    g.set(9, 1, K);
    g.oval(3, 3, 7, 7, lite(STEEL));
    g.rect(4, 4, 6, 6, R ? RED : NIGHT);
    if (R) g.set(5, 5, YEL);
    if (!R) g.rect(4, 8, 6, 9, hex('#5a4a3a'));
    else {
      g.rect(2, 8, 8, 10, MOUTH);
      g.teeth(2, 8, 8, 1, BONE, 2);
      g.rect(3, 11, 7, 11, MOUTH);
      g.pts([[4, 11], [6, 11]], BONE);
    }
  });

  E('electronics-fuse-gremlin', 'fuse box gremlin small imp with a glass fuse for a body brass cap head copper wire limbs sparks blows the lights vermin goblin', (g, R) => {
    g.limb([[5, 13], [3, 15], [2, 16]], COPPER, 2);
    g.limb([[8, 13], [10, 15], [11, 16]], COPPER, 2);
    g.rect(4, 5, 9, 11, GLASSL);
    g.col(4, 5, 11, lite(GLASSL));
    g.col(9, 5, 11, GLASS);
    g.rect(4, 12, 9, 13, BRASS);
    g.line(6, 5, 7, 11, R ? YEL : IROND);
    if (R) g.pts([[6, 7], [7, 9]], C.white);
    g.rect(2, -1, 11, 4, BRASS);
    g.row(-1, 2, 11, lite(BRASS));
    g.pts([[1, -1], [0, -2], [0, -3], [12, -1], [13, -2], [13, -3]], BRASS);
    if (!R) {
      g.row(1, 4, 5, K);
      g.row(1, 8, 9, K);
      g.row(3, 5, 8, dark(BRASS));
      g.limb([[4, 6], [1, 9], [2, 12]], COPPER, 2);
      g.limb([[9, 6], [12, 9], [11, 12]], COPPER, 2);
    } else {
      g.rect(4, 0, 5, 1, SPARK);
      g.rect(8, 0, 9, 1, SPARK);
      g.rect(4, 3, 9, 4, MOUTH);
      g.teeth(4, 9, 3, 1, BONE, 1);
      g.limb([[4, 6], [0, 4], [-2, -2]], COPPER, 2);
      g.limb([[9, 6], [13, 4], [15, -2]], COPPER, 2);
      bolt(g, [[-2, -4], [3, -7], [9, -6], [15, -4]], SPARK, 2);
      g.pts([[-3, -5], [16, -5], [6, -9]], YEL);
    }
  });

  E('electronics-calculator-crab', 'calculator crab small pocket calculator scuttling on crab legs pincers number display for eyes keys on its back vermin', (g0, R) => {
    const g = R ? g0.at(0, -2) : g0,
      LCD = hex('#8a9a7a');
    g.spiderLegs(9.5, 9, 5, R ? 14 : 12, IRON, { n: 3, step: 2, w: 2 });
    for (const v of [g, g.flip(19)]) {
      if (!R) {
        v.limb([[4, 4], [0, 2], [-2, 5]], IRON, 2);
        v.pts([[-3, 6], [-1, 7], [-3, 7]], STEEL);
      } else {
        v.limb([[4, 4], [-1, 1], [-3, -4]], IRON, 2);
        v.limb([[-3, -4], [-6, -6], [-6, -9]], STEEL, 2);
        v.limb([[-3, -5], [-2, -8], [-4, -10]], STEEL, 2);
      }
    }
    g.box(4, 2, 15, 11, IROND);
    g.rect(5, 3, 14, 5, R ? hex('#3a1818') : LCD);
    if (!R) {
      g.row(4, 6, 7, K);
      g.row(4, 11, 12, K);
    } else {
      g.pts([[6, 3], [7, 4], [8, 4], [13, 3], [12, 4], [11, 4]], RED);
    }
    for (let y = 7; y <= 9; y += 2) for (let x = 5; x <= 13; x += 2) g.set(x, y, x === 13 && y === 7 ? RED : BEIGE);
  });
};
