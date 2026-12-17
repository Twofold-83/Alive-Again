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
  sp('camp-stove', 16, 19, (c) => {
    const B = hex('#3f5f9f'),
      F = hex('#5f9fe0');
    c.rect(3, 11, 12, 17, B); // the gas canister
    c.row(10, 4, 11, B);
    c.row(9, 6, 9, B);
    c.col(3, 11, 17, L(B));
    c.col(4, 10, 17, L(B));
    c.rect(3, 13, 12, 14, WHITE);
    c.row(17, 3, 12, D(B));
    c.rect(7, 7, 8, 8, STEEL);
    c.rect(9, 8, 11, 8, IRON);
    c.rect(12, 7, 13, 9, hex('#d2392c'));
    c.rect(4, 6, 11, 6, IRON); // the burner and the arms a pot stands on
    c.rect(2, 4, 2, 5, IRON);
    c.rect(13, 4, 13, 5, IRON);
    c.row(5, 2, 13, STEEL);
    c.rect(5, 3, 10, 4, F);
    pts(c, [[6, 2], [9, 2], [7, 1], [8, 2]], F);
    pts(c, [[7, 3], [8, 3], [7, 4], [8, 4]], hex('#cfe6f6'));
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
        const s = (u + v) * 0.7 + (r() - 0.5) * 0.16;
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

  /* =====================================================================================================
   * buildings: scenery seen from the street, much smaller than life
   * ===================================================================================================== */
  const WG = hex('#3c5560'),
    WGL = hex('#8fb0b8');
  const bricks = (g, x0, y0, x1, y1, col, bw = 6, bh = 3) => {
    const m = mix(col, 0.8);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const r = Math.floor((y - y0) / bh);
        g.set(x, y, (y - y0) % bh === bh - 1 || (x - x0 + (r % 2 ? bw >> 1 : 0)) % bw === bw - 1 ? m : col);
      }
  };
  /** A window: a frame, dark glass with a glint, or lit. o.cross: glazing bars; o.sill: a sill of that colour. */
  const win = (g, x, y, w, h, o = {}) => {
    const f = o.frame || CREAM;
    g.rect(x, y, x + w - 1, y + h - 1, f);
    g.rect(x + 1, y + 1, x + w - 2, y + h - 2, o.lit ? LIT : o.glass || WG);
    if (o.lit) g.row(y + h - 2, x + 1, x + w - 2, D(LIT));
    else {
      g.set(x + 1, y + 1, WGL);
      if (w > 4 && h > 4) {
        g.set(x + 2, y + 1, WGL);
        g.set(x + 1, y + 2, WGL);
      }
    }
    if (o.cross) {
      g.col(x + (w >> 1), y + 1, y + h - 2, f);
      if (h > 7) g.row(y + (h >> 1), x + 1, x + w - 2, f);
    }
    if (o.bars) for (let i = x + 2; i < x + w - 1; i += 2) g.col(i, y + 1, y + h - 2, IRON);
    if (o.sill) g.row(y + h, x - 1, x + w, o.sill);
  };
  const grid = (g, x0, y0, nx, ny, w, h, sx, sy, o = {}) => {
    const r = rnd(o.seed || 1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) win(g, x0 + i * sx, y0 + j * sy, w, h, { ...o, lit: r() < (o.p == null ? 0.2 : o.p) });
  };
  const door = (g, x, y, w, h, col, o = {}) => {
    g.rect(x, y, x + w - 1, y + h - 1, col);
    g.col(x, y, y + h - 1, L(col));
    g.col(x + w - 1, y, y + h - 1, D(col));
    if (o.glass) g.rect(x + 1, y + 1, x + w - 2, y + (h >> 1), WG), g.set(x + 1, y + 1, WGL);
    if (o.double) g.col(x + (w >> 1), y, y + h - 1, D(col));
    g.set(x + w - 2 - (o.double ? (w >> 1) - 1 : 0), y + (h >> 1) + 2, C.brass);
  };
  const awning = (g, x0, y0, x1, h, cols, sw = 3) => {
    for (let x = x0; x <= x1; x++) {
      const k = cols[Math.floor((x - x0) / sw) % cols.length];
      g.col(x, y0, y0 + h - 2, k);
      g.set(x, y0, L(k));
      if ((x - x0) % sw !== sw - 1) g.set(x, y0 + h - 1, D(k));
    }
  };
  const slab = (g, x0, y0, x1, y1, col) => {
    g.rect(x0, y0, x1, y1, col);
    g.row(y0, x0, x1, L(col));
    if (y1 > y0) g.row(y1, x0, x1, D(col));
  };
  const hands = (g, cx, cy) => {
    g.line(cx, cy, cx, cy - 3, K);
    g.line(cx, cy, cx + 2, cy + 1, K);
  };
  /**
   * The ground floor of a shop, 26 high, standing on row B: a sign board, an awning, two display windows and a
   * door. o: wall, sign, trim, door, awn [colours], doorX, fill(g, x0, y0, x1, y1) the goods, mark(g, cx, cy).
   */
  function front(g, x0, x1, B, o) {
    const tr = o.trim || CREAM,
      dw = 9,
      dx = o.doorX == null ? Math.round((x0 + x1) / 2) - 4 : o.doorX;
    slab(g, x0, B - 25, x1, B - 20, o.sign);
    g.rect(x0, B - 19, x1, B, o.wall);
    const panel = (a, b) => {
      if (b - a < 5) return;
      g.rect(a, B - 14, b, B - 3, tr);
      g.rect(a + 1, B - 13, b - 1, B - 4, WG);
      g.line(a + 2, B - 10, a + 4, B - 12, WGL);
      if (o.fill) o.fill(g, a + 1, B - 13, b - 1, B - 4);
    };
    panel(x0 + 2, dx - 2);
    panel(dx + dw + 1, x1 - 2);
    g.rect(dx, B - 15, dx + dw - 1, B, tr);
    g.rect(dx + 1, B - 14, dx + dw - 2, B, o.door);
    g.rect(dx + 2, B - 12, dx + dw - 3, B - 6, WG);
    g.set(dx + 2, B - 12, WGL);
    g.set(dx + dw - 3, B - 4, C.brass);
    g.rect(x0, B - 2, dx - 1, B, o.plinth || D(o.wall));
    g.rect(dx + dw, B - 2, x1, B, o.plinth || D(o.wall));
    if (o.awn) awning(g, x0 - 1, B - 19, x1 + 1, 5, o.awn);
    if (o.mark) o.mark(g, Math.round((x0 + x1) / 2), B - 23);
  }
  /* goods in a window: (g, x0, y0, x1, y1) the glass */
  const shelfOf = (cols) => (g, x0, y0, x1, y1) => {
    g.row(y1 - 4, x0, x1, C.wood);
    let i = 0;
    for (let x = x0 + 1; x < x1; x += 3) {
      g.rect(x, y1 - 2, x + 1, y1, cols[i++ % cols.length]);
      g.rect(x, y1 - 7, x + 1, y1 - 5, cols[(i + 1) % cols.length]);
    }
  };

  sp('cafe', 50, 46, (c) => {
    const WALL = hex('#b89a5a'),
      B = 45;
    c.rect(2, 6, 47, 20, WALL);
    slab(c, 1, 3, 48, 5, C.wood);
    for (const x of [6, 36]) win(c, x, 9, 8, 9, { cross: true, sill: CREAM });
    c.col(24, 6, 8, IRON); // the hanging sign: a cup
    disc(c, 24, 13, 5, C.woodDark);
    disc(c, 24, 13, 4, CREAM);
    c.rect(22, 12, 25, 15, RED);
    c.rect(26, 13, 27, 14, RED);
    c.set(26, 13, CREAM);
    pts(c, [[23, 10], [24, 9]], CONC);
    front(c, 2, 47, B, {
      wall: WALL, sign: C.woodDark, door: C.wood, awn: [RED, WHITE],
      fill: (g, x0, y0, x1, y1) => {
        g.row(y1 - 2, x0, x1, C.wood);
        g.rect(x0 + 2, y1 - 5, x0 + 4, y1 - 3, WHITE);
        g.rect(x0 + 8, y1 - 4, x0 + 11, y1 - 3, hex('#c79f7c'));
        g.row(y1 - 5, x0 + 8, x0 + 11, PINK);
      },
      mark: (g, cx, cy) => {
        g.rect(cx - 8, cy, cx + 8, cy, CREAM);
      },
    });
  });
  sp('bakery', 50, 50, (c) => {
    const WALL = hex('#c2b48c'),
      B = 49;
    c.rect(36, 2, 40, 12, BRICK);
    c.row(2, 35, 41, D(BRICK));
    c.poly([[2, 24], [2, 20], [24, 3], [25, 3], [47, 20], [47, 24]], WALL);
    c.line(1, 20, 24, 2, C.woodDark);
    c.line(48, 20, 25, 2, C.woodDark);
    c.line(1, 21, 24, 3, C.wood);
    c.line(48, 21, 25, 3, C.wood);
    c.row(23, 2, 47, C.wood);
    c.col(13, 13, 23, C.wood);
    c.col(36, 13, 23, C.wood);
    win(c, 20, 10, 10, 10, { cross: true, frame: C.wood });
    c.line(5, 19, 12, 23, C.wood);
    c.line(44, 19, 37, 23, C.wood);
    front(c, 2, 47, B, {
      wall: WALL, sign: C.wood, trim: C.woodDark, door: C.woodLight, awn: [hex('#8a5a34'), CREAM],
      fill: (g, x0, y0, x1, y1) => {
        g.row(y1 - 4, x0, x1, C.woodLight);
        g.oval(x0 + 1, y1 - 3, x0 + 6, y1, TAN);
        g.oval(x0 + 8, y1 - 3, x0 + 13, y1, hex('#c79a54'));
        g.rect(x0 + 2, y1 - 7, x0 + 8, y1 - 5, hex('#c79a54'));
        g.rect(x0 + 10, y1 - 7, x0 + 13, y1 - 5, TAN);
      },
      mark: (g, cx, cy) => {
        g.oval(cx - 5, cy - 1, cx + 5, cy + 2, TAN); // a loaf
        pts(g, [[cx - 3, cy], [cx, cy], [cx + 3, cy]], D(TAN));
      },
    });
  });
  sp('toy-shop', 48, 48, (c) => {
    const WALL = PINK,
      B = 47;
    c.rect(2, 8, 45, 22, WALL);
    c.rect(2, 5, 45, 7, BLUE);
    c.rect(16, 2, 31, 4, BLUE);
    c.row(2, 16, 31, L(BLUE));
    c.row(5, 2, 45, L(BLUE));
    for (let i = 0; i < 7; i++) c.poly([[4 + i * 6, 9], [8 + i * 6, 9], [6 + i * 6, 12]], [RED, YEL, SKY, GREEN][i % 4]); // bunting
    for (const x of [5, 35]) win(c, x, 13, 8, 8, { cross: true, frame: WHITE, lit: x === 35 });
    disc(c, 23, 16, 4, YEL); // a ball for a sign
    c.poly([[20, 14], [23, 16], [20, 19]], RED);
    c.poly([[26, 14], [23, 16], [26, 19]], SKY);
    front(c, 2, 45, B, {
      wall: WALL, sign: BLUE, trim: WHITE, door: RED, awn: [SKY, WHITE],
      fill: (g, x0, y0, x1, y1) => {
        g.rect(x0 + 1, y1 - 2, x0 + 3, y1, RED);
        g.rect(x0 + 4, y1 - 2, x0 + 6, y1, YEL);
        g.rect(x0 + 2, y1 - 5, x0 + 5, y1 - 3, SKY);
        disc(g, x1 - 3, y1 - 4, 2, hex('#9a6a3c')); // a bear
        g.rect(x1 - 5, y1 - 2, x1 - 1, y1, hex('#9a6a3c'));
        pts(g, [[x1 - 5, y1 - 6], [x1 - 1, y1 - 6]], hex('#9a6a3c'));
      },
      mark: (g, cx, cy) => {
        for (let i = -2; i <= 2; i++) disc(g, cx + i * 7, cy, 1, [YEL, RED, WHITE, SKY, YEL][i + 2]);
      },
    });
  });
  sp('book-shop', 42, 56, (c) => {
    const WALL = hex('#3f6a66'),
      B = 55;
    c.poly([[4, 14], [7, 4], [34, 4], [37, 14]], SLATE); // the mansard and its dormer
    c.row(4, 7, 34, L(SLATE));
    for (let y = 7; y <= 13; y += 3) c.row(y, 5, 36, D(SLATE));
    c.rect(28, 1, 32, 5, BRICK);
    win(c, 16, 6, 9, 8, { cross: true, lit: true });
    c.rect(2, 14, 39, 30, WALL);
    slab(c, 1, 14, 40, 15, CREAM);
    c.rect(12, 17, 29, 29, CREAM); // the bay window
    c.rect(13, 18, 28, 28, WG);
    c.col(18, 18, 28, CREAM);
    c.col(23, 18, 28, CREAM);
    c.row(22, 13, 28, CREAM);
    pts(c, [[14, 19], [15, 19], [14, 20]], WGL);
    c.rect(4, 19, 8, 27, hex('#2f5450'));
    c.rect(33, 19, 37, 27, hex('#2f5450'));
    front(c, 2, 39, B, {
      wall: hex('#2f4a3c'), sign: hex('#243a30'), trim: C.woodLight, door: C.wood, doorX: 27,
      fill: (g, x0, y0, x1, y1) => {
        for (const y of [y1, y1 - 5]) {
          g.row(y, x0, x1, C.wood);
          for (let x = x0; x <= x1; x++) g.col(x, y - 3 - ((x * 7) % 3 === 0 ? 0 : 0), y - 1, [RED, CREAM, BLUE, YEL, hex('#5a7a4a'), hex('#7a4a6a')][(x * 5 + y) % 6]);
        }
      },
      mark: (g, cx, cy) => {
        g.rect(cx - 5, cy - 1, cx + 5, cy + 2, CREAM); // an open book
        g.col(cx, cy - 1, cy + 2, D(CREAM));
        g.row(cy + 2, cx - 5, cx + 5, C.gold);
        pts(g, [[cx - 3, cy], [cx - 2, cy], [cx + 2, cy], [cx + 3, cy]], CONC);
      },
    });
  });
  sp('flower-shop', 52, 46, (c) => {
    const WALL = hex('#cfcab4'),
      G = hex('#3f6a48'),
      B = 45;
    c.rect(3, 7, 48, 20, WALL);
    slab(c, 2, 4, 49, 6, G);
    const bloom = (x, y, k) => {
      c.set(x, y, k);
      c.set(x, y + 1, hex('#4f7a48'));
    };
    for (const x of [7, 22, 37]) {
      win(c, x, 9, 8, 8, { cross: true, frame: G });
      c.rect(x - 1, 17, x + 8, 18, C.wood); // a window box
      for (let i = 0; i < 5; i++) bloom(x - 1 + i * 2, 15, [PINK, hex('#d2392c'), YEL, WHITE, PINK][i]);
    }
    front(c, 3, 48, B, {
      wall: WALL, sign: G, trim: G, door: G, awn: [PINK, WHITE],
      fill: (g, x0, y0, x1, y1) => {
        for (let x = x0 + 1; x < x1; x += 2) {
          g.col(x, y1 - 4, y1, hex('#4f7a48'));
          g.set(x, y1 - 5 - (x % 3), [PINK, YEL, hex('#d2392c'), WHITE, hex('#9a78c0')][x % 5]);
          g.set(x, y1 - 4 - (x % 3), hex('#4f7a48'));
        }
      },
      mark: (g, cx, cy) => {
        disc(g, cx, cy, 2, PINK);
        g.set(cx, cy, YEL);
        g.row(cy, cx - 9, cx - 4, hex('#6f9a5a'));
        g.row(cy, cx + 4, cx + 9, hex('#6f9a5a'));
      },
    });
    for (const [x, k] of [[5, RED], [10, YEL], [41, hex('#9a78c0')], [46, PINK]]) {
      c.rect(x - 1, 41, x + 1, 45, STEEL); // buckets on the pavement
      c.rect(x - 2, 37, x + 2, 40, hex('#4f7a48'));
      pts(c, [[x - 2, 37], [x, 36], [x + 2, 37], [x - 1, 38], [x + 1, 39]], k);
    }
  });
  sp('pizzeria', 50, 48, (c) => {
    const WALL = hex('#cbbf9a'),
      TILE = hex('#8a4034'),
      B = 47;
    c.rect(8, 2, 12, 10, BRICK);
    c.row(2, 7, 13, D(BRICK));
    c.poly([[1, 10], [5, 4], [44, 4], [48, 10]], TILE);
    c.row(4, 5, 44, L(TILE));
    for (let x = 4; x <= 46; x += 3) c.col(x, 6, 10, D(TILE));
    c.rect(2, 11, 47, 22, WALL);
    for (const x of [6, 36]) {
      win(c, x, 12, 8, 9, { cross: true, frame: hex('#4f7a48') });
      c.rect(x - 2, 12, x - 1, 20, hex('#4f7a48'));
      c.rect(x + 8, 12, x + 9, 20, hex('#4f7a48'));
    }
    disc(c, 24, 16, 5, TAN); // the pizza over the door
    disc(c, 24, 16, 4, hex('#c2552c'));
    pts(c, [[22, 15], [25, 14], [26, 17], [23, 18]], hex('#d9c36a'));
    pts(c, [[24, 16], [21, 17], [26, 15]], hex('#7a2a20'));
    front(c, 2, 47, B, {
      wall: WALL, sign: hex('#7a2a20'), trim: C.woodDark, door: hex('#4f7a48'), awn: [hex('#4f7a48'), WHITE, RED],
      fill: (g, x0, y0, x1, y1) => {
        for (let x = x0; x <= x1; x++) for (let y = y1 - 2; y <= y1; y++) g.set(x, y, (x + y) % 2 ? RED : WHITE);
        g.col(x0 + 3, y1 - 6, y1 - 3, hex('#35603f'));
        g.col(x0 + 9, y1 - 5, y1 - 3, C.wine);
      },
      mark: (g, cx, cy) => {
        g.rect(cx - 9, cy, cx - 4, cy, hex('#4f7a48'));
        g.rect(cx - 3, cy, cx + 3, cy, WHITE);
        g.rect(cx + 4, cy, cx + 9, cy, RED);
      },
    });
  });
  sp('post-office', 56, 46, (c) => {
    const WALL = hex('#c9a53a'),
      B = 45;
    c.rect(2, 7, 47, 20, WALL);
    slab(c, 1, 4, 48, 6, BLUE);
    grid(c, 5, 9, 4, 1, 8, 9, 11, 0, { cross: true, frame: WHITE, p: 0, sill: WHITE });
    front(c, 2, 47, B, {
      wall: WALL, sign: BLUE, trim: WHITE, door: BLUE,
      mark: (g, cx, cy) => {
        g.rect(cx - 4, cy - 2, cx + 4, cy + 2, WHITE); // an envelope
        g.line(cx - 4, cy - 2, cx, cy + 1, CONC);
        g.line(cx + 4, cy - 2, cx, cy + 1, CONC);
      },
      fill: (g, x0, y0, x1, y1) => {
        g.rect(x0 + 2, y1 - 6, x0 + 6, y1 - 1, TAN);
        g.row(y1 - 4, x0 + 2, x0 + 6, CREAM);
        g.rect(x0 + 8, y1 - 3, x0 + 12, y1 - 1, TAN);
      },
    });
    c.rect(2, 26, 47, 26, YEL);
    c.rect(50, 30, 54, 43, RED); // the pillar box
    c.row(29, 50, 54, D(RED));
    c.row(28, 51, 53, RED);
    c.col(50, 30, 43, L(RED));
    c.rect(51, 33, 53, 33, UNDER);
    c.rect(51, 36, 53, 38, CREAM);
    c.rect(49, 44, 55, 45, DD(RED));
  });
  sp('pharmacy', 48, 46, (c) => {
    const WALL = hex('#d6d4c6'),
      G = hex('#3f8a5a'),
      B = 45;
    c.rect(2, 7, 41, 20, WALL);
    slab(c, 1, 4, 42, 6, G);
    for (const x of [5, 17, 29]) win(c, x, 9, 8, 9, { cross: true, frame: WHITE, sill: G, lit: x === 17 });
    front(c, 2, 41, B, {
      wall: WALL, sign: WHITE, trim: G, door: WHITE, awn: [G, WHITE],
      fill: shelfOf([hex('#8a5a34'), WHITE, SKY, hex('#6f9a5a')]),
      mark: (g, cx, cy) => {
        g.rect(cx - 1, cy - 2, cx + 1, cy + 2, G);
        g.rect(cx - 2, cy - 1, cx + 2, cy + 1, G);
      },
    });
    c.row(13, 42, 43, IRON); // the lit cross that juts out
    c.rect(42, 9, 46, 17, UNDER);
    c.rect(43, 9, 45, 17, hex('#6fd28a'));
    c.rect(42, 12, 46, 14, hex('#6fd28a'));
    c.rect(44, 11, 44, 15, hex('#c8f0c8'));
  });

  sp('modern-house', 66, 44, (c) => {
    const W = hex('#d6d4c6'),
      W2 = hex('#c2c0b2');
    c.oval(1, 36, 9, 43, hex('#3f6a40'));
    c.oval(2, 36, 6, 39, hex('#4f7a48'));
    c.rect(4, 16, 36, 43, W);
    c.rect(30, 5, 62, 43, W2);
    slab(c, 2, 13, 38, 15, SLATE);
    slab(c, 28, 2, 64, 4, SLATE);
    c.rect(40, 24, 62, 43, C.woodLight); // the timber cladding
    for (let x = 42; x <= 62; x += 3) c.col(x, 24, 43, C.wood);
    c.rect(44, 29, 59, 43, hex('#6a6c76'));
    for (let y = 31; y <= 43; y += 3) c.row(y, 44, 59, hex('#50525c'));
    c.rect(6, 19, 27, 36, IRON); // the wall of glass
    c.rect(7, 20, 26, 35, WG);
    c.col(13, 20, 35, IRON);
    c.col(20, 20, 35, IRON);
    c.line(8, 27, 12, 21, WGL);
    c.line(15, 30, 19, 24, WGL);
    c.rect(21, 28, 26, 35, LIT);
    c.rect(21, 34, 26, 35, D(LIT));
    c.rect(34, 8, 58, 17, IRON);
    c.rect(35, 9, 57, 16, WG);
    c.col(42, 9, 16, IRON);
    c.col(50, 9, 16, IRON);
    c.line(36, 14, 40, 10, WGL);
    door(c, 30, 26, 7, 18, TEAL);
    c.rect(32, 28, 32, 36, WG);
    c.row(43, 4, 62, CONC);
  });
  sp('town-house', 36, 66, (c) => {
    const B = 65;
    c.rect(23, 1, 28, 8, BRICK);
    c.row(1, 22, 29, D(BRICK));
    c.rect(24, 0, 25, 0, hex('#8a4034'));
    c.poly([[2, 15], [6, 6], [29, 6], [33, 15]], SLATE);
    c.row(6, 6, 29, L(SLATE));
    for (let y = 9; y <= 14; y += 3) c.row(y, 3, 32, D(SLATE));
    win(c, 11, 8, 7, 7, { cross: true, lit: true });
    bricks(c, 3, 16, 32, B, BRICK);
    c.col(3, 16, B, L(BRICK));
    slab(c, 2, 15, 33, 16, CREAM);
    for (const y of [20, 33]) for (const x of [6, 21]) win(c, x, y, 8, 10, { cross: true, sill: CREAM, lit: y === 33 && x === 21 });
    c.row(46, 3, 32, hex('#b0aa98'));
    win(c, 19, 49, 10, 10, { cross: true, sill: CREAM });
    c.rect(6, 47, 14, 62, CREAM);
    c.oval(7, 46, 13, 52, CREAM);
    c.oval(8, 47, 12, 51, WG);
    door(c, 7, 50, 7, 13, hex('#2f4a3c'));
    c.rect(4, 63, 16, B, hex('#b0aa98'));
    c.row(63, 4, 16, hex('#cfcab4'));
    for (let x = 18; x <= 32; x += 2) c.col(x, 60, B, UNDER); // the area railings
    c.row(60, 18, 32, UNDER);
  });
  sp('apartment-block', 54, 90, (c) => {
    const W = hex('#8f8c88'),
      B = 89;
    c.rect(8, 2, 17, 7, hex('#6a6870'));
    c.row(2, 8, 17, L(hex('#6a6870')));
    c.rect(32, 4, 43, 7, W);
    c.col(41, 0, 4, IRON);
    c.row(1, 40, 42, IRON);
    c.rect(3, 8, 50, B, W);
    c.col(3, 8, B, L(W));
    c.rect(47, 8, 50, B, D(W));
    slab(c, 2, 7, 51, 8, hex('#6a6870'));
    const r = rnd(4);
    for (let f = 0; f < 9; f++) {
      const y = 11 + f * 8;
      for (let i = 0; i < 4; i++) {
        const x = 6 + i * 10,
          bal = i === 1 || i === 2;
        win(c, x, y, 8, 5, { frame: hex('#6a6870'), lit: r() < 0.22 });
        if (bal) {
          c.rect(x - 1, y + 5, x + 8, y + 6, hex('#a9a6a0'));
          c.row(y + 6, x - 1, x + 8, hex('#6a6870'));
          if (r() < 0.3) c.rect(x + 1, y + 4, x + 3, y + 5, [RED, SKY, CREAM][f % 3]); // washing over a rail
        }
      }
    }
    c.rect(3, 82, 50, B, hex('#6a6870'));
    slab(c, 19, 81, 34, 82, hex('#4f4d56'));
    c.rect(22, 83, 31, B, WG);
    c.col(26, 83, B, IRON);
    c.col(27, 83, B, IRON);
    pts(c, [[23, 84], [28, 84]], WGL);
    for (const x of [7, 12, 38, 43]) c.rect(x, 84, x + 2, 86, UNDER);
  });
  sp('school', 82, 58, (c) => {
    const BR = hex('#8a4a3a'),
      B = 57;
    c.poly([[1, 26], [5, 18], [76, 18], [80, 26]], SLATE);
    c.row(18, 5, 76, L(SLATE));
    for (let y = 21; y <= 25; y += 2) c.row(y, 3, 78, D(SLATE));
    bricks(c, 3, 26, 78, B, BR);
    c.rect(3, 52, 78, B, hex('#9a968a'));
    c.row(52, 3, 78, hex('#b0aa98'));
    for (const x of [6, 15, 60, 69]) win(c, x, 30, 7, 14, { cross: true, sill: CREAM, lit: x === 15 });
    c.col(40, 0, 4, IRON); // the bell turret and its vane
    c.row(1, 40, 43, RED);
    c.row(2, 40, 42, RED);
    c.poly([[28, 12], [40, 4], [41, 4], [53, 12]], SLATE);
    c.line(28, 12, 40, 4, L(SLATE));
    bricks(c, 30, 12, 51, B, hex('#9a5a44'));
    c.col(30, 12, B, L(hex('#9a5a44')));
    c.col(51, 12, B, D(BR));
    c.oval(35, 14, 46, 25, C.brass);
    c.oval(36, 15, 45, 24, hex('#e4dfd0'));
    hands(c, 40, 20);
    pts(c, [[40, 16], [44, 20], [40, 23], [37, 20]], CONC);
    win(c, 33, 28, 6, 8, { cross: true });
    win(c, 43, 28, 6, 8, { cross: true });
    c.rect(34, 39, 47, B, CREAM);
    c.oval(34, 36, 47, 44, CREAM);
    c.oval(36, 38, 45, 44, WG);
    door(c, 35, 43, 12, 15, hex('#2f4a3c'), { double: true });
    c.rect(31, 55, 50, B, hex('#b0aa98'));
    c.row(55, 31, 50, hex('#cfcab4'));
  });
  sp('hospital', 78, 68, (c) => {
    const W = hex('#d0d0c8'),
      W2 = hex('#b9bab4'),
      GLS = hex('#4f7088'),
      B = 67;
    // the sign on the roof: a white cross on green, as first aid is shown (a red cross on white is protected)
    c.rect(32, 1, 45, 10, hex('#2f7a4a'));
    c.rect(37, 2, 40, 9, WHITE);
    c.rect(35, 4, 42, 7, WHITE);
    c.rect(2, 32, 12, B, W2);
    c.rect(65, 32, 75, B, W2);
    slab(c, 1, 30, 13, 31, SLATE);
    slab(c, 64, 30, 76, 31, SLATE);
    c.rect(12, 12, 65, B, W);
    c.col(12, 12, B, L(W));
    slab(c, 11, 10, 66, 12, hex('#5a7a8a'));
    grid(c, 16, 16, 5, 5, 8, 5, 10, 8, { frame: WHITE, glass: GLS, p: 0.2, seed: 6 });
    for (let j = 0; j < 4; j++) for (const x of [4, 67]) win(c, x, 35 + j * 8, 7, 5, { frame: WHITE, glass: GLS, lit: j === 1 && x === 4 });
    for (let y = 22; y <= 54; y += 8) c.row(y, 13, 64, W2);
    slab(c, 24, 55, 53, 57, hex('#c2392c'));
    c.col(26, 58, B, STEEL);
    c.col(51, 58, B, STEEL);
    c.rect(31, 58, 46, B, STEEL);
    c.rect(32, 59, 38, B, GLS);
    c.rect(40, 59, 45, B, GLS);
    pts(c, [[33, 60], [41, 60]], WGL);
    c.rect(2, 65, 75, B, W2);
    c.rect(32, 65, 45, B, GLS);
    c.rect(55, 60, 61, 64, hex('#2f7a4a'));
    c.rect(57, 61, 59, 63, WHITE);
  });
  sp('police-station', 62, 50, (c) => {
    const W = hex('#6f7f96'),
      N = C.navy,
      B = 49;
    c.rect(3, 10, 58, B, W);
    c.col(3, 10, B, L(W));
    slab(c, 2, 7, 59, 9, N);
    c.poly([[20, 7], [30, 1], [31, 1], [41, 7]], N);
    c.line(20, 7, 30, 1, L(N));
    c.rect(29, 3, 32, 6, C.gold);
    pts(c, [[30, 2], [31, 2], [28, 4], [33, 4], [29, 7], [32, 7]], C.gold);
    for (const y of [14, 30]) for (const x of [7, 17, 39, 49]) win(c, x, y, 7, 9, { frame: hex('#c2c8d0'), bars: y === 30, sill: N, lit: y === 14 && x === 39 });
    c.row(26, 3, 58, D(W));
    c.poly([[27, 13], [34, 13], [34, 19], [31, 22], [30, 22], [27, 19]], N); // the badge over the door
    c.rect(29, 15, 32, 18, C.gold);
    pts(c, [[30, 14], [31, 14], [28, 16], [33, 16], [30, 19], [31, 19], [29, 15], [32, 15], [29, 18], [32, 18]], C.gold);
    c.rect(29, 15, 29, 15, N), c.rect(32, 15, 32, 15, N);
    c.rect(24, 27, 37, B, hex('#c2c8d0'));
    door(c, 26, 29, 10, 18, N, { double: true, glass: true });
    for (const x of [22, 39]) {
      c.rect(x, 29, x, 31, IRON); // the blue lamps
      c.rect(x - 1, 32, x + 1, 35, hex('#4f7fd0'));
      c.set(x - 1, 32, hex('#a9cdf0'));
    }
    c.rect(21, 47, 40, B, hex('#9a968a'));
    c.row(47, 21, 40, hex('#b0aa98'));
    c.rect(3, 46, 20, B, D(W));
    c.rect(41, 46, 58, B, D(W));
  });
  sp('fire-station', 74, 54, (c) => {
    const BR = hex('#8a4034'),
      B = 53;
    c.poly([[56, 7], [63, 1], [64, 1], [71, 7]], SLATE); // the hose tower
    bricks(c, 58, 7, 69, B, hex('#7d3a30'));
    c.rect(60, 10, 67, 16, UNDER);
    for (let y = 11; y <= 15; y += 2) c.row(y, 60, 67, hex('#4f4d56'));
    win(c, 61, 22, 6, 8, { cross: true });
    door(c, 61, 39, 6, 15, hex('#2f2e38'));
    bricks(c, 2, 14, 57, B, BR);
    c.col(2, 14, B, L(BR));
    slab(c, 1, 11, 58, 13, CREAM);
    for (const x of [6, 17, 36, 47]) win(c, x, 16, 7, 7, { cross: true, lit: x === 17 });
    disc(c, 30, 19, 4, C.gold); // the badge
    disc(c, 30, 19, 3, RED);
    pts(c, [[30, 17], [30, 18], [29, 19], [30, 19], [31, 19], [30, 20]], LIT);
    for (const x of [5, 32]) {
      c.rect(x, 26, x + 22, B, CREAM); // an engine door
      c.rect(x + 1, 27, x + 21, B, RED);
      for (let y = 34; y <= B; y += 5) c.row(y, x + 1, x + 21, D(RED));
      for (let i = 0; i < 4; i++) win(c, x + 2 + i * 5, 28, 4, 5, { frame: D(RED) });
      c.row(27, x + 1, x + 21, L(RED));
    }
    c.rect(2, 52, 4, B, hex('#9a968a'));
    c.rect(28, 40, 31, B, D(BR));
  });
  sp('supermarket', 84, 44, (c) => {
    const W = hex('#cfcab4'),
      G = hex('#4f8a4a'),
      B = 43;
    c.rect(10, 2, 18, 4, STEEL);
    c.rect(60, 1, 70, 4, STEEL);
    c.row(3, 61, 69, D(STEEL));
    slab(c, 2, 5, 81, 6, CONC);
    c.rect(3, 7, 80, B, W);
    slab(c, 1, 8, 82, 16, RED);
    c.rect(1, 14, 82, 15, G);
    c.rect(34, 7, 49, 17, WHITE); // its sign: a full basket
    c.rect(37, 12, 46, 15, G);
    c.row(11, 36, 47, D(G));
    disc(c, 39, 10, 1, hex('#d2392c'));
    disc(c, 42, 9, 1, YEL);
    disc(c, 45, 10, 1, ORANGE);
    c.rect(4, 20, 79, 40, STEEL);
    for (let x = 5; x <= 70; x += 15) {
      if (x === 35) continue;
      c.rect(x, 21, x + 13, 39, WG);
      c.line(x + 1, 27, x + 5, 22, WGL);
      for (const y of [29, 34, 39]) {
        c.row(y, x, x + 13, CONC);
        for (let i = x + 1; i < x + 13; i += 2) c.rect(i, y - 2, i, y - 1, [RED, YEL, G, ORANGE, SKY, CREAM][(i * 3 + y) % 6]);
      }
    }
    c.rect(5, 22, 12, 27, YEL); // an offer in the window
    c.rect(6, 23, 11, 24, RED);
    c.rect(35, 21, 48, B, hex('#9fbcc2'));
    c.rect(36, 22, 41, B, WG);
    c.rect(43, 22, 47, B, WG);
    pts(c, [[37, 23], [38, 23], [37, 24], [44, 23]], WGL);
    c.rect(3, 41, 34, B, D(W));
    c.rect(49, 41, 80, B, D(W));
    awning(c, 33, 18, 50, 4, [G, WHITE]);
  });
  sp('bank', 70, 58, (c) => {
    const ST = hex('#b0aa98'),
      SD = hex('#8f8a7c'),
      B = 57;
    c.poly([[4, 15], [34, 2], [35, 2], [65, 15]], ST);
    c.poly([[12, 14], [34, 5], [35, 5], [57, 14]], SD);
    c.line(4, 15, 34, 2, L(ST));
    disc(c, 34, 10, 3, C.gold); // a coin in the pediment
    c.set(33, 9, LIT);
    c.col(34, 9, 11, D(C.gold));
    slab(c, 5, 15, 64, 19, ST);
    c.row(17, 6, 63, SD);
    c.rect(8, 20, 61, 50, SD);
    c.rect(29, 28, 40, 50, C.woodDark);
    door(c, 30, 29, 10, 22, C.wood, { double: true });
    c.rect(30, 25, 39, 27, C.gold);
    for (const x of [15, 22, 47, 54]) win(c, x - 2, 26, 5, 12, { frame: SD, lit: x === 47 });
    for (const x of [9, 18, 25, 42, 49, 58]) {
      c.rect(x, 21, x + 3, 49, ST); // the columns
      c.col(x, 21, 49, L(ST));
      c.col(x + 2, 22, 48, SD);
      c.rect(x - 1, 20, x + 4, 21, ST);
      c.rect(x - 1, 49, x + 4, 50, ST);
    }
    slab(c, 6, 51, 63, 53, ST);
    slab(c, 3, 54, 66, B, ST);
  });
  sp('hotel', 48, 92, (c) => {
    const W = hex('#7a3f3a'),
      N = C.navy,
      B = 91;
    c.rect(14, 1, 31, 5, N);
    c.row(1, 14, 31, L(N));
    c.col(22, 0, 0, IRON);
    slab(c, 2, 5, 41, 8, N);
    c.rect(3, 9, 40, B, W);
    c.col(3, 9, B, L(W));
    grid(c, 6, 12, 4, 8, 6, 6, 9, 8, { p: 0.3, seed: 11, sill: CREAM });
    for (const y of [26, 42, 58]) c.row(y + 1, 3, 40, D(W));
    c.rect(41, 16, 45, 44, N); // the sign down its side, all bulbs
    c.col(41, 16, 44, L(N));
    for (let y = 18; y <= 42; y += 3) c.rect(43, y, 43, y, LIT);
    c.rect(41, 20, 41, 20, IRON);
    c.rect(3, 76, 40, B, hex('#5a2f2c'));
    slab(c, 12, 77, 31, 79, C.gold);
    for (let x = 12; x <= 31; x += 2) c.set(x, 80, C.gold);
    c.rect(16, 81, 27, B, CREAM);
    door(c, 17, 82, 10, 10, C.brass, { double: true, glass: true });
    for (const x of [9, 33]) {
      c.oval(x - 2, 80, x + 2, 86, hex('#3f6a40')); // bay trees in tubs
      c.rect(x - 1, 87, x + 1, B, hex('#8a4034'));
    }
    win(c, 5, 80, 4, 6, { frame: C.gold });
    win(c, 35, 80, 4, 6, { frame: C.gold, lit: true });
  });
  sp('cinema', 66, 56, (c) => {
    const P = PURPLE,
      B = 55;
    c.rect(24, 2, 41, 5, L(P));
    c.rect(15, 6, 50, 10, P);
    c.rect(3, 11, 62, B, P);
    c.col(3, 11, B, L(P));
    c.row(6, 15, 50, L(P));
    c.rect(31, 0, 34, 24, hex('#c2392c')); // the fin
    c.col(31, 0, 24, hex('#e0584a'));
    for (let y = 2; y <= 22; y += 3) c.rect(32, y, 33, y, LIT);
    for (let i = 0; i < 5; i++) {
      c.line(29, 24, 8 + i * 4, 13 + (i > 2 ? (i - 2) * 3 : 0), mix(P, 1.35)); // rays in the plaster
      c.line(36, 24, 57 - i * 4, 13 + (i > 2 ? (i - 2) * 3 : 0), mix(P, 1.35));
    }
    c.rect(1, 25, 64, 33, hex('#2a2030')); // the canopy with its running lights
    c.rect(4, 27, 61, 31, CREAM);
    for (let x = 6; x <= 59; x += 4) c.rect(x, 29, x + 1, 29, hex('#2a2030'));
    for (let x = 2; x <= 63; x += 2) {
      c.set(x, 25, LIT);
      c.set(x, 33, LIT);
    }
    for (const x of [6, 50]) {
      c.rect(x, 37, x + 9, 51, C.gold); // what is showing
      c.rect(x + 1, 38, x + 8, 50, x === 6 ? hex('#2e5658') : hex('#6b2332'));
      disc(c, x + 4, 42, 2, x === 6 ? LIT : CREAM);
      c.rect(x + 2, 46, x + 7, 50, x === 6 ? UNDER : hex('#28304e'));
    }
    c.rect(20, 36, 45, B, hex('#2a2030'));
    door(c, 21, 38, 11, 18, hex('#8f1d1d'), { double: true, glass: true });
    door(c, 34, 38, 11, 18, hex('#8f1d1d'), { double: true, glass: true });
    c.rect(3, 53, 19, B, D(P));
    c.rect(46, 53, 62, B, D(P));
  });
  sp('warehouse', 84, 44, (c) => {
    const W = hex('#6a7480'),
      B = 43;
    c.poly([[3, 14], [41, 4], [42, 4], [80, 14], [80, B], [3, B]], W);
    for (let x = 6; x <= 78; x += 3) c.col(x, 5 + Math.ceil((Math.abs(x - 41.5) * 10) / 38.5), B, D(W));
    c.line(1, 14, 41, 3, SLATE);
    c.line(82, 14, 42, 3, SLATE);
    c.line(1, 15, 41, 4, D(SLATE));
    c.line(82, 15, 42, 4, D(SLATE));
    disc(c, 41, 11, 3, UNDER);
    c.row(11, 39, 43, IRON);
    c.col(41, 9, 13, IRON);
    for (const x of [9, 48]) {
      for (let i = x - 1; i <= x + 27; i++) c.rect(i, 18, i, 19, (i >> 1) % 2 ? YEL : C.black); // warning stripes
      c.rect(x, 20, x + 26, B, STEEL);
      for (let y = 21; y <= B; y += 2) c.row(y, x, x + 26, D(STEEL));
    }
    c.rect(48, 30, 74, B, UNDER); // one shutter half up
    c.box(51, 35, 59, B, C.woodLight);
    c.box(60, 37, 66, B, C.wood);
    c.box(53, 30, 58, 34, C.wood);
    door(c, 38, 30, 6, 14, hex('#4f4d56'));
    c.rect(39, 26, 42, 27, LIT);
    c.box(2, 37, 8, B, C.woodLight);
    c.line(2, 37, 8, B, C.wood);
  });
  sp('car-garage', 66, 42, (c) => {
    const W = hex('#cfc39c'),
      B = 41;
    slab(c, 2, 3, 63, 4, CONC);
    c.rect(3, 5, 62, B, W);
    slab(c, 1, 6, 64, 12, ORANGE);
    c.rect(1, 11, 64, 11, WHITE);
    disc(c, 20, 9, 4, WHITE); // its sign: a spanner
    c.line(18, 11, 22, 7, IRON);
    c.rect(21, 6, 23, 8, IRON);
    c.set(22, 7, WHITE);
    c.set(23, 6, WHITE);
    c.rect(5, 15, 37, B, UNDER); // the open bay, a car up on the lift
    for (let y = 15; y <= 18; y++) c.row(y, 5, 37, y % 2 ? STEEL : D(STEEL));
    c.rect(10, 26, 11, B, hex('#c9a53a'));
    c.rect(31, 26, 32, B, hex('#c9a53a'));
    c.poly([[13, 25], [16, 21], [26, 21], [29, 25]], hex('#3f5f8f'));
    c.rect(8, 25, 34, 29, hex('#3f5f8f'));
    c.row(25, 8, 34, L(hex('#3f5f8f')));
    c.rect(17, 22, 20, 24, GL);
    c.rect(22, 22, 25, 24, GL);
    disc(c, 13, 30, 2, RUB);
    disc(c, 29, 30, 2, RUB);
    c.set(13, 30, STEEL);
    c.set(29, 30, STEEL);
    c.row(B, 5, 37, hex('#4f4d56'));
    door(c, 41, 20, 8, 22, hex('#4f4d56'), { glass: true });
    win(c, 51, 20, 9, 9, { cross: true, lit: true });
    for (let i = 0; i < 4; i++) {
      c.rect(52, B - 2 - i * 3, 59, B - i * 3, RUB); // old tyres
      c.row(B - 1 - i * 3, 54, 57, hex('#4a4a55'));
    }
    c.rect(3, 39, 4, B, D(W));
  });
  sp('train-station', 94, 58, (c) => {
    const BR = hex('#a0703f'),
      RF = hex('#2f5a58'),
      B = 57;
    c.poly([[1, 27], [6, 17], [87, 17], [92, 27]], RF);
    c.row(17, 6, 87, L(RF));
    for (let x = 5; x <= 89; x += 4) c.col(x, 19, 26, D(RF));
    bricks(c, 3, 27, 90, B, BR);
    for (let x = 3; x <= 90; x++) {
      c.set(x, 27, CREAM);
      if (x % 4 !== 0) c.set(x, 28, CREAM); // the valance under the eaves
    }
    const arched = (x, y, w, h, k = WG) => {
      c.rect(x, y + 2, x + w - 1, y + h - 1, CREAM);
      c.oval(x, y, x + w - 1, y + 5, CREAM);
      c.rect(x + 1, y + 3, x + w - 2, y + h - 2, k);
      c.oval(x + 1, y + 1, x + w - 2, y + 5, k);
      c.set(x + 2, y + 2, k === WG ? WGL : L(k));
    };
    for (const x of [7, 17, 27, 60, 70, 80]) arched(x, 34, 7, 15, x === 70 ? LIT : WG);
    c.rect(3, 53, 90, B, hex('#9a968a'));
    c.poly([[35, 8], [46, 1], [47, 1], [58, 8]], RF);
    c.line(35, 8, 46, 1, L(RF));
    c.col(46, 0, 0, C.gold);
    bricks(c, 37, 8, 56, B, hex('#b0804a'));
    c.col(37, 8, B, L(hex('#b0804a')));
    c.col(56, 8, B, D(BR));
    c.oval(41, 11, 52, 22, hex('#2f2e38'));
    c.oval(42, 12, 51, 21, hex('#e4dfd0'));
    hands(c, 46, 17);
    pts(c, [[46, 13], [50, 17], [46, 20], [43, 17]], CONC);
    c.rect(39, 26, 54, 27, CREAM);
    arched(41, 34, 12, 24, hex('#2f2e38'));
    c.rect(42, 44, 51, B, C.wood);
    c.col(46, 44, B, C.woodDark);
    c.col(47, 44, B, C.woodDark);
    c.rect(43, 46, 45, 51, WG);
    c.rect(48, 46, 50, 51, WG);
  });
  sp('skyscraper', 40, 96, (c) => {
    const G = hex('#3f5f8f'),
      B = 95;
    c.col(19, 0, 8, STEEL);
    c.col(20, 3, 8, IRON);
    c.set(19, 0, hex('#d2392c'));
    c.rect(17, 8, 22, 13, hex('#6a7480'));
    const tier = (x0, y0, x1, y1, seed) => {
      const r = rnd(seed);
      c.rect(x0, y0, x1, y1, G);
      for (let y = y0 + 2; y <= y1; y += 3) c.row(y, x0, x1, D(G));
      for (let x = x0 + 3; x < x1; x += 3) c.col(x, y0, y1, mix(G, 0.86));
      for (let y = y0 + 3; y < y1 - 2; y += 3) for (let x = x0 + 1; x < x1 - 1; x += 3) if (r() < 0.1) c.rect(x, y, x + 1, y + 1, LIT);
      c.rect(x0, y0, x0 + 1, y1, L(G));
      c.rect(x1 - 1, y0, x1, y1, DD(G));
      for (let i = 0; i < 9; i++) c.set(x0 + 3 + i, y0 + 12 - i, hex('#9fbcd2'));
      slab(c, x0 - 1, y0 - 1, x1 + 1, y0, hex('#9aa0aa'));
    };
    tier(13, 14, 26, 32, 3);
    tier(9, 32, 30, 62, 5);
    tier(5, 62, 34, B, 8);
    c.rect(5, 89, 34, B, hex('#4f4d56'));
    slab(c, 13, 87, 26, 88, hex('#9aa0aa'));
    c.rect(15, 89, 24, B, WG);
    c.col(19, 89, B, STEEL);
    c.col(20, 89, B, STEEL);
  });
  sp('office-block', 52, 80, (c) => {
    const G = hex('#3a7470'),
      CN = hex('#9a9890'),
      B = 79;
    c.rect(30, 1, 41, 5, hex('#6a6870'));
    c.row(3, 31, 40, hex('#4f4d56'));
    c.col(12, 0, 5, IRON);
    c.rect(3, 6, 48, B, CN);
    slab(c, 2, 5, 49, 7, CN);
    c.col(3, 8, B, L(CN));
    const r = rnd(9);
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 7; i++) {
        const x = 6 + i * 6,
          y = 10 + j * 5,
          d = i + j;
        c.rect(x, y, x + 4, y + 3, r() < 0.12 ? LIT : d === 6 || d === 7 ? mix(G, 1.3) : d === 12 ? mix(G, 1.15) : G);
        c.row(y + 3, x, x + 4, D(G));
      }
    c.rect(4, 70, 47, B, hex('#6a6870'));
    for (const x of [6, 16, 34, 44]) c.rect(x, 70, x + 1, B, CN);
    slab(c, 17, 69, 34, 70, hex('#4f4d56'));
    c.rect(19, 71, 32, B, WG);
    c.col(25, 71, B, STEEL);
    c.col(26, 71, B, STEEL);
    pts(c, [[20, 72], [21, 72], [20, 73], [28, 72]], WGL);
    c.rect(9, 72, 14, 77, WG);
    c.rect(37, 72, 42, 77, LIT);
  });
  sp('factory', 86, 60, (c) => {
    const W = hex('#6a6870'),
      CH = hex('#8a4034'),
      B = 59,
      SM = hex('#8d8a84');
    c.oval(60, 1, 70, 8, SM); // smoke
    c.oval(66, 0, 78, 6, mix(SM, 0.85));
    c.oval(62, 2, 67, 5, L(SM));
    c.oval(74, 6, 81, 12, mix(SM, 0.85));
    for (const [x, y] of [[62, 9], [74, 13]]) {
      c.rect(x, y, x + 5, 34, CH);
      c.col(x, y, 34, L(CH));
      c.rect(x - 1, y, x + 6, y + 1, UNDER);
      c.rect(x, y + 5, x + 5, y + 7, CREAM);
    }
    for (let i = 0; i < 4; i++) {
      const x = 3 + i * 14;
      c.poly([[x, 30], [x + 3, 17], [x + 13, 30]], SLATE);
      c.line(x, 30, x + 3, 17, GLL);
      c.line(x + 1, 30, x + 3, 20, GL);
      c.line(x + 3, 17, x + 13, 29, L(SLATE));
    }
    bricks(c, 3, 30, 82, B, W);
    bricks(c, 58, 26, 82, B, hex('#5a5860'));
    c.col(3, 30, B, L(W));
    slab(c, 57, 24, 83, 26, hex('#4f4d56'));
    const r = rnd(5);
    for (let x = 6; x <= 50; x += 8) win(c, x, 34, 6, 7, { cross: true, frame: hex('#4f4d56'), lit: r() < 0.45 });
    for (const x of [62, 72]) win(c, x, 30, 7, 9, { cross: true, frame: hex('#4f4d56'), lit: x === 62 });
    c.rect(22, 44, 41, B, hex('#4f4d56')); // the gate
    c.rect(23, 45, 40, B, hex('#3a3a45'));
    c.col(31, 45, B, hex('#4f4d56'));
    c.col(32, 45, B, hex('#2e2e38'));
    c.line(23, 45, 31, B, hex('#5a5a66'));
    c.line(40, 45, 32, B, hex('#5a5a66'));
    c.rect(48, 46, 50, B, hex('#84482a')); // a pipe down the wall
    c.rect(48, 46, 56, 47, hex('#84482a'));
    door(c, 66, 44, 7, 16, hex('#3a3a45'));
    c.rect(6, 52, 13, B, hex('#3f5f8f'));
    c.row(52, 6, 13, L(hex('#3f5f8f')));
    c.row(55, 6, 13, D(hex('#3f5f8f')));
  });
  sp('stadium', 96, 50, (c) => {
    const W = hex('#8f8c88'),
      SEAT = hex('#8a4a44'),
      SEAT2 = hex('#3f5f8f'),
      PITCH = hex('#4f8a4a');
    const mast = (x, y0, y1) => {
      c.col(x, y0, y1, STEEL);
      c.rect(x - 2, y0, x + 2, y0 + 2, IRON);
      pts(c, [[x - 1, y0 + 1], [x + 1, y0 + 1], [x - 1, y0], [x + 1, y0]], LIT);
    };
    mast(24, 0, 12);
    mast(71, 0, 12);
    c.oval(2, 18, 93, 49, W); // the bowl
    c.rect(2, 22, 93, 33, W);
    for (let x = 5; x <= 92; x += 5) for (let y = 24; y <= 49; y++) if (c.get(x, y)) c.set(x, y, D(W));
    for (let y = 30; y <= 49; y++) for (let x = 2; x <= 93; x++) if (c.get(x, y) && y > 30 + Math.sqrt(Math.max(0, 1 - ((x - 47.5) / 46) ** 2)) * 11) c.set(x, y, (x % 5 === 0) ? DD(W) : D(W));
    c.oval(2, 6, 93, 37, hex('#b0aca4'));
    c.oval(5, 8, 90, 35, SEAT);
    c.oval(12, 11, 83, 32, SEAT2);
    c.oval(18, 13, 77, 30, hex('#6a6870'));
    c.oval(21, 14, 74, 29, PITCH);
    c.oval(40, 18, 55, 25, hex('#c8d8b0'));
    c.oval(41, 19, 54, 24, PITCH);
    c.col(47, 14, 29, hex('#c8d8b0'));
    for (let x = 23; x <= 72; x += 8) for (let y = 14; y <= 29; y++) if (c.get(x, y) === PITCH && c.get(x + 3, y) === PITCH) for (let i = 0; i < 4; i++) if (c.get(x + i, y) === PITCH) c.set(x + i, y, hex('#5a9652'));
    c.rect(42, 40, 53, 49, UNDER); // the gate
    c.rect(43, 41, 52, 49, hex('#2e2e38'));
    c.rect(40, 38, 55, 39, hex('#c2392c'));
    mast(5, 4, 30);
    mast(90, 4, 30);
  });
  sp('petrol-station', 78, 46, (c) => {
    const B = 45,
      W = hex('#cfcab4');
    c.rect(22, 1, 30, 6, YEL); // the sign on the roof: a drop
    c.poly([[26, 2], [28, 4], [24, 4]], RED);
    c.rect(24, 4, 28, 5, RED);
    slab(c, 1, 7, 52, 12, RED);
    c.rect(1, 10, 52, 10, WHITE);
    for (let x = 6; x <= 48; x += 7) c.rect(x, 13, x + 1, 13, LIT);
    for (const x of [8, 43]) {
      c.rect(x, 13, x + 2, B, STEEL);
      c.col(x + 2, 13, B, D(STEEL));
    }
    c.rect(12, 43, 40, B, CONC);
    c.row(43, 12, 40, L(CONC));
    for (const x of [16, 29]) {
      c.rect(x, 26, x + 7, 42, RED); // a pump
      c.col(x, 26, 42, L(RED));
      c.rect(x, 26, x + 7, 28, WHITE);
      c.rect(x + 1, 30, x + 6, 33, UNDER);
      c.row(31, x + 2, x + 5, hex('#7fd27f'));
      c.rect(x + 1, 36, x + 6, 36, D(RED));
      c.col(x + 9, 30, 38, UNDER);
      c.set(x + 8, 30, UNDER);
      c.set(x + 8, 38, UNDER);
      c.rect(x + 8, 33, x + 8, 34, STEEL);
    }
    c.rect(55, 20, 75, B, W);
    c.col(55, 20, B, L(W));
    slab(c, 54, 17, 76, 19, hex('#6a6870'));
    c.rect(55, 22, 75, 23, RED);
    win(c, 57, 26, 10, 11, { cross: true, lit: true });
    door(c, 69, 27, 6, 19, hex('#4f4d56'), { glass: true });
    c.rect(55, 43, 68, B, D(W));
  });
  sp('control-tower', 36, 92, (c) => {
    const W = hex('#9a9890'),
      B = 91;
    c.col(17, 1, 8, STEEL);
    c.set(17, 0, hex('#d2392c'));
    c.rect(21, 5, 26, 6, STEEL); // the radar
    c.col(23, 7, 8, IRON);
    c.rect(11, 3, 12, 8, IRON);
    slab(c, 4, 9, 31, 11, SLATE);
    c.poly([[4, 12], [31, 12], [28, 21], [7, 21]], WG);
    for (const x of [10, 17, 18, 25]) c.line(x < 17 ? x - 2 : x > 18 ? x + 2 : x, 12, x, 21, STEEL);
    c.line(6, 17, 9, 13, WGL);
    c.line(13, 18, 15, 14, WGL);
    c.rect(20, 15, 23, 19, LIT);
    slab(c, 5, 22, 30, 23, STEEL);
    c.poly([[8, 24], [27, 24], [22, 33], [13, 33]], W);
    c.rect(13, 33, 22, B, W);
    c.col(13, 33, B, L(W));
    c.col(14, 33, B, L(W));
    c.rect(20, 33, 22, B, D(W));
    c.rect(13, 36, 22, 38, hex('#c2392c'));
    c.rect(13, 39, 22, 41, WHITE);
    for (let y = 46; y <= 70; y += 8) c.rect(17, y, 18, y + 2, WG);
    c.rect(4, 76, 31, B, hex('#8a8880'));
    slab(c, 3, 74, 32, 76, hex('#6a6870'));
    win(c, 6, 79, 6, 6, { frame: hex('#6a6870') });
    win(c, 24, 79, 6, 6, { frame: hex('#6a6870'), lit: true });
    door(c, 15, 80, 6, 12, hex('#4f4d56'));
  });
  sp('greenhouse', 62, 44, (c) => {
    const G2 = blend(GL, GLL, 0.55),
      F = hex('#e4dfd0'),
      B = 43;
    c.poly([[3, 17], [30, 3], [31, 3], [58, 17], [58, B], [3, B]], G2);
    const r = rnd(3);
    for (let x = 5; x <= 56; x += 4) {
      const hgt = 5 + Math.floor(r() * 9);
      c.oval(x - 3, 38 - hgt, x + 3, 39, [hex('#4f7a48'), hex('#3f6a40'), hex('#6f9a5a')][x % 3]); // what grows inside
      if (r() < 0.5) c.set(x, 37 - hgt + 2, [hex('#d2392c'), PINK, YEL][x % 3]);
      if (r() < 0.4) c.set(x - 1, 39 - hgt + 4, hex('#d2392c'));
    }
    for (let i = 0; i < 4; i++) c.line(7 + i * 14, 14 + ((i * 5) % 7), 11 + i * 14, 9 + ((i * 5) % 7), hex('#cfe0e0'));
    for (let x = 3; x <= 58; x += 5) c.col(x, 4 + Math.ceil((Math.abs(x - 30.5) * 13) / 27.5), B, F);
    c.col(58, 17, B, F);
    c.line(2, 17, 30, 2, F);
    c.line(59, 17, 31, 2, F);
    c.line(2, 18, 30, 3, F);
    c.line(59, 18, 31, 3, F);
    c.row(18, 3, 58, F);
    c.row(29, 3, 58, F);
    c.rect(30, 0, 31, 2, F);
    bricks(c, 3, 40, 58, B, BRICK, 5, 2);
    c.rect(25, 22, 36, B, F);
    c.rect(26, 23, 30, B, G2);
    c.rect(32, 23, 35, B, G2);
    c.row(32, 26, 35, F);
    c.set(31, 33, C.brass);
  });

  return S;
};
