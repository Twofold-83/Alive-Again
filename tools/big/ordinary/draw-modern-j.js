/* Ordinary: modern, part j — the kitchen that cooks by itself (the fryer, the coffee machines, the cooker, the hob,
 * the kettle, the two big fridges), what hangs on the outside wall (the heat pump, the battery, the charger), what
 * you ride and row, and what stands and trundles in the street (the checkout, the lockers, the robot, the drone).
 * On: a cold or coloured glow, steam, a blur — never a readable word. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots } = H;

  const BLK = P.BLACKP,
    CHAR = hex('#403e49'), // black plastic where the light catches it
    LIFT = hex('#5c5a66'), // ...and its edges
    PIT = hex('#17151b'), // a recess, a hole
    WHT = hex('#cbc7ba'), // white plastic, a little yellowed
    ALU = hex('#9a9da3'),
    OFF = P.SCREEN,
    GLINT = hex('#3c4c54'),
    COLD = hex('#8fb7c6'), // a screen that is on
    PALE = hex('#c5d8d8'), // ...and the bright patches on it
    BLAZE = hex('#e6e6d6'), // a lamp that is on
    AIR = hex('#58798a'), // cold light in the air
    HALO = hex('#a9ab9c'), // a lamp's light in the air
    RED = hex('#b8443a'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    ORA = hex('#d08238'),
    BLUE = hex('#5f93c4'),
    HAZE = hex('#8d8a84'),
    STEAM = hex('#b4b6b0'),
    GRAPH = hex('#44454d'), // graphite steel
    INOX = hex('#8e9198'), // brushed steel
    CARD = hex('#9a7a52'), // cardboard
    ST = P.STEEL;
  /* A picture that has light, steam or a blur around it finishes itself (shade, outline), draws that afterwards so
   * that it stays soft, and returns false. The canvas's own shade() and outline() do not know about the extra room
   * of `u` and `su`, so the same two passes are done here through get and set, which do. */
  const fin = (c) => {
    const R = 70;
    for (let y = -R; y < 2 * R; y++)
      for (let x = 2 * R; x >= -R; x--) {
        const p = c.get(x, y);
        if (!p || c.get(x + 1, y)) continue;
        if (p !== K) c.set(x, y, mix(p, 0.72));
        break;
      }
    const edge = [];
    for (let y = -R; y < 2 * R; y++)
      for (let x = -R; x < 2 * R; x++)
        if (!c.get(x, y) && (c.get(x - 1, y) || c.get(x + 1, y) || c.get(x, y - 1) || c.get(x, y + 1))) edge.push(x, y);
    dots(c, K, edge);
  };
  /** Specks of light, steam or haze on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };

  /** A thin wheel: a ring of col round cx, cy. */
  const ring = (c, cx, cy, r, col) => {
    for (let a = 0; a < 64; a++) c.set(cx + Math.cos((a * Math.PI) / 32) * r, cy + Math.sin((a * Math.PI) / 32) * r, col);
  };
  /** The blur of a turning wheel inside its tyre. */
  const whirl = (c, cx, cy, r, col = hex('#7d8086')) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r + 0.3 && (x + y) % 2 === 0) c.set(x, y, col);
  };

  /** A patio heater's warmth: a shimmer pouring down from under the shade, round the pole. */
  const glowDown = (c) => {
    air(c, hex('#e0b070'), [1, 5, 8, 5, 0, 4, 9, 4, 2, 6, 7, 6]);
    for (let y = 7; y <= 22; y++) {
      const k = y % 4;
      air(c, y < 13 ? hex('#c9a070') : hex('#a08a78'), [k < 2 ? 1 : 2, y, k < 2 ? 8 : 7, y]);
      if (y % 3 === 0) air(c, hex('#a08a78'), [k < 2 ? -1 : 0, y, k < 2 ? 10 : 9, y]);
    }
  };

  /* ---------- the kitchen that cooks by itself ---------- */
  add('air-fryer', {
    f(c, used) {
      const pal = {
        l: LIFT,
        c: CHAR,
        b: BLK,
        k: OFF,
        g: GLINT,
        s: hex('#312f38'),
        h: hex('#6a6870'),
        H: hex('#8c8a90'),
        O: ORA,
        o: hex('#e8b46a'),
        n: PIT,
        y: hex('#c09a44'),
        Y: hex('#dcc070'),
        m: hex('#55535c'),
      };
      if (!used)
        return void art(c, 1, 1, ['.lccccb.', 'lkgkkkcb', 'cccccccb', 'cccccccb', 'ssssssss', 'lccccccb', 'cchHHhcb', 'ccchhccb', '.bbbbbb.'], pal);
      /* the basket drawn out towards you, full of chips */
      art(
        c,
        1,
        4,
        ['.lccccb.', 'lOoOOocb', 'cccccccb', 'cccccccb', 'cnnnnnnb', 'myYyYyYm', 'mYyYyyym', 'lccccccb', 'cchHHhcb', 'ccchhccb', '.bbbbbb.'],
        pal,
      );
      dots(c, blend(CHAR, STEAM, 0.55), [3, 7, 6, 6]);
      fin(c);
      air(c, STEAM, [3, 2, 4, 1, 6, 2, 7, 0, 2, 0]);
      return false;
    },
    us: [10, 16],
    s(c, used) {
      const pal = { l: LIFT, c: CHAR, b: BLK, k: used ? ORA : OFF, s: hex('#312f38'), h: hex('#6a6870'), H: hex('#8c8a90') };
      art(c, 1, 1, ['...lccb.', '..kccccb', '..cccccb', '..cccccb', '..sccccb', '..lccccb', '..lccccb', '..cccccb', '..bbbbb.'], pal);
      if (!used) return void dots(c, pal.H, [1, 7, 2, 7]); // the handle
      const y = hex('#c09a44'),
        Y = hex('#dcc070');
      c.rect(0, 6, 2, 9, hex('#55535c')); // the basket
      dots(c, Y, [0, 5, 2, 5, 1, 4]);
      dots(c, y, [1, 5, 0, 4, 2, 4]);
      c.rect(-1, 5, -1, 9, CHAR); // the drawer's front
      c.set(-1, 5, LIFT);
      dots(c, pal.H, [-2, 7, -3, 7]);
      fin(c);
      air(c, STEAM, [1, 2, 0, 1, 2, 0, 1, -1, -1, 2, 0, -2]);
      return false;
    },
    su: [4, 4, 0],
  });

  add('pod-coffee-machine', {
    f(c, used) {
      const G = hex('#74767c'),
        CUP = hex('#d0ccbe'),
        COF = hex('#8a5a34'),
        pal = {
          S: P.CHROME,
          l: L(G),
          g: G,
          d: D(G),
          n: PIT,
          s: hex('#3a3940'),
          w: D(CUP),
          W: CUP,
          t: hex('#55565c'),
          T: ALU,
          A: used ? GRN : mix(GRN, 0.45),
          C: COF,
        };
      art(
        c,
        1,
        1,
        used
          ? ['..SS..', '.lggd.', '.gggd.', '.gAgd.', '.nssn.', '.nnCn.', '.nWCn.', '.nwwn.', 'tTTTTt']
          : ['..SS..', '.lggd.', '.gggd.', '.gAgd.', '.nssn.', '.nnnn.', '.nWWn.', '.nwwn.', 'tTTTTt'],
        pal,
      );
      if (!used) return;
      dots(c, hex('#6e6f70'), [2, 6]); // steam in the dark under the spout
      dots(c, blend(G, STEAM, 0.6), [2, 4]);
      fin(c);
      air(c, STEAM, [3, -1, 2, -2, 3, -3]);
      return false;
    },
    u: [0, 3, 0],
    s(c, used) {
      const G = hex('#74767c'),
        CUP = hex('#d0ccbe'),
        TANK = hex('#7f98a2'),
        pal = {
          S: P.CHROME,
          l: L(G),
          g: G,
          d: D(G),
          s: hex('#3a3940'),
          w: D(CUP),
          W: CUP,
          t: hex('#55565c'),
          T: ALU,
          k: TANK,
          K: blend(TANK, C.white, 0.35),
          a: hex('#5d7f8c'),
          C: hex('#8a5a34'),
        };
      /* the head over the cup, the tank of water behind */
      art(
        c,
        1,
        1,
        used
          ? ['..SSS...', '.lggggKk', '.gggggkk', '.ggggdkk', '..s.gdaa', '..C.gdaa', '.WC.gdaa', '.ww.gdaa', 'tTTTTTdd']
          : ['..SSS...', '.lggggKk', '.gggggkk', '.ggggdkk', '..s.gdaa', '....gdaa', '.WW.gdaa', '.ww.gdaa', 'tTTTTTdd'],
        pal,
      );
      if (!used) return;
      dots(c, GRN, [2, 4]);
      fin(c);
      air(c, STEAM, [1, 5, 1, 3, 0, 1, 1, -1, 0, -2]);
      return false;
    },
    sw: 10,
    su: [1, 3, 0],
  });

  add('espresso-machine-bean-to-cup', {
    f(c, used) {
      const HOP = hex('#57505a'),
        BEAN = hex('#6a4630'),
        CUP = hex('#d0ccbe'),
        pal = {
          h: HOP,
          H: L(HOP),
          B: BEAN,
          n: PIT,
          S: P.CHROME,
          s: ST,
          D: D(ST),
          c: CHAR,
          b: BLK,
          l: LIFT,
          k: used ? COLD : OFF,
          g: used ? PALE : GLINT,
          w: D(CUP),
          W: CUP,
          T: ALU,
          t: hex('#5a4638'),
          x: D(BEAN),
          C: hex('#9a6a3a'),
          o: hex('#6a4426'),
        };
      /* the hopper of beans, the screen and the knob, two spouts over the cup, the wand at the side, the grounds */
      art(
        c,
        1,
        1,
        used
          ? [
              '.hHHHHh..',
              '.hxBxBh..',
              'SSSSSSSS.',
              'lgkkcccb.',
              'ckkgcSDbS',
              'ccSssScbs',
              'cnsnnsnbs',
              'cnCnnCnbD',
              'cnWooWnb.',
              'cnwwwwnb.',
              'TtTTtTTt.',
            ]
          : [
              '.hHHHHh..',
              '.hxBxBh..',
              'SSSSSSSS.',
              'lgkkcccb.',
              'ckkkcSDbS',
              'ccSssScbs',
              'cnsnnsnbs',
              'cnnnnnnbD',
              'cnWWWWnb.',
              'cnwwwwnb.',
              'TtTTtTTt.',
            ],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, STEAM, [10, 9, 11, 9, 12, 8, 11, 10, 12, 10, 13, 9, 12, 6, 13, 7, 13, 4]); // the wand hissing
      return false;
    },
    u: [0, 0, 3],
    s(c, used) {
      const HOP = hex('#57505a'),
        BEAN = hex('#6a4630'),
        CUP = hex('#d0ccbe'),
        pal = {
          h: HOP,
          H: L(HOP),
          B: BEAN,
          x: D(BEAN),
          S: P.CHROME,
          s: ST,
          D: D(ST),
          c: CHAR,
          b: BLK,
          l: LIFT,
          k: used ? COLD : OFF,
          w: D(CUP),
          W: CUP,
          T: ALU,
          t: hex('#5a4638'),
          C: hex('#9a6a3a'),
        };
      art(
        c,
        1,
        1,
        [
          '....hHHh.',
          '....hBxh.',
          '.SSSSSSSS',
          '.klccccbb',
          '.kcccccbb',
          'SSSScccbb',
          's.s.cccbb',
          used ? 'D.C.cccbb' : 'D...cccbb',
          used ? '.WC.cccbb' : '.WW.cccbb',
          '.ww.cccbb',
          'tTTTccbbb',
        ],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, STEAM, [-1, 9, -2, 9, -1, 10, -3, 8, -2, 7, -3, 6, -2, 4]);
      return false;
    },
    su: [3, 0, 0],
  });

  add('multicooker-pressure', {
    f(c, used) {
      const LID = hex('#34323a'),
        pal = {
          v: hex('#55535c'),
          V: hex('#7a7880'),
          k: LID,
          l: LIFT,
          b: BLK,
          S: L(INOX),
          s: INOX,
          D: D(INOX),
          n: used ? hex('#3a2a22') : OFF,
          g: used ? ORA : GLINT,
          o: used ? hex('#e8b46a') : OFF,
          A: used ? RED : mix(RED, 0.45),
          h: ALU,
          H: D(ALU),
        };
      /* the locked lid and its valve, the steel pot with its little display, the ladle in its holder */
      art(c, 1, 1, ['...Vv...', '.lkkkb.h', 'lkkkkkbh', 'SsssssDh', 'SsgonsDh', 'SsnnnsDh', 'SssAssDH', '.bbbbb..'], pal);
      if (!used) return;
      fin(c);
      /* the jet from the valve */
      air(c, BLAZE, [4, 0, 4, -1]);
      air(c, STEAM, [5, -2, 4, -2, 4, -3, 5, -4, 3, -4, 4, -5, 6, -5, 3, -6, 5, -6, 2, -5]);
      return false;
    },
    u: [0, 6, 0],
  });

  add('induction-hob-portable', {
    f(c, used) {
      const pal = {
        S: L(INOX),
        s: INOX,
        d: D(INOX),
        h: BLK,
        k: BLK,
        g: CHAR,
        G: LIFT,
        r: used ? hex('#e0483a') : mix(RED, 0.4),
        w: used ? hex('#d8d6c8') : L(INOX),
      };
      /* the pan on the black glass, the touch controls along the front */
      art(c, 1, 1, ['.wSSSShh', '.sssssd.', '.dsssd..', 'GggggggG', 'krkrkkrk'], pal);
      if (!used) return;
      dots(c, hex('#e8e6da'), [3, 1, 5, 1]); // bubbles at the rim
      fin(c);
      air(c, STEAM, [3, 0, 5, -1, 4, -2, 6, 0, 3, -3]);
      air(c, mix(RED, 0.75), [0, 6, 9, 6]);
      return false;
    },
    h: 7,
    u: [0, 3, 0],
    s(c, used) {
      const pal = { S: L(INOX), s: INOX, d: D(INOX), h: BLK, g: CHAR, G: LIFT, k: BLK, r: used ? hex('#e0483a') : mix(RED, 0.4) };
      art(c, 1, 1, ['.SSSSS.', '.sshsd.', '.dssd..', 'GgggggG', 'rkkkkkk'], pal); // the handle towards you
      if (!used) return;
      dots(c, hex('#e8e6da'), [3, 1, 4, 1]);
      fin(c);
      air(c, STEAM, [3, 0, 4, -1, 3, -2, 5, 0, 4, -3]);
      return false;
    },
    sw: 9,
    sh: 7,
    su: [0, 3, 0],
  });

  add('smart-kettle-glass', {
    f(c, used) {
      const GL = hex('#a3b6b8'),
        WA = hex('#7f9ba6'),
        pal = {
          S: P.CHROME,
          s: ST,
          g: GL,
          G: blend(GL, C.white, 0.5),
          H: CHAR,
          h: BLK,
          w: used ? hex('#6f9fd0') : WA,
          W: used ? hex('#8dbbe0') : blend(WA, C.white, 0.25),
          x: used ? hex('#a9d2ee') : WA,
          f: used ? hex('#dfeef2') : hex('#c9c8bc'),
          k: BLK,
          c: CHAR,
          A: used ? hex('#a9d2ee') : GLINT,
          B: used ? hex('#8dbbe0') : ST,
        };
      /* the glass jug, spout to the left; flakes of scale in the water; the base with its buttons */
      art(
        c,
        1,
        1,
        used
          ? ['.SSSS..', 'sgGggHH', '.fGgf.H', '.WfWW.H', '.wWfw.H', '.xfxxHH', '.BBBB..', 'ckAkAk.']
          : ['.SSSS..', 'sgGggHH', '.gGgg.H', '.WWWW.H', '.wWww.H', '.wwfwHH', '.BBBB..', 'ckAkkk.'],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, STEAM, [0, 1, -1, 0, 0, -1, -1, -2, 1, -2, 0, -3]);
      air(c, mix(BLUE, 0.8), [0, 6, 0, 8, 7, 7]);
      return false;
    },
    u: [2, 3, 0],
    s(c, used) {
      const GL = hex('#a3b6b8'),
        WA = hex('#7f9ba6'),
        pal = {
          S: P.CHROME,
          s: ST,
          n: hex('#5a6a70'),
          g: GL,
          G: blend(GL, C.white, 0.5),
          w: used ? hex('#6f9fd0') : WA,
          W: used ? hex('#8dbbe0') : blend(WA, C.white, 0.25),
          x: used ? hex('#a9d2ee') : WA,
          f: used ? hex('#dfeef2') : hex('#c9c8bc'),
          k: BLK,
          c: CHAR,
          A: used ? hex('#a9d2ee') : GLINT,
          B: used ? hex('#8dbbe0') : ST,
        };
      art(
        c,
        1,
        1,
        used
          ? ['.SSSS.', '.gnng.', '.fGgf.', '.WfWW.', '.wWfw.', '.xfxx.', '.BBBB.', 'ckAkkc']
          : ['.SSSS.', '.gnng.', '.gGgg.', '.WWWW.', '.wWww.', '.wfww.', '.BBBB.', 'ckAkkc'],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, STEAM, [3, 0, 4, -1, 3, -2, 4, -3]);
      air(c, mix(BLUE, 0.8), [0, 6, 7, 7]);
      return false;
    },
    sw: 8,
    su: [0, 3, 0],
  });

  add('smart-fridge-screen', {
    f(c, used) {
      const SM = blend(INOX, K, 0.13); // fingerprints
      c.rect(1, 1, 14, 27, INOX);
      c.row(1, 1, 14, L(INOX));
      c.col(1, 1, 27, L(INOX));
      c.col(4, 3, 25, blend(INOX, C.white, 0.1)); // the brushing
      c.col(12, 20, 26, blend(INOX, C.white, 0.1));
      c.row(28, 1, 14, BLK); // the plinth and its grille
      dots(c, LIFT, [3, 28, 5, 28, 7, 28, 9, 28, 11, 28]);
      c.col(7, 2, 27, D(INOX)); // between the doors
      c.col(8, 8, 19, L(P.CHROME)); // the right door's handle
      c.set(8, 19, D(ST));
      dots(c, SM, [3, 12, 4, 13, 3, 14, 5, 13, 11, 21, 12, 21, 12, 22]);
      /* the water dispenser */
      c.rect(10, 14, 13, 18, PIT);
      c.row(14, 10, 13, hex('#2e2c35'));
      dots(c, P.CHROME, [11, 15, 12, 15]);
      c.row(18, 10, 13, ALU);
      /* the screen */
      c.rect(10, 4, 13, 11, used ? COLD : OFF);
      if (used) {
        c.rect(10, 4, 13, 6, hex('#566a70')); // a picture of food
        dots(c, hex('#b8664a'), [11, 5, 12, 5, 11, 6]);
        dots(c, hex('#86a060'), [12, 4, 13, 5]);
        dots(c, hex('#d6cc9a'), [10, 6, 13, 6]);
        dots(c, hex('#dcd29c'), [10, 8, 11, 8, 13, 10]); // notes
        dots(c, PALE, [13, 8, 10, 10, 11, 10, 12, 11]);
      } else dots(c, GLINT, [10, 5, 11, 4, 10, 4]);
      if (!used) {
        c.col(6, 8, 19, L(P.CHROME)); // the left door's handle
        c.set(6, 19, D(ST));
        return;
      }
      /* the left door ajar: it comes towards you, and the cold light out of the gap */
      c.rect(0, 2, 5, 28, INOX);
      c.col(0, 2, 28, L(INOX));
      c.row(2, 0, 5, L(INOX));
      c.col(3, 4, 26, blend(INOX, C.white, 0.1));
      dots(c, SM, [2, 13, 3, 14, 2, 15, 1, 14]);
      c.col(4, 9, 20, L(P.CHROME));
      c.set(4, 20, D(ST));
      c.col(5, 2, 28, D(INOX));
      c.col(6, 1, 27, hex('#e2ecea'));
      c.col(7, 2, 27, hex('#a9cbd6'));
      dots(c, hex('#a9cbd6'), [8, 3, 8, 6, 8, 22, 8, 25, 9, 24]);
      fin(c);
      air(c, AIR, [6, -1, 8, -1]);
      return false;
    },
    u: [1, 1, 0],
    s(c, used) {
      const FL = blend(INOX, K, 0.2);
      c.rect(3, 1, 12, 27, FL);
      c.row(1, 3, 12, INOX);
      c.col(4, 2, 27, blend(FL, C.white, 0.12));
      c.row(28, 3, 12, BLK);
      dots(c, CHAR, [10, 21, 11, 21, 10, 23, 11, 23, 10, 25, 11, 25]); // the vent at the back
      if (!used) {
        c.col(2, 1, 27, L(INOX)); // the doors, edge on
        c.col(3, 1, 27, D(FL));
        c.col(1, 8, 19, P.CHROME); // a handle
        return;
      }
      c.col(3, 1, 27, hex('#e2ecea'));
      c.line(2, 1, 0, 27, L(INOX)); // the door standing a little open
      c.line(1, 1, -1, 27, INOX);
      dots(c, P.CHROME, [-1, 11, -1, 12, -1, 13, -1, 14, -1, 15]);
      fin(c);
      air(c, COLD, [-2, 5, -2, 7, -3, 9]); // the screen's light
      air(c, AIR, [-3, 4, -4, 6, -3, 7, -4, 9, -4, 11, -4, 22, -3, 25, -4, 27]);
      return false;
    },
    sw: 14,
    su: [5, 0, 0],
  });

  add('american-fridge-double', {
    f(c, used) {
      const IN = hex('#d3dcd6'), // the lit lining
        ICE = hex('#b9d0d8'),
        SHELF = hex('#8fa9b0'),
        LINER = hex('#c2c4b8');
      c.rect(1, 1, 20, 27, GRAPH);
      c.row(1, 1, 20, L(GRAPH));
      c.col(1, 1, 27, L(GRAPH));
      c.row(28, 1, 20, BLK);
      dots(c, LIFT, [3, 28, 5, 28, 7, 28, 14, 28, 16, 28, 18, 28]);
      if (!used) {
        c.col(10, 2, 27, D(GRAPH));
        c.col(11, 2, 27, L(GRAPH));
        for (const x of [9, 12]) (c.col(x, 6, 20, ALU), c.set(x, 6, L(ALU)), c.set(x, 20, D(ALU))); // the long bar handles
        c.line(15, 3, 18, 9, blend(GRAPH, C.white, 0.09)); // a sheen
        c.line(16, 3, 19, 9, blend(GRAPH, C.white, 0.09));
        /* ice and water */
        c.rect(3, 9, 7, 15, hex('#5a5b63'));
        c.rect(4, 11, 6, 14, PIT);
        dots(c, GLINT, [4, 10, 5, 10]);
        c.set(5, 11, ALU);
        c.row(14, 4, 6, hex('#77787e'));
        dots(c, D(GRAPH), [16, 18, 17, 19, 17, 20]); // a dent
        dots(c, L(GRAPH), [15, 19, 16, 20]);
        return;
      }
      /* both doors open: the freezer on the left, the fridge on the right, crowded */
      c.rect(2, 2, 19, 26, IN);
      c.rect(2, 2, 9, 26, blend(IN, ICE, 0.6));
      c.col(10, 2, 26, hex('#9a9f9b'));
      c.row(2, 2, 19, hex('#eef2ea')); // the lamp
      for (const y of [8, 13, 18, 23]) c.row(y, 2, 9, SHELF);
      for (const y of [7, 12, 17]) c.row(y, 11, 19, SHELF);
      const box = (x0, y0, x1, y1, col) => (c.rect(x0, y0, x1, y1, col), c.row(y0, x0, x1, blend(col, C.white, 0.3)));
      box(3, 5, 5, 7, hex('#8fa3b4')); // frozen boxes and bags
      box(7, 6, 8, 7, hex('#a88f8a'));
      box(2, 10, 4, 12, hex('#7f9a80'));
      box(6, 11, 8, 12, hex('#b0a98a'));
      box(3, 15, 6, 17, hex('#9aa6b8'));
      box(8, 16, 9, 17, hex('#9a7f84'));
      box(2, 20, 5, 22, hex('#b4b9b4'));
      box(7, 21, 8, 22, hex('#86a0a4'));
      dots(c, hex('#eef4f2'), [2, 4, 3, 4, 9, 9, 8, 14, 2, 14, 9, 19, 5, 24, 6, 25, 3, 25, 8, 24]); // frost
      box(12, 4, 13, 6, hex('#c9c6ba')); // milk
      c.col(15, 4, 6, hex('#a8843c')); // juice
      c.col(16, 5, 6, hex('#5c7a4a'));
      box(18, 5, 19, 6, hex('#9a4a3e')); // a jar
      box(11, 10, 13, 11, hex('#8e9198')); // a pan
      box(15, 10, 16, 11, hex('#7f9a56'));
      box(18, 9, 19, 11, hex('#b89a4a'));
      box(12, 15, 14, 16, hex('#b8ae96')); // eggs
      box(16, 14, 17, 16, hex('#6f86a6'));
      c.set(19, 16, hex('#9a4a3e'));
      c.rect(11, 19, 19, 25, blend(IN, hex('#8fa98a'), 0.45)); // the salad drawers
      c.row(22, 11, 19, SHELF);
      c.col(15, 19, 25, SHELF);
      dots(c, hex('#6f8f56'), [12, 20, 13, 21, 17, 20, 18, 21, 12, 24, 16, 24]);
      dots(c, hex('#b8664a'), [17, 24, 18, 23]);
      /* the doors, swung right out, their racks full */
      for (const [x0, x1, xe] of [
        [-4, 0, -4],
        [21, 25, 25],
      ]) {
        c.rect(x0, 1, x1, 28, LINER);
        c.col(xe, 1, 28, GRAPH);
        c.row(1, x0, x1, L(GRAPH));
        const a = xe < 0 ? x0 + 1 : x0,
          b = xe < 0 ? x1 : x1 - 1;
        for (const y of [9, 16, 23]) {
          c.row(y, a, b, hex('#9a9f9b'));
          c.row(y + 1, a, b, D(LINER));
        }
        dots(c, hex('#5c7a4a'), [a, 7, a, 8, a + 2, 21, a + 2, 22]);
        dots(c, hex('#a8843c'), [a + 2, 7, a + 2, 8, a, 14, a, 15]);
        dots(c, hex('#9a4a3e'), [a + 3, 15, a + 1, 22]);
        dots(c, hex('#c9c6ba'), [a + 1, 13, a + 1, 14, a + 1, 15, a + 3, 6, a + 3, 7, a + 3, 8]);
      }
      for (let x = 2; x <= 9; x++) for (let y = 25; y <= 28; y++) if ((x + y) % 2 === 0) c.set(x, y, hex('#dfe8e6')); // the frost breath, falling
      fin(c);
      air(c, hex('#aebcbc'), [-6, 27, -5, 25, -6, 22, -5, 28, 26, 27, 27, 25]);
      return false;
    },
    u: [6, 0, 7],
    s(c, used) {
      const FL = blend(GRAPH, K, 0.22),
        LINER = hex('#c2c4b8');
      c.rect(3, 1, 14, 27, FL);
      c.row(1, 3, 14, GRAPH);
      c.col(4, 2, 27, blend(FL, C.white, 0.1));
      c.row(28, 3, 14, BLK);
      dots(c, CHAR, [12, 20, 13, 20, 12, 22, 13, 22, 12, 24, 13, 24]);
      if (!used) {
        c.col(2, 1, 27, L(GRAPH));
        c.col(3, 1, 27, D(FL));
        c.col(1, 6, 20, ALU);
        return;
      }
      /* a door open: its inside, the racks and the bottles, the light out of the fridge */
      c.col(3, 2, 26, hex('#e2ecea'));
      c.rect(-7, 1, 2, 27, LINER);
      c.frame(-7, 1, 2, 27, GRAPH);
      c.row(1, -7, 2, L(GRAPH));
      for (const y of [9, 16, 23]) {
        c.row(y, -6, 1, hex('#9a9f9b'));
        c.row(y + 1, -6, 1, D(LINER));
      }
      dots(c, hex('#5c7a4a'), [-5, 6, -5, 7, -5, 8, -1, 21, -1, 22]);
      dots(c, hex('#a8843c'), [-3, 7, -3, 8, -5, 14, -5, 15, 0, 14, 0, 15]);
      dots(c, hex('#9a4a3e'), [-1, 8, -3, 15, -4, 22, -4, 21]);
      dots(c, hex('#d8d6ca'), [0, 6, 0, 7, 0, 8, -2, 13, -2, 14, -2, 15, -6, 21, -6, 22]);
      fin(c);
      air(c, hex('#aebcbc'), [-9, 27, -10, 25, -9, 22, -10, 28, -9, 19]);
      return false;
    },
    sw: 16,
    su: [11, 0, 0],
  });

  /* ---------- on the outside wall ---------- */
  add('heat-pump-outdoor', {
    f(c, used) {
      const HP = hex('#9c9e9f'),
        CONC = hex('#807d78'),
        DARK = hex('#2c2e34');
      c.rect(1, 11, 14, 12, CONC); // the pad
      c.row(11, 1, 14, L(CONC));
      dots(c, D(CONC), [4, 12, 9, 12, 13, 12]);
      dots(c, BLK, [3, 10, 12, 10]); // the feet
      dots(c, hex('#8a6a3a'), [5, 10, 8, 10, 9, 10, 1, 10]); // leaves blown under it
      dots(c, hex('#6a4a2c'), [6, 10, 10, 10, 14, 10]);
      dots(c, hex('#a08a4a'), [7, 10]);
      c.rect(2, 1, 13, 9, HP);
      c.row(1, 2, 13, L(HP));
      c.col(2, 1, 9, L(HP));
      c.row(9, 2, 13, D(HP));
      c.oval(3, 2, 9, 8, DARK); // the fan behind its grille
      if (used) H.spin(c, 6, 5, 3, hex('#8f9298'));
      for (const y of [3, 5, 7]) for (let x = 3; x <= 9; x++) if (c.get(x, y) !== HP && (!used || x % 2)) c.set(x, y, hex('#62646b'));
      c.set(6, 5, ALU);
      dots(c, C.paper, [11, 2, 12, 2]); // a plate
      for (const y of [4, 6, 8]) c.row(y, 11, 12, D(HP)); // the fins
      dots(c, hex('#7a5a40'), [13, 8, 10, 9]); // rust
      if (!used) return;
      dots(c, hex('#e4ecea'), [11, 5, 12, 7, 11, 3, 4, 1, 8, 1, 12, 1, 2, 4]); // frost
      fin(c);
      air(c, hex('#aebcbc'), [0, 3, -1, 1, 1, -1, 3, -1, 6, -2, 9, -1, 15, 2, 16, 0, 14, -1, -1, 6, 16, 5]); // cold vapour
      return false;
    },
    u: [2, 2, 2],
    s(c, used) {
      const HP = hex('#9c9e9f'),
        CONC = hex('#807d78'),
        LAG = hex('#c9c5b8');
      c.rect(1, 11, 8, 12, CONC);
      c.row(11, 1, 8, L(CONC));
      dots(c, BLK, [2, 10, 6, 10]);
      dots(c, hex('#8a6a3a'), [3, 10, 5, 10, 8, 10]);
      dots(c, hex('#6a4a2c'), [4, 10]);
      c.rect(2, 1, 7, 9, D(HP));
      c.row(1, 2, 7, HP);
      c.col(2, 1, 9, used ? hex('#8f9298') : hex('#3a3c42')); // the grille, edge on
      c.col(3, 1, 9, HP);
      for (const y of [3, 5, 7]) c.row(y, 5, 6, blend(HP, K, 0.5)); // the fins round the side
      /* the pipes into the wall: one lagged, one copper, and the cable */
      c.rect(8, 3, 8, 6, CHAR);
      c.row(3, 9, 10, LAG);
      c.row(5, 9, 10, P.COPPER);
      c.set(9, 6, BLK);
      c.set(10, 7, BLK);
      if (!used) return;
      dots(c, hex('#e4ecea'), [5, 1, 7, 1, 6, 4, 5, 6]);
      fin(c);
      air(c, hex('#aebcbc'), [0, 3, -1, 2, -2, 0, 0, -1, -1, 5, -2, 7, -3, 4, 2, -1]);
      return false;
    },
    sw: 12,
    su: [4, 2, 0],
  });

  add('home-battery-wall', {
    f(c, used) {
      const ON = blend(GRN, C.white, 0.45);
      c.rect(6, 1, 6, 3, ALU); // the conduit going up
      c.set(6, 2, D(ALU));
      c.rect(1, 4, 8, 14, WHT);
      c.row(4, 2, 7, L(WHT));
      c.col(1, 5, 13, L(WHT));
      c.row(14, 2, 7, D(WHT));
      c.col(8, 5, 13, D(WHT));
      for (const [x, y] of [
        [1, 4],
        [8, 4],
        [1, 14],
        [8, 14],
      ])
        c.clear(x, y);
      dots(c, hex('#aaa698'), [5, 13, 6, 13, 6, 12, 3, 13]); // garage dust
      c.col(3, 6, 11, used ? ON : hex('#959c92')); // the light strip
      if (!used) return;
      c.col(2, 6, 11, blend(WHT, GRN, 0.3));
      c.col(4, 6, 11, blend(WHT, GRN, 0.3));
      fin(c);
      air(c, mix(GRN, 0.85), [-1, 5, -1, 7, -1, 9, -1, 11, -2, 6, -2, 8, -2, 10, 3, 2, 2, 1, 4, 1]);
      return false;
    },
    u: [2, 0, 0],
    s(c, used) {
      c.rect(3, 1, 3, 3, ALU);
      c.set(3, 2, D(ALU));
      c.rect(1, 5, 3, 13, WHT);
      c.rect(2, 4, 3, 14, WHT);
      c.col(1, 5, 13, used ? blend(WHT, GRN, 0.45) : L(WHT));
      c.col(3, 4, 14, D(WHT));
      if (!used) return;
      fin(c);
      air(c, mix(GRN, 0.85), [-1, 6, -1, 8, -1, 10, -2, 7, -2, 9, -1, 12]);
      return false;
    },
    sw: 5,
    su: [2, 0, 0],
  });

  add('ev-charger-wall', {
    f(c, used) {
      const G = hex('#7e8086'),
        pal = {
          l: L(G),
          g: G,
          d: D(G),
          m: hex('#63625f'), // road grime
          R: used ? blend(BLUE, C.white, 0.5) : hex('#5d6f7c'),
          k: BLK,
          P: hex('#55535c'),
          S: P.CHROME,
          n: PIT,
        };
      if (!used) return void art(c, 1, 1, ['lggd', 'RRRd', 'RgRd', 'RRRd', 'kmmP', 'k..S', 'k..k', '.kk.'], pal); // the plug holstered, the cable looped
      art(c, 1, 1, ['lggd', 'RRRd', 'RgRd', 'RRRd', 'kmmn', 'k...', 'k...', '.kkk'], pal);
      for (let x = 5; x <= 10; x++) c.set(x, 8 - ((x >> 1) % 2), BLK); // unwound, and away to the car
      fin(c);
      air(c, mix(BLUE, 0.85), [-1, 2, -1, 4, 1, -1, 3, -1, 6, 2, 6, 4]);
      return false;
    },
    u: [1, 1, 6],
    s(c, used) {
      const G = hex('#7e8086'),
        pal = { l: L(G), g: G, d: D(G), R: used ? blend(BLUE, C.white, 0.5) : hex('#5d6f7c'), k: BLK, P: hex('#55535c'), S: P.CHROME, n: PIT };
      art(
        c,
        1,
        1,
        used ? ['..lg', '..Rg', '..Rg', '..Rg', '..kd', '....', '....', '....'] : ['..lg', '..Rg', '..Rg', '..Rg', 'SPkd', '..k.', '..k.', '.kk.'],
        pal,
      );
      if (!used) return;
      c.line(2, 5, -4, 8, BLK); // the cable taut
      fin(c);
      air(c, mix(BLUE, 0.85), [1, 1, 0, 2, 1, 3, 0, 4]);
      return false;
    },
    sw: 6,
    su: [5, 0, 0],
  });

  /* ---------- what you ride, and what you row ---------- */
  add('e-bike', {
    f(c, used) {
      const FR = hex('#7c7f86'),
        TY = hex('#34323a'),
        BAT = hex('#2e2c35'),
        CR = hex('#5f6f5a'), // a faded green crate
        MUD = hex('#6a5440');
      /* the wheels (the front one to the left), the mudguards over them */
      for (const cx of [5, 19]) {
        ring(c, cx, 10, 4, TY);
        if (used) whirl(c, cx, 10, 3);
        c.set(cx, 10, ALU);
      }
      c.row(5, 3, 7, ALU);
      dots(c, ALU, [2, 6, 8, 6]);
      c.row(5, 17, 21, ALU);
      dots(c, ALU, [22, 6, 23, 7]);
      /* the frame */
      c.line(12, 10, 19, 10, D(FR)); // chain stay
      c.line(15, 5, 19, 10, FR); // seat stay
      c.line(12, 10, 15, 3, FR); // seat tube
      c.row(4, 9, 15, L(FR)); // top tube
      c.col(8, 3, 5, FR); // head tube
      c.line(8, 5, 5, 10, FR); // fork
      c.line(9, 5, 12, 10, BAT); // the fat battery on the down tube
      c.line(10, 5, 13, 10, BAT);
      dots(c, CHAR, [10, 6, 11, 7]);
      c.set(12, 9, used ? GRN : mix(GRN, 0.5));
      c.set(12, 10, ALU); // the crank and a pedal
      c.line(12, 11, 13, 12, D(ALU));
      c.row(13, 13, 14, BLK);
      /* the saddle, the rack and its crate */
      c.row(2, 13, 16, BLK);
      c.row(4, 16, 23, D(ALU));
      c.line(22, 5, 20, 9, D(ALU));
      c.rect(18, 1, 23, 3, CR);
      c.row(1, 18, 23, L(CR));
      dots(c, D(CR), [19, 2, 21, 2, 23, 2, 19, 3, 21, 3, 23, 3]);
      /* the bars, the little display, the lamp */
      c.set(8, 2, D(ALU));
      c.row(1, 7, 8, BLK);
      c.set(9, 1, used ? COLD : OFF);
      c.set(7, 3, used ? BLAZE : hex('#b9b7a8'));
      dots(c, MUD, [4, 14, 6, 14, 2, 12, 18, 14, 21, 13]);
      if (!used) return;
      fin(c);
      for (let i = 0; i < 4; i++) air(c, i < 1 ? BLAZE : HALO, [5 - i, 3 + (i >> 1), 4 - i, 2 + (i & 1) * 2]); // the lamp's beam
      air(c, HAZE, [25, 7, 26, 7, 25, 10, 27, 10, 26, 13, 25, 13, 14, 14, 15, 15]);
      return false;
    },
    u: [4, 0, 4],
    s(c, used) {
      const FR = hex('#7c7f86'),
        TY = hex('#34323a'),
        CR = hex('#5f6f5a');
      c.rect(2, 4, 8, 6, D(CR)); // the crate behind
      dots(c, mix(CR, 0.5), [3, 5, 5, 5, 7, 5]);
      c.col(5, 7, 14, TY); // the front wheel, edge on
      c.set(5, 14, hex('#6a5440'));
      c.row(6, 4, 6, ALU); // its mudguard
      c.col(4, 7, 10, FR); // the fork
      c.col(6, 7, 10, FR);
      c.col(5, 3, 5, FR);
      c.row(2, 1, 9, D(ALU)); // the bars
      dots(c, BLK, [1, 2, 2, 2, 8, 2, 9, 2]);
      c.set(6, 1, used ? COLD : OFF);
      dots(c, BLK, [3, 11, 2, 11, 7, 13, 8, 13]); // the pedals
      c.rect(5, 4, 5, 5, used ? BLAZE : hex('#b9b7a8')); // the lamp
      if (!used) return;
      fin(c);
      dots(c, HALO, [4, 3, 6, 3, 4, 6, 6, 6, 3, 4, 7, 5]);
      dots(c, BLAZE, [4, 4, 6, 4, 4, 5, 6, 5]);
      return false;
    },
    sw: 11,
  });

  add('e-scooter-rental', {
    f(c, used) {
      const TEAL = hex('#5a8482'),
        TY = hex('#34323a'),
        MUD = hex('#6a5440');
      /* the two small wheels, the wide deck with its grip tape, the kickstand */
      for (const cx of [3, 14]) {
        c.oval(cx - 2, 12, cx + 2, 16, TY);
        if (used) whirl(c, cx, 14, 1, hex('#8a8c92'));
        else c.set(cx, 14, ALU);
      }
      c.rect(5, 13, 12, 14, TEAL);
      c.row(13, 5, 11, CHAR);
      c.row(15, 6, 10, D(TEAL));
      dots(c, hex('#7a9a96'), [7, 14, 10, 14]); // scuffs
      c.line(12, 12, 15, 11, TEAL); // the rear mudguard
      c.set(16, 12, used ? hex('#e0483a') : mix(RED, 0.6));
      if (!used) c.line(9, 15, 8, 16, BLK);
      /* the tall stem, the plate with its square of dots, the bar, the phone holder, the lamp */
      c.line(3, 13, 4, 10, D(TEAL));
      c.line(5, 13, 5, 10, TEAL);
      c.line(4, 10, 6, 2, ALU);
      c.line(5, 10, 7, 3, D(ALU));
      c.rect(4, 6, 6, 8, hex('#c4c0b0'));
      dots(c, BLK, [4, 6, 6, 6, 5, 7, 4, 8, 6, 8]);
      c.row(1, 6, 8, BLK);
      c.rect(8, 2, 8, 3, CHAR);
      c.set(8, 2, used ? COLD : GLINT);
      c.set(5, 3, used ? BLAZE : hex('#b9b7a8'));
      dots(c, MUD, [2, 16, 4, 16, 13, 16, 15, 15, 12, 14, 1, 14]);
      if (!used) return;
      c.row(15, 6, 10, hex('#bfe0d8')); // the deck lights
      fin(c);
      air(c, hex('#7fb0a8'), [6, 17, 8, 17, 10, 17, 5, 16, 11, 16]);
      air(c, BLAZE, [3, 3, 2, 4]);
      air(c, HALO, [1, 3, 0, 4, 1, 5, -1, 5, -2, 4, -1, 3, 2, 2]);
      air(c, HAZE, [18, 9, 19, 9, 18, 12, 20, 12, 18, 15, 19, 15]);
      return false;
    },
    u: [3, 0, 4],
    s(c, used) {
      const TEAL = hex('#5a8482'),
        TY = hex('#34323a');
      c.rect(2, 13, 6, 14, D(TEAL)); // the deck going away behind
      c.row(13, 2, 6, CHAR);
      c.col(4, 12, 16, TY); // the front wheel, edge on
      c.set(4, 16, hex('#6a5440'));
      c.row(11, 3, 5, TEAL);
      c.col(4, 3, 10, ALU); // the stem
      c.rect(3, 6, 5, 8, hex('#c4c0b0'));
      dots(c, BLK, [3, 6, 5, 6, 4, 7, 3, 8, 5, 8]);
      c.row(2, 1, 7, D(ALU)); // the bar
      dots(c, BLK, [1, 2, 2, 2, 6, 2, 7, 2]);
      c.set(5, 1, used ? COLD : CHAR); // the phone holder
      c.set(4, 1, CHAR);
      c.rect(4, 4, 4, 4, used ? BLAZE : hex('#b9b7a8')); // the lamp
      if (!used) return;
      dots(c, hex('#bfe0d8'), [2, 15, 6, 15]);
      fin(c);
      dots(c, HALO, [3, 3, 5, 3, 3, 5, 5, 5]);
      dots(c, BLAZE, [3, 4, 5, 4]);
      air(c, hex('#7fb0a8'), [1, 16, 7, 16, 2, 17, 6, 17]);
      return false;
    },
    sw: 9,
  });

  add('hoverboard-self-balancing', {
    f(c, used) {
      const B = used ? blend(BLUE, C.white, 0.5) : mix(BLUE, 0.6),
        pal = { l: LIFT, c: CHAR, p: hex('#2e2c35'), k: P.RUBBER, K: hex('#3a3842'), B, s: hex('#7a7880') };
      if (!used) return void art(c, 1, 1, ['slppccppls', 'KkBBccBBKk', 'Kk......Kk'], pal); // the pads, the strips, the fat wheels
      /* on: it leans, the two halves twisting against each other */
      art(c, 1, 1, ['slppc', 'KkBBc', 'Kk...'], pal);
      art(c, 6, 2, ['cppls', 'cBBKk', '...Kk'], pal);
      fin(c);
      air(c, mix(BLUE, 0.85), [3, 4, 5, 4, 4, 5, 7, 5, 9, 5, 8, 6]);
      return false;
    },
    us: [12, 7],
    s(c, used) {
      const pal = { l: LIFT, c: CHAR, k: P.RUBBER, K: hex('#3a3842'), H: ALU, B: used ? blend(BLUE, C.white, 0.5) : mix(BLUE, 0.6) };
      art(c, 1, 1, ['lcc', 'BHk', 'Kkk'], pal); // a wheel end-on under its arch
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.85), [-1, 2, -1, 4, -2, 3]);
      return false;
    },
    sw: 5,
    su: [2, 0, 0],
  });

  add('patio-heater', {
    f(c, used) {
      const MESH = hex('#5c5e64'),
        RUST = hex('#84563a');
      /* the wide hat of a shade */
      c.row(1, 4, 5, L(INOX));
      c.row(2, 2, 7, L(INOX));
      c.row(3, 1, 8, INOX);
      dots(c, D(INOX), [7, 2, 8, 3, 6, 3]);
      /* the burner in its mesh */
      c.rect(3, 4, 6, 8, used ? ORA : MESH);
      for (let y = 4; y <= 8; y++) for (let x = 3; x <= 6; x++) if ((x + y) % 2) c.set(x, y, used ? hex('#ecc46a') : D(MESH));
      if (used) (c.row(3, 2, 7, hex('#c89a62')), c.row(4, 3, 6, hex('#f0dc9a')));
      c.row(9, 3, 6, D(INOX));
      /* the pole */
      c.col(4, 10, 21, L(INOX));
      c.col(5, 10, 21, D(INOX));
      c.set(4, 15, INOX);
      /* the housing of the gas bottle, its door and its holes */
      c.rect(2, 22, 7, 30, INOX);
      c.col(2, 22, 30, L(INOX));
      c.col(7, 22, 30, D(INOX));
      c.row(22, 3, 6, L(INOX));
      dots(c, PIT, [4, 24, 5, 24, 4, 28, 5, 28]);
      c.set(6, 26, CHAR);
      c.rect(1, 31, 8, 32, D(INOX));
      c.row(31, 1, 8, INOX);
      dots(c, RUST, [3, 29, 6, 23, 2, 31, 7, 32, 5, 13, 2, 3, 4, 27]);
      if (!used) return;
      fin(c);
      glowDown(c);
      return false;
    },
    u: [2, 0, 2],
  });

  add('smart-treadmill', {
    f(c, used) {
      const BELT = hex('#34323a'),
        TOWEL = hex('#b9b4a4');
      /* the deck and its belt, the motor hood at the front (to the left), the feet */
      c.rect(3, 13, 22, 15, BLK);
      c.row(13, 5, 22, BELT);
      c.row(14, 5, 21, hex('#6a6870'));
      c.set(22, 14, ALU);
      dots(c, hex('#55535c'), [9, 13, 10, 13, 15, 13, 19, 13]); // scuffs
      c.rect(2, 12, 6, 15, CHAR);
      c.row(11, 3, 5, LIFT);
      c.row(12, 2, 6, LIFT);
      dots(c, BLK, [3, 16, 4, 16, 19, 16, 20, 16]);
      /* the uprights, the console and the big screen leaning towards the runner */
      c.line(4, 10, 3, 5, CHAR);
      c.line(5, 10, 4, 5, LIFT);
      c.row(6, 3, 11, hex('#6a6870')); // a side rail
      dots(c, BLK, [10, 6, 11, 6]);
      c.row(5, 3, 6, CHAR);
      c.line(2, 1, 3, 4, BLK);
      c.line(3, 1, 4, 4, used ? COLD : OFF);
      if (used) dots(c, PALE, [3, 2, 4, 4]);
      c.rect(7, 6, 8, 9, TOWEL); // the towel over the rail
      c.col(8, 7, 9, D(TOWEL));
      c.set(7, 6, L(TOWEL));
      if (!used) return;
      for (let x = 5; x <= 22; x++) if (x % 3 !== 1) c.set(x, 13, x % 3 ? hex('#6c6a74') : hex('#8a8890')); // the belt, a blur
      fin(c);
      air(c, AIR, [5, 1, 6, 2, 5, 3, 7, 1, 6, 4]);
      air(c, HAZE, [24, 12, 25, 12, 24, 14, 26, 14]);
      return false;
    },
    u: [0, 0, 3],
    s(c, used) {
      const BELT = hex('#34323a'),
        TOWEL = hex('#b9b4a4');
      /* seen from the end: the belt going back to the console, the screen facing you */
      c.rect(2, 12, 11, 15, hex('#55535c'));
      c.rect(3, 12, 10, 15, BELT);
      c.row(15, 2, 11, BLK);
      dots(c, hex('#55535c'), [5, 13, 6, 13, 8, 14]);
      dots(c, BLK, [2, 16, 11, 16]);
      c.col(2, 8, 11, LIFT);
      c.col(11, 8, 11, CHAR);
      c.rect(2, 7, 11, 8, CHAR);
      c.row(7, 2, 11, LIFT);
      dots(c, hex('#8c8a90'), [4, 8, 6, 8, 8, 8]);
      c.rect(3, 1, 10, 6, BLK);
      c.rect(4, 2, 9, 5, used ? hex('#34463e') : OFF);
      c.col(1, 8, 9, hex('#6a6870')); // the rails coming towards you
      c.col(12, 8, 8, hex('#6a6870'));
      c.rect(12, 9, 12, 11, TOWEL);
      if (!used) return void dots(c, GLINT, [4, 2, 5, 2, 4, 3]);
      /* a road through dim woods */
      const T = hex('#2c4034'),
        R = hex('#8f918a');
      c.row(2, 6, 7, hex('#7f9a96'));
      dots(c, T, [4, 2, 5, 3, 9, 2, 8, 3, 4, 4, 9, 4]);
      dots(c, hex('#465e4c'), [5, 2, 8, 2, 4, 3, 9, 3]);
      dots(c, R, [6, 3, 7, 3, 5, 4, 6, 4, 7, 4, 8, 4, 4, 5, 5, 5, 6, 5, 7, 5, 8, 5, 9, 5]);
      dots(c, PALE, [6, 4, 7, 5]);
      for (const y of [12, 14]) for (let x = 3; x <= 10; x += 2) c.set(x + (y === 14 ? 1 : 0), y, hex('#6c6a74'));
      fin(c);
      air(c, AIR, [2, 0, 5, -1, 8, -1, 11, 0, 1, 3, 12, 3, 1, 5, 12, 5]);
      return false;
    },
    sw: 14,
    su: [0, 1, 0],
  });

  add('rowing-machine-screen', {
    f(c, used) {
      const WOOD = hex('#8a6a44'),
        GL = hex('#a3b6b8'),
        WA = hex('#6f8f9e'),
        STRAP = hex('#b0ab98');
      /* the long rail, its feet */
      c.row(8, 7, 27, L(WOOD));
      c.row(9, 7, 27, WOOD);
      dots(c, D(WOOD), [12, 9, 18, 9, 23, 9]);
      dots(c, BLK, [26, 10, 27, 10, 2, 10, 6, 10]);
      /* the tank of water at the front (to the left) */
      c.oval(1, 3, 7, 9, GL);
      for (let y = 6; y <= 9; y++) for (let x = 1; x <= 7; x++) if (c.get(x, y) === GL && Math.hypot(x - 4, y - 6) < 3.2) c.set(x, y, WA);
      dots(c, blend(GL, C.white, 0.5), [2, 4, 3, 3]);
      c.set(4, 6, ALU);
      if (used)
        dots(c, hex('#dfeef2'), [2, 6, 3, 5, 5, 4, 6, 6, 5, 8, 3, 8, 4, 7, 6, 7]); // swirling
      else dots(c, blend(WA, C.white, 0.3), [3, 7, 5, 7]);
      /* the screen on its arm, the footplates */
      c.set(7, 2, CHAR);
      c.rect(8, 1, 10, 2, used ? COLD : OFF);
      c.set(8, 1, used ? PALE : GLINT);
      c.line(11, 7, 12, 5, hex('#55535c'));
      c.set(13, 5, hex('#55535c'));
      /* the seat on the rail; the handle on its strap */
      const sx = used ? 22 : 16;
      c.row(6, sx, sx + 2, CHAR);
      c.row(7, sx, sx + 2, hex('#6a6870'));
      c.set(sx, 6, LIFT);
      if (!used) {
        c.line(6, 3, 9, 4, STRAP);
        c.rect(10, 4, 10, 5, BLK);
        return;
      }
      c.line(6, 3, 19, 4, STRAP); // pulled right back
      c.rect(20, 3, 20, 5, BLK);
      fin(c);
      air(c, hex('#aebcbc'), [0, 2, 1, 1, 7, 10]);
      return false;
    },
    s(c, used) {
      const GL = hex('#a3b6b8'),
        WA = hex('#6f8f9e');
      c.row(8, 7, 8, hex('#8a6a44')); // the rail going away behind
      c.oval(1, 3, 7, 9, GL);
      for (let y = 6; y <= 9; y++) for (let x = 1; x <= 7; x++) if (c.get(x, y) === GL && Math.hypot(x - 4, y - 6) < 3.2) c.set(x, y, WA);
      dots(c, blend(GL, C.white, 0.5), [2, 4, 3, 3]);
      dots(c, D(GL), [4, 4, 4, 5, 2, 6, 3, 6, 5, 6, 6, 6, 4, 7, 4, 8]); // the paddle
      c.set(4, 6, ALU);
      dots(c, BLK, [2, 10, 6, 10]);
      c.set(6, 2, CHAR);
      c.rect(6, 1, 8, 1, used ? COLD : OFF);
      if (!used) return;
      for (let y = 4; y <= 8; y++)
        for (let x = 2; x <= 6; x++) if ((x + y) % 2 === 0) c.set(x, y, c.get(x, y) === WA ? hex('#a9d2de') : hex('#dfeef2'));
      c.set(4, 6, ALU);
      fin(c);
      air(c, hex('#aebcbc'), [0, 2, 8, 3]);
      return false;
    },
    sw: 10,
  });

  add('smart-scale-glass', {
    f(c, used) {
      const GL = hex('#a3b6b8'),
        pal = { g: GL, G: blend(GL, C.white, 0.5), d: D(GL), e: hex('#8499a0'), S: ST, W: hex('#eef2ea'), w: hex('#c9dcdc') };
      art(c, 1, 1, used ? ['gWWwWWg', 'SewwweS'] : ['gGGgggd', 'SeeeeeS'], pal); // a square of glass on four steel pads
      if (!used) return;
      fin(c);
      air(c, hex('#aebcbc'), [2, -1, 4, -1, 6, -1, 3, -2, 5, -2]);
      return false;
    },
    u: [0, 2, 0],
    s(c, used) {
      const GL = hex('#a3b6b8'),
        pal = { g: GL, G: blend(GL, C.white, 0.5), S: ST, W: hex('#eef2ea'), w: hex('#c9dcdc') };
      art(c, 1, 1, used ? ['SgwWwgS'] : ['SGgggdS'], { ...pal, d: D(GL) });
      if (!used) return;
      fin(c);
      air(c, hex('#aebcbc'), [3, -1, 5, -1, 4, -2]);
      return false;
    },
    sh: 3,
    su: [0, 2, 0],
  });
};
