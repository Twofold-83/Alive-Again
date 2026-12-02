/* Ordinary: tools, part k — the large things of the yard and the workshop: two ladders, a pair of sawhorses, a
 * builder's barrow, a sack truck, the smith's and the fitter's vices, a toolbox and a tool chest, a trolley jack,
 * a cobbler's last and a pasting table. The big ones are built from shapes, the small ones and whatever is soft
 * (baskets, sacks, a boot, cement, wallpaper) are pixel art in text. "Used" shows the thing at work. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix } = kit;
  const { P, D, L, art, dots, board, face, tyreEnd } = H;
  const STEEL = C.steel,
    STEELL = hex('#b4b7bd'),
    STEELD = hex('#5a5b66'),
    IRON = C.iron,
    IRONL = hex('#62626e'),
    IROND = C.ironDark,
    RED = hex('#a2382e'), // red paint, scuffed
    REDL = hex('#b85a48'),
    REDD = hex('#7a2a24'),
    RUB = P.RUBBER,
    RUBL = hex('#4a4850'),
    HESS = hex('#9a8a62'), // hessian
    ROPE = hex('#b09a6a'),
    DUST = hex('#d2bd8e');
  /* the letters the pixel art here shares; a thing adds or replaces its own */
  const B = {
    S: STEELL,
    s: STEEL,
    z: STEELD,
    I: IRON,
    J: IRONL,
    i: IROND,
    N: RED,
    R: REDL,
    M: REDD,
    x: RUB,
    X: RUBL,
    c: HESS,
    C: L(HESS),
    n: D(HESS),
    l: P.LEATHERD,
    w: P.BEECH,
    W: L(P.BEECH),
    v: D(P.BEECH),
    b: C.brass,
    d: DUST,
    m: C.ash,
    k: K,
  };
  const put = (c, x, y, lines, pal = {}, flip = false) => art(c, x, y, lines, { ...B, ...pal }, flip);

  /* ---------- ladders ---------- */
  {
    const GREY = hex('#8f8672'), // orchard wood gone grey in the weather
      GREYL = hex('#aaa189'),
      GREYD = hex('#665e50');
    const basket = ['..y...', '.y.q..', 'aAagAa', 'YyYyYy', 'yqyqyq', '.yqyq.'];
    const bpal = { a: hex('#9a3a30'), A: hex('#b8594a'), g: hex('#7f8a4a'), y: hex('#a08048'), Y: hex('#bca066'), q: hex('#73582f') };
    add('orchard-tripod-ladder', {
      f(c, used) {
        c.rect(6, 5, 7, 26, GREYD); // the prop leg, behind
        c.col(7, 5, 26, D(GREYD));
        for (let y = 1; y <= 26; y++) {
          const lx = Math.round(6 - (5 * (y - 1)) / 25);
          if (y % 4 === 0) {
            c.row(y, lx + 1, 12 - lx, GREY); // a rung
            c.set(lx + 1, y, GREYL);
          }
          c.set(lx, y, GREYL);
          c.set(13 - lx, y, GREY);
        }
        dots(c, D(GREY), [3, 11, 10, 19, 11, 23]); // splits in the rails
        dots(c, hex('#5e4632'), [8, 15, 9, 14]); // a pruned twig caught in a rung
        dots(c, hex('#6f8a4a'), [9, 13]);
        if (!used) return;
        dots(c, IRON, [10, 8]);
        put(c, 9, 9, basket, bpal); // a basket of apples on a hook
      },
      u: [0, 0, 3],
      s(c, used) {
        c.line(5, 2, 10, 26, GREYD); // the prop leg splayed out behind
        c.line(4, 1, 1, 26, GREYL); // the ladder, edge on
        for (let y = 4; y <= 24; y += 4) c.set(Math.round(4 - (3 * (y - 1)) / 25) + 1, y, GREY); // rung ends
        dots(c, IRON, [5, 1]);
        for (let x = 3; x <= 8; x++) c.set(x, 17 + (x > 3 && x < 8 ? 1 : 0), ROPE); // the cord that stops it doing the splits
        if (!used) return;
        dots(c, IRON, [2, 8, 1, 8]);
        put(c, -5, 8, ['....y.', '...y.q', '.aAagA', 'YyYyYy', 'yqyqyq', '.yqyq.'], bpal); // the basket swinging
      },
      sw: 12,
      su: [5, 0, 0],
    });
  }
  {
    const ALU = P.CHROME,
      ALUL = hex('#c6c9cc'),
      ALUD = hex('#7c8088'),
      SPLASH = hex('#d9d4c2'),
      BLUE = hex('#7f9aa8');
    /* one section seen from the front: rails at x0 and x1 from y0 to y1, a rung every fourth row starting at r0 */
    const section = (c, x0, x1, y0, y1, r0, back) => {
      for (let y = r0; y < y1; y += 4) {
        c.row(y, x0 + 1, x1 - 1, back ? ALU : ALUL);
        c.set(x1 - 1, y, ALUD);
      }
      c.col(x0, y0, y1, back ? ALUD : ALUL);
      c.col(x1, y0, y1, back ? ALUD : ALU);
    };
    add('extension-ladder-aluminium', {
      f(c, used) {
        if (!used) {
          section(c, 2, 7, 1, 35, 2, true); // the upper section, nested inside the lower
          section(c, 1, 8, 4, 37, 6, false);
          dots(c, RUB, [1, 38, 8, 38]);
          c.col(6, 3, 29, ROPE); // the rope hanging, hitched round a rung
          dots(c, D(ROPE), [6, 9, 6, 17, 6, 25, 5, 30, 6, 31]);
          dots(c, SPLASH, [1, 20, 4, 14, 2, 31]); // paint
          dots(c, BLUE, [8, 27, 3, 22]);
          return;
        }
        section(c, 2, 7, 1, 42, 4, true); // slid up to its full height
        section(c, 1, 8, 27, 59, 30, false);
        dots(c, RUB, [1, 60, 8, 60]);
        dots(c, STEELD, [2, 42, 7, 42, 2, 41, 7, 41]); // the catches on a rung
        c.col(6, 2, 55, ROPE); // the rope taut
        dots(c, D(ROPE), [6, 2, 6, 55]);
        dots(c, SPLASH, [1, 44, 4, 38, 2, 53]);
        dots(c, BLUE, [8, 49, 3, 46]);
      },
      us: [10, 62],
      s(c, used) {
        if (!used) {
          c.line(6, 2, 2, 36, ALUD);
          c.line(5, 1, 1, 37, ALUL);
          for (let y = 5; y < 37; y += 4) c.set(Math.round(5 - (4 * (y - 1)) / 36) + 1, y, ALU);
          dots(c, RUB, [1, 38, 2, 37]);
          dots(c, SPLASH, [3, 20]);
          return;
        }
        const at = (y) => Math.round(8 - (6 * (y - 1)) / 58);
        for (let y = 1; y <= 42; y++) (c.set(at(y), y, ALU), c.set(at(y) + 1, y, ALUD)); // the upper section, run out
        for (let y = 27; y <= 59; y++) (c.set(at(y) - 1, y, ALUL), c.set(at(y), y, ALU)); // past the lower
        for (let y = 4; y < 42; y += 4) c.set(at(y), y, ALUL);
        for (let y = 30; y < 59; y += 4) c.set(at(y), y, ALUD);
        dots(c, RUB, [1, 60, 2, 60]);
        dots(c, STEELD, [at(42) + 1, 42, at(41) + 1, 41]);
        dots(c, SPLASH, [at(46) - 1, 46]);
      },
      sw: 8,
      sus: [11, 62],
    });
  }

  /* ---------- the yard: sawhorses, a barrow, a sack truck ---------- */
  {
    const SW = hex('#a08660'),
      SWL = hex('#bda57c'),
      SWD = hex('#75603f'),
      PLANK = hex('#c8a472'),
      SPLASH = hex('#d9d4c2'),
      BLUE = hex('#7f9aa8');
    const horse = (c, x, y) => {
      c.line(x + 1, y + 2, x, y + 7, SW);
      c.line(x + 4, y + 2, x + 5, y + 7, SWD);
      c.rect(x, y, x + 5, y + 1, SW);
      c.row(y, x, x + 5, SWL);
      c.set(x + 5, y + 1, SWD);
    };
    const aFrame = (c, x, y, far) => {
      const a = far ? SWD : SW,
        b = far ? D(SWD) : SWD;
      c.line(x, y + 2, x - 3, y + 7, a);
      c.line(x + 1, y + 2, x + 4, y + 7, b);
      c.row(y + 4, x, x + 1, b); // the brace
      c.rect(x, y, x + 1, y + 1, far ? SWD : SWL); // the beam, end on
      c.set(x + 1, y + 1, a);
    };
    add('trestle-sawhorses-pair', {
      f(c, used) {
        const y = used ? 9 : 1,
          x = used ? 2 : 1;
        horse(c, x, y);
        horse(c, x + 8, y);
        dots(c, SPLASH, [x + 2, y, x + 12, y + 1, x + 9, y + 5]); // paint
        dots(c, BLUE, [x + 4, y + 1, x + 10, y]);
        dots(c, SWD, [x + 3, y, x + 11, y]); // saw nicks
        if (!used) return;
        c.rect(1, 7, 16, 8, PLANK); // a plank across them
        c.row(7, 1, 16, L(PLANK));
        dots(c, D(PLANK), [4, 8, 13, 8]);
        put(c, 7, 1, ['.....www', '....sw.w', '...sSwwv', '..sSSs..', '.sSSs...', '.sSs....', 'sSs.....', 'ss......', '.s......', '.s......'], {}); // the saw, half way through
        dots(c, DUST, [9, 11, 8, 13, 7, 16, 8, 16, 9, 16, 10, 16, 9, 15, 8, 15]); // sawdust
      },
      us: [18, 18],
      s(c, used) {
        const y = used ? 5 : 1;
        aFrame(c, 9, y, true);
        aFrame(c, 4, y, false);
        dots(c, SPLASH, [3, y + 4]);
        if (!used) return;
        c.rect(3, 3, 10, 4, PLANK); // the plank's end
        c.row(3, 3, 10, L(PLANK));
        dots(c, D(PLANK), [5, 4, 6, 4, 8, 4]);
        put(c, 7, 1, ['w', 'v', 's', 's'], {}); // the saw, edge on
        dots(c, DUST, [6, 12, 7, 12, 5, 12, 6, 11]);
      },
      sw: 15,
      sus: [15, 14],
    });
  }
  {
    const GALV = P.TIN,
      GALVL = hex('#b0b3b6'),
      GALVD = hex('#6a6d72'),
      CEM = hex('#9c9b94'),
      CEML = hex('#bcbab0'),
      CEMD = hex('#7a7972'),
      ASH = hex('#a8977a');
    const shovel = (c, x, y) => put(c, x, y, ['.hhh', '..h.', '..h.', '..h.', '.h..', '.h..', '.h..', 'sSs.'], { h: ASH });
    add('builders-steel-barrow', {
      f(c, used) {
        c.line(5, 8, 15, 7, REDD); // the frame under the tray
        c.line(13, 6, 20, 3, RED); // and up into the handles
        dots(c, RUB, [20, 3, 19, 3]);
        c.line(14, 7, 15, 10, RED); // the legs
        c.row(11, 14, 16, REDD);
        c.poly(
          [
            [4, 2],
            [17, 2],
            [15, 6],
            [7, 6],
          ],
          GALV,
        );
        c.row(2, 3, 18, GALVL); // the rolled rim
        c.row(6, 7, 15, GALVD);
        for (let y = 3; y <= 5; y++) c.set(17 - Math.round((y - 2) / 2), y, GALVD);
        dots(c, GALVL, [6, 3, 7, 4, 8, 5]);
        dots(c, GALVD, [12, 4, 13, 5]); // the dent
        dots(c, GALVL, [12, 5]);
        dots(c, CEML, [9, 3, 15, 3, 10, 5, 5, 3]); // cement dried on
        c.line(4, 8, 6, 6, RED); // the fork
        c.oval(1, 6, 6, 11, RUB); // the tyre
        dots(c, RUBL, [2, 7, 3, 6, 1, 8]);
        c.rect(3, 8, 4, 9, GALV);
        dots(c, RED, [3, 8]);
        if (!used) return;
        put(c, 5, 0, ['...lLLLlc...', '.lLLcLLcccd.'], { L: CEML, l: CEM, c: CEM, d: CEMD }); // wet cement, heaped
        dots(c, CEM, [5, 2, 5, 3, 14, 2, 14, 3, 14, 4]); // and running down the side
        shovel(c, 9, -7);
      },
      u: [0, 8, 0],
      s(c, used) {
        c.col(2, 7, 11, REDD); // the legs, behind
        c.col(11, 7, 11, D(REDD));
        c.poly(
          [
            [1, 2],
            [12, 2],
            [10, 6],
            [3, 6],
          ],
          GALV,
        );
        c.row(2, 1, 12, GALVL);
        c.row(6, 3, 10, GALVD);
        dots(c, GALVD, [11, 3, 11, 4, 10, 5]);
        dots(c, GALVL, [2, 3, 3, 4, 3, 5]);
        dots(c, CEML, [5, 3, 9, 4]);
        c.col(4, 6, 9, RED); // the fork
        c.col(9, 6, 9, REDD);
        tyreEnd(c, 5, 8, 5, 11, RUB);
        dots(c, RUBL, [6, 6, 6, 8, 6, 10]); // the tread
        if (!used) return;
        put(c, 2, 0, ['..lLLLl...', 'lLLcLLccd.'], { L: CEML, l: CEM, c: CEM, d: CEMD });
        dots(c, CEM, [2, 2, 2, 3, 10, 2, 10, 3]);
        shovel(c, 5, -7);
      },
      sw: 14,
      su: [0, 8, 0],
    });
  }
  add('sack-truck-two-wheel', {
    f(c, used) {
      if (used)
        return put(c, 1, 1, [
          '.x.....x.',
          '.N.....M.',
          '.N.CCc.M.',
          '.CCCCCcn.',
          'CCCCCcccn',
          'CCcCccccn',
          'cCcccccnn',
          'lllllllll',
          '.CCCCccn.',
          'CCCCCcccn',
          'CCcCccccn',
          'cCccccccn',
          'ccccccnnn',
          'lllllllll',
          '.cccccnn.',
          'xX.....xX',
          'xXsSSSsxX',
          'xX.....xX',
        ]);
      c.rect(1, 13, 1, 18, RUB); // the wheels, behind
      c.rect(7, 13, 7, 18, RUB);
      c.col(2, 2, 16, RED); // the frame
      c.col(6, 2, 16, REDD);
      for (const y of [5, 9, 13]) c.row(y, 3, 5, RED);
      dots(c, REDL, [2, 3, 2, 7, 3, 5]);
      dots(c, STEEL, [2, 11, 6, 6]); // scuffed to the metal
      dots(c, RUB, [2, 1, 6, 1]); // the grips
      c.rect(2, 17, 6, 18, STEEL); // the toe plate
      c.row(17, 2, 6, STEELL);
    },
    us: [11, 20],
    s(c, used) {
      if (used)
        return put(c, 1, 1, [
          '...............',
          '..........NNxx.',
          '.....CCC.N.....',
          '....CCCCcN.....',
          '...CCCCccN.....',
          '...CCcclN......',
          '...ccclN.......',
          '..CCCcnN.......',
          '.CCCCcN........',
          '.CCCccN........',
          '.cCccNM........',
          '..ccnN.M.......',
          's..cnN.xxx.....',
          '.ss.N.xXXxx....',
          '...sN.xXsxx....',
          '......xxxxx....',
          '.......xxx.....',
        ]);
      c.line(4, 8, 6, 14, REDD); // the stay to the axle
      c.col(4, 2, 17, RED);
      dots(c, REDL, [4, 3, 4, 9]);
      dots(c, [...RED], [5, 1, 6, 1]); // the handle curving back
      dots(c, RUB, [7, 2, 8, 2]);
      c.oval(4, 14, 8, 18, RUB); // a wheel
      dots(c, RUBL, [5, 14, 4, 15]);
      dots(c, STEEL, [6, 16]);
      c.row(18, 1, 4, STEEL); // the toe plate
      c.row(17, 1, 3, STEELL);
    },
    sw: 10,
    sus: [17, 19],
  });

  /* ---------- vices ---------- */
  {
    const HOT = { o: C.flame, O: C.flameLight, r: hex('#b3542c') };
    add('blacksmith-leg-vice', {
      /* the screw's long handle wants room to hang askew: two columns more than planned */
      f(c, used) {
        if (used) {
          put(c, 4, -8, ['rr', 'oo', 'oO', 'OO', 'Oo', 'OO', 'oO', 'oo', 'rr'], HOT); // a flat bar at orange heat
          put(c, 3, -6, ['zSSz.....', 'SOOSssssz', 'zSSz.....'], HOT); // the wrench twisting it
        }
        put(c, 1, 1, [
          '.JJIIIi.',
          '.JIIIIi.',
          '..JIIi..',
          '...JI...',
          'S..JI...',
          '.s.JI...',
          '..sSS...',
          '...SSs..',
          '...JI.s.',
          '...JI..z',
          '..JIIi..',
          '..iIIi..',
          '...JI...',
          '...JI...',
          '...JI...',
          '...Ji...',
          '...Ji...',
          '...J....',
          '...J....',
          '..iJi...',
        ]);
        dots(c, C.rust, [3, 2, 4, 14]); // scale
      },
      w: 10,
      u: [0, 9, 3],
      s(c, used) {
        if (used) {
          put(c, 5, -8, ['r', 'o', 'O', 'O', 'O', 'O', 'o', 'o', 'r', 'r'], HOT);
          put(c, 4, -6, ['zSz', 'SOS', 'zSz', '.s.', '.s.'], HOT); // the wrench, coming towards us
        }
        put(c, 1, 1, [
          '..JI.JIi',
          '..JI.JIi',
          '..JI.JI.',
          'S.JI.JI.',
          's.JI.JI.',
          'ssssssIi',
          's.JIsJI.',
          'z.JIsJIi',
          '..JIsJIi',
          '...JsJI.',
          '...JIJI.',
          '...iIII.',
          '....JI..',
          '....JI..',
          '....Ji..',
          '....Ji..',
          '....J...',
          '....J...',
          '....J...',
          '...iJi..',
        ]);
        dots(c, STEELL, [5, 7, 5, 9]); // the spring
        dots(c, C.rust, [3, 3, 7, 13]);
      },
      sw: 10,
      su: [0, 9, 0],
    });
  }
  {
    const BLUE = hex('#3f5a78'), // blue hammer paint under the oil
      vp = { B: BLUE, A: hex('#5a789c'), a: hex('#2c4058') };
    /* from the front: the two hardened jaws with the dark gap between them, the casting narrowing to the boss of
       the screw, the tommy bar through it with a ball at each end (slid over to one side), the swivel base */
    const front = [
      '.zSSSSSSSSz.',
      '.iiiiiiiiii.',
      '.SSSSSSSSSz.',
      '.ABBBBBBBBa.',
      '..ABBBBBBa..',
      '...ABSSBa...',
      '..SsSSSzsssS',
      '...ABzzBa...',
      '..AABBBBaa..',
      'zABBBsBBBBaz',
    ];
    const side = ['..AS...SBa..', '..AS...SBBa.', '..AB...ABBa.', 'S.ABBBBBBBa.', 'ssssBBBBBBa.', 'z...aBBBa...', '....aBBa....', '..zABBBBBaz.'];
    add('engineers-swivel-vice', {
      /* two columns and two rows more than the first drawing, so that the front says "vice" */
      f(c, used) {
        if (used) {
          put(c, 2, 1, ['.........vw', '.......zzw.', '.....zzz...', '...zzSs....', '.....Ss..S.', '.....Ss....', '.....Ss....'], vp); // a rod in the jaws, a file across it
          return put(c, 1, 7, [...front.slice(0, 9), 'zABSBsBBSBaz'], vp); // filings on the base
        }
        put(c, 1, 1, front, vp);
      },
      w: 14,
      h: 12,
      us: [14, 18],
      s(c, used) {
        if (used) {
          put(c, 2, 1, ['........vw', '......zzw.', '....zzz...', '..zzs.....', '....s...S.'], vp);
          return put(c, 1, 6, ['..AS.s.SBa..', '..AS.s.SBBa.', '..AB.s.ABBa.', ...side.slice(3, 7), '..zABSBBSaz.'], vp);
        }
        put(c, 1, 1, side, vp);
      },
      sw: 14,
      sh: 10,
      sus: [14, 15],
    });
  }

  /* ---------- boxes and chests ---------- */
  {
    const tp = { h: mix(RED, 0.36), y: hex('#b08a3a') };
    add('cantilever-toolbox-steel', {
      /* opened: the box low in the middle with its dark mouth, a tray lifted out to either side on a slanting
         steel arm, and one tool standing in each — nothing else */
      f(c, used) {
        if (used)
          return put(
            c,
            1,
            1,
            [
              '.y.............sS...',
              '.y.............w....',
              'RRRRRzS......SzRRRRR',
              'NNNNNNM......NNNNNNM',
              '...zs..........sz...',
              '....zs........sz....',
              '.....RhhhhhhhhR.....',
              '.....NNNNbbNNNM.....',
              '.....MMMMMMMMMM.....',
            ],
            tp,
          );
        put(c, 1, 1, ['...SSSS...', 'RRRzRRzRRR', 'NNNNbbNNNN', 'NsNNNNNNsN', 'NNNsNNNNNM', 'MMMMMMMMMM'], tp);
      },
      us: [22, 11],
      s(c, used) {
        if (used)
          return put(
            c,
            1,
            1,
            [
              '.y........s.',
              '.y........s.',
              'RRRR....RRRR',
              'NNNM....NNNM',
              '..zs....sz..',
              '...zs..sz...',
              '...RhhhhR...',
              '...NsNNsM...',
              '...MMMMMM...',
            ],
            tp,
          );
        put(c, 1, 1, ['..SS..', 'RRRRRR', 'NsNNsN', 'NNssNM', 'NsNNsM', 'MMMMMM'], tp);
      },
      sw: 8,
      sus: [14, 11],
    });
  }
  {
    const GREEN = hex('#5f7358'), // faded green paint over pine
      GL = hex('#7a8e6e'),
      GD = hex('#44543f'),
      MAH = P.MAHOGANY,
      BOX = hex('#c0a060'); // boxwood stringing
    const wear = (c, pts) => dots(c, P.PINE, pts);
    add('carpenters-tool-chest', {
      f(c, used) {
        face(c, 2, used ? 3 : 4, 17, 8, GREEN);
        c.row(6, 3, 16, mix(GREEN, 0.9)); // the joint of two boards
        board(c, 1, 9, 18, 10, GD); // the skirting
        c.row(9, 1, 18, GREEN);
        dots(c, IRON, [9, 5, 10, 5, 9, 6]); // the lock
        dots(c, D(GD), [2, 5, 17, 5]); // cleats
        dots(c, ROPE, [1, 5, 1, 6, 1, 7, 18, 5, 18, 6, 18, 7]); // rope handles
        wear(c, [2, 8, 17, 4, 13, 9, 5, 10]);
        if (!used) {
          board(c, 1, 1, 18, 3, GREEN);
          c.row(1, 1, 18, GL);
          return wear(c, [6, 1, 1, 3, 15, 3]);
        }
        c.rect(1, -8, 18, 2, GD); // the lid up: mahogany inside, an inlaid panel
        c.row(-8, 1, 18, GREEN);
        c.rect(2, -7, 17, 2, MAH);
        c.frame(3, -6, 16, 0, BOX);
        dots(c, MAH, [3, -6, 16, -6, 3, 0, 16, 0]);
        put(c, 7, -5, ['..YYYY..', '.YYeeYY.', 'YYeeeeYY', '.YYeeYY.', '..YYYY..'], { Y: BOX, e: hex('#2b242a') }); // a lozenge of boxwood and ebony
        dots(c, L(MAH), [4, -4, 5, -5, 13, -2]);
        c.row(3, 2, 17, GL); // the rim
        put(c, 3, 0, ['w.w.w.w', 'w.w.w.w', 'b.b.b.b'], {}); // the till slid across: chisels
        put(c, 12, -1, ['.ww..', 'w.w.w', 'www.w', '.w.ww'], {}); // two saws racked, handles up
      },
      u: [0, 10, 0],
      s(c, used) {
        face(c, 2, used ? 3 : 4, 10, 8, GREEN);
        board(c, 1, 9, 11, 10, GD);
        c.row(9, 1, 11, GREEN);
        dots(c, D(GD), [4, 5, 8, 5]);
        dots(c, ROPE, [4, 6, 5, 7, 6, 7, 7, 7, 8, 6]); // the rope handle
        wear(c, [2, 8, 9, 10]);
        if (!used) {
          board(c, 1, 1, 11, 3, GREEN);
          c.row(1, 1, 11, GL);
          return wear(c, [1, 3, 8, 1]);
        }
        c.rect(1, -8, 2, 3, GD); // the lid upright, edge on
        c.col(1, -8, 3, GREEN);
        c.col(3, -7, 2, MAH);
        dots(c, BOX, [3, -5, 3, -1]);
        c.line(4, -3, 9, 2, C.brass); // the stay
        c.row(3, 2, 10, GL);
        put(c, 5, 1, ['w.w', 'b.b'], {});
        put(c, 7, -1, ['ww.', 'w.w', 'www'], {});
      },
      sw: 13,
      su: [0, 10, 0],
    });
  }

  /* ---------- the garage, the cobbler, the decorator ---------- */
  add('trolley-jack-red', {
    /* the handle wants to angle up and the wheels to show: two rows more than planned */
    f(c, used) {
      if (used)
        return put(c, 1, 1, [
          '.zSSz.........',
          '..RN..........',
          '..MRN.........',
          '...MRN........',
          '..s.MRN...sxx.',
          'RRRsRMRsss....',
          'MNNMNNNNNM....',
          'sz......sz....',
          'zi......zi....',
        ]);
      put(c, 1, 1, ['............xx', '..........ss..', '.zSSz...ss....', 'RRRRRRRsRN....', 'MNNMNNNNNM....', 'sz......sz....', 'zi......zi....']);
    },
    h: 9,
    us: [16, 11],
    s(c, used) {
      if (used) return put(c, 1, 1, ['.zSSSz.', '..RNM..', '..RNM..', '..RsM..', '..RsM..', 'RRRsRRM', 'NNNNNNM', 'sz...sz', 'zi...zi']);
      put(c, 1, 1, ['...x...', '...s...', '.zSSSz.', 'RRRsRRM', 'NNNNNNM', 'sz...sz', 'zi...zi']);
    },
    sw: 9,
    sus: [9, 11],
  });
  {
    const bp = { L: hex('#86593c'), l: P.LEATHER, e: P.LEATHERD, t: hex('#a88a5c'), h: hex('#4a3526') };
    /* an upside-down Y of iron with a flat sole plate across each of its three ends: the working one level on top,
       the two it stands on slanting, a smaller and a larger */
    const stand = ['...JJIIi...', 'S.JJI.IIi.J', 'JSJI...IIJi', '.JS.....JI.', '..JS...JI..'],
      standT = ['.JJIi.', '.JJIi.', 'SJJIIi', 'SSJIIi', '.SJIi.'];
    add('cobblers-iron-last', {
      /* four columns and four rows more than planned: three feet of iron need them */
      f(c, used) {
        if (used)
          return put(
            c,
            1,
            1,
            ['........hh.', '.tStStSthh.', '.LLlllllle.', '..LLllllle.', '....JLllle.', '....JLllle.', '....JIi....', ...stand],
            bp,
          );
        put(c, 1, 1, ['SSSSSSSSJI.', '...iJIIIIi.', '....JIi....', '....JIi....', '....JIi....', ...stand], bp);
      },
      w: 13,
      h: 12,
      us: [13, 14],
      s(c, used) {
        if (used) return put(c, 1, 1, ['..hh..', '.tSSt.', '.LlLe.', '.Llle.', '.Llle.', '.Llle.', '..JI..', ...standT], bp);
        put(c, 1, 1, ['.SSJi.', '.iJIi.', '..JI..', '..JI..', '..JI..', ...standT], bp);
      },
      sw: 8,
      sus: [8, 14],
    });
  }
  {
    const TOP = hex('#b9a47c'), // hardboard, stained with paste
      PASTE = hex('#d8d2bc'),
      PAPER = hex('#cfc6a8'),
      ROSE = hex('#b07a78'),
      LEAF = hex('#7f9070'),
      PINE = P.PINE;
    const bucket = (c, x, y) =>
      put(c, x, y, ['..w..', '..w..', 'SGGGg', '.GgZ.', '.GgZ.', '.GgZ.'], { G: hex('#b0b3b6'), g: P.TIN, Z: hex('#6a6d72') });
    /* faded flowers on a cream ground */
    const floral = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const k = (x * 2 + y * 3) % 7;
          c.set(x, y, k === 0 ? ROSE : k === 3 ? LEAF : PAPER);
        }
    };
    const brush = (c, x, y) => put(c, x, y, ['.ww.', 'yyyY'], { y: hex('#8a7a5a'), Y: hex('#6a5c44') });
    add('wallpaper-pasting-table', {
      f(c, used) {
        c.line(3, 8, 6, 4, STEELD); // the stays
        c.line(15, 8, 12, 4, STEELD);
        c.col(3, 4, 10, PINE); // thin folding legs
        c.col(15, 4, 10, D(PINE));
        board(c, 1, 2, 17, 3, TOP);
        dots(c, PASTE, [4, 2, 5, 2, 11, 2, 12, 3, 15, 2, 7, 3]);
        dots(c, C.brass, [9, 3]); // the catch where it folds
        bucket(c, 18, 5);
        if (!used) return;
        floral(c, 2, 1, 14, 3); // a length laid out, pasted, hanging over the near edge
        floral(c, 2, 4, 6, 7);
        c.row(1, 2, 14, L(PAPER));
        c.row(8, 3, 6, L(PAPER)); // its end curling
        dots(c, D(PAPER), [2, 7, 2, 8]);
        c.rect(15, 0, 16, 1, PAPER); // the rest of the roll
        dots(c, D(PAPER), [16, 1]);
        dots(c, ROSE, [15, 0]);
        brush(c, 8, -1);
      },
      u: [0, 3, 0],
      s(c, used) {
        c.line(3, 4, 1, 10, PINE);
        c.line(6, 4, 8, 10, D(PINE));
        c.row(7, 3, 6, STEELD);
        board(c, 1, 2, 8, 3, TOP);
        dots(c, PASTE, [3, 2, 6, 3]);
        if (!used) return bucket(c, 2, 5);
        floral(c, 2, 1, 7, 6); // the paper hanging over the end
        c.row(1, 2, 7, L(PAPER));
        c.row(7, 2, 6, L(PAPER));
        dots(c, D(PAPER), [7, 7]);
        brush(c, 3, -1);
      },
      sw: 10,
      su: [0, 3, 0],
    });
  }
};
