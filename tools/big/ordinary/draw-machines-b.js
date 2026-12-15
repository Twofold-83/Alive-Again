/* Ordinary: machines, part b — the cranks of the kitchen and the dairy (knife cleaner, freezer, beater, mixers,
 * slicers, mills, churn, separator, butter worker), and the things that cook: ranges, paraffin and gas cookers,
 * the spit and the bottle jack before the fire. Bodies are shapes, the small ones pixel art. "Used" is the thing
 * working: a crank thrown over, a wheel blurred, flames lit, something coming out of the spout. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, board, bricks, wisp, motion, planksV, panel, glow } = H;

  const IR = hex('#3e3e48'), // cast iron
    WATER = hex('#7f98a0'),
    BLUEF = hex('#6fa0d0'), // a gas or paraffin flame
    MEAT = hex('#b06a5c'),
    ROAST = hex('#8a5228'),
    FAT = hex('#d8c070'),
    DUST = hex('#a09a90');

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
  /** A little kettle standing on yb, its spout to the right (4 wide, 4 high). */
  const kettle = (c, x, yb, col = P.COPPER) =>
    art(c, x, yb - 3, ['.kk..', 'k..k.', 'lccck', 'cccd.'], { k: C.ironDark, c: col, l: L(col), d: D(col) });

  /* ---------- cranks of the kitchen ---------- */

  add('knife-cleaning-machine-drum', {
    f(c, used) {
      const W = P.OAK,
        turn = used ? 0.5 : 0;
      c.line(4, 10, 2, 14, IR); // the iron stand
      c.line(5, 10, 3, 14, IR);
      c.line(9, 10, 11, 14, IR);
      c.line(8, 10, 10, 14, D(IR));
      c.row(14, 1, 3, IR);
      c.row(14, 10, 12, IR);
      if (!used) dots(c, DUST, [5, 14, 7, 14, 8, 14]); // emery dust on the floor
      c.oval(3, 3, 10, 10, D(W)); // the drum
      c.oval(4, 4, 9, 9, W);
      dots(c, L(W), [4, 5, 5, 4, 5, 6]);
      dots(c, D(W), [8, 8, 7, 9, 9, 7]);
      for (const a of [-1.57, -0.6, 0.45, 2.6, 3.65]) {
        const ca = Math.cos(a + turn),
          sa = Math.sin(a + turn);
        c.set(6.5 + ca * 3.6, 6.5 + sa * 3.6, K); // a slot in the rim...
        c.set(6.5 + ca * 4.7, 6.5 + sa * 4.7, C.bone); // ...and the knife's handle sticking out
        c.set(6.5 + ca * 5.6, 6.5 + sa * 5.6, D(C.bone));
      }
      c.rect(6, 6, 7, 7, C.steel); // the crank in the middle
      if (!used) {
        c.line(7, 7, 9, 9, C.ironDark);
        c.set(10, 9, C.woodPale);
        c.set(10, 10, C.woodPale);
        return;
      }
      c.line(6, 6, 4, 4, C.ironDark);
      c.set(3, 3, C.woodPale);
      c.set(3, 4, C.woodPale);
      motion(c, [
        [11, 2, 12, 3],
        [1, 10, 2, 11],
      ]);
      dots(c, DUST, [12, 12, 13, 11, 14, 12, 13, 13, 15, 13, 12, 14, 14, 14, 15, 11, 5, 14, 7, 13, 8, 14, 6, 12]); // a puff of grey dust
    },
    u: [0, 0, 3],
    s(c, used) {
      const W = P.OAK;
      c.rect(3, 11, 4, 14, IR);
      c.rect(9, 11, 10, 14, D(IR));
      c.row(14, 2, 4, IR);
      c.row(14, 9, 11, IR);
      c.row(12, 5, 8, D(IR));
      c.rect(4, 3, 9, 10, W); // the drum seen thick
      c.col(4, 3, 10, D(W));
      c.col(5, 3, 10, L(W));
      c.col(9, 3, 10, D(W));
      c.row(3, 5, 8, L(W));
      const hs = used ? [6, 1, 8, 1, 10, 4, 10, 8] : [5, 1, 7, 1, 10, 6, 10, 9];
      for (let i = 0; i < hs.length; i += 2) {
        c.set(hs[i], hs[i + 1], C.bone); // knife handles round the rim
        if (hs[i + 1] === 1) c.set(hs[i], 2, D(C.bone));
      }
      c.row(6, 2, 3, C.ironDark); // the crank at the front
      if (!used) {
        c.col(1, 6, 8, C.woodPale);
        return;
      }
      c.col(1, 4, 6, C.woodPale);
      motion(c, [[0, 8, 1, 9]]);
      dots(c, DUST, [-1, 12, 0, 11, 1, 13, -1, 14, 6, 14, 7, 13, 12, 13, 12, 11]);
    },
    su: [2, 0, 1],
  });

  {
    const W = P.PINE,
      ICE = hex('#c4d4d8');
    const pail = (c, used) => {
      c.rect(1, 4, 7, 8, W); // the pail, a little narrower at the foot
      c.rect(2, 9, 6, 10, W);
      planksV(c, 1, 4, 7, 10, D(W), 2);
      c.col(1, 4, 8, L(W));
      c.row(5, 1, 7, C.iron); // hoops
      c.row(9, 2, 6, C.iron);
      dots(c, C.white, [2, 10, 4, 10, 5, 10, 3, 9]); // rock salt crusted round the foot
      c.row(3, 1, 7, IR); // the gear frame across the top
      c.rect(3, 2, 5, 3, IR);
      c.set(4, 2, C.steel);
      if (!used) return;
      c.row(4, 1, 7, ICE); // ice and salt packed round the can, frost on the metal
      dots(c, C.white, [2, 4, 5, 4, 7, 4, 3, 3, 5, 3, 1, 3]);
      dots(c, WATER, [0, 10, -1, 10, 1, 10, 7, 10, 8, 10, 9, 10, 6, 10]); // a puddle at the foot
    };
    add('ice-cream-freezer-crank', {
      f(c, used) {
        pail(c, used);
        if (!used) {
          c.set(7, 2, C.ironDark);
          c.row(1, 6, 7, C.woodPale);
          return;
        }
        c.col(8, 3, 4, C.ironDark); // the handle thrown over
        c.col(8, 5, 6, C.woodPale);
        motion(c, [
          [7, 1, 8, 1],
          [9, 2, 9, 2],
        ]);
      },
      u: [2, 0, 2],
      s(c, used) {
        pail(c, used);
        if (!used) {
          c.set(7, 2, C.ironDark);
          c.row(1, 6, 7, C.woodPale);
          return;
        }
        for (const [x, y] of [
          [3, 0],
          [5, 0],
          [2, 1],
          [6, 1],
          [3, 2],
          [5, 2],
          [4, 1],
          [2, 3],
          [6, 3],
          [4, -1],
        ])
          c.set(x, y, (x + y) % 2 ? C.ash : C.woodPale); // the crank a blur
      },
      su: [2, 2, 2],
    });
  }

  {
    const pal = {
      w: hex('#8a3a30'),
      s: C.steel,
      S: L(C.steel),
      g: P.PEWTER,
      G: L(P.PEWTER),
      d: C.rust,
      r: hex('#9a3a30'),
      a: C.ash,
      f: hex('#d8d2b4'),
      F: C.white,
      e: P.ENAMEL,
      E: D(P.ENAMEL),
    };
    add('egg-beater-rotary', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.ww.', 'gGs.', 'GdGr', 'gGs.', '.ss.', 'S..s', 'S..s', '.ss.'], pal);
        art(c, 3, 1, ['.ww.', 'gGsr', 'GdG.', 'gGs.', '.ss.', 'a.a.', '.a.a'], pal);
        art(c, 1, 7, ['.fFa.aff', 'efFffFfe', 'EeeeeeeE', '.EeeeeE.'], pal); // a blur in a bowl of froth
        dots(c, C.white, [2, 6, 7, 5]);
      },
      w: 6,
      us: [10, 12],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['ww', 'Gs', 'Gr', 'Gs', '.s', 'Ss', 'Ss', '.s'], pal);
        art(c, 4, 1, ['ww', 'Gs', 'rs', 'Gs', '.s', 'a.', '.a'], pal);
        art(c, 1, 7, ['.fFfa.ff', 'efFffFfe', 'EeeeeeeE', '.EeeeeE.'], pal);
        dots(c, C.white, [2, 6, 7, 5]);
      },
      sw: 4,
      sus: [10, 12],
    });
  }

  add('bread-mixer-bucket-crank', {
    f(c, used) {
      const T = P.TIN,
        DOUGH = hex('#d2c6a0');
      if (used) {
        c.oval(1, 1, 7, 6, DOUGH); // the dough heaving up over the rim
        dots(c, L(DOUGH), [2, 2, 3, 1, 4, 2]);
        dots(c, D(DOUGH), [6, 3, 5, 2, 3, 3]);
      }
      c.rect(1, 5, 7, 9, T); // the bucket
      c.rect(2, 10, 6, 11, T);
      c.col(1, 5, 9, L(T));
      c.col(3, 6, 11, L(T));
      c.col(7, 5, 9, D(T));
      c.row(5, 1, 7, L(L(T)));
      c.row(8, 1, 7, D(T));
      c.row(11, 2, 6, D(T));
      c.row(4, 1, 7, IR); // the cross bar, the gear in its middle
      c.set(4, 3, IR);
      if (!used) {
        c.row(2, 4, 6, C.ironDark); // the crank
        c.col(7, 1, 2, C.woodPale);
        return;
      }
      dots(c, C.ironDark, [5, 3, 5, 2, 3, 2]); // the hook working through it
      c.row(3, 1, 3, C.ironDark);
      c.col(1, 1, 2, C.woodPale);
      motion(c, [[7, 0, 8, 1]]);
    },
    u: [0, 1, 1],
    s(c, used) {
      /* turned: the cross bar end on over the rim, the crank coming straight at us */
      const T = P.TIN,
        DOUGH = hex('#d2c6a0');
      if (used) {
        c.oval(1, 1, 7, 6, DOUGH);
        dots(c, L(DOUGH), [2, 3, 3, 2, 6, 2]);
        dots(c, D(DOUGH), [6, 4, 2, 4, 5, 1]);
      }
      c.rect(1, 5, 7, 9, T);
      c.rect(2, 10, 6, 11, T);
      c.col(1, 5, 9, L(T));
      c.col(3, 6, 11, L(T));
      c.col(7, 5, 9, D(T));
      c.row(5, 1, 7, L(L(T)));
      c.row(8, 1, 7, D(T));
      c.row(11, 2, 6, D(T));
      c.rect(3, 3, 5, 4, IR); // the bar's end and its gear
      c.set(4, 4, C.ironDark);
      if (!used) {
        c.rect(4, 1, 4, 2, C.woodPale); // the crank's grip, towards us
        c.set(5, 2, C.ironDark);
        return;
      }
      c.set(3, 2, C.ironDark);
      c.rect(5, 1, 5, 2, C.woodPale);
      c.set(4, 2, C.ironDark);
      motion(c, [[6, 0, 7, 1]]);
    },
    su: [0, 1, 1],
  });

  {
    const PA = hex('#d8c890'),
      pal = { C: L(P.CHROME), c: P.CHROME, d: D(P.CHROME), k: P.BLACKP, n: C.ironDark, i: C.iron, w: C.woodPale, p: PA, P: L(PA), q: D(PA) };
    add('pasta-machine-crank', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['CCCC.w', 'kccd.w', 'cccdii', '.ii...', '.i....'], pal);
        art(c, 1, 1, ['CCCC..', 'kccd..', 'cpPdii', '.pP..w', '.pP..w', '.pP...', '.pq...', '.pP...', 'ppP...', 'Pp....'], pal); // a sheet draping down
      },
      us: [8, 12],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['CnnC', 'cccd', 'cwcd', '.ii.', '.i..'], pal);
        art(c, 1, 1, ['CnnC', 'Pccd', 'pcwd', 'pii.', 'pi..', 'q...', 'p...', 'P...', 'pp..', '.p..'], pal);
      },
      sw: 6,
      sus: [6, 12],
    });
  }

  {
    const SAU = hex('#c08a80'),
      pal = { C: C.iron, c: IR, d: C.ironDark, t: P.TIN, i: C.ironDark, k: C.woodPale, r: hex('#6a2a28'), s: SAU, S: L(SAU) };
    add('sausage-stuffer-crank', {
      w: 16,
      h: 9,
      // the lying barrel lit along its top, the tin nozzle to the left, the plunger rod and the crank at the back
      f(c, used) {
        const p = { ...pal, G: hex('#7c7c88'), C: hex('#5c5c68'), c: hex('#44444e'), g: C.steel, T: D(P.TIN), i: C.iron };
        if (!used) return art(c, 1, 1, ['............kk', '...GGGGGG...C.', 'tTGCCrCCCgggC.', '.tGCCCCCCg..C.', '...cccccc.....', '...i....i.....', '..ii....ii....'], p);
        art(c, 1, 1, ['..............', '...GGGGGG.....', 'tTGCCrCCCgggC.', '.tGCCCCCCg..C.', '...cccccc...C.', '...i....i...kk', '..ii....ii....'], p);
        art(c, -5, 3, ['....sS', '...s..', '.sSs..', 's...s.', 'SsSsS.'], p); // a long pink sausage coiling out
      },
      u: [6, 0, 0],
      s(c, used) {
        const p = { ...pal, G: hex('#7c7c88'), C: hex('#5c5c68'), c: hex('#44444e'), T: D(P.TIN), i: C.iron };
        if (!used) return art(c, 1, 1, ['.....kk', '.GGGG.C', 'GCttCCC', 'GCtTCc.', '.cccc..', '.i..i..', 'ii..ii.'], p);
        art(c, 1, 1, ['.......', '.GGGG..', 'GCssCCC', 'GCsSCcC', '.csSc.kk', '.is.i..', 'iiSsii.'], p);
        dots(c, SAU, [2, 7, 1, 7, 0, 7, -1, 6, -2, 7]);
        dots(c, L(SAU), [0, 7]);
      },
      sw: 10,
      su: [3, 0, 0],
    });
  }

  /* ---------- cookers ---------- */

  {
    const EN = hex('#cbc4aa'), // cream enamel
      BK = hex('#2e2e36');
    const lid = (c, x) => {
      c.rect(x, 2, x + 5, 3, P.CHROME); // a domed hob lid
      c.row(1, x + 1, x + 4, L(P.CHROME));
      c.set(x, 2, L(P.CHROME));
      c.row(3, x, x + 5, D(P.CHROME));
    };
    const door = (c, x0, y0, x1, y1) => {
      panel(c, x0, y0, x1, y1, EN);
      c.set(x1 - 1, y0 + 1, P.CHROME);
    };
    add('range-enamel-heat-store', {
      f(c, used) {
        c.rect(1, 4, 18, 15, EN);
        c.col(1, 5, 15, L(EN));
        c.row(4, 1, 18, BK); // the black top
        c.row(16, 1, 18, BK);
        c.row(6, 2, 17, P.CHROME); // the towel rail
        dots(c, D(P.CHROME), [2, 6, 17, 6]);
        door(c, 3, 8, 8, 10);
        door(c, 3, 12, 8, 14);
        door(c, 11, 12, 16, 14);
        dots(c, BK, [10, 9, 17, 13, 2, 15, 9, 15]); // chips showing the iron
        lid(c, 11);
        if (!used) {
          lid(c, 3);
          door(c, 11, 8, 16, 10);
          return;
        }
        c.oval(3, -5, 8, 1, P.CHROME); // a lid raised...
        c.oval(4, -4, 7, 0, D(P.CHROME));
        c.row(3, 3, 8, C.ironDark);
        kettle(c, 4, 3); // ...and a kettle on the hot plate
        wisp(c, 9, 0, 4);
        wisp(c, 10, -3, 3);
        c.rect(11, 8, 16, 10, hex('#5a3420')); // an oven open, warm inside
        c.rect(12, 9, 15, 10, C.flame);
        c.row(10, 12, 15, C.flameLight);
        c.rect(17, 8, 21, 10, EN); // its door swung out
        c.col(17, 8, 10, D(EN));
        c.row(8, 18, 21, L(EN));
        c.rect(19, 9, 20, 9, hex('#a8a290'));
      },
      u: [0, 7, 4],
      s(c, used) {
        c.rect(1, 4, 10, 15, EN);
        c.col(1, 5, 15, L(EN));
        c.row(4, 1, 10, BK);
        c.row(16, 1, 10, BK);
        c.col(2, 8, 14, D(EN)); // the doors' edge at the front
        c.set(1, 6, P.CHROME);
        panel(c, 4, 7, 8, 13, EN);
        dots(c, BK, [3, 15, 9, 11]);
        c.rect(9, 1, 10, 3, BK); // the flue up the back
        c.col(9, 1, 3, C.iron);
        if (!used) {
          c.rect(2, 2, 7, 3, P.CHROME);
          c.row(1, 3, 6, L(P.CHROME));
          c.row(3, 2, 7, D(P.CHROME));
          return;
        }
        c.line(7, 3, 8, -2, P.CHROME); // the lid up
        c.line(8, 3, 9, -2, D(P.CHROME));
        kettle(c, 2, 3);
        wisp(c, 6, 0, 4);
        wisp(c, 4, -2, 4);
        wisp(c, 7, -3, 3);
      },
      sw: 12,
      su: [0, 7, 0],
    });
  }

  {
    const BK = hex('#2e2e36'),
      GRN = hex('#4a6652'),
      MICA = hex('#7a5a3a');
    const chimney = (c, x, lit) => {
      c.rect(x, 5, x + 1, 8, GRN); // a burner chimney with its mica window
      c.col(x, 5, 8, L(GRN));
      c.set(x, 7, lit ? C.flame : MICA);
      c.set(x + 1, 7, lit ? C.flameLight : D(MICA));
      c.row(3, x, x + 1, C.iron);
    };
    add('paraffin-cooker-two-burner', {
      f(c, used) {
        c.col(1, 4, 12, BK); // the frame on its legs
        c.col(8, 4, 12, BK);
        c.row(4, 1, 8, BK);
        c.row(9, 1, 10, C.brass); // the feed pipe
        c.row(10, 1, 8, BK);
        chimney(c, 2, used);
        chimney(c, 6, used);
        c.rect(9, 5, 10, 8, C.glassLight); // the glass tank
        c.rect(9, 7, 10, 8, hex('#8a9a8a'));
        c.row(4, 9, 10, BK);
        c.rect(5, 1, 8, 3, BK); // the little oven box
        c.row(1, 5, 8, L(BK));
        c.set(7, 2, used ? C.flame : C.iron);
        if (!used) return;
        dots(c, BLUEF, [2, 3, 3, 3]);
        dots(c, L(BLUEF), [2, 2, 3, 2]);
        kettle(c, 1, 1);
        art(c, 5, -1, ['ssssii', '.ss...'], { s: C.steel, i: C.ironDark }); // a pan keeping warm on the oven
        wisp(c, 5, -2, 3);
        wisp(c, 7, -3, 2);
      },
      u: [0, 5, 1],
      s(c, used) {
        c.col(2, 4, 12, BK);
        c.col(7, 4, 12, BK);
        c.row(4, 2, 7, BK);
        c.row(10, 2, 7, BK);
        c.rect(4, 5, 5, 8, GRN);
        c.col(4, 5, 8, L(GRN));
        c.set(4, 7, used ? C.flame : MICA);
        c.set(5, 7, used ? C.flameLight : D(MICA));
        c.row(9, 2, 7, C.brass);
        c.rect(1, 5, 2, 8, C.glassLight); // the tank at the front edge
        c.rect(1, 7, 2, 8, hex('#8a9a8a'));
        c.row(4, 1, 2, BK);
        c.rect(3, 1, 7, 3, BK);
        c.row(1, 3, 7, L(BK));
        c.set(4, 2, used ? C.flame : C.iron);
        if (!used) return;
        dots(c, BLUEF, [4, 4, 5, 4, 3, 4]);
        kettle(c, 3, 0);
        wisp(c, 7, -3, 3);
        dots(c, BLUEF, [0, 9, 8, 6]);
      },
      sw: 9,
      su: [1, 6, 1],
    });
  }

  {
    const pal = {
      i: IR,
      d: C.night,
      l: L(C.brass),
      B: C.brass,
      b: D(C.brass),
      p: C.steel,
      f: BLUEF,
      F: L(BLUEF),
      t: P.TIN,
      T: L(P.TIN),
      D: D(P.TIN),
      s: hex('#4a4640'),
    };
    add('primus-stove-brass', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['i..i', '.ii.', 'lBsb', 'b..b'], pal);
        art(c, 1, -2, ['TTTt', 'tttD', 'fFFf', '.ii.', 'lBsb', 'b..b'], pal); // roaring under a little pot
        dots(c, BLUEF, [0, 1, 5, 0]);
        wisp(c, 3, -3, 2);
      },
      u: [1, 5, 1],
    });
  }

  {
    const pal = (hot) => ({
      i: C.ironDark,
      b: C.brass,
      B: hot ? C.flameLight : L(C.brass),
      l: hot ? C.flame : L(C.brass),
      d: D(C.brass),
      m: hot ? ROAST : MEAT,
      M: hot ? L(ROAST) : L(MEAT),
      t: P.TIN,
      T: hot ? hex('#b8a070') : L(P.TIN),
      f: FAT,
    });
    const JACK = ['iiii', '.i..', '.bb.', 'lBbd', 'lBbd', 'lBbd', '.bd.', '.i..'];
    const PAN = ['.ifffi.', '..iii..'];
    add('bottle-jack-roaster', {
      f(c, used) {
        if (!used) return art(c, 1, 1, [...JACK, 'mMm.', 'mMMm', 'mmMm', '.mm.'], pal(false));
        art(c, 2, 1, [...JACK, '.mMm', 'mMMm', 'mMmm', '.mm.', '..f.', '.f..'], pal(true));
        art(c, 0, 15, PAN, pal(true)); // fat dripping into the pan
        motion(c, [
          [0, 10, 0, 11],
          [7, 11, 7, 12],
        ]);
      },
      us: [8, 18],
      s(c, used) {
        const SCREEN = ['....tt', '.....T', '.....T', '.....T', '.....T', '.....T', '.....T', '.....T', '.....T', '....tt'];
        if (!used) {
          art(c, 1, 3, SCREEN, pal(false)); // the tin screen behind
          return art(c, 1, 1, [...JACK, '.Mm.', 'mMmm', 'mMmm', '.mm.'], pal(false));
        }
        art(
          c,
          1,
          3,
          [...SCREEN, '.....T', '.....T', '....tt'].filter((l, i) => i !== 9),
          pal(true),
        );
        art(c, 1, 1, [...JACK, '.Mm.', '.Mm.', '.Mm.', '.mm.', '.f..', '..f.'], pal(true));
        art(
          c,
          0,
          15,
          PAN.map((l) => l.slice(0, 6)),
          pal(true),
        );
      },
      sw: 8,
      sus: [8, 18],
    });
  }

  add('hearth-spit-clockwork', {
    f(c, used) {
      const bird = used ? ROAST : hex('#c9a888');
      if (used) {
        c.rect(7, 13, 16, 14, hex('#6a2a20')); // embers behind
        dots(c, C.flame, [7, 13, 9, 12, 10, 13, 12, 12, 13, 13, 15, 12, 16, 13, 11, 14, 14, 14]);
        dots(c, C.flameLight, [8, 14, 12, 13, 15, 13]);
        dots(c, C.red, [8, 12, 14, 12, 11, 11]);
      }
      for (const x of [5, 17]) {
        c.col(x, 3, 13, IR); // a tall firedog
        c.set(x, 2, C.brass);
        c.set(x - 1, 3, IR);
        c.row(14, x - 1, x + 1, IR);
        c.set(x - 1, 13, IR);
        c.set(x + 1, 13, D(IR));
        c.set(x - 1, 7, C.iron); // the hook the spit lies in
      }
      c.rect(8, 13, 14, 14, C.ironDark); // the drip pan
      c.row(13, 8, 14, used ? FAT : C.iron);
      c.row(7, 3, 19, C.steel); // the spit
      c.set(19, 7, C.woodPale);
      c.oval(8, 5, 14, 9, bird); // the fowl
      dots(c, L(bird), [9, 5, 10, 5, 9, 6]);
      dots(c, D(bird), [13, 8, 12, 9, 14, 7]);
      c.set(14, 10, bird);
      c.set(15, 9, bird); // a drumstick
      c.set(8, 7, C.steel);
      c.rect(1, 4, 3, 8, C.brass); // the clockwork jack
      c.row(4, 1, 3, L(C.brass));
      c.set(2, 6, C.ironDark);
      c.set(1, 7, C.steel);
      const wy = used ? 12 : 10; // its weight runs down as it turns
      for (let y = 9; y < wy; y++) c.set(2, y, y % 2 ? C.steel : C.iron);
      c.rect(1, wy, 3, wy + 1, C.stoneDark);
      c.row(wy, 1, 3, C.stone);
      if (!used) return;
      dots(c, FAT, [10, 10, 12, 11, 11, 12]);
      motion(c, [
        [15, 4, 16, 5],
        [7, 9, 7, 10],
        [10, 3, 11, 3],
      ]);
    },
    s(c, used) {
      const bird = used ? ROAST : hex('#c9a888');
      if (used) {
        c.rect(1, 13, 8, 14, hex('#6a2a20'));
        dots(c, C.flame, [1, 13, 2, 12, 3, 13, 6, 12, 7, 13, 8, 12]);
        dots(c, C.flameLight, [2, 14, 7, 14, 6, 13]);
      }
      c.oval(2, 5, 7, 9, bird); // the fowl end on
      dots(c, L(bird), [3, 5, 2, 6]);
      dots(c, D(bird), [7, 8, 6, 9]);
      c.col(4, 3, 12, IR); // the firedog, the spit pointing at us
      c.set(4, 2, C.brass);
      c.row(13, 2, 6, IR);
      c.set(2, 14, IR);
      c.set(6, 14, D(IR));
      c.set(3, 12, IR);
      c.set(5, 12, D(IR));
      c.set(4, 7, C.steel);
      c.set(5, 7, L(C.steel));
      if (!used) return;
      dots(c, FAT, [3, 10, 5, 11]);
      motion(c, [[8, 4, 8, 5]]);
    },
    sw: 10,
  });

  /* ---------- the dairy ---------- */

  {
    const SY = hex('#cfc6aa'), // sycamore scrubbed white
      BUT = hex('#d8c478'),
      top = (x) => 3 + Math.round((x - 1) / 7.5);
    const pailAt = (c, x, y) => {
      c.rect(x, y, x + 3, y + 2, P.TIN);
      c.row(y, x, x + 3, L(P.TIN));
      c.col(x + 3, y, y + 2, D(P.TIN));
    };
    add('butter-worker-table', {
      f(c, used) {
        c.rect(3, 6, 4, 12, D(SY)); // legs
        c.rect(10, 7, 11, 12, D(SY));
        c.col(3, 6, 12, SY);
        c.col(10, 7, 12, SY);
        for (let x = 1; x <= 16; x++) {
          const t = top(x);
          c.col(x, t, t + 2, SY); // the sloping tray
          c.set(x, t, L(SY));
          c.set(x, t + 2, D(SY));
        }
        c.set(1, 2, SY);
        pailAt(c, 13, 10); // the pail for the buttermilk
        const rx = used ? 6 : 9;
        if (used) {
          c.rect(4, 2, 8, 2, BUT); // the butter being rolled
          c.rect(5, 1, 7, 1, L(BUT));
          c.set(8, 3, BUT);
          dots(c, C.white, [10, 4, 12, 4, 14, 5, 15, 5, 16, 8, 16, 9]); // buttermilk running down
          c.row(10, 13, 16, C.white);
        }
        for (let i = 0; i < 4; i++) c.col(rx + i, top(rx + i) - 2, top(rx + i) - 1, i % 2 ? hex('#9a917a') : SY); // the ribbed roller
        c.line(rx + 3, top(rx) - 2, rx + 6, top(rx) - 4, C.woodPale); // its handle
        if (used) motion(c, [[12, 0, 13, 1]]);
      },
      u: [0, 1, 0],
      s(c, used) {
        c.rect(2, 8, 3, 12, D(SY));
        c.rect(8, 8, 9, 12, D(SY));
        c.col(2, 8, 12, SY);
        c.col(8, 8, 12, SY);
        c.rect(1, 5, 10, 7, SY); // the tray end on
        c.col(1, 4, 7, L(SY));
        c.col(10, 4, 7, SY);
        c.row(7, 1, 10, D(SY));
        c.row(5, 2, 9, hex('#9a917a'));
        pailAt(c, 4, 10);
        if (used) {
          c.row(5, 3, 7, BUT);
          c.row(4, 4, 6, L(BUT));
          dots(c, C.white, [5, 8, 5, 9]);
          c.row(10, 4, 7, C.white);
        }
        const ry = used ? 3 : 4;
        for (let x = 2; x <= 9; x++) c.set(x, ry, x % 2 ? hex('#9a917a') : SY); // the roller across it
        c.col(used ? 7 : 5, 1, ry - 1, C.woodPale); // the handle sticking up
      },
      sw: 12,
    });
  }

  {
    const RD = hex('#8a3028'),
      T = P.TIN,
      CREAM = hex('#d8cf9a');
    const body = (c, x) => {
      c.rect(x, 15, x + 5, 16, RD); // the red pedestal
      c.row(15, x, x + 5, L(RD));
      c.rect(x + 1, 10, x + 4, 14, RD);
      c.col(x + 1, 10, 14, L(RD));
      c.rect(x, 7, x + 5, 9, RD);
      c.row(7, x, x + 5, L(RD));
      dots(c, C.ironDark, [x + 4, 12, x + 1, 16]);
      c.rect(x + 1, 5, x + 4, 6, T); // the stack of discs under the bowl
      c.row(6, x + 1, x + 4, D(T));
      c.rect(x - 1, 1, x + 5, 2, T); // the big tinned bowl
      c.rect(x, 3, x + 4, 4, T);
      c.row(1, x - 1, x + 5, L(T));
      c.col(x + 1, 2, 4, L(T));
      c.set(x + 4, 4, D(T));
    };
    add('cream-separator-crank', {
      f(c, used) {
        body(c, 4);
        c.row(5, 1, 4, T); // two spouts
        c.set(1, 6, D(T));
        c.row(7, 3, 3, T);
        c.set(3, 8, D(T));
        c.set(10, 8, C.steel); // the crank
        if (!used) {
          c.col(10, 9, 10, C.ironDark);
          c.col(10, 11, 12, C.woodPale);
          return;
        }
        c.col(10, 6, 7, C.ironDark);
        c.col(10, 4, 5, C.woodPale);
        motion(c, [[10, 10, 10, 11]]);
        c.col(1, 7, 12, CREAM); // cream from one, milk from the other
        c.col(3, 9, 13, C.white);
        c.rect(-1, 13, 1, 16, T);
        c.row(13, -1, 1, CREAM);
        c.col(-1, 14, 16, L(T));
        c.rect(2, 14, 4, 16, D(T));
        c.row(14, 2, 4, C.white);
      },
      w: 12,
      u: [2, 0, 0],
      s(c, used) {
        body(c, 2);
        c.set(1, 5, T);
        c.set(1, 7, T);
        c.rect(4, 8, 5, 9, C.steel); // the crank towards us
        if (!used) {
          c.line(5, 9, 6, 11, C.ironDark);
          c.set(6, 12, C.woodPale);
          return;
        }
        c.line(4, 8, 3, 6, C.ironDark);
        c.set(3, 5, C.woodPale);
        motion(c, [[7, 11, 7, 12]]);
        c.col(0, 6, 12, CREAM);
        c.col(1, 8, 13, C.white);
        c.rect(-2, 13, 0, 16, T);
        c.row(13, -2, 0, CREAM);
        c.rect(1, 14, 2, 16, D(T));
        c.row(14, 1, 2, C.white);
      },
      sw: 10,
      su: [3, 0, 0],
    });
  }

  {
    const SMOKE = hex('#6a5646'),
      pal = (on) => ({
        I: C.iron,
        i: IR,
        c: C.ironDark,
        d: C.night,
        k: C.woodPale,
        s: C.ironDark,
        e: on ? C.flame : hex('#4a4040'),
        E: on ? C.flameLight : hex('#5a5050'),
        b: hex('#5a3a22'),
      });
    add('coffee-roaster-drum', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['..IIII.k', 'ciiiiicc', '..iddi..', '..iiii..', '.s....s.', '.seEees.'], pal(false));
        art(c, 1, 1, ['..IIII..', 'ciiiiicc', '..idbi.k', '..iiii..', '.s.b..s.', '.seEees.'], pal(true));
        wisp(c, 3, 0, 4, SMOKE);
        wisp(c, 5, -1, 3, SMOKE);
        motion(c, [[8, 0, 9, 1]]);
      },
      u: [0, 4, 1],
      s(c, used) {
        c.col(2, 5, 6, C.ironDark); // the stove it sits over
        c.col(5, 5, 6, C.ironDark);
        c.row(6, 2, 5, used ? C.flame : hex('#4a4040'));
        if (used) c.set(3, 6, C.flameLight);
        c.oval(1, 1, 6, 5, IR); // the drum end on
        dots(c, C.iron, [2, 1, 3, 1, 1, 2]);
        c.set(3, 3, C.steel);
        if (!used) {
          c.set(4, 2, C.ironDark);
          c.set(5, 1, C.woodPale);
          return;
        }
        c.set(4, 4, C.ironDark);
        c.set(5, 5, C.woodPale);
        wisp(c, 2, 0, 4, SMOKE);
        wisp(c, 5, -1, 3, SMOKE);
        motion(c, [[7, 1, 7, 2]]);
      },
      sw: 8,
      su: [0, 4, 1],
    });
  }

  {
    const CRUST = hex('#8a5a30'),
      CRUMB = hex('#d2c49a'),
      loaf = { b: CRUST, B: L(CRUST), c: CRUMB, d: D(CRUST) };
    add('bread-slicer-crank', {
      f(c, used) {
        board(c, 1, 6, 10, 7, P.PINE); // the grooved board
        dots(c, D(P.PINE), [3, 6, 5, 6, 7, 6]);
        dots(c, CRUMB, [2, 6, 6, 7]);
        c.col(1, 4, 5, D(P.PINE)); // the fence
        if (used) art(c, 2, 3, ['.bBb', 'bBBbc', 'bbbdc'], loaf); // a loaf pushed in
        c.oval(6, 1, 10, 5, C.steel); // the round blade
        dots(c, L(C.steel), [7, 1, 6, 2, 7, 2]);
        dots(c, D(C.steel), [9, 5, 10, 4]);
        c.set(8, 3, C.ironDark);
        if (!used) {
          c.set(9, 2, C.ironDark); // the crank
          c.set(10, 1, C.woodPale);
          return;
        }
        c.set(9, 4, C.ironDark);
        c.set(10, 5, C.woodPale);
        motion(c, [[10, 0, 11, 1]]);
        art(c, 12, 3, ['c...', 'cb..', '.c..', '....', 'bccb'], loaf); // slices falling flat
        c.row(6, 12, 15, CRUMB);
        c.set(15, 6, CRUST);
      },
      u: [0, 1, 6],
      s(c, used) {
        board(c, 1, 6, 6, 7, P.PINE);
        c.col(4, 1, 5, C.steel); // the blade edge on
        c.set(4, 1, L(C.steel));
        c.set(5, 3, C.ironDark);
        if (!used) {
          c.col(6, 2, 3, C.woodPale);
          return;
        }
        c.col(6, 3, 4, C.woodPale);
        art(c, 1, 3, ['bBb', 'bbd', 'bbd'], loaf);
        art(c, 5, 4, ['...', '.c.', '..c', '..c'], loaf); // a slice dropping
        c.row(7, 7, 9, CRUMB);
        c.set(9, 7, CRUST);
      },
      sw: 8,
      su: [0, 0, 4],
    });
  }

  {
    const RD = hex('#8e2f28'),
      HAM = hex('#c48a88');
    add('ham-slicer-flywheel', {
      f(c, used) {
        c.rect(1, 8, 12, 9, RD); // the red body, its gilt line
        c.row(8, 1, 12, L(RD));
        for (let x = 2; x <= 11; x += 2) c.set(x, 9, C.gold);
        c.rect(2, 10, 3, 10, C.ironDark);
        c.rect(10, 10, 11, 10, C.ironDark);
        c.rect(5, 5, 7, 7, HAM); // the ham on its tray
        dots(c, L(HAM), [5, 5, 6, 6]);
        c.set(7, 7, C.white);
        c.oval(1, 3, 5, 7, C.steel); // the blade
        dots(c, L(C.steel), [2, 3, 1, 4, 2, 4]);
        c.set(3, 5, C.ironDark);
        c.set(5, 6, D(C.steel));
        fly(c, 9, 4, 3, RD, used, C.gold); // the flywheel
        if (!used) {
          c.set(12, 6, C.woodPale);
          return;
        }
        motion(c, [[12, 0, 13, 1]]);
        c.rect(-3, 9, 0, 10, C.paper); // paper-thin ham folding onto the paper
        art(c, -3, 6, ['...h', '..h.', 'hHh.', 'HhH.'], { h: HAM, H: L(HAM) });
      },
      u: [4, 0, 1],
      s(c, used) {
        c.rect(1, 8, 10, 9, RD);
        c.row(8, 1, 10, L(RD));
        for (let x = 2; x <= 9; x += 2) c.set(x, 9, C.gold);
        c.rect(2, 10, 3, 10, C.ironDark);
        c.rect(8, 10, 9, 10, C.ironDark);
        c.rect(9, 1, 10, 7, RD); // the flywheel edge on
        c.col(9, 1, 7, L(RD));
        c.set(10, used ? 5 : 2, C.woodPale);
        c.rect(6, 5, 8, 7, HAM);
        c.oval(1, 1, 7, 7, C.steel); // the blade towards us
        c.oval(2, 2, 6, 6, used ? C.ash : L(C.steel));
        if (used) c.dither(2, 2, 6, 6, L(C.steel));
        else dots(c, C.steel, [5, 5, 6, 4, 4, 6, 5, 6]);
        c.set(4, 4, C.ironDark);
        if (!used) return;
        art(c, -1, 6, ['.h', 'Hh', 'hH'], { h: HAM, H: L(HAM) });
        c.rect(-2, 9, 0, 10, C.paper);
      },
      sw: 12,
      su: [3, 0, 0],
    });
  }

  {
    const PIR = hex('#34403c'), // the pump's old paint
      BRICK = hex('#7a4636'),
      SLIME = hex('#5a7a4a');
    add('sink-pitcher-pump', {
      f(c, used) {
        bricks(c, 2, 11, 4, 14, BRICK, 2); // brick piers
        bricks(c, 11, 11, 13, 14, BRICK, 4);
        c.rect(1, 8, 14, 10, C.stone); // the shallow stone sink
        c.row(8, 1, 14, C.stoneLight);
        c.row(10, 1, 14, C.stoneDark);
        c.speckle(1, 8, 14, 10, C.stoneDark, 7, 3);
        c.rect(4, 3, 6, 7, PIR); // the pump
        c.col(4, 3, 7, L(PIR));
        c.row(2, 4, 6, L(PIR));
        c.set(5, 6, C.rust);
        c.row(4, 7, 8, PIR); // its spout over the basin
        c.set(8, 5, SLIME);
        c.set(7, 5, C.rust);
        if (!used) {
          art(c, 1, 1, ['.ii', 'i..', 'i..'], { i: PIR }); // the lever up
          c.set(1, 4, C.woodPale);
          return;
        }
        art(c, 1, 2, ['..i', '.i.', 'i..', 'i..', 'i..'], { i: PIR }); // pushed down
        c.set(1, 7, C.woodPale);
        c.col(8, 5, 7, WATER); // a gush into the sink
        c.col(9, 6, 7, C.white);
        c.row(8, 6, 11, WATER);
        dots(c, C.white, [7, 7, 10, 7, 11, 6, 6, 6, 8, 8, 10, 8]);
      },
      s(c, used) {
        bricks(c, 3, 11, 8, 14, BRICK, 2);
        c.rect(1, 8, 10, 10, C.stone);
        c.row(8, 1, 10, C.stoneLight);
        c.row(10, 1, 10, C.stoneDark);
        c.speckle(1, 8, 10, 10, C.stoneDark, 7, 3);
        c.rect(6, 3, 8, 7, PIR); // the pump in profile
        c.col(6, 3, 7, L(PIR));
        c.row(2, 6, 8, L(PIR));
        c.row(4, 4, 5, PIR);
        c.set(4, 5, SLIME);
        c.set(5, 5, C.rust);
        if (!used) {
          art(c, 8, 1, ['ii.', '..i', '..i'], { i: PIR }); // the lever arching back
          c.set(10, 4, C.woodPale);
          return;
        }
        art(c, 8, 2, ['i..', '.i.', '..i', '..i', '..i'], { i: PIR });
        c.set(10, 7, C.woodPale);
        c.col(4, 5, 7, WATER);
        c.col(3, 6, 7, C.white);
        c.row(8, 2, 6, WATER);
        dots(c, C.white, [5, 7, 2, 7, 1, 6, 4, 8]);
      },
      sw: 12,
    });
  }

  {
    const pal = {
      C: L(P.CHROME),
      c: P.CHROME,
      d: D(P.CHROME),
      i: C.ironDark,
      k: P.BLACKP,
      s: C.steel,
      g: C.glass,
      G: C.glassLight,
      w: hex('#c4d4d8'),
      W: C.white,
    };
    add('ice-crusher-crank', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['CCCC.', 'cccdk', '.ccik', '.cd..', 's..s.', 'sGgs.', 'sggs.', 'ssss.'], pal);
        art(c, 1, 1, ['CwWC.', 'cccd.', '.ccii', '.cd.k', 'sW.sk', 's.ws.', 'sWws.', 'ssss.'], pal); // crushed ice falling
        motion(c, [[5, 0, 6, 1]]);
      },
      u: [0, 0, 1],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['CCCC', 'cccd', '.kc.', '.ic.', 's..s', 'sGgs', 'sggs', 'ssss'], pal);
        art(c, 1, 1, ['CwWC', 'cccd', '.ci.', '.ck.', 'sW.s', 's.ws', 'sWws', 'ssss'], pal);
      },
      sw: 6,
    });
  }

  {
    const WH = hex('#b89a5a'), // wheat
      pal = {
        h: P.TIN,
        H: L(P.TIN),
        y: WH,
        i: IR,
        I: C.iron,
        c: C.ironDark,
        k: C.woodPale,
        f: C.white,
        s: C.steel,
        a: P.CANVAS,
        A: L(P.CANVAS),
        w: C.white,
        W: hex('#d0cab8'),
      };
    const SACK = ['.wWw.', 'aAaaa', 'aAaaa', 'aaaaa', '.aaa.'];
    add('grain-mill-cast-iron', {
      f(c, used) {
        if (!used) {
          art(c, 1, 1, ['hyyyh..', 'hHhhh..', '.hhh...', '.iIi..k', 'fiiicck', '.iii..k', '..i....', '.ii....', '.i.....', '.iis...'], pal);
          return dots(c, C.white, [2, 3, 4, 6, 3, 8]); // dusted with flour
        }
        art(c, 1, 1, ['hyyyh..', 'hHhhh.k', '.hhh..k', '.iIi..k', 'fiiiccc', '.iii...', '..i....', '.ii....', '.i.....', '.iis...'], pal);
        dots(c, C.white, [2, 3, 4, 6, 0, 5, 0, 6, -1, 6]); // flour pouring into the sack
        art(c, -3, 6, SACK, pal);
        motion(c, [[7, 7, 7, 8]]);
      },
      u: [4, 0, 0],
      s(c, used) {
        if (!used) {
          art(c, 1, 1, ['hyyyh.', 'hHhhh.', '.hhh..', '.iIi.k', '.ifiik', '.iii..', '..i...', '.ii...', '.i....', '.iis..'], pal);
          return dots(c, C.white, [2, 3, 4, 6]);
        }
        art(c, 1, 1, ['hyyyh.', 'hHhhhk', '.hhh.k', '.iIi.i', '.ifiii', '.iwi..', '..w...', '.ii...', '.i....', '.iis..'], pal);
        art(c, 1, 6, SACK, pal);
      },
      sw: 8,
    });
  }

  {
    const GL = hex('#8fa8a8'),
      CRM = hex('#d8cf9a'),
      pal = {
        k: hex('#8a3a30'),
        c: C.ironDark,
        g: C.iron,
        t: P.TIN,
        T: L(P.TIN),
        G: C.glassLight,
        l: GL,
        D: C.glass,
        p: C.woodPale,
        d: D(C.glass),
        y: CRM,
        Y: L(CRM),
        a: C.ash,
        B: hex('#d2b04a'),
      };
    add('glass-jar-churn-paddles', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['....k', '.gg.c', 'Ttttt', 'GlllD', 'GplpD', 'GlplD', 'GplpD', 'GlllD', 'ddddd'], pal);
        art(c, 1, 1, ['k....', 'cgg..', 'Ttttt', 'GlllD', 'GYayD', 'GaBaD', 'GyaBD', 'GyyyD', 'ddddd'], pal); // a blur in yellowing cream
        motion(c, [[5, 0, 6, 1]]);
      },
      u: [0, 0, 1],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..k..', '.gcg.', 'Ttttt', 'GlllD', 'GlplD', 'GlplD', 'GlplD', 'GlllD', 'ddddd'], pal);
        art(c, 1, 1, ['.....', 'kcgg.', 'Ttttt', 'GlllD', 'GYayD', 'GayaD', 'GyBBD', 'GyyyD', 'ddddd'], pal);
      },
    });
  }

  {
    const MB = hex('#74848e'), // mottled grey-blue enamel
      BK = hex('#2e2e36');
    const mottle = (c, x0, y0, x1, y1, seed) => {
      c.rect(x0, y0, x1, y1, MB);
      c.speckle(x0, y0, x1, y1, L(MB), 4, seed);
      c.speckle(x0, y0, x1, y1, D(MB), 5, seed + 2);
      c.col(x0, y0, y1, L(MB));
    };
    const leg = (c, x, flip) => art(c, x, 15, ['bb', '.b', '.b', 'bb'], { b: BK }, flip); // a cabriole leg
    add('gas-cooker-mottled-legs', {
      f(c, used) {
        leg(c, 2, true);
        leg(c, 12, false);
        mottle(c, 2, 8, 13, 14, 3);
        c.row(14, 2, 13, D(MB));
        c.row(7, 1, 14, BK); // the hob and its burners
        for (const x of [3, 7, 11]) c.row(6, x, x + 1, C.iron);
        dots(c, C.brass, [3, 8, 6, 8, 9, 8, 12, 8]); // the taps
        c.col(2, 1, 5, BK); // the plate rack at eye level
        c.col(13, 1, 5, BK);
        c.row(1, 2, 13, BK);
        c.row(3, 2, 13, C.iron);
        dots(c, C.bone, [5, 2, 6, 2, 9, 2]);
        c.col(14, 9, 12, C.brass); // the gas pipe from the wall
        c.set(14, 9, L(C.brass));
        if (!used) {
          c.frame(4, 9, 11, 13, D(MB)); // the oven door
          c.rect(10, 11, 11, 11, P.CHROME);
          return;
        }
        c.rect(4, 9, 11, 13, hex('#4a3028')); // the oven open, warm inside
        c.row(11, 5, 10, C.iron);
        c.row(13, 5, 10, C.flame);
        dots(c, C.flameLight, [6, 13, 9, 13]);
        dots(c, C.ash, [6, 10, 7, 9, 9, 10, 10, 9, 8, 12]); // warm air shimmering
        mottle(c, 4, 14, 11, 15, 5); // its door let down
        c.row(14, 4, 11, L(MB));
        c.rect(7, 16, 8, 16, P.CHROME);
        art(c, 2, 3, ['.....i', 'sSsss.', '.sss..'], { s: C.steel, S: L(C.steel), i: C.ironDark }); // a pan on the ring
        dots(c, BLUEF, [3, 6, 4, 6, 5, 6]);
        dots(c, L(BLUEF), [2, 6, 6, 6]);
      },
      s(c, used) {
        leg(c, 2, true);
        leg(c, 8, false);
        mottle(c, 2, 8, 9, 14, 6);
        c.row(14, 2, 9, D(MB));
        c.col(2, 9, 13, D(MB)); // the door's edge at the front
        c.row(7, 1, 10, BK);
        c.row(6, 3, 4, C.iron);
        c.row(6, 6, 7, C.iron);
        c.col(9, 1, 5, BK); // the rack's upright at the back
        c.row(1, 6, 9, BK);
        c.row(3, 6, 9, C.iron);
        c.set(7, 2, C.bone);
        c.row(10, 10, 10, C.brass); // the pipe going in at the back
        c.col(10, 10, 14, C.brass);
        if (!used) return;
        c.col(2, 9, 13, C.flame);
        c.rect(-3, 13, 1, 14, MB); // the door let down towards the front
        c.row(13, -3, 1, L(MB));
        c.set(-3, 14, P.CHROME);
        dots(c, C.ash, [0, 11, -1, 9, 1, 10, 0, 8]);
        art(c, 1, 3, ['i.....', '.sSsss', '..sss.'], { s: C.steel, S: L(C.steel), i: C.ironDark });
        dots(c, BLUEF, [3, 6, 4, 6, 5, 6]);
        wisp(c, 4, 2, 2);
      },
      sw: 12,
      su: [4, 0, 0],
    });
  }

  {
    const AL = hex('#9a9c9e'), // dull aluminium
      pal = { k: P.BLACKP, s: C.steel, L: L(AL), l: AL, a: AL, A: L(AL), d: D(AL), b: P.BAKELITE, B: L(P.BAKELITE) };
    add('steam-pressure-cooker-weight', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['..k....', '..s....', '.LLLL..', 'lllllBb', 'aaaadbb', 'aAaad..', '.add...'], pal);
        art(c, 1, 1, ['...k...', '..s....', '.LLLL..', 'lllllBb', 'aaaadbb', 'aAaad..', '.add...'], pal);
        for (let y = -4; y <= 0; y++) c.set(2 + (y < -2 ? (y % 2 ? 1 : -1) : 0), y, y % 2 ? C.white : C.ash); // a jet of steam
        dots(c, C.ash, [1, -4, 4, -3, 0, -3, 5, -1]);
        dots(c, C.white, [3, -4, 1, -2]);
      },
      u: [0, 6, 0],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..k..', '..s..', '.LLL.', 'lllll', 'aaBad', 'aAbad', '.add.'], pal);
        art(c, 1, 1, ['...k.', '..s..', '.LLL.', 'lllll', 'aaBad', 'aAbad', '.add.'], pal);
        for (let y = -4; y <= 0; y++) c.set(3 + (y < -2 ? (y % 2 ? 1 : -1) : 0), y, y % 2 ? C.white : C.ash);
        dots(c, C.ash, [1, -3, 5, -3, 2, -4]);
        dots(c, C.white, [4, -4]);
      },
      sw: 7,
      su: [0, 6, 0],
    });
  }
};
