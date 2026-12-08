/* Ordinary: decorations, part f — a whirligig and a figurehead, clocks, and pictures on the wall.
 * Pixel art in text nearly throughout; the framed pictures are turned a quarter by squeezing the same art. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing leaning. */
  const lean = (c, lines, pal, off, x = 1, y = 1) => lines.forEach((ln, j) => art(c, x + off(j), y + j, [ln], pal));
  /** A picture in its frame: the art with a border of the letters in `f` put round it (two letters: a carved frame). */
  const framed = (pic, f = 'g') => {
    const w = pic[0].length + 2,
      bar = (k) => Array.from({ length: w }, (_, i) => f[(i + k) % f.length]).join('');
    return [bar(0), ...pic.map((ln, j) => f[(j + 1) % f.length] + ln + f[(j + w) % f.length]), bar(pic.length + 1)];
  };
  /**
   * Text art turned a quarter: squeezed to `wOut` columns, the far (right) side a little shorter, and `depth`
   * columns of the letter `edge` on the near side — the thickness of the frame standing out from the wall.
   */
  const quarter = (c, lines, pal, wOut, o = {}) => {
    const { x = 1, y = 1, taper = 1, depth = 1, edge = 'g' } = o,
      w = lines[0].length,
      h = lines.length;
    for (let i = 0; i < depth; i++) for (let j = 0; j < h; j++) c.set(x + i, y + j, pal[edge]);
    for (let i = 0; i < wOut; i++) {
      const sx = Math.round((i * (w - 1)) / (wOut - 1)),
        t = Math.round((taper * i) / (wOut - 1)),
        hh = h - 2 * t;
      for (let j = 0; j < hh; j++) {
        const col = pal[lines[Math.round((j * (h - 1)) / (hh - 1))][sx]];
        if (col) c.set(x + depth + i, y + t + j, col);
      }
    }
  };
  /** Text art hanging crooked: turned by `ang` degrees about the middle of its top edge, which is put at px, py. */
  const crooked = (c, lines, pal, ang, px, py) => {
    const w = lines[0].length,
      h = lines.length,
      a = (ang * Math.PI) / 180,
      cs = Math.cos(a),
      sn = Math.sin(a);
    for (let dy = -2; dy < h + 4; dy++)
      for (let dx = -w; dx < w; dx++) {
        const sx = Math.round(dx * cs + dy * sn + (w - 1) / 2),
          sy = Math.round(-dx * sn + dy * cs);
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
        const col = pal[lines[sy][sx]];
        if (col) c.set(px + dx, py + dy, col);
      }
  };
  /** A few short strokes in the air: a bell striking. */
  const ting = (c, pts, col = C.bone) => pts.forEach(([x, y]) => c.set(x, y, col));

  /* ---------- out of doors: a whirligig, a figurehead ---------- */
  {
    const pal = {
      R: hex('#a8483c'),
      w: hex('#cfc8b4'),
      h: hex('#3a3238'),
      f: hex('#c79f7c'),
      b: hex('#4a6484'),
      B: hex('#6480a0'),
      t: hex('#6a5a44'),
      s: P.STEEL,
      l: hex('#8a6a44'),
      L: hex('#b0905e'),
      o: hex('#8a7458'),
      O: hex('#a48e70'),
      g: hex('#7c8a68'),
    };
    /* the propeller sits on the end of the bar the little man stands on: its hub is at his feet */
    const blades = ['R......w', '.R....w.', '..R..w..', '...oO...', '..w..R..', '.w....R.', 'w......R'],
      stick = ['o', 'g', 'o', 'o'],
      man = (up) => ['.hh.', '.hh.', '.ff.', up ? 'fBBf' : 'bBBb', up ? 'bssb' : 'bffb', up ? '.bs.' : '.ss.', '.tt.'];
    add('garden-whirligig-windmill', {
      w: 16,
      h: 19,
      // the little man saws on one end of the bar; the four sails turn clear of him on the other
      f(c, used) {
        c.col(5, 9, 17, pal.o);
        c.set(5, 11, pal.g);
        c.set(5, 15, pal.g);
        put(c, ['oOooooo'], pal, 1, 8);
        put(c, man(used), pal, 1, 1);
        put(c, ['lL'], pal, 5, 7);
        if (used) (H.spin(c, 11, 8, 3, pal.w), c.set(11, 8, pal.O));
        else put(c, ['...ww..', '...ww..', 'RRRww..', 'RRRORRR', '..wwRRR', '..ww...', '..ww...'], pal, 8, 5);
      },
      s(c, used) {
        put(
          c,
          used
            ? ['..hh....', '.fhh....', 'f.bb....', 'sbBb....', 's.bb....', '..tt....', 'lLt.t...', 'oOoooooo']
            : ['..hh....', '.fhh....', '..bb....', '.bBb....', 'fbbb...R', 's.tt...R', 'lLt.t..R', 'oOoooooo', '.......w', '.......w', '.......w'],
          pal,
        );
        if (used) for (let y = 4; y <= 12; y++) for (let x = 7; x <= 8; x++) if ((x + y) % 2) c.set(x, y, pal.w);
        put(c, stick, pal, 4, 9);
        c.col(4, 13, 14, pal.o);
      },
      sw: 10,
      sh: 16,
    });
  }
  {
    const pal = {
      h: hex('#5a4028'),
      H: hex('#7a5a36'),
      f: hex('#c8aa8c'),
      F: hex('#d8bea0'),
      e: hex('#2e2a34'),
      m: hex('#9a4a44'),
      w: hex('#bcb8a8'),
      W: hex('#d2cec0'),
      d: hex('#96948a'),
      g: C.gold,
      G: L(C.gold),
      o: hex('#8a7a62'),
      O: hex('#a49478'),
      r: hex('#8a4a2a'),
      R: hex('#a86238'),
    };
    const front = [
        '.....hHHh.....',
        '....hHHHHh....',
        '....hFFffh....',
        '....hefefh....',
        '....hFfffh....',
        '.....fmmfh....',
        '....hhffhh....',
        '...wWWffWWw...',
        '..wWWwwwwwWd..',
        '..wWffwwffwd..',
        '..wWwffffwwd..',
        '..wwWwwwwwdd..',
        '...wWwwwwwd...',
        '...wWWwwWwd...',
        '...wWwwwwwd...',
        '...wwWwwWwd...',
        '..wwWwwwwWwd..',
        '..wWwwWWwwwd..',
        '.wwWwwWwwWwwd.',
        '.gGggGGggGggg.',
        '.oOoooooooooo.',
        'oOOooooooooooo',
      ],
      side = [
        '...hHHh.....',
        '..hHHHhh....',
        '..FfhHhh....',
        '.Fefhhhh....',
        'Ffffhhhh....',
        '.fmfhhh.....',
        '..ffhhh.....',
        '..wWWwhh....',
        '.wWWWwwh....',
        '.ffWwwww....',
        '.wffwwwd....',
        '..wWwwwwd...',
        '..wWWwwwd...',
        '...wWwwwwd..',
        '...wWWwwwd..',
        '....wWwwwwd.',
        '....wWWwwwd.',
        '.....wWwwwwd',
        '.....wwWwwwd',
        '....gGggGggg',
        '....oOoooooo',
        '...oOOoooooo',
      ];
    add('ship-figurehead-woman', {
      f(c, used) {
        put(c, front, pal);
        c.speckle(3, 8, 13, 19, pal.o, 9, 3); // the paint flaking off
        if (!used) return;
        for (const x of [6, 8]) {
          c.col(x, 5, 7, pal.r);
          c.col(x, 8, x === 6 ? 14 : 12, pal.R);
        }
        c.set(5, 15, pal.r);
        c.set(9, 13, pal.r);
      },
      s(c, used) {
        put(c, side, pal);
        c.speckle(2, 8, 12, 19, pal.o, 9, 5);
        if (!used) return;
        c.col(3, 5, 6, pal.r);
        c.col(3, 7, 9, pal.R);
        c.col(4, 10, 14, pal.R);
        c.set(5, 15, pal.r);
      },
      sw: 14,
    });
  }

  /* ---------- clocks ---------- */
  {
    const pal = {
      b: C.brass,
      B: hex('#c8a850'),
      w: hex('#d8d4c4'),
      k: hex('#3a3238'),
      g: C.glass,
      G: C.glassLight,
      y: hex('#b89440'),
      d: D(C.brass),
    };
    add('carriage-clock-brass', {
      f(c, used) {
        put(c, ['.bB.', 'BBBb', 'Bwkb', 'Bkwb', 'BgGb', 'bbbd'], pal);
        if (used)
          ting(c, [
            [-1, 0],
            [0, -1],
            [6, 0],
            [5, -1],
          ]);
      },
      u: [2, 2, 2],
      s(c, used) {
        put(c, ['.bB.', 'BBBb', 'BGyb', 'Bygb', 'Bgyb', 'bbbd'], pal);
        if (used) {
          c.set(2, 3, pal.g); // the wheels have moved on
          c.set(3, 3, pal.y);
          ting(c, [
            [-1, 0],
            [0, -1],
            [6, 0],
            [5, -1],
          ]);
        }
      },
      su: [2, 2, 2],
    });
  }
  {
    const pal = {
      G: blend(C.glassLight, C.white, 0.4),
      g: C.glass,
      n: hex('#3a4a54'),
      y: C.brass,
      Y: hex('#c8a850'),
      w: hex('#d8d4c4'),
      o: P.MAHOGANY,
      O: L(P.MAHOGANY),
    };
    const run = (used) => [
      '..Gg..',
      '.Gnng.',
      'GnyYng',
      'GyYwyg',
      'Gnyyng',
      used ? 'GYnyng' : 'GnyYng',
      used ? 'GnyYng' : 'GYnyng',
      used ? 'Gynnng' : 'Gnnyng',
      used ? 'GYnnng' : 'GnnnYg',
      'oOOooo',
    ];
    const sideRun = (used) => [
      '.Gg.',
      'Gnng',
      'Gyng',
      'GYyg',
      'Gyng',
      used ? 'GnYg' : 'GYng',
      used ? 'GYng' : 'GnYg',
      'Gyng',
      used ? 'GnYg' : 'GYng',
      'oOoo',
    ];
    add('skeleton-clock-dome', { f: (c, used) => put(c, run(used), pal), s: (c, used) => put(c, sideRun(used), pal), sw: 6 });
  }
  {
    const pal = {
      d: hex('#4a3224'),
      D: hex('#63432e'),
      n: hex('#33221a'),
      l: hex('#4a5e36'),
      L: hex('#62783e'),
      w: hex('#cfc8b0'),
      k: hex('#2a2228'),
      c: hex('#8a8474'),
      p: hex('#6a4a2c'),
      P: hex('#86603a'),
      b: hex('#c8b88a'),
      B: hex('#a8483c'),
      y: hex('#c89a3a'),
    };
    const house = (door) => [
        '...DD...',
        '..lDDL..',
        '.lDddDL.',
        'LDddddDl',
        '.d' + door + 'd.',
        '.d' + door + 'd.',
        '.dDwwDd.',
        '.dwkwwd.',
        '.dDwkDd.',
        '.lLddLl.',
        '.c....c.',
        '.c....c.',
        '.p....c.',
        '.P....p.',
      ],
      houseSide = [
        '....D.',
        '...Dd.',
        '..Ddd.',
        '.Dddd.',
        'Ddddd.',
        '.wdddn',
        '.wdddn',
        '.wdddn',
        '.wdddn',
        '.Ldddn',
        '..c...',
        '..c...',
        '..p.c.',
        '..P.p.',
      ];
    add('cuckoo-clock-chalet', {
      f(c, used) {
        put(c, house(used ? 'nnnn' : 'DnnD'), pal);
        put(c, ['.b.', 'bbb'], pal, 4, 0); // the carved bird on the ridge
        (c.clear(4, 1), c.clear(6, 1));
        (c.set(4, 1, pal.D), c.set(6, 1, pal.D));
        if (used) put(c, ['nbbn', 'byyb'], pal, 3, 5); // the cuckoo out, beak wide
      },
      s(c, used) {
        put(c, houseSide, pal, 2, 1);
        c.set(5, 0, pal.b);
        if (used) put(c, ['.b.', 'ybn', '..n'], pal, -1, 5);
      },
      sw: 9,
      su: [2, 0, 0],
    });
  }
  {
    const brass = hex('#b08c3c'),
      tip = hex('#d8bc5a'),
      dial = hex('#cfc8b0');
    const rays = (c, cx, cy, sq) => {
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6,
          r = k % 2 ? 4.4 : 5.7,
          bent = k === 3 || k === 8 ? 0.22 : 0; // two rods knocked out of true
        const x1 = cx + Math.cos(a + bent) * r * sq,
          y1 = cy + Math.sin(a + bent) * r;
        c.line(cx + Math.cos(a) * 1.5 * sq, cy + Math.sin(a) * 1.5, x1, y1, k % 2 ? D(brass) : brass);
        c.set(x1, y1, tip);
      }
    };
    add('sunburst-wall-clock', {
      f(c, used) {
        rays(c, 6.5, 6.5, 1);
        c.oval(5, 5, 8, 8, dial);
        (c.set(5, 6, D(dial)), c.set(8, 7, D(dial)));
        if (!used) {
          c.set(6, 6, K);
          c.set(7, 7, K);
          return;
        }
        c.dither(5, 5, 8, 8, hex('#6a6470')); // the hands a blur
        H.motion(c, [
          [2, 3, 3, 2],
          [10, 11, 11, 10],
        ]);
      },
      s(c, used) {
        rays(c, 2.5, 6.5, 0.32);
        c.col(3, 5, 8, brass);
        c.col(2, 5, 8, used ? hex('#8a8690') : dial);
        if (used) (c.set(2, 6, dial), c.set(2, 8, dial));
      },
      sw: 6,
    });
  }
  {
    const pal = { k: P.BLACKP, K: hex('#4a4852'), e: hex('#d8d4c0'), p: K, r: hex('#a8443c'), w: hex('#cfc8b0'), h: hex('#5a5862') };
    const cat = (used) => [
      'k..k',
      'kKkk',
      used ? 'epep' : 'pepe',
      'kkkk',
      '.rr.',
      'kKkk',
      'kwwk',
      'kwhk',
      'kkkk',
      '.kk.',
      used ? '..k.' : '.k..',
      used ? '...k' : 'k...',
    ];
    add('cat-clock-tail-eyes', {
      f: (c, used) => put(c, cat(used), pal),
      s(c, used) {
        put(c, ['k.', 'kk', 'ek', 'kk', 'r.', 'Kk', 'wk', 'wk', 'kk', 'k.'], pal);
        put(c, used ? ['.k', '.k'] : ['k.', 'k.'], pal, 1, 11);
      },
      sw: 4,
    });
  }
  {
    const pal = {
      w: P.WALNUT,
      W: hex('#7a5a40'),
      d: hex('#40291c'),
      s: hex('#b8b8b0'),
      S: hex('#d4d4cc'),
      k: hex('#2a2228'),
      y: hex('#c8a850'),
      b: C.brass,
    };
    add('napoleon-hat-mantel-clock', {
      f(c, used) {
        put(c, ['...WWWW...', '..WsSsSw..', used ? '.WwskSsww.' : '.WwskkSww.', used ? 'WWwsysswww' : 'WWwsSsswww', 'dddddddddd'], pal);
        if (used)
          ting(c, [
            [2, 0],
            [1, 1],
            [9, 0],
            [10, 1],
            [5, -1],
          ]);
      },
      u: [0, 2, 0],
      s(c, used) {
        put(c, ['.WW.', 'sWww', 'sWww', 'sWww', 'dddd'], pal, 2, 1);
        if (used) {
          c.set(1, 4, pal.y); // the key standing in the dial
          c.set(0, 4, pal.y);
          c.set(0, 3, pal.b);
          ting(c, [
            [3, -1],
            [5, -1],
          ]);
        }
      },
      sw: 7,
      su: [1, 2, 0],
    });
  }
};
