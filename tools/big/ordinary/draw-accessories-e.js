/* Ordinary: accessories, part e — sticks and canes, pins and badges, and the odds and ends of dress (braces,
 * armband, wig, spurs, spats, watch chain, compact, daisy chain, Sam Browne).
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
  /** A standing stick made to lean: every k rows up from the foot, the rows move one pixel to the right. */
  const lean = (rows, k) => rows.map((r, j) => '.'.repeat(Math.floor((rows.length - 1 - j) / k)) + r);
  const INK = hex('#34323c'), // black leather, ebony and crepe, lifted enough to read against the outline
    INKL = hex('#4e4a58'),
    HOLLOW = hex('#30252a'),
    WHITE = hex('#d8d4c6'),
    WHITED = hex('#b8b4a6'),
    SILVER = hex('#a9adb4'),
    TARNISH = hex('#7d8086'),
    STEM = hex('#4a6a3c');

  /* ---------- sticks and canes ---------- */
  {
    const N = hex('#7a4a2c'),
      rows = ['.lc', 'l.c', 'c.c', '..c', '..c', '..x', '..c', '..c', '..c', '..c', '..x', '..c', '..c', '..c', '..c', '..f'],
      edge = ['l', 'c', 'c', 'c', 'c', 'x', 'c', 'c', 'c', 'c', 'x', 'c', 'c', 'c', 'c', 'f'];
    thing(
      'walking-stick-crook',
      { c: N, l: hex('#9a6a40'), x: hex('#a88458'), f: hex('#3a3840') },
      { f: rows, s: edge, u: lean(rows, 2), su: lean(edge, 3) },
    );
  }
  {
    const shaft = ['.E.', '.e.', '.e.', '.e.', '.E.', '.e.', '.e.', '.e.', '.e.', '.E.', '.e.', '.e.', '.e.', '.b.'];
    thing(
      'cane-silver-knob',
      { S: SILVER, l: hex('#c8ccd0'), d: TARNISH, e: INK, E: INKL, b: C.brass, W: hex('#c8ccd0'), w: hex('#a4a8ae') },
      { f: ['lSS', 'SSd', ...shaft], u: ['lSS', 'SSd', '.W.', '.w.', '.W.', '.W.', '.w.', '.d.', ...shaft.slice(1)] },
    );
  }
  thing(
    'blackthorn-stick',
    { k: INK, l: INKL, w: hex('#6a4a34') },
    {
      f: ['.lk', 'kkk', '.kk', '.k.', '.kk', '.w.', '.k.', 'kk.', '.k.', '.w.', '.kk', '.k.', 'kw.', '.k.'],
      s: ['lk.', 'kkk', 'kk.', '.k.', 'kk.', '.k.', '.w.', '.kk', '.w.', '.k.', 'kk.', '.k.', '.wk', '.k.'],
      u: [
        '.........lk',
        '........kkk',
        '.......kkk.',
        '......kk...',
        '.....wk....',
        '....kk.....',
        '....k......',
        '...kw......',
        '..kk.......',
        '.wk........',
        'kk.........',
      ],
      su: ['....lk', '...kkk', '...kk.', '..kk..', '..w...', '..kk..', '.k....', '.wk...', '.k....', 'kk....', 'k.....'],
    },
  );
  thing(
    'white-cane-folding',
    { W: WHITE, w: WHITED, j: hex('#8e8c86'), r: hex('#a03a32'), g: INK, G: INKL, s: hex('#56545e') },
    {
      f: ['.s.', 's.s', '.G.', '.g.', '.W.', '.W.', '.W.', '.j.', '.W.', '.W.', '.W.', '.j.', '.W.', '.r.', '.r.', '.W.'],
      s: ['s', 's', 'G', 'g', 'W', 'W', 'W', 'j', 'W', 'W', 'W', 'j', 'W', 'r', 'r', 'W'],
      u: ['G.W.', 'gwWw', 'gwWw', 'ssss', 'WwWr', 'WwWr', 'WwWw', '.w.w'],
      su: ['G.', 'gw', 'gw', 'ss', 'Wr', 'Wr', 'Ww', '.w'],
    },
  );
  thing(
    'riding-crop-leather',
    { k: INK, K: INKL, t: hex('#5a4638'), T: hex('#735c4a'), g: hex('#6e5a4c'), l: hex('#8a7462'), c: TARNISH },
    {
      f: ['Tt', 'tt', '.k', '.K', '.k', '.K', '.k', '.K', '.l', '.g', '.g', '.c'],
      s: ['t', 't', 'k', 'K', 'k', 'K', 'k', 'K', 'l', 'g', 'g', 'c'],
      u: ['......Tt', '.....Kt.', '....k...', '...K....', '..k.....', '..K.....', '.k......', '.l......', '.g......', 'g.......', 'c.......'],
      su: ['....t', '...Kt', '..k..', '..K..', '.k...', '.K...', '.k...', '.l...', '.g...', 'g....', 'c....'],
    },
  );

  /* ---------- held and pinned ---------- */
  thing(
    'cigarette-holder-long',
    { k: INK, h: INKL, s: SILVER, w: WHITE, W: C.white, d: WHITED, t: hex('#8a6a44'), o: C.flame, O: C.flameLight, a: C.ash },
    {
      f: ['.....hsWwwt', 'hkkkkkswwdt'],
      s: ['Ww', 'wt'],
      u: ['........aa.', '.......a..a', '..........a', '.........a.', '..........a', '.....hsWwwO', 'hkkkkkswwdo'],
      su: ['.a.', 'a..', '.a.', '.Oo', '.oO'],
    },
  );
  {
    const R = hex('#8a3a34');
    thing(
      'hatpin-jet',
      { j: INK, h: hex('#6e6c7a'), H: INKL, s: SILVER, r: R, R: hex('#a85048'), d: hex('#6a2a28') },
      { f: ['.h.', 'jHj', '.j.', '.s.', '.s.', '.s.', '.s.', '.s.'], u: ['..h...', '.jHj..', '..j...', '..s...', '.rRRr.', 'rRrrrr', 'rrrrrd'] },
    );
  }
  thing(
    'sweetheart-brooch-regimental',
    { s: SILVER, S: hex('#c8ccd0'), r: hex('#a03a32'), d: TARNISH, D: hex('#8e9198'), p: C.brass, P: L(C.brass), k: hex('#4e5058') },
    { f: ['..S..', 'sSrSs', '.srs.'], s: ['s.', 'sp', 's.'], u: ['..D..', 'pPPPp', '.dkd.'], su: ['.d', 'pd', '.d'] },
  );
  {
    const R = hex('#a03a32');
    thing(
      'poppy-pin-paper',
      { r: R, R: hex('#b85046'), k: hex('#2a2830'), g: STEM, p: SILVER },
      {
        f: ['rRr', 'rkr', '.g.', '.p.'],
        s: ['R.', 'rk', 'g.', 'p.'],
        u: ['.Rr.', 'rkr.', '.rrg', '...p'],
        su: ['.R', 'rk', '.g', '.p'],
        pu: { r: hex('#6a2a28'), R: hex('#7c3632'), k: hex('#2a2830'), g: hex('#3e5234'), p: TARNISH },
      },
    );
  }
  {
    const G = P.GREYP;
    thing(
      'name-badge-blank',
      { w: WHITE, W: C.white, s: hex('#7a7882'), p: SILVER, g: G, G: L(G), d: D(G) },
      {
        f: ['Wwww', 'wssw', 'wwww'],
        s: ['w.', 'wp', 'w.'],
        u: ['.gGg.g.', 'gWwwwgg', 'gwsswg.', 'Gwwwwgd', '.gg.gd.'],
        su: ['g.', 'gw', 'gw', 'gw', 'd.'],
      },
    );
  }
  thing(
    'buttonhole-carnation',
    { W: WHITE, w: WHITED, g: STEM, f: hex('#5f7a48'), p: SILVER, b: hex('#8a6a44'), B: hex('#6a4c30') },
    {
      f: ['WwW', 'wWw', 'fgf', '.g.', '.p.'],
      s: ['Ww', 'wW', 'gf', 'g.', 'p.'],
      u: ['.gg..', 'g..bB', 'g.Bbb', 'gf.b.', 'p....'],
      su: ['.g.', 'g.b', 'gBb', 'gf.', 'p..'],
      pu: { g: hex('#5a5e34'), f: hex('#6a6a40'), p: TARNISH, b: hex('#8a6a44'), B: hex('#6a4c30') },
    },
  );
  {
    const T = hex('#8a5a2e');
    thing(
      'hair-comb-mantilla',
      { t: T, T: hex('#b07a3a'), d: hex('#5e3a20'), k: hex('#3e3a48'), K: hex('#5a5664') },
      {
        f: ['.T.T.', 'tTtTt', 'T.t.T', 'tdTtd', 't.t.t', 't.t.t', 't.t.t'],
        s: ['T', 't', 't', 'd', 't', 't', 't'],
        u: ['...kKk...', '..kKkKk..', '.kK.T.Kk.', '.KktdtkK.', 'kK.t.t.Kk', 'k.kt.tk.k', 'Kk.t.t.kK', 'k.k...k.k'],
        su: ['.kK.', 'kKk.', 'kTKk', 'ktkK', 'ktk.', 'Kt.k', 'k.k.'],
      },
    );
  }

  /* ---------- odds and ends of dress ---------- */
  {
    const M = hex('#6a3038');
    thing(
      'braces-clip-on',
      { m: M, g: hex('#8a8a8e'), c: SILVER, L: P.LEATHER, l: L(P.LEATHER), f: hex('#b8b4a6') },
      {
        f: ['c....c', 'm....m', '.g..g.', '.m..m.', '..lL..', '..LL..', '.m..m.', '.g..g.', 'm....m', 'c....c'],
        s: ['c.', 'm.', 'g.', 'm.', 'lL', 'LL', 'm.', 'g.', 'm.', 'c.'],
        u: ['c....c', 'm....m', '.g..g.', '.m..m.', '..lL..', '..LL..', '.m..m.', '.g...f', 'm.....', 'c..gmc'],
        su: ['c..', 'm..', 'g..', 'm..', 'lL.', 'LL.', 'm.f', 'g..', 'm..', 'c.c'],
      },
    );
  }
  {
    const G = hex('#74757c');
    thing(
      'armband-black-mourning',
      { k: INK, K: INKL, p: SILVER, g: G, G: L(G), d: D(G), c: hex('#5a5b62') },
      {
        f: ['.Kkk.', 'k...k', '.kpk.'],
        s: ['Kkp', 'kkk'],
        u: ['GGGKkGGGG.', 'gggkkggggc', 'gggkpggggc', 'dddkkdddd.'],
        su: ['.Kk.', 'kGgk', 'kggp', '.kk.'],
      },
    );
  }
  {
    const W = hex('#d0ccc0');
    thing(
      'wig-powdered-curled',
      { W: hex('#dedacd'), w: W, c: hex('#aaa69c'), C: hex('#c4c0b4'), d: hex('#96928a'), i: HOLLOW, k: INK, K: INKL, p: hex('#c8c4b8') },
      {
        f: ['..wWWw..', '.wWwwww.', 'wwwwwwwd', 'CwiiiiwC', 'cciiiicc', 'CciiiicC', 'cc....cd'],
        s: ['..wWWw...', '.wWwwww..', 'wwwwwwwd.', 'wCcCwwwkK', '.cCcc.kwk', '.CcCC..w.', '.ccc...d.'],
        u: [
          '..p.....pp..',
          '.pp.wWWw..p.',
          '...wWwwww...',
          'p.wwwwwwwd.p',
          '..CwiiiiwC..',
          '.pcciiiiccp.',
          '..CciiiicC..',
          'pp.c....c.pp',
          '.p........p.',
        ],
        su: [
          '.p......pp..',
          'pp..wWWw....',
          '...wWwwww..p',
          '..wwwwwwwd..',
          'p.wCcCwwwkK.',
          '...cCcc.kwk.',
          '.p.CcCC..w.p',
          'pp..cc...d.p',
          '.p......p...',
        ],
      },
    );
  }
  {
    const I = hex('#62626c');
    thing(
      'spurs-pair',
      { i: I, l: hex('#8c8c96'), d: hex('#4a4a54'), D: hex('#6a4030'), s: hex('#5a3c28'), r: C.rust, R: hex('#a86a3c'), a: C.ash, A: hex('#b0aea8') },
      {
        // one spur in full: the U of the heel band, the neck, the star rowel; the other half hidden behind it
        f: ['..dddd.....', '......d..d.', 'slli...ddDd', '...li....d.', '....i..r...', '....iiiRr..', '....i..r...', '...li......', 'slli.......'],
        s: ['slii.r.', '...irRr', '.....r.'],
        u: ['..dddd.....', '......d..d.', 'slli...ddDd', '...li....d.', '....i.aAa..', '....iiARA.a', '....i.aAa..', '...li....a.', 'slli.......'],
        su: ['......a.', 'slii.aAa', '...iARAa', '.....aAa'],
      },
    );
  }
  {
    const G = hex('#8a8a8e');
    thing(
      'spats-grey-pair',
      { g: G, l: hex('#a6a6aa'), d: hex('#6e6e74'), b: INK, s: hex('#6a4a34'), G: hex('#b4b0a4') },
      {
        // the ankle tube flaring over the instep, buttons down the side, the strap under the foot
        f: ['..lgg....lgg', '..gbg....gbg', '..lgg....lgg', '.lgbg...lgbg', 'lgggd..lgggd', '..ss.....ss.'],
        s: ['.lgg.', '.gbg.', '.lbg.', 'lgbgg', 'ggbgd', '.ss..'],
        u: ['..lgg........', '..gbg........', '..lgg........', '.lgbg..gGGGg.', 'lgggd.bgGGgbs', '..ss.........'],
        su: ['.lgg....', '.gbg....', '.lbg....', 'lgbg.GGg', 'ggbdbgGg', '.ss.....'],
      },
    );
  }
  {
    const O = C.gold;
    thing(
      'albert-chain-fob',
      { t: L(O), o: O, O: L(O), d: D(O), f: O, r: hex('#7a2e2a'), W: hex('#b8443a'), w: hex('#96302a'), x: hex('#782622') },
      {
        f: ['t....o.', 'tOo.O.f', 't..o..r'],
        s: ['t......', 'tOoOoOr'],
        u: ['t.......', 'tOo...f.', 't..oOof.', '.....wWw', '....wwwx'],
        su: ['t.....f.', 'tOoOoOf.', '.....wWx'],
      },
    );
  }
  {
    const G = hex('#7e8088');
    thing(
      'pilgrim-badge-lead',
      { g: G, L: hex('#9c9ea6'), d: hex('#5e6068'), p: TARNISH, h: hex('#5a4a3c'), H: hex('#6e5c4a'), b: hex('#4a3c30'), B: hex('#5c4c3e') },
      {
        f: ['LgL', 'gdg', '.g.'],
        s: ['g.', 'gp', 'g.'],
        u: ['...hHh...', '..hhhhh..', '.BbLgLbb.', 'bbbgdgbbb', '.bbbgbbb.'],
        su: ['..hHh..', '.hhhhh.', 'LBbbbbb', 'gbbbbbb', '.bbbbb.'],
      },
    );
  }
  {
    const O = C.gold;
    thing(
      'powder-compact-mirror',
      {
        g: O,
        G: L(O),
        d: D(O),
        E: hex('#7f9aa6'),
        e: hex('#6a8494'),
        M: C.glassLight,
        m: C.glass,
        k: hex('#3a4a52'),
        P: hex('#c8a09a'),
        p: hex('#b08a84'),
      },
      {
        f: ['.Gg.', 'GEeg', 'geeg', '.gd.'],
        s: ['Gggd'],
        u: ['.Gg.', 'gMkg', 'gkMg', '.gg.', '.Gg.', 'gPpg', 'gppg', '.gd.'],
        su: ['g...', 'M...', 'M.p.', 'Gggd'],
      },
    );
  }
  thing(
    'daisy-chain-crown',
    { w: WHITE, y: hex('#c8a84a'), g: hex('#5a7a48'), b: hex('#7a6240') },
    {
      f: ['.wywgw.', 'g.....y', '.wgwyw.'],
      s: ['.wyw.', 'g...g', '.wyw.'],
      u: ['..wyb....', '.g....g..', '.bgyw.b.w', 'w.......w'],
      su: ['..wy...', '.g...g.', '.byw..w', 'w......'],
      pu: { w: hex('#b8ae90'), y: hex('#9a7e3a'), g: hex('#6a6a40'), b: hex('#7a6240') },
    },
  );
  thing(
    'sam-browne-belt',
    { L: P.LEATHER, l: L(P.LEATHER), d: P.LEATHERD, o: C.brass, O: L(C.brass), s: hex('#7a5238') },
    {
      f: ['.dl.....', '.d.l....', '.d..lO..', '.d...Ll.', '.d....Ll', 'lLLOoLLL', 'LLLooLLd'],
      s: ['.l.', '.L.', '.L.', '.L.', '.L.', 'lLo', 'LLd'],
      u: ['.lLLLLl...', 'L......L..', 'L.dLLd.LOo', '.LLLLLL.s.', '.......s..'],
      su: ['.lLLl.', 'dLLLdO', 'LLLLLo'],
    },
  );
};
