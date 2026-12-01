/* Ordinary: animals, part a — the dogs, the cats and the small pets. Drawn as pixel art in text (H.art): at this
 * size every pixel counts. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix } = kit;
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
    MUD = C.earth,
    BLACKHI = hex('#4a4552'); // the light on black fur

  /* ---------- dogs ---------- */
  {
    const pal = { f: P.FAWN, l: L(P.FAWN), d: D(P.FAWN), b: P.BRINDLE, r: hex('#8a3a34'), R: hex('#a8504a'), p: C.paper, s: C.steel, k: K, n: K };
    add('greyhound-racing-muzzled', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '........RRRRRlll........',
              '.lff.lffrrpprffffff.....',
              'skffffbfrrpprfbfffffff..',
              'ssff..ffffrrfffff...ffff',
              '.....ff..ffff..fff......',
              '...fff.........d.ffd....',
              '.ff...........d....dd...',
              '....................fd..',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '......lllll.....',
            '.....fRRRRfff...',
            '....ffrpprffff..',
            '.lffffrpprfbfff.',
            'fkfbffrrrrf.fff.',
            'sffs.ffffd...ff.',
            '.ss..ff.d....ffd',
            '.....f..d....f.d',
            '.....f..d...f..d',
            '....f...d...f.d.',
            '....f...d...f...',
            '...ff..dd..ff...',
          ],
          pal,
        );
      },
      us: [26, 10],
      s(c, used) {
        if (used)
          return art(c, 1, 1, ['..sfs..', '..fkf..', '.kfffk.', 'rRfffRr', 'rrRRRrr', '.rrprr.', '.frrrf.', '.f.f.f.', '.f...f.', 'f.....f'], pal);
        art(
          c,
          1,
          1,
          ['..lfl..', '..kfk..', '..fff..', '..sss..', '.RsfsR.', '.rRRRr.', '.rrprr.', '.frrrf.', '.f.f.f.', '.f...f.', '.f...f.', '.f...f.'],
          pal,
        );
      },
      sw: 9,
      sus: [9, 12],
    });
  }

  pics(
    'whippet-knitted-coat',
    {
      g: P.DOVE,
      l: L(P.DOVE),
      d: D(P.DOVE),
      m: C.mustard,
      M: L(C.mustard),
      n: D(C.mustard),
      p: P.PINK,
      e: P.LEATHER,
      E: P.EYE,
      a: C.ash,
      r: MOUTH,
      k: K,
    },
    {
      f: [
        '...dg........',
        '.lggg........',
        'gkpggMmmm....',
        'ggg.gMmmmmgg.',
        '....nmmmmmggg',
        '....nmmmmn.gg',
        '.....gmn...gd',
        '....g.g...g.d',
        '....g.g...g.d',
        '......g..g..d',
      ],
      s: ['.dlgld...', '..kgk....', '..pgp....', '...k.....', '.MMMMMe..', '.mMmmn.e.', '.mmmmn.e.', '.gmmmg.e.', '.g...g.e.', '.g...g..e'],
      u: [
        '.......mmm.....',
        '.....Mmmmmmg...',
        '..dgMMmmmmmgg..',
        '.lggnmmmmmn.gg.',
        'gkpgg.mmmn..gg.',
        'rgg...g.n...gd.',
        '......g....g.d.',
        '......gg..g..d.',
      ],
      su: ['..mMmmm..', '.mdlgldn.', '.mEkgkEn.', '.mmgggmn.', '.mm.k.mn.', '.gmmmmng.', '.g.....g.', '..g...g..'],
    },
  );

  pics(
    'collie-sheepdog-black-white',
    { b: P.BLACKFUR, B: BLACKHI, w: P.WHITEFUR, W: D(P.WHITEFUR), e: hex('#9fc0d0'), o: AMBER, u: MUD, r: MOUTH, p: P.PINK, k: K },
    {
      f: [
        '...bb...........',
        '..BbbbwBBbbbbb..',
        'wwebbwwwbbbbbbb.',
        'kww.bwwwbbbbbbbb',
        '....wwwbbbbbbbbb',
        '....wwbbbb..bbbb',
        '...ww.b....bb.bb',
        '..uu..u...u...bw',
        '.uu...u...uu....',
      ],
      s: ['..b.....b..', '.bbBbwbbbb.', 'bbbebwbobbb', 'bbbwwwwwbbb', 'ww.wwkww.ww'],
      u: [
        '....bb................',
        '..BbbbwwBBBBbbbbb.....',
        'wwebbwwwwbbbbbbbbbbbbw',
        'kww..wwwbbbbbbbbb..bb.',
        '...wwwwbbbbbb.bbb.....',
        '.www..b........bb.....',
        'uu...u..........uu....',
      ],
      su: [
        '..b...b..',
        '.bBbwbBb.',
        '.bebwbob.',
        '..bwwwb..',
        '..wwkww..',
        '...rpr...',
        '.wwwwwww.',
        'bwwwwwwwb',
        'bbwwwwwbb',
        '.w.b.b.w.',
        '.u.....u.',
      ],
    },
  );

  pics(
    'wire-terrier-ratter',
    { t: P.TAN, T: L(P.TAN), d: D(P.TAN), g: P.GREYFUR, c: P.LEATHERD, y: C.brass, u: MUD, w: C.bone, r: MOUTH, k: K },
    {
      f: ['...d....t', 'TTTt....t', 'ktkt....t', 'ttttcgggt', 'dd.tygggt', '....ttttt', '....t..t.', '....t..t.'],
      s: ['.t.....', '.tTtTtd', '.TkTkT.', '.ttktt.', 'ttttttt', '.tcyct.', '.t...t.', '.t...t.'],
      u: [
        '..........t....',
        '..........t....',
        '.......gggt....',
        '.....cgggtt....',
        '..d.tyggtt.t...',
        '.TTTtttt...t.u.',
        'ktkt.t.....t...',
        'tttt.tt....t..u',
        'dduu.......tt..',
      ],
      su: ['.t.....', '.tTtTtd', '.TkTkT.', 'tttkttt', 'twwwwwt', 'ttrrrtt', '.ttttt.', '.tcyct.', '.t...t.'],
    },
  );

  pics(
    'mastiff-brindle-guard',
    {
      b: P.BRINDLE,
      B: L(P.BRINDLE),
      d: D(P.BRINDLE),
      s: mix(P.BRINDLE, 0.62),
      m: P.BLACKFUR,
      i: C.iron,
      I: C.steel,
      e: AMBER,
      c: hex('#9a7a68'),
      w: C.ghost,
      t: C.bone,
      r: MOUTH,
      k: K,
    },
    {
      f: [
        '..........BBBBBBBB..',
        '........BBbbcbsbbsb.',
        '..BBBBBibbbbcbsbbsbb',
        '.BbbbddIbbbbbsbbsbbb',
        '.bebbddibbbbbbsbbsbd',
        'bbsbbbdIbbbbbbbsbbbd',
        'mmmmbbbibbbbbbbbbbbd',
        'mmmmmbb.bbbbbbbbbbbd',
        'mmmmmb..bbbbbbbbbb.d',
        '.mmmm...bbbddbbbbb.d',
        '.w......bbb.dd.bbb.d',
        '........bbb.dd.dbb..',
        '.w......bbb.dd.dbb..',
        '........bbb.dd.dbb..',
        '........bbb.dd.dbb..',
        '.......bbbb.dd.dbbb.',
      ],
      s: [
        '..dd......dd..',
        '.dbbBBBBBBbbd.',
        '.dbbbbbbbbbbd.',
        '.bbesbbbbsebb.',
        '.bbsmmmmmmsbb.',
        '.bmmmmkkmmmmb.',
        '.mmmmmmmmmmmm.',
        '.mmmm.mm.mmmm.',
        '.IiIiIiIiIiIi.',
        'bbbbbbbbbbbbbb',
        'bbbcbbbbbbsbbb',
        'bbbbcbbbbbbsbb',
        '.bbb.bbbb.bbb.',
        '.bbb......bbb.',
        '.bbb......bbb.',
        'bbbb......bbbb',
      ],
      u: [
        '....dbbBB................',
        '...bbebbbbIBBBBBBBB......',
        'mmmmbbbbbibbbcbsbbsbbb...',
        'mmmmtbbbbbIbbbcbsbbsbbbb.',
        '.trrrrbbbbibbbbbsbbsbbbbd',
        '..rrrrbbbbbbbbbbbbbbbbbbd',
        'w.mtmtmbbbbbbbbbbbbbbbbd.',
        '..mmmmm.bbbbbbb....bbbbb.',
        '.w..m...bbb.dd......bbbb.',
        '.......bbb.dd........bbb.',
        '......bbb.dd.........bbbb',
        '.....bbb..d...........bbb',
        '....bbb...............bbb',
        '......................bbb',
      ],
      su: [
        '.dd........dd.',
        '.dbbBBBBBBbbd.',
        '.bbesbbbbsebb.',
        '.bbsmmmmmmsbb.',
        '.bmmmmkkmmmmb.',
        '.mmtmttttmtmm.',
        '.mmrrrrrrrrmm.',
        '.mmtrrrrrrtmm.',
        'bIiIiIiIiIiIib',
        'bbbbbbbbbbbbbb',
        'bbbcbbbbbbsbbb',
        '.bbb.bbbb.bbb.',
        '.bbb......bbb.',
        'bbbb......bbbb',
      ],
    },
  );

  pics(
    'spaniel-liver-white',
    { v: P.LIVER, V: L(P.LIVER), d: D(P.LIVER), w: P.WHITEFUR, W: D(P.WHITEFUR), f: P.COPPER, F: D(P.COPPER), g: C.teal, r: MOUTH, p: P.PINK, k: K },
    {
      f: [
        '............v',
        '....VVwwvvvwv',
        '...vvvwwvvvww',
        '..vvvwwwwvvww',
        '.Vvvvwwvwwwww',
        'vkvdv.ww...ww',
        'wwvdd.w....w.',
        'kw.vd.w....w.',
        '......w....w.',
      ],
      s: ['..VvwvV..', '.dvkwkvd.', '.dvwwwvd.', '.ddwkwdd.', '.dvwrwvd.', '.dd.p.dd.', '..wwwww..', '..wvwww..', '..w...w..', '..w...w..'],
      u: [
        '...Vvv...........',
        '..kvvvd.........v',
        'kwwvvdd.VVwwvvvwv',
        'fffwvdd.vvvwwvvvw',
        'gFffvvvvvwwwwvvww',
        'gfFf..vvwwvwwwww.',
        '.fFf...ww.....ww.',
        '..F....w......w..',
        '..f....w......w..',
        '..F....w......w..',
      ],
      su: [
        '....VvwvV.....',
        '...dvkwkvd....',
        '...dvwwwvd....',
        'g.fffFFfffff..',
        'gfffFFFFff..ff',
        '...dd...dd...F',
        '....wwwww.....',
        '....wvwww.....',
        '....w...w.....',
        '....w...w.....',
      ],
    },
  );

  pics(
    'labrador-old-grey-muzzle',
    { b: P.BLACKFUR, H: BLACKHI, d: D(P.BLACKFUR), g: P.GREYFUR, e: hex('#9aa4a8'), r: hex('#8a3a34'), y: C.brass, k: K },
    {
      f: ['.......HHHHHH...', '..HHb.bbbbbbHH..', '.gbbdrbbbbbHbbb.', 'gebbdrbbbbHbbbbb', 'kggbdybbbbHbbbbb', 'HHHb.HHb.HHHbbbb'],
      s: ['...HHHHH...', '..bbbbbbb..', '.dHHbbbHHd.', '.dbebbbebd.', '.dbbgggbbd.', '..bggkggb..', 'HHHbgggbHHH'],
      u: [
        '..HH..............',
        '.gebbd............',
        'gggbbdr...........',
        'k.gbbbrHH.........',
        '....bbybbHHH......',
        '....bbbbbbbbHH....',
        '....bHbbbbbHbbb...',
        '....bH.bbbHbbbb.b.',
        '....bH..bbHbbbbbb.',
        '...bbH.HHHbb.bbb..',
      ],
      su: [
        '..HHHHH..',
        '.dbbbbbd.',
        '.dgbbbgd.',
        '.debbbed.',
        '..bgggb..',
        '..bgkgb..',
        '.rrryrrr.',
        '.bbHbHbb.',
        'bbbbbbbbb',
        'bb.b.b.bb',
        'bbHb.bHbb',
      ],
    },
  );

  pics(
    'basset-hound-tan',
    { t: P.TAN, T: L(P.TAN), d: P.LIVER, w: P.WHITEFUR, W: D(P.WHITEFUR), r: hex('#a8504a'), R: MOUTH, k: K },
    {
      f: [
        '...............w',
        '.TTt...TTTTTTT.t',
        'tkttd.tttttttttt',
        'trttddtttttttttt',
        'wwwtddwwtttttttt',
        'kww.ddwwwwtttww.',
        '....dd.ww...ww..',
        '....dd.ww...ww..',
      ],
      s: ['...TTTTT...', '..ttwwwtt..', '.dtktwtktd.', '.dtrtwtrtd.', '.dd.www.dd.', '.dd.wkw.dd.', 'ddd.www.ddd', 'dd..w.w..dd'],
      u: [
        '.kw.............',
        '.Rwt...........w',
        'wRRtk..........t',
        '.wwttdd........t',
        '...tttddTTTTTT.t',
        '...ttttdtttttttt',
        '...wwttttttttttt',
        '....wwwwtttttttt',
        '....wwwwwwtttww.',
        '.....ww.....ww..',
        '.....ww.....ww..',
      ],
      su: [
        '...TTTTT...',
        '..ttwwwtt..',
        'd.tktwtkt.d',
        'ddtrwwwrtdd',
        '.d.wwkww.d.',
        '...wRRRw...',
        '...wRRRw...',
        '...twwwt...',
        '...wwwww...',
        '...w...w...',
      ],
    },
  );

  pics(
    'pekingese-lapdog',
    { c: hex('#cdbf9c'), C: hex('#ddd2b4'), s: hex('#8a8478'), m: P.BLACKFUR, e: hex('#b8b0a0'), p: hex('#c0788a'), r: MOUTH, k: K },
    {
      f: ['.p...cc', 'meccCsc', 'mmscccc', 'ccccccs', 'csccccs'],
      s: ['..cpc..', '.semes.', '.smmms.', 'ccccccc', 'ccscscc'],
      u: ['.p...cc', 'meccCsc', 'rmscccc', 'ccccccs', 'c.ccccs', '....csc'],
      su: ['.pc....', '..ccc..', '.semes.', '.smrms.', 'ccccccc', 'ccscscc'],
    },
  );

  pics(
    'shepherd-dog-black-tan',
    { t: P.TAN, T: L(P.TAN), d: D(P.TAN), b: P.BLACKFUR, B: BLACKHI, s: C.steel, e: P.LEATHER, w: C.bone, p: P.PINK, r: MOUTH, k: K },
    {
      f: [
        '....b.............',
        '...bb.............',
        '...btT............',
        '..tttt............',
        'bbtkttsBBBBBB.....',
        'kbbtttsbbbbbbbb...',
        '..ttttsbbbbbbbbb..',
        '....tttbbbbbbbbbb.',
        '....ttttbbbbbtttbb',
        '....tttttttttttdbb',
        '....tt.td...ttt.bb',
        '....tt.d....tt..bb',
        '....t..d.....tt.b.',
        '....t..d......t...',
        '...tt.dd.....tt...',
      ],
      s: [
        '.b.....b.',
        '.bb...bb.',
        '.btTtTtb.',
        '.ttttttt.',
        '.tktttkt.',
        '..tbbbt..',
        '..bbkbb..',
        '..tbpbt..',
        '.sssssss.',
        '.ttbbbtt.',
        'tttbbbttt',
        'ttttttttt',
        'tt.ttt.tt',
        'tt.t.t.tt',
        'ttttttttt',
      ],
      u: [
        '...b................',
        '..bb..B.............',
        '..btT.B.B...........',
        '.tttttbBbB..........',
        'bbtkttsbbbBeeeeeeeee',
        'wbbtttsbbbbb........',
        '.rr.tttbbbbbb.......',
        'bbb.ttttbbbbbb......',
        '...tttttbbbbbbb.....',
        '..tt.tttttbbbbbb....',
        '.tt.tt.tttttbbtbb...',
        '....t...ttttttttb...',
        '...tt.....tttt.tbb..',
        '...........ttt..bb..',
        '..........tt.tt..bb.',
        '.........tt...tt..b.',
      ],
      su: [
        '..b.....b..',
        '..bb...bb..',
        '.BbtTtTtbB.',
        'bbtktttktbb',
        'bbttbbbttbb',
        'tt.bbkbb.tt',
        'tt.wwwww.tt',
        'tt.brrrb.tt',
        'tt..www..tt',
        'tt.......tt',
      ],
    },
  );

  pics(
    'mongrel-stray-three-legged',
    { n: hex('#8a7a5c'), N: hex('#a39472'), d: hex('#66583f'), p: hex('#5a4a38'), s: P.LINEN, r: MOUTH, w: C.bone, o: C.bone, O: D(C.bone), k: K },
    {
      f: [
        '.............n',
        '.....NNNNNNNnn',
        '....snnpnnnnnn',
        '...nsndndnpnnn',
        '..nnnnndndnnnn',
        '.Nnnd.nnnn.dnn',
        'nknnd.n.d..d.n',
        'nnn...n.d....n',
        'kn....n.d...n.',
        '.....nn.d...n.',
      ],
      s: ['.n...d..', '.nNNNnd.', '.nknnkn.', '..nnnn..', '..nkkn..', '..ssssn.', '.nnpnnn.', '.ndndnnn', '.nn.nnnn', '.nn.nn.n'],
      u: [
        '......NNNNNNN...n',
        '.NNdddnnpnnnnnnn.',
        'nknnnsndndnpnnn..',
        'rrnn.nnnndnnnnn..',
        'rr....nnn....nnn.',
        'r....nn.d......nn',
        'r...nn...d.......',
      ],
      su: ['.n.....d.', '.nNNNNnd.', '.nknnnkn.', '..nnknn..', '.nwrwrwn.', 'nn.....nn', 'nnO...Onn', '.OoooooO.'],
    },
  );

  pics(
    'bloodhound-wrinkled',
    { t: hex('#9a5e38'), T: hex('#b27548'), d: hex('#6e4028'), s: hex('#7e4c2e'), e: P.LEATHERD, r: hex('#a8504a'), R: MOUTH, w: C.bone, k: K },
    {
      f: [
        '.................t',
        '........TTTTTTTT.t',
        '.......tttttttttt.',
        '......etttttttttt.',
        '.....tettttttttttt',
        '....ttetttttttttt.',
        '...ttttttttt.tttt.',
        '..TTttdtttt..ttt.d',
        '.tttsddd.tt...tt.d',
        '.tksdddd.tt...t..d',
        'ttrsddd..tt...t..d',
        'ttst.dd..tt..tt..d',
        'ktt..dd..ttt.tt.dd',
      ],
      s: [
        '...TTTTT...',
        '..ttttttt..',
        '.dtssssstd.',
        '.dtktttktd.',
        '.dtrtttrtd.',
        '.ddstttsdd.',
        '.ddttkttdd.',
        '.ddtttttdd.',
        '.dd.ttt.dd.',
        '..eeeeeee..',
        '..ttttttt..',
        '..tt.t.tt..',
        '..tt...tt..',
      ],
      u: [
        '.kt.................',
        '.Rtt...........eeeee',
        'tRRtk......eeee...t.',
        '.tttsdd.eee.......t.',
        '..ttsddeTTTTTTTT.t..',
        '...ttdetttttttttt...',
        '...tttetttttttttt...',
        '...ttttttttttttttt..',
        '...tttttttttttttt...',
        '..tttttttt..tttt....',
        '.tt..dtt.....ttt.d..',
        '.t....tt......tt.d..',
        '......tt......t..d..',
        '......tt......t..d..',
        '......tt.....tt..d..',
        '......ttt....tt.dd..',
      ],
      su: [
        '...TTTTT...',
        '..ttttttt..',
        'd.tssssst.d',
        'ddtktttktdd',
        'ddtrtttrtdd',
        '.d.stkts.d.',
        '...tRRRt...',
        '...tRRRt...',
        '...sttts...',
        '..eeeeeee..',
        '..ttttttt..',
        '..tt.t.tt..',
        '..tt...tt..',
      ],
    },
  );

  /* ---------- cats ---------- */
  pics(
    'tabby-cat-mackerel-grey',
    { g: P.GREYFUR, G: L(P.GREYFUR), d: hex('#55535c'), w: hex('#b8b4a8'), e: hex('#7fa05a'), c: hex('#8a3a34'), y: C.brass, p: P.PINK, k: K },
    {
      f: ['..g...g..', '.gGdGdGg.', '.gegGgeg.', '.ggwpwgg.', '..ccycc..', '.dgwwwgd.', '.gdwwwdg.', '.ggwgwdgd'],
      s: ['.g.g.....', 'gGGg.....', 'ekggd....', 'wgggdg...', '.cgdgdg..', '.wgdgdgg.', '.wggdggg.', '.wwgggggdg'],
      u: ['........d', '.g.dGd.gg', '.gGdGdGg.', '.gekgekg.', 'ggwwpwwgg', 'ww.....ww'],
      su: ['...........d.', '.g.g..GGGg.g.', 'gGGgdgdgdgg..', 'ekggdgdgdggg.', 'wgggwwwwgggg.', '.gg.....g.gg.', 'gg.......g.g.', 'g.........g..'],
    },
  );

  pics(
    'siamese-cat-cream',
    { c: hex('#d2c6a6'), C: hex('#e0d6ba'), s: hex('#b0a282'), n: hex('#4a3428'), e: hex('#5a90c8'), r: MOUTH, w: C.white, k: K },
    {
      f: ['n.....n', 'nn...nn', '.cCCCc.', '.eknke.', '..nnn..', '.cCccs.', '.ccccs.', '.ccccsn', '.nn.nnn'],
      s: ['.n......', 'nnc.....', 'enc.....', 'nncc....', '..cc....', '..ccCc..', '..cccccs', '.ccccccs', '.nncnnnnn'],
      u: ['n.....n', 'nn...nn', '.cCCCc.', '.nenen.', '.nwrwn.', '.nrrrn.', '..nnn..', '.cCccs.', '.ccccs.', '.ccccsn', '.nn.nnn'],
      su: ['.........n', '.........n', '.n..cCCc.n', 'nncccccccn', 'enccccccc.', 'nn.cccccc.', '...c.c.cc.', '...n.n.nn.'],
    },
  );

  pics(
    'persian-cat-white-longhair',
    { w: P.WHITEFUR, W: C.white, s: hex('#aaa494'), m: hex('#8f8878'), o: hex('#b06a2e'), u: hex('#6a86a0'), p: P.PINK, r: MOUTH, k: K },
    {
      f: ['..w.....w..', '.wWWWWWWWw.', 'wWwwwwwwwWw', 'wwoowwwooww', 'wwwwspswwww', 'swwwuuuwwws', 'swwwwuwwwws', 'smwsmwmswms'],
      s: ['.w.w.........w.', 'wWWWwwWWWWWw.ww', 'owwwuwwwwwwwwwW', 'pwwwuwwwwwwwwww', 'swwwwwwwwwwwsw.', 'smwsmwsmwsmws..'],
      u: [
        '..w.w.w.w.w..',
        '.wWWWWWWWWWw.',
        'wwWwwwwwwwWww',
        '.wokwwwwwkow.',
        'wwwwwspswwwww',
        '.wwwwrrrwwww.',
        'wwuuwwrwwuuww',
        '.wwwwwwwwwww.',
        'wswwwwwwwwwsw',
        '.m.s.m.s.m.s.',
      ],
      su: [
        '....w.w.w...ww.',
        '...wWWWWWw..www',
        '.w.wwwwwwww.www',
        'wWwwwwwwwwwwwww',
        'owwuwwwwwwwwww.',
        'rwwuwwwwwwwww..',
        '.wwwwswwswww...',
        '..ww.w..w.ww...',
        '..w..w..w..w...',
      ],
    },
  );

  pics(
    'tortoiseshell-cat-washing',
    { b: P.BLACKFUR, H: BLACKHI, o: P.GINGER, c: hex('#c8b890'), y: hex('#c8b040'), p: P.PINK, k: K },
    {
      f: ['.......bb.', '.b.b...ob.', 'bbbbb..bb.', 'yboby.obb.', '.bbpbooob.', '.bbccoobb.', 'bbbccbbbbb'],
      s: ['..b.b.....', '.bbbb.....', '.yobbb....', 'cbpbbbb...', '.bbboobb..', '..bbbobbb.', '..cbbbbbbo'],
      u: ['.b..b..bb.', '.bbbb..ob.', 'ykobyk.bb.', '.bbpb.obb.', '.bbbbooob.', '.bbccoobb.', 'bbbccbbbbb'],
      su: ['.b.b........', 'bbbb........', 'ykobbbHHb...', 'bpbbboobbbbo', '..bbbbbobb..', '.cb.b..b.b..', '....b..b.b..'],
    },
  );

  pics(
    'tomcat-ginger-one-ear',
    { o: P.GINGER, O: L(P.GINGER), d: D(P.GINGER), w: C.bone, y: hex('#c8b040'), s: hex('#8a5a4a'), r: MOUTH, p: P.PINK, k: K },
    {
      f: ['..o........', '.OOo.OOOO..', 'yooooododo.', 'wooooododoo', '..ooooooo.o', '..oo...oo.o', '..o....o..o', '.oo...oo...'],
      s: ['.o.......', '.oo...d..', '.oOOOOOo.', 'oydoooydo', 'oosopoooo', '.oowoooo.', '.ooooooo.', '.oo.o.oo.'],
      u: ['....d.d.d...o', '...OOOOOOd..o', '.o.ooododoo.o', 'OOooododooooo', 'ykooooooooo..', 'wrroo...ooo..', '.rr.o....oo..', '...oo...oo...'],
      su: ['w.w......', 'ooo......', '.oo...d..', '.oOOOOOo.', 'oydoooydo', 'oosopoooo', '.owrrwoo.', '.ooooooo.', '..o.o.oo.'],
    },
  );

  pics(
    'sphynx-cat-hairless',
    { s: hex('#b89a94'), S: hex('#ccb0a8'), d: hex('#93766f'), y: hex('#d8d060'), p: hex('#c08080'), r: MOUTH, k: K },
    {
      f: ['ss.....ss', 'sps...sps', 'spsSSSsps', '.sdsssds.', '.yksssky.', '..sspss..', '.dsdsdsd.', '.sdsssds.', '.ss.s.ss.'],
      s: ['.s.s.......', '.sps.....s.', 'sSss......s', 'ykssdSSSs.s', 'pssdsdsdss.', '..ssdsdsds.', '...s.ss..s.', '...s.s...s.', '..ss.s..ss.'],
      u: ['ss.....ss', 'sps...sps', 'spsSSSsps', '.sdsssds.', '.yksssky.', '.sssrsss.', '.ddsrsdd.', '.dsdsdsd.', '.sdsssds.', '.ss.s.ss.'],
      su: ['.s.s.........', '.sps.SS..SS..', 'sSsssdssdsss.', 'ykssdsdsdssss', 'pss.ss...sss.s', '...ss...ss...s'],
    },
  );

  /* ---------- small pets ---------- */
  pics(
    'budgerigar-green',
    { g: hex('#6f9a4e'), d: hex('#4c6e3a'), y: hex('#cdbb52'), u: hex('#5a80a8'), b: P.BEAK, o: P.BEECH, k: K },
    {
      f: ['.y.', 'yuy', 'gkg', 'ggg', 'ooo'],
      s: ['.yy.', 'byy.', '.ggd', '.ggd', 'oood', '...d'],
      u: ['..y..', '.yuy.', 'dgkgd', '.ggg.', '.ooo.'],
      su: ['...d', 'oood', '.ggd', '.ggd', 'byy.', '.yy.'],
    },
  );

  pics(
    'cockatoo-sulphur-crested',
    { w: P.WHITEFUR, W: C.white, s: hex('#aaa494'), y: hex('#cdbb52'), b: hex('#34303a'), p: P.PINK, g: C.stone, o: P.OAK, r: MOUTH, k: K },
    {
      f: ['..www.y', '.wWWWw.', '.kwbwk.', '.wwbww.', 'wwwwwww', 'wWwpwws', 'wWwppws', 'wwwwwws', '.wwwws.', 'ogg.ggo', '..yyy..'],
      s: ['..wwwyy', '.wWWwwy', 'bwkwww.', 'bbwwww.', '.bwWwws', '..wWwws', '..wwwss', '..wwwss', 'oogwsso', '...wss.', '....ws.'],
      u: [
        '...y.y.y.y...',
        '....yyyyy....',
        '....wWWWw....',
        '....kwbwk....',
        'ww..wrbrw..ww',
        'www.wwwww.www',
        'wwwwwWpwwwwww',
        'swwwwWppwwwws',
        '.swwwwwwwwws.',
        '..s.wwwww.s..',
        '...ogg.ggo...',
        '.....yyy.....',
      ],
      su: [
        '.....y.y.',
        '....yyyy.',
        '...wwwwyy',
        '..wWWwww.',
        '.bwkwwww.',
        'bbrwwWwws',
        'b.r.wWwws',
        '....wwwss',
        '..oogwsso',
        '.....wss.',
        '......ws.',
      ],
    },
  );

  pics(
    'rat-hooded-pet',
    { g: hex('#5a5862'), w: P.WHITEFUR, p: P.PINK, r: hex('#b84a44'), k: K },
    {
      f: ['.pggg..', 'pgrgww.', '.gwwwpp'],
      s: ['p.g.p', '.rgr.', '.gpg.', '.wpw.', 'wwwww'],
      u: ['.pg...', 'pgrg..', '.pgw..', '.www..', 'wwwwpp'],
      su: ['..p..', 'p.g.p', '.rgr.', '.gwg.', '.www.', 'wwwww'],
    },
  );

  pics(
    'mouse-white-pet',
    { w: P.WHITEFUR, p: P.PINK, r: hex('#b84a44'), y: C.straw },
    { f: ['.pw.', 'rwwp'], s: ['p.p', 'rwr', 'www'], u: ['.pww..', 'rwwwpp'], su: ['p.p', 'rwr', 'wyw'] },
  );

  pics(
    'ferret-polecat-masked',
    { c: hex('#cdbf9c'), n: hex('#5a4634'), m: hex('#3a2c24'), p: P.PINK, y: C.brass, r: MOUTH, k: K },
    {
      h: 6,
      f: ['.....nnnn...', '.c..nncnnn..', 'pmcynn..nnnn', '..cc.....cc.'],
      s: ['c...c', '.ccc.', '.mcm.', '.cpc.', '.cyc.', '.ccc.', '.c.c.'],
      u: ['.....nnnn....', '.c..nnccnn...', 'cmcync..cnnnn', 'r.c......c...', '.c........c..', '.............'],
      su: ['c...c', '.ccc.', '.mcm.', '.cpc.', '.cyc.', '.ccc.', '.ccc.', '.cnc.', '.ccc.', 'c.c.c'],
    },
  );

  pics(
    'tortoise-garden-domed',
    { o: hex('#6e5234'), y: hex('#a8904e'), g: hex('#7c7a70'), w: P.ENAMEL, l: C.leafLight, k: K },
    { f: ['...yoy.', 'ggoywyo', '.g...g.'], s: ['.oyo.', 'oygyo', 'g.g.g'], u: ['...yoy.', 'ggoywyo', 'l.g..g.'], su: ['.oyo.', 'oykyo', 'g...g'] },
  );

  pics(
    'rabbit-lop-eared-grey',
    { g: P.GREYFUR, G: L(P.GREYFUR), d: D(P.GREYFUR), w: P.WHITEFUR, y: C.straw, p: P.PINK, o: hex('#b8703a'), l: C.leafLight, k: K },
    {
      f: ['.GGg.....', 'gkgdGGGg.', 'wggdggggg', '.gddggygg', '..dgggggg', '.gggggggw', '.gg..ggg.'],
      s: ['..GGG..', '.dgggd.', 'dgkgkgd', 'dggwggd', 'dgwpwgd', 'd.ggg.d', '.ggwgg.'],
      u: ['...GGg.....', '..gkgdGGGg.', '..wggdggggg', 'looggdggygg', '...gdgggggg', '...ggggggggw', '...gg..ggg.'],
      su: ['d.......d', '.d.GGG.d.', '..dgggd..', '..gkgkg..', '..ggwgg..', '..gwpwg..', '.gggggg..', '.ggwggggg', '.gg...ggg'],
    },
  );

  pics(
    'axolotl-pink-pet',
    { p: hex('#d0a09c'), P: hex('#e0b8b2'), R: hex('#a8504a'), r: MOUTH, k: K },
    {
      h: 5,
      f: ['.R.R...', 'pkRpp.p', '.pppppp'],
      s: ['R.R...R.R', '.RpPPPpR.', 'RRkpppkRR', '..ppppp..'],
      u: ['R.R....', 'RkRp...', '.pppp..', '..pppp.', '.....pp'],
      su: ['R.R...R.R', '.RpPPPpR.', 'RRkrrrkRR', '..prrrp..'],
    },
  );

  pics(
    'tarantula-pet-redknee',
    { b: P.BLACKFUR, H: BLACKHI, o: hex('#b0582e'), w: C.bone, k: K, e: hex('#8a8690') },
    {
      f: ['.o.HH.o.', 'bobeebob', 'b.b..b.b'],
      s: ['.o.o.oHH', 'bbbbbbbb', 'b.b.b.b.'],
      u: ['b......b', 'o......o', '.b.HH.b.', 'bobwwbob', 'b.b..b.b'],
      su: ['.......b', '.o.o.oHo', 'bbbbbbbb', 'b.b.b.b.'],
    },
  );
};
