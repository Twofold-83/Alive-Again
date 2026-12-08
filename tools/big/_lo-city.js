/*
 * The city of the first library, drawn afresh at paper-doll scale (see lo.js and kit.js): its vehicles side on and
 * at true size beside a person, its street furniture, and its buildings as scenery much smaller than life. With
 * them the handful of single things that were also still blown-up icons (a gold bar, a cannon, three trees ...).
 * Light comes from the upper left; the kit adds the shade on the right edge and the dark outline.
 */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd, canvas }) => {
  const S = {};
  const sp = (slug, w, h, draw, more) => (S[slug] = { w, h, draw, ...more });

  /* ---------- colours of our own ---------- */
  const RED = hex('#a8382e'),
    BLUE = hex('#3f5f8f'),
    SKY = hex('#6f8fae'),
    YEL = hex('#c9a53a'),
    WHITE = C.white,
    CREAM = hex('#cfc39c'),
    ORANGE = hex('#b5682c'),
    GREEN = hex('#4f7a48'),
    PINK = hex('#c08a98'),
    TEAL = hex('#3a7470'),
    PURPLE = hex('#6a4a8a'),
    RUB = hex('#22202a'),
    UNDER = hex('#1c1a22'),
    GL = hex('#4c6b78'),
    GLL = C.glassLight,
    GLD = hex('#324852'),
    LIT = hex('#d9c36a'),
    CONC = hex('#8f8c88'),
    BRICK = hex('#7d4a3c'),
    SLATE = hex('#4e5060'),
    SAND = hex('#c4ab72'),
    TAN = hex('#b08a54'),
    STEEL = C.steel,
    IRON = C.iron;
  const D = dark,
    L = lite,
    DD = (col) => mix(col, 0.46);

  /* ---------- a view of a canvas moved by dx, dy ---------- */
  const at = (c, dx, dy) => ({
    set: (x, y, k) => c.set(x + dx, y + dy, k),
    get: (x, y) => c.get(Math.round(x + dx), Math.round(y + dy)),
    clear: (x, y) => c.clear(x + dx, y + dy),
    clearRect: (a, b, d, e) => c.clearRect(a + dx, b + dy, d + dx, e + dy),
    rect: (a, b, d, e, k) => c.rect(a + dx, b + dy, d + dx, e + dy, k),
    box: (a, b, d, e, k) => c.box(a + dx, b + dy, d + dx, e + dy, k),
    frame: (a, b, d, e, k) => c.frame(a + dx, b + dy, d + dx, e + dy, k),
    row: (y, a, b, k) => c.row(y + dy, a + dx, b + dx, k),
    col: (x, a, b, k) => c.col(x + dx, a + dy, b + dy, k),
    line: (a, b, d, e, k) => c.line(a + dx, b + dy, d + dx, e + dy, k),
    oval: (a, b, d, e, k) => c.oval(a + dx, b + dy, d + dx, e + dy, k),
    poly: (pts, k) => c.poly(pts.map((p) => [p[0] + dx, p[1] + dy]), k),
  });

  /* ---------- shapes ---------- */
  const disc = (g, cx, cy, r, col) => g.oval(cx - r, cy - r, cx + r, cy + r, col);
  const pts = (g, list, col) => {
    for (const [x, y] of list) g.set(x, y, col);
  };
  /** A wheel seen from the side, and the dark arch it sits in (cut off at the sill of the body, y <= top). */
  const wheel = (g, cx, cy, r, hub = STEEL) => {
    disc(g, cx, cy, r, RUB);
    if (r >= 3) {
      disc(g, cx, cy, r - 2, hub);
      g.set(cx, cy, D(hub));
    } else g.set(cx, cy, hub);
  };
  const arch = (g, cx, cy, r, yMax) => {
    for (let y = cy - r - 1; y <= yMax; y++)
      for (let x = cx - r - 1; x <= cx + r + 1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= (r + 1.5) ** 2) g.set(x, y, UNDER);
  };
  /** A pane of a vehicle: dark glass, a darker foot, a glint in the upper left. */
  const pane = (g, x0, y0, x1, y1) => {
    g.rect(x0, y0, x1, y1, GL);
    g.row(y1, x0, x1, GLD);
    if (x1 - x0 >= 3 && y1 - y0 >= 3) {
      g.set(x0 + 1, y0 + 2, GLL);
      g.set(x0 + 2, y0 + 1, GLL);
    }
  };

  /* =====================================================================================================
   * vehicles, side on, the front to the right
   * ===================================================================================================== */
  /** A saloon car in a 46 x 20 box. o.hatch: a long roof; o.band: a stripe along the doors. */
  function sedan(g, col, o = {}) {
    const d = D(col),
      l = L(col);
    const cab = o.hatch ? [[5, 8], [8, 2], [29, 2], [35, 8]] : [[12, 8], [16, 2], [29, 2], [35, 8]];
    g.poly(cab, col);
    g.row(2, cab[1][0], 29, l);
    g.poly(o.hatch ? [[7, 7], [9, 3], [28, 3], [32, 7]] : [[14, 7], [17, 3], [28, 3], [32, 7]], GL);
    g.row(7, o.hatch ? 7 : 14, 32, GLD);
    g.col(23, 3, 7, col);
    if (o.hatch) g.col(15, 3, 7, col);
    pts(g, [[24, 5], [25, 4], [o.hatch ? 10 : 17, 5], [o.hatch ? 11 : 18, 4]], GLL);
    g.poly([[1, 10], [3, 8], [41, 8], [44, 10], [44, 14], [1, 14]], col);
    g.row(8, 3, cab[0][0], l);
    g.row(8, 35, 41, l);
    if (o.band) g.rect(2, 10, 43, 12, o.band);
    g.row(14, 1, 44, d);
    g.col(23, 9, 13, d);
    g.col(o.hatch ? 15 : 13, 9, 13, d);
    g.row(10, 25, 26, o.band ? WHITE : d);
    g.row(15, 6, 39, UNDER);
    g.rect(43, 10, 44, 11, C.glow);
    g.rect(1, 10, 1, 11, hex('#d2392c'));
    g.row(14, 1, 3, STEEL);
    g.row(14, 42, 44, STEEL);
    for (const x of [10, 35]) {
      arch(g, x, 16, 3, 14);
      wheel(g, x, 16, 3);
    }
  }
  sp('car-red', 46, 20, (c) => sedan(c, RED));
  sp('car-blue', 46, 20, (c) => sedan(c, BLUE, { hatch: true }));
  sp('police-car', 46, 22, (c) => {
    const g = at(c, 0, 2);
    sedan(g, WHITE, { band: C.navy });
    g.rect(20, 0, 26, 1, IRON);
    g.rect(20, 0, 22, 1, hex('#d2392c'));
    g.rect(24, 0, 26, 1, hex('#4f7fd0'));
    pts(g, [[7, 11], [9, 11], [36, 11], [38, 11]], WHITE);
  });
  sp('sports-car', 48, 16, (c) => {
    c.poly([[1, 8], [4, 6], [14, 6], [20, 3], [28, 3], [34, 7], [43, 8], [46, 10], [46, 11], [1, 11]], RED);
    c.row(3, 20, 28, L(RED));
    c.row(6, 4, 14, L(RED));
    c.row(7, 34, 42, L(RED));
    c.poly([[21, 4], [27, 4], [32, 7], [17, 7]], GL);
    c.col(24, 4, 7, RED);
    pts(c, [[19, 6], [20, 5], [26, 5]], GLL);
    c.rect(1, 3, 6, 4, D(RED)); // the spoiler
    c.row(3, 1, 6, RED);
    c.col(3, 5, 5, D(RED));
    c.row(11, 1, 46, D(RED));
    c.rect(15, 9, 17, 10, UNDER); // the air intake behind the door
    c.col(25, 8, 10, D(RED));
    c.row(12, 6, 40, UNDER);
    c.rect(45, 9, 46, 9, C.glow);
    c.rect(1, 8, 1, 9, hex('#e8a03a'));
    for (const x of [9, 38]) {
      arch(c, x, 12, 3, 11);
      wheel(c, x, 12, 3, C.gold);
    }
  });
  sp('race-car', 50, 15, (c) => {
    const B = BLUE;
    c.poly([[11, 7], [16, 5], [25, 6], [31, 8], [47, 11], [47, 12], [12, 12]], B);
    c.row(9, 20, 38, WHITE);
    c.line(16, 5, 25, 6, L(B));
    c.rect(13, 3, 17, 6, B); // the air box over the engine
    c.rect(16, 3, 17, 4, UNDER);
    c.rect(1, 2, 7, 3, B); // the rear wing
    c.row(2, 1, 7, L(B));
    c.col(1, 2, 7, D(B));
    c.col(5, 4, 7, IRON);
    c.rect(43, 12, 48, 13, WHITE); // the front wing
    disc(c, 21, 4, 2, YEL); // the helmet
    c.row(4, 22, 23, UNDER);
    c.row(12, 12, 40, D(B));
    wheel(c, 8, 10, 4, IRON);
    wheel(c, 39, 11, 3, IRON);
  });

  /** A one-box van in a 52 x 30 box. o.lower, o.split: a second colour below a line. */
  function van(g, col, o = {}) {
    const low = o.lower || col;
    g.poly([[1, 4], [2, 3], [37, 3], [43, 10], [50, 14], [50, 23], [1, 23]], col);
    g.row(3, 2, 37, L(col));
    if (o.lower) g.rect(1, o.split, 50, 23, low);
    g.row(23, 1, 50, D(low));
    g.poly([[32, 6], [38, 6], [42, 11], [32, 11]], GL);
    g.row(11, 32, 42, GLD);
    pts(g, [[33, 8], [34, 7]], GLL);
    g.col(30, 5, 22, D(col));
    g.col(44, 12, 22, D(low));
    g.row(14, 33, 34, D(col));
    g.row(24, 6, 46, UNDER);
    g.rect(49, 15, 50, 16, C.glow);
    g.rect(47, 21, 50, 22, STEEL);
    g.rect(1, 21, 3, 22, STEEL);
    g.rect(1, 15, 1, 18, hex('#d2392c'));
    for (const x of [11, 40]) {
      arch(g, x, 25, 4, 23);
      wheel(g, x, 25, 4);
    }
  }
  sp('delivery-van', 52, 30, (c) => {
    van(c, WHITE);
    c.row(18, 2, 29, ORANGE);
    c.row(19, 2, 29, D(ORANGE));
    c.rect(10, 7, 20, 15, TAN); // the parcel painted on its side
    c.row(7, 10, 20, L(TAN));
    c.row(15, 10, 20, D(TAN));
    c.col(15, 7, 15, CREAM);
    c.row(10, 10, 20, D(TAN));
  });
  sp('ice-cream-van', 52, 38, (c) => {
    const g = at(c, 0, 8);
    disc(g, 16, -4, 3, PINK); // the big cone on the roof
    pts(g, [[15, -6], [14, -5]], L(PINK));
    g.poly([[13, -2], [19, -2], [16, 3]], TAN);
    g.line(14, -1, 16, 2, D(TAN));
    van(g, CREAM, { lower: PINK, split: 16 });
    g.rect(6, 7, 26, 13, GLD); // the hatch
    g.rect(6, 12, 26, 13, WHITE);
    g.rect(13, 8, 15, 11, hex('#c79f7c'));
    g.rect(12, 11, 16, 11, WHITE);
    for (let x = 5; x <= 27; x++) {
      g.col(x, 4, 6, Math.floor((x - 5) / 3) % 2 ? WHITE : RED);
      if ((x - 5) % 3 !== 1) g.set(x, 7, Math.floor((x - 5) / 3) % 2 ? WHITE : RED);
    }
    g.row(19, 2, 29, WHITE);
  });
  sp('camper-van', 52, 33, (c) => {
    const g = at(c, 0, 3);
    g.poly([[5, 3], [8, 0], [30, 0], [33, 3]], WHITE); // the pop-up roof
    g.row(0, 8, 30, L(WHITE));
    g.rect(12, 1, 20, 2, GL);
    van(g, CREAM, { lower: ORANGE, split: 15 });
    g.row(15, 1, 50, WHITE);
    for (const x of [5, 17]) {
      pane(g, x, 7, x + 9, 12);
      g.col(x, 7, 12, YEL);
      g.col(x + 9, 7, 12, YEL);
      g.set(x + 1, 7, YEL);
      g.set(x + 8, 7, YEL);
    }
    disc(g, 22, 19, 2, WHITE);
    g.set(22, 19, ORANGE);
  });
  sp('pickup-truck', 52, 22, (c) => {
    const B = BLUE;
    c.rect(5, 5, 11, 8, C.woodLight); // a crate in the bed
    c.row(5, 5, 11, L(C.woodLight));
    c.col(8, 5, 8, C.wood);
    c.rect(13, 6, 18, 8, C.wood);
    c.rect(1, 9, 22, 16, B);
    c.poly([[22, 9], [24, 3], [35, 3], [39, 9]], B);
    c.rect(22, 9, 39, 16, B);
    c.poly([[39, 9], [47, 10], [50, 12], [50, 16], [39, 16]], B);
    c.row(9, 1, 22, L(B));
    c.row(3, 24, 35, L(B));
    c.row(9, 39, 46, L(B));
    c.poly([[25, 4], [34, 4], [37, 8], [24, 8]], GL);
    c.row(8, 24, 37, GLD);
    pts(c, [[26, 6], [27, 5]], GLL);
    c.col(30, 4, 8, B);
    c.col(22, 10, 15, D(B));
    c.col(30, 9, 15, D(B));
    c.col(38, 9, 15, D(B));
    c.row(11, 32, 33, D(B));
    c.col(1, 9, 16, D(B));
    c.row(16, 1, 50, D(B));
    c.row(17, 6, 46, UNDER);
    c.rect(49, 12, 50, 13, C.glow);
    c.rect(48, 15, 50, 16, STEEL);
    c.rect(1, 15, 2, 16, STEEL);
    c.set(1, 11, hex('#d2392c'));
    for (const x of [10, 41]) {
      arch(c, x, 18, 3, 16);
      wheel(c, x, 18, 3);
    }
  });
  sp('city-bus', 76, 31, (c) => {
    c.rect(1, 2, 74, 24, RED);
    c.clear(1, 2);
    c.clear(74, 2);
    c.row(2, 2, 73, L(RED));
    c.rect(1, 16, 74, 17, CREAM);
    c.rect(3, 6, 60, 13, UNDER);
    for (let x = 4; x <= 52; x += 8) pane(c, x, 7, x + 6, 12);
    for (const x of [31, 62]) {
      c.rect(x, 6, x + 7, 23, UNDER); // a door
      pane(c, x + 1, 7, x + 3, 21);
      pane(c, x + 4, 7, x + 6, 21);
    }
    pane(c, 71, 6, 74, 14);
    c.rect(62, 3, 72, 4, UNDER);
    pts(c, [[64, 4], [66, 4], [67, 4], [69, 4], [70, 4]], hex('#e8a03a'));
    c.row(24, 1, 74, D(RED));
    c.row(25, 5, 71, UNDER);
    c.rect(73, 19, 74, 20, C.glow);
    c.rect(71, 23, 74, 24, STEEL);
    c.rect(1, 23, 3, 24, STEEL);
    c.rect(1, 18, 1, 20, hex('#e8a03a'));
    for (const x of [15, 54]) {
      arch(c, x, 26, 4, 24);
      wheel(c, x, 26, 4);
    }
  });
  sp('school-bus', 74, 30, (c) => {
    const Y = YEL,
      BK = C.black;
    c.rect(1, 3, 56, 23, Y);
    c.clear(1, 3);
    c.row(3, 2, 56, L(Y));
    c.poly([[57, 13], [68, 14], [71, 16], [71, 23], [57, 23]], Y);
    c.row(13, 57, 67, L(Y));
    for (let x = 4; x <= 40; x += 6) pane(c, x, 7, x + 4, 12);
    c.rect(46, 6, 51, 22, BK); // the door
    pane(c, 47, 7, 50, 13);
    pane(c, 47, 15, 50, 21);
    pane(c, 53, 6, 56, 12);
    c.row(15, 1, 45, BK);
    c.row(19, 1, 45, BK);
    c.rect(41, 16, 43, 18, hex('#d2392c')); // the stop paddle
    c.rect(2, 4, 3, 4, hex('#d2392c'));
    c.rect(53, 4, 54, 4, hex('#d2392c'));
    c.rect(69, 17, 71, 20, BK); // the grille
    c.row(23, 1, 71, D(Y));
    c.row(24, 5, 68, UNDER);
    c.rect(69, 22, 72, 23, BK);
    c.rect(1, 22, 2, 23, BK);
    c.set(71, 16, C.glow);
    for (const x of [13, 61]) {
      arch(c, x, 25, 4, 23);
      wheel(c, x, 25, 4, BK);
    }
  });
  sp('truck', 78, 34, (c) => {
    const W = WHITE,
      B = BLUE;
    c.rect(1, 2, 52, 24, W);
    c.row(2, 1, 52, L(W));
    for (let x = 8; x < 52; x += 7) c.col(x, 3, 23, mix(W, 0.86));
    c.rect(1, 20, 52, 21, B);
    c.row(24, 1, 52, mix(W, 0.7));
    c.col(54, 5, 24, STEEL); // the exhaust stack
    c.set(54, 5, IRON);
    c.rect(1, 25, 74, 26, IRON);
    c.poly([[56, 4], [57, 4], [63, 8], [56, 8]], B); // the wind deflector
    c.poly([[56, 8], [68, 8], [72, 14], [75, 17], [75, 26], [56, 26]], B);
    c.row(8, 56, 68, L(B));
    c.poly([[61, 10], [67, 10], [70, 15], [61, 15]], GL);
    c.row(15, 61, 70, GLD);
    pts(c, [[62, 12], [63, 11]], GLL);
    c.col(59, 9, 25, D(B));
    c.row(18, 61, 62, D(B));
    c.row(26, 56, 75, D(B));
    c.rect(74, 19, 75, 20, C.glow);
    c.rect(72, 25, 76, 26, STEEL);
    c.rect(27, 27, 36, 30, STEEL); // the tank under the load
    c.row(27, 27, 36, L(STEEL));
    c.row(30, 27, 36, D(STEEL));
    c.rect(1, 22, 1, 23, hex('#d2392c'));
    for (const x of [8, 18, 46, 66]) {
      if (x === 66) arch(c, x, 29, 4, 26);
      wheel(c, x, 29, 4);
    }
  });
  sp('fire-engine', 76, 32, (c) => {
    const R = RED;
    c.row(3, 2, 58, STEEL); // the ladder on the roof
    c.row(6, 2, 58, D(STEEL));
    for (let x = 4; x <= 56; x += 4) c.col(x, 4, 5, STEEL);
    c.col(8, 7, 8, IRON);
    c.col(42, 7, 8, IRON);
    c.rect(1, 9, 48, 24, R);
    c.row(9, 1, 48, L(R));
    c.poly([[49, 7], [66, 7], [71, 13], [73, 16], [73, 24], [49, 24]], R);
    c.row(7, 49, 66, L(R));
    c.rect(56, 4, 59, 6, hex('#4f7fd0')); // the blue light
    c.set(56, 4, hex('#a9cdf0'));
    pane(c, 52, 10, 58, 15);
    c.poly([[61, 10], [66, 10], [69, 15], [61, 15]], GL);
    c.row(15, 61, 69, GLD);
    c.col(49, 8, 23, D(R));
    c.col(60, 9, 23, D(R));
    for (const x of [4, 19, 34]) {
      c.rect(x, 12, x + 11, 19, STEEL); // the lockers with their roller shutters
      for (let y = 13; y <= 19; y += 2) c.row(y, x, x + 11, D(STEEL));
      c.row(12, x, x + 11, L(STEEL));
    }
    c.rect(1, 21, 73, 22, WHITE);
    c.row(24, 1, 73, D(R));
    c.row(25, 5, 70, UNDER);
    c.rect(72, 17, 73, 18, C.glow);
    c.rect(71, 23, 74, 24, STEEL);
    c.rect(1, 23, 2, 24, STEEL);
    for (const x of [12, 36, 62]) {
      arch(c, x, 27, 4, 24);
      wheel(c, x, 27, 4);
    }
  });
  sp('dump-truck', 64, 35, (c) => {
    const O = ORANGE,
      Y = YEL;
    c.oval(7, 1, 34, 10, C.earth); // the load
    c.oval(9, 1, 22, 6, L(C.earth));
    pts(c, [[14, 3], [25, 4], [30, 5], [19, 2]], C.stone);
    c.poly([[1, 6], [39, 6], [39, 21], [7, 21]], O);
    c.poly([[38, 3], [48, 3], [48, 5], [38, 6]], O); // the guard over the cab
    c.row(6, 1, 39, L(O));
    c.row(3, 38, 48, L(O));
    for (let x = 13; x <= 34; x += 7) c.col(x, 8, 20, D(O));
    c.row(21, 7, 39, D(O));
    c.rect(8, 22, 58, 24, IRON);
    c.poly([[41, 8], [54, 8], [58, 13], [59, 16], [59, 24], [41, 24]], Y);
    c.row(8, 41, 54, L(Y));
    c.poly([[46, 10], [53, 10], [56, 15], [46, 15]], GL);
    c.row(15, 46, 56, GLD);
    pts(c, [[47, 12], [48, 11]], GLL);
    c.col(44, 9, 23, D(Y));
    c.row(24, 41, 59, D(Y));
    c.rect(58, 18, 59, 19, C.glow);
    c.rect(57, 23, 61, 24, IRON);
    for (const x of [14, 27, 51]) wheel(c, x, 29, 5, Y);
  });
  sp('train-carriage', 96, 34, (c) => {
    const G = hex('#3f6a48');
    c.rect(4, 1, 91, 3, SLATE);
    c.row(1, 5, 90, L(SLATE));
    c.clear(4, 1);
    c.clear(91, 1);
    for (const x of [20, 46, 72]) c.rect(x, 0, x + 3, 0, IRON);
    c.rect(2, 4, 93, 24, G);
    c.row(4, 2, 93, L(G));
    c.rect(2, 17, 93, 18, YEL);
    c.row(24, 2, 93, D(G));
    for (let x = 15; x <= 73; x += 10) {
      c.rect(x, 7, x + 7, 14, CREAM);
      pane(c, x + 1, 8, x + 6, 13);
    }
    for (const x of [5, 84]) {
      c.rect(x, 6, x + 6, 23, D(G)); // a door at each end
      pane(c, x + 1, 8, x + 5, 13);
      c.set(x + 5, 16, C.brass);
    }
    c.rect(1, 21, 1, 22, STEEL);
    c.rect(94, 21, 94, 22, STEEL);
    c.rect(4, 25, 91, 26, UNDER);
    c.rect(40, 27, 55, 29, IRON);
    c.row(27, 40, 55, L(IRON));
    for (const x of [12, 68]) {
      c.rect(x, 27, x + 16, 28, IRON);
      wheel(c, x + 3, 30, 3);
      wheel(c, x + 13, 30, 3);
    }
  });
  sp('shopping-trolley', 21, 24, (c) => {
    const W = STEEL;
    c.line(1, 3, 4, 5, W); // the handle
    c.rect(1, 2, 2, 3, RED);
    for (let x = 4; x <= 18; x += 2) c.line(x, 5, 6 + ((x - 4) * 10) / 14, 14, x === 4 || x === 18 ? W : D(W));
    c.row(5, 3, 19, L(W));
    c.row(8, 5, 18, D(W));
    c.row(11, 5, 17, D(W));
    c.row(14, 6, 16, W);
    c.line(6, 14, 8, 19, W);
    c.row(19, 8, 17, W);
    c.col(17, 15, 19, D(W));
    disc(c, 8, 21, 1, RUB);
    disc(c, 17, 21, 1, RUB);
    c.set(8, 21, W);
    c.set(17, 21, W);
  });

  /* ---------- boats: the hull only, to be set on water ---------- */
  sp('speedboat', 52, 18, (c) => {
    c.rect(1, 5, 3, 10, C.black); // the outboard motor
    c.row(5, 1, 3, IRON);
    c.col(2, 11, 16, IRON);
    c.row(16, 1, 3, IRON);
    c.poly([[4, 8], [41, 8], [50, 7], [46, 12], [40, 16], [8, 16], [4, 12]], WHITE);
    c.row(8, 4, 41, L(WHITE));
    c.rect(4, 10, 47, 11, RED);
    c.poly([[5, 14], [43, 14], [40, 16], [8, 16]], mix(WHITE, 0.78));
    c.poly([[27, 3], [30, 3], [34, 7], [26, 7]], GL);
    pts(c, [[28, 5], [29, 4]], GLL);
    c.rect(17, 5, 22, 7, D(RED)); // the seat
    c.row(5, 17, 22, RED);
    c.line(38, 6, 46, 6, STEEL);
    c.col(38, 6, 7, STEEL);
  });
  sp('cruise-ship', 96, 46, (c) => {
    const W = WHITE,
      N = C.navy,
      shadeW = mix(W, 0.8);
    for (const x of [30, 44]) {
      c.rect(x, 3, x + 6, 11, RED); // the funnels
      c.rect(x, 3, x + 6, 5, C.black);
      c.col(x, 6, 11, L(RED));
      c.row(8, x, x + 6, W);
    }
    c.col(70, 4, 12, IRON); // the mast
    c.row(6, 68, 72, IRON);
    c.rect(18, 12, 66, 16, W);
    c.rect(12, 17, 74, 21, W);
    c.rect(7, 22, 82, 27, W);
    c.poly([[66, 12], [72, 12], [74, 16], [66, 16]], W); // the bridge
    c.rect(66, 13, 72, 14, GL);
    for (const [y, a, b] of [[14, 20, 62], [19, 14, 72], [24, 10, 80]]) for (let x = a; x <= b; x += 3) c.rect(x, y, x + 1, y, GLD);
    c.row(12, 18, 72, L(W));
    c.row(16, 18, 74, shadeW);
    c.row(21, 12, 74, shadeW);
    for (let x = 14; x <= 68; x += 9) {
      c.rect(x, 26, x + 5, 27, ORANGE); // the lifeboats
      c.row(26, x, x + 5, L(ORANGE));
    }
    c.poly([[2, 28], [88, 28], [94, 25], [91, 36], [87, 45], [6, 45], [2, 36]], W);
    c.row(28, 2, 88, L(W));
    c.poly([[2, 38], [90, 38], [87, 45], [6, 45]], N);
    c.rect(2, 37, 90, 37, RED);
    c.clear(2, 38);
    for (const y of [31, 34]) for (let x = 6; x <= 86; x += 4) c.set(x, y, GLD);
    c.line(84, 31, 86, 33, IRON); // the anchor in its hawse
    c.row(41, 6, 88, D(N));
  });
  sp('fishing-boat', 62, 46, (c) => {
    const H = hex('#35557a'),
      RU = hex('#7d3a2c');
    c.col(34, 3, 30, C.wood); // the mast and its boom
    c.col(35, 6, 30, C.woodDark);
    c.rect(35, 3, 38, 5, RED);
    c.line(35, 9, 53, 20, C.woodDark);
    c.line(34, 3, 57, 27, IRON);
    c.line(33, 3, 9, 15, IRON);
    for (let y = 21; y <= 28; y++) for (let x = 47; x <= 55; x++) if ((x + y) % 2 === 0 && Math.abs(x - 51) <= 1 + (y - 21) * 0.6) c.set(x, y, hex('#5f7a4a')); // the net hung to dry
    c.rect(20, 9, 23, 14, C.black); // the stack
    c.row(11, 20, 23, RED);
    c.rect(9, 15, 28, 16, RED);
    c.row(15, 9, 28, L(RED));
    c.rect(10, 17, 27, 30, WHITE);
    c.col(10, 17, 30, L(WHITE));
    for (const x of [12, 17, 22]) pane(c, x, 19, x + 3, 23);
    c.rect(12, 26, 15, 30, C.wood);
    c.poly([[2, 31], [52, 31], [60, 28], [56, 38], [52, 45], [8, 45], [2, 36]], H);
    c.poly([[2, 31], [52, 31], [60, 28], [59, 30], [52, 33], [2, 33]], WHITE);
    c.row(31, 2, 52, L(WHITE));
    c.poly([[4, 41], [55, 41], [52, 45], [8, 45]], RU);
    c.row(34, 3, 57, L(H));
    for (const x of [18, 34]) {
      disc(c, x, 36, 2, RUB); // old tyres for fenders
      c.set(x, 36, H);
      c.col(x, 33, 34, C.straw);
    }
    disc(c, 46, 29, 2, ORANGE);
    c.set(45, 28, L(ORANGE));
  });

  return S;
};
