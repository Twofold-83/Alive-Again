/*
 * The monsters of the first library, drawn afresh at paper-doll scale (see lo.js and kit.js): slimes, the walking
 * dead, goblins and orcs, giants, dragons and the smaller vermin. Plain folklore creatures, front view (beasts
 * side on), standing on the bottom edge. The figure helpers are the same lay-out as in beasts.js.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd, canvas }) => {
  const S = {};
  const prep = (c) => {
    c.pts = (list, col) => {
      for (const [x, y] of list) c.set(x, y, col);
    };
    return c;
  };
  const sp = (slug, w, h, draw, more) => (S[slug] = { w, h, draw: (c) => draw(prep(c)), ...more });

  /* ---------- colours of our own ---------- */
  const GH = C.ghost,
    GHD = hex('#62757f'),
    GHL = hex('#dfe8e4'),
    PALE = hex('#d6c2a6'),
    ASHEN = hex('#9aa29a'),
    DROWN = hex('#8fa6bb'),
    BONE = C.bone,
    NIGHT = C.night,
    EYE = hex('#e8e2c0'),
    REDEYE = hex('#d2392c'),
    YEL = hex('#d9c04a'),
    PINK = hex('#b98a86'),
    PURPLE = hex('#5d4274'),
    FUR = hex('#7a5a3c'),
    GREY = hex('#7d7a78'),
    ORANGE = hex('#b3692c'),
    GREEN = hex('#55733e'),
    BLUE = hex('#3f5f86'),
    ICE = hex('#a9cdd6');
  const vd = (col) => mix(col, 0.42); // a very dark tone of a colour: seams, slits

  /* ---------- a view of a canvas moved by dx, dy: draw a figure in its own coordinates anywhere ---------- */
  function at(c, dx, dy) {
    const g = {
      c,
      dx,
      dy,
      set: (x, y, col) => c.set(x + dx, y + dy, col),
      get: (x, y) => c.get(Math.round(x + dx), Math.round(y + dy)),
      clear: (x, y) => c.clear(x + dx, y + dy),
      clearRect: (a, b, d, e) => c.clearRect(a + dx, b + dy, d + dx, e + dy),
      rect: (a, b, d, e, col) => c.rect(a + dx, b + dy, d + dx, e + dy, col),
      box: (a, b, d, e, col) => c.box(a + dx, b + dy, d + dx, e + dy, col),
      frame: (a, b, d, e, col) => c.frame(a + dx, b + dy, d + dx, e + dy, col),
      row: (y, a, b, col) => c.row(y + dy, a + dx, b + dx, col),
      col: (x, a, b, col) => c.col(x + dx, a + dy, b + dy, col),
      line: (a, b, d, e, col) => c.line(a + dx, b + dy, d + dx, e + dy, col),
      oval: (a, b, d, e, col) => c.oval(a + dx, b + dy, d + dx, e + dy, col),
      poly: (pts, col) => c.poly(pts.map((p) => [p[0] + dx, p[1] + dy]), col),
      speckle: (a, b, d, e, col, n, s) => c.speckle(a + dx, b + dy, d + dx, e + dy, col, n, s),
      dither: (a, b, d, e, col) => c.dither(a + dx, b + dy, d + dx, e + dy, col),
      pts: (list, col) => {
        for (const [x, y] of list) c.set(x + dx, y + dy, col);
      },
    };
    return g;
  }
  /** Mirror view: x -> m - x (for the right-hand arm of a figure, or a beast facing the other way). */
  function flipX(g, m) {
    const f = {
      set: (x, y, col) => g.set(m - x, y, col),
      get: (x, y) => g.get(m - x, y),
      clear: (x, y) => g.clear(m - x, y),
      rect: (a, b, d, e, col) => g.rect(m - d, b, m - a, e, col),
      row: (y, a, b, col) => g.row(y, m - b, m - a, col),
      col: (x, a, b, col) => g.col(m - x, a, b, col),
      line: (a, b, d, e, col) => g.line(m - a, b, m - d, e, col),
      oval: (a, b, d, e, col) => g.oval(m - d, b, m - a, e, col),
      poly: (pts, col) => g.poly(pts.map((p) => [m - p[0], p[1]]), col),
      pts: (list, col) => g.pts(list.map((p) => [m - p[0], p[1]]), col),
    };
    return f;
  }
  /** Whole-canvas helpers. */
  const each = (c, fn) => {
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.get(x, y)) fn(x, y, c.get(x, y));
  };
  /** Turn everything drawn into pale spectral tones (a ghost keeps its features but loses its colours). */
  function spectral(c, lo = hex('#465a66'), hi = GHL) {
    each(c, (x, y, p) => {
      const l = Math.min(1, (p[0] + p[1] + p[2]) / 3 / 215);
      c.px[y * c.w + x] = blend(lo, hi, Math.pow(l, 1.3));
    });
  }
  /** The bottom rows dissolve into a checkerboard, then into nothing: no feet, it floats. */
  function fade(c, y0, y1) {
    for (let y = y0; y <= y1; y++)
      for (let x = 0; x < c.w; x++) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        if ((x + y) % 2 === 0 || (t > 0.6 && x % 2 === 0) || (t > 0.85 && (x + y) % 4 !== 1)) c.clear(x, y);
      }
  }
  /** A ragged hem: bites out of the bottom edge of what is drawn. */
  function ragged(c, y1, depth = 3, seed = 3) {
    const r = rnd(seed);
    for (let x = 0; x < c.w; x++) {
      const d = Math.floor(r() * (depth + 1));
      for (let y = y1; y > y1 - d; y--) c.clear(x, y);
    }
  }
  const soft = (c, col) => c.outline(col); // an outline in a colour of our choosing

  /* ---------- heads ---------- */
  /** The doll's face: 8 wide, 9 tall, its top-left corner at x, y (on a figure: 4, 3). */
  function face(g, x, y, skin) {
    g.row(y, x + 1, x + 6, skin);
    g.rect(x, y + 1, x + 7, y + 6, skin);
    g.row(y + 7, x + 1, x + 6, skin);
    g.row(y + 8, x + 2, x + 5, skin);
    g.col(x + 7, y + 2, y + 5, dark(skin));
    g.set(x + 6, y + 7, dark(skin));
    g.set(x + 4, y + 4, dark(skin));
    g.set(x, y + 1, lite(skin));
    g.set(x + 1, y, lite(skin));
  }
  function skull(g, x, y, col = BONE, eye = K) {
    face(g, x, y, col);
    g.rect(x + 1, y + 2, x + 2, y + 4, eye);
    g.rect(x + 5, y + 2, x + 6, y + 4, eye);
    g.set(x + 4, y + 4, col);
    g.pts([[x + 3, y + 5], [x + 4, y + 5]], vd(col));
    g.row(y + 7, x + 1, x + 6, dark(col));
    g.pts([[x + 2, y + 7], [x + 4, y + 7], [x + 6, y + 7], [x + 3, y + 8], [x + 5, y + 8]], vd(col));
    g.clear(x, y + 6);
    g.clear(x + 7, y + 6);
  }
  const FACES = {
    none() {},
    calm(g, x, y, s, e) {
      g.pts([[x + 2, y + 3], [x + 5, y + 3]], e);
      g.row(y + 6, x + 3, x + 4, vd(s));
    },
    old(g, x, y, s, e) {
      FACES.calm(g, x, y, s, e);
      g.pts([[x + 1, y + 5], [x + 6, y + 5], [x + 2, y + 1], [x + 5, y + 1]], dark(s));
    },
    stare(g, x, y, s, e) {
      g.pts([[x + 2, y + 2], [x + 5, y + 2]], C.white);
      g.pts([[x + 2, y + 3], [x + 5, y + 3]], e);
      g.row(y + 6, x + 3, x + 4, vd(s));
    },
    hollow(g, x, y, s, e) {
      g.rect(x + 1, y + 2, x + 2, y + 3, e);
      g.rect(x + 5, y + 2, x + 6, y + 3, e);
      g.row(y + 6, x + 3, x + 4, vd(s));
    },
    scream(g, x, y, s, e) {
      g.rect(x + 1, y + 2, x + 2, y + 3, e);
      g.rect(x + 5, y + 2, x + 6, y + 3, e);
      g.rect(x + 3, y + 5, x + 4, y + 7, K);
    },
    grin(g, x, y, s, e) {
      g.pts([[x + 2, y + 3], [x + 5, y + 3]], e);
      g.row(y + 6, x + 2, x + 5, K);
      g.pts([[x + 1, y + 5], [x + 6, y + 5]], K);
      g.pts([[x + 3, y + 6], [x + 4, y + 6]], C.white);
    },
    fangs(g, x, y, s, e) {
      g.pts([[x + 2, y + 3], [x + 5, y + 3]], e);
      g.pts([[x + 1, y + 2], [x + 2, y + 2], [x + 5, y + 2], [x + 6, y + 2]], K);
      g.row(y + 6, x + 2, x + 5, C.blood);
      g.pts([[x + 2, y + 7], [x + 5, y + 7]], C.white);
    },
    angry(g, x, y, s, e) {
      g.pts([[x + 1, y + 2], [x + 2, y + 2], [x + 5, y + 2], [x + 6, y + 2]], K);
      g.pts([[x + 2, y + 3], [x + 5, y + 3]], e);
      g.row(y + 6, x + 2, x + 5, K);
    },
    dead(g, x, y, s) {
      g.pts([[x + 1, y + 3], [x + 2, y + 3], [x + 5, y + 3], [x + 6, y + 3]], K);
      g.row(y + 6, x + 3, x + 5, vd(s));
    },
  };
  const HAIR = {
    bald() {},
    crop(g, h) {
      g.row(2, 5, 10, h);
      g.row(3, 4, 11, h);
      g.set(4, 4, h);
      g.set(11, 4, dark(h));
    },
    thin(g, h) {
      g.col(4, 3, 6, h);
      g.col(11, 3, 6, dark(h));
      g.set(3, 5, h);
      g.set(12, 5, dark(h));
    },
    widow(g, h) {
      HAIR.crop(g, h);
      g.row(4, 4, 11, h);
      g.rect(5, 4, 6, 4, null);
      g.pts([[7, 5], [8, 5], [4, 5], [11, 5]], h);
    },
    parted(g, h) {
      HAIR.crop(g, h);
      g.row(4, 4, 8, h);
      g.set(4, 5, h);
    },
    long(g, h, n = 14) {
      g.row(1, 5, 10, h);
      g.row(2, 4, 11, h);
      g.row(3, 3, 12, h);
      g.col(3, 4, n, h);
      g.col(12, 4, n, dark(h));
      g.col(4, 4, 6, h);
      g.set(11, 4, dark(h));
    },
    bob(g, h) {
      HAIR.long(g, h, 9);
      g.row(4, 4, 10, h);
    },
    bun(g, h) {
      HAIR.crop(g, h);
      g.rect(7, 0, 8, 1, h);
      g.set(4, 5, h);
      g.set(11, 5, dark(h));
    },
    wild(g, h) {
      HAIR.long(g, h, 11);
      g.pts([[2, 2], [4, 0], [7, 0], [10, 0], [13, 3], [2, 6], [13, 7], [2, 10]], h);
    },
    plaits(g, h) {
      HAIR.crop(g, h);
      g.row(4, 4, 11, h);
      g.col(3, 4, 13, h);
      g.col(12, 4, 13, dark(h));
    },
  };
  const HATS = {
    brim(g, h) {
      g.rect(5, 0, 10, 2, h);
      g.row(0, 6, 9, lite(h));
      g.row(3, 2, 13, h);
      g.row(2, 5, 10, dark(h));
    },
    top(g, h, band = C.wine) {
      g.rect(5, -3, 10, 2, h);
      g.col(5, -3, 2, lite(h));
      g.row(2, 5, 10, band);
      g.row(3, 3, 12, h);
    },
    cap(g, h) {
      g.row(1, 5, 10, h);
      g.rect(4, 2, 11, 3, h);
      g.row(4, 3, 8, dark(h));
      g.row(1, 6, 8, lite(h));
    },
    witch(g, h, band = C.plum) {
      g.row(3, 1, 14, h);
      g.rect(4, 1, 11, 2, h);
      g.row(2, 4, 11, band);
      g.rect(5, -1, 10, 0, h);
      g.rect(6, -3, 9, -2, h);
      g.rect(7, -5, 9, -4, h);
      g.rect(8, -6, 10, -6, h);
      g.set(11, -5, h);
      g.col(5, -1, 1, lite(h));
    },
    helmet(g, h) {
      g.row(1, 5, 10, h);
      g.rect(4, 2, 11, 5, h);
      g.rect(3, 4, 12, 5, h);
      g.row(1, 6, 8, lite(h));
      g.col(4, 2, 4, lite(h));
      g.col(7, 5, 8, h);
      g.col(8, 5, 8, dark(h));
    },
  };
  /** A hood round the face. void: the face is a dark hole. */
  function hood(g, h, hy = 0) {
    g.row(1 + hy, 5, 10, h);
    g.row(2 + hy, 4, 11, h);
    g.rect(3, 3 + hy, 12, 11 + hy, h);
    g.row(12 + hy, 4, 11, h);
    g.col(3, 4 + hy, 9 + hy, lite(h));
    g.row(1 + hy, 6, 8, lite(h));
    g.col(12, 3 + hy, 11 + hy, dark(h));
  }

  /* ---------- the figure ---------- */
  function arm(g, pose, yT, tl, slv, hand) {
    const b = yT + tl; // last row of the hand
    if (pose === 'down') {
      g.rect(2, yT, 3, yT, slv);
      g.rect(1, yT + 1, 3, b - 2, slv);
      g.rect(1, b - 1, 3, b, hand);
      g.set(1, yT + 1, lite(slv));
    } else if (pose === 'fwd') {
      // stretched towards us: a short sleeve and a big hand
      g.rect(2, yT, 3, yT, slv);
      g.rect(1, yT + 1, 3, yT + 4, slv);
      g.row(yT + 4, 1, 3, dark(slv));
      g.rect(1, yT + 5, 3, yT + 7, hand);
      g.pts([[1, yT + 8], [3, yT + 8]], hand);
      g.set(2, yT + 6, dark(hand));
    } else if (pose === 'up') {
      g.rect(1, yT, 3, yT + 2, slv);
      g.rect(0, yT - 5, 2, yT, slv);
      g.rect(-1, yT - 8, 1, yT - 5, slv);
      g.rect(-1, yT - 10, 1, yT - 9, hand);
    } else if (pose === 'out') {
      g.rect(-2, yT + 1, 3, yT + 3, slv);
      g.row(yT + 3, -2, 3, dark(slv));
      g.rect(-4, yT + 1, -3, yT + 3, hand);
    } else if (pose === 'reach') {
      // out and a little down, fingers spread
      g.rect(1, yT, 3, yT + 2, slv);
      g.rect(-1, yT + 2, 2, yT + 4, slv);
      g.rect(-3, yT + 4, 0, yT + 6, slv);
      g.rect(-5, yT + 5, -3, yT + 7, hand);
      g.pts([[-6, yT + 5], [-6, yT + 7], [-5, yT + 8]], hand);
    } else if (pose === 'hold') {
      // bent at the elbow, the hand in front of the chest
      g.rect(2, yT, 3, yT, slv);
      g.rect(1, yT + 1, 3, yT + 5, slv);
      g.rect(2, yT + 5, 5, yT + 6, slv);
      g.row(yT + 6, 2, 5, dark(slv));
      g.rect(6, yT + 4, 7, yT + 6, hand);
    }
  }
  /**
   * A figure in the doll's proportions, in its own coordinates: 0..15 across, the head at the top (hair from row 1,
   * face rows 3..11), the feet on row 11 + tl + ll. Hats and raised arms go above row 0 and outside 0..15, so the
   * caller leaves room (see fig()).
   */
  function man(g, o = {}) {
    const skin = o.skin || C.flesh,
      top = o.top || C.slate,
      slv = o.sleeve || top,
      leg = o.legs || C.black,
      shoe = o.shoe || NIGHT,
      hand = o.hand || skin,
      tl = o.tl || 10,
      ll = o.ll == null ? 10 : o.ll,
      yT = 12,
      yL = yT + tl,
      yF = yL + ll - 1,
      hy = o.hy || 0;
    const poses = typeof o.arms === 'object' ? o.arms : { l: o.arms || 'down', r: o.arms || 'down' };
    // legs, or a robe down to the floor
    if (o.robe) {
      const r = o.robe;
      g.rect(4, yL, 11, yF, r);
      if (ll > 5) g.rect(3, yL + 3, 12, yF, r);
      g.col(6, yL + 1, yF, dark(r));
      g.col(9, yL + 3, yF, dark(r));
      g.col(3, yL + 3, yF, lite(r));
      g.row(yF, 3, 12, dark(r));
    } else if (o.legs !== false && ll > 0) {
      g.rect(4, yL, 11, yF, leg);
      g.col(4, yL, yF - 2, lite(leg));
      g.col(7, yL + 1, yF, vd(leg));
      if (o.shoe !== false) {
        g.rect(4, yF - 1, 6, yF, shoe);
        g.rect(8, yF - 1, 11, yF, shoe);
        g.set(3, yF, shoe);
        g.set(12, yF, shoe);
      }
    }
    // torso
    g.rect(5, yT, 10, yL - 1, top);
    g.row(yT, 4, 11, top);
    if (o.coat) {
      g.rect(4, yL, 11, yL + (o.coatLen || 5), o.coat);
      g.col(7, yL + 1, yL + (o.coatLen || 5), vd(o.coat));
    }
    if (o.neck !== false && o.head !== false) g.rect(7, yT, 8, yT, dark(skin));
    if (o.shirt) {
      g.rect(7, yT, 8, yT + 4, o.shirt);
      g.pts([[6, yT], [9, yT]], o.shirt);
    }
    if (o.tie) g.col(7, yT + 1, yT + 4, o.tie);
    if (o.belt) g.row(yL - 1, 5, 10, o.belt);
    if (o.apron) {
      g.rect(5, yT + 3, 10, yL + 4, o.apron);
      g.rect(6, yT + 1, 9, yT + 2, o.apron);
    }
    if (o.body) o.body(g, yT, yL, yF);
    // arms
    const sides = [
      [poses.l, g],
      [poses.r, flipX(g, 15)],
    ];
    for (const [pose, v] of sides) {
      if (pose === 'down') v.col(4, yT + 1, yL - 1, vd(slv));
      arm(v, pose, yT, tl, slv, hand);
    }
    // head
    if (o.head !== false) {
      const h = at(g, o.hx || 0, hy);
      if (o.hood) {
        hood(h, o.hood);
        g.row(yT, 3, 12, o.hood);
        g.pts([[2, yT + 1], [13, yT + 1]], o.hood);
        if (o.face === 'void') {
          h.rect(5, 4, 10, 10, NIGHT);
          h.row(11, 6, 9, NIGHT);
          if (o.eye) h.pts([[6, 6], [9, 6]], o.eye);
        } else if (o.face === 'skull') {
          h.rect(5, 4, 10, 10, NIGHT);
          skull(h, 4, 3, o.skin || BONE);
          h.col(4, 4, 9, o.hood);
          h.col(11, 4, 9, dark(o.hood));
          h.row(3, 5, 10, o.hood);
        } else {
          h.rect(5, 4, 10, 10, skin);
          h.row(11, 6, 9, skin);
          h.row(4, 5, 10, dark(skin));
          (FACES[o.face || 'calm'] || FACES.calm)(h, 4, 3, skin, o.eye || K);
        }
      } else {
        if (o.face === 'skull') skull(h, 4, 3, o.skin || BONE, o.eye || K);
        else {
          face(h, 4, 3, skin);
          (FACES[o.face || 'calm'] || FACES.calm)(h, 4, 3, skin, o.eye || K);
        }
        if (o.hair) (HAIR[o.hair[0]] || HAIR.crop)(h, o.hair[1], o.hair[2]);
        if (o.hat) (HATS[o.hat[0]] || HATS.brim)(h, o.hat[1], o.hat[2]);
      }
    }
    if (o.over) o.over(g, yT, yL, yF);
    return { yT, yL, yF };
  }
  /** A sprite of one figure: pad = [left, top, right] extra room for hats, raised arms and things carried. */
  function fig(slug, o, pad = [0, 0, 0], more) {
    const [l, t, r] = pad,
      h = 12 + (o.tl || 10) + (o.ll == null ? 10 : o.ll) + 1 + t;
    S[slug] = {
      w: 16 + l + r,
      h,
      draw(c) {
        const g = at(prep(c), l, t);
        man(g, o);
        if (o.after) return o.after(c, g);
      },
      ...more,
    };
  }
  /** Small things figures carry. */
  const candle = (g, x, y) => {
    g.col(x, y, y + 3, C.cream);
    g.set(x, y - 1, C.flame);
    g.set(x, y - 2, C.flameLight);
  };
  const lantern = (g, x, y) => {
    g.col(x + 1, y - 2, y - 1, C.ironDark);
    g.rect(x, y, x + 2, y + 4, C.ironDark);
    g.rect(x, y + 1, x + 2, y + 3, C.flame);
    g.set(x + 1, y + 2, C.flameLight);
  };
  const blade = (g, x, y, len = 5, dir = -1) => {
    g.col(x, y, y + dir * (len - 1), C.steel);
    g.set(x, y - dir, C.woodDark);
    g.pts([[x - 1, y - dir], [x + 1, y - dir]], C.brass);
    g.set(x, y - 2 * dir, C.woodDark);
  };
  const blood = (g, list) => g.pts(list, C.blood);

  /* ---------- our own helpers ---------- */
  /** A figure with room round it: pad = [left, top, right]; under() draws behind it, over() in front. */
  function figure(slug, o, pad = [0, 0, 0], under, over, more) {
    const [l, t, r] = pad;
    S[slug] = {
      w: 16 + l + r,
      h: 12 + (o.tl || 10) + (o.ll == null ? 10 : o.ll) + 1 + t,
      draw(c) {
        const g = at(prep(c), l, t);
        if (under) under(g, c);
        const m = man(g, o);
        if (over) return over(g, c, m);
      },
      ...more,
    };
  }
  /** Recolour what is drawn in a box. */
  const tint = (c, x0, y0, x1, y1, fn) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y)) c.set(x, y, fn(c.get(x, y), x, y));
  };
  /* things carried */
  const sword = (g, x, yTip, len, col = C.steel) => {
    g.col(x, yTip, yTip + len - 1, col);
    g.col(x + 1, yTip + 1, yTip + len - 1, dark(col));
    g.row(yTip + len, x - 1, x + 2, C.brass);
    g.rect(x, yTip + len + 1, x + 1, yTip + len + 2, C.woodDark);
  };
  const dagger = (g, x, yTip, len = 4) => {
    g.col(x, yTip, yTip + len - 1, C.steel);
    g.row(yTip + len, x - 1, x + 1, C.brass);
    g.set(x, yTip + len + 1, C.woodDark);
  };
  const staff = (g, x, y0, y1, col = C.wood) => {
    g.col(x, y0, y1, col);
    g.pts([[x, y0 + 5], [x, y0 + 13], [x, y0 + 21]], dark(col));
  };
  /** A bow seen from the front, held upright: the stave bends away from the figure (d = 1: to the right). */
  const bow = (g, x, y0, y1, d = 1, col = C.woodLight) => {
    const m = (y0 + y1) >> 1;
    g.col(x, y0, y1, hex('#b9b3a0')); // the string
    for (let y = y0; y <= y1; y++) {
      const t = Math.abs(y - m) / (m - y0),
        b = Math.round(3 * (1 - t * t));
      g.set(x + d * b, y, col);
      if (b >= 2) g.set(x + d * (b - 1), y, K);
    }
    g.set(x + d * 3, m, dark(col));
  };
  const scythe = (g, x, y0, y1, d = -1) => {
    g.col(x, y0, y1, C.woodDark);
    g.col(x, y0, y0 + 1, C.ironDark);
    // the blade: a long hook over the head
    for (let i = 0; i <= 9; i++) {
      const y = y0 + Math.round((i * i) / 14);
      g.set(x + d * i, y, C.steel);
      if (i < 8) g.set(x + d * i, y + 1, i < 5 ? C.steel : C.stoneLight);
      if (i < 4) g.set(x + d * i, y + 2, dark(C.steel));
    }
  };
  const roundShield = (g, cx, cy, r, col, boss = C.brass) => {
    g.oval(cx - r, cy - r, cx + r, cy + r, C.ironDark);
    g.oval(cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1, col);
    g.oval(cx - r + 1, cy - r + 1, cx + 1, cy + 1, lite(col));
    g.oval(cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2, col);
    g.rect(cx - 1, cy - 1, cx, cy, boss);
    g.set(cx, cy, dark(boss));
  };
  const axe = (g, x, y0, y1, d = 1) => {
    g.col(x, y0, y1, C.woodDark);
    g.poly([[x + d, y0 + 1], [x + d * 4, y0 - 1], [x + d * 5, y0 + 3], [x + d * 4, y0 + 7], [x + d, y0 + 5]], C.steel);
    g.line(x + d * 5, y0, x + d * 5, y0 + 6, lite(C.steel));
    g.line(x + d, y0 + 5, x + d * 3, y0 + 6, dark(C.steel));
  };
  const club = (g, x, y0, y1, col = C.wood) => {
    g.rect(x, y0 + 8, x + 1, y1, col);
    g.rect(x - 1, y0 + 1, x + 2, y0 + 8, col);
    g.row(y0, x, x + 1, col);
    g.col(x - 1, y0 + 1, y0 + 7, lite(col));
    g.col(x + 2, y0 + 2, y0 + 8, dark(col));
    g.pts([[x - 2, y0 + 3], [x + 3, y0 + 5], [x - 2, y0 + 6]], C.bone); // spikes
  };
  /** Pointed ears either side of the doll's head. */
  const ears = (g, skin, len = 3, y = 6) => {
    for (let i = 0; i < len; i++) {
      g.col(3 - i, y - (i ? i - 1 : 0), y + 2 - i, i ? skin : dark(skin));
      g.col(12 + i, y - (i ? i - 1 : 0), y + 2 - i, dark(skin));
    }
  };
  const hornsUp = (g, col, y = 2, n = 3) => {
    for (let i = 0; i < n; i++) {
      g.set(4 - (i > 1 ? 1 : 0), y - i, col);
      g.set(11 + (i > 1 ? 1 : 0), y - i, dark(col));
    }
    g.set(5, y, col);
    g.set(10, y, dark(col));
  };

  /* ================= SLIMES: wet mounds with something caught inside ================= */
  const mound = (c, cx, yT, yB, rx, col) => {
    for (let y = yT; y <= yB; y++) {
      const t = (yB - y) / (yB - yT + 1),
        hw = rx * Math.sqrt(1 - t * t * 0.97);
      c.row(y, Math.round(cx - hw), Math.round(cx + hw) - 1, col);
    }
  };
  function slime(c, cx, yT, yB, rx, col, o = {}) {
    const H = yB - yT + 1,
      core = o.core || dark(col);
    mound(c, cx, yT, yB, rx, col);
    c.row(yB, cx - rx - 1, cx + rx, col); // it spreads on the floor
    mound(c, cx + 1, yT + Math.round(H * 0.42), yB - 1, rx - 3, core); // the darker heart seen through the skin
    c.row(yB, cx - rx - 1, cx + rx, dark(col));
    tint(c, cx + rx - 3, yT, cx + rx, yB - 1, (p, x, y) => (c.get(x + 2, y) ? p : p === core ? p : dark(col)));
    // wet light on the upper left
    for (let y = yT; y < yT + Math.ceil(H * 0.55); y++)
      for (let x = cx - rx; x < cx; x++)
        if (c.get(x, y) && !c.get(x - 1, y)) {
          c.set(x + 1, y, lite(col));
          break;
        }
    const gx = cx - Math.round(rx * 0.45),
      gy = yT + Math.max(1, Math.round(H * 0.2));
    c.set(gx, gy, o.glint || blend(lite(col), C.white, 0.6));
    if (rx > 5) c.set(gx + 1, gy - 1, o.glint || blend(lite(col), C.white, 0.6));
    if (o.eyes !== false) {
      const ey = yT + Math.round(H * 0.38),
        ex = Math.max(2, Math.round(rx * 0.35)),
        e = o.eye || vd(col),
        eh = rx > 9 ? 2 : 1;
      c.rect(cx - ex - 1, ey, cx - ex - 1 + (rx > 9 ? 1 : 0), ey + eh, e);
      c.rect(cx + ex - (rx > 9 ? 1 : 0), ey, cx + ex, ey + eh, e);
    }
  }
  const SG = hex('#5f8a4a'),
    SB = hex('#3f6f9a'),
    SR = hex('#a83a2a'),
    SI = hex('#a9cdd6'),
    SP = hex('#6d4a8a'),
    SY = hex('#c2a03c'),
    ST = hex('#3f8a80'),
    SK = hex('#c9849a');
  sp('slime-green', 16, 11, (c) => {
    slime(c, 8, 1, 9, 6, SG);
    c.pts([[8, 7], [9, 7], [10, 7], [11, 6]], C.bone); // a small bone it has not finished with
    c.set(7, 6, C.bone);
  });
  sp('slime-blue', 16, 12, (c) => {
    slime(c, 8, 2, 10, 6, SB);
    c.pts([[9, 7], [11, 8]], hex('#8fb8d0')); // bubbles
    c.set(4, 1, SB); // a drop thrown up
    c.pts([[0, 10], [15, 10]], dark(SB));
  });
  sp('slime-fire', 16, 18, (c) => {
    c.poly([[5, 8], [4, 4], [6, 6], [7, 1], [9, 5], [11, 2], [11, 8]], C.flame);
    c.poly([[6, 8], [7, 4], [8, 6], [10, 5], [10, 8]], C.flameLight);
    slime(c, 8, 8, 16, 6, SR, { core: C.flame, eye: K, glint: C.flameLight });
    c.pts([[8, 14], [9, 13]], C.flameLight);
    c.pts([[2, 5], [13, 3]], C.flame); // sparks
  });
  sp('slime-ice', 16, 16, (c) => {
    slime(c, 8, 6, 14, 6, SI, { core: hex('#5f8fae'), eye: hex('#27425c'), glint: C.white });
    for (const [x, y0, hgt] of [[4, 7, 4], [7, 5, 5], [10, 6, 5], [12, 8, 3]]) {
      c.poly([[x - 1, y0 + 1], [x, y0 - hgt + 1], [x + 1, y0 + 1]], hex('#d6ecee'));
      c.col(x + 1, y0 - 1, y0 + 1, hex('#7fb0c4'));
    }
    c.pts([[10, 12], [5, 12]], C.white);
  });
  sp('slime-poison', 16, 14, (c) => {
    slime(c, 8, 4, 12, 6, SP, { eye: hex('#b7d24a') });
    c.pts([[9, 10], [10, 9]], hex('#9a7ab8'));
    c.pts([[5, 2], [10, 1], [12, 3]], hex('#9a7ab8')); // bubbles of fume
    c.set(10, 2, null);
    c.pts([[0, 12], [15, 12]], dark(SP));
  });
  sp('slime-gold', 16, 11, (c) => {
    slime(c, 8, 1, 9, 6, SY, { core: hex('#8a6a22'), glint: hex('#f2e6a8') });
    c.pts([[8, 7], [10, 6], [11, 8]], hex('#f2e6a8')); // coins sunk in it
    c.pts([[9, 7], [11, 6]], C.gold);
  });
  sp('slime-king', 30, 24, (c) => {
    slime(c, 15, 8, 22, 12, ST, { eye: K });
    c.pts([[15, 18], [16, 18], [17, 17], [18, 18], [13, 19]], C.bone);
    c.rect(18, 15, 19, 16, C.bone); // a skull adrift in it
    c.set(18, 16, K);
    c.rect(10, 5, 19, 8, C.gold); // the crown, sunk into its top
    for (const x of [10, 14, 15, 19]) c.col(x, 2, 4, C.gold);
    c.pts([[11, 4], [18, 4], [13, 4], [16, 4]], C.gold);
    c.row(8, 10, 19, dark(C.gold));
    c.col(10, 2, 7, lite(C.gold));
    c.rect(14, 6, 15, 7, C.red);
    c.pts([[11, 6], [18, 6]], hex('#f2e6a8'));
  });
  sp('slime-tiny', 10, 7, (c) => {
    slime(c, 5, 1, 5, 3, SK, { eyes: false, core: SK });
    c.pts([[4, 3], [6, 3]], vd(SK));
  });

  /* ================= THE WALKING DEAD ================= */
  /** A skeleton in the doll's lay-out (0..15 across, feet on row 31). arms: 'down' | 'up' per side. */
  function bones(g, o = {}) {
    const B = o.col || BONE,
      D = dark(B),
      V = hex('#1b1820');
    // legs
    for (const [x, cl] of [[5, B], [9, D]]) {
      g.rect(x, 23, x + 1, 30, cl);
      g.rect(x - (x === 5 ? 1 : 0), 26, x + 1 + (x === 9 ? 1 : 0), 27, B); // knee
      g.row(31, x - 1, x + 2, cl);
    }
    g.col(5, 23, 30, B);
    // pelvis
    g.rect(4, 21, 11, 22, B);
    g.rect(7, 22, 8, 22, V);
    g.pts([[4, 21], [11, 21]], D);
    // spine and ribs
    g.rect(5, 13, 10, 19, V);
    g.rect(7, 12, 8, 21, D);
    for (const y of [13, 15, 17]) {
      g.row(y, 5, 10, B);
      g.set(10, y, D);
    }
    g.row(19, 6, 9, B);
    g.row(12, 3, 12, B); // shoulders
    // arms
    const arm1 = (v, pose) => {
      if (pose === 'up') {
        v.rect(1, 6, 2, 12, B);
        v.rect(1, 9, 3, 9, B);
        v.rect(0, 3, 2, 5, B);
      } else {
        v.rect(2, 13, 3, 22, B);
        v.row(17, 1, 3, B); // elbow
        v.rect(1, 23, 3, 24, B);
        v.set(2, 25, B);
      }
    };
    arm1(g, (o.arms && o.arms.l) || 'down');
    arm1(flipX(g, 15), (o.arms && o.arms.r) || 'down');
    skull(g, 4, 3, B);
  }
  sp('skeleton', 16, 33, (c) => {
    bones(c);
    c.pts([[9, 3], [10, 4]], vd(BONE)); // a crack in the skull
  });
  sp('skeleton-warrior', 22, 35, (c) => {
    const g = at(c, 4, 2);
    bones(g);
    HATS.helmet(g, C.rust);
    skull(g, 4, 3, BONE);
    g.row(3, 4, 11, C.rust);
    g.rect(4, 2, 11, 3, C.rust);
    g.row(1, 5, 10, lite(C.rust));
    g.col(7, 4, 6, C.rust); // nose guard
    g.pts([[4, 4], [11, 4]], dark(C.rust));
    sword(g, 13, 8, 13, hex('#8a8478'));
    g.pts([[13, 12], [14, 16]], C.rust);
    roundShield(g, 1, 19, 5, C.wood, C.iron);
    g.pts([[-1, 21], [3, 17]], C.woodDark);
  });
  sp('skeleton-archer', 22, 34, (c) => {
    const g = at(c, 2, 1);
    g.rect(11, 9, 13, 19, C.woodDark); // the quiver on its back
    g.pts([[11, 8], [13, 7], [12, 8]], C.bone);
    bones(g);
    hood(g, hex('#4a5e36'));
    g.rect(5, 4, 10, 10, hex('#1b1820'));
    skull(g, 4, 3, BONE);
    g.col(4, 4, 9, hex('#4a5e36'));
    g.col(11, 4, 9, dark(hex('#4a5e36')));
    g.row(3, 5, 10, hex('#4a5e36'));
    g.row(12, 3, 12, hex('#4a5e36'));
    g.line(4, 13, 10, 19, C.woodDark); // the strap
    bow(g, 14, 9, 30, 1);
    g.rect(13, 19, 15, 20, BONE);
  });
  figure(
    'lich',
    { hood: PURPLE, face: 'skull', skin: hex('#cfc8a8'), top: PURPLE, robe: PURPLE, sleeve: dark(PURPLE), hand: BONE },
    [1, 4, 4],
    null,
    (g) => {
      g.pts([[6, 6], [9, 6]], hex('#7fd27a')); // the lights in the sockets
      g.row(0, 4, 11, C.gold); // an old crown over the hood
      for (const x of [4, 7, 8, 11]) g.col(x, -2, -1, C.gold);
      g.set(7, 0, C.red);
      g.col(7, 14, 31, C.gold); // the gilt hem of the robe
      g.col(8, 14, 31, dark(C.gold));
      g.rect(6, 13, 9, 13, C.gold);
      staff(g, 16, 2, 31, C.woodDark);
      g.rect(15, -2, 17, 1, hex('#4f9a56'));
      g.set(15, -2, hex('#a8e0a0'));
      g.pts([[16, -3], [14, 0], [18, 0]], C.woodDark);
      g.rect(12, 20, 14, 22, BONE);
    },
  );
  const ROT = hex('#7c9668');
  figure(
    'zombie',
    { skin: ROT, face: 'dead', hair: ['thin', hex('#3a3428')], top: hex('#3f6a6a'), legs: hex('#3a3440'), shoe: hex('#2a2224'), arms: 'fwd' },
    [0, 0, 0],
    null,
    (g) => {
      g.set(6, 6, C.white); // one eye still open
      g.rect(8, 9, 9, 10, K); // the jaw hangs
      g.set(8, 9, C.bone);
      g.pts([[5, 21], [7, 21], [8, 20], [10, 21]], hex('#3a3440')); // the shirt in rags
      g.pts([[9, 15], [9, 16], [10, 16], [6, 18]], C.blood);
      g.pts([[5, 14], [10, 19]], dark(hex('#3f6a6a')));
      g.rect(9, 25, 10, 26, ROT); // a torn knee
      g.pts([[12, 4], [12, 5]], C.blood);
      g.clear(8, 31);
      g.clear(9, 31); // one shoe lost
      g.rect(8, 30, 11, 31, dark(ROT));
    },
  );
  const BAND = hex('#c9bc94');
  figure(
    'mummy',
    { skin: BAND, face: 'none', top: BAND, legs: BAND, shoe: false, hand: BAND, arms: { l: 'fwd', r: 'down' } },
    [0, 0, 1],
    null,
    (g) => {
      const D = hex('#8f8462');
      for (const y of [1, 9, 11]) g.row(y + 2, 4 + (y === 9 ? 1 : 0), 11 - (y === 9 ? 1 : 0), D);
      g.rect(5, 5, 10, 6, hex('#2a2420')); // the slit for the eyes
      g.pts([[6, 6], [9, 6]], YEL);
      g.line(5, 8, 10, 9, D);
      for (const y of [14, 16, 18, 20]) g.line(5, y + 1, 10, y, D);
      for (const y of [23, 25, 27, 29]) {
        g.line(4, y, 6, y + 1, D);
        g.line(8, y + 1, 11, y, D);
      }
      g.pts([[12, 15], [13, 17], [12, 19], [1, 14], [2, 16]], D);
      g.col(14, 21, 27, BAND); // a loose end trailing from the wrist
      g.set(15, 28, BAND);
      g.set(14, 24, D);
      g.pts([[7, 16], [6, 26]], hex('#6b5a3c'));
    },
  );
  const VSK = hex('#c5c2c2'),
    VBK = hex('#1d1a24');
  figure(
    'vampire',
    { skin: VSK, face: 'fangs', eye: REDEYE, hair: ['widow', hex('#15131a')], top: VBK, shirt: C.white, legs: VBK, shoe: hex('#0f0d14'), sleeve: VBK, hand: VSK, belt: C.wine },
    [2, 1, 2],
    (g) => {
      g.poly([[-1, 13], [16, 13], [17, 31], [-2, 31]], VBK); // the cape
      g.poly([[1, 14], [14, 14], [15, 31], [0, 31]], C.wine);
      g.col(-1, 14, 30, hex('#3a3444'));
      g.poly([[1, 12], [2, 6], [4, 10], [4, 13]], VBK); // the high collar
      g.poly([[14, 12], [13, 6], [11, 10], [11, 13]], VBK);
      g.col(3, 9, 12, C.wine);
      g.col(12, 9, 12, C.wine);
    },
    (g) => {
      g.set(7, 13, C.blood); // a red stone at the throat
      for (const x of [1, 6, 9, 14]) g.clear(x, 31);
      g.pts([[0, 31], [15, 31]], C.wine);
    },
  );
  const WSK = hex('#7f9a5a'),
    WBK = hex('#2a2433');
  figure(
    'witch',
    { skin: WSK, face: 'grin', eye: K, hair: ['long', hex('#3a3340'), 17], hat: ['witch', WBK, hex('#6d4a8a')], top: WBK, robe: WBK, sleeve: hex('#3a3246'), hand: WSK },
    [1, 7, 4],
    null,
    (g) => {
      g.pts([[8, 7], [8, 8], [9, 8]], dark(WSK)); // the hooked nose
      g.set(5, 9, vd(WSK)); // a wart
      g.row(21, 5, 10, hex('#6d4a8a'));
      g.set(7, 21, C.brass);
      staff(g, 16, 2, 31, hex('#5a4030'));
      g.pts([[15, 2], [17, 1], [15, 0], [17, -1]], hex('#5a4030')); // a claw of twigs round the lamp
      g.rect(15, -3, 17, -1, C.flame);
      g.set(16, -2, C.flameLight);
      g.set(15, -3, null);
      g.set(17, -3, null);
      ragged(g.c, g.dy + 31, 2, 5);
    },
  );

  /*@@MONSTERS@@*/
  return S;
};
