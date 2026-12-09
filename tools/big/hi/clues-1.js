/* Clues and small things, part 1 — keys and locks, papers and photographs, coins and rings, lockets, lights —
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas.
 * Writing and print are rows of specks, never letters. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;
  const K = C.K;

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

  /** Tint the drawn pixels by how near they are to nothing (within the box): cols[0] touches it, cols[1] is one in… */
  const edge = (c, x0, y0, x1, y1, cols) => {
    const hit = [],
      n = cols.length;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (!c.get(x, y)) continue;
        let best = n + 1;
        for (let j = -n; j <= n; j++)
          for (let i = -n; i <= n; i++) {
            const X = x + i,
              Y = y + j,
              d = Math.abs(i) + Math.abs(j);
            if (d < best && d <= n && X >= x0 && Y >= y0 && X <= x1 && Y <= y1 && !c.get(X, Y)) best = d;
          }
        if (best <= n && cols[best - 1]) hit.push([x, y, cols[best - 1]]);
      }
    for (const [x, y, col] of hit) c.set(x, y, col);
  };
  /** A flat sheet: lit along the top and left, shaded along the bottom and right. */
  const sheet = (c, x0, y0, x1, y1, p) => {
    c.rect(x0, y0, x1, y1, p.l);
    c.row(y0, x0, x1, p.hi);
    c.col(x0, y0, y1, p.hi);
    c.col(x1, y0, y1, p.m);
    c.row(y1, x0, x1, p.d);
  };
  /** A thing torn in two: draw(t) on a canvas w x h; what lies right of the ragged cut slips gap right and drop down. */
  const inTwo = (c, w, h, draw, at, gap, drop, jag, lipCol) => {
    const t = canvas(w, h);
    draw(t);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = t.get(x, y),
          cut = at + jag[y % jag.length];
        if (!p) continue;
        const col = lipCol && (x === cut - 1 || x === cut) ? lipCol : p;
        if (x < cut) c.set(x, y, col);
        else c.set(x + gap, y + drop, col);
      }
  };

  /* ---------- locks ---------- */
  {
    const SLATE = pal('#a9b0bc', '#7f8794', '#5f6672', '#444a55', '#2e323a');
    /** The shackle: an arch from row top, its legs down to row foot; sprung: the left leg ends short. */
    const shackle = (c, top, foot, sprung, p = STEEL) => {
      ring(c, 5, top, 18, top + 13, 3, p);
      c.clearRect(5, top + 6, 18, top + 13);
      for (const [x, to] of [
        [5, sprung ? foot - 5 : foot],
        [16, foot],
      ]) {
        c.col(x, top + 6, to, p.l);
        c.col(x + 1, top + 6, to, p.m);
        c.col(x + 2, top + 6, to, p.d);
      }
      dots(c, `7,${top + 2} 8,${top + 1} 9,${top + 1}`, p.hi);
      if (sprung) {
        c.row(foot - 6, 5, 7, p.dd); // the notch the bolt held
        c.row(foot - 5, 5, 7, p.m);
        c.set(7, foot - 5, p.d);
      }
    };
    /** A padlock from the front, standing on the bottom of the canvas. */
    const padlock = (c, open, p, rusty) => {
      const b = c.h - 3,
        t = b - 11;
      shackle(c, 2, t - 1, open);
      c.rect(2, t, 21, b, p.m);
      c.row(t, 2, 21, p.l);
      c.row(t, 2, 9, p.hi);
      c.col(2, t, b, p.l);
      c.row(b, 2, 21, p.dd);
      c.row(b - 1, 3, 21, p.d);
      c.col(21, t + 1, b, p.d);
      c.row(t + 2, 3, 20, p.d); // the cap riveted on
      c.row(t + 3, 3, 20, p.l);
      for (const [x, y] of [
        [4, t + 5],
        [19, t + 5],
        [4, b - 2],
        [19, b - 2],
      ]) {
        c.set(x, y, p.hi); // rivets
        c.set(x, y + 1, p.dd);
      }
      disc(c, 9, t + 4, 14, b - 1, BRASS); // the keyhole plate
      c.rect(11, t + 5, 12, t + 6, K);
      c.col(11, t + 7, b - 2, K);
      c.set(12, t + 7, BRASS.dd);
      if (open) {
        c.row(t, 5, 7, K); // the hole the leg sprang from
        c.row(t, 4, 4, p.d);
      }
      if (rusty) {
        c.speckle(2, t, 21, b, RUST.m, 6, 4);
        c.speckle(2, t + 4, 21, b, RUST.d, 9, 7);
        dots(c, `13,${b - 1} 12,${b - 1} 12,${b} 16,${t + 1} 17,${t + 1} 6,${b - 1}`, RUST.l);
        dots(c, `5,${t - 2} 17,${t - 3} 16,6 6,5`, RUST.m);
      }
    };
    /** …and from its narrow side: the shackle is one bar. */
    const padSide = (c, open, p, rusty) => {
      const b = c.h - 3,
        t = b - 11,
        top = 2,
        foot = open ? t - 5 : t - 1;
      if (open) c.rect(7, foot + 1, 8, t - 1, STEEL.dd); // the far leg, still in
      c.col(6, top + 1, foot, STEEL.l);
      c.col(7, top, foot, STEEL.m);
      c.col(8, top, foot, STEEL.m);
      c.col(9, top + 1, foot, STEEL.d);
      c.set(7, top, STEEL.l);
      c.set(6, top + 2, STEEL.hi);
      c.set(7, top + 1, STEEL.hi);
      if (open) c.row(foot, 6, 9, STEEL.dd);
      c.rect(2, t, 12, b, p.m);
      c.row(t, 2, 12, p.l);
      c.row(t, 2, 6, p.hi);
      c.col(2, t, b, p.l);
      c.row(b, 2, 12, p.dd);
      c.row(b - 1, 3, 12, p.d);
      c.col(12, t + 1, b, p.d);
      c.row(t + 2, 3, 11, p.d);
      c.row(t + 3, 3, 11, p.l);
      c.col(7, t + 4, b - 1, p.d); // the seam of the two halves
      c.col(6, t + 4, b - 1, p.l);
      dots(c, `4,${t + 6} 10,${t + 6} 4,${b - 2} 10,${b - 2}`, p.hi);
      dots(c, `4,${t + 7} 10,${t + 7} 4,${b - 1} 10,${b - 1}`, p.dd);
      if (rusty) {
        c.speckle(2, t, 12, b, RUST.m, 6, 2);
        dots(c, `8,${b - 1} 9,${b} 5,${t + 1}`, RUST.l);
      }
    };
    add('padlock-heavy', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [24, 27],
      su: [15, 27],
      f: (c, used) => padlock(c, used, IRON, true),
      s: (c, used) => padSide(c, used, IRON, true),
    });
    add('padlock-open', {
      res: 3,
      w: 24,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [24, 24],
      su: [15, 24],
      f: (c, used) => padlock(c, !used, SLATE, false),
      s: (c, used) => padSide(c, !used, SLATE, false),
    });
    add('lock-combination', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      u: [24, 27],
      f(c, used) {
        const p = BRASS,
          b = c.h - 3,
          t = b - 12;
        shackle(c, 2, t - 1, used);
        c.rect(3, t, 20, b, p.m);
        c.rect(2, t + 2, 21, b - 2, p.m);
        c.row(t, 4, 19, p.l);
        c.row(t, 4, 10, p.hi);
        c.col(2, t + 2, b - 2, p.l);
        c.set(3, t + 1, p.l);
        c.row(b, 4, 19, p.dd);
        c.row(b - 1, 4, 20, p.d);
        c.col(21, t + 2, b - 2, p.d);
        disc(c, 6, t + 1, 17, b - 1, IRON, 1); // the dial
        c.oval(7, t + 2, 16, b - 2, IRON.dd);
        const cx = 11.5,
          cy = t + 6.5;
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          c.set(Math.round(cx + Math.sin(a) * 4.4 - 0.01), Math.round(cy - Math.cos(a) * 4.4 - 0.01), i % 3 ? STEEL.m : C.white); // the numbers round the wheel
        }
        disc(c, 9, t + 4, 14, b - 4, STEEL); // the knob
        c.rect(11, t + 6, 12, t + 7, STEEL.d);
        c.set(10, t + 5, STEEL.hi);
        c.set(11, t, C.red); // the mark to turn them to
        c.set(12, t, C.red);
        c.set(11, t + 1, C.red);
        c.set(12, t + 1, hex('#7a241e'));
        if (used) {
          c.row(t, 5, 7, K);
          c.set(4, t, p.d);
        }
      },
    });
  }

  /* ---------- papers ---------- */
  {
    const CHAR = hex('#1f1a18'),
      SCORCH = hex('#5a3a22'),
      TAN = hex('#a8875a');
    /** Handwriting on every third row from y, between the margins, with a faint rule under each line. */
    const written = (c, x0, x1, y0, y1, seed, rule = PG.m, ink = INK) => {
      for (let y = y0, i = 0; y <= y1; y += 3, i++) {
        if (rule) for (let x = x0; x <= x1; x++) if (c.get(x, y + 1)) c.set(x, y + 1, rule);
        print(c, x0, x1 - (i % 3 === 2 ? 5 : 0), y, seed + i * 7, ink);
      }
    };
    add('torn-page', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      u: [24, 24],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          sheet(c, 3, 2, 23, b, PG);
          written(c, 6, 21, 5, b - 2, 3);
          c.row(3, 15, 21, FADE); // the date
          tearL(c, 3, 2, [0, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 1, 1, 0, 0, 2, 1, 0, 0, 1]); // ripped out of its binding
          tearB(c, 3, b, [0, 0, 1, 0, 1, 2, 2, 3, 2, 4, 5, 4, 6, 7, 6, 8, 9, 8, 10, 11, 12]); // and across
          edge(c, 3, 2, 5, b, [PG.hi]);
          edge(c, 3, b - 13, 23, b, [PG.hi, PG.m]);
          dots(c, '22,3 23,3 23,4', PG.d); // a dog's ear
          dots(c, '17,9 18,9 18,10 17,10 19,10', hex('#b9a98a')); // a tear stain
        } else {
          const t = b - 10; // all that is left of it
          sheet(c, 3, t, 20, b, PG);
          written(c, 6, 18, t + 3, b - 1, 3);
          tearL(c, 3, t, [0, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0]);
          tearB(c, 3, b, [0, 1, 1, 2, 4, 5, 4, 6, 7, 6, 5, 7, 8, 7, 9, 9, 10, 10]);
          tearR(c, 20, t, [2, 1, 2, 3]);
          edge(c, 3, t, 20, b, [PG.hi, PG.m]);
          c.row(t, 4, 17, PG.hi);
        }
      },
    });
    add('burnt-letter', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      u: [24, 24],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          sheet(c, 3, 2, 23, b, PG);
          written(c, 5, 21, 4, b - 2, 11, null);
          c.row(11, 4, 22, PG.m); // it was folded in three
          c.row(12, 4, 22, PG.hi);
          tearR(c, 23, 2, [3, 2, 1, 0, 0, 1, 1, 2, 4, 5, 4, 6, 7, 9, 10, 10, 12, 13, 15, 16]); // the fire ate it from the corner
          tearB(c, 3, b, [0, 0, 1, 2, 2, 1, 3, 3, 4]);
          c.clearRect(15, 6, 16, 7); // a hole burnt through
          c.clear(17, 7);
          edge(c, 3, 2, 23, b, [CHAR, SCORCH, TAN]);
          c.col(3, 2, b - 4, PG.hi);
          c.row(2, 4, 17, PG.hi);
          dots(c, '14,19 15,20 16,20 20,21 21,21 12,21', hex('#6a6660')); // ash
          dots(c, '19,13 13,17', C.flame); // still glowing
        } else {
          const t = b - 13; // burnt down to a corner
          sheet(c, 3, t, 17, b - 2, PG);
          written(c, 5, 15, t + 2, b - 4, 11, null);
          tearR(c, 17, t, [1, 0, 0, 1, 2, 3, 5, 6, 8, 9, 11, 12]);
          tearB(c, 3, b - 2, [0, 0, 1, 2, 3]);
          c.clearRect(11, t + 3, 12, t + 4);
          edge(c, 3, t, 17, b - 2, [CHAR, SCORCH, TAN]);
          c.col(3, t, b - 5, PG.hi);
          c.row(t, 4, 9, PG.hi);
          c.row(b, 6, 20, hex('#55524e')); // the rest is ash
          c.row(b - 1, 9, 18, hex('#6a6660'));
          dots(c, `11,${b - 2} 12,${b - 2} 15,${b - 2} 20,${b - 1} 21,${b}`, hex('#6a6660'));
          dots(c, `10,${b - 1} 14,${b} 17,${b - 1}`, hex('#8d8a84'));
          dots(c, `13,${b - 1} 12,${t + 5}`, C.flame);
        }
      },
    });
    add('note-crumpled', {
      res: 3,
      w: 24,
      h: 24,
      need: 'used',
      u: [24, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.poly([[7, 3], [12, 2], [14, 4], [18, 3], [21, 8], [19, 11], [21, 15], [17, 20], [12, 19], [9, b], [4, 18], [5, 14], [2, 10], [5, 7]], PG.m); // prettier-ignore
          c.poly([[7, 3], [12, 2], [14, 4], [11, 9], [5, 7]], PG.hi); // prettier-ignore — the facets of the ball
          c.poly([[14, 4], [18, 3], [21, 8], [16, 9], [11, 9]], PG.l); // prettier-ignore
          c.poly([[5, 8], [11, 10], [9, 14], [5, 14], [2, 10]], PG.l); // prettier-ignore
          c.poly([[12, 10], [16, 10], [15, 15], [10, 14]], PG.hi); // prettier-ignore
          c.poly([[17, 10], [21, 9], [19, 11], [21, 15], [16, 15]], PG.d); // prettier-ignore
          c.poly([[10, 15], [15, 16], [17, 20], [12, 19]], PG.d); // prettier-ignore
          c.poly([[16, 16], [21, 15], [17, 20]], PG.dd); // prettier-ignore
          c.poly([[5, 15], [9, 15], [11, 19], [9, b], [4, 18]], PG.m); // prettier-ignore
          c.line(11, 9, 16, 9, PG.d); // the creases
          c.line(11, 9, 9, 14, PG.dd);
          c.line(16, 9, 16, 15, PG.dd);
          c.line(9, 14, 16, 15, PG.dd);
          c.line(5, 7, 11, 9, PG.d);
          c.line(5, 14, 9, 14, PG.d);
          c.line(9, 15, 11, 19, PG.dd);
          c.line(16, 9, 21, 8, PG.d);
          c.line(14, 4, 11, 9, PG.d);
          c.line(12, 19, 15, 16, PG.dd);
          dots(c, '12,11 13,11 14,11 12,13 13,13 6,10 7,10 6,12 8,5 9,5 16,6 17,6', INK); // a word or two still shows
          dots(c, '8,4 7,4 13,10 3,10', C.white);
        } else {
          sheet(c, 3, 2, 20, b, PG); // smoothed flat again
          written(c, 5, 18, 5, b - 3, 23, null);
          for (const [x0, y0, x1, y1] of [
            [3, 9, 20, 5],
            [3, 14, 20, 17],
            [9, 2, 12, b],
            [14, 2, 17, 12],
            [3, 20, 12, b],
          ]) {
            c.line(x0, y0 + 1, x1, y1 + 1, PG.hi);
            c.line(x0, y0, x1, y1, PG.d);
          }
          c.clear(3, 2);
          c.clear(20, 2);
          c.clear(20, b);
          c.clear(3, b);
          c.clear(20, 10);
          c.clear(3, 15);
          dots(c, '6,7 7,7 15,14 16,14 16,15', PG.m);
        }
      },
    });
    const WAX = pal('#77717e', '#4b4652', '#2f2c36', '#1e1c24', '#131118');
    add('envelope-sealed', {
      res: 3,
      w: 30,
      h: 21,
      need: 'used',
      u: [30, 27],
      f(c, used) {
        const b = c.h - 3,
          t = b - 16;
        if (!used) {
          sheet(c, 2, t, 27, b, PG);
          c.line(2, b, 11, t + 9, PG.m); // the side folds
          c.line(27, b, 18, t + 9, PG.m);
          c.line(2, t + 1, 14, t + 10, PG.d); // the flap, down
          c.line(27, t + 1, 15, t + 10, PG.d);
          c.line(3, t + 3, 13, t + 11, PG.hi);
          c.line(26, t + 3, 16, t + 11, PG.hi);
          disc(c, 11, t + 6, 18, t + 13, WAX); // the black seal
          dots(c, `10,${t + 9} 19,${t + 10} 13,${t + 14} 17,${t + 5}`, WAX.m); // it ran a little
          dots(c, `13,${t + 8} 14,${t + 8} 15,${t + 8} 16,${t + 9}`, WAX.hi); // the crest pressed in it
          dots(c, `14,${t + 9} 14,${t + 10} 14,${t + 11} 13,${t + 10} 15,${t + 10} 16,${t + 11}`, WAX.l);
          dots(c, `24,${b - 2} 25,${b - 2} 25,${b - 3}`, PG.m);
          dots(c, `5,${b - 3} 6,${b - 3}`, hex('#b9a98a'));
          return;
        }
        c.poly([[2, t + 1], [27, t + 1], [15, 2], [14, 2]], PG.m); // prettier-ignore — the flap thrown up
        c.line(2, t, 14, 2, PG.l);
        c.line(27, t, 15, 2, PG.d);
        c.rect(6, 6, 23, t + 8, PG.hi); // the letter, half out
        c.col(23, 6, t + 8, PG.m);
        c.row(6, 6, 23, C.white);
        print(c, 8, 21, 8, 5, INK);
        print(c, 8, 21, 10, 9, INK);
        print(c, 8, 18, 12, 2, FADE);
        sheet(c, 2, t, 27, b, PG);
        c.poly([[3, t], [26, t], [15, t + 9], [14, t + 9]], PG.d); // prettier-ignore — the mouth of it
        c.rect(6, t, 23, t + 1, PG.hi);
        c.poly([[7, t + 2], [22, t + 2], [15, t + 7], [14, t + 7]], PG.hi); // prettier-ignore
        print(c, 9, 20, t + 2, 14, FADE);
        print(c, 11, 18, t + 4, 8, FADE);
        c.line(2, b, 11, t + 9, PG.m);
        c.line(27, b, 18, t + 9, PG.m);
        dots(c, '13,2 14,2 15,2 16,2 14,3 15,3 13,3', WAX.m); // half the seal on the flap
        dots(c, '13,2 14,2', WAX.l);
        dots(c, `13,${t + 9} 14,${t + 9} 15,${t + 9} 16,${t + 9} 13,${t + 10} 14,${t + 10} 15,${t + 10} 16,${t + 10} 14,${t + 11} 15,${t + 11}`, WAX.m); // half below
        dots(c, `13,${t + 9} 14,${t + 9}`, WAX.hi);
        dots(c, `16,${t + 10} 15,${t + 11}`, WAX.dd);
      },
    });
    const TG = pal('#eadfae', '#d8c98e', '#c2b070', '#9c8c58', '#7a6c44'),
      STAMP = hex('#6a5a80');
    const telegram = (c) => {
      sheet(c, 2, 2, 27, 18, TG);
      c.row(4, 4, 13, INK); // the office's heading
      c.row(4, 7, 8, TG.l);
      print(c, 4, 15, 6, 4, TG.dd);
      c.row(8, 3, 26, TG.d);
      c.rect(4, 4, 5, 5, C.red); // urgent
      ring(c, 20, 3, 25, 8, 1, { l: STAMP, m: STAMP, d: STAMP }); // the postmark
      c.set(22, 5, STAMP);
      c.set(23, 6, STAMP);
      for (const [y, x0, x1, seed] of [
        [10, 4, 24, 3],
        [13, 6, 25, 8],
        [16, 4, 17, 6],
      ]) {
        c.rect(x0, y - 1, x1, y + 1, C.white); // the tape, pasted on in strips
        c.row(y + 1, x0, x1, PG.m);
        print(c, x0 + 1, x1 - 1, y, seed, INK);
      }
      dots(c, '26,17 25,17 26,16', TG.d);
    };
    add('telegram', {
      res: 3,
      w: 30,
      h: 21,
      need: 'used',
      u: [35, 24],
      f(c, used) {
        if (!used) telegram(c);
        else inTwo(c, 30, 21, telegram, 14, 5, 3, [0, 1, 0, -1, 0, 1, 2, 1, 0, 0, -1, 0, 1], TG.hi);
      },
    });
  }

  /* ---------- a diary, photographs, plans ---------- */
  {
    const PL = pal('#8f72a6', '#6d5186', '#523a66', '#3b2a4c', '#281c34'),
      SEP = pal('#d2be94', '#aa926a', '#86704e', '#5e4c36', '#3a2e22'),
      MOUNT = hex('#dcd6c4');
    /** A splash of blood about x, y: a blot, a run, a few drops. */
    const splash = (c, x, y) => {
      c.oval(x - 3, y - 2, x + 2, y + 2, BLOOD.m);
      c.oval(x - 2, y - 1, x, y + 1, BLOOD.d);
      dots(c, `${x - 3},${y - 2} ${x + 3},${y + 1} ${x - 1},${y + 3} ${x - 1},${y + 4} ${x + 2},${y + 3}`, BLOOD.m);
      dots(c, `${x + 4},${y - 2} ${x - 5},${y + 2} ${x + 5},${y + 3} ${x - 1},${y + 5}`, BLOOD.l);
      dots(c, `${x + 1},${y - 2} ${x + 2},${y - 1}`, BLOOD.hi);
    };
    add('diary-bloodstained', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sh: 15,
      u: [39, 24],
      su: [39, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 22, b, PL.m);
          c.row(2, 5, 22, PL.l);
          c.row(b, 5, 22, PL.dd);
          c.col(22, 3, b - 1, PL.d);
          c.rect(23, 3, 24, b - 1, PG.m); // the page edge
          c.col(23, 3, b - 1, PG.l);
          dots(c, `24,5 24,9 24,10 24,16 23,${b - 2}`, PG.d);
          c.rect(2, 2, 4, b, PL.d); // the back
          c.col(2, 2, b, PL.m);
          c.col(3, 2, b, PL.l);
          c.col(5, 2, b, PL.dd);
          c.row(5, 2, 4, PL.dd);
          c.row(b - 3, 2, 4, PL.dd);
          c.frame(7, 4, 20, b - 2, PL.d); // a blind-stamped frame
          c.row(b - 2, 7, 20, PL.l);
          c.col(20, 4, b - 2, PL.l);
          dots(c, `21,2 22,2 22,3 21,${b} 22,${b} 22,${b - 1}`, BRASS.l); // brass corners
          dots(c, `20,2 22,4 20,${b} 22,${b - 2}`, BRASS.d);
          c.rect(16, 11, 24, 13, PL.d); // the strap and its clasp
          c.row(11, 16, 24, PL.l);
          c.row(13, 16, 24, PL.dd);
          c.rect(18, 10, 21, 14, BRASS.m);
          c.row(10, 18, 21, BRASS.hi);
          c.row(14, 18, 21, BRASS.dd);
          c.rect(19, 12, 20, 12, K);
          c.row(6, 10, 17, GOLD.d); // what is left of the gilt word
          dots(c, '10,6 12,6 13,6 16,6', GOLD.l);
          splash(c, 11, 13);
          dots(c, '8,17 9,18 14,18 6,9', BLOOD.d);
          c.col(12, 16, 18, BLOOD.m); // it ran
          return;
        }
        c.rect(2, 3, 36, b, PL.m); // open at the last entry
        c.row(3, 2, 36, PL.l);
        c.row(b, 2, 36, PL.dd);
        for (const x0 of [3, 20]) {
          c.rect(x0, 4, x0 + 15, b - 1, PG.l);
          c.row(4, x0, x0 + 15, PG.hi);
          c.row(b - 2, x0, x0 + 15, PG.d);
          c.row(b - 1, x0, x0 + 15, PG.dd);
        }
        c.col(3, 5, b - 2, PG.m);
        c.col(35, 5, b - 2, PG.d);
        c.col(19, 3, b, PL.dd); // the gutter
        c.col(18, 4, b - 1, PG.d);
        c.col(17, 5, b - 3, PG.m);
        c.col(20, 4, b - 1, PG.d);
        c.col(21, 5, b - 3, PG.m);
        for (let y = 6, i = 0; y <= b - 4; y += 2, i++) print(c, 5, 15 - (i % 4 === 3 ? 4 : 0), y, 31 + i, INK);
        print(c, 23, 33, 6, 5, INK); // the last entry…
        print(c, 23, 33, 8, 12, INK);
        print(c, 23, 28, 10, 3, INK);
        c.line(29, 10, 33, 11, INK); // …trailing off
        c.line(33, 11, 34, 14, FADE);
        splash(c, 29, 15);
        dots(c, `24,13 25,17 33,${b - 3} 22,${b - 3} 31,${b - 3}`, BLOOD.m);
        dots(c, `27,${b - 2} 26,12`, BLOOD.d);
        c.col(13, b, b, C.red); // the ribbon
        dots(c, '2,3 36,3', PL.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(3, b - 9, 23, b, PL.m); // lying flat, fore edge on
          c.rect(2, b - 8, 2, b - 1, PL.m);
          c.row(b - 9, 3, 23, PL.l);
          c.row(b - 8, 3, 23, PL.d);
          c.row(b - 1, 3, 23, PL.m);
          c.row(b, 3, 23, PL.dd);
          c.col(2, b - 8, b - 1, PL.l);
          c.col(3, b - 7, b - 2, PL.d);
          c.rect(4, b - 7, 24, b - 2, PG.l); // the pages
          c.row(b - 7, 4, 24, PG.hi);
          c.row(b - 5, 4, 24, PG.m);
          c.row(b - 3, 4, 24, PG.m);
          c.row(b - 2, 4, 24, PG.d);
          dots(c, `9,${b - 6} 15,${b - 4} 21,${b - 6} 6,${b - 4}`, PG.d);
          c.rect(10, b - 7, 13, b - 4, BLOOD.m); // it soaked into them
          dots(c, `9,${b - 7} 14,${b - 7} 11,${b - 3} 12,${b - 3} 12,${b - 2}`, BLOOD.m);
          dots(c, `11,${b - 7} 12,${b - 6} 11,${b - 5}`, BLOOD.d);
          c.rect(18, b - 9, 20, b, PL.d); // the strap
          c.col(18, b - 9, b, PL.l);
          c.rect(18, b - 6, 20, b - 4, BRASS.m);
          c.row(b - 6, 18, 20, BRASS.hi);
          c.row(b - 4, 18, 20, BRASS.dd);
          dots(c, `23,${b - 9} 24,${b - 9} 23,${b} 24,${b}`, BRASS.l);
          return;
        }
        for (let x = 3; x <= 35; x++) {
          const side = x < 19 ? (x - 3) / 15 : (35 - x) / 15, // 0 at the outer edge, 1 at the gutter
            hgt = x === 19 ? 3 : 3 + Math.round(3 * Math.sin(side * 2.2));
          c.col(x, b - 1 - hgt, b - 2, PG.l);
          c.set(x, b - 1 - hgt, PG.hi);
          if (hgt > 3) c.set(x, b - 4, PG.m);
          c.set(x, b - 2, PG.d);
        }
        c.col(19, b - 5, b - 2, PG.dd);
        c.rect(2, b - 1, 36, b, PL.m); // the boards under them
        c.row(b - 1, 2, 36, PL.l);
        c.row(b, 2, 36, PL.dd);
        c.rect(17, b - 1, 21, b, PL.d);
        dots(c, `3,${b - 3} 35,${b - 3} 3,${b - 4}`, PG.d);
        c.rect(27, b - 6, 30, b - 5, BLOOD.m); // the stain, seen edge on
        dots(c, `26,${b - 6} 28,${b - 4} 29,${b - 4} 29,${b - 3} 31,${b - 5}`, BLOOD.m);
        dots(c, `28,${b - 6} 29,${b - 5}`, BLOOD.d);
        c.col(13, b - 1, b, C.red);
      },
    });

    /** A sepia photograph of two people, 21 x 20 from 3, 2: a white border, a wider foot. */
    const TWO = [
      'bbbbbbbbbbbbbbbbb',
      'bbbhhhbbbbbkkkbbb',
      'bbhhhhhbbkkkkkkkb',
      'bbhssshbbbbsssbbb',
      'bbhsssbbbbbsssbbb',
      'bbbsssbbbbbsssbbb',
      'bbbbsbbbbbbbsbbbb',
      'bbdddddbbbkkwkkbb',
      'bdddddddbkkkwkkkb',
      'bdddwdddbkkkwkkkb',
      'BdddddddBkkkkkkkB',
      'BdddddddBkkkkkkkB',
      'BdddddddBkkkkkkkB',
    ];
    const twoPeople = (c) => {
      c.rect(3, 2, 23, 21, MOUNT);
      c.row(2, 3, 23, C.white);
      c.col(3, 2, 21, C.white);
      c.row(21, 3, 23, PG.d);
      c.col(23, 3, 21, PG.m);
      art(c, 5, 4, TWO, { b: SEP.m, B: SEP.d, h: SEP.dd, s: SEP.hi, d: SEP.l, k: SEP.dd, w: SEP.hi });
      c.row(4, 5, 21, SEP.l); // the light of the studio wall
      dots(c, '8,7 10,7 16,7 18,7', SEP.d); // eyes
      dots(c, '9,9 17,9', SEP.m);
      dots(c, '6,11 7,12 13,8', SEP.d);
      print(c, 7, 18, 19, 6, FADE); // a line under it
      dots(c, '4,20 22,3', PG.d);
    };
    add('photo-torn', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      u: [32, 27],
      f(c, used) {
        const jag = [0, 1, 1, 0, -1, 0, 1, 0, 0, -1, -1, 0, 1, 2, 1, 0, 0, 1, 0, -1, 0, 1];
        if (used) return inTwo(c, 27, 24, twoPeople, 13, 5, 3, jag, C.white); // in two: the one who is missing
        twoPeople(c);
        for (let y = 2; y <= 21; y++) {
          c.set(13 + jag[y], y, C.white); // the rip, not yet through
          if (y < 18) c.set(14 + jag[y], y, SEP.dd);
        }
        tearB(c, 16, 21, [1, 2, 2, 3, 4, 4, 5, 6]);
        edge(c, 15, 14, 23, 21, [C.white]);
      },
    });
    add('photo-scratched', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      f(c, used) {
        const CARD = pal('#d6ccb0', '#c2b696', '#ac9f80', '#8c8066', '#6c624e');
        sheet(c, 3, 2, 23, 21, CARD);
        if (used) {
          print(c, 6, 20, 6, 4, INK); // the back: who it was, crossed out
          c.row(7, 6, 15, INK);
          c.row(6, 6, 15, INK);
          dots(c, '8,5 12,8 14,5 16,7', INK);
          print(c, 6, 17, 10, 9, FADE);
          print(c, 12, 20, 16, 2, FADE);
          c.oval(15, 12, 20, 16, CARD.m); // a ring left by a glass
          c.oval(16, 13, 19, 15, CARD.l);
          c.speckle(4, 3, 22, 20, CARD.m, 14, 5); // foxing
          dots(c, '5,18 6,19 21,4', CARD.d);
          return;
        }
        c.frame(5, 3, 21, 18, GOLD.d); // the studio's gilt line
        c.oval(7, 4, 19, 17, SEP.m);
        c.oval(8, 4, 18, 10, SEP.l);
        art(
          c,
          8,
          5,
          ['...hhhhh...', '..hhhhhhh..', '..hsssssh..', '..hsssssh..', '..hsssssh..', '...sssss...', '....sss....', '..kkkwkkk..', '.kkkkwkkkk.', 'kkkkkwkkkkk', 'kkkkkkkkkkk', '.kkkkkkkkk.'],
          { h: SEP.dd, s: SEP.hi, k: SEP.dd, w: SEP.hi },
        );
        c.oval(7, 4, 19, 17, null);
        for (const [x0, y0, x1, y1] of [
          [10, 7, 16, 10],
          [16, 7, 10, 10],
          [10, 8, 17, 8],
          [11, 10, 16, 6],
          [10, 9, 15, 11],
          [12, 6, 15, 10],
        ])
          c.line(x0, y0, x1, y1, C.white); // the face, scratched out
        dots(c, '11,8 14,9 13,7', SEP.d);
        dots(c, '9,6 17,11 18,7', CARD.hi);
        print(c, 9, 17, 20, 3, GOLD.d); // the studio's name
      },
    });
    const FILM = pal('#8a7a6c', '#5c4e44', '#3c322c', '#2a2320', '#1a1614'),
      NEG = pal('#c9b79c', '#a39078', '#74685c', '#4a4038', '#2c2622');
    const negative = (c) => {
      c.rect(2, 3, 24, 21, FILM.m);
      c.row(3, 2, 24, FILM.l);
      c.row(21, 2, 24, FILM.dd);
      for (let x = 3; x <= 22; x += 4) {
        c.rect(x, 5, x + 1, 6, NEG.m); // the holes it was wound by
        c.rect(x, 18, x + 1, 19, NEG.m);
        c.set(x, 5, FILM.dd);
        c.set(x, 18, FILM.dd);
      }
      for (const x0 of [3, 14]) {
        c.rect(x0, 8, x0 + 9, 16, NEG.l); // a frame: light is dark, dark is light
        c.row(16, x0, x0 + 9, NEG.m);
        c.col(x0 + 9, 8, 16, NEG.m);
      }
      c.rect(5, 12, 11, 16, NEG.d); // a doorway…
      c.rect(6, 9, 10, 16, NEG.dd);
      art(c, 6, 9, ['.hhh.', 'hkkkh', 'hkkkh', '.kkk.', 'ddddd', 'ddddd', 'ddddd', 'ddddd'], { h: NEG.hi, k: FILM.dd, d: NEG.hi }); // …and who stood in it
      dots(c, '7,11 9,11', C.white);
      c.rect(16, 12, 22, 16, NEG.d); // the same doorway, empty
      c.rect(17, 9, 21, 16, NEG.dd);
      dots(c, '21,13', NEG.l);
      dots(c, '13,4 13,20', FILM.l);
      dots(c, '8,20 9,20 10,20 19,20 20,20', NEG.d); // the maker's edge marks
    };
    add('photo-negative', {
      res: 3,
      w: 27,
      h: 24,
      need: 'used',
      u: [32, 27],
      f(c, used) {
        if (!used) negative(c);
        else inTwo(c, 27, 24, negative, 13, 5, 3, [0, 0, 1, 0, 0, -1, 0], FILM.hi);
      },
    });

    const PM = pal('#e0cc94', '#ccb67c', '#b5a060', '#8f7c48', '#6c5c34'),
      RIVER = hex('#5d7f8c'),
      PATH = hex('#6a4a34');
    const mapPiece = (c) => {
      sheet(c, 2, 2, 24, 18, PM);
      c.row(3, 3, 24, FADE); // the map's border: this was its corner
      c.col(3, 3, 18, FADE);
      c.row(5, 5, 24, PM.d);
      c.col(5, 5, 18, PM.d);
      art(c, 7, 7, ['..k..', '.klk.', 'klklk', '.klk.', '..k..'], { k: INK, l: PM.hi }); // a compass rose
      c.set(9, 6, INK);
      for (const [x, y] of [[13, 7], [14, 8], [15, 8], [16, 9], [16, 10], [17, 11], [18, 11], [19, 12], [19, 13], [20, 14], [20, 15], [21, 16], [21, 17], [22, 18]]) { // prettier-ignore
        c.set(x, y, RIVER);
        c.set(x + 1, y, hex('#86a3ac'));
      }
      dots(c, '12,6 13,6', RIVER);
      dots(c, '7,14 8,15 10,15 11,14 13,14 14,13 14,11 15,13', PATH); // the way, dotted
      art(c, 9, 10, ['r.r', '.r.', 'r.r'], { r: C.red }); // and the cross it leads to
      dots(c, '19,7 20,6 21,7 22,6 23,7 21,9 22,8 23,9', PM.dd); // hills
      dots(c, '7,17 9,17 8,16 11,17', C.moss); // a wood
      c.col(15, 2, 4, PM.d); // it was folded
      c.col(16, 2, 4, PM.hi);
      tearR(c, 24, 2, [0, 1, 1, 2, 4, 3, 2, 3, 5, 6, 5, 4, 6, 7, 6, 8, 9]);
      tearB(c, 2, 18, [0, 0, 1, 0, 1, 2, 3, 2, 2, 4, 5, 4, 3, 5, 6, 5, 4, 3, 2, 1, 0, 0, 0]);
      edge(c, 6, 6, 24, 18, [PM.hi]);
    };
    add('map-fragment', {
      res: 3,
      w: 27,
      h: 21,
      need: 'used',
      u: [18, 21],
      f(c, used) {
        if (!used) return mapPiece(c);
        const t = canvas(27, 21);
        mapPiece(t);
        for (let y = 0; y < 21; y++) for (let x = 0; x <= 11; x++) if (t.get(x, y)) c.set(x, y, t.get(x, y));
        c.rect(12, 3, 15, 13, PM.d); // folded over: its blank back
        c.col(12, 2, 14, PM.hi);
        c.col(13, 3, 13, PM.m);
        tearR(c, 15, 3, [0, 1, 0, 0, 1, 2, 1, 0, 1, 2, 3]);
        dots(c, '14,6 14,9', PM.dd);
      },
    });

    const BP = pal('#86a4ca', '#5c7dab', '#3f5a86', '#2f4568', '#22324c'),
      CHALK = hex('#d5dfe8'),
      BACK = hex('#b9c6d4');
    add('blueprint', {
      res: 3,
      w: 33,
      h: 21,
      need: 'used',
      u: [33, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          sheet(c, 2, 2, 30, b, { hi: BP.l, l: BP.m, m: BP.d, d: BP.dd });
          c.frame(5, 4, 25, 15, CHALK); // the outer walls
          c.col(14, 4, 15, CHALK);
          c.row(10, 5, 14, CHALK);
          c.row(9, 14, 25, CHALK);
          c.col(20, 9, 15, CHALK);
          dots(c, '9,10 10,10 14,6 14,7 17,9 18,9 20,12 20,13 11,15 12,15', BP.m); // doors
          dots(c, '8,9 14,5 19,8 21,13 13,14', BP.hi); // the swing of each
          for (let y = 5; y <= 8; y++) c.row(y, 22 + ((y + 1) % 2), 24, y % 2 ? BP.hi : BP.m); // stairs
          for (let x = 15; x <= 19; x += 2) c.set(x, 12, CHALK); // the room that is not there
          dots(c, '15,14 17,14 19,14 15,13 19,13 17,13', BP.hi);
          c.rect(26, 13, 29, 16, BP.m); // the title corner
          c.frame(26, 13, 29, 16, BP.hi);
          dots(c, '27,14 28,15', CHALK);
          print(c, 5, 22, 17, 4, BP.hi);
          dots(c, '3,6 3,11 3,16', BP.hi); // the scale down the side
          c.rect(28, 2, 30, 3, BACK); // a corner curling up
          c.set(30, 4, BACK);
          c.set(27, 2, BACK);
          c.set(29, 4, BP.dd);
          c.set(28, 4, BP.dd);
          c.set(27, 3, BP.dd);
          dots(c, `2,${b} 3,${b}`, BACK);
          return;
        }
        const t = b - 8; // rolled up again
        c.rect(3, t, 29, b, BP.m);
        c.row(t, 4, 28, BP.l);
        c.row(t + 1, 4, 28, BP.hi);
        c.row(t + 2, 4, 28, BP.l);
        c.row(b - 2, 4, 29, BP.d);
        c.row(b - 1, 4, 29, BP.d);
        c.row(b, 4, 28, BP.dd);
        c.row(t + 5, 6, 29, BP.dd); // the loose edge along it
        c.row(t + 6, 6, 29, BACK);
        dots(c, `9,${t + 4} 13,${t + 4} 14,${t + 4} 22,${t + 4} 25,${t + 4}`, CHALK);
        c.oval(2, t, 6, b, BACK); // the end: white inside, wound round
        c.oval(3, t + 2, 5, b - 2, BP.d);
        c.set(4, t + 4, BACK);
        c.set(4, t + 3, BP.dd);
        c.col(2, t + 2, b - 2, C.white);
        c.col(29, t + 1, b - 1, BACK);
        c.col(30, t + 2, b - 2, BP.dd);
        c.rect(16, t, 17, b, hex('#a8875a')); // a band round the middle
        c.set(16, t, hex('#ccb07c'));
        c.set(16, t + 1, hex('#ccb07c'));
        c.col(17, t + 4, b, hex('#7a6038'));
      },
    });
  }

  /* ---------- tickets, coins, rings ---------- */
  {
    const TK = pal('#e6dab6', '#d4c69a', '#bcae80', '#988c64', '#746a4a'),
      TR = pal('#d8695a', '#b83c32', '#96281f', '#6e1c18', '#4c1210'),
      CREAM = hex('#e2d6b0');
    add('ticket-train', {
      res: 3,
      w: 27,
      h: 15,
      need: 'used',
      f(c, used) {
        sheet(c, 2, 2, 24, 12, TK);
        c.rect(19, 3, 21, 11, TR.m); // the band of its class
        c.col(19, 3, 11, TR.l);
        c.col(21, 3, 11, TR.d);
        for (let y = 3; y <= 11; y += 2) c.set(7, y, TK.d); // the half that is kept
        c.row(4, 9, 16, INK); // where to
        c.row(5, 9, 16, INK);
        dots(c, '11,4 11,5 14,5 14,4', TK.l);
        print(c, 9, 17, 7, 5, FADE);
        print(c, 9, 15, 9, 2, FADE);
        dots(c, '9,11 10,11 12,11 13,11 14,11', TR.m); // its number
        dots(c, '4,5 5,5 4,7 5,8 4,10', FADE);
        dots(c, '23,4 23,6 23,9', TK.d);
        for (const [x, y] of [[2, 2], [24, 2], [2, 12], [24, 12]]) c.clear(x, y); // prettier-ignore
        dots(c, '3,11 4,11 22,3', TK.d); // thumbed
        if (used) {
          c.clearRect(12, 8, 13, 9); // punched by the guard
          c.clear(14, 8);
          c.clear(11, 9);
          dots(c, '11,8 12,7 13,7', TK.hi);
          c.clearRect(5, 2, 6, 3); // and nicked at the gate
          c.clear(7, 2);
        }
      },
    });
    add('ticket-carnival', {
      res: 3,
      w: 27,
      h: 15,
      need: 'used',
      u: [18, 15],
      f(c, used) {
        c.rect(2, 2, 24, 12, TR.m);
        c.row(2, 2, 24, TR.l);
        c.row(12, 2, 24, TR.dd);
        c.col(24, 3, 11, TR.d);
        c.frame(4, 4, 22, 10, CREAM); // a cream line round it
        dots(c, '4,4 22,4 4,10 22,10', TR.m);
        for (let y = 5; y <= 9; y += 2) c.set(10, y, TR.dd); // the stub's perforation
        c.set(10, 4, TR.dd);
        c.set(10, 10, TR.dd);
        art(c, 13, 5, ['..c..', 'ccccc', '.ccc.', 'c.c.c', '.....'], { c: CREAM }); // a star
        dots(c, '19,6 20,6 19,8 20,8 21,8 18,7', CREAM); // admit one
        dots(c, '6,6 7,6 8,6 6,8 7,8', CREAM); // its number, twice
        dots(c, '15,7', TR.l);
        for (const y of [3, 6, 9]) {
          c.clear(2, y); // scalloped ends
          c.clear(2, y + 1);
          c.clear(24, y);
          c.clear(24, y + 1);
        }
        dots(c, '12,11 16,3 20,11', TR.d);
        c.speckle(3, 3, 23, 11, TR.l, 16, 6); // faded
        if (used) {
          c.clearRect(11, 0, 26, 14); // torn off at the gate: the stub is yours
          tearR(c, 10, 2, [0, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0]);
          edge(c, 8, 2, 11, 12, [TR.hi]);
        }
      },
    });

    /** A design standing proud of a coin: 'l' and 'h' are metal, and each casts a shadow to the lower right. */
    const relief = (c, x, y, rows, p) => {
      const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== '.';
      rows.forEach((r, j) =>
        [...r].forEach((ch, i) => {
          if (on(i, j)) c.set(x + i, y + j, ch === 'h' ? p.hi : ch === 'k' ? p.dd : p.l);
          else if (on(i - 1, j - 1) || on(i - 1, j)) c.set(x + i, y + j, p.dd);
        }),
      );
    };
    const coin = (c, x0, y0, x1, y1, p, t = 2) => {
      disc(c, x0, y0, x1, y1, p, t);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          if (inOval(x, y, x0 + t, y0 + t, x1 - t, y1 - t)) {
            const li = !inOval(x - 1, y - 1, x0 + t, y0 + t, x1 - t, y1 - t), // the field sunk inside the rim
              dk = !inOval(x + 1, y + 1, x0 + t, y0 + t, x1 - t, y1 - t);
            c.set(x, y, li ? p.dd : dk ? p.m : p.d);
          }
    };
    const CO = pal('#dcc474', '#b89c48', '#94783a', '#6a5428', '#46381c'),
      VERD = hex('#6f7a50');
    add('coin-old', {
      res: 4,
      w: 24,
      h: 24,
      need: 'used',
      f(c, used) {
        coin(c, 2, 2, 21, 21, CO);
        if (!used)
          relief(
            c,
            6,
            4,
            ['...h.h.h....', '...hlhlh....', '...lllll....', '..lllllll...', '..llllllll..', '.lllkklllll.', '.lllkkllll..', '.llllllll...', '.lllllllk...', '..lllllll...', '..llllll....', '...llll.....', '..llllll....', '.lllllllll..', 'lllllllllll.'],
            CO,
          ); // a king nobody remembers, crowned, one great eye
        else
          relief(
            c,
            5,
            4,
            ['..l..l..l..l..', '...l.l..l.l...', 'l...ll..ll...l', '.l...llll...l.', '..ll..ll..ll..', '....l.ll.l....', '.....llll.....', '......ll......', '......ll......', '......ll......', '.....llll.....', '...llllllll...', '..l..l..l..l..', '.l...l..l...l.'],
            CO,
          ); // the other face: a bare tree and its roots
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8 + 0.2;
          if (i % 4 !== (used ? 1 : 3)) c.set(Math.round(11.5 + Math.sin(a) * 7.2), Math.round(11.5 - Math.cos(a) * 7.2), i % 2 ? CO.d : CO.l); // what is left of the words round it
        }
        c.speckle(4, 4, 19, 19, CO.m, 14, used ? 4 : 2); // worn
        dots(c, used ? '6,16 7,17 16,5 15,18' : '5,14 6,15 17,6 16,17 17,16', VERD); // tarnish
        dots(c, '5,5 6,4 7,4', CO.hi);
      },
    });
    const OB = pal('#d0a878', '#aa8050', '#86623c', '#5e442a', '#3c2a1a');
    const obol = (c, x, y) => {
      coin(c, x, y, x + 11, y + 11, OB, 1);
      relief(c, x + 2, y + 4, ['.l....l.', '..llll..', '.l.ll.l.', '...ll...'], OB); // a closed eye on each
      dots(c, `${x + 2},${y + 3} ${x + 3},${y + 2}`, OB.hi);
      dots(c, `${x + 8},${y + 9} ${x + 4},${y + 9}`, VERD);
    };
    add('coins-eyes', {
      res: 3,
      w: 30,
      h: 18,
      need: 'used',
      u: [18, 18],
      f(c, used) {
        if (used) return obol(c, 3, 4); // one paid over; one left
        obol(c, 2, 2);
        obol(c, 16, 4);
      },
    });

    const GEM = pal('#c8584a', '#a3302a', '#7c1e1e', '#561416', '#380c10');
    add('ring-signet', {
      res: 4,
      w: 24,
      h: 28,
      need: 'used',
      u: [40, 28],
      f(c, used) {
        const p = GOLD;
        ring(c, 3, 8, 20, 25, 3, p); // the band
        dots(c, '5,12 5,13 6,11 6,10', p.hi);
        dots(c, '17,22 18,21 18,20', p.dd);
        c.poly([[5, 9], [7, 4], [16, 4], [18, 9], [16, 11], [7, 11]], p.m); // prettier-ignore — the shoulders
        c.rect(6, 3, 17, 9, p.m); // the seal's plate
        c.rect(7, 2, 16, 2, p.hi);
        c.row(3, 6, 17, p.l);
        c.col(6, 3, 9, p.l);
        c.col(17, 4, 9, p.d);
        c.row(10, 7, 17, p.dd);
        c.row(9, 7, 16, p.d);
        c.rect(8, 4, 15, 8, GEM.m); // a dark red stone, cut with the crest
        c.row(4, 8, 15, GEM.dd);
        c.col(8, 4, 8, GEM.dd);
        c.row(8, 9, 15, GEM.l);
        c.col(15, 5, 8, GEM.l);
        art(c, 10, 5, ['d..d', '.dd.', '.dd.'], { d: GEM.dd });
        c.set(13, 5, GEM.hi);
        c.set(14, 6, GEM.hi);
        dots(c, '4,10 19,10', p.d);
        if (used) {
          c.oval(24, 13, 37, 25, GEM.m); // pressed into wax: the crest, the right way round
          dots(c, '23,18 24,22 30,26 38,17 37,22 27,12 33,12 36,25', GEM.m);
          disc(c, 25, 14, 36, 24, GEM, 1);
          c.oval(26, 15, 35, 23, GEM.d);
          c.oval(27, 16, 35, 23, GEM.m);
          art(c, 28, 16, ['l....l', 'l....l', '.l..l.', '..ll..', '..ll..', '..ll..'], { l: GEM.hi });
          dots(c, '29,17 34,17 30,18 33,18 31,19 32,19 31,22 33,20', GEM.dd);
          dots(c, '26,14 27,14 25,16', GEM.hi);
        }
      },
    });

    const FL = pal('#dcc8ac', '#c2aa8e', '#a48e76', '#7e6c5a', '#5a4c40'),
      NAIL = hex('#d2cdbd');
    const finger = (c, x) => {
      c.rect(x + 2, 6, x + 17, 13, FL.m);
      c.rect(x + 18, 7, x + 18, 12, FL.m);
      c.rect(x + 19, 8, x + 19, 11, FL.d);
      c.row(6, x + 2, x + 16, FL.l);
      c.row(7, x + 2, x + 17, FL.hi);
      c.row(8, x + 2, x + 17, FL.l);
      c.row(12, x + 2, x + 18, FL.d);
      c.row(13, x + 2, x + 17, FL.dd);
      c.rect(x + 14, 6, x + 18, 8, NAIL); // the nail
      c.row(6, x + 14, x + 17, C.white);
      c.col(x + 13, 6, 8, FL.d);
      c.row(9, x + 14, x + 18, FL.d);
      c.set(x + 18, 6, null);
      c.clear(x + 18, 6);
      dots(c, `${x + 9},7 ${x + 10},8 ${x + 9},9 ${x + 11},7 ${x + 12},12 ${x + 8},12`, FL.d); // the knuckle
      dots(c, `${x + 10},7 ${x + 16},11`, FL.dd);
      c.rect(x, 7, x + 1, 12, BLOOD.d); // where it was cut
      c.col(x + 2, 6, 13, BLOOD.m);
      dots(c, `${x},6 ${x + 1},13 ${x},10`, BLOOD.m);
      c.rect(x, 9, x + 1, 10, BONE.l);
      c.set(x + 1, 10, BONE.d);
      dots(c, `${x + 3},13 ${x + 3},12 ${x + 4},13 ${x + 3},8`, BLOOD.l);
      dots(c, `${x + 1},14 ${x + 2},15 ${x + 1},15`, BLOOD.d); // it has not been long
    };
    add('ring-finger', {
      res: 3,
      w: 24,
      h: 18,
      need: 'used',
      u: [36, 18],
      f(c, used) {
        const p = GOLD;
        if (!used) {
          finger(c, 2);
          c.rect(8, 5, 11, 14, p.m); // the ring, still on
          c.col(8, 5, 14, p.l);
          c.col(9, 5, 14, p.hi);
          c.col(11, 5, 14, p.d);
          c.row(14, 8, 11, p.dd);
          c.rect(8, 2, 11, 4, GEM.m); // its stone
          c.row(2, 8, 11, GEM.l);
          c.set(9, 3, GEM.hi);
          c.col(11, 3, 4, GEM.dd);
          c.col(7, 6, 13, FL.d); // the flesh swollen about it
          c.col(12, 6, 13, FL.d);
          return;
        }
        ring(c, 2, 5, 11, 15, 2, p); // worked off at last
        c.rect(5, 2, 8, 5, GEM.m);
        c.row(2, 5, 8, GEM.l);
        c.set(6, 3, GEM.hi);
        c.col(8, 3, 5, GEM.dd);
        dots(c, '4,5 9,5', p.l);
        dots(c, '3,7 4,6', p.hi);
        finger(c, 14);
        c.rect(20, 6, 22, 13, FL.hi); // the white groove it left
        c.col(19, 6, 13, FL.d);
        c.col(23, 6, 13, FL.d);
        c.row(13, 20, 22, FL.m);
      },
    });
  }

  /* ---------- lockets and a watch ---------- */
  {
    const SEP = pal('#d2be94', '#aa926a', '#86704e', '#5e4c36', '#3a2e22'),
      HAIR = pal('#d0a060', '#a87840', '#805a2c', '#5a3e1e', '#3c2812'),
      VELVET = hex('#3e1c28');
    const HEART = ['..###...###..', '.#####.#####.', '#############', '#############', '#############', '#############', '.###########.', '.###########.', '..#########..', '...#######...', '....#####....', '.....###.....', '......#......'],
      OVAL = Array.from({ length: 13 }, (_, j) => Array.from({ length: 13 }, (_, i) => (inOval(i, j, 0, 0, 12, 12) ? '#' : '.')).join(''));
    const on = (rows, i, j) => !!rows[j] && rows[j][i] === '#',
      deep = (rows, i, j) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => on(rows, i + a, j + b)); // prettier-ignore
    /** One half of a locket's case, lit from the upper left; well(i, j) colours what lies inside its rim. */
    const half = (c, x, y, rows, p, well) => {
      rows.forEach((r, j) =>
        [...r].forEach((ch, i) => {
          if (ch !== '#') return;
          if (well && deep(rows, i, j)) c.set(x + i, y + j, !deep(rows, i - 1, j - 1) ? well(i, j, true) : well(i, j, false));
          else c.set(x + i, y + j, !on(rows, i - 1, j - 1) ? p.l : !on(rows, i + 1, j + 1) ? p.d : p.m);
        }),
      );
    };
    const chain = (c, cx, cy, rx, ry, p) => {
      let last = '',
        n = 0;
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        const x = Math.round(cx + Math.sin(a) * rx),
          y = Math.round(cy - Math.cos(a) * ry);
        if (`${x},${y}` === last) continue;
        last = `${x},${y}`;
        c.set(x, y, n++ % 2 ? p.l : p.d);
      }
    };
    const face = (i, j, rim) => {
      if (rim) return SEP.dd;
      if (j <= 3 && Math.abs(i - 6) <= 2) return SEP.dd; // hair
      if (j <= 6 && Math.abs(i - 6) <= (j === 6 ? 0 : 1)) return j === 5 && i !== 6 ? SEP.l : SEP.hi; // a face
      if (j === 4 && Math.abs(i - 6) === 2) return SEP.dd;
      if (j >= 7 && Math.abs(i - 6) <= j - 5) return i === 6 && j < 9 ? SEP.hi : SEP.dd; // dark shoulders, a white collar
      return SEP.m;
    };
    const CURL = '5,3 6,2 7,2 8,3 8,4 7,5 6,5 5,6 4,7 4,8 5,9 6,9 7,8 8,7'.split(' ');
    const lock = (i, j, rim) => {
      const k = CURL.indexOf(`${i},${j}`);
      if (k >= 0) return k === 6 || k === 7 ? C.white : k % 3 === 0 ? HAIR.hi : HAIR.l; // a curl, tied with thread
      if (CURL.includes(`${i - 1},${j}`)) return HAIR.d;
      return rim ? hex('#24101a') : VELVET;
    };
    const locket = (c, open, p, rows, sprig) => {
      const b = c.h - 3,
        y = b - rows.length + 1;
      if (!open) {
        chain(c, 10, 6, 6, 4, p);
        c.rect(9, y - 3, 11, y - 1, p.m); // the loop it hangs by
        c.set(9, y - 3, p.hi);
        c.set(10, y - 2, K);
        c.col(11, y - 3, y - 1, p.d);
        half(c, 4, y, rows, p);
        art(c, 7, y + 3, sprig, { d: p.d, h: p.hi }); // engraved
        dots(c, `6,${y + 2} 5,${y + 3}`, p.hi);
        c.set(16, y + 5, p.dd); // the catch
        return;
      }
      chain(c, 8, 6, 6, 4, p);
      c.rect(7, y - 3, 9, y - 1, p.m);
      c.set(7, y - 3, p.hi);
      c.set(8, y - 2, K);
      c.col(9, y - 3, y - 1, p.d);
      half(c, 2, y, rows, p, face);
      half(c, 15, y, rows, p, lock);
      c.rect(14, y + 4, 15, y + 6, p.d); // the hinge
      c.set(14, y + 4, p.hi);
      c.set(15, y + 6, p.dd);
      dots(c, `4,${y + 2} 17,${y + 2}`, p.hi);
    };
    const SPRIG_H = ['.d...d.', 'd.d.d.d', '..ddd..', '...d...', '..d.d..'],
      SPRIG_O = ['..ddd..', '.d...d.', '.d.d.d.', '.d...d.', '..ddd..', '...d...', '..ddd..'];
    add('locket-closed', {
      res: 3,
      w: 21,
      h: 27,
      need: 'used',
      u: [30, 27],
      f: (c, used) => locket(c, used, STEEL, HEART, SPRIG_H),
    });
    add('locket-open', {
      res: 3,
      w: 30,
      h: 27,
      need: 'used',
      u: [21, 27],
      f: (c, used) => locket(c, !used, GOLD, OVAL, SPRIG_O),
    });

    const DIAL = hex('#e6e0cc');
    /** The watch, its case 15 across from x: stopped, the glass cracked. */
    const watch = (c, x) => {
      ring(c, x + 5, 2, x + 9, 6, 1, GOLD); // the bow
      c.rect(x + 6, 6, x + 8, 7, GOLD.m); // the crown
      c.row(6, x + 6, x + 8, GOLD.hi);
      c.set(x + 8, 7, GOLD.dd);
      disc(c, x, 7, x + 14, 21, GOLD, 1);
      dots(c, `${x + 3},9 ${x + 2},10 ${x + 2},11`, GOLD.hi);
      c.oval(x + 2, 9, x + 12, 19, PG.d);
      c.oval(x + 2, 9, x + 12, 19, DIAL);
      for (let yy = 9; yy <= 19; yy++) for (let xx = x + 2; xx <= x + 12; xx++) if (inOval(xx, yy, x + 2, 9, x + 12, 19) && !inOval(xx - 1, yy - 1, x + 2, 9, x + 12, 19)) c.set(xx, yy, PG.d); // the bezel's shadow
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        c.set(Math.round(x + 7 + Math.sin(a) * 4.3), Math.round(14 - Math.cos(a) * 4.3), i % 3 ? FADE : INK); // the hours
      }
      c.line(x + 7, 14, x + 7, 11, INK); // the minute it stopped at
      c.line(x + 7, 14, x + 5, 16, INK);
      c.set(x + 7, 14, GOLD.d);
      c.line(x + 10, 10, x + 8, 13, C.glass); // the crack across the glass
      c.line(x + 8, 13, x + 10, 15, C.glass);
      c.line(x + 10, 15, x + 9, 19, C.glass);
      c.line(x + 8, 13, x + 4, 12, C.glassLight);
      dots(c, `${x + 11},12 ${x + 10},16`, C.glassLight);
      dots(c, `${x + 4},11 ${x + 5},10`, C.white); // a glint
    };
    add('pocket-watch', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      u: [27, 24],
      f(c, used) {
        if (used) {
          disc(c, 14, 8, 24, 20, GOLD, 1); // the lid, sprung open
          c.oval(16, 10, 22, 18, GOLD.d);
          c.oval(17, 10, 23, 18, GOLD.m);
          dots(c, '19,12 20,13 19,14 21,15 20,16', GOLD.l); // a few words cut inside it
          dots(c, '22,11 23,12', GOLD.hi);
        }
        watch(c, 3);
        if (used) {
          c.rect(17, 13, 18, 15, GOLD.d); // its hinge
          c.set(17, 13, GOLD.hi);
        } else {
          let n = 0;
          for (const [x, y] of [[13, 3], [14, 2], [15, 2], [16, 3], [17, 4], [18, 5], [18, 6], [18, 7], [17, 8]]) c.set(x, y, n++ % 2 ? GOLD.l : GOLD.d); // prettier-ignore — a few links of its chain
        }
      },
    });
  }

  /* ---------- lights, and a bottle ---------- */
  {
    const MB = pal('#869ebc', '#5a739a', '#42587c', '#30415e', '#212e44'),
      WOODP = pal('#e2cfa4', '#ccb588', '#b09a6e', '#8a7752', '#665838'),
      STRIKE = hex('#4a3426'),
      HEAD = hex('#a8322a'),
      CORE = hex('#f6eec4');
    add('matchbox', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 15],
      f(c, used) {
        if (used) {
          c.rect(20, 3, 30, 8, WOODP.d); // the tray, pushed out
          c.row(3, 20, 30, WOODP.l);
          c.col(30, 3, 8, WOODP.l);
          c.rect(20, 9, 30, 11, WOODP.m);
          c.row(9, 20, 30, WOODP.hi);
          c.row(11, 20, 30, WOODP.dd);
          for (let y = 4; y <= 7; y++) {
            c.row(y, 20, 27, y % 2 ? WOODP.hi : WOODP.l); // the matches in it
            c.rect(28, y, 29, y, y === 6 ? hex('#1f1a18') : HEAD);
            c.set(28, y, y === 6 ? hex('#3a302a') : hex('#c8483c'));
          }
          c.row(6, 24, 27, hex('#3a302a')); // one of them struck, and put back
          c.row(8, 21, 29, WOODP.dd);
        }
        c.rect(2, 2, 21, 8, MB.m); // the sleeve: its top…
        c.row(2, 2, 21, MB.l);
        c.row(8, 2, 21, MB.d);
        c.col(21, 3, 8, MB.d);
        c.rect(4, 3, 19, 7, PG.hi); // the label
        c.row(7, 4, 19, PG.m);
        c.frame(5, 4, 18, 6, HEAD);
        c.rect(6, 5, 17, 5, PG.hi);
        art(c, 10, 4, ['.r.r', 'rrr.', '.r.r'], { r: HEAD }); // a little red sun
        dots(c, '6,5 7,5 15,5 16,5 17,5', INK);
        c.rect(2, 9, 21, 12, STRIKE); // …and the side they are struck on
        c.row(9, 2, 21, hex('#6a4c38'));
        c.row(12, 2, 21, hex('#2e2018'));
        c.speckle(2, 10, 21, 11, hex('#6a4c38'), 4, 3);
        c.line(7, 10, 13, 11, hex('#8a6a50')); // where one was struck
        c.line(14, 11, 16, 11, hex('#8a6a50'));
        if (used) c.col(21, 3, 8, MB.dd);
      },
      s(c, used) {
        c.rect(2, 2, 12, 8, MB.m); // end on
        c.row(2, 2, 12, MB.l);
        c.row(8, 2, 12, MB.d);
        c.rect(4, 3, 10, 7, PG.hi);
        c.row(7, 4, 10, PG.m);
        c.frame(5, 4, 9, 6, HEAD);
        c.set(7, 5, HEAD);
        c.rect(2, 9, 12, 12, MB.d); // the sleeve's end, the tray in it
        c.row(9, 2, 12, MB.l);
        c.row(12, 2, 12, MB.dd);
        c.col(2, 9, 12, MB.m);
        c.rect(4, 10, 10, 11, used ? hex('#2a2018') : WOODP.m);
        if (!used) {
          c.row(10, 4, 10, WOODP.hi);
          c.set(7, 11, WOODP.dd); // the thumb notch
          c.set(7, 10, WOODP.d);
        } else {
          for (let x = 4; x <= 10; x += 2) {
            c.set(x, 10, hex('#c8483c')); // the tray is out: their heads
            c.set(x, 11, HEAD);
          }
          c.set(8, 10, hex('#3a302a'));
          c.set(8, 11, hex('#1f1a18'));
        }
      },
    });
    add('match-lit', {
      res: 3,
      w: 15,
      h: 24,
      need: 'used',
      f(c, used) {
        const b = c.h - 3;
        c.col(7, 12, b, WOODP.l); // the stick
        c.col(8, 12, b, WOODP.d);
        c.set(7, b, WOODP.d);
        if (!used) {
          art(c, 4, 2, ['...o....', '...oo...', '..ooo...', '..oyoo..', '.ooyyo..', '.oyyyoo.', '.oywyyo.', '.oywwyo.', '..oyyo..'], { o: C.flame, y: C.flameLight, w: CORE });
          c.rect(7, 9, 8, 11, hex('#2a2220')); // the head, burning
          c.set(7, 9, hex('#5a3a22'));
          c.set(7, 10, C.flameLight);
          c.set(8, 12, hex('#5a3a22'));
          c.set(7, 12, hex('#8a6a40'));
          return;
        }
        c.rect(7, 12, 8, 15, hex('#2a2220')); // burnt half way down, and curled over
        c.set(7, 16, hex('#5a3a22'));
        c.set(8, 16, hex('#3a2a20'));
        c.set(7, 17, hex('#8a6a40'));
        dots(c, '8,11 8,10 9,9 9,8 10,7 11,7', hex('#2a2220'));
        dots(c, '9,10 10,8', hex('#3a302a'));
        c.set(11, 7, hex('#6a6660'));
      },
      after(c, view, used) {
        if (used) dots(c, '11,4 11,3 10,2 10,1 11,0', hex('#8d8a84')); // a last thread of smoke
        else dots(c, '7,0 3,4 12,5', C.flameLight);
      },
    });
    add('lantern-dim', {
      res: 3,
      w: 21,
      h: 24,
      need: 'used',
      f(c, used) {
        const p = IRON,
          b = c.h - 3;
        for (let a = -1.25; a <= 1.25; a += 0.05) c.set(10 + Math.sin(a) * 7.2, 9.5 - Math.cos(a) * 7.5, p.l); // the carrying handle
        c.rect(8, 3, 12, 5, p.m); // the cap and its vents
        c.row(3, 8, 12, p.l);
        c.row(5, 7, 13, p.d);
        dots(c, '9,4 11,4', p.dd);
        c.row(2, 9, 11, p.l);
        for (const x of [3, 16]) {
          c.col(x, 7, b - 4, p.l); // the side tubes
          c.col(x + 1, 7, b - 4, p.d);
        }
        c.row(6, 3, 17, p.m);
        c.row(6, 3, 9, p.l);
        c.oval(6, 6, 14, 16, used ? C.flame : C.glass); // the globe
        c.oval(7, 7, 13, 15, used ? C.flameLight : hex('#46626c'));
        if (used) {
          c.oval(8, 8, 12, 15, C.glow); // turned up
          art(c, 9, 9, ['.w.', '.w.', 'www', 'www', 'yww', '.y.'], { w: CORE, y: C.flameLight });
          dots(c, '7,8 7,9', CORE);
        } else {
          c.oval(8, 10, 12, 15, hex('#6a7a6c')); // turned low: hardly a glow
          art(c, 9, 11, ['.y.', '.y.', 'oyo', '.o.'], { y: C.flameLight, o: C.flame });
          dots(c, '7,8 7,9 8,7', C.glassLight);
        }
        c.row(11, 5, 15, p.d); // the guard wire
        c.set(5, 11, p.l);
        c.rect(7, 16, 13, 16, BRASS.m); // the burner
        c.row(16, 7, 9, BRASS.hi);
        c.rect(3, b - 4, 17, b, p.m); // the tank
        c.rect(4, b - 5, 16, b - 5, p.l);
        c.row(b - 4, 3, 17, p.l);
        c.row(b - 3, 4, 9, p.hi);
        c.row(b - 1, 3, 17, p.d);
        c.row(b, 3, 17, p.dd);
        c.rect(18, b - 6, 18, b - 5, BRASS.l); // the wick wheel
        c.rect(17, b - 6, 17, b - 5, BRASS.d);
        dots(c, `14,${b - 5} 15,${b - 5}`, BRASS.m); // the filler cap
        dots(c, `12,${b - 2} 6,${b - 1}`, RUST.m);
      },
    });
    add('torch-electric', {
      res: 3,
      w: 33,
      h: 15,
      need: 'used',
      f(c, used) {
        const p = IRON,
          s = STEEL;
        c.rect(13, 4, 28, 10, p.m); // the barrel
        c.row(4, 13, 28, p.l);
        c.row(5, 13, 28, p.hi);
        c.row(9, 13, 28, p.d);
        c.row(10, 13, 28, p.dd);
        for (let x = 20; x <= 27; x += 2) c.col(x, 5, 9, p.dd); // the grip
        for (let x = 20; x <= 27; x += 2) c.set(x, 5, p.m);
        c.poly([[5, 2], [9, 2], [12, 4], [12, 10], [9, 12], [5, 12]], s.m); // prettier-ignore — the head
        c.row(2, 5, 9, s.l);
        c.line(9, 2, 12, 4, s.l);
        c.row(3, 6, 10, s.hi);
        c.row(11, 6, 10, s.d);
        c.row(12, 5, 9, s.dd);
        c.col(8, 4, 10, s.d); // the ring that screws on
        c.col(9, 4, 10, s.l);
        c.rect(5, 2, 6, 12, used ? C.glass : C.flameLight); // the glass
        c.col(5, 3, 11, used ? hex('#3c5560') : CORE);
        if (used) dots(c, '5,4 5,5', C.glassLight);
        else dots(c, '6,2 6,12 6,7', C.flame);
        c.rect(29, 4, 30, 10, s.m); // the end cap
        c.row(4, 29, 30, s.l);
        c.row(10, 29, 30, s.dd);
        c.col(30, 5, 9, s.d);
        c.rect(used ? 17 : 15, 2, used ? 19 : 17, 3, used ? hex('#6e1c18') : C.red); // the switch
        c.set(used ? 17 : 15, 2, used ? hex('#96281f') : hex('#d8695a'));
        c.row(4, 14, 19, p.dd);
        dots(c, '14,8 22,10 16,9', RUST.m);
      },
      after(c, view, used) {
        if (!used) dots(c, '1,3 2,5 0,6 2,8 1,10 0,12 2,11 0,2', C.glow); // a weak beam, flickering
      },
    });
    const AM = pal('#cc8e4c', '#96602c', '#6e4420', '#4c2e16', '#32200e'),
      CORK = pal('#d8b888', '#b89464', '#96744a', '#705434', '#4c3822');
    add('bottle-laudanum', {
      res: 3,
      w: 18,
      h: 24,
      need: 'used',
      u: [27, 24],
      f(c, used) {
        const b = c.h - 3;
        c.rect(4, 9, 13, b, AM.m); // brown glass, six sided
        c.rect(5, 8, 12, 8, AM.m);
        c.rect(6, 7, 11, 7, AM.l);
        c.rect(7, 4, 10, 6, AM.m); // the neck
        c.rect(6, 3, 11, 4, AM.l); // the lip
        c.row(3, 6, 11, AM.hi);
        c.col(4, 9, b, AM.l);
        c.col(5, 9, b - 1, AM.hi);
        c.col(6, 9, b, AM.l);
        c.col(11, 9, b, AM.d);
        c.col(12, 9, b, AM.dd);
        c.col(13, 9, b, AM.d);
        c.row(b, 4, 13, AM.dd);
        c.col(7, 4, 6, AM.hi);
        c.col(10, 5, 6, AM.dd);
        c.row(used ? 19 : 10, 7, 10, AM.dd); // how much is left in it
        if (used) c.rect(7, 9, 10, 18, AM.l);
        c.rect(5, 11, 12, 18, PG.hi); // the label
        c.col(12, 11, 18, PG.m);
        c.row(18, 5, 12, PG.d);
        c.rect(5, 11, 12, 12, HEAD); // red for poison
        art(c, 7, 13, ['.kk.', 'k..k', 'kkkk', '.kk.'], { k: INK }); // a skull, more or less
        dots(c, '6,17 7,17 9,17 10,17 11,17', FADE);
        dots(c, '5,18 12,11', PG.d);
        if (!used) {
          c.rect(7, 2, 10, 3, CORK.m); // corked
          c.row(2, 7, 10, CORK.l);
          c.set(7, 2, CORK.hi);
          c.col(10, 2, 3, CORK.d);
          return;
        }
        c.row(3, 7, 10, K); // open
        c.row(4, 7, 10, AM.dd);
        c.rect(18, b - 2, 23, b, CORK.m); // its cork, beside it
        c.row(b - 2, 18, 23, CORK.l);
        c.row(b, 18, 23, CORK.d);
        c.col(18, b - 2, b, CORK.hi);
        c.col(23, b - 2, b, CORK.dd);
        dots(c, `20,${b - 1} 22,${b - 1}`, CORK.d);
        c.rect(22, b - 2, 23, b, hex('#6a4a34')); // stained where it sat in the neck
        dots(c, `15,${b} 16,${b}`, AM.d); // a drop spilt
      },
    });
  }

  return done();
};
