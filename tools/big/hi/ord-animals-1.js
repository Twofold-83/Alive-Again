/* Ordinary: animals, part 1 — dogs, cats, cage pets, birds and small wild things, drawn again finer than the
 * stage's pixels (see _kit.js). Every animal stands on the bottom edge of its canvas unless it is in the air.
 * Bodies are shaded balls of fur, faces and markings are put on by hand. */
module.exports = (kit) => {
  const K0 = require('./_kit.js')(kit);
  const { C, K, hex, mix, blend, dark, lite, canvas } = kit;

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
      const m = t.match(/^(\d+),(\d+)(?:([-:~])(\d+),(\d+))?$/);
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
  /** Keep the outline's room free all round, whatever was drawn there. */
  const crop = (c, n = 2) => {
    c.clearRect(0, 0, c.w - 1, n - 1);
    c.clearRect(0, c.h - n, c.w - 1, c.h - 1);
    c.clearRect(0, 0, n - 1, c.h - 1);
    c.clearRect(c.w - n, 0, c.w - 1, c.h - 1);
  };
  const add = (slug, d) => {
    const wrap = (fn) => fn && ((c, used) => (fn(c, used), crop(c)));
    K0.add(slug, { ...d, f: wrap(d.f), s: wrap(d.s) });
  };

  const PINK = hex('#c89088'),
    MOUTH = hex('#8a3a34'),
    TONGUE = hex('#b8605a'),
    EARTH = P(hex('#584031')),
    BLACKFUR = P(hex('#2e2a34'), { l: hex('#4a4552'), hi: hex('#625c6c'), d: hex('#221f28'), dd: hex('#18161d') });

  /** A cat's head from the front, its middle on cx, cy. */
  const catHead = (c, cx, cy, p, o = {}) => {
    const rx = o.rx || 7,
      ry = o.ry || 6,
      eh = o.ear || 5,
      ew = o.earW || 5,
      eo = o.earOut || 0,
      ec = o.earCol || p,
      top = cy - ry;
    for (const s of [-1, 1]) {
      const bx = cx + s * rx;
      c.poly([[bx, top + 5], [bx + s * eo, top - eh + 2], [bx - s * ew, top + 1]], s < 0 ? ec.m : ec.d);
      c.poly([[bx - s, top + 4], [bx + s * eo - s, top - eh + 4], [bx - s * (ew - 2), top + 2]], o.inner || PINK);
    }
    ball(c, cx - rx, top, cx + rx, cy + ry, p);
    if (o.mask) o.mask(c);
    if (o.muz) L(c, `${cx - 3},${cy + 1}~${cx + 3},${cy + 4}`, o.muz);
    const ey = cy - 2 + (o.eyeDy || 0),
      ex = o.eyeX || 3,
      eb = ey + (o.huge ? 2 : 1);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? cx - ex - 2 : cx + ex;
      if (o.shut) {
        c.row(ey + 1, x0, x0 + 2, o.lid || p.dd);
        continue;
      }
      c.rect(x0, ey, x0 + 2, eb, o.eye);
      c.col(o.cross ? (s < 0 ? x0 + 2 : x0) : x0 + 1, ey, eb, K);
      if (o.huge) {
        c.set(x0 + (s < 0 ? 2 : 0), ey + 1, K);
        c.set(x0 + (s < 0 ? 0 : 2), ey, C.white);
      }
    }
    c.set(cx, cy + 2, o.nose || PINK);
    if (o.open) {
      c.rect(cx - 1, cy + 3, cx + 1, cy + 2 + o.open, MOUTH);
      c.set(cx - 1, cy + 3, C.white);
      c.set(cx + 1, cy + 3, C.white);
      c.set(cx, cy + 2 + o.open, TONGUE);
    } else {
      c.set(cx, cy + 3, o.lip || p.dd);
      c.set(cx - 1, cy + 4, o.lip || p.dd);
      c.set(cx + 1, cy + 4, o.lip || p.dd);
    }
  };
  /** A cat's head from the side, looking left; x, y is the top left of the skull (11 x 10). */
  const catHeadSide = (c, x, y, p, o = {}) => {
    const eh = o.ear || 3,
      ec = o.earCol || p;
    c.poly([[x + 2, y + 2], [x + 4, y - eh + 1], [x + 6, y + 2]], ec.d);
    c.poly([[x + 5, y + 2], [x + 7 + (o.earOut || 0), y - eh], [x + 9, y + 2]], ec.m);
    c.line(x + 7, y + 1, x + 7 + (o.earOut || 0), y - eh + 2, o.inner || PINK);
    ball(c, x, y, x + 10, y + 9, p);
    ball(c, x - 2, y + 4, x + 4, y + 9, o.muz || p, -0.2);
    c.set(x - 2, y + 6, o.nose || PINK);
    if (o.shut) c.row(y + 4, x + 3, x + 5, o.lid || p.dd);
    else {
      c.rect(x + 3, y + 3, x + 4, y + 4 + (o.huge ? 1 : 0), o.eye);
      c.col(x + 3, y + 3, y + 4 + (o.huge ? 1 : 0), K);
      if (o.huge) c.set(x + 4, y + 3, C.white);
    }
    if (o.open) {
      c.rect(x - 1, y + 8, x + 2, y + 7 + o.open, MOUTH);
      c.set(x - 1, y + 8, C.white);
      c.row(y + 8 + o.open, x, x + 3, (o.muz || p).d);
    } else c.row(y + 8, x - 1, x + 1, (o.muz || p).dd);
  };

  /* ---------- dogs ---------- */
  {
    const T = P(hex('#a8845a')),
      G = P(hex('#807c78')),
      LE = hex('#4a3020'),
      BR = C.brass;
    const head = (c) => {
      c.poly([[10, 2], [13, 2], [14, 7], [10, 7]], T.d); // the ear, torn
      c.clear(13, 2);
      c.clear(13, 3);
      c.clear(12, 2);
      ball(c, 4, 4, 14, 13, T);
      on(c, '7,4:13,4 9,5:13,5', G.m);
      L(c, '2,9:8,13', T.m);
      L(c, '2,9-8,9', T.l);
      L(c, '2,9:3,10', K);
      L(c, '2,14:8,15 3,16:7,16 3,17 5,17 7,17', G.l); // the beard
      L(c, '2,13-8,13', T.dd);
      L(c, '8,7:9,8', K);
      L(c, '7,5-10,5 6,6', G.hi); // the eyebrow
    };
    const side = (c) => {
      L(c, '17,20:18,27 24,20:25,27', T.dd); // far legs
      L(c, '29,5:31,13', T.m); // stumpy tail
      L(c, '29,5-29,12', T.l);
      ball(c, 11, 11, 31, 21, T);
      on(c, '13,11:30,14 15,15:29,15 16,16 18,16 19,17 21,16 23,16 24,17 26,16 28,16', G.m);
      on(c, '15,11:27,11 17,12:24,12', G.l);
      L(c, '13,19:15,27 27,19:29,27', T.m);
      L(c, '13,19-13,26 27,19-27,26', T.l);
      L(c, '12,27:15,27 26,27:29,27', T.d);
      L(c, '17,22 20,22 22,22', T.d); // rough hair under the belly
      ball(c, 9, 7, 17, 17, T);
      head(c);
      L(c, '14,8-16,15 15,8-17,15', LE); // collar
      L(c, '15,16:16,17', BR);
    };
    const dig = (c) => {
      L(c, '3,26~19,36', EARTH.m); // the spoil
      L(c, '4,26-12,26', EARTH.l);
      L(c, '5,28~14,34', C.night);
      L(c, '41,3:43,11', T.m); // tail
      L(c, '41,3-41,10', T.l);
      L(c, '33,16:34,30', T.dd); // far hind leg
      c.poly([[14, 17], [32, 8], [43, 10], [44, 19], [38, 22], [20, 27]], T.m);
      c.poly([[15, 17], [32, 8], [42, 10], [30, 13]], G.m);
      L(c, '18,15-32,8', G.l);
      c.poly([[22, 25], [38, 21], [42, 19], [26, 27]], T.d);
      L(c, '38,16:41,30', T.m); // near hind leg
      L(c, '38,16-38,29', T.l);
      L(c, '37,30:41,30', T.d);
      stroke(c, '17,21 11,26 9,28', 3, T.m); // front paws scrabbling
      stroke(c, '21,23 17,28 16,29', 3, T.d);
      put(c, 20, 20, head, 3, 10);
      L(c, '17,16-19,22 18,16-20,22', LE);
      L(c, '22,29:23,30 26,25 27,28:28,29 31,26 45,24:46,25 47,29:48,30 46,18 48,21', EARTH.m); // dirt flying back
      L(c, '22,29 27,28 45,24 47,29', EARTH.l);
    };
    const body = (c) => {
      L(c, '5,17:7,25 19,17:21,25', T.dd);
      ball(c, 6, 13, 20, 25, T);
      L(c, '12,21:14,25', T.dd);
      L(c, '7,20:11,27 15,20:19,27', T.m);
      L(c, '7,20-7,26 15,20-15,26', T.l);
      L(c, '7,27:11,27 15,27:19,27', T.d);
      L(c, '9,27 17,27', T.dd);
      L(c, '8,19-18,19', LE);
      L(c, '13,20:13,21', BR);
    };
    const face = (c, bark) => {
      c.poly([[5, 8], [5, 2], [9, 6]], T.d); // one ear up
      L(c, '6,5-6,7', PINK);
      L(c, '18,3:22,5 20,6:22,7', T.d); // one torn flat
      c.clear(19, 3);
      c.clear(22, 6);
      ball(c, 5, 4, 21, 15, T);
      L(c, '6,9:20,14', T.m);
      on(c, '8,4:18,5 10,6:16,6', G.m);
      L(c, '8,10:18,14 7,15:19,16 8,17:18,17 9,18 11,18 13,18 15,18 17,18', G.l); // muzzle and beard
      L(c, '18,11:18,17 19,15:19,16', G.m);
      L(c, '12,10:14,11', K);
      L(c, '13,12-13,13 11,14-15,14', G.dd);
      L(c, '8,8:9,9 17,8:18,9', K);
      L(c, '7,6-10,6 16,6-19,6 6,7 20,7', G.hi);
      if (bark) {
        L(c, '10,13:16,18', MOUTH);
        L(c, '10,13 12,13 14,13 16,13 11,18 13,18 15,18', C.bone);
        L(c, '12,16:14,17', TONGUE);
        L(c, '4,14:6,17 20,14:22,17 3,16 23,16 7,19:19,19 8,20 11,20 13,21 15,20 18,20', G.l);
      }
    };
    add('wire-terrier-ratter', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      sh: 30,
      u: [51, 33],
      su: [27, 33],
      f: (c, used) => (used ? dig(c) : side(c)),
      s(c, used) {
        put(c, 27, 30, body, 0, c.h - 30);
        put(c, 27, 24, (t) => face(t, used), 0, used ? 0 : 0);
      },
    });

    const CR = P(hex('#d2c4a0')),
      SM = P(hex('#8a8478')),
      BK = hex('#2a2630'),
      BOW = hex('#c0788a');
    const pekeSide = (c, yap) => {
      ball(c, 15, 2, 24, 10, CR); // the plume of the tail
      L(c, '17,4-21,3 18,7-22,5', CR.d);
      ball(c, 6, 5, 24, 18, CR);
      L(c, '7,12:24,18', CR.m);
      on(c, '11,6:22,8 13,5:20,5 12,9:15,9 19,9:21,9', SM.l);
      L(c, '9,13-9,18 12,14-12,18 15,13-15,18 18,14-18,18 21,13-21,18', CR.d);
      L(c, '23,12:24,18', CR.dd);
      for (const x of [8, 11, 14, 17, 20]) c.clear(x, 18);
      ball(c, 2, 4, 12, 14, CR);
      L(c, '2,7:4,12 5,8:5,11', BK);
      L(c, '6,7:7,8', K);
      c.set(6, 7, C.white);
      L(c, '9,6:11,13 10,14:11,14', SM.m);
      L(c, '9,6-9,12', SM.l);
      L(c, '4,2:5,3 7,2:8,3', BOW);
      c.set(6, 3, dark(BOW));
      if (yap) {
        L(c, '2,10:4,12', MOUTH);
        c.set(3, 11, TONGUE);
      }
    };
    const pekeFront = (c, yap) => {
      ball(c, 2, 7, 24, 28, CR, -0.25);
      L(c, '5,13-4,18 8,14-7,18 11,15-11,18 15,15-15,18 18,14-19,18 21,13-22,18', CR.d);
      L(c, '4,5:7,13 19,5:22,13', SM.m);
      L(c, '4,5-4,12 19,5-19,12', SM.l);
      ball(c, 6, 3, 20, 14, CR);
      L(c, '10,7~16,13', BK);
      L(c, '8,6:10,8 16,6:18,8', hex('#1a1418'));
      L(c, '9,6 17,6', C.white);
      L(c, '12,9:14,9', hex('#4a4552'));
      if (yap) {
        L(c, '12,10:14,12', MOUTH);
        c.set(13, 12, TONGUE);
        L(c, '14,2:16,3 18,3:20,4', BOW);
        c.set(17, 3, dark(BOW));
      } else {
        L(c, '12,11-14,11', hex('#4a4552'));
        L(c, '10,2:12,3 14,2:16,3', BOW);
        c.set(13, 3, dark(BOW));
      }
    };
    add('pekingese-lapdog', {
      res: 3,
      w: 27,
      h: 21,
      need: 'side used sideUsed',
      u: [27, 24],
      su: [27, 24],
      f(c, used) {
        if (used) {
          L(c, '14,16:24,21', CR.d); // the hind end still on the floor
          L(c, '16,17-16,21 19,17-19,21 22,17-22,21', CR.dd);
          L(c, '6,18:8,20 10,18:12,20', CR.d);
        }
        pekeSide(c, used);
      },
      s(c, used) {
        if (used) {
          L(c, '5,17:21,21', SM.d);
          L(c, '8,18:11,20 15,18:18,20', CR.m);
          L(c, '8,20:11,20 15,20:18,20', CR.d);
        }
        pekeFront(c, used);
        if (used) crop(c, 2), c.clearRect(0, 19, 4, 23), c.clearRect(22, 19, 26, 23);
      },
    });
  }

  /* ---------- cats ---------- */
  {
    const G = P(hex('#77747a')),
      ST = hex('#4c4a54'),
      BELLY = hex('#b8b4a8'),
      GREEN = hex('#7fa05a'),
      RED = hex('#8a3a34'),
      BR = C.brass;
    const BP = P(BELLY);
    add('tabby-cat-mackerel-grey', {
      res: 3,
      w: 33,
      h: 30,
      need: 'side used sideUsed',
      sw: 36,
      sh: 30,
      u: [33, 24],
      su: [45, 30],
      f(c, used) {
        if (used) {
          stroke(c, '26,12 28,8 27,3', 2, G.m); // the tail twitching
          on(c, '27,10:29,10 28,6:29,6', ST);
          ball(c, 4, 9, 28, 21, G);
          ball(c, 4, 5, 13, 15, G); // shoulders up
          ball(c, 19, 5, 28, 15, G);
          on(c, '6,7-8,6 5,10-8,9 5,13-7,12 23,6-26,7 23,9-27,10 25,12-27,13', ST);
          L(c, '11,18:21,21', G.dd);
          catHead(c, 16, 13, G, { eye: GREEN, huge: true, muz: BELLY });
          on(c, '14,8-14,9 16,7-16,9 18,8-18,9', ST);
          L(c, '6,19:12,21 20,19:26,21', G.l);
          L(c, '8,21 10,21 22,21 24,21', G.dd);
          return;
        }
        ball(c, 8, 12, 24, 29, G);
        L(c, '12,15~20,26', BELLY);
        on(c, '8,18-11,17 8,21-11,20 9,24-10,23 21,17-24,18 21,20-24,21 22,23-24,24', ST);
        L(c, '12,19:15,25 17,19:20,25', G.l);
        L(c, '16,19-16,25', G.dd);
        L(c, '12,21-15,21 17,22-20,22', ST);
        stroke(c, '24,21 24,25 9,25', 3, G.m); // tail round the paws
        L(c, '9,25-26,25', G.l);
        L(c, '13,25-13,27 17,25-17,27 21,25-21,27 25,22-26,22', ST);
        L(c, '8,25:10,27', ST);
        catHead(c, 16, 9, G, { eye: GREEN, muz: BELLY });
        on(c, '14,4-14,5 16,3-16,5 18,4-18,5 9,11-10,11 22,11-23,11', ST);
        L(c, '11,16-21,16', RED);
        L(c, '13,17 19,17', dark(RED));
        L(c, '16,17:17,18', BR);
        c.set(17, 18, dark(BR));
      },
      s(c, used) {
        if (used) {
          stroke(c, '33,10 38,6 40,3', 3, G.m); // pouncing
          on(c, '36,7:38,7 40,4:42,4', ST);
          stroke(c, '30,14 35,20 38,24', 3, G.d);
          L(c, '38,25:42,27', G.m);
          stroke(c, '27,15 31,21 33,25', 3, G.m);
          ball(c, 13, 7, 35, 18, G);
          on(c, '19,7-18,12 23,7-22,13 27,7-26,13 31,8-30,13', ST);
          on(c, '16,17:30,18 18,16:26,16', BELLY);
          stroke(c, '15,13 9,19 6,23', 3, G.m);
          stroke(c, '18,15 13,21 11,24', 3, G.d);
          L(c, '3,24:7,26', G.l);
          L(c, '3,26 5,26', K);
          catHeadSide(c, 5, 5, G, { eye: GREEN, huge: true, muz: BP });
          on(c, '10,5-12,7 12,5-14,7', ST);
          return;
        }
        stroke(c, '26,25 31,25 31,22', 3, G.m); // tail on the ground
        on(c, '28,25:28,27 31,24:33,24', ST);
        ball(c, 15, 12, 31, 27, G);
        ball(c, 9, 9, 22, 26, G);
        L(c, '11,14~14,24', BELLY);
        on(c, '20,13-22,18 24,13-26,19 28,16-29,21 17,11-18,15', ST);
        L(c, '14,20:15,27', G.d);
        L(c, '10,18:13,27', G.m);
        L(c, '10,18-10,26', G.l);
        L(c, '8,26:13,27', G.l);
        L(c, '10,21-13,21 10,23-13,23', ST);
        L(c, '17,25:24,27', G.m);
        L(c, '17,25-23,25', G.l);
        catHeadSide(c, 5, 5, G, { eye: GREEN, muz: BP });
        on(c, '10,5-12,7 12,5-14,7 11,10-14,10', ST);
        L(c, '11,15-16,13', RED);
        L(c, '11,16:12,17', BR);
      },
    });

    const CR = P(hex('#d2c6a6')),
      N = P(hex('#4a3428')),
      BLUE = hex('#5a90c8');
    const mask = (cx, cy) => (c) => {
      L(c, `${cx - 4},${cy - 3}~${cx + 4},${cy + 5}`, N.m);
      L(c, `${cx - 2},${cy + 1}~${cx + 2},${cy + 5}`, N.d);
    };
    add('siamese-cat-cream', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      u: [27, 39],
      su: [36, 30],
      f(c, used) {
        const cx = used ? 13 : 16,
          b = c.h - 3;
        L(c, `${cx + 6},${b - 9}:${cx + 8},${b}`, N.m); // the tail straight down behind
        ball(c, cx - 7, b - 18, cx + 7, b + 3, CR);
        if (used) L(c, `${cx - 4},11:${cx + 4},${b - 14}`, CR.m), L(c, `${cx - 4},11-${cx - 4},${b - 14}`, CR.l);
        L(c, `${cx - 4},${b - 11}:${cx - 1},${b} ${cx + 1},${b - 11}:${cx + 4},${b}`, CR.l);
        L(c, `${cx},${b - 11}-${cx},${b}`, CR.dd);
        L(c, `${cx - 4},${b - 3}:${cx - 1},${b} ${cx + 1},${b - 3}:${cx + 4},${b}`, N.m);
        L(c, `${cx - 4},${b - 3}-${cx - 1},${b - 3}`, N.l);
        const cy = used ? 9 : 10;
        catHead(c, cx, cy, CR, { rx: 6, ear: 6, earCol: N, eye: BLUE, cross: true, mask: mask(cx, cy), nose: N.dd, lip: N.dd, shut: used, lid: BLUE, open: used ? 4 : 0, eyeX: 2 });
        c.clear(cx - 6, cy + 3);
        c.clear(cx + 6, cy + 3);
      },
      s(c, used) {
        if (used) {
          L(c, '28,2:30,13', N.m); // rubbing along something, tail up
          L(c, '28,2-28,12', N.l);
          L(c, '14,17:15,27 24,17:25,27', CR.dd);
          ball(c, 9, 7, 30, 19, CR);
          L(c, '11,16:13,27 27,16:29,27', CR.m);
          L(c, '11,16-11,26 27,16-27,26', CR.l);
          L(c, '10,25:13,27 26,25:29,27 14,25:15,27 24,25:25,27', N.m);
          catHeadSide(c, 4, 9, CR, { earCol: N, muz: N, shut: true, lid: BLUE, nose: N.dd });
          on(c, '6,12~11,17', N.m);
          c.row(13, 7, 9, BLUE);
          return;
        }
        stroke(c, '27,28 30,28 31,25 29,23', 2, N.m); // tail curled round
        ball(c, 14, 14, 29, 30, CR);
        ball(c, 9, 9, 20, 29, CR);
        L(c, '13,22:14,30', CR.d);
        L(c, '9,20:12,30', CR.m);
        L(c, '9,20-9,29', CR.l);
        L(c, '7,28:12,30 13,28:14,30', N.m);
        L(c, '16,28:23,30', N.m);
        L(c, '16,28-22,28', N.l);
        ball(c, 8, 8, 15, 16, CR);
        catHeadSide(c, 4, 4, CR, { earCol: N, muz: N, eye: BLUE, nose: N.dd });
        on(c, '5,7~10,12', N.m);
        L(c, '7,7:8,8', BLUE);
        c.col(7, 7, 8, K);
      },
    });

    const B = BLACKFUR,
      GI = P(hex('#b0682e')),
      CRM = hex('#c8b890'),
      YEL = hex('#c8b040');
    add('tortoiseshell-cat-washing', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      su: [42, 27],
      f(c, used) {
        L(c, '24,22:33,24', B.m); // tail
        L(c, '24,22-32,22', B.l);
        L(c, '29,22:30,24', GI.m);
        L(c, '3,21:11,24', B.m); // the other hind leg
        L(c, '3,21:5,24', CRM);
        ball(c, 8, 10, 27, 24, B);
        on(c, '10,14~15,19 20,18~25,23', GI.m);
        on(c, '11,14-14,14', GI.l);
        on(c, '14,17~21,23', CRM);
        stroke(c, '22,18 26,10 28,4', 4, B.m); // a hind leg in the air
        L(c, '22,18-28,4', B.l);
        L(c, '26,9:28,11', GI.m);
        L(c, '28,2:31,5', CRM);
        L(c, '29,2 31,2', B.dd);
        const blaze = (cx, cy) => on(c, `${cx},${cy - 6}:${cx + 2},${cy} ${cx + 3},${cy - 5}:${cx + 4},${cy - 3}`, GI.m);
        if (used) {
          catHead(c, 13, 9, B, { eye: YEL, huge: true, muz: CRM, mask: () => blaze(13, 9) });
        } else {
          catHead(c, 16, 13, B, { shut: true, lid: YEL, muz: CRM, mask: () => blaze(16, 13) });
          L(c, '16,17:17,19', TONGUE);
        }
      },
      s(c, used) {
        if (used) {
          L(c, '33,9-38,12 33,10-38,13 33,11-38,14', B.m); // staring, one paw raised
          L(c, '37,12:39,14', GI.m);
          L(c, '18,17:19,24 28,17:29,24', B.dd);
          ball(c, 13, 7, 35, 18, B);
          on(c, '16,8~22,13 26,11~32,17', GI.m);
          on(c, '21,13~26,18', CRM);
          L(c, '31,16:33,24', B.m);
          L(c, '31,16-31,23', B.l);
          L(c, '30,23:33,24', CRM);
          stroke(c, '15,15 12,19 10,19', 3, B.m);
          L(c, '8,19:10,21', CRM);
          catHeadSide(c, 4, 4, B, { eye: YEL, huge: true, muz: P(CRM) });
          on(c, '8,4:10,8', GI.m);
          return;
        }
        stroke(c, '26,22 31,22 31,19', 3, B.m);
        on(c, '29,22:30,24', GI.m);
        ball(c, 15, 10, 31, 24, B);
        ball(c, 10, 8, 22, 23, B);
        on(c, '20,11~26,16 12,15~16,20', GI.m);
        on(c, '24,17~29,22', CRM);
        L(c, '14,18:16,24', B.d);
        L(c, '17,22:25,24', B.m);
        L(c, '17,22-24,22', B.l);
        L(c, '13,23:16,24', CRM);
        catHeadSide(c, 6, 4, B, { shut: true, lid: YEL, muz: P(CRM) });
        on(c, '10,4:12,8', GI.m);
        stroke(c, '11,17 7,13 7,9', 3, B.m); // licking a paw
        L(c, '6,8:9,10', CRM);
        L(c, '5,11:6,12', TONGUE);
      },
    });

    const SK = P(hex('#b89a94')),
      LEM = hex('#d8d060'),
      EARP = hex('#c08080');
    add('sphynx-cat-hairless', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 39,
      sh: 33,
      u: [33, 36],
      su: [48, 24],
      f(c, used) {
        const o = c.h - 33,
          b = c.h - 3;
        stroke(c, `23,${b - 3} 28,${b - 1} 29,${b - 4}`, 2, SK.m); // whip tail
        ball(c, 7, 14 + o, 25, 27 + o, SK); // hunched shoulders
        ball(c, 9, 18 + o, 23, 35 + o, SK);
        L(c, `13,${b - 9}:15,${b} 17,${b - 9}:19,${b}`, SK.l);
        L(c, `16,${b - 9}-16,${b}`, SK.dd);
        L(c, `13,${b}-15,${b} 17,${b}-19,${b}`, SK.d);
        on(c, `10,${17 + o}-13,${19 + o} 22,${17 + o}-19,${19 + o} 9,${20 + o}-11,${22 + o} 23,${20 + o}-21,${22 + o} 14,${20 + o}-18,${20 + o} 10,${b - 4}-11,${b - 2} 22,${b - 4}-21,${b - 2}`, SK.d);
        const cy = used ? 12 : 10;
        catHead(c, 16, cy, SK, { rx: 6, ear: used ? 9 : 8, earW: 5, earOut: 3, inner: EARP, eye: LEM, huge: used, open: used ? 4 : 0, nose: EARP });
        on(c, `13,${cy - 5}-19,${cy - 5} 14,${cy - 4}-18,${cy - 4}`, SK.d);
        if (used) on(c, `10,${cy + 2}-11,${cy + 4} 22,${cy + 2}-21,${cy + 4} 12,${cy + 6}-20,${cy + 6}`, SK.dd);
      },
      s(c, used) {
        if (used) {
          L(c, '38,11-45,14 38,12-45,15', SK.m); // slinking low
          L(c, '17,14:18,19 31,14:32,19', SK.dd);
          ball(c, 12, 8, 39, 17, SK);
          ball(c, 14, 4, 21, 12, SK); // shoulder blades rolling
          ball(c, 20, 5, 26, 12, SK);
          on(c, '21,5-21,11 26,9-27,14 30,9-31,14 34,10-35,14', SK.d);
          stroke(c, '13,13 10,17 8,20', 2, SK.m);
          L(c, '6,20:9,21', SK.l);
          stroke(c, '34,13 37,17 36,20', 2, SK.m);
          L(c, '34,20:37,21', SK.l);
          L(c, '15,20:18,21 29,20:32,21', SK.d);
          catHeadSide(c, 4, 7, SK, { ear: 5, earOut: 2, inner: EARP, eye: LEM, nose: EARP });
          on(c, '9,8-12,8 13,11-13,15', SK.d);
          return;
        }
        stroke(c, '31,13 35,12 36,8 34,6', 2, SK.m); // tail curled up
        L(c, '17,18:18,30 27,18:28,30', SK.dd);
        ball(c, 12, 11, 33, 21, SK);
        ball(c, 10, 9, 19, 20, SK);
        on(c, '19,13-18,18 22,13-21,19 25,13-24,19 28,14-27,18', SK.d); // ribs
        on(c, '13,11-15,15 31,14-30,18', SK.d);
        L(c, '13,18:15,30 30,18:32,30', SK.m);
        L(c, '13,18-13,29 30,18-30,29', SK.l);
        L(c, '11,29:15,30 28,29:32,30 16,29:18,30 25,29:28,30', SK.l);
        L(c, '30,18:33,22', SK.m);
        on(c, '13,23-15,23 30,24-32,24', SK.d);
        ball(c, 9, 8, 15, 15, SK);
        catHeadSide(c, 4, 6, SK, { ear: 5, earOut: 2, inner: EARP, eye: LEM, nose: EARP });
        on(c, '9,7-12,7 13,10-13,14 11,15-14,16', SK.d);
      },
    });
  }

  /* ---------- cage pets ---------- */
  {
    const GR = P(hex('#6f9a4e')),
      YE = P(hex('#cdbb52')),
      CERE = hex('#5a80a8'),
      BEAK = hex('#b8a070'),
      TL = P(hex('#3f6080')),
      WD = P(C.woodPale),
      BAR = hex('#34303a'),
      FOOT = hex('#a88a84');
    const budgieFront = (c, puff) => {
      L(c, '9,20:10,25', TL.m);
      L(c, '9,20-9,25', TL.l);
      if (puff) {
        c.poly([[5, 9], [0, 13], [1, 19], [6, 17]], GR.d); // wings a little out
        c.poly([[14, 9], [19, 13], [18, 19], [13, 17]], GR.dd);
        L(c, '1,14-4,12 1,16-4,14 2,18-5,16 18,14-15,12 18,16-15,14 17,18-14,16', BAR);
        ball(c, 3, 7, 16, 21, GR);
        L(c, '6,13 8,15 11,15 13,13 9,17 6,17 12,18', GR.l);
      } else {
        ball(c, 5, 8, 14, 21, GR);
        L(c, '4,11:5,19 14,11:15,19', GR.d);
        L(c, '4,12 5,14 4,16 5,18 15,12 14,14 15,16 14,18', BAR);
      }
      const hy = puff ? -1 : 0;
      ball(c, 5, 2 + hy, 14, 11 + hy, YE);
      L(c, `7,${6 + hy} 12,${6 + hy}`, K);
      L(c, `9,${6 + hy}:10,${6 + hy}`, CERE);
      L(c, `9,${7 + hy}:10,${8 + hy}`, BEAK);
      c.set(10, 8 + hy, dark(BEAK));
      if (puff) L(c, '9,8:10,8', MOUTH), L(c, '9,9:10,9', dark(BEAK));
      L(c, `6,${10 + hy} 8,${11 + hy} 11,${11 + hy} 13,${10 + hy}`, BAR);
      L(c, '2,21:17,23', WD.m); // the dowel
      L(c, '2,21-17,21', WD.l);
      L(c, '2,23-17,23', WD.d);
      L(c, '7,20:8,21 11,20:12,21', FOOT);
      L(c, '7,22 12,22', dark(FOOT));
    };
    const budgieSide = (c) => {
      c.poly([[13, 17], [17, 16], [20, 29], [18, 29]], TL.m); // the long tail
      L(c, '14,18-18,28', TL.l);
      ball(c, 7, 8, 18, 22, GR);
      ball(c, 10, 10, 18, 21, P(GR.d));
      L(c, '11,12-16,11 11,14-17,13 12,16-17,15 13,18-17,17', BAR);
      L(c, '12,13 14,12 13,15 15,14 14,17 16,16', YE.m);
      ball(c, 5, 2, 14, 11, YE);
      on(c, '10,3-13,4 11,5-13,6 11,7-14,8', BAR);
      c.set(8, 5, K);
      L(c, '5,5:6,5', CERE);
      L(c, '4,6:5,8', BEAK);
      c.set(5, 8, dark(BEAK));
      L(c, '7,9 9,10', BAR);
      c.set(8, 8, hex('#6a5a90'));
      ball(c, 8, 22, 14, 28, WD); // the dowel, end on
      L(c, '10,24:12,26', WD.d);
      c.set(11, 25, WD.dd);
      L(c, '9,21:12,22', FOOT);
      L(c, '9,22 11,22', dark(FOOT));
    };
    add('budgerigar-green', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 24,
      sh: 32,
      u: [28, 28],
      f(c, used) {
        if (!used) return budgieFront(c);
        L(c, '2,21:25,23', WD.m);
        L(c, '2,21-25,21', WD.l);
        L(c, '2,23-25,23', WD.d);
        put(c, 20, 28, (t) => budgieFront(t, true), 4, 0);
      },
      s: (c, used) => (used ? vflip(c, 24, 32, budgieSide, 0, 0) : budgieSide(c)),
    });

    const W = P(hex('#d6d0c0')),
      H = P(hex('#5a5862')),
      RE = hex('#b84a44'),
      PK = P(PINK);
    const ratFront = (c, sniff) => {
      const b = c.h - 3;
      L(c, `15,${b}-18,${b} 18,${b - 1}-18,${b - 4}`, PINK);
      ball(c, 5, b - (sniff ? 13 : 10), 15, b + 1, W);
      L(c, `5,${b - 1}:8,${b} 12,${b - 1}:15,${b}`, PINK);
      L(c, `7,${b} 14,${b}`, PK.d);
      if (sniff) ball(c, 2, 7, 6, 11, PK), ball(c, 14, 7, 18, 11, PK), L(c, '4,9 16,9', PK.d);
      else ball(c, 3, 2, 7, 6, PK), ball(c, 13, 2, 17, 6, PK), L(c, '5,4 15,4', PK.d);
      L(c, '6,10~14,14', H.d);
      ball(c, 5, 3, 15, 12, H);
      L(c, '8,7 12,7', RE);
      if (sniff) {
        L(c, '9,2:11,5', H.l); // nose up
        L(c, '10,2:10,3', PINK);
        L(c, '9,15:11,16', PINK);
      } else {
        L(c, '9,8:11,10', H.l);
        c.set(10, 10, PINK);
        c.set(10, 11, H.dd);
        L(c, '9,13:11,14', PINK); // hands together
        c.set(10, 14, PK.d);
      }
    };
    add('rat-hooded-pet', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      sh: 21,
      u: [24, 21],
      su: [21, 24],
      f(c, used) {
        if (used) {
          L(c, '18,18-21,18 21,17-21,13', PINK); // sitting up, washing its face
          ball(c, 9, 7, 19, 20, W);
          on(c, '9,7:14,11 16,8:18,9 17,10:19,14', H.m);
          L(c, '8,17:13,18', PINK);
          c.set(9, 18, PK.d);
          ball(c, 6, 3, 14, 10, H);
          ball(c, 11, 2, 14, 5, PK);
          L(c, '8,6-9,6', H.dd);
          stroke(c, '10,11 7,9', 2, W.l);
          L(c, '4,6:6,9', PINK);
          c.set(5, 8, PK.d);
          return;
        }
        L(c, '19,10-23,10 24,9-24,6 20,11-22,11', PINK);
        ball(c, 8, 4, 21, 14, W);
        on(c, '8,4:12,8 13,4:18,4 13,5:16,5', H.m);
        ball(c, 4, 5, 11, 12, H);
        c.poly([[2, 10], [5, 7], [7, 12], [2, 12]], H.m);
        L(c, '2,10:2,11', PINK);
        c.set(6, 8, RE);
        ball(c, 8, 2, 11, 6, PK);
        c.set(9, 4, PK.d);
        L(c, '8,12:10,12 17,12:19,12', PINK);
      },
      s: (c, used) => ratFront(c, used),
      after(c, view) {
        if (view === 'sideUsed') L(c, '8,4-4,2 8,5-3,5 12,4-16,2 12,5-17,5', C.bone);
        if (view === 'front') L(c, '1,8-3,9 1,12-3,11', C.bone);
      },
    });

    const mouseFront = (c, nibble) => {
      L(c, '14,17-17,17 17,16-17,13', PINK);
      ball(c, 5, 8, 14, 19, W);
      ball(c, 2, 2, 7, 7, PK);
      ball(c, 12, 2, 17, 7, PK);
      L(c, '4,4:5,5 14,4:15,5', lite(PINK));
      ball(c, 5, 4, 14, 12, W);
      L(c, '7,8 12,8', RE);
      L(c, '9,10:10,10', PINK);
      L(c, '5,16:8,17 11,16:14,17', PINK);
      L(c, '7,17 13,17', PK.d);
      if (nibble) {
        L(c, '9,11:10,13', C.straw);
        c.set(9, 11, lite(C.straw));
        L(c, '8,12:8,13 11,12:11,13', PINK);
      } else L(c, '7,12:8,13 11,12:12,13', PINK);
    };
    add('mouse-white-pet', {
      res: 4,
      w: 24,
      h: 16,
      need: 'side used sideUsed',
      sw: 20,
      sh: 20,
      u: [32, 16],
      f(c, used) {
        if (used) {
          L(c, '22,7-29,6 22,8-27,8', PINK); // running
          ball(c, 9, 4, 23, 12, W);
          ball(c, 3, 5, 12, 11, W);
          c.poly([[2, 9], [5, 6], [6, 11], [2, 10]], W.m);
          ball(c, 9, 2, 14, 6, PK);
          L(c, '11,3:12,4', lite(PINK));
          c.set(6, 7, RE);
          c.set(2, 9, PINK);
          L(c, '5,12-8,11 4,13 20,12-24,13 25,13', PINK);
          L(c, '11,13 14,13 17,13', W.d);
          return;
        }
        L(c, '18,11-21,10 21,9-21,5 20,4', PINK);
        ball(c, 8, 5, 19, 15, W);
        ball(c, 3, 6, 11, 13, W);
        c.poly([[2, 11], [5, 8], [6, 13], [2, 12]], W.m);
        c.set(2, 11, PINK);
        c.set(6, 9, RE);
        ball(c, 7, 2, 12, 7, PK);
        L(c, '9,4:10,5', lite(PINK));
        L(c, '7,13:9,13 15,13:18,13', PINK);
      },
      s: (c, used) => mouseFront(c, used),
    });

    const SH = P(hex('#6e5234')),
      GO = hex('#a8904e'),
      SKN = P(hex('#7c7a70'));
    add('tortoise-garden-domed', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      sh: 15,
      f(c, used) {
        L(c, '12,10:14,12 17,10:18,12', SKN.dd);
        L(c, '23,9:24,10', SKN.m);
        L(c, '4,6:8,8', SKN.m); // the neck stretched out
        L(c, '7,6 7,8', SKN.d);
        ball(c, 2, 4, 6, 8, SKN);
        c.set(3, 6, K);
        L(c, '2,8-4,8', SKN.dd);
        put(c, 27, 11, (t) => ball(t, 7, 2, 23, 18, SH), 0, 0);
        on(c, '10,5:12,7 14,3:17,6 19,5:21,7', GO);
        on(c, '10,5 14,3 15,3 19,5', lite(GO));
        on(c, '13,3-13,9 18,3-18,9 8,8-22,8', SH.dd);
        L(c, '15,4 16,4 16,5 15,6 16,6', C.white); // the number painted on
        L(c, '7,10:23,10', SH.d);
        L(c, '9,10 12,10 15,10 18,10 21,10', GO);
        L(c, '8,10:10,11 7,11:8,11', SKN.m); // a foreleg raised
        L(c, '19,11:21,12', SKN.m);
        L(c, '19,12 21,12', SKN.dd);
        if (used) {
          L(c, '3,9:5,9', SKN.d); // chewing a dandelion leaf
          L(c, '2,8:4,8', MOUTH);
          L(c, '2,9:3,12 4,11', C.leafLight);
          L(c, '2,10 3,12', C.leaf);
        }
      },
      s(c, used) {
        put(c, 21, 11, (t) => ball(t, 3, 2, 17, 20, SH), 0, 0);
        on(c, '8,3:12,6 4,6:6,8 14,6:16,8', GO);
        on(c, '8,3:10,3 4,6 14,6', lite(GO));
        on(c, '7,2-7,9 13,2-13,9 3,5-7,5 13,5-17,5 7,7-13,7', SH.dd);
        L(c, '3,10:17,10', SH.d);
        L(c, '5,10 8,10 12,10 15,10', GO);
        L(c, '3,9:6,12 14,9:17,12', SKN.m);
        L(c, '3,9-3,12 14,9-14,12', SKN.l);
        L(c, '3,12 5,12 15,12 17,12', SKN.dd);
        if (used) {
          L(c, '8,7:12,11', C.night); // pulled in
          L(c, '9,9 11,9', C.bone);
        } else {
          L(c, '9,10:11,12', SKN.d);
          ball(c, 8, 6, 12, 11, SKN);
          L(c, '9,8 11,8', K);
          L(c, '9,10-11,10', SKN.dd);
        }
      },
    });

    const RG = P(hex('#807c7e')),
      WN = hex('#d6d0c0'),
      CAR = P(hex('#b8703a'));
    const lopHead = (c) => {
      ball(c, 3, 5, 15, 17, RG);
      L(c, '2,10:4,13', WN);
      c.set(2, 11, PINK);
      L(c, '3,14-5,14', RG.dd);
      L(c, '6,9:7,10', K);
      c.set(6, 9, C.white);
      L(c, '10,6:13,19 11,20:12,21', RG.d); // the ear hanging past the chin
      L(c, '10,6-10,18', RG.m);
      L(c, '13,7-13,19', RG.dd);
      L(c, '9,5:13,5', RG.l);
    };
    const lopBody = (c) => {
      ball(c, 26, 16, 30, 21, P(RG.l));
      ball(c, 9, 6, 29, 26, RG);
      L(c, '18,21:27,24', RG.m);
      L(c, '18,21-26,21', RG.l);
      L(c, '18,24-27,24', RG.d);
      L(c, '9,21:13,24', RG.l);
      L(c, '11,22-11,24 9,24-13,24', RG.d);
      L(c, '20,10-24,7', C.straw);
    };
    const lopFront = (c, thump) => {
      ball(c, 4, 10, 22, 27, RG);
      L(c, '9,21:12,24 14,21:17,24', RG.l);
      L(c, '9,24:12,24 14,24:17,24 13,21:13,24', RG.d);
      if (!thump) {
        L(c, '3,5:5,5 2,6:5,18 3,19:4,20', RG.d);
        L(c, '2,7-2,17 3,5-3,6', RG.m);
        L(c, '21,5:23,5 21,6:24,18 22,19:23,20', RG.dd);
        L(c, '21,6-21,18', RG.d);
        L(c, '4,8-4,17 22,8-22,17', dark(PINK));
      }
      ball(c, 6, 3, 20, 15, RG);
      L(c, '9,8:10,9 16,8:17,9', K);
      L(c, '9,8 16,8', C.white);
      L(c, '11,9~15,13', WN);
      c.set(13, 10, PINK);
      L(c, '13,11-13,12 12,13 14,13', RG.dd);
      L(c, '17,18-20,16', C.straw);
    };
    add('rabbit-lop-eared-grey', {
      res: 3,
      w: 33,
      h: 27,
      need: 'side used sideUsed',
      sw: 27,
      sh: 27,
      u: [42, 27],
      su: [33, 33],
      f(c, used) {
        if (!used) return lopBody(c), lopHead(c);
        put(c, 33, 27, lopBody, 9, 0);
        L(c, '2,18:4,21 3,17 5,19', C.leafLight); // a carrot held down
        L(c, '3,20 4,18', C.leaf);
        L(c, '5,20:9,24 10,21:14,24 15,22:18,24', CAR.m);
        L(c, '5,20-9,20 10,21-14,21', CAR.l);
        L(c, '5,24-18,24 8,22 12,23', CAR.d);
        put(c, 20, 24, lopHead, 8, 3);
        L(c, '17,22:22,24', RG.l);
        L(c, '19,23-19,24 17,24-22,24', RG.d);
      },
      s(c, used) {
        if (!used) return lopFront(c);
        c.poly([[10, 12], [4, 3], [2, 5], [7, 14]], RG.d); // ears lifted
        c.poly([[22, 12], [28, 3], [30, 5], [25, 14]], RG.dd);
        L(c, '4,5-8,12 28,5-24,12', PINK);
        L(c, '23,25:30,27', RG.l); // a hind foot thumping
        L(c, '23,27-30,27', RG.d);
        put(c, 27, 25, (t) => lopFront(t, true), 3, 6);
      },
      after(c, view) {
        if (view === 'sideUsed') L(c, '27,30-30,30 31,28 31,24', C.bone);
      },
    });

    const AX = P(hex('#d0a09c')),
      GIL = hex('#a8504a'),
      GILL = hex('#c8726a');
    const axBody = (c) => {
      c.poly([[17, 6], [22, 4], [24, 3], [24, 6], [21, 10], [17, 10]], AX.m); // tail and its fin
      L(c, '18,6-24,3', AX.l);
      L(c, '19,10-23,7', AX.d);
      ball(c, 6, 5, 19, 11, AX);
      ball(c, 2, 4, 10, 11, AX);
      c.set(4, 7, K);
      L(c, '2,9-5,9 6,8', AX.dd);
      L(c, '8,2-9,5 11,2-11,5 13,3-12,5', GIL);
      L(c, '8,2 11,2 13,3', GILL);
      L(c, '8,11:9,11 15,11:16,11', AX.d);
    };
    add('axolotl-pink-pet', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 33,
      sh: 18,
      u: [27, 21],
      f(c, used) {
        if (used) return tilted(c, 27, 15, axBody, 35, 13, 10);
        axBody(c);
        L(c, '2,12:24,12', C.stone);
        L(c, '4,12 9,12 15,12 21,12', C.stoneLight);
        L(c, '6,12 12,12 18,12 23,12', C.stoneDark);
      },
      s(c, used) {
        L(c, '10,7-4,3 10,8-4,4 10,9-2,9 10,10-2,10 10,11-4,14 10,12-5,15', GIL);
        L(c, '4,3 2,9 4,14 6,3 3,6 3,12 7,14 6,7', GILL);
        ball(c, 9, 5, 16, 15, AX);
        L(c, '8,14:10,15', AX.d);
        c.mirror();
        ball(c, 9, 5, 23, 15, AX);
        L(c, '8,14:10,15 22,14:24,15', AX.d);
        L(c, '12,9 20,9', K);
        if (used) {
          L(c, '12,10~20,14', MOUTH);
          L(c, '14,12~18,14', dark(MOUTH));
        } else L(c, '12,12-20,12 11,11 21,11', AX.dd);
      },
    });

    const TB = BLACKFUR,
      OR = hex('#b0582e'),
      EYE = hex('#8a8690');
    const leg = (c, s, dy = 0) => {
      const pts = s.split(' ').map((p) => p.split(',').map(Number));
      stroke(c, pts.map(([x, y]) => `${x},${y + dy}`).join(' '), 2, TB.l);
      c.rect(pts[1][0], pts[1][1] + dy, pts[1][0] + 1, pts[1][1] + dy + 1, OR);
      const mx = Math.round((pts[1][0] + pts[2][0]) / 2),
        my = Math.round((pts[1][1] + pts[2][1]) / 2) + dy;
      c.rect(mx, my, mx + 1, my, OR);
    };
    add('tarantula-pet-redknee', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      u: [30, 21],
      su: [30, 18],
      f(c, used) {
        const o = c.h - 15;
        if (used) {
          leg(c, '11,11 6,6 3,2'); // front legs raised
          leg(c, '12,9 10,4 8,2');
          ball(c, 10, 12, 14, 19, TB);
        } else {
          leg(c, '11,7 4,2 2,10');
          ball(c, 10, 2, 14, 9, TB);
        }
        leg(c, '11,8 6,5 5,10', o);
        leg(c, '11,9 8,8 8,10', o);
        c.mirror();
        used ? ball(c, 10, 12, 19, 19, TB) : ball(c, 10, 2, 19, 9, TB);
        const y = used ? 6 : 5;
        ball(c, 10, y, 19, y + 7, TB, -0.25);
        L(c, `13,${y + 2} 16,${y + 2} 14,${y + 1} 15,${y + 1} 12,${y + 3} 17,${y + 3}`, EYE);
        L(c, `13,${y + 5}:13,${y + 7} 16,${y + 5}:16,${y + 7}`, used ? MOUTH : TB.l);
        L(c, `13,${y + 8} 16,${y + 8}`, used ? C.bone : K);
      },
      s(c, used) {
        const o = c.h - 15;
        ball(c, 15, 3 + o, 27, 12 + o, TB);
        L(c, `18,${4 + o}-23,${4 + o} 17,${6 + o}-19,${5 + o}`, TB.hi);
        ball(c, 7, 5 + o, 16, 11 + o, TB, -0.2);
        leg(c, '9,7 5,2 2,10', o);
        leg(c, '11,7 9,3 6,10', o);
        leg(c, '13,7 15,2 17,10', o);
        if (used) leg(c, '14,9 20,2 25,5'); // a hind leg flicking hairs off
        else leg(c, '14,7 19,2 22,10', o);
        L(c, `8,${6 + o} 9,${6 + o}`, EYE);
        L(c, `6,${9 + o}:7,${10 + o}`, TB.l);
        c.set(6, 11 + o, K);
      },
      after(c, view) {
        if (view === 'sideUsed') L(c, '26,2 28,3 27,5 28,7 25,1', OR);
      },
    });
  }

  /* ---------- birds ---------- */
  {
    const YEL = hex('#c8b040'),
      SPOT = hex('#2a2630'),
      WD = P(C.wood),
      WH = P(hex('#d6d2c4'));
    /** A post or a block to perch on: x0..x1, from y down to the ground. */
    const post = (c, x0, x1, y) => {
      const b = c.h - 3;
      L(c, `${x0},${y}:${x1},${b}`, WD.m);
      L(c, `${x0},${y}-${x0},${b} ${x0},${y}-${x1},${y}`, WD.l);
      L(c, `${x1},${y + 1}-${x1},${b} ${x0 + 2},${y + 3}-${x0 + 2},${b - 1} ${x1 - 2},${y + 2}-${x1 - 2},${b - 2}`, WD.d);
    };

    const CH = P(hex('#a8603a')),
      BG = P(hex('#7c8a98')),
      CB = P(hex('#d2c090'));
    const kHeadSide = (c, x, y) => {
      ball(c, x, y, x + 9, y + 8, BG);
      L(c, `${x + 3},${y + 3}`, K);
      L(c, `${x + 3},${y + 2} ${x + 4},${y + 3}`, YEL);
      L(c, `${x + 3},${y + 5}-${x + 3},${y + 7}`, SPOT);
      L(c, `${x + 1},${y + 6}:${x + 2},${y + 7}`, CB.l);
      L(c, `${x - 1},${y + 4}:${x},${y + 4}`, YEL);
      L(c, `${x - 2},${y + 5}:${x},${y + 5} ${x - 2},${y + 6}`, SPOT);
    };
    const kHeadFront = (c, cx, y) => {
      ball(c, cx - 5, y, cx + 5, y + 9, BG);
      L(c, `${cx - 3},${y + 4} ${cx + 3},${y + 4}`, K);
      L(c, `${cx - 3},${y + 3} ${cx + 3},${y + 3}`, YEL);
      L(c, `${cx - 3},${y + 6}-${cx - 3},${y + 8} ${cx + 3},${y + 6}-${cx + 3},${y + 8}`, SPOT);
      L(c, `${cx - 2},${y + 7}:${cx + 2},${y + 9}`, CB.l);
      L(c, `${cx - 1},${y + 5}:${cx + 1},${y + 5}`, YEL);
      L(c, `${cx},${y + 6}:${cx},${y + 7}`, SPOT);
    };
    const kBreast = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y += 3) for (let x = x0 + ((y - y0) % 2 ? 0 : 1); x <= x1; x += 3) on(c, `${x},${y}:${x},${y + 1}`, CH.d);
    };
    add('kestrel-hovering', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 21,
      sh: 30,
      u: [48, 36],
      su: [39, 30],
      f(c, used) {
        if (used) {
          c.poly([[19, 12], [13, 2], [5, 3], [8, 9], [14, 15]], CH.d); // the far wing
          L(c, '5,3:8,4 6,5:8,6', SPOT);
          c.poly([[27, 20], [37, 23], [40, 32], [31, 33], [25, 26]], BG.m); // the tail fanned
          L(c, '28,22-33,31 31,23-37,31', BG.d);
          c.poly([[37, 27], [40, 31], [31, 32], [30, 29]], SPOT);
          L(c, '31,33-40,32', CB.l);
          ball(c, 17, 11, 31, 25, CB);
          kBreast(c, 18, 15, 26, 23);
          c.poly([[22, 14], [29, 2], [39, 2], [36, 9], [30, 18]], CH.m); // the near wing, beating
          L(c, '24,13-30,3 27,13-34,3', CH.l);
          L(c, '31,2:39,3 34,4:38,5', SPOT);
          L(c, '26,10 29,8 28,12 31,10 30,14 32,6', SPOT);
          kHeadSide(c, 13, 8);
          L(c, '21,25:23,26 25,25:27,26', YEL);
          return;
        }
        L(c, '14,22:18,32', BG.m); // tail
        L(c, '14,22-14,29', BG.l);
        L(c, '14,29:18,31', SPOT);
        L(c, '14,32:18,32', CB.l);
        post(c, 8, 15, 27);
        ball(c, 7, 9, 18, 26, CB);
        kBreast(c, 8, 13, 11, 23);
        ball(c, 11, 10, 19, 25, CH);
        L(c, '13,13 16,12 14,16 17,15 13,19 16,19 15,22 17,22 18,18', SPOT);
        L(c, '16,23:19,26 17,27:18,28', SPOT);
        kHeadSide(c, 7, 2);
        L(c, '9,25:13,26', YEL);
        L(c, '9,27 11,27 13,27', SPOT);
      },
      s(c, used) {
        if (used) {
          c.poly([[15, 10], [5, 2], [2, 5], [4, 13], [13, 18]], CH.m); // plunging, wings half shut
          L(c, '2,5:4,7 3,8:4,10 5,2:6,3', SPOT);
          L(c, '8,7 7,11 10,10 11,14', SPOT);
          L(c, '14,22:16,25', YEL);
          L(c, '13,26-13,27 15,26-15,27 17,26-17,27', SPOT);
          c.mirror();
          ball(c, 13, 7, 25, 23, CB);
          kBreast(c, 14, 14, 23, 20);
          kHeadFront(c, 19, 3);
          L(c, '14,22:17,25 21,22:24,25', YEL);
          L(c, '14,22-17,22 21,22-24,22', lite(YEL));
          return;
        }
        L(c, '9,22:11,27', BG.m);
        L(c, '9,25:11,26', SPOT);
        ball(c, 4, 9, 16, 25, CB);
        kBreast(c, 6, 13, 14, 22);
        L(c, '3,11:5,22 4,23:5,24', CH.m);
        L(c, '15,11:17,22 15,23:16,24', CH.d);
        L(c, '4,13 5,16 4,19 16,13 15,16 16,19', SPOT);
        kHeadFront(c, 10, 2);
        L(c, '6,25:8,27 12,25:14,27', YEL);
        L(c, '6,27 8,27 12,27 14,27', SPOT);
      },
    });

    const BL = P(hex('#3a78a8'), { hi: hex('#7ac0d8') }),
      OR = P(hex('#c0703a')),
      BEAK = hex('#2a2630'),
      FRED = hex('#a8504a');
    const kfSide = (c, bare) => {
      L(c, '18,10:20,11', BL.d);
      ball(c, 9, 4, 18, 13, OR);
      ball(c, 11, 4, 19, 11, BL);
      L(c, '13,6 15,5 16,8 14,9', BL.hi);
      ball(c, 6, 2, 14, 9, BL);
      L(c, '8,2 10,3 12,2 11,5 13,4', BL.hi);
      L(c, '9,6:10,7', OR.m);
      L(c, '8,8:10,9 11,6:11,7', WH.m);
      c.set(8, 4, K);
      L(c, '3,5:6,6 2,6', BEAK);
      if (!bare) L(c, '11,12:12,13', FRED);
    };
    const kfFront = (c) => {
      L(c, '2,17:12,18', WD.m);
      L(c, '2,17-12,17', WD.l);
      ball(c, 3, 7, 11, 17, OR);
      L(c, '2,9:3,15', BL.m);
      L(c, '11,9:12,15', BL.d);
      L(c, '5,9:9,10', WH.m);
      ball(c, 3, 2, 11, 9, BL);
      L(c, '5,2 8,3 4,4 10,4', BL.hi);
      L(c, '5,5 9,5', K);
      L(c, '4,7 10,7', OR.m);
      L(c, '6,6:8,6 7,7:7,9', BEAK);
      c.set(7, 6, hex('#4a4552'));
      L(c, '5,16:6,17 8,16:9,17', FRED);
    };
    add('kingfisher-blue', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 15,
      sh: 21,
      u: [24, 27],
      su: [21, 24],
      f(c, used) {
        if (used) return tilted(c, 24, 18, (t) => kfSide(t, true), -75, 12, 13);
        L(c, '2,13:21,14', WD.m); // a stick over the water
        L(c, '2,13-21,13', WD.l);
        L(c, '16,12 5,12', WD.m);
        kfSide(c);
      },
      s(c, used) {
        if (!used) return kfFront(c);
        put(c, 15, 21, kfFront, 3, 3);
        L(c, '4,10:15,12 3,11 16,9:17,13', C.steel); // a small fish
        L(c, '4,10-14,10', lite(C.steel));
        L(c, '5,12-13,12 16,11', C.slate);
        c.set(5, 11, K);
      },
      after(c, view) {
        if (view === 'front') L(c, '3,16-8,16 12,16-15,16 18,16-20,16', C.glass);
        if (view === 'used') L(c, '15,2-14,5 18,4-17,7', BL.hi);
      },
    });

    const SO = P(hex('#34323a'), { l: hex('#4c4a56'), hi: hex('#625c6c'), d: hex('#26242c'), dd: hex('#1a181f') }),
      OLV = hex('#4a4238'),
      SHLD = hex('#b3342c'),
      GRN = hex('#7c8a48');
    const mhFront = (c, call) => {
      const o = c.h - 24;
      ball(c, 4, 8 + o, 16, 20 + o, SO);
      L(c, `5,${15 + o}:6,${15 + o} 14,${15 + o}:15,${15 + o}`, WH.m);
      L(c, `7,${20 + o}:8,${21 + o} 12,${20 + o}:13,${21 + o}`, GRN);
      L(c, `4,${21 + o}:9,${21 + o} 11,${21 + o}:16,${21 + o}`, GRN);
      if (call) L(c, '8,8:12,12', SO.m), L(c, '8,8-8,12', SO.l);
      ball(c, 6, 2, 14, 10, SO);
      L(c, '7,5 13,5', SHLD);
      L(c, '9,3:11,5', SHLD);
      c.set(9, 3, lite(SHLD));
      if (call) {
        L(c, '9,6:11,6', SHLD);
        L(c, '9,7:11,8', hex('#3a1a1c'));
        L(c, '9,9:11,9', YEL);
      } else {
        L(c, '9,6:11,7', SHLD);
        c.set(10, 8, YEL);
      }
    };
    const mhHead = (c, x, y) => {
      ball(c, x, y, x + 6, y + 6, SO);
      L(c, `${x},${y + 1}:${x + 1},${y + 3}`, SHLD);
      L(c, `${x - 2},${y + 3}:${x - 1},${y + 4}`, SHLD);
      L(c, `${x - 2},${y + 3}:${x - 2},${y + 4}`, YEL);
      c.set(x + 2, y + 2, hex('#c0504a'));
    };
    add('moorhen-red-beak', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      sh: 24,
      u: [39, 24],
      su: [21, 27],
      f(c, used) {
        if (used) {
          L(c, '2,21:36,21', C.water); // pattering across the water
          L(c, '4,21-7,21 15,21-19,21 27,21-31,21', C.glass);
          c.poly([[17, 9], [20, 2], [28, 2], [27, 6], [24, 10]], SO.m);
          L(c, '20,3-27,3 21,5-26,5 21,7-25,7', SO.l);
          L(c, '27,2:28,3', WH.m);
          c.poly([[27, 9], [33, 6], [33, 10], [29, 13]], SO.d);
          L(c, '31,10:32,11', WH.m);
          ball(c, 12, 8, 29, 17, SO);
          on(c, '17,8:26,9', OLV);
          L(c, '15,14-18,14 20,14-23,14', WH.m);
          stroke(c, '13,10 8,6', 3, SO.m);
          mhHead(c, 5, 3);
          stroke(c, '17,16 13,19', 1, GRN);
          stroke(c, '23,16 27,19', 1, GRN);
          L(c, '10,20-14,20 26,20-30,20', GRN);
          L(c, '8,19 16,19 24,19 32,19 34,20', C.white);
          return;
        }
        c.poly([[18, 8], [21, 3], [21, 8], [19, 11]], SO.m); // tail flicked up
        L(c, '20,8:21,9 19,10', WH.m);
        ball(c, 7, 6, 20, 15, SO);
        on(c, '11,6:18,7 13,8:18,8', OLV);
        L(c, '10,12-12,12 14,12-16,12', WH.m);
        L(c, '6,6:9,10', SO.m);
        L(c, '6,6-6,9', SO.l);
        mhHead(c, 4, 2);
        L(c, '11,15-10,17 15,15-16,17 16,17-14,18', GRN);
        L(c, '7,18-12,18 13,18-18,18', GRN);
      },
      s: (c, used) => mhFront(c, used),
    });

    const SL = P(hex('#5c6470')),
      BR = P(hex('#cfc6aa')),
      BARC = hex('#5a5450'),
      HD = P(hex('#8f3a30')),
      JESS = hex('#6b4630'),
      UND = P(hex('#a8a498'));
    const bars = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y += 3) on(c, `${x0 + ((y - y0) % 2)},${y}-${x1 - ((y - y0) % 2)},${y}`, BARC);
      for (let y = y0; y <= y1; y += 3) for (let x = x0 + 2; x <= x1; x += 4) on(c, `${x},${y}`, BR.m);
    };
    const hood = (c, cx, y) => {
      L(c, `${cx - 1},${y - 2}:${cx + 1},${y - 1}`, C.straw); // the tuft
      ball(c, cx - 5, y, cx + 5, y + 9, HD);
      L(c, `${cx - 4},${y + 3}:${cx - 2},${y + 5} ${cx + 2},${y + 3}:${cx + 4},${y + 5}`, HD.l);
      L(c, `${cx},${y}-${cx},${y + 3} ${cx - 4},${y + 6}-${cx - 2},${y + 6} ${cx + 2},${y + 6}-${cx + 4},${y + 6}`, HD.dd);
      L(c, `${cx - 1},${y + 5}:${cx + 1},${y + 6}`, YEL);
      L(c, `${cx - 1},${y + 7}:${cx + 1},${y + 7} ${cx},${y + 8}`, hex('#4a4a55'));
    };
    const bareHead = (c, cx, y) => {
      ball(c, cx - 5, y, cx + 5, y + 9, P(hex('#3e434c')));
      L(c, `${cx - 4},${y + 6}:${cx - 3},${y + 8} ${cx + 3},${y + 6}:${cx + 4},${y + 8} ${cx - 1},${y + 8}:${cx + 1},${y + 9}`, BR.l);
      L(c, `${cx - 3},${y + 3}:${cx - 2},${y + 4} ${cx + 2},${y + 3}:${cx + 3},${y + 4}`, YEL);
      L(c, `${cx - 2},${y + 4} ${cx + 2},${y + 4}`, K);
      L(c, `${cx - 1},${y + 4}:${cx + 1},${y + 4}`, YEL);
      L(c, `${cx - 1},${y + 5}:${cx + 1},${y + 7}`, MOUTH);
      L(c, `${cx - 1},${y + 5}-${cx + 1},${y + 5} ${cx},${y + 8}`, hex('#4a4a55'));
    };
    const block = (c, x0, x1, y) => {
      post(c, x0 + 2, x1 - 2, y + 2);
      L(c, `${x0},${y}:${x1},${y + 2}`, hex('#4a3020'));
      L(c, `${x0},${y}-${x1},${y}`, JESS);
    };
    const falconFront = (c, bate) => {
      L(c, '11,24:15,27', SL.d);
      block(c, 6, 20, 26);
      ball(c, 6, 8, 20, 25, BR);
      bars(c, 8, 13, 18, 23);
      if (!bate) {
        c.poly([[7, 10], [4, 14], [5, 24], [8, 25]], SL.m);
        c.poly([[19, 10], [22, 14], [21, 24], [18, 25]], SL.d);
        L(c, '5,15-6,23 21,15-20,23', SL.dd);
      }
      bate ? bareHead(c, 13, 2) : hood(c, 13, 3);
      L(c, '9,24:12,26 14,24:17,26', YEL);
      L(c, '9,24-12,24 14,24-17,24', lite(YEL));
      L(c, '10,26 12,26 15,26 17,26', SPOT);
      L(c, '9,27-8,30 17,27-18,30', JESS); // jesses and a bell
      L(c, '13,25:13,26', C.brass);
    };
    add('falcon-hooded-perched', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      u: [51, 36],
      su: [45, 42],
      f(c, used) {
        if (!used) return falconFront(c);
        c.poly([[20, 12], [12, 3], [3, 2], [2, 9], [6, 17], [12, 22], [20, 22]], UND.m); // wings beating
        L(c, '3,2:11,3 2,4:4,8', SL.d);
        L(c, '6,5-9,17 9,5-13,19 12,6-16,19 15,9-18,19', UND.d);
        L(c, '4,10-6,12 7,9-8,10 10,11-11,12 13,13-14,14 5,14-7,16', BARC);
        L(c, '2,9-6,17 7,18-12,22', SL.m);
        c.mirror();
        put(c, 27, 36, (t) => falconFront(t, true), 12, 0);
      },
      s(c, used) {
        if (used) {
          block(c, 24, 38, 34); // launching off
          c.poly([[17, 14], [12, 3], [5, 4], [8, 11], [13, 16]], SL.d);
          L(c, '5,4:8,5', SL.dd);
          c.poly([[28, 19], [40, 21], [41, 27], [30, 26]], SL.m);
          L(c, '33,21-33,26 36,21-36,26 39,22-39,26', SL.dd);
          ball(c, 14, 13, 31, 26, BR);
          bars(c, 16, 18, 24, 24);
          c.poly([[20, 15], [26, 2], [38, 2], [37, 9], [30, 18]], SL.m);
          L(c, '23,13-28,3 26,13-32,3 29,13-36,4', SL.l);
          L(c, '30,2:38,3 35,4:37,8', SL.dd);
          ball(c, 9, 10, 18, 19, P(hex('#3e434c')));
          L(c, '10,16:12,18', BR.l);
          L(c, '12,13:13,14', YEL);
          c.set(12, 14, K);
          L(c, '7,14:9,15', YEL);
          L(c, '6,15:8,16 6,17', hex('#4a4a55'));
          L(c, '20,25:21,29 24,25:25,29', YEL);
          L(c, '19,30:22,30 23,30:26,30', YEL);
          L(c, '19,31 21,31 23,31 25,31', SPOT);
          L(c, '22,31-26,33 24,31-29,33', JESS);
          L(c, '27,32:28,33', C.brass);
          return;
        }
        L(c, '15,23:19,32', SL.m); // tail
        L(c, '15,26:19,26 15,29:19,29', SL.dd);
        block(c, 5, 19, 26);
        ball(c, 7, 8, 20, 25, BR);
        bars(c, 8, 13, 12, 23);
        ball(c, 11, 9, 21, 25, SL);
        L(c, '13,13-18,12 13,16-19,15 14,19-19,18 15,22-19,21', SL.dd);
        hood(c, 11, 3);
        L(c, '6,8:8,9', YEL);
        L(c, '5,9:7,10 5,11', hex('#4a4a55'));
        L(c, '9,24:13,26', YEL);
        L(c, '9,26 11,26 13,26', SPOT);
        L(c, '10,27-9,31', JESS);
        L(c, '12,27:12,28', C.brass);
      },
    });
  }

  /* ---------- birds of the fields ---------- */
  {
    const YEL = hex('#c8b040'),
      SPOT = hex('#2a2630'),
      WD = P(C.wood),
      WH = P(hex('#d6d2c4'));
    const LB = BLACKFUR,
      GN = P(hex('#3e6a52'), { hi: hex('#7a6a9a') }),
      LEGP = hex('#c08080');
    const lapFront = (c) => {
      L(c, '8,21-8,24 12,21-12,24 7,24:9,24 11,24:13,24', LEGP);
      ball(c, 4, 9, 16, 21, WH);
      L(c, '3,11:5,19', GN.m);
      L(c, '15,11:17,19', GN.d);
      L(c, '4,13 4,16 16,14', GN.hi);
      L(c, '6,9~14,15', LB.m);
      L(c, '7,10-9,10', LB.l);
      ball(c, 6, 3, 14, 10, WH);
      L(c, '7,3:13,4 9,7:11,9', LB.m);
      L(c, '8,6 12,6', K);
      c.set(10, 7, hex('#625c6c'));
    };
    add('lapwing-crested', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      sh: 27,
      u: [48, 39],
      su: [39, 27],
      f(c, used) {
        if (used) {
          ball(c, 3, 4, 22, 20, LB); // tumbling, seen from below
          L(c, '12,9~23,20', WH.m);
          L(c, '4,10 5,8 7,6', WH.m);
          ball(c, 27, 16, 45, 34, LB);
          L(c, '25,15~36,27', WH.m);
          L(c, '43,28 42,30 40,32', WH.m);
          c.poly([[28, 10], [35, 5], [38, 9], [31, 14]], WH.m);
          c.poly([[33, 6], [35, 5], [38, 9], [36, 10]], LB.m);
          L(c, '28,22-31,24', LEGP);
          ball(c, 17, 11, 30, 25, WH);
          L(c, '16,17~24,25', LB.m);
          ball(c, 12, 19, 20, 27, WH);
          L(c, '13,19:19,20 12,21:13,22', LB.m);
          c.set(15, 22, K);
          L(c, '11,25:12,25 11,27:12,27', SPOT);
          L(c, '12,26', MOUTH);
          return;
        }
        L(c, '14,17-14,20 19,17-19,20', LEGP);
        c.poly([[22, 9], [27, 10], [27, 12], [23, 14]], LB.m);
        L(c, '23,13:25,14', WH.m);
        ball(c, 9, 8, 24, 18, WH);
        ball(c, 11, 7, 25, 14, GN);
        L(c, '14,9 17,8 20,10 22,12', GN.hi);
        L(c, '13,12-22,13', GN.d);
        L(c, '8,9~13,15', LB.m);
        ball(c, 6, 4, 13, 10, WH);
        L(c, '7,4:12,5 11,6:12,7 7,8-9,8', LB.m);
        c.set(9, 6, K);
        L(c, '4,7:5,7', SPOT);
        L(c, '2,20:27,21 2,19:6,19 22,19:27,19', EARTH.m); // the furrow
        L(c, '2,19-6,19 22,19-27,19 9,20-18,20', EARTH.l);
      },
      s(c, used) {
        if (!used) return lapFront(c);
        put(c, 21, 27, lapFront, 5, 0);
        c.poly([[20, 12], [33, 20], [35, 24], [24, 24], [20, 18]], GN.m); // one wing dragging
        L(c, '22,15-31,22 21,18-28,23', GN.d);
        L(c, '31,21:35,24', LB.m);
        L(c, '34,24 32,24', WH.m);
      },
      after(c, view) {
        const s = { front: '11,3-16,1 17,1-18,0', side: '10,2-12,0 13,0-14,1', used: '13,19-9,16 8,16-7,17', sideUsed: '15,2-17,0 18,0-19,1' }[view];
        L(c, s, K);
      },
    });

    const CG = P(hex('#7c8088')),
      CBY = P(hex('#cfc8b4')),
      CBAR = hex('#55535c'),
      CT = P(hex('#3c3c46'));
    const cuSide = (c, call) => {
      if (!call) c.poly([[21, 8], [30, 2], [30, 6], [24, 12]], CT.m), L(c, '25,7 27,5 29,4 28,7', WH.m);
      L(c, '5,16:27,17', WD.m);
      L(c, '5,16-27,16', WD.l);
      ball(c, 8, 5, 23, 15, CBY);
      on(c, '10,12-10,14 12,11-12,14 14,12-14,14 16,11-16,14 18,12-18,14', CBAR);
      ball(c, 8, 4, 23, 11, CG);
      c.poly([[12, 8], [22, 8], [26, 15], [17, 14]], CG.d); // the wing drooped
      L(c, '14,10-23,13 13,12-20,14', CG.dd);
      if (call) ball(c, 4, 8, 11, 15, CBY, -0.2), on(c, '5,11-9,11 6,13-9,13', CBAR);
      ball(c, 4, 3, 12, 10, CG);
      L(c, '6,5:7,6', YEL);
      c.set(6, 6, K);
      if (call) {
        L(c, '2,5:4,5 2,8:4,8', SPOT);
        L(c, '3,6:4,7', MOUTH);
      } else {
        L(c, '2,6:4,7', SPOT);
        c.set(4, 7, YEL);
      }
      L(c, '12,15:13,16 16,15:17,16', YEL);
    };
    const cuFront = (c) => {
      L(c, '9,21:11,24', CT.m);
      c.set(10, 24, WH.m);
      L(c, '2,21:18,22', WD.m);
      L(c, '2,21-18,21', WD.l);
      ball(c, 4, 8, 16, 21, CBY);
      for (const y of [11, 14, 17]) on(c, `5,${y}-7,${y} 8,${y + 1}-10,${y + 1} 11,${y}-13,${y} 14,${y + 1}-15,${y + 1}`, blend(CBAR, CBY.m, 0.3));
      L(c, '3,10:5,19', CG.m);
      L(c, '15,10:17,19', CG.d);
      ball(c, 5, 2, 15, 10, CG);
      L(c, '7,5:8,6 12,5:13,6', YEL);
      L(c, '8,6 12,6', K);
      L(c, '9,7:11,7 10,8:10,9', SPOT);
      L(c, '9,7 11,7', YEL);
      L(c, '6,20:8,21 12,20:14,21', YEL);
    };
    add('cuckoo-grey-barred', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      sh: 27,
      u: [42, 27],
      su: [33, 27],
      f(c, used) {
        if (!used) return cuSide(c);
        c.poly([[22, 15], [32, 3], [39, 5], [39, 13], [27, 19]], CT.m); // the tail fanned
        L(c, '24,15-33,5 26,16-37,8 27,18-39,12', CT.d);
        L(c, '32,3 35,4 38,5 39,8 39,11 38,13', WH.m);
        put(c, 33, 21, (t) => cuSide(t, true), 0, 6);
      },
      s(c, used) {
        if (!used) return cuFront(c);
        put(c, 21, 20, cuFront, 3, 0);
        put(c, 33, 25, (t) => ball(t, 2, 17, 24, 33, P(C.straw)), 0, 0); // somebody else's nest
        L(c, '4,20-9,22 12,21-18,20 7,23-14,24 17,23-22,21 3,18-6,19 19,18-23,19', dark(C.straw));
        L(c, '5,18 10,19 15,18 21,20', lite(C.straw));
        L(c, '26,11~29,15', hex('#b8c4c0')); // the egg going over the edge
        L(c, '27,12', C.white);
        L(c, '28,14 27,15', hex('#8a9a98'));
      },
      after(c, view) {
        if (view === 'sideUsed') L(c, '28,7 27,5 30,8', C.bone);
      },
    });
  }

  /* ---------- small wild things ---------- */
  {
    const WH = P(hex('#d6d2c4'));
    const RB = P(hex('#8a7a5c')),
      PALE = hex('#c8bea3');
    const rabFront = (c, turn) => {
      ball(c, 4, 12, 16, 26, RB);
      L(c, '8,15~12,23', PALE);
      L(c, '7,22:9,24 11,22:13,24', RB.l);
      L(c, '7,24:9,24 11,24:13,24', RB.d);
      L(c, '6,2:8,9', RB.m);
      L(c, '7,3:7,8', PINK);
      if (turn) {
        c.poly([[12, 9], [15, 2], [18, 3], [15, 9]], RB.d); // one ear turned
        L(c, '15,3-13,8', RB.dd);
      } else {
        L(c, '12,2:14,9', RB.d);
        L(c, '13,3:13,8', PINK);
      }
      ball(c, 5, 7, 15, 16, RB);
      L(c, '6,11 14,11', K);
      L(c, '6,10 14,10', turn ? C.white : RB.l);
      L(c, '9,12:11,14', PALE);
      c.set(10, 12, RB.dd);
      L(c, '10,13 9,14 11,14', RB.dd);
    };
    const rabHead = (c) => {
      L(c, '7,2:8,8 10,2:11,8', RB.m);
      L(c, '7,2-7,7', RB.l);
      L(c, '11,3-11,7', PINK);
      ball(c, 3, 6, 12, 14, RB);
      c.set(6, 9, K);
      L(c, '5,9 7,9 6,8', PALE);
      c.set(3, 10, RB.dd);
      L(c, '3,11:5,13', PALE);
    };
    add('rabbit-wild-brown', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      sh: 27,
      u: [54, 24],
      su: [24, 27],
      f(c, used) {
        if (used) {
          put(c, 54, 22, (t) => ball(t, 2, 7, 19, 30, EARTH), 0, 0); // bolting for the burrow
          L(c, '5,12~14,24', C.night);
          L(c, '3,8-9,7 14,8-17,10', C.leafLight);
          stroke(c, '25,4 31,3', 2, RB.m);
          stroke(c, '24,6 30,6', 2, RB.d);
          stroke(c, '41,13 47,16 50,15', 3, RB.m);
          stroke(c, '39,14 44,18', 3, RB.d);
          ball(c, 43, 5, 48, 10, WH);
          ball(c, 23, 7, 45, 17, RB);
          on(c, '27,15:40,17', PALE);
          stroke(c, '25,13 20,17 18,18', 3, RB.m);
          ball(c, 17, 6, 27, 14, RB);
          c.set(20, 9, K);
          L(c, '19,9 21,9 20,8', PALE);
          c.set(17, 10, RB.dd);
          L(c, '17,11:19,12', PALE);
          return;
        }
        ball(c, 21, 13, 24, 17, WH);
        ball(c, 8, 8, 23, 20, RB);
        on(c, '9,16:13,19', PALE);
        L(c, '7,15:10,18', RB.l);
        L(c, '14,17:21,19', RB.m);
        L(c, '14,17-20,17', RB.l);
        rabHead(c);
        L(c, '2,12-3,15', C.leafLight);
        L(c, '2,19:24,21', EARTH.m); // the bank
        L(c, '2,19-24,19', C.leaf);
        L(c, '4,18 5,19 12,19 22,18 23,19 17,19', C.leafLight);
      },
      s(c, used) {
        if (used) put(c, 21, 27, (t) => rabFront(t, true), 1, 0);
        else rabFront(c);
      },
    });

    const RU = P(hex('#b0683a')),
      STR = P(C.straw);
    /** An ear of wheat hanging from x, y (its top). */
    const wheat = (c, x, y) => {
      L(c, `${x + 1},${y}:${x + 4},${y + 7} ${x + 2},${y + 8}:${x + 3},${y + 8}`, STR.m);
      for (let i = 0; i < 4; i++) L(c, `${x + 1},${y + i * 2}:${x + 2},${y + i * 2}`, STR.l), L(c, `${x + 3},${y + 1 + i * 2}:${x + 4},${y + 1 + i * 2}`, STR.d);
      L(c, `${x},${y + 1} ${x},${y + 4} ${x + 5},${y + 2} ${x + 5},${y + 5}`, STR.m);
    };
    const hmFront = (c, nib) => {
      L(c, '10,6:11,27', STR.m);
      L(c, '10,6-10,27', STR.l);
      if (!nib) wheat(c, 8, 2);
      else L(c, '9,4:11,6 8,3 12,3', STR.d);
      L(c, '8,25:13,26 14,24 7,26', PINK); // the tail round the stalk
      ball(c, 5, 13, 15, 23, RU);
      L(c, '8,15~12,21', WH.m);
      L(c, '7,22:8,23 12,22:13,23', PINK);
      const hy = nib ? -1 : 0;
      ball(c, 3, 7 + hy, 6, 10 + hy, RU);
      ball(c, 14, 7 + hy, 17, 10 + hy, P(RU.d));
      L(c, `4,${8 + hy}:5,${9 + hy} 15,${8 + hy}:16,${9 + hy}`, PINK);
      ball(c, 5, 8 + hy, 15, 16 + hy, RU);
      L(c, `8,${11 + hy} 12,${11 + hy}`, K);
      L(c, `9,${13 + hy}:11,${15 + hy}`, WH.m);
      c.set(10, 13 + hy, PINK);
      if (nib) {
        wheat(c, 8, 14);
        L(c, '7,17:7,18 14,17:14,18', PINK);
      } else L(c, '8,17:9,18 12,17:13,18', PINK);
    };
    const hmSide = (c) => {
      L(c, '7,8:8,30', STR.m);
      L(c, '7,8-7,30', STR.l);
      wheat(c, 5, 2);
      stroke(c, '14,22 15,26 10,28 6,27', 1, PINK); // the tail holding on
      L(c, '14,23-15,26', PK2);
      ball(c, 8, 12, 16, 25, RU);
      on(c, '8,15:10,22', WH.m);
      ball(c, 6, 7, 14, 15, RU);
      c.poly([[5, 9], [8, 7], [8, 12]], RU.m);
      c.set(5, 9, PINK);
      c.set(8, 10, K);
      ball(c, 11, 6, 14, 9, P(PINK));
      L(c, '6,14:8,15 6,21:8,22', PINK);
    };
    const PK2 = dark(PINK);
    add('harvest-mouse-on-stalk', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      sw: 21,
      sh: 33,
      su: [33, 30],
      f: (c, used) => hmFront(c, used),
      s(c, used) {
        if (!used) return hmSide(c);
        stroke(c, '5,26 6,14 10,6 18,3 25,5', 2, STR.m); // the stalk bent right over
        L(c, '5,26-6,14 10,6-18,3', STR.l);
        wheat(c, 24, 6);
        L(c, '19,5-20,11 20,5-21,11', PINK); // hanging by its tail
        ball(c, 15, 10, 24, 21, RU);
        L(c, '17,13~21,20', WH.m);
        L(c, '16,11:17,12 22,11:23,12', PINK);
        ball(c, 13, 23, 16, 26, RU);
        ball(c, 23, 23, 26, 26, P(RU.d));
        ball(c, 15, 18, 24, 26, RU);
        L(c, '17,22 22,22', K);
        L(c, '18,19:21,20', WH.m);
        c.set(19, 20, PINK);
        L(c, '17,26:18,27 21,26:22,27', PINK);
      },
    });
  }

  /* ---------- more small wild things, and a lamb ---------- */
  {
    const WH = P(hex('#d6d2c4')),
      WD = P(C.wood);
    const DG = P(hex('#c08a3c')),
      DCR = hex('#dccfa8');
    add('dormouse-sleeping', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      u: [32, 32],
      su: [48, 32],
      f(c, used) {
        if (used) {
          stroke(c, '22,26 26,23 26,17', 3, DG.d); // awake, sitting up
          L(c, '23,27 27,24 27,19 26,17', DG.m);
          ball(c, 8, 13, 23, 31, DG);
          L(c, '12,17~19,27', DCR);
          L(c, '9,28:13,29 18,28:22,29', PINK);
          ball(c, 6, 3, 10, 7, DG);
          ball(c, 21, 3, 25, 7, P(DG.d));
          L(c, '8,5 23,5', PINK);
          ball(c, 8, 4, 23, 17, DG);
          L(c, '10,8:13,11 18,8:21,11', K);
          L(c, '10,8 18,8', C.white);
          L(c, '13,13~18,16', DCR);
          L(c, '15,13:16,13', PINK);
          L(c, '15,14-15,15', DG.dd);
          L(c, '12,19:13,20 18,19:19,20', PINK);
          return;
        }
        ball(c, 8, 3, 11, 6, DG); // curled asleep
        ball(c, 16, 3, 19, 6, P(DG.d));
        L(c, '9,4:10,5 17,4:18,5', PINK);
        ball(c, 4, 5, 23, 23, DG);
        L(c, '8,11-10,11 16,11-18,11 9,12 17,12', DG.dd);
        L(c, '13,13:14,13', PINK);
        L(c, '11,19:12,20 15,19:16,20', PINK);
        stroke(c, '21,16 14,14 7,15', 3, DG.l); // the tail over its face
        L(c, '9,17 12,16 15,16 18,17 21,18 23,17', DG.d);
        L(c, '8,15 11,14 16,14 20,15', DG.hi);
      },
      s(c, used) {
        if (used) {
          stroke(c, '44,27 24,20 4,14', 2, WD.m); // climbing a twig
          L(c, '44,27-24,20 24,20-4,14', WD.l);
          L(c, '36,21:39,23 37,20', C.leafLight);
          c.set(37, 22, C.leaf);
          stroke(c, '29,11 37,9 43,9', 4, DG.d); // tail out for balance
          L(c, '31,11-37,9 38,9-45,9', DG.m);
          L(c, '33,14 37,13 41,13 45,12', DG.dd);
          ball(c, 15, 8, 32, 21, DG);
          on(c, '18,18:28,20', DCR);
          ball(c, 7, 6, 19, 17, DG);
          c.poly([[5, 12], [9, 9], [9, 15]], DG.m);
          L(c, '5,12:6,12', PINK);
          L(c, '10,9:12,11', K);
          c.set(10, 9, C.white);
          ball(c, 14, 4, 18, 8, P(DG.d));
          c.set(16, 6, PINK);
          L(c, '13,17:15,18 27,21:29,22', PINK);
          return;
        }
        ball(c, 4, 5, 23, 23, DG); // a ball of fur
        ball(c, 8, 5, 11, 8, P(DG.d));
        c.set(9, 6, PINK);
        L(c, '7,12-9,12 8,13', DG.dd);
        L(c, '4,14:5,14', PINK);
        stroke(c, '20,18 12,19 6,16 5,11', 3, DG.l);
        L(c, '8,20 12,21 16,21 20,20 7,17', DG.d);
        L(c, '6,12 7,16 12,19 17,19', DG.hi);
      },
    });

    const CV = P(hex('#8a5a3a')),
      PAW = hex('#b89088');
    const voleFront = (c) => {
      ball(c, 3, 4, 17, 18, CV);
      L(c, '5,3:6,4 14,3:15,4', CV.d);
      ball(c, 5, 3, 15, 13, CV);
      L(c, '8,7 12,7', K);
      L(c, '9,9:11,11', CV.l);
      c.set(10, 9, hex('#5a3a34'));
      c.set(10, 10, CV.dd);
      L(c, '7,13:8,14 12,13:13,14', PAW);
    };
    const voleSide = (c) => {
      L(c, '22,12:24,13', CV.d);
      ball(c, 7, 3, 23, 16, CV);
      ball(c, 3, 5, 12, 14, CV);
      L(c, '10,5:11,6', CV.dd);
      c.set(6, 8, K);
      c.set(6, 7, CV.hi);
      L(c, '3,9:3,10', hex('#5a3a34'));
      L(c, '6,13:8,14 16,14:19,14', PAW);
    };
    add('water-vole', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      sh: 18,
      u: [36, 21],
      su: [27, 24],
      f(c, used) {
        if (used) {
          L(c, '31,16:33,17', CV.d); // chewing a reed
          ball(c, 15, 5, 32, 19, CV);
          L(c, '18,17:23,18', PAW);
          ball(c, 10, 4, 20, 13, CV);
          L(c, '17,4:18,5', CV.dd);
          c.set(13, 7, K);
          c.set(13, 6, CV.hi);
          L(c, '10,8:10,9', hex('#5a3a34'));
          stroke(c, '3,2 9,9 15,15', 2, C.leafLight);
          L(c, '3,2-9,9 10,10-15,15', C.rot);
          L(c, '2,2:3,3', C.leaf);
          L(c, '11,12:13,13 14,14:15,15', PAW);
          return;
        }
        voleSide(c);
        L(c, '2,15:8,15', C.water);
        L(c, '3,15 6,15', C.glass);
      },
      s(c, used) {
        if (!used) return voleFront(c);
        put(c, 21, 15, voleFront, 3, 3); // plop
        L(c, '2,17:24,21', C.water);
        L(c, '4,17-9,17 17,17-22,17 7,19-19,19 3,21-8,21 16,21-23,21', C.glass);
        L(c, '9,16:17,16', C.glassLight);
        L(c, '4,12:5,13 3,8 21,12:22,13 23,8 6,5 20,5', C.glassLight);
      },
    });

    const FX = P(hex('#9a846c')),
      FD = hex('#54402f'),
      FP = hex('#cfc6aa'),
      FE = hex('#7c8a98');
    const foxFace = (c, yip) => {
      c.poly([[5, 10], [4, 1], [11, 6]], FD);
      c.poly([[21, 10], [22, 1], [15, 6]], FD);
      c.poly([[6, 8], [5, 3], [9, 6]], PINK);
      c.poly([[20, 8], [21, 3], [17, 6]], dark(PINK));
      ball(c, 5, 5, 21, 17, FX);
      L(c, '6,12:8,14 18,12:20,14', FP); // fluffy cheeks
      L(c, '10,11~16,17', FP);
      L(c, '8,9:9,10 17,9:18,10', FE);
      L(c, '9,10 17,10', K);
      L(c, '12,12:14,13', K);
      if (yip) {
        L(c, '12,14:14,17', MOUTH);
        L(c, '13,16:13,17', TONGUE);
        L(c, '12,14 14,14', C.white);
      } else L(c, '13,14 12,15 14,15', FD);
    };
    const foxSit = (c) => {
      L(c, '19,23:23,27', FX.d);
      L(c, '21,23:23,25', FP);
      ball(c, 7, 14, 19, 29, FX);
      L(c, '10,16~16,24', FP);
      L(c, '9,22:11,27 15,22:17,27', FD);
      L(c, '9,22-9,26 15,22-15,26', lite(FD));
      L(c, '12,23:14,27', FX.dd);
    };
    const foxHeadSide = (c, x, y) => {
      c.poly([[x + 4, y + 3], [x + 5, y - 3], [x + 8, y + 2]], FD);
      c.poly([[x + 7, y + 3], [x + 9, y - 2], [x + 11, y + 4]], FD);
      L(c, `${x + 8},${y + 2}-${x + 9},${y}`, PINK);
      ball(c, x, y + 1, x + 10, y + 10, FX);
      L(c, `${x - 1},${y + 6}:${x + 2},${y + 9}`, FP);
      L(c, `${x - 1},${y + 6}:${x},${y + 6}`, K);
      L(c, `${x + 3},${y + 4}:${x + 4},${y + 5}`, FE);
      c.set(x + 3, y + 5, K);
      L(c, `${x + 5},${y + 8}:${x + 7},${y + 9}`, FP);
    };
    add('fox-cub', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 27,
      sh: 30,
      u: [36, 27],
      su: [27, 33],
      f(c, used) {
        if (used) {
          L(c, '3,22:6,24', hex('#2a3a34')); // a beetle
          L(c, '3,22-6,22', hex('#4f6b5c'));
          stroke(c, '27,8 30,3', 4, FX.d); // tail up
          L(c, '30,2:33,4', FP);
          L(c, '21,15:22,24', FD);
          ball(c, 11, 6, 29, 18, FX);
          L(c, '24,14:26,24', FD);
          L(c, '24,14-24,23', lite(FD));
          stroke(c, '13,15 9,20', 3, FD);
          stroke(c, '11,16 7,20', 3, lite(FD));
          foxHeadSide(c, 6, 8);
          return;
        }
        put(c, 30, 22, (t) => ball(t, 15, 3, 31, 30, P(EARTH.d)), 0, 0); // the mouth of the earth
        L(c, '18,7~27,24', C.night);
        L(c, '17,4-20,3 24,3-27,5', C.leafLight);
        ball(c, 18, 12, 25, 18, P(FX.d));
        L(c, '23,15:25,17', FP);
        L(c, '12,17:13,21 15,17:16,21', FD);
        ball(c, 7, 9, 21, 18, FX);
        L(c, '9,16:11,21 17,16:19,21', FD);
        L(c, '9,16-9,20 17,16-17,20', lite(FD));
        foxHeadSide(c, 3, 3);
      },
      s(c, used) {
        if (used) {
          put(c, 27, 30, foxSit, 0, 3);
          put(c, 27, 20, (t) => foxFace(t, true), 0, 0);
        } else {
          foxSit(c);
          const t = canvas(27, 20); // head cocked
          foxFace(t);
          for (let j = 0; j < 20; j++) for (let i = 0; i < 27; i++) if (t.get(i, j)) c.set(i + Math.round((10 - j) * 0.3), j, t.get(i, j));
        }
      },
    });

    const WL = P(hex('#d6d0c0')),
      BLK = hex('#2a2630'),
      RAD = hex('#5a80a8');
    const curls = (c, x0, y0, x1, y1) => {
      for (let y = y0, r = 0; y <= y1; y += 3, r++) for (let x = x0 + (r % 2) * 2; x <= x1; x += 5) on(c, `${x},${y} ${x + 1},${y - 1} ${x + 2},${y}`, WL.d);
    };
    const lambSide = (c, leap) => {
      const ll = leap ? 1 : 0;
      L(c, leap ? '30,9-33,5 31,9-34,5' : '30,10-32,18 31,10-33,18', WL.m); // the long tail
      const leg = (x, far, lean) => {
        const col = far ? WL.dd : WL.m;
        for (let y = 18; y <= 27; y++) {
          const xx = x + Math.round(((y - 18) * lean * ll) / 5);
          c.rect(xx, y, xx + 1, y, y >= 26 ? BLK : y >= 22 && y <= 23 ? BLK : col);
        }
      };
      leg(16, true, -1);
      leg(23, true, 1);
      for (const [x, y] of [[11, 8], [15, 6], [20, 6], [25, 7], [28, 10], [28, 15], [12, 16], [17, 17], [23, 17]]) ball(c, x, y, x + 4, y + 4, WL);
      ball(c, 10, 8, 30, 19, WL);
      curls(c, 12, 10, 28, 18);
      on(c, '20,10~24,14', RAD);
      leg(13, false, -1);
      leg(26, false, 1);
      L(c, '10,5:13,6 11,7:12,7', WL.d); // an ear
      ball(c, 4, 4, 13, 13, WL);
      L(c, '3,8:7,12', WL.m);
      L(c, '3,8-7,8', WL.l);
      L(c, '3,10:4,11', BLK);
      c.set(7, 8, K);
      on(c, '9,4 11,5 10,7', WL.d);
    };
    const lambFront = (c, bleat) => {
      const o = c.h - 30,
        b = c.h - 3;
      L(c, `7,${b - 6}:8,${b} 18,${b - 6}:19,${b}`, WL.dd);
      for (const [x, y] of [[5, 11], [5, 16], [18, 11], [18, 16], [8, 19], [14, 19]]) ball(c, x, y + o, x + 4, y + o + 4, WL);
      ball(c, 6, 10 + o, 20, 22 + o, WL);
      curls(c, 7, 13 + o, 18, 22 + o);
      for (const x of [9, 15]) {
        L(c, `${x},${b - 6}:${x + 2},${b}`, WL.m);
        L(c, `${x},${b - 6}-${x},${b}`, WL.l);
        L(c, `${x},${b - 4}:${x + 2},${b - 3} ${x},${b - 1}:${x + 2},${b}`, BLK);
      }
      L(c, '4,6:8,7 18,6:22,7', WL.d); // ears out
      L(c, '4,6-7,6 19,6-22,6', WL.m);
      ball(c, 8, 3, 18, 13, WL);
      on(c, '10,3 13,4 15,3', WL.d);
      L(c, '10,7 16,7', K);
      L(c, '12,9:14,9 13,10', BLK);
      if (bleat) {
        L(c, '12,11:14,13', MOUTH);
        L(c, '13,12:13,13', TONGUE);
      } else L(c, '12,11 14,11', WL.dd);
    };
    add('lamb-spring-white', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      sh: 30,
      u: [36, 39],
      su: [27, 33],
      f(c, used) {
        if (!used) return lambSide(c);
        lambSide(c, true);
        L(c, '8,35-8,36 9,36 15,36 16,35-16,36 24,36 25,34-25,36 30,36', C.leafLight); // the grass far below
        L(c, '7,36 17,36 26,36', C.leaf);
      },
      s: (c, used) => lambFront(c, used),
    });
  }

  /*NEXT*/
  return K0.done();
};
