/* Ordinary: objects, part 2 — books and booklets, slips and cards, boxes and tins, bags and bundles, things that hang,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas.
 * Print is rows of specks, never letters. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  const tone = (p, t) => (t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
  /** One row of a round thing: flat bands of tone, light from the upper left. */
  const span = (c, cx, y, r, p) => {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) c.set(x, y, tone(p, (x - cx) / (r || 1)));
  };
  /** A thing turned on a lathe: pts = [[y, half width], …] from the top down, straight between the points. */
  const lathe = (c, cx, pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i],
        [y1, r1] = pts[i + 1];
      for (let y = y0; y <= y1; y++) span(c, cx, y, y1 === y0 ? r0 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), p);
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
  /** A line of print: little words of 1 to 3 specks with gaps between. */
  const print = (c, x0, x1, y, seed, col) => {
    const r = rnd(seed);
    for (let x = x0; x <= x1; ) {
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n && x <= x1; i++, x++) c.set(x, y, col);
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
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  const PG = { hi: hex('#e2dac2'), l: hex('#d4cab0'), m: hex('#c2b89c'), d: hex('#a39a82'), dd: hex('#857c68') },
    INK = hex('#4a4640'),
    FADE = hex('#8a836e'),
    GILT = hex('#a8883a');

  /* ---------- books and booklets ---------- */
  {
    const BL = { hi: hex('#7d98bc'), l: hex('#52719c'), m: hex('#3f5a80'), d: hex('#2f4563'), dd: hex('#223247') },
      WH = hex('#d6d2c4'),
      EP = hex('#c2b89c'),
      POCK = hex('#b09a6a'),
      STAMP = hex('#6a5a80'),
      RED = hex('#8f3a30');
    add('library-book-date-card', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [39, 24],
      su: [33, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 14, b, BL.m);
          c.speckle(6, 3, 14, b - 1, BL.l, 9, 4); // the weave of the cloth
          c.row(2, 6, 14, BL.l);
          c.row(b, 6, 14, BL.dd);
          c.col(14, 3, b - 1, BL.d);
          c.col(15, 3, b - 1, PG.m); // the page edge
          dots(c, '15,3 15,4 15,11', PG.l);
          dots(c, '15,8 15,16 15,17', PG.d);
          c.rect(2, 2, 4, b, BL.d); // the rounded back
          c.col(2, 2, b, BL.m);
          c.col(3, 2, b, BL.l);
          c.col(5, 2, b, BL.dd);
          c.row(4, 2, 4, BL.dd);
          c.row(12, 2, 4, BL.dd);
          dots(c, '3,6 3,8 3,10', GILT);
          c.rect(2, 15, 4, 18, WH); // the shelf number
          dots(c, '2,16 4,16 3,17', INK);
          c.frame(7, 4, 13, b - 2, BL.d); // a blind-stamped frame
          c.rect(8, 5, 12, b - 3, BL.m);
          c.row(7, 9, 11, GILT); // what is left of the gilt title
          c.set(10, 7, BL.l);
          c.row(9, 9, 11, blend(GILT, BL.m, 0.5));
          dots(c, '14,2 13,2 14,3 14,20 14,21 13,21 2,2 2,21', BL.hi); // rubbed corners
          dots(c, '10,14 11,15 9,17', BL.l); // scuffs
          dots(c, '11,13', BL.d);
          return;
        }
        c.rect(2, 3, 36, b, BL.m); // open at the front board
        c.row(3, 2, 36, BL.l);
        c.row(b, 2, 36, BL.dd);
        c.rect(3, 4, 18, b - 1, EP); // the endpaper
        c.row(4, 3, 18, PG.l);
        c.row(b - 1, 3, 18, PG.d);
        c.rect(20, 4, 35, b - 1, PG.l); // the pages, all on the right
        c.row(4, 20, 35, PG.hi);
        c.row(b - 2, 20, 35, PG.d);
        c.row(b - 1, 20, 35, PG.dd);
        c.col(35, 5, b - 2, PG.d);
        c.col(34, 5, b - 3, PG.m);
        c.col(19, 3, b, BL.dd); // the gutter
        c.col(20, 4, b - 1, PG.d);
        c.col(21, 5, b - 3, PG.m);
        c.rect(7, 5, 14, 14, WH); // the card
        c.col(14, 5, 14, hex('#b8b4a6'));
        c.row(6, 8, 13, hex('#7c8aa0'));
        c.col(10, 7, 13, hex('#a9b2c0'));
        dots(c, '8,8 9,8 12,8 13,8 8,10 12,10 13,10 8,12 9,12', STAMP); // rows of dates
        dots(c, '11,8 11,10', hex('#9a8fae'));
        dots(c, '12,12 13,12', RED); // the last one
        c.rect(6, 14, 15, 19, POCK); // the pocket
        c.row(14, 6, 15, hex('#8f7c54'));
        c.row(13, 7, 14, hex('#b8b4a6'));
        c.col(6, 15, 19, hex('#c2ac7c'));
        c.col(15, 15, 19, hex('#8f7c54'));
        c.row(19, 6, 15, hex('#8f7c54'));
        c.row(16, 8, 13, hex('#7a6a48'));
        c.row(18, 9, 12, hex('#8f7c54'));
        c.row(7, 24, 31, INK); // the title page
        c.row(9, 26, 29, FADE);
        dots(c, '27,12 28,12 27,13 28,13 26,12 29,13', FADE);
        c.row(18, 25, 30, FADE);
        c.oval(28, 14, 33, 17, STAMP); // the library's stamp
        c.oval(29, 15, 32, 16, PG.l);
        dots(c, '2,3 36,3 2,21 36,21', BL.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            5.5,
            [
              [2, 4],
              [b, 4],
            ],
            BL,
          );
          c.row(2, 3, 8, BL.l);
          c.row(b, 2, 9, BL.dd);
          c.col(4, 3, b - 1, BL.hi);
          c.row(4, 2, 9, BL.dd);
          c.row(12, 2, 9, BL.dd);
          c.row(6, 4, 7, GILT);
          c.row(8, 3, 8, GILT);
          c.set(5, 8, BL.m);
          c.row(10, 4, 7, blend(GILT, BL.m, 0.5));
          c.rect(3, 15, 8, 18, WH); // the shelf number on its label
          c.row(15, 3, 8, lite(WH));
          c.col(8, 15, 18, hex('#b8b4a6'));
          dots(c, '4,16 5,16 7,16 4,17 6,17 7,17', INK);
          c.set(8, 18, BL.d); // a corner of it lifting
          dots(c, '2,2 2,21 6,14', BL.hi);
          return;
        }
        /* lying open, seen from low at the side */
        for (let y = 8; y <= b; y++) {
          const t = (y - 8) / (b - 8),
            x0 = Math.round(6 - 4 * t),
            x1 = Math.round(26 + 4 * t),
            g = 16;
          c.row(y, x0, x1, y === b ? BL.dd : BL.m);
          if (y > 8 && y < b) {
            c.row(y, x0 + 1, g - 1, y === b - 1 ? PG.d : EP);
            c.row(y, g + 1, x1 - 1, y >= b - 2 ? (y === b - 1 ? PG.dd : PG.d) : PG.l);
          }
        }
        c.row(8, 6, 26, BL.l);
        c.row(7, 17, 26, PG.hi); // the block of pages stands a little higher
        c.row(6, 18, 25, PG.l);
        c.col(16, 8, b, BL.dd);
        print(c, 19, 25, 10, 3, FADE);
        print(c, 20, 26, 12, 5, FADE);
        c.rect(7, 2, 12, 10, WH); // the card, standing in its pocket
        c.col(12, 2, 10, hex('#b8b4a6'));
        c.row(3, 8, 11, hex('#7c8aa0'));
        dots(c, '8,5 9,5 11,5 8,7 9,7', STAMP);
        dots(c, '11,7', RED);
        c.poly(
          [
            [6, 10],
            [13, 10],
            [14, 13],
            [5, 13],
          ],
          POCK,
        );
        c.row(10, 6, 13, hex('#8f7c54'));
        c.row(13, 5, 14, hex('#8f7c54'));
      },
    });
  }
  {
    const NP = { hi: hex('#d2c49c'), l: hex('#c4b48c'), m: hex('#b5a47c'), d: hex('#978862'), dd: hex('#77705a') },
      BK = hex('#2a2622'),
      GY = hex('#5a544a');
    add('penny-dreadful', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [36, 28],
      su: [36, 20],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 17, b, NP.m);
          c.row(2, 2, 17, NP.l);
          c.col(2, 2, b, NP.d); // the stitched fold
          dots(c, '2,7 2,13 2,19', NP.dd);
          c.rect(4, 3, 15, 6, BK); // the masthead: heavy black letter
          for (const x of [5, 7, 8, 10, 12, 13]) c.col(x, 4, 5, NP.l);
          dots(c, '7,4 12,5 10,4', BK);
          c.row(8, 4, 15, GY);
          c.frame(3, 10, 16, 22, BK); // the woodcut: a hooded figure stooping over a girl
          c.rect(4, 11, 15, 21, NP.l);
          art(
            c,
            4,
            11,
            [
              '--.##-------',
              '..####......',
              '-##::##-----',
              '.##::##.....',
              '-######-----',
              '########....',
              '#########.h.',
              '###=###.#oo.',
              '###=###..oo.',
              '##=####.wwww',
              '##=####=wwww',
            ],
            { '#': BK, '-': GY, ':': NP.d, '=': GY, o: NP.hi, h: BK, w: NP.hi },
          );
          dots(c, '14,21 12,20', GY);
          c.row(24, 4, 8, GY);
          c.row(24, 11, 13, GY);
          dots(c, '6,9 12,9 16,6 5,23 3,24', NP.d); // foxing
          c.clearRect(16, 24, 17, 25); // a corner torn off
          c.clear(17, 23);
          c.clear(15, 25);
          dots(c, '16,23 15,24 14,25', NP.hi);
          return;
        }
        c.rect(2, 3, 33, b, NP.m);
        c.row(3, 2, 33, NP.l);
        c.col(2, 3, b, NP.d);
        c.col(33, 3, b, NP.d);
        c.col(17, 3, b, NP.dd); // the fold
        c.col(18, 3, b, NP.d);
        c.col(16, 3, b, NP.d);
        c.row(b, 2, 33, NP.d);
        for (const [x0, x1] of [[4, 8], [10, 14], [20, 24], [26, 30]]) {
          for (let y = 7; y <= b - 2; y += 2) {
            if (x0 >= 20 && x0 < 26 && y > 12 && y < 22) continue;
            if (x0 >= 26 && y > 12 && y < 22) continue;
            print(c, x0, x1, y, x0 * 31 + y, GY);
          }
        }
        c.row(5, 5, 13, BK); // a chapter head
        c.row(5, 22, 29, BK);
        c.set(9, 5, NP.m);
        c.frame(21, 13, 30, 21, BK); // a little woodcut: a knife
        c.rect(22, 14, 29, 20, NP.l);
        c.line(23, 19, 25, 17, BK);
        c.line(23, 18, 24, 17, BK);
        c.line(25, 17, 28, 14, NP.hi);
        c.line(26, 17, 29, 14, BK);
        c.line(25, 16, 27, 14, BK);
        c.set(28, 15, GY);
        dots(c, '25,18 26,18 24,16', BK);
        for (const y of [20, 19]) c.row(y, 22 + (y === 19 ? 5 : 0), 29, GY);
        dots(c, '7,11 12,19 31,6 3,22', NP.d);
        c.clearRect(32, 24, 33, 25);
        c.clear(33, 23);
        c.clear(31, 25);
        dots(c, '32,23 31,24 30,25', NP.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          /* edge-on: the thin thing curls */
          const xs = [10, 9, 8, 8, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9];
          for (let y = 2; y <= b; y++) {
            const x = xs[y - 2];
            c.set(x, y, NP.d);
            c.set(x + 1, y, NP.l);
            c.set(x + 2, y, NP.m);
          }
          dots(c, '11,2 12,2 12,3', NP.l); // the cover lifting
          dots(c, '8,9 8,15 8,20', NP.dd);
          return;
        }
        /* open, seen from the end: two curling wings */
        const ys = [17, 16, 16, 15, 15, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 10];
        for (let i = 0; i < 16; i++)
          for (const s of [-1, 1]) {
            const x = s < 0 ? 17 - i : 18 + i,
              y = ys[i];
            c.set(x, y, NP.d);
            c.set(x, y - 1, NP.l);
            c.set(x, y - 2, i > 3 ? NP.hi : NP.l);
            if (i > 9) c.set(x, y - 3, NP.l); // the leaves parting at the tips
          }
        dots(c, '2,6 33,6 3,6 32,6', NP.hi);
        dots(c, '17,17 18,17', NP.dd);
        dots(c, '6,9 9,11 26,11 29,9', GY);
      },
    });
  }
  {
    const YL = { hi: hex('#c8b06a'), l: hex('#b8a05a'), m: hex('#a8904e'), d: hex('#8a763e'), dd: hex('#6e5c30') },
      GR = { hi: hex('#c6c2b4'), l: hex('#b0ada2'), m: hex('#9a9890'), d: hex('#7c7a74'), dd: hex('#62605a') },
      BAND = hex('#8d8a84'),
      NAME = hex('#77746c');
    const edges = (c, x0, x1, y0, y1, seed) => {
      const r = rnd(seed);
      for (let y = y0; y <= y1; y++) c.row(y, x0, x1, (y - y0) % 2 ? GR.d : GR.l);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (r() < 0.16) c.set(x, y, (y - y0) % 2 ? GR.l : GR.d); // swollen with damp
    };
    add('phone-book-thick', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sh: 21,
      u: [39, 30],
      su: [33, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 18, 20, YL.m);
          c.row(2, 2, 18, YL.l);
          c.col(2, 2, 20, YL.d); // the soft spine
          c.col(3, 2, 20, YL.l);
          c.rect(4, 4, 12, 5, YL.dd); // a block of title, no words left
          dots(c, '6,4 9,5 11,4', YL.m);
          c.rect(3, 8, 18, 12, BAND); // the blank grey band
          c.row(8, 3, 18, lite(BAND));
          c.row(12, 3, 18, dark(BAND));
          for (const y of [14, 16, 18]) print(c, 4, 9, y, y, YL.dd);
          dots(c, '12,15 13,15 14,15 11,16 15,16 10,17 16,17 10,18 16,18 11,19 12,19 13,20 14,20 15,19', YL.dd); // a tide mark of damp
          dots(c, '12,16 13,16 14,16 11,17 12,17 13,17 14,17 15,17 11,18 12,18 13,18 14,18 15,18 13,19 14,19', YL.l);
          c.poly(
            [
              [14, 2],
              [18, 2],
              [18, 6],
            ],
            GR.l,
          ); // a corner curled back off the first page
          c.poly(
            [
              [14, 3],
              [17, 6],
              [14, 6],
            ],
            PG.l,
          );
          c.line(14, 2, 18, 6, YL.dd);
          c.row(7, 14, 17, YL.d);
          print(c, 16, 18, 4, 7, GR.d);
          edges(c, 2, 18, 21, 23, 5); // the fat edge of the pages
          c.row(21, 2, 18, YL.dd);
          c.row(b, 2, 18, YL.d);
          c.set(2, 22, YL.d);
          c.set(2, 23, YL.d);
          return;
        }
        c.rect(2, 3, 36, b, YL.d); // flopped open
        c.rect(3, 3, 35, b - 4, GR.hi);
        c.row(3, 3, 35, lite(GR.hi));
        edges(c, 3, 35, b - 3, b - 1, 9);
        c.col(19, 3, b, GR.dd); // the gutter
        c.col(18, 3, b - 1, GR.d);
        c.col(20, 3, b - 1, GR.d);
        c.col(17, 4, b - 4, GR.l);
        c.col(21, 4, b - 4, GR.l);
        for (const x0 of [4, 9, 14, 23, 28, 33]) {
          for (let y = 6; y <= b - 5; y += 2) {
            const r = rnd(x0 * 17 + y * 5),
              q = r();
            if (q < 0.08) continue;
            c.set(x0, y, NAME);
            if (q < 0.75) c.set(x0 + 1, y, NAME);
            if (x0 !== 33 && q > 0.3) c.set(x0 + 3, y, GR.d);
          }
        }
        c.row(4, 4, 7, GR.dd);
        c.row(4, 23, 26, GR.dd);
        /* one leaf torn out ragged: its stub by the gutter, the next page under it */
        const tear = [34, 33, 33, 31, 30, 30, 28, 27, 27, 26, 24, 24, 23, 23, 22, 22, 22, 21, 21, 21];
        for (let y = 4; y <= b - 4; y++) {
          const x = tear[y - 4];
          if (x === undefined) continue;
          c.row(y, x + 1, 35, GR.l);
          c.set(x, y, GR.dd);
          c.set(x + 1, y, lite(GR.hi));
          for (let xx = x + 3; xx <= 34; xx += 5) c.set(xx, y, y % 2 ? GR.d : GR.m);
        }
        dots(c, '2,3 36,3', YL.l);
        c.set(35, 3, GR.l);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 18, 3, YL.m); // the fore edge: a block of grey leaves
          c.row(2, 2, 18, YL.l);
          edges(c, 3, 17, 4, b - 2, 2);
          c.col(3, 4, b - 2, GR.hi);
          c.col(17, 4, b - 2, GR.dd);
          c.rect(2, b - 1, 18, b, YL.d);
          c.row(b, 2, 18, YL.dd);
          dots(c, '9,9 10,9 9,10 10,10 11,10 10,11', GR.dd); // thumbed black in the middle
          c.clear(18, 2); // the cover curling up at a corner
          c.clear(17, 2);
          dots(c, '17,3 18,3', YL.l);
          c.row(4, 14, 17, GR.dd);
          c.set(2, 2, YL.hi);
          return;
        }
        /* open, seen side-on: two slumped blocks of leaves and a torn stub standing in the gutter */
        const top = [11, 10, 9, 8, 8, 7, 7, 7, 7, 7, 8, 8, 9, 10];
        for (let i = 0; i < 14; i++)
          for (const s of [-1, 1]) {
            const x = s < 0 ? 2 + i : 30 - i;
            for (let y = top[i]; y <= b - 1; y++) c.set(x, y, y === top[i] ? GR.hi : (y - top[i]) % 2 ? GR.l : GR.d);
          }
        c.row(b, 2, 30, YL.d);
        c.col(2, 12, b, YL.m);
        c.col(30, 12, b, YL.d);
        c.col(16, 11, b, GR.dd);
        dots(c, '16,4 16,5 17,5 16,6 16,7 15,7 16,8 16,9 16,10 15,10', GR.hi); // the stub
        dots(c, '17,6 17,8 17,9', GR.m);
        dots(c, '6,10 7,12 24,11 26,13', GR.dd);
      },
    });
  }
  {
    const BF = { hi: hex('#ccb888'), l: hex('#bea878'), m: hex('#b09a6a'), d: hex('#8f7c54'), dd: hex('#6f6040') },
      PR = hex('#77705a'),
      PP = hex('#c2b08a'),
      PEN = hex('#55525a'),
      GRN = hex('#7a8a6a'),
      BRN = hex('#8a6a50');
    add('ration-book-buff', {
      res: 4,
      w: 20,
      h: 24,
      need: 'side used sideUsed',
      sh: 12,
      u: [52, 28],
      su: [52, 20],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 17, b, BF.m);
          c.row(2, 2, 17, BF.l);
          c.col(2, 2, b, BF.d);
          c.row(b, 2, 17, BF.d);
          dots(c, '3,7 3,8 3,16 3,17', C.rust); // two staples
          dots(c, '8,3 11,3 7,4 12,4 7,6 12,6 8,7 9,7 10,7 11,7', PR); // the crest, worn blank
          c.rect(8, 4, 11, 6, BF.hi);
          dots(c, '9,5', BF.l);
          c.rect(5, 9, 14, 10, PR);
          dots(c, '7,9 10,10 12,9 13,10', BF.m);
          print(c, 6, 13, 12, 3, PR);
          c.frame(4, 14, 15, 20, PR);
          for (let x = 6; x <= 13; x += 2) {
            c.set(x, 17, PR);
            c.set(x, 19, PR);
          }
          dots(c, '6,16 7,15 8,16 9,16 10,15 11,16 12,16 13,15', PEN); // a pencilled name
          dots(c, '6,18 7,18 8,18', PEN);
          dots(c, '14,3 15,3 16,3', BRN);
          c.line(13, 2, 17, 6, BF.l); // a soft crease
          c.clear(17, b);
          dots(c, '16,21 17,20', BF.d);
          dots(c, '5,5 15,11 4,12', BF.d);
          return;
        }
        c.rect(2, 2, 49, 25, PP); // open: pages of coupons
        c.row(2, 2, 49, BF.hi);
        c.row(25, 2, 49, BF.d);
        c.rect(25, 2, 26, 25, BF.d);
        c.col(25, 2, 25, BF.dd);
        dots(c, '25,8 26,8 25,19 26,19', C.rust);
        const keep = { '0,0': GRN, '1,0': GRN, '0,1': GRN, '2,1': BRN, '6,0': BRN, '5,2': BRN, '4,3': GRN, '4,0': GRN };
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 4; j++) {
            const x = (i < 4 ? 4 : 9) + 5 * i,
              y = 4 + 5 * j,
              k = keep[i + ',' + j];
            if (k) {
              c.rect(x, y, x + 3, y + 3, blend(k, BF.hi, 0.6));
              c.frame(x, y, x + 3, y + 3, PR);
              c.set(x + 1, y + 1, k);
              c.set(x + 2, y + 2, dark(k));
            } else {
              c.rect(x, y, x + 3, y + 3, BF.d); // cut out: the cover shows through
              c.row(y, x, x + 3, BF.dd);
            }
          }
        c.clearRect(39, 14, 49, 25); // a whole corner gone to the grocer
        c.clearRect(44, 9, 49, 13);
        c.clearRect(2, 14, 7, 25);
        c.clearRect(8, 19, 12, 25);
        c.row(13, 2, 7, BF.d);
        c.row(13, 39, 43, BF.hi);
        c.row(18, 8, 8, BF.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.row(b, 3, 17, BF.dd); // edge-on, lying
          c.row(b - 1, 2, 17, PP);
          c.row(b - 2, 2, 17, BF.l);
          c.set(2, b - 1, BF.d);
          c.row(b - 3, 11, 17, BF.l); // the cover lifting
          c.row(b - 2, 12, 17, PP);
          c.set(17, b - 4, BF.l);
          c.set(16, b - 4, BF.l);
          c.row(b - 3, 16, 17, PP);
          dots(c, '5,' + (b - 1) + ' 9,' + (b - 1), BF.d);
          return;
        }
        /* open, edge-on: the leaves snipped ragged */
        for (let i = 0; i < 24; i++)
          for (const s of [-1, 1]) {
            const x = s < 0 ? 25 - i : 26 + i,
              y = b - Math.round(i * 0.17);
            c.set(x, y, BF.d);
            c.set(x, y - 1, PP);
            if (![3, 4, 9, 10, 11, 16, 20, 21].includes(i)) c.set(x, y - 2, BF.hi);
            if ([6, 7, 13, 18, 22].includes(i)) c.set(x, y - 3, PP);
            if ([7, 22].includes(i)) c.set(x, y - 4, BF.hi);
          }
        dots(c, '25,' + (b - 2) + ' 26,' + (b - 2), BF.dd);
        dots(c, '25,' + (b - 1) + ' 26,' + (b - 1), C.rust);
      },
    });
  }
  {
    const WD = { hi: hex('#b08a5c'), l: hex('#9c7a50'), m: hex('#8a6a44'), d: hex('#74583a'), dd: hex('#5c452c') },
      TH = hex('#3f2a20'),
      THL = hex('#6a4a34'),
      WAX = hex('#2e2a26'),
      WAXL = hex('#45403a'),
      SCR = hex('#8a8270'),
      BN = { hi: hex('#ece6d0'), l: C.bone, d: hex('#a89e84') };
    /** The stylus: a bone pin from the point x0, y0 to the flat rubbing end x1, y1. */
    const stylus = (c, x0, y0, x1, y1) => {
      c.line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, WD.dd);
      c.line(x0, y0 + 1, x1, y1 + 1, BN.d);
      c.line(x0, y0, x1, y1, BN.l);
      c.set(x0, y0 + 1, BN.d);
      c.set(x1, y1 - 1, BN.hi); // the spatula end
      c.set(x1 - 1, y1 - 1, BN.hi);
      c.set(x1 + 1, y1, BN.l);
      c.set(x1 + 1, y1 + 1, BN.d);
      c.set(Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), BN.hi);
    };
    const leaf = (c, x0, y0, x1, y1, seed) => {
      c.rect(x0, y0, x1, y1, WD.m);
      c.row(y0, x0, x1, WD.l);
      c.col(x0, y0, y1, WD.l);
      c.row(y1, x0, x1, WD.dd);
      c.col(x1, y0, y1, WD.d);
      c.rect(x0 + 2, y0 + 2, x1 - 2, y1 - 2, WAX);
      c.row(y0 + 2, x0 + 2, x1 - 2, C.night); // the lip of the recess
      c.col(x0 + 2, y0 + 2, y1 - 2, C.night);
      const r = rnd(seed);
      for (let i = 0; i < 5; i++) c.set(x0 + 4 + Math.floor(r() * (x1 - x0 - 7)), y0 + 3 + Math.floor(r() * (y1 - y0 - 6)), WAXL);
      c.set(x0 + 1, y0 + 1, WD.hi);
      c.set(x1 - 1, y1 - 1, WD.d);
    };
    add('wax-tablet-stylus', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sh: 12,
      u: [24, 30],
      su: [33, 12],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(3, 2, 21, 11, WD.m); // the upper leaf, shut on the lower
          c.row(2, 3, 21, WD.hi);
          c.col(3, 2, 11, WD.l);
          for (const [y, x0, x1] of [[4, 5, 12], [6, 9, 20], [8, 4, 10], [9, 13, 19], [10, 6, 9]]) c.row(y, x0, x1, WD.d); // the grain
          dots(c, '15,4 16,4 16,5 17,5', WD.l);
          dots(c, '7,7 8,7', WD.dd); // a knot
          c.row(12, 3, 21, C.night); // the dark line where they meet
          c.row(13, 3, 21, WD.d);
          c.row(14, 3, 21, WD.d);
          c.row(b, 3, 21, WD.dd);
          dots(c, '6,14 11,13 17,14', WD.dd);
          for (const y of [4, 9]) {
            c.rect(2, y, 4, y + 1, TH); // the thongs of the hinge
            c.set(2, y, THL);
            c.set(3, y, THL);
          }
          c.col(2, 11, 14, TH);
          c.set(2, 12, THL);
          stylus(c, 6, 11, 19, 3);
          return;
        }
        leaf(c, 2, 2, 21, 12, 3); // open flat
        leaf(c, 2, 16, 21, b, 8);
        for (const x of [5, 6, 16, 17]) c.col(x, 13, 15, x % 11 === 5 ? THL : TH);
        dots(c, '5,12 6,12 16,12 17,12 5,16 6,16 16,16 17,16', TH);
        for (const x of [5, 7, 9, 11, 14, 16, 18]) c.col(x, 5, 6, SCR); // tally marks scratched in the wax
        for (const x of [5, 7, 11, 13, 15, 17]) c.col(x, 8, 9, SCR);
        c.line(10, 9, 18, 8, SCR);
        for (const x of [5, 7, 9, 11]) c.col(x, 19, 20, SCR);
        c.line(4, 21, 12, 19, SCR);
        dots(c, '15,19 15,20 17,19', SCR);
        stylus(c, 8, 25, 18, 20);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          for (const y0 of [b - 6, b - 2]) {
            c.row(y0, 3, 21, WD.l); // two thin boards, edge-on
            c.row(y0 + 1, 3, 21, WD.m);
            c.row(y0 + 2, 3, 21, WD.dd);
            dots(c, `7,${y0 + 1} 8,${y0 + 1} 14,${y0 + 1} 19,${y0 + 1}`, WD.d);
          }
          c.row(b - 3, 4, 21, C.night);
          c.clearRect(3, b, 21, b); // the lower board is one pixel thinner, on the ground
          c.row(b, 3, 21, WD.dd);
          c.row(b - 1, 3, 21, WD.m);
          c.col(2, b - 6, b, TH); // the thong hinge
          c.col(3, b - 5, b - 1, TH);
          dots(c, `2,${b - 6} 2,${b - 3} 3,${b - 3}`, THL);
          c.row(b - 7, 7, 18, BN.l); // the stylus on top
          c.set(6, b - 7, BN.d);
          dots(c, `18,${b - 8} 19,${b - 8} 19,${b - 7}`, BN.hi);
          return;
        }
        /* open, from the end: two boards flat on the ground, hinged in the middle */
        for (const [x0, x1] of [[2, 14], [18, 30]]) {
          c.row(b - 2, x0, x1, WD.l);
          c.row(b - 1, x0, x1, WD.m);
          c.row(b, x0, x1, WD.dd);
          c.row(b - 2, x0 + 2, x1 - 2, WAX);
          c.set(x0, b - 3, WD.hi);
          c.set(x0 + 1, b - 3, WD.hi);
          c.set(x1, b - 3, WD.l);
          c.set(x1 - 1, b - 3, WD.l);
        }
        c.rect(15, b - 1, 17, b, TH);
        c.row(b - 2, 15, 17, THL);
        c.line(20, b - 4, 28, b - 6, BN.l);
        c.line(20, b - 3, 28, b - 5, BN.d);
        dots(c, `28,${b - 7} 29,${b - 6} 29,${b - 7}`, BN.hi);
        c.set(19, b - 3, BN.d);
      },
    });
  }

  /* ---------- slips, cards and leaflets ---------- */
  {
    const RC = { hi: hex('#dedcd4'), l: hex('#d0cec6'), m: hex('#c4c2ba'), d: hex('#a9a7a0'), dd: hex('#8a8880') },
      FAINT = hex('#a3a199'),
      TOTAL = hex('#55525a');
    const items = (c, x0, x1, y0, y1, seed) => {
      const r = rnd(seed);
      for (let y = y0; y <= y1; y += 2) {
        const n = 2 + Math.floor(r() * 3);
        c.row(y, x0, x0 + n, FAINT);
        c.row(y, x1 - 1 - (r() < 0.3 ? 1 : 0), x1, FAINT);
      }
    };
    add('receipt-long-curled', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      u: [15, 45],
      su: [9, 45],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(3, 4, 11, b - 3, RC.m); // the strip, standing on its curl
          c.col(3, 4, b - 3, RC.l);
          c.rect(3, 7, 11, 9, RC.l); // where it bellies forward
          c.row(8, 3, 11, RC.hi);
          c.rect(3, 15, 11, 17, RC.d); // and where it falls back
          items(c, 4, 10, 6, 12, 4);
          items(c, 4, 10, 14, 18, 9);
          c.row(13, 4, 10, RC.d);
          c.rect(2, 2, 12, 4, RC.l); // the top end rolled over
          c.row(2, 3, 11, RC.hi);
          c.row(4, 2, 12, RC.d);
          c.row(5, 3, 11, RC.dd);
          c.clear(2, 2);
          c.clear(12, 2);
          c.rect(2, b - 3, 12, b, RC.m); // the bottom end rolled under
          c.row(b - 4, 3, 11, RC.dd);
          c.row(b - 3, 2, 12, RC.l);
          c.row(b - 2, 2, 12, RC.hi);
          c.row(b, 3, 11, RC.dd);
          c.clear(2, b);
          c.clear(12, b);
          dots(c, `2,${b - 1} 2,${b - 2}`, RC.dd); // the coil seen at the end
          return;
        }
        c.rect(3, 2, 11, b, RC.m); // held flat: a very long list
        c.col(3, 2, b, RC.l);
        c.row(2, 3, 11, RC.d);
        c.row(3, 3, 11, RC.l);
        for (let x = 3; x <= 11; x += 2) {
          c.clear(x, 2); // torn off the roll against the teeth
          c.clear(x + 1, b);
        }
        c.row(5, 5, 9, FAINT);
        c.row(6, 6, 8, FAINT);
        for (let x = 4; x <= 10; x += 2) c.set(x, 8, FAINT);
        items(c, 4, 10, 10, 30, 12);
        for (let x = 4; x <= 10; x += 2) c.set(x, 32, RC.dd);
        c.row(34, 4, 6, TOTAL); // the total, darker
        c.row(34, 8, 10, TOTAL);
        c.row(35, 8, 10, TOTAL);
        for (const x of [4, 6, 7, 9, 10]) c.col(x, 37, 39, RC.dd);
        c.rect(3, 18, 11, 20, RC.l); // it still wants to curl
        items(c, 4, 10, 18, 20, 30);
        c.row(b - 1, 3, 11, RC.d);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          const xs = [5, 5, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4];
          for (let y = 3; y <= 22; y++) {
            c.set(xs[y - 3], y, RC.l); // edge-on: a thin S
            c.set(xs[y - 3] + 1, y, RC.d);
          }
          dots(c, '6,2 7,2 8,3 8,4 7,5', RC.l); // curled over at the top
          dots(c, '7,3', RC.d);
          dots(c, `4,23 5,${b} 6,${b} 7,23 7,22`, RC.l); // and under at the foot
          dots(c, `5,23 6,23 3,22`, RC.d);
          return;
        }
        c.col(4, 3, b - 1, RC.l);
        c.col(5, 3, b - 1, RC.d);
        dots(c, `5,2 6,2 4,${b} 3,${b}`, RC.l);
        dots(c, '5,20 5,21', RC.dd);
      },
    });
  }
  {
    const IV = { hi: hex('#e6dfc8'), l: hex('#d9d1b8'), m: hex('#d0c8b0'), d: hex('#b8a878'), dd: hex('#958a66') },
      CORD = hex('#8a7a5a'),
      TS = { l: hex('#a86474'), m: hex('#8a4a5a'), d: hex('#693644') },
      PCL = hex('#6a5a3a'),
      PEN = hex('#6a665e'),
      PR = hex('#8a8068');
    /** The silk tassel hanging from x, y (its knot) and the tiny pencil on its own cord. */
    const tassel = (c, x, y) => {
      c.set(x, y, TS.l);
      c.row(y + 1, x - 1, x + 1, TS.m);
      c.row(y + 2, x - 1, x + 1, TS.m);
      c.row(y + 3, x - 1, x + 1, TS.m);
      c.col(x - 1, y + 1, y + 3, TS.l);
      c.col(x + 1, y + 1, y + 3, TS.d);
      c.set(x, y + 1, GILT);
      c.set(x, y + 4, TS.d);
      c.set(x - 1, y + 4, TS.m);
    };
    const pencil = (c, x, y) => {
      c.set(x, y, GILT);
      c.col(x, y + 1, y + 3, PCL);
      c.set(x, y + 2, lite(PCL));
      c.set(x, y + 4, C.bone);
      c.set(x, y + 5, INK);
    };
    add('dance-card-tasselled', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 9,
      u: [27, 24],
      su: [21, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(3, 2, 11, 14, IV.m);
          c.row(2, 3, 11, IV.hi);
          c.col(3, 2, 14, IV.d); // the fold
          c.col(11, 2, 14, GILT); // a gilt edge, worn
          c.row(14, 4, 11, GILT);
          dots(c, '11,5 11,6 11,11 7,14 8,14', IV.d);
          c.frame(5, 4, 9, 12, IV.d); // a printed cartouche
          dots(c, '5,4 9,4 5,12 9,12', IV.m);
          dots(c, '7,6 6,7 8,7 7,8', TS.m); // a little rose
          c.set(7, 7, TS.l);
          c.row(10, 6, 8, PR);
          c.col(4, 15, 16, CORD); // the cords
          c.col(10, 15, 15, CORD);
          tassel(c, 4, 17);
          pencil(c, 10, 16);
          return;
        }
        c.rect(2, 2, 24, 14, IV.m); // open: the list of dances
        c.row(2, 2, 24, IV.hi);
        c.col(13, 2, 14, IV.dd);
        c.col(12, 2, 14, IV.d);
        c.col(14, 2, 14, IV.l);
        c.col(2, 3, 14, GILT);
        c.col(24, 3, 14, GILT);
        c.row(14, 2, 24, GILT);
        dots(c, '2,7 2,8 24,5 24,11 6,14 7,14 19,14', IV.d);
        for (let y = 4, i = 0; y <= 12; y += 2, i++) {
          c.set(4, y, PR);
          c.row(y, 6, 8 + ((i * 3) % 3), PR); // the dances, printed
          for (let x = 16; x <= 22; x += 2) c.set(x, y, IV.d); // a line for each partner
          if (i === 3) continue; // one left empty
          const r = rnd(i + 3);
          for (let x = 16; x <= 21 - (i % 2); x++) c.set(x, y - (r() < 0.35 ? 1 : 0), PEN);
        }
        c.col(13, 15, 16, CORD);
        dots(c, '12,16 11,16 14,16 15,16', CORD);
        tassel(c, 11, 17);
        pencil(c, 15, 16);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.col(3, 2, 14, IV.l); // edge-on
          c.col(4, 2, 14, IV.d);
          dots(c, '4,2 4,14 4,8', GILT);
          c.col(4, 15, 16, CORD);
          tassel(c, 4, 17);
          return;
        }
        /* open, held by the fold: a V with the cord hanging from it */
        for (let i = 0; i <= 7; i++)
          for (const s of [-1, 1]) {
            const x = 10 + s * i,
              y = 10 - i;
            c.set(x, y, s < 0 ? IV.l : IV.m);
            c.set(x, y - 1, s < 0 ? IV.hi : IV.l);
            c.set(x + s, y, IV.d);
          }
        dots(c, '2,2 2,3 18,2 18,3', GILT);
        c.set(10, 10, IV.dd);
        c.col(10, 11, 11, CORD);
        tassel(c, 10, 11);
      },
    });
  }
  {
    const WT = { hi: hex('#e4e0d2'), l: hex('#d8d4c6'), m: hex('#d0ccbe'), d: hex('#b4b0a2'), dd: hex('#908c80') },
      MK = hex('#34382e'),
      MK2 = hex('#3e4438'),
      MK3 = hex('#4a5042'),
      WALL = hex('#55604e'),
      WALL2 = hex('#6a7560'),
      FLOOR = hex('#3a4236'),
      DEEP = hex('#262a22'),
      GH = C.ghost,
      GH2 = hex('#8fa0a2'),
      GH3 = hex('#6f8280');
    add('instant-photo-developing', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 9,
      su: [12, 24],
      f(c, used) {
        const b = c.h - 3;
        c.rect(2, 2, 18, b, WT.m); // the thick white frame, deeper at the foot
        c.row(2, 2, 18, WT.hi);
        c.col(2, 2, b, WT.l);
        c.row(b, 2, 18, WT.d);
        c.col(18, 3, b, WT.d);
        c.row(18, 4, 16, WT.l); // the ridge of the pod
        c.row(19, 4, 16, WT.d);
        dots(c, '5,20 6,20 14,17', WT.d);
        c.rect(4, 4, 16, 15, MK);
        c.row(3, 4, 16, WT.d);
        c.col(3, 4, 15, WT.d);
        if (!used) {
          c.rect(6, 7, 12, 12, MK2); // something beginning to come
          c.rect(8, 9, 14, 14, MK2);
          dots(c, '12,8 13,9 13,10 12,11', MK3);
          c.line(4, 8, 8, 4, MK3); // the gloss
          c.line(4, 10, 10, 4, MK2);
          return;
        }
        c.rect(4, 4, 16, 11, WALL); // a dim room
        c.rect(4, 4, 16, 5, hex('#48523f'));
        c.rect(4, 12, 16, 15, FLOOR);
        c.row(12, 4, 16, DEEP);
        c.line(4, 15, 7, 13, DEEP);
        c.line(10, 15, 11, 13, DEEP);
        c.rect(5, 6, 8, 11, DEEP); // a doorway
        c.rect(6, 7, 8, 11, hex('#1c1f1a'));
        c.set(8, 9, WALL2);
        c.rect(10, 6, 12, 8, WALL2); // a picture on the wall
        c.set(11, 7, WALL);
        c.rect(14, 7, 15, 8, GH); // the pale figure in the corner
        c.rect(13, 9, 15, 12, GH2);
        c.col(14, 9, 11, GH);
        dots(c, '13,13 15,13 14,14 16,10 16,11', GH3);
        dots(c, '14,13 15,12', GH2);
        dots(c, '13,8 16,8', GH3);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.col(4, 2, b, WT.l); // edge-on
          c.col(5, 2, b, WT.d);
          c.col(3, 17, b - 1, WT.l); // the pod at the foot
          c.set(4, 2, WT.hi);
          return;
        }
        for (let y = 2; y <= b; y++) {
          const x = 2 + Math.round((b - y) * 0.22); // tilted to the light
          c.set(x, y, WT.l);
          c.set(x + 1, y, y >= 4 && y <= 15 ? (y % 5 === 0 ? WALL : MK) : WT.m);
          c.set(x + 2, y, y >= 4 && y <= 15 ? WALL : WT.m);
          c.set(x + 3, y, WT.d);
        }
        dots(c, '7,10 6,11', GH2);
      },
    });
  }
  {
    const RD = { l: hex('#a8605a'), m: hex('#8a3a34'), d: hex('#6a2a28') },
      WT = { hi: hex('#dcd8ca'), l: hex('#d0ccbe'), m: hex('#bdb9aa'), d: hex('#a39f92'), dd: hex('#8a867a') },
      BAND = { l: hex('#b8a472'), m: hex('#a08a5a'), d: hex('#7c6a42') },
      PIP = hex('#2a2830'),
      PIPR = hex('#9a3430');
    /** A card's back, x0..x1 by y0..y1: a grimy white border round a faded red lattice. */
    const back = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, WT.l);
      for (let y = y0 + 2; y <= y1 - 2; y++)
        for (let x = x0 + 2; x <= x1 - 2; x++) c.set(x, y, (x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0 ? RD.l : RD.m);
      c.row(y1 - 2, x0 + 2, x1 - 2, RD.d);
      c.col(x1, y0, y1, WT.d);
      c.row(y1, x0, x1, WT.d);
      c.clear(x0, y0);
      c.clear(x1, y0);
      c.clear(x0, y1);
      c.clear(x1, y1);
    };
    const face = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, WT.l);
      c.row(y0, x0, x1, WT.hi);
      c.col(x1, y0, y1, WT.d);
      c.row(y1, x0, x1, WT.d);
      c.clear(x0, y0);
      c.clear(x1, y0);
      c.clear(x0, y1);
      c.clear(x1, y1);
    };
    const pip = (c, x, y, col) => {
      c.set(x + 1, y, col);
      c.row(y + 1, x, x + 2, col);
      c.set(x + 1, y + 2, col);
    };
    add('playing-cards-worn', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [48, 28],
      su: [36, 16],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          back(c, 2, 2, 17, b - 2);
          c.row(b - 1, 2, 17, WT.d); // the grimy edges of the pack below
          c.row(b, 3, 16, WT.dd);
          dots(c, `5,${b - 1} 9,${b - 1} 10,${b - 1} 14,${b - 1}`, WT.dd);
          dots(c, '3,3 16,3 3,4 15,2', WT.d); // corners gone soft
          dots(c, `3,${b - 3} 16,${b - 3}`, WT.d);
          c.rect(2, 12, 17, 14, BAND.m); // the rubber band
          c.row(12, 2, 17, BAND.l);
          c.row(14, 2, 17, BAND.d);
          c.row(15, 3, 16, RD.d);
          dots(c, '9,13 10,13', BAND.l); // a twist in it
          dots(c, '11,12 8,14', BAND.d);
          return;
        }
        /* fanned out in a row, the last few face up */
        const tops = [4, 3, 2, 2, 2, 3, 4],
          xs = [2, 7, 12, 17, 22, 27, 30];
        for (let i = 0; i < 7; i++) {
          const x = xs[i],
            y = tops[i];
          if (i) c.col(x - 1, y + 1, y + 20, WT.dd);
          (i < 4 ? back : face)(c, x, y, x + 15, y + 21);
        }
        dots(c, '23,4 24,4 23,5 24,6 23,7 24,7', PIP); // the corners of two cards under the last
        pip(c, 23, 9, PIP);
        c.set(24, 12, PIP);
        dots(c, '28,5 29,5 28,6 28,7 29,7 28,8', PIPR);
        pip(c, 27, 10, PIPR);
        dots(c, '32,6 33,6 32,7 32,8 33,8 33,9 32,9', PIPR); // the last one whole: a five of diamonds
        for (const [x, y] of [[34, 6], [40, 6], [37, 12], [34, 18], [40, 18]]) {
          pip(c, x, y, PIPR);
          c.set(x + 1, y + 1, hex('#b85a50'));
        }
        dots(c, '42,20 43,20 43,21 42,22 43,22', PIPR);
        dots(c, '36,22 41,11 33,15', WT.d);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          for (let x = 4; x <= 11; x++) c.col(x, 2, b, x % 2 ? WT.d : WT.l); // a block of grimy edges
          c.col(4, 2, b, WT.hi);
          c.col(11, 2, b, WT.dd);
          c.clear(4, 2);
          c.clear(11, 2);
          c.clear(4, b);
          c.clear(11, b);
          dots(c, '6,7 6,8 8,9 8,10 7,18 7,19 9,20 5,21', WT.dd);
          c.set(7, 1, WT.l); // one card standing proud
          c.rect(3, 12, 12, 14, BAND.m);
          c.row(12, 3, 12, BAND.l);
          c.row(14, 3, 12, BAND.d);
          c.clear(3, 12);
          c.clear(12, 14);
          return;
        }
        /* the fan seen from the side: cards lapped like tiles */
        for (let i = 0; i < 6; i++) {
          const x = 3 + i * 4;
          c.line(x, b - 1, x + 9, b - 4, i < 4 ? RD.m : WT.hi);
          c.line(x, b, x + 9, b - 3, WT.d);
          c.set(x, b, WT.dd);
        }
        c.row(b, 22, 32, WT.d);
        c.row(b - 1, 23, 32, WT.hi);
        dots(c, `30,${b - 2} 31,${b - 2}`, PIP);
      },
    });
  }
  {
    const GN = { hi: hex('#7d9a74'), l: hex('#62805a'), m: hex('#4d6a48'), d: hex('#3a5236'), dd: hex('#2a3c28') },
      BK = hex('#24222a'),
      SMK = hex('#a9a79a'),
      TIME = hex('#77746c'),
      PEN = hex('#55525a');
    add('railway-timetable-folded', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [52, 28],
      su: [44, 20],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 17, b, GN.m);
          c.row(2, 2, 17, GN.l);
          c.col(2, 2, b, GN.l);
          c.col(17, 2, b, PG.m); // the folds at the fore edge
          dots(c, '17,2 17,6 17,7 17,13 17,19 17,20 17,25', GN.d);
          c.rect(4, 4, 15, 5, PG.l); // the title
          dots(c, '6,4 9,5 10,4 13,5 13,4', GN.m);
          c.rect(3, 8, 16, 18, PG.l); // a cream panel with a little engine
          c.row(18, 3, 16, PG.d);
          art(c, 3, 9, ['...ww.w.......', '..www.........', '..#......####.', '..#..##..#::#.', '.#########::#.', '#############.', '.##.##....##..', '.##.##....##..', '--------------'], {
            '#': BK,
            w: SMK,
            ':': PG.d,
            '-': PG.dd,
          });
          dots(c, '5,15 8,15 14,15', TIME); // hubs
          print(c, 4, 15, 21, 6, GN.hi);
          print(c, 6, 13, 23, 9, GN.l);
          c.row(19, 3, 16, GN.d);
          c.row(13, 2, 2, GN.hi); // creased soft across the middle
          c.row(13, 17, 17, GN.hi);
          dots(c, '2,2 3,2 16,2 2,25 3,25', GN.hi);
          return;
        }
        /* opened out wide: four panels of tiny times */
        for (let p = 0; p < 4; p++) {
          const x0 = 2 + p * 12,
            up = p % 2 === 0;
          c.rect(x0, 3, x0 + 11, 24, up ? PG.l : PG.m);
          c.row(up ? 2 : 3, x0, x0 + 11, up ? PG.hi : PG.l);
          if (up) c.row(25, x0, x0 + 11, PG.d);
          c.col(x0 + 11, up ? 2 : 3, up ? 25 : 24, up ? PG.d : PG.dd); // the creases
          c.rect(x0 + 1, 4, x0 + 10, 5, up ? GN.l : GN.m); // the heading of each
          print(c, x0 + 2, x0 + 9, 5, p + 2, PG.l);
          const r = rnd(p + 11);
          for (let k = 0; k < 3; k++) {
            const x = x0 + 2 + k * 3;
            for (let y = 9; y <= 23; y += 2) {
              const q = r();
              if (q < 0.15) continue;
              c.set(x, y, TIME);
              c.set(x + 1, y, q < 0.7 ? TIME : PG.d);
            }
          }
          c.row(7, x0 + 1, x0 + 10, PG.d);
        }
        c.rect(2, 3, 13, 24, GN.m); // the cover panel, seen from behind
        c.row(2, 2, 13, GN.l);
        c.row(25, 2, 13, GN.dd);
        c.col(13, 2, 25, GN.dd);
        c.rect(4, 5, 11, 22, GN.d);
        c.frame(4, 5, 11, 22, GN.l);
        print(c, 6, 9, 9, 3, GN.l);
        print(c, 6, 9, 11, 5, GN.l);
        const ring = '30,8 31,7 32,7 33,7 34,8 35,9 35,10 35,11 35,12 35,13 35,14 35,15 35,16 35,17 35,18 35,19 35,20 35,21 34,22 33,23 32,23 31,23 30,22 29,21 29,20 29,19 29,18 29,17 29,16 29,15 29,14 29,13 29,12 29,11 29,10 29,9 30,7';
        dots(c, ring, PEN); // one train ringed in pencil
        dots(c, '36,22 37,23 38,23', PEN);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          /* edge-on: five leaves folded tight, the folds turn about at top and foot */
          const cols = [GN.l, GN.d, PG.l, PG.dd, PG.hi, PG.dd, PG.l, PG.dd, GN.m, GN.d];
          for (let i = 0; i < 10; i++) c.col(5 + i, 2, b, cols[i]);
          for (const x of [6, 10]) c.clearRect(x, 2, x, 4);
          for (const x of [8, 12]) c.clearRect(x, b - 2, x, b);
          dots(c, '8,2 12,2', PG.l);
          dots(c, `6,${b} 10,${b}`, PG.d);
          dots(c, '5,2 5,13', GN.hi);
          dots(c, '7,9 9,15 11,8 11,20 7,19', PG.d);
          return;
        }
        /* half open: a zigzag */
        const pts = [
          [3, b],
          [11, 4],
          [20, b],
          [29, 4],
          [38, b],
        ];
        for (let i = 0; i < 4; i++) {
          const [x0, y0] = pts[i],
            [x1, y1] = pts[i + 1],
            down = y1 > y0;
          for (let t = 0; t <= 2; t++) c.line(x0 + t, y0, x1 + t, y1, i === 0 ? (t === 0 ? GN.l : GN.m) : t === 0 ? PG.hi : down ? PG.m : PG.l);
          if (i) for (let k = 1; k <= 4; k++) c.set(Math.round(x0 + ((x1 - x0) * k) / 5) + 1, Math.round(y0 + ((y1 - y0) * k) / 5), TIME);
        }
        dots(c, '11,3 12,3 29,3 30,3', PG.hi);
        dots(c, `20,${b} 21,${b} 22,${b}`, PG.d);
      },
    });
  }

  /* ---------- a tin of recipes, a score, a comic, the family bible, sealing wax ---------- */
  {
    const CR = { hi: hex('#dcd4b8'), l: hex('#d0c8ae'), m: hex('#c2b89c'), d: hex('#a39a82'), dd: hex('#857c68') },
      TIN = { l: hex('#a39e90'), m: hex('#8f8a7c'), d: hex('#77736a') },
      CH = hex('#8f4a40'),
      CHL = hex('#b0685a'),
      STEM = hex('#6a7a52'),
      WH = hex('#d6d2c4'),
      STAIN = hex('#a8956a');
    const cherry = (c, x, y) => {
      art(c, x, y, ['..g..', '.g.g.', 'rr.g.', 'Rr.rr', '...Rr'], { g: STEM, r: CH, R: CHL });
    };
    /** The body of the box from y0 down, x0..x1; label: the little brass holder on its front. */
    const body = (c, x0, x1, y0, y1, label) => {
      c.rect(x0, y0, x1, y1, CR.m);
      c.col(x0, y0, y1, CR.l);
      c.col(x1, y0, y1, CR.d);
      c.col(x1 - 1, y0, y1, CR.d);
      c.row(y1, x0, x1, CR.dd);
      if (label) {
        c.rect(10, y0 + 3, 17, y0 + 7, C.brass);
        c.row(y0 + 3, 10, 17, C.gold);
        c.row(y0 + 7, 10, 17, dark(C.brass));
        c.rect(11, y0 + 4, 16, y0 + 6, WH);
        c.row(y0 + 5, 12, 15, FADE);
        cherry(c, x0 + 1, y0 + 5);
        cherry(c, x1 - 6, y0 + 1);
        cherry(c, x1 - 7, y0 + 7);
        dots(c, `${x0 + 2},${y0 + 5} ${x0 + 3},${y0 + 6}`, CR.m); // the print rubbed off in places
        dots(c, `${x0 + 9},${y1} ${x0 + 10},${y1} ${x0 + 16},${y1} ${x1 - 2},${y1 - 1}`, C.rust);
        dots(c, `${x0 + 1},${y0 + 2} ${x0 + 1},${y0 + 3} ${x1 - 3},${y1 - 2}`, TIN.m); // chipped to the tin
      } else {
        cherry(c, x0 + 2, y0 + 1);
        cherry(c, x0 + 5, y0 + 7);
        dots(c, `${x0 + 4},${y1} ${x0 + 5},${y1}`, C.rust);
        dots(c, `${x0 + 1},${y1 - 3} ${x0 + 1},${y1 - 2}`, TIN.m);
      }
    };
    const lid = (c, x0, x1, y0) => {
      c.rect(x0, y0 + 1, x1, y0 + 6, CR.m);
      c.row(y0, x0 + 1, x1 - 1, CR.hi);
      c.row(y0 + 1, x0, x1, CR.l);
      c.col(x0, y0 + 1, y0 + 6, CR.l);
      c.col(x1, y0 + 1, y0 + 6, CR.d);
      c.row(y0 + 6, x0, x1, CR.d);
      c.row(y0 + 7, x0 + 1, x1 - 1, CR.dd); // the shadow under its lip
    };
    add('recipe-box-index-cards', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 20,
      u: [28, 32],
      su: [24, 32],
      f(c, used) {
        const b = c.h - 3;
        body(c, 3, 24, b - 11, b, true);
        if (!used) {
          lid(c, 2, 25, 2);
          cherry(c, 6, 3);
          cherry(c, 17, 3);
          dots(c, '8,3 18,5', CR.m);
          dots(c, '22,9 23,9 23,10 22,11 24,8', C.rust); // rust creeping round from the hinge
          dots(c, '3,8 4,8 12,8', TIN.m);
          return;
        }
        c.rect(2, 2, 25, 12, TIN.m); // the lid thrown back: bare tin inside
        c.frame(2, 2, 25, 12, CR.m);
        c.row(2, 3, 24, CR.hi);
        c.col(25, 3, 12, CR.d);
        c.row(3, 3, 24, TIN.d);
        c.col(3, 3, 11, TIN.d);
        c.line(8, 9, 13, 4, TIN.l); // a dull shine
        c.line(10, 9, 14, 5, TIN.l);
        dots(c, '4,11 5,11 4,10 22,11 23,11 23,10 21,11', C.rust);
        /* index cards standing in a row, their tabs at different heights */
        const card = (y, tx, col, seed) => {
          c.rect(5, y, 22, 17, col);
          c.rect(tx, y - 2, tx + 4, y - 1, col);
          c.row(y - 2, tx, tx + 4, blend(col, PG.hi, 0.6));
          c.row(y, 5, 22, blend(col, PG.hi, 0.6));
          c.row(y - 1, 5, tx - 1, PG.dd);
          c.row(y - 1, tx + 5, 22, PG.dd);
          c.row(y - 1, tx + 1, tx + 3, INK); // a word on the tab
          print(c, 6, 21, y + 1, seed, FADE);
          c.col(22, y, 17, dark(col));
        };
        card(9, 6, PG.m, 5);
        card(12, 12, PG.l, 9);
        card(15, 17, WH, 4);
        c.row(8, 5, 5, TIN.m);
        dots(c, '9,13 10,13 10,14 17,10 18,10 18,11 8,16', STAIN); // gravy
        c.row(b - 11, 3, 24, CR.hi); // the rim of the box
        c.row(b - 12, 4, 23, CR.dd);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          body(c, 4, 15, b - 11, b, false);
          lid(c, 3, 16, 2);
          cherry(c, 7, 3);
          c.rect(16, 8, 17, 10, TIN.d); // the hinge at the back
          dots(c, '17,8 16,10 15,9 14,10 15,11', C.rust);
          c.set(16, 8, TIN.l);
          return;
        }
        body(c, 3, 14, b - 11, b, false);
        c.row(b - 11, 3, 14, CR.hi);
        c.rect(4, 14, 11, 17, PG.dd); // the cards, edge-on
        for (let i = 0; i < 4; i++) {
          const x = 4 + i * 2,
            top = [13, 11, 13, 12][i];
          c.col(x, top, 17, i % 2 ? PG.l : WH);
          c.col(x + 1, top + 1, 17, PG.d);
        }
        dots(c, '6,12 10,13', INK);
        c.set(8, 15, STAIN);
        c.rect(13, 4, 18, 18, CR.m); // the lid standing open behind
        c.col(13, 4, 17, TIN.d);
        c.col(12, 5, 17, TIN.m);
        c.col(14, 4, 18, CR.l);
        c.col(18, 4, 18, CR.d);
        c.row(4, 14, 18, CR.hi);
        cherry(c, 14, 7);
        c.rect(15, 17, 16, 19, TIN.d); // the hinge
        dots(c, '15,17 17,19 14,19 16,20 17,18', C.rust);
      },
    });
  }
  {
    const SM = { hi: hex('#e0d8be'), l: hex('#d6cdb2'), m: hex('#cfc6aa'), d: hex('#b0a88e'), dd: hex('#8f876e') },
      FOX = hex('#a8956a'),
      WR = hex('#7a8068'),
      WRD = hex('#565c4a'),
      LINE = hex('#9a9684'),
      NOTE = hex('#2a2622');
    add('sheet-music-folded', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      u: [39, 27],
      su: [27, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 18, b, SM.m);
          c.row(2, 2, 18, SM.hi);
          c.col(2, 2, b, SM.d);
          c.col(18, 2, b, SM.d);
          c.row(b, 2, 18, SM.d);
          c.rect(5, 4, 13, 5, INK); // the title, heavy
          dots(c, '7,4 10,5 12,4 8,5', SM.m);
          c.row(7, 7, 11, FADE);
          c.oval(6, 9, 14, 18, WR); // an engraved wreath
          c.oval(7, 10, 13, 17, SM.m);
          dots(c, '6,12 6,15 8,10 12,10 14,12 14,15 8,17 12,17 7,11 13,16', WRD);
          dots(c, '10,9 10,10', SM.m);
          dots(c, '9,18 11,18 9,19 11,19 8,20 12,20', WRD); // its ribbon
          c.set(10, 18, WR);
          c.row(13, 9, 11, INK);
          c.row(15, 9, 11, FADE);
          c.row(22, 6, 14, FADE);
          dots(c, '4,8 15,7 16,20 4,17 5,21 13,22 3,12', FOX); // foxing
          dots(c, '4,9 16,21', SM.d);
          c.clearRect(17, 2, 18, 3); // a corner curling over
          c.clear(16, 2);
          c.clear(18, 4);
          c.poly(
            [
              [15, 3],
              [15, 5],
              [17, 5],
            ],
            SM.hi,
          );
          c.row(6, 15, 18, SM.d);
          dots(c, '16,3 17,4 18,5', SM.dd);
          c.clear(2, b);
          c.set(3, b, SM.dd);
          return;
        }
        c.rect(2, 3, 36, b, SM.m); // open on its spine
        c.row(3, 2, 36, SM.hi);
        c.row(b, 2, 36, SM.d);
        c.col(19, 3, b, SM.dd);
        c.col(18, 3, b, SM.d);
        c.col(20, 3, b, SM.d);
        c.col(2, 3, b, SM.l);
        const r = rnd(7);
        for (const x0 of [3, 22])
          for (let s = 0; s < 3; s++) {
            const y0 = 5 + s * 6;
            for (const k of [0, 2, 4]) c.row(y0 + k, x0, x0 + 14, LINE); // a stave
            for (const x of [x0, x0 + 7, x0 + 14]) c.col(x, y0, y0 + 4, LINE);
            c.col(x0 + 1, y0 + 1, y0 + 3, NOTE); // the clef
            for (let x = x0 + 3; x < x0 + 14; x += 2) {
              if (x === x0 + 7) x++;
              const h = Math.floor(r() * 5),
                up = h >= 2;
              c.set(x, y0 + h, NOTE);
              c.set(x, y0 + h + (up ? -1 : 1), NOTE);
              c.set(x, y0 + h + (up ? -2 : 2), NOTE);
              if (r() < 0.45) c.set(x + 1, y0 + h + (up ? -2 : 2), NOTE); // beamed
            }
          }
        dots(c, '5,22 30,4 34,22 16,10', FOX);
        c.clear(36, 3);
        c.clear(2, b);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          const xs = [3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4];
          for (let y = 2; y <= b; y++) {
            const x = xs[y - 2];
            c.set(x, y, SM.l); // edge-on: a thin sheaf, curling
            c.set(x + 1, y, SM.hi);
            c.set(x + 2, y, SM.d);
          }
          dots(c, '2,2 2,3', SM.l);
          dots(c, '7,8 7,14 6,21', SM.dd);
          dots(c, '6,11 5,19', FOX);
          return;
        }
        /* open, from the end: the leaves sag either side of the fold */
        const ys = [12, 11, 10, 10, 9, 9, 8, 8, 8, 8, 8, 9, 9];
        for (let i = 0; i < 12; i++)
          for (const s of [-1, 1]) {
            const x = 13 + s * i,
              y = ys[i] + (s > 0 && i > 8 ? 1 : 0);
            c.set(x, y, SM.d);
            c.set(x, y - 1, SM.l);
            if (i > 1) c.set(x, y - 2, SM.hi);
            if (i > 6 && i < 11) c.set(x, y - 3, SM.l);
          }
        c.col(13, 9, 12, SM.dd);
        dots(c, '13,12 12,12 14,12', SM.d);
        dots(c, '6,6 20,6 22,7', NOTE);
      },
    });
  }
  {
    const YL = hex('#b8a04a'),
      YL2 = hex('#ccb660'),
      B = hex('#4a6a9a'),
      B2 = hex('#5f80ab'),
      BD = hex('#34496e'),
      R = hex('#a84a3a'),
      RD = hex('#7a3228'),
      FL = C.flesh,
      W = hex('#d0c8b0'),
      WD = hex('#a39a82'),
      K = hex('#2a2830'),
      G = hex('#6a8a60');
    add('comic-book-curled', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [33, 24],
      su: [27, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 15, b, B);
          c.rect(2, 2, 15, 5, YL); // the title band
          c.row(2, 2, 15, YL2);
          for (const x of [6, 9, 12]) c.rect(x, 3, x + 1, 4, R);
          dots(c, '7,3 10,4 13,3', RD);
          c.rect(2, 2, 4, 4, W); // the price box
          c.set(3, 3, K);
          c.row(6, 2, 15, K);
          c.oval(3, 7, 14, 16, YL2); // a burst behind the hero
          dots(c, '3,8 14,8 2,12 15,12', YL2);
          art(c, 4, 7, ['....kk....', '....ff....', '.DDrrrrDD.', 'DDfrrrrfDD', 'DD.rrrr.DD', 'DD.yyyy.DD', 'DD.rrrr.DD', '.D.rr.rr.D', '...rr.rr..', '...kk.kk..'], {
            f: FL,
            k: K,
            r: R,
            D: RD,
            y: YL,
          });
          c.rect(2, 17, 15, b, BD); // the city below
          art(c, 2, 16, ['.##...#....##.', '###.###.#.###.'], { '#': BD });
          dots(c, '3,18 5,19 8,18 12,19 13,18 10,20', YL2);
          c.col(2, 6, b, BD);
          dots(c, '2,8 2,17', C.steel); // two staples
          c.clear(15, b); // the corner curled up
          c.clear(14, b);
          c.clear(15, b - 1);
          c.poly(
            [
              [12, b],
              [15, b - 3],
              [13, b - 3],
            ],
            W,
          );
          dots(c, `12,${b - 1} 13,${b - 2}`, WD);
          return;
        }
        c.rect(2, 2, 30, b, W); // open: a grid of little panels
        c.col(16, 2, b, WD);
        c.col(2, 2, b, WD);
        c.row(b, 2, 30, WD);
        const panel = (x0, y0, x1, y1, col) => {
          c.rect(x0, y0, x1, y1, col);
          c.row(y1, x0, x1, dark(col));
        };
        panel(4, 3, 8, 7, B);
        dots(c, '5,5 5,6 6,6', R);
        c.set(5, 4, FL);
        c.rect(7, 3, 8, 4, W);
        panel(10, 3, 14, 7, YL);
        dots(c, '12,4 11,5 12,5 13,5 12,6', R); // a burst
        c.set(12, 5, W);
        panel(4, 9, 14, 13, B2);
        c.rect(4, 12, 14, 13, BD);
        dots(c, '5,11 7,11 8,10 11,11 12,11 13,10', BD);
        dots(c, '9,9 10,10', R);
        c.set(10, 9, FL);
        panel(4, 15, 7, 19, R);
        dots(c, '5,16 6,16 5,17', FL);
        dots(c, '5,16', K);
        panel(9, 15, 14, 19, G);
        c.rect(10, 16, 12, 17, W);
        c.set(12, 18, W);
        dots(c, '13,18 13,19', K);
        panel(18, 3, 28, 6, YL2);
        dots(c, '19,5 20,5 20,4', K);
        dots(c, '24,4 25,4 26,5 24,5', R);
        panel(18, 8, 22, 13, G);
        dots(c, '20,9 20,10 19,11 21,11 20,11 20,12', K);
        panel(24, 8, 28, 13, B);
        c.rect(25, 9, 27, 10, W);
        dots(c, '26,12 26,13', R);
        c.set(26, 11, FL);
        panel(18, 15, 21, 19, B2);
        dots(c, '19,17 20,17 19,18', YL);
        panel(23, 15, 28, 19, R);
        dots(c, '24,16 25,17 26,16 27,17 25,18', YL);
        c.clear(30, b);
        c.clear(30, b - 1);
        c.clear(29, b);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          const xs = [8, 7, 6, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 6, 7];
          for (let y = 2; y <= b; y++) {
            const x = xs[y - 2];
            c.set(x, y, B); // edge-on: rolled once too often
            c.set(x + 1, y, W);
            c.set(x + 2, y, y < 6 ? YL : BD);
          }
          dots(c, '4,9 4,18', C.steel);
          return;
        }
        const ys = [12, 11, 11, 10, 10, 9, 9, 8, 8, 7, 6, 5];
        for (let i = 0; i < 12; i++)
          for (const s of [-1, 1]) {
            const x = 13 + s * i,
              y = ys[i];
            c.set(x, y, s < 0 ? B : BD);
            c.set(x, y - 1, W);
            if (i > 2) c.set(x, y - 2, i % 3 ? W : WD);
          }
        dots(c, '2,2 2,3 24,2 24,3', YL);
        dots(c, '13,12', C.steel);
        dots(c, '6,6 8,7 18,7 21,5', R);
      },
    });
  }
  {
    const LE = { hi: hex('#7a5a46'), l: hex('#5e4232'), m: hex('#4a3228'), d: hex('#3d2a22'), dd: hex('#2a1c18') },
      BR = { hi: hex('#d8b85a'), l: C.gold, m: C.brass, d: hex('#74592a') },
      GE = hex('#a8883a'),
      GED = hex('#7c6428'),
      OLD = hex('#8a7458'),
      SCR = hex('#3a3028'),
      RIB = hex('#7a2a2a');
    const corner = (c, x, y, sx, sy) => {
      c.poly(
        [
          [x, y],
          [x - 4 * sx, y],
          [x, y + 4 * sy],
        ],
        BR.m,
      );
      c.set(x, y, BR.l);
      c.set(x - sx, y, BR.l);
      c.set(x - sx, y + sy, BR.hi);
      c.set(x - 2 * sx, y + 2 * sy, BR.d);
    };
    add('family-bible-clasp', {
      res: 3,
      w: 24,
      h: 30,
      need: 'side used sideUsed',
      sw: 18,
      u: [51, 30],
      su: [33, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 19, b, LE.m);
          c.row(2, 6, 19, LE.l);
          c.row(b, 6, 19, LE.dd);
          c.col(20, 3, b - 1, GE); // gilt edges
          dots(c, '20,5 20,9 20,10 20,18 20,22', GED);
          dots(c, '20,3 20,12', BR.hi);
          c.rect(2, 2, 4, b, LE.d); // the back, with its raised bands
          c.col(3, 2, b, LE.l);
          c.col(5, 2, b, LE.dd);
          for (const y of [6, 11, 17, 22]) {
            c.row(y, 2, 4, LE.hi);
            c.row(y + 1, 2, 4, LE.dd);
          }
          c.frame(7, 4, 17, b - 2, LE.dd); // tooled panels, blind
          c.frame(8, 5, 16, b - 3, LE.l);
          c.rect(9, 6, 15, b - 4, LE.m);
          c.col(12, 8, 19, GE); // the cross, its gilt nearly gone
          c.row(11, 10, 14, GE);
          dots(c, '12,9 12,15 12,16 13,11', GED);
          dots(c, '12,18 10,11', LE.l);
          corner(c, 19, 2, 1, 1);
          corner(c, 19, b, 1, -1);
          corner(c, 6, 2, -1, 1);
          corner(c, 6, b, -1, -1);
          c.rect(14, 13, 21, 15, BR.m); // the clasp
          c.row(13, 14, 21, BR.l);
          c.row(15, 14, 21, BR.d);
          c.col(18, 13, 15, BR.d);
          c.set(15, 14, BR.hi);
          c.set(20, 14, BR.d);
          c.set(14, 14, BR.d);
          dots(c, '10,21 11,22 14,7 9,16', LE.l); // scuffed brown
          dots(c, '2,2 2,27 3,14', LE.hi);
          return;
        }
        c.rect(2, 3, 48, b, LE.m); // open flat
        c.row(3, 2, 48, LE.l);
        c.row(b, 2, 48, LE.dd);
        corner(c, 2, 3, -1, 1);
        corner(c, 48, 3, 1, 1);
        corner(c, 2, b, -1, -1);
        corner(c, 48, b, 1, -1);
        c.rect(4, 4, 46, b - 3, PG.l);
        c.row(4, 4, 46, PG.hi);
        c.row(b - 2, 4, 46, GE); // gilt edges under the leaves
        c.row(b - 1, 4, 46, GED);
        dots(c, `9,${b - 2} 10,${b - 2} 22,${b - 2} 33,${b - 2} 40,${b - 2} 41,${b - 2}`, BR.hi);
        c.col(25, 4, b - 1, hex('#5a5244')); // the gutter
        c.col(24, 4, b - 3, PG.d);
        c.col(26, 4, b - 3, PG.d);
        c.col(23, 5, b - 4, PG.m);
        c.col(27, 5, b - 4, PG.m);
        /* the flyleaf: a family tree in faded ink */
        c.row(6, 7, 10, OLD);
        c.row(6, 16, 19, OLD);
        c.row(6, 11, 15, FADE);
        c.col(13, 7, 9, FADE);
        c.row(10, 6, 20, FADE);
        for (const x of [6, 13, 20]) c.set(x, 11, FADE);
        c.row(12, 4, 8, OLD);
        c.row(12, 11, 15, OLD);
        c.row(12, 18, 22, OLD);
        c.col(13, 13, 15, FADE);
        c.row(16, 9, 18, FADE);
        dots(c, '9,17 18,17', FADE);
        c.row(18, 7, 11, OLD);
        c.rect(15, 17, 20, 19, SCR); // one name scratched out
        dots(c, '15,17 17,19 19,17 20,19 16,18 18,18', PG.d);
        dots(c, '14,18 21,18 20,16', SCR);
        c.col(6, 13, 14, FADE);
        c.row(15, 5, 7, OLD);
        c.row(6, 31, 41, INK); // births and deaths
        c.row(7, 34, 38, INK);
        for (let y = 10, i = 0; y <= 20; y += 2, i++) {
          print(c, 29, 37 - (i % 3), y, i + 20, OLD);
          if (i !== 2) c.row(y, 41, 43 + (i % 2), i > 3 ? INK : OLD);
        }
        dots(c, '30,22 31,21 36,15', hex('#b0a07a')); // a stain
        c.col(27, b - 2, b, RIB); // the ribbon
        c.set(28, b, RIB);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            8.5,
            [
              [2, 6.5],
              [b, 6.5],
            ],
            LE,
          ); // the thick back
          c.col(5, 3, b - 1, LE.hi);
          c.row(2, 3, 14, LE.l);
          c.row(b, 3, 14, LE.dd);
          for (const y of [6, 11, 17, 22]) {
            c.row(y, 2, 15, LE.hi); // raised bands
            c.row(y - 1, 3, 13, LE.l);
            c.row(y + 1, 2, 15, LE.dd);
            c.set(15, y, LE.l);
          }
          c.rect(4, 13, 13, 15, LE.dd); // the title piece
          c.row(14, 5, 12, GE);
          dots(c, '7,14 10,14', LE.dd);
          dots(c, '8,8 9,8 8,9 9,9 8,19 9,19 8,20 9,20 8,24 9,24', GED); // small tools in gilt
          dots(c, '8,8 9,20', GE);
          dots(c, '4,4 5,25 3,16', LE.hi);
          return;
        }
        /* open, seen side-on: the thick block of leaves either side */
        const top = [10, 9, 8, 7, 7, 6, 6, 6, 6, 6, 7, 7, 8, 9];
        for (let i = 0; i < 14; i++)
          for (const s of [-1, 1]) {
            const x = s < 0 ? 2 + i : 30 - i;
            for (let y = top[i]; y <= b - 1; y++) c.set(x, y, y === top[i] ? PG.hi : y === top[i] + 1 ? PG.l : (y - top[i]) % 2 ? GED : GE);
          }
        c.row(b, 2, 30, LE.m);
        c.row(b - 1, 2, 30, LE.l);
        c.col(16, 9, b, LE.dd);
        dots(c, `2,${b} 3,${b} 29,${b} 30,${b} 2,${b - 1} 30,${b - 1}`, BR.m);
        dots(c, `2,${b - 1}`, BR.hi);
        dots(c, '6,10 9,8 23,9 26,11', BR.hi);
        c.col(17, 8, b - 2, RIB);
        c.set(18, b - 2, RIB);
        c.set(18, b - 1, RIB);
      },
    });
  }
  {
    const WX = { hi: hex('#c86a5c'), l: hex('#a8443a'), m: hex('#8a2e2a'), d: hex('#6a2020'), dd: hex('#4e1818') },
      WO = { hi: hex('#b89060'), l: hex('#9a7648'), m: hex('#7a5a36'), d: hex('#5e4428'), dd: hex('#46321e') },
      BR = { hi: hex('#d8b85a'), l: C.gold, m: C.brass, d: hex('#74592a'), dd: hex('#574220') },
      SOOT = hex('#33191a');
    /** The seal standing on its face: a turned handle on a brass matrix, its foot at y. */
    const seal = (c, cx, y) => {
      lathe(
        c,
        cx,
        [
          [y - 13, 1.5],
          [y - 12, 2.5],
          [y - 10, 2.5],
          [y - 9, 1.5],
          [y - 8, 1.5],
          [y - 7, 2.5],
          [y - 5, 3],
          [y - 4, 2],
        ],
        WO,
      );
      c.set(cx - 1, y - 11, WO.hi);
      c.set(cx - 1, y - 6, WO.hi);
      lathe(
        c,
        cx,
        [
          [y - 3, 1.5],
          [y - 2, 2],
          [y - 1, 3],
          [y, 3],
        ],
        BR,
      );
      c.set(cx - 1, y - 1, BR.hi);
      c.row(y - 3, cx - 1, cx + 1, BR.d);
    };
    /** A blob of pressed wax, x0..x1, its foot at y. */
    const blob = (c, x0, x1, y) => {
      c.row(y - 2, x0 + 2, x1 - 2, WX.l);
      c.row(y - 1, x0, x1, WX.m);
      c.row(y, x0 + 1, x1 - 1, WX.d);
      c.set(x0 + 3, y - 2, WX.hi);
      c.set(x0 + 4, y - 2, WX.hi);
      c.set(x0 + 1, y - 1, WX.l);
      c.set(x1 - 3, y, WX.dd);
      c.set(x1 - 2, y, WX.dd);
    };
    add('sealing-wax-stick-seal', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [27, 21],
      su: [15, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 15, 4, WX.m); // the stick
          c.row(2, 2, 15, WX.l);
          c.row(4, 2, 15, WX.d);
          dots(c, '3,2 4,2 5,2 10,2 11,2', WX.hi);
          c.col(7, 2, 4, WX.d); // the maker's panel pressed in it
          c.col(12, 2, 4, WX.d);
          dots(c, '9,3 10,3', WX.dd);
          c.rect(16, 3, 17, 4, SOOT); // the end that has been in the flame
          dots(c, '16,2 18,4 17,5', WX.dd);
          c.set(16, 3, WX.d);
          /* the seal, lying: the handle to the left, the brass to the right */
          const hs = [1, 2, 2, 2, 1, 1, 1.5, 2, 2.5, 2.5, 2, 1.5];
          for (let i = 0; i < hs.length; i++) {
            const x = 3 + i,
              r = hs[i];
            for (let y = Math.ceil(9.5 - r); y <= Math.floor(9.5 + r); y++) c.set(x, y, tone(WO, (y - 9.5) / r));
          }
          dots(c, '5,8 11,8 12,8', WO.hi);
          for (const [x, r] of [[15, 1.5], [16, 1.5], [17, 2.5], [18, 2.5], [19, 2.5]])
            for (let y = Math.ceil(9.5 - r); y <= Math.floor(9.5 + r); y++) c.set(x, y, tone(BR, (y - 9.5) / r));
          c.col(20, 7, 12, BR.dd); // its cut face
          dots(c, '20,8 20,10', BR.d);
          c.set(17, 8, BR.hi);
          return;
        }
        blob(c, 7, 23, b);
        dots(c, `6,${b} 5,${b} 24,${b - 1}`, WX.m); // a tongue of it running out
        for (let t = 0; t < 3; t++) c.line(2 + t, 3, 9 + t, b - 3, [WX.l, WX.m, WX.d][t]); // the stick, held to the flame
        c.set(2, 2, WX.l);
        c.set(3, 2, WX.hi);
        dots(c, `9,${b - 3} 10,${b - 3} 11,${b - 3} 10,${b - 2}`, SOOT);
        dots(c, `9,${b - 2} 11,${b - 2}`, WX.hi); // molten
        c.set(4, 7, WX.hi);
        c.set(6, 10, WX.hi);
        seal(c, 17, b - 1);
        c.row(b - 1, 13, 21, WX.l); // the wax squeezed up round the matrix
        dots(c, `13,${b - 2} 21,${b - 2} 14,${b - 1} 15,${b - 1}`, WX.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          seal(c, 5, b + 3);
          c.clearRect(0, b + 1, c.w - 1, c.h - 1);
          c.rect(9, b - 2, 11, b, WX.m); // the stick, end-on
          c.row(b - 2, 9, 11, WX.l);
          c.row(b, 9, 11, WX.d);
          c.set(9, b - 2, WX.hi);
          c.set(10, b - 1, WX.dd);
          return;
        }
        blob(c, 2, 12, b);
        seal(c, 7, b - 1);
        c.row(b - 1, 4, 10, WX.l);
        dots(c, `3,${b - 2} 11,${b - 2} 4,${b - 1} 5,${b - 1}`, WX.hi);
      },
    });
  }

  /* ---------- bags, pails and bundles ---------- */
  {
    const KR = { hi: hex('#c4a274'), l: hex('#b08e62'), m: hex('#9a7a50'), d: hex('#7a5e3a'), dd: hex('#5e4628') },
      GREASE = hex('#84622e'),
      GLOW = hex('#a8875a'),
      CRUST = hex('#7a5232'),
      CRUMB = hex('#b89a68'),
      BREAD = hex('#c8ad7a');
    /** The top rolled down twice, x0..x1 from y. */
    const roll = (c, x0, x1, y) => {
      c.row(y, x0 + 1, x1 - 1, KR.hi);
      c.row(y + 1, x0, x1, KR.l);
      c.row(y + 2, x0, x1, KR.d);
      c.row(y + 3, x0, x1, KR.l);
      c.row(y + 4, x0, x1, KR.dd);
      c.set(x0, y + 1, KR.m);
      c.set(x0 + 4, y, KR.l);
      c.set(x0 + 5, y + 2, KR.dd);
      c.set(x1 - 2, y + 3, KR.m);
    };
    const grease = (c, x0, y0, x1, y1) => {
      c.oval(x0, y0, x1, y1, GREASE);
      c.set(x0 + 1, y0 + 1, GLOW);
      c.set(x1, y1 + 1, GREASE);
      c.set(x0 - 1, Math.round((y0 + y1) / 2), GREASE);
    };
    const spill = (c, x, b) => {
      art(c, x, b - 4, ['..CC..', '.CbbC.', 'CbbbbC', 'Cb..bC', 'C....C'], { C: CRUST, b: BREAD });
      art(c, x + 7, b - 2, ['CCCC.', 'bbbbC', '.bbbb'], { C: CRUST, b: BREAD });
      art(c, x + 13, b - 1, ['CC.', 'bbC'], { C: CRUST, b: BREAD });
    };
    const crumbs = (c, x, b) => dots(c, `${x},${b} ${x + 3},${b - 1} ${x + 6},${b} ${x - 6},${b - 4} ${x - 2},${b - 2}`, CRUMB);
    add('paper-bag-rolled-top', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 27],
      su: [27, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          for (let y = 6; y <= b; y++) c.row(y, y < 9 ? 3 : 2, y < 9 ? 14 : 15, KR.m);
          c.col(2, 9, b, KR.l);
          c.col(3, 6, 8, KR.l);
          c.col(15, 9, b, KR.d);
          c.col(9, 8, b - 1, KR.d); // the crease down the middle
          c.col(8, 9, 14, KR.l);
          c.line(3, 11, 6, 8, KR.l); // crumpled
          c.line(11, 8, 14, 12, KR.d);
          c.line(12, 8, 14, 10, KR.l);
          c.line(3, b - 1, 7, b - 4, KR.d); // the folded foot
          c.line(14, b - 1, 11, b - 4, KR.d);
          c.row(b, 2, 15, KR.d);
          grease(c, 4, 11, 7, 15); // gone clear with grease
          grease(c, 11, 14, 13, 18);
          dots(c, '6,17 5,18', GREASE);
          roll(c, 3, 14, 2);
          return;
        }
        /* unrolled, torn down one side, crusts spilling */
        c.rect(2, 6, 12, b, KR.m);
        c.poly(
          [
            [3, 3],
            [6, 4],
            [9, 2],
            [12, 4],
            [12, 7],
            [2, 7],
            [2, 5],
          ],
          KR.m,
        );
        c.poly(
          [
            [4, 5],
            [7, 5],
            [9, 4],
            [11, 5],
            [11, 7],
            [3, 7],
          ],
          KR.dd,
        ); // the dark inside
        c.row(7, 3, 11, hex('#46341e'));
        c.col(2, 5, b, KR.l);
        for (const y of [9, 11]) c.row(y, 2, 12, KR.d); // where it was rolled
        c.row(10, 3, 11, KR.l);
        c.col(7, 12, b - 1, KR.d);
        grease(c, 3, 13, 6, 17);
        c.line(3, b - 1, 6, b - 4, KR.d);
        c.row(b, 2, 12, KR.d);
        const tear = [12, 12, 11, 12, 11, 10, 11, 10, 10, 9, 10, 9, 9, 10, 9, 10, 10, 11];
        for (let y = 7; y <= b; y++) {
          const x = tear[y - 7];
          c.row(y, x + 1, 12, KR.dd); // torn open
          c.set(x, y, KR.hi);
        }
        c.poly(
          [
            [13, 9],
            [16, 12],
            [15, 16],
            [13, 18],
          ],
          KR.l,
        ); // the flap hanging off
        c.line(13, 9, 13, 18, KR.d);
        dots(c, '15,13 14,15', KR.m);
        spill(c, 13, b);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(3, 6, 11, b, KR.m);
          c.col(3, 6, b, KR.l);
          c.col(11, 6, b, KR.d);
          c.col(7, 7, b, KR.dd); // the gusset folded in
          c.col(6, 7, b, KR.d);
          c.col(8, 7, b, KR.l);
          c.line(4, b, 7, b - 5, KR.d);
          c.line(10, b, 7, b - 5, KR.d);
          c.line(4, 10, 5, 8, KR.l);
          grease(c, 9, 12, 10, 15);
          c.row(b, 3, 11, KR.d);
          roll(c, 3, 11, 2);
          return;
        }
        c.rect(2, 7, 9, b, KR.m);
        c.poly(
          [
            [2, 4],
            [5, 5],
            [7, 3],
            [9, 5],
            [9, 7],
            [2, 7],
          ],
          KR.m,
        );
        c.rect(3, 6, 8, 7, KR.dd);
        c.set(5, 5, KR.dd);
        c.set(6, 5, KR.dd);
        c.col(2, 5, b, KR.l);
        for (const y of [9, 11]) c.row(y, 2, 9, KR.d);
        c.col(5, 12, b, KR.dd);
        c.col(4, 12, b, KR.d);
        c.col(6, 12, b, KR.l);
        c.line(7, b, 9, b - 6, KR.dd); // torn
        c.line(8, b, 9, b - 4, KR.dd);
        c.set(8, b - 5, KR.hi);
        c.row(b, 2, 7, KR.d);
        spill(c, 9, b);
      },
      after(c, view, used) {
        if (used) crumbs(c, view === 'used' ? 28 : 24, c.h - 3);
      },
    });
  }
  {
    const ST = hex('#b0a078'),
      STD = hex('#8a7c58'),
      NET = hex('#3a3028'),
      WO = { l: hex('#a8855c'), m: hex('#8a6a44'), d: hex('#6a4e30') },
      OR = { hi: hex('#dc9a4c'), l: hex('#c8843a'), m: hex('#b0682a'), d: hex('#8a4e20'), dd: hex('#6a3a18') };
    const mesh = (x, y) => (x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0;
    const knot = (x, y) => (x + y) % 4 === 0 && (((x - y) % 4) + 4) % 4 === 0;
    /** A dull orange in the box x0..x1, y0..y1; net: the string lies over it. */
    const orange = (c, x0, y0, x1, y1, net) => {
      const cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        r = (x1 - x0 + 1) / 2;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / r,
            dy = (y - cy) / r,
            d = dx * dx + dy * dy;
          if (d > 1) continue;
          const t = dx * 0.6 + dy * 0.8;
          let col = t < -0.45 ? OR.l : t < 0.25 ? OR.m : t < 0.6 ? OR.d : OR.dd;
          if (net && mesh(x, y)) col = knot(x, y) ? ST : t < 0.25 ? OR.d : OR.dd;
          c.set(x, y, col);
        }
      if (!net) {
        c.set(x0 + 2, y0 + 1, OR.hi);
        c.set(Math.round(cx) + 1, y0 + 1, hex('#5a5a34')); // the stalk end
      } else c.set(x0 + 2, y0 + 2, OR.hi);
    };
    /** A patch of slack net: fn(y) gives [x0, x1] of each row. */
    const net = (c, y0, y1, fn) => {
      for (let y = y0; y <= y1; y++) {
        const [x0, x1] = fn(y);
        for (let x = x0; x <= x1; x++) c.set(x, y, mesh(x, y) ? (knot(x, y) ? ST : STD) : NET);
        c.set(x0, y, ST);
        c.set(x1, y, STD);
      }
    };
    const hw = [1, 1, 1.5, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6, 5, 3.5];
    const hanging = (c) => {
      const b = c.h - 3;
      net(c, 5, b, (y) => [Math.ceil(8.5 - hw[y - 5]), Math.floor(8.5 + hw[y - 5])]);
      for (let y = 5; y <= 9; y++) for (let x = 6; x <= 11; x++) if (c.get(x, y)) c.set(x, y, x % 2 ? STD : ST); // gathered to the handles
      c.rect(5, 2, 12, 4, WO.m); // two wooden handles, held together
      c.row(2, 5, 12, WO.l);
      c.row(3, 6, 11, WO.d);
      c.row(4, 5, 12, WO.m);
      c.set(5, 3, WO.l);
      c.set(12, 3, WO.d);
      orange(c, 5, 12, 11, 18, true);
      orange(c, 2, 18, 8, 24, true);
      orange(c, 9, 19, 15, 25, true);
      dots(c, `7,${b} 8,${b} 9,${b} 10,${b}`, STD);
    };
    add('string-bag-oranges', {
      res: 3,
      w: 18,
      h: 30,
      need: 'side used sideUsed',
      u: [42, 15],
      su: [24, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return hanging(c);
        /* tipped on its side, the oranges rolling out of the mouth */
        net(c, 4, b, (y) => [y < 7 ? 28 - (y - 4) * 2 : 22, y < 6 ? 36 + (y - 4) : y > b - 2 ? 38 : 39]);
        for (let y = 8; y <= b; y++) for (let x = 21; x <= 25; x++) c.set(x, y, y % 2 ? STD : ST);
        c.clearRect(21, 8, 23, 8);
        c.rect(18, 5, 20, b, WO.m); // the handles
        c.col(18, 5, b, WO.l);
        c.col(20, 5, b, WO.d);
        c.row(8, 18, 20, WO.d);
        orange(c, 31, 6, 37, b, true);
        orange(c, 2, 6, 8, b, false);
        orange(c, 10, 6, 16, b, false);
        c.set(13, 7, OR.l);
        c.set(15, 9, hex('#5a5a34'));
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) return hanging(c);
        net(c, 3, b, (y) => [y < 5 ? 5 - (y - 3) : y > b - 2 ? 3 : 2, y < 5 ? 9 + (y - 3) : y > b - 2 ? 11 : 12]); // end-on
        orange(c, 4, 5, 10, 11, true);
        dots(c, '6,3 7,3 8,3', ST);
        orange(c, 14, 6, 20, b, false);
      },
    });
  }
  {
    const TN = { hi: hex('#c2c4c4'), l: hex('#a2a4a6'), m: hex('#8a8c90'), d: hex('#6e7074'), dd: hex('#55575c') },
      WIRE = hex('#6a6c72'),
      WIREL = hex('#a8aaac'),
      COAL = hex('#33333a'),
      PAP = hex('#d0c8b0'),
      PAPD = hex('#b0a890'),
      POT = { l: hex('#96724a'), m: hex('#7a5a3a'), d: hex('#5c422a') };
    /** The pail's body round cx, half width r, from y0 to the foot b; lid: the fitted lid on it. */
    const pail = (c, cx, r, y0, b, lid) => {
      lathe(
        c,
        cx,
        [
          [y0 + 3, r],
          [b - 1, r],
          [b, r - 1],
        ],
        TN,
      );
      const x0 = Math.ceil(cx - r),
        x1 = Math.floor(cx + r);
      c.row(y0 + 6, x0, x1, TN.d); // a seam, coal dust in it
      c.row(b - 1, x0, x1, TN.dd);
      for (let x = x0 + 1; x < x1; x += 3) c.set(x, y0 + 6, COAL);
      for (let x = x0 + 2; x < x1; x += 2) c.set(x, b - 1, COAL);
      c.col(x0 + 2, y0 + 4, y0 + 5, TN.hi);
      c.col(x0 + 2, y0 + 8, b - 3, TN.hi);
      if (lid) {
        lathe(
          c,
          cx,
          [
            [y0, r - 0.5],
            [y0 + 1, r + 0.5],
            [y0 + 2, r + 0.5],
          ],
          { ...TN, m: TN.l, l: TN.hi, d: TN.m, dd: TN.d },
        );
        c.row(y0 + 3, x0, x1, COAL);
        c.set(x0 + 1, y0 + 3, TN.dd);
        c.set(x1 - 2, y0 + 3, TN.dd);
      }
    };
    const dent = (c, x, y) => {
      c.set(x, y, TN.dd);
      c.set(x + 1, y + 1, TN.dd);
      c.set(x + 1, y, TN.hi);
      c.set(x + 2, y + 1, TN.l);
    };
    const bail = (c) => {
      dots(c, '3,11 3,10 3,9 3,8 4,7 4,6 5,5 6,4 14,4 15,5 16,6 16,7 17,8 17,9 17,10 17,11', WIRE);
      dots(c, '7,3 8,2 9,2 10,2 11,2 12,2 13,3', WIREL);
      dots(c, '5,5 6,4', WIREL);
    };
    /** What is inside: a sandwich in paper and a cold potato, standing out of the mouth round cx at y. */
    const dinner = (c, cx, y, narrow) => {
      const x = cx - (narrow ? 3 : 5);
      art(c, x, y - 5, narrow ? ['.pp...', 'pppq..', 'ppqqbb', 'pqqbBb', 'pqqbbd'] : ['..ppp.....', '.ppppq....', 'pppppqq.bb', 'ppppqqqbBbb', 'pppqqqqbbbd', '.ppqqqqbbdd'], {
        p: PAP,
        q: PAPD,
        b: POT.m,
        B: POT.l,
        d: POT.d,
      });
      c.set(x + 1, y - 2, hex('#a89a78')); // a spot of grease
    };
    add('lunch-pail-tin', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 24],
      su: [15, 24],
      f(c, used) {
        const b = c.h - 3;
        bail(c);
        pail(c, 10, 7.5, 9, b, !used);
        dent(c, 6, 13);
        dent(c, 12, 17);
        dots(c, '3,12 17,12', COAL); // the lugs of the handle
        if (!used) {
          c.row(9, 5, 12, TN.hi);
          return;
        }
        c.oval(3, 9, 17, 13, TN.dd); // the open mouth
        c.oval(4, 10, 16, 12, COAL);
        c.row(13, 5, 15, TN.l);
        c.row(9, 6, 14, TN.d);
        dinner(c, 10, 13);
        c.row(13, 5, 15, TN.l); // the near rim
        c.row(12, 3, 4, TN.l);
        c.row(12, 16, 17, TN.d);
        /* the lid, lying beside it */
        lathe(
          c,
          25,
          [
            [b - 3, 4.5],
            [b - 2, 5.5],
            [b, 5.5],
          ],
          { ...TN, m: TN.l, l: TN.hi, d: TN.m, dd: TN.d },
        );
        c.row(b, 20, 30, TN.dd);
        c.row(b - 3, 22, 26, TN.hi);
        dots(c, `22,${b} 26,${b} 28,${b}`, COAL);
      },
      s(c, used) {
        const b = c.h - 3;
        c.col(7, 2, 11, WIRE); // the handle, edge-on
        c.set(7, 2, WIREL);
        c.set(7, 3, WIREL);
        pail(c, 7, 4.5, 9, b, !used);
        dent(c, 5, 16);
        c.set(7, 12, COAL);
        if (!used) {
          c.row(9, 4, 8, TN.hi);
          return;
        }
        c.oval(3, 10, 11, 13, TN.dd);
        c.row(11, 4, 10, COAL);
        dinner(c, 7, 13, true);
        c.col(7, 2, 6, WIRE);
        c.row(13, 4, 10, TN.l);
      },
    });
  }
  {
    const RD = { hi: hex('#bc6258'), l: hex('#a04a40'), m: hex('#8a3a34'), d: hex('#6a2a28'), dd: hex('#4e1e1e') },
      SP = hex('#d0c8b0'),
      SPD = hex('#a39a86'),
      WO = { l: hex('#96724a'), m: hex('#7a5a36'), d: hex('#5c452c'), dd: hex('#45321f') },
      TIN = { l: hex('#b4b6b8'), m: hex('#8f9296'), d: hex('#6a6c72'), dd: hex('#55585e') },
      CRUST = hex('#7a5232'),
      BREAD = hex('#b08a58'),
      SOCK = { l: hex('#b8b4a6'), m: hex('#a39f92'), d: hex('#807c70') };
    const spot = (x, y) => (x % 6 < 2 && y % 6 < 2) || ((x + 3) % 6 < 2 && (y + 3) % 6 < 2);
    /** The knotted bundle: a lumpy ball of spotted cloth round cx, cy. */
    const bundle = (c, cx, cy, rx, ry) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx,
            dy = (y - cy) / ry;
          if (dx * dx + dy * dy > 1) continue;
          const t = dx * 0.65 + dy * 0.75,
            col = t < -0.5 ? RD.l : t < 0.2 ? RD.m : t < 0.62 ? RD.d : RD.dd;
          c.set(x, y, spot(x, y) ? (t < 0.2 ? SP : SPD) : col);
        }
      c.line(cx, cy - ry + 1, cx - rx * 0.55, cy + 1, RD.d); // folds running down from the knot
      c.line(cx + 1, cy - ry + 1, cx + rx * 0.4, cy + 2, RD.dd);
      c.line(cx - 1, cy - ry + 2, cx - 1, cy - 1, RD.d);
      art(c, Math.round(cx) - 4, Math.round(cy - ry) - 4, ['.l.....l.', 'lml...mmd', '.mml.mmd.', '..mmmmd..', '..lmmdd..', '...mmd...'], { l: RD.l, m: RD.m, d: RD.d }); // the knot and its ears
      c.set(Math.round(cx) - 3, Math.round(cy - ry) - 3, SP);
      c.set(Math.round(cx) + 3, Math.round(cy - ry) - 3, SPD);
    };
    const stick = (c, x0, y0, x1, y1) => {
      c.line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, WO.dd);
      c.line(x0, y0 + 1, x1, y1 + 1, WO.d);
      c.line(x0 + 1, y0, x1 + 1, y1, WO.m);
      c.line(x0, y0, x1, y1, WO.l);
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 4; i < n; i += 7) c.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), WO.dd); // knots
    };
    /** The cloth spread on the ground between x0 and x1, its near edge at b. */
    const spread = (c, x0, x1, b) => {
      c.poly(
        [
          [x0 + 2, b - 10],
          [x1 - 2, b - 11],
          [x1, b - 2],
          [x1 - 8, b],
          [x0 + 6, b],
          [x0, b - 3],
        ],
        RD.m,
      );
      for (let y = b - 11; y <= b; y++)
        for (let x = x0; x <= x1; x++) {
          if (!c.get(x, y)) continue;
          if (spot(x, y)) c.set(x, y, y > b - 3 ? SPD : SP);
          else if (y >= b - 1) c.set(x, y, RD.d);
        }
      c.line(x0 + 3, b - 9, x0 + 10, b - 2, RD.d); // creased where it was knotted
      c.line(x1 - 4, b - 9, x1 - 10, b - 3, RD.d);
      dots(c, `${x0 + 2},${b - 10} ${x0 + 3},${b - 10} ${x1 - 2},${b - 11} ${x1 - 3},${b - 11}`, RD.hi);
      dots(c, `${x0 + 1},${b - 3} ${x1 - 1},${b - 3}`, RD.l);
    };
    const cup = (c, x, b) => {
      c.rect(x, b - 7, x + 6, b, TIN.m); // a tin cup
      c.col(x, b - 7, b, TIN.l);
      c.col(x + 1, b - 6, b - 1, TIN.l);
      c.col(x + 5, b - 7, b, TIN.d);
      c.col(x + 6, b - 7, b, TIN.dd);
      c.row(b - 8, x, x + 6, TIN.l);
      c.row(b - 7, x + 1, x + 5, TIN.dd);
      c.row(b, x + 1, x + 5, TIN.dd);
      c.clear(x, b);
      c.clear(x + 6, b);
      dots(c, `${x + 7},${b - 6} ${x + 8},${b - 5} ${x + 8},${b - 4} ${x + 7},${b - 3}`, TIN.d);
      c.set(x + 3, b - 3, C.rust);
    };
    const crust = (c, x, b) => art(c, x, b - 3, ['.CCCC..', 'CbbbbC.', 'Cbbbbb.', '.CCCCCC'], { C: CRUST, b: BREAD });
    const sock = (c, x, b) =>
      art(c, x, b - 5, ['lll.....', 'lmm.....', 'lmmm....', '.lmmmmml', '.dmmmmmd', '..ddddd.'], { l: SOCK.l, m: SOCK.m, d: SOCK.d });
    add('bindle-spotted', {
      res: 3,
      w: 36,
      h: 33,
      need: 'side used sideUsed',
      sw: 24,
      sh: 30,
      u: [42, 21],
      su: [27, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          stick(c, 2, b - 1, 29, 3);
          bundle(c, 25, 17, 8, 7.5);
          dots(c, '10,21 11,21 17,13', WO.dd); // a twig cut off short
          dots(c, '9,21', WO.l);
          return;
        }
        stick(c, 2, 5, 38, 3); // untied on the ground
        spread(c, 2, 39, b);
        cup(c, 7, b - 4);
        crust(c, 18, b - 3);
        sock(c, 28, b - 3);
        dots(c, '31,12 32,13', hex('#6a5a5a')); // darned
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          stick(c, 14, 15, 19, b - 1);
          dots(c, '15,3 16,2 14,4', WO.l);
          dots(c, '16,3 17,2', WO.d);
          bundle(c, 10, 12, 8, 7.5);
          return;
        }
        stick(c, 17, 5, 23, 3);
        spread(c, 2, 24, b);
        cup(c, 4, b - 4);
        sock(c, 14, b - 3);
        art(c, 11, b - 9, ['.CCC', 'CbbC'], { C: CRUST, b: BREAD });
      },
    });
  }
  {
    const GB = { hi: hex('#b4b2a8'), l: hex('#a3a198'), m: hex('#8a8880'), d: hex('#77756e'), dd: hex('#5e5c57') },
      WORN = hex('#c2beb4'),
      STR = C.white,
      STRD = hex('#b0ab9c'),
      HAIR = hex('#6a4426'),
      HAIRL = hex('#8c6238'),
      PH = hex('#5a5a64'),
      RIB = hex('#6a7a9a');
    /** The box from the side: lid x0..x1 on a body one pixel in, the lid's top at y. */
    const box = (c, x0, x1, y, b, lidOn) => {
      c.rect(x0 + 1, y + 4, x1 - 1, b, GB.m);
      c.col(x0 + 1, y + 4, b, GB.l);
      c.col(x1 - 1, y + 4, b, GB.d);
      c.row(b, x0 + 1, x1 - 1, GB.dd);
      c.speckle(x0 + 2, y + 5, x1 - 2, b - 1, GB.d, 9, 3); // grey board
      dots(c, `${x0 + 1},${b} ${x0 + 1},${b - 1} ${x0 + 2},${b} ${x1 - 1},${b - 1} ${x1 - 1},${b}`, WORN); // scuffed corners
      if (!lidOn) return;
      c.rect(x0, y, x1, y + 3, GB.l);
      c.row(y, x0, x1, GB.hi);
      c.row(y + 3, x0, x1, GB.d);
      c.col(x1, y, y + 3, GB.d);
      c.row(y + 4, x0 + 1, x1 - 1, GB.dd);
      dots(c, `${x0},${y} ${x0},${y + 1} ${x1},${y} ${x0},${y + 3}`, WORN);
    };
    const bow = (c, x, y) => {
      art(c, x - 4, y - 3, ['.ww...ww.', 'wWWw.wWWw', 'wWWwWwWWw', '.wwWwWww.'], { w: STR, W: STRD });
      dots(c, `${x - 2},${y + 1} ${x - 3},${y + 2} ${x + 2},${y + 1} ${x + 3},${y + 2}`, STR); // the ends
    };
    /** What is kept in it, standing out of the open box between x0 and x1, the rim at y. */
    const keepsakes = (c, x0, x1, y) => {
      c.rect(x0 + 1, y - 5, x0 + 6, y, PG.l); // old letters, tied
      c.row(y - 5, x0 + 1, x0 + 6, PG.hi);
      c.col(x0 + 6, y - 5, y, PG.d);
      c.line(x0 + 1, y - 5, x0 + 3, y - 3, PG.d);
      c.line(x0 + 6, y - 5, x0 + 4, y - 3, PG.d);
      c.row(y - 1, x0 + 1, x0 + 6, RIB);
      c.rect(x0 + 3, y - 3, x0 + 8, y, PG.m);
      c.row(y - 3, x0 + 3, x0 + 8, PG.l);
      print(c, x0 + 4, x0 + 7, y - 1, 3, FADE);
      if (x1 - x0 > 14) {
        c.rect(x1 - 7, y - 6, x1 - 2, y, WORN); // a photograph
        c.rect(x1 - 6, y - 5, x1 - 3, y, PH);
        dots(c, `${x1 - 5},${y - 3} ${x1 - 4},${y - 3} ${x1 - 5},${y - 2} ${x1 - 4},${y - 1} ${x1 - 5},${y - 1}`, hex('#9a9aa0'));
        c.set(x1 - 5, y - 4, hex('#b4b4b8'));
      }
      const hx = x1 - x0 > 14 ? x0 + 10 : x1 - 5; // a lock of hair in a ribbon
      art(c, hx, y - 4, ['.hH.', 'hHh.', '.rr.', 'hHhh', '.hH.'], { h: HAIR, H: HAIRL, r: RIB });
    };
    add('shoebox-tied-string', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 21],
      su: [21, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          box(c, 2, 24, 6, b, true);
          dots(c, '4,8 5,7 6,8 7,7 8,8 9,8 10,7 16,8 17,7 18,8 19,8 20,7', GB.dd); // a pencil scrawl, faded
          c.col(13, 6, b, STR); // the string
          c.set(13, 9, STRD);
          c.set(13, 10, STRD);
          c.row(12, 3, 23, STR);
          dots(c, '13,12 4,12 9,12 18,12 23,12', STRD);
          bow(c, 13, 5);
          return;
        }
        box(c, 2, 24, 5, b, false);
        c.row(9, 3, 23, GB.hi); // the open rim
        c.row(8, 4, 22, GB.dd);
        keepsakes(c, 4, 22, 8);
        c.row(9, 3, 23, GB.hi);
        c.poly(
          [
            [25, b],
            [28, b],
            [33, 7],
            [30, 7],
          ],
          GB.l,
        ); // the lid, leaning
        c.line(25, b, 30, 7, GB.hi);
        c.line(28, b, 33, 7, GB.d);
        c.line(27, b, 32, 7, GB.d);
        dots(c, `25,${b} 30,7 31,7`, WORN);
        dots(c, `20,${b} 19,${b - 1} 18,${b}`, STR);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          box(c, 2, 18, 6, b, true);
          c.rect(5, 11, 11, 14, PG.l); // the maker's label on the end
          c.row(11, 5, 11, PG.hi);
          c.row(12, 6, 9, FADE);
          dots(c, '10,13 6,13', INK);
          c.col(10, 6, b, STR);
          c.set(10, 9, STRD);
          c.row(12, 12, 17, STR);
          c.row(12, 3, 4, STR);
          bow(c, 10, 5);
          return;
        }
        box(c, 2, 18, 5, b, false);
        c.row(8, 4, 16, GB.dd);
        keepsakes(c, 4, 16, 8);
        c.row(9, 3, 17, GB.hi);
        c.rect(5, 11, 11, 14, PG.l);
        c.row(11, 5, 11, PG.hi);
        c.row(12, 6, 9, FADE);
        dots(c, '10,13 6,13', INK);
      },
    });
  }

  /* ---------- boxes and tins ---------- */
  {
    const JP = { hi: hex('#74727c'), l: hex('#4a4852'), m: hex('#35333b'), d: hex('#2a2830'), dd: hex('#201e26') },
      PIN = hex('#7a2e2a'),
      ST = { l: hex('#b4b6b8'), m: hex('#8f9296'), d: hex('#6a6c72') },
      CU = { l: hex('#c08050'), m: hex('#a8603a'), d: hex('#7a4428') },
      AG = { l: hex('#c4c8cc'), m: hex('#a9adb4'), d: hex('#7c8088') },
      NOTE = hex('#8a9a7a'),
      NOTED = hex('#667458'),
      BARE = hex('#8f9296');
    /** The body of the box, x0..x1 from y0 to y1: black japan, a red line worn half away; key: the keyhole. */
    const body = (c, x0, x1, y0, y1, key) => {
      c.rect(x0, y0, x1, y1, JP.m);
      c.col(x0, y0, y1, JP.l);
      c.col(x1, y0, y1, JP.dd);
      c.col(x1 - 1, y0, y1, JP.d);
      c.row(y1, x0, x1, JP.dd);
      c.col(x0 + 2, y0 + 2, y1 - 3, JP.hi); // the gloss
      c.set(x0 + 3, y0 + 2, JP.hi);
      c.frame(x0 + 4, y0 + 2, x1 - 3, y1 - 2, PIN);
      for (let x = x0 + 6; x < x1 - 3; x += 5) {
        c.set(x, y0 + 2, JP.m); // rubbed off in places
        c.set(x + 1, y1 - 2, JP.m);
        c.set(x + 2, y1 - 2, JP.m);
      }
      c.col(x1 - 3, y0 + 5, y1 - 5, JP.m);
      dots(c, `${x0},${y1} ${x0 + 1},${y1} ${x0},${y1 - 1} ${x1 - 2},${y1}`, BARE); // chipped to the tin
      if (key) {
        const kx = Math.round((x0 + x1) / 2);
        c.rect(kx - 1, y0 + 1, kx + 1, y0 + 4, C.brass);
        c.row(y0 + 1, kx - 1, kx + 1, C.gold);
        c.set(kx, y0 + 2, JP.dd);
        c.set(kx, y0 + 3, JP.dd);
      }
    };
    const lid = (c, x0, x1, y) => {
      c.rect(x0, y, x1, y + 4, JP.m);
      c.row(y, x0 + 1, x1 - 1, JP.hi);
      c.row(y + 1, x0, x1, JP.l);
      c.col(x0, y + 1, y + 4, JP.l);
      c.col(x1, y + 1, y + 4, JP.dd);
      c.row(y + 3, x0 + 3, x1 - 3, PIN);
      for (let x = x0 + 5; x < x1 - 3; x += 6) c.set(x, y + 3, JP.m);
      c.row(y + 4, x0, x1, JP.d);
      c.row(y + 5, x0 + 1, x1 - 1, JP.dd);
      dots(c, `${x1},${y + 1} ${x1 - 1},${y}`, BARE);
    };
    /** The tray: copper and silver in heaps, a few folded notes. */
    const money = (c, x0, x1, y, narrow) => {
      c.rect(x0, y - 2, x1, y, JP.dd);
      const coin = (x, yy, p) => {
        c.row(yy, x, x + 3, p.m);
        c.row(yy - 1, x, x + 3, p.l);
        c.set(x + 3, yy, p.d);
        c.set(x, yy - 1, lite(p.l));
      };
      coin(x0 + 1, y, CU);
      coin(x0 + 2, y - 2, CU);
      coin(x0 + 5, y - 1, CU);
      coin(x0 + (narrow ? 7 : 9), y, AG);
      if (!narrow) {
        coin(x0 + 11, y - 2, AG);
        coin(x0 + 13, y, AG);
        c.rect(x1 - 5, y - 4, x1 - 1, y, NOTE); // folded notes
        c.row(y - 4, x1 - 5, x1 - 1, lite(NOTE));
        c.row(y - 2, x1 - 5, x1 - 1, NOTED);
        c.set(x1 - 3, y - 3, NOTED);
        c.set(x1 - 3, y - 1, NOTED);
      } else {
        c.rect(x1 - 3, y - 3, x1 - 1, y, NOTE);
        c.row(y - 3, x1 - 3, x1 - 1, lite(NOTE));
        c.row(y - 1, x1 - 3, x1 - 1, NOTED);
      }
    };
    add('cash-box-tin', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [28, 32],
      su: [24, 32],
      f(c, used) {
        const b = c.h - 3;
        body(c, 3, 24, b - 11, b, true);
        if (!used) {
          lid(c, 2, 25, 4);
          c.row(2, 10, 17, ST.l); // the handle, folded down
          c.row(3, 10, 17, ST.d);
          dots(c, '9,3 18,3', ST.m);
          dots(c, '10,3 17,3', JP.dd);
          return;
        }
        c.rect(2, 2, 25, 13, JP.d); // the lid thrown back: its inside
        c.frame(2, 2, 25, 13, JP.l);
        c.row(2, 3, 24, JP.hi);
        c.col(25, 3, 13, JP.dd);
        c.frame(4, 4, 23, 11, JP.dd);
        c.line(8, 10, 13, 5, JP.m);
        c.line(10, 10, 14, 6, JP.m);
        dots(c, '3,12 24,12 4,12', C.rust);
        money(c, 4, 23, b - 12, false);
        c.row(b - 11, 3, 24, JP.hi); // the rim
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          body(c, 5, 18, b - 11, b, false);
          lid(c, 4, 19, 4);
          c.rect(11, 2, 12, 3, ST.m); // the handle, edge-on
          c.set(11, 2, ST.l);
          c.rect(19, 8, 20, 10, ST.d); // the hinge behind
          c.set(19, 8, ST.l);
          c.set(20, 10, C.rust);
          return;
        }
        body(c, 4, 17, b - 11, b, false);
        money(c, 5, 14, b - 12, true);
        c.row(b - 11, 4, 17, JP.hi);
        c.rect(16, 4, 20, 18, JP.m); // the lid standing open behind
        c.col(16, 4, 17, JP.dd);
        c.col(15, 5, 16, JP.d);
        c.col(17, 4, 18, JP.l);
        c.col(20, 4, 18, JP.dd);
        c.row(4, 17, 20, JP.hi);
        c.col(19, 6, 16, PIN);
        dots(c, '19,9 19,13', JP.m);
        c.rect(21, 10, 21, 12, ST.m); // the handle on top of it
        c.rect(18, 17, 19, 19, ST.d);
        dots(c, '18,17 20,19', C.rust);
      },
    });
  }
  {
    const RB = { hi: hex('#b87460'), l: hex('#9c5c48'), m: hex('#8a4a3a'), d: hex('#6a3628'), dd: hex('#50281e') },
      GD = { hi: hex('#d4c684'), l: hex('#c0b270'), m: hex('#a89a5a'), d: hex('#857844') },
      SKY = hex('#7f9aa8'),
      SKYL = hex('#9ab2bc'),
      HILL = hex('#6a8a5a'),
      HILL2 = hex('#8aa070'),
      WH = C.white,
      TIN = { l: hex('#b4b6b8'), m: hex('#8f9296'), d: hex('#6a6c72'), dd: hex('#505258') },
      TH1 = hex('#8f3a30'),
      TH2 = hex('#4a5f86'),
      PINK = hex('#b08a98'),
      PINKL = hex('#c8a4ae'),
      PINKD = hex('#8a6876'),
      BEECH = hex('#b8956a');
    /** The lid seen from just above: a faded country scene in the oval x0..x1, y0..y1, and its rim below. */
    const lidTop = (c, x0, y0, x1, y1) => {
      c.oval(x0, y0 + 2, x1, y1 + 2, GD.d);
      c.oval(x0, y0 + 1, x1, y1 + 1, GD.m);
      c.oval(x0, y0, x1, y1, GD.l);
      c.oval(x0 + 1, y0, x1 - 1, y1 - 1, SKY);
      const my = Math.round((y0 + y1) / 2);
      for (let y = y0; y <= y1; y++)
        for (let x = x0 + 1; x <= x1 - 1; x++) {
          if (c.get(x, y) !== SKY) continue;
          const hill = my - 1 + Math.round(1.2 * Math.sin((x - x0) * 0.55));
          if (y < my - 1 && (x + y) % 5 === 0) c.set(x, y, SKYL);
          if (y >= hill) c.set(x, y, y > hill ? HILL : HILL2);
        }
      const mx = Math.round((x0 + x1) / 2);
      dots(c, `${mx},${my - 1} ${mx + 1},${my - 1}`, WH); // a cottage
      dots(c, `${mx},${my - 2} ${mx + 1},${my - 2}`, RB.m);
      dots(c, `${mx - 4},${my - 1} ${mx - 4},${my - 2} ${mx + 5},${my - 1}`, hex('#4a6a44')); // trees
      c.line(x0 + 4, y0 + 1, x0 + 7, y1 - 1, GD.hi); // scratched
      c.set(x1 - 4, my, GD.l);
    };
    const tin = (c, cx, y0, b) => {
      for (let y = y0; y <= b; y++) {
        const r = y === b ? 8.5 : 9.5;
        for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
          const t = (x - cx) / r,
            col = Math.floor((x + 40) / 2) % 2 ? RB.m : RB.l; // painted in panels
          c.set(x, y, mix(col, t < -0.8 ? 0.92 : t < -0.36 ? 1.12 : t < 0.3 ? 1 : t < 0.72 ? 0.8 : 0.62));
        }
      }
      c.row(b, Math.ceil(cx - 8.5), Math.floor(cx + 8.5), RB.dd);
      dots(c, `${cx - 5.5},${y0 + 2} ${cx - 4.5},${y0 + 3} ${cx + 2.5},${y0 + 1}`, TIN.m);
      c.set(Math.round(cx + 4), b - 1, C.rust);
    };
    const used = (c) => {
      const b = c.h - 3;
      tin(c, 11.5, 11, b);
      c.oval(2, 8, 21, 13, GD.m); // the open mouth
      c.oval(3, 9, 20, 12, TIN.dd);
      c.row(13, 6, 17, GD.l);
      /* reels of thread */
      for (const [x, y, col] of [[4, 6, TH1], [8, 4, TH2]]) {
        c.rect(x, y, x + 3, y + 5, col);
        c.col(x, y + 1, y + 4, lite(col));
        c.col(x + 3, y + 1, y + 4, dark(col));
        c.row(y, x, x + 3, BEECH);
        c.row(y + 5, x, x + 3, dark(BEECH));
        c.set(x + 1, y + 3, dark(col));
      }
      c.oval(12, 6, 18, 11, PINK); // a pincushion
      c.row(11, 13, 17, PINKD);
      dots(c, '13,7 14,6 15,6', PINKL);
      dots(c, '16,9 17,10 18,8', PINKD);
      c.col(13, 3, 6, TIN.l); // pins and needles
      c.set(13, 2, WH);
      c.col(16, 4, 6, TIN.l);
      c.set(16, 3, TH1);
      c.line(18, 3, 17, 7, TIN.l);
      c.set(18, 2, WH);
      c.line(10, 11, 13, 12, TIN.l);
      dots(c, '5,12 6,12 9,12 10,12', WH); // buttons
      dots(c, '7,12 19,11', BEECH);
      dots(c, '2,11 21,11', GD.l);
      c.row(13, 6, 17, GD.l);
      dots(c, '3,12 4,13 5,13 18,13 19,13 20,12', GD.m);
      lidTop(c, 23, 12, 33, 15); // the lid, lying beside it
      dots(c, '8,10 9,11 7,11', TH2); // a tangle of thread
    };
    add('sewing-tin-biscuit', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      u: [36, 21],
      f(c, u) {
        if (u) return used(c);
        const b = c.h - 3;
        tin(c, 11.5, 8, b);
        lidTop(c, 2, 2, 21, 6);
        c.row(9, 3, 20, RB.dd);
      },
    });
  }
  {
    const FL = { hi: hex('#ded6c0'), l: hex('#d2c9b2'), m: hex('#c2b8a0'), d: hex('#a39a84'), dd: hex('#847c68') },
      ROSE = hex('#b87a80'),
      ROSED = hex('#96586a'),
      LEAF = hex('#7a8a62'),
      WO = { l: hex('#c8aa7c'), m: hex('#b8956a'), d: hex('#98774e'), dd: hex('#765a38') },
      WIRE = hex('#8f9296'),
      WIREL = hex('#b4b6b8'),
      IN = hex('#3a3238');
    const rose = (c, x, y) => {
      dots(c, `${x},${y} ${x + 1},${y} ${x},${y + 1}`, ROSE);
      c.set(x + 1, y + 1, ROSED);
      c.set(x + 2, y + 1, LEAF);
      c.set(x - 1, y, LEAF);
    };
    /** A dolly peg, its head at x, y; dir: [dx, dy] along its length. */
    const peg = (c, x, y, dx, dy, n = 6) => {
      for (let i = 0; i < n; i++) {
        c.set(x + dx * i, y + dy * i, i === 0 ? WO.l : i < 3 ? WO.m : WO.d);
        if (i < n - 2) c.set(x + dx * i + (dy ? 1 : 0), y + dy * i + (dx && !dy ? 1 : 0), i === 0 ? WO.m : WO.d); // the two legs part at the foot
      }
    };
    const hook = (c, x) => {
      dots(c, `${x},6 ${x},5 ${x},4 ${x + 1},3 ${x + 3},3 ${x + 3},4`, WIRE);
      dots(c, `${x + 1},2 ${x + 2},2`, WIREL);
    };
    const bag = (c, spilling) => {
      hook(c, 10);
      c.set(10, 7, WIRE);
      for (let y = 9; y <= 24; y++) {
        const x0 = y < 10 ? 5 : y < 12 ? 3 : y > 22 ? 4 + (y - 23) : 2 + (y < 16 ? 1 : 0),
          x1 = 20 - x0;
        c.row(y, x0, x1, FL.m);
        c.set(x0, y, FL.l);
        c.set(x1, y, FL.d);
      }
      c.row(7, 7, 13, WO.l); // a child's wooden hanger, the bag sewn over its shoulders
      c.row(8, 4, 16, WO.m);
      c.row(8, 8, 12, WO.d);
      c.row(9, 2, 4, WO.m);
      c.row(9, 16, 18, WO.d);
      dots(c, '4,8 5,8 2,9', WO.l);
      dots(c, '18,10 2,10', WO.dd);
      c.row(9, 5, 15, FL.l);
      c.row(10, 4, 16, FL.d);
      c.row(24, 5, 15, FL.dd);
      c.row(23, 4, 16, FL.d);
      for (const [x, y] of [[4, 12], [15, 12], [3, 19], [8, 21], [14, 20], [11, 22], [16, 16]]) rose(c, x, y);
      dots(c, '6,20 12,19 13,22 5,22', FL.l); // pegs bulging inside
      dots(c, '7,21 13,20 6,23', FL.d);
      c.oval(5, 12, 15, 18, ROSE); // the mouth, bound in pink
      c.oval(6, 13, 14, 17, IN);
      c.row(18, 8, 12, ROSED);
      c.line(7, 16, 9, 12, WO.m); // pegs leaning in it
      c.line(8, 16, 10, 12, WO.d);
      dots(c, '9,11 10,11', WO.l);
      if (!spilling) {
        c.line(13, 17, 12, 14, WO.m);
        c.set(12, 13, WO.l);
        c.set(11, 17, WO.dd);
      }
    };
    add('peg-bag-hanger', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [21, 36],
      su: [18, 33],
      f(c, used) {
        const b = c.h - 3;
        bag(c, used);
        if (!used) return;
        peg(c, 12, 16, 0, 1, 7); // one on its way out
        c.line(4, 27, 8, 31, WO.m); // and others fallen
        c.line(5, 27, 9, 31, WO.d);
        c.set(4, 27, WO.l);
        c.row(b - 1, 11, 17, WO.m);
        c.row(b, 11, 17, WO.d);
        c.set(17, b - 1, WO.l);
        c.clear(12, b);
        c.clear(11, b);
        dots(c, `11,${b - 1} 12,${b - 1}`, WO.d);
      },
      s(c, used) {
        const b = c.h - 3;
        const ox = used ? 3 : 0;
        dots(c, `${7 + ox},6 ${7 + ox},5 ${7 + ox},4 ${7 + ox},3`, WIRE); // edge-on
        c.set(7 + ox, 2, WIREL);
        c.rect(6 + ox, 7, 8 + ox, 9, WO.m);
        c.row(7, 6 + ox, 8 + ox, WO.l);
        c.row(9, 6 + ox, 8 + ox, WO.d);
        for (let y = 10; y <= 24; y++) {
          const x0 = (y < 13 ? 5 : y < 17 ? 4 : y > 22 ? 4 + (y - 22) : 3) + ox,
            x1 = (y > 22 ? 10 - (y - 23) : y < 12 ? 9 : 10) + ox;
          c.row(y, x0, x1, FL.m);
          c.set(x0, y, FL.l);
          c.set(x1, y, FL.d);
        }
        c.row(24, 6 + ox, 8 + ox, FL.dd);
        rose(c, 7 + ox, 12);
        rose(c, 6 + ox, 19);
        rose(c, 8 + ox, 22);
        c.col(4 + ox, 13, 17, ROSE); // the lip of the mouth
        c.col(5 + ox, 14, 16, IN);
        dots(c, `${5 + ox},20 ${6 + ox},17`, FL.l);
        if (!used) return;
        c.row(15, 4, 7, WO.m); // pegs dropping out
        c.set(4, 15, WO.l);
        c.row(16, 5, 7, WO.d);
        peg(c, 3, 20, 0, 1, 6);
        c.row(b - 1, 6, 12, WO.m);
        c.row(b, 8, 12, WO.d);
        c.set(6, b - 1, WO.l);
      },
    });
  }
  {
    const LI = { hi: hex('#ccc2d2'), l: hex('#b8acc0'), m: hex('#a89ab0'), d: hex('#8f7f9c'), dd: hex('#746682') },
      TW = C.white,
      TL = hex('#f0ece0'),
      TG = hex('#c2beb4'),
      TD = hex('#a39f96'),
      SLOT = hex('#5a5262');
    const box = (c, x0, x1, y0, b, long) => {
      c.rect(x0, y0, x1, b, LI.m);
      c.row(y0, x0, x1, LI.hi);
      c.row(y0 + 1, x0, x1, LI.l);
      c.col(x0, y0, b, LI.l);
      c.col(x1, y0 + 1, b, LI.d);
      c.row(b, x0, x1, LI.dd);
      for (let x = x0 + 3; x <= x1 - 3; x += long ? 6 : 5) {
        const y = y0 + 3 + ((x - x0) % 4 === 3 ? 0 : 2);
        dots(c, `${x},${y} ${x - 1},${y + 1} ${x + 1},${y + 1} ${x},${y + 2}`, LI.d); // a faint flower
        c.set(x, y + 1, LI.hi);
      }
      c.row(b - 1, x0 + 1, x1 - 1, LI.d);
    };
    /** A crumpled tissue in the box x0..x1, y0..y1. */
    const crumple = (c, x0, y0, x1, y1, seed) => {
      c.oval(x0, y0, x1, y1, TW);
      const r = rnd(seed);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (c.get(x, y) !== TW) continue;
          const q = r();
          if (y > (y0 + y1) / 2 + 1 && q < 0.5) c.set(x, y, TG);
          else if (q < 0.14) c.set(x, y, TG);
          else if (q > 0.86 && y <= (y0 + y1) / 2) c.set(x, y, TL);
        }
      c.line(x0 + 2, y0 + 2, Math.round((x0 + x1) / 2), y1 - 1, TG); // folds
      c.line(x1 - 2, y0 + 1, Math.round((x0 + x1) / 2) + 1, Math.round((y0 + y1) / 2), TD);
      c.row(y1, x0 + 2, x1 - 2, TD);
      c.set(x0 + 1, y0, TW);
      c.set(x1 - 1, y0 - 1, TW);
      c.set(x0 + 3, y0 - 1, TL);
    };
    const plume = (c, x, y) => {
      art(c, x, y - 5, ['...w...', '..wwl..', '.lwwwg.', '.lwgwg.', 'lwwgwwg', '.wwgwg.'], { w: TW, l: TL, g: TG });
    };
    add('tissue-box-pulled', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 15,
      u: [42, 15],
      su: [27, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          box(c, 2, 21, 8, b, true);
          c.row(8, 8, 15, SLOT);
          plume(c, 8, 8);
          return;
        }
        box(c, 12, 29, 5, b, true);
        c.row(5, 16, 25, SLOT); // the empty slot
        c.row(4, 21, 22, TG); // one last corner showing
        crumple(c, 2, 6, 10, b, 3);
        crumple(c, 31, 5, 39, b, 8);
        crumple(c, 25, 8, 33, b, 5);
        dots(c, '11,11 11,12 30,9', TG);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          box(c, 3, 11, 8, b, false);
          art(c, 5, 3, ['.w...', '.wl..', '.wwg.', 'lwgw.', '.wgwg'], { w: TW, l: TL, g: TG });
          return;
        }
        box(c, 9, 17, 5, b, false);
        c.row(5, 11, 15, SLOT);
        crumple(c, 2, 7, 7, b, 4);
        crumple(c, 19, 6, 24, b, 9);
      },
    });
  }
  {
    const PL = { hi: hex('#dfe3dd'), l: hex('#c4c8c2'), m: hex('#a9aca6'), d: hex('#8a8d88'), dd: hex('#6e716c') },
      LB = { hi: hex('#c4d6de'), l: hex('#a9c0cc'), m: hex('#8fa8b8'), d: hex('#718a9a') },
      ST = hex('#7a7870'),
      ST2 = hex('#8a8880'),
      STD = hex('#62605a'),
      MO = hex('#6f8a5c'),
      MOL = hex('#a4b890'),
      MOD = hex('#52684a');
    /** The tub from x0 to x1, its rim at y0: cloudy plastic, something grey inside. */
    const tub = (c, x0, x1, y0, b) => {
      for (let y = y0; y <= b; y++) {
        const k = y > b - 2 ? 1 : 0;
        c.row(y, x0 + k, x1 - k, PL.m);
        c.set(x0 + k, y, PL.l);
        c.set(x1 - k, y, PL.d);
      }
      c.row(b, x0 + 2, x1 - 2, PL.dd);
      c.rect(x0 + 2, y0 + 2, x1 - 2, b - 1, blend(ST, PL.m, 0.35)); // the stew, dimly
      c.row(y0 + 2, x0 + 2, x1 - 2, blend(ST2, PL.m, 0.2));
      for (let x = x0 + 3; x < x1 - 2; x += 4) c.set(x, y0 + 4 + ((x - x0) % 3), blend(STD, PL.m, 0.3));
      c.col(x0 + 1, y0 + 1, b - 2, PL.hi); // a shine down the corner
      for (let x = x0 + 3; x < x1 - 1; x += 3) c.set(x, y0 + ((x * 7) % 2), PL.hi); // beads of wet inside
      c.set(x0 + 5, y0 + 3, PL.hi);
      c.set(x1 - 4, y0 + 2, PL.hi);
    };
    const lidOn = (c, x0, x1, y) => {
      c.row(y, x0 + 1, x1 - 1, LB.hi);
      c.row(y + 1, x0, x1, LB.l);
      c.row(y + 2, x0, x1, LB.m);
      c.row(y + 3, x0 + 1, x1 - 1, LB.d);
      c.set(x0, y + 2, LB.l);
      c.rect(x1 - 1, y + 2, x1, y + 4, LB.m); // the tab you snap it open by
      c.set(x1, y + 4, LB.d);
      dots(c, `${x0 + 3},${y} ${x0 + 4},${y}`, hex('#dbe8ec'));
    };
    const mould = (c, x0, x1, y) => {
      c.row(y, x0, x1, STD);
      c.row(y - 1, x0, x1, ST);
      for (let x = x0; x <= x1; x++) {
        const h = [1, 2, 3, 2, 3, 1, 2, 3, 3, 2, 1, 2][(x * 5) % 12];
        for (let i = 0; i < h; i++) c.set(x, y - 1 - i, i === h - 1 ? MOL : i === 0 ? MOD : MO);
      }
      dots(c, `${x0 + 2},${y - 1} ${x1 - 3},${y - 1} ${x0 + 7},${y - 1}`, ST2);
      dots(c, `${x0 + 4},${y - 4} ${x1 - 5},${y - 4}`, hex('#c9d4bc')); // furred white at the tips
    };
    add('food-tub-leftovers', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 18],
      su: [21, 18],
      f(c, used) {
        const b = c.h - 3;
        tub(c, 3, 20, b - 6, b);
        if (!used) return lidOn(c, 2, 21, b - 10);
        mould(c, 4, 19, b - 6);
        c.row(b - 6, 3, 20, PL.hi); // the rim
        c.line(21, b - 6, 26, b - 12, LB.m); // the lid peeled back
        c.line(21, b - 7, 26, b - 13, LB.l);
        c.line(22, b - 6, 27, b - 12, LB.d);
        dots(c, `26,${b - 14} 27,${b - 13}`, LB.hi);
        c.set(21, b - 5, LB.d);
      },
      s(c, used) {
        const b = c.h - 3;
        tub(c, 4, 16, b - 6, b);
        if (!used) return lidOn(c, 3, 17, b - 10);
        mould(c, 5, 15, b - 6);
        c.row(b - 6, 4, 16, PL.hi);
      },
    });
  }

  /* ---------- keys and things that hang ---------- */
  {
    const WO = { hi: hex('#b88a58'), l: hex('#96683e'), m: hex('#7a5232'), d: hex('#5c3c24'), dd: hex('#422a1a') },
      BR = { hi: hex('#d8c070'), l: hex('#b89a4a'), m: C.brass, d: hex('#74592a') },
      RING = hex('#9a9da4'),
      RINGD = hex('#6c6f76'),
      NUM = hex('#3a2a1e'),
      BLUR = C.ash;
    /** The pear-shaped fob on a canvas 11 wide: its top at y 0, 12 high. */
    const fob = (c, ox, oy) => {
      const hw = [1.5, 1.5, 2, 2.5, 3.5, 4, 4.5, 4.5, 4.5, 4.5, 4, 3];
      for (let i = 0; i < 12; i++) span(c, ox + 5, oy + i, hw[i], WO);
      c.col(ox + 2, oy + 5, oy + 9, WO.hi);
      c.set(ox + 3, oy + 3, WO.hi);
      c.rect(ox + 4, oy + 4, ox + 7, oy + 8, WO.hi); // the number, worn to a pale patch
      dots(c, `${ox + 4},${oy + 5} ${ox + 4},${oy + 6} ${ox + 4},${oy + 7} ${ox + 6},${oy + 5} ${ox + 7},${oy + 5} ${ox + 7},${oy + 6} ${ox + 6},${oy + 7} ${ox + 7},${oy + 7}`, NUM);
      c.set(ox + 5, oy + 10, WO.dd); // the hole for the ring
      c.set(ox + 5, oy + 1, WO.d);
      dots(c, `${ox + 7},${oy + 3} ${ox + 2},${oy + 10}`, WO.d);
    };
    /** The key on a canvas 7 wide: its bow at the top, 11 high, hanging from a steel ring. */
    const key = (c, ox, oy) => {
      dots(c, `${ox + 2},${oy} ${ox + 3},${oy} ${ox + 1},${oy + 1} ${ox + 4},${oy + 1} ${ox + 1},${oy + 2}`, RING);
      dots(c, `${ox + 4},${oy + 2} ${ox + 2},${oy + 3} ${ox + 3},${oy + 3}`, RINGD);
      c.oval(ox, oy + 3, ox + 5, oy + 7, BR.m); // the bow
      c.rect(ox + 2, oy + 5, ox + 3, oy + 5, NUM);
      dots(c, `${ox + 1},${oy + 3} ${ox + 2},${oy + 3} ${ox},${oy + 4} ${ox},${oy + 5}`, BR.l);
      c.set(ox + 1, oy + 4, BR.hi);
      dots(c, `${ox + 5},${oy + 6} ${ox + 4},${oy + 7} ${ox + 3},${oy + 7}`, BR.d);
      c.col(ox + 2, oy + 8, oy + 13, BR.l); // the shank
      c.col(ox + 3, oy + 8, oy + 13, BR.d);
      c.row(oy + 8, ox + 1, ox + 4, BR.m);
      c.rect(ox + 4, oy + 10, ox + 5, oy + 13, BR.m); // the bit
      c.clear(ox + 5, oy + 11);
      c.set(ox + 4, oy + 10, BR.l);
      c.set(ox + 5, oy + 13, BR.d);
    };
    add('hotel-key-wooden-fob', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      sw: 9,
      u: [24, 27],
      su: [18, 24],
      f(c, used) {
        if (!used) {
          fob(c, 2, 2);
          key(c, 5, 11);
          return;
        }
        tilted(c, 11, 12, (t) => fob(t, 0, 0), -24, 9, 8); // swinging
        tilted(c, 7, 14, (t) => key(t, 0, 0), -38, 15.5, 17.5);
      },
      s(c, used) {
        const b = c.h - 3;
        const thin = (t, ox, oy) => {
          t.col(ox, oy + 1, oy + 11, WO.l); // the fob: a thin wedge
          t.col(ox + 1, oy, oy + 11, WO.m);
          t.col(ox + 2, oy + 4, oy + 11, WO.d);
          t.set(ox + 1, oy + 10, WO.dd);
          t.set(ox, oy + 6, WO.hi);
        };
        const edge = (t, ox, oy) => {
          dots(t, `${ox + 1},${oy} ${ox + 1},${oy + 1} ${ox + 1},${oy + 2}`, RING);
          t.col(ox + 1, oy + 3, oy + 13, BR.l); // the key, edge-on
          t.col(ox + 2, oy + 3, oy + 7, BR.d);
          t.set(ox + 1, oy + 3, BR.hi);
          t.col(ox + 2, oy + 10, oy + 13, BR.d);
        };
        if (!used) {
          thin(c, 3, 2);
          edge(c, 3, 11);
          return;
        }
        tilted(c, 3, 12, (t) => thin(t, 0, 0), -24, 6, 8);
        tilted(c, 4, 14, (t) => edge(t, 0, 0), -38, 11.5, 15.5);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') dots(c, '5,19 6,21 8,23 10,24', BLUR); // the blur of its swing
        else dots(c, '4,17 5,19 7,21', BLUR);
      },
    });
  }
  {
    const AM = { hi: hex('#e0c070'), l: hex('#c8a44e'), m: hex('#b08a3a'), d: hex('#8a6a2a'), dd: hex('#6a5020') },
      TUBE = hex('#a8553e'),
      TUBED = hex('#7c3c2c'),
      LAB = hex('#c4bca2'),
      FLY = hex('#1c1a22'),
      WING = C.ash,
      PIN = hex('#b4b6b8');
    /** Where the ribbon's middle is at row i of its fall, and whether its sticky face is to us: a slow corkscrew. */
    const turn = (i, ph, amp, sway) => {
      const p = (((i + ph) % 9) + 9) % 9,
        front = p < 6,
        k = front ? -1 + p / 2.5 : 1 - (p - 5) / 2;
      return [k * amp + sway * Math.sin(i * 0.14), front];
    };
    /** The ribbon from y0 to y1 round cx. */
    const ribbon = (c, cx, y0, y1, ph, amp, sway) => {
      for (let y = y0; y <= y1; y++) {
        const [dx, front] = turn(y - y0, ph, amp, sway),
          x = Math.round(cx + dx);
        if (front) {
          c.set(x - 1, y, AM.l);
          c.set(x, y, AM.m);
          c.set(x + 1, y, AM.m);
          c.set(x + 2, y, AM.d);
          if ((y - y0 + ph) % 9 === 2) c.set(x, y, AM.hi); // the shine of the glue
          if ((y - y0 + ph) % 9 === 3) c.set(x - 1, y, AM.hi);
        } else {
          c.set(x, y, AM.dd);
          c.set(x + 1, y, AM.d);
          c.set(x - 1, y, AM.d);
        }
      }
    };
    const tube = (c, x) => {
      c.set(x + 1, 2, PIN); // pinned up by its card tube
      c.set(x + 2, 2, hex('#8f9296'));
      c.rect(x, 3, x + 3, 7, TUBE);
      c.col(x, 3, 7, lite(TUBE));
      c.col(x + 3, 3, 7, TUBED);
      c.rect(x, 4, x + 3, 5, LAB);
      c.set(x + 3, 4, dark(LAB));
      c.set(x + 3, 5, dark(LAB));
      c.set(x + 1, 5, FADE);
      c.row(7, x, x + 3, TUBED);
    };
    const flies = (c, cx, y0, y1, ph, amp, sway, seed) => {
      const r = rnd(seed);
      for (let y = y0 + 2; y <= y1 - 1; y += 2 + Math.floor(r() * 3)) {
        const [dx, front] = turn(y - y0, ph, amp, sway);
        if (!front) continue;
        const x = Math.round(cx + dx) + (r() < 0.5 ? 0 : 1);
        c.set(x, y, FLY);
        if (r() < 0.4) c.set(x - 1, y + 1, FLY);
      }
    };
    add('flypaper-ribbon', {
      res: 3,
      w: 12,
      h: 36,
      need: 'side used sideUsed',
      u: [18, 36],
      su: [18, 36],
      f(c, used) {
        const b = c.h - 3,
          cx = used ? 8 : 5;
        ribbon(c, cx, 8, b, 0, used ? 2.2 : 1.2, used ? 2 : 0);
        flies(c, cx, 8, b, 0, used ? 2.2 : 1.2, used ? 2 : 0, 4);
        tube(c, cx - 1);
      },
      s(c, used) {
        const b = c.h - 3,
          cx = used ? 8 : 5;
        ribbon(c, cx, 8, b, 4, used ? 2.2 : 1.2, used ? -2 : 0);
        flies(c, cx, 8, b, 4, used ? 2.2 : 1.2, used ? -2 : 0, 7);
        tube(c, cx - 1);
      },
      after(c, view, used) {
        if (!used) return;
        const [x, y] = view === 'used' ? [13, 19] : [3, 23]; // one still buzzing
        c.set(x, y, FLY);
        c.set(x, y + 1, FLY);
        dots(c, `${x + 1},${y - 1} ${x - 1},${y - 1} ${x + 2},${y - 2}`, WING);
        dots(c, `${x - 2},${y - 2}`, blend(WING, C.stoneDark, 0.4));
      },
    });
  }
  {
    const TG = { hi: hex('#d8bc8c'), l: hex('#c8ac7c'), m: hex('#b89a6a'), d: hex('#967c52'), dd: hex('#74603e') },
      EYE = hex('#7a5a3a'),
      EYED = hex('#5a4028'),
      STR = hex('#c9c0a6'),
      STRD = hex('#a39a82'),
      OLD = hex('#8a7654'),
      SCRAWL = hex('#3a3038');
    /** The tag between x0 and x1; flip: the eyelet end at the right. */
    const tag = (c, x0, x1, y0, y1, flip) => {
      c.rect(x0, y0, x1, y1, TG.m);
      c.row(y0, x0, x1, TG.l);
      c.row(y1, x0, x1, TG.d);
      const e = flip ? x1 : x0,
        s = flip ? -1 : 1;
      c.clear(e, y0); // the corners clipped at the eyelet end
      c.clear(e + s, y0);
      c.clear(e, y0 + 1);
      c.clear(e, y1);
      c.clear(e + s, y1);
      c.clear(e, y1 - 1);
      const my = Math.round((y0 + y1) / 2);
      c.rect(e + s, my - 1, e + 3 * s, my + 1, EYE); // the reinforced eyelet
      c.set(e + 2 * s, my, C.night);
      c.set(e + s, my - 1, lite(EYE));
      c.set(e + 3 * s, my + 1, EYED);
    };
    /** The loop of string from the eyelet at x, y, lying to the side s. */
    const loop = (c, x, y, s) => {
      dots(c, `${x},${y} ${x - s},${y - 1} ${x - 2 * s},${y - 2} ${x - 3 * s},${y - 3} ${x - 4 * s},${y - 3} ${x - 5 * s},${y - 3} ${x - 6 * s},${y - 2} ${x - 7 * s},${y - 1} ${x - 7 * s},${y}`, STR);
      dots(c, `${x - 7 * s},${y + 1} ${x - 6 * s},${y + 2} ${x - 5 * s},${y + 3} ${x - 4 * s},${y + 3} ${x - 3 * s},${y + 3} ${x - 2 * s},${y + 2} ${x - s},${y + 1}`, STRD);
      c.set(x - s, y, STR); // knotted at the eyelet
      c.set(x - 2 * s, y, STRD);
    };
    add('luggage-tag-brown', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sh: 9,
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          tag(c, 8, 21, 3, b - 1, false);
          loop(c, 10, 7, 1);
          dots(c, '13,5 14,5 15,4 16,5 17,5 18,4 19,5', OLD); // an address, faded
          dots(c, '13,7 14,7 15,7 17,7 18,6 19,7 20,7', OLD);
          dots(c, '14,9 15,9 16,9 17,8', OLD);
          dots(c, '14,6 18,8 16,3', TG.l);
          dots(c, '21,3 20,3 21,4', TG.hi); // a corner bent up
          dots(c, '19,10 20,10 20,9', TG.d);
          return;
        }
        tag(c, 2, 15, 3, b - 1, true);
        loop(c, 13, 7, -1);
        dots(c, '3,5 4,4 5,5 6,6 7,5 8,4 9,5 10,5', SCRAWL); // turned over: a message, scrawled in haste
        dots(c, '3,8 4,7 5,8 6,8 7,7 8,8 9,9 10,8', SCRAWL);
        dots(c, '4,5 7,6 5,7 9,8', SCRAWL);
        c.row(10, 4, 8, SCRAWL);
        dots(c, '2,10 3,10 2,9', TG.d);
        dots(c, '6,3 9,10', TG.d);
      },
      s(c, used) {
        const b = c.h - 3,
          x0 = used ? 2 : 8,
          x1 = used ? 15 : 21;
        c.row(b - 1, x0, x1, TG.l); // edge-on
        c.row(b, x0, x1, TG.d);
        const e = used ? x1 : x0,
          s = used ? -1 : 1;
        c.set(e + 2 * s, b - 2, EYE);
        c.set(e + s, b - 2, EYE);
        for (let i = 1; i <= 6; i++) c.set(e - i * s, b - (i < 3 ? 1 : 0) - (i === 4 ? 1 : 0), i % 2 ? STR : STRD);
        c.set(e + (used ? -12 : 12), b - 2, used ? TG.d : TG.hi);
      },
    });
  }

  return done();
};
