/* Ordinary: animals, part i — the deer of the wood's edge, the marten and the bat, the cold-blooded things of the
 * garden wall, the insects, two fish and the organ grinder's monkey. Drawn as pixel art in text (H.art): side-on
 * facing left, then facing the viewer, then roused. */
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
    CREAM = hex('#cdbf9c'),
    POST = hex('#6e5a44'),
    HOOF = hex('#2e2a2c'),
    FERN = hex('#5e6a3a'),
    FERNL = hex('#7c8a4e'),
    STONE = hex('#77747a');

  /* ---------- deer ---------- */
  pics(
    'roe-deer-doe',
    {
      r: hex('#96603a'),
      R: hex('#b27a4a'),
      d: hex('#6c4228'),
      w: P.WHITEFUR,
      c: CREAM,
      e: hex('#c8a088'),
      n: C.black,
      h: HOOF,
      g: FERN,
      G: FERNL,
      m: MOUTH,
      k: K,
    },
    {
      f: [
        '....d.r...............',
        '....rer...............',
        '....rer...............',
        '...RRrr...............',
        '.rRkRrr...............',
        'nrrrrrr...............',
        '.cc.rrr...............',
        '....rRr...............',
        '....rRr...............',
        '....rRrr.RRRRRRRRr....',
        '....rrRRRrrrrrrrrrrw..',
        '....rrrrrrrrrrrrrrrww.',
        '.....rrrrrrrrrrrrrrww.',
        '.....crrrrrrrrrrrrrrw.',
        '......ccccccccrrrrrr..',
        '......rr.d......dr.rr.',
        '......r..d......d...r.',
        '..g...r..d..g...d...r.',
        '.gGg..r..d.gGg..d...r.',
        'g.g.g.h..h.g.g.gh...h.',
      ],
      s: [
        'rr.......rr',
        'rer.....rer',
        'reer...reer',
        '.rerRRRrer.',
        '..rRRRRRr..',
        '..rkrrrkr..',
        '..rrrrrrr..',
        '...rcrcr...',
        '...ccncc...',
        '....ccc....',
        '...rrcrr...',
        '..rrrcrrr..',
        '..rRrcrRr..',
        '..rRrrrRr..',
        '..rrrrrrr..',
        '..rr.d.rr..',
        '..r.d.d.r..',
        '..r.d.d.r..',
        '..r.d.d.r..',
        '..h.h.h.h..',
      ],
      u: [
        '...d.r....................',
        '...rer..............ww....',
        '..RRrr.............www....',
        'rRkRrr....RRRRRRRrrwww....',
        'nrrrrrr.RRrrrrrrrrrrww....',
        '.cc.rrrRrrrrrrrrrrrrrw....',
        '.....rrrrrrrrrrrrrrrrrr...',
        '......rrrrrrrrrrrrrr.rrr..',
        '......crrrrcccccrrr....rr.',
        '.....rrcc.........dd....rr',
        '....rr.dd..........dd....h',
        '...rr...dd..........dh....',
        '..rh.....dh...............',
        '..........................',
        '..........................',
      ],
      su: [
        'rr.......rr',
        'rer.....rer',
        '.rerRRRrer.',
        '..rRRRRRr..',
        '..rkrrrkr..',
        '..rrrrrrr..',
        '...rcncr...',
        '...cmmmc...',
        '....cmc....',
        '....rcr....',
        '...rrcrr...',
        '..rrrcrrr..',
        '..rRrcrRr..',
        '..rRrrrRr..',
        '..rrrrrrr..',
        '..rr.d.rr..',
        '..r.d.d.r..',
        '..r.d.d.r..',
        '..r.d.d.r..',
        '..h.h.h.h..',
      ],
    },
  );

  pics(
    'fawn-spotted',
    {
      r: hex('#a2663a'),
      R: hex('#ba8050'),
      d: hex('#7a4a2a'),
      w: P.WHITEFUR,
      c: CREAM,
      e: hex('#c8a088'),
      n: C.black,
      h: HOOF,
      g: FERN,
      G: FERNL,
      m: MOUTH,
      k: K,
    },
    {
      h: 10,
      f: [
        '..r.r.........',
        '.rer..........',
        'rRkrr..RRRr...',
        'nrrrr.RwrwRr..',
        '.ccrrrrwrrwrr.',
        '..rrrrwrrwrwr.',
        'g.rrrrrrwrrrrg',
        'gGgcc.rrcc.gGg',
      ],
      s: [
        '.rr.....rr.',
        '.rer...rer.',
        '..reRRRer..',
        '...rkrkr...',
        '...rrnrr...',
        '..rrcccrr..',
        '.rwrrcrrwr.',
        'rrrwrrrwrrr',
        'rwrrrrrrrwr',
        '.ccr...rcc.',
      ],
      u: [
        '..r.r.........',
        '.rer..........',
        'rRkrr.........',
        'nrrrr.........',
        '.ccrr.RRRRr...',
        '...rrrwrwrrr..',
        '...rrwrrrwrwr.',
        '...rrrrwrwrrrw',
        '....crrrrrrrr.',
        '....r.d..d.rr.',
        '...r..d...d.r.',
        '...r.d....d..r',
        '..r..d.....d.r',
        '..h.h......h.h',
      ],
      su: [
        'rr.....rr',
        'rer...rer',
        '.reRRRer.',
        '..rkrkr..',
        '..rrnrr..',
        '...cmc...',
        '..rrcrr..',
        '..rwrwr..',
        '..rrrrr..',
        '..r.d.r..',
        '..r.d.r..',
        '.r..d..r.',
        '.h..h..h.',
      ],
    },
  );

  /* ---------- the marten and the bat ---------- */
  pics(
    'pine-marten',
    {
      m: hex('#5e4028'),
      M: hex('#7c583a'),
      c: hex('#d8c080'),
      y: hex('#d8b050'),
      b: POST,
      B: L(POST),
      s: C.straw,
      S: D(C.straw),
      e: hex('#c8d0c8'),
      r: MOUTH,
      t: C.white,
      k: K,
    },
    {
      h: 7,
      f: ['.m..........', 'mMm.mMMm....', 'kmcmmmmmmMMm', '.c.m...m.mmm', 'bbbbbBbbbbbb'],
      s: ['.m...m.', '.mMMMm.', '.mymym.', '..mkm..', '..ccc..', '.mcccm.', '.mmcmmM', '.mmmmmM', '.m.m.MM'],
      u: ['............mM', '.....mMMMm..mm', '.m..mmmmmmmmm.', 'mMmmmc.m...m..', 'eem....m...m..', 'sSesSs.m...m..', 'bbbbbbBbbbbbbb'],
      su: ['.m...m.', '.mMMMm.', '.mymym.', '..trt..', '..crc..', '.mcccm.', '.mmcmmM', '.mmmmmM', '.m.m.MM'],
    },
  );

  pics(
    'bat-pipistrelle',
    { w: hex('#4c403e'), W: hex('#66564e'), b: hex('#8a6a48'), B: hex('#a48258'), e: hex('#6a4c40'), f: hex('#4c403e'), p: POST, r: MOUTH, k: K },
    {
      w: 7,
      h: 9,
      f: ['ppppp', '..f..', '.wWw.', '.wbw.', 'wWbww', '.kbk.', '.e.e.'],
      s: ['ppp', '.f.', 'wW.', 'wW.', 'wwb', 'wbk', '.e.'],
      u: ['.ww..e.e..ww.', 'wwWwwbBbwwWww', 'w.wwwkrkwww.w', '..w.w.b.w.w..', '.............'],
      su: ['....wW', 'e..ww.', 'kbbw..', '.bbw..', '...w..', '......'],
    },
  );

  /* ---------- cold-blooded ---------- */
  pics(
    'toad-warty-brown',
    {
      t: hex('#6e5638'),
      T: hex('#8a6e48'),
      d: hex('#544028'),
      y: hex('#c8823a'),
      c: hex('#b8a888'),
      p: hex('#c07a78'),
      m: MOUTH,
      f: hex('#3a3840'),
      F: hex('#a9b4b8'),
    },
    {
      f: ['.yTd.', 'ttTtt', 'ct.tt'],
      s: ['.y.y.', 'tTTTt', 'tccct'],
      u: ['F....yTd.', 'fpppmtTtt', '....cct.t'],
      su: ['.y...y.', 'tTTTTTt', 'ttTdTtt', 'tcccccd', 't.....t'],
    },
  );

  pics(
    'newt-crested',
    { n: hex('#3a3a36'), N: hex('#54544c'), j: hex('#4a4a40'), o: hex('#d0803a'), s: hex('#a9adb4'), a: hex('#7f9ea8'), k: K },
    {
      h: 5,
      f: ['.j.j.j.', 'nNnnnss', '.no.n..'],
      s: ['.kNk.', 'nnonn'],
      u: ['.j.j....ss', 'nNnnn..s..', '.oo.nnss..'],
      su: ['.nNn.', 'nokon', '.ooo.'],
    },
  );

  pics(
    'adder-zigzag',
    { a: hex('#8a7e68'), A: hex('#a49880'), z: hex('#2e2a2c'), e: hex('#b83a2c'), s: STONE, S: L(STONE), m: hex('#c07a78'), f: C.white },
    {
      h: 6,
      f: ['...azAza....', '.zAzazAzaz..', 'aeazAzazAzaz', '.sSSSSsssss.'],
      s: ['..aAa..', '..eae..', '...a...', '.zazaz.', 'azAzaza'],
      u: ['aa.............zAz..', 'fmaAe.........azazaz', '.mmazazAzazazazAzaza', 'aa...........sSSSsss'],
      su: ['..aAa..', '..eae..', '..fmf..', '.zazaz.', 'azAzAza', 'zazazaz'],
    },
  );

  pics(
    'slow-worm-bronze',
    {
      b: hex('#9a7242'),
      B: hex('#c09a5e'),
      L: hex('#dcc08a'),
      c: hex('#a8603a'),
      d: hex('#6e4a2a'),
      t: hex('#5a2a30'),
      s: hex('#565663'),
      S: hex('#6e6e7c'),
      k: K,
    },
    {
      f: ['bkBLBBb...', '.cccccdbbb'],
      s: ['...bBb.', '..bc..b', '...bBb.', '.kBc...'],
      u: ['ttkBb.......', '....cBb.....', '.....cBBBBbb'],
      su: ['sSSSSSSSs', '.sssssss.', '..bBBb...', '.bk.cBb..', '..bcBb...'],
    },
  );

  /* ---------- insects ---------- */
  pics(
    'moth-garden-tiger',
    { m: hex('#5a3a2a'), c: CREAM, h: hex('#6e3a2a'), o: hex('#c8663a'), O: hex('#d88248'), s: hex('#2e3448'), Y: C.glow, y: C.flameLight },
    {
      f: ['.mhm.', 'mcmcm', 'cmmmc'],
      s: ['hmcm.', '.cmcm'],
      u: ['mcm...mcm', '.mcmhmcm.', '.osOhOso.', '..oo.oo..'],
      su: ['Y...mc', 'y..mcm', '..hoo.', '...os.'],
    },
  );

  pics(
    'cockroach-brown',
    {
      r: hex('#7a4426'),
      R: hex('#a0623a'),
      h: hex('#4a2a1c'),
      a: hex('#5a3a28'),
      l: hex('#4a2a1c'),
      w: hex('#b89a6a'),
      W: hex('#d0b888'),
      y: hex('#a87a4a'),
    },
    {
      w: 8,
      h: 5,
      f: ['a.RRr.', '.hrrrr', '..l.ll'],
      s: ['a...a', '.rRr.', 'lrhrl'],
      u: ['...wWWw', 'a.wwRr.', '.hrrrr.', '..l.l.l', '..l...l', '.......'],
      su: ['l.l.l', '.ryr.', 'arrra'],
    },
  );

  pics(
    'stag-beetle-antlered',
    { j: hex('#8a4a30'), h: hex('#2e2a30'), c: hex('#5a3226'), C: hex('#7a4a34'), l: hex('#2e2a30'), w: hex('#b8a888'), W: hex('#d0c4a4') },
    {
      w: 9,
      f: ['j...CCc', '.jjhccc', '...l.ll'],
      s: ['j.....j', 'jj...jj', '.jhhhj.', 'l.cCc.l'],
      u: ['j..j...', '.jj....', '..hCc..', '.l.cCc.', '..l.lcc'],
      su: ['cC.....Cc', '.cCj.jCc.', 'wWwhhhwWw', '.w.lhl.w.', '.........'],
    },
  );

  pics(
    'bumblebee-furry',
    {
      b: hex('#2e2a30'),
      B: hex('#3e3a42'),
      y: hex('#c8a83a'),
      t: P.WHITEFUR,
      w: hex('#a9b4b8'),
      W: hex('#c8d0d0'),
      l: hex('#2e2a30'),
      Y: hex('#e0c050'),
      p: hex('#a8748a'),
      P: hex('#c090a4'),
      g: FERN,
    },
    {
      w: 8,
      h: 6,
      f: ['...wW.', 'pPbyBt', 'pPbyBt', '.g.l.l'],
      s: ['W...W', '.yyy.', '.bBb.', '.l.l.'],
      u: ['.wWwW', 'byBBt', 'byBBt', '.l.Y.', '.....'],
      su: ['l.l.l', '.yyy.', 'wbBbw'],
    },
  );

  pics(
    'woodlouse-grey',
    { g: hex('#6e6e76'), G: hex('#8a8a92'), d: hex('#54545c'), a: hex('#4a4a52'), l: hex('#54545c') },
    {
      w: 7,
      h: 5,
      f: ['.GgG.', 'aGgGg', 'l.l.l'],
      s: ['.GGG.', 'agGga', '.l.l.'],
      u: ['.Gg.', 'GgGg', 'gGgd', '.gd.'],
      su: ['.GgG', 'Gg..', 'gll.', '.gGg'],
    },
  );

  /* ---------- fish ---------- */
  pics(
    'koi-carp-pale',
    {
      w: hex('#d0cab8'),
      o: hex('#c8824a'),
      O: hex('#d89a5e'),
      B: hex('#3a3840'),
      f: hex('#b8b4a4'),
      m: MOUTH,
      h: hex('#a89880'),
      a: hex('#a9c0c4'),
      k: K,
    },
    {
      f: ['...wwfff....', '.wkOOwBBww.f', 'mwwwwOOwwwff', 'h.fwwww.f..f'],
      s: ['..f..', '.wOw.', 'kwwwk', 'fwmwf', '.h.h.'],
      u: ['a.a.........', 'mm.f........', 'wkwwff......', '.wOOwwBf....', '..fwwOOww.f.', '.....wwwwoff', '...........f'],
      su: ['..f....', '.wOw..f', 'kwwwkff', 'fwmwOw.', '.h.hww.'],
    },
  );

  pics(
    'pike-river-jaws',
    {
      g: hex('#5a6a44'),
      G: hex('#74845a'),
      s: hex('#a8ac7c'),
      j: hex('#9a9a78'),
      c: hex('#b8b498'),
      y: hex('#c8a83a'),
      f: hex('#7a6a48'),
      t: hex('#6a5a3c'),
      r: hex('#7c8a4e'),
      R: hex('#94a060'),
      m: MOUTH,
      w: C.white,
      k: K,
    },
    {
      h: 9,
      f: [
        '........r......R..',
        '........r......r..',
        '....R...r......r..',
        '....r.gGrGGGGff..r',
        '.gggyGsgrgsgsgg..t',
        'jjjgrggsrsgsgsggtt',
        '...crcfcrccccf.r.t',
      ],
      s: ['.yGGGy.', 'gGgggGg', 'jjjjjjj', 'f.ccc.f'],
      u: ['gg.................', 'wtggg..gGGGGGGff...', '.mwtgyGgsgsgsgsg..t', '.mmmmggsgsgsgsgggtt', 'wtwjjgccfcccccf...t', 'jjjj...............'],
      su: ['.y...y.', 'gGGGGGg', 'gwtwtwg', 'gmmmmmg', 'jtwtwtj', '.jjjjj.'],
    },
  );

  /* ---------- the organ grinder's monkey ---------- */
  pics(
    'capuchin-monkey-waistcoat',
    {
      b: hex('#5e4430'),
      B: hex('#785a40'),
      p: hex('#c8b08a'),
      c: hex('#cdbf9c'),
      v: hex('#8a3a34'),
      V: hex('#a04a40'),
      F: hex('#a03a30'),
      t: P.TIN,
      T: L(P.TIN),
      m: hex('#6a3030'),
      w: C.white,
      G: hex('#4a4a55'),
      g: hex('#3a3a44'),
      S: hex('#2e2a2c'),
      k: K,
    },
    {
      w: 10,
      f: ['...FF...', '..bFFb..', '.pBppBp.', '..kppk..', '..bppb..', '.bvccvb.', 'TbVccvbb', 'tt.bb..b', '.bb..bbb'],
      s: ['.FF.....', '.FFb....', '.ppbb...', 'pkpbb...', '.ppb..b.', '.cvvb..b', 'TbVvbb.b', 't.bbbb.b', '..bb.bb.'],
      u: ['FF......', 'FFb.....', '.b.bBBb.', '.bpBppBp', '.b.kppk.', '.b.pwwp.', '.bvcmcv.', '..Vccvbt', '..bbbb.b', '.bb..bbb'],
      su: ['GGg.FF..', 'GGgpbbb.', 'GGbkpbb.', 'GbbbvVb.', 'GGg.vvb.', 'GGgbbbb.', 'Gbbbb..b', 'GGg...b.', 'bbbbbb..', 'GGg.....', 'SSSS....'],
    },
  );
};
