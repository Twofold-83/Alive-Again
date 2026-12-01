/* Ordinary: objects, part b — paper: letters, cards, books and booklets; then bags, pails and bundles.
 * Pixel art in text, as part a: a picture is a few rows of letters and its canvas is as big as the rows need.
 * Print is rows of grey specks, never letters. */
module.exports = (kit, add, H) => {
  const { C, hex } = kit;
  const { art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (steam, smoke, sparks: things
   * that must stay soft) with y, x the canvas position of the art's first letter. Left-out s: the thing is round.
   */
  const thing = (slug, pal, v) => {
    const norm = (p) => (Array.isArray(p) ? { a: p } : p);
    const pics = { f: norm(v.f), u: norm(v.u), s: v.s && norm(v.s), su: v.su && norm(v.su) };
    for (const [k, p] of Object.entries(pics)) {
      if (!p) continue;
      if (p.a.some((r) => r.length !== p.a[0].length)) throw new Error(`${slug}.${k}: rows of different lengths`);
      p.w = p.a[0].length + 2;
      p.h = p.a.length + 2 + (p.top || 0);
    }
    if (!!pics.s !== !!pics.su) throw new Error(`${slug}: s and su go together`);
    const draw = (p, c) => {
      const y = 1 + (p.top || 0);
      art(c, 1, y, p.a, p.pal || pal);
      if (!p.post) return;
      c.shade();
      c.outline();
      p.post(c, y, 1);
      return false;
    };
    const { f, u, s, su } = pics;
    add(slug, {
      w: f.w,
      h: f.h,
      f: (c, used) => draw(used ? u : f, c),
      us: [u.w, u.h],
      ...(s ? { s: (c, used) => draw(used ? su : s, c), sw: s.w, sh: s.h, sus: [su.w, su.h] } : {}),
    });
  };
  const PAPER = C.paper,
    INK = hex('#6a665e'),
    DARK = hex('#2e2c34');

  /* ---------- letters and cards ---------- */
  {
    const pal = {
      p: PAPER,
      P: hex('#a39a82'),
      d: hex('#a39a82'),
      g: hex('#aba591'),
      G: hex('#8f8a7c'),
      k: DARK,
      i: hex('#77747a'),
      r: hex('#8f3a30'),
      b: hex('#4a5f86'),
      w: C.white,
      R: hex('#8a2a26'),
    };
    thing('poison-pen-letter', pal, {
      f: ['pppp', 'pgGp', 'dddd', 'pGgp', 'pgpG', 'pppP'],
      s: ['p.', 'p.', 'p.', 'p.', 'pP', 'pP'],
      u: ['pppppp', 'pkirkp', 'ppppwp', 'prkpip', 'pppkpp', 'pikbrp', 'pppppp', 'ppRRpp', 'pppppP'],
      su: ['.pppp.', 'pkirkp', 'prkpip', 'pikRrp'],
    });
  }
  {
    const pal = { b: hex('#24222a'), c: hex('#c9c0a6'), u: hex('#77747a'), g: hex('#a39a82'), v: hex('#6a4a8a'), s: hex('#4a5e36') };
    thing('mourning-card-black-edged', pal, {
      f: ['bbbbbb', 'bcuccb', 'bcggcb', 'bbbbbb'],
      s: ['bccccb'],
      u: ['bbbbbb.', 'bcuccbv', 'bcggcbs', 'bcccbbs', 'bbbbbb.'],
      su: ['..b..', '.bvb.', '.bsb.', 'b...b'],
    });
  }

  /* ---------- books ---------- */
  {
    const pal = {
      g: hex('#4d6a48'),
      G: hex('#5f7a58'),
      s: hex('#3a4f38'),
      r: hex('#8a3a34'),
      R: hex('#a8605a'),
      l: PAPER,
      b: hex('#8a7a44'),
      p: PAPER,
      i: hex('#6a6a78'),
      t: hex('#b08a80'),
      k: hex('#3a3640'),
      S: hex('#8f866a'),
    };
    thing('ledger-cloth-bound', pal, {
      f: ['sgggR', 'sgGgg', 'sgllg', 'sgllg', 'sgggg', 'sggGg', 'sgggr'],
      s: ['ggg', 'bbb', 'ggg', 'glg', 'ggg', 'bbb', 'ggg'],
      u: ['gpptppSpptppg', 'giitipSiitipg', 'gpptppSpptppg', 'giitipSkkkkkg', 'gpptppSpptppg', 'giitipSiitipg'],
      su: ['.gpptpSptppg.', 'giitipSiitipg', 'giitipSkkkkkg'],
    });
  }
  {
    const pal = { k: hex('#2a2830'), K: hex('#3a3842'), r: hex('#7a3a34'), u: hex('#6a4a8a'), p: PAPER, i: INK, s: hex('#8f866a') };
    thing('hymn-book-black', pal, {
      f: ['kKr', 'Kkr', 'kKr', 'Kkr', 'kKr', '.u.'],
      s: ['kK', 'Kk', 'kK', 'Kk', 'kK', 'u.'],
      u: ['kppppspuppk', 'kiipisiuipk', 'kipiisipuik', 'kiipisiiupk', 'kppppspppuk', '.........u.'],
      su: ['pp.p.p.pp', '.ppppppp.', '.kkkkkkk.'],
    });
  }
  {
    const pal = {
      n: hex('#3a4266'),
      m: hex('#c9c08a'),
      c: PAPER,
      h: hex('#1e1b24'),
      r: hex('#8a4a3a'),
      R: hex('#a05a48'),
      w: hex('#cfc6aa'),
      W: hex('#b0a88e'),
      p: PAPER,
    };
    thing('paperback-dog-eared', pal, {
      f: ['mnc', 'nnn', 'nhn', 'hhh', 'rrr'],
      s: ['rR', 'wW', 'rR', 'rR', 'wW'],
      u: ['rwrrw', 'nnmnn', 'hhnnn'],
      su: ['..r..', '.npn.', 'np.pn'],
    });
  }
  {
    const pal = {
      b: hex('#3f5a80'),
      B: hex('#324a6a'),
      s: hex('#2f4563'),
      d: hex('#2f4563'),
      w: hex('#d6d2c4'),
      e: hex('#c2b89c'),
      u: hex('#b09a6a'),
      p: PAPER,
      i: INK,
      r: hex('#8f3a30'),
      g: hex('#8f866a'),
    };
    thing('library-book-date-card', pal, {
      f: ['sbbb', 'sbbb', 'sbbb', 'sbbb', 'wbbb', 'sbbd'],
      s: ['bB', 'bB', 'bB', 'bB', 'ww', 'bB'],
      u: ['beeeegppppb', 'bewwegppppb', 'beiiegpiipb', 'bewregppppb', 'beuuegpiipb', 'beuuegppppb'],
      su: ['..w......', 'ppw....pp', 'bppp.pppb', '.bbbbbbb.'],
    });
  }
  {
    const pal = { y: hex('#b5a47c'), g: hex('#77705a'), k: DARK, w: hex('#a09a84'), i: hex('#8a836a'), s: hex('#8a7c5a') };
    thing('penny-dreadful', pal, {
      f: ['gg.', 'yky', 'kkk', 'kwk', 'yyy'],
      s: ['y.', 'y.', 'y.', 'y.', '.y'],
      u: ['yyysyyy', 'iiisiii', 'yyyskkk', 'iiiskwk', 'iiisiii'],
      su: ['y.....y', '.yy.yy.', '...y...'],
    });
  }
  {
    const pal = {
      y: hex('#a8904e'),
      Y: hex('#8a763e'),
      c: PAPER,
      D: hex('#7a6a3a'),
      g: hex('#8d8a84'),
      e: hex('#9a9890'),
      E: hex('#7c7a74'),
      p: hex('#bdb9aa'),
      i: hex('#8a8880'),
      s: hex('#8a867a'),
      T: hex('#5a564e'),
      u: hex('#a39f92'),
    };
    thing('phone-book-thick', pal, {
      f: ['yyyyc', 'yyyyD', 'ggggg', 'ggggg', 'yyyyy', 'yyyyY', 'eEeEe'],
      s: ['yyyyy', 'eeeee', 'EEEEE', 'eeeee', 'yyyyY'],
      u: ['pppppsppppp', 'ipipisipipi', 'ipipisipipi', 'ipipisipiTu', 'ipipisipTuu', 'ipipisiTuuu', 'pppppspTuuu', 'eEeEeseEeEe'],
      su: ['....p....', 'ppp.p.ppp', 'eepppppee', '.eeeeeee.'],
    });
  }
  {
    const pal = {
      b: hex('#b09a6a'),
      B: hex('#8f7c54'),
      c: hex('#8f7c54'),
      g: hex('#77705a'),
      p: hex('#c2b08a'),
      h: hex('#4a4038'),
      q: hex('#7a8a6a'),
      s: hex('#8f7c54'),
    };
    thing('ration-book-buff', pal, {
      f: ['bbb', 'bcb', 'bgg', 'bbB'],
      s: ['bbb'],
      u: ['pppppsppppp', 'phphpsphpqp', 'pppppsppppp', 'phpqpsphphp', 'pppppsppppp'],
      su: ['p.pp...p.pp', '.pppp.pppp.', '.....b.....'],
    });
  }
  {
    const pal = { w: hex('#8a6a44'), W: hex('#74583a'), d: hex('#5c452c'), t: hex('#3f2a20'), s: C.bone, x: hex('#2e2a26'), i: hex('#8a8270') };
    thing('wax-tablet-stylus', pal, {
      f: ['twwwws', 'wwwsww', 'twsWww', 'wsWWWd'],
      s: ['twwwww', 'tWWWWd'],
      u: ['wwwwww', 'wixixw', 'wixiiw', 'wwwwww', 'wtwwtw', 'wxxxsw', 'wxxsxw', 'wwswwd'],
      su: ['..ss.....', 'wwwwtWWWW'],
    });
  }

  /* ---------- slips, cards and leaflets ---------- */
  {
    const pal = { p: hex('#c4c2ba'), g: hex('#9a9890'), k: hex('#55525a') };
    thing('receipt-long-curled', pal, {
      f: ['.pp', 'ppp', 'pgg', 'ppp', 'pgp', 'ppp', 'pp.'],
      s: ['.p', 'p.', 'p.', 'p.', '.p', '.p', 'p.'],
      u: ['ppp', 'pgg', 'ppp', 'pgp', 'ppp', 'pgg', 'ppp', 'pgg', 'ppp', 'pgp', 'ppp', 'pkk', 'ppp'],
      su: 'ppppppppppppp'.split(''),
    });
  }
  {
    const pal = {
      i: hex('#d0c8b0'),
      g: hex('#a8883a'),
      D: hex('#b8a878'),
      c: hex('#8a7a5a'),
      t: hex('#8a4a5a'),
      n: hex('#6a5a3a'),
      k: hex('#77705a'),
      e: hex('#9a968a'),
      s: hex('#a39a82'),
    };
    thing('dance-card-tasselled', pal, {
      f: ['iig', 'iDg', 'iig', 'iig', 'c.c', 't.n'],
      s: ['i', 'i', 'i', 'i', 'c', 't'],
      u: ['ikesike', 'ikesike', 'ikesike', 'ikesiki', '...c...', '..t.n..'],
      su: ['i...i', '.i.i.', '..c..', '..t..'],
    });
  }
  {
    const pal = { w: hex('#d0ccbe'), k: hex('#34382e'), g: hex('#55604e'), G: hex('#6a7560'), d: hex('#3a4236'), P: C.ghost, p: hex('#8fa0a2') };
    thing('instant-photo-developing', pal, {
      f: ['wwwww', 'wkkkw', 'wkkkw', 'wkkkw', 'wwwww', 'wwwww'],
      s: 'wwwwww'.split(''),
      u: ['wwwww', 'wgGgw', 'wggPw', 'wdgpw', 'wwwww', 'wwwww'],
      su: ['.w', 'gw', 'gw', 'gw', 'w.', 'w.'],
    });
  }
  {
    const pal = {
      r: hex('#8a3a34'),
      R: hex('#a8605a'),
      u: hex('#a08a5a'),
      e: hex('#a39f92'),
      E: hex('#8a867a'),
      w: hex('#d0ccbe'),
      W: hex('#b0ac9e'),
      k: DARK,
    };
    thing('playing-cards-worn', pal, {
      f: ['rRr', 'RrR', 'uuu', 'rRr', 'RrR'],
      s: ['eE', 'eE', 'uu', 'eE', 'eE'],
      u: ['..RrwWwW..', 'RrrRkWwWwW', 'rRRrwWrWkW', 'RrrRwWwWwW', 'rR......wW'],
      su: ['..eEe..', 'eEeEeEe'],
    });
  }
  {
    const pal = {
      g: hex('#4d6a48'),
      k: hex('#24222a'),
      l: hex('#a9a79a'),
      c: hex('#c2b89c'),
      p: PAPER,
      f: hex('#a39a82'),
      i: hex('#8d8a84'),
      K: hex('#55525a'),
    };
    thing('railway-timetable-folded', pal, {
      f: ['ggg', 'gkl', 'gkk', 'ggg', 'ccc'],
      s: ['g.g', 'gpg', 'gpg', 'gpg', 'gpg'],
      u: ['pppfpKpfppp', 'ipifKiKfipi', 'ipifKiKfipi', 'ipifKiKfipi', 'pppfpKpfppp'],
      su: ['g...p...g', '.p.g.p.g.', '..p...g..'],
    });
  }
  {
    const pal = {
      c: hex('#c2b89c'),
      l: hex('#d0c8ae'),
      s: hex('#a39a82'),
      r: hex('#8f4a40'),
      d: hex('#a39a82'),
      h: C.rust,
      L: hex('#8f8a7c'),
      w: hex('#d6d2c4'),
      p: PAPER,
      P: hex('#a8956a'),
    };
    thing('recipe-box-index-cards', pal, {
      f: ['lcccc', 'ssssh', 'crccr', 'ccrcd'],
      s: ['lcc', 'ssh', 'crc', 'ccd'],
      u: ['LLLLL', 'LLLLL', 'wLwPL', 'pwPwp', 'crccr', 'ccrcd'],
      su: ['...L', '...L', 'wP.L', 'pwPh', 'crc.', 'ccd.'],
    });
  }
  {
    const pal = { c: hex('#cfc6aa'), k: INK, g: hex('#7a8068'), f: hex('#a8956a'), p: hex('#cfc6aa'), s: hex('#a39a82'), l: hex('#9a9684'), n: DARK };
    thing('sheet-music-folded', pal, {
      f: ['cccc.', 'ckkkc', 'ccgcc', 'cgcgc', 'ccgcc', 'cfccc', 'ccccc'],
      s: ['.c', 'c.', 'c.', 'c.', 'c.', 'c.', '.c'],
      u: ['pppppsppppp', 'lnlnlslnlnl', 'pnpppspppnp', 'lnlllslnlnl', 'pppnpspnppp', 'llnlnslnlln', 'pppppsppppp'],
      su: ['c.....c', '.cc.cc.', '...c...'],
    });
  }
  {
    const pal = {
      y: hex('#b8a04a'),
      b: hex('#4a6a9a'),
      f: C.flesh,
      r: hex('#a84a3a'),
      R: hex('#7a3228'),
      c: hex('#d0c8b0'),
      w: hex('#d0c8b0'),
      B: hex('#5a7aa0'),
      Y: hex('#c0a850'),
      g: hex('#6a8a60'),
      k: DARK,
      s: hex('#a39a82'),
    };
    thing('comic-book-curled', pal, {
      f: ['yyyy', 'bbfb', 'brrb', 'bRrb', 'bbrr', 'bbbc'],
      s: ['b.', 'c.', 'c.', 'c.', 'c.', '.b'],
      u: ['rwBBsBBwY', 'rwBksBBwY', 'wwwwswwww', 'YYwgsgwrr', 'YYwgsgwrk', 'YYwgsgwrr'],
      su: ['b.....b', '.ww.ww.', '...w...'],
    });
  }
  {
    const pal = {
      l: hex('#3d2a22'),
      L: hex('#54392c'),
      g: hex('#9a7a34'),
      b: hex('#b8963a'),
      R: hex('#5e4232'),
      p: PAPER,
      i: hex('#8a7458'),
      k: hex('#3a3028'),
      G: hex('#a8883a'),
      s: hex('#8f866a'),
    };
    const left = ['pppppp', 'ppiipp', 'ppippp', 'piiiip', 'pippip', 'iippkk', 'pppppp', 'GGGGGG'],
      right = ['pppppp', 'piiiip', 'pppppp', 'piiipp', 'piiiip', 'pppppp', 'piiipp', 'GGGGGG'];
    thing('family-bible-clasp', pal, {
      f: ['gllllg', 'lLLLLl', 'lLllLl', 'lLllbb', 'lLllLl', 'lLllLl', 'lLLLLl', 'gllllg'],
      s: ['llll', 'RRRR', 'llll', 'llll', 'RRRR', 'llll', 'RRRR', 'llll'],
      u: left.map((r, j) => 'l' + r + 's' + right[j] + 'l'),
      su: ['.pp...pp.', 'pppp.pppp', 'GGGGsGGGG', 'lllllllll'],
    });
  }
  {
    const pal = { r: hex('#7a2424'), R: hex('#a8443a'), w: hex('#7a5a36'), W: hex('#9a7648'), b: C.brass };
    thing('sealing-wax-stick-seal', pal, {
      f: ['Rrrrr.', '.....b', '.wWwwb'],
      s: ['W..', 'w..', 'b.r'],
      u: ['....W..', 'r...w..', '.r..w..', '..R.b..', '..rRrrr'],
      su: ['.W.', '.w.', '.w.', '.b.', 'rRr'],
    });
  }

  /* ---------- bags, pails and bundles ---------- */
  {
    const pal = {
      k: hex('#9a7a50'),
      L: hex('#b08e62'),
      D: hex('#7a5e3a'),
      g: hex('#86683f'),
      d: hex('#7a5e3a'),
      c: hex('#b08a58'),
      C: hex('#7a5232'),
    };
    const crumbs = (c, x, y) => (c.set(x, y, hex('#b89a68')), c.set(x + 2, y - 1, hex('#9a7a4a')));
    thing('paper-bag-rolled-top', pal, {
      f: ['LLLL', 'DDDD', 'kkkk', 'kggk', 'kgkk', 'kkkd'],
      s: ['LLL', 'DDD', 'kdk', 'kdk', 'kdk', 'kkd'],
      u: {
        a: ['k.kk.....', 'kkkk.....', 'kkkD.....', 'kgk......', 'kgkD.c...', 'kkD.cC...', 'kkkcCc...'],
        post: (c, y, x) => crumbs(c, x + 7, y + 6),
      },
      su: { a: ['k.k....', 'kkk....', 'kdk....', 'kdk....', 'kdk....', 'kdD.c..', 'kkdcC..'], post: (c, y, x) => crumbs(c, x + 5, y + 6) },
    });
  }
  {
    const pal = { s: hex('#b0a078'), n: hex('#3a3028'), o: hex('#b0682a'), O: hex('#c8843a'), h: hex('#8a6a44') };
    thing('string-bag-oranges', pal, {
      f: ['.hh.', '.ss.', 'snsn', 'nsns', 'sOos', 'oosO', 'Oson', '.oo.'],
      u: ['......hsnsn.', 'Oo.Oo.hnsOos', 'oo.oo..snoos'],
      su: ['.sn...', 'sOs.Oo', 'nos.oo'],
      s: ['.hh.', '.ss.', 'snsn', 'nsns', 'sOos', 'oosO', 'Oson', '.oo.'],
    });
  }
  {
    const pal = {
      t: hex('#8a8c90'),
      l: hex('#a2a4a6'),
      d: hex('#6e7074'),
      D: hex('#6a6c70'),
      L: hex('#a8aaac'),
      w: hex('#6a6c72'),
      k: hex('#4a4a50'),
      p: hex('#d0c8b0'),
      P: hex('#b0a890'),
      b: hex('#7a5a3a'),
    };
    thing('lunch-pail-tin', pal, {
      f: ['.www.', 'w...w', 'LLLLL', 'lkttd', 'ltDtd', 'lttkd'],
      s: ['.w.', '.w.', 'LLL', 'ltd', 'lkd', 'ltd'],
      u: ['.www.....', 'w...w....', '.pPb.....', 'lkttd....', 'ltDtd....', 'lttkd.LLL'],
      su: ['.w.', '.w.', 'pPb', 'ltd', 'lkd', 'ltd'],
    });
  }
  {
    const pal = {
      w: hex('#a39a86'),
      W: hex('#8a826e'),
      s: hex('#5a3a28'),
      d: hex('#6a6252'),
      p: hex('#8a6a44'),
      r: hex('#a84a44'),
      c: hex('#d6d2c4'),
      L: hex('#8a7a5e'),
      P: hex('#d6d2c4'),
      g: hex('#3a5a3e'),
      G: hex('#557a54'),
      q: hex('#cfc6aa'),
      Q: hex('#b0a88e'),
    };
    thing('picnic-hamper-wicker', pal, {
      f: ['wWwWwWwWwW.', 'WwsWwWwsWw.', 'ddsddpdsddr', 'wWsWwWwsWwc', 'WwsWwWwsWw.', 'wWsWwWwsWW.'],
      s: ['wWwWwW', 'ssssss', 'dddddd', 'wWwWwW', 'WwWwWw', 'wWwWwW'],
      u: ['LLLLLLLLLL', 'LPPLLLPPLL', 'LPsLLLPsLL', 'LgLLLLLLLL', 'LGLqQqLrcr', 'ddsddpdsdd', 'wWsWwWwsWw', 'WwsWwWwsWw', 'wWsWwWwsWW'],
      su: ['.......L', '.......L', '......L.', '......L.', '.rcqQgL.', 'crdddd..', 'rcWwWw..', 'wWwWwW..', 'WwWwWw..'],
    });
  }
  {
    const pal = {
      r: hex('#8a3a34'),
      R: hex('#a04a40'),
      w: hex('#d0c8b0'),
      d: hex('#6a2a28'),
      s: hex('#7a5a36'),
      S: hex('#5c452c'),
      t: hex('#8f9296'),
      T: hex('#55585e'),
      c: hex('#b08a58'),
      C: hex('#7a5232'),
      k: hex('#a39f92'),
    };
    thing('bindle-spotted', pal, {
      f: ['.......r..', '.......sr.', '......srr.', '.....srwrr', '....s.rrrw', '...s..wrrd', '..s....rd.', '.S........', 'S.........'],
      s: ['.rr...', 'rwrr..', 'rrrw..', 'wrrd..', '.rds..', '....s.', '....S.', '.....S'],
      u: ['SsssssssssSs', '.rwrrrrwrrr.', 'rrTtrccrkkwr', 'rwttrrCrkrrr', '.rrrwrrrrwr.'],
      su: ['....s..', '.rwrrs.', 'rtrckrS', 'rwrrkr.', '.rrwr..'],
    });
  }
};
