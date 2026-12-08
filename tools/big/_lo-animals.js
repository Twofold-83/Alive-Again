/*
 * The animals of the first library, drawn afresh at paper-doll scale (see lo.js and kit.js): real animals in their
 * true sizes beside a 16 x 33 person, natural colours, a little grim. Four-legged beasts are side on, facing
 * right; the small ones are pixel art in text. Each stands on the bottom edge of its canvas.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite }) => {
  const S = {};
  const vd = (col) => mix(col, 0.45); // a very dark tone of a colour
  const EYE = hex('#e8e2c0'),
    PINK = hex('#c08a88'),
    HORN = hex('#cfc6a4'),
    HOOF = hex('#2e2a2c');
  const NORIM = new Set([K, EYE]); // colours the light leaves alone

  /* ---------- pixel art in text ---------- */
  /** Put rows of letters on the canvas at x, y: one letter one pixel, '.' empty; pal: letter -> colour. */
  const put = (c, x, y, rows, pal, flip = false) => {
    rows.forEach((ln, j) => {
      for (let i = 0; i < ln.length; i++) {
        const col = pal[ln[i]];
        if (col) c.set(x + (flip ? ln.length - 1 - i : i), y + j, col);
      }
    });
  };
  /** A sprite wholly in text: its canvas is as big as the rows need, a pixel free all round. */
  const T = (slug, pal, rows) => {
    S[slug] = { w: Math.max(...rows.map((r) => r.length)) + 2, h: rows.length + 2, draw: (c) => put(c, 1, 1, rows, pal) };
  };
  /** Three tones of a coat and the usual extras, as a palette for text art. */
  const coat = (col, more = {}) => ({ h: col, l: lite(col), d: dark(col), D: vd(col), k: K, y: EYE, ...more });

  /* ---------- light: a paler top edge, a darker underside ---------- */
  const rim = (c, deep) => {
    const top = [],
      bot = [],
      bot2 = [];
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const p = c.get(x, y);
        if (!p || NORIM.has(p)) continue;
        if (!c.get(x, y - 1)) top.push([x, y, p]);
        else if (!c.get(x, y + 1)) bot.push([x, y, p]);
        else if (deep && !c.get(x, y + 2)) bot2.push([x, y, p]);
      }
    for (const [x, y, p] of top) c.set(x, y, lite(p));
    for (const [x, y, p] of bot) c.set(x, y, dark(p));
    for (const [x, y, p] of bot2) c.set(x, y, mix(p, 0.86));
  };
  /** Repaint what is drawn in one colour inside an oval: a patch on a hide. */
  const patch = (c, x0, y0, x1, y1, from, to) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (c.get(x, y) === from && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c.set(x, y, to);
  };

  /* ---------- a four-legged beast, side on, facing right ----------
   * len, depth, leg   the trunk from rump to chest, its depth, the legs below it
   * tl, up, front     room on the canvas: left of the rump (tail), above the back (head, horns), beyond the chest
   * hq, ch            the width of the haunch and of the chest (ovals); croup, wither: how far each top lies below
   *                   the canvas row of the back (negative: above); tuck: the belly rising to the rear; brisket
   * lw, thin, hock    the legs: width, thinner below the knee, how far the hind cannon stands behind the thigh;
   *                   sock: another colour below the knee
   * hx, hy            the poll (back of the skull) from the chest's front and the back's row; nt, nth, nb, nd: neck
   * head, pal         the head as text art put at the poll (hax, hay move it)
   * tail(g), marks(g), after(g)   drawn before the body, on the hide before the light, and last of all
   */
  function quad(slug, o) {
    const tl = o.tl == null ? 2 : o.tl,
      up = o.up || 0,
      L = o.len,
      D = o.depth,
      LL = o.leg,
      w = 1 + tl + L + (o.front || 0) + 1,
      h = 1 + up + D + LL + 1;
    S[slug] = {
      w,
      h,
      draw(c) {
        const x0 = 1 + tl,
          x1 = x0 + L - 1,
          yb = 1 + up,
          y1 = yb + D - 1,
          G = y1 + LL,
          col = o.col,
          far = o.far || dark(col),
          lw = o.lw || 2,
          hq = o.hq || Math.round(L * 0.42),
          ch = o.ch || Math.round(L * 0.42),
          cr = o.croup || 0,
          wi = o.wither || 0,
          tuck = o.tuck || 0,
          bris = o.brisket || 0,
          legc = o.legc || col,
          foot = o.foot || dark(legc),
          lo = o.thin ? Math.max(1, lw - 1) : lw,
          hock = o.hock == null ? 1 : o.hock,
          knee = G - Math.round(LL * (o.kn == null ? 0.5 : o.kn)),
          fx = x1 - (o.fx == null ? 1 : o.fx) - lw + 1,
          rx = x0 + (o.rx == null ? 1 : o.rx),
          ax = x1 + (o.hx || 0),
          ay = yb + (o.hy || 0);
        const g = { c, x0, x1, yb, y1, G, col, far, lw, ax, ay, fx, rx, knee };
        const front = (x, cl, ft) => {
          c.rect(x, y1 - 2, x + lw - 1, knee, cl);
          c.rect(x + lw - lo, knee, x + lw - 1, G, o.sock ? (cl === legc ? o.sock : dark(o.sock)) : cl);
          c.row(G, x + lw - lo, x + lw - 1 + (o.paw ? 1 : 0), ft);
        };
        const rear = (x, cl, ft) => {
          c.poly(
            [
              [x + hock, y1 - 3],
              [x + hock + lw + (o.thigh == null ? 1 : o.thigh), y1 - 3],
              [x + lo - 1, knee],
              [x, knee],
            ],
            cl,
          );
          c.rect(x, knee, x + lo - 1, G, o.sock ? (cl === legc ? o.sock : dark(o.sock)) : cl);
          c.row(G, x, x + lo - 1 + (o.paw ? 1 : 0), ft);
        };
        if (LL > 0) {
          front(fx - (o.fgap == null ? lw + 1 : o.fgap), dark(legc), vd(legc));
          rear(rx + (o.rgap == null ? lw + 1 : o.rgap), dark(legc), vd(legc));
        }
        if (o.tail) o.tail(g);
        c.oval(x0, yb + cr, x0 + hq - 1, y1 - tuck, col);
        c.oval(x1 - ch + 1, yb + wi, x1, y1 + bris, col);
        c.poly(
          [
            [x0 + (hq >> 1), yb + cr],
            [x1 - (ch >> 1), yb + wi],
            [x1 - (ch >> 1), y1 + bris],
            [x0 + (hq >> 1), y1 - tuck],
          ],
          col,
        );
        if (o.sag) c.oval(x0 + (hq >> 1) - 1, y1 - 4, x1 - (ch >> 1) + 1, y1 + o.sag, col);
        if (o.belly) for (let x = x0 + 2; x <= x1 - 1; x++) for (let y = y1 + bris + (o.sag || 0); y > yb + D * 0.6; y--) if (c.get(x, y) === col && !c.get(x, y + 1)) c.set(x, y, o.belly);
        if (LL > 0) {
          front(fx, legc, foot);
          rear(rx, legc, foot);
        }
        const nt = o.nt == null ? 3 : o.nt,
          nth = o.nth == null ? 4 : o.nth;
        c.poly(
          [
            [x1 - (o.nb == null ? ch >> 1 : o.nb), yb + wi],
            [ax, ay],
            [ax + nt, ay + nth],
            [x1, yb + wi + (o.nd == null ? Math.round(D * 0.6) : o.nd)],
          ],
          o.neckc || col,
        );
        if (o.marks) o.marks(g);
        if (o.head) put(c, ax + (o.hax || 0), ay + (o.hay || 0), o.head, o.pal || coat(col));
        rim(c, D >= 9);
        if (o.after) o.after(g);
      },
    };
  }

  /* ---------- horses ---------- */
  const horse = (slug, col, mane, sock) =>
    quad(slug, {
      col,
      len: 28,
      depth: 13,
      leg: 15,
      tl: 4,
      up: 12,
      front: 14,
      hq: 14,
      ch: 13,
      tuck: 1,
      brisket: 1,
      lw: 3,
      thin: true,
      hock: 1,
      thigh: 4,
      kn: 0.5,
      fx: 2,
      rx: 1,
      fgap: 4,
      rgap: 4,
      foot: HOOF,
      hx: 4,
      hy: -10,
      nb: 11,
      nt: 5,
      nth: 8,
      nd: 10,
      pal: coat(col, { m: mane, n: vd(col), e: dark(col) }),
      head: ['.e.........', 'ee.........', 'hhhh.......', 'hhhkhh.....', 'hhhhhhh....', 'hhhhhhhh...', '.hhhdhhhh..', '.hhd.dhhhh.', '..d...hhnh.', '.......dhh.'],
      hay: -2,
      tail(g) {
        const { c, x0, yb } = g;
        c.poly(
          [
            [x0 + 1, yb + 1],
            [x0 + 2, yb + 3],
            [x0 - 1, yb + 15],
            [x0 - 4, yb + 16],
            [x0 - 2, yb + 5],
          ],
          mane,
        );
      },
      marks(g) {
        const { c, x1, yb, ax, ay, G, fx, rx } = g;
        // the mane down the crest of the neck, a forelock
        c.line(ax - 1, ay - 1, x1 - 11, yb - 1, mane);
        c.line(ax - 1, ay, x1 - 10, yb, mane);
        c.line(ax - 1, ay + 1, x1 - 9, yb + 1, mane);
        c.line(ax, ay - 2, ax + 1, ay - 2, mane);
        if (sock) {
          c.rect(fx + 1, G - 3, fx + 2, G - 1, sock);
          c.rect(rx, G - 3, rx + 1, G - 1, sock);
        }
      },
    });
  horse('horse', hex('#6e4a30'), hex('#2e2428'), hex('#cfc8b4'));
  horse('horse-white', hex('#cfcabb'), hex('#8e8a84'));

  /* the top of what is drawn in a column */
  const topOf = (c, x) => {
    for (let y = 0; y < c.h; y++) if (c.get(x, y)) return y;
    return -1;
  };

  /* ---------- cattle ---------- */
  const cow = (slug, col, spot, spots) =>
    quad(slug, {
      col,
      len: 30,
      depth: 15,
      leg: 10,
      tl: 3,
      up: 4,
      front: 10,
      hq: 13,
      ch: 13,
      sag: 1,
      lw: 3,
      thin: true,
      hock: 1,
      thigh: 3,
      fx: 2,
      rx: 1,
      fgap: 4,
      rgap: 4,
      foot: HOOF,
      hx: 3,
      hy: -1,
      nb: 9,
      nt: 3,
      nth: 8,
      nd: 12,
      pal: coat(col, { p: PINK, n: vd(PINK), e: dark(spot), b: spot, Y: HORN }),
      head: ['..Y.......', '.Ybb......', 'ebbbhh....', 'ebbkhhh...', '.bbhhhhh..', '.hhhhhhpp.', '..hhhhpppp', '...hhhppnp', '.....hppp.'],
      hay: -3,
      tail(g) {
        const { c, x0, yb } = g;
        c.line(x0 + 1, yb + 2, x0 - 1, yb + 5, col);
        c.line(x0 - 1, yb + 5, x0 - 1, yb + 14, col);
        c.rect(x0 - 2, yb + 15, x0 - 1, yb + 17, spot);
      },
      marks(g) {
        const { c, x0, yb } = g;
        for (const [a, b, d, e] of spots) patch(c, x0 + a, yb + b, x0 + d, yb + e, col, spot);
      },
      after(g) {
        const { c, rx, y1 } = g;
        c.rect(rx + 6, y1 + 1, rx + 9, y1 + 2, PINK); // the udder
        c.set(rx + 7, y1 + 3, dark(PINK));
        c.set(rx + 9, y1 + 3, dark(PINK));
      },
    });
  cow('cow', hex('#d2ccbc'), hex('#2c2830'), [
    [1, -1, 9, 8],
    [12, 3, 21, 13],
    [22, -2, 31, 5],
    [5, 10, 9, 15],
  ]);
  cow('cow-brown', hex('#8a5a38'), hex('#d2c8ae'), [
    [3, 6, 10, 14],
    [15, -1, 22, 5],
    [24, 8, 30, 15],
  ]);

  /* ---------- dogs and their wild kin ---------- */
  const dog = (slug, col, ear) =>
    quad(slug, {
      col,
      len: 13,
      depth: 6,
      leg: 5,
      tl: 4,
      up: 4,
      front: 6,
      hq: 6,
      ch: 7,
      tuck: 2,
      lw: 2,
      hock: 1,
      thigh: 1,
      paw: true,
      fgap: 3,
      rgap: 3,
      fx: 1,
      hx: 0,
      hy: -3,
      nb: 5,
      nt: 2,
      nth: 4,
      nd: 4,
      pal: coat(col, { e: ear, n: HOOF }),
      head: ['.hhhh...', 'ehhkhh..', 'eehhhhhn', 'ee.hhhh.'],
      hay: -1,
      tail(g) {
        const { c, x0, yb } = g;
        c.line(x0 + 1, yb + 1, x0 - 2, yb - 1, col);
        c.line(x0 - 2, yb - 1, x0 - 3, yb - 3, col);
      },
    });
  dog('dog', hex('#8a5c36'), hex('#5a3a24'));
  dog('dog-white', hex('#d4cab0'), hex('#a89a7c'));

  quad('wolf', {
    col: hex('#77747a'),
    belly: hex('#a6a29c'),
    len: 18,
    depth: 7,
    leg: 8,
    tl: 6,
    up: 4,
    front: 8,
    hq: 8,
    ch: 9,
    tuck: 2,
    lw: 2,
    hock: 1,
    thigh: 2,
    paw: true,
    fgap: 3,
    rgap: 3,
    hx: 1,
    hy: -1,
    nb: 7,
    nt: 3,
    nth: 5,
    nd: 6,
    pal: coat(hex('#77747a'), { e: hex('#4f4d56'), n: HOOF, w: hex('#b4b0a8') }),
    head: ['.e.e.....', '.ehe.....', 'hhhhhh...', 'hhhyhhhh.', 'hhhhhhhhn', '.hwwwwww.', '..hww....'],
    hay: -3,
    tail(g) {
      const { c, x0, yb } = g;
      c.poly(
        [
          [x0 + 1, yb + 1],
          [x0 + 2, yb + 4],
          [x0 - 3, yb + 11],
          [x0 - 5, yb + 10],
          [x0 - 2, yb + 3],
        ],
        hex('#5f5d64'),
      );
    },
    marks(g) {
      const { c, x0, x1, yb } = g;
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        const t = topOf(c, x); // the dark saddle
        c.set(x, t, hex('#5f5d64'));
        if (x > x0 + 5) c.set(x, t + 1, hex('#5f5d64'));
      }
    },
  });

  quad('fox', {
    col: hex('#a85e2a'),
    belly: hex('#cfc4a8'),
    len: 13,
    depth: 5,
    leg: 5,
    tl: 9,
    up: 4,
    front: 6,
    hq: 6,
    ch: 6,
    tuck: 1,
    lw: 2,
    thin: true,
    hock: 1,
    thigh: 1,
    sock: hex('#3a2c2a'),
    foot: hex('#2a2224'),
    fgap: 3,
    rgap: 3,
    hx: 0,
    hy: -2,
    nb: 3,
    nt: 2,
    nth: 3,
    nd: 3,
    pal: coat(hex('#a85e2a'), { e: hex('#3a2c2a'), n: HOOF, w: hex('#d6ccb2') }),
    head: ['e..e...', 'eh.eh..', 'hhhhh..', 'hhkhhhn', '.wwww..'],
    hay: -3,
    tail(g) {
      const { c, x0, yb } = g;
      c.oval(x0 - 8, yb + 1, x0 + 2, yb + 5, hex('#a85e2a'));
      c.rect(x0 - 8, yb + 2, x0 - 7, yb + 4, hex('#d6ccb2'));
      c.set(x0 - 6, yb + 3, hex('#d6ccb2'));
    },
  });

  /* ---------- swine ---------- */
  quad('pig', {
    col: hex('#c4908a'),
    len: 21,
    depth: 10,
    leg: 4,
    tl: 3,
    up: 2,
    front: 7,
    hq: 10,
    ch: 10,
    sag: 1,
    lw: 2,
    hock: 0,
    thigh: 2,
    foot: hex('#6a4a48'),
    fgap: 3,
    rgap: 3,
    hx: 0,
    hy: 2,
    nb: 6,
    nt: 3,
    nth: 6,
    nd: 8,
    pal: coat(hex('#c4908a'), { e: hex('#a06e6c'), p: hex('#d6a49c'), n: hex('#6a4a48') }),
    head: ['.e......', 'eehhh...', 'ehhhhh..', 'hhhkhhh.', 'hhhhhhpp', 'hhhhhhpn', '.hhhhhpp', '..hhhh..'],
    hay: -2,
    tail(g) {
      const { c, x0, yb } = g;
      for (const [x, y] of [[0, 3], [-1, 2], [-2, 3], [-2, 4], [-1, 5]]) c.set(x0 + x, yb + y, hex('#a06e6c'));
    },
    after(g) {
      const { c, x0, x1, yb } = g;
      for (let x = x0 + 5; x < x1 - 4; x += 5) c.set(x, yb + 3 + (x % 3), hex('#a06e6c')); // a few smears of the sty
    },
  });

  quad('boar', {
    col: hex('#5c4838'),
    len: 21,
    depth: 11,
    leg: 6,
    tl: 3,
    up: 3,
    front: 9,
    hq: 9,
    ch: 13,
    croup: 2,
    wither: -1,
    tuck: 1,
    lw: 2,
    thin: true,
    hock: 1,
    thigh: 2,
    legc: hex('#33282a'),
    fgap: 3,
    rgap: 3,
    hx: 0,
    hy: 3,
    nb: 8,
    nt: 4,
    nth: 6,
    nd: 9,
    pal: coat(hex('#5c4838'), { e: hex('#33282a'), n: HOOF, t: HORN, s: hex('#7a6450') }),
    head: ['ee........', 'ehhhh.....', 'hhhkhhh.t.', 'hhhhhhhst.', 'hhhhhhhssn', '.hhhhhsssn', '..hhhhhh..'],
    hay: -2,
    tail(g) {
      const { c, x0, yb } = g;
      c.line(x0 + 1, yb + 3, x0 - 1, yb + 7, hex('#33282a'));
      c.set(x0 - 2, yb + 8, hex('#33282a'));
    },
    after(g) {
      const { c, x0, x1 } = g;
      for (let x = x0 + 3; x <= x1 + 1; x += 2) c.set(x, topOf(c, x) + 1, hex('#2e2428')); // the bristled ridge
    },
  });

  /* ---------- sheep and goat ---------- */
  const sheep = (slug, wool, face) =>
    quad(slug, {
      col: wool,
      len: 18,
      depth: 10,
      leg: 5,
      tl: 2,
      up: 3,
      front: 6,
      hq: 9,
      ch: 9,
      lw: 2,
      thin: true,
      hock: 0,
      thigh: 0,
      legc: face,
      fgap: 3,
      rgap: 3,
      fx: 2,
      rx: 2,
      hx: -1,
      hy: 1,
      nb: 6,
      nt: 3,
      nth: 5,
      nd: 7,
      pal: { f: face, e: dark(face), k: K, n: vd(face), h: wool, y: EYE },
      head: ['.hh....', 'ehhff..', 'effyff.', '.ffffff', '..ffffn', '...fff.'],
      hay: -1,
      tail(g) {
        g.c.rect(g.x0 - 1, g.yb + 3, g.x0, g.yb + 6, wool);
      },
      marks(g) {
        const { c, x0, x1, yb, y1 } = g;
        for (let x = x0 + 1; x < x1 - 1; x += 3) {
          const t = topOf(c, x);
          c.set(x, t - 1, wool);
          c.set(x + 1, t - 1, wool);
        }
        for (let x = x0 + 2; x < x1 - 1; x += 4) (c.set(x, y1 + 1, wool), c.set(x + 1, y1 + 1, wool));
        for (let y = yb + 2; y < y1; y += 2) for (let x = x0 + 1 + (y % 4); x < x1 - 2; x += 4) if (c.get(x, y) === wool) c.set(x, y, mix(wool, 0.84)); // curls
      },
    });
  sheep('sheep', hex('#cbc4ae'), hex('#4a4448'));
  sheep('sheep-black', hex('#45404a'), hex('#2a262e'));

  quad('goat', {
    col: hex('#cdc8b8'),
    len: 16,
    depth: 7,
    leg: 8,
    tl: 2,
    up: 7,
    front: 7,
    hq: 7,
    ch: 8,
    tuck: 1,
    lw: 2,
    thin: true,
    hock: 1,
    thigh: 1,
    foot: HOOF,
    fgap: 3,
    rgap: 3,
    hx: 1,
    hy: -4,
    nb: 5,
    nt: 2,
    nth: 4,
    nd: 5,
    pal: coat(hex('#cdc8b8'), { e: hex('#9a948a'), n: hex('#6a5a58'), Y: hex('#8a8068'), b: hex('#9a948a') }),
    head: ['Y.......', '.YY.....', '..YY....', 'e.hY....', 'ehhhh...', '.hhkhh..', '.hhhhhh.', '..hhhhn.', '...b.h..', '...b....'],
    hay: -4,
    tail(g) {
      g.c.set(g.x0, g.yb - 1, g.col);
      g.c.set(g.x0 - 1, g.yb - 2, g.col);
    },
    marks(g) {
      const { c, x0, x1, y1 } = g;
      for (let x = x0 + 4; x < x1 - 3; x += 2) c.set(x, y1 + 1, hex('#b4ae9e')); // the shaggy belly
    },
  });

  /* ---------- the stag ---------- */
  quad('deer', {
    col: hex('#8a5e3c'),
    belly: hex('#c4b08a'),
    len: 22,
    depth: 9,
    leg: 14,
    tl: 2,
    up: 20,
    front: 10,
    hq: 10,
    ch: 10,
    tuck: 2,
    lw: 2,
    thin: true,
    hock: 1,
    thigh: 3,
    foot: HOOF,
    fgap: 3,
    rgap: 3,
    hx: 2,
    hy: -8,
    nb: 6,
    nt: 3,
    nth: 5,
    nd: 6,
    pal: coat(hex('#8a5e3c'), { e: hex('#5e3e28'), n: HOOF, w: hex('#c4b08a') }),
    head: ['e........', 'eh.......', 'hhhh.....', 'hhkhhh...', 'hhhhhhh..', '.hhhhhwn.', '..hhww...'],
    hay: -2,
    tail(g) {
      const { c, x0, yb } = g;
      c.rect(x0 - 1, yb + 1, x0, yb + 3, hex('#c4b08a'));
    },
    after(g) {
      const { c, ax, ay } = g;
      const A = hex('#b8a47c'),
        B = hex('#8a7a5a');
      // the near antler in full, the far one a plain beam behind it
      c.line(ax + 5, ay - 2, ax + 4, ay - 8, B);
      c.line(ax + 4, ay - 8, ax + 7, ay - 14, B);
      c.line(ax + 4, ay - 8, ax + 8, ay - 9, B);
      c.line(ax + 1, ay - 2, ax - 2, ay - 9, A);
      c.line(ax - 2, ay - 9, ax, ay - 17, A);
      c.line(ax, ay - 5, ax + 2, ay - 8, A); // the brow tine
      c.line(ax - 2, ay - 9, ax - 6, ay - 12, A);
      c.line(ax - 1, ay - 13, ax - 5, ay - 17, A);
    },
  });

  /* ---------- bears ---------- */
  quad('bear', {
    col: hex('#5e4630'),
    len: 27,
    depth: 14,
    leg: 7,
    tl: 1,
    up: 3,
    front: 10,
    hq: 13,
    ch: 14,
    croup: 1,
    wither: -2,
    lw: 4,
    hock: 0,
    thigh: 3,
    paw: true,
    kn: 0.4,
    fgap: 5,
    rgap: 5,
    hx: 0,
    hy: 3,
    nb: 10,
    nt: 4,
    nth: 8,
    nd: 12,
    pal: coat(hex('#5e4630'), { e: hex('#3e2e22'), n: HOOF, m: hex('#8a6e4c') }),
    head: ['.ee.......', 'eehhhh....', 'hhhhhhhh..', 'hhhhkhhhh.', 'hhhhhhhmmm', 'hhhhhhhmmn', '.hhhhhhmmm', '..hhhhhhm.'],
    hay: -3,
  });
  quad('polar-bear', {
    col: hex('#d0cab8'),
    len: 31,
    depth: 14,
    leg: 8,
    tl: 1,
    up: 3,
    front: 13,
    hq: 15,
    ch: 14,
    croup: -1,
    wither: 1,
    lw: 4,
    hock: 0,
    thigh: 3,
    paw: true,
    kn: 0.4,
    fgap: 5,
    rgap: 5,
    hx: 3,
    hy: 2,
    nb: 10,
    nt: 4,
    nth: 7,
    nd: 11,
    pal: coat(hex('#d0cab8'), { e: hex('#a8a290'), n: HOOF }),
    head: ['.ee........', 'ehhhhh.....', 'hhhhhhhhh..', 'hhhhkhhhhh.', 'hhhhhhhhhhn', '.hhhhhhhhhn', '..hhhhhhhh.'],
    hay: -2,
  });

  /* ---------- the small ones: pixel art in text ---------- */
  const cat = (slug, col, eye, chest) =>
    T(slug, coat(col, { g: eye, p: PINK, w: chest }), [
      'h...h.....',
      'hd.hd.....',
      'hhhhh.....',
      'hghgh.....',
      'dhphd...d.',
      '.hhh....h.',
      'lhhhh...h.',
      'hdhhdh..h.',
      'hhwwhh.hd.',
      'hhwwhhhd..',
      'hd..hd....',
    ]);
  cat('cat', hex('#a8642c'), hex('#b8c070'), hex('#d0b890'));
  cat('cat-black', hex('#34303a'), hex('#9ab86a'), hex('#34303a'));

  T('chicken', { w: hex('#d2ccbc'), l: hex('#e4dfd0'), d: hex('#a8a292'), r: hex('#a8342c'), o: hex('#c89a3a'), k: K }, [
    '.....r..',
    '....rll.',
    '....wkwo',
    'l...wwr.',
    'wl.lww..',
    'wwwwww..',
    '.wwwwd..',
    '..ddd...',
    '...o.o..',
    '...o.oo.',
  ]);
  T('chick', { y: hex('#cdb24a'), l: hex('#e0cc70'), d: hex('#a08a34'), o: hex('#c07a2e'), k: K }, ['.ll..', 'lyko.', 'yyyy.', 'dyyd.', '.o...']);

  T('rabbit', { w: hex('#d2ccbe'), l: hex('#e4dfd0'), d: hex('#a8a296'), e: hex('#c49a94'), p: PINK, k: K }, [
    '.....l.l.',
    '.....e.e.',
    '.....e.e.',
    '.....lll.',
    '..ll.wkwp',
    '.wwwwwww.',
    'lwwwwww..',
    'wwwwdwww.',
    '.dww..ww.',
  ]);

  const bird = (slug, col, breast, crest) =>
    T(slug, { h: col, l: lite(col), d: dark(col), w: breast, o: hex('#c89a3a'), f: hex('#5a4a40'), k: K }, [
      crest ? '....l...' : '........',
      '....ll..',
      '...lhko.',
      '.dhhhw..',
      'dhhhww..',
      'd.hhw...',
      '...f.f..',
    ]);
  bird('bird-blue', hex('#4a6c9a'), hex('#b8a888'));
  bird('bird-red', hex('#a8342c'), hex('#8a2c28'), true);
  bird('bird-yellow', hex('#cdb24a'), hex('#e0cc70'));

  T('crow', { h: hex('#2c2a36'), l: hex('#4a485a'), d: hex('#201e28'), b: hex('#4a4640'), f: hex('#3a3634'), y: EYE }, [
    '......ll...',
    '.....hhyhbb',
    '.....hhhb..',
    '...llhhh...',
    '..hhlhhh...',
    '.hhhhhh....',
    'dhhhhd.....',
    'dd..f.f....',
    '....f.ff...',
  ]);

  T('duck', { w: hex('#d6d0c0'), l: hex('#e4dfd0'), d: hex('#aaa494'), o: hex('#c88a34'), k: K }, [
    '......ll..',
    '.....lwkoo',
    '.....www..',
    '......ww..',
    'l....lww..',
    'wwllwwww..',
    '.wwwwwww..',
    '..dwwwd...',
    '....o.o...',
    '....o.oo..',
  ]);

  const frog = (slug, col, belly, spot) =>
    T(slug, { h: col, l: lite(col), d: dark(col), w: belly, s: spot, y: EYE, k: K }, [
      '.ll..ll.',
      'lykhhykl',
      'hhhshhhh',
      'hswwwwsh',
      'dh.dd.hd',
    ]);
  frog('frog', hex('#55733e'), hex('#b4b888'), hex('#3e5a30'));
  frog('frog-blue', hex('#3f5f9a'), hex('#4a6cae'), hex('#1e1c2a'));

  const fish = (slug, col, fin, stripe) =>
    T(slug, { h: col, l: lite(col), d: dark(col), t: fin, s: stripe, w: blend(col, hex('#e4dfd0'), 0.5), k: K }, [
      't...ll....',
      'tt.lhhhh..',
      '.thhshhkh.',
      'tt.hshwww.',
      't...dd....',
    ]);
  fish('fish', hex('#c0702a'), hex('#d89a4a'), hex('#c0702a'));
  fish('fish-blue', hex('#3f6a9a'), hex('#5a8ab4'), hex('#28466e'));

  T('turtle', { s: hex('#4a5e36'), S: hex('#6a7e4a'), d: hex('#34442a'), g: hex('#7a8a56'), G: hex('#96a46a'), k: K }, [
    '...SSSS.....',
    '..SsSsSs.GG.',
    '.SsSsSsSsGkG',
    'gsdsdsdsdgg.',
    '.gg.....gg..',
  ]);

  T('owl', { h: hex('#6e5236'), l: hex('#8a6a48'), d: hex('#4a3626'), w: hex('#b8a078'), y: hex('#d9c04a'), o: hex('#c89a3a'), k: K }, [
    'l.....l',
    'hlllllh',
    'hywhwyh',
    'hkwhwkh',
    'hhhohhh',
    'hwhwhwd',
    'hhwhwhd',
    'hwhwhwd',
    '.hhhhd.',
    '.o...o.',
  ]);

  const butterfly = (slug, col, edge) =>
    T(slug, { b: col, B: lite(col), e: edge, k: hex('#2a2428'), w: hex('#d8d0b4') }, ['ee...ee', 'eBb.bBe', 'ebbkbbe', '.ebkbe.', '.eBkBe.', '.ee.ee.']);
  butterfly('butterfly', hex('#4a74b0'), hex('#22283e'));
  butterfly('butterfly-orange', hex('#c0702a'), hex('#2e2224'));

  T('bee', { y: hex('#cda83a'), b: hex('#2e2428'), w: hex('#c4d0d0'), W: hex('#9ab0b4') }, ['..wW..', '.wWW..', 'ybyby.', 'ybybyb', '.b.b..']);

  T('crab', { h: hex('#a03a30'), l: hex('#c05a48'), d: hex('#742a26'), y: EYE, k: K }, [
    'll.........ll',
    'h.h.......h.h',
    'hh..k...k..hh',
    '.h..h...h..h.',
    '..hlllllllh..',
    '.dhhhhhhhhhd.',
    'd.d.d...d.d.d',
  ]);

  T('snail', { s: hex('#a8843a'), S: hex('#c8a85a'), d: hex('#7a5e2a'), b: hex('#b0a480'), B: hex('#cabe9a'), k: K }, [
    '..SSS...k.k',
    '.SsssS..b.b',
    'SsdSdsS.Bb.',
    'SsdsdsSBb..',
    'BbbbbbbbB..',
  ]);

  T('penguin', { k: hex('#2a2a36'), K: hex('#42424e'), w: hex('#d6d2c4'), d: hex('#aaa698'), y: hex('#cdb24a'), o: hex('#c07a2e'), e: EYE }, [
    '...KKK...',
    '..Kkkkk..',
    '..kekek..',
    '..kkokk..',
    '..kywyk..',
    '.KkwwwkK.',
    '.kwwwwwk.',
    'Kkwwwwwkk',
    'kkwwwwwkk',
    'kkwwwwwkk',
    'k.wwwwd.k',
    '..wwwwd..',
    '..kwwdk..',
    '.oo...oo.',
  ]);

  T('octopus', { h: hex('#5d4274'), l: hex('#7a5a92'), d: hex('#43305a'), s: hex('#8a6aa0'), y: EYE, k: K }, [
    '....llllll....',
    '...lhhhhhhh...',
    '..lhhhhhhhhh..',
    '..hhhhhhhhhd..',
    '..hykhhhhykd..',
    '..hhhhhhhhhd..',
    '...hhhhhhhd...',
    '..h.hh.hh.hd..',
    '.hh.hh.hh.hd..',
    'hh..h...h..hd.',
    'h..hh...hh..h.',
    'l..h.....h..hl',
  ]);

  T('ladybug', { r: hex('#a8342c'), R: hex('#c4504a'), k: hex('#241e24'), y: EYE }, ['.RRr..', 'Rkrrkk', 'rrkrkk', '.k.k.k']);

  T('mouse', { h: hex('#84828a'), l: hex('#a09ea6'), d: hex('#62606a'), e: hex('#b08a88'), p: PINK, k: K }, ['......ee.', '...lllel.', 'p.hhhhhkp', '.phhhhdh.']);

  T('squirrel', { h: hex('#8a4e2a'), l: hex('#a8683a'), d: hex('#623620'), w: hex('#cdbc98'), k: K, n: HOOF }, [
    '.ll....l..',
    'lhhl..hh..',
    'lhhh..hkh.',
    'hhhd..hhhn',
    'hhd..hhw..',
    '.hd.hhww..',
    '.hdhhhwhh.',
    '..hhhhh...',
    '..dh.hhh..',
  ]);

  T('monkey', { h: hex('#6a4a30'), l: hex('#86623e'), d: hex('#4a3222'), f: hex('#c0a07a'), F: hex('#a4845e'), k: K }, [
    '....lllll.....',
    '...lhhhhhh....',
    '..fhfffffhf...',
    '..fhfkfkfhf...',
    '...hfffffh....',
    '....fFFFf.....',
    '...lhhhhhh....',
    '..lhhhfhhhd...',
    '..hhhfffhhd...',
    '.hh.hfffh.hd.d',
    '.hh.hhhhh.hd.d',
    '.f.hhh.hhh.fd.',
    '...dd...dd.d..',
    '..FFF...FFF...',
  ]);

  /* ---------- the shark, side on ---------- */
  S.shark = {
    w: 50,
    h: 21,
    draw(c) {
      const G = hex('#66727c'),
        GD = hex('#4a545e'),
        W = hex('#c4c8c2'),
        cy = 11;
      c.poly([[7, cy - 1], [1, 2], [4, cy]], G); // the tail, the upper lobe the longer
      c.poly([[7, cy + 1], [3, cy + 6], [6, cy]], GD);
      c.poly([[22, 6], [24, 1], [26, 1], [31, 6]], G); // the back fin
      c.poly([[12, 8], [13, 6], [16, 8]], G);
      for (let x = 6; x <= 47; x++) {
        const t = (x - 6) / 41,
          r = 1 + 5 * Math.sin(Math.PI * Math.pow(t, 0.72)) * (t > 0.85 ? 0.8 : 1);
        for (let y = Math.round(cy - r); y <= Math.round(cy + r * 0.85); y++) c.set(x, y, y > cy + 1 ? W : G);
      }
      c.poly([[30, cy + 3], [25, cy + 8], [27, cy + 8], [35, cy + 3]], GD); // the breast fin
      c.poly([[14, cy + 2], [13, cy + 4], [17, cy + 2]], GD);
      rim(c, true);
      c.set(42, cy - 1, K); // a small dead eye
      for (const x of [34, 36, 38]) c.col(x, cy - 1, cy + 1, GD); // gills
      c.row(cy + 2, 41, 45, hex('#3a2a2e')); // the mouth, a little open
      c.set(40, cy + 3, hex('#3a2a2e'));
      for (const x of [42, 44]) c.set(x, cy + 3, hex('#e4dfd0'));
    },
  };

  return S;
};
