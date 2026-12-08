/* Ordinary: accessories, part b — the rest of the eyeglasses, things worn round the neck, and gloves. Pixel art
 * in text (H.art); only the fan and the shawl, which are plain geometry, are worked out pixel by pixel in code. */
module.exports = (kit, add, H) => {
  const { C, hex } = kit;
  const { P, D, L, art } = H;
  /** One picture: the rows of text at 1, 1 (the free pixel round it is the outline's). */
  const pic = (c, lines, pal) => art(c, 1, 1, lines, pal);
  const LENS = hex('#9ebcc2'),
    SOUND = hex('#b8b4a8'), // a line of sound
    INK = hex('#34323c'); // black cloth and leather, lifted enough to read against the outline

  /* ---------- eyeglasses ---------- */
  {
    const pal = { w: hex('#9a9ca2'), D: hex('#1f2a2a') };
    add('spectacles-wire-round', {
      w: 10,
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['.w...w..', 'wDwwwDw.', '.w...w..', 'w......w'], pal);
        pic(c, ['.w...w.w', 'wDwwwDw.', '.w...w..'], pal);
      },
      us: [10, 6],
      s(c, used) {
        if (used) return pic(c, ['wwwwwww.', 'D.....ww', 'w......w'], pal);
        pic(c, ['.w.w', 'wDw.', '.w..'], pal);
      },
      sw: 6,
      sus: [10, 5],
    });
  }
  {
    const B = hex('#9db4c4');
    const pal = { b: B, L: LENS, r: C.white, c: hex('#b8b08a') };
    add('cat-eye-glasses-chain', {
      w: 9,
      h: 7,
      f(c, used) {
        if (used) return pic(c, ['...c...', '..c.c..', '.c...c.', 'c.....c', 'r.....r', 'bbb.bbb', 'bLbbbLb', '.bb.bb.'], pal);
        pic(c, ['r.....r', 'bbb.bbb', 'bLbbbLb', '.bb.bbc', '.c.c.c.'], pal);
      },
      us: [9, 10],
      s(c, used) {
        if (used) return pic(c, ['.c..', '.c..', '..c.', '..c.', 'r..c', 'bbbb', 'Lb..', 'bb..'], pal);
        pic(c, ['r...', 'bb..', 'Lb.c', 'bb.c', '..c.'], pal);
      },
      sw: 6,
      sus: [6, 10],
    });
  }
  {
    const pal = { k: INK, h: hex('#4e4c58'), s: hex('#3e3c46') },
      worn = { k: hex('#a08a6c'), h: hex('#b8a484'), s: hex('#3e3c46') };
    add('eye-patch-leather', {
      w: 7,
      h: 7,
      f(c, used) {
        pic(c, ['.sss.', 's...s', 'hkkkk', '.kkk.', '..k..'], used ? worn : pal);
      },
      s(c, used) {
        pic(c, ['s.', 's.', '.k', '.k', 'k.'], used ? worn : pal);
      },
      sw: 4,
    });
  }
  {
    const pal = { m: P.LEATHER, b: C.brass, L: C.glass, s: C.iron, f: hex('#c2c6c2'), u: C.earth };
    add('motoring-goggles-leather', {
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['.bb.bu.', 'sffmfus', '.ub.bb.'], pal);
        pic(c, ['.bb.bb.', 'sLLmLLs', '.bb.bb.'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['.bb..', 'bfuss', '.ub..'], pal);
        pic(c, ['.bb..', 'bLLss', '.bb..'], pal);
      },
      sw: 7,
    });
  }

  /* ---------- carried and draped ---------- */
  {
    const pal = { k: INK, h: hex('#55535f'), d: hex('#1e1c24'), g: C.brass, a: SOUND };
    add('hearing-trumpet', {
      f(c, used) {
        if (used) return pic(c, ['.....hk.a', '....hkk..', '..hkkkk.a', '.kk..kk..', 'g........'], pal);
        pic(c, ['....hkk', 'ghkkdkk', '....kkk'], pal);
      },
      us: [11, 7],
      s(c, used) {
        if (used) return pic(c, ['hkk.a', 'kdk..', 'kkk.a'], pal);
        pic(c, ['hkk', 'kdk', 'kkk'], pal);
      },
      sw: 5,
      sus: [7, 5],
    });
  }
  {
    const E = hex('#3a3038'),
      E2 = hex('#54464e'),
      LACE = hex('#5e5c68'),
      LACE2 = hex('#7c7a86');
    const pal = { e: E, E: E2, l: LACE, L: LACE2, g: C.gold, t: hex('#4a4650') };
    add('folding-fan-lace', {
      h: 5,
      f(c, used) {
        if (!used) return pic(c, ['.EeeeeeL', 'geeeeeel', 't.......'], pal);
        /* spread: sticks fanning from the rivet at the bottom, a band of lace round the rim, a tear in it */
        const cx = 7,
          cy = 7;
        for (let y = 1; y <= cy; y++)
          for (let x = 1; x <= 13; x++) {
            const dx = x - cx,
              dy = cy - y,
              r = Math.hypot(dx, dy),
              a = Math.atan2(dy, dx);
            if (r > 6.4 || (dy === 0 && Math.abs(dx) > 1)) continue;
            if (r > 3.3) {
              if (a > 1.02 && a < 1.3 && r > 4.3) continue; // the tear
              c.set(x, y, (x + y) % 2 ? LACE : LACE2);
            } else c.set(x, y, Math.floor((a / Math.PI) * 9) % 2 ? E : E2);
          }
        c.set(cx, cy, C.gold);
        c.set(cx, cy + 1, pal.t);
      },
      us: [15, 10],
      s(c, used) {
        if (used) return pic(c, ['L.', 'lL', 'L.', 'l.', 'E.', 'e.', 'g.', 't.'], pal);
        pic(c, ['eL', 'Ee', 'g.'], pal);
      },
      sw: 4,
      sus: [4, 10],
    });
  }
  {
    const V = hex('#d6d0bc');
    const pal = { v: V, V: hex('#b8b29e'), l: hex('#e2ddcc'), s: P.TIN, y: hex('#c2b070') };
    add('wedding-veil-comb', {
      f(c, used) {
        if (used)
          return pic(
            c,
            [
              '.s.s.s.....',
              '.ssssss....',
              '..vvvv.....',
              '.lvVvVv....',
              '.lvVvVvv...',
              '.lvvVvvVv..',
              '..lvVvvVvv.',
              '..lvvVvvVvv',
              '...lvVvvVvV',
              '...lvvVvyVv',
              '....lvVvyyv',
              '.....vv.vy.',
            ],
            pal,
          );
        pic(
          c,
          [
            '.s.s.s..',
            '.ssssss.',
            '..vvvv..',
            '.lvVvVv.',
            '.lvVvVv.',
            'lvvVvvVv',
            'lvVvvVvv',
            'lvVvvVvv',
            'lvVvVvvV',
            'lvvVvVvV',
            'vyyVvvVv',
            '.yv.vv.v',
          ],
          pal,
        );
      },
      us: [13, 14],
      s(c, used) {
        if (used)
          return pic(
            c,
            ['.s.s...', '.sss...', '..vv...', '.lVv...', '.lvVv..', '.lvVvv.', '..lVvv.', '..lvVvv', '...lVvV', '...lvyV', '....lyv', '....v.y'],
            pal,
          );
        pic(c, ['.s.s', '.sss', '.vv.', '.lVv', '.lVv', 'lvVv', 'lVvv', 'lVvv', 'lVvV', 'lvVv', 'vyVv', 'y.v.'], pal);
      },
      sw: 6,
      sus: [9, 14],
    });
  }
  {
    const YARN = hex('#3a3038'),
      YARN2 = hex('#56403a'),
      FRINGE = hex('#6a5244'),
      DARN = hex('#8a8890');
    /** The shawl as a triangle hanging point down from x0, y0: w wide at the top, lacy (holes) or folded (close). */
    const shawl = (c, x0, y0, w, rows, lacy) => {
      const deep = (i) => Math.min(rows - 1, Math.floor((Math.min(i, w - 1 - i) * rows * 2) / w));
      for (let i = 0; i < w; i++) {
        const d = deep(i);
        for (let j = 0; j <= d; j++) {
          if (lacy && j % 2 === 1 && i % 2 === 0 && j < d) continue; // a hole in the lace
          c.set(x0 + i, y0 + j, (i + j) % 2 ? YARN2 : YARN);
        }
        if (i % 2 === 0 || !lacy) c.set(x0 + i, y0 + d + 1, FRINGE);
        if (lacy && i % 2 === 0) c.set(x0 + i, y0 + d + 2, D(FRINGE));
      }
    };
    const pal = { k: YARN, K: YARN2, f: FRINGE, F: D(FRINGE), g: DARN };
    add('crochet-shawl-black', {
      f(c, used) {
        if (used) {
          shawl(c, 1, 1, 14, 7, true);
          c.set(9, 2, DARN);
          return;
        }
        shawl(c, 1, 1, 12, 5, false);
        c.set(7, 2, DARN);
      },
      us: [16, 11],
      s(c, used) {
        if (used) return pic(c, ['kKkKkK', 'K.k.K.', 'kKkgkK', '.k.K.k', 'kKkKkK', 'K.k.K.', 'kKkKkK', 'f.f.f.', 'F.F.F.'], pal);
        pic(c, ['kKkK', 'KkKk', 'kKgK', 'KkKk', 'ffff', 'f.f.'], pal);
      },
      sw: 6,
      sus: [8, 11],
    });
  }
  {
    const PU = hex('#7a5a80');
    const pal = { p: PU, P: L(PU), d: D(PU), s: P.WOOL };
    add('feather-boa', {
      h: 6,
      f(c, used) {
        if (used)
          return pic(
            c,
            [
              '...pPppPp.....',
              '..pp....pPp...',
              '.pP.......pp..',
              '.pp.......Pp..',
              '..pPp...ppp...',
              'p..pppPpp.....',
              '.pp...........',
              '.........p....',
              '....p.........',
            ],
            pal,
          );
        pic(c, ['.pPp.......pp.', 'pPpppp...pPpPp', 'p..ppPpspPp..p', '.....pppp.....'], pal);
      },
      us: [16, 11],
      s(c, used) {
        if (used) return pic(c, ['.pPp...', 'pPdPp..', 'ppPpp..', '.ppp...', '.....p.', '.p.....', '....p..'], pal);
        pic(c, ['.pPp.', 'pPdPp', 'ppPpp', '.ppp.'], pal);
      },
      sw: 7,
      sus: [9, 9],
    });
  }

  /* ---------- round the neck ---------- */
  {
    const W = hex('#7a3040');
    const pal = { w: W, W: L(W), g: hex('#b09448'), o: hex('#ddd8c8'), s: C.steel };
    add('cravat-paisley', {
      f(c, used) {
        if (used) return pic(c, ['wg...gw.....', '.wWgww.wg...', '.......ww.os'], pal);
        pic(c, ['wWww', '.wo.', '.gww', 'wWgw', 'wgww', 'ww.w'], pal);
      },
      us: [14, 5],
      s(c, used) {
        if (used) return pic(c, ['wg..', '.Ww.', '..wo'], pal);
        pic(c, ['ww', 'Wo', 'w.', 'wg', 'w.', 'g.'], pal);
      },
      sw: 4,
      sus: [6, 5],
    });
  }
  {
    const pal = { w: hex('#d4d0c2'), y: hex('#c2b890'), g: C.brass };
    add('clerical-collar', {
      h: 6,
      f(c, used) {
        if (used) return pic(c, ['w.....w..', 'w.....w..', 'yw...wy.g', '.ywwwy...'], pal);
        pic(c, ['.ygy.', 'w...w', 'wwwww', 'ywwwy'], pal);
      },
      us: [11, 6],
      s(c, used) {
        if (used) return pic(c, ['wwwww.g', 'ywwwy..'], pal);
        pic(c, ['wwwww', 'ywwwy'], pal);
      },
      sh: 4,
      sus: [9, 4],
    });
  }
  {
    const pal = { k: INK, h: hex('#55525e'), P: hex('#c49a94'), c: hex('#ddd0c0'), L: LENS, b: P.LEATHER };
    add('velvet-choker-cameo', {
      h: 6,
      f(c, used) {
        pic(c, ['.khk.', 'k...k', used ? 'kkLkk' : 'kkckk', used ? '.kbk.' : '.kPk.'], pal);
      },
      s(c, used) {
        pic(c, used ? ['Lhkkk', 'b....'] : ['chkkk', 'P....'], pal);
      },
      sh: 4,
    });
  }
  {
    const pal = { a: hex('#c08a3a'), b: hex('#9a6426'), A: hex('#d2a04e'), k: hex('#3a2414'), t: hex('#8a7a5e') };
    add('amber-bead-necklace', {
      w: 7,
      f(c, used) {
        if (used) return pic(c, ['..a...AA..b', 'b.tta.Ak.a.'], pal);
        pic(c, ['.aba.', 'a...b', 'b...a', 'a...b', '.bAa.', '.AkA.', '..A..'], pal);
      },
      us: [13, 4],
      s(c, used) {
        if (used) return pic(c, ['.a..A.', 'b.t.Ab'], pal);
        pic(c, ['a', 'b', 'a', 'b', 'a', 'A', 'A'], pal);
      },
      sw: 3,
      sus: [8, 4],
    });
  }
  {
    const pal = { c: hex('#9a9ca2'), s: P.TIN, S: hex('#74777c'), d: hex('#5c5e64') };
    add('dog-tags-chain', {
      f(c, used) {
        if (used) return pic(c, ['.c.', 'c.c', 'c.c', '.c.', 'ss.', 'sd.', 'ss.'], pal);
        pic(c, ['.c.', 'c.c', 'c.c', '.c.', 'ss.', 'sdS', '.SS'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['c', 'c', 'c', 'c', 's', 's', 's'], pal);
        pic(c, ['c.', 'c.', 'c.', 'c.', 'sS', 'sS', '.S'], pal);
      },
      sw: 4,
      sus: [3, 9],
    });
  }
  {
    const pal = { g: P.GREYP, c: P.CHROME, w: P.ENAMEL, p: hex('#9aa6aa'), s: hex('#8a8a90'), k: P.BLACKP };
    add('lanyard-keycard', {
      w: 6,
      f(c, used) {
        if (used) return pic(c, ['g..g..', '.g..g.', '..gg..', '...cc.', '..wwww', '..kkkk', '..wwww', '..wwww'], pal);
        pic(c, ['g..g', 'g..g', '.gg.', '.cc.', 'wwww', 'wppw', 'wppw', 'wssw'], pal);
      },
      us: [8, 10],
      s(c, used) {
        if (used) return pic(c, ['g...', 'g...', '.g..', '.c..', '..w.', '..w.', '...w', '...w'], pal);
        pic(c, ['g', 'g', 'g', 'c', 'w', 'w', 'w', 'w'], pal);
      },
      sw: 3,
      sus: [6, 10],
    });
  }
  {
    const pal = { b: hex('#b9a78a'), B: hex('#cdbc9e'), t: hex('#a8b8ba'), m: hex('#c7a48c'), a: SOUND };
    add('hearing-aid-beige', {
      w: 6,
      h: 6,
      f(c, used) {
        if (used) return pic(c, ['.....a.', '.tt.a..', 'Bb.t..a', 'bb.m.a.', '.b.m...'], pal);
        pic(c, ['.tt.', 'Bb.t', 'bb.m', '.b.m'], pal);
      },
      us: [9, 7],
      s(c, used) {
        if (used) return pic(c, ['t.a.', 'b..a', 'b.a.', 'm...'], pal);
        pic(c, ['t', 'b', 'b', 'm'], pal);
      },
      sw: 3,
      sus: [6, 6],
    });
  }
  {
    const pal = { c: P.TIN, s: hex('#b4b8bc'), d: hex('#6a6c72') };
    add('crucifix-pendant-silver', {
      f(c, used) {
        if (used) return pic(c, ['c.c', '.c.', '.s.', '.s.', 'sds', '.s.'], pal);
        pic(c, ['c.c', '.c.', '.s.', 'sds', '.s.', '.s.'], pal);
      },
      s(c) {
        pic(c, ['c', 'c', 's', 's', 's', 's'], pal);
      },
      sw: 3,
    });
  }
  {
    const pal = { r: hex('#8a3a34'), R: hex('#a65046'), o: C.steel, s: P.CHROME, h: hex('#c8ccd0'), S: P.TIN, k: hex('#26242c'), a: SOUND };
    add('whistle-on-lanyard', {
      w: 9,
      h: 12,
      // the cord opens into a loop above; the whistle below it: a round barrel with its window, a flat mouthpiece
      f(c, used) {
        if (used) return pic(c, ['a..........', '.a..hss....', 'a..hsksSSS.', '...sssSSSS.', '....sSo....', '......r....', '.....R.r...', '.....r.R...', '......r....'], pal);
        pic(c, ['.rR.Rr.', 'r.....R', 'R.....r', '.r...R.', '..R.r..', '...o...', '.hss...', 'hsksSSS', 'sssSSSS', '.sS....'], pal);
      },
      us: [13, 11],
      s(c, used) {
        if (used) return pic(c, ['a...a', '.a.a.', '.hss.', 'hskks', 'sssSS', '.sSo.', '..r..', '.R.r.'], pal);
        pic(c, ['r...R', 'R...r', '.r.R.', '..r..', '..o..', '.hss.', 'hskks', 'sssSS', '.sS..'], pal);
      },
      sw: 7,
      sh: 11,
      sus: [7, 10],
    });
  }
  {
    const W = hex('#bdbab0');
    const pal = { w: W, l: hex('#d2cfc4'), d: hex('#8e8b84') };
    add('ruff-lace-collar', {
      h: 6,
      f(c, used) {
        if (used) return pic(c, ['.ldld.....', 'ldw..wd...', 'dldldldddd', '..l.l.dddw'], pal);
        pic(c, ['.ldldldld.', 'ldw....wdl', 'dldldldldl', '..l.l.l.l.'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['l.l.l.....', 'dldldl....', 'ldldldwdwd', '.l.l.ldddd'], pal);
        pic(c, ['l.l.l.l.l.', 'dldldldldl', 'ldldldldld', '.l.l.l.l.l'], pal);
      },
    });
  }

  /* ---------- gloves ---------- */
  {
    const W = hex('#cfc8b0');
    const pal = { w: W, l: L(W), d: hex('#aaa48e'), o: hex('#8a8474') };
    add('evening-gloves-long', {
      w: 7,
      f(c, used) {
        if (used)
          return pic(
            c,
            ['.ww.....', 'w.lw....', '..lww...', '.wlww...', '..lw....', '..ow....', '..ow....', '..ow....', '..lw.ddd', '.llwdddd'],
            pal,
          );
        pic(c, ['.lw..', '.lwdd', '.lwdd', '.lwdd', '.owdd', '.owdd', '.owdd', 'llwdd', 'lwwdd', 'w.wd.'], pal);
      },
      us: [10, 12],
      s(c, used) {
        if (used) return pic(c, ['.w....', 'w.w...', '..w...', '.ww...', '..w...', '..o...', '..o...', '..o...', '..w.dd', '.wwddd'], pal);
        pic(c, ['ld', 'ld', 'ld', 'ld', 'od', 'od', 'od', 'ld', 'ld', 'w.'], pal);
      },
      sw: 4,
      sus: [8, 12],
    });
  }
  {
    const pal = { r: hex('#8e3a34'), R: hex('#a65046'), c: hex('#b87868'), s: hex('#7a3430'), p: C.woodLight, h: hex('#2a1a1a') };
    add('mittens-on-string', {
      h: 9,
      f(c, used) {
        if (used) return pic(c, ['...pp...', '..s..s..', '.s....s.', 'cc.....s', 'Rrr.....', 'rr......', 'rr......'], pal);
        pic(c, ['...pp...', '..s..s..', '.s....s.', 'cc....cc', 'Rrr..hRr', 'rr....rr', 'rr....rr'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['.pp.', '.ss.', '.s.s', 'cc..', 'Rrr.', 'rr..', 'rr..'], pal);
        pic(c, ['.pp.', '.ss.', '.s..', 'ccc.', 'Rrrr', 'rrr.', 'rr..'], pal);
      },
      sw: 6,
    });
  }
  {
    const T = hex('#a07848');
    const pal = { t: T, T: D(T), s: hex('#c8bc98'), S: hex('#a89c7a'), o: P.CHROME };
    add('driving-gloves-leather', {
      w: 10,
      h: 7,
      f(c, used) {
        if (used) return pic(c, ['.....tt.', '....tTtt', 't.t.tttt', 'sSs.sSsS', 'SsS..tT.', '.to..to.'], pal);
        pic(c, ['t.t..t.t', 'sSs..sSs', 'SsSttSsS', '.ttTTtt.', '.To..oT.'], pal);
      },
      us: [10, 8],
      s(c, used) {
        if (used) return pic(c, ['.ttt..', 'tTtTt.', 'tttts.', '.sSs..', '.tT...', '.to...'], pal);
        pic(c, ['tsSsSt', 'TtttTo'], pal);
      },
      sw: 8,
      sh: 4,
      sus: [8, 8],
    });
  }
};
