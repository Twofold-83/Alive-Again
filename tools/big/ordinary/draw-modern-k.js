/* Ordinary: modern, part k — what stands and trundles in the street now: a self-checkout, a bank of parcel
 * lockers, a delivery robot and a delivery drone. The two cabinets are shapes with H.screen and H.led; the robot
 * and the drone are pixel art in text. On: a screen lit cold, a lamp, a blur, a small light — never a word.
 * A picture with light or a blur around it finishes itself (shade, outline), puts the soft pixels on afterwards
 * and returns false; its used canvas is its own (us, sus), with the art moved in by ox, oy. */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art } = H;

  const GREY = hex('#85878d'), // a grey stand, powder-coated
    GREYD = hex('#5d5f66'),
    SEAM = hex('#4a4b53'),
    BLK = P.BLACKP,
    LIFT = hex('#5c5a66'),
    PIT = hex('#17151b'),
    WHT = hex('#cbc7ba'),
    YEL = hex('#b3963c'), // locker yellow, weathered
    CARD = hex('#9a7a52'),
    PALE = hex('#c5d8d8'),
    RED = hex('#c8463a'),
    REDA = hex('#8a3a36'), // red light in the air
    GRN = hex('#7ab868'),
    GRNA = hex('#4f7a4a'),
    AIR = hex('#58798a'), // cold screen light in the air
    BLUR = blend(C.ash, C.stoneDark, 0.3),
    TAG = hex('#7c4a72'); // spray paint

  /** The drawing calls moved by ox, oy; air() sets soft pixels only where nothing is drawn. */
  const at = (c, ox, oy) => ({
    rect: (x0, y0, x1, y1, col) => c.rect(x0 + ox, y0 + oy, x1 + ox, y1 + oy, col),
    box: (x0, y0, x1, y1, col) => c.box(x0 + ox, y0 + oy, x1 + ox, y1 + oy, col),
    row: (y, x0, x1, col) => c.row(y + oy, x0 + ox, x1 + ox, col),
    col: (x, y0, y1, col) => c.col(x + ox, y0 + oy, y1 + oy, col),
    set: (x, y, col) => c.set(x + ox, y + oy, col),
    line: (x0, y0, x1, y1, col) => c.line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, col),
    poly: (pts, col) =>
      c.poly(
        pts.map(([x, y]) => [x + ox, y + oy]),
        col,
      ),
    screen: (x0, y0, x1, y1, on, col, off) => H.screen(c, x0 + ox, y0 + oy, x1 + ox, y1 + oy, on, col, off),
    led: (x, y, on, col) => H.led(c, x + ox, y + oy, on, col),
    dots: (col, pts) => {
      for (let i = 0; i < pts.length; i += 2) c.set(pts[i] + ox, pts[i + 1] + oy, col);
    },
    air: (col, pts) => {
      for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i] + ox, pts[i + 1] + oy)) c.set(pts[i] + ox, pts[i + 1] + oy, col);
    },
  });
  /** Finish a picture now, so that what is drawn after it stays soft. */
  const fin = (c) => (c.shade(), c.outline());

  /* ---------- the self-checkout ---------- */
  {
    const GLASS = hex('#2c3a40'),
      BAG = hex('#b9c2c0'),
      LAMP = hex('#6a5a58'), // the pole's lamp, dark
      CARTON = hex('#a8563e');
    add('self-checkout-kiosk', {
      w: 15,
      f(c, used) {
        const g = at(c, used ? 2 : 0, used ? 3 : 0);
        g.col(4, 3, 5, GREY); // the light pole
        g.rect(4, 1, 5, 2, used ? RED : LAMP);
        g.set(4, 1, used ? hex('#f0b0a0') : L(LAMP));
        g.box(1, 6, 8, 11, GREY); // the head with the touch screen
        g.screen(2, 7, 7, 10, used, PALE);
        if (used) g.dots(RED, [4, 7, 5, 7, 4, 8, 5, 8, 3, 9, 4, 9, 5, 9, 6, 9]); // a warning, blank
        g.rect(1, 12, 8, 13, GREYD); // the scanner bed under the screen
        g.row(12, 2, 7, GLASS);
        g.set(3, 12, hex('#4c5c62'));
        if (used) g.row(12, 4, 6, RED);
        g.box(1, 14, 8, 20, GREY); // the cabinet
        g.row(15, 2, 4, PIT); // where the receipt comes out
        g.rect(6, 15, 7, 17, BLK); // the card reader
        g.set(6, 15, LIFT);
        g.led(7, 16, used, GRN);
        g.rect(2, 18, 4, 19, GREYD); // the coin door
        g.set(4, 18, hex('#9a9da4'));
        g.row(20, 1, 8, SEAM);
        g.row(14, 9, 13, P.CHROME); // the bagging shelf
        g.set(9, 14, L(P.CHROME));
        g.rect(9, 15, 13, 20, GREYD);
        g.col(9, 15, 20, SEAM);
        g.row(20, 9, 13, SEAM);
        g.col(13, 8, 13, P.CHROME); // the bag rack
        g.row(8, 11, 13, P.CHROME);
        g.rect(11, 9, 11, 12, BAG);
        g.set(11, 12, D(BAG));
        g.set(11, 9, L(BAG));
        if (!used) return;
        g.rect(2, 16, 3, 17, C.paper); // a receipt nobody takes
        g.rect(9, 12, 10, 13, CARTON); // the unexpected item
        g.set(9, 12, L(CARTON));
        fin(c);
        g.air(REDA, [2, 0, 7, 0, 3, -1, 6, -1, 4, -2, 2, 2, 7, 2, 1, 1, 8, 1, 5, -2, 0, -1, 9, -1, 6, 3]);
        g.air(RED, [3, 1, 6, 1, 3, 2, 6, 2, 4, 0, 5, 0]);
        return false;
      },
      us: [18, 25],
      /* in profile: a low deep cabinet, the scanner bed sticking out in front of it, the screen a slab leaning
         back on the bed, and the thin light pole standing tall at the back — nothing in the middle but air */
      s(c, used) {
        const g = at(c, used ? 2 : 0, used ? 3 : 0);
        g.col(11, 3, 11, GREY); // the light pole, at the back
        g.rect(11, 1, 12, 2, used ? RED : LAMP);
        g.set(11, 1, used ? hex('#f0b0a0') : L(LAMP));
        for (let y = 5; y <= 11; y++) {
          const x = 3 + ((12 - y) >> 1); // the screen, leaning back: its face to the left
          g.row(y, x, x + 2, GREY);
          g.set(x + 2, y, GREYD);
          g.set(x, y, used ? PALE : y === 6 ? hex('#4c5c62') : P.SCREEN);
        }
        g.row(5, 7, 8, L(GREY));
        g.set(6, 5, GREY);
        g.rect(1, 12, 11, 13, GREYD); // the scanner bed sticking out in front
        g.row(12, 1, 11, L(GREY));
        g.row(12, 1, 3, used ? RED : GLASS);
        g.box(3, 14, 11, 20, GREY); // the cabinet in profile
        g.rect(5, 16, 9, 19, GREYD); // its door
        g.col(5, 16, 19, SEAM);
        g.rect(2, 15, 2, 16, BLK); // the card reader on its front
        g.row(20, 3, 11, SEAM);
        g.row(15, 12, 14, P.CHROME); // the bagging shelf sticking out behind
        g.rect(12, 16, 14, 20, GREYD);
        g.row(20, 12, 14, SEAM);
        g.col(14, 9, 14, P.CHROME); // the bag rack
        g.set(13, 9, P.CHROME);
        g.rect(13, 10, 13, 13, BAG);
        g.set(13, 13, D(BAG));
        if (!used) return;
        g.rect(12, 13, 12, 14, CARTON);
        fin(c);
        g.air(REDA, [9, 0, 14, 0, 10, -1, 13, -1, 11, -2, 9, 2, 14, 2, 8, 1, 15, 1, 12, -2]);
        g.air(RED, [10, 1, 13, 1, 10, 2, 13, 2, 11, 0, 12, 0]);
        g.air(AIR, [2, 9, 3, 7, 1, 8, 2, 10, 4, 5, 0, 10]);
        return false;
      },
      sw: 16,
      sus: [19, 25],
    });
  }

  /* ---------- the parcel lockers ---------- */
  {
    const DOOR = hex('#8e9096'),
      DOORD = hex('#787a82');
    /** A locker door: a flat panel with a lit top edge and its little light. */
    const door = (g, x0, y0, x1, y1, col = DOOR, lit = false) => {
      g.rect(x0, y0, x1, y1, col);
      g.row(y0, x0, x1, L(col));
      g.col(x1, y0 + 1, y1, D(col));
      g.led(x1 - 1, y0 + 1, lit, GRN);
    };
    add('parcel-locker-bank', {
      f(c, used) {
        const g = at(c, used ? 3 : 0, 0);
        g.rect(1, 1, 28, 2, YEL); // the canopy
        g.row(1, 1, 28, L(YEL));
        g.row(3, 1, 28, SEAM);
        g.dots(D(YEL), [5, 2, 13, 2, 22, 2]);
        g.rect(2, 4, 27, 26, GREYD); // the carcase
        g.col(2, 4, 26, GREY);
        g.col(10, 4, 26, SEAM);
        g.col(19, 4, 26, SEAM);
        g.rect(3, 27, 5, 28, SEAM); // feet
        g.rect(24, 27, 26, 28, SEAM);
        g.rect(13, 27, 16, 27, SEAM);
        /* the left column: big doors */
        door(g, 3, 5, 9, 8);
        if (!used) door(g, 3, 10, 9, 14, YEL);
        door(g, 3, 16, 9, 19);
        door(g, 3, 21, 9, 25, DOORD);
        /* the middle: a blank yellow plate, the screen, the scanner, two doors */
        g.rect(11, 5, 18, 6, YEL);
        g.row(5, 11, 18, L(YEL));
        g.rect(11, 8, 18, 13, BLK);
        g.screen(12, 9, 17, 12, used, PALE);
        g.rect(11, 15, 18, 16, GREY);
        g.rect(12, 15, 14, 15, PIT); // the scanner window
        g.set(13, 15, used ? RED : hex('#5a2c2a'));
        g.dots(BLK, [16, 15, 17, 15, 16, 16, 17, 16]); // keys
        door(g, 11, 18, 18, 21, YEL);
        door(g, 11, 23, 18, 25);
        /* the right: two columns of small doors */
        for (let i = 0; i < 4; i++) {
          door(g, 20, 5 + i * 4, 22, 7 + i * 4, i === 2 ? YEL : DOOR);
          door(g, 24, 5 + i * 4, 26, 7 + i * 4, i === 1 ? DOORD : DOOR);
        }
        door(g, 20, 21, 26, 25);
        /* rust, and somebody's tag sprayed across the bottom doors */
        g.dots(C.rust, [9, 25, 4, 26, 27, 20, 26, 26]);
        g.dots(TAG, [20, 23, 21, 22, 22, 22, 23, 23, 22, 24, 21, 24, 24, 24, 25, 23, 26, 22, 26, 24, 17, 24, 18, 24]); // a loop and a flick
        g.dots(L(TAG), [21, 22, 26, 22]);
        if (!used) return;
        /* one door popped open: the dark box, the parcel in it, the door swung out on its hinge */
        H.hollow(c, 3 + 3, 10, 9 + 3, 14, GREYD);
        g.rect(5, 12, 8, 14, CARD);
        g.row(12, 5, 8, L(CARD));
        g.col(6, 12, 14, hex('#c9bd96')); // tape
        g.set(8, 14, D(CARD));
        g.rect(0, 9, 2, 15, YEL); // the door, seen nearly edge on
        g.col(0, 9, 15, L(YEL));
        g.col(2, 9, 15, D(YEL));
        g.set(1, 10, GRN);
        fin(c);
        g.air(GRNA, [-1, 10, 1, 8, -2, 9, -1, 12, -2, 11]);
        return false;
      },
      us: [33, 30],
      s(c, used) {
        const g = at(c, used ? 6 : 0, 0);
        g.rect(1, 1, 11, 2, YEL); // the canopy, overhanging the front
        g.row(1, 1, 11, L(YEL));
        g.row(3, 1, 11, SEAM);
        g.rect(3, 4, 11, 26, GREYD); // the deep steel end
        g.col(3, 4, 26, GREY);
        g.rect(5, 6, 9, 24, GREY);
        g.row(6, 5, 9, D(GREYD));
        g.col(5, 6, 24, D(GREYD));
        g.row(24, 5, 9, L(GREY));
        g.col(9, 6, 24, L(GREY));
        g.rect(5, 6, 9, 8, YEL); // a yellow band
        g.row(6, 5, 9, D(YEL));
        g.dots(SEAM, [6, 19, 7, 19, 8, 19, 6, 21, 7, 21, 8, 21]); // a vent
        g.dots(L(GREY), [4, 5, 10, 5, 4, 25, 10, 25]); // rivets
        g.dots(C.rust, [10, 26, 4, 17, 9, 23]);
        g.dots(TAG, [6, 14, 7, 13, 8, 12, 8, 14, 7, 15, 6, 16, 8, 16]);
        g.rect(4, 27, 5, 28, SEAM);
        g.rect(9, 27, 10, 28, SEAM);
        g.col(2, 5, 25, DOORD); // the doors' edges at the front
        g.dots(SEAM, [2, 9, 2, 15, 2, 20]);
        if (!used) return;
        g.rect(-4, 10, 1, 14, YEL); // a door standing open
        g.row(10, -4, 1, L(YEL));
        g.row(14, -4, 1, D(YEL));
        g.col(-4, 10, 14, L(YEL));
        g.set(-3, 11, GRN);
        g.set(2, 12, PIT);
        g.rect(1, 12, 1, 13, CARD); // the parcel's corner showing
        fin(c);
        g.air(GRNA, [-5, 9, -3, 9, -6, 11, -5, 13]);
        return false;
      },
      sw: 13,
      sus: [19, 30],
    });
  }

  /* ---------- pixel art in text ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline with y, x the canvas position of
   * the art's first letter.
   */
  const thing = (slug, pal, v) => {
    const norm = (p) => (Array.isArray(p) ? { a: p } : p);
    const pics = { f: norm(v.f), u: norm(v.u), s: norm(v.s), su: norm(v.su) };
    for (const [k, p] of Object.entries(pics)) {
      if (p.a.some((r) => r.length !== p.a[0].length)) throw new Error(`${slug}.${k}: rows of different lengths`);
      for (const r of p.a) for (const ch of r) if (ch !== '.' && !(p.pal || pal)[ch]) throw new Error(`${slug}.${k}: no colour for "${ch}"`);
      p.w = p.a[0].length + 2;
      p.h = p.a.length + 2 + (p.top || 0);
    }
    const draw = (p, c) => {
      const y = 1 + (p.top || 0);
      art(c, 1, y, p.a, p.pal || pal);
      if (!p.post) return;
      fin(c);
      p.post(c, y, 1);
      return false;
    };
    const { f, u, s, su } = pics;
    add(slug, {
      w: f.w,
      h: f.h,
      f: (c, used) => draw(used ? u : f, c),
      us: [u.w, u.h],
      s: (c, used) => draw(used ? su : s, c),
      sw: s.w,
      sh: s.h,
      sus: [su.w, su.h],
    });
  };
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.get(x, y) || c.set(x, y, col));
  /** The same over what is drawn (a line across the dark between two legs). */
  const over = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));

  /* ---------- the delivery robot ---------- */
  {
    const ORA = hex('#d08238'),
      HALO = hex('#a9ab9c');
    const pal = {
      W: WHT,
      w: hex('#a8a498'),
      h: hex('#dedace'),
      k: hex('#33323a'),
      K: hex('#4e5a62'),
      n: PIT,
      l: hex('#8a8a84'), // a lamp, dark
      Y: hex('#f0ecd8'), // ...and lit
      r: hex('#8a3a36'),
      T: P.RUBBER,
      t: hex('#4a4640'), // dirt on the tyres
      u: hex('#55535c'),
      O: ORA,
      o: hex('#a8642c'),
      p: hex('#52525a'), // the whip
      c: hex('#6e6c74'), // a wheel's hub
      B: hex('#a8855c'),
      b: hex('#86683f'),
      g: hex('#b8b4a6'),
    };
    thing('delivery-robot-sidewalk', pal, {
      f: [
        '........OO.',
        '........pOo',
        '........p..',
        '........p..',
        '........p..',
        '........p..',
        '.hhhhhhhp..',
        'hWWWWWWWw..',
        'kKkkkkkKk..',
        'WlWWWWWlw..',
        'WWWrrrWWw..',
        'TTuuuuuTT..',
        'Tt.....tT..',
      ],
      s: [
        '..........OO',
        '..........pO',
        '..........p.',
        '..........p.',
        '..........p.',
        '..........p.',
        '.hhhhhhhhhp.',
        'hWWWWWWWWWw.',
        'kkWWWWWWWWw.',
        'lWWWWWWWWWr.',
        'WWWWWWWWWww.',
        'cT..cT..cT..',
        'TT..TT..TT..',
      ],
      u: {
        a: [
          '.........OO.',
          '........pOo.',
          '........p...',
          '........p...',
          '.ggggggg.p..',
          '.gwwwwwg.p..',
          '.gwBbBwgp...',
          '.nBBbBBnp...',
          'hWbWWWBWw...',
          'kKkkkkkKk...',
          'WYWWWWWYw...',
          'WWWrrrWWw...',
          'TTuuuuuTT...',
          'Tt.....tT...',
        ],
        post: (c, y, x) => {
          dots(c, HALO, [x - 1, y + 10], [x + 9, y + 10], [x + 1, y + 14], [x + 7, y + 14], [x, y + 14], [x + 8, y + 14]);
          dots(c, BLUR, [x + 11, y + 2], [x + 12, y + 1]);
        },
      },
      su: {
        a: [
          '............OO.',
          '...........pOo.',
          '...........p...',
          '...........p...',
          '..........p....',
          '..........p....',
          '.hhhhhhhhhp....',
          'hWWWWWWWWWw....',
          'kkWWWWWWWWw....',
          'YWWWWWWWWWr....',
          'WWWWWWWWWww....',
          'cT..cT..cT.....',
          'TT..TT..TT.....',
        ],
        post: (c, y, x) => {
          dots(c, HALO, [x - 1, y + 9], [x - 1, y + 8], [x - 1, y + 10]);
          dots(c, BLUR, [x + 11, y + 11], [x + 12, y + 12], [x + 11, y + 9], [x + 13, y + 10], [x + 14, y + 2], [x + 7, y + 13], [x + 3, y + 13]);
        },
      },
    });
  }

  /* ---------- the delivery drone ---------- */
  {
    const pal = {
      G: hex('#7c7d82'),
      g: hex('#9a9ba0'),
      d: hex('#5c5d64'),
      s: hex('#6c6c76'), // a rotor blade, still
      m: hex('#33323a'),
      k: hex('#26242c'),
      K: hex('#4e5a62'),
      l: hex('#52525a'),
      r: hex('#7a3a36'),
      e: hex('#4a6a48'),
      R: RED,
      E: GRN,
      P: CARD,
      p: hex('#7c6040'),
      t: hex('#c9bd96'),
      x: hex('#6e6e78'), // rotors gone to a blur
      y: hex('#8e8e98'),
    };
    const LINE = hex('#8a8a84');
    /* from the front a wide U: the body low in the middle, a boom to either side, and at each end a tall mast with
       a broad rotor on it (three in a row behind each other, as the side shows); the parcel on its line below */
    thing('delivery-drone-parcel', pal, {
      f: {
        a: [
          'ssmss.........ssmss',
          '..m.............m..',
          '..m.....gGG.....m..',
          '..m....gGGGGd...m..',
          '..rggggGGkKGGggge..',
          '.......gGGGGd......',
          '......l.ddd.l......',
          '.....l.......l.....',
          '...................',
          '.......PPPPP.......',
          '.......PtPPp.......',
          '.......PPPpp.......',
        ],
        post: (c, y, x) => over(c, LINE, [x + 9, y + 7], [x + 9, y + 8]),
      },
      s: {
        a: [
          'sms..sms..sms',
          '.m....m....m.',
          '.m....m....m.',
          '.rgggggggggd.',
          '...gGGGGGd...',
          '...KkGGGGd...',
          '..l.ddddd.l..',
          '.l.........l.',
          '.............',
          '....PPPPp....',
          '....PtPPp....',
          '....PPPpp....',
        ],
        post: (c, y, x) => over(c, LINE, [x + 6, y + 7], [x + 6, y + 8]),
      },
      u: {
        a: [
          'yxyxy.........yxyxy',
          '..m.............m..',
          '..m.....gGG.....m..',
          '..m....gGGGGd...m..',
          '..RggggGGkKGGgggE..',
          '.......gGGGGd......',
          '......l.ddd.l......',
          '.....l.......l.....',
          '...................',
          '...................',
          '.........PPPPP.....',
          '.........PtPPp.....',
          '.........PPPpp.....',
        ],
        top: 1,
        post: (c, y, x) => {
          dots(c, pal.x, [x, y - 1], [x + 2, y - 1], [x + 4, y - 1], [x + 14, y - 1], [x + 16, y - 1], [x + 18, y - 1]);
          dots(c, pal.x, [x - 1, y], [x + 5, y], [x + 13, y], [x + 19, y]);
          over(c, LINE, [x + 9, y + 7], [x + 10, y + 8], [x + 11, y + 9]);
          dots(c, REDA, [x, y + 4], [x + 1, y + 6], [x, y + 6]);
          dots(c, GRNA, [x + 18, y + 4], [x + 17, y + 6], [x + 18, y + 6]);
          dots(c, BLUR, [x + 7, y + 11], [x + 6, y + 12], [x + 15, y + 11]);
        },
      },
      su: {
        a: [
          'yxy..yxy..yxy',
          '.m....m....m.',
          '.m....m....m.',
          '.RgggggggggE.',
          '...gGGGGGd...',
          '...KkGGGGd...',
          '..l.ddddd.l..',
          '.l.........l.',
          '.............',
          '.............',
          '.............',
          '.............',
          '....PPPPp....',
          '....PtPPp....',
          '....PPPpp....',
        ],
        top: 1,
        post: (c, y, x) => {
          dots(c, pal.x, [x, y - 1], [x + 2, y - 1], [x + 5, y - 1], [x + 7, y - 1], [x + 10, y - 1], [x + 12, y - 1], [x - 1, y], [x + 13, y]);
          over(c, LINE, [x + 6, y + 7], [x + 6, y + 8], [x + 6, y + 9], [x + 6, y + 10], [x + 6, y + 11]);
          dots(c, REDA, [x - 1, y + 3], [x, y + 5]);
          dots(c, GRNA, [x + 13, y + 3], [x + 12, y + 5]);
          dots(c, BLUR, [x + 2, y + 14], [x + 10, y + 14]);
        },
      },
    });
  }
};
