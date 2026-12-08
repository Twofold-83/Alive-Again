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
};
