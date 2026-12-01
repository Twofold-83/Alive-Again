/* Ordinary: furniture, part b — the Victorian office, bedroom and hall, a few grand pieces, then the twenties
 * and thirties. Carcases are shapes; chairs, cloth and the small things left about are pixel art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, drawer, legs, tleg, cabSide, hollow, pane, flame, wisp, doorOut, opened } = H;
  const OAK = hex('#6e5232'),
    OAKD = hex('#3f2e20'),
    MAH = hex('#6a3528'),
    WAL = hex('#6b4e36'),
    PINE = hex('#9a7a4c'),
    BR = C.brass,
    IRON = C.iron,
    LINEN = P.LINEN,
    WHITE = hex('#d2ccba'),
    GREENL = hex('#3f5a44'),
    WAX = hex('#cfc6a4'),
    MARBLE = hex('#b9b6b0'),
    AMBER = hex('#8a5a2a'),
    BOTTLE = hex('#2f4034');
  const candle = (c, x, yb, h, lit) => {
    c.col(x, yb - h + 1, yb, WAX);
    if (lit) flame(c, x, yb - h);
    else c.set(x, yb - h, OAKD);
  };
  /** A drawer pulled out towards us: its dark inside in the rows y0..y0+d-1, its front dropped by d below. */
  const pulled = (c, x0, y0, x1, y1, col, d = 1, knob = BR) => {
    hollow(c, x0, y0, x1, y0 + d - 1, col);
    c.rect(x0 - 1, y0 + d, x1 + 1, y1 + d, mix(col, 1.15));
    c.row(y0 + d, x0 - 1, x1 + 1, L(mix(col, 1.15)));
    c.row(y1 + d, x0 - 1, x1 + 1, D(col));
    c.row(y1 + d + 1, x0, x1, K);
    const y = (y0 + y1 + 2 * d + 1) >> 1;
    if (x1 - x0 > 11) (c.set(x0 + 3, y, knob), c.set(x1 - 3, y, knob));
    else c.set((x0 + x1) >> 1, y, knob);
  };

  /* ---------- the Victorian office ---------- */
  {
    const STOOL = hex('#4f3a28'),
      RED = hex('#6b2a2a');
    add('clerks-high-desk-sloped', {
      f(c, used) {
        legs(c, [1, 13], 9, 22, D(PINE));
        c.row(19, 3, 12, D(PINE));
        face(c, 1, 6, 14, 8, PINE);
        dots(c, hex('#2a2a3a'), [4, 7, 9, 8]); // ink
        if (!used) {
          c.rect(1, 3, 14, 5, mix(PINE, 1.12)); // the slope
          c.row(3, 1, 14, L(PINE));
          dots(c, hex('#2a2a3a'), [5, 4, 10, 5, 11, 4]);
          c.row(1, 2, 13, BR); // the brass rail
          dots(c, BR, [2, 2, 13, 2]);
          c.rect(5, 12, 10, 13, STOOL); // the stool tucked under
          c.row(12, 5, 10, L(STOOL));
          c.col(5, 14, 22, STOOL);
          c.col(10, 14, 22, D(STOOL));
          c.row(17, 6, 9, D(STOOL));
          return;
        }
        c.rect(1, 3, 14, 5, mix(PINE, 0.45)); // the well: ledgers
        c.rect(2, 4, 6, 5, RED);
        c.row(5, 2, 6, C.paper);
        c.rect(8, 3, 12, 4, hex('#2f4a3c'));
        c.row(5, 8, 12, C.paper);
        face(c, 1, -4, 14, 2, mix(PINE, 0.8)); // the lid propped up
        c.row(-5, 2, 13, BR);
        c.col(13, 0, 4, BR); // on its stay
        c.rect(4, 11, 11, 13, mix(STOOL, 1.2)); // the stool pulled out
        c.row(11, 4, 11, L(mix(STOOL, 1.2)));
        c.col(4, 14, 22, mix(STOOL, 1.2));
        c.col(11, 14, 22, STOOL);
        c.row(18, 5, 10, STOOL);
      },
      u: [0, 6, 0],
      s(c, used) {
        c.rect(2, 9, 3, 22, D(PINE));
        c.rect(9, 9, 10, 22, D(PINE));
        c.row(19, 4, 8, D(PINE));
        c.poly(
          [
            [1, 3],
            [11, 6],
            [11, 8],
            [1, 8],
          ],
          PINE,
        ); // the slope in profile
        c.row(8, 1, 11, D(PINE));
        c.col(1, 1, 2, BR);
        const sx = used ? 11 : 4;
        c.rect(sx, 12, sx + 4, 13, STOOL);
        c.row(12, sx, sx + 4, L(STOOL));
        c.col(sx, 14, 22, STOOL);
        c.col(sx + 4, 14, 22, D(STOOL));
        c.row(17, sx + 1, sx + 3, D(STOOL));
        if (!used) return c.line(1, 3, 11, 6, L(PINE));
        c.line(1, 3, 11, 6, mix(PINE, 0.45));
        dots(c, RED, [4, 3, 5, 4]);
        dots(c, C.paper, [7, 4, 8, 5]);
        c.line(1, 2, 10, -3, PINE); // the lid raised
        c.line(1, 1, 10, -4, mix(PINE, 0.8));
        c.col(8, 0, 4, BR);
      },
      sw: 13,
      su: [0, 6, 4],
    });
  }
  {
    const SHADE = hex('#3f6a54'),
      lamp = (c, x) => {
        c.row(0, x - 1, x + 2, BR);
        c.rect(x, -3, x + 1, -1, BR);
        c.rect(x - 2, -6, x + 3, -5, SHADE);
        c.row(-6, x - 1, x + 2, L(SHADE));
        c.row(-4, x - 2, x + 3, C.glow);
        dots(c, C.glow, [x - 3, -2, x - 2, -3, x + 3, -3, x + 4, -2, x - 4, 0, x + 5, 0, x - 2, -1, x + 3, -1]);
      },
      dr = (c, x0, y0, x1, y1) => drawer(c, x0, y0, x1, y1, mix(MAH, 1.1));
    add('partners-desk-double', {
      f(c, used) {
        for (const x0 of [2, 21]) {
          face(c, x0, 3, x0 + 8, 15, MAH);
          dr(c, x0 + 1, 4, x0 + 7, 6);
          dr(c, x0 + 1, 7, x0 + 7, 10);
          dr(c, x0 + 1, 11, x0 + 7, 14);
          c.row(16, x0, x0 + 8, D(MAH));
        }
        face(c, 11, 3, 20, 6, MAH);
        dr(c, 12, 4, 19, 5);
        board(c, 1, 1, 30, 2, MAH);
        c.row(1, 3, 28, GREENL); // the leather top, two blotters
        c.row(1, 5, 10, C.paper);
        c.row(1, 21, 26, C.paper);
        if (used) {
          lamp(c, 15);
          c.row(0, 4, 9, WHITE); // papers spread
          c.rect(21, -1, 25, 0, C.paper);
          c.row(-1, 21, 25, WHITE);
          c.set(27, 0, hex('#2a2a3a'));
          pulled(c, 3, 7, 9, 10, MAH, 2);
          c.row(7, 3, 8, C.paper);
          pulled(c, 22, 4, 28, 6, MAH, 2);
          dots(c, C.paper, [23, 4, 24, 4, 26, 5]);
        }
      },
      u: [0, 8, 0],
      s(c, used) {
        board(c, 1, 1, 16, 2, MAH);
        c.row(1, 3, 14, GREENL);
        cabSide(c, 2, 3, 15, 15, MAH);
        c.row(16, 2, 15, D(MAH));
        dots(c, BR, [1, 5, 16, 5, 1, 9, 16, 9]); // both sides' handles
        if (used) {
          lamp(c, 8);
          c.row(0, 2, 5, WHITE);
          for (const x of [-1, 16]) {
            c.rect(x, 7, x + 2, 10, mix(MAH, 1.15)); // a drawer out on each side
            c.row(6, x, x + 2, C.paper);
          }
          c.set(-2, 8, BR);
          c.set(19, 8, BR);
        }
      },
      sw: 18,
      su: [3, 8, 3],
    });
  }

  /* ---------- beds ---------- */
  add('sleigh-bed-mahogany', {
    f(c, used) {
      face(c, 5, 13, 32, 17, MAH);
      panel(c, 9, 14, 28, 16, mix(MAH, 1.1));
      c.poly(
        [
          [3, 17],
          [3, 8],
          [2, 5],
          [1, 3],
          [1, 2],
          [2, 1],
          [4, 1],
          [6, 3],
          [7, 6],
          [7, 17],
        ],
        MAH,
      ); // the head scroll
      c.line(2, 1, 4, 1, L(MAH));
      c.col(3, 6, 17, L(MAH));
      dots(c, D(MAH), [3, 3, 2, 3, 4, 4]);
      c.poly(
        [
          [30, 17],
          [30, 10],
          [31, 8],
          [33, 6],
          [35, 6],
          [36, 7],
          [36, 8],
          [35, 10],
          [34, 12],
          [34, 17],
        ],
        MAH,
      ); // the foot
      c.line(33, 6, 35, 6, L(MAH));
      c.col(30, 10, 17, L(MAH));
      dots(c, D(MAH), [34, 8, 35, 8, 33, 9]);
      c.rect(3, 18, 6, 20, D(MAH));
      c.rect(31, 18, 34, 20, D(MAH));
      c.rect(8, 10, 29, 13, WHITE); // the counterpane
      c.row(10, 8, 29, L(WHITE));
      c.row(13, 8, 29, D(WHITE));
      c.rect(8, 8, 12, 9, WHITE); // the bolster
      c.row(7, 9, 11, L(WHITE));
      c.row(9, 8, 12, D(WHITE));
      if (used) {
        c.poly(
          [
            [9, 10],
            [10, 7],
            [13, 6],
            [19, 6],
            [24, 7],
            [27, 6],
            [29, 8],
            [29, 10],
          ],
          WHITE,
        ); // someone under it, head and all
        c.line(10, 7, 13, 6, L(WHITE));
        c.row(6, 13, 19, L(WHITE));
        dots(c, D(WHITE), [14, 8, 15, 9, 20, 8, 21, 9, 25, 8, 12, 9, 27, 9, 18, 10]);
        c.set(8, 8, D(WHITE)); // the bolster dented
        c.set(9, 7, D(WHITE));
      }
    },
    s(c, used) {
      c.row(1, 2, 17, L(MAH)); // the head board's roll, behind
      c.row(2, 1, 18, MAH);
      face(c, 2, 3, 17, 6, D(MAH));
      if (used) {
        c.oval(5, 2, 14, 9, WHITE); // a shape under the covers
        c.row(2, 7, 12, L(WHITE));
        dots(c, D(WHITE), [8, 4, 11, 5, 9, 6]);
      } else c.row(6, 3, 16, WHITE);
      c.row(7, 2, 17, L(MAH)); // the foot board's roll
      c.row(8, 1, 18, MAH);
      c.row(9, 1, 18, D(MAH));
      face(c, 2, 10, 17, 17, MAH);
      panel(c, 4, 11, 15, 16, mix(MAH, 1.1));
      c.rect(2, 18, 4, 20, D(MAH));
      c.rect(15, 18, 17, 20, D(MAH));
    },
    sw: 20,
  });
  {
    const TICK = hex('#8f8c80'),
      CANE = hex('#b09a5c'),
      frame = (c, x0, x1) => {
        c.rect(x0, 9, x1, 10, CANE);
        c.dither(x0, 9, x1, 10, D(CANE));
        c.row(8, x0, x1, L(MAH));
        c.row(11, x0, x1, D(MAH));
        for (const x of [x0, x1]) c.col(x, 8, 11, MAH);
      };
    add('invalid-daybed-adjustable', {
      f(c, used) {
        for (const x of [2, 16, 31]) {
          tleg(c, x, 12, 13, MAH);
          c.set(x, 14, BR);
        }
        frame(c, 1, 32);
        c.col(12, 8, 11, MAH);
        dots(c, IRON, [4, 8, 6, 8, 8, 8, 10, 8]); // the ratchet
        c.rect(used ? 13 : 2, 6, 31, 7, TICK);
        c.row(6, used ? 13 : 2, 31, L(TICK));
        for (let x = 3; x <= 30; x += 3) if (!used || x > 13) c.set(x, 7, hex('#5f6a76'));
        art(c, 24, 4, ['pcgpcgp', 'gpcgpcg'], { p: hex('#8a5a6a'), c: hex('#c8bea3'), g: hex('#4f6b5c') }); // a crocheted blanket, folded
        if (used) {
          c.line(10, 7, 4, -3, MAH); // the back rest cranked up
          c.line(11, 7, 5, -3, TICK);
          c.line(12, 7, 6, -3, L(TICK));
          c.line(5, 1, 3, 7, IRON);
          c.oval(7, -2, 10, 1, WHITE); // pillows propped
          c.oval(9, 1, 13, 4, WHITE);
          c.row(5, 10, 14, D(WHITE));
          c.set(8, -2, L(WHITE));
          c.rect(19, 4, 20, 5, C.white); // a cup on the edge
          c.set(21, 4, C.white);
          c.row(4, 19, 20, hex('#6a4a30'));
        }
      },
      u: [0, 5, 0],
      s(c, used) {
        for (const x of [2, 11]) {
          tleg(c, x, 12, 13, MAH);
          c.set(x, 14, BR);
        }
        frame(c, 1, 12);
        dots(c, IRON, [4, 8, 5, 9, 6, 10, 7, 9, 8, 8]);
        if (!used) {
          c.rect(2, 6, 11, 7, TICK);
          c.row(6, 2, 11, L(TICK));
          return;
        }
        face(c, 2, -3, 11, 7, MAH); // the raised rest from behind
        c.rect(3, -2, 10, 6, CANE);
        c.dither(3, -2, 10, 6, D(CANE));
        c.col(4, 3, 8, IRON);
        c.col(9, 3, 8, IRON);
        c.row(-4, 4, 9, WHITE);
      },
      sw: 14,
      su: [0, 5, 0],
    });
  }

  /* ---------- the Victorian bedroom and hall ---------- */
  {
    const FAUX = hex('#6a4c34'),
      CHINA = hex('#d0cab8');
    add('pot-cupboard-pedestal', {
      f(c, used) {
        c.row(4, 1, 8, MARBLE);
        face(c, 1, 5, 8, 11, FAUX);
        c.row(12, 1, 8, D(FAUX));
        c.row(3, 5, 7, BR);
        candle(c, 6, 2, 2, used);
        c.set(1, 11, PINE); // the paint chipped
        if (!used) {
          panel(c, 2, 6, 7, 10, mix(FAUX, 1.12));
          dots(c, L(FAUX), [3, 7, 4, 8, 5, 7, 4, 9]);
          c.set(6, 8, CHINA);
          return;
        }
        hollow(c, 2, 6, 7, 10, FAUX);
        c.rect(3, 8, 6, 10, CHINA); // the chamber pot
        c.row(7, 3, 6, L(CHINA));
        c.set(7, 8, CHINA);
        c.set(6, 10, D(CHINA));
        face(c, -4, 6, 0, 10, mix(FAUX, 1.12));
        c.set(-3, 8, CHINA);
      },
      u: [5, 2, 0],
      s(c, used) {
        c.row(4, 1, 7, MARBLE);
        cabSide(c, 1, 5, 6, 11, FAUX);
        c.row(12, 1, 6, D(FAUX));
        c.row(3, 3, 5, BR);
        candle(c, 4, 2, 2, used);
        if (used) {
          doorOut(c, 7, 6, 10, 3, mix(FAUX, 1.12));
          c.set(8, 8, CHINA);
          c.set(6, 9, CHINA);
        }
      },
      sw: 8,
      su: [0, 2, 2],
    });
  }
  {
    const HO = hex('#7a5c38'),
      HAT = hex('#2c282e'),
      pal = {
        o: HO,
        h: L(HO),
        d: D(HO),
        r: hex('#8a4a3c'),
        b: hex('#4f5f6c'),
        g: hex('#a08a48'),
        k: HAT,
        K: L(HAT),
        n: hex('#17141a'),
        w: hex('#cfc8b0'),
        W: hex('#a8a08a'),
      };
    add('hall-chair-crested', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            'h...h...o',
            'ho.hoo.oo',
            'hoooooooo',
            'hhrrgbbdo',
            'ohrrgbbdo',
            'ohbbgrrdo',
            '.obbgrro.',
            '.oobgroo.',
            '..ooooo..',
            '...odo...',
            'hhhhhhhhh',
            'ddddddddd',
            '.oo...oo.',
            '.h.....o.',
            '.ho...oo.',
            '.h.....o.',
            '.h.....o.',
            '.h.....o.',
            '.h.....o.',
            '.h.....o.',
          ],
          pal,
        );
        if (used) art(c, 1, 7, ['.KKk.....', 'KkkkK....', 'Kkkkk....', 'nnnnnnnww', '.......wW', '.......w.'], pal);
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            'h......',
            'h......',
            'ho.....',
            'ho.....',
            'ho.....',
            'ho.....',
            'ho.....',
            'h......',
            '.h.....',
            '.h.....',
            'hhhhhhh',
            'ddddddd',
            '.o...oo',
            '.o...h.',
            '.o...ho',
            '.o...h.',
            'o....h.',
            'o....h.',
            'o....h.',
            'o....h.',
          ],
          pal,
        );
        if (used) art(c, 2, 7, ['.KKk..', 'Kkkkk.', 'Kkkkk.', 'nnnnnn'], pal);
      },
      sw: 9,
    });
  }

  /* ---------- grand pieces ---------- */
  {
    const KING = hex('#6e4636'),
      GILT = hex('#b0903c'),
      wave = (x, mid, half) => mix(KING, 1 + 0.16 * Math.cos(((x - mid) / half) * Math.PI * 2)),
      handle = (c, x, y) => {
        c.row(y, x - 1, x + 1, GILT);
        c.set(x, y + 1, D(GILT));
      };
    add('commode-serpentine-marble', {
      f(c, used) {
        for (let y = 3; y <= 10; y++) {
          const [a, b] = y <= 3 || y >= 9 ? [2, 19] : [1, 20];
          for (let x = a; x <= b; x++) c.set(x, y, wave(x, 10.5, 9.5));
        }
        c.row(3, 2, 19, L(KING));
        c.row(7, 1, 20, mix(KING, 0.55));
        c.row(11, 3, 18, D(KING)); // the shaped apron and its mount
        dots(c, GILT, [10, 11, 11, 11, 2, 11, 19, 11, 2, 12, 19, 12, 1, 13, 20, 13]);
        dots(c, D(GILT), [1, 14, 20, 14]);
        board(c, 1, 1, 20, 2, MARBLE);
        dots(c, D(MARBLE), [4, 1, 5, 2, 9, 1, 13, 2, 14, 1, 18, 2]);
        handle(c, 5, 9);
        handle(c, 16, 9);
        dots(c, GILT, [10, 9, 11, 9]);
        if (!used) {
          handle(c, 5, 5);
          handle(c, 16, 5);
          c.set(10, 5, GILT);
          c.set(11, 5, K);
          return;
        }
        hollow(c, 2, 3, 19, 4, KING); // the top drawer out: gloves and a fan
        c.rect(4, 3, 7, 4, WHITE);
        c.set(8, 4, WHITE);
        dots(c, D(WHITE), [5, 4, 7, 4]);
        art(c, 11, 3, ['ppPpp.', '.pPp.e'], { p: C.paper, P: hex('#a88a84'), e: OAKD });
        for (let x = 0; x <= 21; x++) c.col(x, 5, 7, wave(x, 10.5, 9.5));
        c.row(5, 0, 21, L(KING));
        c.row(8, 1, 20, K);
        handle(c, 5, 6);
        handle(c, 16, 6);
        c.set(10, 6, GILT);
        c.set(11, 6, K);
      },
      u: [1, 0, 1],
      s(c, used) {
        for (let y = 3; y <= 10; y++) {
          const b = y === 3 ? 8 : y <= 4 ? 9 : y <= 7 ? 10 : y === 8 ? 9 : 8; // the bombé curve
          c.row(y, 1, b, KING);
          c.set(b, y, L(KING));
          c.set(1, y, L(KING));
        }
        c.row(7, 2, 9, mix(KING, 0.55));
        c.row(11, 2, 7, D(KING));
        dots(c, GILT, [2, 11, 8, 11, 2, 12, 9, 12, 1, 13, 10, 13]);
        dots(c, D(GILT), [1, 14, 10, 14]);
        board(c, 1, 1, 10, 2, MARBLE);
        if (!used) return dots(c, GILT, [11, 5, 11, 9]);
        c.set(11, 9, GILT);
        c.rect(10, 3, 13, 6, mix(KING, 1.15));
        c.col(13, 3, 6, L(KING));
        c.row(2, 11, 12, WHITE);
        c.set(14, 4, GILT);
      },
      sw: 13,
      su: [0, 0, 3],
    });
  }
  {
    const LAQ = hex('#2b262e'),
      GOLD = hex('#a88a3c'),
      GW = hex('#8a6e34'),
      RED = hex('#6a2c28'),
      stand = (c, x0, x1) => {
        c.rect(x0, 18, x1, 20, GW);
        c.row(18, x0, x1, L(GW));
        for (let x = x0 + 1; x < x1; x += 2) c.set(x, 19, D(GW));
        for (const x of [x0 + 1, x1 - 2]) {
          c.rect(x, 21, x + 1, 27, GW);
          c.col(x, 21, 27, L(GW));
          c.set(x + 1, 24, D(GW));
        }
        c.row(25, x0 + 3, x1 - 3, D(GW));
        c.rect(x0, 28, x0 + 2, 28, D(GW));
        c.rect(x1 - 2, 28, x1, 28, D(GW));
      },
      pagoda = (c, x, y) =>
        dots(c, GOLD, [
          x + 2,
          y,
          x + 1,
          y + 1,
          x + 3,
          y + 1,
          x,
          y + 3,
          x + 1,
          y + 3,
          x + 2,
          y + 2,
          x + 3,
          y + 3,
          x + 4,
          y + 3,
          x + 2,
          y + 4,
          x + 2,
          y + 5,
          x + 1,
          y + 5,
          x + 3,
          y + 5,
        ]),
      crane = (c, x, y) =>
        dots(c, GOLD, [
          x,
          y,
          x + 1,
          y + 1,
          x + 2,
          y,
          x + 2,
          y + 5,
          x + 2,
          y + 6,
          x + 3,
          y + 6,
          x + 3,
          y + 7,
          x + 1,
          y + 4,
          x + 3,
          y + 8,
          x + 3,
          y + 9,
          x + 5,
          y + 8,
          x + 5,
          y + 9,
          x,
          y + 10,
          x + 1,
          y + 10,
          x + 4,
          y + 10,
        ]);
    add('lacquer-cabinet-chinoiserie', {
      f(c, used) {
        stand(c, 1, 18);
        dots(c, GW, [9, 21, 10, 21]);
        if (!used) {
          face(c, 1, 1, 18, 17, LAQ);
          c.col(9, 2, 16, mix(LAQ, 0.6));
          c.col(10, 2, 16, L(LAQ));
          pagoda(c, 3, 3);
          dots(c, D(GOLD), [3, 12, 4, 13, 6, 13, 7, 12, 5, 14, 3, 15, 7, 15]);
          crane(c, 12, 3);
          for (const y of [3, 9, 15]) {
            c.row(y, 1, 2, BR);
            c.row(y, 17, 18, BR);
          }
          c.oval(8, 7, 11, 11, BR); // the lockplate
          c.set(8, 8, L(BR));
          c.set(9, 9, K);
          c.set(10, 9, D(BR));
          return;
        }
        hollow(c, 1, 1, 18, 17, RED); // a nest of tiny drawers
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 4; i++) {
            const x = 2 + i * 4,
              y = 2 + j * 3;
            if (i === 2 && j === 2) continue;
            c.rect(x, y, x + 2, y + 1, mix(RED, 1.25));
            c.row(y, x, x + 2, mix(RED, 1.5));
            c.set(x + 1, y + 1, GOLD);
          }
        c.rect(10, 8, 12, 8, C.paper); // one pulled out
        c.rect(9, 9, 13, 11, mix(RED, 1.6));
        c.row(9, 9, 13, mix(RED, 1.9));
        c.set(11, 10, GOLD);
        c.row(12, 10, 12, K);
        for (const [x0, x1] of [
          [-6, 0],
          [19, 25],
        ]) {
          face(c, x0, 1, x1, 17, LAQ);
          c.frame(x0 + 1, 2, x1 - 1, 16, D(GOLD));
          pagoda(c, x0 + 1, 5);
          for (const y of [3, 9, 15]) c.set(x0 === -6 ? 0 : 19, y, BR);
        }
      },
      u: [7, 0, 7],
      s(c, used) {
        stand(c, 1, 11);
        face(c, 1, 1, 11, 17, LAQ);
        pagoda(c, 4, 3);
        c.row(11, 4, 7, BR); // a carrying handle
        dots(c, D(BR), [4, 12, 7, 12]);
        dots(c, D(GOLD), [3, 15, 5, 14, 7, 15, 9, 14]);
        if (used) {
          face(c, 12, 1, 17, 17, LAQ);
          c.frame(13, 2, 16, 16, D(GOLD));
          dots(c, GOLD, [14, 6, 15, 7, 14, 10, 15, 12]);
          c.col(11, 2, 16, RED);
          dots(c, GOLD, [11, 4, 11, 7, 11, 10, 11, 13]);
        }
      },
      sw: 13,
      su: [0, 0, 6],
    });
  }
  {
    const LEA = hex('#332e38'),
      DARK = hex('#18151d'),
      SILK = hex('#a08680'),
      POLE = hex('#6a5030'),
      GLASS = hex('#4a5c62'),
      CUSH = hex('#6a2c38'),
      roof = (c, x0, x1, dy) => {
        c.row(2 + dy, x0 + 3, x1 - 3, LEA);
        c.row(3 + dy, x0 + 1, x1 - 1, LEA);
        c.rect(x0, 4 + dy, x1, 5 + dy, LEA);
        c.row(2 + dy, x0 + 3, x1 - 3, L(LEA));
        c.set(x0 + 1, 3 + dy, L(LEA));
        c.row(5 + dy, x0, x1, mix(LEA, 1.4));
        const m = (x0 + x1) >> 1;
        dots(c, BR, [m, 1 + dy, m + 1, 1 + dy]);
        for (let x = x0 + 1; x < x1; x += 2) c.set(x, 4 + dy, BR);
      },
      window = (c, x0, y0, x1, y1) => {
        c.frame(x0 - 1, y0 - 1, x1 + 1, y1 + 1, mix(LEA, 1.4));
        pane(c, x0, y0, x1, y1, GLASS);
        c.rect(x0, y0, x1, y0 + 2, SILK); // the blind half down
        c.row(y0 + 2, x0, x1, D(SILK));
      };
    add('sedan-chair-carried', {
      f(c, used) {
        for (const x of [1, 14]) {
          c.rect(x, 19, x + 2, 20, POLE); // the poles, end on
          c.row(19, x, x + 2, L(POLE));
        }
        face(c, 3, 6, 14, 30, LEA);
        for (let y = 7; y <= 29; y += 2) dots(c, BR, [3, y, 14, y]);
        c.rect(3, 31, 4, 32, OAKD);
        c.rect(13, 31, 14, 32, OAKD);
        if (!used) {
          roof(c, 3, 14, 0);
          window(c, 6, 9, 11, 15);
          panel(c, 5, 18, 12, 28, mix(LEA, 1.2));
          c.set(12, 17, BR);
          return;
        }
        c.rect(3, 3, 14, 5, DARK); // the roof lid lifted on its hinge
        c.col(3, 3, 5, LEA);
        c.col(14, 3, 5, LEA);
        roof(c, 3, 14, -3);
        hollow(c, 5, 8, 12, 28, hex('#4a3a40'));
        c.rect(5, 8, 12, 19, DARK);
        dots(c, mix(SILK, 0.45), [6, 10, 9, 9, 11, 11, 7, 13, 10, 14, 6, 16, 11, 17]);
        c.rect(5, 20, 12, 22, CUSH); // the empty seat
        c.row(20, 5, 12, L(CUSH));
        c.rect(5, 23, 12, 28, mix(LEA, 0.8));
        face(c, -5, 8, 3, 28, mix(SILK, 0.6)); // the door, its silk lining
        window(c, -3, 10, 1, 15);
        c.set(-4, 18, BR);
      },
      u: [6, 3, 0],
      s(c, used) {
        face(c, 10, 6, 21, 30, LEA);
        for (let y = 7; y <= 29; y += 2) dots(c, BR, [10, y, 21, y]);
        c.rect(10, 31, 11, 32, OAKD);
        c.rect(20, 31, 21, 32, OAKD);
        window(c, 13, 9, 18, 15);
        panel(c, 12, 22, 19, 28, mix(LEA, 1.2));
        board(c, 1, 19, 30, 20, POLE); // the pole running along it
        dots(c, IRON, [10, 18, 10, 21, 21, 18, 21, 21, 11, 18, 20, 18, 11, 21, 20, 21]);
        if (!used) return roof(c, 10, 21, 0);
        c.poly(
          [
            [10, 5],
            [21, 5],
            [21, 2],
          ],
          DARK,
        );
        for (let x = 10; x <= 21; x++) {
          const dy = -Math.round(((x - 10) * 3) / 11); // lifted at the front
          c.col(x, 4 + dy, 5 + dy, LEA);
          if (x > 10 && x < 21) c.set(x, 3 + dy, x > 12 && x < 19 ? L(LEA) : LEA);
          if (x % 2) c.set(x, 4 + dy, BR);
        }
        face(c, 22, 8, 25, 28, mix(LEA, 1.2)); // the door open at the front
        c.rect(23, 10, 24, 15, GLASS);
        c.set(24, 18, BR);
        c.col(21, 8, 28, DARK);
      },
      sw: 32,
      su: [0, 3, 0],
    });
  }

  /* ---------- small comforts ---------- */
  {
    const BAND = hex('#c9c0a6');
    add('gout-stool-adjustable', {
      f(c, used) {
        if (used) {
          c.oval(2, 1, 8, 4, BAND); // a bandaged cushion on the raised rest
          c.row(1, 4, 6, C.white);
          dots(c, D(BAND), [3, 3, 5, 2, 7, 3, 4, 4, 6, 4]);
          c.rect(1, 5, 9, 6, GREENL);
          c.row(5, 1, 9, L(GREENL));
          c.col(1, 7, 9, MAH);
          c.col(9, 7, 9, MAH);
          c.row(8, 2, 8, D(MAH));
          dots(c, IRON, [4, 7, 6, 7]);
          return;
        }
        c.rect(1, 1, 9, 3, GREENL);
        c.row(1, 1, 9, L(GREENL));
        dots(c, mix(GREENL, 1.4), [4, 2, 5, 2, 6, 3]); // worn
        c.row(4, 1, 9, MAH);
        dots(c, D(MAH), [1, 5, 9, 5]);
      },
      us: [11, 11],
      s(c, used) {
        if (used) {
          c.line(1, 7, 9, 2, GREENL);
          c.line(1, 6, 9, 1, L(GREENL));
          c.col(8, 3, 7, IRON);
          c.row(8, 1, 10, MAH);
          dots(c, D(MAH), [1, 9, 10, 9]);
          c.oval(2, 1, 6, 4, BAND);
          c.set(3, 1, C.white);
          dots(c, D(BAND), [3, 3, 5, 2, 5, 4]);
          return;
        }
        c.line(1, 3, 10, 2, GREENL);
        c.line(1, 2, 10, 1, L(GREENL));
        c.set(9, 3, IRON);
        c.row(4, 1, 10, MAH);
        dots(c, D(MAH), [1, 5, 10, 5]);
      },
      sw: 12,
      sus: [12, 11],
    });
  }
  {
    const laidOn = (c, n) => {
      c.rect(2, 1, 4, 3, AMBER); // a decanter
      c.col(2, 1, 3, C.glassLight);
      c.col(3, -1, 0, C.glassLight);
      c.set(3, -2, C.white);
      c.col(6, 2, 3, C.glassLight); // glasses
      c.set(6, 2, C.white);
      if (n > 1) {
        c.col(8, 2, 3, C.glassLight);
        c.set(8, 2, C.white);
      }
      c.rect(10, 0, 11, 3, C.glass); // a soda siphon
      c.col(10, 0, 3, C.glassLight);
      c.row(-1, 10, 11, P.CHROME);
      c.set(12, -1, P.CHROME);
      c.set(10, -2, P.CHROME);
    };
    add('butlers-tray-stand', {
      f(c, used) {
        c.col(2, 6, 12, MAH);
        c.col(11, 6, 12, D(MAH));
        c.row(8, 3, 10, D(MAH));
        c.row(11, 3, 10, D(MAH));
        c.row(6, 3, 10, P.CANVAS); // webbing
        if (!used) {
          face(c, 1, 2, 12, 4, MAH); // the gallery up
          dots(c, BR, [1, 4, 12, 4]);
          c.row(5, 1, 12, D(MAH));
          return;
        }
        board(c, 0, 4, 13, 5, MAH); // the sides let down flat
        dots(c, BR, [1, 5, 12, 5]);
        laidOn(c, 2);
      },
      u: [1, 4, 1],
      s(c, used) {
        c.line(2, 6, 10, 12, D(MAH)); // the X of the stand
        c.line(10, 6, 2, 12, MAH);
        c.set(6, 9, BR);
        if (!used) {
          face(c, 2, 2, 10, 4, MAH);
          c.rect(5, 3, 7, 3, OAKD); // the handle cut out
          c.row(5, 2, 10, D(MAH));
          return;
        }
        board(c, 0, 4, 12, 5, MAH);
        c.rect(2, 1, 4, 3, AMBER);
        c.col(2, 1, 3, C.glassLight);
        c.col(3, -1, 0, C.glassLight);
        c.set(3, -2, C.white);
        c.rect(8, 0, 9, 3, C.glass);
        c.col(8, 0, 3, C.glassLight);
        c.row(-1, 8, 9, P.CHROME);
        c.set(10, -1, P.CHROME);
        c.col(6, 2, 3, C.glassLight);
      },
      sw: 13,
      su: [1, 4, 1],
    });
  }
  add('cellarette-wine-cooler', {
    f(c, used) {
      c.poly(
        [
          [1, 4],
          [10, 4],
          [9, 8],
          [2, 8],
        ],
        MAH,
      );
      c.line(1, 4, 2, 8, L(MAH));
      c.row(9, 2, 9, D(MAH));
      for (const x of [2, 8]) {
        c.rect(x, 10, x + 1, 11, hex('#7a6230')); // paw feet
        c.set(x, 10, BR);
      }
      dots(c, BR, [3, 5, 8, 5, 3, 7, 8, 7, 2, 6, 4, 6, 7, 6, 9, 6]); // ring handles
      if (!used) {
        c.row(1, 3, 8, L(MAH)); // the lid like a tomb top
        c.row(2, 2, 9, MAH);
        c.row(3, 1, 10, MAH);
        c.set(1, 3, L(MAH));
        c.row(4, 1, 10, D(MAH));
        return;
      }
      face(c, 1, -4, 10, 2, mix(MAH, 0.85)); // the lid up
      c.rect(2, -3, 9, 2, hex('#6f7378')); // lead
      c.row(3, 1, 10, hex('#8a8e92'));
      for (const x of [2, 4, 6, 8]) {
        c.col(x, 0, 3, BOTTLE); // dusty bottles
        c.col(x + 1, 2, 3, BOTTLE);
        c.set(x, 0, C.ash);
        c.set(x + 1, 2, C.ash);
      }
    },
    u: [0, 5, 0],
    s(c, used) {
      c.poly(
        [
          [1, 4],
          [8, 4],
          [7, 8],
          [2, 8],
        ],
        MAH,
      );
      c.line(1, 4, 2, 8, L(MAH));
      c.row(9, 2, 7, D(MAH));
      for (const x of [2, 6]) {
        c.rect(x, 10, x + 1, 11, hex('#7a6230'));
        c.set(x, 10, BR);
      }
      dots(c, BR, [4, 5, 5, 5, 3, 6, 6, 6, 4, 7, 5, 7]);
      if (!used) {
        c.row(1, 3, 6, L(MAH));
        c.row(2, 2, 7, MAH);
        c.row(3, 1, 8, MAH);
        c.row(4, 1, 8, D(MAH));
        return;
      }
      c.rect(1, -4, 2, 3, mix(MAH, 0.85));
      c.col(2, -3, 3, hex('#6f7378'));
      c.row(3, 3, 8, hex('#8a8e92'));
      for (const x of [4, 6]) {
        c.col(x, 0, 3, BOTTLE);
        c.set(x, 0, C.ash);
      }
    },
    sw: 10,
    su: [0, 5, 0],
  });
};
