/* Ordinary: accessories, part c — work gloves, things worn on the wrist and in the cuff, and bags and cases.
 * All pixel art in text (H.art): written is only the inside of each thing; the outline and the shaded right edge
 * come afterwards. Every picture gets exactly the canvas its rows need. */
module.exports = (kit, add, H) => {
  const { C, hex } = kit;
  const { P, D, L, art } = H;
  const size = (rows) => [Math.max(...rows.map((r) => r.length)) + 2, rows.length + 2];
  /**
   * A thing wholly in pixel art. v = { f, s, u, su }: the rows of the front, the side, the used and the
   * used-from-the-side picture (s and su left out: the thing is round, the front is drawn again).
   * pal: the colours of the letters; v.pu: other colours for the used pictures.
   */
  const thing = (slug, pal, v) => {
    const pu = v.pu || pal,
      [w, h] = size(v.f),
      o = { w, h, us: size(v.u), f: (c, used) => art(c, 1, 1, used ? v.u : v.f, used ? pu : pal) };
    if (v.s) {
      const [sw, sh] = size(v.s);
      Object.assign(o, { sw, sh, sus: size(v.su), s: (c, used) => art(c, 1, 1, used ? v.su : v.s, used ? pu : pal) });
    }
    add(slug, o);
  };
  const INK = hex('#34323c'), // black leather and plastic, lifted enough to read against the outline
    HOLLOW = hex('#30252a'), // the dark inside of an open bag
    PAPER = hex('#c8bea3'),
    WHITE = hex('#d8d4c6'),
    SILVER = hex('#a9adb4'),
    TARNISH = hex('#7d8086');

  /* ---------- gloves ---------- */
  {
    const Y = hex('#b8a24a');
    thing(
      'rubber-gloves-yellow',
      { y: Y, l: L(Y), d: hex('#94803a'), c: hex('#cdb964'), k: hex('#6a5a28') },
      {
        f: ['.cc.cc..', '.ly.dd..', 'lyyyddd.', 'yyyyyddd', '.yykydd.', '.y.y.d.d'],
        s: ['.c.', '.yd', 'lyd', 'yyd', '.yd', '.y.'],
        u: ['.y.y.y.y..', '.y.y.y.y..', '.lyyyyyy.y', 'lyyyyyyyyy', 'yyyyyyyyyd', '.yyyyyyyd.', '..yyyydd..', '...cc.....'],
        su: ['.y.y.', '.y.y.', '.lyy.', 'lyyyy', 'yyyyd', 'yyyyd', '.yyd.', '..c..'],
      },
    );
  }
  {
    const G = P.WOOL;
    thing(
      'fingerless-gloves-wool',
      { g: G, G: hex('#726c5e'), l: L(G), f: hex('#a39c8a'), r: hex('#5e5a50'), t: hex('#9a9484') },
      {
        // each glove: three finger stubs, the palm with its thumb, a ribbed cuff
        f: ['l.g.g.....l.g.g', 'l.g.g.....l.g.g', 'lgggg.g.g.lgggg', 'lgGggg...gggGgg', 'lgGgg.....lgGgg', '.rtr.......rtr.', '.rtr.......rtr.'],
        s: ['l..', 'l..', 'lg.', 'lGg', 'lg.', 'r..', 'r..'],
        u: [
          'l.g.g..............',
          'l.g.g..............',
          'lgggg.g.g.l.g.g.tt.',
          'lgGggg...gggGggt..t',
          'lgGgg.....lgGgg...t',
          '.rtr.......rtr...t.',
          '.rtr.......rtr.tt..',
        ],
        su: ['l.....', 'l.....', 'lg.tt.', 'lGt..t', 'lg...t', 'r...t.', 'r.tt..'],
      },
    );
  }

  /* ---------- on the finger, the wrist and the cuff ---------- */
  {
    const G = hex('#a88c44');
    thing(
      'wedding-band-worn',
      { g: G, l: L(G), d: D(G), i: hex('#5e4a22'), W: C.glow },
      { f: ['.l.', 'g.g', '.g.'], s: ['l', 'g', 'g'], u: ['.lg.', 'gWig', '.gd.'], su: ['.l.', 'gWg', '.d.'] },
    );
  }
  {
    const S = P.STEEL;
    thing(
      'trench-watch-caged',
      { s: P.LEATHER, S: P.LEATHERD, c: S, l: L(S), d: D(S), F: C.bone, g: hex('#5a5c66'), o: P.CHROME, k: hex('#2a2830') },
      {
        f: ['.sSs.', '.lcc.', 'cFgFc', 'cgFgco', 'cFgFc', '.ccd.', '.sSs.'],
        s: ['.s.', '.s.', 'lcc', 'coc', 'ccd', '.s.', '.s.'],
        u: ['.....sSs.', '.g.g.lcc.', 'g.g.cFFFc', '.g.gckkFco', 'g.g.cFkFc', '.g...ccd.', '.....sSs.'],
        su: ['...s.', 'g..s.', '.glcc', '..coc', '..ccd', '...s.', '...s.'],
      },
    );
  }
  thing(
    'digital-watch-black',
    { k: P.BLACKP, b: P.GREYP, G: hex('#7f857c'), s: INK, S: hex('#44424e'), g: hex('#a8cc9a'), W: hex('#d4e8c4') },
    {
      f: ['.sSs.', 'bkkkb', 'kGGGk', 'bkkkb', '.sSs.'],
      s: ['.s', 'bk', 'kk', 'bk', '.s'],
      u: ['.sSs.', 'bkkkb', 'kWgWk', 'bkkkb', '.sSs.'],
      su: ['.s', 'bk', 'gk', 'bk', '.s'],
    },
  );
  {
    const S = hex('#9da1a8');
    thing(
      'nurse-fob-watch',
      { p: P.CHROME, c: S, l: L(S), d: D(S), F: C.bone, k: hex('#2a2830'), a: C.ash, r: hex('#a03028') },
      {
        f: ['.ppp.', '..c..', '.lcc.', 'cFFFc', 'cFkFc', '.ccd.'],
        s: ['p', 'c', 'l', 'c', 'c', 'd'],
        u: ['...ppp...', '....c....', '...lcc...', 'a.cFrFc.a', '..cFFrc..', '...ccd...'],
        su: ['..p..', '..c..', '..l..', 'a.c.a', '..c..', '..d..'],
      },
    );
  }
  thing(
    'charm-bracelet',
    { s: SILVER, S: TARNISH, h: hex('#5a5c68'), k: C.brass, b: hex('#6f8494'), w: C.bone },
    {
      f: ['h.sSs.k', '.S...s.', '.s...S.', 'b.SsS.w'],
      s: ['sSsSsSs', 'h.k.b.w'],
      u: ['..s....', '.S.s...', '.s.S...', '.S.s.k.', '.sSsh..', '.b.w...'],
      su: ['.s..', '.S..', '.s..', '.S.k', '.sh.', 'b.w.'],
    },
  );
  thing(
    'cufflinks-enamel-pair',
    { o: C.gold, O: L(C.gold), G: hex('#2e4a3a'), b: P.STEEL, t: hex('#8a7a44'), w: hex('#d2cdbc'), W: C.white, s: hex('#a6a292') },
    {
      f: ['Ooo.Ooo', 'oGo.oGo', 'ooo.ooo'],
      s: ['o.t', 'Gbt', 'o.t'],
      u: ['Wwwwww.', 'wwwwOoo', 'ssssoGo', 'wwwwooo', 'wwwwww.'],
      su: ['.w.w.', 'ow.wt', 'Gbbbt', 'ow.wt', '.w.w.'],
    },
  );
  {
    const R = hex('#8a4a44');
    thing(
      'pocket-hand-warmer-tin',
      { t: P.TIN, l: L(P.TIN), k: hex('#3a3a42'), r: R, R: hex('#a0605a'), d: D(R), o: C.flame, a: C.ash },
      {
        f: ['.ltRrr.', 'tktkRrr', '.ttRrd.'],
        s: ['ltRr', 'ttrd'],
        u: ['..a....', '...a...', '..a....', '.ltRrr.', 'totoRrr', '.ttRrd.'],
        su: ['.a..', 'a...', '.a..', 'loRr', 'ttrd'],
      },
    );
  }
  thing(
    'hospital-id-bracelet',
    { w: hex('#cfcabb'), W: C.white, b: hex('#7f9aa6') },
    { f: ['.www.', 'w...b', '.WWW.'], s: ['w', 'b', 'W'], u: ['w.......', '.wWWWwwb'], su: ['w..', '.wb'] },
  );

  /* ---------- handbags and purses ---------- */
  thing(
    'clutch-bag-beaded',
    {
      s: hex('#8e9096'),
      S: hex('#b0b2b6'),
      j: hex('#2e2c36'),
      b: hex('#777a84'),
      o: hex('#c2c4c8'),
      r: hex('#9a2e2e'),
      g: C.gold,
      k: C.brass,
      p: PAPER,
      i: HOLLOW,
    },
    {
      f: ['...o...', 'SsssssS', 'bjbjbjb', '.bjbjb.'],
      s: ['.o.', '.s.', 'bjb', '.b.'],
      u: ['.r..pp.', '.gk.pp.', 'siiiiis', 'SsssssS', 'bjbjbjb', '.bjbjb.'],
      su: ['r.p', 's.s', '.s.', 'bjb', '.b.'],
    },
  );
  {
    const V = hex('#566a50');
    thing(
      'reticule-drawstring',
      { v: V, l: L(V), d: D(V), s: hex('#b8a878'), t: C.straw, w: WHITE, W: hex('#b8b4a6') },
      {
        f: ['..s..', '.s.s.', '.lvv.', 'lvvvv', 'vvvvd', '.vvd.', '..t..', '..t..'],
        u: ['..w.w..', '..wWw..', '.lvvvv.', 'slvvvvs', 'svvvvds', '..vvd..', '...t...', '...t...'],
      },
    );
  }
  thing(
    'frame-bag-crocodile',
    {
      b: hex('#6a4a30'),
      B: hex('#553a26'),
      w: hex('#8a6a48'),
      o: C.brass,
      O: L(C.brass),
      h: hex('#4a3020'),
      g: C.gold,
      W: WHITE,
      r: hex('#7a3434'),
      i: HOLLOW,
    },
    {
      f: ['..hhh..', '.h...h.', '.ooOoo.', 'bBbBbBb', 'BbBbBbB', 'bBbBbBb', 'wBbBbBw'],
      s: ['..h.', '..h.', '.oO.', '.bB.', 'bBbB', 'BbBb', 'wBbw'],
      u: ['..g.WW..', '.ogiWWro', 'hbBbBbBb', 'hBbBbBbB', '.bBbBbBb', '.wBbBbBw'],
      su: ['.gW.', 'oiio', '.bB.', 'bBbB', 'BbBb', 'wBbw'],
    },
  );
  thing(
    'belt-pouch-leather',
    { L: P.LEATHER, l: L(P.LEATHER), f: hex('#4f3526'), d: P.LEATHERD, t: C.bone, u: hex('#8a6a4c'), i: HOLLOW, o: C.gold, w: C.bone },
    {
      f: ['.d.d.', 'lLLLL', 'fffff', 'LfffL', 'LLtLL', '.LLL.'],
      s: ['.d.', 'lLf', 'LLf', 'LLf', 'LLt', '.L.'],
      u: ['.uuu.', 'uuuuu', 'iowoi', 'lLLLL', 'LLtLL', '.LLL.'],
      su: ['..u', '..u', 'ioL', 'lLL', 'LLt', '.L.'],
    },
  );
  thing(
    'coin-purse-kiss-lock',
    { o: C.gold, b: C.brass, c: hex('#b8ac90'), p: hex('#a8706a'), g: hex('#6a7a56'), i: HOLLOW, s: SILVER, O: hex('#c8a84a') },
    {
      f: ['.oo.', 'bbbb', 'pcgc', 'cpcp', '.gc.'],
      s: ['.o.', '.b.', 'cpc', 'pcg', '.c.'],
      u: ['..o...', '.bbbb.', 'bisOib', 'bbbobb', '.pcgc.', '.cpcp.', '..gc..'],
      su: ['o.o', 'bsb', 'cpc', 'pcg', '.c.'],
    },
  );
  {
    const B = hex('#8fa6b4');
    thing(
      'vanity-case-hard',
      {
        b: B,
        l: L(B),
        d: D(B),
        h: hex('#6f8694'),
        o: C.brass,
        M: C.glassLight,
        W: C.white,
        r: hex('#b07a7a'),
        g: hex('#6a8a72'),
        k: hex('#5a4030'),
        y: PAPER,
      },
      {
        f: ['..hhhh..', '..h..h..', 'llllllll', 'bbbbbbbb', 'dddddddd', 'bobbbbob', 'bbbbbbbb'],
        s: ['..h..', '..h..', 'lllll', 'bbbbb', 'ddddd', 'bbbbb', 'bbbbb'],
        u: ['bbbbbbbb', 'bMWMMMMb', 'bMMWMMMb', 'bbbbbbbb', '.r.g.kyy', 'llllllll', 'bobbbbob', 'bbbbbbbb'],
        su: ['....b', '...Mb', '...Mb', '....b', 'r.g.b', 'lllll', 'bbbbb', 'bbbbb'],
      },
    );
  }
  {
    const PU = hex('#6a5278');
    thing(
      'bum-bag-nylon',
      {
        p: PU,
        l: L(PU),
        d: D(PU),
        t: hex('#3f7474'),
        T: hex('#56908c'),
        z: SILVER,
        s: hex('#4a4854'),
        k: P.BLACKP,
        i: HOLLOW,
        o: C.gold,
        c: SILVER,
        g: C.brass,
      },
      {
        f: ['.lppp....', 'pzzzzp...', 'ktttTps.s', '.pppd..s.'],
        s: ['.lp.', 'pzzp', 'tTtps', '.pd.'],
        u: ['...g.....', '.lpgp....', 'piocip...', 'ktttTps.s', '.pppd..s.'],
        su: ['.g..', '.lp.', 'piop', 'tTtps', '.pd.'],
      },
    );
  }

  /* ---------- bags on a strap ---------- */
  {
    const F = hex('#553826');
    thing(
      'postman-bag-leather',
      {
        L: P.LEATHER,
        l: L(P.LEATHER),
        d: D(P.LEATHER),
        f: F,
        h: L(F),
        F: hex('#3f2a20'),
        s: hex('#4a3022'),
        o: C.brass,
        p: PAPER,
        w: WHITE,
        r: hex('#8a3a34'),
      },
      {
        f: ['....s....', '..ss.ss..', '.s.....s.', 'hhhhhhhhh', 'fffffffff', 'fsfffffsf', 'fsfffffsf', 'LoLLLLLoL', 'LLLLLLLLd'],
        s: ['..s..', '..s..', '..s..', 'hhhhh', 'fLsLL', 'fLsLL', 'fLLLL', 'oLLLL', 'LLLLd'],
        u: [
          '....s.......',
          '..ss.ss.....',
          '.s.p.w.s....',
          'FpwpwppFF...',
          'lLLLLLLLL...',
          'LsLLLLLsL...',
          'LLLLLLLLL.p.',
          'LoLLLLLoLpwr',
          'LLLLLLLLdwpp',
        ],
        su: ['..s....', '..s....', 'pws....', 'Fpwp...', 'lLsLL..', 'LLsLL..', 'LLLLL.p', 'oLLLLpw', 'LLLLdwp'],
      },
    );
  }
  {
    const B = hex('#a8946a');
    thing(
      'gas-mask-box-string',
      { c: B, l: L(B), d: hex('#7e6e4c'), w: hex('#bca880'), s: hex('#c2b89c'), m: hex('#3e4440'), M: hex('#59605a'), E: C.glassLight },
      {
        f: ['..s..', '.s.s.', 's...s', 'lcccc', 'ddddd', 'ccwcc', 'ccccd'],
        s: ['..s..', '..s..', '..s..', 'lcccc', 'ddddd', 'ccccc', 'ccccd'],
        u: ['..s..', '.s.s.', 'sMmms', 'mEmEm', 'lcccc', 'ccwcc', 'ccccd'],
        su: ['...s..', '...s..', '..Mmm.', 'mmEmm.', '.lcccc', '.ccccc', '.ccccd'],
      },
    );
  }
  {
    const W = P.WHITEFUR;
    thing(
      'sporran-hair',
      { w: W, l: L(W), d: hex('#b0aa9a'), s: hex('#8e9096'), S: hex('#b0b2b6'), k: hex('#2e2c36'), c: TARNISH, i: HOLLOW, o: C.gold },
      {
        f: ['..c.c..', '.sSSSs.', 'lwwwwww', 'wswswsw', 'wkwkwkw', 'wkwkwkw', 'wwwwwwd', '.w.w.w.'],
        s: ['.c.', 'sS.', 'lww', 'wsw', 'wkw', 'wkw', 'wwd', '.w.'],
        u: ['..c.c..', '.sSSSs.', '.iioii.', 'lwwwwww', 'wswswsw', 'wkwkwkw', 'wkwkwkw', 'wwwwwwd', '.w.w.w.'],
        su: ['.c.', 'sS.', 'io.', 'lww', 'wsw', 'wkw', 'wkw', 'wwd', '.w.'],
      },
    );
  }
  {
    const N = hex('#b8ad8c');
    thing(
      'tote-bag-canvas',
      {
        c: N,
        l: L(N),
        d: hex('#968c6e'),
        h: hex('#8e8464'),
        t: hex('#6a7a5c'),
        b: hex('#7a6a54'),
        k: hex('#4a4438'),
        g: hex('#5a7a4a'),
        r: hex('#9a3a32'),
        o: hex('#b8742e'),
        n: P.TIN,
        y: P.PINE,
      },
      {
        f: ['.lcccc..', 'lcccccc.', 'chccchcc', 'chhhhhcc', 'ccctttcc', 'cctttttc', 'ccccbccc', 'ccccbccd'],
        s: ['.h.', 'lcc', 'ccc', 'ccc', 'ccc', 'ccc', 'ccc', 'ccd'],
        u: ['lccccccc.h...', 'ccttccckh.gg.', 'ctttbbckyyy.r', 'ccttcccknn.or'],
        su: ['.lccc.', 'ckkkkc', 'ckyrkc', '.gnor.'],
      },
    );
  }

  /* ---------- cases ---------- */
  thing(
    'music-case-leather',
    {
      L: P.LEATHER,
      l: L(P.LEATHER),
      d: D(P.LEATHER),
      s: hex('#4a3022'),
      o: C.brass,
      h: P.LEATHERD,
      m: hex('#8e9096'),
      p: PAPER,
      w: WHITE,
      i: hex('#8a8474'),
    },
    {
      f: ['...hhhh...', '...h..h...', 'mlLLsLLLLm', 'LLLLoLLLLL', 'LLLLsLLLLd'],
      s: ['.h.', '.h.', 'lmL', 'L.L', 'L.L'],
      u: ['...hhhh.....', '...h..h.....', 'mlLLLLLLLmpp.', 'LLLLLLLLLLwip', 'LLLLsLLLLdppw', '....s........', '....o........'],
      su: ['.h.', '.h.', 'lmL', 'LpL', 'LwL', '.p.'],
    },
  );
  thing(
    'spectacle-case-clam',
    { k: INK, h: hex('#4e4c58'), g: hex('#6e6c76'), s: hex('#56545e'), v: hex('#6a3a44'), w: hex('#9a9ca2'), E: C.glassLight },
    {
      f: ['.hkkg.', 'ssssss', '.kkkg.'],
      s: ['.h.', 'sss', '.k.'],
      u: ['.hkkk.', 'kvvvvk', 'kvvvvk', 'wEwwEw', '.kkkg.'],
      su: ['k...', 'vk..', '.vk.', 'wEsk', 'kkk.'],
    },
  );
};
