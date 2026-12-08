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
      wheel(c, x, 25, 4);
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

  /* =====================================================================================================
   * street furniture
   * ===================================================================================================== */
  sp('bus-stop', 46, 46, (c) => {
    const g = at(c, 0, 8),
      R = hex('#2f5a6a'),
      G2 = blend(GL, GLL, 0.45);
    c.col(39, 3, 9, STEEL); // the sign on its pole
    disc(c, 39, 4, 3, BLUE);
    c.rect(38, 3, 40, 5, WHITE);
    c.row(5, 38, 40, BLUE);
    g.rect(5, 5, 40, 29, G2);
    for (let i = 0; i < 3; i++) g.line(9 + i * 11, 20, 19 + i * 11, 8, GLL);
    g.col(16, 5, 29, STEEL);
    g.col(28, 5, 29, STEEL);
    g.row(29, 5, 40, STEEL);
    g.rect(7, 9, 13, 20, WHITE); // the timetable
    for (let y = 11; y <= 18; y += 2) g.row(y, 8, 12, CONC);
    g.rect(3, 5, 4, 37, STEEL);
    g.rect(41, 5, 42, 37, STEEL);
    g.col(4, 5, 37, D(STEEL));
    g.col(42, 5, 37, D(STEEL));
    g.rect(1, 1, 44, 4, R);
    g.row(1, 1, 44, L(R));
    g.row(4, 1, 44, D(R));
    g.rect(9, 30, 37, 31, C.woodLight); // the bench
    g.row(30, 9, 37, L(C.woodLight));
    g.col(11, 32, 37, IRON);
    g.col(35, 32, 37, IRON);
  });
  sp('park-bench', 32, 18, (c) => {
    const G = hex('#3f6a48');
    for (const x of [4, 26]) {
      c.rect(x, 2, x + 1, 13, IRON);
      c.line(x - 1, 17, x, 13, IRON);
      c.line(x + 2, 17, x + 1, 13, IRON);
      c.row(10, x - 2, x + 3, IRON);
    }
    for (const y of [2, 6]) {
      c.rect(2, y, 29, y + 2, G);
      c.row(y, 2, 29, L(G));
      c.row(y + 2, 2, 29, D(G));
    }
    c.rect(1, 11, 30, 13, G);
    c.row(11, 1, 30, L(G));
    c.row(13, 1, 30, D(G));
    for (const x of [4, 27]) {
      c.set(x, 3, C.steel);
      c.set(x, 7, C.steel);
    }
  });
  sp('phone-box', 18, 42, (c) => {
    const R = RED;
    c.row(1, 5, 12, R);
    c.row(2, 3, 14, R);
    c.rect(2, 3, 15, 39, R);
    c.row(1, 5, 12, L(R));
    c.col(2, 3, 39, L(R));
    c.rect(4, 5, 13, 7, CREAM); // the lit panel under the dome
    c.row(6, 6, 11, D(CREAM));
    for (let i = 0; i < 5; i++)
      for (const x of [4, 8, 12]) {
        const y = 10 + i * 5;
        c.rect(x, y, x + 1 + (x < 12 ? 1 : 0), y + 3, GL);
        c.set(x, y, GLL);
      }
    c.rect(8, 15, 10, 18, GLD); // the telephone inside
    c.rect(8, 20, 10, 23, GLD);
    c.rect(14, 10, 14, 33, D(R));
    c.set(13, 23, C.brass);
    c.rect(3, 35, 14, 38, D(R));
    c.row(35, 3, 14, R);
    c.rect(1, 40, 16, 41, DD(R));
  });
  sp('atm', 20, 34, (c) => {
    const B = hex('#7b7e88'),
      SC = hex('#2f6f6a');
    c.rect(2, 3, 17, 33, B);
    c.col(2, 3, 33, L(B));
    c.rect(1, 1, 18, 5, TEAL);
    c.row(1, 1, 18, L(TEAL));
    c.rect(4, 3, 15, 3, GLL);
    c.rect(4, 8, 13, 15, UNDER);
    c.rect(5, 9, 12, 14, SC);
    c.row(10, 6, 10, hex('#8fd0b0'));
    c.row(12, 6, 8, hex('#8fd0b0'));
    c.set(11, 13, LIT);
    for (const y of [9, 11, 13]) c.set(15, y, D(B));
    c.rect(4, 18, 10, 23, IRON);
    for (const y of [19, 21]) for (const x of [5, 7, 9]) c.set(x, y, STEEL);
    c.set(9, 22, GREEN);
    c.set(5, 22, hex('#d2392c'));
    c.rect(12, 18, 15, 18, UNDER);
    c.set(15, 20, hex('#7fd27f'));
    c.rect(4, 26, 15, 27, UNDER);
    c.rect(7, 27, 12, 29, hex('#9fb88a')); // a note half out
    c.row(29, 7, 12, hex('#7a9468'));
    c.rect(2, 31, 17, 33, D(B));
  });
  sp('hot-dog-cart', 40, 44, (c) => {
    for (let x = 2; x <= 37; x++) {
      const top = 1 + Math.round((Math.abs(x - 19.5) * 7) / 18),
        k = Math.floor((x - 2) / 4) % 2 ? WHITE : RED;
      c.col(x, top, 9, k);
      if ((x - 2) % 4 !== 0 && (x - 2) % 4 !== 3) c.set(x, 10, k);
      c.set(x, top, L(k));
    }
    c.rect(19, 10, 20, 23, STEEL);
    c.rect(19, 0, 20, 0, C.brass);
    c.rect(9, 20, 17, 22, TAN); // the sausage in its bun
    c.row(20, 8, 18, hex('#8f3a26'));
    c.set(10, 20, hex('#c2a23a'));
    c.set(13, 20, hex('#c2a23a'));
    c.set(16, 20, hex('#c2a23a'));
    c.rect(24, 19, 25, 22, RED);
    c.set(24, 18, WHITE);
    c.rect(28, 19, 29, 22, YEL);
    c.set(28, 18, WHITE);
    c.rect(5, 23, 33, 24, L(STEEL));
    c.rect(6, 25, 32, 35, STEEL);
    c.rect(8, 27, 30, 33, RED);
    c.row(27, 8, 30, L(RED));
    c.rect(14, 30, 24, 31, TAN);
    c.row(29, 13, 25, hex('#8f3a26'));
    c.row(35, 6, 32, D(STEEL));
    c.line(33, 26, 37, 24, IRON);
    c.rect(37, 23, 38, 24, C.wood);
    c.col(29, 36, 43, IRON);
    c.row(43, 28, 30, IRON);
    wheel(c, 12, 38, 5, C.steel);
    pts(c, [[12, 35], [12, 41], [9, 38], [15, 38]], IRON);
  });

  /* =====================================================================================================
   * single things
   * ===================================================================================================== */
  sp('gold-bar', 20, 11, (c) => {
    const G = hex('#c9a53a');
    c.poly([[5, 1], [15, 1], [17, 4], [3, 4]], L(G));
    c.row(1, 5, 15, hex('#f0e0a0'));
    c.poly([[3, 5], [17, 5], [18, 9], [1, 9]], G);
    c.row(9, 1, 18, D(G));
    c.poly([[15, 5], [17, 5], [18, 9], [16, 9]], D(G));
    c.rect(7, 6, 11, 7, D(G));
    pts(c, [[6, 2], [7, 2], [4, 6]], hex('#f6efc8'));
  }, { shade: false });
  sp('chocolate-bar', 14, 18, (c) => {
    const B = hex('#5c3a26');
    c.rect(1, 1, 12, 9, B);
    for (const x of [1, 5, 9])
      for (const y of [1, 5]) {
        c.row(y, x, x + 2, L(B));
        c.col(x, y, y + 3, L(B));
        c.col(x + 3, y, y + 3, D(B));
        c.row(y + 3, x, x + 3, D(B));
      }
    c.clear(1, 1);
    c.rect(1, 9, 12, 10, hex('#b9bcc4')); // the torn foil
    pts(c, [[2, 8], [5, 8], [6, 8], [10, 8]], hex('#b9bcc4'));
    c.rect(1, 11, 12, 17, RED);
    c.col(1, 11, 17, L(RED));
    c.rect(1, 13, 12, 14, CREAM);
    c.row(17, 1, 12, D(RED));
  });
  sp('school-desk', 32, 27, (c) => {
    const W = C.woodLight;
    c.rect(2, 4, 3, 26, STEEL); // the chair
    c.rect(1, 4, 3, 9, W);
    c.col(1, 4, 9, L(W));
    c.rect(2, 14, 11, 15, W);
    c.row(14, 2, 11, L(W));
    c.col(10, 16, 26, STEEL);
    c.row(26, 1, 4, IRON);
    c.row(26, 9, 12, IRON);
    c.row(21, 3, 10, D(STEEL));
    c.rect(19, 6, 25, 7, RED); // a book
    c.row(7, 19, 25, CREAM);
    c.rect(13, 8, 30, 9, W);
    c.row(8, 13, 30, L(W));
    c.rect(15, 10, 29, 14, C.wood);
    c.rect(15, 11, 28, 12, UNDER);
    c.row(14, 15, 29, D(C.wood));
    c.col(16, 15, 26, STEEL);
    c.col(28, 15, 26, STEEL);
    c.row(26, 14, 18, IRON);
    c.row(26, 26, 30, IRON);
    c.row(22, 17, 27, D(STEEL));
  });
  sp('ping-pong-paddle', 16, 19, (c) => {
    disc(c, 6, 6, 5, RED);
    c.oval(3, 3, 7, 6, L(RED));
    c.oval(4, 4, 8, 8, RED);
    c.rect(5, 12, 7, 17, C.woodLight);
    c.col(5, 12, 17, L(C.woodLight));
    c.row(12, 5, 7, C.wood);
    c.oval(11, 13, 14, 16, WHITE);
    c.set(13, 15, D(WHITE));
  });
  sp('piano-keyboard', 36, 25, (c) => {
    c.line(7, 10, 28, 23, IRON); // the folding stand
    c.line(28, 10, 7, 23, IRON);
    c.line(8, 10, 29, 23, D(IRON));
    c.row(24, 4, 10, IRON);
    c.row(24, 25, 31, IRON);
    c.rect(1, 1, 34, 10, C.black);
    c.row(1, 1, 34, C.slate);
    pts(c, [[4, 3], [6, 3], [8, 3]], STEEL);
    c.rect(12, 3, 18, 3, hex('#2f6f6a'));
    pts(c, [[22, 3], [30, 3]], hex('#d2392c'));
    pts(c, [[24, 3], [26, 3]], hex('#7fd27f'));
    c.rect(2, 5, 33, 9, WHITE);
    c.row(9, 2, 33, D(WHITE));
    for (let x = 2; x <= 33; x++) {
      if ((x - 2) % 2 === 1) c.col(x, 8, 9, mix(WHITE, 0.6));
    }
    for (let i = 0; i < 16; i++) if (![2, 6, 9, 13].includes(i)) c.rect(3 + i * 2, 5, 3 + i * 2, 7, C.black);
  });
  sp('toy-car', 17, 14, (c) => {
    const g = at(c, 0, 3);
    g.col(4, -2, 1, C.brass); // the key to wind it up
    g.rect(2, -3, 3, -1, C.brass);
    g.rect(5, -3, 6, -1, C.brass);
    g.poly([[1, 5], [3, 4], [5, 1], [11, 1], [13, 4], [15, 5], [15, 8], [1, 8]], SKY);
    g.row(1, 5, 11, L(SKY));
    g.rect(6, 2, 7, 4, GLL);
    g.rect(9, 2, 11, 4, GLL);
    g.set(11, 2, SKY);
    g.row(8, 1, 15, D(SKY));
    g.set(15, 6, LIT);
    disc(g, 4, 9, 1, RUB);
    disc(g, 12, 9, 1, RUB);
    g.set(4, 9, YEL);
    g.set(12, 9, YEL);
  });
  sp('paper-boat', 20, 12, (c) => {
    const W = hex('#e9e6da'),
      Sh = hex('#b9b8b0');
    c.poly([[9, 1], [14, 6], [5, 6]], W);
    c.poly([[10, 2], [14, 6], [10, 6]], Sh);
    c.poly([[1, 6], [18, 6], [14, 10], [5, 10]], W);
    c.poly([[10, 7], [18, 6], [14, 10], [10, 10]], Sh);
    c.row(6, 1, 18, W);
    c.row(10, 5, 14, D(Sh));
  }, { shade: false });
  sp('pinwheel', 18, 28, (c) => {
    c.rect(8, 9, 9, 27, C.woodLight);
    c.col(9, 9, 27, C.wood);
    c.poly([[8, 8], [8, 1], [13, 4]], RED);
    c.poly([[9, 8], [16, 8], [13, 13]], YEL);
    c.poly([[9, 9], [9, 16], [4, 13]], SKY);
    c.poly([[8, 9], [1, 9], [4, 4]], GREEN);
    c.line(8, 2, 8, 7, L(RED));
    c.line(15, 8, 10, 8, L(YEL));
    c.line(9, 15, 9, 10, L(SKY));
    c.line(2, 9, 7, 9, L(GREEN));
    c.rect(8, 8, 9, 9, C.brass);
  }, { shade: false });
  sp('cog', 18, 18, (c) => {
    const M = hex('#7d8088');
    for (const [x, y] of [[7, 1], [7, 14], [1, 7], [14, 7]]) c.rect(x, y, x + (y === 7 ? 2 : 3), y + (y === 7 ? 3 : 2), M);
    for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) c.rect(x, y, x + 2, y + 2, M);
    c.oval(3, 3, 14, 14, M);
    c.oval(4, 4, 10, 9, L(M));
    c.oval(5, 5, 12, 12, M);
    c.oval(6, 6, 11, 11, D(M));
    c.oval(7, 7, 10, 10, null);
    for (let y = 7; y <= 10; y++) for (let x = 7; x <= 10; x++) if ((x === 7 || x === 10) && (y === 7 || y === 10)) continue; else c.clear(x, y);
    pts(c, [[8, 1], [2, 8], [4, 4]], L(M));
  });
  sp('hospital-bed', 46, 27, (c) => {
    const BL = hex('#8fb0b0');
    c.rect(2, 3, 3, 16, STEEL); // the head end
    c.rect(1, 4, 3, 12, CREAM);
    c.col(1, 4, 12, L(CREAM));
    c.rect(42, 8, 43, 16, STEEL);
    c.rect(4, 15, 41, 16, STEEL);
    c.row(16, 4, 41, D(STEEL));
    c.rect(4, 12, 41, 14, WHITE);
    c.oval(5, 8, 14, 12, L(WHITE));
    c.row(12, 6, 13, D(WHITE));
    c.rect(17, 10, 41, 14, BL);
    c.row(10, 18, 40, L(BL));
    c.clear(41, 10);
    c.rect(17, 10, 19, 14, WHITE);
    c.row(14, 17, 41, D(BL));
    c.row(6, 20, 36, STEEL); // the side rail
    for (const x of [20, 28, 36]) c.col(x, 6, 11, STEEL);
    for (const x of [6, 39]) {
      c.col(x, 17, 23, STEEL);
      disc(c, x, 24, 1, RUB);
      c.set(x, 24, STEEL);
    }
    c.row(20, 7, 38, D(STEEL));
  });

  /* ---------- adventure ---------- */
  sp('cannon', 40, 23, (c) => {
    const B = hex('#33333d');
    c.poly([[8, 5], [34, 4], [34, 10], [8, 12]], B);
    c.rect(34, 3, 37, 11, B);
    c.col(37, 5, 9, UNDER);
    disc(c, 6, 8, 2, B);
    c.line(9, 6, 33, 5, hex('#5a5a66'));
    c.col(16, 5, 11, hex('#5a5a66'));
    c.col(26, 5, 10, hex('#5a5a66'));
    c.col(34, 3, 11, hex('#5a5a66'));
    c.poly([[5, 12], [27, 11], [23, 17], [3, 17]], C.wood);
    c.row(12, 6, 26, L(C.wood));
    c.line(3, 17, 1, 21, C.wood);
    c.row(21, 1, 3, C.woodDark);
    disc(c, 15, 16, 5, C.woodDark);
    disc(c, 15, 16, 4, C.woodLight);
    c.line(11, 16, 19, 16, C.woodDark);
    c.line(15, 12, 15, 20, C.woodDark);
    c.line(12, 13, 18, 19, C.woodDark);
    c.line(18, 13, 12, 19, C.woodDark);
    disc(c, 15, 16, 1, C.brass);
    for (const [x, y] of [[29, 20], [34, 20], [31, 16]]) {
      disc(c, x, y, 2, B);
      c.set(x - 1, y - 1, hex('#6a6a76'));
    }
  });
  sp('anchor', 22, 28, (c) => {
    const M = hex('#5a5d68'),
      Lt = hex('#8b8e98');
    disc(c, 10, 3, 2, M);
    c.clear(10, 3);
    c.clear(11, 3);
    c.rect(10, 5, 11, 25, M);
    c.col(10, 5, 24, Lt);
    c.rect(5, 8, 16, 9, C.wood);
    c.row(8, 5, 16, C.woodLight);
    for (let y = 17; y <= 25; y++)
      for (let x = 2; x <= 19; x++) {
        const o = ((x - 10.5) / 8.5) ** 2 + ((y - 16) / 9.5) ** 2,
          i = ((x - 10.5) / 6.5) ** 2 + ((y - 15) / 8) ** 2;
        if (o <= 1 && i > 1) c.set(x, y, x < 10 ? Lt : M);
      }
    c.poly([[1, 14], [5, 17], [1, 19]], M);
    c.poly([[20, 14], [16, 17], [20, 19]], M);
    c.set(1, 14, Lt);
    c.set(2, 15, Lt);
    c.rect(10, 24, 11, 26, M);
  });
  sp('ship-wheel', 26, 36, (c) => {
    const W = C.woodLight,
      cx = 12,
      cy = 12;
    c.rect(11, 20, 14, 33, C.wood); // the post it turns on
    c.col(11, 20, 33, W);
    c.rect(7, 33, 18, 35, C.woodDark);
    c.row(33, 7, 18, C.wood);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        dx = Math.cos(a),
        dy = Math.sin(a);
      c.line(cx, cy, cx + dx * 11.4, cy + dy * 11.4, C.wood);
      c.set(cx + dx * 11.4, cy + dy * 11.4, W);
    }
    for (let y = 2; y <= 22; y++)
      for (let x = 2; x <= 22; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r <= 8.6 && r > 6.4) c.set(x, y, x + y < 22 ? W : C.wood);
      }
    disc(c, cx, cy, 2, C.brass);
    c.set(cx - 1, cy - 1, C.gold);
    c.set(cx, cy, D(C.brass));
  });
  sp('treasure-island', 54, 42, (c) => {
    const WA = hex('#3d6a80'),
      PG = hex('#4f7a48');
    c.oval(1, 29, 52, 41, WA);
    c.row(36, 3, 10, L(WA));
    c.row(39, 36, 46, L(WA));
    c.row(38, 14, 20, L(WA));
    c.oval(5, 24, 48, 38, SAND);
    c.oval(8, 24, 40, 31, L(SAND));
    c.row(38, 16, 38, D(SAND));
    c.oval(30, 33, 46, 38, D(SAND));
    c.oval(29, 32, 45, 37, SAND);
    for (let i = 0; i <= 20; i++) {
      const y = 28 - i,
        x = 33 + Math.round(Math.sin(i / 7) * 3);
      c.rect(x, y, x + 1, y, i % 3 === 0 ? D(TAN) : TAN); // the palm
    }
    const top = [35, 8];
    for (const [ex, ey, sag] of [[22, 6, 3], [25, 14, 1], [48, 6, 3], [46, 14, 1], [36, 1, 0], [28, 2, 2], [44, 2, 2]]) {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10,
          x = top[0] + (ex - top[0]) * t,
          y = top[1] + (ey - top[1]) * t - Math.sin(t * Math.PI) * sag;
        c.set(x, y, PG);
        c.set(x, y + 1, i % 2 ? D(PG) : PG);
      }
    }
    disc(c, 34, 10, 1, C.woodDark);
    c.line(13, 27, 19, 33, hex('#b3342c')); // X marks the spot
    c.line(19, 27, 13, 33, hex('#b3342c'));
    c.line(14, 27, 20, 33, hex('#b3342c'));
    c.line(20, 27, 14, 33, hex('#b3342c'));
    pts(c, [[9, 31], [24, 35], [27, 29]], D(SAND));
  }, { shade: false });
  sp('circus-tent', 78, 62, (c) => {
    const R = RED,
      W = WHITE;
    c.col(38, 1, 9, IRON);
    c.poly([[39, 1], [46, 3], [39, 5]], YEL);
    for (let y = 9; y <= 31; y++) {
      const half = ((y - 8) * 34) / 23;
      for (let x = Math.ceil(38.5 - half); x <= Math.floor(38.5 + half); x++) {
        const u = (x - 38.5) / (half || 1),
          k = Math.floor((u + 1) * 4.999) % 2 ? W : R;
        c.set(x, y, u > 0.5 ? D(k) : k);
      }
    }
    for (let x = 3; x <= 74; x++) {
      const k = Math.floor((x - 3) / 4) % 2 ? R : W;
      c.col(x, 32, 34, k);
      if ((x - 3) % 4 === 1 || (x - 3) % 4 === 2) c.set(x, 35, k);
    }
    c.row(32, 3, 74, YEL);
    for (let x = 6; x <= 71; x++) {
      const k = Math.floor((x - 6) / 6) % 2 ? W : R;
      c.col(x, 35, 61, x > 56 ? D(k) : k);
    }
    for (let x = 6; x <= 71; x++) if (c.get(x, 35) && (x - 3) % 4 !== 1 && (x - 3) % 4 !== 2) c.set(x, 35, DD(R));
    c.poly([[38, 40], [45, 61], [32, 61]], UNDER); // the way in
    c.line(38, 40, 31, 61, YEL);
    c.line(39, 40, 46, 61, YEL);
    c.poly([[38, 41], [35, 52], [32, 61], [33, 61], [37, 50]], D(R));
    c.line(5, 36, 1, 61, C.straw);
    c.line(72, 36, 76, 61, C.straw);
  });
  sp('camping-tent', 46, 27, (c) => {
    const G = hex('#4a7046'),
      GD = hex('#3a5838');
    c.poly([[14, 2], [36, 4], [43, 25], [26, 25]], GD);
    c.poly([[14, 2], [27, 25], [2, 25]], G);
    c.line(14, 2, 36, 4, L(G));
    c.line(14, 2, 2, 25, L(G));
    c.poly([[14, 9], [19, 25], [9, 25]], UNDER);
    c.poly([[14, 9], [11, 18], [9, 25], [11, 25], [13, 17]], D(G));
    c.line(14, 3, 14, 8, GD);
    c.line(31, 8, 34, 24, hex('#33503a'));
    c.line(3, 22, 0, 26, C.straw);
    c.line(43, 22, 45, 26, C.straw);
    c.row(26, 2, 43, D(GD));
  }, { shade: false });
  sp('camp-stove', 15, 16, (c) => {
    const B = hex('#3f5f9f');
    c.oval(3, 7, 10, 11, B);
    c.rect(3, 9, 10, 14, B);
    c.col(3, 9, 14, L(B));
    c.col(4, 8, 14, L(B));
    c.rect(3, 11, 10, 12, WHITE);
    c.row(14, 3, 10, D(B));
    c.rect(6, 5, 7, 6, STEEL);
    c.rect(11, 6, 12, 7, hex('#d2392c'));
    c.row(6, 8, 10, IRON);
    c.rect(3, 4, 10, 4, IRON);
    pts(c, [[2, 3], [11, 3]], IRON);
    c.row(3, 5, 8, hex('#5f9fe0'));
    c.row(2, 5, 8, hex('#5f9fe0'));
    pts(c, [[6, 1], [7, 1], [5, 2], [8, 2]], hex('#a9d6f0'));
    pts(c, [[6, 2], [7, 2]], hex('#e8f0f0'));
  }, { shade: false });
  /** A leafy mass: the base colour, lit from the upper left, dark at the lower right, a few stray leaves. */
  function leaves(c, x0, y0, x1, y1, col, seed = 1) {
    const w = x1 - x0,
      h = y1 - y0,
      r = rnd(seed);
    const lt = L(col),
      dk = D(col);
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / (w / 2 + 0.5),
          v = (y - cy) / (h / 2 + 0.5);
        if (u * u + v * v > 1) continue;
        const s = (u + v) * 0.7 + (r() - 0.5) * 0.5;
        c.set(x, y, s < -0.35 ? lt : s > 0.45 ? dk : col);
      }
  }
  sp('christmas-tree', 34, 52, (c) => {
    const G = hex('#2f5a3e');
    c.rect(15, 44, 18, 47, C.wood);
    c.rect(12, 47, 21, 51, RED);
    c.row(47, 12, 21, L(RED));
    c.row(51, 13, 20, D(RED));
    c.clear(12, 51);
    c.clear(21, 51);
    const tier = (y0, y1, half) => {
      for (let y = y0; y <= y1; y++) {
        const hw = 1 + ((y - y0) * half) / (y1 - y0);
        for (let x = Math.round(16.5 - hw); x <= Math.round(16.5 + hw); x++) c.set(x, y, y === y1 ? D(G) : x < 16.5 - hw * 0.3 ? L(G) : x > 16.5 + hw * 0.5 ? D(G) : G);
        if (y === y1) for (let x = Math.round(16.5 - hw); x <= Math.round(16.5 + hw); x += 3) c.clear(x, y);
      }
    };
    tier(34, 45, 15);
    tier(25, 37, 12);
    tier(15, 28, 9);
    tier(6, 18, 6);
    c.rect(16, 2, 17, 6, C.gold); // the star
    c.rect(14, 3, 19, 4, C.gold);
    pts(c, [[16, 1], [17, 1], [16, 3], [17, 3]], LIT);
    pts(c, [[14, 12], [20, 21], [10, 24], [22, 33], [8, 34], [15, 41], [26, 42], [17, 30]], hex('#d2392c'));
    pts(c, [[18, 15], [12, 20], [19, 26], [13, 31], [24, 38], [6, 41], [20, 42], [11, 38]], LIT);
    pts(c, [[15, 22], [22, 28], [9, 29], [17, 36], [28, 40], [12, 43]], hex('#6fa0d0'));
  }, { shade: false });
  sp('wreath', 24, 24, (c) => {
    const G = hex('#35603f'),
      r = rnd(7);
    for (let y = 1; y <= 22; y++)
      for (let x = 1; x <= 22; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        if (d > 10.6 + (r() - 0.5) * 1.4 || d < 5.2 + (r() - 0.5) * 1.2) continue;
        const s = (x + y - 23) / 16 + (r() - 0.5) * 0.9;
        c.set(x, y, s < -0.4 ? L(G) : s > 0.4 ? D(G) : G);
      }
    for (const [x, y] of [[5, 5], [17, 4], [19, 12], [3, 13], [8, 2], [16, 18], [5, 18]]) {
      c.set(x, y, hex('#d2392c'));
      c.set(x + 1, y, hex('#b3342c'));
      c.set(x, y + 1, hex('#b3342c'));
    }
    c.poly([[11, 19], [6, 16], [6, 22]], RED); // the bow
    c.poly([[12, 19], [17, 16], [17, 22]], RED);
    c.rect(11, 18, 12, 20, D(RED));
    c.line(10, 21, 8, 23, RED);
    c.line(13, 21, 15, 23, RED);
    pts(c, [[7, 17], [16, 17]], L(RED));
  }, { shade: false });

  /* ---------- three trees ---------- */
  sp('birch-tree', 42, 62, (c) => {
    const LF = hex('#7f9a4a'),
      T = hex('#dcd8c8');
    leaves(c, 12, 26, 30, 38, D(LF), 9);
    c.rect(19, 14, 22, 61, T);
    c.col(22, 14, 61, hex('#a9a69a'));
    c.rect(18, 58, 23, 61, T);
    c.line(20, 30, 11, 20, T);
    c.line(21, 26, 31, 17, T);
    for (const [x, y, n] of [[19, 57, 2], [21, 52, 2], [19, 47, 3], [20, 42, 2], [21, 37, 1], [19, 33, 2], [18, 60, 1], [22, 59, 1]]) c.row(y, x, x + n - 1, C.black);
    leaves(c, 9, 1, 31, 20, LF, 3);
    leaves(c, 2, 11, 19, 30, LF, 4);
    leaves(c, 22, 9, 39, 29, LF, 5);
    leaves(c, 13, 14, 28, 27, LF, 6);
    const r = rnd(12);
    for (let i = 0; i < 26; i++) c.clear(3 + Math.floor(r() * 36), 4 + Math.floor(r() * 26));
    c.line(20, 24, 20, 29, T);
  }, { shade: false });
  sp('willow-tree', 62, 60, (c) => {
    const LF = hex('#5f7a3e'),
      r = rnd(5);
    c.rect(27, 28, 34, 59, C.wood);
    c.col(27, 28, 59, C.woodLight);
    c.col(28, 30, 59, C.woodLight);
    c.rect(33, 28, 34, 59, C.woodDark);
    c.rect(25, 57, 36, 59, C.wood);
    c.line(30, 40, 30, 52, C.woodDark);
    leaves(c, 6, 1, 55, 30, LF, 2);
    for (let x = 2; x <= 59; x++) {
      const u = (x - 30.5) / 29,
        top = 16 - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 6),
        mid = Math.abs(x - 30.5) < 6,
        len = mid ? 14 + Math.floor(r() * 5) : 30 + Math.floor(r() * 10) - Math.round(Math.abs(u) * 6),
        k = x % 3 === 0 ? D(LF) : x % 3 === 1 ? LF : L(LF);
      if (x % 4 === 3 && !mid) continue;
      for (let y = top + 6; y <= Math.min(58, top + 8 + len); y++) c.set(x, y, k);
    }
  }, { shade: false });
  sp('round-tree', 32, 52, (c) => {
    const LF = hex('#3f6a40');
    c.rect(14, 28, 17, 51, C.wood);
    c.col(14, 28, 51, C.woodLight);
    c.col(17, 28, 51, C.woodDark);
    c.row(51, 12, 19, C.woodDark);
    leaves(c, 1, 1, 30, 30, LF, 8);
    c.oval(6, 4, 15, 11, L(LF));
  }, { shade: false });

  return S;
};
