/* What lives in the child's room and the nursery at night (see be-home.js): mk(slug, name, draw(g, roused)); the canvas is cut to fit. */
module.exports = ({ C, K, hex, mix, blend, dark, lite, rnd }, { V, P, vd, curve }, mk) => {
  const { PALE, ASHEN, DEAD, SICK, BRUISE, RAW, GUM, MOUTH, EYE, YEL, REDEYE, TOOTH, HAIR, WET, MOULD, FUR, GREY, PLASTIC, LAMP } = P;
  const DARK = hex('#1c1826'), // the dark under things
    ROSE = hex('#b08088'), // faded nursery colours
    SKY = hex('#7f9aa8'),
    BUTTER = hex('#c9b46a'),
    MINT = hex('#8aa890'),
    LILAC = hex('#8f809c'),
    TRED = hex('#9a3a34'), // toy paint
    TBLUE = hex('#3f5f86'),
    TGREEN = hex('#4a6a3e'),
    TYEL = hex('#b8963a'),
    PLUSH = hex('#a89aa0');
  /** A surface that leans: every row is pushed sideways by k pixels for each row above the row y0. */
  const lean = (g, y0, k) =>
    V({
      set: (x, y, c) => g.set(x + Math.round((y0 - y) * k), y, c),
      get: (x, y) => g.get(x + Math.round((y0 - y) * k), y),
      clear: (x, y) => g.clear(x + Math.round((y0 - y) * k), y),
    });

  /* ---------- the wardrobe ---------- */
  mk('wardrobe-mouth', 'wardrobe whose doors are a mouth closet coat hangers for ribs tongue of clothes teeth eyes furniture monster large tall', (g, r) => {
    const W = C.wood,
      WD = C.woodDark,
      WL = C.woodLight;
    g.rect(0, 3, 27, 44, W); // the carcase
    g.col(0, 3, 44, WL);
    g.rect(-1, 0, 28, 2, WL); // the cornice
    g.row(0, -1, 28, lite(WL));
    g.row(3, 0, 27, WD);
    g.rect(0, 45, 3, 46, WD); // feet
    g.rect(24, 45, 27, 46, WD);
    if (r) {
      g.rect(2, 5, 25, 36, DARK); // inside
      g.poly([[1, 5], [-6, 3], [-6, 39], [1, 36]], dark(W)); // the doors thrown wide
      g.col(-6, 3, 39, W);
      g.frame(-4, 8, -1, 32, WD);
      g.poly([[26, 5], [33, 3], [33, 39], [26, 36]], WD);
      g.frame(28, 8, 31, 32, vd(W));
      g.row(8, 2, 25, C.steel); // the rail
      g.eye(6, 6, 3, 1, 1, 0, K, YEL);
      g.eye(19, 6, 3, 1, 1, 0, K, YEL);
      g.rect(13, 9, 14, 31, C.iron); // a spine, and the hangers are its ribs
      for (let i = 0; i < 4; i++) {
        const y = 12 + i * 5;
        g.line(12, y, 6, y + 3, C.bone);
        g.line(15, y, 21, y + 3, dark(C.bone));
        g.set(5, y + 4, C.bone);
        g.set(22, y + 4, dark(C.bone));
        g.pts([[13, y - 1], [14, y - 2]], C.steel); // the hook
      }
      for (let y = 6, i = 0; y <= 35; y += 3, i++) {
        g.rect(2, y, i % 2 ? 3 : 4, y, TOOTH); // teeth down both jambs
        g.rect(i % 2 ? 24 : 23, y, 25, y, TOOTH);
      }
      g.rect(1, 39, 26, 44, WL); // the drawer comes out like a lip
      g.row(38, 1, 26, K);
      g.row(44, 1, 26, WD);
      g.pts([[8, 41], [19, 41]], C.brass);
      g.worm([[13, 32], [11, 39], [5, 44], [-4, 45]], 2.6, 1.6, ROSE, dark(ROSE)); // a tongue of woollens
      for (const [x, y] of [[11, 37], [8, 41], [3, 44], [-2, 45]]) g.set(x, y, lite(ROSE));
    } else {
      for (const x of [2, 15]) {
        g.box(x, 5, x + 10, 36, mix(W, 1.08)); // the doors
        g.frame(x + 2, 8, x + 8, 19, WD);
        g.frame(x + 2, 22, x + 8, 33, WD);
      }
      g.rect(13, 5, 14, 36, K); // not quite shut
      g.set(13, 11, YEL);
      g.pts([[11, 21], [16, 21]], C.brass);
      for (const y of [25, 27, 29]) g.rect(14, y, 15, y, PALE); // fingers round the edge of the door
      g.rect(13, 34, 14, 39, ROSE); // a sleeve caught in it
      g.set(12, 40, ROSE);
      g.box(2, 39, 25, 43, mix(W, 1.08)); // the drawer
      g.pts([[8, 41], [19, 41]], C.brass);
    }
  });

  /* ---------- the arms under the bed ---------- */
  mk('under-bed-arms', 'arms under the bed the dark under the bed many long pale arms hands reaching eyes monster large long', (g, r) => {
    const F = C.woodLight,
      BL = SKY,
      SK = PALE;
    g.rect(3, 12, 36, 19, DARK); // the dark under it
    g.row(19, -2, 41, DARK);
    g.rect(0, 4, 2, 19, F); // the foot of the bed
    g.set(1, 3, F);
    g.rect(37, -1, 39, 19, F); // and the head
    g.set(38, -2, F);
    g.col(0, 4, 19, lite(F));
    g.rect(3, 6, 36, 9, C.cream); // mattress
    g.ball(29, 2, 36, 6, C.white); // pillow
    g.rect(3, 5, 28, 11, BL); // the blanket, flat: nobody is in it
    g.row(5, 3, 28, lite(BL));
    for (let x = 3; x <= 28; x++) g.col(x, 11, 12 + (x % 4 < 2 ? 1 : 0), BL);
    for (const x of [9, 16, 23]) g.col(x, 7, 12, dark(BL));
    g.rect(29, 10, 36, 11, dark(F)); // the side rail
    if (r) {
      for (const [x, y] of [[10, 15], [21, 16], [30, 15], [16, 17], [26, 14]]) g.pts([[x, y], [x + 2, y]], YEL);
      g.arm([[6, 18], [-3, 17], [-9, 18]], SK, 2, 'l', SK, 3);
      g.arm([[5, 14], [-3, 8], [-9, 11]], SK, 2, 'l', SK, 3);
      g.arm([[9, 13], [5, 2], [1, -5]], SK, 2, 'u', SK, 3);
      g.arm([[16, 13], [14, 3], [17, -6]], SK, 2, 'u', SK, 3);
      g.arm([[23, 13], [26, 4], [24, -3]], SK, 2, 'u', SK, 3);
      g.arm([[31, 13], [32, 6], [36, 1]], SK, 2, 'u', SK, 3);
      g.arm([[35, 16], [41, 12], [43, 17]], SK, 2, 'r', SK, 3);
    } else {
      g.pts([[12, 15], [14, 15], [26, 16], [28, 16]], YEL);
      g.arm([[12, 18], [5, 18], [-2, 18]], SK, 2, 'l', SK, 3); // one arm, lying out
      g.rect(20, 18, 21, 19, SK);
      g.pts([[19, 19], [22, 19]], SK);
    }
  });

  /* ---------- the stuffed rabbit ---------- */
  mk('stuffed-rabbit-arms', 'stuffed rabbit with long human arms soft toy bunny floppy ears button eye walks on its hands plush monster', (g, r) => {
    const F = PLUSH,
      SK = PALE,
      v = g.at(0, r ? -9 : 0);
    if (r) {
      v.worm([[6, 5], [5, -1], [3, -7]], 1.5, 1.1, F); // both ears up
      v.worm([[11, 5], [12, -1], [14, -7]], 1.5, 1.1, F);
    } else {
      v.worm([[6, 5], [5, 0], [6, -5]], 1.5, 1.1, F);
      v.worm([[11, 4], [15, 3], [17, 8]], 1.5, 1.1, F); // one ear down
    }
    v.ball(3, 12, 14, 25, F); // the body
    v.oval(6, 15, 11, 23, C.cream);
    v.ball(1, 22, 6, 26, F); // feet
    v.ball(11, 22, 16, 26, F);
    v.rect(3, 24, 4, 25, ROSE);
    v.rect(13, 24, 14, 25, ROSE);
    v.ball(3, 3, 14, 12, F); // the head
    v.rect(5, 7, 6, 8, K); // a button eye
    v.set(5, 7, C.steel);
    v.pts([[8, 9], [9, 9]], ROSE);
    if (r) {
      v.rect(10, 6, 12, 8, K); // where the other button was
      v.set(11, 7, REDEYE);
      v.rect(5, 10, 12, 11, MOUTH); // the seam of the mouth gives
      v.teeth(5, 12, 10, 1, TOOTH, 2, false);
      v.teeth(6, 12, 11, -1, TOOTH, 2, false);
      g.arm([[3, 5], [-4, -4], [-6, 24]], SK, 2, 'l', SK, 3); // it gets up on its arms
      g.arm([[14, 5], [21, -4], [22, 24]], dark(SK), 2, 'r', SK, 3);
    } else {
      v.pts([[10, 6], [12, 8], [12, 6], [10, 8], [11, 7]], K); // the other is a cross of thread
      v.pts([[8, 10], [9, 11], [7, 11]], K);
      g.arm([[3, 14], [-3, 18], [-1, 25]], SK, 2, 'l', SK, 3); // arms like a man's
      g.arm([[14, 14], [20, 18], [17, 25]], dark(SK), 2, 'r', SK, 3);
    }
  });

  /* ---------- the humming top ---------- */
  mk('humming-top-eye', 'humming top with an eye spinning top tin toy stripes teeth spins by itself vermin small', (g, r) => {
    const v = r ? g : lean(g, 14, 0.5),
      lift = r ? -3 : 0,
      u = v.at(0, lift);
    v.col(6, 12, 14, C.steel); // the point
    v.poly([[0, 8], [12, 8], [8, 12], [4, 12]], TBLUE);
    v.row(10, 2, 10, BUTTER);
    if (r) {
      g.rect(1, 5, 11, 7, MOUTH); // it comes apart at the waist
      g.teeth(1, 11, 7, -1, TOOTH, 2, false);
    }
    u.poly([[0, 7], [12, 7], [9, 3], [3, 3]], TRED);
    u.row(7, 0, 12, BUTTER);
    u.row(3, 3, 9, lite(TRED));
    u.col(6, -1, 2, C.wood); // the handle
    u.rect(5, -2, 7, -1, C.woodLight);
    if (r) {
      u.teeth(1, 11, 8, 1, TOOTH, 2, false);
      u.rect(4, 4, 8, 6, EYE);
      u.rect(6, 4, 7, 6, REDEYE);
      u.set(6, 5, K);
      g.pts([[-3, 6], [-2, 9], [15, 5], [14, 10]], C.ghost); // it hums
    } else {
      u.row(5, 4, 8, K); // an eye, shut
      u.pts([[4, 6], [6, 6], [8, 6]], K);
    }
  });

  /* ---------- the imaginary friend ---------- */
  mk('imaginary-friend', 'imaginary friend thin smiling figure arms down to the floor striped jumper too tall grin pale invisible friend monster large tall', (g, r) => {
    const SK = hex('#c2c8bc'),
      CR = C.cream,
      CRD = dark(C.cream),
      TR = C.slate;
    const stripes = (x0, y0, x1, y1) => g.each(x0, y0, x1, y1, (p, x, y) => (y % 2 ? (p === CR ? MINT : p === CRD ? dark(MINT) : null) : null));
    g.rect(5, 27, 6, 44, TR); // legs like sticks
    g.rect(9, 27, 10, 44, TR);
    g.rect(3, 44, 6, 45, C.black);
    g.rect(9, 44, 12, 45, C.black);
    if (r) {
      g.arm([[10, 15], [15, 27], [13, 40]], dark(SK), 2, 'd', SK, 3); // one hand stays on the floor
      g.arm([[9, 13], [18, 8], [22, 17]], dark(SK), 2, 'd', SK, 3);
      g.tube(curve([[8, 27], [8, 19], [4, 12], [-2, 9]], 5), 3, 2.6, CR, CRD); // it bends down to you
      stripes(-6, 4, 12, 28);
      g.ball(-13, -1, -2, 11, SK);
      g.rect(-11, 3, -10, 4, C.white);
      g.rect(-6, 3, -5, 4, C.white);
      g.pts([[-11, 4], [-6, 4]], K);
      g.rect(-14, 7, -1, 9, MOUTH); // the smile is wider than the face
      g.row(7, -14, -1, C.white);
      g.row(9, -13, -2, C.white);
      for (let x = -13; x < -1; x += 2) g.set(x, 7, dark(C.white));
      g.arm([[2, 12], [-5, 20], [-12, 27]], SK, 2, 'l', SK, 3);
      g.arm([[5, 10], [10, 0], [5, -8]], SK, 2, 'u', SK, 3);
    } else {
      g.rect(5, 12, 10, 27, CR);
      g.row(12, 4, 11, CR);
      g.col(10, 13, 27, CRD);
      stripes(4, 12, 11, 27);
      for (const v of [g, g.flip(15)]) {
        v.rect(2, 13, 3, 39, SK); // arms to the floor
        v.rect(2, 13, 3, 15, CR);
        v.hand(2, 40, 'd', SK, 3);
      }
      g.rect(7, 9, 8, 11, SK);
      g.ball(3, 0, 12, 9, SK);
      g.pts([[5, 3], [10, 3]], K);
      g.row(6, 2, 13, C.white);
      g.row(7, 4, 11, K);
      for (let x = 3; x < 13; x += 2) g.set(x, 6, dark(C.white));
    }
    g.col(r ? -8 : 7, r ? -3 : -2, r ? -2 : -1, HAIR); // one hair
  });

  /* ---------- the golem of alphabet blocks ---------- */
  const FONT = {
    A: '010101111101101',
    D: '110101101101110',
    E: '111100110100111',
    H: '101101111101101',
    I: '111010010010111',
    L: '100100100100111',
    O: '111101101101111',
    P: '110101110100100',
    Q: '010101101111011',
    X: '101101010101101',
    Y: '101101010010010',
    Z: '111001010100111',
  };
  const letter = (g, ch, x, y, col) => {
    for (let i = 0; i < 15; i++) if (FONT[ch][i] === '1') g.set(x + (i % 3), y + ((i / 3) | 0), col);
  };
  mk('block-golem', 'golem of alphabet blocks building blocks wooden toy cubes letters stacked giant block head opens monster large tall', (g, r) => {
    const B = C.woodPale,
      cols = [TRED, TBLUE, TGREEN, hex('#6a4a7a')];
    let n = 0;
    const block = (x, y, s, ch) => {
      g.box(x, y, x + s - 1, y + s - 1, B);
      const c = cols[n++ % 4];
      if (ch) letter(g, ch, x + ((s - 3) >> 1), y + ((s - 5) >> 1), c);
      else g.rect(x + 1, y + 1, x + s - 3, y + s - 3, c);
    };
    const legs = r ? [[1, 37, 'X'], [16, 37, 'O'], [3, 28, 'Z'], [15, 28, 'Q']] : [[4, 37, 'X'], [15, 37, 'O'], [4, 28, 'Z'], [15, 28, 'Q']],
      torso = r ? [[4, 19, 'D'], [14, 19, 'E'], [5, 10, 'H'], [14, 9, 'I']] : [[5, 19, 'A'], [14, 19, 'Y'], [5, 10, 'P'], [14, 10, 'L']],
      arms = r ? [[-1, 9], [-4, 3], [-6, -3], [-7, -9], [24, 9], [27, 3], [29, -3], [30, -9]] : [[0, 11], [-1, 16], [0, 21], [-1, 26], [23, 11], [24, 16], [23, 21], [24, 26]];
    for (const [x, y, ch] of legs) block(x, y, 9, ch);
    for (const [x, y] of arms) block(x, y, 5);
    for (const [x, y, ch] of torso) block(x, y, 9, ch);
    if (r) {
      g.box(9, 4, 18, 8, B); // the head block comes apart
      g.rect(10, -1, 17, 3, MOUTH);
      g.box(10, -7, 19, -2, B);
      g.teeth(10, 17, -1, 1, TOOTH, 2);
      g.teeth(11, 17, 3, -1, TOOTH, 2);
      g.rect(12, -5, 13, -4, REDEYE);
      g.rect(16, -5, 17, -4, REDEYE);
    } else {
      g.box(9, 0, 18, 9, B);
      g.rect(11, 3, 12, 4, K); // a face somebody painted on
      g.rect(15, 3, 16, 4, K);
      g.pts([[11, 6], [12, 7], [13, 7], [14, 7], [15, 7], [16, 6]], TRED);
    }
  });

  /* ---------- the abacus ---------- */
  mk('abacus-centipede', 'abacus centipede counting frame beads for segments wire legs wooden jaws crawling toy insect monster large long', (g, r) => {
    const W = C.wood,
      bc = [TGREEN, TGREEN, TBLUE, TBLUE, TYEL, TYEL, TRED, TRED];
    g.rect(33, 4, 45, 18, W); // what is left of the frame, dragged along behind
    g.col(33, 4, 18, C.woodLight);
    g.row(4, 33, 45, C.woodLight);
    g.rect(35, 6, 43, 16, DARK);
    for (const [y, a, b] of [[8, 41, TGREEN], [11, 36, TBLUE], [14, 39, TRED]]) {
      g.row(y, 35, 43, C.steel);
      g.rect(a, y - 1, a + 1, y + 1, b);
    }
    g.rect(41, 13, 42, 15, TRED);
    const path = curve(r ? [[36, 8], [30, 13], [24, 12], [18, 7], [13, -1], [7, -6]] : [[36, 8], [30, 13], [24, 10], [18, 14], [12, 10], [6, 13]], 10);
    const beads = [];
    let acc = 3;
    for (let i = 1; i < path.length; i++) {
      acc += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      if (acc >= 5) {
        beads.push([Math.round(path[i][0]), Math.round(path[i][1])]);
        acc = 0;
      }
    }
    g.limb(path, C.steel, 1); // the wire they are threaded on
    beads.forEach(([x, y], i) => {
      if (r && y < 9) {
        g.limb([[x - 2, y], [x - 5, y + 1], [x - 6, y + 4]], C.iron, 1); // the legs that are off the floor
        g.limb([[x + 2, y + 1], [x + 4, y + 4]], C.ironDark, 1);
      } else {
        g.limb([[x - 1, y + 2], [x - 3, y + 4], [x - 2, 18]], C.iron, 1);
        g.limb([[x + 1, y + 2], [x + 2, 18]], C.ironDark, 1);
      }
    });
    beads.forEach(([x, y], i) => g.ball(x - 2, y - 2, x + 2, y + 2, bc[i % bc.length]));
    const [hx, hy] = beads[beads.length - 1];
    g.ball(hx - 3, hy - 3, hx + 3, hy + 3, C.woodPale); // the head: the knob of the frame
    g.pts([[hx - 2, hy - 1], [hx + 1, hy - 1]], r ? REDEYE : YEL);
    if (r) {
      g.limb([[hx - 3, hy - 1], [hx - 7, hy - 3], [hx - 9, hy]], W, 2); // jaws of split wood
      g.limb([[hx - 2, hy + 2], [hx - 5, hy + 5], [hx - 9, hy + 4]], W, 2);
      g.rect(hx - 4, hy + 1, hx - 1, hy + 2, MOUTH);
      g.pts([[hx - 4, hy + 1], [hx - 2, hy + 1]], TOOTH);
    } else {
      g.limb([[hx - 3, hy], [hx - 5, hy + 1], [hx - 5, hy + 3]], W, 1);
      g.limb([[hx - 2, hy + 2], [hx - 3, hy + 4]], W, 1);
    }
  });

  /* ---------- small things of the toy shelf ---------- */
  mk('piggy-bank-teeth', 'piggy bank with teeth in the coin slot china pig money box coins bites fingers vermin small', (g, r) => {
    const PK = hex('#c49a9c'),
      PD = dark(PK);
    g.rect(4, 9, 5, 11, PD); // legs
    g.rect(9, 9, 10, 11, PD);
    g.rect(2, 9, 3, 11, PK);
    g.rect(11, 9, 12, 11, PK);
    g.ball(1, 2, 14, 10, PK);
    g.rect(-1, 5, 1, 7, PK); // snout
    g.set(-1, 6, K);
    g.pts([[15, 5], [16, 4], [16, 6]], PK); // tail
    g.pts([[9, 6], [11, 6], [10, 5], [10, 7]], ROSE); // a painted flower
    g.set(10, 6, BUTTER);
    if (r) {
      g.rect(3, 0, 13, 3, MOUTH); // the slot goes from end to end
      g.poly([[3, -4], [12, -4], [14, -1], [2, -1]], PK); // and the back lifts like a lid
      g.row(-4, 3, 12, lite(PK));
      g.poly([[4, -4], [5, -7], [7, -4]], PD);
      g.teeth(3, 13, 0, 1, TOOTH, 2, false);
      g.teeth(4, 13, 3, -1, TOOTH, 2, false);
      g.rect(7, 2, 9, 2, C.gold); // a coin on its tongue
      g.set(3, 5, REDEYE);
    } else {
      g.poly([[3, 2], [4, -1], [6, 2]], PD); // ear
      g.row(2, 7, 11, K); // the slot
      g.pts([[8, 2], [10, 2]], TOOTH);
      g.rect(12, 0, 13, 2, C.gold); // a coin, not quite swallowed
      g.set(3, 5, K);
    }
  });

  mk('glove-puppet-walker', 'glove puppet that walks on its own fingers hand puppet wooden head cloth body nobody inside vermin small', (g, r) => {
    const CL = hex('#7a5a6e'),
      WH = C.woodPale,
      SK = PALE,
      v = g.at(0, r ? -5 : 0);
    if (r) for (const [a, b, c] of [[2, -2, -3], [4, 2, 1], [6, 6, 6], [7, 10, 11], [9, 14, 15]]) g.limb([[a, 11], [b, 13], [c, 18]], SK, 1); // five fingers under the hem
    else for (const x of [1, 3, 6, 8, 10]) g.col(x, 17, 18, SK);
    v.poly([[3, 8], [8, 8], [11, 16], [0, 16]], CL); // the empty body
    v.col(3, 9, 16, lite(CL));
    v.pts([[5, 11], [7, 13], [4, 14], [8, 10]], BUTTER);
    v.row(16, 0, 11, dark(CL));
    v.rect(-1, 9, 2, 10, CL); // sleeves that hold nothing
    v.rect(9, 9, 12, 10, dark(CL));
    v.ball(2, 0, 9, 7, WH); // a wooden head
    v.set(1, 4, WH); // and nose
    v.poly([[3, 0], [8, 0], [10, -4]], TRED); // its cap
    v.set(11, -4, BUTTER);
    if (r) {
      v.rect(-2, 6, -1, 8, CL);
      v.rect(12, 6, 13, 8, dark(CL));
      v.rect(3, 5, 8, 7, MOUTH); // the jaw is hinged
      v.teeth(3, 8, 5, 1, TOOTH, 1, false);
      v.pts([[4, 3], [7, 3]], REDEYE);
    } else {
      v.pts([[4, 3], [7, 3]], K);
      v.row(5, 4, 7, TRED);
      v.pts([[3, 4], [8, 4]], TRED);
    }
  });

  /* ---------- the marionette ---------- */
  mk('marionette-unheld', 'marionette with nobody holding the strings string puppet wooden doll hanging control cross dances by itself jaw monster large tall', (g, r) => {
    const WD = C.woodPale,
      JK = hex('#6a3a40'),
      ST = C.ash;
    const seg = (pts, col) => {
      g.limb(pts, col, 2);
      for (const [x, y] of pts.slice(1, -1)) g.rect(x, y, x + 1, y + 1, C.iron); // the pegs of its joints
    };
    if (r) {
      g.line(1, -2, 23, 6, C.wood); // the cross tips, and every string goes tight
      g.line(1, -1, 23, 7, C.woodDark);
      g.rect(11, 0, 13, 4, C.wood);
      g.line(2, 0, -3, 12, ST);
      g.line(12, 4, 9, 9, ST);
      g.line(22, 7, 25, 14, ST);
      g.line(17, 5, 21, 33, ST);
      seg([[8, 21], [3, 20], [-3, 13]], JK);
      seg([[15, 21], [20, 22], [25, 15]], dark(JK));
      g.hand(-4, 11, 'u', WD, 3);
      g.hand(25, 13, 'u', WD, 3);
      seg([[9, 32], [4, 38], [5, 44]], WD);
      seg([[13, 32], [20, 34], [24, 41]], dark(WD));
      g.rect(2, 44, 6, 45, C.black);
      g.rect(23, 42, 27, 43, C.black);
    } else {
      g.rect(2, 1, 22, 2, C.wood); // the cross it hangs from; no hand holds it
      g.row(1, 2, 22, C.woodLight);
      g.rect(11, 0, 13, 3, C.wood);
      g.line(3, 3, 3, 23, ST);
      g.line(12, 4, 12, 10, ST);
      g.line(21, 3, 21, 23, ST);
      seg([[8, 21], [5, 28], [3, 24]], JK); // wrists up, elbows down
      seg([[15, 21], [18, 28], [21, 24]], dark(JK));
      g.rect(2, 22, 4, 24, WD);
      g.rect(20, 22, 22, 24, WD);
      seg([[9, 32], [8, 38], [9, 43]], WD);
      seg([[13, 32], [15, 38], [14, 43]], dark(WD));
      g.rect(7, 44, 10, 45, C.black);
      g.rect(13, 44, 17, 45, C.black);
    }
    g.rect(8, 20, 15, 29, JK); // a painted jacket
    g.col(8, 20, 29, lite(JK));
    g.pts([[11, 22], [11, 25], [11, 28]], C.gold);
    g.rect(9, 30, 14, 32, WD);
    g.rect(11, 18, 12, 19, C.iron);
    const h = g.at(r ? -2 : 1, r ? -3 : 0);
    h.ball(7, 10, 15, 18, WD); // the head
    h.rect(8, 12, 9, 13, C.white);
    h.rect(12, 12, 13, 13, C.white);
    h.pts([[8, 13], [12, 13]], r ? REDEYE : K);
    h.pts([[7, 15], [14, 15]], ROSE);
    if (r) {
      h.rect(9, 16, 13, 19, MOUTH); // the jaw drops on its wire
      h.rect(9, 20, 13, 21, WD);
      h.teeth(9, 13, 16, 1, TOOTH, 2, false);
      h.pts([[8, 17], [14, 17], [8, 19], [14, 19]], C.iron);
    } else {
      h.row(16, 9, 12, TRED);
      h.pts([[9, 17], [12, 17]], dark(WD)); // the lines of the jaw
    }
  });

  /* ---------- the nanny ---------- */
  mk('nanny-faceless', 'nanny in black without a face nursemaid governess apron cap blank face long neck opens long fingers woman monster large tall', (g, r) => {
    const BK = hex('#2e2a38'),
      SK = PALE,
      hx = r ? -5 : 0,
      hy = r ? -9 : -2;
    g.poly([[4, 30], [11, 30], [15, 45], [0, 45]], BK); // the skirt, to the floor
    g.col(2, 38, 45, lite(BK));
    g.man({ head: false, skin: SK, top: BK, robe: BK, apron: C.white, shoe: false, tl: 14, ll: 20, arms: r ? 'none' : 'hold' });
    g.row(45, 0, 15, dark(BK));
    g.row(41, 4, 11, dark(C.white));
    g.rect(6, 12, 9, 12, C.white); // the collar
    if (r) {
      g.worm([[7, 12], [7, 6], [3, 1], [1, -1]], 1.3, 1.3, SK); // the neck goes up and over
      g.arm([[3, 14], [-4, 22], [-8, 33]], BK, 2, 'd', SK, 3);
      g.arm([[12, 14], [18, 23], [19, 35]], BK, 2, 'd', SK, 3);
    } else g.rect(7, 8, 8, 11, SK);
    g.face(4 + hx, 3 + hy, SK, 'none');
    g.set(8 + hx, 7 + hy, SK); // nothing on it at all
    const h = g.at(hx, hy);
    h.row(2, 5, 10, HAIR);
    h.row(3, 4, 11, HAIR);
    h.pts([[4, 4], [11, 4], [4, 5]], HAIR);
    h.rect(5, 0, 10, 1, C.white); // her cap
    h.row(2, 4, 11, C.white);
    h.pts([[12, 3], [13, 4], [12, 5]], C.white);
    if (r) {
      h.rect(7, 5, 8, 11, MOUTH); // then it opens, top to bottom
      h.pts([[7, 5], [8, 7], [7, 9], [8, 11], [7, 7], [8, 9]], TOOTH);
      h.pts([[6, 6], [9, 8], [6, 10]], dark(SK));
    }
  });

  /* ---------- the rocking horse ---------- */
  mk('rocking-horse-many-legs', 'rocking horse with a horse skull and too many legs long body nursery toy on rockers bone head mane rears monster large long', (g, r) => {
    const HB = hex('#9a9a94'),
      BN = C.bone,
      RK = hex('#8a3a34');
    const skull = (sx, sy, open) => {
      g.rect(sx, sy, sx + 6, sy + 5, BN);
      g.poly([[sx + 1, sy + 1], [sx - 7, sy + 4], [sx - 7, sy + 7], [sx + 3, sy + 6]], BN);
      g.row(sy, sx + 1, sx + 5, lite(BN));
      g.rect(sx + 2, sy + 2, sx + 3, sy + 3, K); // the socket
      if (open) g.set(sx + 2, sy + 3, REDEYE);
      g.set(sx - 6, sy + 5, K);
      for (let x = sx - 6; x <= sx; x += 2) g.set(x, sy + 7, K); // teeth
      if (open) {
        g.limb([[sx + 4, sy + 6], [sx - 1, sy + 11], [sx - 5, sy + 12]], dark(BN), 2);
        for (let x = sx - 5; x <= sx - 1; x += 2) g.set(x, sy + 11 - (x > sx - 3 ? 1 : 0), TOOTH);
      } else g.row(sy + 8, sx - 5, sx + 4, dark(BN));
      g.rect(sx + 7, sy + 2, sx + 8, sy + 3, C.wood); // the handle through it
    };
    for (let x = 2; x <= 40; x++) {
      const y = Math.round(25 - 4 * ((x - 21) / 19) ** 2 * (r ? (x < 21 ? 0.2 : 2) : 1));
      g.rect(x, y, x, y + 1, RK); // the rocker
      g.set(x, y, lite(RK));
    }
    if (r) {
      for (const x of [24, 28, 33, 37]) g.limb([[x, 12], [x + 1, 19], [x, 24]], x % 2 ? dark(HB) : HB, 2); // the hind legs stay on
      g.limb([[19, 9], [14, 14], [16, 20]], dark(HB), 2); // the front ones come off and reach
      g.limb([[16, 6], [9, 10], [8, 17]], HB, 2);
      g.limb([[13, 2], [6, 5], [2, 11]], HB, 2);
      g.limb([[21, 11], [20, 17], [23, 22]], HB, 2);
      for (const [x, y] of [[15, 20], [7, 17], [1, 11], [22, 22]]) g.rect(x, y, x + 2, y + 1, K);
      g.worm([[38, 10], [28, 9], [19, 6], [12, -1], [9, -7]], 3.6, 2.6, HB);
      g.strands(10, 16, -6, 7, HAIR, 4, 0.3); // what is left of the mane
      skull(3, -14, true);
      g.worm([[40, 9], [44, 6], [45, 14]], 1.4, 0.8, HAIR);
    } else {
      for (const x of [9, 14, 19, 24, 29, 34]) {
        g.limb([[x, 14], [x + (x < 21 ? -1 : 1), 24]], x % 2 ? dark(HB) : HB, 2);
        g.rect(x + (x < 21 ? -2 : 0), 23, x + (x < 21 ? 0 : 2), 23, K);
      }
      g.worm([[36, 11], [22, 11], [11, 10], [8, 4]], 3.6, 2.6, HB);
      g.strands(9, 13, 3, 6, HAIR, 4, 0.3);
      skull(4, -3, false);
      g.worm([[38, 10], [41, 12], [41, 19]], 1.4, 0.8, HAIR); // a tail of real hair
    }
    g.speckle(8, -2, 42, 15, lite(HB), 9, 5); // dapples
    const sx = r ? 25 : 18,
      sy = r ? 5 : 7;
    g.rect(sx, sy, sx + 7, sy + 2, RK); // a saddle nobody should sit in
    g.row(sy, sx, sx + 7, lite(RK));
    g.col(sx + 3, sy + 3, sy + 6, C.brass);
  });

  /* ---------- the paper chain ---------- */
  mk('paper-chain-people', 'paper chain people cut out paper dolls hand in hand row of figures newspaper scissors walking flat ghosts large long', (g, r) => {
    const PA = C.paper,
      PB = mix(C.paper, 0.84);
    const N = 5,
      dy = (i) => (r && i % 2 ? -4 : 0);
    for (let i = 0; i < N - 1; i++) for (const k of [0, 1]) g.line(i * 9 + 4, 7 + dy(i) + k, i * 9 + 13, 7 + dy(i + 1) + k, i % 2 ? PA : PB); // hand in hand
    for (let i = 0; i < N; i++) {
      const v = g.at(i * 9, dy(i)),
        c = i % 2 ? PB : PA,
        f = 19 - dy(i);
      v.oval(2, 0, 6, 4, c);
      v.rect(4, 5, 4, 6, c);
      v.poly([[3, 6], [5, 6], [7, 13], [1, 13]], c);
      v.rect(2, 14, 3, f, c);
      v.rect(5, 14, 6, f, c);
      v.set(1, f, c);
      v.set(7, f, c);
      for (let y = 8; y < 13; y += 2) v.row(y, 3, 5, C.ash); // print
      v.pts([[3, 2], [5, 2]], K); // two holes for eyes
      if (r) {
        v.pts([[3, 4], [4, 3], [5, 4]], K);
        v.set(3, 2, i === 0 ? REDEYE : K);
      }
    }
    if (r) {
      g.arm([[4, 7], [-2, 3], [-7, 6]], PA, 2, 'l', PA, 3); // the one at the end lets go
      g.arm([[40, 7], [44, 2], [45, -3]], PA, 2, 'u', PA, 3);
    } else {
      g.rect(0, 7, 3, 8, PA);
      g.rect(41, 7, 44, 8, PA);
    }
  });

  mk('marble-eyes', 'marbles that are eyes glass marbles cats eye eyeballs rolling scatter look at you swarm vermin small', (g, r) => {
    const cols = [C.glass, hex('#a07e2c'), hex('#7a8a6a'), C.glassLight, hex('#8a5a6a')];
    if (r) {
      [[2, 14], [8, 14], [14, 14], [5, 9], [11, 9], [8, 4]].forEach(([x, y], i) => {
        if (i < 3) g.worm([[x + 2, y + 1], [x + 6 + i, y + 2], [x + 9 + i * 2, y + 1]], 0.7, 0.5, RAW); // each trails its thread
        g.orb(x, y, 2, [-1, 0], cols[i % 5]);
      });
    } else {
      [[2, 3], [9, 3], [16, 3], [24, 3]].forEach(([x, y], i) => {
        if (i === 1) return g.orb(x, y, 2, [-1, 0], cols[1]); // one of them looks back
        g.ball(x - 2, y - 2, x + 2, y + 2, cols[i]);
        g.pts([[x - 1, y], [x, y], [x + 1, y - 1]], i % 2 ? TRED : BUTTER);
      });
    }
  });

  /* ---------- the sheep one counts ---------- */
  Object.assign(FONT, { 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001' });
  mk('counting-sheep-chain', 'counting sheep grown into one chain of sheep jumping the fence numbers too many legs heads in the wool bedtime animal monster large long', (g, r) => {
    const WO = hex('#cfc8b4'),
      FC = hex('#2e2a32'),
      at = r ? [[9, 8], [18, 17], [29, 10], [39, 18]] : [[8, 19], [18, 9], [29, 8], [39, 17]];
    g.rect(22, 18, 23, 27, C.wood); // the fence
    g.rect(31, 18, 32, 27, C.woodDark);
    if (r) {
      g.line(24, 21, 30, 25, C.woodLight); // which it has broken
      g.line(33, 24, 37, 26, C.woodLight);
    } else {
      g.rect(19, 20, 35, 21, C.woodLight);
      g.rect(19, 24, 35, 25, C.wood);
    }
    const head = (x, y, big) => {
      g.rect(x, y, x + (big ? 4 : 3), y + (big ? 6 : 5), FC);
      g.pts([[x + (big ? 5 : 4), y], [x + (big ? 6 : 5), y + 1]], FC); // ear
      g.pts([[x, y + 2], [x + 3, y + 2]], r ? YEL : C.white);
      if (r) {
        g.rect(x, y + 4, x + (big ? 4 : 3), y + (big ? 8 : 5), MOUTH);
        g.row(y + 4, x, x + (big ? 4 : 3), TOOTH); // a person's teeth
        if (big) {
          g.rect(x, y + 9, x + 4, y + 10, FC);
          g.pts([[x, y + 8], [x + 2, y + 8], [x + 4, y + 8]], TOOTH);
        }
      }
    };
    at.forEach(([x, y], i) => {
      for (const a of [-4, 0, 4]) {
        if (y > 14) g.limb([[x + a, y + 3], [x + a + (i === 3 ? 2 : -1), 27]], FC, 1);
        else if (r && i === 0) g.limb([[x + a, y + 3], [x + a - 3, y + 8], [x + a - 6, y + 9 + (a ? 2 : 0)]], FC, 1); // the front of it paws the air
        else g.limb([[x + a, y + 3], [x + a + (a ? 0 : -1), y + (a ? 8 : 9)]], FC, 1);
      }
    });
    at.forEach(([x, y], i) => {
      g.ball(x - 6, y - 4, x + 6, y + 4, WO);
      for (const [a, b] of [[-5, -4], [-1, -5], [3, -5], [6, -2], [-6, 1], [5, 3]]) g.set(x + a, y + b, WO); // curls
      g.speckle(x - 6, y - 4, x + 6, y + 4, dark(WO), 7, i + 2);
      letter(g, String(i + 1), x - 1, y - 2, hex('#5a5560')); // each has its number
    });
    if (r) {
      at.slice(1).forEach(([x, y]) => head(x - 8, y - 6, false)); // now each has its head
      head(-2, 2, true);
    } else head(-1, 16, false);
  });

  /* ---------- the height chart ---------- */
  mk('height-chart-giraffe', 'height chart giraffe measuring chart on the wall paper giraffe ruler marks long neck bends down tongue flat animal monster large tall', (g, r) => {
    const Y = BUTTER,
      BR = hex('#8a5a34'),
      INK = hex('#4a3a2a');
    for (const x of [3, 6, 9, 12]) g.rect(x, 38, x + 1, 45, x % 2 ? Y : dark(Y)); // legs
    for (const x of [3, 6, 9, 12]) g.rect(x, 44, x + 1, 45, INK);
    g.ball(2, 30, 14, 39, Y);
    g.limb([[14, 33], [16, 36], [16, 40]], Y, 1); // tail
    g.set(16, 41, INK);
    const path = curve(r ? [[8, 31], [9, 19], [6, 7], [-1, 0], [-8, 2], [-11, 9]] : [[8, 31], [8, 20], [8, 8]], 8);
    g.tube(path, 2.6, 2.2, Y, dark(Y));
    for (let i = 3; i < path.length; i += 3) {
      const [x, y] = path[i];
      g.set(x - 2, y, INK); // the marks of the measure
      if (i % 9 === 3) g.set(x - 1, y, INK);
      if (i % 4 === 1) g.rect(x, y, x + 1, y + 1, BR);
    }
    for (const [x, y] of [[4, 32], [8, 34], [11, 31], [6, 36], [12, 36]]) g.rect(x, y, x + 1, y + 1, BR);
    if (r) {
      g.poly([[-13, 7], [-8, 7], [-7, 12], [-9, 17], [-14, 19], [-15, 14]], Y); // the head comes down off the wall
      g.pts([[-8, 6], [-6, 5], [-11, 6], [-12, 5]], BR); // horns
      g.rect(-12, 10, -10, 12, C.white);
      g.set(-11, 11, REDEYE);
      g.rect(-14, 16, -10, 18, MOUTH);
      g.row(16, -14, -10, TOOTH);
      g.worm([[-12, 18], [-13, 23], [-10, 28], [-11, 31]], 1, 0.7, hex('#4a3a52')); // and the tongue
      g.pts([[13, 24], [14, 24], [15, 24], [13, 17], [14, 17], [13, 11], [14, 11], [15, 11]], TRED); // somebody was measured against it
    } else {
      g.poly([[6, 1], [11, 1], [11, 8], [5, 8], [0, 7], [0, 5]], Y);
      g.pts([[8, 0], [8, -1], [10, 0], [10, -1]], Y);
      g.pts([[8, -2], [10, -2]], BR);
      g.set(12, 2, Y); // ear
      g.set(7, 3, INK);
      g.pts([[1, 7], [2, 7], [3, 6]], INK); // a painted smile
      g.pts([[12, 26], [13, 26], [14, 26], [12, 21], [13, 21], [12, 17], [13, 17], [14, 17]], TRED); // pencil marks, each a little higher
    }
  });

  /* ---------- the tin soldier ---------- */
  mk('tin-soldier-key', 'tin soldier with a key in his back wind up clockwork toy soldier bayonet rifle red coat tall hat painted face monster', (g, r) => {
    const RD = hex('#8f3a36'),
      NV = C.navy,
      TN = hex('#c9a58c'),
      lx = r ? -3 : 0;
    g.rect(1, 25, 13, 26, TGREEN); // the stand he was cast on
    g.row(25, 1, 13, lite(TGREEN));
    g.rect(8, 16, 10, 24, NV);
    g.rect(8, 23, 11, 24, C.black);
    if (r) g.limb([[5, 16], [1, 20], [0, 26]], NV, 2); // one foot comes off it
    else g.rect(4, 16, 6, 24, NV);
    g.rect(3 + lx, r ? 25 : 23, 6 + lx, r ? 26 : 24, C.black);
    g.rect(3, 9, 11, 16, RD); // the tunic
    g.col(3, 9, 16, lite(RD));
    g.line(4, 9, 10, 15, C.white);
    g.line(10, 9, 4, 15, C.white);
    g.row(16, 3, 11, C.black);
    g.set(7, 16, C.gold);
    g.rect(12, 11, 14, 12, C.brass); // the key
    if (r) {
      g.rect(15, 11, 18, 12, C.brass); // turning
      g.pts([[16, 8], [18, 9], [16, 15], [18, 14]], C.ghost);
    } else {
      g.rect(15, 8, 17, 15, C.brass);
      g.rect(16, 10, 16, 13, K);
    }
    g.rect(5, 4, 10, 8, TN); // the head
    g.rect(4, -3, 11, 3, C.black); // and the tall hat
    g.col(4, -3, 3, hex('#3a3642'));
    g.rect(7, 0, 8, 2, C.gold);
    g.pts([[6, 6], [9, 6]], r ? REDEYE : K);
    g.pts([[5, 7], [10, 7]], ROSE);
    if (r) {
      g.rect(6, 8, 9, 10, MOUTH); // the painted mouth comes open
      g.rect(6, 11, 9, 11, TN);
      g.pts([[6, 8], [8, 8]], TOOTH);
      g.limb([[4, 10], [0, 13], [-3, 12]], RD, 2);
      g.limb([[11, 10], [8, 15], [3, 15]], dark(RD), 2);
      g.line(8, 16, -4, 12, C.wood); // he levels it
      g.line(8, 17, -3, 13, C.woodDark);
      g.line(-5, 12, -12, 10, C.steel);
      g.line(-5, 11, -9, 10, C.steel);
    } else {
      g.row(8, 6, 9, hex('#5a3a2a')); // a moustache
      g.rect(1, 9, 2, 16, RD);
      g.rect(1, 15, 2, 16, TN);
      g.rect(12, 9, 12, 10, RD);
      g.rect(0, 5, 0, 22, C.wood); // rifle at his side
      g.rect(0, -1, 0, 4, C.iron);
      g.rect(0, -7, 0, -2, C.steel);
    }
  });

  /* ---------- the nesting doll ---------- */
  mk('nesting-doll-jaws', 'nesting doll that opens and opens wooden doll inside doll painted stacking halves teeth on every rim smaller and worse monster', (g, r) => {
    const SC = hex('#8f3a36'),
      BD = hex('#5a6a4a'),
      FA = hex('#d6c2a6');
    const lower = (x0, x1, y0, y1, c) => {
      g.rect(x0, y0, x1, y1, c);
      g.col(x0, y0, y1, lite(c));
      g.row(y0, x0, x1, dark(c));
      g.clear(x0, y1);
      g.clear(x1, y1);
    };
    const upper = (v, w, c) => {
      v.ball(1, 0, w - 2, 8, c); // the head half, in its scarf
      v.rect(0, 6, w - 1, 10, c);
      v.col(0, 6, 10, lite(c));
      v.oval(2, 2, w - 4, 7, FA);
      v.pts([[3, 4], [w - 6, 4]], K);
      v.row(6, 4, w - 6, TRED);
    };
    if (r) {
      lower(0, 11, 16, 24, BD); // each lower half holds a smaller doll
      g.pts([[3, 20], [5, 19], [7, 20], [5, 21]], BUTTER);
      lower(1, 10, 8, 15, SC);
      lower(2, 9, 1, 7, hex('#4a5a7a'));
      lower(3, 8, -5, 0, BUTTER);
      for (const [x0, x1, y] of [[0, 11, 16], [1, 10, 8], [2, 9, 1], [3, 8, -5]]) {
        g.row(y, x0 + 1, x1 - 1, MOUTH);
        for (let x = x0 + 1; x < x1; x += 2) g.set(x, y, TOOTH); // and has teeth round its rim
      }
      g.ball(4, -10, 7, -6, DEAD); // the last of them is not made of wood
      g.set(5, -8, REDEYE);
      g.limb([[4, -7], [1, -9], [0, -13]], DEAD, 1);
      g.limb([[7, -7], [10, -9], [11, -13]], DEAD, 1);
      upper(g.at(14, 14), 12, SC); // the tops lie where they fell
      upper(g.at(-11, 17), 9, hex('#4a5a7a').map((v) => v));
    } else {
      upper(g.at(0, 0), 12, SC);
      lower(0, 11, 11, 24, BD);
      g.rect(1, 10, 10, 11, K); // not quite closed
      g.pts([[4, 10], [7, 10]], YEL);
      g.rect(3, 13, 8, 22, C.cream); // her apron
      g.pts([[5, 16], [4, 17], [6, 17], [5, 18]], ROSE);
      g.set(5, 17, BUTTER);
    }
  });

  mk('soother-leeches', 'soother leeches babies dummies pacifiers crawling slugs round mouth of teeth behind the shield swarm vermin small', (g, r) => {
    const SL = hex('#4a4250'),
      UN = hex('#8a7a86');
    [[0, 0, ROSE], [19, 1, SKY]].forEach(([ox, oy, c], i) => {
      const v = g.at(ox, oy);
      if (r) {
        v.worm([[15, 6], [10, 6], [7, 3], [6, -2]], 1.3, 2.2, SL, UN); // it lifts its head
        for (let x = 10; x < 15; x += 2) v.set(x, 5, dark(SL));
        v.rect(3, -4, 5, -1, MOUTH); // a round mouth, teeth all the way round
        v.pts([[3, -4], [5, -4], [3, -1], [5, -1], [4, -5], [4, 0], [2, -3], [2, -2]], TOOTH);
        v.set(4, -2, GUM);
        v.rect(1, 5, 2, 7, c); // the soother lies where it fell
        v.rect(0, 7, 5, 7, c);
        v.pts([[3, 5], [4, 4], [5, 5], [4, 6]], C.white);
      } else {
        v.worm([[15, 6], [11, 5], [7, 5]], 1.2, 2.2, SL, UN);
        for (let x = 9; x < 15; x += 2) v.set(x, 4, dark(SL));
        v.rect(3, 1, 4, 7, c); // the shield
        v.rect(4, 0, 4, 7, c);
        v.col(3, 1, 6, lite(c));
        v.frame(0, 2, 2, 5, C.white); // and its ring
      }
    });
  });

  /* ---------- the teddy bear ---------- */
  mk('teddy-seam-mouth', 'teddy bear split along its seam mouth in the belly teeth stuffing soft toy one button eye hanging plush bear monster', (g, r) => {
    const F = hex('#8a6a48'),
      FL = hex('#b89a70');
    g.ball(0, 20, 6, 25, F); // the feet
    g.ball(11, 20, 17, 25, F);
    g.rect(2, 22, 3, 24, FL);
    g.rect(14, 22, 15, 24, FL);
    g.ball(2, 10, 15, 23, F); // the body
    if (r) {
      g.oval(5, 11, 12, 22, MOUTH); // the seam has come open from top to bottom
      for (let y = 13; y <= 20; y += 2) {
        g.rect(5, y, y % 4 === 1 ? 7 : 6, y, TOOTH);
        g.rect(y % 4 === 1 ? 11 : 10, y, 12, y, TOOTH);
      }
      g.rect(8, 15, 9, 20, GUM);
      g.set(8, 15, lite(GUM));
      g.pts([[6, 11], [11, 11], [5, 23], [12, 22], [8, 24], [9, 25]], C.white); // stuffing
      g.worm([[3, 12], [-2, 9], [-4, 4]], 1.8, 1.6, F); // the arms go up
      g.worm([[14, 12], [19, 9], [21, 4]], 1.8, 1.6, F);
      g.pts([[-5, 3], [-4, 2], [21, 2], [22, 3]], FL);
    } else {
      g.stitch(8, 12, 8, 22, K);
      g.pts([[9, 16], [10, 17], [9, 18]], C.white); // a little stuffing shows
      g.set(8, 17, MOUTH);
      g.worm([[3, 12], [0, 15], [0, 19]], 1.8, 1.6, F);
      g.worm([[14, 12], [17, 15], [17, 19]], 1.8, 1.6, F);
    }
    const v = g.at(0, r ? -1 : 0);
    v.ball(2, 0, 6, 4, F); // ears
    v.ball(11, 0, 15, 4, F);
    v.pts([[4, 2], [13, 2]], FL);
    v.ball(3, 1, 14, 11, F); // the head
    v.oval(6, 6, 11, 10, FL);
    v.rect(8, 7, 9, 7, K);
    v.set(8, 9, dark(FL));
    v.rect(5, 4, 6, 5, K); // one button eye
    v.set(5, 4, r ? YEL : C.steel);
    v.set(11, 4, K); // the other hangs by its thread
    v.col(12, 5, r ? 8 : 6, C.cream);
    v.rect(12, r ? 9 : 7, 13, r ? 10 : 8, K);
    v.set(12, r ? 9 : 7, C.steel);
  });

  /* ---------- the jack-in-the-box ---------- */
  mk('jack-box-neck', 'jack in the box with a neck that never ends spring neck clown head grin pointed cap toy box crank gloves monster large tall', (g, r) => {
    g.box(0, 0, 13, 11, TRED);
    g.poly([[6, 2], [10, 6], [6, 10], [3, 6]], TYEL);
    g.poly([[6, 4], [8, 6], [6, 8], [5, 6]], TBLUE);
    g.rect(14, 5, 16, 6, C.steel); // the crank
    g.rect(16, 2, 17, 6, C.steel);
    g.rect(16, 0, 18, 1, C.woodLight);
    if (!r) {
      g.rect(-1, -3, 14, -2, TBLUE); // the lid, not quite down
      g.row(-3, -1, 14, lite(TBLUE));
      g.row(-1, 0, 13, K);
      g.pts([[3, -1], [6, -1]], YEL);
      g.pts([[10, -1], [12, -1], [10, 0], [12, 0]], C.white); // gloved fingers over the edge
      return;
    }
    g.row(0, 1, 12, K);
    g.rect(14, -13, 15, 0, TBLUE); // the lid thrown back
    g.col(14, -13, 0, lite(TBLUE));
    const path = curve([[7, 0], [11, -9], [4, -19], [3, -29]], 5); // the spring
    let prev = null;
    path.forEach(([x, y], i) => {
      const p = [x + (i % 2 ? 3 : -3), y];
      if (prev) {
        g.line(prev[0], prev[1], p[0], p[1], i % 2 ? C.steel : dark(C.steel));
        g.line(prev[0], prev[1] + 1, p[0], p[1] + 1, i % 2 ? lite(C.steel) : C.iron);
      }
      prev = p;
    });
    g.arm([[-2, -28], [-8, -25], [-11, -19]], TBLUE, 2, 'd', C.white, 3); // little arms under the ruff
    g.arm([[6, -28], [12, -26], [15, -20]], dark(TBLUE), 2, 'd', C.white, 3);
    for (let x = -4; x <= 8; x++) g.col(x, -30, x % 3 === 0 ? -27 : -28, x % 3 === 1 ? dark(TYEL) : TYEL); // the ruff
    g.face(-2, -39, C.white, 'grin', K);
    g.pts([[-1, -34], [4, -34]], ROSE);
    g.pts([[0, -36], [3, -36]], REDEYE);
    g.set(1, -35, TRED);
    g.poly([[-2, -39], [5, -39], [0, -47]], TBLUE); // the cap
    g.line(-2, -39, 0, -47, lite(TBLUE));
    g.row(-39, -2, 5, TYEL);
    g.rect(-1, -49, 0, -48, TYEL);
  });

  /* ---------- the music-box ballerina ---------- */
  mk('ballerina-spider', 'music box ballerina on spider legs dancer tutu jewellery box long thin legs hollow eyes clockwork toy monster', (g, r) => {
    const LEG = hex('#3a3040'),
      v = g.at(0, r ? -7 : 0);
    g.rect(1, 8, 12, 15, dark(LILAC)); // the lid stands open behind her
    g.rect(3, 9, 10, 13, SKY);
    g.line(4, 12, 6, 10, lite(SKY));
    g.box(0, 16, 13, 22, LILAC);
    g.set(6, 19, C.brass);
    g.rect(14, 18, 15, 19, C.brass);
    g.set(16, 17, C.brass);
    if (r) {
      g.row(16, 4, 9, K); // where she stood
      for (let i = 0; i < 3; i++) {
        g.limb([[4, 2 + i], [-3 - i * 5, -9 + i * 4], [-6 - i * 7, 22]], LEG, 2);
        g.limb([[9, 2 + i], [16 + i * 5, -9 + i * 4], [19 + i * 7, 22]], dark(LEG), 2);
      }
    }
    v.rect(6, 11, 7, 15, PALE); // her own legs
    v.set(7, 15, r ? PALE : null);
    v.row(7, 3, 10, C.white); // the tutu
    v.rect(1, 8, 12, 9, C.white);
    v.row(10, 3, 10, dark(C.white));
    v.pts([[1, 9], [4, 9], [7, 9], [10, 9]], dark(C.white));
    v.rect(5, 3, 8, 6, ROSE); // bodice
    v.col(5, 3, 6, lite(ROSE));
    v.ball(5, -3, 8, 2, PALE); // head
    v.row(-3, 5, 8, HAIR);
    v.rect(6, -5, 7, -4, HAIR);
    if (r) {
      v.pts([[5, -1], [7, -1]], K);
      v.set(5, -1, YEL);
      v.rect(6, 1, 7, 1, K);
      v.arm([[4, 3], [0, 1], [-3, 4]], PALE, 1, 'l', PALE, 2);
      v.arm([[9, 3], [13, 1], [15, 4]], PALE, 1, 'r', PALE, 2);
    } else {
      v.pts([[5, -1], [7, -1]], dark(PALE));
      v.limb([[4, 3], [3, 0], [5, -6]], PALE, 1); // arms over her head
      v.limb([[9, 3], [10, 0], [8, -6]], PALE, 1);
    }
  });

  /* ---------- the dolls' heads ---------- */
  mk('doll-heads-crawling', 'cluster of doll heads crawling on little hands bald porcelain heads grown together cracked many eyes many mouths vermin small monster', (g, r) => {
    const v = g.at(0, r ? -5 : 0);
    const head = (x, y, c, i) => {
      v.ball(x, y, x + 6, y + 6, c);
      if (r) {
        v.rect(x + 1, y + 2, x + 2, y + 3, K);
        v.rect(x + 4, y + 2, x + 5, y + 3, K);
        v.set(x + (i % 2 ? 4 : 1), y + 3, i === 2 ? REDEYE : YEL);
        v.rect(x + 2, y + 5, x + 4, y + 5, MOUTH);
      } else {
        v.pts([[x + 1, y + 3], [x + 2, y + 3], [x + 4, y + 3], [x + 5, y + 3]], vd(c)); // asleep
        v.set(x + 3, y + 5, ROSE);
      }
    };
    if (r) {
      for (const [x, s] of [[2, -1], [7, -1], [12, 1], [17, 1]]) {
        g.limb([[x, 6], [x + s * 2, 8], [x + s * 2, 10]], PALE, 2); // the little arms it walks on
        g.rect(x + s * 2 - (s < 0 ? 2 : 0), 11, x + s * 2 + (s < 0 ? 1 : 3), 11, PALE);
        g.pts([[x + s * 2 - (s < 0 ? 2 : 0), 10], [x + s * 2 + (s < 0 ? 0 : 2), 10]], PALE);
      }
    } else {
      g.rect(1, 10, 3, 11, PALE); // small fists under it
      g.rect(15, 10, 17, 11, PALE);
      g.row(11, 5, 13, DARK);
    }
    head(4, -2, PLASTIC, 0);
    head(10, -3, PALE, 1);
    head(0, 3, PALE, 2);
    head(13, 3, PLASTIC, 3);
    head(6, 4, hex('#c9b8a8'), 4);
    v.line(10, 5, 8, 8, K); // a crack
    v.set(9, 4, K);
    v.pts([[6, -1], [14, -2]], HAIR); // a few hairs left
    v.pts([[5, -2], [15, -3]], HAIR);
  });

  /* ---------- the mobile over the cot ---------- */
  mk('eye-mobile', 'mobile of eyes that hangs over the cot nursery mobile eyeballs on threads wooden bars watching floats floating monster', (g, r) => {
    g.shadow(4, 20, 38);
    g.col(12, -6, r ? 1 : 2, C.cream); // the thread it hangs by, from nothing
    const bar = (x) => (r ? Math.round(5 - x * 0.22) : 3);
    for (let x = 0; x <= 24; x++) {
      g.set(x, bar(x), C.woodLight);
      g.set(x, bar(x) + 1, C.wood);
    }
    [[1, 9], [6, 15], [12, 10], [18, 17], [23, 8]].forEach(([x, len], i) => {
      const y0 = bar(x) + 2,
        ex = x - (r ? 1 + (i % 2) : 0),
        ey = y0 + len + 2;
      if (r) g.line(x, y0, ex, ey - 2, GUM);
      else g.col(x, y0, ey - 3, C.cream);
      if (r) {
        g.orb(ex, ey, i === 2 ? 3 : 2, [-1, 0], i === 2 ? REDEYE : i % 2 ? hex('#4a6a5a') : K);
        g.pts([[ex + 1, ey - 2], [ex + 2, ey + 1]], GUM);
      } else if (i === 2) g.orb(ex, ey, 2, [0, 1]);
      else {
        g.ball(ex - 2, ey - 2, ex + 2, ey + 2, i % 2 ? ROSE : BUTTER); // lids, shut
        g.row(ey + 1, ex - 1, ex + 1, K);
        g.pts([[ex - 2, ey], [ex + 2, ey]], K);
      }
    });
  });

  /* ---------- the one that comes for teeth ---------- */
  mk('tooth-taker', 'the wrong tooth fairy tooth taker small hunched thing with pincers pliers and a sack of teeth ragged moth wings necklace of teeth wide mouth demon monster', (g, r) => {
    const SK = ASHEN,
      RB = hex('#5a5068'),
      WG = hex('#b8b4a8'),
      SACK = hex('#9a8a68');
    if (r) {
      g.poly([[9, 9], [17, -5], [24, -3], [20, 7], [23, 13], [11, 13]], WG);
      g.line(9, 9, 22, -3, dark(WG));
      g.line(10, 10, 21, 11, dark(WG));
      g.poly([[6, 8], [2, -6], [-3, -4], [0, 5], [4, 11]], WG);
      g.line(6, 8, 0, -4, dark(WG));
      for (const [x, y] of [[23, 0], [22, 5], [22, 12], [-2, -1], [0, 4]]) g.clear(x, y); // moth-eaten
    } else {
      g.poly([[9, 8], [14, 6], [16, 19], [11, 17]], WG); // wings folded down its back
      g.line(10, 9, 14, 17, dark(WG));
    }
    g.ball(10, 14, 19, 24, SACK); // the sack
    g.row(14, 12, 15, dark(SACK));
    g.pts([[13, 13], [14, 12]], SACK);
    g.pts([[13, 19], [16, 21], [15, 17]], dark(SACK));
    g.poly([[4, 9], [10, 9], [12, 24], [2, 24]], RB); // its gown
    g.line(4, 9, 2, 24, lite(RB));
    g.col(8, 13, 24, dark(RB));
    for (const x of [3, 6, 10]) g.clear(x, 24);
    g.pts([[3, 25], [4, 25], [8, 25], [9, 25]], SK);
    g.ball(2, 0, 10, 9, SK); // a bald head too big for it
    g.pts([[3, 4], [8, 4]], K);
    g.pts([[4, 10], [6, 11], [8, 10], [10, 11]], TOOTH); // a string of teeth
    if (r) {
      g.maw(3, 6, 9, 9, {});
      g.pts([[3, 3], [8, 3]], YEL);
      g.limb([[5, 12], [-1, 11], [-5, 6]], SK, 2);
      g.line(-5, 5, -9, 0, C.steel); // the pliers, open
      g.line(-5, 5, -10, 5, C.steel);
      g.line(-4, 6, -2, 9, TRED);
      g.line(-4, 7, -5, 10, TRED);
      g.rect(-11, 1, -10, 3, TOOTH); // and what they are for
      g.set(-11, 4, TOOTH);
      g.limb([[9, 12], [13, 15], [12, 19]], SK, 2);
      g.rect(12, 13, 16, 14, MOUTH); // the sack has come open
      g.pts([[13, 13], [15, 13], [20, 25], [22, 24], [24, 25], [17, 25], [21, 21]], TOOTH);
    } else {
      g.row(7, 3, 9, K);
      g.pts([[4, 7], [6, 7], [8, 7]], TOOTH);
      g.limb([[5, 12], [2, 16], [1, 20]], SK, 2);
      g.line(1, 21, 0, 25, C.steel); // the pliers, shut
      g.line(2, 21, 2, 25, C.steel);
      g.pts([[1, 20], [2, 20]], TRED);
      g.limb([[9, 12], [12, 13], [13, 15]], SK, 2);
    }
  });

  /* ---------- the toy chest ---------- */
  mk('toy-chest-tongue', 'toy chest with a tongue toy box whose lid is a jaw teeth along the rim eyes in the dark long tongue with toys stuck to it furniture monster large long', (g, r) => {
    const B = MINT;
    g.box(0, 8, 29, 19, B);
    g.rect(1, 20, 3, 21, C.wood);
    g.rect(26, 20, 28, 21, C.woodDark);
    for (const x of [6, 22]) {
      g.col(x, 12, 16, BUTTER); // painted stars
      g.row(14, x - 2, x + 2, BUTTER);
    }
    g.rect(14, 9, 15, 12, C.brass);
    if (r) {
      g.poly([[0, 7], [29, 7], [31, -9], [2, -9]], dark(B)); // the lid goes up
      g.poly([[2, 6], [27, 6], [29, -7], [4, -7]], DARK);
      g.row(-9, 2, 31, B);
      g.teeth(4, 28, -7, 1);
      g.teeth(1, 28, 7, -1);
      g.eye(9, -2, 3, 2, 0, 1, K, YEL);
      g.eye(19, -2, 3, 2, 0, 1, K, YEL);
      g.worm([[15, 5], [10, 8], [3, 16], [-6, 19], [-14, 17]], 3, 1.8, ROSE, dark(ROSE)); // the tongue
      g.pts([[9, 8], [5, 13], [0, 17], [-7, 18]], lite(ROSE));
      g.box(-5, 15, -2, 18, TYEL); // what sticks to it
      g.ball(-12, 13, -9, 16, TBLUE);
      g.rect(3, 11, 4, 12, TRED);
    } else {
      g.box(-1, 3, 30, 6, B); // the lid, almost shut
      g.row(7, 0, 29, K);
      g.pts([[8, 7], [9, 7], [13, 7], [14, 7]], YEL);
      g.rect(21, 7, 22, 12, ROSE); // a bit of tongue, like a sock left hanging out
      g.set(21, 13, ROSE);
      g.pts([[25, 7], [27, 7]], TOOTH);
    }
  });

  /* ---------- the dolls' house ---------- */
  mk('dolls-house-walker', 'dolls house that walks on dolls legs toy house lit windows door is a mouth arms out of the windows eye in the gable furniture monster', (g, r) => {
    const v = g.at(0, r ? -10 : 0),
      WALL = hex('#b89a8a'),
      ROOF = hex('#5a4a5a');
    if (r) {
      for (const [x, k] of [[1, -2], [6, 1], [11, -1], [15, 2]]) {
        g.limb([[x, 12], [x + k, 16], [x, 21]], PALE, 2); // dolls' legs, jointed at the knee
        g.rect(x, 18, x + 1, 19, C.white);
        g.rect(x - 1, 20, x + 1, 21, K);
      }
    } else {
      g.rect(-2, 20, -1, 21, K); // little shoes show under it
      g.rect(18, 20, 19, 21, K);
      g.set(-2, 19, C.white);
      g.set(19, 19, C.white);
    }
    v.rect(0, 8, 17, 21, WALL);
    v.col(0, 8, 21, lite(WALL));
    v.row(14, 0, 17, dark(WALL));
    v.row(21, 0, 17, dark(WALL));
    v.poly([[-1, 8], [18, 8], [9, 0], [8, 0]], ROOF);
    v.line(-1, 8, 8, 0, lite(ROOF));
    v.rect(13, 0, 14, 4, TRED);
    for (const [x, y, lit] of [[2, 10, 1], [12, 10, 0], [2, 16, 0], [12, 16, 1]]) {
      v.frame(x - 1, y - 1, x + 3, y + 3, C.cream);
      v.rect(x, y, x + 2, y + 2, r || lit ? LAMP : DARK);
      if (!r && lit) v.rect(x + 1, y + 1, x + 1, y + 2, DARK); // somebody small stands at the window
    }
    v.rect(7, 16, 10, 21, r ? MOUTH : TBLUE);
    if (r) {
      v.pts([[7, 16], [9, 16], [8, 21], [10, 21], [7, 19], [10, 18]], TOOTH);
      v.rect(8, 19, 9, 20, GUM);
      v.orb(8, 5, 1, [0, 0], REDEYE);
      v.arm([[2, 11], [-3, 9], [-6, 13]], PALE, 2, 'l', PALE, 2);
      v.arm([[14, 11], [20, 9], [22, 13]], PALE, 2, 'r', PALE, 2);
      v.arm([[2, 17], [-3, 18], [-5, 21]], PALE, 2, 'd', PALE, 2);
    } else {
      v.set(10, 19, C.brass);
      v.rect(8, 4, 9, 5, DARK);
    }
  });

  /* ---------- the toy train ---------- */
  mk('train-worm', 'toy train worm locomotive with carriages for segments little legs instead of wheels round mouth in the smokebox teeth clockwork centipede monster large long', (g, r) => {
    const LEG = hex('#3a3040'),
      FL = 11;
    const feet = (x, y) => {
      if (!r) return;
      g.limb([[x, y], [x - 2, (y + FL) >> 1], [x - 1, FL]], LEG, 2);
    };
    const car = (x, y, c) => {
      const v = g.at(x, y);
      feet(x + 2, y + 7);
      feet(x + 7, y + 7);
      v.box(0, 0, 8, 6, c);
      v.row(-1, -1, 9, dark(c));
      v.rect(1, 1, 2, 3, r ? LAMP : DARK);
      v.rect(4, 1, 5, 3, DARK);
      v.set(7, 2, DARK);
      v.rect(-2, 4, -1, 4, C.iron); // the coupling
      if (!r) {
        v.ball(0, 6, 3, 9, C.iron);
        v.ball(5, 6, 8, 9, C.iron);
        v.pts([[1, 7], [6, 7]], C.steel);
      }
    };
    car(38, r ? 0 : 0, TBLUE);
    car(27, r ? -1 : 0, TYEL);
    car(16, r ? -4 : 0, TRED);
    const ey = r ? -9 : 0,
      v = g.at(0, ey);
    if (r) g.line(14, -4, 15, 0, C.iron);
    feet(4, ey + 7);
    feet(8, ey + 7);
    feet(12, ey + 7);
    v.box(9, -4, 13, 6, TGREEN); // the cab
    v.rect(10, -2, 12, 0, r ? LAMP : DARK);
    v.row(-5, 8, 14, dark(TGREEN));
    v.box(1, 0, 9, 6, TGREEN); // the boiler
    v.col(4, 0, 6, C.brass);
    v.col(7, 0, 6, C.brass);
    v.rect(5, -2, 6, -1, C.brass);
    v.rect(2, -4, 3, -1, C.iron); // the funnel
    v.row(-5, 1, 4, C.iron);
    if (r) {
      v.oval(-4, -2, 2, 7, C.iron); // the smokebox door is a mouth
      v.oval(-3, -1, 1, 6, MOUTH);
      v.pts([[-2, -1], [0, -1], [-3, 1], [1, 1], [-3, 4], [1, 4], [-2, 6], [0, 6]], TOOTH);
      v.set(-1, 3, GUM);
      v.pts([[3, 1], [3, 4]], REDEYE);
      for (const [x, y, s] of [[1, -9, 2], [-2, -13, 3], [3, -17, 2]]) v.ball(x - s, y - s, x + s, y + s, GREY, lite(GREY), dark(GREY));
    } else {
      v.rect(0, 0, 1, 6, C.iron);
      v.set(0, 2, LAMP);
      v.ball(1, 6, 4, 9, C.iron);
      v.ball(6, 6, 9, 9, C.iron);
      v.ball(10, 5, 14, 9, C.iron);
      v.pts([[2, 7], [7, 7], [12, 7]], TRED);
      v.pts([[3, 10], [8, 10]], LEG); // something small under it that is not a wheel
    }
  });

  /* ---------- the balloon ---------- */
  mk('balloon-face', 'balloon with a face dragging a hand on its string old party balloon grin teeth severed pale hand walks on its fingers floats floating monster', (g, r) => {
    const B = hex('#a8544e');
    if (r) {
      g.shadow(-3, 9, 33);
      g.ball(-2, -4, 12, 13, B);
      g.pts([[1, -1], [2, -2], [1, 0]], lite(lite(B)));
      g.rect(1, 2, 3, 4, K);
      g.rect(7, 2, 9, 4, K);
      g.pts([[2, 3], [8, 3]], YEL);
      g.maw(0, 7, 10, 10, {});
      g.rect(4, 14, 6, 15, dark(B));
      g.line(5, 16, 1, 25, C.cream);
      g.rect(-1, 26, 1, 27, PALE); // the hand comes up off the floor
      g.hand(-3, 26, 'l', PALE, 3);
    } else {
      g.ball(0, 0, 10, 12, B);
      g.pts([[2, 2], [3, 1], [2, 3]], lite(lite(B)));
      g.pts([[3, 5], [7, 5]], dark(B));
      g.row(8, 3, 7, dark(B));
      g.pts([[2, 7], [8, 7]], dark(B));
      g.rect(4, 13, 6, 14, dark(B));
      g.line(5, 15, 7, 22, C.cream);
      g.line(7, 22, 4, 29, C.cream);
      g.rect(2, 30, 5, 31, PALE); // it walks on its fingers
      g.pts([[1, 32], [1, 33], [3, 32], [3, 33], [5, 32], [5, 33], [6, 31], [7, 32]], PALE);
      g.row(30, 2, 5, lite(PALE));
    }
  });

  /* ---------- dust under the bed ---------- */
  mk('dust-bunnies', 'dust bunnies with teeth balls of fluff and hair from under the bed grey lint swarm hopping small vermin monster', (g, r) => {
    const D = hex('#8c8892'),
      FL = 9;
    [[0, 3, 3], [10, 2, 0], [18, 3, 6], [29, 2, 1], [37, 3, 4]].forEach(([x, rad, hop], i) => {
      const cy = FL - rad - (r ? hop : 0),
        x1 = x + rad * 2;
      g.ball(x, cy - rad, x1, cy + rad, D);
      g.speckle(x, cy - rad, x1, cy + rad, dark(D), 4, i + 2);
      g.pts([[x - 1, cy - rad + 1], [x1 + 1, cy - 1], [x + rad + 1, cy - rad - 1], [x + rad - 1, cy - rad - 1], [x1 + 1, cy + rad - 1]], i % 2 ? D : lite(D)); // wisps and hairs
      if (r) {
        g.pts([[x + rad - 1, cy - 1], [x + rad + 1, cy - 1]], YEL);
        g.row(cy + 1, x + 1, x1 - 1, MOUTH);
        for (let xx = x + 1; xx < x1; xx += 2) g.set(xx, cy + 1, TOOTH);
      } else if (i === 2) g.pts([[x + rad - 1, cy - 1], [x + rad + 1, cy - 1]], K);
    });
  });

  /* ---------- the lullaby ---------- */
  mk('curtain-lullaby', 'the lullaby mother shape made of the curtains tall woman of cloth on the curtain rail hollow eyes singing mouth long cloth arms ghost monster large tall', (g, r) => {
    const CU = LILAC,
      CD = dark(CU);
    g.rect(-2, 0, 29, 1, C.brass); // the rail
    g.rect(-3, -1, -2, 2, C.brass);
    g.rect(29, -1, 30, 2, dark(C.brass));
    const fold = (x0, x1, y0, y1) => {
      g.rect(x0, y0, x1, y1, CU);
      for (let x = x0; x <= x1; x += 3) {
        g.col(x, y0, y1, lite(CU));
        if (x + 2 <= x1) g.col(x + 2, y0, y1 - ((x >> 1) & 1), CD);
      }
      g.row(y1, x0, x1, CD);
    };
    for (let x = 0; x <= 27; x += 3) if (r ? x < 13 || x > 17 : x < 11 || x > 15) g.set(x, 2, C.brass);
    if (!r) {
      fold(0, 10, 3, 46);
      fold(17, 27, 3, 46);
      g.ball(2, 7, 9, 15, lite(CU)); // something stands in the left one
      g.pts([[4, 11], [7, 11]], CD);
      g.col(1, 17, 40, lite(CU));
      g.col(10, 17, 40, CD);
      g.pts([[11, 30], [11, 32], [11, 34]], lite(CU)); // fingers round the edge of it
      return;
    }
    fold(19, 27, 3, 46);
    g.poly([[2, 3], [13, 3], [12, 8], [3, 8]], CU); // the other one has gathered itself
    g.poly([[3, 14], [12, 14], [15, 46], [0, 46]], CU);
    for (const x of [3, 6, 9, 12]) g.line(x < 7 ? 5 : 9, 16, x, 46, CD);
    g.line(3, 14, 0, 46, lite(CU));
    g.row(46, 0, 15, CD);
    g.ball(3, 5, 12, 15, lite(CU)); // a head
    g.rect(5, 8, 6, 10, DARK);
    g.rect(9, 8, 10, 10, DARK);
    g.rect(7, 12, 8, 14, DARK); // it sings
    g.worm([[4, 17], [-3, 14], [-10, 10]], 2, 1.4, CU, CD);
    g.hand(-12, 9, 'l', lite(CU), 3);
    g.worm([[4, 19], [-4, 24], [-8, 32]], 2, 1.4, CU, CD);
    g.hand(-9, 33, 'd', lite(CU), 3);
  });
};
