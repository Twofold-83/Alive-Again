/* Ordinary: decorations, part g — what the seventies and the modern flat hang up (a macramé owl, string art,
 * ceramic antlers, fairy lights), what hangs in a porch or from a beam (a wind chime, a suncatcher, a corn dolly,
 * hops, a pomander, a rosette, a sconce), the decorations of the year's feasts, and collections under glass.
 * Small things are text art; "turned a quarter" squeezes the same art narrower. Light, smoke and what is falling
 * go on after the outline (see soft()), so that they do not get a dark line of their own. */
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
  const WARM = hex('#8a6e34'),
    SMOKE = C.ash;

  /* ---------- the seventies wall, the modern flat ---------- */
  {
    const pal = { s: hex('#948a7c'), S: hex('#b4ac9c'), j: hex('#8a6a42'), J: hex('#aa8a5c'), d: hex('#5e4428'), b: hex('#cfae74'), k: K };
    const body = ['.jJjjJj.', '.JjddjJ.', '.JjJjJj.', '.jJjJjJ.', '.JjJjJj.', '..jJjj..', '.j.jj.j.'],
      owl = (eyes) => ['SsSsssSs', '.j....j.', '.Jj..jJ.', '.jJjjJj.', ...eyes, ...body.slice(1)],
      still = owl(['jbbjjbbj', 'jbkjjkbj']),
      rolling = owl(['jkbjjbbj', 'jbbjjbkj']),
      sideBody = ['.Jdd', 'JjJj', 'jJjJ', 'JjJj', '.jJ.', '.j.j'],
      sideOwl = (eyes) => ['.Ss.', '.j..', '.Jj.', 'jJjj', ...eyes, ...sideBody];
    const sway = (j) => (j < 1 ? 0 : Math.round((j * 2) / 11));
    add('macrame-owl-wall', {
      f: (c, used) => (used ? lean(c, rolling, pal, sway) : put(c, still, pal)),
      u: [0, 0, 2],
      s: (c, used) => (used ? lean(c, sideOwl(['kbjb', 'bbjk']), pal, sway) : put(c, sideOwl(['bbjb', 'bkjk']), pal)),
      sw: 6,
      su: [0, 0, 2],
    });
  }
  {
    const pal = { f: hex('#26242c'), F: hex('#34323c'), s: hex('#a9adb4'), S: hex('#d2d4d6'), t: hex('#62646e'), n: hex('#9a7a34') };
    const ship = [
        'fFfnfffnffFf',
        'ffsSsfsSsfff',
        'ffstSfstSfff',
        'fsSSSsSSSsff',
        'fsttSsttSsff',
        'fsttSsttSsnf',
        'fsssSsssSsff',
        'ffffSfffSfsf',
        'nSffffffffSn',
        'fSssttttssSf',
        'ffnSssssSnff',
        'fFffffffffff',
      ],
      snapped = [...ship];
    snapped[1] = 'ffsSsfsSffff';
    snapped[2] = 'ffstSfstffff';
    snapped[3] = 'fsSSSsSSffff';
    snapped[4] = 'fsttSsttfsff';
    snapped[5] = 'fsttSsttffsf';
    snapped[6] = 'fsssSsssffff';
    const board = (c, used) => {
      put(c, used ? snapped : ship, pal, 0, 0);
      if (used) dots(c, pal.S, [10, 6, 11, 7]); // the snapped thread, sprung away from its nails
    };
    add('string-art-ship', {
      f(c, used) {
        put(c, used ? snapped : ship, pal);
        if (used) dots(c, pal.S, [12, 7, 13, 8, 14, 8, 14, 9, 13, 10, 14, 11]); // curling off the board
      },
      u: [0, 0, 2],
      s(c, used) {
        turned(c, 12, 12, 6, (t) => board(t, used));
        dots(c, pal.S, [3, 3, 4, 7]); // threads glinting
        if (used) dots(c, pal.S, [7, 8, 8, 9, 8, 10]);
      },
      sw: 8,
      su: [0, 0, 2],
    });
  }
  {
    const off = { w: hex('#d2cebf'), W: hex('#e2decf'), g: hex('#a29e8e'), s: hex('#6a5a48'), S: hex('#84725c'), o: hex('#8c8672') },
      on = { ...off, w: hex('#dcd0a8'), W: hex('#ecdfae'), o: C.flameLight };
    const front = ['W.o....W.o', 'o.w....o.w', 'wWwo..WwWw', '.gwW..owg.', '..gwSSwg..', '...sSSs...', '....ss....'],
      side = ['..W.o.', '..o.wW', '.WwWo.', 'sgwg..', 'Sw....', 'S.....', 's.....'];
    const lights = (c, pts) => soft(c, () => pts.forEach(([x, y]) => halo(c, x, y, WARM)));
    add('antlers-white-ceramic', {
      f(c, used) {
        put(c, front, used ? on : off);
        if (used)
          return lights(c, [
            [3, 1],
            [1, 2],
            [4, 3],
            [8, 2],
            [10, 1],
            [7, 4],
          ]);
      },
      s(c, used) {
        put(c, side, used ? on : off);
        if (used)
          return lights(c, [
            [5, 1],
            [3, 2],
            [5, 3],
          ]);
      },
      sw: 8,
    });
  }
  {
    const WIRE = hex('#4a4a55'),
      HOOK = hex('#9a7a34'),
      BULB = hex('#aaa491'),
      DEAD = hex('#5a5648');
    /* n pixels of wire sagging `deep` between two hooks; bulbs hang under it at the columns `at`, state by index */
    const string = (c, n, deep, at, used) => {
      const sag = (x) => Math.round(deep * (1 - ((x - (n - 1) / 2) / ((n - 1) / 2)) ** 2));
      for (let x = 0; x < n; x++) c.set(1 + x, 1 + sag(x), x === 0 || x === n - 1 ? HOOK : WIRE);
      const lit = [];
      at.forEach((x, i) => {
        const dead = i % 4 === 2,
          flick = used && i % 5 === 1;
        c.set(1 + x, 2 + sag(x), dead ? DEAD : flick ? C.flame : used ? C.flameLight : BULB);
        if (used && !dead && !flick) lit.push([1 + x, 2 + sag(x)]);
      });
      if (used) return soft(c, () => lit.forEach(([x, y]) => halo(c, x, y, WARM)));
    };
    add('fairy-lights-string', {
      h: 6,
      f: (c, used) => string(c, 22, 2, [1, 4, 7, 10, 13, 16, 19], used),
      us: [24, 7],
      s: (c, used) => string(c, 8, 2, [1, 2, 4, 5, 6], used),
      sw: 10,
      sus: [10, 7],
    });
  }

  /* ---------- in the porch and from the beam ---------- */
  {
    const B = hex('#9a7a34'),
      BL = hex('#c0a04a'),
      V = hex('#5f8a6a'),
      WOOD = hex('#7a5a36'),
      WOODL = hex('#9a7648'),
      CORD = hex('#8a8474');
    const tubes = [
      [0, 10],
      [2, 6],
      [4, 5],
      [6, 8],
    ];
    const tube = (c, x, y1, dx, i) => {
      for (let y = 3; y <= y1; y++) {
        const t = (y - 3) / (y1 - 3);
        c.set(1 + x + Math.round(dx * t), y, (y + i) % 4 === 1 ? V : i % 2 ? B : BL);
      }
    };
    add('wind-chime-brass-tubes', {
      w: 9,
      f(c, used) {
        c.set(4, 1, P.STEEL);
        c.row(2, 1, 7, WOOD);
        c.row(2, 1, 4, WOODL);
        tubes.forEach(([x, y1], i) => tube(c, x, y1, used ? [-1, 1, 1, 2][i] : 0, i));
        const sx = used ? 2 : 0; // the clapper and its sail swing out
        c.set(4 + (used ? 1 : 0), 8, WOODL);
        c.line(4 + (used ? 1 : 0), 9, 4 + sx, 10, CORD);
        c.row(11, 3 + sx, 5 + sx, WOOD);
        c.set(4 + sx, 12, WOOD);
        c.set(3 + sx, 11, WOODL);
        if (used) return soft(c, () => dots(c, C.ghost, [-1, 6, -1, 8, 10, 4, 10, 6])); // ringing
      },
      u: [2, 0, 2],
    });
  }
  {
    const pal = {
        c: hex('#b4c0bc'),
        k: hex('#5a5a66'),
        r: hex('#8f2f2a'),
        R: hex('#b3443a'),
        a: hex('#b8862e'),
        A: hex('#d2a548'),
        y: hex('#c9a84a'),
        l: hex('#4a4a55'),
      },
      sun = { ...pal, r: hex('#b84038'), R: hex('#d86a50'), a: hex('#d8a43a'), A: hex('#ecc860') };
    const bird = ['..c...', '..k...', '.rR...', 'yrlaAa', '.RlAa.', '..ra..'],
      edge = ['c', 'k', 'l', 'r', 'l', 'a'];
    const RED = hex('#8a3a36'),
      AMB = hex('#96743a');
    add('stained-glass-suncatcher', {
      w: 8,
      f(c, used) {
        put(c, bird, used ? sun : pal);
        if (!used) return;
        /* the sun through it: a slanted patch of red and amber light on the wall below */
        return soft(c, () => put(c, ['.rR...', 'rrraAa', '.RRAa.', '..ra..'], { r: RED, R: L(RED), a: AMB, A: L(AMB) }, 7, 8));
      },
      us: [14, 13],
      s(c, used) {
        put(c, edge, used ? sun : pal);
        if (used) return soft(c, () => (dots(c, L(RED), [2, 4]), dots(c, L(AMB), [2, 6]), dots(c, RED, [3, 5])));
      },
      sw: 3,
      sus: [5, 8],
    });
  }
  {
    const pal = { s: hex('#a8904e'), S: hex('#c8b06a'), d: hex('#7e6a38'), r: hex('#8f2f2a'), R: hex('#b3443a') },
      burnt = { ...pal, x: hex('#2e2a2c'), e: C.flame, E: C.flameLight };
    const dolly = ['.sS.', 'S..s', '.Ss.', 'rRRr', 'rSsr', '.sS.', 'SsdS', '.Ss.', 'sSsS', 'S.sd'],
      smoulder = [...dolly.slice(0, 7), '.Sx.', 'xexS', 'x.Ex'];
    add('corn-dolly-plaited', {
      f(c, used) {
        if (!used) return put(c, dolly, pal);
        put(c, smoulder, burnt);
        return soft(c, () => dots(c, SMOKE, [6, 9, 6, 8, 7, 7, 6, 6, 7, 5, 7, 4, 6, 3]));
      },
      u: [0, 0, 3],
    });
  }
  {
    const pal = { b: hex('#6a5234'), l: hex('#6f7a4a'), L: hex('#8a9258'), c: hex('#b0ab6c'), C: hex('#cdc688') };
    const garland = [
      'bbLlbbbbLbbbblLbbbbLlbbbLb',
      'lLc.lcLl.cLc.lLlc.cLl.lcL.',
      '.cC..Cc..Cc...cC..Cc...Cc.',
      '.c...cC...c...cc..c....cC.',
      '......c.......c.........c.',
    ];
    const pick = [0, 2, 5, 6, 9, 10, 14, 15, 19, 23, 24, 25];
    const cone = (c, x, y) => (c.set(x, y, pal.C), c.set(x, y + 1, pal.c));
    add('hop-bine-garland', {
      f(c, used) {
        put(c, garland, pal);
        if (used) for (const [x, y] of [[4, 7], [9, 9], [15, 6], [20, 8], [24, 9], [12, 9]]) cone(c, x, y); // prettier-ignore
      },
      us: [28, 12],
      s(c, used) {
        put(c, cols(garland, pick), pal);
        if (used) for (const [x, y] of [[3, 7], [7, 9], [10, 8]]) cone(c, x, y); // prettier-ignore
      },
      sw: 14,
      sus: [14, 12],
    });
  }
  {
    const pal = { o: hex('#a8662e'), O: hex('#c4803c'), d: hex('#7e4a20'), k: hex('#3d2b27'), r: hex('#7a2630'), R: hex('#a84450') };
    const ball = ['.R.', '.r.', 'OrO', 'krk', 'oRd', '.d.'];
    add('pomander-clove-orange', {
      w: 5,
      h: 8,
      f(c, used) {
        if (!used) return put(c, ball, pal);
        lean(c, ball, pal, (j) => (j < 1 ? 0 : j < 2 ? 1 : 2), 2, 1);
        return soft(c, () => dots(c, hex('#6a4a36'), [2, 7, 4, 9, 1, 9])); // cloves dropping out
      },
      us: [8, 11],
    });
  }
};
