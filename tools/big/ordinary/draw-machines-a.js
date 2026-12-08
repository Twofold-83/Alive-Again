/* Ordinary: machines, part a — the wash house (coppers, mangles, irons, airers), the wool room (knitting, winding,
 * carding, weaving, rope) and the small cranks clamped to a kitchen table. Bodies and frames are shapes; handles,
 * cranks and cloth are pixel art. "Used" is the thing working: a fire lit, a crank thrown over, linen coming through. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend, canvas } = kit;
  const { P, D, L, art, dots, board, bricks, wisp, motion, planksV } = H;

  const WASH = hex('#b4ae9e'), // whitewash gone grey
    SOOT = hex('#5a544e'),
    VERD = hex('#5f8a78'),
    GREYW = hex('#8f8672'), // wood greyed with water
    WET = hex('#9aa0a0'), // grey washing
    WATER = hex('#7f98a0'),
    SUDS = C.white,
    BLUEF = hex('#6fa0d0'), // a gas flame
    GREENP = hex('#4f6a52'); // chipped green paint on cast iron

  /** A flywheel that keeps what is behind it: a rim, four spokes and a hub; blur: spinning. cx, cy whole numbers. */
  const fly = (c, cx, cy, r, col, blur, hub = C.steel) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + 0.3 && d > r - 0.8) c.set(x, y, x <= cx && y <= cy ? L(col) : col);
        else if (d <= r - 0.8) {
          if (blur) (x + y) % 2 === 0 && c.set(x, y, C.ash);
          else if (x === cx || y === cy) c.set(x, y, D(col));
        }
      }
    c.set(cx, cy, hub);
  };
  /** Draw on a canvas of its own and put it down tipped: every column slides down by k per pixel left of the middle. */
  const tipped = (c, w, h, draw, k, ox, oy) => {
    const t = canvas(w, h);
    draw(t);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = t.get(x, y);
        if (p) c.set(x + ox, y + oy + Math.round((w / 2 - x) * k), p);
      }
  };

  /* ---------- the wash house ---------- */

  add('copper-wash-boiler-brick', {
    f(c, used) {
      bricks(c, 1, 4, 14, 14, WASH, 3);
      c.row(4, 1, 14, L(WASH));
      c.col(1, 4, 14, L(WASH));
      c.speckle(3, 7, 12, 14, SOOT, 5, 2); // soot round the fire door
      c.row(3, 2, 13, P.COPPER); // the rim of the copper
      dots(c, VERD, [4, 3, 11, 3]);
      c.set(2, 3, L(P.COPPER));
      c.rect(5, 9, 10, 13, C.ironDark); // the fire door
      c.row(9, 5, 10, C.iron);
      if (!used) {
        c.rect(6, 10, 9, 12, C.iron);
        c.set(9, 11, C.steel);
        c.row(2, 2, 13, C.woodPale); // the wooden lid and its handle
        dots(c, D(C.woodPale), [5, 2, 9, 2]);
        c.row(1, 7, 8, C.wood);
        return;
      }
      c.rect(6, 10, 9, 13, C.flame);
      c.rect(7, 11, 8, 13, C.flameLight);
      dots(c, C.red, [6, 10, 9, 11]);
      c.row(2, 2, 13, WATER);
      art(c, 3, 0, ['..ggg...G.', '.gGGgg.GGg', 'gGggGgggGg'], { g: WET, G: L(WET) }); // washing heaving
      c.line(9, 1, 12, -3, C.woodLight); // the copper stick
      wisp(c, 4, -2, 3);
      wisp(c, 7, -3, 3);
      c.set(2, 1, SUDS);
    },
    u: [0, 6, 0],
    s(c, used) {
      bricks(c, 1, 4, 11, 14, WASH, 5);
      c.row(4, 1, 11, L(WASH));
      c.col(1, 4, 14, L(WASH));
      c.speckle(1, 8, 5, 14, SOOT, 4, 2);
      c.row(3, 2, 10, P.COPPER);
      c.set(7, 3, VERD);
      c.rect(12, 1, 13, 14, C.iron); // the flue up the back
      c.col(12, 1, 14, L(C.iron));
      c.row(5, 12, 13, C.ironDark);
      c.row(10, 12, 13, C.ironDark);
      c.col(1, 9, 13, used ? C.flame : C.ironDark); // the fire door, edge on at the front
      if (!used) {
        c.row(2, 2, 10, C.woodPale);
        c.set(6, 1, C.wood);
        return;
      }
      c.row(2, 2, 10, WATER);
      art(c, 2, 0, ['..gg..G..', '.gGGgGGg.', 'gGggGggGg'], { g: WET, G: L(WET) });
      wisp(c, 3, -1, 4);
      wisp(c, 6, -2, 4);
      wisp(c, 9, -1, 3);
      dots(c, C.flame, [-1, 12, -2, 14, 0, 14]); // firelight on the floor
      dots(c, C.flameLight, [-1, 14, 0, 11]);
    },
    su: [3, 6, 0],
  });

  {
    const O = P.OAK;
    const tubOn = (c, lx0, lx1) => {
      c.rect(lx0, 14, lx0 + 1, 16, D(O)); // legs
      c.rect(lx1, 14, lx1 + 1, 16, D(O));
      c.col(lx0, 14, 16, O);
      c.col(lx1, 14, 16, O);
      c.rect(2, 7, 11, 13, O); // the barrel, swollen in the middle
      c.rect(1, 8, 12, 12, O);
      planksV(c, 1, 7, 12, 13, D(O), 3);
      c.col(1, 8, 12, L(O));
      c.row(8, 1, 12, C.iron); // hoops
      c.row(12, 1, 12, C.iron);
      dots(c, C.rust, [4, 9, 9, 13, 5, 13]);
      c.row(6, 1, 12, L(O)); // the lid
      c.row(5, 3, 10, O);
    };
    add('washing-machine-hand-crank-tub', {
      f(c, used) {
        tubOn(c, 2, 10);
        c.oval(4, 1, 7, 4, C.iron); // the cog, toothed, and its pinion
        dots(c, L(C.iron), [4, 1, 7, 1, 4, 4, 7, 4]);
        dots(c, C.steel, [5, 2]);
        c.rect(8, 3, 9, 4, C.ironDark);
        if (!used) {
          c.row(2, 6, 10, C.ironDark); // the crank
          c.col(11, 1, 2, C.woodPale);
          return;
        }
        c.line(5, 3, 2, 3, C.ironDark); // thrown over
        c.col(1, 2, 3, C.woodPale);
        motion(c, [[11, 1, 12, 2]]);
        dots(c, SUDS, [1, 7, 0, 7, 0, 8, 3, 7, 3, 8, 7, 7, 12, 7, 13, 7, 13, 8, 12, 9, 6, 9, 0, 10]); // suds from under the lid
        dots(c, WATER, [0, 9, 13, 10, 7, 8, 3, 9]);
      },
      u: [1, 0, 1],
      s(c, used) {
        tubOn(c, 3, 9);
        c.rect(7, 2, 8, 4, C.iron); // the cog edge on
        c.col(8, 2, 4, C.ironDark);
        c.set(7, 1, L(C.iron));
        c.row(3, 4, 6, C.ironDark); // the crank sticks out at the front
        if (!used) {
          c.col(3, 1, 3, C.woodPale);
          return;
        }
        c.col(3, 3, 5, C.woodPale);
        motion(c, [[1, 1, 2, 1]]);
        dots(c, SUDS, [1, 7, 0, 7, 0, 8, 0, 9, 2, 7, 2, 9, 5, 7, 5, 8, 9, 7, 12, 7, 13, 7, 13, 9, 4, 10, 4, 11, 1, 10, 1, 13, 0, 13]);
        dots(c, WATER, [0, 11, 5, 9, 13, 10]);
      },
      su: [1, 0, 1],
    });
  }

  {
    const pal = { w: GREYW, l: L(GREYW), d: D(GREYW), r: hex('#6f6656'), h: C.woodLight, g: WET, G: L(WET), a: WATER, s: SUDS };
    const LONG = [
      '............h.',
      '............h.',
      '............h.',
      'llllllllllllhl',
      'wwwwwwwwwwwwhw',
      '.wwdwwwdwwwdw.',
      '.wwwwwwwwwwww.',
      '..dddddddddd..',
      '..w........w..',
      'r.w........w.r',
      '.rrr......rrr.',
      '....rrrrrr....',
    ];
    const END = [
      '...h....',
      '...h....',
      '...h....',
      'llllllll',
      'wwwhwwww',
      '.wdwwdw.',
      '.wwwwww.',
      '..dddd..',
      '..w..w..',
      'r.w..w.r',
      '.rrrrrr.',
      '...rr...',
    ];
    add('rocker-washer-cradle', {
      f(c, used) {
        if (!used) return art(c, 1, 1, LONG, pal);
        /* rocked over to the left: the water and the sheets run to the low end, the handle is pushed over */
        tipped(
          c,
          14,
          12,
          (t) =>
            art(
              t,
              0,
              0,
              LONG.map((l, i) => (i < 3 ? '..............' : i < 5 ? l.replace('h', i === 3 ? 'l' : 'w') : l)),
              pal,
            ),
          0.3,
          3,
          2,
        );
        c.line(15, 3, 18, 0, C.woodLight);
        art(c, 1, 3, ['...gG......', '.aGggGa....', 'sagGgaaGg..', 'a..........', 's..........'], pal);
        dots(c, WATER, [1, 10, 2, 12]);
      },
      us: [20, 16],
      s(c, used) {
        if (!used) return art(c, 1, 1, END, pal);
        tipped(c, 8, 12, (t) => art(t, 0, 0, END, pal), 0.3, 3, 1);
        art(c, 2, 4, ['.aGg....', 'sagGa...', 'a.......', 's.......'], pal);
        dots(c, WATER, [2, 10, 1, 12]);
      },
      sw: 10,
      sus: [14, 15],
    });
  }

  add('box-mangle-stones', {
    f(c, used) {
      const O = hex('#4a3a2e'), // oak worn black with hands
        bx = used ? 3 : 7;
      c.rect(1, 2, 2, 16, O); // the frame: two posts, a top rail, the bed, a stretcher
      c.rect(20, 2, 21, 16, O);
      c.col(1, 2, 16, L(O));
      c.col(20, 2, 16, L(O));
      c.rect(1, 2, 21, 3, O);
      c.row(2, 1, 21, L(O));
      board(c, 1, 11, 21, 12, O);
      c.row(15, 3, 19, D(O));
      c.rect(bx, 5, bx + 11, 8, L(O)); // the box
      c.row(5, bx, bx + 11, L(L(O)));
      c.row(8, bx, bx + 11, O);
      c.col(bx + 5, 6, 7, O);
      art(c, bx + 1, 4, ['SsS.sSsS.s'], { s: C.stone, S: C.stoneLight }); // its load of stones
      for (const rx of [bx + 1, bx + 8]) {
        const wound = used && rx === bx + 8;
        c.rect(rx, 9, rx + 1, 10, wound ? P.LINEN : C.woodPale); // rollers
        c.set(rx + 1, 10, wound ? D(P.LINEN) : C.wood);
        if (wound) {
          c.rect(rx - 1, 9, rx + 2, 10, P.LINEN); // a sheet wound round it, its end hanging
          c.set(rx + 2, 10, D(P.LINEN));
          c.rect(rx + 3, 10, rx + 6, 10, C.white);
          c.col(rx + 7, 10, 14, P.LINEN);
          c.col(rx + 8, 11, 13, C.white);
        }
      }
      c.row(4, bx + 12, 23, C.woodDark); // the strap to the wheel
      c.row(8, 22, 23, C.iron); // axle
      fly(c, 25, 8, 3, C.iron, false);
      if (!used) {
        c.col(28, 9, 11, C.woodPale); // the crank handle
        c.set(27, 9, C.ironDark);
        return;
      }
      c.col(22, 4, 6, C.woodPale);
      c.set(23, 6, C.ironDark);
      motion(c, [
        [27, 12, 28, 11],
        [25, 13, 26, 13],
        [28, 4, 28, 5],
      ]);
    },
    s(c, used) {
      const O = hex('#4a3a2e');
      c.rect(2, 2, 3, 16, O);
      c.rect(10, 2, 11, 16, O);
      c.col(2, 2, 16, L(O));
      c.col(10, 2, 16, L(O));
      c.rect(2, 2, 11, 3, O);
      c.row(2, 2, 11, L(O));
      board(c, 2, 11, 11, 12, O);
      c.rect(4, 5, 9, 8, L(O));
      c.row(5, 4, 9, L(L(O)));
      art(c, 4, 4, ['SsS.sS'], { s: C.stone, S: C.stoneLight });
      c.rect(4, 9, 9, 10, used ? P.LINEN : C.woodPale);
      c.row(10, 4, 9, used ? D(P.LINEN) : C.wood);
      fly(c, 7, 8, 5, C.iron, used); // the flywheel faces us
      if (!used) {
        c.rect(11, 9, 12, 10, C.woodPale);
        return;
      }
      c.rect(1, 6, 2, 7, C.woodPale);
      motion(c, [[12, 12, 12, 13]]);
    },
    sw: 14,
  });

  {
    const ROLL = hex('#a39e90');
    const front = (c, oy, down) => {
      c.rect(1, oy + 2, 6, oy + 7, GREENP); // the iron frame
      c.row(oy + 2, 1, 6, L(GREENP));
      c.set(5, oy + 7, C.ironDark); // a chip
      c.row(oy + 1, 3, 4, C.iron); // the tension screw
      c.rect(2, oy + 3, 5, oy + 4, ROLL); // two rollers
      c.row(oy + 4, 2, 5, D(ROLL));
      c.rect(2, oy + 5, 5, oy + 6, ROLL);
      c.row(oy + 6, 2, 5, D(ROLL));
      c.rect(3, oy + 8, 4, oy + 8, C.iron); // the clamp
      c.set(7, oy + 4, C.ironDark); // the crank
      c.set(8, oy + 4, C.ironDark);
      if (down) c.col(8, oy + 5, oy + 6, C.woodPale);
      else c.col(8, oy + 2, oy + 3, C.woodPale);
    };
    add('table-mangle-clamp', {
      f(c, used) {
        front(c, 0, used);
        if (!used) return;
        c.rect(3, 5, 4, 9, hex('#a8b0a4')); // a dishcloth squeezed through
        c.col(4, 6, 9, hex('#8a9488'));
        c.set(3, 4, C.white);
        dots(c, WATER, [3, 10, 4, 11, 2, 9]);
        art(c, 1, 12, ['eEEEEe', '.eeee.'], { e: P.ENAMEL, E: WATER }); // the bowl
      },
      us: [10, 15],
      s(c, used) {
        c.rect(2, 2, 5, 7, GREENP);
        c.col(2, 2, 7, L(GREENP));
        c.row(1, 3, 4, C.iron);
        c.rect(3, 3, 4, 4, ROLL); // rollers end on
        c.set(4, 4, D(ROLL));
        c.rect(3, 5, 4, 6, ROLL);
        c.set(4, 6, D(ROLL));
        c.rect(3, 8, 4, 8, C.iron);
        c.set(2, 8, C.iron);
        if (!used) {
          c.line(4, 4, 6, 2, C.ironDark);
          c.set(6, 1, C.woodPale);
          return;
        }
        c.line(4, 4, 6, 6, C.ironDark);
        c.set(6, 7, C.woodPale);
        const CL = hex('#a8b0a4');
        c.row(4, 5, 7, CL); // the cloth goes in at the back...
        dots(c, CL, [1, 4, 0, 4, -1, 5, -1, 6, -1, 7]); // ...and comes out wrung
        c.set(-1, 5, C.white);
        dots(c, WATER, [1, 6, 0, 8]);
      },
      sw: 8,
      su: [3, 0, 1],
    });
  }

  {
    const pal = { b: C.brass, l: L(C.brass), d: D(C.brass), i: C.ironDark, k: C.night, w: C.white, p: C.paper };
    add('goffering-iron-stand', {
      f(c, used) {
        art(c, 1, 1, ['lbbd', 'bbbd', '.bb.', '.bd.', 'bbbd'], pal);
        if (!used) return;
        art(c, 1, 0, ['w.w.', 'wpwp'], pal); // a frill of lace pressed round the barrel
        wisp(c, 4, -1, 2);
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.lb.', 'iikd', '.bd.', '.bd.', 'bbbd'], pal);
        if (!used) return;
        art(c, 2, 0, ['w.w', 'pw.'], pal);
        dots(c, C.white, [4, 2, 5, 3]);
        wisp(c, 3, -1, 2);
      },
      su: [0, 3, 1],
    });
  }

  {
    const pal = (hot) => ({ i: C.iron, I: L(C.iron), d: C.ironDark, c: C.ironDark, h: C.woodLight, r: C.rust, v: hot ? C.flame : C.night });
    add('box-iron-charcoal', {
      f(c, used) {
        art(c, 1, 1, ['.c.hhh', '.c.h.h', '.Iiiir', 'ivivid'], pal(used));
        if (used) wisp(c, 2, 0, 3, SOOT);
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.c.', '.h.', 'Iid', 'ivd'], pal(used));
        if (used) wisp(c, 2, 0, 3, SOOT);
      },
      sw: 5,
      su: [0, 3, 1],
    });
  }

  {
    const IR = hex('#3e3e48');
    const iron = (c, x, y, dir) => {
      c.set(x, y, P.CHROME); // the sole against the stove
      c.set(x + dir, y, C.steel);
      c.set(x + dir, y - 1, C.woodLight);
    };
    add('laundry-stove-irons', {
      f(c, used) {
        c.rect(5, 1, 6, 3, C.iron); // the flue
        c.col(5, 1, 3, L(C.iron));
        c.poly(
          [
            [4, 3],
            [7, 3],
            [8, 10],
            [3, 10],
          ],
          IR,
        );
        c.row(3, 3, 8, L(IR));
        c.line(4, 4, 3, 10, L(IR));
        c.rect(1, 10, 10, 10, L(IR)); // the shelf the irons stand on
        c.rect(2, 11, 9, 12, IR);
        c.speckle(2, 4, 9, 12, SOOT, 6, 3);
        c.rect(4, 6, 7, 9, C.ironDark); // the fire door
        if (used) {
          c.rect(5, 7, 6, 9, C.flame);
          dots(c, C.flameLight, [5, 8, 6, 9]);
        } else dots(c, C.iron, [5, 7, 6, 7, 5, 9, 6, 9]);
        iron(c, 2, 9, -1);
        iron(c, 9, 9, 1);
        iron(c, 8, 5, 1);
        if (!used) return iron(c, 3, 5, -1);
        iron(c, 2, 1, -1); // one lifted off
        wisp(c, 0, 5, 3);
        wisp(c, 10, 3, 3);
        wisp(c, 8, 1, 2);
      },
      u: [1, 2, 1],
      s(c, used) {
        c.rect(6, 1, 7, 3, C.iron); // the flue at the back
        c.col(6, 1, 3, L(C.iron));
        c.poly(
          [
            [3, 3],
            [6, 3],
            [7, 10],
            [2, 10],
          ],
          IR,
        );
        c.row(3, 2, 7, L(IR));
        c.rect(1, 10, 8, 10, L(IR));
        c.rect(2, 11, 7, 12, IR);
        c.speckle(2, 4, 7, 12, SOOT, 6, 3);
        for (const [x, y] of [
          [3, 6],
          [5, 6],
          [4, 9],
        ]) {
          if (used && x === 3) continue;
          c.set(x, y, P.CHROME); // three irons leaning on this side
          c.set(x, y - 1, C.woodLight);
          c.set(x + 1, y, C.steel);
        }
        if (!used) return;
        c.col(1, 6, 9, C.flame); // firelight from the door round the corner
        iron(c, 1, 1, -1);
        wisp(c, 0, 5, 3);
        wisp(c, 8, 4, 3);
        wisp(c, 4, 1, 2);
      },
      sw: 10,
      su: [1, 2, 1],
    });
  }

  {
    const ROPE = hex('#9a8a62'),
      IR = hex('#3e3e48');
    const LJ = hex('#b09a90'); // long johns
    add('ceiling-airer-pulley', {
      f(c, used) {
        const y = used ? 6 : 2; // lowered when loaded
        c.col(3, 1, y, ROPE);
        c.col(19, 1, y, ROPE);
        c.col(22, 1, used ? 16 : 6, ROPE); // the cleat rope down the side
        c.row(1, 19, 22, ROPE);
        if (!used) c.set(21, 6, ROPE);
        for (const x of [2, 18]) {
          c.rect(x, y + 1, x + 2, y + 4, IR); // a scrolled iron end
          c.set(x + 1, y + 2, C.iron);
          c.set(x + 1, y + 4, C.iron);
        }
        c.row(y + 2, 5, 17, P.PINE); // the rails
        c.row(y + 4, 5, 17, D(P.PINE));
        if (!used) return;
        art(
          c,
          4,
          8,
          [
            'ssSssss.lLl.wwWwww',
            'sSSSsss.lLl.wWWWww',
            'ssSssss.lLl.wWWwww',
            's.Sss.s.lll.wwWwww',
            '..sSs...l.l.wwWwww',
            '..sss...l.l.wWWwww',
            '........l.l.wwwwww',
            '........l.l.......',
          ],
          { s: hex('#b9bcc0'), S: hex('#d2d4d2'), l: LJ, L: L(LJ), w: P.LINEN, W: L(P.LINEN) },
        );
      },
      us: [24, 18],
      s(c, used) {
        const y = used ? 5 : 0;
        c.col(4, 1, y + 2, ROPE);
        art(c, 1, y + 3, ['..iiii..', '.ioiioi.', 'ioi..ioi', 'ii....ii'], { i: IR, o: P.PINE });
        if (!used) return;
        art(c, 1, 10, ['.sS..wW.', 'lsS.LwW.', 'lsS.LwWl', 'lsS.LwWl', 'l...L.Wl', 'l...L..l', '.......l'], {
          s: hex('#b9bcc0'),
          S: hex('#d2d4d2'),
          l: LJ,
          L: L(LJ),
          w: P.LINEN,
          W: L(P.LINEN),
        });
      },
      sw: 10,
      sus: [10, 18],
    });
  }

  {
    const pal = { w: GREYW, d: D(GREYW), z: D(P.TIN), Z: L(P.TIN), s: hex('#c9c08a') };
    const BOARD = ['wwww', 'wssw', 'wwww', 'wzzw', 'wZZw', 'wzzw', 'wZZw', 'wzzw', 'wwwd', 'w..d'];
    const tub = (c, x0, x1, y0, y1) => {
      c.rect(x0, y0, x1, y1, P.OAK);
      planksV(c, x0, y0, x1, y1, D(P.OAK), 3);
      c.row(y0, x0, x1, L(P.OAK));
      c.row(y0 + 2, x0, x1, C.iron);
      c.row(y1, x0 + 1, x1 - 1, D(P.OAK));
    };
    add('washboard-zinc', {
      f(c, used) {
        if (!used) return art(c, 1, 1, BOARD, pal);
        art(c, 4, 1, BOARD, pal);
        art(c, 4, 3, ['.bB.', 'bBBb', '.bBb', '.BBb', 'bbBb'], { b: hex('#8e9aa6'), B: hex('#b4bcc2') }); // a shirt scrubbed down the ribs
        tub(c, 1, 10, 8, 11);
        dots(c, SUDS, [2, 7, 3, 7, 3, 6, 8, 7, 9, 7, 9, 6, 6, 8, 5, 2, 10, 8, 1, 8, 4, 9]);
      },
      us: [12, 13],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.w', 'sw', '.w', '.z', '.Z', '.z', '.Z', '.z', '.w', 'ww'], pal);
        c.line(5, 1, 7, 9, GREYW); // propped in the tub
        c.line(4, 4, 5, 7, hex('#b4bcc2'));
        c.set(4, 2, pal.s);
        tub(c, 1, 10, 8, 11);
        dots(c, SUDS, [2, 7, 3, 7, 3, 6, 4, 7, 8, 7, 9, 7, 10, 8, 1, 8, 5, 9]);
      },
      sw: 4,
      sus: [12, 13],
    });
  }

  {
    const pal = (lit) => ({ w: C.woodLight, s: C.iron, C: L(P.CHROME), c: P.CHROME, d: D(P.CHROME), t: hex('#5a3028'), k: lit ? BLUEF : C.night });
    add('gas-iron-tube', {
      f(c, used) {
        art(c, 1, 1, ['..www.', '..s.st', '.Ccccc', 'ckckdt'], pal(used));
        if (used) (wisp(c, 1, 1, 2), wisp(c, 4, -1, 2));
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.w..', '.s.t', 'Ccdt', 'ckd.'], pal(used));
        if (used) wisp(c, 2, -1, 2);
      },
      sw: 6,
      su: [0, 3, 0],
    });
  }

  {
    const pal = {
      i: hex('#3e3e48'),
      s: C.steel,
      b: C.brass,
      B: L(C.brass),
      l: L(C.brass),
      d: D(C.brass),
      c: C.ironDark,
      w: C.woodPale,
      x: C.white,
      p: hex('#aaa590'),
    };
    add('fluting-machine-crimper', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['..s...', 'iiiiiw', 'ibBbic', 'iBbBi.', 'iiiii.', 'i...i.'], pal);
        art(c, 1, 1, ['..s...', 'iiiii.', 'ibBbi.', 'iBxpic', 'iixpiw', 'i.xpi.', '..xp..', '..px..'], pal); // pleated linen coming out
      },
      us: [8, 10],
      s(c, used) {
        art(c, 1, 1, ['.is.', 'ilbi', 'ibdi', 'ilbi', 'ibdi', 'i..i'], pal);
        if (!used) return;
        dots(c, C.white, [5, 3, 6, 3, 0, 3, -1, 4, -2, 3, -3, 4]); // flat going in, pleated coming out
        dots(c, pal.p, [0, 4, -1, 3, -2, 4, -3, 3]);
      },
      sw: 6,
      su: [4, 0, 2],
    });
  }
  /* ---------- the wool room ---------- */

  {
    const CR = hex('#c4bca4'),
      WOOLC = hex('#8a5a6a'),
      WD = D(WOOLC);
    add('knitting-machine-flatbed', {
      f(c, used) {
        const cx = used ? 8 : 2;
        c.rect(1, 5, 20, 6, CR); // the bed
        c.row(6, 1, 20, P.GREYP);
        for (let x = 1; x <= 20; x += 2) c.set(x, 4, C.steel); // the needles
        c.rect(cx, 3, cx + 4, 4, P.GREYP); // the carriage and its knobs
        c.row(3, cx, cx + 4, L(P.GREYP));
        c.set(cx + 1, 2, CR);
        c.set(cx + 3, 2, P.BLACKP);
        c.col(17, 1, 4, C.steel); // the mast, a cone of wool at its foot
        c.row(1, 15, 17, C.steel);
        c.set(19, 2, WOOLC);
        c.rect(18, 3, 19, 4, WOOLC);
        c.set(19, 4, WD);
        if (!used) return;
        c.line(15, 2, cx + 4, 2, WOOLC); // the wool running
        c.rect(5, 7, 14, 12, WOOLC); // the knitting hangs down, weighted
        for (let y = 8; y <= 12; y += 2) c.row(y, 5, 14, WD);
        c.col(5, 7, 12, L(WOOLC));
        c.row(13, 5, 14, C.iron);
        c.rect(6, 14, 7, 14, C.ironDark);
        c.rect(12, 14, 13, 14, C.ironDark);
      },
      us: [22, 16],
      s(c, used) {
        art(c, 1, 1, ['....s.', '...ssm', '.gg.sm', 'cccccc', 'gggggg', '.i....'], { s: C.steel, m: WOOLC, g: P.GREYP, c: CR, i: C.iron });
        if (!used) return;
        c.rect(3, 7, 4, 12, WOOLC);
        for (let y = 8; y <= 12; y += 2) c.row(y, 3, 4, WD);
        c.rect(3, 13, 4, 14, C.ironDark);
      },
      sw: 8,
      sus: [8, 16],
    });
  }

  {
    const pal = { s: C.steel, n: L(C.steel), i: C.iron, I: C.steel, c: C.ironDark, w: C.woodPale, y: P.WOOL, g: P.WOOL, G: L(P.WOOL), k: C.ironDark };
    const TOP = ['.sss..', '.s.y..', '.s.y..'];
    add('sock-knitting-machine-crank', {
      f(c, used) {
        if (!used) return art(c, 1, 1, [...TOP, '.snnn.', '.iiiiw', '.iIiic', '.iiiic', 'iiiii.', 'i.gG..', 'i.gG..', 'ii....', '.s....'], pal);
        art(
          c,
          1,
          1,
          [...TOP, '.snnn.', '.iiii.', '.iIiic', '.iiiic', 'iiiiiw', 'i.gG..', 'i.gG..', 'iigG..', '.sgG..', '..gG..', '..gGG.', '..kk..', '..kk..'],
          pal,
        );
        motion(c, [[6, 3, 6, 4]]);
      },
      us: [8, 18],
      s(c, used) {
        if (!used) return art(c, 1, 1, [...TOP, '.nnnn.', '.iiii.', '.icci.', '.iwci.', 'iiiii.', 'i.gG..', 'i.gG..', 'ii....', '.s....'], pal);
        art(
          c,
          1,
          1,
          [...TOP, '.nnnn.', '.iwii.', '.icci.', '.iiii.', 'iiiii.', 'i.gG..', 'i.gG..', 'iigG..', '.sgG..', '..gG..', '..gGG.', '..kk..', '..kk..'],
          pal,
        );
      },
      sus: [8, 18],
    });
  }

  {
    const RW = hex('#8a4a34'), // rust-red wool
      pal = { b: hex('#a39a84'), d: hex('#857c68'), R: RW, r: L(RW), s: C.iron, a: C.ash };
    add('yarn-swift-winder', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            [
              '..b.....',
              '.bbb....',
              'bRbRb...',
              'R.b.R...',
              'RbbbR...',
              'R.b.R...',
              'bRbRbr..',
              '.bbb..r.',
              '..b...R.',
              '..b..bbd',
              '.bbb.bb.',
              '..s...s.',
            ],
            pal,
          );
        /* the swift a blur, the ball grown */
        art(
          c,
          1,
          1,
          [
            '..b.....',
            '.aba....',
            'aRaRa...',
            'RaRaRr..',
            'aRbRa.r.',
            'RaRaR.r.',
            'aRaRa.RR',
            '.aba.RrR',
            '..b..RRR',
            '..b..bbd',
            '.bbb.bb.',
            '..s...s.',
          ],
          pal,
        );
      },
      w: 10,
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.b..', 'bb..', 'Rb..', 'RR..', 'Rb..', 'RR..', 'Rb..', 'bb..', '.b.R', '.b.b', 'bbbb', '.s..'], pal);
        art(c, 1, 1, ['.b..', 'ab..', 'Ra..', 'aR..', 'Ra..', 'aR..', 'RaRR', 'ab.R', '.bRR', '.b.b', 'bbbb', '.s..'], pal);
      },
      sw: 6,
    });
  }

  {
    const CARD = hex('#6e6a66'),
      FL = hex('#b4b0a6'), // grey fleece
      B = P.BEECH;
    add('drum-carder', {
      f(c, used) {
        c.rect(1, 2, 1, 6, B); // the frame
        c.rect(8, 2, 8, 6, D(B));
        c.rect(1, 6, 8, 7, B);
        c.row(7, 1, 8, D(B));
        c.rect(2, 1, 7, 4, CARD); // the big drum, wrapped in wire teeth
        c.dither(2, 1, 7, 4, L(CARD));
        c.row(1, 2, 7, L(L(CARD)));
        c.rect(2, 5, 7, 5, D(CARD)); // the small drum in front of it
        dots(c, L(CARD), [3, 5, 5, 5, 7, 5]);
        c.set(9, 3, C.ironDark); // the crank
        c.set(10, 3, C.ironDark);
        if (!used) {
          dots(c, FL, [3, 2, 6, 3, 4, 4]); // tufts caught in the wires
          c.col(10, 1, 2, C.woodPale);
          return;
        }
        c.col(10, 4, 5, C.woodPale);
        c.rect(2, 1, 7, 4, FL); // a batt wound round the big drum
        dots(c, L(FL), [2, 1, 4, 1, 3, 2, 6, 2, 5, 3]);
        dots(c, D(FL), [7, 3, 4, 4, 2, 4, 6, 4]);
        dots(c, FL, [3, 0, 6, 0, 3, 6, 4, 6, 5, 7, 4, 7, 2, 7]); // and more fed in at the front
      },
      u: [0, 1, 0],
      s(c, used) {
        c.rect(1, 7, 10, 7, B);
        c.row(7, 1, 10, D(B));
        c.rect(2, 5, 9, 6, B);
        c.oval(4, 1, 9, 6, used ? FL : CARD); // the big drum end on
        c.oval(5, 2, 8, 5, CARD);
        dots(c, L(CARD), [5, 3, 6, 2]);
        c.oval(1, 4, 3, 6, CARD); // the small one in front
        c.set(2, 5, C.iron);
        c.set(1, 4, L(CARD));
        if (!used) {
          dots(c, FL, [4, 3, 8, 1]);
          c.line(7, 3, 9, 2, C.ironDark);
          c.set(10, 1, C.woodPale);
          c.set(6, 4, C.steel);
          return;
        }
        c.line(7, 4, 9, 5, C.ironDark);
        c.set(10, 6, C.woodPale);
        c.set(6, 4, C.steel);
        dots(c, L(FL), [5, 1, 4, 2, 6, 1]);
        dots(c, FL, [0, 4, -1, 4, -1, 3, -2, 4, 0, 3, 5, 0, 7, 0]);
      },
      su: [3, 1, 0],
    });
  }

  {
    const B = P.BEECH,
      WARP = C.white,
      GB = hex('#6f8494'); // the grey-blue cloth
    add('table-loom-folding', {
      f(c, used) {
        board(c, 1, 11, 16, 12, B); // the frame
        c.rect(1, 6, 2, 10, B);
        c.rect(15, 6, 16, 10, B);
        c.col(1, 6, 10, L(B));
        c.col(15, 6, 10, L(B));
        c.rect(8, 2, 9, 10, B); // the castle the shafts hang in
        c.col(8, 2, 10, L(B));
        c.row(2, 7, 10, D(B));
        c.rect(3, 9, 4, 10, D(B)); // the cloth beam
        if (!used) {
          c.row(7, 3, 14, WARP);
          c.row(1, 5, 9, C.woodLight); // the levers lying
          c.row(7, 3, 6, GB);
          c.row(8, 3, 5, D(GB));
          c.row(6, 3, 5, C.woodLight); // the shuttle on the cloth
          c.set(4, 6, C.woodPale);
          return;
        }
        c.line(9, 1, 5, -2, C.woodLight); // levers raised
        c.line(9, 1, 7, -2, C.woodLight);
        c.row(7, 3, 5, GB);
        c.row(8, 3, 4, D(GB));
        c.line(5, 7, 8, 4, WARP); // the shed open
        c.line(5, 7, 8, 9, WARP);
        c.line(9, 4, 14, 7, WARP);
        c.line(9, 9, 14, 7, WARP);
        c.row(7, 6, 7, C.woodLight); // the shuttle passing through
        c.set(6, 7, C.woodPale);
      },
      u: [0, 3, 0],
      s(c, used) {
        board(c, 1, 11, 12, 12, B);
        c.rect(1, 3, 2, 10, B);
        c.rect(11, 3, 12, 10, B);
        c.col(1, 3, 10, L(B));
        c.rect(1, 2, 12, 3, B);
        c.row(2, 1, 12, L(B));
        c.rect(3, 10, 10, 10, D(B));
        for (let x = 3; x <= 10; x++) c.col(x, 4, 7, x % 2 ? WARP : used ? C.ash : C.paper); // the warp seen as a sheet
        c.rect(3, 8, 10, 9, GB); // the cloth
        c.row(9, 3, 10, D(GB));
        for (let x = 3; x <= 10; x += 2) c.set(x, used && x % 4 === 3 ? 0 : 1, C.woodLight); // the row of levers
        if (used) for (let x = 3; x <= 10; x += 4) c.set(x, 1, C.woodLight);
        c.row(used ? 6 : 8, used ? 5 : 4, used ? 8 : 6, C.woodLight); // the shuttle
        c.set(used ? 6 : 5, used ? 6 : 8, C.woodPale);
      },
      sw: 14,
      su: [0, 1, 0],
    });
  }

  {
    const O = P.OAK,
      HEMP = hex('#a8965e'),
      HD = D(HEMP);
    add('rope-maker-crank', {
      f(c, used) {
        c.rect(6, 9, 7, 13, D(O)); // the post and its foot
        c.col(6, 9, 13, O);
        c.rect(3, 14, 10, 14, O);
        dots(c, D(O), [5, 13, 8, 13]);
        c.rect(4, 2, 9, 8, O); // the board
        c.row(2, 4, 9, L(O));
        c.col(4, 2, 8, L(O));
        c.col(6, 3, 8, D(O));
        dots(c, C.ironDark, [5, 3, 8, 3, 6, 6]); // three hooks
        c.row(5, 10, 11, C.ironDark); // the crank behind
        if (!used) {
          c.col(12, 3, 5, C.woodPale);
          c.line(5, 4, 1, 12, HEMP); // three strands out across the floor
          c.line(8, 4, 3, 14, HD);
          c.line(6, 7, 2, 13, HEMP);
          dots(c, HEMP, [1, 13, 1, 14, 2, 14]);
          return;
        }
        c.col(12, 5, 7, C.woodPale);
        motion(c, [[11, 2, 12, 3]]);
        c.line(5, 4, 4, 8, HEMP); // the strands close into one rope
        c.line(8, 4, 5, 8, HD);
        c.line(6, 7, 5, 8, HEMP);
        for (let i = 0; i <= 6; i++) {
          c.set(4 - Math.round(i / 2), 8 + i, i % 2 ? HD : HEMP);
          c.set(5 - Math.round(i / 2), 8 + i, i % 2 ? HEMP : HD);
        }
      },
      s(c, used) {
        c.rect(9, 2, 10, 13, O); // the board edge on, on its post
        c.col(9, 2, 13, L(O));
        c.row(9, 9, 10, D(O));
        c.rect(7, 14, 12, 14, O);
        c.set(8, 13, D(O));
        c.row(5, 11, 12, C.ironDark);
        dots(c, C.ironDark, [8, 3, 8, 5, 8, 7]);
        if (!used) {
          c.col(12, 3, 4, C.woodPale);
          c.line(7, 3, 1, 12, HEMP); // the strands running away
          c.line(7, 5, 1, 13, HD);
          c.line(7, 7, 1, 14, HEMP);
          return;
        }
        c.col(12, 6, 7, C.woodPale);
        motion(c, [[12, 2, 13, 3]]);
        c.line(7, 3, 5, 5, HEMP);
        c.set(7, 5, HD);
        c.set(6, 5, HD);
        c.line(7, 7, 5, 6, HEMP);
        for (let x = 0; x <= 5; x++) {
          c.set(x, 5, x % 2 ? HD : HEMP); // the rope stretching away, twisting
          c.set(x, 6, x % 2 ? HEMP : HD);
        }
      },
      su: [2, 0, 1],
    });
  }

  /* ---------- small cranks clamped to the kitchen table ---------- */

  {
    const W = P.WALNUT,
      pal = {
        w: W,
        W: L(W),
        d: D(W),
        b: C.brass,
        B: L(C.brass),
        i: C.ironDark,
        k: C.woodPale,
        n: C.brass,
        g: hex('#4a3020'),
        G: hex('#6a4830'),
        c: hex('#3a2418'),
      };
    add('coffee-mill-box-hand', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['...k', '.iii', 'bBBb', '.bb.', 'Wwww', 'WnWW', 'wwwd'], pal);
        art(c, 1, 1, ['.k.....', '.iii...', '.bccb..', '..bb...', '.Wwww..', '.wwww..', '.GgGg..', 'WWnWWW.'], pal); // the drawer out, full of grounds
        motion(c, [[5, 0, 6, 1]]);
      },
      us: [8, 10],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['k...', 'iii.', 'bBBb', '.bb.', 'Wwww', 'wwww', 'wwwd'], pal);
        art(c, 1, 1, ['...k', '.iii', 'bccb', '.bb.', 'Wwww', 'wwww', 'wwwd'], pal);
        art(c, -2, 5, ['gGg', 'WWW'], pal); // the drawer pulled out at the front
        c.set(-3, 6, C.brass);
      },
      su: [4, 0, 0],
    });
  }

  {
    const MEAT = hex('#9a3a34'),
      pal = {
        h: P.TIN,
        H: L(P.TIN),
        p: P.PEWTER,
        P: L(P.PEWTER),
        d: hex('#4a3a34'),
        c: C.ironDark,
        k: C.woodPale,
        i: C.iron,
        m: MEAT,
        M: L(MEAT),
        e: P.ENAMEL,
      };
    add('mincer-clamp-iron', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['hHHh.', '.hh.k', 'pdp.k', 'dPdcc', 'pdp..', '.i...', 'iii..'], pal);
        art(c, 3, 1, ['hmMh.', '.hh..', 'pdp..', 'dPdcc', 'pdp.k', '.i..k', 'iii..'], pal);
        art(c, 1, 5, ['..mM.', '.mM.m', '.m.M.', '.Mm..', '.m.m.', 'emMme', '.eee.'], pal); // worms of mince into the bowl
      },
      us: [9, 13],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..hHh..', '..hhh.k', 'Ppppppk', 'Pppppcc', '..ii...', '..i....', '.iii...'], pal);
        art(c, 3, 1, ['..hMh..', '..hhh..', 'Ppppppc', 'Ppppppc', '..ii..k', '..i...k', '.iii...'], pal);
        art(c, 1, 3, ['.m...', 'mM...', 'M....', 'm.m..', '.M...', 'm.m..', 'emMme', '.eee.'], pal);
      },
      sw: 9,
      sus: [11, 12],
    });
  }

  {
    const RED = hex('#9a3a30'),
      pal = { g: C.iron, d: C.steel, i: C.ironDark, k: C.woodPale, R: L(RED), r: RED, D: D(RED), a: hex('#cfc49a'), A: hex('#e0d8b4') };
    add('apple-peeler-crank', {
      w: 15,
      h: 11,
      // the geared wheel and its crank on the left, the shaft, the apple on its fork; all on a post clamped to the table
      f(c, used) {
        const p = { ...pal, G: hex('#74747f'), g: hex('#565662'), S: C.steel, i: C.iron };
        if (!used)
          return art(c, 1, 1, ['k..gGg.......', 'kgGgggG..Rr..', '.ggdSdgiiRRr.', '..GgdggiirRrD', '...gGg.i.rrD.', '.......i.....', '.....iiiii...', '.....i...i...', '.....i.d.....'], p);
        art(
          c,
          1,
          1,
          ['...gGg.......', '..GgggG..Aa..', '.ggdSdgiiAar.', 'kgGgdggiiarrD', 'k..gGg.i.rrDR', '.......i....r', '.....iiiii.R.', '.....i...i.r.', '.....i.d...R.', '..........r..', '...........R.'],
          p,
        ); // the peel curling off
      },
      us: [15, 13],
      s(c, used) {
        const p = { ...pal, g: hex('#565662'), i: C.iron };
        if (!used) return art(c, 1, 1, ['..Rr...', '.RRrrgk', '.RrrDg.', '..rD.g.', '...i...', '.iiiii.', '.i...i.'], p);
        art(c, 1, 1, ['..Aa..k', '.Aaarg.', '.arrDg.', '..rDRg.', '...i.r.', '.iiiiiR', '.i...ir', '......R', '.....r.'], p);
      },
      sw: 9,
      sh: 9,
      sus: [9, 11],
    });
  }

  {
    const CH = hex('#7a2030'),
      pal = { r: hex('#9a2a38'), R: hex('#c04a50'), i: C.iron, I: C.steel, s: hex('#6a2a30'), k: C.woodPale, o: C.bone, j: C.blood };
    add('cherry-stoner-clamp', {
      w: 10,
      h: 12,
      // a funnel of cherries on three splayed legs, the plunger with its wooden knob, the stained spout
      f(c, used) {
        const p = { ...pal, i: hex('#5a5a66'), d: C.iron };
        if (!used) return art(c, 1, 1, ['.....kk.', '......I.', '.rRr..I.', 'IrRrRiId', '.IiiiiId', '..Iiiid.', '.sIiid..', 's..Ii...', '..i.i.i.', '.i..i..i'], p);
        art(c, 1, 1, ['........', '........', '.rRr.kk.', 'IrRrRiId', '.IiiiiId', '..Iiiid.', '.sIiid..', 'j..Ii...', '..i.i.i.', '.i..io.i'], p);
        dots(c, pal.R, [0, 9]); // the cherry one way, the stone the other
        dots(c, C.blood, [0, 10, -1, 10]);
      },
      u: [2, 0, 0],
      s(c, used) {
        const p = { ...pal, i: hex('#5a5a66'), d: C.iron };
        if (!used) return art(c, 1, 1, ['....kk', '.....I', 'rRr..I', 'IRrRiI', '.Iiiid', '.Iisid', '..ssi.', '.i..i.', '.i..i.'], p);
        art(c, 1, 1, ['......', '......', 'rRr.kk', 'IRrRiI', '.Iiiid', '.Iisid', '..sji.', '.i.ji.', '.i.j.i'], p);
      },
      sw: 8,
      sh: 11,
    });
  }

  {
    const GR = hex('#5f7a5a'),
      BEAN = hex('#5a8a48'),
      pal = { c: P.ENAMEL, g: GR, G: D(GR), k: C.woodPale, i: C.iron, b: BEAN, B: L(BEAN), e: hex('#b9b2a0'), w: P.ENAMEL };
    add('bean-slicer-clamp', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['g.g.gk', 'cccccG', 'cgggcG', 'cccccG', '.iii..', '..i...'], pal);
        art(c, 1, 1, ['b...b.', 'b.b.B.', 'g.g.g.', 'cccccG', 'cgggcG', 'cccccG', 'Biii.k', '.bi.B.', 'B..b..', 'eBbBe.', '.eee..'], pal); // beans in, strips out
      },
      w: 8,
      us: [8, 13],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..g..', 'ccccc', 'cGGGc', 'cGkGc', 'cGGGc', '.iii.'], pal);
        art(c, 1, 1, ['..b..', '..B..', '..g..', 'ccccc', 'cGkGc', 'cGGGc', 'cGGGc', 'Biii.', '.b.B.', 'B.b..', 'eBbBe', '.eee.'], pal);
      },
      sw: 7,
      sus: [7, 14],
    });
  }
};
