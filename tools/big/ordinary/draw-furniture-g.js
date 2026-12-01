/* Ordinary: furniture, part g — the dressing table and a run of chairs between the wars, then the wall bed, the
 * box pew, the playpen and two things to put your feet on. Carcases are shapes; chairs, cloth and what is left
 * lying about are pixel art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, drawer, legs, cabSide, hollow, doorOut, opened } = H;
  const OAK = hex('#5a412a'),
    OAKD = hex('#3f2c1e'),
    WAL = hex('#6e4a30'),
    TEAK = hex('#8a5e38'),
    BEECH = hex('#4a3226'), // dark-stained bentwood
    ELM = hex('#8a6a42'),
    PALE = hex('#b89a6a'), // pale slats
    CANE = hex('#b89f6a'),
    BR = C.brass,
    IRON = C.iron,
    CHROME = P.CHROME,
    LINEN = hex('#c9c4b2'),
    MIR = hex('#5f7a84'),
    MIRL = hex('#9db4b6');
  /** A looking-glass in a frame; lit: it catches the light. */
  const mirror = (c, x0, y0, x1, y1, frame, lit) => {
    c.rect(x0, y0, x1, y1, frame);
    c.row(y0, x0, x1, L(frame));
    c.col(x1, y0, y1, D(frame));
    c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, lit ? MIRL : MIR);
    if (lit) c.rect(x0 + 1, y1 - 2, x1 - 1, y1 - 1, blend(MIRL, C.flesh, 0.4));
    for (let i = 0; i < Math.min(3, x1 - x0 - 1); i++) c.set(x0 + 1 + i, y0 + 3 - i > y0 ? y0 + 3 - i : y0 + 1, lit ? C.white : MIRL);
  };
  /** Tartan over every pixel of colour `base` in the box. */
  const tartan = (c, x0, y0, x1, y1, base, a, b, line) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (c.get(x, y) === base) {
          const vx = (x + 400) % 4 === 0,
            vy = (y + 400) % 3 === 0;
          c.set(x, y, vx && vy ? line : vx || vy ? b : a);
        }
  };

  /* ---------- the dressing table ---------- */
  {
    const CHINTZ = hex('#b98f8c'),
      ROSE = hex('#8f5560'),
      LEAF = hex('#66785a'),
      GILT = hex('#a48a4e'),
      TOP = hex('#a9bcb4');
    /** Gathered chintz from x0 to x1: folds, a gathering tape at the top, sprigs, a frill at the hem. */
    const skirt = (c, x0, x1, y0, y1, k = 0) => {
      for (let x = x0; x <= x1; x++) {
        const t = (x - x0 + k) % 4;
        c.col(x, y0, y1, t === 0 ? L(CHINTZ) : t === 3 ? D(CHINTZ) : CHINTZ);
      }
      for (let y = y0 + 2, j = 0; y < y1; y += 2, j++)
        for (let x = x0 + 1 + (((j % 2) * 2 + k) % 4); x <= x1; x += 4) {
          c.set(x, y, ROSE);
          if (x + 1 <= x1) c.set(x + 1, y + 1, LEAF);
        }
      c.row(y0, x0, x1, L(CHINTZ));
      for (let x = x0; x <= x1; x++) c.set(x, y1, (x - x0) % 2 ? D(CHINTZ) : mix(CHINTZ, 1.12));
    };
    const bottlePal = {
      a: hex('#a8763a'),
      A: hex('#c89a52'),
      b: hex('#5a7890'),
      B: hex('#86a2b0'),
      g: GILT,
      w: hex('#d8cfc0'),
      p: hex('#c9a3a0'),
      r: hex('#9a3434'),
    };
    add('kidney-dressing-table-skirted', {
      f(c, used) {
        mirror(c, 1, 3, 5, 10, GILT);
        mirror(c, 14, 3, 18, 10, GILT);
        mirror(c, 6, 1, 13, 10, GILT);
        c.clear(6, 1);
        c.clear(13, 1);
        dots(c, L(GILT), [7, 1, 12, 1]);
        c.row(11, 1, 18, TOP); // the glass top
        dots(c, C.white, [3, 11, 4, 11, 12, 11]);
        art(c, 2, 8, ['.g.', 'AAa', 'Aaa'], bottlePal); // scent bottles
        art(c, 15, 8, ['.g', 'Bb', 'Bb'], bottlePal);
        if (!used) {
          art(c, 8, 9, ['g.p', 'Bbp'], bottlePal); // an atomiser with its bulb
          art(c, 12, 9, ['w', 'w'], bottlePal);
          return skirt(c, 1, 18, 12, 20);
        }
        art(c, 7, 9, ['.ww.', 'wwwp'], bottlePal); // the powder puff
        art(c, 12, 10, ['rgg'], bottlePal); // a lipstick left open
        c.set(11, 9, GILT);
        face(c, 5, 12, 14, 20, WAL); // the drawers under the skirt
        drawer(c, 5, 13, 8, 15, WAL, GILT);
        drawer(c, 5, 17, 8, 19, WAL, GILT);
        drawer(c, 11, 13, 14, 15, WAL, GILT);
        drawer(c, 11, 17, 14, 19, WAL, GILT);
        hollow(c, 9, 13, 10, 20, WAL);
        skirt(c, 1, 4, 12, 20);
        skirt(c, 15, 18, 12, 20, 1);
        c.row(12, 1, 18, L(CHINTZ));
        dots(c, GILT, [4, 15, 15, 15]); // tie-backs
        dots(c, D(CHINTZ), [4, 16, 15, 16, 4, 14, 15, 14]);
      },
      s(c, used) {
        c.rect(1, 1, 2, 10, GILT); // the middle glass, edge on
        c.col(1, 1, 10, L(GILT));
        c.set(2, 1, null);
        mirror(c, 3, 3, 8, 10, GILT, used); // the near wing
        c.clear(8, 3);
        c.set(8, 4, L(GILT));
        c.row(11, 1, 11, TOP);
        dots(c, C.white, [5, 11, 6, 11]);
        art(c, 9, 8, ['.g', 'Aa', 'Aa'], bottlePal);
        if (!used) return skirt(c, 1, 11, 12, 20, 2);
        face(c, 3, 12, 9, 20, WAL);
        panel(c, 4, 14, 8, 19, WAL);
        skirt(c, 1, 2, 12, 20);
        skirt(c, 10, 11, 12, 20, 1);
        c.row(12, 1, 11, L(CHINTZ));
        art(c, 5, 10, ['wwp'], bottlePal);
      },
      sw: 13,
    });
  }

  /* ---------- chairs ---------- */
  {
    const GOLD = hex('#b3a06a'); // chalky gold paint
    const pal = {
      r: mix(GOLD, 1.16),
      g: GOLD,
      w: mix(GOLD, 0.9),
      i: mix(GOLD, 0.78),
      j: mix(GOLD, 0.66),
      d: mix(GOLD, 0.6),
      f: hex('#c4bca0'),
      F: hex('#a39a80'),
      p: hex('#9a5a5c'),
      n: hex('#66785a'),
      y: hex('#8a7a4a'),
      c: hex('#3a3640'),
      C: hex('#5c5660'),
      e: hex('#b8a84a'),
    };
    const lower = ['ggFFFFFFFgg', 'gwgwgwgwgwg', 'wgwgwgwgwgw', '.wgwgwgwgw.', '.gw.....wg.', '.g.......d.', '.g.......d.', '.gy.....yd.'];
    add('lloyd-loom-chair', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '...rrrrr...',
            '..rijijir..',
            '.rijijijig.',
            '.rjijijijg.',
            '.rijijijig.',
            'rrjijijijgg',
            used ? 'rgijcjcjigw' : 'rgijijijigw',
            used ? 'rgcCcccccgw' : 'rgfffffffgw',
            used ? 'rgCcccCCCgw' : 'rgfpfnfpFgw',
            ...lower,
          ],
          pal,
        );
        if (used) dots(c, pal.e, [5, 8]); // one eye half open
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            '..rrr......',
            '.rgwgr.....',
            '.gwgwgr....',
            'rwgwgwgr...',
            used ? 'rgwgwgwgc.c' : 'rgwgwgwgr..',
            used ? 'rwgwgwgwccc' : 'rwgwgwgwgrr',
            used ? 'rgwgwgwgcCc' : 'rgwgwgwgwgw',
            'rwgwgwgwgwg',
            'rgwgwgwgwFF',
            'gwgwgwgwgwg',
            'wgwgwgwgwgw',
            '.wgwgwgwgw.',
            '.gw.....wg.',
            '.g.......d.',
            '.g.......d.',
            '.gy.....yd.',
            '...........',
          ],
          pal,
        );
        if (used) dots(c, pal.e, [10, 6]);
      },
    });
  }
  {
    const RED = hex('#7a3434'),
      GRN = hex('#3a5244'),
      YEL = hex('#a8904e'),
      RUG = hex('#7a3435');
    const pal = { t: TEAK, T: D(TEAK), l: L(TEAK), c: CANE, C: mix(CANE, 0.8), b: BR, R: RED, G: GRN, y: YEL, B: hex('#5a2a30'), p: LINEN };
    add('steamer-chair-deck', {
      f(c, used) {
        if (used) {
          c.poly(
            [
              [3, 0],
              [6, -2],
              [8, 0],
              [11, 3],
              [14, 5],
              [17, 3],
              [20, 5],
              [22, 3],
              [24, 4],
              [24, 7],
              [7, 7],
              [5, 5],
            ],
            RUG,
          ); // somebody asleep under the rug
          tartan(c, 0, -3, 25, 8, RUG, RED, GRN, YEL);
          dots(c, mix(RED, 1.25), [6, -2, 7, -1, 17, 3, 22, 3]);
        }
        art(
          c,
          1,
          1,
          [
            '.ll.....................',
            '.tcl....................',
            '..tCl...................',
            '..btcl..................',
            '...tCl..................',
            '....tcl.................',
            '....btCl................',
            '.....tcCcCcCcCcCcCcCcCcl',
            '....ttttttttttttttttttt.',
            '...Tt.......t.........t.',
            '..T..t......t.........t.',
            '.T....t.....t.........t.',
            'T......t....T.........T.',
            'T.......T...T.........T.',
          ].map((r, j) => (used && j < 8 ? r.slice(0, 8).replace(/[cC]/g, (m, i) => (i > 3 + j * 0.6 ? '.' : m)) + '.'.repeat(16) : r)),
          pal,
        );
        c.row(5, 5, 14, L(TEAK)); // the near arm
        c.row(6, 5, 14, TEAK);
        c.col(13, 7, 8, TEAK);
        c.set(14, 6, D(TEAK));
        c.set(13, 7, BR);
        if (!used) return art(c, 17, 6, ['RGRRGR', 'yGyyGy', 'RGRRGR'], pal); // the rug folded on the footrest
        art(c, 8, 3, ['.B.', 'BpB'], pal); // a book face down on the arm
      },
      u: [0, 3, 0],
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            '..llllllll..',
            '..tcCcCcCt..',
            '..tCcCcCct..',
            '..tcCcCcCt..',
            '..tCcCcCct..',
            'lltcCcCcCtll',
            'tTtCcCcCcttT',
            'tTcCcCcCcCtT',
            'tTCcCcCcCctT',
            'tllllllllllT',
            'tT........tT',
            't.........t.',
            't.........t.',
            'T.........T.',
          ],
          pal,
        );
        if (!used) return art(c, 4, 8, ['RGRRGR', 'yGyyGy'], pal);
        c.rect(5, 1, 8, 3, RUG); // the sleeper's head under the rug
        c.rect(4, 4, 9, 5, RUG);
        c.rect(3, 6, 10, 9, RUG);
        c.set(5, 1, null);
        c.set(8, 1, null);
        dots(c, RUG, [4, 0, 5, 0]);
        c.clear(4, 0);
        c.clear(5, 0);
        tartan(c, 2, 0, 11, 10, RUG, RED, GRN, YEL);
        dots(c, mix(RED, 1.25), [6, 1, 5, 6, 8, 6]); // knees
      },
      sw: 14,
    });
  }
  {
    const CAN = hex('#6b4e36'),
      RUST = hex('#84563a');
    /** The chair from the front, its top at oy. */
    const front = (c, oy) => {
      c.col(3, oy + 12, oy + 17, D(CHROME)); // the back legs
      c.col(8, oy + 12, oy + 17, D(CHROME));
      c.col(1, oy + 1, oy + 18, CHROME);
      c.col(10, oy + 1, oy + 18, CHROME);
      dots(c, L(CHROME), [1, oy + 1, 1, oy + 7, 1, oy + 13, 10, oy + 7]);
      dots(c, RUST, [1, oy + 15, 10, oy + 9, 10, oy + 16, 3, oy + 14]);
      c.rect(2, oy + 1, 9, oy + 5, CAN); // the canvas back
      c.row(oy + 1, 2, 9, L(CAN));
      c.row(oy + 5, 2, 9, D(CAN));
      dots(c, D(CAN), [2, oy + 2, 2, oy + 4, 9, oy + 2, 9, oy + 4]); // its lacing
      c.rect(1, oy + 10, 10, oy + 11, CAN); // the seat
      c.row(oy + 10, 1, 10, L(CAN));
      c.row(oy + 11, 2, 9, D(CAN));
      dots(c, CHROME, [1, oy + 11, 10, oy + 11]);
    };
    const side = (c, oy) => {
      c.line(3, oy + 11, 1, oy + 18, D(CHROME)); // the back leg running back to the floor
      c.col(2, oy + 1, oy + 10, CHROME);
      c.set(2, oy + 1, L(CHROME));
      c.col(3, oy + 1, oy + 5, CAN);
      c.set(3, oy + 1, L(CAN));
      c.row(oy + 10, 2, 9, CAN);
      c.row(oy + 10, 3, 8, L(CAN));
      c.row(oy + 11, 2, 9, CHROME);
      c.col(9, oy + 11, oy + 18, CHROME);
      c.set(10, oy + 18, CHROME);
      dots(c, RUST, [9, oy + 15, 2, oy + 7, 2, oy + 15]);
    };
    add('tubular-steel-chair-canvas', {
      f(c, used) {
        if (used) front(c, 6);
        front(c, 0);
      },
      us: [12, 26],
      s(c, used) {
        if (used) side(c, 6);
        side(c, 0);
      },
      sw: 12,
      sus: [12, 26],
    });
  }
  {
    const WOOD = hex('#a07a4c'),
      BLK = hex('#35333c'); // faded black canvas
    add('directors-chair-canvas', {
      f(c, used) {
        if (used) {
          /* folded flat: the two sides brought together, the canvas hanging between them */
          c.col(2, 1, 10, L(WOOD));
          c.col(6, 1, 10, WOOD);
          art(c, 3, 2, ['BbB', 'BbB', 'BbB', 'bBb', '.b.'], { B: BLK, b: mix(BLK, 0.75) });
          art(c, 3, 10, ['BbB', 'BbB', 'bBb', '.b.'], { B: BLK, b: mix(BLK, 0.75) });
          dots(c, L(WOOD), [1, 8, 7, 8]); // the arms
          c.line(2, 11, 5, 17, WOOD);
          c.line(6, 11, 3, 17, D(WOOD));
          dots(c, BR, [4, 14]);
          c.row(17, 2, 3, WOOD);
          c.row(17, 5, 6, D(WOOD));
          return;
        }
        c.line(1, 10, 11, 17, D(WOOD)); // the crossed legs
        c.line(11, 10, 1, 17, WOOD);
        dots(c, BR, [6, 13, 6, 14]);
        c.col(1, 1, 10, L(WOOD));
        c.col(11, 1, 10, WOOD);
        c.rect(2, 2, 10, 5, BLK); // the back
        c.row(2, 2, 10, L(BLK));
        c.rect(4, 3, 8, 4, mix(BLK, 1.4)); // the blank name panel
        dots(c, mix(BLK, 0.75), [3, 5, 6, 5, 9, 5]);
        dots(c, L(WOOD), [0, 8, 2, 8, 10, 8, 12, 8]); // the ends of the arms
        c.row(10, 2, 10, BLK); // the sling seat
        c.row(11, 3, 9, mix(BLK, 0.75));
        c.row(10, 3, 9, L(BLK));
        c.row(17, 1, 2, WOOD);
        c.row(17, 10, 11, WOOD);
      },
      w: 13,
      us: [9, 19],
      s(c, used) {
        if (used) {
          c.col(2, 1, 17, L(WOOD));
          c.col(4, 3, 17, D(WOOD));
          c.col(3, 2, 5, BLK);
          c.col(3, 10, 12, mix(BLK, 0.75));
          dots(c, WOOD, [3, 8, 3, 17, 3, 14]);
          dots(c, BR, [3, 13]);
          return;
        }
        c.line(2, 10, 8, 17, D(WOOD));
        c.line(8, 10, 2, 17, WOOD);
        dots(c, BR, [5, 13, 5, 14]);
        c.col(2, 1, 10, L(WOOD)); // the back post
        c.col(3, 2, 5, BLK);
        c.col(8, 8, 10, WOOD);
        c.row(8, 2, 9, L(WOOD)); // the arm
        c.row(10, 3, 7, BLK);
        c.row(17, 1, 9, WOOD);
        c.set(1, 17, L(WOOD));
      },
      sw: 11,
      sus: [7, 19],
    });
  }
  {
    const pal = {
      l: L(BEECH),
      b: BEECH,
      d: D(BEECH),
      c: CANE,
      C: mix(CANE, 0.8),
      k: hex('#2a2026'),
      m: hex('#b9b4a8'),
      M: hex('#8f8a84'),
      i: IRON,
      I: C.ironDark,
    };
    const table = (c, x0, x1, yt, yb) => {
      const m = (x0 + x1) >> 1;
      c.row(yt, x0, x1, pal.m);
      c.row(yt + 1, x0, x1, pal.M);
      dots(c, C.white, [x0 + 1, yt, x0 + 2, yt]);
      dots(c, pal.M, [x0 + 4, yt, x1 - 1, yt]);
      c.col(m, yt + 2, yb - 2, IRON);
      c.row(yb - 1, m - 1, m + 1, IRON);
      c.row(yb, m - 3, m + 3, C.ironDark);
      c.set(m - 3, yb, IRON);
    };
    add('bentwood-cafe-chair', {
      f(c, used) {
        if (used) {
          /* tipped on its front legs, the top of its back on the edge of a café table */
          table(c, 16, 24, 6, 19);
          c.line(5, 19, 12, 14, pal.b); // the front leg
          c.line(9, 9, 1, 13, pal.d); // the back leg, in the air
          c.line(8, 17, 5, 11, pal.d); // the stretcher ring
          c.line(9, 9, 16, 4, pal.b); // the back
          c.line(10, 10, 17, 5, pal.l);
          c.line(13, 14, 10, 9, pal.c); // the seat
          c.line(12, 14, 9, 9, pal.b);
          c.set(5, 19, pal.l);
          return;
        }
        art(
          c,
          1,
          1,
          [
            '..lbbbd..',
            '.l.....d.',
            'l..lbd..d',
            'l.l...d.d',
            'l.b...d.d',
            'l.b...d.d',
            'l.b...d.d',
            'l.b...d.d',
            'l.b...d.d',
            'lcCcCcCcd',
            'lCckkCcCd',
            '.bbbbbbb.',
            '.l.....d.',
            '.l.....d.',
            '.lbbbbbd.',
            '.l.....d.',
            'l.......d',
            'l.......d',
            'l.......d',
          ],
          pal,
        );
      },
      us: [26, 21],
      s(c, used) {
        if (used) {
          table(c, 1, 14, 5, 19);
          art(
            c,
            3,
            4,
            [
              '..lbbbd..',
              '.l.....d.',
              'l..lbd..d',
              'l.b...d.d',
              'l.b...d.d',
              'lbbbbbbbd',
              'lCcCcCcCd',
              '.cCckcCc.',
              '.l.....d.',
              '.l.....d.',
              'l.......d',
              '.........',
              '.........',
              '..b...d..',
              '..b...d..',
            ],
            pal,
          );
          return;
        }
        art(
          c,
          1,
          1,
          [
            '.lb......',
            '.lb......',
            '.lbd.....',
            '.lbd.....',
            '.lbd.....',
            '.lbd.....',
            '.lbd.....',
            '..lbd....',
            '..lbd....',
            '..cCcCcCc',
            '..bbbbbbd',
            '..lb...ld',
            '..lb...ld',
            '..lb...ld',
            '..lbbbbbd',
            '.lb....ld',
            '.lb....ld',
            'lb......l',
            'lb......l',
          ],
          pal,
        );
      },
      sus: [16, 21],
    });
  }
  {
    const pal = {
      l: L(ELM),
      e: ELM,
      d: D(ELM),
      a: mix(ELM, 0.86),
      s: mix(ELM, 0.92),
      E: mix(ELM, 1.34),
      t: hex('#4a4a40'),
      T: hex('#5e5e50'),
      u: hex('#35352e'),
      n: hex('#2a2a26'),
      R: hex('#7a4a40'),
      G: hex('#8a8474'),
      y: hex('#b5a884'),
    };
    add('windsor-chair-wheelback', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '..leeeeed..',
            '.le.aaa.ed.',
            'l.s.aaa.s.d',
            'l.s.aaa.s.d',
            'l.s.aaa.s.d',
            'l.sa.a.as.d',
            'l.s.aaa.s.d',
            'l.s.aaa.s.d',
            'l.s.aaa.s.d',
            'l.s.aaa.s.d',
            'lEEEEEEEEEd',
            'eeEEeeeEEed',
            '.ddddddddd.',
            '.l.......d.',
            '.l.......d.',
            '.l.......d.',
            'leeeeeeeeed',
            'l.........d',
            'l.........d',
            'l.........d',
          ],
          pal,
        );
        if (!used) return;
        art(
          c,
          0,
          0,
          [
            '....TnnnT....',
            '..TTTnunTTt..',
            '.TtttuuuttTt.',
            '.TtttttttttT.',
            'TtttttuttttTt',
            'TtuttttttuttT',
            'TtuttttttuttT',
            'TtuttttttuttT',
            'TtuttttttuttT',
            'Ttu.ttttt.utT',
            'Ttu.......utt',
            'tt.........tt',
            'tt.........tt',
            'uu.........uu',
          ],
          pal,
        ); // a coat over the back
        art(c, 2, 11, ['RGRGRGRGR', 'GRGRGRGRG', 'RGRGRGRGR', '.y.y.y.y.'], pal); // the dog's blanket
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            '.lee.......',
            'le.ed......',
            'l.a.d......',
            'l.a.d......',
            'l.a.d......',
            'la.ad......',
            'l.a.d......',
            'l.a.d......',
            '.l.a.d.....',
            '.l.a.d.....',
            '.lEEEEEEEEd',
            '.eeEEEEeeed',
            '..dddddddd.',
            '..l......d.',
            '..l......d.',
            '.l.......d.',
            '.leeeeeeeed',
            '.l........d',
            'l.........d',
            'l.........d',
          ],
          pal,
        );
        if (!used) return;
        art(
          c,
          0,
          0,
          [
            '..TnnT..',
            '.TTtutt.',
            'Tttttut.',
            'Tttuttt.',
            'Ttttutt.',
            'Tttuttt.',
            'Ttttutt.',
            'Tttutttu',
            'Ttttuttu',
            'Tttuttt.',
            '.tttutt.',
            '.tt..tu.',
            '.tt.....',
            '.uu.....',
          ],
          pal,
        );
        art(c, 5, 11, ['RGRGRGR', 'GRGRGRG', '.y.y.y.'], pal);
      },
    });
  }
};
