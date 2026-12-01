/* Ordinary: appliances, part a — fridges, cookers and what stands on the worktop: kettles, toasters, coffee,
 * mixers. Boxy things are drawn with the kit's shapes; the small things as pixel art in text. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, hollow, dots, art, wisp, pane, ball } = H;
  const CREAM = hex('#cdc4a6'), // old enamel
    WHITEP = hex('#cfcabb'), // white plastic, yellowed
    BROWNP = hex('#5a4030'), // brown plastic
    HOT = hex('#d0562c'), // a glowing element
    AMBER = hex('#cf9a44'),
    TOAST = hex('#a8763e'),
    STEAM = hex('#bcc0bc'),
    SEAL = hex('#c9c08a'),
    LIGHT = hex('#b3aa6c'); // lamplight falling through the air
  const steam = (c, x, y, n = 3) => wisp(c, x, y, n, STEAM);
  const smoke = (c, x, y, n = 3) => wisp(c, x, y, n, C.ash);

  /* ---------- fridges ---------- */
  add('fridge-rounded-mint-1950s', {
    f(c, used) {
      const MINT = hex('#9db8a4'),
        SEAL = hex('#c9c08a');
      /* the body: rounded shoulders, a chrome strip across the top, rust freckles at the foot */
      c.rect(1, 3, 12, 26, MINT);
      c.rect(2, 2, 11, 2, MINT);
      c.rect(3, 1, 10, 1, L(MINT));
      c.col(1, 3, 26, L(MINT));
      c.row(5, 1, 12, P.CHROME);
      c.speckle(1, 22, 12, 26, C.rust, 6, 4);
      c.row(26, 1, 12, D(MINT));
      if (!used) {
        c.col(10, 9, 15, P.CHROME); // the long lever handle
        c.set(10, 9, L(P.CHROME));
        c.set(11, 12, D(P.CHROME));
        return;
      }
      /* open: the door has swung out to the left (the room u gives), the inside is lit */
      hollow(c, 2, 6, 11, 25, MINT);
      c.rect(3, 7, 10, 24, blend(C.glow, MINT, 0.45));
      c.rect(3, 7, 10, 9, hex('#c8d4d2')); // the freezer box, caked with frost
      c.row(9, 3, 10, C.white);
      for (const y of [13, 18, 23]) c.row(y, 3, 10, P.CHROME); // wire shelves
      c.rect(4, 10, 5, 12, C.white); // a milk bottle
      c.set(4, 10, hex('#b9b2a0'));
      c.rect(7, 16, 9, 17, hex('#8a6a4a')); // a covered dish
      c.row(15, 7, 9, C.paper);
      c.set(6, 7, C.glow); // the bulb
      c.rect(-5, 6, 0, 25, MINT); // the door, seen from its inside
      c.frame(-5, 6, 0, 25, SEAL);
      c.rect(-4, 15, -1, 16, D(MINT)); // its shelf
      c.set(-3, 14, hex('#6b2332'));
      c.set(-2, 14, C.white);
    },
    u: [6, 0, 0],
    s(c, used) {
      const MINT = hex('#9db8a4');
      c.rect(1, 3, 10, 26, MINT);
      c.rect(2, 1, 9, 2, L(MINT));
      c.col(1, 3, 26, L(MINT));
      c.row(5, 1, 10, P.CHROME);
      c.col(2, 3, 26, D(MINT)); // the door's edge at the front
      for (let y = 8; y <= 24; y += 2) c.set(10, y, C.ironDark); // the coil grille at the back
      c.speckle(1, 22, 10, 26, C.rust, 6, 4);
      if (!used) {
        c.set(0, 12, P.CHROME); // the handle sticks out at the front edge
        c.set(0, 13, D(P.CHROME));
        return;
      }
      /* the door open towards us: we see its outside swung to the left, light on the hinge side */
      c.rect(-6, 6, 0, 26, MINT);
      c.col(-6, 6, 26, L(MINT));
      c.col(-4, 11, 17, P.CHROME);
      dots(c, C.glow, [1, 8, 1, 14, 1, 20]);
    },
    sw: 12,
    su: [7, 0, 0],
  });
  {
    const AVO = hex('#7c8450');
    add('fridge-freezer-avocado', {
      f(c, used) {
        c.rect(1, 1, 12, 28, AVO);
        c.col(1, 1, 28, L(AVO));
        c.row(1, 1, 12, L(AVO));
        c.row(10, 1, 12, D(AVO)); // the seam between the two doors
        c.rect(1, 27, 12, 28, mix(AVO, 0.45)); // the kick plate, scuffed
        dots(c, D(AVO), [4, 27, 9, 28, 10, 27]);
        c.col(2, 4, 8, BROWNP); // the freezer handle
        c.rect(8, 14, 9, 15, L(AVO)); // the clean patch a magnet left
        if (!used) {
          c.col(2, 13, 20, BROWNP);
          return;
        }
        /* the fridge door has swung out to the right; a weak yellow light inside */
        hollow(c, 2, 11, 11, 26, AVO);
        c.rect(3, 12, 10, 25, blend(C.glow, AVO, 0.55));
        for (const y of [15, 19, 23]) c.row(y, 3, 10, P.CHROME);
        c.set(9, 12, C.glow);
        c.rect(4, 13, 4, 14, hex('#6b2332')); // jars
        c.set(4, 13, C.paper);
        c.rect(6, 17, 6, 18, hex('#9a7a34'));
        c.set(6, 17, C.paper);
        c.rect(8, 17, 9, 18, hex('#8a9a8c'));
        c.rect(5, 21, 8, 22, hex('#6f7f44')); // a lettuce gone limp
        dots(c, hex('#93a05c'), [5, 21, 7, 21, 9, 22]);
        c.set(9, 22, hex('#6f7f44'));
        c.rect(4, 24, 5, 25, C.white);
        c.rect(13, 11, 18, 26, AVO); // the door, seen from its inside
        c.frame(13, 11, 18, 26, SEAL);
        c.row(14, 14, 17, D(AVO)); // the egg tray
        dots(c, C.bone, [14, 13, 16, 13, 17, 13]);
        c.row(22, 14, 17, D(AVO));
        c.rect(15, 20, 15, 21, C.white);
        c.set(17, 21, hex('#6b2332'));
        /* frost puffing from the closed freezer's seam */
        dots(c, C.white, [3, 10, 6, 10, 7, 9, 11, 10, 0, 10, -1, 9, 0, 11]);
      },
      u: [2, 0, 6],
      s(c, used) {
        c.rect(2, 1, 11, 28, AVO);
        c.row(1, 2, 11, L(AVO));
        c.rect(2, 1, 3, 28, L(AVO)); // the doors: a thin step at the front
        c.col(4, 1, 28, D(AVO));
        c.row(10, 2, 3, D(AVO));
        c.rect(2, 27, 11, 28, mix(AVO, 0.45));
        for (let y = 4; y <= 24; y += 2) c.set(11, y, C.ironDark); // black coils at the back
        c.set(1, 6, BROWNP);
        c.set(1, 7, BROWNP);
        if (!used) {
          c.col(1, 14, 17, BROWNP);
          return;
        }
        /* the door open towards us: its inside with a shelf of jars, the fridge's shelves edge-on, light on the floor */
        c.col(2, 11, 26, blend(C.glow, AVO, 0.55));
        dots(c, P.CHROME, [2, 15, 2, 19, 2, 23]);
        c.rect(-5, 11, 1, 26, AVO);
        c.frame(-5, 11, 1, 26, SEAL);
        c.row(15, -4, 0, D(AVO));
        dots(c, C.bone, [-4, 14, -2, 14]);
        c.row(22, -4, 0, D(AVO));
        dots(c, hex('#6b2332'), [-3, 21, -3, 20]);
        c.set(-1, 21, C.white);
        c.row(28, -5, 1, C.glow);
      },
      sw: 13,
      su: [6, 0, 0],
    });
  }
  {
    const WG = hex('#6e5a48'), // woodgrain-effect
      COLD = hex('#bccfd2');
    add('fridge-under-counter-brown', {
      f(c, used) {
        c.rect(1, 1, 10, 13, CREAM);
        c.col(1, 1, 13, L(CREAM));
        c.row(1, 1, 10, L(CREAM));
        c.row(13, 1, 10, D(CREAM));
        c.clear(10, 1); // the dented corner
        c.set(9, 1, D(CREAM));
        c.set(10, 2, D(CREAM));
        if (!used) {
          c.row(3, 2, 9, mix(CREAM, 0.45)); // the recessed grip
          c.rect(2, 4, 9, 12, WG);
          c.row(4, 2, 9, L(WG));
          dots(c, D(WG), [3, 6, 3, 7, 3, 8, 5, 9, 5, 10, 5, 11, 7, 5, 7, 6, 7, 7, 8, 10, 8, 11]);
          dots(c, L(WG), [4, 10, 6, 7, 6, 8]);
          return;
        }
        hollow(c, 2, 2, 9, 12, CREAM);
        c.rect(3, 3, 8, 11, COLD);
        c.rect(3, 3, 8, 5, hex('#dfe4de')); // the ice box, frosted solid
        c.row(5, 3, 8, hex('#9fb4b8'));
        dots(c, hex('#9fb4b8'), [4, 4, 7, 3]);
        c.row(9, 3, 8, P.CHROME); // one wire shelf
        c.rect(4, 7, 4, 8, hex('#a0584a')); // a carton
        c.set(4, 7, C.white);
        c.row(8, 6, 7, C.white); // a plate under cling film
        c.row(7, 6, 7, hex('#8a6a4a'));
        c.rect(-5, 2, 0, 12, CREAM); // the door, from its inside
        c.frame(-5, 2, 0, 12, SEAL);
        c.row(9, -4, -1, D(CREAM));
        c.set(-3, 8, hex('#6b2332'));
      },
      u: [6, 0, 0],
      s(c, used) {
        c.rect(3, 1, 9, 13, CREAM);
        c.row(1, 3, 9, L(CREAM));
        c.row(13, 3, 9, D(CREAM));
        if (!used) {
          c.rect(1, 2, 2, 13, WG); // the door: a thin brown band at the front
          c.col(1, 2, 13, L(WG));
          c.row(1, 1, 2, CREAM);
          c.set(1, 3, mix(CREAM, 0.45));
          return;
        }
        c.col(3, 2, 12, COLD);
        c.rect(-5, 2, 2, 12, WG); // the door hanging open towards us
        c.row(2, -5, 2, CREAM);
        c.row(3, -5, 2, mix(CREAM, 0.45));
        dots(c, D(WG), [-3, 5, -3, 6, -3, 7, -1, 8, -1, 9, -1, 10, 1, 5, 1, 6]);
        c.row(14, -4, 2, COLD); // cold light on the floor
      },
      sw: 11,
      su: [6, 0, 0],
    });
  }

  /* ---------- cookers ---------- */
  add('tabletop-cooker-two-ring', {
    f(c, used) {
      c.rect(1, 3, 10, 8, CREAM);
      c.row(3, 1, 10, L(CREAM));
      c.col(1, 3, 8, L(CREAM));
      c.row(2, 2, 4, used ? HOT : C.ironDark); // two rings on the top
      c.row(2, 7, 9, used ? HOT : C.ironDark);
      c.rect(2, 4, 7, 8, D(CREAM)); // the little oven door, chrome-rimmed
      c.frame(2, 4, 7, 8, P.CHROME);
      const win = used ? AMBER : hex('#3a3f44');
      c.rect(4, 5, 5, 7, win); // its round window
      c.set(3, 6, win);
      c.set(6, 6, win);
      if (used) c.set(4, 6, L(AMBER));
      c.set(9, 5, P.BLACKP);
      c.set(9, 7, P.BLACKP);
      c.set(9, 4, hex('#9a7a52')); // grease
      c.row(9, 1, 2, C.ironDark);
      c.row(9, 9, 10, C.ironDark);
      if (!used) return;
      c.rect(1, 0, 5, 1, P.STEEL); // a pan of beans
      c.col(1, 0, 1, L(P.STEEL));
      c.row(-1, 2, 4, hex('#a8542e'));
      c.row(0, 6, 8, P.BLACKP);
      steam(c, 2, -2, 3);
      steam(c, 4, -3, 2);
    },
    u: [0, 6, 0],
    s(c, used) {
      c.rect(1, 3, 8, 8, CREAM);
      c.row(3, 1, 8, L(CREAM));
      c.col(1, 3, 8, P.CHROME); // the oven door edge-on
      c.row(2, 2, 3, used ? HOT : C.ironDark);
      c.row(2, 5, 7, used ? HOT : C.ironDark);
      c.set(8, 5, D(CREAM));
      dots(c, hex('#9a7a52'), [5, 5, 6, 7]);
      c.set(2, 9, C.ironDark);
      c.set(7, 9, C.ironDark);
      if (!used) return;
      c.rect(4, 0, 7, 1, P.STEEL);
      c.row(-1, 5, 6, hex('#a8542e'));
      c.row(0, 1, 3, P.BLACKP);
      steam(c, 5, -2, 3);
    },
    sw: 10,
    su: [0, 6, 0],
  });
  {
    const W = P.ENAMEL,
      G = hex('#8c8e90'),
      GREASE = hex('#8a6a44');
    add('cooker-eye-level-grill', {
      f(c, used) {
        /* the grill box on its two chrome posts */
        c.rect(1, 1, 14, 5, W);
        c.row(1, 1, 14, L(W));
        c.row(5, 1, 14, G);
        c.rect(3, 3, 12, 4, used ? HOT : hex('#3a3a40'));
        c.set(2, 2, P.BLACKP);
        c.set(13, 2, P.BLACKP);
        c.col(2, 6, 8, P.CHROME);
        c.col(13, 6, 8, P.CHROME);
        /* the hob of four plates */
        c.rect(1, 9, 14, 10, G);
        c.row(9, 2, 5, C.ironDark);
        c.row(9, 10, 13, C.ironDark);
        c.row(8, 5, 6, C.iron);
        c.row(8, 9, 10, C.iron);
        /* the body: knobs, and a glass-fronted oven with chrome trim */
        c.rect(1, 11, 14, 24, W);
        c.col(1, 11, 24, L(W));
        dots(c, P.BLACKP, [3, 11, 5, 11, 10, 11, 12, 11]);
        c.set(8, 11, hex('#6a665e')); // the cracked knob
        c.row(13, 4, 11, P.CHROME); // the door handle
        c.frame(3, 15, 12, 22, P.CHROME);
        if (used) {
          c.rect(4, 16, 11, 21, AMBER);
          c.row(19, 4, 11, D(AMBER));
          c.rect(6, 17, 9, 18, hex('#7a4a2a'));
        } else pane(c, 4, 16, 11, 21, hex('#3d4a50'));
        c.row(24, 1, 14, C.ironDark);
        dots(c, GREASE, [6, 10, 7, 10, 2, 12, 13, 14, 13, 15, 2, 23, 5, 5, 9, 5]);
        if (!used) return;
        c.row(4, 3, 12, hex('#7a2a20')); // the rack
        c.rect(4, 3, 6, 3, TOAST); // toast under the grill
        c.rect(9, 3, 11, 3, TOAST);
        smoke(c, 5, 0, 4);
        smoke(c, 10, 0, 3);
      },
      u: [0, 4, 0],
      s(c, used) {
        c.rect(2, 1, 11, 5, W); // the grill box overhanging the hob
        c.row(1, 2, 11, L(W));
        c.row(5, 2, 11, G);
        c.rect(2, 3, 3, 4, used ? HOT : hex('#3a3a40'));
        c.rect(9, 6, 10, 8, P.CHROME); // its posts, at the back
        c.rect(2, 9, 11, 10, G);
        c.row(8, 3, 4, C.iron);
        c.row(8, 6, 7, C.iron);
        c.rect(2, 11, 11, 24, W);
        c.col(2, 11, 24, P.CHROME);
        c.col(3, 11, 24, L(W));
        c.set(1, 11, P.BLACKP);
        c.set(1, 13, P.CHROME);
        c.row(24, 2, 11, C.ironDark);
        dots(c, GREASE, [6, 12, 9, 15, 5, 22, 7, 5]);
        if (!used) return;
        c.row(5, 3, 8, HOT); // the red glow under the hood
        dots(c, blend(HOT, C.flameLight, 0.5), [4, 6, 6, 6, 7, 7]);
        c.set(2, 16, AMBER);
        c.set(2, 18, AMBER);
        smoke(c, 2, 0, 4);
      },
      sw: 13,
      su: [0, 4, 0],
    });
  }
  add('hot-plate-single-ring', {
    h: 6,
    f(c, used) {
      const G = hex('#8c8e90');
      c.row(1, 2, 6, used ? hex('#a8402c') : C.ironDark);
      if (used) c.row(1, 3, 5, HOT);
      c.rect(1, 2, 7, 3, G);
      c.row(2, 1, 7, L(G));
      c.set(4, 3, P.BLACKP);
      if (used) c.set(5, 3, L(P.BLACKP));
      c.set(2, 4, C.ironDark);
      c.set(6, 4, C.ironDark);
      if (used) dots(c, hex('#c8a898'), [3, -2, 5, -3]); // heat shimmer
    },
    u: [0, 4, 0],
    s(c, used) {
      const G = hex('#8c8e90');
      c.row(1, 3, 5, used ? hex('#a8402c') : C.iron); // the round plate, seen a little from above
      c.row(2, 2, 6, used ? HOT : C.ironDark);
      c.rect(1, 3, 7, 3, G);
      c.set(1, 3, P.BLACKP);
      c.set(2, 4, C.ironDark);
      c.set(6, 4, C.ironDark);
      if (used) dots(c, hex('#c8a898'), [3, -2, 5, -3]);
    },
    sw: 9,
    su: [0, 4, 0],
  });
  add('cooker-hood-brown', {
    f(c, used) {
      const B = hex('#6a4a38');
      c.poly(
        [
          [4, 1],
          [11, 1],
          [14, 4],
          [1, 4],
        ],
        B,
      );
      c.row(1, 4, 11, L(B));
      c.line(4, 1, 1, 4, L(B));
      c.rect(1, 5, 14, 6, B);
      c.row(5, 1, 14, P.CHROME);
      c.set(10, 6, P.BLACKP);
      c.set(12, 6, used ? P.LEDR : P.BLACKP);
      c.set(3, 6, used ? C.glow : hex('#8a8468'));
      if (!used) return;
      c.row(7, 2, 13, hex('#7a7868')); // the greasy mesh underneath
      for (let y = 8; y <= 12; y++) for (let x = 4 - (y - 8); x <= 9 + (y - 8); x++) c.set(x, y, (x + y) % 2 ? LIGHT : C.glow); // the cone of lamplight
      steam(c, 12, 12, 4);
      steam(c, 14, 11, 2);
    },
    us: [16, 14],
    s(c, used) {
      const B = hex('#6a4a38');
      c.poly(
        [
          [5, 1],
          [7, 1],
          [7, 4],
          [1, 4],
        ],
        B,
      );
      c.line(5, 1, 1, 4, L(B));
      c.rect(1, 5, 7, 6, B);
      c.row(5, 1, 7, P.CHROME);
      c.row(6, 2, 6, hex('#7a7868')); // mesh glimpsed underneath
      if (!used) return;
      for (let y = 7; y <= 12; y++) for (let x = 2 - ((y - 7) >> 1); x <= 5 + ((y - 7) >> 1); x++) c.set(x, y, (x + y) % 2 ? LIGHT : C.glow);
      steam(c, 6, 11, 4);
    },
    sw: 9,
    sus: [9, 14],
  });
  add('food-slicer-rotary-home', {
    f(c, used) {
      c.rect(1, 5, 10, 6, WHITEP); // the sledge
      c.row(5, 1, 10, L(WHITEP));
      c.row(6, 1, 10, D(WHITEP));
      c.rect(1, 3, 4, 4, WHITEP); // the carriage
      c.col(4, 2, 4, L(WHITEP));
      c.set(2, 6, BROWNP); // the thickness dial
      c.set(5, 5, P.PINK); // a smear of ham fat
      c.col(1, 2, 4, L(WHITEP));
      if (!used) {
        ball(c, 5, 1, 10, 6, P.STEEL); // the round blade, standing
        c.rect(7, 3, 8, 4, C.iron);
        dots(c, D(P.STEEL), [5, 3, 7, 1, 10, 4, 8, 6]); // its teeth
        return;
      }
      c.oval(5, 1, 10, 6, L(P.STEEL)); // the blade a silver blur
      c.dither(5, 1, 10, 6, C.white);
      c.rect(2, 2, 3, 3, hex('#b06a66')); // the ham on the carriage
      dots(c, P.PINK, [11, 2, 12, 4]); // thin slices falling
      c.row(6, 11, 14, C.white); // onto a plate
      c.row(5, 12, 13, P.PINK);
    },
    u: [0, 0, 5],
    s(c, used) {
      c.rect(1, 5, 6, 6, WHITEP);
      c.row(5, 1, 6, L(WHITEP));
      c.rect(1, 3, 3, 4, WHITEP); // the carriage in front
      c.row(3, 1, 3, L(WHITEP));
      if (!used) {
        c.col(5, 1, 5, P.STEEL); // the blade edge-on
        c.set(5, 1, L(P.STEEL));
        return;
      }
      c.col(5, 1, 5, C.white);
      dots(c, L(P.STEEL), [4, 1, 4, 3, 6, 2, 6, 4]);
      c.rect(1, 2, 2, 2, hex('#b06a66'));
      dots(c, P.PINK, [8, 2, 8, 4]);
      c.row(6, 7, 9, C.white);
    },
    sw: 8,
    su: [0, 0, 4],
  });
  {
    const WOODG = hex('#6a4c34'),
      GL = hex('#3a2c28'); // brown-tinted glass
    add('microwave-woodgrain-dial', {
      f(c, used) {
        c.rect(1, 1, 12, 7, WOODG);
        c.row(1, 1, 12, L(WOODG));
        c.row(7, 1, 12, D(WOODG));
        c.rect(2, 2, 8, 6, used ? AMBER : GL);
        c.rect(9, 2, 11, 6, hex('#2e2a2c'));
        c.rect(10, 2, 11, 3, P.BEIGE); // two big ribbed dials
        c.rect(10, 5, 11, 6, P.BEIGE);
        c.set(11, 3, D(P.BEIGE));
        c.set(11, 6, D(P.BEIGE));
        if (!used) {
          c.set(3, 3, L(L(GL)));
          c.set(6, 5, hex('#54362c')); // a faint burn mark inside
          return;
        }
        c.rect(3, 3, 7, 4, hex('#dcb85c'));
        c.row(5, 3, 7, C.white); // the plate turning
        c.rect(4, 4, 5, 4, hex('#7a4a2a'));
        c.row(6, 2, 8, D(AMBER));
        c.set(9, 4, P.LEDR);
      },
      s(c, used) {
        c.rect(2, 1, 10, 7, WOODG);
        c.row(1, 2, 10, L(WOODG));
        c.row(7, 2, 10, D(WOODG));
        c.col(2, 2, 6, used ? AMBER : GL); // the door's edge
        for (const y of [3, 5]) for (let x = 5; x <= 9; x += 2) c.set(x, y, D(D(WOODG))); // vents along the flank
        c.set(1, 2, P.BEIGE); // the dials as nubs
        c.set(1, 5, P.BEIGE);
        if (!used) return;
        dots(c, C.glow, [1, 3, 1, 4, 1, 6]);
        dots(c, C.ash, [12, 2, 12, 4, 12, 6]); // a faint hum at the vents
      },
      sw: 12,
      su: [0, 0, 2],
    });
  }

  /* ---------- on the table ---------- */
  {
    const O = hex('#b8642c'),
      pal = {
        o: O,
        O: L(O),
        d: D(O),
        s: P.CHROME,
        r: hex('#a8423a'),
        g: hex('#5f8a5a'),
        b: hex('#4a6a8c'),
        k: P.BLACKP,
        y: hex('#d8b850'),
        Y: hex('#e8d890'),
        R: P.LEDR,
        L: mix(P.LEDR, 0.4),
      };
    const fondue = (c, used, quarter) => {
      if (!used) return art(c, 1, 1, ['r..g..b', '.s.s.s.', 'ooooooo', 'Ooooood', '.ooood.', '.kkLkk.'], pal);
      if (quarter) return art(c, 1, -2, ['.....r.', '....s..', '...s...', 'r.sY...', '.sy.Y..', 'oyyyyyo', 'Ooooood', '.ooood.', '.kkRkk.'], pal);
      art(c, 1, -2, ['......b', '.....s.', '....y..', 'r..gy..', '.s.sYY.', 'oyYyyyo', 'Ooooood', '.ooood.', '.kkRkk.'], pal);
    };
    add('fondue-set-electric', { f: (c, used) => fondue(c, used, false), s: (c, used) => fondue(c, used, true), sw: 9, u: [0, 3, 0], su: [0, 3, 0] });
  }
  {
    const W = WHITEP,
      pal = {
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        g: hex('#7f98a0'),
        G: hex('#b8d0d4'),
        h: hex('#b9b4a4'),
        r: mix(P.LEDR, 0.5),
        R: P.LEDR,
        s: STEAM,
      };
    add('kettle-jug-white-plastic', {
      f(c, used) {
        art(c, 1, 1, ['..lww.', 'lwwwhh', '.lgw.h', '.lgw.h', '.lgw.h', '.lwwrh', '.lwwd.', 'DDDDD.'], pal);
        if (!used) return;
        art(c, 1, 1, ['......', '......', '..G...', '..g...', '..G...', '....R.'], pal);
        steam(c, 0, 0, 3);
        steam(c, 3, 0, 4);
      },
      u: [1, 4, 0],
      s(c, used) {
        art(c, 1, 1, ['.lww.', 'lwdww', 'lwdww', 'lwwgw', 'lwwgw', 'lwwgw', 'lwwwd', 'DDDDD'], pal);
        if (!used) return;
        dots(c, pal.G, [4, 4, 4, 6]);
        steam(c, 3, 0, 5);
        steam(c, 2, -1, 3);
      },
      sw: 7,
      su: [0, 5, 0],
    });
  }
  {
    const cu = (k) => {
      const Cu = k ? hex('#c0703e') : hex('#94583a');
      return { c: Cu, l: L(Cu), d: D(Cu), g: hex('#6f8a6a'), k: P.BAKELITE, n: L(P.BAKELITE), s: STEAM, f: hex('#7a6a50') };
    };
    add('kettle-dome-copper-electric', {
      f(c, used) {
        art(c, 1, 1, ['...kkkk.', '..k....k', '..k.nn.k', '..lcccc.', 'c.lccccd', 'cclcccgd', '.clccgdd', '..dddd..'], cu(used));
        if (!used) return;
        dots(c, STEAM, [0, 4, -1, 3, -1, 2, -2, 1, -1, 0, -2, -1, -1, -2]); // a long whistling plume
      },
      u: [3, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['...k...', '...k...', '..nnn..', '.lcccd.', 'lccccgd', 'lcdccgd', 'lccccdd', '.dddd.f'], cu(used));
        c.set(9, 8, hex('#7a6a50')); // the cloth flex trailing behind
        if (!used) return;
        steam(c, 3, 4, 2);
        steam(c, 2, 2, 5);
      },
      sw: 11,
      su: [0, 3, 0],
    });
  }
  {
    const pal = (on) => ({
      c: P.CHROME,
      l: L(P.CHROME),
      d: D(P.CHROME),
      m: hex('#8a7f76'),
      b: P.BAKELITE,
      k: on ? HOT : hex('#34323a'),
      f: C.ironDark,
      t: TOAST,
      T: L(TOAST),
      e: D(TOAST),
    });
    add('toaster-chrome-rounded-1950s', {
      f(c, used) {
        art(c, 1, 1, ['..lkkkkc.', '.llcccccd', 'blccmcccb', 'blcccmcdb', '.ccmccdd.', '.ff...ff.'], pal(used));
        c.set(9, used ? 4 : 2, P.BAKELITE); // the lever
        if (!used) return;
        art(c, 3, -2, ['.eeee', 'tTTTt', 'tTTTt'], pal(used)); // two slices just popped up
        smoke(c, 8, -1, 3);
      },
      u: [0, 5, 0],
      s(c, used) {
        art(c, 1, 1, ['.lkck.', 'lccccd', 'lcbbcd', 'lcbbcd', '.cccd.', '.f..f.'], pal(used));
        if (!used) return;
        art(c, 1, -2, ['.t.t..', '.T.T..', '.T.T..'], pal(used));
        smoke(c, 5, -1, 3);
      },
      sw: 8,
      su: [0, 5, 0],
    });
  }
  {
    const pal = (on) => ({
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      b: BROWNP,
      B: L(BROWNP),
      k: on ? HOT : hex('#34323a'),
      v: P.BLACKP,
      n: hex('#8a6a44'),
      t: mix(CREAM, 0.55),
      o: hex('#9a8a6a'),
    });
    add('toaster-four-slot-cream', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['.lkkkkckkkk.', 'Bllllllllllb', 'Bcvccccccvcb', 'Bcccccncccdb', 'Bcccccccccdb', '.ttttotttot.'].map((r) => r.slice(0, 11)),
            pal(false),
          );
        art(c, 1, 1, ['.lkkkkckkkk', 'Blllllllllb', 'Bcccccccccb', 'Bcccccncccb', 'Bcvcccccvdb', '.ttttotttt.'], pal(true));
        smoke(c, 4, 0, 3);
        smoke(c, 8, 0, 2);
      },
      u: [0, 4, 0],
      s(c, used) {
        art(c, 1, 1, ['.kck.', 'BBBBb', 'BbbBb', 'BbbBb', 'BBBbb', 'ttttt'], pal(used));
        c.set(0, 6, pal(used).t); // the crumb tray poking out
        if (used) smoke(c, 3, 0, 3);
      },
      sw: 7,
      su: [1, 4, 0],
    });
  }
  {
    const W = WHITEP,
      pal = {
        w: W,
        l: L(W),
        d: D(W),
        D: mix(W, 0.5),
        k: P.BLACKP,
        g: mix(P.LEDG, 0.45),
        G: P.LEDG,
        r: mix(P.LEDR, 0.45),
        p: hex('#3a3a40'),
        t: TOAST,
        T: L(TOAST),
        b: hex('#5a3a22'),
        c: hex('#6a4a2a'),
        s: STEAM,
      };
    add('sandwich-toaster-clam', {
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.llgrww.', 'lwwkkwwd', '.DDDDDD.'], pal);
        /* open: the lid stands up at the back, two branded sandwiches on the plate */
        art(
          c,
          1,
          1,
          ['..s..s..', '.s....s.', '.llllll.', '.lppppd.', '.lppppd.', '.TbT.TbT', 'tbTtttbT', 'lwGkkrwd', '.DDDDDD.'].map((r) => r.slice(0, 8)),
          pal,
        );
      },
      us: [10, 11],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.lwwwwc', 'kwwwwwc', '.DDDDD.'], pal);
        art(c, 1, 1, ['.s.l...', 's..pl..', '.s.ppl.', '....ppl', '.tTt.pc', 'kwwwwwc', '.DDDDD.'], pal);
      },
      sw: 9,
      sus: [9, 9],
    });
  }
  {
    const pal = (on) => ({
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      k: P.BAKELITE,
      y: on ? C.glow : hex('#9a9272'),
      Y: on ? C.white : hex('#aaa282'),
      f: on ? hex('#e0d8a8') : C.paper,
      p: hex('#8a8068'),
      h: hex('#5a5650'),
      g: on ? STEAM : hex('#7f98a0'),
      t: hex('#8a5e36'),
      T: hex('#6a4426'),
      s: STEAM,
    });
    add('teasmade-bedside', {
      h: 10,
      f(c, used) {
        art(
          c,
          1,
          1,
          ['.kk..yY..k..', 'lcccpppp.lc.', 'lccdpffplccd', 'lccdpfhplccd', 'lccdpgpplccd', 'lccdpppp.cd.', 'tttttttttttt', 'TTTTTTTTTTTT'],
          pal(used),
        );
        if (!used) return;
        steam(c, 10, 0, 3);
        steam(c, 2, 0, 2);
      },
      u: [0, 4, 0],
      s(c, used) {
        art(c, 1, 1, ['.kk.yk.', 'lccdcc.', 'lccdccd', 'lccdccd', 'lccdccd', 'lccdcd.', 'ttttttt', 'TTTTTTT'], pal(used));
        if (used) steam(c, 5, 0, 3);
      },
      sw: 9,
      su: [0, 4, 0],
    });
  }

  /* ---------- coffee and tea ---------- */
  {
    const S = hex('#8d8f92'), // brushed steel gone dull
      pal = (on) => ({
        s: S,
        l: L(S),
        d: D(S),
        g: on ? hex('#6a4024') : hex('#a8c0c4'),
        G: on ? hex('#8a5a34') : hex('#c8d8d8'),
        k: P.BAKELITE,
        b: hex('#5a3a22'),
        r: on ? P.LEDR : mix(P.LEDR, 0.4),
      });
    add('coffee-percolator-electric', {
      w: 8,
      f(c, used) {
        art(c, 1, 1, ['..G...', '.lsd..', 'slsdkk', 'blsd.k', '.lsd.k', '.lsd.k', '.lsdkk', '.lsd..', 'llssd.', 'kkrkk.'], pal(used));
        if (used) steam(c, 0, 1, 3);
      },
      u: [1, 3, 0],
      s(c, used) {
        art(c, 1, 1, ['..G..', '.lsd.', '.lsd.', '.sbs.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', 'llssd', 'kkrkk'], pal(used));
        c.set(3, 3, D(S)); // the spout, pointing at us
        if (used) steam(c, 3, 0, 3);
      },
      sw: 7,
      su: [0, 3, 0],
    });
  }
  {
    const B = hex('#5e4434'),
      pal = (on) => ({
        b: B,
        l: L(B),
        F: hex('#7a5a44'),
        D: mix(B, 0.55),
        n: on ? hex('#4a2c1a') : P.BLACKP,
        k: P.BLACKP,
        g: hex('#8aa4a8'),
        G: hex('#b4c8c8'),
        c: hex('#3e2618'),
        h: C.ironDark,
        o: on ? hex('#e08a2c') : hex('#7a4a22'),
        d: D(B),
        s: STEAM,
      });
    add('filter-coffee-machine-1980s', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['lllllll', 'bFFFFFd', 'bFFFFFd', 'DDDnDDD', 'DkkkkkD', 'DGgggkD', 'DGgggkD', 'DGcccgD', 'hhhhhhh', 'bbbbbod'],
            pal(false),
          );
        art(c, 1, 1, ['lllllll', 'bFFFFFd', 'bFFsFFd', 'DDsnDDD', 'DkkkkkD', 'DGgcgkD', 'DGccckD', 'DGcccgD', 'hhhhhhh', 'bbbbbod'], pal(true));
      },
      s(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['lllllll', 'FFFFbbd', '.FFdbbd', '..n.bbd', '.kkkbbd', 'kGggbbd', 'kGggbbd', '.Gccbbd', 'hhhhbbd', 'bobbbbd'],
            pal(false),
          );
        art(c, 1, 1, ['lllllll', 'FFFFbbd', '.FFdbbd', '.sn.bbd', '.kkkbbd', 'kGgcbbd', 'kGccbbd', '.Gccbbd', 'hhhhbbd', 'bobbbbd'], pal(true));
        steam(c, 0, 3, 2);
      },
      sw: 9,
      su: [1, 0, 0],
    });
  }
  {
    const A = hex('#a2a4a4'), // dented aluminium
      pal = { a: A, l: L(A), d: D(A), k: P.BLACKP, w: hex('#d8d4c4'), t: hex('#7a4a2a'), c: C.white, C: D(C.white), s: STEAM };
    add('tea-urn-village-hall', {
      f(c, used) {
        art(c, 1, 1, ['...k...', '..lll..', '.laaad.', 'klaaadk', 'klaaadk', '.laaad.', '.ladad.', '.lakad.', '.lwkad.', '.laawd.', '.ddddd.'], pal);
        if (!used) return;
        art(c, 3, 9, ['.t.', 'ctc', 'cCc'], pal); // a cup filling under the tap
        steam(c, 2, 0, 3);
        steam(c, 5, 1, 4);
      },
      u: [0, 4, 0],
      s(c, used) {
        art(c, 3, 1, ['...k...', '..lll..', '.laaad.', '.laaadk', '.laaadk', '.laaad.', '.ladad.', '.laaad.', '.laaad.', '.laaad.', '.ddddd.'], pal);
        c.set(3, 8, P.BLACKP); // the tap, sticking out
        c.set(2, 8, P.BLACKP);
        c.set(3, 9, pal.w);
        if (!used) return;
        c.set(2, 9, pal.t); // pouring
        art(c, 1, 10, ['ctc', 'cCc'], pal);
        steam(c, 5, 0, 3);
        steam(c, 7, 1, 4);
      },
      sw: 11,
      su: [0, 4, 0],
    });
  }

  /* ---------- mixers and choppers ---------- */
  {
    const PK = hex('#c9a394'), // pale pink enamel faded to flesh
      pal = {
        p: PK,
        l: L(PK),
        d: D(PK),
        c: P.CHROME,
        s: P.CHROME,
        S: C.white,
        b: hex('#d8d0b4'),
        B: hex('#e8e2cc'),
        e: hex('#b4ac90'),
        k: P.BLACKP,
        D: mix(PK, 0.5),
        w: hex('#e4dcc0'),
        W: hex('#cfc49c'),
      };
    add('stand-mixer-pastel', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            [
              '..lpppd..',
              '.lpppppd.',
              '.lpcccpd.',
              '..ppppd..',
              '...s.s...',
              'BBbbbbbbe',
              'Bbbbbbbbe',
              '.Bbbbbbe.',
              '..bbbbe..',
              'lppppkppd',
              'DDDDDDDDD',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '..lpppd..',
            '.lpppppd.',
            '.lpcccpd.',
            '..ppppd.w',
            'w.sSsSs..',
            'BWwwwwwbe',
            'Bbbwbbbbe',
            '.Bbbbbbe.',
            '..bbbbe..',
            'lppppkppd',
            'DDDDDDDDD',
          ],
          pal,
        );
      },
      s(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            [
              '..lppppppp.',
              '.lppppppppd',
              '.ppcpppppdd',
              '..s.s..lppd',
              '..s.s..lppd',
              'BBbbbe.lppd',
              'Bbbbbe.lkpd',
              '.Bbbe..lppd',
              '..bbe..lppd',
              'lppppppppdd',
              'DDDDDDDDDDD',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '..lppppppp.',
            '.lppppppppd',
            '.ppcpppppdd',
            '.w.s.s.lppd',
            'w.sSsS.lppd',
            'BWwwwe.lppd',
            'Bbbwbe.lkpd',
            '.Bbbe..lppd',
            '..bbe..lppd',
            'lppppppppdd',
            'DDDDDDDDDDD',
          ],
          pal,
        );
      },
      sw: 13,
    });
  }
  {
    const G = hex('#b8943e'), // harvest gold
      pal = { g: G, l: L(G), d: D(G), w: WHITEP, k: P.BLACKP, s: P.CHROME, S: C.white, m: hex('#b8bcc0'), y: hex('#d8cfa0') };
    add('hand-mixer-electric', {
      h: 9,
      f(c, used) {
        if (!used) return art(c, 1, 1, ['.wwww.', 'ww..ww', 'llllgg', 'lggkgd', '.s.s..', '.s.s..', '.s.s..'], pal);
        art(c, 1, 1, ['.wwww.', 'ww..ww', 'llllgg', 'lgkggd', '.s.s..', 'mSmSm.', 'SmSmS.'], pal);
        dots(c, pal.y, [-1, 6, 7, 5, 8, 7]); // spatters
      },
      u: [2, 0, 2],
      s(c, used) {
        if (!used) return art(c, 1, 1, ['.w.', '.w.', 'lgg', 'lgd', '.s.', '.s.', '.s.'], pal);
        art(c, 1, 1, ['.w.', '.w.', 'lgg', 'lgd', '.s.', 'mSm', 'SmS'], pal);
        dots(c, pal.y, [-1, 6, 5, 5]);
      },
      sw: 5,
      su: [2, 0, 2],
    });
  }
  {
    const W = WHITEP,
      GL = hex('#a9b9b6'), // a clear bowl, scratched and clouded
      pal = (on) => ({
        w: W,
        l: L(W),
        d: D(W),
        g: GL,
        G: L(GL),
        t: hex('#bccac6'),
        b: BROWNP,
        B: on ? HOT : BROWNP,
        s: P.STEEL,
        o: hex('#c8742e'),
        O: hex('#dc9a4a'),
        k: W,
      });
    add('food-processor-1980s', {
      f(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['....tt.', '....tt.', 'GGGGGGg', 'Gggggtg', 'Ggggggg', 'Gtggggg', 'Gggsggg', 'lllllll', 'wbwbwbd', 'wwwwwwd'],
            pal(false),
          );
        art(c, 1, 1, ['....tt.', '....tt.', 'GGGGGGg', 'GgOgogg', 'GoOoOog', 'GOoOoOg', 'GoOsOog', 'lllllll', 'wbwBwbd', 'wwwwwwd'], pal(true));
      },
      s(c, used) {
        if (!used)
          return art(
            c,
            1,
            1,
            ['.tt.....', '.tt.....', 'GGGGGg..', 'Gggggkkk', 'Gggggg.k', 'Ggtggg.k', 'Gggsgkkk', 'llllll..', 'wwwwwd..', 'wwwwwd..'],
            pal(false),
          );
        art(
          c,
          1,
          1,
          ['.tt.....', '.tt.....', 'GGGGGg..', 'GgOogkkk', 'GoOoOg.k', 'GOoOog.k', 'GoOsOkkk', 'llllll..', 'wwwwwd..', 'wwwwwd..'],
          pal(true),
        );
      },
      sw: 10,
    });
  }
  {
    const pal = {
      c: CREAM,
      l: L(CREAM),
      d: D(CREAM),
      D: mix(CREAM, 0.5),
      s: P.CHROME,
      k: P.BLACKP,
      r: C.rust,
      t: P.TIN,
      T: L(P.TIN),
      p: hex('#a8423a'),
      P: C.paper,
    };
    add('can-opener-electric', {
      f(c, used) {
        art(c, 1, 1, used ? ['....', 'ssss', 'lkkd', 'lskd', 'lrcd', 'lccd', 'DDDD'] : ['.ss.', 'ssss', 'lkkd', 'lskd', 'lrcd', 'lccd', 'DDDD'], pal);
        if (!used) return;
        art(c, 1, 4, ['TTTt', 'pPpp', 'pPpp', 'tttt'], pal); // a tin clamped under the magnet, its lid lifting
        c.set(4, 3, pal.T);
      },
      s(c, used) {
        art(
          c,
          2,
          1,
          ['.sss', '.lcd', 'sscd', '.lcd', '.lcd', '.lcd', '.DDD'].map((r) => r.slice(1)),
          pal,
        );
        c.row(1, 1, 3, P.CHROME); // the lever sticking out
        c.set(1, 3, P.CHROME);
        if (!used) return;
        art(c, -2, 3, ['TTT', 'pPp', 'pPp', 'ttt'], pal); // the tin hanging and turning
        c.set(-2, 2, pal.T);
      },
      sw: 6,
      su: [3, 0, 0],
    });
  }
  //__MORE__
};
