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
          arc(c, 37, 7, 30, 172, 190);
          arc(c, 37, 7, 24, 168, 184);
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
          arc(c, 36, 9, 28, 168, 186);
          arc(c, 36, 9, 22, 164, 180);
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
        block(c, 8, 45, 29, 16);
        pitch(c, 15, 16, 29);
        c.poly([[2, 30], [7, 27], [8, 33], [3, 35]], STONE.m); // the flake breaking off
        c.line(2, 30, 7, 27, STONE.hi);
        c.line(3, 35, 8, 33, STONE.dd);
        place(c, 22, 14, flat, -22, 4, 13, 17, 15);
      },
      s(c, used) {
        if (!used) return end(c, 4, 2);
        block(c, 8, 29, 29, 16);
        pitch(c, 15, 18, 29);
        c.poly([[2, 29], [6, 27], [7, 32], [3, 33]], STONE.m);
        c.line(2, 29, 6, 27, STONE.hi);
        end(c, 11, 4);
      },
      after(c, view, used) {
        if (view === 'used') {
          dots(c, '10,24 5,23 12,26 22,25 24,27 3,25', STONE.l);
          dots(c, '8,22 21,23', STONE.hi);
          arc(c, 38, 6, 27, 176, 192);
          arc(c, 38, 6, 21, 172, 186);
        } else if (view === 'sideUsed') {
          dots(c, '10,24 5,23 12,26 22,25 24,27 3,25', STONE.l);
          dots(c, '8,22 21,23', STONE.hi);
        }
      },
    });
  }

  /*NEXT*/
  return done();
};
