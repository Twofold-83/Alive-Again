/* Ordinary: decorations, part d — mourning and old glass for the wall (a hatchment, mirrors, lustres), pub and
 * cottage wall things, the hangings of the seventies, and what hangs from a beam or in a window.
 * Flat things are text art; "turned a quarter" squeezes the same art narrower, with its edge or its curl added. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing swinging on its hook. */
  const lean = (c, lines, pal, off, x = 1, y = 1) => lines.forEach((ln, j) => art(c, x + off(j), y + j, [ln], pal));
  /** Text art turned a quarter: only the columns idx are kept. */
  const cols = (lines, idx) => lines.map((l) => idx.map((i) => l[i] || '.').join(''));
  /** A flat thing turned a quarter: draw(t) on a w x h canvas of its own, squeezed to nw columns and put at x, y. */
  const turned = (c, w, h, nw, draw, x = 1, y = 1) => {
    const t = kit.canvas(w, h);
    draw(t);
    for (let j = 0; j < h; j++) {
      let any = false;
      for (let i = 0; i < nw; i++) {
        const p = t.get(Math.floor(((i + 0.5) * w) / nw), j);
        if (p) (c.set(x + i, y + j, p), (any = true));
      }
      if (!any) for (let i = 0; i < w; i++) if (t.get(i, j)) c.set(x + Math.floor((i * nw) / w), y + j, t.get(i, j)); // a point stays a point
    }
  };
  const far = (pal, k = 0.72) => Object.fromEntries(Object.entries(pal).map(([n, v]) => [n, v && mix(v, k)]));

  /* ---------- mourning, brass and tiles ---------- */
  {
    const pal = {
      F: hex('#5a5864'),
      f: hex('#2a2832'),
      n: hex('#3e3c4a'),
      w: hex('#b9b29c'),
      r: hex('#8f2f2a'),
      y: hex('#b8963a'),
      s: hex('#e4dfd0'),
      e: K,
    };
    const board = [
      '......Ff......',
      '.....Fnwf.....',
      '....Fnnwwf....',
      '...Fnyyrrwf...',
      '..Fnnyyrrwwf..',
      '.Fnnnrryywwwf.',
      'Fnnnnrryywwwwf',
      'Fnnnnnrywwwwwf',
      '.fnnnnnwwwwwf.',
      '..fnnnssswwf..',
      '...fnnesewf...',
      '....fnnswf....',
      '.....fnwf.....',
      '......ff......',
    ];
    const CRAPE = hex('#2e2c36'),
      FOLD = hex('#55535f'),
      LEAF = hex('#3f5a40'),
      LEAF2 = hex('#5f7a4e'),
      LILY = hex('#d0ccb8');
    /* the board with its top left corner at ox, oy; used: black crape over its shoulders, a wreath round the skull */
    const hatch = (c, ox, oy, used) => {
      if (used) {
        for (let y = -1; y <= 6; y++)
          for (let x = 5 - y - 2; x <= 8 + y + 2; x++) c.set(ox + x, oy + y, (x + y * 2 + 40) % 5 === 0 || y === -1 ? FOLD : CRAPE);
        for (let y = 7; y <= 11; y++)
          for (const x of [-2, -1, 14, 15]) if (y < 11 || x === -2 || x === 15) c.set(ox + x, oy + y, x === -2 || x === 14 ? FOLD : CRAPE);
      }
      put(c, board, pal, ox, oy);
      if (!used) return;
      for (let y = 6; y <= 14; y++)
        for (let x = 3; x <= 11; x++) {
          const d = Math.hypot(x - 7, y - 10);
          if (d >= 2 && d <= 3.5) c.set(ox + x, oy + y, (x * 3 + y * 5) % 7 === 0 ? LILY : (x + y) % 2 ? LEAF : LEAF2);
        }
    };
    add('hatchment-funeral-diamond', {
      f: (c, used) => hatch(c, 1, 1, used),
      u: [2, 1, 2],
      s: (c, used) => (used ? turned(c, 18, 15, 8, (t) => hatch(t, 2, 1, true)) : turned(c, 14, 14, 6, (t) => hatch(t, 0, 0, false))),
      sw: 8,
      sus: [10, 17],
    });
  }
  {
    const pal = { n: hex('#2c2a34'), N: hex('#3c3a46'), g: hex('#a8873a'), G: hex('#d0b25c'), p: P.STEEL, c: hex('#6a6872'), k: hex('#4c4a56') };
    const sheet = [
      'pnnnnp',
      'nnGgnn',
      'nnGgnn',
      'nGGggn',
      'nGgGgn',
      'nGGggn',
      'nnGgnn',
      'nGgggn',
      'nGgggn',
      'nGnngn',
      'nGnngn',
      'nGnngn',
      'nGnngn',
      'nGnngn',
      'nggnGG',
      'nGgggn',
      'Nnnnnn',
      'cNnnNc',
    ];
    /* one pin out: the corner has come forward and hangs, its grey back showing */
    const loose = ['pnnn..', 'nnGg..', 'nnGgc.', 'nGGgcc', 'nGgGcc', 'nGGgkc', ...sheet.slice(6)];
    const edge = (lines) => cols(lines, [0, 2, 3, 5]);
    add('brass-rubbing-knight', {
      f: (c, used) => put(c, used ? loose : sheet, pal),
      s(c, used) {
        const e = edge(sheet);
        lean(c, e, pal, (j) => (j > 15 ? 2 : j > 13 ? 1 : 0)); // the foot of the sheet curling off the wall
        if (!used) return;
        c.clearRect(1, 1, 4, 2);
        put(c, ['nn', 'ng', 'ng'], pal, 1, 1);
        put(c, ['c.', 'cc', '.c', '.c'], pal, 3, 2); // the loose corner hanging forward
      },
      sw: 8,
    });
  }
  {
    const pal = {
      o: P.OAK,
      O: L(P.OAK),
      k: D(P.OAK),
      w: hex('#d6dad6'),
      v: hex('#c2c8c6'),
      b: hex('#6079a8'),
      B: hex('#3b5488'),
      s: hex('#9aaac4'),
      x: hex('#4a4a55'),
    };
    const still = ['OOOOOOOo', 'OwwwvBvk', 'OBwBvvvk', 'OwBwvsvk', 'OBvBwwwk', 'OvBvwBwk', 'OsBsBBBk', 'okkkkkkk'],
      windy = ['OOOOOOOo', 'OwwwxBvk', 'OwBwvxvk', 'OBBBvxxk', 'OvBvwwwk', 'OvBvwBwk', 'OsBsBBBk', 'okkkkkkk'];
    add('delft-tile-panel-windmill', {
      f: (c, used) => put(c, used ? windy : still, pal),
      s: (c, used) => put(c, cols(used ? windy : still, [0, 2, 5, 6, 7]), pal),
      sw: 7,
    });
  }

  /* ---------- mirrors and lustres ---------- */
  {
    const pal = {
      g: hex('#a8873a'),
      G: hex('#d4b85e'),
      d: hex('#3a4650'),
      D: hex('#2c343e'),
      h: hex('#7f9aa2'),
      v: hex('#9ebcc2'),
      b: hex('#5a4a40'),
      f: C.ghost,
    };
    const eagle = ['...Gg...', 'gG.gg.Gg', '.gGGggg.', '...gg...'],
      glass = ['..gGGg..', '.GddddG.', 'gdvhdddg', 'GdvdDddG', 'gdDDDddg', 'GdbbbbdG', '.GddddG.', '..gGgg..'],
      haunted = ['..gGGg..', '.GddddG.', 'gdvdfddg', 'GdvfffdG', 'gdDDfDdg', 'GdbbfbdG', '.GddddG.', '..gGgg..'],
      eagleS = ['.Gg..', 'gGgG.', '.ggg.', '..g..'],
      glassS = ['.gGg.', 'gdhdG', 'Gdvdd', 'gdDdd', 'GdDdd', 'gdbdG', 'GdddG', '.gGg.'],
      hauntedS = ['.gGg.', 'gdhdG', 'Gdfdd', 'gfffd', 'GdfDd', 'gdfdG', 'GdddG', '.gGg.'];
    add('convex-mirror-eagle', {
      f: (c, used) => put(c, [...eagle, ...(used ? haunted : glass)], pal),
      s: (c, used) => put(c, [...eagleS, ...(used ? hauntedS : glassS)], pal),
      sw: 7,
    });
  }
  {
    const pal = {
      g: hex('#8fb0b8'),
      G: hex('#b4ccd0'),
      e: hex('#d8e2de'),
      d: hex('#56727e'),
      m: hex('#a9b8b6'),
      M: hex('#c4d0cc'),
      s: hex('#84908e'),
      x: hex('#5d7f8c'),
    };
    const crest = ['....eG....', '...eGge...', '.eGeggeGe.', 'eGgeGGegGe'],
      frame = (rows) => [
        'GegGgeGgeg',
        'gGeggGgegG',
        ...rows.map((r, j) => ['eg', 'Gg', 'ge', 'eG', 'gG', 'Ge', 'gG', 'eg'][j] + r + ['Ge', 'eg', 'gG', 'ge', 'Gg', 'eg', 'gG', 'Ge'][j]),
        'GgeGgegGge',
        'gGgegGgegg',
      ],
      clear = frame(['dddddd', 'dmmmmm', 'dmMmmm', 'dmMmsm', 'dmmmmm', 'dmmsmm', 'dmmmmm', 'dsmmmm']),
      misted = frame(['dddddd', 'dMMMMM', 'dMMMxM', 'dMMxMM', 'dMxMMM', 'dMxMMM', 'dMMxMM', 'dMMMMM']);
    add('venetian-mirror-etched', {
      f: (c, used) => put(c, [...crest, ...(used ? misted : clear)], pal),
      s: (c, used) => put(c, cols([...crest, ...(used ? misted : clear)], [0, 3, 4, 6, 9]), pal),
      sw: 7,
    });
  }
  {
    const pal = {
      g: hex('#a08238'),
      G: hex('#d0b25c'),
      k: hex('#6e5a2c'),
      d: hex('#3a4650'),
      D: hex('#2c343e'),
      h: hex('#7f9aa2'),
      w: hex('#d8d2c2'),
      F: C.flameLight,
      f: C.flame,
    };
    const lit = { ...pal, d: hex('#5a5648'), D: hex('#463f38'), h: hex('#c8b070'), G: hex('#e4cc78') };
    const front = (on) => [
        on ? 'f...Gk...f' : '....Gk....',
        on ? 'F.gGGgGk.F' : '..gGGgGk..',
        'w..gGGg..w',
        'w.gddddk.w',
        'w.Gd' + (on ? 'Fh' : 'hd') + 'dG.w',
        'ggGdh' + (on ? 'F' : 'D') + 'dGgg',
        '.gkdDDdgk.',
        '...kddk...',
        '...gGgk...',
        '....Gk....',
        '....g.....',
      ],
      side = (on) => [
        '.Gk....',
        'gGk....',
        '.Gk.' + (on ? 'f.f' : '...'),
        'gdg.' + (on ? 'F.F' : '...'),
        'ghg.w.w',
        'g' + (on ? 'F' : 'd') + 'g.w.w',
        'gDgggkg',
        'gdgk.k.',
        '.gk....',
        '.G.....',
        '.g.....',
      ];
    add('girandole-mirror-candles', {
      f: (c, used) => put(c, front(used), used ? lit : pal),
      s: (c, used) => put(c, side(used), used ? lit : pal),
      sw: 9,
    });
  }
  {
    const pal = {
      r: hex('#7a2630'),
      R: hex('#a84450'),
      w: hex('#d8d0b4'),
      y: hex('#c0a04a'),
      p: hex('#b4ccd0'),
      q: hex('#dce6e2'),
      k: hex('#57222c'),
    };
    const lustre = ['RrR', 'rwk', 'qrp', 'prq', 'qrp', 'prp', '.r.', 'Rrk'],
      ringing = ['.RrR.', '.rwk.', 'q.r.p', '.prq.', 'q.r.p', '.prp.', '..r..', '.Rrk.'];
    const specks = [
      [0, 1, hex('#b85048')],
      [5, 0, hex('#c8a84a')],
      [11, 2, hex('#6a98a0')],
      [5, 4, hex('#7a9652')],
      [-1, 6, hex('#c8a84a')],
      [10, 7, hex('#b85048')],
    ];
    add('lustres-glass-prisms-pair', {
      f(c, used) {
        if (!used) return (put(c, lustre, pal), put(c, lustre, pal, 6, 1));
        put(c, ringing, pal, 0, 1);
        put(c, ringing, pal, 5, 1);
        for (const [x, y, col] of specks) c.set(x, y, col);
      },
      u: [3, 1, 3],
      s(c, used) {
        if (!used) return (put(c, lustre, far(pal), 3, 1), put(c, lustre, pal, 1, 2));
        put(c, ringing, far(pal), 2, 1);
        put(c, ringing, pal, 0, 2);
        for (const [x, y, col] of specks.slice(0, 4)) c.set(x > 6 ? 8 : x, y, col);
      },
      sw: 7,
      sh: 11,
      su: [3, 1, 3],
    });
  }

  /* ---------- pub and cottage walls ---------- */
  {
    const dull = { l: P.LEATHERD, L: P.LEATHER, b: hex('#9a7a34'), B: hex('#c0a04a'), Y: hex('#d8bc62') },
      fire = { ...dull, B: hex('#e4cc78'), Y: C.flameLight, b: hex('#c08a3a') };
    const strap = ['.L.', 'BlB', 'bBb', '.l.', '.B.', 'BYb', '.b.', '.L.', 'BlB', '.b.', '.l.', 'bBb', 'bYb', '.l.'],
      edge = ['L.', 'lB', 'lb', 'l.', 'l.', 'lB', 'l.', 'L.', 'lB', 'l.', 'l.', 'lB', 'lb', 'l.'];
    const swing = (j) => Math.round((j * 3) / 13);
    add('horse-brasses-strap', {
      w: 5,
      f: (c, used) => (used ? lean(c, strap, fire, swing) : put(c, strap, dull)),
      u: [0, 0, 3],
      s: (c, used) => (used ? lean(c, edge, fire, swing) : put(c, edge, dull)),
      sw: 4,
      su: [0, 0, 3],
    });
  }
  {
    const pal = { w: hex('#d6dad6'), W: hex('#e2e4dc'), b: hex('#6079a8'), B: hex('#3b5488'), s: P.STEEL, x: hex('#3a3a48') };
    const plate = ['.bWbw.', 'bWwBw.', 'WBwwwb', 'bBbwbw', 'wwbBbb', '.bwbw.'],
      cracked = ['.bWbw.', 'bWwBw.', 'WBwwxb', 'bBxxbw', 'xxbBbb', '.bwbw.'],
      rim = ['.s', 'W.', 'wb', 'bw', 'Wb', 'bw', 'w.'],
      rimX = ['.s', 'W.', 'wb', 'bx', 'xb', 'bw', 'w.'];
    add('blue-willow-wall-plate', {
      f: (c, used) => put(c, used ? cracked : plate, pal),
      s: (c, used) => put(c, used ? rimX : rim, pal),
      sw: 4,
      sh: 9,
    });
  }
};
