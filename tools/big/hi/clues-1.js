/* Clues and small things, part 1 — keys and locks, papers and photographs, coins and rings, lockets, lights —
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas.
 * Writing and print are rows of specks, never letters. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const pal = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
  const inOval = (x, y, x0, y0, x1, y1) => ((x - (x0 + x1) / 2) / ((x1 - x0 + 1) / 2)) ** 2 + ((y - (y0 + y1) / 2) / ((y1 - y0 + 1) / 2)) ** 2 <= 1;
  /** A round plate: light along its upper left rim, dark along its lower right. */
  const disc = (c, x0, y0, x1, y1, p, k = 1) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (inOval(x, y, x0, y0, x1, y1)) c.set(x, y, !inOval(x - k, y - k, x0, y0, x1, y1) ? p.l : !inOval(x + k, y + k, x0, y0, x1, y1) ? p.d : p.m);
  };
  /** A ring t thick, lit from the upper left. */
  const ring = (c, x0, y0, x1, y1, t, p) => {
    const inn = (x, y) => inOval(x, y, x0 + t, y0 + t, x1 - t, y1 - t),
      out = (x, y) => inOval(x, y, x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (out(x, y) && !inn(x, y)) {
          const li = !out(x - 1, y - 1) || inn(x + 1, y + 1),
            dk = !out(x + 1, y + 1) || inn(x - 1, y - 1);
          c.set(x, y, li && !dk ? p.l : dk && !li ? p.d : p.m);
        }
  };
  /** Draw a thing on a canvas of its own and turn it by deg (clockwise) about its middle, the middle put on cx, cy of c. */
  const tilted = (c, w, h, draw, deg, cx, cy) => {
    const t = canvas(w, h),
      co = Math.cos((deg * Math.PI) / 180),
      si = Math.sin((deg * Math.PI) / 180);
    draw(t);
    for (let Y = 0; Y < c.h; Y++)
      for (let X = 0; X < c.w; X++) {
        const p = t.get(Math.round(w / 2 - 0.5 + (X - cx) * co + (Y - cy) * si), Math.round(h / 2 - 0.5 - (X - cx) * si + (Y - cy) * co));
        if (p) c.set(X, Y, p);
      }
  };
  /** A line of writing: little words of 1 to 3 specks with gaps between. */
  const print = (c, x0, x1, y, seed, col) => {
    const r = rnd(seed);
    for (let x = x0; x <= x1; ) {
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n && x <= x1; i++, x++) if (c.get(x, y)) c.set(x, y, col);
      x++;
    }
  };
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pl) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pl[ch] && c.set(x + i, y + j, pl[ch])));
  };
  /** The letters h l m d k of a picture stand for the five tones of p. */
  const tones = (p, more = {}) => ({ h: p.hi, l: p.l, m: p.m, d: p.d, k: p.dd, ...more });
  /** Cut a ragged edge: the right side of rows y0…, each row loses n[i] pixels counted from x1 leftwards. */
  const tearR = (c, x1, y0, n) => n.forEach((k, i) => k > 0 && c.clearRect(x1 - k + 1, y0 + i, x1, y0 + i));
  const tearL = (c, x0, y0, n) => n.forEach((k, i) => k > 0 && c.clearRect(x0, y0 + i, x0 + k - 1, y0 + i));
  /** …and the bottom of columns x0…, each column loses n[i] pixels counted from y1 upwards; the top likewise. */
  const tearB = (c, x0, y1, n) => n.forEach((k, i) => k > 0 && c.clearRect(x0 + i, y1 - k + 1, x0 + i, y1));
  const tearT = (c, x0, y0, n) => n.forEach((k, i) => k > 0 && c.clearRect(x0 + i, y0, x0 + i, y0 + k - 1));
  /** Colour the drawn pixels that touch nothing (within the box): the lip of a tear, the char of a burn. */
  const lip = (c, x0, y0, x1, y1, col, reach = 1, from = null) => {
    const hit = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (!c.get(x, y)) continue;
        let near = false;
        for (let j = -reach; j <= reach && !near; j++)
          for (let i = -reach; i <= reach && !near; i++) {
            const X = x + i,
              Y = y + j;
            if (Math.abs(i) + Math.abs(j) > reach || X < x0 || Y < y0 || X > x1 || Y > y1) continue;
            if (!c.get(X, Y) || (from && c.get(X, Y) === from)) near = true;
          }
        if (near) hit.push([x, y]);
      }
    for (const [x, y] of hit) c.set(x, y, col);
  };

  const IRON = pal('#9a9ca6', '#6e6f7c', '#4e4e5a', '#383842', '#26262e'),
    STEEL = pal('#dcdfe4', '#b4b8c0', '#8b8e98', '#62656f', '#44464e'),
    BRASS = pal('#e6cf80', '#c6a44c', '#9a7a34', '#6e5524', '#4a3818'),
    GOLD = pal('#f0dc8c', '#d4b250', '#b8963a', '#84682a', '#5a461c'),
    RUST = pal('#c88450', '#a66238', '#84482a', '#5e321e', '#3e2114'),
    BONE = pal('#f0ead4', '#d8d0b4', '#b8ae90', '#8f866c', '#665f4c'),
    PG = pal('#e2dac2', '#d4cab0', '#c2b89c', '#a39a82', '#857c68'),
    INK = hex('#4a4640'),
    FADE = hex('#8a836e'),
    BLOOD = pal('#c0392f', '#a32a25', '#8f1d1d', '#6a1416', '#480d10');

  /* ---------- keys ---------- */
  {
    /** A key lying on its side: bow(c) draws the bow in x 2…11, the shank runs on to x 30 and may bend by off(x) rows,
     * the bit hangs under it from column 23: rows of '#'. */
    const key = (c, p, bow, bit, off = () => 0, o = {}) => {
      bow(c);
      for (let x = o.from || 12; x <= (o.to || 30); x++) {
        const y = 7 + off(x);
        c.set(x, y, p.l);
        c.set(x, y + 1, p.m);
        c.set(x, y + 2, p.d);
      }
      bit.forEach((r, j) =>
        [...r].forEach((ch, i) => {
          if (ch !== '#') return;
          const x = 23 + i,
            y = 10 + j + off(x);
          if (y > c.h - 3) return;
          c.set(x, y, r[i - 1] !== '#' ? p.l : (bit[j + 1] || '')[i] !== '#' || r[i + 1] !== '#' ? p.d : p.m);
        }),
      );
    };
    const collar = (c, x, p, y = 6, n = 5) => {
      c.col(x, y, y + n - 1, p.m);
      c.set(x, y, p.l);
      c.set(x, y + 1, p.hi);
      c.set(x, y + n - 1, p.dd);
      c.set(x, y + n - 2, p.d);
    };
    const up = (x) => (x < 21 ? 0 : -Math.round((x - 20) * 0.4)); // bent once too often

    add('key-skeleton', {
      res: 3,
      w: 33,
      h: 18,
      need: 'used',
      f(c, used) {
        const p = IRON,
          off = used ? up : () => 0;
        key(
          c,
          p,
          () => {
            ring(c, 2, 2, 11, 14, 3, p);
            dots(c, '4,4 5,3', p.hi);
            dots(c, '9,12 8,13', p.dd);
          },
          ['##.##.#', '##.##.#', '##.##.#', '##.##..', '##.##..', '#..#...'],
          off,
        );
        collar(c, 12, p, 5, 7);
        collar(c, 13, p);
        collar(c, 16, p);
        c.col(30, 6 + off(30), 10 + off(30), p.m); // the knob at the tip
        c.set(30, 6 + off(30), p.l);
        c.set(30, 10 + off(30), p.dd);
        dots(c, '19,7 20,7', p.hi);
        dots(c, '18,9 7,2 3,10', RUST.m); // a little rust
        if (used) dots(c, '21,6 22,9', p.dd); // the kink
      },
    });

    add('key-brass-ornate', {
      res: 3,
      w: 33,
      h: 18,
      need: 'used',
      f(c, used) {
        const p = GOLD,
          off = used ? up : () => 0;
        key(
          c,
          p,
          () => {
            disc(c, 5, 2, 11, 7, p); // the trefoil: three leaves
            disc(c, 5, 9, 11, 14, p);
            disc(c, 2, 5, 8, 11, p);
            c.rect(8, 7, 11, 9, p.m);
            for (const [x, y] of [
              [7, 4],
              [7, 11],
              [4, 7],
            ]) {
              c.clearRect(x, y, x + 1, y + 1);
              dots(c, `${x - 1},${y - 1}`, p.hi);
              dots(c, `${x + 2},${y + 2}`, p.dd);
            }
            c.rect(9, 7, 10, 9, p.d); // the knot in the middle
            c.set(9, 8, p.hi);
            c.set(10, 8, p.l);
          },
          ['#######', '#.###.#', '###.###', '#.###.#', '##.#.##', '##...##'],
          off,
        );
        collar(c, 12, p, 5, 7);
        collar(c, 14, p);
        collar(c, 15, p, 5, 7);
        collar(c, 17, p);
        collar(c, 21, p);
        c.col(30, 6 + off(30), 10 + off(30), p.m);
        c.set(30, 6 + off(30), p.hi);
        c.set(30, 10 + off(30), p.dd);
        dots(c, '18,7 19,7 24,7', p.hi);
        if (used) dots(c, '22,9 23,5', p.dd);
      },
    });

    add('key-rusty', {
      res: 3,
      w: 33,
      h: 18,
      need: 'used',
      f(c, used) {
        const p = RUST,
          bow = () => {
            ring(c, 2, 2, 11, 14, 3, p);
            c.clearRect(2, 9, 3, 11); // a bite rusted out of the bow
            dots(c, '4,9 4,11 4,10', p.dd);
          },
          bit = ['##.##.#', '##.##.#', '##.#...', '#..#...', '#......'],
          sag = (x) => (x < 20 ? 0 : Math.round((x - 19) * 0.22));
        if (!used) {
          key(c, p, bow, bit, sag);
          dots(c, '19,7 19,8 19,9 20,9', p.dd); // the crack it will break at
          c.set(20, 7, p.hi);
        } else {
          key(c, p, bow, [], () => -1, { to: 17 }); // snapped: the bow end…
          c.clear(17, 6);
          c.clear(16, 6);
          c.set(16, 7, p.l);
          c.set(17, 8, p.dd);
          key(c, p, () => {}, bit.slice(0, 3), (x) => 3 + Math.round((x - 20) * 0.1), { from: 20 }); // …and the bit end, dropped
          c.clear(20, 12);
          c.set(20, 11, p.dd);
          c.set(21, 10, p.hi);
        }
        collar(c, 12, p, used ? 4 : 5, 7);
        collar(c, 14, p, used ? 5 : 6);
        c.speckle(2, 2, 30, 15, IRON.m, 7, 3); // what iron still shows
        c.speckle(2, 2, 30, 15, p.hi, 11, 8); // fresh rust
        c.speckle(2, 2, 30, 15, p.dd, 9, 5); // pits
      },
    });

    add('key-bone', {
      res: 3,
      w: 33,
      h: 18,
      need: 'used',
      f(c, used) {
        const p = BONE,
          off = used ? up : () => 0;
        key(
          c,
          p,
          () => {
            art(
              c,
              2,
              2,
              ['..hllmm...', '.hhlllmm..', 'hhllllmmd.', 'hlllllmmd.', 'lkkklkkkd.', 'lkkkmkkkd.', 'llkmmmkmd.', 'lllmkmmdd.', '.llmmmmd..', '.lkmkmkd..', '.lmlmlmd..', '.mkmkmkd..', '..mmddd...'],
              tones(p),
            );
          },
          ['##.#.##', '#..#..#', '#..#..#', '...#...'],
          off,
        );
        c.rect(11, 7, 12, 9, p.m); // where the skull meets the shaft
        c.row(7, 11, 12, p.l);
        c.row(9, 11, 12, p.d);
        collar(c, 13, p, 6, 5);
        const o = off(30); // the knuckle at the tip
        c.rect(29, 6 + o, 30, 10 + o, p.m);
        dots(c, `29,${6 + o} 30,${6 + o} 29,${7 + o}`, p.l);
        dots(c, `29,${10 + o} 30,${10 + o} 30,${9 + o}`, p.d);
        c.set(30, 8 + o, p.dd);
        dots(c, '17,7 18,7 19,7', p.hi);
        dots(c, '16,9 20,8 25,8', p.d); // old cracks in the bone
        if (used) dots(c, '21,6 22,9 22,8', p.dd);
      },
    });

    const SIL = STEEL,
      RIB = pal('#b8586a', '#98404e', '#7a2c3c', '#5a1e2c', '#3e141e');
    add('key-tiny', {
      res: 4,
      w: 28,
      h: 20,
      need: 'used',
      u: [28, 24],
      f(c, used) {
        const p = SIL;
        if (!used) {
          ring(c, 2, 8, 9, 16, 2, p); // the bow
          dots(c, '3,9 4,9', p.hi);
          c.row(11, 10, 24, p.l); // the shank
          c.row(12, 10, 24, p.d);
          c.col(10, 10, 13, p.m);
          c.set(10, 10, p.hi);
          c.col(12, 10, 13, p.m);
          c.set(12, 10, p.hi);
          c.set(12, 13, p.dd);
          c.set(10, 13, p.dd);
          c.set(25, 11, p.m);
          c.set(25, 12, p.dd);
          art(c, 19, 13, ['l.lm', 'm.md', 'mdmd', 'm..d'], tones(p)); // the bit
          // the ribbon, tied in a bow through the key
          art(
            c,
            2,
            2,
            ['.ll....mm......', 'lmml..lmmd.....', 'lmmmmlmmmd.....', '.mdmkkmdd......', '..dmkkm........', '..lmmdmm.......', '..lm..dmm......', '..md...dml.....', '........dml....', '.........dmml..', '..........ddmm.', '............dd.'],
            tones(RIB),
          );
          c.set(3, 9, RIB.m);
          c.set(4, 8, RIB.m);
          return;
        }
        ring(c, 9, 2, 17, 9, 2, p); // turned in its lock: the bow up, the ribbon hanging loose
        dots(c, '10,3 11,3', p.hi);
        c.col(13, 10, 21, p.l);
        c.col(14, 10, 21, p.d);
        c.row(10, 12, 15, p.m);
        c.set(12, 10, p.hi);
        c.row(12, 12, 15, p.m);
        c.set(12, 12, p.hi);
        c.set(15, 12, p.dd);
        c.set(15, 10, p.dd);
        art(c, 15, 16, ['llmm', '....', 'mmmd', 'mdd.', 'mmmd'], tones(p));
        art(
          c,
          2,
          3,
          ['.......lm.......', '......lmm.......', '.....lmd........', '....lmd.........', '...lmd..........', '..lmd...........', '..lmm...........', '...mml..........', '....dml.........', '....dmm.........', '...lmd..........', '..lmd...........', '..mdd...........'],
          tones(RIB),
        );
        art(c, 16, 4, ['ml....', 'dml...', '.dml..', '..dml.', '...dml', '...dmm', '..dmd.', '..md..'], tones(RIB));
      },
    });

    /** A small key hanging by its bow from x, y, its foot drifting dx to one side. */
    const hung = (c, x, y, dx, len, p, side) => {
      for (let i = 0; i < len; i++) {
        const sx = Math.round(x - 1 + (dx * i) / len);
        c.set(sx, y + 5 + i, p.l);
        c.set(sx + 1, y + 5 + i, p.d);
        if (i >= len - 5 && i !== len - 3 && i !== len - 1) {
          c.set(sx + (side > 0 ? 2 : -1), y + 5 + i, p.m);
          c.set(sx + (side > 0 ? 3 : -2), y + 5 + i, i === len - 2 ? p.d : p.l);
        }
      }
      ring(c, x - 3, y, x + 2, y + 5, 2, p);
      c.set(x - 2, y + 1, p.hi);
    };
    add('key-ring', {
      res: 3,
      w: 24,
      h: 27,
      need: 'used',
      f(c, used) {
        ring(c, 4, 2, 17, 12, 2, IRON); // the jailer's ring
        dots(c, '6,4 7,3 8,3', IRON.hi);
        dots(c, '14,10 15,9', IRON.dd);
        hung(c, 16, 8, 4, 11, IRON, 1);
        hung(c, 6, 8, -3, 11, RUST, -1);
        if (!used) hung(c, 11, 10, 0, 10, GOLD, 1); // the one that gets taken
        else dots(c, '10,11 11,11', IRON.hi); // the ring worn bright where it hung
      },
    });
  }

  return done();
};
