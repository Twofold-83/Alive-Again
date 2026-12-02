/* Ordinary: decorations, part k — the last of them: a candle sconce; what the year's feasts hang up (an Advent
 * wreath, paper chains, mistletoe, cards on a string, the angel off the tree, a cardboard skeleton, a honeycomb
 * bell, a May garland, an Easter tree, a crib); and collections under glass (birds' eggs, a pike, a sailor's
 * valentine, souvenir spoons).
 * Pixel art in text nearly throughout. Light, smoke and what is falling go on after the outline (see soft()), so
 * that they do not get a dark line of their own. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing leaning or swinging. */
  const lean = (c, lines, pal, off, x = 1, y = 1) => lines.forEach((ln, j) => art(c, x + off(j), y + j, [ln], pal));
  /** Change single letters of text art: [[col, row, letter], ...]. */
  const patch = (lines, ch) => {
    const g = lines.map((l) => l.split(''));
    for (const [x, y, k] of ch) g[y][x] = k;
    return g.map((r) => r.join(''));
  };
  /** Shade and outline now, then draw(): light, smoke and falling bits that must not get an outline. */
  const soft = (c, draw) => {
    c.shade();
    c.outline();
    draw();
    return false;
  };
  /** Single pixels [x, y, x, y, ...] of one colour. */
  const dots = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) c.set(pts[i], pts[i + 1], col);
  };
  /** A soft halo: every free or outline pixel next to (x, y), in a dim warm colour (use it inside soft()). */
  const halo = (c, x, y, col, r = 1) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (Math.abs(dx) + Math.abs(dy) <= r && (!c.get(x + dx, y + dy) || c.get(x + dx, y + dy) === K)) c.set(x + dx, y + dy, col);
  };
  /** How far a string of n pixels, pinned at both ends, hangs down at x. */
  const sagAt = (n, deep) => (x) => Math.round(deep * (1 - ((x - (n - 1) / 2) / ((n - 1) / 2)) ** 2));
  const WARM = hex('#8a6e34'),
    SMOKE = C.ash,
    FLAME = C.flame,
    FLAMEL = C.flameLight;

  /* ---------- a candle on the wall ---------- */
  {
    const pal = {
        G: hex('#a8873a'),
        g: hex('#7c6228'),
        Y: hex('#cdb058'),
        b: hex('#8a6c2e'),
        B: hex('#b8963a'),
        W: hex('#d8d0b4'),
        w: hex('#b4ac92'),
        k: hex('#3a3028'),
      },
      lit = { ...pal, G: hex('#cdb058'), Y: hex('#ecdc8c'), g: hex('#a8873a'), k: FLAME, f: FLAMEL };
    const front = (on) => [on ? '.GfG.' : '.GYG.', 'GYkGg', 'GYWGg', 'GGWgg', '.gWg.', '..w..', '.bBb.', '..b..'],
      side = (on) => [on ? '.f.Gg' : '...Gg', '.k.Yg', '.W.Yg', '.W.Gg', '.W.Gg', '.w..g', 'bBbbg', '.b...'];
    add('sconce-brass-candle-wall', {
      w: 7,
      h: 10,
      f(c, used) {
        put(c, front(used), used ? lit : pal);
        if (used) return soft(c, () => dots(c, WARM, [0, 2, 0, 3, 6, 2, 6, 3, 2, 0, 3, 0, 4, 0]));
      },
      s(c, used) {
        put(c, side(used), used ? lit : pal);
        if (used) return soft(c, () => dots(c, WARM, [1, 1, 3, 1, 2, 0, 4, 0, 5, 0]));
      },
      sw: 7,
    });
  }

  /* ---------- Advent and Christmas ---------- */
  {
    const pal = {
      g: hex('#34503a'),
      G: hex('#4f6b3c'),
      d: hex('#26402e'),
      i: hex('#d8d0b4'),
      I: hex('#b4ac92'),
      p: hex('#6a4878'),
      q: hex('#8a6498'),
      r: hex('#b06a80'),
      R: hex('#c88a9a'),
      k: hex('#3a3028'),
    };
    const green = ['gGgGdGGgGdgGgGg', 'GqpGgGgdGgGgRrG', 'gGpdGgGgGdGgrgG', '.gdGgdGgGgdGgd.'];
    /* the four candles, four pixels apart so that the table shows between them: how tall each still is */
    const wreath = (c, tall, lit, oy = 0) => {
      put(c, green, pal, 1, 5 + oy);
      [2, 6, 10, 14].forEach((x, n) => {
        const h = tall[n],
          y = 4 + oy;
        for (let j = 0; j < h; j++) c.set(x, y - j, j === h - 1 && h > 1 ? pal.i : pal.I);
        if (lit[n]) (c.set(x, y - h, FLAME), c.set(x, y - h - 1, FLAMEL));
        else if (lit.length) c.set(x, y - h, pal.k); // a burnt wick
      });
    };
    add('advent-wreath-candles', {
      w: 17,
      h: 10,
      f(c, used) {
        if (!used) return wreath(c, [4, 4, 4, 4], []);
        wreath(c, [4, 3, 4, 1], [1, 1, 1, 0], 2); // two rows more above, for the flames
        return soft(c, () => dots(c, SMOKE, [14, 4, 15, 3, 14, 2, 15, 1]));
      },
      us: [17, 12],
    });
  }
  {
    const TONES = ['#a85a52', '#5e7a54', '#c0a050', '#5a7690', '#b88a98'].map((t) => hex(t));
    /* a loop of paper seen flat (3 x 3 with its hole, 2 wide when turned, 2 high when lying), and one seen edge-on */
    const loop = (c, x, y, col, w = 3, h = 3) => {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) if (!(w === 3 && h === 3 && i === 1 && j === 1)) c.set(x + i, y + j, j === 0 ? L(col) : col);
    };
    /* a swag of n pixels sagging `deep`; the last loop but one is torn and hangs open */
    const swag = (c, n, deep, wide) => {
      const sag = sagAt(n, deep),
        lw = wide ? 3 : 2;
      for (let x = 0, i = 0; x < n; i++) {
        const flat = i % 2 === 1,
          w = Math.min(flat ? lw : 1, n - x),
          col = TONES[i % 5],
          y = 1 + sag(x + (w >> 1));
        if (!flat) c.col(1 + x, y, y + 2, D(col));
        else if (x + lw >= n - 2) {
          c.row(y, 1 + x, x + w, L(col)); // torn: the top of the loop, and its strip hanging down
          c.col(1 + x, y + 1, y + 4, col);
        } else loop(c, 1 + x, y, col, w);
        x += w;
      }
    };
    /* the same chain let go at one end: straight down from its pin, the rest in a heap on the floor */
    const fallen = (c, rows, lie, wide) => {
      const lw = wide ? 3 : 2;
      let i = 0;
      for (let y = 0; y < rows - 2; i++) {
        const flat = i % 2 === 1,
          h = Math.min(flat ? 3 : 1, rows - 2 - y),
          col = TONES[i % 5];
        if (flat) loop(c, 1, 1 + y, col, lw, h === 3 ? 3 : h);
        else c.row(1 + y, 1, lw, D(col));
        y += h;
      }
      for (let x = 0; x < lie; i++) {
        const flat = i % 2 === 1,
          w = Math.min(flat ? lw : 1, lie - x),
          col = TONES[i % 5],
          up = x > 3 && x < 8 ? 1 : 0; // a loop of it lying over the rest
        if (flat) loop(c, 1 + x, rows - 1 - up, col, w, 2);
        else c.col(1 + x, rows - 1 - up, rows - up, D(col));
        if (up) c.row(rows, 1 + x, x + w, D(TONES[(i + 2) % 5]));
        x += w;
      }
    };
    add('paper-chains-christmas', {
      f: (c, used) => (used ? fallen(c, 24, 11, true) : swag(c, 26, 3, true)),
      us: [13, 26],
      /* turned: three loops in a deep sag, a link edge-on between each two */
      s(c, used) {
        if (used) return fallen(c, 24, 5, true);
        loop(c, 1, 1, TONES[1]);
        c.col(4, 3, 4, D(TONES[2]));
        loop(c, 5, 4, TONES[3]);
        c.col(8, 3, 4, D(TONES[4]));
        loop(c, 9, 1, TONES[0]);
      },
      sw: 13,
      sh: 9,
      sus: [9, 26],
    });
  }
  {
    const pal = { r: hex('#8e3a36'), R: hex('#b3524a'), y: hex('#7a7a44'), g: hex('#5a7048'), G: hex('#7c9258'), w: hex('#dcdccc') },
      brown = { ...pal, g: hex('#6a5a38'), G: hex('#8a7a48'), y: hex('#6a5434') };
    const bunch = ['Rr.Rr', '.rRr.', '..y..', '.Gyg.', 'GgwGg', 'Gwg.w', 'g..G.'],
      bare = patch(bunch, [
        [2, 4, 'g'],
        [4, 5, 'g'],
      ]);
    add('mistletoe-bunch-ribbon', {
      w: 7,
      f(c, used) {
        put(c, used ? bare : bunch, used ? brown : pal);
        if (used) return soft(c, () => dots(c, pal.w, [3, 9, 5, 11, 2, 12]));
      },
      us: [7, 14],
    });
  }
  {
    const pal = {
      t: hex('#a89a78'),
      c: hex('#d6ceb8'),
      C: hex('#b4ac96'),
      n: hex('#3e4c66'),
      w: hex('#dcdcd4'),
      b: hex('#6a4e36'),
      R: hex('#b4483a'),
      s: hex('#77747a'),
      y: hex('#d2b85c'),
      g: hex('#3e5a40'),
      k: hex('#26222a'),
      r: hex('#8e3a36'),
      a: hex('#9ab0b8'),
    };
    /* a church in the snow, a robin, the black-edged one, a fir tree, a star over snow */
    const cards = [
      ['nsn', 'nsw', 'sys', 'www'],
      ['aaaa', 'abaa', 'bRaw', 'wwww'],
      ['kkk', 'kck', 'kck', 'kkk'],
      ['rgr', 'rgr', 'ggg', 'rbr'],
      ['nnn', 'nyn', 'nnn', 'www'],
    ];
    const row = (c, used) => {
      const sag = sagAt(22, 1);
      for (let x = 0; x < 22; x++) c.set(1 + x, 1 + sag(x), pal.t);
      let x = 1;
      cards.forEach((card, n) => {
        if (!(used && n === 3)) put(c, card, pal, 1 + x, 1 + sag(x + 1));
        x += card[0].length + 1;
      });
      if (used) (c.row(10, 14, 17, pal.c), c.set(17, 10, pal.C)); // face down on the floor beneath its place
    };
    const turned = (c, used) => {
      const sag = sagAt(9, 1);
      for (let x = 0; x < 9; x++) c.set(1 + x, 1 + sag(x), pal.t);
      cards.forEach((card, n) => {
        if (used && n === 3) return;
        const x = n * 2;
        card.forEach((ln, j) => c.set(1 + x, 1 + sag(x) + j, pal[ln[1]]));
      });
      if (used) c.row(10, 6, 7, pal.c);
    };
    add('christmas-cards-on-string', { f: row, us: [24, 12], s: turned, sw: 11, sus: [11, 12] });
  }
  {
    const pal = {
      h: hex('#b89a50'),
      H: hex('#d2b870'),
      F: hex('#dcc8b0'),
      p: hex('#c89a94'),
      f: hex('#c8b098'),
      G: hex('#b8963a'),
      g: hex('#8a6e2a'),
      W: hex('#d8d6cc'),
      w: hex('#b4b2ac'),
      e: hex('#3a3440'),
    };
    const front = ['.hHh.', '.pFp.', 'GfWfG', 'GgWgG', '.WWw.', '.WWw.', 'WWWww'],
      side = ['.Hh.', '.Fhh', 'fWwG', '.WwG', '.WwG', 'WWw.', 'WWww'],
      tilt = (j) => (j < 1 ? 3 : j < 2 ? 2 : j < 4 ? 1 : 0);
    add('tree-topper-angel', {
      w: 7,
      f: (c, used) => (used ? lean(c, front, pal, tilt) : put(c, front, pal)),
      u: [0, 0, 3],
      s: (c, used) => (used ? lean(c, side, pal, tilt) : put(c, side, pal)),
      sw: 6,
      su: [0, 0, 3],
    });
  }

  /* ---------- Hallowe'en, a wedding ---------- */
  {
    const pal = { W: hex('#d8d6c8'), w: hex('#b0aea2'), e: hex('#26222a'), k: hex('#34303a'), b: hex('#b8963a') };
    const still = [
        '..WWW..',
        '..eWe..',
        '...w...',
        '.bWWWb.',
        'W.kWk.W',
        'W.WWW.W',
        'W..W..W',
        'w.bWb.w',
        '..W.W..',
        '..W.W..',
        '..b.b..',
        '..W..W.',
        '..W...W',
        '.WW...w',
      ],
      dance = [
        '...WWW..w',
        '...eWe..W',
        '....w..W.',
        '..bWWWb..',
        '.W.kWk...',
        'W..WWW...',
        'w...W....',
        '...bWb...',
        '..W..W...',
        '.W....W..',
        'b.....b..',
        '.W....W..',
        '..W...W..',
        '..w...WW.',
      ],
      thin = ['.WW.', '.eW.', '.w..', 'bWb.', 'WkW.', 'WWW.', '.W..', 'bWb.', 'W.W.', 'W.W.', 'b.b.', 'W..W', 'W..W', 'W..w'],
      thinDance = [
        '..WW.w',
        '..eW.W',
        '..w.W.',
        '.bWb..',
        'W.kW..',
        'W.WW..',
        '..W...',
        '.bWb..',
        '.W.W..',
        'W...W.',
        'b...b.',
        '.W..W.',
        '.W..W.',
        '.w..WW',
      ];
    add('paper-skeleton-halloween', {
      w: 9,
      f: (c, used) => put(c, used ? dance : still, pal),
      us: [11, 16],
      s: (c, used) => put(c, used ? thinDance : thin, pal),
      sw: 6,
      sus: [8, 16],
    });
  }
  {
    const pal = { s: hex('#a89a78'), r: hex('#b06a66'), R: hex('#c88a84'), d: hex('#96524e'), c: hex('#c8b8a4'), C: hex('#dccdb8') };
    const open = ['...s...', '..rRr..', '.rRrRr.', '.RrRrR.', '.rRrRr.', 'rRrRrRr', 'RrRrRrR', 'dRdrdRd'],
      shut = ['...s', '..Cr', '.Ccr', '.Ccr', '.Ccr', 'CCcr', 'Cccr', 'cccd'];
    add('paper-honeycomb-bell', { w: 9, f: (c, used) => put(c, used ? shut : open, pal), us: [6, 10] });
  }

  /* ---------- May Day, Easter, the crib ---------- */
  {
    const pal = {
      g: hex('#3e5a40'),
      G: hex('#5e7a48'),
      p: hex('#c08a98'),
      w: hex('#dcd6c6'),
      y: hex('#c8a850'),
      r: hex('#a85a52'),
      b: hex('#5a7690'),
      c: hex('#d0c8a8'),
    };
    /* one hoop a ring, the other edge-on down its middle, wide enough apart to see through; turned a quarter the
       two lie over each other as one narrow ring */
    const hoops = [
        '...gGpGg...',
        '.wG..g..Gy.',
        '.g...G...g.',
        'G....g....p',
        'g....y....G',
        'p....G....g',
        'G....g....w',
        'g....G....G',
        '.G...p...g.',
        '.yg..G..Gg.',
        '...GgGwg...',
      ],
      hang = ['...r.b.c.p...', '...r.b.c.p...', '..r..b.c..p..', '..r..b..c.p..'],
      fly = ['.....rbcp.......', '......b.c.pp....', '......rb.c..pp..', '.......rr.cc...p', '.........r..c...'],
      turned = ['..gGpg..', '.wG..Gy.', '.g....g.', 'G......p', 'g......G', 'p......g', 'G......w', 'g......G', '.G....g.', '.yg..Gg.', '..GpGg..'],
      hangT = ['..r.b.c..', '..r.b.c..', '.r..b..c.', '.r..b..c.'],
      flyT = ['...rbc......', '....b.cc....', '....rb..cc..', '.....rr...c.'];
    add('may-garland-hoop', {
      w: 13,
      h: 17,
      f(c, used) {
        put(c, hoops, pal);
        put(c, used ? fly : hang, pal, 0, 12);
      },
      u: [0, 0, 4],
      s(c, used) {
        put(c, turned, pal);
        put(c, used ? flyT : hangT, pal, 0, 12);
      },
      sw: 10,
      su: [0, 0, 3],
    });
  }
  {
    const pal = {
      t: hex('#8a6a48'),
      b: hex('#8fb0c0'),
      B: hex('#6e90a4'),
      p: hex('#c89aa4'),
      P: hex('#a87a88'),
      y: hex('#e0cc80'),
      Y: hex('#b8a25a'),
      j: hex('#c4b89c'),
      J: hex('#dcd2b8'),
      s: hex('#56687a'),
      h: hex('#a89c80'),
      x: hex('#e4dfd0'),
    };
    /* three twigs far enough apart to see between them; a blue egg, a pink one, and a yellow one low on the left */
    const tree = [
        't...t...t',
        't...t...t',
        'bt..t..tp',
        'Bt..t..tP',
        '..t.t.t..',
        '..yttt...',
        '..Y.t....',
        '...jJj...',
        '..jJJjjh.',
        '..JJjjjh.',
        '..jsssj..',
        '...jjj...',
      ],
      side = ['t..t..t', 't..t.t.', 'bt.t.tp', 'Bt.tt.P', '..tt...', '.y.t...', '.Y.t...', '..jJj..', '.jJhjj.', '.JJhjj.', '.jsssj.', '..jjj..'];
    add('easter-egg-tree-twigs', {
      w: 11,
      f(c, used) {
        if (!used) return put(c, tree, pal);
        put(
          c,
          patch(tree, [
            [2, 5, '.'],
            [2, 6, '.'],
          ]),
          pal,
        );
        dots(c, pal.y, [10, 12, 13, 12]); // the shell in pieces on the floor
        dots(c, pal.x, [11, 12]);
      },
      u: [0, 0, 4],
      s(c, used) {
        if (!used) return put(c, side, pal);
        put(
          c,
          patch(side, [
            [1, 5, '.'],
            [1, 6, '.'],
          ]),
          pal,
        );
        dots(c, pal.y, [8, 12, 11, 12]);
        dots(c, pal.x, [9, 12]);
      },
      sw: 9,
      su: [0, 0, 4],
    });
  }
  {
    const pal = {
        y: hex('#e0cc78'),
        i: hex('#5a5048'),
        s: hex('#a8904e'),
        S: hex('#c0a85c'),
        p: hex('#6b4630'),
        k: hex('#33261e'),
        F: hex('#d0b494'),
        b: hex('#4a5e80'),
        B: hex('#5e7494'),
        j: hex('#7a4a34'),
        J: hex('#96603e'),
        o: hex('#8a5a38'),
        d: hex('#84828a'),
        w: hex('#dcd6c6'),
        f: hex('#c8a888'),
        m: hex('#7a5a36'),
        z: hex('#c8b060'),
        e: hex('#7a5a36'),
        E: hex('#94714a'),
        I: hex('#d8d0b4'),
        L: hex('#a8844a'),
      },
      lit = { ...pal, k: hex('#5e4630'), y: hex('#f4e8a0') };
    const stable = [
        '.......y......',
        '.......i......',
        '...sSsSSsSs...',
        '.sSsSsSsSsSsS.',
        '.pbFkkokdkFjp.',
        '.pbBkkwfkkjJp.',
        '.pBBkzmmzkJJp.',
        'EeEeEeEeEeEeEe',
      ],
      end = (on) => [
        '....y....',
        '....i....',
        '...sSs...',
        '.sSsSsSs.',
        on ? '.pFkLFkp.' : '.pFkkFkp.',
        '.pbkwJkp.',
        on ? '.pBLmJLp.' : '.pBkmJkp.',
        'EeEeEeEeE',
      ];
    const candle = (c, x) => {
      c.col(x, 7, 8, pal.I);
      c.set(x, 6, FLAME);
      c.set(x, 5, FLAMEL);
    };
    add('nativity-crib-figures', {
      f(c, used) {
        put(c, stable, used ? lit : pal);
        if (used) candle(c, 17);
      },
      h: 10,
      us: [19, 10],
      s(c, used) {
        put(c, end(used), used ? lit : pal, used ? 4 : 1);
        if (used) candle(c, 2);
      },
      sw: 11,
      sus: [14, 10],
    });
  }

  /* ---------- collections under glass ---------- */
  {
    const pal = {
      F: hex('#94714a'),
      f: hex('#59402e'),
      d: hex('#6b4e34'),
      c: hex('#dcdacc'),
      C: hex('#b8b6aa'),
      b: hex('#7fa4b0'),
      B: hex('#7494a0'),
      n: hex('#9a6a48'),
      N: hex('#7a5038'),
      w: hex('#c8a878'),
      W: hex('#a88a5e'),
      g: hex('#8a9468'),
      G: hex('#6e784e'),
      s: hex('#a8a49c'),
      S: hex('#86827c'),
      k: hex('#1e1620'),
    };
    const tray = ['FFFFFFFFFFF', 'Fcccccccccf', 'Fcbcncwcgcf', 'FcCcCcCcCcf', 'Fcwcgcbcncf', 'FcCcCcCcCcf', 'fffffffffff'],
      side = ['dFFFFFF', 'dFccccf', 'dFcbcwf', 'dFcCcCf', 'dFcncgf', 'dFcCcCf', 'dffffff'];
    add('bird-eggs-collection-tray', {
      w: 13,
      h: 9,
      f: (c, used) =>
        put(
          c,
          used
            ? patch(tray, [
                [5, 4, 'k'],
                [5, 5, 'k'],
                [6, 5, 'k'],
                [4, 4, 'b'],
                [6, 3, 'b'],
              ])
            : tray,
          pal,
        ),
      s: (c, used) =>
        put(
          c,
          used
            ? patch(side, [
                [3, 4, 'k'],
                [3, 5, 'k'],
                [4, 5, 'k'],
                [2, 4, 'n'],
                [4, 3, 'n'],
              ])
            : side,
          pal,
        ),
      sw: 9,
    });
  }
  {
    const pal = {
        K: hex('#5a4434'),
        k: hex('#3a2c26'),
        A: hex('#a0b4a8'),
        a: hex('#8a9f98'),
        g: hex('#5e7a48'),
        G: hex('#3e4a30'),
        o: hex('#66703c'),
        O: hex('#a0a05c'),
        b: hex('#c8c4a0'),
        e: hex('#b89038'),
        r: hex('#8a3a34'),
        f: hex('#8a5a38'),
        T: hex('#5a5030'),
        s: hex('#a89a70'),
        y: hex('#c8a850'),
        w: hex('#d8d0b4'),
        x: hex('#d0dcd8'),
      },
      glint = { ...pal, e: hex('#f0e8b0') };
    const fish = [
        'KKKKKKKKKKKKKKKKKKKK',
        'kAAAAAAAAAAAAffAAgAk',
        'kaaaGGGGGGGGGGGaaTak',
        'kGGeoOoOooOoOooGTgak',
        'kaarGbbbbbbbbbGaaTak',
        'ksGGssyysyysyfssgssk',
        'kkkkkkkkkkkkkkkkkkkk',
      ],
      jaws = ['KKKKKKK', 'kaGGGak', 'kGeGeGk', 'kGwrwGk', 'kGrrrGk', 'ksGwGsk', 'kkkkkkk'];
    add('mounted-pike-glass-case', {
      f(c, used) {
        put(c, fish, used ? glint : pal);
        if (used) dots(c, pal.x, [12, 2, 11, 3, 11, 4, 10, 5, 9, 6, 12, 4, 13, 5]);
      },
      s(c, used) {
        put(c, jaws, used ? glint : pal);
        if (used) dots(c, pal.x, [6, 2, 6, 3, 6, 4, 5, 5, 6, 6]);
      },
      sw: 9,
    });
  }
  {
    const pal = {
      f: hex('#6a4630'),
      F: hex('#8c6240'),
      w: hex('#dcd6c6'),
      p: hex('#c8a09c'),
      r: hex('#a86870'),
      s: hex('#c8b890'),
      d: hex('#4a3c44'),
      x: hex('#9ebcc2'),
      X: hex('#c8d8d8'),
    };
    const shells = ['..FFFFF..', '.FwpspwF.', 'Fwpwwwpwf', 'Fpwrwrwpf', 'Fswrrrwsf', 'Fpwwrwwpf', 'Fwpwwwpwf', '.fwpspwf.', '..fffff..'],
      loose = ['..FFFFF..', '.FwddpdF.', 'Fdpwdwdwf', 'Fpdrwddpf', 'Fdwdrrwdf', 'Fpwwrdwsf', 'Fwpswrpwf', '.fpwprsf.', '..fffff..'],
      lid = ['.FF', 'Fxf', 'FXf', 'Fxf', 'Fxf', 'FXf', 'Fxf', 'Fxf', '.ff'],
      edge = ['..fff.', '.Ffwpf', 'Ffwpwf', 'Ffprwf', 'Ffwrrf', 'Ffpwwf', 'Ffwpwf', '.Ffwpf', '..fff.'],
      edgeLoose = ['..fff.', '.Ffdpf', 'Ffwddf', 'Ffdrwf', 'Ffwdrf', 'Ffpwdf', 'Ffwprf', '.Ffswf', '..fff.'],
      lidOut = ['..FF', '.Fxf', 'FxXf', 'Fxxf', 'FXxf', 'Fxxf', 'FxXf', '.Fxf', '..ff'];
    add('shell-box-sailors-valentine', {
      w: 11,
      h: 11,
      f(c, used) {
        if (!used) return put(c, shells, pal);
        put(c, lid, pal);
        put(c, loose, pal, 4);
        return soft(c, () => (dots(c, pal.w, [6, 12, 10, 11]), dots(c, pal.p, [8, 12, 11, 12]), dots(c, pal.s, [7, 11])));
      },
      us: [14, 14],
      s(c, used) {
        if (!used) return put(c, edge, pal);
        put(c, lidOut, pal);
        put(c, edgeLoose, pal, 5);
        return soft(c, () => (dots(c, pal.w, [7, 12, 9, 11]), dots(c, pal.p, [8, 12])));
      },
      sw: 8,
      sus: [12, 14],
    });
  }
  {
    const pal = {
      w: hex('#7a5a36'),
      W: hex('#94714a'),
      d: hex('#59402e'),
      s: hex('#8f9296'),
      S: hex('#c8cccc'),
      T: hex('#a8a078'),
      a: hex('#4a5e80'),
      b: hex('#a03a34'),
      g: hex('#3e6a4a'),
      y: hex('#c8a850'),
      e: hex('#d6d2c4'),
      p: hex('#6e5238'), // where a spoon hung: the board a little paler
      t: hex('#5c4c44'), // the rounded corners of a bowl
      m: hex('#9a9ea2'),
      h: hex('#74767c'), // a handle: thin and dull beside the bowl
    };
    /* three spoons to a row, bowl up: a round bowl resting on the rail, a thin handle through it, an enamel crest
       at its end; on a dark board so that the silver shows */
    const rack = [
        '....WWWWW....',
        '.WWWWWWWWWWW.',
        'WtStdtStdtStW',
        'WSSmdSSmdSSmW',
        'wwhwwwhwwwhww',
        'WdhdddhdddhdW',
        'WdadddbdddgdW',
        'WtStdtStdtStW',
        'WSSmdSSmdSSmW',
        'wwhwwwhwwwhww',
        'WdhdddhdddhdW',
        'WdydddadddbdW',
      ],
      side = ['...wW', '...Ww', '.SSWw', '.SmWw', '.wwWw', '..hWw', '..aWw', '.SSWw', '.SmWw', '.wwWw', '..hWw', '..bWw'],
      gone = [
        [5, 2, 'd'],
        [6, 2, 'p'],
        [7, 2, 'd'],
        [5, 3, 'p'],
        [6, 3, 'p'],
        [7, 3, 'p'],
        [6, 4, 'd'],
        [6, 5, 'd'],
        [6, 6, 'd'],
      ],
      goneT = [
        [1, 2, '.'],
        [2, 2, '.'],
        [1, 3, '.'],
        [2, 3, '.'],
        [2, 5, '.'],
        [2, 6, '.'],
      ];
    add('souvenir-spoons-rack', {
      w: 15,
      h: 14,
      f: (c, used) => put(c, used ? patch(rack, gone) : rack, pal),
      s: (c, used) => put(c, used ? patch(side, goneT) : side, pal),
      sw: 7,
    });
  }
};
