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
          c.speckle(6, 3, 14, b - 1, BL.l, 6, 4); // the weave of the cloth
          c.speckle(6, 3, 14, b - 1, BL.d, 8, 11);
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
          c.row(4, 7, 13, BL.dd);
          c.col(7, 4, b - 2, BL.dd);
          c.row(7, 9, 11, GILT); // what is left of the gilt title
          c.set(10, 7, BL.l);
          c.row(9, 9, 11, blend(GILT, BL.m, 0.5));
          dots(c, '14,2 13,2 14,3 14,20 14,21 13,21 2,2 2,21', BL.hi); // rubbed corners
          dots(c, '10,14 11,15 9,17', BL.hi);
          dots(c, '11,13 12,14', BL.dd);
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
          c.frame(3, 10, 16, 22, BK); // the woodcut
          c.rect(4, 11, 15, 21, NP.l);
          for (let y = 11; y <= 15; y += 2) c.row(y, 4, 15, GY); // a hatched night sky
          c.row(21, 4, 15, BK);
          c.row(20, 4, 15, GY);
          c.poly(
            [
              [8, 11],
              [11, 15],
              [12, 21],
              [4, 21],
              [5, 15],
            ],
            BK,
          ); // the hooded figure
          dots(c, '7,13 8,13 9,13 7,14 8,14', NP.d); // no face in the hood
          dots(c, '8,14', BK);
          dots(c, '6,17 6,18 7,19 9,17 9,18', GY); // folds of the cloak
          c.row(16, 11, 12, BK); // an arm, reaching
          dots(c, '13,15 13,17', BK);
          c.rect(13, 18, 15, 20, NP.hi); // the girl
          dots(c, '14,17 13,17', NP.hi);
          dots(c, '14,16 15,17 13,18 15,19', BK);
          dots(c, '14,19', GY);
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
            if (i > 9) c.set(x, y - 3 - (i > 12 ? 1 : 0), NP.l); // a loose leaf lifting
            if (i > 12) c.set(x, y - 3, null);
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
          for (const y of [14, 16, 18]) print(c, 5, 16, y, y, YL.d);
          c.poly(
            [
              [5, 16],
              [9, 15],
              [11, 18],
              [8, 20],
              [4, 19],
            ],
            YL.d,
          ); // a tide mark of damp
          c.poly(
            [
              [6, 17],
              [9, 16],
              [10, 18],
              [7, 19],
            ],
            YL.m,
          );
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
          for (let y = 5; y <= b - 5; y++) {
            const r = rnd(x0 * 17 + y);
            if (x0 === 33) {
              c.set(x0, y, NAME);
              if (r() < 0.6) c.set(x0 + 1, y, NAME);
              continue;
            }
            c.set(x0, y, NAME);
            if (r() < 0.7) c.set(x0 + 1, y, NAME);
            c.set(x0 + 3, y, r() < 0.8 ? GR.d : GR.l);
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
          dots(c, '8,8 9,8 10,9 9,9 8,10 9,10 10,10 9,11 10,11', GR.dd); // thumbed black in the middle
          dots(c, '7,9 11,10 8,12', GR.d);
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
        const keep = { '0,0': GRN, '1,0': GRN, '0,1': GRN, '6,0': BRN, '5,2': BRN, '4,3': GRN };
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 4; j++) {
            const x = (i < 4 ? 4 : 9) + 5 * i,
              y = 4 + 5 * j,
              k = keep[i + ',' + j];
            if (k) {
              c.frame(x, y, x + 3, y + 3, PR);
              c.rect(x + 1, y + 1, x + 2, y + 2, blend(k, PP, 0.45));
              c.set(x + 1, y + 1, k);
              c.set(x + 2, y + 2, k);
            } else {
              c.rect(x, y, x + 3, y + 3, BF.d); // cut out: the leaf below
              c.row(y, x, x + 3, BF.dd);
              c.col(x, y, y + 3, BF.dd);
            }
          }
        c.clearRect(39, 14, 49, 25); // a whole corner gone to the grocer
        c.clearRect(44, 9, 49, 13);
        c.clearRect(2, 19, 7, 25);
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
    const tally = (c, x, y, n) => {
      for (let i = 0; i < n; i++) c.col(x + i * 2, y, y + 2, SCR);
      if (n === 4) c.line(x - 1, y + 2, x + 7, y, SCR);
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
        tally(c, 6, 5, 4);
        tally(c, 14, 5, 3);
        c.row(9, 6, 11, SCR);
        dots(c, '13,9 15,9 16,9', SCR);
        tally(c, 6, 19, 4);
        dots(c, '15,19 15,20 17,20', SCR);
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

  return done();
};
