/* The apothecary's shop and its back room: what grew in the jars, what the simples turned into, and who never left the counter. */
module.exports = (kit, T) => {
  const { C, K, hex, mix, blend, dark, lite, rnd } = kit;
  const { P, maker, sub, curve, vd, each } = T;
  const out = {};
  const mk = maker(out, 'be-apothecary', 'Apothecary creatures', 'apothecary-');
  const GLASS = hex('#5d7f8c'),
    GLASSL = hex('#9ebcc2'),
    BOTG = hex('#4f7a5c'),
    BOTB = hex('#3a4f7a'),
    BOTA = hex('#8a5a2a'),
    SPIRIT = hex('#b8b070'),
    LEECH = hex('#2c2a30'),
    LEECHL = hex('#5a5a3a'),
    BRASS = hex('#a8883a'),
    COPPER = hex('#a8683a'),
    WOOD = C.wood,
    WOODD = C.woodDark,
    CORK = hex('#9a7a52'),
    LABEL = hex('#d2cbb4'),
    HERB = hex('#6f7a48'),
    HERBD = hex('#4a5234'),
    IRON = hex('#4a4a55'),
    STEEL = hex('#8b8e98'),
    QS = hex('#b9c0c8'),
    COAT = hex('#2e2a34');
  /** n points on an ellipse. */
  const ring = (g, cx, cy, rx, ry, n, col, a0 = 0) => {
    for (let i = 0; i < n; i++) g.set(Math.round(cx + Math.cos(a0 + (i / n) * 6.283) * rx), Math.round(cy + Math.sin(a0 + (i / n) * 6.283) * ry), col);
  };
  /** Recolour every step-th column of what is drawn in colour `from` inside the box: the rings of a worm. */
  const bands = (g, x0, y0, x1, y1, from, to, step = 3) => {
    for (let x = x0; x <= x1; x++) if ((x - x0) % step === 0) for (let y = y0; y <= y1; y++) if (g.get(x, y) === from) g.set(x, y, to);
  };
  /** A glass jar with spirits in it and a lid. */
  const jar = (g, x0, y0, x1, y1, liq = SPIRIT, lid = WOODD) => {
    g.rect(x0, y0, x1, y1, liq);
    g.col(x0, y0, y1, GLASSL);
    g.col(x1, y0, y1, GLASS);
    g.row(y1, x0, x1, GLASS);
    g.row(y0, x0 + 1, x1 - 1, lite(liq));
    g.rect(x0, y0 - 2, x1, y0 - 1, lid);
    g.row(y0 - 2, x0, x1, lite(lid));
  };

  /* ================= LARGE, TALL ================= */
  mk(
    'headless-with-head-jar',
    'headless apothecary who carries his own head in a jar of spirits chemist long black coat apron pickled head monster',
    18,
    46,
    (g, r) => {
      const AP = hex('#b9b196'),
        HS = hex('#a9b08f'),
        jy = r ? -15 : 21;
      g.rect(4, 42, 7, 43, P.NIGHT);
      g.rect(10, 42, 13, 43, P.NIGHT);
      g.poly([[3, 10], [14, 10], [16, 41], [1, 41]], COAT);
      g.line(3, 11, 1, 40, lite(COAT));
      g.rect(6, 15, 11, 37, AP);
      g.col(6, 15, 37, lite(AP));
      g.pts([[8, 30], [9, 31], [10, 34], [7, 35]], hex('#8a7a52'));
      g.rect(5, 8, 12, 10, C.white);
      g.rect(7, 8, 10, 8, P.MAW);
      g.pts([[8, 7], [9, 7]], P.BONE);
      for (const v of [g, g.flip(17)]) {
        if (!r) {
          v.rect(1, 11, 3, 31, COAT);
          v.col(1, 12, 31, lite(COAT));
        } else {
          v.rect(1, -1, 3, 12, COAT);
          v.col(1, -1, 11, lite(COAT));
        }
      }
      jar(g, 4, jy, 13, jy + 12);
      g.face(5, jy + 2, HS);
      g.pts([[6, jy + 1], [8, jy], [11, jy + 1]], hex('#4a4a3a'));
      if (!r) {
        g.row(jy + 5, 6, 7, vd(HS));
        g.row(jy + 5, 10, 11, vd(HS));
        g.row(jy + 8, 8, 9, vd(HS));
        for (const v of [g, g.flip(17)]) v.rect(2, 30, 5, 32, HS);
      } else {
        g.rect(6, jy + 4, 7, jy + 5, P.YEL);
        g.rect(10, jy + 4, 11, jy + 5, P.YEL);
        g.pts([[7, jy + 5], [10, jy + 5]], K);
        g.rect(7, jy + 7, 10, jy + 10, K);
        g.teeth(jy + 7, 7, 10, P.TOOTH, 1);
        g.pts([[5, jy + 9], [12, jy + 6], [12, jy + 1]], GLASSL);
        for (const v of [g, g.flip(17)]) v.rect(2, -4, 4, -2, HS);
        g.pts([[7, 5], [9, 4], [10, 6]], hex('#77747a'));
      }
    },
    { L: 'tall' },
  );

  mk(
    'tooth-puller',
    'tooth puller barber dentist with pliers for hands necklace of teeth top hat leather apron grin too many teeth monster',
    16,
    46,
    (g, r) => {
      const SK = P.PALE,
        TOP = hex('#4a3a34');
      const pl = (v, x, y, dir, open) => {
        v.line(x, y, x - open, y + dir * 6, IRON);
        v.line(x + 1, y, x + 1 + open, y + dir * 6, STEEL);
        v.set(x, y + dir, P.BONE);
      };
      g.rect(7, 9, 8, 12, dark(SK));
      g.man({ skin: SK, top: TOP, sleeve: TOP, legs: C.black, apron: hex('#7a5a3c'), tl: 13, ll: 15, hy: -3, hat: ['top', C.black, C.wine], face: 'none', arms: 'none' });
      g.pts([[5, 13], [6, 14], [7, 15], [8, 15], [9, 14], [10, 13], [7, 16], [8, 17]], P.TOOTH);
      g.pts([[6, 3], [9, 3]], K);
      if (!r) {
        g.row(6, 5, 10, K);
        g.teeth(6, 5, 10, P.TOOTH, 2);
        g.pts([[4, 5], [11, 5]], K);
        for (const v of [g, g.flip(15)]) {
          v.limb([[2, 13], [1, 22], [1, 31]], TOP, 3);
          v.rect(1, 32, 2, 33, SK);
          pl(v, 1, 34, 1, 0);
        }
      } else {
        g.maw(4, 5, 11, 9, { step: 1 });
        g.limb([[2, 13], [-3, 10], [-5, 3]], TOP, 3);
        g.rect(-5, 0, -4, 2, SK);
        pl(g, -5, -1, -1, 2);
        const v = g.flip(15);
        v.limb([[2, 13], [-2, 17], [-5, 13]], TOP, 3);
        v.rect(-5, 10, -4, 12, SK);
        pl(v, -5, 9, -1, 0);
        v.rect(-5, 1, -4, 2, P.TOOTH);
        v.set(-5, 0, P.TOOTH);
      }
    },
    { L: 'tall' },
  );

  mk(
    'arsenic-bride',
    'arsenic bride woman in a poison green gown wallpaper green veil wilted bouquet grey skin flaking green dust ghost',
    20,
    44,
    (g, r) => {
      const G = hex('#5f9a6a'),
        GD = hex('#3f6e4c'),
        SKN = hex('#b8bfa6'),
        VEIL = hex('#d6dcc8');
      if (r) {
        g.poly([[11, 2], [18, 6], [21, 18], [17, 15], [13, 6]], VEIL);
        g.line(12, 3, 19, 14, dark(VEIL));
      }
      g.man({
        skin: SKN,
        top: G,
        robe: G,
        wide: 3,
        tl: 11,
        ll: 19,
        hair: ['bun', hex('#3a3428')],
        face: r ? 'hollow' : 'none',
        arms: r ? 'reach' : { l: 'hold', r: 'hold' },
        belt: GD,
        over: (m, yT, yL, yF) => {
          for (let y = yL + 2; y < yF; y += 4)
            for (let x = 1 + ((y / 4) & 1) * 2; x < 15; x += 4)
              if (m.get(x, y) === G && m.get(x + 1, y + 1) === G) {
                m.set(x, y, GD);
                m.set(x + 1, y + 1, GD);
                m.set(x + 1, y, lite(G));
              }
          m.pts([[6, 15], [9, 17], [6, 19]], GD);
        },
      });
      g.row(1, 4, 11, GD);
      g.pts([[5, 0], [8, 0], [10, 0], [6, 1], [9, 1]], VEIL);
      if (!r) {
        g.col(3, 3, 17, VEIL);
        g.col(12, 3, 17, dark(VEIL));
        g.dither(4, 3, 11, 13, VEIL);
        g.row(13, 4, 11, VEIL);
        g.pts([[6, 6], [9, 6]], hex('#4a5240'));
        g.pts([[6, 15], [8, 14], [9, 16], [7, 17]], hex('#7a6a4a'));
        g.pts([[7, 15], [8, 16]], VEIL);
      } else {
        g.col(3, 3, 9, VEIL);
        g.rect(6, 9, 9, 10, K);
        for (const [x, y] of [[-8, 14], [-6, 22], [-9, 28], [18, 24], [20, 30], [-4, 32], [17, 34], [-7, 8]]) g.set(x, y, G);
        g.pts([[-6, 21], [19, 29]], lite(G));
      }
    },
    { L: 'tall' },
  );

  mk(
    'tincture-ghost',
    'tincture ghost violet vapour rising out of a blue medicine bottle fume spirit with a face poison cloud floats',
    16,
    44,
    (g, r) => {
      const V = hex('#8a6aa0'),
        VL = hex('#b79ac6');
      g.rect(5, 38, 10, 46, BOTB);
      g.col(5, 38, 46, lite(BOTB));
      g.rect(6, 35, 9, 37, BOTB);
      g.rect(6, 41, 9, 43, LABEL);
      g.rect(12, 45, 14, 46, CORK);
      if (!r) {
        g.tent([[8, 12], [6, 19], [9, 27], [7, 35]], 2.6, V, null, 0.8);
        g.ball(4, 4, 11, 13, V, { liteCol: VL });
        g.pts([[6, 8], [9, 8]], P.GHL);
        g.pts([[12, 20], [3, 26], [11, 30]], VL);
      } else {
        g.tent([[5, 2], [-3, 0], [-8, 7], [-11, 4]], 1.9, V, null, 0.8);
        g.tent([[11, 2], [19, 0], [24, 7], [27, 4]], 1.9, V, null, 0.8);
        g.fingers(-12, 4, 'l', VL, 2);
        g.fingers(28, 4, 'r', VL, 2);
        g.tent([[8, -2], [4, 10], [10, 22], [7, 35]], 5.5, V, null, 0.8);
        g.line(6, 4, 4, 12, VL);
        g.line(9, 14, 10, 22, VL);
        g.ball(1, -15, 14, -2, V, { liteCol: VL });
        g.rect(4, -11, 5, -9, P.YEL);
        g.rect(10, -11, 11, -9, P.YEL);
        g.maw(5, -7, 10, -4, { round: true });
        g.pts([[-4, -8], [18, -10], [16, 12], [-2, 18]], VL);
      }
    },
    { L: 'tall' },
  );

  mk(
    'poppy-rattler',
    'poppy rattler tall dry opium poppy seed heads on stalks with a face rattling pods black seeds jagged leaves plant monster',
    20,
    48,
    (g, r) => {
      const ST = hex('#7a8452'),
        POD = hex('#a39a6a');
      const pod = (x, y, w, h) => {
        g.ball(x, y, x + w - 1, y + h - 1, POD);
        for (let i = x + 2; i < x + w - 1; i += 2) g.col(i, y + 2, y + h - 2, dark(POD));
        g.row(y - 1, x - 1, x + w, dark(POD));
        for (let i = x - 1; i <= x + w; i += 2) g.set(i, y - 2, POD);
      };
      g.limb([[9, 14], [8, 30], [9, 47]], ST, 2);
      g.limb(r ? [[8, 40], [3, 32], [-1, 24]] : [[8, 40], [5, 32], [3, 24]], ST, 2);
      g.limb(r ? [[10, 38], [16, 28], [21, 19]] : [[10, 38], [14, 28], [16, 20]], ST, 2);
      g.pts([[6, 47], [5, 47], [12, 47], [13, 47], [11, 46]], dark(ST));
      for (const v of [g, g.flip(18)]) {
        if (!r) v.poly([[8, 36], [3, 31], [1, 33], [4, 34], [2, 37], [5, 37]], HERB);
        else {
          v.poly([[8, 34], [2, 30], [-2, 23], [0, 30], [-3, 29], [1, 34]], HERB);
          v.fingers(-2, 22, 'u', HERB, 2);
        }
      }
      if (!r) {
        pod(0, 17, 6, 7);
        pod(14, 13, 6, 7);
      } else {
        pod(-5, 17, 6, 7);
        pod(19, 12, 6, 7);
        g.rect(-3, 20, -2, 21, P.YEL);
        g.set(-3, 21, K);
        g.rect(21, 15, 22, 16, P.YEL);
        g.set(21, 16, K);
      }
      pod(4, 3, 11, 12);
      if (!r) {
        g.row(8, 6, 7, K);
        g.row(8, 11, 12, K);
      } else {
        g.rect(6, 6, 7, 7, P.YEL);
        g.rect(11, 6, 12, 7, P.YEL);
        g.pts([[7, 7], [11, 7]], K);
        g.rect(8, 9, 10, 14, P.MAW);
        g.pts([[8, 9], [10, 10], [8, 11], [10, 12], [8, 13]], P.TOOTH);
        for (const [x, y] of [[2, -2], [6, -3], [10, -4], [14, -2], [17, 0], [0, 2], [18, 5], [-3, 9], [22, 6]]) g.set(x, y, K);
      }
    },
    { L: 'tall' },
  );

  mk(
    'alembic-bird',
    'alembic bird glass still that walks on brass legs long dripping spout for a beak copper coils for wings distilling flask monster',
    20,
    48,
    (g, r) => {
      const GL = hex('#a9c4c4'),
        LIQ = hex('#7a9a52');
      if (!r) {
        g.limb([[7, 30], [6, 39], [7, 46]], BRASS, 2);
        g.limb([[12, 30], [13, 39], [12, 46]], BRASS, 2);
        g.row(47, 4, 9, BRASS);
        g.row(47, 11, 16, BRASS);
      } else {
        g.limb([[7, 30], [2, 38], [5, 46]], BRASS, 2);
        g.limb([[12, 30], [17, 37], [15, 46]], BRASS, 2);
        g.row(47, 2, 7, BRASS);
        g.row(47, 14, 19, BRASS);
        g.tent([[16, 21], [22, 13], [27, 18], [23, 23], [27, 28]], 1, COPPER, null, 1);
        g.tent([[3, 21], [-3, 13], [-8, 18], [-4, 23], [-8, 28]], 1, COPPER, null, 1);
      }
      g.ball(2, 15, 17, 31, GL);
      g.oval(4, 21, 15, 30, LIQ);
      g.row(21, 6, 13, lite(LIQ));
      g.pts([[4, 18], [5, 17]], C.white);
      g.rect(8, 9, 11, 15, GL);
      g.col(11, 9, 15, dark(GL));
      g.row(12, 8, 11, BRASS);
      g.ball(5, 1, 14, 10, GL);
      if (!r) {
        g.tent([[5, 6], [1, 9], [-2, 13], [-3, 19]], 1.6, GL, null, 0.8);
        g.set(-3, 22, LIQ);
        g.set(-3, 24, lite(LIQ));
        g.set(8, 5, K);
      } else {
        g.tent([[5, 4], [-1, 1], [-5, -1], [-9, -5]], 1.5, GL, null, 0.7);
        g.tent([[5, 7], [0, 8], [-4, 10], [-8, 13]], 1.5, GL, null, 0.7);
        g.tent([[4, 6], [-1, 5], [-5, 6]], 0.8, LIQ, null, 0.6);
        g.rect(8, 4, 10, 6, P.YEL);
        g.set(8, 5, K);
        g.pts([[7, 19], [11, 18], [9, 16], [13, 20], [6, 13], [10, -2], [12, -4]], C.white);
        g.drip(-8, 15, 2, LIQ);
      }
    },
    { L: 'tall' },
  );

  mk(
    'drawer-chest-of-mouths',
    'chest of a hundred little drawers each a mouth or an eye apothecary cabinet that walks tongues teeth furniture monster',
    24,
    48,
    (g0, r) => {
      const g = r ? g0.at(0, -4) : g0,
        WL = C.woodLight;
      if (!r) {
        g.rect(1, 46, 3, 47, WOODD);
        g.rect(18, 46, 20, 47, WOODD);
      } else
        for (const v of [g, g.flip(21)]) {
          v.limb([[3, 45], [-2, 47], [-3, 51]], WOODD, 2);
          v.fingers(-3, 51, 'l', P.BONE, 1);
        }
      g.rect(0, 2, 21, 45, WOOD);
      g.col(0, 2, 45, lite(WOOD));
      g.rect(-1, 0, 22, 1, WOODD);
      g.row(0, -1, 22, WOOD);
      const rn = rnd(11);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 4; i++) {
          const x = 2 + i * 5,
            y = 4 + j * 5,
            t = rn();
          g.rect(x, y, x + 3, y + 3, WL);
          g.row(y + 3, x, x + 3, dark(WL));
          g.set(x + 1, y + 2, BRASS);
          g.set(x + 2, y + 1, LABEL);
          if (!r) {
            if ((i === 1 && j === 2) || (i === 3 && j === 5)) g.row(y, x, x + 3, K);
            if (i === 2 && j === 1) {
              g.rect(x, y, x + 3, y + 1, K);
              g.set(x + 1, y + 1, P.EYE);
            }
          } else if (t < 0.3) {
            g.rect(x, y, x + 3, y + 2, K);
            g.rect(x + 1, y, x + 2, y + 1, P.EYE);
            g.set(x + 1 + (i > 1 ? 0 : 1), y + 1, K);
          } else if (t < 0.6) {
            g.rect(x, y, x + 3, y + 2, P.MAW);
            g.teeth(y, x, x + 3, P.TOOTH, 1);
            if (t < 0.42) {
              g.col(x + 1, y + 2, y + 6, P.GUM);
              g.col(x + 2, y + 2, y + 5, hex('#a85a5e'));
            }
          }
        }
      if (r) {
        g.tent([[6, 31], [1, 35], [-4, 32], [-8, 36]], 1.3, P.GUM, null, 0.7);
        g.tent([[16, 21], [22, 24], [26, 20], [29, 23]], 1.3, P.GUM, null, 0.7);
      }
    },
    { L: 'tall' },
  );

  mk(
    'leech-gatherer',
    'leech gatherer old woman with a pole and a jar her bare legs black with leeches bonnet marsh woman leech mouth',
    20,
    46,
    (g, r) => {
      const SK = P.PALE,
        SHAWL = hex('#5a4a44'),
        SKIRT = hex('#3a3440');
      const leech = (pts, r0 = 1.3) => g.tent(pts, r0, LEECH, null, 0.7);
      g.rect(-3, -8, -2, 35, C.woodPale);
      g.col(-2, -8, 35, WOOD);
      g.frame(-5, -11, 0, -8, C.woodPale);
      g.man({ skin: SK, top: SHAWL, legs: SK, shoe: false, coat: SKIRT, coatLen: 5, tl: 11, ll: 13, hat: ['bonnet', hex('#b5ad96')], face: r ? 'none' : 'old', arms: r ? { l: 'reach', r: 'reach' } : { l: 'down', r: 'hold' } });
      g.row(35, 2, 13, hex('#34566b'));
      for (const [x, y, n] of [[4, 30, 3], [6, 32, 2], [9, 30, 3], [10, 33, 2], [5, 27, 2], [11, 28, 2], [8, 28, 2]]) g.rect(x, y, x + 1, y + n, LEECH);
      g.pts([[4, 30], [9, 30], [6, 32]], LEECHL);
      if (!r) {
        jar(g, 7, 16, 11, 21, hex('#8fa6a0'), CORK);
        g.pts([[8, 18], [9, 19], [9, 20], [10, 18]], LEECH);
      } else {
        g.pts([[6, 6], [9, 6]], K);
        g.oval(5, 7, 10, 12, P.MAW);
        ring(g, 7.5, 9.5, 2.4, 2.4, 8, P.TOOTH);
        leech([[4, 5], [2, 9], [3, 13]]);
        leech([[11, 5], [13, 9], [12, 14]]);
        leech([[5, 29], [0, 28], [-4, 24], [-7, 26]]);
        leech([[10, 30], [15, 28], [19, 23], [22, 25]]);
        leech([[6, 33], [2, 34], [-3, 31]]);
        g.pts([[-8, 26], [23, 25], [-4, 31]], P.RAW);
        g.rect(-4, 19, -3, 21, LEECH);
        g.rect(19, 18, 20, 20, LEECH);
      }
    },
    { L: 'tall' },
  );

  /* ================= LARGE, LONG ================= */
  mk(
    'leech-great',
    'great leech giant black bloodsucker worm segmented slimy round sucker mouth rings of teeth medicinal leech grown huge',
    48,
    16,
    (g, r) => {
      const D = hex('#1c1a20');
      g.tent([[28, 9], [38, 9], [45, 12]], 5.5, LEECH, null, 2.5);
      g.rect(45, 11, 47, 14, LEECH);
      if (!r) g.tent([[28, 9], [18, 9], [9, 11], [3, 12]], 5.5, LEECH, null, 2.8);
      else g.tent([[28, 9], [19, 9], [12, 3], [9, -5]], 5.5, LEECH, null, 3.2);
      bands(g, -2, -12, 48, 15, LEECH, D, 3);
      for (let x = 14; x <= 44; x += 2) if (g.get(x, 14)) g.set(x, 14, LEECHL);
      for (let x = 16; x <= 40; x += 3) g.set(x, 5 + (x > 34 ? 1 : 0), hex('#8a7a3a'));
      g.pts([[22, 6], [30, 5], [36, 7]], P.GHL);
      if (!r) {
        g.pts([[0, 12], [0, 13], [1, 14]], P.RAW);
        g.set(3, 10, P.GHL);
      } else {
        g.oval(3, -13, 13, -3, LEECH);
        g.oval(4, -12, 12, -4, P.MAW);
        ring(g, 8, -8, 3.6, 3.6, 12, P.TOOTH);
        ring(g, 8, -8, 2, 2, 6, P.TOOTH, 0.5);
        g.line(8, -8, 8, -11, P.RAW);
        g.line(8, -8, 5, -6, P.RAW);
        g.line(8, -8, 11, -6, P.RAW);
        g.drip(6, -3, 3, P.GUM);
      }
    },
    { L: 'long' },
  );

  mk(
    'tapeworm-out-of-jar',
    'tapeworm that grew out of its specimen jar long flat white ribbon worm segments hooked head spilled spirits parasite',
    48,
    20,
    (g, r) => {
      const W = hex('#d8d0b0'),
        WD = hex('#a39a78');
      const worm = (pts, r0, r1) => {
        g.tent(pts, r0, W, null, r1);
        const p = curve(pts, 6);
        for (let i = 2; i < p.length - 1; i += 3) g.set(p[i][0], p[i][1], WD);
      };
      g.row(20, 24, 47, SPIRIT);
      g.rect(36, 11, 47, 19, hex('#8fa6a0'));
      g.row(11, 36, 47, GLASSL);
      g.row(19, 36, 47, GLASS);
      g.col(47, 11, 19, GLASS);
      g.rect(38, 13, 43, 16, LABEL);
      g.rect(29, 18, 33, 19, WOODD);
      if (!r) worm([[42, 17], [33, 16], [27, 18], [21, 15], [14, 18], [8, 15], [3, 17]], 1.7, 0.9);
      else {
        worm([[44, 14], [37, 9], [31, 12], [28, 6]], 1.5, 0.8);
        worm([[42, 17], [33, 17], [26, 14], [20, 18], [13, 12], [16, 3], [11, -4], [6, -7]], 1.9, 1);
      }
      if (!r) g.pts([[1, 16], [1, 18]], K);
      else {
        g.oval(2, -11, 8, -5, W);
        g.pts([[4, -9], [6, -9], [4, -7], [6, -7]], K);
        g.pts([[1, -10], [0, -8], [1, -6], [2, -12], [2, -4]], P.RAW);
        g.pts([[27, 4], [28, 3]], WD);
      }
    },
    { L: 'long' },
  );

  mk(
    'wax-anatomy-figure',
    'wax anatomy figure anatomical model lying on a table with its chest open coloured organs sits up glass eyes melting wax',
    48,
    22,
    (g, r) => {
      const WX = P.WAX,
        ORG = [hex('#8a4a44'), hex('#b98a86'), hex('#7a5a3a'), hex('#a8804a')];
      g.rect(0, 14, 47, 15, WOOD);
      g.row(14, 0, 47, lite(WOOD));
      for (const x of [3, 43]) g.rect(x, 16, x + 1, 22, WOODD);
      g.row(19, 5, 42, WOODD);
      g.rect(29, 9, 44, 13, WX);
      g.row(11, 30, 44, dark(WX));
      g.rect(44, 6, 46, 13, WX);
      g.row(9, 29, 44, lite(WX));
      const organs = (x0, y0, x1, y1) => {
        g.rect(x0, y0, x1, y1, hex('#4a2a2a'));
        const rn = rnd(5);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (rn() < 0.75) g.set(x, y, ORG[Math.floor(rn() * 4)]);
      };
      if (!r) {
        g.oval(2, 6, 9, 13, WX);
        g.rect(9, 10, 11, 12, dark(WX));
        g.rect(11, 8, 28, 13, WX);
        g.row(8, 11, 28, lite(WX));
        organs(14, 9, 23, 11);
        g.row(13, 12, 26, dark(WX));
        g.row(9, 4, 5, vd(WX));
        g.set(2, 11, vd(WX));
      } else {
        g.rect(21, -4, 28, 13, WX);
        g.col(21, -4, 12, lite(WX));
        g.col(28, -3, 13, dark(WX));
        organs(22, 0, 26, 8);
        g.rect(23, -6, 25, -5, dark(WX));
        g.oval(20, -14, 28, -6, WX);
        g.rect(21, -11, 22, -10, P.EYE);
        g.rect(25, -11, 26, -10, P.EYE);
        g.pts([[21, -10], [25, -10]], BOTB);
        g.rect(22, -8, 25, -7, P.MAW);
        g.limb([[21, -1], [14, 3], [8, 0]], WX, 3);
        g.fingers(7, 0, 'l', WX, 2);
        g.limb([[22, 2], [17, 8], [14, 7]], WX, 2);
        g.rect(12, 6, 14, 8, ORG[0]);
        g.set(12, 6, ORG[1]);
        g.drip(13, 9, 3, ORG[0]);
        g.drip(11, 3, 4, WX);
        g.drip(17, 3, 3, WX);
        g.drip(20, -6, 2, WX);
        g.pts([[23, 9], [25, 10], [24, 12]], ORG[1]);
      }
    },
    { L: 'long' },
  );

  mk(
    'toad-with-jewel',
    'great toad with a jewel in its head toadstone warty bloated squat huge mouth long tongue glowing gem folklore',
    46,
    24,
    (g, r) => {
      const TD = hex('#7a6a42'),
        BL = hex('#b9a878'),
        GEM = hex('#b3342c');
      if (r) {
        g.tent([[7, 17], [-1, 19], [-8, 14], [-12, 17]], 1.6, P.GUM, null, 1);
        g.pts([[-13, 16], [-13, 18]], hex('#a85a5e'));
      }
      g.ball(27, 9, 43, 22, hex('#6a5a38'));
      g.row(22, 34, 46, TD);
      g.pts([[44, 21], [46, 21]], TD);
      g.ball(8, 5, 40, 22, TD);
      g.ball(0, 8, 19, 22, TD);
      g.oval(5, 16, 30, 22, BL);
      g.speckle(8, 5, 40, 15, dark(TD), 7, 3);
      g.pts([[20, 8], [26, 7], [32, 10], [24, 12], [36, 13], [15, 11]], lite(TD));
      g.limb([[13, 17], [10, 20], [6, 22]], TD, 3);
      g.pts([[4, 22], [5, 21], [8, 22]], TD);
      g.ball(3, 3, 9, 9, TD);
      g.ball(11, 2, 17, 8, TD);
      if (!r) {
        g.rect(9, 10, 11, 12, GEM);
        g.set(9, 10, C.white);
        g.orb(4, 5, 8, 8, K, { white: P.YEL });
        g.orb(12, 4, 16, 7, K, { white: P.YEL });
        g.row(5, 4, 8, TD);
        g.row(4, 12, 16, TD);
        g.row(15, 1, 16, K);
        g.set(17, 14, K);
      } else {
        g.orb(3, 3, 8, 8, K, { white: P.YEL });
        g.orb(11, 2, 16, 7, K, { white: P.YEL });
        g.maw(1, 12, 17, 20, { round: true, step: 3 });
        g.rect(7, 7, 11, 11, GEM);
        g.rect(8, 8, 9, 9, P.YEL);
        g.set(8, 8, C.white);
        for (const [x, y] of [[9, -1], [9, -3], [5, 0], [13, -1], [2, 1]]) g.set(x, y, P.YEL);
        g.ball(4, 19, 16, 25, BL);
        g.row(25, 6, 14, dark(BL));
      }
    },
    { L: 'long' },
  );

  /* ================= DOG- TO PERSON-SIZED ================= */
  mk('mortar-that-grinds', 'mortar that grinds by itself stone bowl and pestle with thin arms teeth round the rim pounding grinding monster', 20, 22, (g, r) => {
    const ST = hex('#8d8a84'),
      AR = hex('#6a6862');
    g.limb([[6, 18], [5, 20]], AR, 2);
    g.limb([[13, 18], [14, 20]], AR, 2);
    g.row(21, 3, 7, AR);
    g.row(21, 12, 16, AR);
    if (!r) {
      g.limb([[11, 7], [15, -4]], C.woodPale, 3);
      g.rect(14, -6, 17, -4, C.woodPale);
      for (const v of [g, g.flip(19)]) {
        v.limb([[2, 10], [-1, 14], [2, 17]], AR, 2);
        v.fingers(3, 17, 'r', AR, 1);
      }
    } else {
      g.rect(8, -14, 11, -3, C.woodPale);
      g.col(11, -14, -3, WOOD);
      g.rect(7, -3, 12, -1, C.woodPale);
      for (const v of [g, g.flip(19)]) {
        v.limb([[2, 10], [-3, 3], [6, -7]], AR, 2);
        v.rect(6, -8, 8, -6, AR);
      }
    }
    g.poly([[2, 8], [17, 8], [15, 18], [4, 18]], ST);
    g.line(3, 9, 5, 18, lite(ST));
    g.line(16, 9, 14, 18, dark(ST));
    g.rect(1, 6, 18, 8, lite(ST));
    g.row(8, 1, 18, ST);
    if (!r) {
      g.row(11, 6, 7, K);
      g.row(11, 12, 13, K);
      g.row(14, 7, 12, dark(ST));
    } else {
      g.oval(2, 3, 17, 9, P.MAW);
      ring(g, 9.5, 6, 7, 2.6, 14, P.TOOTH);
      g.rect(6, 11, 7, 12, P.YEL);
      g.rect(12, 11, 13, 12, P.YEL);
      g.pts([[7, 12], [12, 12]], K);
      g.pts([[4, 1], [15, 0], [1, -2], [18, -3]], P.BONE);
    }
  });

  mk('specimen-that-climbs-out', 'specimen in spirits pale pickled thing with one big eye that climbs out of its jar wet long arm preserved creature', 16, 26, (g, r) => {
    const TH = hex('#c4c2a0');
    if (!r) {
      jar(g, 2, 4, 13, 25);
      g.ball(4, 11, 11, 22, TH);
      g.orb(5, 13, 9, 17, K, { white: P.EYE });
      g.pts([[4, 9], [5, 8], [6, 9], [10, 9], [11, 8]], TH);
      g.rect(9, 20, 12, 23, LABEL);
      g.col(3, 6, 20, C.white);
    } else {
      g.rect(2, 4, 13, 25, SPIRIT);
      g.col(2, 4, 25, GLASSL);
      g.col(13, 4, 25, GLASS);
      g.row(25, 2, 13, GLASS);
      g.poly([[11, 0], [18, 3], [17, 5], [10, 2]], WOODD);
      g.tent([[8, 21], [6, 13], [7, 4]], 1.8, TH, null, 1.8);
      g.rect(9, 20, 12, 23, LABEL);
      g.tent([[4, 3], [-1, 6], [-2, 14], [0, 21]], 1.5, TH, null, 1);
      g.fingers(0, 22, 'd', TH, 2);
      g.tent([[10, 2], [14, 3], [15, 7]], 1.3, TH, null, 1);
      g.ball(1, -8, 11, 3, TH);
      g.oval(2, -7, 9, 0, vd(TH));
      g.orb(3, -6, 8, -1, K, { white: P.EYE, ox: -1 });
      g.set(4, -5, C.white);
      g.maw(4, 0, 8, 2, { step: 1 });
      g.drip(13, 5, 4, SPIRIT);
      g.drip(1, 4, 3, SPIRIT);
      g.pts([[-3, 24], [16, 25], [-4, 25]], SPIRIT);
    }
  });

  mk('herb-bundle-face', 'hanging bundle of dried herbs with a face in the leaves tied with string twig arms thorn teeth hangs from a hook', 16, 30, (g, r) => {
    const STR = hex('#8a7a4a');
    g.pts([[7, -9], [8, -10], [9, -9], [9, -8]], IRON);
    g.rect(7, -8, 8, -2, hex('#b5a47c'));
    g.rect(5, -2, 10, 3, STR);
    for (const x of [5, 7, 9]) g.col(x, -4, 3, dark(STR));
    g.row(0, 5, 10, hex('#b5a47c'));
    if (r)
      for (const v of [g, g.flip(15)]) {
        v.limb([[2, 8], [-4, 5], [-6, 11]], WOODD, 2);
        v.fingers(-6, 12, 'd', WOODD, 2);
      }
    g.ball(1, 3, 14, 18, HERB, { dark: HERBD });
    for (const [x, y, n] of [[1, 17, 3], [3, 18, 4], [5, 18, 2], [7, 19, 4], [9, 18, 3], [11, 18, 4], [13, 16, 3], [0, 12, 3], [15, 11, 3]]) g.col(x, y, y + n, x % 2 ? HERB : HERBD);
    g.speckle(1, 3, 14, 18, HERBD, 4, 2);
    g.pts([[3, 6], [11, 5], [12, 14], [2, 15]], hex('#8a6a8a'));
    g.pts([[6, 4], [9, 16]], hex('#b0923a'));
    if (!r) {
      g.row(9, 4, 6, K);
      g.row(9, 9, 11, K);
      g.row(13, 6, 9, HERBD);
    } else {
      g.rect(4, 8, 6, 10, P.YEL);
      g.rect(9, 8, 11, 10, P.YEL);
      g.pts([[5, 9], [10, 9]], K);
      g.maw(4, 12, 11, 16, { step: 2, teeth: hex('#b5a47c') });
      g.pts([[2, 24], [6, 26], [10, 25], [13, 23]], HERBD);
    }
    g.shadow(30, 2, 13);
  });

  mk('belladonna-woman', 'belladonna woman deadly nightshade lady whose eyes are all pupil black berries violet dress pale poison beauty', 16, 34, (g, r) => {
    const SK = hex('#d8d0c0'),
      VIO = hex('#3c2c4a'),
      HAIR = hex('#1e1b24');
    const berry = (x, y) => {
      g.rect(x, y, x + 1, y + 1, K);
      g.set(x, y, P.GHL);
      g.set(x + 1, y - 1, HERB);
    };
    g.man({ skin: SK, top: VIO, robe: VIO, wide: 2, tl: 10, ll: 12, hair: [r ? 'wild' : 'long', HAIR, 16], face: 'none', arms: r ? 'out' : { l: 'down', r: 'hold' } });
    g.pts([[7, 13], [8, 14], [7, 16]], hex('#5a4470'));
    g.row(9, 7, 8, hex('#7a3040'));
    g.pts([[5, 8], [10, 8]], P.RAW);
    if (!r) {
      g.rect(5, 5, 6, 7, K);
      g.rect(9, 5, 10, 7, K);
      g.pts([[5, 5], [9, 5]], C.white);
      g.line(9, 18, 10, 13, HERB);
      berry(10, 12);
      berry(8, 15);
    } else {
      g.oval(4, 4, 7, 8, K);
      g.oval(8, 4, 11, 8, K);
      g.pts([[5, 5], [9, 5]], C.white);
      for (const [x, y] of [[4, 24], [9, 27], [6, 30], [11, 22], [2, 29], [12, 31], [7, 19]]) berry(x, y);
      berry(-5, 17);
      berry(19, 17);
      g.pts([[-5, 16], [20, 16]], HERB);
    }
  });

  mk('foxglove-with-fingers', 'foxglove with fingers for flowers potted plant whose bells are pink fingers that uncurl and reach digitalis eye bud', 16, 38, (g, r) => {
    const FL = hex('#b98a9a'),
      POT = hex('#9a5a3a');
    g.poly([[4, 30], [13, 30], [12, 36], [5, 36]], POT);
    g.rect(3, 29, 14, 30, lite(POT));
    g.limb([[8, 29], [9, 16], [8, 2]], HERB, 2);
    for (const v of [g, g.flip(17)]) v.poly(r ? [[8, 28], [3, 22], [0, 16], [2, 23], [5, 28]] : [[8, 28], [3, 25], [0, 27], [3, 28], [6, 29]], HERBD);
    [4, 9, 14, 19].forEach((y, i) => {
      const n = 3 + i;
      if (!r) {
        g.rect(8 - n, y, 8, y + 1, FL);
        g.rect(8 - n - 1, y + 1, 8 - n, y + 2 + i, FL);
        g.set(8 - n - 1, y + 3 + i, P.BONE);
        g.set(8 - n + 1, y + 1, dark(FL));
        g.set(9, y, HERBD);
      } else {
        g.limb([[8, y], [3 - i, y - 2], [-2 - i * 2, y + 1], [-5 - i * 2, y + 1 + (i % 2)]], FL, 2);
        g.set(-6 - i * 2, y + 1 + (i % 2), P.BONE);
        g.pts([[3 - i, y - 2], [-2 - i * 2, y + 1]], dark(FL));
      }
    });
    for (const y of [7, 13]) {
      g.rect(10, y, 12, y + 1, FL);
      g.set(13, y + 2, dark(FL));
    }
    if (!r) g.ball(6, -2, 10, 3, HERB);
    else {
      g.ball(5, -4, 11, 3, HERB);
      g.orb(6, -3, 10, 1, K, { white: P.YEL });
    }
  });

  mk('scales-crab', 'scales that walk as a crab brass balance with weighing pans for claws eye at the pivot chains apothecary scale monster', 26, 24, (g, r) => {
    for (const v of [g, g.flip(25)])
      for (let i = 0; i < 3; i++) {
        if (!r) v.limb([[9, 19], [6 - i, 20], [5 - i * 2, 22]], BRASS, 2);
        else v.limb([[9, 19], [4 - i * 2, 14 + i * 2], [2 - i * 3, 22]], BRASS, 2);
      }
    g.box(8, 17, 17, 20, BRASS);
    g.rect(12, 4, 13, 17, BRASS);
    g.col(13, 5, 17, dark(BRASS));
    if (!r) {
      g.rect(2, 3, 23, 4, BRASS);
      g.rect(11, 1, 14, 5, lite(BRASS));
      g.col(3, 5, 10, IRON);
      g.col(22, 5, 12, IRON);
      g.rect(0, 11, 6, 12, BRASS);
      g.row(13, 1, 5, dark(BRASS));
      g.rect(19, 13, 25, 14, BRASS);
      g.row(15, 20, 24, dark(BRASS));
      g.rect(21, 11, 23, 12, IRON);
    } else {
      const claw = (v) => {
        v.limb([[12, 4], [5, -2], [1, 2]], BRASS, 2);
        v.rect(-7, -1, 1, 0, BRASS);
        v.row(-2, -5, 0, lite(BRASS));
        v.rect(-7, 5, 1, 6, BRASS);
        v.row(7, -5, 0, dark(BRASS));
        v.rect(1, 1, 2, 4, IRON);
        for (let x = -6; x <= -1; x += 2) {
          v.set(x, 1, P.TOOTH);
          v.set(x + 1, 4, P.TOOTH);
        }
      };
      claw(g);
      claw(g.flip(25).at(0, -5));
      g.orb(10, 0, 15, 5, K, { white: P.YEL });
    }
  });

  mk('cupping-glass-back', 'man whose back is covered in cupping glasses with an eye under each bare back patient turned away head bent backwards', 16, 34, (g, r) => {
    const SK = hex('#c4a890'),
      HR = hex('#8d8a84');
    const b = g.at(0, 1);
    b.man({ skin: SK, top: SK, legs: hex('#3a3440'), face: 'none', hair: ['thin', HR], arms: r ? 'reach' : 'down', belt: K, hy: 1 });
    for (const [x, y] of [[5, 13], [8, 13], [5, 16], [8, 16], [5, 19], [8, 19]]) {
      b.rect(x, y, x + 2, y + 2, r ? P.EYE : GLASSL);
      b.set(x + 1, y + 1, r ? K : P.RAW);
      if (!r) b.set(x, y, C.white);
    }
    if (!r) {
      b.rect(4, 4, 11, 6, HR);
      b.row(11, 6, 9, dark(SK));
    } else {
      b.maw(5, 5, 10, 7, { step: 1 });
      b.pts([[6, 10], [9, 10]], K);
      b.pts([[6, 9], [9, 9]], P.EYE);
      b.rect(7, 2, 8, 4, P.EYE);
      b.set(7, 3, K);
    }
  });

  mk('quicksilver-man', 'quicksilver man mercury figure melting into a silver pool liquid metal drips beads poisoned mirror skin', 18, 30, (g0, r) => {
    const QD = hex('#7a828c');
    const g = r ? g0.at(0, -6) : g0;
    if (r) {
      g0.rect(5, 20, 6, 26, QS);
      g0.rect(9, 20, 10, 26, QS);
      g0.col(7, 20, 24, QD);
      g.tent([[3, 13], [-3, 10], [-8, 16], [-12, 12]], 1.6, QS, QD, 0.8);
      g.tent([[12, 13], [18, 9], [22, 2], [20, -4]], 1.6, QS, QD, 0.8);
    }
    g.man({ skin: QS, top: QS, legs: QS, shoe: false, face: 'none', ll: 6, arms: r ? 'none' : 'long', neck: false });
    g.col(5, 13, 19, C.white);
    g.pts([[5, 4], [6, 3], [5, 23]], C.white);
    g.col(10, 13, 21, QD);
    if (!r) {
      g.pts([[6, 6], [9, 6]], K);
      g.row(9, 7, 8, QD);
      g.drip(7, 12, 2, QS);
      g0.oval(-2, 25, 17, 29, QS);
      g0.row(26, 2, 9, C.white);
      g0.row(29, 2, 13, QD);
      g0.pts([[-5, 28], [20, 29], [22, 28]], QS);
    } else {
      g.rect(5, 5, 6, 7, K);
      g.rect(9, 5, 10, 8, K);
      g.rect(6, 9, 9, 14, K);
      g.drip(4, 11, 3, QS);
      g.drip(11, 11, 4, QS);
      g0.oval(-5, 24, 20, 29, QS);
      g0.row(25, 0, 9, C.white);
      g0.row(29, 0, 15, QD);
      for (const [x, y] of [[-8, 27], [23, 28], [-3, 19], [18, 16], [21, 21], [-6, 22], [15, 12]]) g0.set(x, y, QS);
    }
  });

  mk('cat-with-bottle-eyes', 'apothecary cat black cat with green bottle glass eyes arched back bristling fangs familiar', 16, 20, (g, r) => {
    const CAT = hex('#1e1b24'),
      CL = hex('#3a3646');
    const eye = (x, y, w) => {
      g.rect(x, y, x + w - 1, y + 2, r ? lite(BOTG) : BOTG);
      g.set(x + (w >> 1), y + 1, r ? K : dark(BOTG));
      g.set(x, y, C.white);
    };
    if (!r) {
      g.tent([[12, 16], [16, 17], [17, 12], [15, 9]], 1.1, CAT, K, 1);
      g.ball(3, 7, 12, 18, CAT, { liteCol: CL });
      g.pts([[5, 18], [6, 18], [9, 18], [10, 18]], CL);
      g.ball(3, 0, 12, 8, CAT, { liteCol: CL });
      g.poly([[3, 1], [3, -3], [6, 0]], CAT);
      g.poly([[12, 1], [12, -3], [9, 0]], CAT);
      eye(4, 3, 3);
      eye(9, 3, 3);
      g.pts([[7, 6], [8, 6]], P.RAW);
      g.pts([[1, 6], [14, 6]], P.GHL);
    } else {
      g.tent([[16, 7], [19, 1], [17, -6]], 1.9, CAT, K, 1.6);
      for (const x of [4, 7, 12, 15]) g.limb([[x, 10], [x - 1, 17]], CAT, 2);
      g.ball(2, 2, 17, 12, CAT, { liteCol: CL });
      for (let x = 4; x <= 16; x += 2) g.set(x, 1 - (x % 4 ? 1 : 0) + Math.abs(x - 10) / 4, CL);
      g.ball(-5, 3, 5, 12, CAT, { liteCol: CL });
      g.poly([[-4, 4], [-7, 2], [-2, 3]], CAT);
      g.poly([[3, 3], [6, 0], [4, 5]], CAT);
      eye(-4, 5, 4);
      eye(1, 5, 4);
      g.maw(-3, 9, 2, 11, { step: 3 });
      g.pts([[-7, 9], [7, 9]], P.GHL);
    }
  });

  mk('stove-salamander', 'salamander in the stove fire lizard black with flame spots crawling out of the iron stove door glowing eyes folklore', 18, 32, (g, r) => {
    const SAL = hex('#2a2620'),
      FL = C.flame,
      FLL = C.flameLight;
    g.rect(3, 21, 4, 24, IRON);
    g.rect(13, 21, 14, 24, IRON);
    g.rect(7, -6, 10, 5, hex('#3c3c48'));
    g.col(7, -6, 5, IRON);
    g.ball(1, 6, 16, 21, IRON);
    g.rect(3, 4, 14, 6, hex('#5a5a66'));
    if (!r) {
      g.rect(5, 10, 12, 17, hex('#2e2e38'));
      g.rect(6, 11, 11, 16, hex('#b0602a'));
      for (const x of [7, 9, 11]) g.col(x, 11, 16, hex('#2e2e38'));
      g.pts([[6, 13], [10, 13]], FLL);
      g.set(13, 13, STEEL);
    } else {
      g.rect(5, 10, 12, 17, FL);
      g.rect(6, 11, 11, 14, FLL);
      g.poly([[5, 10], [1, 8], [1, 17], [5, 17]], hex('#2e2e38'));
      for (const [x, y] of [[6, 8], [8, 6], [10, 8], [9, 3], [7, 1], [12, 7]]) g.set(x, y, x % 2 ? FLL : FL);
      g.tent([[9, 15], [4, 17], [-2, 20], [-8, 22]], 2.2, SAL, K, 2);
      g.limb([[0, 20], [-1, 23], [-3, 24]], SAL, 2);
      g.limb([[-5, 21], [-4, 18], [-7, 16]], SAL, 2);
      g.ball(-14, 18, -6, 24, SAL, { liteCol: hex('#3c362c') });
      for (const [x, y] of [[6, 15], [2, 17], [-2, 19], [-5, 22], [-9, 19], [-12, 20]]) g.set(x, y, FL);
      g.rect(-12, 20, -11, 21, FLL);
      g.set(-12, 21, K);
      g.row(23, -14, -10, FL);
      g.pts([[-16, 23], [-17, 22], [-18, 24]], FLL);
    }
  });

  mk('ergot-dancer', 'ergot dancer peasant with blackened hands and feet dancing plague rye spurs growing from the head twisted limbs holy fire', 16, 36, (g, r) => {
    const SK = hex('#c9b99a'),
      SH = hex('#b5a888'),
      BLK = hex('#1c1a1e'),
      RYE = hex('#b0923a');
    for (const [x, d] of [[5, -2], [7, 0], [10, 2]]) {
      g.line(x, 2, x + d, -5, RYE);
      g.pts([[x + d, -6], [x + d + (d < 0 ? -1 : 1), -4]], BLK);
    }
    if (!r) {
      g.man({ skin: SK, top: SH, legs: SK, shoe: false, coat: SH, coatLen: 4, face: 'hollow', arms: { l: 'up', r: 'down' }, hand: BLK });
      g.rect(4, 27, 11, 31, BLK);
      g.col(7, 27, 31, K);
      g.rect(-1, 2, 2, 5, BLK);
      g.rect(12, 18, 14, 22, BLK);
      g.pts([[3, 31], [12, 31]], BLK);
    } else {
      g.limb([[6, 22], [1, 26], [3, 30]], SK, 3);
      g.limb([[3, 28], [3, 32]], BLK, 3);
      g.row(33, 0, 5, BLK);
      g.limb([[9, 22], [15, 24], [13, 28]], SK, 3);
      g.limb([[13, 27], [14, 30], [17, 30]], BLK, 3);
      g.limb([[4, 13], [-2, 10], [-5, 15]], SH, 3);
      g.limb([[-5, 14], [-6, 19]], BLK, 2);
      g.fingers(-6, 20, 'd', BLK, 2);
      g.limb([[11, 13], [17, 10], [15, 3]], SH, 3);
      g.limb([[15, 4], [16, -1]], BLK, 2);
      g.fingers(16, -2, 'u', BLK, 2);
      g.man({ skin: SK, top: SH, legs: false, coat: SH, coatLen: 3, face: 'scream', arms: 'none', hx: 1 });
      g.pts([[12, 15], [13, 17], [12, 19], [3, 17]], BLK);
    }
  });

  mk('mushroom-patient', 'patient grown over with mushrooms sick man in a nightshirt fungus caps for a head gills for a mouth spores toadstools', 18, 36, (g, r) => {
    const NS = hex('#c9c6b4'),
      MC = hex('#b08a5a'),
      MW = hex('#d8cfb0');
    const cap = (x, y, w, c = MC) => {
      g.row(y, x + 2, x + w - 3, lite(c));
      g.row(y + 1, x + 1, x + w - 2, c);
      g.rect(x, y + 2, x + w - 1, y + 3, c);
      g.row(y + 4, x + 1, x + w - 2, dark(c));
      g.set(x + 2, y + 1, MW);
      if (w > 8) g.pts([[x + w - 4, y + 2], [x + 5, y + 2]], MW);
    };
    const shelf = (x, y, w, c = MC) => {
      g.row(y, x, x + w - 1, c);
      g.row(y + 1, x + 1, x + w - 2, dark(c));
      g.set(x, y, lite(c));
    };
    g.man({ skin: P.ASHEN, top: NS, robe: NS, tl: 10, ll: 12, face: r ? 'none' : 'dead', arms: r ? 'fwd' : 'down' });
    g.pts([[1, 33], [-1, 33], [14, 33], [16, 33], [5, 33], [10, 33]], MW);
    shelf(0, 13, 4);
    shelf(12, 17, 5);
    shelf(1, 24, 4, hex('#8a7a5a'));
    shelf(11, 27, 4);
    g.col(13, 20, 22, MW);
    cap(11, 16 + 3, 5, hex('#8a4a44'));
    if (!r) cap(1, -2, 14);
    else {
      g.rect(4, 3, 11, 9, P.MAW);
      for (let x = 4; x <= 11; x += 2) g.col(x, 3, 8 - (x % 4 ? 0 : 2), MW);
      g.row(10, 5, 10, dark(P.ASHEN));
      cap(-1, -5, 18);
      g.row(0, 1, 14, dark(MC));
      for (let x = 1; x <= 14; x += 2) g.set(x, 1, MW);
      shelf(-1, 19, 4);
      cap(12, 17, 5, hex('#8a4a44'));
      for (const [x, y] of [[-4, -3], [18, -6], [-6, 4], [20, 2], [-3, 9], [19, 10], [7, -9], [2, -8], [13, -8]]) g.set(x, y, MC);
    }
  });

  /* ================= VERMIN ================= */
  mk('mandrake-screamer', 'mandrake root that screams small root man with leaves on its head forked legs shriek folklore vermin', 14, 20, (g, r) => {
    const RT = hex('#a8855c');
    for (const [x, y] of r ? [[2, -5], [7, -7], [12, -5], [5, -6], [10, -6]] : [[3, -2], [7, -3], [10, -1]]) {
      g.line(6, 4, x, y, HERB);
      g.line(7, 4, x + 1, y, HERBD);
    }
    g.limb([[5, 12], [3, 14], [2, 16]], RT, 2);
    g.limb([[8, 12], [10, 14], [11, 16]], RT, 2);
    g.pts([[1, 17], [12, 17], [6, 15]], dark(RT));
    for (const v of [g, g.flip(13)]) {
      if (!r) v.limb([[3, 8], [1, 11]], RT, 2);
      else {
        v.limb([[3, 8], [0, 5], [0, 1]], RT, 2);
        v.pts([[-1, 0], [1, 0]], RT);
      }
    }
    g.ball(3, 4, 10, 13, RT);
    g.pts([[4, 11], [9, 12], [5, 5]], dark(RT));
    if (!r) {
      g.row(7, 4, 5, K);
      g.row(7, 8, 9, K);
      g.set(7, 10, K);
    } else {
      g.rect(4, 6, 5, 7, K);
      g.rect(8, 6, 9, 7, K);
      g.pts([[4, 6], [8, 6]], C.white);
      g.oval(5, 8, 8, 12, P.MAW);
      g.pts([[6, 8], [7, 8]], P.TOOTH);
      for (const [x, y] of [[-4, 6], [-5, 9], [-4, 12], [17, 6], [18, 9], [17, 12]]) g.set(x, y, P.GHL);
    }
  });

  mk('pill-beetle-of-teeth', 'beetle that rolls a pill of teeth dark blue scarab pushing a white ball made of molars that grins vermin', 20, 12, (g, r) => {
    const BT = hex('#22283a'),
      BN = P.TOOTH;
    g.ball(0, 1, 9, 10, BN, { dark: hex('#a39a78') });
    for (const [x, y] of [[3, 3], [6, 2], [2, 6], [5, 5], [7, 7], [4, 8]]) g.set(x, y, hex('#a39a78'));
    if (!r) {
      for (const [a, b, d, e] of [[12, 9, 11, 11], [15, 9, 15, 11], [17, 8, 18, 11]]) g.limb([[a, b], [d, e]], BT, 2);
      g.ball(10, 4, 18, 10, BT, { liteCol: hex('#3a4a6a') });
      g.col(14, 5, 9, K);
      g.rect(9, 6, 10, 8, K);
      g.line(10, 6, 8, 4, BT);
    } else {
      g.orb(2, 2, 5, 5, K, { white: P.YEL });
      g.maw(1, 6, 8, 8, { step: 2 });
      for (const [a, b, d, e] of [[12, 8, 10, 11], [15, 9, 15, 11], [17, 8, 19, 11]]) g.limb([[a, b], [d, e]], BT, 2);
      g.poly([[13, 5], [10, -2], [8, 1], [11, 6]], BT);
      g.poly([[15, 5], [20, -2], [22, 1], [17, 6]], BT);
      g.poly([[13, 4], [12, -3], [16, -4], [16, 4]], hex('#b9c0c8'));
      g.ball(11, 3, 17, 9, hex('#3a2a3a'));
      g.pts([[12, 5], [15, 5]], P.RED);
    }
  });

  mk('bezoar-walker', 'bezoar hairball that walks small matted ball of hair and stone on tiny legs stone teeth vermin', 16, 14, (g0, r) => {
    const HB = hex('#6a5238'),
      g = r ? g0.at(0, -2) : g0;
    for (const x of [3, 6, 9, 12]) {
      g.rect(x, 11, x + 1, r ? 15 : 13, hex('#3a2c20'));
      g.set(x - 1, r ? 15 : 13, hex('#3a2c20'));
    }
    g.ball(2, 2, 13, 11, HB);
    for (const [a, b, d, e] of [[3, 5, 8, 3], [5, 8, 11, 5], [4, 10, 10, 9], [9, 3, 12, 7]]) g.line(a, b, d, e, dark(HB));
    g.line(4, 4, 7, 6, lite(HB));
    const hairs = r ? [[1, 1, -2, -3], [5, 1, 4, -4], [10, 1, 11, -4], [14, 2, 17, -2], [1, 7, -3, 6], [14, 7, 18, 6], [8, 1, 8, -3]] : [[2, 3, 0, 1], [12, 2, 14, 0], [14, 8, 16, 9]];
    for (const [a, b, d, e] of hairs) g.line(a, b, d, e, HB);
    g.set(5, 4, GLASSL);
    if (r) {
      g.maw(3, 6, 12, 9, { teeth: P.ASHEN, step: 2 });
      g.pts([[5, 4], [8, 3], [11, 4]], P.YEL);
    }
  });

  mk('blade-box-on-legs', 'brass box of blades on legs bleeding instrument spring lancets flick out of the slots small scuttling surgical vermin', 16, 12, (g0, r) => {
    const g = r ? g0.at(0, -2) : g0;
    for (const v of [g, g.flip(15)])
      for (let i = 0; i < 2; i++) v.limb([[3, 8], [0 - i, 6 + i * 2], [-1 - i * 2, r ? 14 : 12]], BRASS, 2);
    if (r)
      for (let x = 5; x <= 10; x++) {
        g.line(x, 3, x - 2 + (x - 7) / 2, -3, x % 2 ? STEEL : lite(STEEL));
        g.line(x - 2 + (x - 7) / 2, -3, x - 5 + (x - 7), -5, lite(STEEL));
      }
    g.box(3, 3, 12, 9, BRASS);
    g.row(5, 5, 10, K);
    g.row(7, 5, 10, K);
    g.line(11, 3, 14, 0, IRON);
    g.rect(14, -1, 15, 0, IRON);
    if (!r) g.pts([[6, 5], [9, 7]], STEEL);
    else g.pts([[6, 7], [9, 7]], P.RED);
  });

  mk('theriac-viper-knot', 'knot of vipers out of the theriac jar white drug pot with a blue band snakes tangled together hissing vermin', 16, 20, (g, r) => {
    const CER = hex('#d2cbb4'),
      VIP = hex('#5a6a3a'),
      VD = hex('#3a4628');
    const snake = (pts) => {
      g.tent(pts, 1.3, VIP, VD, 1.1);
      const p = curve(pts, 6);
      for (let i = 3; i < p.length - 3; i += 4) g.set(p[i][0], p[i][1], VD);
      const [x, y] = pts[pts.length - 1],
        d = x < 8 ? -1 : 1;
      g.rect(x - 1, y - 1, x + 1, y, VIP);
      g.set(x, y - 1, P.YEL);
      g.set(x + d * 2, y, P.RED);
      g.set(x + d * 3, y - 1, P.RED);
    };
    g.rect(3, 6, 12, 8, CER);
    g.rect(4, 9, 11, 14, CER);
    g.rect(3, 15, 12, 17, CER);
    g.col(3, 6, 8, lite(CER));
    g.col(4, 9, 14, lite(CER));
    g.rect(4, 11, 11, 12, BOTB);
    g.row(18, 4, 11, dark(CER));
    if (!r) {
      g.tent([[10, 6], [14, 5], [15, 9]], 1.1, VIP, VD, 0.7);
      snake([[8, 5], [4, 5], [0, 7]]);
      g.rect(4, 2, 13, 4, CER);
      g.row(2, 4, 13, lite(CER));
      g.rect(8, 1, 9, 1, CER);
    } else {
      g.rect(14, 16, 21, 18, CER);
      g.row(16, 14, 21, lite(CER));
      snake([[6, 5], [2, 2], [-3, 4], [-6, 1]]);
      snake([[7, 4], [4, -1], [3, -6], [-1, -9]]);
      snake([[8, 4], [8, -3], [10, -8], [7, -12]]);
      snake([[9, 4], [12, -1], [15, -5], [14, -10]]);
      snake([[10, 5], [14, 3], [18, 3], [21, -1]]);
      g.ball(4, 1, 11, 7, VIP, { dark: VD });
      g.pts([[6, 3], [9, 5], [7, 6]], VD);
    }
  });

  mk('pill-swarm', 'pills with legs swarm of little round pills and pastilles marching white red gold black with teeth vermin', 30, 8, (g, r) => {
    const cols = [LABEL, hex('#8a4a44'), BRASS, LABEL, LEECH, hex('#8fa6a0'), LABEL];
    cols.forEach((c, i) => {
      const x = i * 4 + (i % 2),
        up = r ? (i % 3 === 1 ? 4 : 2) : 0,
        y = 3 - up + (i % 2);
      g.rect(x, y + 4, x, 8, IRON);
      g.rect(x + 3, y + 4, x + 3, 8, IRON);
      g.oval(x, y, x + 3, y + 3, c);
      g.set(x + 1, y, lite(c));
      if (!r) g.set(x + 1, y + 1, c === LEECH ? P.GHL : K);
      else {
        g.row(y + 2, x, x + 3, K);
        g.set(x + 1, y + 2, P.TOOTH);
        g.set(x + 1, y + 1, c === LEECH ? P.YEL : P.RED);
      }
    });
  });

  mk('bottle-imp', 'imp in the corked bottle small dark devil shut in green glass horns yellow eyes pops the cork and climbs out folklore vermin', 14, 20, (g, r) => {
    const IMP = hex('#2a1f2a'),
      IL = hex('#4a3a4a');
    g.rect(2, 6, 11, 17, BOTG);
    g.row(5, 3, 10, BOTG);
    g.rect(5, 1, 8, 4, BOTG);
    g.row(0, 4, 9, lite(BOTG));
    g.col(3, 7, 15, lite(BOTG));
    g.row(17, 2, 11, dark(BOTG));
    if (!r) {
      g.rect(5, -2, 8, 0, CORK);
      g.ball(4, 8, 9, 15, IMP);
      g.pts([[4, 7], [9, 7]], IMP);
      g.pts([[5, 10], [8, 10]], P.YEL);
      g.pts([[3, 12], [10, 12]], IL);
    } else {
      g.rect(13, -9, 15, -7, CORK);
      g.pts([[11, -5], [12, -6]], P.GHL);
      g.rect(5, 8, 8, 15, IMP);
      g.tent([[8, -9], [5, -3], [6.5, 3]], 2.8, IMP, K, 1);
      g.limb([[5, -6], [1, -3], [3, 0]], IMP, 2);
      g.fingers(3, 1, 'd', IL, 1);
      g.limb([[10, -7], [14, -10], [16, -5]], IMP, 2);
      g.fingers(16, -4, 'd', IL, 1);
      g.ball(4, -17, 12, -9, IMP, { liteCol: IL });
      g.line(5, -16, 3, -20, IMP);
      g.line(11, -16, 13, -20, IMP);
      g.pts([[6, -14], [7, -13], [10, -14], [9, -13]], P.YEL);
      g.row(-11, 6, 10, P.TOOTH);
    }
  });

  return out;
};
