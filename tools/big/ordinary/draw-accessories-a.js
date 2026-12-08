/* Ordinary: accessories, part a — hats and caps, and the first of the eyeglasses. All pixel art in text
 * (H.art): at this size the silhouette is the whole picture. Written is only the inside of each thing; the
 * outline and the shaded right edge come afterwards. */
module.exports = (kit, add, H) => {
  const { C, hex } = kit;
  const { P, D, L, art } = H;
  /** One picture: the rows of text at 1, 1 (the free pixel round it is the outline's). */
  const pic = (c, lines, pal) => art(c, 1, 1, lines, pal);
  const FELT = hex('#35323c'), // black felt, lifted enough to read against the outline
    NET = hex('#5c5a66'),
    WATER = hex('#6f93a0'),
    LENS = hex('#9ebcc2');

  /* ---------- hats with a brim ---------- */
  {
    const pal = { b: FELT, h: L(L(FELT)), g: hex('#2b2934'), r: hex('#5a4034'), R: hex('#6e5040'), d: hex('#33241f') };
    add('bowler-hat-dented', {
      f(c, used) {
        if (used) return pic(c, ['..Rrrr..', '.rRrrrr.', '.rrrrrr.', 'bggggggb', 'hbbbbbbb', '.bbbbbb.'], pal);
        pic(c, ['...Rrr..', '.drRrrr.', '.gggggg.', 'hbbbbbbb'], pal);
      },
      us: [10, 8],
      s(c, used) {
        if (used) return pic(c, ['..Rrr...', '.rRrrrr.', '.rrrrrgb', '.rrrggbb', 'bgggbb..', 'hbbb....'], pal);
        pic(c, ['..Rrrr..', '.rRrrrr.', '.gggggg.', 'hbbbbbbb'], pal);
      },
      sus: [10, 8],
    });
  }
  {
    const PLUM = hex('#5e4460');
    const pal = { p: PLUM, l: L(PLUM), d: D(PLUM), b: hex('#35263a'), o: hex('#cfd6d2'), s: P.CHROME };
    add('cloche-hat-felt', {
      f(c, used) {
        if (used) return pic(c, ['o..lpp...', '.sppppps.', '..bobbb.s', '.lpppppd.'], pal);
        pic(c, ['..lpp..', '.lpppp.', '.bobbb.', 'lpppppd'], pal);
      },
      us: [11, 6],
      s(c, used) {
        if (used) return pic(c, ['o..lpp...', '.slppppps', '..bbbbbp.', '.lppppp..'], pal);
        pic(c, ['..lpp..', '.lppppp', '.bbbbbp', 'lppppp.'], pal);
      },
      sus: [11, 6],
    });
  }
  {
    const G = hex('#8e8e96');
    const pal = { g: G, l: L(G), d: D(G), k: hex('#2a2830'), t: hex('#7a7468'), w: WATER };
    add('fedora-grey-band', {
      f(c, used) {
        if (used) return pic(c, ['..lg.gg..', '.lgwdggg.', '.kkkkkkk.', 'lgggwgggg', '.ggggggw.', '.....w...'], pal);
        pic(c, ['..lg.gg..', '.lggdggg.', '.kkkkkkk.', 'lggggtggg'], pal);
      },
      us: [11, 8],
      s(c, used) {
        if (used) return pic(c, ['....lgg..', '..lgwggg.', '..kkkkkk.', '.gggggwgg', 'gg.......', 'w........'], pal);
        pic(c, ['....lgg..', '..lgdggg.', '..kkkkkk.', 'lggggtggg'], pal);
      },
      sus: [11, 8],
    });
  }
  {
    const pal = { t: hex('#7a6248'), T: hex('#5e4a36'), p: hex('#927a58'), d: hex('#5e4a36'), l: hex('#a89a7c'), c: hex('#6e6250'), o: C.gold };
    add('flat-cap-tweed', {
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['.lolclo.', 'tllolllT', '.tTtTtT.'], pal);
        pic(c, ['.tTtTtT.', 'tTtTtTtT', '.dppppd.'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['ppdlolol', '..tTtTtT', '....tTt.'], pal);
        pic(c, ['....tTt.', '..tTtTtT', 'ppdTtTtT'], pal);
      },
    });
  }
  {
    const pal = { t: hex('#7a6a52'), T: hex('#66666c'), p: hex('#5a4c3c'), r: hex('#4a3428') };
    add('deerstalker-checked', {
      f(c, used) {
        if (used) return pic(c, ['..tTtTt..', '.tTtTtTt.', 'tTpppppTt', 'tT.....tT', '.t.....t.', '.r.....r.'], pal);
        pic(c, ['...r.r...', '..tTrTt..', '.tTtTtTt.', '.ppppppp.'], pal);
      },
      us: [11, 8],
      s(c, used) {
        if (used) return pic(c, ['..tTtTt..', '.tTtTtTt.', 'ppTtTtTpp', '...tTt...', '...TtT...', '....r....'], pal);
        pic(c, ['...rrr...', '..tTtTt..', '.tTtTtTt.', 'ppTtTtTpp'], pal);
      },
      sus: [11, 8],
    });
  }
  {
    const pal = { b: FELT, h: L(L(FELT)), r: hex('#4a4a5c'), v: NET };
    add('mourning-hat-veiled', {
      h: 7,
      f(c, used) {
        if (used) return pic(c, ['...bbb..', '..hbbbb.', '..rrrrr.', 'hbbbbbbb', 'v.v.v.v.', '.v.v.v.v', 'v.v.v.v.', '.v.v.v.v'], pal);
        pic(c, ['...bbb..', '..hbbbb.', '.vrrrrv.', 'v.v.v.v.', 'hbbbbbbb'], pal);
      },
      us: [10, 10],
      s(c, used) {
        if (used) return pic(c, ['...bbb..', '..hbbbb.', '..rrrrr.', 'hbbbbbbb', 'v.v.....', '.v.v....', 'v.v.....', '.v......'], pal);
        pic(c, ['...bbb..', '..hbbbb.', '.vrrrrr.', 'v.vbbbb.', 'hbbbbbbb'], pal);
      },
      sus: [10, 10],
    });
  }
  {
    const Y = hex('#a8913e');
    const pal = { y: Y, l: L(Y), d: D(Y), s: hex('#cfc8a8'), t: hex('#6e5c30'), w: WATER };
    add('sou-wester-oilskin', {
      f(c, used) {
        if (used) return pic(c, ['...lyy...', '..lydyy..', '..yydyy..', 'dyysyyyyd', '.t.w...t.', '.t.....t.', '.....w...'], pal);
        pic(c, ['...lyy...', '..lydyy..', '..yydyy..', 'dyysyyyyd'], pal);
      },
      us: [11, 9],
      s(c, used) {
        if (used) return pic(c, ['..lyy....', '.lyyyy...', 'yysyyyyy.', '.t.w..dyy', '.t......w', '....w....'], pal);
        pic(c, ['..lyy....', '.lyyyy...', 'yysyyyyy.', '......dyy'], pal);
      },
      sus: [11, 8],
    });
  }
  {
    const W = hex('#cfc8b2');
    const pal = { w: W, l: L(W), d: D(W), b: hex('#b0a88e'), o: hex('#8f8a7a'), s: hex('#a89878'), n: hex('#8a9080') };
    add('pith-helmet', {
      f(c, used) {
        if (used)
          return pic(
            c,
            ['....n....', '..nwnwn..', '.nwnwnwn.', '.bnbnbnb.', 'nwnwnwnwn', '.n.n.n.n.', '..n.n.n..', '.n.n.n.n.', '..n.n.n..', '...nnn...'],
            pal,
          );
        pic(c, ['....o....', '..lwwww..', '.lwwwwww.', '.bbdbbdb.', 'lwwwswwww'], pal);
      },
      us: [11, 12],
      s(c, used) {
        if (used)
          return pic(
            c,
            ['...n.....', '.nwnwn...', 'nwnwnwn..', 'bnbnbnb..', 'nwnwnwnwn', '.n.n.n.n.', '..n.n.n..', '.n.n.n.n.', '..n.n.n..', '...nnn...'],
            pal,
          );
        pic(c, ['...o.....', '.lwwww...', 'lwwwwww..', 'bbdbbdb..', 'lwwswwwww'], pal);
      },
      sus: [11, 12],
    });
  }
  {
    const G = hex('#5e6448');
    const pal = { g: G, l: L(G), d: D(G), r: C.rust, s: hex('#5a4630'), k: hex('#1a1820'), w: hex('#b0b4a0') };
    add('brodie-helmet-tin', {
      f(c, used) {
        if (used) return pic(c, ['..lgggg..', '.lgwkrgd.', 'lgggggrgd', '.s.....s.', '.s.......'], pal);
        pic(c, ['..lgggg..', '.lggrggd.', 'lgggggrgd'], pal);
      },
      us: [11, 7],
      s(c, used) {
        if (used) return pic(c, ['..lgggg..', '.lgggwkd.', 'lgrgggggd', '.s.....s.', '.......s.'], pal);
        pic(c, ['..lgggg..', '.lgggrgd.', 'lgrgggggd'], pal);
      },
      sus: [11, 7],
    });
  }

  /* ---------- caps, bonnets and hoods ---------- */
  {
    const W = hex('#d8d4c6');
    const pal = { w: W, W: C.white, s: hex('#b0ab9c'), k: hex('#2a2830'), o: C.brass, r: hex('#a03028') };
    add('nurse-cap-starched', {
      h: 6,
      f(c, used) {
        pic(c, ['Ww..ww', used ? 'Wwwrrw' : 'Wwwwww', 'skkkks', '.wwwo.'], pal);
      },
      s(c, used) {
        pic(c, ['..Ww', used ? '.Wrw' : '.Www', 'kkkw', 'wwo.'], pal);
      },
      sw: 6,
    });
  }
  {
    const S = hex('#b09a62');
    const pal = { s: S, l: L(S), d: hex('#4a3e30'), c: hex('#8e7a4c'), b: hex('#6f8494'), B: hex('#566a7a') };
    add('poke-bonnet-ribboned', {
      f(c, used) {
        if (used)
          return pic(
            c,
            ['..llss..', '.lsddss.', 'lsddddss', 'lsddddss', '.lsddss.', '.bssssb.', '.b....b.', '..b..b..', '.bbBBbb.', '..b..b..'],
            pal,
          );
        pic(c, ['..llss..', '.lsddss.', 'lsddddss', 'lsddddss', '.lsddss.', 'bbssssbb'], pal);
      },
      us: [10, 12],
      s(c, used) {
        if (used) return pic(c, ['ll...cc.', 'sssbcccc', 'sssbcccc', 'sssbcccc', 'ss.Bccc.', 's..b....', '..b.....', '.bBb....', '.b.b....'], pal);
        pic(c, ['ll...cc.', 'sssbcccc', 'sssbcccc', 'sssbcccc', 'ss.Bccc.', 's..B....'], pal);
      },
      sus: [10, 11],
    });
  }
  {
    const W = hex('#d2caae');
    const pal = { w: W, l: L(W), d: D(W), c: hex('#b4ac90'), t: hex('#b09a62') };
    add('nightcap-tasselled', {
      w: 10,
      f(c, used) {
        if (used) return pic(c, ['......wt', '..lw.w..', '.lwww...', '.wwww...', 'lwwww...', 'ccccc...'], pal);
        pic(c, ['..lw....', '.lwww...', '.wwwww..', 'lwww.ww.', 'wwww..wt', 'cccc...t'], pal);
      },
      s(c, used) {
        if (used) return pic(c, ['....t', '.lw.w', 'lwww.', 'wwww.', 'wwww.', 'ccc..'], pal);
        pic(c, ['.lw..', 'lwww.', 'wwww.', 'wwwww', 'www.w', 'ccc.t'], pal);
      },
      sw: 7,
    });
  }
  {
    const pal = { r: hex('#9a5a3a'), c: hex('#cdbf9c'), d: hex('#5e3626'), k: hex('#7a4630') };
    add('headscarf-knotted-print', {
      h: 8,
      f(c, used) {
        if (used)
          return pic(c, ['rrrrrrrrr', 'rcccccccr', 'rcrrccrcr', 'rcrcrcccr', 'rcccccrrr', 'rcrcccrcr', 'rccrrcccr', 'rcccccccr', 'rrrrrrrrr'], pal);
        pic(c, ['...r...', '..rcr..', '.rrrcr.', 'rcrrrrr', '.rrkrr.', '.cr.rc.'], pal);
      },
      us: [11, 11],
      s(c, used) {
        if (used) return pic(c, ['rrrrr', 'rcccr', 'rcrcr', 'rcrrr', 'rcccr', 'rrccr', 'rcrcr', 'rcccr', 'rrrrr'], pal);
        pic(c, ['.r..', '.rc.', 'rrr.', 'rcrr', '.kr.', '.rc.'], pal);
      },
      sw: 6,
      sus: [7, 11],
    });
  }
  {
    const pal = { b: FELT, h: L(L(FELT)), d: hex('#1e1c24'), o: hex('#a03028') };
    add('beret-black-felt', {
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['....b..', '..hhbbb', '.hbbbbb', 'bbbobb.', '.bbbb..'], pal);
        pic(c, ['...b...', 'hhbbdbb', '.bbbbb.'], pal);
      },
      us: [9, 7],
    });
  }
  {
    const G = hex('#7e7c80');
    const pal = { g: G, G: hex('#6c6a70'), l: L(G), d: hex('#26242c'), p: hex('#8a7a5e') };
    add('balaclava-knitted', {
      f(c, used) {
        if (used) return pic(c, ['.lggg.', 'lggggg', 'GddddG', 'gggggg', 'GGGGGG', '.gggg.', '.GpGG.'], pal);
        pic(c, ['.lgg.', 'lgggg', 'gdddg', 'GdddG', 'ggggg', 'GGpGG'], pal);
      },
      us: [8, 9],
      s(c, used) {
        if (used) return pic(c, ['.lggg.', 'lggggg', 'dddGGG', 'gggggg', 'GGGGGG', '.gggg.', '.GGpG.'], pal);
        pic(c, ['.lgg.', 'lgggg', 'ddggg', 'ddGGG', 'ggggg', '.GGpG'], pal);
      },
      sus: [8, 9],
    });
  }
  {
    const N = hex('#c2b89c');
    const pal = { n: N, l: L(N), s: D(N), i: hex('#4a4438'), t: hex('#a89e84'), y: hex('#b0a070') };
    add('coif-linen', {
      f(c, used) {
        if (used) return pic(c, ['.lnn.', 'lnynn', 'nnnyn', 'n...n', 'n...n', '.t.t.', '..t..'], pal);
        pic(c, ['.lnn.', 'lnnnn', 'nnsnn', 'niiin', 't...t'], pal);
      },
      us: [7, 9],
      s(c, used) {
        if (used) return pic(c, ['.lnn.', 'lnnyn', 'innnn', 'iinnn', '..tn.', '.t...'], pal);
        pic(c, ['.lnn.', 'lnnnn', 'innnn', 'iinnn', '...t.'], pal);
      },
      sus: [7, 8],
    });
  }
  {
    const R = hex('#8a3e36');
    const pal = { r: R, l: L(R), d: hex('#3a1c1c'), D: D(R) };
    add('chaperon-hood', {
      f(c, used) {
        if (used) return pic(c, ['..r.r.r.', '.lrrrrr.', 'lrDrrDrr', 'rDrrDrrD', '.rrDrrD.'], pal);
        pic(c, ['..lrr...', '.lrrrrrr', '.rdddr.r', '.rdddr.r', 'lrrrrr.r', 'rrrrrr.r', 'r.r.r..r', '.......D'], pal);
      },
      us: [10, 7],
      s(c, used) {
        if (used) return pic(c, ['.r.r.r..', '.lrrrrr.', 'lrrDrrDr', 'rrDrrDrr', '.DrrDrr.'], pal);
        pic(c, ['..lrrr..', '.lrrrrr.', 'ddrrrrrr', 'ddrrrr.r', 'lrrrrr.r', 'rrrrrr.r', 'r.r.r..r', '......D.'], pal);
      },
      sus: [10, 7],
    });
  }
  {
    const N = hex('#343c5a');
    const pal = { n: N, h: hex('#46507a'), v: NET };
    add('pillbox-hat-netted', {
      h: 6,
      f(c, used) {
        if (used) return pic(c, ['hhhhh', 'nnnnn', 'nnnnn', 'v.v.v', '.v.v.', 'v.v.v'], pal);
        pic(c, ['.v.v.', 'hhhhh', 'nnnnn', 'nnnnn'], pal);
      },
      us: [7, 8],
    });
  }
  {
    const F = hex('#8a8890');
    const pal = { f: F, l: L(F), d: D(F), s: hex('#6e7078') };
    add('fur-earmuffs', {
      w: 11,
      h: 8,
      // a thin wire band over two round pads, the middle open
      f(c, used) {
        if (used) return pic(c, ['..sssss....', '.s.....s...', 'lf.....s.f.', 'fff....f..f', 'ffd...f.fd.', '.d......f..'], pal);
        pic(c, ['..sssss..', '.s.....s.', 'lf.....lf', 'fff...fff', 'ffd...ffd', '.d.....d.'], pal);
      },
      us: [13, 8],
      s(c, used) {
        if (used) return pic(c, ['.ss....', '.s.....', '.lff.f.', 'lfffd..', 'fffd.f.', '.fd.f..'], pal);
        pic(c, ['.ss..', '.s...', '.lff.', 'lfffd', 'fffdd', '.fd..'], pal);
      },
      sw: 7,
      sus: [9, 8],
    });
  }
  {
    const W = hex('#d2cec0');
    const pal = { w: W, p: hex('#c49a94'), y: hex('#cbbd84'), s: hex('#b8b4a6'), h: hex('#3a2c24'), b: WATER };
    add('bathing-cap-flowered', {
      f(c, used) {
        if (used) return pic(c, ['.py.p.', 'pwypwy', 'wpwywp', 'swwwws', '.s.h.b', '...h..', '..h..b'], pal);
        pic(c, ['.py.p.', 'pwypwy', 'wpwywp', 'swwwws'], pal);
      },
      us: [8, 9],
      s(c, used) {
        if (used) return pic(c, ['.yp.y.', 'pwypwp', 'wywpwy', 'swwwws', 'b.h.s.', '..h...', '.b.h..'], pal);
        pic(c, ['.yp.y.', 'pwypwp', 'wywpwy', 'swwwws'], pal);
      },
      sus: [8, 9],
    });
  }

  /* ---------- eyeglasses ---------- */
  {
    const pal = { g: C.gold, L: LENS, k: hex('#3a3842'), W: C.white };
    add('monocle-on-cord', {
      w: 6,
      h: 8,
      f(c, used) {
        if (used) return pic(c, ['.k....', 'W.k...', '..gg..', '.gWLg.', '.gLWg.', '..gg.W'], pal);
        pic(c, ['k...', '.k..', '.gg.', 'gLLg', 'gLLg', '.gg.'], pal);
      },
      us: [8, 8],
      s(c, used) {
        if (used) return pic(c, ['.k.', '.k.', '.g.', 'WWW', '.g.', '.g.'], pal);
        pic(c, ['k', 'k', 'g', 'g', 'g', 'g'], pal);
      },
      sw: 3,
      sus: [5, 8],
    });
  }
  {
    const pal = { g: hex('#a08a4a'), L: LENS, s: C.steel, k: hex('#3a3842'), W: C.white };
    add('pince-nez-ribbon', {
      w: 10,
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['.g.s.g..', 'gLg.gWgk', '.g...W.k'], pal);
        pic(c, ['.g.s.g..', 'gLg.gLgk', '.g...g.k'], pal);
      },
      s(c, used) {
        pic(c, ['gs.', used ? 'Wgk' : 'Lgk', used ? 'W.k' : 'g.k'], pal);
      },
      sw: 5,
    });
  }
  {
    const pal = { t: hex('#4a3426'), T: hex('#6e4a2e'), L: LENS, d: hex('#3a2a20') };
    add('horn-rimmed-glasses', {
      w: 9,
      h: 5,
      f(c, used) {
        if (used) return pic(c, ['tTttTtt', 'tLt.tLt', 'ttt.ttt', 'd.....d'], pal);
        pic(c, ['tTttTtt', 'tLt.tLt', 'ttt.ttt'], pal);
      },
      us: [9, 6],
      s(c, used) {
        if (used) return pic(c, ['tdddddd.', 't.....dd', 't......d'], pal);
        pic(c, ['tTtd', 'tLtd', 'ttt.'], pal);
      },
      sw: 6,
      sus: [10, 5],
    });
  }
};
