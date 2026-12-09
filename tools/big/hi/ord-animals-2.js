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
      else if (!mode || c.get(x, y)) c.set(x, y, typeof col === 'function' ? col(c.get(x, y)) : col);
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

  /* ---------- the bat, the toad, the newt, the slow worm ---------- */
  {
    const WG = P('#4c403e', { l: '#66564e', hi: '#7c6a5e', d: '#3a3030', dd: '#2a2226' }),
      FUR = P('#8a6a48', { l: '#a48258', d: '#6a4e38' }),
      EAR = hex('#6a4c40'),
      SNUB = hex('#a87a6a');
    const twig = (c, x0, x1) => {
      L(c, `${x0},2:${x1},3`, POST.m);
      L(c, `${x0},2-${x1},2`, POST.l);
      L(c, `${x0 + 3},3 ${x1 - 2},3 ${x1 - 5},2`, POST.d);
    };
    add('bat-pipistrelle', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [45, 21],
      su: [24, 24],
      f(c, used) {
        if (used) {
          c.poly([[20, 7], [13, 3], [6, 2], [2, 5], [3, 11], [20, 16]], WG.m); // one wing, mirrored below
          cut(c, '4,11~9,16 11,13~16,18');
          L(c, '13,3-4,10 13,3-10,12 13,3-17,14', WG.l); // the finger bones
          L(c, '20,8-13,3 13,3-6,2 6,2-2,5', WG.hi);
          on(c, '5,6:8,8 12,8:14,10', WG.d);
          L(c, '13,2:13,3', WG.hi); // the thumb
          c.mirror();
          on(c, '26,4:42,16', WG.d);
          L(c, '31,3-40,10 31,3-34,12 31,3-27,14', WG.m);
          L(c, '21,15:23,17', WG.d); // the tail skin
          L(c, '21,17 23,17', FUR.d);
          c.poly([[18, 2], [20, 2], [21, 6], [18, 5]], EAR); // ears forward
          c.poly([[26, 2], [24, 2], [23, 6], [26, 5]], EAR);
          L(c, '19,3:19,4 25,3:25,4', WG.dd);
          ball(c, 19, 7, 25, 16, FUR);
          ball(c, 19, 3, 25, 10, FUR);
          L(c, '20,6 24,6', K);
          L(c, '21,7:23,7', SNUB);
          L(c, '21,8:23,9', MOUTH);
          L(c, '21,8 23,8', EYE);
          return;
        }
        twig(c, 2, 18);
        L(c, '8,4:8,5 12,4:12,5', WG.d); // the feet, hooked on
        ball(c, 5, 5, 15, 20, WG);
        L(c, '7,7-6,16 9,6-8,13', WG.l); // folded like an umbrella
        L(c, '13,7-14,16 11,6-12,13', WG.d);
        L(c, '10,6:10,14', WG.dd);
        L(c, '5,7 15,7', WG.hi); // the thumbs
        L(c, '8,13:12,15', FUR.d);
        c.poly([[5, 19], [7, 18], [8, 24], [6, 24]], EAR); // the ears point down
        c.poly([[15, 19], [13, 18], [12, 24], [14, 24]], EAR);
        L(c, '7,21:7,23 13,21:13,23', WG.dd);
        ball(c, 6, 14, 14, 22, FUR);
        L(c, '9,16:11,17', SNUB); // a pig's nose
        L(c, '9,16 11,16', WG.dd);
        L(c, '8,19 12,19', K);
        L(c, '9,15:11,15', FUR.d);
      },
      s(c, used) {
        if (used) {
          c.poly([[9, 12], [5, 4], [10, 3], [12, 11]], WG.d); // the far wing
          L(c, '17,15:21,16 20,17', WG.d);
          ball(c, 6, 12, 18, 18, FUR);
          ball(c, 3, 10, 10, 17, FUR);
          c.poly([[6, 6], [8, 6], [9, 11], [6, 11]], EAR);
          L(c, '7,8:7,10', WG.dd);
          L(c, '2,12:3,13', SNUB);
          c.set(5, 12, K);
          L(c, '2,15:5,15', MOUTH);
          L(c, '3,16:5,16', FUR.d);
          c.poly([[11, 13], [12, 3], [20, 2], [21, 9], [16, 15]], WG.m); // the near wing, up
          cut(c, '17,10~20,14');
          L(c, '12,12-13,4 13,4-20,3 13,4-20,9 13,4-16,13', WG.l);
          L(c, '12,3:13,3', WG.hi);
          on(c, '15,5:18,6', WG.d);
          return;
        }
        twig(c, 2, 12);
        L(c, '7,4:7,5', WG.d);
        ball(c, 4, 5, 10, 20, WG);
        L(c, '6,7-5,16 8,6-8,15', WG.l);
        L(c, '9,8:9,16', WG.dd);
        c.poly([[6, 20], [9, 19], [9, 24], [7, 24]], EAR);
        L(c, '8,21:8,23', WG.dd);
        ball(c, 3, 15, 10, 22, FUR);
        L(c, '2,17:3,18', SNUB);
        c.set(2, 17, WG.dd);
        c.set(5, 19, K);
        L(c, '3,16:5,16', FUR.d);
      },
    });

    const TD = P('#6e5638', { l: '#8a6e48', hi: '#a48658', d: '#544028', dd: '#3e2e1e' }),
      THR = P('#b8a888', { d: '#948668' }),
      COPPER = hex('#c8823a');
    const warts = (c, s) => {
      on(c, s, TD.hi);
      on(
        c,
        s.replace(/(\d+),(\d+)/g, (m, x, y) => `${+x + 1},${+y + 1}`),
        TD.dd,
      );
    };
    const toadEye = (c, x, y) => {
      L(c, `${x},${y}:${x + 3},${y + 2}`, COPPER);
      L(c, `${x},${y}:${x + 3},${y}`, lite(COPPER));
      L(c, `${x + 1},${y + 1}:${x + 2},${y + 1}`, K); // the pupil lies flat
      L(c, `${x},${y - 1}:${x + 3},${y - 1}`, TD.l);
    };
    const toadSide = (c, open) => {
      ball(c, 5, 4, 25, 16, TD);
      ball(c, 2, 5, 13, 14, TD);
      on(c, '2,11:11,14 11,12:13,15', THR.m); // the pale throat
      on(c, '6,14:13,15 9,13:12,13', THR.d);
      if (open) {
        L(c, '2,9:8,11', MOUTH);
        L(c, '2,9-9,9', TD.dd);
        L(c, '2,12:8,12', THR.d);
      } else on(c, '2,10-10,10 11,9', TD.dd);
      toadEye(c, 6, 4);
      L(c, '11,4:15,5', TD.l); // the gland behind the eye
      L(c, '11,6:15,6', TD.d);
      c.set(3, 7, TD.dd);
      ball(c, 15, 8, 25, 16, TD, -0.1); // the hind leg, folded
      L(c, '15,12-18,8', TD.d);
      L(c, '13,16:22,17', TD.l);
      L(c, '15,17 18,17 21,17', TD.dd);
      stroke(c, '10,12 9,15', 2, TD.m); // the foreleg
      L(c, '6,16:11,17', TD.l);
      L(c, '8,17 10,17', TD.dd);
      warts(c, '14,3 18,4 22,6 12,8 17,7 20,10 23,11 9,7');
    };
    add('toad-warty-brown', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      u: [44, 20],
      su: [36, 28],
      f(c, used) {
        if (!used) return toadSide(c);
        put(c, 28, 20, (t) => toadSide(t, true), 16, 0);
        L(c, '6,9-18,10 6,10-18,11', TONGUE); // the tongue, flicked out
        L(c, '6,9-12,9', lite(TONGUE));
        L(c, '4,8:6,10', TONGUE);
        L(c, '2,7:4,9', hex('#3a3840')); // a fly on the end of it
        L(c, '2,5:3,6 4,6', hex('#a9b4b8'));
      },
      s(c, used) {
        if (used) {
          L(c, '6,17:9,24 26,17:29,24', TD.d); // up on stiff legs
          L(c, '6,17:6,24 26,17:26,24', TD.m);
          L(c, '4,24:10,25 25,24:31,25', TD.l);
          L(c, '6,25 8,25 27,25 29,25', TD.dd);
          ball(c, 3, 3, 32, 21, TD);
          ball(c, 8, 2, 14, 8, TD);
          ball(c, 21, 2, 27, 8, TD);
          toadEye(c, 9, 4);
          toadEye(c, 22, 4);
          on(c, '8,13:27,20 6,14:29,18', THR.m); // blown up like a ball
          on(c, '20,15:29,18 12,19:27,20 24,13:27,14', THR.d);
          on(c, '10,14:14,15', lite(THR.m));
          on(c, '8,12-27,12 7,11 28,11 6,10 29,10', TD.dd);
          L(c, '16,9 19,9', TD.dd);
          warts(c, '5,8 16,4 18,6 29,9 4,12 31,13');
          return;
        }
        L(c, '4,13:7,16 20,13:23,16', TD.d);
        ball(c, 3, 4, 24, 17, TD);
        ball(c, 5, 2, 10, 8, TD);
        ball(c, 17, 2, 22, 8, TD);
        toadEye(c, 6, 4);
        toadEye(c, 18, 4);
        on(c, '6,12:21,16', THR.m);
        on(c, '16,13:21,16 8,16:21,17', THR.d);
        on(c, '5,11-22,11 4,10 23,10', TD.dd); // the wide mouth
        L(c, '12,8 15,8', TD.dd);
        L(c, '3,16:8,17 19,16:24,17', TD.l);
        L(c, '5,17 7,17 20,17 22,17', TD.dd);
        warts(c, '13,4 3,9 23,8 14,6 11,9');
      },
    });

    const NW = P('#3a3a36', { l: '#54544c', hi: '#6e6e62', d: '#2c2c2a', dd: '#201f20' }),
      CREST = hex('#4a4a40'),
      ORG = P('#d0803a', { l: '#e09a50', d: '#a8622c' }),
      SIL = hex('#a9adb4');
    add('newt-crested', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      sh: 12,
      u: [36, 15],
      su: [21, 15],
      f(c, used) {
        if (used) {
          const p = path('6,5 12,4 18,6 22,8 26,7 30,5 33,6');
          p.forEach(([x, y], i) => {
            const th = x > 28 ? 2 : x > 20 ? 3 : 4;
            if (i % 2 === 0 || x > 20) c.set(x, y - 1, CREST); // the crest, laid along
            c.set(x, y - (x > 20 ? 1 : 2), i % 2 ? CREST : null);
            for (let k = 0; k < th; k++) c.set(x, y + k, k === 0 ? NW.l : k === th - 1 && x <= 20 ? ORG.m : NW.m);
            if (x > 20 && x < 32) c.set(x, y + 1, SIL); // the silver streak
          });
          ball(c, 2, 4, 8, 9, NW);
          on(c, '3,9:7,9', ORG.m);
          L(c, '4,6', K);
          L(c, '4,5', NW.hi);
          L(c, '10,9:14,9 18,10:21,10', NW.d); // legs pressed back
          L(c, '14,9:15,10 21,10:22,11', NW.l);
          on(c, '10,8 13,8 16,9', K);
          on(c, '9,5 13,5 16,6 24,8', NW.hi);
          return;
        }
        for (let x = 7; x <= 23; x++) c.col(x, x > 17 ? (x % 2 ? 5 : 4) + (x > 21 ? 1 : 0) : x % 2 ? 2 : 3, 6, CREST); // the jagged crest
        L(c, '8,4 10,4 12,4 14,4 16,4', lite(CREST));
        ball(c, 5, 5, 18, 10, NW);
        c.poly([[17, 6], [24, 8], [24, 9], [17, 10]], NW.m);
        L(c, '17,6-23,7', NW.l);
        L(c, '18,8:23,8', SIL);
        L(c, '19,8 22,8', lite(SIL));
        ball(c, 2, 5, 8, 10, NW);
        on(c, '3,10:17,10 3,9:5,9 9,9:15,9', ORG.m); // the orange belly
        on(c, '7,10 11,10 14,10 12,9 4,9', K);
        L(c, '4,7', K);
        L(c, '4,6', NW.hi);
        L(c, '2,8:4,8', NW.d);
        L(c, '8,10:9,11 15,10:16,11', NW.m); // the legs
        L(c, '6,12:9,12 14,12:17,12', NW.l);
        L(c, '7,12 15,12', NW.d);
        on(c, '9,6 12,7 15,6 7,8 13,6 16,8', NW.hi);
      },
      s(c, used) {
        if (used) {
          L(c, '2,4:4,5 16,4:18,5 3,10:4,12 16,10:17,12', NW.l); // feet in the air
          L(c, '2,4 18,4 3,12 17,12', NW.hi);
          ball(c, 4, 4, 16, 12, NW);
          on(c, '6,5~14,11', ORG.m);
          on(c, '6,5:10,7', ORG.l);
          on(c, '11,10:14,11 13,8:14,9', ORG.d);
          on(c, '8,8 11,7 12,10 9,10 10,9 7,7 12,8', K);
          ball(c, 7, 2, 13, 6, NW);
          on(c, '8,5:12,6', ORG.m);
          L(c, '8,3 12,3', K);
          L(c, '8,2 12,2', NW.hi);
          return;
        }
        L(c, '8,3 10,2 12,3 9,3:11,4', CREST);
        ball(c, 6, 3, 14, 8, NW, 0.3);
        L(c, '2,8:5,9 15,8:18,9', NW.m); // the feet, splayed
        L(c, '2,8 4,8 18,8 16,8', NW.hi);
        ball(c, 5, 4, 15, 9, NW, -0.35);
        L(c, '7,6 13,6', K);
        L(c, '7,5 13,5', NW.hi);
        on(c, '6,8-14,8', NW.dd);
        on(c, '7,9:13,9', ORG.m);
        on(c, '9,9 12,9', K);
        on(c, '10,5 9,7 11,6', NW.l);
      },
    });

    const SWM = P('#9a7242', { l: '#c09a5e', hi: '#dcc08a', d: '#6e4a2a', dd: '#4e3420' }),
      COP = hex('#a8603a'),
      SLATE = P('#565663', { l: '#6e6e7c', d: '#42424e' });
    /** A legless body along a bent line, four rows thick, thinning to the tail on the right. */
    const worm = (c, s, taper = 9) => {
      const p = path(s),
        n = p.length,
        cols = [SWM.l, SWM.hi, SWM.m, COP];
      p.forEach(([x, y], i) => {
        const t = i > n - 1 - taper ? Math.max(1, Math.round((4 * (n - 1 - i)) / taper)) : 4;
        for (let k = 0; k < t; k++) c.set(x, y + 4 - t + k, cols[Math.floor((k * 4) / t)]);
        if (i % 3 === 0 && t === 4) c.set(x, y, SWM.d); // the thin dark line on the back
        if (i % 5 === 2 && t === 4) c.set(x, y + 1, SWM.l);
      });
    };
    const coil = (c, s) => {
      stroke(c, s, 3, COP);
      stroke(c, s, 2, SWM.m);
      stroke(c, s, 1, SWM.hi);
    };
    add('slow-worm-bronze', {
      res: 3,
      w: 36,
      h: 12,
      need: 'side used sideUsed',
      sw: 27,
      sh: 18,
      u: [42, 15],
      su: [33, 21],
      f(c, used) {
        if (used) {
          worm(c, '9,9 16,8 24,9 32,8 39,9');
          stroke(c, '10,9 6,5', 3, SWM.m); // the head raised
          stroke(c, '10,9 6,5', 1, SWM.hi);
          L(c, '11,11:12,12 9,10:10,10', COP);
          L(c, '4,4:8,6', SWM.m);
          L(c, '5,3:7,3 4,4:7,4', SWM.l);
          L(c, '4,6:7,6', COP);
          L(c, '5,5', K);
          L(c, '2,6:3,6 2,5 2,7', hex('#5a2a30')); // the forked tongue
          return;
        }
        worm(c, '4,6 10,5 18,6 26,5 33,6');
        L(c, '2,6:5,9', SWM.m);
        L(c, '3,5:5,5 2,6:5,6', SWM.l);
        L(c, '2,9:5,9', COP);
        L(c, '3,7', K);
        L(c, '2,8:3,8', SWM.d);
      },
      s(c, used) {
        if (used) {
          L(c, '2,9:6,18 27,10:30,18', mix(MUD, 0.9)); // two clods hold the slate up
          L(c, '2,9:6,9 27,10:30,10 2,10:2,15', lite(MUD));
          L(c, '7,13:26,18', hex('#221d1c'));
          coil(c, '21,15 12,15 9,12 13,10 19,10 22,12 19,14 14,13');
          L(c, '14,12:16,13', SWM.l);
          L(c, '14,13', K);
          L(c, '10,17:22,18', COP);
          L(c, '10,17:20,17', SWM.m);
          c.poly([[2, 5], [30, 3], [30, 7], [2, 9]], SLATE.m); // the slate
          L(c, '2,5-30,3', SLATE.l);
          L(c, '2,9-30,7', SLATE.d);
          L(c, '12,5-15,7 22,4-23,6 7,6', SLATE.d);
          L(c, '18,5:20,5', SLATE.l);
          return;
        }
        coil(c, '21,5 13,3 8,6 12,9 19,9 22,12 17,14 9,13');
        L(c, '22,3:23,4 23,2', COP); // the tail tip
        L(c, '10,6 16,9 20,11', SWM.d);
        L(c, '4,9:9,13', SWM.m); // the head, a little raised
        L(c, '5,8:8,8 4,9:8,10', SWM.l);
        L(c, '5,9:6,9', SWM.hi);
        L(c, '4,13:9,13 9,11:9,12', COP);
        L(c, '5,11 8,11', K);
        L(c, '6,13:7,13', SWM.d);
      },
    });
  }

  /* ---------- the moth and the crawling things ---------- */
  {
    /** The edge of an oval, only over what is drawn: a seam between plates. */
    const ring = (c, x0, y0, x1, y1, col) => {
      const cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        rx = (x1 - x0 + 1) / 2,
        ry = (y1 - y0 + 1) / 2,
        inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) if (inside(x, y) && c.get(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) c.set(x, y, col);
    };

    const CH = P('#5a3a2a', { l: '#74503a', d: '#432a1e', dd: '#301e16' }),
      THX = P('#6e3a2a', { l: '#8a4e38', d: '#522a1e' }),
      OR = P('#c8663a', { l: '#d88248', d: '#a04c2a' }),
      SPOT = hex('#2e3448'),
      SPOTL = hex('#52608a');
    add('moth-garden-tiger', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      sh: 16,
      u: [44, 24],
      su: [32, 24],
      f(c, used) {
        if (used) {
          c.poly([[20, 11], [8, 12], [4, 16], [9, 21], [19, 18]], OR.m); // a hindwing, mirrored below
          L(c, '8,12-19,11', OR.l);
          on(c, '6,19:12,21 14,18:19,19', OR.d);
          L(c, '7,14~10,17 13,13~16,16 12,18:13,19', SPOT);
          L(c, '8,15 14,14', SPOTL);
          c.poly([[20, 5], [9, 2], [3, 5], [5, 11], [19, 10]], CH.m); // a forewing
          L(c, '9,2-3,5 9,2-20,5', CH.l);
          L(c, '5,10-19,10', CH.d);
          on(c, '6,3-9,9 5,7-9,5 11,3-12,9 14,4-13,7 14,7-17,9 16,4-18,7 9,7:10,7', CREAM.m); // the cream marbling
          on(c, '6,4 12,5 17,6', CREAM.l);
          c.mirror();
          L(c, '19,3-16,2 24,3-27,2', CH.dd); // feelers
          ball(c, 19, 9, 24, 20, OR);
          on(c, '19,12:24,12 19,15:24,15 20,18:23,18', SPOT);
          ball(c, 18, 3, 25, 10, THX);
          on(c, '19,4:24,4', RED.m);
          L(c, '20,2:23,3', CH.dd);
          return;
        }
        c.poly([[13, 3], [3, 14], [5, 17], [13, 16]], CH.m); // wings folded like a roof
        L(c, '13,3-3,14', CH.l);
        L(c, '5,17-13,16', CH.d);
        on(c, '11,6-6,12 5,14-11,15 9,9-12,13 12,7-12,9 7,15-8,16 4,13-6,14', CREAM.m);
        on(c, '10,7 6,14', CREAM.l);
        c.mirror();
        on(c, '14,3:25,17', CH.d);
        on(c, '16,6-21,12 22,14-16,15 18,9-15,13 15,7-15,9 20,15-19,16 23,13-21,14', CREAM.d);
        L(c, '13,3:14,12', CH.dd); // the ridge
        L(c, '13,3:13,10', CH.l);
        L(c, '9,15-5,17 18,15-22,17', CH.dd); // feelers
        ball(c, 10, 10, 17, 17, THX);
        L(c, '10,13:17,13', RED.m);
        L(c, '11,14:16,17', CH.dd);
        L(c, '11,15 16,15', hex('#8a8474'));
        L(c, '13,16:14,17', CH.m);
      },
      s(c, used) {
        if (used) {
          L(c, '3,3~8,8', C.glow); // the light it flutters at
          L(c, '4,4:6,6', hex('#f0ecc0'));
          L(c, '5,2 2,5 9,5 5,9', C.flameLight);
          c.poly([[17, 13], [22, 3], [29, 4], [27, 12], [20, 15]], OR.m); // the hindwing flashed
          L(c, '23,6~26,9 22,11:23,12', SPOT);
          L(c, '24,7', SPOTL);
          c.poly([[13, 13], [13, 3], [20, 2], [21, 8], [17, 15]], CH.m); // the forewing, up
          L(c, '13,3-13,12 13,3-20,2', CH.l);
          on(c, '14,5-19,4 15,8-19,7 16,3-17,13 14,10-16,11 19,9-19,11', CREAM.m);
          ball(c, 11, 13, 24, 18, OR);
          on(c, '17,13:17,18 20,13:20,18 23,14:23,17', SPOT);
          ball(c, 9, 11, 16, 18, THX);
          L(c, '10,12:10,16', RED.m);
          L(c, '7,13:9,16', CH.dd);
          c.set(8, 14, hex('#8a8474'));
          L(c, '7,13-5,10 8,12-8,9', CH.dd);
          L(c, '11,18-10,21 13,18-13,21 15,18-16,21', CH.dd);
          return;
        }
        L(c, '15,12:21,12 16,13:20,13', OR.m); // a glimpse of the hindwing
        L(c, '17,12 20,12', SPOT);
        c.poly([[8, 4], [20, 5], [25, 10], [24, 12], [9, 11]], CH.m);
        L(c, '8,4-20,5 20,5-25,10', CH.l);
        L(c, '9,11-24,12', CH.d);
        on(c, '10,5-12,10 13,6-18,7 15,8-14,11 17,9-22,10 20,6-20,8 23,10-22,11 11,8:12,8', CREAM.m);
        on(c, '14,6 18,9', CREAM.l);
        ball(c, 4, 4, 11, 11, THX);
        L(c, '8,4:8,9', RED.m);
        L(c, '3,6:5,10', CH.dd);
        c.set(4, 7, hex('#8a8474'));
        L(c, '4,5-2,2 5,4-6,2', CH.dd);
        L(c, '7,11-6,13 10,11-10,13 13,12-14,13', CH.dd);
      },
    });

    const RO = P('#7a4426', { l: '#a0623a', hi: '#c88a58', d: '#5c321e', dd: '#4a2a1c' }),
      LEG = hex('#4a2a1c'),
      WINGP = P('#b89a6a', { l: '#d0b888', d: '#94784e' });
    add('cockroach-brown', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 24],
      su: [21, 15],
      f(c, used) {
        if (used) {
          c.poly([[11, 10], [4, 3], [2, 6], [9, 14]], RO.m); // a wing case, mirrored below
          L(c, '4,3-11,10', RO.hi);
          c.poly([[11, 12], [3, 10], [3, 15], [10, 16]], WINGP.m); // and the wing under it
          L(c, '4,11-10,13 4,13-10,14', WINGP.d);
          L(c, '3,10-10,12', WINGP.l);
          L(c, '11,18-8,21 12,15-8,17', LEG); // legs dangling
          L(c, '12,5-9,2', LEG);
          c.mirror();
          ball(c, 10, 7, 16, 20, RO);
          on(c, '11,11:15,11 11,14:15,14 12,17:14,17', RO.dd);
          ball(c, 10, 5, 16, 10, RO, -0.2);
          L(c, '11,4:15,5', RO.dd);
          L(c, '13,20-13,21', LEG);
          return;
        }
        L(c, '4,7-2,4 2,4-4,2 5,6-7,3 7,3-10,2', LEG); // the whip feelers
        L(c, '7,10-5,12 12,10-11,12 18,10-21,12 14,10-15,12', LEG); // spiny legs
        L(c, '4,12:5,12 10,12:11,12 21,12 15,12:16,12 6,10 19,12', LEG);
        ball(c, 6, 5, 21, 11, RO);
        L(c, '10,5:17,5', RO.hi); // glossy
        L(c, '9,6:12,6', RO.l);
        on(c, '10,8-21,8 15,6-20,10', RO.d);
        ball(c, 3, 5, 9, 11, RO, 0.25); // the shield over the head
        L(c, '5,6:7,6', RO.l);
        L(c, '2,8:3,10', RO.dd);
        c.set(2, 8, K);
      },
      s(c, used) {
        if (used) {
          L(c, '6,8-3,4 8,7-7,3 12,7-13,3 14,8-17,4 5,10-2,8 15,10-18,8', LEG); // on its back, legs waving
          L(c, '3,4:4,4 7,3 13,3:14,3 17,4 2,7 18,7', LEG);
          L(c, '6,12-2,12 14,12-18,12', LEG);
          ball(c, 5, 7, 15, 12, WINGP, 0.2);
          on(c, '6,9:14,9 7,11:13,11 10,7:10,12', RO.d);
          on(c, '5,8:5,11 15,8:15,11 6,12:14,12', RO.m);
          L(c, '8,10:12,12', RO.dd);
          L(c, '9,11 11,11', K);
          return;
        }
        L(c, '8,7-3,2 12,7-17,2 3,2-2,3 17,2-18,3', LEG);
        L(c, '5,10-2,12 15,10-18,12 6,11-5,12 14,11-15,12 4,8-2,8 16,8-18,8', LEG);
        ball(c, 4, 5, 16, 11, RO);
        L(c, '7,5:12,5', RO.hi);
        L(c, '10,6:10,8', RO.d);
        ball(c, 7, 8, 13, 12, RO, 0.3);
        L(c, '8,10:12,12', RO.dd);
        L(c, '8,10 12,10', K);
        L(c, '9,12:11,12', RO.m);
      },
    });

    const JAW = P('#8a4a30', { l: '#a8603e', d: '#6a3824' }),
      HD = P('#2e2a30', { l: '#46414c', hi: '#5e5866', d: '#221f26', dd: '#18161c' }),
      CS = P('#5a3226', { l: '#7a4a34', hi: '#96604a', d: '#44241c', dd: '#321a14' }),
      WP = P('#b8a888', { l: '#d0c4a4', d: '#948668' });
    const stagSide = (c, open) => {
      ball(c, 11, 4, 24, 10, CS);
      L(c, '14,4:20,4', CS.hi);
      on(c, '13,7-24,7', CS.dd);
      on(c, '12,5:13,5', CS.l);
      ball(c, 7, 4, 13, 10, HD);
      L(c, '9,4:11,4', HD.hi);
      L(c, '4,5:8,9', HD.m);
      L(c, '4,5:8,5', HD.l);
      L(c, '4,9:8,9', HD.d);
      c.set(5, 6, HD.hi);
      stroke(c, open ? '4,6 2,4 2,2' : '4,6 2,5 2,2', 2, JAW.m); // the antler jaws
      L(c, open ? '2,2:2,5' : '2,2:2,5', JAW.l);
      L(c, '4,3:5,4', JAW.m);
      if (open) {
        stroke(c, '4,8 2,9 2,10', 2, JAW.d);
        L(c, '5,7:5,8', MOUTH);
      } else L(c, '4,7:5,8', JAW.d);
      L(c, '6,4-7,2', HD.d); // a feeler
    };
    add('stag-beetle-antlered', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sh: 18,
      u: [27, 21],
      su: [33, 21],
      f(c, used) {
        if (used) {
          L(c, '17,14-15,18 20,15-21,18 14,18:15,18 21,18:23,18', HD.dd); // rearing on the hind legs
          L(c, '9,9-6,12 11,11-9,14 6,12:6,13 9,14:9,15', HD.dd);
          tilted(c, 27, 15, (t) => stagSide(t, true), 32, 13, 10);
          return;
        }
        L(c, '9,10-7,12 14,10-14,12 20,10-22,12 6,12:7,12 13,12:14,12 22,12:23,12 17,10-18,12', HD.dd);
        stagSide(c);
      },
      s(c, used) {
        if (used) {
          c.poly([[14, 8], [8, 2], [4, 4], [11, 12]], CS.m); // a wing case up, mirrored below
          L(c, '8,2-14,8', CS.hi);
          L(c, '4,4-11,12', CS.d);
          c.poly([[13, 10], [2, 8], [2, 13], [12, 14]], WP.m); // the wing, whirring
          L(c, '2,8-13,10', WP.l);
          L(c, '3,11-11,12 5,13-11,13', WP.d);
          cut(c, '2,10 2,12 3,13');
          L(c, '13,15-10,18 14,17-13,18', HD.dd);
          stroke(c, '14,16 12,17 12,18', 1, JAW.m);
          c.mirror();
          ball(c, 13, 7, 19, 16, HD);
          L(c, '14,8:16,8', HD.hi);
          L(c, '14,13:18,16', HD.m);
          L(c, '14,13:18,13', HD.l);
          L(c, '14,14 18,14', HD.hi);
          L(c, '15,16:17,16', JAW.d);
          return;
        }
        L(c, '9,12-5,15 17,12-21,15 4,15:5,15 21,15:22,15 8,13-7,15 18,13-19,15', HD.dd);
        ball(c, 7, 5, 19, 14, CS);
        L(c, '10,5:14,5', CS.hi);
        L(c, '13,5:13,8', CS.dd);
        ball(c, 8, 7, 18, 13, HD);
        L(c, '10,7:13,7', HD.hi);
        stroke(c, '9,11 5,9 3,5 4,2', 2, JAW.m); // the antlers spread wide
        L(c, '3,4:3,7 4,2:4,3 5,9:8,10', JAW.l);
        L(c, '6,6:7,7 6,4', JAW.m);
        stroke(c, '16,11 20,9 22,5 21,2', 2, JAW.m);
        L(c, '23,5:23,8 20,10:21,10', JAW.d);
        L(c, '19,6:20,7 20,4', JAW.m);
        L(c, '9,10:17,14', HD.m);
        L(c, '9,10:17,10', HD.l);
        L(c, '9,14:17,14 17,11:17,13', HD.d);
        L(c, '9,11 17,11', HD.hi);
        L(c, '12,13:14,14', JAW.d);
        L(c, '11,8-10,6 15,8-16,6', HD.dd);
      },
    });

    const BE = P('#2e2a30', { l: '#4a4552', hi: '#625c6c', d: '#221f26', dd: '#18161c' }),
      BY = P('#c8a83a', { l: '#e0c050', d: '#9a7e2c' }),
      WI = P('#a9b4b8', { l: '#c8d0d0', d: '#86929a' }),
      PET = P('#a8748a', { l: '#c090a4', d: '#845a6c' }),
      FERN = hex('#5e6a3a');
    /** The bee side-on, its head at x, y. */
    const beeSide = (c, x, y) => {
      ball(c, x + 7, y - 2, x + 18, y + 7, BE);
      on(c, `${x + 11},${y - 2}:${x + 13},${y + 7}`, BY.m); // the yellow band
      on(c, `${x + 11},${y - 2}:${x + 13},${y}`, BY.l);
      on(c, `${x + 11},${y + 5}:${x + 13},${y + 7}`, BY.d);
      on(c, `${x + 16},${y - 1}:${x + 18},${y + 6}`, WH.m); // the white tail
      on(c, `${x + 16},${y + 3}:${x + 18},${y + 6}`, WH.d);
      ball(c, x + 2, y - 3, x + 9, y + 5, BE);
      on(c, `${x + 3},${y - 3}:${x + 5},${y + 5}`, BY.m);
      on(c, `${x + 3},${y - 3}:${x + 5},${y - 1}`, BY.l);
      on(c, `${x + 6},${y - 2} ${x + 8},${y - 1} ${x + 9},${y + 1} ${x + 14},${y - 1}`, BE.hi); // fur
      L(c, `${x},${y}:${x + 2},${y + 3}`, BE.m);
      L(c, `${x},${y}:${x + 1},${y}`, BE.l);
      c.set(x + 1, y + 1, BE.hi);
    };
    add('bumblebee-furry', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [21, 21],
      su: [21, 15],
      f(c, used) {
        if (used) {
          L(c, '6,2~17,7', WI.m); // wings a blur
          L(c, '7,2:15,2 6,4:9,4', WI.l);
          cut(c, '9,3:11,3 13,5:16,5 8,6:9,6 14,2:15,2');
          L(c, '6,13-5,16 9,14-9,17 12,14-14,17', BE.dd); // legs hanging
          L(c, '8,16:10,17 13,16:15,17', BY.l); // loaded with pollen
          L(c, '10,17 15,17', BY.d);
          beeSide(c, 2, 8);
          L(c, '3,8-2,6', BE.dd);
          return;
        }
        L(c, '4,12:5,15', FERN); // a flower to climb into
        L(c, '2,5:8,12', PET.m);
        L(c, '2,5:3,11 5,4:6,5', PET.l);
        L(c, '7,7:8,12 4,12:8,12', PET.d);
        cut(c, '2,12 8,5 2,5');
        L(c, '5,7:8,10', PET.dd);
        L(c, '12,2~18,6', WI.m); // small shiny wings
        L(c, '13,2:16,2', WI.l);
        L(c, '14,4-18,5', WI.d);
        L(c, '15,3~21,7', WI.d);
        L(c, '16,4:19,4', WI.m);
        L(c, '9,13-8,15 13,14-13,15 17,14-19,15 7,15:8,15 12,15:13,15 19,15:20,15', BE.dd);
        beeSide(c, 4, 8);
      },
      s(c, used) {
        if (used) {
          L(c, '2,11:5,12 15,11:18,12', WI.m); // on its back
          L(c, '2,11:4,11 15,11:17,11', WI.l);
          L(c, '6,7-4,3 8,6-8,2 12,6-12,2 14,7-16,3 5,9-2,7 15,9-18,7', BE.dd); // legs waving slowly
          L(c, '4,3:5,3 8,2:9,2 12,2:13,2 16,3:17,3', BE.l);
          ball(c, 4, 5, 16, 12, BE);
          on(c, '4,8:16,9', BY.m);
          on(c, '5,8:9,8', BY.l);
          on(c, '6,11:14,12', WH.d);
          on(c, '7,6 10,7 12,10 8,10', BE.hi);
          return;
        }
        L(c, '2,2~8,9', WI.m); // wings up
        L(c, '3,3:5,5', WI.l);
        L(c, '12,2~18,9', WI.d);
        L(c, '14,3:16,5', WI.m);
        L(c, '6,14-4,15 14,14-16,15 8,15:8,15 12,15:12,15 3,15 17,15', BE.dd);
        ball(c, 4, 4, 16, 15, BE);
        on(c, '4,4:16,7', BY.m);
        on(c, '5,4:10,5', BY.l);
        on(c, '13,6:16,7', BY.d);
        on(c, '5,14:15,15', WH.d);
        ball(c, 7, 7, 13, 13, BE, -0.1); // the face
        L(c, '8,9:8,10 12,9:12,10', BE.hi);
        L(c, '8,7-6,3 12,7-14,3', BE.dd);
        on(c, '6,9 14,10 10,12 5,11', BE.hi);
      },
    });

    const G = P('#6e6e76', { l: '#8a8a92', hi: '#a4a4ac', d: '#54545c', dd: '#3e3e46' }),
      UND = P('#9a9484', { l: '#b4ae9c', d: '#7a7466' });
    add('woodlouse-grey', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      u: [24, 24],
      su: [24, 24],
      f(c, used) {
        if (used) {
          ball(c, 3, 3, 20, 21, G); // a tight grey ball
          for (const k of [3, 6]) ring(c, 3 + k, 3, 20 - k, 21, G.d);
          ring(c, 4, 4, 20, 21, G.dd);
          on(c, '8,4:9,6 5,7:6,9 12,4:13,5', G.hi);
          on(c, '11,3:11,21', G.d);
          on(c, '12,6:12,10', G.l);
          on(c, '4,13-11,12 12,12-19,14', G.dd); // where head meets tail
          on(c, '4,12-10,11', G.l);
          return;
        }
        for (let x = 5; x <= 23; x += 3) L(c, `${x},14:${x},16 ${x - 1},17:${x},17`, G.dd); // many small legs
        L(c, '4,11-2,9 4,12-2,12', G.dd); // short feelers
        ball(c, 3, 5, 25, 21, G);
        cut(c, '2,15:26,22');
        for (const x of [6, 9, 12, 15, 18, 21, 23]) {
          on(c, `${x},5-${x - 1},14`, G.dd); // the plates
          on(c, `${x + 1},5-${x},9`, G.hi);
        }
        on(c, '3,14:25,14', G.d);
        on(c, '4,10', K);
        L(c, '25,13:25,14', G.d);
      },
      s(c, used) {
        if (used) {
          ball(c, 3, 4, 20, 21, G); // half rolled
          ring(c, 3, 4, 20, 21, G.d);
          ring(c, 5, 6, 18, 23, G.dd);
          ring(c, 5, 7, 18, 24, G.hi);
          on(c, '6,10~17,22', UND.d); // the soft underside
          for (let y = 12; y <= 18; y += 2) on(c, `7,${y}:10,${y} 13,${y}:16,${y}`, UND.l); // legs folded in
          on(c, '11,10:12,20', UND.d);
          ball(c, 8, 16, 15, 21, G, -0.2);
          L(c, '9,18 14,18', K);
          L(c, '8,17-6,14 15,17-17,14', G.dd);
          on(c, '8,5:10,5 6,7', G.hi);
          return;
        }
        for (const x of [4, 7, 20, 23]) L(c, `${x},14:${x},16 ${x < 12 ? x - 1 : x + 1},17`, G.dd);
        ball(c, 4, 4, 23, 22, G);
        cut(c, '2,16:26,24');
        ring(c, 4, 4, 23, 22, G.d);
        ring(c, 7, 7, 20, 25, G.dd); // the domed plates, one behind the other
        ring(c, 7, 8, 20, 26, G.hi);
        ring(c, 10, 10, 17, 22, G.dd);
        on(c, '8,5:11,5 6,7', G.hi);
        on(c, '4,15:23,15', G.d);
        ball(c, 10, 10, 17, 16, G, -0.2);
        L(c, '11,13 16,13', K);
        L(c, '11,14:16,15', G.d);
        L(c, '10,12-7,9 17,12-20,9 7,9-6,10 20,9-21,10', G.dd);
      },
    });
  }

  /* ---------- the organ grinder's monkey ---------- */
  {
    const MB = P('#5e4430', { l: '#785a40', hi: '#8e6e50', d: '#463224', dd: '#32241a' }),
      FACE = P('#c8b08a', { l: '#d8c4a0', d: '#a08a68' }),
      VEST = P('#8a3a34', { l: '#a04a40', d: '#6a2c2a' }),
      FEZ = P('#a03a30', { l: '#b85044', d: '#7a2a26' }),
      TIN = P('#8f9296', { l: '#b4b7ba', d: '#6a6c72' }),
      HAND = hex('#2e2a2c'),
      CORD = hex('#3a3a44'),
      NAVY = P(C.navy, { l: '#38426a', d: '#1e2440' });
    const fez = (c, x, y) => {
      L(c, `${x},${y}:${x + 5},${y + 3}`, FEZ.m);
      L(c, `${x},${y}:${x + 1},${y + 3}`, FEZ.l);
      L(c, `${x + 5},${y}:${x + 5},${y + 3} ${x},${y + 3}:${x + 5},${y + 3}`, FEZ.d);
      cut(c, `${x},${y} ${x + 5},${y}`);
      L(c, `${x + 3},${y}:${x + 6},${y} ${x + 7},${y}:${x + 7},${y + 2}`, CORD); // the tassel
      L(c, `${x + 7},${y + 3}:${x + 7},${y + 4}`, C.gold);
    };
    const cup = (c, x, y) => {
      L(c, `${x},${y}:${x + 4},${y + 4}`, TIN.m);
      L(c, `${x},${y}:${x + 4},${y} ${x},${y}:${x},${y + 4}`, TIN.l);
      L(c, `${x + 1},${y}:${x + 3},${y}`, TIN.d);
      L(c, `${x + 4},${y + 1}:${x + 4},${y + 4} ${x},${y + 4}:${x + 4},${y + 4}`, TIN.d);
      c.set(x + 2, y + 2, hex('#84482a')); // a spot of rust
    };
    const monkeyFront = (c, y, tip) => {
      stroke(c, `20,${y + 26} 25,${y + 25} 26,${y + 20} 24,${y + 17}`, 2, MB.d); // the tail
      L(c, `23,${y + 17}:23,${y + 19}`, MB.d);
      ball(c, 9, y + 14, 20, y + 28, MB);
      on(c, `9,${y + 15}:20,${y + 24}`, VEST.m); // the faded waistcoat
      on(c, `9,${y + 15}:10,${y + 24}`, VEST.l);
      on(c, `18,${y + 15}:20,${y + 24} 9,${y + 24}:20,${y + 24}`, VEST.d);
      on(c, `13,${y + 15}:16,${y + 24} 12,${y + 15}:17,${y + 17}`, FACE.m); // the pale chest
      on(c, `16,${y + 18}:16,${y + 24} 13,${y + 24}:16,${y + 24}`, FACE.d);
      on(c, `12,${y + 19} 12,${y + 22}`, C.brass);
      on(c, `13,${y + 25}:16,${y + 28}`, MB.l);
      ball(c, 5, y + 22, 12, y + 29, MB); // the haunches
      ball(c, 17, y + 22, 24, y + 29, MB, 0.2);
      L(c, `4,${y + 28}:9,${y + 30} 20,${y + 28}:25,${y + 30}`, HAND);
      L(c, `4,${y + 28}:9,${y + 28} 20,${y + 28}:24,${y + 28}`, MB.d);
      L(c, `6,${y + 30} 8,${y + 30} 22,${y + 30} 24,${y + 30}`, K);
      L(c, `7,${y + 8}:8,${y + 11} 21,${y + 8}:22,${y + 11}`, FACE.d); // ears
      ball(c, 8, y + 4, 21, y + 15, MB);
      L(c, `10,${y + 7}~19,${y + 14}`, FACE.m);
      L(c, `11,${y + 8}:13,${y + 9} 10,${y + 10}:11,${y + 11}`, FACE.l);
      L(c, `13,${y + 6}:16,${y + 7} 14,${y + 8}:15,${y + 8}`, MB.d); // the dark cap comes down in a point
      L(c, `12,${y + 9}:12,${y + 10} 17,${y + 9}:17,${y + 10}`, K);
      L(c, `12,${y + 9} 17,${y + 9}`, hex('#4a3a2a'));
      L(c, `14,${y + 11} 16,${y + 11}`, FACE.d);
      L(c, `9,${y + 7}-10,${y + 14} 20,${y + 7}-19,${y + 14}`, CORD); // the string under the chin
      if (tip) {
        L(c, `12,${y + 12}:17,${y + 14}`, MOUTH); // chattering
        L(c, `13,${y + 12}:16,${y + 12} 13,${y + 14}:16,${y + 14}`, EYE);
        stroke(c, `19,${y + 16} 23,${y + 12} 22,${y + 6} 19,${y + 2}`, 2, MB.m); // an arm up to the fez
        L(c, `23,${y + 7}:23,${y + 12}`, MB.l);
        L(c, `18,${y + 2}:20,${y + 3}`, HAND);
        tilted(c, 12, 8, (t) => fez(t, 2, 2), 20, 15, y + 1);
      } else {
        L(c, `13,${y + 13}:16,${y + 13}`, FACE.d);
        fez(c, 12, y + 1);
        L(c, `19,${y + 16}:21,${y + 22}`, MB.d);
        L(c, `19,${y + 22}:21,${y + 23}`, HAND);
      }
      stroke(c, `9,${y + 16} 6,${y + 19} 4,${y + 19}`, 2, MB.m); // holding out the tin cup
      L(c, `9,${y + 16}-6,${y + 19}`, MB.l);
      cup(c, 2, y + 15);
      L(c, `4,${y + 18}:6,${y + 19}`, HAND);
    };
    const monkeySide = (c, climb) => {
      const head = (x, y) => {
        L(c, `${x + 8},${y + 4}:${x + 9},${y + 7}`, FACE.d); // the ear
        ball(c, x, y, x + 11, y + 10, MB);
        L(c, `${x},${y + 3}~${x + 5},${y + 9}`, FACE.m);
        L(c, `${x - 2},${y + 6}:${x + 1},${y + 9}`, FACE.m); // the muzzle
        L(c, `${x - 2},${y + 6}:${x},${y + 6} ${x + 1},${y + 4}:${x + 2},${y + 5}`, FACE.l);
        L(c, `${x - 2},${y + 7}`, FACE.d);
        L(c, `${x - 2},${y + 9}:${x + 1},${y + 9}`, FACE.d);
        L(c, `${x + 3},${y + 4}:${x + 3},${y + 5}`, K);
        L(c, `${x + 2},${y + 2}:${x + 5},${y + 2}`, MB.d);
        L(c, `${x + 6},${y + 3}-${x + 5},${y + 10}`, CORD);
        fez(c, x + 3, y - 3);
      };
      if (climb) {
        L(c, '5,2:11,34', NAVY.m); // somebody's trouser leg
        L(c, '5,2:6,34', NAVY.l);
        L(c, '10,2:11,34', NAVY.d);
        L(c, '8,9-9,14 7,24-8,29', NAVY.d);
        L(c, '3,34:12,36', C.black);
        L(c, '3,34:10,34', hex('#3a3440'));
        stroke(c, '19,28 22,32 16,34 4,32', 2, MB.d); // the tail curled round it
        L(c, '19,28-22,32', MB.m);
        ball(c, 10, 15, 21, 30, MB);
        on(c, '11,17:19,25', VEST.m);
        on(c, '11,17:12,25', FACE.m);
        on(c, '17,17:19,25 12,25:19,25', VEST.d);
        on(c, '13,17:14,24', VEST.l);
        ball(c, 9, 25, 17, 31, MB, -0.1);
        stroke(c, '11,29 7,29 4,28', 2, MB.m);
        L(c, '3,27:4,29', HAND);
        stroke(c, '14,18 9,16 4,16', 2, MB.l);
        L(c, '3,15:4,17', HAND);
        head(8, 5);
        return;
      }
      stroke(c, '21,27 25,26 26,21 24,17', 2, MB.d); // the tail, curled
      L(c, '22,17:23,19 22,20', MB.d);
      L(c, '21,27-25,26', MB.m);
      ball(c, 10, 13, 22, 28, MB);
      on(c, '11,15:19,24', VEST.m);
      on(c, '11,15:12,23', FACE.m);
      on(c, '17,15:19,24 12,24:19,24', VEST.d);
      on(c, '13,15:14,23', VEST.l);
      on(c, '13,18 13,21', C.brass);
      ball(c, 9, 21, 18, 29, MB, -0.1); // the haunch
      L(c, '5,28:12,30', HAND);
      L(c, '5,28:11,28', MB.d);
      L(c, '6,30 8,30', K);
      stroke(c, '14,17 10,21 6,20', 2, MB.m); // an arm, and the cup
      L(c, '14,17-10,21', MB.l);
      cup(c, 2, 17);
      L(c, '5,20:7,21', HAND);
      head(7, 5);
    };
    add('capuchin-monkey-waistcoat', {
      res: 3,
      w: 30,
      h: 33,
      need: 'side used sideUsed',
      u: [30, 36],
      su: [30, 39],
      f: (c, used) => monkeyFront(c, used ? 3 : 0, used),
      s: monkeySide,
    });
  }

  /* ---------- birds ---------- */
  /** Recolour what is drawn in palette a to the same tones of palette b: a breast, a cap. */
  const tint = (c, s, a, b) => shape(c, s, (p) => (p === a.hi ? b.hi : p === a.l ? b.l : p === a.m ? b.m : p === a.d ? b.d : p === a.dd ? b.dd : null), 1);
  /** A beak pointing left, its root at x, y; open: gaping. */
  const beak = (c, x, y, n, p, open) => {
    if (open) {
      L(c, `${x - n},${y - 1}-${x},${y}`, p.m);
      L(c, `${x - n + 1},${y + 3}-${x},${y + 2}`, p.d);
      L(c, `${x - 1},${y + 1}:${x},${y + 1}`, MOUTH);
    } else {
      L(c, `${x - n},${y}:${x},${y}`, p.m);
      L(c, `${x - Math.max(0, n - 1)},${y + 1}:${x},${y + 1}`, p.d);
    }
  };
  /** Thin legs with toes: [[x, y0, y1], …], w wide; front: toes to both sides. */
  const legs = (c, list, col, w = 1, front) => {
    for (const [x, y0, y1] of list) {
      c.rect(x, y0, x + w - 1, y1, col);
      c.row(y1, x - (front ? 1 : 2), x + w - 1 + (front ? 1 : 0), col);
    }
  };
  const HORN = P('#b0a078', { d: '#8a7c5a' }),
    DARKBEAK = P('#4a4248', { d: '#342e34' }),
    WATER = hex('#7f9ea8'),
    WATERHI = hex('#a4bcc2');

  /* ---------- the yard: two hens, the guinea fowl, the drake ---------- */
  {
    const HB = P('#8a5a34', { l: '#a8743e', hi: '#c08e54', d: '#5e3c24', dd: '#44281a' });
    const speck = (c, s) => {
      on(c, s, CREAM.m);
      on(
        c,
        s.replace(/(\d+),(\d+)/g, (m, x, y) => `${+x + 1},${+y + 1}`),
        HB.dd,
      );
    };
    const henFront = (c, flap) => {
      legs(c, [[9, 24, 27], [15, 24, 27]], YEL.m, 2, true);
      L(c, '9,24:10,24 15,24:16,24', YEL.d);
      ball(c, 6, 11, 20, 25, HB);
      if (!flap) {
        ball(c, 4, 13, 8, 22, HB, 0.3);
        ball(c, 18, 13, 22, 22, HB, 0.3);
        L(c, '5,15:5,19 19,15:19,19', HB.dd);
      }
      speck(c, '9,14 13,13 16,15 11,17 15,18 8,19 12,21 17,21 10,23 14,23 6,16 20,17');
      ball(c, 9, 4, 17, 12, HB, -0.1);
      L(c, '10,2:14,3 9,3 14,4:17,5 16,6:17,7', RED.m); // the comb, flopped over
      L(c, '10,2:13,2', RED.l);
      L(c, '17,6:17,7', RED.d);
      L(c, '11,11:12,14 14,11:15,14', RED.m); // wattles
      L(c, '12,13:12,14 15,12:15,14', RED.d);
      L(c, '10,7 16,7', K);
      if (flap) {
        L(c, '12,7:14,7', YEL.l); // squawking
        L(c, '12,8:14,10', MOUTH);
        L(c, '13,9', TONGUE);
        L(c, '12,11:14,11', YEL.d);
      } else {
        L(c, '12,8:14,9', YEL.m);
        L(c, '12,8:14,8', YEL.l);
        L(c, '13,10', YEL.d);
      }
    };
    add('hen-speckled-brown', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      u: [33, 30],
      su: [39, 30],
      f(c, used) {
        if (used) {
          c.poly([[23, 11], [27, 2], [30, 4], [28, 15]], HB.d); // pecking: the tail goes up
          L(c, '27,2-23,11', HB.m);
          L(c, '28,2:29,3 30,5:30,8', HB.dd);
          legs(c, [[16, 21, 27], [21, 21, 27]], YEL.m, 2);
          L(c, '16,21:17,22 21,21:22,22', YEL.d);
          ball(c, 11, 10, 27, 22, HB);
          ball(c, 7, 13, 16, 22, HB);
          ball(c, 15, 11, 26, 19, HB, 0.25);
          on(c, '16,16-24,18 18,14-25,16', HB.dd);
          L(c, '16,12:20,12', HB.l);
          speck(c, '12,13 9,16 12,18 14,21 19,20 23,20 26,14 10,20 22,12');
          ball(c, 3, 17, 10, 24, HB, -0.1);
          L(c, '4,15:8,16 2,16:3,18', RED.m); // the comb falls forward
          L(c, '4,15:6,15', RED.l);
          L(c, '3,23:4,24 2,25:3,26', YEL.m);
          L(c, '3,26', YEL.d);
          c.set(5, 20, K);
          L(c, '5,27 8,27 11,27', C.straw); // grain
          return;
        }
        c.poly([[18, 13], [22, 5], [25, 7], [24, 18]], HB.d); // a scruffy tail
        L(c, '22,5-18,13', HB.m);
        L(c, '23,4:24,5 25,8:25,10 24,12:25,13', HB.dd);
        legs(c, [[15, 22, 27]], YEL.m, 2);
        stroke(c, '11,22 9,23', 2, YEL.m); // one foot raised
        L(c, '8,25:10,25 8,24', YEL.d);
        L(c, '15,22:16,23', YEL.d);
        ball(c, 8, 11, 23, 22, HB);
        ball(c, 6, 9, 14, 20, HB);
        ball(c, 12, 13, 22, 20, HB, 0.25); // the wing
        on(c, '13,17-20,19 15,15-21,17', HB.dd);
        L(c, '13,14:17,14', HB.l);
        speck(c, '9,12 7,15 10,17 8,19 13,21 17,21 20,20 22,15 14,11 18,12 11,14');
        ball(c, 4, 4, 10, 11, HB, -0.1);
        L(c, '5,2:8,3 4,3 8,4:10,4 9,5:10,6', RED.m); // the comb
        L(c, '5,2:7,2', RED.l);
        L(c, '10,5:10,6', RED.d);
        L(c, '4,10:5,12', RED.m);
        L(c, '5,11:5,12', RED.d);
        beak(c, 4, 7, 2, YEL);
        c.set(6, 6, K);
        c.set(6, 8, RED.m);
      },
      s(c, used) {
        if (!used) return henFront(c);
        c.poly([[13, 13], [5, 4], [2, 9], [4, 19], [13, 21]], HB.m); // a wing flapped out, mirrored below
        L(c, '5,4-13,13', HB.l);
        L(c, '4,8-12,15 3,12-11,17 4,16-12,19', HB.dd);
        L(c, '2,9:2,11 3,17:4,19 5,4:6,5', HB.d);
        speck(c, '6,8 8,12 5,13 9,16 7,18');
        cut(c, '2,13 3,15');
        c.mirror();
        on(c, '26,4:36,21', (p) => (p === HB.m ? HB.d : p === HB.l ? HB.m : null));
        put(c, 27, 30, (t) => henFront(t, true), 6, 0);
      },
    });

    const GREYLEG = P('#7c7a78', { d: '#5a5856' });
    const nnBody = (c, x, y) => {
      put(
        c,
        27,
        33,
        (t) => {
          t.poly([[19, 16], [23, 9], [25, 12], [24, 21]], BLK.d);
          L(t, '23,9-19,16', BLK.l);
          L(t, '24,11:25,13 24,16:25,18', BLK.m);
          legs(t, [[13, 25, 30], [18, 25, 30]], GREYLEG.m, 2);
          L(t, '13,27:14,27 18,27:19,27 13,25:14,25 18,25:19,25', GREYLEG.d); // scaly
          ball(t, 8, 14, 24, 26, BLK);
          ball(t, 13, 16, 23, 23, BLK, 0.2);
          L(t, '14,17:18,17 12,15:14,15', BLK.hi);
          on(t, '14,21-21,22 16,19-22,20', BLK.dd);
          on(t, '10,19 9,22 12,24 16,25 20,24', BLK.l);
        },
        x,
        y,
      );
    };
    const nnHead = (c, x, y, open) => {
      ball(c, x, y, x + 7, y + 6, RED);
      L(c, `${x + 2},${y - 2}:${x + 6},${y - 1} ${x + 3},${y}:${x + 7},${y} ${x + 6},${y + 1}:${x + 7},${y + 1}`, BLK.m); // a scrappy ruff on top
      L(c, `${x + 2},${y - 2}:${x + 4},${y - 2} ${x + 3},${y - 3} ${x + 6},${y - 3}`, BLK.l);
      L(c, `${x + 2},${y + 2}:${x + 3},${y + 3}`, YEL.l); // the yellow eye
      c.set(x + 3, y + 2, K);
      beak(c, x, y + 3, open ? 3 : 2, HORN, open);
      L(c, `${x + 1},${y + 6}:${x + 2},${y + 7}`, RED.d);
    };
    const nnNeck = (c, s) => {
      stroke(c, s, 3, RED.m);
      stroke(c, s, 1, RED.l);
    };
    const nnFront = (c, cocked) => {
      legs(c, [[7, 27, 30], [12, 27, 30]], GREYLEG.m, 2, true);
      L(c, '7,28:8,28 12,28:13,28', GREYLEG.d);
      ball(c, 4, 16, 16, 28, BLK);
      on(c, '6,19:8,19 7,22 11,23 9,25 13,20', BLK.l);
      on(c, '4,19:4,24 16,19:16,24', BLK.dd);
      L(c, '9,9:11,17', RED.m); // the bare red neck
      L(c, '9,9:9,17', RED.l);
      L(c, '11,9:11,17 10,11 10,14', RED.d);
      L(c, '7,16:13,18', BLK.m);
      L(c, '7,16:10,16', BLK.l);
      if (cocked) return tilted(c, 16, 14, (t) => nnHead(t, 5, 5), -24, 9, 7);
      ball(c, 6, 4, 14, 10, RED);
      L(c, '7,2:13,3 8,4:12,4', BLK.m);
      L(c, '8,2:10,2 7,1 11,1', BLK.l);
      L(c, '7,6:8,7 12,6:13,7', YEL.l);
      L(c, '8,6 12,6', K);
      L(c, '9,7:11,7 10,8:10,9', HORN.m);
      L(c, '10,9', HORN.d);
      L(c, '8,10:8,11 12,10:12,11', RED.d);
    };
    add('hen-naked-neck', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 36],
      su: [27, 33],
      f(c, used) {
        if (used) {
          nnBody(c, 9, 3);
          nnNeck(c, '18,19 15,13 9,9'); // craning
          L(c, '17,18:22,21', BLK.m);
          L(c, '17,18:20,18', BLK.l);
          nnHead(c, 5, 5, true);
          return;
        }
        nnBody(c, 0, 0);
        nnNeck(c, '9,15 7,9');
        on(c, '8,11:9,11 9,13:10,13', RED.d);
        L(c, '8,15:13,17', BLK.m);
        L(c, '8,15:11,15', BLK.l);
        nnHead(c, 4, 4);
      },
      s: (c, used) => (used ? put(c, 21, 33, (t) => nnFront(t, true), 4, 0) : nnFront(c)),
    });

    const GF = P('#6c6e78', { l: '#868892', hi: '#a0a2aa', d: '#54565e', dd: '#3e4048' }),
      BLUE = P('#9ab4c4', { l: '#b4cad6', d: '#6a8698' }),
      FLEG = hex('#5a5650');
    const spots = (c, x0, y0, x1, y1) => {
      for (let y = y0, r = 0; y <= y1; y += 2, r++)
        for (let x = x0 + (r % 2 ? 2 : 0); x <= x1; x += 4) on(c, `${x},${y}`, (p) => (p === GF.l || p === GF.m ? WH.l : p === GF.d || p === GF.dd ? WH.d : null));
    };
    const gfHead = (c, x, y, open) => {
      ball(c, x, y, x + 5, y + 5, BLUE);
      L(c, `${x + 2},${y - 1}:${x + 4},${y - 1} ${x + 3},${y}`, C.bone); // the bony casque
      L(c, `${x + 1},${y + 5}:${x + 2},${y + 6}`, RED.m);
      c.set(x + 2, y + 2, K);
      if (open) {
        L(c, `${x - 1},${y + 1}:${x},${y + 1}`, HORN.m);
        L(c, `${x},${y + 2}:${x},${y + 3}`, MOUTH);
        L(c, `${x - 1},${y + 4}:${x},${y + 4}`, HORN.d);
      } else beak(c, x, y + 2, 1, HORN);
    };
    const gfFront = (c, call) => {
      legs(c, [[9, 25, 27], [15, 25, 27]], FLEG, 2, true);
      ball(c, 4, 9, 22, 26, GF);
      spots(c, 5, 10, 22, 26);
      L(c, '12,7:14,11', BLUE.d);
      L(c, '12,7:12,11', BLUE.m);
      ball(c, 10, 3, 16, 9, BLUE);
      L(c, '12,2:14,2 13,3', C.bone);
      L(c, '10,8:10,10 16,8:16,10', RED.m);
      L(c, '11,5 15,5', K);
      if (call) {
        L(c, '12,6:14,6', HORN.m);
        L(c, '12,7:14,8', MOUTH);
        L(c, '12,9:14,9', HORN.d);
      } else {
        L(c, '12,6:14,6 13,7:13,8', HORN.m);
        L(c, '13,8', HORN.d);
      }
    };
    add('guinea-fowl-spotted', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 27,
      sh: 30,
      u: [36, 27],
      f(c, used) {
        if (used) {
          L(c, '19,19-14,23 23,19-28,23 13,24:15,24 28,24:30,24 21,19-21,23', FLEG); // running, legs a blur
          L(c, '17,20-12,21 25,20-31,21', mix(FLEG, 1.3));
          ball(c, 11, 6, 32, 20, GF);
          L(c, '31,16:32,19', GF.d);
          spots(c, 12, 7, 32, 20);
          stroke(c, '13,11 7,8', 2, BLUE.d);
          gfHead(c, 3, 5, true);
          return;
        }
        legs(c, [[14, 20, 24], [19, 20, 24]], FLEG, 2);
        ball(c, 6, 6, 27, 21, GF);
        L(c, '25,18:27,21', GF.d);
        L(c, '26,19:26,21', GF.dd);
        spots(c, 7, 7, 27, 21);
        stroke(c, '9,10 6,7', 2, BLUE.d);
        gfHead(c, 3, 3);
      },
      s: gfFront,
    });

    const GRN = P('#2f5a48', { l: '#447a60', hi: '#62a080', d: '#234436', dd: '#183026' }),
      BR = P('#6e4630', { l: '#885a3e', d: '#523222', dd: '#3e2418' }),
      GY = P('#8a8a90', { l: '#a4a4aa', hi: '#bcbcc0', d: '#6c6c74', dd: '#54545c' }),
      SPEC = hex('#4a6a9a');
    add('mallard-drake', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 33],
      su: [21, 27],
      f(c, used) {
        if (used) {
          c.poly([[16, 16], [10, 4], [15, 2], [20, 14]], GY.d); // the far wing
          L(c, '11,5-17,15 13,3-19,14', GY.dd);
          L(c, '26,21:29,23', WH.m);
          L(c, '27,19 28,18 29,18 30,19', BLK.m);
          L(c, '16,27:17,29 21,27:22,29 14,30:18,30 19,30:23,30', ORA.m); // feet off the ground
          L(c, '14,30 19,30', ORA.d);
          ball(c, 11, 13, 27, 27, GY);
          tint(c, '11,13:17,27', GY, BR);
          tint(c, '24,18:28,27', GY, BLK);
          stroke(c, '13,15 11,10', 3, GRN.m);
          L(c, '12,14:15,14', WH.l);
          ball(c, 7, 4, 15, 11, GRN);
          L(c, '9,5:11,5 12,6', GRN.hi);
          L(c, '3,6:7,6', YEL.m); // quacking
          L(c, '3,6:5,6', YEL.l);
          L(c, '4,9:7,9', YEL.d);
          L(c, '5,7:7,8', MOUTH);
          c.set(10, 7, K);
          c.poly([[19, 17], [23, 4], [30, 2], [33, 9], [26, 20]], GY.m); // the near wing, up
          L(c, '23,4-19,17 23,4-30,2', GY.l);
          L(c, '25,5-22,17 28,4-24,18 31,5-26,19', GY.d);
          on(c, '24,12:29,14', SPEC);
          on(c, '24,11:30,11 24,15:28,15', WH.l);
          on(c, '25,2:33,4', GY.d);
          return;
        }
        L(c, '14,19:15,20 18,19:19,20 12,21:16,21 17,21:21,21', ORA.m); // orange feet
        L(c, '12,21 17,21', ORA.d);
        L(c, '25,10:27,12', WH.m);
        L(c, '24,9 25,8 26,7 27,7 27,8', BLK.m); // the curled tail feather
        ball(c, 7, 9, 26, 19, GY);
        tint(c, '7,9:12,19', GY, BR);
        tint(c, '23,9:27,15', GY, BLK);
        ball(c, 12, 10, 23, 16, GY, 0.2);
        on(c, '13,15-22,16', GY.dd);
        L(c, '13,11:17,11', GY.hi);
        L(c, '16,13:20,14', SPEC); // the blue patch on the wing
        L(c, '15,13:15,14 21,13:21,14', WH.l);
        stroke(c, '9,11 8,7', 3, GRN.m);
        L(c, '8,10:11,10', WH.l); // the white ring
        ball(c, 5, 2, 12, 8, GRN);
        L(c, '7,3:9,3 10,4', GRN.hi);
        L(c, '2,5:5,6', YEL.m);
        L(c, '2,5:5,5', YEL.l);
        L(c, '2,6 4,5', YEL.d);
        c.set(8, 5, K);
        c.set(8, 4, GRN.hi);
      },
      s(c, used) {
        if (used) {
          ball(c, 4, 5, 16, 22, GY); // dabbling: tail up
          tint(c, '4,5:16,9', GY, BLK);
          c.poly([[8, 6], [10, 2], [12, 6]], WH.m);
          L(c, '10,2:10,5', WH.l);
          L(c, '12,4 13,3 14,4', BLK.m);
          on(c, '10,10:10,19', GY.d);
          on(c, '6,12 13,13 8,16 12,17', GY.hi);
          L(c, '2,15:3,18 17,15:18,18', ORA.m);
          L(c, '2,18:4,19 16,18:18,19', ORA.d);
          L(c, '2,20:18,24', WATER);
          L(c, '3,20:7,20 12,20:16,20 5,22:9,22 13,23:16,23', WATERHI);
          L(c, '2,24:18,24', mix(WATER, 0.8));
          return;
        }
        L(c, '5,20:8,21 12,20:15,21', ORA.m);
        L(c, '5,21 12,21 8,21 15,21', ORA.d);
        ball(c, 3, 9, 17, 20, GY);
        tint(c, '5,8~15,17', GY, BR);
        on(c, '7,9:13,10', WH.l);
        ball(c, 6, 2, 14, 9, GRN);
        L(c, '8,3:9,3', GRN.hi);
        L(c, '8,6:12,8', YEL.m);
        L(c, '8,6:12,6', YEL.l);
        L(c, '9,7 11,7 9,8:11,8', YEL.d);
        L(c, '7,5 13,5', K);
        L(c, '7,4 13,4', GRN.hi);
      },
    });
  }

  /* ---------- the garden: robin, sparrow, blackbird, starling, wren ---------- */
  {
    const RB = P('#6e5e44', { l: '#857456', hi: '#9a8a68', d: '#54472f', dd: '#403522' }),
      RR = P('#b85e34', { l: '#cc7a4a', hi: '#dc9460', d: '#96482a', dd: '#763822' }),
      RLEG = hex('#5a4a40');
    const robinFront = (c, sing) => {
      legs(c, [[10, 22, 25], [17, 22, 25]], RLEG, 1, true);
      L(c, '12,21:15,24', RB.d); // the tail tip, behind
      if (sing) {
        ball(c, 3, 7, 24, 23, RB); // singing: the breast swells
        tint(c, '5,6~22,20', RB, RR);
      } else ball(c, 5, 7, 22, 22, RB);
      tint(c, '7,6~20,19', RB, RR); // the red breast, puffed out
      tint(c, '9,18~18,24', RB, CREAM);
      tint(c, '9,18~18,24', RR, CREAM);
      on(c, '7,12-7,19', RB.dd);
      on(c, '20,12-20,19', RB.dd);
      ball(c, 7, 3, 20, 13, RB, -0.1);
      tint(c, '9,5~18,16', RB, RR);
      L(c, '9,7:10,8 17,7:18,8', K);
      L(c, '9,7 17,7', EYE);
      if (sing) {
        L(c, '13,8:14,8', DARKBEAK.m);
        L(c, '12,9:15,11', MOUTH);
        L(c, '13,10:14,11', TONGUE);
        L(c, '12,12:15,12', DARKBEAK.d);
      } else {
        L(c, '13,9:14,10', DARKBEAK.m);
        L(c, '13,11', DARKBEAK.d);
      }
    };
    const robinSide = (c) => {
      c.poly([[22, 12], [27, 5], [29, 7], [25, 16]], RB.d); // the tail tipped up
      L(c, '27,5-22,12', RB.m);
      legs(c, [[14, 21, 25], [18, 21, 25]], RLEG, 1);
      ball(c, 7, 9, 24, 21, RB);
      tint(c, '5,8~15,20', RB, RR);
      tint(c, '9,17~21,23', RB, CREAM);
      tint(c, '11,18~20,23', RR, CREAM);
      ball(c, 13, 10, 24, 18, RB, 0.25);
      on(c, '14,15-22,17 15,13-23,15', RB.dd);
      L(c, '14,11:18,11', RB.l);
      ball(c, 5, 3, 15, 13, RB, -0.1);
      tint(c, '4,5~11,14', RB, RR);
      L(c, '9,6:10,7', K);
      c.set(9, 6, EYE);
      beak(c, 5, 8, 3, DARKBEAK);
    };
    add('robin-redbreast', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 32,
      u: [36, 32],
      su: [44, 28],
      f(c, used) {
        if (!used) return robinFront(c);
        put(c, 28, 28, (t) => robinFront(t, true), 4, 4);
      },
      s(c, used) {
        if (!used) return robinSide(c);
        L(c, '2,23:9,25', MUD); // tugging a worm out of the ground
        L(c, '3,23:7,23', lite(MUD));
        tilted(c, 32, 28, robinSide, 8, 29, 13);
        L(c, '15,7-6,22 16,7-7,22', WORM);
        L(c, '15,7-6,22', lite(WORM));
        L(c, '11,14 9,18', dark(WORM));
        L(c, '14,6:17,7', DARKBEAK.m);
      },
    });

    const SP = P('#7a5e40', { l: '#94744e', hi: '#a88a60', d: '#5c452e', dd: '#4e3a2a' }),
      CAP = P('#7c7a7c', { l: '#94929a', d: '#626064' }),
      CHEEK = P('#b4aa94', { l: '#c8bea8', d: '#948a76' }),
      BELLY = P('#a89878', { l: '#bcae8e', d: '#8a7a5e', dd: '#6e6048' }),
      SLEG = hex('#8a6a58');
    const spFront = (c, o = {}) => {
      if (!o.bath) legs(c, [[11, 19, 21], [16, 19, 21]], SLEG, 1, true);
      ball(c, 6, 7, 21, 20, SP);
      tint(c, '8,9~19,21', SP, BELLY);
      on(c, '6,11 7,13 6,15 7,17 21,11 20,13 21,15 20,17', SP.dd);
      ball(c, 7, 2, 20, 12, SP, -0.1);
      tint(c, '8,2:19,4', SP, CAP); // the grey cap
      tint(c, '7,7~11,11 16,7~20,11', SP, CHEEK);
      on(c, '12,11:15,13 13,14:14,14', BLK.m); // the black bib
      on(c, '15,12:15,13', BLK.d);
      if (o.bath) L(c, '9,7:11,7 16,7:18,7', K);
      else {
        L(c, '10,6:11,7 16,6:17,7', K);
        L(c, '10,6 16,6', EYE);
      }
      if (o.chirp) {
        L(c, '13,7:14,7', DARKBEAK.m);
        L(c, '12,8:15,10', MOUTH);
        L(c, '13,11:14,11', DARKBEAK.d);
      } else {
        L(c, '13,8:14,9', hex('#6e6468'));
        L(c, '13,10:14,10', DARKBEAK.m);
      }
    };
    add('sparrow-house-brown', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      u: [44, 28],
      su: [28, 28],
      f(c, used) {
        if (used) {
          L(c, '3,18~9,23 34,17~40,22 5,11~8,14 36,10~39,13', BELLY.m); // dust flying
          L(c, '4,18:6,19 35,17:37,18 5,11:6,12 36,10:37,11', BELLY.l);
          L(c, '7,22:8,23 38,21:39,22', BELLY.d);
          c.poly([[15, 14], [6, 9], [3, 14], [8, 21], [15, 22]], SP.m); // a wing out, mirrored below
          L(c, '6,9-15,14', SP.l);
          L(c, '6,11-13,16 5,14-12,18 7,18-13,20', SP.dd);
          L(c, '7,12:9,12', CHEEK.m);
          cut(c, '3,16 5,19');
          c.mirror();
          on(c, '29,9:41,22', (p) => (p === SP.m ? SP.d : p === SP.l ? SP.m : null));
          put(c, 28, 24, (t) => spFront(t, { bath: true }), 8, 5);
          L(c, '15,10 18,6 28,7 31,11 13,17 31,18', SP.l); // fluffed up
          L(c, '11,25:32,25', BELLY.d);
          return;
        }
        c.poly([[20, 11], [25, 10], [25, 13], [21, 15]], SP.d);
        L(c, '20,11-25,10', SP.m);
        L(c, '13,19-12,21 17,19-16,21 10,21:12,21 14,21:16,21', SLEG); // hopping
        ball(c, 7, 7, 22, 19, SP);
        tint(c, '5,11~17,21', SP, BELLY);
        ball(c, 12, 8, 22, 16, SP, 0.15);
        on(c, '13,10-16,14 16,9-19,14 19,10-21,14', SP.dd); // the streaked back
        L(c, '12,10:15,10', CHEEK.m);
        ball(c, 4, 3, 13, 11, SP, -0.1);
        tint(c, '5,2:12,4', SP, CAP);
        tint(c, '5,7~10,11', SP, CHEEK);
        on(c, '4,9:7,10 5,11:8,13', BLK.m);
        on(c, '10,5:12,6', SP.dd);
        L(c, '8,5:9,6', K);
        c.set(8, 5, EYE);
        beak(c, 4, 7, 2, DARKBEAK);
      },
      s: (c, used) => (used ? put(c, 28, 24, (t) => spFront(t, { chirp: true }), 0, 4) : spFront(c)),
    });

    const BEAKY = P('#d09a34', { l: '#e0b24a', d: '#a87826' }),
      RING = hex('#d8c060'),
      BLEG = hex('#4a4248');
    add('blackbird-yellow-beak', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 21],
      f(c, used) {
        if (used) {
          c.poly([[17, 10], [21, 3], [24, 4], [21, 13]], BLK.d); // scolding: the tail flicks up
          L(c, '21,3-17,10', BLK.l);
        } else {
          c.poly([[16, 10], [21, 11], [21, 13], [17, 14]], BLK.d);
          L(c, '16,10-21,11', BLK.l);
        }
        legs(c, [[11, 15, 18], [14, 15, 18]], BLEG, 1);
        ball(c, 6, 7, 19, 15, BLK);
        ball(c, 10, 8, 19, 13, BLK, 0.2);
        L(c, '11,9:14,9', BLK.hi); // glossy
        on(c, '11,12-18,13', BLK.dd);
        ball(c, 4, 3, 11, 10, BLK, -0.1);
        L(c, '6,4:8,4', BLK.hi);
        L(c, '6,5:8,7', RING); // the yellow eye ring
        c.set(7, 6, K);
        beak(c, 4, used ? 5 : 6, 2, BEAKY, used);
      },
      s(c, used) {
        const y = used ? 3 : 0;
        legs(c, [[8, 16, 18], [12, 16, 18]], BLEG, 1, true);
        ball(c, 5, 7, 15, 17, BLK);
        L(c, '7,9:8,9', BLK.hi);
        on(c, '5,10:5,14 15,10:15,14', BLK.dd);
        ball(c, 6, 2 + y, 14, 10 + y, BLK, -0.1);
        L(c, `8,${3 + y}:9,${3 + y}`, BLK.hi);
        L(c, `7,${5 + y}:7,${7 + y} 13,${5 + y}:13,${7 + y} 8,${5 + y} 12,${5 + y}`, RING);
        L(c, `8,${6 + y} 12,${6 + y}`, K);
        L(c, `10,${6 + y}:10,${8 + y} 9,${7 + y}:11,${7 + y}`, BEAKY.m);
        L(c, `10,${6 + y}`, BEAKY.l);
        L(c, `10,${8 + y}`, BEAKY.d);
        if (used) {
          L(c, '10,12:10,14 11,15:11,16 10,17:10,18', WORM); // pulling a worm
          L(c, '10,12 11,15', lite(WORM));
          L(c, '8,18:13,18', MUD);
        }
      },
    });

    const ST = P('#443e52', { l: '#5a5468', hi: '#72698a', d: '#342f40', dd: '#262230' }),
      PUR = P('#5e4672', { l: '#745a8a', hi: '#8a70a0', d: '#463456', dd: '#34263f' }),
      GRE = P('#3e5e52', { l: '#52786a', hi: '#669080', d: '#2e463e', dd: '#22342e' }),
      SPK = hex('#b8b094'),
      PLEG = hex('#b08a80');
    const stFront = (c, y) => {
      legs(c, [[8, 16 + y, 18 + y], [12, 16 + y, 18 + y]], PLEG, 1, true);
      ball(c, 5, 7 + y, 15, 17 + y, ST);
      tint(c, `7,${8 + y}~13,${16 + y}`, ST, PUR);
      tint(c, `5,${9 + y}:6,${15 + y} 14,${9 + y}:15,${15 + y}`, ST, GRE);
      on(c, `8,${10 + y} 12,${10 + y} 10,${11 + y} 7,${12 + y} 13,${12 + y} 9,${13 + y} 11,${13 + y} 10,${15 + y} 8,${15 + y} 12,${15 + y} 6,${11 + y} 14,${13 + y}`, SPK); // speckled
      ball(c, 6, 2 + y, 14, 10 + y, PUR, -0.1);
      L(c, `8,${3 + y} 12,${4 + y} 7,${7 + y} 13,${8 + y}`, SPK);
      L(c, `8,${5 + y} 12,${5 + y}`, K);
    };
    add('starling-speckled', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 21],
      su: [21, 24],
      f(c, used) {
        c.poly([[17, 10], [21, 12], [20, 14], [17, 14]], ST.d);
        legs(c, [[11, 15, 18], [14, 15, 18]], PLEG, 1);
        ball(c, 6, 7, 19, 15, ST);
        tint(c, '5,9~11,16', ST, PUR);
        if (used) {
          c.poly([[11, 10], [17, 3], [22, 5], [19, 12]], GRE.m); // wings shivering
          L(c, '17,3-11,10', GRE.l);
          L(c, '18,4-14,11 20,5-17,12', GRE.dd);
          L(c, '23,7:24,8 22,10:23,10', GRE.l);
          L(c, '18,6 16,9 20,8', SPK);
        } else {
          ball(c, 10, 8, 19, 13, GRE, 0.1);
          on(c, '11,12-18,13', GRE.dd);
          L(c, '11,9:13,9', GRE.hi);
        }
        ball(c, 5, 3, 12, 10, PUR, -0.1);
        L(c, '7,4:8,4', PUR.hi);
        on(c, '7,11 9,13 8,15 11,14 13,10 15,9 17,11 14,12 16,13 10,7 11,5 18,13 11,11 6,13 9,9', SPK);
        if (used) L(c, '5,10 4,11 6,12 4,13 5,14', PUR.l); // throat feathers puffed
        c.set(8, 5, K);
        c.set(8, 4, PUR.hi);
        beak(c, 5, used ? 5 : 6, 3, YEL, used);
      },
      s(c, used) {
        if (used) {
          stFront(c, 3);
          L(c, '9,8:11,8', YEL.l); // beak wide, whistling
          L(c, '9,9:11,11', MOUTH);
          L(c, '10,10', TONGUE);
          L(c, '9,12:11,12', YEL.d);
          return;
        }
        stFront(c, 0);
        L(c, '10,6:10,9 9,6:11,6', YEL.m);
        L(c, '10,6', YEL.l);
        L(c, '10,9', YEL.d);
      },
    });

    const WR = P('#7a5a3a', { l: '#94714a', hi: '#aa8658', d: '#54402c', dd: '#402e20' }),
      WBELLY = P('#a88a62', { l: '#bca078', d: '#8a6e4a', dd: '#6e563a' }),
      WLEG = hex('#8a6a58');
    const wrFront = (c, sing) => {
      L(c, '12,2:15,9', WR.d); // the tail cocked straight up
      L(c, '12,2:13,9', WR.m);
      L(c, '12,3:15,3 12,5:15,5 12,7:15,7', WR.dd);
      legs(c, [[11, 23, 25], [16, 23, 25]], WLEG, 1, true);
      ball(c, 5, 10, 22, 24, WR);
      tint(c, '8,13~19,25', WR, WBELLY);
      on(c, '5,14:7,14 5,16:7,16 6,18:8,18 20,14:22,14 20,16:22,16 19,18:21,18 7,20:9,20 18,20:20,20', WR.dd); // barred
      on(c, '10,21:12,21 15,21:17,21 12,23:15,23', WBELLY.d);
      ball(c, 7, 5, 20, 15, WR, -0.1);
      tint(c, '10,11~17,16', WR, WBELLY);
      L(c, '8,8:11,8 16,8:19,8', CREAM.m); // the pale eyebrows
      L(c, '9,9:10,10 17,9:18,10', K);
      L(c, '9,9 17,9', EYE);
      if (sing) {
        L(c, '13,9:14,9', DARKBEAK.m);
        L(c, '12,10:15,12', MOUTH);
        L(c, '13,11:14,12', TONGUE);
        L(c, '13,13:14,13', DARKBEAK.d);
      } else {
        L(c, '13,10:14,11', DARKBEAK.m);
        L(c, '13,12', DARKBEAK.d);
      }
    };
    const wrSide = (c) => {
      c.poly([[17, 11], [20, 3], [23, 4], [21, 13]], WR.d);
      L(c, '20,3-17,11', WR.m);
      on(c, '19,5:22,5 19,7:22,7 18,9:21,9', WR.dd);
      legs(c, [[12, 19, 21], [16, 19, 21]], WLEG, 1);
      ball(c, 6, 9, 21, 19, WR);
      tint(c, '5,13~16,21', WR, WBELLY);
      ball(c, 11, 10, 20, 16, WR, 0.15);
      on(c, '12,11:12,15 14,11:14,15 16,11:16,15 18,12:18,15', WR.dd); // barred wings
      ball(c, 4, 5, 13, 14, WR, -0.1);
      tint(c, '4,10~9,15', WR, WBELLY);
      L(c, '6,7:11,7', CREAM.m);
      L(c, '8,8:9,9', K);
      c.set(8, 8, EYE);
      beak(c, 4, 10, 2, DARKBEAK);
    };
    add('wren-tiny', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sh: 24,
      u: [44, 32],
      su: [32, 28],
      f(c, used) {
        if (!used) return wrFront(c);
        c.poly([[14, 16], [6, 11], [3, 15], [7, 22], [14, 23]], WR.m); // singing: the whole bird shakes
        L(c, '6,11-14,16', WR.l);
        L(c, '5,13-12,17 4,16-11,20 6,20-12,22 8,12-9,21 11,14-11,22', WR.dd);
        cut(c, '3,17 5,20');
        c.mirror();
        on(c, '30,11:41,23', (p) => (p === WR.m ? WR.d : p === WR.l ? WR.m : null));
        put(c, 28, 28, (t) => wrFront(t, true), 8, 4);
      },
      s(c, used) {
        if (!used) return wrSide(c);
        L(c, '8,7:12,23', C.night); // darting into a crack in the wall
        put(c, 28, 24, wrSide, -2, 4);
        L(c, '2,2:8,25 9,2:12,6 9,23:12,25', STONE.m);
        L(c, '2,2:12,2 2,3:2,25', STONE.l);
        L(c, '2,9:8,9 2,17:8,17 5,3:5,8 4,18:4,25 9,6:12,6 6,10:6,16', STONE.d);
        L(c, '3,10:5,10 3,18 6,3:8,3', STONE.l);
        L(c, '8,7:8,22 9,23:12,23', STONE.d);
        L(c, '8,10 8,15 8,19', C.night);
      },
    });
  }

  /* ---------- the roof and the barn: jackdaw, dove, swallow, barn owl ---------- */
  {
    const NAPE = P('#7c7c86', { l: '#9696a0', hi: '#aaaab4', d: '#62626c', dd: '#4c4c56' }),
      SILVER = hex('#d0d4d8'),
      JBEAK = P('#6e6a74', { d: '#504c56' }),
      JLEG = hex('#4a4248');
    const jdFront = (c, peck) => {
      const y = peck ? 2 : 0;
      legs(c, peck ? [[5, 16, 18], [14, 16, 18]] : [[7, 19, 21], [12, 19, 21]], JLEG, 2, true);
      ball(c, 4, 9 - y * 2, 16, 20 - y * 2, BLK);
      L(c, `7,${12 - y * 2}:8,${12 - y * 2}`, BLK.hi);
      ball(c, 5, 3 + y * 2, 15, 11 + y * 2, BLK, -0.1);
      tint(c, `5,${6 + y * 2}:6,${11 + y * 2} 14,${6 + y * 2}:15,${11 + y * 2}`, BLK, NAPE); // the grey shawl
      if (!peck) on(c, '5,11:7,12 13,11:15,12', NAPE.m);
      L(c, `8,${3 + y * 2}:10,${3 + y * 2}`, BLK.hi);
      L(c, `7,${6 + y * 2}:8,${7 + y * 2} 12,${6 + y * 2}:13,${7 + y * 2}`, SILVER); // pale eyes, staring
      L(c, `8,${7 + y * 2} 12,${7 + y * 2}`, K);
      L(c, `10,${7 + y * 2}:10,${9 + y * 3} 9,${7 + y * 2}:11,${7 + y * 2}`, JBEAK.m);
      L(c, `10,${9 + y * 3}`, JBEAK.d);
      if (peck) {
        L(c, '9,17:11,18', C.gold); // something glinting
        L(c, '9,17', EYE);
        L(c, '11,18', dark(C.gold));
      }
    };
    add('jackdaw-grey-nape', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 27],
      su: [21, 21],
      f(c, used) {
        if (used) {
          c.poly([[21, 16], [27, 18], [27, 21], [22, 21]], BLK.d);
          L(c, '21,16-27,18', BLK.l);
          legs(c, [[13, 21, 24], [17, 21, 24]], JLEG, 2);
          c.poly([[14, 13], [12, 4], [16, 3], [18, 12]], BLK.d); // the far wing
          ball(c, 8, 12, 23, 22, BLK);
          c.poly([[14, 14], [19, 3], [25, 4], [26, 10], [21, 17]], BLK.m); // wings half raised
          L(c, '19,3-14,14', BLK.hi);
          L(c, '19,3-25,4', BLK.l);
          L(c, '21,5-17,15 23,6-19,16 25,8-21,16', BLK.dd);
          ball(c, 5, 6, 13, 14, BLK, -0.1);
          tint(c, '10,7:13,14', BLK, NAPE);
          L(c, '7,7:9,7', BLK.hi);
          L(c, '7,8:8,9', SILVER);
          c.set(7, 9, K);
          beak(c, 5, 10, 3, JBEAK, true); // calling
          return;
        }
        c.poly([[18, 12], [24, 13], [24, 16], [19, 17]], BLK.d);
        L(c, '18,12-24,13', BLK.l);
        legs(c, [[11, 18, 21], [15, 18, 21]], JLEG, 2);
        ball(c, 5, 9, 21, 19, BLK);
        ball(c, 10, 10, 21, 16, BLK, 0.2);
        L(c, '11,11:15,11', BLK.hi);
        on(c, '11,15-19,16 13,13-20,14', BLK.dd);
        ball(c, 6, 3, 14, 11, BLK, -0.1); // the head turned back over the shoulder
        tint(c, '6,5:9,11', BLK, NAPE);
        on(c, '5,10:8,12', NAPE.m);
        L(c, '9,3:11,3', BLK.hi);
        L(c, '14,6:17,7', JBEAK.m);
        L(c, '17,7 14,7:16,7', JBEAK.d);
        L(c, '11,5:12,6', SILVER);
        c.set(12, 6, K);
      },
      s: jdFront,
    });

    const DFEET = hex('#b87a78'),
      DBEAK = P('#b89088', { d: '#946c66' });
    const FAN = { hi: WH.l, l: WH.m, m: WH.d, d: WH.dd, dd: hex('#6e6a5e') };
    const dvFront = (c, y, coo) => {
      ball(c, 3, 2 + y, 29, 28 + y, FAN); // the tail spread behind like a fan
      cut(c, `2,${21 + y}:30,${30 + y}`);
      L(c, `16,${18 + y}-4,${12 + y} 16,${18 + y}-7,${5 + y} 16,${18 + y}-12,${3 + y} 16,${18 + y}-16,${2 + y} 16,${18 + y}-20,${3 + y} 16,${18 + y}-25,${5 + y} 16,${18 + y}-28,${12 + y}`, WH.dd);
      on(c, `5,${7 + y}:6,${9 + y} 9,${4 + y}:10,${5 + y} 13,${3 + y}:14,${4 + y}`, WH.m);
      cut(c, `10,${3 + y} 14,${2 + y} 18,${2 + y} 22,${3 + y} 6,${6 + y} 26,${6 + y} 3,${12 + y} 29,${12 + y}`);
      legs(c, [[13, 25 + y, 27 + y], [18, 25 + y, 27 + y]], DFEET, 1, true);
      ball(c, 9, 11 + y, 23, 26 + y, WH, -0.1);
      if (coo) {
        ball(c, 8, 8 + y, 24, 21 + y, WH, -0.25); // the neck swollen
        on(c, `11,${19 + y}-21,${19 + y}`, WH.d);
        ball(c, 12, 4 + y, 20, 11 + y, WH, -0.15);
        L(c, `14,${8 + y} 18,${8 + y}`, K);
        L(c, `15,${10 + y}:17,${10 + y} 16,${11 + y}:16,${12 + y}`, DBEAK.m);
        L(c, `16,${12 + y}`, DBEAK.d);
        return;
      }
      ball(c, 12, 5 + y, 20, 13 + y, WH, -0.15);
      L(c, `14,${8 + y} 18,${8 + y}`, K);
      L(c, `15,${9 + y}:17,${9 + y} 16,${10 + y}`, DBEAK.m);
      L(c, `16,${10 + y}`, DBEAK.d);
      on(c, `12,${16 + y} 15,${19 + y} 19,${17 + y} 17,${22 + y} 13,${22 + y}`, WH.d);
    };
    add('dove-white-fantail', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 33,
      sh: 30,
      u: [39, 33],
      su: [33, 33],
      f(c, used) {
        if (used) {
          L(c, '4,22:5,22 6,23 32,6:33,6 34,7 28,29:29,29 9,5:10,5 8,6', WH.m); // feathers loose
          c.poly([[24, 20], [33, 19], [35, 25], [27, 26]], WH.m);
          L(c, '25,21-33,20 26,23-34,23 27,25-34,25', WH.d);
          c.poly([[18, 14], [13, 3], [19, 2], [22, 13]], WH.d); // the far wing
          L(c, '14,4-19,13 17,3-21,13', WH.dd);
          L(c, '17,25:18,27 21,25:22,27', DFEET);
          ball(c, 11, 13, 27, 25, WH);
          c.poly([[19, 15], [22, 2], [29, 3], [30, 10], [25, 18]], WH.m); // wings up in a clatter
          L(c, '22,2-19,15', WH.hi);
          L(c, '22,2-29,3', WH.l);
          L(c, '24,4-21,15 27,4-23,16 29,6-25,17', WH.d);
          ball(c, 7, 9, 14, 16, WH, -0.1);
          c.set(9, 12, K);
          beak(c, 7, 13, 2, DBEAK);
          return;
        }
        c.poly([[15, 13], [16, 3], [22, 2], [24, 8], [21, 15]], WH.m); // the upright fan
        L(c, '16,12-17,3 17,12-20,3 18,12-23,5 19,13-23,9', WH.d);
        L(c, '16,3-22,2', WH.l);
        cut(c, '18,2 20,2 24,6');
        legs(c, [[11, 19, 21], [14, 19, 21]], DFEET, 1);
        ball(c, 7, 9, 20, 19, WH);
        ball(c, 4, 8, 12, 17, WH); // chest out
        ball(c, 11, 10, 20, 16, WH, 0.25);
        on(c, '12,14-19,16 13,12-19,14', WH.dd);
        ball(c, 7, 3, 13, 9, WH, -0.1);
        c.set(9, 5, K);
        beak(c, 7, 6, 2, DBEAK);
      },
      s: (c, used) => dvFront(c, used ? 3 : 0, used),
    });

    const SWB = P('#2e3c5a', { l: '#4a5c80', hi: '#6478a0', d: '#222c44', dd: '#181f30' }),
      SRED = P('#a8503a', { l: '#c0664a', hi: '#d07c5c', d: '#863c2c', dd: '#6a2e22' }),
      WIRE = hex('#4a464e');
    const swFront = (c, x, twit) => {
      L(c, `${8 + x},18:${8 + x},21 ${12 + x},18:${12 + x},21`, SWB.d); // the tail streamers
      ball(c, 5 + x, 7, 15 + x, 18, CREAM);
      if (!twit) {
        L(c, `${4 + x},9:${5 + x},19 ${15 + x},9:${16 + x},19`, SWB.m); // wings folded
        L(c, `${4 + x},9:${4 + x},18`, SWB.l);
        L(c, `${16 + x},9:${16 + x},19 ${5 + x},20 ${15 + x},20`, SWB.d);
      }
      ball(c, 5 + x, 3, 15 + x, 10, SWB, -0.1);
      L(c, `${7 + x},3:${9 + x},3`, SWB.hi);
      tint(c, `${7 + x},6~${13 + x},12`, SWB, SRED); // the red throat
      on(c, `${9 + x},5:${11 + x},5`, SRED.m);
      L(c, `${7 + x},6 ${13 + x},6`, K);
      L(c, `${7 + x},5 ${13 + x},5`, SWB.hi);
      if (twit) {
        L(c, `${9 + x},6:${11 + x},6`, DARKBEAK.m); // beak wide open
        L(c, `${9 + x},7:${11 + x},9`, hex('#c8a050'));
        L(c, `${10 + x},8:${10 + x},9`, MOUTH);
        L(c, `${9 + x},10:${11 + x},10`, DARKBEAK.d);
      } else L(c, `${10 + x},7:${10 + x},8 ${9 + x},7:${11 + x},7`, DARKBEAK.m);
      L(c, `${8 + x},17:${8 + x},18 ${12 + x},17:${12 + x},18`, DARKBEAK.d);
    };
    add('swallow-forked-tail', {
      res: 3,
      w: 30,
      h: 27,
      need: 'side used sideUsed',
      sw: 21,
      sh: 24,
      u: [45, 24],
      su: [33, 24],
      f(c, used) {
        if (used) {
          c.poly([[15, 13], [24, 19], [30, 21], [21, 13]], SWB.d); // the far wing
          L(c, '24,11-41,6 24,12-41,7 24,13-41,17 24,14-41,18', SWB.d); // the tail forked open
          c.poly([[24, 11], [31, 10], [31, 15], [24, 14]], SWB.m);
          L(c, '27,12:30,13', SWB.d);
          ball(c, 7, 8, 26, 15, SWB);
          tint(c, '7,12:24,16', SWB, CREAM);
          c.poly([[13, 10], [27, 2], [32, 2], [22, 12]], SWB.m); // wings swept back
          L(c, '13,10-27,2', SWB.hi);
          L(c, '17,10-30,3', SWB.dd);
          ball(c, 3, 7, 11, 14, SWB, -0.1);
          tint(c, '3,10:7,14', SWB, SRED);
          L(c, '5,8:7,8', SWB.hi);
          c.set(7, 10, K);
          L(c, '2,10:3,10', DARKBEAK.m);
          return;
        }
        L(c, '2,17:27,17', WIRE); // perched on a wire
        stroke(c, '17,14 20,23', 2, SWB.d); // the streamers hang down
        stroke(c, '19,13 24,22', 2, SWB.m);
        ball(c, 6, 7, 18, 16, SWB);
        tint(c, '5,10~15,17', SWB, CREAM);
        c.poly([[10, 8], [16, 8], [25, 18], [23, 19], [11, 13]], SWB.d); // long wings
        L(c, '10,8-16,8 16,8-25,18', SWB.l);
        L(c, '12,11-22,17', SWB.dd);
        L(c, '12,9:14,9', SWB.hi);
        ball(c, 4, 3, 11, 10, SWB, -0.1);
        L(c, '6,4:8,4', SWB.hi);
        tint(c, '4,6:7,10', SWB, SRED);
        L(c, '4,5:5,5', SRED.m);
        c.set(8, 6, K);
        c.set(8, 5, SWB.hi);
        L(c, '2,6:3,6', DARKBEAK.m);
        L(c, '9,16:10,17 12,16:13,17', DARKBEAK.d);
        L(c, '2,17:8,17 14,17:16,17', WIRE);
      },
      s(c, used) {
        if (!used) {
          L(c, '2,18:18,18', WIRE);
          return swFront(c, 0);
        }
        L(c, '2,18:30,18', WIRE);
        c.poly([[12, 9], [5, 6], [2, 10], [6, 16], [12, 17]], SWB.m); // wings quivering
        L(c, '5,6-12,9', SWB.hi);
        L(c, '4,9-11,12 4,12-11,14 6,15-11,16', SWB.dd);
        cut(c, '2,12 4,15');
        c.mirror();
        on(c, '21,6:30,17', (p) => (p === SWB.m ? SWB.d : null));
        swFront(c, 6, true);
      },
    });

    const OW = P('#e2ddd0', { l: '#f0ece0', hi: '#f8f5ec', d: '#c4bfb0', dd: '#a49e90' }),
      BUFF = P('#b08a50', { l: '#c8a468', hi: '#dcb87c', d: '#8a6a3c', dd: '#6a5030' }),
      FLECK = hex('#8a8478'),
      OLEG = hex('#cdc4ae'),
      TALON = hex('#8a7a58'),
      OBEAK = hex('#c8a898');
    /** The heart of a face, its middle on x, its top at y. */
    const owlFace = (c, x, y, open) => {
      ball(c, x - 8, y, x + 8, y + 13, BUFF, -0.1);
      L(c, `${x - 7},${y + 2}~${x},${y + 12} ${x},${y + 2}~${x + 7},${y + 12} ${x - 2},${y + 11}:${x + 2},${y + 12} ${x - 1},${y + 13}:${x + 1},${y + 13}`, OW.m);
      L(c, `${x - 5},${y + 3}:${x - 2},${y + 4} ${x - 6},${y + 5}:${x - 5},${y + 7} ${x + 2},${y + 3}:${x + 4},${y + 3}`, OW.l);
      L(c, `${x + 5},${y + 8}:${x + 6},${y + 10} ${x + 2},${y + 11}:${x + 4},${y + 11} ${x - 4},${y + 11}:${x - 2},${y + 11}`, OW.d);
      L(c, `${x},${y + 1}:${x},${y + 4}`, BUFF.m); // the dip of the heart
      L(c, `${x},${y + 5}`, BUFF.d);
      L(c, `${x - 2},${y + 7}:${x - 1},${y + 9} ${x + 1},${y + 7}:${x + 2},${y + 9}`, OW.d);
      L(c, `${x - 4},${y + 6}:${x - 3},${y + 7} ${x + 3},${y + 6}:${x + 4},${y + 7}`, K); // black eyes
      L(c, `${x - 4},${y + 6} ${x + 3},${y + 6}`, hex('#4a4552'));
      if (open) {
        L(c, `${x},${y + 8}:${x},${y + 9}`, OBEAK);
        L(c, `${x - 1},${y + 10}:${x + 1},${y + 11}`, MOUTH);
        L(c, `${x},${y + 12}`, dark(OBEAK));
      } else {
        L(c, `${x},${y + 8}:${x},${y + 10}`, OBEAK);
        L(c, `${x},${y + 10}`, dark(OBEAK));
      }
    };
    const post = (c, x0, x1) => {
      L(c, `${x0},30:${x1},33`, POST.m);
      L(c, `${x0},30:${x1},30 ${x0},31:${x0},33`, POST.l);
      L(c, `${x1 - 1},31:${x1},33 ${x0 + 3},32:${x0 + 3},33`, POST.d);
    };
    const owlFront = (c, spread) => {
      post(c, 9, 17);
      L(c, '10,26:11,30 15,26:16,30', OLEG); // long pale legs
      L(c, '11,26:11,29 16,26:16,29', dark(OLEG));
      L(c, '9,30:12,30 14,30:17,30', TALON);
      if (!spread) {
        ball(c, 4, 13, 9, 29, BUFF, 0.1);
        ball(c, 17, 13, 22, 29, BUFF, 0.3);
        L(c, '5,17 6,21 5,24 19,18 20,22 19,25', FLECK);
        L(c, '6,18 5,22 20,19 19,23', OW.d);
      }
      ball(c, 6, 12, 20, 28, OW);
      on(c, '10,18 14,17 12,21 16,22 9,23 13,25 11,27 15,26 8,19', FLECK);
      owlFace(c, 13, 2, spread);
    };
    add('barn-owl-white-face', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      u: [57, 36],
      su: [48, 36],
      f(c, used) {
        if (!used) return owlFront(c);
        c.poly([[23, 13], [12, 5], [4, 6], [2, 14], [6, 23], [23, 26]], OW.m); // a wing spread wide and pale, mirrored below
        L(c, '23,13-12,5 12,5-4,6 23,14-12,6', BUFF.m);
        L(c, '12,5-4,6', BUFF.l);
        L(c, '6,9-8,22 10,8-12,24 14,9-16,25 18,11-19,25', OW.d);
        L(c, '5,12:7,12 9,13:11,13 13,14:15,14 5,17:7,17 10,18:12,18 14,19:16,19 17,16:19,16 8,21:9,21 17,22:19,22', OW.dd);
        L(c, '4,8:8,9 12,8:17,10', OW.l);
        cut(c, '2,16:2,18 4,21 9,24 13,25 17,26');
        c.mirror();
        put(c, 27, 36, (t) => owlFront(t, true), 15, 0);
      },
      s(c, used) {
        if (used) {
          c.poly([[24, 14], [30, 2], [38, 3], [33, 15]], BUFF.d); // swooping: the far wing
          L(c, '31,4-27,13 34,4-30,14', BUFF.dd);
          c.poly([[32, 18], [42, 20], [42, 25], [33, 24]], BUFF.d);
          L(c, '36,19:36,24 39,20:39,25', BUFF.dd);
          L(c, '33,23-42,24', OW.d);
          stroke(c, '20,23 16,29', 2, OLEG); // talons dropping
          stroke(c, '26,23 23,30', 2, OLEG);
          L(c, '14,30:18,31 14,32 16,32 18,32 21,31:25,32 21,33 23,33 25,33', TALON);
          ball(c, 14, 11, 36, 25, OW);
          tint(c, '14,11:36,15', OW, BUFF);
          on(c, '20,19 24,21 28,19 31,22 18,22 26,23', FLECK);
          c.poly([[22, 15], [32, 2], [44, 4], [45, 12], [32, 19]], BUFF.m);
          L(c, '22,15-32,2', BUFF.hi);
          L(c, '32,2-44,4', BUFF.l);
          L(c, '34,4-27,16 38,5-30,17 42,6-33,18', BUFF.dd);
          L(c, '31,8 35,9 39,8 33,13 37,13 41,11 43,7', FLECK);
          L(c, '32,9 36,10 40,9 34,14 38,14', OW.d);
          owlFace(c, 13, 8);
          return;
        }
        post(c, 8, 16);
        L(c, '15,28:20,33', BUFF.d); // the tail
        L(c, '15,30:20,30 15,32:20,32', BUFF.dd);
        L(c, '10,26:11,30', OLEG);
        L(c, '11,26:11,29', dark(OLEG));
        L(c, '8,30:12,30', TALON);
        ball(c, 6, 12, 19, 28, OW);
        on(c, '9,18 11,22 8,23 10,26 12,19', FLECK);
        ball(c, 11, 12, 22, 31, BUFF, 0.1); // the golden back, flecked grey
        on(c, '13,20-20,24 13,24-20,28', BUFF.dd);
        on(c, '14,16 18,17 16,21 20,22 14,26 18,27 20,18', FLECK);
        on(c, '15,17 19,18 17,22 15,27', OW.d);
        owlFace(c, 12, 2);
      },
    });
  }

  return K0.done();
};
