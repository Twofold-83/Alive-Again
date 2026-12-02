/* Ordinary: objects, part k — the last of the small things: what children drop (jacks, a dummy, chalk, a rattle)
 * and what is left about a modern flat (a clear umbrella, a pizza box, a single in its sleeve, a glow stick).
 * Pixel art in text, as part j: a picture is a few rows of letters and its canvas is as big as the rows need
 * (a pixel free all round, plus room above or beside for a ball in the air, rain, dust or a glow). */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (dust, drops, a blur, a glow:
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
  const BLUR = blend(C.ash, C.stoneDark, 0.3),
    DUST = hex('#cfcabb'),
    DROP = hex('#9fbccb');
  /** Single soft pixels (dust, drops, a blur): dots(c, col, [x, y], [x, y], …) — only where nothing is drawn. */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.get(x, y) || c.set(x, y, col));
  /** The same, but over what is drawn (a bead of rain on plastic). */
  const over = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));

  /* ---------- dropped by children ---------- */
  {
    const pal = { J: hex('#c0c2c6'), j: hex('#9a9da4'), R: hex('#b85446'), r: hex('#9a3a34'), d: hex('#74282a') };
    /* each jack a little cross with knobbed ends, far enough from the next to keep its own outline; the ball a
       full round thing, bigger than any of them */
    thing('jacks-and-ball', pal, {
      f: ['.J.....J.....RR.', 'JjJ...JjJ...RRRr', '.J..J..J....RRrd', '...JjJ...J...rd.', '....J...JjJ.....', '.........J......'],
      s: ['.J....J...RR.', 'JjJ..JjJ.RRRr', '.J.J..J..RRrd', '..JjJ..J..rd.', '...J..JjJ....', '.......J.....'],
      u: {
        a: [
          '.............RR.',
          '............RRRr',
          '............RRrd',
          '.............rd.',
          '................',
          '.J..............',
          'JjJ.............',
          '.J..J...........',
          '...JjJ..........',
          '....J...........',
        ],
        post: (c, y, x) => dots(c, BLUR, [x + 14, y + 5], [x + 13, y + 6], [x + 14, y + 7], [x + 14, y + 9]),
      },
      su: {
        a: [
          '..........RR.',
          '.........RRRr',
          '.........RRrd',
          '..........rd.',
          '.............',
          '.J...........',
          'JjJ..........',
          '.J.J.........',
          '..JjJ........',
          '...J.........',
        ],
        post: (c, y, x) => dots(c, BLUR, [x + 11, y + 5], [x + 10, y + 6], [x + 11, y + 7], [x + 11, y + 9]),
      },
    });
  }
  {
    const pal = {
      T: hex('#d0a868'),
      t: hex('#b8894e'),
      P: hex('#dcbcb8'),
      p: hex('#c9a0a0'),
      q: hex('#a88084'),
      o: hex('#e0d4cc'),
      b: hex('#8a9cae'),
      B: hex('#6c7e92'),
    };
    /* seen as a dummy is known: the teat, the wide shield, the ring below it; the ribbon tied to the ring */
    thing('dummy-on-ribbon', pal, {
      f: ['..TT.......', '..Tt.......', 'PPPPPp.....', 'pPPPpq.....', '..oo.......', '.o..o.b....', '..oo.b.bB.b'],
      s: ['.TT...', '.Tt...', '.Pp...', '.Pq...', '..o...', '..o.b.', '..obBb'],
      u: {
        a: ['...b...', '...B...', '..b....', '..oo...', '.o..o..', '..oo...', 'PPPPPp.', 'pPPPpq.', '..Tt...', '..TT...'],
        post: (c, y, x) => dots(c, BLUR, [x - 1, y + 7], [x - 1, y + 8], [x, y + 9], [x + 6, y + 8], [x + 5, y + 9]),
      },
      su: {
        a: ['..b..', '..B..', '.b...', '.o...', '.o...', '.o...', '.Pp..', '.Pq..', '.Tt..', '.TT..'],
        post: (c, y, x) => dots(c, BLUR, [x - 1, y + 7], [x - 1, y + 8], [x + 3, y + 8], [x + 3, y + 9]),
      },
    });
  }
  {
    const pal = {
      H: hex('#8798a4'),
      B: hex('#6e7f8c'),
      b: hex('#55636e'),
      d: hex('#444f58'),
      L: hex('#c8bea3'),
      W: hex('#e0dccd'),
      w: hex('#bcb8ac'),
      n: hex('#2a2a32'),
    };
    thing('chalk-box-school', pal, {
      f: { a: ['HHHHHHb.', 'BLLLLwb.', 'BBwBBBd.'], post: (c, y, x) => dots(c, DUST, [x + 8, y + 2]) },
      s: ['HHb', 'BLb', 'Bwd'],
      u: {
        a: ['.W.wW..........', 'HnHHnHb........', 'BLLLLwb...HHHHH', 'BwwBBBdWw.bBBBd'],
        post: (c, y, x) => dots(c, DUST, [x + 9, y + 3], [x + 7, y + 2], [x - 1, y + 3], [x + 15, y + 3]),
      },
      su: { a: ['Ww.', 'HHb', 'BLb', 'Bwd'], post: (c, y, x) => dots(c, DUST, [x + 3, y + 3], [x - 1, y + 3]) },
    });
  }
  {
    const pal = {
      R: hex('#a4564a'),
      r: hex('#7e3a32'),
      W: hex('#b8956a'),
      w: hex('#96744c'),
      e: hex('#d8bc8c'),
      E: hex('#b09a7c'),
      n: hex('#2a2228'),
      m: hex('#544448'),
    };
    thing('rattle-wooden-bobbin', pal, {
      f: ['RRRRr', '.WeW.', '.WnW.', '.WeW.', 'RRRRr', '..W..', '..W..', '..w..'],
      u: {
        a: ['..RRRRr.', '...WEW..', '..WEW...', '..WEW...', '.RRRRr..', '..W.....', '.W......', '.w......'],
        top: 1,
        post: (c, y, x) => dots(c, BLUR, [x, y + 1], [x + 1, y], [x + 2, y - 1], [x + 7, y + 3], [x + 6, y + 5], [x + 5, y + 6]),
      },
    });
  }

  /* ---------- left about a modern flat ---------- */
  {
    const pal = {
      C: hex('#bccccc'),
      c: hex('#9fb2b6'),
      d: hex('#869a9f'),
      W: hex('#dedcd2'),
      G: hex('#7c7d82'),
      g: hex('#9a9ba0'),
      t: hex('#c8c8c4'),
      s: hex('#7a8a92'),
      S: hex('#b0b4b8'),
      k: hex('#56666c'),
    };
    thing('umbrella-clear-dome', pal, {
      f: ['.gG..', 'g..G.', 'g..G.', '...G.', '..CWc', '..CWc', '..CWc', '..CkW', '..CWc', '..cWd', '...c.', '...c.', '...t.'],
      s: ['.gG..', 'g..G.', 'g..G.', '...G.', '..CWc', '..CWc', '..sss', '..sSs', '..CWk', '..cWd', '...c.', '...c.', '...t.'],
      u: {
        a: [
          '.....t.....',
          '...CCCCc...',
          '..CWcgcWc..',
          '.CWccgccWc.',
          '.CWccgccWc.',
          'CWcccgcccWc',
          'CWcccgcckWc',
          'CWcccgccckd',
          'CWcccgcccWd',
          'CWcccgcccWd',
          'W....G....W',
          '.....G.....',
          '.....G.....',
          '...g.G.....',
          '....g......',
        ],
        top: 2,
        post: (c, y, x) => {
          over(c, DROP, [x + 3, y + 2], [x + 7, y + 3], [x + 2, y + 6], [x + 4, y + 8], [x + 8, y + 5], [x + 6, y + 1]);
          dots(c, DROP, [x + 2, y - 2], [x + 8, y - 3], [x + 11, y], [x - 1, y + 2], [x + 1, y + 12], [x + 9, y + 12], [x + 11, y + 13]);
        },
      },
      su: {
        a: [
          '....t....',
          '..CCCCc..',
          '.CWcgcWc.',
          '.CWcgcWc.',
          'CWccgccWc',
          'CWccgccWc',
          'CWccgckWc',
          'CWccgcckd',
          'CWccgccWd',
          'CWccgccWd',
          'W...G...W',
          '....G....',
          '....G....',
          '....G....',
          '....g....',
        ],
        top: 2,
        post: (c, y, x) => {
          over(c, DROP, [x + 2, y + 3], [x + 6, y + 2], [x + 3, y + 7], [x + 7, y + 5]);
          dots(c, DROP, [x + 1, y - 2], [x + 7, y - 3], [x - 1, y + 3], [x + 9, y + 12], [x, y + 12]);
        },
      },
    });
  }
  {
    const pal = {
      C: hex('#a69c8a'),
      c: hex('#8f8676'),
      d: hex('#716a5c'),
      L: hex('#b6ac98'),
      g: hex('#8a7a56'),
      r: hex('#9a4238'),
      n: hex('#3a3430'),
      y: hex('#c9a04a'),
      Y: hex('#dcc070'),
      k: hex('#a87840'),
      K: hex('#c49858'),
    };
    thing('pizza-box-greasy', pal, {
      f: ['CCCCrrrCCCC', 'cgccccccgcd'],
      s: ['CCCCCCCcccc', 'ccgccccdddg'],
      u: ['.CCCCCCCCC......', 'CLLLLLLgLLc.....', 'CLgLLLLLLLc.....', 'CLLLLLLLLLc.....', 'CLLLLgLLLLc.....', 'CnnnyYrnnnc.....', 'cgccccccgcd.Kk.k'],
      su: ['......CCCCCC', '.....CLLLLLc', '....CLLgLLc.', '...CLgLLLc..', '..CLLLLLc...', 'CCnyYnnCccc.', 'ccgccccdddg.'],
    });
  }
  {
    const pal = {
      O: hex('#b07a48'),
      o: hex('#8e5e36'),
      p: hex('#c89a68'),
      k: hex('#26242c'),
      K: hex('#444250'),
      L: hex('#c8bea3'),
      l: hex('#9a4238'),
    };
    thing('record-sleeve-single', pal, {
      f: ['OOOOOo', 'OpkkOo', 'OkLlko', 'OklLKo', 'OOkKpo', 'oooooo'],
      s: ['O', 'O', 'O', 'O', 'O', 'o'],
      u: ['OOOOOokK.', 'OpkkOokkK', 'OkKkkoLkk', 'OkkKkolkk', 'OOkkpokkk', 'ooooooK..'],
      su: ['.O', 'KO', 'kO', 'kO', 'kO', '.o'],
    });
  }
  {
    const pal = {
      c: hex('#6a6660'),
      t: hex('#b0b0a8'),
      G: hex('#a4ae9c'),
      g: hex('#8a9484'),
      d: hex('#6e7868'),
      Y: hex('#e4f2b0'),
      y: hex('#b8e070'),
      e: hex('#8cc050'),
    };
    const HALO = hex('#7fae54'),
      DIM = hex('#4f6e3c');
    thing('glow-stick-snapped', pal, {
      f: ['.cc.', 'c..c', '.cc.', '.tt.', '.Gg.', '.Gg.', '.Gg.', '.Gg.', '.gd.'],
      u: {
        a: [
          '....cc....',
          '...c..c...',
          '....cc....',
          '....tt....',
          '....Yy....',
          '....Yy....',
          '....Yy....',
          '....Yy....',
          '....ye....',
          '..........',
          '..........',
        ],
        post: (c, y, x) => {
          H.glow(c, x + 1, y + 2, x + 8, y + 10, HALO);
          H.glow(c, x - 1, y + 9, x + 10, y + 11, DIM);
          dots(c, DIM, [x, y + 5], [x + 9, y + 6], [x, y + 8], [x + 9, y + 3]);
        },
      },
    });
  }
};
