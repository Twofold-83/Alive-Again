/* Ordinary: furniture, part a — medieval and Tudor oak, then the Victorian parlour, bedroom and library.
 * Carcases are shapes (face, panel, drawer, legs); carving, cloth and the small things left on them are pixels. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const {
    P,
    D,
    L,
    art,
    dots,
    board,
    face,
    panel,
    drawer,
    legs,
    tleg,
    planksV,
    planksH,
    cabSide,
    hollow,
    pane,
    flame,
    wisp,
    bottle,
    cloth,
    doorOut,
    opened,
  } = H;
  const OAK = hex('#59422c'), // old dark oak
    OAKD = hex('#3f2e20'),
    MAH = hex('#6a3528'),
    WAL = hex('#6b4e36'),
    ROSE = hex('#55302a'), // rosewood
    PINE = hex('#a58454'),
    BR = C.brass,
    IRON = C.iron,
    PEW = P.PEWTER,
    LINEN = P.LINEN,
    CRIMSON = hex('#7a2f34'),
    REDL = hex('#8a3a2c'), // red leather
    GREENL = hex('#3f5a44'), // tooled green leather
    WAX = hex('#cfc6a4'),
    CHEESE = hex('#c2a85a'),
    CRUST = hex('#9a6a3a'),
    MARBLE = hex('#b9b6b0');
  /** A candle standing on yb at x: h high, lit or not. */
  const candle = (c, x, yb, h, lit) => {
    c.col(x, yb - h + 1, yb, WAX);
    if (lit) flame(c, x, yb - h);
    else c.set(x, yb - h, OAKD);
  };
  /** A loaf lying on yb from x0 to x1 (two rows high). */
  const loaf = (c, x0, x1, yb) => {
    c.row(yb, x0, x1, CRUST);
    c.row(yb - 1, x0 + 1, x1 - 1, L(CRUST));
    c.set(x0 + 2, yb - 1, D(CRUST));
  };

  /* ---------- medieval and Tudor ---------- */
  {
    const pal = { o: OAK, l: L(OAK), d: D(OAK), g: C.gold, r: REDL, R: D(REDL), h: L(REDL), i: IRON };
    add('faldstool-folding-x', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '.gg....',
              '.lo....',
              '.lor...',
              '.lorr..',
              '..lor..',
              '..lorR.',
              '..lorR.',
              '..lorR.',
              '..loiR.',
              '..lor..',
              '...lo..',
              '...lo..',
              '...lo..',
              '...lo..',
              '....lo.',
              '...olod',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            'g.........g',
            'l.........o',
            'lhh.....rro',
            '.lhrrrrrRo.',
            '..lRRRRRo..',
            '...l...o...',
            '....l.o....',
            '.....i.....',
            '....o.l....',
            '...o...l...',
            '..o.....l..',
            '.o.......l.',
            'oo.......ld',
          ],
          pal,
        );
      },
      us: [9, 18],
      s(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              'g...g',
              'l...o',
              'l...o',
              'lhrro',
              'lr.Ro',
              'lr.Ro',
              'lrrRo',
              'l.RRo',
              'liiio',
              'l...o',
              'l...o',
              'l...o',
              'l...o',
              'l...o',
              'l...o',
              'l...o',
            ],
            pal,
          );
        art(c, 1, 1, ['g...g', 'l...o', 'lhrro', 'lRRRo', 'l...o', 'l...o', 'l...o', 'liiio', 'l...o', 'l...o', 'l...o', 'l...o', 'ld..od'], pal);
      },
      sw: 8,
      sus: [7, 18],
    });
  }
  add('joint-stool-oak', {
    f(c, used) {
      board(c, 1, 1, 8, 2, OAK);
      c.rect(2, 3, 7, 4, D(OAK));
      c.row(4, 3, 6, OAKD);
      tleg(c, 2, 5, 10, OAK);
      tleg(c, 7, 5, 10, OAK);
      c.row(9, 3, 6, mix(OAK, 1.1)); // the stretcher, worn pale by feet
      if (used) {
        c.rect(2, -3, 3, 0, PEW); // a tankard
        c.col(2, -3, 0, L(PEW));
        c.set(4, -2, PEW);
        c.set(4, -1, D(PEW));
        candle(c, 7, 0, 2, true);
      }
    },
    u: [0, 5, 0],
    s(c, used) {
      c.row(1, 1, 8, L(OAK));
      c.row(2, 2, 7, D(OAK)); // the moulded edge
      c.rect(3, 3, 6, 4, D(OAK));
      c.line(3, 5, 1, 10, OAK);
      c.line(6, 5, 8, 10, OAK);
      c.set(2, 7, L(OAK));
      c.set(7, 7, D(OAK));
      c.row(9, 3, 6, mix(OAK, 1.1));
      if (used) {
        c.rect(5, -3, 6, 0, PEW);
        c.col(5, -3, 0, L(PEW));
        c.set(7, -2, PEW);
        c.set(7, -1, D(PEW));
        candle(c, 2, 0, 2, true);
      }
    },
    su: [0, 5, 0],
  });
  {
    const CUSH = hex('#7a4a30'),
      CLOAK = hex('#3a3442');
    add('wainscot-chair-carved', {
      f(c, used) {
        c.row(1, 4, 9, OAK); // the scrolled cresting
        dots(c, L(OAK), [3, 2, 10, 2, 5, 1, 8, 1]);
        face(c, 2, 2, 11, 12, OAK);
        panel(c, 4, 4, 9, 11, mix(OAK, 0.9));
        for (let i = 0; i < 3; i++) dots(c, L(OAK), [6 - i, 5 + i, 7 + i, 5 + i, 6 - i, 10 - i, 7 + i, 10 - i]); // the lozenge
        dots(c, OAKD, [6, 7, 7, 8]);
        dots(c, L(OAK), [3, 3, 10, 3]);
        for (const x of [1, 11]) {
          c.rect(x, 11, x + 1, 11, L(OAK)); // arms
          c.col(x + (x === 1 ? 0 : 1), 12, 15, OAK);
        }
        board(c, 1, 15, 12, 16, OAK);
        c.rect(3, 14, 10, 14, used ? D(CUSH) : CUSH);
        if (!used) c.row(13, 3, 10, L(CUSH));
        else dots(c, CUSH, [3, 13, 4, 13, 9, 13, 10, 13, 3, 14, 10, 14]); // crushed in the middle
        c.rect(3, 17, 10, 17, D(OAK));
        legs(c, [1, 11], 17, 22, OAK);
        c.row(21, 3, 10, OAKD);
        if (used) {
          cloth(
            c,
            [
              [10, 10],
              [12, 10],
              [12, 20],
              [11, 21],
              [9, 19],
              [9, 13],
            ],
            CLOAK,
            [[10, 12, 10, 19]],
          );
          c.row(10, 10, 12, L(CLOAK));
          c.set(11, 13, L(CLOAK));
        }
      },
      s(c, used) {
        c.rect(2, 1, 3, 22, OAK); // the back, an upright slab
        c.col(2, 1, 22, L(OAK));
        c.set(3, 1, L(OAK));
        c.row(11, 4, 10, L(OAK)); // the arm
        c.set(10, 12, D(OAK));
        tleg(c, 9, 12, 14, OAK);
        board(c, 2, 15, 10, 16, OAK);
        c.rect(4, 14, 9, 14, used ? D(CUSH) : CUSH);
        if (!used) c.row(13, 4, 9, L(CUSH));
        legs(c, [9], 17, 22, OAK);
        c.row(20, 4, 8, OAKD);
        if (used) {
          cloth(
            c,
            [
              [5, 10],
              [10, 10],
              [11, 12],
              [12, 22],
              [9, 22],
              [8, 14],
              [5, 12],
            ],
            CLOAK,
            [
              [9, 13, 10, 21],
              [11, 14, 11, 20],
            ],
          );
          c.row(10, 5, 10, L(CLOAK));
          c.row(22, 9, 13, D(CLOAK));
        }
      },
      sw: 13,
      su: [0, 0, 2],
    });
  }
  add('monks-bench-table', {
    f(c, used) {
      /* the box seat with its lid, between two shaped ends */
      face(c, 3, 11, 22, 15, OAK);
      c.row(10, 3, 22, L(OAK));
      for (const x of [4, 10, 16]) panel(c, x, 12, x + 5, 14, mix(OAK, 0.88));
      for (const x of [1, 23]) {
        c.rect(x, 8, x + 1, 16, OAK);
        c.col(x, 8, 16, x === 1 ? L(OAK) : D(OAK));
        c.set(x + (x === 1 ? 1 : 0), 8, IRON); // the pins the top turns on
      }
      if (!used) {
        face(c, 1, 1, 24, 8, mix(OAK, 1.08)); // the top tipped up as a high back
        planksH(c, 2, 1, 23, 8, D(OAK), 3);
        dots(c, IRON, [2, 7, 23, 7]);
        c.speckle(2, 2, 23, 7, L(OAK), 14, 3);
      } else {
        board(c, 0, 7, 25, 8, mix(OAK, 1.08)); // ...and swung down as a table
        loaf(c, 6, 11, 6);
        c.row(6, 14, 18, P.STEEL); // the knife
        c.row(6, 19, 20, OAKD);
      }
    },
    s(c, used) {
      face(c, 2, 9, 10, 15, OAK);
      panel(c, 4, 11, 8, 14, mix(OAK, 0.88));
      c.row(8, 2, 10, L(OAK)); // the arm
      c.rect(2, 16, 3, 16, OAK);
      c.rect(9, 16, 10, 16, OAK);
      if (!used) {
        c.rect(1, 1, 2, 9, mix(OAK, 1.08)); // the top standing on edge at the back
        c.col(1, 1, 9, L(OAK));
        c.set(3, 8, IRON);
      } else {
        board(c, 0, 6, 12, 7, mix(OAK, 1.08));
        loaf(c, 3, 7, 5);
        c.set(4, 8, IRON);
      }
    },
    sw: 13,
  });
  add('aumbry-wall-cupboard', {
    f(c, used) {
      const SM = mix(OAK, 0.85); // smoke-stained
      face(c, 1, 2, 14, 15, SM);
      c.row(1, 1, 14, L(OAK));
      c.rect(1, 16, 2, 16, OAKD);
      c.rect(13, 16, 14, 16, OAKD);
      if (!used) {
        panel(c, 3, 3, 12, 14, OAK);
        /* pierced tracery: two pointed lights under a quatrefoil */
        dots(c, K, [7, 4, 8, 4, 6, 5, 9, 5, 7, 6, 8, 6]);
        for (const x of [5, 9]) {
          c.col(x, 9, 12, K);
          c.col(x + 1, 8, 12, K);
          c.set(x, 8, OAKD);
        }
        c.row(5, 3, 5, IRON); // strap hinges
        c.row(12, 3, 4, IRON);
        c.rect(12, 9, 13, 10, IRON); // the hasp
        c.set(12, 9, L(IRON));
        return;
      }
      opened(c, 3, 3, 12, 14, OAK);
      c.row(9, 3, 12, L(OAK)); // the shelf
      loaf(c, 4, 8, 8);
      c.rect(10, 6, 11, 8, hex('#7a5a40')); // a jug
      c.set(10, 6, hex('#9a7a58'));
      c.set(9, 7, hex('#7a5a40'));
      c.rect(5, 12, 9, 14, CHEESE); // a round cheese
      c.row(12, 5, 9, L(CHEESE));
      c.set(9, 14, D(CHEESE));
      /* the door swung out to the left, seen from inside, light through its holes */
      face(c, -5, 3, 1, 14, D(OAK));
      dots(c, C.parchment, [-2, 4, -3, 5, -1, 5, -2, 6]);
      for (const x of [-4, -1]) c.col(x, 9, 12, C.parchment);
      c.col(1, 3, 14, IRON);
    },
    u: [6, 0, 0],
    s(c, used) {
      const SM = mix(OAK, 0.85);
      cabSide(c, 1, 2, 8, 15, SM);
      c.row(1, 1, 9, L(OAK));
      c.rect(1, 16, 2, 16, OAKD);
      c.rect(7, 16, 8, 16, OAKD);
      dots(c, IRON, [8, 5, 8, 12]);
      if (used) {
        doorOut(c, 9, 3, 14, 6, OAK);
        dots(c, K, [11, 5, 12, 5, 11, 9, 12, 9, 11, 10, 12, 10]);
        c.set(13, 8, IRON);
        c.col(8, 3, 14, OAKD);
        dots(c, CRUST, [8, 8]);
        dots(c, CHEESE, [8, 13, 8, 12]);
      }
    },
    sw: 11,
    su: [0, 0, 5],
  });
  add('livery-cupboard-court', {
    f(c, used) {
      const b = 24,
        PIL = mix(OAK, 1.25),
        bulb = (x, y0, y1) => {
          c.col(x, y0, y1, PIL);
          c.col(x + 1, y0, y1, OAK);
          c.rect(x - 1, y0 + 2, x + 2, y0 + 4, PIL); // the cup and cover
          c.col(x - 1, y0 + 2, y0 + 4, L(PIL));
          c.col(x + 2, y0 + 2, y0 + 4, D(OAK));
          c.row(y0 + 3, x, x + 1, OAK);
        };
      for (const x of [3, 8, 13]) {
        c.oval(x, 1, x + 3, 3, PEW); // pewter plates stood along the top
        c.set(x + 1, 2, L(PEW));
        c.set(x + 2, 2, D(PEW));
      }
      board(c, 1, 4, 18, 5, OAK);
      dots(c, OAKD, [3, 5, 5, 5, 7, 5, 9, 5, 11, 5, 13, 5, 15, 5]); // a carved frieze
      c.rect(1, 6, 18, 11, mix(OAK, 0.5)); // the shadow under the overhang
      if (!used) {
        face(c, 6, 6, 13, 11, D(OAK)); // the recessed upper cupboard
        c.col(9, 7, 11, OAKD);
        c.col(10, 7, 11, OAK);
        dots(c, IRON, [8, 9, 11, 9]);
      } else {
        hollow(c, 6, 6, 13, 11, OAK);
        c.col(8, 8, 10, BR); // a candlestick
        c.row(11, 7, 9, BR);
        c.set(8, 7, WAX);
        c.rect(10, 10, 12, 11, LINEN); // a cloth bundle
        c.set(11, 9, LINEN);
        c.set(12, 11, D(LINEN));
        c.col(5, 6, 11, L(OAK)); // the doors edge on
        c.col(14, 6, 11, L(OAK));
      }
      bulb(2, 6, 11);
      bulb(16, 6, 11);
      board(c, 1, 12, 18, 13, OAK);
      face(c, 2, 14, 17, 22, OAK);
      panel(c, 3, 15, 9, 21, mix(OAK, 0.9));
      panel(c, 10, 15, 16, 21, mix(OAK, 0.9));
      for (const x of [6, 13]) dots(c, L(OAK), [x, 17, x - 1, 18, x + 1, 18, x, 19]);
      dots(c, IRON, [9, 18, 10, 18]);
      board(c, 1, 23, 18, 23, OAKD);
      c.rect(2, b, 3, b, OAKD);
      c.rect(16, b, 17, b, OAKD);
    },
    s(c, used) {
      const b = 24;
      c.oval(3, 1, 6, 3, PEW);
      c.set(4, 2, L(PEW));
      board(c, 1, 4, 10, 5, OAK);
      face(c, 1, 6, 5, 11, D(OAK)); // the upper cupboard, set back
      c.rect(6, 6, 9, 11, mix(OAK, 0.5));
      c.col(8, 6, 11, mix(OAK, 1.25)); // one bulb pillar under the overhang
      c.rect(7, 8, 9, 10, mix(OAK, 1.25));
      c.col(7, 8, 10, L(mix(OAK, 1.25)));
      c.col(9, 8, 10, D(OAK));
      c.set(8, 9, OAK);
      board(c, 1, 12, 10, 13, OAK);
      cabSide(c, 1, 14, 9, 22, OAK);
      c.row(23, 1, 10, OAKD);
      c.rect(2, b, 3, b, OAKD);
      c.rect(8, b, 9, b, OAKD);
      if (used) {
        c.rect(6, 6, 11, 11, OAK); // a door hanging open, in front of the pillar
        c.col(6, 6, 11, L(OAK));
        panel(c, 7, 7, 10, 10, mix(OAK, 0.9));
        c.set(10, 9, IRON);
      }
    },
    sw: 12,
    su: [0, 0, 1],
  });
  {
    const GESSO = hex('#a89a70'),
      RED = hex('#8a3c30'),
      BLUE = hex('#4a5a66'),
      GILT = hex('#a88a3c');
    add('cassone-painted-chest', {
      f(c, used) {
        face(c, 2, 3, 23, 9, GILT);
        c.rect(4, 4, 21, 8, GESSO); // the painted front: a procession, faded
        for (let i = 0; i < 6; i++) {
          const x = 5 + i * 3,
            col = [RED, BLUE, GILT, RED, D(RED), BLUE][i];
          c.col(x, 6, 8, col);
          c.set(x + 1, 7, col);
          c.set(x + 1, 8, D(col));
          c.set(x, 5, C.flesh);
        }
        c.speckle(4, 4, 21, 8, D(GESSO), 9, 5); // the gesso cracked
        dots(c, D(GILT), [3, 4, 3, 6, 3, 8, 22, 4, 22, 6, 22, 8]);
        for (const x of [2, 21]) {
          c.rect(x, 10, x + 2, 11, GILT); // lion feet
          c.row(11, x + (x === 2 ? 0 : 1), x + (x === 2 ? 1 : 2), D(GILT));
        }
        c.row(10, 5, 20, OAKD);
        if (!used) {
          board(c, 1, 1, 24, 2, mix(GILT, 0.85));
          c.speckle(1, 1, 24, 2, OAK, 5, 2); // the lid edge worn to the wood
          return;
        }
        /* the lid propped open: inside it a painted face */
        face(c, 1, -7, 24, 1, mix(GILT, 0.85));
        c.rect(3, -5, 22, 0, mix(BLUE, 0.8));
        c.oval(10, -5, 15, 0, blend(C.flesh, GESSO, 0.4));
        c.row(-5, 11, 14, hex('#5a3e26')); // her hair
        c.col(10, -4, -2, hex('#5a3e26'));
        c.col(15, -4, -2, hex('#5a3e26'));
        dots(c, K, [12, -3, 14, -3]);
        dots(c, RED, [13, -1]);
        dots(c, D(GESSO), [5, -4, 7, -1, 18, -3, 20, -5, 19, 0, 4, 0, 11, -1]); // flaking
        c.row(2, 3, 22, LINEN); // folded linen and a veil
        c.row(3, 3, 22, D(LINEN));
        c.rect(15, 1, 20, 2, C.ghost);
        c.set(21, 2, C.ghost);
      },
      u: [0, 8, 0],
      s(c, used) {
        face(c, 2, 3, 9, 9, GILT);
        c.rect(4, 4, 7, 8, GESSO);
        c.speckle(4, 4, 7, 8, D(GESSO), 6, 5);
        dots(c, IRON, [5, 5, 6, 5, 4, 6, 7, 6]); // the carved handle
        c.rect(2, 10, 3, 11, GILT);
        c.rect(8, 10, 9, 11, GILT);
        if (!used) return board(c, 1, 1, 10, 2, mix(GILT, 0.85));
        c.line(1, 2, 3, -7, mix(GILT, 0.85)); // the lid raised high on its hinge at the back
        c.line(2, 2, 4, -7, mix(BLUE, 0.8));
        c.row(2, 3, 9, LINEN);
        c.row(1, 4, 7, LINEN);
        c.set(8, 1, C.ghost);
      },
      sw: 12,
      su: [0, 8, 0],
    });
  }
  {
    const TICK = hex('#b8a880'),
      WOOLG = hex('#77756f');
    add('trundle-bed-low', {
      f(c, used) {
        board(c, 1, 4, 30, 5, PINE);
        dots(c, D(PINE), [4, 5, 8, 5, 12, 5, 16, 5, 20, 5, 24, 5, 28, 5]); // rope holes
        c.rect(1, 2, 1, 3, PINE);
        c.rect(30, 3, 30, 3, PINE);
        c.row(3, 2, 29, TICK); // the ticking mattress
        dots(c, hex('#6f7a86'), [3, 3, 5, 3, 7, 3]);
        c.rect(2, 2, 6, 2, C.white); // a flat pillow
        c.rect(8, 2, 29, 3, WOOLG);
        c.row(2, 8, 29, L(WOOLG));
        c.col(8, 2, 3, D(WOOLG));
        for (const x of [3, 26]) {
          c.rect(x, 6, x + 1, 7, D(PINE)); // little wooden wheels
          c.set(x, 6, PINE);
        }
        if (used) {
          c.poly(
            [
              [8, 2],
              [10, 0],
              [14, -1],
              [22, 0],
              [27, 1],
              [29, 2],
            ],
            WOOLG,
          ); // someone small under the blanket
          c.line(10, 0, 14, -1, L(WOOLG));
          c.row(-1, 14, 20, L(WOOLG));
          dots(c, D(WOOLG), [15, 1, 21, 1, 24, 2]);
          c.rect(12, 4, 12, 6, C.flesh); // one hand over the edge
          c.set(13, 4, C.flesh);
        }
      },
      u: [0, 2, 0],
      s(c, used) {
        face(c, 1, 3, 14, 5, PINE);
        c.row(2, 2, 13, L(WOOLG));
        for (const x of [2, 12]) {
          c.rect(x, 6, x + 1, 7, D(PINE));
          c.set(x, 6, PINE);
        }
        if (used) {
          c.oval(4, 0, 11, 3, WOOLG);
          c.row(0, 6, 9, L(WOOLG));
          c.row(3, 1, 14, PINE);
        }
      },
      sw: 16,
      su: [0, 2, 0],
    });
  }
  {
    const holes = (c, x0, x1, y0, y1, col = K) => {
      for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) c.set(x, y, col);
    };
    const MUS = hex('#c4b894');
    add('hutch-on-legs-pierced', {
      f(c, used) {
        face(c, 1, 2, 14, 14, PINE);
        c.row(1, 1, 14, L(PINE));
        legs(c, [2, 12], 15, 20, D(PINE));
        c.row(18, 4, 11, D(PINE));
        if (!used) {
          for (const x of [2, 8]) {
            c.frame(x, 3, x + 5, 13, D(PINE));
            holes(c, x + 1, x + 4, 5, 11, OAKD);
          }
          c.rect(7, 7, 8, 8, OAK); // the turn-button
          c.set(7, 7, L(OAK));
          return;
        }
        opened(c, 2, 3, 13, 13, PINE);
        c.row(8, 2, 13, PINE);
        c.rect(3, 5, 5, 7, hex('#8a6a4a')); // crocks
        c.row(5, 3, 5, hex('#b8a888'));
        c.rect(7, 6, 8, 7, hex('#6a5a4a'));
        c.set(7, 6, hex('#9a8a70'));
        c.col(11, 3, 4, IRON); // a ham in muslin on its hook
        c.oval(10, 5, 12, 10, MUS);
        c.set(12, 9, D(MUS));
        c.set(10, 6, C.white);
        c.rect(4, 12, 5, 13, P.GREYFUR); // a mouse
        c.set(3, 13, P.GREYFUR);
        c.set(3, 12, P.PINK);
        c.row(13, 6, 7, P.PINK);
        for (const [x0, x1] of [
          [-4, 1],
          [14, 19],
        ]) {
          face(c, x0, 3, x1, 13, mix(PINE, 0.9)); // the doors flat, light through the holes
          holes(c, x0 + 1, x1 - 1, 5, 11, C.parchment);
        }
      },
      u: [5, 0, 5],
      s(c, used) {
        cabSide(c, 1, 2, 8, 14, PINE);
        planksV(c, 3, 4, 6, 12, D(PINE), 2);
        c.row(1, 1, 9, L(PINE));
        legs(c, [1, 7], 15, 20, D(PINE));
        c.row(18, 3, 6, D(PINE));
        if (used) {
          doorOut(c, 9, 3, 13, 6, PINE);
          holes(c, 10, 13, 5, 11, OAKD);
          c.col(8, 3, 13, OAKD);
          c.rect(8, 5, 8, 9, MUS); // the ham hanging just inside
          c.set(8, 4, IRON);
        }
      },
      sw: 11,
      su: [0, 0, 5],
    });
  }

  /* ---------- the Victorian study and parlour ---------- */
  add('davenport-writing-desk', {
    f(c, used) {
      const b = 18;
      face(c, 3, 8, 10, 16, mix(WAL, 0.85)); // the recessed front
      panel(c, 4, 9, 9, 15, WAL);
      c.speckle(5, 10, 8, 14, L(WAL), 4, 3); // burr
      tleg(c, 2, 8, 16, WAL);
      tleg(c, 11, 8, 16, WAL);
      board(c, 1, 17, 12, 18, WAL);
      board(c, 1, 6, 12, 7, WAL); // the front edge of the desk box
      c.set(6, 7, BR);
      if (!used) {
        c.rect(2, 3, 11, 5, GREENL); // the slope, leather-topped
        c.row(3, 2, 11, L(GREENL));
        c.frame(1, 3, 12, 5, WAL);
        c.row(2, 2, 11, WAL);
        c.row(1, 2, 11, BR); // brass gallery
        c.set(2, 1, L(BR));
        return;
      }
      c.rect(1, 3, 12, 5, mix(WAL, 0.5)); // the well
      c.rect(2, 4, 6, 5, C.paper);
      c.row(4, 2, 5, C.white);
      c.rect(8, 4, 10, 5, C.parchment); // letters tied with ribbon
      c.col(9, 4, 5, CRIMSON);
      c.row(3, 2, 10, D(WAL)); // pen tray
      dots(c, K, [3, 3, 4, 3]);
      face(c, 1, -4, 12, 2, WAL); // the lid lifted
      c.rect(2, -3, 11, 1, mix(WAL, 0.75));
      c.row(-5, 2, 11, BR);
    },
    u: [0, 6, 0],
    s(c, used) {
      c.poly(
        [
          [1, 3],
          [11, 5],
          [11, 7],
          [1, 7],
        ],
        WAL,
      ); // the slope in profile
      c.line(1, 2, 11, 4, GREENL);
      dots(c, BR, [1, 1, 2, 1]);
      c.row(7, 1, 11, D(WAL));
      face(c, 1, 8, 8, 16, WAL);
      for (let i = 0; i < 4; i++) drawer(c, 2, 9 + i * 2, 7, 10 + i * 2, mix(WAL, 1.08));
      tleg(c, 10, 8, 16, WAL);
      board(c, 1, 17, 11, 18, WAL);
      if (used) {
        c.rect(1, 12, 8, 15, mix(WAL, 1.2)); // a side drawer pulled out towards us
        c.row(11, 2, 7, C.paper);
        c.row(12, 1, 8, L(mix(WAL, 1.2)));
        c.row(15, 1, 8, D(WAL));
        c.set(4, 13, BR);
        c.set(5, 13, BR);
        c.row(16, 2, 7, OAKD);
      }
    },
    sw: 13,
  });
  add('canterbury-music-rack', {
    f(c, used) {
      if (used) {
        c.rect(2, -1, 4, 5, C.parchment); // yellowed music, a folded newspaper
        c.col(2, -1, 5, L(C.parchment));
        dots(c, K, [3, 0, 3, 2]);
        c.rect(5, 0, 6, 5, C.paper);
        c.rect(7, -2, 9, 5, hex('#b8a878'));
        c.row(-2, 7, 9, C.paper);
        dots(c, hex('#5a5048'), [8, 0, 8, 2, 8, 4]);
        c.rect(9, 1, 10, 5, hex('#9a968a'));
        c.set(9, 1, hex('#b8b4a6'));
      }
      c.col(1, 1, 5, ROSE);
      c.col(11, 1, 5, ROSE);
      c.set(1, 1, L(ROSE));
      dots(c, ROSE, [2, 2, 3, 2, 9, 2, 10, 2]); // the dipping top rail
      c.row(3, 4, 8, ROSE);
      for (const x of [3, 5, 7, 9]) c.col(x, 3, 5, mix(ROSE, 1.2));
      face(c, 1, 6, 11, 7, ROSE);
      dots(c, BR, [4, 7, 8, 7]);
      dots(c, ROSE, [1, 8, 11, 8]);
      dots(c, BR, [1, 9, 11, 9]); // castors
    },
    u: [0, 3, 0],
    s(c, used) {
      if (used) {
        c.col(2, -1, 5, C.parchment);
        c.col(4, -2, 5, hex('#b8a878'));
        c.set(4, -2, C.paper);
        c.col(6, 0, 5, hex('#9a968a'));
      }
      for (const [x, y] of [
        [1, 1],
        [3, 2],
        [5, 2],
        [7, 1],
      ]) {
        c.col(x, y, 5, ROSE); // the divisions edge on
        c.set(x, y, L(ROSE));
      }
      face(c, 1, 6, 7, 7, ROSE);
      dots(c, ROSE, [1, 8, 7, 8]);
      dots(c, BR, [1, 9, 7, 9]);
    },
    sw: 9,
    su: [0, 3, 0],
  });
  {
    const SHAWL = hex('#4a6462'),
      pal = { m: MAH, l: L(MAH), d: D(MAH), r: CRIMSON, h: L(CRIMSON), R: D(CRIMSON), t: SHAWL, T: L(SHAWL), y: C.mustard, e: D(SHAWL) };
    add('balloon-back-chair', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '...lmmm...',
            '..l....m..',
            '.l......m.',
            '.l......m.',
            '.l......m.',
            '.l......m.',
            '.lmmmmmmm.',
            '..l....m..',
            '..l....m..',
            '.hhhhhhhh.',
            'hrrrrrrrrr',
            'rrrrrrrrRR',
            'lmmmmmmmmd',
            'lm......md',
            '.l......m.',
            '.l......m.',
            '.l......m.',
            'l........m',
            'l........m',
          ],
          pal,
        );
        if (used) art(c, 1, 1, ['..TTTTTt..', '.TtytTtyt.', '.TttTyttt.', '.TyttttTe.', '.Ttt..tye.', '.Tt....te.', '.Te....te.', '.y.e..y.e.'], pal);
      },
      s(c, used) {
        art(
          c,
          2,
          1,
          [
            '.m.......',
            '.m.......',
            'l........',
            'l........',
            'l........',
            'l........',
            '.l.......',
            '.l.......',
            '.l.......',
            '.lhhhhhh.',
            '.lrrrrrrr',
            '.lrrrrrRR',
            '.lmmmmmmm',
            '.l.....mm',
            '.l.....m.',
            '.l......m',
            'l.......m',
            'l.......m',
            'l......m.',
          ],
          pal,
        );
        if (used) art(c, 1, 1, ['.TT.', 'TtTt', 'Ttyt', 'Ttte', 'Tyt.', 'Tte.', 'tte.', 'Tye.', 'tte.', 'y.e.'], pal);
      },
      sw: 12,
    });
  }
  {
    const SAGE = hex('#78846a'),
      KNIT = hex('#c8b8a8'),
      pal = {
        s: SAGE,
        h: L(SAGE),
        d: D(SAGE),
        b: mix(SAGE, 0.5),
        w: hex('#959a84'),
        m: MAH,
        c: C.white,
        k: KNIT,
        K: D(KNIT),
        p: hex('#b88a84'),
        i: C.bone,
        r: hex('#a8504a'),
      };
    add('button-back-nursing-chair', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '..hhhhhhh..',
            '.hsssssssd.',
            '.hsbsssbsd.',
            '.hsssssssd.',
            '.hsssbsssd.',
            '.hsbsssbsd.',
            '.hsssssssd.',
            '..ssbsbss..',
            '..sdddddd..',
            '.hwwwwwwww.',
            'hswwwwwwwsd',
            'sssssssssdd',
            'ddddddddddd',
            '.m.......m.',
            '.m.......m.',
            '.c.......c.',
          ],
          pal,
        );
        if (used) art(c, 1, 8, ['..kk.......', '.kkpkk.....', 'kKkkkpk.rii', '.kpkKkk....'], pal);
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            '.hs.......',
            'hsd.......',
            'hsd.......',
            'hsd.......',
            'hsd.......',
            '.hsd......',
            '.hsd......',
            '..hs......',
            '..hsd.....',
            '..hswwwww.',
            '..swwwwwws',
            '..ssssssss',
            '..dddddddd',
            '..m.....m.',
            '.m......m.',
            '.c......c.',
          ],
          pal,
        );
        if (used) art(c, 4, 9, ['.kk....', 'kpkkkk.', '.kkKkpk', '....kkK', '.....kk', '.....pk', '.....k.'], pal);
      },
      sw: 12,
      su: [0, 0, 1],
    });
  }
  {
    const PLUM = hex('#5a3454'),
      EB = hex('#2e2830'),
      FRINGE = hex('#8a7434'),
      top = [0, 3, 2, 1, 1, 1, 1, 1, 2, 3, 4, 6, 7, 7, 6, 4, 3, 2, 1, 1, 1, 1, 1, 2, 3],
      fan = (c, x, y) => {
        art(c, x, y, ['.ppp.', 'pPpPp', '.pPp.', '..e..'], { p: C.paper, P: hex('#a88a84'), e: OAKD });
      },
      glove = (c, x, y, n = 3) => {
        c.col(x, y, y + n, C.white);
        c.col(x + 1, y, y + n - 1, LINEN);
      };
    add('tete-a-tete-love-seat', {
      f(c, used) {
        for (let x = 1; x <= 24; x++) {
          const near = x > 12; // the right-hand seat has its back to us
          c.col(x, top[x], 13, near ? D(PLUM) : PLUM);
          c.set(x, top[x], EB);
          if (!near && top[x] < 9) c.set(x, top[x] + 1, L(PLUM));
        }
        for (const [x, y] of [
          [3, 4],
          [6, 3],
          [9, 5],
          [4, 7],
          [7, 6],
          [10, 8],
        ])
          c.set(x, y, mix(PLUM, 0.55)); // buttons
        c.rect(1, 10, 12, 12, PLUM); // the seat we can see
        c.row(10, 1, 12, L(PLUM));
        c.row(13, 1, 12, D(PLUM));
        c.col(13, 8, 13, EB); // the frame where the two meet
        c.col(24, 4, 13, EB);
        dots(c, mix(PLUM, 0.9), [16, 5, 20, 5, 18, 8, 15, 10, 21, 10]);
        for (let x = 1; x <= 24; x++) c.col(x, 14, 15, x % 2 ? FRINGE : D(FRINGE));
        dots(c, EB, [2, 16, 12, 16, 13, 16, 23, 16]);
        if (used) {
          fan(c, 2, 7);
          c.line(8, 9, 11, 8, hex('#a88a84')); // the other fan, shut
          glove(c, 17, 1, 4); // gloves over the back
          glove(c, 20, 1, 3);
          c.row(0, 17, 21, C.white);
        }
      },
      u: [0, 1, 0],
      s(c, used) {
        c.rect(11, 3, 12, 13, D(PLUM)); // the far seat's back behind
        c.col(12, 3, 13, EB);
        c.set(11, 2, EB);
        c.rect(2, 2, 10, 9, PLUM);
        c.row(1, 3, 9, EB);
        dots(c, EB, [2, 2, 10, 2]);
        c.row(2, 3, 9, L(PLUM));
        for (const [x, y] of [
          [4, 4],
          [8, 4],
          [6, 6],
          [4, 8],
          [8, 8],
        ])
          c.set(x, y, mix(PLUM, 0.55));
        c.rect(1, 10, 11, 12, PLUM);
        c.row(10, 1, 11, L(PLUM));
        c.row(13, 1, 11, D(PLUM));
        for (let x = 1; x <= 12; x++) c.col(x, 14, 15, x % 2 ? FRINGE : D(FRINGE));
        dots(c, EB, [2, 16, 11, 16]);
        if (used) {
          fan(c, 2, 7);
          glove(c, 8, 10, 4); // gloves dangling over the edge
          glove(c, 10, 10, 3);
        }
      },
      sw: 14,
    });
  }
  add('teapoy-tea-caddy-table', {
    f(c, used) {
      if (used) {
        face(c, 1, -4, 8, 1, mix(ROSE, 0.8)); // the lid thrown back
        c.rect(2, -3, 7, 0, hex('#3e4a40'));
        c.rect(2, -1, 3, 1, P.TIN); // two canisters and the mixing bowl
        c.row(-1, 2, 3, L(P.TIN));
        c.rect(6, -1, 7, 1, P.TIN);
        c.row(-1, 6, 7, L(P.TIN));
        c.rect(4, 0, 5, 1, C.glassLight);
        c.set(4, 0, C.white);
      }
      face(c, 1, 2, 8, 6, ROSE);
      if (!used) {
        c.row(1, 1, 8, L(ROSE));
        c.row(3, 1, 8, D(ROSE));
      }
      dots(c, BR, [4, 4]);
      c.set(5, 4, K);
      c.rect(4, 7, 5, 11, ROSE);
      c.col(4, 7, 11, L(ROSE));
      dots(c, ROSE, [3, 9, 6, 9]);
      c.line(4, 12, 1, 13, ROSE);
      c.line(5, 12, 8, 13, ROSE);
      c.rect(4, 12, 5, 13, D(ROSE));
      dots(c, BR, [1, 14, 4, 14, 5, 14, 8, 14]); // lion-paw feet
    },
    u: [0, 5, 0],
    s(c, used) {
      if (used) {
        c.line(2, 1, 1, -4, mix(ROSE, 0.8));
        c.line(3, 1, 2, -4, hex('#3e4a40'));
        c.rect(4, 0, 5, 1, P.TIN);
        c.row(0, 4, 5, L(P.TIN));
        c.set(6, 1, C.glassLight);
      }
      face(c, 2, 2, 7, 6, ROSE);
      if (!used) {
        c.row(1, 2, 7, L(ROSE));
        c.row(3, 2, 7, D(ROSE));
      }
      c.rect(4, 7, 5, 11, ROSE);
      c.col(4, 7, 11, L(ROSE));
      dots(c, ROSE, [3, 9, 6, 9]);
      c.line(4, 12, 2, 13, D(ROSE));
      c.line(5, 12, 8, 13, ROSE);
      dots(c, BR, [2, 14, 8, 14]);
      c.set(1, 14, BR);
    },
    su: [0, 5, 0],
  });
  {
    const laid = (c, used, turned) => {
      const X = (x) => (turned ? 11 - x : x);
      c.rect(5, 1, 6, 16, MAH);
      c.col(5, 1, 16, L(MAH));
      c.col(6, 1, 16, D(MAH));
      c.set(5, 1, BR);
      board(c, 3, 4, 8, 5, MAH);
      board(c, 2, 9, 9, 10, MAH);
      board(c, 1, 14, 10, 15, MAH);
      c.line(5, 17, 2, 20, MAH);
      c.line(6, 17, 9, 20, D(MAH));
      c.rect(5, 17, 6, 19, D(MAH));
      dots(c, MAH, [1, 20, 10, 20]);
      if (!used) return;
      /* top: cups; middle: cheese and a glass dome; bottom: decanters */
      for (const x of [3, 8]) {
        c.set(X(x), 3, C.white);
        c.set(X(x), 2, C.bone);
      }
      c.rect(Math.min(X(2), X(3)), 8, Math.max(X(2), X(3)), 8, CHEESE);
      c.set(X(3), 7, L(CHEESE));
      for (const x of [7, 8, 9]) c.col(X(x), 7, 8, C.glassLight); // the dome
      c.set(X(8), 6, C.glassLight);
      c.set(X(8), 8, CRUST);
      c.set(X(turned ? 9 : 7), 7, C.white);
      for (const [x, col] of [
        [1, hex('#8a5a2a')],
        [10, C.wine],
      ]) {
        const a = X(x),
          b2 = X(x === 1 ? 2 : 9);
        c.rect(Math.min(a, b2), 12, Math.max(a, b2), 13, col);
        c.col(a, 10, 11, C.glassLight);
        c.set(a, 9, C.bone);
      }
      dots(c, C.white, [X(4), 13, X(7), 13]);
    };
    add('dumb-waiter-tiered', { f: (c, used) => laid(c, used, false), s: (c, used) => laid(c, used, true), sw: 12 });
  }
  add('wellington-chest-locking', {
    f(c, used) {
      board(c, 1, 1, 12, 2, MAH);
      face(c, 1, 3, 12, 22, D(MAH));
      const out = used ? [1, 4] : [];
      for (let i = 0; i < 7; i++) {
        const y = 3 + i * 3;
        if (out.includes(i)) continue;
        c.rect(2, y, 9, y + 1, MAH);
        c.row(y, 2, 9, L(MAH));
        dots(c, OAKD, [4, y + 1, 7, y + 1]);
      }
      board(c, 1, 23, 12, 24, MAH);
      if (!used) {
        c.rect(10, 3, 11, 22, mix(MAH, 1.12)); // the locking stile
        c.col(10, 3, 22, L(MAH));
        c.set(10, 12, BR);
        c.set(10, 13, K);
        return;
      }
      c.rect(10, 3, 11, 22, mix(MAH, 0.55));
      face(c, 12, 3, 14, 22, mix(MAH, 1.12)); // ...swung open
      c.set(13, 12, BR);
      for (const i of out) {
        const y = 3 + i * 3;
        c.rect(1, y, 10, y, C.white); // specimens in cotton wool
        dots(c, i === 1 ? hex('#3a4a3a') : hex('#b06a2e'), [3, y, 6, y, 8, y]);
        c.rect(1, y + 1, 10, y + 2, mix(MAH, 1.15));
        c.row(y + 1, 1, 10, L(mix(MAH, 1.15)));
        dots(c, OAKD, [4, y + 2, 7, y + 2]);
        c.row(y + 3, 2, 9, K);
      }
    },
    u: [0, 0, 3],
    s(c, used) {
      board(c, 1, 1, 9, 2, MAH);
      cabSide(c, 1, 3, 8, 22, MAH);
      c.col(8, 3, 22, mix(MAH, 1.12));
      board(c, 1, 23, 9, 24, MAH);
      if (used)
        for (const y of [6, 15]) {
          c.rect(9, y + 1, 12, y + 2, mix(MAH, 1.15));
          c.row(y, 9, 11, C.white);
          c.set(13, y + 1, OAKD);
        }
    },
    sw: 11,
    su: [0, 0, 4],
  });
  {
    const TEAK = hex('#7c5634'),
      corners = (c, x0, y0, x1, y1) => {
        dots(c, BR, [x0, y0, x0 + 1, y0, x0, y0 + 1, x1, y0, x1 - 1, y0, x1, y0 + 1, x0, y1, x0 + 1, y1, x0, y1 - 1, x1, y1, x1 - 1, y1, x1, y1 - 1]);
      },
      dr = (c, x0, y0, x1, y1) => {
        c.rect(x0, y0, x1, y1, mix(TEAK, 1.1));
        c.row(y0, x0, x1, L(TEAK));
        c.row(y1, x0, x1, D(TEAK));
        const y = (y0 + y1) >> 1;
        if (x1 - x0 > 8) (c.row(y, x0 + 2, x0 + 4, BR), c.row(y, x1 - 4, x1 - 2, BR));
        else c.row(y, ((x0 + x1) >> 1) - 1, ((x0 + x1) >> 1) + 1, BR);
      };
    add('campaign-chest-brass', {
      f(c, used) {
        face(c, 1, 1, 20, 8, TEAK);
        face(c, 1, 9, 20, 15, TEAK);
        c.row(8, 1, 20, mix(TEAK, 0.5));
        dr(c, 3, 2, 6, 4);
        dr(c, 15, 2, 18, 4);
        dr(c, 3, 5, 18, 7);
        dr(c, 3, 10, 18, 12);
        dr(c, 3, 13, 18, 14);
        corners(c, 1, 1, 20, 8);
        corners(c, 1, 9, 20, 15);
        c.rect(2, 16, 3, 16, D(TEAK));
        c.rect(18, 16, 19, 16, D(TEAK));
        if (!used) {
          c.rect(8, 2, 13, 4, mix(TEAK, 1.1));
          c.row(2, 8, 13, L(TEAK));
          c.rect(10, 3, 11, 3, BR); // the sunk pull
          c.set(10, 3, D(BR));
          return;
        }
        hollow(c, 8, 2, 13, 4, TEAK); // the secretaire: pigeonholes, and the flap let down
        c.col(10, 2, 4, TEAK);
        c.col(12, 2, 4, TEAK);
        dots(c, C.paper, [8, 3, 9, 4, 11, 3, 11, 4, 13, 4]);
        c.rect(7, 5, 14, 6, GREENL);
        c.row(5, 8, 13, L(GREENL));
        c.frame(7, 5, 14, 7, mix(TEAK, 1.1));
        c.row(5, 8, 13, L(GREENL));
        c.row(7, 7, 14, L(TEAK));
        c.row(8, 8, 13, K);
        dots(c, BR, [7, 7, 14, 7]);
      },
      s(c, used) {
        face(c, 1, 1, 10, 8, TEAK);
        face(c, 1, 9, 10, 15, TEAK);
        c.row(8, 1, 10, mix(TEAK, 0.5));
        corners(c, 1, 1, 10, 8);
        corners(c, 1, 9, 10, 15);
        for (const y of [4, 12]) {
          c.row(y, 4, 7, BR); // the carrying handles
          dots(c, D(BR), [4, y + 1, 7, y + 1]);
          c.row(y - 1, 4, 7, D(TEAK));
        }
        c.rect(2, 16, 3, 16, D(TEAK));
        c.rect(8, 16, 9, 16, D(TEAK));
        if (used) {
          c.row(4, 11, 13, GREENL);
          c.row(5, 11, 13, L(TEAK));
          c.set(10, 3, C.paper);
          c.set(11, 3, C.paper);
        }
      },
      sw: 12,
      su: [0, 0, 3],
    });
  }
  {
    const swan = (c, x, y) => {
      dots(c, BR, [x - 1, y, x + 1, y, x, y + 1]);
    };
    const STOCK = hex('#c8a898');
    add('tallboy-chest-on-chest', {
      f(c, used) {
        c.row(1, 1, 18, L(MAH)); // the cornice and its dentils
        c.row(2, 1, 18, MAH);
        for (let x = 2; x <= 17; x++) c.set(x, 3, x % 2 ? OAKD : MAH);
        face(c, 2, 4, 17, 17, D(MAH));
        board(c, 1, 18, 18, 19, MAH);
        face(c, 1, 20, 18, 31, D(MAH));
        c.row(32, 1, 18, D(MAH));
        for (const x of [1, 16]) c.rect(x, 33, x + 2, 34, MAH);
        dots(c, D(MAH), [3, 34, 16, 34]);
        const long = [
            [3, 8, 16, 10],
            [3, 11, 16, 13],
            [3, 14, 16, 16],
            [2, 21, 17, 23],
            [2, 24, 17, 27],
            [2, 28, 17, 31],
          ],
          out = used ? [1, 4] : [];
        for (const x of [3, 8, 13]) {
          drawer(c, x, 5, x + 3, 7, MAH);
        }
        long.forEach(([x0, y0, x1, y1], i) => {
          if (out.includes(i)) return;
          c.rect(x0, y0, x1, y1, MAH);
          c.row(y0, x0, x1, L(MAH));
          c.row(y1, x0, x1, D(MAH));
          swan(c, x0 + 3, y0 + 1);
          swan(c, x1 - 3, y0 + 1);
        });
        for (const i of out) {
          const [x0, y0, x1, y1] = long[i];
          hollow(c, x0, y0, x1, y0 + 1, MAH);
          c.rect(x0 - 1, y0 + 2, x1 + 1, y1 + 2, mix(MAH, 1.15)); // pulled out
          c.row(y0 + 2, x0 - 1, x1 + 1, L(mix(MAH, 1.15)));
          swan(c, x0 + 3, y0 + 3);
          swan(c, x1 - 3, y0 + 3);
          c.row(y1 + 3, x0, x1, K);
          c.rect(x0 + 1, y0, x1 - 2, y0 + 1, LINEN); // linen
          c.row(y0 - 1, x0 + 2, x0 + 6, C.white);
          c.row(y0, x0 + 1, x1 - 4, C.white);
          dots(c, D(LINEN), [x0 + 5, y0 + 1, x0 + 9, y0 + 1]);
          if (i === 1) {
            c.col(11, y0, y0 + 7, STOCK); // a silk stocking over the edge
            c.set(12, y0, STOCK);
            c.set(12, y0 + 7, STOCK);
            c.set(11, y0 + 3, L(STOCK));
          } else {
            c.rect(5, y0 + 1, 7, y0 + 4, LINEN);
            c.set(6, y0 + 5, LINEN);
            c.col(7, y0 + 2, y0 + 4, D(LINEN));
          }
        }
      },
      s(c, used) {
        c.row(1, 1, 10, L(MAH));
        c.row(2, 1, 10, MAH);
        for (let x = 2; x <= 9; x++) c.set(x, 3, x % 2 ? OAKD : MAH);
        cabSide(c, 2, 4, 8, 17, MAH);
        board(c, 1, 18, 10, 19, MAH);
        cabSide(c, 1, 20, 9, 31, MAH);
        c.row(32, 1, 10, D(MAH));
        c.rect(1, 33, 2, 34, MAH);
        c.rect(8, 33, 9, 34, MAH);
        if (used) {
          for (const [x, y, h] of [
            [9, 11, 3],
            [10, 24, 4],
          ]) {
            c.rect(x, y, x + 3, y + h - 1, mix(MAH, 1.15));
            c.col(x + 3, y, y + h - 1, L(mix(MAH, 1.15)));
            c.row(y - 1, x, x + 2, C.white);
            c.set(x + 4, y + 1, BR);
          }
          c.col(11, 10, 16, STOCK);
          c.set(11, 9, C.white);
        }
      },
      sw: 12,
      su: [0, 0, 4],
    });
  }
  {
    const MIR = hex('#6c7c84');
    add('chiffonier-mirror-back', {
      f(c, used) {
        c.row(1, 8, 13, MAH); // the carved crest
        dots(c, L(MAH), [7, 2, 14, 2, 10, 1, 11, 1]);
        face(c, 3, 2, 18, 11, MAH);
        board(c, 2, 3, 19, 4, mix(MAH, 1.12)); // the shelf on its scroll brackets
        dots(c, L(MAH), [3, 5, 4, 5, 3, 6, 18, 5, 17, 5, 18, 6]);
        c.rect(5, 5, 16, 10, used ? blend(MIR, C.glow, 0.12) : MIR);
        if (!used) {
          c.line(6, 9, 9, 6, blend(MIR, C.glassLight, 0.6));
          c.speckle(5, 5, 16, 10, hex('#4a4a44'), 5, 4); // foxed
        } else {
          c.rect(7, 6, 9, 9, blend(MIR, C.glow, 0.5)); // a dim room in it: a window, someone standing
          c.col(8, 6, 9, MIR);
          c.col(13, 7, 10, hex('#2e3038'));
          c.set(13, 6, hex('#8a7a6a'));
          c.speckle(5, 5, 16, 10, hex('#4a4a44'), 9, 4);
        }
        board(c, 1, 12, 20, 13, MARBLE);
        dots(c, D(MARBLE), [4, 12, 5, 13, 11, 12, 15, 13, 16, 12]);
        face(c, 2, 14, 19, 22, MAH);
        board(c, 1, 23, 20, 24, D(MAH));
        if (!used) {
          panel(c, 3, 15, 10, 21, mix(MAH, 1.1));
          panel(c, 11, 15, 18, 21, mix(MAH, 1.1));
          dots(c, BR, [10, 18, 11, 18]);
          return;
        }
        hollow(c, 3, 15, 18, 21, MAH);
        c.row(18, 3, 18, MAH);
        for (const [x, h, col] of [
          [5, 2, hex('#3f5a44')],
          [7, 3, hex('#8a5a2a')],
          [9, 2, C.wine],
          [14, 3, hex('#3f5a44')],
          [16, 2, hex('#8a5a2a')],
        ]) {
          c.col(x, 18 - h, 17, col);
          c.set(x, 18 - h, C.bone);
        }
        for (const x of [5, 7, 9, 13, 15]) {
          c.set(x, 20, C.glassLight);
          c.set(x, 21, C.glass);
        }
        face(c, -4, 14, 1, 22, mix(MAH, 1.1));
        face(c, 20, 14, 25, 22, mix(MAH, 1.1));
        panel(c, -3, 15, 0, 21, MAH);
        panel(c, 21, 15, 24, 21, MAH);
      },
      u: [5, 0, 5],
      s(c, used) {
        c.rect(1, 1, 2, 11, MAH);
        c.col(1, 1, 11, L(MAH));
        c.col(3, 6, 10, MIR); // the mirror edge on
        board(c, 1, 3, 6, 4, mix(MAH, 1.12));
        dots(c, L(MAH), [3, 5, 4, 5, 5, 5, 3, 6]);
        board(c, 1, 12, 10, 13, MARBLE);
        cabSide(c, 1, 14, 9, 22, MAH);
        board(c, 1, 23, 10, 24, D(MAH));
        if (used) {
          doorOut(c, 10, 15, 21, 6, mix(MAH, 1.1));
          c.col(9, 15, 21, OAKD);
          dots(c, hex('#3f5a44'), [9, 16, 9, 17]);
          dots(c, C.glassLight, [9, 20]);
        }
      },
      sw: 12,
      su: [0, 0, 5],
    });
  }
  {
    const LEA = hex('#37323c'),
      DARK = hex('#18151d'),
      TROU = hex('#565663'),
      BOOT = hex('#241f22');
    add('porters-chair-hooded', {
      f(c, used) {
        c.oval(1, 1, 16, 14, LEA);
        c.rect(1, 8, 16, 26, LEA);
        c.col(1, 8, 26, L(LEA));
        c.speckle(1, 1, 16, 26, L(LEA), 11, 3); // cracked
        c.oval(4, 4, 13, 14, DARK);
        c.rect(4, 9, 13, 17, DARK);
        for (let y = 2; y <= 18; y++)
          for (let x = 2; x <= 15; x++)
            if (c.get(x, y) !== DARK && (c.get(x + 1, y) === DARK || c.get(x - 1, y) === DARK || c.get(x, y + 1) === DARK) && (x + y) % 2 === 0)
              c.set(x, y, BR); // brass nails
        dots(c, mix(LEA, 0.75), [6, 8, 9, 7, 11, 9, 7, 11, 10, 12, 6, 14, 11, 15]); // the buttoned back, deep inside
        c.rect(4, 18, 13, 20, mix(LEA, 1.3)); // the seat
        c.row(18, 4, 13, mix(LEA, 1.55));
        c.row(21, 3, 14, D(LEA));
        face(c, 3, 22, 14, 25, mix(LEA, 1.2)); // the warming-pan drawer
        dots(c, BR, [8, 23, 9, 23]);
        for (const x of [2, 14]) c.rect(x, 27, x + 1, 28, OAKD);
        if (used) {
          for (const x of [5, 10]) {
            c.rect(x, 17, x + 2, 19, TROU); // knees, and hands laid on them
            c.row(17, x, x + 2, L(TROU));
            c.rect(x + (x === 5 ? 1 : 0), 20, x + (x === 5 ? 2 : 1), 25, D(TROU));
            c.rect(x + (x === 5 ? 0 : 0), 26, x + 2, 27, BOOT);
            c.row(16, x, x + 1, C.flesh);
            c.set(x + 2, 16, D(C.flesh));
          }
        }
      },
      s(c, used) {
        c.oval(2, 1, 14, 16, LEA);
        c.rect(2, 8, 12, 26, LEA);
        c.rect(13, 8, 14, 17, LEA);
        c.col(2, 8, 26, L(LEA));
        c.speckle(2, 1, 14, 26, L(LEA), 11, 5);
        for (let y = 5; y <= 17; y += 2) c.set(13, y, BR);
        for (let x = 4; x <= 12; x += 2) c.set(x, 2 + (x < 6 || x > 10 ? 1 : 0), BR);
        c.rect(13, 18, 14, 20, mix(LEA, 1.3));
        c.row(18, 13, 14, mix(LEA, 1.55));
        c.row(21, 3, 12, D(LEA));
        dots(c, BR, [12, 23]);
        for (const x of [3, 11]) c.rect(x, 27, x + 1, 28, OAKD);
        if (used) {
          c.rect(14, 17, 16, 19, TROU);
          c.row(17, 14, 16, L(TROU));
          c.rect(15, 20, 16, 25, D(TROU));
          c.rect(15, 26, 18, 27, BOOT); // a pair of boots sticking out
          c.rect(15, 28, 18, 28, K);
          c.set(18, 25, BOOT);
          c.row(16, 14, 15, C.flesh);
        }
      },
      sw: 17,
      su: [0, 0, 3],
    });
  }
  add('library-steps-folding', {
    f(c, used) {
      if (used) {
        c.rect(1, 1, 10, 2, GREENL); // folded down: a squat stool
        c.row(1, 1, 10, L(GREENL));
        dots(c, BR, [1, 2, 4, 2, 7, 2, 10, 2]);
        face(c, 1, 3, 10, 6, MAH);
        c.col(5, 3, 6, D(MAH));
        c.col(6, 3, 6, L(MAH));
        dots(c, BR, [5, 4, 6, 4]);
        c.rect(1, 7, 2, 7, D(MAH));
        c.rect(9, 7, 10, 7, D(MAH));
        return;
      }
      const xs = [3, 2, 2, 1];
      for (let i = 0; i < 4; i++) {
        const y = 6 + i * 2,
          x0 = xs[i],
          x1 = 11 - x0;
        c.rect(x0, y, x1, 14, mix(MAH, 0.75 + i * 0.1)); // each step a little nearer and wider
        c.row(y, x0, x1, GREENL);
        c.set(x0, y, L(GREENL));
        c.col(x0, y + 1, 14, L(MAH));
      }
      c.col(3, 1, 5, MAH); // the handrail post
      c.set(3, 1, BR);
      c.set(4, 2, MAH);
    },
    us: [12, 9],
    s(c, used) {
      if (used) {
        c.rect(1, 1, 8, 2, GREENL);
        c.row(1, 1, 8, L(GREENL));
        dots(c, BR, [1, 2, 8, 2]);
        face(c, 1, 3, 8, 6, MAH);
        panel(c, 3, 4, 6, 5, MAH);
        c.rect(1, 7, 2, 7, D(MAH));
        c.rect(7, 7, 8, 7, D(MAH));
        return;
      }
      for (let i = 0; i < 4; i++) {
        const x = 2 + i * 2 + (i ? 1 : 0),
          y = 6 + i * 2;
        c.rect(2, y, x + (i ? 1 : 2), 14, MAH);
        c.row(y, x, x + (i ? 1 : 2), GREENL);
        c.set(x, y, L(GREENL));
        c.col(x + (i ? 1 : 2), y + 1, 14, D(MAH));
      }
      c.col(2, 7, 14, L(MAH));
      c.col(2, 1, 5, MAH); // the handrail post at the top
      c.set(2, 1, BR);
      c.row(2, 3, 4, MAH);
    },
    sw: 13,
    sus: [10, 9],
  });
  {
    const SPINES = [hex('#6b2a2a'), hex('#2f4a3c'), hex('#7a6a48'), hex('#34405a'), hex('#5a3a28'), hex('#8a3a2c'), hex('#4a4a44'), hex('#7a5a2a')];
    /** A row of books standing on y1 between x0 and x1; k dims them (behind glass, in shadow). */
    const books = (c, x0, x1, y0, y1, seed = 0, k = 1, tint) => {
      for (let x = x0; x <= x1; x++) {
        const col0 = mix(SPINES[(x * 3 + seed * 5) % SPINES.length], k),
          col = tint ? blend(col0, tint, 0.4) : col0,
          t = y0 + ((x * 7 + seed) % 3 === 0 ? 1 : 0);
        c.col(x, t, y1, col);
        c.set(x, t, L(col));
        if ((x + seed) % 4 === 1 && y1 - t > 2) c.set(x, t + 2, tint ? blend(C.gold, tint, 0.4) : C.gold);
      }
    };
    const OAKL = hex('#80603a');
    add('revolving-bookcase-oak', {
      f(c, used) {
        board(c, 1, 1, 11, 2, OAKL);
        c.rect(1, 3, 11, 12, mix(OAKL, 0.4));
        if (!used) {
          books(c, 2, 10, 3, 7, 1);
          books(c, 2, 10, 9, 12, 4);
        } else {
          for (let y = 3; y <= 12; y++)
            if (y !== 8) for (let x = 2; x <= 10; x++) c.set(x, y, mix(SPINES[(y * 3 + (x >> 2)) % SPINES.length], (x + y) % 2 ? 1 : 0.8)); // a blur
          c.rect(3, 0, 8, 0, hex('#6b2a2a')); // one thrown out on to the top
          c.row(-1, 3, 8, C.paper);
          c.set(3, -1, hex('#6b2a2a'));
          dots(c, C.ash, [-1, 4, -1, 6, 0, 10, 13, 5, 12, 9, 13, 11]);
        }
        c.row(8, 1, 11, OAKL);
        c.row(13, 1, 11, D(OAKL));
        for (const x of [1, 6, 11]) c.col(x, 3, 12, used && x === 6 ? null : x === 11 ? D(OAKL) : OAKL); // the slats
        c.rect(4, 14, 8, 14, IRON);
      },
      u: [1, 2, 1],
      s(c, used) {
        board(c, 1, 1, 11, 2, OAKL);
        c.rect(1, 3, 11, 12, mix(OAKL, 0.4));
        books(c, 2, 5, 3, 7, 2);
        books(c, 2, 5, 9, 12, 3);
        books(c, 7, 10, 3, 7, 5, 0.7);
        books(c, 7, 10, 9, 12, 6, 0.7);
        if (used) {
          c.rect(3, 3, 4, 7, mix(OAKL, 0.3)); // a gap where one was taken
          c.line(4, 7, 3, 4, hex('#34405a'));
        }
        c.row(8, 1, 11, OAKL);
        c.row(13, 1, 11, D(OAKL));
        c.col(1, 3, 12, OAKL);
        c.col(6, 3, 12, L(OAKL)); // the near corner
        c.col(11, 3, 12, D(OAKL));
        c.rect(4, 14, 8, 14, IRON);
      },
    });
    add('barrister-bookcase-glazed', {
      f(c, used) {
        board(c, 1, 1, 16, 2, OAKL);
        for (let k = 0; k < 4; k++) {
          const y = 3 + k * 5,
            open = used && k === 1;
          c.rect(1, y, 16, y + 4, OAKL);
          c.row(y, 1, 16, L(OAKL));
          c.row(y + 4, 1, 16, D(OAKL));
          c.rect(2, y + 1, 15, y + 3, mix(OAKL, 0.35));
          if (open) {
            books(c, 2, 15, y + 1, y + 3, k + 2);
            c.row(y, 2, 15, C.glassLight); // the door lifted and slid in over them
            c.rect(8, y + 2, 9, y + 5, hex('#8a3a2c')); // a book half out
            c.row(y + 2, 8, 9, C.paper);
            c.col(9, y + 3, y + 5, hex('#6b2a2a'));
          } else {
            books(c, 2, 15, y + 1, y + 3, k + 2, 0.85, C.glass);
            c.set(3 + k * 3, y + 2, C.glassLight); // a glint, dust
            c.set(4 + k * 3, y + 1, C.glassLight);
            dots(c, BR, [5, y + 4, 12, y + 4]);
          }
        }
        c.row(23, 1, 16, D(OAKL));
        c.rect(1, 24, 2, 24, OAKL);
        c.rect(15, 24, 16, 24, OAKL);
      },
      s(c, used) {
        board(c, 1, 1, 9, 2, OAKL);
        for (let k = 0; k < 4; k++) {
          const y = 3 + k * 5,
            open = used && k === 1;
          face(c, 1, y, 8, y + 4, OAKL);
          c.row(y + 4, 1, 8, D(OAKL));
          c.col(8, y + 1, y + 3, open ? hex('#6b2a2a') : C.glass);
          if (!open) c.set(8, y + 1, C.glassLight);
          else {
            c.row(y, 9, 12, C.glassLight); // the door held out level
            c.set(12, y + 1, BR);
            c.set(9, y + 2, hex('#8a3a2c'));
          }
        }
        c.row(23, 1, 9, D(OAKL));
        c.rect(1, 24, 2, 24, OAKL);
        c.rect(7, 24, 8, 24, OAKL);
      },
      sw: 11,
      su: [0, 0, 3],
    });
  }
};
