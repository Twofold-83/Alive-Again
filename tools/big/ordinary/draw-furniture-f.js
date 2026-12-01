/* Ordinary: furniture, part f — out of doors (lawn, café, park), the church, then old pieces: bed steps, a step
 * chest, a lacquer screen, a sea chest, country and study tables. Carcases are shapes; slats, carving, cloth,
 * painting and the small things left on them are pixels. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, face, panel, drawer, legs, tleg, planksV, planksH, cabSide, hollow, flame, wisp, cloth } = H;
  const OAK = hex('#6e5232'),
    MAH = hex('#6a3528'),
    PINE = hex('#b08a58'),
    TEAK = hex('#8a7a5c'), // teak gone silver-brown out of doors
    ELM = hex('#4f3a2a'), // dark elm
    BR = C.brass,
    IRON = C.iron,
    CHINA = hex('#cfcabb'),
    PAPER = C.paper,
    WAX = hex('#cfc6a4'),
    STRAW = hex('#b89a58'),
    MARBLE = hex('#b9b6b0');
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

  /* ---------- out of doors ---------- */
  {
    const GREEN = hex('#55705a'), // peeling green paint
      BARE = hex('#9a8a68'),
      LEMON = hex('#c9c08a');
    const hat = (c, x, y) => {
      c.row(y, x, x + 6, STRAW); // the brim
      c.row(y - 1, x + 2, x + 4, L(STRAW));
      c.row(y - 2, x + 2, x + 4, L(STRAW));
      c.row(y - 1, x + 2, x + 4, hex('#5a2f34')); // the band
      c.set(x + 6, y, D(STRAW));
    };
    const glass = (c, x, y) => {
      c.col(x, y - 1, y, LEMON);
      c.set(x, y - 2, C.glassLight);
    };
    add('lawn-chair-slatted-wide', {
      f(c, used) {
        const tops = [4, 2, 1, 2, 4];
        tops.forEach((t, i) => {
          const x = 1 + i * 3;
          c.rect(x, t, x + 1, 10, GREEN); // the fanned back
          c.col(x, t, 10, L(GREEN));
          c.set(x, t, L(L(GREEN)));
        });
        dots(c, BARE, [2, 6, 4, 4, 8, 3, 7, 7, 10, 5, 13, 8, 11, 9]);
        c.row(8, 0, 3, L(GREEN)); // the broad arms, edge on
        c.row(8, 11, 14, L(GREEN));
        c.set(0, 8, null);
        c.rect(2, 11, 12, 12, mix(GREEN, 1.1)); // the seat
        c.row(11, 2, 12, L(GREEN));
        dots(c, BARE, [5, 11, 6, 11, 9, 12]);
        c.row(13, 3, 11, D(GREEN));
        legs(c, [1, 12], 9, 18, GREEN);
        c.rect(1, 9, 2, 10, GREEN);
        if (!used) return;
        hat(c, 4, 10);
        glass(c, 13, 7);
      },
      s(c, used) {
        c.line(6, 14, 2, 1, GREEN); // the back, leaning
        c.line(7, 14, 3, 1, L(GREEN));
        c.line(8, 14, 4, 2, D(GREEN));
        c.line(14, 10, 3, 17, GREEN); // the seat rail sloping to the ground
        c.line(14, 11, 4, 18, D(GREEN));
        c.row(10, 8, 14, L(GREEN));
        c.rect(13, 9, 14, 18, GREEN); // the front leg
        c.col(13, 9, 18, L(GREEN));
        c.row(8, 4, 16, L(L(GREEN))); // the wide arm
        c.row(9, 5, 15, D(GREEN));
        dots(c, BARE, [8, 8, 9, 8, 13, 13, 4, 6, 9, 13]);
        if (!used) return;
        hat(c, 7, 10);
        glass(c, 13, 7);
      },
      sw: 18,
    });
  }
  {
    const pal = { g: hex('#4f6a54'), G: hex('#6a8a6c'), d: hex('#3a5040'), r: C.rust, m: MARBLE, M: L(MARBLE), i: IRON, I: L(IRON) };
    const FRONT = [
      '.GGGGGG.',
      'G......g',
      'G.gGGg.g',
      'G.g..g.g',
      'G..gg..g',
      'G.g..g.g',
      'G.gggg.g',
      'G......g',
      'GGgGgGgg',
      'gdgdgdgd',
      'g......g',
      'g......g',
      'grgggggg',
      'g......g',
      'g......g',
      'g......d',
    ];
    const SIDE = [
      '.G......',
      '.G......',
      '.G......',
      '.G......',
      '.g......',
      '.g......',
      '.g......',
      '.g......',
      '.GGGGGGg',
      '.gd...gd',
      '..g..g..',
      '...gg...',
      '...gg...',
      '..g..g..',
      '.g....g.',
      'g......d',
    ];
    /** The little café table it leans on: a round marble top on an iron stem. */
    const cafe = (c, x) => {
      art(
        c,
        x,
        5,
        [
          'MMMMMMMMM',
          'immmmmmmi',
          '....I....',
          '....i....',
          '....i....',
          '....i....',
          '....i....',
          '....i....',
          '....i....',
          '....i....',
          '...iii...',
          '..i.i.i..',
          '.I..i..i.',
        ],
        pal,
      );
    };
    add('bistro-chair-folding-iron', {
      f(c, used) {
        if (!used) {
          art(c, 1, 1, FRONT, pal);
          return dots(c, pal.r, [1, 4, 8, 11, 4, 9]); // rust through the paint
        }
        cafe(c, 8);
        /* folded flat, leaning on it: the back and the seat one behind the other */
        art(
          c,
          1,
          2,
          [
            '.GGGG.',
            'G....g',
            'G.gg.g',
            'G.gg.g',
            'G....g',
            'GGGGGg',
            'GgGgGg',
            'GgGgGg',
            'GgGgGg',
            'Gddddg',
            'G....g',
            'GGGGGg',
            'G....g',
            'G....g',
            'G....g',
            'G....d',
          ],
          pal,
        );
        c.set(3, 10, pal.r);
      },
      us: [19, 19],
      s(c, used) {
        if (!used) return art(c, 1, 1, SIDE, pal);
        cafe(c, 7);
        c.line(2, 17, 6, 3, pal.g); // folded: one flat thing against the table's edge
        c.line(3, 17, 7, 3, pal.G);
        c.set(4, 12, pal.r);
      },
      sus: [18, 19],
    });
  }
  {
    const SLAT = TEAK,
      DEADF = hex('#6a5a3c');
    const flowers = (c, x, y, fresh) => {
      /* a bunch standing up from x, y, cable-tied */
      c.col(x + 1, y - 1, y, fresh ? C.leafLight : DEADF);
      c.set(x + 1, y + 1, hex('#1e1b24')); // the tie
      const cols = fresh ? [hex('#c08a88'), hex('#d2c070'), CHINA, hex('#a8443a')] : [DEADF, D(DEADF), hex('#8a7a54'), DEADF];
      dots(c, cols[0], [x, y - 2, x + 2, y - 3]);
      dots(c, cols[1], [x + 1, y - 3]);
      dots(c, cols[2], [x + 2, y - 2, x, y - 3]);
      dots(c, cols[3], [x + 1, y - 2]);
      if (fresh) dots(c, C.leaf, [x, y - 1, x + 2, y - 1]);
    };
    add('park-bench-plaque', {
      f(c, used) {
        for (const y of [2, 4, 6]) {
          c.row(y, 2, 27, y === 2 ? L(SLAT) : SLAT); // the slatted back
          c.row(y + 1, 2, 27, mix(SLAT, 0.42));
        }
        c.row(1, 2, 27, SLAT);
        c.row(2, 13, 16, BR); // the plaque
        c.set(14, 2, L(BR));
        legs(c, [2, 14, 26], 9, 14, D(SLAT));
        for (const x of [1, 27]) {
          c.rect(x, 5, x + 1, 14, SLAT); // the arm ends
          c.col(x, 5, 14, x === 1 ? L(SLAT) : D(SLAT));
          c.row(5, x - (x === 1 ? 0 : 1), x + (x === 1 ? 2 : 1), L(SLAT));
        }
        board(c, 1, 8, 28, 9, SLAT); // the seat
        c.row(10, 3, 26, D(SLAT));
        dots(c, D(SLAT), [8, 8, 15, 8, 22, 8]);
        flowers(c, 26, 4, used);
        if (!used) return;
        c.rect(7, 6, 8, 7, CHINA); // a paper cup
        c.row(6, 7, 8, L(CHINA));
        c.rect(17, 7, 22, 7, PAPER); // a folded newspaper
        c.row(6, 17, 22, L(PAPER));
        dots(c, blend(PAPER, K, 0.5), [18, 7, 20, 7, 21, 7]);
      },
      s(c, used) {
        c.line(3, 1, 2, 9, SLAT); // the back in profile
        c.line(4, 1, 3, 9, D(SLAT));
        c.set(3, 1, L(SLAT));
        c.rect(2, 10, 3, 14, D(SLAT));
        board(c, 3, 8, 10, 9, SLAT);
        c.row(5, 3, 11, L(SLAT)); // the arm
        c.rect(10, 6, 11, 14, SLAT);
        c.col(10, 6, 14, L(SLAT));
        c.row(12, 4, 9, D(SLAT));
        flowers(c, 6, 4, used);
        if (!used) return;
        c.rect(5, 6, 6, 7, CHINA);
      },
      sw: 14,
    });
  }
  {
    const RUSH = hex('#a8904e'),
      HASS = hex('#6b2332'),
      BOOK = hex('#3a2a34');
    const hassock = (c, x0, x1) => {
      c.rect(x0, 16, x1, 18, HASS);
      c.row(15, x0 + 1, x1 - 1, L(HASS));
      c.row(18, x0, x1, D(HASS));
      for (let x = x0 + 1; x < x1; x += 2) c.set(x, 17, C.gold);
    };
    add('church-chair-rush', {
      f(c, used) {
        legs(c, [1, 7], 3, 18, OAK);
        c.rect(1, 1, 8, 2, OAK); // the top rail
        c.row(1, 2, 7, L(OAK));
        c.set(1, 1, null);
        c.set(8, 1, null);
        c.row(5, 3, 6, OAK);
        c.row(7, 3, 6, D(OAK));
        c.rect(1, 9, 8, 10, RUSH); // the rush seat, woven to the middle
        dots(c, D(RUSH), [2, 9, 3, 10, 7, 9, 6, 10]);
        c.row(9, 4, 5, L(RUSH));
        c.row(11, 2, 7, D(OAK));
        c.row(14, 3, 6, D(OAK));
        c.row(16, 3, 6, OAK);
        c.row(13, 9, 9, IRON); // the bar to the next chair
        if (used) hassock(c, 2, 7);
      },
      s(c, used) {
        c.rect(3, 1, 4, 18, OAK); // the back post
        c.col(3, 1, 18, L(OAK));
        c.set(3, 1, null);
        c.rect(4, 9, 9, 10, RUSH);
        c.row(9, 4, 9, L(RUSH));
        dots(c, D(RUSH), [5, 10, 7, 10]);
        c.rect(8, 11, 9, 18, OAK);
        c.col(9, 11, 18, D(OAK));
        c.row(14, 5, 7, D(OAK));
        c.row(16, 5, 7, OAK);
        face(c, 1, 5, 2, 8, mix(OAK, 0.85)); // the little box for the hymn book
        c.row(8, 1, 2, D(OAK));
        if (!used) return;
        c.rect(1, 3, 2, 5, BOOK);
        c.col(1, 3, 5, hex('#8a3a34'));
        c.set(2, 3, C.gold);
        hassock(c, 11, 15);
      },
      sw: 11,
      su: [0, 0, 6],
    });
  }

  /* ---------- the bedroom of an old house ---------- */
  {
    const HIDE = hex('#3f4f3c'), // green leather treads
      RISE = mix(MAH, 1.05);
    add('bed-steps-mahogany', {
      f(c, used) {
        face(c, 1, 8, 10, 10, RISE);
        c.row(7, 1, 10, HIDE);
        face(c, 1, 5, 10, 6, RISE);
        face(c, 1, 2, 10, 3, RISE);
        c.row(1, 1, 10, L(HIDE));
        c.row(6, 2, 9, BR); // the stair rods
        c.row(3, 2, 9, BR);
        panel(c, 3, 8, 8, 9, MAH);
        dots(c, D(MAH), [1, 10, 10, 10]);
        if (!used) return c.row(4, 1, 10, HIDE);
        hollow(c, 1, 4, 10, 5, MAH); // the middle tread lifted: the well
        c.rect(4, 4, 7, 5, CHINA); // ...and the pot in it
        c.row(4, 4, 7, L(CHINA));
        c.set(8, 4, CHINA);
        c.set(5, 5, hex('#6a7c9a'));
        face(c, 1, -1, 10, 3, mix(MAH, 0.8)); // the tread standing on its hinge
        c.row(-1, 1, 10, HIDE);
        dots(c, BR, [2, 3, 9, 3]);
      },
      u: [0, 3, 0],
      s(c, used) {
        face(c, 1, 8, 10, 10, RISE);
        face(c, 4, 5, 10, 7, RISE);
        face(c, 7, 2, 10, 4, RISE);
        c.col(10, 2, 10, D(MAH));
        c.row(7, 1, 3, HIDE);
        c.row(1, 7, 10, L(HIDE));
        dots(c, BR, [4, 7, 7, 4]);
        dots(c, D(MAH), [1, 10, 10, 10]);
        if (!used) return c.row(4, 4, 6, HIDE);
        hollow(c, 4, 4, 6, 5, MAH);
        dots(c, CHINA, [4, 4, 5, 4]);
        c.line(6, 4, 7, 0, mix(MAH, 0.8)); // the tread up
        c.line(5, 3, 6, -1, HIDE);
      },
      su: [0, 3, 0],
    });
  }
  {
    const FACE = mix(ELM, 1.25),
      HANDLE = hex('#1c1a20'),
      LINENS = hex('#b9b4a0');
    const dr = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, FACE);
      c.row(y0, x0, x1, L(FACE));
      c.row(y1, x0, x1, D(FACE));
      const y = (y0 + y1) >> 1,
        m = (x0 + x1) >> 1;
      c.row(y, m - 1, m + (x1 - x0 > 6 ? 1 : 0), HANDLE);
    };
    add('tansu-step-chest', {
      f(c, used) {
        /* four boxes of six rows each, one shorter than the next: a stair */
        face(c, 1, 19, 22, 24, ELM);
        face(c, 7, 13, 22, 18, ELM);
        face(c, 12, 7, 22, 12, ELM);
        face(c, 17, 1, 22, 6, ELM);
        dr(c, 2, 20, 6, 23);
        dr(c, 8, 20, 15, 21);
        dr(c, 8, 22, 15, 23);
        dr(c, 8, 14, 10, 17);
        dr(c, 13, 8, 21, 9);
        dr(c, 13, 10, 21, 11);
        dr(c, 18, 2, 21, 3);
        dr(c, 18, 4, 21, 5);
        /* the cupboard with two sliding doors */
        const door = (x0, x1) => {
          panel(c, x0, 14, x1, 23, FACE);
          planksV(c, x0 + 1, 15, x1, 22, mix(ELM, 0.9), 2);
          c.col(x0 === 12 ? x1 - 1 : x0 + 1, 18, 19, HANDLE);
        };
        if (!used) dr(c, 17, 20, 21, 23);
        door(17, 21);
        c.rect(17, 20, 21, 23, null);
        panel(c, 17, 14, 21, 23, FACE);
        planksV(c, 18, 15, 21, 22, mix(ELM, 0.9), 2);
        c.col(18, 18, 19, HANDLE);
        dots(c, HANDLE, [1, 19, 7, 13, 12, 7, 17, 1, 22, 24, 1, 24]); // iron corners
        if (!used) return door(12, 16);
        hollow(c, 12, 14, 16, 23, ELM); // a door slid back
        c.row(19, 12, 16, D(ELM));
        c.rect(13, 16, 15, 18, LINENS); // folded linen
        c.row(17, 13, 15, D(LINENS));
        c.rect(13, 21, 15, 23, hex('#6a7c8a')); // a bowl and a jar
        c.row(21, 13, 15, hex('#8a9aa4'));
        pulled(c, 13, 8, 21, 9, FACE, 2, HANDLE); // a drawer in a step pulled open
        c.row(9, 14, 17, LINENS);
      },
      s(c, used) {
        face(c, 1, 1, 10, 24, ELM); // the high end: a flat dark wall
        planksH(c, 2, 1, 9, 24, mix(ELM, 0.8), 6);
        c.col(5, 2, 23, mix(ELM, 0.9));
        dots(c, HANDLE, [1, 1, 10, 1, 1, 24, 10, 24]);
        if (!used) return;
        c.rect(11, 8, 13, 11, FACE); // a drawer sticking out of the front
        c.row(8, 11, 13, L(FACE));
        c.row(11, 11, 13, D(FACE));
        c.set(13, 7, LINENS);
        c.set(12, 7, LINENS);
      },
      sw: 12,
      su: [0, 0, 4],
    });
  }
  {
    const LAC = hex('#2c2428'), // black lacquer
      LACL = hex('#3d3238'),
      GOWN = hex('#7a4a5a'),
      pal = { m: hex('#8a7444'), t: hex('#4f6a62'), b: hex('#b9a880'), r: hex('#8a3a2c'), g: hex('#4a5e36'), w: hex('#6a7c84'), p: hex('#7a4a34') };
    const PAINTED = [
      '....b.......................',
      '..b...b..........m..........',
      '................mmm.....b...',
      '.......m.......mmtmm...b.b..',
      '......mmm.....mmttmmm.......',
      '.....mmtmm...mmttttmmm......',
      '....mmttmmm.mmtttttttmm.....',
      '..rmmtttttmmmttttttttmmm....',
      '.rrr.....................p..',
      '..r.....ggg.............ppp.',
      '.......ggggg....ww.......p..',
      '..www...ggg....wwww.....ppp.',
      '.wwwww..........ww..........',
    ];
    /** Leaves standing in a zigzag from x0: wd = how wide each one looks; the painting is squeezed to fit. */
    const leaves = (c, x0, wd, n = 6) => {
      const total = wd * n;
      for (let i = 0; i < n; i++)
        for (let k = 0; k < wd; k++) {
          const x = x0 + i * wd + k,
            t = wd > 1 ? k / (wd - 1) : 0,
            off = Math.round(i % 2 ? t : 1 - t),
            col = i % 2 ? LAC : LACL;
          c.col(x, 1 + off, 25 + off, col);
          c.set(x, 1 + off, L(col));
          if (k === 0 && i)
            c.col(x, 2 + off, 25 + off, D(LAC)); // the fold
          else {
            c.set(x, 3 + off, pal.m); // the gilt borders
            c.set(x, 23 + off, pal.m);
          }
          const sx = Math.floor(((i * wd + k) * 28) / total);
          PAINTED.forEach((line, j) => {
            const p = pal[line[sx]];
            if (p && !(k === 0 && i)) c.set(x, 7 + j + off, i % 2 ? mix(p, 0.85) : p);
          });
        }
    };
    const gown = (c, x0, x1) => {
      cloth(
        c,
        [
          [x0, -1],
          [x1, -1],
          [x1 + 1, 2],
          [x1, 12],
          [x1 - 2, 14],
          [x0 + 2, 9],
          [x0, 10],
        ],
        GOWN,
        [
          [x0 + 2, 1, x0 + 2, 8],
          [x1 - 2, 1, x1 - 2, 12],
        ],
      );
      c.row(-1, x0, x1, L(GOWN));
      dots(c, C.gold, [x0 + 1, 3, x1 - 1, 5, x0 + 3, 6, x1 - 1, 10]);
    };
    add('coromandel-screen-lacquer', {
      f(c, used) {
        if (!used) {
          leaves(c, 1, 5, 2);
          c.clearRect(1, 0, 28, 27);
          for (let i = 0; i < 6; i++) void i;
          return leaves6(c);
        }
        leaves(c, 1, 3);
        gown(c, 8, 16);
      },
      us: [20, 30],
      s(c, used) {
        leaves(c, 1, 2);
        if (used) gown(c, 3, 10);
      },
      sw: 14,
      su: [0, 2, 0],
    });
    function leaves6(c) {
      /* the six leaves spread wide: 5, 4, 5, 5, 4, 5 pixels */
      const wds = [5, 4, 5, 5, 4, 5];
      let x = 1;
      wds.forEach((wd, i) => {
        for (let k = 0; k < wd; k++, x++) {
          const t = k / (wd - 1),
            off = Math.round(i % 2 ? t : 1 - t),
            col = i % 2 ? LAC : LACL;
          c.col(x, 1 + off, 25 + off, col);
          c.set(x, 1 + off, L(col));
          if (k === 0 && i) c.col(x, 2 + off, 25 + off, D(LAC));
          else {
            c.set(x, 3 + off, pal.m);
            c.set(x, 23 + off, pal.m);
          }
          PAINTED.forEach((line, j) => {
            const p = pal[line[x - 1]];
            if (p && !(k === 0 && i)) c.set(x, 7 + j + off, i % 2 ? mix(p, 0.85) : p);
          });
        }
      });
    }
  }
  {
    const GREEN = hex('#34503f'),
      ROPE = hex('#b8a476'),
      SKY = hex('#8a9aa0'),
      SEA = hex('#3f5a66'),
      JERSEY = hex('#2c344e');
    add('sea-chest-rope-handles', {
      f(c, used) {
        c.poly(
          [
            [3, 3],
            [16, 3],
            [18, 11],
            [1, 11],
          ],
          GREEN,
        ); // sloping sides
        c.row(3, 3, 16, D(GREEN));
        c.line(3, 3, 1, 11, L(GREEN));
        c.row(10, 1, 18, mix(GREEN, 0.85)); // the skirt
        c.row(11, 1, 18, D(GREEN));
        dots(c, CHINA, [7, 6, 7, 7, 8, 6, 8, 8, 11, 6, 11, 7, 11, 8, 12, 8]); // initials, painted
        c.set(9, 4, IRON); // the lock
        c.set(10, 4, IRON);
        dots(c, ROPE, [2, 5, 2, 6, 17, 5, 17, 6]); // the rope beckets
        dots(c, C.rust, [5, 9, 14, 5]);
        if (!used) {
          c.rect(2, 1, 17, 2, mix(GREEN, 1.1));
          c.row(1, 2, 17, L(GREEN));
          return;
        }
        hollow(c, 3, 2, 16, 2, GREEN);
        c.rect(5, 1, 9, 2, JERSEY); // a rolled jersey
        c.row(1, 5, 9, L(JERSEY));
        dots(c, D(JERSEY), [6, 2, 8, 2]);
        c.row(2, 12, 14, hex('#5a3a28')); // a pipe
        c.set(14, 1, hex('#5a3a28'));
        face(c, 2, -8, 17, 0, GREEN); // the lid up: the ship painted inside it
        c.rect(3, -7, 16, -4, SKY);
        c.rect(3, -3, 16, -1, SEA);
        dots(c, L(SEA), [4, -2, 6, -1, 13, -2, 15, -1]);
        c.row(-3, 7, 12, hex('#3a2a24')); // the hull
        c.set(13, -4, hex('#3a2a24'));
        c.rect(8, -6, 9, -4, CHINA); // sails
        c.rect(11, -7, 12, -4, CHINA);
        c.set(10, -5, L(CHINA));
        dots(c, D(CHINA), [9, -4, 12, -4]);
        c.set(13, -7, hex('#8a3a34')); // a pennant
      },
      u: [0, 10, 0],
      s(c, used) {
        c.poly(
          [
            [3, 3],
            [9, 3],
            [11, 11],
            [1, 11],
          ],
          GREEN,
        );
        c.row(3, 3, 9, D(GREEN));
        c.line(3, 3, 1, 11, L(GREEN));
        c.row(10, 1, 11, mix(GREEN, 0.85));
        c.row(11, 1, 11, D(GREEN));
        c.row(5, 4, 8, mix(GREEN, 1.25)); // the cleat
        dots(c, ROPE, [4, 6, 4, 7, 5, 8, 6, 8, 7, 8, 8, 7, 8, 6]); // the knotted rope handle
        if (!used) {
          c.rect(2, 1, 10, 2, mix(GREEN, 1.1));
          return c.row(1, 2, 10, L(GREEN));
        }
        hollow(c, 3, 2, 9, 2, GREEN);
        c.rect(5, 1, 8, 2, JERSEY);
        c.row(1, 5, 8, L(JERSEY));
        c.line(3, 1, 2, -8, GREEN); // the lid edge-on
        c.line(4, 1, 3, -8, SKY);
        c.set(4, -1, SEA);
        c.set(4, -2, SEA);
      },
      sw: 13,
      su: [0, 10, 0],
    });
  }
};
