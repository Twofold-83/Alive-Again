/*
 * The buildings of the first library, drawn afresh at paper-doll scale (see lo.js and kit.js): houses, towers, a
 * castle and a church, and the carts, mine carts and boats that went with them. Buildings are scenery seen from
 * outside and far smaller than life, like on a map; carts and small boats are near true size. Front or side view,
 * standing on the bottom edge. Where `post` is given the sprite shades and outlines itself and then draws the thin
 * things (ropes, smoke, glints) on top, so that they are not thickened by the outline.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd, canvas }) => {
  const S = {};
  const D = dark,
    L = lite;
  const sp = (slug, w, h, draw, post) =>
    (S[slug] = post
      ? {
          w,
          h,
          shade: false,
          outline: false,
          draw(c) {
            draw(c);
            c.shade();
            c.outline();
            post(c);
          },
        }
      : { w, h, draw });

  /* ---------- colours of our own ---------- */
  const W = C.wood,
    WD = C.woodDark,
    WL = C.woodLight,
    WP = C.woodPale,
    ST = C.stone,
    STD = C.stoneDark,
    STL = C.stoneLight,
    PLASTER = hex('#bfb08c'),
    PLASTD = hex('#9c8d6c'),
    ROOFRED = hex('#9a3a2e'),
    ROOFBLUE = hex('#3f5f86'),
    ROOFGREEN = hex('#4d6f48'),
    SHINGLE = hex('#6e4c36'),
    THATCH = hex('#a88a42'),
    BARN = hex('#8c2c26'),
    PURPLE = hex('#5d4274'),
    SAND = hex('#b89a52'),
    ICE = hex('#b9d6dc'),
    CANVAS = hex('#cfc7ae'),
    LIT = C.flameLight,
    LIT2 = C.flame,
    DW = hex('#20222e'),
    HOLE = hex('#15131a'),
    MOSS = C.moss;

  /* ---------- helpers ---------- */
  const hs = (x, y) => {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = ((n ^ (n >> 13)) * 1274126177) | 0;
    return ((n ^ (n >> 16)) >>> 0) % 97;
  };
  /** A filled shape whose colour comes from fn(x, y); fn may return null to leave a pixel alone. */
  function shape(c, pts, fn) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i],
          [bx, by] = pts[(i + 1) % pts.length];
        if (ay === by) {
          if (ay === y) xs.push(ax, bx);
        } else if (y >= Math.min(ay, by) && y <= Math.max(ay, by)) xs.push(ax + ((bx - ax) * (y - ay)) / (by - ay));
      }
      if (!xs.length) continue;
      const a = Math.round(Math.min(...xs)),
        b = Math.round(Math.max(...xs));
      for (let x = a; x <= b; x++) {
        const col = fn(x, y, a, b);
        if (col) c.set(x, y, col);
      }
    }
  }
  const box4 = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  /* materials: each gives a colour for a pixel */
  const tiles = (col, seed = 0) => (x, y) => {
    const r = (y / 3) | 0;
    if (y % 3 === 2) return D(col);
    if ((x + r * 2) % 4 === 0) return mix(col, 0.84);
    const h = hs(((x + r * 2) >> 2) + seed, r);
    return h < 7 ? mix(col, 0.7) : h > 90 ? L(col) : col;
  };
  const thatch = (col, seed = 0) => (x, y) => {
    const h = hs(x + seed, (y + (hs(x, 3) % 5)) >> 3);
    return h < 16 ? D(col) : h < 30 ? mix(col, 0.85) : h > 84 ? L(col) : col;
  };
  const stone = (col, bw = 6, bh = 4, seed = 0) => (x, y) => {
    const r = Math.floor(y / bh);
    if (y % bh === 0) return mix(col, 0.8);
    if ((x + (r % 2) * (bw >> 1)) % bw === 0) return mix(col, 0.8);
    const h = hs(Math.floor((x + (r % 2) * (bw >> 1)) / bw) + seed, r);
    return h < 12 ? mix(col, 0.88) : h > 86 ? mix(col, 1.1) : col;
  };
  /** Stone on a round tower: light down the left, dark down the right. */
  const round = (col, x0, x1, bw = 5, bh = 4) => {
    const f = stone(col, bw, bh);
    return (x, y, a, b) => {
      const l = a === undefined ? x0 : a,
        r = b === undefined ? x1 : b;
      const p = f(x, y);
      if (x <= l + 1) return mix(p, 1.18);
      if (x >= r - 1) return mix(p, 0.62);
      if (x >= r - 4) return mix(p, 0.8);
      return p;
    };
  };
  const planksV = (col, n = 4, seed = 0) => (x, y) => (x % n === 0 ? D(col) : hs(x + seed, y >> 2) < 8 ? mix(col, 0.85) : col);
  const planksH = (col, n = 3, seed = 0) => (x, y) => (y % n === 0 ? D(col) : hs(x >> 3, y + seed) < 8 ? mix(col, 0.85) : col);
  const flat = (col) => () => col;

  function win(c, x0, y0, x1, y1, lit, fr = WD) {
    c.rect(x0, y0, x1, y1, fr);
    c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, lit ? LIT : DW);
    if (lit) c.row(y1 - 1, x0 + 1, x1 - 1, LIT2);
    else c.set(x0 + 1, y0 + 1, C.glass);
    if (x1 - x0 >= 4) c.col((x0 + x1) >> 1, y0 + 1, y1 - 1, fr);
    if (y1 - y0 >= 5) c.row((y0 + y1) >> 1, x0 + 1, x1 - 1, fr);
  }
  /** A narrow window with a round head. */
  function arch(c, x0, y0, x1, y1, col, fr) {
    if (fr) {
      c.rect(x0 - 1, y0 + 1, x1 + 1, y1, fr);
      c.row(y0 - 1, x0 + 1, x1 - 1, fr);
      c.row(y0, x0, x1, fr);
    }
    c.rect(x0, y0 + 1, x1, y1, col);
    if (x1 - x0 >= 2) c.row(y0, x0 + 1, x1 - 1, col);
    else c.row(y0, x0, x1, col);
  }
  function door(c, x0, y0, x1, y1, col = W, fr = WD) {
    c.rect(x0 - 1, y0 - 1, x1 + 1, y1, fr);
    c.rect(x0, y0, x1, y1, col);
    for (let x = x0 + 2; x < x1; x += 2) c.col(x, y0, y1, D(col));
    c.set(x1 - 1, (y0 + y1 + 1) >> 1, C.brass);
  }
  function chimney(c, x0, y0, x1, y1, col = ST) {
    shape(c, box4(x0, y0, x1, y1), stone(col, 4, 3));
    c.rect(x0 - 1, y0, x1 + 1, y0 + 1, D(col));
    c.row(y0, x0 - 1, x1, L(col));
  }
  function smoke(c, x, y, n = 4) {
    const col = C.ash;
    for (let i = 0; i < n; i++) {
      const xx = x + [0, 1, 1, 0, -1, 0][i % 6],
        yy = y - i * 2;
      c.set(xx, yy, col);
      if (i % 2) c.set(xx + 1, yy, col);
    }
  }
  function moss(c, x0, y, x1, seed = 1, col = MOSS) {
    for (let x = x0; x <= x1; x++) {
      const h = hs(x + seed, y);
      if (h < 55 && c.get(x, y)) c.set(x, y, col);
      if (h < 22 && c.get(x, y - 1)) c.set(x, y - 1, col);
      if (h < 6 && c.get(x, y - 2)) c.set(x, y - 2, L(col));
    }
  }
  function crack(c, x, y, n, col, seed = 1) {
    for (let i = 0; i < n; i++) {
      c.set(x, y + i, col);
      x += (hs(x + seed, y + i) % 3) - 1;
    }
  }
  /** A wheel with spokes, seen side on. */
  function wheel(c, cx, cy, r, col = W) {
    c.oval(cx - r, cy - r, cx + r, cy + r, D(col));
    c.oval(cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1, col);
    c.oval(cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2, HOLE);
    c.line(cx - r + 2, cy, cx + r - 2, cy, WL);
    c.line(cx, cy - r + 2, cx, cy + r - 2, WL);
    if (r >= 5) {
      const k = Math.round((r - 2) * 0.7);
      c.line(cx - k, cy - k, cx + k, cy + k, col);
      c.line(cx - k, cy + k, cx + k, cy - k, col);
    }
    c.rect(cx - (r > 4 ? 1 : 0), cy - (r > 4 ? 1 : 0), cx + (r > 4 ? 1 : 0), cy + (r > 4 ? 1 : 0), C.iron);
    c.set(cx, cy, C.steel);
  }
  /** Battlements: merlons mw wide with gaps gw, standing on the row y1. */
  function crenels(c, x0, x1, y0, y1, col, mw = 3, gw = 2) {
    for (let x = x0; x <= x1; x += mw + gw) {
      const e = Math.min(x1, x + mw - 1);
      c.rect(x, y0, e, y1, col);
      c.row(y0, x, e, L(col));
    }
  }
  function flag(c, x, y0, y1, col, right = true) {
    c.col(x, y0, y1, C.ironDark);
    const s = right ? 1 : -1;
    c.rect(x + s, y0, x + s * 5, y0 + 2, col);
    c.row(y0 + 1, x + s * 5, x + s * 6, col);
    c.row(y0, x + s, x + s * 4, L(col));
    c.set(x + s * 5, y0 + 2, D(col));
  }

  /* ================= houses ================= */
  sp(
    'house',
    48,
    46,
    (c) => {
      chimney(c, 31, 3, 35, 12);
      shape(c, [[9, 7], [38, 7], [45, 23], [2, 23]], tiles(ROOFRED));
      c.row(7, 9, 38, L(ROOFRED));
      c.line(9, 7, 2, 23, L(ROOFRED));
      c.row(23, 2, 45, D(D(ROOFRED)));
      shape(c, box4(6, 24, 41, 44), (x, y) => (y === 24 ? PLASTD : hs(x >> 2, y >> 2) < 6 ? mix(PLASTER, 0.9) : PLASTER));
      shape(c, box4(5, 42, 42, 44), stone(STD, 5, 3));
      c.col(6, 25, 41, L(PLASTER));
      win(c, 9, 28, 17, 36, true);
      c.row(37, 8, 18, WD);
      win(c, 31, 28, 39, 36, false);
      c.row(37, 30, 40, WD);
      door(c, 21, 31, 27, 44, hex('#5a3a2a'));
      c.row(29, 20, 28, WD);
      // a little attic window in the roof, shuttered
      c.rect(15, 13, 21, 19, D(ROOFRED));
      c.rect(16, 14, 20, 18, DW);
      c.col(18, 14, 18, WD);
      c.row(12, 15, 21, L(ROOFRED));
      crack(c, 37, 38, 4, PLASTD, 3);
      moss(c, 6, 44, 20, 2);
    },
    (c) => smoke(c, 33, 1, 1)
  );

  sp('house-blue', 48, 48, (c) => {
    chimney(c, 9, 10, 13, 22, STD);
    // the gable end towards us
    shape(c, [[23, 3], [24, 3], [45, 26], [2, 26]], tiles(ROOFBLUE, 3));
    shape(c, [[23, 9], [24, 9], [39, 26], [8, 26]], flat(PLASTER));
    c.line(23, 3, 2, 26, L(ROOFBLUE));
    c.line(23, 4, 3, 26, L(ROOFBLUE));
    c.line(24, 8, 39, 25, D(D(ROOFBLUE)));
    c.line(23, 8, 8, 25, D(D(ROOFBLUE)));
    shape(c, box4(8, 26, 39, 46), (x, y) => (hs(x >> 2, y >> 2) < 6 ? mix(PLASTER, 0.9) : PLASTER));
    // dark timbers
    c.row(26, 8, 39, WD);
    c.col(8, 26, 46, WD);
    c.col(39, 26, 46, WD);
    c.col(23, 10, 26, WD);
    c.line(23, 18, 15, 26, WD);
    c.line(24, 18, 32, 26, WD);
    shape(c, box4(7, 44, 40, 46), stone(STD, 5, 3));
    // round attic window, dark
    c.rect(21, 14, 26, 19, WD);
    c.rect(22, 15, 25, 18, DW);
    c.set(22, 15, C.glass);
    win(c, 11, 30, 18, 38, false);
    win(c, 29, 30, 36, 38, true);
    c.row(39, 10, 19, WD);
    c.row(39, 28, 37, WD);
    door(c, 21, 33, 26, 46, hex('#4a4f66'));
    moss(c, 24, 46, 40, 5);
    crack(c, 12, 40, 4, PLASTD, 1);
  });

  sp(
    'cottage',
    48,
    42,
    (c) => {
      chimney(c, 34, 3, 39, 14, ST);
      shape(c, [[2, 25], [4, 17], [9, 10], [17, 6], [31, 6], [39, 10], [44, 17], [46, 25]], thatch(THATCH));
      // the light on the crown, the dark under the eaves, a ragged hem
      for (let x = 12; x <= 30; x++) if (hs(x, 1) < 70) c.set(x, 7, L(THATCH));
      for (let x = 2; x <= 46; x++) {
        c.set(x, 25, D(THATCH));
        if (hs(x, 9) < 45) c.set(x, 26, D(THATCH));
      }
      c.row(13, 14, 33, mix(THATCH, 0.8)); // the binding
      shape(c, box4(6, 26, 42, 40), (x, y) => {
        if (c.get(x, y)) return null;
        return y === 26 || y === 27 ? PLASTD : hs(x >> 2, y >> 1) < 7 ? mix(PLASTER, 0.9) : PLASTER;
      });
      shape(c, box4(5, 38, 43, 40), stone(ST, 4, 3));
      // a low door with a round head
      c.rect(20, 30, 28, 40, WD);
      c.row(29, 21, 27, WD);
      c.rect(21, 31, 27, 40, W);
      c.row(30, 22, 26, W);
      c.col(23, 30, 40, D(W));
      c.col(25, 30, 40, D(W));
      c.set(26, 35, C.brass);
      win(c, 9, 30, 15, 36, true);
      c.col(8, 30, 36, hex('#4d6f48'));
      c.col(16, 30, 36, hex('#4d6f48'));
      win(c, 33, 30, 39, 36, false);
      c.col(32, 30, 36, hex('#4d6f48'));
      c.col(40, 30, 36, hex('#4d6f48'));
      moss(c, 30, 40, 43, 4);
      moss(c, 4, 19, 10, 7);
    },
    (c) => smoke(c, 36, 1, 1)
  );

  sp('shop', 52, 48, (c) => {
    chimney(c, 8, 3, 12, 10, STD);
    shape(c, [[10, 5], [41, 5], [49, 18], [2, 18]], tiles(ROOFGREEN, 5));
    c.row(5, 10, 41, L(ROOFGREEN));
    c.line(10, 5, 2, 18, L(ROOFGREEN));
    c.row(18, 2, 49, D(D(ROOFGREEN)));
    shape(c, box4(5, 19, 46, 46), (x, y) => (y === 19 ? PLASTD : hs(x >> 2, y >> 2) < 6 ? mix(PLASTER, 0.9) : PLASTER));
    c.col(5, 20, 46, L(PLASTER));
    shape(c, box4(4, 44, 47, 46), stone(STD, 5, 3));
    // upstairs
    win(c, 9, 21, 15, 27, false);
    win(c, 36, 21, 42, 27, true);
    // the sign board over the door: a painted coin
    c.rect(20, 20, 31, 27, WD);
    c.rect(21, 21, 30, 26, hex('#31442e'));
    c.oval(24, 22, 27, 25, C.gold);
    c.set(25, 23, C.flameLight);
    // shop window with wares
    c.rect(7, 33, 29, 43, WD);
    c.rect(8, 34, 28, 42, DW);
    c.col(18, 34, 42, WD);
    c.row(42, 8, 28, W);
    for (const [x, col, h] of [[10, C.wine, 4], [12, C.teal, 3], [14, C.mustard, 5], [16, C.glassLight, 3], [20, C.bone, 2], [22, C.rust, 4], [24, C.glassLight, 5], [26, C.forest, 3]]) {
      c.col(x, 42 - h, 41, col);
      c.set(x, 41 - h, L(col));
    }
    c.set(9, 35, C.glass);
    c.set(10, 35, C.glass);
    c.set(9, 36, C.glass);
    // the awning, striped
    for (let x = 5; x <= 31; x++) {
      const col = ((x - 5) >> 2) % 2 ? CANVAS : ROOFGREEN;
      c.col(x, 29, 32, col);
      c.set(x, 29, L(col));
      if ((x - 5) % 4 === 1 || (x - 5) % 4 === 2) c.set(x, 33, col);
    }
    door(c, 35, 32, 42, 46, hex('#5a3a2a'));
    c.rect(37, 34, 40, 37, DW);
    c.set(37, 34, C.glass);
    crack(c, 44, 30, 5, PLASTD, 2);
    moss(c, 4, 46, 16, 9);
  });

  sp(
    'inn',
    64,
    58,
    (c) => {
      chimney(c, 10, 2, 15, 12, ST);
      chimney(c, 47, 4, 51, 12, STD);
      shape(c, [[12, 7], [49, 7], [58, 23], [3, 23]], tiles(SHINGLE, 7));
      c.row(7, 12, 49, L(SHINGLE));
      c.line(12, 7, 3, 23, L(SHINGLE));
      c.row(23, 3, 58, D(D(SHINGLE)));
      // upper floor, jettied out: timbers on plaster
      shape(c, box4(5, 24, 56, 38), (x, y) => (y === 24 ? PLASTD : hs(x >> 2, y >> 2) < 6 ? mix(PLASTER, 0.9) : PLASTER));
      c.row(38, 5, 56, WD);
      c.row(39, 5, 56, D(WD));
      for (const x of [5, 18, 30, 43, 56]) c.col(x, 24, 38, WD);
      c.line(6, 37, 11, 31, WD);
      c.line(55, 37, 50, 31, WD);
      c.line(31, 37, 36, 31, WD);
      win(c, 8, 27, 15, 35, true);
      win(c, 21, 27, 28, 35, false);
      win(c, 46, 27, 53, 35, true);
      // ground floor in stone
      shape(c, box4(7, 40, 54, 56), stone(ST, 6, 4, 2));
      c.col(7, 40, 56, L(ST));
      door(c, 27, 43, 34, 56, hex('#5a3a2a'));
      c.row(41, 26, 35, WD);
      win(c, 11, 44, 20, 51, true);
      win(c, 41, 44, 50, 51, true);
      c.row(52, 10, 21, WD);
      c.row(52, 40, 51, WD);
      // a barrel by the door
      c.rect(36, 50, 40, 56, W);
      c.row(51, 36, 40, C.iron);
      c.row(55, 36, 40, C.iron);
      c.col(36, 50, 56, WL);
      // the hanging sign on its bracket
      c.row(41, 55, 61, C.ironDark);
      c.rect(56, 43, 61, 49, WD);
      c.rect(57, 44, 60, 48, hex('#6b2332'));
      c.rect(58, 45, 59, 47, C.gold);
      c.set(60, 46, C.gold);
      moss(c, 7, 56, 22, 3);
      moss(c, 44, 56, 54, 8);
    },
    (c) => {
      smoke(c, 12, 0, 1);
      c.col(58, 41, 42, C.ironDark);
      c.col(60, 41, 42, C.ironDark);
    }
  );

  sp('barn', 58, 50, (c) => {
    const roof = [[20, 3], [37, 3], [50, 11], [55, 25], [2, 25], [7, 11]];
    shape(c, roof, tiles(SHINGLE, 4));
    shape(c, [[21, 7], [36, 7], [46, 13], [50, 25], [50, 48], [7, 48], [7, 25], [11, 13]], planksV(BARN, 4));
    c.line(20, 3, 7, 11, L(SHINGLE));
    c.line(7, 11, 2, 25, L(SHINGLE));
    c.row(3, 20, 37, L(SHINGLE));
    c.line(21, 7, 11, 13, D(D(BARN)));
    c.line(36, 7, 46, 13, D(D(BARN)));
    c.line(11, 13, 7, 24, D(D(BARN)));
    c.line(46, 13, 50, 24, D(D(BARN)));
    c.col(7, 25, 48, L(BARN));
    // loft hatch
    c.rect(24, 11, 33, 19, CANVAS);
    c.rect(25, 12, 32, 18, HOLE);
    c.rect(25, 16, 30, 18, THATCH);
    c.set(31, 18, THATCH);
    c.row(15, 26, 28, D(THATCH));
    // the great doors, braced
    c.rect(16, 25, 41, 48, CANVAS);
    c.rect(17, 26, 40, 48, mix(BARN, 0.85));
    for (let x = 19; x <= 39; x += 3) c.col(x, 26, 48, D(BARN));
    c.col(28, 26, 48, CANVAS);
    c.col(29, 26, 48, HOLE);
    c.line(17, 26, 27, 48, CANVAS);
    c.line(27, 26, 17, 48, CANVAS);
    c.line(30, 26, 40, 48, CANVAS);
    c.line(40, 26, 30, 48, CANVAS);
    // small windows
    win(c, 9, 30, 13, 35, false, CANVAS);
    win(c, 44, 30, 48, 35, false, CANVAS);
    // wear: lost paint, a loose board
    for (let y = 38; y <= 48; y++) for (let x = 7; x <= 50; x++) if (hs(x, y >> 1) < 5 && c.get(x, y) === BARN) c.set(x, y, mix(BARN, 0.7));
    moss(c, 8, 48, 15, 6);
    moss(c, 42, 48, 50, 2);
  });

  /* ================= towers, castle, church ================= */
  sp('tower', 30, 68, (c) => {
    flag(c, 15, 1, 8, C.red);
    shape(c, box4(6, 14, 23, 66), round(ST, 6, 23));
    // the head, corbelled out
    shape(c, box4(4, 9, 25, 14), round(ST, 4, 25));
    c.row(15, 6, 23, STD);
    crenels(c, 4, 25, 5, 8, ST, 3, 2);
    c.col(4, 5, 14, L(ST));
    c.rect(23, 5, 25, 8, D(ST));
    for (const [x, y, lit] of [[10, 22, 0], [17, 33, 1], [11, 44, 0]]) {
      arch(c, x, y, x + 1, y + 5, lit ? LIT : HOLE, STD);
      if (lit) c.row(y + 5, x, x + 1, LIT2);
    }
    arch(c, 12, 56, 17, 66, hex('#5a3a2a'), STD);
    c.col(14, 56, 66, D(hex('#5a3a2a')));
    c.col(16, 57, 66, D(hex('#5a3a2a')));
    c.row(60, 12, 17, C.iron);
    c.set(16, 62, C.brass);
    crack(c, 19, 17, 9, STD, 4);
    crack(c, 8, 48, 6, STD, 2);
    moss(c, 6, 66, 12, 3);
    moss(c, 18, 66, 23, 1);
    moss(c, 6, 15, 9, 8);
    // ivy up one side
    for (let y = 50; y <= 64; y++) {
      const x = 20 + (hs(3, y) % 3);
      c.set(x, y, hs(x, y) < 40 ? C.leafLight : C.leaf);
      if (hs(y, 2) < 40) c.set(x + 1, y, C.leaf);
    }
  });

  sp(
    'wizard-tower',
    40,
    88,
    (c) => {
      const body = hex('#8a8690');
      // the shaft, a little thinner towards the top
      shape(c, [[14, 40], [25, 40], [27, 86], [12, 86]], round(body, 12, 27, 5, 4));
      // the round room at the top, on corbels
      shape(c, box4(9, 24, 30, 40), round(body, 9, 30, 5, 4));
      c.row(41, 11, 28, D(body));
      c.row(42, 13, 26, D(D(body)));
      c.row(24, 9, 30, D(body));
      // the pointed roof, its tip bent over
      shape(c, [[21, 6], [23, 6], [33, 24], [6, 24]], tiles(PURPLE, 2));
      c.line(21, 6, 6, 24, L(PURPLE));
      c.line(21, 7, 7, 24, L(PURPLE));
      c.rect(22, 3, 24, 6, PURPLE);
      c.rect(24, 1, 26, 3, PURPLE);
      c.set(27, 2, PURPLE);
      c.set(22, 3, L(PURPLE));
      c.set(24, 1, L(PURPLE));
      c.row(24, 6, 33, D(D(PURPLE)));
      // a star and a moon picked out in gold
      c.set(15, 17, C.gold);
      c.set(14, 18, C.gold);
      c.set(15, 18, C.flameLight);
      c.set(16, 18, C.gold);
      c.set(15, 19, C.gold);
      c.set(24, 13, C.gold);
      c.set(25, 14, C.gold);
      c.set(24, 15, C.gold);
      // the lit window of the study: a sickly green light
      const GL = hex('#b7d67a'),
        GL2 = hex('#6f9a4a');
      arch(c, 17, 28, 22, 36, GL, D(D(body)));
      c.row(36, 17, 22, GL2);
      c.row(35, 17, 22, GL2);
      c.col(19, 28, 36, D(D(body)));
      c.col(20, 28, 36, D(D(body)));
      c.row(32, 17, 22, D(D(body)));
      // a little turret hung on the side, with its own cap
      shape(c, box4(27, 50, 33, 60), round(body, 27, 33, 4, 4));
      c.row(61, 28, 32, D(body));
      c.row(62, 29, 31, D(D(body)));
      shape(c, [[30, 42], [30, 42], [35, 50], [25, 50]], tiles(PURPLE, 6));
      c.line(30, 42, 25, 50, L(PURPLE));
      c.rect(30, 53, 30, 56, HOLE);
      // slits and the door
      arch(c, 17, 50, 18, 55, HOLE, D(body));
      arch(c, 20, 64, 21, 69, HOLE, D(body));
      arch(c, 17, 77, 22, 86, hex('#48305a'), D(D(body)));
      c.col(19, 77, 86, D(hex('#48305a')));
      c.set(21, 82, C.gold);
      c.rect(14, 86, 25, 86, STD);
      crack(c, 24, 44, 10, D(body), 5);
      crack(c, 14, 62, 8, D(body), 1);
      moss(c, 12, 86, 16, 4);
      moss(c, 23, 86, 27, 2);
    },
    (c) => {
      // sparks rising from the tip
      c.set(30, 1, hex('#b7d67a'));
      c.set(32, 4, hex('#6f9a4a'));
    }
  );

  sp('castle', 92, 74, (c) => {
    const keep = mix(ST, 0.9);
    // the keep behind
    flag(c, 46, 1, 10, C.red);
    shape(c, box4(31, 12, 60, 44), stone(keep, 6, 4, 3));
    crenels(c, 31, 60, 8, 11, keep, 3, 2);
    c.col(31, 8, 44, L(keep));
    c.rect(58, 12, 60, 44, D(keep));
    arch(c, 37, 18, 39, 25, LIT, STD);
    c.row(25, 37, 39, LIT2);
    c.col(38, 18, 25, STD);
    arch(c, 51, 18, 53, 25, HOLE, STD);
    arch(c, 44, 28, 46, 34, HOLE, STD);
    // the curtain wall and its gate
    shape(c, box4(16, 40, 75, 72), stone(ST, 7, 4, 1));
    crenels(c, 16, 75, 36, 39, ST, 4, 3);
    c.row(40, 16, 75, L(ST));
    c.row(44, 16, 75, STD);
    // gatehouse arch with a portcullis
    c.rect(37, 50, 54, 72, STD);
    c.row(49, 39, 52, STD);
    c.row(48, 41, 50, STD);
    c.rect(39, 52, 52, 72, HOLE);
    c.row(51, 40, 51, HOLE);
    c.row(50, 42, 49, HOLE);
    for (let x = 41; x <= 51; x += 3) c.col(x, 51, 66, C.iron);
    for (let y = 54; y <= 66; y += 4) c.row(y, 39, 52, C.iron);
    for (let x = 41; x <= 51; x += 3) c.set(x, 67, C.steel);
    arch(c, 24, 52, 25, 58, HOLE, STD);
    arch(c, 66, 52, 67, 58, HOLE, STD);
    // the two towers
    for (const [x0, top, f] of [[3, 20, 1], [71, 24, 0]]) {
      const x1 = x0 + 17;
      shape(c, box4(x0 + 2, top + 8, x1 - 2, 72), round(ST, x0 + 2, x1 - 2, 5, 4));
      shape(c, box4(x0, top + 4, x1, top + 9), round(ST, x0, x1, 5, 4));
      c.row(top + 10, x0 + 2, x1 - 2, STD);
      crenels(c, x0, x1, top, top + 3, ST, 3, 2);
      c.col(x0, top, top + 9, L(ST));
      c.rect(x1 - 1, top, x1, top + 3, D(ST));
      arch(c, x0 + 8, top + 16, x0 + 9, top + 22, f ? HOLE : LIT, STD);
      if (!f) c.row(top + 22, x0 + 8, x0 + 9, LIT2);
      arch(c, x0 + 6, top + 32, x0 + 7, top + 38, HOLE, STD);
      moss(c, x0 + 2, 72, x1 - 2, x0);
    }
    flag(c, 11, 11, 20, C.red);
    flag(c, 80, 15, 24, C.red);
    // age: cracks, a fallen merlon, moss and ivy
    crack(c, 27, 44, 10, STD, 3);
    crack(c, 62, 60, 8, STD, 6);
    crack(c, 56, 13, 9, D(keep), 2);
    c.clearRect(58, 36, 61, 39);
    c.clearRect(52, 8, 53, 9);
    moss(c, 20, 72, 36, 11);
    moss(c, 55, 72, 70, 4);
    moss(c, 16, 45, 30, 7);
    for (let y = 46; y <= 70; y++) {
      const x = 71 + (hs(5, y) % 3) - (y > 60 ? 2 : 0);
      c.set(x, y, hs(x, y) < 40 ? C.leafLight : C.leaf);
      if (hs(y, 4) < 45) c.set(x - 1, y, C.leaf);
    }
  });

  sp('church', 56, 80, (c) => {
    const wall = hex('#b4ad9c'),
      wd = hex('#8e8878');
    // the nave
    shape(c, [[24, 40], [46, 40], [52, 54], [20, 54]], tiles(ROOFBLUE, 1));
    c.row(40, 24, 46, L(ROOFBLUE));
    c.row(54, 20, 52, D(D(ROOFBLUE)));
    shape(c, box4(20, 55, 49, 78), (x, y) => (y === 55 ? wd : hs(x >> 2, y >> 2) < 7 ? mix(wall, 0.9) : wall));
    shape(c, box4(19, 76, 50, 78), stone(STD, 5, 3));
    // stained glass, one window dark
    for (const [x, on] of [[26, 1], [34, 1], [42, 0]]) {
      arch(c, x, 60, x + 3, 71, on ? hex('#7f2f3a') : DW, wd);
      if (on) {
        c.rect(x, 64, x + 3, 67, hex('#3f6a8e'));
        c.rect(x + 1, 62, x + 2, 63, C.gold);
        c.rect(x, 68, x + 3, 69, C.gold);
        c.set(x + 1, 65, LIT);
      } else c.set(x, 62, C.glass);
    }
    // the tower with its spire
    shape(c, box4(5, 34, 21, 78), (x, y) => (x === 5 ? L(wall) : x >= 19 ? wd : hs(x >> 2, y >> 2) < 7 ? mix(wall, 0.9) : wall));
    shape(c, box4(4, 76, 22, 78), stone(STD, 5, 3));
    c.row(34, 4, 22, wd);
    c.row(50, 5, 21, wd);
    shape(c, [[13, 9], [13, 9], [23, 33], [3, 33]], tiles(ROOFBLUE, 4));
    c.line(13, 9, 3, 33, L(ROOFBLUE));
    c.line(13, 10, 4, 33, L(ROOFBLUE));
    c.row(33, 3, 23, D(D(ROOFBLUE)));
    // the cross
    c.col(13, 1, 8, C.gold);
    c.row(3, 11, 15, C.gold);
    c.set(13, 1, LIT);
    // belfry openings, a round window, the door
    arch(c, 9, 38, 10, 45, HOLE, wd);
    arch(c, 15, 38, 16, 45, HOLE, wd);
    c.set(15, 43, C.brass);
    c.set(16, 43, C.brass);
    c.set(16, 44, C.brass);
    c.oval(10, 53, 16, 59, wd);
    c.oval(11, 54, 15, 58, hex('#3f6a8e'));
    c.set(13, 56, C.gold);
    c.set(12, 55, hex('#7f2f3a'));
    c.set(14, 57, hex('#7f2f3a'));
    arch(c, 10, 66, 16, 78, hex('#4a2f22'), wd);
    c.col(13, 66, 78, HOLE);
    c.set(12, 72, C.brass);
    c.set(14, 72, C.brass);
    crack(c, 18, 52, 9, wd, 2);
    crack(c, 46, 56, 6, wd, 1);
    moss(c, 5, 78, 12, 2);
    moss(c, 36, 78, 50, 5);
    // a leaning headstone
    c.rect(51, 72, 54, 78, ST);
    c.row(71, 52, 53, ST);
    c.col(51, 72, 78, STL);
    c.set(53, 74, STD);
    c.row(75, 52, 53, STD);
  });

  /* ================= mill, light, far places ================= */
  sp('windmill', 64, 74, (c) => {
    const body = hex('#b3a582'),
      bd = hex('#8f8263');
    shape(c, [[24, 28], [39, 28], [45, 72], [18, 72]], (x, y, a, b) => {
      if (x <= a + 1) return L(body);
      if (x >= b - 3) return bd;
      return y % 6 === 0 ? mix(body, 0.88) : hs(x >> 2, y >> 2) < 7 ? mix(body, 0.9) : body;
    });
    shape(c, box4(17, 70, 46, 72), stone(STD, 5, 3));
    // the cap
    shape(c, [[27, 18], [36, 18], [41, 27], [22, 27]], tiles(ROOFRED, 3));
    c.row(18, 27, 36, L(ROOFRED));
    c.line(27, 18, 22, 27, L(ROOFRED));
    c.row(27, 22, 41, D(D(ROOFRED)));
    // gallery
    c.row(46, 15, 48, WD);
    c.row(47, 16, 47, D(WD));
    for (let x = 15; x <= 48; x += 3) c.col(x, 42, 46, W);
    c.row(42, 15, 48, WL);
    c.line(18, 47, 21, 52, WD);
    c.line(45, 47, 42, 52, WD);
    win(c, 29, 33, 34, 39, false);
    win(c, 29, 51, 34, 57, true);
    door(c, 28, 62, 35, 72, hex('#5a3a2a'));
    crack(c, 38, 50, 9, bd, 4);
    moss(c, 18, 72, 26, 3);
    // the sails: four lattice arms on the wind shaft
    const hx = 31,
      hy = 24,
      SAIL = hex('#c9c0a2'),
      CLOTH = hex('#8f8770'),
      t2 = canvas(c.w, c.h);
    for (const [dx, dy, torn] of [[1, -1, 0], [1, 1, 1], [-1, 1, 0], [-1, -1, 0]]) {
      const px = -dy,
        py = dx; // across the arm
      for (let t = 2; t <= 23; t++) t2.set(hx + dx * t, hy + dy * t, WD);
      for (let t = 7; t <= 23; t++) {
        const gone = torn && t > 15;
        for (let k = 1; k <= 5; k++) {
          const x = hx + dx * t + px * k,
            y = hy + dy * t + py * k,
            rib = (t - 7) % 4 === 0 || k === 5;
          if (gone && !rib) continue;
          if (gone && hs(t, k) < 30) continue;
          t2.set(x, y, rib ? SAIL : CLOTH);
          if (!rib) t2.set(x + dx, y, CLOTH); // close the weave of the diagonal
        }
      }
    }
    t2.outline();
    c.stamp(t2, 0, 0);
    c.rect(hx - 1, hy - 1, hx + 1, hy + 1, C.iron);
    c.set(hx, hy, C.steel);
  });

  sp(
    'lighthouse',
    36,
    88,
    (c) => {
      const WHITE = hex('#cfc8b6'),
        RED = hex('#a3352c');
      shape(c, [[13, 26], [22, 26], [26, 80], [9, 80]], (x, y, a, b) => {
        const col = ((y - 26) / 9) % 2 < 1 ? RED : WHITE;
        if (x <= a + 1) return L(col);
        if (x >= b - 1) return mix(col, 0.6);
        if (x >= b - 3) return mix(col, 0.8);
        return hs(x >> 1, y >> 2) < 5 ? mix(col, 0.86) : col;
      });
      // the gallery and the lantern
      c.rect(10, 24, 25, 25, C.ironDark);
      c.row(24, 10, 25, C.iron);
      for (let x = 10; x <= 25; x += 3) c.col(x, 20, 23, C.iron);
      c.row(20, 10, 25, C.iron);
      c.rect(13, 13, 22, 23, C.ironDark);
      c.rect(14, 14, 21, 22, LIT);
      c.rect(16, 16, 19, 20, hex('#f3e7a8'));
      c.col(17, 14, 22, C.ironDark);
      c.col(14, 14, 22, LIT2);
      c.col(21, 14, 22, LIT2);
      shape(c, [[16, 7], [19, 7], [23, 12], [12, 12]], (x, y) => (x < 16 ? L(RED) : x > 20 ? D(RED) : RED));
      c.col(17, 3, 6, C.ironDark);
      c.set(17, 2, C.steel);
      // windows up the stair, a door
      arch(c, 17, 34, 18, 38, DW, 0);
      arch(c, 16, 50, 17, 54, LIT, 0);
      arch(c, 18, 63, 19, 67, DW, 0);
      arch(c, 15, 72, 19, 80, hex('#3b3f55'), C.ironDark);
      c.set(18, 76, C.brass);
      // rust runs from the gallery, salt stains
      c.col(15, 26, 30, C.rust);
      c.col(21, 26, 28, C.rust);
      crack(c, 12, 56, 7, mix(RED, 0.6), 3);
      // the rock it stands on
      shape(c, [[5, 86], [3, 82], [8, 79], [27, 79], [31, 82], [33, 86]], (x, y) => (y <= 79 || x < 6 ? STL : y >= 85 ? STD : hs(x >> 1, y) < 20 ? STD : ST));
      c.row(86, 3, 33, STD);
      moss(c, 4, 84, 12, 3);
      c.set(28, 80, C.bone);
      c.set(6, 81, C.bone);
    },
    (c) => {
      c.set(11, 17, hex('#e9dfa0'));
      c.set(24, 17, hex('#e9dfa0'));
    }
  );

  sp('pyramid', 92, 52, (c) => {
    const ax = 44,
      SD = hex('#8c7240'),
      SL = hex('#ceb26a');
    // the lit face and the face in shadow, in courses of blocks
    shape(c, [[ax, 2], [ax, 2], [60, 50], [2, 50]], (x, y, a) => {
      const r = (y - 2) >> 2;
      if ((y - 2) % 4 === 3) return mix(SAND, 0.82);
      if ((x + r * 3) % 7 === 0) return mix(SAND, 0.86);
      if (x <= a + 1) return SL;
      const h = hs(Math.floor((x + r * 3) / 7), r);
      return h < 9 ? mix(SAND, 0.88) : h > 88 ? SL : SAND;
    });
    shape(c, [[ax + 1, 2], [ax + 1, 2], [89, 50], [61, 50]], (x, y) => {
      const r = (y - 2) >> 2;
      if ((y - 2) % 4 === 3) return mix(SD, 0.8);
      if ((x + r * 2) % 6 === 0) return mix(SD, 0.86);
      return SD;
    });
    c.line(ax, 2, 60, 50, SL);
    // the capstone still has its casing
    shape(c, [[ax, 2], [ax, 2], [47, 9], [38, 9]], (x) => (x > ax + 1 ? hex('#a8a08c') : hex('#d5cdb6')));
    // the way in, with a lintel
    c.rect(24, 38, 34, 50, SD);
    c.rect(25, 37, 33, 38, SL);
    c.rect(26, 40, 32, 50, HOLE);
    c.row(50, 26, 32, mix(SAND, 0.5));
    c.set(27, 49, mix(SAND, 0.5));
    // fallen blocks, robbers' holes, drifted sand
    c.rect(44, 28, 47, 30, mix(SAND, 0.55));
    c.rect(14, 43, 16, 44, mix(SAND, 0.6));
    c.rect(70, 34, 72, 35, mix(SD, 0.6));
    c.clearRect(1, 48, 4, 50);
    c.rect(6, 49, 12, 50, SL);
    c.rect(64, 49, 74, 50, SAND);
    c.rect(86, 49, 90, 50, SD);
    c.rect(48, 46, 52, 49, SAND);
    c.row(46, 48, 52, SL);
    c.col(52, 46, 49, SD);
    crack(c, 36, 12, 10, mix(SAND, 0.7), 4);
  });

  sp('igloo', 48, 28, (c) => {
    const ID = hex('#86aebb'),
      IL = hex('#e3eeec');
    shape(c, [[10, 26], [10, 14], [14, 7], [21, 3], [31, 3], [38, 7], [42, 14], [42, 26]], (x, y, a, b) => {
      const r = (y + 1) >> 2;
      if ((y + 1) % 4 === 0) return ID;
      if ((x + r * 3) % 7 === 0) return ID;
      if (x >= b - 2) return mix(ICE, 0.8);
      if (y <= 5 || x <= a + 1) return IL;
      return hs(Math.floor((x + r * 3) / 7), r) < 18 ? IL : ICE;
    });
    // the crawl-in porch
    shape(c, [[3, 26], [3, 17], [6, 13], [14, 13], [17, 17], [17, 26]], (x, y, a) => (y === 13 || x <= a + 1 ? IL : (y + 1) % 4 === 0 ? ID : ICE));
    c.rect(6, 18, 14, 26, HOLE);
    c.row(17, 7, 13, HOLE);
    c.row(16, 8, 12, ID);
    c.set(10, 22, mix(LIT2, 0.6)); // a seal-oil lamp far inside
    c.set(10, 21, mix(LIT2, 0.8));
    // drifted snow
    c.row(26, 1, 46, IL);
    c.rect(6, 26, 14, 26, mix(ICE, 0.7));
    c.row(25, 20, 30, IL);
    c.row(25, 38, 45, IL);
    c.row(24, 41, 44, IL);
    // a smoke hole
    c.rect(25, 3, 27, 3, ID);
  });

  sp(
    'tent',
    48,
    34,
    (c) => {
      const RED = hex('#9c2f2a'),
        RD = hex('#6f2222');
      c.col(18, 1, 4, WD);
      // the side wall running back, and the front
      shape(c, [[19, 4], [37, 6], [45, 31], [32, 31]], (x, y) => ((x - y) % 9 === 0 ? mix(RD, 0.85) : RD));
      shape(c, [[18, 4], [18, 4], [32, 31], [4, 31]], (x, y, a) => (x <= a + 1 ? L(RED) : hs(x >> 2, y >> 2) < 6 ? mix(RED, 0.88) : RED));
      // the open flap
      shape(c, [[18, 10], [18, 10], [24, 31], [13, 31]], flat(HOLE));
      c.line(18, 10, 12, 31, RD);
      c.line(18, 9, 25, 31, RD);
      shape(c, [[19, 12], [19, 12], [27, 24], [24, 28]], flat(mix(RED, 0.8)));
      c.set(19, 28, mix(LIT2, 0.7)); // an ember inside
      // patches and a seam
      c.rect(8, 24, 10, 26, hex('#8a7a52'));
      c.set(9, 25, RD);
      c.rect(36, 18, 38, 20, hex('#5e5a4a'));
      c.line(19, 4, 37, 6, L(RED));
      c.row(31, 4, 45, RD);
    },
    (c) => {
      const rope = hex('#8a7a52');
      c.line(6, 26, 1, 31, rope);
      c.line(41, 16, 46, 26, rope);
      c.line(46, 26, 46, 30, rope);
      c.rect(1, 31, 1, 32, WD);
      c.rect(46, 30, 46, 32, WD);
    }
  );

  sp('market-stall', 48, 44, (c) => {
    const RED = hex('#9c2f2a');
    // posts and the back cloth
    c.rect(5, 12, 6, 42, W);
    c.rect(41, 12, 42, 42, W);
    c.col(5, 12, 42, WL);
    c.rect(7, 14, 40, 26, hex('#2b2430'));
    // hanging from the rail: a string of onions, a lantern
    c.row(15, 7, 40, WD);
    c.col(12, 16, 17, hex('#8a7a52'));
    c.rect(11, 18, 13, 19, hex('#b98a4a'));
    c.rect(11, 21, 13, 22, hex('#b98a4a'));
    c.set(12, 20, hex('#8a7a52'));
    c.col(34, 16, 17, C.ironDark);
    c.rect(33, 18, 35, 21, C.ironDark);
    c.rect(34, 19, 34, 20, LIT);
    // the awning: stripes, a scalloped hem
    for (let x = 2; x <= 45; x++) {
      const col = ((x - 2) >> 2) % 2 ? CANVAS : RED;
      const top = x < 4 ? 6 - (x - 2) + 1 : x > 43 ? 5 + (x - 43) : 4;
      c.col(x, top, 11, col);
      c.set(x, top, L(col));
      c.set(x, 11, D(col));
      if ((x - 2) % 4 === 1 || (x - 2) % 4 === 2) c.col(x, 12, 13, col);
    }
    c.rect(22, 8, 24, 9, hex('#8a7a52')); // a patch
    // the counter and what lies on it
    c.rect(3, 27, 44, 29, WL);
    c.row(29, 3, 44, WD);
    shape(c, box4(5, 30, 42, 42), planksV(W, 5));
    c.row(30, 5, 42, D(WD));
    const heap = (x0, x1, y, col) => {
      for (let x = x0; x <= x1; x += 2) {
        c.rect(x, y, x + 1, y + 1, col);
        c.set(x, y, L(col));
      }
      for (let x = x0 + 1; x < x1 - 1; x += 2) {
        c.rect(x, y - 2, x + 1, y - 1, col);
        c.set(x, y - 2, L(col));
      }
    };
    heap(7, 14, 25, hex('#a8382e'));
    heap(17, 22, 25, hex('#5f7f3e'));
    c.rect(26, 24, 31, 26, hex('#a87a3e'));
    c.row(24, 27, 30, hex('#c79a56'));
    c.rect(34, 23, 39, 26, hex('#8a7a52'));
    c.row(23, 34, 39, hex('#c8a548'));
    c.set(36, 22, hex('#c8a548'));
    // a crate and scales' weight below
    c.rect(9, 34, 18, 41, WL);
    c.frame(9, 34, 18, 41, WD);
    c.line(10, 35, 17, 40, WD);
    c.rect(30, 37, 37, 41, hex('#8a7a52'));
    c.row(37, 31, 36, hex('#a8955f'));
    c.set(33, 36, hex('#6f6040'));
  });

  sp(
    'well',
    34,
    42,
    (c) => {
      // posts and the little roof
      c.rect(7, 9, 8, 27, W);
      c.rect(25, 9, 26, 27, W);
      c.col(7, 9, 27, WL);
      shape(c, [[14, 2], [19, 2], [31, 10], [2, 10]], tiles(SHINGLE, 2));
      c.line(14, 2, 2, 10, L(SHINGLE));
      c.row(2, 14, 19, L(SHINGLE));
      c.row(10, 2, 31, D(D(SHINGLE)));
      // the windlass and its crank
      c.rect(9, 15, 24, 16, WL);
      c.row(16, 9, 24, WD);
      c.rect(14, 14, 19, 17, hex('#8a7a52'));
      c.col(15, 14, 17, hex('#6f6040'));
      c.col(17, 14, 17, hex('#6f6040'));
      c.row(15, 27, 29, C.iron);
      c.col(29, 15, 19, C.iron);
      c.row(19, 29, 30, C.ironDark);
      // the stone ring
      shape(c, box4(4, 28, 29, 40), round(ST, 4, 29, 5, 4));
      c.rect(3, 26, 30, 28, STL);
      c.row(28, 3, 30, STD);
      c.rect(8, 26, 25, 26, HOLE);
      c.row(27, 6, 27, ST);
      moss(c, 4, 40, 14, 3);
      moss(c, 20, 40, 29, 6);
      moss(c, 4, 28, 9, 1);
      crack(c, 22, 30, 6, STD, 2);
    },
    (c) => {
      // rope and bucket
      c.col(16, 18, 20, hex('#8a7a52'));
      c.rect(14, 21, 19, 25, W);
      c.row(21, 14, 19, C.iron);
      c.row(24, 14, 19, C.iron);
      c.col(14, 21, 25, WL);
      c.frame(13, 20, 20, 26, K);
      c.rect(14, 21, 19, 25, W);
      c.row(22, 14, 19, C.iron);
      c.row(25, 14, 19, C.ironDark);
      c.col(14, 21, 25, WL);
      c.set(15, 20, hex('#8a7a52'));
      c.set(18, 20, hex('#8a7a52'));
    }
  );

  sp(
    'mine-entrance',
    58,
    42,
    (c) => {
      const R = hex('#6a6670'),
        RD = hex('#494650'),
        RL = hex('#8b8790');
      shape(c, [[2, 40], [4, 28], [9, 18], [16, 10], [26, 4], [36, 3], [45, 8], [51, 17], [54, 28], [55, 40]], (x, y, a, b) => {
        if (x <= a + 1 || (y < 12 && x < 30)) return RL;
        if (x >= b - 3) return RD;
        const h = hs((x + y) >> 2, (y * 2 - x) >> 3);
        return h < 22 ? RD : h > 78 ? RL : R;
      });
      // the mouth, timbered
      c.rect(17, 14, 40, 40, HOLE);
      c.rect(15, 13, 18, 40, W);
      c.col(15, 13, 40, WL);
      c.rect(39, 13, 42, 40, W);
      c.col(42, 13, 40, WD);
      c.rect(13, 10, 44, 13, WL);
      c.row(13, 13, 44, WD);
      c.row(10, 13, 44, WP);
      c.col(20, 10, 13, WD);
      c.col(36, 10, 13, WD);
      c.line(19, 18, 23, 14, W);
      c.line(38, 18, 34, 14, W);
      // deeper timbers, fainter
      c.rect(22, 20, 23, 36, mix(W, 0.5));
      c.rect(34, 20, 35, 36, mix(W, 0.5));
      c.row(20, 22, 35, mix(W, 0.5));
      // the rails run out towards us
      c.line(26, 33, 22, 40, C.steel);
      c.line(31, 33, 35, 40, C.steel);
      c.row(35, 25, 32, WD);
      c.row(38, 23, 34, WD);
      // a lantern on the post, boards nailed across one side, rubble
      c.rect(11, 17, 13, 21, C.ironDark);
      c.rect(12, 18, 12, 20, LIT);
      c.row(16, 11, 14, C.ironDark);
      c.rect(46, 36, 50, 40, R);
      c.row(36, 46, 49, RL);
      c.rect(6, 37, 9, 40, RD);
      c.row(37, 6, 8, R);
      moss(c, 2, 40, 14, 4);
      moss(c, 44, 40, 55, 9);
      moss(c, 20, 6, 34, 2);
    },
    (c) => {
      c.set(10, 19, mix(LIT, 0.8));
      c.set(14, 19, mix(LIT, 0.8));
    }
  );

  sp('bridge', 88, 32, (c) => {
    const top = (x) => Math.round(17 - 7 * Math.sin((Math.PI * (x - 3)) / 81)); // the hump of the deck
    // stone footings at both banks
    shape(c, box4(2, 18, 10, 30), stone(ST, 5, 3));
    shape(c, box4(77, 18, 85, 30), stone(ST, 5, 3));
    c.col(2, 18, 30, STL);
    // trestles
    for (const x of [26, 43, 60]) {
      c.rect(x, top(x) + 3, x + 1, 30, W);
      c.col(x, top(x) + 3, 30, WL);
    }
    c.line(27, 28, 43, 16, WD);
    c.line(44, 16, 60, 28, WD);
    c.line(27, 16, 43, 28, WD);
    c.line(44, 28, 60, 16, WD);
    // deck
    for (let x = 3; x <= 84; x++) {
      const y = top(x);
      c.set(x, y, WP);
      c.set(x, y + 1, x % 4 === 0 ? WD : WL);
      c.set(x, y + 2, x % 4 === 0 ? WD : W);
      c.set(x, y + 3, WD);
    }
    // a plank gone, one hanging
    c.clear(51, top(51));
    c.clear(52, top(52));
    c.clear(51, top(51) + 1);
    c.clear(52, top(52) + 1);
    c.set(53, top(53) + 4, W);
    c.set(53, top(53) + 5, W);
    // railing
    for (let x = 4; x <= 84; x += 8) {
      c.col(x, top(x) - 8, top(x) - 1, W);
      c.set(x, top(x) - 9, WL);
    }
    for (let x = 4; x <= 84; x++) {
      if (x > 60 && x < 68) continue; // a broken stretch
      c.set(x, top(x) - 7, WL);
      if (x < 36 || x > 44) c.set(x, top(x) - 4, W);
    }
    c.line(60, top(60) - 7, 63, top(63) - 3, WL);
    moss(c, 2, 30, 10, 2);
    moss(c, 77, 30, 85, 5);
    moss(c, 2, 18, 8, 4);
  });

  /* ================= ruins ================= */
  const MARBLE = hex('#b3b0a8'),
    MARD = hex('#807d78'),
    MARL = hex('#d6d2c6');
  const flute = (x0, x1) => (x, y) => {
    const k = x - x0,
      n = x1 - x0;
    if (k === 0) return MARL;
    if (k >= n - 1) return MARD;
    return k % 2 ? (k > n / 2 ? MARD : mix(MARBLE, 0.86)) : k > n / 2 ? MARBLE : MARL;
  };
  sp('pillar', 18, 52, (c) => {
    shape(c, box4(5, 9, 12, 44), flute(5, 12));
    // capital with scrolls
    c.rect(2, 2, 15, 4, MARBLE);
    c.row(2, 2, 15, MARL);
    c.rect(2, 5, 4, 7, MARBLE);
    c.rect(13, 5, 15, 7, MARD);
    c.set(3, 6, MARD);
    c.set(14, 6, STD);
    c.rect(4, 5, 13, 6, MARBLE);
    c.rect(4, 7, 13, 8, MARD);
    c.row(7, 5, 9, MARBLE);
    // base
    c.rect(4, 44, 13, 45, MARBLE);
    c.row(44, 4, 9, MARL);
    c.rect(3, 46, 14, 47, MARD);
    c.rect(2, 48, 15, 50, MARBLE);
    c.row(48, 2, 15, MARL);
    c.rect(13, 49, 15, 50, MARD);
    // drum joints, a crack, moss
    c.row(20, 5, 12, MARD);
    c.row(32, 5, 12, MARD);
    crack(c, 9, 21, 8, STD, 3);
    c.clear(15, 2);
    c.clear(15, 3);
    moss(c, 2, 50, 8, 3);
    moss(c, 5, 44, 8, 6);
  });

  sp('pillar-broken', 30, 30, (c) => {
    // the stump, broken off aslant
    shape(c, [[5, 10], [7, 8], [10, 10], [12, 9], [12, 22], [5, 22]], flute(5, 12));
    c.set(7, 8, MARL);
    c.row(10, 9, 11, MARD);
    c.rect(4, 22, 13, 23, MARBLE);
    c.row(22, 4, 9, MARL);
    c.rect(3, 24, 14, 25, MARD);
    c.rect(2, 26, 15, 28, MARBLE);
    c.row(26, 2, 15, MARL);
    c.rect(13, 27, 15, 28, MARD);
    // a fallen drum lying beside it
    for (let y = 21; y <= 28; y++) {
      const col = y === 21 ? MARL : y >= 27 ? MARD : (y - 21) % 2 ? mix(MARBLE, 0.86) : MARBLE;
      c.row(y, 18, 26, col);
    }
    c.oval(24, 21, 28, 28, MARD);
    c.oval(25, 22, 27, 27, mix(MARD, 0.8));
    c.col(18, 22, 27, MARL);
    c.clear(18, 21);
    c.clear(18, 28);
    // chips
    c.rect(15, 27, 16, 28, MARBLE);
    c.rect(1, 28, 1, 28, MARD);
    crack(c, 9, 16, 5, STD, 2);
    moss(c, 2, 28, 9, 3);
    moss(c, 18, 28, 24, 5);
    moss(c, 19, 21, 23, 2);
    // ivy on the stump
    for (const [x, y] of [[6, 13], [6, 15], [7, 16], [6, 18], [5, 20], [7, 20]]) c.set(x, y, C.leafLight);
    for (const [x, y] of [[5, 14], [6, 16], [6, 19], [5, 21]]) c.set(x, y, C.leaf);
  });

  /* ================= carts ================= */
  sp('cart', 50, 28, (c) => {
    // shafts resting on the ground
    c.line(3, 25, 16, 15, W);
    c.line(3, 26, 16, 16, WD);
    c.set(2, 26, WD);
    // the bed and its sides
    shape(c, box4(14, 7, 43, 15), planksH(W, 3, 1));
    c.row(7, 14, 43, WL);
    c.rect(13, 15, 44, 16, WD);
    for (const x of [14, 23, 34, 43]) c.col(x, 5, 15, WD);
    c.set(14, 4, W);
    c.set(43, 4, W);
    // a sack and some straw left in it
    c.rect(30, 3, 37, 6, hex('#8a7a52'));
    c.row(2, 31, 35, hex('#8a7a52'));
    c.row(3, 30, 36, hex('#a8955f'));
    c.set(36, 2, hex('#6f6040'));
    c.set(37, 1, hex('#6f6040'));
    for (const x of [17, 19, 20, 24, 26, 27]) c.set(x, 6, THATCH);
    c.set(19, 5, THATCH);
    c.set(26, 5, L(THATCH));
    // the prop under the tail and the wheel
    c.col(42, 17, 25, WD);
    wheel(c, 27, 18, 8, W);
    // a broken board
    c.clear(38, 10);
    c.clear(39, 10);
    c.clear(39, 11);
    c.set(37, 10, WD);
  });

  sp(
    'wagon',
    62,
    42,
    (c) => {
      // the canvas tilt on its hoops
      shape(c, [[8, 24], [8, 10], [12, 5], [18, 3], [42, 3], [48, 5], [52, 10], [52, 24]], (x, y, a, b) => {
        if (y <= 4 || x <= a + 1) return L(CANVAS);
        if ((x - 8) % 9 === 0) return mix(CANVAS, 0.74);
        if ((x - 8) % 9 === 1) return L(CANVAS);
        if (y >= 21) return mix(CANVAS, 0.82);
        return hs(x >> 2, y >> 2) < 7 ? mix(CANVAS, 0.9) : CANVAS;
      });
      // the open front: dark inside, the hem drawn back
      shape(c, [[45, 22], [45, 9], [48, 6], [51, 10], [51, 22]], flat(HOLE));
      c.col(45, 8, 22, mix(CANVAS, 0.74));
      // patches and a tear
      c.rect(20, 10, 23, 13, hex('#a89a78'));
      c.frame(20, 10, 23, 13, mix(CANVAS, 0.7));
      c.rect(33, 15, 35, 17, hex('#8a8f7a'));
      c.set(14, 16, HOLE);
      c.set(15, 17, HOLE);
      c.set(15, 18, HOLE);
      // the box
      shape(c, box4(6, 24, 54, 30), planksH(W, 3, 0));
      c.row(24, 6, 54, WL);
      c.rect(5, 30, 55, 31, WD);
      for (const x of [6, 22, 38, 54]) c.col(x, 24, 30, WD);
      // seat board and the pole
      c.rect(53, 20, 58, 21, WL);
      c.col(56, 22, 24, WD);
      c.line(55, 31, 60, 35, W);
      c.line(55, 32, 60, 36, WD);
      // a bucket slung beneath, a lantern on the hoop
      c.col(30, 32, 33, hex('#8a7a52'));
      c.rect(28, 34, 32, 37, W);
      c.row(35, 28, 32, C.iron);
      c.rect(53, 13, 55, 16, C.ironDark);
      c.set(54, 14, LIT);
      c.set(54, 15, LIT2);
      c.col(54, 11, 12, C.ironDark);
      wheel(c, 16, 33, 7, W);
      wheel(c, 44, 33, 7, W);
    }
  );

  function tub(c, load) {
    const I = hex('#5a5a66'),
      IDK = hex('#3a3a46'),
      IL = hex('#7d7f8a');
    const y0 = 9;
    if (load) load(c, y0);
    shape(c, [[2, y0], [27, y0], [23, y0 + 11], [6, y0 + 11]], (x, y, a, b) => (x <= a + 1 ? IL : x >= b - 2 ? IDK : hs(x >> 1, y >> 1) < 8 ? mix(I, 0.85) : I));
    c.rect(1, y0, 28, y0 + 1, IL);
    c.row(y0 + 1, 1, 28, I);
    c.row(y0 + 2, 3, 26, IDK);
    for (const x of [5, 10, 15, 20, 25]) c.set(x, y0 + 1, IDK);
    // bands and rivets, rust
    c.col(10, y0 + 3, y0 + 11, IDK);
    c.col(19, y0 + 3, y0 + 11, IDK);
    for (const y of [y0 + 5, y0 + 9]) for (const x of [11, 20]) c.set(x, y, IL);
    c.rect(13, y0 + 8, 15, y0 + 10, C.rust);
    c.set(16, y0 + 10, C.rust);
    c.set(7, y0 + 6, C.rust);
    c.set(7, y0 + 7, C.rust);
    // frame, coupling, wheels
    c.rect(5, y0 + 12, 24, y0 + 13, IDK);
    c.row(y0 + 12, 5, 24, I);
    c.rect(25, y0 + 12, 26, y0 + 12, C.steel);
    for (const cx of [9, 20]) {
      c.oval(cx - 3, y0 + 12, cx + 3, y0 + 18, IDK);
      c.oval(cx - 2, y0 + 13, cx + 2, y0 + 17, I);
      c.rect(cx - 1, y0 + 14, cx + 1, y0 + 16, IDK);
      c.set(cx, y0 + 15, C.steel);
      c.set(cx - 2, y0 + 14, IL);
    }
    // a length of rail under it
    c.row(y0 + 19, 0, 29, C.steel);
    c.row(y0 + 20, 0, 29, IDK);
    for (const x of [3, 14, 25]) c.rect(x, y0 + 21, x + 2, y0 + 21, WD);
  }
  const TUB = { w: 30, h: 32 };
  sp('minecart', TUB.w, TUB.h, (c) => {
    tub(c);
    c.row(10, 4, 25, HOLE);
    c.row(9, 3, 26, hex('#3a3a46'));
    c.row(9, 3, 8, hex('#7d7f8a'));
    // a pick left leaning in it
    c.line(18, 9, 23, 2, WL);
    c.row(2, 20, 25, C.steel);
    c.set(19, 3, C.steel);
    c.set(26, 3, C.steel);
  });
  const heap = (c, y0, base, hi, lo, glint) => {
    shape(c, [[4, y0], [6, y0 - 4], [11, y0 - 7], [17, y0 - 8], [22, y0 - 5], [25, y0]], (x, y) => {
      const h = hs(x >> 1, (y + (x >> 1)) >> 1);
      return h < 30 ? lo : h < 62 ? base : h < 90 ? hi : glint;
    });
  };
  sp(
    'minecart-gold',
    TUB.w,
    TUB.h,
    (c) => tub(c, (c, y0) => heap(c, y0, hex('#b8963a'), hex('#d9bc52'), hex('#8a6a24'), hex('#f1e39a'))),
    (c) => {
      c.set(9, 1, hex('#f1e39a'));
      c.set(22, 2, hex('#f1e39a'));
    }
  );
  sp('minecart-coal', TUB.w, TUB.h, (c) => tub(c, (c, y0) => heap(c, y0, hex('#2a2830'), hex('#3d3b46'), hex('#1b1920'), hex('#6c6a78'))));

  /* ================= boats ================= */
  /** The side of a small open boat: the sheer rises to both ends, the keel curves up to the stem. */
  function hull(c, x0, x1, yt, yb, col, sag = 3) {
    for (let x = x0; x <= x1; x++) {
      const t = (2 * (x - x0)) / (x1 - x0) - 1,
        top = yt + Math.round(sag * (1 - t * t)),
        k = t > 0 ? Math.pow(t, 3) : Math.pow(-t, 4),
        bot = yb - Math.round((yb - yt - 1) * k);
      for (let y = top; y <= bot; y++) c.set(x, y, y === top ? WP : y === top + 1 ? D(col) : (y - yb) % 3 === 0 ? D(col) : hs(x >> 3, y) < 10 ? mix(col, 0.86) : col);
    }
  }
  sp('rowboat', 50, 20, (c) => {
    hull(c, 2, 47, 6, 17, W);
    c.row(18, 12, 38, WD); // the keel
    // rowlock and an oar shipped across the gunwale
    c.rect(23, 7, 24, 8, C.iron);
    c.line(33, 2, 24, 8, WL);
    c.line(24, 8, 14, 15, WP);
    c.rect(11, 15, 14, 17, WP);
    c.set(11, 17, WL);
    c.col(10, 16, 18, WP);
    // a painter coiled at the bow, a tarred patch, weed at the waterline
    c.rect(42, 7, 43, 8, hex('#8a7a52'));
    c.rect(30, 12, 33, 14, hex('#2a2830'));
    for (const x of [8, 9, 17, 18, 19, 27, 36, 37]) c.set(x, 17, MOSS);
    c.set(20, 16, MOSS);
  });

  sp(
    'sailboat',
    50,
    58,
    (c) => {
      const SAIL = hex('#cfc8b4');
      c.rect(23, 3, 24, 44, W);
      c.col(23, 3, 44, WL);
      // mainsail and jib
      shape(c, [[26, 7], [26, 7], [45, 39], [26, 39]], (x, y, a, b) => (x === a ? L(SAIL) : (y - 7) % 8 === 7 ? mix(SAIL, 0.82) : x >= b - 2 ? mix(SAIL, 0.8) : SAIL));
      shape(c, [[21, 11], [21, 11], [21, 38], [6, 38]], (x, y, a, b) => (x <= a + 1 ? L(SAIL) : (y - 7) % 8 === 7 ? mix(SAIL, 0.8) : mix(SAIL, 0.92)));
      c.rect(24, 40, 47, 41, W);
      c.row(40, 24, 47, WL);
      // a patch, a reef
      c.rect(30, 28, 33, 31, hex('#a89a78'));
      c.set(36, 34, HOLE);
      c.set(37, 35, HOLE);
      flag(c, 23, 1, 3, C.red);
      // hull with a little cuddy
      c.rect(14, 41, 22, 45, hex('#8c2c26'));
      c.row(41, 14, 22, hex('#b3342c'));
      c.rect(16, 43, 17, 44, DW);
      c.rect(19, 43, 20, 44, LIT);
      hull(c, 3, 46, 44, 55, hex('#5d4a3e'), 2);
      c.row(50, 6, 43, hex('#b8ae96'));
      c.row(56, 14, 36, WD);
      c.rect(20, 56, 24, 56, WD);
      for (const x of [9, 10, 22, 23, 31, 38]) c.set(x, 55, MOSS);
    },
    (c) => {
      const rope = hex('#3a3238');
      c.line(24, 5, 4, 45, rope);
      c.line(25, 5, 47, 44, rope);
    }
  );

  /** A three-masted ship, bows to the right. */
  function ship(c, o) {
    const HC = o.hull,
      SA = o.sail,
      MAST = o.mast || W;
    // masts and bowsprit
    c.rect(43, 6, 44, 62, MAST);
    c.rect(62, 16, 63, 60, MAST);
    c.rect(15, 24, 16, 56, MAST);
    c.col(43, 6, 62, L(MAST));
    c.col(62, 16, 60, L(MAST));
    c.col(15, 24, 56, L(MAST));
    c.line(78, 57, 90, 49, MAST);
    c.line(78, 58, 90, 50, D(MAST));
    // tops
    c.rect(41, 17, 46, 17, D(MAST));
    c.rect(60, 23, 65, 23, D(MAST));
    const torn = (x, y, lowY) => o.torn && ((y >= lowY - 2 && hs(x, y + o.seed) < 34 + (y - lowY + 2) * 14) || hs(x >> 1, (y >> 1) + o.seed) < 4);
    const sq = (xc, y0, y1, a0, a1) => {
      const n = y1 - y0;
      for (let y = y0; y <= y1; y++) {
        const hw = a0 + ((a1 - a0) * (y - y0)) / n,
          xa = Math.round(xc - hw),
          xb = Math.round(xc + hw);
        for (let x = xa; x <= xb; x++) {
          const u = (x - xc) / hw;
          if (y > y1 - 2 + Math.round(2 * u * u)) continue; // the foot arches up between the clews
          if (torn(x, y, y1)) continue;
          let col = SA;
          if (x <= xa + 1) col = L(SA);
          else if (x >= xb - 2) col = mix(SA, 0.76);
          else if ((x - xa) % 5 === 0) col = mix(SA, 0.88);
          if (y === y0 + 1) col = mix(SA, 0.7);
          c.set(x, y, col);
        }
      }
      c.row(y0, Math.round(xc - a0) - 1, Math.round(xc + a0) + 1, D(MAST)); // the yard
    };
    sq(43.5, 37, 56, 10, 11);
    sq(43.5, 20, 34, 8, 9.5);
    sq(43.5, 9, 17, 5.5, 7);
    sq(62.5, 41, 55, 7, 8);
    sq(62.5, 26, 38, 5.5, 6.5);
    sq(62.5, 18, 23, 4, 5);
    // the lateen on the mizzen and a staysail forward
    shape(c, [[9, 43], [23, 28], [22, 51], [10, 51]], (x, y, a, b) => (torn(x, y, 51) ? null : x <= a + 1 ? L(SA) : x >= b - 1 ? mix(SA, 0.76) : mix(SA, 0.94)));
    c.line(6, 46, 25, 26, D(MAST));
    shape(c, [[67, 26], [67, 26], [86, 51], [68, 51]], (x, y, a, b) => (torn(x, y, 51) ? null : x === a ? L(SA) : y >= 50 || x >= b - 1 ? mix(SA, 0.76) : mix(SA, 0.9)));
    // the hull: a high stern, a waist, a forecastle
    shape(c, [[5, 54], [22, 54], [22, 62], [66, 62], [66, 58], [80, 58], [88, 59], [83, 71], [75, 82], [16, 82], [8, 74]], (x, y, a, b) => {
      if (y >= 78) return mix(HC, 0.62);
      if (x <= a + 1 && y < 74) return L(HC);
      return (y - 54) % 3 === 2 ? D(HC) : hs(x >> 3, y) < 9 ? mix(HC, 0.86) : HC;
    });
    c.row(54, 5, 22, L(HC));
    c.row(62, 23, 65, L(HC));
    c.row(58, 66, 86, L(HC));
    for (let x = 6; x <= 86; x++) for (const y of [65, 66]) if (c.get(x, y)) c.set(x, y, y === 65 ? o.wale : D(o.wale));
    // rails
    for (let x = 6; x <= 22; x += 4) c.col(x, 51, 53, D(HC));
    c.row(51, 5, 22, HC);
    for (let x = 68; x <= 80; x += 4) c.col(x, 55, 57, D(HC));
    c.row(55, 67, 81, HC);
    // stern lights and gun ports
    for (const x of [9, 15]) {
      c.rect(x, 57, x + 3, 61, D(D(HC)));
      c.rect(x + 1, 58, x + 2, 60, o.light);
      c.set(x + 1, 60, mix(o.light, 0.75));
      c.set(x + 2, 60, mix(o.light, 0.75));
    }
    for (let x = 26; x <= 62; x += 9) {
      c.rect(x, 69, x + 2, 71, HOLE);
      c.row(68, x, x + 2, o.wale);
    }
    // rudder, anchor, weed and barnacles
    c.rect(5, 66, 6, 80, D(D(HC)));
    c.col(81, 60, 64, C.ironDark);
    c.row(65, 80, 82, C.ironDark);
    c.set(79, 64, C.ironDark);
    c.set(83, 64, C.ironDark);
    for (let x = 12; x <= 78; x++) if (hs(x, 7 + o.seed) < 34 && c.get(x, 79)) c.set(x, 79 - (hs(x, 2) % 2), hs(x, 5) < 50 ? MOSS : hex('#8a8f7a'));
    flag(c, 44, 2, 6, o.flag);
    if (o.mark) {
      c.rect(46, 2, 47, 3, C.bone);
      c.set(46, 4, C.bone);
    }
    flag(c, 63, 13, 16, o.flag);
  }
  const rigging = (c) => {
    const rope = hex('#2e282c');
    c.line(15, 25, 4, 53, rope);
    c.line(45, 8, 61, 17, rope);
    c.line(64, 17, 89, 49, rope);
    c.line(42, 18, 23, 53, rope);
  };
  sp('ship', 94, 86, (c) => ship(c, { hull: hex('#6b4630'), wale: hex('#a8904e'), sail: hex('#cfc8b4'), flag: C.red, light: LIT, seed: 0 }), rigging);
  sp(
    'pirate-ship',
    94,
    86,
    (c) => ship(c, { hull: hex('#3d302c'), wale: hex('#8f1d1d'), sail: hex('#423e4a'), mast: hex('#4a2f22'), flag: hex('#1e1b24'), mark: true, light: hex('#d2552c'), torn: true, seed: 3 }),
    rigging
  );

  sp(
    'raft',
    50,
    34,
    (c) => {
      const LOG = hex('#7a5a3c'),
        ROPE = hex('#a8955f');
      // mast with a rag of sail
      c.rect(22, 3, 23, 26, W);
      c.col(22, 3, 26, WL);
      c.row(7, 15, 31, WD);
      shape(c, [[16, 8], [30, 8], [31, 20], [17, 19]], (x, y, a, b) => {
        if (y >= 17 && hs(x, y) < 45) return null;
        if (hs(x >> 1, y >> 1) < 5) return null;
        return x <= a + 1 ? L(CANVAS) : x >= b - 1 || (x - 16) % 5 === 4 ? mix(CANVAS, 0.78) : mix(CANVAS, 0.94);
      });
      flag(c, 22, 1, 3, C.red);
      // the logs, seen along their length, and their butts
      for (let y = 26; y <= 30; y++) c.row(y, 4, 45, y === 26 ? L(LOG) : y === 30 ? D(LOG) : y === 28 ? mix(LOG, 0.86) : LOG);
      for (const x of [3, 46]) {
        c.col(x, 27, 29, x === 3 ? L(LOG) : D(LOG));
      }
      for (let x = 6; x <= 44; x += 5) if (hs(x, 1) < 60) c.row(27 + (hs(x, 2) % 3), x, x + 2, D(LOG));
      c.rect(8, 31, 41, 31, D(D(LOG)));
      // lashings
      for (const x of [10, 24, 38]) {
        c.col(x, 26, 30, ROPE);
        c.col(x + 1, 26, 30, mix(ROPE, 0.7));
      }
      // a crate, a barrel, the steering oar
      c.rect(31, 19, 37, 25, WL);
      c.frame(31, 19, 37, 25, WD);
      c.line(32, 20, 36, 24, WD);
      c.rect(39, 20, 43, 25, W);
      c.row(21, 39, 43, C.iron);
      c.row(24, 39, 43, C.iron);
      c.col(39, 20, 25, WL);
      c.line(12, 20, 2, 30, WP);
      c.rect(1, 29, 2, 32, WP);
      c.col(12, 21, 25, WD);
      for (const x of [14, 15, 27, 33, 34]) c.set(x, 30, MOSS);
    },
    (c) => {
      c.line(23, 4, 44, 25, hex('#3a3238'));
      c.line(22, 4, 6, 25, hex('#3a3238'));
    }
  );

  sp(
    'balloon',
    46,
    78,
    (c) => {
      const RED = hex('#9c2f2a'),
        YEL = hex('#b8963a');
      const cx = 22.5,
        hw = (y) => (y <= 30 ? 19.5 * Math.sqrt(Math.max(0, 1 - ((y - 22) / 21) ** 2)) : 18.2 - (y - 30) * 0.62);
      for (let y = 2; y <= 52; y++) {
        const w = hw(y);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = Math.max(-1, Math.min(1, (x - cx) / w)),
            g = Math.floor((Math.asin(u) / Math.PI + 0.5) * 6.999);
          let col = g % 2 ? YEL : RED;
          if (g === 3) col = RED;
          if (g === 3 && Math.abs(u) < 0.12) col = YEL;
          if (u < -0.72) col = L(col);
          else if (u > 0.82) col = mix(col, 0.62);
          else if (u > 0.55) col = mix(col, 0.8);
          if (y === 36 || y === 37) col = mix(col, 0.72); // a band of webbing
          c.set(x, y, col);
        }
      }
      // highlight, patches, a scorched mouth
      c.rect(10, 9, 11, 15, L(RED));
      c.set(12, 7, L(RED));
      c.rect(27, 16, 30, 19, hex('#8a7a52'));
      c.frame(27, 16, 30, 19, mix(RED, 0.6));
      c.rect(14, 27, 16, 29, hex('#6f6a5a'));
      c.rect(17, 51, 28, 52, hex('#3a2a26'));
      // the basket
      shape(c, box4(16, 65, 29, 75), (x, y) => ((x + y) % 3 === 0 ? D(WL) : y % 2 ? WL : W));
      c.rect(15, 64, 30, 65, WD);
      c.row(64, 15, 30, WP);
      c.col(16, 66, 75, WP);
      c.rect(16, 76, 29, 76, WD);
      // sandbags
      c.rect(13, 67, 15, 70, hex('#8a7a52'));
      c.set(14, 66, hex('#6f6040'));
      c.rect(30, 68, 32, 71, hex('#6f6a5a'));
      c.set(31, 67, hex('#6f6040'));
      // the burner
      c.rect(21, 59, 24, 60, C.ironDark);
      c.col(22, 61, 63, C.iron);
    },
    (c) => {
      const rope = hex('#3a3238');
      c.line(17, 53, 16, 63, rope);
      c.line(28, 53, 29, 63, rope);
      c.line(20, 53, 20, 63, rope);
      c.line(25, 53, 25, 63, rope);
      c.rect(22, 56, 23, 58, LIT2);
      c.set(22, 55, LIT);
      c.set(23, 54, LIT);
    }
  );

  /*END*/
  return S;
};
