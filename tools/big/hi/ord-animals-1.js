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
        L(c, '2,6:5,18 3,19:4,20', RG.d);
        L(c, '2,6-2,18', RG.m);
        L(c, '21,6:24,18 22,19:23,20', RG.dd);
        L(c, '21,6-21,18', RG.d);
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

  /*NEXT*/
  return K0.done();
};
