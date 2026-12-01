/* Ordinary: modern, part d — the newer machines of the kitchen and the utility room, the things that clean and
 * move the air by themselves, what is plugged in at the bathroom mirror, and what looks after the cat. White
 * plastic is a little yellowed, black plastic lifted enough to read; a light that is on is a small cold glow. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, ball } = H;

  const BLK = P.BLACKP,
    CHAR = hex('#403e49'), // black plastic where the light catches it
    LIFT = hex('#5c5a66'), // ...and its edges
    WHT = hex('#cbc7ba'), // white plastic, a little yellowed
    ALU = hex('#9a9da3'),
    OFF = P.SCREEN,
    GLINT = hex('#3c4c54'),
    COLD = hex('#8fb7c6'), // a display that is on
    PALE = hex('#c5d8d8'),
    AIR = hex('#58798a'), // cold light in the air
    WIND = hex('#9aa6a8'), // moving air
    HAZE = hex('#8d8a84'),
    RED = hex('#b8443a'),
    VIO = hex('#8062a8'),
    BLUE = hex('#5f93c4'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    GRAPH = hex('#44454d'), // graphite
    FOAM = hex('#dcd6c4');
  /* A picture that has light or air around it finishes itself (shade, outline), draws that afterwards so that it
   * stays soft, and returns false. */
  const fin = (c) => (c.shade(), c.outline());
  /** Specks of light, air or dust on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };

  /* ---------- the newer machines of the kitchen ---------- */
  add('milk-frother-jug', {
    f(c, used) {
      const y = used ? 2 : 0;
      art(c, 1, y + 1, [used ? 'www' : 'lls', 'cbb', 'cbb', 'cbb', used ? 'sGs' : 'sgs'], {
        l: LIFT,
        c: CHAR,
        b: BLK,
        s: P.STEEL,
        g: mix(P.LEDG, 0.45),
        G: P.LEDG,
        w: FOAM,
      });
      if (used) art(c, 1, 1, ['.w.', 'wWw'], { w: FOAM, W: L(FOAM) }); // the lid off, the foam rising out of it
    },
    w: 5,
    us: [5, 9],
  });

  add('sous-vide-stick', {
    f(c, used) {
      const WAT = used ? hex('#527a8a') : C.water;
      c.rect(2, 5, 6, 8, P.STEEL); // the big pot
      c.col(2, 5, 8, L(P.STEEL));
      c.row(8, 2, 6, D(P.STEEL));
      c.row(5, 2, 6, L(P.STEEL));
      dots(c, P.PEWTER, [1, 5, 7, 5]); // its handles
      c.rect(2, 3, 6, 4, WAT); // the water, seen over the rim
      dots(c, used ? hex('#c9a9a0') : hex('#8a7a7a'), used ? [2, 4, 3, 4] : [3, 4, 4, 4]); // the bag of meat
      if (used) dots(c, hex('#8fb0b8'), [4, 3, 2, 3, 5, 4]); // the water going round
      c.rect(5, 1, 6, 5, BLK); // the stick clipped on the rim
      c.col(5, 2, 4, CHAR);
      c.row(1, 5, 6, used ? COLD : OFF);
      dots(c, LIFT, [6, 5]);
    },
    s(c, used) {
      const WAT = used ? hex('#527a8a') : C.water;
      c.rect(4, 1, 5, 3, BLK); // the stick at the back
      c.row(1, 4, 5, used ? COLD : OFF);
      c.rect(2, 5, 6, 8, P.STEEL);
      c.col(2, 5, 8, L(P.STEEL));
      c.row(8, 2, 6, D(P.STEEL));
      c.row(5, 2, 6, L(P.STEEL));
      dots(c, P.PEWTER, [1, 5, 7, 5]);
      c.rect(2, 3, 6, 4, WAT);
      c.row(3, 4, 5, CHAR);
      dots(c, used ? hex('#c9a9a0') : hex('#8a7a7a'), used ? [3, 4, 4, 4] : [2, 4, 3, 4]);
      if (used) dots(c, hex('#8fb0b8'), [6, 3, 2, 3, 5, 4]);
    },
  });

  add('soda-carbonator', {
    f(c, used) {
      const x = used ? 1 : 0,
        GLASS = hex('#7f9c98');
      c.rect(x + 1, 2, x + 4, 10, WHT);
      c.col(x + 1, 2, 10, L(WHT));
      c.row(10, x + 1, x + 4, D(WHT));
      c.row(used ? 2 : 1, x + 2, x + 3, P.GREYP); // the button on top, pressed down when used
      c.row(3, x + 2, x + 3, CHAR); // the nozzle
      c.rect(x + 2, 4, x + 3, 9, GLASS); // the bottle screwed in
      c.col(x + 2, 4, 5, L(GLASS));
      c.rect(x + 2, 6, x + 3, 9, used ? hex('#a4bcb8') : hex('#5f8088')); // the water in it
      if (!used) return void dots(c, hex('#86a2a4'), [x + 2, 6]);
      dots(c, PALE, [x + 2, 8, x + 3, 7, x + 2, 6, x + 3, 5, x + 3, 9, x + 2, 4]); // bubbles rushing up
      fin(c);
      air(c, WIND, [0, 3, 0, 1, 7, 3, 7, 1]); // a hiss
      return false;
    },
    us: [8, 12],
    s(c, used) {
      const GLASS = hex('#7f9c98');
      c.rect(3, 2, 5, 10, WHT); // the body, the head leaning out over the bottle
      c.rect(1, 2, 2, 3, WHT);
      c.row(2, 1, 5, L(WHT));
      c.row(10, 1, 5, D(WHT));
      c.row(used ? 2 : 1, 2, 3, P.GREYP);
      c.rect(1, 4, 2, 9, GLASS);
      c.col(1, 4, 5, L(GLASS));
      c.rect(1, 6, 2, 9, used ? hex('#a4bcb8') : hex('#5f8088'));
      if (used) dots(c, PALE, [1, 8, 2, 7, 1, 6, 2, 5]);
      c.col(6, 4, 9, P.TIN); // the gas cylinder at the back
      dots(c, C.brass, [6, 3]);
    },
    sw: 8,
  });

  add('ice-maker-countertop', {
    f(c, used) {
      c.rect(1, 1, 7, 3, BLK); // the black lid with its window
      c.row(1, 1, 7, CHAR);
      c.rect(2, 2, 6, 3, used ? hex('#a9c4c8') : OFF);
      c.rect(1, 4, 7, 8, P.STEEL);
      c.col(1, 4, 8, L(P.STEEL));
      c.row(8, 1, 7, D(P.STEEL));
      c.row(5, 5, 6, BLK); // the buttons
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.45), [6, 5]);
      dots(c, hex('#6f93a4'), [3, 4, 3, 5]); // a drip of water down the front
      if (!used) return void dots(c, GLINT, [3, 2, 4, 2, 5, 3]); // the basket, dimly
      dots(c, hex('#e6eeea'), [3, 3, 4, 3, 6, 3, 5, 2]); // bullets of ice dropping into the basket
      dots(c, hex('#86a8b0'), [5, 3, 2, 3]);
    },
    s(c, used) {
      c.rect(1, 2, 7, 3, BLK);
      c.row(1, 2, 7, CHAR);
      dots(c, used ? hex('#a9c4c8') : OFF, [1, 2, 2, 2, 1, 3]); // the window, sloping to the front
      if (used) dots(c, hex('#e6eeea'), [1, 3]);
      c.rect(1, 4, 7, 8, P.STEEL);
      c.col(1, 4, 8, L(P.STEEL));
      c.row(8, 1, 7, D(P.STEEL));
      for (const y of [5, 6, 7]) c.row(y, 5, 6, y % 2 ? CHAR : P.PEWTER); // the vents at the back
    },
  });

  add('wine-fridge-glass', {
    f(c, used) {
      const x = used ? 1 : 0,
        SMOKE = hex('#262c31'),
        LITB = hex('#5c8fb4'),
        FOIL = [hex('#6e2f38'), hex('#8a7436'), hex('#4f5a48'), hex('#6e2f38')];
      c.rect(x + 1, 1, x + 6, 16, BLK);
      c.row(1, x + 1, x + 6, CHAR);
      c.col(x + 1, 1, 16, CHAR);
      dots(c, LIFT, [x + 2, 16, x + 4, 16]); // the vent in the plinth
      const x1 = used ? x + 4 : x + 5; // ajar, the door is seen a little narrower
      c.rect(x + 2, 3, x1, 14, used ? LITB : SMOKE);
      c.row(2, x + 2, x + 5, used ? PALE : hex('#3a5068')); // the strip light
      for (let i = 0; i < 4; i++) {
        const y = 5 + i * 3;
        c.row(y, x + 2, x1, used ? hex('#5a5a4c') : hex('#3c3228')); // a wooden rack
        for (let b = x + 2; b <= x1; b++) c.set(b, y - 1, used ? mix(FOIL[(b + i) % 4], 0.55) : mix(FOIL[(b + i) % 4], 0.7)); // bottles, end on
      }
      c.clear(x + 3, 10); // a gap in the racks
      c.set(x + 3, 10, used ? LITB : SMOKE);
      if (!used) {
        dots(c, hex('#3a444a'), [x + 2, 3, x + 3, 3, x + 2, 6]); // a streak on the glass
        c.col(x + 6, 6, 9, ALU); // the handle
        return;
      }
      dots(c, hex('#b4cede'), [x + 2, 3, x + 3, 3, x + 2, 6, x + 4, 13, x + 3, 14, x + 2, 12, x + 4, 7]); // frost on the glass
      c.col(x + 4, 6, 9, ALU);
      c.col(x + 5, 2, 15, hex('#a6c8e0')); // the gap, the cold light straight out of it
      fin(c);
      air(c, AIR, [x + 8, 4, x + 8, 8, x + 8, 12, x + 8, 15, 0, 17, 9, 17]);
      return false;
    },
    us: [10, 18],
    s(c, used) {
      const x = used ? 3 : 0;
      c.rect(x + 2, 1, x + 7, 16, P.PEWTER); // a narrow steel box
      c.row(1, x + 2, x + 7, L(P.PEWTER));
      c.row(16, x + 2, x + 7, BLK);
      for (const y of [12, 14]) c.row(y, x + 5, x + 6, CHAR); // the vent at the back
      if (!used) {
        c.col(x + 2, 1, 16, BLK); // the door's edge
        c.col(x + 1, 6, 9, ALU); // the handle
        return;
      }
      c.col(x + 2, 2, 15, hex('#a6c8e0'));
      c.line(x + 1, 1, x, 16, BLK); // the door standing a little open
      dots(c, ALU, [x - 1, 7, x - 1, 8]);
      fin(c);
      air(c, AIR, [x - 2, 3, x - 3, 5, x - 2, 10, x - 3, 13, x - 2, 15]);
      return false;
    },
    sw: 9,
    sus: [12, 18],
  });

  add('indoor-herb-garden-led', {
    f(c, used) {
      const LAMP = hex('#c48cc4'),
        LEAF = used ? hex('#2c2436') : C.leafLight,
        LEAF2 = used ? hex('#3b2e48') : hex('#6a8a4a'),
        TRAY = used ? blend(WHT, LAMP, 0.3) : WHT;
      c.rect(1, 1, 8, 1, WHT); // the hood of grow lights
      c.row(2, 2, 7, used ? LAMP : hex('#8c8a84'));
      c.col(4, 3, 6, D(WHT)); // the arm behind the plants
      c.rect(1, 7, 8, 8, TRAY);
      c.row(8, 1, 8, D(TRAY));
      dots(c, hex('#6f93a4'), [7, 8]); // the water level window
      dots(c, used ? PALE : hex('#8c8a84'), [2, 8]);
      dots(c, LEAF, [1, 5, 2, 4, 2, 6, 3, 5, 5, 4, 5, 6, 6, 5, 7, 4, 8, 5, 7, 6]); // basil, mint, basil
      dots(c, LEAF2, [2, 5, 5, 5, 7, 5, 1, 6, 8, 6, 4, 5]);
      if (!used) return;
      for (let y = 3; y <= 6; y++) for (let xx = 1; xx <= 8; xx++) if (!c.get(xx, y) && (xx + y) % 2) c.set(xx, y, hex('#6c4a7c')); // the violet light
    },
    s(c, used) {
      const LAMP = hex('#c48cc4'),
        LEAF = used ? hex('#2c2436') : C.leafLight,
        LEAF2 = used ? hex('#3b2e48') : hex('#6a8a4a'),
        TRAY = used ? blend(WHT, LAMP, 0.3) : WHT;
      c.rect(1, 1, 6, 1, WHT); // the arm in profile, reaching forward over the pods
      c.row(2, 1, 4, used ? LAMP : hex('#8c8a84'));
      c.col(6, 2, 6, WHT);
      c.rect(1, 7, 6, 8, TRAY);
      c.row(8, 1, 6, D(TRAY));
      dots(c, used ? PALE : hex('#8c8a84'), [1, 8]);
      dots(c, LEAF, [1, 5, 2, 4, 3, 5, 2, 6, 4, 5, 4, 6]);
      dots(c, LEAF2, [2, 5, 3, 6, 4, 4]);
      if (!used) return;
      for (let y = 3; y <= 6; y++) for (let xx = 1; xx <= 5; xx++) if (!c.get(xx, y) && (xx + y) % 2) c.set(xx, y, hex('#6c4a7c'));
    },
    sw: 8,
  });

  /* ---------- the utility room, and the machines that clean by themselves ---------- */
  add('washer-dryer-graphite', {
    f(c, used) {
      const x = used ? 1 : 0;
      c.rect(x + 1, 1, x + 12, 13, GRAPH);
      c.row(1, x + 1, x + 12, L(GRAPH));
      c.col(x + 1, 1, 13, L(GRAPH));
      c.row(4, x + 1, x + 12, D(GRAPH));
      c.row(13, x + 1, x + 12, D(GRAPH));
      dots(c, BLK, [x + 2, 14, x + 11, 14]); // the feet
      c.rect(x + 3, 2, x + 4, 3, P.CHROME); // the dial
      dots(c, D(P.CHROME), [x + 4, 3]);
      c.rect(x + 7, 2, x + 10, 3, used ? BLUE : OFF); // the touch display
      dots(c, used ? PALE : GLINT, [x + 8, 2]);
      c.oval(x + 3, 5, x + 10, 12, P.CHROME); // the porthole
      dots(c, L(P.CHROME), [x + 4, 6, x + 5, 5, x + 3, 7]);
      c.oval(x + 4, 6, x + 9, 11, used ? hex('#6c6e77') : hex('#1c2227'));
      if (!used) return void dots(c, hex('#3c4c54'), [x + 5, 7, x + 6, 7, x + 5, 8]);
      for (let y = 6; y <= 11; y++)
        for (let xx = x + 4; xx <= x + 9; xx++) if (c.get(xx, y) !== P.CHROME && (xx + y * 2) % 3 === 0) c.set(xx, y, hex('#9c9ea6')); // the drum, a grey blur
      dots(c, hex('#4e5058'), [x + 6, 9, x + 7, 8]);
      fin(c);
      air(c, HAZE, [0, 2, 0, 3, 0, 9, 0, 10, 15, 5, 15, 6, 15, 12, 15, 13]); // shaking
      return false;
    },
    us: [16, 16],
    s(c, used) {
      const x = used ? 2 : 0;
      c.rect(x + 2, 1, x + 11, 13, GRAPH);
      c.row(1, x + 2, x + 11, L(GRAPH));
      c.col(x + 2, 1, 13, L(GRAPH));
      c.row(13, x + 2, x + 11, D(GRAPH));
      c.col(x + 3, 2, 12, D(GRAPH)); // the front panel's edge
      dots(c, BLK, [x + 3, 14, x + 10, 14]);
      c.col(x + 1, 6, 11, P.CHROME); // the door, bulging out
      dots(c, used ? hex('#6c6e77') : hex('#1c2227'), [x + 1, 8, x + 1, 9]);
      dots(c, hex('#34353c'), [x + 10, 3, x + 10, 5]); // the water inlets at the back
      if (!used) return;
      dots(c, BLUE, [x + 2, 2, x + 2, 3]);
      fin(c);
      air(c, AIR, [x - 1, 1, x - 2, 2, x - 1, 3, x - 2, 4, x - 1, 5]);
      air(c, HAZE, [x - 1, 12, x - 1, 13, 14, 6, 14, 7]);
      return false;
    },
    sw: 13,
    sus: [15, 16],
  });

  add('stick-vacuum-wall-dock', {
    f(c, used) {
      const PUR = hex('#6c4c84'),
        BIN = hex('#7c9498');
      /* the floor head, the same in both */
      c.rect(1, 23, 5, 24, P.GREYP);
      c.row(23, 1, 5, used ? P.LEDG : L(P.GREYP));
      c.row(24, 1, 5, hex('#56353a')); // the brush bar
      if (!used) {
        c.rect(2, 1, 4, 2, WHT); // the dock on the wall
        ball(c, 1, 2, 5, 5, P.GREYP); // the motor, end on
        dots(c, hex('#a85a8c'), [3, 3, 3, 4]);
        c.rect(2, 6, 4, 9, BIN); // the clear bin
        c.col(2, 6, 9, L(BIN));
        c.rect(2, 8, 4, 9, hex('#77746e')); // grey fluff
        dots(c, hex('#908c84'), [3, 8]);
        c.col(3, 10, 22, PUR); // the long wand
        dots(c, ALU, [3, 10, 3, 22]);
        dots(c, WHT, [4, 12]); // spare nozzles clipped beside it
        c.col(5, 11, 14, CHAR);
        dots(c, LIFT, [5, 11]);
        return;
      }
      /* off the dock, leaning into its work */
      c.line(3, 22, 6, 10, PUR);
      dots(c, ALU, [3, 22, 6, 10]);
      c.rect(5, 6, 7, 9, BIN);
      c.col(5, 6, 9, L(BIN));
      dots(c, hex('#77746e'), [6, 6, 7, 7, 5, 8, 6, 9, 7, 9]); // dust whirling in the bin
      dots(c, hex('#a8a49a'), [6, 8, 5, 7]);
      ball(c, 4, 2, 8, 5, P.GREYP);
      dots(c, hex('#a85a8c'), [6, 3, 6, 4]);
    },
    w: 7,
    us: [10, 26],
    s(c, used) {
      const PUR = hex('#6c4c84'),
        BIN = hex('#7c9498'),
        x = used ? 2 : 0;
      art(c, 1, 22, ['...g.', '.lggg', 'bbbbb'], { g: P.GREYP, l: used ? P.LEDG : L(P.GREYP), b: hex('#56353a') }); // the floor head
      if (!used) c.col(7, 1, 7, WHT); // the dock
      if (used) c.line(4, 21, x + 4, 10, PUR);
      else c.col(4, 10, 21, PUR);
      dots(c, ALU, [x + 4, 10]);
      c.rect(x + 1, 2, x + 6, 5, P.GREYP); // the motor bulging out, the handle behind it
      c.row(2, x + 2, x + 5, L(P.GREYP));
      c.clear(x + 1, 2);
      dots(c, hex('#a85a8c'), [x + 1, 3, x + 1, 4]);
      c.col(x + 6, 6, 8, CHAR);
      c.rect(x + 2, 6, x + 4, 9, BIN);
      c.col(x + 2, 6, 9, L(BIN));
      if (used) {
        dots(c, hex('#77746e'), [x + 3, 6, x + 4, 7, x + 2, 8, x + 3, 9]);
        dots(c, hex('#a8a49a'), [x + 3, 8]);
      } else c.rect(x + 2, 8, x + 4, 9, hex('#77746e'));
    },
    sw: 9,
    sus: [11, 26],
  });

  add('robot-lawnmower', {
    f(c, used) {
      const x = used ? 3 : 0,
        y = used ? 2 : 0;
      art(c, x + 1, y + 1, ['....lggrgg', '.llggggkkk', 'lgooookkhk', 'kk.....kvk'], {
        g: P.GREYP,
        l: L(P.GREYP),
        o: hex('#b8703a'),
        r: RED,
        k: P.RUBBER,
        h: LIFT,
        v: C.leafLight,
      });
      if (!used) return;
      dots(c, AMB, [x + 6, y]); // the light on top
      fin(c);
      air(c, C.leafLight, [x + 12, y + 3, x + 13, y + 1, x + 12, y, x + 14, y + 4, x + 13, y + 5, x - 1, y + 5]); // cuttings spraying out
      air(c, hex('#7c9a52'), [x + 14, y + 2, x + 12, y + 5, x - 2, y + 4, x + 15, y]);
      return false;
    },
    us: [19, 8],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 2 : 0;
      art(c, x + 1, y + 1, ['.lgrg.', 'lggggg', 'koooodk', 'k....k'], {
        g: P.GREYP,
        l: L(P.GREYP),
        o: hex('#b8703a'),
        d: hex('#8a5230'),
        r: RED,
        k: P.RUBBER,
      });
      c.clear(x + 7, y + 3);
      c.set(x + 6, y + 3, P.RUBBER);
      if (!used) return;
      dots(c, AMB, [x + 3, y]);
      fin(c);
      air(c, C.leafLight, [x - 1, y + 3, x - 2, y + 1, x + 8, y + 2, x + 9, y + 4, x + 8, y]);
      air(c, hex('#7c9a52'), [x - 1, y + 5, x + 9, y + 1, x - 2, y + 4]);
      return false;
    },
    sw: 8,
    sus: [12, 8],
  });

  add('robot-window-cleaner', {
    f(c, used) {
      art(c, 1, 3, ['lwww', 'wggw', used ? 'wGgw' : 'wkgw', 'wwwd'], { w: WHT, l: L(WHT), d: D(WHT), g: P.GREYP, k: mix(P.LEDG, 0.45), G: P.LEDG });
      dots(c, CHAR, [4, 2, 5, 1]); // the safety cord
      if (!used) return;
      fin(c);
      for (let y = 8; y <= 12; y++) air(c, y % 2 ? hex('#b9d0d2') : hex('#9ebcc2'), [1 + (y % 2), y, 3 + (y % 2), y]); // the clean stripe it leaves
      return false;
    },
    w: 7,
    h: 8,
    us: [7, 14],
    s(c, used) {
      art(c, 1, 3, ['lg', 'wg', 'wg', 'wg'], { w: WHT, l: L(WHT), g: P.GREYP });
      dots(c, CHAR, [2, 2]);
      if (!used) return;
      dots(c, P.LEDG, [1, 4]);
      fin(c);
      air(c, hex('#b9d0d2'), [3, 8, 3, 9, 3, 10, 3, 11, 3, 12]);
      return false;
    },
    sw: 5,
    sh: 8,
    sus: [5, 14],
  });

  /* ---------- the air: cleaned, blown about and cooled ---------- */
  add('air-purifier-cylinder', {
    f(c, used) {
      const y = used ? 3 : 0,
        MESH = hex('#85868c');
      c.rect(1, y + 2, 5, y + 12, WHT);
      c.row(y + 1, 2, 4, hex('#8c8a84')); // the grille on top
      c.col(1, y + 2, y + 12, L(WHT));
      c.row(y + 12, 1, 5, D(WHT));
      c.rect(1, y + 6, 5, y + 10, MESH); // the mesh band all round
      for (let yy = y + 6; yy <= y + 10; yy++) for (let x = 1; x <= 5; x++) if ((x + yy) % 2) c.set(x, yy, x === 1 ? L(MESH) : D(MESH));
      if (!used) return void dots(c, mix(RED, 0.6), [3, 3]); // the filter light
      [RED, hex('#a04a70'), VIO, hex('#6a7ab8'), BLUE].forEach((col, i) => c.set(1 + i, y + 3, col)); // the ring, turning from red to blue
      fin(c);
      air(c, WIND, [2, 2, 2, 1, 4, 1, 4, 0, 3, 2, 1, 0, 5, 2]); // air rising
      return false;
    },
    us: [7, 17],
  });

  add('bladeless-fan-tower', {
    f(c, used) {
      const G = P.GREYP;
      c.rect(1, 1, 6, 10, G); // the empty loop
      c.clearRect(2, 2, 5, 9);
      dots(c, G, [2, 2, 5, 2, 2, 9, 5, 9]);
      for (const [x, y] of [
        [1, 1],
        [6, 1],
        [1, 10],
        [6, 10],
      ])
        c.clear(x, y);
      c.col(1, 2, 9, L(G));
      c.row(1, 2, 5, L(G));
      dots(c, CHAR, [3, 1, 4, 1]); // the remote stuck on top
      c.rect(2, 11, 5, 14, G); // the slotted base
      c.col(2, 11, 14, L(G));
      for (const y of [12, 13]) c.row(y, 3, 5, hex('#55565c'));
      c.row(14, 2, 5, D(G));
      dots(c, used ? COLD : OFF, [3, 11]);
      if (!used) return;
      fin(c);
      dots(c, WIND, [3, 3, 4, 4, 3, 6, 4, 7, 3, 8, 4, 2, 3, 9]); // air pouring through the empty loop
      dots(c, PALE, [4, 5, 3, 5]);
      return false;
    },
    w: 8,
    s(c, used) {
      const G = P.GREYP,
        x = used ? 5 : 0;
      c.rect(x + 2, 1, x + 3, 10, G); // the loop, edge on
      c.col(x + 2, 1, 10, L(G));
      dots(c, CHAR, [x + 3, 1]);
      c.rect(x + 1, 11, x + 4, 14, G);
      c.col(x + 1, 11, 14, L(G));
      for (const y of [12, 13]) c.row(y, x + 2, x + 4, hex('#55565c'));
      c.row(14, x + 1, x + 4, D(G));
      if (!used) return;
      dots(c, COLD, [x + 1, 11]);
      fin(c);
      for (const [y, a, b] of [
        [2, 1, 3],
        [4, 0, 4],
        [6, 2, 5],
        [8, 0, 3],
        [9, 4, 5],
      ])
        for (let xx = a; xx <= b; xx++) air(c, WIND, [xx, y]);
      return false;
    },
    sw: 6,
    sus: [11, 16],
  });

  add('tower-fan-oscillating', {
    f(c, used) {
      const G = hex('#74757b'),
        x = used ? 2 : 0,
        g0 = used ? x + 2 : x + 3; // turned a little away when it is running
      c.rect(x + 2, 1, x + 4, 17, G);
      c.col(used ? x + 4 : x + 2, 2, 17, L(G));
      c.row(1, x + 2, x + 4, CHAR); // the buttons on top
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.45), [x + 3, 1]);
      for (let y = 3; y <= 15; y++) c.row(y, g0, g0 + 1, y % 2 ? hex('#3a3a42') : hex('#56575e')); // the long grille
      dots(c, HAZE, [g0, 6, g0 + 1, 11, g0, 14]); // dust in the slats
      c.rect(x + 1, 18, x + 5, 18, CHAR); // the foot
      dots(c, LIFT, [x + 1, 18]);
      if (!used) return;
      fin(c);
      for (const y of [4, 8, 12]) air(c, WIND, [0, y, 1, y, 2, y + 1, 0, y + 2]);
      return false;
    },
    w: 7,
    us: [11, 20],
    s(c, used) {
      const G = hex('#74757b'),
        x = used ? 4 : 0;
      c.rect(x + 2, 1, x + 4, 17, G);
      c.row(1, x + 2, x + 4, CHAR);
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.45), [x + 2, 1]);
      for (let y = 3; y <= 15; y++) c.set(x + 2, y, y % 2 ? hex('#3a3a42') : hex('#56575e'));
      dots(c, L(G), [x + 3, 2, x + 3, 16]);
      c.rect(x + 1, 18, x + 5, 18, CHAR);
      dots(c, LIFT, [x + 1, 18]);
      if (!used) return;
      fin(c);
      for (const y of [4, 8, 12]) air(c, WIND, [0, y, 1, y, 2, y, 4, y, 1, y + 2, 2, y + 2, 3, y + 2]);
      return false;
    },
    sw: 7,
    sus: [11, 20],
  });

  add('portable-air-con-hose', {
    f(c, used) {
      const y = used ? 3 : 0;
      c.rect(1, y + 1, 7, y + 13, WHT);
      c.col(1, y + 1, y + 13, L(WHT));
      c.row(y + 1, 1, 7, L(WHT));
      c.rect(2, y + 2, 6, y + 3, used ? hex('#33343c') : hex('#77767a')); // the louvres on top
      c.row(used ? y + 2 : y + 3, 2, 6, used ? hex('#8c8a84') : hex('#55545c'));
      c.row(y + 5, 4, 5, used ? COLD : OFF); // the little display
      dots(c, hex('#8c8a84'), [2, y + 5]);
      for (const yy of [8, 10]) c.row(y + yy, 2, 6, hex('#a29e92')); // the intake
      for (const yy of [9, 11]) c.row(y + yy, 2, 6, hex('#77746c'));
      c.row(y + 13, 1, 7, hex('#8c8a84')); // the drip tray
      dots(c, P.RUBBER, [2, y + 14, 6, y + 14]); // on wheels
      if (!used) return void dots(c, hex('#6f93a4'), [3, 13]);
      dots(c, hex('#6f93a4'), [3, y + 13, 4, y + 13, 7, y + 7, 7, y + 9, 1, y + 6]); // condensation
      fin(c);
      air(c, hex('#a9c4c8'), [2, 2, 2, 1, 3, 0, 4, 2, 5, 1, 5, 0, 6, 2, 7, 1]); // cold air off the louvres
      return false;
    },
    us: [9, 19],
    s(c, used) {
      const y = used ? 3 : 0,
        HOSE = hex('#7c7d82'),
        RIB = used ? hex('#a2a3a8') : hex('#5e5f66');
      c.rect(1, y + 1, 6, y + 13, WHT);
      c.col(1, y + 1, y + 13, L(WHT));
      c.row(y + 1, 1, 6, L(WHT));
      dots(c, used ? hex('#33343c') : hex('#77767a'), [1, y + 2, 2, y + 1, 3, y + 1]);
      for (const yy of [8, 10]) c.row(y + yy, 4, 5, hex('#77746c')); // the vents at the back
      c.row(y + 13, 1, 6, hex('#8c8a84'));
      dots(c, P.RUBBER, [2, y + 14, 5, y + 14]);
      /* the fat hose, out of the back and up to the window */
      c.rect(7, y + 4, 9, y + 5, HOSE);
      c.rect(9, y + 2, 10, y + 5, HOSE);
      c.rect(10, y + 1, 12, y + 2, HOSE);
      dots(c, RIB, [7, y + 4, 7, y + 5, 9, y + 5, 10, y + 4, 9, y + 3, 10, y + 2, 11, y + 1, 11, y + 2]);
      if (!used) return;
      dots(c, hex('#6f93a4'), [1, y + 7]);
      fin(c);
      air(c, hex('#a9c4c8'), [0, 2, 1, 1, 1, 0, 3, 2, 2, 0, 4, 1]);
      return false;
    },
    sw: 14,
    sus: [14, 19],
  });

  /* ---------- at the bathroom mirror ---------- */
  add('led-face-mask', {
    f(c, used) {
      const x = used ? 1 : 0,
        y = used ? 1 : 0,
        HOTW = hex('#c0685a');
      art(
        c,
        x + 1,
        y + 1,
        ['.lww.', 'lwwww', 'wkwkw', 'wwwww', '.wmw.'],
        used ? { l: hex('#d08876'), w: HOTW, k: hex('#e8a070'), m: hex('#d8805a') } : { l: L(WHT), w: WHT, k: hex('#1b1a21'), m: hex('#8c8a84') },
      );
      if (!used) return;
      fin(c);
      air(c, hex('#8a2c2a'), [0, 2, 0, 5, 8, 3, 8, 6, 2, 0, 5, 0, 3, 8, 6, 8, 0, 8, 8, 0]); // the red light spilling out round it
      return false;
    },
    w: 7,
    us: [9, 9],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0;
      art(
        c,
        x + 1,
        y + 1,
        ['.lw.', 'lww.', 'kwgg', 'lww.', '.w..'],
        used ? { l: hex('#d08876'), w: hex('#c0685a'), k: hex('#e8a070'), g: CHAR } : { l: L(WHT), w: WHT, k: hex('#1b1a21'), g: CHAR }, // the strap
      );
      if (!used) return;
      fin(c);
      air(c, hex('#8a2c2a'), [0, 1, 1, 2, 0, 3, 1, 4, 0, 5, 1, 7, 3, 0]);
      air(c, hex('#c0685a'), [1, 3, 0, 4]);
      return false;
    },
    sw: 6,
    sus: [8, 9],
  });

  add('hairdryer-bladeless', {
    f(c, used) {
      const G = hex('#85868c'),
        MAG = hex('#a8527a');
      art(c, 1, 1, ['.lg.', 'l..g', 'g..g', '.gg.', '.mm.', '.gg.', used ? '.gA.' : '.ga.'], { g: G, l: L(G), m: MAG, a: mix(AMB, 0.5), A: AMB });
      if (!used) return;
      fin(c);
      dots(c, WIND, [2, 2, 3, 3]); // air through the ring
      dots(c, PALE, [3, 2]);
      return false;
    },
    h: 9,
    s(c, used) {
      const G = hex('#85868c'),
        MAG = hex('#a8527a'),
        x = used ? 4 : 0;
      art(c, x + 1, 1, ['.lgm', 'nggm', 'nggm', '.ggm', '.gg.', '.gg.', used ? '.Ag.' : '.ag.'], {
        g: G,
        l: L(G),
        m: MAG,
        n: hex('#55565c'), // the magnetic nozzle
        a: mix(AMB, 0.5),
        A: AMB,
      });
      if (!used) return;
      fin(c);
      for (const [y, a, b] of [
        [1, 1, 3],
        [2, 0, 2],
        [3, 2, 3],
        [4, 0, 3],
      ])
        for (let xx = a; xx <= b; xx++) air(c, WIND, [xx, y]);
      return false;
    },
    sw: 6,
    sh: 9,
    sus: [10, 9],
  });

  add('hair-straighteners', {
    f(c, used) {
      const MAT = hex('#6f6a64'),
        PLATE = hex('#6c6a76');
      if (!used) {
        art(c, 1, 1, ['lcccccb..', 'bppppbbk.', '.mmmsmmmk'], { l: LIFT, c: CHAR, b: BLK, p: PLATE, m: MAT, s: hex('#3c3430'), k: hex('#34323a') });
        return;
      }
      c.row(6, 2, 8, MAT); // the heat mat, and its scorch mark
      dots(c, hex('#3c3430'), [5, 6]);
      c.row(5, 1, 8, BLK); // the lower arm
      c.row(5, 2, 5, PLATE);
      c.line(7, 4, 1, 2, CHAR); // the upper arm, sprung open
      dots(c, LIFT, [1, 2]);
      dots(c, RED, [8, 4]);
      dots(c, hex('#34323a'), [9, 6]);
      fin(c);
      air(c, hex('#bcc0bc'), [4, 0, 5, 1, 6, 0, 5, 2]); // a wisp of steam
      return false;
    },
    w: 11,
    h: 5,
    us: [11, 8],
    s(c, used) {
      const MAT = hex('#6f6a64');
      if (!used) return void art(c, 1, 1, ['.c.', '.b.', 'mmm'], { c: CHAR, b: BLK, m: MAT });
      art(c, 1, 3, ['.c.', '...', '.p.', 'mmm'], { c: CHAR, p: hex('#6c6a76'), m: MAT });
      dots(c, RED, [3, 5]);
      fin(c);
      air(c, hex('#bcc0bc'), [2, 1, 3, 0, 1, 1]);
      return false;
    },
    sw: 5,
    sh: 5,
    sus: [5, 8],
  });

  add('massage-gun', {
    f(c, used) {
      const x = used ? 2 : 0,
        G = hex('#74757b');
      art(c, x + 1, 1, ['kgggl', 'kgggg', '..gg.', '..gg.', '..bb.'], { g: G, l: used ? P.LEDG : mix(P.LEDG, 0.45), k: P.RUBBER, b: CHAR });
      c.row(1, x + 2, x + 4, L(G));
      if (!used) return;
      dots(c, LIFT, [x, 1, x, 2]); // the head, a blur
      fin(c);
      air(c, HAZE, [0, 0, 0, 3, 1, 4, 0, 2]);
      return false;
    },
    w: 7,
    us: [9, 7],
    s(c, used) {
      const x = used ? 1 : 0,
        G = hex('#74757b');
      art(c, x + 1, 1, ['lggg', used ? 'gKkg' : 'gkkg', '.gg.', '.gg.', '.bb.'], { g: G, l: L(G), k: P.RUBBER, K: LIFT, b: CHAR }); // the head pointing at us
      if (!used) return;
      fin(c);
      air(c, HAZE, [0, 1, 0, 3, 7, 1, 7, 3, 0, 2]);
      return false;
    },
    sw: 6,
    sus: [8, 7],
  });

  /* ---------- what looks after the cat ---------- */
  add('automatic-cat-feeder', {
    f(c, used) {
      const x = used ? 1 : 0,
        KIB = hex('#7a5a3a'),
        CLEAR = hex('#8fa4a2');
      c.row(1, x + 2, x + 5, WHT); // the lid
      c.rect(x + 2, 2, x + 5, 3, KIB); // the clear hopper of kibble
      dots(c, D(KIB), [x + 3, 2, x + 5, 3, x + 2, 3]);
      if (used) c.row(2, x + 2, x + 5, CLEAR);
      dots(c, used ? L(CLEAR) : hex('#9a7a52'), [x + 2, 2]);
      c.rect(x + 1, 4, x + 6, 6, WHT);
      c.col(x + 1, 4, 6, L(WHT));
      c.row(5, x + 2, x + 3, used ? COLD : OFF); // the display
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.45), [x + 5, 5]);
      dots(c, hex('#55545c'), [x + 3, 6, x + 4, 6]); // the chute
      c.row(7, x + 1, x + 6, L(P.STEEL)); // the steel bowl
      c.row(8, x + 2, x + 5, D(P.STEEL));
      if (!used) return;
      dots(c, KIB, [x + 3, 6, x + 3, 7, x + 4, 7, x + 2, 7]); // kibble rattling down
      dots(c, D(KIB), [x + 5, 7]);
      fin(c);
      air(c, HAZE, [0, 3, 0, 5, 9, 3, 9, 5, 0, 1, 9, 1]); // a little recorded voice
      return false;
    },
    us: [10, 10],
    s(c, used) {
      const KIB = hex('#7a5a3a'),
        CLEAR = hex('#8fa4a2');
      c.row(1, 4, 7, WHT);
      c.rect(4, 2, 7, 3, KIB);
      dots(c, D(KIB), [5, 2, 7, 3]);
      if (used) c.row(2, 4, 7, CLEAR);
      c.rect(4, 4, 7, 8, WHT);
      c.col(4, 4, 8, L(WHT));
      c.row(8, 4, 7, D(WHT));
      dots(c, hex('#55545c'), [4, 6]);
      dots(c, used ? COLD : OFF, [4, 5]);
      c.row(7, 1, 3, L(P.STEEL)); // the bowl out in front
      c.row(8, 1, 3, D(P.STEEL));
      if (!used) return;
      dots(c, KIB, [3, 6, 2, 7, 3, 7]);
      fin(c);
      air(c, HAZE, [2, 3, 1, 2, 2, 1]);
      air(c, KIB, [2, 5]);
      return false;
    },
    sw: 9,
  });

  add('self-cleaning-litter-box', {
    f(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        G = hex('#85868c'),
        B = hex('#6a6b72'),
        DARK = hex('#1b1a21');
      c.rect(x + 2, y + 9, x + 11, y + 12, B); // the base and its drawer
      c.row(y + 12, x + 2, x + 11, D(B));
      c.row(y + 11, x + 3, x + 10, hex('#55565c'));
      dots(c, ALU, [x + 6, y + 11, x + 7, y + 11]);
      ball(c, x + 1, y + 1, x + 12, y + 9, G);
      if (!used) {
        c.oval(x + 4, y + 3, x + 9, y + 8, DARK); // the round doorway
        dots(c, hex('#34353c'), [x + 8, y + 5, x + 8, y + 6, x + 7, y + 7]);
        dots(c, hex('#5a544a'), [x + 6, y + 8, x + 7, y + 8]); // litter
        dots(c, D(G), [x + 10, y + 3, x + 11, y + 4]); // the seam of the globe
        return;
      }
      c.oval(x + 2, y + 2, x + 7, y + 6, hex('#7f9c9c')); // the globe turned, the doorway gone up and round, lit inside
      dots(c, PALE, [x + 4, y + 3, x + 5, y + 3, x + 4, y + 4]);
      dots(c, hex('#4c6068'), [x + 6, y + 5, x + 5, y + 6]);
      dots(c, D(G), [x + 9, y + 7, x + 10, y + 6, x + 8, y + 8]);
      fin(c);
      air(c, HAZE, [x + 13, y + 1, x + 14, y + 2, x + 14, y + 3, x + 11, y - 1, x + 12, y, x - 1, y + 8, x - 2, y + 7, x - 2, y + 6]); // turning
      return false;
    },
    us: [18, 15],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        G = hex('#85868c'),
        B = hex('#6a6b72');
      c.rect(x + 2, y + 9, x + 11, y + 12, B);
      c.row(y + 12, x + 2, x + 11, D(B));
      dots(c, used ? BLUE : mix(BLUE, 0.5), [x + 3, y + 11]); // the light on the base
      ball(c, x + 1, y + 1, x + 12, y + 9, G);
      c.col(x + 7, y + 2, y + 8, D(G)); // the seam
      if (!used) {
        c.oval(x + 1, y + 3, x + 3, y + 7, hex('#1b1a21')); // the doorway, seen from the side
        return;
      }
      c.oval(x + 2, y + 1, x + 5, y + 3, hex('#7f9c9c'));
      dots(c, PALE, [x + 3, y + 2]);
      fin(c);
      air(c, HAZE, [x + 13, y + 1, x + 14, y + 2, x + 14, y + 3, x + 11, y - 1, x + 12, y, x - 1, y + 8, x - 2, y + 7, x - 2, y + 6]);
      return false;
    },
    sus: [18, 15],
  });
};
