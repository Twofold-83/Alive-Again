/* Ordinary: animals, part 2 — the kid and the piglet, the bat, the toad, the newt and the slow worm, the moth and the
 * beetles, the monkey, then the birds of the yard, the garden and the barn, drawn again finer than the stage's pixels
 * (see _kit.js). Every animal stands on the bottom edge of its canvas unless it is in the air.
 * Bodies are shaded balls of fur or feather, faces and markings are put on by hand. */
module.exports = (kit) => {
  const K0 = require('./_kit.js')(kit);
  const { C, K, hex, mix, blend, dark, lite, canvas } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => {
    const h = (v) => (typeof v === 'string' ? hex(v) : v);
    m = h(m);
    return { hi: h(o.hi) || lite(lite(m)), l: h(o.l) || lite(m), m, d: h(o.d) || dark(m), dd: h(o.dd) || dark(dark(m)) };
  };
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
  /** Shapes in a few letters: 'x,y' a point, 'x,y-x,y' a line, 'x,y:x,y' a filled box, 'x,y~x,y' an oval.
   * mode 1: only over what is drawn; mode 2: rub out. */
  const shape = (c, s, col, mode) => {
    const put = (x, y) => {
      x = Math.round(x);
      y = Math.round(y);
      if (mode === 2) c.clear(x, y);
      else if (!mode || c.get(x, y)) c.set(x, y, col);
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
  const L = (c, s, col) => shape(c, s, col, 0);
  /** The same, but only over what is already drawn: stripes, patches, wrinkles. */
  const on = (c, s, col) => shape(c, s, col, 1);
  /** Rub out: a notch, a scallop. */
  const cut = (c, s) => shape(c, s, null, 2);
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
  /** The height of a bent line at every x: pts 'x,y x,y …' from left to right. */
  const path = (s) => {
    const pts = s
        .trim()
        .split(/\s+/)
        .map((p) => p.split(',').map(Number)),
      out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1];
      for (let x = x0; x < x1 || (i === pts.length - 2 && x <= x1); x++) out.push([x, Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1))]);
    }
    return out;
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
    EYE = hex('#e8e2c0'),
    MUD = hex('#584031'),
    POST = P('#6e5a44'),
    STONE = P(C.stone, { l: C.stoneLight, d: C.stoneDark }),
    WH = P('#d8d2c2', { l: '#e6e0d2', hi: '#f0ecde', d: '#aaa494', dd: '#8a8474' }),
    BLK = P('#322e38', { l: '#4a4552', hi: '#625c6c', d: '#262229', dd: '#1a181e' }),
    RED = P('#b04a3c', { l: '#c4604e', d: '#8a3830' }),
    YEL = P('#c8a83a', { l: '#dcc058', d: '#9a7e2c' }),
    ORA = P('#c47a34', { l: '#d8944a', d: '#9a5c28' }),
    CREAM = P('#cdbf9c', { l: '#ddd2b4', d: '#a89a7a' }),
    WORM = hex('#c08a88');

  /* ---------- the kid and the piglet ---------- */
  {
    const GB = P('#7a5236', { l: '#946a48', d: '#54382a' }),
      HOOF = hex('#5a5650'),
      HORN = hex('#8a8068'),
      NOSE = hex('#5a4a48');
    const goatSide = (c, leap) => {
      if (leap) {
        stroke(c, '13,18 9,21 6,20', 2, WH.d); // the far legs
        stroke(c, '22,17 26,19 29,17', 2, WH.d);
        L(c, '5,20:6,21 29,16:30,17', dark(HOOF));
      } else {
        stroke(c, '13,19 14,25', 2, WH.d);
        stroke(c, '21,19 19,25', 2, WH.d);
        L(c, '14,25:15,26 19,25:20,26', dark(HOOF));
      }
      L(c, '26,8:27,12', WH.m); // the tail, up
      L(c, '26,8-26,11', WH.l);
      ball(c, 9, 11, 26, 20, WH);
      on(c, '8,10~16,17 21,9~27,15', GB.m); // the brown patches
      on(c, '11,15:15,17 24,13:26,15 14,13:16,15', GB.d);
      on(c, '10,11:13,12 22,11:23,11', GB.l);
      stroke(c, '10,12 8,9', 3, GB.m); // the neck
      L(c, '11,5:13,6 12,7:13,9', GB.d); // the far ear, flopped
      ball(c, 3, 4, 11, 11, GB);
      L(c, '2,8:5,10 3,11:5,11', WH.m); // the muzzle
      L(c, '2,8:4,8 5,5:5,7 6,4', WH.l); // and the blaze
      L(c, '2,8:2,9', NOSE);
      L(c, '3,10:4,10', leap ? MOUTH : WH.d);
      L(c, '7,6:8,7', K);
      c.set(7, 6, EYE);
      L(c, '9,6:10,7 9,8:10,10', GB.d); // the near ear
      c.set(10, 9, PINK);
      L(c, '7,2:7,3 9,2:9,3', HORN);
      L(c, '7,2 9,2', lite(HORN));
      if (leap) {
        stroke(c, '11,18 7,22 4,23', 2, WH.m);
        stroke(c, '23,18 28,21 31,20', 2, WH.m);
        L(c, '3,23:4,24 31,19:32,20', HOOF);
      } else {
        stroke(c, '11,19 15,25', 2, WH.m);
        stroke(c, '23,19 18,25', 2, WH.m);
        L(c, '11,19-15,24', WH.l);
        L(c, '15,25:16,26 18,25:19,26', HOOF);
      }
    };
    const stone = (c, x0, x1, y) => {
      L(c, `${x0},${y}:${x1},${y + 3}`, STONE.m);
      L(c, `${x0 + 1},${y}-${x1 - 2},${y}`, STONE.l);
      L(c, `${x0},${y + 3}:${x1},${y + 3} ${x1 - 1},${y + 1}:${x1},${y + 2}`, STONE.d);
      cut(c, `${x0},${y} ${x1},${y}`);
      L(c, `${x0 + 6},${y + 1}-${x0 + 8},${y + 2} ${x1 - 7},${y + 2}`, STONE.d);
    };
    const goatFront = (c, nib) => {
      stone(c, 4, 22, 27);
      L(c, '7,21:8,25 18,21:19,25', WH.d); // the hind legs behind
      L(c, '7,25:8,26 18,25:19,26', dark(HOOF));
      L(c, '9,20:11,25 15,20:17,25', WH.m);
      L(c, '9,20:9,25 15,20:15,25', WH.l);
      L(c, '9,25:11,26 15,25:17,26', HOOF);
      L(c, '10,25:10,26 16,25:16,26', dark(HOOF)); // cloven
      ball(c, 7, 12, 19, 22, WH);
      on(c, '6,11~12,18', GB.m);
      on(c, '8,16:11,17', GB.d);
      L(c, '3,6:7,7 4,8:7,9 5,10:6,10', GB.d); // the ears out
      L(c, '19,6:23,7 19,8:22,9 20,10:21,10', GB.d);
      L(c, '4,7:6,8 20,7:22,8', PINK);
      ball(c, 8, 4, 18, 13, GB);
      L(c, '13,4:13,9 12,5:14,6', WH.m); // the blaze
      L(c, '10,9~16,13', WH.m);
      L(c, '11,9:13,10 10,10:11,11', WH.l);
      L(c, '12,10:14,10 13,11', NOSE);
      L(c, '10,7:10,8 16,7:16,8', K);
      L(c, '10,7 16,7', EYE);
      L(c, '10,2:10,3 16,2:16,3', HORN);
      L(c, '10,2 16,2', lite(HORN));
      if (nib) {
        L(c, '15,2:16,10', C.straw); // a rope end, hanging
        L(c, '15,3 16,5 15,7 16,9 16,2', dark(C.straw));
        L(c, '13,12:16,13', WH.m); // the jaw working sideways
        L(c, '12,12:14,12', MOUTH);
        L(c, '14,11:15,13', C.straw);
        L(c, '15,12', dark(C.straw));
      } else L(c, '12,12:14,12', WH.d);
    };
    add('kid-goat-piebald', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 27,
      u: [39, 33],
      f(c, used) {
        if (used) return tilted(c, 36, 33, (t) => goatSide(t, true), -16, 22, 14);
        goatSide(c);
        stone(c, 7, 26, 27);
      },
      s: goatFront,
    });

    const PK = P('#c8928e', { l: '#dcaaa4', hi: '#e8c0b8', d: '#a87674', dd: '#8a5c5c' });
    const SNOUT = hex('#6e4444');
    const pigSide = (c, run) => {
      const x = run ? 4 : 0;
      if (run) {
        L(c, '26,7:30,7 26,8:28,8', PK.d); // the tail straight out
        stroke(c, `14,12 10,14`, 2, PK.d);
        stroke(c, `23,11 27,13`, 2, PK.d);
        L(c, '9,14:10,15 27,13:28,14', dark(MUD));
      } else {
        L(c, '22,8 23,7 24,6 24,5 23,4 22,5 23,6', PK.d); // curled
        L(c, '11,12:12,14 20,12:21,14', PK.d);
        L(c, '11,14:12,15 20,14:21,15', dark(MUD));
      }
      ball(c, 7 + x, 4, 22 + x, 13, PK);
      ball(c, 3 + x, 4, 11 + x, 12, PK);
      c.poly(run ? [[11, 3], [15, 2], [15, 5], [12, 6]] : [[7, 2], [9, 2], [10, 6], [7, 5]], PK.d); // the ear
      L(c, run ? '13,4:14,4' : '8,3:8,4', PK.dd);
      L(c, `${2 + x},7:${3 + x},10`, PK.d); // the snout
      L(c, `${2 + x},7:${3 + x},7`, PK.m);
      L(c, `${2 + x},9`, SNOUT);
      c.set(6 + x, 7, K);
      if (run) L(c, '7,11:9,12', MOUTH);
      else L(c, '3,11:5,11', PK.dd);
      on(c, `${14 + x},5:${16 + x},6 ${19 + x},8:${20 + x},10 ${12 + x},9:${13 + x},10 ${16 + x},11`, BLK.m);
      on(c, `${15 + x},5`, BLK.l);
      if (run) {
        stroke(c, '12,12 7,14', 2, PK.m);
        stroke(c, '25,12 29,14', 2, PK.m);
        L(c, '6,14:7,15 29,14:30,15', MUD);
      } else {
        L(c, '8,12:9,14 17,12:18,14', PK.m);
        L(c, '8,14:9,15 17,14:18,15', MUD);
        L(c, '8,13 17,13', PK.l);
      }
    };
    add('piglet-pink-small', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      sh: 21,
      u: [33, 18],
      su: [21, 24],
      f: pigSide,
      s(c, used) {
        if (used) {
          L(c, '2,7:4,10 16,7:18,10', PK.d); // ears laid back
          L(c, '3,8:3,9 17,8:17,9', PK.dd);
          ball(c, 3, 10, 17, 21, PK);
          L(c, '3,16~7,21 13,16~17,21', PK.d); // the haunches
          L(c, '3,16:5,17 13,16:15,16', PK.m);
          L(c, '3,20:6,21 14,20:17,21', MUD);
          L(c, '8,14:9,21 11,14:12,21', PK.l); // the forelegs
          L(c, '9,14:9,19 12,14:12,19', PK.m);
          L(c, '8,20:9,21 11,20:12,21', MUD);
          on(c, '13,12:15,13 5,13', BLK.m);
          ball(c, 4, 3, 16, 13, PK);
          L(c, '7,3~13,7', PK.d); // snout up
          L(c, '8,3:12,3', PK.m);
          L(c, '9,5:9,6 11,5:11,6', SNOUT);
          L(c, '6,9 14,9', K);
          L(c, '9,10:11,10', PK.dd);
          on(c, '13,10:15,11', BLK.m);
          return;
        }
        ball(c, 4, 9, 16, 17, PK, 0.2);
        L(c, '5,16:7,17 13,16:15,17', PK.d);
        L(c, '5,17:7,18 13,17:15,18', MUD);
        c.poly([[2, 2], [5, 3], [7, 7], [3, 8]], PK.d); // big pricked ears
        c.poly([[18, 2], [15, 3], [13, 7], [17, 8]], PK.d);
        L(c, '3,4:4,6 16,4:17,6', PK.dd);
        ball(c, 3, 4, 17, 15, PK);
        L(c, '7,9~13,13', PK.d); // the round snout
        L(c, '8,9:12,9 7,10:7,11', PK.m);
        L(c, '9,11:9,12 11,11:11,12', SNOUT);
        L(c, '6,7:6,8 14,7:14,8', K);
        L(c, '6,7 14,7', hex('#4a4552'));
        L(c, '9,14:11,14', PK.dd);
        on(c, '13,4:16,5 15,6', BLK.m);
        on(c, '5,12', BLK.m);
      },
    });
  }

  return K0.done();
};
