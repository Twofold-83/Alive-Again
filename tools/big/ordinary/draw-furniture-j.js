/* Ordinary: furniture, part j — the hall's folding chair, the wall bed, the box pew, the playpen and two things to
 * put your feet on; then the modern home (egg, butterfly and shell chairs, tulip and formica tables, the step
 * stool, the room divider, wire-ladder shelves) and a last run of tables, a desk and a plan chest. Carcases are
 * shapes; chairs, cloth, carving and whatever is left lying about are pixel art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, drawer, legs, hollow, wisp, flame, glow } = H;
  const OAK = hex('#5a412a'),
    PALE = hex('#b89a6a'), // pale slats
    BR = C.brass,
    IRON = C.iron,
    CHROME = P.CHROME,
    LINEN = hex('#c9c4b2'),
    MIR = hex('#5f7a84'),
    MIRL = hex('#9db4b6'),
    FLESH = hex('#c4a284');
  /** A looking-glass in a frame. */
  const mirror = (c, x0, y0, x1, y1, frame) => {
    c.rect(x0, y0, x1, y1, frame);
    c.row(y0, x0, x1, L(frame));
    c.col(x1, y0, y1, D(frame));
    c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, MIR);
    for (let i = 0; i < 4; i++) c.set(x0 + 2 + i, y0 + 6 - i, MIRL);
    for (let i = 0; i < 3; i++) c.set(x0 + 4 + i, y0 + 8 - i, MIRL);
  };

  /* ---------- the village hall ---------- */
  {
    const FR = hex('#7a6248'); // the scuffed frame
    const pal = { p: PALE, l: L(PALE), d: D(PALE), f: FR, F: D(FR), k: hex('#4a3d33') };
    const back = ['f.......f', 'flllllllf', 'fppkpkppf', 'fppkpkkpf', 'fdddddddf', 'f.......f', 'flllllllf', 'fdddddddf'];
    add('folding-chair-slatted-hall', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              ...back,
              'fFFFFFFFf',
              'flllllllf',
              'fdddddddf',
              'flllllllf',
              'fdddddddf',
              'flllllllf',
              'fdddddddf',
              'fF.....Ff',
              'fF.....Ff',
              'fF.....Ff',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [...back, 'f.......f', 'lllllllll', 'pdpppdppp', 'ddddddddd', 'fF.....Ff', 'fF.....Ff', 'fFFFFFFFf', 'fF.....Ff', 'fF.....Ff', 'fF.....Ff'],
          pal,
        );
      },
      s(c, used) {
        if (used) {
          /* folded flat, leaning: back, seat and legs one thin bundle */
          c.line(5, 1, 2, 18, PALE);
          c.line(4, 1, 1, 18, FR);
          c.line(5, 9, 4, 15, D(PALE));
          dots(c, L(PALE), [5, 2, 5, 3, 4, 7]);
          dots(c, IRON, [3, 10]);
          return;
        }
        c.line(8, 11, 2, 18, D(FR)); // the back leg
        c.line(2, 1, 8, 18, FR); // the back, running down to the front foot
        dots(c, PALE, [3, 2, 3, 3, 4, 4, 4, 5, 4, 7, 5, 8]); // the slats, edge on
        c.row(10, 3, 9, L(PALE)); // the seat
        c.row(11, 5, 9, D(PALE));
        dots(c, IRON, [6, 13, 4, 10]); // the hinges
      },
      sus: [7, 20],
    });
  }

  /* ---------- the wall bed ---------- */
  {
    const MO = hex('#6a4a2c'),
      TICK = hex('#b9b3a0'),
      BLANKET = hex('#6f7f8a'),
      SHADOW = mix(MO, 0.3);
    add('murphy-bed-fold-down', {
      f(c, used) {
        face(c, 2, 3, 23, 34, MO);
        board(c, 1, 1, 24, 2, L(MO)); // the cornice
        board(c, 1, 35, 24, 36, D(MO));
        if (!used) {
          panel(c, 4, 5, 21, 33, MO); // the bed's underside is the cabinet's front
          face(c, 5, 6, 20, 32, MO);
          mirror(c, 8, 7, 17, 23, D(MO));
          dots(c, D(MO), [9, 8, 16, 8]); // an arched top to the glass
          panel(c, 6, 26, 11, 31, MO);
          panel(c, 14, 26, 19, 31, MO);
          dots(c, BR, [6, 9, 19, 9, 6, 10, 19, 10]); // the handles that pull it down
          dots(c, IRON, [4, 33, 21, 33]);
          return;
        }
        hollow(c, 4, 5, 21, 33, MO);
        dots(c, BR, [7, 8, 18, 8]); // the hooks of the straps
        c.line(7, 9, 6, 14, P.LEATHER);
        c.line(18, 9, 19, 13, P.LEATHER);
        art(c, 7, 18, ['.llllllllll.', 'lwwwwwwdwwww', 'wwwdwwwwwwwd', '.dddddddddd.'], { l: L(LINEN), w: LINEN, d: D(LINEN) }); // the pillow, far in
        c.poly(
          [
            [4, 22],
            [21, 22],
            [23, 27],
            [2, 27],
          ],
          LINEN,
        ); // the sheets coming towards us
        c.poly(
          [
            [13, 22],
            [21, 22],
            [23, 27],
            [10, 27],
          ],
          BLANKET,
        );
        c.poly(
          [
            [11, 23],
            [15, 22],
            [13, 26],
            [10, 26],
          ],
          L(BLANKET),
        ); // thrown back
        c.line(5, 22, 4, 27, D(LINEN));
        c.line(8, 23, 7, 26, D(LINEN));
        dots(c, L(LINEN), [6, 23, 9, 24, 6, 25]);
        c.line(17, 23, 18, 27, D(BLANKET));
        c.line(21, 24, 20, 27, D(BLANKET));
        c.rect(1, 28, 24, 29, TICK); // the mattress end
        for (let x = 2; x <= 24; x += 3) c.col(x, 28, 29, hex('#7f8a94'));
        c.row(28, 1, 24, L(TICK));
        c.rect(10, 28, 23, 28, BLANKET);
        dots(c, D(BLANKET), [12, 28, 17, 28, 21, 28]);
        board(c, 1, 30, 24, 31, MO); // the foot rail
        c.rect(4, 32, 21, 36, SHADOW);
        legs(c, [2, 21], 32, 36, D(MO));
        dots(c, BR, [2, 36, 3, 36, 21, 36, 22, 36]);
      },
      s(c, used) {
        face(c, 1, 3, 9, 34, MO);
        panel(c, 3, 5, 7, 17, MO);
        panel(c, 3, 20, 7, 32, MO);
        board(c, 1, 1, 10, 2, L(MO));
        board(c, 1, 35, 10, 36, D(MO));
        if (!used) return dots(c, BR, [10, 9, 10, 10]);
        c.col(9, 4, 23, SHADOW); // the open front, edge on
        c.rect(10, 22, 36, 24, TICK); // the mattress
        for (let x = 11; x <= 36; x += 3) c.col(x, 23, 24, hex('#7f8a94'));
        c.row(21, 10, 36, LINEN); // the sheet
        dots(c, D(LINEN), [17, 21, 22, 21]);
        art(c, 10, 18, ['.lllll.', 'lwwwwwd', 'wwwwdwd'], { l: L(LINEN), w: LINEN, d: D(LINEN) }); // the pillow
        art(
          c,
          18,
          17,
          [
            '......ll.........',
            '..ll.lbbl..lll...',
            '.lbbbbbdbllbbbl..',
            'lbbdbbbbbbbdbbbbl',
            'bbbbbbdbbbbbbbdbb',
            '.....bbbdbbbbb...',
            '......bbbbdbb....',
            '.......dbbbd.....',
          ],
          { b: BLANKET, l: L(BLANKET), d: D(BLANKET) },
        ); // the blanket in a heap, half slid off
        c.rect(10, 25, 37, 27, MO); // the frame
        c.row(25, 10, 37, L(MO));
        c.row(27, 10, 37, D(MO));
        c.row(28, 14, 31, MIR); // the looking-glass, underneath now
        dots(c, MIRL, [16, 28, 17, 28, 24, 28]);
        c.rect(35, 28, 36, 36, D(MO)); // the leg that swings out
        c.col(35, 28, 36, MO);
        dots(c, BR, [35, 36, 36, 36]);
        c.line(12, 28, 13, 31, P.LEATHER); // a strap hanging loose
      },
      sw: 12,
      su: [0, 0, 28],
    });
  }

  /* ---------- the box pew ---------- */
  {
    const PO = OAK,
      WINE = hex('#6e2f3a'),
      HAT = hex('#2b2830'),
      HATL = hex('#514c5a');
    const wall = (c, x1) => {
      face(c, 1, 5, x1, 18, PO);
      board(c, 1, 3, x1, 4, L(PO)); // the ledge
      c.row(17, 1, x1, D(PO));
      c.row(18, 1, x1, mix(PO, 0.55));
    };
    add('pew-box-doored', {
      f(c, used) {
        wall(c, 28);
        for (const x of [3, 11, 19]) {
          panel(c, x, 7, x + 7, 15, PO);
          face(c, x + 2, 9, x + 5, 13, PO);
        }
        if (!used) return art(c, 21, 1, ['rrrr', 'wwwr'], { r: hex('#4a2028'), w: C.paper }); // the prayer book
        art(c, 20, 2, ['wwkww'], { w: C.paper, k: hex('#4a2028') }); // left open
        art(c, 8, 0, ['.lkk.', '.gkk.', 'lkkkk'], { k: HAT, l: HATL, g: hex('#6a6470') }); // a silk hat
        face(c, -5, 5, 0, 17, L(PO)); // the door, swung right round
        panel(c, -4, 7, -1, 15, PO);
        dots(c, BR, [-4, 11]);
        dots(c, IRON, [0, 7, 0, 15]);
      },
      u: [6, 2, 0],
      s(c, used) {
        wall(c, 12);
        if (!used) {
          face(c, 3, 6, 10, 17, mix(PO, 1.1)); // the little door
          panel(c, 4, 10, 9, 16, PO);
          c.rect(6, 7, 7, 8, BR); // its number plate
          dots(c, D(BR), [6, 8]);
          dots(c, L(BR), [6, 7]);
          dots(c, IRON, [3, 7, 3, 15]);
          dots(c, BR, [10, 12]);
          return;
        }
        hollow(c, 3, 6, 8, 17, PO);
        c.rect(3, 12, 8, 13, mix(PO, 0.85)); // the bench
        c.row(12, 3, 8, PO);
        c.rect(3, 10, 8, 11, WINE); // its cushion, dented
        c.row(10, 3, 8, L(WINE));
        dots(c, D(WINE), [5, 10, 6, 10, 4, 11]);
        art(c, 4, 7, ['.lkk.', '.gkk.', 'lkkkk'], { k: HAT, l: HATL, g: hex('#6a6470') });
        face(c, 9, 6, 11, 17, mix(PO, 1.25)); // the door ajar, nearly edge on
        dots(c, BR, [10, 8, 9, 12]);
      },
      sw: 14,
    });
  }

  /* ---------- the playpen ---------- */
  {
    const PT = hex('#bdb89c'), // pale paint
      SH = hex('#3b3640'),
      BARE = hex('#9a7a50'), // chewed down to the wood
      WIRE = hex('#77747a'),
      RD = hex('#a8483c'),
      YL = hex('#b89a3c'),
      BL = hex('#4f6f8c'),
      GN = hex('#5f8a5a'),
      RUG = hex('#7a6a8a');
    const dollPal = { r: hex('#9a4a32'), f: hex('#cdbfa0'), k: hex('#2a2630'), m: RD, b: BL, B: D(BL), w: LINEN };
    /** The pen: what is inside is drawn by `inside` before the near bars go over it; beads: 0 none, 1 at rest, 2 pushed along. */
    const pen = (c, beads, inside) => {
      c.rect(1, 3, 20, 10, SH);
      inside();
      for (let x = 1; x <= 19; x += 3) if (!(beads && x === 16)) c.col(x, 3, 10, PT);
      c.col(20, 3, 10, D(PT));
      c.rect(1, 1, 20, 2, PT);
      c.row(1, 1, 20, L(PT));
      c.rect(1, 11, 20, 12, PT);
      c.row(12, 1, 20, D(PT));
      dots(c, BARE, [5, 1, 6, 1, 6, 2, 11, 1, 12, 1, 17, 1]); // chewed
      c.clear(6, 1);
      c.clear(12, 1);
      if (!beads) return;
      c.row(4, 14, 18, WIRE);
      c.row(7, 14, 18, WIRE);
      if (beads === 1) (dots(c, RD, [14, 4, 15, 7]), dots(c, YL, [15, 4]), dots(c, BL, [16, 4]), dots(c, GN, [14, 7]));
      else (dots(c, RD, [16, 4, 18, 7]), dots(c, YL, [17, 4]), dots(c, BL, [18, 4]), dots(c, GN, [14, 7]));
    };
    const blanket = (c, x0, x1) => {
      c.rect(x0, 8, x1, 10, RUG);
      c.row(8, x0, x1, L(RUG));
      c.row(9, x0, x1, D(RUG));
    };
    /** The rag doll propped in a corner, its head over the rail and its arms hooked on it; x: its middle. */
    const doll = (c, x) => {
      art(c, x - 2, -3, ['.rrr.', 'rrrrr', 'rkfkr', '.fmf.'], dollPal);
      dots(c, dollPal.b, [x - 3, 1, x + 3, 1, x - 2, 1, x + 2, 1]);
      dots(c, dollPal.f, [x - 3, 2, x + 3, 2]);
      dots(c, dollPal.w, [x, 1]);
    };
    const blocks = (c, x) => {
      c.rect(x, 9, x + 1, 10, RD);
      c.rect(x + 3, 9, x + 4, 10, YL);
      c.rect(x + 3, 7, x + 4, 8, BL);
      dots(c, L(RD), [x, 9]);
      dots(c, L(YL), [x + 3, 9]);
      dots(c, L(BL), [x + 3, 7]);
    };
    add('playpen-wooden-bars', {
      f(c, used) {
        pen(c, used ? 2 : 1, () => {
          if (!used) return blanket(c, 5, 11);
          c.rect(2, 3, 6, 8, dollPal.b);
          c.rect(2, 9, 6, 10, RUG);
          blocks(c, 8);
          c.rect(14, 9, 15, 10, GN);
        });
        if (used) doll(c, 4);
      },
      u: [0, 5, 0],
      s(c, used) {
        pen(c, 0, () => {
          if (!used) return blanket(c, 8, 15);
          c.rect(14, 3, 18, 8, dollPal.b);
          c.rect(14, 9, 18, 10, RUG);
          blocks(c, 5);
          c.rect(2, 9, 3, 10, GN);
        });
        if (used) doll(c, 16);
      },
      su: [0, 5, 0],
    });
  }

  /* ---------- to put your feet on ---------- */
  {
    const TAN = hex('#a87a4a'),
      TOOL = hex('#5e3d28');
    const pal = { t: TAN, l: L(TAN), d: mix(TAN, 0.72), k: TOOL, s: hex('#c9a66e'), T: mix(TAN, 0.86) };
    add('pouffe-leather-tooled', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['.lll...lll.', 'lttTdddTttt', 'sksksksksks', '.tkTtktTkd.'], pal);
        art(c, 1, 1, ['..lllll..', '.llTlTlt.', 'ksksksksk', 'ttkTtkTtd', '.dtTdtTd.'], pal);
      },
      us: [13, 6],
      s(c, used) {
        if (used) return art(c, 1, 1, ['.lll...lll.', 'ltTtdddtTtt', 'ksksksksksk', '.kTtktTktd.'], pal);
        art(c, 1, 1, ['..lllll..', '.lTlTllt.', 'sksksksks', 'tkTtkTtkd', '.dTdtTdd.'], pal);
      },
      sus: [13, 6],
    });
  }
  {
    const VEL = hex('#5f7358'),
      FRINGE = hex('#9a8450'),
      LINING = hex('#b5a98a'),
      WOOL = hex('#b8ae94'),
      WINE = hex('#7a3a3c');
    const dollPal = { h: hex('#3a2a24'), f: hex('#d2c8b4'), k: hex('#2a2630'), r: hex('#a0555a'), w: LINEN, W: D(LINEN) };
    /** The box below its lid: velvet, a fringe, bun feet. */
    const box = (c, x1, y0) => {
      c.rect(1, y0, x1, 6, mix(VEL, 0.86));
      c.col(1, y0, 6, VEL);
      for (let x = 1; x <= x1; x++) {
        c.set(x, 7, x % 2 ? L(FRINGE) : FRINGE);
        c.set(x, 8, x % 2 ? FRINGE : D(FRINGE));
      }
      dots(c, hex('#3f2c1e'), [2, 9, 3, 9, x1 - 2, 9, x1 - 1, 9]);
    };
    /** The deep-buttoned top, three rows from y. */
    const top = (c, x1, step, off) => {
      c.rect(1, 1, x1, 3, VEL);
      c.row(1, 1, x1, L(VEL));
      c.row(3, 1, x1, D(VEL));
      for (let x = off; x < x1; x += step) {
        c.clear(x, 1);
        c.set(x, 2, mix(VEL, 0.5));
      }
    };
    add('ottoman-box-buttoned', {
      f(c, used) {
        if (!used) {
          box(c, 20, 4);
          return top(c, 20, 4, 4);
        }
        c.rect(1, -5, 20, 0, LINING); // the lid's underside
        c.row(-5, 1, 20, L(VEL));
        c.col(1, -4, 0, D(LINING));
        for (let x = 4; x < 20; x += 3) c.col(x, -4, 0, mix(LINING, 0.9));
        dots(c, BR, [3, 0, 18, 0]);
        box(c, 20, 2);
        c.row(2, 1, 20, mix(VEL, 0.5)); // the rim
        art(c, 2, -1, ['..wwwwwww...', '.wwrrwwrrww.', 'wwwwwwwwwwww', 'WrrWWrrWWrrW'], { w: WOOL, W: D(WOOL), r: WINE }); // blankets
        art(c, 14, -3, ['.hhh.', 'hfffh', 'hkfkh', '.frf.', 'wwwww'], dollPal); // the old doll
      },
      u: [0, 7, 0],
      s(c, used) {
        if (!used) {
          box(c, 10, 4);
          return top(c, 10, 4, 3);
        }
        c.rect(1, -5, 2, 2, VEL); // the lid standing up at the back
        c.col(1, -5, 2, L(VEL));
        dots(c, mix(VEL, 0.5), [1, -3, 1, 0]);
        c.col(3, -5, 2, LINING);
        box(c, 10, 2);
        c.row(2, 3, 10, mix(VEL, 0.5));
        art(c, 4, 0, ['.wwww..', 'wrrwww.', 'WWrrWWW'], { w: WOOL, W: D(WOOL), r: WINE });
        art(c, 7, -2, ['.hh.', 'hffh', 'hkfk'], dollPal);
      },
      sw: 12,
      su: [0, 7, 0],
    });
  }

  /* ---------- the modern home ---------- */
  {
    const pal = {
      w: hex('#dcd6c2'),
      W: hex('#cdc6ae'),
      s: hex('#a9a28a'),
      y: hex('#b9aa7c'), // yellowed
      o: hex('#b0602e'),
      O: hex('#7c4020'),
      l: hex('#c87a40'),
      d: hex('#5e2f18'),
      c: CHROME,
      C: D(CHROME),
      k: hex('#35323c'),
      K: hex('#26242c'),
      f: FLESH,
      F: D(FLESH),
    };
    const foot = [
      '.......cc.......',
      '.......cC.......',
      '.......cC.......',
      '.......cC.......',
      '.....cccccC.....',
      '...cccccccccC...',
      '..ccccccccCCCC..',
    ];
    add('egg-chair-swivel', {
      f(c, used) {
        if (used) {
          art(
            c,
            1,
            1,
            [
              '......wwww......',
              '....wwwwWWWW....',
              '...wwwWWWWWWW...',
              '..wwwWWWWWWWWW..',
              '.wwwWWWWsWWWWWs.',
              '.wwWWWWWWsWWWWs.',
              'wwWWWWWWsWWWWWWs',
              'wwWWWWWWWsWWWWWs',
              'wwWWWWWWWWWWyWss',
              'wWWWWWWWWWWWWWss',
              'wWWWyWWWWWWWWWss',
              'wWWWWWWWWWWWWsss',
              '.WWWWWWWWWWWWss.',
              '.WWWWWWWWWyWsss.',
              '..WWWWWWWWssss..',
              '...WWWssssss....',
              '....sssssss.....',
              ...foot,
            ],
            pal,
          );
          return art(c, -1, 11, ['.k', 'kk', 'kk', 'kK', 'ff', 'fF', '.f'], pal); // somebody is in it: an arm hangs down
        }
        art(
          c,
          1,
          1,
          [
            '......wwww......',
            '....wwWWWWww....',
            '...wWddddddWw...',
            '..wWdOOOOOOdWw..',
            '.wWdOOOOOOOOdWs.',
            '.wWOOOOOOOOOOWs.',
            'wWdOOOOooOOOOdWs',
            'wWOOOooooooOOOWs',
            'wWOOooooooooOOWs',
            'wWOoooooooooooWs',
            'wWoooooooooooOWs',
            'wWollllllllllOWs',
            '.wWlllllllllOWs.',
            '.wWoooooooooOWs.',
            '..wWOOOOOOOOWs..',
            '...wWWWsssssW...',
            '....wwsssss.....',
            ...foot,
          ],
          pal,
        );
      },
      u: [2, 0, 0],
      s(c, used) {
        if (used) {
          art(
            c,
            1,
            1,
            [
              '.....wwwww......',
              '...wwwWWWWWW....',
              '..wOOOOwWWWWW...',
              '.wOOOOOOwWWWWW..',
              '.wOOOFFOOwWWWWs.',
              'wOOOkFFkOOWWWWs.',
              'wOOOkkkkOOwWWWWs',
              'wOOkkkkkkOwWWWWs',
              'wOokkkkkkoffWWWs',
              'wOokkkkkkofFWWss',
              'wOookkkkooWWyWss',
              'wOlKKKKKKlWWWWss',
              '.wlKKlKKKlWWWss.',
              '.wolKllKKoWWsss.',
              '..wOKKOKKWWsss..',
              '...wKKsKKsss....',
              '....KK.KKs......',
              ...foot,
            ],
            pal,
          ); // half round: someone in the dark of it, a hand on the edge
          return;
        }
        art(
          c,
          1,
          1,
          [
            '....wwwww.....',
            '...owwWWWWw...',
            '..oOwWWWWWWW..',
            '..oOwWWWsWWWW.',
            '.oOOwWWWWsWWs.',
            '.oOOwWWWsWWWWs',
            '.oOOwWWWWWWWWs',
            '.oOOwWWWWWWWss',
            '.oOOwWWWWWWyss',
            '.oOOwWWWWWWWss',
            '.ollwWWWWWWWss',
            '.ollwWyWWWWss.',
            '..oowWWWWWWss.',
            '..oowWWWWsss..',
            '...wwWWsssss..',
            '....wwssss....',
            '......sss.....',
            '......cc......',
            '......cC......',
            '......cC......',
            '......cC......',
            '....cccccC....',
            '..cccccccccC..',
            '.ccccccccCCCC.',
          ],
          pal,
        );
      },
      sw: 16,
      sus: [18, 26],
    });
  }
  {
    const TAN = hex('#a8733f'),
      BLK = hex('#2e2c34');
    const pal = {
      t: TAN,
      l: L(TAN),
      d: D(TAN),
      T: mix(TAN, 0.82),
      c: hex('#9a8a52'), // a cushion
      C: hex('#766a3e'),
      h: hex('#b4a468'),
      g: hex('#4f6f6c'), // a record sleeve
      G: hex('#3c5654'),
      o: hex('#b0703a'),
      p: hex('#c2b89c'),
      k: hex('#26242c'),
    };
    add('butterfly-chair-sling', {
      f(c, used) {
        c.line(5, 10, 1, 15, D(BLK)); // the back rods
        c.line(9, 10, 13, 15, D(BLK));
        c.line(2, 8, 4, 15, BLK); // the front rods
        c.line(12, 8, 10, 15, BLK);
        c.row(15, 1, 4, BLK);
        c.row(15, 10, 13, BLK);
        art(
          c,
          1,
          1,
          [
            '.l.........l.',
            '.tl.......lt.',
            '.ttl.....ltd.',
            '.tttlllllttd.',
            'ltttttttttttl',
            'ttTTTTTTTTTtd',
            '.tTTTTTTTTtd.',
            '..ttttttttd..',
            '...ddddddd...',
          ],
          pal,
        );
        if (!used) return;
        art(c, 6, 2, ['pgggggk', 'pgoogGk', 'pgooogk', 'pggoGgk', 'pgGgggk', '.GGGGG.'], pal); // a long-player in its sleeve
        art(c, 2, 4, ['.hhh.', 'hcccc', 'ccCcc', 'cccCC', '.CCC.'], pal);
      },
      s(c, used) {
        c.line(3, 4, 11, 15, BLK);
        c.line(12, 7, 3, 15, D(BLK));
        c.row(15, 2, 4, BLK);
        c.row(15, 10, 12, BLK);
        art(
          c,
          1,
          1,
          [
            '.l...........',
            '.tl..........',
            '.ttl.........',
            '..ttl........',
            '..tttl.....l.',
            '...ttl....lt.',
            '...tttllllTt.',
            '....tTTTTTd..',
            '.....dddd....',
          ],
          pal,
        );
        if (!used) return;
        art(c, 5, 3, ['..hh..', '.hccc.', 'hcccCc', 'ccCccC', '.CCCC.'], pal); // the cushion sagging in the dip
        dots(c, pal.g, [9, 4, 10, 4, 9, 5]); // a corner of the sleeve
        dots(c, pal.k, [10, 5]);
      },
    });
  }
  {
    const MU = hex('#a8893c'), // mustard fibreglass
      WIREC = hex('#34323a');
    const pal = { m: MU, l: L(MU), d: D(MU), M: mix(MU, 0.86), D: mix(MU, 0.5), c: hex('#c9bf9a'), k: WIREC, K: mix(WIREC, 0.75) };
    const shellSide = [
      '.ll........',
      '.lmd.......',
      '.lmd.......',
      '.lmmd......',
      '..lmd......',
      '..lmd......',
      '..lmmd.....',
      '..lmmmlllll',
      '...mmmmmmmd',
      '....ddddddd',
    ];
    /** Turn what `fn` draws on a spare canvas by `deg` about px, py, and put it on c moved dx to the right. */
    const turned = (c, w, h, fn, deg, px, py, dx) => {
      const t = kit.canvas(w, h),
        a = (deg * Math.PI) / 180,
        cs = Math.cos(a),
        sn = Math.sin(a);
      fn(t);
      for (let y = -2; y < h + 2; y++)
        for (let x = -8; x < w + 8; x++) {
          const col = t.get(Math.round(px + (x - px) * cs - (y - py) * sn), Math.round(py + (x - px) * sn + (y - py) * cs));
          if (col) c.set(x + dx, y, col);
        }
    };
    add('shell-chair-fibreglass', {
      f(c, used) {
        if (used) {
          /* tipped back: the front feet in the air, the underside of the seat showing */
          c.line(4, 9, 2, 13, WIREC);
          c.line(8, 9, 10, 13, WIREC);
          c.line(5, 10, 3, 16, pal.K);
          c.line(7, 10, 9, 16, pal.K);
          c.row(12, 4, 8, pal.K);
          art(c, 1, 2, ['..lllllll..', '.lmmmmmmmd.', '.lmmMMMmmd.', '.lmMMMMMmd.', 'llmmmmmmmdd', 'lmmmmmmmmmd', '.DDDDDDDDD.', '..DDDDDDD..'], pal);
          return dots(c, pal.c, [2, 3, 10, 6]);
        }
        c.line(5, 11, 3, 16, pal.K); // the back legs
        c.line(7, 11, 9, 16, pal.K);
        c.line(4, 11, 1, 16, WIREC); // the front legs
        c.line(8, 11, 11, 16, WIREC);
        c.line(3, 13, 9, 13, WIREC); // the cross brace
        art(
          c,
          1,
          1,
          [
            '..lllllll..',
            '.lmmmmmmmd.',
            '.lmmmmmmmd.',
            '.lmmmmmmmd.',
            '.lmmmMMmmd.',
            '.lmmMMMMmd.',
            '.lmMMMMMMd.',
            'llmmmmmmmdd',
            'lmmmmmmmmmd',
            '.ddddddddd.',
          ],
          pal,
        );
        dots(c, pal.c, [2, 2, 11, 8]); // chipped edges
      },
      s(c, used) {
        const chair = (t) => {
          t.line(5, 11, 3, 16, WIREC);
          t.line(9, 11, 11, 16, WIREC);
          t.line(5, 12, 10, 15, pal.K);
          t.line(9, 12, 4, 15, pal.K);
          art(t, 1, 1, shellSide, pal);
          t.set(2, 1, pal.c);
        };
        if (used) return turned(c, 13, 18, chair, 15, 3, 16, 3);
        chair(c);
      },
      sus: [16, 18],
    });
  }
  {
    const pal = { w: hex('#dcd7c6'), W: hex('#cbc5b2'), s: hex('#a39d8a'), k: hex('#5a5650') };
    const fondue = {
      r: hex('#a8502e'),
      R: hex('#c06a3c'),
      d: hex('#7a3820'),
      k: hex('#2e2c34'),
      f: C.flameLight,
      F: C.flame,
      b: BR,
      y: hex('#b89a3c'),
      g: hex('#5f8a5a'),
      p: hex('#8fa3ac'),
      P: hex('#6d818a'),
    };
    add('tulip-table-pedestal', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '.wwwwwwwwwwkwww.',
            'wwwwwwwwwwwwkWWs',
            '.sssswWWWsssss..',
            '......wWWs......',
            '.......wWs......',
            '.......wW.......',
            '.......wW.......',
            '.......wW.......',
            '.......wWs......',
            '......wWWs......',
            '....wwWWWWss....',
            '..wwwWWWWWWsss..',
          ].map((r) => r.padEnd(16, '.')),
          pal,
        );
        if (!used) return;
        art(c, 4, -6, ['.y......g.', '..k....k..', '..rRRRRr.k', '..rRrrrrkk', '..drrrrd..', '...k.f.k..', '...kFbFk..'], fondue); // the fondue over its burner
        art(c, 1, 0, ['pppP'], fondue); // plates
        art(c, 12, 0, ['pppP'], fondue);
        dots(c, fondue.p, [5, 1, 6, 1, 10, 1, 11, 1]);
      },
      u: [0, 8, 0],
    });
  }
  {
    const LAM = hex('#9fb4b8'), // pale blue laminate
      APR = hex('#c4bfae'),
      MILK = hex('#d6d2c2');
    const top = (c, x1) => {
      c.rect(1, 1, x1, 2, LAM);
      c.row(1, 1, x1, L(LAM));
      for (let x = 2; x < x1; x += 5) (dots(c, hex('#7f98a2'), [x, 1, x + 1, 2]), dots(c, hex('#b89a9a'), [x + 3, 2])); // boomerangs
      for (let x = 1; x <= x1; x++) c.set(x, 3, x % 2 ? L(CHROME) : D(CHROME)); // the ribbed chrome edge
    };
    const leg = (c, x, dir) => {
      c.rect(x, 4, x + 1, 8, CHROME);
      c.col(x, 4, 8, L(CHROME));
      const lx = dir > 0 ? x + 1 : x;
      c.col(lx, 9, 11, CHROME);
      c.set(lx, 12, hex('#2e2c34'));
    };
    const breakfast = (c, bx, mx) => {
      art(c, bx, -2, ['....c', '.yyc.', 'wyywd', '.wwd.'], { w: MILK, d: D(MILK), y: hex('#b8964a'), c: CHROME });
      art(c, mx, -5, ['c.', 'gG', 'wm', 'wm', 'wm', 'wm'], { c: L(CHROME), g: C.glassLight, G: C.glass, w: MILK, m: D(MILK) });
    };
    add('formica-kitchen-table-chrome', {
      f(c, used) {
        leg(c, 2, -1);
        leg(c, 18, 1);
        c.rect(4, 4, 17, 6, APR);
        c.row(6, 4, 17, D(APR));
        top(c, 20);
        if (!used) {
          c.rect(8, 4, 13, 6, L(APR)); // the cutlery drawer
          c.row(6, 8, 13, D(APR));
          c.col(7, 4, 6, D(APR));
          c.col(14, 4, 6, D(APR));
          return c.row(5, 10, 11, CHROME);
        }
        hollow(c, 8, 4, 13, 4, APR);
        dots(c, L(CHROME), [9, 4, 11, 4, 12, 4]); // knives and forks
        c.rect(7, 5, 14, 8, L(APR)); // pulled out towards us
        c.row(8, 7, 14, D(APR));
        c.col(14, 5, 8, D(APR));
        c.row(6, 10, 11, CHROME);
        c.row(7, 10, 11, D(CHROME));
        breakfast(c, 12, 5);
      },
      u: [0, 7, 0],
      s(c, used) {
        leg(c, 2, -1);
        leg(c, 11, 1);
        c.rect(4, 4, 10, 6, APR);
        c.row(6, 4, 10, D(APR));
        top(c, 13);
        if (!used) return;
        c.rect(14, 4, 17, 6, APR); // the drawer run out
        c.row(4, 14, 17, D(APR));
        c.row(6, 14, 17, D(APR));
        c.col(18, 4, 6, L(APR));
        dots(c, CHROME, [19, 5]);
        dots(c, L(CHROME), [15, 3, 16, 3]);
        breakfast(c, 7, 3);
      },
      sw: 15,
      su: [0, 7, 6],
    });
  }
  {
    const RED = hex('#9a3a34'),
      RUB = hex('#2e2c34'),
      RUBL = hex('#4a4652');
    const pal = { l: L(RED), r: RED, d: D(RED), c: CHROME, C: D(CHROME), h: L(CHROME), k: RUB, K: RUBL, p: hex('#5a5650') };
    add('step-stool-chrome-kitchen', {
      f(c, used) {
        art(
          c,
          1,
          1,
          used
            ? [
                '.llllll.',
                'lrrrrrrd',
                '.CcccccC',
                '.h....c.',
                '.h....c.',
                '.kKkKkK.',
                '.hccccC.',
                'h......c',
                'KkKkKkKk',
                'hccccccC',
                'h......c',
                'p......p',
              ]
            : [
                '.llllll.',
                'lrrrrrrd',
                '.CcccccC',
                '.hkKkKc.',
                '.hccccc.',
                '.hkKkKc.',
                '.hccccc.',
                'h......c',
                'h......c',
                'hccccccC',
                'h......c',
                'p......p',
              ],
          pal,
        );
      },
      s(c, used) {
        c.line(3, 3, 1, 12, CHROME); // the back legs
        c.line(7, 3, 8, 12, L(CHROME));
        c.row(9, 2, 8, D(CHROME));
        art(c, 2, 1, ['llllll', 'rrrrrd', 'cccccC'], pal);
        dots(c, pal.p, [1, 12, 8, 12]);
        if (!used) return art(c, 4, 4, ['kK', 'cc', 'kK', 'cc', 'kK'], pal); // the steps tucked in
        c.line(8, 4, 13, 12, CHROME); // the steps let down
        art(c, 8, 6, ['KkKk', 'cccC'], pal);
        art(c, 10, 9, ['KkKk', 'cccC'], pal);
        c.col(10, 8, 12, D(CHROME));
        dots(c, pal.p, [13, 12, 10, 12]);
      },
      su: [0, 0, 6],
    });
  }
  {
    const TEAK = hex('#8a5e38'),
      TD = D(TEAK),
      LEAF = hex('#4f6b3c'),
      LEAFD = hex('#2e4835'),
      SHADE = hex('#b9ad92');
    const vases = {
      t: hex('#4f7a78'),
      T: hex('#39605e'),
      i: hex('#7fa3a0'),
      o: hex('#b0703a'),
      O: hex('#8a5024'),
      q: hex('#d09a5a'),
      w: hex('#cfc8b4'),
      W: hex('#a59e8a'),
      n: hex('#3f4a66'),
      r: hex('#7a3a3c'),
      y: hex('#a8893c'),
      p: hex('#8a4f36'),
      P: hex('#6a3a28'),
      b: BR,
    };
    const shelf = (c, x0, x1, y) => {
      c.row(y, x0, x1, L(TEAK));
      c.row(y + 1, x0, x1, TD);
    };
    const trail = (c, x, y, flip) => {
      art(c, x, y, ['.lLl', 'LlLL', '.L.l', 'l..L', 'L..l', '...L', '..l.', '..L.', '...l'], { l: LEAF, L: LEAFD }, flip);
    };
    add('room-divider-teak-shelving', {
      f(c, used) {
        if (used)
          for (let y = 1; y <= 21; y++)
            for (let x = 3; x <= 28; x += 2) if (((x - 21) / 13) ** 2 + ((y - 9) / 10) ** 2 <= 1) c.set(x, y, (y + x) % 5 ? C.glow : D(C.glow)); // light through the slats
        for (const x of [1, 15, 29]) {
          c.rect(x, 1, x + 1, 32, TEAK);
          c.col(x, 1, 32, L(TEAK));
        }
        shelf(c, 3, 14, 7);
        shelf(c, 3, 14, 15);
        shelf(c, 17, 28, 5);
        shelf(c, 17, 28, 12);
        shelf(c, 17, 28, 20);
        shelf(c, 17, 28, 27);
        face(c, 3, 22, 14, 29, TEAK); // the little cupboard with its sliding doors
        c.col(9, 23, 28, TD);
        c.col(8, 23, 28, L(TEAK));
        dots(c, mix(TEAK, 0.45), [6, 25, 6, 26, 11, 25, 11, 26]);
        art(c, 5, 2, ['.i.', '.t.', 'itT', 'itT', '.tT'], vases); // a tall vase
        art(c, 10, 5, ['rrrw', 'nnnw'], vases); // two books lying
        art(c, 5, 12, ['w...w', 'wwwwW', '.wWW.'], vases); // a bowl
        art(c, 11, 11, ['.y.', 'yyy', 'yyy', '.y.'], vases);
        art(c, 10, 18, ['.q.', 'qoO', 'qoO', '.oO'], vases); // an orange pot on the cupboard
        art(c, 18, 15, ['n.y..', 'nry.w', 'nrynw', 'nrynw', 'nrynw'], vases); // books
        art(c, 21, 23, ['.ww.', 'wwWW', 'wwWW', '.wW.'], vases); // a ginger jar
        art(c, 23, 2, ['pppP', 'pppP', '.pP.'], vases); // the plant
        art(c, 22, -1 + 1, ['.lLlL.', 'LlLlLl'], { l: LEAF, L: LEAFD });
        trail(c, 25, 2);
        trail(c, 20, 3, true);
        art(c, 19, 7, used ? ['.ggg.', 'gGGGg', '..b..', '..b..', '.bbb.'] : ['.sss.', 'sssSS', '..b..', '..b..', '.bbb.'], {
          s: SHADE,
          S: D(SHADE),
          g: C.glow,
          G: C.white,
          b: BR,
        }); // the lamp
      },
      s(c, used) {
        for (const x of [1, 4, 7]) {
          c.rect(x, 1, x + 1, 32, TEAK);
          c.col(x, 1, 32, L(TEAK));
        }
        for (const y of [5, 7, 12, 15, 20, 27]) {
          dots(c, L(TEAK), [3, y, 6, y]); // the shelf edges between the slats
          dots(c, TD, [3, y + 1, 6, y + 1]);
        }
        face(c, 1, 22, 8, 29, TEAK);
        if (used)
          for (let y = 2; y <= 16; y++) {
            const g = Math.abs(y - 9) < 4 ? C.glow : D(C.glow);
            if (!c.get(3, y) || y % 4) c.set(3, y, g);
            c.set(6, y, g);
            if (Math.abs(y - 9) < 4) dots(c, mix(TEAK, 1.4), [4, y, 7, y]);
          }
        art(c, 5, 2, ['lLl.', 'LlLl', '.L.l', '..lL', '...l', '...L'], { l: LEAF, L: LEAFD });
      },
      sw: 10,
    });
  }
  {
    const WIREC = hex('#3a3840'),
      PINE = hex('#b8935e'),
      WINE = hex('#7a3a3c'),
      NAVY = hex('#3f4a66'),
      MUST = hex('#a8893c'),
      TEAL = hex('#4f7a78'),
      CREAM = hex('#c2b89c');
    const shelf = (c, y, x0 = 1, x1 = 18) => {
      c.row(y, x0, x1, L(PINE));
      c.row(y + 1, x0, x1, D(PINE));
    };
    /** Book spines standing on yb from x: [height, colour] each. */
    const spines = (c, x, yb, list) =>
      list.forEach(([h, col], i) => {
        c.col(x + i, yb - h + 1, yb, col);
        c.set(x + i, yb - h + 1, L(col));
      });
    const owl = { b: hex('#7a5a3a'), B: hex('#5a4028'), e: hex('#d8cfa8'), c: hex('#b89a6a'), k: hex('#2a2630') };
    add('string-shelving-wall', {
      f(c, used) {
        c.col(2, 1, 24, WIREC);
        c.col(17, 1, 24, WIREC);
        shelf(c, 7);
        shelf(c, 21);
        spines(c, 4, 6, [
          [4, WINE],
          [5, NAVY],
          [4, MUST],
          [3, TEAL],
          [5, CREAM],
          [4, WINE],
        ]);
        art(c, 12, 3, ['b.b', 'ebe', 'bcB', 'bcB'], owl); // the ceramic owl
        art(c, 4, 19, ['nnnnnw', 'rrrrrw'], { n: TEAL, r: MUST, w: CREAM }); // two lying flat
        if (!used) {
          shelf(c, 14);
          spines(c, 9, 13, [
            [4, TEAL],
            [4, CREAM],
            [5, WINE],
            [3, MUST],
            [4, NAVY],
          ]);
          c.line(14, 13, 15, 10, MUST); // one leaning
          return art(c, 4, 11, ['.i.', 'tTT', '.tT'], { i: hex('#7fa3a0'), t: TEAL, T: D(TEAL) });
        }
        c.line(1, 14, 18, 19, L(PINE)); // one bracket has let go
        c.line(1, 15, 18, 20, D(PINE));
        c.line(9, 12, 11, 16, TEAL); // the books sliding down it
        c.line(10, 12, 12, 16, CREAM);
        c.line(12, 12, 14, 17, WINE);
        c.line(13, 13, 15, 17, WINE);
        c.line(15, 14, 16, 18, NAVY);
        art(c, 12, 22, ['.mm', 'mmw', 'm..'], { m: MUST, w: CREAM }); // and one gone over the edge
        art(c, 5, 13, ['tT', 'i.'], { i: hex('#7fa3a0'), t: TEAL, T: D(TEAL) }); // the little vase on its side
      },
      s(c, used) {
        for (const y of used ? [7, 21] : [7, 14, 21]) {
          c.rect(1, y, 7, y + 1, PINE);
          c.row(y, 1, 7, L(PINE));
        }
        c.rect(2, 3, 5, 6, WINE); // books, end on
        c.col(5, 3, 6, CREAM);
        art(c, 2, 19, ['nnnn', 'rrrr'], { n: TEAL, r: MUST });
        if (!used) {
          c.rect(2, 10, 5, 13, TEAL);
          c.col(5, 10, 13, CREAM);
        } else {
          c.rect(1, 17, 7, 18, PINE); // the shelf hanging by one bracket
          c.row(17, 1, 7, L(PINE));
          art(c, 2, 13, ['.ww.', 'nnnw', '.rrr', 'rrrw'], { n: NAVY, r: WINE, w: CREAM });
        }
        c.col(1, 1, 24, WIREC); // the wire ladder
        c.col(7, 1, 24, WIREC);
        for (const y of [2, 9, 16, 23]) c.row(y, 1, 7, WIREC);
      },
      sw: 9,
    });
  }
};
