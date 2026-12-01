/* Ordinary: furniture, part c — the twenties and thirties: the dressing room, the hotel, the kitchen and the
 * parlour, then a run of chairs. Carcases are shapes; chairs, cloth and the small things left about are pixel art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, drawer, legs, cabSide, hollow, pane, wisp, doorOut, opened } = H;
  const OAK = hex('#4f3a26'), // dark thirties oak
    OAKD = hex('#3a2a1c'),
    WAL = hex('#6e4a30'),
    VEN = hex('#7a5434'), // walnut veneer
    BEECH = hex('#4a3226'), // dark-stained beech
    TEAK = hex('#8a5e38'),
    PINE = hex('#b09468'),
    ELM = hex('#8a6a42'),
    CREAM = hex('#c4bc9c'), // cream paint
    FROST = hex('#a3b0a8'),
    ENAMEL = hex('#d2cfc0'),
    TIN = P.TIN,
    BR = C.brass,
    IRON = C.iron,
    CHROME = P.CHROME,
    SUIT = hex('#2c2a34'),
    LEATHER = hex('#7a5232'),
    CHINA = hex('#cdc7b4'),
    ROSE = hex('#9a6a6a'), // faded rose velvet
    CANE = hex('#b89f6a');
  /** A barley-twist leg, two pixels wide, from y0 down to y1. */
  const barley = (c, x, y0, y1, col = OAK) => {
    for (let y = y0; y <= y1; y++) {
      c.set(x, y, y % 2 ? L(col) : col);
      c.set(x + 1, y, y % 2 ? col : D(col));
    }
  };
  /** Tea laid on a table whose top row is yb + 1: a brown pot, two cups, a cake on a plate; x is the left end. */
  const tea = (c, x, yb) => {
    const pal = { p: hex('#5a3626'), l: hex('#7a4e36'), d: hex('#3f261c'), w: CHINA, W: D(CHINA), k: hex('#9a6a3a'), r: hex('#8a3a34') };
    art(c, x, yb - 1, ['ww', '.W'], pal); // a cup
    art(c, x + 4, yb - 3, ['.ll..', 'plllp', 'pllld', '.ldd.'], pal); // the pot
    art(c, x + 10, yb - 1, ['.ww', '.W.'], pal);
    art(c, x + 13, yb - 2, ['.kr.', 'kkkk', 'wwww'], pal); // a cake on its plate
  };

  /* ---------- the dressing room and the hotel ---------- */
  {
    const pal = {
      l: L(WAL),
      o: WAL,
      d: D(WAL),
      g: BR,
      j: SUIT,
      J: mix(SUIT, 0.7),
      h: mix(SUIT, 1.45),
      b: hex('#6a6a72'),
      t: SUIT,
      T: mix(SUIT, 1.3),
    };
    add('valet-stand-suit', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '....lo....',
              '...hlojj..',
              '.hhjJJjjj.',
              'hjjhJJhjjj',
              'hjjjhhjjjj',
              'hjjjjhjjjj',
              'hjjjbJjjjj',
              'hjjjjJjjjj',
              'hjjjbJjjjj',
              'hjjjjJjjjj',
              'hjjjjJjjjj',
              'hj.jjJj.jj',
              'JJ.jjJj.JJ',
              '...ttTt...',
              '...ttTt...',
              '...ttTt...',
              '...ttTt...',
              '...tJTJ...',
              '....lo....',
              '....lo....',
              '...llod...',
              '..lloood..',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '...lo...',
            '..lloo..',
            '.llooood',
            'lo.lo.od',
            '...lo...',
            '...lo...',
            'llllllld',
            '...lo...',
            '...lo...',
            '...lo...',
            '...lo...',
            '.gllllo.',
            '.dooood.',
            '...lo...',
            '...lo...',
            '...lo...',
            '...lo...',
            '...lo...',
            '...lo...',
            '...lo...',
            '..llod..',
            '.lloood.',
          ],
          pal,
        );
      },
      us: [12, 24],
      s(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '...lo...',
              '..hjjj..',
              '.hjjjjj.',
              '.jjhjjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjhJjj.',
              '.jjJJjj.',
              '..tttt..',
              '..ttTt..',
              '..ttTt..',
              '..ttTt..',
              '..tJTJ..',
              '...lo...',
              '...lo...',
              '..llood.',
              '.llooood',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '..lo..',
            '..lol.',
            '..lol.',
            '..lol.',
            '..lo..',
            '..lo..',
            '..lold',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lolo',
            '..lodd',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lo..',
            '..lo..',
            '.llood',
            'lloood',
          ],
          pal,
        );
      },
      sw: 8,
      sus: [10, 24],
    });
  }
  {
    const DK = hex('#4a3426'),
      WEB = hex('#b5a884'),
      STRIPE = hex('#8a4a40'),
      CASE = hex('#6a4630'),
      LINING = hex('#6f7a66'),
      SHIRT = hex('#c9c4b2'),
      BLUE = hex('#4a5a72');
    const clothes = (c, x0, x1, y) => {
      c.row(y, x0, x1, SHIRT);
      c.row(y - 1, x0 + 1, x1 - 2, SHIRT);
      c.row(y - 1, x0 + 1, x0 + 2, L(SHIRT));
      c.rect(x1 - 3, y - 1, x1 - 1, y, BLUE);
      c.set(x1 - 3, y - 1, L(BLUE));
      c.set(x0 + 4, y, STRIPE); // a sock
      c.set(x0 + 3, y - 2, D(SHIRT));
    };
    add('luggage-rack-hotel-folding', {
      f(c, used) {
        c.row(1, 1, 14, L(DK)); // the far rail
        c.row(3, 1, 14, DK); // the near rail
        c.row(2, 1, 14, mix(DK, 0.55));
        for (const x of [2, 7, 11]) {
          c.rect(x, 1, x + 1, 2, WEB); // the webbing straps
          c.col(x + 1, 1, 2, STRIPE);
          c.set(x, 3, D(WEB));
          c.set(x + 1, 3, D(STRIPE));
        }
        legs(c, [1, 13], 4, 10, DK);
        c.row(8, 3, 12, D(DK));
        if (used) {
          c.rect(2, -8, 13, -3, LINING); // the lid standing open
          c.frame(2, -8, 13, -3, CASE);
          c.row(-8, 2, 13, L(CASE));
          c.row(-5, 4, 11, D(LINING)); // a pocket
          dots(c, BR, [2, -8, 13, -8]);
          clothes(c, 3, 12, -3);
          c.rect(2, -2, 13, 0, CASE);
          c.row(-2, 2, 13, L(CASE));
          c.row(0, 2, 13, D(CASE));
          dots(c, BR, [5, -1, 10, -1]);
          dots(c, D(CASE), [2, -1, 13, -1]);
        }
      },
      u: [0, 10, 0],
      s(c, used) {
        c.line(1, 10, 10, 3, DK);
        c.line(10, 10, 1, 3, L(DK));
        dots(c, BR, [5, 6, 6, 6]);
        dots(c, DK, [1, 2, 10, 2]);
        c.row(2, 2, 9, WEB);
        dots(c, STRIPE, [3, 2, 6, 2, 8, 2]);
        if (used) {
          c.line(1, -2, 0, -8, CASE); // the lid leaning back
          c.line(2, -2, 1, -8, LINING);
          clothes(c, 3, 9, -3);
          c.rect(1, -2, 10, 0, CASE);
          c.row(-2, 1, 10, L(CASE));
          c.row(0, 1, 10, D(CASE));
          c.set(5, -1, BR);
        }
      },
      sw: 12,
      su: [1, 10, 0],
    });
  }

  /* ---------- the kitchen ---------- */
  {
    const base = (c) => {
      face(c, 2, 20, 19, 29, CREAM);
      drawer(c, 3, 21, 10, 22, CREAM, IRON);
      drawer(c, 11, 21, 18, 22, CREAM, IRON);
      drawer(c, 3, 24, 8, 25, CREAM, IRON);
      drawer(c, 3, 27, 8, 28, CREAM, IRON);
      panel(c, 10, 24, 18, 28, CREAM);
      c.set(11, 26, IRON);
      dots(c, mix(CREAM, 0.8), [5, 29, 14, 20, 17, 26, 9, 23]); // the paint worn through
      legs(c, [2, 18], 30, 32, mix(CREAM, 0.85));
      dots(c, IRON, [2, 32, 3, 32, 18, 32, 19, 32]); // castors
    };
    const bin = (c) => {
      c.rect(3, 4, 7, 12, TIN); // the flour bin
      c.col(3, 4, 12, L(TIN));
      c.col(7, 4, 12, D(TIN));
      c.rect(4, 6, 6, 8, mix(FROST, 0.8)); // its little window
      c.row(8, 4, 6, CHINA); // flour behind it
      c.set(5, 11, D(TIN));
      c.rect(4, 13, 6, 14, TIN); // the sifter
      c.row(15, 5, 5, D(TIN));
      c.set(7, 14, IRON); // its crank
    };
    add('hoosier-kitchen-cabinet', {
      f(c, used) {
        board(c, 1, 1, 20, 2, CREAM);
        face(c, 2, 3, 19, 13, CREAM);
        hollow(c, 3, 14, 18, 17, CREAM); // the niche over the worktop
        c.col(2, 14, 17, L(CREAM));
        c.col(19, 14, 17, D(CREAM));
        bin(c);
        dots(c, hex('#7a5a36'), [12, 17, 15, 17]); // spice jars
        dots(c, CHINA, [12, 16, 15, 16]);
        if (!used) {
          for (const x of [9, 14]) {
            pane(c, x + 1, 5, x + 3, 11, FROST);
            c.set(x + (x === 9 ? 4 : 0), 8, IRON);
          }
          c.col(13, 4, 12, D(CREAM));
          c.rect(1, 18, 20, 19, ENAMEL); // the worktop, pushed in
          c.row(18, 1, 20, L(ENAMEL));
          c.row(19, 1, 20, hex('#5a6470'));
        } else {
          opened(c, 9, 4, 18, 12, CREAM);
          c.row(8, 10, 17, mix(CREAM, 0.7)); // a shelf
          dots(c, CHINA, [10, 7, 11, 7, 12, 7, 11, 6, 15, 11, 16, 11]);
          dots(c, hex('#8a5a2a'), [14, 6, 14, 7, 16, 6, 16, 7, 11, 11, 11, 10]);
          dots(c, hex('#4f6a5a'), [13, 11, 13, 10]);
          c.col(8, 4, 12, L(CREAM)); // the left door, edge on
          doorOut(c, 20, 4, 12, 4, CREAM, FROST);
          c.rect(0, 18, 21, 21, ENAMEL); // the worktop pulled out
          c.row(18, 0, 21, L(ENAMEL));
          c.row(21, 0, 21, hex('#5a6470'));
          c.row(22, 1, 20, K);
          art(c, 3, 15, ['..ww..', '.wwwW.', 'wwwwWW'], { w: hex('#dcd8c8'), W: CHINA }); // flour
          dots(c, hex('#dcd8c8'), [10, 18, 2, 18]);
          c.row(17, 11, 16, PINE); // the rolling pin
          c.row(16, 11, 16, L(PINE));
          dots(c, D(PINE), [10, 17, 17, 17]);
        }
        base(c);
      },
      u: [1, 0, 4],
      s(c, used) {
        board(c, 1, 1, 8, 2, CREAM);
        cabSide(c, 1, 3, 7, 13, CREAM);
        c.rect(1, 14, 2, 17, D(CREAM));
        c.rect(1, 18, used ? 17 : 11, 19, ENAMEL);
        c.row(18, 1, used ? 17 : 11, L(ENAMEL));
        c.row(19, 1, used ? 17 : 11, hex('#5a6470'));
        cabSide(c, 1, 20, 10, 29, CREAM);
        legs(c, [1, 9], 30, 32, mix(CREAM, 0.85));
        dots(c, IRON, [1, 32, 2, 32, 9, 32, 10, 32]);
        if (used) {
          doorOut(c, 8, 4, 12, 5, CREAM, FROST);
          art(c, 11, 15, ['.ww.', 'wwwW', 'wwWW'], { w: hex('#dcd8c8'), W: CHINA });
          c.rect(15, 16, 16, 17, PINE); // the rolling pin, end on
          c.set(15, 16, L(PINE));
        }
      },
      sw: 14,
      su: [0, 0, 6],
    });
  }

  /* ---------- the parlour ---------- */
  {
    const RUN = hex('#c2baa0');
    add('gateleg-table-barley-twist', {
      f(c, used) {
        if (!used) {
          board(c, 1, 1, 20, 2, OAK);
          barley(c, 3, 9, 12);
          barley(c, 17, 9, 12);
          barley(c, 7, 9, 12, D(OAK));
          barley(c, 13, 9, 12, D(OAK));
          c.row(11, 5, 16, OAKD);
          c.rect(2, 3, 19, 8, mix(OAK, 1.12)); // the leaf hanging down
          c.row(3, 2, 19, OAKD);
          c.col(2, 4, 8, L(OAK));
          c.col(19, 4, 8, OAK);
          c.clear(2, 8);
          c.clear(19, 8);
          dots(c, OAK, [5, 5, 6, 5, 7, 6, 15, 5, 16, 5, 17, 6, 5, 7, 15, 7]);
          c.rect(8, 1, 13, 4, RUN); // the runner across the top
          c.row(1, 8, 13, L(RUN));
          dots(c, D(RUN), [8, 4, 10, 4, 12, 4, 9, 3, 11, 3, 13, 3]);
          return;
        }
        c.rect(1, 1, 20, 2, mix(OAK, 1.25)); // the whole oval top
        c.row(1, 2, 19, mix(OAK, 1.45));
        c.clear(1, 1);
        c.clear(20, 1);
        c.row(3, 2, 19, OAKD);
        c.rect(4, 4, 17, 5, OAK);
        c.row(5, 4, 17, D(OAK));
        barley(c, 3, 4, 12);
        barley(c, 17, 4, 12);
        c.row(11, 5, 16, OAKD);
        barley(c, 10, 4, 12, mix(OAK, 1.2)); // the gate swung out towards us
        tea(c, 2, 0);
      },
      u: [0, 5, 0],
      s(c, used) {
        if (!used) {
          board(c, 1, 1, 10, 2, OAK);
          c.row(1, 2, 9, RUN);
          c.rect(4, 3, 7, 4, D(OAK));
          for (const x of [4, 7]) for (let y = 5; y <= 12; y++) c.set(x, y, y % 2 ? L(OAK) : D(OAK));
          c.row(11, 5, 6, OAKD);
          c.col(1, 3, 8, mix(OAK, 1.3)); // the leaves hanging either side
          c.col(10, 3, 8, mix(OAK, 1.12));
          dots(c, RUN, [1, 1, 1, 2, 1, 3, 10, 1, 10, 2, 10, 3]);
          dots(c, D(RUN), [1, 4, 10, 4]);
          return;
        }
        c.rect(1, 7, 22, 8, mix(OAK, 1.25));
        c.row(7, 2, 21, mix(OAK, 1.45));
        c.clear(1, 7);
        c.clear(22, 7);
        c.row(9, 2, 21, OAKD);
        c.rect(9, 10, 14, 11, OAK);
        c.row(11, 9, 14, D(OAK));
        barley(c, 9, 10, 18);
        barley(c, 13, 10, 18);
        barley(c, 4, 10, 18, mix(OAK, 1.2));
        barley(c, 18, 10, 18, mix(OAK, 1.2));
        c.row(17, 6, 8, OAKD);
        c.row(17, 11, 12, OAKD);
        c.row(17, 15, 17, OAKD);
        tea(c, 3, 6);
      },
      sw: 12,
      sus: [24, 20],
    });
  }
  {
    const top = (c) => {
      c.row(1, 2, 11, mix(WAL, 1.3));
      for (let x = 1; x <= 12; x++) c.set(x, 2, x % 2 ? L(WAL) : D(WAL)); // the pie-crust edge
      c.row(3, 2, 11, D(WAL));
    };
    const foot = (c, y, three) => {
      // y: the row the legs spring from
      art(
        c,
        1,
        y,
        three ? ['...lollod...', '..lo.lo.od..', '.lo..lo..od.', 'llo..ll..ood'] : ['...lolddd...', '..lo....od..', '.lo......od.', 'llo......ood'],
        { l: L(WAL), o: WAL, d: D(WAL) },
      );
    };
    const stem = (c, x, y0, y1) => {
      c.rect(x, y0, x + 1, y1, WAL);
      c.col(x, y0, y1, L(WAL));
      c.set(x - 1, y0 + 1, L(WAL));
      c.set(x + 2, y0 + 1, D(WAL));
    };
    add('tilt-top-tripod-table', {
      f(c, used) {
        if (!used) {
          top(c);
          c.rect(5, 4, 8, 5, WAL); // the birdcage
          dots(c, OAKD, [6, 4, 7, 4]);
          c.row(5, 5, 8, D(WAL));
          stem(c, 6, 6, 9);
          return foot(c, 10, true);
        }
        c.oval(1, 1, 12, 12, WAL); // the top tipped upright
        c.oval(2, 2, 11, 11, mix(WAL, 1.14));
        c.oval(4, 4, 9, 9, mix(WAL, 1.24));
        dots(c, WAL, [5, 6, 6, 7, 7, 6, 8, 7, 6, 5, 7, 8]); // the figure of the veneer
        for (let a = 0; a < 20; a++) {
          const x = Math.round(6.5 + 5.6 * Math.cos((a * Math.PI) / 10)),
            y = Math.round(6.5 + 5.6 * Math.sin((a * Math.PI) / 10));
          c.set(x, y, a % 2 ? L(WAL) : D(WAL));
        }
        c.rect(5, 13, 8, 14, D(WAL));
        dots(c, BR, [6, 13]);
        stem(c, 6, 15, 18);
        foot(c, 19, true);
      },
      us: [14, 24],
      s(c, used) {
        if (!used) {
          top(c);
          c.rect(5, 4, 8, 5, WAL);
          dots(c, OAKD, [6, 4, 7, 4]);
          c.row(5, 5, 8, D(WAL));
          stem(c, 6, 6, 9);
          return foot(c, 10, false);
        }
        c.rect(4, 1, 5, 12, WAL); // the tipped top, edge on
        c.col(4, 1, 12, L(WAL));
        for (let y = 1; y <= 12; y += 2) c.set(5, y, D(WAL));
        c.rect(6, 12, 8, 14, D(WAL));
        c.set(6, 12, BR);
        stem(c, 6, 15, 18);
        foot(c, 19, false);
      },
      sus: [14, 24],
    });
  }
  {
    /** One small table: top two rows from y, legs down to row 10. */
    const tab = (c, x0, x1, y, col, far) => {
      c.col(x0, y, 10, far ? col : L(col));
      c.col(x1, y, 10, D(col));
      c.row(y, x0, x1, L(col));
      c.row(y + 1, x0, x1, col);
    };
    add('nest-of-tables', {
      f(c, used) {
        if (used) {
          tab(c, 1, 14, 1, WAL);
          c.row(3, 2, 13, D(WAL));
          tab(c, 16, 25, 3, WAL);
          c.row(5, 17, 24, D(WAL));
          tab(c, 27, 33, 5, WAL);
          c.row(7, 28, 32, D(WAL));
          dots(c, mix(WAL, 1.5), [5, 1, 6, 1, 10, 1, 19, 3, 20, 3]); // drink rings
          return;
        }
        tab(c, 5, 10, 6, mix(WAL, 0.8), true);
        tab(c, 3, 12, 4, mix(WAL, 0.9), true);
        tab(c, 1, 14, 1, WAL);
        c.row(3, 2, 13, D(WAL));
        dots(c, mix(WAL, 1.5), [5, 1, 6, 1, 10, 1]);
      },
      us: [35, 12],
      s(c, used) {
        if (used) {
          tab(c, 1, 9, 1, mix(WAL, 0.85), true);
          tab(c, 6, 14, 3, mix(WAL, 0.92), true);
          tab(c, 12, 19, 5, WAL);
          c.row(9, 13, 18, D(WAL));
          return;
        }
        tab(c, 5, 12, 6, mix(WAL, 0.8), true);
        tab(c, 3, 10, 4, mix(WAL, 0.9), true);
        tab(c, 1, 8, 1, WAL);
        c.row(3, 2, 7, D(WAL));
        c.row(9, 2, 7, D(WAL));
      },
      sw: 14,
      sus: [21, 12],
    });
  }

  /* ---------- the bedroom ---------- */
  {
    const MIRROR = hex('#27323a'),
      BAKE = hex('#4a2a22');
    /** Book-matched veneer on a door x0..x1: slanting figure, mirrored about the meeting stile. */
    const veneer = (c, x0, x1, y0, y1, flip) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const k = (((flip ? x1 - x : x - x0) + y) % 6) + 6;
          c.set(x, y, k % 6 === 0 ? mix(VEN, 1.18) : k % 6 === 3 ? mix(VEN, 0.86) : VEN);
        }
    };
    const dress = (c, x, y1, col, w = 3) => {
      c.row(12, x, x + w - 1, PINE); // the hanger
      c.set(x + (w >> 1), 11, BR);
      c.rect(x, 13, x + w - 1, y1, col);
      c.col(x, 13, y1, L(col));
      c.row(15, x, x + w - 1, D(col)); // the waist
      c.set(x + w - 1, y1, D(col));
    };
    add('waterfall-wardrobe-walnut', {
      f(c, used) {
        c.rect(1, 1, 22, 33, VEN);
        c.row(1, 3, 20, mix(VEN, 1.35)); // the waterfall edge catching the light
        c.row(2, 2, 21, mix(VEN, 1.18));
        c.row(3, 1, 22, VEN);
        for (const [x, y] of [
          [1, 1],
          [2, 1],
          [1, 2],
          [22, 1],
          [21, 1],
          [22, 2],
        ])
          c.clear(x, y);
        c.col(1, 3, 33, L(VEN));
        c.col(22, 3, 33, D(VEN));
        board(c, 1, 32, 22, 36, mix(VEN, 0.8)); // the plinth
        dots(c, PINE, [17, 33, 18, 33, 18, 32]); // veneer lifting
        dots(c, OAKD, [17, 34, 18, 34, 19, 33]);
        if (!used) {
          veneer(c, 2, 11, 4, 31, false);
          veneer(c, 12, 21, 4, 31, true);
          c.col(11, 4, 31, D(VEN));
          c.col(12, 4, 31, L(VEN));
          c.oval(3, 7, 10, 22, D(VEN));
          c.oval(4, 8, 9, 21, MIRROR);
          dots(c, mix(MIRROR, 1.6), [5, 12, 6, 11, 6, 10, 7, 17]);
          c.col(10, 18, 20, BAKE);
          c.col(13, 18, 20, BAKE);
          dots(c, L(BAKE), [10, 18, 13, 18]);
          return;
        }
        hollow(c, 2, 4, 21, 31, VEN);
        c.row(9, 2, 21, mix(VEN, 0.9)); // the shelf
        art(c, 5, 5, ['ppppppp', 'srsrsrs', 'srsrsrs', 'sRsRsRs'], { p: hex('#b5a590'), s: hex('#a89880'), r: hex('#8a5a5a'), R: hex('#6a4444') }); // a hat box
        c.row(11, 3, 20, BR); // the rail
        dress(c, 4, 26, hex('#6b2f3a'));
        dress(c, 8, 29, hex('#b5ab8e'));
        dots(c, hex('#8a5a5a'), [8, 18, 9, 21, 10, 24, 9, 27]);
        dress(c, 12, 24, hex('#35585a'), 4);
        dress(c, 17, 28, hex('#9a7a34'));
        dots(c, hex('#2a2428'), [5, 31, 6, 31, 14, 31, 15, 31]); // shoes
        face(c, -5, 4, 0, 31, mix(VEN, 1.1)); // the doors swung wide
        face(c, 23, 4, 28, 31, mix(VEN, 1.1));
        panel(c, -4, 6, -1, 29, VEN);
        panel(c, 24, 6, 27, 29, VEN);
      },
      u: [6, 0, 6],
      s(c, used) {
        c.rect(1, 1, 12, 33, VEN);
        for (let x = 3; x <= 11; x += 3) c.col(x, 2, 31, mix(VEN, 0.88));
        c.row(1, 1, 9, mix(VEN, 1.35));
        c.col(1, 1, 33, L(VEN));
        for (const [x, y] of [
          [12, 1],
          [11, 1],
          [10, 1],
          [12, 2],
          [11, 2],
          [12, 3],
        ])
          c.clear(x, y);
        dots(c, mix(VEN, 1.35), [10, 2, 11, 3, 12, 4, 12, 5]); // the curved front edge
        c.col(12, 6, 31, D(VEN));
        board(c, 1, 32, 12, 36, mix(VEN, 0.8));
        if (used) {
          face(c, 13, 4, 21, 31, VEN);
          for (let y = 5; y <= 30; y++) for (let x = 14; x <= 20; x++) if ((x + y) % 6 === 0) c.set(x, y, mix(VEN, 1.18));
          c.oval(14, 8, 19, 21, D(VEN));
          c.oval(15, 9, 18, 20, MIRROR);
          dots(c, mix(MIRROR, 1.6), [16, 12, 17, 11]);
          c.col(20, 18, 20, BAKE);
          c.col(12, 4, 31, mix(VEN, 0.4));
        }
      },
      sw: 14,
      su: [0, 0, 9],
    });
  }
  {
    const pal = { h: mix(ROSE, 1.22), r: ROSE, R: mix(ROSE, 0.72), c: mix(ROSE, 0.9), d: mix(ROSE, 0.62), w: WAL, l: L(WAL), D: D(WAL) };
    const sideArt = [
      '..hhh......',
      '.hrrrh.....',
      'hrrrrrh....',
      'hrrdrrrh...',
      'hrrrdrrrhh.',
      'hrrrrddrrrh',
      'hrrrrrrdddr',
      'hrrrrrrrrrr',
      'hrrrrrrrrrr',
      '.rrrrrrrrrr',
      '.wwwwwwwww.',
      '..DDDDDDD..',
      '.lwwwwwwwwD',
    ];
    add('tub-chair-velvet-deco', {
      f(c, used) {
        if (used) {
          art(
            c,
            1,
            1,
            [
              '...hhhhhhh...',
              '..hrrrrrrrr..',
              '.hrdddddddrr.',
              '.hrrdrrrdrrr.',
              'hrrrdrrrdrrrr',
              'hrrrdrrrdrrrr',
              'hrrrdrrrdrrrr',
              'hrrrdrrrdrrrr',
              'hrrrrrrrrrrrr',
              '.rrrrrrrrrrr.',
              '.wwwwwwwwwww.',
              '..DDDDDDDDD..',
              '.lwwwwwwwwwD.',
            ],
            pal,
          );
          return wisp(c, 7, 0, 6);
        }
        art(
          c,
          1,
          1,
          [
            '...hhhhhhh...',
            '..hrrrrrrrr..',
            '.hrrRRRRRrrr.',
            '.hrRRRRRRRrr.',
            'hhrRRRRRRRrhr',
            'hrrRRRRRRRrrr',
            'hrrhhhhhhhrrr',
            'hrrcccccccrrr',
            'hrrrrrrrrrrrr',
            '.rrrrrrrrrrr.',
            '.wwwwwwwwwww.',
            '..DDDDDDDDD..',
            '.lwwwwwwwwwD.',
          ],
          pal,
        );
      },
      u: [0, 6, 0],
      s(c, used) {
        art(c, 1, 1, sideArt, pal, used);
        if (used) wisp(c, 4, 0, 6);
      },
      sw: 13,
      su: [0, 6, 0],
    });
  }
};
