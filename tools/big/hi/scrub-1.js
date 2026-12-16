/* Weak pictures drawn again (the December quality look-over, docs/ART-QUEUE.md §12), part 1: things whose old
 * picture did not show what they are. Each keeps its slug, its size on the stage and every picture it had. */
module.exports = (kit) => {
  const K0 = require('./_kit.js')(kit);
  const { C, K, hex, dark, lite, canvas } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  /** A round mass in flat bands of tone, light from the upper left. f pushes it lighter (< 0) or darker (> 0). */
  const ball = (c, x0, y0, x1, y1, p, f = 0) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx,
          ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const t = nx * 0.5 + ny * 0.85 + f;
        c.set(x, y, t < -0.5 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
      }
  };
  /** Shapes in a few letters: 'x,y' a point, 'x,y-x,y' a line, 'x,y:x,y' a filled box, 'x,y~x,y' an oval. */
  const shape = (c, s, col, only) => {
    const put = (x, y) => {
      x = Math.round(x);
      y = Math.round(y);
      if (!only || c.get(x, y)) c.set(x, y, col);
    };
    for (const t of s.trim().split(/\s+/)) {
      const m = t.match(/^(-?\d+),(-?\d+)(?:([-:~])(-?\d+),(-?\d+))?$/);
      if (!m) throw new Error('bad shape ' + t);
      const x0 = +m[1],
        y0 = +m[2],
        x1 = m[4] === undefined ? x0 : +m[4],
        y1 = m[5] === undefined ? y0 : +m[5];
      if (m[3] === '-') {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
        for (let i = 0; i <= n; i++) put(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      } else if (m[3] === '~') {
        const cx = (x0 + x1) / 2,
          cy = (y0 + y1) / 2,
          rx = (x1 - x0 + 1) / 2,
          ry = (y1 - y0 + 1) / 2;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y);
      } else for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) put(x, y);
    }
  };
  const L = (c, s, col) => shape(c, s, col, false);
  /** The same, but only over what is already drawn: stripes, patches, wrinkles. */
  const on = (c, s, col) => shape(c, s, col, true);
  /** A thick bent line through 'x,y x,y …': a leg, a tail. */
  const stroke = (c, s, w, col) => {
    const pts = s
      .trim()
      .split(/\s+/)
      .map((p) => p.split(',').map(Number));
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n),
          y = Math.round(y0 + ((y1 - y0) * k) / n);
        c.rect(x, y, x + w - 1, y + w - 1, col);
      }
    }
  };
  /** Draw a part on a canvas of its own and put it down at x, y (optionally mirrored). */
  const put = (c, w, h, draw, x, y, flip) => {
    const t = canvas(w, h);
    draw(t);
    c.stamp(t, x, y, flip);
  };
  /** The same, turned by deg (clockwise) about its middle, the middle put on cx, cy. */
  const tilted = (c, w, h, draw, deg, cx, cy) => {
    const t = canvas(w, h),
      co = Math.cos((deg * Math.PI) / 180),
      si = Math.sin((deg * Math.PI) / 180);
    draw(t);
    for (let Y = 0; Y < c.h; Y++)
      for (let X = 0; X < c.w; X++) {
        const p = t.get(Math.round(w / 2 - 0.5 + (X - cx) * co + (Y - cy) * si), Math.round(h / 2 - 0.5 - (X - cx) * si + (Y - cy) * co));
        if (p) c.set(X, Y, p);
      }
  };
  /** The same, turned upside down. */
  const vflip = (c, w, h, draw, x, y) => {
    const t = canvas(w, h);
    draw(t);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const p = t.get(i, h - 1 - j);
        if (p) c.set(x + i, y + j, p);
      }
  };
  /** A little picture in letters, one string a row: each letter a colour of pal, anything else left empty. */
  const pix = (c, x, y, rows, pal) =>
    rows.forEach((r, j) =>
      [...r].forEach((ch, i) => {
        if (pal[ch]) c.set(x + i, y + j, pal[ch]);
      }),
    );
  /** Keep the outline's room free all round, whatever was drawn there. */
  const crop = (c, n = 2) => {
    c.clearRect(0, 0, c.w - 1, n - 1);
    c.clearRect(0, c.h - n, c.w - 1, c.h - 1);
    c.clearRect(0, 0, n - 1, c.h - 1);
    c.clearRect(c.w - n, 0, c.w - 1, c.h - 1);
  };
  const add = (slug, d) => {
    const n = d.line || (d.res >= 3 ? 2 : 1),
      wrap = (fn) => fn && ((c, used) => (fn(c, used), crop(c, n)));
    K0.add(slug, { ...d, f: wrap(d.f), s: wrap(d.s) });
  };

  /* ---------- a stack of encyclopaedias ---------- */
  {
    const OX = P(hex('#6e2430'), { hi: hex('#a4505a') }),
      GR = P(hex('#2f4a37')),
      NV = P(hex('#2a3352')),
      GD = P(hex('#a3822f'), { hi: hex('#ecd486'), l: hex('#c9a64a') }),
      LB = hex('#221a1c'),
      PG = { hi: hex('#efe6cc'), l: hex('#e0d4b2'), m: hex('#c9b994'), d: hex('#9d8e70'), dd: hex('#6e624c') };
    /** A volume lying flat, its spine to us: gold bands, a dark title label, the volume's number. */
    const spine = (c, x0, x1, yb, h, p, n) => {
      const y0 = yb - h + 1;
      c.rect(x0, y0, x1, yb, p.m);
      c.row(y0, x0 + 1, x1 - 1, p.l);
      c.row(y0 + 1, x0 + 1, x1 - 1, p.l);
      for (let x = x0 + 3; x < x1 - 2; x += 5) c.set(x, y0 + 1, p.hi);
      c.row(yb - 1, x0 + 1, x1 - 1, p.d);
      c.row(yb, x0, x1, p.dd);
      c.col(x0, y0 + 1, yb - 1, p.d);
      c.col(x1, y0, yb, p.dd);
      const band = (x) => {
        c.col(x, y0 + 1, yb - 1, GD.l);
        c.set(x, y0 + 1, GD.hi);
        c.col(x + 1, y0 + 1, yb - 1, GD.d);
      };
      band(x0 + 3);
      band(x0 + 6);
      if (n == null) return;
      // the title label, gold letters on dark leather
      c.rect(x0 + 10, y0 + 2, x0 + 21, yb - 2, LB);
      c.row(y0 + 2, x0 + 10, x0 + 21, GD.d);
      for (let x = x0 + 11; x <= x0 + 20; x++) if (x % 3) c.set(x, y0 + 4, x % 2 ? GD.l : GD.m);
      if (h > 8) for (let x = x0 + 12; x <= x0 + 19; x += 2) c.set(x, y0 + 6, GD.m);
      // the number, in a ruled box
      c.col(x0 + 24, y0 + 2, yb - 2, GD.m);
      c.col(x0 + 30, y0 + 2, yb - 2, GD.m);
      for (let i = 0; i < (n % 3) + 1; i++) c.col(x0 + 26 + i * 1.5, y0 + 3, yb - 3, GD.l);
      band(x1 - 9);
      band(x1 - 5);
    };
    /** A volume lying flat, its pages to us: the boards above and below, the page edges between. */
    const edge = (c, x0, x1, yb, h, p) => {
      const y0 = yb - h + 1;
      c.row(y0, x0, x1, p.l);
      c.row(y0 + 1, x0, x1, p.m);
      c.row(yb - 1, x0, x1, p.d);
      c.row(yb, x0, x1, p.dd);
      c.rect(x0 + 1, y0 + 2, x1 - 1, yb - 2, PG.l);
      for (let y = y0 + 3; y <= yb - 2; y += 2) c.row(y, x0 + 2, x1 - 2, PG.m);
      c.row(y0 + 2, x0 + 1, x1 - 1, PG.d);
      c.col(x0 + 1, y0 + 2, yb - 2, PG.d);
      c.col(x1 - 1, y0 + 2, yb - 2, PG.dd);
      for (let x = x0 + 6; x < x1 - 4; x += 7) c.set(x, yb - 2, PG.hi);
    };
    /** A volume lying flat, seen from its head: boards, page block, the round back of the spine at one end. */
    const head = (c, x0, x1, yb, h, p, left) => {
      const y0 = yb - h + 1,
        a = left ? x0 + 3 : x0 + 1,
        b = left ? x1 - 1 : x1 - 3;
      c.row(y0, x0, x1, p.l);
      c.row(y0 + 1, x0, x1, p.m);
      c.row(yb - 1, x0, x1, p.d);
      c.row(yb, x0, x1, p.dd);
      c.rect(a, y0 + 2, b, yb - 2, PG.l);
      for (let y = y0 + 3; y <= yb - 2; y += 2) c.row(y, a + 1, b - 1, PG.m);
      c.row(y0 + 2, a, b, PG.d);
      const s = left ? x0 : x1 - 2;
      c.rect(s, y0, s + 2, yb, p.m);
      c.col(left ? s : s + 2, y0 + 1, yb - 1, p.d);
      c.col(left ? s + 1 : s + 1, y0 + 1, y0 + 3, p.l);
      c.col(left ? x0 + 3 : x1 - 3, y0 + 2, yb - 2, GD.m); // the headband
      c.set(left ? x0 + 3 : x1 - 3, y0 + 3, OX.l);
    };
    /** Its front board seen flat: leather, a gold rule round it, a lozenge in the middle. */
    const cover = (t, p) => {
      const w = t.w,
        h = t.h;
      t.rect(0, 0, w - 1, h - 1, p.m);
      t.row(0, 0, w - 1, p.l);
      t.col(0, 0, h - 1, p.l);
      t.row(h - 1, 0, w - 1, p.dd);
      t.col(w - 1, 0, h - 1, p.dd);
      t.rect(0, 0, 3, h - 1, p.d); // the spine's leather wraps round
      t.col(4, 1, h - 2, p.dd);
      t.frame(7, 2, w - 3, h - 3, GD.m);
      const mx = Math.round((w + 4) / 2),
        my = Math.round(h / 2 - 0.5);
      t.poly([[mx, my - 3], [mx + 4, my], [mx, my + 3], [mx - 4, my]], GD.l);
      t.set(mx, my, LB);
      t.set(mx - 1, my - 1, GD.hi);
    };
    /** An open volume lying on its back, seen from the front: covers under, two humps of pages, a page turning. */
    const open = (c, x0, x1, yb, p) => {
      const m = Math.round((x0 + x1) / 2);
      c.rect(x0, yb - 1, x1, yb, p.d);
      c.row(yb, x0, x1, p.dd);
      c.poly([[x0 + 1, yb - 2], [x0 + 1, yb - 4], [x0 + 4, yb - 6], [m - 4, yb - 7], [m - 1, yb - 5], [m - 1, yb - 2]], PG.l);
      c.poly([[m + 1, yb - 2], [m + 1, yb - 5], [m + 4, yb - 7], [x1 - 4, yb - 6], [x1 - 1, yb - 4], [x1 - 1, yb - 2]], PG.m);
      for (let y = yb - 3; y >= yb - 4; y--) {
        c.row(y, x0 + 2, m - 2, PG.m);
        c.row(y, m + 2, x1 - 2, PG.d);
      }
      c.row(yb - 2, x0 + 1, x1 - 1, PG.d);
      c.line(x0 + 4, yb - 6, m - 4, yb - 7, PG.hi);
      c.col(m, yb - 6, yb - 2, PG.dd);
      // a page caught half-way over
      c.line(m, yb - 7, m + 2, yb - 11, PG.hi);
      c.line(m + 2, yb - 11, m + 7, yb - 12, PG.hi);
      c.line(m + 7, yb - 12, m + 10, yb - 9, PG.l);
      c.line(m + 1, yb - 7, m + 3, yb - 10, PG.l);
      c.line(m + 4, yb - 10, m + 8, yb - 10, PG.m);
    };
    const STACK = [
      // bottom to top: x0, x1, thickness, spine or pages to us, colour, volume
      [3, 50, 10, 's', GR, 0],
      [6, 46, 8, 's', OX, 1],
      [4, 45, 8, 'e', OX],
      [7, 48, 8, 's', OX, 3],
      [5, 44, 8, 's', OX, 4],
      [8, 47, 8, 'e', OX],
      [5, 46, 8, 's', OX, 6],
      [9, 44, 7, 's', NV, 7],
      [7, 43, 8, 's', OX, 8],
    ];
    const front = (c, yb, books) => {
      for (const [x0, x1, h, k, p, n] of books) {
        if (k === 's') spine(c, x0, x1, yb, h, p, p === GR ? null : n);
        else edge(c, x0, x1, yb, h, p);
        if (p === GR) {
          // the atlas: a long gilt panel instead of a label
          c.rect(x0 + 12, yb - h + 3, x1 - 13, yb - 3, GD.d);
          c.row(yb - h + 3, x0 + 12, x1 - 13, GD.l);
          for (let x = x0 + 14; x < x1 - 14; x += 2) c.set(x, yb - h + 5, GD.hi);
        }
        yb -= h;
      }
      return yb;
    };
    const side = (c, yb, books) => {
      for (const [x0, , h, k, p] of books) {
        const s = (x0 % 3) - 1;
        if (p === GR) head(c, 2, 36, yb, h, p, true);
        else head(c, 5 + s, p === NV ? 31 + s : 33 + s, yb, h, p, k === 's');
        yb -= h;
      }
    };
    add('encyclopaedias-stack', {
      res: 3,
      w: 54,
      h: 81,
      sw: 39,
      sh: 81,
      u: [120, 42],
      su: [78, 36],
      need: 'side used sideUsed',
      f(c, used) {
        if (!used) return front(c, 78, STACK);
        // knocked over: three left standing, one slid off, one sprawled over it, one fallen open
        front(c, 39, STACK.slice(0, 3));
        spine(c, 50, 89, 39, 8, OX, 4);
        tilted(c, 44, 8, (t) => spine(t, 1, 42, 7, 8, OX, 6), 14, 74, 25);
        open(c, 90, 117, 39, OX);
      },
      s(c, used) {
        if (!used) return side(c, 78, STACK);
        side(c, 33, STACK.slice(0, 3));
        head(c, 38, 68, 33, 8, OX, true);
        tilted(c, 34, 26, (t) => cover(t, OX), -24, 60, 17);
      },
    });
  }

  /* ---------- three brass elephants, big to small ---------- */
  {
    const BR = P(hex('#a6842f'), { hi: hex('#f3dc92'), l: hex('#d1ad55'), d: hex('#735a1e'), dd: hex('#4b3a14') }),
      IV = hex('#e9dfc4'),
      EYE = hex('#2a2016');
    /** One elephant walking left, its trunk raised for luck. x is the tip of its trunk, yb its feet; k its size. */
    const ele = (c, x, yb, k) => {
      const X = (v) => Math.round(x + v * k),
        Y = (v) => Math.round(yb - v * k),
        B = (x0, y0, x1, y1, col) => L(c, `${X(x0)},${Y(y1)}:${X(x1)},${Y(y0)}`, col),
        w = Math.max(2, Math.round(3 * k));
      B(15, 0, 19, 11, BR.d); // far legs
      B(29, 0, 33, 11, BR.d);
      stroke(c, `${X(37)},${Y(19)} ${X(40)},${Y(14)} ${X(40)},${Y(8)}`, Math.max(1, Math.round(1.4 * k)), BR.d); // tail
      c.set(X(40), Y(7), BR.dd);
      ball(c, X(11), Y(25), X(39), Y(7), BR); // body
      on(c, `${X(18)},${Y(23)}-${X(30)},${Y(23)}`, BR.hi);
      // a saddle cloth, chased into the brass
      for (let i = 0; i <= 10; i++) c.set(X(19 + i), Y(10 + ((i % 2) * 0.8 + 0.2)), BR.dd);
      L(c, `${X(19)},${Y(21)}-${X(19)},${Y(10)} ${X(30)},${Y(21)}-${X(30)},${Y(10)}`, BR.d);
      B(10, 0, 15, 12, BR.m); // near legs
      B(30, 0, 35, 12, BR.m);
      L(c, `${X(10)},${Y(12)}-${X(10)},${Y(1)} ${X(30)},${Y(12)}-${X(30)},${Y(1)}`, BR.l);
      L(c, `${X(10)},${Y(0)}-${X(15)},${Y(0)} ${X(30)},${Y(0)}-${X(35)},${Y(0)}`, BR.d);
      for (const t of [11, 13, 31, 33]) c.set(X(t), Y(1), BR.hi); // toenails
      ball(c, X(6), Y(27), X(21), Y(9), BR, -0.15); // the head
      // the ear: a big flap behind the eye
      ball(c, X(13), Y(24), X(22), Y(8), BR, 0.15);
      L(c, `${X(22)},${Y(22)}-${X(22)},${Y(11)} ${X(21)},${Y(9)}-${X(16)},${Y(8)}`, BR.dd);
      L(c, `${X(14)},${Y(22)}-${X(14)},${Y(12)}`, BR.l);
      c.set(X(10), Y(19), EYE);
      on(c, `${X(9)},${Y(21)}-${X(11)},${Y(21)}`, BR.d);
      // the trunk, curling up in front of the brow
      stroke(c, `${X(8)},${Y(13)} ${X(4)},${Y(12)} ${X(1)},${Y(15)} ${X(0)},${Y(20)} ${X(1)},${Y(24)}`, w, BR.m);
      stroke(c, `${X(1)},${Y(24)} ${X(3)},${Y(26)}`, Math.max(1, w - 1), BR.m);
      L(c, `${X(1)},${Y(16)}-${X(0)},${Y(21)}`, BR.l);
      L(c, `${X(5)},${Y(12)}-${X(8)},${Y(12)}`, BR.d);
      stroke(c, `${X(8)},${Y(11)} ${X(5)},${Y(8)} ${X(3)},${Y(8)}`, Math.max(1, Math.round(1.5 * k)), IV); // the tusk
    };
    const SIZES = [
      [3, 1],
      [48, 0.74],
      [79, 0.52],
    ];
    /** The big one seen head on: ears spread, trunk raised up its brow, tusks, the two front legs. */
    const faceOn = (c, x, yb, k) => {
      const X = (v) => Math.round(x + v * k),
        Y = (v) => Math.round(yb - v * k);
      ball(c, X(0), Y(24), X(11), Y(7), BR, 0.1); // ears
      ball(c, X(21), Y(24), X(32), Y(7), BR, 0.3);
      L(c, `${X(0)},${Y(14)}-${X(3)},${Y(8)} ${X(32)},${Y(14)}-${X(29)},${Y(8)}`, BR.dd);
      L(c, `${X(9)},${Y(12)}:${X(14)},${Y(0)} ${X(18)},${Y(12)}:${X(23)},${Y(0)}`, BR.m); // legs
      L(c, `${X(9)},${Y(12)}-${X(9)},${Y(1)} ${X(18)},${Y(12)}-${X(18)},${Y(1)}`, BR.l);
      L(c, `${X(9)},${Y(0)}-${X(14)},${Y(0)} ${X(18)},${Y(0)}-${X(23)},${Y(0)}`, BR.d);
      for (const t of [10, 12, 19, 21]) c.set(X(t), Y(1), BR.hi);
      ball(c, X(7), Y(27), X(25), Y(9), BR, -0.1); // the head
      on(c, `${X(11)},${Y(25)}-${X(15)},${Y(25)}`, BR.hi);
      c.set(X(11), Y(18), EYE);
      c.set(X(21), Y(18), EYE);
      L(c, `${X(14)},${Y(16)}:${X(18)},${Y(5)}`, BR.m); // the trunk hangs, then curls up at the tip
      L(c, `${X(14)},${Y(16)}-${X(14)},${Y(5)}`, BR.l);
      L(c, `${X(18)},${Y(16)}-${X(18)},${Y(5)}`, BR.d);
      for (let v = 14; v >= 6; v -= 2) on(c, `${X(15)},${Y(v)}-${X(17)},${Y(v)}`, BR.d);
      L(c, `${X(15)},${Y(4)}:${X(19)},${Y(3)}`, BR.m);
      stroke(c, `${X(13)},${Y(11)} ${X(12)},${Y(7)}`, Math.max(1, Math.round(1.4 * k)), IV); // tusks
      stroke(c, `${X(19)},${Y(11)} ${X(20)},${Y(7)}`, Math.max(1, Math.round(1.4 * k)), IV);
    };
    add('brass-elephants-graduated', {
      res: 4,
      w: 108,
      h: 32,
      sw: 36,
      u: [108, 32],
      su: [52, 32],
      need: 'side used sideUsed',
      f(c, used) {
        SIZES.forEach(([x, k], i) => {
          if (used && i === 2) vflip(c, 26, 18, (t) => ele(t, 2, 15, k), 77, 13); // knocked over, feet in the air
          else ele(c, x, 29, k);
        });
      },
      s(c, used) {
        faceOn(c, 2, 29, 1);
        if (used) vflip(c, 20, 18, (t) => faceOn(t, 1, 16, 0.52), 34, 13);
      },
    });
  }

  /* ---------- a brindle mastiff on guard ---------- */
  {
    const F = P(hex('#7d5c3c'), { hi: hex('#b38f66'), l: hex('#98744e'), d: hex('#5a4029'), dd: hex('#3e2c1d') }),
      ST = hex('#3f2b1d'),
      MK = P(hex('#2c2427'), { hi: hex('#5a4f52'), l: hex('#3e3539') }),
      EYE = hex('#c08a2a'),
      COL = hex('#3a2a20'),
      STUD = hex('#b9bac2'),
      MOUTH = hex('#7e2e2e'),
      TONGUE = hex('#b45a58'),
      TOOTH = hex('#e6dfcc');
    /** Brindle: dark streaks over the coat, only where coat is drawn. */
    const brindle = (c, x0, x1, y0, y1, seed) => {
      for (let x = x0, i = seed; x <= x1; x += 3 + (i % 3 === 0 ? 1 : 0), i++) {
        const lean = (i % 4) - 1.5;
        for (let y = y0 + (i % 3); y <= y1 - (i % 2) * 3; y++) {
          const xx = Math.round(x + ((y - y0) / (y1 - y0)) * lean);
          const p = c.get(xx, y);
          if (p && (p === F.m || p === F.l || p === F.d)) c.set(xx, y, (y + i) % 7 === 0 ? F.d : ST);
        }
      }
    };
    /** Standing guard, side on, facing left. */
    const stand = (c) => {
      L(c, '21,36:26,49 19,48:27,51', F.d); // far legs
      L(c, '46,36:51,48 45,48:52,51', F.d);
      stroke(c, '58,19 61,26 62,33 61,40', 3, F.m); // tail
      L(c, '61,26-62,33', F.d);
      ball(c, 13, 15, 59, 41, F); // the body
      ball(c, 11, 21, 31, 44, F, -0.1); // the deep chest
      ball(c, 41, 18, 60, 42, F, 0.05); // the near thigh
      c.poly([[49, 38], [57, 37], [56, 46], [55, 49], [49, 49], [50, 44]], F.m);
      L(c, '45,47:56,51', F.m);
      L(c, '12,34:19,49 10,47:20,51', F.m); // near foreleg
      L(c, '12,34-12,48 10,47-10,50', F.l);
      L(c, '19,36-19,49 55,40-55,48', F.d);
      brindle(c, 14, 60, 16, 50, 1);
      on(c, '20,16-48,16 24,15-44,15', F.l); // light along the back
      L(c, '13,51 16,51 46,51 49,51 52,51', F.dd); // toes
      L(c, '11,50 14,50 17,50 47,50 50,50 53,50', MK.l);
      c.poly([[11, 10], [27, 7], [31, 25], [18, 36], [9, 28]], F.m); // the neck
      on(c, '13,10-26,8', F.l);
      ball(c, 9, 3, 31, 26, F, -0.05); // the skull
      brindle(c, 16, 30, 5, 24, 2);
      c.poly([[12, 26], [24, 24], [25, 34], [15, 36]], F.d); // dewlap
      c.poly([[2, 11], [15, 9], [17, 24], [13, 29], [4, 29], [2, 25]], MK.m); // the black mask and muzzle
      L(c, '11,8:19,14', MK.m);
      L(c, '3,12-14,10 3,13-6,13', MK.l);
      L(c, '2,11:5,15', K); // nose
      c.set(3, 12, MK.hi);
      L(c, '3,25-13,26', K); // the mouth's line under the hanging lips
      L(c, '4,27:12,29', MK.d);
      L(c, '14,11:16,12', EYE);
      c.set(15, 12, K);
      L(c, '12,9-18,8 13,7-19,6', F.d); // a frowning brow
      c.poly([[21, 5], [29, 7], [31, 15], [28, 18], [24, 12]], MK.m); // the ear, folded over
      L(c, '22,6-29,8', MK.l);
      c.poly([[18, 9], [24, 8], [27, 31], [21, 33]], COL); // a heavy collar with studs
      L(c, '18,9-21,33', lite(COL));
      for (const [x, y] of [[20, 12], [21, 17], [22, 22], [23, 27], [24, 31]]) c.set(x, y, STUD);
    };
    /** Face on: the great head with its black mask, the chest, the two forelegs. */
    const faceOn = (c, dy, snarl) => {
      const Y = (v) => v + dy;
      L(c, `11,${Y(36)}:19,${Y(49)} 28,${Y(36)}:36,${Y(49)}`, F.m); // forelegs
      L(c, `10,${Y(47)}:20,${Y(51)} 27,${Y(47)}:37,${Y(51)}`, F.m);
      L(c, `11,${Y(36)}-11,${Y(49)} 28,${Y(36)}-28,${Y(49)}`, F.l);
      L(c, `12,${Y(51)} 15,${Y(51)} 18,${Y(51)} 29,${Y(51)} 32,${Y(51)} 35,${Y(51)}`, F.dd);
      ball(c, 8, Y(22), 39, Y(44), F); // the chest
      brindle(c, 9, 38, Y(24), Y(50), 3);
      L(c, `20,${Y(32)}:27,${Y(42)}`, F.l);
      ball(c, 9, Y(3), 38, Y(31), F, -0.05); // the head
      brindle(c, 12, 36, Y(4), Y(16), 5);
      L(c, `5,${Y(8)}:11,${Y(19)} 36,${Y(8)}:42,${Y(19)}`, MK.m); // the ears
      L(c, `5,${Y(8)}-11,${Y(8)} 36,${Y(8)}-42,${Y(8)}`, MK.l);
      L(c, `14,${Y(17)}~33,${Y(32)}`, MK.m); // mask and muzzle
      L(c, `13,${Y(11)}:18,${Y(16)} 29,${Y(11)}:34,${Y(16)}`, MK.m);
      L(c, `19,${Y(16)}:28,${Y(20)} 20,${Y(21)}:27,${Y(21)}`, K); // the nose
      L(c, `20,${Y(17)}-22,${Y(17)}`, MK.hi);
      if (snarl) {
        L(c, `16,${Y(24)}:31,${Y(31)}`, MOUTH);
        L(c, `17,${Y(24)}:18,${Y(26)} 29,${Y(24)}:30,${Y(26)} 17,${Y(30)}:18,${Y(31)} 29,${Y(30)}:30,${Y(31)}`, TOOTH); // fangs
        L(c, `20,${Y(24)}-27,${Y(24)} 20,${Y(31)}-27,${Y(31)}`, TOOTH);
        L(c, `21,${Y(28)}:26,${Y(30)}`, TONGUE);
        L(c, `17,${Y(21)}-21,${Y(22)} 30,${Y(21)}-26,${Y(22)}`, MK.l); // the muzzle wrinkled back
        L(c, `14,${Y(11)}-18,${Y(13)} 33,${Y(11)}-29,${Y(13)}`, F.dd); // brows drawn down
        L(c, `15,${Y(14)}:17,${Y(14)} 30,${Y(14)}:32,${Y(14)}`, EYE);
        c.set(16, Y(14), K);
        c.set(31, Y(14), K);
      } else {
        L(c, `23,${Y(21)}-23,${Y(25)} 18,${Y(26)}-23,${Y(25)} 29,${Y(26)}-24,${Y(25)}`, K);
        L(c, `14,${Y(27)}:18,${Y(32)} 29,${Y(27)}:33,${Y(32)}`, MK.d); // hanging lips
        L(c, `15,${Y(13)}:17,${Y(14)} 30,${Y(13)}:32,${Y(14)}`, EYE);
        c.set(16, Y(14), K);
        c.set(31, Y(14), K);
        L(c, `14,${Y(11)}-18,${Y(11)} 29,${Y(11)}-33,${Y(11)}`, F.d);
      }
      L(c, `12,${Y(31)}:35,${Y(34)}`, COL); // the collar under the jowls
      L(c, `12,${Y(31)}-35,${Y(31)}`, lite(COL));
      for (let x = 14; x <= 34; x += 4) c.set(x, Y(33), STUD);
    };
    /** Lunging: low in front, hackles up, jaws wide. */
    const lunge = (c) => {
      L(c, '58,26:63,36 64,36:70,42 68,42:75,45', F.d); // far hind leg, driving
      stroke(c, '24,30 20,38 15,44', 5, F.d); // far foreleg reaching
      L(c, '12,43:19,45', F.d);
      stroke(c, '66,17 72,11 76,7', 3, F.m); // tail up and stiff
      c.poly([[18, 20], [40, 11], [62, 12], [68, 20], [66, 30], [44, 34], [24, 36]], F.m); // the body, stretched
      on(c, '22,19-40,11 40,12-62,12', F.l);
      ball(c, 52, 12, 70, 34, F, 0.05); // haunch
      stroke(c, '64,30 70,38 77,44', 5, F.m); // near hind leg, pushing off
      L(c, '74,43:79,45', F.m);
      brindle(c, 20, 70, 12, 42, 4);
      for (let x = 30; x <= 60; x += 3) L(c, `${x},12-${x + 1},${8 + (x % 2)}`, F.m); // hackles raised along the back
      on(c, '30,11-60,11', F.d);
      stroke(c, '28,30 24,37 18,43', 5, F.m); // near foreleg, flung forward
      L(c, '12,43:22,45', F.m);
      L(c, '13,45 16,45 19,45', F.dd);
      c.poly([[12, 16], [28, 12], [34, 28], [20, 34], [10, 28]], F.m); // the neck, low and thrust out
      ball(c, 14, 8, 34, 28, F, -0.05); // the skull
      brindle(c, 18, 32, 9, 26, 6);
      // the jaws wide open
      c.poly([[2, 12], [16, 10], [18, 18], [4, 20]], MK.m); // upper jaw and muzzle, wrinkled
      L(c, '3,14-15,13 4,16-14,15', MK.l);
      L(c, '1,11:4,14', K);
      c.poly([[5, 23], [18, 22], [16, 30], [7, 29]], MK.m); // lower jaw dropped
      c.poly([[4, 20], [17, 18], [17, 23], [6, 23]], MOUTH);
      L(c, '6,21:14,22', TONGUE);
      L(c, '4,19-17,18 5,20 8,20 12,19 15,19 6,23 10,23 14,22', TOOTH);
      L(c, '5,20:5,21 15,19:15,21 7,22:7,23 14,22', TOOTH); // fangs
      L(c, '16,12:19,13', EYE);
      c.set(17, 13, K);
      L(c, '15,10-20,12', F.dd);
      c.poly([[24, 8], [31, 9], [32, 16], [28, 18]], MK.m); // ear pinned back
      c.poly([[20, 12], [26, 10], [30, 30], [24, 32]], COL);
      for (const [x, y] of [[23, 14], [25, 19], [26, 24], [27, 29]]) c.set(x, y, STUD);
    };
    add('mastiff-brindle-guard', {
      res: 3,
      w: 66,
      h: 54,
      sw: 48,
      sh: 54,
      u: [81, 48],
      su: [48, 48],
      need: 'side used sideUsed',
      f: (c, used) => (used ? lunge(c) : stand(c)),
      s: (c, used) => faceOn(c, used ? -6 : 0, used),
    });
  }

  /* ---------- a manhole cover, and the open shaft ---------- */
  {
    const IR = P(hex('#555863'), { hi: hex('#9a9eaa'), l: hex('#737783') }),
      RIM = P(hex('#3d3f47')),
      ROAD = hex('#4a4848'),
      RUST = hex('#7a4a2c'),
      DEEP = hex('#0f0e14'),
      BRICK = P(hex('#4a3530'));
    /** The lid, a cast-iron disc seen low across the road: a raised rim, rings of studs, two lifting slots. */
    const lid = (c, x0, x1, y0, y1) => {
      c.oval(x0, y0 + 1, x1, y1, IR.dd); // its edge, the thickness of the iron
      c.oval(x0, y0, x1, y1 - 2, IR.m);
      c.oval(x0 + 2, y0 + 1, x1 - 2, y1 - 3, IR.l);
      c.oval(x0 + 4, y0 + 2, x1 - 4, y1 - 4, IR.m);
      const mx = (x0 + x1) / 2,
        my = (y0 + y1 - 2) / 2,
        rx = (x1 - x0) / 2 - 7,
        ry = (y1 - y0 - 2) / 2 - 3;
      for (let j = -2; j <= 2; j++)
        for (let i = -6; i <= 6; i++) {
          const x = mx + (i * rx) / 6.5,
            y = my + (j * ry) / 2.6;
          if ((i / 6.5) ** 2 + (j / 2.6) ** 2 > 1) continue;
          if ((i + j) % 2) continue;
          c.set(x, y, IR.hi);
          c.set(x + 1, y, IR.d);
        }
      c.rect(Math.round(mx - rx * 0.62) - 1, Math.round(my), Math.round(mx - rx * 0.62) + 1, Math.round(my), K); // lifting slots
      c.rect(Math.round(mx + rx * 0.62) - 1, Math.round(my), Math.round(mx + rx * 0.62) + 1, Math.round(my), K);
      c.speckle(x0, y0, x1, y1, RUST, 14, 3);
    };
    const frame = (c, x0, x1, y0, y1) => {
      c.oval(x0, y0, x1, y1, RIM.m);
      c.oval(x0, y0, x1, y1 - 1, RIM.l);
      c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, RIM.m);
      c.speckle(x0, y0, x1, y1, ROAD, 9, 5);
    };
    /** The rungs that go down the shaft, the top two standing up out of it as hand-holds. */
    const ladder = (c, xa, xb, top, bot) => {
      for (const x of [xa, xb]) {
        c.rect(x, top + 2, x + 1, bot, IR.d);
        c.col(x, top + 2, bot, IR.m);
      }
      c.line(xa, top + 2, xa + 2, top, IR.m); // the rails bend over at the top
      c.row(top, xa + 2, xb - 1, IR.m);
      c.line(xb - 1, top, xb + 1, top + 2, IR.d);
      c.row(top + 1, xa + 2, xb - 1, IR.dd);
      for (let y = top + 6; y < bot; y += 5) {
        c.row(y, xa + 2, xb - 1, IR.l);
        c.row(y + 1, xa + 2, xb - 1, IR.dd);
        c.set(xa + 4, y, RUST);
      }
      c.speckle(xa, top, xb + 1, bot, RUST, 6, 8);
    };
    const shut = (c) => {
      frame(c, 2, 69, 6, 21);
      lid(c, 7, 64, 7, 20);
    };
    const opened = (c) => {
      frame(c, 2, 69, 24, 39);
      c.oval(7, 25, 64, 37, DEEP); // the open shaft
      c.oval(9, 25, 62, 30, BRICK.d); // its far wall in the light
      for (let y = 26; y <= 29; y += 2) for (let x = 10 + (y % 4); x < 62; x += 6) c.set(x, y, BRICK.dd);
      c.oval(12, 28, 59, 37, DEEP);
      ladder(c, 16, 30, 4, 36);
      c.rect(14, 34, 33, 37, DEEP); // the rungs go down into the dark
      for (let x = 16; x <= 31; x += 3) c.set(x, 33, IR.dd);
      lid(c, 38, 90, 26, 39); // slid aside onto the road
    };
    add('manhole-cover-ladder', {
      res: 3,
      w: 72,
      h: 24,
      u: [93, 42],
      su: [93, 42],
      need: 'side used sideUsed',
      f: (c, used) => (used ? opened(c) : shut(c)),
      s: (c, used) => (used ? put(c, 93, 42, opened, 0, 0, true) : shut(c)),
    });
  }

  return K0.done();
};
