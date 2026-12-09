/* Ordinary: luxuries, part 1 — jewels and their boxes, scent and the dressing table, bottles and decanters, and the
 * grand dishes of a supper table, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the
 * bottom edge of its canvas. Mist, vapour, steam and the one bright glint go on after the outline. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const T = (hi, l, m, d, dd) => ({ hi: hex(hi), l: hex(l), m: hex(m), d: hex(d), dd: hex(dd) });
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
  /** Recolour what is drawn in a box: only pixels that are there already. */
  const over = (c, x0, y0, x1, y1, col) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y)) c.set(x, y, col);
  };
  /** A ring between two ovals, n twists of light and dark round it (a rope frame, a beaded rim). */
  const twist = (c, x0, y0, x1, y1, t, n, p) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const o = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2,
          i = ((x - cx) / (rx - t)) ** 2 + ((y - cy) / (ry - t)) ** 2;
        if (o > 1 || i <= 1) continue;
        const a = Math.atan2(y - cy, x - cx),
          k = Math.floor(((a + Math.PI) / (2 * Math.PI)) * n * 2) % 2,
          lit = x - cx + (y - cy) < 0;
        c.set(x, y, k ? (lit ? p.hi : p.m) : lit ? p.m : p.d);
      }
  };
  /** A three-pixel brass corner piece at x, y, its arms pointing dx, dy. */
  const corner = (c, x, y, dx, dy) => {
    for (let i = 0; i < 3; i++) {
      c.set(x + i * dx, y, BR.m);
      c.set(x, y + i * dy, BR.m);
    }
    c.set(x, y, BR.l);
  };
  /** A wooden panel: light on top, dark below and right, a few strokes of grain. */
  const panel = (c, x0, y0, x1, y1, p, seed = 1) => {
    c.rect(x0, y0, x1, y1, p.m);
    const r = rnd(seed);
    for (let y = y0 + 2; y < y1; y += 2) {
      const x = x0 + 1 + Math.floor(r() * (x1 - x0 - 3)),
        n = 2 + Math.floor(r() * 4);
      c.row(y, x, Math.min(x1 - 1, x + n), r() < 0.7 ? p.d : p.l);
    }
    c.row(y0, x0, x1, p.l);
    c.row(y1, x0, x1, p.d);
    c.col(x1, y0, y1, p.d);
  };
  /** A four-pointed glint, for after the outline. */
  const star = (c, x, y, big) => {
    c.set(x, y, GLINT);
    if (!big) return;
    dots(c, `${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, GLINT);
  };

  /* ---------- materials ---------- */
  const GLINT = hex('#f4f0e2'),
    GOLD = T('#ecd98a', '#d4b85a', '#b8963a', '#8a6e2c', '#6e5626'),
    BR = T('#d4b85a', '#b8963a', '#9a7a34', '#6e5626', '#4e3c1c'),
    SIL = T('#eef0ee', '#cdd0d2', '#a4a8ae', '#787c86', '#565860'),
    WAL = T('#a07a58', '#7a5c44', '#5c4030', '#3e2c20', '#2c1e16'),
    PL = T('#94709a', '#7a5478', '#5c3a5a', '#442a44', '#301c32'),
    OX = T('#b85a58', '#93393e', '#6e2630', '#4a1a22', '#341218'),
    GAR = T('#e06a5a', '#c0403a', '#a02c30', '#6e2630', '#4a1a22'),
    NV = T('#5a6690', '#3a4468', '#28304e', '#1c2238', '#141828'),
    IV = T('#ece6d4', '#dcd4be', '#c8bea3', '#a39a82', '#857c68'),
    PEARL = T('#f4f0e2', '#d8d2c2', '#b8b2a4', '#8c867a', '#6a655c'),
    BLK = T('#6a6674', '#4a4654', '#3a3742', '#26232c', '#1a1820'),
    CRY = T('#f4f0e2', '#c4d2d0', '#9ebcc2', '#5d7f8c', '#3e5a66'),
    AMB = T('#e6bc6a', '#c8963e', '#a86a2a', '#7c4a1e', '#563214');

  /* ---------- jewels and their boxes ---------- */
  add('jewellery-box-velvet-tiers', {
    res: 3,
    w: 27,
    h: 21,
    need: 'side used sideUsed',
    sw: 18,
    u: [45, 33],
    su: [30, 33],
    f(c, used) {
      const b = c.h - 3;
      const keyhole = (x, y) => {
        c.rect(x - 1, y, x + 1, y + 4, BR.m);
        c.set(x, y - 1, BR.m);
        c.row(y, x - 1, x + 1, BR.l);
        dots(c, `${x},${y + 1} ${x},${y + 2}`, WAL.dd);
        c.row(y + 4, x - 1, x + 1, BR.d);
      };
      if (!used) {
        panel(c, 2, 2, 24, b, WAL, 3);
        c.rect(2, 2, 24, 6, WAL.l); // the lid
        c.row(2, 2, 24, WAL.hi); // worn pale at the edge
        dots(c, '2,3 2,4 3,3 24,3 23,3 12,3 13,3 17,3', WAL.hi);
        dots(c, '6,5 7,5 8,5 15,4 16,4 20,5', WAL.m);
        c.row(7, 2, 24, WAL.m);
        c.row(8, 2, 24, WAL.dd); // where the lid meets the box
        corner(c, 2, 2, 1, 1);
        corner(c, 24, 2, -1, 1);
        corner(c, 2, b, 1, -1);
        corner(c, 24, b, -1, -1);
        keyhole(13, 11);
        return;
      }
      c.rect(11, 2, 33, 17, WAL.m); // the lid, up
      c.row(2, 11, 33, WAL.hi);
      c.col(11, 3, 17, WAL.l);
      c.col(33, 3, 17, WAL.d);
      c.rect(13, 4, 31, 16, PL.m); // its lining
      c.row(4, 13, 31, PL.dd);
      c.col(13, 5, 16, PL.d);
      c.rect(15, 6, 29, 6, PL.l);
      for (let y = 8; y <= 14; y += 3) for (let x = 16 + (y % 2) * 2; x <= 29; x += 4) c.set(x, y, PL.d); // buttoned
      dots(c, '17,10 25,10 21,13', PL.l);
      c.line(9, 18, 14, 22, BR.m); // the arms the trays swing on
      c.line(35, 18, 30, 22, BR.m);
      c.rect(12, 18, 32, 19, PL.dd); // the well of the box
      c.row(19, 13, 31, PL.d);
      panel(c, 11, 20, 33, b, WAL, 5);
      c.row(20, 11, 33, WAL.hi);
      corner(c, 11, b, 1, -1);
      corner(c, 33, b, -1, -1);
      keyhole(22, 23);
      for (const x of [2, 30]) {
        c.rect(x, 12, x + 12, 13, PL.m); // a tray: velvet on top
        c.row(12, x + 1, x + 11, PL.l);
        c.rect(x, 14, x + 12, 17, WAL.m);
        c.row(14, x, x + 12, WAL.hi);
        c.row(17, x, x + 12, WAL.d);
        c.col(x + 12, 14, 17, WAL.d);
        c.set(x, 14, BR.l);
        c.set(x + 12, 14, BR.m);
      }
      dots(c, '5,10 5,9 6,8 7,8 8,9 8,10 6,11 7,11', GOLD.m); // a ring, stood in the velvet
      dots(c, '6,8 5,9', GOLD.hi);
      dots(c, '6,7 7,7', CRY.l);
      dots(c, '33,11 35,11 37,11 39,11 41,12 42,14 42,16 41,18 41,20', PEARL.l); // a string of beads, spilling over
      dots(c, '34,11 36,11 38,11 40,11 42,13 42,15 42,17 41,19', PEARL.d);
    },
    s(c, used) {
      const b = c.h - 3;
      if (!used) {
        panel(c, 2, 2, 15, b, WAL, 8);
        c.rect(2, 2, 15, 6, WAL.l);
        c.row(2, 2, 15, WAL.hi);
        dots(c, '2,3 3,3 2,4 9,3', WAL.hi);
        c.row(7, 2, 15, WAL.m);
        c.row(8, 2, 15, WAL.dd);
        corner(c, 2, 2, 1, 1);
        corner(c, 2, b, 1, -1);
        c.col(14, 3, b - 1, WAL.d); // the hinge line down the back
        c.rect(14, 7, 15, 9, BR.m);
        c.set(14, 7, BR.l);
        c.set(15, 9, BR.d);
        return;
      }
      c.rect(24, 3, 27, 19, WAL.m); // the lid, raised
      c.row(3, 24, 27, WAL.hi);
      c.col(24, 4, 19, PL.m);
      c.col(27, 4, 19, WAL.d);
      panel(c, 12, 20, 27, b, WAL, 8);
      c.row(20, 12, 27, WAL.hi);
      corner(c, 12, b, 1, -1);
      c.rect(26, 19, 27, 21, BR.m);
      const tray = (x, y) => {
        c.row(y, x, x + 12, PL.l);
        c.rect(x, y + 1, x + 12, y + 3, WAL.m);
        c.row(y + 1, x, x + 12, WAL.hi);
        c.row(y + 3, x, x + 12, WAL.d);
        c.set(x, y + 1, BR.l);
      };
      tray(8, 15); // stepped out like stairs
      tray(2, 10);
      c.rect(17, 19, 18, 19, BR.m);
      c.rect(12, 14, 13, 14, BR.m);
      c.row(19, 19, 23, PL.dd);
      dots(c, '5,8 5,7 6,6 7,6 8,7 8,8 6,9 7,9', GOLD.m);
      dots(c, '6,6 5,7', GOLD.hi);
      dots(c, '6,5 7,5', CRY.l);
      dots(c, '16,14 18,14 20,14 21,16', PEARL.l);
      dots(c, '17,14 19,14 21,15 21,17', PEARL.d);
    },
    after(c, view, used) {
      if (view === 'used') {
        star(c, 6, 6, true);
        star(c, 37, 10);
      } else if (used) star(c, 6, 4, true);
    },
  });

  add('ring-box-red-velvet', {
    res: 4,
    w: 24,
    h: 20,
    need: 'side used sideUsed',
    sw: 28,
    u: [24, 32],
    su: [28, 28],
    f(c, used) {
      const b = c.h - 3;
      if (!used) return ringBox(c, 21, b);
      c.oval(2, 2, 21, 21, OX.m); // the lid sprung up: its inside
      c.rect(2, 12, 21, 20, OX.m);
      c.oval(4, 4, 19, 21, IV.m);
      c.rect(4, 12, 19, 19, IV.m);
      over(c, 4, 4, 19, 5, IV.dd); // the shadow under its rim
      over(c, 4, 6, 6, 9, IV.d);
      c.col(4, 9, 19, IV.d);
      dots(c, '8,7 8,8 9,9 15,7 15,8 14,9 11,6 12,6', IV.d); // gathered satin
      c.rect(14, 11, 18, 18, IV.l);
      dots(c, '2,6 2,7 3,4 4,3 2,10 2,11', OX.l);
      c.col(21, 8, 20, OX.d);
      c.oval(8, 9, 15, 19, GOLD.m); // the ring in its slot
      c.oval(10, 11, 13, 19, IV.d);
      dots(c, '9,11 8,13 8,14 9,12', GOLD.hi);
      dots(c, '15,13 15,14 14,16 15,15', GOLD.d);
      c.rect(10, 6, 13, 8, CRY.l); // the diamond
      c.row(6, 10, 13, CRY.hi);
      dots(c, '13,7 12,8 13,8', CRY.m);
      dots(c, '10,9 13,9 9,8 14,8', GOLD.l);
      c.rect(3, 18, 20, 20, IV.l); // the cushion
      c.row(18, 3, 20, IV.hi);
      c.row(19, 8, 15, IV.dd);
      c.row(20, 3, 20, IV.d);
      c.rect(2, 21, 21, b, OX.m);
      c.row(21, 2, 21, GOLD.m);
      dots(c, '3,21 4,21 9,21 15,21', GOLD.l);
      c.row(22, 2, 21, OX.dd);
      c.rect(2, 23, 3, b, OX.l);
      c.rect(2, b - 1, 21, b, OX.d);
      c.rect(19, 23, 21, b, OX.d);
      dots(c, '6,24 7,25 12,26 5,26', OX.l);
      c.rect(11, 23, 12, 24, BR.l);
      c.set(12, 24, BR.d);
      c.clear(2, b);
      c.clear(21, b);
    },
    s(c, used) {
      const b = c.h - 3;
      if (!used) {
        ringBox(c, 23, b, true);
        c.rect(24, 9, 25, 12, BR.m); // the hinge
        c.set(24, 9, BR.l);
        c.row(12, 24, 25, BR.d);
        return;
      }
      c.poly(
        [
          [19, 17],
          [21, 5],
          [24, 5],
          [25, 8],
          [25, 14],
          [23, 17],
        ],
        OX.m,
      ); // the lid tipped back
      c.line(19, 16, 21, 5, IV.m);
      c.line(20, 16, 22, 6, IV.d);
      c.col(25, 8, 14, OX.dd);
      c.col(24, 7, 15, OX.d);
      dots(c, '23,6 24,6 23,5', OX.l);
      c.rect(2, 17, 19, b, OX.m);
      c.row(16, 3, 18, IV.l);
      c.row(17, 2, 19, GOLD.m);
      dots(c, '3,17 4,17 10,17', GOLD.l);
      c.row(18, 2, 19, OX.dd);
      c.rect(2, 19, 3, b, OX.l);
      c.rect(2, b - 1, 19, b, OX.d);
      c.rect(17, 19, 19, b, OX.d);
      dots(c, '6,20 7,21 11,22', OX.l);
      c.rect(20, 16, 21, 18, BR.m);
      c.clear(2, b);
      c.clear(19, b);
      c.rect(10, 11, 11, 15, GOLD.m); // the ring, edge-on
      c.col(10, 11, 15, GOLD.l);
      c.rect(9, 8, 12, 10, CRY.l);
      c.row(8, 9, 12, CRY.hi);
      dots(c, '12,10 9,10', GOLD.l);
    },
    after(c, view, used) {
      if (view === 'used') star(c, 10, 6, true);
      if (view === 'sideUsed') star(c, 10, 8, true);
    },
  });
  /** The shut ring box: a dome of rubbed velvet on a low base, x from 2 to x1. */
  function ringBox(c, x1, b, side) {
    c.oval(2, 2, x1, 17, OX.m);
    c.oval(4, 3, x1 - 8, 13, OX.l);
    dots(c, '7,4 8,4 9,4 6,5 10,5 11,4 7,6', OX.hi); // rubbed
    over(c, x1 - 3, 4, x1 - 2, 9, OX.d);
    over(c, x1 - 1, 5, x1, 9, OX.dd);
    c.rect(2, 10, x1, b, OX.m);
    c.row(10, 2, x1, GOLD.m); // a thin gilt rim
    dots(c, '3,10 4,10 5,10 9,10 14,10 15,10', GOLD.l);
    over(c, x1 - 2, 10, x1, 10, GOLD.d);
    c.row(11, 2, x1, OX.dd); // the seam
    c.rect(2, 12, 3, b, OX.l);
    c.rect(2, b - 1, x1, b, OX.d);
    c.rect(x1 - 2, 12, x1, b, OX.d);
    dots(c, '6,13 7,14 13,14 5,15', OX.l);
    if (!side) {
      c.rect(11, 12, 12, 13, BR.l);
      c.set(12, 13, BR.d);
    }
    c.clear(2, b);
    c.clear(x1, b);
  }

  add('parure-in-open-case', {
    res: 3,
    w: 36,
    h: 24,
    need: 'side used sideUsed',
    sw: 24,
    u: [36, 36],
    su: [30, 24],
    f(c, used) {
      const b = c.h - 3;
      if (!used) return caseShut(c, 33, b, 16);
      c.rect(2, 2, 33, 17, NV.m); // the lid propped up
      c.row(2, 3, 32, NV.l);
      c.col(2, 3, 17, NV.l);
      c.col(33, 3, 17, NV.d);
      c.rect(4, 4, 31, 16, IV.m); // ivory silk
      c.row(4, 4, 31, IV.dd);
      c.col(4, 5, 16, IV.d);
      c.rect(6, 6, 30, 15, IV.l);
      for (let x = 8; x <= 29; x += 5) c.col(x, 6, 15, IV.m); // gathered
      c.oval(14, 8, 21, 12, IV.d); // the maker's mark, rubbed blank
      c.oval(15, 9, 20, 11, IV.l);
      c.rect(2, 18, 33, b, NV.m);
      c.rect(3, 19, 32, 28, IV.l); // the bed
      c.row(19, 3, 32, IV.dd);
      c.row(20, 3, 32, IV.d);
      c.col(3, 20, 28, IV.m);
      c.row(28, 3, 32, IV.m);
      for (let i = 0; i <= 48; i++) {
        const a = (Math.PI * i) / 48;
        c.set(17.5 - 9.5 * Math.cos(a), 21 + 6 * Math.sin(a), GOLD.d); // the necklace laid in a curve
      }
      for (let i = 0; i <= 10; i++) {
        const a = (Math.PI * i) / 10,
          x = Math.round(17.5 - 9.5 * Math.cos(a)),
          y = Math.round(21 + 6 * Math.sin(a));
        c.set(x, y, i % 2 ? GAR.l : GAR.m);
        c.set(x, y + 1, GAR.d);
      }
      c.rect(17, 27, 18, 28, GAR.l); // the drop
      c.set(18, 28, GAR.d);
      dots(c, '17,26 18,26', GOLD.l);
      for (const x of [5, 30]) {
        c.set(x, 22, GOLD.m); // an earring
        c.rect(x, 23, x, 24, GAR.l);
        c.set(x, 25, GAR.d);
        c.set(x, 21, GOLD.d);
      }
      c.rect(2, 29, 33, b, NV.m);
      c.row(29, 2, 33, NV.l);
      c.rect(2, b - 1, 33, b, NV.d);
      c.col(33, 18, b, NV.d);
      c.col(2, 18, 28, NV.l);
      c.rect(16, 30, 19, 32, BR.m);
      c.row(30, 16, 19, BR.l);
      c.clear(2, b);
      c.clear(33, b);
    },
    s(c, used) {
      const b = c.h - 3;
      if (!used) {
        caseShut(c, 21, b);
        c.rect(2, 14, 3, 17, BR.m); // the catch, on the front edge
        c.row(14, 2, 3, BR.l);
        return;
      }
      c.poly(
        [
          [20, 13],
          [23, 13],
          [27, 3],
          [24, 2],
        ],
        NV.m,
      ); // the lid open at an angle
      c.line(20, 12, 24, 2, IV.m);
      c.line(21, 12, 25, 3, IV.d);
      c.line(23, 13, 27, 4, NV.d);
      c.rect(2, 14, 22, b, NV.m);
      c.row(13, 3, 21, IV.l);
      c.row(14, 2, 22, NV.l);
      c.row(17, 2, 22, NV.d);
      c.rect(2, b - 1, 22, b, NV.d);
      c.col(22, 15, b, NV.d);
      c.rect(2, 15, 3, 17, BR.m);
      c.set(2, 15, BR.l);
      dots(c, '5,12 8,12 11,12 14,12 17,12', GOLD.d);
      dots(c, '6,12 9,12 12,12 15,12 10,11', GAR.l);
      dots(c, '7,12 13,12 16,12', GAR.m);
      c.clear(2, b);
      c.clear(22, b);
    },
    after(c, view) {
      if (view === 'used') {
        star(c, 17, 27, true);
        dots(c, '8,21 27,21 12,26 23,26 5,23', GAR.hi);
      }
      if (view === 'sideUsed') {
        star(c, 10, 10);
        dots(c, '6,11 15,11', GAR.hi);
      }
    },
  });
  /** The shut case: a shallow slab of navy leather, its top seen a little from above. */
  function caseShut(c, x1, b, catchX) {
    c.rect(2, 5, x1, b, NV.m);
    c.row(4, 4, x1 - 2, NV.l);
    c.rect(2, 5, x1, 11, NV.l); // the top
    c.frame(5, 6, x1 - 3, 10, NV.m); // a tooled line
    dots(c, `4,5 5,5 6,5 ${x1 >> 1},5 ${(x1 >> 1) + 1},5 3,6 3,7`, NV.hi); // scuffed pale
    over(c, x1 - 1, 5, x1, 11, NV.m);
    c.row(12, 2, x1, NV.dd); // the lip of the lid
    c.row(16, 2, x1, NV.d);
    c.rect(2, b - 1, x1, b, NV.d);
    c.col(2, 13, b - 2, NV.l);
    c.col(x1, 13, b, NV.d);
    dots(c, `8,14 9,18 ${x1 - 6},15 ${x1 - 9},19`, NV.l);
    if (catchX) {
      c.rect(catchX, 14, catchX + 3, 17, BR.m); // the brass push-catch
      c.row(14, catchX, catchX + 3, BR.l);
      c.row(16, catchX + 1, catchX + 2, BR.dd);
      c.row(17, catchX, catchX + 3, BR.d);
    }
    for (const [x, y] of [
      [2, 5],
      [x1, 5],
      [2, b],
      [x1, b],
    ])
      c.clear(x, y);
  }

  add('necklace-on-velvet-bust', {
    res: 3,
    w: 21,
    h: 30,
    need: 'side used sideUsed',
    sw: 18,
    f(c, used) {
      const b = c.h - 3;
      c.rect(8, 3, 12, 8, BLK.m); // the neck, cut flat
      c.col(8, 4, 8, BLK.l);
      c.col(12, 4, 8, BLK.d);
      c.oval(8, 2, 12, 4, BLK.l);
      c.row(3, 9, 11, BLK.hi);
      c.poly(
        [
          [7, 8],
          [13, 8],
          [18, 11],
          [18, 14],
          [16, 20],
          [4, 20],
          [2, 14],
          [2, 11],
        ],
        BLK.m,
      );
      dots(c, '6,9 5,9 4,10 3,11 2,12 2,13 3,12 4,11', BLK.l); // light on the left shoulder
      dots(c, '5,13 6,14 5,15 6,16 7,15', BLK.l); // the nap worn
      over(c, 15, 12, 18, 20, BLK.d);
      over(c, 13, 16, 14, 20, BLK.d);
      over(c, 3, 19, 17, 20, BLK.d);
      over(c, 4, 20, 16, 20, BLK.dd);
      stand(c, 10, b);
      const a = '7,8 9,10 11,10 13,8 5,10 7,12 9,13 11,13 13,12 15,10',
        z = '8,9 10,10 12,9 6,11 8,13 12,13 14,11';
      dots(c, a, PEARL.l); // the collar: pearls
      dots(c, z, PEARL.d);
      dots(c, '10,11 10,12 4,10 16,10', SIL.d); // and silver
      c.rect(9, 14, 11, 16, SIL.m);
      c.row(14, 9, 11, SIL.l);
      c.set(10, 15, BLK.dd);
      c.set(10, 17, PEARL.l);
      c.row(16, 9, 11, SIL.d);
      if (used) {
        dots(c, '7,8 9,10 5,10 7,12 9,13 10,17', PEARL.hi);
        dots(c, '9,14 10,14 9,15', SIL.hi);
        dots(c, '5,9 4,10 3,11 2,12 9,3 10,3', BLK.hi);
      }
    },
    s(c, used) {
      const b = c.h - 3;
      c.rect(8, 3, 12, 8, BLK.m);
      c.col(8, 4, 8, BLK.l);
      c.col(12, 4, 8, BLK.d);
      c.oval(8, 2, 12, 4, BLK.l);
      c.row(3, 9, 11, BLK.hi);
      c.poly(
        [
          [8, 8],
          [12, 8],
          [14, 11],
          [14, 20],
          [5, 20],
          [3, 16],
          [3, 13],
          [5, 10],
        ],
        BLK.m,
      ); // the chest pushed forward
      dots(c, '7,9 6,10 5,11 4,12 3,13 3,14 4,13 5,12', BLK.l);
      dots(c, '5,15 6,16 6,14', BLK.l);
      over(c, 12, 11, 14, 20, BLK.d);
      over(c, 4, 19, 14, 20, BLK.d);
      over(c, 5, 20, 14, 20, BLK.dd);
      stand(c, 9, b);
      dots(c, '12,7 10,9 8,10 13,9 11,11 9,12 7,13 5,14', PEARL.l);
      dots(c, '11,8 9,9 7,10 12,10 10,12 8,13 6,14', PEARL.d);
      c.rect(3, 15, 4, 17, SIL.m);
      c.row(15, 3, 4, SIL.l);
      c.set(4, 17, SIL.d);
      c.set(3, 18, PEARL.l);
      if (used) {
        dots(c, '12,7 10,9 8,10 9,12 7,13 3,18', PEARL.hi);
        dots(c, '3,15 3,16', SIL.hi);
        dots(c, '6,10 5,11 4,12 9,3 10,3', BLK.hi);
      }
    },
    after(c, view, used) {
      if (!used) return;
      if (view === 'used') star(c, 7, 12, true);
      else star(c, 8, 10, true);
    },
  });
  /** A turned wooden stand under a bust: a stem with a collar and a round foot. */
  function stand(c, cx, b) {
    c.rect(cx - 1, 21, cx + 1, b - 3, WAL.m);
    c.col(cx - 1, 21, b - 3, WAL.l);
    c.col(cx + 1, 21, b - 3, WAL.d);
    c.row(22, cx - 2, cx + 2, WAL.l);
    c.set(cx + 2, 22, WAL.d);
    c.rect(cx - 5, b - 2, cx + 5, b, WAL.m);
    c.row(b - 2, cx - 4, cx + 4, WAL.l);
    c.row(b - 2, cx - 3, cx - 1, WAL.hi);
    c.row(b, cx - 5, cx + 5, WAL.d);
    c.clear(cx - 5, b - 2);
    c.clear(cx + 5, b - 2);
  }

  {
    const SARD = T('#a8704a', '#84573a', '#6a442e', '#4e3020', '#382014'),
      SHELL = hex('#e6dcc6'),
      HAIR = hex('#c4b094'),
      face = [
        '......hhhh....',
        '....hhhhhhh...',
        '...hhhhhhhhhh.',
        '...hhWWhhhhhhh',
        '..hhWWWWhhhhhh',
        '..WWWWWWWhhhh.',
        '..WWWWWWWhh...',
        '.WWWWWWWWh....',
        '..WWWWWWW.....',
        '..WWWWWW......',
        '...WWWWW......',
        '....WWWW......',
        '....WWWW......',
        '...WWWWWW.....',
        '..WWWWWWWWh...',
        '.WWWWWWWWWWh..',
        '..hWWWWWWWh...',
      ];
    const cameo = (c) => {
      c.oval(0, 0, 19, 23, GOLD.m);
      twist(c, 0, 0, 19, 23, 3.2, 11, GOLD); // the rope-twist frame, gone dull
      c.oval(3, 3, 16, 20, SARD.m);
      c.oval(4, 5, 16, 20, SARD.l);
      c.oval(4, 4, 15, 19, SARD.m);
      over(c, 3, 3, 16, 4, SARD.d);
      over(c, 3, 5, 3, 16, SARD.d);
      art(c, 3, 3, face, { W: SHELL, h: HAIR });
      dots(c, '7,8 6,9 7,11', HAIR); // eye, nostril, mouth
      dots(c, '9,7 10,8 12,5 13,6 11,6', dark(HAIR)); // the hair's waves
      dots(c, '7,18 9,17', HAIR);
    };
    add('cameo-brooch-oval', {
      res: 4,
      w: 24,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [32, 28],
      su: [24, 28],
      f(c, used) {
        if (!used) return tilted(c, 20, 24, cameo, 0, 11.5, 13.5);
        c.line(17, 6, 28, 22, SIL.m); // the pin, opened
        c.line(18, 6, 29, 22, SIL.d);
        c.set(29, 23, SIL.l);
        tilted(c, 20, 24, cameo, -14, 12.5, 13.5);
        dots(c, '19,4 20,5', SIL.d);
      },
      s(c, used) {
        const b = c.h - 3;
        lathe(
          c,
          6,
          [
            [2, 1],
            [5, 2],
            [b - 3, 2],
            [b, 1],
          ],
          GOLD,
        ); // the frame, edge-on
        for (let y = 4; y < b; y += 3) c.row(y, 4, 8, GOLD.d);
        c.col(5, 5, b - 4, GOLD.hi);
        for (let y = 4; y < b; y += 3) c.set(5, y, GOLD.m);
        c.rect(9, 5, 10, 6, BR.m); // the hinge
        c.rect(9, b - 5, 10, b - 4, BR.m); // the catch
        if (!used) {
          c.col(11, 5, b - 4, SIL.m); // the pin behind
          c.set(11, 5, SIL.l);
          return;
        }
        c.line(11, 5, 20, b - 3, SIL.m); // the pin swung out
        c.line(11, 6, 19, b - 3, SIL.d);
        c.set(20, b - 2, SIL.l);
        c.set(11, b - 4, BR.l);
      },
      after(c, view, used) {
        if (view === 'used') {
          star(c, 6, 6, true);
          star(c, 19, 20);
        }
      },
    });
  }

  return done();
};
