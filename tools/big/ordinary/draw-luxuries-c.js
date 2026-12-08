/* Ordinary: luxuries, part c — the pipe and the snuff box, the silver of the dining table, porcelain and crystal,
 * the gramophones and the music boxes, the games table. Pixel art in text, as in parts a and b: the same palette
 * letters and the same "soft" tones (steam, smoke, sugar, music), which go on after the outline. */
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
    f: C.white,
    k: K,
    '*': hex('#f4f0e2'), // the glint
    /* soft tones, put on after the outline */
    '~': hex('#b4b4ae'),
    ':': hex('#84848a'),
  };
  const SOFT = '~:^%';

  /** One picture: lines of pixel art (put at 1, 1), or a function. Soft letters go on after shade and outline. */
  const pic = (c, p, pal) => {
    if (typeof p === 'function') return p(c);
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

  /* ---------- the pipe and the snuff box ---------- */
  thing(
    'meerschaum-pipe-in-case',
    { c: P.LEATHER, C: P.LEATHERD, n: hex('#2c3658'), N: hex('#3e4a74'), M: hex('#dcc084'), z: C.flame },
    {
      f: ['cccccc', 'cNNNNc', 'cMNNNc', 'cOooxc', 'CCCCCC'],
      s: ['...Nc', '...Nc', '.M.Nc', 'ccccc', 'CCCCC'],
      u: ['.~....', ':.....', '.~....', 'MzO...', 'MkO..x', '.OOoo.'],
      su: ['.~.', ':..', '.~.', 'MzO', 'kOk', 'MOO', '.o.'],
    },
  );
  thing(
    'snuff-box-enamel',
    { 1: hex('#6a8a9c'), E: hex('#5a7a4c'), n: hex('#5a3a22'), N: hex('#7a5232') },
    { f: ['g1Eg', 'GggJ'], s: ['g1', 'GJ'], u: ['..~.', '.:..', '..n.', 'GGGg', 'nNnn', 'GggJ'], su: ['..G', '..g', 'nNg', 'GJ.'] },
  );

  /* ---------- the silver of the dining table ---------- */
  thing(
    'cutlery-canteen-open',
    { e: P.OAK, E: hex('#96744a'), d: hex('#5a4026') },
    {
      f: ['EEEEEEEEEE', 'eEeeeeeeed', 'dddddddddd', 'eEeejjeeed', 'eeeeeeeeed', 'deeeeeeeed'],
      s: ['EEEEEE', 'eEeeed', 'dddddd', 'eejjed', 'ejeejd', 'deeeed'],
      u: ['EEEEEEEEEE', 'eSLSLSLSLd', 'e*LSLLLSLd', 'eSLSLSLSLd', 'eLLLLLLLLd', 'dddddddddd', 'eSsSsSsSsd', 'eEeejjeeed', 'eeeeeeeeed', 'deeeeeeeed'],
      su: ['....Ed', '....Sd', '....Ld', '....Sd', '....Ld', 'sSsSLd', 'eejjed', 'ejeejd', 'deeeed'],
    },
  );
  thing(
    'silver-tea-service-tray',
    {},
    {
      // jug, pot and bowl of three heights with air between them
      f: [
        '.........S.........',
        '........SSs........',
        '.S.....SS*Ss.......',
        'SSs..s.SSSSsT......',
        'SSs..sSSSSSs.T..sSs',
        'Sst...SSSSSsT...SSt',
        '.s.....sSSs......s.',
        'SSsSSsSSsSSsSSsSSst',
        '.t...............t.',
      ],
      s: ['....S....', '...SSs...', '..SS*Ss..', '.SSSSSs..', '.SSTtSs.s', 'S.StTSs.St', 'Ss.sSs.sSt', 'SSsSSsSSst', '.t.....t.'],
      u: [
        '.....~.............',
        '......:....sS......',
        '.....~...sSSSs.T...',
        '.......sSS*SSSs.T..',
        '......sSSSSSSSsT...',
        '.....ss.sSSSs......',
        '.....s.............',
        '.....o.............',
        '.S...o.............',
        'SSs..o..........sSs',
        'SSs..o..........SSt',
        'Sst..o...........s.',
        'SSsSSOSSsSSsSSsSSst',
        '.t...............t.',
      ],
      su: ['..~......', '...:.....', '...sS....', '..sS*Ss..', '.sSSSSs..', '..sSSs...', '...o.....', '...o.....', 'S..o....S', 'Ss.o...sSt', 'SSsOSsSSst', '.t.....t.'],
    },
  );
  thing(
    'gravy-boat-silver',
    { n: hex('#5a3a22'), N: hex('#7a5232') },
    {
      f: ['S....T', 'SSSSsT', '.SSSs.', '.tsst.'],
      s: ['.S.s.', 'SSSSs', '.SSs.', '.tst.'],
      u: ['...ssT.', '.SSSSsT', 'SSSSs..', 'NSs....', 'n......', 'N......'],
      su: ['.S.s.', 'SSNSs', '.SnSs', '.tNt.', '..n..'],
    },
  );
  thing(
    'silver-epergne',
    { 1: hex('#5c3a5a'), 2: hex('#7a5478'), 3: hex('#93393e'), 4: hex('#c8963e'), 5: hex('#6a8a4c'), c: hex('#d8d2c2'), z: C.flame, y: C.flameLight },
    {
      f: [
        '....iAa....',
        '.....S.....',
        '.ss..S..ss.',
        's..s.S.s..s',
        's...sSs...s',
        'iA...S...Ai',
        'aa.s.S.s.aa',
        '..s.sSs.s..',
        '..iA.S.Ai..',
        '..aa.S.aa..',
        '....sSs....',
        '...sSSst...',
      ],
      s: ['..iAa..', '...S...', '.ssSss.', 's..S..s', 'iA.S.Ai', 'aasSsaa', '.s.S.s.', '.iASAi.', '.aaSaa.', '...S...', '..sSs..', '.sSSst.'],
      u: [
        '.....y.....',
        '.....z.....',
        '.....c.....',
        '....iAa....',
        '.....S.....',
        '.ss..S..ss.',
        's..s.S.s..s',
        '12..sSs..43',
        '21...S...35',
        'aa.s.S.s.aa',
        '..s.sSs.s..',
        '..34.S.12..',
        '..aa.S.aa..',
        '....sSs....',
        '...sSSst...',
      ],
      su: [
        '...y...',
        '...z...',
        '...c...',
        '..iAa..',
        '...S...',
        '.ssSss.',
        '12.S.43',
        '21.S.35',
        'aasSsaa',
        '.s.S.s.',
        '.34S12.',
        '.aaSaa.',
        '...S...',
        '..sSs..',
        '.sSSst.',
      ],
    },
  );
  thing(
    'silver-sugar-castor',
    { '^': hex('#e4dfd0') },
    { f: ['.S.', 'sTs', '.S.', 'SSs', 'S*s', '.t.'], u: ['...t.', '..SSs', '.S*s.', '.Ss..', 'sT...', '.S...', '^.~..', '.^...', '^..^.'] },
  );
  thing(
    'coffee-pot-georgian',
    { n: hex('#3a2418'), b: hex('#4a3c3a') },
    {
      f: ['...s...', '..sSs..', '...Ssb.', 'S..Ss.b', 's.SSSsb', '.sS*Ss.', '..SSSs.', '...ts..'],
      s: ['..s..', '.sSs.', '.sSs.', '.sTs.', 'sSSss', 'sSSst', '.sst.', '..t..'],
      u: ['..s.......', '.sSs.bb...', '..SSs..b..', '..SSSsb...', '.sS*SSs...', 'S.sSSSs...', 'S...sSt...', 'n.~..t....', 'n:........', 'n.~.......'],
      su: ['.~...', '..:..', '.~...', '..s..', '.sSs.', '.sSs.', '.sTs.', 'sSnss', 'sSnst', '.sst.', '..t..'],
    },
  );
  thing(
    'cruet-set-silver',
    {},
    {
      f: ['.sSs.', 'is.si', 'OSsSr', 'OAsAr', 'tsSst'],
      s: ['.s.', 'isi', 'OsS', 'OsA', 'tSt'],
      u: ['......i', '.sSs.r.', 'is.sr..', 'OSsS...', 'OAsA...', 'tsSst..'],
      su: ['..i', '..r', '.sr', 'is.', 'Os.', 'Os.', 'tSt'],
    },
  );
  thing(
    'punch-bowl-silver-ladle',
    { 4: hex('#c8963e'), 5: hex('#6a8a4c') },
    {
      f: ['.......s..', '......s...', 'SSSSSsSSSs', 'TSS*SSSSsT', '.sSSSSSSt.', '...sSSt...', '..sSSSSt..'],
      u: ['........s.', '.......s..', '......s...', '...sRs....', '....s.....', 'SrR4rrR5rs', 'TSS*SSSSsT', '.sSSSSSSt.', '...sSSt...', '..sSSSSt..'],
    },
  );

  /* ---------- porcelain and crystal ---------- */
  thing(
    'teacup-gilt-porcelain',
    { E: hex('#c08a88') },
    {
      f: ['gggg.', 'pEppQ', '.pp..', 'UppU.'],
      s: ['gggg', 'pQQp', '.pp.', 'UppU'],
      u: ['.~...', '..:..', '.~...', 'gOOg.', 'pEppQ', '.pp..', 'UppU.'],
      su: ['.~..', '..:.', '.~..', 'gOOg', 'pQQp', '.pp.', 'UppU'],
    },
  );
};
