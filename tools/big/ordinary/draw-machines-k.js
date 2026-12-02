/* Ordinary: machines, part k — the last machines of the farm and the workshop: an apple scratter, a honey
 * extractor, a milk cooler, a hand-crank shearing machine, a pole lathe, a treadle fretsaw, a winnowing machine
 * and a paraffin egg incubator. Each picture is written as pixel art in text — bodies, wheels and frames a letter
 * at a time — on a canvas as big as its rows need; what must stay soft (a cord, falling pulp, chaff, a blur, a
 * glow) is put on after the outline. "Used" is the thing working. */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { art } = H;

  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline with y, x the canvas position of
   * the art's first letter. Left-out s: the thing is round.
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
  /** Single soft pixels where nothing is drawn yet: dots(c, col, [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.get(x, y) || c.set(x, y, col));
  /** The same over what is drawn (a cord across a frame, milk on tin). */
  const over = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));
  /** A soft upright thread from y0 to y1 at x (a cord, a trickle). */
  const thread = (c, col, x, y0, y1, on = false) => {
    for (let y = y0; y <= y1; y++) (on ? over : dots)(c, col, [x, y]);
  };

  /* the materials every machine here shares: letter → colour */
  const BASE = {
    W: C.woodLight,
    w: C.wood,
    d: C.woodDark,
    P: C.woodPale,
    p: hex('#c09a6c'),
    q: hex('#86683f'),
    I: C.iron,
    i: C.ironDark,
    l: hex('#686876'),
    S: C.steel,
    s: hex('#6a6d76'),
    H: hex('#a9adb4'),
    T: hex('#8f9296'),
    t: hex('#b0b3b6'),
    D: hex('#6e7176'),
    n: hex('#1e1b24'),
    B: C.brass,
    b: hex('#b8963a'),
    x: hex('#5a5a66'), // a wheel turning: its spokes gone to a blur
    y: hex('#7c7c86'),
  };
  const BLUR = blend(C.ash, C.stoneDark, 0.3),
    CORD = hex('#b8ac8c');

  /* ---------- the orchard and the hives ---------- */
  {
    const PULP = hex('#a8843e'),
      WASP = hex('#d0aa3a');
    const pal = {
      ...BASE,
      a: hex('#9a4a3a'),
      A: hex('#b4664a'),
      g: hex('#7c8a4a'),
      u: PULP,
      U: hex('#c4a25a'),
      V: hex('#9a7248'),
      v: hex('#7a5a36'),
      k: C.iron,
      K: hex('#c8a878'), // the crank's wooden grip
      R: hex('#a05a40'), // a flywheel in red lead paint
      r: hex('#84402f'),
      e: hex('#5e2c22'),
      x: hex('#7a4a3c'),
      y: hex('#96685a'),
    };
    const wasps = (c, ...pts) => pts.forEach(([x, y]) => (dots(c, WASP, [x, y]), dots(c, hex('#3a3024'), [x + 1, y])));
    thing('apple-scratter', pal, {
      f: [
        '..aAg.a......',
        '.aAgaAa......',
        'PPPPPPP......',
        'pWWWWWw......',
        '.WWuWw..RrR..',
        '.dWWWd.RnenrK',
        'PPPPPPPreSer.',
        'WItStSwrnenr.',
        'W.....w.rrr..',
        'W.....w......',
        'WVVVVVw......',
        'WvkkkVw......',
        'WVVVVvw......',
        'W.vvv.w......',
      ],
      s: [
        '.aAg.Aa..',
        'aAgaAagAa',
        'PPPPPPPPP',
        'pWWWWWWWw',
        '.dWRrRWd.',
        '..RnenR..',
        'WRnnennrw',
        'WreeSeKrw',
        'Wrnnennrw',
        'W.rnenr.w',
        'W..rrr..w',
        'W.VVVVV.w',
        'W.vkkkV.w',
        'W..vvv..w',
      ],
      u: {
        a: [
          '.............',
          '...a..A......',
          'PPPPPPP......',
          'pWaAgaw......',
          '.WWuWw..RrRK.',
          '.dWuWd.Rxyxr.',
          'PPPPPPPrySyr.',
          'WIStStwrxyxr.',
          'W.uU..w.rrr..',
          'W..uU.w......',
          'W..Uu.w......',
          'WuUuUuw......',
          'WvkkkVw......',
          'WVVVVvw......',
        ],
        top: 3,
        post: (c, y, x) => {
          wasps(c, [x + 1, y - 2], [x + 5, y - 3], [x + 8, y]);
          dots(c, BLUR, [x + 13, y + 3], [x + 14, y + 5], [x + 13, y + 7]);
        },
      },
      su: {
        a: [
          '.........',
          '...a..A..',
          'PPPPPPPPP',
          'pWaAgAaWw',
          '.dWRrRWd.',
          '..RxyxR..',
          'WRxyxyxrw',
          'WryxSxyrw',
          'Wrxyxyxrw',
          'W.rxyxr.w',
          'W..rrr..w',
          'W.uUuUu.w',
          'W.vkkkV.w',
          'W..vvv..w',
        ],
        top: 3,
        post: (c, y, x) => {
          wasps(c, [x, y - 2], [x + 5, y - 3], [x + 7, y - 1]);
          dots(c, BLUR, [x - 1, y + 5], [x + 9, y + 9]);
        },
      },
    });
  }
  {
    const AMB = hex('#b8782a'),
      HON = hex('#d8a040');
    const pal = { ...BASE, a: AMB, A: HON, g: hex('#7a6a3a'), G: C.brass, h: hex('#a8855c'), j: hex('#9fb2b6') };
    thing('honey-extractor', pal, {
      f: [
        '....G..h.',
        '...GgGSS.',
        '.IIIGIII.',
        'tttttttTD',
        'TtTaTTTDD',
        'TtTaTTTDD',
        'TtTTTTaDD',
        'TDDDDDDDD',
        'TtTTTTTDD',
        'TtTTTTTDD',
        'TtTTBTTDD',
        'TDDDbDDDD',
        '.I..a..I.',
        '.I.....I.',
        '.I.....I.',
      ],
      s: [
        '.....G....',
        '....GgGh..',
        '...IIGIII.',
        '..tttttttT',
        '..TtTTaTDD',
        '..TtTTaTDD',
        '..TtaTTTDD',
        '..TDDDDDDD',
        '..TtTTTTDD',
        '..TtTTTTDD',
        '.bBtTTTTDD',
        '.bTDDDDDDD',
        '.a.I....I.',
        '...I....I.',
        '...I....I.',
      ],
      u: {
        a: [
          '.h..G....',
          '.SSGgG...',
          '.IIIGIII.',
          'tttttttTD',
          'TtTaTTTDD',
          'TtTaTTTDD',
          'TtTTTTaDD',
          'TDDDDDDDD',
          'TtTTTTTDD',
          'TtTTTTTDD',
          'TtTTBTTDD',
          'TDDDbDDDD',
          '.I.jAj.I.',
          '.I.AaA.I.',
          '.I.aAa.I.',
        ],
        top: 2,
        post: (c, y, x) => {
          dots(c, BLUR, [x + 6, y - 1], [x + 7, y], [x + 3, y - 2], [x - 1, y + 5], [x + 9, y + 8], [x - 1, y + 9], [x + 9, y + 4]);
        },
      },
      su: {
        a: [
          '.....G.h..',
          '....GgGS..',
          '...IIGIII.',
          '..tttttttT',
          '..TtTTaTDD',
          '..TtTTaTDD',
          '..TtaTTTDD',
          '..TDDDDDDD',
          '..TtTTTTDD',
          '..TtTTTTDD',
          '.bBtTTTTDD',
          '.ATDDDDDDD',
          'jAjI....I.',
          'AaAI....I.',
          'aAaI....I.',
        ],
        top: 2,
        post: (c, y, x) => dots(c, BLUR, [x + 3, y - 1], [x + 9, y - 1], [x + 10, y + 5], [x + 10, y + 9]),
      },
    });
  }

  /* ---------- the dairy and the shearing shed ---------- */
  {
    const MILK = hex('#dcd8c8'),
      MILKD = hex('#bcb8aa');
    const pal = { ...BASE, c: hex('#a8603a'), C: hex('#7d8086'), e: hex('#5e6168'), h: hex('#a2a5ac'), k: hex('#4a4a55'), M: MILK, m: MILKD };
    thing('milk-cooler-ribbed', pal, {
      f: [
        'ttttttttt',
        'TTTTTTTTD',
        'cttttttD.',
        'cDDDDDDD.',
        '.ttttttD.',
        '.DDDDDDD.',
        '.ttttttDc',
        '.DDDDDDDc',
        'TTTTTTTTD',
        '....T....',
        '..hCCCe..',
        '...CCe...',
        '..CCCCe..',
        '.kChCCek.',
        '..ChCCe..',
        '..CCCee..',
      ],
      s: [
        'tttt.',
        'TTTD.',
        '.tDc.',
        '.DD..',
        '.tD..',
        '.DD..',
        '.tD..',
        '.DDc.',
        'TTTD.',
        '.T...',
        'hCCCe',
        '.CCe.',
        'CCCCe',
        'ChCCe',
        'ChCCe',
        'CCCee',
      ],
      u: {
        a: [
          'tMMMMMMMt....',
          'TTTTTTTTD....',
          'cMmMMmMD.....',
          'cMDMMDMD.....',
          '.MmMMmMD.....',
          '.MDMMDMD.....',
          '.MmMMmMDc....',
          '.MDMMDMDc....',
          'TTTTTTTTD....',
          '....M........',
          '....M........',
          '..CnMnC......',
          '..CCCCe......',
          '.kChCCek.....',
          '..ChCCe.hCCCe',
          '..CCCee..eee.',
        ],
        post: (c, y, x) => dots(c, MILK, [x + 3, y + 10], [x + 6, y + 10], [x + 5, y + 9]),
      },
      su: {
        a: [
          '..tMMt...',
          '..TTTD...',
          '..MmDc...',
          '..MDD....',
          '..MmD....',
          '..MDD....',
          '..MmD....',
          '..MDDc...',
          '..TTTD...',
          '...M.....',
          '...M.....',
          '..CMnCe..',
          '..CCCCe..',
          '..ChCCe..',
          '..ChCCehC',
          '..CCCee.e',
        ],
        post: (c, y, x) => dots(c, MILK, [x + 1, y + 10], [x + 5, y + 10]),
      },
    });
  }
  {
    const FLEECE = hex('#d2cab2'),
      FLD = hex('#aaa28c');
    const pal = { ...BASE, h: hex('#a8855c'), f: FLEECE, F: FLD, g: hex('#26222a'), c: hex('#52525e') };
    thing('sheep-shearing-crank', pal, {
      f: [
        '..lII......',
        '.lninI.....',
        'lnninnI....',
        'IiiSiiIIS..',
        'hnninnI..S.',
        '.IninI...S.',
        '..III....S.',
        '...l.....S.',
        '...l.....B.',
        '...I......S',
        '...l......S',
        '...l......S',
        '...g......B',
        '...l.....S.',
        '...l.....S.',
        '...l....B..',
        '...l....c..',
        '...l....H..',
        '..III......',
        '.I.I.I..f..',
        'I..I..I.Ff.',
      ],
      s: [
        '..l.....',
        '..l.....',
        '..I.....',
        '.hIIS...',
        '..l..S..',
        '..I..S..',
        '..I..S..',
        '..l..S..',
        '..l..B..',
        '..I...S.',
        '..l...S.',
        '..l...S.',
        '..g...B.',
        '..l..S..',
        '..l..S..',
        '..l..B..',
        '..l..c..',
        '..l..H..',
        '.III....',
        'I.I.I.f.',
        'I.I.I.Ff',
      ],
      u: {
        a: [
          '..lII..........',
          '.lxyxIh........',
          'lxyxyxI........',
          'IyxSxyIIS......',
          'IxyxyxI..S.....',
          '.IxyxI....S....',
          '..III......S...',
          '...l........B..',
          '...l.........S.',
          '...I.........S.',
          '...l.........S.',
          '...l........B..',
          '...g.......S...',
          '...l......S....',
          '...l.....B.....',
          '...l....c......',
          '...l...H.......',
          '...l...........',
          '..III...f...f..',
          '.I.I.I.fFf.fF..',
          'I..I..IFfFfFff.',
        ],
        post: (c, y, x) => {
          dots(c, FLEECE, [x + 6, y + 15], [x + 5, y + 13], [x + 9, y + 16], [x + 10, y + 14]);
          dots(c, FLD, [x + 6, y + 16], [x + 8, y + 13]);
          dots(c, BLUR, [x + 13, y + 5], [x + 14, y + 6], [x + 14, y + 12], [x + 13, y + 13], [x - 1, y + 1], [x + 7, y]);
        },
      },
      su: {
        a: [
          '..l........',
          '..y........',
          '..I........',
          'h.IIS......',
          '..y..S.....',
          '..I...S....',
          '..I....S...',
          '..l.....B..',
          '..l.....S..',
          '..I.....S..',
          '..l.....S..',
          '..l....B...',
          '..g...S....',
          '..l..S.....',
          '..l..B.....',
          '..l.c......',
          '..l.H......',
          '..l........',
          '.III..f..f.',
          'I.I.IfFf.F.',
          'I.I.IFfFfFf',
        ],
        post: (c, y, x) => {
          dots(c, FLEECE, [x + 6, y + 15], [x + 7, y + 13]);
          dots(c, BLUR, [x, y + 1], [x + 4, y + 1], [x + 9, y + 5], [x + 10, y + 7], [x + 9, y + 12]);
        },
      },
    });
  }

  /* ---------- the workshop ---------- */
  {
    const SHAV = hex('#c9cfa0'),
      SHAVD = hex('#9aa878');
    const pal = {
      ...BASE,
      o: hex('#8c8456'),
      O: hex('#a8a070'),
      E: hex('#c8b080'),
      e: hex('#a89060'),
      z: hex('#b8a888'),
      k: hex('#7a6a48'),
      v: SHAVD,
      V: SHAV,
    };
    thing('treadle-lathe-pole', pal, {
      f: {
        a: [
          '................O........',
          '..............Oo.........',
          '............Oo...........',
          '..........Oo.............',
          '........Oo...............',
          '......Oo.................',
          '....Oo.....WW.......WW...',
          '..Oo.......Ww.......Ww...',
          'OoW........WwEeEEeEeWw...',
          '..W........Ww.......Ww...',
          '..W....PPPPPPPPPPPPPPPPPP',
          '..W....qqqqqqqqqqqqqqqqqd',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww......kk...Ww..',
          '..W.....Ww....kk.....Ww..',
          '..W.....Ww..kk.......Ww..',
          '..w.....Wwkk...vVv.V.Ww..',
        ],
        post: (c, y, x) => {
          thread(c, CORD, x + 16, y + 1, y + 7);
          thread(c, CORD, x + 16, y + 9, y + 14, true);
        },
      },
      s: {
        a: [
          '....O.....',
          '....O.....',
          '....Oo....',
          '.....o....',
          '.....o....',
          '..........',
          '...WWWw...',
          '...WWWw...',
          '...WEeW...',
          '...WWWw...',
          '.PPPPPPPP.',
          '.qqqqqqqd.',
          '..W....w..',
          '..W....w..',
          '..W....w..',
          '..W.kk.w..',
          '..W.kk.w..',
          '.W..kk..w.',
          '.W.vkkV.w.',
        ],
        post: (c, y, x) => {
          thread(c, CORD, x + 4, y + 3, y + 5);
          thread(c, CORD, x + 4, y + 9, y + 14, true);
        },
      },
      u: {
        a: [
          '.........................',
          '.........................',
          '............OOo..........',
          '..........Oo...Oo........',
          '........Oo.......o.......',
          '......Oo.................',
          '....Oo.....WW.......WW...',
          '..Oo.......Ww.......Ww...',
          'OoW........WwzEzzEzzWw...',
          '..W........Ww.......Ww...',
          '..W....PPPPPPPPPPPPPPPPPP',
          '..W....qqqqqqqqqqqqqqqqqd',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..W.....Ww...........Ww..',
          '..w.....WwkkkkkkkkVvVVWw.',
        ],
        post: (c, y, x) => {
          thread(c, CORD, x + 17, y + 5, y + 7);
          thread(c, CORD, x + 17, y + 9, y + 17, true);
          dots(c, SHAV, [x + 14, y + 6], [x + 13, y + 4], [x + 19, y + 5], [x + 15, y + 9], [x + 12, y + 7], [x + 19, y + 7]);
          dots(c, SHAVD, [x + 15, y + 5], [x + 18, y + 3], [x + 13, y + 9], [x + 19, y + 9]);
          dots(c, BLUR, [x + 14, y + 1], [x + 16, y + 1], [x + 18, y + 2]);
        },
      },
      su: {
        a: [
          '..........',
          '..........',
          '....O.....',
          '....Oo....',
          '.....o....',
          '..........',
          '...WWWw...',
          '...WWWw...',
          '...WzEW...',
          '...WWWw...',
          '.PPPPPPPP.',
          '.qqqqqqqd.',
          '..W....w..',
          '..W....w..',
          '..W....w..',
          '..W....w..',
          '..W....w..',
          '.W..kk..w.',
          '.WvVkkVvw.',
        ],
        post: (c, y, x) => {
          thread(c, CORD, x + 4, y + 5, y + 5);
          thread(c, CORD, x + 4, y + 9, y + 16, true);
          dots(c, SHAV, [x + 2, y + 6], [x + 7, y + 5], [x + 1, y + 8], [x + 8, y + 8], [x + 6, y + 3]);
          dots(c, SHAVD, [x + 2, y + 4], [x + 8, y + 6]);
        },
      },
    });
  }
  {
    const GILT = hex('#a88c42'),
      FRET = hex('#c8a878');
    const pal = { ...BASE, I: hex('#474550'), l: hex('#6a6876'), G: GILT, r: C.steel, k: hex('#5c5a66'), f: FRET, F: hex('#a08454') };
    /* an open stand: two legs, one gilt cross-bar and the treadle, with the floor showing between them; the
       flywheel a spoked ring beside the right leg */
    thing('treadle-fretsaw', pal, {
      f: [
        '....GI.........',
        '....II.........',
        '....H..........',
        '....H..........',
        '....H..........',
        'PPPPHPPPP......',
        '.qqqqqqq.......',
        '.l.....I.......',
        '.l.....I..lll..',
        '.l.....I.l.k.I.',
        '.lGIIIGIl..k..I',
        '.l.....IlkkSkkI',
        '.l.....Il..k..I',
        'l......I.I.k.I.',
        'l.kkkkk.I.III..',
        'l.......I......',
      ],
      s: [
        '..GIIIIIIIII.',
        '..I.......GI.',
        '..H........I.',
        '..H........I.',
        '..H........I.',
        'PPHPPPPP...I.',
        '.qqqqqqq...I.',
        '..IIIIIIIIII.',
        '..l....I.l...',
        '..l....I.l...',
        '..l....IIl...',
        '..l....I.I...',
        '..l....I.I...',
        '.l.....I.I...',
        '.l.kkkk.I....',
        '.l......I....',
      ],
      u: {
        a: [
          '....GI.........',
          '....II.........',
          '....H..........',
          '....H..........',
          '.fF.H.ff.......',
          'PPPPHPPPP......',
          '.qqqqqqq.......',
          '.l.....I.......',
          '.l.....I..lll..',
          '.l.....I.lxyxI.',
          '.lGIIIGIlyxyxyI',
          '.l.....IlxySyxI',
          '.l.....IlyxyxyI',
          'l......I.IxyxI.',
          'l.......I.III..',
          'l.kkkkk.I......',
        ],
        post: (c, y, x) => {
          over(c, BLUR, [x + 3, y + 2], [x + 5, y + 3], [x + 3, y + 4]);
          dots(c, FRET, [x + 6, y + 2], [x + 7, y + 1], [x + 2, y + 2]);
          dots(c, BLUR, [x + 15, y + 9], [x + 15, y + 13], [x + 9, y + 15]);
        },
      },
      su: {
        a: [
          '..GIIIIIIIII.',
          '..I.......GI.',
          '..H........I.',
          '..H........I.',
          'f.H.Ff.....I.',
          'PPHPPPPP...I.',
          '.qqqqqqq...I.',
          '..IIIIIIIIII.',
          '..l....I.y...',
          '..l....I.x...',
          '..l....IIy...',
          '..l....I.x...',
          '..l....I.y...',
          '.l.....I.x...',
          '.l......I....',
          '.l.kkkk.I....',
        ],
        post: (c, y, x) => {
          over(c, BLUR, [x + 1, y + 2], [x + 3, y + 3]);
          dots(c, FRET, [x + 5, y + 2], [x + 6, y + 1]);
          dots(c, BLUR, [x + 11, y + 9], [x + 11, y + 12]);
        },
      },
    });
  }

  /* ---------- the barn ---------- */
  {
    const CHAFF = hex('#c2ad6a'),
      CHAFFD = hex('#9a8a56');
    const pal = {
      ...BASE,
      P: hex('#b09a72'),
      p: hex('#c8b48c'),
      q: hex('#8a7654'),
      W: hex('#96805a'),
      w: hex('#7a6646'),
      h: hex('#8c6240'),
      g: hex('#8f9296'),
      G: hex('#c9a646'),
      K: hex('#a89c7c'),
      k: hex('#8a7e62'),
      c: CHAFF,
    };
    thing('winnowing-machine', pal, {
      f: [
        '..........ppppppp..',
        '..........pPPPPPq..',
        '...........pPPPq...',
        '..pPPPP.....PPq....',
        '.pPPPPPPPpppppppppp',
        'pPPPPPIhqPPPPPPPPPq',
        'pPPnnIPPqPPPPPnnnnq',
        'PPPnSnPPqqqqqqnsnsq',
        'PPPnnnPPqPPPPPsnsnq',
        'PPPPPPPqqPPPPPnsnsq',
        '.PPPPPqqPPPPPPPPPPq',
        '..qqqqq.qqqqqqqqqqq',
        '.W.......gg.....W..',
        '.W..............W..',
        '.W..............W..',
        '.W..............W..',
        '.w..............w..',
      ],
      s: [
        '.pppppppp.',
        '.pPPPPPPq.',
        '..pPPPPq..',
        '..pPPPPq..',
        '.pPPPPPPq.',
        '.pqqqqqqq.',
        '.pPPPPPPq.',
        'hIqqqqqqq.',
        'h.PPPPPPq.',
        '.pqqqqqqq.',
        '.pPPPPPPq.',
        '..qqqqqq..',
        '.W......w.',
        '.W......w.',
        '.W......w.',
        '.W......w.',
        '.w......w.',
      ],
      u: {
        a: [
          '..........pGpGpGp.........',
          '..........pPPPPPq.........',
          '...........pPPPq..........',
          '..pPPPP.....PPq...........',
          '.pPPPPPPPpppppppppp.......',
          'pPPPPPPPqPPPPPPPPPq.......',
          'pPPnnnPPqPPPPPnnnnq.......',
          'PPPnSnPPqqqqqqcscsq.......',
          'PPPnInPPqPPPPPscscq.......',
          'PPPPhPPqqPPPPPcscsq.......',
          '.PPPPPqqPPPPPPPPPPq.......',
          '..qqqqq.qqqqqqqqqqq.......',
          '.W.......gg.....W.........',
          '.W......kGGK....W.........',
          '.W.....KKGKKk...W.........',
          '.W.....KKKKKk...W.........',
          '.w.....KKKKkk...w.........',
        ],
        top: 1,
        post: (c, y, x) => {
          const cloud = [
            [19, 6],
            [20, 7],
            [19, 8],
            [21, 6],
            [20, 9],
            [22, 8],
            [21, 4],
            [23, 5],
            [22, 10],
            [24, 7],
            [23, 3],
            [25, 9],
            [24, 11],
            [25, 5],
            [21, 12],
            [23, 13],
            [25, 14],
            [20, 3],
          ];
          cloud.forEach(([i, j], k) => dots(c, k % 3 ? CHAFF : CHAFFD, [x + i, y + j]));
          dots(c, BLUR, [x + 6, y + 9], [x + 2, y + 10], [x + 6, y + 5]);
        },
      },
      su: {
        a: [
          '...pGpGpGpp...',
          '...pPPPPPPq...',
          '....pPPPPq....',
          '....pPPPPq....',
          '...pPPPPPPq...',
          '...pqqqqqqq...',
          '..hpPPPPPPq...',
          '..hIqqqqqqq...',
          '....PPPPPPq...',
          '...pqqqqqqq...',
          '...pPPPPPPq...',
          '....qqqqqq....',
          '...W......w...',
          '...W......w...',
          '...W......w...',
          '...W......w...',
          '...w......w...',
        ],
        top: 2,
        post: (c, y, x) => {
          const cloud = [
            [11, 3],
            [12, 1],
            [13, 4],
            [11, 0],
            [12, 6],
            [13, 8],
            [1, 2],
            [0, 4],
            [2, 0],
            [1, 9],
            [12, -2],
            [2, -2],
            [0, 6],
            [13, 11],
            [11, 12],
          ];
          cloud.forEach(([i, j], k) => dots(c, k % 3 ? CHAFF : CHAFFD, [x + i, y + j]));
          dots(c, BLUR, [x + 1, y + 6], [x + 1, y + 8]);
        },
      },
    });
  }
  {
    const GLASS = hex('#56747e'),
      WARM = hex('#8a7a50');
    const pal = {
      ...BASE,
      W: hex('#8a5c34'),
      w: hex('#74492a'),
      d: hex('#56341e'),
      P: hex('#a87848'),
      G: GLASS,
      g: hex('#7c9aa2'),
      e: hex('#d8d0b4'),
      E: hex('#aea68c'),
      r: hex('#a03a34'),
      v: hex('#cfc5a4'),
      c: hex('#7e98a0'),
      m: WARM,
      M: hex('#a8965c'),
      o: hex('#f0e2a8'),
      O: hex('#d4bc7a'),
      k: hex('#3a2a22'),
      f: C.flameLight,
      F: C.flame,
      z: hex('#c89a3a'),
    };
    thing('egg-incubator-paraffin', pal, {
      f: [
        '...........T.',
        'GgGGGGGGgG.T.',
        'GeGeGeGeGe.T.',
        'GEGEGEGEGE.T.',
        'PPPPPPPPPPTTD',
        'WWwWrWWwWWdc.',
        'WwWWvWWWWwdc.',
        'WWWwvWwWWWBBb',
        'dddddddddd.B.',
        '.W......w....',
        '.W......w....',
        '.W......w....',
      ],
      s: [
        '...T....',
        'GgGTGGgG',
        'GeGTeGeG',
        'GEGTEGEG',
        'PPPTDPPP',
        'WWwcWWwW',
        'WwWcWwWw',
        'WWBBbWWw',
        'dddBdddd',
        '.W....w.',
        '.W....w.',
        '.W....w.',
      ],
      u: {
        a: [
          '...........T...',
          'mMmmmmmmMm.T...',
          'moMoMomoMo.T...',
          'mOmOmkzOmO.T...',
          'PPPPPPPPPPTTD..',
          'WWwWrWWwWWdf...',
          'WwWWrWWWWwdF...',
          'WWWwvWwWWWBBb..',
          'dddddddddd.B...',
          '.W......w......',
          '.W......w......',
          '.W......w......',
        ],
        top: 2,
        post: (c, y, x) => {
          H.glow(c, x + 9, y + 3, x + 14, y + 9, C.glow);
          dots(c, hex('#a8965c'), [x + 2, y - 1], [x + 6, y - 1], [x + 4, y - 2]);
          H.wisp(c, x + 11, y - 1, 2);
        },
      },
      su: {
        a: [
          '......T.....',
          '...mMmTmmMm.',
          '...moMTomoM.',
          '...mOmTkzOm.',
          '...PPPTDPPP.',
          '...WWwfWWwW.',
          '...WwWFWwWw.',
          '...WWBBbWWw.',
          '...dddBdddd.',
          '....W....w..',
          '....W....w..',
          '....W....w..',
        ],
        top: 2,
        post: (c, y, x) => {
          H.glow(c, x + 3, y + 3, x + 9, y + 10, C.glow);
          dots(c, hex('#a8965c'), [x + 4, y - 1], [x + 9, y - 1]);
          H.wisp(c, x + 6, y - 1, 2);
        },
      },
    });
  }
};
