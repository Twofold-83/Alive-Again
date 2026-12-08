/* The rural creatures of be-country.js: the lonely farmland. draw(g, r): r is 1 when roused. */
module.exports = (k, be) => {
  const { C, K, hex, mix, blend, dark, lite, rnd, P, vd, fig, face, arm, legs, spiderLegs, ribs, curve } = k;
  const HAY = hex('#b09a54'),
    SACK = hex('#a08a5c'),
    CROW = hex('#1e1e28'),
    CROW2 = hex('#3e3e52'),
    TWIG = hex('#8a6a44'),
    HIDE = hex('#8a6a50'),
    WOOL = hex('#c2bba6'),
    PIG = hex('#b8948a'),
    HORN = hex('#b8ab8a'),
    LEATHER = hex('#4e3424');
  /** A crow sitting, looking left: 6 x 4 from x, y. */
  const crow = (g, x, y) => {
    g.rect(x + 1, y + 1, x + 4, y + 3, CROW);
    g.rect(x + 1, y, x + 2, y + 1, CROW);
    g.set(x + 5, y + 3, CROW);
    g.set(x + 2, y + 2, CROW2);
    g.set(x + 3, y + 2, CROW2);
    g.set(x, y + 1, C.bone);
    g.set(x + 1, y, P.EYE);
  };
  /** A crow on the wing, about 7 x 4 around x, y. */
  const crowFly = (g, x, y, up) => {
    g.rect(x, y, x + 2, y + 1, CROW);
    g.set(x - 1, y, P.GREY);
    g.set(x + 3, y + 1, CROW);
    g.line(x + 1, y, x - 1, y + (up ? -3 : 3), CROW);
    g.line(x + 1, y, x + 4, y + (up ? -3 : 2), CROW2);
    g.set(x, y, P.EYE);
  };

  /* ================= the large ones: tall ================= */
  be('rural-scarecrow-crow-nest', 'scarecrow crows nesting in its chest large tall hollow ribs sack head pole straw field birds monster', (g, r) => {
    const COAT = hex('#4c4238'),
      TROU = hex('#5a5648'),
      HAT = hex('#332e2c'),
      HOLLOW = hex('#30241a'),
      NEST = hex('#6e5638');
    if (!r) {
      g.rect(14, 31, 15, 45, C.wood); // the pole
      g.col(15, 31, 45, dark(C.wood));
      g.rect(0, 14, 29, 15, C.wood); // and the bar its arms are tied to
      g.row(15, 0, 29, dark(C.wood));
      for (const x of [10, 16]) {
        g.rect(x, 31, x + 3, 40, TROU); // empty trousers
        g.col(x + 3, 31, 40, dark(TROU));
        g.pts(
          [
            [x, 41],
            [x + 2, 41],
            [x + 1, 42],
            [x + 3, 42],
          ],
          HAY,
        );
      }
    } else {
      for (const v of [g, g.flip(29)]) {
        v.tube(
          [
            [11, 30],
            [8, 37],
            [9, 43],
          ],
          2,
          1.8,
          TROU,
        ); // it has got down
        v.pts(
          [
            [7, 45],
            [8, 44],
            [9, 45],
            [10, 44],
            [11, 45],
          ],
          HAY,
        );
      }
    }
    g.poly(
      [
        [6, 13],
        [23, 13],
        [22, 31],
        [7, 31],
      ],
      COAT,
    );
    g.col(7, 14, 30, lite(COAT));
    g.hem(31, 7, 22, 3, 5);
    g.rect(17, 25, 20, 28, hex('#5e5a40')); // a patch
    if (!r) {
      g.rect(2, 12, 27, 17, COAT); // sleeves along the bar
      g.row(12, 2, 27, lite(COAT));
      g.row(17, 2, 27, dark(COAT));
      for (const v of [g, g.flip(29)]) {
        v.line(1, 15, 0, 21, HAY);
        v.line(2, 16, 2, 22, dark(HAY));
        v.line(3, 17, 4, 21, HAY);
      }
    } else {
      g.tube(
        [
          [7, 14],
          [1, 20],
          [2, 29],
        ],
        2,
        1.6,
        COAT,
      ); // its arms bend where straw has no joints
      g.claws(2, 31, 0, 1, TWIG, 4, 5);
      g.tube(
        [
          [22, 14],
          [27, 9],
          [28, 2],
        ],
        2,
        1.6,
        COAT,
      );
      g.claws(28, 0, 0, -1, TWIG, 4, 5);
    }
    g.oval(r ? 8 : 9, 15, r ? 20 : 20, 29, HOLLOW); // the chest is open
    g.rect(11, 25, 18, 27, NEST);
    g.pts(
      [
        [11, 24],
        [13, 25],
        [16, 24],
        [18, 25],
        [12, 27],
        [15, 26],
      ],
      HAY,
    );
    g.pts(
      [
        [12, 25],
        [14, 27],
        [17, 26],
      ],
      dark(NEST),
    );
    for (const [y, a, b] of [
      [18, 13, 16],
      [21, 12, 17],
    ]) {
      g.row(y, 10, a, TWIG); // ribs of sticks
      g.row(y, b, 19, dark(TWIG));
    }
    if (r) {
      g.pts(
        [
          [11, 20],
          [14, 19],
          [17, 20],
          [12, 23],
          [16, 23],
          [14, 22],
          [18, 17],
        ],
        P.YEL,
      ); // everything in there looks out
      crow(g, 4, 21);
      crowFly(g, -6, 9, 1);
      crowFly(g, 22, -6, 0);
      crowFly(g, 0, -3, 1);
    } else {
      crow(g, 11, 21);
      crow(g.flip(29), 11, 20);
      crow(g, 3, 8);
    }
    g.rect(12, 12, 17, 12, HAY);
    g.ball(10, 2, 19, 12, SACK);
    g.rect(8, 2, 21, 3, HAT);
    g.rect(11, -1, 18, 1, HAT);
    g.row(-1, 12, 17, lite(HAT));
    if (r) {
      g.eye(12, 6, 2, P.YEL);
      g.eye(16, 6, 2, P.YEL);
      g.maw(12, 9, 17, 11, { teeth: HAY, step: 2 });
    } else {
      g.rect(12, 6, 13, 7, vd(SACK));
      g.rect(16, 6, 17, 7, vd(SACK));
      g.row(10, 12, 17, vd(SACK)); // a mouth sewn on
      g.pts(
        [
          [13, 9],
          [15, 9],
          [17, 9],
          [13, 11],
          [15, 11],
        ],
        dark(SACK),
      );
    }
  });

  be('rural-corn-stalker', 'corn stalker large tall maize stalks thing cob head kernel teeth husk leaves long arms cornfield monster', (g, r) => {
    const ST = hex('#8c9050'),
      LF = hex('#5c7840'),
      HUSK = hex('#b6b67c'),
      KERN = hex('#c9a640'),
      SILK = hex('#7a4a2e');
    for (const v of [g, g.flip(22)]) {
      v.leg(
        [
          [9, 26],
          [8, 35],
          [9, 43],
        ],
        ST,
        2,
      ); // two stalks to walk on
      for (const y of [30, 37]) v.row(y, 8, 9, vd(ST));
      v.line(8, 41, 6, 44, HUSK); // prop roots
      v.line(9, 42, 9, 44, dark(HUSK));
      v.line(10, 41, 12, 44, dark(HUSK));
    }
    g.rect(9, 12, 13, 26, ST);
    g.col(9, 12, 26, lite(ST));
    g.col(11, 12, 26, dark(ST));
    g.col(13, 12, 26, vd(ST));
    for (const y of [15, 24]) g.row(y, 9, 13, HAY); // bound with twine
    g.limb(
      [
        [9, 21],
        [5, 19],
        [3, 25],
      ],
      1.2,
      0.5,
      LF,
    );
    g.limb(
      [
        [13, 19],
        [18, 18],
        [20, 24],
      ],
      1.2,
      0.5,
      dark(LF),
      vd(LF),
    );
    g.limb(
      [
        [9, 33],
        [5, 31],
        [4, 37],
      ],
      1.1,
      0.5,
      LF,
    );
    g.limb(
      [
        [13, 35],
        [17, 34],
        [19, 40],
      ],
      1.1,
      0.5,
      dark(LF),
      vd(LF),
    );
    if (r) {
      for (const v of [g, g.flip(22)]) {
        v.limb(
          [
            [9, 13],
            [1, 15],
            [-4, 24],
            [-5, 34],
          ],
          1.4,
          0.9,
          ST,
        ); // the leaves were arms
        v.row(20, -3, -2, vd(ST));
        v.line(-5, 35, -8, 42, LF);
        v.line(-5, 35, -5, 43, lite(LF));
        v.line(-4, 35, -2, 42, LF);
        v.limb(
          [
            [9, 9],
            [5, 7],
            [3, 0],
          ],
          1.5,
          0.5,
          HUSK,
        ); // the husk peels back
      }
      g.ball(8, -1, 14, 11, KERN);
      for (let y = 0; y <= 10; y += 2) for (let x = 8 + (y % 4 ? 1 : 0); x <= 14; x += 2) g.set(x, y, dark(KERN));
      g.rect(9, 2, 10, 3, K);
      g.rect(12, 2, 13, 3, K);
      g.pts(
        [
          [9, 3],
          [12, 3],
        ],
        P.EYE,
      );
      g.maw(8, 5, 14, 9, { round: 1, teeth: lite(KERN), step: 2, len: 1 });
      g.path(
        [
          [11, -1],
          [10, -4],
          [7, -5],
        ],
        SILK,
      );
      g.path(
        [
          [11, -1],
          [13, -4],
          [16, -4],
        ],
        SILK,
      );
    } else {
      g.limb(
        [
          [9, 13],
          [5, 15],
          [4, 22],
          [5, 30],
        ],
        1.4,
        0.5,
        LF,
      ); // arms folded away as leaves
      g.limb(
        [
          [13, 13],
          [17, 15],
          [18, 22],
          [17, 30],
        ],
        1.4,
        0.5,
        dark(LF),
        vd(LF),
      );
      g.ball(8, 0, 14, 11, HUSK);
      g.col(8, 3, 9, lite(HUSK));
      g.col(11, 2, 10, KERN); // a slit in the husk
      g.pts(
        [
          [11, 3],
          [11, 5],
          [11, 7],
          [11, 9],
        ],
        dark(KERN),
      );
      g.col(13, 2, 9, dark(HUSK));
      g.path(
        [
          [11, 0],
          [9, -2],
          [7, 1],
          [7, 4],
        ],
        SILK,
      );
      g.path(
        [
          [11, 0],
          [13, -2],
          [15, 1],
          [15, 5],
        ],
        SILK,
      );
      g.line(11, -1, 11, -4, HAY); // a tassel
      g.line(11, -2, 8, -4, HAY);
      g.line(11, -2, 14, -4, dark(HAY));
    }
  });

  be('rural-rooster-too-tall', 'rooster grown too tall large tall cockerel long legs neck comb spurs teeth beak bird farmyard monster', (g, r) => {
    const F = hex('#6e3e2c'),
      HK = hex('#b0803c'),
      TL = hex('#24302e'),
      LG = hex('#a8944a'),
      CM = hex('#a03c34'),
      BK = hex('#c9b060');
    for (const p of [
      [
        [17, 17],
        [22, 8],
        [26, 11],
        [27, 20],
      ],
      [
        [17, 18],
        [23, 13],
        [25, 20],
        [24, 26],
      ],
      [
        [16, 16],
        [20, 6],
        [25, 4],
      ],
    ])
      g.limb(p, 1.5, 0.6, TL, vd(TL)); // the tail
    g.leg(
      [
        [13, 26],
        [15, 35],
        [13, 44],
      ],
      dark(LG),
      2,
    );
    g.row(45, 10, 14, dark(LG));
    g.set(16, 45, dark(LG));
    if (r) {
      g.leg(
        [
          [9, 26],
          [4, 30],
          [2, 37],
        ],
        LG,
        2,
      ); // one foot comes up, open
      g.claws(1, 38, -1, 1, LG, 3, 3);
      g.line(4, 35, 6, 37, P.TOOTH);
    } else {
      g.leg(
        [
          [9, 26],
          [11, 35],
          [9, 44],
        ],
        LG,
        2,
      );
      g.row(45, 6, 10, LG);
      g.set(12, 45, LG);
      g.pts(
        [
          [10, 29],
          [11, 32],
          [11, 38],
          [10, 41],
        ],
        dark(LG),
      );
      g.line(11, 40, 13, 39, P.TOOTH); // the spur
    }
    g.ball(7, 23, 12, 30, F);
    g.ball(11, 23, 16, 30, dark(F), F, vd(F));
    g.ball(5, 14, 19, 27, F);
    if (r) {
      for (const v of [g, g.flip(24)]) {
        v.poly(
          [
            [8, 16],
            [-4, 5],
            [-7, 11],
            [-4, 15],
            [-6, 19],
            [-1, 21],
            [6, 23],
          ],
          dark(F),
        ); // wings up
        v.line(6, 17, -4, 7, F);
        v.line(5, 19, -4, 13, lite(F));
        v.line(5, 21, -4, 18, F);
        v.pts(
          [
            [-5, 5],
            [-8, 11],
            [-7, 19],
          ],
          TL,
        );
      }
      g.limb(
        [
          [8, 17],
          [10, 5],
          [8, -6],
          [3, -10],
          [-1, -6],
        ],
        2.2,
        1.6,
        HK,
        dark(HK),
      ); // and the neck goes on
      for (const [x, y] of [
        [10, 12],
        [11, 6],
        [10, 0],
        [8, -5],
      ])
        g.line(x, y, x + 2, y + 2, dark(HK));
      g.ball(-5, -8, 2, -1, hex('#8a4a38'));
      g.poly(
        [
          [-4, -5],
          [-9, -6],
          [-4, -3],
        ],
        BK,
      );
      g.poly(
        [
          [-4, -1],
          [-8, 1],
          [-3, 0],
        ],
        dark(BK),
      );
      g.rect(-5, -3, -3, -2, P.MAW);
      g.pts(
        [
          [-7, -4],
          [-5, -4],
          [-6, -1],
          [-4, -1],
        ],
        P.TOOTH,
      );
      g.rect(-2, -6, -1, -5, P.YEL);
      g.set(-2, -5, K);
      g.rect(-3, -10, 2, -9, CM);
      g.pts(
        [
          [-3, -11],
          [-1, -12],
          [1, -11],
          [-1, -11],
        ],
        CM,
      );
      g.rect(-2, 0, -1, 3, CM);
    } else {
      g.ball(9, 17, 18, 25, dark(F), F, vd(F)); // the wing, shut
      g.line(11, 20, 16, 21, F);
      g.line(11, 22, 15, 23, F);
      g.limb(
        [
          [8, 17],
          [7, 10],
          [7, 5],
        ],
        2.2,
        1.6,
        HK,
        dark(HK),
      );
      for (const [x, y] of [
        [6, 13],
        [8, 10],
        [6, 8],
      ])
        g.line(x, y, x + 1, y + 2, dark(HK));
      g.ball(4, 0, 10, 6, hex('#8a4a38'));
      g.poly(
        [
          [4, 2],
          [1, 4],
          [4, 5],
        ],
        BK,
      );
      g.rect(5, 2, 6, 3, P.EYE);
      g.set(5, 3, K);
      g.row(-1, 5, 10, CM);
      g.pts(
        [
          [5, -2],
          [7, -2],
          [7, -3],
          [9, -2],
        ],
        CM,
      );
      g.rect(4, 6, 5, 8, CM);
    }
  });

  be('rural-wind-pump-stalker', 'wind pump stalker large tall windmill lattice tower walking iron legs fan eye water pump machine monster', (g, r) => {
    const S = C.steel,
      I = C.iron,
      VANE = hex('#7c4638');
    const leg = (pts, col) => {
      g.path(pts, col);
      g.path(
        pts.map(([x, y]) => [x + 1, y]),
        dark(col),
      );
      for (let i = 1; i < pts.length; i++) {
        const n = Math.round(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / 4);
        for (let j = 1; j < n; j++) g.set(pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * j) / n, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * j) / n, vd(col));
      }
    };
    const foot = (x, y) =>
      g.pts(
        [
          [x - 2, y],
          [x - 1, y],
          [x + 2, y],
          [x + 3, y],
          [x - 3, y + 1],
          [x + 4, y + 1],
          [x, y + 1],
        ],
        I,
      );
    if (r) {
      leg(
        [
          [15, 22],
          [24, 29],
          [26, 44],
        ],
        I,
      );
      foot(26, 44);
      leg(
        [
          [13, 24],
          [17, 34],
          [16, 44],
        ],
        I,
      );
      foot(16, 44);
      leg(
        [
          [10, 24],
          [6, 34],
          [5, 44],
        ],
        S,
      );
      foot(5, 44);
      leg(
        [
          [9, 22],
          [0, 25],
          [-5, 35],
        ],
        S,
      ); // one foot in the air
      g.claws(-5, 36, 0, 1, I, 3, 3);
      g.rect(9, 17, 15, 24, I);
      g.line(9, 17, 15, 24, S);
      g.line(15, 17, 9, 24, S);
      g.path(
        [
          [12, 24],
          [10, 32],
          [8, 39],
        ],
        dark(S),
      ); // the pump rod swings
      g.claws(8, 40, -1, 1, S, 2, 2);
    } else {
      for (const v of [g, g.flip(24)]) {
        v.line(10, 17, 2, 44, S);
        v.line(11, 17, 3, 44, dark(S));
      }
      for (const [y, a] of [
        [24, 9],
        [32, 6],
        [40, 4],
      ])
        g.row(y, a, 24 - a, I);
      g.line(9, 24, 18, 32, dark(I));
      g.line(15, 24, 6, 32, I);
      g.line(6, 32, 20, 40, dark(I));
      g.line(18, 32, 4, 40, I);
      foot(2, 44);
      foot(21, 44);
      g.col(12, 18, 37, dark(S));
      g.set(11, 38, dark(S));
    }
    g.rect(8, 15, 16, 16, C.woodDark);
    if (r) {
      g.line(18, 8, 25, 3, I);
      g.poly(
        [
          [24, 0],
          [29, -5],
          [31, 4],
          [27, 7],
        ],
        VANE,
      );
      g.line(25, 1, 29, -3, lite(VANE));
      for (let a = 0; a < 12; a++) {
        const t = (a * Math.PI) / 6 + 0.26,
          c = Math.cos(t),
          s = Math.sin(t);
        g.line(12 + c * 4.5, 8 + s * 4.5, 12 + c * 9.5, 8 + s * 9.5, a % 2 ? S : lite(S)); // the blades stand out like lashes
        g.line(12.6 + c * 5, 8.6 + s * 5, 12.6 + c * 9.5, 8.6 + s * 9.5, dark(S));
      }
      g.oval(8, 4, 16, 12, I);
      g.oval(9, 5, 15, 11, P.EYE);
      g.oval(10, 6, 14, 10, P.YEL);
      g.col(12, 6, 10, K);
    } else {
      g.rect(19, 7, 23, 8, I);
      g.poly(
        [
          [23, 4],
          [28, 2],
          [28, 14],
          [23, 12],
        ],
        VANE,
      );
      g.line(24, 5, 27, 4, lite(VANE));
      g.ball(4, 0, 20, 16, S);
      for (let a = 0; a < 12; a++) {
        const t = (a * Math.PI) / 6 + 0.26;
        g.line(12 + Math.cos(t) * 3, 8 + Math.sin(t) * 3, 12 + Math.cos(t) * 8.4, 8 + Math.sin(t) * 8.4, a % 3 ? dark(S) : I);
      }
      g.oval(10, 6, 14, 10, I);
      g.row(8, 10, 14, vd(I)); // a lid, shut
      g.set(10, 7, lite(I));
    }
  });

  be('rural-sack-farmer-forks', 'farmer with a sack for a head pitchforks for hands large tall hood bag stitched mouth dungarees giant man monster', (g, r) => {
    const DUN = hex('#4a5266'),
      SH = hex('#9a8f78'),
      BOOT = hex('#3a2c22');
    const fork = (v, x, y, dx, dy, len = 7) => {
      const nx = -dy,
        ny = dx;
      for (const s of [-2, 0, 2]) v.line(x + nx * s, y + ny * s, x + nx * s + dx * len, y + ny * s + dy * len, s ? C.steel : lite(C.steel));
      v.line(x - nx * 2, y - ny * 2, x + nx * 2, y + ny * 2, C.iron);
    };
    for (const x of [4, 11]) {
      g.rect(x, 27, x + 4, 43, DUN);
      g.col(x + 4, 27, 43, dark(DUN));
      g.rect(x + 1, 33, x + 3, 35, x === 4 ? lite(DUN) : DUN); // patched knees
    }
    g.col(4, 27, 43, lite(DUN));
    g.rect(3, 43, 8, 45, BOOT);
    g.rect(11, 43, 16, 45, BOOT);
    g.row(45, 3, 16, vd(BOOT));
    g.clearRect(9, 45, 10, 45);
    g.rect(3, 12, 16, 15, SH); // shoulders too wide for the shirt
    g.rect(4, 15, 15, 27, DUN);
    g.rect(4, 15, 5, 20, SH);
    g.rect(14, 15, 15, 20, dark(SH));
    g.col(6, 12, 15, DUN);
    g.col(13, 12, 15, DUN);
    g.col(4, 21, 27, lite(DUN));
    g.rect(8, 17, 11, 20, dark(DUN));
    g.pts([[6, 15], [13, 15]], C.brass);
    g.col(15, 21, 27, dark(DUN));
    if (r) {
      g.tube([[3, 14], [-2, 18], [-5, 24]], 1.7, 1.5, SH);
      g.rect(-7, 25, -5, 27, C.iron);
      fork(g, -7, 28, -0.5, 0.85, 8); // one for you
      g.tube([[16, 14], [20, 7], [21, 1]], 1.7, 1.5, dark(SH));
      g.rect(20, -2, 22, 0, C.iron);
      fork(g, 21, -3, 0, -1, 8);
    } else
      for (const v of [g, g.flip(19)]) {
        v.tube([[3, 14], [2, 22], [2, 28]], 1.7, 1.5, v === g ? SH : dark(SH));
        v.rect(1, 29, 3, 31, C.iron); // no hands: sockets
        fork(v, 2, 32, 0, 1, 7);
      }
    g.poly([[5, 4], [3, -1], [8, 1]], SACK); // the corners of the sack
    g.poly([[14, 4], [16, -1], [11, 1]], dark(SACK));
    g.ball(5, 1, 14, 12, SACK);
    g.rect(6, 12, 13, 12, HAY);
    g.col(12, 13, 15, HAY);
    g.pts([[7, 3], [10, 2], [12, 10], [6, 9]], dark(SACK));
    if (r) {
      g.rect(7, 5, 8, 6, K);
      g.rect(11, 5, 12, 7, K);
      g.set(7, 6, P.YEL); // one eye, low in its hole
      g.maw(7, 8, 12, 11, { teeth: false });
      g.pts([[8, 8], [8, 9], [10, 10], [10, 11], [12, 8], [7, 11]], HAY); // the thread gives
      g.set(11, 9, P.EYE);
    } else {
      g.rect(7, 5, 8, 6, K);
      g.rect(11, 5, 12, 7, K);
      g.row(9, 7, 12, vd(SACK));
      g.pts([[8, 8], [10, 8], [12, 8], [7, 10], [9, 10], [11, 10]], dark(SACK));
    }
  });

  be('rural-wicker-figure', 'wicker figure large tall woven basket man withies something inside pale hands eyes cage harvest monster', (g, r) => {
    const W = hex('#9a7a4a'),
      GAP = P.MAW;
    const weave = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const p = g.get(x, y);
          if (p !== W) continue;
          const t = (((x + 2 * (y & 1)) % 4) + 4) % 4;
          if (((x % 4) + 4) % 4 === 1 && ((y % 4) + 4) % 4 === 2) g.set(x, y, GAP);
          else if (t === 3) g.set(x, y, dark(W));
          else if (t === 0) g.set(x, y, lite(W));
        }
    };
    g.rect(5, 29, 9, 45, W);
    g.rect(12, 29, 16, 45, W);
    g.rect(4, 44, 9, 45, W);
    g.rect(12, 44, 17, 45, W);
    g.oval(3, 10, 18, 31, W);
    g.rect(9, 9, 12, 11, W);
    g.oval(6, -1, 15, 9, W);
    if (r) {
      for (const v of [g, g.flip(21)]) {
        v.tube([[3, 13], [-3, 9], [-5, 2]], 1.7, 1.4, W, W);
        v.oval(-7, -2, -3, 2, W);
      }
    } else
      for (const v of [g, g.flip(21)]) {
        v.tube([[3, 13], [0, 20], [0, 28]], 1.7, 1.4, W, W);
        v.oval(-2, 28, 2, 32, W);
      }
    weave(-9, -3, 30, 46);
    g.lit(3, 10, 18, 31, 1.25);
    for (const y of [10, 20, 31]) for (let x = 3; x <= 18; x++) if (g.get(x, y) && g.get(x, y) !== GAP) g.set(x, y, vd(W)); // hoops
    for (const y of [36, 43]) (g.row(y, 5, 9, vd(W)), g.row(y, 12, 16, vd(W)));
    g.rect(8, 2, 9, 3, GAP);
    g.rect(12, 2, 13, 3, GAP);
    g.row(6, 8, 13, GAP);
    if (r) {
      g.rect(7, 13, 13, 22, GAP); // the hatch in its chest is open
      g.rect(2, 13, 6, 22, lite(W));
      for (const y of [15, 18, 21]) g.row(y, 2, 6, dark(W));
      g.col(2, 13, 22, vd(W));
      g.oval(8, 14, 12, 19, P.PALE); // and what was put inside is still inside
      g.pts([[9, 16], [11, 16]], K);
      g.row(18, 9, 11, K);
      g.limb([[9, 21], [3, 26], [-4, 24], [-8, 29]], 1.2, 1, P.PALE, dark(P.PALE));
      g.claws(-9, 30, -1, 1, P.PALE, 3, 3);
      g.limb([[12, 21], [19, 27], [23, 35]], 1.2, 1, dark(P.PALE), vd(P.PALE));
      g.claws(23, 37, 0, 1, P.PALE, 3, 3);
      g.pts([[8, 2], [12, 2]], P.YEL);
      g.rect(5, 38, 6, 39, P.PALE); // fingers through the weave of a leg
      g.claws(4, 39, -1, 0, P.PALE, 3, 2);
    } else {
      g.rect(8, 14, 12, 21, GAP);
      for (const x of [8, 10, 12]) g.col(x, 14, 21, dark(W)); // a grille
      g.row(13, 7, 13, vd(W));
      g.row(22, 7, 13, vd(W));
      g.pts([[9, 17], [11, 17]], P.PALE);
    }
  });

  /* ================= the large ones: long ================= */
  be('rural-hay-bale-maw', 'round hay bale with a mouth and legs large long straw roll teeth twine tongue rolling field monster', (g, r) => {
    const up = r ? -7 : 0,
      B = g.at(0, up),
      FACE = hex('#c4ae68'),
      TW = hex('#b06a34');
    const ring = (rx, ry, col) => {
      for (let a = 0; a < 40; a++) B.set(7.5 + Math.cos((a * Math.PI) / 20) * rx, 14.5 + Math.sin((a * Math.PI) / 20) * ry, col);
    };
    if (r)
      [10, 20, 30, 40].forEach((x) => {
        g.rect(x + 4, 19, x + 5, 29, vd(HAY)); // it gets up on what it has
        g.leg([[x, 19], [x - 3, 24], [x - 2, 29]], dark(HAY), 2, -1);
        g.pts([[x - 1, 21], [x - 3, 25], [x - 2, 27]], HAY);
      });
    else for (const x of [9, 19, 29, 38]) g.rect(x, 28, x + 2, 28, vd(HAY));
    B.rect(8, 2, 38, 27, HAY);
    B.oval(32, 2, 45, 27, HAY);
    B.tint(8, 2, 45, 4, lite);
    B.tint(8, 23, 45, 27, dark);
    B.speckle(8, 5, 45, 22, lite(HAY), 7, 3);
    B.speckle(8, 5, 45, 27, dark(HAY), 6, 5);
    for (const x of [18, 26, 34]) B.col(x, 2, 27, vd(HAY)); // the net
    for (const x of [22, 30, 39]) B.col(x, 3, 26, dark(HAY));
    B.oval(0, 2, 15, 27, FACE);
    ring(6.5, 11, dark(FACE));
    ring(4, 7, dark(FACE));
    B.lit(0, 2, 8, 27, 1.15);
    if (r) {
      B.maw(1, 8, 14, 24, { round: 1, len: 3, step: 2, teeth: C.bone });
      B.teeth(13, 4, 11, dark(C.bone), 2, 2, 1); // and a second row behind
      B.rect(4, 4, 5, 5, P.YEL);
      B.rect(10, 4, 11, 5, P.YEL);
      B.pts([[5, 5], [11, 5]], K);
      g.path([[6, 15], [4, 20], [1, 24], [-2, 28]], TW); // baler twine for a tongue
      g.path([[7, 15], [5, 21], [2, 25], [0, 29]], dark(TW));
    } else {
      ring(1.5, 3, dark(FACE));
      B.row(18, 2, 13, vd(HAY)); // a seam across the end of it
      B.pts([[3, 17], [6, 19], [9, 17], [12, 19]], vd(HAY));
      B.rect(4, 10, 5, 10, K);
      B.rect(10, 10, 11, 10, K);
    }
  });

  be('rural-sow-human-face', 'sow with a human face large long pig hog swine teats face of a man huge mouth teeth sty monster', (g, r) => {
    const SK = PIG,
      FC = hex('#d6c8ac');
    g.path([[42, 9], [45, 7], [46, 9], [45, 11], [44, 10]], dark(SK)); // the tail
    legs(g, [11, 16, 33, 38], 18, 27, 3, SK, P.MUD);
    g.ball(7, 3, 43, 22, SK);
    g.speckle(9, 18, 42, 22, blend(SK, P.MUD, 0.6), 3, 7);
    for (let x = 13; x <= 39; x += 3) g.line(x, 3 + Math.abs(x - 25) / 9, x + (r ? 0 : 1), (r ? 1 : 2) + Math.abs(x - 25) / 9, vd(SK)); // bristles
    for (const x of [19, 23, 27, 31]) {
      g.rect(x, 22, x + 1, 23, dark(SK));
      g.set(x, 24, P.RAW);
    }
    if (r) {
      g.oval(23, 6, 31, 16, lite(SK)); // a second face presses out from inside
      g.pts([[25, 9], [26, 9], [28, 9], [29, 9]], vd(SK));
      g.oval(26, 12, 28, 14, vd(SK));
    } else g.path([[24, 8], [27, 6], [30, 8]], lite(SK));
    g.poly([[2, 6], [0, 1], [6, 3]], dark(SK));
    g.poly([[9, 4], [13, 0], [13, 6]], dark(SK));
    g.ball(0, 3, 13, 19, SK);
    face(g, 2, 7, FC);
    if (r) {
      g.rect(2, 15, 9, 23, FC); // the jaw goes on down
      g.row(24, 3, 8, dark(FC));
      g.col(9, 15, 23, dark(FC));
      g.maw(3, 14, 8, 22, { step: 1, len: 1 });
      g.eye(3, 9, 2, P.EYE);
      g.eye(7, 9, 2, P.EYE);
      g.row(8, 3, 8, vd(FC));
    } else {
      g.pts([[4, 10], [7, 10]], K); // it watches you over the wall of the sty
      g.row(9, 3, 4, dark(FC));
      g.row(9, 7, 8, dark(FC));
      g.row(13, 5, 7, vd(FC));
    }
  });


  be('rural-plough-horse-bones', 'plough horse of bones in harness large long skeleton dragging the plough collar chains draught horse dead monster', (g, r) => {
    const B = C.bone,
      BD = dark(C.bone),
      HO = C.ironDark,
      HAIR = hex('#3a342c');
    const hoof = (x, y) => g.rect(x - 1, y, x + 2, y + 1, HO);
    g.line(30, 24, 44, 19, C.wood); // the plough it still drags
    g.line(30, 25, 44, 20, dark(C.wood));
    g.line(39, 22, 45, 9, C.wood);
    g.line(40, 22, 46, 9, dark(C.wood));
    g.rect(44, 8, 47, 9, C.woodLight);
    g.poly([[32, 25], [38, 24], [36, 31], [31, 31]], C.iron);
    g.line(32, 25, 31, 30, C.steel);
    g.line(35, 21, 34, 28, C.steel);
    g.pts([[29, 31], [30, 30], [37, 31], [38, 30], [39, 31], [41, 31]], P.MUD);
    for (let i = 0; i <= 17; i++) g.set(13 + i, 14 + (i * 10) / 17, i % 2 ? C.steel : C.iron); // the trace chain
    g.leg([[26, 13], [29, 20], [27, 26], [28, 30]], BD, 2);
    hoof(28, 30);
    g.leg([[14, 18], [15, 25], [14, 30]], BD, 2);
    hoof(14, 30);
    g.leg([[23, 13], [25, 20], [23, 26], [24, 30]], B, 2);
    g.rect(24, 19, 26, 20, B);
    hoof(24, 30);
    if (r) {
      g.leg([[11, 18], [6, 21], [8, 26]], B, 2); // one hoof comes up
      hoof(8, 26);
    } else {
      g.leg([[11, 18], [10, 25], [11, 30]], B, 2);
      g.rect(9, 24, 11, 25, B);
      hoof(11, 30);
    }
    g.line(29, 8, 31, 19, HAIR); // what is left of the tail
    g.line(30, 9, 33, 17, HAIR);
    g.ball(22, 6, 29, 14, B);
    g.rect(25, 9, 26, 11, P.MAW);
    g.rect(9, 6, 24, 7, B);
    g.row(7, 9, 24, BD);
    for (let x = 10; x <= 24; x += 2) g.set(x, 5, B);
    g.oval(9, 7, 21, 20, P.MAW);
    for (const x of [10, 12, 14, 16, 18, 20]) g.col(x, 8, Math.round(19 - Math.abs(x - 14) * 0.7), x > 16 ? BD : B);
    g.line(10, 19, 17, 20, BD);
    if (r) g.pts([[13, 13], [17, 13]], P.BILE); // and something rides inside it
    g.oval(5, 3, 13, 18, LEATHER); // the collar
    g.oval(7, 6, 11, 15, P.MAW);
    g.col(9, 7, 14, BD);
    g.lit(5, 3, 8, 18, 1.4);
    g.rect(7, 1, 8, 3, C.brass);
    g.rect(11, 1, 12, 3, dark(C.brass));
    if (r) {
      g.tube([[8, 8], [5, 2], [4, -4]], 1.7, 1.4, B, BD);
      for (const [x, y] of [[6, 5], [5, 1], [4, -2]]) g.row(y, x - 1, x + 1, BD);
      for (const [x, y] of [[7, 3], [6, -1]]) g.line(x, y, x + 5, y - 2, HAIR); // a rag of mane
      g.poly([[-5, -8], [4, -9], [6, -6], [5, -3], [1, -4], [-5, -5]], B); // the skull comes up
      g.poly([[-4, -2], [3, -3], [4, 0], [-2, 2]], BD); // and its jaw falls open
      g.rect(-3, -4, 3, -3, P.MAW);
      g.teeth(-5, -4, 2, B, 2, 2, 1);
      g.teeth(-3, -3, 1, B, 2, 1, -1);
      g.rect(2, -7, 3, -6, K);
      g.set(2, -6, P.BILE);
      g.set(-4, -7, K);
      g.rect(4, -8, 5, -5, LEATHER); // blinkers still on
      g.line(-1, -8, 0, -5, LEATHER);
    } else {
      g.tube([[8, 9], [4, 13], [2, 17]], 1.7, 1.4, B, BD);
      for (const [x, y] of [[6, 11], [4, 14]]) g.row(y, x - 1, x + 1, BD);
      g.poly([[-1, 16], [4, 16], [6, 20], [4, 28], [0, 28], [-2, 22]], B); // the skull hangs
      g.line(5, 21, 3, 27, BD);
      g.rect(1, 18, 2, 19, K);
      g.set(0, 26, K);
      g.pts([[0, 29], [2, 29], [4, 29]], B);
      g.rect(3, 16, 5, 19, LEATHER);
      g.line(-1, 22, 4, 21, LEATHER);
    }
  });

  be('rural-threshing-beast', 'threshing machine beast large long thresher reel of teeth drum iron wheels belt wooden box farm machine monster', (g, r) => {
    const RD = hex('#7a4a3a'),
      up = r ? -5 : 0,
      B = g.at(0, up);
    const wheel = (v, cx, cy, R, hub = C.steel) => {
      v.oval(cx - R, cy - R, cx + R, cy + R, C.ironDark);
      for (let a = 0; a < 8; a++) v.line(cx, cy, cx + Math.cos((a * Math.PI) / 4) * (R - 1), cy + Math.sin((a * Math.PI) / 4) * (R - 1), C.iron);
      for (let a = 0; a < 40; a++) v.set(cx + Math.cos((a * Math.PI) / 20) * R, cy + Math.sin((a * Math.PI) / 20) * R, a > 20 && a < 36 ? C.steel : C.iron);
      v.rect(cx, cy, cx + 1, cy + 1, hub);
    };
    if (r) {
      for (const [a, b, c] of [[[16, 24], [11, 19], [15, 13]], [[38, 23], [43, 18], [39, 13]]].map((p) => [p])) {
        g.path(a, C.iron); // it stands up off its axles
        g.path(a.map(([x, y]) => [x + 1, y]), C.steel);
        g.path(a.map(([x, y]) => [x + 2, y]), C.ironDark);
      }
    }
    B.rect(10, 3, 45, 19, RD);
    B.row(3, 10, 45, lite(RD));
    B.row(19, 10, 45, vd(RD));
    for (let x = 14; x <= 44; x += 4) B.col(x, 4, 18, dark(RD));
    B.rect(36, -1, 39, 2, dark(RD)); // the dust spout
    B.row(-1, 35, 40, RD);
    B.rect(27, 7, 33, 14, dark(RD));
    B.rect(28, 8, 32, 13, RD);
    B.line(21, 6, 41, 6, LEATHER); // the drive belt
    B.line(21, 12, 41, 10, vd(LEATHER));
    wheel(B, 21, 9, 3, C.brass);
    wheel(B, 41, 8, 2, C.brass);
    B.speckle(10, 4, 45, 18, blend(RD, C.rust, 0.5), 9, 4);
    wheel(g, 16, 24, 5);
    wheel(g, 38, 23, 6);
    if (r) {
      B.rect(3, 6, 10, 17, P.MAW);
      B.poly([[10, 3], [2, 0], [-2, 4], [10, 8]], RD); // the feeder was a jaw
      B.line(9, 3, 2, 1, lite(RD));
      B.poly([[10, 15], [-1, 18], [1, 22], [10, 19]], dark(RD));
      B.oval(3, 7, 11, 15, C.iron); // and the drum turns in its throat
      for (let a = 0; a < 10; a++) {
        const t = (a * Math.PI) / 5;
        B.set(7 + Math.cos(t) * 4.6, 11 + Math.sin(t) * 4.6, lite(C.steel));
        B.set(7 + Math.cos(t + 0.3) * 2.4, 11 + Math.sin(t + 0.3) * 2.4, C.steel);
      }
      B.rect(7, 11, 7, 11, K);
      for (const [x, y] of [[-1, 5], [1, 6], [3, 6], [5, 7]]) B.col(x, y, y + 1, lite(C.steel));
      for (const [x, y] of [[0, 17], [2, 17], [4, 16], [6, 16]]) B.col(x, y - 1, y, lite(C.steel));
      g.path([[5, 12], [3, 20], [5, 26], [3, 29]], LEATHER); // a tongue of belting
      g.path([[6, 12], [4, 20], [6, 26], [4, 29]], dark(LEATHER));
      B.rect(11, 5, 12, 6, P.YEL);
      B.rect(15, 5, 16, 6, P.YEL);
      for (const [x, y] of [[36, -4], [39, -6], [38, -9], [41, -3]]) B.set(x, y, HAY); // chaff
    } else {
      B.poly([[10, 3], [4, 6], [1, 11], [1, 17], [10, 19]], RD);
      B.line(9, 4, 4, 7, lite(RD));
      B.line(1, 14, 9, 13, vd(RD)); // the feeder, shut
      B.pts([[2, 15], [4, 15], [6, 14], [8, 14]], C.steel);
      B.rect(11, 6, 12, 7, C.ironDark);
      B.rect(15, 6, 16, 7, C.ironDark);
      B.pts([[11, 6], [15, 6]], C.steel);
    }
  });

  be('rural-grain-weevil', 'grain weevil huge large long beetle snout bug granary insect wing cases legs grain store pest monster', (g, r) => {
    const SH = hex('#4a3426'),
      SH2 = hex('#6a4c34'),
      LG = hex('#2e221c'),
      WING = hex('#a89a70'),
      AB = hex('#8a6a5c');
    const groove = (v, fn, x0, x1) => {
      for (let x = x0; x <= x1; x++) v.set(x, fn(x), x % 3 ? vd(SH) : SH2);
    };
    for (const x of [22, 34]) g.leg([[x, 16], [x + 3, 20], [x + 2, 23]], vd(LG), 2, 1);
    g.leg([[20, 17], [17, 20], [18, 23]], LG, 2, -1);
    g.leg([[31, 17], [35, 19], [37, 23]], LG, 2, 1);
    g.pts([[3, 23], [6, 23], [12, 23], [26, 23], [29, 23], [42, 23]], HAY); // spilt grain
    if (r) {
      g.ball(17, 8, 41, 19, AB, lite(AB), dark(AB)); // under the wing cases it is soft
      for (const x of [22, 27, 32, 37]) g.col(x, 9, 18, dark(AB));
      g.pts([[24, 13], [29, 13], [34, 13], [39, 14]], P.YEL); // and it has eyes there
      g.poly([[18, 6], [44, -3], [47, 5], [40, 9], [24, 9]], WING);
      g.line(19, 6, 45, 0, dark(WING));
      g.line(20, 7, 45, 5, dark(WING));
      g.line(22, 8, 40, 8, dark(WING));
      g.poly([[18, 5], [27, -9], [40, -13], [42, -10], [32, -1], [21, 6]], vd(SH));
      g.poly([[16, 7], [22, -4], [35, -10], [39, -7], [29, 2], [20, 8]], SH);
      g.line(18, 5, 34, -9, SH2);
      groove(g, (x) => 5 - (x - 19) * 0.78, 21, 35);
      g.leg([[11, 12], [5, 13], [2, 18]], LG, 2); // forelegs up
      g.leg([[13, 13], [9, 17], [7, 22]], vd(LG), 2);
      g.claws(2, 19, -1, 1, LG, 2, 2);
      g.ball(7, 2, 17, 15, SH2, lite(SH2), SH);
      g.ball(2, 2, 9, 9, SH);
      g.rect(5, 4, 6, 5, P.YEL);
      g.limb([[3, 5], [-2, 2], [-5, -4]], 1.3, 1, SH, vd(SH));
      g.pts([[-6, -6], [-7, -5], [-4, -6], [-4, -7]], P.TOOTH);
      g.path([[-2, 1], [-6, 2], [-8, 0]], LG);
      g.path([[-1, 2], [-3, 6], [-6, 7]], LG);
    } else {
      g.leg([[13, 16], [16, 20], [15, 23]], vd(LG), 2, 1);
      g.leg([[11, 16], [7, 19], [8, 23]], LG, 2, -1);
      g.ball(15, 2, 42, 18, SH, SH2, vd(SH));
      groove(g, (x) => 5 + ((x - 28) / 13) ** 2 * 3, 19, 39);
      groove(g, (x) => 9 + ((x - 28) / 13) ** 2 * 2, 17, 41);
      groove(g, (x) => 13 + ((x - 28) / 13) ** 2 * 1, 17, 41);
      g.ball(7, 5, 17, 18, SH2, lite(SH2), SH);
      g.ball(3, 9, 9, 16, SH);
      g.rect(5, 11, 6, 12, hex('#c08a30'));
      g.limb([[4, 13], [1, 16], [0, 21]], 1.3, 1, SH, vd(SH)); // the snout
      g.path([[1, 17], [-2, 15], [-3, 18]], LG);
    }
  });

  be('rural-slurry-thing', 'thing in the slurry pit large long horns bubbles manure pool bull skull rising arms muck drowned monster', (g, r) => {
    const SL = hex('#45402a'),
      SL2 = hex('#625c38');
    const bubble = (x, y) => g.pts([[x, y], [x + 1, y - 1], [x + 2, y], [x + 1, y + 1]], P.SLIME);
    g.oval(0, 15, 45, 23, SL);
    g.line(6, 17, 16, 16, SL2);
    g.line(30, 16, 40, 17, SL2);
    g.line(10, 21, 22, 22, vd(SL));
    g.pts([[2, 19], [9, 22], [37, 22], [43, 19], [25, 23]], HAY);
    bubble(5, 20);
    bubble(36, 20);
    if (r) {
      for (const v of [g, g.flip(45)]) {
        v.limb([[13, 10], [5, 7], [1, 12], [2, 18]], 2.3, 1.9, SL, vd(SL)); // arms, out over the edge of the pit
        v.claws(2, 20, 0, 1, SL2, 3, 3);
        v.col(6, 9, 13, SL2);
        v.col(9, 11, 17, SL);
        v.limb([[18, -3], [10, -4], [6, -11]], 1.9, 0.6, HORN, dark(HORN));
      }
      g.ball(10, 6, 35, 21, SL, SL2, vd(SL));
      g.ball(16, -6, 29, 6, C.bone, lite(C.bone), dark(C.bone));
      g.poly([[18, 3], [27, 3], [25, 11], [20, 11]], C.bone);
      g.col(27, 4, 8, dark(C.bone));
      g.ball(16, -8, 29, -1, SL, SL2, SL);
      for (const [x, n] of [[17, 5], [20, 2], [23, 4], [26, 1], [28, 6]]) g.col(x, -2, -2 + n, SL); // it runs off the bone
      g.rect(18, 0, 20, 2, K);
      g.rect(25, 0, 27, 2, K);
      g.pts([[19, 1], [26, 1]], P.YEL);
      g.pts([[21, 8], [24, 8]], K);
      g.teeth(11, 20, 25, P.TOOTH, 2, 1);
      for (const [x, n] of [[13, 4], [19, 3], [26, 5], [32, 3]]) g.col(x, 12, 12 + n, SL2);
      bubble(21, 19);
    } else {
      for (const v of [g, g.flip(45)]) v.limb([[16, 17], [14, 12], [16, 8]], 1.4, 0.6, HORN, dark(HORN)); // two horns
      g.ball(18, 12, 27, 18, SL2, lite(SL2), SL); // and the top of a head
      g.pts([[20, 16], [25, 16]], P.BILE);
      g.line(14, 19, 31, 19, vd(SL));
      bubble(30, 13);
      g.set(12, 12, P.SLIME);
    }
  });


  /* ================= dog- to person-sized ================= */
  be('rural-two-headed-calf', 'two headed calf born wrong cow twin heads extra leg freak farm animal monster', (g, r) => {
    const H = HIDE,
      CR = hex('#cfc4a8'),
      HF = hex('#3a3028');
    const head = (x, y, wake, limp) => {
      g.poly([[x + 6, y + 1], [x + 10, y - 1], [x + 8, y + 3]], dark(H)); // an ear
      g.ball(x, y, x + 7, y + 6, H);
      g.rect(x - 2, y + 3, x + 1, y + 6, CR);
      g.rect(x - 2, y + 3, x - 1, y + 4, P.RAW);
      g.col(x + 2, y, y + 2, CR);
      if (wake) {
        g.rect(x + 3, y + 2, x + 4, y + 3, P.EYE); // the eyes have gone white
        g.rect(x - 2, y + 6, x + 1, y + 9, P.MAW);
        g.row(y + 10, x - 2, x + 1, CR);
        g.col(x - 1, y + 8, y + (limp ? 13 : 11), P.RAW);
      } else if (limp) {
        g.row(y + 3, x + 3, x + 4, vd(H));
        g.col(x - 1, y + 6, y + 8, P.RAW); // its tongue hangs
      } else g.set(x + 3, y + 2, K);
    };
    g.line(26, 9, 28, 15, H);
    g.rect(28, 15, 28, 17, HF);
    legs(g, [10, 13, 21, 24], 14, 21, 2, H, HF);
    for (const x of [10, 21]) g.row(17, x - 1, x + 1, H); // knees
    g.ball(8, 6, 26, 16, H);
    g.ball(12, 7, 19, 13, CR, CR, CR);
    g.ball(21, 10, 25, 15, CR, CR, CR);
    if (r) {
      g.leg([[9, 14], [5, 15], [3, 19]], dark(H), 2); // the fifth leg
      g.rect(3, 19, 4, 20, HF);
      g.tube([[10, 9], [8, 4], [7, 0]], 2, 1.8, H);
      head(2, -5, 1);
      g.tube([[9, 11], [4, 10], [0, 8]], 2, 1.8, dark(H), vd(H));
      head(-7, 4, 1, 1);
    } else {
      g.rect(7, 14, 8, 18, dark(H));
      g.rect(7, 18, 8, 19, HF);
      g.tube([[10, 9], [7, 5], [6, 2]], 2, 1.8, H);
      head(1, -3, 0);
      g.tube([[9, 12], [5, 13], [3, 14]], 2, 1.8, dark(H), vd(H));
      head(-3, 11, 0, 1); // the second one only hangs there
    }
  });

  be('rural-sheep-faces', 'sheep whose wool is full of faces fleece human faces pressing out ewe flock souls ghost monster', (g, r) => {
    const BK = hex('#2e2a2c'),
      FC = blend(WOOL, P.RAW, 0.3);
    const fc = (x, y, open) => {
      g.oval(x, y, x + 4, y + 5, open ? lite(FC) : FC);
      if (open) {
        g.pts([[x + 1, y + 1], [x + 3, y + 1]], K);
        g.rect(x + 1, y + 3, x + 3, y + 4, K);
        g.set(x + 2, y + 3, P.GUM);
      } else {
        g.pts([[x + 1, y + 2], [x + 3, y + 2]], dark(FC));
        g.set(x + 2, y + 4, dark(FC));
      }
    };
    legs(g, [8, 11, 20, 23], 15, 22, 2, BK, K);
    g.ball(5, 4, 27, 17, WOOL);
    for (const [x, y] of [[7, 5], [12, 3], [18, 3], [24, 5], [27, 10], [25, 15], [8, 15], [15, 17], [20, 17]]) g.ball(x - 3, y - 2, x + 2, y + 2, WOOL, lite(WOOL), dark(WOOL));
    g.pts([[10, 9], [18, 12], [24, 9], [13, 14], [21, 14]], dark(WOOL));
    g.rect(6, 7, 9, 8, BK); // an ear
    g.ball(0, 6, 7, 13, BK, hex('#45404a'));
    g.ball(3, 4, 8, 7, WOOL);
    g.pts([[0, 11], [1, 12]], hex('#55505a'));
    if (r) {
      g.set(3, 8, P.EYE);
      g.set(4, 8, P.EYE);
      for (const [x, y] of [[9, 3], [15, 6], [21, 3], [10, 10], [20, 10]]) fc(x, y, 1); // they all wake at once
    } else {
      g.set(3, 8, P.YEL);
      g.set(4, 8, K);
      for (const [x, y] of [[9, 4], [15, 7], [21, 4]]) fc(x, y, 0);
    }
  });

  be('rural-milkmaid-pails', 'milkmaid with a yoke and two pails of milk that looks back eyes in the buckets dairy maid woman faceless monster', (g, r) => {
    const DR = hex('#565c6e'),
      AP = hex('#bdb6a2'),
      SKN = hex('#b9aa94'),
      MILK = hex('#dedaca'),
      ZN = hex('#868c92');
    g.rect(-9, 12, 24, 13, C.woodLight); // the yoke
    g.row(13, -9, 24, dark(C.woodLight));
    g.rect(-9, 13, -8, 14, C.woodLight);
    g.rect(23, 13, 24, 14, dark(C.woodLight));
    fig(g, { skin: SKN, top: DR, robe: DR, apron: AP, hair: AP, hairStyle: 'bun', eyes: false, arms: [[[2, 13], [-2, 15], [-7, 16]], [[2, 13], [-2, 15], [-7, 16]]] });
    for (const v of [g, g.flip(15)]) {
      for (let y = 14; y <= 21; y++) v.set(-9, y, y % 2 ? C.steel : C.iron); // a chain
      v.poly([[-13, 22], [-5, 22], [-6, 29], [-12, 29]], ZN);
      v.col(-13 + (v === g ? 0 : 7), 22, 23, lite(ZN));
      v.row(22, -13, -5, lite(ZN));
      v.row(26, -12, -6, dark(ZN));
      v.row(29, -12, -6, vd(ZN));
      v.path([[-13, 22], [-11, 20], [-7, 20], [-5, 22]], C.iron);
    }
    if (r) {
      g.rect(7, 9, 8, 11, K); // her mouth opens and it is milk too
      g.col(7, 11, 22, MILK);
      g.col(8, 12, 17, dark(MILK));
      g.limb([[-9, 22], [-12, 14], [-10, 6], [-6, 3]], 1.6, 1.3, MILK, dark(MILK)); // what was in the pail
      g.ball(-9, -1, -3, 5, MILK);
      g.rect(-8, 1, -7, 2, K);
      g.set(-8, 2, P.YEL);
      g.row(4, -8, -5, K);
      g.limb([[24, 22], [26, 15], [24, 9]], 1.5, 1.2, MILK, dark(MILK));
      g.claws(24, 7, 0, -1, MILK, 4, 3);
      for (const [x, n] of [[-13, 3], [-6, 2], [20, 4], [27, 2]]) g.col(x, 23, 23 + n, MILK);
    } else {
      for (const [x, e] of [[-11, -9], [22, 23]]) {
        g.oval(x, 20, x + 4, 22, MILK); // the milk rises a little, to see
        g.set(e, 21, K);
      }
    }
  });

  be('rural-barn-owl-face', 'barn owl with a human face white owl screech fence post wings heart face woman bird night monster', (g, r) => {
    const BF = hex('#b8985a'),
      WH = hex('#d8d2c0'),
      FC = hex('#cdbb9e');
    g.rect(5, 22, 10, 34, C.wood); // a fence post
    g.col(5, 22, 34, lite(C.wood));
    g.col(10, 22, 34, dark(C.wood));
    g.row(22, 5, 10, C.woodLight);
    g.pts([[7, 26], [8, 30], [7, 31]], dark(C.wood));
    g.rect(1, 27, 4, 27, C.steel);
    g.rect(11, 27, 14, 27, dark(C.steel));
    g.rect(9, 19, 12, 25, dark(BF)); // tail
    if (r) {
      for (const v of [g, g.flip(15)]) {
        v.poly([[4, 8], [-12, 0], [-14, 6], [-11, 8], [-12, 12], [-7, 12], [-7, 15], [-2, 15], [2, 17]], WH); // the wings open
        v.poly([[4, 8], [-12, 0], [-13, 3], [-3, 8], [3, 11]], BF);
        v.pts([[-14, 7], [-12, 13], [-7, 16], [-9, 10], [-4, 13]], dark(BF));
        v.line(-10, 5, -10, 10, dark(WH));
        v.line(-6, 7, -5, 13, dark(WH));
      }
    }
    g.ball(3, 7, 12, 21, WH);
    g.pts([[6, 12], [9, 14], [5, 16], [8, 18], [10, 10]], dark(BF));
    if (!r) {
      g.ball(1, 8, 5, 20, BF, lite(BF), dark(BF)); // wings folded
      g.ball(10, 8, 14, 20, dark(BF), BF, vd(BF));
    }
    for (const x of [5, 7, 9]) {
      g.set(x, 21, hex('#a8944a'));
      g.set(x, 22, K);
    }
    const hy = r ? 1 : 0;
    g.ball(1, -2 + hy, 14, 9 + hy, WH); // the heart of its face
    g.row(-2 + hy, 4, 11, BF);
    g.pts([[2, -1 + hy], [3, -1 + hy], [12, -1 + hy], [13, -1 + hy], [1, 1 + hy], [14, 1 + hy]], BF);
    g.clearRect(7, -2 + hy, 8, -2 + hy);
    g.rect(7, -1 + hy, 8, -1 + hy, BF);
    face(g, 4, 0 + hy, FC); // and a face in it that is not an owl's
    if (r) {
      g.rect(5, 3, 6, 4, P.EYE);
      g.rect(9, 3, 10, 4, P.EYE);
      g.pts([[6, 4], [9, 4]], K);
      g.maw(5, 6, 10, 9, { step: 1, len: 1, bot: false });
    } else {
      g.pts([[6, 3], [9, 3]], K);
      g.row(2, 5, 6, dark(FC));
      g.row(2, 9, 10, dark(FC));
      g.col(7, 4, 5, dark(FC));
      g.row(7, 6, 9, vd(FC));
    }
  });


  /* ================= vermin and small things ================= */
  be('rural-boot-of-mice', 'field mice in a boot swarm small vermin old leather boot full of mice tails red eyes pour out rodents nest monster', (g, r) => {
    const MS = hex('#8c7c68'),
      BT = LEATHER;
    const mouse = (x, y, hot) => {
      g.rect(x + 1, y, x + 4, y + 1, MS);
      g.set(x, y + 1, MS);
      g.set(x + 2, y - 1, dark(MS));
      g.row(y + 1, x + 2, x + 4, dark(MS));
      g.set(x + 1, y, hot ? P.RED : K);
      g.line(x + 5, y + 1, x + 7, y, P.RAW);
    };
    g.rect(4, 2, 10, 13, BT);
    g.rect(1, 12, 10, 16, BT);
    g.rect(0, 13, 0, 16, BT);
    g.col(4, 2, 11, lite(BT));
    g.row(12, 1, 3, lite(BT));
    g.col(10, 3, 16, dark(BT));
    g.row(17, 0, 11, vd(BT));
    g.rect(9, 16, 11, 17, vd(BT));
    g.row(2, 5, 9, K);
    g.pts([[5, 5], [5, 7], [5, 9], [5, 11]], HAY);
    g.rect(1, 14, 2, 15, K); // a hole in the toe
    g.rect(7, 9, 8, 10, K); // and one in the side
    if (!r) {
      g.rect(6, 0, 8, 1, MS);
      g.pts([[6, -1], [8, -1]], dark(MS));
      g.pts([[6, 1], [8, 1]], K);
      g.set(7, 2, P.RAW);
      g.set(1, 15, P.RAW);
      g.path([[8, 10], [10, 12], [13, 12], [14, 10]], P.RAW);
    } else {
      g.pts([[5, 2], [7, 2], [9, 2], [1, 14], [7, 9]], P.RED);
      mouse(4, 0, 1);
      mouse(-1, 4, 1);
      mouse(-4, 9, 1);
      mouse(-10, 15, 1);
      mouse(-5, 16, 1);
      mouse(-1, 10, 1);
      mouse(-13, 12, 1);
      mouse(11, 16, 1);
      g.path([[8, 10], [11, 11], [13, 9], [15, 10]], P.RAW);
    }
  });

  be('rural-corn-dolly', 'corn dolly small quick vermin plaited straw figure harvest doll loop head wheat ears red ribbon runs eye in the loop monster', (g, r) => {
    const S = HAY,
      SD = dark(HAY),
      RB = hex('#8a4038'),
      EAR = hex('#c8b060');
    const ear = (x, y, dx, dy) => {
      for (let i = 0; i < 4; i++) g.set(x + dx * i, y + dy * i, i % 2 ? EAR : SD);
      g.set(x + dx * 4, y + dy * 4, EAR);
    };
    const up = r ? -3 : 0;
    if (!r) {
      g.poly([[3, 12], [6, 12], [9, 16], [0, 16]], S);
      for (const x of [2, 4, 6, 8]) g.line(4 + (x > 4 ? 1 : 0), 12, x, 16, SD);
      g.rect(0, 8, 9, 9, S);
      g.row(9, 0, 9, SD);
      ear(0, 10, 0, 1);
      ear(9, 10, 0, 1);
    } else {
      g.leg([[3, 9], [0, 12], [-1, 16]], S, 2, -1);
      g.leg([[6, 9], [9, 12], [10, 16]], S, 2, 1);
      g.pts([[1, 11], [8, 11], [2, 13], [9, 14]], EAR);
      g.leg([[3, 5], [-1, 3], [-3, -1]], S, 2);
      g.leg([[6, 5], [10, 3], [12, -1]], S, 2);
      for (const d of [-1, 0, 1]) {
        ear(-3 + d * 2, -2, d, -1);
        ear(12 + d * 2, -2, d, -1);
      }
    }
    g.rect(3, 6 + up, 6, 12 + up, S);
    for (let y = 7; y <= 12; y++) g.set(3 + (y % 2 ? 1 : 2), y + up, SD);
    g.col(3, 7 + up, 12 + up, lite(S));
    g.row(7 + up, 3, 6, RB);
    g.set(7, 8 + up, RB);
    g.oval(1, 0 + up, 8, 6 + up, S);
    g.oval(3, 2 + up, 6, 4 + up, r ? K : null);
    if (!r) for (let y = 2; y <= 4; y++) for (let x = 3; x <= 6; x++) if (!((y === 2 || y === 4) && (x === 3 || x === 6))) g.clear(x, y);
    g.pts([[2, 1 + up], [4, up], [7, 2 + up], [6, 5 + up], [2, 4 + up]], SD);
    if (r) g.rect(4, 3 + up, 5, 3 + up, P.RED);
  });

  be('rural-ticks-fist-size', 'ticks the size of fists small vermin three bloated ticks grey swollen blood sacks tiny legs sheep tick parasite insects monster', (g, r) => {
    const TK = hex('#84888c'),
      FULL = hex('#7a4c50'),
      LG = hex('#4a2c20');
    const tick = (x, yf, s, col, wake) => {
      const h = Math.round(s * 0.8);
      for (let i = 0; i < 4; i++) {
        const lx = x + 1 + i * 2 - (wake ? 2 : 0);
        g.line(x + 3, yf - 2, lx - 1, yf - (wake && i < 2 ? 4 : 1), LG);
        g.set(lx - 1 - (wake && i < 2 ? 1 : 0), yf - (wake && i < 2 ? 5 : 0), LG);
      }
      g.ball(x + 1, yf - h, x + s, yf - 1, col);
      g.pts([[x + 3, yf - h + 1], [x + 4, yf - h + 1]], lite(col));
      g.rect(x + 1, yf - 3, x + 2, yf - 2, hex('#b8a888')); // the little shield
      g.rect(x - 1, yf - 3, x, yf - 2, LG);
      if (wake) {
        g.pts([[x - 2, yf - 4], [x - 2, yf - 1]], P.TOOTH);
        g.set(x - 1, yf - 3, P.RED);
      }
      for (let i = x + 4; i < x + s; i += 3) g.set(i, yf - 1 - ((i - x) % 2), dark(col));
    };
    if (!r) {
      tick(19, 12, 5, TK);
      tick(0, 12, 6, TK);
      tick(9, 12, 8, TK);
    } else {
      tick(21, 12, 6, FULL, 1);
      tick(-5, 12, 7, TK, 1);
      tick(6, 12, 11, FULL, 1);
    }
  });

  be('rural-potato-eyes', 'potatoes with real eyes small vermin heap of seed potatoes sprouting eyes that look pale shoots for legs tubers earth monster', (g, r) => {
    const PT = hex('#a88a5c'),
      SP = hex('#c9b6c0');
    const up = r ? -4 : 0;
    if (r) {
      for (const [x, k, f] of [[3, 0, 0], [6, 3, 5], [10, 7, 9], [13, 14, 16]]) {
        g.leg([[x, 8 + up], [k, 9], [f - 1, 13]], SP, 2);
        g.set(f - 2, 13, dark(SP));
      }
      g.leg([[5, 2 + up], [3, -3 + up], [0, -5 + up]], SP, 1);
      g.leg([[10, 1 + up], [12, -3 + up], [15, -4 + up]], SP, 1);
    } else {
      g.ball(11, 7, 18, 13, dark(PT), PT, vd(PT));
      g.ball(-3, 8, 3, 13, PT);
      g.rect(14, 9, 15, 9, vd(PT));
      g.eye(-1, 10, 2);
      g.path([[13, 7], [14, 5], [16, 4]], SP);
      g.path([[0, 8], [-1, 6]], SP);
    }
    g.ball(1, 3 + up, 13, 13 + up, PT);
    g.pts([[4, 11 + up], [9, 12 + up], [12, 8 + up], [3, 6 + up], [10, 4 + up]], dark(PT));
    g.pts([[5, 4 + up], [6, 4 + up]], lite(PT));
    if (!r) {
      g.eye(4, 7, 2);
      g.row(8, 8, 10, vd(PT));
      g.row(10, 6, 7, vd(PT));
      g.path([[7, 3], [7, 1], [9, 0]], SP);
    } else {
      g.eye(3, 6 + up, 3);
      g.eye(8, 5 + up, 3);
      g.eye(6, 10 + up, 2);
      g.eye(11, 9 + up, 2);
      g.eye(2, 10 + up, 1);
      g.row(12 + up, 8, 10, K);
    }
  });

  be('rural-egg-of-hands', 'egg that hatches hands small vermin hen egg in a straw nest cracked shell little pale hands walks on fingers eye inside monster', (g, r) => {
    const EG = hex('#d8cdb2'),
      HD = P.PALE;
    const up = r ? -5 : 0;
    if (!r) {
      g.oval(0, 11, 13, 16, HAY);
      g.pts([[1, 12], [4, 15], [8, 14], [11, 12], [6, 16]], dark(HAY));
      g.pts([[-1, 12], [14, 13], [2, 10], [12, 10]], HAY);
    } else {
      for (const [x, k, f] of [[4, 1, 0], [6, 5, 5], [9, 11, 11], [10, 14, 15]]) {
        g.leg([[x, 12 + up], [k, 11], [f, 15]], HD, 2);
        g.pts([[f - 1, 16], [f + 1, 16], [f + 2, 16]], HD);
      }
      g.pts([[-4, 16], [-3, 15], [17, 16], [18, 16]], HAY);
    }
    g.ball(3, 2 + up, 10, 13 + up, EG);
    g.pts([[5, 9 + up], [8, 11 + up], [4, 6 + up]], dark(EG));
    g.path([[3, 6 + up], [5, 7 + up], [6, 5 + up], [8, 7 + up], [10, 6 + up]], K);
    if (!r) g.rect(6, 4, 7, 5, HD); // two finger tips
    else {
      g.clearRect(3, -3, 10, 0);
      g.path([[3, 1], [5, 2], [6, 0], [8, 2], [10, 1]], K);
      g.rect(4, 1, 9, 1, K);
      g.pts([[5, 1], [8, 1]], P.YEL);
      g.leg([[9, 0], [13, -3], [13, -7]], HD, 2);
      g.ball(10, -12, 17, -6, EG); // it carries the top of its shell
      g.clearRect(10, -7, 17, -6);
      g.pts([[10, -7], [12, -7], [15, -7], [17, -7]], EG);
      g.rect(13, -7, 14, -7, HD);
    }
  });


  be('rural-mole-king', 'mole king fat blind mole on its molehill crown of rusty nails huge digging hands pink star nose velvet fur burrowing monster', (g, r) => {
    const FR = hex('#3a3440'),
      FL = hex('#565062'),
      PK = P.RAW,
      RU = hex('#8a5a3a');
    // the hill
    g.oval(-4, 14, 20, 26, P.MUD);
    g.clearRect(-5, 21, 21, 27);
    g.row(20, -3, 19, vd(P.MUD));
    g.pts([[0, 16], [5, 15], [14, 16], [17, 18], [-2, 18]], lite(P.MUD));
    const up = r ? -5 : 0;
    g.ball(2, 3 + up, 14, 18, FR, FL);
    g.pts([[6, 8 + up], [10, 10 + up], [8, 14], [5, 12 + up]], FL);
    // the snout
    g.poly([[4, 6 + up], [-1, 9 + up], [4, 11 + up]], FR);
    if (!r) {
      g.rect(-2, 8, -1, 9, PK);
      g.pts([[-3, 7], [-3, 10], [-2, 7], [-2, 10]], PK);
      for (const v of [g, g.flip(16)]) {
        v.rect(-1, 14, 3, 16, PK);
        v.pts([[-2, 17], [0, 17], [2, 17], [4, 17]], P.TOOTH);
      }
    } else {
      // the nose opens like a flower
      g.rect(-2, 3, 0, 5, P.MAW);
      for (const [x, y] of [[-4, 1], [-2, 0], [0, 1], [-5, 4], [-4, 7], [-2, 8], [0, 7], [2, 4]]) g.line(-1, 4, x, y, PK);
      g.rect(-2, 3, 0, 5, P.MAW);
      g.set(-1, 4, P.TOOTH);
      for (const v of [g, g.flip(16)]) {
        v.limb([[3, 6], [-3, 5], [-6, -1]], 1.6, 1.4, FR);
        v.rect(-8, -4, -4, -1, PK);
        v.pts([[-9, -6], [-9, -5], [-7, -7], [-7, -6], [-7, -5], [-5, -7], [-5, -6], [-5, -5], [-3, -6], [-3, -5]], P.TOOTH);
      }
    }
    // the crown
    for (const x of [5, 7, 9, 11]) {
      g.col(x, (x % 4 === 1 ? 0 : -1) + up, 3 + up, RU);
      g.set(x, (x % 4 === 1 ? 0 : -1) + up, lite(RU));
    }
    g.row(3 + up, 4, 12, dark(RU));
    g.row(4 + up, 5, 11, RU);
  });

  be('rural-weathercock-iron', 'iron weathercock come down off the roof weather vane rooster flat black iron bird walks on its arrow rust compass letters sharp monster', (g, r) => {
    const IRN = hex('#2e2c34'),
      IL = hex('#4c4a58'),
      RU = hex('#8a5234');
    // the arrow it stands on
    g.rect(7, 13, 8, 22, IL);
    g.col(8, 13, 22, IRN);
    g.rect(-2, 16, 17, 16, IL);
    g.poly([[-2, 16], [1, 14], [1, 18]], IRN);
    g.poly([[17, 14], [19, 14], [17, 16], [19, 18], [17, 18]], IRN);
    g.pts([[6, 22], [9, 22], [5, 22], [10, 22]], IRN);
    g.pts([[4, 16], [12, 16], [8, 19]], RU);
    const b = g.at(0, r ? -2 : 0);
    // the bird: a flat plate
    b.poly([[3, 6], [12, 6], [14, 9], [10, 13], [5, 13], [2, 10]], IRN);
    b.poly([[2, 0], [6, 0], [6, 7], [2, 7]], IRN);
    b.poly([[11, 7], [17, 1], [18, 4], [16, 5], [18, 7], [15, 9], [13, 10]], IRN); // tail
    b.pts([[2, -1], [4, -2], [6, -1]], RU); // comb
    b.rect(3, -1, 5, -1, RU);
    b.rect(2, 5, 3, 6, RU); // wattle
    b.line(4, 8, 9, 11, IL);
    b.line(13, 8, 16, 3, IL);
    b.pts([[6, 12], [9, 8], [11, 10]], RU);
    if (!r) {
      b.poly([[2, 2], [-1, 3], [2, 4]], IL);
      b.set(4, 2, IL);
      b.rect(6, 8, 10, 10, IL); // wing, shut
      b.row(10, 6, 10, IRN);
    } else {
      b.poly([[2, 1], [-2, 0], [2, 2]], IL);
      b.poly([[2, 4], [-1, 6], [2, 5]], IL);
      b.rect(0, 3, 2, 3, P.MAW);
      b.set(4, 2, P.RED);
      b.poly([[6, 8], [1, -4], [5, -2], [6, -7], [9, -3], [11, -8], [12, 7]], IL); // the wing is a sheet of blades
      b.line(6, 8, 6, -6, IRN);
      b.line(8, 8, 11, -7, IRN);
      b.pts([[3, -2], [9, -1], [11, 2]], RU);
    }
  });

  be('rural-black-lamb-side-mouth', 'black lamb with a mouth along its side newborn lamb wrong mouth in the flank teeth tongue wool farm animal monster', (g, r) => {
    const BK = hex('#2c2a30'),
      BL = hex('#48444e');
    legs(g, [5, 8, 15, 18], 11, 18, 2, BK, K);
    g.ball(3, 4, 20, 13, BK, BL);
    for (const [x, y] of [[5, 5], [10, 3], [16, 4], [20, 8], [18, 12]]) g.ball(x - 2, y - 1, x + 2, y + 2, BK, BL, K);
    g.line(20, 7, 23, 10, BK);
    g.ball(-2, 2, 5, 8, BK, BL);
    g.rect(4, 1, 6, 2, BK);
    g.rect(-2, 6, -1, 7, P.RAW);
    if (!r) {
      g.set(1, 4, P.EYE);
      g.row(9, 7, 17, K); // a seam in the wool
      g.pts([[6, 8], [18, 8]], K);
      g.pts([[9, 9], [13, 9]], P.TOOTH);
    } else {
      g.rect(0, 4, 1, 5, P.EYE);
      g.set(0, 5, K);
      g.maw(6, 6, 18, 13, { round: true, step: 2, len: 2, tongue: P.GUM });
      g.limb([[11, 11], [8, 15], [9, 19]], 1.4, 1, P.RAW);
      g.rect(-2, 8, 0, 9, P.MAW);
    }
  });

  be('rural-turnip-lantern-man', 'turnip lantern man carved turnip head candle inside ragged coat harvest ghost guiser tall thin figure glowing face root monster', (g, r) => {
    const TN = hex('#c8b890'),
      TV = hex('#8a6a8a'),
      CO = hex('#4e4638'),
      GLW = C.flameLight;
    fig(g, { head: false, top: CO, legs: hex('#2e2a28'), sleeve: CO, hand: hex('#7a6a4a'), tl: 12, ll: 11, claws: r ? hex('#7a6a4a') : null, arms: r ? ['claw', 'wide'] : ['down', 'down'] });
    g.rect(4, 24, 11, 28, CO);
    g.hem(28, 4, 11, 3, 6);
    g.pts([[7, 15], [7, 18], [7, 21]], vd(CO));
    g.rect(6, 22, 8, 23, hex('#6a5a3a'));
    // the turnip
    g.ball(2, 1, 13, 11, TN);
    g.row(1, 4, 11, TV);
    g.row(2, 3, 12, TV);
    g.pts([[2, 3], [13, 3], [3, 3], [12, 3]], TV);
    g.rect(7, 11, 8, 12, dark(TN));
    g.path([[7, 0], [6, -2], [4, -3]], P.SICK);
    g.path([[8, 0], [9, -3]], P.SICK);
    if (!r) {
      g.pts([[5, 5], [6, 5], [9, 5], [10, 5], [5, 6], [10, 6]], K);
      g.pts([[6, 6], [9, 6]], C.flame);
      g.row(9, 5, 10, K);
      g.pts([[6, 8], [8, 8], [10, 8]], K);
    } else {
      g.rect(4, 4, 6, 6, GLW);
      g.rect(9, 4, 11, 6, GLW);
      g.pts([[4, 4], [11, 4], [5, 5], [10, 5]], K);
      g.rect(4, 8, 11, 10, GLW);
      g.teeth(8, 4, 11, TN, 2, 1, 1);
      g.teeth(10, 5, 11, TN, 2, 1, 1);
      g.set(7, 7, C.flame);
      g.fire(5, -8, 10, 1, C.flame, GLW); // the candle has caught the top
      g.pts([[3, -5], [12, -3], [11, -7]], C.flame);
    }
  });

  be('rural-wire-tangle-walker', 'barbed wire tangle that walks ball of rusty fence wire tufts of wool barbs wire legs dragged fence post snare monster', (g, r) => {
    const WR = hex('#6e625a'),
      RU = hex('#8a5234'),
      BB = hex('#b8b4a8');
    const R = rnd(11);
    const cx = 10,
      cy = r ? 6 : 9;
    // legs of wire
    for (const [kx, fx] of r ? [[-2, -4], [3, 2], [16, 18], [22, 24]] : [[1, 0], [6, 5], [14, 15], [20, 21]]) {
      g.leg([[cx + (kx < cx ? -3 : 3), cy + 3], [kx, cy + 4], [fx, 19]], WR, 2, kx < cx ? -1 : 1);
      g.set(kx, cy + 3, BB);
    }
    // the tangle: loops of wire
    for (let i = 0; i < 6; i++) {
      const a = R() * 3.14,
        rx = 5 + R() * 4,
        ry = 3 + R() * 4,
        ox = cx + (R() - 0.5) * 5,
        oy = cy + (R() - 0.5) * 4,
        col = i % 3 ? WR : RU;
      let px = null,
        py = null;
      for (let t = 0; t <= 20; t++) {
        const th = (t / 20) * 6.283,
          x = ox + Math.cos(th) * rx * Math.cos(a) - Math.sin(th) * ry * Math.sin(a),
          y = oy + Math.cos(th) * rx * Math.sin(a) * 0.5 + Math.sin(th) * ry * Math.cos(a) * 0.9;
        if (px != null) g.line(px, py, x, y, col);
        if (t % 5 === 2) g.set(x, y - 1, BB);
        px = x;
        py = y;
      }
    }
    for (const [x, y] of [[6, cy - 2], [13, cy + 3], [10, cy - 5], [16, cy - 1]]) g.rect(x, y, x + 1, y + 1, WOOL);
    g.rect(cx - 1, cy - 1, cx + 1, cy + 1, K);
    g.set(cx, cy, r ? P.RED : P.GREY);
    if (!r) {
      g.path([[17, 10], [22, 14], [25, 17]], WR);
      g.rect(24, 16, 30, 18, C.wood); // the post it tore out
      g.row(16, 24, 30, lite(C.wood));
      g.rect(24, 19, 30, 19, vd(C.wood));
    } else {
      g.path([[4, 4], [-3, -2], [-8, -1], [-11, 3]], WR);
      g.path([[5, 5], [-2, -1], [-7, 0]], RU);
      g.pts([[-3, -3], [-8, -2], [-11, 4], [-12, 3]], BB);
      g.path([[14, 2], [18, -6], [15, -11]], WR);
      g.path([[15, 2], [19, -6]], RU);
      g.pts([[18, -7], [15, -12], [14, -11]], BB);
      g.rect(18, -5, 19, -4, WOOL);
      g.path([[17, 8], [24, 4], [28, -2]], WR);
      g.poly([[27, -8], [30, -7], [29, -1], [26, -2]], C.wood);
      g.line(27, -7, 26, -2, lite(C.wood));
    }
  });


  /* ================= dog- to person-sized, and one more long one ================= */
  be('rural-chain-hound', 'chain hound grown too large for its chain large long huge yard dog tight collar iron chain torn stake mastiff jaws drool guard dog monster', (g, r) => {
    const DG = hex('#4c4036'),
      DL = hex('#6a5a48'),
      DD = hex('#2e2620'),
      IRN = hex('#7a7a84');
    const chain = (pts) => {
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1],
          [d, e] = pts[i],
          n = Math.max(Math.abs(d - a), Math.abs(e - b)) || 1;
        for (let k = 0; k <= n; k++) g.set(a + ((d - a) * k) / n, b + ((e - b) * k) / n, k % 2 ? IRN : dark(IRN));
      }
    };
    // far legs, tail
    g.rect(15, 16, 17, 24, DD);
    g.rect(32, 15, 34, 24, DD);
    g.limb([[37, 8], [41, 10], [42, 15]], 1.4, 1, DG);
    g.ball(9, 4, 26, 19, DG, DL); // the great shoulders
    g.ball(20, 6, 38, 18, DG, DL, DD);
    g.pts([[14, 8], [18, 12], [25, 9], [30, 12], [33, 9], [22, 15]], DD);
    g.rect(28, 14, 31, 23, DG);
    g.rect(27, 23, 31, 24, DG);
    g.col(31, 15, 24, DD);
    if (!r) {
      g.rect(10, 15, 13, 23, DG);
      g.rect(9, 23, 13, 24, DG);
      g.col(13, 16, 24, DD);
      g.ball(-1, 5, 11, 15, DG, DL);
      g.rect(-5, 10, 2, 14, DG);
      g.row(10, -5, 1, DL);
      g.rect(-6, 10, -5, 11, K);
      g.row(14, -5, 4, DD);
      g.pts([[-3, 15], [0, 15]], P.TOOTH);
      g.poly([[6, 5], [9, 3], [10, 8]], DD);
      g.set(3, 8, P.YEL);
      g.row(7, 2, 4, DD);
      chain([[12, 15], [13, 22], [16, 24], [24, 24], [38, 24], [44, 24]]);
      g.rect(45, 21, 46, 24, C.wood); // the stake came with it
      g.set(45, 21, lite(C.wood));
    } else {
      g.limb([[11, 14], [5, 18], [3, 23]], 2, 1.8, DG);
      g.rect(1, 23, 4, 24, DG);
      g.ball(-3, -1, 10, 10, DG, DL);
      g.rect(-8, 2, 0, 5, DG);
      g.row(2, -8, -1, DL);
      g.rect(-9, 2, -8, 3, K);
      g.poly([[5, -1], [9, -4], [9, 3]], DD);
      g.rect(1, 2, 2, 3, P.YEL);
      g.set(1, 3, K);
      g.maw(-7, 6, 3, 12, { step: 2, len: 2, tongue: P.GUM });
      g.rect(-8, 12, 3, 14, DG); // the lower jaw
      g.row(14, -7, 3, DD);
      g.col(-5, 13, 17, P.DROWN); // drool
      g.col(-1, 14, 16, P.DROWN);
      chain([[12, 12], [20, 16], [30, 13], [40, 8], [47, 2]]);
      g.poly([[46, -3], [49, -2], [48, 4], [45, 3]], C.wood);
      g.pts([[44, 6], [49, 7]], P.MUD);
    }
    // the collar it has outgrown
    g.rect(10, r ? 2 : 5, 11, r ? 12 : 15, IRN);
    g.col(11, r ? 2 : 5, r ? 12 : 15, dark(IRN));
    g.col(9, r ? 4 : 7, r ? 10 : 13, P.RAW);
    g.col(12, r ? 4 : 7, r ? 10 : 13, DL);
  });

  be('rural-ram-horns-inward', 'ram whose horns have grown through its own skull tup sheep curled horns out of the eye socket matted fleece charges farm animal monster', (g, r) => {
    const FC = hex('#5c5048'),
      HR = hex('#b89044'),
      HD = hex('#6e5228'),
      HF = hex('#2e2a28'),
      WL = hex('#aaa08a');
    legs(g, [10, 13, 23, 26], 14, 22, 2, HF, K);
    g.ball(7, 3, 30, 17, WL);
    for (const [x, y] of [[9, 5], [14, 3], [21, 2], [27, 5], [30, 10], [27, 15], [12, 16], [19, 17]]) g.ball(x - 3, y - 2, x + 2, y + 2, WL, lite(WL), dark(WL));
    g.pts([[13, 9], [20, 11], [25, 8], [17, 14]], dark(WL));
    g.pts([[11, 12], [22, 6], [28, 12]], P.MUD);
    const h = g.at(r ? -2 : 0, r ? 5 : 0);
    h.ball(-2, 2, 7, 12, FC);
    h.rect(-3, 9, 1, 12, FC);
    h.rect(-3, 9, -2, 10, P.RAW);
    // the horn: once round, and in
    for (let t = 0; t <= 26; t++) {
      const a = 2.2 + (t / 26) * 5.6,
        rr = 5.5 - t * 0.12,
        x = 6 + Math.cos(a) * rr,
        y = 5 + Math.sin(a) * rr * 0.9;
      h.rect(Math.round(x), Math.round(y), Math.round(x) + 1, Math.round(y) + 1, t % 4 === 3 ? HD : HR);
    }
    h.rect(5, 4, 7, 6, FC);
    h.rect(2, 5, 3, 6, K); // where the eye was
    h.line(3, 6, -1, 4, HR);
    h.set(-2, 3, lite(HR));
    h.line(3, 7, 0, 5, HD);
    if (!r) h.row(11, -2, 0, vd(FC));
    else {
      h.rect(-3, 11, 1, 13, P.MAW);
      h.teeth(11, -3, 1, P.TOOTH, 2, 1, 1);
      h.row(14, -2, 2, FC);
      h.set(2, 5, P.RED);
      h.line(5, 2, 3, -3, HR); // and more of it is coming through
      h.line(6, 2, 4, -3, HD);
      h.line(0, 8, -5, 9, HR);
      h.set(-6, 9, lite(HR));
      h.line(4, 12, 2, 16, HD);
      g.pts([[2, 21], [5, 22], [-1, 22]], P.MUD);
    }
  });

  be('rural-beehive-on-legs', 'straw beehive on legs skep bee hive walks on insect legs door is a mouth swarm of bees makes a hand stings honey monster', (g, r) => {
    const SK = hex('#b89a50'),
      BEE = hex('#d9b040'),
      LG = hex('#3a2c20');
    const up = r ? -6 : 0;
    for (const [x, d] of [[3, -1], [6, -1], [11, 1], [14, 1]]) {
      if (r) g.leg([[x, 16 + up], [x + d * 4, 12], [x + d * 5, 21]], LG, 2, d);
      else g.leg([[x, 17], [x + d * 3, 18], [x + d * 4, 21]], LG, 2, d);
    }
    g.ball(1, 3 + up, 16, 20 + up, SK);
    g.clearRect(0, 18 + up, 17, 22 + up);
    g.rect(3, 17 + up, 14, 18 + up, dark(SK));
    for (let y = 5; y <= 16; y += 2) for (let x = 1; x <= 16; x++) if (g.get(x, y + up) && (x + y) % 5) g.set(x, y + up, dark(SK));
    g.rect(8, 1 + up, 9, 2 + up, SK);
    g.set(8, 0 + up, dark(SK));
    const bee = (x, y) => {
      g.set(x, y, BEE);
      g.set(x + 1, y, K);
    };
    if (!r) {
      g.rect(7, 13, 10, 15, K);
      g.row(12, 8, 9, K);
      bee(8, 14);
      bee(-2, 8);
      bee(18, 5);
      bee(4, 0);
    } else {
      g.maw(5, 11 + up, 12, 16 + up, { round: true, teeth: LG, step: 2, len: 2 });
      g.pts([[5, 7 + up], [6, 7 + up], [11, 7 + up], [12, 7 + up]], K);
      g.pts([[6, 7 + up], [11, 7 + up]], BEE);
      // the swarm comes out as an arm
      const R = rnd(5);
      const arm = curve([[7, 8], [2, 11], [-5, 8], [-9, 2], [-12, 0]], 8);
      arm.forEach(([x, y], i) => {
        if (i % 2) return;
        for (let k = 0; k < 3; k++) bee(Math.round(x + (R() - 0.5) * 4), Math.round(y + (R() - 0.5) * 4));
      });
      for (const [dx, dy] of [[-4, -3], [-5, 0], [-4, 3], [-2, -5], [0, 4]]) {
        bee(-12 + dx, 0 + dy);
        bee(-12 + Math.round(dx / 2), Math.round(dy / 2));
      }
      bee(19, 2);
      bee(16, -9);
    }
  });

  be('rural-fox-in-farmers-coat', 'fox on its hind legs in the farmers coat and hat upright fox long coat brush tail grin too many teeth more foxes inside the coat monster', (g, r) => {
    const FX = hex('#a8603a'),
      FD = hex('#7a4228'),
      WH = hex('#d8d0bc'),
      CO = hex('#555040'),
      HAT = hex('#3a3630'),
      PAW = hex('#2a2424');
    g.limb([[10, 24], [16, 27], [18, 21], [16, 16]], 2.2, 1.2, FX, FD); // brush
    g.rect(15, 15, 17, 17, WH);
    fig(g, { head: false, top: CO, sleeve: CO, legs: FD, shoe: PAW, hand: PAW, tl: 12, ll: 10, arms: r ? ['reach', 'out'] : ['down', 'down'] });
    g.rect(3, 24, 12, 29, CO);
    g.col(3, 24, 29, lite(CO));
    g.col(12, 24, 29, dark(CO));
    g.hem(29, 3, 12, 2, 4);
    if (!r) {
      g.col(7, 13, 29, vd(CO));
      g.pts([[8, 15], [8, 19], [8, 23]], HORN);
    } else {
      g.poly([[6, 14], [9, 14], [11, 29], [4, 29]], P.MAW); // the coat is open
      for (const [x, y] of [[6, 17], [7, 22], [5, 26], [8, 27]]) {
        g.pts([[x, y], [x + 2, y]], P.YEL);
        g.set(x + 1, y + 1, WH);
      }
    }
    // the head
    g.ball(3, 3, 12, 11, FX, lite(FX), FD);
    g.poly([[5, 7], [-2, 9], [-2, 10], [5, 11]], FX);
    g.rect(-3, 9, -2, 10, K);
    g.row(11, 4, 10, WH);
    g.row(12, 6, 9, WH);
    g.poly([[4, 1], [3, -3], [6, 0]], FD); // ears through the hat
    g.poly([[10, 0], [12, -3], [12, 2]], FD);
    g.rect(1, 2, 14, 2, HAT);
    g.rect(4, 0, 11, 1, HAT);
    g.row(0, 5, 10, lite(HAT));
    if (!r) {
      g.row(6, 6, 7, P.YEL);
      g.set(6, 6, K);
      g.row(10, -1, 4, FD);
    } else {
      g.rect(5, 5, 7, 6, P.YEL);
      g.col(6, 5, 6, K);
      g.rect(-2, 10, 7, 12, P.MAW);
      g.teeth(10, -2, 7, WH, 1, 1, 1);
      g.teeth(12, -1, 7, WH, 2, 1, 1);
      g.poly([[-2, 13], [7, 13], [6, 14], [0, 14]], FX);
    }
  });

  be('rural-stump-crawler', 'tree stump that crawls on its roots felled trunk axe stuck in it bark splits into a mouth knot eyes root legs wood monster', (g, r) => {
    const BK = hex('#584634'),
      BD = hex('#3c2e24'),
      WP = C.woodPale;
    const up = r ? -6 : 0;
    for (const [x, kx, fx, far] of [[5, -1, -4, 0], [8, 3, 1, 1], [13, 18, 20, 1], [16, 22, 25, 0], [10, 9, 10, 1]]) {
      const c = far ? BD : BK;
      if (r) g.limb([[x, 15 + up], [kx, 10], [fx, 19]], 1.8, 1, c);
      else g.limb([[x, 15], [(x + fx) / 2, 16], [fx, 19]], 1.8, 1, c);
    }
    g.rect(4, 6 + up, 17, 16 + up, BK);
    g.col(4, 6 + up, 16 + up, lite(BK));
    g.rect(15, 7 + up, 17, 16 + up, BD);
    for (const [x, y, n] of [[7, 9, 5], [11, 8, 7], [13, 11, 4], [6, 13, 3]]) g.col(x, y + up, y + n + up, BD);
    g.oval(3, 2 + up, 18, 8 + up, WP);
    g.oval(6, 4 + up, 14, 6 + up, dark(WP));
    g.rect(8, 5 + up, 12, 5 + up, WP);
    g.row(8 + up, 6, 15, dark(WP));
    // the axe nobody came back for
    g.line(11, 4 + up, 20, -5 + up, C.woodLight);
    g.line(12, 4 + up, 21, -5 + up, dark(C.woodLight));
    g.poly([[9, 1 + up], [13, 2 + up], [12, 5 + up], [9, 4 + up]], C.steel);
    g.col(9, 1 + up, 4 + up, lite(C.steel));
    g.pts([[2, 12 + up], [19, 11 + up]], P.SICK);
    if (!r) {
      g.rect(8, 11, 9, 11, K);
      g.rect(12, 12, 13, 12, K);
      g.row(14, 8, 12, BD);
    } else {
      g.rect(7, 10 + up, 9, 11 + up, K);
      g.rect(12, 10 + up, 14, 11 + up, K);
      g.pts([[8, 11 + up], [13, 11 + up]], P.YEL);
      g.maw(5, 13 + up, 16, 17 + up, { teeth: WP, step: 2, len: 2 });
      g.pts([[4, 17 + up], [17, 17 + up], [3, 15 + up], [18, 14 + up]], BK);
      g.pts([[6, 20 + up], [12, 21 + up], [15, 19 + up]], WP); // splinters
    }
  });
};
