/* Ordinary: furniture, part e — the modern home, the office and the diner: board, plastic, felt and steel.
 * Carcases are shapes (face, board, legs); chairs, cushions, cloth and the small things left about are pixels. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, legs, planksV, planksH, hollow, wisp, cloth, screen, glow } = H;
  const PINE = hex('#b08a58'),
    ASH = hex('#c2ab82'), // pale ash, birch board
    TEAK = hex('#8a5a34'),
    IRON = C.iron,
    STEELG = hex('#84868c'), // grey painted steel
    CHROME = P.CHROME,
    WHITE = hex('#d2cec2'), // laminate, never pure white
    WHITED = hex('#a9a69c'),
    VINYL = hex('#8a3030'),
    CORD = hex('#6a4a34'), // brown corduroy
    FELT = hex('#9a9a98'),
    MUSTARD = hex('#a8883c'),
    PAPER = C.paper,
    CHINA = hex('#cfcabb'),
    BLACK = P.BLACKP;
  /** A cup standing on yb at x (two pixels wide), steaming or not. */
  const cup = (c, x, yb, steam) => {
    c.rect(x, yb - 1, x + 1, yb, CHINA);
    c.set(x + 1, yb, D(CHINA));
    if (steam) wisp(c, x, yb - 3, 3);
  };

  /* ---------- the studio and the diner ---------- */
  {
    const BOARD = hex('#b9a780'),
      PLAN = hex('#cbc6b2'),
      BLUE = hex('#4f6a82'),
      SHADE = hex('#3f4a44');
    add('drafting-table-tilting', {
      f(c, used) {
        const top = used ? -4 : 4;
        for (const x of [4, 16]) {
          c.rect(x, 12, x + 1, 19, IRON); // the cast iron ends
          c.col(x, 12, 19, L(IRON));
          c.row(20, x - 2, x + 3, IRON);
          c.set(x - 2, 20, L(IRON));
        }
        c.row(16, 6, 15, D(IRON));
        c.row(17, 6, 15, mix(IRON, 0.5));
        dots(c, C.brass, [5, 13, 17, 13]); // the tilt wheels
        face(c, 1, top, 20, 11, BOARD);
        c.row(11, 1, 20, D(BOARD)); // the pencil ledge
        c.rect(3, top + 1, 11, 9, PLAN); // a plan pinned up
        c.row(top + 3, 4, 9, blend(PLAN, BLUE, 0.6));
        c.rect(5, top + 4 + (used ? 3 : 0), 8, 8, blend(PLAN, BLUE, 0.35));
        c.col(9, top + 4, 8, blend(PLAN, BLUE, 0.6));
        dots(c, VINYL, [3, top + 1, 11, top + 1]);
        c.rect(13, top + 2, 18, 9, BLUE); // a blueprint
        c.row(top + 4, 14, 17, L(L(BLUE)));
        c.col(15, top + 4, 8, L(L(BLUE)));
        dots(c, C.brass, [13, top + 2, 18, top + 2]);
        c.row(used ? 6 : 8, 1, 20, P.EBONY); // the parallel rule
        c.row((used ? 6 : 8) - 1, 1, 20, L(BOARD));
        /* the clipped lamp */
        c.col(19, top - 3, top, STEELG);
        c.row(top - 4, 15, 18, L(SHADE));
        c.row(top - 3, 14, 18, SHADE);
        if (used) {
          c.row(top - 2, 14, 18, C.glow);
          for (let y = top + 1; y <= top + 7; y++)
            for (let x = 12 - ((y - top) >> 1); x <= 19; x++) if ((x + y) % 2 === 0) c.set(x, y, blend(c.get(x, y) || BOARD, C.glow, 0.6));
        }
      },
      u: [0, 9, 0],
      s(c, used) {
        c.rect(7, 10, 8, 19, IRON); // the column and its foot
        c.col(7, 10, 19, L(IRON));
        c.row(20, 3, 12, IRON);
        c.row(19, 5, 10, D(IRON));
        c.set(3, 20, L(IRON));
        c.set(9, 12, C.brass);
        if (!used) {
          for (let i = 0; i <= 11; i++) {
            const y = 11 - Math.round(i * 0.55);
            c.set(2 + i, y - 1, i > 1 && i < 9 ? PLAN : L(BOARD));
            c.set(2 + i, y, BOARD);
            c.set(2 + i, y + 1, D(BOARD));
          }
          c.col(1, 10, 12, D(BOARD));
          c.col(13, 1, 4, STEELG);
          c.row(1, 9, 12, L(SHADE));
          c.row(2, 8, 12, SHADE);
          return;
        }
        for (let i = 0; i <= 15; i++) {
          const x = 5 + Math.round(i * 0.25);
          c.set(x - 1, 12 - i, i > 2 && i < 12 ? PLAN : L(BOARD));
          c.set(x, 12 - i, BOARD);
          c.set(x + 1, 12 - i, D(BOARD));
        }
        c.row(13, 3, 6, D(BOARD));
        c.col(10, -7, -4, STEELG);
        c.row(-8, 6, 9, L(SHADE));
        c.row(-7, 5, 9, SHADE);
        c.row(-6, 5, 9, C.glow);
        dots(c, C.glow, [3, -4, 5, -4, 2, -2, 4, -2, 1, 0, 3, 0, 2, 2]);
      },
      sw: 16,
      su: [0, 9, 0],
    });
  }
  {
    const LAM = hex('#c2b9a0'), // the laminate
      KICK = hex('#4a4650'),
      TAPE = hex('#9a9a94'),
      SAUCE = hex('#7a2a22');
    /** One bench seen end-on at x0 (four wide back, seat to the right; flip: the other way). */
    const bench = (c, x0, flip) => {
      const X = (x) => (flip ? x0 - x : x0 + x);
      for (let x = 0; x <= 3; x++) {
        c.col(X(x), x === 0 || x === 3 ? 4 : 3, 15, x === 0 ? (flip ? D(VINYL) : L(VINYL)) : VINYL);
      }
      c.col(X(3), 5, 11, flip ? L(VINYL) : D(VINYL)); // the padded face of the back
      c.rect(Math.min(X(4), X(9)), 12, Math.max(X(4), X(9)), 14, VINYL);
      c.row(12, Math.min(X(4), X(9)), Math.max(X(4), X(9)), L(VINYL));
      c.row(15, Math.min(X(1), X(9)), Math.max(X(1), X(9)), D(VINYL));
      c.rect(Math.min(X(0), X(8)), 16, Math.max(X(0), X(8)), 20, KICK);
      c.row(16, Math.min(X(0), X(8)), Math.max(X(0), X(8)), CHROME);
      c.set(X(6), 12, TAPE); // a split, taped
      c.set(X(7), 12, TAPE);
    };
    const laid = (c, x, y) => {
      cup(c, x, y, true);
      cup(c, x + 8, y, true);
      c.row(y, x + 3, x + 6, CHINA); // a plate of cold chips
      dots(c, hex('#b89a4a'), [x + 3, y - 1, x + 5, y - 1, x + 4, y - 2]);
    };
    add('diner-booth-vinyl', {
      f(c, used) {
        bench(c, 1, false);
        bench(c, 32, true);
        c.rect(11, 10, 22, 11, LAM);
        c.row(10, 11, 22, L(LAM));
        c.row(11, 11, 22, CHROME);
        c.rect(16, 12, 17, 19, CHROME);
        c.col(17, 12, 19, D(CHROME));
        c.row(20, 13, 20, D(CHROME));
        c.row(19, 15, 18, CHROME);
        if (used) return laid(c, 12, 9);
        c.rect(15, 7, 17, 9, CHROME); // the napkin holder
        c.col(16, 7, 8, PAPER);
        c.col(20, 7, 9, SAUCE); // the sauce bottle
        c.set(20, 6, PAPER);
      },
      s(c, used) {
        face(c, 1, 3, 20, 11, VINYL); // the bench back, in channels
        planksV(c, 2, 4, 20, 11, D(VINYL), 3);
        c.row(3, 2, 19, L(VINYL));
        c.set(1, 3, null);
        c.rect(1, 12, 20, 15, VINYL);
        c.row(12, 1, 20, L(VINYL));
        c.row(15, 1, 20, D(VINYL));
        c.rect(14, 12, 16, 12, TAPE);
        c.set(15, 13, TAPE);
        c.rect(1, 16, 20, 20, KICK);
        c.row(16, 1, 20, CHROME);
        /* the table end-on in front of it */
        c.rect(4, 10, 17, 11, LAM);
        c.row(10, 4, 17, L(LAM));
        c.row(11, 4, 17, CHROME);
        c.rect(10, 12, 11, 19, CHROME);
        c.col(11, 12, 19, D(CHROME));
        c.row(20, 7, 14, D(CHROME));
        if (used) return laid(c, 5, 9);
        c.rect(6, 7, 8, 9, CHROME);
        c.col(7, 7, 8, PAPER);
        c.col(13, 7, 9, SAUCE);
        c.set(13, 6, PAPER);
      },
      sw: 22,
    });
  }
  {
    const DUVET = hex('#b9b4a8'),
      PILLOW = hex('#cfcabb'),
      BURN = hex('#2f2420');
    add('sofa-bed-click-clack', {
      f(c, used) {
        legs(c, [3, 25], used ? 8 : 12, used ? 9 : 14, STEELG);
        if (used) {
          c.rect(1, 4, 28, 7, CORD); // clacked flat
          planksV(c, 1, 4, 28, 7, D(CORD), 2);
          c.row(7, 1, 28, D(D(CORD)));
          c.rect(6, 2, 27, 5, DUVET); // the duvet
          c.row(2, 7, 26, L(DUVET));
          dots(c, D(DUVET), [10, 4, 11, 3, 16, 5, 17, 4, 22, 3, 23, 4, 27, 5]);
          c.row(6, 8, 27, D(DUVET));
          c.rect(1, 2, 5, 3, PILLOW);
          c.row(1, 2, 4, L(PILLOW));
          c.row(3, 1, 5, D(PILLOW));
          return;
        }
        const RIB = mix(CORD, 0.86);
        c.rect(4, 2, 25, 8, CORD); // the back
        planksV(c, 4, 3, 25, 8, RIB, 2);
        c.row(2, 5, 24, L(CORD));
        dots(c, L(CORD), [7, 1, 8, 1, 9, 1, 10, 1, 17, 1, 18, 1, 19, 1, 22, 1]); // lumps
        c.rect(4, 9, 25, 11, mix(CORD, 1.12)); // the seat
        planksV(c, 4, 9, 25, 10, CORD, 2);
        c.row(9, 4, 25, L(mix(CORD, 1.12)));
        c.row(11, 4, 25, D(CORD));
        c.col(14, 3, 10, D(CORD)); // the seam down the middle
        for (const x of [1, 26]) {
          c.rect(x, 6, x + 2, 11, CORD); // the low padded arms
          c.row(5, x + (x === 1 ? 1 : 0), x + (x === 1 ? 2 : 1), L(CORD));
          c.row(6, x, x + 2, L(CORD));
          c.col(x + 2, 7, 11, D(CORD));
        }
        c.set(27, 6, BURN); // the cigarette burn
        c.row(12, 2, 27, STEELG);
      },
      us: [30, 11],
      s(c, used) {
        if (used) {
          legs(c, [2, 15], 8, 9, STEELG);
          c.rect(1, 4, 17, 7, CORD);
          c.row(4, 1, 17, L(CORD));
          c.row(7, 1, 17, D(D(CORD)));
          c.rect(1, 2, 17, 5, DUVET);
          c.row(2, 2, 16, L(DUVET));
          dots(c, D(DUVET), [5, 4, 6, 3, 11, 4, 12, 5]);
          c.row(6, 3, 17, D(DUVET));
          return;
        }
        c.poly(
          [
            [1, 2],
            [4, 2],
            [6, 9],
            [2, 9],
          ],
          CORD,
        ); // the back leaning
        c.line(1, 2, 2, 9, L(CORD));
        c.line(4, 2, 6, 8, D(CORD));
        c.rect(3, 9, 12, 11, mix(CORD, 1.12));
        c.row(9, 5, 12, L(mix(CORD, 1.12)));
        c.row(11, 3, 12, D(CORD));
        c.set(10, 9, BURN);
        c.row(12, 3, 11, STEELG);
        legs(c, [3, 10], 13, 14, STEELG);
      },
      sw: 14,
      sus: [19, 11],
    });
  }
  {
    const SLEEVES = [hex('#8a3a34'), hex('#c2b48a'), hex('#3f5a6a'), hex('#a8883c'), hex('#4a4a55'), hex('#6a8a6a')];
    add('record-cabinet-splayed-legs', {
      f(c, used) {
        c.line(4, 9, 2, 12, D(TEAK)); // splayed, tapered
        c.line(17, 9, 19, 12, D(TEAK));
        dots(c, TEAK, [4, 9, 5, 9, 16, 9, 17, 9]);
        face(c, 1, 1, 20, 8, TEAK);
        dots(c, D(TEAK), [5, 1, 6, 1, 13, 1]); // ring marks
        const door = (x0, x1) => {
          panel(c, x0, 2, x1, 7, mix(TEAK, 1.1));
          planksV(c, x0, 3, x1, 6, D(TEAK), 2);
          c.col(x0 === 2 ? x1 - 1 : x0 + 1, 4, 5, D(D(TEAK))); // the finger pull
        };
        door(11, 19);
        if (!used) return door(2, 10);
        hollow(c, 2, 2, 10, 7, TEAK);
        for (let x = 2; x <= 5; x++) c.col(x, 3, 7, SLEEVES[(x * 5) % 6]); // the long-players
        /* three pulled half out, in a fan */
        c.rect(6, 4, 8, 9, SLEEVES[0]);
        c.col(6, 4, 9, L(SLEEVES[0]));
        c.rect(8, 5, 10, 10, SLEEVES[2]);
        c.col(8, 5, 10, L(SLEEVES[2]));
        c.rect(10, 6, 12, 11, SLEEVES[1]);
        c.col(12, 6, 11, D(SLEEVES[1]));
        c.set(11, 8, BLACK);
      },
      s(c, used) {
        c.line(3, 9, 2, 12, D(TEAK));
        c.line(7, 9, 8, 12, D(TEAK));
        face(c, 1, 1, 9, 8, TEAK);
        c.col(8, 2, 7, D(TEAK));
        if (!used) return;
        c.rect(10, 3, 12, 7, SLEEVES[0]); // sleeves sticking out of the front
        c.row(3, 10, 12, L(SLEEVES[0]));
        c.row(5, 10, 13, SLEEVES[1]);
        c.row(6, 10, 13, SLEEVES[2]);
        c.set(13, 4, BLACK);
      },
      sw: 11,
      su: [0, 0, 4],
    });
  }

  /* ---------- chairs of plastic and faux leather ---------- */
  {
    const pal = { w: WHITE, l: L(WHITE), d: WHITED, g: hex('#7c7a74'), k: hex('#5a5852') };
    const FRONT = [
      '..llllll..',
      '.lwwwwwwd.',
      '.wgwgwgwd.',
      '.wgwgwgwd.',
      '.wgwgwgwd.',
      '.wgwgwgwd.',
      '.wwwwwwwd.',
      'lwwwwwwwwd',
      'lwddddddwd',
      'lwllllllwd',
      'wwwwwwwwwd',
      '.wddddddd.',
      '.w......d.',
      '.w......d.',
      '.w......d.',
      '.w......d.',
      'lw......wd',
      'l........d',
    ];
    const SIDE = [
      '.ll.......',
      '.lw.......',
      '.lw.......',
      '.lwd......',
      '..wd......',
      '..wd......',
      '..wwllll..',
      '..wd...wl.',
      '..wd....w.',
      '..wwllllw.',
      '..wwwwwwd.',
      '..wddddwd.',
      '..w....w..',
      '..w....w..',
      '.lw....wd.',
      '.l......w.',
      '.l......wd',
      'l........d',
    ];
    const stack = (c, lines, seat) => {
      art(c, 1, 7, lines, pal);
      for (let i = 1; i <= 3; i++) {
        art(c, 1, 7 - 2 * i, lines.slice(0, seat + 2), pal); // each one nested two pixels higher
      }
      for (let i = 0; i < 3; i++) for (let x = 2; x <= 9; x++) if (c.get(x, seat + 4 + 2 * i)) c.set(x, seat + 4 + 2 * i, pal.g); // the gaps between the seats
    };
    add('monobloc-plastic-chair', {
      f(c, used) {
        if (used) return stack(c, FRONT, 10);
        art(c, 1, 1, FRONT, pal);
        c.set(2, 15, pal.k); // the hairline crack
        c.set(2, 16, pal.k);
      },
      us: [12, 26],
      s(c, used) {
        if (used) return stack(c, SIDE, 10);
        art(c, 1, 1, SIDE, pal);
      },
      sus: [12, 26],
    });
  }
  {
    const pal = {
      k: BLACK,
      K: L(L(BLACK)),
      j: D(BLACK),
      r: hex('#8a2f2c'),
      R: hex('#a8443a'),
      s: STEELG,
      S: L(STEELG),
      a: hex('#34323c'),
      w: hex('#4a4850'),
      p: hex('#6a4a40'),
    };
    const BASE = ['.....Ss.....', '.....Ss.....', '.....Ss.....', '....Ssss....', '..Sss.s.sss.', '.Ss...s...ss', 'w.....w....w'];
    const headset = (c, x, y) => {
      dots(c, hex('#9a9a9e'), [x, y, x + 1, y - 1, x + 2, y - 1, x + 3, y]);
      c.rect(x, y + 1, x, y + 2, hex('#5a5860'));
      c.rect(x + 3, y + 1, x + 3, y + 2, hex('#5a5860'));
    };
    add('gaming-chair-racing', {
      f(c, used) {
        art(c, 1, 17, BASE, pal);
        if (used) {
          /* tipped right back: the back foreshortened, almost only the seat left */
          art(
            c,
            1,
            7,
            [
              '...kKKKKk...',
              '..krkkkkrk..',
              '.kkrkkkkrkk.',
              '.krkrRRrkrk.',
              'aakkkkkkkkaa',
              'aaKKKKKKKKaa',
              '.kkrkkkkrkk.',
              '.kkrkkkkrkk.',
              '.jkKKKKKKkj.',
              '.jjjjjjjjjj.',
            ],
            pal,
          );
          return headset(c, 8, 4);
        }
        art(
          c,
          1,
          1,
          [
            '...kKKKKk...',
            '..krkkkkrk..',
            '..krkRRkrk..',
            '..krkkkkrk..',
            '.kkrkkkkrkk.',
            '.krrkkkkrrk.',
            '.krkkkkkkrk.',
            '.krkkpkkkrk.',
            '.krkRRRRkrk.',
            '.krkrrrrkrk.',
            '.krkkkkkkrk.',
            'aakkkkkkkkaa',
            'aakkkkkkkkaa',
            '.krKKKKKKrk.',
            '.jkkkkkkkkj.',
            '.jjjjjjjjjj.',
          ],
          pal,
        );
      },
      s(c, used) {
        art(
          c,
          used ? 9 : 2,
          17,
          ['....Ss......', '....Ss......', '....Ss......', '...Ssss.....', '.Sss.s.sss..', 'Ss...s...ss.', 'w....w....w.'].map((l) => l.slice(0, 11)),
          pal,
        );
        const x = used ? 8 : 1;
        c.rect(x + 2, 13, x + 10, 15, BLACK); // the seat
        c.row(13, x + 3, x + 10, pal.K);
        c.row(16, x + 3, x + 9, pal.j);
        c.set(x + 10, 15, pal.r);
        c.row(11, x + 4, x + 9, pal.a); // the armrest
        c.set(x + 8, 12, pal.a);
        if (!used) {
          for (let y = 1; y <= 12; y++) {
            const bx = x + (y < 5 ? 1 : y < 9 ? 1 : 2);
            c.rect(bx, y, bx + 2, y, BLACK);
            c.set(bx, y, pal.r);
            c.set(bx + 2, y, pal.K);
          }
          c.set(x + 1, 1, null);
          c.rect(x + 4, 2, x + 4, 3, pal.R); // the head pillow
          c.rect(x + 5, 8, x + 5, 10, pal.R); // the lumbar pillow
          return;
        }
        art(c, 1, 8, ['.KKK......', 'kkkkKKK...', 'rrkkkkkKKK', '..rrrkkkkk', '.....rrrkk'], pal); // laid right back
        c.row(7, 2, 3, pal.R); // the head pillow
        c.row(9, 7, 9, pal.R); // the lumbar pillow
        c.col(2, 12, 13, hex('#9a9a9e')); // the headset hung on the wing
        c.rect(1, 14, 2, 15, hex('#5a5860'));
      },
      sw: 14,
      sus: [21, 26],
    });
  }

  /* ---------- the flat: desk, futon and sofa ---------- */
  {
    const TOP = WHITE,
      LAP = hex('#7c7e86');
    add('standing-desk-adjustable', {
      f(c, used) {
        const ty = used ? -3 : 8;
        for (const x of [3, 19]) {
          c.rect(x, 11, x + 1, 17, STEELG); // the outer tube
          c.col(x, 11, 17, L(STEELG));
          if (used)
            c.col(x, ty + 2, 10, L(L(STEELG))); // ...and the inner one run out
          else c.rect(x, ty + 2, x + 1, 10, STEELG);
          c.row(18, x - 1, x + 2, D(STEELG));
        }
        c.rect(7, ty + 2, 16, ty + 3, D(STEELG)); // the cable tray
        c.row(ty + 4, 9, 11, BLACK);
        c.set(12, ty + 5, BLACK);
        board(c, 1, ty, 22, ty + 1, TOP);
        c.set(18, ty, hex('#a8926a')); // a mug ring
        c.row(ty - 1, 8, 14, LAP); // the closed laptop
        c.set(8, ty - 1, L(LAP));
      },
      u: [0, 13, 0],
      s(c, used) {
        const ty = used ? -3 : 8;
        c.rect(6, 11, 7, 17, STEELG);
        c.col(6, 11, 17, L(STEELG));
        if (used) c.col(6, ty + 2, 10, L(L(STEELG)));
        else c.rect(6, ty + 2, 7, 10, STEELG);
        c.row(18, 2, 11, D(STEELG));
        c.set(2, 18, STEELG);
        c.rect(2, ty + 2, 4, ty + 3, D(STEELG));
        c.col(3, ty + 4, ty + 6, BLACK); // a cable hanging down
        board(c, 1, ty, 12, ty + 1, TOP);
        c.row(ty - 1, 4, 9, LAP);
        c.set(4, ty - 1, L(LAP));
      },
      sw: 14,
      su: [0, 13, 0],
    });
  }
  {
    const MAT = hex('#8f8f8c'), // grey cotton
      THROW = hex('#8a4a34'),
      PILLOW = hex('#cfcabb');
    add('futon-low-frame', {
      f(c, used) {
        if (used) {
          board(c, 1, 5, 30, 6, PINE);
          legs(c, [2, 28], 7, 7, D(PINE));
          c.rect(1, 2, 30, 4, MAT); // laid flat
          c.row(2, 2, 29, L(MAT));
          c.row(4, 1, 30, D(MAT));
          dots(c, D(MAT), [8, 3, 15, 3, 22, 3]); // the tufts
          c.rect(2, 1, 6, 2, PILLOW);
          c.row(1, 3, 5, L(PILLOW));
          cloth(
            c,
            [
              [17, 1],
              [21, 0],
              [26, 1],
              [29, 3],
              [24, 3],
              [19, 3],
            ],
            THROW,
            [
              [20, 1, 22, 3],
              [25, 1, 26, 3],
            ],
          );
          return c.row(1, 18, 25, L(THROW));
        }
        c.rect(1, 1, 30, 6, MAT); // the half folded up as a back
        c.row(1, 2, 29, L(MAT));
        dots(c, D(MAT), [6, 3, 12, 3, 18, 3]);
        c.rect(1, 5, 30, 7, mix(MAT, 1.1)); // ...and the half sat on
        c.row(5, 1, 30, L(mix(MAT, 1.1)));
        c.row(7, 1, 30, D(MAT));
        dots(c, D(MAT), [6, 6, 12, 6, 18, 6, 24, 6]);
        cloth(
          c,
          [
            [21, 1],
            [28, 1],
            [28, 4],
            [26, 5],
            [22, 4],
          ],
          THROW,
          [[24, 2, 24, 4]],
        );
        c.row(1, 21, 28, L(THROW));
        board(c, 1, 8, 30, 9, PINE);
        c.rect(1, 4, 1, 9, PINE); // the frame's arms
        c.rect(30, 4, 30, 9, D(PINE));
        legs(c, [2, 28], 10, 10, D(PINE));
      },
      us: [32, 9],
      s(c, used) {
        if (used) {
          board(c, 1, 5, 18, 6, PINE);
          dots(c, D(PINE), [4, 5, 8, 5, 12, 5, 16, 5]); // slat ends
          legs(c, [2, 16], 7, 7, D(PINE));
          c.rect(1, 2, 18, 4, MAT);
          c.row(2, 2, 17, L(MAT));
          c.row(4, 1, 18, D(MAT));
          c.rect(3, 1, 9, 2, PILLOW);
          c.row(1, 4, 8, L(PILLOW));
          c.rect(12, 1, 17, 3, THROW);
          c.row(1, 13, 16, L(THROW));
          return c.set(14, 2, D(THROW));
        }
        c.poly(
          [
            [1, 1],
            [3, 1],
            [5, 7],
            [2, 7],
          ],
          MAT,
        ); // bent in an L
        c.line(1, 1, 2, 7, L(MAT));
        c.rect(3, 5, 12, 7, mix(MAT, 1.1));
        c.row(5, 5, 12, L(mix(MAT, 1.1)));
        c.row(7, 3, 12, D(MAT));
        c.rect(1, 1, 3, 2, THROW);
        c.row(1, 1, 3, L(THROW));
        board(c, 1, 8, 13, 9, PINE);
        dots(c, D(PINE), [3, 8, 6, 8, 9, 8, 12, 8]);
        legs(c, [2, 11], 10, 10, D(PINE));
      },
      sw: 15,
      sus: [20, 9],
    });
  }
  {
    const SEAT = mix(FELT, 1.08),
      PLINTH = hex('#4a4850'),
      BLANKET = hex('#6a7c74'),
      cpal = { m: MUSTARD, M: L(MUSTARD), d: D(MUSTARD) };
    const cushion = (c, x, y) => art(c, x, y, ['.MM.', 'Mmmm', 'mmmd', '.dd.'], cpal);
    /** One square section standing at x0: with its back, or only the seat (a footstool). */
    const section = (c, x0, back = true) => {
      if (back) {
        c.rect(x0, 3, x0 + 10, 8, FELT);
        c.row(3, x0 + 1, x0 + 9, L(FELT));
        c.set(x0, 3, null);
        c.set(x0 + 10, 3, null);
        c.col(x0 + 10, 4, 8, D(FELT));
      }
      c.rect(x0, 9, x0 + 10, 12, SEAT);
      c.row(9, x0, x0 + 10, L(SEAT));
      c.row(12, x0, x0 + 10, D(FELT));
      c.col(x0 + 10, 9, 12, D(FELT));
      c.row(13, x0 + 1, x0 + 9, PLINTH);
      dots(c, PLINTH, [x0 + 1, 14, x0 + 9, 14]);
    };
    add('modular-sofa-grey', {
      f(c, used) {
        if (!used) {
          for (const x0 of [2, 13, 24]) section(c, x0);
          cushion(c, 4, 6);
          cushion(c, 20, 6);
          return cushion(c, 29, 6);
        }
        section(c, 1);
        section(c, 15, false);
        section(c, 29);
        cushion(c, 3, 6);
        cushion(c, 34, 6);
        cushion(c, 18, 6); // one fallen on the footstool
        cloth(
          c,
          [
            [29, 9],
            [33, 9],
            [32, 12],
            [28, 14],
            [24, 14],
            [27, 12],
          ],
          BLANKET,
          [
            [30, 10, 28, 13],
            [32, 10, 30, 12],
          ],
        ); // the blanket trailing to the floor
        c.row(9, 29, 33, L(BLANKET));
      },
      us: [42, 16],
      s(c, used) {
        c.rect(1, 3, 4, 12, FELT); // the back, end-on
        c.col(1, 4, 12, L(FELT));
        c.row(3, 2, 3, L(FELT));
        c.set(1, 3, null);
        c.set(4, 3, null);
        c.col(4, 4, 8, D(FELT));
        c.rect(5, 9, 12, 12, SEAT);
        c.row(9, 5, 12, L(SEAT));
        c.row(12, 1, 12, D(FELT));
        c.row(13, 2, 11, PLINTH);
        dots(c, PLINTH, [2, 14, 11, 14]);
        cushion(c, 5, 5);
        if (!used) return;
        c.rect(15, 9, 23, 12, SEAT); // a section pushed out as a footstool
        c.row(9, 15, 23, L(SEAT));
        c.row(12, 15, 23, D(FELT));
        c.col(23, 9, 12, D(FELT));
        c.row(13, 16, 22, PLINTH);
        dots(c, PLINTH, [16, 14, 22, 14]);
        cloth(
          c,
          [
            [9, 9],
            [13, 9],
            [13, 13],
            [15, 14],
            [10, 14],
            [10, 11],
          ],
          BLANKET,
          [[12, 10, 12, 13]],
        );
        c.row(9, 9, 13, L(BLANKET));
      },
      sw: 14,
      sus: [25, 16],
    });
  }
  {
    const RAT = hex('#a8845a'),
      RATD = hex('#7a5c3c'),
      CUSH = hex('#d2cec2'),
      STAND = hex('#2c2a32'),
      INSIDE = hex('#3f2e22');
    /** The woven pod, drawn on a spare canvas so that it can be hung straight or swung out of true. */
    const pod = (side) => {
      const t = kit.canvas(18, 30);
      if (!side) {
        t.oval(2, 5, 13, 23, RAT);
        for (let y = 5; y <= 23; y++) for (let x = 2; x <= 13; x++) if (t.get(x, y) && (x + 2 * y) % 4 === 0) t.set(x, y, RATD); // the weave
        for (let y = 6; y <= 12; y++) for (let x = 2; x <= 5; x++) if (t.get(x, y) && (x + y) % 3 === 0) t.set(x, y, L(RAT));
        t.oval(4, 8, 11, 20, INSIDE);
        for (let y = 15; y <= 20; y++) for (let x = 4; x <= 11; x++) if (t.get(x, y) === INSIDE) t.set(x, y, y === 15 ? L(CUSH) : CUSH);
        for (let x = 5; x <= 10; x++) if (t.get(x, 20) === CUSH) t.set(x, 20, D(CUSH));
        t.set(7, 17, D(CUSH));
        t.set(8, 17, D(CUSH));
        t.rect(7, 3, 8, 4, CHROME); // the chain
        t.set(8, 4, D(CHROME));
      } else {
        t.oval(5, 5, 15, 23, RAT);
        for (let y = 5; y <= 23; y++) for (let x = 5; x <= 15; x++) if (t.get(x, y) && (x + 2 * y) % 4 === 0) t.set(x, y, RATD);
        for (let y = 6; y <= 12; y++) for (let x = 5; x <= 8; x++) if (t.get(x, y) && (x + y) % 3 === 0) t.set(x, y, L(RAT));
        for (let y = 8; y <= 20; y++) for (let x = 12; x <= 15; x++) if (t.get(x, y)) t.set(x, y, y >= 16 ? CUSH : INSIDE); // the opening, seen aslant
        t.col(11, 9, 19, L(RAT)); // its rim
        t.rect(16, 17, 16, 19, CUSH); // the cushion bulging out
        t.row(16, 12, 15, L(CUSH));
        t.col(10, 3, 4, CHROME);
      }
      return t;
    };
    const hang = (c, t, swing) => {
      for (let y = 0; y < t.h; y++) {
        const dx = swing ? Math.round((y - 2) * 0.2) : 0;
        for (let x = 0; x < t.w; x++) if (t.get(x, y)) c.set(x + dx, y, t.get(x, y));
      }
    };
    add('hanging-rattan-pod-chair', {
      f(c, used) {
        c.rect(7, 24, 8, 27, STAND); // the stand, behind
        c.col(7, 24, 27, L(STAND));
        c.row(28, 2, 13, STAND);
        c.row(28, 3, 6, L(L(STAND)));
        c.rect(7, 1, 8, 2, STAND);
        c.set(7, 1, L(L(STAND)));
        hang(c, pod(false), used);
        if (used) dots(c, C.ash, [1, 10, 0, 13, 1, 16, 3, 22, 2, 20]);
      },
      u: [0, 0, 5],
      s(c, used) {
        c.col(2, 5, 27, STAND);
        dots(c, STAND, [3, 4, 3, 3, 4, 2]);
        c.row(1, 5, 10, STAND);
        c.set(11, 2, STAND);
        c.col(2, 8, 20, L(L(STAND)));
        c.row(28, 1, 14, STAND);
        c.row(28, 2, 6, L(L(STAND)));
        hang(c, pod(true), used);
        if (used) dots(c, C.ash, [5, 12, 4, 15, 5, 18, 7, 23]);
      },
      sw: 18,
      su: [0, 0, 5],
    });
  }
  {
    const CARD = hex('#a89c80'), // the thin card back
      BOOKS = [hex('#8a3a34'), hex('#c2b48a'), hex('#3f5a6a'), hex('#a8883c'), hex('#4a5e46'), hex('#6a4a5a'), hex('#b9b4a8')];
    const pile = (c, x0, x1) => {
      c.row(28, x0, x1, WHITED); // the shelves still on the floor
      c.row(27, x0 + 1, x1 + 1, WHITE);
      c.row(26, x0 - 1, x1 - 1, WHITED);
      c.row(25, x0, x1, L(WHITE));
      c.rect(x0 + 2, 23, x0 + 4, 24, hex('#b9c2c0')); // the bag of screws
      dots(c, hex('#6a6c74'), [x0 + 2, 24, x0 + 4, 23, x0 + 3, 24]);
      c.set(x0 + 3, 22, hex('#b9c2c0'));
    };
    add('flatpack-bookcase-white', {
      f(c, used) {
        if (used) {
          c.rect(1, 1, 2, 28, WHITE); // only the sides up, the top and one shelf between them
          c.col(1, 1, 28, L(WHITE));
          c.rect(13, 1, 14, 28, WHITE);
          c.col(14, 1, 28, WHITED);
          c.row(1, 1, 14, L(WHITE));
          c.row(2, 3, 12, WHITED);
          c.row(18, 3, 12, WHITE);
          c.row(19, 3, 12, WHITED);
          dots(c, hex('#6a6c74'), [2, 7, 2, 12, 2, 23, 13, 7, 13, 12, 13, 23]); // the holes for the pegs
          return pile(c, 5, 16);
        }
        face(c, 1, 1, 14, 28, WHITE);
        const ys = [1, 7, 12, 18, 23, 27];
        for (let i = 0; i < 5; i++) {
          c.rect(3, ys[i] + 1, 12, ys[i + 1] - 1, CARD);
          c.row(ys[i] + 1, 3, 12, D(CARD));
        }
        c.row(12, 6, 9, D(CARD)); // the shelf that bows
        c.row(13, 5, 10, WHITE);
        const shelf = (yb, list) => {
          for (const [x, h, k, lean] of list) {
            c.col(x, yb - h + 1, yb, BOOKS[k]);
            if (lean) (c.set(x + 1, yb - h + 1, null), c.set(x + lean, yb - h + 2, BOOKS[k]));
          }
        };
        shelf(6, [
          [3, 3, 0],
          [4, 4, 1],
          [5, 3, 2],
          [6, 4, 3],
          [7, 3, 6],
          [9, 3, 4],
        ]);
        c.row(6, 10, 12, BOOKS[5]); // one lying flat
        shelf(11, [
          [5, 3, 2],
          [6, 3, 0],
          [7, 2, 1],
          [8, 3, 5],
          [9, 3, 3],
        ]);
        shelf(17, [
          [3, 4, 4],
          [4, 3, 6],
          [5, 4, 0],
          [6, 3, 1],
          [10, 3, 2],
          [11, 4, 5],
          [12, 3, 3],
        ]);
        shelf(22, [
          [3, 3, 1],
          [4, 3, 5],
          [5, 3, 2],
        ]);
        c.rect(8, 21, 11, 22, BOOKS[6]); // a stack
        c.row(20, 8, 10, BOOKS[0]);
        shelf(26, [
          [9, 2, 3],
          [10, 3, 0],
          [11, 3, 6],
          [12, 2, 4],
        ]);
      },
      u: [0, 0, 5],
      s(c, used) {
        if (!used) {
          face(c, 1, 1, 6, 28, WHITE);
          c.col(1, 1, 28, CARD);
          return dots(c, WHITED, [3, 7, 5, 7, 3, 12, 5, 12, 3, 18, 5, 18, 3, 23, 5, 23]);
        }
        for (let y = 1; y <= 28; y++) {
          const x = 1 + Math.round((28 - y) * 0.13); // out of square and wobbling
          c.row(y, x, x + 5, WHITE);
          c.set(x, y, L(WHITE));
          c.set(x + 5, y, WHITED);
        }
        dots(c, hex('#6a6c74'), [6, 7, 5, 12, 5, 18, 4, 23]);
        pile(c, 9, 15);
      },
      sw: 8,
      su: [0, 0, 10],
    });
  }
  {
    const LAP = hex('#5a5c66'),
      TERRA = hex('#8a4f36'),
      CARTON = hex('#cfcabb');
    add('pallet-coffee-table', {
      f(c, used) {
        c.row(3, 1, 18, C.glass);
        dots(c, C.glassLight, [2, 3, 3, 3, 9, 3, 15, 3]);
        c.row(4, 1, 18, PINE); // the slat ends
        for (let x = 4; x < 18; x += 4) c.set(x, 4, D(PINE));
        c.row(5, 1, 18, mix(PINE, 0.36));
        for (const x of [1, 8, 16]) c.rect(x, 5, x + (x === 8 ? 3 : 2), 5, mix(PINE, 0.85)); // the blocks
        c.row(6, 1, 18, D(PINE));
        dots(c, BLACK, [2, 7, 17, 7]); // castors
        if (!used) {
          dots(c, C.leafLight, [4, 1, 6, 1, 14, 1]); // succulents
          dots(c, C.moss, [5, 1, 13, 1]);
          c.row(2, 4, 6, TERRA);
          return c.row(2, 13, 14, hex('#9a9a98'));
        }
        c.rect(8, -3, 13, 1, LAP); // the open laptop
        screen(c, 9, -2, 12, 0, true);
        c.row(2, 7, 14, L(LAP));
        glow(c, 5, -5, 16, 2, blend(P.SCREENON, C.night, 0.3));
        c.rect(2, 0, 4, 2, CARTON); // takeaway cartons
        dots(c, CARTON, [2, -1, 4, -1]);
        c.set(3, 1, hex('#a8443a'));
        c.set(5, 2, D(CARTON));
        c.col(16, 1, 2, hex('#7c8a94')); // cans
        c.set(16, 1, CHROME);
        c.row(2, 17, 18, hex('#a8443a'));
      },
      u: [0, 6, 0],
      s(c, used) {
        c.row(3, 1, 12, C.glass);
        dots(c, C.glassLight, [2, 3, 3, 3, 8, 3]);
        c.row(4, 1, 12, PINE);
        c.row(5, 1, 12, mix(PINE, 0.85)); // the long bearer
        dots(c, D(PINE), [4, 5, 9, 5]);
        c.row(6, 1, 12, mix(PINE, 0.36));
        for (const x of [1, 6, 11]) c.rect(x, 6, x + 1, 6, D(PINE));
        dots(c, BLACK, [2, 7, 11, 7]);
        if (!used) {
          dots(c, C.leafLight, [3, 1, 5, 1]);
          c.set(4, 1, C.moss);
          return c.row(2, 3, 5, TERRA);
        }
        c.line(6, 2, 8, -3, LAP); // the laptop from the side
        c.line(5, 2, 7, -3, P.SCREENON);
        c.row(2, 2, 6, L(LAP));
        dots(c, blend(P.SCREENON, C.night, 0.3), [5, -2, 3, -1, 4, 0, 2, 0, 3, -3, 1, -2]);
        c.rect(10, 0, 11, 2, CARTON);
        c.set(11, -1, CARTON);
      },
      sw: 14,
      su: [0, 6, 0],
    });
  }

  /* ---------- the office, the kitchen and the park ---------- */
  {
    const FAB = hex('#6f7c8a'), // fuzzy grey-blue
      TRIM = hex('#5a5c64'),
      DESK = hex('#b9b2a0'),
      PED = hex('#8f9096'),
      JACKET = hex('#4a3f38'),
      DEAD = hex('#7a6a44');
    const fuzz = (c, x0, y0, x1, y1, col, seed) => {
      c.rect(x0, y0, x1, y1, col);
      c.speckle(x0, y0, x1, y1, L(col), 7, seed);
      c.speckle(x0, y0, x1, y1, mix(col, 0.88), 6, seed + 4);
    };
    add('office-cubicle-partition', {
      f(c, used) {
        face(c, 1, 1, 28, 23, TRIM);
        fuzz(c, 2, 2, 14, 12, FAB, 2);
        fuzz(c, 16, 2, 27, 12, FAB, 5);
        fuzz(c, 2, 15, 27, 22, mix(FAB, 0.78), 7); // in the shadow of the desk
        c.col(15, 15, 22, D(TRIM));
        c.rect(2, 24, 5, 24, D(TRIM)); // the feet
        c.rect(24, 24, 27, 24, D(TRIM));
        board(c, 1, 13, 28, 14, DESK);
        face(c, 20, 15, 26, 23, PED); // the drawers under it
        c.row(18, 21, 25, D(PED));
        c.row(21, 21, 25, D(PED));
        dots(c, D(TRIM), [23, 16, 23, 19, 23, 22]);
        c.rect(4, 4, 8, 9, PAPER); // the pinned calendar
        c.row(4, 4, 8, VINYL);
        dots(c, blend(PAPER, K, 0.45), [5, 6, 7, 6, 5, 8, 6, 7, 7, 8]);
        c.set(6, 3, C.brass);
        c.rect(22, 11, 24, 12, hex('#8a4f36')); // the dead plant
        dots(c, DEAD, [23, 10, 22, 9, 21, 10, 21, 11, 24, 9, 25, 10, 25, 11, 23, 8]);
        if (!used) return;
        for (let y = 3; y <= 12; y++)
          for (let x = 7; x <= 19; x++)
            if ((x + y) % 2 === 0 && c.get(x, y) !== PAPER && c.get(x, y) !== VINYL) c.set(x, y, blend(FAB, P.SCREENON, 0.5)); // the glow on the fabric
        c.rect(9, 5, 17, 11, BLACK); // the monitor
        screen(c, 10, 6, 16, 10, true);
        c.rect(12, 12, 14, 12, BLACK);
        cloth(
          c,
          [
            [19, -1],
            [26, -1],
            [27, 1],
            [27, 7],
            [24, 8],
            [23, 4],
            [21, 6],
            [19, 5],
          ],
          JACKET,
          [
            [23, 1, 23, 4],
            [25, 2, 25, 7],
          ],
        ); // a jacket thrown over the top
        c.row(-1, 19, 26, L(JACKET));
        c.set(21, 2, L(JACKET));
      },
      u: [0, 2, 0],
      s(c, used) {
        face(c, 3, 1, 17, 23, TRIM); // the return partition, flat on
        fuzz(c, 4, 2, 16, 12, mix(FAB, 0.9), 3);
        fuzz(c, 4, 15, 16, 22, mix(FAB, 0.72), 6);
        c.rect(13, 24, 16, 24, D(TRIM));
        c.rect(1, 1, 3, 24, TRIM); // the long one edge-on, at the corner post
        c.col(1, 1, 24, L(TRIM));
        c.col(3, 2, 23, D(TRIM));
        board(c, 4, 13, 14, 14, DESK); // the desk shelf end-on
        face(c, 5, 15, 13, 23, PED);
        if (!used) return;
        for (let y = 3; y <= 12; y++) for (let x = 9; x <= 16; x++) if ((x + y) % 2 === 0) c.set(x, y, blend(FAB, P.SCREENON, 0.5));
        c.rect(6, 5, 7, 11, BLACK); // the monitor from the side
        c.col(8, 6, 10, P.SCREENON);
        c.rect(5, 12, 8, 12, BLACK);
        cloth(
          c,
          [
            [0, -1],
            [5, -1],
            [6, 2],
            [6, 7],
            [4, 8],
            [0, 6],
          ],
          JACKET,
          [[4, 1, 4, 7]],
        );
        c.row(-1, 1, 4, L(JACKET));
      },
      sw: 19,
      su: [1, 2, 0],
    });
  }
  {
    const POT = hex('#8a4f36'),
      GREY = hex('#8f8f8c'),
      B1 = hex('#8a3a34'),
      B2 = hex('#3f5a6a'),
      B3 = hex('#c2b48a');
    /** The ladder seen from the front, turned by `a` about its right foot (a = 0: standing true). */
    const ladder = (c, a, ox, oy) => {
      const cs = Math.cos(a),
        sn = Math.sin(a),
        R = (x, y) => [ox + 11 + (x - 11) * cs - (y - 26) * sn, oy + 26 + (x - 11) * sn + (y - 26) * cs],
        ln = (x0, y0, x1, y1, col) => c.line(...R(x0, y0), ...R(x1, y1), col);
      [5, 11, 17, 23].forEach((y, i) => {
        ln(2, y, 10, y, L(ASH));
        if (i) ln(2, y + 1, 10, y + 1, ASH);
        if (i > 2) ln(2, y + 2, 10, y + 2, D(ASH));
      });
      ln(1, 1, 1, 26, ASH);
      ln(11, 1, 11, 26, D(ASH));
      return R;
    };
    add('bookshelf-ladder-leaning', {
      f(c, used) {
        if (used) {
          const R = ladder(c, 0.3, 0, 3);
          /* what was on it going over the side */
          const [px, py] = R(13, 9).map(Math.round);
          c.rect(px, py, px + 2, py + 1, POT);
          dots(c, C.leafLight, [px + 3, py - 1, px + 4, py, px + 3, py + 1]);
          dots(c, C.earth, [px - 1, py - 2, px + 1, py - 2]);
          c.rect(15, 28, 19, 28, B1); // books on the floor
          c.row(27, 16, 19, B3);
          c.rect(21, 27, 22, 28, B2);
          dots(c, B2, [17, 21, 18, 22]);
          dots(c, PAPER, [18, 21]);
          return dots(c, C.ash, [20, 8, 21, 10, 19, 17]);
        }
        ladder(c, 0, 0, 0);
        c.rect(5, 3, 6, 4, GREY); // a small pot
        dots(c, C.leafLight, [5, 2, 6, 1, 7, 2]);
        dots(c, C.moss, [6, 2, 4, 2]);
        c.col(3, 8, 10, B1); // paperbacks
        c.col(4, 7, 10, B3);
        c.col(5, 8, 10, B2);
        c.col(6, 8, 10, B1);
        c.rect(7, 14, 9, 16, POT); // a trailing plant
        c.row(14, 7, 9, L(POT));
        dots(c, C.leafLight, [7, 13, 8, 12, 9, 13, 10, 14, 10, 16, 9, 19]);
        dots(c, C.moss, [8, 13, 10, 15, 10, 17, 10, 18, 9, 20]);
        c.rect(3, 21, 7, 22, B2); // a stack of big books
        c.row(20, 3, 6, B3);
        c.row(21, 3, 7, B1);
        c.rect(9, 20, 10, 22, GREY);
      },
      us: [25, 31],
      s(c, used) {
        const lean = used ? 0.16 : 0.28,
          x0 = used ? 4 : 2;
        for (let y = 1; y <= 26; y++) c.set(x0 + Math.round((y - 1) * lean), y, y % 5 ? ASH : D(ASH)); // the rail
        [5, 11, 17, 23].forEach((y, i) => {
          const xr = x0 + Math.round((y - 1) * lean);
          c.row(y, x0 - 1, xr, L(ASH)); // each shelf deeper than the one above
          if (i > 1) c.row(y + 1, x0 - 1, xr, D(ASH));
        });
        const X = x0 - 1;
        c.rect(X, 3, X + 1, 4, GREY);
        dots(c, C.leafLight, [X, 2, X + 1, 1]);
        c.col(X, 8, 10, B1);
        c.col(X + 1, 7, 10, B3);
        c.rect(X, 21, X + 4, 22, B2);
        c.row(20, X, X + 3, B3);
        if (!used) {
          c.rect(X + 1, 14, X + 3, 16, POT);
          c.row(14, X + 1, X + 3, L(POT));
          return dots(c, C.leafLight, [X + 1, 13, X + 2, 12, X + 3, 13, X + 4, 15, X + 4, 18, X + 5, 19]);
        }
        c.rect(12, 16, 14, 17, POT); // the pot in the air
        dots(c, C.leafLight, [15, 15, 16, 16, 15, 18, 14, 14]);
        dots(c, C.earth, [11, 14, 12, 13, 10, 12]);
        dots(c, C.ash, [1, 4, 1, 9, 0, 14]);
        c.row(26, 12, 15, B1);
        c.row(25, 13, 15, B3);
      },
      sw: 12,
      su: [1, 0, 6],
    });
  }
  {
    const PAINT = hex('#423d48'), // scuffed black paint
      SCUFF = hex('#7a5a3c'),
      BAG = hex('#7a5236');
    const stool = (c) => {
      c.line(2, 3, 1, 16, PAINT);
      c.line(7, 3, 8, 16, PAINT);
      c.set(2, 3, L(PAINT));
      c.row(3, 3, 6, D(PAINT)); // the rail under the seat
      c.row(11, 1, 8, hex('#6a6a74')); // the iron foot ring
      c.set(1, 11, hex('#8a8a92'));
      c.set(4, 11, hex('#a2a2a8')); // worn bright where feet rest
      c.set(5, 11, hex('#a2a2a8'));
      c.row(1, 2, 7, L(L(PAINT)));
      c.row(2, 1, 8, PAINT);
      dots(c, SCUFF, [3, 1, 6, 2, 1, 14, 8, 9, 2, 6, 7, 5]);
    };
    add('kitchen-bar-stool-wood', {
      f(c, used) {
        stool(c);
        if (!used) return;
        cloth(
          c,
          [
            [0, 0],
            [5, 0],
            [5, 2],
            [3, 3],
            [3, 9],
            [0, 10],
          ],
          P.DENIM,
          [[2, 3, 2, 8]],
        ); // the jacket hung by its collar
        c.row(0, 0, 5, L(P.DENIM));
        c.set(1, 5, C.brass);
        c.col(-1, 3, 8, D(P.DENIM)); // a sleeve
        c.line(8, 1, 9, 5, D(BAG)); // the bag by its strap
        c.rect(8, 6, 10, 10, BAG);
        c.row(6, 8, 10, L(BAG));
        c.set(9, 8, C.brass);
      },
      u: [2, 1, 2],
      s(c, used) {
        stool(c);
        if (!used) return;
        c.rect(1, 0, 8, 7, P.DENIM); // the jacket's back
        c.row(0, 2, 7, L(P.DENIM));
        c.col(4, 1, 7, D(P.DENIM));
        c.row(8, 1, 8, D(P.DENIM));
        c.rect(0, 2, 0, 9, P.DENIM); // sleeves hanging
        c.rect(9, 2, 9, 9, D(P.DENIM));
        c.rect(-1, 6, -1, 9, BAG);
        c.set(-1, 5, D(BAG));
      },
      su: [2, 1, 2],
    });
  }
  {
    const SILVER = hex('#9a968a'), // weathered wood
      RED = hex('#a8443a'),
      FLASK = hex('#4f6a5a');
    const gingham = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c.set(x, y, (x + y) % 2 ? RED : x % 2 ? CHINA : blend(RED, CHINA, 0.5));
    };
    add('picnic-table-benches', {
      f(c, used) {
        for (const x of [7, 21]) {
          c.rect(x, 4, x + 1, 13, D(SILVER)); // the A-frames, end-on to us
          c.col(x, 4, 13, mix(SILVER, 0.82));
        }
        c.line(9, 7, 13, 4, D(SILVER)); // the braces
        c.line(20, 7, 16, 4, D(SILVER));
        board(c, 3, 2, 26, 3, SILVER);
        board(c, 1, 8, 28, 9, SILVER); // the near bench
        dots(c, D(D(SILVER)), [12, 8, 13, 8, 15, 8, 5, 2]); // initials
        dots(c, CHINA, [20, 2, 21, 2, 24, 8, 8, 2]); // bird droppings
        if (!used) return;
        gingham(c, 5, 1, 24, 5);
        c.rect(9, -3, 10, 0, FLASK); // the flask
        c.col(9, -3, 0, L(FLASK));
        c.row(-4, 9, 10, CHROME);
        c.row(0, 13, 16, CHINA); // paper plates
        c.row(0, 19, 22, CHINA);
        dots(c, hex('#b89a4a'), [14, -1, 15, -1]);
        dots(c, hex('#c9a43a'), [18, -4]); // a wasp
        dots(c, K, [19, -4]);
        dots(c, C.ash, [18, -5]);
      },
      u: [0, 6, 0],
      s(c, used) {
        c.line(8, 4, 4, 13, D(SILVER));
        c.line(9, 4, 5, 13, SILVER);
        c.line(14, 4, 18, 13, D(SILVER));
        c.line(13, 4, 17, 13, SILVER);
        c.row(4, 6, 16, D(SILVER));
        board(c, 5, 2, 17, 3, SILVER);
        c.row(9, 1, 21, D(SILVER)); // the beam both benches sit on
        c.rect(1, 7, 5, 8, SILVER);
        c.row(7, 1, 5, L(SILVER));
        c.rect(17, 7, 21, 8, SILVER);
        c.row(7, 17, 21, L(SILVER));
        dots(c, CHINA, [3, 7, 12, 2]);
        if (!used) return;
        gingham(c, 5, 1, 17, 3);
        gingham(c, 4, 2, 5, 6); // hanging off the ends
        gingham(c, 17, 2, 18, 6);
        c.rect(8, -3, 9, 0, FLASK);
        c.col(8, -3, 0, L(FLASK));
        c.row(-4, 8, 9, CHROME);
        c.row(0, 12, 15, CHINA);
        dots(c, hex('#c9a43a'), [13, -4]);
        dots(c, K, [14, -4]);
        dots(c, C.ash, [13, -5]);
      },
      sw: 23,
      su: [0, 6, 0],
    });
  }
};
