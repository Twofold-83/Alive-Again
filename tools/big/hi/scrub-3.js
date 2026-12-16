/* Weak pictures drawn again (the December quality look-over, docs/ART-QUEUE.md §12), part 3: a broken statue, things
 * of the house and the attic, marks and idols of the occult, a jar, a straitjacket, worms and a cement mixer. Each
 * keeps its slug, its size on the stage and every picture it had. */
module.exports = (kit) => {
  const K0 = require('./_kit.js')(kit);
  const { K, hex, lite } = kit;
  const { P, ball, L, on, stroke, put, tilted, holes, add } = require('./_scrub.js')(kit, K0);
  /** A seeded run of numbers from 0 to 1, the same every time it is drawn. */
  const seq = (seed) => {
    let r = (seed * 2654435761) % 4294967296;
    return () => ((r = (r * 1664525 + 1013904223) % 4294967296) / 4294967296);
  };
  /** A quadratic curve from a through b to c, as points. */
  const curve = (a, b, c, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  };
  /** An outline drawn by hand after the picture: round everything but the colours in skip (thin bars stay bare). */
  const outlineBut = (c, skip, n = 2) => {
    for (let pass = 0; pass < n; pass++) {
      const add = [];
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          if (c.get(x, y)) continue;
          if (
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ].some(([dx, dy]) => {
              const p = c.get(x + dx, y + dy);
              return p && !skip.includes(p) && (pass > 0 || p !== K);
            })
          )
            add.push([x, y]);
        }
      for (const [x, y] of add) c.set(x, y, K);
    }
  };

  /* ---------- a broken statue on its pedestal, its head on the ground ---------- */
  {
    const ST = P(hex('#a8a498'), { hi: hex('#e2ded2'), l: hex('#c8c4b8'), d: hex('#7e7a70'), dd: hex('#5a564e') }),
      BREAK = hex('#d8d2c2'),
      MOSS = P(hex('#5a6a3a'), { l: hex('#7a8a4a') }),
      CRACK = hex('#4a463e');
    const pedestal = (c, x0, x1, y0, yb) => {
      L(c, `${x0 + 1},${yb - 4}:${x1 - 1},${yb}`, ST.d); // the foot
      L(c, `${x0 + 1},${yb - 4}-${x1 - 1},${yb - 4}`, ST.m);
      L(c, `${x0 + 4},${y0 + 5}:${x1 - 4},${yb - 5}`, ST.m); // the die
      L(c, `${x0 + 4},${y0 + 5}:${x0 + 6},${yb - 5}`, ST.l);
      L(c, `${x1 - 8},${y0 + 5}:${x1 - 4},${yb - 5}`, ST.d);
      L(c, `${x0},${y0}:${x1},${y0 + 4}`, ST.l); // the cap
      L(c, `${x0},${y0}-${x1},${y0}`, ST.hi);
      L(c, `${x0},${y0 + 4}-${x1},${y0 + 4}`, ST.d);
      c.clearRect(x1 - 6, y0, x1, y0 + 2); // a corner knocked off the cap
      L(c, `${x1 - 6},${y0 + 3}-${x1 - 1},${y0 + 3} ${x1 - 7},${y0}-${x1 - 7},${y0 + 2}`, BREAK);
      const m = (x0 + x1) >> 1;
      c.line(m + 4, y0 + 5, m + 1, y0 + 12, CRACK); // cracks
      c.line(m + 1, y0 + 12, m + 3, yb - 8, CRACK);
      c.line(x0 + 9, yb - 5, x0 + 12, yb - 10, CRACK);
      c.speckle(x0 + 1, yb - 4, x1 - 1, yb, MOSS.m, 3, 7); // moss along the foot
      c.speckle(x0 + 4, yb - 8, x0 + 14, yb - 5, MOSS.l, 4, 3);
    };
    /** Move every y of a shape string down by dy. */
    const Y = (str, dy) => str.replace(/(-?\d+),(-?\d+)/g, (_, x, y) => `${x},${+y + dy}`);
    /** The draped figure from the front, head gone, its right arm broken off above the elbow. */
    const figure = (c, dy) => {
      c.poly([[24, 49 + dy], [25, 34 + dy], [27, 29 + dy], [25, 21 + dy], [27, 17 + dy], [39, 17 + dy], [42, 21 + dy], [40, 29 + dy], [42, 34 + dy], [43, 49 + dy]], ST.m); // body and the robe to its feet
      L(c, Y('22,17:28,21 38,17:44,21', dy), ST.l); // the shoulders, round
      L(c, Y('28,16:38,18', dy), ST.l);
      c.poly([[20, 19 + dy], [24, 18 + dy], [25, 36 + dy], [22, 38 + dy], [20, 30 + dy]], ST.l); // its left arm, down along the side
      L(c, Y('21,36:25,40', dy), ST.m); // the hand gathering the robe
      on(c, Y('20,25-20,34 24,22-24,35', dy), ST.d);
      L(c, Y('42,18:46,23', dy), ST.m); // the stump of the right arm
      L(c, Y('46,19:47,23', dy), BREAK);
      c.line(27, 18 + dy, 41, 34 + dy, ST.d); // the cloak, slung from one shoulder to the other hip
      c.line(27, 19 + dy, 41, 35 + dy, ST.hi);
      c.line(28, 21 + dy, 40, 36 + dy, ST.d);
      for (const [x, k] of [[28, 0], [32, 1], [36, 0], [40, 1]]) c.line(x, 38 + dy, x + k * 2 - 1, 48 + dy, ST.d); // folds falling to the feet
      for (const x of [30, 34, 38]) c.line(x, 39 + dy, x, 48 + dy, ST.l);
      on(c, Y('27,24-31,30 30,23-35,30', dy), ST.l); // the breast in the light
      L(c, Y('31,47:35,49', dy), ST.l); // a foot from under the hem
      L(c, Y('30,11:36,16', dy), ST.m); // the neck, broken off
      L(c, Y('30,11-31,10 32,11-33,10 34,11-36,10', dy), BREAK);
      L(c, Y('30,12-30,16', dy), ST.l);
    };
    /** The head: a calm face, curls, closed eyes; lying on its cheek or set back on the neck. */
    const head = (t) => {
      ball(t, 1, 1, 14, 16, ST, -0.2);
      L(t, '2,1:12,4 1,3:2,8 12,2:14,6', ST.l); // curls
      for (const [x, y] of [[3, 2], [6, 1], [9, 2], [12, 3], [2, 5], [13, 6]]) t.set(x, y, ST.d);
      L(t, '4,8-6,8 9,8-11,8', ST.dd); // closed eyes
      L(t, '7,8:8,12', ST.l); // the nose
      t.set(8, 12, ST.d);
      L(t, '6,14-9,14', ST.d); // the lips
      L(t, '1,9-1,13', ST.d);
    };
    add('statue-broken', {
      res: 3,
      w: 78,
      h: 78,
      sw: 60,
      sh: 78,
      u: [78, 93],
      su: [60, 93],
      need: 'side used sideUsed',
      f(c, used) {
        const dy = used ? 15 : 0;
        pedestal(c, 8, 58, 49 + dy, 75 + dy);
        figure(c, dy);
        if (used) {
          tilted(c, 17, 18, head, -8, 33, dy + 3); // somebody has set it back on the neck, not quite straight
          L(c, `29,${11 + dy}-37,${10 + dy}`, CRACK);
        } else {
          tilted(c, 17, 18, head, 78, 66, 66); // the head, on the ground
          c.speckle(58, 72, 75, 75, MOSS.m, 4, 2);
        }
      },
      s(c, used) {
        const dy = used ? 15 : 0;
        pedestal(c, 6, 44, 49 + dy, 75 + dy);
        // the figure in profile, facing left
        c.poly([[18, 49 + dy], [19, 34 + dy], [17, 26 + dy], [19, 18 + dy], [24, 16 + dy], [30, 18 + dy], [31, 28 + dy], [30, 36 + dy], [32, 49 + dy]], ST.m);
        L(c, Y('19,17:30,20', dy), ST.l);
        c.poly([[22, 19 + dy], [28, 18 + dy], [29, 36 + dy], [25, 38 + dy], [23, 30 + dy]], ST.l); // the arm down its side
        L(c, Y('24,36:28,40', dy), ST.m);
        on(c, Y('28,22-28,35', dy), ST.d);
        on(c, Y('17,26-18,30 18,22-19,25', dy), ST.l); // the breast
        for (const x of [21, 26, 30]) c.line(x, 40 + dy, x + 1, 48 + dy, ST.d);
        L(c, Y('16,47:19,49', dy), ST.l); // a foot
        L(c, Y('21,11:26,16', dy), ST.m); // the neck
        L(c, Y('21,11-22,10 23,11-24,10 25,11-26,10', dy), BREAK);
        if (used) {
          tilted(c, 17, 18, head, 6, 25, dy + 3);
          L(c, `20,${11 + dy}-27,${11 + dy}`, CRACK);
        } else tilted(c, 17, 18, head, -82, 51, 66);
      },
    });
  }

  /* ---------- fireplace tools on their stand ---------- */
  {
    const IR = P(hex('#56565f'), { hi: hex('#b0b0bc'), l: hex('#84848f'), d: hex('#3a3a42') }),
      BRASS = P(hex('#b8903a'), { hi: hex('#f0d080'), l: hex('#d8b058') }),
      BRISTLE = P(hex('#5a3a22'), { l: hex('#7a5232') });
    const stand = (c, cx, w) => {
      L(c, `${cx - w},64~${cx + w},69`, IR.m); // the round foot
      L(c, `${cx - w + 2},64-${cx + w - 2},64`, IR.hi);
      L(c, `${cx - 1},6:${cx},64`, IR.m); // the post
      L(c, `${cx - 1},6-${cx - 1},64`, IR.hi);
      L(c, `${cx - 3},1:${cx + 2},2 ${cx - 3},1:${cx - 2},6 ${cx + 1},1:${cx + 2},6`, BRASS.m); // the ring to lift it by
      L(c, `${cx - 2},1-${cx + 1},1`, BRASS.hi);
      L(c, `${cx - w + 3},10:${cx + w - 3},11`, IR.m); // the bar the tools hang from
      L(c, `${cx - 2},9:${cx + 1},12`, BRASS.m);
    };
    const knob = (c, x, y) => {
      L(c, `${x - 1},${y}:${x + 1},${y + 3}`, BRASS.m);
      c.set(x - 1, y, BRASS.hi);
    };
    const shovel = (c, x, thin) => {
      knob(c, x, 12);
      L(c, `${x},16:${x},50`, IR.l);
      if (thin) L(c, `${x - 1},50:${x + 1},66`, IR.m), L(c, `${x - 1},66:${x + 3},66`, IR.d);
      else {
        L(c, `${x - 4},50:${x + 4},66`, IR.m); // the blade, its sides turned up
        L(c, `${x - 4},50-${x - 4},66 ${x + 4},50-${x + 4},66`, IR.hi);
        L(c, `${x - 3},52:${x + 3},64`, IR.d);
      }
    };
    const poker = (c, x) => {
      knob(c, x, 12);
      L(c, `${x},16:${x},62`, IR.l);
      L(c, `${x},62-${x + 2},64 ${x + 2},64-${x + 2},66 ${x - 2},60-${x - 3},62`, IR.hi); // its point and hook
    };
    const brush = (c, x) => {
      knob(c, x, 12);
      L(c, `${x},16:${x},48`, IR.l);
      L(c, `${x - 2},47:${x + 2},50`, BRASS.m); // the ferrule
      c.poly([[x - 3, 50], [x + 3, 50], [x + 4, 66], [x - 4, 66]], BRISTLE.m);
      for (let k = -3; k <= 3; k += 2) c.line(x + k, 51, x + k + (k > 0 ? 1 : -1), 65, BRISTLE.l);
    };
    const tongs = (c, x) => {
      knob(c, x, 12);
      L(c, `${x - 1},16:${x},20`, IR.l);
      c.line(x - 1, 20, x - 2, 62, IR.l);
      c.line(x, 20, x + 2, 62, IR.l);
      L(c, `${x - 3},62:${x - 2},65 ${x + 2},62:${x + 3},65`, IR.hi); // the claws
    };
    add('fire-tools', {
      res: 4,
      w: 36,
      h: 72,
      sw: 28,
      sh: 72,
      need: 'side used sideUsed',
      outline: false, // the thin shafts go without an outline, or they would run together into one dark block
      after(c) {
        outlineBut(c, [IR.l, IR.hi]);
      },
      f(c, used) {
        stand(c, 18, 12);
        shovel(c, 8, false);
        if (!used) poker(c, 13); // used: the poker is gone, to stir the fire
        brush(c, 24);
        tongs(c, 29);
      },
      s(c, used) {
        stand(c, 14, 9);
        tongs(c, 20);
        brush(c, 9);
        if (!used) poker(c, 17);
        shovel(c, 12, true);
      },
    });
  }

  /* ---------- a towel stand ---------- */
  {
    const WD = P(hex('#8a6a4a'), { hi: hex('#c8a47a'), l: hex('#a8845e') }),
      BLUE = P(hex('#4a6a8a'), { hi: hex('#9ab8d0'), l: hex('#6a8aa8'), d: hex('#34506a') }),
      WHITE = P(hex('#d8d4c8'), { hi: hex('#f4f2ea'), l: hex('#e8e4da'), d: hex('#aca898') }),
      BAND = hex('#a84a3a');
    const towelBig = (c, x0, x1, y0, y1) => {
      L(c, `${x0},${y0}:${x1},${y1}`, BLUE.m); // folded over the top rail
      L(c, `${x0},${y0}:${x1},${y0 + 2}`, BLUE.l);
      for (let x = x0 + 3; x < x1; x += 4) L(c, `${x},${y0 + 3}-${x},${y1}`, BLUE.d); // its folds
      for (let x = x0 + 4; x < x1; x += 4) L(c, `${x},${y0 + 4}-${x},${y1 - 2}`, BLUE.l);
      L(c, `${x0},${y1 - 6}:${x1},${y1 - 5} ${x0},${y1 - 3}:${x1},${y1 - 3}`, WHITE.l); // two stripes near its end
      for (let x = x0; x <= x1; x += 2) c.set(x, y1 + 1, BLUE.d); // the fringe
    };
    const towelSmall = (c, x0, x1, y0, y1) => {
      L(c, `${x0},${y0}:${x1},${y1}`, WHITE.m);
      L(c, `${x0},${y0}:${x1},${y0 + 1}`, WHITE.hi);
      for (let x = x0 + 3; x < x1; x += 4) L(c, `${x},${y0 + 2}-${x},${y1}`, WHITE.d);
      L(c, `${x0},${y1 - 3}:${x1},${y1 - 2}`, BAND); // a woven red band
    };
    add('towel-rail', {
      res: 4,
      w: 56,
      h: 36,
      sw: 20,
      sh: 36,
      need: 'side used sideUsed',
      f(c, used) {
        for (const x of [5, 49]) {
          L(c, `${x},3:${x + 2},31`, WD.m); // the posts
          L(c, `${x},3-${x},31`, WD.hi);
          L(c, `${x - 3},31:${x + 5},33`, WD.m); // their feet
        }
        L(c, '4,2:9,3 47,2:52,3', WD.l); // knobs on top
        L(c, '7,5:49,6', WD.l); // the top rail
        L(c, '7,5-49,5', WD.hi);
        L(c, '7,18:49,19', WD.m); // the lower rail
        if (!used) towelBig(c, 10, 29, 5, 28); // used: the big one taken, to dry with
        towelSmall(c, 32, 46, 18, 29);
      },
      s(c, used) {
        L(c, '9,3:11,31', WD.m); // the post, seen from its end
        L(c, '9,3-9,31', WD.hi);
        L(c, '3,31:17,33', WD.m);
        L(c, '8,2:12,3', WD.l);
        L(c, '9,5:11,6 9,18:11,19', WD.hi); // the rails end on
        if (!used) {
          L(c, '6,5:8,28 12,5:14,26', BLUE.m); // the big towel, both halves hanging
          L(c, '6,5-14,5', BLUE.l);
          L(c, '6,22:8,23 12,22:14,23', WHITE.l);
          L(c, '7,8-7,28 13,8-13,26', BLUE.d);
        }
        L(c, '7,18:8,29 12,18:13,27', WHITE.m);
        L(c, '7,26:8,27 12,24:13,25', BAND);
      },
    });
  }

  /* ---------- a pegboard of tools, each with its shape painted behind it ---------- */
  {
    const BD = P(hex('#8a6a48'), { hi: hex('#b89a74'), l: hex('#a08058'), d: hex('#6a5036') }),
      HOLE = hex('#4a3624'),
      PAINT = hex('#e8e4d6'),
      STEEL = P(hex('#9aa0aa'), { hi: hex('#e0e4ea'), l: hex('#bcc2ca'), d: hex('#6a707a') }),
      WOOD = P(hex('#a87a48'), { hi: hex('#d8aa70') }),
      RED = P(hex('#a8302a'), { hi: hex('#e06a5a') }),
      YEL = hex('#d8b030');
    /** Each tool: where it hangs and how it is drawn (the painted shape behind it is the same, drawn in paint). */
    const TOOLS = {
      saw(c, col) {
        const s = col || STEEL.l;
        c.poly([[13, 7], [30, 9], [30, 13], [13, 17]], s); // the blade
        if (!col) {
          for (let x = 14; x < 30; x += 2) c.set(x, 17 - Math.round((x - 13) / 4.4), STEEL.d); // teeth
          L(c, '13,7-30,9', STEEL.hi);
        }
        L(c, '5,6:13,18', col || WOOD.m); // the handle
        if (!col) L(c, '7,9:10,14', HOLE), L(c, '5,6-13,6', WOOD.hi);
      },
      hammer(c, col) {
        L(c, '36,10:37,30', col || WOOD.m);
        L(c, '32,5:42,9', col || STEEL.m); // the head
        if (!col) L(c, '32,5-42,5', STEEL.hi), L(c, '40,8-42,10', STEEL.d), L(c, '36,10-36,30', WOOD.hi);
      },
      wrench(c, col) {
        L(c, '47,10:48,26', col || STEEL.l);
        L(c, '45,5:50,9 46,27:49,30', col || STEEL.m);
        if (!col) c.clearRect(47, 5, 48, 6), L(c, '46,28:47,29', HOLE);
      },
      drivers(c, col) {
        for (const [x, h] of [[54, RED.m], [58, YEL]]) {
          L(c, `${x - 1},5:${x + 1},12`, col || h);
          L(c, `${x},13:${x},27`, col || STEEL.l);
        }
      },
      pliers(c, col) {
        c.line(63, 5, 65, 14, col || STEEL.m);
        c.line(67, 5, 65, 14, col || STEEL.m);
        L(c, '64,14:66,16', col || STEEL.d);
        c.line(64, 17, 62, 30, col || RED.m);
        c.line(66, 17, 68, 30, col || RED.m);
        c.line(63, 17, 61, 30, col || RED.m);
        c.line(67, 17, 69, 30, col || RED.m);
      },
    };
    add('tool-rack', {
      res: 4,
      w: 72,
      h: 36,
      sw: 16,
      sh: 36,
      need: 'side used sideUsed',
      f(c, used) {
        L(c, '2,2:69,33', BD.m); // the board
        L(c, '2,2-69,2 2,2-2,33', BD.hi);
        L(c, '2,33-69,33 69,2-69,33', BD.d);
        for (let y = 4; y < 33; y += 4) for (let x = 4; x < 69; x += 4) c.set(x, y, HOLE); // its holes
        for (const k of Object.keys(TOOLS)) TOOLS[k](c, PAINT); // the shapes painted where each tool goes
        for (const k of Object.keys(TOOLS)) if (!(used && (k === 'hammer' || k === 'saw'))) TOOLS[k](c); // used: two of them taken
        L(c, '6,22:16,31', STEEL.d); // a tape measure in its yellow case
        L(c, '7,23:15,30', YEL);
        L(c, '10,25:12,28', STEEL.d);
      },
      s(c, used) {
        L(c, '2,2:5,33', BD.m); // the board's edge
        L(c, '2,2-2,33', BD.hi);
        if (!used) L(c, '6,5:10,9', STEEL.m), L(c, '6,7:12,8', WOOD.m); // the hammer's head and the saw's handle stand out
        L(c, '6,5:8,12', RED.m); // a screwdriver
        L(c, '6,17:12,19', RED.m); // the pliers' grips
        L(c, '6,22:9,30', YEL); // the tape
      },
    });
  }

  /* ---------- a birdcage with its canary ---------- */
  {
    const BRASS = P(hex('#b89040'), { hi: hex('#f0d27a'), l: hex('#d8b25a'), d: hex('#8a6a2a') }),
      BAR = hex('#c8a24a'),
      BARD = hex('#9a7a34'),
      CANARY = P(hex('#e8c832'), { hi: hex('#fff07a'), d: hex('#b8982a') }),
      BEAK = hex('#e08a3a'),
      PERCH = hex('#7a5a3a');
    const bird = (c, x, y, flip) => {
      const X = (v) => (flip ? x + 10 - v : x + v);
      L(c, `${Math.min(X(1), X(8))},${y + 2}~${Math.max(X(1), X(8))},${y + 8}`, CANARY.m); // the body
      L(c, `${Math.min(X(0), X(5))},${y}~${Math.max(X(0), X(5))},${y + 5}`, CANARY.m); // the head
      c.set(X(1), y + 1, CANARY.hi);
      L(c, `${Math.min(X(4), X(8))},${y + 4}:${Math.max(X(4), X(8))},${y + 6}`, CANARY.d); // the wing
      L(c, `${Math.min(X(8), X(10))},${y + 6}:${Math.max(X(8), X(10))},${y + 8}`, CANARY.d); // the tail
      c.set(X(-1), y + 3, BEAK);
      c.set(X(0), y + 3, BEAK);
      c.set(X(2), y + 2, K);
    };
    const cage = (c, oy, open) => {
      // the tray and its foot
      L(c, `8,${oy + 45}:39,${oy + 49}`, BRASS.m);
      L(c, `8,${oy + 45}-39,${oy + 45}`, BRASS.hi);
      L(c, `12,${oy + 50}:35,${oy + 53}`, BRASS.d);
      // the bars: straight down the sides, bowing in to the top
      for (let x = 10; x <= 38; x += 4) {
        L(c, `${x},${oy + 18}-${x},${oy + 44}`, BAR);
        c.line(x, oy + 18, Math.round(24 + (x - 24) * 0.25), oy + 8, BAR);
        c.set(x + 1, oy + 30, BARD);
      }
      L(c, `9,${oy + 18}-39,${oy + 18} 9,${oy + 31}-39,${oy + 31} 9,${oy + 44}-39,${oy + 44}`, BRASS.l); // the bands round it
      L(c, `11,${oy + 14}-37,${oy + 14}`, BRASS.l);
      L(c, `20,${oy + 6}:28,${oy + 8}`, BRASS.m); // the hub of the dome
      L(c, `22,${oy + 1}:26,${oy + 2} 22,${oy + 1}:22,${oy + 5} 26,${oy + 1}:26,${oy + 5}`, BRASS.l); // the ring to hang it by
      L(c, `12,${oy + 33}-36,${oy + 33}`, PERCH); // the perch
      L(c, `11,${oy + 38}:14,${oy + 42} 34,${oy + 38}:37,${oy + 42}`, BRASS.d); // seed and water cups
      // the little door
      if (open) {
        L(c, `30,${oy + 32}-30,${oy + 43}`, BRASS.l); // swung open on its hinge
        for (let k = 0; k < 4; k++) c.line(30, oy + 33 + k * 3, 36, oy + 31 + k * 3, BAR);
        L(c, `30,${oy + 32}-36,${oy + 30} 30,${oy + 43}-36,${oy + 41}`, BRASS.l);
      } else L(c, `19,${oy + 32}-29,${oy + 32} 19,${oy + 32}-19,${oy + 43} 29,${oy + 32}-29,${oy + 43}`, BRASS.l);
    };
    const draw = (c, used) => {
      const oy = used ? 8 : 0;
      cage(c, oy, used);
      if (used) bird(c, 19, 1, true); // out, on the roof
      else bird(c, 19, oy + 25, false); // singing on its perch
    };
    add('birdcage-bird', {
      res: 4,
      w: 48,
      h: 56,
      u: [48, 64],
      need: 'side used sideUsed',
      outline: false,
      shade: false,
      f: draw,
      after(c) {
        outlineBut(c, [BAR, BARD, PERCH, BRASS.l]);
      },
    });
  }

  /* ---------- chairs stacked in the attic, one upside down on the other ---------- */
  {
    const OAK = P(hex('#6a4a30'), { hi: hex('#a8805a'), l: hex('#86603e'), d: hex('#4a3220') }),
      PAINT = P(hex('#7a8a8e'), { hi: hex('#c4ccc8'), l: hex('#9aa8aa'), d: hex('#56646a') });
    /** A plain chair from the front, its seat top at y; upside down, its legs go up from a seat at y. */
    const chairFront = (c, x0, y, W, up) => {
      const x1 = x0 + 25;
      if (!up) {
        L(c, `${x0},${y - 20}:${x0 + 2},${y}`, W.m); // the back posts
        L(c, `${x1 - 2},${y - 20}:${x1},${y}`, W.m);
        L(c, `${x0},${y - 20}:${x1},${y - 17}`, W.l); // the top rail
        L(c, `${x0},${y - 20}-${x1},${y - 20}`, W.hi);
        for (const x of [x0 + 8, x0 + 12, x0 + 16]) L(c, `${x},${y - 16}:${x + 1},${y - 2}`, W.m); // spindles
        L(c, `${x0},${y - 9}-${x1},${y - 9}`, W.d);
        L(c, `${x0 - 1},${y}:${x1 + 1},${y + 3}`, W.l); // the seat
        L(c, `${x0 - 1},${y}-${x1 + 1},${y}`, W.hi);
        L(c, `${x0},${y + 4}:${x0 + 2},${y + 21} ${x1 - 2},${y + 4}:${x1},${y + 21}`, W.m); // the front legs
        L(c, `${x0},${y + 4}-${x0},${y + 21} ${x1 - 2},${y + 4}-${x1 - 2},${y + 21}`, W.hi);
        L(c, `${x0 + 3},${y + 13}:${x1 - 3},${y + 14}`, W.d); // the stretcher
      } else {
        // upside down and turned round: its back hangs down in front of the chair below, its legs in the air
        L(c, `${x0},${y - 21}:${x0 + 2},${y + 19}`, W.m); // the back posts, running on up as the back legs
        L(c, `${x1 - 2},${y - 21}:${x1},${y + 19}`, W.m);
        L(c, `${x0},${y - 21}-${x0},${y + 19} ${x1 - 2},${y - 21}-${x1 - 2},${y + 19}`, W.hi);
        L(c, `${x0 - 1},${y}:${x1 + 1},${y + 3}`, W.l); // its seat, on the other's
        L(c, `${x0 - 1},${y + 3}-${x1 + 1},${y + 3}`, W.d);
        L(c, `${x0},${y + 16}:${x1},${y + 19}`, W.l); // the top rail, now at the bottom
        for (const x of [x0 + 8, x0 + 12, x0 + 16]) L(c, `${x},${y + 4}:${x + 1},${y + 15}`, W.m); // spindles
        L(c, `${x0 + 3},${y - 11}:${x1 - 3},${y - 10}`, W.d); // the stretcher, up between the legs
        L(c, `${x0},${y - 22}:${x0 + 2},${y - 22} ${x1 - 2},${y - 22}:${x1},${y - 22}`, W.d); // worn feet
      }
    };
    /** The same chair from the side, facing left. */
    const chairSide = (c, x0, y, W, up) => {
      if (!up) {
        L(c, `${x0 + 20},${y - 20}:${x0 + 22},${y + 21}`, W.m); // the back post, down to the floor
        L(c, `${x0 + 20},${y - 20}-${x0 + 20},${y + 21}`, W.hi);
        c.line(x0 + 20, y - 20, x0 + 23, y - 21, W.l);
        L(c, `${x0},${y}:${x0 + 22},${y + 3}`, W.l);
        L(c, `${x0},${y}-${x0 + 22},${y}`, W.hi);
        L(c, `${x0 + 1},${y + 4}:${x0 + 3},${y + 21}`, W.m);
        L(c, `${x0 + 4},${y + 13}:${x0 + 19},${y + 14}`, W.d);
      } else {
        // upside down, facing the other way: the back post runs from its hanging back up to a leg in the air
        L(c, `${x0},${y}:${x0 + 22},${y + 3}`, W.l);
        L(c, `${x0},${y}-${x0 + 22},${y}`, W.hi);
        L(c, `${x0 - 1},${y - 21}:${x0 + 1},${y + 19}`, W.m);
        L(c, `${x0 - 1},${y - 21}-${x0 - 1},${y + 19}`, W.hi);
        L(c, `${x0 + 19},${y - 21}:${x0 + 21},${y - 1}`, W.m); // its front leg, up
        L(c, `${x0 + 2},${y - 11}:${x0 + 18},${y - 10}`, W.d);
      }
    };
    add('chairs-stacked', {
      res: 4,
      w: 56,
      h: 64,
      sw: 40,
      sh: 64,
      u: [92, 64],
      su: [76, 64],
      need: 'side used sideUsed',
      f(c, used) {
        if (used) {
          chairFront(c, 6, 40, OAK, false); // set out side by side
          chairFront(c, 50, 40, PAINT, false);
          return;
        }
        chairFront(c, 12, 40, OAK, false);
        chairFront(c, 18, 37, PAINT, true);
      },
      s(c, used) {
        if (used) {
          chairSide(c, 6, 40, OAK, false);
          chairSide(c, 42, 40, PAINT, false);
          return;
        }
        chairSide(c, 9, 40, OAK, false);
        chairSide(c, 6, 37, PAINT, true);
      },
    });
  }

  /* ---------- a ritual triangle painted on the floor ---------- */
  {
    const RED = P(hex('#8a1c1c'), { hi: hex('#e06a4a'), l: hex('#b0302a'), d: hex('#5a1214') }),
      GLOW = P(hex('#e0542a'), { hi: hex('#ffd08a'), l: hex('#ff8a4a') });
    const ring = (c, cx, cy, rx, ry, col, gap) => {
      for (let a = 0; a < 360; a += 0.5) {
        if (gap && a % 40 < 4) continue;
        const t = (a * Math.PI) / 180;
        c.set(Math.round(cx + Math.cos(t) * rx), Math.round(cy + Math.sin(t) * ry), col);
      }
    };
    const draw = (c, glow, dy) => {
      const cx = 36,
        cy = 23 + dy,
        A = glow ? GLOW : RED;
      ring(c, cx, cy, 33, 17, A.m);
      ring(c, cx, cy, 32, 16, A.m);
      ring(c, cx, cy, 27, 13, A.l, true);
      // glyphs between the rings
      for (let a = 20; a < 360; a += 40) {
        const t = (a * Math.PI) / 180,
          x = Math.round(cx + Math.cos(t) * 30),
          y = Math.round(cy + Math.sin(t) * 15);
        L(c, `${x - 1},${y}-${x + 1},${y} ${x},${y - 1}-${x},${y + 1}`, A.m);
      }
      // the triangle, its point away from us, a mark in each corner
      const pts = [[cx, cy - 13], [cx - 23, cy + 10], [cx + 23, cy + 10]];
      for (let i = 0; i < 3; i++) {
        const [x0, y0] = pts[i],
          [x1, y1] = pts[(i + 1) % 3];
        c.line(x0, y0, x1, y1, A.m);
        c.line(x0, y0 + 1, x1, y1 + 1, A.d);
      }
      for (const [x, y] of pts) L(c, `${x - 2},${y - 1}~${x + 2},${y + 1}`, A.l);
      L(c, `${cx - 3},${cy - 1}~${cx + 3},${cy + 3}`, A.m); // an eye in its middle
      L(c, `${cx - 1},${cy}:${cx + 1},${cy + 2}`, glow ? GLOW.hi : RED.d);
      // smears and drips of the paint
      for (const [x, y] of [[12, 30], [58, 14], [44, 36], [22, 12]]) L(c, `${x},${y + dy}-${x + 2},${y + dy + 1}`, A.d);
    };
    add('rune-floor-triangle', {
      res: 4,
      w: 72,
      h: 44,
      u: [72, 48],
      need: 'used',
      outline: false,
      shade: false,
      f(c, used) {
        draw(c, used, used ? 4 : 0);
      },
      after(c, view, used) {
        if (!used) return;
        // lit: a halo round every line, and sparks going up
        const lit = [];
        for (let y = 1; y < c.h - 1; y++)
          for (let x = 1; x < c.w - 1; x++)
            if (!c.get(x, y) && [c.get(x + 1, y), c.get(x - 1, y), c.get(x, y + 1), c.get(x, y - 1)].some((p) => p === GLOW.m || p === GLOW.l)) lit.push([x, y]);
        for (const [x, y] of lit) if ((x + y) % 2 === 0) c.set(x, y, GLOW.d);
        for (const [x, y] of [[36, 2], [30, 5], [42, 4], [20, 9], [52, 8], [36, 8]]) c.set(x, y, GLOW.hi);
      },
    });
  }

  /* ---------- an idol of green soapstone, tentacles for a face ---------- */
  {
    const SS = P(hex('#4a6a58'), { hi: hex('#9abaa0'), l: hex('#6a8a72'), d: hex('#34503e'), dd: hex('#22362a') }),
      EYEL = hex('#d8f070'),
      EYED = hex('#1a2a20');
    const tentacles = (c, xs, y0, y1, glow) => {
      L(c, `${xs[0] - 1},${y0}:${xs[xs.length - 1] + 2},${y0 + 8}`, SS.dd); // the shadow under its face
      xs.forEach((x, k) => {
        const pts = curve([x, y0], [x + (k % 2 ? 2 : -2), (y0 + y1) / 2], [x + (k < xs.length / 2 ? -1 : 1), y1 - (k % 3) * 2], 14);
        pts.forEach(([px, py], i) => L(c, `${Math.round(px)},${Math.round(py)}:${Math.round(px) + (i < 9 ? 1 : 0)},${Math.round(py)}`, i % 5 === 0 ? SS.m : SS.l));
        const [ex, ey] = pts[pts.length - 1];
        L(c, `${Math.round(ex) - (k < xs.length / 2 ? 1 : 0)},${Math.round(ey) + 1}:${Math.round(ex) + (k < xs.length / 2 ? 0 : 1)},${Math.round(ey) + 1}`, SS.hi); // its tip, curling
      });
      if (glow) for (let k = 0; k < xs.length; k += 2) c.set(xs[k], y0 + 6, SS.hi);
    };
    add('idol-tentacle', {
      res: 4,
      w: 40,
      h: 56,
      sw: 36,
      sh: 56,
      need: 'side used sideUsed',
      f(c, used) {
        L(c, '4,44:35,53', SS.d); // the plinth
        L(c, '4,44-35,44', SS.l);
        for (let x = 7; x < 34; x += 5) L(c, `${x},47-${x + 2},47 ${x + 1},47-${x + 1},50`, SS.dd); // carved signs
        c.poly([[3, 14], [8, 10], [10, 28], [6, 30]], SS.d); // the folded wings behind
        c.poly([[36, 14], [31, 10], [29, 28], [33, 30]], SS.d);
        L(c, '4,15-7,12 35,15-32,12', SS.l);
        ball(c, 8, 26, 31, 44, SS); // the squat body, seated
        ball(c, 6, 34, 15, 44, SS, -0.2); // knees
        ball(c, 24, 34, 33, 44, SS);
        L(c, '7,38:11,42 28,38:32,42', SS.l); // hands with claws on the knees
        L(c, '7,42-7,43 9,42-9,43 11,42-11,43 28,42-28,43 30,42-30,43 32,42-32,43', SS.dd);
        ball(c, 9, 4, 30, 24, SS, -0.2); // the great head
        on(c, '13,6-18,5 12,8-14,7', SS.hi);
        tentacles(c, [11, 15, 19, 23, 27], 18, 36, used); // its face
        L(c, '13,13:17,14 22,13:26,14', used ? EYEL : EYED); // eyes, lit when it wakes
        if (used) L(c, '14,13-16,13 23,13-25,13', kit.C.white);
      },
      s(c, used) {
        L(c, '4,44:31,53', SS.d);
        L(c, '4,44-31,44', SS.l);
        for (let x = 7; x < 30; x += 5) L(c, `${x},47-${x + 2},47 ${x + 1},47-${x + 1},50`, SS.dd);
        c.poly([[22, 12], [33, 8], [30, 20], [24, 32]], SS.d); // a wing, folded on its back
        L(c, '23,12-32,9', SS.l);
        ball(c, 9, 26, 29, 44, SS);
        ball(c, 4, 32, 18, 44, SS, -0.2); // its knee, forward
        L(c, '4,38:8,42', SS.l);
        ball(c, 8, 4, 28, 24, SS, -0.2); // the head
        tentacles(c, [8, 12, 16], 17, 36, used); // tentacles hanging over its breast
        L(c, '9,12:12,13', used ? EYEL : EYED);
        if (used) L(c, '10,12-11,12', kit.C.white);
      },
      after(c, view, used) {
        if (used) for (const [x, y] of view === 'used' ? [[11, 10], [28, 10], [20, 2]] : [[6, 9], [14, 4]]) c.set(x, y, EYEL); // the glow of its eyes, in the air
      },
    });
  }

  /* ---------- a circle of little bones and teeth ---------- */
  {
    const BONE = P(hex('#d8d0b8'), { hi: hex('#f6f2e2'), d: hex('#a89e84') }),
      TOOTH = hex('#ece6d0'),
      SOCKET = hex('#2a2018');
    /** A small bone lying along the angle t: a shaft with a knob at each end. */
    const bone = (c, x, y, t, len) => {
      const dx = Math.cos(t) * len,
        dy = Math.sin(t) * len * 0.5;
      c.line(Math.round(x - dx), Math.round(y - dy), Math.round(x + dx), Math.round(y + dy), BONE.m);
      for (const s of [-1, 1]) L(c, `${Math.round(x + s * dx) - 1},${Math.round(y + s * dy) - 1}:${Math.round(x + s * dx)},${Math.round(y + s * dy)}`, BONE.hi);
    };
    const skull = (c, x, y, over) => {
      if (over) {
        L(c, `${x - 4},${y - 1}~${x + 3},${y + 3}`, BONE.m); // knocked over, its jaw in the air
        L(c, `${x - 2},${y}:${x - 1},${y + 1}`, SOCKET);
        L(c, `${x + 3},${y + 1}-${x + 7},${y + 2}`, BONE.d);
        return;
      }
      L(c, `${x - 4},${y - 3}~${x + 4},${y + 2}`, BONE.m); // a little skull, its snout to us
      L(c, `${x - 4},${y - 3}-${x},${y - 3}`, BONE.hi);
      L(c, `${x - 2},${y + 2}:${x + 2},${y + 5}`, BONE.d);
      L(c, `${x - 3},${y - 1}:${x - 2},${y} ${x + 2},${y - 1}:${x + 3},${y}`, SOCKET);
      L(c, `${x - 1},${y + 5}-${x + 1},${y + 5}`, TOOTH);
    };
    add('bones-circle', {
      res: 4,
      w: 56,
      h: 36,
      u: [60, 36],
      need: 'used',
      f(c, used) {
        const cx = used ? 30 : 28,
          cy = 19,
          r = seq(used ? 3 : 2);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          let x = cx + Math.cos(a) * 22,
            y = cy + Math.sin(a) * 11;
          if (used && (k === 2 || k === 3 || k === 9)) {
            x += (r() - 0.3) * 12; // scattered out of the ring
            y += (r() - 0.2) * 8;
            if (y > 31) y = 31;
          }
          bone(c, Math.round(x), Math.round(y), a + Math.PI / 2 + (used && k % 4 === 1 ? 0.8 : 0), 3);
          const b = a + Math.PI / 10; // a tooth between each pair of bones
          if (!(used && k === 3)) L(c, `${Math.round(cx + Math.cos(b) * 22)},${Math.round(cy + Math.sin(b) * 11) - 1}:${Math.round(cx + Math.cos(b) * 22)},${Math.round(cy + Math.sin(b) * 11)}`, TOOTH);
        }
        skull(c, cx, cy, used);
      },
    });
  }

  /* ---------- a specimen jar: something with two heads, curled ---------- */
  {
    const GLASS = P(hex('#9ab0a4'), { hi: hex('#e4f2ea'), l: hex('#c0d4c8') }),
      FLUID = P(hex('#a8a868'), { hi: hex('#d8d89a'), l: hex('#c0c07c'), d: hex('#7e7e4a') }),
      SKIN = P(hex('#c8a090'), { hi: hex('#ead0c0'), l: hex('#dab4a2'), d: hex('#9a7266') }),
      LID = P(hex('#7a7a82'), { hi: hex('#c0c0c8'), l: hex('#9a9aa2') }),
      LABEL = hex('#e0d6b8'),
      INK = hex('#5a4a3a'),
      EYEY = hex('#e8d050');
    const thing = (c, x, y, awake) => {
      ball(c, x + 2, y + 9, x + 18, y + 25, SKIN, 0.1); // the curled body
      L(c, `${x + 4},${y + 21}:${x + 9},${y + 24}`, SKIN.d); // a knee drawn up
      L(c, `${x + 11},${y + 15}:${x + 14},${y + 18}`, SKIN.l); // little hands folded
      c.line(x + 18, y + 22, x + 20, y + 28, SKIN.d); // the cord, drifting
      ball(c, x, y, x + 9, y + 10, SKIN, -0.2); // two heads, leaning together
      ball(c, x + 9, y + 1, x + 19, y + 11, SKIN, -0.1);
      L(c, `${x + 2},${y + 5}-${x + 3},${y + 5} ${x + 6},${y + 5}-${x + 7},${y + 5}`, SKIN.d); // eyes shut
      if (awake) L(c, `${x + 11},${y + 5}:${x + 12},${y + 6} ${x + 15},${y + 5}:${x + 16},${y + 6}`, EYEY); // one of them has opened its eyes
      else L(c, `${x + 11},${y + 6}-${x + 12},${y + 6} ${x + 15},${y + 6}-${x + 16},${y + 6}`, SKIN.d);
      L(c, `${x + 4},${y + 8}-${x + 5},${y + 8} ${x + 13},${y + 9}-${x + 14},${y + 9}`, SKIN.d);
    };
    const jar = (c, x0, open) => {
      const x1 = x0 + 29,
        top = open ? 20 : 14;
      L(c, `${x0},10:${x1},49`, GLASS.l); // the glass
      L(c, `${x0 + 1},${top}:${x1 - 1},48`, FLUID.m); // the fluid
      L(c, `${x0 + 1},${top}-${x1 - 1},${top}`, FLUID.hi);
      thing(c, x0 + 5, open ? 17 : 18, open);
      for (let y = top + 2; y < 48; y += 4) for (let x = x0 + 1 + (y % 8 === 2 ? 2 : 0); x < x1; x += 4) if (c.get(x, y) !== FLUID.m) c.set(x, y, FLUID.l); // the thing seen through the yellowed fluid
      L(c, `${x0 + 3},12-${x0 + 3},46 ${x0 + 4},14-${x0 + 4},30`, GLASS.hi); // light on the glass
      L(c, `${x1 - 2},12-${x1 - 2},46`, GLASS.m);
      L(c, `${x0 + 5},38:${x1 - 5},45`, LABEL); // the label
      L(c, `${x0 + 7},40-${x1 - 9},40 ${x0 + 7},42-${x1 - 12},42`, INK);
      L(c, `${x0 - 1},48:${x1 + 1},50`, GLASS.m); // the base
      if (!open) {
        L(c, `${x0 - 1},5:${x1 + 1},10`, LID.m); // the lid
        L(c, `${x0 - 1},5-${x1 + 1},5`, LID.hi);
        for (let x = x0 + 1; x < x1; x += 3) c.set(x, 8, LID.l);
      } else L(c, `${x0},8:${x1},10`, GLASS.m); // the open rim
    };
    add('jar-foetus-twin', {
      res: 4,
      w: 40,
      h: 52,
      u: [68, 52],
      need: 'used',
      f(c, used) {
        jar(c, 5, used);
        if (used) {
          L(c, '40,42~64,49', LID.m); // the lid, lying beside it
          L(c, '42,43-62,43', LID.hi);
          L(c, '41,47-63,47', LID.l);
        }
      },
    });
  }

  /* ---------- a straitjacket hanging on a hook ---------- */
  {
    const CAN = P(hex('#cfc6ae'), { hi: hex('#eee8d6'), l: hex('#ded6c0'), d: hex('#a89e86'), dd: hex('#867c66') }),
      STAIN = hex('#b4a478'),
      STRAP = P(hex('#6a4a30'), { hi: hex('#9a7050') }),
      BUCKLE = hex('#c8a858'),
      HOOK = P(hex('#4a4a52'), { hi: hex('#9a9aa6') });
    const hook = (c, x) => {
      L(c, `${x - 3},2:${x + 3},6`, HOOK.m); // the plate on the wall
      c.set(x - 2, 3, HOOK.hi);
      c.set(x + 2, 3, HOOK.hi);
      L(c, `${x},6:${x + 1},10 ${x - 2},10:${x + 1},11 ${x - 3},8:${x - 2},10`, HOOK.hi); // the hook
    };
    const strap = (c, x0, x1, y) => {
      L(c, `${x0},${y}:${x1},${y + 2}`, STRAP.m);
      L(c, `${x0},${y}-${x1},${y}`, STRAP.hi);
      const m = (x0 + x1) >> 1;
      L(c, `${m - 2},${y - 1}:${m + 2},${y + 3}`, BUCKLE); // its buckle
      L(c, `${m - 1},${y}:${m + 1},${y + 2}`, STRAP.m);
    };
    add('straitjacket-hook', {
      res: 4,
      w: 48,
      h: 60,
      sw: 24,
      sh: 60,
      su: [20, 60],
      need: 'side used sideUsed',
      f(c, used) {
        hook(c, 24);
        if (used) return; // only the hook: someone has taken it down
        // the body
        c.poly([[13, 12], [20, 9], [28, 9], [35, 12], [36, 48], [12, 48]], CAN.m);
        L(c, '21,9:27,12', CAN.dd); // the collar, on the hook
        L(c, '22,10:26,11', CAN.d);
        for (const x of [17, 31]) L(c, `${x},14-${x},47`, CAN.d); // seams
        on(c, '14,13-14,46 15,13-19,13', CAN.l);
        L(c, '12,12:15,18 33,12:36,18', CAN.l); // the shoulders
        // the long sleeves, crossed over the front and buckled to each other, their ends strapped
        stroke(c, '11,15 15,27 25,37 32,41', 6, CAN.dd);
        stroke(c, '12,16 16,28 26,38 33,42', 4, CAN.hi);
        stroke(c, '33,15 29,27 19,37 11,41', 6, CAN.dd);
        stroke(c, '32,16 28,28 18,38 11,42', 4, CAN.l);
        stroke(c, '33,20 29,31 21,39', 1, CAN.d);
        L(c, '30,41:37,46 8,41:15,46', STRAP.m); // the cuffs, closed
        L(c, '36,46:37,54 9,46:10,54', STRAP.m); // their straps dangling
        L(c, '36,52:38,54 8,52:10,54', BUCKLE);
        strap(c, 12, 36, 22); // a strap across the chest, buckled
        L(c, '22,48:26,56', STRAP.m); // the strap between the legs, hanging
        L(c, '22,55:26,57', BUCKLE);
        for (const [x, y] of [[29, 40], [15, 28], [31, 16]]) L(c, `${x},${y}~${x + 3},${y + 2}`, STAIN); // stains
      },
      s(c, used) {
        if (used) {
          L(c, '2,2:4,8', HOOK.m); // the hook from the side, out of the wall
          L(c, '4,6-9,6 9,6-9,3', HOOK.hi);
          return;
        }
        L(c, '2,2:4,8', HOOK.m);
        L(c, '4,6-9,6 9,6-9,3', HOOK.hi);
        L(c, '6,7:14,12', CAN.dd); // the collar over the hook
        c.poly([[6, 10], [14, 10], [16, 48], [6, 48]], CAN.m); // the jacket, flat against the wall
        L(c, '6,10-6,48', CAN.l);
        L(c, '13,14:17,54', CAN.l); // a sleeve hanging in front
        L(c, '17,14-17,54', CAN.d);
        L(c, '13,52:17,54', STRAP.m);
        L(c, '6,22:16,24 6,34:16,36', STRAP.m);
        L(c, '15,21:17,25 15,33:17,37', BUCKLE);
        L(c, '9,48:11,56', STRAP.m);
      },
    });
  }

  /* ---------- worms, a writhing heap of them ---------- */
  {
    const WORM = P(hex('#d8c0b0'), { hi: hex('#f4e4d8'), l: hex('#e6d0c2'), d: hex('#b0907e'), dd: hex('#7a5e52') }),
      PINK = P(hex('#c8988e'), { hi: hex('#ecc4b8'), d: hex('#9a6a62') }),
      WET = hex('#3a2a26');
    const worm = (c, pts, tone, k) => {
      pts.forEach(([x, y], i) => {
        const w = i === 0 || i === pts.length - 1 ? 2 : 3;
        L(c, `${Math.round(x)},${Math.round(y)}:${Math.round(x) + w - 1},${Math.round(y) + w - 1}`, (i + k) % 4 === 0 ? tone.d : tone.m); // its rings
        c.set(Math.round(x), Math.round(y), tone.hi);
      });
      const [hx, hy] = pts[pts.length - 1];
      L(c, `${Math.round(hx)},${Math.round(hy)}:${Math.round(hx) + 1},${Math.round(hy) + 1}`, tone.d); // a blind head
    };
    add('worms', {
      res: 4,
      w: 80,
      h: 40,
      f(c) {
        const r = seq(13);
        L(c, '6,24~73,37', WET); // the wet heap they come out of
        for (let k = 0; k < 22; k++) {
          const x = 8 + r() * 60,
            y = 20 + r() * 12,
            up = k % 5 === 0;
          const a = [x, y],
            b = [x + (r() - 0.5) * 18, up ? y - 14 : y + (r() - 0.5) * 8],
            e = [x + (r() - 0.5) * 26, up ? y - 16 - r() * 4 : y + (r() - 0.5) * 6];
          worm(c, curve(a, b, e, 14), k % 3 ? WORM : PINK, k);
        }
      },
    });
  }

  /* ---------- a cement mixer ---------- */
  {
    const OR = P(hex('#d0682a'), { hi: hex('#f8b070'), l: hex('#e8884a'), d: hex('#9a4a1e'), dd: hex('#6a3216') }),
      IR = P(hex('#3e4452'), { hi: hex('#8a92a2'), l: hex('#5a6272') }),
      MOTOR = P(hex('#6a7a6a'), { hi: hex('#a8b8a8'), l: hex('#8a9a8a') }),
      TYRE = P(hex('#2a2a2e'), { hi: hex('#5a5a62') }),
      CEM = P(hex('#8a8a86'), { hi: hex('#c8c8c2'), l: hex('#a8a8a2'), d: hex('#686864') }),
      HOLE = hex('#1a1a1e');
    const wheel = (c, cx, cy, r) => {
      L(c, `${cx - r},${cy - r}~${cx + r},${cy + r}`, TYRE.m);
      L(c, `${cx - r + 2},${cy - r + 2}~${cx + r - 2},${cy + r - 2}`, IR.l);
      L(c, `${cx - 1},${cy - 1}:${cx + 1},${cy + 1}`, IR.hi);
      L(c, `${cx - r + 1},${cy - r + 2}-${cx - 2},${cy - r}`, TYRE.hi);
    };
    /** The drum, drawn upright on its own canvas (mouth at the top) and turned into place. */
    const drum = (t) => {
      t.poly([[10, 2], [24, 2], [30, 14], [32, 30], [28, 40], [6, 40], [2, 30], [4, 14]], OR.m);
      L(t, '10,2:24,5', OR.d); // the mouth's lip
      L(t, '12,0:22,3', HOLE);
      for (const y of [12, 20, 28]) L(t, `3,${y}-31,${y}`, OR.d); // the ribs that stir it
      for (const y of [13, 21, 29]) L(t, `4,${y}-30,${y}`, OR.hi);
      L(t, '5,6-5,38 6,8-6,30', OR.l);
      L(t, '27,8-31,38', OR.dd);
      L(t, '6,36:28,40', IR.m); // the ring gear round its foot
      for (let x = 7; x < 28; x += 2) t.set(x, 38, IR.hi);
      for (const [x, y] of [[9, 16], [20, 9], [24, 24], [13, 31], [17, 18]]) L(t, `${x},${y}:${x + 2},${y + 1}`, CEM.l); // dried splashes
    };
    const frame = (c, x0) => {
      wheel(c, x0 + 12, 66, 8);
      L(c, `${x0 + 10},64:${x0 + 60},66`, IR.m); // the chassis to the tow bar
      L(c, `${x0 + 58},64:${x0 + 70},65`, IR.m);
      L(c, `${x0 + 66},65:${x0 + 68},73 ${x0 + 63},73:${x0 + 71},75`, IR.l); // its little foot
      c.line(x0 + 18, 64, x0 + 32, 44, IR.l); // the A-frame up to the pivot
      c.line(x0 + 19, 64, x0 + 33, 44, IR.m);
      c.line(x0 + 48, 64, x0 + 36, 44, IR.l);
      c.line(x0 + 49, 64, x0 + 37, 44, IR.m);
      L(c, `${x0 + 38},48:${x0 + 58},62`, MOTOR.m); // the motor
      L(c, `${x0 + 38},48-${x0 + 58},48`, MOTOR.hi);
      for (let y = 51; y < 61; y += 3) L(c, `${x0 + 42},${y}-${x0 + 54},${y}`, MOTOR.l);
    };
    const handWheel = (c, cx, cy) => {
      for (let a = 0; a < 48; a++) c.set(Math.round(cx + Math.cos((a / 48) * Math.PI * 2) * 6), Math.round(cy + Math.sin((a / 48) * Math.PI * 2) * 6), IR.hi);
      c.line(cx - 6, cy, cx + 6, cy, IR.l);
      c.line(cx, cy - 6, cx, cy + 6, IR.l);
      L(c, `${cx - 1},${cy - 1}:${cx + 1},${cy + 1}`, IR.m);
    };
    const pour = (c, x, y, x1, y1) => {
      for (let yy = y; yy <= y1; yy++) {
        const w = 2 + ((yy - y) >> 3);
        L(c, `${x - w + Math.round(((yy - y) / (y1 - y)) * (x1 - x))},${yy}-${x + w + Math.round(((yy - y) / (y1 - y)) * (x1 - x))},${yy}`, yy % 3 ? CEM.m : CEM.l);
      }
      L(c, `${x1 - 16},${y1 - 4}~${x1 + 16},${y1 + 5}`, CEM.m); // the heap it makes
      L(c, `${x1 - 10},${y1 - 3}-${x1 + 6},${y1 - 4}`, CEM.hi);
      on(c, `${x1 - 14},${y1 + 2}-${x1 + 14},${y1 + 2}`, CEM.d);
    };
    add('cement-mixer-yard', {
      res: 3,
      w: 78,
      h: 78,
      sw: 60,
      sh: 78,
      u: [99, 78],
      need: 'side used sideUsed',
      f(c, used) {
        const x0 = used ? 24 : 2;
        frame(c, x0);
        if (used) {
          tilted(c, 34, 42, drum, -125, x0 + 22, 38); // tipped down to pour: its mouth comes round to x0 + 6, 50
          pour(c, x0 + 5, 50, 20, 72);
        } else tilted(c, 34, 42, drum, -35, x0 + 30, 28); // tilted up, turning
        handWheel(c, x0 + 52, 36);
        c.line(x0 + 46, 40, x0 + 52, 36, IR.m);
      },
      s(c, used) {
        // from in front: the drum's mouth looking at us, the frame either side, the two wheels
        wheel(c, 8, 66, 7);
        wheel(c, 51, 66, 7);
        L(c, '8,65:51,67', IR.m); // the axle
        c.line(14, 64, 24, 44, IR.l);
        c.line(45, 64, 35, 44, IR.l);
        const cy = used ? 40 : 30;
        L(c, `10,${cy - 20}~49,${cy + 18}`, OR.m); // the drum, round
        on(c, `12,${cy - 12}-12,${cy + 8} 13,${cy - 16}-18,${cy - 18}`, OR.l);
        on(c, `47,${cy - 10}-47,${cy + 10} 40,${cy + 16}-46,${cy + 12}`, OR.d);
        L(c, `18,${cy - 12}~41,${cy + 10}`, OR.d); // its mouth's lip
        L(c, `21,${cy - 9}~38,${cy + 7}`, HOLE); // and the dark inside, with a blade
        c.line(24, cy + 4, 34, cy - 6, OR.dd);
        for (const [x, y] of [[14, cy - 4], [42, cy - 8], [30, cy + 14]]) L(c, `${x},${y}:${x + 2},${y + 1}`, CEM.l);
        if (used) pour(c, 29, cy + 2, 30, 72);
      },
    });
  }

  return K0.done();
};
