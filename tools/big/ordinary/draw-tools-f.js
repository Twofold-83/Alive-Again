/* Ordinary: tools, part f — measuring and marking out, then the garden's tools. Pixel art in text (H.art), as in
 * parts a and b; the "used" pictures show the tool at work on a bigger canvas. */
module.exports = (kit, add, H) => {
  const { C, K, hex } = kit;
  const { P, D, L, art } = H;

  /* the letters every picture here shares (those of parts a and b); a thing adds or replaces its own */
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
    a: hex('#9a6a44'), // apple wood
    A: hex('#b4835a'),
    o: hex('#5e4632'), // dark oily wood
    O: hex('#7a5c40'),
    p: P.PINE, // the workpiece
    P: hex('#c8a472'),
    q: hex('#8c6c44'),
    b: C.brass,
    B: hex('#c0a04e'),
    n: hex('#6e5524'), // brass gone brown
    r: C.rust,
    R: hex('#a05c38'),
    y: C.flameLight,
    Y: hex('#f0e2a0'),
    m: C.ash, // motion
    d: hex('#d2bd8e'), // dust
    g: C.stone,
    G: C.stoneLight,
    x: P.BLACKP, // black plastic, rubber
    X: hex('#4a4850'),
    c: P.CANVAS,
    C: L(P.CANVAS),
    l: P.LEATHER,
    t: P.TIN,
    T: hex('#b0b3b6'),
    e: C.earth, // soil
    E: hex('#74573f'),
    u: hex('#6a8aa0'), // water
    U: hex('#9ab4c0'),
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

  /* ---------- measuring and marking out ---------- */
  {
    /* yellowed boxwood */
    const pal = { L: hex('#dcc27c'), l: hex('#c9a85e'), n: hex('#a5843e') };
    pix('folding-rule-boxwood', pal, {
      f: ['bLLLLLLb', 'blnlnlnb'],
      s: ['bL', 'bn'],
      u: [
        'OOOOOOOOOOOOOOOOOOOOO',
        'OOObOOOOObOOOOObOOOOO',
        'OOLOLOOOLOLOOOLOLOOOO',
        'OLOOOLOLOOOLOLOOOLOOO',
        'bOOOOObOOOOObOOOOObOO',
        'ooooooooooooooooooooo',
      ],
      su: ['OOOOO', 'ObLOO', 'OOLbO', 'ObLOO', 'OOLbO', 'ooooo'],
    });
  }
  pix(
    'steel-tape-measure',
    { Y: hex('#d2b848'), y: hex('#a8922e') },
    {
      f: ['SSs', 'SzS', 'YSs'],
      s: ['Sz', 'SZ', 'sz'],
      u: ['...........SSs', '...........SzS', 'zYYYy....yYYSs', 'z...yYYYYy....'],
      su: ['Sz', 'SZ', 'sz', 'Y.', 'Y.', 'z.'],
    },
  );
  pix(
    'spirit-level-wooden',
    { M: hex('#7a4234'), m: P.MAHOGANY, G: hex('#a8b860'), g: hex('#7e8c44'), Y: hex('#dfe6a0') },
    {
      f: ['BMMMMYGgMMMGMb', 'bmmmmmmmmmmmmb'],
      s: ['Bb', 'bb'],
      u: ['.BMMMMGYGMMMGMb.', '.bmmmmmmmmmmmmb.', 'PPPPPPPPPPPPPPPp', 'qqqqqqqqqqqqqqqq', '.ii..........ii.', '.i............i.'],
      su: ['.Bb.', '.bb.', 'PPPp', 'qqqq', '.ii.', '.i..'],
    },
  );
  pix(
    'try-square-rosewood',
    { a: hex('#6e3a2e'), A: hex('#8c5040'), y: hex('#c9a83a') },
    {
      f: ['Ab...', 'Ab...', 'Ab...', 'abSSs'],
      s: ['Ab', 'Ab', 'Ab', 'as'],
      u: ['..y.........', '...y........', 'PPPPxSPPPPPP', 'PPPPXSPPPPPP', 'ppppXSpppppp', 'ppppXSpppppq', '..bbbbbbb...', '..aAaaaAa...'],
      su: ['ASSSs', 'bPPPp', 'bpppq', 'a....'],
    },
  );
  pix(
    'plumb-bob-brass',
    {},
    {
      /* a point needs a middle: one column more than planned */
      f: ['.C.', '.C.', '.n.', 'BBb', 'Bbb', '.b.', '.n.'],
      u: ['....C....', '....C....', '...C.....', '...C.....', '..n......', '.BBb...m.', '.Bbb..m..', '..n..m...', '...GXG...'],
    },
    true,
  );
  pix(
    'vernier-calipers-brass',
    {},
    {
      f: ['BBBBBBb', 'S.Sb...', 's.s....'],
      s: ['B', 'S', 's'],
      u: ['BBBBBBBBb', 'S...Sb...', 'SIiIS....', 'sikis....', '.IiI.....'],
      su: ['.B.', '.S.', 'iSI', 'iSI', '.I.'],
    },
  );
  pix(
    'marking-gauge-beech',
    {},
    {
      f: ['..bW..', 'wwbwwv', 'S.bv..'],
      s: ['WWw', 'wvw', 'wwv'],
      u: ['pppppppppppp', 'pppppppwpppp', 'YYYYYYYSpppp', 'pppppppwpppp', 'pppppppwpppq', '.....WWwWw.m', '.....wwwwv.m', '.......w....'],
      su: ['wwwwWw', 'PSPPWw', 'pppqWw', 'pppqwv'],
    },
  );
  pix(
    'chalk-line-reel',
    { U: hex('#5a7ea8'), u: hex('#8aa4c0') },
    {
      f: ['.TTt', 'sUzT', '.tTt'],
      s: ['Tt.', 'Ttz', 'tt.'],
      u: ['......u...u......', '....u...u.....TTt', 'sUUUUUUUUUUUUUUzT', '...u..u...u...tTt', '.....u...u.......'],
      su: ['.u.u.', 'u.Tt.', '.UTtz', 'u.tt.', '.u...'],
    },
  );
  {
    /* brass on varnished legs */
    const pal = { w: hex('#9a6a44'), W: hex('#b4835a'), v: hex('#74502f') };
    const head = ['.BBBBBb.', '.bnbbnb.', '..s..s..', '.wWWWWw.'];
    const legs = (mid) => {
      const m = (a, b) => (mid === 3 ? a : b);
      return [
        ...rep(2, m('..wWvw..', '..wvWw..')),
        ...rep(2, m('..wW.w..', '..w.Ww..')),
        ...rep(5, m('.w.W..w.', '.w..W.w.')),
        ...rep(5, m('w..W...w', 'w...W..w')),
      ];
    };
    pix('theodolite-on-tripod', pal, {
      f: ['.BBBBBB.', 'nbbBbbbl', '...Bb...', '..bBbb..', ...head, ...legs(3)],
      s: ['..BBBb..', '.bBxXbb.', '.bbBbbb.', '.b.bb.b.', ...head, ...legs(4)],
      u: ['......Bx', '....BBbC', '..BBbb.C', 'nBbbb..l', '...Bb...', '..bBbb..', ...head, ...legs(3)],
      su: ['...bBBBx', '.b.bbbbC', '.bbBbb.l', '.b.bb.b.', ...head, ...legs(4)],
    });
  }
  pix(
    'wing-dividers-iron',
    {},
    {
      f: ['.II.', '.Ii.', '.Ii.', 'ISSb', 'I..i', 'I..i', 'I..i'],
      s: ['I.', 'I.', 'I.', 'Sb', 'I.', 'I.', 'i.'],
      u: [
        '......II......',
        '......Ii......',
        '......I.i.....',
        '......I.i.....',
        '......ISSib...',
        'ppppYYIYYipppp',
        'ppYYppIppYippp',
        'pYppppIppppipp',
        'ppYYpppppYYppp',
        'ppppYYYYYppppp',
        'qqqqqqqqqqqqqq',
      ],
      su: ['..I...', '..I...', '..I...', '..Sb..', '..I...', 'ppIppp', 'pYIYpp', 'pYpYpp', 'ppYppp', 'qqqqqq'],
    },
  );
  {
    const pal = { Y: hex('#c9a83a'), y: hex('#a88a2c'), R: P.LEDR, g: hex('#3c5a40'), G: P.LEDG, X: hex('#5c5a62') };
    const pod = ['..xX..', '..xX..', '..xX..', '.XxxX.', ...rep(3, '.X..X.'), ...rep(3, 'X....X')];
    const podS = ['..xX..', '..xX..', '..xX..', '..xXX.', ...rep(3, '.X.X..'), ...rep(3, 'X..X..')];
    const wide = (a, l, r, beam) => a.map((row, j) => (j === 1 ? beam(l) : '.'.repeat(l)) + row + (j === 1 ? beam(r) : '.'.repeat(r)));
    pix('laser-level-tripod', pal, {
      f: ['xYYYYx', 'YYxxYy', 'YYYYgy', 'xyyyyx', ...pod],
      s: ['xYYyyx', 'YYxyyy', 'YYYyyy', 'xYYyyx', ...podS],
      u: wide(['xYYYYx', 'YYxxYy', 'YYYYGy', 'xyyyyx', ...pod], 8, 8, (n) => 'R'.repeat(n)),
      su: wide(['xYYyyx', 'YYxyyy', 'YGYyyy', 'xYYyyx', ...podS], 0, 10, (n) => 'R'.repeat(n)),
    });
  }
};
