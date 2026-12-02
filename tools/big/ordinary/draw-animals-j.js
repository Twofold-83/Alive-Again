/* Ordinary: animals, part j — the poultry of the yard and the pond, the pheasant, then the garden birds, the crows,
 * the dove and the swallow, the heron and the barn owl. Drawn as pixel art in text (H.art): side-on facing left,
 * facing the viewer for the side picture, roused in the used ones. (The robin, the wren and the owl face the viewer
 * in their main picture, as the plan says.) The smallest birds are a pixel or two larger than planned so that a
 * beak, an eye and a tail fit inside the outline. */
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
    RED = hex('#b04a3c'), // combs and wattles
    YELLOW = hex('#c8a83a'),
    ORANGE = hex('#c47a34'),
    CREAM = hex('#cdbf9c'),
    BLACK = hex('#322e38'), // black feathers, lifted enough to read
    BLACKHI = hex('#4a4552'), // the light on them
    WHITE = P.WHITEFUR,
    WHITEHI = hex('#e6e0d2'),
    WHITELO = hex('#aaa494'),
    POST = hex('#6e5a44'),
    WATER = hex('#7f9ea8'),
    WATERHI = hex('#a4bcc2'),
    WORM = hex('#c08a88');

  /* ---------- poultry ---------- */
  pics(
    'hen-speckled-brown',
    { b: hex('#8a5a34'), B: hex('#a8743e'), d: hex('#5e3c24'), c: CREAM, r: RED, y: YELLOW, x: MOUTH, k: K },
    {
      f: ['.rr....', '.bB...d', 'ykb..db', '.rbBcbb', '.bcbbcb', '.bbcbbd', '.yy.y..', '...yy..'],
      s: ['.rrr...', '.rbBb..', '.bkykb.', '..brb..', 'bcbbcbb', 'bbcbbcb', '.bcbbb.', '..y.y..'],
      u: ['.......d.', '......dd.', '..bBb.db.', '.bbcbbbb.', '.bcbbcbb.', 'rbbbbbb..', 'bkr.y.y..', 'y..yy.yy.'],
      su: ['....rr.....', '...rbBb....', 'b..bkykb..b', 'bb..bxb..bb', 'bcb.brb.bcb', '.bcbbcbbcb.', '..bbcbcbb..', '....y.y....'],
    },
  );

  pics(
    'hen-naked-neck',
    { n: BLACK, N: BLACKHI, r: RED, R: hex('#c4604e'), y: YELLOW, h: hex('#b0a078'), g: hex('#7c7a78'), x: MOUTH, k: K },
    {
      f: ['.n.n...', 'hynn..n', '.rr..nn', '.R..nnn', '.rnNNnn', '.nnNnnn', '.nnnnn.', '..g.g..', '.gg.gg.'],
      s: ['.n.n.', '.nnn.', '.yhy.', '..R..', '..r..', 'nnrnn', 'nNnnn', '.nnn.', '.g.g.'],
      u: ['.n.n......', 'hynn......', 'xrr.....n.', 'h.R....nn.', '..rr..nnn.', '...rnNNnn.', '...nnNnnn.', '...nnnnn..', '....g.g...', '...gg.gg..'],
      su: ['n.n....', 'nnnn...', 'nykh...', '.nnR...', '..rr...', '.nnrnn.', '.nNnnn.', '..nnn..', '..g.g..'],
    },
  );

  pics(
    'guinea-fowl-spotted',
    {
      g: hex('#6c6e78'),
      G: hex('#868892'),
      w: WHITEHI,
      u: hex('#9ab4c4'),
      U: hex('#6a8698'),
      c: C.bone,
      r: RED,
      h: hex('#b0a078'),
      l: hex('#5a5650'),
      x: MOUTH,
      k: K,
    },
    {
      f: ['.c...gG.', 'hkuggwgg', '.rugwggw', '..gggwgg', '..gwgggg', '...l.l..', '..ll.ll.'],
      s: ['...c...', '..uuu..', '..UhU..', '.grgrg.', 'gwgggwg', 'ggwgwgg', '.ggwgg.', '..l.l..'],
      u: ['.....gGgg.', '.c.ggwgggw', 'hkuugggwgg', 'xr.ggwgggg', '....ggggg.', '..l.l.l.l.', '.l.l...l.l'],
      su: ['...c...', '..uuu..', '..UhU..', '.grxrg.', 'gwgggwg', 'ggwgwgg', '.ggwgg.', '..l.l..'],
    },
  );

  /* ---------- ducks ---------- */
  pics(
    'mallard-drake',
    {
      e: hex('#2f5a48'),
      E: hex('#447a60'),
      w: WHITE,
      b: hex('#6e4630'),
      g: hex('#8a8a90'),
      G: hex('#a4a4aa'),
      n: BLACK,
      s: hex('#4a6a9a'),
      y: YELLOW,
      o: ORANGE,
      x: MOUTH,
      k: K,
    },
    {
      f: ['.eE.....', 'yke....n', '.wwgGGn.', '.bbgGggw', '.bbbggg.', '..oo.o..'],
      s: ['.eEe.', '.kyk.', '.www.', 'gbbbg', 'gbbbg', 'oo.oo'],
      u: ['......gG..', '.....gGgn.', '.eE..gggn.', 'yke..ggs.n', 'x.wwgggGn.', 'y.bbgggggw', '..bbbggg..', '...o..o...', '..........'],
      su: ['..n..', '.wgw.', '.gGg.', 'ggGgg', 'eeEee', 'ekyke', 'o.y.o'],
    },
  );

  pics(
    'ducklings-in-a-row',
    { b: hex('#6e5438'), y: hex('#cdb45c'), o: ORANGE, x: MOUTH, k: K },
    {
      w: 18,
      h: 6,
      f: ['.bb..bb..bb..bb.', 'oky.oky.oky.oky.', '.yyb.yyb.yyb.yyb', '.o....o..o....o.'],
      s: ['...bbb.bbb...', '..ykokykoky..', '.bbbyyyyybbb.', 'ykokyyyyykoky', '.yyyyyyyyyyy.'],
      u: [
        '.......bb..............',
        '......oky.b...bb.......',
        '.bb....yyb..b.yko...bb.',
        'oky.b..o.o...byy..b.yko',
        '.yyb........o.o....byy.',
        '.o.o...............o.o.',
      ],
      su: ['...bbb.bbb...', '..ykokykoky..', '.bbbxyyyxbbb.', 'ykokyyyyykoky', '.yxyyyyyyyxy.'],
    },
  );

  /* ---------- the game bird ---------- */
  pics(
    'pheasant-cock-copper',
    {
      c: hex('#a05a30'),
      C: hex('#bc7840'),
      g: hex('#c09a48'),
      e: hex('#2f5244'),
      E: hex('#447060'),
      r: RED,
      w: WHITE,
      t: hex('#8a6a40'),
      T: hex('#4e3a2a'),
      h: hex('#c8c0a0'),
      l: hex('#6a6258'),
      x: MOUTH,
      k: K,
    },
    {
      f: ['.eE...........', 'hre...........', '.wwCCc........', '.cCgCcct......', '..ccgccTtTt...', '...l.l...TtTtT', '..ll.l........'],
      s: ['..eEe...', '..rhr...', '..www...', '.cCgcc..', '.cgCgcTt', '..ccc..T', '..l.l...'],
      u: [
        '.......cC...cC..',
        '.......cCc.cCc..',
        '.eE.....ccccc...',
        'hre...cccccc....',
        '.wwCCcccccc.....',
        '..cCgCccccTt....',
        '...ccgccctTtTt..',
        '....l.l.tTt.tTtT',
        '........Tt...tTt',
        '.........T......',
        '................',
      ],
      su: ['c..eEe..c', 'cc.rhr.cc', 'cCc.x.cCc', '.cCwwwCc.', '..cCgCc..', '..cgCgc.t', '...ccc.tT', '...l.l..t'],
    },
  );

  /* ---------- garden birds ---------- */
  pics(
    'robin-redbreast',
    {
      b: hex('#6e5e44'),
      B: hex('#857456'),
      r: hex('#b85e34'),
      R: hex('#cc7a4a'),
      w: CREAM,
      n: hex('#3a3438'),
      l: hex('#5a4a40'),
      p: WORM,
      x: MOUTH,
      k: K,
    },
    {
      w: 7,
      h: 7,
      f: ['.bBb.', 'bkrkb', 'rrRrr', '.rwr.', '.l.l.'],
      s: ['.bB...', 'nkrb.b', '.rRbbb', '.rwb..', '..l...'],
      u: ['..bBb..', '.bknkb.', '.rrxrr.', 'rrRrRrr', '.rrwrr.', '..l.l..'],
      su: ['....bB...', '...nkbb..', '..p.rRbb.', '.p..rwbbb', 'p....l..b'],
    },
  );

  pics(
    'sparrow-house-brown',
    {
      b: hex('#7a5e40'),
      s: hex('#4e3a2a'),
      g: hex('#7c7a7c'),
      G: hex('#94929a'),
      N: BLACK,
      w: hex('#b4aa94'),
      n: hex('#4a4248'),
      l: hex('#8a6a58'),
      t: hex('#a89878'),
      x: MOUTH,
      k: K,
    },
    {
      w: 7,
      h: 6,
      f: ['.gG..', 'nkbsb', '.Nwbb', '.l.l.'],
      s: ['.gGg.', 'bknkb', 'bwNwb', '.l.l.'],
      u: ['t....t..t', '..gG.b...', '.nkbbsb.t', 'bbNwbbsb.', 't.t.....t'],
      su: ['.gGg.', 'bknkb', 'bwxwb', '.bNb.', '.l.l.'],
    },
  );

  pics(
    'blackbird-yellow-beak',
    { n: BLACK, N: BLACKHI, o: hex('#d09a34'), y: hex('#d8c060'), l: hex('#4a4248'), p: WORM, x: MOUTH },
    {
      w: 8,
      h: 7,
      f: ['.nN...', 'onyn..', '.nNnn.', '.nnnnn', '..l.l.'],
      s: ['.nNn.', 'nynyn', 'nnonn', 'nnNnn', '.l.l.'],
      u: ['.nN...n', 'onyn..n', 'xnNnnn.', '.nnnn..', '..l.l..'],
      su: ['.nNn.', 'nynyn', 'nnonn', 'nnpnn', '.lpl.'],
    },
  );

  pics(
    'starling-speckled',
    { s: hex('#443e52'), S: hex('#5a5468'), P: hex('#5e4672'), G: hex('#3e5e52'), d: hex('#b8b094'), y: YELLOW, p: hex('#b08a80'), x: MOUTH, k: K },
    {
      w: 8,
      h: 7,
      f: ['.sS...', 'yksP..', '.sdGds', '.dsPd.', '..p.p.'],
      s: ['.sSs.', 'skyks', 'sdsds', '.sds.', '.p.p.'],
      u: ['.sS...s', 'yksPds.', 'xssGds.', '.sdsPd.', '..p.p..'],
      su: ['.sSs.', 'skyks', '.sxs.', 'sdyds', 'sdsds', '.p.p.'],
    },
  );

  pics(
    'wren-tiny',
    {
      b: hex('#7a5a3a'),
      B: hex('#94714a'),
      d: hex('#54402c'),
      c: CREAM,
      n: hex('#4a4248'),
      l: hex('#8a6a58'),
      a: C.ash,
      G: C.stone,
      q: hex('#2e2a32'),
      x: MOUTH,
      k: K,
    },
    {
      w: 7,
      h: 7,
      f: ['..d..', '.cBc.', 'bknkb', '.bdb.', '.l.l.'],
      s: ['.bB.d', 'nkcbd', '.cbb.', '..l..'],
      u: ['....d....', '...cBc...', 'a.bknkb.a', '...bxb...', 'a..bdb..a', '...l.l...'],
      su: ['GG....', 'Gq..d.', 'qqbbd.', 'Gqcbb.', 'GG.l..'],
    },
  );

  /* ---------- crows ---------- */
  pics(
    'magpie-black-white',
    { n: BLACK, N: BLACKHI, w: WHITE, t: hex('#2e4a52'), T: hex('#40666e'), b: hex('#5a5560'), f: hex('#d0d4d4'), l: hex('#4a4248'), x: MOUTH, k: K },
    {
      w: 13,
      h: 8,
      f: ['..nN.......', 'fbkn.......', '..nnwNn....', '..nwwnntT..', '...ww..tTtT', '...l.l.....'],
      s: ['.nNn..', 'nkbkn.', 'wnnnw.', 'nwwwn.', '.www.t', '.l.l.T'],
      u: ['.......n.T', '..nN..nwtT', 'bbkn.nnwt.', 'bxnnwNnn..', '..nwwnn...', '...ww.....', '...l.l....'],
      su: ['n.nnNnn.n', 'nwnkbknwn', 'nnwnnnwnn', '.nnwwwnn.', '...www...', '..l...l..', '.........'],
    },
  );

  pics(
    'jackdaw-grey-nape',
    { n: BLACK, N: BLACKHI, g: hex('#7c7c86'), e: hex('#d0d4d8'), b: hex('#6e6a74'), l: hex('#4a4248'), f: hex('#d8d8c8'), x: MOUTH },
    {
      w: 9,
      h: 8,
      f: ['.gnN...', '.gnebb.', '.gnNn..', '.nnNnnn', '..nnnnn', '..l.l..'],
      s: ['.nNn.', 'gebeg', '.nbn.', 'nnNnn', 'nnnnn', '.l.l.'],
      u: ['......n.', '.nNg.nn.', 'bengnnn.', 'xnnnNn..', '.nnnnnnn', '..nnn..n', '..l.l...'],
      su: ['.nNn.', 'ngggn', 'nnNnn', 'neben', '.lfl.'],
    },
  );

  /* ---------- the dove and the swallow ---------- */
  pics(
    'dove-white-fantail',
    { w: WHITE, W: WHITEHI, s: WHITELO, b: hex('#b89088'), p: hex('#b87a78'), k: K },
    {
      w: 9,
      h: 8,
      f: ['.ww..sw', 'bkw..ws', '.wWw.ws', 'wWWwwws', '.wwwws.', '..p.p..'],
      s: ['...sWs...', '..WsWsW..', '.sWsWsWs.', '.WswwwsW.', 'sWwkbkwWs', '.swWWWws.', '..wWWWw..', '...p.p...'],
      u: ['....wW.....', '...wWw.w..s', '...www.ww..', '.ww.ww.wws.', 'bkwwwwwws..', '.wWWwwws..s', '..wwwws....', '...p.p.....', '...........'],
      su: ['...sWs...', '..WsWsW..', '.sWsWsWs.', '.WswwwsW.', 'sWwkbkwWs', '.sWWWWWs.', '.wWWWWWw.', '..wwwww..', '...p.p...'],
    },
  );

  pics(
    'swallow-forked-tail',
    { u: hex('#2e3c5a'), U: hex('#4a5c80'), r: hex('#a8503a'), c: CREAM, n: hex('#3a3438'), q: hex('#4a464e'), x: MOUTH, k: K },
    {
      w: 10,
      h: 9,
      f: ['.uU.....', 'nruu....', '.ccuu...', '.ccuuu..', 'qqcquuqq', '.....u.u', '.....u.u'],
      s: ['.uUu.', 'ukrku', 'urrru', 'ucccu', 'qucuq', '.u.u.'],
      u: ['.......uU....', '.....uUu.....', '.uUuuuu....uu', 'nrrccuuuuuu..', '....uuu....uu', '......uu.....'],
      su: ['u..uUu..u', 'u.ukxku.u', '..urxru..', '..ucccu..', 'qqqucuqqq', '...u.u...'],
    },
  );

  /* ---------- the heron and the owl ---------- */
  pics(
    'heron-grey-wading',
    {
      g: hex('#7e848e'),
      G: hex('#9aa0a8'),
      d: hex('#5c626c'),
      w: WHITE,
      s: hex('#8a8a90'),
      n: BLACK,
      y: YELLOW,
      l: hex('#8a8458'),
      a: WATER,
      A: WATERHI,
      x: MOUTH,
      k: K,
    },
    {
      f: [
        '.....nn.....',
        '....wwnnn...',
        'yyyywkwW.nn.',
        '....wwwgg...',
        '...wwwgGGg..',
        '...wswgGGgg.',
        '...wwsgGggg.',
        '....wwgggggg',
        '....wsgggggd',
        '.....wggggdn',
        '.....wwggddn',
        '......ggddn.',
        '.......gdnn.',
        '.......l.l..',
        '.......l.l..',
        '.......l.l..',
        '.......l.l..',
        '.......l.l..',
        '.a.....l.l.a',
        'aaAaaaalalaA',
      ],
      s: [
        '..n..',
        '.nwn.',
        '.kwk.',
        '.wyw.',
        '..y..',
        '..y..',
        '..w..',
        '.wsw.',
        '.wsw.',
        'gwswg',
        'gGwGg',
        'gGwgg',
        'ggwgd',
        'ggggd',
        '.ggd.',
        '.l.l.',
        '.l.l.',
        '.l.l.',
        '.l.l.',
        '.l.l.',
      ],
      u: [
        '..........gGGg....',
        '........ggGGGggg..',
        '.......wgGGgggggn.',
        '......wwgggggggdnn',
        '.....wwsggggggdd..',
        '....wws.ggggdd....',
        '...wws....l.l.....',
        '.nnww.....l.l.....',
        '..nkw.....l.l.....',
        '..yy......l.l.....',
        '.yy.......l.l.....',
        '.y........l.l.....',
        'Ay.A......l.l...a.',
        'aAaaAaaaaalalaaaAa',
      ],
      su: [
        '.......n.......',
        '......nwn......',
        '......kwk......',
        '......wyw......',
        '.......x.......',
        '.......y.......',
        '.......w.......',
        'g.....wsw.....g',
        'gg....wsw....gg',
        'ggg..gwswg..ggg',
        'gGgggGGwGGggGgg',
        'dgGgggGwGgggGgd',
        '.dggggGwGggggd.',
        '..ddgggggggdd..',
        '...nn.ggg.nn...',
        '......gdg......',
        '......l.l......',
        '......l.l......',
        '......l.l......',
        '......l.l......',
      ],
    },
  );

  pics(
    'barn-owl-white-face',
    {
      w: hex('#e2ddd0'),
      W: hex('#c4bfb0'),
      b: hex('#b08a50'),
      B: hex('#c8a468'),
      g: hex('#8a8478'),
      c: CREAM,
      h: hex('#c8a898'),
      l: hex('#cdc4ae'),
      y: hex('#8a7a58'),
      p: POST,
      x: MOUTH,
      k: K,
    },
    {
      f: ['.bBBBb.', 'bwwbwwb', 'wwkwkww', 'wwwhwww', 'bwwwwwb', 'bBwwwBb', 'bgcwcgb', '.bwcwb.', '..l.l..', '.ppppp.'],
      s: ['.bBBb..', 'wwbwwb.', 'wkwkwb.', 'wwhwwBb', '.wwwbBb', '.cwbBgb', '.wcbBbb', '..wbbgb', '..l.bb.', '.pppbp.'],
      u: [
        'bb....bBBBb....bb',
        'bcb..bwwbwwb..bcb',
        'bccbbwwkwkwwbbccb',
        '.cwccwwwxwwwccwc.',
        '.cwwcbwwxwwbcwwc.',
        '..cwwcBwwwBcwwc..',
        '...cwccwcwccwc...',
        '....c.bwcwb.c....',
        '.......l.l.......',
        '......ppppp......',
      ],
      su: [
        '........bB....',
        '.......bBcb...',
        '......bBccb...',
        '.bBb.bBccb....',
        'wwwbbBBcbbb...',
        'kwwbBBbbbbgbb.',
        '.hwwccbbbb..bb',
        '..wccc........',
        '...l.l........',
        '..yy.yy.......',
      ],
    },
  );
};
