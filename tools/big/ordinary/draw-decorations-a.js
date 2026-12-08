/* Ordinary: decorations, part a — vases and dried flowers, plants, china and figurines, things for the wall.
 * Nearly all of it is small and round, so it is pixel art in text; "used" changes the silhouette where it can. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing swinging on its hook, feathers in a draught. */
  const lean = (c, lines, pal, off, x = 1, y = 1) => lines.forEach((ln, j) => art(c, x + off(j), y + j, [ln], pal));
  /** Text art turned a quarter so that its top lies to the left: a thing knocked over. */
  const fallen = (lines) => {
    const w = Math.max(...lines.map((l) => l.length)),
      out = [];
    for (let r = 0; r < w; r++) out.push(lines.map((l) => l[w - 1 - r] || '.').join(''));
    return out;
  };

  /* ---------- vases and jars ---------- */
  {
    const pal = {
      w: hex('#c9ccc4'),
      W: hex('#dcdcd0'),
      d: hex('#a4a9ac'),
      b: hex('#3b5488'),
      B: hex('#6079a8'),
      c: hex('#8a7f6a'),
      n: hex('#1c2030'),
    };
    const body = ['WbwBwb', 'WwBwbw', 'WBwcwd', 'wwbcBd', '.wwdd.'];
    add('ginger-jar-blue-white', {
      f(c, used) {
        if (!used) return put(c, ['..bB..', '.WwBw.', '.bbbb.', ...body], pal);
        put(c, ['.bnnb.', ...body], pal, 1, 3);
        put(c, ['.bB.', 'WwBw', 'wwwd'], pal, 8, 6); // the lid, set down beside it
      },
      us: [13, 10],
    });
  }
  {
    const pal = {
      g: hex('#5f7a4e'),
      G: hex('#a69a4e'),
      h: hex('#7e9a66'),
      p: P.PEWTER,
      q: L(P.PEWTER),
      v: hex('#5a4478'),
      V: hex('#8468a0'),
      y: hex('#c8b25a'),
      s: hex('#4f6b3c'),
    };
    const front = ['.hGg.', '..g..', '..g..', '.hgq.', '.hGp.', 'hGgpg', 'hGpgg', 'gqpgg', '.pgg.', '.qgp.', 'qpppp'],
      side = ['.hGg.', '..g..', 'q.g..', '.pgg.', '.pGg.', 'qgGgg', 'phGgg', 'pqggg', '.pgg.', '.pgg.', 'qpppp'],
      irises = ['...vv....', '..vVyv...', '...vv..v.', '....s.vVv', '.ss.s..vy', 's..ss.s..', 'vv.......', 'Vy.......', 'v........'];
    const draw = (lines) => (c, used) => {
      if (!used) return put(c, lines, pal);
      put(c, lines, pal, 3, 7);
      put(c, irises, pal);
    };
    add('art-nouveau-vase-iris', { f: draw(front), s: draw(side), us: [11, 19], sus: [11, 19] });
  }
  {
    const pal = {
      e: hex('#b0903c'),
      t: hex('#2f8f8a'),
      n: hex('#27306a'),
      f: hex('#4c6a44'),
      s: hex('#8a8658'),
      v: hex('#6a4a34'),
      V: hex('#8a6648'),
      d: hex('#4c3426'),
    };
    const vase = ['..VVvv..', '...Vv...', '..vVvv..', '.vVvvvd.', '.vVvvvd.', '..vvvd..'],
      fan = ['...ee...', 'ee.tn.ee', 'tn.ff.nt', 'ff.s..ff', '.s.s..s.', '.s.s.s..', '..ss.s..', '..sss...', '...ss...', '...ss...'],
      sheaf = ['..ee..', '.etn..', '.tnee.', '.f.tn.', '.s.f..', '.s.s..', '..ss..', '..ss..', '..ss..', '..ss..'];
    const tilt = (j) => (j < 2 ? 3 : j < 4 ? 2 : j < 7 ? 1 : 0);
    add('peacock-feathers-vase', {
      w: 10,
      f(c, used) {
        put(c, vase, pal, 1, 11);
        if (used) lean(c, fan, pal, tilt);
        else put(c, fan, pal);
      },
      u: [0, 0, 3],
      s(c, used) {
        put(
          c,
          vase.map((l) => l.slice(1, 7)),
          pal,
          1,
          11,
        );
        if (used) lean(c, sheaf, pal, tilt);
        else put(c, sheaf, pal);
      },
      sw: 8,
      su: [0, 0, 3],
    });
  }
  {
    const pal = {
      c: hex('#cfc4a0'),
      l: hex('#e0d8ba'),
      d: hex('#a89c78'),
      s: hex('#8a7a50'),
      v: hex('#6e4a30'),
      V: hex('#946a44'),
      k: hex('#4a3022'),
    };
    const vase = ['..VVvv..', '...Vv...', '..vVvv..', '.vVvvvk.', '.vVvvvk.', '.vVvvvk.', '..vvvk..'],
      plumes = ['...l....', '..lc..l.', '..lc.lc.', 'l.lcdlc.', 'lc.cdccl', 'lcd.dcdc', '.cd.s.cd', '.cds.sd.', '..dsss..', '..s.ss..', '...sss..'],
      lean1 = ['....l...', '...lc...', '..lcd.l.', '.lcc.lc.', 'lccdlcd.', 'lcd.ccd.', '.cd.sd..', '..ds.s..', '..sss...', '..ss....', '...ss...'];
    add('pampas-grass-vase', {
      f(c, used) {
        put(c, vase, pal, 1, 12);
        put(c, plumes, pal);
        if (used)
          for (const [x, y] of [
            [-1, 7],
            [10, 5],
            [-2, 12],
            [11, 11],
            [-1, 17],
            [11, 17],
            [9, 15],
          ])
            c.set(x, y, y > 16 ? pal.c : pal.l);
      },
      u: [3, 0, 3],
      s(c, used) {
        put(c, vase, pal, 1, 12);
        put(c, lean1, pal);
        if (used)
          for (const [x, y] of [
            [-1, 9],
            [-2, 18],
            [0, 18],
            [10, 18],
            [9, 14],
          ])
            c.set(x, y, y > 16 ? pal.c : pal.l);
      },
      su: [3, 0, 3],
    });
  }
  {
    const pal = {
      o: hex('#cfc8ae'),
      O: hex('#e0dcc8'),
      h: hex('#7a5a44'),
      i: hex('#93705a'),
      l: hex('#7c6f8e'),
      s: hex('#7a7048'),
      j: hex('#9c9078'),
      J: hex('#b8ad94'),
      k: hex('#7a705c'),
      n: hex('#8a7e68'),
      b: hex('#56607a'),
    };
    const bunch = ['.O.h.l.', 'oOhihl.', '.ohhll.', '.sosls.', '..sss..'];
    add('dried-flowers-stoneware-jug', {
      f(c, used) {
        const x = used ? 6 : 1;
        put(c, [...bunch, '.JJjj..', '.bbbbnn', 'Jjjjk.n', 'Jjjjknn', '.jjkk..'], pal, x);
        if (!used) return;
        c.clear(x + 5, 1); // the stem that was pulled out
        c.clear(x + 5, 2);
        put(c, ['i....', '..h..', 'hi.s.', 'hhsss'], pal, 1, 7);
        c.set(4, 6, pal.h);
      },
      us: [14, 12],
      s(c, used) {
        put(c, [...bunch.map((l) => l.slice(1, 6)), 'JJjj.', 'bbnbb', 'jjnjk', 'jjnjk', '.jjk.'], pal, 1, 1);
        if (used)
          for (const [x, y] of [
            [7, 3],
            [8, 6],
            [7, 9],
            [8, 10],
          ])
            c.set(x, y, y % 2 ? pal.h : pal.l);
      },
      sw: 7,
      su: [0, 0, 3],
    });
  }
  {
    const g = blend(C.glassLight, C.white, 0.45),
      pal = {
        G: C.glassLight,
        g,
        p: hex('#c9a0a0'),
        P: hex('#d8b8b0'),
        y: hex('#d2c8a0'),
        f: hex('#8fa088'),
        s: hex('#7c8468'),
        e: hex('#4a3e44'),
        E: P.EBONY,
      };
    const base = ['eeeeeee', 'EEEEEEE'];
    add('wax-flowers-dome', {
      f(c, used) {
        if (!used) return put(c, ['..GGG..', '.GgggG.', 'GgpgygG', 'GpPfyyG', 'GgfpfgG', 'Gpfffpg', 'Ggfsfgg', 'Gggsggg', 'Gggsggg', ...base], pal);
        put(c, ['..p.y..', '.pPfyy.', '..fpf..', '.pfffp.', '..fsfp.', '...s.P.', '...s...', ...base], pal, 1, 3);
        put(
          c,
          ['..GGG..', '.GghhG.', 'Gghhhhg', 'Gghhhhg', 'Ghhhhhg', 'Ghhhhhg', 'Ghhhhhg', 'Ghhhhgg', 'Ggggggg'],
          { ...pal, h: blend(g, C.glass, 0.3) },
          9,
          3,
        );
      },
      us: [17, 13],
    });
  }
  {
    const pal = { r: hex('#b87a80'), R: hex('#d09a9c'), d: hex('#8e5560'), s: hex('#55684a'), g: hex('#9fb4b6'), G: hex('#c8d6d2') };
    const vase = ['GgGg', 'gGgG', '.Gg.', '.gG.', 'gGgg'];
    add('plastic-roses-vase', {
      f(c, used) {
        if (!used) return put(c, ['.Rr.', '.rd.', 'Rs.R', 'rsrd', '.ss.', ...vase], pal);
        put(c, ['.Rr.....', '.rdsssss', 'Rr..ssss', 'rd.Rrd..'], pal);
        put(c, fallen(vase), pal, 9, 1);
      },
      us: [15, 6],
      s(c, used) {
        if (!used) return put(c, ['.Rr.', '.rR.', '.dr.', '.sd.', '.ss.', ...vase], pal);
        put(c, ['.....Rr.', 'sssssrd.', 'ssssRr..', '.....d..'], pal, 6, 1);
        put(c, fallen(vase), pal, 1, 1, true);
      },
      sus: [15, 6],
    });
  }
  {
    const pal = {
      o: P.OAK,
      O: L(P.OAK),
      k: D(P.OAK),
      c: hex('#cfc6a6'),
      e: hex('#b3a37c'),
      v: hex('#5e4a6a'),
      y: hex('#a88a4a'),
      f: hex('#6a7a4c'),
      g: hex('#7c8a52'),
      b: hex('#8a7454'),
      B: hex('#a08a66'),
      p: hex('#d4ccb0'),
      n: hex('#3c3030'),
    };
    add('pressed-flowers-frame', {
      f(c, used) {
        if (!used) return put(c, ['OOOOOOo', 'Oecccek', 'Ocvvcfk', 'Ocyvcfk', 'Occsffk', 'Ocgscfk', 'Ocgcsck', 'Oeccsek', 'okkkkkk'], pal);
        /* taken down, lying on its face: the brown backing card, one corner peeling up */
        put(c, ['OOOOOOOOo', 'ObBbbbPck', 'ObbbbbbPk', 'Obbwwwbbk', 'Obwbbbwbk', 'Obbbbbbbk', 'okkkkkkkk'], { ...pal, w: hex('#6a6460') });
      },
      us: [11, 9],
      s(c, used) {
        if (!used) return put(c, ['Oo.', 'Oco', 'Ock', 'Ovk', 'Ofk', 'Osk', 'Ock', 'Ock', '.ok'], pal);
        put(c, ['.n...', '.Oo..', '.Oco.', '.Ock.', '..Ovk', '..Ofk', '..Osk', '...Ok', '...ok'], pal);
      },
      sw: 5,
      sus: [7, 11],
    });
  }
  {
    const pal = {
      i: C.iron,
      n: hex('#6a5038'),
      N: hex('#86684a'),
      g: hex('#4f7a62'),
      G: hex('#86ac8e'),
      a: hex('#a8743a'),
      A: hex('#cfa25a'),
      w: hex('#3c5236'),
      x: hex('#a6c8a4'),
      X: hex('#cfa25a'),
      q: hex('#3a5c4a'),
      b: hex('#7c5226'),
      h: hex('#3f6a72'),
      H: hex('#6a98a0'),
      j: hex('#2c4a52'),
      y: hex('#6a98a0'),
    };
    const lit = { ...pal, x: hex('#e4f0d8'), X: hex('#f0e2b0'), y: hex('#d0e6e4'), G: hex('#a6c8a4'), A: hex('#dcb46a'), H: hex('#86b4ba') };
    const front = [
        '....ii....',
        '....nN....',
        '...nNnn...',
        '..GgnnAa..',
        '.GxggAXaa.',
        '.ggnqaanb.',
        '.nqqHHabn.',
        '..nHyhhnw.',
        '..nhhnjw..',
        '...njjn...',
      ],
      side = ['...ii..', '...nN..', '..nNn..', '.GgnAa.', 'GxgAXaa', 'ggqaanb', 'nqHHabn', '.Hyhhnw', '.nhjjw.'];
    const swing = (j) => (j < 2 ? 0 : j < 4 ? 1 : j < 7 ? 2 : 3);
    add('glass-floats-fishing-net', {
      f: (c, used) => (used ? lean(c, front, lit, swing) : put(c, front, pal)),
      u: [0, 0, 3],
      s: (c, used) => (used ? lean(c, side, lit, swing) : put(c, side, pal)),
      sw: 9,
      sh: 11,
      su: [0, 0, 3],
    });
  }
  {
    const pal = {
      o: hex('#b0703a'),
      O: hex('#d09a52'),
      p: hex('#6a4a78'),
      q: hex('#8a5a6a'),
      a: hex('#9a3c34'),
      A: hex('#b8584a'),
      e: hex('#8a8a4a'),
      E: hex('#a8a25c'),
      b: hex('#5c4a2c'),
      s: hex('#4a3a2a'),
    };
    const bowl = ['OpOqOpo', '.oOqpo.', '..qpp..'];
    add('carnival-glass-bowl', {
      f(c, used) {
        if (!used) return put(c, bowl, pal);
        put(c, ['.s..s..', 'aAaEea.', ...bowl], pal);
        c.set(5, 2, pal.b); // the bruise on the pear
      },
      us: [9, 7],
    });
  }

  /* ---------- plants ---------- */
  {
    const dry = {
        f: hex('#4f6b3c'),
        F: hex('#7a9652'),
        e: hex('#2e4832'),
        b: hex('#8a6a3c'),
        t: hex('#3f8a86'),
        T: hex('#6ab0a6'),
        n: hex('#6a4630'),
        m: hex('#4a3022'),
        w: hex('#d0ccb8'),
        d: null,
      },
      wet = { ...dry, f: hex('#4a7440'), F: hex('#8ab060'), b: hex('#7a9652'), d: C.ghost };
    const fern = ['..F.F..F..', '.FfFfFFfF.', 'FfeFfeFfeF', 'Fe.fFfFe.f', 'f..eFfe..f', 'b..effe..b'],
      pot = (st) => ['b.TTtttt.b', '..t' + st[0] + 't..', '..n' + st[1] + 'm..', '..n' + st[2] + 'm..', '...nmmm...'];
    const draw = (st, sway) => (c, used) => {
      const pal = used ? wet : dry;
      put(c, pot(st), pal, 1, 7);
      if (used && sway) lean(c, fern, pal, (j) => (j < 3 ? 1 : 0));
      else put(c, fern, pal);
      if (used) {
        c.set(9, 9, pal.d); // a drip down the pot
        c.set(9, 11, pal.d);
        c.row(11, 9, 10, C.ghost);
      }
    };
    add('majolica-jardiniere-fern', { f: draw(['Twtt', 'wwtt', 'wtmm'], false), s: draw(['ttwt', 'tTww', 'ttwm'], true), su: [0, 0, 1] });
  }
  {
    const pal = {
      w: hex('#d4d2c6'),
      W: hex('#e4e0d2'),
      d: hex('#aaa9a6'),
      r: hex('#a8382e'),
      y: hex('#c8a040'),
      k: K,
      n: hex('#8a6a34'),
      N: hex('#a8884a'),
      e: hex('#b88a6c'),
      E: hex('#d4ac90'),
    };
    const nest = ['nNnNnN', '.NnNn.'],
      nestS = ['nNnNnNn', '.NnNnN.'];
    add('china-hen-on-nest', {
      f(c, used) {
        if (!used) return put(c, ['..rr..', '.kWwk.', 'WwyywW', ...nest], pal);
        put(c, ['.Ee.Ee', 'nEeNEe', '.NnNn.'], pal, 1, 3);
        put(c, ['..rr..', '.kWwk.', 'WwyywW', 'wwwwdd'], pal, 8, 2);
      },
      us: [15, 7],
      s(c, used) {
        if (!used) return put(c, ['.r....W', 'ykW..Ww', '.WwwwwW', ...nestS], pal);
        put(c, ['.Ee.Ee.', 'nEeNEeN', '.NnNnN.'], pal, 1, 3);
        put(c, ['.r....W', 'ykW..Ww', '.WwwwwW', '.wwwwd.'], pal, 9, 2);
      },
      sw: 9,
      sus: [17, 7],
    });
  }
  {
    const pal = {
      o: P.BEECH,
      O: L(P.BEECH),
      c: hex('#c9c0a6'),
      C: hex('#ddd6be'),
      g: hex('#6f8a4c'),
      G: hex('#b8c890'),
      b: hex('#6e4a30'),
      B: hex('#946a44'),
    };
    const front = [
        '..oO..',
        '.o..O.',
        '..oo..',
        '..cC..',
        '..cC..',
        '.c..C.',
        '.c..C.',
        '..cC..',
        '.c..C.',
        'c.gG.c',
        'cGgGgc',
        'gbBbbg',
        'GcBbcg',
        'g.bb.G',
        '..cC.g',
        '..cC..',
        '.c.cC.',
        '.c.c.c',
      ],
      side = [
        '.o..',
        '.O..',
        '.o..',
        '.cC.',
        '.cC.',
        '.cC.',
        '.cC.',
        '.cC.',
        '.cC.',
        'cgGc',
        'GgGg',
        'bBbb',
        'gBbc',
        'Gbb.',
        '.cCg',
        '.cC.',
        '.cc.',
        '.c.c',
      ];
    const swing = (j) => Math.round((j * 3) / 17);
    add('macrame-plant-hanger', {
      f: (c, used) => (used ? lean(c, front, pal, swing) : put(c, front, pal)),
      u: [0, 0, 3],
      s: (c, used) => (used ? lean(c, side, pal, swing) : put(c, side, pal)),
      sw: 6,
      su: [0, 0, 3],
    });
  }
  {
    const g = blend(C.glass, C.glassLight, 0.6),
      pal = {
        b: C.brass,
        B: L(C.brass),
        g,
        G: blend(C.glassLight, C.white, 0.3),
        s: hex('#5f8a5a'),
        S: hex('#86a878'),
        m: C.moss,
        p: C.stoneLight,
        n: hex('#2c3a40'),
        d: C.ghost,
      };
    add('terrarium-geometric-brass', {
      f(c, used) {
        if (!used) return put(c, ['..Bb..', '.BGgb.', 'BGgggb', 'Bbbbbb', 'BgsGSb', 'Bmpmmb', 'bbbbbb'], pal);
        put(c, ['..Bb..', '.Bngb.', 'Bnnggb', 'Bbbbbb', 'BdsGSb', 'Bmpmdb', 'bbbbbb'], pal);
        c.line(1, 2, -1, 0, pal.B); // the little pane, swung up on its hinge
        c.set(0, 2, pal.G);
        c.set(-1, 1, pal.G);
        c.set(4, 4, pal.d);
      },
      u: [2, 0, 0],
      s(c, used) {
        if (!used) return put(c, ['..Bb..', '.BGbb.', 'BGgbgb', 'Bbbbbb', 'BGgbSb', 'BsmBmb', 'bbbbbb'], pal);
        put(c, ['..Bb..', '.BGbb.', 'BGgbnb', 'Bbbbbb', 'BGdbSb', 'BsmBmb', 'bbbbbb'], pal);
        c.line(6, 3, 8, 1, pal.B);
        c.set(7, 3, pal.G);
        c.set(8, 2, pal.G);
      },
      su: [0, 0, 2],
    });
  }
  {
    const pal = {
      g: hex('#3f5a40'),
      G: hex('#5f7a4e'),
      d: hex('#2e4432'),
      t: hex('#6a4a34'),
      T: hex('#8a6648'),
      m: C.moss,
      M: C.leafLight,
      o: C.stoneLight,
      b: hex('#7a4a30'),
      B: hex('#9a6644'),
      k: hex('#553222'),
      S: P.STEEL,
      r: hex('#7a2a2a'),
    };
    const scissors = ['S.S', '.S.', 'r.r'];
    add('bonsai-pine-tray', {
      f(c, used) {
        if (!used) return put(c, ['.gGg....', 'gGgd.gG.', '.gtdgGgd', '..tT.td.', '.mMtTmo.', 'BBbbbbbk', '.bbbbkk.'], pal);
        put(c, ['........', 'gGgd.gG.', '.gtdgGgd', '..tT.td.', 'GmMtTmo.', 'BBbbbbbk', '.bbbbkk.'], pal);
        put(c, scissors, pal, 10, 5);
      },
      us: [14, 9],
      s(c, used) {
        if (!used) return put(c, ['.gGg..', 'gGgGd.', '.gdgGd', '..tTd.', '.mtTm.', 'BBbbbk', '.bbkk.'], pal);
        put(c, ['......', 'gGgGd.', '.gdgGd', '..tTd.', '.mtTm.', 'BBbbbk', '.bbkk.'], pal);
        put(c, ['r.r', '.S.', 'S.S'], pal, 6, 1); // the scissors at work above it
        c.set(2, 1, pal.G); // the twig, falling
      },
      sw: 8,
      sus: [10, 9],
    });
  }

  /* ---------- china and figurines ---------- */
  {
    const pal = { w: hex('#d0cfc4'), W: hex('#e2dfd2'), d: hex('#a8a8a6'), r: hex('#8a4a2e'), n: P.BLACKP, k: K, g: C.gold, y: hex('#d4b85a') };
    const far = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, k === 'k' ? v : mix(v, 0.72)]));
    const prof = ['.rW.', 'rWkw', 'rwwn', '.wgw', '.wyw', 'Wwrw', 'Wwwd'],
      face = ['.WwW.', 'rkwkr', 'rwnwr', '.gwg.', '.wyw.', 'Wwrww', 'Wwwwd'];
    add('staffordshire-dogs-pair', {
      f(c, used) {
        if (!used) return (put(c, prof, pal), put(c, prof, pal, 7, 1, true));
        put(c, face, pal);
        put(c, face, pal, 7, 1, true);
      },
      us: [13, 9],
      s(c, used) {
        put(c, used ? face : prof, far, 2, 1);
        put(c, used ? face : prof, pal);
      },
      sw: 7,
      sus: [8, 9],
    });
  }
  {
    const pal = {
      h: hex('#34323e'),
      H: hex('#4c4a58'),
      f: C.flesh,
      r: hex('#b05a4a'),
      w: hex('#e0d8c0'),
      k: K,
      b: P.LEATHER,
      B: L(P.LEATHER),
      d: P.LEATHERD,
      m: hex('#a89a78'),
      n: hex('#8a5a3a'),
      a: hex('#b8862e'),
      A: hex('#d8c890'),
    };
    const front = ['.hhh.', 'hHhhh', 'fkfkf', 'rwwwr', 'bmmBb', 'bbbbd'],
      side = ['.hhh.', 'hHhhh', 'fkf.n', 'rwf.n', 'mBbbn', 'bbbd.'];
    const pour = (lines, flip) => (c) => {
      const x = (i) => (flip ? 12 - i : i);
      put(c, fallen(lines), pal, flip ? 1 : 6, 1, flip); // on its side, the hat brim down at the table
      for (const i of [1, 2, 3, 4, 5]) c.set(x(i), 5, i % 2 ? pal.a : pal.A); // the ale running out of it
      c.set(x(5), 4, pal.a);
      c.set(x(4), 4, pal.A);
    };
    add('toby-jug-grinning', {
      w: 7,
      h: 8,
      f: (c, used) => (used ? pour(front, false)(c) : put(c, front, pal)),
      us: [13, 7],
      s: (c, used) => (used ? pour(side, true)(c) : put(c, side, pal)),
      sus: [13, 7],
    });
  }
  {
    const pal = {
      y: hex('#b89a52'),
      Y: hex('#d0b46a'),
      f: hex('#dcc6ae'),
      p: hex('#b87a84'),
      P: hex('#d4a0a6'),
      c: hex('#7a5a36'),
      w: hex('#dcd8c8'),
      k: K,
    };
    const front = ['...cc', 'yYy.c', '.f..c', 'pPpfc', '.p..c', 'pPp.c', 'pPppc', 'PpPpc', 'wwPpc'],
      side = ['...cc', 'yYy.c', 'ff..c', '.pPfc', '.p..c', '.pPpc', 'pPppc', 'pPpPc', 'wpPpc'],
      fig = (lines) => lines.slice(1).map((l) => l.slice(0, 4));
    const down = (lines, flip) => (c) => {
      const f = fallen(fig(lines)); // the head a little way off: the crack went right through
      put(
        c,
        f.map((l) => l.slice(0, 2)),
        pal,
        flip ? 10 : 1,
        2,
        flip,
      );
      put(
        c,
        f.map((l) => l.slice(2)),
        pal,
        flip ? 3 : 4,
        1,
        flip,
      );
      c.row(5, flip ? 2 : 3, flip ? 8 : 9, pal.c); // her crook under her
    };
    add('porcelain-shepherdess-figurine', {
      w: 7,
      h: 11,
      f: (c, used) => (used ? down(front, false)(c) : put(c, front, pal)),
      us: [13, 7],
      s: (c, used) => (used ? down(side, true)(c) : put(c, side, pal)),
      sus: [13, 7],
    });
  }
  {
    const pal = {
      d: hex('#7a5a2e'),
      D: hex('#a07c3c'),
      h: hex('#5a4020'),
      i: hex('#d8d0b4'),
      I: hex('#b8ae90'),
      g: hex('#3f6a52'),
      G: hex('#5f8a6a'),
      e: hex('#2e4e3c'),
    };
    const front = ['i...i', 'i.i.i', '.idi.', '..d..', '.dDd.', '.dDdd', '..i..', '..i..', '.GGg.', 'gGgge'],
      side = ['...i.', '..ii.', '.ih..', '.dD..', '..dD.', '..dDd', '..i..', '..i..', '.GGg.', 'gGgge'];
    const draw = (still, turned) => (c, used) => {
      put(c, used ? turned : still, pal);
      if (used)
        for (const [x, y] of [
          [8, 8],
          [11, 4],
        ])
          (c.col(x, y - 2, y, C.bone), c.set(x + 1, y - 2, C.bone)); // the music box in the base
    };
    add('deco-dancer-figurine-bronze', { w: 7, f: draw(front, side), u: [0, 0, 6], s: draw(side, front), su: [0, 0, 6] });
  }
  {
    const dull = { b: hex('#8a6e30'), B: hex('#b8984a'), d: hex('#5e4820'), k: K },
      bright = { b: hex('#b8963a'), B: hex('#e0cc7a'), d: hex('#8a6e30'), k: K };
    add('brass-elephants-graduated', {
      w: 27,
      h: 8,
      // three elephants, big to small, each with its trunk up and a clear gap to the next
      f(c, used) {
        const pal = used ? bright : dull;
        put(c, ['B..bBBBb.', 'B.BBBBBBb', 'bBBkdBBbb', '.bbBdbbbd', '..bb..bbd', '..bb..bd.'], pal, 1, 1);
        put(c, ['B..BBb.', 'B.BBBBb', 'bBkdbbd', '.bb.bbd', '.bb.bd.'], pal, 12, 2);
        if (used) return put(c, ['.bBbd', 'bkbb.'], pal, 21, 5); // the smallest, on its side
        put(c, ['B.BBb', 'bBkbd', '.bbbd', '.b.bd'], pal, 21, 3);
      },
      s(c, used) {
        const pal = used ? bright : dull;
        put(c, ['...B...', '...b...', 'dbBBBbd', 'dbkBkbd', '.bbBbd.', '.bb.bd.'], pal);
        if (used) put(c, ['bBd'], pal, 9, 6);
      },
      sw: 9,
      sus: [13, 8],
    });
  }

  /* ---------- for the wall and the shelf ---------- */
  {
    const PAPER = hex('#cfc4a2'),
      FOLD = hex('#a39670'),
      BAMBOO = hex('#9a7a44'),
      SUN = hex('#a8483a'),
      CRANE = hex('#e0dcd0');
    /* the fan as a wedge of pleats round its pivot: a0..a1 in degrees (0 = to the right, 90 = straight up) */
    const fan = (c, px, py, R, a0, a1, sx, sun) => {
      for (let y = 1; y <= c.h - 2; y++)
        for (let x = 1; x <= c.w - 2; x++) {
          const dx = (x - px) * sx,
            dy = py - y,
            r = Math.hypot(dx, dy),
            a = (Math.atan2(dy, dx) * 180) / Math.PI;
          if (a < a0 || a > a1) continue;
          const pleat = Math.floor(((a - a0) / (a1 - a0)) * (sx > 1 ? 7 : 11));
          if (r > R - (pleat % 2 ? 0.7 : 0)) continue; // a scalloped edge: every other pleat a little shorter
          if (r < R * 0.5) {
            c.set(x, y, pleat % 2 ? D(BAMBOO) : BAMBOO); // the bare ribs below the paper
            continue;
          }
          if (pleat === 8 && r > R * 0.78) continue; // the torn pleat
          const far = Math.hypot(dx - sun[0], dy - sun[1]);
          c.set(x, y, far < 1.5 ? SUN : pleat % 2 ? FOLD : PAPER);
        }
    };
    add('paper-fan-wall-spread', {
      f(c, used) {
        if (!used) {
          fan(c, 6.5, 6.6, 6.3, 0, 180, 1, [-2.2, 3.4]);
          c.set(9, 3, CRANE);
          c.set(10, 2, CRANE);
          c.set(8, 2, CRANE);
          return;
        }
        fan(c, 2, 1.4, 7.8, -100, -38, 1, [2.2, -4.6]); // one pin left: it has folded half shut and hangs from it
        c.set(2, 1, C.steel);
      },
      us: [10, 11],
      s(c, used) {
        if (!used) return fan(c, 2.5, 6.6, 6.3, 0, 180, 3.1, [-2.2, 3.4]);
        fan(c, 2, 1.4, 7.8, -104, -40, 2.2, [2.2, -4.6]);
        c.set(2, 1, C.steel);
      },
      sw: 6,
      sus: [6, 11],
    });
  }
  {
    const pal = {
        k: hex('#2a2832'),
        K: hex('#4a4854'),
        w: hex('#d6d4ca'),
        W: hex('#e6e2d6'),
        d: hex('#b4b2ae'),
        e: hex('#8f8c92'),
        t: hex('#5f86a0'),
        r: hex('#a83c3c'),
      },
      awake = { ...pal, e: K };
    add('pierrot-wall-mask-ceramic', {
      f(c, used) {
        if (!used) return put(c, ['.kkk.', 'kKkkk', 'wWwww', 'wewew', 'wtwwd', 'wwrwd', '.wwd.'], pal);
        put(c, ['.kkk.', 'kKkkk', 'wWwww', 'wewew', 'wtwwd', 'wtrwd', '.twd.', '.....', '.t...'], awake);
      },
      us: [7, 11],
      s(c, used) {
        if (!used) return put(c, ['.kkk', 'kKkk', '.wwk', '.eww', 'wtwd', '.rwd', '.wd.'], pal);
        put(c, ['.kkk', 'kKkk', '.wwk', '.eww', 'wtwd', '.twd', '.td.', '....', '.t..'], awake);
      },
      sw: 6,
      sus: [6, 11],
    });
  }
  {
    const pal = {
      h: hex('#2c2a34'),
      H: hex('#484654'),
      f: C.flesh,
      k: K,
      w: hex('#dcd8c8'),
      r: hex('#9a3430'),
      R: hex('#b85048'),
      y: C.gold,
      b: hex('#2e3450'),
      n: hex('#26242c'),
      m: hex('#2a1616'),
      o: hex('#9a7448'),
      l: P.BEECH,
    };
    add('nutcracker-soldier', {
      w: 7,
      f(c, used) {
        put(
          c,
          [
            '.hhh.',
            'hHhhh',
            'hHhhh',
            'fkfkf',
            used ? 'fmomf' : 'fwwwf',
            used ? 'fmmmf' : 'rwwwr',
            used ? 'rwwwr' : 'rRyrr',
            'rRyrr',
            '.b.b.',
            '.n.n.',
          ],
          pal,
        );
      },
      s(c, used) {
        put(c, ['.hhh.', 'hHhhh', 'hHhhh', 'fkff.', used ? 'omff.' : 'wwff.', used ? 'wwrr.' : 'wwrrl', '.Ryrl', '.rrrl', '..bb.', '..nn.'], pal);
        if (used) c.line(5, 7, 7, 5, pal.l); // the lever lifted
      },
      sw: 7,
      su: [0, 0, 2],
    });
  }
};
