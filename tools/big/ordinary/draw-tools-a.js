/* Ordinary: tools, part a — hammers and mauls, saws, chisels and edge tools, planes. Hand tools are tiny, so
 * all of them are pixel art in text (H.art); the "used" pictures show the tool at work on a bigger canvas. */
module.exports = (kit, add, H) => {
  const { C, K, hex } = kit;
  const { P, D, L, art } = H;

  /* the letters every picture here shares; a thing adds or replaces its own */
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
    o: hex('#5e4632'), // bark, dark oily wood
    O: hex('#7a5c40'),
    p: P.PINE, // the workpiece
    P: hex('#c8a472'),
    q: hex('#8c6c44'),
    b: C.brass,
    B: hex('#c0a04e'),
    r: C.rust,
    y: C.flameLight, // sparks
    Y: hex('#f0e2a0'),
    f: C.flame,
    m: C.ash, // motion
    d: hex('#d2bd8e'), // sawdust, shavings
    e: hex('#b09a6c'),
    g: C.stone,
    G: C.stoneLight,
    x: C.stoneDark,
    c: P.CANVAS,
    C: L(P.CANVAS),
    n: D(P.CANVAS),
    l: P.LEATHER,
    L: hex('#8a6244'),
    t: P.TIN,
    T: hex('#b0b3b6'),
    k: K,
  };
  const rep = (n, s) => Array(n).fill(s);
  /** A thing from four pieces of pixel art: v = { f, s, u, su } (s and su may be left out for a round thing). */
  const pix = (slug, pal, v) => {
    const dim = (a) => [a[0].length + 2, a.length + 2];
    const put = (c, a, name) => {
      if (a.some((l) => l.length !== a[0].length)) throw new Error(`${slug}.${name}: rows of unequal length: ${a.map((l) => l.length)}`);
      if (a[0].length + 2 !== c.w || a.length + 2 !== c.h) throw new Error(`${slug}.${name}: art ${dim(a)} on a canvas ${c.w} x ${c.h}`);
      art(c, 1, 1, a, { ...B, ...pal });
    };
    add(slug, {
      f: (c, used) => put(c, used ? v.u : v.f, used ? 'u' : 'f'),
      us: dim(v.u),
      ...(v.s ? { s: (c, used) => put(c, used ? v.su : v.s, used ? 'su' : 's'), sw: dim(v.s)[0], sh: dim(v.s)[1], sus: dim(v.su) } : {}),
    });
  };

  /* ---------- hammers and mauls ---------- */
  pix(
    'ball-peen-hammer',
    {},
    {
      f: ['Ss....', 'zshhhj'],
      s: ['Ss.', 'szh'],
      u: ['...m......', '.m...m..hj', 'm..m..hhj.', '.m..hhh...', '.Sshh.....', '.ss.......', 'yzz.y.....', 'iibbii....'],
      su: ['..h.', '..h.', '..h.', '.Ss.', '.ss.', 'yzzy', 'ibbi'],
    },
  );
  pix(
    'sledgehammer-long-handle',
    {},
    {
      f: ['.h.', '.h.', '.s.', ...rep(10, '.h.'), 'Ssz', 'szr', 'zrz'],
      s: ['h.', 'h.', 's.', ...rep(10, 'h.'), 'Ss', 'sz', 'zr'],
      u: [
        '......mmmm......',
        '....mm....mm....',
        '...m........m...',
        '..m...........h.',
        '.m...........h..',
        '.m..........h...',
        '............h...',
        '...........h....',
        '..........h.....',
        '.........h......',
        '..g......h......',
        'g...g...h.......',
        '..g....h..g.....',
        '.g..Ssz...g.....',
        '....szrg........',
        '..GGgggggx......',
      ],
      su: [
        '......h...',
        '......h...',
        '......h...',
        '.....h....',
        '.....h....',
        '.....h....',
        '....h.....',
        '....h.....',
        '....h.....',
        '...h......',
        '.g.h....g.',
        '...h......',
        'g.Ssz..g..',
        '..szr.g...',
        '.GggggxX..',
      ],
    },
  );
  pix(
    'beech-mallet-carpenters',
    {},
    {
      f: ['Ww...', 'wwhhj', 'wv...'],
      s: ['WWw.', 'wwwh', 'wwv.'],
      u: ['..m.......', '.m..m.....', '.WW....hj.', '.wwhhhh...', '.wv.......', '.b........', '.s...d....', 'dsd.d.....', 'ppppppq...'],
      su: ['.WWw.', '.wjw.', '.wwv.', '..b..', '..s..', 'd.s.d', 'pppqq'],
    },
  );
  pix(
    'cobblers-hammer-round',
    { h: P.WALNUT, H: L(P.WALNUT) },
    {
      f: ['SS...', 'SshHh'],
      s: ['.S.', 'SSs', '.s.'],
      u: ['......hhH.', '....hhh...', '.Ss.......', '.SS.......', '.ss..b....', 'LbLbLbLLl.', '.llllllll.', '....zz....', '...zzzz...'],
      su: ['..h..', '..h..', '.Ss..', '.SS..', '.ss..', 'LbLbL', '.lll.', '..z..', '.zzz.'],
    },
  );
  pix(
    'stonemason-lump-hammer',
    {},
    {
      f: ['Ii..', 'iihh'],
      s: ['Iih', 'ii.'],
      u: ['.......hh.', '....Iihh..', '....ii....', '....s.....', '...s......', 'g..GGGGGGg', '.g.gggggxx', '...gggxxxx'],
      su: ['..h...', '..h...', '.Ii...', '.ii...', '..s...', 'g.s...', '.GGGg.', '.gggx.'],
    },
  );
  pix(
    'splitting-maul-wedge',
    {},
    {
      f: [...rep(11, '.h.'), 'Ss.', 'sss', 'zs.'],
      s: [...rep(11, 'h'), 'S', 's', 'z'],
      u: [
        '.........hj.',
        '.d.....hh...',
        '....Sshh..d.',
        '.d..ss......',
        '.oPP.sPPo...',
        '.oPPpzpPPo..',
        'oPPp...pPPo.',
        'oPpp...ppPo.',
        '.oppp.pppo..',
        '.opppppppo..',
        '..oppppqo...',
        '..oooooo....',
      ],
      su: ['...h...', '...h...', '..Ss...', '..ss...', 'd..s..d', '.oPsPo.', '.oPzpo.', '.oPkpo.', '.oppqo.', '.oppqo.', '.oooo..'],
    },
  );

  /* ---------- saws ---------- */
  pix(
    'panel-saw-brass-screws',
    {},
    {
      f: ['.....SSSSaAa', '..SSSsssbaka', 'szszszszbaaa'],
      s: ['SsssssssbaAa'],
      u: [
        '...........aA.',
        '..........aka.',
        '.........Sbaa.',
        '........Sss...',
        '.......Sss....',
        'pPPPPPSssPPPPp',
        'ppppppsspppppq',
        '....dSsd......',
        '...d.s.d......',
        '..dddddd......',
      ],
      su: ['..a...', '..A...', '..a...', '..s...', '..s...', 'PPsPPp', 'ppsppq', '.ds...', '..sd..', '.ddd..'],
    },
  );
  pix(
    'hacksaw-blue-frame',
    { u: hex('#4a6282'), U: hex('#6a82a0'), x: P.BLACKP, X: hex('#45434c') },
    {
      f: ['Uuuuuuuu..', 'u......uxX', 'szszszszxx'],
      s: ['uuuuuuuuxx'],
      u: ['..Uuuuuuuu..', '..u......uxX', '..szsYYszsxx', '...tTTTTt...', '.y.Tt..tT...', '...tT..Tt.y.', '.y..tttt....', '......y.....'],
      su: ['....x.....', '....u.....', '....u.....', 'tTTTYTTTTt', 'ttttsttttz', '...y.y....', '..y...y...'],
    },
  );
  pix(
    'coping-saw-fine',
    {},
    {
      f: ['SSSSS..', 's...s..', 's...s..', 'zzzzzww'],
      s: ['S', 's', 's', 'w'],
      u: ['.zSSSSSS..', '.z.....s..', '.z.....s..', 'PzPPPp.s..', 'pzpppq.s..', 'dz.....s..', '.zsssssS..', '.w........', '.w........'],
      su: ['..S...', '..s...', '..s...', 'PPsPPp', 'ppsppq', '.ds...', '..w...', '..w...'],
    },
  );
  pix(
    'two-man-crosscut-saw',
    { o: hex('#5a4634'), O: hex('#6e5640'), v: hex('#43342a') },
    {
      f: ['h..........................h', 'hSSSSSSSSSSSSSSSSSSSSSSSSSSh', 'jssssrsssssssssrssssssrssssj', '....s.s.s.s.s.s.s.s.s.s.s...'],
      s: ['h..........................h', 'hssssssssssssssssssssssssssh'],
      u: [
        '...........oooooooo...........',
        '.........ooPPPPPPPPoo.........',
        '........oPPPppppppPPPo........',
        '.h......oPPppPPPPppPPo......h.',
        '.hSSSSSSSSSSSSSSSSSSSSSSSSSSh.',
        '.jssssrsssssssssrssssssrssssj.',
        '.....s.s.oPppPPppPPo.s.s.s....',
        '.........oPPPppppPPo..........',
        '..........ooPPPPPoo...........',
        '.....d......ooooo.....d.......',
        '.......d.dddddddd..d..........',
        '.....ddddddddddddddddd........',
      ],
      su: [
        '........h.........',
        '........h.........',
        'ooOOOOOOsOOOOOOOoo',
        'oooooooosoooooooov',
        'oovooooosooooovooo',
        'oooooovoooooooooov',
        'vooooooooovoooooov',
        'vvvvvvvvvvvvvvvvvv',
        '......dddd........',
        '....dddddddd......',
      ],
    },
  );
  pix(
    'tenon-saw-brass-back',
    {},
    {
      f: ['bBBBBBBwWw', 'ssssssswkw', 'szszszswwv'],
      s: ['bBBBBBBwWw'],
      u: ['.bBBBBBBwWw.', '.ssssssswkw.', '.szszszswwv.', '.OOPPPPd....', '.OoppPqdd...', 'oooooooooooq', 'oq..........'],
      su: ['..w...', '..W...', '..b...', '..s...', 'PPsPPp', 'ppppdq', 'oooooo'],
    },
  );
  pix(
    'mitre-box-and-saw',
    { g: hex('#a08442'), G: hex('#c4a65a') },
    {
      f: ['......bBBBBwWw', '......ssssswkw', 'PPPPkPsssPkPPp', 'ppppkppppkpppq', 'pppppppppppppq', 'qqqqqqqqqqqqqq'],
      s: ['..wW..', '..wk..', 'P.ss.p', 'p.ss.q', 'p....q', 'pppppq'],
      u: [
        '........bBBBBwWw..',
        '........ssssswkw..',
        'GGGGGGGGsssGGGGGGG',
        'ggPPPPkPgggkPPPpgg',
        '..ppppkppdpkpppq..',
        '..pppppddddppppq..',
        '..qqqqqqqqqqqqqq..',
      ],
      su: ['m.wW.m', '..wk..', 'P.ss.p', 'pGGs.q', 'pgg..q', 'pppppq'],
    },
  );
  pix(
    'bucksaw-cord-frame',
    { c: hex('#a89468'), t: hex('#6e5f4a'), x: hex('#6e5a40') },
    {
      f: ['hccccccccccH', 'h.....t....h', 'h.....t....h', 'hhhhhhhhhhhj', 'h.....t....h', 'h..........h', 'h..........h', 'szszszszszsz'],
      s: [...rep(7, 'h'), 's'],
      u: [
        '..hccccccccccH..',
        '..h.....t....h..',
        '..h.....t....h..',
        '..hhhhhhhhhhhj..',
        '..h.....t....h..',
        '..h...oooo...h..',
        '..h..oPPPPo..h..',
        '..szszszszszsz..',
        '.x...oPppPo...x.',
        '..x..oPPPPo..x..',
        '...x..oooo..x...',
        '....x......x.d..',
        '.....x....x..d..',
        '......x..x......',
        '.......xx...dd..',
        '......x..x.dddd.',
      ],
      su: [
        '.....h......',
        '.....h......',
        '.....h......',
        '.....h......',
        '.....h......',
        'oOOOOsOOOOOo',
        'ooooosooooov',
        'ovoooooooovv',
        '.x..d....x..',
        '.x.ddd...x..',
        '.x.dd....x..',
      ],
    },
  );

  /* ---------- chisels and edge tools ---------- */
  pix(
    'chisel-roll-canvas',
    { w: hex('#c2a85e') },
    {
      f: ['cwcwcwcwcC', 'cscscscscc', 'nnnnnnnnnn', 'cccccccccl'],
      s: ['.w.', '.w.', 'ccC', 'nnn'],
      u: ['...Y......', '...S......', '...s......', '...w......', '..........', 'cwcccwcwcC', 'cscncscscc', 'nnnnnnnnnn', 'cccccccccl'],
      su: ['.Y.', '.S.', '.s.', '.w.', '...', '.w.', 'ccC', 'nnn'],
    },
  );
  pix(
    'firmer-chisel-ash',
    {},
    {
      f: ['SSSsbWW', 'sszzbwv'],
      s: ['SWw', 'swv'],
      u: ['...W....', '...w....', '...w....', '...b....', '...s....', 'dd.s....', 'd.ds....', 'PPPsPPPp', 'pppkpppq'],
      su: ['..W..', '..w..', '..w..', '..b..', '.SSs.', 'dSSs.', 'dsss.', 'PPPPp', 'ppppq'],
    },
  );
  pix(
    'carving-gouges-tray',
    { w: hex('#a8854a'), W: hex('#c2a064') },
    {
      f: ['w.W.w.W.', 'wswswsws', 'OOOOOOOO', 'oooooooq'],
      s: ['.w..', 'ww.w', 'OOOO', 'oooq'],
      u: ['.d......', 'd.S.....', '.d.s....', '....w...', '.....w..', 'w.W...W.', 'wsws.sws', 'OOOOOOOO', 'oooooooq'],
      su: ['.d..', 'dS..', '.s..', '.w..', '....', '.w..', 'ww.w', 'OOOO', 'oooq'],
    },
  );
  pix(
    'drawknife-two-handled',
    {},
    {
      f: ['w........w', 'w........w', 'vSSSsSSSrv'],
      s: ['wsssssssSw'],
      u: [
        '.....dd.......',
        '....d..d......',
        '....d.d.......',
        '.....d........',
        '..w...d....w..',
        '..w...d....w..',
        '..vSSSSSSSSv..',
        '.....PPPp.....',
        '.....pppq.....',
        '....oooooo....',
      ],
      su: ['....dd......', '...d..d.....', '...d.d......', '....dw......', '....ds......', 'PPPPPPPPPPPp', 'pppppppppppq'],
    },
  );
  pix(
    'spokeshave-iron',
    {},
    {
      f: ['..iSi..', 'iiiIiii'],
      s: ['.S.', 'iIi'],
      u: ['....dd.....', '...d..d....', '.....d.....', '....iSi....', '..iiiIiii..', '....PPp....', '....ppq....'],
      su: ['....dd....', '...d.d....', '....dS....', '....iIi...', 'PPPPPPPPPp', 'pppppppppq'],
    },
  );
  pix(
    'froe-and-club',
    { C: hex('#9a7c56'), c: hex('#7a5f40') },
    {
      f: ['w.....CC', 'w.....Cc', 'w....Cc.', 'w....c..', 'w....c..', 'iIII.c..'],
      s: ['w.CC', 'w.Cc', 'w.Cc', 'w..c', 'w..c', 'i..c'],
      u: [
        '..........c.',
        '.........c..',
        'w.......c...',
        'w.....CCc...',
        'w.....CCc...',
        'iIIIIIIII...',
        '.oPPPPp.Pp..',
        '.oPPPPp.Pp..',
        '.oPPPPp..Pp.',
        '.oPPPPp..Pq.',
        '.oppppq...pq',
        '.oooooq.....',
      ],
      su: ['...c....', '...c....', '..CCc...', '..CCc...', '...I....', 'oPPi.Pp.', 'oPPp.Pp.', 'oPPp..Pp', 'oPPp..Pq', 'oppq...p', 'oooq....'],
    },
  );
  pix(
    'leather-awl-and-thread',
    { y: hex('#b89a3a'), Y: hex('#d2b654') },
    {
      f: ['.w.Y', 'sw.y'],
      s: ['w.Yy', '..yy'],
      u: ['.w......', '.w....y.', '.s...y..', 'LsLLyLLl', 'llllylll', '.s..y...'],
      su: ['.w..', '.w..', '.s.y', 'LsLy', '.s.y'],
    },
  );

  /* ---------- planes ---------- */
  pix(
    'jack-plane-iron',
    { R: hex('#7a4034'), r: hex('#5e2f24') },
    {
      f: ['....s..R..', '.R.sb..rR.', 'iIIIIIIIIi', 'iiiiiiiiiz'],
      s: ['.R.', '.r.', 'iIi', 'iiz'],
      u: [
        '....dd........',
        '...d..d.......',
        '...d.d........',
        '....d.s..R....',
        '..R.dsb..rR...',
        '..iIIIIIIIIi..',
        '..iiiiiiiiiz..',
        'PPPPPPPPPPPPPp',
        'pppppppppppppq',
      ],
      su: ['.dd..', 'd..d.', '.d.d.', '..d..', '..R..', '..r..', '.iIi.', '.iiz.', 'PPPPp'],
    },
  );
  pix(
    'moulding-plane-beech',
    {},
    {
      f: ['...oW...', 'WWWWWWWW', 'wvwwvwwv'],
      s: ['.W.', 'WWw', 'www', 'w.v'],
      u: ['.....dd.....', '....d..d....', '....d.d.....', '.....doW....', '..WWWWWWWW..', '..wwwwwwwv..', 'PPPPPPPPPPPp', 'pppppppppppq'],
      su: ['.dd..', 'd..d.', '.d.W.', '..WWw', '..www', '..w.v', 'PPp.p', 'ppppq'],
    },
  );
  pix(
    'jointer-plane-wooden',
    {},
    {
      f: ['.......oS...w...', '.......os..ww...', 'WWWWWWWWWWWWWWWW', 'wwwwwwwwwwwwwwwv'],
      s: ['.w.', '.w.', 'WWw', 'wwv'],
      u: [
        '........dd....dd......',
        '.......d..d..d..d.....',
        '.......d...dd....d....',
        '........d.oS...w.d....',
        '.........dos..ww......',
        '...WWWWWWWWWWWWWWWW...',
        '...wwwwwwwwwwwwwwwv...',
        'PPPPPPPPPPPPPPPPPPPPPp',
        'pppppppppppppppppppppq',
      ],
      su: ['.dd..', 'd..d.', 'd.d..', '.d...', '..w..', '..w..', '.WWw.', '.wwv.', 'PPPPp'],
    },
  );
};
