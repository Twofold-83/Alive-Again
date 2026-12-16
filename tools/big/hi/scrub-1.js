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
  /** After the outline: thin the outline inside a box to one pixel, so the holes of a ladder or a frame stay open. */
  const holes = (c, x0, y0, x1, y1) => {
    const kill = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (
          c.get(x, y) === K &&
          ![
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx, dy]) => {
            const p = c.get(x + dx, y + dy);
            return p && p !== K;
          })
        )
          kill.push([x, y]);
    for (const [x, y] of kill) c.clear(x, y);
  };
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
    /** A volume fallen open on its face: a little tent of two boards from the spine, the pages under them. */
    const tent = (c, x0, x1, yb, p) => {
      const m = Math.round((x0 + x1) / 2),
        top = yb - 11;
      c.poly([[x0 + 4, yb], [m, top + 3], [x1 - 4, yb]], PG.l); // the page edges, fanned under the boards
      for (let y = top + 5; y < yb; y += 2) on(c, `${x0 + 5},${y}-${x1 - 5},${y}`, PG.m);
      on(c, `${m},${top + 3}-${m},${yb}`, PG.dd);
      c.poly([[x0, yb], [m - 1, top], [m + 1, top], [x0 + 4, yb]], p.m); // the boards
      c.poly([[m - 1, top], [m + 1, top], [x1, yb], [x1 - 4, yb]], p.d);
      c.line(x0, yb, m - 1, top, p.l);
      c.line(x0 + 2, yb, m, top + 1, GD.m); // gilt rule along each board
      c.line(x1 - 2, yb, m + 1, top + 2, GD.d);
      c.rect(m - 2, top - 1, m + 2, top, p.m); // the spine on top
      c.row(top - 1, m - 2, m + 2, p.l);
      c.set(m - 1, top, GD.l);
      c.set(m + 1, top, GD.l);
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
        tent(c, 91, 117, 39, OX);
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
      L(c, `${X(10)},${Y(19)}:${X(11)},${Y(18)} ${X(21)},${Y(19)}:${X(22)},${Y(18)}`, EYE);
      c.set(X(10), Y(19), BR.hi);
      c.set(X(21), Y(19), BR.hi);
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
      ST = hex('#46301f'),
      MK = P(hex('#2c2427'), { hi: hex('#6a5e60'), l: hex('#433a3d') }),
      EYE = hex('#c08a2a'),
      COL = hex('#3a2a20'),
      STUD = hex('#b9bac2'),
      MOUTH = hex('#7e2e2e'),
      TONGUE = hex('#b45a58'),
      TOOTH = hex('#e6dfcc');
    /** Brindle: broken dark streaks over the coat, only where coat is drawn. */
    const brindle = (c, x0, x1, y0, y1, seed) => {
      let i = seed;
      for (let x = x0; x <= x1; x += 4 + (i % 3), i++) {
        const lean = ((i * 7) % 5) - 2;
        for (let y = y0 + (i % 4); y <= y1; ) {
          const len = 3 + ((i + y) % 4);
          for (let k = 0; k < len && y + k <= y1; k++) {
            const yy = y + k,
              xx = Math.round(x + ((yy - y0) / (y1 - y0 || 1)) * lean),
              p = c.get(xx, yy);
            if (p === F.m || p === F.d) c.set(xx, yy, ST);
            else if (p === F.l) c.set(xx, yy, F.m);
          }
          y += len + 2 + ((i + y) % 3);
        }
      }
    };
    /** The head side on, facing left, on a 34 x 36 canvas: broad skull, a short blunt black muzzle, a folded ear. */
    const head = (t, jaws) => {
      t.poly([[10, 24], [22, 22], [24, 33], [14, 34]], F.d); // the dewlap under the throat
      ball(t, 9, 1, 30, 24, F, -0.05); // the skull
      brindle(t, 14, 30, 3, 22, 2);
      on(t, '12,3-22,1', F.l);
      if (jaws) {
        t.poly([[1, 8], [12, 6], [14, 9], [15, 15], [2, 16]], MK.m); // upper jaw, the lip curled back
        L(t, '2,9-11,7 3,11-12,10 4,13-13,13', MK.l);
        L(t, '0,7:3,11', K);
        t.set(1, 7, MK.hi);
        t.poly([[2, 16], [15, 15], [16, 21], [5, 22]], MOUTH);
        L(t, '7,19:13,20', TONGUE);
        L(t, '3,16 5,16 7,16 9,16 11,16 13,16 4,17:4,18 13,17', TOOTH); // the top teeth and fangs
        t.poly([[5, 22], [16, 21], [15, 27], [7, 27]], MK.m); // the lower jaw, dropped
        L(t, '6,21 8,21 10,21 12,21 14,21 6,20 14,20', TOOTH);
        L(t, '15,9:17,9', EYE); // eyes narrowed
        t.set(16, 9, K);
        L(t, '13,7-19,9', F.dd);
        t.poly([[20, 4], [28, 5], [30, 10], [24, 9]], MK.m); // ear pinned back
      } else {
        t.poly([[1, 9], [11, 7], [13, 9], [14, 22], [11, 27], [3, 27], [1, 24]], MK.m); // muzzle and mask
        L(t, '2,9-11,7', MK.l);
        L(t, '12,8:14,11', MK.l);
        L(t, '0,8:3,12', K); // nose
        t.set(1, 8, MK.hi);
        L(t, '2,21-13,20', K); // the mouth under the hanging lips
        L(t, '3,23:11,26', MK.d);
        L(t, '14,9:15,10', EYE);
        t.set(15, 10, K);
        L(t, '13,7-18,6 15,4-19,4', F.dd); // a frowning brow
        t.poly([[20, 3], [27, 5], [29, 13], [26, 16], [22, 10]], MK.m); // the ear, folded over
        L(t, '21,4-27,6', MK.l);
      }
    };
    const collar = (c, pts, studs) => {
      c.poly(pts, COL);
      c.line(pts[0][0], pts[0][1], pts[3][0], pts[3][1], lite(COL));
      for (const [x, y] of studs) c.set(x, y, STUD);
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
      c.poly([[11, 10], [27, 7], [33, 25], [18, 37], [9, 28]], F.m); // the neck
      put(c, 34, 36, (t) => head(t, false), 2, 3);
      collar(c, [[28, 19], [33, 20], [26, 37], [20, 36]], [[30, 22], [28, 27], [26, 32]]);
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
      L(c, `20,${Y(33)}:27,${Y(42)}`, F.l);
      ball(c, 9, Y(3), 38, Y(31), F, -0.05); // the head
      brindle(c, 12, 36, Y(4), Y(16), 5);
      c.poly([[6, Y(9)], [12, Y(7)], [13, Y(12)], [10, Y(21)], [6, Y(18)]], MK.m); // the ears hang
      c.poly([[35, Y(7)], [41, Y(9)], [41, Y(18)], [37, Y(21)], [34, Y(12)]], MK.m);
      L(c, `7,${Y(9)}-12,${Y(8)} 36,${Y(8)}-40,${Y(9)}`, MK.l);
      L(c, `15,${Y(18)}~32,${Y(32)}`, MK.m); // mask and muzzle
      L(c, `14,${Y(12)}:18,${Y(16)} 29,${Y(12)}:33,${Y(16)}`, MK.l);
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
        L(c, `15,${Y(27)}:18,${Y(32)} 29,${Y(27)}:32,${Y(32)}`, MK.d); // hanging lips
        L(c, `15,${Y(13)}:17,${Y(14)} 30,${Y(13)}:32,${Y(14)}`, EYE);
        c.set(16, Y(14), K);
        c.set(31, Y(14), K);
        L(c, `14,${Y(11)}-18,${Y(11)} 29,${Y(11)}-33,${Y(11)}`, F.dd);
      }
      L(c, `12,${Y(32)}:35,${Y(35)}`, COL); // the collar under the jowls
      L(c, `12,${Y(32)}-35,${Y(32)}`, lite(COL));
      for (let x = 14; x <= 34; x += 4) c.set(x, Y(34), STUD);
    };
    /** Lunging: low in front, hackles up, jaws wide. */
    const lunge = (c) => {
      stroke(c, '58,28 64,36 70,41', 5, F.d); // far hind leg, driving
      L(c, '68,42:75,45', F.d);
      stroke(c, '27,31 22,37 17,41', 5, F.d); // far foreleg reaching
      L(c, '12,43:20,45', F.d);
      stroke(c, '64,17 70,11 74,7', 3, F.m); // tail up and stiff
      c.poly([[18, 22], [36, 13], [58, 12], [66, 18], [66, 30], [46, 35], [26, 38]], F.m); // the body, stretched low
      ball(c, 50, 11, 68, 33, F, 0.05); // haunch
      ball(c, 16, 18, 38, 40, F, -0.1); // chest
      on(c, '24,17-36,13 36,12-58,12', F.l);
      stroke(c, '62,30 68,37 74,41', 5, F.m); // near hind leg, pushing off
      L(c, '73,42:79,45', F.m);
      stroke(c, '31,32 26,38 21,41', 5, F.m); // near foreleg
      L(c, '15,43:25,45', F.m);
      brindle(c, 18, 70, 12, 44, 4);
      for (let x = 32; x <= 58; x += 3) on(c, `${x},12-${x + 1},13`, ST); // the hackles up, a dark ridge along the back
      for (let x = 33; x <= 57; x += 6) L(c, `${x},11`, F.m);
      L(c, '16,45 19,45 22,45 74,45 77,45', F.dd);
      c.poly([[14, 16], [30, 12], [36, 28], [22, 34], [12, 28]], F.m); // the neck, thrust out
      put(c, 34, 36, (t) => head(t, true), 2, 6);
      collar(c, [[27, 17], [32, 18], [27, 35], [22, 34]], [[29, 21], [27, 26], [26, 31]]);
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
    /** The lid, a cast-iron disc seen low across the road: a raised ring, rows of studs, two lifting slots. */
    const lid = (c, x0, x1, y0, y1) => {
      c.oval(x0, y0 + 1, x1, y1, IR.dd); // its edge, the thickness of the iron
      c.oval(x0, y0, x1, y1 - 2, IR.m);
      c.oval(x0 + 2, y0 + 1, x1 - 2, y1 - 3, IR.l); // the raised ring
      c.oval(x0 + 4, y0 + 2, x1 - 4, y1 - 4, IR.d);
      c.oval(x0 + 5, y0 + 2, x1 - 5, y1 - 4, IR.m);
      const mx = (x0 + x1) / 2,
        my = (y0 + y1 - 2) / 2,
        rx = (x1 - x0) / 2 - 7,
        ry = (y1 - y0 - 2) / 2 - 2;
      for (let y = Math.ceil(my - ry); y <= my + ry; y += 2) {
        const half = rx * Math.sqrt(Math.max(0, 1 - ((y - my) / (ry + 1)) ** 2));
        for (let x = Math.round(mx - half) + (y % 4 ? 2 : 0); x <= mx + half - 1; x += 4) {
          c.set(x, y, IR.hi); // a raised stud: lit on the left, shadowed on the right
          c.set(x + 1, y, IR.dd);
        }
      }
      for (const sx of [-1, 1]) {
        const x = Math.round(mx + sx * rx * 0.55),
          y = Math.round(my);
        c.rect(x - 2, y, x + 2, y, K); // lifting slots
        c.row(y + 1, x - 2, x + 2, IR.l);
      }
      c.row(y1 - 2, x0 + 8, x1 - 8, IR.hi); // the worn front of the ring catches the light
      c.speckle(x0, y0, x1, y1, RUST, 40, 3);
    };
    const frame = (c, x0, x1, y0, y1) => {
      c.oval(x0, y0, x1, y1, RIM.m);
      c.oval(x0, y0, x1, y1 - 1, RIM.l);
      c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, RIM.m);
      c.speckle(x0, y0, x1, y1, ROAD, 9, 5);
    };
    /** The rungs that go down the shaft, the top standing up out of it as a hand-hold. */
    const ladder = (c, xa, xb, top, bot, dark) => {
      for (const x of [xa, xb]) {
        c.rect(x, top + 2, x + 1, bot, IR.d);
        c.col(x, top + 2, bot, IR.m);
      }
      c.line(xa, top + 2, xa + 2, top, IR.m); // the rails bend over at the top
      c.row(top, xa + 2, xb - 1, IR.m);
      c.line(xb - 1, top, xb + 1, top + 2, IR.d);
      c.row(top + 1, xa + 2, xb - 1, IR.dd);
      for (let y = top + 9; y < bot; y += 8) {
        c.row(y, xa + 2, xb - 1, IR.l);
        c.row(y + 1, xa + 2, xb - 1, IR.dd);
      }
      c.speckle(xa, top, xb + 1, bot, RUST, 7, 8);
      for (let y = dark; y <= bot; y++) for (let x = xa; x <= xb + 1; x++) if (c.get(x, y)) c.set(x, y, y > dark + 3 ? DEEP : IR.dd);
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
      ladder(c, 13, 33, 3, 36, 31);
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
      after(c, view) {
        // open up the gaps between the rungs that the thick outline filled
        if (view === 'used') holes(c, 15, 5, 32, 22);
        if (view === 'sideUsed') holes(c, 60, 5, 77, 22);
      },
    });
  }

  /* ---------- a wooden cradle on rockers ---------- */
  {
    const WD = P(hex('#7a5236'), { hi: hex('#b4865c') }),
      BL = P(hex('#4a5f86'), { hi: hex('#8aa0c4') }),
      PIL = P(hex('#d8d0bc')),
      HOLE = hex('#1c1416');
    /** A bow of wood: x0..x1, its ends at yTop, sagging sag pixels in the middle, th thick. */
    const arc = (c, x0, x1, yTop, sag, th, col, hi) => {
      for (let x = x0; x <= x1; x++) {
        const t = ((x - x0) / (x1 - x0)) * 2 - 1,
          y = Math.round(yTop + sag * (1 - t * t));
        c.rect(x, y, x, y + th - 1, col);
        if (hi) c.set(x, y, hi);
      }
    };
    /** The quilt: blue, stitched in diamonds. */
    const quilt = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          if (c.get(x, y) === BL.m && ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0)) c.set(x, y, BL.d);
    };
    const side = (c, spill) => {
      arc(c, 5, 70, 44, 7, 3, WD.d); // the far rocker
      arc(c, 3, 68, 45, 7, 3, WD.m, WD.l); // the near one
      L(c, '11,41:13,48 58,41:60,48', WD.d); // posts down to the rocker
      L(c, '11,41-11,48 58,41-58,48', WD.m);
      // the bed of the cradle: the far side's dark inside, then the near side's spindles
      L(c, '26,27:58,40', WD.dd);
      L(c, '30,19~58,28 26,21:60,27', BL.m); // the quilt heaped up
      on(c, '30,19-50,19 27,21-31,20', BL.hi);
      quilt(c, 26, 19, 60, 27);
      L(c, '12,20~28,27', PIL.m); // the pillow under the hood
      L(c, '14,20-25,20', PIL.l);
      for (let x = 27; x <= 56; x += 5) {
        L(c, `${x},27:${x + 1},40`, WD.m);
        L(c, `${x},27-${x},40`, WD.l);
      }
      L(c, '8,24:62,26', WD.m); // top rail
      L(c, '8,24-62,24', WD.l);
      L(c, '8,41:62,43', WD.m); // bottom rail
      L(c, '8,43-62,43', WD.d);
      for (let x = 12; x < 62; x += 9) c.set(x, 42, WD.l);
      // the hood, a curved canopy of narrow boards over the head
      c.poly([[7, 43], [7, 15], [10, 9], [16, 6], [23, 7], [28, 11], [31, 18], [31, 27], [26, 27], [26, 43]], WD.m);
      for (let k = 0; k < 4; k++) L(c, `${11 + k * 5},${43}-${11 + k * 5},${10 + Math.abs(k - 1.5) * 2}`, WD.d);
      L(c, '8,15-10,10 11,9-16,7 17,7-22,7', WD.hi);
      L(c, '23,8-27,11 28,12-30,17 30,18-30,26', WD.l); // the rim of the hood
      L(c, '8,43-25,43', WD.d);
      // the foot board, with a turned knob on top
      L(c, '59,17:64,43', WD.m);
      L(c, '59,17-59,43', WD.l);
      L(c, '64,17-64,43', WD.d);
      L(c, '58,12~65,18', WD.m);
      L(c, '59,13-61,13', WD.hi);
      if (spill) {
        // the quilt slips over the side
        c.poly([[33, 22], [56, 22], [57, 33], [55, 47], [50, 44], [46, 49], [40, 45], [35, 47], [34, 36]], BL.m);
        on(c, '34,23-55,23 34,24-36,40', BL.l);
        quilt(c, 33, 22, 57, 49);
        L(c, '35,47-40,45 41,46-46,49 47,48-50,44 51,45-55,47', BL.d);
      }
    };
    const end = (c, spill) => {
      L(c, '8,42:11,54 30,42:33,54', WD.m); // the rockers, end on
      L(c, '7,52:12,54 29,52:34,54', WD.d);
      L(c, '8,42-8,51 30,42-30,51', WD.l);
      // the hood, its opening toward us
      c.poly([[6, 30], [6, 12], [10, 7], [16, 4], [25, 4], [31, 7], [35, 12], [35, 30]], WD.m);
      c.poly([[10, 30], [10, 13], [13, 9], [17, 8], [24, 8], [28, 9], [31, 13], [31, 30]], HOLE);
      L(c, '7,12-10,7 11,6-16,4 17,4-24,4', WD.hi);
      L(c, '12,21~29,27', PIL.m); // the pillow in the dark
      L(c, '14,21-26,21', PIL.l);
      L(c, '9,18~32,24', BL.m); // the quilt
      on(c, '11,18-28,18', BL.hi);
      quilt(c, 9, 18, 32, 24);
      // the foot board, arched, a heart cut through it
      c.poly([[5, 43], [5, 20], [12, 17], [20, 16], [29, 17], [36, 20], [36, 43]], WD.m);
      L(c, '6,20-12,18 13,17-28,17', WD.l);
      L(c, '7,22-7,41 7,41-34,41', WD.d);
      L(c, '17,25:19,27 22,25:24,27 17,28:24,29 18,30:23,30 19,31:22,31 20,32:21,32', HOLE);
      L(c, '5,43-36,43', WD.dd);
      L(c, '4,24:6,26 35,24:37,26', WD.l); // the top rails' ends
      if (spill) {
        c.poly([[14, 17], [30, 17], [31, 30], [27, 38], [23, 34], [19, 39], [15, 33]], BL.m);
        on(c, '15,18-29,18', BL.l);
        quilt(c, 14, 17, 31, 39);
      }
    };
    add('oldtime-cradle-wooden-rocker', {
      res: 3,
      w: 72,
      h: 57,
      sw: 42,
      sh: 57,
      u: [75, 57],
      su: [45, 57],
      need: 'side used sideUsed',
      f(c, used) {
        if (used) tilted(c, 72, 57, (t) => side(t, true), -7, 37, 27); // rocking, the quilt slipping off
        else side(c, false);
      },
      s(c, used) {
        if (used) tilted(c, 42, 57, (t) => end(t, true), 8, 22, 27);
        else end(c, false);
      },
    });
  }

  /* ---------- the smithy's great bellows ---------- */
  {
    const WD = P(hex('#6e4a2e'), { hi: hex('#a8784c') }),
      LE = P(hex('#3e2c26'), { hi: hex('#7a5a4a'), l: hex('#5a443a'), d: hex('#2a1e1a'), dd: hex('#1c1412') }),
      IRN = P(hex('#4a4c55'), { hi: hex('#8a8e9a'), l: hex('#686c78') }),
      BRASS = hex('#c8a24a'),
      SPARK = [hex('#f6d860'), hex('#e88a2a'), hex('#b8441c')];
    /** The leather between the boards: folded in pleats from the nozzle to the wide end. */
    const leather = (c, top, x0, x1, yb) => {
      // top(x): the underside of the top board at x
      for (let x = x0; x <= x1; x++) {
        const y0 = top(x),
          k = (x - x0) % 7;
        for (let y = y0; y <= yb; y++) c.set(x, y, k === 0 ? LE.dd : k === 1 ? LE.d : k < 4 ? LE.l : k === 6 ? LE.d : LE.m);
        c.set(x, Math.round((y0 + yb) / 2), k < 4 ? LE.m : LE.d); // the middle crease
      }
      for (let y = top(x1) - 1; y <= yb; y++) c.rect(x1 + 1, y, x1 + 3 - (y === top(x1) - 1 || y === yb ? 1 : 0), y, y < (top(x1) + yb) / 2 ? LE.m : LE.d);
    };
    const board = (c, x0, y0, x1, y1, th) => {
      for (let i = 0; i < th; i++) c.line(x0, y0 + i, x1, y1 + i, i === 0 ? WD.l : i === th - 1 ? WD.d : WD.m);
      for (let x = x0 + 3; x < x1; x += 5) c.set(x, Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)) + th, BRASS); // nails
    };
    const front = (c, pressed) => {
      L(c, '18,55:21,69 80,55:83,69', WD.m); // the trestle
      L(c, '16,67:23,69 78,67:85,69', WD.d);
      L(c, '18,55-18,68 80,55-80,68', WD.l);
      L(c, '14,51:88,55', WD.m);
      L(c, '14,51-88,51', WD.l);
      L(c, '62,10:65,50', WD.m); // the post of the lever
      L(c, '62,10-62,50', WD.l);
      const rise = pressed ? 10 : 22,
        top = (x) => Math.round(44 - ((x - 16) * rise) / 70) + 3;
      leather(c, top, 16, 86, 47);
      board(c, 16, 44, 86, 44 - rise, 3); // the top board
      board(c, 16, 47, 86, 47, 3); // the bottom board, on the trestle
      L(c, '3,44:16,48', IRN.m); // the nozzle
      L(c, '3,44-16,44', IRN.hi);
      L(c, '3,48-16,48', IRN.dd);
      L(c, '12,43:15,49', IRN.d); // its collar
      // the lever over it all, on a chain to the top board
      const ly = pressed ? [4, 18] : [18, 4],
        lever = (x) => Math.round(ly[0] + ((ly[1] - ly[0]) * (x - 6)) / 84);
      for (let x = 6; x <= 90; x++) c.rect(x, lever(x), x, lever(x) + 2, x === 6 ? WD.d : WD.m);
      c.line(6, lever(6), 90, lever(90), WD.l);
      L(c, `2,${lever(6) - 1}:6,${lever(6) + 3}`, hex('#cfc4a8')); // a horn handle
      L(c, '61,9:66,13', IRN.m);
      for (let y = lever(88) + 3; y < top(86) - 3; y += 2) c.set(88, y, IRN.l); // the chain
      for (let y = lever(88) + 4; y < top(86) - 3; y += 2) c.set(87, y, IRN.d);
    };
    const end = (c, pressed) => {
      L(c, '14,54-8,69 15,54-9,69 16,54-10,69 38,54-44,69 39,54-45,69 40,54-46,69', WD.m); // the trestle's legs
      L(c, '11,61:42,63', WD.d);
      L(c, '27,8:29,47', WD.d); // the lever's post behind
      L(c, '24,5:32,10', WD.m); // the lever, end on
      L(c, '24,5-32,5', WD.l);
      const t = pressed ? 36 : 24;
      for (let y = t + 3; y <= 47; y++) {
        const k = (y - t) % 4;
        c.row(y, 8 + (k === 1 ? 0 : 1), 46 - (k === 1 ? 0 : 1), k === 0 ? LE.dd : k === 1 ? LE.l : k === 2 ? LE.m : LE.d);
      }
      L(c, `7,${t}:47,${t + 2}`, WD.m); // top board
      L(c, `7,${t}-47,${t}`, WD.l);
      L(c, '7,48:47,51', WD.m); // bottom board
      L(c, '7,51-47,51', WD.d);
      for (let x = 9; x < 46; x += 5) c.set(x, t + 3, BRASS);
      for (let y = 11; y < t - 1; y += 2) c.set(28, y, IRN.l); // the chain
      L(c, '10,52:44,54', WD.d);
    };
    add('village-smithy-bellows', {
      res: 3,
      w: 96,
      h: 72,
      sw: 54,
      sh: 72,
      need: 'side used sideUsed',
      f: (c, used) => front(c, used),
      s: (c, used) => end(c, used),
      after(c, view, used) {
        if (!used || view !== 'used') return;
        // a blast from the nozzle: sparks fly
        const pts = [[1, 45, 0], [2, 43, 1], [0, 47, 1], [3, 41, 2], [1, 50, 2], [4, 46, 0], [2, 39, 1], [0, 42, 2]];
        for (const [x, y, k] of pts) c.set(x, y, SPARK[k]);
      },
    });
  }

  /* ---------- an ox at the plough ---------- */
  {
    const OX = P(hex('#8a5a3a'), { hi: hex('#c4946a'), l: hex('#a8744c'), d: hex('#64402a'), dd: hex('#442b1d') }),
      PALE = P(hex('#c8b090')),
      HORN = P(hex('#d8ccb0')),
      HOOF = hex('#2a2224'),
      WD = P(hex('#7a5a3a'), { hi: hex('#ae8a5e') }),
      IRN = P(hex('#5a5c66'), { hi: hex('#a0a4ae'), l: hex('#7c808c') }),
      SOIL = P(hex('#4a3626'), { hi: hex('#7a5e44'), l: hex('#5e4530') }),
      CHAIN = hex('#9a9ca6');
    /** Its head side on, long and heavy, the horns curving up and forward; dy lower when it lies down. */
    const head = (c, X, Y, dy) => {
      const y = (v) => Y(v - dy);
      c.poly([[X(12), y(66)], [X(24), y(62)], [X(27), y(48)], [X(14), y(36)], [X(6), y(34)], [X(0), y(38)], [X(0), y(46)], [X(6), y(56)]], OX.m);
      on(c, `${X(7)},${y(58)}-${X(13)},${y(65)} ${X(1)},${y(47)}-${X(6)},${y(56)} ${X(2)},${y(47)}-${X(7)},${y(56)}`, OX.l);
      on(c, `${X(18)},${y(44)}-${X(26)},${y(50)} ${X(16)},${y(40)}-${X(24)},${y(46)}`, OX.d);
      on(c, `${X(0)},${y(45)}:${X(7)},${y(34)}`, PALE.m); // the pale muzzle
      on(c, `${X(0)},${y(45)}-${X(5)},${y(45)}`, PALE.l);
      L(c, `${X(1)},${y(43)}:${X(2)},${y(41)}`, OX.dd); // nostril
      L(c, `${X(2)},${y(37)}-${X(9)},${y(36)}`, OX.dd); // mouth
      L(c, `${X(12)},${y(54)}:${X(14)},${y(52)}`, HOOF); // eye
      c.set(X(12), y(54), PALE.l);
      L(c, `${X(11)},${y(56)}-${X(15)},${y(56)}`, OX.d);
      L(c, `${X(19)},${y(61)}:${X(26)},${y(57)}`, OX.d); // the ear, out behind
      L(c, `${X(19)},${y(61)}-${X(25)},${y(61)}`, OX.l);
      stroke(c, `${X(13)},${y(65)} ${X(9)},${y(69)} ${X(9)},${y(74)} ${X(12)},${y(77)}`, 2, HORN.m); // horns
      stroke(c, `${X(17)},${y(65)} ${X(19)},${y(70)} ${X(23)},${y(73)}`, 2, HORN.d);
      L(c, `${X(12)},${y(77)}:${X(13)},${y(78)} ${X(23)},${y(73)}:${X(24)},${y(74)}`, OX.dd);
    };
    /** The ox standing, facing left; x0 the tip of its muzzle. */
    const ox = (c, x0, yb) => {
      const X = (v) => x0 + v,
        Y = (v) => yb - v;
      L(c, `${X(24)},${Y(28)}:${X(30)},${Y(4)} ${X(62)},${Y(28)}:${X(68)},${Y(4)}`, OX.d); // far legs
      L(c, `${X(23)},${Y(3)}:${X(31)},${Y(0)} ${X(61)},${Y(3)}:${X(69)},${Y(0)}`, HOOF);
      stroke(c, `${X(76)},${Y(52)} ${X(79)},${Y(40)} ${X(79)},${Y(24)}`, 2, OX.d); // the tail
      L(c, `${X(77)},${Y(24)}:${X(81)},${Y(18)}`, OX.dd);
      ball(c, X(18), Y(62), X(78), Y(22), OX); // the body
      ball(c, X(16), Y(66), X(40), Y(34), OX, -0.15); // the hump and shoulder
      on(c, `${X(26)},${Y(64)}-${X(70)},${Y(58)}`, OX.l);
      L(c, `${X(30)},${Y(26)}:${X(66)},${Y(23)}`, OX.d); // the belly
      L(c, `${X(18)},${Y(34)}:${X(25)},${Y(4)} ${X(56)},${Y(34)}:${X(64)},${Y(4)}`, OX.m); // near legs
      L(c, `${X(18)},${Y(34)}-${X(18)},${Y(5)} ${X(56)},${Y(34)}-${X(56)},${Y(5)}`, OX.l);
      L(c, `${X(17)},${Y(3)}:${X(26)},${Y(0)} ${X(55)},${Y(3)}:${X(65)},${Y(0)}`, HOOF);
      L(c, `${X(21)},${Y(3)}-${X(21)},${Y(0)} ${X(60)},${Y(3)}-${X(60)},${Y(0)}`, OX.dd); // cloven
      ball(c, X(52), Y(60), X(80), Y(26), OX, 0.1); // the haunch
      c.poly([[X(14), Y(44)], [X(24), Y(40)], [X(26), Y(20)], [X(18), Y(22)]], OX.d); // the dewlap
      c.poly([[X(12), Y(66)], [X(30), Y(70)], [X(40), Y(60)], [X(36), Y(30)], [X(24), Y(28)], [X(14), Y(40)]], OX.m); // the neck
      on(c, `${X(14)},${Y(66)}-${X(30)},${Y(69)}`, OX.l);
      head(c, X, Y, 0);
      // the yoke on its neck
      L(c, `${X(25)},${Y(76)}:${X(33)},${Y(67)}`, WD.m);
      L(c, `${X(25)},${Y(76)}-${X(33)},${Y(76)}`, WD.hi);
      L(c, `${X(33)},${Y(75)}-${X(33)},${Y(67)}`, WD.d);
      stroke(c, `${X(26)},${Y(67)} ${X(24)},${Y(54)} ${X(27)},${Y(44)} ${X(31)},${Y(52)} ${X(32)},${Y(67)}`, 1, WD.l); // its bow
    };
    /** The ox lying down to rest, legs folded under it. */
    const oxDown = (c, x0, yb) => {
      const X = (v) => x0 + v,
        Y = (v) => yb - v;
      ball(c, X(16), Y(40), X(80), Y(0), OX); // the body on the ground
      on(c, `${X(28)},${Y(40)}-${X(70)},${Y(37)}`, OX.l);
      L(c, `${X(26)},${Y(8)}:${X(42)},${Y(0)} ${X(58)},${Y(8)}:${X(74)},${Y(0)}`, OX.d); // folded legs
      L(c, `${X(24)},${Y(4)}:${X(30)},${Y(0)} ${X(56)},${Y(4)}:${X(62)},${Y(0)}`, HOOF);
      stroke(c, `${X(78)},${Y(24)} ${X(84)},${Y(10)} ${X(86)},${Y(2)}`, 2, OX.d);
      c.poly([[X(12), Y(50)], [X(30), Y(52)], [X(40), Y(40)], [X(36), Y(14)], [X(24), Y(12)], [X(14), Y(24)]], OX.m); // the neck
      head(c, X, Y, 16);
      L(c, `${X(25)},${Y(60)}:${X(33)},${Y(51)}`, WD.m); // the yoke still on
      L(c, `${X(25)},${Y(60)}-${X(33)},${Y(60)}`, WD.hi);
    };
    /** The plough: beam, the two handles going up behind, the iron share in the earth. */
    const plough = (c, x0, yb, rest) => {
      const X = (v) => x0 + v,
        Y = (v) => yb - v;
      c.poly([[X(6), Y(0)], [X(14), Y(6)], [X(30), Y(8)], [X(52), Y(4)], [X(56), Y(0)]], SOIL.m); // the turned furrow
      L(c, `${X(14)},${Y(5)}-${X(30)},${Y(7)} ${X(31)},${Y(7)}-${X(50)},${Y(4)}`, SOIL.hi);
      for (const [a, b] of [[20, 3], [27, 5], [36, 4], [44, 2]]) L(c, `${X(a)},${Y(b)}:${X(a + 2)},${Y(b - 1)}`, SOIL.dd);
      const lean = rest ? 6 : 0;
      stroke(c, `${X(0)},${Y(28)} ${X(30)},${Y(16)}`, 3, WD.m); // the beam
      L(c, `${X(0)},${Y(28)}-${X(30)},${Y(16)}`, WD.l);
      stroke(c, `${X(24)},${Y(10)} ${X(48 - lean)},${Y(44 - lean)} ${X(52 - lean)},${Y(48 - lean)}`, 3, WD.d); // far handle
      stroke(c, `${X(28)},${Y(10)} ${X(52 - lean)},${Y(46 - lean)} ${X(56 - lean)},${Y(50 - lean)}`, 3, WD.m); // near handle
      L(c, `${X(28)},${Y(10)}-${X(52 - lean)},${Y(46 - lean)}`, WD.l);
      L(c, `${X(36)},${Y(24)}-${X(42 - lean / 2)},${Y(30)}`, WD.d); // a rung between them
      c.poly([[X(18), Y(14)], [X(32), Y(16)], [X(36), Y(6)], [X(30), Y(0)], [X(14), Y(0)]], IRN.m); // mouldboard and share
      L(c, `${X(18)},${Y(14)}-${X(32)},${Y(16)} ${X(19)},${Y(12)}-${X(31)},${Y(13)}`, IRN.hi);
      L(c, `${X(14)},${Y(0)}-${X(30)},${Y(0)} ${X(33)},${Y(4)}-${X(36)},${Y(6)}`, IRN.dd);
      L(c, `${X(8)},${Y(2)}:${X(14)},${Y(0)}`, IRN.l); // the point of the share
      L(c, `${X(16)},${Y(16)}:${X(18)},${Y(26)}`, WD.d); // the coulter post
    };
    const chain = (c, pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i],
          [x1, y1] = pts[i + 1],
          n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= n; k += 2) c.set(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), CHAIN);
      }
    };
    /** The ox face on, yoke across its neck. */
    const oxFace = (c, x0, yb, down) => {
      const X = (v) => x0 + v,
        Y = (v) => yb - v,
        dy = down ? 22 : 0;
      if (!down) {
        L(c, `${X(14)},${Y(36)}:${X(23)},${Y(4)} ${X(41)},${Y(36)}:${X(50)},${Y(4)}`, OX.m); // forelegs
        L(c, `${X(14)},${Y(36)}-${X(14)},${Y(5)} ${X(41)},${Y(36)}-${X(41)},${Y(5)}`, OX.l);
        L(c, `${X(13)},${Y(3)}:${X(24)},${Y(0)} ${X(40)},${Y(3)}:${X(51)},${Y(0)}`, HOOF);
        L(c, `${X(18)},${Y(3)}-${X(18)},${Y(0)} ${X(45)},${Y(3)}-${X(45)},${Y(0)}`, OX.dd);
        ball(c, X(4), Y(68), X(60), Y(22), OX); // chest and shoulders
      } else {
        ball(c, X(0), Y(44), X(64), Y(0), OX); // lying, the body spread on the ground
        L(c, `${X(6)},${Y(6)}:${X(22)},${Y(0)} ${X(42)},${Y(6)}:${X(58)},${Y(0)}`, OX.d);
        L(c, `${X(8)},${Y(3)}:${X(14)},${Y(0)} ${X(50)},${Y(3)}:${X(56)},${Y(0)}`, HOOF);
      }
      L(c, `${X(4)},${Y(72 - dy)}:${X(60)},${Y(66 - dy)}`, WD.m); // the yoke
      L(c, `${X(4)},${Y(72 - dy)}-${X(60)},${Y(72 - dy)}`, WD.hi);
      L(c, `${X(4)},${Y(66 - dy)}-${X(60)},${Y(66 - dy)}`, WD.d);
      const y = (v) => Y(v - dy);
      L(c, `${X(6)},${y(68)}:${X(19)},${y(61)} ${X(45)},${y(68)}:${X(58)},${y(61)}`, OX.d); // ears, out to the sides
      L(c, `${X(6)},${y(68)}-${X(18)},${y(68)} ${X(46)},${y(68)}-${X(58)},${y(68)}`, OX.l);
      L(c, `${X(9)},${y(66)}:${X(14)},${y(64)} ${X(50)},${y(66)}:${X(55)},${y(64)}`, PALE.d);
      // the face: broad at the brow, long, narrowing to the muzzle
      c.poly([[X(18), y(78)], [X(46), y(78)], [X(47), y(64)], [X(42), y(48)], [X(43), y(38)], [X(21), y(38)], [X(22), y(48)], [X(17), y(64)]], OX.m);
      on(c, `${X(19)},${y(77)}-${X(19)},${y(64)} ${X(20)},${y(77)}-${X(20)},${y(60)} ${X(21)},${y(62)}-${X(23)},${y(48)}`, OX.l);
      on(c, `${X(45)},${y(77)}-${X(45)},${y(64)} ${X(44)},${y(64)}-${X(41)},${y(48)}`, OX.d);
      L(c, `${X(28)},${y(76)}:${X(36)},${y(66)}`, PALE.l); // a pale star on the brow
      L(c, `${X(30)},${y(65)}:${X(34)},${y(62)}`, PALE.l);
      L(c, `${X(22)},${y(46)}:${X(42)},${y(38)}`, PALE.d); // the muzzle
      L(c, `${X(23)},${y(46)}-${X(41)},${y(46)}`, PALE.m);
      L(c, `${X(24)},${y(43)}:${X(26)},${y(41)} ${X(38)},${y(43)}:${X(40)},${y(41)}`, OX.dd); // nostrils
      L(c, `${X(27)},${y(39)}-${X(37)},${y(39)}`, OX.dd);
      L(c, `${X(18)},${y(64)}:${X(20)},${y(62)} ${X(44)},${y(64)}:${X(46)},${y(62)}`, HOOF); // eyes, wide apart
      c.set(X(18), y(64), PALE.l);
      c.set(X(44), y(64), PALE.l);
      L(c, `${X(26)},${y(79)}:${X(38)},${y(77)}`, OX.l); // the poll
      stroke(c, `${X(18)},${Y(74 - dy)} ${X(10)},${Y(76 - dy)} ${X(5)},${Y(82 - dy)} ${X(6)},${Y(86 - dy)}`, 3, HORN.m); // horns
      stroke(c, `${X(44)},${Y(74 - dy)} ${X(52)},${Y(76 - dy)} ${X(57)},${Y(82 - dy)} ${X(56)},${Y(86 - dy)}`, 3, HORN.d);
      L(c, `${X(5)},${Y(86 - dy)}:${X(7)},${Y(87 - dy)} ${X(55)},${Y(86 - dy)}:${X(57)},${Y(87 - dy)}`, OX.dd);
    };
    add('rural-ox-plough-large', {
      res: 3,
      w: 144,
      h: 90,
      sw: 72,
      sh: 90,
      need: 'side used sideUsed',
      f(c, used) {
        if (used) {
          plough(c, 84, 87, true);
          oxDown(c, 4, 87);
          chain(c, [[34, 46], [60, 52], [86, 60]]);
        } else {
          plough(c, 84, 87, false);
          ox(c, 4, 87);
          chain(c, [[34, 30], [62, 44], [86, 59]]);
        }
      },
      s: (c, used) => oxFace(c, 4, 87, used),
    });
  }

  /* ---------- a painting of a pipe, on its easel ---------- */
  {
    const EW = P(hex('#9a7a52'), { hi: hex('#ccaa7a') }),
      CAN = P(hex('#e2d6b4'), { hi: hex('#f2ead2') }),
      PB = P(hex('#7a4a2a'), { hi: hex('#c08452'), l: hex('#9a6038') }),
      MP = hex('#1e1a1c'),
      INK = hex('#3a2a20'),
      SMOKE = [hex('#d4d0cc'), hex('#b4b0b0'), hex('#94909a')];
    const easel = (c, oy) => {
      const Y = (v) => v + oy;
      L(c, `41,${Y(92)}:43,${Y(123)}`, EW.dd); // the back leg
      stroke(c, `39,${Y(6)} 12,${Y(121)}`, 3, EW.m); // front legs
      stroke(c, `44,${Y(6)} 70,${Y(121)}`, 3, EW.d);
      L(c, `39,${Y(6)}-12,${Y(121)}`, EW.l);
      L(c, `22,${Y(106)}:62,${Y(108)}`, EW.d); // a cross-bar
      L(c, `40,${Y(2)}:44,${Y(20)}`, EW.m); // the mast and its clamp
      L(c, `40,${Y(2)}-40,${Y(20)}`, EW.l);
      L(c, `35,${Y(15)}:49,${Y(20)}`, EW.d);
      L(c, `35,${Y(15)}-49,${Y(15)}`, EW.m);
    };
    const painting = (c, oy) => {
      const Y = (v) => v + oy;
      L(c, `11,${Y(20)}:73,${Y(87)}`, CAN.d); // the stretched canvas, its edge
      L(c, `13,${Y(21)}:71,${Y(85)}`, CAN.m);
      L(c, `13,${Y(21)}-71,${Y(21)} 13,${Y(21)}-13,${Y(85)}`, CAN.hi);
      c.speckle(13, Y(21), 71, Y(85), CAN.l, 24, 4);
      // the pipe, painted large: a round bowl and a curving stem
      stroke(c, `48,${Y(53)} 40,${Y(52)} 32,${Y(49)} 25,${Y(46)}`, 4, PB.m);
      stroke(c, `25,${Y(46)} 17,${Y(44)}`, 3, MP); // the mouthpiece
      L(c, `26,${Y(46)}-46,${Y(52)}`, PB.l);
      c.poly([[45, Y(37)], [61, Y(37)], [62, Y(46)], [59, Y(55)], [55, Y(59)], [50, Y(59)], [46, Y(55)], [44, Y(46)]], PB.m); // the bowl
      L(c, `46,${Y(40)}-46,${Y(54)} 47,${Y(39)}-47,${Y(51)}`, PB.hi);
      L(c, `60,${Y(40)}-58,${Y(54)} 61,${Y(40)}-61,${Y(46)}`, PB.d);
      L(c, `45,${Y(36)}:61,${Y(38)}`, PB.dd); // its rim
      L(c, `47,${Y(36)}:59,${Y(37)}`, hex('#2a1a14')); // the char inside
      L(c, `44,${Y(46)}-45,${Y(56)} 50,${Y(60)}-55,${Y(60)}`, PB.dd);
      // a line of writing under it, in a careful hand
      for (let x = 18, w = 0; x <= 66; x++) {
        if ([27, 36, 47, 56].includes(x)) {
          w++;
          continue;
        }
        const y = Y(72) + Math.round(Math.sin(x * 1.7 + w) * 1.4);
        c.set(x, y, INK);
        if (x % 3 === 0) c.set(x, y - 2, INK);
      }
      L(c, `9,${Y(88)}:75,${Y(92)}`, EW.m); // the ledge it stands on
      L(c, `9,${Y(88)}-75,${Y(88)}`, EW.hi);
      L(c, `9,${Y(92)}-75,${Y(92)}`, EW.d);
    };
    const side = (c, oy) => {
      const Y = (v) => v + oy;
      stroke(c, `26,${Y(8)} 40,${Y(121)}`, 3, EW.d); // back leg
      stroke(c, `23,${Y(6)} 9,${Y(121)}`, 3, EW.m); // front legs, one behind the other
      L(c, `23,${Y(6)}-9,${Y(121)}`, EW.l);
      L(c, `22,${Y(2)}:25,${Y(20)}`, EW.m);
      stroke(c, `22,${Y(20)} 15,${Y(86)}`, 3, CAN.d); // the canvas, edge on
      L(c, `22,${Y(20)}-15,${Y(86)}`, CAN.m);
      L(c, `18,${Y(15)}:28,${Y(20)}`, EW.d);
      L(c, `10,${Y(87)}:24,${Y(91)}`, EW.m); // the ledge
      L(c, `10,${Y(87)}-24,${Y(87)}`, EW.hi);
    };
    /** Smoke curling up out of the painted bowl and off the canvas, in thin wisps. */
    const smoke = (c, x0, y0) => {
      for (let i = 0; i < 40; i++) {
        const y = y0 - i,
          x = Math.round(x0 + Math.sin(i / 5) * (2 + i / 9) + i / 8);
        c.set(x, y, SMOKE[i % 3 === 0 ? 0 : 1]);
        if (i % 2) c.set(x + 1, y, SMOKE[2]);
      }
      for (const [x, y, r] of [[x0 + 8, y0 - 44, 3], [x0 + 3, y0 - 50, 2]])
        for (let a = 0; a < 12; a++) c.set(Math.round(x + Math.cos(a / 1.9) * r), Math.round(y + Math.sin(a / 1.9) * r), SMOKE[a % 3]);
    };
    add('surreal-pipe-on-easel', {
      res: 3,
      w: 84,
      h: 126,
      sw: 48,
      sh: 126,
      u: [84, 144],
      su: [48, 144],
      need: 'side used sideUsed',
      f(c, used) {
        const oy = c.h - 126;
        easel(c, oy);
        painting(c, oy);
      },
      s: (c) => side(c, c.h - 126),
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') smoke(c, 53, 51);
        else smoke(c, 14, 54);
      },
    });
  }

  /* ---------- stairs that come back to where they began ---------- */
  {
    const SN = P(hex('#a8a296'), { hi: hex('#d4cfc4'), l: hex('#c0bab0'), d: hex('#7c776e'), dd: hex('#57534c') }),
      DOOR = hex('#1a1618'),
      MONK = P(hex('#4a3a4a'));
    const SK = 1.125; // how far right a step back goes
    /** A block of stone: front face w wide at x, y (its front bottom-left), d deep, h high. */
    const blk = (c, x, y, w, d, h) => {
      const dx = Math.round(d * SK);
      c.poly([[x + w - 1, y - h], [x + w - 1 + dx, y - h - d], [x + w - 1 + dx, y - d], [x + w - 1, y]], SN.d); // right face
      c.poly([[x, y - h], [x + w - 1, y - h], [x + w - 1 + dx, y - h - d], [x + dx, y - h - d]], SN.l); // top
      c.rect(x, y - h, x + w - 1, y, SN.m); // front
      c.row(y - h, x, x + w - 1, SN.hi);
      c.col(x, y - h, y, SN.d); // the joint with the step before
    };
    /** The tower: its body, then the flight of steps round its top, rising all the way and still arriving back. */
    const tower = (c, W, door, monks) => {
      const X0 = 10,
        Y0 = 46,
        D = 16,
        H = 52;
      blk(c, X0, Y0 + H, W, D, H);
      // courses of stone on the front and the side
      for (let y = Y0 + 8; y < Y0 + H; y += 9) {
        c.row(y, X0, X0 + W - 1, SN.d);
        for (let x = X0 + ((y / 9) % 2 ? 6 : 12); x < X0 + W; x += 14) c.col(x, y - 8, y - 1, SN.d);
      }
      for (let y = Y0 + 8; y < Y0 + H; y += 9) c.line(X0 + W, y, X0 + W + Math.round(D * SK), y - D, SN.dd);
      if (door) {
        const m = X0 + Math.round(W / 2);
        c.rect(m - 6, Y0 + H - 22, m + 6, Y0 + H, DOOR);
        c.oval(m - 6, Y0 + H - 28, m + 6, Y0 + H - 16, DOOR);
        c.col(m - 7, Y0 + H - 22, Y0 + H, SN.dd);
      } else {
        c.rect(X0 + Math.round(W / 2) - 1, Y0 + 14, X0 + Math.round(W / 2) + 1, Y0 + 24, DOOR);
      }
      c.rect(X0 + W + 8, Y0 + 12, X0 + W + 9, Y0 + 20, DOOR); // a slit window in the side
      // the roof: a dark well in the middle, the steps all round its edge
      const roof = (u, v) => [X0 + u + Math.round(v * SK), Y0 - v];
      const [a, b] = roof(12, 10),
        [e] = roof(W - 12, 10);
      c.poly([roof(0, 0), roof(W, 0), roof(W, D), roof(0, D)], SN.l);
      c.poly([roof(12, 5), roof(W - 12, 5), [e, b], [a, b]], SN.dd);
      const n = Math.max(3, Math.round((W - 24) / 12)),
        cells = [],
        fw = (W - 12) / n;
      for (let i = 0; i < n; i++) cells.push([12 + i * fw, 0, fw, 6]); // the front flight, rising to the right
      cells.push([W - 12, 0, 12, 6], [W - 12, 6, 12, 5]); // the right-hand turn
      for (let i = n - 1; i >= 0; i--) cells.push([i * fw, 11, fw + (i === n - 1 ? 12 : 0), 5]); // the back flight, rising to the left
      cells.push([0, 6, 12, 5]); // and down the left side, back to the start
      const tops = [];
      cells.forEach(([u, v, w, d], k) => (tops[k] = { u, v, w, d, h: 4 + k * 2 }));
      // back first, left to right, so nearer steps cover the ones behind
      const order = tops.map((t, k) => k).sort((p, q) => tops[q].v - tops[p].v || tops[p].u - tops[q].u);
      for (const k of order) {
        const t = tops[k],
          [x, y] = roof(t.u, t.v);
        blk(c, Math.round(x), y, Math.round(t.w), t.d, t.h);
      }
      blk(c, X0 - 1, Y0, 13, 6, 4 + cells.length * 2); // a landing at the corner where the last step meets the first
      if (monks)
        for (const k of [1, n + 1, n + 4]) {
          const t = tops[k],
            [x, y] = roof(t.u + t.w / 2, t.v + 2);
          L(c, `${Math.round(x) - 1},${y - t.h - 8}:${Math.round(x) + 1},${y - t.h - 1}`, MONK.m); // a small hooded figure
          c.set(Math.round(x) - 2, y - t.h - 1, MONK.m);
          c.set(Math.round(x) + 2, y - t.h - 1, MONK.d);
          c.set(Math.round(x), y - t.h - 9, MONK.m);
          c.set(Math.round(x) - 1, y - t.h - 6, hex('#c8b098'));
        }
    };
    add('surreal-stairs-that-return', {
      res: 3,
      w: 108,
      h: 102,
      sw: 72,
      sh: 102,
      need: 'side used sideUsed',
      f: (c, used) => tower(c, 74, true, used),
      s: (c, used) => tower(c, 40, false, used),
    });
  }

  /* ---------- a fur-covered teacup on a stand ---------- */
  {
    const FUR = P(hex('#a8885e'), { hi: hex('#dcc49a'), l: hex('#c4a476'), d: hex('#7a5e3e'), dd: hex('#4e3a26') }),
      PED = P(hex('#b8b2a6'), { hi: hex('#dcd8ce') }),
      STEAM = [hex('#d8d4d0'), hex('#b4b0b0')];
    /** Fur over whatever is drawn in the box: short strands in three tones, ragged tufts at the edge. */
    const furry = (c, x0, y0, x1, y1, seed) => {
      let r = seed * 9301 + 49297;
      const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const p = c.get(x, y);
          if (!p || ![FUR.m, FUR.l, FUR.d].includes(p)) continue;
          const q = rnd();
          if (q < 0.18) c.set(x, y, FUR.dd === p ? p : FUR.d);
          else if (q < 0.32) c.set(x, y, FUR.l);
          else if (q < 0.36) c.set(x, y, FUR.hi);
        }
      const add = [];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          if (!c.get(x, y) && rnd() < 0.3) {
            const up = c.get(x, y + 1),
              lf = c.get(x + 1, y);
            if ((up && [FUR.m, FUR.l, FUR.d].includes(up)) || (lf && [FUR.m, FUR.l, FUR.d].includes(lf))) add.push([x, y]);
          }
      for (const [x, y] of add) c.set(x, y, FUR.d);
    };
    const stand = (c, x0, x1) => {
      const m = Math.round((x0 + x1) / 2);
      L(c, `${x0},50:${x1},53`, PED.m); // the top
      L(c, `${x0},50-${x1},50`, PED.hi);
      L(c, `${m - 10},54:${m + 10},77`, PED.m); // the column
      L(c, `${m - 10},54-${m - 10},77 ${m - 8},54-${m - 8},77`, PED.l);
      L(c, `${m + 9},54-${m + 9},77 ${m + 6},54-${m + 6},77`, PED.d);
      L(c, `${x0 + 1},78:${x1 - 1},81`, PED.m); // its foot
      L(c, `${x0 + 1},78-${x1 - 1},78`, PED.l);
      L(c, `${x0 + 1},81-${x1 - 1},81`, PED.d);
    };
    const cup = (c, cx, handle, spoon, upright) => {
      L(c, `${cx - 24},41~${cx + 24},49`, FUR.m); // the saucer
      L(c, `${cx - 20},40~${cx + 20},45`, FUR.d);
      if (handle) {
        L(c, `${cx + 12},22~${cx + 23},37`, FUR.m); // the handle, a furry ring
        L(c, `${cx + 15},26~${cx + 19},33`, null);
      }
      c.poly([[cx - 15, 19], [cx + 15, 19], [cx + 13, 32], [cx + 8, 41], [cx - 8, 41], [cx - 13, 32]], FUR.m); // the cup
      L(c, `${cx - 14},20-${cx - 12},32 ${cx - 13},20-${cx - 11},30`, FUR.l);
      L(c, `${cx + 13},21-${cx + 11},33 ${cx + 12},33-${cx + 7},40`, FUR.d);
      L(c, `${cx - 15},16~${cx + 15},22`, FUR.l); // the rim
      L(c, `${cx - 12},17~${cx + 12},21`, FUR.dd); // and the furry inside
      if (spoon && !upright) {
        stroke(c, `${cx - 26},48 ${cx - 12},44`, 2, FUR.m); // the spoon on the saucer
        L(c, `${cx - 12},42~${cx - 5},47`, FUR.l);
      }
      if (upright) {
        stroke(c, `${cx + 2},18 ${cx + 7},3`, 2, FUR.m); // the spoon stood up in the cup
        L(c, `${cx + 5},2~${cx + 9},6`, FUR.l);
      }
    };
    const draw = (c, used, side) => {
      const cx = side ? 27 : 28;
      stand(c, cx - 15, cx + 15);
      cup(c, cx, !side, true, used);
      furry(c, 2, 1, c.w - 3, 50, side ? 5 : 3);
      if (handle(side)) c.clearRect(cx + 15, 26, cx + 19, 33);
    };
    const handle = (side) => !side;
    add('surreal-fur-teacup', {
      res: 3,
      w: 60,
      h: 84,
      sw: 54,
      sh: 84,
      need: 'side used sideUsed',
      f: (c, used) => draw(c, used, false),
      s: (c, used) => draw(c, used, true),
      after(c, view, used) {
        if (view === 'front' || view === 'used') holes(c, 42, 25, 49, 34);
        if (!used) return;
        const x0 = view === 'used' ? 22 : 21;
        for (let i = 0; i < 14; i++) c.set(Math.round(x0 + Math.sin(i / 2.2) * 2), 14 - i, STEAM[i % 2]);
      },
    });
  }

  /* ---------- a stone hand rising from the ground, an egg on its fingertips ---------- */
  {
    const ST = P(hex('#a49c8c'), { hi: hex('#d0c8b6'), l: hex('#bcb4a2'), d: hex('#7a7366'), dd: hex('#544f46') }),
      RK = P(hex('#6a6258')),
      EGG = P(hex('#e6dcc4'), { hi: hex('#f8f2e4') }),
      GRN = P(hex('#5a7a3a')),
      PET = P(hex('#e8e2d2'), { hi: hex('#fbf8ee') }),
      CUP = P(hex('#e0a030'));
    const rubble = (c, x0, x1, Y) => {
      const m = (x0 + x1) / 2;
      c.poly([[x0, Y(129)], [x0 + 3, Y(122)], [m - 16, Y(118)], [m - 8, Y(116)], [m + 8, Y(116)], [m + 16, Y(119)], [x1 - 3, Y(123)], [x1, Y(129)]], RK.m);
      L(c, `${x0 + 3},${Y(122)}-${m - 16},${Y(118)} ${m - 15},${Y(118)}-${m - 8},${Y(116)}`, RK.l);
      for (const [dx, y] of [[-18, 125], [-11, 121], [0, 123], [11, 121], [18, 126], [-6, 127], [6, 127]]) L(c, `${Math.round(m + dx)},${Y(y)}:${Math.round(m + dx) + 2},${Y(y + 1)}`, RK.d);
    };
    /** The egg, cracked; a shoot from the crack, or the flower grown out of it. */
    const egg = (c, x0, Y, flower) => {
      L(c, `${x0},${Y(12)}~${x0 + 20},${Y(35)}`, EGG.m);
      L(c, `${x0 + 3},${Y(15)}~${x0 + 9},${Y(24)}`, EGG.hi);
      L(c, `${x0 + 17},${Y(20)}-${x0 + 17},${Y(31)} ${x0 + 18},${Y(22)}-${x0 + 18},${Y(29)} ${x0 + 8},${Y(35)}-${x0 + 15},${Y(34)}`, EGG.d);
      L(c, `${x0 + 10},${Y(13)}-${x0 + 8},${Y(16)} ${x0 + 8},${Y(16)}-${x0 + 11},${Y(19)} ${x0 + 11},${Y(19)}-${x0 + 9},${Y(22)}`, EGG.dd); // the crack
      if (!flower) {
        L(c, `${x0 + 10},${Y(9)}:${x0 + 10},${Y(12)}`, GRN.m);
        c.set(x0 + 11, Y(9), GRN.l);
        return;
      }
      L(c, `${x0 + 10},${Y(-4)}:${x0 + 10},${Y(12)}`, GRN.m); // the stalk
      L(c, `${x0 + 11},${Y(-2)}:${x0 + 11},${Y(11)}`, GRN.d);
      stroke(c, `${x0 + 9},${Y(12)} ${x0 + 5},${Y(4)} ${x0 + 3},${Y(-1)}`, 1, GRN.l); // two leaves
      stroke(c, `${x0 + 12},${Y(12)} ${x0 + 16},${Y(5)} ${x0 + 17},${Y(1)}`, 1, GRN.d);
      const fx = x0 + 10,
        fy = Y(-9);
      for (let a = 0; a < 6; a++) {
        const px = Math.round(fx + Math.cos((a * Math.PI) / 3 + 0.3) * 5),
          py = Math.round(fy + Math.sin((a * Math.PI) / 3 + 0.3) * 4);
        L(c, `${px - 2},${py - 2}~${px + 2},${py + 2}`, a < 3 ? PET.m : PET.hi);
      }
      L(c, `${fx - 2},${fy - 2}~${fx + 2},${fy + 2}`, CUP.m); // the narcissus' cup
      c.set(fx, fy, CUP.dd);
      c.set(fx - 1, fy - 1, CUP.l);
    };
    const front = (c, flower) => {
      const oy = c.h - 132,
        Y = (v) => v + oy;
      rubble(c, 5, 55, Y);
      c.poly([[21, Y(120)], [23, Y(72)], [37, Y(72)], [39, Y(120)]], ST.m); // the forearm
      L(c, `22,${Y(119)}-24,${Y(73)} 23,${Y(119)}-25,${Y(73)}`, ST.l);
      L(c, `38,${Y(119)}-36,${Y(73)}`, ST.d);
      L(c, `26,${Y(96)}-29,${Y(99)} 29,${Y(99)}-28,${Y(104)} 32,${Y(84)}-35,${Y(86)}`, ST.dd); // cracks
      stroke(c, `18,${Y(62)} 13,${Y(54)} 13,${Y(46)} 16,${Y(39)}`, 5, ST.m); // the thumb
      L(c, `13,${Y(46)}-13,${Y(54)} 14,${Y(44)}-15,${Y(40)}`, ST.l);
      c.poly([[19, Y(70)], [18, Y(52)], [22, Y(46)], [40, Y(46)], [43, Y(52)], [41, Y(70)], [37, Y(74)], [23, Y(74)]], ST.m); // the back of the hand
      L(c, `19,${Y(54)}-19,${Y(69)} 20,${Y(52)}-20,${Y(66)}`, ST.l);
      L(c, `41,${Y(54)}-40,${Y(69)}`, ST.d);
      L(c, `24,${Y(58)}-24,${Y(68)} 30,${Y(57)}-30,${Y(68)} 36,${Y(58)}-35,${Y(68)}`, ST.d); // tendons
      for (const [a, b, top, lean] of [[19, 24, 37, 1], [25, 30, 34, 0], [31, 36, 34, 0], [37, 42, 37, -1]]) {
        c.poly([[a, Y(49)], [a + lean, Y(top + 1)], [b + lean, Y(top + 1)], [b, Y(49)]], ST.m); // the fingers
        L(c, `${a + lean + 1},${Y(top)}-${b + lean - 1},${Y(top)}`, ST.m);
        L(c, `${a},${Y(48)}-${a + lean},${Y(top + 1)}`, ST.l);
        L(c, `${b},${Y(48)}-${b + lean},${Y(top + 1)}`, ST.d);
        L(c, `${a + 1},${Y(43)}-${b - 1},${Y(43)}`, ST.d); // a knuckle crease
        L(c, `${a + 1},${Y(50)}:${a + 2},${Y(51)}`, ST.hi);
      }
      egg(c, 20, Y, flower);
    };
    const side = (c, flower) => {
      const oy = c.h - 132,
        Y = (v) => v + oy;
      rubble(c, 4, 38, Y);
      c.poly([[14, Y(120)], [16, Y(72)], [27, Y(72)], [29, Y(120)]], ST.m);
      L(c, `15,${Y(119)}-17,${Y(73)}`, ST.l);
      L(c, `28,${Y(119)}-26,${Y(73)}`, ST.d);
      L(c, `20,${Y(90)}-23,${Y(94)} 23,${Y(94)}-22,${Y(99)}`, ST.dd);
      c.poly([[15, Y(72)], [14, Y(56)], [17, Y(46)], [28, Y(44)], [31, Y(52)], [29, Y(72)]], ST.m); // the hand, edge on
      L(c, `15,${Y(70)}-15,${Y(56)}`, ST.l);
      c.poly([[18, Y(47)], [18, Y(36)], [28, Y(36)], [29, Y(46)]], ST.m); // fingers, one behind another
      L(c, `18,${Y(46)}-18,${Y(37)}`, ST.l);
      L(c, `19,${Y(42)}-28,${Y(42)} 19,${Y(39)}-27,${Y(39)}`, ST.d);
      L(c, `28,${Y(46)}-28,${Y(37)}`, ST.d);
      stroke(c, `15,${Y(60)} 10,${Y(52)} 10,${Y(44)} 13,${Y(38)}`, 5, ST.m); // the thumb in front
      L(c, `10,${Y(44)}-10,${Y(52)}`, ST.l);
      egg(c, 11, Y, flower);
    };
    add('surreal-hand-holding-egg', {
      res: 3,
      w: 60,
      h: 132,
      sw: 42,
      sh: 132,
      u: [60, 144],
      su: [42, 144],
      need: 'side used sideUsed',
      f: (c, used) => front(c, used),
      s: (c, used) => side(c, used),
    });
  }

  /* ---------- lips: a sofa, and the one that bites ---------- */
  {
    const RD = P(hex('#a8283a'), { hi: hex('#ee8e98'), l: hex('#c8404e'), d: hex('#7a1a2a'), dd: hex('#4e101c') }),
      FOOT = hex('#2a2224'),
      TOOTH = P(hex('#e8e2d0'), { hi: hex('#faf6ea') }),
      THROAT = hex('#24080e'),
      TONGUE = P(hex('#c86a78'), { hi: hex('#eaa0aa') });
    /** A pair of lips from the front: the upper one a backrest with a bow in it, the lower one a full seat.
     * top: the peaks of the bow; mouth: where the lips meet at the corners; open: how far apart; bot: the lower lip's bottom. */
    const lips = (c, x0, x1, top, mouth, open, bot, teeth) => {
      const cx = (x0 + x1) / 2,
        hw = (x1 - x0) / 2,
        T = (x) => (x - cx) / hw,
        k = (x) => Math.max(0, 1 - T(x) ** 2),
        yTop = (x) => Math.round(mouth - (mouth - top) * k(x) ** 0.7 + (mouth - top) * 0.32 * Math.exp(-(T(x) ** 2) / 0.012)),
        yMid = (x) => Math.round(mouth + 4 * k(x)),
        yLow = (x) => Math.round(mouth + 4 * k(x) + open * k(x) ** 0.6),
        yBot = (x) => Math.round(mouth + (bot - mouth) * k(x) ** 0.5);
      for (const fx of [x0 + 14, x1 - 14, cx - hw * 0.4, cx + hw * 0.4]) {
        const x = Math.round(fx);
        L(c, `${x - 2},${yBot(x) - 3}:${x + 2},${bot + 4}`, FOOT); // short black legs
        L(c, `${x - 2},${yBot(x) - 3}-${x - 2},${bot + 3}`, hex('#4a4044'));
      }
      for (let x = x0; x <= x1; x++) {
        const a = yLow(x),
          b = yBot(x);
        for (let y = a; y <= b; y++) {
          const f = (y - a) / Math.max(1, b - a);
          c.set(x, y, f < 0.12 ? RD.l : f < 0.62 ? RD.m : f < 0.86 ? RD.d : RD.dd);
        }
        if (open) for (let y = yMid(x) + 1; y < a; y++) c.set(x, y, THROAT);
        const a2 = yTop(x),
          b2 = yMid(x);
        for (let y = a2; y <= b2; y++) {
          const f = (y - a2) / Math.max(1, b2 - a2);
          c.set(x, y, f < 0.14 ? RD.l : f < 0.72 ? RD.m : RD.d);
        }
        c.set(x, b2, RD.dd);
        if (!open && Math.abs(T(x)) < 0.6) c.set(x, b2 + 1, RD.dd);
      }
      // satin: a shine along each lip, creases across the lower one
      for (let x = Math.round(cx - hw * 0.62); x <= cx + hw * 0.5; x++) c.set(x, yLow(x) + Math.round((yBot(x) - yLow(x)) * 0.22), RD.hi);
      for (const s of [-1, 1]) for (let x = Math.round(cx + s * hw * 0.18); Math.abs(x - cx) < hw * 0.45; x += s) c.set(x, yTop(x) + 3, RD.hi);
      for (let x = Math.round(cx - hw * 0.7); x < cx + hw * 0.7; x += 9)
        for (let d = 0; d < 5; d++) {
          const y = yLow(x) + Math.round((yBot(x) - yLow(x)) * 0.4) + d;
          if (y < yBot(x) - 2) c.set(x + (d > 2 ? 1 : 0), y, RD.d);
        }
      if (teeth && open) {
        // teeth, upper and lower, square and white
        const tw = Math.max(4, Math.round(open / 3.4));
        for (let x = Math.round(cx - hw * 0.62); x + tw < cx + hw * 0.62; x += tw + 1) {
          const u = yMid(x + 1) + 1,
            l = yLow(x + 1) - 1,
            th = Math.min(Math.round(open * 0.32), Math.round((l - u) / 2) - 1);
          if (th < 2) continue;
          L(c, `${x},${u}:${x + tw - 1},${u + th}`, TOOTH.m);
          L(c, `${x},${u}-${x + tw - 1},${u}`, TOOTH.hi);
          L(c, `${x},${u + th}-${x + tw - 1},${u + th}`, TOOTH.d);
          L(c, `${x},${l - th + 1}:${x + tw - 1},${l}`, TOOTH.m);
          L(c, `${x},${l - th + 1}-${x + tw - 1},${l - th + 1}`, TOOTH.hi);
        }
      } else if (teeth) for (let x = Math.round(cx - hw * 0.3); x < cx + hw * 0.3; x += 7) c.set(x, yMid(x) + 1, TOOTH.m); // a glint of teeth between them
      return { cx, yLow, yMid };
    };
    /** The same lips seen from the side: the upper lip a high back, the lower one bulging forward as the seat. */
    const lipsSide = (c, open) => {
      const d = open ? 5 : 0;
      L(c, '13,66:17,75 38,66:42,75', FOOT); // legs
      ball(c, 18, 6, 49, 46, RD, -0.1); // the upper lip, the high back
      ball(c, 9, 26, 34, 46, RD, -0.2); // its full front, pouting over the seat
      L(c, '22,14-30,9 31,9-38,8 13,32-19,28', RD.hi);
      if (open) {
        L(c, '10,44:32,49', THROAT);
        L(c, '11,45:13,47 15,45:17,47 19,45:21,47 12,48:14,49 16,48:18,49', TOOTH.m);
      }
      ball(c, 5, 42 + d, 48, 70, RD); // the lower lip, the seat
      L(c, `9,${49 + d}-16,${45 + d} 17,${45 + d}-30,${44 + d}`, RD.hi);
      L(c, `8,${44 + d}-33,${45 + d}`, RD.dd); // where the lips meet
      for (let y = 52 + d; y < 66; y += 4) on(c, `${12 + (y % 3)},${y}-${14 + (y % 3)},${y + 2}`, RD.d); // creases
    };
    add('surreal-lips-sofa', {
      res: 3,
      w: 138,
      h: 78,
      sw: 54,
      sh: 78,
      need: 'side used sideUsed',
      f: (c, used) => lips(c, 3, 134, 8, 40, used ? 8 : 0, 68, used),
      s: (c, used) => lipsSide(c, used),
    });
    add('surreal-biting-lips', {
      res: 3,
      w: 138,
      h: 72,
      u: [150, 105],
      need: 'used',
      f(c, used) {
        if (!used) return lips(c, 3, 134, 8, 36, 0, 63, true);
        const { cx, yLow } = lips(c, 4, 145, 6, 30, 42, 94, true); // the mouth gapes
        // the tongue lolls out over the lower lip
        stroke(c, `${Math.round(cx)},${yLow(Math.round(cx)) - 6} ${Math.round(cx) + 20},${yLow(Math.round(cx) + 20) - 2} ${Math.round(cx) + 40},${yLow(Math.round(cx) + 40) + 6} ${Math.round(cx) + 52},${yLow(Math.round(cx) + 52) + 18}`, 10, TONGUE.m);
        stroke(c, `${Math.round(cx) + 2},${yLow(Math.round(cx)) - 6} ${Math.round(cx) + 22},${yLow(Math.round(cx) + 20) - 2} ${Math.round(cx) + 40},${yLow(Math.round(cx) + 40) + 5}`, 2, TONGUE.hi);
        L(c, `${Math.round(cx) + 8},${yLow(Math.round(cx) + 8) - 3}-${Math.round(cx) + 36},${yLow(Math.round(cx) + 36) + 6}`, TONGUE.d);
      },
    });
  }

  return K0.done();
};
