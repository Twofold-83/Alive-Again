/* Ordinary: commodities, part j — the last of the stock: the iceman's block, market buckets and bread trays, a
 * surplus box and a smuggler's bundle, a carboy, then heavy and netted goods: ingots, scrap, firewood, mussels,
 * turf, tyres, hides and soap. Trays and cubes are shapes; everything soft, stacked small or spilling is pixel
 * art in text. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, wisp } = H;

  const IRON = hex('#4c4c58'),
    IRONL = hex('#74747f'),
    PUD = hex('#4f7284'),
    PUDL = hex('#8fb0ba');

  /* ---------- the iceman and the market ---------- */
  {
    const pal = {
      i: IRON,
      I: IRONL,
      W: hex('#cfe0e0'),
      w: hex('#a6c6cc'),
      B: hex('#82aab8'),
      b: hex('#6690a4'),
      s: hex('#b3945c'),
      S: hex('#cdb17a'),
      e: hex('#8a6e42'),
      p: PUD,
      P: PUDL,
    };
    add('ice-block-sawdust', {
      h: 12,
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            ['...WWWw........', '..WwwBwwb......', '.WwBwwwwwb.....', '.wBwwwSbbb..I..', 'pwwwwSwbbPp.iiI', 'sPppPpppPppPpSs'],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '...I..I...',
            '....ii....',
            '...i..i...',
            '..i....i..',
            '.WiWWWWiw.',
            '.WwwBwwwb.',
            '.wwBwwwwb.',
            '.wBwwwSbb.',
            '.wSwwbbSb.',
            'sSseSssSse',
          ],
          pal,
        );
      },
      us: [17, 8],
      s(c, used) {
        if (used) return art(c, 1, 1, ['...WWw......', '..WwBwb.....', '.WwBwwwb....', '.wBwwSbb..I.', 'pwwwSwbbPpi.', 'sPpPpppPppSe'], pal);
        art(c, 1, 1, ['....I...', '....i...', '...ii...', '....i...', '.WWWiWw.', '.WwwBwb.', '.wwBwwb.', '.wBwwSb.', '.wSwbbb.', 'sSsesSse'], pal);
      },
      sw: 10,
      sus: [14, 8],
    });
  }
  {
    const TIN = hex('#989ea2'),
      pal = {
        L: hex('#c0c6c6'),
        t: TIN,
        T: L(TIN),
        d: D(TIN),
        k: mix(TIN, 0.35),
        w: hex('#d4d0c0'),
        W: hex('#e2dfd2'),
        y: hex('#c2a252'),
        c: hex('#a48a5a'),
        C: hex('#c2aa72'),
        m: hex('#8a6c7a'),
        r: hex('#6e2432'),
        R: hex('#963c48'),
        x: hex('#5a3030'),
        g: hex('#506c3e'),
        G: hex('#33503a'),
        b: hex('#6a6a40'),
        p: PUD,
        P: PUDL,
      };
    add('flower-buckets-market', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '.w..w.c............',
              'wWw.wcCm...........',
              '.wywWcmCc..........',
              '.gwgw.cc...........',
              '.gGg.gGgG..........',
              '.gGg.GggG..........',
              'LLL.LLLL...........',
              'tTt.tTtt...TTL.......',
              'tTd.tTtd.TTttLbGGbxr.',
              'tTd.tTtd.dddtLpbGPxrxp',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '.w..w.c...r.',
            'wWw.wcCm.rRr',
            '.wywWcmCcrrR',
            '.gwgw.cc.rgr',
            '.gGg.gGgG.gG',
            '.gGg.GggG.Gg',
            'LLL.LLLL.LLL',
            'tTt.tTtt.tTt',
            'tTd.tTtd.tTd',
            'tTd.tTtd.tTd',
          ],
          pal,
        );
      },
      us: [24, 12],
      s(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '.w.cw.........',
              'wWwCm.........',
              '.wymc.........',
              '.gwgG.........',
              '.gGgG.........',
              '.gGg..........',
              'LLLL..........',
              'tTtd...TTL....',
              'tTtd.TTtLLbGbxr',
              'tTtd.ddtLLpGPxrp',
            ],
            pal,
          );
        art(c, 1, 1, ['.w.cw.r.', 'wWwCmrRr', '.wymcrrR', '.gwgGgrg', '.gGgGgGg', '.gGgLLLL', 'LLLLtTtd', 'tTtdtTtd', 'tTtdtttd', 'tTtd....'], pal);
      },
      sw: 10,
      sus: [17, 12],
    });
  }
  {
    const TG = hex('#5d7a60'),
      HOLE = mix(TG, 0.38),
      CR = hex('#946a3a'),
      CRL = hex('#b0844a'),
      SIDE = hex('#cdb88a');
    /** One bread tray: a rail, then two rows of open side with posts; the loaves stand in the openings. */
    const tray = (c, x0, x1, y, mids, loaves, long) => {
      c.row(y, x0, x1, L(TG));
      c.rect(x0, y + 1, x1, y + 2, HOLE);
      for (const x of [x0, x1, ...mids]) c.col(x, y + 1, y + 2, TG);
      let n = 0;
      for (let x = x0 + 1; x < x1; x++) {
        if (mids.includes(x)) continue;
        const run = long ? x - x0 - 1 : n % 2,
          last = long ? x === x1 - 1 : n % 2 === 1;
        if (loaves[long ? 0 : n >> 1]) {
          c.set(x, y + 1, last ? CR : CRL);
          c.set(x, y + 2, last ? D(SIDE) : SIDE);
        }
        n++;
      }
    };
    const foot = (c, x0, x1, y) => c.row(y, x0, x1, D(TG));
    const crumbs = (c, pts) => dots(c, SIDE, pts);
    add('bread-trays-stacked', {
      f(c, used) {
        tray(c, 1, 12, 7, [6, 7], [1, 1, 1, 1]);
        tray(c, 1, 12, 4, [6, 7], [1, 1, 1, 1]);
        foot(c, 1, 12, 10);
        if (!used) return tray(c, 1, 12, 1, [6, 7], [1, 1, 1, 1]);
        /* the top tray pulled half out over the edge, most of its loaves gone */
        tray(c, 7, 18, 1, [12, 13], [0, 1, 0, 0]);
        c.row(4, 13, 18, D(TG));
        crumbs(c, [15, 10, 18, 10]);
      },
      u: [0, 0, 7],
      s(c, used) {
        tray(c, 1, 8, 7, [], [1], true);
        tray(c, 1, 8, 4, [], [1], true);
        foot(c, 1, 8, 10);
        if (!used) return tray(c, 1, 8, 1, [], [1], true);
        /* the top tray set down beside the stack, empty */
        tray(c, 11, 18, 7, [], [0], true);
        foot(c, 11, 18, 10);
        c.set(13, 9, CR);
        crumbs(c, [9, 10, 14, 9, 16, 9]);
      },
      sw: 10,
      su: [0, 0, 10],
    });
  }

  /* ---------- surplus and contraband ---------- */
  {
    const OL = hex('#6d6c46'),
      pal = {
        o: OL,
        L: L(OL),
        d: D(OL),
        s: mix(OL, 0.82),
        k: mix(OL, 0.36),
        w: hex('#cfc8b0'),
        r: hex('#9c342e'),
        b: hex('#d6d0bc'),
        B: hex('#e0dccc'),
        n: hex('#a9a48e'),
        u: hex('#7f8fa0'),
      };
    add('bandages-surplus-box', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '....bB.bB.bB..........',
              '...kunkunkunk.........',
              '.L.oowrwoooooo........',
              '.Ld.oorrrosooo.bu.....',
              'Ld..oowrwossoo.bn.......B.',
              'Ld..dddddddsdd.bn.bBbbBbb.',
            ],
            pal,
          );
        art(c, 1, 1, ['LLLLLLLLLL', 'dddddddddd', 'oowrwooooo', 'oorrrosooo', 'oowrwossoo', 'dddddddsdd'], pal);
      },
      us: [28, 8],
      s(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '....bB.bB.........',
              '...kunkunk........',
              '.L.oowrwoo........',
              '.Ld.oorrroo.bu....',
              'Ld..oswrwoo.bn.....B.',
              'Ld..dssdddd.bn.bBbBb..',
            ],
            pal,
          );
        art(c, 1, 1, ['LLLLLLL', 'ddddddd', 'oowrwoo', 'oorrroo', 'oswrwoo', 'dssdddd'], pal);
      },
      sw: 9,
      sus: [23, 8],
    });
  }
  {
    const OC = hex('#34323c'),
      pal = {
        k: OC,
        K: hex('#585663'),
        d: mix(OC, 0.72),
        t: hex('#a08a5c'),
        T: hex('#c0aa78'),
        g: hex('#4f7a5a'),
        G: hex('#86a888'),
        c: hex('#b9a070'),
        b: hex('#6a4630'),
        B: hex('#946a48'),
        y: hex('#b39650'),
        Y: hex('#cdb474'),
        r: hex('#8a3a34'),
        p: hex('#cfc8b0'),
      };
    add('contraband-bundle-oilcloth', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            ['....c.....c.....', '....g.....b.....', '...gGg...bBb....', 'K..gGg.yY.bBb.pp', 'kK.gGgyrYrbBbyrrt.', 'kkKkkkkkkKkkkkkdtT'].map((l) =>
              l.padEnd(18, '.'),
            ),
            pal,
          );
        art(c, 1, 1, ['..k.tT..', '.kKKtkkk', 'kKkktkKk', 'TtttTttt', 'kkKktkkd', '.kddtdd.'], pal);
      },
      us: [20, 8],
      s(c, used) {
        if (used) return art(c, 1, 1, ['...c........', '...g...c....', '..gGg..b....', 'K.gGg.bBbpp.', 'kKgGgybBbrrt', 'kkKkkkkkkdtT'], pal);
        art(c, 1, 1, ['..tT..', '.kKtk.', 'kKktkk', 'tTtTtt', 'kkktkd', '.kdtd.'], pal);
      },
      sw: 8,
      sus: [14, 8],
    });
  }
  {
    const GL = hex('#4f7a5a'),
      WK = hex('#a8884e'),
      pal = {
        c: hex('#a87858'),
        C: hex('#c4946e'),
        g: GL,
        G: hex('#84aa88'),
        e: D(GL),
        m: hex('#93a890'),
        k: mix(GL, 0.4),
        w: WK,
        W: L(WK),
        d: D(WK),
        h: hex('#8a6e3c'),
      };
    add('carboy-in-wicker', {
      f(c, used) {
        art(
          c,
          1,
          1,
          [used ? '......' : '..Cc..', used ? '..kk..' : '..cc..', '..Gg..', '.GGge.', 'hGgmeh', 'WWWWWw', 'wWwWwd', 'WwWwWd', 'wWwWwd', '.wdwd.'],
          pal,
        );
        if (!used) return;
        wisp(c, 3, 0, 4, hex('#a9b08a'));
        art(c, 8, 9, ['Cc', 'cc'], pal);
      },
      u: [0, 3, 4],
    });
  }

  /* ---------- heavy stock ---------- */
  {
    const LD = hex('#74767f'),
      pal = { L: hex('#989aa2'), l: LD, d: D(LD), m: mix(LD, 0.86), e: mix(LD, 0.8), E: mix(LD, 0.6) };
    add('lead-ingots-stacked', {
      h: 10,
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            used ? '.LL.......' : '.LL....LL.',
            used ? 'llld......' : 'llld..llld',
            '.LLLLLLLL.',
            'lllmllllld',
            '.LL....LL.',
            'llld..llld',
            '.LLLLLLLL.',
            'llllllmlld',
          ],
          pal,
        );
        if (used) art(c, 12, 7, ['.LLLLLLL.', 'lllmlllld'], pal);
      },
      us: [22, 10],
      s(c, used) {
        art(
          c,
          1,
          1,
          [used ? '.eeeeee.' : '.LLLLLL.', used ? 'EEEEEEEE' : 'lllmllld', '.LL..LL.', 'llldllld', '.LLLLLL.', 'llllmlld', '.LL..LL.', 'llldllld'],
          pal,
        );
        if (used) art(c, 10, 7, ['.LL.', 'llld'], pal);
      },
      sw: 10,
      sus: [15, 10],
    });
  }
  {
    const RU = hex('#84482a'),
      ST = hex('#7c7f88'),
      RD = hex('#8a3a34'),
      BL = hex('#4f6480'),
      pal = {
        r: RU,
        R: hex('#a8683e'),
        o: hex('#5e3422'),
        s: ST,
        S: hex('#a4a7ae'),
        k: hex('#2c2a32'),
        b: BL,
        B: L(BL),
        g: hex('#5d6b4c'),
        G: hex('#7c8c66'),
        y: hex('#a88c4a'),
        Y: hex('#c2a866'),
        w: hex('#bcb8a8'),
        c: hex('#c4c7c8'),
        D: RD,
        E: hex('#a8524a'),
        F: hex('#632824'),
      };
    const FRONT = [
        'sSsrRrsbBbssrRos',
        'SkksorRkkbBwwskr',
        'rREEEEEEEEEEksSs',
        'okDDkkkkkDDDFbBs',
        'sSDDkkkkkDcDFbks',
        'rkDDDFDDDDDDFsSo',
        'RrDFDDDDDFDDFkwr',
        'sSFFFFFFFFFFFwws',
        'gGgsSskyYyrRssko',
        'kgGrrosSsskbBsrR',
        'sSkoRrkgGsSsorks',
        'osrrksSsorRksSoo',
      ],
      SIDE = [
        'rRosSsbBbsrRrsSs',
        'skgGgkorRkkwwsko',
        'SsrkSSSSSSkbBbsr',
        'okkSsskkkssSkyYs',
        'gGsSkkcckksSkrRo',
        'gksSskkkkssskbBs',
        'rRkssSSSSsskwwsr',
        'sokkkssssskkorRs',
        'SsbBbkrRosSsgGko',
        'rkssorRkyYyskbBs',
        'RrskgGgsSsorksSr',
        'osrRksSsobBksroo',
      ];
    const peel = (c) => {
      /* a panel torn out of the upper corner, hanging by one end; the hole it left; flakes of rust coming down */
      c.rect(13, 2, 16, 4, pal.k);
      dots(c, pal.o, [13, 2, 15, 4]);
      art(c, 16, 1, ['bB....', '.bBb..', '...bB.', '...Bb.', '...bw.', '..rb..', '..b...'], pal);
      dots(c, pal.R, [19, 9, 18, 11]);
      dots(c, pal.r, [20, 12, 18, 12]);
    };
    add('scrap-cube-crushed', {
      f(c, used) {
        art(c, 1, 1, FRONT, pal);
        if (used) peel(c);
      },
      u: [0, 0, 5],
      s(c, used) {
        art(c, 1, 1, SIDE, pal);
        if (used) peel(c);
      },
    });
  }

  /* ---------- netted goods ---------- */
  {
    const BK = hex('#5e4630'),
      WD = hex('#b8966a'),
      NET = hex('#c4702e'),
      pal = { b: BK, B: L(BK), W: hex('#d2b484'), w: WD, e: hex('#9a7648'), d: D(BK), o: NET, O: hex('#dc8e4c') };
    /** The orange net over whatever is drawn in the box: a lattice of diamonds. */
    const net = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) if (c.get(x, y) && ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0)) c.set(x, y, (x + y) % 4 === 0 ? NET : pal.O);
    };
    const LOGS = ['Ebbb', 'ebBb'];
    add('firewood-net-bag', {
      f(c, used) {
        if (!used) {
          art(c, 1, 1, ['..W..b.', '.bW..bW', '.bWwbbW', 'bWWwbwW', 'bWwebwW', 'bWwwbeW', 'bWwebwW', 'bWwwbwd', '.dwwbd.'], pal);
          return net(c, 1, 3, 7, 9);
        }
        art(c, 1, 4, ['.W..b.', '.bWwbb', 'bWWwbw', 'bWwebw', 'bWwwbe', '.dwebd'], pal);
        net(c, 1, 5, 4, 9);
        dots(c, pal.O, [7, 4, 8, 5]); // the torn net flapping
        art(c, 8, 6, ['....Wwbb.', '.WbbBbbb.', 'ebbbbdWbb', 'ebBbbdebB'], { ...pal, E: pal.W });
      },
      us: [18, 11],
      s(c, used) {
        if (!used) {
          art(c, 1, 1, ['..W.b.', '.bW.bW', '.bWbbW', 'bWwbwW', 'bWebwW', 'bWwbeW', 'bWebwW', 'bWwbwd', '.dwbd.'], pal);
          return net(c, 1, 3, 6, 9);
        }
        art(c, 1, 4, ['.W.b.', '.bWbb', 'bWwbw', 'bWebw', 'bWwbe', '.dwbd'], pal);
        net(c, 1, 5, 3, 9);
        dots(c, pal.O, [6, 4, 7, 5]);
        art(c, 7, 7, ['.Wwb.', 'ebbWb', 'ebdeb'], pal);
      },
      sw: 8,
      sus: [13, 11],
    });
  }
  {
    const MU = hex('#343a50'),
      pal = {
        m: MU,
        M: hex('#5e688a'),
        b: hex('#252838'),
        n: hex('#8a968a'),
        t: hex('#c9b98a'),
        g: hex('#566a3a'),
        G: hex('#74843e'),
        f: hex('#c08a50'),
        F: hex('#d8b07c'),
        p: PUD,
        P: PUDL,
      };
    add('mussels-net-sack', {
      w: 11,
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            ['...t.............', '..nMn.n..........', '.mMnMm.n.........', 'nMmbmMmM...mF....', 'mnMmnmbmMm.bfm.Mm', 'pPmMpmMpbmPpPmMpp'].map((l) =>
              l.padEnd(17, '.'),
            ),
            pal,
          );
        art(c, 1, 1, ['....t....', '...nMn...', '..mMnMm..', '.nMmbmMg.', '.mnMmnmG.', '.MmbnMbmg', 'pPppPpppP'], pal);
      },
      us: [19, 8],
    });
  }
  {
    const GR = hex('#55803f'),
      pal = {
        L: hex('#7ba25a'),
        G: GR,
        l: hex('#6a9450'),
        g: mix(GR, 0.86),
        d: mix(GR, 0.66),
        e: hex('#5a4030'),
        E: hex('#7a5a40'),
        B: hex('#8ab662'),
        b: hex('#6fa04e'),
      };
    add('turf-rolls-stacked', {
      h: 10,
      f(c, used) {
        art(
          c,
          1,
          1,
          [
            used ? '.ELLLLe.......' : '.ELLLLeELLLLe.',
            used ? '.eGlGGe.......' : '.eGlGGeeGGlGe.',
            used ? '.egGgge.......' : '.egGggeegGgge.',
            used ? '.edddde.......' : '.eddddeedddde.',
            'ELLLLLeELLLLLe',
            'eGGlGGeeGlGGGe',
            'eggGggeegggGge',
            'edddddeeddddde',
          ],
          pal,
        );
        if (used) art(c, 16, 7, ['BbBBbBbB', 'eEeeEeee'], pal); // one roll laid out flat
      },
      us: [25, 10],
      s(c, used) {
        art(
          c,
          1,
          1,
          [
            used ? '.LL......' : '.LL..LL..',
            used ? 'GeeG.....' : 'GeeG.GeeG',
            used ? 'GeGg.....' : 'GeGg.GeGg',
            used ? '.gdd.....' : '.gdd..gdd',
            '.LL..LL..',
            'GeeG.GeeG',
            'GeGg.GeGg',
            '.gdd..gdd',
          ],
          pal,
        );
        if (used) art(c, 11, 7, ['BbBBbBbBBbB', 'eEeeEeeEeee'], pal);
      },
      sw: 11,
      sus: [23, 10],
    });
  }
  {
    const RB = hex('#2e2c36'),
      SH = hex('#4e4c58'),
      GV = hex('#1b1920'),
      LB = hex('#cfc8b0');
    /** One tyre lying flat, seen from the side: a band of tread between two rounded shoulders. */
    const tyre = (c, x, y, shift, mark) => {
      c.row(y, x + 1, x + 8, RB);
      c.row(y, x + 2, x + 5, SH);
      c.row(y + 1, x, x + 9, RB);
      for (let i = 0; i < 10; i++) if ((i + shift) % 3 === 1) c.set(x + i, y + 1, GV);
      c.set(x, y + 1, SH);
      c.row(y + 2, x + 1, x + 8, D(RB));
      if (mark === 1) c.row(y + 1, x + 3, x + 4, LB); // a blank sticker
      if (mark === 2) c.row(y + 1, x + 5, x + 7, hex('#a88c4a')); // the chalk stripe of a new tyre
      if (mark === 3) c.row(y + 1, x + 2, x + 3, hex('#8a3a34'));
    };
    add('tyres-stacked-new', {
      h: 17,
      f(c, used) {
        [1, 0, 2, 0, 3].forEach((mk, i) => {
          if (i || !used) tyre(c, 1, 1 + i * 3, i, mk);
        });
        if (used) tyre(c, 12, 13, 2, 1);
      },
      us: [23, 17],
    });
  }

  /* ---------- the tannery and the wash-house ---------- */
  {
    const HB = hex('#6a4630'),
      pal = { b: HB, B: hex('#8c6444'), d: D(HB), w: hex('#cdc6b2'), s: hex('#d4d0c2'), S: hex('#e2ded2'), f: hex('#b8997e'), t: hex('#4a3020') };
    const HIDE = ['.bb.......bB..', '.bBsSssSssbb..', 'wBsSsfsSsSsbbt', '.bbsSssfsSbB..', '.bb.......bb..'],
      HIDE_END = ['.b......b.', 'bBsSssSsbb', '.bsSfsSsb.', 'bBssSsssbb', '.b..tt..b.'];
    add('salted-hides-stack', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.sSssSsssSs.', 'bBbbwwbbBbbb', 'fssSsfssSssf', 'wwbbBbbwwwbb', 'sfsSssfsSsss', 'bbBbbwwbbbbd'], pal);
        art(c, 1, 3, ['.SssfsSssfs.', 'wwbbBbbwwwbb', 'sfsSssfsSsss', 'bbBbbwwbbbbd'], pal);
        art(c, 14, 2, HIDE, pal);
      },
      us: [29, 8],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.sSssSs.', 'bBbbwwbb', 'bfsSssSs', 'wwbBbbbb', 'wsSsfsSs', 'bbBbbbbd'], pal);
        art(c, 1, 3, ['.SsfsSs.', 'wwbBbbbb', 'wsSsfsSs', 'bbBbbbbd'], pal);
        art(c, 10, 2, HIDE_END, pal);
      },
      sw: 10,
      sus: [21, 8],
    });
  }
  {
    const SO = hex('#d2c692'),
      WDB = hex('#8c6240'),
      pal = { S: SO, s: mix(SO, 0.86), d: mix(SO, 0.7), c: hex('#e2dab2'), B: WDB, b: D(WDB), W: L(WDB) };
    const A = '.SSS.SSS.',
      E = '.s.d.s.d.',
      BOARD = 'WBBBBBBBBb';
    /** The tower row by row; lean: how far the top row has slid to the right. */
    const tower = (c, rows, lean) => {
      rows.forEach((r, j) => art(c, 1 + Math.round(((rows.length - 1 - j) / (rows.length - 1)) * lean), 1 + j, [r], pal));
      art(c, 1, 1 + rows.length, [BOARD], pal);
    };
    add('soap-bars-drying', {
      h: 10,
      f(c, used) {
        if (!used) return tower(c, [A, E, A, E, A, E, A], 0);
        tower(c, ['.SSS.....', E, A, E, A, E, A], 2);
        art(c, 12, 7, ['Sc.....', '....cSs'], pal); // the bar that was pulled out, cut in two
      },
      us: [20, 10],
      s(c, used) {
        if (!used) return tower(c, [E, A, E, A, E, A, E], 0);
        tower(c, ['.s.d.....', A, E, A, E, A, E], 2);
        art(c, 12, 7, ['Sc....', '...cSs'], pal);
      },
      sus: [19, 10],
    });
  }
};
