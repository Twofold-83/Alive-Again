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
          dots(c, '6,2 9,2 4,2 11,2', null);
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

  return done();
};
