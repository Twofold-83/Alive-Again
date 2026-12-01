/* Ordinary: animals, part e — the hawks and the water birds, then the small wild mammals of field and bank and the
 * foxes. Drawn as pixel art in text (H.art): side-on facing left, then facing the viewer, then roused. */
module.exports = (kit, add, H) => {
  const { C, K, hex } = kit;
  const { P, D, L, art } = H;

  /* A thing as four pictures in text — f: front, s: side, u: used, su: used from the side. Each is put on the ground
   * in the middle of its canvas; the main picture has the plan's size, the others the size of their art. */
  const pics = (slug, pal, p) => {
    const size = (lines) => [Math.max(...lines.map((l) => l.length)) + 2, lines.length + 2];
    const put = (c, lines) => {
      const [w, h] = size(lines);
      if (w > c.w || h > c.h) throw new Error(`${slug}: art of ${w - 2} x ${h - 2} on a canvas of ${c.w} x ${c.h}`);
      art(c, 1 + ((c.w - w) >> 1), c.h - h + 1, lines, pal);
    };
    add(slug, {
      f: (c, used) => put(c, used ? p.u : p.f),
      s: (c, used) => put(c, used ? p.su : p.s),
      ...(p.w ? { w: p.w } : {}),
      ...(p.h ? { h: p.h } : {}),
      sw: size(p.s)[0],
      sh: size(p.s)[1],
      us: size(p.u),
      sus: size(p.su),
    });
  };
  const MOUTH = hex('#8a3a34'),
    AMBER = hex('#b08a40'),
    CREAM = hex('#cdbf9c'),
    YELLOW = hex('#c8a83a'),
    POST = hex('#6e5a44'),
    BLACKHI = hex('#4a4552'), // the light on black feathers
    WATER = hex('#7f9ea8');

  /* ---------- hawks and water birds ---------- */
  pics(
    'kestrel-hovering',
    {
      c: hex('#9a5a34'),
      C: hex('#b47244'),
      s: hex('#3a2c24'),
      g: hex('#7c8a9a'),
      G: hex('#98a4b0'),
      w: CREAM,
      y: YELLOW,
      b: hex('#4a4650'),
      n: P.BLACKFUR,
      p: POST,
      q: D(POST),
      k: K,
    },
    {
      w: 9,
      h: 12,
      f: ['.gG....', 'bgkg...', '.wcC...', '.wcsC..', '.wwcsc.', '.wwccs.', '..ywcc.', '..pqgg.', '..pq.gg', '..pq.gn'],
      s: ['.gGg.', '.kyk.', 'cwbwc', 'cswsc', 'cwswc', '.wsw.', '.y.y.', '.ppq.'],
      u: [
        '......cC...cC.',
        '.......cc.cc..',
        '..gG...cccc...',
        '.bgkccsccc....',
        '...wwccscc....',
        '....wwwccgg...',
        '.....y.y.ggg..',
        '.........gggn.',
        '..............',
        '..............',
      ],
      su: ['cc.......cc', 'csc.gGg.csc', '.ccckykccc.', '..cswbwsc..', '...wswsw...', '...wwsww...', '...y...y...', '..yyy.yyy..'],
    },
  );

  pics(
    'kingfisher-blue',
    {
      b: hex('#3f7fa8'),
      B: hex('#6aaac8'),
      d: hex('#2f5f86'),
      o: hex('#c0703a'),
      w: P.WHITEFUR,
      n: hex('#3a3438'),
      s: POST,
      f: hex('#a9b4b8'),
      F: hex('#7c8a90'),
      k: K,
    },
    {
      w: 8,
      h: 6,
      f: ['..bBb.', 'nnbkbd', '..wood', '.sssss'],
      s: ['bBb', 'knk', 'owo', 'ooo', 'sss'],
      u: ['.....B', '....B.', '...bB.', '..bbd.', '.kod..', '.n....', 'n.....'],
      su: ['.bBb.', '.kbk.', 'FfffF', '.owo.', '.ooo.', '.sss.'],
    },
  );

  pics(
    'moorhen-red-beak',
    {
      m: hex('#45434d'),
      M: hex('#5e5c68'),
      u: hex('#564a3a'),
      r: hex('#b84a3a'),
      y: YELLOW,
      w: P.WHITEFUR,
      g: hex('#7c8a4e'),
      a: WATER,
      R: MOUTH,
      k: K,
    },
    {
      f: ['.Mm..m', 'yrmuuw', '..mmm.', '..g.g.', '.gg.gg'],
      s: ['.mrm.', '.kyk.', 'mmMmm', 'mmmmm', '.g.g.', 'gg.gg'],
      u: ['....mM.m..', '.Mm.mmmm.m', 'yrmmuummmw', '..mmmmmm..', '...g...g..', 'a.g..a..g.a'],
      su: ['.mrm.', '.krk.', '.yRy.', 'mmMmm', 'mmmmm', '.g.g.', 'gg.gg'],
    },
  );

  pics(
    'cormorant-wings-drying',
    {
      b: hex('#3a3842'),
      B: hex('#565460'),
      z: hex('#564a3a'),
      y: YELLOW,
      h: hex('#8a8478'),
      g: hex('#6aa07a'),
      p: POST,
      q: D(POST),
      f: hex('#a9b4b8'),
      F: hex('#7c8a90'),
      k: hex('#1e1b24'),
    },
    {
      f: [
        '....bB....',
        '...gbbg...',
        '....yh....',
        '....bh....',
        '...bb.....',
        '...bBb....',
        '..bBbbbb..',
        '.bBbbzbbb.',
        '.bbbzbbbb.',
        '.bbbbbbbb.',
        '..bbbbbb..',
        '..kk..kk..',
        '...pppq...',
      ],
      s: [
        'h.........',
        '.hBb......',
        '..gbb.....',
        '..ybb.....',
        '...bb.....',
        '...bb.....',
        '...bBb....',
        '..bbBBbb..',
        '..bbbzzbb.',
        '..bbbbzbbb',
        '...bbbbbbb',
        '....kk..bb',
        '...pppq...',
      ],
      u: [
        '..........bB.........',
        '.........gbbg........',
        '..........yh.........',
        '..........bh.........',
        '..........bb.........',
        '.bb.....bbBbb.....bb.',
        'bbBbbbbbbBbbbbbbbbBbb',
        'bzbzbbbbbbbbbbbbbzbzb',
        'b.bzbzbbbbbbbbbzbzb.b',
        '..b.b.bbbzbbbbb.b.b..',
        '........bbbbbb.......',
        '........kk..kk.......',
        '.........pppq........',
      ],
      su: [
        '.Ff.......',
        '..fF......',
        '..hfh.....',
        '..hfgb....',
        '...ybb....',
        '...bbb....',
        '....bb....',
        '...bBb....',
        '..bbBBbb..',
        '..bbbzzbb.',
        '..bbbbzbbb',
        '...bbbbbbb',
        '....kk..bb',
        '...pppq...',
      ],
    },
  );

  pics(
    'falcon-hooded-perched',
    {
      s: hex('#5c6470'),
      S: hex('#7a828e'),
      w: CREAM,
      d: hex('#6a6258'),
      r: hex('#9a4038'),
      R: hex('#b85a4c'),
      t: hex('#c8b890'),
      h: hex('#8a8478'),
      y: YELLOW,
      l: P.LEATHERD,
      L: P.LEATHER,
      M: L(P.LEATHER),
      o: C.brass,
      m: MOUTH,
      k: K,
    },
    {
      f: ['...t...', '..rRr..', '..rhr..', '.Swwws.', '.swdws.', '.sdwds.', '.swdws.', '..y.y.l', '.MLLLLo', '.LLLLL.'],
      s: ['..t....', '.rRr...', 'hrrr...', '.wSss..', '.dwSss.', '.wdsss.', '.dwsss.', '..y.ss.', 'MLLLLss', 'LLLLL.s'],
      u: [
        'sS...........Ss',
        'sss...sSs...sss',
        'ssss.skhks.ssss',
        '.sssswwmwwssss.',
        '..sssswdwssss..',
        '...sssdwdsss...',
        '....s.wdw.s....',
        '......y.y..l...',
        '.....MLLLL.o...',
        '.....LLLLL.....',
      ],
      su: [
        '......sS.....',
        '.....sss.....',
        '.sS..sss.....',
        'hksssssss....',
        '.wwdsssssss..',
        '..dwwsssssss.',
        '....yy...sss.',
        '....l.l......',
        '.....l.......',
        '.............',
        '...MLLLL.....',
        '...LLLLL.....',
      ],
    },
  );

  pics(
    'lapwing-crested',
    { n: hex('#34323a'), N: BLACKHI, g: hex('#4e6a52'), G: hex('#6a8a6a'), w: P.WHITEFUR, b: hex('#4a4650'), p: P.PINK, r: MOUTH, k: K },
    {
      w: 10,
      h: 8,
      f: ['....nn..', '...n....', '.Nn.gGg.', 'bwngggnn', '..nwwwn.', '...p.p..'],
      s: ['...n.', '..n..', '.nNn.', '.kwk.', 'gnnng', 'gwwwg', '.p.p.'],
      u: [
        '....nnn..nnn..',
        '...nnnnn.nnnw.',
        '...nNnnnnnnnw.',
        '....nnnnnnnn..',
        '.....nnnnnn...',
        '.Nn.gGgggn....',
        'bwnggggggnn...',
        'r.nwwwwwn.....',
        '....pp........',
        '..............',
        '..............',
      ],
      su: ['....n......', '...n.......', '..nNn......', '..kwk......', '.gnnngnn...', '.gwwwgNnnn.', '.pp.p..nnnw'],
    },
  );

  pics(
    'cuckoo-grey-barred',
    {
      g: hex('#7a7e86'),
      G: hex('#969aa2'),
      d: hex('#55565e'),
      w: CREAM,
      t: hex('#4a4a52'),
      y: YELLOW,
      b: hex('#4a4650'),
      n: hex('#6e5a44'),
      N: hex('#8a7456'),
      e: hex('#a8c0c0'),
      r: MOUTH,
      k: K,
    },
    {
      f: ['.GG.....t', 'bygGGg.tw', '.wdgggtt.', '.dwdgg...', '..y.gg...'],
      s: ['.gGg.', 'gyGyg', '.gbg.', 'gwdwg', 'gdwdg', 'gwdwg', '.y.y.'],
      u: ['.........w.t', '.GG.....twt.', 'bygGGg.twt..', 'rwwggggtt...', 'bwwdggg.....', '.dwdgg......', '..y.gg......'],
      su: ['..gGg....', '.gyGyg...', '..gbg....', '.gwdwg...', '.gdwdg.e.', 'nNnNnNn..', '.nNnNn..e'],
    },
  );

  /* ---------- hares, rabbits and the small hunters ---------- */
  pics(
    'hare-brown-long-ears',
    {
      h: hex('#a07a4e'),
      H: hex('#b89464'),
      d: hex('#7a5a38'),
      e: hex('#b49870'),
      E: hex('#c8ae84'),
      p: hex('#a8746a'),
      w: CREAM,
      a: hex('#c8963a'),
      n: hex('#4a3428'),
      k: K,
    },
    {
      h: 8,
      f: ['.......HHHh.', '.eEEEkhhhhhh', 'hHhhhhhhhhhh', 'hahhdhhhhdhh', 'wwhhhwwhhhhw', '.hh....dhhh.'],
      s: [
        '.k...k.',
        '.e...e.',
        '.ep.pe.',
        '.ep.pe.',
        '.eh.he.',
        '.hHHHh.',
        '.ahhha.',
        '.hhnhh.',
        '..hwh..',
        '.hhwhh.',
        '.hwwwh.',
        'hhwwwhh',
        'hh.h.hh',
      ],
      u: [
        '....k.k...',
        '....e.e...',
        '....e.e...',
        '...hHh....',
        '..ahhh....',
        '.whhhh....',
        'h..hhhh...',
        '.hhhHhh...',
        'h.hwhhhh..',
        '...wwhhh..',
        '...whhhhh.',
        '....hhhhh.',
        '....hhhhw.',
        '...hh.hh..',
        '..hhh.hhh.',
      ],
      su: ['...hHHHh...', 'keeahhhaeek', '...hhnhh...', '...hhwhh...', '..hhhwhhh..', '.hhhwwwhhh.', '.hh.hhh.hh.', '.h..h.h..h.'],
    },
  );

  pics(
    'rabbit-wild-brown',
    { r: hex('#8a7a66'), R: hex('#a39480'), d: hex('#665a4a'), w: P.WHITEFUR, p: P.PINK, u: C.earth, U: L(C.earth), n: hex('#1e1b24'), k: K },
    {
      h: 8,
      f: ['..r....', '.rr....', '.rRrrR.', 'rkrrrrr', 'prrrrrw', '.rr.rrr'],
      s: ['.r.r.', '.r.r.', 'rRRRr', 'rkrkr', 'rrprr', '.rwr.', 'rr.rr'],
      u: ['..uUu...........', '.uuuuu...dd....w', 'uunnuu.rrrRRRr.w', 'uunnnurkrrrrrrrr', 'uunnnu.rrrrrrrr.', 'uuuuuurr.....rr.'],
      su: ['.r....', '.r.rr.', 'rRRRr.', 'rkrkr.', 'rrprr.', 'rrwrr.', 'rr.rr.'],
    },
  );

  pics(
    'stoat-brown',
    { c: hex('#9a5e38'), C: hex('#b47648'), w: CREAM, b: hex('#2a2630'), m: P.GREYFUR, p: P.PINK, k: K },
    {
      w: 13,
      f: ['.cc..cCCc..', 'ckcccccccCb', '.wwc...cc..'],
      s: ['.c.c.', 'ccCcc', 'ckckc', '.cwc.', '.cwc.', '.cwc.', '.cwc.', '.cwc.', '.c.c.'],
      u: ['....cCCc...', '...cc..cc.b', '.c.cw...ccc', 'ckcc....c..', '.wc........', '...........'],
      su: ['.c.c..', 'ccCcc.', 'ckckc.', 'mmmmmp', '.cwc.p', '.cwc..', '.cwc..', '.c.c..'],
    },
  );

  pics(
    'otter-river',
    {
      o: hex('#5a4634'),
      O: hex('#766050'),
      d: hex('#3f3024'),
      w: hex('#b8a688'),
      a: hex('#c8c0b0'),
      f: hex('#a9b4b8'),
      F: hex('#7c8a90'),
      u: WATER,
      k: K,
    },
    {
      f: ['......oOOOOo....', '.oo.oOooooooo...', 'oOooooooooooooo.', 'kwwooooooooooooo', '.wwwoo....ood.oo', '....oo....od...o'],
      s: ['.o...o.', '.oOOOo.', '.okoko.', 'awwkwwa', '.owwwo.', '.oowoo.', '.oowoo.', 'ooowooo', 'oo.o.oo'],
      u: [
        '..oOo.........',
        '.oOooo........',
        'okooooo.......',
        'wwwoooo.......',
        'fFwo.ooo......',
        'ffooooooo.....',
        '.f.oooooooo...',
        '...oooooooooo.',
        '...oo.ooo.oooo',
      ],
      su: ['...oOo...', '..oOOOo..', '..ooooo..', '.ooooooo.', '.okoooko.', '..wwkww..', 'u.uwwwu.u', '.uuu.uuu.'],
    },
  );

  pics(
    'harvest-mouse-on-stalk',
    { r: hex('#b06a3a'), R: hex('#c88450'), w: P.WHITEFUR, t: hex('#8a5a44'), s: C.straw, y: hex('#c8a850'), Y: hex('#d8be6e'), k: K },
    {
      w: 7,
      f: ['..yY.', '..Yy.', '.rsr.', '.rRr.', '.krk.', '.rwrt', '..st.', '..s..'],
      s: ['.yY..', '.Yy..', '.s.r.', 'krRr.', '.swrr', '.srrr', '.str.', 'ts...', '.s...'],
      u: ['.r.r.', '.rRr.', '.kyk.', '.rYr.', '.ryr.', '.rwrt', '..st.', '..s..'],
      su: ['..ssss...', '.s....sy.', '.s....tyY', '.s....t.y', '.s...rrr.', '.s...wrr.', '.s...rrk.', '.s....r..'],
    },
  );

  pics(
    'dormouse-sleeping',
    { o: hex('#c8863a'), O: hex('#dca458'), T: hex('#a86a2e'), p: P.PINK, w: CREAM, b: hex('#6e5a44'), k: K },
    {
      h: 6,
      f: ['poOo.', 'oOooo', 'TTToo', '.TTT.'],
      s: ['.oOo.', 'oOooT', 'ooooT', '.TTT.'],
      u: ['p...p', '.oOo.', '.kok.', '.owo.', 'oowoo', '.o.oTT'],
      su: ['.p........', 'okOoo.....', '.ooooTTTTT', 'bb.o.o....', '..bbbb....', '......bbbb'],
    },
  );

  pics(
    'water-vole',
    { v: hex('#7a4e30'), V: hex('#946442'), p: hex('#a8746a'), t: hex('#5a3a26'), l: C.leafLight, a: hex('#c8d0d0'), u: WATER, k: K },
    {
      h: 6,
      f: ['.vVVVv.', 'vkvvvvv', 'vvvvvvv', '.vv.vvt'],
      s: ['.vVv.', 'vkvkv', 'vvpvv', '.vvv.'],
      u: ['l.........', '.l..vVVv..', '..lvkvvvv.', '...vvvvvvv', '...vv.vvvt'],
      su: ['.a...a.', '..vVv..', 'a.vvv.a', '.vkvkv.', 'uuvpvuu', '.uuuuu.'],
    },
  );

  /* ---------- foxes ---------- */
  pics(
    'fox-cub',
    { c: hex('#8a7462'), C: hex('#a48e7a'), d: hex('#66564a'), w: P.WHITEFUR, e: hex('#8aa0b0'), b: C.teal, r: MOUTH, k: K },
    {
      f: ['c.c.....', 'cCc.....', 'ceccCCc.', 'kwcccccc', '.cccccdc', '.c.c.c.w'],
      s: ['c....c.', 'cc..cc.', 'cCCCCc.', 'ceccec.', '.cwkwc.', '.ccccc.', '.cwwcc.', '.c.c.c.'],
      u: ['.........w', '.....cCc.c', 'c.c.cccccc', 'cCcccccc..', 'cecccc.c..', 'kwcc...c..', '.ccb...c..'],
      su: ['c.....c', 'cc...cc', 'cCCCCCc', 'ceCcCec', '.cwkwc.', '..wrw..', '.ccccc.', '.cwwwc.', '.c.c.c.'],
    },
  );

  pics(
    'urban-fox-mangy',
    {
      f: hex('#9a6a44'),
      F: hex('#b48458'),
      d: hex('#6e4a30'),
      g: hex('#8a7e78'),
      G: hex('#74686a'),
      w: C.cream,
      y: hex('#d8c850'),
      B: hex('#2e2c34'),
      b: BLACKHI,
      p: C.paper,
      s: C.steel,
      o: C.bone,
      r: MOUTH,
      t: C.white,
      k: K,
    },
    {
      f: [
        '........FFFFFf..',
        '..d.f.fFffffgff.',
        '..fFffffffffggf.',
        '.fyfffffffffgfgf',
        'kfffwwfffffffgGg',
        '.www.ffffffg..Gg',
        '.....ff.d.ff.d.g',
        '....ff..d.f..d.G',
        '...ff..d.ff.d..g',
        '...f...d.f..d...',
      ],
      s: [
        '.d.....d.',
        '.ff...ff.',
        '.fFfffFf.',
        '..yfffy..',
        '..ffwff..',
        '...wkw...',
        '..fwwwf..',
        '.fffwfff.',
        '.fgfffgf.',
        '.ff.f.ff.',
        '.ff...ff.',
        '.d.....d.',
      ],
      u: [
        '...BbB..............',
        '..BbBBB....FFFFFf...',
        '.BBBbBBBfFffffgff...',
        '.BbBBBBffffffggf....',
        'BBBBbBBfffffffgfgf..',
        'BbBBBBB.ffffffgGg...',
        'BBBbBBB.ff.d.ff.dGg.',
        'pBBBBsB.f..d.f..d.g.',
        '.pposs..f..d.f..d.g.',
      ],
      su: [
        '.d.....d.',
        '.ff...ff.',
        '.fFfffFf.',
        '..yfffy..',
        '..fwkwf..',
        '..wtttw..',
        '..wrrrw..',
        '..wtrtw..',
        '...www...',
        '..fffff..',
        '.fgfwfgf.',
        '.ff.f.ff.',
        '.ff...ff.',
      ],
    },
  );
};
