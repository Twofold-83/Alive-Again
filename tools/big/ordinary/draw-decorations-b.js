/* Ordinary: decorations, part b — glass, plaster and carved figures, models, garden ornaments and clocks.
 * Small and round, so nearly all pixel art in text; "used" changes the silhouette where it can. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing leaning, a mast going over. */
  const lean = (c, lines, pal, off, x = 1, y = 1) => lines.forEach((ln, j) => art(c, x + off(j), y + j, [ln], pal));
  /** Text art turned a quarter so that its top lies to the left: a thing knocked over. */
  const fallen = (lines) => {
    const w = Math.max(...lines.map((l) => l.length)),
      out = [];
    for (let r = 0; r < w; r++) out.push(lines.map((l) => l[w - 1 - r] || '.').join(''));
    return out;
  };
  /** Water over everything from row y0 down: what stands in it shows through dimly. */
  const flood = (c, y0, col = C.water) => {
    for (let y = y0; y <= c.h - 2; y++)
      for (let x = 1; x <= c.w - 2; x++) {
        const p = c.get(x, y);
        c.set(x, y, p ? blend(col, p, 0.3) : (x * 3 + y * 5) % 7 === 0 ? L(L(col)) : col);
      }
  };

  /* ---------- glass, plaster, carved oak ---------- */
  {
    const pal = {
        G: blend(C.glassLight, C.white, 0.5),
        g: C.glassLight,
        d: C.glass,
        b: hex('#c8a86a'),
        r: hex('#b8605a'),
        o: hex('#c89858'),
        y: hex('#cfc878'),
        e: hex('#7aa878'),
        u: hex('#6a8ab8'),
        v: hex('#8a6aa0'),
      },
      lit = { ...pal, G: hex('#f0f0e4'), g: blend(C.glassLight, C.white, 0.5), d: C.glassLight };
    /* the head on its own thin neck, clear of the raised wing */
    const sideOn = ['.GG....', 'bG.....', '.G...G.', '.gG.GGg', '.gGGGgd', '..gdd..'],
      facing = ['...G...', 'G..b..G', 'G..g..G', 'GG.g.GG', '.gGGGg.', '..gdd..'];
    add('glass-swan-ornament', {
      w: 9,
      h: 8,
      f(c, used) {
        put(c, sideOn, used ? lit : pal);
        if (used) put(c, ['.roygu', 'royguv'], pal, 8, 5); // the rainbow it throws across the table
      },
      us: [15, 8],
      s(c, used) {
        if (!used) return put(c, facing, pal);
        put(c, facing, lit, 4, 1);
        put(c, ['.r.........u.', 'oy.........ev'], pal, 1, 4);
      },
      sw: 9,
      sus: [15, 8],
    });
  }
  {
    const pal = {
      w: hex('#d8d4c8'),
      W: hex('#e8e4d8'),
      g: C.gold,
      G: L(C.gold),
      d: D(C.gold),
      e: hex('#6a5a3a'),
      m: hex('#a08a60'),
      k: hex('#4a4640'),
    };
    const front = ['..gGGg..', 'G.gwWg.G', 'GgeWweGg', 'gGWwwWGg', '.dgmmgd.', '...gd...'],
      side = ['.gGg..', 'gwWgG.', 'ewwgGG', 'WwWgGg', '.mwgGd', '..gd.d'];
    add('cherub-plaster-wall', {
      w: 10,
      f(c, used) {
        put(c, front, pal);
        if (!used) return;
        for (const [x, y] of [
          [4, 1],
          [4, 2],
          [5, 3],
          [4, 4],
          [5, 5],
          [5, 6],
        ])
          c.set(x, y, pal.k); // the crack, from the curls to the chin
        c.clear(8, 2); // a wing tip gone
        c.clear(8, 3);
        put(c, ['w...W', '.W.w.'], pal, 3, 8); // and plaster crumbling out of it
      },
      us: [10, 11],
      s(c, used) {
        put(c, side, pal);
        if (!used) return;
        for (const [x, y] of [
          [2, 1],
          [2, 2],
          [3, 3],
          [2, 4],
          [3, 5],
        ])
          c.set(x, y, pal.k);
        c.clear(6, 3);
        put(c, ['w..W', '.W..'], pal, 2, 8);
      },
      sw: 8,
      sus: [8, 11],
    });
  }
  {
    const pal = {
      o: P.OAK,
      O: L(P.OAK),
      d: hex('#3a2a1a'),
      l: hex('#4e3a22'),
      L: hex('#6a5030'),
      m: hex('#2e2218'),
      k: K,
      Y: hex('#c8a058'),
      y: hex('#a07c40'),
      f: C.flame,
      F: C.flameLight,
      w: C.bone,
    };
    const front = ['.l.L.l.', 'lLlOlLl', 'LlOoOlL', 'lokokol', '.LoOoL.', 'lLlmlLl', '.l.L.l.'],
      frontLit = ['.d.d.d.', 'dldldld', 'dkkdkkd', 'lkkokkl', '.LOYOL.', 'yYymyYy', '.Y.Y.Y.'],
      side = ['..l.L.', '.lLOlL', '.LOolL', '.kokLl', 'OOolLl', '.lmlLl', '..l.L.'],
      sideLit = ['..d.d.', '.dldld', '.dkkdd', '.kkold', 'YYOLLl', '.ymyYy', '..Y.Y.'],
      candle = ['F', 'f', 'w', 'w'];
    add('green-man-carved-boss', {
      f(c, used) {
        put(c, used ? frontLit : front, pal);
        if (used) put(c, candle, pal, 4, 10);
      },
      us: [9, 15],
      s(c, used) {
        put(c, used ? sideLit : side, pal);
        if (used) put(c, candle, pal, 3, 10);
      },
      sw: 8,
      sus: [8, 15],
    });
  }
  {
    const pal = {
      r: hex('#8a4a48'),
      G: hex('#8a9a94'),
      p: hex('#c89a98'),
      P: hex('#d8b4ae'),
      w: hex('#d8d2c2'),
      s: hex('#b8a888'),
      g: C.gold,
      B: L(C.gold),
      d: D(C.gold),
      Y: hex('#f0e2a0'),
      y: C.glow,
    };
    add('lighthouse-souvenir-shells', {
      w: 7,
      f(c, used) {
        put(c, ['..r..', used ? 'yyYyy' : '..G..', '.ggg.', '.wsw.', '.pPs.', '.wsw.', '.pPp.', 'gBggd'], pal);
      },
    });
  }

  /* ---------- models ---------- */
  {
    const pal = {
      s: hex('#c8bc98'),
      S: hex('#d8ceac'),
      t: hex('#a88e62'),
      m: hex('#6a4a30'),
      h: hex('#2a2830'),
      H: hex('#44424c'),
      y: hex('#b89a48'),
      w: P.OAK,
      W: L(P.OAK),
      c: hex('#8a8474'),
    };
    const fore = ['.s.', 'sSs', 'sts', '.m.', 'sSs', 'sSs', 'sss'],
      main = ['.s.', 'sSs', 'sss', '.m.', 'sSs', 'sSt', 'sss'],
      mizzen = ['...', '.s.', 'sSs', 'sts', '.m.', 'sSs', 'sss'],
      jib = ['.s', 'ss', 'ss', '.s'],
      hull = ['mhHhhhhhhhhhhh', '.yyyyyyyyyyyy.', '..hhhhhhhhhhh.', '...w......w...', '..wWwwwwwwww..'];
    const over = (j) => (j < 2 ? 3 : j < 4 ? 2 : j < 6 ? 1 : 0);
    add('ship-model-full-rigged', {
      f(c, used) {
        put(c, hull, pal, 1, 8);
        if (!used) {
          put(c, jib, pal, 1, 4);
          put(c, fore, pal, 3, 1);
          put(c, main, pal, 7, 1);
          put(c, mizzen, pal, 11, 1);
          return;
        }
        put(c, ['.s.', 's.s', '.ts', '.m.', 's.s', 'sS.', '.ss'], pal, 3, 1); // torn
        put(c, ['...', '.m.', '.ms', '.m.', 'sSs', 's.t', 'ss.'], pal, 7, 1); // the topsail gone
        lean(c, mizzen, pal, over, 11, 1); // going over
        c.set(1, 8, pal.c); // the snapped stay, hanging off the bowsprit
        c.set(1, 9, pal.c);
        c.set(2, 7, pal.c);
      },
      u: [0, 0, 3],
      s(c, used) {
        put(c, ['..Hh..', '.hyyh.', '..hh..', '..ww..', '.wWww.'], pal, 1, 8);
        const sails = ['..ss..', '.sSss.', '.ssts.', '..mm..', 'sSssss', 'sSssts', 'ssssss'];
        if (!used) return put(c, sails, pal);
        lean(c, ['..ss..', '.sS.s.', '.s.ts.', '..mm..', 'sS.sss', 's.ssts', 'sss.ss'], pal, (j) => (j < 2 ? 2 : j < 4 ? 1 : 0));
      },
      sw: 8,
      su: [0, 0, 2],
    });
  }
  {
    const pal = {
      b: C.brass,
      Y: hex('#d8bc5a'),
      y: C.gold,
      i: hex('#d8d0b4'),
      r: hex('#a05044'),
      e: hex('#5a7a8a'),
      w: P.MAHOGANY,
      W: L(P.MAHOGANY),
      d: D(P.MAHOGANY),
      k: C.iron,
    };
    const still = [
        '....YY....',
        '...YYyy..r',
        'i...yy...b',
        'b...bbbbbb',
        'b...bb....',
        'bbbbbb..e.',
        '....bbbbb.',
        '....bb....',
        '.WWwwwww.k',
        'wwwwwwwdkk',
      ],
      turned = [
        '....YY....',
        'e..YYyy...',
        'b...yy...i',
        'bbbbbb...b',
        '....bb...b',
        '.r..bbbbbb',
        '.bbbbb....',
        '....bb....',
        '.WWwwwww..',
        'wwwwwwwdkk',
      ];
    add('orrery-brass-planets', {
      f(c, used) {
        put(c, used ? turned : still, pal);
        if (used) c.set(11, 11, pal.k);
      },
    });
  }

  /* ---------- for the garden ---------- */
  {
    const pal = {
      R: hex('#7a5a48'),
      r: hex('#5e4436'),
      p: hex('#9a7a50'),
      h: hex('#6a5034'),
      c: hex('#8a8a90'),
      u: hex('#a85a4a'),
      U: hex('#c47a66'),
      B: hex('#a8644a'),
      b: hex('#8a4e3c'),
      m: C.moss,
      y: hex('#d0b050'),
      a: hex('#8fb0c0'),
      k: C.iron,
    };
    const roof = ['....RR....', '..RrRrRr..', '.rRrRrRrR.', 'RrRrRrRrRr', '.phhhhhhp.'],
      wall = ['BbBbBbBbBb', 'bBbmBbBbbB', 'BbBbBbmBbB', 'mbBbBbBbbm'];
    add('wishing-well-garden-ornament', {
      f(c, used) {
        put(c, [...roof, used ? '.p.yay..p.' : '.p..c...p.', used ? '.p.uUu..p.' : '.p.uUu..p.', used ? '.p......p.' : '.p.uuu..p.', ...wall], pal);
      },
      s(c, used) {
        put(
          c,
          [
            '...RR...',
            '..RrrR..',
            '.RrRrrR.',
            'RrRrrrrR',
            used ? 'k..pp...' : '...pp...',
            used ? 'kkkppya.' : '..kpp.c.',
            used ? '...ppuU.' : 'kkkppuU.',
            used ? '...pp...' : '...ppuu.',
            '.BbBbBb.',
            '.bBbmBb.',
            '.BbBbBb.',
            '.mBbBbm.',
          ],
          pal,
        );
      },
    });
  }
  {
    const pal = {
      w: hex('#a8a69c'),
      W: hex('#c0beb2'),
      d: hex('#86857c'),
      o: hex('#b08a58'),
      l: hex('#9a9a62'),
      g: hex('#5a7048'),
      G: hex('#7a9060'),
      r: hex('#a83c38'),
      R: hex('#c85a50'),
    };
    add('concrete-swan-planter', {
      f(c, used) {
        put(c, ['.wW.......', 'odw.......', '..w.......', '..w..gGg.w', '.wwWwwwwww', 'wwWWlwwwwd', 'wlwwwwwwd.', '.wddddd...'], pal);
        if (used) put(c, ['.rR..r.', 'rRrrRr.', '.grRgRr', '.GgrGg.', '..gGg..', '.gGgGg.'], pal, 4, -2);
      },
      u: [0, 3, 0],
      s(c, used) {
        put(c, ['..wW..', '..oo..', '..ww..', 'g.ww.g', 'wwWwww', 'wWwwld', 'wlwwwd', '.wddd.'], pal);
        if (used) {
          put(c, ['.rR.....', 'rRrr....', '.grR....', 'rGg.....', 'Rg......'], pal, 0, -2);
          put(c, ['...rR.', '..rRrr', '..rRg.', '...gGr', '....gR'], pal, 3, -2);
        }
      },
      sw: 8,
      su: [1, 3, 1],
    });
  }
  {
    const pal = {
      g: hex('#8a9098'),
      G: hex('#aab0b4'),
      d: hex('#5e646e'),
      y: hex('#b8a060'),
      e: hex('#d0ccb8'),
      f: hex('#b8b8b0'),
      m: hex('#6a6a72'),
    };
    const sideOn = [
        '..ggd.',
        'yyeg..',
        '...g..',
        '..g...',
        '..g...',
        '..gg..',
        '.gGgg.',
        '.gGGgd',
        '.ggfdd',
        '..gddd',
        '...m..',
        '...m..',
        '...m..',
        '..mm..',
      ],
      facing = ['.gG.', '.gg.', '.yy.', '.g..', '.g..', '.gg.', 'gGgd', 'gGgd', 'gfgd', '.gd.', '.mm.', '.mm.', '.mm.', '.mm.'];
    add('plastic-heron-pond', {
      f(c, used) {
        if (!used) return put(c, sideOn, pal);
        put(c, fallen(sideOn), pal); // on its face in the pond
        flood(c, 4);
      },
      us: [16, 8],
      s(c, used) {
        if (!used) return put(c, facing, pal);
        lean(c, facing, pal, (j) => (j < 3 ? 3 : j < 7 ? 2 : j < 11 ? 1 : 0));
      },
      sw: 6,
      su: [0, 0, 3],
    });
  }
  {
    const pal = {
      g: hex('#3f6a52'),
      G: hex('#5f8a6a'),
      y: hex('#b89a48'),
      w: hex('#d0ccc0'),
      r: hex('#7a4a38'),
      b: hex('#8a7458'),
      B: hex('#a48e70'),
      o: P.PINE,
      t: hex('#3a3430'),
      l: hex('#6a6c74'),
      a: C.water,
      A: L(L(C.water)),
    };
    add('decoy-duck-painted', {
      f(c, used) {
        if (!used) return put(c, ['.gG....', 'ygg...t', '.wbBobb', '.rbbob.'], pal);
        put(c, ['..bbBbbb..', '.booolloob', 'gGoollooot', 'ygaaaaaaaa', 'aAaaaAaaAa'], pal);
      },
      us: [12, 7],
      s(c, used) {
        if (!used) return put(c, ['.gG.', '.yy.', 'bwwb', 'brrd'], pal);
        put(c, ['.bbb..', 'obrrgG', 'lbrwyg', 'aaaaaa', 'aAaaAa'], pal);
      },
      sw: 6,
      sus: [8, 7],
    });
  }
};
