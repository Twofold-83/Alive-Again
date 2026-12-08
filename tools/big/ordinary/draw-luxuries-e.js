/* Ordinary: luxuries, part e — the porcelain and the crystal of the dining table, the gramophones and the music
 * boxes, the automaton, the games table, the chandeliers, the birdcage and the jewelled egg. Pixel art in text,
 * as in parts a to c: the same palette letters and the same "soft" tones (steam, music, sparks of light), which
 * go on after the outline. */
module.exports = (kit, add, H) => {
  const { C, K, hex } = kit;
  const { P, art } = H;

  /* ---------- the palette: one letter per tone ---------- */
  const BASE = {
    g: C.gold,
    G: hex('#d4b85a'),
    j: C.brass,
    J: hex('#6e5626'),
    s: P.CHROME,
    S: hex('#cdd0d2'),
    t: P.PEWTER,
    T: hex('#565860'),
    w: P.WALNUT,
    W: hex('#7a5c44'),
    x: hex('#3e2c20'),
    v: hex('#5c3a5a'), // faded plum velvet
    V: hex('#7a5478'),
    r: hex('#6e2630'), // oxblood, garnet, port
    R: hex('#93393e'),
    q: hex('#4a1a22'),
    a: C.glass,
    A: C.glassLight,
    i: hex('#c4d2d0'), // crystal, ice
    o: hex('#a86a2a'), // amber
    O: hex('#c8963e'),
    p: hex('#d8d2c2'), // pearl, porcelain
    Q: hex('#a8a296'),
    b: P.BLACKP,
    B: hex('#3a3742'),
    u: C.paper,
    U: hex('#a39a82'),
    l: hex('#263a30'), // bottle green
    L: hex('#3e5a48'),
    n: hex('#2c3e6e'), // cobalt
    N: hex('#465a8c'),
    f: C.white,
    k: K,
    '*': hex('#f4f0e2'), // the glint
    /* soft tones, put on after the outline */
    '~': hex('#b4b4ae'), // steam
    ':': hex('#84848a'),
    '^': C.bone, // music
    '%': hex('#e6e0b4'), // a spot of thrown light
    '!': C.ash, // a stir of movement
  };
  const SOFT = '~:^%!';

  /** One picture: lines of pixel art (put at 1, 1). Soft letters go on after shade and outline. */
  const pic = (c, p, pal) => {
    const hard = {},
      soft = {};
    for (const k of Object.keys(pal)) (SOFT.includes(k) ? soft : hard)[k] = pal[k];
    art(c, 1, 1, p, hard);
    if (!p.some((l) => [...l].some((ch) => SOFT.includes(ch)))) return;
    c.shade();
    c.outline();
    art(c, 1, 1, p, soft);
    return false;
  };
  const size = (p) => [Math.max(...p.map((l) => l.length)) + 2, p.length + 2];
  /** A thing from its four pictures in text: f, s (left out: round), u, su. Sizes follow the pictures. */
  const thing = (slug, colours, v) => {
    const pal = { ...BASE, ...colours },
      [w, h] = size(v.f),
      d = { w, h, f: (c, used) => pic(c, used ? v.u : v.f, pal), us: size(v.u) };
    if (v.s) {
      const [sw, sh] = size(v.s);
      Object.assign(d, { s: (c, used) => pic(c, used ? v.su : v.s, pal), sw, sh, sus: size(v.su) });
    }
    add(slug, d);
  };
  /** Left halves made whole: every line followed by its mirror image. */
  const sym = (lines) => lines.map((l) => l + [...l].reverse().join(''));

  /* ---------- porcelain and crystal ---------- */
  thing(
    'dinner-plates-gilt-stack',
    { E: hex('#5a7a4c') },
    {
      f: ['pppp.ppp', 'nGnnGnnG', 'pppppppQ', 'nGnnGnnG', '.QppppQ.'],
      u: ['....nnn.', '..nnpGpn', '.nGpREpn', '.npERpGn', '.npGpnn.', '..nnn...', '........', 'pppp.ppp', 'nGnnGnnG', 'pppppppQ', '.QppppQ.'],
    },
  );
  thing(
    'porcelain-tureen-blue',
    {},
    {
      f: ['....n....', '..ppppp..', '.pnpnpnp.', 'nnpppppnn', '.pnpnpnQ.', '..pppQQ..', '.nnnnnnn.'],
      s: ['..n..', '.ppp.', 'pnpnp', 'ppnpQ', '.pnQ.', '.ppQ.', 'nnnnn'],
      u: ['..~......', '.:....s..', '..~..s...', '....s....', 'npooSoopn', '.pnpnpnQ.', '..pppQQ..', '.nnnnnnn.'],
      su: ['.~...', '..:..', '.~.s.', '..s..', 'pooSQ', 'ppnpQ', '.pnQ.', '.ppQ.', 'nnnnn'],
    },
  );
  thing(
    'teapot-gilt-dragon',
    {},
    {
      f: ['...g....', '..RRr...', 'r.RgGrqq', '.rGrgr.q', '.RrGgrq.', '..qqqq..'],
      s: ['..g..', '.RRr.', 'RgRGr', 'RrkRr', 'RGrgr', '.qqq.'],
      u: ['.....g...', '...RRRrqq', '..RgGrr.q', '.rGrgrrq.', 'rrRGgr...', 'o..qq....', 'o.~......', 'o:.......'],
      su: ['.~...', '..:..', '..g..', '.RRr.', 'RgRGr', 'RroRr', 'RGogr', '.qoq.'],
    },
  );
  thing(
    'crystal-glasses-tray',
    {},
    {
      f: ['iAi.iAi.iRi', 'i*iaiAiaiAi', '.i.a.i.a.i.', '.i.a.i.a.i.', 'iiiaiiiaiii', 'sSSSSSSSSSt'],
      s: ['.iAiAi.', 'iAi*iAi', '.iaiai.', '.i.a.i.', 'iiaiaii', 'sSSSSSt'],
      u: ['iAi.iAi.iRi', 'rRrqrRrqr*r', '.r.q.r.q.r.', '.i.a.i.a.i.', 'iiiaiiiaiii', 'sSSSSSSSSSt'],
      su: ['.iAiAi.', 'rRr*rRr', '.rqrqr.', '.i.a.i.', 'iiaiaii', 'sSSSSSt'],
    },
  );
  thing(
    'rose-bowl-cut-glass',
    {},
    {
      f: ['.sTsTs.', 'iAiAiAa', 'AiAiAia', '.AiAia.', '..iaa..'],
      u: ['.rR.Rr...', 'rRrqRrR..', '.LrRrL...', 'iAiAiAa..', 'AiAiAia..', '.AiAia...', '..iaa...R'],
    },
  );
  thing(
    'chocolate-pot-porcelain',
    {},
    {
      f: ['..W..', '..W..', '.gpg.', '.ppQ.', 'ppgpQ', '.pGpQ', '.pgGQ', '.pppQ'],
      s: ['..W...', '..W...', '.gpg..', '.ppQ..', '.pTQWW', '.pGQ..', '.pgQ..', '.ppQ..'],
      u: ['.!W!..', '..W...', '..gpg.', '..ppQ.', '.ppgpQ', 'x.pGpQ', 'x.pgGQ', 'x.pppQ'],
      su: ['.!W!..', '..W...', '.gpg..', '.ppQ..', '.pxQWW', '.pxQ..', '.pxQ..', '.pxQ..'],
    },
  );

  /* ---------- the gramophones and the music boxes ---------- */
  thing(
    'gramophone-walnut-wooden-horn',
    {},
    {
      f: [
        '..WWWWW........',
        '.WxxxxxWW......',
        'WxxxxxxxwW.....',
        'WxxxxxxxxwW....',
        'WwxxxxxxwWw....',
        '.WwxxxxwWwW....',
        '..WWwwwWxWw....',
        '...wWwWxWw.....',
        '....wWwWw......',
        '.....wWww......',
        '......wWw......',
        '...sjjjww......',
        '.bbbBbbbbbbb...',
        'WWWWWWWWWWWWWW.',
        'wWwwwwwwwwwwwxj',
        'wwxxxxxxxxxwwxj',
        'wwwwwwwwwwwwwx.',
        'xxxxxxxxxxxxxx.',
      ],
      s: [
        '...WwWwWw...',
        '..wWxxxxwW..',
        '.WwxxxxxxWw.',
        '.wxxxxxxxxW.',
        'WwxxxqqxxxwW',
        'wWxxqqqqxxWw',
        'WwxxqqqqxxwW',
        '.WxxxqqxxxW.',
        '.wWxxxxxxWw.',
        '..WwxxxxwW..',
        '...wWwWwW...',
        '.....ww.....',
        '.bbbbBbbbbb.',
        'WWWWWWWWWWWW',
        'wWwwwwwwwwwx',
        'wwxxxxxxxwwx',
        'wwwwwwwwwwwx',
        'xxxxxxxxxxxx',
      ],
      u: [
        '.^..............',
        '.^...^..........',
        '^^..^^.WWWWW....',
        '..^...WxxxxxWW..',
        '..^..WxxxxxxxwW.',
        '.^^..WxxxxxxxxwW',
        '.....WwxxxxxxwWw',
        '......WwxxxxwWwW',
        '.......WWwwwWxWw',
        '........wWwWxWw.',
        '.........wWwWw..',
        '..........wWww..',
        '...........wWw..',
        '........sjjjww..',
        '......bBbb*bbBbb',
        '.....WWWWWWWWWWW',
        '.....wWwwwwwwwwx',
        '.....wwxxxxxxwwx',
        '.....wwwwwwwwwwx',
        '.....xxxxxxxxxxx',
      ],
      su: [
        '.....^......',
        '.^...^......',
        '.^..^^......',
        '^^.WwWwWw...',
        '..wWxxxxwW..',
        '.WwxxxxxxWw.',
        '.wxxxxxxxxW.',
        'WwxxxqqxxxwW',
        'wWxxqqqqxxWw',
        'WwxxqqqqxxwW',
        '.WxxxqqxxxW.',
        '.wWxxxxxxWw.',
        '..WwxxxxwW..',
        '...wWwWwW...',
        '.....ww.....',
        '.bB*bbbbBbb.',
        'WWWWWWWWWWWW',
        'wWwwwwwwwwwx',
        'wwxxxxxxxwwx',
        'wwwwwwwwwwwx',
        'xxxxxxxxxxxx',
      ],
    },
  );
  thing(
    'gramophone-portable-case',
    { n: hex('#3c4a66'), N: hex('#52607c'), M: hex('#2a3448'), c: hex('#b4a888'), e: hex('#8c8268') },
    {
      f: ['....bbbb....', '...b....b...', 'NNNNNNNNNNNN', 'nnsnnnnnnsnn', 'MMMMMMMMMMMM', 'nnnnnNnnnnnn', 'nNnnnnnnnnnn', 'MnnnnnnnnnnM'],
      s: ['.bb....', '.bb....', 'NNNN...', 'nnnn...', 'MMMMss.', 'nnnn.s.', 'nNnn.W.', 'nnnM...'],
      u: [
        'NNNNNNNNNNNN..',
        'nccccccccccn..',
        'ncceeeeccccn..',
        'ncexxxxecccn..',
        'ncceeeecccsn..',
        'ncccccccsscn..',
        'n.bBbbbsbb.n..',
        'nbbbbRRbbbbn..',
        'NNNNNNNNNNNN..',
        'nnsnnnnnnsnnss',
        'nNnnnnnnnnnn.s',
        'MnnnnnnnnnnM.W',
      ],
      su: ['Nn.....', 'nc.....', 'nc.....', 'nc.....', 'nc..s..', 'nc.s...', 'nbBsbb.', 'NNNNN..', 'nnnnnss', 'nNnnn.s', 'nnnnM.W'],
    },
  );
  thing(
    'singing-bird-box',
    { 1: hex('#6a8a9c'), E: hex('#5a7a4c'), 4: hex('#3e6a62'), 5: hex('#93393e') },
    {
      f: ['.GGG.', 'g1E1J', 'gE11J', 'GgggJ'],
      s: ['.GG..', 'g11J.', 'ggGJs', 'GggJ.'],
      u: ['.!.GG.', '.4.gJ.', 'O44gJ.', '.5.GJ.', 'g1E1J.', 'gE11J.', 'GgggJ.'],
      su: ['.4.G.', 'O44g.', '.5.g.', 'g11J.', 'ggGJs', 'GggJ.'],
    },
  );
  thing(
    'cylinder-music-box-rosewood',
    { m: hex('#5a2a26'), M: hex('#74382e') },
    {
      f: ['MMMMMMMMMMMM.', 'mmOmmOOmmOmm.', 'mmmmmmmmmmmmj', 'mMmmmmmmmmmmj', 'mmmmmmmmmmmm.', 'xxxxxxxxxxxx.'],
      s: ['MMMMMM', 'mmmmmm', 'mmjjmm', 'mmjjmm', 'mmmmmm', 'xxxxxx'],
      u: [
        '...^.........',
        '...^....^....',
        '..^^...^^....',
        'MMMMMMMMMMMM.',
        'muuuuuuuuuum.',
        'muUuUuUuUuum.',
        'mmmmmmmmmmmm.',
        'AgGgG*gGgGgA.',
        'sSsSsSsSsSsS.',
        'mmOmmOOmmOmmj',
        'mMmmmmmmmmmmj',
        'xxxxxxxxxxxx.',
      ],
      su: ['...^..', '...^..', '..^^..', 'Mm....', 'mu....', 'mu....', 'mAgG*A', 'mmmmmm', 'mmjjmm', 'mmjjmm', 'xxxxxx'],
    },
  );

  /* ---------- the automaton ---------- */
  thing(
    'automaton-monkey-violinist',
    { m: hex('#5a4030'), M: hex('#745640'), F: hex('#b8946a'), h: hex('#8a8474') },
    {
      f: ['.mMMm..', 'mkFkm..', '.FFF...', 'RRooRu.', 'rRoRur.', 'rRRurr.', '.m..m..', 'vVVVVv.', 'vvvvvv.'],
      s: ['..mMm.', '.Fkmm.', '.FFmm.', 'xooRR.', '.uRRr.', 'u.RRr.', '..m.m.', 'vVVVVv', 'vvvvvv'],
      u: [
        '..^.....',
        '..^..^..',
        '.^^.^^..',
        '..mMMm..',
        '.mkFkm..',
        '..FFF..u',
        '.RRooRu.',
        '.rRoRur.',
        '.rRRrrr.',
        '..m..m..',
        '.vVVVVv.',
        '.vvvvvv.',
      ],
      su: ['.^.....', '.^..^..', '^^.^^..', '.mMm...', 'Fkmm...', 'FFmm...', 'xooRRu.', '..RRu..', '..RRr..', '..m.m..', 'vVVVVv.', 'vvvvvv.'],
    },
  );

  /* ---------- the games table ---------- */
  thing(
    'chess-set-ebony-ivory',
    { y: hex('#c8b888'), Y: hex('#dcd0a4'), e: hex('#5a5262'), E: hex('#7e7688') },
    {
      // four pieces only, a king and a pawn a side, standing apart
      f: ['.Y..........E.', 'YYy........EEe', '.Y...Y..E...E.', '.y...y..e...e.', 'Yyy.Yyy.Eee.Eee', 'YeYeYeYeYeYeYeY', 'xwwwwwwwwwwwwwx'],
      s: ['.Y......E.', 'YYy....EEe', '.Y..Y...E.', '.y..y...e.', 'YeYeYeYeYe', 'xwwwwwwwwx'],
      u: ['............E..', '...........EEe.', '.E..Y.......E..', '.e..y.Y...Y.e..', 'Eee.y.YyyyY.Eee', 'YeYeYeYeYeYeYeY', 'xwwwwwwwwwwwwwx'],
      su: ['........E.', '.......EEe', '.E......E.', '.e.Y..Y.e.', '.e.YyyY.e.', 'YeYeYeYeYe', 'xwwwwwwwwx'],
    },
  );
  thing(
    'backgammon-board-inlaid',
    { e: hex('#2e4438') },
    {
      f: ['WWWWWWWWWW', 'wiwwwwwwiw', 'wwwiAAiwww', 'wwwwiiwwww', 'wiwwjjwwiw', 'xxxxxxxxxx'],
      s: ['Ww', 'wx', 'wj', 'wx', 'wx', 'xx'],
      u: [
        '.....f...f....',
        '..............',
        'WWWWWWWWWWWWWW',
        'wieReiwwReieRw',
        'wpebeewweeeepw',
        'weeeeewweepeew',
        'wReieRwwieRebw',
        'xxxxxxxxxxxxxx',
      ],
      su: ['...f..f...', '..........', '.p..b..p..', 'WwwwwwwwwW', 'xxxxxxxxxx'],
    },
  );
};
