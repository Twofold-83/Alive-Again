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
          place(c, 7, 18, club, 24, 3, 17, 23, b);
          return;
        }
        log(c, 9, 29, 21, 20);
        froe(c, 4, 18, 24, 14);
        place(c, 7, 18, club, -118, 3, 17, 24, 17);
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

  /*NEXT*/
  return done();
};
