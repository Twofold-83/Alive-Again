/* Ordinary: machines, part e — the things that fan, pump, sweep and warm a room (a clockwork fan, a beer engine,
 * a carpet sweeper, a bellows vacuum cleaner, a gas fire, a pressure lamp, a cradle that rocks itself), the office
 * and parlour machines (adding, duplicating, copying, dictating, a disc music box, a piano that plays itself, a
 * pencil sharpener) and the penny machines of the street and the works (a peep show, a clocking-in machine, a
 * weighing machine, a telegraph key).
 * Bodies and frames are shapes; handles, cranks and cloth are pixel art. "Used" is the thing working. */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art, dots, face, panel, hollow, wisp, motion, planksV, ball, notes } = H;

  const SOOT = hex('#5a544e'),
    BLUEF = hex('#6fa0d0'), // a gas flame
    CREAM = hex('#cbc3a8'), // cream enamel
    DUST = hex('#9a958c'),
    BLACKI = hex('#33313a'), // black japanned iron
    GILT = hex('#a88c42');

  /** A soft solid cloud (dust, a blur): an oval in two tones. */
  const puff = (c, x0, y0, x1, y1, col = DUST) => {
    c.oval(x0, y0, x1, y1, col);
    c.dither(x0, y0, x1, y1, L(col));
  };

  /* ---------- fans, pumps, sweepers and warmth ---------- */

  {
    const FAB = hex('#b9aa7c'),
      BLUR = blend(FAB, C.ash, 0.45),
      pal = { f: FAB, F: L(FAB), d: D(FAB), b: C.brass, B: L(C.brass), k: D(C.brass), s: C.steel, K: L(L(C.brass)) };
    add('clockwork-fan-table', {
      f(c, used) {
        art(c, 1, 7, ['..Bb..', '.Bbbk.'], pal); // the stem and the round base
        if (!used) return art(c, 1, 1, ['.Ff...', '.ffkFf', '.kbBff', 'ffBbk.', 'fdkff.', '...fd.'], pal);
        c.oval(1, 1, 6, 6, BLUR); // the blades a soft blur
        c.dither(1, 1, 6, 6, L(FAB));
        dots(c, D(BLUR), [2, 2, 5, 5, 2, 5]);
        art(c, 3, 3, ['bB', 'Bb'], pal);
      },
      s(c, used) {
        art(c, 1, 7, ['..Bb..', '.Bbbk.'], pal);
        art(c, 3, 3, ['Bbb', 'Bbb', 'bbk'], pal); // the motor box
        c.set(1, 4, C.steel); // the hub
        if (!used) {
          art(c, 2, 1, ['F', 'f', 'f', 'f', 'f', 'd'], pal); // the blades as slivers
          dots(c, pal.K, [6, 4, 6, 5]); // the key
          return;
        }
        c.rect(1, 1, 2, 6, BLUR);
        c.dither(1, 1, 2, 6, L(FAB));
        dots(c, pal.K, [6, 3, 6, 4]); // the key creeping back
      },
    });
  }

  {
    const BEER = hex('#3a2218'),
      HEAD = hex('#d6c9a0'),
      pal = {
        w: C.white,
        W: D(C.white),
        b: C.brass,
        B: L(C.brass),
        k: D(C.brass),
        e: P.EBONY,
        t: P.PEWTER,
        T: L(P.PEWTER),
        h: HEAD,
        r: BEER,
        R: L(L(BEER)),
      };
    const bar = (c, x1) => {
      c.row(11, 1, x1, C.woodLight);
      c.row(12, 1, x1, C.wood);
      dots(c, D(C.wood), [3, 12, 6, 12]); // beer stains
    };
    add('beer-engine-handpump', {
      w: 11, // three handles need three columns and the gaps between
      f(c, used) {
        bar(c, 9);
        c.row(9, 1, 9, pal.T); // the drip tray
        c.row(10, 1, 9, pal.t);
        dots(c, D(P.PEWTER), [3, 10, 6, 10, 9, 10]);
        [2, 5, 8].forEach((x, i) => {
          art(c, x - 1, 6, ['BbB', 'Bbk', '.k.'], pal); // the clamp and the spout over the tray
          if (used && i === 1)
            art(c, x - 1, 3, ['.w.', 'www', '.W.'], pal); // one handle pulled, coming at you
          else art(c, x, 1, ['w', 'w', 'W', 'b', 'e'], pal);
        });
        if (used) art(c, 4, 7, ['hhh', 'rRr', 'rrr'], pal); // a pint filling
      },
      s(c, used) {
        bar(c, 8);
        c.set(1, 12, null);
        c.row(10, 1, 5, pal.t);
        c.set(1, 10, pal.T);
        art(c, 5, 6, ['BbB', 'Bbk', 'Bbk', 'Bbk'], pal); // the pump's foot on the bar
        dots(c, C.brass, [4, 7, 3, 6]); // the swan neck
        dots(c, pal.k, [2, 7]);
        if (!used) {
          c.set(2, 8, pal.k);
          art(c, 6, 1, ['w', 'w', 'W', 'b', 'e'], pal);
          return;
        }
        art(c, 6, 1, ['..w', '..w', '.b.', '.e.', 'e..'], pal); // the handle pulled back
        art(c, 1, 8, ['hhh', 'rRr'], pal);
      },
      sw: 10,
    });
  }

  {
    const WD = hex('#7a5236'),
      BRIS = hex('#a08a5a');
    add('carpet-sweeper', {
      f(c, used) {
        c.col(5, 4, 10, C.steel); // the handle, leaning back
        c.set(5, 4, L(C.steel));
        c.col(5, 1, 3, P.BAKELITE);
        c.set(5, 1, L(L(P.BAKELITE)));
        c.row(11, 4, 6, C.steel); // its yoke
        c.row(12, 1, 9, P.CHROME); // the trim
        c.set(1, 12, L(P.CHROME));
        c.rect(1, 13, 9, 15, WD);
        c.row(13, 1, 9, L(WD));
        c.col(9, 13, 15, D(WD));
        dots(c, D(WD), [3, 14, 6, 15]);
        c.rect(1, 16, 2, 16, P.RUBBER); // the wheels
        c.rect(8, 16, 9, 16, P.RUBBER);
        dots(c, DUST, [2, 15, 8, 16]); // fluff in them
        if (!used) return;
        for (let x = 3; x <= 7; x++) c.set(x, 16, x % 2 ? BRIS : D(BRIS)); // the brushes whirring
        dots(c, C.bone, [2, 17, 5, 17, 7, 17]); // crumbs going under
        dots(c, C.earth, [4, 17, 8, 17]);
        motion(c, [
          [11, 13, 11, 14],
          [-1, 13, -1, 14],
        ]);
      },
      us: [12, 19],
      s(c, used) {
        c.line(4, 11, 9, 4, C.steel);
        dots(c, P.BAKELITE, [9, 3, 10, 2, 10, 1]);
        c.row(12, 1, 7, P.CHROME);
        c.set(1, 12, L(P.CHROME));
        c.rect(1, 13, 7, 15, WD);
        c.row(13, 1, 7, L(WD));
        c.col(7, 13, 15, D(WD));
        c.rect(1, 15, 2, 16, P.RUBBER);
        c.rect(6, 15, 7, 16, P.RUBBER);
        dots(c, C.steel, [1, 15, 6, 15]);
        dots(c, DUST, [2, 16]);
        if (!used) return;
        for (let x = 3; x <= 5; x++) c.set(x, 16, x % 2 ? BRIS : D(BRIS));
        dots(c, C.bone, [-1, 16, -2, 15]); // crumbs ahead of it
        dots(c, C.earth, [-2, 16]);
        motion(c, [
          [9, 13, 10, 13],
          [9, 15, 10, 15],
        ]);
      },
      su: [3, 0, 0],
    });
  }

  {
    const BW = hex('#7d5c3a'),
      HOSE = hex('#8a8266'),
      barrel = (c, x0) => {
        c.rect(x0, 12, x0 + 5, 21, BW);
        c.col(x0, 12, 21, L(BW));
        planksV(c, x0, 12, x0 + 5, 21, D(BW), 2);
        dots(c, L(L(BW)), [x0 + 2, 15, x0 + 2, 16, x0 + 4, 18]); // the varnish worn away
        c.row(13, x0, x0 + 5, C.iron); // hoops
        c.row(20, x0, x0 + 5, C.iron);
        c.set(x0, 13, L(C.iron));
        c.set(x0, 20, L(C.iron));
        c.rect(x0 + 1, 10, x0 + 4, 11, C.brass); // the pump's collar
        c.col(x0 + 1, 10, 11, L(C.brass));
      };
    add('vacuum-bellows-pump', {
      f(c, used) {
        barrel(c, 2);
        c.row(22, 2, 7, C.ironDark); // the axle
        c.rect(2, 22, 3, 24, C.iron);
        c.rect(6, 22, 7, 24, C.iron);
        dots(c, L(C.iron), [2, 22, 6, 22]);
        const y = used ? 7 : 1; // the T handle: up, or pushed down
        c.rect(4, y + 2, 5, 9, C.steel);
        c.col(4, y + 2, 9, L(C.steel));
        c.rect(2, y, 7, y + 1, C.woodLight);
        c.row(y, 2, 7, L(C.woodLight));
        c.col(8, 13, 21, HOSE); // the cloth hose hanging down the side
        dots(c, D(HOSE), [8, 14, 8, 16, 8, 18, 8, 20]);
        c.rect(8, 22, 8, 24, P.TIN); // the nozzle
        c.set(8, 24, L(P.TIN));
        if (!used) return;
        puff(c, 10, 20, 13, 24); // dust puffing at the nozzle
        dots(c, DUST, [11, 18, 13, 18]);
        motion(c, [
          [1, 2, 1, 4],
          [8, 2, 8, 4],
        ]);
      },
      u: [0, 0, 5],
      s(c, used) {
        barrel(c, 3);
        c.rect(4, 22, 6, 24, C.iron); // one wheel, flat on
        dots(c, L(C.iron), [4, 22, 5, 23]);
        c.set(5, 23, C.steel);
        const y = used ? 7 : 1;
        c.rect(5, y + 2, 6, 9, C.steel);
        c.col(5, y + 2, 9, L(C.steel));
        c.rect(5, y, 6, y + 1, C.woodLight); // the handle end on
        c.row(y, 5, 6, L(C.woodLight));
        c.col(2, 13, 20, HOSE); // the hose in front
        dots(c, D(HOSE), [2, 14, 2, 16, 2, 18, 2, 20]);
        dots(c, HOSE, [1, 21, 1, 22]);
        dots(c, P.TIN, [1, 23, 1, 24]);
        if (!used) return;
        puff(c, -4, 20, -1, 24);
        dots(c, DUST, [-2, 18, -4, 18]);
      },
      su: [5, 0, 0],
    });
  }

  {
    const CER = hex('#d0cbb8'),
      HOT = blend(C.flame, C.red, 0.3),
      WARM = blend(CREAM, C.flame, 0.45);
    add('gas-fire-radiants', {
      f(c, used) {
        face(c, 1, 3, 9, 10, CREAM);
        c.row(2, 2, 8, L(CREAM));
        c.row(10, 1, 9, D(CREAM));
        dots(c, SOOT, [4, 1, 5, 1, 6, 1, 5, 2, 6, 2]); // the sooty mark above
        c.rect(3, 4, 7, 8, C.night);
        for (const x of [3, 5, 7]) {
          c.col(x, 4, 7, used ? HOT : CER); // the radiants
          c.set(x, 4, used ? C.white : L(CER));
          if (used) c.set(x, 5, C.flameLight);
          else c.set(x, 6, D(CER));
        }
        if (used) dots(c, blend(C.red, C.night, 0.5), [4, 5, 6, 5, 4, 7, 6, 7]);
        c.row(8, 3, 7, used ? BLUEF : C.ironDark); // the burner at their foot
        if (used) dots(c, L(BLUEF), [3, 8, 5, 8, 7, 8]);
        c.row(9, 2, 8, P.CHROME); // the fender
        c.set(2, 9, L(P.CHROME));
        c.set(10, 8, C.brass); // the tap
        c.set(10, 9, D(C.brass));
        if (!used) return;
        dots(c, WARM, [2, 5, 8, 5, 2, 7, 8, 7, 4, 3, 6, 3]);
        wisp(c, 3, 0, 3, C.white);
        wisp(c, 7, 0, 2, C.white);
      },
      u: [0, 3, 0],
      s(c, used) {
        face(c, 2, 3, 4, 10, CREAM);
        c.row(2, 2, 4, L(CREAM));
        c.row(10, 2, 4, D(CREAM));
        dots(c, SOOT, [2, 1, 3, 1]);
        c.col(1, 4, 8, used ? HOT : P.CHROME); // the grille, at the front
        c.set(1, 9, P.CHROME);
        c.set(3, 8, C.brass); // the tap towards you
        c.set(3, 9, D(C.brass));
        if (!used) return;
        dots(c, C.flameLight, [1, 4, 1, 6]);
        c.set(1, 8, BLUEF);
        dots(c, WARM, [2, 5, 2, 7]);
        dots(c, C.flame, [-1, 5, -2, 7, -1, 9, -3, 10, -1, 10]); // a warm glow on the floor
        dots(c, C.flameLight, [-2, 10, -1, 7]);
      },
      sw: 6,
      su: [4, 0, 0],
    });
  }

  {
    const HOOD = hex('#3f4a44'),
      pal = {
        h: HOOD,
        H: L(L(HOOD)),
        g: C.glass,
        G: C.glassLight,
        m: C.bone,
        b: C.brass,
        B: L(C.brass),
        k: D(C.brass),
        n: C.ironDark,
        s: SOOT,
        y: C.glow,
        Y: L(C.glow),
        w: C.white,
      };
    add('pressure-lamp-paraffin', {
      f(c, used) {
        art(c, 1, 1, ['.hh.', 'Hhhh'], pal); // the hood
        art(c, 1, 6, ['bbbk', '.bb.', 'BBbb', 'Bbkb', 'bbnk'], pal); // the collar, the tank and its pump knob
        if (!used) return art(c, 1, 3, ['gGgs', 'gmmg', 'gmsg'], pal);
        art(c, 1, 3, ['yYYy', 'YwwY', 'yYYy'], pal); // the mantle blazing
        dots(c, C.glow, [-2, 4, -3, 4, 7, 4, 8, 4, -1, 1, -2, 0, 6, 1, 7, 0, -1, 7, -2, 8, 6, 7, 7, 8]); // a hard ring of light
        dots(c, C.white, [-2, 4, 7, 4, -1, 1, 6, 1, -1, 7, 6, 7]);
      },
      u: [4, 2, 4],
    });
  }

  {
    const WAL = P.WALNUT,
      CR = hex('#86633e'),
      LACE = hex('#aaa79c'),
      Q1 = hex('#8a5a5a'),
      Q2 = hex('#6a7a8a');
    add('clockwork-cradle-rocker', {
      f(c, used) {
        for (const x of [2, 13]) {
          c.col(x, 2, 11, WAL); // the posts
          c.set(x, 1, L(WAL));
          c.set(x, 2, L(WAL));
        }
        c.row(11, 3, 12, D(WAL)); // the stretcher
        c.row(12, 1, 3, WAL);
        c.row(12, 12, 14, WAL);
        const y = used ? 1 : 0; // rocking: tipped towards you, the bedding showing
        c.rect(4, 6 + y, 11, 8 + y, CR);
        c.row(9 + y, 5, 10, D(CR));
        c.row(6 + y, 4, 11, L(CR));
        for (let x = 5; x <= 10; x += 2) c.col(x, 7 + y, 8 + y, D(CR)); // spindles
        c.rect(4, 4, 6, 5 + y, CR); // the hood
        c.row(3, 4, 5, L(CR));
        c.col(7, 4, 5 + y, LACE); // lace gone grey
        for (let x = 8; x <= 11; x++) for (let yy = 5; yy <= 5 + y; yy++) c.set(x, yy, (x + yy) % 2 ? Q1 : Q2); // the little quilt
        dots(c, C.iron, [3, 5, 12, 5]); // the pivots
        c.rect(1, 6, 3, 8, C.brass); // the clockwork on the left post
        c.row(6, 1, 3, L(C.brass));
        c.set(2, 7, D(C.brass));
        if (!used) return dots(c, L(L(C.brass)), [1, 7, 3, 7]); // the key
        dots(c, L(L(C.brass)), [2, 6, 2, 8]);
        motion(c, [
          [6, 1, 9, 1],
          [8, 12, 10, 12],
          [5, 12, 6, 12],
        ]);
      },
      s(c, used) {
        c.row(12, 1, 7, WAL); // the foot
        c.set(1, 12, L(WAL));
        const o = used ? -2 : 0,
          y = used ? -1 : 0;
        c.rect(2 + o, 6 + y, 6 + o, 8 + y, CR); // the cradle end on, its hood towards you
        c.row(9 + y, 3 + o, 5 + o, D(CR));
        c.rect(2 + o, 4 + y, 6 + o, 5 + y, CR);
        c.row(3 + y, 3 + o, 5 + o, L(CR));
        c.col(2 + o, 4 + y, 8 + y, L(CR));
        panel(c, 3 + o, 5 + y, 5 + o, 7 + y, CR);
        c.col(4, 2, 11, WAL); // the post in front of it
        c.set(4, 1, L(WAL));
        c.set(4, 2, L(WAL));
        c.set(4, 4, C.iron);
        c.rect(3, 9, 5, 10, C.brass); // the clockwork
        c.row(9, 3, 5, L(C.brass));
        if (!used) return c.set(4, 10, L(L(C.brass)));
        c.set(5, 10, L(L(C.brass)));
        motion(c, [
          [7, 6, 8, 8],
          [7, 10, 8, 10],
        ]);
      },
      sw: 9,
      su: [1, 0, 1],
    });
  }

  /* ---------- the office ---------- */

  {
    const TAPE = hex('#d2cab2');
    add('adding-machine-crank', {
      f(c, used) {
        c.rect(1, 2, 6, 6, BLACKI);
        c.row(2, 1, 6, L(BLACKI));
        c.col(1, 2, 6, L(BLACKI));
        dots(c, GILT, [1, 6, 6, 6, 3, 6]); // gold lines, worn off
        dots(c, C.bone, [2, 3, 4, 3, 3, 4, 5, 4, 2, 5, 4, 5]); // the field of keys
        dots(c, hex('#8a4a40'), [5, 3, 5, 5]);
        c.row(1, 2, 4, TAPE); // the paper roll
        c.set(4, 1, D(TAPE));
        if (!used) {
          c.col(7, 3, 4, C.steel); // the crank lever
          c.set(7, 2, C.woodLight);
          return;
        }
        c.col(7, 4, 5, C.steel); // pulled
        c.set(7, 6, C.woodLight);
        dots(c, TAPE, [3, 0, 3, -1, 4, -2, 5, -2, 6, -1]); // the tape curling out
        dots(c, D(TAPE), [3, -1, 5, -2]);
      },
      u: [0, 3, 0],
      s(c, used) {
        c.poly(
          [
            [1, 4],
            [4, 2],
            [7, 2],
            [7, 6],
            [1, 6],
          ],
          BLACKI,
        );
        c.row(6, 1, 7, D(BLACKI));
        dots(c, C.bone, [1, 4, 2, 3, 4, 2]); // the keys up the slope
        dots(c, L(BLACKI), [3, 3, 5, 2, 6, 2, 7, 2]);
        dots(c, GILT, [2, 6, 5, 6]);
        c.set(7, 1, TAPE);
        if (!used) {
          c.col(5, 2, 4, C.steel); // the lever, towards you
          c.set(5, 1, C.woodLight);
          return;
        }
        dots(c, C.steel, [5, 4, 4, 3, 3, 2]);
        c.set(2, 1, C.woodLight);
        dots(c, TAPE, [7, 0, 7, -1, 6, -2, 5, -2]);
        dots(c, D(TAPE), [7, -1, 5, -2]);
      },
      su: [0, 3, 0],
    });
  }

  {
    const GI = hex('#6f737a'),
      DRUM = hex('#3c3344'),
      INK = hex('#7a5a9a'),
      SHEET = hex('#cfc6d2');
    add('mimeograph-duplicator', {
      f(c, used) {
        c.rect(4, 4, 9, 7, GI); // the frame
        c.col(4, 4, 7, L(GI));
        c.row(8, 3, 10, D(GI));
        ball(c, 4, 1, 9, 6, DRUM, L(L(DRUM)), D(DRUM)); // the inked drum
        dots(c, INK, [5, 5, 8, 2, 4, 6, 9, 7]); // purple ink on everything
        c.line(1, 4, 3, 6, GI); // the feed tray and its paper
        c.line(1, 3, 3, 5, C.white);
        c.set(1, 2, C.white);
        c.row(7, 10, 12, GI); // the out tray
        c.set(12, 6, GI);
        c.set(6, 3, L(C.steel)); // the crank on its axle
        if (!used) {
          dots(c, C.steel, [7, 4]);
          c.set(8, 5, C.woodLight);
          return;
        }
        dots(c, C.steel, [6, 2, 6, 1]);
        c.set(6, 0, C.woodLight);
        c.row(6, 10, 11, SHEET); // damp purple sheets on the tray
        c.set(11, 6, INK);
        c.poly(
          [
            [10, 3],
            [13, 1],
            [14, 2],
            [11, 4],
          ],
          SHEET,
        ); // ...and one flapping out
        dots(c, INK, [11, 3, 12, 2, 13, 2]);
        motion(c, [
          [8, 0, 9, 0],
          [3, 0, 4, 0],
        ]);
      },
      u: [0, 2, 3],
      s(c, used) {
        c.rect(1, 2, 7, 7, GI); // the side plates
        c.col(1, 2, 7, L(GI));
        c.row(8, 1, 7, D(GI));
        c.rect(2, 1, 6, 5, DRUM); // the drum across
        c.row(2, 2, 6, L(L(DRUM)));
        c.row(5, 2, 6, D(DRUM));
        dots(c, INK, [3, 3, 5, 4, 7, 6]);
        c.row(6, 2, 6, C.night);
        c.row(7, 2, 6, D(GI)); // the tray towards you
        if (!used) {
          c.set(8, 3, C.steel); // the crank at the side
          c.set(8, 4, C.woodLight);
          return;
        }
        c.set(8, 3, C.steel);
        c.set(8, 2, C.woodLight);
        c.rect(2, 5, 6, 7, SHEET); // a sheet coming out
        dots(c, INK, [3, 6, 4, 6, 5, 6, 3, 7, 5, 7]);
        c.row(5, 2, 6, C.white);
      },
      sw: 10,
    });
  }
};
