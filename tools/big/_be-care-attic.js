/* Under the roof: 31 creatures of the attic. See be-care.js for how mk() works. */
module.exports = (kit, H, mk) => {
  const { C, K, hex, mix, blend, dark, lite, rnd } = kit;
  const { P, vd, at, flip, pts, both, curve, disc, tube, worm, limb, hand, fingers, spiderLegs, eye, orb, teeth, maw, face, skull, fig, vol, blob, ragged, fade, shadow, drip, tint, seam, ribs, rat, bat, moth, motes } = H;
  const { PALE, DEAD, SICK, RAW, GUM, EYE, YEL, RED, HAIR, TOOTH, WEB, DUST, SOOT, FUR, PORC } = P;
  const STEEL = C.steel,
    IRON = C.iron,
    BRASS = C.brass,
    WOOD = C.wood,
    WOODD = C.woodDark,
    WOODL = C.woodLight,
    SHEET = hex('#d3d0c4'),
    LINEN = hex('#b9aa8a'),
    MOTHW = hex('#8f8169'),
    MOTHD = hex('#5e5244'),
    DARKNESS = hex('#15131a');
  const armL = (c, p, col, hnd, dir = 'd', w = 2, len = 2) => {
    limb(c, p, col, w);
    const e = p[p.length - 1];
    hand(c, e[0], e[1], dir, hnd, len);
  };

  /* ---------- the large ones: tall ---------- */
  mk('moth-mother', 'moth mother great dusty moth with the shape of a woman folded wings like a cloak feathered antennae eye spots four arms large tall insect monster', [32, 48], (c, r) => {
    const yf = 46,
      AB = hex('#77694f'),
      RUFF = hex('#b9ac92');
    if (r) {
      both(c, 31, (v) => {
        v.poly([[13, 13], [3, 2], [-9, -4], [-12, 8], [-6, 20], [11, 22]], MOTHW); // the upper wing
        v.poly([[12, 21], [-5, 22], [-8, 33], [0, 41], [11, 33]], MOTHD); // the lower wing
        v.line(13, 13, -9, -4, lite(MOTHW));
        v.line(-9, -4, -12, 8, MOTHD);
        v.line(-12, 8, -6, 20, MOTHD);
        v.line(11, 16, -9, 9, MOTHD);
        v.line(11, 19, -5, 17, MOTHD);
        orb(v, -3, 6, 2.4, K, YEL);
        pts(v, [[-9, 1], [-10, 5], [-10, 11], [-7, 16], [3, 6], [6, 12]], PALE);
        v.line(10, 25, -5, 28, MOTHW);
        v.line(10, 28, -2, 36, MOTHW);
        pts(v, [[-6, 26], [-6, 31], [-2, 37]], PALE);
      });
    }
    for (let y = 15; y <= yf - 1; y++) {
      const hw = Math.round(4 - (y - 15) * 0.07);
      c.row(y, 16 - hw, 15 + hw, (y - 15) % 4 === 3 ? dark(AB) : AB);
    }
    c.col(12, 16, 30, lite(AB));
    pts(c, [[13, yf], [14, yf], [17, yf], [18, yf]], MOTHD); // small clawed feet
    if (!r) {
      both(c, 31, (v) => {
        v.poly([[12, 12], [6, 20], [3, 36], [4, yf], [12, yf], [13, 30], [14, 16]], MOTHW); // the wings hang like a cloak
        v.line(12, 12, 4, 34, lite(MOTHW));
        v.line(11, 20, 5, 40, MOTHD);
        v.line(12, 26, 8, yf - 1, MOTHD);
        v.row(yf, 4, 12, MOTHD);
        pts(v, [[7, 25], [6, 32], [9, 38], [5, 43], [10, 44]], PALE);
        disc(v, 8, 30, 1.2, MOTHD);
      });
    }
    c.oval(10, 10, 21, 17, RUFF); // the ruff
    c.speckle(10, 10, 21, 17, dark(RUFF), 4, 3);
    pts(c, [[9, 13], [22, 13], [10, 17], [21, 17], [12, 18], [19, 18]], RUFF);
    c.oval(12, 2, 19, 10, PALE);
    c.row(10, 14, 17, dark(PALE));
    both(c, 31, (v) => {
      v.line(13, 3, 9, -3, MOTHD); // the feathered feelers
      v.line(9, -3, 6, -4, MOTHD);
      pts(v, [[11, -2], [12, 0], [9, -1], [8, -5], [7, -2], [10, 1]], MOTHW);
      v.rect(13, 5, 14, 7, K);
      v.set(13, 5, r ? YEL : hex('#4a4452'));
    });
    if (r) {
      worm(c, [[15, 9], [15, 14], [13, 17], [15, 19], [16, 17]], 0.6, 0.6, RAW, { hi: false }); // the tongue uncurls
      armL(c, [[11, 15], [5, 18], [1, 12]], PORC, PORC, 'u', 2, 2);
      armL(c, [[20, 15], [26, 18], [30, 12]], PORC, PORC, 'u', 2, 2);
      armL(c, [[12, 21], [7, 26], [6, 33]], PORC, PORC, 'd', 2, 2);
      armL(c, [[19, 21], [24, 26], [25, 33]], PORC, PORC, 'd', 2, 2);
    } else {
      c.set(15, 9, dark(PALE));
      c.col(13, 18, 22, PORC); // thin hands folded
      c.col(18, 18, 22, PORC);
      c.rect(14, 22, 17, 23, PORC);
      c.row(24, 13, 18, dark(MOTHD));
      pts(c, [[15, 23], [14, 18], [19, 18], [14, 19], [19, 19]], dark(MOTHD));
    }
  });

  mk('hat-stand-stalker', 'hat stand stalker coat stand that walks bentwood pole three legs bowler hat overcoat empty sleeves wooden hooks for hands teeth under the brim large tall furniture monster', [22, 48], (c, r) => {
    const yf = 46,
      W = WOOD,
      COAT = hex('#3d3b48'),
      HAT = hex('#25232c'),
      hy = r ? -3 : 0;
    if (r) {
      limb(c, [[10, 34], [2, 39], [-5, yf]], W, 2);
      limb(c, [[11, 34], [19, 40], [25, yf]], dark(W), 2);
      limb(c, [[10, 36], [7, 42], [10, yf]], W, 2);
      pts(c, [[-6, yf], [26, yf], [9, yf]], WOODD);
    } else {
      limb(c, [[10, 39], [5, 42], [3, yf]], W, 2);
      limb(c, [[11, 39], [16, 42], [18, yf]], dark(W), 2);
      c.rect(10, 40, 11, yf, W);
      pts(c, [[2, yf], [19, yf]], WOODD);
    }
    c.rect(10, 8, 11, 40, W); // the pole
    c.col(11, 8, 40, dark(W));
    c.row(36, 9, 12, WOODL);
    c.row(38, 9, 12, WOODD);
    c.rect(5, 12, 16, 14, COAT); // the overcoat
    c.rect(4, 14, 17, 33, COAT);
    c.rect(9, 14, 12, 34, vd(COAT));
    c.rect(10, 12, 11, 34, W);
    c.col(11, 12, 34, dark(W));
    c.col(4, 14, 33, lite(COAT));
    c.col(8, 13, 33, lite(COAT));
    pts(c, [[7, 12], [8, 12], [13, 12], [14, 12], [6, 11], [15, 11]], lite(COAT)); // collar
    pts(c, [[7, 19], [7, 23], [7, 27]], K); // buttons
    c.row(33, 4, 8, dark(COAT));
    c.row(33, 13, 17, dark(COAT));
    c.row(34, 5, 8, COAT);
    c.row(34, 13, 16, COAT);
    if (r) {
      c.poly([[5, 12], [-2, 16], [-3, 19], [5, 16]], COAT); // the sleeves fill
      armL(c, [[-3, 17], [-9, 13], [-13, 19]], W, WOODL, 'd', 2, 3);
      c.poly([[16, 12], [22, 7], [24, 9], [17, 16]], dark(COAT));
      armL(c, [[23, 8], [26, 1], [24, -6]], dark(W), WOODL, 'u', 2, 3);
    } else {
      c.rect(2, 13, 3, 29, COAT); // empty sleeves
      c.rect(18, 13, 19, 29, dark(COAT));
      c.row(29, 2, 3, K);
      c.row(29, 18, 19, K);
      c.set(2, 13, lite(COAT));
    }
    c.rect(9, 8, 12, 11, WOODL); // the knob where a head would be
    c.set(9, 8, lite(WOODL));
    limb(c, [[9, 10], [6, 10], [5, 8]], W, 1); // pegs
    limb(c, [[12, 10], [15, 10], [16, 8]], dark(W), 1);
    c.oval(6, 0 + hy, 15, 7 + hy, HAT); // the bowler
    c.rect(6, 4 + hy, 15, 6 + hy, HAT);
    c.row(7 + hy, 3, 18, HAT);
    c.row(5 + hy, 6, 15, hex('#4a4452'));
    c.set(8, 1 + hy, hex('#4a4452'));
    if (r) {
      c.rect(7, 5, 14, 7, K); // what the hat was hiding
      pts(c, [[8, 6], [13, 6]], YEL);
      c.rect(8, 8, 13, 10, K);
      teeth(c, 8, 13, 8, TOOTH, 1);
      teeth(c, 8, 13, 10, TOOTH, 2);
    } else pts(c, [[10, 9], [12, 9]], WOODD);
  });

  mk('pin-dummy', "pin dummy dressmaker's dummy bristling with pins tailor form on a stand tape measure scissor arms a face pressing through the linen large tall mannequin monster", [22, 46], (c, r) => {
    const yf = 44,
      L = LINEN,
      LD = dark(L),
      hw = [3, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4, 4, 5, 5, 6, 7, 7, 7, 7, 6];
    c.rect(10, 27, 11, 40, WOODD); // the stand
    c.row(31, 9, 12, WOOD);
    c.row(35, 9, 12, WOOD);
    if (r) {
      limb(c, [[10, 39], [3, 40], [0, yf]], WOOD, 2);
      limb(c, [[11, 39], [18, 40], [21, yf]], WOODD, 2);
    } else {
      limb(c, [[10, 39], [5, 42], [3, yf]], WOOD, 2);
      limb(c, [[11, 39], [16, 42], [18, yf]], WOODD, 2);
    }
    c.rect(10, 40, 11, yf, WOODD);
    hw.forEach((w, i) => c.row(5 + i, 11 - w, 10 + w, i === hw.length - 1 ? WOODD : L));
    c.rect(9, 2, 12, 5, L);
    c.rect(8, 0, 13, 1, WOOD); // the neck cap
    c.rect(10, -2, 11, -1, WOODD);
    c.row(0, 8, 13, WOODL);
    c.col(10, 6, 26, LD); // seams
    for (let i = 1; i < hw.length - 1; i++) {
      c.set(11 - hw[i] + 2, 5 + i, LD);
      c.set(10 + hw[i] - 2, 5 + i, LD);
      c.set(11 - hw[i], 5 + i, lite(L));
    }
    c.rect(4, 7, 5, 9, WOODD); // where arms would go
    c.rect(16, 7, 17, 9, WOODD);
    for (const [x, y, dx, dy, hd] of [[4, 12, -3, -1, PORC], [5, 16, -3, 1, RED], [7, 19, -3, 0, PORC], [4, 23, -3, 1, PORC], [17, 11, 3, -1, PORC], [16, 15, 3, 0, YEL], [14, 19, 3, 1, PORC], [17, 24, 3, 0, RED], [6, 6, -1, -3, PORC], [15, 6, 2, -3, PORC], [3, 9, -3, -2, YEL]]) {
      c.line(x, y, x + dx, y + dy, STEEL); // pins
      c.set(x + dx, y + dy, hd);
    }
    pts(c, [[7, 13], [13, 16], [8, 22], [13, 23], [12, 9]], PORC);
    pts(c, [[8, 14], [14, 17], [9, 23], [14, 24], [13, 10]], LD);
    const TAPE = hex('#c4ac52');
    if (r) {
      c.rect(6, 8, 8, 10, K); // somebody is in there
      c.rect(13, 8, 15, 10, K);
      c.row(7, 6, 8, lite(L));
      c.row(7, 13, 15, lite(L));
      pts(c, [[7, 9], [14, 9]], LD);
      c.col(10, 9, 12, lite(L));
      c.rect(8, 14, 13, 18, K);
      c.row(13, 8, 13, lite(L));
      c.row(19, 9, 12, LD);
      armL(c, [[4, 8], [-3, 13], [-7, 7]], WOOD, WOOD, 'u', 2, 0);
      c.line(-7, 6, -11, -1, STEEL); // scissors
      c.line(-7, 6, -5, -2, STEEL);
      c.line(-6, 6, -4, -1, dark(STEEL));
      pts(c, [[-8, 8], [-6, 8]], BRASS);
      armL(c, [[17, 8], [24, 12], [27, 19]], WOODD, WOOD, 'd', 2, 0);
      c.line(27, 20, 24, 28, STEEL);
      c.line(27, 20, 30, 27, STEEL);
      c.line(28, 20, 31, 26, dark(STEEL));
      pts(c, [[26, 18], [28, 18]], BRASS);
      limb(c, [[12, 3], [16, 0], [20, 2], [23, -2]], TAPE, 1); // the tape lashes
      pts(c, [[16, 0], [20, 2]], K);
    } else {
      limb(c, [[8, 3], [6, 8], [7, 17]], TAPE, 1);
      limb(c, [[13, 3], [15, 9], [14, 21]], TAPE, 1);
      pts(c, [[6, 8], [7, 12], [7, 16], [15, 9], [15, 13], [14, 17]], K);
    }
  });

  mk('roof-slope-lodger', 'the lodger nobody remembers very tall thin man bent under the slope of the roof head lying on one side broken neck long arms shabby brown suit large tall person monster', [26, 46], (c, r) => {
    const yf = 44,
      J = hex('#5e5246'),
      T = hex('#453d3a'),
      SK = DEAD;
    c.rect(14, 24, 20, 27, T); // legs
    c.rect(14, 28, 16, yf - 1, T);
    c.rect(18, 28, 20, yf - 1, dark(T));
    c.col(14, 24, yf - 2, lite(T));
    pts(c, [[15, 35], [19, 35]], vd(T));
    c.rect(12, yf - 1, 16, yf, C.night);
    c.rect(18, yf - 1, 21, yf, C.night);
    if (r) {
      c.rect(13, 3, 21, 24, J); // he straightens
      c.row(2, 14, 20, J);
      c.col(13, 3, 24, lite(J));
      c.col(21, 3, 24, dark(J));
      c.poly([[16, 3], [18, 3], [17, 10]], C.cream);
      c.col(17, 10, 24, vd(J));
      pts(c, [[16, 13], [16, 17], [16, 21]], K);
      c.rect(16, -3, 18, 2, dark(SK)); // the neck, broken
      c.rect(7, -10, 15, -3, SK); // the head lies on its side
      for (const [x, y] of [[7, -10], [7, -3], [15, -10]]) c.clear(x, y);
      c.rect(5, -9, 6, -4, HAIR);
      pts(c, [[7, -9], [7, -4], [4, -7]], HAIR);
      c.rect(8, -9, 9, -8, K);
      c.rect(8, -6, 9, -5, K);
      pts(c, [[9, -9], [9, -6]], YEL);
      c.rect(12, -9, 14, -4, K); // the jaw has dropped
      for (const y of [-9, -7, -5]) pts(c, [[12, y], [14, y + 1]], TOOTH);
      c.set(10, -11, dark(SK));
      armL(c, [[13, 5], [5, 11], [-4, 8]], J, SK, 'l', 2, 3);
      armL(c, [[21, 5], [28, 10], [31, 1]], dark(J), SK, 'u', 2, 3);
    } else {
      for (let i = 0; i <= 16; i++) {
        const y = 25 - i,
          x = 14 - Math.round(i * 0.56);
        c.row(y, x, x + 7, J); // his back follows the slope
        c.set(x, y, lite(J));
        c.set(x + 7, y, dark(J));
        if (i < 12) c.set(x + 3, y, vd(J));
        if (i === 3 || i === 7) c.set(x + 2, y, K);
      }
      c.row(8, 6, 11, J);
      c.rect(4, 5, 6, 8, dark(SK)); // the neck, bent right over
      c.rect(-5, 1, 3, 8, SK); // the head lies on its side
      for (const [x, y] of [[-5, 1], [-5, 8], [3, 1]]) c.clear(x, y);
      c.rect(-7, 2, -6, 7, HAIR);
      pts(c, [[-5, 2], [-5, 7], [-8, 4]], HAIR);
      pts(c, [[-3, 3], [-3, 6]], K);
      c.col(1, 4, 5, vd(SK));
      c.set(-2, 0, dark(SK));
      for (const x of [4, 10]) {
        c.rect(x, 12, x + 1, 30, x === 4 ? J : dark(J)); // arms hanging
        c.rect(x, 31, x + 1, 33, SK);
        pts(c, [[x - 1, 34], [x + 1, 34], [x - 1, 35], [x + 1, 35], [x, 36]], SK);
      }
      c.set(4, 12, lite(J));
    }
  });

  mk('trunk-uncle', 'the forgotten uncle folded into a steamer trunk who unfolds thin man too many elbows long neck lid opens fingers on the rim grin large tall chest luggage monster', [30, 48], (c, r) => {
    const yf = 46,
      ty = 34,
      TR = hex('#4e5a50'),
      SL = WOODL,
      VEST = hex('#3a3842'),
      SHIRT = hex('#bdb49c'),
      LIN = hex('#8a7862');
    const strap = (x, y0, y1) => {
      c.rect(x, y0, x + 1, y1, SL);
      c.col(x + 1, y0, y1, dark(SL));
    };
    if (r) {
      c.rect(0, 15, 27, ty - 1, TR); // the lid stands open
      c.rect(1, 16, 26, ty - 1, LIN);
      for (let y = 18; y < ty - 1; y += 4) for (let x = 3 + ((y >> 1) & 2); x <= 25; x += 4) c.set(x, y, dark(LIN));
      c.row(15, 0, 27, lite(TR));
      limb(c, [[8, ty], [3, 24], [1, ty + 1]], hex('#2e2c36'), 2); // knees
      limb(c, [[19, ty], [25, 23], [27, ty + 1]], hex('#2e2c36'), 2);
      worm(c, [[14, ty], [10, 27], [16, 20], [13, 12]], 2.6, 2.6, VEST, { hi: false }); // he unfolds
      c.line(14, 31, 11, 27, SHIRT);
      c.line(11, 26, 15, 20, SHIRT);
      c.line(15, 19, 13, 13, SHIRT);
      pts(c, [[12, 29], [13, 23], [14, 16]], BRASS);
      worm(c, [[13, 10], [16, 5], [13, 0]], 1, 1, PALE, { hi: false });
      face(c, 8, -10, PALE, 'grin', K);
      pts(c, [[8, -10], [10, -11], [13, -11], [15, -10], [7, -8], [16, -8]], HAIR);
      pts(c, [[10, -7], [13, -7]], YEL);
      armL(c, [[11, 13], [4, 8], [-2, 16], [-8, 9], [-11, 18]], SHIRT, PALE, 'd', 2, 3);
      armL(c, [[16, 13], [23, 9], [28, 17], [34, 11], [36, 20]], dark(SHIRT), PALE, 'd', 2, 3);
    } else {
      c.rect(0, 28, 27, 32, TR); // the lid, not quite shut
      c.row(27, 1, 26, TR);
      c.row(27, 2, 25, lite(TR));
      c.col(0, 28, 32, lite(TR));
      strap(6, 27, 32);
      strap(20, 27, 32);
      c.rect(0, 33, 27, 33, K);
      pts(c, [[9, 33], [12, 33]], YEL);
    }
    c.rect(0, ty, 27, yf, TR);
    c.row(ty, 0, 27, lite(TR));
    c.col(0, ty, yf, lite(TR));
    c.row(yf, 0, 27, dark(TR));
    strap(6, ty, yf);
    strap(20, ty, yf);
    for (const x of [6, 20]) c.rect(x, ty + 4, x + 1, ty + 5, BRASS);
    for (const [x, y] of [[0, ty], [26, ty], [0, yf - 1], [26, yf - 1]]) c.rect(x, y, x + 1, y + 1, BRASS);
    c.rect(12, ty + 1, 15, ty + 3, BRASS);
    c.set(13, ty + 2, K);
    c.rect(10, ty + 7, 16, ty + 10, C.paper); // an old label
    c.row(ty + 8, 11, 15, dark(C.paper));
    c.row(ty + 9, 11, 13, dark(C.paper));
    if (r) {
      fingers(c, 2, 4, ty, 3, PALE, 1);
      c.col(23, ty, ty + 6, C.wine); // his tie hangs out
      c.set(23, ty + 7, dark(C.wine));
    } else {
      fingers(c, 15, 19, 33, 3, PALE, 1);
      fingers(c, 23, 25, 33, 3, PALE, 1);
      c.col(3, 33, ty + 5, C.wine);
      c.set(3, ty + 6, dark(C.wine));
    }
  });

  mk('bagged-tree', 'bagged christmas tree artificial tree tied up in a sack that walks branches needles baubles for eyes tarnished star tinsel split mouth large tall monster', [22, 46], (c, r) => {
    const yf = 44,
      SK = hex('#8d8770'),
      SKD = dark(SK),
      GR = hex('#2f4a38'),
      GL = hex('#557250'),
      STR = hex('#cbb98c'),
      hwAt = (y) => (y < 8 ? 2 : y <= 28 ? 2 + (y - 8) * 0.3 : y <= 36 ? 8 : 8 - (y - 36) * 1.4);
    c.rect(10, 38, 11, yf - 1, IRON); // the stand
    if (r) {
      limb(c, [[10, 41], [4, 40], [1, yf]], IRON, 1);
      limb(c, [[11, 41], [17, 42], [21, yf]], IRON, 1);
      c.row(yf, 0, 2, C.ironDark);
      c.row(yf, 20, 22, C.ironDark);
    } else {
      limb(c, [[10, 41], [4, yf]], IRON, 1);
      limb(c, [[11, 41], [17, yf]], IRON, 1);
      c.row(yf, 3, 5, C.ironDark);
      c.row(yf, 16, 18, C.ironDark);
    }
    c.row(yf, 9, 12, C.ironDark);
    for (let y = 5; y <= 40; y++) {
      const tie = y === 13 || y === 22 || y === 31 || y === 7,
        hw = Math.round(hwAt(y)) - (tie ? 1 : 0);
      c.row(y, 11 - hw, 10 + hw, tie ? STR : SK);
      if (!tie) {
        c.set(11 - hw, y, lite(SK));
        for (const k of [-5, -2, 2, 5]) if (Math.abs(k) < hw - 1 && (y + k) % 9 > 2) c.set(10 + k, y, SKD);
      }
    }
    pts(c, [[10, 6], [11, 6], [9, 5], [12, 5], [10, 4], [11, 4]], SK); // the neck of the sack
    for (const [x, y, dx] of [[3, 27, -1], [2, 34, -1], [17, 18, 1], [19, 29, 1], [5, 16, -1]]) {
      c.line(x, y, x + dx * 3, y - 1, GR); // twigs through the cloth
      c.set(x + dx * 3, y - 2, GL);
      c.set(x + dx * 2, y + 1, GL);
    }
    const sx = 10,
      sy = r ? -1 : 1,
      SC = r ? C.flameLight : hex('#8f7a3a');
    c.rect(sx, sy - 2, sx + 1, sy + 3, SC); // the star
    c.row(sy, sx - 2, sx + 3, SC);
    pts(c, [[sx - 1, sy + 2], [sx + 2, sy + 2], [sx - 2, sy + 3], [sx + 3, sy + 3]], SC);
    if (r) {
      pts(c, [[sx - 3, sy - 3], [sx + 4, sy - 3], [sx, sy - 5], [sx + 5, sy + 1], [sx - 4, sy + 1]], C.flame);
      for (let y = 14; y <= 36; y++) {
        const w = Math.round(0.6 + 3.2 * Math.sin((Math.PI * (y - 14)) / 22));
        c.row(y, 11 - w, 10 + w, K); // the sack splits from top to bottom
        if (y % 2 === 0 && w >= 2) {
          c.set(11 - w, y, GL);
          c.set(12 - w, y, GR);
          c.set(10 + w, y + 1, GL);
          c.set(9 + w, y + 1, GR);
        }
      }
      for (const [x, y, col] of [[10, 19, C.wine], [11, 25, C.gold], [10, 31, C.wine]]) {
        disc(c, x, y, 1.3, col); // baubles look out
        c.set(x, y, K);
        c.set(x - 1, y - 1, EYE);
      }
      limb(c, [[4, 22], [-3, 18], [-8, 23]], GR, 2);
      for (const [x, y] of [[-10, 21], [-11, 24], [-9, 26], [-5, 15], [-1, 22], [-6, 24]]) c.line(x, y, x + 2, y - 1, GL);
      limb(c, [[17, 20], [24, 16], [26, 8]], GR, 2);
      for (const [x, y] of [[25, 5], [28, 6], [23, 8], [28, 11], [21, 13], [26, 19]]) c.line(x, y, x + 1, y + 2, GL);
      pts(c, [[-6, 19], [24, 12]], STEEL); // tinsel
      pts(c, [[-4, 21], [25, 14]], C.wine);
    } else {
      c.col(10, 15, 20, SKD);
      pts(c, [[10, 26], [11, 27], [10, 28]], K); // a small tear
      c.set(11, 26, C.wine);
      pts(c, [[4, 30], [16, 24]], STEEL);
    }
  });

  /* ---------- the large ones: long ---------- */
  mk('fur-coat-rail', 'fur coats on a rail that breathe clothes rail of old furs grown into one beast many eyes a mouth across the coats sleeves with claws fox stole large long wardrobe monster', [46, 32], (c, r) => {
    const yf = 30,
      furs = [hex('#7a6048'), hex('#463c42'), hex('#a08a68'), hex('#6c666e'), hex('#6a503a'), hex('#39333b')],
      xs = [4, 10, 17, 23, 30, 36],
      RAIL = hex('#6f6a60');
    c.rect(1, 1, 2, yf - 1, RAIL);
    c.rect(43, 1, 44, yf - 1, dark(RAIL));
    c.row(yf, -1, 4, IRON);
    c.row(yf, 41, 46, IRON);
    if (r) {
      for (const x of [7, 12, 19, 26, 32, 38]) {
        c.rect(x, 25, x + 1, yf - 1, hex('#2a2428')); // it has feet under there
        c.row(yf, x - 1, x + 1, hex('#2a2428'));
      }
      armL(c, [[5, 10], [-1, 13], [-5, 9]], furs[0], TOOTH, 'l', 2, 2);
      armL(c, [[42, 10], [47, 7], [49, 12]], dark(furs[5]), TOOTH, 'd', 2, 2);
    }
    xs.forEach((x, i) => {
      const f = furs[i],
        b = r ? 23 + ((i * 3) % 3) : 24 + ((i * 5) % 4),
        w = r && i > 0 && i < 5 ? 7 : 6;
      c.col(x + 3, 2, 4, STEEL);
      c.row(5, x + 2, x + 4, f);
      c.row(6, x + 1, x + 5, f);
      c.rect(x, 7, x + w, b, f);
      c.row(b + 1, x + 1, x + w - 1, f);
      pts(c, [[x, b + 1], [x + 3, b + 2], [x + 5, b + 2]], f); // a ragged hem
      c.col(x, 8, b, lite(f));
      c.col(x + 3, 9, b, dark(f));
      c.speckle(x, 6, x + w, b, dark(f), 6, i + 2);
      c.speckle(x, 6, x + w, b, lite(f), 9, i + 9);
      if (i % 2 === 0) c.row(6, x + 1, x + 5, lite(f)); // a collar
    });
    c.rect(0, 1, 45, 2, RAIL); // the rail
    c.row(1, 0, 45, lite(RAIL));
    if (r) {
      c.oval(9, 12, 36, 21, K); // the furs open along one mouth
      for (let x = 11; x <= 34; x += 2) {
        c.col(x, 13 + (x < 14 || x > 31 ? 1 : 0), 14 + (x % 4 ? 0 : 1), TOOTH);
        c.col(x + 1, 19 - (x % 4 ? 0 : 1), 20 - (x < 14 || x > 31 ? 1 : 0), TOOTH);
      }
      c.poly([[19, 18], [26, 18], [27, 24], [23, 28], [20, 25]], C.wine); // a silk lining for a tongue
      c.col(23, 19, 26, dark(C.wine));
      for (const [x, y] of [[6, 9], [12, 8], [19, 9], [27, 8], [33, 9], [39, 8]]) pts(c, [[x, y], [x + 2, y]], YEL);
    } else {
      c.rect(15, 11, 16, 13, K); // something looks out between two of them
      pts(c, [[15, 12], [16, 12]], YEL);
      worm(c, [[18, 7], [20, 9], [22, 8]], 1, 1, hex('#a0683c'), { hi: false }); // a fox stole
      c.rect(17, 8, 18, 10, hex('#a0683c'));
      c.set(17, 9, K);
      c.set(17, 11, K);
      worm(c, [[22, 9], [23, 14], [22, 18]], 1, 0.6, hex('#a0683c'), { hi: false });
      c.set(22, 19, PORC);
      c.rect(32, 27, 33, 29, hex('#2a2428')); // and one of the sleeves is not empty
      pts(c, [[31, yf], [33, yf], [34, 29]], TOOTH);
    }
  });

  mk('tinsel-serpent', 'tinsel serpent snake of tarnished christmas tinsel garland baubles for eyes broken glass teeth ribbon tongue fairy lights large long decoration monster', [48, 16], (c, r) => {
    const yf = 14,
      TN = hex('#8e9088'),
      TD = hex('#565a58'),
      TL = hex('#dcdfd2'),
      p = curve(r ? [[46, 11], [39, 8], [31, 11], [23, 8], [16, 10], [11, 4], [10, -5], [5, -9]] : [[46, 11], [39, 8], [31, 11], [23, 8], [15, 11], [8, 8], [3, 10]], 8),
      n = p.length - 1,
      rad = (i) => 0.9 + 1.7 * Math.min(1, (i / n) * 4);
    p.forEach(([x, y], i) => disc(c, x, y, rad(i), i % 5 === 2 ? TD : TN));
    p.forEach(([x, y], i) => {
      if (i === n) return;
      const dx = p[i + 1][0] - x,
        dy = p[i + 1][1] - y,
        l = Math.hypot(dx, dy) || 1,
        s = i % 2 ? 1 : -1,
        d = rad(i) + 1;
      c.set(x + (-dy / l) * d * s, y + (dx / l) * d * s, i % 3 ? TN : TL); // bristles
      if (i % 3 === 0) c.set(x - 1, y - 1, TL);
      if (i % 4 === 1) c.set(x + 1, y + 1, TD);
    });
    c.clearRect(-20, yf + 1, 60, yf + 8);
    for (const [k, col] of [[14, C.flame], [26, C.teal], [38, C.wine], [48, C.flame]]) {
      if (k >= n) continue;
      const [x, y] = p[n - k]; // old fairy lights caught in it
      c.set(x, Math.min(yf, y + 3), r ? C.flameLight : col);
    }
    for (const [x, y, col] of [[39, 12, C.wine], [23, 12, C.gold], [31, 6, hex('#3f6a66')]]) {
      disc(c, x, y, 1.5, col); // and baubles
      c.set(x - 1, y - 1, lite(col));
      c.set(x, y - 2 + (y < 8 ? 4 : 0), BRASS);
    }
    const hx = Math.round(p[n][0]),
      hy = Math.round(p[n][1]);
    if (r) {
      disc(c, hx, hy - 1, 3, TN);
      disc(c, hx - 1, hy + 5, 2.2, TN); // the lower jaw
      c.rect(hx - 4, hy + 1, hx + 1, hy + 3, K);
      for (let x = hx - 4; x <= hx; x += 2) {
        c.set(x, hy + 1, C.glassLight);
        c.set(x + 1, hy + 3, C.glassLight);
      }
      pts(c, [[hx - 5, hy], [hx - 4, hy - 3], [hx + 2, hy - 5], [hx - 4, hy + 6], [hx - 2, hy + 8]], TL);
      limb(c, [[hx - 2, hy + 2], [hx - 7, hy + 3], [hx - 9, hy + 1]], C.red, 1); // a ribbon tongue
      c.set(hx - 9, hy + 5, C.red);
      c.set(hx - 8, hy + 4, C.red);
    } else {
      disc(c, hx, hy, 3, TN);
      pts(c, [[hx - 4, hy], [hx - 3, hy - 3], [hx - 4, hy + 2], [hx + 1, hy - 4]], TL);
      c.row(hy + 2, hx - 3, hx, TD);
    }
    const ey = r ? hy - 3 : hy - 2;
    for (const [x, col] of [[hx - 2, C.wine], [hx + 2, C.gold]]) {
      disc(c, x, ey, 1.5, col); // baubles for eyes
      c.set(x, ey - 2, BRASS);
      c.set(x - 1, ey - 1, r ? TL : lite(col));
      if (r) c.col(x, ey, ey + 1, K);
    }
  });

  mk('rafter-crawler', 'rafter crawler long thin pale thing clinging under the roof beam many arms gripping long hair hanging down drops head first large long ceiling monster', [48, 33], (c, r) => {
    const yf = 31,
      B = WOOD,
      SK = hex('#a9ab9c'),
      SD = dark(SK);
    for (const x of [40, 34, 28, 22, 16, 11]) {
      if (r && x < 20) continue;
      limb(c, [[x, 8], [x - 2, 5], [x - 2, -1]], x % 4 ? SK : SD, 2); // it holds on over the beam
    }
    c.rect(0, 0, 47, 3, B); // the beam
    c.row(0, 0, 47, lite(B));
    c.row(3, 0, 47, dark(B));
    for (const [x, y] of [[5, 1], [13, 2], [24, 1], [31, 2], [43, 1]]) c.row(y, x, x + 2, dark(B));
    for (const x of [40, 34, 28, 22, 16, 11]) {
      if (r && x < 20) continue;
      c.rect(x - 2, 1, x - 1, 3, SK);
      c.row(-1, x - 3, x, SK);
      pts(c, [[x - 3, 0], [x, 0]], SK);
      c.set(x - 1, 3, SD);
    }
    c.line(44, 4, 47, 9, WEB);
    c.line(47, 4, 45, 7, WEB);
    const body = r ? [[45, 7], [37, 8], [29, 8], [22, 11], [17, 17], [13, 22]] : [[45, 7], [37, 8], [27, 9], [17, 8], [10, 9], [7, 12]];
    worm(c, body, 1.4, 2.2, SK);
    curve(body, 8).forEach(([x, y], i) => i % 4 === 2 && i > 4 && c.set(x, y - 1, SD)); // the spine
    worm(c, [[45, 7], [47, 10], [46, 14]], 0.8, 0.5, SK, { hi: false });
    if (r) {
      const hx = 6,
        hy = 20;
      c.rect(hx, hy, hx + 7, hy + 6, SK); // the head, the wrong way up
      c.row(hy + 7, hx + 1, hx + 6, SK);
      c.clear(hx, hy);
      c.clear(hx + 7, hy);
      maw(c, hx + 1, hy + 1, hx + 6, hy + 3, {});
      pts(c, [[hx + 1, hy + 5], [hx + 2, hy + 5], [hx + 5, hy + 5], [hx + 6, hy + 5]], YEL);
      for (let x = hx; x <= hx + 7; x++) c.col(x, hy + 7 + (x === hx || x === hx + 7 ? -1 : 1), hy + 8 + ((x * 5) % 3), HAIR);
      armL(c, [[18, 15], [10, 13], [1, 16], [-5, 22]], SK, SK, 'd', 2, 3);
      armL(c, [[20, 17], [24, 24], [19, yf - 3]], SD, SK, 'd', 2, 2);
      shadow(c, 2, 40, yf);
    } else {
      const hx = 3,
        hy = 12;
      c.rect(hx, hy, hx + 7, hy + 6, SK);
      c.row(hy + 7, hx + 1, hx + 6, SK);
      c.clear(hx, hy);
      c.clear(hx + 7, hy);
      c.row(hy + 2, hx + 3, hx + 4, vd(SK));
      pts(c, [[hx + 2, hy + 5], [hx + 5, hy + 5]], K);
      for (let x = hx; x <= hx + 7; x++) c.col(x, hy + 7 + (x === hx || x === hx + 7 ? -1 : 1), hy + 9 + ((x * 5) % 4), HAIR);
      for (const x of [13, 17]) {
        c.rect(x, 10, x + 1, 22, x === 13 ? SK : SD); // two arms hang
        hand(c, x, 23, 'd', SK, 2);
      }
      shadow(c, 4, 40, yf);
    }
  });

  mk('tin-bath-tortoise', 'tin bath tortoise upturned zinc tub with something pale living under it long wrinkled neck bald head thin arms lifts the bath like a shell large long monster', [38, 18], (c, r) => {
    const yf = 16,
      Z = hex('#8a9296'),
      ZD = dark(Z),
      SK = hex('#c9bfae'),
      by = yf - (r ? 9 : 0);
    if (r) {
      c.rect(3, by + 1, 32, by + 3, DARKNESS); // what is under it
      c.rect(6, by + 4, 29, by + 5, vd(SK));
      armL(c, [[5, by + 2], [-2, by - 2], [-3, yf - 1]], SK, SK, 'd', 2, 1);
      armL(c, [[13, by + 3], [10, by + 6], [11, yf - 1]], dark(SK), SK, 'd', 2, 1);
      armL(c, [[23, by + 3], [26, by + 6], [25, yf - 1]], dark(SK), SK, 'd', 2, 1);
      armL(c, [[31, by + 2], [37, by - 2], [38, yf - 1]], SK, SK, 'd', 2, 1);
      worm(c, [[4, by + 3], [-4, by + 3], [-8, by - 3], [-11, by - 7]], 1.5, 1.3, SK);
      pts(c, [[-3, by + 3], [-6, by + 1], [-8, by - 2]], dark(SK)); // a wrinkled neck
      c.rect(-17, by - 13, -10, by - 8, SK);
      c.row(by - 14, -15, -11, SK);
      c.row(by - 7, -16, -12, SK);
      c.set(-16, by - 14, lite(SK));
      pts(c, [[-15, by - 12], [-12, by - 12]], YEL);
      c.rect(-17, by - 10, -13, by - 8, K);
      teeth(c, -17, -13, by - 10, TOOTH, 2);
      teeth(c, -16, -13, by - 8, TOOTH, 2);
    }
    c.poly([[5, by - 13], [30, by - 13], [34, by - 2], [1, by - 2]], Z); // the bath, upside down
    c.row(by - 14, 7, 28, Z);
    c.row(by - 14, 8, 27, lite(Z));
    c.line(5, by - 13, 1, by - 2, lite(Z));
    c.line(30, by - 13, 34, by - 2, ZD);
    for (const x of [12, 23]) c.col(x, by - 13, by - 2, ZD);
    c.speckle(2, by - 12, 33, by - 3, lite(Z), 11, 3);
    c.speckle(2, by - 6, 33, by - 2, C.rust, 9, 5);
    pts(c, [[17, by - 9], [18, by - 8], [19, by - 9]], ZD); // a dent
    c.rect(0, by - 1, 35, by, lite(Z)); // the rolled rim
    c.row(by, 0, 35, ZD);
    c.rect(-1, by - 9, 1, by - 8, IRON); // handles
    c.rect(-1, by - 7, 0, by - 5, IRON);
    c.rect(34, by - 9, 36, by - 8, IRON);
    c.rect(35, by - 7, 36, by - 5, IRON);
    if (!r) {
      c.rect(2, by - 1, 9, by, K); // one end is not quite down
      pts(c, [[4, by - 1], [7, by - 1]], YEL);
      pts(c, [[14, by], [16, by], [18, by], [27, by], [29, by]], SK);
      pts(c, [[14, by - 1], [16, by - 1], [18, by - 1], [27, by - 1], [29, by - 1]], dark(SK));
    }
  });

  mk('mattress-grub', 'mattress grub rolled up striped mattress that is a fat grub ticking stripes string ties horsehair bed springs for legs round mouth of teeth large long bedding monster', [48, 22], (c, r) => {
    const yf = 20,
      TK = hex('#c9c0a6'),
      ST = hex('#66768a'),
      lift = r ? [15, 10, 4, 0, 0, 0] : [0, 0, 0, 0, 0, 0];
    for (let i = 5; i >= 0; i--) {
      const cx = Math.round(6 + i * 7.4) + (r && i < 2 ? 3 - i : 0),
        ry = i === 5 ? 6 : 7,
        cy = yf - 1 - ry - lift[i];
      if (lift[i] && i) {
        for (let y = cy + ry; y < yf; y++) c.row(y, cx + (y % 2 ? -1 : 0), cx + (y % 2 ? 0 : 1), y % 2 ? STEEL : dark(STEEL)); // bed springs for legs
        c.row(yf, cx - 1, cx + 1, STEEL);
      } else if (!lift[i]) for (const k of [-2, 2]) c.row(yf, cx + k - 1, cx + k + 1, r ? STEEL : dark(STEEL));
      c.oval(cx - 5, cy - ry, cx + 5, cy + ry, TK);
      for (const k of [-3, -1, 1, 3]) {
        const h = Math.floor(ry * Math.sqrt(1 - (k / 5.6) ** 2)) - 1;
        c.col(cx + k, cy - h, cy + h, ST); // ticking
      }
      c.row(cy - ry, cx - 1, cx + 1, lite(TK));
      c.set(cx - 5, cy - 1, lite(TK));
      c.row(cy + ry, cx - 1, cx + 1, dark(TK));
      c.set(cx, cy, K); // a button
      if (i < 5) c.col(cx + 4, cy - 4, cy + 4, hex('#7a6a4c')); // string
      if (i === 0) {
        if (r) {
          c.oval(cx - 5, cy - 4, cx + 1, cy + 4, K);
          for (const [x, y] of [[-3, -4], [-1, -4], [-5, -2], [1, -2], [-5, 1], [1, 1], [-4, 3], [-2, 4], [0, 3]]) c.set(cx + x, cy + y, TOOTH);
          c.rect(cx - 3, cy - 1, cx - 1, cy + 1, GUM);
          c.set(cx - 2, cy, K);
          pts(c, [[cx - 2, cy - 6], [cx + 2, cy - 6]], YEL);
          for (const [x, y] of [[-3, -8], [0, -9], [3, -8], [6, -4]]) c.line(cx + x, cy + y + 2, cx + x + (x > 0 ? 1 : -1), cy + y, HAIR); // horsehair
        } else {
          c.col(cx - 5, cy - 3, cy + 3, dark(TK)); // the rolled end
          c.col(cx - 4, cy - 5, cy - 4, dark(TK));
          c.col(cx - 4, cy + 4, cy + 5, dark(TK));
          pts(c, [[cx - 6, cy - 1], [cx - 7, cy + 1], [cx - 6, cy + 3]], HAIR);
          c.set(cx - 2, cy - 3, K);
        }
      }
    }
    pts(c, [[48, yf - 6], [49, yf - 4], [48, yf - 3]], HAIR);
  });

  mk('suitcase-walker', 'suitcase that walks on many old shoes cardboard case straps boots slippers centipede of feet lid gapes teeth stocking tongue luggage monster', [36, 24], (c, r) => {
    const yf = 22,
      CS = hex('#7a5a3c'),
      up = r ? 4 : 0,
      shoes = [hex('#2b2630'), hex('#5a3a28'), hex('#6b2332'), hex('#3a3a44'), hex('#8a7a5a'), hex('#2b2630'), hex('#4a2f22')];
    shoes.forEach((sh, i) => {
      const x = 2 + i * 5,
        k = r && i % 2 ? 2 : 0;
      c.rect(x + 1, yf - 6 - up, x + 2, yf - 2 - k, i % 3 ? PALE : hex('#5a5560')); // thin shins and odd socks
      c.rect(x - 1, yf - 1 - k, x + 2, yf - k, sh);
      c.set(x + 2, yf - 2 - k, sh);
      c.set(x - 1, yf - 1 - k, lite(sh));
      if (i === 2 || i === 5) c.rect(x + 1, yf - 4 - k, x + 2, yf - 2 - k, sh); // a boot
    });
    const y1 = yf - 6 - up,
      y0 = y1 - 12;
    c.rect(0, y0, 35, y1, CS);
    c.row(y0, 0, 35, lite(CS));
    c.col(0, y0, y1, lite(CS));
    c.row(y1, 0, 35, dark(CS));
    for (const x of [8, 26]) {
      c.rect(x, y0, x + 1, y1, WOODD); // straps
      c.rect(x, y0 + 5, x + 1, y0 + 6, BRASS);
    }
    for (const [x, y] of [[0, y0], [34, y0], [0, y1 - 1], [34, y1 - 1]]) c.rect(x, y, x + 1, y + 1, dark(CS));
    c.rect(15, y0 - 2, 20, y0 - 1, WOODD); // the handle
    c.clearRect(16, y0 - 1, 19, y0 - 1);
    c.rect(22, y0 + 7, 27, y0 + 10, C.paper);
    c.row(y0 + 8, 23, 26, C.wine);
    if (r) {
      c.rect(0, y0 + 4, 35, y0 + 7, K); // the lid gapes
      teeth(c, 1, 34, y0 + 4, TOOTH, 2);
      teeth(c, 2, 34, y0 + 7, TOOTH, 2);
      c.rect(8, y0 + 4, 9, y0 + 7, WOODD);
      c.rect(26, y0 + 4, 27, y0 + 7, WOODD);
      worm(c, [[4, y0 + 6], [-2, y0 + 9], [-4, y0 + 15]], 1.2, 0.8, hex('#8a6a6a'), { hi: false }); // a stocking for a tongue
      pts(c, [[13, y0 + 2], [20, y0 + 2]], YEL);
    } else {
      c.row(y0 + 5, 0, 35, K);
      c.rect(11, y0 + 5, 13, y0 + 8, hex('#8a6a6a')); // something caught in the lid
      c.set(12, y0 + 9, hex('#8a6a6a'));
      pts(c, [[30, y0 + 5], [32, y0 + 5]], PORC);
    }
  });

  mk('dust-sheet-sitters', 'dust sheet sitters sofa under a dust sheet with three shapes sitting under it bare feet at the hem they stand up sheet ghosts hollow eyes long hands large long furniture monster', [48, 30], (c, r) => {
    const yf = 28,
      S = SHEET,
      SD = dark(S),
      heads = r ? [[12, 2], [24, -13], [36, 2]] : [[12, 2], [24, 1], [36, 2]];
    const top = (x) => {
      let y = x < 2 || x > 45 ? 15 : x < 6 || x > 41 ? 13 : 9;
      for (const [hx, hy] of heads) {
        const d = Math.abs(x - hx);
        if (d <= 4) y = Math.min(y, hy + Math.round(d * d * 0.22));
        if (d <= 7) y = Math.min(y, hy + 6 + Math.round(d * d * 0.12));
      }
      return y;
    };
    if (r) {
      c.poly([[19, -7], [5, -12], [3, -9], [6, -5], [19, -1]], S); // arms go up under the sheet
      c.poly([[29, -7], [43, -12], [45, -9], [42, -5], [29, -1]], S);
      for (let x = 6; x <= 17; x += 3) c.col(x, -5, -3 + (x % 2), S);
      for (let x = 31; x <= 42; x += 3) c.col(x, -5, -3 + (x % 2), S);
      c.line(18, -3, 6, -6, SD);
      c.line(30, -3, 42, -6, SD);
      hand(c, 2, -10, 'l', DEAD, 3);
      hand(c, 46, -10, 'r', DEAD, 3);
    }
    for (let x = 0; x <= 47; x++) c.col(x, top(x), yf - 1 + ((x * 7) % 5 === 0 ? -1 : 0), S);
    for (let x = 0; x <= 47; x++) c.set(x, top(x), lite(S));
    c.col(0, 15, yf - 2, lite(S));
    c.row(19, 7, 40, SD); // the edge of the seat
    for (const [hx, hy] of heads) {
      const sy = Math.max(hy, 1);
      for (const k of [-6, 6]) for (let y = sy + 11; y <= yf - 3; y++) if (y % 7 !== 3 && y !== 19) c.set(hx + k + (y > 20 ? Math.sign(k) : 0), y, SD); // folds
      c.col(hx, sy + 10, 17, SD);
      pts(c, [[hx - 3, 20], [hx + 3, 20], [hx - 3, 21], [hx + 3, 21]], lite(S)); // knees
      for (const k of [-3, 2]) c.rect(hx + k, yf - 1, hx + k + 1, yf, PALE); // bare feet under the hem
      c.set(hx - 3, yf, dark(PALE));
      c.set(hx + 3, yf, dark(PALE));
    }
    pts(c, [[2, yf], [3, yf], [44, yf], [45, yf]], WOODD);
    for (const [hx, hy] of heads) {
      if (r && hy < 0) {
        c.rect(hx - 3, hy + 3, hx - 2, hy + 4, K);
        c.rect(hx + 1, hy + 3, hx + 2, hy + 4, K);
        pts(c, [[hx - 2, hy + 4], [hx + 2, hy + 4]], YEL);
        c.rect(hx - 1, hy + 6, hx, hy + 9, K);
        c.col(hx - 6, hy + 14, hy + 20, SD);
        c.col(hx + 6, hy + 14, hy + 20, SD);
        c.col(hx + 2, hy + 12, hy + 21, SD);
      } else if (r) {
        c.rect(hx - 3, hy + 3, hx - 2, hy + 4, K);
        c.rect(hx + 1, hy + 3, hx + 2, hy + 4, K);
        c.row(hy + 6, hx - 1, hx, K);
      } else pts(c, [[hx - 2, hy + 3], [hx + 1, hy + 3]], SD);
    }
  });

  /* ---------- person-sized ---------- */
  mk('treadle-spider', 'treadle sewing machine that is a spider cast iron legs black machine head needle fang hand wheel eye thread bobbin table monster', [28, 28], (c, r) => {
    const yf = 26,
      IR = hex('#2c2c35'),
      IL = hex('#4f4f5c'),
      ty = r ? 7 : 12;
    const wheel = (x, y) => {
      disc(c, x, y, 4, IR);
      disc(c, x, y, 2.4, IL);
      c.row(y, x - 3, x + 3, IR);
      c.col(x, y - 3, y + 3, IR);
    };
    if (r) {
      spiderLegs(c, 13, ty + 2, { n: 4, col: IL, yf, kh: 8, reach: 5, step: 2.8, w: 2, body: 9, foot: IR });
      wheel(19, ty + 7);
      c.line(8, ty + 3, 12, ty + 9, IR); // the treadle hangs
      c.rect(7, ty + 9, 14, ty + 10, IL);
      limb(c, [[12, ty - 13], [18, ty - 17], [25, ty - 13], [30, ty - 4], [31, ty + 6]], PORC, 1); // thread
    } else {
      both(c, 27, (v) => {
        limb(v, [[3, 14], [1, 20], [3, yf]], IL, 2); // the iron stand: a leg too many
        limb(v, [[6, 14], [9, 19], [5, yf]], IR, 1);
        limb(v, [[4, 14], [-2, 18], [-2, yf]], IR, 1);
        v.row(yf, 1, 5, IR);
        v.row(yf, -3, -1, IR);
      });
      c.row(20, 5, 22, IR);
      c.rect(8, 23, 19, 24, IL); // the treadle
      c.row(24, 8, 19, IR);
      wheel(20, 18);
    }
    c.rect(0, ty, 27, ty + 1, WOODL); // the table
    c.row(ty, 0, 27, lite(WOODL));
    c.rect(2, ty + 2, 8, ty + 4, WOOD);
    c.set(5, ty + 3, BRASS);
    c.rect(5, ty - 2, 21, ty - 1, IR); // the machine
    c.rect(17, ty - 9, 21, ty - 2, IR);
    c.rect(5, ty - 10, 21, ty - 7, IR);
    c.row(ty - 11, 7, 19, IR);
    c.rect(4, ty - 9, 8, ty - 4, IR);
    c.row(ty - 11, 8, 18, IL);
    c.col(4, ty - 9, ty - 5, IL);
    for (let x = 10; x <= 16; x += 2) c.set(x, ty - 8, BRASS); // gold lettering
    pts(c, [[18, ty - 5], [20, ty - 5], [19, ty - 4]], BRASS);
    disc(c, 23, ty - 7, 2.6, IL); // the hand wheel
    c.set(23, ty - 7, r ? RED : IR);
    c.col(12, ty - 13, ty - 12, STEEL);
    c.rect(11, ty - 14, 13, ty - 13, PORC); // a reel of thread
    c.row(ty - 14, 11, 13, C.wine);
    if (r) {
      c.col(6, ty - 3, ty + 5, STEEL); // the needle is a fang
      c.col(4, ty - 3, ty + 3, STEEL);
      c.set(6, ty + 6, PORC);
      pts(c, [[5, ty - 7], [7, ty - 7]], YEL);
      c.row(ty - 5, 5, 7, K);
    } else {
      c.col(6, ty - 3, ty - 1, STEEL);
      c.row(ty - 1, 5, 7, STEEL);
      c.line(12, ty - 12, 7, ty - 10, PORC);
    }
  });

  mk('wrong-taxidermy', 'taxidermy sewn together wrongly stag head on a fox body pheasant wing bird legs glass eyes stitches sawdust antlers stuffed animal chimera monster', [34, 32], (c, r) => {
    const yf = 28,
      FOX = hex('#a0683c'),
      STAG = hex('#7d6248'),
      CREAM = hex('#d1c4a4'),
      WING = hex('#6e5a3e'),
      BL = hex('#b09a5a'),
      SOCK = hex('#2e2830');
    worm(c, r ? [[25, 17], [31, 12], [32, 4]] : [[25, 17], [30, 15], [33, 10]], 2.2, 1.6, FOX); // the brush
    disc(c, r ? 32 : 33, r ? 3 : 9, 1.4, CREAM);
    limb(c, [[22, 20], [25, 24], [22, yf]], SOCK, 2); // a fox behind
    limb(c, [[19, 21], [20, 25], [19, yf]], SOCK, 2);
    pts(c, [[21, yf], [18, yf]], SOCK);
    if (r) {
      limb(c, [[12, 20], [6, 22], [3, 17]], BL, 1); // a bird in front
      limb(c, [[14, 21], [9, 26], [5, 24]], BL, 1);
      pts(c, [[2, 15], [4, 15], [2, 18], [4, 22], [4, 25], [6, 25]], BL);
    } else {
      limb(c, [[11, 21], [10, 25], [11, yf]], BL, 1);
      limb(c, [[14, 21], [15, 25], [14, yf]], BL, 1);
      pts(c, [[9, yf], [10, yf], [12, yf], [13, yf], [15, yf], [16, yf]], BL);
    }
    c.oval(9, 13, 26, 22, FOX);
    c.row(22, 12, 22, CREAM);
    c.row(21, 11, 16, CREAM);
    c.row(13, 13, 22, lite(FOX));
    c.poly([[9, 17], [15, 14], [11, 6], [6, 8]], STAG); // the neck does not match
    c.line(6, 8, 9, 17, lite(STAG));
    if (r) {
      c.poly([[15, 14], [18, 1], [27, -3], [29, 5], [24, 13]], WING); // the wing comes up
      for (const [x, y] of [[19, 3], [22, 1], [25, 0], [27, 3]]) c.line(x, y, x - 1, y + 8, dark(WING));
      pts(c, [[20, 6], [23, 5], [26, 6], [22, 10]], CREAM);
      c.line(8, 17, 15, 13, K); // the seam gapes
      c.line(8, 16, 14, 13, K);
      pts(c, [[9, 15], [11, 13], [13, 12], [10, 18], [8, 19], [7, 22], [9, 24]], C.straw);
    } else {
      c.poly([[14, 13], [24, 12], [27, 15], [16, 17]], WING);
      for (const x of [17, 20, 23]) c.line(x, 13, x + 2, 16, dark(WING));
      pts(c, [[18, 14], [21, 14], [24, 14]], CREAM);
      seam(c, 9, 17, 15, 14, K);
    }
    const hy = r ? 1 : 0;
    c.rect(3, 3 + hy, 10, 8 + hy, STAG); // the head of a stag
    c.rect(-2, 5 + hy, 4, 8 + hy, STAG);
    c.row(3 + hy, 4, 9, lite(STAG));
    c.row(5 + hy, -1, 3, lite(STAG));
    c.rect(-2, 5 + hy, -1, 6 + hy, K);
    pts(c, [[10, 2 + hy], [11, 1 + hy], [11, 2 + hy], [10, 3 + hy]], STAG);
    c.set(11, 2 + hy, RAW);
    c.rect(5, 5 + hy, 6, 6 + hy, K);
    c.set(5, 5 + hy, r ? YEL : PORC);
    if (r) {
      c.rect(-2, 9 + hy, 4, 10 + hy, K);
      teeth(c, -1, 3, 9 + hy, TOOTH, 2);
      c.rect(-1, 11 + hy, 5, 12 + hy, STAG);
      teeth(c, 0, 4, 10 + hy, TOOTH, 2);
    } else c.row(8, -1, 3, dark(STAG));
    for (const [p, col] of [[[[7, 3], [6, -2], [2, -6]], C.bone], [[[6, -1], [9, -5]], C.bone], [[[4, -4], [5, -8]], C.bone], [[[9, 3], [12, -2], [16, -5]], dark(C.bone)], [[[12, -2], [10, -6]], dark(C.bone)], [[[14, -4], [16, -8]], dark(C.bone)]]) limb(c, p.map(([x, y]) => [x, y + hy]), col, 1);
  });
};
