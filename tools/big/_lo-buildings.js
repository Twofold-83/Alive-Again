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

  /*END*/
  return S;
};
