/* Ordinary: luxuries, part b — the cellar and the drinks trolley, the grand table (caviar, oysters, lobster,
 * sweets, fruit) and smoking things. Pixel art in text, as in part a: the same palette letters and the same
 * "soft" tones for smoke, steam and glow, which go on after the outline. */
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
    p: hex('#d8d2c2'), // pearl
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

  /* ---------- the cellar, the jug and the bar ---------- */
  thing(
    'wine-bottle-cellar-dust',
    { D: hex('#7c7a78'), l: hex('#1e2c26'), L: hex('#2c4034'), c: hex('#a8855c'), u: hex('#a89c7e'), U: hex('#8a7a5a') },
    { f: ['.r.', '.q.', '~l.', '.l.', 'DDl', 'LUu', 'LuU', 'Lll'], u: ['.....', 'rl...', 'rl...', '.l...', 'DDl..', 'LUu..', 'LuU..', 'Lll.c'] },
  );
  thing(
    'claret-jug-silver-mount',
    {},
    {
      f: ['..s..', 'sSSs.', '.SSss', '.AA.s', 'ArAAs', 'rRrA.', 'rRrr.', '.ss..'],
      s: ['.s.', 'sSs', '.S.', '.A.', 'ArA', 'rRr', 'rRr', '.s.'],
      u: ['...ssss..', '.sS.AA.s.', 'sSSAArRrs', '.SSArRrrs', '.s.......', '.r.......', '.r.......'],
      su: ['.sSs.', '.ArA.', '.rRr.', '.sSs.', '..r..', '..r..'],
    },
  );
  thing(
    'absinthe-fountain',
    { M: hex('#a8c0a0'), m: hex('#86a284') },
    {
      f: ['..s..', '.sSs.', 'AiAAa', 'iAAAa', 'AAAAa', '.aAa.', 'gsSsg', 'g.g.g', '..s..', '..s..', '..s..', '.sSs.'],
      s: ['..s..', '.sSs.', 'AiAAa', 'iAAAa', 'AAAAa', '.aAa.', '.gSsg', '.g..g', '..s..', '..s..', '..s..', '.sSs.'],
      u: [
        '.....s..',
        '....sSs.',
        '...AiAAa',
        '...iAAAa',
        '...AAAAa',
        '....aAa.',
        '..ggsSsg',
        '..g..g.g',
        '..i..s..',
        '.sp..s..',
        '.MM..s..',
        '.mM.sSs.',
      ],
      su: ['....s..', '...sSs.', '..AiAAa', '..iAAAa', '..AAAAa', '...aAa.', '.ggSsg.', '.g...g.', '.i..s..', 'sp..s..', 'MM..s..', 'mM.sSs.'],
    },
  );
  thing(
    'cocktail-shaker-chrome',
    {},
    { f: ['.S.', '.s.', 'SSs', 'S*s', 'Sst', 'Sst'], u: [':....S.', '....Ss.', '...SSs.', '..SiSs:', '.SiSt..', '.Sst...', '*.t..:.'] },
  );
  thing(
    'drinking-horn-silver',
    { H: hex('#6a5540'), h: hex('#46372c'), c: hex('#927a56'), Y: hex('#c8a84a'), d: hex('#2a2220') },
    {
      // the horn sags between mouth and tip like a crescent, on two silver legs
      f: ['Ss........s', 'sdc......hS', 'sHHc...hHh.', '.hHHsHHHh..', '..hhshhh...', '..s....s...'],
      s: ['.sSs.', 'sddds', 'sdhds', '.sss.', '.s.s.'],
      u: ['.......s.', '......hS.', '.....Hh..', '...cHHh..', '.scHHs...', 'sdHHh....', 'Ysh......', 'Y........', '.Y.......'],
      su: ['.sSs.', 'sYYYs', 'sYYYs', '.sYs.', '..Y..', '.Y...', '.Y...'],
    },
  );
  thing(
    'drinks-trolley-gilt',
    { g: hex('#a88a3c'), j: hex('#8a7030'), F: hex('#dcd8c8') },
    {
      f: [
        '..............',
        'j..S....l.....',
        'j.sS..o.l.....',
        'j..aA.o.L.Sss.',
        'j..aA.O.L.Sst.',
        'gggggggggggggg',
        'jAAAAAAAAAAAAj',
        'j............j',
        'j..r.l..o....j',
        'j..R.L..O.uu.j',
        'gggggggggggggg',
        'jAAAAAAAAAAAAj',
        '.T..........T.',
      ],
      s: [
        '.......',
        '..S.l..',
        'jjjjjjj',
        'j.aAL.j',
        'j.aAL.j',
        'ggggggg',
        'jAAAAAj',
        'j.....j',
        'j.r.o.j',
        'j.R.O.j',
        'ggggggg',
        'jAAAAAj',
        'T.....T',
      ],
      u: [
        '.~............',
        'j..S..........',
        'j.sS....l.....',
        'jF.aA.o.l.Sss.',
        'jF.aA.O.L.Sst.',
        'gggggggggggggg',
        'jAAAAAAAAAAAAj',
        'j............j',
        'j..r.l..o....j',
        'j..R.L..O.uu.j',
        'gggggggggggggg',
        'jAAAAAAAAAAAAj',
        '.T..........T.',
      ],
      su: [
        '...~...',
        '..S.F..',
        'jjjjFjj',
        'j.aAA.j',
        'j.aAA.j',
        'ggggggg',
        'jAAAAAj',
        'j.....j',
        'j.r.o.j',
        'j.R.O.j',
        'ggggggg',
        'jAAAAAj',
        'T.....T',
      ],
    },
  );

  /* ---------- the grand table ---------- */
  thing(
    'caviar-tin-on-ice',
    { N: hex('#5a6a7c'), n: hex('#44505e'), M: hex('#7a8a9a') },
    { f: ['..MNn...', 'i*NNni..', 'AiAiiA..', '.AAAa.pQ'], u: ['....p...', '...p....', '..bTb...', 'i*NNni..', 'AiAiiA..', '.AAAa.Mn'] },
  );
  thing(
    'oysters-on-silver-platter',
    { Y: hex('#c8b85a'), y: hex('#a89840') },
    {
      f: ['.Tp.Yy.Tp.', 'tpTiTptiTp', 'sSsSsSsSsS'],
      s: ['..Tp..', '.TpYT.', 'tpTiTp', 'sSsSsS'],
      u: ['.........s', '.Tp.y..Ts.', 'tpTiTTtTsT', 'sSsSsSsSsS'],
      su: ['..T...', '.tT.y.', 'TtTTtT', 'sSsSsS'],
    },
  );
  thing(
    'lobster-on-silver-salver',
    { E: hex('#b4532e'), e: hex('#8a3a24'), F: hex('#cc7a4a'), L: hex('#6a8a4a'), l: hex('#4a6a38') },
    {
      f: ['EE..FEEe..', '.EeEEeEeEE', 'EElLeLlLle', '.SsSSSSsS.'],
      s: ['EE..EE', '.eFEe.', 'lEkklL', '.SssS.'],
      u: ['EE..FEEe.....', '.EeEEpQpE..t.', 'EElLeLlLle.Tt', '.SsSSSSsS.t.t'],
      su: ['EE....', '.eFEe.', 'lEkklE', '.SssSE'],
    },
  );
  thing(
    'truffle-under-glass-cloche',
    { d: hex('#3a4a50'), b: hex('#2c2624'), B: hex('#463c36') },
    {
      f: ['..i..', '.AAa.', 'AbBAa', 'AbbBa', 'wWwwx'],
      u: ['..i....', '.AAa...', 'AdddA..', 'AdddA..', '.......', '.......', '.bB..s.', '.bbBsS.', 'wWwwxbb'],
    },
  );
  thing(
    'chocolate-box-heart',
    { u: hex('#c0a0a0'), c: hex('#5a3a28'), C: hex('#7a5238'), U: hex('#a08a6a') },
    {
      f: ['.R..r.', 'RRuurr', '.RRrr.', '..Rr..'],
      s: ['..uu..', 'RRRRrr', 'rrrrrq'],
      u: ['.R..r..r.', 'RcCcUrRur', '.CUcr.rr.', '..cr..r..'],
      su: ['.....r', 'cCUc.R', 'RRRRrR', 'rrrrqr'],
    },
  );
  thing(
    'macaron-tower-pastel',
    { P: hex('#c9a0a0'), M: hex('#a0bfa8'), L: hex('#b0a0c0'), x: hex('#4a3a34') },
    {
      f: ['..P..', '..M..', '.LPM.', '.PML.', '.MLP.', 'MLPML', 'PMLPM', 'LPMLP', 'MLPML', 'uuuuU'],
      u: ['..P..', '..M..', '.LPM.', '.PML.', '.MLP.', 'MLPML', 'PMLPx', 'LPMLP', 'MLPML', 'uuuuU.P'],
    },
  );
  thing(
    'roast-pheasant-platter',
    { F: hex('#8a6a44'), h: hex('#5a3c26'), W: hex('#c8d0d4'), N: hex('#4a6088'), v: hex('#5a3a5e'), V: hex('#7a5478'), c: hex('#d8c8a0') },
    {
      f: ['.......h.F', '..oOo.hFh.', '.oOOOooF..', 'vVoOoo.F..', 'WNWNWNWNWN'],
      s: ['.h.F.h', '.FhFh.', '.oOOo.', 'voOOoV', 'WNWNWN'],
      u: ['...s......', '...s...h.F', '..oso.hFh.', '.ocOOooF..', 'vVccco.F..', 'WNWNWNWNWN'],
      su: ['...s..', '.h.s.h', '.FhsF.', '.oOso.', 'vocOoV', 'WNWNWN'],
    },
  );
  thing(
    'silver-cloche-dome',
    { b: hex('#2c2624'), B: hex('#463c36') },
    {
      f: ['...Ss...', '..SSss..', '.S*Ssst.', '.SiSsst.', 'sSSSSsst'],
      u: ['...Ss...', '..SSss..', '.S*Ssst.', '.SiSsst.', '........', '..~.:...', '...~.~..', '..bBbb..', 'sSSSSsst'],
    },
  );
  thing(
    'candied-fruit-box',
    { y: hex('#9a9a4a'), Y: hex('#b8b05a'), v: hex('#5a3a4e'), O: hex('#c8823a'), u: hex('#d0c8b0'), U: hex('#a8a088') },
    {
      f: ['.y.....', 'yYvOvOv', 'uUuUuUu', 'wWwwwwx'],
      s: ['.y..', 'yYvO', 'uUuU', 'wwwx'],
      u: ['.....s.', '....s..', '...v...', '.y.....', 'yYvOkOv', 'uUuUuUu', 'wWwwwwx'],
      su: ['...s', '..s.', '..v.', '.y..', 'yYkO', 'uUuU', 'wwwx'],
    },
  );
  thing(
    'hothouse-pineapple-stand',
    { Y: hex('#d0b050') },
    { f: ['l.l', 'lLl', 'OoO', 'oOo', 'OoO', 'sSs', '.s.'], u: ['.YYY..', '.oOo..', '.OoOYO', 'sSsSss', '..s.lL'] },
  );
  thing(
    'honeycomb-silver-dish',
    { Y: hex('#c8a040'), y: hex('#a88030'), O: hex('#d8a838') },
    {
      f: ['.YyYy.', '.yYyY.', 'sSSSst'],
      s: ['.Yy.', '.yY.', 'sSst'],
      u: ['.....s.', '....s..', '.YyOs..', '.yYyYO.', 'sSSSstO', '......O'],
      su: ['...s.', '..s..', '.YO..', '.yYO.', 'sSst.'],
    },
  );

  /* ---------- smoking things ---------- */
  thing(
    'cigar-box-cedar',
    { c: hex('#9a6a44'), C: hex('#b88a5e'), x: hex('#6e4a30'), N: hex('#6a4630'), n: hex('#4e3222') },
    {
      f: ['guuuuug', 'cCCjCCc', 'ccccccx'],
      s: ['guug', 'cCCc', 'cccx'],
      u: ['guuuuug', 'cuUuUuc', 'cuuuuuc', 'ccccccc', 'NnNnkNn', 'cCCjCCc', 'ccccccx'],
      su: ['...g', '...u', '...u', '...c', 'NnNc', 'cCCc', 'cccx'],
    },
  );
  thing(
    'cigar-in-crystal-ashtray',
    { N: hex('#6a4630'), n: hex('#4e3222'), z: C.flame },
    {
      f: ['.TNNgNn.', 'iAiAAiAa', '.aAiAAa.'],
      s: ['..N..', 'iAiAa', '.aAa.'],
      u: ['.~......', ':.......', '.~......', '.:......', 'zTNNgNn.', 'iAiAAiAa', '.aAiAAa.'],
      su: ['..~..', '.:...', '..~..', '..:..', '..z..', 'iAiAa', '.aAa.'],
    },
  );
  thing(
    'humidor-mahogany',
    { m: P.MAHOGANY, M: hex('#7c4232'), n: hex('#40201a'), c: hex('#9a6a44'), N: hex('#6a4630') },
    {
      f: ['jMMgGmmj', 'mMmGpmmn', 'nnnnnnnn', 'mMmmmmmn', 'mmmjjmmn', 'jmmmmmnj'],
      s: ['jMMmj', 'mMmmn', 'nnnnn', 'mMmmn', 'mmmmn', 'jmmnj'],
      u: ['jmmmmmmj', 'mccccccn', 'mccccccn', 'jmmmmmmj', '.sS.....', 'cNnNnNnc', 'nnnnnnnn', 'mMmmmmmn', 'mmmjjmmn', 'jmmmmmnj'],
      su: ['....j', '....m', '....m', '....j', '.s..m', 'cNncn', 'nnnnn', 'mMmmn', 'mmmmn', 'jmmnj'],
    },
  );
  thing(
    'table-lighter-onyx',
    { E: hex('#3e6a52'), e: hex('#2c4e3c'), F: hex('#5a8a6c'), y: C.flameLight, z: C.flame },
    { f: ['.S.', 'SSs', 'FEe', 'EeE', 'eEe'], u: ['.y..', '.z..', '.kS.', 'SSsS', 'FEe.', 'EeE.', 'eEe.'] },
  );
  thing(
    'hookah-brass-tall',
    { c: hex('#8a4f36'), C: hex('#a8684a'), a: hex('#4a6a80'), A: hex('#6a8a9c'), z: C.flame, y: C.flameLight },
    {
      f: ['.cCc.', '.ccc.', '..j..', '.gGg.', '..g..', '..G..', '..g.v', '.gGgv', '..A.v', '.aAav', 'aAAAv', 'aAAav', 'vaaaV', 'VvVvj'],
      s: ['.cCc.', '.ccc.', '..j..', '.gGg.', '..g..', '..G..', '..g..', '.gVg.', '..v..', '.aVa.', 'aAvAa', 'aAVaa', '.ava.', '..j..'],
      u: [
        '..~..',
        '.:...',
        '..~..',
        '.zyz.',
        '.cCc.',
        '.ccc.',
        '..j..',
        '.gGg.',
        '..g..',
        '..G..',
        '..g.v',
        '.gGgv',
        '..A.v',
        '.aiav',
        'aAAiv',
        'aiAav',
        'vaaaV',
        'VvVvj',
      ],
      su: [
        '..~..',
        '...:.',
        '..~..',
        '.zyz.',
        '.cCc.',
        '.ccc.',
        '..j..',
        '.gGg.',
        '..g..',
        '..G..',
        '..g..',
        '.gVg.',
        '..v..',
        '.aVa.',
        'aivAa',
        'aAViA',
        '.ava.',
        '..j..',
      ],
    },
  );
};
