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
   * lw, thin, hock    the legs: width, thinner below the knee, how far the hind cannon stands behind the thigh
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
          c.rect(x + lw - lo, knee, x + lw - 1, G, cl);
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
          c.rect(x, knee, x + lo - 1, G, cl);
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

  return S;
};
