/* Ordinary: luxuries, part j — the chandeliers, the birdcage and the jewelled egg; gold in bars and in a chest,
 * the malachite casket and the orchid; the furs; the carpet, the robes and the luggage; the pen; and the living
 * luxuries: koi, a lemon tree, goldfish. Pixel art in text as in part e (the same palette letters and the same
 * "soft" tones, which go on after the outline); the trunk and the aquarium are built from shapes. */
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
    r: hex('#6e2630'), // oxblood, crimson gone dull
    R: hex('#93393e'),
    q: hex('#4a1a22'),
    a: C.glass,
    A: C.glassLight,
    i: hex('#c4d2d0'), // crystal
    o: hex('#a86a2a'), // amber, fox, goldfish
    O: hex('#c8823a'),
    p: hex('#d8d2c2'), // pearl, ermine, porcelain
    Q: hex('#a8a296'),
    b: P.BLACKP,
    B: hex('#3a3742'),
    u: C.paper,
    U: hex('#a39a82'),
    l: hex('#263a30'), // bottle green, leaves
    L: hex('#3e5a48'),
    n: hex('#2c3e6e'), // cobalt, indigo
    N: hex('#465a8c'),
    f: C.white,
    k: K,
    F: C.flameLight,
    E: C.flame,
    '*': hex('#f4f0e2'), // the glint
    /* soft tones, put on after the outline */
    '~': hex('#b4b4ae'), // mist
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

  /* ---------- the chandeliers ---------- */
  thing(
    'chandelier-crystal-drops',
    {},
    {
      f: [
        ...sym(['........J', '........j', '.......gG', '......iGg', '.....i..g', '.f..i.f.G', '.u.i..u.g', 'gGg..gGgG', '.g.iA.g.g', '.gJ..Jg.G']),
        'i.gggggGggGggggg.i',
        'A.i.i.iGGGGi.i.i.A',
        '..A.A.AgJJgA...A..',
        ...sym(['.......iG', '........i', '........A']),
      ],
      u: [
        ...sym(['%.......J', '........j', '..%....gG', '......iGg', '.F...i..g', '.*..i.F.G', '.O.i..*.g', 'gGg..gGgG', '.g.iA.g.g', '.gJ..Jg.G']),
        'i.gggggGggGggggg.i',
        '*.i.*.iGGGGi.*.i.A',
        '..A.A.AgJJgA...*..',
        ...sym(['.%.....iG', '....%...i', '%.......*']),
      ],
    },
  );
  thing(
    'chandelier-gilt-candles',
    {},
    {
      f: sym([
        '.......J',
        '.......j',
        '.......J',
        '...p..gG',
        '...p.pGg',
        '...u.uJg',
        '..gGgGgG',
        'p...r.jg',
        'p.p..pJg',
        'u.u..ugG',
        'GgGgGrgG',
        '.JjgGggg',
        '....jGrg',
        '......gJ',
      ]),
      u: sym([
        '.......J',
        '.......j',
        '...E...J',
        '...F.EgG',
        '...p.FGg',
        '...u.uJg',
        'E.gGgGgG',
        'F.E.rEjg',
        'p.F..FJg',
        'u.u..ugG',
        'GgGgGrgG',
        'pJjgGpgg',
        '....jGrg',
        '......gJ',
      ]),
    },
  );

  /* ---------- the birdcage and the jewelled egg ---------- */
  thing(
    'gilded-birdcage-songbird',
    { y: hex('#c4a843'), Y: hex('#e8dc86') },
    {
      f: ['...j...', '..gGg..', '.g.j.g.', 'g..j..J', 'g.....J', 'g.YY..J', 'gOkYY.J', 'g..YYyJ', 'g.jjjjJ', 'g.j.j.J', 'GgGgGgG', '.JuJJJ.'],
      u: [
        '.....j.....',
        '.^..gGg....',
        '.^.g.j.g...',
        '^^g...j.J..',
        '..gO.YY.J..',
        '..g.kYYYJ..',
        '..gO..YYy..',
        '..g..jjjj..',
        '..g.j.j.J!.',
        '..GgGgGgG.Y',
        '...JuJJJ..!',
      ],
    },
  );
  thing(
    'jewelled-egg-on-stand',
    {},
    { f: ['.N.', 'nGN', 'G*n', 'nGn', '.g.', 'gGJ'], u: ['nN...', 'nGn..', '.n...', '..G..', '.gGg.', 'nG*Gn', '.nGn.', '..g..', '.gGJ.'] },
  );

  /* ---------- gold ---------- */
  thing(
    'gold-bullion-stack',
    {},
    {
      f: ['..GGJGG.', '..gjJgj.', 'GGJGGJGG', 'gjJgjJgj'],
      s: ['.GGGGGGGGGg.', '.ggJggggJgJ.', 'GGGGGGGGGGGg', 'ggJgggggJggJ'],
      u: ['.G*.....', '.gj.....', '........', '.....GG.', '.....gj.', 'GGJGGJGG', 'gjJgjJgj'],
      su: ['GG*GGGGGg...', 'ggggJgJJ....', '............', '.GGGGGGGGGg.', '.ggJggggJgJ.', 'GGGGGGGGGGGg', 'ggJgggggJggJ'],
    },
  );
  thing(
    'coin-chest-overflowing',
    {},
    {
      f: ['.WTWWTW.', 'WWTWWTWw', 'TTTTTTTT', 'wwTjjTwx', 'wwTjJTwx', 'xxTxxTxx'],
      s: ['.WWWW.', 'WWWWWw', 'TTTTTT', 'wTttTx', 'wTwwTx', 'xxxxxx'],
      u: ['.WWWWWW...', 'WxTxxTxW..', 'WxTxxTxW..', 'WxTxxTxW..', '.gGg*Gg...', 'gGgGgGgG..', 'TTTgGTTGg.', 'wwTwgGwxG.', 'wwTwwgwx..', 'xxTxxTxxgG'],
      su: ['.WWWWW..', 'WxxxxxW.', 'WxxxxxW.', '.gG*Gg..', 'gGgGgGG.', 'TTTTgGg.', 'wTttTxG.', 'wTwwTx..', 'xxxxxxgG'],
    },
  );

  /* ---------- the malachite casket and the orchid ---------- */
  thing(
    'malachite-casket',
    { m: hex('#2e6a52'), M: hex('#4a8a6a'), E: hex('#1e4a3a') },
    {
      f: ['gMmMEg', 'MmEmMm', 'ggGjgJ', 'mEmMmM', 'gMmEmg', 'g....J'],
      s: ['gMmg', 'MEmM', 'gGgJ', 'mMEm', 'gEMg', 'g..J'],
      u: ['gbBbbg', 'gBbbbg', 'gbbbbJ', 'gb*pbJ', 'mEmMmM', 'gMmEmg', 'g....J'],
      su: ['...gM', '...gE', '...gm', 'bp*gM', 'mMEm.', 'gEMg.', 'g..J.'],
    },
  );
  thing(
    'orchid-in-silver-cachepot',
    { e: hex('#5a7a4c'), y: hex('#c89aa0'), P: hex('#eee8d8') },
    {
      f: ['...ee.', '.pe..e', 'pyP..e', '.p.p.e', '..pyPe', '...pe.', 'lL.eLl', 'sSSSSt', '.sSSt.'],
      s: ['..ee..', '..pe..', '.pyP..', '..pyP.', '.pyP..', '..pe..', '.LleL.', 'sSSSSt', '.sSSt.'],
      u: ['.~.ee..', '.pe..e~', 'p*P..e.', '.p.p.e.', '~.pyAe.', 'pP.pe..', 'y*.e...', 'lL.eLl.', 'sSSSSt.', '.sSSt..'],
      su: ['..ee.~', '..pe..', '.p*P..', '~.pyA.', '.pyP..', '.p*e..', '..pe..', '.LleL.', 'sSSSSt', '.sSSt.'],
    },
  );

  /* ---------- the furs ---------- */
  thing(
    'fox-stole-with-head',
    { o: hex('#8a4a24'), O: hex('#b06a2e'), D: hex('#3e2c20') },
    {
      f: ['...O.........', '..OOO.oOOOo..', 'kpOAOOOOooOOo', '.ppO.D...D.OO', '...........Opp'],
      s: ['O...O', 'OOOOO', 'OAOAO', '.pkp.', 'DoOoD'],
      u: ['..!OOOO..!', '..OOooOO..', '!.Oo..oO.!', '..O....O..', '.DO....OD.', '.OOO...Oo.', '.AOA...OO.', '.OOO...Op.', '..p....pp.', '..k.......'],
      su: ['.!.O.!', '..OOO.', '..oOo.', '.DoOoD', '..OOO.', '!.AOA.', '..OOO!', '..pkp.', '...p..'],
    },
  );
  const MINK = {
    m: hex('#4a3226'),
    M: hex('#63463a'),
    E: hex('#33221a'),
    x: hex('#2a1c16'),
    c: hex('#c8b48c'),
    C: hex('#dccba4'),
    z: hex('#a8946c'),
  };
  thing('mink-coat-on-hanger', MINK, {
    f: [
      '....sS....',
      '.....s....',
      '...MMMM...',
      '.cMMxxMMc.',
      '.MMMxxMMM.',
      'mmMMMxMMmm',
      'mmmMMxMMmm',
      'mEmmMxMmEm',
      'mEmmmxmmEm',
      'mEmMmxmmEm',
      'mEmmmxmMEm',
      'mEmmmxmmEm',
      'mEmMmxmmEm',
      'mEmmmxmmEm',
      'EEmmmxmMEE',
      '.mmMmxmmm.',
      '.mmmmxmmm.',
      '.mMmmxmMm.',
      '.mmmmxmmm.',
      '.EEEEEEEE.',
    ],
    s: [
      '..sS..',
      '...s..',
      '.MMMM.',
      'cMMMM.',
      'MMMMMm',
      'mMMMmm',
      'mEMMEm',
      'mEMmEm',
      'mEMmEm',
      'mEMmEm',
      'mEMmEm',
      'mEMmEm',
      'mEMmEm',
      'mEmmEm',
      'mEEEEm',
      'mmMmmm',
      'mmmmmm',
      'mMmmMm',
      'mmmmmm',
      'EEEEEE',
    ],
    u: [
      '....sS.........',
      '.....s.........',
      '...MMMM........',
      '.cMMxxMMc......',
      '.MMMxxMMM......',
      'mmMMMxMMmm.....',
      'mmmMMxcMMmm....',
      'mEmmMxcMMmEm...',
      'mEmmmxCmmMmEm..',
      'mEmMmxccmmmmEm.',
      'mEmmmxcCmMmmEm!',
      'mEmmmxcczmmmmE.',
      'mEmMmxcCcmmMmm.',
      'mEmmmxccczmmmm!',
      'EEmmmxcCccmmMm.',
      '.mmMmxccCczmmmm',
      '.mmmmxcccccmMmm',
      '.mMmmxcCccczmmm',
      '.mmmmxzcccCcmmE',
      '.EEEEE.zzzzzEE.',
    ],
    su: [
      '..sS.....',
      '...s.....',
      '.MMMM....',
      'cMMMM....',
      'MMMMMm...',
      'mMMMmm...',
      'mEMMEm...',
      'mEMmEm...',
      'mEMmEmm..',
      'mEMmEmm..',
      'mEMmEmmm!',
      'mEMmEcmm.',
      'mEMmEccm.',
      'mEmmEcCmm',
      'mEEEEccmm',
      'mmMmmcCcm',
      'mmmmmcccm',
      'mMmmMzcCm',
      'mmmmmmzcm',
      'EEEEEE.zE',
    ],
  });
  thing(
    'fur-muff-ermine',
    { c: hex('#8a8690'), d: hex('#6a6670'), j: hex('#8a7a5a'), v: hex('#4a2e3a'), V: hex('#5c3a5a'), h: hex('#7a5478') },
    {
      f: ['.pppp.', 'pkvvpQ', 'pvvvvQ', 'ppvvkQ', '.pQQQj', '.....j'],
      s: ['.pkppkp.', 'vppkpppQ', 'vkpppkpQ', '.ppkpQQj', '.......j'],
      u: ['.pppp.', 'pkccpQ', 'pcccdQ', 'ppcdkQ', '.pQQQ.', '..j...', '.j.j..', '.j..j.'],
      su: ['....pkppkp.', 'VhccppkpppQ', 'VVcdkpppkpQ', '....ppkpQQ.', '......j....', '.....j.j...', '.....j..j..'],
    },
  );

  /* ---------- the bearskin and the carpet ---------- */
  const BEAR = {
    b: hex('#463222'),
    B: hex('#6a4a30'),
    M: hex('#84603e'),
    r: hex('#5a2a2c'),
    R: hex('#8a3434'),
    t: hex('#cfc49a'),
    O: hex('#9a6a2a'),
    F: hex('#b07a40'),
    H: hex('#8a4a3a'),
  };
  /** The fire's light on the fur: the left edges warm, the glass eyes awake. */
  const firelit = (lines) =>
    lines.map((l) =>
      l
        .replace(/bB/g, 'bF')
        .replace(/M/g, 'F')
        .replace(/O/g, '*')
        .replace(/^r|\.r/g, (m) => m.replace('r', 'H')),
    );
  const bearF = [
      '.......rr.........rr..',
      '......rubr.......rubr.',
      '......rbBbr.....rbBbr.',
      '.......rbBbrrrrrrbBbr.',
      '..bb...rbBBbbbbbbBBbr.',
      '.bBBbbbbBBBBMBBBMBBBbr',
      'kBBOBBBBBBMBBBMBBBBBbr',
      'tRRbBBBBBBBBMBBBMBBBbb',
      'btRbBbbbBBBBBBBBBBBBbr',
      '.bbb...rbBBbbbbbbBBbr.',
      '.......rbBbrrrrrrbBbr.',
      '......rbBbr.....rbBbr.',
      '......rubr.......rubr.',
      '.......rr.........rr..',
    ],
    bearS = [
      '..rr......rr..',
      '.rubr....rubr.',
      '.rbBbr..rbBbr.',
      '..rbBbrrbBbr..',
      '..rbBBbbBBbr..',
      '..rbBBBMBBbr..',
      '..rbBBMBBBbr..',
      '.rbBBBBMBBBbr.',
      'rbBbBBBBBBbBbr',
      'rubrb.BB.brubr',
      '.rr.bBBBBb.rr.',
      '....BOBBOB....',
      '....BBkkBB....',
      '....BtRRtB....',
      '....bRRRRb....',
      '.....bttb.....',
    ];
  thing('bearskin-rug-head', BEAR, { f: bearF, s: bearS, u: firelit(bearF), su: firelit(bearS) });
  thing(
    'persian-carpet-rolled',
    { r: hex('#7a3a30'), R: hex('#9a4a38'), q: hex('#4e2420'), n: hex('#2e3a5e'), N: hex('#46557c'), c: hex('#b4a888') },
    {
      f: ['.rRrnrcRrnRrcrnRRn', 'uRrnRrcnrRRrcRrRqR', '.rnRrncRnrRncnRRqR', 'uqqqqqcqqqqqcqqnRn'],
      s: ['.RRRR', 'RqqqR', 'RqRqR', 'RqRRn', '.Rqqu'],
      u: [
        '.rRrnrcRrnRrcrnRRn',
        '.RrnRrcnrRRrcRrRqR',
        '.rnRrncRnrRncnRRqR',
        '.qqqqqcqqqqqcqqnRn',
        '.nNnNnNnNnNnNnNn..',
        '.nRRcRRRnnRRRcRn..',
        '.NRcRcRnccnRcRcN..',
        '.nRRcRRnccnRRcRn..',
        '.NRcRcRRnnRRcRcN..',
        '.nRRRRRRRRRRRRRn..',
        '.nNnNnNnNnNnNnNn..',
        '.u.u.u.u.u.u.u.u..',
      ],
      su: ['.RRRR..........', 'RqqqR..........', 'RqRqR..........', 'RqRRnNnRcRnRNnu', '.RqqqqqqqqqqqqU'],
    },
  );

  /* ---------- the robes ---------- */
  const ROBE = { r: hex('#6a222c'), R: hex('#8c2e36'), E: hex('#a04a48') };
  thing('ermine-robe-on-stand', ROBE, {
    f: [
      '...WW...',
      '...ww...',
      '..pppp..',
      '.ppkppp.',
      'pppppkpQ',
      'pkpppppQ',
      'ppppkppQ',
      '.pkpppQ.',
      '.ERgGRr.',
      '.ERRgRr.',
      '.ERrRRr.',
      '.RRrRRr.',
      '.RRrRrr.',
      'ERRrRRrr',
      'ERRrRRrr',
      'RRRrRRRr',
      'RRrRRrRr',
      'RRrRRrRr',
      'RRrRRrRr',
      'pkppkppQ',
      'ppkpppkQ',
      '...ww...',
      '...ww...',
      '.xwwwwx.',
    ],
    s: [
      '..WW........',
      '..ww........',
      '.pppp.......',
      'ppkppp......',
      'pppppkp.....',
      'pkpppppQ....',
      'ppppkpQ.....',
      '.ppkpQ......',
      '.ERRRr......',
      '.ERRRr......',
      '.ERrRRr.....',
      '.RRrRRr.....',
      '.RRrRRRr....',
      '.RRrRRRr....',
      '.RRRrRRr....',
      '.RRRrRRRr...',
      '.RRRrRRRr...',
      '.RRRrRRRRr..',
      '.RRRRrRRRr..',
      '.pkpRRrRRRr.',
      '.ppkpRRrRRr.',
      '..ww.pRRrRRr',
      '..ww..pkRRrR',
      '.xwwx..ppkpp',
    ],
    u: [
      '.........WW.........',
      '.........ww.........',
      '........pppp........',
      '.......ppkppp.......',
      '......pppppkpQ......',
      '......pkpppppQ......',
      '......ppppkppQ......',
      '.......pkpppQ.......',
      '.......ERgGRr.......',
      '.......ERRgRr.......',
      '.......ERrRRr.......',
      '.......RRrRRr.......',
      '.......RRrRrr.......',
      '......ERRrRRrr......',
      '......ERRrRRrr......',
      '......RRRrRRRr......',
      '.....ERRrRRrRRr.....',
      '....ERRRrRRrRRRr....',
      '...ERRrRRrRRrRRRr...',
      '..ERRRrRRRrRRRrRRr..',
      '.ERRrRRRrRRRrRRRrRr.',
      'pERRrRRRrRRRRrRRRrRp',
      'pkpRrRRRrRRRRrRRrpkp',
      '.ppkppkppkppkppkppk.',
    ],
    su: [
      '..WW................',
      '..ww................',
      '.pppp...............',
      'ppkppp..............',
      'pppppkp.............',
      'pkpppppQ............',
      'ppppkpQ.............',
      '.ppkpQ..............',
      '.ERRRr..............',
      '.ERRRr..............',
      '.ERrRRr.............',
      '.RRrRRr.............',
      '.RRrRRRr............',
      '.RRrRRRr............',
      '.RRRrRRr............',
      '.RRRrRRRr...........',
      '.RRRrRRRRr..........',
      '.RRRrRRRRRr.........',
      '.RRRRrRRRRRRr.......',
      '.pkpRRrRRRRRRRr.....',
      '.ppkpRRrRRRRRRRRr...',
      '..ww.pRRRrRRRRrRRRr.',
      '..ww..pkRRRRrRRRRRRp',
      '.xwwx..ppkppkppkppkp',
    ],
  });
  const KIMONO = { e: hex('#3a625f'), E: hex('#527c78'), D: hex('#28464a'), c: hex('#cfc6aa'), h: hex('#a85a5a') };
  thing('silk-kimono-on-stand', KIMONO, {
    f: [
      'gbbbbbbbbbbg',
      'EeeeEccEeeeD',
      'EepeeeeeegeD',
      'EppReeeeeeeD',
      'EepeeeepReeD',
      'EegeeepppeeD',
      'EeeeeeppeeeD',
      'EeeDeeepeDeD',
      'DDDDeeeeeDDD',
      '.b.EeegeeD.b',
      '.b.EeeeeeD.b',
      '.b.EepeeeD.b',
      '.b.EppReeD.b',
      '.b.EepeekD.b',
      '.b.EeeeekD.b',
      '.b.EhehekD.b',
      '.b.EheheeD.b',
      '.b.hhhhhhh.b',
      '.b........b.',
      'bbb......bbb',
    ],
    s: [
      '.gbbg.',
      '.EeeD.',
      '.EeeD.',
      '.EEeD.',
      '.EeeD.',
      '.EEeD.',
      '.EeeD.',
      '.EEeD.',
      '.DDDD.',
      '..EeD.',
      '..EeD.',
      '..EEe.',
      '..EeD.',
      '..EEe.',
      '..EeD.',
      '..EeD.',
      '..hhD.',
      '..hhh.',
      '..bb..',
      'bbbbbb',
    ],
    u: [
      '.gbbbbbbbbbbg..',
      '.EeeeEccEeeeD..',
      '.EepeeeeeegeD..',
      '.EppReeeeeeeeD.',
      '.EepeeeepReeeD!',
      '.EegeeepppeeeeD',
      '..EeeeeeppeeeeD',
      '..EeeDeeepeDDD.',
      '...DDDeeeeeD..!',
      '..b.EeegeeD.b..',
      '..b.EeeeeeD.b..',
      '..b.EepeeeD.b..',
      '..b.EppReeeDb..',
      '..b..EepeekD...',
      '..b..EeeeeekD..',
      '..b..EhehehkD!.',
      '..b...Eheheh...',
      '..b...hhhhhhh..',
      '..b........b...',
      '.bbb......bbb..',
    ],
    su: [
      '.gbbg..',
      '.EeeD..',
      '.EeeD..',
      '.EEeD..',
      '.EeeD.!',
      '.EEeeD.',
      '.EeeeD.',
      '.EEeDD.',
      '.DDDD..',
      '..EeD..',
      '..EeD..',
      '..EEe..',
      '..EeeD.',
      '..EEeD!',
      '..EeeD.',
      '...EeeD',
      '...hheD',
      '...hhh.',
      '..bb...',
      'bbbbbb.',
    ],
  });

  /* ---------- the luggage ---------- */
  const CV = hex('#847658'),
    CVD = hex('#6a5e46'),
    LE = hex('#5a3a26'),
    LED = hex('#3f2a1c'),
    SL = hex('#8c6a44'),
    LIN = hex('#9a9a8c'),
    LIND = hex('#7c7c70');
  const corners = (c, x0, y0, x1, y1) => {
    for (const [x, dx] of [
      [x0, 1],
      [x1, -1],
    ])
      for (const [y, dy] of [
        [y0, 1],
        [y1, -1],
      ]) {
        c.set(x, y, C.gold);
        c.set(x + dx, y, C.brass);
        c.set(x, y + dy, C.brass);
      }
  };
  /** One half of the trunk stood on end and open: a leather-edged shell with its lining. */
  const half = (c, x0, x1) => {
    c.rect(x0, 1, x1, 20, LE);
    c.col(x1, 1, 20, LED);
    c.rect(x0 + 1, 2, x1 - 1, 19, LIN);
    c.col(x0 + 1, 2, 19, LIND);
    corners(c, x0, 1, x1, 20);
  };
  const hangers = (c, x0) => {
    c.row(3, x0 + 1, x0 + 8, C.brass); // the rail
    const coat = (x, y1, col) => {
      c.rect(x, 5, x + 1, y1, col);
      c.col(x, 5, y1, H.L(col));
      c.set(x, 4, P.BEECH);
      c.set(x + 1, 4, P.BEECH);
    };
    coat(x0 + 1, 15, hex('#5c3a5a'));
    coat(x0 + 4, 17, hex('#b4a888'));
    coat(x0 + 7, 13, hex('#3a625f'));
    c.rect(x0 + 1, 18, x0 + 8, 19, P.WALNUT); // the shoe drawer
    c.set(x0 + 4, 18, C.brass);
    c.set(x0 + 5, 18, C.brass);
  };
  const drawers = (c, x0, x1) => {
    for (const [y0, y1] of [
      [2, 5],
      [6, 9],
      [10, 14],
      [15, 19],
    ]) {
      c.box(x0, y0, x1, y1, hex('#8a7654'));
      c.row(y1, x0, x1, LED);
      c.set((x0 + x1) >> 1, y0 + 1, C.gold);
      c.set(((x0 + x1) >> 1) + 1, y0 + 1, C.brass);
    }
  };
  add('steamer-trunk-monogram', {
    f(c, used) {
      if (used) {
        half(c, 1, 10);
        half(c, 11, 20);
        hangers(c, 1);
        drawers(c, 12, 19);
        return;
      }
      c.rect(1, 1, 18, 12, CV);
      c.rect(2, 2, 17, 3, H.L(CV));
      c.speckle(2, 2, 17, 11, CVD, 7, 3);
      c.row(4, 2, 17, SL); // the wooden slats
      c.row(9, 2, 17, H.D(SL));
      c.frame(1, 1, 18, 12, LE); // the leather binding
      c.row(12, 1, 18, LED);
      c.col(6, 1, 12, LE); // the straps and their buckles
      c.col(13, 1, 12, LE);
      c.set(6, 7, C.gold);
      c.set(13, 7, C.gold);
      c.rect(9, 5, 10, 6, C.brass); // the lock
      c.set(9, 5, C.gold);
      c.set(10, 6, K);
      c.set(9, 2, C.paper); // the painted monogram: a lozenge, no letters
      c.set(10, 2, hex('#93393e'));
      c.set(9, 3, hex('#93393e'));
      c.set(10, 3, C.paper);
      c.rect(3, 6, 4, 7, hex('#8a4a44')); // the stickers, faded
      c.set(3, 6, hex('#b4a888'));
      c.rect(15, 5, 16, 7, hex('#b4a888'));
      c.row(6, 15, 16, hex('#4a6a7c'));
      c.rect(8, 10, 9, 11, hex('#4a7a70'));
      c.set(9, 10, hex('#c8b48c'));
      corners(c, 1, 1, 18, 12);
    },
    s(c, used) {
      if (used) {
        /* the near half edge-on, the far half turned to us with its hangers */
        c.rect(1, 1, 4, 20, CV);
        c.speckle(1, 2, 4, 19, CVD, 6, 5);
        c.frame(1, 1, 4, 20, LE);
        c.col(4, 1, 20, LED);
        c.row(7, 1, 4, SL);
        c.row(14, 1, 4, SL);
        c.set(1, 1, C.gold);
        c.set(1, 20, C.gold);
        half(c, 5, 14);
        hangers(c, 5);
        return;
      }
      c.rect(1, 1, 10, 12, CV);
      c.rect(2, 2, 9, 3, H.L(CV));
      c.speckle(2, 2, 9, 11, CVD, 7, 4);
      c.row(4, 2, 9, SL);
      c.row(9, 2, 9, H.D(SL));
      c.frame(1, 1, 10, 12, LE);
      c.row(12, 1, 10, LED);
      c.row(6, 4, 7, LED); // the leather handle
      c.set(3, 7, C.brass);
      c.set(8, 7, C.brass);
      c.set(3, 6, LED);
      c.set(8, 6, LED);
      corners(c, 1, 1, 10, 12);
    },
    sw: 12,
    us: [22, 22],
    sus: [16, 22],
  });
  thing(
    'hatbox-stack-striped',
    {
      P: hex('#b88a88'),
      c: hex('#cfc6aa'),
      e: hex('#7a8a6a'),
      E: hex('#94a482'),
      y: hex('#c8a060'),
      n: hex('#3c4a66'),
      N: hex('#52607c'),
      z: hex('#5a8a84'),
      Z: hex('#7aa8a0'),
      h: hex('#5c3a5a'),
    },
    {
      f: ['...j...', '..cPc..', '..PcP..', '.EEEEE.', '.eyeEe.', '.eeeye.', 'NcNcNcN', 'ncncncn', 'ncncncn'],
      u: [
        '....Z.....',
        '...Zz.....',
        '...z......',
        '..hVh.....',
        '.hhhhh....',
        '..PcP.....',
        '..PcP...c.',
        '.EEEEE..Pc',
        '.eyeEe..cP',
        '.eeeye..Pc',
        'NcNcNcN.cP',
        'ncncncn..c',
        'ncncncn...',
      ],
    },
  );

  /* ---------- the pen ---------- */
  thing(
    'fountain-pen-gold-case',
    { c: hex('#cfc6aa'), C: hex('#e0d8be'), z: hex('#a39a82'), I: hex('#1e2440') },
    {
      f: ['cCccCc', 'cccccc', 'cbbGbg', 'rRrrrq'],
      s: ['rc..', 'rc..', 'rcbg', 'rrrq'],
      u: ['.....b....', '....b.....', '...G......', '..b.cCccCc', '.g..cccccc', '*...czzzzc', 'II..rRrrrq'],
      su: ['...b..', '..b...', '.G....', 'b.rc..', 'g.rc..', '*.rczc', 'I.rrrq'],
    },
  );

  /* ---------- the living luxuries ---------- */
  const LQ = hex('#2e2a34'),
    LQL = hex('#484252'),
    WAT = hex('#36584e'),
    WATL = hex('#527868'),
    KOI = { O: hex('#c8743a'), o: hex('#a8562a'), p: hex('#d8d2c2'), k: K, A: C.glassLight };
  const tank = (c, x1, lit) => {
    const w = (col) => (lit ? kit.blend(col, C.glow, 0.28) : col);
    c.rect(1, 1, x1, 9, LQ);
    c.row(1, 1, x1, LQL);
    c.rect(2, 2, x1 - 1, 8, w(WAT));
    c.row(2, 2, x1 - 1, lit ? hex('#d8d8a4') : w(WATL));
    c.row(3, 2, x1 - 1, w(WATL));
    for (let x = 2; x < x1; x++) c.set(x, 8, x % 3 ? hex('#a8a296') : hex('#cfc6aa')); // the pale stones
    c.set(1, 1, C.gold);
    c.set(x1, 1, C.gold);
    c.set(1, 9, C.brass);
    c.set(x1, 9, C.brass);
  };
  const weed = (c, x, y0, col = hex('#3e5a48')) => {
    for (let y = y0; y <= 7; y++) c.set(x + (y % 2), y, y % 3 ? col : hex('#567a4c'));
  };
  const cabinet = (c, x1) => {
    c.rect(1, 10, x1, 15, LQ);
    c.row(10, 1, x1, LQL);
    c.col(1, 10, 15, LQL);
    c.set(1, 10, C.gold);
    c.set(x1, 10, C.gold);
    c.set(1, 15, C.brass);
    c.set(x1, 15, C.brass);
    c.rect(2, 16, 3, 16, LQ);
    c.rect(x1 - 2, 16, x1 - 1, 16, LQ);
  };
  add('koi-aquarium-lacquer', {
    f(c, used) {
      tank(c, 22, used);
      weed(c, 4, 4);
      weed(c, 18, 5);
      weed(c, 20, 3);
      if (used) {
        art(c, 5, 5, ['.pO.p', 'OOOp.'], KOI, true);
        art(c, 12, 3, ['p.OpO', '.pOOO.'], KOI);
        art(c, 13, 6, ['.Op.p', 'OpOO.'], KOI);
        for (const [x, y] of [
          [10, 7],
          [10, 5],
          [11, 4],
          [9, 3],
          [17, 4],
          [16, 6],
        ])
          c.set(x, y, C.glassLight);
      } else {
        art(c, 5, 4, ['.OpO.', 'OOOpp'], KOI);
        art(c, 11, 6, ['.pOp.', 'pOOOO'], KOI, true);
        art(c, 14, 4, ['.OO..', 'OpOOp'], KOI);
        c.set(3, 4, C.glassLight);
        c.set(4, 3, C.glassLight);
      }
      cabinet(c, 22);
      c.col(11, 11, 15, K); // the two doors
      c.col(12, 11, 15, LQL);
      c.set(10, 13, C.gold);
      c.set(13, 13, C.gold);
      for (const [x, y] of [
        [4, 12],
        [5, 13],
        [6, 12],
        [17, 13],
        [18, 12],
        [19, 13],
      ])
        c.set(x, y, C.brass); // gold painted on the lacquer, worn
    },
    s(c, used) {
      tank(c, 10, used);
      weed(c, 7, 4);
      if (used) {
        art(c, 3, 3, ['.OO.', 'kOOk', 'OpkpO', '.pp.'], KOI);
        c.set(8, 4, C.glassLight);
        c.set(7, 3, C.glassLight);
      } else {
        art(c, 4, 4, ['.O.', 'kOk', '.p.'], KOI);
        c.set(3, 3, C.glassLight);
      }
      cabinet(c, 10);
      c.set(5, 13, C.brass);
      c.set(6, 13, C.brass);
    },
    sw: 12,
  });
  thing(
    'lemon-tree-in-tub',
    { l: hex('#2e4835'), L: hex('#42603c'), e: hex('#5a7a48'), y: hex('#c8b040'), Y: hex('#dccc6a') },
    {
      f: [
        '...lLLl...',
        '..LLeLLLl.',
        '.LeLLYyLLl',
        'lLLLLLLeLl',
        'LYyLeLLLLl',
        'LLLLLLYyll',
        'lLeLLLeLLl',
        '.lLLYyLll.',
        '..lllLll..',
        '....wW....',
        '....wW....',
        '.p..wW..p.',
        '.pppppppQ.',
        '.pQQpWQQQ.',
        '.pQpppQpQ.',
        '.pWQpQQQQ.',
        '.pppppWpQ.',
        '.Q......Q.',
      ],
      u: [
        '...lLLl...',
        '..LLefLLl.',
        '.LeLLYyLLl',
        'lLfLLLLeLl',
        'LYyLeLLLfl',
        'LLLLLLLlll',
        'lLeLfLeLLl',
        '.lLLYyLll.',
        '..lllLll..',
        '....wW....',
        '....wW.Y..',
        '.p..wW.yp.',
        '.pppppppQ.',
        '.pQQpWQQQ.',
        '.pQpppQpQ.',
        '.pWQpQQQQ.',
        '.pppppWpQ.',
        '.Q......Q.',
      ],
    },
  );
  thing(
    'goldfish-globe-on-pedestal',
    { e: hex('#6a8a74'), E: hex('#46685a'), D: hex('#365448'), O: hex('#d0803a'), o: hex('#a85a2a') },
    {
      f: [
        '..AiiA..',
        '.AeeeeA.',
        'AEEEEEEa',
        'AEOOoEoa',
        'aEEEEEEa',
        'aoEoOOEa',
        '.aEEEDa.',
        '..aaaa..',
        '.gGGGGJ.',
        '..gGgJ..',
        '..gGgJ..',
        '..gGgJ..',
        '..gGgJ..',
        '.gGGGGJ.',
      ],
      u: [
        '..AiiA..',
        '.AuekeA.',
        'AEkEEOEa',
        'AEOEEOEa',
        'aEOEEoEa',
        'aEoEEEEa',
        '.aEEEDa.',
        '..aaaa..',
        '.gGGGGJ.',
        '..gGgJ..',
        '..gGgJ..',
        '..gGgJ..',
        '..gGgJ..',
        '.gGGGGJ.',
      ],
    },
  );
};
