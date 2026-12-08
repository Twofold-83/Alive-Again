/* Ordinary: luxuries, part a — jewels and their boxes, scent and the dressing table, champagne and decanters.
 * Small precious things: pixel art in text, gold, silver, crystal and velvet in the muted palette, and one bright
 * pixel for a glint. Mist, vapour and glow are "soft": put on after the outline, so they do not get one. */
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

  /* ---------- jewels and their boxes ---------- */
  thing(
    'jewellery-box-velvet-tiers',
    {},
    {
      f: ['jWWWWWj', 'wwwwwww', 'xxxxxxx', 'wwwkwww', 'jwwwwwj'],
      s: ['WWWj', 'wwww', 'xxxx', 'wwww', 'wwwj'],
      u: [
        '...jWWWWWj...',
        '...wvvvvvw...',
        '...wvVvvvw...',
        '...wvvvvvw...',
        '.G*.wwwww....',
        'vvvvwwwwwQ*Q.',
        'wwwwxxxxxvvvv',
        '...wwwkwwwwww',
        '...jwwwwwj...',
      ],
      su: ['......Wj', '......vw', '......vw', '..*...vw', '.gvvwwww', 'vvvwwwww', 'wwwwwwww', '..wwwwww', '..wwwwwj'],
    },
  );
  thing(
    'ring-box-red-velvet',
    {},
    {
      f: ['.RR.', 'gggg', 'rrrq'],
      s: ['.RR..', 'ggggJ', 'rrrq.'],
      u: ['.RR.', 'RuuR', 'RuuR', '.*g.', 'gggg', 'rrrq'],
      su: ['....R', '...Ru', '.*.Ru', 'gggg.', 'rrrq.'],
    },
  );
  thing(
    'parure-in-open-case',
    { n: C.navy, N: hex('#3a4468'), d: hex('#1c2238'), h: hex('#8a6e2c') },
    {
      f: ['.nnnnnnnn.', 'nNNNNNNNNn', 'nNNNNNNNNn', 'nnnnnnnnnn', 'ddddggdddd', 'dddddddddd'],
      s: ['.nnnn.', 'nNNNNn', 'nNNNNn', 'nnnnnn', 'gddddd', 'dddddd'],
      u: ['nnnnnnnnnn', 'nuuuuuuuun', 'nuuuuuuuun', 'nuuuuuuuun', 'nnnnnnnnnn', 'nuhuuuuhun', 'nuhuRruhun', 'nuurhhruun', 'nuuu*ruuun', 'ddddggdddd'],
      su: ['......un', '......un', '.....un.', '.r*r.un.', 'nNNNNnn.', 'gddddd..'],
    },
  );
  thing(
    'necklace-on-velvet-bust',
    { B: hex('#3c3844'), b: hex('#2a2730'), M: hex('#5a5560') },
    {
      f: ['..B..', '..B..', '.pBp.', 'BBsBB', 'BBBBb', '.BBb.', '..w..', '.wWw.'],
      s: ['..B.', '..B.', '.pp.', 'BsBB', 'BBBb', '.BBb', '.w..', 'wWw.'],
      u: ['..M..', '..M..', '.*Bp.', 'MMSBB', 'MBBBb', '.MBb.', '..W..', '.WWw.'],
      su: ['..M.', '..M.', '.*p.', 'MSBB', 'MBBb', '.MBb', '.W..', 'WWw.'],
    },
  );
  thing(
    'cameo-brooch-oval',
    { c: hex('#6a442e') },
    {
      f: ['.gg.', 'gpcg', 'gppg', 'gcpg', '.gg.'],
      s: ['g.', 'Gs', 'gs', 'gs', 'g.'],
      u: ['.*g...', 'Gpcg..', 'gppg..', 'gcpgs.', '.gg..s'],
      su: ['g...', 'Gs..', 'g.s.', 'g..s', 'g...'],
    },
  );
  thing(
    'jet-mourning-brooch',
    { B: hex('#3c3a48'), h: hex('#5a3c26'), H: hex('#8a6240') },
    {
      f: ['.BbB.', 'BThbb', 'bhHhB', 'BbhbB', '.bBb.'],
      s: ['.bBb.', 'Bbbbb', '.sss.'],
      u: ['.BbB...', 'BThbb..', 'bhkHhH.', 'BbhbB.h', '.bBb..H'],
      su: ['.bBb.', 'Bbbbb', '.s.b.', '...b.'],
    },
  );
  thing(
    'spider-brooch-jewelled',
    { '^': hex('#7a2424'), E: hex('#c0403a') },
    {
      f: ['t...t', '.tpt.', 'ttrtt', '.trt.', 't...t'],
      s: ['.trt.', 't.r.t', 't...t'],
      u: ['.t...t', '^.tpt.', '.tt*tt', '.tEt.^', 't...t.'],
      su: ['.^...', '.t*t.', 't.E.t', 't...t'],
    },
  );
  thing(
    'jewel-casket-silver-gilt',
    { 1: hex('#3e5670'), 2: hex('#8a3a34'), 3: hex('#4a6a4c') },
    {
      f: ['.GggggJ.', 'GggggggJ', 'ssssssss', 'g1g22g3j', 'gggggggj', 'j......j'],
      s: ['.Ggj.', 'Ggggj', 'sssss', 'sg1gj', 'ggggj', 'j...j'],
      u: ['.GssssJ.', 'GssssssJ', 'GssssssJ', '.*1g2*..', 'gg3G*g1j', 'ssssssss', 'g1g22g3j', 'gggggggj', 'j......j'],
      su: ['.....Gj', '.....sj', '.*2..sj', '1G*g.sj', 'sssssj.', 'sg1gj..', 'ggggj..', 'j...j..'],
    },
  );
  thing(
    'watch-winder-box',
    { D: hex('#232c32'), '^': hex('#3e7a48'), E: P.LEDG, e: hex('#2c4a32') },
    {
      f: ['BBBBBB', 'BDxxDb', 'BuSsub', 'BDxxDb', 'bbbbeb'],
      s: ['BBBB', 'ABbb', 'ABbb', 'ABbb', 'bbbb'],
      u: ['BBBBBB', 'BDDxub', 'BuSsDb', 'BuxDDb', 'bbbbEb', '....^.'],
      su: ['.BBBB', '.ABbb', '.ABbb', '^ABbb', '^Ebbb'],
    },
  );
  thing(
    'jewel-safe-green-iron',
    { E: hex('#2f5040'), e: hex('#223a2e'), I: C.iron },
    {
      f: ['IEEEEEEE', 'EggggggE', 'EgEEEEgE', 'EgEOoEgE', 'EgEooEgE', 'EgEEEEgE', 'EgEjjEgE', 'EgEEEEgE', 'EggggggE', 'eeeeeeeI'],
      s: ['IEEEEEE', 'EEEEEEE', 'EggggEE', 'EgEEgEE', 'EgEEgEE', 'EgEEgEE', 'EgEEgEE', 'EggggEE', 'EEEEEEE', 'eeeeeeI'],
      u: [
        'eeeeeeIEEEEEEE',
        'eEEEEeEkkkkkkE',
        'eEEEEeEkRrkpkE',
        'eEEEEeEvvvvpvE',
        'eEjjEeEkkkkpkE',
        'eEEEEeEkNNkkkE',
        'eEEEEeEvvvvvvE',
        'eEEEEeEkGkuukE',
        'eeeeeeEvvvvvvE',
        '......eeeeeeeI',
      ],
      su: [
        '.....IEEEEEE',
        'eEEEEEEEEEEE',
        'eEEEEEggggEE',
        'eEEpEEgEEgEE',
        'eEEpEEgEEgEE',
        'eEE.EEgEEgEE',
        'eEEEEEgEEgEE',
        'eEEEEEggggEE',
        'eEEEEEEEEEEE',
        '.....eeeeeeI',
      ],
    },
  );

  /* ---------- scent and the dressing table ---------- */
  thing(
    'perfume-bottle-faceted',
    {},
    {
      f: ['.i.', '.A.', 'iAa', 'AOo', 'AoO', 'aoa'],
      s: ['i.', 'A.', 'iA', 'Oo', 'oO', 'ao'],
      u: ['.i.', '.A.', '...', '.~.', ':..', 'iia', 'AOo', 'AoO', 'aoa'],
      su: ['i.', 'A.', '..', '.~', ':.', 'ia', 'Oo', 'oO', 'ao'],
    },
  );
  thing(
    'perfume-atomiser-bulb',
    { E: hex('#b88a8c'), e: hex('#946468'), c: hex('#c9b8a6') },
    {
      f: ['gg...', '.gxx.', '.E..x', 'EeE.x', 'eEe.c', 'EeE.c'],
      s: ['.g.', '.G.', '.E.', 'EeE', 'eEc', 'EeE'],
      u: ['~..:gg...', '.:~..gxx.', '~....E..x', '....EeE.x', '....eEe.x', '....EeE.c'],
      su: ['~...:', '..g..', ':.G.~', '..E..', '.EeE.', '.eEc.', '.EeE.'],
    },
  );
  thing(
    'perfume-flacon-black-deco',
    { '^': hex('#8a6aa0'), '%': hex('#5e4a74'), v: hex('#6a4a84') },
    {
      f: ['iAi', '.A.', '.B.', 'BBb', 'BBb', 'Bvb'],
      s: ['A.', 'A.', 'B.', 'Bb', 'Bb', 'vb'],
      u: ['.^....', '^.....', '.^%...', '..^...', '.^....', '.B....', 'BBb...', 'BBb..i', 'Bvb.Ai'],
      su: ['..^', '.%.', '^..', '.^.', 'B..', 'Bb.', 'Bb.', 'vb.'],
    },
  );
  thing(
    'perfume-tray-mirrored',
    { E: hex('#b88a8c'), e: hex('#946468') },
    {
      f: ['.i...g..i.', '.O.g.A..B.', 'gOoEeAa.Bg', 'jSsSSs*SSj'],
      s: ['.ig..', '.OAi.', 'gOEBg', 'jSsSj'],
      u: ['.i........', '.O........', '.Oo.......', '.....g..i.', '...g.A..B.', 'g..EeAa.Bg', 'jOoSSs*SSj'],
      su: ['.i...', '.O...', '.O...', '..gi.', '..AB.', 'g.EBg', 'jOsSj'],
    },
  );
  thing(
    'vanity-set-silver',
    { u: hex('#b9af98'), U: hex('#8f8672') },
    {
      // a hand mirror, a brush with its bristles up, a comb: three shapes apart on the lace
      f: ['.SSS.............', 'SaAaS..SSS.......', 'SAaaS..SttS......', 'SaaaS..StTS.SSSSS', '.SSS...SSSS.sssss', '..s.....ss..t.t.t', '..s.....ss..t.t.t', 'uUuUuUuUuUuUuUuUu'],
      s: ['.S......', 'SAS.SS..', 'SaS.St.S', '.S..SS.s', '.s...s.t', '.s...s.t', 'uUuUuUuU'],
      u: [
        '.SSS.............',
        'S*paS............',
        'SppaS............',
        'SapaS............',
        '.SSS.............',
        '..s....SSS.......',
        '..s....SttS......',
        '.......StTS.SSSSS',
        '.......SSSS.sssss',
        '........ss..t.t.t',
        '........ss..t.t.t',
        'uUuUuUuUuUuUuUuUu',
      ],
      su: ['.S......', 'S*S.....', 'SpS.....', '.S......', '.s..SS..', '.s..St.S', '....SS.s', '.....s.t', '.....s.t', 'uUuUuUuU'],
    },
  );
  thing(
    'powder-jar-swansdown',
    { E: hex('#b88a8c'), e: hex('#946468'), D: hex('#d0a8a6') },
    { f: ['.ff.', 'ffpQ', 'EDEe', 'eEEe'], u: ['..ff..', '.ffpQ.', '~.:.~.', '.~.~.:', '.EppE.', '.EDEe.', '.eEEe.'] },
  );
  thing(
    'bath-salts-crystal-jar',
    { v: hex('#7a6a98'), V: hex('#9a8cb4'), '^': hex('#9a8cb4') },
    { f: ['.i.', 'iAa', 'AvV', 'AVv', 'aAa'], u: ['.aAAi....', '.AvVvV.^.', 'iaAAiVv.^'] },
  );

  /* ---------- champagne and decanters ---------- */
  thing(
    'champagne-bottle-foil',
    {},
    { f: ['.G.', '.j.', '.g.', '.l.', 'Lll', 'Luu', 'Luu', 'Lll'], u: ['.~.', '.f.', 'fff', 'fg.', '.gf', '.l.', 'Lll', 'Luu', 'Luu', 'Lll'] },
  );
  thing(
    'champagne-ice-bucket-silver',
    {},
    {
      f: ['...G.', '...g.', '..l..', 'uuli.', 'SuSSs', 'TuSsT', '.Sst.', '.sst.'],
      s: ['..G..', '..g..', '..l..', '.iluu', 'SSSus', 'SsTus', '.sTt.', '.sst.'],
      u: ['..~f~', '...f.', '...gf', '..l..', 'uul*.', 'SuSSs', 'TuSsT', '.Sst.', '.sst.'],
      su: ['.~f~.', '..f..', '.fg..', '..l..', '.*luu', 'SSSus', 'SsTus', '.sTt.', '.sst.'],
    },
  );
  thing(
    'champagne-coupe-tower',
    { Y: hex('#d6c684'), y: hex('#b8a45e') },
    {
      f: [
        '......iAa......',
        '.......A.......',
        '......aAa......',
        '....iAa.iAa....',
        '.....A...A.....',
        '....aAa.aAa....',
        '..iAa.iAa.iAa..',
        '...A...A...A...',
        '..aAa.aAa.aAa..',
        'iAa.iAa.iAa.iAa',
        '.A...A...A...A.',
        'aAa.aAa.aAa.aAa',
      ],
      s: [
        '...iAa...',
        '....A....',
        '...aAa...',
        '..iAiAa..',
        '...A.A...',
        '..aAaAa..',
        '.iAiAiAa.',
        '..A.A.A..',
        '.aAaAaAa.',
        'iAiAiAiAa',
        '.A.A.A.A.',
        'aAaAaAaAa',
      ],
      u: [
        '.......Y.......',
        '.......Y.......',
        '.......y.......',
        '......YYy......',
        '......YAY......',
        '......aAa......',
        '....YYy.YYy....',
        '....YA..YAY....',
        '....aAa.aAa....',
        '..YYy.iYy.YYa..',
        '...AY..A..YA...',
        '..aAa.aAa.aAa..',
        'iAa.iYa.iYa.iAa',
        '.A...A...A...A.',
        'aAa.aAa.aAa.aAa',
      ],
      su: [
        '....Y....',
        '....Y....',
        '....y....',
        '...YYy...',
        '...YAY...',
        '...aAa...',
        '..YYYYy..',
        '..YA.AY..',
        '..aAaAa..',
        '.iYYiYYa.',
        '..A.A.A..',
        '.aAaAaAa.',
        'iAiYiAiAa',
        '.A.A.A.A.',
        'aAaAaAaAa',
      ],
    },
  );
  thing(
    'whisky-decanter-crystal',
    {},
    {
      f: ['.iA.', '.Aa.', '.ia.', 'iAAa', 'isuA', 'OoOo', 'oOoO'],
      s: ['.iA.', '.Aa.', '.ia.', 'aiAa', 'aisa', 'oOOo', 'oO*o'],
      u: ['....Aa..', '...iAAa.', '..isuAOa', '.iAAAOoO', 'ia.aOoO.', 'o...oO..', 'o.......', 'o.......'],
      su: ['iAAa', 'isuA', 'OoOo', 'oO*o', '.ia.', '.o..', '.o..'],
    },
  );
  thing(
    'cognac-snifter-balloon',
    { d: hex('#3a4a50') },
    { f: ['.AiA.', 'AdddA', 'aoOoa', '..A..', '.AAa.'], u: ['..AiA:', '.AddoA', '.adoOa', '..A...', '.AAa..'] },
  );
  thing(
    'port-ships-decanter',
    {},
    {
      f: ['.iAa.', '..A..', '..A..', '.ArA.', 'ArRra', 'rRrrq'],
      u: ['......a.', '....ArRa', '...ArRrq', '..AArrrq', '.AA..rq.', 'r.......', 'r.......', 'R.......'],
    },
  );
};
