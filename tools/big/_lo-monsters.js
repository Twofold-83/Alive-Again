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
    c.line(8, 8, 11, 6, C.bone); // a small bone it has not finished with
    c.pts([[7, 8], [8, 7], [11, 5], [12, 6]], C.bone);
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


  /* ================= GOBLINS AND ORCS ================= */
  const GOB = hex('#6f8f45'),
    GRAG = hex('#6b4e34');
  const goblin = (slug, o, pad, under, over) =>
    figure(
      slug,
      { skin: GOB, face: 'angry', eye: YEL, top: GRAG, legs: hex('#4a3a2c'), shoe: false, tl: 7, ll: 6, ...o },
      pad,
      (g, c) => {
        ears(g, GOB, 4, 6);
        if (under) under(g, c);
      },
      (g, c, m) => {
        g.pts([[7, 7], [8, 7], [8, 8]], dark(GOB)); // a long nose
        g.pts([[5, 9], [10, 9]], C.bone); // teeth at the corners of the mouth
        if (!o.robe) {
          g.rect(4, m.yF - 1, 6, m.yF, GOB); // bare feet
          g.rect(9, m.yF - 1, 11, m.yF, dark(GOB));
          g.pts([[3, m.yF], [12, m.yF]], GOB);
        }
        if (over) over(g, c, m);
      },
    );
  goblin('goblin', { belt: hex('#2e2620') }, [3, 1, 3], null, (g) => {
    g.pts([[6, 14], [9, 16], [6, 17]], dark(GRAG)); // patches
    g.pts([[5, 19], [7, 20], [10, 19]], null);
    g.pts([[5, 2], [7, 1], [10, 2]], hex('#2e2a22')); // a few hairs
  });
  goblin('goblin-warrior', { hat: ['cap', hex('#5a4030')], belt: hex('#2e2620') }, [4, 1, 4], null, (g) => {
    g.row(12, 4, 11, C.red); // a red rag round the neck
    g.pts([[5, 13], [5, 14]], C.red);
    dagger(g, 14, 9, 5);
    g.rect(12, 16, 14, 18, GOB);
    roundShield(g, 1, 16, 3, hex('#6b4630'), C.iron);
  });
  goblin('goblin-archer', { hood: hex('#55603a'), top: hex('#55603a'), sleeve: GRAG }, [3, 1, 5], (g) => {
    g.rect(11, 9, 13, 16, C.woodDark);
    g.pts([[11, 8], [13, 7]], C.bone);
  }, (g) => {
    g.pts([[6, 6], [9, 6]], YEL);
    g.pts([[5, 5], [6, 5], [9, 5], [10, 5]], K);
    g.line(4, 13, 10, 18, C.woodDark);
    bow(g, 14, 8, 24, 1);
    g.rect(13, 16, 15, 17, GOB);
  });
  goblin('goblin-shaman', { top: PURPLE, robe: PURPLE, sleeve: dark(PURPLE), ll: 6 }, [3, 5, 5], null, (g) => {
    g.rect(4, 2, 11, 3, C.red); // a red band with feathers
    g.row(1, 5, 10, C.red);
    g.line(9, 1, 11, -4, C.bone);
    g.line(10, 1, 13, -2, hex('#b3692c'));
    g.line(6, 1, 5, -2, hex('#4a5e36'));
    g.pts([[6, 13], [9, 13], [7, 14], [8, 14]], C.bone); // a string of teeth
    staff(g, 16, 2, 24, hex('#5a4030'));
    g.rect(15, -2, 17, 1, C.bone); // a small skull on the staff
    g.pts([[15, -1], [17, -1]], K);
    g.pts([[15, 2], [17, 3]], C.red);
    g.rect(12, 17, 14, 18, GOB);
  });
  const ORC = hex('#5d7350'),
    ORCA = hex('#4a4038');
  const tusks = (g) => {
    g.pts([[5, 9], [5, 8], [10, 9], [10, 8]], C.bone);
    g.row(9, 6, 9, K);
  };
  figure(
    'orc',
    { skin: ORC, face: 'angry', eye: REDEYE, top: ORCA, legs: hex('#3a3230'), shoe: hex('#2a2422'), belt: C.rust, tl: 11, ll: 10 },
    [2, 2, 7],
    null,
    (g) => {
      tusks(g);
      g.rect(6, 0, 9, 2, hex('#1e1b22')); // a knot of black hair
      g.rect(7, -1, 8, -1, hex('#1e1b22'));
      g.row(3, 5, 10, hex('#1e1b22'));
      ears(g, ORC, 2, 6);
      g.rect(0, 11, 4, 13, C.iron); // iron on the shoulders
      g.rect(11, 11, 15, 13, C.ironDark);
      g.row(11, 0, 4, C.steel);
      g.pts([[1, 10], [14, 10]], C.steel);
      g.line(5, 14, 10, 20, hex('#2e2620')); // a strap
      g.pts([[6, 17], [9, 15], [6, 20]], C.rust);
      axe(g, 16, 6, 32, 1);
      g.rect(12, 22, 16, 23, ORC);
    },
  );
  figure(
    'orc-chief',
    { skin: ORC, face: 'angry', eye: YEL, top: C.iron, sleeve: C.iron, legs: C.ironDark, shoe: hex('#1e1b22'), belt: C.brass, tl: 11, ll: 10 },
    [3, 5, 8],
    (g) => {
      g.poly([[0, 12], [15, 12], [17, 31], [-2, 31]], hex('#7a2228')); // a red cloak
      g.col(-1, 16, 30, hex('#9a3430'));
    },
    (g) => {
      tusks(g);
      g.rect(4, 1, 11, 4, C.iron); // the helmet
      g.row(0, 5, 10, C.iron);
      g.row(1, 5, 9, C.steel);
      g.col(7, 4, 7, C.iron);
      g.pts([[4, 5], [11, 5]], C.ironDark);
      for (const [d, x] of [[-1, 3], [1, 12]]) {
        g.line(x, 3, x + d * 2, 1, C.bone); // the horns
        g.line(x + d * 2, 1, x + d * 2, -3, C.bone);
        g.set(x + d, 3, dark(C.bone));
      }
      g.rect(-1, 10, 4, 13, C.iron); // pauldrons
      g.rect(11, 10, 16, 13, C.ironDark);
      g.row(10, -1, 4, C.steel);
      g.pts([[0, 9], [15, 9], [2, 9], [13, 9]], C.steel);
      g.col(7, 13, 21, C.steel); // the breastplate
      g.row(16, 5, 10, C.ironDark);
      g.rect(7, 13, 8, 14, C.brass);
      g.rect(5, 27, 6, 28, C.steel); // greaves
      g.rect(9, 27, 10, 28, C.steel);
      // a double axe
      g.col(18, 0, 32, C.woodDark);
      g.poly([[19, 2], [22, 0], [23, 4], [22, 8], [19, 6]], C.steel);
      g.poly([[17, 2], [14, 0], [13, 4], [14, 8], [17, 6]], C.steel);
      g.col(23, 1, 7, lite(C.steel));
      g.col(13, 2, 6, lite(C.steel));
      g.pts([[14, 7], [22, 7]], dark(C.steel));
      g.rect(17, 22, 19, 23, ORC);
      g.set(18, -1, C.iron);
    },
  );

  /* ================= WICKED PEOPLE ================= */
  const DK = hex('#2a2a34'),
    DKL = hex('#4a4a58');
  figure(
    'dark-knight',
    { skin: DK, face: 'none', top: DK, sleeve: DK, legs: hex('#22222c'), shoe: hex('#14141a'), hand: hex('#14141a'), belt: C.wine, neck: false, tl: 11, ll: 10 },
    [3, 4, 5],
    (g) => {
      g.poly([[1, 13], [14, 13], [16, 32], [-1, 32]], hex('#3a1418')); // a torn cloak
      for (const x of [-1, 2, 5, 11, 15]) g.clear(x, 32);
      for (const x of [2, 11]) g.clear(x, 31);
    },
    (g) => {
      g.rect(4, 2, 11, 11, DK); // the closed helm
      g.row(1, 5, 10, DK);
      g.row(1, 6, 8, DKL);
      g.col(4, 2, 9, DKL);
      g.col(11, 3, 11, hex('#1a1a22'));
      g.row(6, 5, 10, K); // the slit
      g.pts([[6, 6], [9, 6]], REDEYE);
      g.col(7, 7, 10, hex('#1a1a22'));
      g.pts([[5, 8], [5, 10], [10, 8], [10, 10]], K); // breathing holes
      g.rect(7, -3, 8, 0, C.wine); // a plume
      g.pts([[9, -2], [9, -1], [10, 0], [7, -4]], C.wine);
      g.rect(-1, 10, 4, 13, DK); // pauldrons
      g.rect(11, 10, 16, 13, hex('#1e1e28'));
      g.row(10, -1, 4, DKL);
      g.pts([[-2, 11], [17, 11]], DKL);
      g.row(13, 5, 10, DKL);
      g.col(7, 14, 21, hex('#1a1a22'));
      g.rect(7, 16, 8, 17, C.wine);
      g.rect(4, 26, 6, 27, DKL); // knee plates
      g.rect(9, 26, 11, 27, hex('#3a3a46'));
      g.rect(15, 24, 16, 31, hex('#77747a')); // the sword, point on the ground
      g.col(16, 24, 31, hex('#4f4d56'));
      g.col(15, 32, 32, hex('#77747a'));
      g.row(23, 13, 18, C.brass);
      g.rect(15, 19, 16, 22, hex('#3a1418'));
      g.rect(15, 18, 16, 18, C.brass);
    },
  );
  const CUL = hex('#7a2228');
  figure(
    'cultist',
    { hood: CUL, face: 'void', eye: hex('#d9d38a'), top: CUL, robe: CUL, sleeve: dark(CUL), hand: PALE, arms: 'hold' },
    [0, 0, 0],
    null,
    (g) => {
      g.rect(7, 12, 8, 15, C.cream); // a black candle held in both hands
      g.rect(7, 12, 8, 15, hex('#2a2428'));
      g.set(7, 11, C.flame);
      g.set(7, 10, C.flameLight);
      g.rect(6, 16, 9, 18, PALE);
      g.row(18, 6, 9, dark(PALE));
      g.row(21, 5, 10, C.straw); // a rope for a belt
      g.col(9, 22, 26, C.straw);
      g.pts([[9, 27], [10, 27]], dark(C.straw));
      g.row(31, 3, 12, hex('#3a1014'));
      g.pts([[5, 27], [5, 28], [6, 29]], hex('#3a1014')); // the hem is stained
    },
  );
  figure(
    'bandit',
    { skin: C.flesh, face: 'angry', hood: hex('#3a342e'), top: hex('#6b4e34'), sleeve: hex('#4f4a3a'), legs: hex('#3a3440'), shoe: hex('#2a2224'), belt: hex('#2e2620') },
    [3, 0, 3],
    (g) => {
      g.oval(9, 10, 16, 18, hex('#8a7a56')); // the sack on his back
      g.pts([[12, 9], [13, 9]], hex('#6b5a3c'));
    },
    (g) => {
      g.rect(5, 7, 10, 10, C.red); // a kerchief over nose and mouth
      g.row(11, 6, 9, C.red);
      g.pts([[5, 7], [10, 10], [9, 11]], dark(C.red));
      g.pts([[7, 9], [9, 8]], dark(C.red));
      g.line(5, 13, 10, 19, hex('#2e2620'));
      g.set(7, 21, C.brass);
      dagger(g, 0, 17, 4); // a knife held low
      g.rect(1, 21, 3, 22, C.flesh);
      g.row(22, 0, 1, C.brass);
      g.clear(0, 22);
      g.rect(0, 21, 0, 21, C.brass);
    },
  );
  const NEC = hex('#24202c');
  figure(
    'necromancer',
    { hood: NEC, face: 'hollow', skin: hex('#b9b8a8'), eye: K, top: NEC, robe: NEC, sleeve: hex('#322c3c'), hand: hex('#b9b8a8'), arms: { l: 'hold', r: 'down' } },
    [6, 4, 3],
    null,
    (g) => {
      g.row(12, 3, 12, hex('#5d4274')); // a purple cowl and sash
      g.line(4, 13, 10, 21, hex('#5d4274'));
      g.col(3, 24, 31, hex('#3a3446'));
      g.row(31, 3, 12, hex('#5d4274'));
      g.rect(5, 14, 8, 17, BONE); // a skull held up in the left hand
      g.row(18, 6, 7, BONE);
      g.pts([[5, 15], [7, 15]], K);
      g.pts([[6, 17], [8, 17]], vd(BONE));
      g.pts([[5, 12], [8, 12], [6, 11]], hex('#8f6ab8')); // a breath of light from it
      scythe(g, 14, -3, 31, -1);
      g.rect(13, 20, 15, 22, hex('#b9b8a8'));
    },
  );
  const RPR = hex('#1c1a22');
  figure(
    'reaper',
    { hood: RPR, face: 'skull', skin: hex('#d8d0b4'), top: RPR, robe: RPR, sleeve: hex('#2a2732'), hand: BONE, tl: 12, ll: 13 },
    [7, 5, 3],
    null,
    (g, c) => {
      g.col(3, 15, 36, hex('#35323e'));
      g.col(5, 26, 36, hex('#2a2732'));
      g.row(24, 5, 10, hex('#2a2732'));
      for (const x of [3, 4, 7, 8, 12]) g.clear(x, 36);
      for (const x of [4, 8, 11]) g.clear(x, 35);
      g.clear(8, 34);
      scythe(g, 14, -4, 36, -1);
      g.rect(13, 21, 15, 23, BONE);
      g.pts([[13, 24], [15, 24]], BONE);
      g.rect(1, 23, 3, 24, BONE);
      g.pts([[1, 25], [3, 25]], BONE);
    },
  );
  const PUM = hex('#c06a24');
  figure(
    'pumpkin-man',
    { head: false, top: hex('#3a3440'), sleeve: hex('#3a3440'), legs: hex('#33303a'), shoe: hex('#4a3a2c'), hand: C.straw, arms: 'out', belt: C.straw },
    [5, 3, 5],
    null,
    (g) => {
      // the head: a carved pumpkin, lit from inside
      g.oval(2, 0, 13, 11, PUM);
      g.col(5, 1, 10, dark(PUM));
      g.col(10, 1, 10, dark(PUM));
      g.col(3, 3, 8, lite(PUM));
      g.col(13, 3, 8, dark(PUM));
      g.rect(7, -2, 8, 0, hex('#4a5e36'));
      g.set(9, -2, hex('#4a5e36'));
      g.poly([[4, 5], [6, 3], [6, 5]], C.flameLight);
      g.poly([[11, 5], [9, 3], [9, 5]], C.flameLight);
      g.pts([[5, 5], [10, 5]], C.flame);
      g.row(8, 4, 11, C.flameLight);
      g.pts([[5, 9], [7, 9], [8, 9], [10, 9], [3, 7], [12, 7]], C.flameLight);
      g.pts([[6, 8], [9, 8]], PUM);
      g.pts([[7, 6], [8, 6]], C.flame);
      // straw at the neck, the cuffs and the ankles
      g.pts([[5, 12], [7, 12], [8, 13], [10, 12], [6, 13]], C.straw);
      g.pts([[-5, 12], [-5, 16], [-4, 17], [20, 12], [20, 16], [19, 17]], C.straw);
      g.pts([[4, 29], [6, 29], [9, 29], [11, 29], [3, 30], [12, 30]], C.straw);
      g.rect(8, 16, 9, 17, hex('#6b4e34')); // patches
      g.rect(5, 25, 6, 26, hex('#55603a'));
      g.pts([[6, 15], [6, 17], [6, 19]], C.brass);
    },
  );

  /* ================= DEVILS ================= */
  const wing = (g, x, y, d, s, col, mem, drop = 4) => {
    // a bat's wing from the shoulder at x, y; d: -1 left, 1 right; s: size
    const X = (i) => x + d * i;
    for (let i = 0; i <= s + 1; i++) {
      const top = i <= s ? y - i : y - s + 2,
        bot = y + drop + Math.round(i * 0.5) + [0, 1, 2, 1][i % 4];
      g.col(X(i), top, bot, mem);
      g.set(X(i), top, col);
    }
    g.line(X(s), y - s, X(s), y + drop + Math.round(s * 0.5) - 1, col);
    g.line(X(0), y + 1, X(4), y + drop + 2, col);
    if (s > 6) g.line(X(s), y - s, X(8), y + drop + 4, col);
  };
  const DEM = hex('#9a2f28');
  figure(
    'demon',
    { skin: DEM, face: 'angry', eye: YEL, top: DEM, sleeve: DEM, hand: hex('#3a1a1a'), legs: hex('#3a2a2c'), shoe: false, tl: 11, ll: 11, neck: false },
    [9, 5, 9],
    (g) => {
      wing(g, 3, 13, -1, 9, hex('#4a1a1c'), hex('#6b2224'));
      wing(g, 12, 13, 1, 9, hex('#3a1416'), hex('#571c1e'));
      g.line(11, 27, 15, 32, DEM); // the tail
      g.line(11, 28, 15, 33, DEM);
      g.line(15, 32, 18, 29, DEM);
      g.line(16, 32, 18, 30, DEM);
      g.poly([[17, 28], [19, 25], [20, 29]], hex('#3a1a1a'));
    },
    (g) => {
      for (const [d, x] of [[-1, 4], [1, 11]]) {
        g.line(x, 3, x + d, 0, hex('#2a2024')); // horns
        g.line(x + d, 0, x, -4, hex('#2a2024'));
        g.set(x, 2, hex('#2a2024'));
      }
      g.row(9, 6, 9, K);
      g.pts([[6, 10], [9, 10]], C.bone); // fangs
      g.set(7, 11, hex('#2a2024')); // a tuft on the chin
      g.set(8, 11, hex('#2a2024'));
      g.set(7, 12, hex('#2a2024'));
      g.row(15, 5, 10, dark(DEM)); // the chest
      g.col(7, 13, 20, dark(DEM));
      g.pts([[6, 17], [9, 17], [6, 19], [9, 19]], dark(DEM));
      g.rect(5, 21, 10, 22, hex('#2a2024')); // a loincloth
      g.rect(6, 23, 9, 25, hex('#2a2024'));
      g.speckle(4, 23, 11, 31, hex('#4a3638'), 4, 3); // shaggy legs
      g.rect(4, 32, 6, 33, hex('#1a1418')); // hooves
      g.rect(9, 32, 11, 33, hex('#1a1418'));
      g.pts([[1, 24], [3, 24], [12, 24], [14, 24]], hex('#3a1a1a')); // claws
    },
  );
  const IMP = hex('#b5483a');
  figure(
    'imp',
    { skin: IMP, face: 'grin', eye: YEL, top: IMP, sleeve: IMP, hand: IMP, legs: IMP, shoe: false, tl: 6, ll: 5, neck: false },
    [6, 3, 6],
    (g) => {
      wing(g, 3, 12, -1, 5, hex('#5a1e1e'), hex('#7a2a28'), 1);
      wing(g, 12, 12, 1, 5, hex('#4a1818'), hex('#682220'), 1);
      ears(g, IMP, 2, 6);
      g.line(10, 20, 14, 22, IMP); // the tail
      g.line(14, 22, 16, 20, IMP);
      g.poly([[15, 19], [17, 17], [17, 20]], hex('#5a1e1e'));
    },
    (g) => {
      g.pts([[5, 2], [5, 1], [4, 0], [10, 2], [10, 1], [11, 0]], hex('#2a2024')); // small horns
      g.pts([[2, 6], [13, 6]], YEL);
      g.pts([[6, 6], [9, 6]], YEL);
      g.pts([[5, 5], [6, 5], [9, 5], [10, 5]], K);
      g.oval(5, 14, 10, 17, hex('#c96a52')); // a pot belly
      g.set(7, 16, dark(IMP));
      g.rect(4, 21, 6, 22, dark(IMP));
      g.rect(9, 21, 11, 22, dark(IMP));
      g.pts([[3, 22], [12, 22]], dark(IMP));
    },
  );

  /* ================= VERMIN, SPIRITS AND SMALL HORRORS ================= */
  /** A limb of discs along a path, from radius r0 to r1: necks, tails, stalks. */
  const tube = (g, pts, r0, r1, col) => {
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let done = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx, by] = pts[i],
        len = Math.hypot(bx - ax, by - ay),
        n = Math.ceil(len * 2);
      for (let k = 0; k <= n; k++) {
        const t = k / n,
          r = r0 + ((r1 - r0) * (done + len * t)) / total,
          x = ax + (bx - ax) * t,
          y = ay + (by - ay) * t;
        if (r < 0.8) g.set(Math.round(x), Math.round(y), col);
        else g.oval(Math.round(x - r), Math.round(y - r), Math.round(x + r), Math.round(y + r), col);
      }
      done += len;
    }
  };
  /** The leftmost pixel drawn in each row y0..y1 gets a colour (n wide): a pale belly, a wet light. */
  const leftEdge = (c, y0, y1, col, n = 1, x0 = 0, only) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x < c.w; x++)
        if (c.get(x, y)) {
          for (let i = 0; i < n; i++) if (c.get(x + i, y) && (!only || c.get(x + i, y) === only)) c.set(x + i, y, col);
          break;
        }
  };

  const batS = (slug, col, eye, red) =>
    sp(slug, 26, 15, (c) => {
      const M = dark(col),
        B = mix(col, 0.5),
        top = [4, 3, 2, 1, 1, 1, 2, 2, 3, 4, 5],
        bot = [9, 10, 9, 10, 9, 8, 9, 8, 7, 7, 6];
      for (const d of [-1, 1]) {
        const X = (i) => (d < 0 ? 10 - i : 15 + i);
        for (let i = 0; i < 11; i++) {
          c.col(X(i), top[i] + 1, bot[i] + 1, d < 0 ? col : M);
          c.set(X(i), top[i] + 1, B);
        }
        c.line(X(0), 6, X(3), 10, B); // the finger bones
        c.line(X(4), 2, X(6), 9, B);
        c.line(X(5), 2, X(9), 7, B);
      }
      c.rect(10, 3, 15, 8, B); // head and furry body
      c.rect(11, 8, 14, 12, B);
      c.row(13, 12, 13, B);
      c.pts([[10, 2], [10, 1], [11, 2], [15, 2], [15, 1], [14, 2]], B);
      c.pts([[10, 0], [15, 0]], red ? B : null);
      c.pts([[11, 5], [14, 5]], eye);
      c.pts([[12, 7], [13, 7]], hex('#d8a0a0'));
      c.pts([[12, 8], [13, 8]], C.white);
      if (red) c.pts([[12, 9], [13, 10]], C.blood);
      c.pts([[12, 14], [13, 14]], vd(col));
      c.pts([[12, 10], [13, 11]], lite(B));
    });
  batS('bat', hex('#6d4a8a'), YEL);
  batS('bat-red', hex('#9a2f28'), hex('#e9c45a'), true);

  sp('ghost', 18, 28, (c) => {
    const B = hex('#d3dad4'),
      F = hex('#9fb0b4');
    c.oval(2, 0, 15, 13, B);
    c.rect(2, 7, 15, 23, B);
    c.rect(0, 11, 1, 15, B); // two stubs of arms under the sheet
    c.rect(16, 11, 17, 15, B);
    c.pts([[0, 10], [17, 10], [1, 16], [16, 16]], B);
    for (let x = 2; x <= 15; x++) c.col(x, 24, 24 + [2, 1, 0, 1][x % 4], B); // the hem
    c.col(5, 16, 25, F); // folds
    c.col(9, 18, 26, F);
    c.col(13, 13, 25, F);
    c.col(14, 5, 22, F);
    c.col(15, 7, 22, GHD);
    c.pts([[16, 12], [17, 13], [17, 14]], F);
    c.rect(5, 6, 6, 9, K); // the holes for the eyes
    c.rect(10, 6, 11, 9, K);
    c.pts([[5, 6], [11, 6]], hex('#3a4650'));
    c.oval(7, 12, 9, 15, NIGHT);
    c.pts([[4, 2], [5, 1], [3, 4]], hex('#f0f0e8'));
  });
  sp('ghost-blue', 20, 35, (c) => {
    const B = hex('#6f93b8'),
      L = hex('#b4cfe0'),
      D = hex('#46688f'),
      V = hex('#1c2a40');
    tube(c, [[10, 14], [10, 22], [12, 28], [16, 33]], 5, 0.6, B); // it ends in a wisp, not in feet
    c.rect(4, 10, 15, 16, B);
    c.row(9, 5, 14, B);
    c.oval(5, 0, 14, 10, B); // the cowl
    c.oval(7, 3, 12, 9, V);
    c.pts([[8, 5], [11, 5]], hex('#e6f2f2'));
    c.rect(9, 7, 10, 8, K);
    for (const d of [-1, 1]) {
      const X = (x) => (d < 0 ? x : 19 - x);
      for (let x = 1; x <= 3; x++) c.col(X(x), 11, 21, d < 0 ? B : D); // long arms hanging
      for (let x = 1; x <= 3; x++) c.col(X(x), 20, 21, L);
      c.pts([[X(0), 22], [X(0), 23], [X(2), 22], [X(2), 24], [X(4), 22], [X(4), 23]], L);
    }
    c.col(5, 2, 7, L);
    c.row(1, 7, 9, L);
    c.col(4, 11, 15, D);
    c.col(8, 12, 25, D);
    c.col(12, 11, 23, D);
    c.col(14, 12, 20, D);
    c.pts([[6, 19], [7, 23], [9, 29], [5, 17]], L);
    c.pts([[6, 24], [14, 22], [15, 30], [9, 31]], null);
    c.clear(6, 25);
    c.clear(14, 24);
  });

  const spiderS = (slug, col, mark, eye, L) =>
    sp(slug, 34, 13, (c) => {
      const D = dark(col),
        knees = [[11, 4], [7, 1], [3, 3]],
        feet = [[9, 12], [5, 12], [0, 11]];
      for (const d of [-1, 1]) {
        const X = (x) => (d < 0 ? x : 33 - x);
        knees.forEach((k, i) => {
          c.line(X(14), 7, X(k[0]), k[1], d < 0 ? L : col);
          c.line(X(k[0]), k[1], X(feet[i][0]), feet[i][1], d < 0 ? L : col);
        });
        c.line(X(15), 10, X(13), 12, d < 0 ? L : col); // the short pair in front
      }
      c.oval(12, 0, 21, 8, col); // the abdomen
      c.pts([[14, 2], [15, 1], [14, 3]], L);
      c.rect(16, 2, 17, 3, mark);
      c.pts([[15, 1], [18, 1], [16, 4], [17, 4], [15, 5], [18, 5]], mark);
      c.oval(14, 6, 19, 11, D); // the head
      c.pts([[15, 8], [18, 8], [16, 7], [17, 7]], eye);
      c.pts([[15, 11], [18, 11], [15, 12], [18, 12]], C.bone);
    });
  spiderS('spider', hex('#2c2834'), hex('#8a8494'), REDEYE, hex('#4c4858'));
  spiderS('spider-red', hex('#a83a2a'), hex('#1e1b24'), YEL, hex('#c9553a'));

  sp('flaming-skull', 18, 26, (c) => {
    c.poly([[2, 17], [0, 9], [3, 12], [4, 4], [7, 9], [9, 0], [11, 8], [14, 3], [14, 11], [17, 8], [15, 18]], hex('#b3472a'));
    c.poly([[4, 14], [3, 10], [5, 11], [6, 7], [8, 10], [9, 4], [11, 10], [13, 7], [13, 14]], C.flame);
    c.poly([[6, 13], [7, 10], [9, 8], [11, 11], [11, 13]], C.flameLight);
    c.oval(3, 11, 14, 21, BONE);
    c.rect(5, 20, 12, 24, BONE);
    c.pts([[4, 13], [5, 12], [6, 12]], lite(BONE));
    c.rect(5, 15, 7, 18, K); // the sockets, with a coal in each
    c.rect(10, 15, 12, 18, K);
    c.pts([[6, 17], [11, 17]], C.flame);
    c.pts([[6, 16], [11, 16]], C.flameLight);
    c.rect(8, 19, 9, 20, vd(BONE));
    c.set(9, 19, BONE);
    c.row(22, 5, 12, dark(BONE));
    c.pts([[6, 22], [8, 22], [10, 22], [12, 22], [5, 23], [7, 24], [9, 23], [11, 24]], vd(BONE));
    c.col(13, 14, 20, dark(BONE));
    c.pts([[12, 21], [12, 23], [11, 12], [12, 13]], dark(BONE));
    c.pts([[10, 12], [9, 13], [10, 14]], vd(BONE)); // a crack
    c.pts([[1, 5], [16, 4], [12, 0]], C.flame); // sparks
  });

  sp('evil-eye', 20, 27, (c) => {
    const P = hex('#6d4a8a'),
      W = hex('#d9d6c4'),
      R = hex('#a83a2a');
    c.line(7, 16, 5, 22, P); // the roots it trails
    c.line(5, 22, 6, 25, P);
    c.line(10, 17, 10, 26, P);
    c.line(13, 16, 15, 21, P);
    c.line(15, 21, 14, 24, P);
    c.pts([[8, 19], [12, 20]], dark(P));
    c.oval(1, 0, 18, 17, P);
    c.oval(3, 2, 16, 15, W);
    c.rect(3, 2, 16, 4, P); // a heavy lid
    c.row(5, 3, 5, P);
    c.row(5, 14, 16, P);
    c.pts([[3, 1], [5, 0], [4, 2]], lite(P));
    c.row(4, 6, 13, dark(P));
    c.oval(6, 5, 13, 13, R);
    c.oval(7, 6, 12, 12, hex('#c9553a'));
    c.rect(9, 6, 10, 12, K); // the slit
    c.pts([[9, 5], [10, 13]], K);
    c.pts([[7, 7], [8, 6]], C.white);
    c.pts([[4, 9], [5, 10], [15, 10], [14, 8]], C.blood);
    c.pts([[13, 14], [12, 15], [14, 13], [15, 11]], hex('#a8a594'));
    c.row(16, 6, 13, dark(P));
  });

  sp('mushroom-monster', 20, 22, (c) => {
    const R = hex('#a83a2a'),
      T = hex('#d6c8a4'),
      TD = hex('#a8986e');
    c.oval(0, 0, 19, 15, R);
    c.clearRect(0, 11, 19, 21);
    c.row(10, 1, 18, dark(R));
    c.line(2, 6, 6, 2, lite(R));
    c.oval(3, 4, 6, 6, T); // the pale warts of the cap
    c.oval(9, 1, 12, 3, T);
    c.oval(14, 5, 17, 7, T);
    c.pts([[8, 7], [9, 7], [12, 8], [1, 8]], T);
    c.row(11, 3, 16, hex('#8a7a5c')); // gills
    c.pts([[4, 11], [6, 11], [8, 11], [10, 11], [12, 11], [14, 11], [16, 11]], hex('#5a4a38'));
    c.rect(6, 12, 13, 19, T);
    c.rect(5, 15, 14, 19, T);
    c.rect(3, 14, 4, 16, T); // stubs of arms
    c.rect(15, 14, 16, 16, TD);
    c.rect(4, 20, 8, 21, TD);
    c.rect(11, 20, 15, 21, TD);
    c.col(13, 12, 19, TD);
    c.col(14, 15, 19, TD);
    c.rect(7, 15, 8, 16, K); // a sour little face
    c.rect(11, 15, 12, 16, K);
    c.pts([[7, 15], [11, 15]], C.white);
    c.row(18, 9, 10, K);
    c.pts([[8, 19], [11, 19]], K);
  });

  sp('snake', 23, 16, (c) => {
    const G = hex('#4f7a3c'),
      B = hex('#b7b06a'),
      D = dark(G);
    c.line(19, 13, 22, 10, G); // the tip of the tail
    c.set(22, 9, D);
    c.oval(3, 10, 20, 15, G);
    c.row(15, 6, 17, B);
    c.oval(6, 7, 18, 12, G);
    for (let x = 6; x <= 18; x++) if (c.get(x, 12) === G && c.get(x, 13)) c.set(x, x < 8 || x > 16 ? 11 : 12, D);
    c.pts([[6, 11], [7, 12], [17, 12], [18, 11]], D);
    tube(c, [[10, 9], [8, 6], [8, 3]], 2.2, 1.6, G); // the neck, raised
    c.rect(4, 1, 10, 4, G);
    c.row(0, 6, 9, G);
    c.rect(2, 2, 4, 4, G);
    c.row(5, 5, 8, B);
    leftEdge(c, 5, 9, B, 1, 5);
    c.set(6, 2, YEL);
    c.set(6, 1, D);
    c.set(7, 1, D);
    c.row(4, 2, 5, D);
    c.pts([[1, 4], [0, 5], [0, 3]], C.red);
    c.pts([[9, 8], [12, 8], [15, 9], [8, 13], [12, 13], [16, 13], [5, 12], [10, 5]], D);
    c.pts([[10, 9], [13, 9], [9, 14], [13, 14]], lite(G));
  });

  sp('rat', 16, 8, (c) => {
    const G = GREY;
    c.line(11, 5, 14, 6, PINK);
    c.line(14, 6, 15, 3, PINK);
    c.oval(3, 1, 12, 7, G);
    c.rect(1, 4, 5, 6, G);
    c.row(3, 2, 5, G);
    c.set(0, 5, PINK);
    c.pts([[4, 1], [5, 1], [5, 2], [4, 2]], PINK);
    c.set(4, 1, dark(G));
    c.set(2, 4, K);
    c.pts([[5, 7], [4, 7], [10, 7], [11, 7]], PINK);
    c.row(6, 6, 9, lite(G));
    c.pts([[7, 2], [9, 2], [8, 3]], lite(G));
    c.pts([[0, 6], [1, 7]], hex('#c8c4bc'));
  });

  const wisp = (slug, a, b, core, eye, extra) =>
    sp(
      slug,
      14, 21,
      (c) => {
        c.poly([[2, 12], [1, 7], [3, 9], [4, 3], [6, 6], [7, 0], [9, 6], [11, 2], [11, 8], [13, 6], [12, 13]], a);
        c.oval(1, 7, 12, 17, a);
        c.poly([[4, 11], [5, 6], [7, 4], [9, 8], [9, 11]], b);
        c.oval(3, 9, 10, 16, b);
        c.oval(4, 11, 9, 15, core);
        c.rect(5, 12, 5, 13, eye);
        c.rect(8, 12, 8, 13, eye);
        c.pts([[6, 18], [7, 18], [7, 19]], a);
        if (extra) extra(c);
      },
      { shade: false },
    );
  wisp('wisp-fire', hex('#b3472a'), C.flame, C.flameLight, K, (c) => {
    c.pts([[0, 3], [12, 0], [3, 19], [10, 20]], C.flame);
    c.pts([[7, 2], [4, 5]], C.flameLight);
  });
  wisp('wisp-ice', hex('#4f7fa6'), hex('#a9cdd6'), hex('#e6f2f2'), hex('#27425c'), (c) => {
    for (const [x, y] of [[1, 2], [12, 3], [2, 18], [11, 18]]) {
      c.pts([[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], hex('#d6ecee')); // crystals of frost about it
      c.set(x, y, C.white);
    }
    c.pts([[7, 1], [4, 4], [11, 3]], hex('#d6ecee'));
  });

  sp('scorpion', 27, 18, (c) => {
    const O = ORANGE,
      D = dark(O),
      V = hex('#3a1a1a');
    for (const x of [9, 12, 15, 18]) {
      c.line(x, 13, x - 2, 17, D);
      c.set(x - 3, 17, D);
    }
    tube(c, [[19, 12], [23, 10], [24, 5], [21, 2], [17, 3]], 2.2, 1.3, O); // the tail over its back
    c.pts([[22, 11], [24, 8], [24, 4], [21, 2], [19, 2]], D);
    c.pts([[16, 4], [15, 5], [15, 6], [16, 3]], V);
    c.oval(6, 10, 19, 15, O);
    for (const x of [10, 13, 16]) c.col(x, 11, 14, D);
    c.row(10, 8, 14, lite(O));
    c.line(7, 12, 4, 11, O); // the claw
    c.line(7, 13, 4, 12, O);
    c.oval(2, 9, 5, 13, O);
    c.line(3, 9, 0, 7, O);
    c.line(3, 13, 0, 13, O);
    c.set(0, 8, O);
    c.set(3, 11, D);
    c.set(7, 11, K);
    c.set(8, 11, K);
  });

  sp('jellyfish', 16, 25, (c) => {
    const J = hex('#c9849a'),
      L = hex('#e6b8c4'),
      D = dark(J);
    c.oval(1, 0, 14, 15, J);
    c.clearRect(0, 10, 15, 16);
    c.row(9, 1, 14, D);
    for (const [x, len, ph] of [[3, 10, 0], [8, 14, 3], [12, 11, 6]])
      for (let i = 0; i <= len; i++) c.set(x + [0, 0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1][(i + ph) % 12], 10 + i, i % 4 === 3 ? D : J);
    c.pts([[1, 10], [5, 10], [6, 10], [10, 10], [14, 10]], J);
    c.line(3, 5, 6, 2, L);
    c.set(3, 4, L);
    c.oval(6, 3, 10, 6, hex('#a85a7c')); // what it has eaten, seen through the bell
    c.pts([[7, 4], [9, 5]], hex('#e6b8c4'));
    c.pts([[4, 7], [11, 7]], vd(J));
    c.col(13, 4, 8, D);
  });

  sp('piranha', 20, 14, (c) => {
    const B = hex('#3f6f8a'),
      R = hex('#a83a2a');
    c.poly([[14, 7], [19, 2], [18, 7], [19, 12]], dark(B));
    c.poly([[6, 2], [10, 0], [12, 2]], dark(B));
    c.oval(1, 2, 15, 12, B);
    tint(c, 1, 9, 15, 12, () => R);
    c.row(8, 6, 12, hex('#7a5a6a'));
    c.rect(1, 7, 5, 9, K); // the jaw
    c.pts([[1, 7], [3, 7], [5, 7], [2, 9], [4, 9]], C.white);
    c.row(10, 0, 5, R);
    c.set(0, 9, R);
    c.rect(5, 4, 6, 5, YEL);
    c.set(5, 5, K);
    c.line(4, 3, 7, 3, vd(B));
    c.pts([[9, 10], [10, 11], [10, 10]], dark(R));
    c.pts([[9, 5], [11, 6], [13, 5], [10, 4], [12, 7]], lite(B));
    c.col(8, 5, 8, dark(B)); // the gill
  });

  sp('worm', 24, 30, (c) => {
    const W = hex('#c08a8a'),
      D = dark(W),
      L = lite(W);
    tube(c, [[15, 28], [16, 21], [13, 14], [9, 8]], 5.5, 4.5, W);
    for (const y of [26, 23, 20, 17, 14]) for (let x = 0; x < 24; x++) if (c.get(x, y) === W) c.set(x, y + Math.round((x - 14) / 4), D);
    leftEdge(c, 12, 27, L, 1, 0, W);
    c.oval(5, 3, 13, 11, hex('#5a2a30')); // the round mouth, all teeth
    c.oval(7, 5, 11, 9, K);
    c.pts([[8, 4], [10, 4], [6, 6], [12, 6], [6, 8], [12, 8], [8, 10], [10, 10], [7, 5], [11, 5], [7, 9], [11, 9]], C.bone);
    c.pts([[5, 3], [4, 6], [5, 2], [7, 2]], L);
    c.oval(2, 26, 23, 33, C.earth); // the earth it has broken through
    c.pts([[6, 28], [10, 28], [20, 28], [14, 29], [18, 29]], dark(C.earth));
    c.pts([[7, 27], [16, 27]], lite(C.earth));
  });

  sp('tentacle', 22, 36, (c) => {
    const T = hex('#6d4a8a'),
      U = hex('#c9a8c4'),
      W = hex('#34566b');
    tube(c, [[10, 34], [9, 24], [13, 15], [14, 8], [10, 3], [6, 5], [7, 9]], 4.5, 1, T);
    for (let y = 12; y <= 30; y += 3)
      for (let x = 0; x < 22; x++)
        if (c.get(x, y)) {
          c.rect(x + 1, y, x + 2, y, U); // suckers down the inner side
          c.set(x + 1, y + 1, dark(U));
          break;
        }
    c.pts([[11, 6], [8, 6], [13, 9]], U);
    for (let y = 6; y <= 30; y++)
      for (let x = 21; x > 8; x--)
        if (c.get(x, y)) {
          if (y % 4 !== 1) c.set(x - 2, y, lite(T));
          break;
        }
    c.oval(1, 31, 20, 38, W); // the water it rises from
    c.row(31, 6, 14, T);
    c.row(32, 4, 8, hex('#5d7f8c'));
    c.row(32, 13, 17, hex('#5d7f8c'));
    c.row(34, 3, 6, hex('#5d7f8c'));
    c.row(34, 15, 18, hex('#5d7f8c'));
    c.pts([[3, 29], [17, 28], [18, 30]], hex('#5d7f8c'));
  });

  sp('wasp', 25, 18, (c) => {
    const Y = hex('#c9a43a'),
      B = hex('#2a2420');
    c.line(9, 12, 8, 16, B);
    c.line(13, 12, 14, 16, B);
    c.poly([[11, 7], [14, 0], [21, 1], [16, 7]], hex('#9ebcc2')); // wings
    c.poly([[10, 7], [8, 1], [12, 2], [13, 7]], hex('#c9d8d4'));
    c.line(12, 6, 15, 1, hex('#6f8f98'));
    c.line(14, 6, 19, 2, hex('#6f8f98'));
    c.oval(13, 7, 22, 13, Y);
    tint(c, 13, 7, 22, 13, (p, x) => ([15, 16, 19, 21].includes(x) ? B : p));
    c.pts([[23, 12], [24, 13]], B);
    c.oval(8, 6, 13, 12, hex('#3a2e22'));
    c.pts([[9, 7], [10, 7]], hex('#6b5a3c'));
    c.oval(4, 6, 8, 11, Y);
    c.rect(5, 7, 6, 9, hex('#5a1e1e'));
    c.set(5, 7, REDEYE);
    c.pts([[4, 11], [3, 12], [5, 12]], B);
    c.line(5, 6, 2, 3, B);
    c.pts([[14, 9], [17, 8], [18, 8]], lite(Y));
  });

  sp('mimic', 24, 22, (c) => {
    const WD = C.wood,
      TG = hex('#a83a48');
    c.rect(1, 1, 22, 7, WD); // the lid, thrown open
    c.row(0, 3, 20, WD);
    c.row(1, 2, 21, lite(WD));
    c.row(4, 3, 20, dark(WD));
    c.rect(1, 1, 2, 7, C.iron);
    c.rect(21, 1, 22, 7, C.ironDark);
    c.rect(11, 0, 12, 7, C.iron);
    c.row(7, 1, 22, C.ironDark);
    c.rect(5, 2, 8, 5, K); // two eyes in the wood
    c.rect(15, 2, 18, 5, K);
    c.rect(6, 3, 7, 4, YEL);
    c.rect(16, 3, 17, 4, YEL);
    c.set(7, 4, K);
    c.set(16, 4, K);
    c.rect(2, 8, 21, 12, hex('#3a1014')); // the mouth
    for (const x of [3, 6, 9, 13, 16, 19]) {
      c.rect(x, 8, x + 1, 9, C.bone);
      c.set(x, 10, C.bone);
    }
    c.rect(1, 13, 22, 20, WD);
    c.row(16, 3, 20, dark(WD));
    c.rect(1, 13, 2, 20, C.iron);
    c.rect(21, 13, 22, 20, C.ironDark);
    c.row(13, 1, 22, C.iron);
    c.row(20, 1, 22, C.ironDark);
    c.pts([[2, 14], [21, 14], [2, 19], [21, 19]], C.steel);
    for (const x of [4, 7, 15, 18]) {
      c.rect(x, 11, x + 1, 12, C.bone);
      c.set(x + 1, 10, C.bone);
    }
    c.rect(10, 11, 13, 16, TG); // the tongue lolls out
    c.rect(9, 16, 13, 18, TG);
    c.col(12, 11, 17, dark(TG));
    c.row(18, 9, 13, dark(TG));
    c.set(10, 12, lite(TG));
    c.rect(2, 21, 4, 21, C.ironDark);
    c.rect(19, 21, 21, 21, C.ironDark);
  });

  /* ================= DRAGONS (side on, head to the left) ================= */
  function dragon(c, o) {
    const g = at(c, 1, 2),
      col = o.col,
      D = dark(col),
      V = vd(col),
      bone = o.bone || C.bone;
    g.poly([[27, 23], [21, 7], [26, 2], [31, 13]], vd(o.mem)); // the far wing
    g.line(27, 23, 21, 7, V);
    g.rect(30, 32, 33, 41, D); // the far legs
    g.rect(27, 41, 33, 43, D);
    g.rect(45, 33, 48, 41, D);
    g.rect(43, 41, 48, 43, D);
    tube(g, [[44, 31], [52, 38], [57, 39], [60, 35], [59, 30]], 3.5, 0.6, col); // the tail
    g.poly([[59, 30], [56, 27], [60, 24], [62, 29]], o.spine);
    g.oval(21, 21, 46, 37, col);
    for (let x = 23; x <= 42; x++) for (let y = 33; y <= 37; y++) if (g.get(x, y)) g.set(x, y, (x + (y > 35 ? 1 : 0)) % 3 ? o.belly : dark(o.belly));
    g.speckle(24, 22, 46, 32, D, 7, 2);
    tube(g, [[25, 27], [18, 23], [15, 15], [14, 9]], 4.5, 3, col); // the neck
    for (let y = 11; y <= 31; y++)
      for (let x = 0; x < 40; x++)
        if (g.get(x, y)) {
          g.set(x, y, o.belly);
          g.set(x + 1, y, y % 3 ? o.belly : dark(o.belly));
          break;
        }
    // the head
    g.oval(9, 3, 18, 11, col);
    g.rect(2, 6, 11, 10, col);
    g.row(5, 4, 10, col);
    g.row(11, 4, 13, D);
    g.row(9, 2, 9, V);
    g.pts([[3, 9], [5, 9], [7, 9]], C.white);
    g.set(3, 6, K);
    g.set(2, 5, col);
    g.rect(11, 5, 12, 6, o.eye);
    g.set(11, 6, K);
    g.line(9, 4, 13, 4, V);
    g.row(5, 5, 8, lite(col));
    if (o.horns !== false) {
      g.line(15, 3, 20, -1, bone);
      g.line(16, 5, 22, 2, bone);
      g.pts([[17, 2], [19, 4]], dark(bone));
    }
    g.line(16, 9, 19, 11, o.spine);
    for (const [x, y] of [[19, 8], [20, 12], [21, 16], [23, 19]]) g.pts([[x, y], [x + 1, y - 1], [x + 1, y]], o.spine); // the crest
    for (const [x, y] of [[49, 33], [53, 35], [57, 35]]) g.pts([[x, y], [x, y - 1]], o.spine);
    // the near wing
    const W = [[30, 24], [35, 4], [46, 2], [55, 9], [59, 19], [53, 17], [50, 23], [45, 19], [41, 25], [36, 22]];
    g.poly(W, o.mem);
    for (const [x, y] of [[59, 19], [50, 23], [41, 25]]) g.line(35, 4, x, y, dark(o.mem));
    g.line(35, 4, 46, 2, o.wbone);
    g.line(46, 2, 55, 9, o.wbone);
    g.line(55, 9, 59, 19, o.wbone);
    g.line(30, 24, 35, 4, o.wbone);
    g.line(31, 24, 36, 4, o.wbone);
    g.pts([[35, 3], [34, 2]], bone); // a claw at the wrist
    // the near legs
    g.oval(22, 27, 30, 36, col);
    g.rect(23, 34, 27, 41, col);
    g.rect(20, 41, 27, 43, col);
    g.pts([[20, 43], [22, 43], [24, 43]], bone);
    g.pts([[22, 31], [23, 28], [25, 27], [28, 27], [30, 30]], D);
    g.oval(35, 25, 47, 38, col);
    g.rect(39, 36, 43, 41, col);
    g.rect(36, 41, 43, 43, col);
    g.pts([[36, 43], [38, 43], [40, 43]], bone);
    g.pts([[35, 31], [36, 28], [38, 26], [41, 25], [44, 26]], D);
    g.pts([[39, 30], [42, 32], [25, 31], [41, 28]], lite(col));
    if (o.extra) o.extra(g, c);
  }
  sp('dragon', 64, 46, (c) =>
    dragon(c, { col: hex('#4f7a3c'), belly: hex('#b7b06a'), mem: hex('#7a8a4a'), wbone: hex('#35552e'), spine: hex('#35552e'), eye: YEL }),
  );
  sp('dragon-red', 64, 46, (c) =>
    dragon(c, {
      col: hex('#a83a2a'),
      belly: hex('#d9a24a'),
      mem: hex('#6b2224'),
      wbone: hex('#c9553a'),
      spine: hex('#3a1a1a'),
      eye: C.flameLight,
      extra(g) {
        g.poly([[1, 8], [-1, 3], [1, 5], [2, 0], [4, 5]], C.flame); // fire at its nostrils
        g.pts([[1, 6], [2, 4], [2, 5]], C.flameLight);
        g.pts([[0, 11], [1, 12], [4, 1]], C.flame);
        for (const [x, y] of [[26, 24], [32, 28], [40, 23]]) g.set(x, y, hex('#c9553a'));
      },
    }),
  );
  sp('dragon-blue', 64, 46, (c) =>
    dragon(c, {
      col: hex('#3f6f9a'),
      belly: hex('#b4cfe0'),
      mem: hex('#7fb0c4'),
      wbone: hex('#d6ecee'),
      spine: hex('#d6ecee'),
      bone: hex('#d6ecee'),
      eye: C.white,
      horns: false,
      extra(g) {
        g.poly([[15, 4], [19, -1], [20, 4]], hex('#d6ecee')); // a crown of ice instead of horns
        g.poly([[17, 6], [23, 3], [20, 8]], hex('#a9cdd6'));
        g.pts([[0, 10], [-1, 12], [1, 13], [0, 7], [2, 12]], hex('#d6ecee')); // its breath freezes
        for (const [x, y] of [[26, 21], [31, 20], [44, 30], [50, 36]]) g.pts([[x, y], [x, y - 1]], hex('#d6ecee'));
        for (const [x, y] of [[40, 8], [47, 12], [52, 14]]) g.set(x, y, C.white);
      },
    }),
  );
  sp('dragon-black', 64, 46, (c) =>
    dragon(c, {
      col: hex('#2e2c38'),
      belly: hex('#55506a'),
      mem: hex('#4a3460'),
      wbone: hex('#6a6478'),
      spine: hex('#6a6478'),
      bone: hex('#8a8494'),
      eye: REDEYE,
      extra(g) {
        g.line(20, -1, 23, -2, hex('#8a8494')); // longer horns
        g.line(22, 2, 25, 2, hex('#8a8494'));
        for (const [x, y] of [[52, 17], [53, 18], [46, 20], [47, 20], [43, 23], [57, 18], [50, 12], [50, 13]]) g.clear(x + 1, y + 2); // the wing is in tatters
        g.pts([[1, 3], [0, 1], [2, -1], [4, 3]], hex('#55506a')); // smoke
        g.pts([[26, 25], [40, 24]], hex('#4c4858'));
      },
    }),
  );

  /* ================= GOLEMS: piled blocks that walk ================= */
  function golem(g, o) {
    const s = o.col,
      D = dark(s),
      V = o.seam || vd(s);
    g.box(7, 27, 12, 35, s);
    g.box(15, 27, 20, 35, s);
    g.box(5, 34, 12, 37, s);
    g.box(15, 34, 22, 37, s);
    g.box(9, 22, 18, 27, D);
    g.box(5, 10, 22, 22, s);
    g.row(9, 7, 20, s);
    g.box(10, 3, 17, 10, s);
    g.box(0, 9, 5, 18, s); // shoulders like boulders
    g.box(22, 9, 27, 18, s);
    g.box(1, 18, 5, 26, D);
    g.box(22, 18, 26, 26, D);
    g.box(0, 25, 6, 33, s); // fists
    g.box(21, 25, 27, 33, s);
    g.pts([[2, 33], [4, 33], [23, 33], [25, 33]], V);
    g.rect(11, 6, 12, 7, o.eye);
    g.rect(15, 6, 16, 7, o.eye);
    g.row(5, 11, 16, V);
    g.row(9, 12, 15, V);
    const k = o.crack;
    g.line(8, 11, 11, 15, k);
    g.line(11, 15, 10, 19, k);
    g.line(18, 13, 16, 17, k);
    g.line(2, 11, 3, 15, k);
    g.line(24, 27, 23, 30, k);
    g.line(9, 29, 10, 32, k);
    g.line(3, 27, 4, 30, k);
    g.line(17, 29, 18, 33, k);
  }
  sp('golem', 28, 38, (c) => {
    golem(c, { col: C.stone, eye: hex('#d9d38a'), crack: hex('#3a3840') });
    c.pts([[1, 9], [2, 9], [3, 10], [23, 9], [24, 10], [11, 3], [12, 3], [6, 11], [7, 12], [16, 23], [20, 27]], C.moss);
    c.pts([[2, 10], [24, 9], [12, 4]], C.leafLight);
    c.rect(13, 13, 14, 14, hex('#d9d38a')); // the word that wakes it, glowing in its chest
    c.pts([[13, 16], [14, 17], [13, 18], [15, 15]], hex('#a8a05a'));
  });
  sp('golem-ice', 28, 40, (c) => {
    const g = at(c, 0, 2),
      I = hex('#8fbccc'),
      P = hex('#d6ecee');
    g.poly([[1, 9], [3, 1], [5, 9]], P); // shards for shoulders
    g.poly([[22, 9], [25, 2], [27, 9]], hex('#a9cdd6'));
    g.poly([[11, 3], [13, -2], [14, 3]], P);
    g.poly([[14, 3], [16, 0], [17, 3]], hex('#a9cdd6'));
    golem(g, { col: I, eye: hex('#27425c'), crack: hex('#e6f2f2'), seam: hex('#4f7fa6') });
    g.rect(13, 13, 15, 16, hex('#4f7fa6')); // a darker heart frozen in it
    g.set(13, 13, hex('#27425c'));
    g.pts([[7, 12], [8, 13], [2, 12], [23, 27], [8, 29]], C.white);
    g.pts([[4, 37], [3, 36], [23, 37]], P); // rime where it stands
  });
  sp('golem-lava', 28, 42, (c) => {
    const g = at(c, 0, 4),
      R = hex('#3e3234');
    g.poly([[10, 3], [11, -2], [13, 1], [14, -4], [16, 0], [17, 3]], C.flame); // it burns at the head and shoulders
    g.pts([[13, 1], [14, -1], [14, 0], [14, 1], [14, 2]], C.flameLight);
    g.poly([[0, 9], [2, 5], [3, 8], [5, 6], [5, 9]], C.flame);
    g.poly([[22, 9], [23, 6], [25, 8], [26, 4], [27, 9]], C.flame);
    golem(g, { col: R, eye: C.flameLight, crack: C.flame, seam: hex('#b3472a') });
    g.pts([[9, 12], [11, 15], [17, 15], [3, 14], [23, 29], [10, 31], [18, 32], [3, 29]], C.flameLight);
    g.row(9, 12, 15, C.flame);
    g.rect(12, 17, 15, 20, C.flame); // the fire in its belly shows through
    g.rect(13, 18, 14, 19, C.flameLight);
    g.pts([[11, 21], [16, 21], [13, 21]], hex('#b3472a'));
    g.pts([[8, 25], [19, 24], [6, 36], [21, 36]], hex('#b3472a'));
  });

  /* ================= GIANTS ================= */
  /** A big brute, 26 across in its own coordinates: a small head on a great body, feet on row 39. */
  function brute(g, o) {
    const s = o.skin,
      D = dark(s),
      L = lite(s),
      V = vd(s),
      al = o.arm || 17,
      yS = 12,
      yH = 30,
      yF = 39,
      hy = o.hy || 0;
    g.rect(6, yH - 1, 11, yF - 2, s);
    g.rect(14, yH - 1, 19, yF - 2, D);
    g.col(6, yH, yF - 3, L);
    g.rect(4, yF - 2, 11, yF, s);
    g.rect(14, yF - 2, 21, yF, D);
    g.pts([[5, yF], [7, yF], [9, yF], [16, yF], [18, yF], [20, yF]], V);
    g.rect(5, yS, 20, yH - 2, s);
    g.row(yS - 1, 7, 18, s);
    g.oval(5, 17, 20, yH, o.belly || s);
    if (!o.plain) {
      g.row(17, 8, 11, D);
      g.row(17, 14, 17, D);
      g.set(12, 25, D);
      g.col(12, 13, 16, D);
    }
    for (const [v, col, left] of [[g, s, 1], [flipX(g, 25), D, 0]]) {
      v.rect(1, yS, 5, yS + 4, col);
      v.rect(1, yS + 4, 4, yS + al - 4, col);
      v.rect(0, yS + al - 4, 4, yS + al, o.hand || col);
      v.col(5, yS + 4, Math.min(yS + al - 4, yH - 2), V);
      if (left) v.col(1, yS + 1, yS + al - 5, L);
      v.pts([[1, yS + al - 1], [3, yS + al - 1]], V);
    }
    g.rect(8, 3 + hy, 17, 10 + hy, s);
    g.row(2 + hy, 9, 16, s);
    g.row(11 + hy, 9, 16, s);
    g.col(17, 4 + hy, 10 + hy, D);
    g.row(2 + hy, 9, 12, L);
    g.set(8, 3 + hy, L);
  }
  const OG = hex('#93995a');
  sp('ogre', 32, 41, (c) => {
    const g = at(c, 1, 1);
    brute(g, { skin: OG, belly: hex('#a3a868') });
    g.rect(7, 6, 7, 7, OG); // small ears
    g.rect(18, 6, 18, 7, dark(OG));
    g.row(5, 9, 16, dark(OG)); // a heavy brow
    g.pts([[10, 6], [15, 6]], K);
    g.rect(12, 6, 13, 8, dark(OG));
    g.row(9, 10, 15, K); // the underbite
    g.pts([[10, 8], [15, 8], [10, 9], [15, 9]], C.bone);
    g.row(10, 10, 15, lite(OG));
    g.pts([[11, 2], [14, 1], [13, 2]], hex('#3a3428')); // three hairs
    g.rect(5, 26, 20, 31, FUR); // a hide round the middle
    g.pts([[5, 32], [7, 32], [8, 33], [11, 32], [14, 32], [15, 33], [18, 32], [20, 32]], FUR);
    g.speckle(5, 26, 20, 31, dark(FUR), 4, 5);
    g.line(6, 13, 19, 25, dark(FUR));
    g.line(7, 13, 20, 25, FUR);
    g.pts([[9, 21], [16, 22], [8, 14]], dark(OG));
    club(g, 26, 9, 39, C.wood);
    g.rect(24, 25, 28, 28, dark(OG)); // the fist round it
    g.pts([[25, 27], [27, 27]], vd(OG));
  });
  const TR = hex('#5a7f96');
  sp('troll', 28, 42, (c) => {
    const g = at(c, 1, 2);
    brute(g, { skin: TR, arm: 22, hy: 2, belly: hex('#6a8fa6'), hand: TR });
    for (const [d, x] of [[-1, 8], [1, 17]]) {
      g.line(x, 8, x + d * 3, 5, d < 0 ? TR : dark(TR)); // long ears
      g.line(x, 9, x + d * 3, 6, d < 0 ? TR : dark(TR));
    }
    g.rect(8, 2, 17, 5, C.moss); // hair like moss
    g.pts([[7, 5], [8, 6], [18, 5], [17, 6], [9, 1], [12, 0], [15, 1], [10, 6], [14, 6]], C.moss);
    g.pts([[10, 3], [13, 2], [15, 4]], C.leafLight);
    g.pts([[10, 8], [15, 8]], YEL);
    g.rect(12, 8, 13, 12, dark(TR)); // the long nose
    g.set(12, 13, dark(TR));
    g.col(12, 8, 11, lite(TR));
    g.row(12, 9, 11, K);
    g.row(12, 14, 16, K);
    g.pts([[9, 11], [16, 11]], C.bone);
    g.rect(6, 27, 19, 31, hex('#4a3a2c')); // rags
    g.pts([[6, 32], [9, 32], [10, 33], [13, 32], [17, 32], [19, 32], [18, 33]], hex('#4a3a2c'));
    g.pts([[8, 28], [14, 29], [17, 27]], hex('#33281e'));
    g.pts([[8, 19], [16, 15], [9, 23], [17, 22], [3, 20], [22, 24]], dark(TR)); // warts
    g.pts([[0, 35], [2, 35], [4, 35], [21, 35], [23, 35], [25, 35]], hex('#2a2a34')); // claws
    g.pts([[10, 14], [12, 15], [14, 14], [15, 15], [9, 15]], C.bone); // a string of knuckle bones
  });
  const CY = hex('#b58a62');
  sp('cyclops', 32, 44, (c) => {
    const g = at(c, 1, 4);
    brute(g, { skin: CY, belly: hex('#c29a70') });
    g.pts([[12, 1], [13, 1], [12, 0], [13, 0], [13, -1], [13, -2]], C.bone); // one horn
    g.set(12, 1, dark(C.bone));
    g.row(4, 9, 16, dark(CY)); // one brow
    g.rect(10, 5, 15, 8, C.white); // one eye
    g.pts([[10, 5], [15, 5], [10, 8], [15, 8]], CY);
    g.rect(12, 5, 13, 8, hex('#5d7f8c'));
    g.rect(12, 6, 13, 7, K);
    g.set(12, 6, C.white);
    g.row(10, 10, 15, K);
    g.pts([[11, 10], [14, 10]], C.bone);
    g.pts([[7, 6], [7, 7]], CY);
    g.pts([[18, 6], [18, 7]], dark(CY));
    g.rect(5, 26, 20, 28, C.brass);
    g.rect(6, 28, 19, 32, hex('#8f2a28')); // a red cloth
    g.pts([[6, 33], [8, 33], [9, 34], [12, 33], [13, 34], [16, 33], [19, 33]], hex('#8f2a28'));
    g.col(12, 29, 32, hex('#6b1e1e'));
    g.rect(12, 26, 13, 27, C.gold);
    g.rect(0, 22, 5, 23, hex('#4a3a2c')); // leather at the wrists
    g.rect(20, 22, 25, 23, hex('#33281e'));
    club(g, 26, 10, 39, C.bone); // a thigh bone for a club
    g.pts([[25, 10], [28, 10], [25, 11], [28, 11]], C.bone);
    g.rect(24, 25, 28, 28, dark(CY));
    g.pts([[25, 27], [27, 27]], vd(CY));
  });
  const YT = hex('#cfd6d6'),
    YS = hex('#8fa3ad');
  sp('yeti', 28, 42, (c) => {
    const g = at(c, 1, 2);
    brute(g, { skin: YT, arm: 20, hy: 1, plain: true, hand: YT });
    g.rect(10, 6, 15, 10, hex('#5f7f96')); // a bare blue face in the fur
    g.row(11, 11, 14, hex('#5f7f96'));
    g.pts([[11, 7], [14, 7]], C.white);
    g.pts([[11, 8], [14, 8]], K);
    g.row(6, 10, 15, hex('#3f5f76'));
    g.rect(11, 10, 14, 11, K);
    g.pts([[11, 10], [14, 10]], C.white);
    g.pts([[9, 2], [12, 1], [15, 2], [7, 5], [18, 5], [7, 9], [18, 9]], YT); // shaggy all over
    g.pts([[-1, 16], [-1, 22], [0, 27], [25, 15], [26, 20], [25, 27], [4, 34], [21, 33], [12, 30], [13, 31], [5, 30], [20, 30]], YT);
    for (const [x, y] of [[7, 15], [11, 17], [16, 15], [9, 21], [14, 22], [18, 20], [8, 26], [13, 26], [17, 27], [7, 33], [16, 34], [2, 18], [3, 24], [23, 19], [22, 26], [9, 35], [17, 31]])
      g.pts([[x, y], [x, y + 1], [x + 1, y + 2]], YS);
    g.pts([[0, 33], [2, 33], [4, 33], [21, 33], [23, 33], [25, 33]], hex('#3a4650')); // claws
    g.pts([[5, 39], [7, 39], [9, 39], [16, 39], [18, 39], [20, 39]], hex('#3a4650'));
  });

  sp('gargoyle', 34, 31, (c) => {
    const G = hex('#737680'),
      D = dark(G),
      L = lite(G),
      V = vd(G);
    wing(c, 13, 13, -1, 10, D, hex('#5a5d68'));
    wing(c, 20, 13, 1, 10, V, hex('#4a4d58'));
    c.line(25, 27, 30, 28, G); // the tail
    c.line(30, 28, 32, 26, G);
    c.pts([[33, 25], [32, 24], [33, 23]], D);
    c.rect(12, 12, 21, 23, G);
    c.rect(13, 4, 20, 11, G); // the head
    c.row(3, 14, 19, G);
    c.rect(14, 10, 19, 13, G);
    c.line(13, 4, 11, 1, D); // horns
    c.line(20, 4, 22, 1, D);
    c.pts([[12, 3], [21, 3]], D);
    c.pts([[12, 7], [11, 6], [21, 7], [22, 6]], G); // ears
    c.row(6, 13, 20, D);
    c.pts([[14, 7], [15, 7], [18, 7], [19, 7]], YEL);
    c.rect(16, 7, 17, 9, D);
    c.row(11, 14, 19, K);
    c.pts([[14, 12], [19, 12]], C.bone);
    c.row(3, 14, 16, L);
    c.col(13, 4, 9, L);
    c.oval(7, 16, 14, 25, G); // it squats: the knees out to the sides
    c.oval(19, 16, 26, 25, D);
    c.rect(8, 23, 12, 28, G);
    c.rect(21, 23, 25, 28, D);
    c.rect(6, 28, 12, 29, G);
    c.rect(21, 28, 27, 29, D);
    c.pts([[6, 30], [8, 30], [10, 30], [23, 30], [25, 30], [27, 30]], V);
    c.rect(14, 15, 15, 29, G); // the arms straight down between them
    c.rect(18, 15, 19, 29, G);
    c.col(13, 16, 27, V);
    c.col(20, 16, 27, V);
    c.rect(16, 15, 17, 27, D);
    c.pts([[14, 30], [15, 30], [18, 30], [19, 30]], V);
    c.row(14, 13, 20, D);
    c.pts([[9, 18], [10, 17]], L);
    c.pts([[9, 21], [10, 22], [23, 20], [15, 20], [18, 24]], V); // cracks
    c.pts([[13, 3], [8, 16], [22, 17], [12, 12]], C.moss);
  });

  sp('dire-wolf', 43, 28, (c) => {
    const W = hex('#3a3844'),
      L = hex('#5c5a6c'),
      V = hex('#24222c');
    c.rect(17, 16, 19, 26, V); // the far legs
    c.rect(15, 26, 19, 27, V);
    c.rect(27, 16, 29, 21, V);
    c.rect(28, 21, 30, 26, V);
    c.rect(26, 26, 30, 27, V);
    tube(c, [[36, 10], [40, 14], [40, 22]], 2.6, 1.2, W); // the tail, low
    c.oval(12, 6, 33, 16, W);
    c.oval(9, 5, 21, 19, W);
    c.oval(26, 7, 36, 18, W);
    c.rect(11, 17, 14, 25, W);
    c.rect(9, 25, 14, 27, W);
    c.rect(32, 15, 36, 20, W); // the hind leg, bent at the hock
    c.rect(34, 20, 37, 22, W);
    c.rect(35, 22, 37, 25, W);
    c.rect(33, 25, 37, 27, W);
    c.pts([[9, 27], [11, 27], [33, 27], [35, 27]], hex('#8a8494'));
    c.col(11, 18, 24, L);
    c.oval(4, 2, 14, 11, W); // the head, held low
    c.rect(0, 6, 6, 8, W);
    c.row(9, 1, 7, hex('#6b2332'));
    c.row(10, 2, 8, W);
    c.pts([[1, 9], [3, 9], [5, 9]], C.white);
    c.set(1, 8, C.white);
    c.rect(0, 6, 1, 6, K);
    c.poly([[7, 3], [8, 0], [10, 3]], W);
    c.poly([[11, 3], [13, 0], [14, 4]], W);
    c.pts([[8, 2], [13, 2]], L);
    c.set(6, 5, YEL);
    c.row(4, 5, 7, V);
    c.pts([[16, 5], [19, 4], [22, 5], [25, 5], [28, 5], [31, 6], [34, 7]], W); // the hackles up
    c.pts([[15, 7], [18, 6], [21, 7], [24, 7], [27, 7], [30, 8], [10, 9], [9, 13], [11, 15], [14, 12], [30, 11], [33, 13], [39, 13], [5, 3], [3, 6]], L);
    c.pts([[12, 19], [15, 20], [17, 19], [10, 18], [22, 17], [25, 17]], W);
    c.pts([[16, 11], [20, 14], [26, 15], [23, 12], [21, 9], [28, 10]], V);
    c.line(27, 12, 30, 16, V); // where the haunch begins
    c.line(20, 8, 21, 15, V);
  });

  sp('man-eating-plant', 28, 38, (c) => {
    const R = hex('#a83a2a'),
      G = hex('#4f7a3c'),
      GD = dark(G);
    c.poly([[13, 36], [2, 30], [0, 33], [6, 37]], G); // leaves at the foot
    c.poly([[15, 36], [25, 29], [27, 32], [21, 37]], GD);
    c.line(4, 33, 11, 36, lite(G));
    c.line(15, 30, 21, 26, GD); // tendrils
    c.line(21, 26, 23, 21, GD);
    c.pts([[24, 20], [25, 21], [25, 22]], GD);
    c.line(13, 27, 6, 24, G);
    c.line(6, 24, 4, 20, G);
    c.pts([[3, 19], [2, 20], [2, 21]], G);
    tube(c, [[14, 37], [15, 28], [12, 21], [13, 16]], 2.5, 2, G);
    c.pts([[11, 31], [17, 26], [10, 23]], GD); // thorns
    c.pts([[14, 33], [14, 29], [12, 24]], lite(G));
    c.poly([[8, 15], [13, 20], [19, 15], [17, 21], [10, 21]], G); // the cup under the head
    c.oval(3, 0, 24, 17, R);
    c.poly([[4, 8], [23, 8], [21, 13], [14, 15], [6, 13]], hex('#3a1014'));
    c.rect(12, 11, 15, 14, hex('#c96a7a'));
    c.col(14, 11, 14, hex('#a04a5c'));
    for (let x = 5; x <= 21; x += 3) {
      c.rect(x, 8, x + 1, 9, C.bone);
      c.set(x, 10, C.bone);
    }
    c.pts([[7, 13], [7, 12], [10, 14], [10, 13], [17, 14], [17, 13], [20, 13], [20, 12]], C.bone);
    c.row(7, 3, 24, dark(R)); // the lips
    c.pts([[4, 14], [8, 16], [14, 17], [19, 16], [23, 13]], dark(R));
    c.oval(7, 2, 9, 4, PALE); // pale spots
    c.oval(13, 1, 16, 3, PALE);
    c.oval(19, 3, 21, 5, PALE);
    c.pts([[11, 5], [5, 5], [17, 5], [23, 6]], PALE);
    c.line(4, 5, 7, 1, lite(R));
  });

  sp('robot', 22, 37, (c) => {
    const g = at(c, 0, 3),
      M = C.steel,
      D = C.iron,
      Y = C.flameLight;
    g.col(10, -2, 0, D); // the aerial
    g.set(10, -3, REDEYE);
    g.box(6, 25, 9, 32, M);
    g.box(12, 25, 15, 32, M);
    g.row(28, 6, 9, D);
    g.row(28, 12, 15, D);
    g.box(4, 31, 9, 33, D);
    g.box(12, 31, 17, 33, D);
    g.box(6, 22, 15, 25, D);
    g.box(4, 11, 17, 22, M);
    g.rect(7, 14, 14, 19, C.ironDark); // the panel
    g.set(8, 15, REDEYE);
    g.set(10, 15, hex('#7fd27a'));
    g.set(12, 15, Y);
    g.row(17, 8, 13, hex('#5d7f8c'));
    g.row(18, 8, 10, Y);
    g.pts([[5, 12], [16, 12], [5, 21], [16, 21]], D);
    g.rect(9, 9, 12, 10, D);
    g.box(5, 1, 16, 9, M);
    g.rect(6, 3, 9, 6, K); // lamps for eyes
    g.rect(12, 3, 15, 6, K);
    g.rect(7, 4, 8, 5, Y);
    g.rect(13, 4, 14, 5, Y);
    g.row(8, 8, 13, K);
    g.pts([[9, 8], [11, 8], [13, 8]], M);
    g.rect(4, 4, 4, 6, D);
    g.rect(17, 4, 17, 6, D);
    for (const x of [0, 17]) {
      g.box(x, 11, x + 4, 14, D); // jointed arms ending in pincers
      g.rect(x + 1, 15, x + 3, 22, M);
      g.row(18, x + 1, x + 3, D);
      g.col(x + 3, 15, 22, dark(M));
      g.row(23, x + 1, x + 3, D);
      g.col(x + 1, 24, 26, D);
      g.col(x + 3, 24, 26, D);
    }
    g.pts([[6, 19], [5, 20], [14, 26], [8, 30], [15, 2], [14, 12]], C.rust); // rust
    g.pts([[13, 21], [7, 31]], dark(C.rust));
  });

  sp('treant', 38, 48, (c) => {
    const B = hex('#64482e'),
      BD = dark(B),
      BL = hex('#866440'),
      LF = C.leaf,
      LL = C.leafLight;
    tube(c, [[13, 22], [6, 26], [3, 33]], 2, 1.2, B); // branches for arms
    c.line(3, 33, 1, 38, B);
    c.line(3, 33, 4, 39, B);
    c.line(3, 33, 0, 34, B);
    tube(c, [[24, 22], [31, 25], [34, 32]], 2, 1.2, BD);
    c.line(34, 32, 36, 37, BD);
    c.line(34, 32, 33, 38, BD);
    c.line(34, 32, 37, 33, BD);
    c.poly([[13, 14], [24, 14], [25, 38], [29, 47], [8, 47], [12, 38]], B); // the trunk
    c.poly([[12, 40], [4, 47], [10, 47]], B);
    c.poly([[25, 40], [33, 47], [27, 47]], BD);
    for (const x of [13, 14, 19, 23, 24]) c.clear(x, 47);
    c.clear(14, 46);
    c.clear(23, 46);
    c.col(13, 16, 38, BL);
    c.col(15, 34, 45, BD);
    c.line(22, 16, 23, 44, BD);
    c.col(24, 15, 38, BD);
    c.col(19, 35, 46, BD);
    c.pts([[17, 38], [17, 39], [11, 43], [16, 19], [20, 20]], BL);
    c.poly([[14, 22], [17, 24], [17, 26], [14, 26]], K); // hollow eyes
    c.poly([[23, 22], [20, 24], [20, 26], [23, 26]], K);
    c.pts([[16, 25], [21, 25]], hex('#b7d24a'));
    c.rect(18, 27, 19, 29, BL);
    c.set(19, 29, BD);
    c.rect(15, 31, 22, 33, K); // a split for a mouth
    c.pts([[16, 31], [18, 31], [20, 31], [22, 31], [15, 33], [17, 33], [19, 33], [21, 33]], B);
    c.oval(4, 0, 33, 18, LF); // the crown
    c.oval(1, 7, 14, 18, LF);
    c.oval(22, 6, 37, 17, LF);
    c.oval(7, 2, 18, 8, LL);
    c.oval(20, 3, 29, 8, LL);
    c.oval(3, 9, 9, 13, LL);
    c.oval(25, 9, 31, 12, LL);
    c.speckle(2, 9, 36, 18, dark(LF), 4, 7);
    c.pts([[9, 3], [12, 4], [22, 4], [5, 10], [27, 10], [15, 3]], hex('#6f8a4a'));
    c.pts([[5, 25], [4, 25], [32, 24], [33, 24], [1, 33], [36, 31]], LL); // a few leaves on the arms
    c.pts([[9, 19], [16, 20], [22, 19], [28, 18]], LF);
  });

  /*@@MONSTERS@@*/
  return S;
};
