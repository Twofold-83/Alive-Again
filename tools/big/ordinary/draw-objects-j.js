/* Ordinary: objects, part j — the mending basket and the smoker's corner, things to pray and play with, then the
 * toy box and what is left in the hall. Pixel art in text, as parts a to e: a picture is a few rows of letters
 * and its canvas is as big as the rows need (a pixel free all round, plus room above for smoke, drops or a blur). */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (smoke, threads, drops, a glow:
   * things that must stay soft) with y, x the canvas position of the art's first letter. Left-out s: the thing
   * is round.
   */
  const thing = (slug, pal, v) => {
    const norm = (p) => (Array.isArray(p) ? { a: p } : p);
    const pics = { f: norm(v.f), u: norm(v.u), s: v.s && norm(v.s), su: v.su && norm(v.su) };
    for (const [k, p] of Object.entries(pics)) {
      if (!p) continue;
      if (p.a.some((r) => r.length !== p.a[0].length)) throw new Error(`${slug}.${k}: rows of different lengths`);
      for (const r of p.a) for (const ch of r) if (ch !== '.' && !(p.pal || pal)[ch]) throw new Error(`${slug}.${k}: no colour for "${ch}"`);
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
  const STEAM = blend(C.ash, C.white, 0.5),
    SMOKE = C.ash,
    BLUR = blend(C.ash, C.stoneDark, 0.3),
    DROP = hex('#8fb0c0');
  /** A thread of smoke rising from x, y (drawn after the outline, so it stays a thread). */
  const steam = (c, x, y, n = 3, col = STEAM) => {
    for (let i = 0; i < n; i++) c.set(x + (i % 2), y - i, i === n - 1 ? blend(col, C.stoneDark, 0.4) : col);
  };
  /** Single soft pixels (a thread, drops, a blur, a sound): dots(c, col, [x, y], [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));

  /* ---------- the mending basket ---------- */
  {
    const g = hex('#7c7c84'),
      pal = { g, G: hex('#a8a8ae'), k: hex('#34323c'), n: hex('#a06a2c'), N: hex('#c48e46'), B: hex('#a2a2a8'), b: hex('#6e6e78') };
    const yarn = hex('#a6a6aa');
    thing('knitting-on-needles', pal, {
      // the work in plain rows, two amber needles crossed through its top, the ball apart with its strand
      f: {
        a: ['N......n........', '.N....n.........', '..N..n..........', '.GGNnGGG........', '.ggnNggg....BBb.', '.GGGGkGG...BBbBb', '.ggggggg...BbBbb', '.GGGGGGG....bbb.'],
        post: (c, y, x) => dots(c, yarn, [x + 8, y + 6], [x + 9, y + 7], [x + 10, y + 7], [x + 11, y + 7]),
      },
      s: {
        a: ['.N.n........', '..Nn........', '.GnNG.......', '.ggnN....BBb', '.GGkG...BBbB', '.gggg...BbBb', '.GGGG....bb.'],
        post: (c, y, x) => dots(c, yarn, [x + 5, y + 6], [x + 6, y + 6], [x + 7, y + 6], [x + 8, y + 6]),
      },
      u: {
        a: [
          'N........n............',
          '.N......n.............',
          '..N....n..............',
          '...N..n...............',
          '..GGNnGGG.............',
          '..ggnNggg.............',
          '..GGGGkGG..........BBb',
          '..ggggggg.........BBbB',
          '..GGGGGGG..........bb.',
        ],
        post: (c, y, x) =>
          dots(c, yarn, [x + 9, y + 8], [x + 10, y + 8], [x + 11, y + 7], [x + 12, y + 8], [x + 13, y + 8], [x + 14, y + 7], [x + 15, y + 8], [x + 16, y + 8], [x + 17, y + 8]),
      },
      su: {
        a: ['.N..n.........', '..Nn..........', '..nN..........', '.GnGNG........', '.gggg.........', '.GGkG......BBb', '.gggg.....BBbB', '.GGGG......bb.'],
        post: (c, y, x) => dots(c, yarn, [x + 5, y + 7], [x + 6, y + 7], [x + 7, y + 6], [x + 8, y + 7], [x + 9, y + 7]),
      },
    });
  }
  {
    const g = hex('#84848c'),
      pal = {
        g,
        G: hex('#a0a0a6'),
        d: hex('#66666e'),
        c: hex('#b0b0b4'),
        W: hex('#a87848'),
        w: hex('#86582e'),
        S: hex('#d0d4d8'),
        t: hex('#d0c098'),
        k: hex('#3a2a22'),
      };
    thing('darning-mushroom-sock', pal, {
      f: ['.GGg.', 'GGGSd', 'GkSgd', 'ggggd', '.cgc.', '..W..', '..W..', '..w..'],
      u: {
        a: ['.GGg....', 'GtWtd..S', 'GWtWd.S.', 'ggggd...', '.cgc....', '..W.....', '..W.....', '..w.....'],
        post: (c, y, x) => dots(c, pal.t, [x + 4, y + 2], [x + 5, y + 2]),
      },
    });
  }

  /* ---------- shoes, and the smoker's corner ---------- */
  {
    const pal = {
      T: hex('#666472'),
      t: hex('#44424e'),
      k: hex('#302e38'),
      Y: C.brass,
      W: hex('#a87848'),
      w: hex('#86582e'),
      d: hex('#6a4424'),
      b: hex('#3a3640'),
      B: hex('#5c5662'),
      L: hex('#a9adb4'),
      l: hex('#8a8e96'),
      P: hex('#221f28'),
      s: hex('#9a9cac'),
    };
    thing('shoe-polish-tin-brush', pal, {
      // a flat round tin with its brass twist, a wood-backed brush on its bristles; a gap between them
      f: ['.TTTT...WWWWw', 'TLTTtt..wwwwd', 'ttttkY..BbBbB', '.kkkk...bBbBb'],
      s: ['.TTT..Ww', 'TLTt..wd', 'tttY..Bb', '.kk...bB'],
      u: ['.LLLL........', 'LLLLl...WWWWw', 'tPsPPt..wwwwd', 'ttttkY..PsPPP', '.kkkk...PPsPP'],
      su: ['.LLL....', 'LLLl..Ww', 'tPsP..wd', 'tttY..Ps', '.kk...PP'],
    });
  }
  {
    const pal = {
      Y: hex('#b8963a'),
      y: hex('#9a7a34'),
      H: hex('#d8c070'),
      d: hex('#7a5e28'),
      k: hex('#2a2228'),
      s: hex('#34323c'),
      S: hex('#52505c'),
      h: hex('#4a3426'),
    };
    thing('shoe-horn-brass', pal, {
      f: ['.Y.', 'YkY', '.H.', '.H.', '.Y.', 'YYy', 'YHy', 'YYy', 'YYd', '.y.'],
      s: ['Y.', 'Y.', 'H.', 'H.', 'Y.', '.y', '.y', '.y', '.y', 'y.'],
      u: ['..Y..', '.YkY.', '..H..', '..H..', '..Y..', '.YYy.', '.YHy.', 'sSYSs', 'sSsss', 'sssss', '.hhh.'],
      su: [
        '.Y.......',
        '.Y.......',
        '.H.......',
        '.H.......',
        '.Y.......',
        '..y......',
        '..y......',
        'sSyss....',
        'sSssSss..',
        'ssssssSss',
        'hh.hhhhhh',
      ],
    });
  }
  {
    const pal = {
      G: hex('#b4c8c8'),
      g: hex('#8fa6ac'),
      c: hex('#d4e0dc'),
      d: hex('#6f8890'),
      a: hex('#8a8884'),
      A: hex('#a6a4a0'),
      w: hex('#d8d4c4'),
      o: hex('#b88a50'),
      r: hex('#a03a3c'),
      e: hex('#e07a2c'),
    };
    thing('ashtray-glass-full', pal, {
      f: ['..wo.o.', '.aAara.', 'GcgGgcg', '.gGcgd.'],
      u: { a: ['.ewo.o.', '.aAara.', 'GcgGgcg', '.gGcgd.'], top: 4, post: (c, y, x) => steam(c, x + 1, y - 2, 3, SMOKE) },
    });
  }
  {
    const r = hex('#8a3a34'),
      pal = {
        r,
        R: hex('#a44c42'),
        d: hex('#6a2a28'),
        w: hex('#cfcabb'),
        W: hex('#e0dccd'),
        c: hex('#d8d4c4'),
        f: hex('#a9adb4'),
        o: hex('#b88a50'),
      };
    thing('cigarette-packet-crushed', pal, {
      f: ['.Rr..', 'RRrd.', 'wWrrd', 'rdWwd', '.rrd.'],
      s: ['.R.', 'Rrd', 'wWd', 'rwd', '.rd'],
      u: ['...oc', '..c..', '.fcf.', 'Rfrrd', 'wWrrd', 'rdWwd', '.rrd.'],
      su: ['.oc', '.c.', 'fcf', 'Rrd', 'wWd', 'rwd', '.rd'],
    });
  }
  {
    const pal = {
      B: hex('#8a4a34'),
      b: hex('#6e3626'),
      d: hex('#4e2418'),
      c: hex('#2c2226'),
      s: hex('#4a4854'),
      S: hex('#666472'),
      e: hex('#e07a2c'),
      E: hex('#eeb04a'),
    };
    const curl = (c, x, y) => dots(c, hex('#8f9aa8'), [x, y], [x + 1, y - 1], [x + 1, y - 2], [x, y - 3], [x - 1, y - 3]);
    thing('pipe-briar-bent', pal, {
      f: ['cc......', 'BBb....S', 'Bbb..Ss.', '.bdSs...'],
      s: ['..S', 'ccc', 'BBb', 'Bbb', '.bd'],
      u: { a: ['eE......', 'BBb....S', 'Bbb..Ss.', '.bdSs...'], top: 5, post: (c, y, x) => curl(c, x + 1, y - 2) },
      su: { a: ['..S', 'eEe', 'BBb', 'Bbb', '.bd'], top: 5, post: (c, y, x) => curl(c, x, y - 1) },
    });
  }
  {
    const pal = {
      G: hex('#5c7a58'),
      g: hex('#4a6448'),
      d: hex('#364a36'),
      s: hex('#8a9a80'),
      p: hex('#d0c8b0'),
      L: hex('#a9adb4'),
      l: hex('#8a8e96'),
      t: hex('#6a4426'),
      T: hex('#8a5c34'),
      w: hex('#d8d4c4'),
    };
    thing('tobacco-tin-rolling', pal, {
      f: ['.GGGg.', 'GsGGgg', 'ddddpp', '.gggd.'],
      s: ['.GG.', 'GsGg', 'dddp', '.gg.'],
      u: ['..LLLl....', '.LLLLl....', '.tTtTt....', 'GtTtTg....', '.gggd.wtTw'],
      su: ['.LLl....', 'LLLl....', 'tTtT....', 'GtTg....', '.gg..wTw'],
    });
  }

  /* ---------- to pray with ---------- */
  {
    const pal = { b: hex('#4a2e1e'), B: hex('#8a6040'), k: hex('#2e1c14'), c: hex('#9a7a50'), C: hex('#b8986a') };
    const open = (c, y, x) => {
      for (let j = 1; j <= 3; j++) for (let i = 1; i <= 3; i++) c.clear(x + i, y + j);
    };
    thing('rosary-wooden', pal, {
      f: { a: ['.bBb.', 'B...B', 'b...b', 'B...B', '.bBb.', '..B..', '..c..', '.cCc.', '..c..', '..c..'], post: open },
      s: ['b', 'B', 'b', 'B', 'b', 'B', 'c', 'C', 'c', 'c'],
      u: ['...c....', '..cCc...', '.bBcbB..', 'BkbBkbBb'],
      su: ['..c...', '..C...', '.bcBb.', 'BkbBkB'],
    });
  }
  {
    const pal = {
      G: hex('#c9d6d4'),
      g: hex('#a7babc'),
      d: hex('#8aa0a6'),
      h: C.white,
      w: hex('#9cb8c4'),
      W: hex('#b4ccd4'),
      u: hex('#4a64a0'),
      U: hex('#6480b8'),
      p: hex('#c8a898'),
      k: hex('#5a6a70'),
    };
    thing('holy-water-bottle-madonna', pal, {
      f: ['.uUu.', '.GpG.', '..G..', '.GGg.', 'GGhgg', 'GGGgg', 'GwWwg', 'wWwwd'],
      s: ['.uU.', '.GGp', '..G.', '.GGg', '.GGh', 'GGGg', 'GwWg', 'wWwd'],
      u: {
        a: ['..k....', '.GpG...', '..G....', '.GGg...', 'GGhgg..', 'GGGgg..', 'GGGgg..', 'GwWwd.uU'.slice(0, 7)],
        top: 1,
        post: (c, y, x) => dots(c, DROP, [x + 4, y], [x + 5, y + 2]),
      },
      su: {
        a: ['..k...', '.GGp..', '..G...', '.GGg..', '.GGh..', 'GGGg..', 'GGGg..', 'GwWd.u'],
        top: 1,
        post: (c, y, x) => dots(c, DROP, [x + 4, y], [x + 5, y + 2]),
      },
    });
  }

  /* ---------- to play with ---------- */
  {
    const pal = { C: hex('#b4b8be'), c: hex('#8f9298'), y: hex('#9a7a34'), w: hex('#8a5e38'), k: hex('#2a2228'), d: hex('#6e7178') };
    thing('harmonica-tin', pal, {
      f: ['CCcCyCCc', 'wkwkwkwk', 'cyccCccd'],
      s: ['Cc', 'wk', 'cd'],
      u: {
        a: ['......CyCc', '..CCcCwkwk', '..wkwkcCcd', '..cycc....'],
        top: 2,
        post: (c, y, x) => dots(c, STEAM, [x, y + 1], [x - 1, y - 1], [x + 2, y - 1], [x + 1, y - 2]),
      },
      su: { a: ['...C', '..Cw', '..kc', '..c.'], top: 1, post: (c, y, x) => dots(c, STEAM, [x, y + 1], [x + 1, y - 1]) },
    });
  }
  {
    const pal = {
      L: hex('#7a5236'),
      l: hex('#62402a'),
      s: hex('#a88a64'),
      r: hex('#4e3222'),
      R: hex('#5e3e2a'),
      d: hex('#422a1c'),
      k: hex('#1e1618'),
      D: hex('#d8d0b4'),
      e: hex('#b4aa8c'),
      p: hex('#2a2228'),
    };
    thing('dice-cup-leather', pal, {
      f: ['.LL......', 'LLsl.....', 'LLll.....', 'LLsl.Dpee', 'rRRd.DDep'],
      u: ['.........De.', '.LLLR....ep.', 'LsLsRk......', 'LLLLRk.DD.De', '.lllr..Dp.pe'],
    });
  }
  {
    const pal = { r: hex('#84482a'), R: hex('#a06038'), k: hex('#1c1a22'), w: hex('#6a6a72'), W: hex('#8c8c94') };
    thing('fly-swatter-wire', pal, {
      f: ['rRrRr', 'R.r.R', 'rRkRr', 'R.r.R', 'rRrRr', '..w..', '..W..', '..w..', '..W..', '..w..', '..W..', '..w..'],
      s: ['r', 'R', 'r', 'R', 'r', 'w', 'W', 'w', 'W', 'w', 'W', 'w'],
      u: {
        a: ['w...........', '.Ww....rRrRr', '...wWw.R.r.R', '......wrRkRr', '.......R.r.R', '.......rRrRr'],
        top: 3,
        post: (c, y, x) =>
          dots(c, BLUR, [x + 6, y - 1], [x + 7, y - 2], [x + 8, y - 3], [x + 10, y - 3], [x + 11, y - 2], [x + 3, y - 1], [x + 4, y - 2]),
      },
      su: {
        a: ['w.....', '.W....', '..w...', '...r..', '....R.', '.....r'],
        top: 2,
        post: (c, y, x) => dots(c, BLUR, [x + 3, y - 1], [x + 4, y], [x + 5, y + 1], [x + 2, y - 2]),
      },
    });
  }
  {
    const pal = {
      C: hex('#6a3622'),
      c: hex('#542818'),
      d: hex('#3e1c12'),
      H: hex('#c8a888'),
      P: hex('#b09068'),
      p: hex('#927450'),
      k: hex('#1e1214'),
      n: hex('#b8ac8c'),
    };
    const LACE = hex('#b8ac8c');
    thing('conker-on-string', pal, {
      f: {
        a: ['..n.', '....', '....', '....', '.Pp.', 'CHcc', 'CCkd', '.cd.', '..n.'],
        post: (c, y, x) => dots(c, LACE, [x + 2, y + 1], [x + 2, y + 2], [x + 2, y + 3]),
      },
      u: {
        a: [
          'n.........',
          '..........',
          '..........',
          '..........',
          '....Pp....',
          '...CHcc...',
          '...CkKd...'.replace('K', 'k'),
          '....cd....',
          '.....n....',
        ],
        post: (c, y, x) => (
          dots(c, LACE, [x + 1, y + 1], [x + 2, y + 2], [x + 3, y + 3]),
          dots(c, pal.C, [x + 8, y + 4], [x + 9, y + 6]),
          dots(c, BLUR, [x, y + 5], [x + 1, y + 7], [x + 2, y + 8])
        ),
      },
    });
  }
  {
    const pal = { R: hex('#b4b8be'), T: hex('#9a9da4'), t: hex('#7c8088'), d: hex('#5e626a'), k: hex('#26242c'), K: hex('#3a3842') };
    const STR = hex('#b8ac8c');
    thing('tin-can-telephone', pal, {
      f: {
        a: ['RTdt......tTdR', 'RTTt......tTTR', 'Rttd......dttR'],
        post: (c, y, x) => dots(c, STR, [x + 4, y + 1], [x + 5, y + 2], [x + 6, y + 2], [x + 7, y + 2], [x + 8, y + 2], [x + 9, y + 1]),
      },
      s: { a: ['.RR....', 'RkkR...', 'RkKT...', '.Tt....'], post: (c, y, x) => dots(c, STR, [x + 4, y + 1], [x + 5, y + 1], [x + 6, y]) },
      u: {
        a: ['..RTdt..........tTdR', '..RTTt..........tTTR', '..Rttd..........dttR'],
        post: (c, y, x) => {
          for (let i = 6; i <= 15; i++) c.set(x + i, y + 1, STR);
          dots(c, STEAM, [x, y], [x - 1, y + 1], [x, y + 2]);
        },
      },
      su: {
        a: ['...RR.....', '..RkkR....', '..RkKT....', '...Tt.....'],
        top: 1,
        post: (c, y, x) => {
          for (let i = 6; i <= 10; i++) c.set(x + i, y + 1, STR);
          dots(c, STEAM, [x, y + 1], [x, y - 1], [x + 1, y - 1]);
        },
      },
    });
  }
  {
    const pal = {
      S: hex('#a8b8b8'),
      C: hex('#c8ccc0'),
      s: hex('#5c7684'),
      w: hex('#d8d4c4'),
      r: hex('#a85a4c'),
      g: hex('#6e7a58'),
      t: hex('#c8b888'),
      B: hex('#8a7a5e'),
      b: hex('#766850'),
      D: hex('#5e5240'),
      k: hex('#3a3028'),
    };
    thing('jigsaw-box-pieces', pal, {
      f: ['tSCSSSwSt', 'tSSSSSrSk', 'tssssgwgt', 'BbbbbbbbD'],
      s: ['tSSSt', 'tSCSt', 'tssst', 'BbbbD'],
      u: ['..sS.wg.........', '.SwgSrSs........', 'BbbbbbbbD.......', 'BbbbbbbbD.SSSkSs'],
      su: ['.sSw.', 'SwgrS', 'BbbbD', 'BbbbD'],
    });
  }
  {
    const pal = {
      m: hex('#7a5a6e'),
      M: hex('#5e7a78'),
      n: hex('#b8a888'),
      Y: hex('#b8963a'),
      y: hex('#9a7a34'),
      G: hex('#c4ccc8'),
      g: hex('#a4b0ae'),
      k: hex('#221c28'),
      r: hex('#b04a44'),
      b: hex('#4a6aa8'),
      e: hex('#5a9a5e'),
      w: hex('#d0c060'),
      K: hex('#3a2e3a'),
    };
    const lit = { ...pal, r: hex('#e06a5a'), b: hex('#6a94e0'), e: hex('#7ed07e'), w: hex('#f0e488'), y: C.white };
    const star = ['..KKK..', '.KbrbK.', 'KbewebK', 'KrwywrK', 'KbewebK', '.KbrbK.', '..KKK..'];
    const pad = (rows, n) => {
      const e = '.'.repeat(rows[0].length + 2 * n);
      return [...Array(n).fill(e), ...rows.map((r) => '.'.repeat(n) + r + '.'.repeat(n)), ...Array(n).fill(e)];
    };
    thing('kaleidoscope-tube', pal, {
      f: ['.YmMnmMnG', 'yYMnmMnmG', '.YnmMnmMg'],
      s: ['mYm', 'YkY', 'mYn'],
      u: star,
      su: { a: pad(star, 2), pal: lit, post: (c) => H.glow(c, 0, 0, c.w - 1, c.h - 1, hex('#b8c890')) },
    });
  }
  {
    const pal = {
      G: hex('#9a9aa2'),
      g: hex('#7c7c86'),
      d: hex('#62626c'),
      E: hex('#b89a9a'),
      e: hex('#9a7e80'),
      k: hex('#1c1a22'),
      p: hex('#c8ccd0'),
      t: hex('#6a6a72'),
      y: hex('#9a7a34'),
      Y: hex('#b8963a'),
    };
    thing('wind-up-mouse-tin', pal, {
      // a teardrop body to its pale nose, one round pink ear, the wire tail, the brass key standing on its back
      f: ['..YYY......', '...y..EE...', 't.GGGGeEG..', '.tGGGGGGkGp', '..ggggggdd.'],
      s: ['EE...EE.', 'eEGGGEe.', '.GkGkGyY', '.gGpGg..', '..ggg...'],
      u: {
        a: ['.....Y.......', '.....Y..EE...', 'tt..GGGGeEG..', '..ttGGGGGGkGp', '....ggggggdd.'],
        post: (c, y, x) => dots(c, BLUR, [x, y + 4], [x + 2, y + 4], [x + 1, y + 1]),
      },
      su: {
        a: ['.EE...EE..', '.eEGGGEe.Y', '..GkGkGyY.', '..gGpGg...', '...ggg....'],
        post: (c, y, x) => dots(c, BLUR, [x, y + 4], [x + 8, y + 4], [x, y + 2]),
      },
    });
  }
};
