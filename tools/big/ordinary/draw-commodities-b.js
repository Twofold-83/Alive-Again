/* Ordinary: commodities, part b — trays, cartons and pallets, then barrels, kegs and drums, then bales and
 * bundles. The boxy and the round are shapes (a barrel is `barrel`), the bundles pixel art in text. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend, rnd } = kit;
  const { P, D, L, art, face, dots, ball } = H;

  /**
   * A barrel standing between x0..x1, y0..y1: bulging in the middle (the top and bottom rows are drawn in by
   * `bulge`), staves with dark joints, round from light on the left to dark on the right, hoops on the rows given.
   */
  function barrel(c, x0, x1, y0, y1, col, hoops, bulge = 1, hoopCol = C.iron, step = 3) {
    for (let y = y0; y <= y1; y++) {
      const t = ((y - y0) / (y1 - y0)) * 2 - 1,
        a = x0 + Math.round(bulge * t * t * t * t),
        b = x1 - Math.round(bulge * t * t * t * t),
        hoop = hoops.includes(y);
      for (let x = a; x <= b; x++) {
        const f = (x - x0) / (x1 - x0),
          base = hoop ? hoopCol : (x - x0) % step === step - 1 ? D(col) : col;
        c.set(x, y, f < 0.22 ? L(base) : f > 0.72 ? blend(base, D(base), 0.6) : base);
      }
    }
  }
  /** The mouth of an open barrel or tub on rows y, y + 1: its far rim, what is in it, the near rim's two ends. */
  function mouth(c, x0, x1, y, col, fill, hi) {
    c.row(y, x0 + 1, x1 - 1, mix(col, 0.5));
    c.row(y, x0 + 2, x1 - 2, fill);
    c.row(y + 1, x0, x1, fill);
    c.set(x0, y + 1, L(col));
    c.set(x1, y + 1, D(col));
    if (hi) c.row(y + 1, x0 + 2, x0 + 3, hi);
  }
  /** A pallet: the deck boards on row y, blocks (pairs x0, x1) under them for `deep` rows, the bottom boards. */
  function pallet(c, x0, x1, y, blocks, deep = 2, col = hex('#94784e')) {
    c.rect(x0, y + 1, x1, y + deep, mix(col, 0.28));
    for (let i = 0; i < blocks.length; i += 2) {
      c.rect(blocks[i], y + 1, blocks[i + 1], y + deep, col);
      c.col(blocks[i + 1], y + 1, y + deep, D(col));
    }
    c.row(y, x0, x1, L(col));
    for (let x = x0 + 4; x < x1; x += 5) c.set(x, y, D(col));
    c.row(y + deep + 1, x0, x1, D(col));
  }

  const CARD = hex('#9c7c54'),
    TAPE = hex('#74552f'),
    OAK = hex('#75583a');

  /* ---------- trays, cartons, pallets ---------- */
  {
    const pal = { g: hex('#5f8a4a'), G: hex('#86a85c'), p: hex('#b6bc80'), e: hex('#4a382a'), E: hex('#6a503a'), t: P.BLACKP, T: hex('#3c3a46') };
    add('seed-trays-seedlings', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['g.G.g.p.....t.....', 'TTTTTT.....tTe.g..', 'tttttt...EetTeEeGp'], pal);
        art(c, 1, 1, ['g.G.g.p.G.g.', 'TTTTTTtTTTTT', 'tttttttttttt'], pal);
      },
      u: [0, 0, 6],
      s(c, used) {
        if (used) return art(c, 1, 1, ['g.G........', 'TTTTTT.t.g.', 'tttttteTEep'], pal);
        art(c, 1, 1, ['g.Gp.g', 'TTTTTT', 'tttttt'], pal);
      },
      sw: 8,
      su: [0, 0, 5],
    });
  }
  {
    const INK = blend(CARD, K, 0.5),
      BUB = hex('#a9babd');
    const carton = (c, x0, y0, x1, y1, col = CARD) => {
      face(c, x0, y0, x1, y1, col);
      c.row(y1, x0, x1, D(col));
      const m = (x0 + x1) >> 1;
      c.rect(m, y0, m + 1, y0 + 1, TAPE); // the tape coming down from the top seam
      c.set(m, y0, L(TAPE));
    };
    const arrow = (c, x, y) => dots(c, INK, [x + 1, y, x, y + 1, x + 1, y + 1, x + 2, y + 1, x + 1, y + 2]);
    const glass = (c, x, y) => dots(c, INK, [x, y, x + 1, y, x + 2, y, x + 1, y + 1, x, y + 2, x + 1, y + 2, x + 2, y + 2]);
    const openTop = (c, x0, x1) => {
      /* the flaps up, bubble wrap and something packed in it */
      c.row(1, x0, x1, mix(CARD, 0.4));
      c.rect(x0 + 2, -2, x1 - 2, -2, D(CARD)); // the far flap
      c.rect(x0 + 1, -1, x1 - 1, 0, BUB);
      for (let x = x0 + 1; x < x1; x += 2) c.set(x, -1 + (((x - x0) >> 1) % 2), L(BUB));
      c.rect(x0 + 4, -2, x0 + 5, -1, hex('#3e5e60'));
      c.set(x0 + 4, -2, hex('#5f8284'));
      c.line(x0, 0, x0 - 2, -2, L(CARD));
      c.line(x1, 0, x1 + 2, -2, CARD);
    };
    add('carton-stack-taped', {
      f(c, used) {
        carton(c, 1, 10, 12, 14);
        carton(c, 1, 5, 12, 9, blend(CARD, D(CARD), 0.25));
        carton(c, 2, 1, 11, 4);
        arrow(c, 2, 11);
        arrow(c, 9, 11);
        glass(c, 2, 6);
        c.clear(12, 6); // the middle one dented, its corner crushed
        c.clear(12, 7);
        c.line(9, 5, 11, 8, D(CARD));
        c.set(11, 6, D(CARD));
        c.clear(1, 14);
        c.set(2, 14, D(CARD));
        c.set(11, 1, D(CARD));
        if (used) openTop(c, 2, 11);
      },
      u: [1, 3, 1],
      s(c, used) {
        carton(c, 1, 10, 10, 14);
        carton(c, 1, 5, 10, 9, blend(CARD, D(CARD), 0.25));
        carton(c, 2, 1, 9, 4);
        glass(c, 6, 11);
        arrow(c, 2, 6);
        c.clear(1, 6);
        c.line(3, 5, 1, 8, D(CARD));
        c.clear(10, 14);
        if (used) openTop(c, 2, 9);
      },
      sw: 12,
      su: [1, 3, 1],
    });

    const FILM = hex('#cdd4d2');
    /* a wall of cartons: tiers of six rows from row y1 up, the columns (pairs x0, x1); skip(tier, column) leaves one out */
    const wall = (c, cols, y1, tiers, skip = () => false) => {
      for (let t = 0; t < tiers; t++)
        for (let i = 0; i < cols.length; i += 2) {
          if (skip(t, i / 2)) continue;
          const y0 = y1 - t * 6 - 5;
          face(c, cols[i], y0, cols[i + 1], y0 + 5, (t + i / 2) % 2 ? CARD : blend(CARD, D(CARD), 0.2));
          c.row(y0 + 5, cols[i], cols[i + 1], D(CARD));
          c.rect((cols[i] + cols[i + 1]) >> 1, y0, (cols[i] + cols[i + 1]) >> 1, y0 + 1, TAPE);
        }
    };
    /* cloudy stretch film over what is drawn in the box, with slanting streaks of light */
    const film = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const p = c.get(x, y);
          if (p) c.set(x, y, blend(p, FILM, (x + y * 2) % 9 === 0 || (x + y * 2) % 9 === 1 ? 0.72 : y % 5 === 2 ? 0.5 : 0.36));
        }
    };
    add('pallet-of-cartons-wrapped', {
      f(c, used) {
        const cols = [2, 8, 9, 14, 15, 21, 22, 27];
        pallet(c, 1, 28, 19, [1, 4, 13, 16, 25, 28]);
        if (used) {
          /* the film cut and peeled down in a bunch, the top cartons taken */
          wall(c, cols, 18, 3, (t, i) => t === 2 && (i === 1 || i === 3));
          c.clearRect(22, 7, 27, 12);
          c.rect(22, 7, 27, 12, mix(CARD, 0.3));
          film(c, 2, 14, 27, 18);
          c.rect(2, 13, 27, 14, blend(FILM, CARD, 0.2));
          for (let x = 2; x <= 27; x++) c.set(x, 13 + (x % 3 === 0 ? 1 : 0), L(FILM));
          c.set(1, 14, FILM);
          c.set(28, 15, FILM);
          return;
        }
        wall(c, cols, 18, 3);
        film(c, 2, 1, 27, 18);
        /* a torn flap of film at the corner, the bare card behind it */
        wall(c, [22, 27], 6, 1);
        film(c, 22, 1, 24, 3);
        c.poly(
          [
            [25, 5],
            [28, 6],
            [28, 9],
            [27, 8],
          ],
          FILM,
        );
        c.set(28, 7, L(FILM));
      },
      s(c, used) {
        const cols = [2, 7, 8, 13, 14, 19];
        pallet(c, 1, 20, 19, [1, 3, 9, 12, 18, 20]);
        if (used) {
          wall(c, cols, 18, 3, (t, i) => t === 2 && i !== 0);
          c.rect(14, 7, 19, 12, mix(CARD, 0.3));
          film(c, 2, 14, 19, 18);
          c.rect(2, 13, 19, 14, blend(FILM, CARD, 0.2));
          for (let x = 2; x <= 19; x++) c.set(x, 13 + (x % 3 === 0 ? 1 : 0), L(FILM));
          c.set(1, 14, FILM);
          return;
        }
        wall(c, cols, 18, 3);
        film(c, 2, 1, 19, 18);
      },
      sw: 22,
    });
  }
  {
    const BR = hex('#8a4c3c'),
      STRAP = hex('#9a9ea4');
    const brick = (x, y) => ((x + (y % 2) * 2) % 4 === 0 ? D(BR) : y % 2 ? BR : blend(BR, L(BR), 0.5));
    const block = (c, x0, x1, top) => {
      for (let x = x0; x <= x1; x++) for (let y = top(x); y <= 9; y++) c.set(x, y, brick(x, y));
      c.speckle(x0, 1, x1, 9, blend(BR, C.bone, 0.45), 16, 4); // chipped
      c.speckle(x0, 1, x1, 9, mix(BR, 0.55), 18, 9);
    };
    const loose = (c, x, y, n = 4) => {
      for (let i = 0; i < n; i++) c.set(x + i, y, i ? BR : L(BR));
    };
    add('pallet-of-bricks', {
      f(c, used) {
        pallet(c, 1, 18, 10, [1, 3, 8, 11, 16, 18], 1);
        if (!used) {
          block(c, 2, 17, () => 1);
          for (const x of [6, 13]) {
            c.col(x, 1, 9, STRAP); // the steel straps
            c.set(x, 1, L(STRAP));
            c.set(x, 5, D(STRAP));
          }
          return;
        }
        block(c, 2, 17, (x) => (x < 7 ? 1 : x < 12 ? 3 : 6));
        c.line(4, 9, 0, 11, STRAP); // the cut straps, sprung away
        c.line(6, 1, 8, -1, STRAP);
        c.line(13, 6, 14, 3, D(STRAP));
        loose(c, 20, 12);
        loose(c, 22, 11);
        c.col(25, 10, 12, BR);
        c.set(25, 10, L(BR));
      },
      u: [1, 2, 8],
      s(c, used) {
        pallet(c, 1, 13, 10, [1, 2, 6, 8, 12, 13], 1);
        if (!used) {
          block(c, 2, 12, () => 1);
          c.col(7, 1, 9, STRAP);
          c.set(7, 1, L(STRAP));
          return;
        }
        block(c, 2, 12, (x) => (x < 6 ? 1 : x < 9 ? 3 : 6));
        c.line(7, 3, 9, 0, STRAP);
        c.line(12, 9, 14, 11, D(STRAP));
        loose(c, 15, 12, 3);
        c.col(18, 10, 12, BR);
      },
      sw: 15,
      su: [0, 2, 6],
    });
  }

  /* ---------- barrels, kegs, drums ---------- */
  {
    const SALT = hex('#d6d2c2'),
      BRINE = hex('#7f9088'),
      SILV = hex('#b9c2c4');
    add('barrel-of-pickled-herring', {
      f(c, used) {
        barrel(c, 1, 10, 1, 13, OAK, [2, 5, 9, 12]);
        dots(c, SALT, [3, 3, 6, 6, 3, 7, 9, 8, 6, 10, 3, 11, 8, 13, 5, 4]); // a crust of salt at the seams
        if (!used) {
          c.row(1, 2, 9, L(OAK));
          return c.set(5, 1, D(OAK));
        }
        mouth(c, 2, 9, 0, OAK, BRINE, L(BRINE));
        dots(c, SILV, [4, 0, 6, 0, 3, 1, 5, 1, 7, 1, 8, 1]); // herring packed head to tail
        dots(c, hex('#6c787e'), [5, 0, 6, 1]);
        dots(c, hex('#8d9a94'), [4, -2, 5, -3, 7, -2]); // the reek of brine
        ball(c, 12, 7, 14, 13, OAK); // the lid, leaning at the foot
        c.col(13, 8, 12, D(OAK));
      },
      u: [0, 4, 5],
    });
  }
  {
    const ST = hex('#8e9298'),
      FOAM = hex('#e0dcc8');
    add('beer-keg-steel', {
      f(c, used) {
        for (let y = 2; y <= 10; y++) for (let x = 1; x <= 8; x++) c.set(x, y, x < 3 ? L(ST) : x > 6 ? D(ST) : x === 3 ? blend(ST, L(ST), 0.5) : ST);
        c.row(2, 1, 8, P.RUBBER); // the rubber rings
        c.row(10, 1, 8, P.RUBBER);
        c.row(3, 4, 5, mix(ST, 0.4)); // a hand-hole in the rim
        for (const y of [5, 8]) {
          c.row(y, 1, 8, L(ST)); // rolled ribs
          c.row(y, 6, 8, ST);
        }
        dots(c, D(ST), [5, 6, 6, 7, 6, 6]); // a dent
        c.set(4, 7, D(ST));
        c.rect(4, 1, 5, 1, P.CHROME); // the valve
        if (!used) return;
        c.rect(3, -1, 6, 1, hex('#3c3e48')); // the coupler, its lever up
        c.row(-1, 3, 6, hex('#5a5d6a'));
        c.line(3, -2, 1, -3, P.CHROME);
        const HOSE = hex('#b9ad84');
        c.row(0, 7, 9, HOSE);
        c.col(10, 1, 9, HOSE);
        c.row(10, 10, 12, HOSE);
        c.set(10, 0, L(HOSE));
        dots(c, FOAM, [3, 2, 2, 2, 2, 3, 2, 4, 3, 4, 2, 6]); // foam running from the valve
      },
      u: [0, 5, 4],
    });
  }
  {
    const BRASS = C.brass,
      CIDER = hex('#c4a04a'),
      JUG = hex('#a39680');
    const jug = (c, x, y) => {
      c.rect(x, y + 1, x + 2, y + 2, JUG);
      c.row(y, x, x + 2, D(JUG));
      c.set(x + 1, y, CIDER);
      c.set(x, y + 1, L(JUG));
      c.set(x + 3, y + 1, D(JUG)); // its handle
    };
    add('cider-cask-tapped', {
      f(c, used) {
        for (let x = 1; x <= 11; x++) {
          const e = x < 3 || x > 9,
            hoop = x === 2 || x === 4 || x === 8 || x === 10;
          for (let y = e ? 2 : 1; y <= (e ? 7 : 8); y++)
            c.set(x, y, hoop ? (y < 3 ? L(C.iron) : C.iron) : y < 3 ? L(OAK) : y > 6 ? D(OAK) : y === 4 ? blend(OAK, D(OAK), 0.5) : OAK);
        }
        c.set(6, 1, mix(OAK, 0.5)); // the bung, and what has dribbled from it
        dots(c, hex('#8c6a2c'), [6, 2, 6, 3, 7, 4, 7, 5]);
        for (const x of [2, 8]) {
          c.rect(x, 9, x + 2, 10, P.WALNUT); // the chocks
          c.row(9, x, x + 2, L(P.WALNUT));
        }
        c.set(12, 6, BRASS);
        c.set(12, 5, L(BRASS));
        if (!used) return;
        c.set(13, 6, BRASS);
        c.set(13, 7, CIDER);
        jug(c, 13, 8);
      },
      u: [0, 0, 5],
      s(c, used) {
        for (const x of [1, 7]) {
          c.rect(x, 8, x + 2, 10, P.WALNUT);
          c.row(8, x, x + 2, L(P.WALNUT));
        }
        c.oval(1, 1, 8, 8, C.iron);
        c.oval(2, 2, 7, 7, OAK);
        c.row(2, 3, 6, L(OAK));
        c.col(4, 3, 7, D(OAK));
        c.col(6, 3, 7, blend(OAK, D(OAK), 0.5));
        c.rect(4, 4, 5, 5, BRASS); // the tap in the middle of the head
        c.set(4, 4, L(BRASS));
        c.set(5, 6, hex('#8c6a2c'));
        if (!used) return;
        c.col(5, 6, 7, CIDER);
        jug(c, 4, 8);
      },
      sw: 10,
      su: [0, 0, 1],
    });
  }
  {
    const BL = hex('#3f6690'),
      OOZE = hex('#231c26'),
      SICK = hex('#7f8a3c');
    add('chemical-drum-blue', {
      f(c, used) {
        for (let y = 2; y <= 13; y++) for (let x = 1; x <= 9; x++) c.set(x, y, x < 3 ? L(BL) : x > 7 ? D(BL) : BL);
        c.row(2, 1, 9, L(BL));
        for (const y of [4, 11]) {
          c.row(y, 1, 9, L(BL)); // the ribs
          c.row(y + 1, 1, 9, D(BL));
        }
        c.row(13, 1, 9, D(BL));
        for (const [y, a, b] of [
          [6, 5, 5],
          [7, 4, 6],
          [8, 3, 7],
          [9, 4, 6],
          [10, 5, 5],
        ])
          c.row(y, a, b, P.BLACKP); // the warning diamond
        dots(c, blend(BL, C.bone, 0.5), [5, 8, 4, 8, 5, 7, 6, 9]); // scratched blank
        c.speckle(1, 3, 9, 13, blend(BL, C.ash, 0.5), 9, 2); // faded
        c.speckle(1, 9, 9, 13, mix(BL, 0.6), 7, 6); // stained
        c.rect(2, 1, 3, 1, P.BLACKP);
        if (!used) return c.rect(7, 1, 8, 1, P.BLACKP);
        c.row(2, 7, 8, K); // a cap off
        dots(c, OOZE, [8, 3, 9, 3, 9, 4, 8, 4, 8, 5, 8, 6, 9, 6, 9, 7, 9, 8, 8, 8, 8, 9, 8, 10, 9, 10, 9, 11, 9, 12, 8, 12, 9, 13, 8, 13]);
        dots(c, hex('#5c4c60'), [8, 4, 8, 9]);
        c.row(13, 10, 14, OOZE); // the puddle, with its sickly sheen
        c.row(12, 10, 12, OOZE);
        dots(c, SICK, [11, 13, 13, 13, 10, 12]);
        c.rect(12, 11, 13, 11, P.BLACKP);
      },
      u: [0, 0, 5],
    });
  }
  {
    const TUB = hex('#a88c5e'),
      WILLOW = hex('#c4ac78'),
      BUTTER = hex('#d8c678');
    add('butter-firkin', {
      f(c, used) {
        for (let y = 2; y <= 7; y++) for (let x = y < 4 ? 2 : 1; x <= (y < 4 ? 5 : 6); x++) c.set(x, y, x < 3 ? L(TUB) : x === 4 ? D(TUB) : TUB);
        c.row(3, 2, 5, WILLOW);
        c.row(6, 1, 6, WILLOW);
        c.set(5, 3, D(WILLOW));
        c.set(6, 6, D(WILLOW));
        dots(c, blend(TUB, BUTTER, 0.6), [2, 4, 2, 5, 5, 7]); // buttery stains
        if (!used) {
          c.row(1, 2, 5, L(TUB));
          return c.set(5, 1, TUB);
        }
        c.row(1, 2, 5, BUTTER);
        c.row(0, 2, 3, L(BUTTER));
        c.set(5, 0, BUTTER);
        c.set(4, 1, D(BUTTER)); // where the scoop went in
        c.line(8, 4, 9, 7, TUB); // the lid, leaning
        c.line(8, 5, 8, 7, L(TUB));
      },
      u: [0, 1, 4],
    });
  }
  {
    const GW = hex('#7a756c'),
      RUST = C.rust;
    add('nail-keg', {
      f(c, used) {
        for (let y = 1; y <= 6; y++)
          for (let x = y === 1 || y === 6 ? 2 : 1; x <= (y === 1 || y === 6 ? 4 : 5); x++) c.set(x, y, x === 1 ? L(GW) : x === 3 ? D(GW) : GW);
        c.row(2, 1, 5, C.iron);
        c.row(5, 1, 5, C.iron);
        c.set(1, 2, L(C.iron));
        dots(c, RUST, [2, 3, 2, 4, 4, 6, 4, 3]); // rust running down
        if (!used) return c.row(1, 2, 4, L(GW));
        c.row(1, 2, 4, RUST);
        dots(c, C.iron, [3, 1, 2, 0, 4, 0]); // a mass of cut nails
        dots(c, L(RUST), [3, 0, 2, -1]);
        c.line(7, 6, 9, 6, RUST); // a handful spilled
        c.line(8, 4, 10, 5, D(RUST));
        c.set(7, 6, C.iron);
      },
      u: [0, 2, 6],
    });
  }
  {
    const DK = hex('#46342a'),
      TR = hex('#15121a'),
      SHINE = hex('#5d5468');
    add('treacle-barrel', {
      f(c, used) {
        barrel(c, 1, 11, 1, 14, DK, [2, 5, 10, 13], 1, C.ironDark);
        for (const [x, y0, y1] of [
          [3, 1, 8],
          [8, 1, 5],
          [6, 6, 11],
          [9, 10, 13],
        ]) {
          c.col(x, y0, y1, TR); // black sticky drips
          c.set(x, y1, SHINE);
        }
        dots(c, TR, [4, 3, 7, 2, 4, 8]);
        dots(c, C.ash, [4, 6, 7, 9, 9, 4]); // flies stuck in it
        if (!used) return c.row(1, 2, 10, L(DK));
        mouth(c, 2, 10, 0, DK, TR, SHINE);
        c.col(7, -4, 0, P.STEEL); // a ladle standing in it
        c.set(8, -4, P.STEEL);
        c.set(7, -4, L(P.STEEL));
        c.set(7, 0, TR);
        c.set(8, -1, TR);
      },
      u: [0, 6, 0],
    });
  }
  {
    const CL = hex('#9a563a'),
      pal = {
        c: CL,
        C: L(CL),
        d: D(CL),
        h: blend(CL, D(CL), 0.4),
        s: hex('#b4a070'),
        S: hex('#d0c090'),
        t: C.iron,
        T: L(C.iron),
        Y: hex('#d2ac48'),
        y: hex('#b08a34'),
        m: hex('#3a2218'),
      };
    add('amphora-of-oil', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '.......hh.....',
              '......h.Cmm...',
              '.....Ccch.Y...',
              '....Ccccdh.Y..',
              '...Ccccd...Y..',
              '..Cccccd...y..',
              '..Ccccd....Y..',
              '..ccdd.....y..',
              '.Ttcdt.....Y..',
              '.t.d.t....yYy.',
              '.t...t...yYYyy',
            ],
            pal,
          );
        art(c, 1, 1, ['.sSs.', 'h.c.h', 'h.c.h', 'hCcch', 'Cccdd', 'Ccccd', 'Ccccd', '.Ccd.', '.Ccd.', 'Ttctt', 't.d.t', 't...t'], pal);
      },
      us: [16, 13],
      s(c, used) {
        if (used) return art(c, 1, 1, ['..C..', '.Ccd.', '.Ccd.', 'hCcdh', 'hmmmh', '.cYd.', '.cYd.', 'TtYtt', 't.Y.t', 'tyYyt', 'yYYyy'], pal);
        art(c, 1, 1, ['.S.', '.c.', '.h.', 'Chd', 'Ccd', 'Ccd', 'Ccd', 'Ccd', '.c.', 'Ttt', 'tdt', 't.t'], pal);
      },
      sw: 5,
      sus: [7, 13],
    });
  }
  {
    const RK = hex('#868a92'),
      WB = hex('#6c96aa'),
      CAP = hex('#cfd6d6'),
      WATER = hex('#9cc2cc');
    const frame = (c, x1) => {
      c.col(1, 1, 14, L(RK));
      c.col(x1, 1, 14, D(RK));
      for (const y of [1, 7, 13]) c.row(y, 1, x1, RK);
      c.row(14, 2, x1 - 1, null);
    };
    const end = (c, x, y, cracked) => {
      ball(c, x, y, x + 4, y + 4, WB, hex('#a8c6d0'), hex('#4f7488'));
      c.set(x + 2, y + 2, CAP); // the neck, its cap
      c.set(x + 3, y + 2, D(CAP));
      c.set(x + 1, y + 3, blend(WB, C.ash, 0.5)); // dust
      if (cracked) dots(c, hex('#2c4654'), [x + 1, y + 1, x + 2, y + 1, x + 2, y + 3, x + 3, y + 3, x + 3, y + 4]);
    };
    const long = (c, y, cracked) => {
      c.rect(3, y, 9, y + 4, WB);
      c.row(y, 4, 8, hex('#a8c6d0'));
      c.row(y + 4, 3, 9, hex('#4f7488'));
      c.clear(3, y);
      c.clear(9, y);
      c.clear(9, y + 4);
      c.clear(3, y + 4);
      c.col(5, y + 1, y + 3, hex('#4f7488')); // the moulded ribs
      c.col(7, y + 1, y + 3, hex('#4f7488'));
      c.col(2, y + 1, y + 3, WB);
      c.set(1, y + 2, CAP);
      if (cracked) dots(c, hex('#2c4654'), [6, y + 1, 6, y + 2, 7, y + 3, 6, y + 4]);
    };
    const leak = (c, x0, x1, px0, px1) => {
      for (let x = x0; x <= x1; x++) for (let y = 12; y <= 14; y++) if ((x + y) % 3) c.set(x, y, WATER);
      c.row(14, px0, px1, WATER);
      for (let x = px0 + 1; x < px1; x += 3) c.set(x, 14, L(WATER));
    };
    add('water-cooler-bottles-rack', {
      f(c, used) {
        frame(c, 12);
        end(c, 2, 2);
        if (!used) end(c, 7, 2);
        end(c, 2, 8, used);
        end(c, 7, 8);
        if (used) leak(c, 2, 6, 1, 15);
      },
      u: [0, 0, 4],
      s(c, used) {
        frame(c, 10);
        if (!used) long(c, 2);
        long(c, 8, used);
        if (used) leak(c, 4, 8, 1, 13);
      },
      sw: 12,
      su: [0, 0, 4],
    });
  }

  /* ---------- bales and bundles ---------- */
  {
    const BK = hex('#2a2831'),
      SH = hex('#5a5866'),
      pal = { s: hex('#9a984a'), S: hex('#bab45e'), d: hex('#6c6c34'), k: BK, h: SH };
    add('silage-bale-black-wrap', {
      f(c, used) {
        for (let y = 2; y <= 16; y++) {
          const i = y === 2 || y === 16 ? 2 : y === 3 || y === 15 ? 1 : 0;
          for (let x = 1 + i; x <= 20 - i; x++) c.set(x, y, y > 12 ? mix(BK, 0.8) : x % 5 === 3 && y > 3 ? hex('#34323c') : BK);
        }
        c.row(3, 4, 15, SH); // the shine along the top
        c.row(4, 3, 9, hex('#6e6c7a'));
        c.row(4, 11, 13, SH);
        c.row(6, 2, 5, hex('#3c3a46'));
        dots(c, hex('#3c3a46'), [16, 5, 17, 6, 8, 9, 9, 9]);
        if (!used) {
          dots(c, BK, [15, 1, 16, 1]); // a torn patch, flapping
          c.set(16, 1, SH);
          return c.set(15, 2, pal.d);
        }
        art(
          c,
          5,
          3,
          [
            '...h.......',
            '..hsS..h...',
            '.hsSsdSsh..',
            '.sSdsSsSdh.',
            'hSsSsdsSsSh',
            '.dsSdSsdSs.',
            '..sdsSdsSd.',
            '..dSsdsSs..',
            '...sdSsd...',
            '...S.ds.S..',
            '..s..d..s..',
            '.....s.....',
          ],
          pal,
        );
      },
      s(c, used) {
        ball(c, 1, 1, 16, 16, BK, hex('#34323c'), mix(BK, 0.8));
        for (let y = 1; y <= 16; y++)
          for (let x = 1; x <= 16; x++) {
            const r = Math.hypot(x - 8.5, y - 8.5);
            if ((Math.abs(r - 4.6) < 0.5 || Math.abs(r - 6.6) < 0.4) && x + y < 16) c.set(x, y, SH); // the wrap gathered in rings
          }
        dots(c, SH, [8, 8, 9, 9]);
        dots(c, hex('#6e6c7a'), [4, 4, 5, 3]);
        if (!used) return;
        art(c, 4, 4, ['..hS.h...', '.hsSsdh..', 'hsSdsSsh.', '.SsSsdSs.', '.dsSdSsdh', '..sdsSs..', '..dS.ds..', '...s..S..', '..s...d..'], pal);
      },
      sw: 18,
    });
  }
  {
    const BUR = hex('#806848'),
      COT = hex('#d8d4c6'),
      COTD = hex('#b0ac9e');
    const bale = (c, x1, snapped) => {
      const r = rnd(7);
      for (let y = 1; y <= 14; y++) {
        const band = y === 3 || y === 7 || y === 11,
          i = band || y === 1 || y === 14 ? 1 : 0;
        for (let x = 1 + i; x <= x1 - i; x++) {
          const v = r();
          c.set(
            x,
            y,
            band ? (x < 5 ? L(C.iron) : C.iron) : x === 1 + i || y === 1 ? L(BUR) : y === 14 ? D(BUR) : v < 0.16 ? blend(BUR, D(BUR), 0.5) : BUR,
          );
        }
      }
      dots(c, COT, [1, 5, x1, 9, 5, 1, 6, 1, x1 - 4, 14, 1, 12, x1, 5, x1 - 1, 4]); // tufts escaping
      dots(c, COTD, [2, 13, x1 - 3, 14]);
      if (!snapped) return;
      /* the middle band snapped and sprung, the burlap split, the cotton bursting */
      const m = (1 + x1) >> 1;
      for (let x = 2; x <= x1 - 1; x++) c.set(x, 7, BUR);
      c.line(2, 7, -0, 5, C.iron);
      c.line(x1 - 1, 7, x1 + 1, 4, C.iron);
      ball(c, m - 5, 3, m + 5, 11, COT, hex('#e6e2d6'), COTD);
      ball(c, m - 3, -1, m + 2, 4, COT, hex('#e6e2d6'), COTD);
      ball(c, m + 2, 6, m + 7, 10, COT, hex('#e6e2d6'), COTD);
      dots(c, COTD, [m - 2, 7, m + 1, 5, m - 1, 9, m + 3, 8]);
      dots(c, COT, [x1 + 1, 14, m + 2, 14]);
    };
    add('cotton-bale-banded', {
      f(c, used) {
        bale(c, 16, used);
      },
      u: [1, 2, 2],
      s(c, used) {
        bale(c, 12, used);
      },
      sw: 14,
      su: [1, 2, 2],
    });
  }
  {
    const GREEN = hex('#3e5844'),
      BROWN = hex('#70553f'),
      GREY = hex('#77747a'),
      UMBER = hex('#58432f');
    const bolt = (c, x0, x1, y, col, endOn) => {
      c.row(y, x0, x1, L(col));
      c.row(y + 1, x0, x1, col);
      c.set(x1, y + 1, D(col));
      if (endOn)
        for (let x = x0 + 1; x < x1; x += 2) c.set(x, y + 1, D(col)); // the wound edges
      else {
        for (let x = x0 + 3; x < x1; x += 4) c.set(x, y + 1, D(col)); // folds
        c.set(x1 + 1 > 12 ? x1 : x1 + 1, y, blend(col, C.bone, 0.4)); // a fraying end
      }
    };
    add('bolts-of-cloth-stacked', {
      f(c, used) {
        bolt(c, 1, 12, 7, UMBER);
        bolt(c, 1, 11, 5, GREY);
        bolt(c, 2, 12, 3, BROWN);
        bolt(c, 1, 11, 1, GREEN);
        if (!used) return;
        /* the top bolt unrolled down the stack and across the ground */
        c.col(13, 2, 8, GREEN);
        c.set(13, 1, L(GREEN));
        c.set(12, 1, L(GREEN));
        c.row(8, 14, 21, GREEN);
        c.row(7, 14, 20, L(GREEN));
        dots(c, D(GREEN), [16, 8, 19, 8, 13, 5]);
        dots(c, L(GREEN), [17, 6, 18, 6]);
        c.set(22, 8, blend(GREEN, C.bone, 0.4));
      },
      u: [0, 0, 11],
      s(c, used) {
        bolt(c, 1, 8, 7, UMBER, true);
        bolt(c, 2, 8, 5, GREY, true);
        bolt(c, 1, 7, 3, BROWN, true);
        bolt(c, 2, 8, 1, GREEN, true);
        if (!used) return;
        c.rect(3, 2, 6, 8, GREEN); // unrolling towards us
        c.col(3, 2, 8, L(GREEN));
        c.col(5, 3, 8, D(GREEN));
        c.row(8, 7, 12, GREEN);
        c.row(7, 7, 11, L(GREEN));
        c.set(13, 8, blend(GREEN, C.bone, 0.4));
      },
      sw: 10,
      su: [0, 0, 5],
    });
  }
  {
    const ST = hex('#7c6a56'),
      pal = { s: ST, S: hex('#96846c'), d: hex('#57483a'), w: hex('#a89858'), W: hex('#c2b270'), o: hex('#c0aa84'), O: hex('#a48e68') };
    add('faggot-of-sticks', {
      f(c, used) {
        if (used) {
          for (const [x0, y0, x1, y1, k] of [
            [1, 5, 12, 4, 'd'],
            [2, 3, 11, 5, 's'],
            [6, 2, 16, 4, 'S'],
            [3, 5, 16, 5, 'd'],
            [8, 5, 14, 2, 's'],
            [1, 4, 8, 5, 'S'],
            [5, 4, 15, 3, 's'],
          ])
            c.line(x0, y0, x1, y1, pal[k]);
          return dots(c, pal.w, [17, 5, 18, 4, 19, 5]); // the willow band, sprung open
        }
        art(c, 1, 1, ['S.sSwSsSsWsS', 'sSsSwsSsSwSs', '.sSswSsSsWsS', 'SdsdwdsdsWds', 'd.dsWddsdwd.'], pal);
      },
      us: [21, 7],
      s(c, used) {
        if (used) return art(c, 1, 1, ['...o......', '.oO.oOd.o.', 'OdoOdoOoOd'], pal);
        art(c, 1, 1, ['.oOo..', 'oOdOoO', 'OdoOdo', 'oOoOoO', '.dOod.'], pal);
      },
      sw: 8,
      sus: [12, 5],
    });
  }
  {
    const RD = hex('#b0904a'),
      pal = { r: RD, R: hex('#c8aa5e'), d: hex('#866a34'), t: hex('#4f3c26'), f: hex('#cdbd8a'), F: hex('#ddd0a4'), b: hex('#d2bc80') };
    add('thatching-reeds-bundle', {
      f(c, used) {
        if (used) {
          for (let i = 0; i < 7; i++) {
            c.line(1 + (i % 2), 4 + (i > 3 ? 1 : 0), 15, 1 + i, i % 2 ? pal.r : pal.R);
            c.line(15, 1 + i, 18, 1 + i, i % 2 ? pal.f : pal.F);
          }
          c.line(1, 5, 15, 7, pal.d);
          return dots(c, pal.b, [1, 4, 1, 5]);
        }
        art(c, 1, 1, ['bRrRtRrRtrRf..', 'brRrtRrRtRrRfF', 'bRrRtrRrtRrfFf', 'brrRtRrrtrRrfF', 'dddrtdddtddf..'], pal);
      },
      us: [20, 9],
      s(c, used) {
        if (used) return art(c, 1, 1, ['....b.....', '.bR.bRd.b.', 'RdbRdbRbRd'], pal);
        art(c, 1, 1, ['.bRb..', 'bRdRbR', 'RdbRdb', 'bRbRbR', '.dRbd.'], pal);
      },
      sw: 8,
      sus: [12, 5],
    });
  }
  {
    const pal = { c: hex('#cdc4a6'), C: hex('#e0d8bc'), g: hex('#948e80'), d: hex('#a89e84'), t: hex('#b4aa8e'), T: hex('#8a8272') };
    add('fleece-rolled', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['..c..cCcc..c....', '.cCcCccgcCcCc...', 'cCccgcCccccgcCcc', '.ccCccgccCccgcc.', '..d.cdccdcd.d...'], pal);
        art(c, 1, 1, ['.cCcCccCc.', 'cCccgTCccc', 'CccgcTtcgc', 'ccgccTtccd', '.cdccTdcd.'], pal);
      },
      us: [18, 7],
      s(c, used) {
        if (used) return art(c, 1, 1, ['.cCcCccc..', 'cCcgcCcgcc', '.dcdccdcd.'], pal);
        art(c, 1, 1, ['.CCcc.', 'CcgggC', 'cgcCgc', 'cgCggd', '.cddd.'], pal);
      },
      sw: 8,
      sus: [12, 5],
    });
  }
  {
    const FOX = hex('#a05c30'),
      pal = {
        f: FOX,
        F: hex('#bc7440'),
        o: D(FOX),
        w: hex('#d6d0c0'),
        b: hex('#4c3626'),
        B: hex('#64483a'),
        m: hex('#746250'),
        M: hex('#8c7862'),
        r: hex('#c4b08a'),
        k: K,
        n: hex('#2c2428'),
        t: hex('#3a2c26'),
      };
    add('bundle-of-furs-trapper', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '.....f.....f......',
              '..b.fFf.b.fFf..f..',
              '.bBbfFFfffFFfffFkf',
              'wfffFFFFFFFFFFFFFfn',
              '.bBbfFFfffFFfffFkf',
              '..b.fFf.b.fFf..f..',
              '.....o.....o......',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          ['..fFFfrfFf..', '.fFffFrffFf.', 'bBbbbbrbbBbf', 'bbBbbbrbbbbF', 'mMmmmmrmmMmf', 'mmmMmmrmMmmF', '.mmmmmrmmmff', '.t........w.'],
          pal,
        );
      },
      us: [21, 9],
      s(c, used) {
        if (used) return art(c, 1, 1, ['..f...f..', '.fFf.fFf.', '.fkFFFkf.', 'bBfFFFfBb', 'mM.fnf.Mm', 'mmbBbBbmm'], pal);
        art(c, 1, 1, ['.fFFFf.', 'fFffffo', 'bBbbBbb', 'bbbbbBb', 'mMmmMmm', 'mmmMmmm', '.mmmmmf', '.....w.'], pal);
      },
      sw: 9,
      sus: [11, 8],
    });
  }
  {
    const TB = hex('#7c5a32'),
      pal = { l: TB, L: hex('#9a763e'), d: hex('#573a20'), s: hex('#8a7a50'), t: hex('#c0b088'), c: hex('#6a4c2a') };
    add('tobacco-leaves-hand', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['....l.....', '.lL.Ll.Ll.', 'lLdlLdlLdl', 'LdlLdlLdLd', '.d.l.d.l.d', 'c..c.c..c.'], pal);
        art(c, 1, 1, ['.ss.', '.tt.', '.lL.', 'lLld', 'LldL', 'lLdl', 'LlLd', 'lLdl', '.Ld.', '.l.d'], pal);
      },
      us: [12, 8],
      s(c, used) {
        if (used) return art(c, 1, 1, ['..l...', '.lLl.l', 'lLdLdl', 'LdlLdL', '.d.l.d', 'c..c..'], pal);
        art(c, 1, 1, ['.s.', '.t.', '.L.', 'lLd', 'Lld', 'lLd', 'Lld', 'lLd', '.L.', '.d.'], pal);
      },
      sw: 5,
      sus: [8, 8],
    });
  }
  {
    const NEWS = hex('#b4b0a0'),
      WIRE = hex('#34343e');
    const bale = (c, x1, used) => {
      const r = rnd(11),
        cols = [CARD, CARD, D(CARD), NEWS, NEWS, hex('#c8c2ae'), hex('#94907f'), hex('#8a4c42'), hex('#4f5e7a'), blend(CARD, C.bone, 0.3)];
      for (let y = 1; y <= 14; y++) {
        let x = 1;
        while (x <= x1) {
          const n = 2 + Math.floor(r() * 5),
            k = cols[Math.floor(r() * cols.length)],
            bulge = used && y > 2 && y < 11 ? (y > 4 && y < 9 ? 2 : 1) : 0;
          for (let i = 0; i < n && x <= x1 + bulge; i++, x++) c.set(x, y, k === NEWS && (x + y) % 3 === 0 ? D(NEWS) : k);
          if (x > x1 && x <= x1 + bulge) for (; x <= x1 + bulge; x++) c.set(x, y, k);
        }
      }
      c.col(1, 1, 14, blend(CARD, C.bone, 0.3));
      for (const y of [3, 6, 10, 13]) c.clear(1, y); // torn scraps at the sides
      if (!used) for (const y of [2, 7, 8, 12]) c.clear(x1, y);
      const wires = x1 > 14 ? [5, 10, 14] : [4, 8, 12];
      for (const x of wires) if (!used || x !== wires[2]) c.col(x, 1, 14, WIRE);
      if (!used) return;
      /* a wire snapped and sprung, the side bulging, paper shed at the foot */
      const w = wires[2];
      c.line(w, 1, w + 2, -1, WIRE);
      c.col(w, 12, 14, WIRE);
      c.set(w + 1, 11, WIRE);
      c.rect(x1 + 2, 13, x1 + 4, 14, NEWS);
      c.row(13, x1 + 2, x1 + 4, hex('#c8c2ae'));
      c.rect(x1 + 5, 14, x1 + 6, 14, CARD);
      c.rect(x1 + 4, 10, x1 + 5, 11, hex('#c8c2ae'));
      c.set(x1 + 5, 11, D(NEWS));
    };
    add('paper-bale-recycling', {
      f(c, used) {
        bale(c, 18, used);
      },
      u: [0, 2, 6],
      s(c, used) {
        bale(c, 14, used);
      },
      sw: 16,
      su: [0, 2, 6],
    });
  }
};
