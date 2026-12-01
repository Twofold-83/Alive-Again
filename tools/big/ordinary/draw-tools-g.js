/* Ordinary: tools, part g — heat, oil, glue and paint; power tools; and the large things of the workshop and the
 * yard: ladders, sawhorses, barrows, vices, chests, a jack. The small ones are pixel art in text (H.art), as in
 * parts a and b; the large ones are built from shapes. The "used" pictures show the tool at work. */
module.exports = (kit, add, H) => {
  const { C, K, hex, blend } = kit;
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
    a: hex('#9a6a44'), // apple wood, cork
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
    m: C.ash, // motion, smoke
    d: hex('#d2bd8e'), // sawdust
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
    u: hex('#6a8aa0'), // a drop of water, glass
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

  /* ---------- digging ---------- */
  {
    const pal = { E: C.earth, e: D(C.earth), O: hex('#241c1c') };
    pix('post-hole-digger', pal, {
      f: ['H..H', ...rep(10, 'h..h'), 'h..j', 'iIIi', 'S..s', 'S..s', 'SE.s', 'SEez', '.Sz.'],
      s: ['.H.', ...rep(11, '.h.'), '.I.', 'SSs', 'SSs', 'SEs', 'SEz', '.s.'],
      u: [
        'H........H',
        'h........h',
        '.h......h.',
        '.h......j.',
        '.h......j.',
        '..h....j..',
        '..h....j..',
        '..h....j..',
        '...h..j...',
        '...h..j...',
        '...h..j...',
        '...h..j...',
        '...iIIi...',
        '...SEEs...',
        '...SEes...',
        '...SEez...',
        '....Sz....',
        '.....e....',
        '..E.......',
        '.......e..',
        '..Ee..eE..',
        '.EEeOOeEe.',
      ],
      su: ['..H..', ...rep(11, '..h..'), '..I..', '.SSs.', '.SEs.', '.EEe.', '..e..', '.....', '...e.', '.....', '.E.e.', 'EeOeE'],
    });
  }

  /* ---------- heat, oil, glue and paint ---------- */
  pix(
    'paraffin-blowlamp-brass',
    { n: hex('#6e5524'), F: hex('#6f9fd0'), U: hex('#9cc8e8'), W: hex('#e0eef2') },
    {
      /* the burner has to arch out beyond the tank: one column more than planned */
      f: ['Iib..', '..b.o', '.BBbo', '.Bbbo', '.Bbn.', '.bnn.'],
      s: ['.Ii.', '.iz.', '.Bb.', 'BBbb', 'Bbbn', 'bbnn'],
      u: ['.m.m.......', 'm.m........', 'FUUWWIib...', '.......b.o.', '......BBbo.', '......Bbbo.', '......Bbn..', '......bnn..'],
      su: ['.UU.', 'UizU', '.UU.', 'BBbb', 'Bbbn', 'bbnn'],
    },
    true,
  );
  pix(
    'soldering-iron-stand',
    { Q: hex('#b0a060'), G: hex('#5f7a5e'), g: hex('#4a6149') },
    {
      /* an iron, its coil, a reel and a sponge do not fit 7 x 3: two columns and a row more than planned */
      f: ['.....ZaAx', '...ZsS...', '..sS.Z.Tt', 'zS.Z...Tt', 'QQiIIIitz'],
      s: ['.aA.', '.ZZ.', 'ZsSZ', '.ZZ.', 'iIIi'],
      u: ['..m......', '...m.....', '..m....Ax', '...m..aA.', '.....sa..', '....Ss...', '...zS....', 'gGgYGgbGg'],
      su: ['.m...', '..m..', '.m.A.', '...a.', '..s..', '..S..', '..z..', 'gGYGg'],
    },
    true,
  );
  pix(
    'glue-pot-cast-iron',
    { g: hex('#8a5a2c'), G: hex('#b07a3a') },
    {
      /* the brush stands up out of the pot: taller than planned */
      f: ['...w.', '...w.', 'IgGwI', 'iIiiz', 'iIgiz', '.iiz.'],
      u: ['.m...', 'm..w.', '.m.w.', 'm..b.', '...G.', '...g.', 'IgGgI', 'iIiiz', 'iIgiz', '.iiz.'],
    },
    true,
  );
  pix(
    'pump-oil-can',
    { o: hex('#3a3026') },
    {
      /* the long spout needs its length: two columns more than planned */
      f: ['S......', '.S...Zz', '..S..z.', '...TTTt', '..TTTtz', '..Tttzz'],
      s: ['.Zz.', '..z.', '.TTt', 'TStz', 'Tttz', 'ttzz'],
      u: ['.....Tt.', '....TTtZ', '...TTtzZ', '..S.tz..', '.S......', 'S.......', '........', 'o.......'],
      su: ['.Zz.', '.TTt', 'TTtz', 'TStz', '.Sz.', '....', '.o..'],
    },
    true,
  );
  pix(
    'paint-roller-and-tray',
    { G: hex('#8a9a7a'), g: hex('#6f7f62'), n: hex('#55634c') },
    {
      f: ['GGGGG...', 'gggggsxX', 'TgGGgTTt', '.ttgttz.'],
      s: ['.GGg.', '.gXn.', 'TTTTt', '.ttz.'],
      u: ['GGGGG...', 'gggggs..', '.g...s..', '.....x..', '.g....X.', '........', 'TgGGgTTt', '.ttgttz.'],
      su: ['.GGg.', '.gXn.', '.gg..', '..g..', '.....', '..g..', 'TTTTt', '.ttz.'],
    },
  );
  pix(
    'plasterers-hawk-and-float',
    {},
    {
      /* the float lies beside the hawk: three columns more than planned */
      f: ['.gGGg....', 'TTTTTTt..', '...w.....', '...w..wW.', '...v.PPPp'],
      s: ['.gGg.', 'TTTTt', '..w..', '..w..', '..v..'],
      u: ['.....Pp..', '....PpwW.', '..gPpw...', '.gGGg....', 'TTTTTTt..', '...w.....', '...w.....', '...v.....'],
      su: ['...Pp.', '..wPp.', '.gGPp.', 'TTTTt.', '..w.g.', '..w...', '..v..g'],
    },
    true,
  );

  /* ---------- power tools ---------- */
  pix(
    'angle-grinder',
    {},
    {
      /* a disc under its guard is four pixels high: a row and a column more than planned */
      f: ['.XXX......', 'XSSsX.x...', 'SsksGGGgxx', 'SSssgggzxx', '.sss.....x'],
      s: ['X.x.', 'XGGg', 'SGgz', 'Sgzz', 's...'],
      u: ['......XXX.......', '.y...XSSsX.x....', '...f.SsksGGGgxx.', 'y.y.ySSssgggzxx.', '.f.yfYYss......x', 'y..yzZZZZZZZZz..', '..y.zzzzzzzzzz..'],
      su: ['.X.x..', '.XGGg.', '.SGgz.', '.Sgzz.', '.Y....', 'ZZZzy.', 'zzzz.f', '.y.y..'],
    },
    true,
  );
  pix(
    'circular-saw-handheld',
    { O: hex('#b87840'), o: hex('#96602f') },
    {
      f: ['...O.xXx', '.OOOOx.x', 'OOSSsOxx', 'OSskSso.', 'TTTTTTTt'],
      s: ['.xX..', '.OOo.', 'OOoo.', 'OsOo.', 'TTTTt'],
      u: [
        '....O.xXx.....',
        '..OOOOx.x...d.',
        '.OOmSmOxx..d.d',
        '.OmSkmso..d.d.',
        '.TTTTTTTTd....',
        'PPPPPPPPPPPPPp',
        'pppppppppppppq',
        '..m.m.........',
        '...m..........',
      ],
      su: ['.d.xX..', 'd.OOo.d', '.OOoo..', 'dOsOo.d', 'TTTTTt.', 'PPPPPp.', 'ppmppq.', '..m....'],
    },
  );
  pix(
    'belt-sander',
    { U: hex('#6a8098'), u: hex('#506478') },
    {
      f: ['.x..xXx.', 'UUUUUucC', 'UuuuuunC', 'rRaRaRr.'],
      s: ['.xX.', 'UUUu', 'Uuuu', 'RaRr'],
      u: ['...e....e...', '.e.x..xXx.e.', 'e.UUUUUucC.e', '.eUuuuuunCe.', 'e.mrmRmrm.e.', 'PPPPPPPPPPPp', 'pppppppppppq'],
      su: ['.e..e.', 'e.xX.e', '.UUUu.', 'eUuuue', '.mRmr.', 'PPPPPp', 'pppppq'],
    },
  );
  pix(
    'nail-gun-framing',
    { Y: hex('#b89a44'), y: hex('#967c34') },
    {
      f: ['XXx.....', 'YYYYYYyx', 'Yyy.sSsx', 'YysSs..x', 'z.......'],
      s: ['XXx.', 'YYy.', 'Yyy.', '.sS.', '.z..'],
      u: ['.m..m...m..', '..XXx......', '..YYYYYYyx.', 'm.Yyy.sSsx.', '..YysSs..x.', '..z.......x', 'PPSPPPPPPPp', 'pppppppppqq'],
      su: ['m....m', '.XXx..', '.YYy..', 'mYyy.m', '..sS..', '..z...', 'PPSPPp', 'pppppq'],
    },
  );
  pix(
    'bench-grinder-electric',
    { M: hex('#6f8484'), N: hex('#566a6a') },
    {
      f: ['.u......u.', 'XX.MMMM.XX', 'GgzMMNNzGg', 'GgXMkNNXGg', '...MMNN...', '.oOOOOOOo.'],
      s: ['uXXXX.', 'XGGGgX', 'GGkggN', '.GggM.', '..MN..', 'oOOOOo'],
      u: ['.....u......u.', '....XX.MMMM.XX', 'wwSSmGzMMNNzmG', '...yGmXMkNNXGm', '..y.f..MMNN...', '.y.y.oOOOOOOo.'],
      su: ['..uXXXX.', '..XmGmgX', 'wSGmkmgN', '.y.GmgM.', 'y.f.MN..', '.yoOOOOo'],
    },
  );
};
