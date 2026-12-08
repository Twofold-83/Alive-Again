/* Ordinary: commodities, part c — bundles and hanging goods, building stock, then the grocer's shelf: tins, jars,
 * packets and open sacks. Soft and small things are pixel art in text, stacks are shapes. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots } = H;

  /** Pixel art in text for soft things: 'x' is the thing's own material, shaded by itself; the rest from pal. */
  function soft(c, x, y, lines, col, pal = {}, weave = 5) {
    const at = (i, j) => {
      const ch = (lines[j] || '')[i];
      return ch && ch !== '.' && ch !== ' ';
    };
    const mid = blend(col, D(col), 0.45);
    lines.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '.' || ch === ' ') continue;
        let k = pal[ch];
        if (ch === 'x') {
          if (!at(i - 1, j) || !at(i, j - 1)) k = L(col);
          else if (!at(i, j + 1)) k = D(col);
          else if (weave && ((Math.imul(i + 3, 73) ^ Math.imul(j + 7, 151)) >>> 1) % weave === 0) k = mid;
          else k = col;
        }
        if (k) c.set(x + i, y + j, k);
      }
    });
  }

  const TWINE = hex('#5e4a30'),
    TINL = hex('#b4b7ba'),
    RUSTY = hex('#8a5234');

  /* ---------- bundles and hanging goods ---------- */
  {
    const SH = hex('#a39c88'),
      pal = {
        t: hex('#6a6454'),
        f: D(SH),
        r: hex('#7a3a36'),
        R: hex('#99504a'),
        b: hex('#47566e'),
        B: hex('#62728a'),
        g: hex('#5d6b4c'),
        G: hex('#788862'),
        n: hex('#6b5440'),
        N: hex('#8a7058'),
        w: hex('#bcb6a2'),
        W: hex('#d0cab6'),
        s: hex('#8f8978'),
        S: hex('#5e3a38'),
        h: hex('#33261f'),
        H: hex('#574033'),
      };
    add('rags-bale-tied', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            [
              '......rrr...bb......',
              '....gGrRrnbbBbb.....',
              '...ggrrrnnNbbbwww...',
              '..xgggGgnnnnbwwWwx..',
              '.xxwwggnnNnnrrwwxxx.',
              'xxxwwWwwnnnrRrrhxxxx',
              'xfxxxwwwxxxxrrhhHxfx',
              '.xxxxxxxxxxxxxxxxxx.',
            ],
            SH,
            pal,
            0,
          );
        soft(
          c,
          1,
          1,
          [
            '....xx..xx....',
            '.....xttx.....',
            '....xxttxx....',
            '..xxxfxxfxxx..',
            '.xxxfxxxxfxxx.',
            '.xxfxxxxxxfxx.',
            'rrxxxxxxxxxxx.',
            'rRrxxxxxxxxxxs',
            '.rrxxxxxxxxxxS',
            '.xxxxxxxxxxxxs',
            '..xxxxxxxxxx.S',
          ],
          SH,
          pal,
          7,
        );
      },
      us: [22, 10],
      s(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            [
              '....rrr..bb...',
              '...gRrrnbBb...',
              '..gGgrnnNbww..',
              '.xgggnnnnwWwx.',
              'xxwwgnNnrrwxxx',
              'xfwWwnnrRrhxfx',
              'xxxxwxxxrhhHxx',
              '.xxxxxxxxxxxx.',
            ],
            SH,
            pal,
            0,
          );
        soft(
          c,
          1,
          1,
          [
            '...xx..xx...',
            '....xttx....',
            '...xxttxx...',
            '..xxfxxfxx..',
            '.xxfxxxxfxx.',
            '.xfxxxxxxfx.',
            '.xxxxxxxxxxb',
            'sxxxxxxxxxbB',
            'Sxxxxxxxxxxb',
            'sxxxxxxxxxx.',
            'S.xxxxxxxx..',
          ],
          SH,
          pal,
          7,
        );
      },
      sw: 14,
      sus: [16, 10],
    });
  }
  {
    const TA = hex('#cbbd88'),
      pal = { s: P.OAK, S: L(P.OAK), w: hex('#8f8468'), c: TA, C: D(TA), l: L(TA) };
    add('bundle-of-tallow-candles', {
      w: 9,
      f(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['Sssssss', 'w.w.w.w', 'w.w.w.w', 'l.l...l', 'c.c...c', 'c.c...c', 'c.c...c', 'c.c...c', 'c.C...C', 'C......']
            : ['Sssssss', 'w.w.w.w', 'w.w.w.w', 'l.l.l.l', 'c.c.c.c', 'c.c.c.c', 'c.c.c.c', 'c.c.c.c', 'c.C.c.C', 'C...C..'],
          pal,
        );
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['.S.', 'w.w', 'w.w', '..l', '..c', '..c', '..c', '..c', '..c', '..C']
            : ['.S.', 'w.w', 'w.w', 'l.l', 'c.c', 'c.c', 'c.c', 'c.c', 'C.c', '..C'],
          pal,
        );
      },
      sw: 5,
    });
  }
  {
    const ON = hex('#a06a38'),
      pal = { o: ON, O: hex('#c49258'), d: hex('#74482a'), t: hex('#b09a68'), e: hex('#8a7a50') };
    add('string-of-onions-plaited', {
      w: 7,
      f(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['..t..', '.t.t.', '..t..', 'Oot..', 'ootee', 'odt..', '..t..', '.et..', '..tOo', '..too', '..tod', '..e..']
            : ['..t..', '.t.t.', '..t..', 'Oot..', 'ootOo', 'odtoo', '..tod', 'Oot..', 'ootOo', 'odtoo', '..tod', '..e..'],
          pal,
        );
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['.t.', 't.t', '.t.', 'Oo.', 'oot', 'odt', '.te', '.t.', 'et.', '.tO', '.oo', '.od']
            : ['.t.', 't.t', '.t.', 'Oo.', 'oot', 'odO', '.to', 'Ood', 'oot', 'odO', '.oo', '.od'],
          pal,
        );
      },
      sw: 5,
    });
  }
  {
    const pal = { f: hex('#b3ae9c'), F: hex('#cdc8b4'), d: hex('#8a8676'), k: TWINE, i: hex('#ddd6c0'), I: hex('#c4b49a') };
    add('stockfish-bundle', {
      w: 13,
      h: 14,
      f(c, used) {
        /* stiff split cod hung by the tails: each a board widening from the tied tail down to the shoulders */
        const fish = (x0, x1, y1) => {
          for (let y = 4; y <= y1; y++) {
            const t = (y - 4) / (y1 - 4),
              cx = Math.round(x0 + (x1 - x0) * t),
              w = t < 0.2 ? 1 : y === y1 ? 2 : 3;
            if (w === 1) c.set(cx, y, pal.f);
            else if (w === 2) (c.set(cx - 1, y, pal.f), c.set(cx, y, pal.d));
            else (c.set(cx - 1, y, pal.F), c.set(cx, y, t > 0.4 && t < 0.9 ? pal.i : pal.f), c.set(cx + 1, y, pal.d));
          }
          c.set(x0 - 1, 1, pal.f); // the forked tail above the twine
          c.set(x0 + 1, 1, pal.f);
          c.set(x0, 2, pal.f);
        };
        fish(4, 2, 11);
        if (!used) fish(8, 10, 11);
        fish(6, 6, 12);
        c.row(3, 4, used ? 6 : 8, pal.k);
        if (used) art(c, 9, 11, ['.FiIiiF.', 'ffFIiFdd'], pal); // the one taken down, split and laid flat
      },
      us: [19, 14],
      s(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['.f.', '.k.', '.f.', '.f.', 'fd.', 'f..', 'f..', 'f..', 'f..', 'f..']
            : ['.f.', '.k.', '.f.', '.f.', 'fdF', 'f.F', 'f.F', 'f.F', 'f.F', 'f.d'],
          pal,
        );
      },
      sw: 5,
      sh: 12,
    });
  }
  {
    const RUSH = hex('#a89460'),
      pal = {
        r: hex('#8a3a30'),
        R: hex('#a85448'),
        b: hex('#3f5270'),
        B: hex('#5c7090'),
        g: hex('#8a8474'),
        G: hex('#a8a292'),
        w: RUSH,
        l: L(RUSH),
        W: D(RUSH),
      };
    add('skeins-of-wool-basket', {
      f(c, used) {
        if (used) return art(c, -1, 1, ['....RbBg.', '.rR.bBbGg', 'r.rllllll', 'r.RwWwWwW', '.rr.WwWw.'], pal);
        art(c, 1, 1, ['.rRbBg.', 'rRrBbGg', 'lllllll', 'WwWwWwW', '.wWwWw.'], pal);
      },
      u: [2, 0, 0],
    });
  }

  /* ---------- building stock ---------- */
  {
    const SL = hex('#5f6b7c'),
      tones = [L(SL), D(SL), L(L(SL)), D(SL), SL, D(D(SL)), L(SL)];
    add('roof-slates-stacked', {
      f(c, used) {
        c.line(2, 1, 1, 6, P.PINE);
        c.line(10, 2, 9, 6, P.PINE);
        for (let i = 0; i < 7; i++) {
          if (used && i > 1 && i < 5) {
            c.line(i + 3, 4, i + 2, 6, mix(SL, 0.4)); // the gap they were pulled from
            continue;
          }
          c.line(i + 3, i % 3 === 1 ? 2 : 1, i + 2, 6, tones[i]);
        }
        c.rect(2, 6, 9, 6, P.OAK); // the bearer under them
        if (!used) return;
        art(c, 11, 4, ['..l.', 's..S', 'lsS.s'], { s: SL, l: L(SL), S: D(SL) });
      },
      us: [17, 8],
      s(c, used) {
        c.rect(1, 1, 6, 6, SL);
        c.row(1, 1, 5, L(SL));
        c.col(1, 1, 6, L(SL));
        c.clear(6, 1); // a chipped corner
        c.set(3, 2, K); // the nail hole
        c.line(5, 2, 4, 5, D(SL)); // a crack
        c.rect(1, 6, 6, 6, P.OAK);
        if (used) art(c, 7, 4, ['.l..', 's..S', 'lsS.'], { s: SL, l: L(SL), S: D(SL) });
      },
      sw: 8,
      su: [0, 0, 4],
    });
  }
  {
    const PL = hex('#c4a470'),
      GAP = mix(PL, 0.3),
      STK = hex('#8a6a40'),
      SAP = hex('#a8763a');
    const plank = (c, x0, x1, y) => {
      c.rect(x0, y, x1, y + 1, PL);
      c.row(y, x0, x1, L(PL));
      c.set(x1, y + 1, D(PL));
    };
    add('planks-sawn-stacked', {
      f(c, used) {
        for (const y of [3, 6]) {
          c.row(y, 2, 29, GAP);
          for (const x of [4, 15, 26]) c.rect(x, y, x + 1, y, STK);
        }
        if (!used) plank(c, 1, 29, 1);
        plank(c, 2, 30, 4);
        plank(c, 1, 30, 7);
        dots(c, SAP, [9, 5, 21, 8, 22, 8, 6, 8]);
        dots(c, D(PL), [13, 5, 14, 5, 25, 5, 11, 8]);
        if (!used) return dots(c, SAP, [7, 2, 18, 2, 19, 2]);
        /* one plank askew on top, one slid off with its end on the ground */
        for (let x = 3; x <= 27; x++) {
          const y = Math.round(2 - (x - 3) * 0.14);
          c.set(x, y, PL);
          c.set(x, y - 1, L(PL));
        }
        for (let x = 17; x <= 33; x++) {
          const y = Math.round(1 + (x - 17) * 0.42);
          c.set(x, y, L(PL));
          c.set(x, y + 1, PL);
        }
        dots(c, SAP, [22, 4, 12, 1]);
      },
      u: [0, 3, 3],
      s(c, used) {
        const ends = (x0, y) => {
          for (const x of [x0, x0 + 5]) {
            c.rect(x, y, x + 4, y + 1, PL);
            c.row(y, x, x + 4, L(PL));
            c.set(x + 4, y + 1, D(PL));
            c.set(x + 2, y + 1, SAP);
          }
        };
        c.row(3, 1, 10, STK);
        c.row(6, 1, 10, STK);
        c.set(1, 3, L(STK));
        c.set(1, 6, L(STK));
        ends(1, 4);
        ends(1, 7);
        if (!used) return ends(1, 1);
        /* the top planks shoved over, one tipping off the edge */
        c.rect(3, 1, 7, 2, PL);
        c.row(1, 3, 7, L(PL));
        c.set(5, 2, SAP);
        c.poly(
          [
            [8, 0],
            [12, 2],
            [12, 3],
            [8, 2],
          ],
          PL,
        );
        c.line(8, 0, 12, 2, L(PL));
      },
      sw: 12,
      su: [0, 1, 3],
    });
  }

  /* ---------- tins and jars ---------- */
  {
    const T = P.TIN,
      pal = { l: TINL, t: T, d: D(T), r: RUSTY, b: hex('#8a4a30'), B: hex('#a8623a'), x: hex('#3a2a26') };
    add('tins-stacked-pyramid', {
      h: 8,
      f(c, used) {
        if (used) return art(c, 1, 1, ['.............', '.............', '...lt........', '...rd.....B..', 'ltltlt.lt.lxb.', 'tdtdrd.td.tbBb'], pal);
        art(c, 1, 1, ['...lt...', '...td...', '..ltlt..', '..tdrd..', '.ltltlt.', '.tdtdtr.'], pal);
      },
      us: [16, 8],
    });
  }
  {
    const pal = {
      L: TINL,
      t: P.TIN,
      k: hex('#6a5a34'),
      y: hex('#8f7a44'),
      r: hex('#7d4a44'),
      b: hex('#4c5c6c'),
      s: hex('#aab4b8'),
      o: hex('#9a8438'),
    };
    add('sardine-tins-stack', {
      w: 11,
      h: 8,
      // three flat tins, lid edge and label by turns, the key soldered on the top one
      f(c, used) {
        if (used) return art(c, 1, 0, ['......LL.', 'sosos.LkL', 'tyyyyyLL.', '.LLLLLLL.', '.trrrrrt.', 'LLLLLLL..', 'tbbbbbt..'], pal); // the lid wound back on its key
        art(c, 1, 1, ['LLLLLLLk.', 'tyyyyyt..', '.LLLLLLL.', '.trrrrrt.', 'LLLLLLL..', 'tbbbbbt..'], pal);
      },
      u: [0, 1, 0],
      s(c, used) {
        if (used) return art(c, 1, 0, ['.LL.', 'sLkL', 'tyLL', 'LLL.', 'trt.', 'LLL.', 'tbt.'], pal);
        art(c, 1, 1, ['LLLk', 'tyt.', 'LLL.', 'trt.', 'LLL.', 'tbt.'], pal);
      },
      sw: 6,
      su: [0, 1, 0],
    });
  }
  {
    const pal = {
      M: hex('#a08848'),
      m: hex('#806a34'),
      D: hex('#5e4c26'),
      g: hex('#9a9a6c'),
      G: hex('#b8b890'),
      e: hex('#ddd6bc'),
      E: hex('#c2ba9c'),
      d: hex('#5a5a40'),
      f: P.CHROME,
    };
    add('pickled-eggs-jar', {
      w: 7,
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            -3,
            [
              '....f....',
              '..eEf....',
              '..EE.....',
              '..g......',
              'GdddG....',
              'GgggG....',
              'GeEgg....',
              'GEggg....',
              'GgeEg....',
              'GeEge....',
              'Ggggg.MmD',
            ],
            pal,
          );
        art(c, 1, 1, ['MmmmD', 'GgggG', 'GeEgg', 'GEgeE', 'GgeEg', 'GeEge', 'Ggggg'], pal);
      },
      u: [0, 4, 4],
    });
  }
  {
    const pal = {
      R: hex('#a84a40'),
      r: hex('#8a3830'),
      D: hex('#682a26'),
      G: hex('#b4c4c0'),
      g: hex('#8fa2a0'),
      h: hex('#6a4630'),
      H: hex('#d8ccaa'),
      b: hex('#a8883c'),
      B: hex('#c4a454'),
    };
    add('sweet-jar-humbugs', {
      w: 7,
      f(c, used) {
        if (used)
          return art(c, 1, 1, ['.Gggg.......', 'GhHhHg......', 'GHhHhHg.....', '.ghHhHh.H...', '..gggg..h.H.', '.......BHhHb', 'Rrr.....bbb.'], pal);
        art(c, 1, 1, ['RrrrD', 'GgggG', 'GhHhg', 'GHhHg', 'GhHhg', 'GHhHg', 'GhHhg'], pal);
      },
      us: [14, 9],
    });
  }
  {
    const pal = {
      a: hex('#c8882a'),
      A: hex('#e0a848'),
      c: hex('#a04a40'),
      w: hex('#d8d2c2'),
      t: P.PINE,
      T: L(P.PINE),
      d: D(P.PINE),
      s: hex('#8a6a40'),
      D: hex('#c4a470'),
      k: hex('#3a2c1c'),
    };
    add('honey-jars-tray', {
      f(c, used) {
        if (used) return art(c, 1, -2, ['......s...', '.....s....', '....DD....', '.cw.A..cw.', '.Aa.Aa.Aa.', 'tAadAadAat', 'TTTTTTTTTd'], pal);
        art(c, 1, 1, ['.cw.wc.cw.', '.Aa.Aa.Aa.', 'tAadAadkat', 'TTTTTTTTTd'], pal);
      },
      u: [0, 3, 0],
      s(c, used) {
        if (used) return art(c, 1, -2, ['...s..', '..s...', '.DD...', '.A.wc.', '.AaAa.', 'tAaAat', 'TTTTTd'], pal);
        art(c, 1, 1, ['.cwwc.', '.AaAa.', 'tAaAat', 'TTTTTd'], pal);
      },
      sw: 8,
      su: [0, 3, 0],
    });
  }
  {
    const TR = hex('#6e3a3a'),
      pal = {
        g: hex('#a08848'),
        G: hex('#bca460'),
        r: TR,
        R: D(TR),
        s: hex('#9aa8a8'),
        h: hex('#c8bea3'),
        l: hex('#5d6b4c'),
        t: hex('#3f4a3a'),
        b: hex('#b08a50'),
        B: hex('#6a4630'),
        w: hex('#d8d2c2'),
        k: hex('#3a2424'),
      };
    add('biscuit-tin-assorted', {
      f(c, used) {
        if (used) return art(c, 1, 0, ['.bwB........', 'wbwBwkwg....', 'rsshssrGsg..', 'rlthhlr.gls.', 'rRRRRRR..ghg'], pal);
        art(c, 1, 1, ['Gggggggg'.slice(0, 7), 'rsshssr', 'rlthhlr', 'rRRRRRR'], pal);
      },
      u: [0, 1, 5],
    });
  }
  {
    const pal = {
      p: hex('#c4b898'),
      P: hex('#ada182'),
      R: hex('#8a3a30'),
      g: hex('#a08848'),
      f: hex('#8f8468'),
      k: hex('#2a2420'),
      K: hex('#4a3c30'),
    };
    add('tea-packets-stack', {
      h: 8,
      f(c, used) {
        if (used) return art(c, 1, 1, ['.pRp......', '.pgp......', 'pRpPRk....', 'pgpPgkk...', 'PRPpRp.kK.', 'PgPpgpkkkk'], pal);
        art(c, 1, 1, ['.pRp..', '.pgp..', 'pRpPRP', 'pgpPgP', 'PRPpRp', 'PgPpgp'], pal);
      },
      u: [0, 0, 4],
      s(c, used) {
        if (used) return art(c, 1, 1, ['.pf....', '.pp....', 'pfPk...', 'ppPkk..', 'Pfpf.K.', 'PPppkkk'], pal);
        art(c, 1, 1, ['.pf.', '.pp.', 'pfPf', 'ppPP', 'Pfpf', 'PPpp'], pal);
      },
      sw: 6,
      su: [0, 0, 3],
    });
  }
  {
    const pal = { w: hex('#dcd8c8'), W: hex('#bcb8a6'), b: hex('#3f5574'), B: hex('#58708f'), d: hex('#2e405a'), k: C.iron };
    add('sugar-loaf-blue-paper', {
      w: 7,
      f(c, used) {
        if (used)
          return art(c, 1, 1, ['..........', '.w.W......', '.wwW......', '.wwW......', '.Bbd......', 'BbBbd.....', 'BBbbd.w.k.', 'Bbbdd.wW.k'], pal);
        art(c, 1, 1, ['..w..', '.wwW.', '.wwW.', '.wwW.', '.Bbd.', 'BbBbd', 'BBbbd', 'Bbbdd'], pal);
      },
      u: [0, 0, 5],
    });
  }
  {
    const pal = {
      s: hex('#c8aaa0'),
      S: hex('#dcc4b8'),
      d: hex('#a08880'),
      h: hex('#b08a84'),
      H: hex('#8e6a66'),
      k: hex('#4a3a38'),
      w: hex('#eee4d8'),
    };
    add('salt-lick-block', {
      f(c, used) {
        art(c, 1, 1, used ? ['.SSSSs', '..wHhs', '...Hks', 'shhhsd'] : ['..SSSs', '.ShhSs', 'ShHhks', 'shhssd'], pal);
      },
      s(c, used) {
        art(c, 1, 1, used ? ['SSSs', 'ShHs', 'sHws', 'ssdd'] : ['SSSs', 'Ssss', 'ssks', 'ssdd'], pal);
      },
      sw: 6,
    });
  }
  {
    const pal = {
      r: hex('#5e2620'),
      f: hex('#8a3a2e'),
      F: hex('#a34c3c'),
      D: hex('#44201c'),
      m: hex('#8a9484'),
      M: hex('#6e786a'),
      p: hex('#d8c890'),
      P: hex('#b8a870'),
    };
    add('cheese-wheels-stacked', {
      w: 13,
      h: 11,
      f(c, used) {
        art(
          c,
          1,
          1,
          ['....rrr....', '...rFffr...', '...rfffr...', '...rfffr...', '.rrrrrrrrr.', 'rFffr.rFffr', 'rfffr.rfffr', 'rfmfr.rfmMr', '.rmr...rrr.'],
          pal,
        );
        if (!used) return;
        c.clearRect(4, 1, 9, 3);
        art(c, 1, 1, ['....rr.....', '...rFp.....', '...rfPpp...'], pal); // a wedge cut from the top wheel
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          ['.FrD.', '.FrD.', '.FrD.', '.FrD.', 'FrrD.', 'FrDD.', 'FrD..', 'FmD..', 'mrD..'].map((r) => r.slice(0, 4)),
          pal,
        );
        if (!used) return;
        c.clearRect(3, 1, 4, 2);
        art(c, 3, 2, ['p', 'P'], pal);
        c.set(3, 3, pal.P);
      },
      sw: 6,
    });
  }
  {
    const pal = {
      T: hex('#b4b09a'),
      t: hex('#9c9882'),
      d: hex('#7c7866'),
      B: hex('#6a4a34'),
      b: hex('#7e5c42'),
      l: hex('#c0bca8'),
      k: hex('#2e2018'),
      K: hex('#4a3626'),
      s: P.CHROME,
    };
    add('coffee-tin-catering', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            -1,
            ['....s....', '...s.....', '.kKs.....', 'Tkktd....', 'Ttttd....', 'bbBBB....', 'bbBBB....', 'Ttdtd....', 'Ttttd.lll'],
            pal,
          );
        art(c, 1, 1, ['.lll.', 'Ttttd', 'Ttttd', 'bbBBB', 'bbBBB', 'Ttdtd', 'Ttttd'], pal);
      },
      u: [0, 2, 4],
    });
  }
  {
    const pal = {
      T: hex('#b8b29c'),
      t: hex('#a39d88'),
      d: hex('#827c6a'),
      l: hex('#aaa490'),
      r: RUSTY,
      b: hex('#4a6080'),
      w: hex('#d8d2c2'),
      k: hex('#2a2630'),
      p: hex('#e0dccc'),
      P: hex('#c4c0ae'),
      s: P.CHROME,
    };
    add('powdered-milk-tin', {
      w: 7,
      f(c, used) {
        if (used) return art(c, 1, -1, ['..s......', '..s......', '.pPp.....', 'Tpptd....', 'bbbbb....', 'bwkwb....', 'bbbbb....', 'Trttd.lrl'], pal);
        art(c, 1, 1, ['lrllr', 'Ttttd', 'bbbbb', 'bwkwb', 'bbbbb', 'Trttd'], pal);
      },
      u: [0, 2, 4],
    });
  }
  {
    const RD = hex('#8a3f38'),
      pal = {
        f: hex('#a9b4b6'),
        W: hex('#d4dcdc'),
        l: hex('#9da0a4'),
        t: P.TIN,
        R: RD,
        r: L(RD),
        g: blend(RD, C.white, 0.45),
        c: C.woodPale,
        C: L(C.woodPale),
        d: D(C.woodPale),
      };
    add('tins-shrink-wrapped-tray', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['fWlll.f........', 'fRgRr..........', 'fRrRr....f.....', 'CCCCCCCCCC..lRl', 'cccccccccd..tRt'], pal);
        art(c, 1, 1, ['fWllllWllf', 'fRgRrRrgrf', 'fRrRrRrRrf', 'CCCCCCCCCC', 'cccccccccd'], pal);
      },
      u: [0, 0, 5],
      s(c, used) {
        art(c, 1, 1, used ? ['Wl...f', 'Rg....', 'Rr....', 'CCCCCC', 'cccccd'] : ['Wllllf', 'RgRrRr', 'RrRrRr', 'CCCCCC', 'cccccd'], pal);
      },
      sw: 8,
    });
  }
  {
    const pal = {
      c: hex('#a04a40'),
      w: hex('#d8d2c2'),
      b: hex('#4c6080'),
      s: hex('#8a7a50'),
      j: hex('#5e1e28'),
      J: hex('#82323a'),
      p: hex('#40264a'),
      P: hex('#5e3c6a'),
      L: hex('#c8bea3'),
      g: hex('#a8b8b4'),
      y: hex('#c8a030'),
      k: K,
      S: P.CHROME,
    };
    add('jam-jars-gingham', {
      w: 13,
      f(c, used) {
        if (used)
          return art(c, 1, -1, ['........S..', '...ky..S...', 'cwc.gPS.cwc', 'wsw.pPp.wsw', 'jJj.pPp.jJj', 'jLj.pLp.jLj', 'jjj.ppp.jjj'], pal);
        art(c, 1, 1, ['cwc.wbw.cwc', 'wsw.bsb.wsw', 'jJj.pPp.jJj', 'jLj.pLp.jLj', 'jjj.ppp.jjj'], pal);
      },
      u: [0, 2, 0],
      s(c, used) {
        if (used) return art(c, 1, -1, ['...S', 'y.S.', 'gJS.', 'jJj.', 'jJj.', 'jLj.', 'jjj.'], pal);
        art(c, 1, 1, ['cwc', 'wsw', 'jJj', 'jLj', 'jjj'], pal);
      },
      sw: 5,
      su: [0, 2, 1],
    });
  }
  {
    const pal = {
      h: hex('#7d6a4c'),
      l: hex('#9a8662'),
      L: hex('#b09a72'),
      d: hex('#5c4c36'),
      o: hex('#b0802c'),
      O: hex('#c89a44'),
      r: hex('#8a3a24'),
      R: hex('#a85034'),
      y: hex('#c0a03c'),
      Y: hex('#d8bc5c'),
      k: hex('#2c2620'),
      K: hex('#4a423a'),
      s: P.TIN,
      S: TINL,
    };
    const sack = ['lhhdlhdlhhdlhd', 'lhhdlhdlhhdlhd', 'lhdhlhdlhhdlhd', 'lhhdlddlhhdldd'];
    add('spice-sacks-open', {
      f(c, used) {
        art(c, 1, 1, ['..O......Y....', '.oOo.R..yYy.K.', 'oooorRryyyykKk', 'LLLdLLdLLLdLLd', ...sack], pal);
        if (!used) return;
        art(c, 9, -1, ['..S', '.s.', 'sS.'], pal); // the scoop left standing in the yellow
        art(c, 15, 7, ['.y..', 'yYyy'], pal);
      },
      u: [0, 2, 4],
      s(c, used) {
        art(c, 1, 1, ['..O....', '.oOo.R.', 'oooorRr', 'LLLdLLd', ...sack.map((r) => r.slice(0, 7))], pal);
        if (!used) return;
        art(c, 2, -1, ['..S', '.s.', 'sS.'], pal);
        art(c, 8, 7, ['.o.', 'oOo'], pal);
      },
      sw: 9,
      su: [0, 2, 3],
    });
  }
  {
    const pal = { f: hex('#9fb0b8'), b: hex('#3f5f8a'), W: hex('#d0dcde'), w: hex('#b4c6cc'), D: hex('#8ea4ae'), l: hex('#6f8fb0') };
    add('bottled-water-shrink-pack', {
      w: 13,
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            ['.fbffbf...........', 'ffWffWf...........', 'fWwDWwDf..........', 'fllllll...........', 'fWwDWwD..f..bWwWwW', 'fWwDWwDf.ff.bwlllw'],
            pal,
          );
        art(c, 1, 1, ['.fbffbffbf.', 'ffWffWffWff', 'fWwDWwDWwDf', 'flllllllllf', 'fWwDWwDWwDf', 'fWwDWwDWwDf'], pal);
      },
      u: [0, 0, 7],
      s(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['ffbf...', 'ffWf...', 'fWwDf..', 'flll...', 'fWwD..f', 'fWwDf.f']
            : ['ffbffbf', 'ffWffWf', 'fWwDWwD', 'fllllll', 'fWwDWwD', 'fWwDWwD'],
          pal,
        );
      },
      sw: 9,
    });
  }
};
