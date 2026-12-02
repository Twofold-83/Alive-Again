/* Ordinary: furniture, part k — a last run of tables, a desk and a plan chest: the cottage's three-legged cricket
 * table, a pine kneehole desk, a chrome smoker's stand, a gilt console table on its eagle, an oak plan chest and a
 * Victorian games table. Carcases are shapes; the eagle, the turned work and whatever is left lying on top are
 * pixel art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix } = kit;
  const { P, D, L, art, dots, board, drawer, cabSide, hollow, flame } = H;
  const BR = C.brass,
    PAPER = C.paper,
    WHITE = hex('#d9d4c2');
  /** A drawer pulled out towards us: its dark inside in the rows y0..y0+d-1, its front dropped by d below. */
  const pulled = (c, x0, y0, x1, y1, col, d = 1, knob = BR) => {
    hollow(c, x0, y0, x1, y0 + d - 1, col);
    c.rect(x0 - 1, y0 + d, x1 + 1, y1 + d, mix(col, 1.15));
    c.row(y0 + d, x0 - 1, x1 + 1, L(mix(col, 1.15)));
    c.row(y1 + d, x0 - 1, x1 + 1, D(col));
    c.row(y1 + d + 1, x0, x1, mix(col, 0.3));
    const y = (y0 + y1 + 2 * d + 1) >> 1;
    if (x1 - x0 > 11) (c.set(x0 + 3, y, knob), c.set(x1 - 3, y, knob));
    else c.set((x0 + x1) >> 1, y, knob);
  };

  /* ---------- the cottage ---------- */
  {
    const ELM = hex('#b89e74'), // scrubbed pale
      LEG = hex('#7d6446');
    add('cricket-table-three-legged', {
      f(c, used) {
        c.col(6, 4, 10, D(LEG)); // the third leg, behind
        c.line(3, 4, 1, 11, LEG);
        c.line(9, 4, 11, 11, D(LEG));
        dots(c, L(LEG), [3, 4, 2, 6]);
        c.row(8, 3, 9, LEG); // the low shelf
        dots(c, L(LEG), [3, 8, 4, 8, 5, 8]);
        c.row(1, 2, 10, L(ELM)); // the thick round top
        c.row(2, 1, 11, ELM);
        c.row(3, 2, 10, D(ELM));
        dots(c, D(ELM), [11, 2, 7, 2]);
        dots(c, L(ELM), [1, 2, 2, 2]);
        if (!used) return;
        art(c, 1, -4, ['.cC.', '.cc.', 'cCcn', 'bBbn', 'bBb.'], {
          c: hex('#b9ad92'),
          C: hex('#d0c6aa'),
          b: hex('#7a5236'),
          B: hex('#96684a'),
          n: hex('#5e3e2a'),
        }); // a jug
        art(c, 6, -4, ['...w.', '...s.', '.lLl.', 'lLlLd', 'ldldd'], {
          l: hex('#a8743c'),
          L: hex('#c89858'),
          d: hex('#7a5028'),
          w: P.BEECH,
          s: C.steel,
        }); // a loaf with the knife stood in it
        art(c, 4, 5, ['l..l.', 'e..e.', 'le.le'], { l: P.LEATHER, e: P.LEATHERD }); // boots on the shelf
      },
      u: [0, 6, 0],
    });
  }

  /* ---------- the study ---------- */
  {
    const PINE = hex('#b48d58'), // stripped pine
      KNOB = hex('#6a4c30'),
      LEATHER = hex('#3f5a44'),
      GLASS = hex('#4f8a66'),
      GLASSL = hex('#7fb88c');
    /* a banker's lamp, lit: bx is the left of its 8-wide shade, its base stands on row 0 */
    const lamp = (c, bx) =>
      art(c, bx, -5, ['.gGGGGg.', 'gGGGGGGd', '.yyYYyy.', '....b...', '....b...', '..bbBb..'], {
        g: GLASS,
        G: GLASSL,
        d: D(GLASS),
        y: C.glow,
        Y: hex('#eee6a8'),
        b: BR,
        B: L(BR),
      });
    add('kneehole-desk-pine', {
      f(c, used) {
        for (const x of [2, 15]) {
          drawer(c, x, 3, x + 6, 5, PINE, KNOB);
          drawer(c, x, 6, x + 6, 8, PINE, KNOB);
          drawer(c, x, 9, x + 6, 12, PINE, KNOB);
          board(c, x, 13, x + 6, 14, D(PINE));
          c.col(x, 3, 12, L(PINE));
        }
        drawer(c, 9, 3, 14, 5, PINE, KNOB); // the shallow one over the knees
        dots(c, D(PINE), [5, 10, 18, 7, 12, 4]); // knots
        board(c, 1, 1, 22, 2, PINE);
        c.row(1, 6, 17, LEATHER); // the leather inset, cracked
        dots(c, L(LEATHER), [9, 1, 14, 1]);
        dots(c, hex('#2a2a3a'), [4, 1, 5, 2, 19, 1]); // ink
        if (!used) return;
        lamp(c, 2);
        dots(c, C.glow, [3, 1, 5, 1, 8, 1]); // its light on the top
        c.row(0, 12, 17, WHITE); // papers out
        c.rect(15, 0, 19, 0, PAPER);
        c.rect(16, 1, 20, 3, PAPER); // one hanging over the edge
        c.row(2, 17, 19, C.slate);
        dots(c, WHITE, [16, 1, 17, 1]);
        dots(c, hex('#2a2a3a'), [13, 0]);
        pulled(c, 3, 6, 7, 8, PINE, 2, KNOB);
        dots(c, PAPER, [4, 7, 5, 7, 6, 6]);
        pulled(c, 10, 3, 13, 5, PINE, 1, KNOB);
        dots(c, WHITE, [11, 3]);
      },
      u: [0, 7, 0],
      s(c, used) {
        cabSide(c, 2, 3, 12, 12, PINE);
        board(c, 2, 13, 12, 14, D(PINE));
        board(c, 1, 1, 13, 2, PINE);
        c.row(1, 3, 11, LEATHER);
        dots(c, D(PINE), [5, 8]);
        if (!used) return dots(c, KNOB, [13, 4, 13, 7, 13, 10]);
        art(c, 5, -5, ['.gGg.', 'gGGGd', '.yYy.', '..b..', '..b..', '.bBb.'], {
          g: GLASS,
          G: GLASSL,
          d: D(GLASS),
          y: C.glow,
          Y: hex('#eee6a8'),
          b: BR,
          B: L(BR),
        });
        c.row(0, 9, 12, WHITE);
        c.rect(13, 7, 16, 9, mix(PINE, 1.1)); // a drawer run out
        c.row(7, 13, 16, L(PINE));
        c.row(9, 13, 16, D(PINE));
        c.col(17, 6, 10, PINE);
        c.set(17, 6, L(PINE));
        dots(c, KNOB, [18, 8]);
        dots(c, PAPER, [14, 6, 15, 6]);
        dots(c, KNOB, [13, 4, 13, 11]);
      },
      sw: 15,
      su: [0, 7, 6],
    });
  }

  /* ---------- the waiting room ---------- */
  {
    const pal = { C: P.CHROME, S: hex('#cfd2d4'), c: hex('#74777e'), a: hex('#8a5a2a'), A: hex('#b88440'), k: P.BAKELITE, K: hex('#5a443c') };
    add('smokers-stand-ashtray', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            '..Kk..',
            'AAaAAa',
            'SCCCCc',
            '.SCCc.',
            '..Cc..',
            '..Sc..',
            '..Cc..',
            '.SCCc.',
            '..Cc..',
            '..Sc..',
            '..Cc..',
            '..Cc..',
            '..Cc..',
            '.SCCc.',
            'SCCCCc',
            'CCCccc',
          ],
          pal,
        );
        if (!used) return;
        dots(c, hex('#c8452c'), [5, 1]); // a cigarette left burning on the rim
        dots(c, WHITE, [6, 1, 7, 1]);
        dots(c, C.ash, [5, 0, 5, -1, 4, -2, 4, -3, 5, -4, 6, -5]); // a thread of smoke
        dots(c, hex('#b4b0a8'), [5, -1, 4, -3, 6, -5, 6, -6]);
      },
      u: [0, 8, 2],
    });
  }

  /* ---------- the great house ---------- */
  {
    const MARBLE = hex('#bdbab2'),
      VEIN = hex('#8f8c8a'),
      SILVER = hex('#a9adb4'),
      WAX = hex('#cfc6a4'),
      sp = { S: hex('#cfd2d4'), s: SILVER, z: hex('#74777e'), w: WAX };
    const gp = { G: hex('#c9a848'), g: hex('#a8863a'), d: hex('#7a5e26'), r: hex('#8a3a2c'), b: hex('#d8c06a'), y: hex('#ecdc98'), k: K };
    const slab = (c, x1) => {
      c.rect(1, 1, x1, 2, MARBLE);
      c.row(1, 1, x1, L(MARBLE));
      c.set(x1, 2, D(MARBLE));
      for (let x = 3; x < x1; x += 5) dots(c, VEIN, [x, 1, x + 1, 2]);
      for (let x = 2; x < x1; x++) c.set(x, 3, x % 2 ? gp.G : gp.g); // the beaded frieze
    };
    add('console-table-gilt-marble', {
      h: 18, // two rows more than planned: the eagle wants its legs
      f(c, used) {
        slab(c, 18);
        art(
          c,
          1,
          4,
          [
            'GGGGg...GbG..gGGGd',
            'GgGGg.yyGkG..GgGGd',
            'GdGgGg.dGGG.gGgGdd',
            'GdGdGgG.GGG.GgGdGd',
            'GdGdGdGgGGGgGdGdGd',
            'GdGdGd.GGbGG.dGdGd',
            'GdGd...gGbGd...dGd',
            'gd.....gGGGd....gd',
            '.......gGGGd......',
            '......gGGdGGd.....',
            '......gGd.gGd.....',
            '.....yGGd.GGGd....',
            '...GgGGrggGrgGdd..',
          ],
          gp,
        ); // the eagle: its head turned, a hooked beak, the wings up under the slab, legs apart on the rock
        if (!used) return;
        art(c, 2, -9, ['w.....w', 'w..w..w', 'S..w..S', 'sS.S.Sz', '.sSSSz.', '...S...', '...s...', '...S...', '..sSz..', '.sSSSz.'], sp); // a candelabra, lit
        flame(c, 2, -10);
        flame(c, 5, -9);
        flame(c, 8, -10);
        art(c, 11, -2, ['..W...', 'z.pWp.', 'zsssss'], { ...sp, W: WHITE, p: PAPER }); // a silver tray of calling cards
      },
      u: [0, 13, 0],
      s(c, used) {
        slab(c, 8);
        art(
          c,
          1,
          4,
          [
            '..GbG.GG',
            'yyGkG.GG',
            'd.GGGgGd',
            '..GGGGdG',
            '.gGGGdGd',
            '.gGbGdGd',
            '.gGGGdGd',
            '..gGGdGd',
            '..gGGd.d',
            '..gGd...',
            '..Gd.d..',
            '.yGGGd..',
            'GGrgggdd',
          ],
          gp,
        ); // the eagle in profile, beak forward, a wing swept back and up to the slab
        if (!used) return;
        art(c, 2, -9, ['.w.', '.w.', '.S.', '.S.', 'sSz', '.S.', '.s.', '.S.', '.S.', 'sSz'], sp);
        flame(c, 3, -10);
        art(c, 5, -1, ['pW.', 'ssz'], { ...sp, W: WHITE, p: PAPER });
      },
      sw: 10,
      su: [0, 13, 0],
    });
  }

  /* ---------- the drawing office ---------- */
  {
    const OAK = P.OAK,
      MAPB = hex('#7f98a2');
    const roll = (c, x, y, n) => {
      c.rect(x, y, x + n - 1, y + 1, PAPER);
      c.row(y, x, x + n - 1, WHITE);
      c.set(x + n - 1, y + 1, D(PAPER));
      c.set(x, y + 1, C.slate);
    };
    add('plan-chest-shallow-drawers', {
      /* eight drawers want two rows each: six rows taller than planned */
      f(c, used) {
        c.rect(1, 2, 26, 17, D(OAK)); // the carcase
        c.col(1, 2, 17, OAK);
        for (let i = 0; i < 8; i++) {
          const y = 2 + i * 2;
          c.row(y, 2, 25, i % 3 === 1 ? mix(OAK, 1.08) : OAK);
          c.row(y + 1, 2, 25, mix(OAK, 0.74));
          dots(c, BR, [6, y, 21, y, 13, y, 15, y]); // two pulls and a label holder
          c.set(14, y, PAPER);
        }
        c.row(1, 1, 26, L(OAK)); // the sloped top
        c.row(18, 1, 26, mix(OAK, 0.5));
        if (!used) return;
        c.row(6, 2, 25, mix(OAK, 0.3)); // a drawer out: the dark inside, sheets lying in it
        c.row(6, 4, 12, PAPER);
        c.row(6, 9, 11, MAPB);
        c.row(6, 20, 23, WHITE);
        c.rect(1, 7, 26, 8, mix(OAK, 1.15));
        c.row(7, 1, 26, L(mix(OAK, 1.15)));
        c.row(9, 2, 25, mix(OAK, 0.3));
        dots(c, BR, [6, 8, 21, 8, 13, 8, 15, 8]);
        c.set(14, 8, PAPER);
        c.rect(14, 0, 19, 6, PAPER); // a map curling up out of it
        c.col(14, 0, 6, WHITE);
        c.rect(15, -2, 20, -1, PAPER);
        c.row(-3, 17, 20, WHITE);
        c.row(-2, 18, 20, D(PAPER));
        dots(c, D(PAPER), [19, 0, 19, 2, 20, -1]);
        dots(c, MAPB, [15, 1, 16, 2, 17, 2, 17, 3, 16, 4, 18, 5, 16, -1]);
        dots(c, hex('#a2382e'), [17, 1]);
        roll(c, 3, -1, 8); // rolled plans on top
        roll(c, 5, -3, 7);
        roll(c, 22, -1, 3);
      },
      h: 20,
      u: [0, 5, 0],
      s(c, used) {
        cabSide(c, 2, 3, 13, 17, OAK);
        c.poly(
          [
            [1, 1],
            [14, 2],
            [14, 3],
            [1, 2],
          ],
          L(OAK),
        ); // the top sloping to the front
        c.row(18, 1, 14, mix(OAK, 0.5));
        if (!used) return dots(c, BR, [14, 5, 14, 9, 14, 13]);
        dots(c, BR, [14, 5, 14, 13]);
        c.rect(14, 7, 20, 8, mix(OAK, 1.1)); // the drawer run out
        c.row(7, 14, 20, L(OAK));
        c.col(21, 6, 9, OAK);
        c.set(21, 6, L(OAK));
        dots(c, BR, [22, 7]);
        c.row(6, 14, 20, PAPER);
        dots(c, MAPB, [16, 6, 19, 6]);
        art(c, 15, 0, ['...Www', '..Wppd', '.Wpp..', '.Wp...', 'Wpp...', 'Wp....'], { W: WHITE, p: PAPER, d: D(PAPER) }); // a sheet curling up
        art(c, 4, -1, ['Ww.', 'kpWw', '.dkp'], { W: WHITE, w: PAPER, p: PAPER, d: D(PAPER), k: C.slate }); // rolls, end on
      },
      sw: 16,
      su: [0, 5, 8],
    });
  }

  /* ---------- the parlour ---------- */
  {
    const MAH = P.MAHOGANY,
      BOX = hex('#c8b98a'),
      ROSE = hex('#3a2a26'),
      IV = C.bone,
      EB = hex('#3a3238');
    const mp = { M: MAH, m: L(MAH), d: D(MAH), b: BR, B: L(BR) };
    const table = (c) => {
      for (let x = 1; x <= 13; x++) {
        c.set(x, 1, x % 2 ? BOX : ROSE); // the chessboard
        c.set(x, 2, x % 2 ? ROSE : BOX);
      }
      c.row(3, 1, 13, L(MAH));
      c.rect(2, 4, 12, 5, MAH);
      c.row(5, 2, 12, D(MAH));
      c.set(2, 4, L(MAH));
      art(
        c,
        1,
        6,
        ['.....mMd.....', '....mMMMd....', '.....mMd.....', '.....mMd.....', '....mMMMd....', '..mMM.M.MMd..', '.mM...M...Md.', 'bB...bBb...Bb'],
        mp,
      );
    };
    /* a game half played: pawns, a rook, a queen, and the white king on his side */
    const game = (c, flip) => {
      art(c, 2, -2, ['e..........', 'E..w..e...w', 'E..w..E.WWw'], { w: IV, W: WHITE, e: EB, E: hex('#52484e') }, flip);
    };
    add('games-table-chessboard', {
      f(c, used) {
        table(c);
        if (!used) return;
        game(c, false);
        c.rect(13, 4, 15, 5, mix(MAH, 1.15)); // the drawer of pieces, out at the side
        c.row(5, 13, 15, D(MAH));
        c.col(16, 3, 5, MAH);
        c.set(16, 3, L(MAH));
        c.row(3, 13, 15, mix(MAH, 0.4));
        dots(c, IV, [14, 3]);
        dots(c, EB, [15, 3]);
      },
      u: [0, 5, 4],
      s(c, used) {
        table(c);
        if (!used) {
          drawer(c, 4, 4, 10, 5, mix(MAH, 1.1), BR);
          return;
        }
        game(c, true);
        pulled(c, 4, 4, 10, 5, MAH, 1, BR);
        dots(c, IV, [5, 4, 8, 4]);
        dots(c, EB, [6, 4, 9, 4]);
      },
      su: [0, 5, 0],
    });
  }
};
