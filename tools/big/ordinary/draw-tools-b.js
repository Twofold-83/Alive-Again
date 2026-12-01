/* Ordinary: tools, part b — files and stones, drills, wrenches and spanners, pincers, snips and tongs,
 * screwdrivers. Pixel art in text (H.art), as in part a; the "used" pictures show the tool at work. */
module.exports = (kit, add, H) => {
  const { C, K, hex } = kit;
  const { P, D, L, art } = H;

  /* the letters every picture here shares (those of part a); a thing adds or replaces its own */
  const B = {
    S: hex('#b4b7bd'), // steel: light, base, dark, and the dark's highlight
    s: C.steel,
    z: hex('#5a5b66'),
    Z: hex('#72747e'),
    i: C.iron, // black iron
    I: hex('#62626e'),
    h: hex('#8f7d62'), // a handle gone grey
    H: hex('#a8977a'),
    j: hex('#6e5f4a'),
    w: P.BEECH, // pale tool wood
    W: L(P.BEECH),
    v: D(P.BEECH),
    a: hex('#9a6a44'), // apple wood, rosewood
    A: hex('#b4835a'),
    o: hex('#5e4632'), // dark oily wood
    O: hex('#7a5c40'),
    p: P.PINE, // the workpiece
    P: hex('#c8a472'),
    q: hex('#8c6c44'),
    b: C.brass,
    B: hex('#c0a04e'),
    r: C.rust,
    R: hex('#a05c38'),
    y: C.flameLight, // sparks, glowing iron
    Y: hex('#f0e2a0'),
    f: C.flame,
    m: C.ash, // motion
    d: hex('#d2bd8e'), // sawdust, shavings
    e: hex('#b09a6c'),
    g: C.stone,
    G: C.stoneLight,
    x: P.BLACKP, // black plastic, rubber, flex
    X: hex('#4a4850'),
    c: P.CANVAS,
    C: L(P.CANVAS),
    n: D(P.CANVAS),
    l: P.LEATHER,
    t: P.TIN,
    T: hex('#b0b3b6'),
    u: hex('#6a8aa0'), // a drop of water
    k: K,
  };
  const rep = (n, s) => Array(n).fill(s);
  /**
   * A thing from four pieces of pixel art: v = { f, s, u, su } (s and su may be left out for a round thing).
   * The front must be the plan's size unless fit is true (the plan's size cannot hold the thing: it is then the art's).
   */
  const pix = (slug, pal, v, fit = false) => {
    const dim = (a) => [a[0].length + 2, a.length + 2];
    const put = (c, a, name) => {
      if (a.some((l) => l.length !== a[0].length)) throw new Error(`${slug}.${name}: rows of unequal length: ${a.map((l) => l.length)}`);
      if (a[0].length + 2 !== c.w || a.length + 2 !== c.h) throw new Error(`${slug}.${name}: art ${dim(a)} on a canvas ${c.w} x ${c.h}`);
      art(c, 1, 1, a, { ...B, ...pal });
    };
    add(slug, {
      f: (c, used) => put(c, used ? v.u : v.f, used ? 'u' : 'f'),
      us: dim(v.u),
      ...(fit ? { w: dim(v.f)[0], h: dim(v.f)[1] } : {}),
      ...(v.s ? { s: (c, used) => put(c, used ? v.su : v.s, used ? 'su' : 's'), sw: dim(v.s)[0], sh: dim(v.s)[1], sus: dim(v.su) } : {}),
    });
  };

  /* ---------- files and stones ---------- */
  pix(
    'rasp-and-file-pair',
    {},
    {
      /* two tools need a dark line between them: one row more than planned */
      f: ['iIiIibwW', '........', 'sSsSssbv'],
      s: ['iIbw', '....', 'sSbv'],
      u: ['..........wW', '.......iIbw.', '....iIiI....', '.iIiI.......', 'PPPPPPPp.d..', 'pppppppq..d.', 'pppppppq.d..', '........d.d.'],
      su: ['..w...', '..b...', '.iIi..', 'PPPPp.', 'ppppqd', 'ppppq.', '.d..d.'],
    },
    true,
  );
  pix(
    'whetstone-oil-box',
    {},
    {
      f: ['.GGGGg.', 'oOoooOq'],
      s: ['GGg', 'Ooq'],
      u: ['.......wW', '......ww.', '.....bw..', '....Ss...', '.m.Ss....', '.GTSzGGg.', 'oOooooOoq'],
      su: ['..w..', '..w..', '..b..', '.SSs.', '.GTg.', 'oOooq'],
    },
  );

  /* ---------- drills ---------- */
  pix(
    'brace-and-bit',
    {},
    {
      f: ['....Saaas.', '....s...s.', '....s...s.', '....s...sa', 'zsZbS...sA', '.........a'],
      s: ['.........a', 'zsZbSaassA', '.........a'],
      u: [
        '....aAa.....',
        '.....s......',
        '.....Sss....',
        '.......s..m.',
        '.......a...m',
        '.......a..m.',
        '.......s....',
        '.....Sss....',
        '.....b......',
        '..d..s.d....',
        '.d.d.z..d...',
        'PPPPPsPPPPPp',
        'pppppkpppppq',
        'ppppppppppqq',
      ],
      su: ['..aAa.', '...s..', '...s..', '...a..', '...a..', '...s..', '...b..', '.d.s.d', 'd..z..', 'PPPsPp', 'pppkpq'],
    },
  );
  pix(
    'eggbeater-hand-drill',
    { R: hex('#a04a3c'), r: hex('#7e372e') },
    {
      f: ['....RRr.Ww', 'ssSzRkRwww', '....rRr.wv', '.....v....'],
      s: ['....R...Ww', 'ssSzRsswww', '....r...wv'],
      u: [
        '...wWw....',
        '...wwv....',
        '....s.m...',
        '..mRmRm.w.',
        '..RmkRrww.',
        '..mrRm.m..',
        '....s.....',
        '....S.....',
        '..d.s.d...',
        'PPPPsPPPPp',
        'ppppkppppq',
      ],
      su: ['..wWw.', '..wwv.', '...s..', '.m.sR.', '...sRm', '.m.sr.', '...S..', '.d.s.d', 'PPPsPp', 'pppkpq'],
    },
  );
  pix(
    'pistol-drill-cream',
    { E: hex('#d2c8a4'), e: hex('#b4a882'), n: hex('#8a7e5e'), x: hex('#4a3e36') },
    {
      f: ['..EEEnE', 'sSEeeee', '...kEe.', '....Ee.', '....eex'],
      s: ['EEe', 'EZe', '.E.', '.e.', '.e.'],
      u: ['pq....m.m..', 'pq...EEEnE.', 'pqzsSEeeee.', 'pqd...kEe..', 'pq.d...Ee..', 'pqd....eex.', 'pq.d......x'],
      su: ['.m.m.', '.EEe.', 'mESem', '.eee.', 'm.E.m', '..e..'],
    },
  );
  pix(
    'cordless-drill-yellow',
    { Y: hex('#c9a83a'), y: hex('#a88a2c'), R: P.LEDR, X: hex('#5c5a62') },
    {
      f: ['..YYYy', 'zXYYYy', '...xYy', '....Yx', '..YYYy', '..XXXX'],
      s: ['YYYy', 'YzXy', '.Yx.', '.Yx.', 'YYYy', 'XXXX'],
      u: ['.....m.m..', 'pq....YYYy', 'pqsSzXYRYy', 'pqm....xYy', 'pq......Yx', 'pq....YYYy', 'pq....XXXX'],
      su: ['m....m', '.YYYy.', '.YSXy.', 'm.Yx.m', '..Yx..', '.YRYy.', '.XXXX.'],
    },
  );
  {
    /* chipped green paint over cast iron */
    const pal = { G: hex('#6a8468'), g: hex('#4f6650'), n: hex('#3c4e40'), o: hex('#3a3026') };
    pix('pillar-drill-bench', pal, {
      f: [
        '.GGGGGGG..',
        '.GgggiggG.',
        '.gggggggn.',
        '..GGGGg..k',
        '..GgkggiI.',
        '..Ggggni..',
        '..giggn.I.',
        '...iSsi..k',
        '...iSsi...',
        '...IzZi...',
        '....zi....',
        '....Ii....',
        '.tTTTTTtt.',
        '..zttotz..',
        '....Ii....',
        '....Ii....',
        '....Ii....',
        '....Ii....',
        '.GGGiGGGg.',
        'gggggignnn',
      ],
      s: [
        'GGGGGGGGGg',
        'GggggigggG',
        '.ggggggggn',
        '.GGGgIiiI.',
        '.GgggIiii.',
        'kIgigIiii.',
        '.gignIi...',
        '.kSs.Ii...',
        '..Ss.Ii...',
        '..z..Ii...',
        '..z..Ii...',
        '.....Ii...',
        'tTTTTTIi..',
        '.zttoIIi..',
        '.....Ii...',
        '.....Ii...',
        '.....Ii...',
        '.....Ii...',
        '.GGGGGGGGg',
        'gggigggnnn',
      ],
      u: [
        '.GGGGGGG..',
        '.GgggiggG.',
        '.gggggggn.',
        '..GGGGg...',
        '..Ggkgg...',
        '..GgggniIk',
        '..giggnI..',
        '...iSsi.I.',
        '..miSsim.k',
        '...iSsi...',
        '..mISZim..',
        '.S.Szi.S..',
        '..SsZsS...',
        '...ssz....',
        '.tTTTTTtt.',
        '..zttotz..',
        '....Ii.o..',
        '....Ii....',
        '.GGGiGGog.',
        'gggggignnn',
      ],
      su: [
        'GGGGGGGGGg',
        'GggggigggG',
        '.ggggggggn',
        '.GGGgIiiI.',
        '.GgggIiii.',
        '.IgigIiii.',
        'Igign.Ii..',
        'kiSsi.Ii..',
        '.mSsm.Ii..',
        '.iSsi.Ii..',
        '.mSzm.Ii..',
        'S.sz.SIi..',
        '.SsZs.Ii..',
        '..ssz.Ii..',
        'tTTTTTIi..',
        '.zttoIIi..',
        '.o...Ii...',
        '.....Ii...',
        '.GGoGGGGGg',
        'gggigggnnn',
      ],
    });
  }

  /* ---------- wrenches and spanners ---------- */
  pix(
    'adjustable-wrench-chrome',
    {},
    {
      /* jaws that open need a row each and the gap between them: one row more than planned */
      f: ['SS......', '.zSSSSsz', 'SSs.....'],
      s: ['Z......', 'SSSsssz'],
      u: ['..tT.......', '..tT.......', '.SSSS...m..', '.bBbSs...m.', '.SSSSSSs..m', '..tT..sSs..', '..tT....sz.', '...u.......'],
      su: ['.tT..', '.tT..', 'bBBb.', 'SSsz.', 'bBBb.', '.tT..', '.tT..', '..u..'],
    },
    true,
  );
  pix(
    'pipe-wrench-red',
    { R: hex('#a04a3c'), r: hex('#7e372e'), n: hex('#5e2a24'), o: C.rust, O: hex('#a05c38') },
    {
      f: ['sSSi.....', 's.zRRRRRr', '...Rrn...'],
      s: ['SSs', 'SRr', 'srn'],
      u: ['..tT........', '..oT......m.', '.sSSSi.....m', '.stOzRRRRRRr', '..oT.Rrn..m.', '..to........', '.o.tT.o.....', 'o..oT..o....'],
      su: ['.tT..', '.oT..', 'SSSs.', 'SRRr.', 'sRrn.', '.tT.o', 'o.oT.', '.otT.'],
    },
  );
  pix(
    'monkey-wrench-victorian',
    { '~': hex('#b8c0c0') },
    {
      f: ['I.I.....', 'i.i.....', 'iiIisaAa'],
      s: ['iI......', 'iiIisaAa'],
      u: [
        '..~.........',
        '.~.~......m.',
        '..~........m',
        '.iIIisaaAAa.',
        '.ibBi.......',
        '~ibBi.......',
        'iIIIIIIIIIi.',
        'ikiiikiiiki.',
        'iiiiiiiiiii.',
      ],
      su: ['.~.~..', '~.~...', '..a...', '..I...', '.bIb..', '.bib.~', 'iIIIIi', 'ikiiki'],
    },
  );
  pix(
    'socket-set-case',
    { R: hex('#a04a3c'), r: hex('#8a3d32'), n: hex('#6a2a24'), x: hex('#34282a') },
    {
      f: ['...XXXX...', 'RRRRRRRRRR', 'rrSrrrrSrr', 'rrrrrrrrrr', 'nnnnnnnnnn'],
      s: ['.X.', 'RRr', 'rSr', 'rrr', 'nnn'],
      u: [
        '.......SS.',
        '.......Ss.',
        'RRRRRRsRRR',
        'RxxxxsxxxR',
        'RxxxxsxxxR',
        'RxxxsxxxxR',
        'rRRRRRRRRr',
        'rSzSzSzxSr',
        'rzSzSzSzSr',
        'rrrrrrrrrr',
        'nnnnnnnnnn',
      ],
      su: ['...R', '...R', '...R', '...R', '.S.r', 'RRrr', 'rrrr', 'nnnn'],
    },
  );
  pix(
    'spanner-roll-canvas',
    {},
    {
      f: ['SS.Ss.S.s.s.', 'sccsccscscsC', 'nnnnnnnnnnnn', 'ccccccccccll'],
      s: ['S.s', 'ccC', 'nnn', 'ccl'],
      u: [
        '...S.S......',
        '...SSS......',
        '....s.......',
        '....s.......',
        '...sSs......',
        '............',
        'SS....S.s.s.',
        'scccccscscsC',
        'nnnnnnnnnnnn',
        'ccccccccccll',
      ],
      su: ['S.S', 'SSS', '.s.', '.s.', '...', 'S.s', 'ccC', 'nnn', 'ccl'],
    },
  );
  pix(
    'wheel-brace-cross',
    {},
    {
      f: ['II....Ii', 'Iii..iii', '..i..i..', '...ir...', '...ri...', '..i..i..', 'Iii..iii', 'Ii....ii'],
      s: ['...I....', 'IiiiiiiI', '...i....'],
      u: ['...mmmm...', '.II....Ii.', 'mIii..iiim', 'm..im.i..m', 'm.mmbBmm.m', 'm.mmBbmm.m', 'm..i.mi..m', 'mIii..iiim', '.Ii....ii.', '...mmmm...'],
      su: [
        '.xXx......',
        'xXxxx..m..',
        'xXxxx.I...',
        'xXxxx.i.m.',
        'xXxxx.i...',
        'xXxxtiiiI.',
        'xXxxx.i...',
        'xXxxx.i.m.',
        'xXxxx.I...',
        'xXxxx..m..',
        '.xXx......',
      ],
    },
  );

  /* ---------- pincers, snips and tongs ---------- */
  pix(
    'carpenters-pincers',
    {},
    {
      f: ['ZZ.zzs', '.zZ...', 'Zz.zzz'],
      s: ['ZZzzzs'],
      u: ['......z..s', '.....z..z.', '....z.zz..', '...zZz..m.', '..zZzz...m', '..zSz.....', 'PPPSPPPPPp', 'pppppppppq'],
      su: ['..z..', '..z..', '..Z..', '.zZz.', '..S..', 'PPSPp', 'ppppq'],
    },
  );
  pix(
    'tin-snips-compound',
    {},
    {
      f: ['.T.zzzZ', 'SSsb...', '...zzzz'],
      s: ['Ssbzzzz'],
      u: ['....TT......', '...T..T.....', '...T.T..zzzZ', '....TSSsb...', 'TTTTTtt.zzzz', 'tttttt......'],
      su: ['..z..', '..z..', '.TS..', 'T.s..', 'TTsTt', '..z..'],
    },
  );
  pix(
    'blacksmiths-tongs',
    { '~': hex('#a07a5c'), n: hex('#b0582a') },
    {
      /* two reins need the gap between them: one row more than planned */
      f: ['iI.iiiiiii', '..I......I', 'ii.iiiiiii'],
      s: ['iIiiiiiiii', 'iiiiiiiiii'],
      u: ['..~..~........', '.~..~.........', '..~..~........', '.....iI.iiiiii', 'YYyffnI......I', '.....ii.iiiiii'],
      su: ['.~.~', '~.~.', '.iI.', 'YYyi', '.ii.'],
    },
    true,
  );

  /* ---------- screwdrivers ---------- */
  pix(
    'cabinet-screwdriver-wood',
    {},
    {
      f: ['....bWW', 'zSSSbwv'],
      s: ['..Ww', 'zSwv'],
      u: ['...WW...', '...ww...', '...wv.m.', '...b...m', '...S..m.', '...S....', '...s....', 'PbBkBbPp', 'pbBbBbpq'],
      su: ['.WW.', '.ww.', '.wv.', '.b..', '.S..', '.s..', 'PbBp', 'pbBq'],
    },
  );
  pix(
    'spiral-ratchet-screwdriver',
    {},
    {
      f: ['.......bWW', 'sSzSzSzbwv'],
      u: ['..WW..', '..ww..', '..wv..', '..b...', 'm.S.m.', '..z...', 'm.S.m.', '..z...', '..s...', 'PPbPPp', 'ppkppq'],
    },
  );
};
