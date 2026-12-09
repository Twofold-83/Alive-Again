/* Ordinary: objects, part 3 — things of the washstand and the sickroom, smoker's things, things of prayer and of play,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, blend, dark, lite, canvas, rnd } = kit;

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
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col, ox = 0, oy = 0) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x + ox, y + oy, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** The edge of an oval only; keep(dx, dy) picks a part of it (dx, dy from its middle). */
  const ring = (c, x0, y0, x1, y1, col, keep) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2,
      inn = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (inn(x, y) && !(inn(x - 1, y) && inn(x + 1, y) && inn(x, y - 1) && inn(x, y + 1)) && (!keep || keep(x - cx, y - cy))) c.set(x, y, col);
  };
  /** A low round thing seen from a little above: the oval x0..x1, y0..y1 is its top, h the height of its wall. */
  const drum = (c, x0, y0, x1, y1, h, p, top) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let x = x0; x <= x1; x++) {
      const t = (x - cx) / rx,
        dy = ry * Math.sqrt(Math.max(0, 1 - t * t));
      for (let y = Math.ceil(cy); y <= Math.floor(cy + h + dy); y++) c.set(x, y, tone(p, t));
    }
    c.oval(x0, y0, x1, y1, top);
  };
  /** A strap or cord along the points, th thick: light on its upper (or left) edge, dark on the other. */
  const strap = (c, pts, th, p, upright) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n),
          y = Math.round(y0 + ((y1 - y0) * k) / n);
        for (let j = 0; j < th; j++) c.set(upright ? x + j : x, upright ? y : y + j, j === 0 && th > 1 ? p.l : j === th - 1 && th > 2 ? p.d : p.m);
      }
    }
  };
  const GL = { hi: hex('#e2ece8'), l: hex('#bcd0d0'), m: hex('#8fb0b6'), d: C.glass, dd: hex('#3f5a66') };
  /** A tumbler x0..x1 wide at the rim (y0), narrower by taper on each side at the foot (y1), filled from yl down. */
  const tumbler = (c, x0, x1, y0, y1, taper, yl, liq) => {
    for (let y = y0; y <= y1; y++) {
      const i = Math.round((taper * (y - y0)) / (y1 - y0)),
        a = x0 + i,
        z = x1 - i;
      for (let x = a + 1; x < z; x++) {
        const t = (x - (a + z) / 2) / ((z - a) / 2);
        c.set(x, y, y >= yl ? (y === yl ? liq.l : t > 0.45 ? liq.d : t < -0.5 ? liq.l : liq.m) : t > 0.45 ? GL.m : GL.l);
      }
      c.set(a, y, GL.hi);
      c.set(z, y, GL.d);
    }
    c.row(y0, x0, x1, GL.hi); // the rim
    c.row(y0 + 1, x0 + 2, x1 - 2, GL.m);
    c.row(y1, x0 + taper, x1 - taper, GL.d); // the thick foot
    c.row(y1 - 1, x0 + taper + 1, x1 - taper - 1, GL.hi);
    c.set(x1 - taper, y1 - 1, GL.d);
  };
  const SMOKE = C.ash,
    STEAM = blend(C.ash, C.white, 0.55);
  /** A thread of smoke or vapour rising from x, y (drawn after the outline, so it stays a thread). */
  const wisp = (c, x, y, n, col = SMOKE, th = 1) => {
    const sway = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0, -1, -1];
    for (let i = 0; i < n; i++) for (let t = 0; t < th; t++) c.set(x + sway[i % sway.length] + t, y - i, i >= n - 3 ? blend(col, C.stoneDark, 0.45) : col);
  };
  const BR = { hi: hex('#e0c878'), l: hex('#c4a450'), m: C.brass, d: hex('#735a26'), dd: hex('#4f3d1a') },
    BONE = { hi: hex('#ece6d0'), l: C.bone, m: hex('#c2b99c'), d: hex('#9c9378'), dd: hex('#766e58') },
    WHT = { hi: hex('#f0ece0'), l: hex('#e2ddd0'), m: hex('#cfcabb'), d: hex('#a9a595'), dd: hex('#868273') },
    GILT = hex('#a8883a');

  /* ---------- the washstand ---------- */
  {
    const LE = { hi: hex('#b58a5c'), l: hex('#96683f'), m: hex('#7a4f30'), d: hex('#5a3822'), dd: hex('#3c2416') },
      RD = { hi: hex('#d0685a'), l: hex('#b84a3e'), m: hex('#9a3028'), d: hex('#74221e'), dd: hex('#4e1616') },
      STL = P(C.steel);
    /** The collar: a red band standing in a ring, its top the oval x0..x1, y0..y1; the buckle at bx, the tag at tx. */
    const collar = (c, x0, y0, x1, y1, bx, tx, floor) => {
      drum(c, x0, y0, x1, y1, 3, RD, RD.m);
      ring(c, x0, y0, x1, y1, RD.l, (x, y) => y < 0);
      const hx0 = x0 + 2,
        hy0 = y0 + 1,
        hx1 = x1 - 2,
        hy1 = y1 - 1,
        hc = (hy0 + hy1) / 2;
      for (let y = hy0; y <= hy1; y++)
        for (let x = hx0; x <= hx1; x++)
          if (((x - (hx0 + hx1) / 2) / ((hx1 - hx0 + 1) / 2)) ** 2 + ((y - hc) / ((hy1 - hy0 + 1) / 2)) ** 2 <= 1) {
            if (y - hy0 < 3) c.set(x, y, y === hy0 ? RD.dd : RD.d);
            else if (floor) c.set(x, y, floor);
            else c.clear(x, y);
          }
      for (let x = x0 + 2; x <= x1 - 2; x += 2) if (Math.abs(x - bx) > 3 && c.get(x, y1 + 1)) c.set(x, y1 + 1, RD.hi); // stitches
      if (bx != null) {
        c.rect(bx - 2, y1, bx + 2, y1 + 3, BR.m); // the buckle
        c.row(y1, bx - 2, bx + 2, BR.hi);
        c.col(bx - 2, y1 + 1, y1 + 3, BR.l);
        c.col(bx + 2, y1 + 1, y1 + 3, BR.d);
        c.row(y1 + 3, bx - 1, bx + 2, BR.d);
        c.rect(bx - 1, y1 + 1, bx + 1, y1 + 2, RD.dd);
        c.row(y1 + 1, bx - 1, bx + 1, BR.l);
        dots(c, `${bx + 4},${y1 + 1} ${bx + 6},${y1 + 1}`, RD.dd); // the holes
      }
      if (tx != null) {
        c.set(tx, y1 + 2, STL.l);
        c.oval(tx - 1, y1 + 3, tx + 2, y1 + 6, BR.l); // the tag
        c.set(tx, y1 + 4, BR.hi);
        dots(c, `${tx + 1},${y1 + 6} ${tx + 2},${y1 + 5} ${tx + 2},${y1 + 4}`, BR.d);
      }
    };
    /** The lead coiled flat: its top the oval x0..x1, y0..y1. */
    const coil = (c, x0, y0, x1, y1, h) => {
      drum(c, x0, y0, x1, y1, h, LE, LE.m);
      ring(c, x0, y0 + 2, x1, y1 + 2, LE.dd, (x, y) => y > 1); // two turns, one on the other
      ring(c, x0, y0 + 1, x1, y1 + 1, LE.l, (x, y) => y > 1 && x < 0);
      ring(c, x0, y0, x1, y1, LE.l, (x, y) => y < 0 || x < -8);
      ring(c, x0 + 3, y0 + 1, x1 - 3, y1 - 1, LE.dd);
      ring(c, x0 + 4, y0 + 2, x1 - 4, y1 - 2, LE.l, (x, y) => y < 0 && x < 3);
      ring(c, x0 + 7, y0 + 3, x1 - 7, y1 - 3, LE.dd);
      c.oval(x0 + 10, y0 + 4, x1 - 10, y1 - 4, LE.dd);
    };
    add('dog-lead-leather', {
      res: 3,
      w: 33,
      h: 27,
      need: 'side used sideUsed',
      sw: 27,
      sh: 21,
      u: [51, 18],
      su: [21, 30],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          coil(c, 2, 12, 30, 21, 3);
          collar(c, 8, 3, 24, 11, 13, 20, LE.d);
          c.rect(27, 20, 30, 22, STL.m); // the clip at the end of the lead
          c.row(20, 27, 30, STL.hi);
          c.row(22, 27, 30, STL.d);
          c.set(29, 21, STL.dd);
          return;
        }
        c.oval(2, b - 7, 11, b, LE.m); // the hand loop
        ring(c, 2, b - 7, 11, b, LE.l, (x, y) => y < 0);
        ring(c, 2, b - 7, 11, b, LE.d, (x, y) => y > 1);
        c.oval(4, b - 5, 9, b - 2, LE.dd);
        c.clearRect(5, b - 4, 8, b - 3);
        strap(c, [[11, b - 4], [15, b - 2], [20, b - 2], [25, b - 5], [30, b - 6], [34, b - 4], [36, b - 3]], 3, LE);
        dots(c, `12,${b - 3} 16,${b - 1} 19,${b - 1} 23,${b - 3} 27,${b - 5} 31,${b - 5}`, LE.hi); // stitching
        collar(c, 36, 3, 48, 10, 41, 45, null);
        c.rect(34, b - 4, 37, b - 2, STL.m); // the clip
        c.row(b - 4, 34, 37, STL.hi);
        c.row(b - 2, 34, 37, STL.d);
        c.set(36, b - 3, STL.dd);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          coil(c, 2, 9, 24, 15, 3);
          collar(c, 7, 3, 19, 8, null, 15, LE.d);
          c.rect(7, 7, 9, 10, BR.m); // the buckle, seen from its end
          c.col(7, 7, 10, BR.hi);
          c.col(9, 8, 10, BR.d);
          return;
        }
        strap(c, [[10, 2], [12, 4]], 1, LE, true); // trailing away
        strap(c, [[12, 5], [9, 8], [8, 11]], 2, LE, true);
        strap(c, [[8, 12], [11, 15], [10, 18]], 3, LE, true);
        c.oval(9, 2, 13, 4, LE.m);
        c.set(11, 3, LE.dd);
        collar(c, 3, 17, 17, 24, 8, 13, null);
        c.rect(9, 16, 12, 18, STL.m);
        c.row(16, 9, 12, STL.hi);
        c.row(18, 9, 12, STL.d);
      },
    });

    const BADG = { tip: hex('#d6ccb4'), band: hex('#4a4038'), base: hex('#9a8a72'), dk: hex('#2e2824') },
      LATH = { hi: hex('#f4f4ec'), m: hex('#dcdfd8'), d: hex('#b4bab6') };
    /** The mug with the brush standing in it; cx its middle, ear: the handle shows to the right. */
    const shavingMug = (c, cx, used, ear) => {
      const b = c.h - 3,
        x0 = Math.ceil(cx - 5),
        x1 = Math.floor(cx + 5);
      lathe(c, cx, [[5, 1.5], [6, 2], [8, 2], [10, 1.5], [11, 2]], BONE); // the bone handle
      c.row(8, Math.ceil(cx - 2), Math.floor(cx + 2), BONE.d);
      c.row(5, Math.ceil(cx - 1.5), Math.floor(cx + 1.5), STL.l); // the ferrule
      for (let y = 2; y <= 4; y++) {
        const r = [2.5, 3, 2.5][y - 2];
        for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) c.set(x, y, y === 2 ? BADG.tip : y === 3 ? ((x + (cx | 0)) % 2 ? BADG.band : BADG.dk) : BADG.base);
      }
      c.set(Math.ceil(cx - 2.5), 2, hex('#ece6d4'));
      lathe(c, cx, [[b - 10, 5], [b - 9, 5], [b - 1, 4.6], [b, 4]], WHT); // the mug
      c.row(b - 10, x0, x1, WHT.hi);
      c.row(b - 10, x0 + 2, x1 - 2, WHT.dd); // its mouth
      c.row(b - 10, Math.ceil(cx - 2), Math.floor(cx + 2), BONE.d);
      for (let x = x0; x <= x1; x++) if ((x * 7) % 5 !== 1) c.set(x, b - 8, x > cx + 2 ? dark(GILT) : GILT); // the gilt line, worn
      c.row(b, x0 + 1, x1 - 1, WHT.dd);
      dots(c, `${x0 + 2},${b - 3} ${x0 + 3},${b - 3} ${x0 + 2},${b - 2}`, hex('#3e3a36')); // a chip, down to the iron-dark clay
      c.set(x0 + 3, b - 2, C.rust);
      c.set(x1 - 2, b - 9, hex('#3e3a36'));
      dots(c, `${x0 + 2},${b - 6} ${x0 + 2},${b - 5}`, WHT.hi);
      if (ear) {
        c.row(b - 8, x1 + 1, x1 + 3, WHT.l);
        c.col(x1 + 4, b - 7, b - 4, WHT.m);
        c.row(b - 3, x1 + 1, x1 + 3, WHT.d);
        c.set(x1 + 3, b - 7, WHT.m);
        c.set(x1 + 3, b - 4, WHT.d);
      } else c.col(Math.round(cx), b - 7, b - 3, WHT.d); // the ear, behind: only its shadow line
      if (!used) return;
      c.oval(Math.ceil(cx - 4), 2, Math.floor(cx + 4), 8, LATH.m); // lather
      c.oval(Math.ceil(cx - 3), 2, Math.floor(cx + 1), 5, LATH.hi);
      dots(c, `${Math.floor(cx + 3)},6 ${Math.floor(cx + 2)},7 ${Math.floor(cx + 1)},8 ${Math.floor(cx + 3)},5`, LATH.d);
      c.rect(x0 - 1, b - 11, x1 + 1, b - 10, LATH.m); // foam over the rim
      c.row(b - 12, x0 + 1, x1 - 2, LATH.hi);
      c.row(b - 11, x0, x1 - 3, LATH.hi);
      c.row(b - 9, x0 - 1, x0 + 2, LATH.m);
      c.rect(x0, b - 8, x0 + 1, b - 6, LATH.m); // and running down
      c.set(x0, b - 5, LATH.d);
      c.rect(x1 - 3, b - 9, x1 - 1, b - 8, LATH.m);
      c.set(x1 - 2, b - 7, LATH.d);
      dots(c, `${x1 + 1},${b - 10} ${x1},${b - 10} ${x1 - 1},${b - 8} ${x0 + 1},${b - 6}`, LATH.d);
    };
    add('shaving-mug-brush', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [21, 24],
      su: [18, 24],
      f: (c, used) => shavingMug(c, used ? 8.5 : 6.5, used, true),
      s: (c, used) => shavingMug(c, used ? 8.5 : 7, used, false),
    });

    const WD = { hi: hex('#a8744e'), l: hex('#7a4c34'), m: hex('#5a3626'), d: hex('#432619'), dd: hex('#2e1a12') },
      BRI = { l: hex('#a4a49c'), m: hex('#84847e'), d: hex('#5e5e5a') },
      HAIR = { l: hex('#6a554c'), m: hex('#3e302c'), d: hex('#2a2020') };
    add('hairbrush-wooden-back', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      u: [21, 27],
      su: [18, 27],
      f(c, used) {
        const b = c.h - 3,
          o = used ? 3 : 0;
        lathe(c, 7 + o, [[15, 2], [17, 1], [20, 1], [22, 2], [b - 1, 2], [b, 1]], WD); // the handle
        c.set(7 + o, b - 2, WD.dd);
        c.oval(2 + o, 2, 12 + o, 16, WD.m);
        ring(c, 2 + o, 2, 12 + o, 16, WD.l, (x, y) => x < 0 && y < 3);
        ring(c, 2 + o, 2, 12 + o, 16, WD.d, (x, y) => x > 0 && y > -3);
        if (!used) {
          ring(c, 4, 4, 10, 14, WD.l, (x, y) => x < 0 && y < 2); // the polish
          dots(c, '5,5 4,6 4,7 5,4', WD.hi);
          dots(c, '9,12 10,11 9,13 8,14', WD.d);
          dots(c, '6,9 7,11 8,7', WD.d); // the grain
          dots(c, '2,7 2,10 12,6 12,11 4,15', BRI.m); // bristles, just showing
          return;
        }
        c.oval(4 + o, 4, 10 + o, 14, BRI.d); // the bed of bristles
        for (let y = 4; y <= 14; y += 2) for (let x = 4 + o + ((y >> 1) & 1); x <= 10 + o; x += 2) if (c.get(x, y) === BRI.d) c.set(x, y, BRI.l);
        c.oval(6, 5, 16, 12, HAIR.m); // the nest of hair
        c.oval(3, 8, 10, 14, HAIR.m);
        c.oval(11, 9, 18, 13, HAIR.m);
        dots(c, '7,6 8,5 10,5 12,6 14,7 15,9 5,9 4,11 6,13 12,11 14,12 17,11 9,8 10,9 12,9', HAIR.l);
        dots(c, '9,7 11,8 13,10 7,10 8,12 6,11 15,11 10,11', HAIR.d);
        dots(c, '2,12 2,13 3,15 18,13 17,14 16,15', HAIR.m);
      },
      s(c, used) {
        const b = c.h - 3,
          o = used ? 6 : 0;
        c.rect(7 + o, 15, 8 + o, b, WD.m); // the handle, thin
        c.col(7 + o, 15, b, WD.l);
        c.set(8 + o, b, WD.d);
        c.rect(6 + o, 3, 9 + o, 15, WD.m); // the back
        c.rect(7 + o, 2, 9 + o, 16, WD.m);
        c.col(9 + o, 3, 15, WD.d);
        c.col(7 + o, 3, 14, WD.l);
        c.col(6 + o, 3, 15, WD.dd);
        dots(c, `${8 + o},4 ${8 + o},5`, WD.hi);
        for (let y = 3; y <= 15; y++) c.row(y, 2 + o + (y % 4 === 0 ? 1 : 0), 5 + o, y % 2 ? BRI.l : BRI.d); // the fringe of bristles
        if (!used) {
          dots(c, '2,5 2,9 2,13', BRI.m);
          return;
        }
        c.oval(2, 4, 9, 13, HAIR.m); // hair, and a lock of it hanging
        c.rect(3, 12, 5, 18, HAIR.m);
        c.rect(4, 18, 5, 22, HAIR.m);
        c.set(5, 23, HAIR.m);
        c.set(5, 24, HAIR.d);
        dots(c, '4,5 6,5 3,7 5,8 7,7 3,10 4,13 4,16 5,20 6,10', HAIR.l);
        dots(c, '5,6 4,9 6,11 3,14 4,19 7,9', HAIR.d);
      },
      after(c, view, used) {
        const H = hex('#2c2224');
        if (view === 'front') dots(c, '13,13 13,14 12,16 13,17 12,19 11,21 1,9 0,11', H);
        if (view === 'side') dots(c, '1,7 1,8 0,10 1,12 1,17 2,19', H);
        if (view === 'used') dots(c, '19,13 20,15 19,17 1,15 0,17 1,19', H);
        void used;
      },
    });

    const PK = { hi: hex('#ecc6cc'), l: hex('#dba6b0'), m: hex('#c98a98'), d: hex('#a36a7a'), dd: hex('#7e4e5e') },
      MIR = { hi: hex('#e4eee8'), l: hex('#c4d6d4'), m: hex('#a4bcc0'), d: hex('#84a0a8'), dk: hex('#52686e') },
      CRK = hex('#3a4a52');
    add('hand-mirror-pink-plastic', {
      res: 3,
      w: 21,
      h: 33,
      need: 'side used sideUsed',
      sw: 9,
      su: [15, 33],
      f(c, used) {
        const b = c.h - 3;
        lathe(c, 10, [[17, 1], [20, 1], [22, 2], [b - 2, 2], [b, 1]], PK); // the handle
        c.col(10, 22, b - 4, PK.d);
        c.col(9, 22, b - 4, PK.hi);
        c.set(10, b - 2, PK.dd);
        c.oval(2, 2, 18, 18, PK.m); // the frame
        ring(c, 2, 2, 18, 18, PK.hi, (x, y) => x + y < -4);
        ring(c, 2, 2, 18, 18, PK.d, (x, y) => x + y > 4);
        ring(c, 3, 3, 17, 17, PK.l, (x, y) => x + y < -3);
        ring(c, 4, 4, 16, 16, PK.dd);
        c.oval(5, 5, 15, 15, used ? MIR.dk : MIR.m); // the glass
        if (!used) {
          for (let y = 5; y <= 15; y++)
            for (let x = 5; x <= 15; x++)
              if (c.get(x, y) === MIR.m) {
                const k = x + y;
                if (k === 15 || k === 16 || k === 19) c.set(x, y, MIR.l);
                if (k > 24) c.set(x, y, MIR.d);
              }
          dots(c, '7,8 8,7 9,6 7,9', MIR.hi);
        } else {
          c.oval(7, 6, 13, 15, hex('#c9c6b4')); // a face, not quite ours
          c.row(15, 8, 12, MIR.dk);
          dots(c, '7,6 13,6 7,7 8,6 12,6', hex('#3c3440')); // hair
          dots(c, '8,9 9,9 12,10', hex('#2a2630')); // the eyes do not match
          dots(c, '12,9 11,10', hex('#8a8478'));
          dots(c, '10,11 10,12', hex('#a8a494'));
          c.row(13, 9, 12, hex('#5a3a40'));
          c.set(8, 13, hex('#5a3a40'));
          dots(c, '6,11 6,12 14,12', hex('#3c3440'));
        }
        dots(c, '6,9 7,10 8,10 9,11 10,10 11,9 12,10 13,11 14,13 13,12', used ? hex('#dfe8e4') : CRK); // the crack
        dots(c, used ? '11,8 12,8' : '10,11 11,12', used ? hex('#dfe8e4') : CRK);
        if (used) dots(c, '9,12 10,9', CRK);
      },
      s(c, used) {
        const b = c.h - 3,
          o = used ? 6 : 0;
        c.rect(3 + o, 3, 5 + o, 17, PK.m); // edge-on
        c.rect(4 + o, 2, 5 + o, 18, PK.m);
        c.col(3 + o, 4, 16, MIR.m);
        dots(c, `${3 + o},5 ${3 + o},6 ${3 + o},7`, MIR.hi);
        c.col(4 + o, 2, 18, PK.l);
        c.col(5 + o, 3, 17, PK.d);
        c.set(6 + o, 9, PK.d);
        c.set(6 + o, 10, PK.d);
        c.set(6 + o, 11, PK.d);
        c.rect(4 + o, 18, 5 + o, b, PK.m); // the handle
        c.rect(4 + o, 22, 6 + o, b - 1, PK.m);
        c.col(4 + o, 18, b, PK.l);
        c.col(6 + o, 22, b - 1, PK.d);
      },
      after(c, view) {
        if (view !== 'sideUsed') return;
        const G = hex('#f6f2d8');
        c.row(7, 2, 8, G); // a glint off the glass
        c.col(5, 4, 10, G);
        dots(c, '5,7 4,7 6,7 5,6 5,8', hex('#ffffff'));
        dots(c, '3,5 7,5 3,9 7,9', hex('#cfd8c8'));
      },
    });

    const GUM = { l: hex('#dc9ca2'), m: hex('#c47a82'), d: hex('#9a5562') },
      TTH = { l: hex('#ece6d0'), m: hex('#cfc8ae'), d: hex('#9c967e') },
      CLOUD = { l: hex('#c2d0c8'), m: hex('#a6b8b2'), d: hex('#869c9a') },
      FIZZ = { l: hex('#f0f2ea'), m: hex('#d8e0d8'), d: hex('#b4c2bc') };
    /** The teeth: a row of them between x0 and x1, the upper plate over the lower; the ends lifted in a grin. */
    const grin = (c, x0, x1, y, side) => {
      for (let x = x0; x <= x1; x++) {
        const e = side ? (x >= x1 - 2 ? -1 : 0) + (x >= x1 ? -1 : 0) : x <= x0 + 1 || x >= x1 - 1 ? -1 : 0,
          back = side && x > x1 - 5,
          k = (x - x0) % 2;
        c.set(x, y - 4 + e, GUM.l);
        c.set(x, y - 3 + e, GUM.m);
        c.set(x, y - 2 + e, back ? GUM.m : k ? TTH.m : TTH.l);
        c.set(x, y - 1 + e, back ? GUM.d : k ? TTH.m : TTH.l);
        c.set(x, y + e, hex('#4a3038')); // the line of the mouth
        c.set(x, y + 1 + e, back ? GUM.d : k ? TTH.m : TTH.l);
        c.set(x, y + 2 + e, back ? GUM.m : k ? TTH.d : TTH.m);
        c.set(x, y + 3 + e, GUM.m);
        c.set(x, y + 4 + e, GUM.d);
      }
      if (side) {
        c.set(x0, y - 4, null);
        c.rect(x0, y - 2, x0, y + 2, TTH.l);
        c.set(x0, y, hex('#4a3038'));
      }
    };
    const dentures = (c, used, side) => {
      const b = c.h - 3,
        y0 = b - 23,
        liq = used ? FIZZ : CLOUD;
      tumbler(c, 2, 21, y0, b, 2, y0 + 4, liq);
      if (side) grin(c, 6, 17, b - 7, true);
      else grin(c, 6, 17, b - 7, false);
      c.col(5, y0 + 6, y0 + 12, GL.hi); // the light on the glass
      c.col(5, y0 + 14, y0 + 15, GL.hi);
      c.col(18, y0 + 6, b - 4, used ? FIZZ.d : CLOUD.d);
      if (!used) {
        dots(c, `9,${b - 15} 14,${b - 18} 12,${b - 13} 16,${b - 14}`, GL.hi); // a few bubbles
        dots(c, `10,${b - 14} 15,${b - 17} 13,${b - 12}`, CLOUD.d);
        return;
      }
      const r = rnd(side ? 31 : 17);
      for (let y = y0 + 5; y <= b - 3; y++) for (let x = 5; x <= 18; x++) if (r() < 0.2) c.set(x, y, r() < 0.5 ? FIZZ.l : FIZZ.d);
      c.rect(3, y0 + 3, 20, y0 + 4, FIZZ.l); // a head of froth
      dots(c, `5,${y0 + 4} 9,${y0 + 4} 13,${y0 + 4} 17,${y0 + 4} 7,${y0 + 3} 15,${y0 + 3}`, FIZZ.d);
      for (const [x, y] of [[8, y0 - 4], [14, y0 - 9], [10, y0 - 14]]) {
        c.rect(x, y, x + 2, y + 2, FIZZ.m); // bubbles rising off it
        c.set(x, y, FIZZ.l);
        c.set(x + 1, y + 1, GL.m);
        c.set(x + 2, y + 2, FIZZ.d);
      }
      c.rect(8, b - 14, 10, b - 13, FIZZ.l); // what is left of the tablet
      c.row(b - 13, 8, 10, FIZZ.d);
    };
    add('dentures-in-glass', {
      res: 4,
      w: 24,
      h: 28,
      need: 'side used sideUsed',
      u: [24, 44],
      su: [24, 44],
      f: (c, used) => dentures(c, used, false),
      s: (c, used) => dentures(c, used, true),
    });
  }

  return done();
};
