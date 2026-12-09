/* Ordinary: tools, part 1 — hammers, saws, chisels and edge tools, planes, drills, wrenches, drawn again finer than
 * the stage's pixels (see _kit.js). A tool lies flat on the bottom edge of its canvas; its "used" picture shows it
 * at work on a bigger canvas. Sparks, dust and motion lines are drawn after the outline. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  const STEEL = { hi: hex('#d4d6da'), l: hex('#b4b7bd'), m: C.steel, d: hex('#5a5b66'), dd: hex('#3e3f4a') },
    IRON = { hi: hex('#8a8a96'), l: hex('#62626e'), m: C.iron, d: C.ironDark, dd: hex('#1e1e26') },
    GREY = { hi: hex('#beb096'), l: hex('#a8977a'), m: hex('#8f7d62'), d: hex('#6e5f4a'), dd: hex('#54483a') }, // a handle gone grey
    BEECH = { hi: hex('#d8b88e'), l: hex('#c8a67a'), m: hex('#b8956a'), d: hex('#94744e'), dd: hex('#745838') },
    ROSE = { hi: hex('#b4835a'), l: hex('#9a6a44'), m: hex('#6e4630'), d: hex('#4a2f22'), dd: hex('#33211a') }, // dark polished wood
    BRASS = { hi: hex('#d8bc6a'), l: hex('#c0a04e'), m: C.brass, d: hex('#6e5624'), dd: hex('#4e3c1a') },
    PINE = { hi: hex('#d8b888'), l: hex('#c8a472'), m: hex('#b08a58'), d: hex('#8c6c44'), dd: hex('#6a5032') }, // the workpiece
    STONE = { hi: hex('#b4b1b2'), l: C.stoneLight, m: C.stone, d: C.stoneDark, dd: hex('#3a3842') },
    LEATHER = { hi: hex('#a67a56'), l: hex('#8a6244'), m: hex('#6a4630'), d: hex('#4c3022'), dd: hex('#34201a') },
    DUST = hex('#d2bd8e'),
    DUST2 = hex('#b09a6c'),
    SPARK = hex('#f0e2a0'),
    MOVE = C.ash;
  /* the letters every picture in text shares; a thing adds or replaces its own */
  const L = {
    W: STEEL.hi, S: STEEL.l, s: STEEL.m, z: STEEL.d, Z: STEEL.dd,
    U: IRON.hi, I: IRON.l, i: IRON.m, k: IRON.d, K: IRON.dd,
    E: GREY.hi, H: GREY.l, h: GREY.m, j: GREY.d, J: GREY.dd,
    D: BEECH.hi, B: BEECH.l, b: BEECH.m, v: BEECH.d, V: BEECH.dd,
    A: ROSE.hi, a: ROSE.l, o: ROSE.m, O: ROSE.d, Q: ROSE.dd,
    Y: BRASS.hi, G: BRASS.l, g: BRASS.m, q: BRASS.d,
    M: PINE.hi, P: PINE.l, p: PINE.m, n: PINE.d, N: PINE.dd,
    T: STONE.l, t: STONE.m, x: STONE.d, X: STONE.dd,
    r: C.rust, R: hex('#a8623a'),
  };
  /** A picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal = L) => rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** Draw a thing on a canvas of its own and turn it by deg (clockwise) so that its point lx, ly lands on X, Y of c. */
  const place = (c, w, h, draw, deg, lx, ly, X, Y) => {
    const t = canvas(w, h),
      co = Math.cos((deg * Math.PI) / 180),
      si = Math.sin((deg * Math.PI) / 180),
      mx = w / 2 - 0.5,
      my = h / 2 - 0.5,
      cx = X - ((lx - mx) * co - (ly - my) * si),
      cy = Y - ((lx - mx) * si + (ly - my) * co);
    draw(t);
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const p = t.get(Math.round(mx + (x - cx) * co + (y - cy) * si), Math.round(my - (x - cx) * si + (y - cy) * co));
        if (p) c.set(x, y, p);
      }
  };
  /** A bar of one material lying flat (light on top) or standing (light on the left). */
  const hbar = (c, x0, x1, y0, y1, p) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.row(y1, x0, x1, p.d);
  };
  const vbar = (c, x0, x1, y0, y1, p) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.col(x0, y0, y1, p.l);
    c.col(x1, y0, y1, p.d);
  };
  /** A spark: a bright speck with four short rays. */
  const spark = (c, x, y, n = 2) => {
    for (let i = 1; i <= n; i++) dots(c, `${x - i},${y} ${x + i},${y} ${x},${y - i} ${x},${y + i}`, i === n ? C.flame : C.flameLight);
    c.set(x, y, SPARK);
    dots(c, `${x - n},${y - n} ${x + n},${y - n}`, C.flameLight);
  };
  /** A piece of a circle round cx, cy from angle a0 to a1 (degrees, 0 = right, 90 = up): a motion line. */
  const arc = (c, cx, cy, r, a0, a1, col = MOVE) => {
    for (let a = a0; a <= a1; a += 40 / r) c.set(cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180), col);
  };
  /** Loose specks in a box: dust, filings, chips. */
  const puff = (c, x0, y0, x1, y1, col, n, seed = 1) => {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) c.set(x0 + Math.floor(r() * (x1 - x0 + 1)), y0 + Math.floor(r() * (y1 - y0 + 1)), col);
  };
  /** A board seen from the side, lying along the bottom: a light top, grain, a dark underside. */
  const board = (c, x0, x1, y0, y1, p = PINE, seed = 3) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.hi);
    c.row(y1, x0, x1, p.dd);
    const r = rnd(seed);
    for (let y = y0 + 2; y < y1; y += 2) for (let x = x0 + 1; x < x1; x++) if (r() < 0.55) c.set(x, y, p.d);
    c.col(x0, y0 + 1, y1, p.l);
  };

  /* ---------- hammers ---------- */
  {
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '..WSs...............',
        '.WSssz..............',
        '.Ssszz..............',
        '..szz...............',
        '.WSSsz..............',
        '.SsssszEHHHHHHHHHHHH',
        '.SsszszhhHhhjhhhHhhj',
        '.ssszzZjjjjjjjjjjjjJ',
        '..szZ...............',
        'WSSsszz.............',
        'SssszzZ.............',
      ]);
    const plate = (c, y, rivets) => {
      c.rect(2, y, c.w - 3, c.h - 3, IRON.m);
      c.row(y, 2, c.w - 3, IRON.l);
      c.row(c.h - 3, 2, c.w - 3, IRON.dd);
      for (const x of rivets) {
        c.row(y - 1, x, x + 2, STEEL.m);
        c.set(x, y - 1, STEEL.l);
        c.row(y, x - 1, x + 3, IRON.d);
      }
    };
    add('ball-peen-hammer', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 30],
      su: [18, 27],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        plate(c, 24, [9, 20, 29]);
        place(c, 20, 11, flat, -32, 3, 10, 10, 22);
      },
      s(c, used) {
        if (!used) {
          art(c, 3, 2, ['..WSs..', '.WSssz.', '.Ssszz.', '..szz..', '.WSSsz.', '.SsEHsz', '.SsHhjz', '.ssjjzZ', '..szZ..', 'WSSsszz', 'SssszzZ']);
          dots(c, '10,7 11,8', GREY.d); // the handle, coming at us
          c.rect(10, 8, 11, 9, GREY.dd);
          return;
        }
        plate(c, 22, [8]);
        art(c, 5, 10, ['..WSs..', '.WSssz.', '.Ssszz.', '..szz..', '.WSSsz.', '.Sssssz', '.Ssszsz', '.ssszzZ', '..szZ..', 'WSSsszz', 'SssszzZ']);
        vbar(c, 8, 10, 2, 16, GREY);
        c.row(16, 8, 10, GREY.dd);
        dots(c, '9,5 9,9 9,12', GREY.d);
      },
      after(c, view, used) {
        if (view === 'used') {
          spark(c, 6, 22);
          dots(c, '3,19 14,20 16,22', C.flameLight);
          arc(c, 21, 10, 19, 150, 176);
          arc(c, 21, 10, 15, 146, 168);
          arc(c, 21, 10, 11, 140, 160);
        } else if (view === 'sideUsed') {
          spark(c, 4, 20, 1);
          spark(c, 13, 20, 1);
          dots(c, '2,17 15,17', C.flameLight);
        }
      },
    });
  }

  {
    /* the mallet lying on its side, 24 x 16: the block head at the left */
    const mallet = (t, x = 0, y = 0) => {
      t.poly([[x, y], [x + 10, y + 1], [x + 10, y + 14], [x, y + 15]], BEECH.m);
      t.col(x, y, y + 15, BEECH.hi);
      t.col(x + 1, y + 1, y + 14, BEECH.l);
      t.col(x + 10, y + 1, y + 14, BEECH.d);
      for (const [gx, g0, g1] of [[3, 3, 9], [5, 6, 13], [7, 2, 7], [8, 9, 13]]) t.col(x + gx, y + g0, y + g1, BEECH.d); // the grain, face to face
      t.rect(x + 1, y + 1, x + 9, y + 2, BEECH.d); // both faces bruised
      t.row(y + 1, x + 2, x + 9, BEECH.dd);
      dots(t, `${x + 2},${y + 3} ${x + 6},${y + 3} ${x + 4},${y + 2}`, BEECH.dd);
      t.rect(x + 1, y + 13, x + 9, y + 14, BEECH.dd);
      dots(t, `${x + 3},${y + 12} ${x + 7},${y + 12}`, BEECH.d);
      dots(t, `${x + 2},${y + 13} ${x + 5},${y + 14} ${x + 8},${y + 13}`, hex('#5a4630'));
      t.rect(x + 9, y + 6, x + 10, y + 9, BEECH.dd); // the mortise
      hbar(t, x + 11, x + 23, y + 6, y + 9, GREY);
      t.row(y + 5, x + 17, x + 22, GREY.l); // the grip swells
      t.row(y + 6, x + 17, x + 22, GREY.hi);
      t.row(y + 10, x + 17, x + 22, GREY.dd);
      t.col(x + 23, y + 6, y + 9, GREY.dd);
      dots(t, `${x + 13},${y + 8} ${x + 14},${y + 8} ${x + 19},${y + 8} ${x + 20},${y + 7}`, GREY.d);
    };
    /* the head end-on: the long side of the block, the handle coming at us */
    const malletEnd = (c, x, y) => {
      c.rect(x, y, x + 9, y + 15, BEECH.m);
      c.col(x, y, y + 15, BEECH.hi);
      c.col(x + 1, y + 1, y + 14, BEECH.l);
      c.col(x + 9, y, y + 15, BEECH.d);
      c.rect(x + 1, y, x + 9, y + 1, BEECH.d);
      c.rect(x + 1, y + 14, x + 9, y + 15, BEECH.dd);
      dots(c, `${x + 3},${y + 2} ${x + 7},${y + 13} ${x + 4},${y + 13}`, BEECH.dd);
      c.col(x + 3, y + 3, y + 5, BEECH.d);
      c.col(x + 7, y + 9, y + 12, BEECH.d);
      c.rect(x + 3, y + 6, x + 6, y + 9, GREY.m); // the handle's end
      c.row(y + 6, x + 3, x + 6, GREY.hi);
      c.row(y + 9, x + 3, x + 6, GREY.dd);
      c.col(x + 6, y + 7, y + 8, GREY.d);
      dots(c, `${x + 4},${y + 8}`, GREY.d);
    };
    /* a chisel standing on its edge: handle y0 .. ym, blade down to y1 */
    const chiselUp = (c, x, y0, ym, y1) => {
      vbar(c, x, x + 3, y0, ym, P(hex('#a88458')));
      c.row(y0, x, x + 3, hex('#8a6a44'));
      c.row(ym, x, x + 3, BRASS.m);
      c.set(x, ym, BRASS.hi);
      vbar(c, x + 1, x + 2, ym + 1, y1, STEEL);
    };
    add('beech-mallet-carpenters', {
      res: 4,
      w: 28,
      h: 20,
      need: 'side used sideUsed',
      sw: 20,
      u: [48, 44],
      su: [28, 36],
      f(c, used) {
        if (!used) return mallet(c, 2, 2);
        board(c, 2, 45, 34, 41);
        c.rect(12, 34, 17, 35, PINE.dd); // the mortise being cut
        chiselUp(c, 13, 20, 27, 35);
        place(c, 24, 16, mallet, -24, 5, 15, 15, 19);
      },
      s(c, used) {
        if (!used) return malletEnd(c, 5, 2);
        board(c, 2, 25, 27, 33);
        c.rect(11, 27, 16, 28, PINE.dd);
        chiselUp(c, 12, 16, 22, 28);
        malletEnd(c, 9, 2);
        c.rect(10, 16, 18, 17, BEECH.dd);
      },
      after(c, view, used) {
        if (view === 'used') {
          puff(c, 6, 28, 24, 33, DUST, 9, 5);
          puff(c, 8, 30, 22, 33, DUST2, 5, 8);
        } else if (view === 'sideUsed') {
          puff(c, 6, 22, 21, 26, DUST, 8, 5);
          puff(c, 7, 23, 20, 26, DUST2, 4, 9);
        }
      },
    });
  }

  {
    /* the cobbler's hammer, 24 x 15: a broad domed face below, a curved flat peen above */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        'zS......................',
        'zsS.....................',
        '.zsS....................',
        '.zssS...................',
        '..zsSs..................',
        '..WSssz.................',
        '..SssszaaAAaaaaaaaaaAAa.',
        '..SsszzoooooaoooooooaaoO',
        '..sszzZOOOOOOOOOOOOOoooO',
        '...szZ.............OOOQ.',
        '...szZ..................',
        '..WSszz.................',
        '.WSSsszz................',
        'WSSssszzZ...............',
        '.sszzzZZ................',
      ]);
    const disc = (c, x, y) => {
      c.oval(x, y, x + 9, y + 9, STEEL.m);
      c.oval(x + 1, y + 1, x + 6, y + 6, STEEL.l);
      c.oval(x + 2, y + 2, x + 4, y + 4, STEEL.hi);
      dots(c, `${x + 6},${y + 8} ${x + 7},${y + 7} ${x + 8},${y + 6} ${x + 8},${y + 5} ${x + 5},${y + 9}`, STEEL.d);
      dots(c, `${x + 6},${y + 4} ${x + 4},${y + 6}`, STEEL.m);
    };
    const LAST = P(hex('#3c3c46'));
    add('cobblers-hammer-round', {
      res: 4,
      w: 28,
      h: 19,
      need: 'side used sideUsed',
      sw: 20,
      sh: 19,
      u: [48, 44],
      su: [28, 44],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        c.rect(8, 39, 34, 41, LAST.m); // the last on its foot
        c.row(39, 8, 34, LAST.l);
        vbar(c, 19, 23, 33, 38, LAST);
        c.poly([[10, 29], [36, 29], [33, 33], [14, 33]], LEATHER.d); // a boot, sole up
        c.poly([[30, 29], [40, 29], [40, 36], [33, 36]], LEATHER.d);
        c.col(40, 29, 36, LEATHER.dd);
        dots(c, '16,31 20,31 24,31 28,31', LEATHER.m);
        c.rect(7, 27, 40, 28, hex('#a07850')); // the sole
        c.row(27, 7, 40, hex('#b88c60'));
        c.set(7, 27, hex('#a07850'));
        c.rect(32, 24, 40, 26, hex('#7a583a')); // the heel
        c.row(24, 32, 40, hex('#8e6a48'));
        for (let x = 10; x <= 28; x += 3) c.set(x, 27, x > 16 ? STEEL.hi : STEEL.m); // tacks in a row
        c.col(13, 24, 26, STEEL.m); // the one going in
        c.row(24, 12, 14, STEEL.hi);
        place(c, 24, 15, flat, -28, 4, 14, 13, 23);
      },
      s(c, used) {
        if (!used) {
          art(c, 4, 2, ['..zS....', '..zsS...', '...zsS..', '...zsS..']);
          disc(c, 3, 7);
          hbar(c, 13, 16, 10, 12, ROSE); // the handle, going away
          c.col(17, 10, 12, ROSE.dd);
          return;
        }
        c.rect(7, 39, 20, 41, LAST.m);
        c.row(39, 7, 20, LAST.l);
        vbar(c, 11, 16, 34, 38, LAST);
        c.poly([[8, 28], [19, 28], [18, 34], [9, 34]], LEATHER.d); // the boot from the toe
        c.col(19, 28, 33, LEATHER.dd);
        c.col(9, 29, 33, LEATHER.m);
        c.rect(7, 26, 20, 27, hex('#a07850'));
        c.row(26, 7, 20, hex('#b88c60'));
        dots(c, '10,26 17,26', STEEL.m);
        c.col(13, 23, 25, STEEL.m);
        c.row(23, 12, 14, STEEL.hi);
        disc(c, 8, 12);
        vbar(c, 12, 14, 2, 16, ROSE);
        c.row(16, 12, 14, ROSE.dd);
        dots(c, '12,4 12,5 12,10', ROSE.hi);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '9,22 17,21 10,24 18,24', MOVE);
        } else if (view === 'sideUsed') dots(c, '9,22 18,22 7,24 20,24', MOVE);
      },
    });
  }

  {
    /* the lump hammer, 21 x 14: a fat block of iron on a short thick handle */
    const flat = (t, x = 0, y = 0) => {
      art(t, x, y, [
        '.UIIIIiik.............',
        'UIIiiiiikk............',
        'UIiiiiiikk............',
        'UIiiiiiikk............',
        'UIiiiiiikkEEHHHHHHHHE.',
        'UIiiiiiikkHHhhhHhhhhHH',
        'UIiiiiiikkhhhhhhhjhhhh',
        'UIiiiiiikkhhjhhhhhhhhj',
        'UIiiiiiikkjjjjjjjjjjjj',
        'UIiiiiiikkJJJJJJJJJJJ.',
        'Iiiiiiiikk............',
        'IiiiiiikkK............',
        'IiiikkkkkK............',
        '.kkkkkKKK.............',
      ]);
      dots(t, `${x + 3},${y + 2} ${x + 5},${y + 6} ${x + 2},${y + 9} ${x + 6},${y + 11} ${x + 13},${y + 6} ${x + 17},${y + 5} ${x + 4},${y + 4}`, STONE.l); // stone dust in the grain
      dots(t, `${x + 6},${y + 3} ${x + 3},${y + 7} ${x + 15},${y + 7}`, STONE.m);
    };
    const end = (c, x, y) => {
      c.box(x, y, x + 11, y + 13, IRON.m);
      c.rect(x + 1, y + 1, x + 2, y + 12, IRON.l);
      c.col(x, y + 1, y + 12, IRON.hi);
      c.rect(x + 9, y + 1, x + 10, y + 12, IRON.d);
      c.clear(x, y);
      c.clear(x + 11, y);
      c.clear(x, y + 13);
      c.clear(x + 11, y + 13);
      c.rect(x + 3, y + 4, x + 8, y + 9, GREY.m); // the handle's end
      c.row(y + 4, x + 3, x + 8, GREY.hi);
      c.row(y + 9, x + 3, x + 8, GREY.dd);
      c.col(x + 8, y + 5, y + 8, GREY.d);
      dots(c, `${x + 5},${y + 6} ${x + 6},${y + 7}`, GREY.d);
      dots(c, `${x + 2},${y + 3} ${x + 6},${y + 11} ${x + 9},${y + 2}`, STONE.l);
    };
    /* a pitching chisel: an eight-sided steel bar with a broad edge */
    const pitch = (c, x, y0, y1) => {
      vbar(c, x, x + 2, y0, y1 - 3, STEEL);
      c.row(y0, x - 1, x + 3, STEEL.d); // the struck end, mushroomed
      c.row(y0 + 1, x - 1, x + 3, STEEL.dd);
      c.rect(x - 1, y1 - 2, x + 3, y1, STEEL.m);
      c.col(x - 1, y1 - 2, y1, STEEL.hi);
      c.col(x + 3, y1 - 2, y1, STEEL.d);
    };
    const block = (c, x0, x1, y0, cx) => {
      const b = c.h - 3;
      c.rect(x0, y0, x1, b, STONE.m);
      c.row(y0, x0, x1, STONE.hi);
      c.row(y0 + 1, x0, x1, STONE.l);
      c.row(b, x0, x1, STONE.dd);
      c.col(x1, y0 + 1, b, STONE.d);
      c.speckle(x0 + 1, y0 + 2, x1 - 1, b - 1, STONE.d, 9, 3);
      c.speckle(x0 + 1, y0 + 2, x1 - 1, b - 1, STONE.l, 14, 7);
      c.line(cx, y0, cx - 4, y0 + 5, STONE.dd); // the crack running off to the edge
      c.line(cx - 4, y0 + 5, x0, y0 + 7, STONE.dd);
    };
    add('stonemason-lump-hammer', {
      res: 4,
      w: 26,
      h: 18,
      need: 'side used sideUsed',
      sw: 20,
      u: [48, 40],
      su: [32, 40],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        block(c, 13, 45, 29, 18);
        pitch(c, 17, 16, 29);
        c.poly([[2, 25], [7, 22], [8, 28], [3, 30]], STONE.m); // the flake breaking off
        c.line(2, 25, 7, 22, STONE.hi);
        c.line(3, 30, 8, 28, STONE.dd);
        place(c, 22, 14, flat, -22, 4, 13, 19, 15);
      },
      s(c, used) {
        if (!used) return end(c, 4, 2);
        block(c, 12, 29, 29, 18);
        pitch(c, 17, 18, 29);
        c.poly([[2, 24], [6, 22], [7, 27], [3, 28]], STONE.m);
        c.line(2, 24, 6, 22, STONE.hi);
        end(c, 13, 4);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '11,24 13,26 23,25 25,27 10,19 24,22', STONE.l);
          dots(c, '12,21 22,23', STONE.hi);
        } else if (view === 'sideUsed') {
          dots(c, '11,24 13,26 23,25 25,27 10,19 24,22', STONE.l);
          dots(c, '12,21 22,23', STONE.hi);
        }
      },
    });
  }

  /* ---------- saws ---------- */
  const BLUE = { hi: hex('#7d98bc'), l: hex('#52719c'), m: hex('#3f5a80'), d: hex('#2f4563'), dd: hex('#223247') },
    BLACK = { hi: hex('#6a6876'), l: hex('#4a4854'), m: hex('#2e2c36'), d: hex('#1e1b24'), dd: hex('#141218') };
  /** A curl of shaving: a small spiral of pale wood, its top left corner at x, y. */
  const curl = (c, x, y, big) =>
    art(c, x, y, big ? ['.MPP..', 'M...P.', 'P.MP.n', 'P.P.Pn', 'P..Pn.', '.PPn..'] : ['.MP.', 'M..P', 'P.Pn', '.Pn.']);
  /** A pipe seen end-on. */
  const pipeEnd = (c, x, y, d, p = STEEL) => {
    c.oval(x, y, x + d - 1, y + d - 1, p.m);
    c.oval(x + 1, y + 1, x + d - 3, y + d - 3, p.l);
    c.oval(x + 2, y + 2, x + d - 3, y + d - 3, p.d);
    c.oval(x + 3, y + 3, x + d - 3, y + d - 3, hex('#1e1e26'));
  };
  /** A pipe lying along the picture. */
  const pipeLong = (c, x0, x1, y0, y1, p = STEEL) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.row(y0 + 1, x0, x1, p.hi);
    c.rect(x0, y1 - 1, x1, y1 - 1, p.d);
    c.row(y1, x0, x1, p.dd);
  };
  {
    /* the hacksaw, 32 x 11 */
    const flat = (t, x = 0, y = 0) => {
      t.rect(x + 1, y, x + 26, y + 1, BLUE.m); // the frame
      t.row(y, x + 2, x + 26, BLUE.l);
      t.row(y + 1, x + 3, x + 24, BLUE.d);
      vbar(t, x + 1, x + 2, y + 1, y + 8, BLUE);
      vbar(t, x + 24, x + 25, y + 2, y + 8, BLUE);
      t.set(x + 1, y, null);
      dots(t, `${x + 7},${y} ${x + 8},${y} ${x + 16},${y + 1} ${x + 1},${y + 4} ${x + 21},${y}`, STEEL.m); // chipped paint
      dots(t, `${x + 12},${y} ${x + 24},${y + 5}`, STEEL.d);
      t.row(y + 8, x + 1, x + 25, STEEL.l); // the blade
      t.row(y + 8, x + 8, x + 14, STEEL.hi);
      for (let i = x + 2; i <= x + 24; i += 2) t.set(i, y + 9, STEEL.d); // fine teeth
      t.rect(x, y + 7, x, y + 9, STEEL.m); // the wing nut
      t.set(x, y + 7, STEEL.hi);
      t.poly([[x + 26, y + 1], [x + 30, y + 1], [x + 31, y + 10], [x + 28, y + 10]], BLACK.m); // the pistol grip
      t.line(x + 26, y + 1, x + 28, y + 10, BLACK.l);
      t.row(y + 1, x + 26, x + 30, BLACK.hi);
      t.line(x + 30, y + 2, x + 31, y + 10, BLACK.dd);
      dots(t, `${x + 28},${y + 4} ${x + 29},${y + 6} ${x + 29},${y + 8}`, BLACK.l); // finger grooves
      t.rect(x + 26, y + 7, x + 27, y + 9, BLACK.d);
    };
    add('hacksaw-blue-frame', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      u: [42, 30],
      su: [36, 27],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        pipeEnd(c, 11, 15, 12);
        place(c, 32, 11, flat, -7, 13, 9, 17, 19);
        dots(c, '14,17 20,16', STEEL.hi); // the bright cut
      },
      s(c, used) {
        if (!used) {
          hbar(c, 3, 28, 4, 5, BLUE); // from above: the frame, the blade under it
          dots(c, '9,4 10,4 18,5 23,4', STEEL.m);
          c.rect(2, 3, 3, 6, STEEL.m);
          c.set(2, 3, STEEL.hi);
          c.rect(28, 3, 33, 6, BLACK.m);
          c.row(3, 28, 33, BLACK.hi);
          c.row(6, 28, 33, BLACK.dd);
          dots(c, '30,4 32,4', BLACK.l);
          return;
        }
        pipeLong(c, 2, 33, 15, 24);
        c.rect(15, 5, 20, 13, BLACK.m); // the grip, behind
        c.col(15, 5, 13, BLACK.hi);
        c.col(20, 5, 13, BLACK.dd);
        vbar(c, 17, 18, 3, 17, BLUE); // the frame end-on
        c.rect(16, 2, 19, 3, BLUE.m);
        c.row(2, 16, 19, BLUE.l);
        c.rect(17, 15, 18, 18, STEEL.hi); // the blade in the cut
        c.col(16, 15, 18, STEEL.dd);
        c.col(19, 15, 18, STEEL.dd);
      },
      after(c, view, used) {
        if (view === 'used') {
          puff(c, 8, 22, 26, 27, STEEL.hi, 7, 4);
          puff(c, 9, 20, 25, 27, STEEL.l, 5, 9);
          dots(c, '36,3 38,5 2,14 4,16', MOVE);
        } else if (view === 'sideUsed') {
          puff(c, 13, 20, 22, 24, STEEL.hi, 5, 4);
          dots(c, '15,25 19,26 17,24', STEEL.hi);
        }
      },
    });
  }

  {
    /* the coping saw, 23 x 13 */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '.SSSSSSSSSSSSSs........',
        'SszzzzzzzzzzzzSz.......',
        'Sz............sz.......',
        'Sz............sz.......',
        'Sz............sz.......',
        'Sz............sz.......',
        'Sz............sz.......',
        'Sz............sz.......',
        'Sz............sz.DBBb..',
        'Sz............szDBbbBbv',
        'WsZZZZZZZZZZZZsGbbbbbbv',
        'sz............sqvbbvbvV',
        '.................vvvV..',
      ]);
    const end = (c, x, y, h) => {
      vbar(c, x + 1, x + 2, y, y + h, STEEL);
      c.col(x + 1, y, y + h, STEEL.l);
    };
    const knob = (c, x, y) => art(c, x, y, ['.gGg.', 'DBbbv', 'DBbbv', 'Bbbbv', 'BbbvV', 'bbbvV', '.vvV.']);
    add('coping-saw-fine', {
      res: 3,
      w: 27,
      h: 17,
      need: 'side used sideUsed',
      sw: 9,
      u: [36, 33],
      su: [24, 30],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        c.poly([[7, 13], [22, 13], [18, 18], [3, 18]], PINE.l); // a sheet of thin plywood
        c.line(7, 13, 22, 13, PINE.hi);
        c.rect(3, 19, 18, 20, PINE.d);
        c.row(20, 3, 18, PINE.dd);
        c.line(19, 18, 22, 14, PINE.d);
        dots(c, '9,18 9,17 10,16 11,16 12,15', PINE.dd); // the curved cut
        dots(c, '10,18 10,17 11,17 12,16', PINE.d);
        place(c, 23, 13, flat, 90, 7, 10, 13, 15);
        c.rect(13, 16, 13, 18, PINE.l); // the blade goes through
        c.rect(13, 19, 13, 20, PINE.d);
      },
      s(c, used) {
        if (!used) {
          end(c, 3, 2, 9);
          c.oval(2, 9, 6, 13, BEECH.m);
          dots(c, '3,10 4,10 3,11', BEECH.hi);
          dots(c, '5,12 4,13 6,11', BEECH.dd);
          c.set(4, 11, BRASS.l);
          return;
        }
        c.rect(2, 13, 21, 15, PINE.m);
        c.row(13, 2, 21, PINE.hi);
        c.row(15, 2, 21, PINE.dd);
        end(c, 10, 2, 10);
        c.rect(10, 13, 13, 13, PINE.dd);
        knob(c, 9, 18);
        c.col(11, 16, 17, STEEL.d);
        c.col(12, 16, 17, STEEL.dd);
      },
      after(c, view, used) {
        if (view === 'used') {
          art(c, 5, 8, ['.dd.', 'd..d', '.d.d', '..d.'], { d: DUST });
          puff(c, 8, 21, 16, 24, DUST, 5, 3);
        } else if (view === 'sideUsed') {
          puff(c, 6, 16, 17, 19, DUST, 5, 3);
          dots(c, '8,11 15,11 14,10', DUST);
        }
      },
    });
  }

  {
    /* the tenon saw, 32 x 11 */
    const flat = (t, x = 0, y = 0) => {
      t.rect(x, y + 2, x + 22, y + 9, STEEL.m); // the blade
      t.row(y + 3, x, x + 22, STEEL.l);
      t.rect(x + 2, y + 4, x + 9, y + 4, STEEL.hi);
      t.row(y + 9, x, x + 22, STEEL.d);
      for (let i = x; i <= x + 21; i += 2) t.set(i, y + 10, STEEL.d); // teeth
      dots(t, `${x + 14},${y + 7} ${x + 15},${y + 7} ${x + 5},${y + 8} ${x + 18},${y + 5}`, STEEL.d);
      dots(t, `${x + 11},${y + 6} ${x + 3},${y + 6}`, C.rust);
      t.rect(x, y, x + 23, y + 2, BRASS.m); // the brass back, gone dull
      t.row(y, x, x + 23, BRASS.l);
      t.row(y + 2, x, x + 23, BRASS.d);
      dots(t, `${x + 2},${y} ${x + 3},${y} ${x + 12},${y}`, BRASS.hi);
      dots(t, `${x + 7},${y + 1} ${x + 16},${y + 1} ${x + 17},${y + 1}`, BRASS.d);
      t.poly([[x + 22, y + 1], [x + 27, y], [x + 31, y + 2], [x + 31, y + 8], [x + 28, y + 10], [x + 24, y + 10], [x + 22, y + 8]], BEECH.m); // the handle
      t.line(x + 22, y + 1, x + 27, y, BEECH.hi);
      t.col(x + 22, y + 2, y + 8, BEECH.l);
      t.line(x + 28, y + 10, x + 31, y + 8, BEECH.dd);
      t.col(x + 31, y + 2, y + 8, BEECH.d);
      t.row(y + 10, x + 24, x + 28, BEECH.dd);
      t.clearRect(x + 26, y + 3, x + 28, y + 7); // the grip hole
      t.col(x + 25, y + 3, y + 7, BEECH.d);
      t.row(y + 8, x + 26, x + 28, BEECH.hi);
      dots(t, `${x + 23},${y + 4} ${x + 23},${y + 7}`, BRASS.hi); // saw screws
      dots(t, `${x + 30},${y + 4} ${x + 29},${y + 9}`, BEECH.d);
    };
    add('tenon-saw-brass-back', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      u: [42, 27],
      su: [24, 27],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 39, 21, 24, P(hex('#9a7a50')), 5); // the bench hook
        c.rect(26, 15, 31, 20, hex('#9a7a50'));
        c.row(15, 26, 31, hex('#b8956a'));
        c.col(31, 16, 20, hex('#74583a'));
        c.rect(14, 12, 25, 20, PINE.m); // the work, end-on
        c.row(12, 14, 25, PINE.hi);
        c.col(14, 13, 20, PINE.l);
        c.oval(17, 14, 23, 19, PINE.d);
        c.oval(18, 15, 22, 18, PINE.m);
        c.set(20, 16, PINE.d);
        place(c, 32, 11, flat, -5, 16, 10, 20, 16);
      },
      s(c, used) {
        if (!used) {
          hbar(c, 2, 25, 4, 5, BRASS); // from above: the brass back
          dots(c, '4,4 5,4 14,4', BRASS.hi);
          c.rect(25, 3, 33, 6, BEECH.m);
          c.row(3, 25, 33, BEECH.hi);
          c.row(6, 25, 33, BEECH.dd);
          c.col(33, 3, 6, BEECH.d);
          dots(c, '26,4 26,5', BRASS.hi);
          return;
        }
        board(c, 2, 21, 21, 24, P(hex('#9a7a50')), 5);
        c.rect(3, 14, 20, 20, PINE.m); // the work, lengthwise
        c.row(14, 3, 20, PINE.hi);
        c.row(20, 3, 20, PINE.d);
        dots(c, '5,17 6,17 7,17 13,18 14,18 15,18 16,16', PINE.d);
        c.rect(9, 5, 14, 11, BEECH.m); // the handle, behind
        c.col(9, 5, 11, BEECH.hi);
        c.col(14, 5, 11, BEECH.d);
        c.row(11, 9, 14, BEECH.dd);
        c.rect(10, 2, 13, 4, BRASS.m); // the back end-on
        c.row(2, 10, 13, BRASS.hi);
        c.col(13, 3, 4, BRASS.d);
        c.rect(11, 5, 12, 17, STEEL.l);
        c.col(12, 5, 17, STEEL.d);
        c.col(10, 14, 17, PINE.dd);
        c.col(13, 14, 17, PINE.dd);
      },
      after(c, view, used) {
        if (view === 'used') {
          puff(c, 8, 18, 13, 20, DUST, 6, 3);
          dots(c, '10,20 11,20 12,20 9,20 11,19 13,20', DUST);
          dots(c, '15,11 17,10', DUST);
        } else if (view === 'sideUsed') {
          dots(c, '8,13 15,13 7,12 16,12 9,12', DUST);
          dots(c, '6,20 7,20 16,20', DUST);
        }
      },
    });
  }

  /* ---------- chisels and edge tools ---------- */
  const CANV = { hi: hex('#b0a888'), l: hex('#9c9476'), m: hex('#857d62'), d: hex('#6a634c'), dd: hex('#4e4938') },
    BOX = { hi: hex('#e0c880'), l: hex('#ccb068'), m: hex('#b09450'), d: hex('#8a7038'), dd: hex('#665228') };
  {
    /* one chisel of the roll standing up: handle w wide, blade bw wide, its top left at x, y; n rows of blade shown */
    const one = (c, x, y, w, bw, n) => {
      c.rect(x, y, x + w - 1, y + 3, BOX.m);
      c.col(x, y, y + 3, BOX.hi);
      if (w > 2) c.col(x + w - 1, y, y + 3, BOX.d);
      c.row(y, x, x + w - 1, BOX.l);
      c.row(y + 4, x, x + w - 1, BRASS.m);
      const bx = x + ((w - bw) >> 1);
      c.rect(bx, y + 5, bx + bw - 1, y + 4 + n, STEEL.m);
      c.col(bx, y + 5, y + 4 + n, STEEL.l);
    };
    const WID = [[3, 3], [3, 3], [3, 2], [3, 2], [2, 2], [2, 1], [2, 1], [2, 1]];
    const roll = (c, x, y, gone) => {
      c.rect(x, y, x + 28, y + 13, CANV.d); // the cloth behind
      c.row(y, x, x + 28, CANV.m);
      c.col(x, y, y + 13, CANV.m);
      dots(c, `${x + 5},${y + 2} ${x + 13},${y + 1} ${x + 22},${y + 3} ${x + 26},${y + 1}`, CANV.dd); // oil stains
      let px = x + 1;
      WID.forEach(([w, bw], i) => {
        if (i !== gone) one(c, px + (w === 2 ? 1 : 0), y + 1, w, bw, 3);
        px += i < 4 ? 4 : 3;
      });
      c.rect(x, y + 7, x + 28, y + 13, CANV.m); // the pockets
      c.row(y + 7, x, x + 28, CANV.hi);
      c.row(y + 13, x, x + 28, CANV.dd);
      for (let i = 0, sx = x + 4; i < 7; sx += i < 3 ? 4 : 3, i++) for (let yy = y + 8; yy <= y + 12; yy += 2) c.set(sx + (i < 4 ? 0 : 1), yy, CANV.dd); // stitching
      dots(c, `${x + 2},${y + 10} ${x + 10},${y + 11} ${x + 18},${y + 9} ${x + 24},${y + 11}`, CANV.d);
      if (gone >= 0) c.rect(x + 1 + gone * 4, y + 7, x + 3 + gone * 4, y + 7, CANV.dd); // an empty pocket
      art(c, x + 29, y + 5, ['Cc.', '.cC', '..c', '.c.', 'c..', 'cC.', '.c.', '..c'], { C: CANV.hi, c: CANV.l }); // the ties
    };
    const rolled = (c, x, y) => {
      c.rect(x, y + 4, x + 8, y + 13, CANV.m); // rolled up and stood on end
      c.col(x, y + 4, y + 13, CANV.hi);
      c.col(x + 1, y + 4, y + 13, CANV.l);
      c.rect(x + 6, y + 4, x + 8, y + 13, CANV.d);
      c.row(y + 13, x, x + 8, CANV.dd);
      c.row(y + 4, x, x + 8, CANV.dd);
      c.row(y + 8, x, x + 8, CANV.hi); // the tie
      c.row(y + 9, x, x + 8, CANV.dd);
      dots(c, `${x + 3},${y + 10} ${x + 4},${y + 11} ${x + 2},${y + 10} ${x + 5},${y + 10}`, CANV.hi);
      c.col(x + 4, y + 5, y + 7, CANV.d);
    };
    const held = (c, x, y) => {
      vbar(c, x, x + 2, y, y + 6, STEEL); // blade up
      c.row(y, x, x + 2, STEEL.hi);
      c.row(y + 7, x, x + 2, BRASS.m);
      vbar(c, x, x + 2, y + 8, y + 11, BOX);
      c.row(y + 11, x, x + 2, BOX.dd);
    };
    add('chisel-roll-canvas', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 33],
      su: [15, 33],
      f(c, used) {
        roll(c, 2, c.h - 16, used ? 3 : -1);
        if (used) held(c, 15, 2);
      },
      s(c, used) {
        const y = c.h - 16;
        one(c, 4, y, 3, 3, 1);
        if (!used) one(c, 7, y + 1, 2, 2, 1);
        one(c, 9, y, 2, 2, 1);
        rolled(c, 3, y);
        if (used) held(c, 6, 2);
      },
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 15 : 6;
        dots(c, `${x},1 ${x + 1},2 ${x - 1},2 ${x},3 ${x},2`, SPARK); // the edge glints
        dots(c, `${x},0 ${x - 2},2 ${x + 2},2`, STEEL.hi);
      },
    });
  }

  {
    const ASH = { hi: hex('#dcc8a0'), l: hex('#c8b288'), m: hex('#b09a70'), d: hex('#8a7654'), dd: hex('#665840') };
    const pal = { ...L, e: ASH.hi, F: ASH.l, f: ASH.m, u: ASH.d, c: ASH.dd };
    /* the firmer chisel, 23 x 8, blade to the left */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, ['.....................uc', '..............YeeeeeYfu', 'WSSSSSSSSSSs..GFFFFFGfu', 'WSssssssssssszGfFffuGfc', 'WSsssssssssszzgfffffgfc', 'WszzzzzzzzzZ..qfuuffquc', '..............quuuuuquc', '.....................uc'], pal);
    add('firmer-chisel-ash', {
      res: 3,
      w: 27,
      h: 12,
      need: 'side used sideUsed',
      sw: 15,
      u: [30, 33],
      su: [21, 33],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 27, 24, 30);
        c.rect(9, 24, 15, 26, PINE.dd); // the mortise
        place(c, 23, 8, flat, -90, 0, 4, 13, 26);
        curl(c, 17, 18, true);
      },
      s(c, used) {
        if (!used) {
          c.rect(2, 5, 6, 6, STEEL.m); // the blade edge-on, coming out of the round handle
          c.row(5, 2, 6, STEEL.hi);
          c.oval(6, 2, 12, 9, ASH.m);
          c.oval(7, 3, 10, 6, ASH.l);
          dots(c, '8,4 8,3', ASH.hi);
          dots(c, '10,8 11,7 9,9 12,6', ASH.dd);
          dots(c, '6,5 6,6', BRASS.l);
          return;
        }
        board(c, 2, 18, 24, 30);
        c.rect(8, 24, 11, 26, PINE.dd);
        vbar(c, 9, 10, 13, 26, STEEL);
        c.rect(8, 11, 11, 12, BRASS.m);
        c.col(8, 11, 12, BRASS.hi);
        vbar(c, 7, 12, 4, 10, ASH);
        c.col(8, 4, 10, ASH.hi);
        c.col(11, 4, 10, ASH.d);
        c.col(12, 4, 10, ASH.dd);
        c.rect(6, 2, 13, 3, ASH.d); // the mushroomed top
        c.row(2, 7, 12, ASH.m);
        c.row(5, 7, 12, BRASS.m);
        curl(c, 12, 19, true);
      },
      after(c, view, used) {
        if (used) dots(c, view === 'used' ? '7,22 5,23 20,23' : '5,22 4,23 7,23', DUST);
      },
    });
  }

  {
    const OCT = [BOX, ROSE, BEECH, BOX, ROSE, BEECH, BOX];
    /* a gouge leaning: from its foot fx, fy up to its top tx, ty; the top five rows are the eight-sided handle */
    const lean = (c, fx, fy, tx, ty, p) => {
      for (let y = ty; y <= fy; y++) {
        const x = Math.round(tx + ((fx - tx) * (y - ty)) / (fy - ty)),
          wood = y < ty + 5;
        c.set(x, y, wood ? (y === ty ? p.hi : p.l) : STEEL.l);
        c.set(x + 1, y, wood ? (y === ty + 4 ? BRASS.m : p.d) : STEEL.d);
        if (y === ty + 4) c.set(x, y, BRASS.l);
      }
    };
    const tray = (c, x, y, w) => {
      c.rect(x, y, x + w - 1, y + 5, hex('#7a5a3c'));
      c.row(y, x, x + w - 1, hex('#a07c54'));
      c.row(y + 1, x + 1, x + w - 2, hex('#4a3424')); // the dark inside under the rim
      c.row(y + 5, x, x + w - 1, hex('#4e3826'));
      c.col(x, y, y + 5, hex('#8e6c48'));
      c.col(x + w - 1, y, y + 5, hex('#5e4430'));
      for (let i = x + 3; i < x + w - 2; i += 4) c.set(i, y + 3, hex('#5e4430'));
      dots(c, `${x + 1},${y + 1} ${x + 2},${y + 1} ${x + w - 2},${y + 1} ${x + w - 3},${y}`, PINE.hi); // shavings in the corners
    };
    /* one gouge lifted, edge up, a shaving on its tip */
    const lifted = (c, x, y) => {
      curl(c, x - 1, y, false);
      c.rect(x, y + 3, x + 2, y + 4, STEEL.hi); // the curved edge
      c.set(x + 1, y + 4, STEEL.d);
      vbar(c, x, x + 1, y + 5, y + 7, STEEL);
      c.row(y + 8, x, x + 1, BRASS.l);
      vbar(c, x - 1, x + 2, y + 9, y + 12, BOX);
      c.row(y + 12, x - 1, x + 2, BOX.dd);
    };
    add('carving-gouges-tray', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [30, 36],
      su: [18, 36],
      f(c, used) {
        const y = c.h - 16;
        for (let i = 0; i < 7; i++) if (!(used && i === 3)) lean(c, 5 + i * 3, y + 8, 2 + i * 4, y + (i % 2), OCT[i]);
        tray(c, 2, y + 8, 26);
        if (used) lifted(c, 14, 2);
      },
      s(c, used) {
        const y = c.h - 16;
        lean(c, 6, y + 8, 5, y, OCT[0]);
        if (!used) lean(c, 9, y + 8, 8, y + 2, OCT[1]);
        lean(c, 11, y + 8, 11, y + 1, OCT[2]);
        tray(c, 3, y + 8, 12);
        if (used) lifted(c, 8, 2);
      },
    });
  }

  {
    /* a turned handle standing on its tang: 4 x 8 */
    const grip = (t, x, y) => art(t, x, y, ['.aA.', 'aAao', 'aaoO', 'aaoO', 'aooO', '.oO.', '.Gq.', '.sz.']);
    /* the drawknife, 32 x 11 */
    const flat = (t, x = 0, y = 0) => {
      grip(t, x, y);
      grip(t, x + 28, y);
      t.rect(x + 1, y + 8, x + 30, y + 9, STEEL.m); // the back
      t.row(y + 8, x + 1, x + 30, STEEL.d);
      for (const i of [4, 5, 9, 14, 15, 16, 21, 25, 26]) t.set(x + i, y + 8, C.rust);
      dots(t, `${x + 10},${y + 8} ${x + 22},${y + 8}`, hex('#a8623a'));
      t.row(y + 9, x + 1, x + 30, STEEL.l);
      t.row(y + 10, x + 2, x + 29, STEEL.hi); // the edge
      t.set(x + 30, y + 9, STEEL.d);
    };
    const BARK = P(hex('#5e4632'));
    add('drawknife-two-handled', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      u: [48, 36],
      su: [42, 27],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        hbar(c, 8, 39, 31, 33, P(hex('#7a5c40'))); // the shaving horse
        c.oval(16, 16, 31, 31, BARK.m); // the log, end-on
        c.oval(17, 17, 30, 30, PINE.m);
        c.oval(19, 19, 28, 28, PINE.l);
        c.oval(21, 21, 26, 26, PINE.m);
        c.rect(23, 23, 24, 24, PINE.d);
        c.rect(18, 16, 29, 17, PINE.hi); // shaved flat on top
        flat(c, 8, 7);
        art(c, 21, 2, ['..MPP.', '.M...P', '.P.MP.', '.P.P.P', '.P..P.', '..PPn.', '..Pn..', '.MPn..', '.MP...', '..MP..', '..MPn.', '...Pn.', '...Pn.', '..MPn.'], L); // a long ribbon of wood
      },
      s(c, used) {
        if (!used) {
          c.rect(5, 4, 30, 5, STEEL.m); // from above: a thin line with two knobs
          c.row(4, 5, 30, STEEL.d);
          dots(c, '9,4 10,4 17,4 24,4 25,4', C.rust);
          c.row(5, 5, 30, STEEL.hi);
          for (const x of [2, 30]) {
            c.oval(x, 2, x + 3, 6, ROSE.m);
            dots(c, `${x + 1},3 ${x + 1},4`, ROSE.hi);
            dots(c, `${x + 3},5 ${x + 2},6`, ROSE.dd);
          }
          return;
        }
        c.rect(2, 15, 39, 24, BARK.m); // the log, lengthwise
        c.row(24, 2, 39, BARK.dd);
        c.speckle(2, 17, 39, 23, BARK.d, 5, 3);
        c.speckle(2, 17, 39, 23, BARK.l, 11, 6);
        c.rect(2, 14, 39, 15, PINE.l);
        c.row(14, 2, 21, PINE.hi);
        c.row(14, 22, 39, PINE.m); // not yet shaved
        c.rect(22, 13, 39, 13, BARK.l);
        c.oval(2, 14, 5, 24, PINE.m);
        place(c, 4, 8, (t) => grip(t, 0, 0), 55, 1.5, 7.5, 21, 13); // one handle, the blade end-on under it
        c.rect(20, 12, 22, 13, STEEL.hi);
        art(c, 12, 2, ['..MPP...', '.M...P..', 'M..MP.P.', 'P.P..P.P', 'P..PP..P', '.P....P.', '..PPPP.P', '.......P', '......MP', '.....MPn', '....MPn.', '.....Pn.'], L);
      },
    });
  }

  {
    const pal = { ...L, k: BLACK.m, K: BLACK.dd, i: BLACK.l, I: IRON.l, U: IRON.hi };
    /* the spokeshave, 23 x 7 */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, ['........kUIIIIk........', '........IsSSSSzk.......', '.kUIk..kIsSGgSzkk.kUIk.', 'kIiiiUIIisSSSSziIIIiiik', 'kiiikkkkkzzzzzzkkkkkiiK', '.kKK...kiWWWWWWkK..kKK.', '........kkkkkkkK.......'], pal);
    const end = (c, x, y) => art(c, x, y, ['...kUIk....', '..kIsSzk...', '.kUIiiiik..', '.IiiiiikK..', '.kiikkkK...', '..kWWSK....'], pal);
    add('spokeshave-iron', {
      res: 3,
      w: 27,
      h: 11,
      need: 'side used sideUsed',
      sw: 15,
      sh: 10,
      u: [39, 27],
      su: [36, 24],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        hbar(c, 9, 29, 22, 24, P(hex('#7a5c40'))); // the horse
        c.oval(15, 14, 23, 22, PINE.m); // the chair leg, end-on
        c.oval(16, 15, 21, 20, PINE.l);
        c.oval(18, 17, 20, 19, PINE.m);
        dots(c, '17,16 18,16', PINE.hi);
        dots(c, '21,21 22,20 20,22', PINE.dd);
        flat(c, 8, 8);
        curl(c, 17, 2, true);
      },
      s(c, used) {
        if (!used) return end(c, 2, 2);
        c.rect(2, 13, 33, 18, PINE.m); // the leg, lengthwise: turned, tapering
        c.row(13, 2, 33, PINE.hi);
        c.row(14, 2, 33, PINE.l);
        c.row(18, 2, 33, PINE.dd);
        c.row(17, 2, 33, PINE.d);
        c.clearRect(24, 13, 33, 13);
        c.clearRect(24, 18, 33, 18);
        c.row(14, 24, 33, PINE.hi);
        c.row(17, 24, 33, PINE.dd);
        c.rect(6, 12, 8, 19, PINE.m); // a turned ring
        c.col(6, 12, 19, PINE.l);
        c.col(8, 12, 19, PINE.d);
        hbar(c, 2, 5, 19, 21, IRON); // held in a vice
        end(c, 13, 7);
        curl(c, 21, 5, true);
      },
      after(c, view, used) {
        if (used) dots(c, view === 'used' ? '11,5 27,4 29,6' : '10,10 28,9 30,11', DUST);
      },
    });
  }

  {
    const CLUB = { hi: hex('#b89a6e'), l: hex('#a08258'), m: hex('#866a46'), d: hex('#664e34'), dd: hex('#4a3826') };
    /* the club standing on its head: 7 x 18 */
    const club = (t, x = 0, y = 0) => {
      vbar(t, x + 2, x + 4, y, y + 8, CLUB);
      t.row(y, x + 2, x + 4, CLUB.hi);
      t.rect(x, y + 8, x + 6, y + 17, CLUB.m);
      t.col(x, y + 9, y + 16, CLUB.hi);
      t.col(x + 1, y + 8, y + 17, CLUB.l);
      t.col(x + 5, y + 8, y + 17, CLUB.d);
      t.col(x + 6, y + 9, y + 16, CLUB.dd);
      dots(t, `${x + 3},${y + 10} ${x + 2},${y + 13} ${x + 4},${y + 14} ${x + 3},${y + 16} ${x + 5},${y + 11}`, CLUB.dd); // battered
      dots(t, `${x + 2},${y + 11} ${x + 4},${y + 12}`, CLUB.d);
      t.row(y + 17, x + 1, x + 5, CLUB.dd);
    };
    /* the froe: its blade lying on its edge, bl long, the handle up through the eye at the left */
    const froe = (c, x, y, bl, hh) => {
      c.rect(x, y, x + bl - 1, y + 3, IRON.m);
      c.row(y, x, x + bl - 1, IRON.l);
      c.row(y + 3, x + 3, x + bl - 1, STEEL.l); // the edge
      c.row(y + 2, x + 3, x + bl - 1, IRON.d);
      dots(c, `${x + 7},${y + 1} ${x + 12},${y} ${x + 15},${y + 1}`, C.rust);
      vbar(c, x, x + 2, y - hh, y - 1, GREY); // the handle
      c.row(y - hh, x, x + 2, GREY.hi);
      c.rect(x, y, x + 2, y + 3, IRON.l); // the eye
      c.col(x, y, y + 3, IRON.hi);
      c.col(x + 3, y, y + 3, IRON.dd);
    };
    const log = (c, x0, x1, y0, split) => {
      const b = c.h - 3;
      c.rect(x0, y0, x1, b, PINE.m);
      c.col(x0, y0, b, hex('#5e4632'));
      c.col(x0 + 1, y0, b, hex('#7a5c40'));
      c.col(x1, y0, b, hex('#4a3626'));
      c.row(y0, x0 + 1, x1 - 1, PINE.hi);
      for (let x = x0 + 4; x < x1 - 1; x += 3) c.col(x, y0 + 2 + (x % 5), b - 1 - (x % 4), PINE.d);
      c.row(b, x0, x1, PINE.dd);
      c.col(split, y0, b - 6, hex('#33241a')); // the split running down
      c.col(split + 1, y0, y0 + 7, hex('#33241a'));
      c.col(split + 2, y0, y0 + 3, hex('#33241a'));
      c.col(split + 3, y0 + 1, b - 8, PINE.hi);
    };
    add('froe-and-club', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [42, 42],
      su: [30, 39],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          froe(c, 2, b - 3, 20, 14);
          place(c, 7, 18, club, -24, 1, 17, 22, b);
          return;
        }
        log(c, 9, 29, 21, 20);
        froe(c, 4, 18, 24, 14);
        place(c, 7, 18, club, 52, 3, 17, 23, 17);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          vbar(c, 3, 5, 4, b - 4, GREY); // the blade edge-on: a wedge under the handle
          c.row(4, 3, 5, GREY.hi);
          c.rect(3, b - 3, 5, b - 1, IRON.m);
          c.col(3, b - 3, b - 1, IRON.hi);
          c.rect(4, b, 4, b, STEEL.l);
          club(c, 9, b - 17);
          return;
        }
        log(c, 6, 23, 19, 13);
        c.oval(15, 7, 22, 14, CLUB.m); // the club coming down, end-on
        c.oval(16, 8, 19, 11, CLUB.l);
        dots(c, '20,13 21,12 21,11', CLUB.dd);
        dots(c, '18,10 19,12', CLUB.d);
        vbar(c, 12, 14, 2, 14, GREY);
        c.row(2, 12, 14, GREY.hi);
        c.rect(12, 15, 14, 18, IRON.m);
        c.col(12, 15, 18, IRON.hi);
        c.rect(13, 19, 13, 21, STEEL.l);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '30,12 32,14 31,17 27,7', MOVE);
          dots(c, '19,15 28,19', DUST);
        } else if (view === 'sideUsed') dots(c, '24,9 25,12 10,16 17,16', MOVE);
      },
    });
  }

  {
    const WAX = { hi: hex('#e6cc6a'), l: hex('#d2b450'), m: hex('#b8963a'), d: hex('#8e7028'), dd: hex('#665018') };
    const pal = { ...L, y: WAX.l, Y: WAX.hi, w: WAX.m, u: WAX.d, c: WAX.dd };
    /* the awl lying flat, point to the left: 13 x 6 */
    const awl = (t, x = 0, y = 0) => art(t, x, y, ['.........aA..', '.......GaAAao', 'WSSsssSgaaaoO', '.zzzzzzqaoooO', '.......qoooOQ', '.........oO..'], pal);
    const spool = (c, x, y) =>
      art(c, x, y, ['.DBBBBv.', 'DBbbbbvV', '.YyywwW.'.replace('W', 'u'), '.yYywwu.', '.Yywywu.', '.yYywuu.', '.Yywwwu.', '.yywuwc.', 'DBbbbbvV', '.vvvvvV.'], pal);
    const strap = (c, x0, x1, y0, y1) => {
      c.rect(x0, y0, x1, y1, LEATHER.m);
      c.row(y0, x0, x1, LEATHER.hi);
      c.row(y0 + 1, x0, x1, LEATHER.l);
      c.row(y1, x0, x1, LEATHER.dd);
      c.row(y1 - 1, x0, x1, LEATHER.d);
    };
    add('leather-awl-and-thread', {
      res: 4,
      w: 27,
      h: 16,
      need: 'side used sideUsed',
      sw: 24,
      u: [40, 32],
      su: [24, 28],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          awl(c, 2, b - 5);
          spool(c, 17, b - 9);
          dots(c, '16,13 15,13 15,12', WAX.l); // the loose end
          return;
        }
        strap(c, 2, 37, 20, 27);
        for (let x = 5; x <= 16; x += 4) c.rect(x, 23, x + 2, 23, WAX.l); // the stitches done
        for (let x = 22; x <= 34; x += 4) c.set(x, 23, LEATHER.dd); // holes to come
        place(c, 13, 6, awl, -52, 0, 2.5, 19, 24);
        c.line(17, 23, 12, 14, WAX.l); // the thread drawn through
        c.line(12, 14, 6, 10, WAX.l);
        c.line(6, 10, 3, 12, WAX.m);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.oval(2, b - 6, 8, b, ROSE.m); // the awl end-on
          c.oval(3, b - 5, 6, b - 2, ROSE.l);
          dots(c, `4,${b - 4}`, ROSE.hi);
          dots(c, `7,${b - 1} 6,${b} 8,${b - 2}`, ROSE.dd);
          c.oval(12, b - 8, 20, b, hex('#94744e')); // the spool from above
          c.oval(13, b - 7, 19, b - 1, WAX.l);
          c.oval(13, b - 7, 17, b - 3, WAX.hi);
          c.oval(14, b - 6, 18, b - 2, WAX.m);
          c.oval(15, b - 5, 17, b - 3, BEECH.m);
          c.set(16, b - 4, BEECH.dd);
          dots(c, `18,${b - 1} 19,${b - 2} 17,${b}`, WAX.dd);
          return;
        }
        strap(c, 2, 21, 15, 18);
        place(c, 13, 6, awl, -90, 6, 2.5, 12, 14);
        c.line(11, 19, 7, 24, WAX.l); // the thread hanging through
        c.line(7, 24, 5, 21, WAX.l);
        c.col(5, 19, 21, WAX.m);
      },
    });
  }

  /* ---------- planes ---------- */
  {
    const pal = { ...L, k: BLACK.d, K: BLACK.dd, i: hex('#34323c'), I: IRON.l, U: IRON.hi };
    /* the jack plane side-on, 32 x 13: knob at the left, tote at the right */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '................sS..............',
        '...............sSz.....aAAo.....',
        '....aAa.......sSz.....aAaoO.....',
        '...aAAao.....sSzk......aaoO.....',
        '...aaooO....sSzk......aaoO......',
        '....aoO....sSYk......aaoO.......',
        '....aoO..kUsSzkkk...aAaoO.......',
        '...kaoOkUIisSzGgiIk.aaoOO.......',
        'kUIIIIIIiiisziYgiiiIIaaoOIIIIIk.',
        'UiiiiiIiiiiiiiiiiiIiiiiiiiiiiiik',
        'iikiiiiiiiIiikiiiiiiiikiiiIiiiiK',
        'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkK',
        'SSSWWSSSSSSsZSSSSSSSSsSSSSSSSSSz',
      ], pal);
    const nose = (c, x, y) =>
      art(c, x, y, ['....aAo....', '....aoO....', '...aaoO....', '...aAa.....', '..aAAao....', '..aaaoO....', '...aoO.....', '.kUaoOIIk..', 'kUIIIIiiik.', 'UiiiiiiiikK', 'iiiiIiiiikK', 'kkkkkkkkkKK', 'SSWSSSSSSsz'], pal);
    add('jack-plane-iron', {
      res: 3,
      w: 36,
      h: 17,
      need: 'side used sideUsed',
      sw: 15,
      u: [48, 33],
      su: [21, 33],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 45, 27, 30);
        flat(c, 9, 14);
        art(c, 20, 2, ['...MPPP..', '..M....P.', '.M..MP..P', '.P.M..P.P', '.P.P.PP.P', '.P..P...P', '..P...PP.', '..MPPP...', '...MP....', '....MPn..', '.....MPn.', '.....MPn.'], L); // a long curly shaving
      },
      s(c, used) {
        if (!used) return nose(c, 2, 2);
        c.rect(2, 27, 18, 30, PINE.m); // the board, end-on
        c.row(27, 2, 18, PINE.hi);
        c.row(30, 2, 18, PINE.dd);
        dots(c, '5,29 6,29 7,28 11,29 12,29 13,28 15,29', PINE.d);
        nose(c, 5, 14);
        curl(c, 9, 6, true);
        c.col(12, 12, 13, PINE.l);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '43,18 45,18 42,22 44,22 45,22', MOVE);
          dots(c, '6,26 4,25 30,10', DUST);
        }
      },
    });
  }

  {
    const BW = { hi: hex('#d0ac7c'), l: hex('#b89466'), m: hex('#a07c50'), d: hex('#7c5e3a'), dd: hex('#5a4228') }; // old beech, browned by hands
    /* the moulding plane, 26 x 11: a long narrow block, wedge and iron standing out of the top */
    const flat = (t, x = 0, y = 0) => {
      t.rect(x, y + 3, x + 25, y + 10, BW.m);
      t.row(y + 3, x, x + 25, BW.hi); // the chamfer
      t.row(y + 4, x, x + 25, BW.l);
      t.col(x, y + 3, y + 10, BW.l);
      t.col(x + 25, y + 3, y + 10, BW.d);
      for (const [gx, n] of [[2, 6], [10, 4], [17, 5], [21, 3]]) t.row(y + 6, x + gx, x + gx + n, BW.d); // grain
      t.row(y + 7, x + 4, x + 8, BW.d);
      t.rect(x, y + 9, x + 25, y + 9, BW.d); // the step of the profile
      t.row(y + 10, x, x + 25, BOX.m); // the boxwood strip of the sole
      t.row(y + 10, x + 6, x + 14, BOX.l);
      t.line(x + 9, y + 3, x + 12, y + 9, BW.dd); // the mouth, slanting down
      t.line(x + 10, y + 3, x + 13, y + 9, hex('#33241a'));
      t.rect(x + 11, y, x + 12, y + 2, STEEL.m); // the iron
      t.col(x + 11, y, y + 2, STEEL.l);
      t.rect(x + 8, y + 1, x + 10, y + 2, BW.d); // the wedge
      t.rect(x + 7, y, x + 9, y, BW.d);
      t.set(x + 7, y, BW.l);
      t.set(x + 8, y + 1, BW.l);
      dots(t, `${x + 1},${y + 4} ${x + 24},${y + 4} ${x + 3},${y + 8} ${x + 20},${y + 8}`, BW.dd); // dents
    };
    const end = (c, x, y) => {
      c.rect(x, y + 3, x + 6, y + 13, BW.m);
      c.col(x, y + 3, y + 13, BW.hi);
      c.col(x + 1, y + 3, y + 13, BW.l);
      c.col(x + 6, y + 3, y + 13, BW.d);
      c.row(y + 3, x + 1, x + 5, BW.hi);
      c.oval(x + 2, y + 5, x + 4, y + 7, BW.d); // the worn stamp
      c.set(x + 3, y + 6, BW.m);
      c.clearRect(x + 3, y + 12, x + 6, y + 13); // the profile: a step and a hollow
      c.clear(x + 2, y + 13);
      c.set(x + 3, y + 11, BW.dd);
      c.row(y + 11, x + 4, x + 6, BW.dd);
      c.rect(x, y + 12, x + 1, y + 13, BOX.m);
      c.rect(x + 3, y, x + 4, y + 2, STEEL.m);
      c.col(x + 3, y, y + 2, STEEL.l);
      c.rect(x + 1, y + 1, x + 2, y + 2, BW.d);
    };
    add('moulding-plane-beech', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      sh: 18,
      u: [42, 30],
      su: [21, 30],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 39, 21, 27);
        c.row(22, 2, 39, PINE.l);
        c.row(23, 2, 39, PINE.d); // the ogee cut along the edge
        c.row(24, 2, 39, PINE.l);
        flat(c, 8, 10);
        curl(c, 19, 3, true);
        c.rect(21, 9, 21, 11, PINE.l);
      },
      s(c, used) {
        if (!used) return end(c, 4, 2);
        c.rect(4, 19, 16, 27, PINE.m); // the board, end-on, its corner moulded
        c.row(19, 9, 16, PINE.hi);
        c.col(4, 20, 27, PINE.l);
        c.row(27, 4, 16, PINE.dd);
        c.clearRect(4, 19, 6, 19);
        c.clearRect(4, 20, 5, 20);
        dots(c, '7,20 6,21 5,22 8,19', PINE.hi);
        dots(c, '9,23 10,23 11,24 13,22 14,25', PINE.d);
        end(c, 5, 6);
        curl(c, 11, 2, false);
      },
      after(c, view, used) {
        if (view === 'used') dots(c, '37,14 39,14 36,17 38,17 5,20 4,19', MOVE);
      },
    });
  }

  {
    const DUSTY = { hi: hex('#7c7a82'), l: hex('#5c5a64'), m: hex('#3e3c46'), d: hex('#2a2832'), dd: hex('#1c1a22') };
    const handle = (t, x, y) => {
      t.rect(x, y, x + 1, y + 2, BRASS.m); // the ferrule
      t.set(x, y, BRASS.hi);
      t.rect(x + 2, y - 1, x + 8, y + 3, BEECH.m);
      t.row(y - 1, x + 3, x + 7, BEECH.hi);
      t.row(y + 3, x + 3, x + 7, BEECH.dd);
      t.clear(x + 2, y - 1);
      t.clear(x + 2, y + 3);
      t.clear(x + 8, y - 1);
      t.clear(x + 8, y + 3);
      t.col(x + 8, y, y + 2, BEECH.d);
      t.col(x + 5, y, y + 2, BEECH.d);
    };
    /* the rasp, 26 x 5: half-round, coarse teeth */
    const rasp = (t, x = 0, y = 0) => {
      t.rect(x + 1, y + 1, x + 15, y + 3, DUSTY.m);
      t.row(y, x + 3, x + 15, DUSTY.l);
      t.row(y + 4, x + 4, x + 15, DUSTY.dd);
      t.set(x, y + 2, DUSTY.l);
      for (let i = x + 2; i <= x + 14; i += 2) {
        t.set(i, y + 1, DUSTY.hi); // the teeth
        t.set(i + 1, y + 3, DUSTY.l);
        t.set(i + 1, y + 2, DUSTY.hi);
      }
      dots(t, `${x + 6},${y + 2} ${x + 11},${y + 1}`, DUST2); // dust in the teeth
      handle(t, x + 16, y + 1);
    };
    /* the file, 24 x 5: flat, fine cuts */
    const file = (t, x = 0, y = 0) => {
      t.rect(x, y + 1, x + 13, y + 3, DUSTY.l);
      t.row(y + 1, x, x + 13, DUSTY.hi);
      t.row(y + 3, x, x + 13, DUSTY.d);
      for (let i = x + 1; i <= x + 12; i += 2) t.set(i, y + 2, DUSTY.d);
      handle(t, x + 14, y + 1);
    };
    add('rasp-and-file-pair', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 18,
      u: [42, 30],
      su: [24, 27],
      f(c, used) {
        if (!used) {
          rasp(c, 2, 2);
          file(c, 4, 8);
          return;
        }
        c.rect(6, 15, 22, 27, PINE.m); // a block of wood, its top edge being rounded
        c.row(15, 8, 22, PINE.hi);
        c.col(6, 17, 27, PINE.l);
        c.row(27, 6, 22, PINE.dd);
        c.clearRect(6, 15, 7, 15);
        c.clear(6, 16);
        for (let y = 19; y < 26; y += 2) c.row(y, 9 + (y % 3), 19, PINE.d);
        place(c, 26, 5, rasp, -16, 8, 4, 12, 14);
      },
      s(c, used) {
        if (!used) {
          for (const [y, p] of [[3, DUSTY.l], [9, DUSTY.hi]]) {
            c.rect(2, y, 8, y + 1, DUSTY.m); // end-on: a thin line out of a round handle
            c.row(y, 2, 8, p);
            c.oval(8, y - 2, 13, y + 3, BEECH.m);
            dots(c, `10,${y - 1} 9,${y}`, BEECH.hi);
            dots(c, `12,${y + 2} 11,${y + 3} 13,${y + 1}`, BEECH.dd);
            c.set(8, y, BRASS.l);
          }
          return;
        }
        c.rect(4, 14, 19, 24, PINE.m);
        c.row(14, 4, 19, PINE.hi);
        c.col(4, 15, 24, PINE.l);
        c.row(24, 4, 19, PINE.dd);
        for (let y = 17; y < 24; y += 2) c.row(y, 7 + (y % 3), 17, PINE.d);
        c.oval(8, 3, 14, 9, BEECH.m); // the handle, behind
        dots(c, '10,4 9,5 10,5', BEECH.hi);
        dots(c, '13,8 12,9 14,7', BEECH.dd);
        c.rect(8, 11, 14, 13, DUSTY.m); // the rasp end-on: half-round
        c.row(10, 9, 13, DUSTY.l);
        c.row(13, 8, 14, DUSTY.dd);
        dots(c, '9,11 11,11 13,12 10,12', DUSTY.hi);
      },
      after(c, view, used) {
        if (view === 'used') {
          puff(c, 2, 16, 5, 27, DUST, 7, 4);
          puff(c, 2, 20, 4, 27, DUST2, 4, 9);
          dots(c, '3,27 4,27 2,27 5,27', DUST);
        } else if (view === 'sideUsed') {
          puff(c, 2, 14, 3, 24, DUST, 5, 4);
          puff(c, 20, 14, 21, 24, DUST, 5, 7);
        }
      },
    });
  }

  {
    const OIL = { hi: hex('#9a7a54'), l: hex('#7e6040'), m: hex('#644a30'), d: hex('#463222'), dd: hex('#2e2018') },
      STAIN = hex('#33261c');
    const box = (c, x0, x1, y, oiled) => {
      c.rect(x0, y + 3, x1, y + 7, OIL.m);
      c.row(y + 3, x0, x1, OIL.hi);
      c.col(x0, y + 4, y + 7, OIL.l);
      c.row(y + 7, x0, x1, OIL.dd);
      c.col(x1, y + 4, y + 7, OIL.d);
      const mid = (x0 + x1) >> 1;
      c.rect(mid - 4, y + 4, mid + 3, y + 5, STAIN); // the oil has soaked through
      c.rect(mid - 2, y + 6, mid + 1, y + 6, STAIN);
      dots(c, `${mid - 6},${y + 4} ${mid + 5},${y + 4} ${mid + 4},${y + 5} ${mid - 5},${y + 6}`, OIL.d);
      c.rect(x0 + 2, y, x1 - 2, y + 2, STONE.m); // the stone standing proud
      c.row(y, x0 + 2, x1 - 2, oiled ? hex('#c4c6c8') : STONE.hi);
      c.row(y + 2, x0 + 2, x1 - 2, STONE.d);
      c.col(x1 - 2, y, y + 2, STONE.d);
      if (oiled) c.row(y, mid - 3, mid + 4, hex('#55535c')); // grey slurry
      else dots(c, `${mid - 2},${y + 1} ${mid + 3},${y + 1} ${x0 + 4},${y + 1}`, STONE.d);
    };
    const chisel = (t, x = 0, y = 0) => art(t, x, y, ['............DBBBBv', 'WSSSSSSSsszGBbbbbv', 'WSsssssssszqbbbvvV', 'SzzzzzzzZ...vvvvV.']);
    add('whetstone-oil-box', {
      res: 3,
      w: 27,
      h: 13,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 27],
      su: [21, 24],
      f(c, used) {
        box(c, 2, c.w - 3 - (used ? 4 : 0), c.h - 10, used);
        if (used) place(c, 18, 4, chisel, -30, 0, 3, 9, 16);
      },
      s(c, used) {
        box(c, used ? 4 : 2, used ? 16 : 12, c.h - 10, used);
        if (!used) return;
        vbar(c, 9, 11, 9, 13, STEEL); // a blade on the stone, coming at us
        c.row(13, 9, 11, STEEL.hi);
        c.oval(7, 2, 13, 8, BEECH.m);
        dots(c, '9,3 8,4 9,4', BEECH.hi);
        dots(c, '12,7 11,8 13,6', BEECH.dd);
      },
      after(c, view, used) {
        if (view === 'used') dots(c, '5,15 4,13 14,13', hex('#c4c6c8'));
      },
    });
  }

  /* ---------- drills ---------- */
  {
    const pal = { ...L };
    /* the brace lying flat, 32 x 17: bit to the left, the crank bowing down, the head at the right */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '.............................aA.',
        '.............................aAo',
        '.........zSSz................aAo',
        '.S.S.S..zSsSszSSSSz....zSSSSYaao',
        'WzSzSzSzsSsSszssssSz..zSssssgaoO',
        '.z.z.z..zszszz...zsz..zsz...qaoO',
        '.........zzzz....zsz..zsz....aoO',
        '.................zsz..zsz....ooO',
        '.................zsz..zsz....oO.',
        '.................zsz..zsz.......',
        '.................zsz..zsz.......',
        '.................zsz..zsz.......',
        '.................zsz..zsz.......',
        '.................zsz..zsz.......',
        '................aAAAAAAAAo......',
        '................aaaoaaoaoO......',
        '................oOOOOOOOOQ......',
      ], pal);
    /* edge-on, 32 x 9: a straight line */
    const edge = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '.............................aA.',
        '.............................aAo',
        '.........zSSz.....aAAo.......aAo',
        '.S.S.S..zSsSszSSSaAaaoSSSSSSYaao',
        'WzSzSzSzsSsSszsssaaaoOssssssgaoO',
        '.z.z.z..zszszz...aooOQ......qaoO',
        '.........zzzz.....oOO........aoO',
        '.............................ooO',
        '.............................oO.',
      ], pal);
    add('brace-and-bit', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      sh: 13,
      u: [42, 48],
      su: [24, 42],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 39, 38, 45, P(hex('#8a6a46')), 4);
        c.rect(9, 38, 13, 39, hex('#33241a'));
        place(c, 32, 17, flat, -90, 0, 4, 11, 40);
        curl(c, 14, 33, false);
        curl(c, 4, 34, false);
      },
      s(c, used) {
        if (!used) return edge(c, 2, 2);
        board(c, 3, 20, 31, 39, P(hex('#8a6a46')), 4);
        c.rect(9, 31, 13, 32, hex('#33241a'));
        place(c, 32, 9, edge, -90, 0, 4, 11, 33);
        curl(c, 14, 26, false);
        curl(c, 4, 27, false);
      },
      after(c, view, used) {
        if (view === 'used') {
          arc(c, 17, 21, 15, -40, 40);
          arc(c, 17, 21, 18, -25, 25);
          dots(c, '19,35 3,31 21,33', DUST);
        } else if (view === 'sideUsed') {
          dots(c, '4,14 3,16 4,18 19,14 20,16 19,18', MOVE);
          dots(c, '19,28 3,25', DUST);
        }
      },
    });
  }

  {
    const RED = { hi: hex('#d05a48'), l: C.red, m: hex('#962a24'), d: hex('#6e1e1c'), dd: hex('#4a1414') };
    const pal = { ...L, r: RED.m, R: RED.l, e: RED.hi, c: RED.d, C: RED.dd };
    /* the hand drill lying flat, 32 x 13: bit to the left, the red wheel on its side, the handle at the right */
    const flat = (t, x = 0, y = 0, spin) => {
      art(t, x, y + 4, ['......zSSz.............aAAAAAo..', '.S.S.zSsSszSSSSSSSSSSSYaAaaaaaoO', 'WzSzSzsSsSzssssssssssszgaaoaaooO', '......zzzz.............oOOOOOQ..'], pal);
      t.oval(x + 11, y, x + 21, y + 10, RED.m); // the gear wheel
      t.oval(x + 12, y + 1, x + 20, y + 9, spin ? RED.l : RED.d);
      t.oval(x + 12, y + 1, x + 19, y + 8, RED.l);
      if (!spin) {
        t.oval(x + 13, y + 2, x + 19, y + 8, hex('#33241a')); // the open spokes
        t.line(x + 12, y + 5, x + 20, y + 5, RED.l);
        t.line(x + 16, y + 1, x + 16, y + 9, RED.l);
        t.line(x + 13, y + 2, x + 19, y + 8, RED.m);
        t.line(x + 19, y + 2, x + 13, y + 8, RED.m);
      } else t.oval(x + 14, y + 3, x + 18, y + 7, RED.m);
      for (let a = 0; a < 360; a += 30) t.set(x + 16 + 5.4 * Math.cos((a * Math.PI) / 180), y + 5 + 5.4 * Math.sin((a * Math.PI) / 180), RED.dd); // teeth
      t.rect(x + 15, y + 4, x + 17, y + 6, STEEL.m); // the hub
      t.set(x + 15, y + 4, STEEL.hi);
      dots(t, `${x + 13},${y + 1} ${x + 12},${y + 3}`, RED.hi);
      dots(t, `${x + 18},${y + 9} ${x + 14},${y}`, STEEL.d); // chipped paint
      if (spin) return;
      t.line(x + 17, y + 6, x + 20, y + 10, STEEL.l); // the crank and its knob
      art(t, x + 19, y + 10, ['.DBv', 'DBbv', '.vV.'], pal);
    };
    /* the wheel edge-on, 32 x 13 */
    const edge = (t, x = 0, y = 0, spin) => {
      art(t, x, y + 4, ['......zSSz.............aAAAAAo..', '.S.S.zSsSszSSSSSSSSSSSYaAaaaaaoO', 'WzSzSzsSsSzssssssssssszgaaoaaooO', '......zzzz.............oOOOOOQ..'], pal);
      vbar(t, x + 15, x + 17, y, y + 10, RED);
      t.col(x + 15, y, y + 10, RED.hi);
      for (let i = 1; i < 10; i += 2) t.set(x + 17, y + i, RED.dd);
      if (spin) return;
      t.rect(x + 18, y + 9, x + 19, y + 10, STEEL.m);
      art(t, x + 19, y + 8, ['.DBv', 'DBbv', 'Bbbv', '.vV.'], pal);
    };
    add('eggbeater-hand-drill', {
      res: 3,
      w: 36,
      h: 17,
      need: 'side used sideUsed',
      u: [36, 42],
      su: [24, 39],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 6, 33, 34, 39);
        c.rect(14, 34, 16, 35, hex('#33241a'));
        place(c, 32, 13, (t) => flat(t, 0, 0, true), -90, 0, 5.5, 15, 36);
      },
      s(c, used) {
        if (!used) return edge(c, 2, 2);
        place(c, 32, 13, (t) => edge(t, 0, 0, true), -90, 0, 5.5, 11, 35);
        board(c, 3, 20, 31, 36);
        c.rect(10, 31, 12, 31, hex('#33241a'));
      },
      after(c, view, used) {
        if (view === 'used') {
          arc(c, 14, 20, 8, 110, 160, RED.hi);
          arc(c, 14, 20, 8, 290, 340, RED.hi);
          arc(c, 14, 20, 3, 0, 80, RED.hi);
          art(c, 18, 28, ['.dd.', 'd..d', '.d.d', '...d', '..d.'], { d: DUST }); // a tiny spiral of dust
          dots(c, '11,33 19,33', DUST);
        } else if (view === 'sideUsed') {
          dots(c, '5,16 4,19 5,22 19,17 20,20 19,23', MOVE);
          art(c, 14, 25, ['.dd.', 'd..d', '.d.d', '...d', '..d.'], { d: DUST });
        }
      },
    });
  }

  {
    const CREAM = { hi: hex('#e8dfc0'), l: hex('#d8cca6'), m: hex('#c2b48a'), d: hex('#9c8e68'), dd: hex('#74684a') },
      CORD = hex('#5a4634');
    const pal = { ...L, c: CREAM.m, C: CREAM.l, e: CREAM.hi, u: CREAM.d, f: CREAM.dd, t: hex('#2e2c36'), w: CORD, y: hex('#7a6248') };
    /* the pistol drill side-on, 23 x 17 */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '.......eeeeeeeeee......',
        '......eCCCCCCCCCCCc....',
        '...zSSCCcccccfcfcfcu...',
        '.zSsSsCccccccfcfcfcuu..',
        'WSzSzssccccccfcfcfccu..',
        '.zszszsccccccccccccuu..',
        '...zzzuccccuuuuuuuuuf..',
        '......uuuuuuCCcccuuf...',
        '...........ttCcccuf....',
        '...........t.Ccccuf....',
        '.............eCccuf....',
        '..............Ccccuf...',
        '..............Cccuuf...',
        '..............ecccuf...',
        '..............uuuufw...',
        '.................wy.w..',
        '..................wyyw.',
      ], pal);
    const face = (c, x, y) => {
      c.rect(x + 3, y + 8, x + 7, y + 15, CREAM.m); // the grip, behind
      c.col(x + 3, y + 8, y + 15, CREAM.l);
      c.col(x + 7, y + 8, y + 15, CREAM.dd);
      c.row(y + 15, x + 3, x + 7, CREAM.dd);
      c.oval(x, y, x + 10, y + 10, CREAM.m);
      c.oval(x + 1, y + 1, x + 7, y + 7, CREAM.l);
      dots(c, `${x + 3},${y + 1} ${x + 2},${y + 2} ${x + 4},${y + 1}`, CREAM.hi);
      dots(c, `${x + 8},${y + 8} ${x + 9},${y + 7} ${x + 7},${y + 9} ${x + 9},${y + 6}`, CREAM.dd);
      c.oval(x + 2, y + 2, x + 8, y + 8, STEEL.d); // the chuck
      c.oval(x + 3, y + 3, x + 7, y + 7, STEEL.m);
      c.oval(x + 3, y + 3, x + 5, y + 5, STEEL.l);
      c.set(x + 5, y + 5, hex('#1e1e26'));
      c.set(x + 4, y + 4, STEEL.hi);
    };
    add('pistol-drill-cream', {
      res: 3,
      w: 27,
      h: 21,
      need: 'side used sideUsed',
      sw: 15,
      u: [39, 27],
      su: [21, 24],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        vbar(c, 2, 6, 2, 24, PINE); // a post being drilled
        dots(c, '4,5 4,6 3,12 4,18 4,19 3,22', PINE.d);
        c.rect(5, 12, 6, 13, hex('#33241a'));
        c.rect(7, 12, 14, 13, STEEL.m); // the bit
        c.row(12, 7, 14, STEEL.hi);
        flat(c, 13, 8);
      },
      s(c, used) {
        if (!used) return face(c, 2, 2);
        face(c, 5, 5);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '8,11 10,14 12,11 9,14 11,10 13,15', STEEL.hi); // a blur round the bit
          dots(c, '7,15 8,17 7,19 9,21 8,23 7,24', DUST); // a thin stream of dust
          dots(c, '22,4 24,3 26,4 28,3 30,4 23,6', MOVE); // the hum
        } else if (view === 'sideUsed') {
          arc(c, 10, 10, 2.6, 0, 359, STEEL.hi);
          dots(c, '2,6 1,9 2,12 18,6 19,9 18,12', MOVE);
        }
      },
    });
  }

  {
    const YEL = { hi: hex('#e6c85a'), l: hex('#d2ae3c'), m: hex('#b8922c'), d: hex('#8c6c20'), dd: hex('#644c18') };
    const pal = { ...L, y: YEL.m, Y: YEL.l, e: YEL.hi, u: YEL.d, f: YEL.dd, k: BLACK.m, K: BLACK.dd, i: BLACK.l, I: BLACK.hi, w: hex('#807e88') };
    /* the cordless drill standing on its battery, 20 x 20 */
    const flat = (t, x = 0, y = 0) =>
      art(t, x, y, [
        '......eeeeeeeeeee...',
        '..iIkYYYYYYYYYYYYyk.',
        '.iIikYyyyyyKyKyKyyk.',
        'WsiikkyyyyyKyKyKyyuk',
        '.ziikkyyyyyyyyyyyyuk',
        '.zkkKkyykkkkkkkyyuuk',
        '..kKKuuuuuuuuuuuuuf.',
        '.........kIiwikf....',
        '........kkIiwwkK....',
        '........k.IiwikK....',
        '..........IiwwkK....',
        '..........IiiwkK....',
        '..........IiwikK....',
        '.........YYiiikyy...',
        '.......eYYYYYYYYYYy.',
        '......kIIIIIIIIIIIik',
        '......kiiyyyyyyyiiiK',
        '......kiiuuuuuuuiikK',
        '......kkkkkkkkkkkkKK',
      ], pal);
    const face = (c, x, y) => {
      c.rect(x + 3, y + 8, x + 6, y + 13, BLACK.m); // the grip
      c.col(x + 3, y + 8, y + 13, BLACK.hi);
      c.col(x + 4, y + 8, y + 13, hex('#807e88'));
      c.rect(x + 1, y + 14, x + 8, y + 18, BLACK.m); // the battery
      c.row(y + 14, x + 1, x + 8, YEL.l);
      c.col(x + 1, y + 15, y + 18, BLACK.hi);
      c.row(y + 18, x + 1, x + 8, BLACK.dd);
      c.row(y + 16, x + 3, x + 6, YEL.m);
      c.oval(x, y, x + 9, y + 8, YEL.m);
      c.oval(x + 1, y + 1, x + 6, y + 5, YEL.l);
      dots(c, `${x + 3},${y + 1} ${x + 2},${y + 2}`, YEL.hi);
      dots(c, `${x + 7},${y + 7} ${x + 8},${y + 6} ${x + 6},${y + 8}`, YEL.dd);
      c.oval(x + 2, y + 1, x + 7, y + 7, BLACK.m); // the chuck
      c.oval(x + 3, y + 2, x + 5, y + 4, BLACK.l);
      c.rect(x + 4, y + 4, x + 5, y + 5, STEEL.l);
    };
    add('cordless-drill-yellow', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 27],
      su: [24, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return flat(c, 2, b - 18);
        vbar(c, 2, 6, 2, b, PINE); // a board on end
        dots(c, '4,5 4,6 3,15 4,19 4,20', PINE.d);
        c.rect(7, 9, 8, 11, STEEL.m); // the screw going in
        c.col(8, 8, 12, STEEL.l);
        c.rect(9, 9, 13, 10, STEEL.d); // the driver bit
        flat(c, 12, b - 18);
      },
      s(c, used) {
        const b = c.h - 3;
        face(c, used ? 7 : 3, b - 18);
      },
      after(c, view, used) {
        if (view === 'used') {
          c.set(27, 8, hex('#ff5a40')); // the small red light
          dots(c, '27,7 26,8 28,8', C.red);
          dots(c, '9,7 11,12 10,6 12,13', MOVE);
          dots(c, '31,4 33,3 35,4 32,6', MOVE);
        } else if (view === 'sideUsed') {
          arc(c, 11.5, 10.5, 2.4, 0, 359, STEEL.hi);
          dots(c, '3,8 2,11 3,14 20,8 21,11 20,14', MOVE);
        }
      },
    });
  }

  /* ---------- wrenches ---------- */
  {
    /* the adjustable wrench, 26 x 10 (+ g): jaws to the left, opened g rows wider */
    const flat = (t, x = 0, y = 0, g = 0) => {
      art(t, x, y, ['...WSSs...................', '..WSsssz..................', '.WSsszSSs.................', '.Ssz..SsSSSSSSSSSSSSSSSs..', '.....SssWsssssssssssssszSz', '.....SIkIszzzzzzzzzzzzz.sz', '.....zIkIzSSSSSSSSSSSSSSsz', '......zszzzzzzzzzzzzzzzzz.']);
      if (g) vbar(t, x + 4, x + 6, y + 6, y + 6 + g, STEEL); // the slide
      art(t, x, y + 6 + g, ['.WSz', '.Ssssz', '..Ssssz', '...szz']);
      dots(t, `${x + 12},${y + 5} ${x + 13},${y + 5} ${x + 13},${y + 6} ${x + 17},${y + 4}`, hex('#2a2620')); // a smear of grease
    };
    const NUT = BRASS;
    add('adjustable-wrench-chrome', {
      res: 3,
      w: 30,
      h: 14,
      need: 'side used sideUsed',
      sw: 27,
      sh: 10,
      u: [39, 30],
      su: [21, 30],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        c.poly([[2, 15], [5, 11], [11, 11], [14, 15], [11, 18], [5, 18]], NUT.m); // a nut on a pipe, end-on
        c.line(2, 15, 5, 11, NUT.hi);
        c.row(11, 5, 11, NUT.l);
        c.row(18, 5, 11, NUT.dd);
        c.oval(5, 12, 10, 17, STEEL.m);
        c.oval(6, 13, 9, 16, hex('#1e1e26'));
        c.set(6, 13, STEEL.l);
        flat(c, 9, 7, 5);
      },
      s(c, used) {
        if (!used) {
          hbar(c, 8, 24, 4, 5, STEEL); // from above: a thin line, thicker at the jaws
          c.row(4, 8, 24, STEEL.hi);
          c.rect(2, 3, 8, 6, STEEL.m);
          c.row(3, 2, 8, STEEL.l);
          c.row(6, 2, 8, STEEL.dd);
          c.rect(6, 3, 7, 6, IRON.l);
          dots(c, '6,4 7,5', IRON.d);
          c.set(23, 5, STEEL.dd);
          return;
        }
        pipeLong(c, 2, 18, 19, 24);
        c.rect(6, 17, 13, 26, NUT.m); // the nut
        c.col(6, 17, 26, NUT.hi);
        c.col(9, 17, 26, NUT.d);
        c.col(13, 17, 26, NUT.dd);
        c.row(17, 7, 12, NUT.l);
        vbar(c, 9, 10, 2, 14, STEEL);
        c.rect(8, 13, 11, 21, STEEL.m);
        c.col(8, 13, 21, STEEL.hi);
        c.col(11, 13, 21, STEEL.dd);
        c.rect(9, 15, 10, 16, IRON.l);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '8,22 8,23 8,26', C.glassLight); // a drip
          c.set(8, 24, hex('#c8dce0'));
          arc(c, 9, 14, 28, 12, 24);
          arc(c, 9, 14, 24, 14, 28);
        } else if (view === 'sideUsed') {
          dots(c, '4,27 4,28', C.glassLight);
          dots(c, '14,6 16,8 5,6 3,8', MOVE);
        }
      },
    });
  }

  {
    const RED = { hi: hex('#c85a46'), l: C.red, m: hex('#962a24'), d: hex('#6e1e1c'), dd: hex('#4a1414') };
    const pal = { ...L, e: RED.hi, R: RED.l, r: RED.m, c: RED.d, C: RED.dd, x: C.rust, X: hex('#a8623a') };
    /* the pipe wrench, 29 x 9 (+ g): the hooked jaw lifted g rows */
    const flat = (t, x = 0, y = 0, g = 0) => {
      art(t, x, y, ['.eRRRRRRRRRc', 'eRrrrrzrrrrc', 'Rrc.....IkIk', 'xzx.....IkIk'], pal);
      if (g) {
        t.rect(x + 8, y + 4, x + 11, y + 3 + g, STEEL.m); // the threaded shank
        t.col(x + 8, y + 4, y + 3 + g, STEEL.l);
        for (let i = 4; i < 4 + g; i += 2) t.row(y + i, x + 9, x + 11, STEEL.d);
      }
      art(t, x, y + 4 + g, ['........eRRRRRRRRRRRRRRRRRRR.', '..XzxzxzRrrrzrrrrrrrrrrrrrrrRc', '..sszszsRrccccccccccccccrrr.rc', '..zzZzzzrrRRRRRRRRRRRRRRrzrrc.', '........CCCCCCCCCCCCCCCCCCCC..'], pal);
    };
    const RUSTY = { hi: hex('#b87a50'), l: hex('#a8623a'), m: C.rust, d: hex('#5e3420'), dd: hex('#402418') };
    const end = (c, x, y, g = 0) => {
      c.rect(x, y, x + 6, y + 2, RED.m); // the hooked jaw
      c.row(y, x, x + 6, RED.hi);
      c.col(x + 6, y, y + 2, RED.d);
      for (let i = 0; i < 7; i += 2) c.set(x + i, y + 3, C.rust);
      c.row(y + 3, x, x + 6, STEEL.d);
      for (let i = 0; i < 7; i += 2) c.set(x + i, y + 3, C.rust);
      c.rect(x + 1, y + 5 + g, x + 5, y + 8 + g, RED.m); // the heel jaw
      c.row(y + 5 + g, x + 1, x + 5, STEEL.m);
      c.col(x + 1, y + 6 + g, y + 8 + g, RED.l);
      c.row(y + 8 + g, x + 1, x + 5, RED.dd);
      c.rect(x + 7, y + 2, x + 8, y + 6 + g, IRON.l); // the nut and shank at the side
      for (let i = 3; i < 6 + g; i += 2) c.set(x + 8, y + i, IRON.d);
      dots(c, `${x + 3},${y + 1} ${x + 4},${y + 7 + g}`, STEEL.d);
    };
    add('pipe-wrench-red', {
      res: 3,
      w: 33,
      h: 13,
      need: 'side used sideUsed',
      sw: 15,
      u: [42, 30],
      su: [21, 30],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        pipeEnd(c, 4, 12, 9, RUSTY);
        flat(c, 5, 8, 7);
      },
      s(c, used) {
        if (!used) return end(c, 3, 2);
        pipeLong(c, 2, 18, 14, 21, RUSTY);
        c.speckle(2, 15, 18, 20, RUSTY.d, 5, 3);
        end(c, 6, 10, 6);
        c.rect(6, 14, 12, 14, RUSTY.l);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '3,24 6,26 10,25 13,27 2,22 9,23', C.rust); // flakes of rust
          dots(c, '5,25 11,27', hex('#a8623a'));
          dots(c, '36,9 38,10 37,12 39,13', MOVE);
        } else if (view === 'sideUsed') {
          dots(c, '4,24 7,26 12,25 15,27 9,24', C.rust);
          dots(c, '6,25 13,26', hex('#a8623a'));
        }
      },
    });
  }

  /** A three-pixel bar between two points, lit from above: for handles and arms that run at a slant. */
  const thick = (c, x0, y0, x1, y1, p) => {
    c.line(x0, y0 + 1, x1, y1 + 1, p.d);
    c.line(x0, y0 - 1, x1, y1 - 1, p.l);
    c.line(x0, y0, x1, y1, p.m);
  };
  /** A wisp of steam: pale specks rising from x, y. */
  const steam = (c, x, y, flip = 1) => {
    art(c, flip > 0 ? x : x - 7, y - 9, flip > 0 ? ['...gg...', '..g..gG.', '.gG...g.', '..g.gg..', '.g.G....', '..gg....', '.G.g....', '..g.....', '.g......', 'g.......'] : ['...gg...', '.Gg..g..', '.g...Gg.', '..gg.g..', '....G.g.', '....gg..', '....g.G.', '.....g..', '......g.', '.......g'], { g: C.ghost, G: hex('#d6e0e2') });
  };
  {
    const pal = { ...L, k: IRON.d, K: IRON.dd },
      BOIL = { hi: hex('#6a8a84'), l: hex('#48686a'), m: hex('#34504f'), d: hex('#243a3c'), dd: hex('#182a2c') };
    /* the monkey wrench, 27 x 11 (+ g): the jaws standing up at the left end, the sliding one moved g to the right */
    const flat = (t, x = 0, y = 0, g = 0) => {
      art(t, x, y, ['UIk', 'Uik', 'Uik', 'Uik', 'Uik', 'Uik', 'Uik............aAAAAAAAAo.', 'UIIIIIIIIIIIIIIaAaaaaaaaaoO', 'UiiiiiiiiiiiiiiGaaaoaaaoaoO', 'kkkkkkkkkkkkkkkqoooooooooOQ', '................OOOOOOOOO..'], pal);
      art(t, x + 7 + g, y + 1, ['UIk', 'Uik', 'Uik', 'Uik', 'Uik', 'UikIkIk', 'UIkIkIk', 'UikIkIk', 'kkkIkIk'], pal); // the sliding jaw and its screw collar
      dots(t, `${x + 1},${y + 3} ${x + 12 + (g > 5 ? -9 : 0)},${y + 8}`, C.rust);
    };
    add('monkey-wrench-victorian', {
      res: 3,
      w: 31,
      h: 15,
      need: 'side used sideUsed',
      sh: 11,
      u: [42, 33],
      su: [24, 30],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        c.rect(2, 2, 26, 30, BOIL.m); // the boiler plate
        c.col(2, 2, 30, BOIL.l);
        c.row(2, 2, 26, BOIL.l);
        c.col(26, 2, 30, BOIL.dd);
        c.row(30, 2, 26, BOIL.dd);
        for (let y = 5; y <= 28; y += 6) {
          c.rect(4, y, 5, y + 1, BOIL.d); // rivets
          c.set(4, y, BOIL.hi);
          c.rect(23, y, 24, y + 1, BOIL.d);
          c.set(23, y, BOIL.hi);
        }
        c.poly([[11, 16], [14, 12], [19, 12], [22, 16], [19, 20], [14, 20]], BRASS.m); // the big nut
        c.line(11, 16, 14, 12, BRASS.hi);
        c.row(12, 14, 19, BRASS.l);
        c.row(20, 14, 19, BRASS.dd);
        c.oval(14, 14, 19, 18, BRASS.d);
        c.oval(15, 15, 18, 17, STEEL.d);
        c.set(15, 15, STEEL.l);
        flat(c, 8, 13, 6);
      },
      s(c, used) {
        if (!used) {
          hbar(c, 2, 17, 4, 6, IRON); // from above: the bar, the jaws across it
          c.rect(2, 3, 4, 7, IRON.m);
          c.row(3, 2, 4, IRON.hi);
          c.row(7, 2, 4, IRON.dd);
          c.rect(7, 3, 9, 7, IRON.m);
          c.row(3, 7, 9, IRON.hi);
          c.row(7, 7, 9, IRON.dd);
          c.rect(10, 3, 13, 7, IRON.l);
          dots(c, '11,3 13,3 11,5 13,5 11,7 13,7', IRON.d);
          c.rect(17, 3, 27, 7, ROSE.m);
          c.row(3, 17, 27, ROSE.hi);
          c.row(4, 17, 27, ROSE.l);
          c.row(7, 17, 27, ROSE.dd);
          c.col(17, 3, 7, BRASS.m);
          c.col(28, 4, 6, ROSE.dd);
          return;
        }
        c.rect(2, 2, 6, 26, BOIL.m); // the boiler, edge-on
        c.col(2, 2, 26, BOIL.l);
        c.col(6, 2, 26, BOIL.dd);
        dots(c, '4,5 4,11 4,23', BOIL.hi);
        c.rect(7, 13, 10, 20, BRASS.m); // the nut standing out
        c.row(13, 7, 10, BRASS.hi);
        c.row(20, 7, 10, BRASS.dd);
        c.row(16, 7, 10, BRASS.d);
        c.rect(8, 9, 12, 12, IRON.m); // the jaws on it
        c.row(9, 8, 12, IRON.hi);
        c.rect(8, 21, 12, 24, IRON.m);
        c.row(24, 8, 12, IRON.dd);
        vbar(c, 11, 13, 13, 26, IRON);
        c.oval(13, 20, 19, 26, ROSE.m); // the handle, coming at us
        c.oval(14, 21, 17, 24, ROSE.l);
        c.set(15, 22, ROSE.hi);
        dots(c, '18,25 17,26 19,24', ROSE.dd);
      },
      after(c, view, used) {
        if (view === 'used') {
          steam(c, 27, 11);
          dots(c, '37,15 39,16 38,18 40,19', MOVE);
        } else if (view === 'sideUsed') steam(c, 12, 10);
      },
    });
  }

  {
    const RED = { hi: hex('#c8523e'), l: C.red, m: hex('#962a24'), d: hex('#6e1e1c'), dd: hex('#4a1414') };
    const latch = (c, x, y) => {
      c.rect(x, y, x + 2, y + 3, STEEL.m);
      c.col(x, y, y + 3, STEEL.hi);
      c.row(y + 3, x, x + 2, STEEL.dd);
      c.set(x + 1, y + 1, STEEL.dd);
    };
    /* a ratchet, 14 x 5: the round head at the left */
    const ratchet = (t, x = 0, y = 0) => art(t, x, y, ['.SSs..........', 'WSzSsSSSSSSSSs', 'SzKzsssssszszz', 'sSzszzzzzzzzz.', '.szz..........']);
    add('socket-set-case', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 39],
      su: [21, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, b - 13, 33, b, RED.m);
          c.row(b - 13, 3, 32, RED.hi);
          c.clear(2, b - 13);
          c.clear(33, b - 13);
          c.col(2, b - 12, b, RED.l);
          c.col(33, b - 12, b, RED.d);
          c.row(b, 2, 33, RED.dd);
          c.row(b - 7, 2, 33, RED.dd); // where the lid meets the tray
          c.row(b - 6, 2, 33, RED.l);
          c.frame(5, b - 11, 30, b - 9, RED.d); // a pressed rib
          c.row(b - 11, 5, 30, RED.l);
          latch(c, 7, b - 8);
          latch(c, 26, b - 8);
          dots(c, `4,${b - 3} 5,${b - 3} 20,${b - 1} 31,${b - 12} 15,${b - 4} 29,${b - 2}`, IRON.l); // chipped paint
          dots(c, `12,${b - 2} 24,${b - 4}`, RED.d);
          c.rect(13, 2, 22, 3, BLACK.m); // the handle
          c.row(2, 13, 22, BLACK.hi);
          c.rect(13, 4, 14, 4, STEEL.m);
          c.rect(21, 4, 22, 4, STEEL.m);
          return;
        }
        c.rect(2, 6, 33, 20, RED.m); // the lid thrown open, its inside toward us
        c.row(6, 3, 32, RED.hi);
        c.col(2, 7, 20, RED.l);
        c.col(33, 7, 20, RED.d);
        c.rect(4, 8, 31, 19, RED.dd);
        c.row(8, 4, 31, hex('#33100f'));
        c.rect(8, 14, 12, 15, STEEL.d); // the empty clips of the ratchet
        c.rect(22, 14, 26, 15, STEEL.d);
        c.rect(2, 21, 33, 30, hex('#2a2630')); // the tray, seen a little from above
        c.col(2, 21, 30, RED.l);
        c.col(33, 21, 30, RED.d);
        c.row(21, 2, 33, hex('#1c1a22'));
        [3, 3, 3, 3, 2, 2, 2].reduce((x, w, i) => {
          if (i !== 4) {
            c.rect(x, 23, x + w - 1, 23 + w - 1, STEEL.m); // a row of sockets, one missing
            c.row(23, x, x + w - 1, STEEL.hi);
            c.set(x + w - 1, 23 + w - 1, STEEL.dd);
            if (w > 2) c.set(x + 1, 24, hex('#1e1e26'));
          } else c.rect(x, 23, x + 1, 24, hex('#141218'));
          return x + w + 1;
        }, 5);
        c.rect(5, 27, 20, 28, STEEL.m); // the extension bar
        c.row(27, 5, 20, STEEL.hi);
        c.rect(5, 27, 6, 28, STEEL.d);
        c.rect(23, 27, 25, 28, STEEL.m);
        c.rect(27, 27, 29, 28, STEEL.m);
        dots(c, '23,27 27,27', STEEL.hi);
        c.rect(2, 31, 33, 36, RED.m); // the front of the tray
        c.row(31, 2, 33, RED.hi);
        c.row(36, 2, 33, RED.dd);
        c.col(33, 31, 36, RED.d);
        latch(c, 7, 32);
        latch(c, 26, 32);
        dots(c, '4,34 20,35 29,33', IRON.l);
        place(c, 14, 5, ratchet, -28, 7, 2, 18, 5);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(4, b - 13, 10, b, RED.m); // a thin red end
          c.row(b - 13, 4, 10, RED.hi);
          c.col(4, b - 12, b, RED.l);
          c.col(10, b - 12, b, RED.d);
          c.row(b, 4, 10, RED.dd);
          c.row(b - 7, 4, 10, RED.dd);
          c.row(b - 6, 4, 10, RED.l);
          c.rect(6, 2, 8, 3, BLACK.m);
          c.row(2, 6, 8, BLACK.hi);
          c.set(7, 4, STEEL.m);
          dots(c, `6,${b - 2} 8,${b - 10}`, IRON.l);
          return;
        }
        c.rect(2, b - 6, 14, b, RED.m); // the tray
        c.row(b - 6, 2, 14, RED.hi);
        c.col(2, b - 5, b, RED.l);
        c.row(b, 2, 14, RED.dd);
        c.col(14, b - 5, b, RED.d);
        for (const x of [4, 7, 10]) {
          c.rect(x, b - 8, x + 1, b - 7, STEEL.m); // sockets standing in it
          c.set(x, b - 8, STEEL.hi);
        }
        c.rect(14, b - 20, 17, b - 6, RED.m); // the lid upright
        c.col(14, b - 20, b - 6, RED.dd);
        c.col(17, b - 20, b - 6, RED.d);
        c.row(b - 20, 14, 17, RED.hi);
        c.col(18, b - 15, b - 11, BLACK.m); // the handle on its back
        place(c, 14, 5, ratchet, -70, 7, 2, 8, 9);
      },
      after(c, view, used) {
        if (view === 'used') dots(c, '5,22 9,22 13,22 11,2 12,1 12,3 13,2', SPARK); // glints
      },
    });
  }

  {
    const BS = { hi: hex('#7a7884'), l: hex('#56545e'), m: hex('#3a3842'), d: hex('#26242c'), dd: hex('#18161c') };
    const socket = (c, x, y) => {
      c.oval(x - 2, y - 2, x + 2, y + 2, BS.l);
      c.oval(x - 1, y - 1, x + 1, y + 1, hex('#101014'));
      dots(c, `${x - 1},${y - 2} ${x - 2},${y - 1}`, BS.hi);
      dots(c, `${x + 2},${y + 1} ${x + 1},${y + 2}`, BS.d);
    };
    /* the cross lying flat: an X, n pixels from its middle to each tip */
    const cross = (c, cx, cy, n, plus) => {
      const tips = plus ? [[-n, 0], [n, 0], [0, -n], [0, n]] : [[-n, -n], [n, n], [n, -n], [-n, n]];
      for (const [dx, dy] of tips) {
        for (const o of [-1, 1]) c.line(cx + (plus ? (dy ? o : 0) : o), cy + (plus ? (dx ? o : 0) : 0), cx + dx + (plus ? (dy ? o : 0) : o), cy + dy + (plus ? (dx ? o : 0) : 0), o < 0 ? BS.l : BS.d);
        c.line(cx, cy, cx + dx, cy + dy, BS.m);
      }
      c.rect(cx - 2, cy - 2, cx + 2, cy + 2, BS.m);
      dots(c, `${cx - 1},${cy - 1} ${cx + 1},${cy} ${cx},${cy + 2} ${cx - 2},${cy + 1} ${cx + 2},${cy - 2}`, C.rust); // rust at the joint
      dots(c, `${cx},${cy} ${cx - 2},${cy - 2}`, hex('#a8623a'));
      for (const [dx, dy] of tips) socket(c, cx + dx, cy + dy);
    };
    add('wheel-brace-cross', {
      res: 3,
      w: 30,
      h: 30,
      need: 'side used sideUsed',
      sh: 13,
      u: [36, 36],
      su: [36, 39],
      f(c, used) {
        if (!used) return cross(c, 14.5, 14.5, 10.5);
        c.oval(2, 2, 33, 33, hex('#24222a')); // a wheel
        c.oval(4, 4, 29, 29, hex('#34323c'));
        c.oval(5, 5, 31, 31, hex('#24222a'));
        c.oval(8, 8, 27, 27, STEEL.d);
        c.oval(9, 9, 26, 26, STEEL.m);
        c.oval(9, 9, 23, 23, STEEL.l);
        c.oval(11, 11, 24, 24, STEEL.m);
        c.oval(12, 12, 20, 20, STEEL.hi);
        c.oval(13, 13, 22, 22, STEEL.l);
        dots(c, '13,17 22,17 17,13 17,22', STEEL.hi); // the nuts
        cross(c, 17.5, 17.5, 9.5, true);
      },
      s(c, used) {
        if (!used) {
          hbar(c, 4, 25, 5, 7, BS); // edge-on: one arm along, the other coming at us
          for (const x of [2, 25]) {
            c.rect(x, 4, x + 2, 8, BS.l);
            c.row(4, x, x + 2, BS.hi);
            c.row(8, x, x + 2, BS.dd);
          }
          socket(c, 14.5, 6);
          c.oval(11, 3, 18, 9, BS.l);
          c.oval(12, 4, 17, 8, BS.m);
          c.oval(13, 5, 16, 7, hex('#101014'));
          dots(c, '12,4 13,3', BS.hi);
          dots(c, '11,7 18,5 10,6', C.rust);
          return;
        }
        c.rect(2, 2, 10, 36, hex('#24222a')); // the wheel, edge-on
        c.col(2, 3, 35, hex('#34323c'));
        c.col(3, 2, 36, hex('#3e3c46'));
        for (let y = 4; y < 36; y += 3) c.row(y, 4, 9, hex('#141218')); // the tread
        c.col(10, 2, 36, hex('#141218'));
        c.rect(11, 14, 12, 24, STEEL.m); // the hub
        c.col(11, 14, 24, STEEL.l);
        hbar(c, 13, 24, 18, 20, BS); // the arm on the nut
        c.rect(13, 17, 15, 21, BS.l);
        c.row(17, 13, 15, BS.hi);
        vbar(c, 24, 26, 5, 33, BS); // the arms across, turning
        for (const y of [3, 31]) {
          c.rect(23, y, 27, y + 3, BS.l);
          c.col(23, y, y + 3, BS.hi);
          c.col(27, y, y + 3, BS.dd);
        }
        c.rect(27, 18, 30, 20, BS.l);
        c.col(30, 18, 20, BS.d);
        dots(c, '25,18 24,20 26,19', C.rust);
      },
      after(c, view, used) {
        if (view === 'used') {
          for (const a of [20, 110, 200, 290]) {
            arc(c, 17.5, 17.5, 9.5, a, a + 40); // the arms a blur
            arc(c, 17.5, 17.5, 6.5, a + 5, a + 35);
          }
        } else if (view === 'sideUsed') dots(c, '30,5 32,7 33,10 30,31 32,29 33,26 20,6 19,9 20,30 19,27', MOVE);
      },
    });
  }

  {
    const PIT = { hi: hex('#7c7a86'), l: hex('#5a5862'), m: hex('#42404a'), d: hex('#2c2a34'), dd: hex('#1c1a22') };
    /* the pincers, 20 x 11: jaws to the left, handles apart */
    const flat = (t, x = 0, y = 0) => {
      thick(t, x + 6, y + 4, x + 17, y + 1, PIT); // the upper handle and its ball
      thick(t, x + 6, y + 6, x + 18, y + 9, PIT); // the lower one, a tack-lifter at its end
      t.oval(x + 16, y, x + 19, y + 3, PIT.l);
      t.set(x + 17, y + 1, PIT.hi);
      t.set(x + 19, y + 2, PIT.d);
      dots(t, `${x + 19},${y + 8} ${x + 19},${y + 10}`, PIT.l);
      t.oval(x, y + 1, x + 7, y + 9, PIT.m); // the round jaws
      t.oval(x + 1, y + 2, x + 5, y + 5, PIT.l);
      t.oval(x + 2, y + 3, x + 5, y + 7, null);
      for (let j = 3; j <= 7; j++) for (let i = 2; i <= 5; i++) if (((i - 3.5) / 2) ** 2 + ((j - 5) / 2.5) ** 2 <= 1) t.clear(x + i, y + j);
      t.set(x, y + 5, PIT.dd); // where they meet
      t.set(x + 1, y + 5, PIT.dd);
      dots(t, `${x + 2},${y + 2} ${x + 3},${y + 1}`, PIT.hi);
      dots(t, `${x + 4},${y + 9} ${x + 6},${y + 8} ${x + 10},${y + 4} ${x + 12},${y + 8} ${x + 3},${y + 8}`, PIT.dd); // pitted
      dots(t, `${x + 14},${y + 2} ${x + 9},${y + 7}`, C.rust);
      t.rect(x + 6, y + 4, x + 7, y + 6, PIT.l); // the pivot
      t.set(x + 6, y + 5, PIT.hi);
      t.set(x + 7, y + 6, PIT.dd);
    };
    add('carpenters-pincers', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      u: [36, 30],
      su: [21, 27],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        board(c, 2, 33, 22, 27);
        place(c, 20, 11, flat, -90, 0, 5, 14, 21);
        c.rect(14, 16, 14, 22, STEEL.l); // the bent nail coming out
        c.set(13, 15, STEEL.l);
        c.set(12, 14, STEEL.hi);
        c.set(14, 22, hex('#33241a'));
      },
      s(c, used) {
        if (!used) {
          hbar(c, 8, 20, 3, 5, PIT); // from above: the handles one over the other
          c.rect(2, 2, 8, 6, PIT.m);
          c.row(2, 2, 8, PIT.hi);
          c.row(6, 2, 8, PIT.dd);
          c.col(2, 3, 5, PIT.l);
          c.row(4, 2, 7, PIT.dd);
          c.oval(18, 2, 21, 6, PIT.l);
          c.set(19, 3, PIT.hi);
          dots(c, '12,4 16,3', PIT.dd);
          return;
        }
        board(c, 2, 18, 19, 24);
        vbar(c, 9, 11, 2, 12, PIT); // edge-on: the handles straight up
        c.oval(8, 2, 12, 5, PIT.l);
        c.set(9, 3, PIT.hi);
        c.rect(7, 11, 13, 17, PIT.m); // the head rocking on the board
        c.col(7, 11, 17, PIT.hi);
        c.col(13, 11, 17, PIT.dd);
        c.row(17, 7, 13, PIT.dd);
        c.col(10, 13, 17, PIT.dd);
        c.col(10, 18, 19, STEEL.l); // the nail
      },
      after(c, view, used) {
        if (view === 'used') {
          arc(c, 14, 20, 17, 30, 62);
          arc(c, 14, 20, 13, 24, 54);
        } else if (view === 'sideUsed') dots(c, '4,12 3,14 16,12 17,14', MOVE);
      },
    });
  }

  {
    const TIN = { hi: hex('#dcdfe0'), l: hex('#b0b3b6'), m: hex('#8f9296'), d: hex('#65686e'), dd: hex('#44464c') };
    /* the tin snips, 23 x 11: short heavy blades to the left, springy handles */
    const flat = (t, x = 0, y = 0, curled = true) => {
      thick(t, x + 9, y + 4, x + 20, y + 1, STEEL); // the handles, bowed apart
      thick(t, x + 9, y + 6, x + 20, y + 9, STEEL);
      dots(t, `${x + 21},${y + 1} ${x + 22},${y + 2} ${x + 22},${y + 3} ${x + 21},${y + 4}`, STEEL.m); // their curled ends
      dots(t, `${x + 21},${y + 9} ${x + 22},${y + 8} ${x + 22},${y + 7} ${x + 21},${y + 6}`, STEEL.d);
      t.poly([[x, y + 3], [x + 9, y + 2], [x + 10, y + 5], [x + 3, y + 5]], STEEL.m); // the upper blade
      t.line(x, y + 3, x + 9, y + 2, STEEL.hi);
      t.line(x + 2, y + 5, x + 9, y + 5, STEEL.dd);
      t.poly([[x + 1, y + 7], [x + 4, y + 6], [x + 10, y + 6], [x + 9, y + 8]], STEEL.d); // the lower one
      t.line(x + 1, y + 7, x + 4, y + 6, STEEL.l);
      t.row(y + 8, x + 4, x + 9, STEEL.dd);
      t.rect(x + 8, y + 4, x + 10, y + 6, IRON.l); // the bolt
      t.set(x + 8, y + 4, STEEL.hi);
      t.set(x + 10, y + 6, IRON.dd);
      dots(t, `${x + 14},${y + 3} ${x + 16},${y + 8}`, STEEL.dd);
      if (curled) art(t, x, y + 4, ['Tt.', '.Tt', 'T.t', '.t.'], { T: TIN.hi, t: TIN.l }); // a curl of tin caught in the blades
    };
    add('tin-snips-compound', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      u: [42, 24],
      su: [21, 24],
      f(c, used) {
        if (!used) return flat(c, 2, 2);
        c.poly([[2, 12], [24, 12], [20, 16], [2, 16]], TIN.m); // a sheet of tin
        c.line(2, 12, 24, 12, TIN.hi);
        c.row(16, 2, 20, TIN.dd);
        c.row(13, 3, 12, TIN.l);
        c.line(13, 14, 22, 14, TIN.dd); // the cut
        art(c, 20, 15, ['T...', 'tT..', '.tT.', 't.T.', '.tT.', '..t.'], { T: TIN.hi, t: TIN.l }); // the offcut curling away
        flat(c, 17, 9, false);
      },
      s(c, used) {
        if (!used) {
          hbar(c, 2, 23, 3, 5, STEEL); // from above: one straight bar
          c.rect(2, 3, 10, 5, STEEL.m);
          c.row(3, 2, 10, STEEL.hi);
          c.row(5, 2, 10, STEEL.dd);
          c.rect(10, 2, 12, 6, IRON.l);
          c.set(10, 2, STEEL.hi);
          c.row(6, 10, 12, IRON.dd);
          c.set(2, 4, TIN.hi);
          return;
        }
        c.rect(2, 13, 18, 14, TIN.m); // the sheet, edge-on
        c.row(13, 2, 18, TIN.hi);
        c.rect(8, 5, 12, 12, STEEL.m); // the blades end-on, one above, one below
        c.col(8, 5, 12, STEEL.hi);
        c.col(12, 5, 12, STEEL.dd);
        c.row(5, 8, 12, STEEL.l);
        c.rect(9, 15, 13, 19, STEEL.d);
        c.col(9, 15, 19, STEEL.l);
        c.row(19, 9, 13, STEEL.dd);
        c.rect(9, 8, 11, 10, IRON.l);
        art(c, 4, 15, ['.T.', 'T.t', 't.T', '.Tt', '..T', '.t.'], { T: TIN.hi, t: TIN.l });
      },
      after(c, view, used) {
        if (view === 'used') dots(c, '14,10 12,9 16,8 10,11', SPARK);
        else if (view === 'sideUsed') dots(c, '5,11 15,11 3,10', SPARK);
      },
    });
  }

  /*NEXT*/
  return done();
};
