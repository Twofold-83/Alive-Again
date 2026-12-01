/* Ordinary: appliances, part b — more for the kitchen (cookers of one dish, fryers, juicers), then the wash-house
 * and the cleaning cupboard: dryers, a wringer, vacuums, polishers, irons, and a fire. Small things are pixel art
 * in text, the cabinets are shapes. */
module.exports = (kit, add, H) => {
  const { C, hex, mix, blend } = kit;
  const { P, D, L, hollow, dots, art, wisp, ball } = H;
  const CREAM = hex('#cdc4a6'), // old enamel
    WHITEP = hex('#cfcabb'), // white plastic, yellowed
    BROWNP = hex('#5a4030'), // brown plastic
    HOT = hex('#d0562c'), // a glowing element
    AMBER = hex('#cf9a44'),
    CLEAR = hex('#a9b9b6'), // clear plastic, clouded
    STEAM = hex('#bcc0bc'),
    FOAM = hex('#dedcd0'),
    G = hex('#8c8e90'); // grey enamel
  const steam = (c, x, y, n = 3) => wisp(c, x, y, n, STEAM);
  const smoke = (c, x, y, n = 3) => wisp(c, x, y, n, C.ash);

  /* ---------- one-dish cookers ---------- */
  {
    const pal = {
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      D: mix(CREAM, 0.5),
      f: hex('#c07a3a'),
      k: P.BLACKP,
      G: hex('#c4d0cc'),
      g: hex('#9aaaa8'),
      n: BROWNP,
      b: hex('#5e3a22'),
      B: hex('#7a4e2c'),
      R: P.LEDR,
    };
    add('slow-cooker-orange-flowers', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['....k....', '..GGGgg..', '.lcccccd.', 'klfcfcfdk', '.lccnccd.', '.DDDDDDD.'], pal);
        art(c, 1, 1, ['....k....', '..GbGBg..', '.lcccccd.', 'klfcfcfdk', '.lccnRcd.', '.DDDDDDD.'], pal);
      },
      s(c, used) {
        if (!used) return art(c, 1, 1, ['....k....', '..GGGgg..', '.lcccccd.', 'klcfcfcdk', '.lcccccd.', '.DDDDDDD.'], pal);
        /* the lid lifted a crack, steam escaping */
        art(c, 1, 0, ['...k.....', '.GGGGg...', '..bBbggg.', '.lcccccd.', 'klcfcfcdk', '.lcccccd.', '.DDDDDDD.'], pal);
        steam(c, 1, -1, 4);
      },
      sw: 11,
      su: [0, 5, 0],
    });
  }
  {
    const Cu = P.COPPER,
      pal = {
        c: Cu,
        l: L(Cu),
        C: D(Cu),
        k: P.BLACKP,
        K: L(P.BLACKP),
        h: P.BAKELITE,
        d: CREAM,
        R: P.LEDR,
        w: hex('#ddd8c4'),
        y: hex('#d8b040'),
        b: hex('#a85a4a'),
        B: hex('#7a3a30'),
        o: hex('#d8cf98'),
      };
    add('electric-skillet-square', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['..lcCcccC...', 'llccccccCC..', 'KkkkkkkkkkhD', '.k......k...'].map((r) => r.replace('D', 'd')),
            pal,
          );
        art(c, 1, -1, ['..o....o....', '.....o......', '.wyw.bBb.w..', 'KkkkkkkkkkhR', '.k......k...'], pal);
      },
      u: [0, 2, 0],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..lccC..', 'llccccCC', 'KkkhdkkK'.replace(/K$/, 'k'), '.k....k.'], pal);
        art(c, 1, -1, ['.o...o..', '...o....', 'wyw.bBbw', 'KkkhRkkk', '.k....k.'], pal);
      },
      sw: 10,
      su: [0, 2, 0],
    });
  }
  {
    const W = WHITEP,
      pal = {
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        g: hex('#4a5458'),
        k: P.BLACKP,
        n: BROWNP,
        f: hex('#a89474'),
        m: P.STEEL,
        Y: hex('#d8b450'),
        y: hex('#b88a34'),
        o: hex('#c89a3a'),
      };
    add('deep-fat-fryer', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.lllllll.', 'lwwgggwwd', 'lwwwwwwwd', 'DDDkkkDDD', 'lwwwkwwwd', 'lwnfwwwwd', 'DDDDDDDDD'], pal);
        /* the lid up at the back, the basket lifted, chips dripping */
        art(c, 1, -2, ['.lllllll.', 'lwgggggwd', 'lwwwwwwwd', '.mYyYYym.', '.mmmmmmm.', 'DDoDDoDDD', 'lwwwkwwwd', 'lwnfwwwwd', 'DDDDDDDDD'], pal);
        c.rect(4, 3, 6, 3, P.BLACKP);
        steam(c, 0, 1, 3);
        steam(c, 9, 0, 2);
      },
      u: [1, 3, 0],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..llllll.', '..lwwwwwd', '..lwwwwwd', 'kkDDDDDDD', '..lwwwwwd', '..lwfwwwd', '..DDDDDDD'], pal);
        art(c, 1, -2, ['.......ld', '.......ld', '.......ld', 'kkmYyYmld', '..mmmmmld', '..DoDDoDD', '..lwwwwwd', '..lwfwwwd', '..DDDDDDD'], pal);
        steam(c, 4, -1, 3);
      },
      sw: 11,
      su: [0, 3, 0],
    });
  }
  {
    const pal = {
      w: WHITEP,
      W: L(WHITEP),
      k: P.BLACKP,
      s: P.CHROME,
      S: C.white,
      m: hex('#b8bcc0'),
      r: hex('#8a2c30'),
      R: hex('#6a2026'),
      b: hex('#4a3428'),
      p: hex('#b06a66'),
      P: P.PINK,
    };
    add('carving-knife-electric', {
      h: 6,
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.....WWw', 'SsSsSwkw', 'rrrrrrrr', 'bbbbbbbb'], pal);
        art(c, 1, 1, ['.....WWw', 'mSmSmwkw', 'SmSmS...', '..p.....', '.pP.....'], pal); // out of its box and buzzing
      },
      us: [10, 7],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['WWw', 'wkw', 'rrR', 'bbb'], pal);
        art(c, 1, 1, ['.mSm.', 'SWWwS', '.wkw.', '..p..'], pal);
      },
      sw: 5,
      sus: [7, 6],
    });
  }
  {
    const W = WHITEP,
      pal = {
        w: W,
        l: L(W),
        d: D(W),
        t: CLEAR,
        T: L(CLEAR),
        p: hex('#8a8c8c'),
        s: W,
        o: hex('#c8742e'),
        O: hex('#dc9a4a'),
        g: hex('#9ebcc2'),
        G: hex('#c4d8d8'),
        b: hex('#8a8474'),
        B: hex('#6a6456'),
        a: hex('#9a4a3a'),
        m: hex('#b8bcc0'),
      };
    add('juicer-centrifugal', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['..pp..', '..Tt..', '..Tt..', '.Tttt.', 'Tttttt', 'llllll', 'wwsswd', 'wwGgwd', 'wwGgwd'], pal);
        art(c, 1, 0, ['..pp..', '..pp..', '..aa..', '..Tt..', '.TmOm.', 'TOmOmt', 'llllll', 'wwsswd', 'wwOowd', 'wwOowd'], pal);
      },
      u: [0, 1, 0],
      s(c, used) {
        if (!used)
          return art(c, 1, 1, ['...pp...', '...Tt...', '...Tt...', '..Tttt..', '.Tttttt.', '..llllbb', 'sswwwwbB', 'GgwwwwbB', 'Gglwwdb.'], pal);
        art(c, 1, 0, ['...pp...', '...pp...', '...aa...', '...Tt...', '..TmOm..', '.TOmOmt.', '..llllbb', 'sswwwwoB', 'OowwwwbB', 'Oolwwdb.'], pal);
      },
      sw: 10,
      su: [0, 1, 0],
    });
  }
  {
    const pal = {
      c: P.CHROME,
      l: L(P.CHROME),
      d: D(P.CHROME),
      k: P.BAKELITE,
      b: P.BAKELITE,
      f: C.ironDark,
      n: hex('#2e2a2c'),
      p: hex('#3a3a40'),
      y: hex('#c89a44'),
      Y: hex('#dcb860'),
      s: STEAM,
    };
    add('waffle-iron-chrome', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.llckcc.', 'bcnnnndb', '.f....f.'], pal);
        art(c, 1, 1, ['..s..s..', '.s....s.', '.llllll.', '.lppppd.', '.lppppd.', '.YyYyYy.', 'bccccc' + 'db', '.f....f.'], pal);
      },
      us: [10, 10],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.llckcc.', 'bcnnnndb', '.f....f.'], pal);
        art(c, 1, 1, ['.s.l....', 's..pl...', '.s.ppl..', '....ppl.', '.YyYy.pc', 'bcccccdb', '.f....f.'], pal);
      },
      sus: [10, 9],
    });
  }
  {
    const W = WHITEP,
      pal = (on) => ({
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        g: on ? AMBER : hex('#4a5458'),
        b: on ? hex('#8a5a2c') : hex('#3a4448'),
        k: on ? P.LEDG : hex('#2a3430'),
        G: P.GREYP,
        v: mix(W, 0.45),
      });
    add('bread-maker-1990s', {
      f(c, used) {
        art(
          c,
          1,
          1,
          ['.llllll.', 'lwwggwwd', 'lwwbbwwd', 'DDDDDDDD', 'lkkkGGwd', 'lwwwGGwd', 'lwwwwwwd', 'lwwwwwwd', 'lwwwwwwd', 'DDDDDDDD'],
          pal(used),
        );
        if (used) dots(c, hex('#c8a898'), [2, -1, 6, -2]); // heat shimmering up
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.lllll.', 'lwwwwwd', 'lwwwwwd', 'DDDDDDD', 'lwwwwwd', 'lwvvvwd', 'lwwwwwd', 'lwvvvwd', 'lwwwwwd', 'DDDDDDD'], pal(used));
        if (!used) return;
        c.row(1, 1, 3, AMBER); // warm light from the lid window
        dots(c, hex('#c8a898'), [8, 5, 9, 4, 8, 7]);
      },
      sw: 9,
      su: [0, 0, 2],
    });
  }
  {
    const W = hex('#d2cdbd'),
      pal = (on) => ({
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        f: hex('#c0908c'),
        v: P.BLACKP,
        k: P.BLACKP,
        a: on ? hex('#e0a030') : hex('#7a5a22'),
      });
    add('rice-cooker-flowers', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['...v...', '.lllll.', 'lwwwwwd', 'lfwkwfd', 'lwwawwd', 'lwfwfwd', '.DDDDD.'], pal(false));
        art(c, 1, 1, ['...v...', '.lllll.', 'lwwwwwd', 'lfwawfd', 'lwwkwwd', 'lwfwfwd', '.DDDDD.'], pal(true));
        steam(c, 4, 0, 5); // a jet of steam from the vent
        steam(c, 3, -1, 3);
      },
      u: [0, 6, 0],
    });
  }
  {
    const R = hex('#a8423a'),
      pal = {
        r: R,
        R: L(R),
        e: D(R),
        w: WHITEP,
        t: CLEAR,
        T: L(CLEAR),
        k: hex('#3a3a40'),
        y: hex('#c8a84a'),
        b: hex('#b8a888'),
        B: hex('#8f8064'),
        p: hex('#e4dcc0'),
        P: hex('#cfc49c'),
      };
    add('popcorn-maker-hot-air', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['..yy..', '.Tttt.', '.Tttt.', '.tkkt.', '.Rrre.', '.wwww.', 'bbbbbB', '.bbbB.'], pal);
        art(c, 1, 1, ['..yy..', '.TPtt.', '.TtPt.', '.tpPt.', '.RpPe.', 'pwPpw.', 'bpPpPB', '.bbbB.'], pal);
        dots(c, pal.p, [-1, 4, 8, 3, 7, 5]); // a few flying off
      },
      u: [2, 0, 2],
      s(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['.....yy..', '....Tttt.', '.TTTtttt.', '.k..Rrre.', '....Rrre.', '....wwww.', 'bbbBRrre.', '.bB.Rrree'].map((r) => r.slice(0, 9)),
            pal,
          );
        art(c, 1, 1, ['.....yy..', '....TPtt.', '.TpPtPtt.', '.p..Rrre.', '.P..Rrre.', 'p.p.wwww.', 'pPpBRrre.', '.bB.Rrre.'], pal);
        c.set(-1, 5, pal.p);
      },
      sw: 11,
      su: [2, 0, 0],
    });
  }
  {
    const pal = {
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      k: G,
      r: C.rust,
      R: mix(P.LEDR, 0.45),
      s: P.CHROME,
      S: L(P.CHROME),
      w: hex('#9ab4bc'),
      W: hex('#c4d4d4'),
    };
    const lit = { ...pal, R: P.LEDR };
    add('sink-water-heater', {
      f(c, used) {
        art(
          c,
          1,
          1,
          ['.kcccd.', 'lcrcccd', 'lcrcccd', 'lccrccd', 'lcccccd', 'lcccRcd', 'lcccccd', 'lcccccd', '.lcccd.', '...S...', '..Ss...', '..s....'],
          used ? lit : pal,
        );
        if (!used) return;
        art(c, 3, 13, ['w', 'W', 'w'], pal); // hot water, steaming
        steam(c, 1, 13, 3);
      },
      us: [9, 17],
      s(c, used) {
        art(
          c,
          1,
          1,
          ['..lccdk', '.lccccd', '.lccccd', '.lccccd', '.lccccd', '.lccRcd', '.lccccd', '.lccccd', '..lccd.', '.SSSs..', 'S......', 's......'],
          used ? lit : pal,
        );
        c.set(8, 1, G); // the bracket to the wall
        c.set(8, 2, C.rust);
        if (!used) return;
        art(c, 1, 13, ['w', 'W', 'w'], pal);
        steam(c, 2, 14, 3);
      },
      sw: 10,
      sus: [10, 17],
    });
  }

  /* ---------- the wash ---------- */
  {
    const W = P.ENAMEL,
      SHIRT = hex('#9fb0bc'),
      SHEET = hex('#d8d2c2'),
      PINKC = hex('#b89088');
    add('drying-cabinet-tall', {
      f(c, used) {
        c.rect(1, 1, 10, 22, W);
        c.col(1, 1, 22, L(W));
        c.row(1, 1, 10, L(W));
        for (const y of [3, 5]) c.row(y, 2, 9, mix(W, 0.45)); // the louvred top
        c.row(4, 2, 9, D(W));
        dots(c, C.rust, [2, 2, 9, 4, 3, 6, 8, 6, 9, 2]);
        c.rect(1, 21, 10, 22, D(W)); // the heater in the base
        dots(c, used ? HOT : C.ironDark, [3, 21, 5, 21, 7, 21]);
        if (!used) {
          c.frame(2, 8, 9, 19, D(W));
          c.rect(8, 13, 8, 14, P.CHROME); // the latch
          return;
        }
        /* the door has swung out to the left; washing hangs stiff on the rails */
        hollow(c, 2, 8, 9, 19, W);
        c.row(9, 3, 8, P.CHROME);
        c.rect(3, 10, 4, 15, SHIRT);
        c.col(4, 11, 15, D(SHIRT));
        c.rect(5, 10, 6, 17, SHEET);
        c.col(6, 11, 17, D(SHEET));
        c.rect(7, 10, 8, 14, PINKC);
        c.col(8, 11, 14, D(PINKC));
        c.row(19, 3, 8, HOT); // the heater glowing
        dots(c, blend(HOT, C.flameLight, 0.6), [4, 19, 7, 19]);
        dots(c, hex('#7a3a2a'), [3, 18, 5, 18, 8, 18]);
        c.rect(-5, 8, 0, 19, W);
        c.frame(-5, 8, 0, 19, D(W));
        c.col(-5, 8, 19, L(W));
        dots(c, hex('#c8a898'), [3, -1, 7, -2, 5, -3]); // warm air shimmering up
      },
      u: [6, 4, 0],
      s(c, used) {
        c.rect(2, 1, 8, 22, W);
        c.row(1, 2, 8, L(W));
        c.col(2, 1, 22, D(W)); // the door edge-on
        c.col(3, 1, 22, L(W));
        for (const y of [3, 5]) c.row(y, 5, 7, mix(W, 0.45));
        c.rect(2, 21, 8, 22, D(W));
        for (const y of [19, 21]) c.row(y, 5, 7, used ? HOT : C.ironDark); // the vent at the foot
        dots(c, C.rust, [4, 3, 8, 5, 6, 7]);
        if (!used) {
          c.set(1, 13, P.CHROME);
          return;
        }
        c.col(2, 9, 19, mix(W, 0.36));
        dots(c, SHIRT, [2, 11, 2, 12, 2, 15]);
        c.rect(-4, 8, 1, 19, W); // the door open towards us
        c.col(-4, 8, 19, L(W));
        c.frame(-3, 9, 0, 18, D(W));
        dots(c, hex('#c8a898'), [4, -1, 7, -2, 6, -3]);
      },
      sw: 10,
      su: [5, 4, 0],
    });
    const RUB = hex('#b0a084'), // rubber rollers
      WATER = hex('#7f8c90');
    add('wringer-washer-electric', {
      f(c, used) {
        /* the wringer: two rollers in a frame, on its post */
        c.rect(3, 1, 11, 5, G);
        c.row(1, 3, 11, L(G));
        c.rect(4, 2, 10, 2, L(RUB));
        c.rect(4, 3, 10, 3, mix(RUB, 0.5));
        c.rect(4, 4, 10, 4, RUB);
        c.set(12, 3, P.BLACKP);
        c.rect(10, 6, 11, 7, G);
        /* the tub on its legs */
        c.rect(1, 8, 12, 15, W);
        c.col(1, 8, 15, L(W));
        c.row(8, 1, 12, P.CHROME);
        c.row(12, 1, 12, D(W));
        c.clear(1, 15);
        c.clear(12, 15);
        dots(c, C.ironDark, [3, 10, 9, 14, 11, 9]); // chipped enamel
        dots(c, C.rust, [4, 14, 10, 13]);
        c.col(2, 16, 18, G);
        c.col(11, 16, 18, G);
        c.set(2, 18, P.BLACKP);
        c.set(11, 18, P.BLACKP);
        c.col(8, 15, 17, hex('#4a4640')); // the drain hose
        c.set(7, 18, hex('#4a4640'));
        if (!used) return;
        c.rect(5, 3, 8, 8, SHIRT); // a shirt fed flat through the rollers
        c.col(8, 4, 8, D(SHIRT));
        c.row(3, 5, 8, L(SHIRT));
        c.row(8, 2, 4, WATER); // grey water sloshing
        c.row(8, 9, 9, WATER);
        dots(c, WATER, [2, 7, 4, 6, 9, 7]);
        dots(c, FOAM, [3, 7, 3, 8]);
      },
      s(c, used) {
        c.rect(6, 1, 9, 5, G); // the wringer end-on
        c.row(1, 6, 9, L(G));
        c.rect(7, 2, 8, 2, L(RUB));
        c.rect(7, 4, 8, 4, RUB);
        c.rect(7, 3, 8, 3, mix(RUB, 0.5));
        c.rect(7, 6, 8, 7, G);
        c.rect(1, 8, 10, 15, W);
        c.col(1, 8, 15, L(W));
        c.col(2, 9, 15, L(W));
        c.col(9, 9, 15, D(W));
        c.row(8, 1, 10, P.CHROME);
        c.row(12, 1, 10, D(W));
        c.clear(1, 15);
        c.clear(10, 15);
        dots(c, C.ironDark, [4, 10, 7, 14]);
        c.col(2, 16, 18, G);
        c.col(9, 16, 18, G);
        c.set(2, 18, P.BLACKP);
        c.set(9, 18, P.BLACKP);
        if (!used) return;
        c.rect(10, 3, 12, 3, SHEET); // a sheet coming out the far side of the rollers
        c.rect(12, 3, 13, 9, SHEET);
        c.col(13, 4, 9, D(SHEET));
        c.rect(5, 3, 5, 7, SHIRT);
        c.row(3, 5, 6, SHIRT);
        dots(c, WATER, [3, 7, 4, 6]);
      },
      sw: 12,
      su: [0, 0, 4],
    });
    const spinDryer = (c, used, quarter) => {
      c.rect(2, 2, 6, 11, CREAM);
      c.col(2, 2, 11, L(CREAM));
      c.col(6, 2, 11, D(CREAM));
      c.row(1, 2, 6, L(CREAM)); // the lid
      c.row(2, 2, 6, D(CREAM));
      c.set(4, 1, P.BLACKP);
      c.row(11, 2, 6, mix(CREAM, 0.5));
      dots(c, D(CREAM), [4, 5, 5, 7]); // dents
      const sx = quarter ? 1 : 4;
      c.set(sx, 9, G); // the little spout near the foot
      dots(c, C.rust, quarter ? [2, 8, 2, 10] : [3, 9, 5, 9, 4, 8]);
      if (!used) return;
      const WATER = hex('#8fa4ac');
      c.set(quarter ? 0 : 4, 10, WATER); // water gushing into a bowl
      c.row(11, quarter ? -1 : 3, quarter ? 1 : 5, C.white);
      dots(c, C.ash, [-1, 3, -1, 4, 9, 5, 9, 6, -1, 7, 9, 2]); // shaking and walking
    };
    add('spin-dryer-tall', {
      f: (c, used) => spinDryer(c, used, false),
      s: (c, used) => spinDryer(c, used, true),
      sw: 9,
      u: [2, 0, 2],
      su: [2, 0, 2],
    });
  }

  /* ---------- cleaning ---------- */
  {
    const B = hex('#8fa8b4'), // pale blue
      pal = {
        b: B,
        l: L(B),
        d: D(B),
        c: P.CHROME,
        C: L(P.CHROME),
        h: hex('#5a5852'),
        H: hex('#7a7870'),
        s: P.STEEL,
        n: P.BLACKP,
        r: G,
        k: P.BLACKP,
        u: hex('#9a8e78'),
        D: mix(B, 0.5),
      };
    add('vacuum-cylinder-1960s', {
      h: 10,
      f(c, used) {
        art(
          c,
          1,
          1,
          ['.Hh.........', 'h..h........', 's..hllllll..', 's..Cbbbbbbbd', 's..cbbbkbbbd', 's...dbbbbbd.', 's...r....r..', 'nn..rrrrrrr.'],
          pal,
        );
        dots(c, D(B), [6, 5, 5, 4]); // scuffs at the front
        if (!used) return;
        dots(c, pal.u, [-1, 7, 0, 6, -2, 8, -1, 5]); // dust swirling into the nozzle
        dots(c, C.ash, [7, 1, 9, 1, 11, 1, 13, 3, 13, 5]); // the hum
      },
      u: [3, 0, 1],
      s(c, used) {
        art(c, 1, 1, ['..Hh..', '.h..h.', '.hlb..', 'lbccbd', 'bcCccd', 'bcccbd', '.dbbd.', 'rr..rr'], pal);
        if (!used) return;
        dots(c, pal.u, [7, 3, 8, 2, 8, 5, 9, 4]); // a puff of dust at the back vent
      },
      sw: 8,
      su: [0, 0, 3],
    });
  }
  {
    const R = hex('#a8423a'),
      pal = {
        w: WHITEP,
        l: L(WHITEP),
        r: R,
        R: L(R),
        t: CLEAR,
        T: L(CLEAR),
        k: P.BLACKP,
        G: P.LEDG,
        g: mix(P.LEDG, 0.4),
        u: hex('#8a7a5a'),
        U: hex('#6a5a40'),
        m: hex('#3a3a40'),
      };
    add('handheld-vacuum-1980s', {
      h: 6,
      f(c, used) {
        if (!used) return art(c, 1, 1, ['...lRRr', 'TtlwR.r', 'ttwwwwr', '.kkkkGk'], pal);
        art(c, 1, 1, ['......lRRr', '.u.TulwR.r', 'U..tUwwwwr', '.u........'], pal); // off its charger, crumbs whirling in
      },
      us: [12, 6],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.RR.', 'lwww', 'TmmT', 'kGkk'], pal);
        art(c, 1, 1, ['u..RR..', '..lwww.', '.uTmmTU', 'U.TuUT.'], pal);
      },
      sw: 6,
      sus: [9, 6],
    });
  }
  {
    const RED = hex('#9a3a30'),
      SHINE = hex('#d8d4b8');
    add('floor-polisher-electric', {
      f(c, used) {
        c.col(4, 3, 17, P.CHROME); // the long handle
        c.row(1, 3, 5, P.BLACKP); // its switch grip
        c.set(4, 2, P.BLACKP);
        dots(c, hex('#4a4640'), [5, 5, 3, 7, 5, 9, 3, 11, 5, 13]); // the curly flex
        c.row(17, 3, 5, L(RED)); // the domed head
        c.row(18, 2, 6, RED);
        c.rect(1, 19, 7, 21, RED);
        c.col(1, 19, 21, L(RED));
        c.set(2, 18, L(RED));
        c.row(20, 1, 7, P.CHROME);
        if (!used) return c.row(22, 1, 7, hex('#4a3a2c')); // the brushes
        for (let x = 0; x <= 8; x++) c.set(x, 22, x % 2 ? hex('#8a7a66') : hex('#4a3a2c')); // a blur
        dots(c, SHINE, [-2, 22, -3, 22, 10, 22, 11, 22, -2, 20, 10, 20]); // the shine spreading
      },
      u: [4, 0, 4],
      s(c, used) {
        c.line(4, 17, 9, 3, P.CHROME); // the handle leaning back
        c.rect(9, 1, 10, 2, P.BLACKP);
        dots(c, hex('#4a4640'), [7, 11, 8, 8]);
        c.row(17, 3, 5, L(RED));
        c.row(18, 2, 6, RED);
        c.rect(1, 19, 7, 21, RED);
        c.col(1, 19, 21, L(RED));
        c.row(20, 1, 7, P.CHROME);
        if (!used) return c.row(22, 1, 7, hex('#4a3a2c'));
        for (let x = 0; x <= 8; x++) c.set(x, 22, x % 2 ? hex('#8a7a66') : hex('#4a3a2c'));
        dots(c, SHINE, [-2, 22, -3, 22, 10, 22, 11, 22, 12, 22]);
      },
      sw: 12,
      su: [4, 0, 2],
    });
    const BR = hex('#6a4c38'),
      TANK = hex('#a4b8b8');
    add('carpet-shampooer-upright', {
      f(c, used) {
        c.rect(3, 1, 6, 2, P.BLACKP); // the grip
        c.col(4, 3, 16, P.CHROME);
        c.col(5, 3, 16, D(P.CHROME));
        c.rect(3, 7, 6, 13, TANK); // the clear foam tank
        c.col(3, 7, 13, L(TANK));
        c.rect(3, used ? 9 : 10, 6, 13, FOAM);
        if (used) dots(c, TANK, [4, 10, 6, 9, 5, 12]); // sloshing
        c.row(7, 3, 6, hex('#8a8474')); // crusted soap round the cap
        c.set(5, 6, P.BLACKP);
        c.rect(1, 17, 8, 19, BR); // the wide brush head
        c.row(17, 1, 8, L(BR));
        c.row(20, 1, 8, hex('#3a2c22'));
        if (!used) return;
        c.row(20, 0, 9, FOAM); // white foam frothing under the head
        dots(c, FOAM, [-1, 20, 10, 20, 0, 19, 9, 19, 3, 19, 6, 19]);
      },
      u: [2, 0, 2],
      s(c, used) {
        c.rect(8, 1, 9, 2, P.BLACKP);
        c.line(4, 16, 8, 3, P.CHROME); // the handle leaning back
        c.rect(7, 7, 9, 12, TANK); // the tank hanging off the back
        c.col(7, 7, 12, L(TANK));
        c.rect(7, used ? 9 : 10, 9, 12, FOAM);
        c.row(7, 7, 9, hex('#8a8474'));
        c.rect(1, 17, 6, 19, BR);
        c.row(17, 1, 6, L(BR));
        c.row(20, 1, 6, hex('#3a2c22'));
        if (!used) return;
        c.row(20, 0, 7, FOAM);
        dots(c, FOAM, [8, 20, 10, 20, 11, 20, 13, 20, 9, 19, 12, 19]); // a trail of foam behind
      },
      sw: 11,
      su: [1, 0, 4],
    });
  }

  /* ---------- ironing ---------- */
  {
    const T = hex('#5f9a98'), // turquoise
      pal = {
        t: T,
        l: L(T),
        d: D(T),
        w: WHITEP,
        G: hex('#a8c8cc'),
        k: P.BLACKP,
        s: P.STEEL,
        S: L(P.STEEL),
        o: hex('#e08a2c'),
        n: hex('#5a3a22'),
        x: STEAM,
        c: hex('#b8b4a0'),
      };
    const flat = (c, used) => {
      art(c, 1, 1, ['..wwwww.', '.lw...wt', 'ltGGtktt', 'SsssnssS'], pal);
      if (!used) return;
      c.set(6, 3, pal.o);
      dots(c, STEAM, [-1, 4, 0, 5, 2, 5, 5, 5, 8, 5, 9, 4, 10, 5, -2, 5]); // steam rolling off the sole
    };
    add('iron-steam-turquoise', {
      h: 8,
      f(c, used) {
        if (used) return flat(c, true);
        art(c, 1, 1, ['..lt..', '.lGGt.', '.twwt.', 'ltwwtd', 'ltkwtd', 'SsssSs'], pal); // standing on its heel
      },
      us: [14, 8],
      s: (c, used) => flat(c, used),
      sw: 10,
      sh: 6,
      sus: [14, 8],
    });
  }
  {
    const pal = {
      c: P.CHROME,
      l: L(P.CHROME),
      d: D(P.CHROME),
      k: P.BAKELITE,
      n: hex('#a8423a'),
      p: hex('#7a7a7e'),
      L: P.LINEN,
      b: hex('#5a3a22'),
      B: hex('#8a6a44'),
    };
    add('iron-chrome-dry-1950s', {
      h: 6,
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.kkkk.', '.k..k.', '.lcnd.', 'llccdd'], pal);
        art(c, 1, 3, ['.kkkk.', '.k..k.', '.lcnd.', 'llccdd', 'LLBbBLLL'], pal); // a scorch smoking on the cloth beneath
        c.set(0, 7, P.LINEN);
        smoke(c, 6, 5, 4);
        dots(c, hex('#c8a898'), [1, 1]);
      },
      us: [10, 9],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..kkkkk.', '..k...k.', '.lcpcncc', 'llcccccd'], pal);
        art(c, 1, 3, ['..kkkkk.', '..k...k.', '.lcpcncc', 'llcccccd', 'LLBbbBLLL'], pal);
        smoke(c, 1, 4, 4);
      },
      sw: 10,
      sus: [11, 9],
    });
  }
  {
    const PAD = hex('#c4b894'), // the padded roller's cover
      CLOTH = hex('#d8d4c8');
    add('rotary-ironer', {
      f(c, used) {
        c.rect(2, 6, 17, 12, CREAM); // the cabinet
        c.col(2, 6, 12, L(CREAM));
        c.row(6, 2, 17, L(CREAM));
        c.row(12, 2, 17, mix(CREAM, 0.5));
        c.col(10, 7, 11, D(CREAM));
        c.set(16, 8, hex('#a8423a'));
        c.set(16, 10, P.BLACKP);
        c.rect(13, 9, 13, 11, P.BLACKP); // the knee lever
        c.rect(1, 2, 2, 6, G); // the end brackets
        c.rect(17, 2, 18, 6, G);
        c.row(1, 3, 16, P.STEEL); // the heated shoe, behind
        c.rect(3, 2, 16, 4, PAD); // the long padded roller
        c.row(2, 3, 16, L(PAD));
        c.row(4, 3, 16, D(PAD));
        dots(c, hex('#8a6a44'), [6, 3, 7, 3, 12, 2, 14, 3]); // scorch marks
        if (!used) return;
        c.rect(5, 2, 13, 9, CLOTH); // a tablecloth fed over the roller, coming out flat
        c.row(2, 5, 13, L(CLOTH));
        c.col(13, 3, 9, D(CLOTH));
        dots(c, hex('#a8423a'), [6, 9, 8, 9, 10, 9, 12, 9, 6, 7, 8, 7, 10, 7, 12, 7]);
        steam(c, 6, 0, 3);
        steam(c, 11, 0, 4);
        c.set(16, 8, P.LEDR);
      },
      u: [0, 4, 0],
      s(c, used) {
        c.rect(2, 6, 8, 12, CREAM);
        c.col(2, 6, 12, L(CREAM));
        c.row(12, 2, 8, mix(CREAM, 0.5));
        c.rect(6, 1, 7, 5, P.STEEL); // the shoe behind
        ball(c, 2, 1, 6, 5, PAD); // the roller end-on
        c.set(4, 3, G);
        c.set(1, 9, P.BLACKP); // the knee lever
        c.set(1, 10, P.BLACKP);
        if (!used) return;
        c.rect(1, 2, 2, 9, CLOTH);
        c.row(1, 2, 5, CLOTH);
        c.set(1, 9, hex('#a8423a'));
        steam(c, 3, -1, 3);
      },
      sw: 10,
      su: [0, 4, 0],
    });
  }
  {
    const W = WHITEP,
      pal = (on) => ({
        w: W,
        l: L(W),
        d: D(W),
        g: on ? hex('#c8d2ce') : CLEAR,
        G: on ? hex('#dadfd8') : L(CLEAR),
        b: on ? hex('#d0d2c8') : hex('#d8d4c0'),
        n: on ? hex('#c8b890') : hex('#b8843a'),
        r: on ? P.LEDR : mix(P.LEDR, 0.4),
        D: mix(W, 0.5),
      });
    add('bottle-steriliser-electric', {
      w: 9,
      f(c, used) {
        art(c, 1, 1, ['.GGggg.', 'GngngnG'.replace(/G$/, 'g'), 'Gbgbgbg', 'Gbgbgbg', 'lwwwwwd', 'DDDrDDD'], pal(used));
        if (!used) return;
        steam(c, 0, 4, 3);
        steam(c, 8, 3, 2);
      },
      u: [1, 2, 1],
    });
  }

  /* ---------- a fire ---------- */
  {
    const BR = hex('#5a4030'),
      COAL = hex('#2c2a30');
    add('electric-fire-coal-effect', {
      f(c, used) {
        c.rect(1, 1, 14, 10, BR);
        c.frame(1, 1, 14, 10, C.brass);
        c.row(1, 1, 14, L(C.brass));
        c.rect(3, 3, 12, 8, hex('#3a2c26'));
        c.row(3, 3, 12, hex('#6a5a48')); // the reflector
        c.row(4, 4, 11, used ? hex('#e08a2c') : hex('#8a8a84')); // the one bar
        c.set(3, 4, P.CHROME);
        c.set(12, 4, P.CHROME);
        c.rect(3, 7, 12, 8, COAL); // a row of plastic coals
        dots(c, COAL, [3, 6, 4, 6, 6, 6, 7, 6, 8, 6, 10, 6, 11, 6]);
        dots(c, L(L(COAL)), [4, 6, 7, 6, 10, 7, 5, 8, 12, 7]);
        c.set(13, 9, P.BLACKP);
        if (!used) return;
        c.rect(3, 7, 12, 8, HOT); // glowing a false red
        dots(c, HOT, [3, 6, 4, 6, 6, 6, 7, 6, 8, 6, 10, 6, 11, 6]);
        dots(c, hex('#8a2c22'), [3, 7, 6, 8, 9, 7, 12, 8, 5, 6, 11, 6]);
        dots(c, C.flameLight, [4, 7, 7, 6, 8, 8, 10, 7]);
        dots(c, hex('#8a4a2a'), [5, 5, 9, 5]); // the flicker on the reflector
        c.set(13, 9, P.LEDR);
      },
      s(c, used) {
        c.rect(1, 1, 5, 10, BR);
        c.col(1, 1, 10, C.brass);
        c.row(1, 1, 5, L(C.brass));
        c.col(5, 1, 10, D(BR));
        c.row(10, 1, 5, D(BR));
        if (!used) return;
        dots(c, HOT, [1, 6, 1, 7, 1, 8]);
        c.set(1, 4, hex('#e08a2c'));
        dots(c, C.flameLight, [0, 7, -1, 6, -1, 8]);
      },
      sw: 7,
      su: [2, 0, 0],
    });
  }
};
