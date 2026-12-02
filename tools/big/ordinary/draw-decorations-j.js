/* Ordinary: decorations, part j — more pictures on the wall: a miniature, cheap prints and a velvet tiger,
 * devotional pictures with their lamps, a hair wreath, a school photograph; then kittens, pegged photos, a canvas,
 * a seascape, a hunting print, a botanical print, a death mask and a rosette.
 * Pixel art in text nearly throughout; a framed picture is turned a quarter by squeezing the same art. Light goes
 * on after the outline (see soft()), so that it does not get a dark line of its own. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art } = H;

  /** Pixel art at 1, 1 (or x, y); it must fit inside the outline's free pixel. */
  const put = (c, lines, pal, x = 1, y = 1, flip = false) => art(c, x, y, lines, pal, flip);
  /** The same, every row pushed sideways by off(row): a thing leaning or swinging. */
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
  /** A canvas of its own to draw on first: what is on it can then be put down sheared (see shear()). */
  const tmp = (w, h, draw) => {
    const t = kit.canvas(w, h);
    draw(t);
    return t;
  };
  /** Put the canvas t at x, y, every row pushed sideways by offRow(row) and every column down by offCol(column). */
  const shear = (c, t, x, y, offRow = () => 0, offCol = () => 0) => {
    for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (t.get(i, j)) c.set(x + i + offRow(j), y + j + offCol(i), t.get(i, j));
  };
  /** Change single letters of text art: [[col, row, letter], ...]. */
  const patch = (lines, ch) => {
    const g = lines.map((l) => l.split(''));
    for (const [x, y, k] of ch) g[y][x] = k;
    return g.map((r) => r.join(''));
  };
  /** Shade and outline now, then draw(): light that must not get an outline. */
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
  const WARM = hex('#8a6e34'),
    REDGLOW = hex('#7a3028');

  /* ---------- small and sad: a miniature, a crying child, a velvet tiger, a paint-by-numbers ---------- */
  {
    const pal = {
      y: hex('#8a7030'),
      g: hex('#a8873a'),
      G: hex('#cdb058'),
      h: hex('#4a3426'),
      H: hex('#7a5a3c'),
      F: hex('#dccdb4'),
      f: hex('#c4b094'),
      b: hex('#56687a'),
      i: hex('#cfc8b0'),
      I: hex('#b4c0bc'),
    };
    const face = ['..y..', '.GGg.', 'GhhhG', 'GhFFg', 'GbFbg', '.ggg.'],
      back = ['..y..', '.GGg.', 'GIihG', 'GiHhg', 'GhHig', '.ggg.'],
      edge = ['.y.', '.G.', 'Ghg', 'GFg', 'Gbg', '.g.'],
      swing = (j) => (j < 2 ? 0 : j < 4 ? 1 : 2);
    add('miniature-portrait-oval', {
      w: 7,
      h: 8,
      f: (c, used) => put(c, used ? back : face, pal),
      s: (c, used) => (used ? lean(c, edge, pal, swing) : put(c, edge, pal)),
      sw: 5,
      su: [0, 0, 2],
    });
  }
  {
    const pal = {
      g: hex('#a8873a'),
      b: hex('#5e7484'),
      B: hex('#7890a0'),
      h: hex('#5a4028'),
      F: hex('#d0b494'),
      f: hex('#b4967a'),
      e: hex('#2e2a34'),
      t: hex('#d2e2e4'),
      m: hex('#8a5048'),
      r: hex('#7e4a44'),
      R: hex('#955c52'),
    };
    const boy = ['bBBbbb', 'bhhhhb', 'hhhhhh', 'hFFFfh', 'heFfeh', 'btFffb', 'bfFmfb', 'brFfrb', 'rrRRrr'],
      print = framed(boy),
      wept = patch(print, [
        [2, 7, 't'],
        [2, 8, 't'],
        [2, 9, 't'],
        [2, 10, 't'],
      ]);
    add('crying-child-print', { f: (c, used) => put(c, used ? wept : print, pal), s: (c, used) => quarter(c, used ? wept : print, pal, 4), sw: 7 });
  }
  {
    const pal = {
        t: hex('#5a3c26'),
        T: hex('#7a5636'),
        k: hex('#1c1a24'),
        o: hex('#c06a2a'),
        O: hex('#dc8c3a'),
        w: hex('#d8d0b8'),
        e: hex('#b8c060'),
        n: hex('#8a4a44'),
      },
      dark = {
        ...pal,
        t: hex('#2e2018'),
        T: hex('#3c2a1e'),
        k: hex('#121018'),
        o: hex('#5e3418'),
        O: hex('#8a5424'),
        w: hex('#a8c8a4'),
        e: hex('#e4f078'),
        n: hex('#4a2a2a'),
      };
    const tiger = framed(
      ['kkkkkkkk', 'kOkkkkOk', 'kOkOOkOk', 'OkOOOOkO', 'OeOkkOeO', 'kOwOOwOk', 'OkwnnwkO', 'kkwwwwkk', 'kOkwwkOk', 'OkOkkOkO', 'kOkOokOk'],
      'tT',
    );
    add('black-velvet-painting', {
      f: (c, used) => put(c, tiger, used ? dark : pal),
      s: (c, used) => quarter(c, tiger, used ? dark : pal, 5, { edge: 't' }),
      sw: 8,
    });
  }
  {
    const pal = {
        f: hex('#8a7250'),
        s: hex('#8aa4b0'),
        S: hex('#b4c0c0'),
        M: hex('#6a6a80'),
        m: hex('#8686a0'),
        W: hex('#cfcfc6'),
        T: hex('#3e5a40'),
        t: hex('#56744a'),
        l: hex('#4a7088'),
        L: hex('#6a90a4'),
        c: hex('#8a5a38'),
        C: hex('#5a3428'),
        u: hex('#dcd6c0'),
      },
      filled = { ...pal, u: hex('#221e28') };
    const lake = framed(['sSSsssWssS', 'sssMMWMsus', 'TsMmmMMuuu', 'TtCCClllul', 'TTcccLlulu', 'tTtlLllLll'], 'f');
    add('paint-by-numbers-landscape', {
      f: (c, used) => put(c, lake, used ? filled : pal),
      s: (c, used) => quarter(c, lake, used ? filled : pal, 6, { edge: 'f' }),
      sw: 9,
    });
  }

  /* ---------- devotion: a sacred heart, an icon, each with its red lamp ---------- */
  {
    const pal = {
        g: hex('#a8873a'),
        B: hex('#46585e'),
        y: hex('#d8c070'),
        h: hex('#5a4028'),
        F: hex('#c8a888'),
        R: hex('#8a3a3a'),
        w: hex('#c8c0a8'),
        H: hex('#b04a30'),
        b: C.brass,
        r: hex('#6a2a2e'),
        l: hex('#8a3a3a'),
      },
      lit = { ...pal, H: C.flameLight, r: hex('#c2392c'), l: C.flameLight, w: hex('#d8c8a0') };
    const print = framed(['ByyyB', 'BhFhB', 'RwFwR', 'RwHFw', 'RwwwR']);
    add('sacred-heart-print', {
      f(c, used) {
        put(c, print, used ? lit : pal);
        put(c, ['.b.', 'rlr', '.r.'], used ? lit : pal, 3, 8);
        if (used)
          return soft(c, () => {
            halo(c, 4, 9, REDGLOW, 2);
            dots(c, C.flame, [3, 4, 5, 4, 4, 3, 4, 5]); // the heart alight
          });
      },
      s(c, used) {
        quarter(c, print, used ? lit : pal, 3, { x: 2, taper: 0 });
        c.row(8, 2, 5, pal.b);
        put(c, ['rl', 'rr'], used ? lit : pal, 1, 9);
        if (used) return soft(c, () => halo(c, 2, 9, REDGLOW, 2));
      },
      sw: 7,
    });
  }
  {
    const pal = {
        w: hex('#5a3626'),
        s: hex('#8e9094'),
        S: hex('#bcbebc'),
        y: hex('#c0a040'),
        h: hex('#3a2a22'),
        F: hex('#a8825e'),
        e: hex('#1e1a22'),
        c: hex('#8a7a40'),
        r: hex('#6a2a2e'),
        l: hex('#8a3a3a'),
        b: C.brass,
      },
      lit = { ...pal, e: hex('#e8e2c0'), r: hex('#c2392c'), l: C.flameLight };
    const icon = ['wwwwwww', 'wSyyysw', 'wyhhhyw', 'wyeFeyw', 'wyFFFyw', 'wsSFSsw', 'wSFsSsw', 'wsSsFSw', 'wwwwwww'];
    add('icon-gilt-saint-lamp', {
      w: 9,
      f(c, used) {
        put(c, icon, used ? lit : pal);
        const dx = used ? 1 : 0;
        dots(c, pal.c, [3, 10, 5 + dx, 10]);
        put(c, ['rlr', '.b.'], used ? lit : pal, 3 + dx, 11);
        if (used) return soft(c, () => halo(c, 5, 11, REDGLOW, 2));
      },
      u: [0, 0, 1],
      s(c, used) {
        const ox = used ? 1 : 0; // room for the lamp to swing forward
        quarter(c, icon, used ? lit : pal, 3, { x: 3 + ox, taper: 0, edge: 'w' });
        c.row(1, 2 + ox, 3 + ox, pal.b);
        c.col(2 + ox, 2, 6, pal.c);
        c.line(2 + ox, 7, 2, 9, pal.c);
        put(c, ['rl', 'rr', '.b'], used ? lit : pal, 1, 10);
        if (used) return soft(c, () => halo(c, 1, 10, REDGLOW, 2));
      },
      sw: 8,
      sus: [9, 14],
    });
  }

  /* ---------- keepsakes: a wreath of hair, the whole school ---------- */
  {
    const pal = {
      k: hex('#26222a'),
      K: hex('#3c3842'),
      c: hex('#a89e86'),
      b: hex('#5a4028'),
      B: hex('#8a6a44'),
      g: hex('#77747a'),
      G: hex('#a09c9a'),
      x: hex('#d0d8d6'),
    };
    const wreath = framed(['cBcccGc', 'bbcccgg', 'Bcccccb', 'gcccccB', 'bGcccbb', 'cbgBgBc', 'ccbGbcc'], 'k'),
      broken = patch(wreath, [
        [2, 1, 'x'],
        [3, 2, 'x'],
        [3, 3, 'x'],
        [4, 4, 'x'],
        [5, 5, 'x'],
        [6, 5, 'x'],
        [5, 6, 'c'],
        [4, 7, 'c'],
      ]);
    add('hair-wreath-mourning', {
      f(c, used) {
        put(c, used ? broken : wreath, pal);
        c.row(1, 1, 8, pal.K);
        if (used) (dots(c, pal.b, [5, 8, 5, 9, 6, 11, 6, 12]), c.set(5, 10, pal.B)); // the loop pulled out through the crack
      },
      us: [11, 14],
      s(c, used) {
        quarter(c, used ? broken : wreath, pal, 4, { depth: 3, edge: 'k' });
        c.col(1, 1, 9, pal.K);
        if (used) dots(c, pal.b, [5, 10, 5, 11, 6, 12]);
      },
      sw: 9,
      sus: [9, 14],
    });
  }
  {
    const pal = {
      o: hex('#3e2a1e'),
      p: hex('#8a7454'),
      P: hex('#a48c64'),
      f: hex('#cdb68c'),
      d: hex('#4a3a2c'),
      D: hex('#5e4a38'),
      x: hex('#e0d8c0'),
      z: hex('#e8ecec'),
      k: hex('#1e1a22'),
    };
    const rows = (looking) => {
      const r = ['', '', ''];
      for (let x = 0; x < 22; x++) {
        const in1 = x >= 2 && x <= 19,
          in2 = x >= 1 && x <= 20;
        r[0] += in1 && x % 2 === 0 ? (x === 6 ? 'x' : looking && x === 14 ? 'z' : 'f') : x % 5 === 0 ? 'P' : 'p';
        r[1] += in2 ? (x % 2 ? 'f' : looking && x === 14 ? 'k' : 'd') : 'p';
        r[2] += in2 ? (x % 2 ? 'D' : 'd') : 'p';
      }
      return framed(r, 'o');
    };
    add('school-photo-panoramic', {
      f: (c, used) => put(c, rows(used), pal),
      s: (c, used) => quarter(c, rows(used), pal, 9, { edge: 'o', taper: 0 }),
      sw: 12,
    });
  }

  /* ---------- cheap and cheerful: kittens, photos on pegs, a canvas ---------- */
  {
    const pal = {
      p: hex('#b8a494'),
      b: hex('#9aaaa8'),
      w: hex('#dcd6c6'),
      g: hex('#84828a'),
      o: hex('#b8804a'),
      n: hex('#c08a88'),
      y: hex('#8a6a42'),
      Y: hex('#aa8a5c'),
      r: hex('#b05a66'),
      R: hex('#c8808a'),
      k: hex('#4a3a2c'),
      e: hex('#2e2a34'),
    };
    /* the middle kitten looks out; the two at the sides are half hidden by the frame */
    const three = framed(['wbbgbgbbo', 'wwbgggboo', 'ewbegeboe', 'YyYrRryYy', 'yYyYryYyY'], 'p'),
      two = patch(three, [
        [4, 1, 'b'],
        [6, 1, 'b'],
        [4, 2, 'b'],
        [5, 2, 'b'],
        [6, 2, 'b'],
        [4, 3, 'k'],
        [5, 3, 'k'],
        [6, 3, 'k'],
      ]);
    add('chocolate-box-kittens-print', {
      w: 13,
      h: 9,
      f: (c, used) => put(c, used ? two : three, pal),
      s: (c, used) => quarter(c, used ? two : three, pal, 5, { edge: 'p' }),
      sw: 8,
    });
  }
  {
    const WIRE = hex('#3e4a40'),
      PEG = P.PINE,
      BULB = hex('#aaa491'),
      EDGE = hex('#d2ccba'),
      FACE = hex('#c8a888'),
      tones = ['#56687a', '#6a5a48', '#5e7058', '#7a5a62'].map((t) => hex(t));
    /* n pixels of wire sagging `deep`; photos (3 wide, or edge-on) pegged at the columns `at`, bulbs in the wire */
    const string = (c, n, deep, at, bulbs, used, wide) => {
      const sag = (x) => Math.round(deep * (1 - ((x - (n - 1) / 2) / ((n - 1) / 2)) ** 2));
      for (let x = 0; x < n; x++) c.set(1 + x, 1 + sag(x), WIRE);
      at.forEach((x, i) => {
        const y = 1 + sag(x + (wide ? 1 : 0)),
          col = used ? L(tones[i % 4]) : tones[i % 4];
        if (wide) {
          c.rect(1 + x, y + 1, 3 + x, y + 2, col);
          c.set(2 + x - (i % 2), y + 1, used ? L(FACE) : FACE);
          c.set(2 + x - (i % 2), y + 2, D(col));
          c.row(y + 3, 1 + x, 3 + x, used ? L(EDGE) : EDGE);
          c.set(2 + x, y, PEG);
        } else {
          c.col(1 + x, y + 1, y + 3, used ? L(EDGE) : EDGE);
          c.set(1 + x, y + 1, col);
          c.set(1 + x, y, PEG);
        }
      });
      for (const x of bulbs) c.set(1 + x, 1 + sag(x), used ? C.flameLight : BULB);
      if (used) return soft(c, () => bulbs.forEach((x) => halo(c, 1 + x, 1 + sag(x), WARM)));
    };
    add('photo-collage-string-pegs', {
      f: (c, used) => string(c, 18, 2, [0, 5, 10, 15], [4, 8, 13], used, true),
      s: (c, used) => string(c, 10, 2, [0, 3, 6, 9], [1, 5, 8], used, false),
      sw: 12,
    });
  }
  {
    const pal = { a: hex('#c4bfb2'), p: hex('#c49a8c'), o: hex('#b08a3c'), g: hex('#8a8a8e'), d: hex('#56565f'), e: hex('#a39e92') };
    const shapes = [
      'aaaaaaaggggg',
      'aapppaaggggg',
      'apppppaagggg',
      'pppppppaaggg',
      'pppppppaaaaa',
      'apppppaaaooa',
      'aapppaaooooo',
      'aaaaaaoooooo',
      'ddddaaoooooo',
      'aaaadaaoooog',
      'gggaadaaoogg',
      'ggggaadaaggg',
    ];
    const turned = () => tmp(7, 12, (t) => quarter(t, shapes, pal, 5, { x: 0, y: 0, depth: 2, edge: 'e' }));
    add('abstract-canvas-print', {
      f: (c, used) => (used ? crooked(c, shapes, pal, 9, 8, 2) : put(c, shapes, pal)),
      us: [17, 17],
      s: (c, used) => shear(c, turned(), 1, 1, () => 0, used ? (i) => Math.round(i / 2.4) : () => 0),
      sw: 9,
      sus: [9, 17],
    });
  }

  /* ---------- in the hall: a seascape, a hunting print, a foxglove ---------- */
  {
    const pal = {
        g: hex('#a8873a'),
        G: hex('#cdb058'),
        d: hex('#7a5e28'),
        n: hex('#35352f'),
        N: hex('#565040'),
        m: hex('#c8b060'),
        M: hex('#7c7046'),
        s: hex('#2a3c3c'),
        S: hex('#3c524e'),
        w: hex('#a4a086'),
        k: hex('#1c181c'),
        K: hex('#5a4630'),
        a: hex('#a8a088'),
        l: hex('#8a6a34'),
      },
      lit = { ...pal, l: C.flameLight };
    const sea = framed(
      framed(['nNNnnnnnMmmM', 'NNNnnnnKnmmn', 'nNnnnaKnnMNN', 'NNNkNaKNNNNN', 'swskkkkklsws', 'SswSskkkSwsS', 'sSsswsSssSsw'], 'd'),
      'gG',
    );
    const shine = (c, x0, x1, y0) => {
      for (let y = y0; y <= y0 + 2; y++)
        for (let x = x0; x <= x1; x++) if ((x + y) % 2 === 0 && c.get(x, y)) c.set(x, y, blend(c.get(x, y), C.glow, y === y0 ? 0.45 : 0.25));
    };
    add('seascape-oil-gilt-frame', {
      f(c, used) {
        const oy = used ? 3 : 0; // room above for the picture light
        put(c, sea, used ? lit : pal, 1, 1 + oy);
        if (!used) return;
        c.row(1, 5, 12, C.brass); // the picture light on its arm
        c.row(1, 5, 8, L(C.brass));
        c.rect(8, 2, 9, 3, D(C.brass));
        return soft(c, () => {
          c.row(2, 5, 7, C.glow);
          c.row(2, 10, 12, C.glow);
          shine(c, 3, 14, 6);
          dots(c, hex('#a86a2c'), [10, 10, 12, 10, 11, 9, 11, 11]); // the ship's lantern
        });
      },
      us: [18, 16],
      s(c, used) {
        const ox = used ? 2 : 0,
          oy = used ? 3 : 0;
        quarter(c, sea, used ? lit : pal, 6, { x: 1 + ox, y: 1 + oy, depth: 2, edge: 'g' });
        c.col(1 + ox, 1 + oy, 11 + oy, pal.G);
        if (!used) return;
        c.rect(1, 1, 2, 2, C.brass);
        c.row(1, 3, 4, D(C.brass));
        c.col(4, 2, 3, D(C.brass));
        return soft(c, () => {
          dots(c, C.glow, [1, 3, 2, 3, 2, 4]);
          shine(c, 5, 10, 6);
        });
      },
      sw: 10,
      sus: [12, 16],
    });
  }
  {
    const pal = {
      o: hex('#3e2a1e'),
      c: hex('#cfc6aa'),
      z: hex('#a89268'),
      s: hex('#b4b8a8'),
      G: hex('#7a8a5a'),
      g: hex('#5e7a48'),
      H: hex('#34482e'),
      r: hex('#a83a30'),
      f: hex('#c8a888'),
      b: hex('#6a4630'),
      B: hex('#4a3020'),
      w: hex('#dcd6c6'),
      t: hex('#a8824e'),
      x: hex('#c8702a'),
      X: hex('#dcd0b0'),
    };
    const field = (fox) => {
      const pic = [fox ? 'xXssssfsss' : 'ssssssssfs'.replace('ssfs', 'fsss'), 'GGsssbrrss', 'GGGsbbbbBs', 'gwgwbsHHsB', 'ggtgggHHgg'];
      return patch(framed(framed(pic, 'c'), 'o'), [
        [3, 1, 'z'],
        [12, 1, 'z'],
        [1, 5, 'z'],
        [9, 7, 'z'],
        [12, 4, 'z'],
      ]);
    };
    add('hunting-scene-print', {
      w: 16,
      h: 11,
      f: (c, used) => put(c, field(!used), pal),
      s: (c, used) => quarter(c, field(!used), pal, 6, { edge: 'o' }),
      sw: 9,
    });
  }
  {
    const pal = {
      k: hex('#26222a'),
      K: hex('#3c3842'),
      c: hex('#cfc6aa'),
      g: hex('#5e7a48'),
      G: hex('#7a9458'),
      p: hex('#a8648a'),
      P: hex('#c088a4'),
      r: hex('#7a5a3c'),
      t: hex('#9a9484'),
    };
    const print = framed(['cpgc', 'cPgc', 'pPgc', 'cpgG', 'GGgc', 'crrc', 'tttc'], 'k'),
      turned = () => tmp(4, 9, (t) => quarter(t, print, pal, 3, { x: 0, y: 0, edge: 'K', taper: 0 }));
    const prop = (j) => Math.round((8 - j) / 3.5);
    add('botanical-print-framed', {
      f(c, used) {
        if (used) lean(c, print, pal, prop);
        else put(c, print, pal);
      },
      u: [0, 0, 2],
      s: (c, used) => shear(c, turned(), 1, 1, used ? (j) => Math.round((8 - j) / 2) : () => 0),
      sw: 6,
      su: [0, 0, 4],
    });
  }

  /* ---------- a face in plaster, a prize ---------- */
  {
    const pal = {
      k: hex('#26222a'),
      W: hex('#dcd8cc'),
      w: hex('#bdb9ad'),
      d: hex('#9a968c'),
      c: hex('#8a867e'),
      m: hex('#5a5458'),
      e: hex('#16121a'),
      s: hex('#7a7670'),
    };
    const face = (open) => ['kkkkk', 'kWWck', 'kWcwk', open ? 'keWek' : 'kdWdk', open ? 'ksWsk' : 'kWWwk', 'kwmwk', 'kkwkk'],
      profile = (open) => ['...k', '.WWk', '.Wck', open ? '.ewk' : '.dwk', open ? 'Wswk' : 'WWwk', '.mwk', '.Wwk'];
    add('death-mask-plaster', { f: (c, used) => put(c, face(used), pal), s: (c, used) => put(c, profile(used), pal), sw: 6 });
  }
  {
    const pal = { r: hex('#9a4640'), R: hex('#b86258'), d: hex('#7a3430'), y: hex('#c8a850') };
    const front = ['rRr', 'RyR', 'rRd', 'r.r', 'R.r', 'r.R', 'r.r', 'r..'],
      edge = ['.R', 'yr', '.d', '.r', '.R', '.r', '.r', '.r'],
      flutter = (j) => (j < 4 ? 0 : j < 6 ? 1 : 2);
    add('rosette-prize-ribbon', {
      f: (c, used) => (used ? lean(c, front, pal, flutter) : put(c, front, pal)),
      u: [0, 0, 2],
      s: (c, used) => (used ? lean(c, edge, pal, flutter) : put(c, edge, pal)),
      sw: 4,
      su: [0, 0, 2],
    });
  }
};
