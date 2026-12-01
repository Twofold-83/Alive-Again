/* Ordinary: appliances, part c — warmth and air (heaters, a blanket, fans, things that dry or damp the air), the
 * beauty corner (a sunlamp, a steam cabinet, dryers, tongs, rollers, a foot spa) and the lamps of the 70s and 80s.
 * Cabinets are shapes; the small things are pixel art in text. "Used" is switched on. */
module.exports = (kit, add, H) => {
  const { C, hex, mix, blend } = kit;
  const { P, D, L, dots, art, wisp } = H;
  const CREAM = hex('#cdc4a6'), // old enamel
    WHITEP = hex('#cfcabb'), // white plastic, yellowed
    BROWNP = hex('#5a4030'), // brown plastic
    HOT = hex('#d0562c'), // a glowing element
    AMBER = hex('#cf9a44'),
    STEAM = hex('#bcc0bc'),
    WARM = hex('#c8a898'), // warm air shimmering
    G = hex('#8c8e90'); // grey enamel
  const steam = (c, x, y, n = 3) => wisp(c, x, y, n, STEAM);
  const heat = (c, x, y, n = 3) => wisp(c, x, y, n, WARM);

  /* ---------- heaters ---------- */
  {
    const pal = (on) => ({
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      D: mix(CREAM, 0.5),
      g: hex('#a5a294'),
      n: P.BLACKP,
      k: P.BLACKP,
      a: on ? hex('#e8a030') : hex('#7a5a22'),
    });
    add('oil-filled-radiator', {
      f(c, used) {
        art(
          c,
          1,
          1,
          ['l.l.l.l...', 'cdcdcdcggg', 'cdcdcdcgng', 'cdcdcdcgng', 'cdcdcdcgag', 'cdcdcdcggg', 'cdcdcdcDkD', 'DDDDDDDD.k', 'kk....kk..'],
          pal(used),
        );
        if (!used) return;
        heat(c, 1, -1, 3);
        heat(c, 4, 0, 4);
        heat(c, 6, -1, 2);
      },
      u: [0, 5, 0],
      s(c, used) {
        art(c, 1, 1, ['.ll.', 'lccd', 'lggd', 'lgnd', 'lgnd', 'lgad', 'lccd', 'DDDD', 'k..k'], pal(used));
        if (used) heat(c, 2, -1, 4);
      },
      sw: 6,
      su: [0, 5, 0],
    });
  }
  {
    const O = hex('#b8683a'), // orange plastic, faded
      pal = (on) => ({
        s: CREAM,
        O: O,
        o: L(O),
        b: BROWNP,
        B: L(BROWNP),
        e: D(BROWNP),
        g: on ? hex('#c8662c') : hex('#6a6460'),
        k: on ? hex('#e8a848') : hex('#2e2a2c'),
        K: on ? hex('#a8482a') : hex('#46403e'),
        u: on ? hex('#c8662c') : hex('#8a8478'),
        v: D(BROWNP),
      });
    add('fan-heater-1970s', {
      f(c, used) {
        art(c, 1, 1, ['.s..s.', 'oOOOOO', 'BbggbB'.replace(/B$/, 'e'), 'BgkKue', 'BgKkge', 'Bbggbe'], pal(used));
        if (!used) return;
        dots(c, WARM, [-1, 4, -2, 3, -1, 6, 8, 3, 9, 4, 8, 6]); // ribbons of warm air
      },
      u: [3, 0, 3],
      s(c, used) {
        art(c, 1, 1, ['.s.s..', 'oOOOOO', 'gBbbbe', 'gBvvbe', 'gBbbbe', 'gBvvbe'], pal(used));
        if (!used) return;
        dots(c, WARM, [-1, 3, -2, 3, -3, 4, -1, 5, -2, 6, -3, 6]);
      },
      su: [4, 0, 0],
    });
  }
  {
    const pal = (on) => ({
      g: G,
      l: L(G),
      d: D(G),
      D: mix(G, 0.5),
      K: hex('#3a3c42'),
      r: hex('#a8423a'),
      n: on ? P.LEDR : mix(P.LEDR, 0.4),
      f: hex('#4a4a52'),
      s: hex('#6a5a50'),
    });
    add('convector-heater-1960s', {
      f(c, used) {
        art(
          c,
          1,
          1,
          ['.lllsslllll.', 'lKKKKKKKKggd', 'lggggggggrgd', 'lKKKKKKKKggd', 'lgggggggggnd', 'lDDDDDDDDDDd', '.f........f.', 'ff........ff'],
          pal(used),
        );
        if (!used) return;
        heat(c, 2, 0, 3);
        heat(c, 5, -1, 3);
        heat(c, 8, 0, 4);
      },
      u: [0, 5, 0],
      s(c, used) {
        art(c, 1, 1, ['.lg.', '.Kg.', '.lg.', '.Kg.', '.lg.', '.DD.', '.ff.', 'ffff'], pal(used));
        if (used) heat(c, 2, 0, 4);
      },
      sw: 6,
      su: [0, 5, 0],
    });
  }
  add('storage-heater-1970s', {
    f(c, used) {
      const SLOT = used ? hex('#a8482a') : hex('#4a4640');
      c.rect(1, 1, 16, 8, CREAM);
      c.row(1, 1, 16, used ? blend(L(CREAM), HOT, 0.25) : L(CREAM));
      c.col(1, 1, 8, L(CREAM));
      c.row(8, 1, 16, mix(CREAM, 0.5));
      for (let x = 3; x <= 14; x++) c.col(x, 2, 3, x % 2 ? SLOT : D(CREAM)); // the grille along the top
      c.row(5, 2, 15, D(CREAM)); // the seam of the front panel
      dots(c, C.rust, [3, 7, 4, 7, 12, 6, 15, 7]);
      dots(c, C.ironDark, [9, 6]); // a chip
      c.rect(2, 9, 3, 10, hex('#4a4a52')); // short legs
      c.rect(14, 9, 15, 10, hex('#4a4a52'));
      if (!used) return;
      heat(c, 3, 0, 3);
      heat(c, 7, 0, 5);
      heat(c, 11, 0, 4);
      heat(c, 14, 0, 2);
    },
    u: [0, 6, 0],
    s(c, used) {
      c.rect(1, 1, 7, 8, CREAM);
      c.row(1, 1, 7, used ? blend(L(CREAM), HOT, 0.25) : L(CREAM));
      c.col(1, 1, 8, L(CREAM));
      c.row(8, 1, 7, mix(CREAM, 0.5));
      c.col(1, 2, 3, used ? hex('#a8482a') : hex('#4a4640')); // the grille at the front edge
      c.rect(3, 4, 3, 4, P.BLACKP); // two dials
      c.rect(5, 4, 5, 4, P.BLACKP);
      dots(c, D(CREAM), [3, 5, 5, 5, 3, 3, 5, 3]);
      dots(c, C.rust, [6, 7]);
      c.col(2, 9, 10, hex('#4a4a52'));
      c.col(6, 9, 10, hex('#4a4a52'));
      if (!used) return;
      heat(c, 1, 0, 4);
      heat(c, 4, 0, 3);
    },
    sw: 9,
    su: [0, 6, 0],
  });
  {
    const PEACH = hex('#c9a088'),
      pal = (on) => ({
        p: PEACH,
        l: L(PEACH),
        d: D(PEACH),
        q: hex('#a8806c'),
        Q: on ? hex('#96685a') : PEACH,
        w: WHITEP,
        n: P.BLACKP,
        r: on ? hex('#f08aa4') : hex('#9a6a70'),
        k: hex('#4a4640'),
      });
    add('electric-blanket-controller', {
      f(c, used) {
        art(c, 1, 1, ['..wnwrk...', 'lpQpQpQkpd', 'qqqqqqqqkq', 'lpQpQpQppk'], pal(used));
        if (used) dots(c, WARM, [2, 0, 3, -1, 9, 0, 10, -1, 6, -1]); // a faint warmth
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.wnr..', 'lpQpQd', 'qqqqqq', 'lpQpQd'], pal(used));
        if (used) dots(c, WARM, [3, -1, 5, 0]);
      },
      sw: 8,
      su: [0, 3, 0],
    });
  }

  /* ---------- fans ---------- */
  {
    const pal = (on) => ({
      s: P.CHROME,
      S: L(P.CHROME),
      b: on ? hex('#a4a6a8') : hex('#6a6c70'),
      a: on ? hex('#c4c6c4') : hex('#6a6c70'),
      U: on ? hex('#c4c6c4') : hex('#8a8a84'), // the dust on the blades
      H: hex('#3a3a42'),
      M: hex('#4a4a52'),
      m: hex('#3a3a42'),
      f: hex('#3a3a42'),
      F: hex('#55555e'),
      p: C.paper,
      P: C.white,
    });
    add('desk-fan-chrome-cage', {
      f(c, used) {
        if (!used)
          return art(c, 1, 1, ['..SSs..', '.Sbsbs.', 'SbbsbUs', 'sssHsss', 'sUbsbbs', '.sbsbs.', '..sss..', '...s...', '.FFfff.'], pal(false));
        art(c, 1, 1, ['..SSs..', '.Sabas.', 'SabsbUs', 'sbsHsas', 'sUasabs', '.sbabs.', '..sss..', '...s...', '.FFfff.'], pal(true));
        art(c, -3, 7, ['P..', '.Pp', '..p'], pal(true)); // a paper lifting off the desk
      },
      u: [4, 0, 0],
      s(c, used) {
        art(c, 1, 1, ['.Ss...', 'SbsM..', 'SbsMmm', 'SasMmm', 'SbsMmm', 'SbsM..', '.ss...', '...s..', '.FFff.'], pal(used));
        if (used) dots(c, C.ash, [-1, 3, -2, 5, -1, 6]); // the draught
      },
      sw: 8,
      su: [3, 0, 0],
    });
  }
  {
    const WOODB = hex('#4a3226'),
      FROST = hex('#b9b6a8');
    const fan = (c, used, x0, x1) => {
      const m0 = (x0 + x1 - 3) >> 1,
        m1 = m0 + 3;
      c.rect(m0 + 1, 1, m0 + 2, 1, D(C.brass)); // the stem
      if (!used) {
        c.row(3, x0, x1, WOODB); // the two long blades
        c.row(2, m0 - 3, m1 + 3, D(WOODB)); // the far ones, foreshortened
        dots(c, L(WOODB), [x0 + 1, 3, x0 + 2, 3, x1 - 3, 3]);
        dots(c, C.ash, [x0, 4, x0 + 1, 4]); // cobwebs
      } else {
        for (let x = x0; x <= x1; x++) c.set(x, 3, x % 2 ? C.ash : WOODB); // a blurred disc
        for (let x = x0 + 2; x <= x1 - 2; x++) if (x % 2 === 0) c.set(x, 2, hex('#6a6460'));
        for (let x = x0 + 2; x <= x1 - 2; x++) if (x % 2 === 0) c.set(x, 4, hex('#6a6460'));
      }
      c.rect(m0, 2, m1, 3, C.brass); // the motor
      c.row(2, m0, m1, L(C.brass));
      c.rect(m0, 4, m1, 4, used ? hex('#e8dc9a') : FROST); // the glass bowl
      c.rect(m0 + 1, 5, m0 + 2, 5, used ? P.LIT : D(FROST));
      c.set(m0, 4, used ? C.white : L(FROST));
      if (!used) return c.col(m1 + 2, 5, 6, C.brass); // the pull chain
      c.set(m1 + 2, 5, C.brass); // ...swaying
      c.set(m1 + 3, 6, C.brass);
      dots(c, C.glow, [m0 - 1, 6, m0 + 1, 6, m0 + 3, 6]); // light falling
    };
    add('ceiling-fan-wooden-blades', { f: (c, used) => fan(c, used, 1, 18), s: (c, used) => fan(c, used, 1, 10), sw: 12 });
  }
  {
    const RIB = hex('#a8423a'),
      GR = hex('#2e2a2c');
    add('box-fan-1980s', {
      f(c, used) {
        c.row(1, 4, 7, D(BROWNP)); // the carry handle
        c.rect(1, 2, 10, 10, BROWNP);
        c.row(2, 1, 10, L(BROWNP));
        c.col(1, 2, 10, L(BROWNP));
        c.row(10, 1, 10, D(BROWNP));
        c.rect(2, 3, 9, 9, GR);
        c.set(9, 2, CREAM); // the speed dial
        if (!used) {
          dots(c, hex('#77706a'), [4, 4, 5, 5, 7, 4, 6, 5, 4, 8, 5, 7, 7, 8, 6, 7, 3, 5, 8, 5, 3, 7, 8, 7]); // the blades, still
          c.rect(5, 6, 6, 6, hex('#8a8478'));
          for (const y of [3, 5, 7, 9]) for (let x = 2; x <= 9; x += 2) c.set(x, y, hex('#5a5048')); // the grille
          c.col(8, 6, 8, RIB); // a ribbon tied to it, hanging
          return;
        }
        for (let y = 3; y <= 9; y++)
          for (let x = 2; x <= 9; x++) if (Math.hypot(x - 5.5, y - 6) <= 3.6 && (x + y) % 2 === 0) c.set(x, y, hex('#9a958c')); // a blurred circle
        c.rect(5, 6, 6, 6, hex('#8a8478'));
        dots(c, RIB, [8, 6, 9, 5, 10, 5, 11, 4, 12, 5, 13, 4]); // the ribbon streaming out
        c.set(11, 4, L(RIB));
      },
      u: [0, 0, 4],
      s(c, used) {
        c.set(2, 1, D(BROWNP));
        c.rect(1, 2, 3, 10, BROWNP);
        c.col(1, 2, 10, GR); // the grille edge on
        c.row(2, 1, 3, L(BROWNP));
        c.row(10, 1, 3, D(BROWNP));
        dots(c, D(BROWNP), [3, 4, 3, 6, 3, 8]);
        if (!used) return c.set(1, 7, RIB);
        dots(c, RIB, [0, 6, -1, 5, -2, 6, -3, 5]);
        dots(c, C.ash, [-1, 3, -2, 8]);
      },
      sw: 5,
      su: [4, 0, 0],
    });
  }

  /* ---------- the air ---------- */
  {
    const pal = (on) => ({ k: hex('#34323c'), l: hex('#5a5866'), n: P.CHROME, R: on ? P.LEDR : mix(P.LEDR, 0.5), c: hex('#4a4640') });
    const SPARK = hex('#b8d0e0');
    add('air-ioniser-1980s', {
      w: 7,
      f(c, used) {
        art(c, 1, 1, ['..n..', '..k..', '.lkk.', '.lRk.', 'lkkkk'], pal(used));
        if (used) dots(c, SPARK, [1, 1, 5, 0, 3, -1]); // a crackle round the needle
      },
      u: [0, 2, 0],
      s(c, used) {
        art(c, 1, 1, ['..n...', '..k...', '.lkk..', '.lkk..', 'lkkkkc'], pal(used));
        if (used) dots(c, SPARK, [1, 0, 5, 1, 3, -1]);
      },
      sw: 8,
      su: [0, 2, 0],
    });
  }
  {
    const W = hex('#c4c2b8'), // grey-white plastic
      CLEAR = hex('#a9b9b6'),
      MURK = hex('#7a8468'),
      DAMP = hex('#a8b8c0');
    add('dehumidifier-1990s', {
      f(c, used) {
        c.rect(1, 1, 8, 11, W);
        c.col(1, 1, 11, L(W));
        c.row(2, 1, 8, L(W));
        for (let x = 1; x <= 8; x++) c.set(x, 1, x % 2 ? D(W) : hex('#4a4a52')); // the grille on top
        c.row(11, 1, 8, mix(W, 0.5));
        c.row(5, 1, 8, D(W));
        c.set(2, 4, used ? P.LEDG : mix(P.LEDG, 0.4));
        c.set(4, 4, mix(AMBER, 0.6));
        c.rect(6, 3, 7, 4, D(W)); // a dial
        c.rect(2, 7, 7, 10, CLEAR); // the tank window
        c.col(2, 7, 10, L(CLEAR));
        c.rect(2, used ? 8 : 9, 7, 10, MURK); // murky water
        c.row(used ? 8 : 9, 2, 7, L(MURK));
        c.set(1, 12, P.BLACKP);
        c.set(2, 12, P.BLACKP);
        c.set(7, 12, P.BLACKP);
        c.set(8, 12, P.BLACKP);
        if (!used) return;
        c.set(5, 7, hex('#c4d4d4')); // a dribble into the tank
        c.set(5, 8, hex('#c4d4d4'));
        dots(c, DAMP, [2, -1, 4, -2, 6, -1, 7, -3]); // damp air drawn down into the grille
      },
      u: [0, 4, 0],
      s(c, used) {
        c.rect(1, 1, 7, 11, W);
        c.col(1, 1, 11, L(W));
        c.row(1, 1, 7, D(W));
        c.row(2, 1, 7, L(W));
        c.row(11, 1, 7, mix(W, 0.5));
        for (const y of [4, 6, 8]) c.row(y, 3, 6, hex('#6a6a6c')); // vents
        c.set(1, 12, P.BLACKP);
        c.set(2, 12, P.BLACKP);
        c.set(6, 12, P.BLACKP);
        c.set(7, 12, P.BLACKP);
        if (!used) return;
        dots(c, DAMP, [9, 4, 10, 5, 9, 7, 3, -1, 5, -2]); // the vents breathing
      },
      sw: 9,
      su: [0, 4, 3],
    });
  }
  {
    const B = hex('#9db4c0'), // pale blue plastic
      MIST = hex('#c8d4d4'),
      pal = { b: B, l: L(B), d: D(B), n: hex('#d8d4c4'), t: hex('#b0c2c4'), T: hex('#c8d6d4'), w: WHITEP, D: mix(WHITEP, 0.6), k: P.GREYP };
    add('humidifier-mist', {
      f(c, used) {
        art(c, 1, 1, ['..n..', '.lbb.', 'lbbbd', 'lbbbd', 'Ttttt', 'DwkwD'], pal);
        if (!used) return;
        /* a plume of cold mist, drifting off sideways */
        art(c, 2, -5, ['..mMmm.', '.mMmmmm', 'mMm...m', 'mm.....', '.M.....', '.m.....'], { m: MIST, M: C.white });
      },
      u: [0, 6, 4],
    });
  }

  /* ---------- the beauty corner ---------- */
  {
    const VIO = hex('#b8a0e0'),
      IRON = hex('#3a3a44'),
      pal = (on) => ({
        c: P.CHROME,
        l: L(P.CHROME),
        d: D(P.CHROME),
        v: on ? hex('#efe8ff') : hex('#77787e'),
        a: D(P.CHROME),
        A: P.CHROME,
        g: hex('#2e2a2c'),
        F: hex('#55555e'),
        f: IRON,
      });
    add('sunlamp-1950s', {
      f(c, used) {
        if (used) dots(c, VIO, [0, 0, 9, 0, -1, 4, 10, 4, 0, 8, 9, 8]); // a harsh glare
        c.oval(1, 1, 8, 7, P.CHROME); // the bowl reflector
        dots(c, L(P.CHROME), [3, 1, 4, 1, 2, 2, 1, 3, 1, 4]);
        c.oval(2, 2, 7, 6, used ? hex('#cbb8ee') : hex('#c2c4c6'));
        dots(c, used ? hex('#b09ce0') : hex('#9a9da2'), [6, 5, 5, 6, 4, 6, 7, 4]);
        c.row(4, 3, 6, used ? hex('#f4f0ff') : hex('#8a8a9a')); // the quartz tube
        c.set(2, 4, IRON);
        c.set(7, 4, IRON);
        c.rect(4, 8, 5, 10, D(P.CHROME)); // the arm
        c.col(4, 8, 10, P.CHROME);
        c.rect(2, 11, 7, 12, IRON); // the heavy base
        c.row(11, 2, 7, hex('#55555e'));
        dots(c, hex('#2e2a2c'), [7, 9, 7, 10]); // dark goggles hanging off the arm
        c.set(6, 9, hex('#6a5a48'));
      },
      u: [2, 1, 2],
      s(c, used) {
        if (used) {
          /* the violet cone of light falling */
          c.poly(
            [
              [1, 4],
              [4, 7],
              [0, 12],
              [-4, 12],
              [-4, 9],
            ],
            VIO,
          );
          c.line(2, 5, -2, 11, hex('#d8c8f0'));
          c.line(2, 6, -1, 11, hex('#d8c8f0'));
        }
        art(
          c,
          1,
          1,
          [
            '..lcc...',
            '.vlcccd.',
            '..vccccd',
            '...vcccd',
            '....vdd.',
            '.....Aa.',
            '.....Aa.',
            '.....Aag',
            '.....Aag',
            '.....Aa.',
            '..FFFFFF',
            '.fffffff',
          ],
          pal(used),
        );
      },
      su: [5, 0, 0],
    });
  }
  {
    const TOWEL = hex('#d2cdbd'),
      FOOT = hex('#4a4a52');
    add('steam-cabinet-sweat-box', {
      f(c, used) {
        c.rect(4, 1, 7, 1, L(TOWEL)); // the towel collar round the neck hole
        dots(c, hex('#4a4640'), [5, 1, 6, 1]);
        c.rect(3, 2, 8, 2, TOWEL);
        dots(c, D(TOWEL), [4, 2, 8, 2]);
        c.rect(1, 3, 10, 17, CREAM);
        c.row(3, 1, 10, L(CREAM)); // the lid
        c.row(5, 1, 10, D(CREAM));
        c.col(1, 3, 17, L(CREAM));
        c.row(17, 1, 10, mix(CREAM, 0.5));
        c.frame(2, 7, 5, 15, D(CREAM)); // two doors
        c.frame(6, 7, 9, 15, D(CREAM));
        c.set(5, 11, P.CHROME);
        c.set(6, 11, P.CHROME);
        c.set(8, 4, P.BLACKP); // the timer
        c.set(3, 4, used ? P.LEDR : mix(P.LEDR, 0.4));
        dots(c, C.rust, [2, 16, 9, 16, 7, 6]);
        c.rect(1, 18, 2, 18, FOOT);
        c.rect(9, 18, 10, 18, FOOT);
        if (!used) return;
        steam(c, 2, 1, 4); // steam puffing out round the collar
        steam(c, 8, 1, 5);
        steam(c, 5, -1, 3);
        dots(c, STEAM, [0, 6, -1, 5, 11, 8, 12, 7, 0, 12, 11, 14]); // ...and the seams
        dots(c, STEAM, [5, 8, 6, 13]);
      },
      u: [2, 5, 2],
      s(c, used) {
        c.rect(4, 1, 6, 1, L(TOWEL));
        c.rect(3, 2, 7, 2, TOWEL);
        c.set(7, 2, D(TOWEL));
        c.rect(1, 3, 10, 17, CREAM);
        c.row(3, 1, 10, L(CREAM));
        c.row(5, 1, 9, D(CREAM)); // the hinged lid
        c.rect(10, 4, 10, 5, P.TIN); // its hinge at the back
        c.col(1, 3, 17, L(CREAM));
        c.row(17, 1, 10, mix(CREAM, 0.5));
        c.frame(3, 7, 8, 15, D(CREAM));
        dots(c, C.rust, [2, 16, 9, 15, 6, 6]);
        c.rect(1, 18, 2, 18, FOOT);
        c.rect(9, 18, 10, 18, FOOT);
        if (!used) return;
        steam(c, 2, 1, 4);
        steam(c, 7, 1, 4);
        dots(c, STEAM, [0, 5, -1, 4, 0, 10, -1, 9, 11, 6, 12, 5]); // steam leaking from the seams
        c.set(1, 6, P.LEDR);
      },
      su: [2, 5, 2],
    });
  }
  {
    const PK = hex('#c9a09a'), // faded pink
      IN = hex('#4a3838'),
      GLOW = hex('#c8662c');
    const stand = (c, x) => {
      c.col(x, 9, 22, P.CHROME); // the pole, its chrome pitted
      c.col(x + 1, 9, 22, D(P.CHROME));
      dots(c, hex('#6a6c70'), [x, 13, x + 1, 17, x, 20]);
    };
    const dome = (c) => {
      c.oval(1, 1, 8, 14, PK);
      c.clearRect(1, 9, 8, 14);
      dots(c, L(PK), [4, 1, 3, 2, 4, 2, 2, 3, 3, 3, 2, 4, 1, 5, 1, 6]);
      dots(c, D(PK), [7, 4, 8, 5, 8, 6, 8, 7, 8, 8]);
    };
    add('hood-hair-dryer-stand', {
      f(c, used) {
        dome(c);
        c.rect(2, 5, 7, 8, IN); // the open mouth
        c.row(5, 2, 7, mix(IN, 0.7));
        dots(c, hex('#6a5456'), [3, 7, 5, 6, 6, 7]); // the grille inside
        c.set(6, 2, P.BLACKP); // the dial
        stand(c, 4);
        c.rect(2, 23, 7, 23, P.CHROME);
        c.rect(1, 24, 8, 24, D(P.CHROME));
        if (!used) return;
        c.rect(3, 6, 6, 7, GLOW);
        dots(c, AMBER, [4, 6, 5, 7]);
        c.col(1, 10, 11, WARM); // warm air pouring down
        c.col(8, 10, 12, WARM);
        dots(c, WARM, [2, 13, 7, 14, 1, 15]);
      },
      s(c, used) {
        dome(c);
        c.clearRect(1, 6, 1, 8); // the mouth slants down to the front
        c.clearRect(2, 7, 2, 8);
        c.clear(3, 8);
        dots(c, used ? GLOW : IN, [1, 5, 2, 6, 3, 7, 4, 8]);
        c.set(5, 2, P.BLACKP);
        stand(c, 7);
        c.rect(3, 23, 9, 23, P.CHROME);
        c.rect(2, 24, 10, 24, D(P.CHROME));
        if (!used) return;
        dots(c, WARM, [1, 8, 0, 9, 2, 10, 1, 11, -1, 11, 0, 13, 3, 12]); // air lines from the mouth
      },
      sw: 12,
      su: [2, 0, 0],
    });
  }
  {
    const BON = hex('#d2b4b0'), // the plastic bonnet
      pal = {
        c: CREAM,
        l: L(CREAM),
        d: D(CREAM),
        D: mix(CREAM, 0.5),
        k: BROWNP,
        s: P.CHROME,
        n: P.BLACKP,
        h: hex('#9a9a94'),
        H: hex('#c4c2b8'),
        p: hex('#b08a88'),
        m: hex('#a9b9b6'),
      };
    const bonnet = (c, x0, x1) => {
      H.ball(c, x0, -8, x1, -3, BON);
      c.row(-3, x0 + 2, x1 - 2, hex('#a8707c')); // its elastic rim
      dots(c, hex('#a8707c'), [x0 + 3, -6, x0 + 5, -5, x1 - 3, -7]); // faded flowers
      dots(c, WARM, [x0 - 1, -2, x1 + 1, -2]); // air escaping
    };
    add('bonnet-hair-dryer-case', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['...kkkk...', 'lccccccccd', 'DDDDsDDDDD', 'lccccccncd', 'lccccccccd', 'DDDDDDDDDD'], pal);
        /* the case open, its lid back; the bonnet puffed up on its hose like a balloon */
        art(c, 1, 0, ['lccccccccd', 'pmmpppmmpp', 'DDDDsDDDDD', 'lccccccncd', 'lccccccccd', 'DDDDDDDDDD'], pal);
        art(c, 2, -3, ['.H', 'h.', 'H.'], pal);
        bonnet(c, 3, 12);
      },
      u: [0, 9, 3],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['..k..', 'lcccd', 'DsDDD', 'lchcd', 'lchhd', 'DDDDD'], pal);
        art(c, 1, 0, ['lcccd', 'pmppp', 'DsDDD', 'lcccd', 'lcccd', 'DDDDD'], pal);
        art(c, 3, -3, ['.H', 'h.', 'H.'], pal);
        bonnet(c, 2, 9);
      },
      sw: 7,
      su: [0, 9, 5],
    });
  }
  {
    const pal = { S: L(P.CHROME), c: P.CHROME, g: hex('#77787e'), G: hex('#5e5f66'), k: P.BLACKP };
    add('electric-shaver-1960s', {
      f(c, used) {
        art(c, 1, 1, ['Sc', 'gg', 'gk', 'gG'], pal);
        if (!used) return;
        dots(c, C.ash, [-1, 1, 4, 1]); // buzzing
        dots(c, hex('#5a4a3c'), [-1, 4, 4, 3]); // whiskers falling
      },
      u: [2, 0, 2],
      s(c, used) {
        art(c, 1, 1, ['S', 'g', 'k', 'G'], pal);
        if (!used) return;
        dots(c, C.ash, [-1, 1, 3, 1]);
        dots(c, hex('#5a4a3c'), [-1, 4]);
      },
      sw: 3,
      su: [2, 0, 2],
    });
  }
  {
    const pal = (on) => ({
      l: L(P.CHROME),
      c: P.CHROME,
      s: P.STEEL,
      d: D(P.CHROME),
      k: P.BLACKP,
      K: L(L(P.BLACKP)),
      p: on ? hex('#f08aa4') : hex('#a8707c'),
      h: hex('#6a4a30'),
      H: hex('#8a6440'),
    });
    add('curling-tongs', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['lllcKpk', 'sssdkkk'], pal(false));
        art(c, 1, -2, ['.H.....', '.h.....', 'Hh.....', 'hlHcKpk', 'sHsdkkk'], pal(true)); // a lock of hair wound round the barrel
        steam(c, 4, -1, 3);
      },
      u: [0, 4, 0],
      s(c, used) {
        art(c, 1, 1, ['lc', 'sk'], pal(used));
        if (used) steam(c, 1, -1, 3);
      },
      sw: 4,
      su: [0, 4, 0],
    });
  }
  {
    const pal = {
      t: hex('#8a8684'),
      T: hex('#a4a09c'),
      p: hex('#a87f80'),
      P: hex('#d08a94'),
      q: hex('#e8a8b0'),
      b: BROWNP,
      B: L(BROWNP),
      e: D(BROWNP),
      r: mix(P.LEDR, 0.45),
      R: P.LEDR,
      k: hex('#3a2c26'),
    };
    add('heated-rollers-set', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.tTTTTt.', 'tptptptt', 'tptptptt', 'BbbbrbbB'.replace(/B$/, 'e')], pal);
        /* the lid open at the back, the rollers bare and hot, one lifted out */
        art(c, 1, -1, ['tTTTTTTt', 'tttttttt', 'q.q.q...', 'P.P.P.k.', 'BbbbRbbe'], pal);
        art(c, 10, 3, ['qP'], pal);
        dots(c, WARM, [2, -3, 5, -4, 7, -3]);
      },
      u: [0, 5, 3],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.tTt.', 'tptpt', 'tptpt', 'Bbbbe'], pal);
        art(c, 1, 0, ['....T', '....t', 'q.q.t', 'P.P.t', 'Bbbbe'], pal);
        dots(c, WARM, [2, -1, 4, -2]);
      },
      sw: 7,
      su: [0, 4, 0],
    });
  }
  {
    const W = WHITEP,
      pal = (on) => ({
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        g: on ? hex('#a9c4cc') : hex('#8f8c80'),
        G: on ? C.white : hex('#a5a294'),
        x: hex('#5a5852'),
        k: P.GREYP,
        n: on ? P.LEDR : hex('#77706a'),
      });
    const FOAM = hex('#dedcd0');
    add('foot-spa', {
      f(c, used) {
        art(c, 1, 1, ['.lllllxll.', 'lwgGggGgwd', 'wwwwkwnwwd', '.DDDDDDDD.'], pal(used));
        if (!used) return;
        dots(c, FOAM, [2, 1, 4, 1, 5, 1, 8, 1, 3, 0, 7, 0, 5, -1]); // froth, and bubbles spitting
        dots(c, hex('#a9c4cc'), [6, 1, 3, 1]);
      },
      u: [0, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['.lllllllxll.', 'lwgGgggGggwd', 'wwwwwwwwwwwd', '.DDDDDDDDDD.'], pal(used));
        if (!used) return;
        dots(c, FOAM, [2, 1, 4, 1, 6, 1, 7, 1, 10, 1, 3, 0, 9, 0, 6, -1]);
        dots(c, hex('#a9c4cc'), [5, 1, 8, 1]);
      },
      sw: 14,
      su: [0, 3, 0],
    });
  }

  /* ---------- lamps ---------- */
  {
    const O = hex('#c0652e'),
      pal = (on) => ({
        O: on ? hex('#e8923c') : O,
        L: on ? hex('#f6cc80') : hex('#e09a66'),
        l: on ? hex('#f0b058') : hex('#d07c44'),
        e: on ? hex('#c8682c') : hex('#8f4520'),
        u: on ? P.LIT : hex('#8f4520'),
        w: on ? hex('#e4dcc0') : WHITEP,
        d: D(WHITEP),
        y: P.LIT,
      });
    add('mushroom-lamp-orange', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.lOOO.', 'lLOOOe', 'lOOOOe', 'ueeeeu', '..ww..', '..wd..', '.wwwd.'], pal(false));
        art(c, 0, 1, ['..lOOO..', '.lLOOOe.', '.lOOOOe.', '.uuuuuu.', '..yww...', '...wd.y.', 'yywwwdyy'], pal(true)); // a warm pool of light below
      },
      u: [1, 0, 1],
    });
  }
  {
    const pal = (on) => ({
      f: hex('#b4b4ac'),
      F: hex('#8c8c88'),
      p: on ? hex('#c890e8') : hex('#c8c8c0'),
      g: on ? hex('#8ae0a0') : hex('#b4b4ac'),
      r: on ? hex('#f08a7a') : hex('#c8c8c0'),
      k: P.BLACKP,
      K: L(L(P.BLACKP)),
    });
    add('fibre-optic-lamp', {
      f(c, used) {
        art(c, 1, 1, ['.p.gr.', 'gfFfFp', 'rFfFfg', '.fFfF.', '.ffFf.', '..fF..', '..fF..', '.Kkkk.', 'Kkkkkk', 'kkkkkk'], pal(used));
      },
    });
  }
  {
    const BL = hex('#2a2630'),
      pal = (on) => ({
        k: BL,
        K: hex('#4c4858'),
        c: hex('#8a8478'), // a chipped ear
        e: on ? hex('#dcecA0'.toLowerCase()) : hex('#6a7a50'),
        f: on ? hex('#84b48c') : hex('#9aa09a'),
        F: on ? hex('#b4dcac') : hex('#b4b8b0'),
      });
    const GLOWG = hex('#84b48c');
    add('tv-lamp-ceramic-cat', {
      f(c, used) {
        art(c, 1, 1, ['..FFFFf', 'c.kFfff', 'kKkffff', 'ekeKkkk', 'kkkkkKk', 'kkkkkkk'], pal(used));
        if (used) dots(c, GLOWG, [4, -1, 6, -1, 9, 1, 9, 3]); // a dim green glow behind
      },
      u: [0, 2, 2],
      s(c, used) {
        art(c, 1, 1, ['...FFf', 'k.cfff', 'kKkfff', 'ekkkkk', 'kkkKkk', 'kkkkkk'], pal(used));
        if (used) dots(c, GLOWG, [5, -1, 8, 1, 8, 3]);
      },
      sw: 8,
      su: [0, 2, 2],
    });
  }
  {
    const pal = {
      g: C.glass,
      G: C.glassLight,
      d: D(C.glass),
      n: hex('#3a3a44'),
      k: P.BLACKP,
      K: L(L(P.BLACKP)),
      v: hex('#3a2850'),
      V: hex('#6a48a0'),
      p: hex('#d88ad0'),
      W: hex('#f0e0f8'),
    };
    add('plasma-ball', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.Ggg.', 'GGggg', 'ggngd', '.gnd.', '.kKk.', 'Kkkkk'], pal);
        art(c, 1, 1, ['.pVv.', 'VvpvW', 'vpWpp', '.VpV.', '.kKk.', 'Kkkkk'], pal); // filaments from the core to the glass
      },
    });
  }
};
