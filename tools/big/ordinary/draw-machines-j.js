/* Ordinary: machines, part j — the office and parlour machines that were still to come (a copying press, a wax
 * cylinder dictating machine, a disc music box, a piano that plays itself, a wall pencil sharpener), the penny
 * machines of the street and the works (a peep show, a clocking-in machine, a weighing machine, a telegraph key,
 * a barrel organ, a table-top press, a dentist's treadle drill, a shop's cash railway, a hand siren) and the
 * machines of the farm and the workshop (seed drill, chaff cutter, root slicer, corn sheller, apple scratter, honey
 * extractor, milk cooler, shearing machine, pole lathe, fretsaw, winnowing machine, egg incubator).
 * Bodies, wheels and frames are shapes; handles, cranks and cloth are pixel art. "Used" is the thing working. */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art, dots, face, panel, hollow, motion, cabSide } = H;

  const BLACKI = hex('#33313a'), // black japanned iron
    GILT = hex('#a88c42'),
    OAKD = hex('#4e3826'), // dark oak
    IVORY = hex('#cfc5a4'),
    WAX = hex('#5e3d2a'),
    REDB = hex('#7a3b2e'), // red paint gone brown
    GREENP = hex('#4d6650'), // flaking green paint
    TUBE = hex('#5d5863'),
    MOUTH = hex('#6e4c40');

  /** A flywheel seen flat on in the box: a rim, a dark inside with spokes — or a blur when it turns. */
  const fly = (c, x0, y0, x1, y1, col, turning, hub = C.steel) => {
    const cx = (x0 + x1) >> 1,
      cy = (y0 + y1) >> 1;
    c.oval(x0, y0, x1, y1, col);
    for (let y = y0; y <= cy; y++) for (let x = x0; x <= cx; x++) if (c.get(x, y) === col && x - x0 + (y - y0) < (x1 - x0) / 2) c.set(x, y, L(col));
    c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, turning ? blend(col, C.ash, 0.45) : C.night);
    if (turning) c.dither(x0 + 1, y0 + 1, x1 - 1, y1 - 1, blend(col, C.ash, 0.8));
    else {
      c.line(x0 + 1, cy, x1 - 1, cy, D(col));
      c.line(cx, y0 + 1, cx, y1 - 1, D(col));
    }
    c.set(cx, cy, hub);
  };
  /** Sound coming out to the right (dir 1) or left (dir -1) of x, y: a little bracket. */
  const sound = (c, x, y, dir = 1, col = C.ash) => dots(c, col, [x, y - 2, x + dir, y - 1, x + dir, y, x + dir, y + 1, x, y + 2]);
  /** A note in the air. */
  const note = (c, x, y, col = C.bone) => dots(c, col, [x + 1, y, x + 2, y, x + 1, y + 1, x + 1, y + 2, x, y + 2, x, y + 3, x + 1, y + 3]);

  /* ---------- the office and the parlour ---------- */

  {
    const HI = L(L(BLACKI)),
      BOOK = hex('#5a2f2a');
    add('letter-copying-press', {
      f(c, used) {
        c.rect(1, 9, 8, 10, BLACKI); // the heavy plate
        c.row(9, 1, 8, HI);
        dots(c, GILT, [2, 10, 4, 10, 7, 10]);
        c.row(3, 3, 6, BLACKI); // the arched frame
        c.row(4, 2, 7, BLACKI);
        c.col(2, 5, 8, BLACKI);
        c.col(7, 5, 8, BLACKI);
        dots(c, HI, [3, 3, 2, 4, 2, 5, 2, 6]);
        dots(c, GILT, [4, 4, 5, 4, 2, 7, 7, 7]);
        c.row(8, 3, 6, BOOK); // the copying book
        c.row(8, 4, 6, C.paper);
        const py = used ? 7 : 6; // the plate: up, or screwed down on the book
        c.rect(4, 5, 5, py - 1, C.steel); // the screw
        c.col(4, 5, py - 1, L(C.steel));
        c.row(py, 3, 6, BLACKI);
        c.set(3, py, HI);
        if (!used) {
          c.rect(4, 2, 5, 2, C.steel);
          c.row(1, 2, 7, C.steel); // the bar and its two balls
          c.set(2, 1, L(C.steel));
          dots(c, C.brass, [1, 1, 8, 1]);
          dots(c, D(C.brass), [1, 2, 8, 2]);
          return;
        }
        c.row(2, 3, 6, C.steel); // the bar screwed down and turned half away
        c.set(3, 2, L(C.steel));
        dots(c, C.brass, [2, 2, 7, 2]);
        dots(c, P.LINEN, [3, 8, 3, 9, 3, 10, 4, 9]); // a damp cloth hanging out
        dots(c, D(P.LINEN), [4, 10, 3, 11]);
      },
      s(c, used) {
        c.rect(1, 9, 6, 10, BLACKI);
        c.row(9, 1, 6, HI);
        dots(c, GILT, [2, 10, 5, 10]);
        c.rect(3, 3, 4, 8, BLACKI); // the frame in profile
        c.col(3, 3, 8, HI);
        dots(c, GILT, [4, 5, 4, 7]);
        c.row(8, 2, 5, C.paper);
        c.set(2, 8, BOOK);
        const py = used ? 7 : 6;
        c.row(py, 2, 5, BLACKI);
        c.set(2, py, HI);
        if (!used) {
          c.rect(3, 2, 4, 2, C.steel);
          art(c, 3, 1, ['Bb'], { B: L(C.brass), b: C.brass });
          return;
        }
        c.row(2, 1, 6, C.steel); // the bar, now across
        c.set(1, 2, C.brass);
        c.set(6, 2, C.brass);
        dots(c, D(C.brass), [1, 3, 6, 3]);
        dots(c, P.LINEN, [1, 8, 1, 9, 1, 10]);
        dots(c, D(P.LINEN), [1, 11]);
      },
      sw: 8,
    });
  }

  {
    const OAK = P.OAK,
      cabinet = (c, x0, x1) => {
        face(c, x0, 6, x1, 11, OAK);
        panel(c, x0 + 2, 7, x1 - 2, 10, OAK);
        c.col(x0 + 1, 12, 14, D(OAK)); // legs
        c.col(x1 - 1, 12, 14, D(OAK));
        c.row(5, x0, x1, L(L(OAK))); // the top
      };
    add('wax-cylinder-dictaphone', {
      f(c, used) {
        cabinet(c, 1, 9);
        c.set(5, 8, C.brass);
        c.row(5, 2, 8, BLACKI); // the bed of the mechanism
        c.rect(3, 3, 7, 4, WAX); // the wax cylinder on its mandrel
        c.row(3, 3, 7, L(L(WAX)));
        dots(c, D(WAX), used ? [3, 4, 5, 4, 7, 4] : [4, 4, 6, 4]);
        dots(c, C.brass, [2, 3, 2, 4, 8, 4]);
        c.set(8, 3, L(C.brass));
        c.row(2, 2, 8, C.steel); // the rail and the recording head riding on it
        c.set(2, 2, L(C.steel));
        art(c, used ? 5 : 3, 1, ['c', 'b'], { c: P.CHROME, b: C.brass });
        if (!used) {
          c.col(10, 4, 9, TUBE); // the speaking tube hanging
          c.set(9, 4, TUBE);
          c.set(10, 4, L(TUBE));
          c.col(10, 10, 11, MOUTH);
          c.set(10, 11, L(MOUTH));
          return;
        }
        dots(c, TUBE, [9, 4, 10, 3, 11, 2, 11, 1, 12, 0]); // the tube held up to no one
        c.set(10, 3, L(TUBE));
        dots(c, MOUTH, [12, -1, 13, -1, 13, -2]);
        c.set(13, -2, L(MOUTH));
        dots(c, L(L(WAX)), [7, 0, 8, -1]); // a thread of wax cut away
        motion(c, [[2, -1, 3, -1]]);
      },
      u: [0, 3, 4],
      s(c, used) {
        cabinet(c, 2, 7);
        c.row(5, 3, 7, BLACKI);
        c.rect(4, 2, 6, 4, WAX); // the cylinder end on
        c.set(5, 3, C.brass);
        dots(c, L(L(WAX)), used ? [4, 3, 6, 4] : [4, 2, 5, 2]);
        c.set(7, 4, C.steel); // the rail behind it
        c.set(7, 3, P.CHROME);
        if (!used) {
          dots(c, TUBE, [3, 4, 2, 5, 1, 6, 1, 7, 1, 8, 1, 9]); // the tube looping down the front
          c.set(2, 5, L(TUBE));
          dots(c, MOUTH, [1, 10, 1, 11]);
          c.set(1, 11, L(MOUTH));
          return;
        }
        dots(c, TUBE, [3, 4, 2, 3, 1, 2, 0, 1, 0, 0]);
        c.set(2, 3, L(TUBE));
        dots(c, MOUTH, [-1, -1, -2, -1, -2, -2]);
        c.set(-2, -2, L(MOUTH));
        motion(c, [
          [4, 0, 6, 0],
          [8, 1, 8, 2],
        ]);
      },
      sw: 9,
      su: [3, 3, 0],
    });
  }

  {
    const WAL = P.WALNUT,
      DISC = hex('#9a9da4');
    add('polyphon-disc-music-box', {
      f(c, used) {
        c.row(1, 5, 7, L(WAL)); // the carved top
        c.row(2, 3, 9, WAL);
        c.row(3, 1, 11, L(WAL));
        dots(c, D(WAL), [4, 2, 6, 2, 8, 2]);
        c.set(6, 1, GILT);
        face(c, 1, 4, 11, 19, WAL);
        c.rect(2, 5, 10, 14, C.night); // the glass door, the disc behind it
        c.oval(3, 6, 9, 13, DISC);
        dots(c, L(DISC), [4, 7, 5, 6, 3, 9]);
        dots(c, D(DISC), used ? [5, 8, 7, 8, 4, 10, 8, 10, 5, 12, 7, 12, 6, 7] : [6, 7, 4, 9, 8, 9, 5, 11, 7, 11, 6, 12, 7, 8]); // the punched holes
        c.set(6, 9, C.brass);
        c.set(6, 10, D(C.brass));
        panel(c, 3, 16, 9, 18, WAL);
        dots(c, D(WAL), [5, 17, 7, 17]);
        c.set(11, 9, C.brass); // the coin slot
        c.rect(1, 20, 11, 22, D(WAL)); // the plinth
        c.row(20, 1, 11, WAL);
        c.clearRect(4, 22, 8, 22);
        c.set(12, 11, C.steel); // the crank on the side
        c.set(12, used ? 10 : 12, C.woodLight);
        if (!used) return dots(c, C.glassLight, [2, 13, 3, 12]);
        dots(c, C.glassLight, [3, 12, 4, 11, 8, 7, 9, 6]); // the glass catching light
        dots(c, C.white, [5, 10, 7, 8]);
        sound(c, -2, 9, -1);
        sound(c, 14, 16, 1);
        note(c, 14, 4);
      },
      u: [4, 0, 5],
      s(c, used) {
        c.row(1, 4, 5, L(WAL));
        c.row(2, 2, 7, WAL);
        c.row(3, 1, 8, L(WAL));
        cabSide(c, 1, 4, 8, 19, WAL, false);
        panel(c, 3, 5, 7, 14, WAL);
        panel(c, 3, 16, 7, 18, WAL);
        c.col(1, 5, 14, C.glass); // the edge of the glass door
        c.set(1, 6, C.glassLight);
        c.rect(1, 20, 8, 22, D(WAL));
        c.row(20, 1, 8, WAL);
        c.clearRect(4, 22, 6, 22);
        c.set(5, 10, C.brass); // the crank, towards you
        if (!used) return art(c, 5, 11, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 4, 8, ['w.', '.s'], { s: C.steel, w: C.woodLight });
        motion(c, [[6, 11, 6, 12]]);
        sound(c, -2, 8, -1);
        note(c, -4, 13);
      },
      sw: 10,
      su: [5, 0, 0],
    });
  }

  {
    const HOLE = hex('#6a614e'),
      keys = (c, x0, x1, down = []) => {
        for (let x = x0; x <= x1; x++) {
          const k = (x - x0) % 7;
          c.set(x, 12, k === 1 || k === 3 || k === 5 ? C.black : IVORY);
          c.set(x, 13, down.includes(x) ? C.black : x % 3 ? IVORY : D(IVORY));
          if (down.includes(x)) c.set(x, 12, D(IVORY));
        }
      };
    add('player-piano-pianola', {
      f(c, used) {
        c.rect(1, 1, 22, 2, OAKD); // the lid
        c.row(1, 1, 22, L(L(OAKD)));
        face(c, 2, 3, 21, 10, OAKD);
        panel(c, 3, 4, 6, 9, OAKD); // the panels slid apart
        panel(c, 17, 4, 20, 9, OAKD);
        hollow(c, 7, 4, 16, 9, OAKD);
        c.rect(9, 5, 14, 8, C.paper); // the paper roll
        c.row(4, 9, 14, D(C.paper));
        c.row(9, 9, 14, D(C.paper));
        dots(c, HOLE, used ? [9, 6, 11, 5, 12, 7, 14, 6, 10, 8, 13, 8] : [10, 5, 12, 6, 9, 7, 13, 7, 11, 8, 14, 5]);
        dots(c, C.brass, [8, 4, 15, 4, 8, 9, 15, 9]);
        dots(c, D(D(OAKD)), [18, 4, 19, 5, 19, 6, 20, 7]); // a crack in the veneer
        c.rect(1, 10, 2, 14, OAKD); // the cheeks
        c.rect(21, 10, 22, 14, OAKD);
        dots(c, L(L(OAKD)), [1, 10, 21, 10]);
        c.row(11, 3, 20, D(OAKD));
        keys(c, 3, 20, used ? [5, 6, 11, 16, 17] : []);
        c.row(14, 1, 22, D(OAKD));
        c.rect(3, 15, 20, 20, D(OAKD));
        panel(c, 6, 16, 17, 19, OAKD);
        c.rect(2, 15, 3, 20, OAKD); // the legs
        c.rect(20, 15, 21, 20, OAKD);
        dots(c, L(L(OAKD)), [2, 15, 20, 15]);
        c.rect(1, 21, 22, 22, OAKD);
        c.row(21, 1, 22, L(OAKD));
        c.rect(9, 20, 14, 21, C.night); // the pedals
        dots(c, C.brass, [10, 21, 13, 21]);
        dots(c, L(C.brass), [10, 20, 13, 20]);
        if (!used) return;
        note(c, 4, -5);
        note(c, 11, -3);
        note(c, 17, -6);
        motion(c, [
          [7, -1, 8, -1],
          [15, -1, 16, -1],
        ]);
      },
      u: [0, 7, 0],
      s(c, used) {
        c.rect(3, 1, 10, 2, OAKD);
        c.row(1, 3, 10, L(L(OAKD)));
        cabSide(c, 4, 3, 10, 20, OAKD, false);
        panel(c, 5, 4, 9, 9, OAKD);
        panel(c, 5, 15, 9, 19, OAKD);
        c.rect(2, 10, 5, 13, OAKD); // the cheek, the keys a ledge behind it
        c.row(10, 2, 5, L(L(OAKD)));
        c.row(14, 1, 10, D(OAKD));
        c.set(1, 13, IVORY);
        c.set(1, used ? 13 : 12, used ? D(IVORY) : IVORY);
        if (used) c.set(1, 12, C.black);
        c.col(2, 15, 20, OAKD); // the leg
        c.set(2, 15, L(L(OAKD)));
        c.rect(1, 21, 10, 22, OAKD);
        c.row(21, 1, 10, L(OAKD));
        c.set(1, 20, C.brass);
        if (!used) return;
        note(c, -3, 4);
        motion(c, [
          [-1, 10, -1, 11],
          [-3, 12, -2, 12],
        ]);
      },
      sw: 12,
      su: [4, 0, 0],
    });
  }

  {
    const SHAV = hex('#b89a62'),
      PEN = hex('#b89a3c');
    add('pencil-sharpener-crank-wall', {
      w: 7, // a body, a jar and a crank need five pixels across
      h: 6,
      f(c, used) {
        art(c, 1, 1, ['Ccc', 'Cnc'], { C: L(P.CHROME), c: P.CHROME, n: C.night });
        art(c, 1, 3, ['Ggg', 'gsg'], { G: C.glassLight, g: C.glass, s: SHAV }); // the shavings jar
        if (!used) return art(c, 4, 1, ['s.', '.w'], { s: C.steel, w: C.woodLight });
        art(c, 4, 0, ['.w', 's.'], { s: C.steel, w: C.woodLight });
        art(c, 1, 3, ['GsS', 'sSs'], { G: C.glassLight, s: SHAV, S: hex('#a8563c') });
        art(c, -4, 2, ['pyyy'], { p: P.PINK, y: PEN }); // a pencil pushed in
        motion(c, [[7, 1, 7, 2]]);
      },
      u: [5, 1, 2],
      s(c, used) {
        art(c, 1, 1, ['Ccc', 'Ccc'], { C: L(P.CHROME), c: P.CHROME });
        art(c, 1, 3, ['Ggg', 'gsg'], { G: C.glassLight, g: C.glass, s: SHAV });
        if (!used) return art(c, 2, 1, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 1, 0, ['w.', '.s'], { s: C.steel, w: C.woodLight });
        art(c, 1, 3, ['GsS', 'sSs'], { G: C.glassLight, s: SHAV, S: hex('#a8563c') });
        motion(c, [[5, 1, 5, 2]]);
      },
      sw: 5,
      su: [0, 1, 2],
    });
  }

  /* ---------- the penny machines ---------- */

  {
    const HOOD = hex('#2f2c34');
    add('mutoscope-peep-machine', {
      f(c, used) {
        c.row(20, 1, 7, BLACKI); // the pedestal
        c.row(19, 2, 6, BLACKI);
        c.set(1, 20, L(L(BLACKI)));
        c.rect(3, 12, 5, 18, REDB);
        c.col(3, 12, 18, L(REDB));
        c.col(5, 12, 18, D(REDB));
        c.row(12, 2, 6, D(REDB));
        dots(c, C.rust, [4, 15, 3, 17]);
        H.ball(c, 1, 4, 7, 11, REDB); // the drum of cards
        c.rect(3, 6, 5, 8, used ? C.glow : C.parchment); // its faded picture card
        if (used) (dots(c, C.white, [4, 6, 3, 7]), dots(c, D(C.glow), [3, 8, 4, 8, 5, 8, 5, 6]));
        else dots(c, D(C.parchment), [4, 7, 3, 8]);
        dots(c, GILT, [2, 5, 6, 5, 2, 10]);
        c.set(6, 9, C.brass); // the coin slot
        c.rect(3, 1, 5, 3, HOOD); // the hooded eyepiece
        c.row(1, 3, 5, L(L(HOOD)));
        c.row(2, 3, 5, used ? C.glow : C.glass);
        if (used) c.set(4, 2, C.white);
        c.set(8, 8, C.steel); // the crank
        if (!used) return c.set(8, 9, C.woodLight);
        c.set(8, 7, C.woodLight);
        dots(c, C.glow, [2, -1, 4, -2, 6, -1]); // a flicker of light
        motion(c, [[10, 6, 10, 9]]);
      },
      u: [0, 3, 3],
      s(c, used) {
        c.row(20, 1, 7, BLACKI);
        c.row(19, 2, 6, BLACKI);
        c.set(1, 20, L(L(BLACKI)));
        c.rect(3, 12, 5, 18, REDB);
        c.col(3, 12, 18, L(REDB));
        c.col(5, 12, 18, D(REDB));
        c.row(12, 2, 6, D(REDB));
        c.rect(2, 4, 7, 11, REDB); // the drum seen from the side
        c.row(4, 2, 7, L(REDB));
        c.col(2, 4, 11, L(REDB));
        c.row(11, 2, 7, D(REDB));
        dots(c, GILT, [3, 5, 6, 5, 3, 10, 6, 10]);
        dots(c, C.rust, [6, 8, 3, 7]);
        art(c, 1, 1, ['.hh', 'ghh', '.hh'], { h: HOOD, g: used ? C.glow : C.glass }); // the hood, turned away
        c.set(2, 1, L(L(HOOD)));
        c.set(4, 7, C.brass); // the crank, towards you
        if (!used) return art(c, 5, 8, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 4, 5, ['w', 's'], { s: C.steel, w: C.woodLight });
        dots(c, C.glow, [-1, 1, -2, 2, -1, 3]);
        motion(c, [[6, 7, 6, 8]]);
      },
      sw: 9,
      su: [3, 0, 0],
    });
  }

  {
    const OAK = P.OAK,
      CARD = hex('#b59a78');
    add('time-clock-punch', {
      f(c, used) {
        c.rect(1, 3, 2, 13, D(OAK)); // the card rack beside it
        for (let y = 4; y <= 12; y += 2) c.row(y, 1, 2, y % 4 ? CARD : D(CARD));
        c.row(3, 1, 2, OAK);
        c.row(1, 4, 6, L(OAK)); // the cabinet
        face(c, 3, 2, 7, 14, OAK);
        c.rect(4, 3, 6, 5, C.bone); // the clock face
        dots(c, C.ironDark, [5, 4, 5, 3, 6, 4]);
        c.rect(3, 8, 7, 13, BLACKI);
        c.row(8, 3, 7, L(L(BLACKI)));
        c.row(9, 4, 6, C.night); // the slot
        dots(c, GILT, [4, 12, 6, 12]);
        if (!used) {
          c.set(8, 10, C.steel); // the lever
          c.set(8, 9, C.brass);
          return;
        }
        c.rect(4, 7, 5, 8, L(CARD)); // a card in the slot
        c.set(5, 8, CARD);
        dots(c, C.steel, [8, 10, 8, 11]);
        c.set(8, 12, C.brass);
        motion(c, [
          [10, 10, 10, 11],
          [10, 13, 10, 13],
        ]);
      },
      u: [0, 0, 2],
      s(c, used) {
        c.row(1, 4, 6, L(OAK));
        cabSide(c, 3, 2, 6, 14, OAK, false);
        panel(c, 4, 3, 5, 6, OAK);
        c.rect(3, 8, 6, 13, BLACKI);
        c.col(3, 8, 13, L(L(BLACKI)));
        dots(c, C.brass, [2, 3, 2, 5]); // the clock's rim
        c.set(2, 4, C.bone);
        if (!used) {
          c.set(2, 10, C.steel);
          c.set(1, 10, C.steel);
          c.set(1, 9, C.brass);
          return;
        }
        c.set(2, 10, C.steel);
        c.set(1, 11, C.steel);
        c.set(1, 12, C.brass);
        c.rect(3, 6, 3, 7, L(CARD));
        motion(c, [[-1, 11, -1, 13]]);
      },
      sw: 8,
      su: [2, 0, 0],
    });
  }

  {
    const FACE = hex('#cdc4a6');
    add('penny-weighing-machine', {
      f(c, used) {
        c.rect(1, 21, 8, 22, BLACKI); // the platform
        c.row(20, 1, 8, P.PEWTER);
        dots(c, D(P.PEWTER), [2, 20, 4, 20, 6, 20]);
        c.set(1, 21, L(L(BLACKI)));
        c.rect(3, 9, 6, 19, GREENP); // the column
        c.col(3, 9, 19, L(GREENP));
        c.col(6, 9, 19, D(GREENP));
        c.row(10, 3, 6, GILT);
        c.row(18, 3, 6, GILT);
        c.row(19, 2, 7, D(GREENP));
        dots(c, C.rust, [4, 13, 5, 16, 3, 15]); // the paint flaking
        dots(c, C.brass, [4, 12]); // the coin slot
        c.set(5, 12, C.night);
        c.oval(1, 1, 8, 8, GILT); // the big dial
        dots(c, L(GILT), [3, 1, 2, 2, 1, 3]);
        c.oval(2, 2, 7, 7, FACE);
        dots(c, D(FACE), [4, 2, 2, 4, 7, 5, 5, 7]);
        c.set(4, 5, C.ironDark);
        if (!used) return dots(c, C.ironDark, [4, 4, 3, 3]);
        dots(c, C.ironDark, [5, 5, 6, 6]); // the needle swung round
        motion(c, [
          [-1, 3, -1, 5],
          [10, 3, 10, 5],
          [-1, 20, -1, 21],
          [10, 20, 10, 21],
        ]);
      },
      u: [2, 0, 2],
      s(c, used) {
        c.rect(1, 21, 8, 22, BLACKI);
        c.row(20, 1, 8, P.PEWTER);
        c.set(1, 21, L(L(BLACKI)));
        c.rect(5, 9, 7, 19, GREENP);
        c.col(5, 9, 19, L(GREENP));
        c.row(10, 5, 7, GILT);
        c.row(18, 5, 7, GILT);
        c.row(19, 4, 8, D(GREENP));
        dots(c, C.rust, [6, 13, 6, 16]);
        c.rect(5, 1, 7, 8, GREENP); // the dial edge on
        c.col(4, 2, 7, FACE);
        c.set(4, 1, GILT);
        c.set(4, 8, GILT);
        c.row(1, 5, 7, L(GREENP));
        dots(c, C.rust, [6, 3, 7, 6]);
        if (!used) return;
        c.set(4, 5, C.ironDark);
        motion(c, [
          [2, 3, 2, 5],
          [10, 3, 10, 5],
          [-1, 20, -1, 21],
        ]);
      },
      su: [2, 0, 2],
    });
  }

  {
    const MAH = P.MAHOGANY,
      COIL = hex('#3f5a4c'), // green silk on the coils
      KNOB = hex('#5e5866');
    add('telegraph-sounder-key', {
      w: 10, // a key, a gap and a sounder: eight pixels across, and a row for the knob above its lever
      h: 6,
      f(c, used) {
        c.row(4, 1, 8, MAH);
        c.set(1, 4, L(L(MAH)));
        dots(c, D(MAH), [5, 4]);
        art(c, 6, 1, ['Bbb', 'c.c', 'c.c'], { B: L(C.brass), b: C.brass, c: COIL }); // the sounder: two coils and its bar
        if (!used) return art(c, 1, 1, ['e...', 'e..B', 'Bbbb'], { e: KNOB, B: L(C.brass), b: C.brass });
        art(c, 1, 2, ['e..B', 'ebbb'], { e: KNOB, B: L(C.brass), b: C.brass }); // the key pressed
        dots(c, C.ash, [5, 0, 6, -1, 8, -1, 9, 0]);
      },
      u: [0, 2, 1],
      s(c, used) {
        c.row(4, 1, 4, MAH);
        c.set(1, 4, L(L(MAH)));
        art(c, 2, 1, ['Bbb', 'c.c', 'c.c'], { B: L(C.brass), b: C.brass, c: COIL }); // the sounder behind
        c.set(3, 3, C.brass); // the key end on
        if (!used) return c.col(3, 1, 2, KNOB);
        c.set(3, 2, KNOB);
        dots(c, C.ash, [1, 0, 2, -1, 4, -1, 5, 0]);
      },
      sw: 6,
      su: [0, 2, 1],
    });
  }

  {
    const CASE = hex('#74423a'), // a painted case, faded
      FRET = hex('#8a3a3a'),
      PIC1 = hex('#6f8a86'),
      PIC2 = hex('#b8a886'),
      WH = hex('#6a4a34');
    add('barrel-organ-handcart', {
      f(c, used) {
        for (const x of [1, 12]) {
          c.oval(x, 8, x + 2, 16, WH); // the wheels, nearly edge on
          c.col(x + 1, 9, 15, C.night);
          c.set(x + 1, 12, C.steel);
          dots(c, L(WH), [x, 10, x, 11, x + 1, 8]);
        }
        c.row(13, 3, 12, C.ironDark); // the axle
        c.col(7, 13, 16, C.wood); // the prop
        c.set(7, 16, D(C.wood));
        c.rect(1, 11, 14, 12, C.wood); // the cart
        c.row(11, 1, 14, C.woodLight);
        face(c, 3, 2, 12, 10, CASE);
        c.row(1, 4, 11, L(CASE));
        c.row(2, 3, 12, GILT);
        c.row(10, 3, 12, D(CASE));
        c.rect(6, 4, 9, 8, FRET); // the fretwork front, cloth behind it
        for (let y = 4; y <= 8; y++) for (let x = 6; x <= 9; x++) if ((x + y) % 2) c.set(x, y, GILT);
        dots(c, D(GILT), [6, 5, 9, 7]);
        c.rect(4, 4, 4, 8, PIC1); // the faded paintings
        c.rect(11, 4, 11, 8, PIC1);
        dots(c, PIC2, [4, 6, 4, 7, 11, 4, 11, 5]);
        dots(c, D(PIC1), [4, 8, 11, 8]);
        c.set(13, 5, C.steel); // the crank at the side
        if (!used) return c.set(13, 6, C.woodLight);
        c.set(14, 4, C.woodLight);
        motion(c, [[16, 5, 16, 7]]);
        note(c, 3, -5);
        note(c, 9, -6);
        sound(c, -2, 5, -1);
      },
      u: [3, 7, 3],
      s(c, used) {
        c.row(11, 9, 12, C.woodLight); // the shafts, going back
        c.row(12, 9, 11, C.wood);
        c.set(12, 10, C.wood);
        c.col(11, 13, 16, C.wood);
        face(c, 2, 2, 9, 10, CASE);
        c.row(1, 3, 8, L(CASE));
        c.row(2, 2, 9, GILT);
        panel(c, 4, 4, 7, 8, CASE);
        c.col(2, 4, 8, FRET); // the fretwork, round the corner
        dots(c, GILT, [2, 4, 2, 6, 2, 8]);
        c.rect(2, 11, 9, 12, C.wood);
        c.row(11, 2, 9, C.woodLight);
        fly(c, 2, 8, 10, 16, WH, false, C.steel); // the wheel
        c.set(5, 5, C.brass); // the crank, towards you
        if (!used) return art(c, 6, 5, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 4, 3, ['w', 's'], { s: C.steel, w: C.woodLight });
        motion(c, [[7, 4, 7, 6]]);
        note(c, 1, -5);
        note(c, 7, -6);
        sound(c, -1, 5, -1);
      },
      sw: 14,
      su: [3, 7, 0],
    });
  }

  {
    const INK = hex('#1f1d26'),
      HI = L(L(BLACKI)),
      pal = {
        i: BLACKI,
        I: HI,
        k: INK,
        K: hex('#565263'),
        s: C.steel,
        S: L(C.steel),
        w: C.woodLight,
        p: C.parchment,
        P: C.paper,
        r: P.RUBBER,
        g: GILT,
        d: C.slate,
      };
    add('platen-press-tabletop', {
      f(c, used) {
        c.oval(1, 1, 6, 3, INK); // the ink disc
        dots(c, pal.K, [2, 1, 3, 1, 1, 2]);
        c.row(4, 2, 5, P.RUBBER); // the rollers
        c.set(2, 4, L(L(P.RUBBER)));
        c.rect(1, 5, 6, 8, BLACKI); // the frame
        c.col(1, 5, 8, HI);
        c.rect(1, 9, 7, 10, BLACKI);
        c.row(9, 1, 7, HI);
        dots(c, GILT, [2, 10, 5, 10]);
        if (!used) {
          c.rect(2, 5, 5, 8, C.parchment); // the plate, open: its packing of paper
          c.row(8, 2, 5, D(C.parchment));
          c.col(8, 2, 7, C.steel); // the long lever
          c.set(7, 8, C.steel);
          c.set(8, 2, L(C.steel));
          c.set(8, 1, C.woodLight);
          return;
        }
        c.rect(2, 5, 5, 7, hex('#45424e')); // the plate closed on the type
        c.row(5, 2, 5, HI);
        dots(c, C.steel, [7, 8, 8, 8, 9, 9, 10, 9]); // the lever pulled down
        c.set(11, 9, C.woodLight);
        c.rect(2, 9, 4, 10, C.paper); // a damp printed card in the tray
        dots(c, C.slate, [3, 9, 2, 10, 4, 10]);
        motion(c, [[10, 5, 11, 6]]);
      },
      u: [0, 0, 3],
      s(c, used) {
        art(c, 2, 9, ['.iiiiii', 'Iiigiii'], pal);
        art(c, 4, 4, ['..Ii', '.Iii', 'Iiii', 'iiii', 'iiii'], pal); // the frame in profile
        art(c, 5, 1, ['kK.', '.kK', '..k'], pal); // the ink disc, tilted
        c.set(6, 3, P.RUBBER);
        if (!used) {
          art(c, 1, 4, ['.p.', '.pP', 'p.P', 'pP.', '.P.'], pal); // the plate hinged open
          dots(c, C.steel, [3, 3, 2, 2]); // the lever arching up
          c.set(2, 1, L(C.steel));
          c.set(1, 1, C.woodLight);
          return;
        }
        art(c, 3, 4, ['pi', 'pi', 'pi', 'pi'], pal); // closed
        dots(c, C.steel, [2, 6, 1, 7, 0, 8]);
        c.set(-1, 9, C.woodLight);
        dots(c, C.paper, [0, 10, 1, 10]);
        motion(c, [[0, 4, 1, 5]]);
      },
      su: [2, 0, 0],
    });
  }

  {
    const CORD = hex('#a39672'),
      base = (c, used) => {
        c.row(22, 1, 9, BLACKI); // the foot
        c.set(1, 22, L(L(BLACKI)));
        if (used) c.line(2, 20, 8, 21, C.iron);
        else c.row(21, 2, 8, C.iron); // the treadle
        c.set(2, used ? 20 : 21, L(C.iron));
      };
    add('treadle-dental-drill', {
      f(c, used) {
        base(c, used);
        fly(c, 1, 11, 9, 19, BLACKI, used);
        dots(c, C.rust, [2, 13, 8, 17]);
        c.col(5, 3, 10, BLACKI); // the stand
        dots(c, L(L(BLACKI)), [5, 3, 5, 4, 5, 7]);
        c.set(5, 9, GILT);
        c.col(4, 3, 10, CORD); // the cord up to the pulleys
        if (used) for (let y = 3; y <= 10; y++) c.set(y % 2 ? 4 : 3, y, y % 2 ? L(CORD) : CORD); // ...a blur
        art(c, 4, 1, ['.sssb', 'b....'], { s: C.steel, b: C.brass }); // the jointed arm, up and over
        c.set(5, 2, BLACKI);
        c.col(9, 2, 6, used ? L(CORD) : C.steel);
        if (used) dots(c, C.steel, [9, 3, 9, 5]);
        c.col(9, 7, 9, P.CHROME); // the handpiece
        c.set(9, 10, C.steel);
        dots(c, C.blood, [9, 8, 6, 22]); // old blood
        if (!used) return;
        motion(c, [
          [-1, 13, -1, 16],
          [11, 14, 11, 17],
          [7, 10, 7, 10],
          [11, 9, 11, 10],
        ]);
      },
      u: [2, 0, 2],
      s(c, used) {
        c.row(22, 1, 8, BLACKI);
        c.set(1, 22, L(L(BLACKI)));
        if (used) c.line(1, 20, 7, 21, C.iron);
        else c.row(21, 1, 7, C.iron);
        c.rect(5, 11, 6, 19, BLACKI); // the flywheel edge on
        c.col(5, 12, 18, used ? C.ash : L(L(BLACKI)));
        if (used) dots(c, L(C.ash), [5, 13, 5, 15, 5, 17]);
        c.col(6, 3, 10, BLACKI);
        dots(c, L(L(BLACKI)), [6, 3, 6, 4, 6, 7]);
        c.col(7, 3, 10, used ? L(CORD) : CORD);
        if (used) dots(c, CORD, [8, 4, 8, 6, 8, 8]);
        art(c, 1, 1, ['bssss.', '.....b'], { s: C.steel, b: C.brass }); // the arm reaching forward
        c.set(6, 2, BLACKI);
        c.col(1, 2, 6, used ? L(CORD) : C.steel);
        if (used) dots(c, C.steel, [1, 3, 1, 5]);
        c.col(1, 7, 9, P.CHROME);
        c.set(1, 10, C.steel);
        dots(c, C.blood, [1, 8, 3, 22]);
        if (!used) return;
        motion(c, [
          [3, 13, 3, 16],
          [8, 14, 8, 17],
          [-1, 9, -1, 10],
        ]);
      },
      sw: 10,
      su: [2, 0, 0],
    });
  }

  {
    const CUP = P.BEECH,
      HEMP = hex('#9a8a62'),
      carrier = (c, x, y) => {
        dots(c, C.brass, [x, y - 1, x + 3, y - 1]); // two little wheels on the wire
        c.row(y + 1, x, x + 3, C.steel);
        H.ball(c, x, y + 2, x + 3, y + 5, CUP); // the wooden cup
        c.row(y + 2, x, x + 3, C.brass);
      };
    add('cash-railway-carrier', {
      f(c, used) {
        c.row(2, 1, 18, C.steel); // the taut wire
        c.rect(1, 1, 3, 3, C.brass); // the launcher at the counter end
        c.row(1, 1, 3, L(C.brass));
        dots(c, D(C.brass), [3, 3, 2, 3]);
        c.rect(17, 1, 18, 3, C.brass); // the catcher at the far end
        c.set(17, 1, L(C.brass));
        c.set(16, 2, C.iron);
        if (!used) {
          c.col(2, 4, 5, HEMP); // the pull cord and its handle
          c.set(2, 6, C.woodLight);
          c.set(4, 2, C.iron); // the spring wound tight
          carrier(c, 6, 2);
          return;
        }
        c.col(2, 4, 6, HEMP);
        c.col(2, 7, 8, C.woodLight);
        dots(c, C.iron, [4, 2, 6, 2]); // the spring let go
        carrier(c, 12, 2);
        motion(c, [
          [6, 4, 9, 4],
          [8, 6, 10, 6],
        ]);
      },
      s(c, used) {
        c.rect(2, 1, 5, 2, C.brass); // the launcher, the wire coming straight at you
        c.row(1, 2, 5, L(C.brass));
        if (!used) {
          c.col(6, 3, 4, HEMP);
          c.set(6, 5, C.woodLight);
          c.rect(3, 3, 4, 3, C.steel);
          H.ball(c, 2, 4, 5, 7, CUP);
          c.row(4, 2, 5, C.brass);
          return;
        }
        c.col(6, 3, 5, HEMP);
        c.col(6, 6, 7, C.woodLight);
        c.set(3, 3, C.steel);
        c.rect(3, 4, 4, 5, CUP); // the carrier already far off
        c.row(4, 3, 4, C.brass);
        dots(c, C.ash, [2, 7, 5, 7, 1, 8]);
      },
      sw: 8,
    });
  }

  {
    const GREY = hex('#7c8082'),
      pal = { G: L(GREY), g: GREY, d: D(GREY), n: C.night, h: C.rust, i: C.iron, I: L(C.iron) },
      stand = (c) => art(c, 1, 6, ['..i..', '..i..', 'Iiiii'], pal),
      wail = (c, x) => {
        dots(c, C.ash, [x - 1, -1, x, -2, x + 1, -1]);
        dots(c, L(C.ash), [x - 2, -5, x - 1, -6, x, -6, x + 1, -6, x + 2, -5]);
      };
    add('air-raid-siren-crank', {
      f(c, used) {
        stand(c);
        art(c, 1, 1, ['.GGg.', 'GnGng', 'GGigg', 'gngnd', '.gdh.'], pal); // the drum and its slots
        c.set(6, 3, C.steel); // the big crank
        if (!used) return art(c, 6, 4, ['s', 'w'], { s: C.steel, w: C.woodLight });
        dots(c, C.ash, [7, 2, 7, 4, 6, 5, 6, 1]); // ...a blur
        dots(c, L(C.ash), [7, 3]);
        wail(c, 3);
      },
      u: [2, 7, 2],
      s(c, used) {
        stand(c);
        art(c, 1, 1, ['Gggg', 'Gngn', 'Gggg', 'gngn', 'gdhd'], pal); // the drum from the side
        c.set(5, 3, C.steel);
        if (!used) {
          c.set(3, 3, C.steel); // the crank, towards you
          return art(c, 4, 3, ['s', 'w'], { s: C.steel, w: C.woodLight });
        }
        dots(c, C.ash, [2, 2, 4, 2, 2, 4, 4, 4, 3, 1, 3, 5]);
        c.set(3, 3, C.steel);
        wail(c, 3);
      },
      sw: 7,
      su: [2, 7, 2],
    });
  }

  /* ---------- the farm ---------- */

  {
    const RED = hex('#86402f'),
      SEED = hex('#cbbf8e');
    add('seed-drill-push', {
      f(c, used) {
        c.line(4, 9, 11, 7, C.iron); // the frame back from the axle
        c.line(10, 5, 14, 1, C.woodLight); // the long handles
        c.set(14, 1, C.wood);
        dots(c, C.iron, [8, 7, 8, 8, 9, 9, 9, 10, 9, 11, 9, 12]); // the spout, scratching the soil
        c.poly(
          [
            [5, 2],
            [11, 2],
            [10, 6],
            [6, 6],
          ],
          RED,
        ); // the hopper
        c.row(2, 5, 11, L(RED));
        c.row(6, 6, 10, D(RED));
        dots(c, C.woodPale, [7, 4, 9, 3, 6, 3]); // paint chipped off
        fly(c, 1, 6, 7, 12, C.iron, used);
        if (!used) return;
        c.row(12, 10, 15, C.earth); // a little furrow
        dots(c, SEED, [10, 10, 11, 12, 13, 12, 10, 11]);
        dots(c, D(C.earth), [12, 12, 15, 12]);
        motion(c, [[16, 3, 17, 3]]);
      },
      u: [0, 0, 4],
      s(c, used) {
        dots(c, C.woodLight, [1, 1, 7, 1, 1, 2, 7, 2]); // the handles, behind
        c.poly(
          [
            [1, 3],
            [7, 3],
            [5, 7],
            [3, 7],
          ],
          RED,
        );
        c.row(3, 1, 7, L(RED));
        dots(c, C.woodPale, [3, 5, 5, 4]);
        c.rect(4, 6, 4, 12, C.iron); // the wheel head on
        dots(c, L(C.iron), [4, 6, 4, 7]);
        if (!used) return;
        dots(c, SEED, [2, 9, 2, 11, 6, 10, 6, 12]);
        dots(c, C.earth, [2, 12, 5, 12, 6, 12]);
        c.set(6, 12, SEED);
      },
      sw: 9,
    });
  }

  {
    const RED = hex('#84402f'),
      CHAFF = hex('#c2ad6a'),
      TR = C.woodPale;
    add('chaff-cutter', {
      f(c, used) {
        for (const x of [2, 8, 11, 15]) c.col(x, 8, 12, C.wood); // legs
        c.set(1, 12, C.wood);
        c.set(16, 12, C.wood);
        c.rect(1, 5, 10, 7, TR); // the trough
        c.row(5, 1, 10, L(TR));
        c.row(7, 1, 10, D(TR));
        dots(c, D(TR), [4, 6, 7, 6]);
        dots(c, C.straw, used ? [1, 4, 2, 4, 3, 4, 4, 4, 5, 4, 6, 4, 7, 4, 8, 4, 9, 4, 2, 3, 5, 3, 8, 3] : [8, 4, 9, 4, 9, 6]);
        if (used) dots(c, L(C.straw), [3, 4, 6, 4, 8, 3, 1, 4]);
        fly(c, 10, 1, 14, 11, RED, used); // the flywheel, turned a little towards you
        if (!used) dots(c, L(C.steel), [11, 3, 11, 4, 13, 8, 13, 9]); // its curved blades
        dots(c, C.rust, [10, 7, 14, 4]);
        c.set(15, 6, C.steel); // the crank
        c.set(16, used ? 5 : 7, C.woodLight);
        if (!used) return;
        H.heap(c, 13, 18, 12, 2, CHAFF, 3); // chopped chaff spilling out
        dots(c, CHAFF, [16, 8, 18, 9, 17, 6, 19, 7]);
      },
      u: [0, 0, 4],
      s(c, used) {
        dots(c, C.wood, [3, 10, 2, 11, 2, 12, 9, 10, 10, 11, 10, 12]); // splayed legs
        c.rect(4, 2, 8, 4, TR); // the mouth of the trough behind
        fly(c, 2, 1, 10, 9, RED, used);
        if (!used) {
          dots(c, L(C.steel), [4, 3, 3, 4, 3, 5, 8, 7, 9, 6, 9, 5]);
          dots(c, C.straw, [5, 3, 7, 6]); // straw caught in the teeth
        }
        dots(c, C.rust, [2, 6, 9, 2]);
        c.set(8, 5, C.woodLight); // the handle on a spoke
        if (!used) return;
        H.heap(c, 3, 9, 12, 2, CHAFF, 5);
        dots(c, CHAFF, [0, 9, 12, 8, -1, 6, 13, 10]);
      },
      sw: 13,
      su: [2, 0, 2],
    });
  }

  {
    const TURNIP = hex('#c9c2a4'),
      PURP = hex('#7a5a78'),
      WICK = hex('#9a7a46'),
      FR = C.woodLight,
      nip = (c, x, y) => art(c, x, y, ['.g.', 'ppP', 'tpp'], { g: C.leafLight, p: PURP, P: D(PURP), t: TURNIP }),
      basket = (c, x0, x1, y0) => {
        c.rect(x0, y0, x1, 12, WICK);
        c.dither(x0, y0 + 1, x1, 12, D(WICK));
        c.row(y0, x0, x1, TURNIP); // slices in it
        dots(c, D(TURNIP), [x0 + 1, y0]);
      };
    add('root-slicer', {
      f(c, used) {
        c.col(2, 6, 12, FR); // the wooden frame
        c.col(8, 6, 12, FR);
        c.row(10, 2, 8, D(FR));
        c.poly(
          [
            [1, 1],
            [9, 1],
            [8, 5],
            [2, 5],
          ],
          C.iron,
        ); // the hopper
        c.row(1, 1, 9, L(C.iron));
        dots(c, L(C.iron), [1, 2, 2, 3, 2, 4]);
        dots(c, C.earth, [4, 3, 7, 2, 6, 4]); // mud
        c.set(3, 2, PURP);
        c.rect(2, 6, 8, 8, C.ironDark); // the blade drum
        c.row(6, 2, 8, C.iron);
        dots(c, L(C.steel), [3, 7, 5, 7, 7, 7]);
        c.set(9, 7, C.steel); // the crank
        c.set(10, used ? 6 : 8, C.woodLight);
        if (!used) {
          c.poly(
            [
              [4, 9],
              [6, 9],
              [7, 11],
              [3, 11],
            ],
            P.TIN,
          ); // the chute
          c.row(9, 4, 6, L(P.TIN));
          return;
        }
        nip(c, 2, -1);
        nip(c, 6, -2);
        c.set(5, 0, TURNIP);
        basket(c, 3, 7, 10);
        dots(c, TURNIP, [4, 9, 6, 9]);
        motion(c, [[12, 6, 12, 8]]);
      },
      u: [0, 3, 2],
      s(c, used) {
        c.col(2, 6, 12, FR);
        c.col(7, 6, 12, FR);
        c.row(10, 2, 7, D(FR));
        c.poly(
          [
            [1, 1],
            [8, 1],
            [7, 5],
            [2, 5],
          ],
          C.iron,
        );
        c.row(1, 1, 8, L(C.iron));
        dots(c, L(C.iron), [1, 2, 2, 3, 2, 4]);
        dots(c, C.earth, [5, 3, 6, 2]);
        c.rect(2, 6, 7, 8, C.ironDark);
        c.row(6, 2, 7, C.iron);
        dots(c, P.TIN, [1, 9, 0, 10]); // the chute, out to the front
        c.set(4, 7, C.brass); // the crank, towards you
        if (!used) return art(c, 5, 7, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 5, 5, ['w', 's'], { s: C.steel, w: C.woodLight });
        nip(c, 3, -2);
        basket(c, -4, -1, 10);
        dots(c, TURNIP, [-2, 8, -1, 9]);
        motion(c, [[7, 4, 8, 5]]);
      },
      sw: 10,
      su: [5, 3, 0],
    });
  }

  {
    const RED = hex('#8a3f30'),
      CORN = hex('#c9a646'),
      COB = hex('#8a5a3c'),
      BOX = C.woodPale,
      box = (c, x1, full) => {
        c.rect(1, 6, x1, 8, BOX);
        c.row(6, 1, x1, full ? CORN : L(BOX));
        c.row(8, 1, x1, D(BOX));
        if (full) dots(c, L(CORN), [2, 6, x1 - 1, 6]);
        else c.set(1, 6, CORN); // a few kernels
        dots(c, D(BOX), [3, 7]);
      };
    add('corn-sheller-crank', {
      f(c, used) {
        box(c, 6, used);
        c.rect(2, 1, 5, 5, RED); // the iron frame
        c.col(2, 1, 5, L(RED));
        c.set(3, 1, C.night); // the mouth
        c.oval(2, 2, 4, 4, C.ironDark); // the toothed wheel
        dots(c, L(C.steel), [2, 2, 4, 4]);
        dots(c, C.steel, [4, 2, 2, 4]);
        c.set(3, 3, C.rust);
        c.set(6, 3, C.steel); // the crank
        if (!used) return c.set(6, 4, C.woodLight);
        c.set(6, 2, C.woodLight);
        art(c, 3, -2, ['y', 'Y', 'y'], { y: CORN, Y: L(CORN) }); // a cob pushed in
        dots(c, CORN, [1, 4, 1, 2, 5, 5]); // kernels raining into the box
        dots(c, COB, [0, 3, -1, 3, -2, 4]); // a bare cob out the back
        c.set(-1, 3, L(COB));
      },
      u: [3, 3, 0],
      s(c, used) {
        box(c, 5, used);
        c.rect(2, 1, 4, 5, RED);
        c.col(2, 1, 5, L(RED));
        c.col(3, 2, 4, C.ironDark); // the wheel edge on
        dots(c, L(C.steel), [3, 2, 3, 4]);
        c.set(3, 1, C.night);
        if (!used) return art(c, 4, 3, ['s', 'w'], { s: C.steel, w: C.woodLight });
        art(c, 4, 2, ['w', 's'], { s: C.steel, w: C.woodLight });
        art(c, 3, -2, ['y', 'Y', 'y'], { y: CORN, Y: L(CORN) });
        dots(c, CORN, [1, 3, 1, 5, 5, 5]);
      },
      sw: 7,
      su: [0, 3, 0],
    });
  }
};
