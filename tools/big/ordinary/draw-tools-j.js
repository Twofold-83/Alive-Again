/* Ordinary: tools, part j — the long-handled tools of the garden and what stands in the shed beside them, then the
 * large things of the yard and the workshop: ladders, sawhorses, a barrow, a sack truck, vices, chests, a jack.
 * The small ones are pixel art in text (H.art), as in parts f and g; the large ones are built from shapes.
 * The "used" pictures show the tool at work on a bigger canvas. */
module.exports = (kit, add, H) => {
  const { C, K, hex, blend } = kit;
  const { P, D, L, art } = H;

  /* the letters every picture here shares (those of parts f and g); a thing adds or replaces its own */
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
    o: hex('#5e4632'), // dark oily wood, bark
    O: hex('#7a5c40'),
    p: P.PINE, // the workpiece
    P: hex('#c8a472'),
    q: hex('#8c6c44'),
    b: C.brass,
    B: hex('#c0a04e'),
    r: C.rust,
    R: hex('#a05c38'),
    m: C.ash, // motion
    d: hex('#d2bd8e'), // dust, sawdust
    g: C.stone,
    G: C.stoneLight,
    x: P.BLACKP, // black plastic, rubber
    X: hex('#4a4850'),
    c: P.CANVAS,
    C: L(P.CANVAS),
    n: D(P.CANVAS),
    l: P.LEATHER,
    t: P.TIN,
    T: hex('#b0b3b6'),
    e: C.earth, // soil
    E: hex('#74573f'),
    F: C.leafLight, // leaves and grass
    L: hex('#6f8a4a'),
    D: C.leaf,
    u: hex('#6a8aa0'), // water
    U: hex('#9ab4c0'),
    N: hex('#a2382e'), // red paint
    M: hex('#7a2a24'),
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

  /* ---------- the long-handled tools of the garden ---------- */
  pix(
    'border-fork-ash',
    { K: P.PINK, O: hex('#241c1c') },
    {
      /* four tines need seven pixels: two columns more than planned */
      f: ['..HHH..', '..H.j..', ...rep(9, '...h...'), '...I...', 'IIrIIIi', 'S.S.S.s', 'S.S.S.s', 'S.E.S.s', 'SeS.Ees', 'S.S.S.s'],
      s: ['H.', 'H.', ...rep(9, 'h.'), 'I.', 'I.', 'S.', 'S.', 'Se', '.s', '.s'],
      u: [
        '...HHH...',
        '...H.j...',
        ...rep(6, '....h....'),
        '....I....',
        '.IIIrIIi.',
        '.S.S.S.s.',
        '.SEEEEes.',
        'EEEeEEeEe',
        '.EeEEeEe.',
        '.S.SKS.s.',
        '....K....',
        '.........',
        '.E.....e.',
        'EEeOOOeEe',
      ],
      su: [
        'HH.........',
        '.Hh........',
        '..h........',
        '...h.......',
        '...h.......',
        '....h......',
        '....h......',
        '.....h.....',
        '.....h..E..',
        '......IEEe.',
        'EeEEeEIEEEe',
        'eEEeEEeSEeE',
        'EeEEeEEeSeE',
      ],
    },
    true,
  );
  pix(
    'dutch-hoe',
    {},
    {
      f: ['.H..', ...rep(12, '.h..'), '.I..', 'IIIi', 'I..i', 'I..i', 'SSSs'],
      s: ['H.', ...rep(14, 'h.'), 'I.', 'I.', 'Ss'],
      u: ['....H.....', ...rep(6, '....h.....'), '....I.....', '...IIIi...', '.L.I..i.L.', 'L.dI..id.F', '.FLSSSsLF.', 'EEeEEEeEEe', 'eEEeEeEEee'],
      su: [
        '.............H',
        '............h.',
        '...........h..',
        '..........h...',
        '.........h....',
        '........h.....',
        '.......h......',
        '......h.......',
        '.L...I...d....',
        'L.F.I..d...d..',
        '.FSSS....d....',
        'EEeEEEeEEeEEEe',
        'eEEeEeEEeeEeEE',
      ],
    },
  );
  pix(
    'mattock-pick',
    {},
    {
      f: ['...O...', ...rep(11, '...o...'), '.IIoIi.', 'IIrIIIi', 'II....z', 'SS.....'],
      s: ['.O.', ...rep(11, '.o.'), '.I.', 'III', 'IrI', 'SSS'],
      u: [
        '......z......oO',
        '.....I...oooo..',
        '.E..IIooo......',
        '....II......g..',
        '.g..II.........',
        'EeEEeIIEEeEEeEE',
        'eEEeEESEeEEEeEe',
        'EEeEEEEeEeEEEee',
      ],
      su: ['..O...', '..o...', '..o..g', '..I...', 'E.I.E.', '.III..', 'EeSIeE', 'eESEEe', 'EEeEeE'],
    },
  );
  pix(
    'iron-bow-rake',
    {},
    {
      /* a rake wants four teeth: two columns more than planned */
      f: ['...H...', ...rep(12, '...h...'), '...r...', '..r.r..', '.r...r.', 'RrrIrri', 'r.I.r.i'],
      s: ['H.', ...rep(14, 'h.'), 'r.', 'r.', 'rr'],
      u: ['....H....', ...rep(5, '....h....'), '....r....', '...r.r...', '..r...r..', '.RrrIrri.', 'gr.I.r.iG', 'GgGgGGgGg', '.gG.g.Gg.'],
      su: [
        '............H',
        '...........h.',
        '..........h..',
        '.........h...',
        '........h....',
        '.......h.....',
        '......h......',
        '.....h.......',
        '....h........',
        '...r.........',
        '..r...G......',
        '.rr.gG.g.....',
        'gGrgGggGgGggG',
        'GggGgGggGgGgg',
      ],
    },
    true,
  );
  {
    /* split bamboo gone the colour of straw; dead leaves */
    const pal = { y: hex('#a8924e'), Y: hex('#c6b06c'), n: hex('#84703a'), A: hex('#b07a3a'), a: hex('#8a4f2c') };
    pix(
      'bamboo-leaf-rake',
      pal,
      {
        /* the pole wants a middle to the fan: one column more than planned */
        f: [
          '...Y...',
          '...y...',
          '...y...',
          '...Y...',
          '...y...',
          '...y...',
          '...Y...',
          '...y...',
          '...y...',
          '...y...',
          '...b...',
          '..yYy..',
          '..nYn..',
          '.nYnYn.',
          '.nYnYn.',
          'nYnYnYn',
          'nYnYnYn',
          'n.Y...n',
        ],
        s: ['Y.', ...rep(9, 'y.'), 'b.', ...rep(4, 'y.'), 'yn', '.y', '.n'],
        u: [
          '....Y....',
          ...rep(4, '....y....'),
          '....b....',
          '...yYy...',
          '..nYnYn..',
          'a.nYnYn.A',
          '.nYnYnYn.',
          '.nYnYnYn.',
          'aAnaYAnaA',
          'AaAaAaAaa',
          '.aAaAaAA.',
        ],
        su: [
          '.............Y',
          '............y.',
          '...........y..',
          '..........y...',
          '.........y....',
          '........y.....',
          '..a....y......',
          '......b....A..',
          '.A...yn.......',
          '....yn...a....',
          '..aynn........',
          '.AannaAaAa.a..',
          'AaAnAaaAaAaA.a',
        ],
      },
      true,
    );
  }

  /* ---------- cutting back ---------- */
  pix(
    'bypass-secateurs',
    { R: hex('#a8505a'), r: hex('#7e3844') },
    {
      /* a beak, a pivot and two handles: one column more than planned */
      f: ['.S.NNN', 'SSzb..', '...MMM'],
      s: ['NbM'],
      u: ['.RR......', 'RRrL.....', '.R.F.....', '..F......', '.........', '.....NNN.', '.SSSzb...', '..F..MMM.', '.LF......', '..F......'],
      su: ['.RR..', 'RRr..', '.RF..', '..F..', '.....', '.NSM.', '..F..', '.LF..', '..F..', '..F..'],
    },
    true,
  );
  pix(
    'long-handled-loppers',
    {},
    {
      f: ['..........HH', '.SSs....HHh.', 'SSsIiHHHh...', '.SzIrxhhh...', '........hhj.', '..........hj'],
      s: ['.SsIiHHHHHHH', 'SSz.........'],
      u: [
        '.OOo..........',
        '.OOo..........',
        '..OOo.........',
        '......d.......',
        '..SSs...HHHHH.',
        '.SSoIiHHh.....',
        '..SzIrxhhh....',
        '..PPo....hhhjj',
        '..OOo.........',
        '..OOo.........',
      ],
      su: ['.OOo........', '.OOo........', '..OOo.......', '......d.....', '.SsIiHHHHHHH', 'SSzPo.......', '..OOo.......', '..OOo.......'],
    },
  );
  {
    /* wheat */
    const pal = { y: hex('#a8904e'), Y: hex('#c9b060') };
    pix('sickle-crescent', pal, {
      f: ['.SIIi.', 'SI..Ii', 'I....I', '.....I', '....wW', '....vw'],
      s: ['Ii', 'I.', 'I.', 'I.', 'w.', 'v.'],
      u: [
        '.........Y.Y.Y',
        '..Y......Y.Y.Y',
        '.Y.y.....y.y.y',
        '..y.y....y.y.y',
        '...y.y...y.y.y',
        '....y.y..y.y.y',
        '.....y.y.y.y.y',
        '..SIIi...y.y.y',
        '.SI..Ii..y.y.y',
        '.I....I..y.y.y',
        '......Iy.y.y.y',
        '.....wWy.y.y.y',
        'EeEEevwEeEEeEE',
      ],
      su: [
        '.Y..Y.Y.',
        'Y...Y.Y.',
        '.y..y.y.',
        '..y.y.y.',
        '...yy.y.',
        '....y.y.',
        '..Ii..y.',
        '..I...y.',
        '..I...y.',
        '..I...y.',
        'y.w.y.y.',
        'EeEvEeEE',
      ],
    });
  }

  /* ---------- water, turf and soil ---------- */
  {
    /* dented copper, dark straps, a brass lance */
    const pal = { C: hex('#c07848'), c: P.COPPER, d: hex('#7a4428'), l: P.LEATHERD, V: hex('#5f8a78') };
    pix(
      'knapsack-sprayer-brass',
      pal,
      {
        /* the lance hangs clear of the tank: one column more than planned */
        f: ['..bb...', '.CCCc.B', 'ClCld.b', 'ClCldib', 'ClCld.b', 'ClCld.b', 'ClCld.b', 'ClVld.x', '.ccdxx.'],
        s: ['....w', '.bb.i', 'CCc.i', 'lCcdi', 'lCcdi', 'lCcdi', 'lCcdi', 'lCcd.', '.cd..'],
        u: [
          'U.U............',
          '.U.U.......bb..',
          'U.U.B.....CCCc.',
          '.U.U.b...ClCld.',
          '..U...b..ClCldi',
          '.U.....b.ClCldi',
          '.......x.ClCldi',
          '........xClCld.',
          '........xClVld.',
          '.........xccd..',
        ],
        su: [
          '.........U.U',
          '.bb.....U.U.',
          'CCc....B.U.U',
          'lCcd..b...U.',
          'lCcd.b......',
          'lCcdb.......',
          'lCcdiiw.....',
          'lCcd........',
          '.cd.........',
        ],
      },
      true,
    );
  }
  {
    /* green paint, and a hose gone pale and cracked */
    const pal = { G: hex('#4f6b4a'), g: hex('#3c5440'), h: hex('#8a9c5e'), H: hex('#a3b274'), n: hex('#667a48') };
    const reel = [
      '.GGGGGGGG.',
      '.G.hhhh.G.',
      '.GhHhhhnG.',
      '.hHggggnh.',
      '.hHgGgknh.',
      '.hhgSggnh.',
      '.hhggggnh.',
      '..hhnnnn..',
      'xX.hnnn.Xx',
      'xx..GG..xx',
    ];
    const edge = ['.GGGGG..', '.G...G..', 'GhHhHhG.', 'GnnnnnG.', 'GhHhHhGk', 'GnnnnnGS', 'GhHhHhG.', 'GnnnnnG.', 'xX...Xx.', 'xx.G.xx.'];
    const out = [
      '............',
      '............',
      '............',
      '.U..........',
      'U.U.........',
      '...U........',
      'u...U.......',
      '.....bB.....',
      '.......hh..h',
      'uU.......hh.',
    ];
    const outS = ['........', '........', '........', '........', '........', '.......U', '......U.', '....bB..', 'h..hh...', '.hh.....'];
    pix('hose-reel-cart', pal, {
      f: reel,
      s: edge,
      u: reel.map((r, j) => out[j] + r),
      su: edge.map((r, j) => (j === 2 || j === 3 ? 'GzZzzzG.' : r) + outS[j]),
    });
  }
  pix(
    'half-moon-edging-iron',
    {},
    {
      /* a T handle over a half moon: one column more than planned */
      f: ['.WWv.', ...rep(10, '..w..'), '..I..', '..I..', 'zsssz', 'SsSLs', '.SSS.'],
      s: ['W', ...rep(10, 'w'), 'I', 'I', 's', 'S', 'S'],
      u: [
        '....WWv....',
        ...rep(8, '.....w.....'),
        '.....I.....',
        '.....I....L',
        '...zsssz.Le',
        '...SsSssLe.',
        'LFLFLFLFe..',
        'FDFFDFFEEeE',
        'EeEEeEEeEEe',
      ],
      su: ['....W....', ...rep(8, '....w....'), '....I....', '....I...L', '....s..Le', '....S.Le.', 'LFLFSe...', 'FDFFSEEeE', 'EeEEeEEeE'],
    },
    true,
  );
  pix(
    'garden-riddle-sieve',
    {},
    {
      /* tilted to show its mesh: a row more than planned */
      f: ['.WWWWWW.', 'WztztztW', 'wwztztwv', '.weovvv.'],
      s: ['WWWWWWWw', 'wwwovvvv'],
      u: [
        '...WWWWWW...',
        'm.WgGtgGzW.m',
        '..wwzgGtwv..',
        'm..weovvv..m',
        '....e..E....',
        '...E..e..e..',
        '.....E..E...',
        '....e.E.....',
        '....EeEE....',
        '..eEEeEEEe..',
      ],
      su: ['.WWWWWWWw.', 'mwwwovvvvm', '...e..E...', '..E..e..e.', '....E..E..', '...e.E....', '...EeEE...', '.eEEeEEEe.'],
    },
    true,
  );
  {
    /* grey stone with lichen on it, in an iron yoke */
    const pal = { y: hex('#9a9a5a') };
    const long = [
      '..........ww',
      '.........I..',
      '........I...',
      '.iiiiiiI....',
      'iGGGGGGGGi..',
      'iGGgGGGgGi..',
      'igggyggggi..',
      'iggggggygi..',
      'izzgzzzzzi..',
      '.zzzzzzzz...',
    ];
    const end = [
      '.........ww.',
      '........I...',
      '..GGGG.I....',
      '.GGGGggI....',
      'GGGgggIg....',
      'GGggiIgg....',
      'Ggyggggz....',
      'Gggggzzz....',
      '.ggzzzz.....',
      '..zzzz......',
    ];
    pix('stone-garden-roller', pal, {
      f: long,
      s: end,
      u: [...long.map((r) => '.' + r + '.'), 'LLLFFFLLLFFFLL', 'FFFDDDFFFDDDFF'],
      su: [
        ...end.map((r, j) => (j === 3 || j === 7 ? '..m.' : j === 5 ? '.m..' : '....') + (j === 9 ? '..zzzz.L.FL.' : j === 8 ? '.ggzzzz..L..' : r)),
        'LLFFLLFFLLFLFLFL',
        'FFDDFFDDFFDFDFDF',
      ],
    });
  }
  {
    const pal = { C: hex('#c07848'), c: P.COPPER, d: hex('#7a4428'), V: hex('#5f8a78') };
    pix('watering-can-copper-long', pal, {
      f: ['.....cccc.', 'bB..CCCd.c', 'Bb..CCcd.c', '..C.CVcd.c', '...CCCcd.c', '....CCcdc.', '....Cccd..'],
      s: ['cccc', 'c..c', 'CCcd', 'CBbd', 'CbBd', 'CVcd', 'Cccd'],
      u: [
        '......CC....',
        '.....CCCcc..',
        '....CCCCcdd.',
        '....CCVccd.c',
        '...CCCccd..c',
        '..C..ccd.cc.',
        '.C....d.....',
        'bB..........',
        'Bb..........',
        'u.U.........',
        '.u.U........',
        'U.u.U.......',
      ],
      su: ['.cccc.', '.CCcd.', '.CCcd.', '.CBbd.', '.BBbb.', '.bBbb.', '......', '.U.u..', 'u...U.', '.U.u..'],
    });
  }
};
