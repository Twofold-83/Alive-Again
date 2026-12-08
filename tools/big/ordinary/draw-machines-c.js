/* Ordinary: machines, part c — the scullery and the back of the house (a potato peeler, a paraffin fridge, the
 * hot-water cylinder, a tiled stove, cisterns and closets), the things that fan, pump, sweep and warm a room, and
 * the first office and parlour machines (adding, copying, dictating, a disc music box, a piano that plays itself).
 * Bodies and frames are shapes; handles, cranks and cloth are pixel art. "Used" is the thing working. */
module.exports = (kit, add, H) => {
  const { C, hex, blend, canvas } = kit;
  const { P, D, L, art, dots, face, panel, hollow, wisp, motion, glow, notes, planksV } = H;

  const SOOT = hex('#5a544e'),
    WATER = hex('#7f98a0'),
    SLUR = hex('#8c918a'), // grey starch water
    BLUEF = hex('#6fa0d0'), // a gas or paraffin flame
    CREAM = hex('#cbc3a8'), // cream enamel
    DUST = hex('#9a958c');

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
  /** A soft cloud (dust, chaff): a dithered oval with a few solid specks. */
  const cloud = (c, x0, y0, x1, y1, col = DUST) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if ((x + y) % 2 === 0 && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c.set(x, y, (x * 3 + y) % 5 ? col : L(col));
  };

  /* ---------- the scullery and the back of the house ---------- */

  {
    const AL = hex('#9ea2a6'),
      STARCH = hex('#bdbbb0'),
      POT = { p: hex('#a58a5c'), P: hex('#c2a876'), e: hex('#6e5a3c') };
    const stand = (c, xs) => {
      for (const x of xs) {
        c.rect(x, 11, x + 1, 14, C.iron);
        c.col(x, 11, 14, L(C.iron));
      }
      c.row(13, xs[0] + 2, xs[1] - 1, C.ironDark);
    };
    const drum = (c, x0, x1) => {
      c.rect(x0, 3, x1, 10, AL);
      c.col(x0, 3, 10, L(AL));
      c.col(x0 + 2, 4, 9, L(AL)); // a streak of light down the aluminium
      c.col(x1, 3, 10, D(AL));
      c.row(6, x0, x1, D(AL)); // a rolled seam
      c.row(10, x0, x1, D(AL));
    };
    add('potato-peeler-drum', {
      f(c, used) {
        stand(c, [2, 8]);
        drum(c, 2, 9);
        c.rect(4, 9, 7, 11, D(AL)); // the chute at the front
        c.row(9, 4, 7, AL);
        c.rect(5, 10, 6, 11, C.ironDark);
        dots(c, STARCH, [3, 8, 8, 5, 8, 9, 4, 12, 2, 12]); // starch splashes
        if (!used) {
          c.row(2, 2, 9, L(AL)); // the lid
          c.row(1, 5, 6, C.ironDark);
          return;
        }
        c.row(2, 2, 9, C.ironDark); // the lid off: potatoes thrown up from the spinning floor
        art(c, 2, -2, ['...p....', '.P....pP', 'pPp.Pp.e', 'pepppPpp'], POT);
        c.rect(5, 10, 6, 13, SLUR); // grey water out of the chute
        dots(c, STARCH, [5, 11, 6, 13, 6, 10]);
        c.row(14, 3, 8, SLUR);
        dots(c, STARCH, [4, 14, 7, 14]);
        dots(c, SLUR, [3, 12, 8, 12, 2, 14, 9, 14]);
        motion(c, [
          [0, 4, 0, 6],
          [11, 5, 11, 7],
        ]);
      },
      u: [1, 3, 1],
      s(c, used) {
        stand(c, [3, 8]);
        drum(c, 3, 9);
        c.col(10, 1, 5, P.COPPER); // the water pipe down the back
        c.set(10, 1, L(P.COPPER));
        c.set(10, 3, C.brass);
        c.poly(
          [
            [3, 8],
            [3, 10],
            [1, 11],
            [1, 10],
          ],
          D(AL),
        ); // the chute, pointing at the front
        dots(c, STARCH, [5, 8, 8, 5, 4, 12]);
        if (!used) {
          c.row(2, 3, 9, L(AL));
          c.row(1, 5, 6, C.ironDark);
          return;
        }
        c.row(2, 3, 9, C.ironDark);
        art(c, 3, -2, ['..p....', 'P....pP', 'Pp.Pp.e', 'epppPpp'], POT);
        dots(c, SLUR, [0, 11, 0, 12, -1, 12, -1, 13, 0, 13, -2, 14, -1, 14, 0, 14, 1, 14, 2, 14]); // slurry pouring out
        dots(c, STARCH, [0, 12, -1, 14, 1, 14]);
        dots(c, WATER, [10, 6, 10, 8]); // the water turned on
      },
      su: [3, 3, 0],
    });
  }

  {
    const pal = {
      i: C.iron,
      I: L(C.iron),
      d: C.ironDark,
      t: C.steel,
      T: D(C.steel),
      h: C.woodLight,
      c: C.ironDark,
      r: hex('#4a2c3c'),
      R: hex('#6a4052'),
      s: C.bone,
    };
    add('raisin-seeder-crank', {
      w: 11,
      h: 11,
      // the frame with its toothed steel roller, the crank and its wooden handle out to the right, clamped below
      f(c, used) {
        const p = { ...pal, i: hex('#5a5a66'), I: C.steel, T: hex('#b4b7ba'), t: hex('#6e7078'), d: C.iron };
        if (!used) return art(c, 1, 1, ['.II......', '.iI....h.', 'iiiii..h.', 'iTtTtiic.', 'itTtTi...', 'iiiii....', '..i......', '.iiii....', '.i..d....'], p);
        art(c, 1, 3, ['.II......', '.iI......', 'iiiii....', 'iTtTtiic.', 'itTtTi.h.', 'iiiii..h.', '..i......', '.iiii....', '.i..d....'], p);
        art(c, 1, 0, ['.r..', 'Rr.r', '.rR.'], p); // raisins fed in
        dots(c, C.bone, [0, 9, -1, 10, 0, 11]); // the pips drop one way
        dots(c, pal.r, [7, 10, 7, 11]); // ...and the fruit the other
      },
      us: [12, 13],
      s(c, used) {
        const p = { ...pal, i: hex('#5a5a66'), I: C.steel, T: hex('#b4b7ba'), t: hex('#6e7078'), d: C.iron };
        if (!used) return art(c, 1, 1, ['.II..', '.iI.h', 'iiiih', 'iTtic', 'itTi.', 'iiii.', '.ii..', '.iii.', '.i.d.'], p);
        art(c, 2, 3, ['.II..', '.iI..', 'iiii.', 'itTic', 'iTtih', 'iiiih', '.ii..', '.iii.', '.i.d.'], p);
        art(c, 2, 0, ['.r..', '.Rr.', '..r.'], p);
        dots(c, C.bone, [1, 9, 0, 10, 1, 11]);
      },
      sw: 7,
      sh: 11,
      sus: [8, 13],
    });
  }

  {
    const COLD = hex('#8f9c9c');
    add('kerosene-refrigerator', {
      f(c, used) {
        c.rect(8, 1, 9, 2, C.iron); // the flue showing over the top
        c.set(8, 1, L(C.iron));
        face(c, 1, 3, 10, 20, CREAM);
        c.row(20, 1, 10, D(CREAM));
        dots(c, SOOT, [7, 3, 9, 3, 10, 4, 10, 3]); // soot round it
        c.rect(2, 21, 3, 22, D(CREAM));
        c.rect(8, 21, 9, 22, D(CREAM));
        c.row(17, 1, 10, D(CREAM)); // the burner box below
        c.rect(5, 18, 6, 19, used ? BLUEF : C.night); // its little window
        if (used) dots(c, L(BLUEF), [5, 19, 6, 18]);
        dots(c, C.rust, [2, 19, 9, 18]);
        if (!used) {
          c.rect(2, 4, 9, 16, CREAM); // the door
          c.row(4, 2, 9, L(CREAM));
          c.row(16, 2, 9, D(CREAM));
          c.col(9, 4, 16, D(CREAM));
          c.col(2, 4, 16, L(CREAM));
          c.rect(8, 9, 8, 11, P.CHROME); // the latch
          c.set(7, 10, P.CHROME);
          dots(c, D(CREAM), [4, 13, 5, 14, 6, 7]); // chipped enamel
          return;
        }
        c.rect(2, 4, 9, 16, COLD); // the door open on the cold inside
        c.row(4, 2, 9, D(COLD));
        c.col(2, 4, 16, D(COLD));
        c.rect(6, 5, 8, 7, L(COLD)); // the ice box, furred
        dots(c, C.white, [6, 5, 8, 6, 7, 7]);
        c.row(11, 2, 9, C.steel); // a shelf
        c.rect(4, 8, 5, 10, C.white); // milk
        c.set(4, 7, C.white);
        c.set(4, 6, hex('#b9a25c'));
        c.set(5, 10, D(C.white));
        c.rect(7, 13, 8, 15, hex('#8a7a52')); // a crock on the floor of it
        c.row(13, 7, 8, hex('#a8966a'));
        face(c, 11, 4, 15, 16, L(CREAM)); // the door swung out
        c.rect(12, 5, 14, 15, CREAM);
        c.set(15, 10, P.CHROME);
      },
      u: [0, 0, 6],
      s(c, used) {
        face(c, 1, 3, 7, 20, CREAM);
        c.row(20, 1, 7, D(CREAM));
        c.rect(2, 21, 3, 22, D(CREAM));
        c.rect(5, 21, 6, 22, D(CREAM));
        c.row(17, 1, 7, D(CREAM));
        c.col(2, 4, 16, D(CREAM)); // the door's edge
        c.set(1, 10, P.CHROME);
        for (let y = 5; y <= 15; y++) c.set(8 + (y % 2), y, C.ironDark); // the coil at the back
        c.col(8, 5, 15, C.iron);
        dots(c, C.ironDark, [9, 5, 9, 7, 9, 9, 9, 11, 9, 13, 9, 15]);
        c.col(10, 1, 20, C.iron); // the flue
        c.set(10, 1, L(C.iron));
        c.rect(8, 17, 9, 20, C.ironDark); // the burner
        dots(c, SOOT, [7, 3, 9, 3, 9, 2, 8, 4]);
        if (!used) return;
        c.set(8, 18, BLUEF);
        c.set(9, 18, L(BLUEF));
        c.rect(-2, 4, 0, 16, L(CREAM)); // the door ajar
        c.col(-2, 4, 16, CREAM);
        c.col(1, 4, 16, COLD);
        c.set(-2, 10, P.CHROME);
        wisp(c, 10, 0, 3, SOOT);
        dots(c, blend(C.flame, C.iron, 0.5), [10, 2, 10, 4, 10, 6]); // the flue warm
      },
      su: [3, 3, 0],
    });
  }

  {
    const JR = hex('#8c4c44'), // the jacket, faded red
      TOWEL = hex('#a9b3ac');
    add('hot-water-cylinder-lagged', {
      f(c, used) {
        c.col(4, 1, 3, P.COPPER); // pipes out of the top, across and down
        c.row(1, 4, 8, P.COPPER);
        c.col(8, 1, 18, P.COPPER);
        dots(c, L(P.COPPER), [4, 1, 8, 2, 8, 6, 8, 13]);
        dots(c, hex('#5f8a78'), [8, 8, 6, 1]); // verdigris at the joints
        c.set(8, 10, C.brass); // the stopcock
        c.set(7, 10, C.red);
        c.rect(1, 5, 6, 18, JR);
        c.row(4, 2, 5, JR);
        c.row(3, 3, 4, P.COPPER);
        c.row(18, 1, 6, P.COPPER);
        c.col(1, 5, 17, L(JR));
        for (let y = 5; y <= 17; y++) for (let x = 2; x <= 6; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) c.set(x, y, D(JR)); // quilting
        for (const y of [8, 14]) {
          c.row(y, 1, 6, C.parchment); // the ties
          c.set(3, y + 1, C.parchment);
          c.set(4, y + 2, D(C.parchment));
        }
        c.rect(1, 3, 2, 6, TOWEL); // a towel airing on top
        c.set(3, 3, TOWEL);
        c.set(3, 4, D(TOWEL));
        c.row(5, 1, 2, D(TOWEL));
        if (!used) return;
        wisp(c, 2, 1, 4, C.white); // warmth shimmering
        wisp(c, 6, -1, 3, C.white);
        wisp(c, 4, -1, 2, C.ash);
        dots(c, WATER, [7, 12, 7, 15, 7, 18]); // a drip from the joint
        dots(c, C.ash, [10, 4, 10, 6, 10, 12]); // ticking
      },
      u: [0, 4, 2],
    });
  }

  {
    const GT = hex('#3f6a52'),
      CLAY = hex('#8a6a4c');
    /** Glazed tiles: n-pixel tiles with dark joints, a glint on each, crazing. */
    const tiles = (c, x0, y0, x1, y1, seed) => {
      c.rect(x0, y0, x1, y1, GT);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const tx = (x - x0) % 4,
            ty = (y - y0) % 4;
          if (tx === 3 || ty === 3) c.set(x, y, D(GT));
          else if (tx === 0 && ty === 0) c.set(x, y, L(L(GT)));
          else if (tx === 1 && ty === 1) c.set(x, y, L(GT)); // the moulded boss of the tile
        }
      c.speckle(x0, y0, x1, y1, hex('#335844'), 9, seed);
    };
    const cat = { g: P.GINGER, G: L(P.GINGER), d: D(P.GINGER), k: C.night, w: P.WHITEFUR };
    add('tiled-stove-tall', {
      f(c, used) {
        c.row(1, 3, 14, L(GT)); // the cornice
        c.rect(2, 2, 15, 3, GT);
        c.row(2, 2, 15, L(GT));
        c.row(3, 2, 15, D(GT));
        tiles(c, 3, 4, 14, 27, 3);
        c.rect(7, 12, 9, 14, CLAY); // one tile gone
        dots(c, D(CLAY), [8, 13, 7, 14]);
        c.rect(6, 20, 11, 26, C.iron); // the iron firedoor
        c.rect(7, 21, 10, 25, C.ironDark);
        c.row(20, 6, 11, L(C.iron));
        c.row(28, 1, 16, C.woodPale); // the bench round the foot
        c.row(29, 1, 16, C.wood);
        tiles(c, 2, 30, 15, 32, 5);
        if (!used) {
          dots(c, C.iron, [8, 22, 9, 22, 8, 24, 9, 24]);
          c.set(10, 23, C.steel);
          return;
        }
        c.rect(7, 21, 10, 25, C.flame); // lit
        c.rect(8, 22, 9, 25, C.flameLight);
        dots(c, C.red, [7, 21, 10, 22]);
        dots(c, C.ironDark, [7, 23, 8, 23, 9, 23, 10, 23]); // the bars of the door
        dots(c, blend(GT, C.flame, 0.45), [5, 21, 5, 23, 12, 22, 12, 25, 6, 19, 9, 19, 11, 19]); // firelight on the glaze
        art(c, 1, 23, ['g.g.', 'GgG.', 'kgk.', 'GGgd', 'wGgd'], cat); // the cat has found the warm place
        wisp(c, 5, 0, 4, C.white);
        wisp(c, 9, -1, 3, C.white);
        wisp(c, 13, 0, 4, C.ash);
        dots(c, C.white, [1, 14, 1, 17, 16, 10, 16, 13, 1, 8, 16, 20]); // shimmer up the tiles
      },
      u: [0, 4, 0],
      s(c, used) {
        c.row(1, 3, 12, L(GT));
        c.rect(2, 2, 13, 3, GT);
        c.row(2, 2, 13, L(GT));
        c.row(3, 2, 13, D(GT));
        tiles(c, 3, 4, 12, 27, 7);
        c.col(12, 4, 27, D(GT));
        c.rect(7, 16, 9, 18, CLAY);
        c.row(28, 1, 14, C.woodPale);
        c.row(29, 1, 14, C.wood);
        tiles(c, 2, 30, 13, 32, 9);
        c.rect(2, 20, 2, 26, used ? C.flame : C.iron); // the firedoor edge on, at the front
        if (!used) return;
        c.set(2, 20, C.red);
        dots(c, C.flameLight, [2, 23, 2, 25]);
        dots(c, blend(GT, C.flame, 0.45), [3, 21, 3, 24, 4, 22, 3, 26, 4, 25]);
        dots(c, C.flame, [1, 28, 2, 28, 0, 27, -1, 30, 0, 32, -1, 32]); // a warm glow at the foot
        dots(c, C.flameLight, [0, 29, 1, 27, -2, 32]);
        wisp(c, 5, 0, 4, C.white);
        wisp(c, 10, -1, 3, C.white);
      },
      sw: 16,
      su: [3, 4, 0],
    });
  }

  {
    const GALV = hex('#8f9698'),
      pal = {
        h: C.woodLight,
        r: C.steel,
        b: C.brass,
        B: L(C.brass),
        R: hex('#8a3a30'),
        k: P.RUBBER,
        n: C.brass,
        g: GALV,
        G: L(GALV),
        d: D(GALV),
        s: C.iron,
        w: WATER,
      };
    add('stirrup-pump-bucket', {
      f(c, used) {
        art(c, 1, 3, ['..Bb.k', '..Rb.k', '..BR.k', '..Bb.k', 'g.Bbkk', 'GgBbgd', 'Gggggd', 'Gggggd', '.Gggd.', '.Gggd.'], pal);
        if (!used) {
          art(c, 1, 1, ['.hhhh.', '..rr.n'], pal);
          return;
        }
        art(c, 1, -2, ['.hhhh.', '..rr..', '..rr..', '..rr..'], pal); // the handle drawn up
        art(c, 6, 1, ['knn...', 'k.....'], pal); // the nozzle held out
        dots(c, WATER, [9, 0, 10, -1, 11, -1, 12, 0, 12, 1, 10, 0, 11, 2]); // a thin jet
        dots(c, C.white, [9, 1, 11, 0, 12, -1, 12, 2]);
      },
      u: [0, 3, 6],
      s(c, used) {
        art(c, 1, 3, ['...Bb.', '...Rbk', '...BRk', '...Bbk', '.s.Bbk', '.sGBbd', '.sGggd', '.sGggd', '.s.Gd.', 'ss.Gd.'], pal);
        if (!used) {
          art(c, 1, 1, ['...hh.', '...rr.'], pal);
          return;
        }
        art(c, 1, -2, ['...hh.', '...rr.', '...rr.', '...rr.'], pal);
        dots(c, P.RUBBER, [0, 4, -1, 3]);
        dots(c, C.brass, [-2, 2]);
        dots(c, WATER, [-3, 1, -4, 0, -5, 0, -5, 2, -4, 1]);
        dots(c, C.white, [-4, 2, -5, 1, -3, 0]);
      },
      su: [6, 3, 0],
    });
  }

  {
    const O = P.OAK,
      ROPE = hex('#a8966a');
    add('dumbwaiter-hatch', {
      f(c, used) {
        face(c, 1, 1, 10, 14, O); // the panelled wall round it
        c.row(14, 1, 10, D(O));
        c.col(9, 2, 13, C.night); // the rope in its slot
        for (let y = 2; y <= 13; y++) if ((y + (used ? 1 : 0)) % 3) c.set(9, y, y % 2 ? ROPE : D(ROPE));
        c.set(9, 2, C.brass);
        if (!used) {
          panel(c, 2, 3, 7, 7, C.woodLight); // the sliding door, two panels
          panel(c, 2, 8, 7, 12, C.woodLight);
          c.row(8, 4, 5, C.brass);
          dots(c, L(C.woodLight), [2, 12, 7, 3, 4, 12]); // worn edges
          return;
        }
        hollow(c, 2, 3, 7, 12, O);
        panel(c, 2, 3, 7, 4, C.woodLight); // the door pushed up
        c.row(4, 4, 5, C.brass);
        c.row(11, 2, 7, C.woodPale); // the little car and what came up in it
        c.row(12, 2, 7, D(C.woodPale));
        c.row(10, 3, 6, P.CHROME);
        c.rect(3, 8, 6, 9, C.steel);
        c.row(7, 4, 5, C.steel);
        dots(c, L(C.steel), [3, 8, 4, 7]);
        c.set(4, 6, C.brass);
        motion(c, [
          [11, 4, 11, 5],
          [11, 9, 11, 10],
        ]);
      },
      u: [0, 0, 1],
      s(c, used) {
        face(c, 2, 1, 4, 14, O);
        c.row(14, 2, 4, D(O));
        c.col(1, 3, 12, C.woodLight); // the hatch standing proud of the wall
        c.row(2, 1, 4, L(O));
        c.row(13, 1, 4, D(O));
        c.col(3, 3, 12, ROPE);
        dots(c, D(ROPE), [3, 4, 3, 7, 3, 10]);
        c.set(3, 2, C.brass);
        if (!used) return;
        c.col(1, 5, 12, C.night); // open
        c.row(10, -1, 1, P.CHROME); // the tray drawn half out
        c.rect(-1, 8, 0, 9, C.steel);
        c.set(-1, 7, C.steel);
        c.set(0, 7, C.brass);
      },
      sw: 6,
      su: [2, 0, 0],
    });
  }

  {
    const CI = hex('#3c4346'),
      LEAD = hex('#7c8088'),
      pal = { b: CI, B: L(CI) };
    add('high-cistern-chain', {
      f(c, used) {
        c.rect(1, 2, 7, 6, CI); // the cistern
        c.row(1, 1, 7, L(CI));
        c.col(1, 2, 6, L(CI));
        c.row(6, 1, 7, D(CI));
        c.rect(3, 3, 5, 4, L(CI)); // a cast panel
        c.set(4, 4, CI);
        dots(c, C.rust, [2, 5, 6, 3, 7, 5]);
        art(c, 1, 7, ['Bb', 'b.', '.b'], pal); // scroll brackets
        art(c, 6, 7, ['Bb', '.b', 'b.'], pal);
        c.col(4, 7, 22, LEAD); // the lead pipe down the wall
        dots(c, L(LEAD), [4, 9, 4, 16]);
        dots(c, D(LEAD), [4, 13, 4, 19]);
        const end = used ? 18 : 13;
        if (used) dots(c, C.steel, [8, 2]);
        else c.set(8, 1, C.steel); // the lever arm
        for (let y = used ? 3 : 2; y <= end; y++) c.set(8, y, y % 2 ? C.steel : C.iron); // the chain
        c.set(8, end + 1, C.white); // its porcelain handle
        c.set(8, end + 2, C.white);
        c.set(8, end + 3, D(C.white));
        dots(c, WATER, [2, 8, 3, 11]); // drips
        if (!used) return;
        for (let y = 8; y <= 22; y += 3) c.set(4, y, L(WATER)); // the rush down the pipe
        motion(c, [
          [2, 13, 2, 15],
          [6, 10, 6, 12],
          [2, 19, 2, 20],
        ]);
        dots(c, WATER, [3, 22, 5, 22, 6, 21]);
      },
      s(c, used) {
        c.rect(2, 2, 5, 6, CI);
        c.row(1, 2, 5, L(CI));
        c.col(2, 2, 6, L(CI));
        c.row(6, 2, 5, D(CI));
        dots(c, C.rust, [3, 5, 4, 3]);
        c.line(2, 7, 5, 10, CI); // the bracket back to the wall
        c.col(5, 7, 22, LEAD);
        dots(c, L(LEAD), [5, 12, 5, 17]);
        const end = used ? 18 : 13;
        c.set(1, used ? 2 : 1, C.steel);
        for (let y = used ? 3 : 2; y <= end; y++) c.set(1, y, y % 2 ? C.steel : C.iron);
        c.set(1, end + 1, C.white);
        c.set(1, end + 2, C.white);
        c.set(1, end + 3, D(C.white));
        if (!used) return;
        for (let y = 9; y <= 22; y += 3) c.set(5, y, L(WATER));
        motion(c, [
          [3, 12, 3, 14],
          [3, 18, 3, 19],
        ]);
      },
      sw: 7,
    });
  }

  {
    const PN = hex('#b9a27a'), // scrubbed pine
      EA = hex('#6a5038');
    add('earth-closet-hopper', {
      f(c, used) {
        face(c, 3, 1, 7, 7, D(PN)); // the hopper of dry earth behind
        c.row(1, 3, 7, PN);
        face(c, 1, 8, 9, 14, PN); // the box seat
        planksV(c, 1, 9, 9, 14, D(PN), 3);
        c.row(14, 1, 9, D(PN));
        c.set(10, 10, C.iron); // the lever's pivot
        if (!used) {
          c.row(7, 1, 9, L(PN)); // the lid
          c.set(5, 7, D(PN));
          c.col(10, 6, 9, C.iron);
          c.set(10, 5, C.woodLight);
          return;
        }
        c.rect(2, 3, 8, 7, L(PN)); // the lid up
        c.frame(2, 3, 8, 7, PN);
        c.row(8, 3, 7, C.night); // the hole
        dots(c, EA, [5, 5, 4, 6, 6, 6, 5, 7, 4, 8, 6, 8, 5, 4]); // dry earth spilling down
        dots(c, L(EA), [5, 6, 5, 8]);
        c.line(10, 10, 12, 8, C.iron); // the lever pulled
        c.set(12, 7, C.woodLight);
      },
      u: [0, 0, 2],
      s(c, used) {
        face(c, 7, 1, 10, 14, D(PN)); // the hopper rising at the back
        c.row(1, 7, 10, PN);
        face(c, 1, 8, 7, 14, PN);
        planksV(c, 1, 9, 7, 14, D(PN), 3);
        c.row(14, 1, 10, D(PN));
        c.set(5, 11, C.iron);
        if (!used) {
          c.row(7, 1, 6, L(PN));
          c.col(5, 7, 10, C.iron);
          c.set(5, 6, C.woodLight);
          return;
        }
        c.col(6, 2, 7, L(PN)); // the lid up against the hopper
        c.row(8, 2, 5, C.night);
        dots(c, EA, [5, 5, 4, 6, 4, 7, 3, 8, 5, 3]);
        dots(c, L(EA), [5, 4, 4, 8]);
        c.line(5, 11, 2, 9, C.iron);
        c.set(1, 8, C.woodLight);
      },
    });
  }

  /* ---------- fans, pumps and sweepers ---------- */

  {
    const CL = hex('#a89a78'), // the cloth, faded
      FR = hex('#8a5a4a'),
      ROPE = hex('#b3a57c');
    add('punkah-fan-pull-cord', {
      f(c, used) {
        c.row(1, 4, 22, C.woodDark); // the batten on the ceiling
        c.set(22, 1, C.brass); // the pulley
        const y = used ? 2 : 3;
        c.col(5, 2, y, C.woodDark);
        c.col(18, 2, y, C.woodDark);
        c.row(y, 2, 20, C.wood);
        c.rect(2, y + 1, 20, y + (used ? 2 : 3), CL);
        c.row(y + 1, 2, 20, L(CL));
        dots(c, D(CL), [6, y + 2, 11, y + 2, 15, y + 2, 9, y + 3, 17, y + 3].slice(0, used ? 6 : 10));
        if (!used) {
          for (let x = 2; x <= 20; x++) {
            c.set(x, 7, FR);
            if (x % 2) c.set(x, 8, D(FR));
          }
          dots(c, ROPE, [22, 2, 22, 3, 22, 4, 22, 5, 21, 6, 22, 7, 22, 8]); // the cord hanging slack
          return;
        }
        for (let x = 2; x <= 20; x++) {
          const k = [0, 0, 1, 1, 0, -1][x % 6]; // the fringe flying
          c.set(x, 5 + Math.max(0, k), FR);
          c.set(x, 6 + k, D(FR));
          if (x % 3 === 0) c.set(x, 7 + k, FR);
        }
        c.col(22, 2, 10, ROPE); // the cord pulled taut
        motion(c, [
          [3, 9, 7, 9],
          [10, 10, 14, 10],
          [16, 9, 19, 9],
        ]);
      },
      us: [24, 12],
      s(c, used) {
        if (!used) {
          c.row(1, 2, 4, C.woodDark);
          c.set(4, 1, C.brass);
          c.col(2, 2, 3, C.wood);
          c.col(2, 4, 6, CL);
          c.set(2, 4, L(CL));
          c.set(2, 7, FR);
          c.set(2, 8, D(FR));
          c.col(4, 2, 8, ROPE);
          return;
        }
        c.row(1, 5, 10, C.woodDark);
        c.set(10, 1, C.brass);
        c.line(6, 2, 4, 4, C.wood); // swung back
        c.line(4, 4, 2, 6, CL);
        c.set(3, 5, L(CL));
        dots(c, FR, [1, 7, 2, 7]);
        dots(c, D(FR), [1, 8, 0, 7]);
        c.line(10, 2, 5, 3, ROPE);
        c.col(10, 2, 8, ROPE);
        motion(c, [
          [6, 6, 6, 8],
          [8, 5, 8, 7],
          [4, 9, 5, 9],
        ]);
      },
      sw: 6,
      sus: [12, 11],
    });
  }
};
