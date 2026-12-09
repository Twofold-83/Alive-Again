/* Ordinary: luxuries, part 1 — jewels and their boxes, scent and the dressing table, bottles and decanters, and the
 * grand dishes of a supper table, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the
 * bottom edge of its canvas. Mist, vapour, steam and the one bright glint go on after the outline. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, canvas, rnd } = kit;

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
    after(c, view) {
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
      HAIR = hex('#c2ae8c'),
      face = ['...hhhh..', '..hhhhhh.', '.hWWhhhhh', '.WWWWhhhh', '.WWWWWhh.', 'WWWWWW...', '.WWWWW...', '.WWWWW...', '..WWWW...', '...WWW...', '...WWW...', '..WWWWW..', '.WWWWWWW.', 'WWWWWWWWW'];
    const cameo = (c) => {
      c.oval(0, 0, 19, 23, GOLD.m);
      twist(c, 0, 0, 19, 23, 3.2, 11, GOLD); // the rope-twist frame, gone dull
      c.oval(3, 3, 16, 20, SARD.m);
      over(c, 3, 3, 16, 4, SARD.d);
      over(c, 3, 5, 3, 16, SARD.d);
      over(c, 15, 12, 16, 20, SARD.l);
      over(c, 8, 19, 16, 20, SARD.l);
      art(c, 6, 5, face, { W: SHELL, h: HAIR });
      dots(c, '8,9 8,13', HAIR); // eye, mouth
      dots(c, '10,7 12,8 11,6 13,7', dark(HAIR)); // the hair's waves
      dots(c, '8,17 10,18 12,18', HAIR);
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
      after(c, view) {
        if (view === 'used') {
          star(c, 6, 6, true);
          star(c, 19, 20);
        }
      },
    });
  }

  {
    const JET = T('#7a7888', '#4c4a58', '#2c2a36', '#1c1a24', '#121018'),
      HB = T('#b08858', '#8a6240', '#6a442e', '#4e3020', '#382014'),
      BACK = T('#b8963a', '#9a7a34', '#7a5e28', '#5a441c', '#3e2e12');
    /** The brooch from the front, on a canvas of 24 x 24. */
    const jet = (c, open) => {
      c.oval(0, 0, 23, 23, JET.m);
      twist(c, 0, 0, 23, 23, 8, 8, { hi: JET.l, m: JET.m, d: JET.dd }); // the big facets
      twist(c, 0, 0, 23, 23, 2.6, 14, { hi: JET.hi, m: JET.l, d: JET.d }); // a ring of small ones round the edge
      dots(c, '6,5 7,4 5,7 9,6', JET.hi);
      c.oval(6, 6, 17, 17, JET.dd);
      c.oval(7, 7, 16, 16, open ? JET.d : HB.m); // the little window
      if (open) {
        over(c, 7, 7, 16, 9, JET.dd);
        return;
      }
      for (let y = 7; y <= 16; y++)
        for (let x = 7; x <= 16; x++)
          if (c.get(x, y) === HB.m) c.set(x, y, [HB.l, HB.m, HB.d, HB.m][(((x < 12 ? x + y : y - x + 40) % 4) + 4) % 4]); // the plait
      dots(c, '11,8 12,9 11,11 12,12 11,14 12,15', HB.dd);
      dots(c, '9,8 8,9 8,10 10,8', blend(HB.l, CRY.l, 0.6)); // the glass, clouded
      c.set(9, 9, CRY.l);
    };
    /** The brooch edge-on: a dark lozenge, the glass a low dome on top; y is its top row. */
    const lozenge = (c, y) => {
      c.poly(
        [
          [2, y + 5],
          [8, y + 1],
          [19, y + 1],
          [25, y + 5],
          [19, y + 9],
          [8, y + 9],
        ],
        JET.m,
      );
      over(c, 2, y + 1, 25, y + 2, JET.l);
      over(c, 2, y + 7, 25, y + 9, JET.dd);
      for (let x = 5; x <= 23; x += 4) {
        c.line(x, y + 3, x + 1, y + 5, JET.hi); // facet edges
        c.line(x + 1, y + 5, x, y + 7, JET.d);
      }
      c.row(y + 5, 2, 25, JET.d);
      dots(c, `3,${y + 4} 6,${y + 2} 7,${y + 2} 10,${y + 1} 11,${y + 1}`, JET.hi);
      c.rect(11, y, 16, y, blend(HB.m, CRY.m, 0.5));
      c.rect(12, y - 1, 15, y - 1, CRY.l);
      c.set(12, y - 1, CRY.hi);
    };
    add('jet-mourning-brooch', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 28,
      sh: 20,
      u: [36, 28],
      su: [28, 24],
      f(c, used) {
        const t = canvas(24, 24);
        jet(t, used);
        if (!used) return c.stamp(t, 2, 2);
        c.oval(19, 4, 33, 23, BACK.m); // the back, swung open
        c.oval(21, 6, 32, 22, BACK.d);
        c.oval(22, 6, 32, 21, BACK.m);
        dots(c, '30,9 31,11 31,13', BACK.l);
        dots(c, '25,12 26,12 27,12 25,15 26,15 27,15 28,15', BACK.dd); // a scratched line or two, no words
        c.stamp(t, 2, 2);
        c.rect(25, 12, 26, 15, BACK.l); // the hinge
        for (let y = 16; y >= 3; y--) {
          const x = Math.round(14 - (16 - y) * 0.28);
          const k = y % 3;
          c.set(x - 1, y, [HB.l, HB.m, HB.d][k]); // the plait of hair, lifted out
          c.set(x, y, [HB.m, HB.d, HB.l][k]);
          c.set(x + 1, y, [HB.d, HB.l, HB.m][k]);
        }
        c.row(5, 10, 12, JET.dd); // tied with black thread
        dots(c, '10,2 12,2 9,3', HB.l);
      },
      s(c, used) {
        const b = c.h - 3;
        lozenge(c, 4);
        if (!used) {
          c.col(6, 14, 16, BACK.m); // the pin beneath, on its posts
          c.col(21, 14, 16, BACK.m);
          c.row(b, 4, 23, SIL.m);
          c.row(b, 4, 8, SIL.l);
          c.set(23, b - 1, BACK.d);
          return;
        }
        c.col(6, 14, 16, BACK.m);
        c.row(17, 4, 17, SIL.m);
        c.row(17, 4, 8, SIL.l);
        c.line(21, 14, 24, b, BACK.m); // the back flap hanging open
        c.line(22, 14, 25, b, BACK.d);
        c.set(21, 13, BACK.l);
        dots(c, '12,2 13,1 14,2', HB.l); // a wisp of the hair standing up
        c.set(13, 2, HB.d);
      },
    });

    const OXS = T('#c0c4c8', '#8e929a', '#666a74', '#464852', '#2e3038');
    /** The spider from above, on a canvas of 28 x 28. */
    const spider = (c, glow) => {
      const legs = [
        [11, 8, 7, 5, 5, glow ? 3 : 2],
        [11, 9, 5, 8, 2, 5],
        [11, 10, 5, 13, 2, 16],
        [11, 11, 7, 17, 4, glow ? 23 : 25],
      ];
      for (const [ax, ay, kx, ky, tx, ty] of legs)
        for (const m of [0, 1]) {
          const X = (x) => (m ? 27 - x : x);
          c.line(X(ax), ay, X(kx), ky, m ? OXS.m : OXS.l);
          c.line(X(kx), ky, X(tx), ty, m ? OXS.d : OXS.m);
          c.set(X(kx), ky, m ? OXS.l : OXS.hi); // a knee
          c.set(X(tx), ty, OXS.dd);
        }
      c.oval(11, 6, 16, 12, OXS.m);
      dots(c, '12,7 12,8 13,7', OXS.hi);
      over(c, 15, 8, 16, 12, OXS.d);
      dots(c, '13,5 14,5', OXS.d); // the jaws
      dots(c, '12,6 15,6', PEARL.hi); // seed-pearl eyes
      c.oval(9, 11, 18, 23, OXS.d); // the setting
      c.oval(10, 12, 17, 22, glow ? GAR.l : GAR.m);
      c.oval(11, 13, 14, 17, glow ? GAR.hi : GAR.l);
      over(c, 15, 17, 17, 22, glow ? GAR.m : GAR.d);
      over(c, 12, 20, 15, 22, glow ? GAR.m : GAR.d);
      c.line(13, 12, 15, 16, glow ? GAR.l : GAR.m); // a facet
      dots(c, '11,14 12,14', glow ? GLINT : GAR.hi);
      dots(c, '9,13 18,13 9,20 18,20 13,23', OXS.l); // claws
    };
    add('spider-brooch-jewelled', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 28,
      sh: 20,
      u: [32, 28],
      su: [28, 24],
      f(c, used) {
        if (!used) return spider(c);
        tilted(c, 28, 28, (t) => spider(t, true), 12, 16, 14);
      },
      s(c, used) {
        const b = c.h - 3,
          k = b - 13;
        for (const [ax, kx, tx, m] of [
          [11, 6, 3, 0],
          [11, 10, 8, 0],
          [14, 17, 19, 1],
          [15, 22, 25, 1],
        ]) {
          c.line(ax, b - 6, kx, k + (kx % 2), m ? OXS.m : OXS.l); // the legs, a low arch
          c.line(kx, k + (kx % 2), tx, b, m ? OXS.d : OXS.m);
          c.set(kx, k + (kx % 2), OXS.hi);
          c.set(tx, b, OXS.dd);
        }
        c.oval(7, b - 9, 13, b - 3, OXS.m);
        dots(c, `8,${b - 7} 9,${b - 8} 9,${b - 7}`, OXS.hi);
        over(c, 7, b - 4, 13, b - 3, OXS.d);
        c.set(7, b - 6, PEARL.hi);
        c.set(6, b - 5, OXS.d);
        c.oval(12, b - 11, 23, b - 2, OXS.d);
        c.oval(13, b - 10, 22, b - 3, used ? GAR.l : GAR.m);
        c.oval(14, b - 9, 18, b - 6, used ? GAR.hi : GAR.l);
        over(c, 19, b - 6, 22, b - 3, used ? GAR.m : GAR.d);
        over(c, 14, b - 4, 20, b - 3, used ? GAR.m : GAR.d);
        dots(c, `15,${b - 8} 16,${b - 8}`, used ? GLINT : GAR.hi);
        dots(c, `12,${b - 7} 23,${b - 7} 17,${b - 11}`, OXS.l);
      },
      after(c, view) {
        if (view === 'used') {
          star(c, 15, 15, true);
          dots(c, '8,17 9,22 20,24 23,18 22,13', GAR.d); // the red it throws
        }
        if (view === 'sideUsed') star(c, 15, c.h - 11, true);
      },
    });
  }

  {
    const EN = [T('#7a94b0', '#56708e', '#3e5670', '#2c4056', '#1e2c3e'), T('#c06a5a', '#a84a40', '#8a3a34', '#642824', '#461a18'), T('#7e9e7c', '#5e8460', '#4a6a4c', '#344e38', '#223626')],
      GEMS = [hex('#c0403a'), hex('#5a84b4'), hex('#6aa070'), hex('#9a78b4'), hex('#d8d2c2')];
    const roundel = (c, x, y, e) => {
      c.oval(x, y, x + 5, y + 5, GOLD.d);
      c.oval(x + 1, y + 1, x + 4, y + 4, e.m);
      c.set(x + 2, y + 1, e.l);
      c.set(x + 1, y + 2, e.l);
      c.set(x + 3, y + 4, e.d);
      c.set(x + 4, y + 3, e.d);
    };
    /** The coffer's body with its beaded rim and claw feet: x from x0 to x1, the rim at y. */
    const coffer = (c, x0, x1, y, b) => {
      c.rect(x0 + 1, y + 2, x1 - 1, b - 2, GOLD.m);
      c.col(x0 + 1, y + 2, b - 2, GOLD.l);
      c.col(x1 - 1, y + 2, b - 2, GOLD.d);
      c.row(b - 2, x0, x1, GOLD.d);
      c.row(b - 3, x0 + 1, x1 - 1, GOLD.m);
      for (let x = x0; x <= x1; x++) c.set(x, y, x % 2 ? GOLD.hi : GOLD.d); // a beaded rim
      c.row(y + 1, x0, x1, GOLD.dd);
      dots(c, `${x0 + 1},${y + 2} ${x0 + 1},${y + 3} ${x0 + 1},${y + 4} ${x1 - 2},${y + 2}`, SIL.l); // the gilt rubbed to silver
      for (const x of [x0 + 1, x1 - 3]) {
        c.rect(x, b - 1, x + 2, b, GOLD.m); // a claw foot
        c.set(x + 1, b - 1, GOLD.l);
        c.set(x, b, SIL.m);
        c.set(x + 1, b, GOLD.dd);
        c.set(x + 2, b, GOLD.d);
      }
    };
    /** A heap of rings and loose stones in a mound. */
    const heap = (c, x0, x1, y0, y1, seed) => {
      const cx = (x0 + x1) / 2,
        r = rnd(seed);
      for (let y = y0; y <= y1; y++) {
        const hw = ((x1 - x0) / 2) * Math.sqrt((y - y0 + 1) / (y1 - y0 + 1));
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const v = r();
          c.set(x, y, v < 0.3 ? GOLD.l : v < 0.55 ? GOLD.d : v < 0.65 ? GOLD.hi : v < 0.8 ? GOLD.m : GEMS[Math.floor(r() * 5)]);
        }
      }
    };
    add('jewel-casket-silver-gilt', {
      res: 3,
      w: 30,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [30, 33],
      su: [27, 30],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.row(2, 5, 24, GOLD.hi); // the domed lid
          c.row(3, 3, 26, GOLD.l);
          c.rect(2, 4, 27, 8, GOLD.m);
          c.row(4, 2, 27, GOLD.l);
          c.rect(2, 7, 27, 8, GOLD.d);
          dots(c, '6,2 7,2 8,2 9,2 12,2 13,2 3,3 4,3 2,4 2,5 18,2', SIL.l);
          dots(c, '10,2 11,2 5,3 2,6 26,3 27,4', SIL.m);
          for (const x of [8, 21]) {
            c.col(x, 2, 8, GOLD.dd); // a strap
            c.col(x + 1, 3, 8, GOLD.l);
            c.set(x, 5, SIL.l);
          }
          coffer(c, 2, 27, 9, b);
          roundel(c, 5, 12, EN[0]);
          roundel(c, 12, 12, EN[1]);
          roundel(c, 19, 12, EN[2]);
          c.rect(14, 7, 15, 11, SIL.m); // the hasp
          c.set(14, 7, SIL.hi);
          c.row(11, 14, 15, SIL.dd);
          return;
        }
        c.row(2, 5, 24, GOLD.l); // the lid up: plain silver inside
        c.row(3, 3, 26, GOLD.m);
        c.rect(2, 4, 27, 16, GOLD.m);
        c.rect(4, 4, 25, 16, SIL.m);
        c.row(3, 6, 23, SIL.d);
        c.rect(4, 4, 25, 6, SIL.dd);
        c.rect(4, 7, 6, 16, SIL.d);
        c.row(7, 7, 25, SIL.d);
        c.rect(18, 10, 24, 15, SIL.l);
        dots(c, '9,10 10,11 15,9 13,13 20,12', SIL.d); // scratches
        c.col(2, 4, 16, GOLD.l);
        c.col(27, 4, 16, GOLD.d);
        heap(c, 4, 25, 12, 18, 7);
        c.oval(8, 11, 12, 15, GOLD.l); // a ring on top of the heap
        c.oval(9, 12, 11, 14, GOLD.dd);
        c.rect(9, 10, 10, 11, GEMS[1]);
        c.rect(17, 10, 19, 12, GEMS[0]);
        c.set(17, 10, GAR.hi);
        dots(c, '13,11 15,10 21,12 23,14 22,13', PEARL.l); // a rope of pearls
        dots(c, '14,11 16,10 20,11', PEARL.d);
        coffer(c, 2, 27, 18, b);
        roundel(c, 5, 21, EN[0]);
        roundel(c, 12, 21, EN[1]);
        roundel(c, 19, 21, EN[2]);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.oval(2, 2, 18, 17, GOLD.m); // the end of the lid, a half round
          c.oval(4, 4, 16, 15, GOLD.d);
          c.oval(5, 5, 15, 14, GOLD.m);
          dots(c, '6,3 7,2 8,2 9,2 4,4 3,5 2,7', SIL.l);
          dots(c, '10,2 11,2 5,3', GOLD.hi);
          dots(c, '10,5 10,6 10,7 7,6 8,7 13,6 12,7', GOLD.l); // a chased fan
          over(c, 16, 5, 18, 8, GOLD.d);
          c.clearRect(2, 9, 18, 17);
          coffer(c, 2, 18, 9, b);
          roundel(c, 7, 12, EN[1]);
          c.col(2, 7, 12, SIL.l); // the hasp, on the front
          c.set(2, 13, SIL.dd);
          return;
        }
        c.oval(11, 3, 24, 17, GOLD.m); // the lid thrown back
        c.clearRect(11, 3, 17, 17);
        c.col(18, 3, 16, SIL.d);
        over(c, 19, 4, 20, 6, GOLD.l);
        over(c, 22, 6, 24, 16, GOLD.d);
        over(c, 19, 14, 24, 17, GOLD.d);
        c.set(20, 5, SIL.l);
        heap(c, 3, 16, 9, 15, 11);
        c.oval(6, 7, 10, 11, GOLD.l);
        c.oval(7, 8, 9, 10, GOLD.dd);
        c.rect(12, 9, 13, 10, GEMS[0]);
        dots(c, '4,13 5,12 14,12', PEARL.l);
        coffer(c, 2, 18, 15, b);
        roundel(c, 7, 18, EN[1]);
        c.rect(18, 14, 19, 16, GOLD.dd); // the hinge
      },
      after(c, view) {
        if (view === 'used') {
          star(c, 17, 10, true);
          dots(c, '9,10 22,13 13,14 7,16', GLINT);
        }
        if (view === 'sideUsed') {
          star(c, 12, 9, true);
          dots(c, '5,12 9,13', GLINT);
        }
      },
    });

    const IN = hex('#232c32'),
      CUSH = T('#a87a52', '#8a6240', '#5a3c26', '#402818', '#2c1a10'),
      LED = hex('#7ad66a'),
      LEDOFF = hex('#2c4a32');
    add('watch-winder-box', {
      res: 3,
      w: 24,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      f(c, used) {
        const b = c.h - 3;
        c.rect(2, 2, 21, b, BLK.m);
        c.row(2, 2, 21, BLK.hi); // the lacquer's shine along the top
        c.row(3, 2, 21, BLK.l);
        c.col(2, 3, b, BLK.l);
        c.col(21, 3, b, BLK.d);
        c.row(b, 2, 21, BLK.dd);
        c.rect(4, 5, 19, 14, IN); // behind the glass
        c.frame(4, 5, 19, 14, SIL.dd);
        c.row(5, 4, 19, BLK.dd);
        c.oval(8, 6, 15, 13, CUSH.m); // the cushion
        c.oval(9, 6, 13, 10, CUSH.l);
        over(c, 13, 11, 15, 13, CUSH.d);
        if (!used) {
          c.rect(7, 9, 16, 10, BLK.dd); // the strap, round the cushion
          dots(c, '8,9 15,9', BLK.l);
          c.oval(10, 8, 13, 11, SIL.l);
          c.rect(11, 9, 12, 10, IV.hi);
          c.set(12, 9, BLK.dd);
          c.set(14, 9, SIL.m);
        } else {
          c.line(7, 12, 16, 6, BLK.dd); // mid-turn
          c.line(7, 13, 16, 7, BLK.dd);
          c.set(15, 7, BLK.l);
          c.oval(10, 8, 13, 11, SIL.l);
          c.rect(11, 9, 12, 10, IV.hi);
          c.set(11, 10, BLK.dd);
          c.set(13, 7, SIL.m);
          dots(c, '6,7 7,6 17,12 16,13', blend(IN, CRY.m, 0.4)); // the blur of the turn
        }
        dots(c, '5,8 6,7 5,10 6,9 7,8 5,7', blend(IN, CRY.m, 0.55)); // light on the glass
        c.set(5, 6, CRY.l);
        c.rect(5, 16, 6, 16, SIL.m); // a switch
        c.set(6, 16, SIL.d);
        c.row(16, 9, 14, BLK.d);
        c.set(18, 16, used ? LED : LEDOFF);
      },
      s(c, used) {
        const b = c.h - 3;
        c.rect(2, 2, 15, b, BLK.m);
        c.row(2, 2, 15, BLK.hi);
        c.row(3, 4, 15, BLK.l);
        c.col(15, 3, b, BLK.d);
        c.row(b, 2, 15, BLK.dd);
        c.col(2, 3, b - 1, CRY.d); // the glass front, edge-on
        c.col(3, 2, b, SIL.dd);
        c.set(2, 4, CRY.l);
        c.frame(6, 6, 13, 15, BLK.d);
        c.line(7, 13, 11, 7, BLK.l); // a long reflection
        c.line(8, 13, 12, 7, BLK.l);
        dots(c, '9,14 10,13', BLK.l);
        if (used) {
          c.rect(2, 15, 2, 17, hex('#3e7a48'));
          c.set(2, 16, LED);
        }
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') dots(c, '17,16 19,16 18,15 18,17', hex('#3e7a48'));
        else dots(c, '4,16 3,16 5,16', hex('#3e7a48'));
      },
    });

    const GRN = T('#5a8468', '#3e6a54', '#2f5040', '#223a2e', '#162820'),
      IRON = T('#8b8e98', '#6a6a78', '#4a4a55', '#2e2e38', '#1e1e26'),
      DARK = hex('#1a1820');
    /** The safe's carcass: x0..x1, top at 2, on two iron feet. */
    const carcass = (c, x0, x1, b) => {
      c.rect(x0, 2, x1, b - 2, GRN.m);
      c.row(2, x0, x1, GRN.hi);
      c.row(3, x0, x1, GRN.l);
      c.row(4, x0, x1, GRN.dd); // under the cornice
      c.col(x0, 5, b - 2, GRN.l);
      c.col(x1, 3, b - 2, GRN.d);
      c.rect(x0, b - 3, x1, b - 2, GRN.d);
      c.rect(x0 + 1, b - 1, x0 + 5, b, IRON.d);
      c.rect(x1 - 5, b - 1, x1 - 1, b, IRON.d);
      c.row(b - 1, x0 + 1, x0 + 4, IRON.m);
      dots(c, `${x0},2 ${x0 + 1},2 ${x0},3 ${x1},${b - 2} ${x1 - 1},${b - 2} ${x1},2`, IRON.d); // chipped corners
      dots(c, `${x0 + 1},3 ${x1 - 2},${b - 2}`, C.rust);
    };
    const goldLine = (c, x0, y0, x1, y1) => {
      c.frame(x0, y0, x1, y1, GOLD.d);
      dots(c, `${x0},${y0} ${x1},${y0} ${x0},${y1} ${x1},${y1}`, GRN.m);
      dots(c, `${x0 + 1},${y0 + 1} ${x1 - 1},${y0 + 1} ${x0 + 1},${y1 - 1} ${x1 - 1},${y1 - 1}`, GOLD.m);
      dots(c, `${x0 + 3},${y0} ${x0 + 4},${y0} ${x0},${y0 + 4}`, GOLD.l);
    };
    const dial = (c, x, y) => {
      c.oval(x - 1, y - 1, x + 6, y + 6, BR.dd);
      c.oval(x, y, x + 5, y + 5, BR.m);
      dots(c, `${x + 1},${y + 1} ${x + 2},${y} ${x + 1},${y + 2}`, BR.hi);
      c.rect(x + 2, y + 2, x + 3, y + 3, BR.d);
      c.set(x + 2, y + 2, BR.l);
      dots(c, `${x + 4},${y + 4} ${x + 5},${y + 3}`, BR.d);
    };
    const pearls = (c, pts) => pts.forEach(([x, y], i) => c.set(x, y, i % 2 ? PEARL.d : PEARL.l));
    add('jewel-safe-green-iron', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 27,
      u: [48, 36],
      su: [42, 36],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          carcass(c, 2, 27, b);
          c.frame(4, 6, 25, 29, GRN.dd); // the door
          c.row(7, 5, 24, GRN.l);
          c.col(5, 7, 28, GRN.l);
          goldLine(c, 7, 9, 22, 26);
          dial(c, 12, 11);
          c.oval(11, 19, 15, 23, BR.dd); // the handle
          c.oval(12, 20, 14, 22, BR.m);
          c.rect(14, 20, 20, 21, BR.m);
          c.row(20, 14, 20, BR.l);
          c.set(20, 21, BR.d);
          c.set(12, 20, BR.hi);
          for (const y of [9, 24]) {
            c.rect(3, y, 4, y + 2, IRON.m); // a hinge
            c.set(3, y, IRON.l);
            c.set(4, y + 2, IRON.d);
          }
          dots(c, '9,28 18,7 23,27', GRN.d);
          return;
        }
        carcass(c, 20, 45, b);
        c.rect(23, 6, 42, 28, DARK); // the inside
        c.frame(22, 5, 43, 29, GRN.dd);
        for (const y of [13, 21]) {
          c.row(y, 23, 42, PL.l); // a velvet shelf
          c.row(y + 1, 23, 42, PL.d);
        }
        c.row(28, 23, 42, PL.d);
        c.oval(25, 8, 30, 14, OX.m); // a ring box
        c.rect(25, 11, 30, 12, OX.d);
        c.row(10, 25, 30, GOLD.m);
        dots(c, '26,9 27,8', OX.l);
        c.rect(33, 10, 40, 12, NV.m); // a flat case
        c.row(10, 33, 40, NV.l);
        c.set(36, 11, BR.l);
        c.rect(34, 16, 40, 20, WAL.m); // a little coffer
        c.row(16, 34, 40, WAL.l);
        c.row(18, 34, 40, WAL.dd);
        c.set(37, 19, BR.l);
        c.set(34, 16, BR.m);
        c.set(40, 16, BR.m);
        c.poly(
          [
            [35, 27],
            [36, 24],
            [39, 24],
            [41, 27],
          ],
          hex('#8a6a48'),
        ); // a purse of coin
        c.row(24, 37, 38, hex('#5a4630'));
        dots(c, '36,25 37,26', hex('#a88a62'));
        dots(c, '37,23 38,23', GOLD.l);
        pearls(c, [
          [24, 20],
          [25, 20],
          [26, 20],
          [27, 20],
          [28, 20],
          [29, 20],
          [30, 20],
          [31, 21],
          [31, 22],
          [31, 23],
          [31, 24],
          [31, 25],
          [30, 26],
          [29, 27],
          [28, 27],
        ]); // a loose string of pearls
        c.rect(2, 4, 19, 30, GRN.d); // the door, swung wide: its back
        c.row(4, 2, 19, GRN.m);
        c.col(2, 4, 30, GRN.m);
        c.rect(2, 29, 19, 30, GRN.dd);
        c.frame(4, 7, 17, 27, GRN.dd);
        c.rect(7, 12, 14, 22, IRON.m); // the lock case
        c.row(12, 7, 14, IRON.l);
        c.col(14, 13, 22, IRON.d);
        c.row(22, 7, 14, IRON.d);
        dots(c, '8,13 13,13 8,21 13,21', IRON.hi); // rivets
        c.oval(9, 15, 12, 18, IRON.d);
        c.set(10, 16, BR.m);
        for (const y of [14, 20]) {
          c.row(y, 2, 7, IRON.l); // the bolts
          c.set(2, y, IRON.hi);
        }
        for (const y of [8, 24]) c.rect(19, y, 20, y + 2, IRON.m);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          carcass(c, 2, 24, b);
          c.col(3, 5, b - 4, GRN.dd); // the door's edge
          goldLine(c, 7, 8, 20, 27);
          dots(c, '11,14 12,15 16,22 10,23', GRN.l);
          dots(c, '14,12 15,19', GRN.d);
          return;
        }
        c.rect(2, 5, 15, 29, GRN.m); // the door standing out
        c.row(5, 2, 15, GRN.l);
        c.col(2, 5, 29, GRN.l);
        c.rect(2, 28, 15, 29, GRN.d);
        goldLine(c, 4, 7, 13, 26);
        dial(c, 6, 10);
        c.rect(7, 19, 11, 20, BR.m);
        c.row(19, 7, 11, BR.l);
        carcass(c, 16, 38, b);
        c.rect(16, 5, 17, b - 4, DARK); // the open mouth
        goldLine(c, 21, 8, 34, 27);
        pearls(c, [
          [17, 17],
          [16, 17],
          [15, 18],
          [14, 19],
          [14, 20],
          [14, 21],
          [14, 22],
          [14, 23],
          [15, 24],
          [15, 25],
        ]); // a pearl strand dangling
        c.row(16, 16, 17, PL.l);
      },
      after(c, view) {
        if (view === 'used') star(c, 31, 23);
        if (view === 'sideUsed') star(c, 14, 21);
      },
    });
  }

  /* ---------- scent and the dressing table ---------- */
  /** A round shiny thing: an oval in bands of tone running from the upper left to the lower right. */
  const glob = (c, x0, y0, x1, y1, p) => {
    c.oval(x0, y0, x1, y1, p.m);
    const w = x1 - x0 || 1,
      h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (c.get(x, y) !== p.m) continue;
        const t = (x - x0) / w + (y - y0) / h;
        if (t < 0.72) c.set(x, y, p.l);
        else if (t > 1.5) c.set(x, y, p.dd);
        else if (t > 1.2) c.set(x, y, p.d);
      }
    c.set(x0 + Math.round(w * 0.28), y0 + Math.round(h * 0.24), p.hi);
  };
  /** The tones a lathe wants, for glass: the edge pale, the middle clear. */
  const GL = { l: CRY.hi, m: CRY.l, d: CRY.m, dd: CRY.d },
    SOFT = hex('#b4b4ae'),
    DIM = hex('#84848a'),
    ROSE = T('#ecd0cc', '#d0a8a6', '#b88a8c', '#946468', '#6e4a50'),
    SILK = T('#e2d6c4', '#c9b8a6', '#a89886', '#857868', '#655a4e'),
    VIO = T('#c4b8dc', '#9a8cb4', '#7a6a98', '#5a4c78', '#3e3458'),
    FROST = T('#eef0ee', '#d4dcdc', '#b4c2c4', '#8a9ea4', '#667a82'),
    DUST = hex('#a8a59a');

  {
    /** A tall faceted stopper, its top at y; hw 2 from the front, 0.5 edge-on. */
    const stopper = (c, cx, y, hw) => {
      const ws = hw > 1 ? [0, 1, 2, 2, 2, 1] : [0, 0.5, 0.5, 0.5, 0.5, 0.5];
      ws.forEach((w, i) => {
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) c.set(x, y + i, x < cx ? CRY.l : x > cx ? CRY.m : CRY.hi);
      });
      if (hw > 1) {
        c.set(cx + 2, y + 4, CRY.d);
        c.row(y + 5, cx - 1, cx + 1, CRY.d);
        c.set(cx - 2, y + 2, CRY.hi);
      } else c.set(Math.floor(cx + 0.5), y + 5, CRY.d);
    };
    /** The bottle: a gilt collar at t, cut crystal with amber behind, hw its half width. */
    const bottle = (c, cx, t, b, hw) => {
      const L = Math.ceil(cx - hw),
        R = Math.floor(cx + hw),
        n = hw > 4 ? 1 : 0.5;
      c.rect(Math.ceil(cx - n), t, Math.floor(cx + n), t + 1, CRY.m);
      c.row(t + 1, Math.ceil(cx - n), Math.floor(cx + n), GOLD.m);
      c.set(Math.ceil(cx - n), t + 1, GOLD.hi);
      c.set(Math.ceil(cx - n), t, CRY.hi);
      c.row(t + 2, L + 2, R - 2, CRY.l);
      c.row(t + 3, L + 1, R - 1, CRY.m);
      c.rect(L, t + 4, R, b - 1, CRY.m);
      c.row(b, L + 1, R - 1, CRY.d);
      c.rect(L + 1, t + 5, R - 1, b - 2, AMB.m); // the scent
      for (let y = t + 5; y <= b - 2; y++)
        for (let x = L + 1; x <= R - 1; x++) {
          if ((x + 2 * y) % 6 === 0) c.set(x, y, AMB.hi); // the cuts
          else if ((x - 2 * y + 600) % 6 === 0) c.set(x, y, AMB.d);
          else if (x <= L + 2) c.set(x, y, AMB.l);
          else if (x >= R - 2) c.set(x, y, AMB.d);
        }
      c.row(t + 5, L + 1, R - 1, AMB.hi);
      c.row(b - 2, L + 1, R - 1, AMB.dd);
      c.col(L, t + 5, b - 3, CRY.hi);
      c.col(R, t + 4, b - 1, CRY.d);
      c.row(b - 1, L + 1, R - 1, CRY.l);
      dots(c, `${L + 2},${t + 2} ${L + 3},${t + 2} ${R - 2},${t + 3} ${L + 1},${t + 3}`, DUST); // dust on the shoulder
    };
    add('perfume-bottle-faceted', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [15, 33],
      su: [12, 33],
      f(c, used) {
        stopper(c, 7, 2, 2);
        if (used) c.col(7, 8, 10, CRY.m); // its long dipper
        bottle(c, 7, used ? 17 : 8, c.h - 3, 5);
      },
      s(c, used) {
        stopper(c, 5.5, 2, 0.5);
        if (used) c.col(5, 8, 10, CRY.m);
        bottle(c, 5.5, used ? 17 : 8, c.h - 3, 3);
      },
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 7 : 5;
        dots(c, `${x},15 ${x + 1},13 ${x - 1},12 ${x + 2},11`, SOFT); // a shimmer of scent
        dots(c, `${x - 1},14 ${x + 1},12 ${x - 2},10`, DIM);
      },
    });

    /** The atomiser from the front: bottle, gilt head with its nozzle to the left, the bulb on its cord. */
    const atomF = (c, ox, b, squeezed) => {
      glob(c, ox + 3, b - 11, ox + 13, b, ROSE);
      c.row(b, ox + 6, ox + 10, ROSE.dd);
      dots(c, `${ox + 5},${b - 7} ${ox + 5},${b - 6} ${ox + 6},${b - 9}`, ROSE.hi);
      over(c, ox + 4, b - 4, ox + 12, b - 4, ROSE.d); // what is left of the scent
      c.rect(ox + 7, b - 13, ox + 9, b - 12, GOLD.m);
      c.set(ox + 7, b - 13, GOLD.hi);
      c.row(b - 12, ox + 6, ox + 10, GOLD.d);
      c.rect(ox + 6, b - 17, ox + 10, b - 14, GOLD.m);
      c.row(b - 17, ox + 6, ox + 10, GOLD.l);
      c.set(ox + 6, b - 16, GOLD.hi);
      c.col(ox + 10, b - 16, b - 14, GOLD.d);
      c.row(b - 14, ox + 6, ox + 10, GOLD.d);
      c.set(ox + 8, b - 18, GOLD.l);
      c.rect(ox + 3, b - 16, ox + 5, b - 16, GOLD.m); // the nozzle
      c.set(ox + 2, b - 16, GOLD.d);
      c.set(ox + 3, b - 15, GOLD.d);
      dots(c, `${ox + 11},${b - 16} ${ox + 12},${b - 16} ${ox + 13},${b - 16} ${ox + 14},${b - 15} ${ox + 15},${b - 14} ${ox + 16},${b - 13} ${ox + 16},${b - 12} ${ox + 16},${b - 11} ${ox + 16},${b - 10}`, SILK.d);
      dots(c, `${ox + 12},${b - 16} ${ox + 15},${b - 14} ${ox + 16},${b - 11}`, SILK.m);
      if (squeezed) {
        glob(c, ox + 15, b - 9, ox + 17, b - 4, SILK);
        dots(c, `${ox + 15},${b - 7} ${ox + 17},${b - 6}`, SILK.dd); // pinched
      } else {
        glob(c, ox + 14, b - 9, ox + 18, b - 4, SILK);
        dots(c, `${ox + 15},${b - 6} ${ox + 17},${b - 8} ${ox + 16},${b - 5}`, SILK.d); // the silk net
      }
      c.set(ox + 16, b - 3, GOLD.d);
      c.row(b - 2, ox + 15, ox + 17, SILK.m); // the tassel
      c.col(ox + 15, b - 1, b, SILK.l);
      c.col(ox + 16, b - 1, b, SILK.d);
      c.set(ox + 17, b - 1, SILK.m);
    };
    const atomS = (c, ox, b) => {
      glob(c, ox + 9, b - 9, ox + 12, b - 4, SILK); // the bulb, behind
      over(c, ox + 9, b - 9, ox + 12, b - 4, SILK.d);
      dots(c, `${ox + 11},${b - 8} ${ox + 12},${b - 6}`, SILK.m);
      c.col(ox + 11, b - 3, b, SILK.d);
      c.set(ox + 12, b - 2, SILK.m);
      dots(c, `${ox + 10},${b - 15} ${ox + 11},${b - 14} ${ox + 11},${b - 13} ${ox + 12},${b - 12} ${ox + 12},${b - 11} ${ox + 11},${b - 10}`, SILK.d);
      glob(c, ox + 2, b - 11, ox + 12, b, ROSE);
      c.row(b, ox + 5, ox + 9, ROSE.dd);
      dots(c, `${ox + 4},${b - 7} ${ox + 4},${b - 6} ${ox + 5},${b - 9}`, ROSE.hi);
      over(c, ox + 3, b - 4, ox + 11, b - 4, ROSE.d);
      c.rect(ox + 6, b - 13, ox + 8, b - 12, GOLD.m);
      c.row(b - 12, ox + 5, ox + 9, GOLD.d);
      c.oval(ox + 5, b - 18, ox + 9, b - 14, GOLD.m); // the nozzle, pointing at you
      dots(c, `${ox + 6},${b - 17} ${ox + 5},${b - 16} ${ox + 7},${b - 18}`, GOLD.hi);
      dots(c, `${ox + 9},${b - 16} ${ox + 8},${b - 14} ${ox + 9},${b - 15}`, GOLD.d);
      c.set(ox + 7, b - 16, GOLD.dd);
    };
    add('perfume-atomiser-bulb', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 24],
      su: [21, 27],
      f(c, used) {
        atomF(c, used ? 12 : 0, c.h - 3, used);
      },
      s(c, used) {
        atomS(c, used ? 3 : 0, c.h - 3);
      },
      after(c, view) {
        if (view === 'used') {
          dots(c, '12,5 11,4 10,5 10,6 9,4 8,5 8,3 7,6 6,4 6,7 5,5 4,3 4,6 3,8 3,4 2,5 2,2', SOFT); // a fine mist
          dots(c, '11,6 9,6 7,3 5,7 4,8 3,2 2,7 5,2 1,4 1,6', DIM);
        }
        if (view === 'sideUsed') {
          dots(c, '10,3 8,4 12,4 6,6 14,6 5,9 15,9 7,2 13,2 4,4 16,4 3,7 17,7 9,1 11,10 9,11', SOFT);
          dots(c, '10,1 5,2 15,2 2,5 18,5 2,9 18,9 4,11 16,11 12,12', DIM);
        }
      },
    });

    const VAP = hex('#8a6aa0'),
      VAPD = hex('#5e4a74');
    /** The frosted fan stopper: its top row at y. */
    const fan = (c, cx, y) => {
      [3, 4, 4, 3, 2, 1].forEach((w, i) => c.row(y + i, cx - w, cx + w, i < 2 ? FROST.l : FROST.m));
      c.row(y, cx - 3, cx + 3, FROST.hi);
      for (const dx of [-4, -2, 2, 4]) c.line(cx, y + 5, cx + dx, y + (Math.abs(dx) > 2 ? 1 : 0), dx > 0 ? FROST.dd : FROST.d); // its ribs
      c.set(cx, y + 5, FROST.d);
      dots(c, `${cx - 3},${y + 1} ${cx - 1},${y + 1}`, FROST.hi);
    };
    /** The stepped black flacon from the front: its neck at t. */
    const flacon = (c, cx, t, b) => {
      const st = [
        [t, t, 1],
        [t + 1, t + 2, 2],
        [t + 3, t + 4, 3],
        [t + 5, t + 6, 4],
        [t + 7, b - 2, 5],
        [b - 1, b, 4],
      ];
      for (const [y0, y1, w] of st) {
        c.rect(cx - w, y0, cx + w, y1, BLK.m);
        c.row(y0, cx - w, cx + w, BLK.l); // each step catches the light
        c.set(cx - w, y0, BLK.hi);
        c.col(cx + w, y0, y1, BLK.dd);
        c.col(cx - w, y0 + 1, y1, BLK.l);
      }
      c.row(b - 1, cx - 4, cx + 4, BLK.d);
      c.row(b, cx - 4, cx + 4, BLK.dd);
      c.col(cx - 2, t + 3, b - 4, BLK.l); // a long shine
      dots(c, `${cx - 2},${t + 5} ${cx - 2},${t + 8} ${cx - 2},${t + 9}`, BLK.hi);
      c.row(t + 7, cx - 5, cx + 5, GOLD.d); // a line of gilt
      c.row(t + 7, cx - 5, cx - 2, GOLD.m);
      c.row(b - 3, cx - 3, cx + 3, hex('#6a4a84')); // the dregs, violet
      c.row(b - 2, cx - 4, cx + 4, hex('#4a3460'));
      c.set(cx - 3, b - 3, VAP);
      over(c, cx + 2, t + 8, cx + 4, b - 4, BLK.d);
    };
    const slab = (c, t, b) => {
      c.rect(5, t, 6, t + 2, BLK.m);
      c.rect(4, t + 3, 7, b, BLK.m);
      c.col(4, t + 3, b, BLK.l);
      c.set(5, t, BLK.l);
      c.col(5, t + 4, b - 4, BLK.hi);
      c.col(7, t + 3, b, BLK.dd);
      for (const y of [t + 3, t + 5]) c.row(y, 4, 7, BLK.l);
      c.row(t + 7, 4, 7, GOLD.d);
      c.set(4, t + 7, GOLD.m);
      c.row(b - 3, 5, 6, hex('#6a4a84'));
      c.row(b, 4, 7, BLK.dd);
    };
    add('perfume-flacon-black-deco', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [24, 33],
      su: [15, 30],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          fan(c, 7, 2);
          return flacon(c, 7, 8, b);
        }
        flacon(c, 7, 17, b);
        c.row(17, 6, 8, BLK.dd); // the open neck
        tilted(c, 11, 8, (t) => fan(t, 5, 1), 115, 18, 27); // the stopper laid by
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(5, 2, 6, 7, FROST.m); // the fan, edge-on
          c.col(5, 2, 6, FROST.hi);
          c.col(6, 3, 7, FROST.d);
          return slab(c, 8, b);
        }
        slab(c, 14, b);
        c.row(14, 5, 6, BLK.dd);
        c.rect(9, b - 1, 12, b, FROST.m);
        c.row(b - 1, 9, 12, FROST.hi);
        c.set(12, b, FROST.d);
        c.set(8, b, FROST.d);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          dots(c, '7,15 8,13 7,11 6,9 7,7 9,6 10,8 9,10 9,4 7,3 8,2 11,5', VAP); // a curl of violet vapour
          dots(c, '7,14 8,12 6,10 8,6 10,7 10,9 8,3 12,4 6,2', VAPD);
        } else {
          dots(c, '5,12 6,10 7,8 9,7 10,5 9,3 11,2 6,6', VAP);
          dots(c, '6,11 8,9 10,6 10,4 12,3 5,7 12,1', VAPD);
        }
      },
    });

    const MIR = T('#e4ecea', '#c4d2d0', '#a4b8ba', '#7c9298', '#5a7078'),
      TEAL = T('#9ec0b8', '#6a9a94', '#467a76', '#2e5658', '#1e3c40'),
      BLUE = T('#9ab0cc', '#6a86a8', '#4a6688', '#344a68', '#22324a'),
      PH = [
        [['..g..', '.ggg.', '..c..', '.lmd.', 'hlmmd', 'hlmmd', 'hlmmd', 'hlmmd', 'hlmmd', '.mdd.'], TEAL],
        [['..cc..', '..cC..', '..gg..', '.hlmd.', 'hllmmd', 'hlmmdd', '.mmdd.'], ROSE],
        [['.c..', '.cC.', '.cC.', '.gg.', 'hlmd', 'hlmd', 'hlmd', 'hlmd', 'mmdd'], AMB],
        [['.kkk.', '..k..', '.hlm.', 'hlmmd', 'hlmdd', '.mdd.'], BLUE],
      ];
    /** One little bottle, its foot on row yb; and what the mirror shows of it. */
    const phial = (c, k, x, yb, mirrorY) => {
      const [rows, p] = PH[k];
      if (yb !== null) art(c, x, yb - rows.length + 1, rows, { h: p.hi, l: p.l, m: p.m, d: p.d, c: CRY.l, C: CRY.m, g: GOLD.m, k: BLK.m });
      if (mirrorY) for (let i = 1; i < rows[0].length - 1; i++) c.set(x + i, mirrorY, blend(p.m, MIR.d, 0.45));
    };
    const tray = (c, x0, x1, b) => {
      c.row(b - 5, x0 + 3, x1 - 3, GOLD.d); // the far rail
      c.row(b - 4, x0 + 2, x1 - 2, MIR.l);
      c.row(b - 3, x0 + 1, x1 - 1, MIR.m);
      c.row(b - 2, x0, x1, GOLD.l); // the near rail
      for (let x = x0; x <= x1; x++) c.set(x, b - 1, (x - x0) % 2 ? MIR.d : GOLD.m);
      c.row(b, x0 + 1, x1 - 1, GOLD.d);
      c.set(x0, b - 3, GOLD.m);
      c.set(x1, b - 3, GOLD.d);
      c.set(x0 + 1, b - 4, GOLD.m);
      c.set(x1 - 1, b - 4, GOLD.d);
      dots(c, `${x0 + 2},${b - 2} ${x0 + 3},${b - 2} ${x0 + 9},${b - 2}`, GOLD.hi);
      dots(c, `${x0 + 6},${b - 3} ${x1 - 8},${b - 4} ${x1 - 4},${b - 3} ${x0 + 11},${b - 4}`, MIR.dd); // the silvering, spotted
      c.set(x0 + 4, b - 4, MIR.hi);
    };
    add('perfume-tray-mirrored', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [36, 27],
      su: [21, 27],
      f(c, used) {
        const b = c.h - 3;
        tray(c, 2, 33, b);
        phial(c, 0, 5, b - 4, b - 3);
        phial(c, 1, 12, b - 4, b - 3);
        phial(c, 2, 20, used ? b - 14 : b - 4, b - 3); // one lifted off: its reflection stays
        if (used) phial(c, 2, 20, null, b - 4);
        phial(c, 3, 26, b - 4, b - 3);
      },
      s(c, used) {
        const b = c.h - 3;
        tray(c, 2, 18, b);
        phial(c, 0, 4, b - 4, b - 3);
        phial(c, 1, 10, b - 4, b - 3);
        phial(c, 2, 8, used ? b - 14 : b - 4, b - 3);
        if (used) phial(c, 2, 8, null, b - 4);
        phial(c, 3, 12, b - 3);
      },
    });

    const DOWN = T('#f4f0e2', '#e4dfd0', '#c9c4b6', '#a8a296', '#8a857a'),
      RG = { l: ROSE.hi, m: ROSE.l, d: ROSE.m, dd: ROSE.d };
    /** The swansdown puff, its underside on row yb. */
    const puff = (c, cx, yb) => {
      c.oval(cx - 6, yb - 5, cx + 6, yb + 2, DOWN.l);
      c.oval(cx - 8, yb - 3, cx - 4, yb + 1, DOWN.l);
      c.oval(cx + 4, yb - 4, cx + 8, yb, DOWN.m);
      c.oval(cx - 4, yb - 7, cx + 1, yb - 3, DOWN.hi);
      c.oval(cx + 1, yb - 6, cx + 5, yb - 3, DOWN.l);
      c.clearRect(cx - 11, yb + 1, cx + 11, yb + 3);
      over(c, cx - 5, yb - 1, cx + 7, yb, DOWN.d); // a bit grey underneath
      over(c, cx + 4, yb - 3, cx + 7, yb - 2, DOWN.m);
      dots(c, `${cx - 5},${yb - 3} ${cx - 3},${yb - 5} ${cx - 6},${yb - 2} ${cx - 1},${yb - 4}`, DOWN.hi);
      dots(c, `${cx + 2},${yb - 3} ${cx - 2},${yb - 2} ${cx + 3},${yb - 5} ${cx - 7},${yb - 1} ${cx + 6},${yb - 3}`, DOWN.m); // tufts
      dots(c, `${cx + 3},${yb - 1} ${cx - 3},${yb} ${cx + 5},${yb - 2}`, DOWN.dd);
      c.rect(cx - 1, yb - 7, cx, yb - 7, ROSE.m); // a satin loop to lift it by
      c.set(cx - 1, yb - 7, ROSE.l);
    };
    const powderJar = (c, cx, b) => {
      lathe(
        c,
        cx,
        [
          [b - 9, 9],
          [b - 2, 9],
          [b, 7.5],
        ],
        RG,
      );
      for (let x = Math.ceil(cx - 7); x <= cx + 8; x += 3) for (let y = b - 8; y <= b - 1; y++) if (c.get(x, y)) c.set(x, y, mix(c.get(x, y), 0.86)); // ribbed glass
      over(c, cx - 8, b, cx + 8, b, ROSE.d);
      dots(c, `${cx - 6},${b - 7} ${cx - 6},${b - 6} ${cx - 6},${b - 5}`, GLINT);
    };
    add('powder-jar-swansdown', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [32, 36],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          puff(c, 11.5, b - 12);
          powderJar(c, 11.5, b);
          c.rect(2, b - 11, 21, b - 9, ROSE.l); // the lid
          c.row(b - 11, 3, 20, ROSE.hi);
          c.row(b - 9, 2, 21, ROSE.d);
          c.col(21, b - 11, b - 10, ROSE.m);
          c.clear(2, b - 11);
          c.clear(21, b - 11);
          dots(c, `6,${b - 11} 7,${b - 11} 16,${b - 11} 8,${b - 10}`, DOWN.l); // the down spilling over
          return;
        }
        puff(c, 11.5, 13);
        powderJar(c, 11.5, b);
        c.row(b - 10, 4, 19, ROSE.l); // the open mouth
        c.row(b - 9, 3, 20, ROSE.hi);
        c.row(b - 9, 5, 18, hex('#e6d4cc')); // powder
        c.row(b - 10, 6, 17, hex('#d2bcb6'));
        c.rect(23, b - 1, 29, b, ROSE.l); // the lid, laid down
        c.row(b - 1, 23, 29, ROSE.hi);
        c.row(b, 23, 29, ROSE.m);
        c.rect(25, b - 2, 27, b - 2, ROSE.m);
        c.set(29, b, ROSE.d);
      },
      after(c, view, used) {
        if (!used) return;
        dots(c, '6,17 10,16 14,18 17,16 8,20 12,21 16,20 4,19 19,19 11,18 2,15 22,14 23,10 1,11', hex('#d8c8c2')); // a soft cloud of powder
        dots(c, '7,18 13,17 15,21 5,21 18,18 10,20 22,17 24,12 1,13 20,21', hex('#b09c98'));
      },
    });

    /** The apothecary jar on a canvas of 20 x 28, with or without its ball stopper. */
    const saltJar = (c, stoppered, full = true) => {
      const cx = 9.5;
      if (stoppered) {
        glob(c, 7, 2, 12, 7, { hi: GLINT, l: CRY.hi, m: CRY.l, d: CRY.m, dd: CRY.d });
        dots(c, '9,5 11,4 8,6', CRY.m); // its facets
      }
      lathe(
        c,
        cx,
        [
          [8, 1.5],
          [9, 1.5],
        ],
        GL,
      );
      lathe(
        c,
        cx,
        [
          [10, 3.5],
          [10, 3.5],
        ],
        GL,
      );
      lathe(
        c,
        cx,
        [
          [11, 2.5],
          [13, 6.5],
          [23, 6.5],
          [24, 6],
          [25, 5.5],
        ],
        GL,
      );
      c.row(25, 4, 15, CRY.d);
      if (full) {
        lathe(
          c,
          cx,
          [
            [15, 5.5],
            [23, 5.5],
          ],
          { l: VIO.l, m: VIO.m, d: VIO.d, dd: VIO.dd },
        ); // the salts
        dots(c, '4,15 5,15 6,15 9,15 10,15 13,15 7,14 8,14 11,14 12,14', VIO.hi);
        c.speckle(4, 16, 15, 23, VIO.hi, 8, 3);
        c.speckle(4, 16, 15, 23, VIO.dd, 10, 6);
      }
      for (let y = 13; y <= 23; y++)
        for (let x = 3; x <= 16; x++) if (((x + y) % 5 === 0 || (x - y + 50) % 5 === 0) && c.get(x, y)) c.set(x, y, x < 11 ? CRY.hi : CRY.l); // the cuts
    };
    add('bath-salts-crystal-jar', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [44, 20],
      f(c, used) {
        if (!used) return saltJar(c, true);
        const b = c.h - 3;
        tilted(c, 20, 28, (t) => saltJar(t, false), 90, 15, 10.5); // tipped over
        for (let y = 5; y <= 9; y++) for (let x = 5; x <= 15; x++) if (c.get(x, y) && c.get(x, y - 1) && c.get(x - 1, y)) c.set(x, y, (x + y) % 4 ? CRY.l : CRY.hi); // half run out
        over(c, 6, 10, 14, 10, VIO.hi);
        over(c, 18, 11, 21, 12, VIO.m);
        c.poly(
          [
            [21, b],
            [23, b - 3],
            [27, b - 4],
            [31, b - 2],
            [34, b],
          ],
          VIO.m,
        ); // the scatter
        dots(c, `24,${b - 3} 26,${b - 4} 27,${b - 3} 29,${b - 2} 23,${b - 1} 25,${b - 1}`, VIO.hi);
        dots(c, `22,${b} 26,${b} 28,${b} 30,${b - 1} 27,${b - 1} 32,${b}`, VIO.d);
        dots(c, `35,${b} 22,${b - 2}`, VIO.l);
        glob(c, 36, b - 5, 41, b, { hi: GLINT, l: CRY.hi, m: CRY.l, d: CRY.m, dd: CRY.d }); // the stopper, rolled off
        dots(c, `38,${b - 2} 40,${b - 3}`, CRY.m);
      },
    });
  }

  /* ---------- bottles and decanters ---------- */
  const BG = T('#6a8a6e', '#3e5a48', '#263a30', '#1a2a22', '#121c18'),
    BGL = { l: BG.l, m: BG.m, d: BG.d, dd: BG.dd },
    GOLDL = { l: GOLD.hi, m: GOLD.l, d: GOLD.m, dd: GOLD.d },
    SL = { l: SIL.hi, m: SIL.l, d: SIL.m, dd: SIL.d },
    CG = { hi: GLINT, l: CRY.hi, m: CRY.l, d: CRY.m, dd: CRY.d },
    FOAM = hex('#eee8d8'),
    FOAMD = hex('#c9c4b6'),
    FADE = hex('#8a836e');

  {
    /** A champagne bottle: its top at t. Open: the cork gone, foam over the lip. */
    const champ = (c, cx, t, b, open) => {
      lathe(
        c,
        cx,
        [
          [t + 9, 2.5],
          [t + 14, 5.5],
          [b - 1, 5.5],
          [b, 5],
        ],
        BGL,
      );
      dots(c, `${cx - 2},${t + 11} ${cx - 3},${t + 13} ${cx - 3},${t + 14} ${cx - 3},${t + 15} ${cx - 3},${b - 1}`, BG.hi);
      lathe(
        c,
        cx,
        open
          ? [
              [t + 3, 2],
              [t + 3, 2],
              [t + 4, 1.5],
              [t + 8, 2],
              [t + 9, 2.5],
            ]
          : [
              [t, 1.5],
              [t + 1, 2],
              [t + 2, 2],
              [t + 3, 1.5],
              [t + 8, 2],
              [t + 9, 2.5],
            ],
        GOLDL,
      ); // the foil
      dots(c, `${cx - 2},${t + 10} ${cx},${t + 10} ${cx + 2},${t + 10} ${cx + 1},${t + 9}`, GOLD.d); // its torn edge
      c.set(cx - 1, t + 6, GLINT);
      if (!open) {
        c.row(t + 3, cx - 1, cx + 1, BR.dd); // the wire cage
        dots(c, `${cx - 1},${t + 1} ${cx + 1},${t + 2} ${cx},${t + 2}`, BR.d);
        c.set(cx - 1, t, GOLD.hi);
      } else {
        c.row(t + 3, cx - 1, cx + 1, BG.dd);
        c.rect(cx - 2, t + 1, cx + 2, t + 2, FOAM); // foam over the lip
        c.row(t, cx - 1, cx + 1, FOAM);
        dots(c, `${cx - 2},${t + 3} ${cx - 2},${t + 4} ${cx + 2},${t + 3} ${cx - 3},${t + 5} ${cx - 2},${t + 6} ${cx + 2},${t + 5} ${cx - 3},${t + 8}`, FOAM);
        dots(c, `${cx + 1},${t + 2} ${cx + 2},${t + 2} ${cx + 2},${t + 4} ${cx - 2},${t + 7}`, FOAMD);
      }
      lathe(
        c,
        cx,
        [
          [t + 17, 5.5],
          [t + 23, 5.5],
        ],
        { l: IV.hi, m: IV.l, d: IV.m, dd: IV.d },
      ); // a cream label, no words
      over(c, cx - 5, t + 17, cx + 5, t + 17, GOLD.d);
      over(c, cx - 5, t + 23, cx + 5, t + 23, GOLD.d);
      dots(c, `${cx},${t + 19} ${cx - 1},${t + 19} ${cx + 1},${t + 19} ${cx},${t + 18}`, BR.m);
      dots(c, `${cx - 3},${t + 21} ${cx - 2},${t + 21} ${cx},${t + 21} ${cx + 1},${t + 21} ${cx + 3},${t + 21} ${cx - 1},${t + 22} ${cx + 2},${t + 22}`, FADE);
      c.row(b, cx - 5, cx + 5, BG.dd);
    };
    add('champagne-bottle-foil', {
      res: 3,
      w: 15,
      h: 30,
      need: 'side used sideUsed',
      u: [15, 36],
      f(c, used) {
        champ(c, 7, used ? 8 : 2, c.h - 3, used);
      },
      after(c, view, used) {
        if (!used) return;
        dots(c, '7,6 5,4 9,5 6,2 10,3 4,6', FOAM);
        dots(c, '8,3 3,3 11,6', SOFT);
      },
    });

    /** The bucket and what stands in it; side: one ring handle edge-on, the bottle leaning your way. */
    const bucket = (c, b, side, open) => {
      const top = b - 13;
      for (let i = 0; i <= (side ? 9 : 12); i++) {
        const y = top - i,
          x = Math.round(side ? 8 : 11 - i * 0.42),
          p = i < 5 ? [BG.l, BG.m, BG.d] : [GOLD.hi, GOLD.m, GOLD.d];
        c.set(x - 1, y, p[0]); // the neck of the bottle
        c.set(x, y, p[1]);
        c.set(x + 1, y, p[2]);
        if (i === (side ? 7 : 9)) c.row(y, x - 1, x + 1, BR.dd);
      }
      const nx = side ? 8 : 6,
        ny = top - (side ? 9 : 12);
      if (open) {
        c.row(ny, nx - 1, nx + 1, FOAM);
        c.rect(nx - 1, ny - 2, nx + 1, ny - 1, FOAM);
        dots(c, `${nx - 2},${ny} ${nx - 2},${ny + 1} ${nx + 2},${ny + 1} ${nx - 2},${ny + 3} ${nx + 1},${ny - 3}`, FOAM);
        dots(c, `${nx + 1},${ny - 1} ${nx + 2},${ny}`, FOAMD);
      } else c.row(ny, nx - 1, nx + 1, GOLD.l);
      for (const [x, y, w] of side
        ? [
            [11, top - 2, 3],
            [14, top - 1, 2],
            [4, top - 1, 2],
          ]
        : [
            [4, top - 2, 3],
            [7, top - 1, 2],
            [13, top - 1, 2],
          ]) {
        c.rect(x, y, x + w - 1, top, CRY.l); // ice
        c.row(y, x, x + w - 1, CRY.hi);
        c.col(x + w - 1, y + 1, top, CRY.m);
      }
      lathe(
        c,
        10,
        [
          [top, 7.5],
          [top, 7.5],
        ],
        SL,
      );
      lathe(
        c,
        10,
        [
          [top + 1, 6.5],
          [b - 2, 5.5],
        ],
        SL,
      );
      lathe(
        c,
        10,
        [
          [b - 1, 4.5],
          [b, 5.5],
        ],
        SL,
      );
      c.row(top + 1, 4, 16, SIL.d); // under the rolled rim
      c.row(b - 2, 5, 15, SIL.dd);
      c.col(12, top + 2, b - 3, SIL.d); // a dark reflection
      c.col(13, top + 4, b - 5, SIL.dd);
      dots(c, `6,${b - 6} 7,${b - 5} 8,${b - 5}`, SIL.dd); // a dent
      dots(c, `7,${b - 7} 8,${b - 6}`, SIL.hi);
      dots(c, `5,${top + 4} 9,${top + 3} 10,${b - 4} 15,${top + 5} 6,${b - 3} 11,${top + 6} 14,${b - 4}`, GLINT); // beaded with cold
      if (side) {
        c.set(10, top + 2, SIL.dd);
        c.col(10, top + 3, top + 6, SIL.dd); // the ring, edge-on
        c.col(9, top + 3, top + 5, SIL.hi);
        c.poly(
          [
            [3, top - 1],
            [7, top - 2],
            [8, top + 1],
            [7, top + 6],
            [4, top + 7],
            [2, top + 4],
          ],
          IV.hi,
        ); // the napkin
        c.line(5, top - 1, 4, top + 6, IV.m);
        c.line(7, top, 7, top + 5, IV.d);
        over(c, 3, top + 6, 7, top + 7, IV.d);
        return;
      }
      dots(c, `3,${top + 2} 2,${top + 3} 2,${top + 4} 2,${top + 5} 3,${top + 6}`, SIL.d); // a ring handle
      c.set(2, top + 3, SIL.l);
      c.poly(
        [
          [11, top - 2],
          [16, top - 2],
          [18, top],
          [18, top + 6],
          [15, top + 7],
          [13, top + 4],
          [12, top],
        ],
        IV.hi,
      ); // a folded napkin over the rim
      c.line(14, top - 1, 15, top + 6, IV.m);
      c.line(16, top - 1, 17, top + 5, IV.m);
      c.col(18, top, top + 6, IV.d);
      over(c, 14, top + 6, 18, top + 7, IV.d);
      c.row(top - 2, 11, 16, IV.l);
    };
    add('champagne-ice-bucket-silver', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      u: [21, 33],
      su: [21, 33],
      f(c, used) {
        bucket(c, c.h - 3, false, used);
      },
      s(c, used) {
        bucket(c, c.h - 3, true, used);
      },
      after(c, view, used) {
        if (!used) return;
        const side = view === 'sideUsed',
          top = c.h - 16;
        star(c, side ? 12 : 5, top - 2, true); // the ice glittering
        dots(c, side ? '8,2 6,3 10,4 9,1' : '6,2 4,3 8,3 7,1', FOAM);
        c.set(side ? 15 : 8, top - 1, GLINT);
      },
    });

    /** The square decanter on a canvas of 18 x 27. */
    const dec = (c, o = {}) => {
      const b = 24;
      if (o.stopper !== false) {
        glob(c, 6, 2, 11, 6, CG); // a round faceted stopper
        dots(c, '8,4 10,3 7,5 10,5', CRY.m);
        c.rect(8, 7, 9, 7, CRY.m);
      }
      c.row(8, 6, 11, CRY.l);
      c.set(6, 8, CRY.hi);
      c.set(11, 8, CRY.m);
      c.rect(7, 9, 10, 10, CRY.l);
      c.col(7, 9, 10, CRY.hi);
      c.col(10, 9, 10, CRY.m);
      c.row(11, 4, 13, CRY.l);
      c.row(11, 4, 6, CRY.hi);
      c.rect(2, 12, 15, b, CRY.l);
      if (o.corner) c.rect(9, 12, 15, b, CRY.m);
      if (o.pour) {
        c.rect(3, 13, 7, b - 2, AMB.m); // the whisky run to the low side
        c.col(3, 13, b - 2, AMB.l);
        c.col(7, 13, b - 2, AMB.hi);
        c.rect(7, 8, 8, 12, AMB.m);
      } else {
        c.rect(3, 17, 14, b - 2, AMB.m); // half way up
        c.rect(3, 18, 5, b - 2, AMB.l);
        c.rect(o.corner ? 9 : 12, 18, 14, b - 2, AMB.d);
        c.row(17, 3, 14, AMB.hi);
      }
      for (let y = 12; y <= b - 2; y++)
        for (let x = 3; x <= 14; x++) {
          const amber = c.get(x, y) !== CRY.l && c.get(x, y) !== CRY.m;
          if (y < 17 ? x % 3 === 1 && y > 12 : (x + y) % 4 === 0) c.set(x, y, amber ? AMB.hi : CRY.hi); // the cuts
          else if (y >= 17 && (x - y + 40) % 4 === 0) c.set(x, y, amber ? AMB.dd : CRY.d);
        }
      c.col(2, 12, b, CRY.hi);
      c.col(15, 12, b, CRY.d);
      c.row(b - 1, 3, 14, CRY.m); // the heavy foot
      c.row(b, 2, 15, CRY.d);
      if (o.corner) c.col(8, 12, b, GLINT); // the near corner
      if (o.pour) return;
      const tx = o.corner ? 3 : 6;
      dots(c, `6,10 ${tx},11 ${tx},12 11,10 ${tx + 4},11 ${tx + 4},12`, SIL.d); // the label on its chain
      dots(c, `7,10 10,10`, SIL.l);
      c.rect(tx, 13, tx + 4, 15, SIL.l);
      c.row(13, tx, tx + 4, SIL.hi);
      c.row(15, tx, tx + 4, SIL.d);
      c.col(tx + 4, 13, 15, SIL.m);
    };
    add('whisky-decanter-crystal', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      u: [30, 30],
      f(c, used) {
        if (!used) return dec(c);
        const b = c.h - 3;
        tilted(c, 18, 27, (t) => dec(t, { stopper: false, pour: true }), -90, 14, 10);
        c.col(8, 12, b, AMB.m); // a thin amber stream
        c.set(9, 11, AMB.m);
        dots(c, `8,14 8,18 8,22`, AMB.hi);
        dots(c, `7,${b} 9,${b}`, AMB.l);
        glob(c, 20, b - 5, 25, b, CG); // the stopper, set down
        dots(c, `22,${b - 3} 24,${b - 4}`, CRY.m);
      },
      s(c, used) {
        if (!used) return dec(c, { corner: true });
        const b = c.h - 3;
        c.rect(2, 3, 15, 13, CRY.l); // tipped toward you: the body, end-on
        c.rect(9, 3, 15, 13, CRY.m);
        c.row(3, 2, 15, CRY.hi);
        c.row(4, 3, 14, CRY.m);
        c.rect(3, 9, 14, 13, AMB.m); // the whisky run forward
        c.rect(3, 10, 5, 13, AMB.l);
        c.rect(10, 10, 14, 13, AMB.d);
        c.row(9, 3, 14, AMB.hi);
        for (let y = 5; y <= 13; y++)
          for (let x = 3; x <= 14; x++)
            if ((x + y) % 4 === 0) c.set(x, y, y > 9 ? AMB.hi : CRY.hi);
            else if (y > 9 && (x - y + 40) % 4 === 0) c.set(x, y, AMB.dd);
        c.col(2, 3, 13, CRY.hi);
        c.col(15, 3, 13, CRY.d);
        c.col(8, 3, 13, GLINT);
        c.row(14, 4, 13, CRY.m);
        c.oval(5, 13, 12, 19, CRY.l); // the mouth
        c.oval(6, 14, 11, 18, AMB.dd);
        c.oval(6, 16, 11, 18, AMB.m);
        dots(c, '6,13 7,13 8,13 5,15', CRY.hi);
        dots(c, '12,16 11,18', CRY.d);
        c.rect(8, 18, 9, b, AMB.m); // the stream
        c.col(8, 18, b, AMB.l);
        dots(c, `7,${b} 10,${b}`, AMB.l);
      },
    });

    const GLS = { l: CRY.l, m: hex('#86a4ac'), d: hex('#6a8a94'), dd: hex('#527078') };
    /** The balloon glass on a canvas of 28 x 28. */
    const snifter = (c, swirl) => {
      const cx = 13.5;
      lathe(
        c,
        cx,
        [
          [2, 6],
          [8, 11.5],
          [11, 11.5],
          [14, 9.5],
          [16, 6],
          [17, 3.5],
        ],
        GLS,
      );
      c.row(2, 8, 19, CRY.hi); // the thin rim
      c.row(3, 9, 18, GLS.dd);
      for (let y = 5; y <= 17; y++)
        for (let x = 2; x <= 25; x++) {
          const level = swirl ? 12.5 - (x - cx) * 0.6 : 13.5;
          if (y < level || !c.get(x - 1, y) || !c.get(x + 1, y) || !c.get(x, y + 1)) continue;
          c.set(x, y, y - level < 1 ? AMB.hi : x < 9 ? AMB.l : x < 18 ? AMB.m : AMB.d); // the cognac
        }
      dots(c, '5,6 4,7 4,8 3,9 3,10 4,11 7,4', CRY.hi);
      dots(c, '5,7 5,8 4,9 4,10', CRY.l);
      dots(c, '19,7 20,8 19,9 21,8 20,6', GLS.l); // a smudge on the bowl
      c.rect(13, 18, 14, 21, CRY.l); // the short stem
      c.col(13, 18, 21, CRY.hi);
      c.row(19, 12, 15, CRY.l);
      c.set(15, 19, CRY.m);
      c.row(22, 11, 16, CRY.l);
      c.row(23, 8, 19, CRY.l);
      c.row(24, 6, 21, CRY.m);
      c.row(25, 7, 20, CRY.d);
      dots(c, '9,23 10,23 7,24 8,24 12,22', CRY.hi);
      dots(c, '18,23 19,23', CRY.m);
    };
    add('cognac-snifter-balloon', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      u: [32, 28],
      f(c, used) {
        if (!used) return snifter(c);
        tilted(c, 28, 28, (t) => snifter(t, true), 5, 16, 13.5);
      },
    });

    const PG = { l: CRY.l, m: hex('#8aa4a8'), d: hex('#6a868c'), dd: hex('#506a72') },
      PORT = { l: OX.hi, m: OX.l, d: OX.m, dd: OX.d };
    /** The ship's decanter on a canvas of 21 x 24: nothing tips it. */
    const ship = (c, o = {}) => {
      const cx = 10,
        b = 21;
      if (o.stopper !== false) mushroom(c, cx, 2);
      lathe(
        c,
        cx,
        [
          [5, 3],
          [5, 3],
          [6, 2],
          [10, 2],
          [11, 3],
          [18, 8],
          [b - 1, 8],
          [b, 7.5],
        ],
        PG,
      );
      over(c, 8, 7, 12, 7, CRY.hi); // the neck rings
      over(c, 8, 9, 12, 9, CRY.hi);
      c.set(12, 7, CRY.m);
      c.set(12, 9, CRY.m);
      if (o.pour) {
        for (let y = 6; y <= b - 2; y++) for (let x = 3; x <= 7; x++) if (c.get(x - 1, y) && c.get(x, y - 1)) c.set(x, y, x === 7 ? OX.hi : x < 5 ? OX.m : OX.l); // the port run to the low side
        c.col(9, 5, 12, OX.l);
        c.col(8, 11, 13, OX.l);
      } else {
        lathe(
          c,
          cx,
          [
            [13, 3.4],
            [18, 7],
            [b - 2, 7],
          ],
          PORT,
        ); // ruby port
        c.row(13, 7, 13, OX.hi);
        dots(c, '6,17 5,18 5,19 6,18 7,16', GAR.hi); // the glow in the broad base
        c.row(b - 2, 4, 16, OX.dd);
      }
      dots(c, '4,17 14,15 8,12 15,19', hex('#a8b8b8')); // the glass a little cloudy
      c.row(b, 3, 17, hex('#506a72'));
    };
    function mushroom(c, cx, y) {
      c.row(y, cx - 2, cx + 2, CRY.hi);
      c.row(y + 1, cx - 3, cx + 3, CRY.l);
      c.set(cx + 3, y + 1, CRY.d);
      c.set(cx + 2, y, CRY.m);
      c.rect(cx - 1, y + 2, cx + 1, y + 2, CRY.m);
      c.set(cx - 1, y + 2, CRY.l);
    }
    add('port-ships-decanter', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      u: [30, 30],
      f(c, used) {
        if (!used) return ship(c);
        const b = c.h - 3;
        tilted(c, 21, 24, (t) => ship(t, { stopper: false, pour: true }), -90, 15, 10.5);
        c.rect(7, 14, 8, b, OX.m); // a dark red ribbon
        c.col(7, 14, b, OX.l);
        dots(c, `6,${b} 9,${b}`, OX.l);
        mushroom(c, 22, b - 2);
        c.row(b, 21, 23, CRY.d);
      },
    });

    const BG2 = { l: hex('#34483c'), m: hex('#1e2c26'), d: hex('#141e1a'), dd: hex('#0c1410') },
      WAX = T('#b8564a', '#963c32', '#7a2a24', '#561a18', '#3a1010'),
      CORK = T('#d2b084', '#b08a5a', '#8c6a40', '#6a4e2e', '#4a361e'),
      WEB = hex('#b4b4ae');
    const cellar = (c, cx, b, open) => {
      lathe(
        c,
        cx,
        [
          [5, 1.5],
          [10, 1.5],
          [12, 3],
          [13, 5],
          [14, 5.5],
          [b - 1, 5.5],
          [b, 5],
        ],
        BG2,
      );
      c.col(cx - 3, 15, b - 2, hex('#5a7260'));
      if (!open) {
        c.rect(cx - 2, 2, cx + 2, 4, WAX.m); // the wax over the cork
        c.row(2, cx - 1, cx + 1, WAX.l);
        c.set(cx - 1, 2, WAX.hi);
        c.col(cx + 2, 3, 4, WAX.d);
        dots(c, `${cx - 2},5 ${cx + 1},5 ${cx + 1},6 ${cx - 1},5`, WAX.m); // run down the neck
        c.set(cx, 2, DUST);
      } else {
        c.row(4, cx - 2, cx + 2, hex('#5a7260')); // the lip, bare
        c.row(4, cx - 1, cx, BG2.dd);
        dots(c, `${cx - 2},5 ${cx + 2},6 ${cx + 2},5`, WAX.m); // what is left of the wax
        dots(c, `${cx - 1},5 ${cx - 1},6 ${cx - 1},7`, hex('#7a1a28')); // a dark red drip
      }
      c.row(12, cx - 2, cx + 2, DUST); // dust thick on the shoulders
      c.row(13, cx - 4, cx + 3, DUST);
      dots(c, `${cx - 5},14 ${cx - 3},14 ${cx - 2},14 ${cx + 1},14 ${cx + 4},14 ${cx - 1},11 ${cx},11`, DUST);
      dots(c, `${cx - 3},13 ${cx + 2},13 ${cx},12 ${cx + 4},15`, hex('#8a877e'));
      c.speckle(2, 15, 12, b, hex('#6a6a62'), 9, 4);
      lathe(
        c,
        cx,
        [
          [17, 5.5],
          [23, 5.5],
        ],
        { l: hex('#c8bea3'), m: hex('#b5a47c'), d: hex('#8f7c54'), dd: hex('#6a5a3c') },
      ); // a stained label
      dots(c, `${cx + 2},21 ${cx + 3},21 ${cx + 3},22 ${cx + 2},22 ${cx + 1},22 ${cx - 4},18`, hex('#8a6a48'));
      dots(c, `${cx - 3},19 ${cx - 2},19 ${cx},19 ${cx + 1},19 ${cx - 3},21 ${cx - 1},21 ${cx - 2},22`, FADE);
      c.set(cx - 5, 17, BG2.m); // a torn corner
      c.set(cx - 5, 18, BG2.m);
      c.line(cx + 1, 7, cx + 5, 14, WEB); // a cobweb
      c.line(cx + 1, 9, cx + 3, 13, WEB);
      dots(c, `${cx + 2},10 ${cx + 3},11 ${cx + 4},11`, hex('#8a877e'));
      c.row(b, cx - 5, cx + 5, BG2.dd);
    };
    add('wine-bottle-cellar-dust', {
      res: 3,
      w: 15,
      h: 30,
      need: 'side used sideUsed',
      u: [21, 30],
      f(c, used) {
        const b = c.h - 3;
        cellar(c, 7, b, used);
        if (!used) return;
        c.rect(14, b - 2, 18, b, CORK.m); // the cork, drawn
        c.row(b - 2, 14, 18, CORK.l);
        c.row(b, 14, 18, CORK.d);
        c.col(18, b - 2, b, hex('#7a1a28'));
        dots(c, `15,${b - 1} 17,${b - 1}`, CORK.d);
        dots(c, `14,${b - 3} 13,${b}`, WAX.m); // crumbs of wax
        c.set(14, b - 3, WAX.l);
      },
      after(c, view, used) {
        dots(c, '13,9 13,10', WEB); // a strand hanging off
        if (used) c.set(13, 11, DIM);
      },
    });
  }

  {
    const PORTL = { l: OX.hi, m: OX.l, d: OX.m, dd: OX.d };
    /** The claret jug on a canvas of 21 x 30 (o.cx 7 and o.side for the quarter turn). */
    const jug = (c, o = {}) => {
      const cx = o.cx || 10;
      if (!o.side) {
        dots(c, '14,8 15,7 16,7 17,8 18,9 18,10 18,11 18,12 18,13 17,14 17,15 17,16 16,17 16,18 17,19', SIL.m); // the scroll handle
        dots(c, '16,7 17,8 18,10 18,11', SIL.hi);
        dots(c, '18,13 17,16 16,18 17,19', SIL.d);
      }
      lathe(
        c,
        cx,
        [
          [10, 2.5],
          [12, 4],
          [15, 6],
          [21, 6],
          [24, 4.5],
          [25, 3],
        ],
        GL,
      );
      if (o.pour) {
        for (let y = 11; y <= 24; y++) for (let x = cx - 5; x <= cx - 1; x++) if (c.get(x - 1, y)) c.set(x, y, x === cx - 1 ? OX.hi : x < cx - 3 ? OX.m : OX.l);
        c.col(cx - 2, 8, 10, OX.l);
      } else {
        lathe(
          c,
          cx,
          [
            [14, 4.4],
            [15, 5],
            [21, 5],
            [24, 3.5],
          ],
          PORTL,
        ); // the claret
        c.row(14, cx - 4, cx + 4, OX.hi);
      }
      dots(c, `${cx - 3},17 ${cx - 2},16 ${cx - 1},17 ${cx},18 ${cx + 1},17 ${cx + 2},16 ${cx + 3},17 ${cx - 2},20 ${cx + 2},20 ${cx},21`, CRY.hi); // the engraving: a vine
      dots(c, `${cx - 2},17 ${cx + 2},17 ${cx},19 ${cx - 1},21`, SIL.dd); // tarnish in it
      lathe(
        c,
        cx,
        [
          [26, 2.5],
          [27, 4.5],
        ],
        SL,
      );
      lathe(
        c,
        cx,
        [
          [8, 3],
          [9, 3],
          [10, 3.5],
        ],
        SL,
      ); // the silver mount
      over(c, cx - 3, 9, cx + 3, 9, SIL.d);
      lathe(
        c,
        cx,
        [
          [4, 1.5],
          [5, 2.5],
          [7, 3],
        ],
        SL,
      ); // the lid
      c.set(cx, 3, SIL.l);
      c.set(cx, 2, SIL.hi);
      if (o.side) {
        dots(c, `${cx - 1},7 ${cx + 1},7 ${cx},8 ${cx - 1},6 ${cx + 1},6`, SIL.hi); // the spout, toward you
        c.set(cx, 7, SIL.dd);
        c.set(cx, 9, SIL.d);
        c.set(cx, 6, SIL.dd);
        return;
      }
      dots(c, '6,7 6,8 5,6 5,7 4,6', SIL.l); // the spout
      dots(c, '4,5 5,5', SIL.hi);
      dots(c, '5,8 6,9 4,7', SIL.d);
      c.set(14, 6, SIL.m); // the thumbpiece
      c.set(13, 6, SIL.d);
    };
    add('claret-jug-silver-mount', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 27],
      su: [21, 24],
      f(c, used) {
        if (!used) return jug(c);
        const b = c.h - 3;
        tilted(c, 21, 30, (t) => jug(t, { pour: true }), -90, 16, 11);
        c.col(6, 18, b, OX.l); // red wine from the spout
        c.col(7, 19, b - 1, OX.m);
        dots(c, `5,${b} 8,${b}`, OX.l);
      },
      s(c, used) {
        if (!used) return jug(c, { cx: 7, side: true });
        const b = c.h - 3;
        const t = canvas(21, 30);
        jug(t, { cx: 10, side: true });
        for (let y = 2, Y = 2; y <= 27; y++) {
          if (y % 3 === 0) continue; // tipped toward you: foreshortened, and lifted
          for (let x = 0; x < 21; x++) if (t.get(x, y)) c.set(x, Y, t.get(x, y));
          Y++;
        }
        c.col(10, 7, b, OX.l); // the wine, falling in front of it
        c.col(11, 8, b - 1, OX.m);
        c.set(10, 6, OX.d);
        dots(c, `9,${b} 12,${b}`, OX.l);
      },
    });

    /** The shaker on a canvas of 15 x 24. */
    const shaker = (c, frost) => {
      lathe(
        c,
        7,
        [
          [2, 1],
          [3, 2],
          [5, 2],
        ],
        SL,
      ); // the domed cap
      lathe(
        c,
        7,
        [
          [6, 2.5],
          [9, 4.5],
        ],
        SL,
      );
      lathe(
        c,
        7,
        [
          [10, 5],
          [21, 4],
        ],
        SL,
      );
      c.row(6, 5, 9, SIL.dd);
      c.row(10, 2, 12, SIL.d);
      over(c, 9, 11, 9, 20, SIL.dd); // what the chrome reflects
      over(c, 10, 12, 10, 19, SIL.d);
      over(c, 8, 7, 8, 9, SIL.dd);
      over(c, 5, 15, 8, 15, SIL.m);
      dots(c, '4,13 5,14 4,16 5,18 4,19', SIL.m); // streaks and finger marks
      dots(c, '6,17 7,18 6,19', SIL.d);
      c.row(21, 3, 11, SIL.dd);
      dots(c, '3,12 6,13 11,17 5,20 8,16', GLINT); // cold beads
      if (frost) {
        c.speckle(2, 10, 12, 21, FROST.hi, 3, 5);
        c.speckle(3, 6, 11, 9, FROST.l, 4, 2);
      }
    };
    add('cocktail-shaker-chrome', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [27, 27],
      f(c, used) {
        if (!used) return shaker(c);
        tilted(c, 15, 24, (t) => shaker(t, true), 38, 13, 13.5);
        dots(c, '23,6 24,6 23,7', CRY.l); // a drop flying off
        c.set(23, 6, GLINT);
      },
      after(c, view, used) {
        if (!used) return;
        dots(c, '9,3 7,5 12,2 20,22 22,20 17,24', DIM); // shaken
        dots(c, '8,4 21,21', SOFT);
      },
    });

    const TIN = T('#a8b8c8', '#7c90a4', '#5a6e84', '#3e5066', '#2a3848'),
      MOP = T('#f4ece8', '#e4dcd8', '#d8c0c8', '#b8ccd4', '#9aa8b0'),
      ROE = T('#8a8898', '#4a4856', '#2a2832', '#1c1a22', '#121018');
    add('caviar-tin-on-ice', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      u: [30, 24],
      f(c, used) {
        const b = c.h - 3,
          top = b - 8;
        c.poly(
          [
            [4, top],
            [5, top - 2],
            [8, top - 3],
            [16, top - 3],
            [19, top - 2],
            [20, top],
          ],
          CRY.l,
        ); // crushed ice
        dots(c, `5,${top - 1} 6,${top - 2} 18,${top - 2} 19,${top - 1} 4,${top}`, CRY.hi);
        dots(c, `7,${top - 3} 17,${top - 3} 6,${top - 1} 18,${top - 1}`, CRY.m);
        if (!used) {
          c.rect(7, top - 5, 17, top - 2, TIN.m); // the tin, its lid on
          c.row(top - 6, 8, 16, TIN.hi);
          c.row(top - 5, 7, 17, TIN.l);
          c.row(top - 4, 7, 17, TIN.d);
          c.row(top - 3, 7, 17, GOLD.d);
          dots(c, `8,${top - 3} 9,${top - 3} 12,${top - 3}`, GOLD.l);
          c.col(7, top - 5, top - 2, TIN.l);
          c.rect(16, top - 5, 17, top - 2, TIN.d);
          dots(c, `10,${top - 6} 11,${top - 6}`, GLINT);
        } else {
          c.line(14, top - 6, 20, top - 12, MOP.l); // the little spoon dipped in
          c.line(15, top - 6, 21, top - 12, MOP.m);
          dots(c, `20,${top - 12} 18,${top - 10}`, MOP.hi);
          c.set(21, top - 11, MOP.d);
          c.rect(7, top - 4, 17, top - 2, TIN.m);
          c.row(top - 3, 7, 17, GOLD.d);
          c.col(7, top - 4, top - 2, TIN.l);
          c.rect(16, top - 4, 17, top - 2, TIN.d);
          c.oval(7, top - 8, 17, top - 3, ROE.d); // glossy black roe, heaped
          c.speckle(7, top - 8, 17, top - 4, ROE.l, 4, 3);
          c.speckle(7, top - 8, 17, top - 4, ROE.dd, 5, 8);
          dots(c, `9,${top - 6} 10,${top - 7} 12,${top - 7}`, ROE.hi);
          c.row(top - 4, 7, 17, TIN.l); // the rim of the tin
          c.set(17, top - 4, TIN.d);
          c.rect(22, b - 1, 27, b, TIN.m); // the lid, laid down
          c.row(b - 1, 22, 27, TIN.hi);
          c.row(b, 22, 27, TIN.d);
          c.set(22, b, GOLD.d);
        }
        lathe(
          c,
          12,
          [
            [top, 10],
            [top, 10],
          ],
          GL,
        ); // the glass bowl
        lathe(
          c,
          12,
          [
            [top + 1, 9.5],
            [top + 5, 5],
          ],
          GL,
        );
        c.row(top, 3, 21, CRY.hi);
        dots(c, `6,${top + 2} 9,${top + 1} 12,${top + 2} 15,${top + 1} 10,${top + 3} 14,${top + 3} 8,${top + 4} 12,${top + 4}`, CRY.m); // ice, through the glass
        dots(c, `7,${top + 2} 11,${top + 1} 13,${top + 3} 17,${top + 2}`, CRY.d);
        dots(c, `5,${top + 1} 5,${top + 2} 6,${top + 3}`, GLINT);
        c.rect(11, top + 6, 13, top + 6, CRY.m);
        c.row(top + 7, 8, 16, CRY.l);
        c.row(b, 7, 17, CRY.d);
        dots(c, `9,${top + 7} 10,${top + 7}`, CRY.hi);
        if (!used) {
          c.rect(23, b - 1, 24, b, MOP.l); // a mother-of-pearl spoon
          c.set(23, b - 1, MOP.hi);
          c.set(24, b, MOP.d);
          c.row(b, 25, 27, MOP.m);
          c.set(26, b, MOP.d);
          c.set(22, b, MOP.m);
        }
      },
      after(c, view, used) {
        if (used) star(c, 10, c.h - 18);
      },
    });

    const SH = T('#c4c2b6', '#a8a69c', '#8a8a84', '#6a6a66', '#4a4a48'),
      FL = T('#eee8d8', '#d4cdb8', '#c4bca4', '#b8b09a', '#9a9280'),
      LEM = T('#f0e6a8', '#d6c684', '#b8a45e', '#8f7c40', '#6a5a2c');
    const oyster = (c, x, y, over) => {
      if (over) {
        c.row(y, x + 1, x + 3, SH.d); // empty, turned over
        c.row(y + 1, x, x + 4, SH.dd);
        c.row(y + 2, x, x + 4, SH.d);
        dots(c, `${x + 1},${y + 1} ${x + 3},${y + 1} ${x + 2},${y}`, SH.m);
        return;
      }
      c.row(y, x + 1, x + 3, SH.m);
      c.row(y + 1, x, x + 4, SH.d);
      c.row(y + 2, x + 1, x + 3, SH.dd);
      c.row(y + 1, x + 1, x + 3, FL.l); // the oyster in its shell
      c.set(x + 1, y + 1, FL.hi);
      c.set(x + 3, y + 1, FL.dd);
      c.set(x + 1, y, SH.l);
    };
    const lemon = (c, x, y, squeezed) => {
      if (squeezed) {
        c.row(y + 1, x, x + 4, LEM.m);
        c.row(y + 2, x + 1, x + 3, LEM.d);
        dots(c, `${x + 1},${y + 1} ${x + 3},${y + 1}`, LEM.l);
        return;
      }
      c.row(y, x + 1, x + 3, LEM.hi);
      c.row(y + 1, x, x + 4, LEM.l);
      c.row(y + 2, x + 1, x + 3, LEM.d);
      c.set(x, y + 1, LEM.m);
      c.set(x + 4, y + 1, LEM.d);
      c.set(x + 2, y + 1, LEM.hi);
    };
    /** The silver platter with its gadrooned rim and its bed of crushed ice. */
    const platter = (c, x0, x1, b) => {
      for (let y = b - 5; y <= b - 3; y++) for (let x = x0 + (b - 3 - y); x <= x1 - (b - 3 - y); x++) c.set(x, y, [CRY.l, CRY.hi, CRY.l, CRY.m, CRY.l][(x * 7 + y * 3) % 5]);
      for (let x = x0; x <= x1; x++) c.set(x, b - 2, x % 2 ? SIL.hi : SIL.m);
      c.row(b - 1, x0 + 1, x1 - 1, SIL.d);
      c.row(b, x0 + 5, x1 - 5, SIL.dd);
      dots(c, `${x0 + 6},${b} ${x0 + 7},${b}`, SIL.m);
      c.set(x1, b - 2, SIL.d);
    };
    const fork = (c, x0, y0, x1, y1) => {
      c.line(x0, y0, x1, y1, SIL.l);
      c.line(x0, y0 + 1, x1, y1 + 1, SIL.d);
      dots(c, `${x0 - 1},${y0 - 1} ${x0 - 2},${y0 - 2} ${x0 - 2},${y0} ${x0 - 3},${y0 - 1} ${x0 - 1},${y0 + 1}`, SIL.hi); // its tines
    };
    add('oysters-on-silver-platter', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sw: 24,
      sh: 18,
      u: [36, 18],
      su: [24, 18],
      f(c, used) {
        const b = c.h - 3;
        platter(c, 2, 33, b);
        for (const x of [6, 12, 24]) oyster(c, x, b - 9, used && x === 12);
        lemon(c, 17, b - 10, used);
        for (const x of [3, 9, 15, 21, 27]) oyster(c, x, b - 7, used && x % 2 === 1 && x !== 3);
        lemon(c, 29, b - 9, false);
        if (used) fork(c, 23, b - 10, 33, b - 4);
      },
      s(c, used) {
        const b = c.h - 3;
        platter(c, 2, 21, b);
        oyster(c, 9, b - 11, false); // heaped
        lemon(c, 14, b - 10, used);
        for (const x of [6, 12]) oyster(c, x, b - 9, used && x === 6);
        for (const x of [3, 9, 15]) oyster(c, x + (used && x === 9 ? 1 : 0), b - 7, used && x !== 3);
        if (used) fork(c, 14, b - 12, 20, b - 6);
      },
    });

    const LOB = T('#e8825a', '#c85a3a', '#a8402c', '#7c2c20', '#561c14'),
      LET = T('#a8c080', '#8aa864', '#6a8a4c', '#4e6a3a', '#3a5030'),
      MEAT = hex('#eee4d0'),
      MEATD = hex('#dcc0ac');
    const salver = (c, x0, x1, b) => {
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        const k = (x * 5) % 7;
        c.set(x, b - 5, k < 3 ? LET.l : LET.m); // a bed of lettuce
        c.set(x, b - 4, k < 2 ? LET.hi : k < 5 ? LET.m : LET.d);
        c.set(x, b - 3, k % 2 ? LET.d : LET.dd);
        if (k === 1) c.set(x, b - 6, LET.m);
      }
      c.row(b - 2, x0, x1, SIL.l);
      c.row(b - 2, x0 + 2, x0 + 9, SIL.hi);
      c.row(b - 1, x0 + 1, x1 - 1, SIL.d);
      c.row(b, x0 + 6, x1 - 6, SIL.dd);
      c.set(x1, b - 2, SIL.d);
      dots(c, `${x0 + 12},${b - 1} ${x0 + 13},${b - 1}`, SIL.m);
    };
    const claw = (c, x, y, p, flip) => {
      const X = (i) => (flip ? x + 5 - i : x + i);
      for (const [i0, i1, j] of [
        [1, 4, 0],
        [0, 5, 1],
        [0, 5, 2],
        [0, 5, 3],
        [1, 4, 4],
      ])
        for (let i = i0; i <= i1; i++) c.set(X(i), y + j, j === 0 ? LOB.l : j > 2 ? LOB.d : p);
      c.set(X(1), y + 1, LOB.hi);
      for (let i = 0; i <= 2; i++) c.set(X(i), y + 2, LOB.dd); // the pincer's gape
      c.set(X(0), y + 3, LOB.m);
    };
    /** The lobster lengthwise, head to the left, its belly on row y. */
    const lobster = (c, y, cracked) => {
      c.line(10, y - 6, 13, y - 9, LOB.d); // feelers
      c.line(13, y - 9, 17, y - 9, LOB.d);
      c.line(9, y - 6, 8, y - 9, LOB.d);
      for (let i = 0; i < 5; i++) {
        const x = 19 + i * 2,
          t = y - 5 + (i > 2 ? 1 : 0);
        if (cracked && i > 0) {
          c.rect(x, t - 1, x + 1, t, LOB.m); // the tail split: white meat
          c.rect(x, t + 1, x + 1, y - 2, i % 2 ? MEAT : MEATD);
          c.rect(x, y - 1, x + 1, y, LOB.d);
          c.set(x, t - 1, LOB.l);
          continue;
        }
        c.rect(x, t, x + 1, y, i % 2 ? LOB.l : LOB.m);
        c.set(x, t, LOB.hi);
        c.col(x + 1, t + 1, y, LOB.d);
        c.row(y, x, x + 1, LOB.dd);
      }
      c.poly(
        [
          [29, y - 4],
          [32, y - 5],
          [32, y],
          [29, y - 1],
        ],
        LOB.m,
      ); // the tail fan
      c.line(29, y - 3, 32, y - 4, LOB.l);
      c.line(29, y - 2, 32, y - 1, LOB.d);
      glob(c, 10, y - 6, 19, y, LOB);
      dots(c, `12,${y - 4} 14,${y - 3} 16,${y - 4} 13,${y - 2}`, LOB.d); // its knobbly back
      c.rect(8, y - 4, 10, y - 1, LOB.m);
      c.set(7, y - 3, LOB.l);
      c.set(9, y - 5, C.night); // a dull eye
      c.row(y - 4, 8, 10, LOB.l);
      dots(c, `11,${y + 1} 13,${y + 1} 15,${y + 1} 17,${y + 1}`, LOB.d); // legs, tucked under
      c.line(9, y - 5, 7, y - 6, LOB.d);
      claw(c, 3, y - 9, LOB.m);
      c.line(7, y - 2, 9, y - 2, LOB.d);
      claw(c, 2, y - 4, LOB.l);
      if (cracked) {
        c.rect(4, y - 3, 6, y - 1, MEAT); // a claw cracked too
        c.set(6, y - 1, MEATD);
        c.set(5, y - 4, LOB.dd);
      }
    };
    add('lobster-on-silver-salver', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      sw: 24,
      u: [45, 18],
      su: [24, 18],
      f(c, used) {
        const b = c.h - 3;
        salver(c, 2, 33, b);
        lobster(c, b - 4, used);
        if (!used) return;
        c.line(36, b, 42, b - 4, SIL.l); // the crackers
        c.line(36, b, 42, b - 1, SIL.m);
        c.line(37, b, 42, b, SIL.d);
        dots(c, `38,${b - 1} 39,${b - 2}`, SIL.dd);
        c.set(42, b - 4, SIL.hi);
        dots(c, `35,${b - 1} 34,${b}`, LOB.m); // a bit of shell
      },
      s(c, used) {
        const b = c.h - 3,
          y = b - 4;
        salver(c, 2, 21, b);
        c.line(10, y - 6, 6, y - 9, LOB.d); // feelers
        c.line(13, y - 6, 17, y - 9, LOB.d);
        glob(c, 8, y - 6, 15, y, LOB);
        dots(c, `10,${y - 5} 13,${y - 5}`, C.night); // eyes
        dots(c, `10,${y - 6} 13,${y - 6}`, LOB.l);
        dots(c, `11,${y - 1} 12,${y - 1} 11,${y - 2}`, LOB.dd);
        dots(c, `7,${y + 1} 16,${y + 1} 9,${y + 1} 14,${y + 1}`, LOB.d);
        c.row(y - 2, 6, 8, LOB.d);
        claw(c, 2, y - 3, LOB.l);
        if (!used) {
          c.row(y - 2, 15, 17, LOB.d);
          claw(c, 16, y - 3, LOB.m, true);
          return;
        }
        c.rect(15, y - 3, 16, y - 2, MEAT); // a claw broken off
        c.set(16, y - 2, MEATD);
        claw(c, 16, y - 1, LOB.m, true);
        c.set(16, y, MEAT);
      },
    });
  }

  /* ---------- the grand dishes ---------- */
  {
    const BELL = { l: CRY.l, m: hex('#86a4ac'), d: hex('#6a8a94'), dd: hex('#527078') },
      BOARD = T('#c8a078', '#a8855c', '#8c6240', '#6b4630', '#4a2f22'),
      TRUF = T('#6a5e54', '#4a4038', '#2e2824', '#1e1a16', '#120e0c'),
      MARB = hex('#8a7a68');
    /** The bell glass, its knob's top at y, 21 rows tall, round x 3..20. */
    const bell = (c, y) => {
      glob(c, 9, y, 14, y + 3, CG);
      lathe(
        c,
        11.5,
        [
          [y + 4, 3],
          [y + 5, 5.5],
          [y + 7, 7.5],
          [y + 10, 8.5],
          [y + 19, 8.5],
        ],
        BELL,
      );
      c.row(y + 19, 3, 20, CRY.l); // its ground rim
      c.row(y + 4, 9, 14, CRY.l);
      dots(c, `6,${y + 8} 5,${y + 10} 5,${y + 11} 5,${y + 12} 5,${y + 13} 6,${y + 7} 5,${y + 16}`, GLINT);
      dots(c, `6,${y + 10} 6,${y + 11} 6,${y + 12} 7,${y + 7}`, CRY.hi);
      dots(c, `17,${y + 9} 18,${y + 11} 18,${y + 12} 17,${y + 15}`, CRY.l); // a second, fainter light
    };
    const truffle = (c, b) => {
      glob(c, 7, b - 9, 16, b, TRUF);
      glob(c, 6, b - 6, 10, b - 1, TRUF);
      glob(c, 12, b - 10, 17, b - 4, TRUF);
      for (let y = b - 9; y <= b; y++) for (let x = 6; x <= 17; x++) if (c.get(x, y) && (x * 3 + y * 5) % 7 === 0) c.set(x, y, x < 11 ? TRUF.hi : TRUF.dd); // knobbly
      dots(c, `8,${b - 7} 13,${b - 9}`, TRUF.hi);
    };
    const board = (c, x0, x1, b) => {
      c.rect(x0, b - 3, x1, b, BOARD.m);
      c.row(b - 3, x0, x1, BOARD.hi);
      c.row(b - 2, x0, x1, BOARD.l);
      c.row(b, x0, x1, BOARD.dd);
      dots(c, `${x0 + 3},${b - 1} ${x0 + 4},${b - 1} ${x0 + 5},${b - 1} ${x0 + 11},${b - 1} ${x0 + 12},${b - 1} ${x1 - 3},${b - 2}`, BOARD.d); // grain
    };
    add('truffle-under-glass-cloche', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      u: [36, 44],
      f(c, used) {
        const b = c.h - 3;
        board(c, 2, 21, b);
        if (!used) {
          bell(c, 2);
          truffle(c, b - 4);
          dots(c, '5,12 5,13 5,14 6,13 6,14', GLINT); // the light on the glass, over the dark lump
          c.row(b - 4, 3, 20, CRY.l);
          c.rect(23, b - 2, 25, b - 1, SIL.l); // the shaver, laid by
          c.row(b - 2, 23, 25, SIL.hi);
          c.set(24, b - 1, SIL.dd);
          c.rect(23, b, 25, b, BOARD.d);
          c.set(22, b, SIL.d);
          return;
        }
        bell(c, 2); // lifted
        truffle(c, b - 4);
        c.line(15, b - 14, 27, b - 8, SIL.l); // the blade
        c.line(15, b - 13, 27, b - 7, SIL.m);
        c.line(18, b - 11, 24, b - 8, SIL.dd);
        c.rect(28, b - 8, 32, b - 6, BOARD.d); // its handle
        c.row(b - 8, 28, 32, BOARD.m);
        dots(c, `15,${b - 14} 16,${b - 13}`, SIL.hi);
        for (const [x, y] of [
          [19, b - 6],
          [23, b - 4],
          [20, b - 1],
          [25, b],
        ]) {
          dots(c, `${x},${y} ${x + 1},${y - 1} ${x + 2},${y - 1} ${x + 3},${y}`, TRUF.m); // thin black shavings, curling
          dots(c, `${x + 1},${y} ${x + 2},${y}`, MARB);
          c.set(x + 3, y + 1 > b ? b : y + 1, TRUF.d);
        }
      },
    });

    const SAT = T('#e07a70', '#c0403a', '#9a2a2c', '#6e1c22', '#4a1218'),
      RIB = T('#f0dcd0', '#dcc0b4', '#c0a096', '#9a7c74', '#745a54'),
      CHOC = T('#8a5a3c', '#6a4028', '#4e2c1c', '#382014', '#24140c'),
      CUP = hex('#a8855c'),
      HEART = [
        [
          [3, 6],
          [13, 16],
        ],
        [
          [1, 8],
          [11, 18],
        ],
        [[0, 19]],
        [[0, 19]],
        [[0, 19]],
        [[0, 19]],
        [[0, 19]],
        [[1, 18]],
        [[2, 17]],
        [[3, 16]],
        [[5, 14]],
        [[6, 13]],
        [[8, 11]],
        [[9, 10]],
      ];
    const inHeart = (x, y) => y >= 0 && y < HEART.length && HEART[y].some(([a, b]) => x >= a && x <= b);
    const bow = (c, x, y) => {
      c.rect(x - 4, y - 1, x - 1, y + 2, RIB.m);
      c.rect(x + 2, y - 1, x + 5, y + 2, RIB.m);
      c.row(y - 1, x - 4, x - 2, RIB.hi);
      c.row(y - 1, x + 2, x + 4, RIB.l);
      c.set(x - 3, y + 1, RIB.d);
      c.set(x + 3, y + 1, RIB.d);
      c.row(y + 2, x - 4, x - 1, RIB.d);
      c.row(y + 2, x + 2, x + 5, RIB.dd);
      c.clear(x - 4, y - 1);
      c.clear(x + 5, y - 1);
      c.rect(x, y, x + 1, y + 1, RIB.l); // the knot
      c.set(x + 1, y + 1, RIB.d);
      dots(c, `${x - 1},${y + 3} ${x - 2},${y + 4} ${x + 2},${y + 3} ${x + 3},${y + 4} ${x + 3},${y + 5}`, RIB.m); // the tails
      c.set(x - 2, y + 5, RIB.d);
    };
    /** The heart lid from above: red satin worn shiny, the box's side showing along its lower edge. */
    const lid = (c, ox, oy) => {
      for (let y = 0; y < HEART.length; y++)
        for (let x = 0; x < 20; x++) {
          if (!inHeart(x, y)) continue;
          const edge = !inHeart(x, y + 1) || !inHeart(x, y + 2);
          c.set(ox + x, oy + y, edge ? (inHeart(x, y + 1) ? SAT.d : SAT.dd) : x + y < 7 ? SAT.l : x > 16 || y > 9 ? SAT.d : SAT.m);
        }
      dots(c, `${ox + 3},${oy + 2} ${ox + 4},${oy + 1} ${ox + 2},${oy + 3} ${ox + 2},${oy + 4} ${ox + 13},${oy + 2} ${ox + 14},${oy + 1}`, SAT.hi); // the shine
      dots(c, `${ox + 5},${oy + 7} ${ox + 6},${oy + 8} ${ox + 15},${oy + 4} ${ox + 16},${oy + 5}`, SAT.l);
    };
    const choc = (c, x, y, k) => {
      c.rect(x, y, x + 2, y + 2, CUP); // a brown paper cup
      if (k < 0) {
        c.set(x + 1, y + 1, CHOC.dd); // empty
        c.set(x + 1, y, hex('#8a6a48'));
        return;
      }
      c.rect(x, y, x + 2, y + 1, CHOC.m);
      c.set(x, y, CHOC.l);
      c.set(x + 2, y + 1, CHOC.d);
      c.set(x + 1, y, k === 1 ? hex('#c8a070') : k === 2 ? IV.l : CHOC.hi);
      c.set(x + 2, y + 2, hex('#8a6a48'));
    };
    add('chocolate-box-heart', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 24,
      sh: 15,
      u: [33, 18],
      su: [24, 18],
      f(c, used) {
        if (!used) {
          lid(c, 2, 2);
          return bow(c, 11, 7);
        }
        lid(c, 11, 2); // the lid, laid half under
        bow(c, 22, 7);
        for (let y = 0; y < HEART.length; y++)
          for (let x = 0; x < 20; x++) {
            if (!inHeart(x, y)) continue;
            const rim = !inHeart(x, y + 1) || !inHeart(x, y - 1) || !inHeart(x - 1, y) || !inHeart(x + 1, y);
            c.set(2 + x, 2 + y, rim ? (inHeart(x, y + 1) ? SAT.m : SAT.d) : CHOC.dd);
          }
        dots(c, '5,2 6,2 4,3 3,4', SAT.l);
        [
          [4, 4, 0],
          [8, 3, 2],
          [13, 3, 0],
          [17, 4, -1],
          [4, 8, 1],
          [8, 7, -1],
          [13, 7, 0],
          [17, 8, 2],
          [8, 11, 0],
          [12, 11, 1],
        ].forEach(([x, y, k]) => choc(c, x, y, k));
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, b - 4, 21, b, SAT.m); // a narrow red sliver
          c.row(b - 4, 2, 21, SAT.l);
          c.row(b - 4, 3, 9, SAT.hi);
          c.row(b - 2, 2, 21, SAT.dd);
          c.row(b, 2, 21, SAT.d);
          c.rect(19, b - 3, 21, b, SAT.d);
          c.clear(2, b - 4);
          c.clear(21, b - 4);
          c.rect(8, b - 8, 10, b - 5, RIB.m); // the bow sticking up
          c.rect(13, b - 8, 15, b - 5, RIB.m);
          c.row(b - 8, 8, 10, RIB.hi);
          c.row(b - 8, 13, 15, RIB.l);
          c.rect(11, b - 7, 12, b - 5, RIB.l);
          dots(c, `9,${b - 6} 14,${b - 6} 15,${b - 5} 12,${b - 5}`, RIB.d);
          c.clear(8, b - 8);
          c.clear(15, b - 8);
          return;
        }
        c.poly(
          [
            [13, b],
            [16, b],
            [22, 4],
            [20, 3],
          ],
          SAT.m,
        ); // the lid propped against it
        c.line(13, b, 20, 3, SAT.l);
        c.line(16, b, 22, 5, SAT.dd);
        c.rect(20, 6, 22, 8, RIB.m);
        c.set(20, 6, RIB.hi);
        c.set(22, 8, RIB.d);
        c.rect(2, b - 3, 15, b, SAT.m);
        c.row(b - 3, 2, 15, SAT.l);
        c.row(b, 2, 15, SAT.d);
        c.rect(14, b - 2, 15, b, SAT.d);
        c.clear(2, b - 3);
        for (let x = 3; x <= 12; x += 3) {
          c.rect(x, b - 5, x + 1, b - 4, x === 9 ? CUP : CHOC.m); // chocolates in their cups
          c.set(x, b - 5, x === 9 ? hex('#8a6a48') : CHOC.l);
          c.set(x + 2, b - 4, CUP);
        }
      },
    });

    const MAC = [T('#f0d0d0', '#dcb0b4', '#c49098', '#a0707c', '#7a5460'), T('#d4ecd4', '#b4d4b8', '#94b89c', '#74987e', '#567460'), T('#e0d4ec', '#c4b4d8', '#a898c0', '#8878a0', '#685a7c')],
      GAPC = hex('#5a4a50');
    add('macaron-tower-pastel', {
      res: 3,
      w: 21,
      h: 36,
      need: 'side used sideUsed',
      u: [27, 36],
      f(c, used) {
        const b = c.h - 3,
          ws = [3, 5, 6, 8, 9, 11, 12, 14, 15, 17];
        ws.forEach((w, i) => {
          const y = 2 + i * 3,
            x0 = 10 - Math.floor((w - 1) / 2);
          c.rect(x0, y, x0 + w - 1, y + 2, GAPC);
          for (let k = 0, x = x0 + ((w + 1) % 4 > 1 ? 1 : 0); x + 2 <= x0 + w - 1; k++, x += 4) {
            const p = MAC[(k + i * 2) % 3];
            if (used && i === 6 && k === 1) {
              c.rect(x, y, x + 2, y + 2, hex('#3e3238')); // one plucked: the gap
              c.set(x, y + 2, IV.d);
              continue;
            }
            c.row(y, x, x + 2, p.l); // a shell,
            c.set(x, y, p.hi);
            c.set(x + 2, y, p.m);
            c.row(y + 1, x, x + 2, IV.hi); // the cream,
            c.set(x + 2, y + 1, IV.m);
            c.row(y + 2, x, x + 2, p.d); // a shell
            c.set(x, y + 2, p.m);
          }
        });
        c.rect(2, b - 1, 18, b, IV.l); // the cake board
        c.row(b - 1, 2, 18, IV.hi);
        c.row(b, 2, 18, GOLD.d);
        dots(c, `3,${b} 7,${b} 11,${b} 15,${b}`, GOLD.l);
        if (used) {
          dots(c, `20,${b} 22,${b - 1} 23,${b} 19,${b - 2}`, MAC[1].l); // a few crumbs
          dots(c, `21,${b} 17,${b - 2}`, MAC[1].d);
          c.set(22, b, IV.hi);
        }
      },
    });

    const ROAST = T('#e0a860', '#c8863e', '#a8662a', '#7c4a1e', '#563214'),
      FE = T('#c8a070', '#a87848', '#8a5a34', '#5e3c22', '#3e2a1c'),
      GRAPE = T('#a890b8', '#7a6090', '#5a4270', '#3e2c52', '#2a1c3a'),
      WHITE = hex('#dcd8cc'),
      WIL = hex('#4a6688'),
      LETD = hex('#4e6a3a');
    const willow = (c, x0, x1, b) => {
      c.row(b - 3, x0 + 2, x1 - 2, hex('#eeeade'));
      for (let x = x0; x <= x1; x++) c.set(x, b - 2, x % 3 === 0 ? WIL : x % 3 === 1 ? WHITE : hex('#8aa0b8')); // the blue pattern on the rim
      c.row(b - 1, x0 + 1, x1 - 1, hex('#b8b4a8'));
      c.row(b, x0 + 6, x1 - 6, hex('#8c887e'));
      c.set(x0, b - 2, WHITE);
      c.set(x1, b - 2, hex('#b8b4a8'));
    };
    const feather = (c, x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) c.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, i % 3 === 0 ? FE.dd : i % 3 === 1 ? FE.l : FE.m); // barred
    };
    const grapes = (c, pts) =>
      pts.forEach(([x, y], i) => {
        c.rect(x, y, x + 1, y + 1, i % 2 ? GRAPE.m : GRAPE.l);
        c.set(x, y, GRAPE.hi);
        c.set(x + 1, y + 1, GRAPE.dd);
      });
    const carver = (c, x, y, top) => {
      c.col(x - 1, y - 2, y, SIL.l); // a carving fork stuck in
      c.col(x + 1, y - 2, y, SIL.m);
      c.row(y - 3, x - 1, x + 1, SIL.l);
      c.col(x, y - 5, y - 4, SIL.m);
      c.rect(x - 1, top, x + 1, y - 6, BLK.m);
      c.col(x - 1, top, y - 6, BLK.l);
      c.row(y - 6, x - 1, x + 1, BR.m);
      c.set(x - 1, top, BLK.hi);
    };
    add('roast-pheasant-platter', {
      res: 3,
      w: 36,
      h: 21,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 24],
      su: [24, 24],
      f(c, used) {
        const b = c.h - 3;
        willow(c, 2, 33, b);
        feather(c, 9, b - 7, 2, b - 14); // its own tail feathers, fanned
        feather(c, 9, b - 8, 4, b - 16);
        feather(c, 10, b - 9, 8, b - 16);
        feather(c, 8, b - 6, 2, b - 9);
        glob(c, 8, b - 11, 22, b - 3, ROAST);
        dots(c, `11,${b - 9} 12,${b - 10} 13,${b - 10}`, ROAST.hi);
        dots(c, `13,${b - 7} 14,${b - 6} 15,${b - 6} 16,${b - 6} 17,${b - 7} 10,${b - 5} 12,${b - 4}`, ROAST.d); // the wing, trussed
        glob(c, 17, b - 8, 23, b - 3, ROAST); // a drumstick
        dots(c, `24,${b - 5} 25,${b - 5}`, IV.l);
        dots(c, `26,${b - 6} 26,${b - 4}`, IV.hi);
        if (!used) {
          grapes(c, [
            [28, b - 4],
            [30, b - 4],
            [29, b - 6],
            [31, b - 6],
            [27, b - 6],
            [30, b - 8],
          ]);
          dots(c, `29,${b - 9} 28,${b - 9}`, LETD);
          return;
        }
        c.rect(12, b - 10, 16, b - 8, hex('#e0c8a0')); // carved: the breast cut into
        c.row(b - 8, 12, 16, hex('#c0a078'));
        c.set(12, b - 10, ROAST.l);
        for (let i = 0; i < 3; i++) {
          const x = 26 + i * 2;
          c.rect(x, b - 6 + i, x + 3, b - 3, hex('#e0c8a0')); // slices laid out
          c.col(x, b - 6 + i, b - 3, ROAST.m);
          c.row(b - 6 + i, x, x + 3, hex('#eedcb8'));
        }
        grapes(c, [[31, b - 8]]);
        carver(c, 14, b - 10, 2);
      },
      s(c, used) {
        const b = c.h - 3;
        willow(c, 2, 21, b);
        feather(c, 9, b - 9, 4, b - 16); // feathers sticking up behind
        feather(c, 10, b - 10, 8, b - 16);
        feather(c, 12, b - 10, 13, b - 16);
        feather(c, 13, b - 9, 18, b - 15);
        glob(c, 5, b - 11, 18, b - 3, ROAST);
        dots(c, `8,${b - 9} 9,${b - 10} 10,${b - 10}`, ROAST.hi);
        glob(c, 3, b - 7, 8, b - 3, ROAST); // the legs, either side
        glob(c, 15, b - 7, 20, b - 3, ROAST);
        dots(c, `5,${b - 4} 17,${b - 4}`, IV.hi);
        c.oval(10, b - 6, 13, b - 4, ROAST.dd);
        dots(c, `11,${b - 5} 12,${b - 6}`, LETD); // a sprig of herb in it
        if (!used) return;
        c.rect(8, b - 10, 13, b - 9, hex('#e0c8a0'));
        c.row(b - 9, 8, 13, hex('#c0a078'));
        carver(c, 11, b - 10, 2);
      },
    });

    /** The dome and its ball knob: the knob's top at y, 15 rows in all, round x 3..26. */
    const cloche = (c, y) => {
      glob(c, 13, y, 16, y + 2, { hi: GLINT, l: SIL.hi, m: SIL.l, d: SIL.m, dd: SIL.d });
      for (let j = 0; j <= 12; j++) span(c, 14.5, y + 2 + j, 11.8 * Math.sqrt(1 - ((12 - j) / 13.4) ** 2), SL);
      over(c, 3, y + 9, 26, y + 10, SIL.d); // the room, bent round the dome
      over(c, 5, y + 9, 9, y + 9, SIL.m);
      over(c, 3, y + 11, 26, y + 12, SIL.m);
      over(c, 4, y + 13, 25, y + 13, SIL.d);
      over(c, 3, y + 14, 26, y + 14, SIL.dd);
      over(c, 3, y + 14, 12, y + 14, SIL.d);
      c.rect(8, y + 5, 10, y + 8, GLINT); // a window, reflected
      c.col(9, y + 5, y + 8, SIL.l);
      c.row(y + 6, 8, 10, SIL.l);
      c.set(7, y + 8, SIL.hi);
      dots(c, `14,${y + 6} 15,${y + 7} 16,${y + 8} 13,${y + 11} 14,${y + 12} 21,${y + 7} 22,${y + 8}`, SIL.d); // scratches
      dots(c, `18,${y + 10} 19,${y + 11} 19,${y + 9} 20,${y + 10}`, SIL.l); // a waiter's fingerprint
      c.set(19, y + 10, SIL.dd);
    };
    const plate = (c, b) => {
      c.row(b - 1, 2, 27, SIL.l);
      c.row(b - 1, 4, 11, SIL.hi);
      c.row(b, 5, 24, SIL.d);
      c.set(27, b - 1, SIL.d);
      dots(c, `8,${b} 9,${b}`, SIL.m);
    };
    add('silver-cloche-dome', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      u: [30, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          cloche(c, 2);
          return plate(c, b);
        }
        cloche(c, 2); // lifted
        c.poly(
          [
            [8, b - 2],
            [10, b - 5],
            [14, b - 6],
            [19, b - 5],
            [21, b - 2],
          ],
          hex('#2a2630'),
        ); // whatever is underneath
        dots(c, `11,${b - 5} 12,${b - 5} 10,${b - 4}`, hex('#4a4654'));
        dots(c, `18,${b - 3} 19,${b - 3} 17,${b - 2}`, C.night);
        plate(c, b);
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        dots(c, `12,${b - 8} 11,${b - 10} 12,${b - 12} 17,${b - 8} 18,${b - 10} 17,${b - 11} 14,${b - 9} 15,${b - 11}`, SOFT); // steam curling off it
        dots(c, `11,${b - 9} 13,${b - 11} 18,${b - 9} 16,${b - 12} 14,${b - 10}`, DIM);
      },
    });
  }

  return done();
};
