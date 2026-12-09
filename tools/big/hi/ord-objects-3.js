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
      lathe(c, cx, [[8, 2], [9, 1.5], [10, 1.5], [11, 2]], BONE); // the bone handle
      c.row(7, Math.ceil(cx - 2), Math.floor(cx + 2), STL.l); // the ferrule
      c.set(Math.floor(cx + 2), 7, STL.d);
      for (let y = 2; y <= 6; y++) {
        const r = [2.5, 3.5, 3.5, 3, 2.5][y - 2];
        for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
          const k = (x + (cx | 0)) % 2;
          c.set(x, y, y === 2 ? BADG.tip : y === 3 ? (k ? BADG.tip : BADG.base) : y === 4 ? BADG.band : y === 5 ? (k ? BADG.band : BADG.dk) : BADG.base);
        }
      }
      c.set(Math.ceil(cx - 2.5), 2, hex('#ece6d4'));
      c.set(Math.ceil(cx - 3.5), 3, hex('#ece6d4'));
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
      after(c, view) {
        const H = hex('#2c2224');
        if (view === 'front') dots(c, '13,15 13,16 13,17 12,18 12,19 12,20 13,21 13,22 1,13 1,14 1,15 0,16 0,17 1,18 1,19', H);
        if (view === 'side') dots(c, '3,18 3,19 2,20 2,21 2,22 3,23', H);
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

  /* ---------- the sickroom ---------- */
  {
    const GEL = { l: hex('#c4e2d6'), m: hex('#9cc8bc'), d: hex('#74a498') },
      LAB = { l: hex('#c6c6c0'), m: hex('#aeaea8'), d: hex('#86868a') };
    const sanitiser = (c, used, side) => {
      const b = c.h - 3,
        cx = side ? 7 : 9.5,
        r = side ? 4 : 4.5,
        x0 = Math.ceil(cx - r),
        x1 = Math.floor(cx + r),
        d = used ? 2 : 0,
        yl = b - 10;
      for (let y = 10; y <= b; y++) {
        const i = y === 10 ? 2 : y === 11 || y === b ? 1 : 0;
        for (let x = x0 + i; x <= x1 - i; x++) {
          const t = (x - cx) / r;
          c.set(x, y, y > yl ? (t > 0.4 ? GEL.d : t < -0.45 ? GEL.l : GEL.m) : y === yl ? GEL.l : t > 0.4 ? GL.m : GL.l);
        }
        c.set(x0 + i, y, GL.hi);
        c.set(x1 - i, y, y > yl ? GEL.d : GL.d);
      }
      c.row(b, x0 + 1, x1 - 1, GEL.d);
      const tx = Math.round(cx + 1); // the tube down the middle
      c.col(tx, 10, yl - 1, GL.hi);
      c.col(tx, yl + 1, b - 2, GEL.l);
      c.col(x0 + 1, 12, yl - 1, GL.hi);
      dots(c, `${x0 + 2},${yl + 2} ${x1 - 2},${yl + 3} ${x0 + 3},${yl + 4}`, GL.hi); // bubbles held in the gel
      c.rect(x0 + 1, b - 5, x1 - 1, b - 1, LAB.m); // the blank label
      c.row(b - 5, x0 + 1, x1 - 1, LAB.l);
      c.row(b - 1, x0 + 1, x1 - 1, LAB.d);
      c.col(x1 - 1, b - 5, b - 1, LAB.d);
      c.set(x0 + 1, b - 1, GEL.d); // a corner lifting
      lathe(c, cx, [[8, 2.5], [9, 2.5]], WHT); // the collar
      c.row(9, Math.ceil(cx - 2.5), Math.floor(cx + 2.5), WHT.d);
      lathe(c, cx, [[4 + d, 1], [7, 1]], WHT); // the stem
      if (!side) {
        c.rect(6, 2 + d, 12, 3 + d, WHT.m); // the head, its nozzle to the left
        c.row(2 + d, 3, 12, WHT.hi);
        c.row(3 + d, 2, 12, WHT.m);
        c.row(3 + d, 7, 12, WHT.d);
        c.set(12, 2 + d, WHT.l);
        c.set(2, 4 + d, WHT.d);
        c.set(2, 3 + d, WHT.l);
        if (used) {
          c.rect(2, 7, 3, 8, GEL.m); // a blob of gel
          c.set(2, 7, GEL.l);
          c.set(3, 9, GEL.d);
          c.set(2, 9, GEL.m);
        }
        return;
      }
      c.rect(5, 2 + d, 9, 4 + d, WHT.m); // the head, its nozzle toward us
      c.row(2 + d, 5, 9, WHT.hi);
      c.row(4 + d, 5, 9, WHT.d);
      c.set(7, 3 + d, hex('#5a5a5e'));
      if (used) {
        c.rect(6, 6, 8, 8, GEL.m);
        c.set(6, 6, GEL.l);
        c.set(7, 6, GEL.l);
        c.row(8, 6, 8, GEL.d);
        c.set(7, 9, GEL.d);
      }
    };
    add('hand-sanitiser-pump', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      f: (c, used) => sanitiser(c, used, false),
      s: (c, used) => sanitiser(c, used, true),
    });

    const EN = { hi: hex('#f2f2ea'), l: hex('#e0e2dc'), m: hex('#c8ccc8'), d: hex('#a0a6a8'), dd: hex('#7a8086') },
      EB = { l: hex('#6484b8'), m: hex('#3a5a94'), d: hex('#2a4270') },
      SLOP = { l: hex('#8a8048'), m: hex('#5a5230'), d: hex('#3a3422') };
    const pot = (c, cx, used, ear) => {
      const b = c.h - 3,
        x0 = Math.ceil(cx - 9.5),
        x1 = Math.floor(cx + 9.5);
      lathe(c, cx, [[b - 10, 9.5], [b - 9, 8.5], [b - 8, 9], [b - 6, 9.5], [b - 4, 9.5], [b - 2, 7.5], [b - 1, 6], [b, 6]], EN);
      c.row(b - 10, x0, x1, EB.m); // the blue rim
      c.row(b - 10, x0 + 1, x0 + 5, EB.l);
      c.row(b - 10, x1 - 3, x1, EB.d);
      c.row(b, Math.ceil(cx - 6), Math.floor(cx + 6), EN.dd);
      c.row(b - 9, x0 + 2, x1 - 2, EN.d); // the shadow under the rim
      dots(c, `${x0 + 3},${b - 7} ${x0 + 3},${b - 6} ${x0 + 3},${b - 5} ${x0 + 4},${b - 8}`, EN.hi); // the shine of the enamel
      dots(c, `${x0 + 6},${b - 5} ${x0 + 7},${b - 5} ${x0 + 6},${b - 4} ${x1 - 5},${b - 7} ${x1 - 4},${b - 2}`, C.rust); // rust where it has chipped
      dots(c, `${x0 + 7},${b - 4} ${x1 - 5},${b - 6} ${x1 - 5},${b - 2}`, hex('#3a2a24'));
      c.set(x0 + 8, b - 5, hex('#a86a3a'));
      c.set(x0 + 9, b - 10, C.rust);
      if (ear)
        art(c, x1 + 1, b - 9, ['hhhhh.', '....lm', '.....m', '.....d', '....md', 'mmmmd.', 'd.....'], { h: EN.hi, l: EN.l, m: EN.m, d: EN.d });
      else {
        c.col(Math.round(cx) + 1, b - 8, b - 4, EN.d); // the handle, behind: only the line of it
        c.col(Math.round(cx), b - 8, b - 4, EN.l);
      }
      if (!used) {
        lathe(c, cx, [[b - 14, 4.5], [b - 13, 7], [b - 11, 9]], EN); // the lid
        c.row(b - 11, x0, x1, EN.d);
        c.row(b - 11, x0 + 1, x0 + 6, EN.m);
        lathe(c, cx, [[b - 16, 1.5], [b - 15, 1.5]], { hi: EB.l, l: EB.l, m: EB.m, d: EB.d, dd: EB.d }); // its knob
        dots(c, `${x0 + 5},${b - 13} ${x0 + 6},${b - 13} ${x0 + 4},${b - 12}`, EN.hi);
        c.set(x1 - 6, b - 13, C.rust);
        c.set(x1 - 5, b - 13, hex('#3a2a24'));
        return;
      }
      c.oval(x0, b - 13, x1, b - 8, EB.m); // open: the rim, and what is in it
      ring(c, x0, b - 13, x1, b - 8, EB.l, (x, y) => y < 0 && x < 2);
      ring(c, x0, b - 13, x1, b - 8, EB.d, (x, y) => y > 0 && x > 3);
      c.oval(x0 + 1, b - 12, x1 - 1, b - 9, EN.dd);
      c.row(b - 12, x0 + 5, x1 - 5, EN.d);
      c.oval(x0 + 2, b - 11, x1 - 2, b - 9, SLOP.m);
      c.row(b - 11, x0 + 4, x1 - 4, SLOP.d);
      dots(c, `${x0 + 5},${b - 10} ${x0 + 6},${b - 10} ${x0 + 7},${b - 9} ${x1 - 6},${b - 10}`, SLOP.l);
    };
    /** A fly over it (drawn after the outline: it is only a speck). */
    const fly = (c, view, used) => {
      if (!used) return;
      const fx = 15,
        fy = c.h - 23;
      c.rect(fx, fy, fx + 1, fy + 1, hex('#1a1820'));
      c.set(fx + 2, fy + 1, hex('#1a1820'));
      dots(c, `${fx - 1},${fy - 1} ${fx + 2},${fy - 1} ${fx - 2},${fy - 1} ${fx + 3},${fy - 2}`, hex('#c4d0d0'));
      dots(c, `${fx + 4},${fy + 4} ${fx + 5},${fy + 6} ${fx + 3},${fy + 7}`, hex('#3a3440')); // the way it came
    };
    add('chamber-pot-enamel', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 24,
      u: [30, 30],
      su: [24, 30],
      f: (c, used) => pot(c, 11.5, used, true),
      s: (c, used) => pot(c, 11.5, used, false),
      after: fly,
    });

    const LC = { hi: hex('#9a7460'), l: hex('#74503e'), m: hex('#56382c'), d: hex('#3e2820'), dd: hex('#2a1a16') },
      VV = { hi: hex('#b0a0c4'), l: hex('#9484ac'), m: hex('#786890'), d: hex('#5c4e72'), dd: hex('#423850') },
      EYE = { hi: hex('#ffffff'), l: hex('#ecece4'), m: hex('#d2d6d2'), d: hex('#a8b0b4') },
      IRIS = { l: hex('#a4c8dc'), m: hex('#74a4c4'), d: hex('#48789c') };
    /** The glass eye, its white x0..x0+7 wide and y0..y0+6 high; the iris moved by ix, iy from the middle. */
    const eye = (c, x0, y0, ix, iy) => {
      c.oval(x0, y0, x0 + 7, y0 + 6, EYE.m);
      c.oval(x0, y0, x0 + 5, y0 + 4, EYE.l);
      ring(c, x0, y0, x0 + 7, y0 + 6, EYE.d, (x, y) => x + y > 2);
      c.oval(x0 + 2 + ix, y0 + 1 + iy, x0 + 5 + ix, y0 + 4 + iy, IRIS.m);
      ring(c, x0 + 2 + ix, y0 + 1 + iy, x0 + 5 + ix, y0 + 4 + iy, IRIS.d);
      c.rect(x0 + 3 + ix, y0 + 2 + iy, x0 + 4 + ix, y0 + 3 + iy, hex('#1a1820'));
      c.set(x0 + 3 + ix, y0 + 2 + iy, EYE.hi);
      c.set(x0 + 2 + ix, y0 + 2 + iy, IRIS.l);
      c.set(x0 + 6, y0 + 4, hex('#b88a8a')); // a painted vein
    };
    add('glass-eye-in-case', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [28, 28],
      su: [24, 28],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          drum(c, 2, 6, 25, 15, 6, LC, LC.m);
          ring(c, 2, 6, 25, 15, LC.l, (x, y) => y < 0 || x < -9);
          ring(c, 4, 7, 23, 14, LC.d); // a tooled line round the lid
          ring(c, 5, 8, 22, 13, LC.l, (x, y) => y < 0 && x < 2);
          dots(c, '8,9 9,9 10,8 11,8 7,10', LC.hi); // the shine of old leather
          dots(c, '17,12 18,12 15,13 19,10', LC.d);
          ring(c, 2, 9, 25, 18, LC.dd, (x, y) => y > 1); // where the lid meets the box
          ring(c, 2, 10, 25, 19, LC.l, (x, y) => y > 1 && x < -2);
          c.rect(13, 17, 14, 19, BR.m); // the catch
          c.row(17, 13, 14, BR.hi);
          c.set(14, 19, BR.d);
          dots(c, '4,16 21,19 9,20', LC.hi); // scuffs
          return;
        }
        c.oval(2, 2, 25, 15, LC.m); // the lid thrown back
        ring(c, 2, 2, 25, 15, LC.l, (x, y) => y < 0);
        c.oval(4, 3, 23, 14, VV.d);
        ring(c, 4, 3, 23, 14, VV.dd, (x, y) => y < 0);
        dots(c, '9,6 10,5 11,5 12,5 17,7 18,8', VV.m);
        drum(c, 2, b - 12, 25, b - 3, 3, LC, LC.m); // the box
        ring(c, 2, b - 12, 25, b - 3, LC.l, (x, y) => y > 0 && x < 0);
        c.oval(3, b - 11, 24, b - 4, VV.m); // the velvet
        ring(c, 3, b - 11, 24, b - 4, VV.dd, (x, y) => y < 0);
        ring(c, 4, b - 10, 23, b - 5, VV.d, (x, y) => y < 0);
        ring(c, 4, b - 10, 23, b - 5, VV.l, (x, y) => y > 1);
        dots(c, `5,${b - 7} 6,${b - 6} 21,${b - 8} 20,${b - 6} 19,${b - 5}`, VV.hi); // faded where it has worn
        c.oval(9, b - 11, 18, b - 3, VV.dd); // the hollow it lies in
        eye(c, 10, b - 11, 0, 0);
        c.rect(13, b - 1, 14, b, BR.m);
        c.set(13, b - 1, BR.hi);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          drum(c, 2, 7, 21, 15, 6, LC, LC.m);
          ring(c, 2, 7, 21, 15, LC.l, (x, y) => y < 0 || x < -8);
          ring(c, 4, 8, 19, 14, LC.d);
          ring(c, 5, 9, 18, 13, LC.l, (x, y) => y < 0 && x < 2);
          dots(c, '7,10 8,9 9,9', LC.hi);
          ring(c, 2, 10, 21, 18, LC.dd, (x, y) => y > 1);
          ring(c, 2, 11, 21, 19, LC.l, (x, y) => y > 1 && x < -2);
          c.rect(20, 14, 21, 16, BR.m); // a hinge
          c.set(20, 14, BR.hi);
          c.set(2, 15, BR.m); // the catch, round the corner
          c.set(2, 16, BR.d);
          return;
        }
        c.rect(18, 4, 21, b - 6, LC.m); // the lid standing, seen from its edge
        c.rect(19, 3, 20, b - 5, LC.m);
        c.col(18, 5, b - 7, VV.d);
        c.col(19, 4, b - 6, LC.l);
        c.col(21, 5, b - 7, LC.dd);
        drum(c, 2, b - 12, 19, b - 3, 3, LC, LC.m);
        ring(c, 2, b - 12, 19, b - 3, LC.l, (x, y) => y > 0 && x < 0);
        c.oval(3, b - 11, 18, b - 4, VV.m);
        ring(c, 3, b - 11, 18, b - 4, VV.dd, (x, y) => y < 0);
        ring(c, 4, b - 10, 17, b - 5, VV.l, (x, y) => y > 1);
        dots(c, `5,${b - 7} 16,${b - 7} 15,${b - 5}`, VV.hi);
        c.oval(6, b - 11, 15, b - 3, VV.dd);
        eye(c, 7, b - 11, 0, 1); // turned toward us
      },
    });

    const GRN = { hi: hex('#a8d0a0'), l: hex('#6fa878'), m: hex('#4a8560'), d: hex('#346648'), dd: hex('#224832') },
      SIL = { hi: hex('#d0d2cc'), l: hex('#a8aaa6'), m: hex('#84868a'), d: hex('#5e6068'), dd: hex('#40424a') },
      SALT = { l: hex('#eef0e6'), m: hex('#d0d6cc'), d: hex('#a4b4a4') };
    /** The silver screw top, x0..x0+7 wide, y0..y0+4 high. */
    const screwTop = (c, x0, y0) => {
      c.rect(x0, y0 + 1, x0 + 7, y0 + 4, SIL.m);
      c.row(y0, x0 + 1, x0 + 6, SIL.l);
      c.row(y0, x0 + 2, x0 + 3, SIL.hi);
      for (let x = x0; x <= x0 + 7; x++) c.col(x, y0 + 2, y0 + 4, x % 2 ? SIL.d : x < x0 + 4 ? SIL.l : SIL.m); // the milled edge
      c.row(y0 + 1, x0, x0 + 7, SIL.l);
      c.set(x0 + 1, y0 + 1, SIL.hi);
      c.set(x0 + 7, y0 + 1, SIL.d);
      dots(c, `${x0 + 5},${y0 + 1} ${x0 + 6},${y0 + 3}`, SIL.dd); // tarnish
    };
    add('smelling-salts-bottle', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [28, 40],
      f(c, used) {
        const b = c.h - 3,
          T = b - 23;
        for (let y = T + 8; y <= b; y++) {
          const i = y === T + 8 ? 3 : y === T + 9 ? 2 : y === T + 10 || y === b ? 1 : 0; // cut shoulders
          for (let x = 3 + i; x <= 16 - i; x++) c.set(x, y, x <= 5 ? GRN.l : x <= 9 ? GRN.m : x <= 13 ? GRN.d : GRN.dd); // four facets
        }
        c.col(6, T + 10, b - 1, GRN.hi); // the edges of the facets catch the light
        c.col(10, T + 9, b - 1, GRN.l);
        c.col(14, T + 10, b - 1, GRN.m);
        c.col(3, T + 11, b - 1, GRN.m);
        dots(c, `4,${T + 12} 4,${T + 13} 4,${T + 14} 4,${T + 16}`, GRN.hi);
        c.row(b, 4, 15, GRN.dd);
        c.row(T + 8, 6, 13, GRN.l);
        for (let y = b - 8; y <= b - 1; y++) // the crystals
          for (let x = 4; x <= 15; x++) if ((x * 3 + y * 5) % 7 < (y > b - 6 ? 4 : 2) && x !== 6 && x !== 10 && x !== 14) c.set(x, y, x > 10 ? SALT.d : (x + y) % 3 ? SALT.m : SALT.l);
        c.rect(7, T + 5, 12, T + 7, GRN.m); // the neck
        c.col(7, T + 5, T + 7, GRN.l);
        c.col(12, T + 5, T + 7, GRN.dd);
        c.col(11, T + 5, T + 7, GRN.d);
        if (!used) {
          screwTop(c, 6, T);
          return;
        }
        c.row(T + 4, 7, 12, GRN.hi); // the open mouth, its thread
        c.row(T + 4, 8, 11, GRN.dd);
        c.row(T + 6, 7, 12, GRN.d);
        screwTop(c, 19, b - 4); // the top, set down beside it
      },
      after(c, view, used) {
        if (!used) return;
        wisp(c, 9, c.h - 24, 14, STEAM, 2); // a faint sharp vapour
        wisp(c, 12, c.h - 27, 8, STEAM);
      },
    });

    const PNK = { l: hex('#ecbcc0'), m: hex('#d896a2'), d: hex('#b47484') },
      HG = hex('#b8bcc0'),
      MERC = hex('#c23a30');
    const THERMO = {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [24, 24],
      su: [18, 24],
      f(c, used) {
        const b = c.h - 3,
          o = used ? 3 : 0;
        tumbler(c, 3 + o, 14 + o, b - 12, b, 1, b - 8, PNK);
        c.col(5 + o, b - 10, b - 4, GL.hi);
        if (!used) {
          for (let y = 2; y <= b - 2; y++) {
            const x = Math.round(12.4 - ((y - 2) * 6) / (b - 4)), // leaning in the glass
              wet = y > b - 8;
            c.set(x, y, wet ? hex('#f0d4d6') : hex('#f2f4ee'));
            c.set(x + 1, y, wet ? hex('#c8909c') : y % 3 === 0 ? hex('#6a7a80') : hex('#b4c4c6'));
          }
          dots(c, `6,${b - 2} 7,${b - 2} 6,${b - 3} 7,${b - 3}`, HG); // the bulb
          c.set(6, b - 3, hex('#e4e6e8'));
          c.set(12, 2, hex('#b4c4c6'));
          c.row(b - 12, 3, 14, GL.hi);
          return;
        }
        c.rect(5, 3, 21, 5, hex('#c4d2d0')); // lifted out and held level
        c.row(3, 5, 21, hex('#f2f4ee'));
        c.row(4, 5, 17, MERC); // the mercury, high
        c.row(4, 18, 20, hex('#dfe6e2'));
        for (let x = 6; x <= 20; x += 2) c.set(x, 5, hex('#6a7a80'));
        c.set(14, 5, MERC); // the mark it should not pass
        c.rect(2, 3, 4, 5, HG);
        c.set(2, 3, hex('#e4e6e8'));
        c.set(3, 3, hex('#e4e6e8'));
        c.row(5, 2, 4, hex('#84888e'));
        dots(c, `4,7 4,8`, PNK.m); // a drop of the pink still on it
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) return THERMO.f(c, false);
        tumbler(c, 3, 14, b - 12, b, 1, b - 8, PNK);
        c.col(5, b - 10, b - 4, GL.hi);
        c.oval(7, 2, 10, 5, hex('#c4d2d0')); // lifted, seen from its end
        c.set(8, 3, hex('#f2f4ee'));
        c.set(9, 4, MERC);
        c.set(8, 4, hex('#dfe6e2'));
        c.set(9, 3, hex('#dfe6e2'));
        dots(c, `8,7 8,8`, PNK.m);
      },
    };
    add('thermometer-in-glass', THERMO);

    const PGR = { hi: hex('#dcead4'), l: hex('#c2d8bc'), m: hex('#a8c4a4'), d: hex('#86a486'), dd: hex('#688468') },
      TB1 = { l: hex('#86a4c0'), m: hex('#5a7a9c'), d: hex('#405a78') },
      TB2 = { l: hex('#cc9090'), m: hex('#a86868'), d: hex('#804c50') },
      BRS = { l: hex('#ece8d8'), m: hex('#cfc8b0'), d: hex('#a09a84') };
    /** A toothbrush from its foot x0, y0 up to x1, y1; its splayed bristles to the side dir (0: toward us). */
    const toothbrush = (c, x0, y0, x1, y1, p, dir, wet) => {
      for (let y = y0; y >= y1; y--) {
        const x = Math.round(x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1));
        c.set(x, y, p.l);
        c.set(x + 1, y, y % 5 === 0 ? p.d : p.m);
        if (y < y1 + 5) {
          const k = y - y1; // the head
          if (dir) {
            const a = dir > 0 ? x + 2 : x - 1;
            c.set(a, y, k % 2 ? BRS.d : BRS.m);
            c.set(a + dir, y + (k === 0 ? -1 : k === 4 ? 1 : 0), k % 2 ? BRS.m : BRS.l); // the end tufts bent outward
            if (wet && k === 2) c.set(a + dir, y, hex('#f8fcf8'));
          } else {
            c.rect(x - 1, y, x + 2, y, k % 2 ? BRS.m : BRS.l);
            c.set(x - 1 - (k === 0 || k === 4 ? 1 : 0), y, BRS.d);
            c.set(x + 2 + (k === 0 || k === 4 ? 1 : 0), y, BRS.d);
            if (wet && k === 1) c.set(x, y, hex('#f8fcf8'));
          }
        }
      }
      c.set(x1, y1 - 1, p.m);
      c.set(x1 + 1, y1 - 1, p.d);
    };
    const beaker = (c) => {
      const b = c.h - 3;
      lathe(c, 8.5, [[b - 9, 5], [b, 4]], PGR);
      c.row(b - 9, 4, 13, PGR.hi);
      c.row(b - 9, 6, 11, PGR.dd);
      c.row(b - 7, 5, 12, PGR.d); // moulded rings
      c.row(b - 6, 5, 9, PGR.hi);
      c.row(b - 2, 5, 12, PGR.d);
      c.row(b, 5, 12, PGR.dd);
      dots(c, `6,${b - 8} 6,${b - 5} 6,${b - 4} 7,${b - 8}`, hex('#eef0e8')); // dried toothpaste
      c.set(11, b - 4, PGR.dd);
      c.set(10, b - 3, PGR.d);
    };
    add('tooth-mug-two-brushes', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      f(c, used) {
        const b = c.h - 3;
        toothbrush(c, 7, b - 9, 4, 3, TB1, -1, used);
        if (!used) toothbrush(c, 9, b - 9, 12, 3, TB2, 1);
        beaker(c);
        if (used) dots(c, `3,10 3,11`, hex('#a8c8d8')); // a drop falling from it
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) toothbrush(c, 9, b - 9, 10, 6, TB2, 0);
        toothbrush(c, 8, b - 9, 7, 3, TB1, 0, used);
        beaker(c);
        if (used) dots(c, `7,9 7,10`, hex('#a8c8d8'));
      },
    });
  }

  /* ---------- mending, and the smoker's things ---------- */
  {
    const WOOL = { hi: hex('#b6b6b2'), l: hex('#9c9c9a'), m: hex('#828280'), d: hex('#666668'), dd: hex('#4a4a52') },
      WDL = { hi: hex('#d8b888'), l: hex('#c09a68'), m: hex('#a47e50'), d: hex('#7e5c38'), dd: hex('#5a4028') },
      YARN = { l: hex('#d47a62'), m: hex('#aa4a3a'), d: hex('#7a3028') },
      NEEDLE = hex('#c8ccd0');
    add('darning-mushroom-sock', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      u: [30, 30],
      f(c, used) {
        const b = c.h - 3,
          cx = 10;
        lathe(c, cx + 1, [[14, 1.5], [b - 5, 1.5], [b - 4, 2.5], [b - 3, 1.5], [b - 2, 3.5], [b, 3.5]], WDL); // the handle
        c.row(b, 8, 14, WDL.dd);
        c.row(b - 2, 8, 12, WDL.hi);
        c.poly([[5, 13], [11, 13], [10, 18], [9, b - 7], [8, b - 3], [3, b - 3], [3, 20], [4, 15]], WOOL.m); // the leg of the sock, hanging
        c.col(3, 19, b - 3, WOOL.l);
        dots(c, `4,16 4,17 4,18 5,14`, WOOL.l);
        c.line(6, 14, 5, b - 7, WOOL.d); // folds
        c.line(9, 14, 7, b - 7, WOOL.dd);
        c.line(10, 14, 9, b - 8, WOOL.d);
        for (let x = 3; x <= 8; x++) c.col(x, b - 6, b - 3, x % 2 ? WOOL.l : WOOL.dd); // the ribbed cuff
        c.row(b - 7, 3, 9, WOOL.dd);
        const R = [4, 5.5, 6.5, 7, 7, 7, 7, 6.5, 5.5, 3.5];
        R.forEach((r, i) => span(c, cx, 3 + i, r, WOOL)); // the dome, the heel stretched over it
        for (let y = 4; y <= 10; y += 2) for (let x = 4; x <= 16; x += 2) if (c.get(x, y)) c.set(x, y, x < 8 ? WOOL.hi : x > 12 ? WOOL.dd : WOOL.l); // the knit
        c.row(12, 7, 13, WOOL.dd); // gathered under it
        dots(c, `8,13 10,13 6,13`, WOOL.dd);
        c.oval(9, 5, 13, 9, WOOL.dd); // the hole in the heel, the wood showing
        c.oval(10, 6, 12, 8, WDL.m);
        c.set(10, 6, WDL.l);
        dots(c, `9,5 13,5 9,9 13,9 8,7 14,7`, WOOL.hi); // frayed ends
        if (!used) {
          c.line(13, 9, 17, 4, NEEDLE); // the needle, stuck in
          c.set(17, 4, hex('#8b8e98'));
          dots(c, `14,9 15,10 15,11 14,12 13,12`, YARN.m); // its thread
          dots(c, `15,10 14,12`, YARN.l);
          return;
        }
        for (let x = 9; x <= 13; x++) for (let y = 7; y <= 9; y++) c.set(x, y, (x + y) % 2 ? YARN.m : YARN.l); // half a darn, woven
        dots(c, `10,5 12,5 10,6 12,6`, YARN.d); // the warp, waiting
        c.set(14, 6, YARN.m);
        c.line(24, 4, 27, 2, NEEDLE); // the needle drawn out
        c.set(27, 2, hex('#8b8e98'));
      },
      after(c, view, used) {
        if (used) c.line(15, 6, 23, 4, YARN.l); // the thread pulled tight
      },
    });

    const SH = { hi: hex('#74747e'), l: hex('#4a4a54'), m: hex('#32323a'), d: hex('#26262c'), dd: hex('#1a1a20') },
      SOLE = { l: hex('#6a5644'), m: hex('#463830'), d: hex('#2e2622') };
    /** The shoe horn face on: cx its middle, from its hole end y0 down to its tongue y1. */
    const horn = (c, cx, y0, y1) => {
      const n = y1 - y0,
        a = y0 + Math.round(n * 0.42),
        m = y0 + Math.round(n * 0.7);
      lathe(c, cx, [[y0, 1], [y0 + 1, 2], [y0 + 4, 2], [y0 + 6, 1], [a, 1], [m, 3.5], [y1 - 3, 4.5], [y1 - 1, 4], [y1, 3]], BR);
      c.rect(cx, y0 + 2, cx, y0 + 3, BR.dd); // the hole to hang it by
      c.set(cx - 1, y0 + 2, BR.hi);
      c.col(cx - 1, y0 + 6, a + 2, BR.hi); // worn bright where it is held
      c.col(cx, y0 + 8, a - 2, BR.l);
      for (let y = a + 4; y <= y1 - 2; y++) {
        const r = Math.min(3, Math.round(((y - a) / (y1 - a)) * 4)); // the hollow of the tongue
        c.set(cx - r + 1, y, BR.d);
        c.set(cx + r - 1, y, BR.hi);
      }
      dots(c, `${cx},${m + 2} ${cx + 1},${y1 - 5}`, BR.d); // scratches
      c.row(y1, cx - 2, cx + 2, BR.d);
    };
    /** The shoe horn from its edge: a thin curved line between y0 and y1, its top at x. */
    const hornEdge = (c, x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        const k = (y - y0) / (y1 - y0),
          xx = x - Math.round(2.4 * Math.sin(Math.PI * Math.min(1, k * 1.15)));
        c.set(xx, y, k < 0.45 ? BR.hi : BR.l);
        c.set(xx + 1, y, BR.d);
      }
    };
    add('shoe-horn-brass', {
      res: 3,
      w: 15,
      h: 36,
      need: 'side used sideUsed',
      sw: 12,
      u: [21, 39],
      su: [33, 39],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return horn(c, 7, 2, b);
        c.oval(4, b - 15, 16, b - 10, hex('#5a4634')); // the mouth of the shoe, seen from behind the heel
        c.oval(5, b - 14, 15, b - 11, hex('#3a2c22'));
        horn(c, 10, 2, b - 6);
        lathe(c, 10, [[b - 12, 6], [b - 11, 6.5], [b - 9, 7], [b - 4, 7], [b - 3, 6.5]], SH); // the back of an old black shoe
        c.row(b - 12, 5, 15, SH.l);
        c.row(b - 12, 6, 9, SH.hi);
        c.col(10, b - 11, b - 3, SH.dd); // its back seam
        c.col(9, b - 10, b - 6, SH.l);
        dots(c, `5,${b - 8} 5,${b - 7} 6,${b - 9}`, SH.hi);
        dots(c, `13,${b - 6} 14,${b - 7} 7,${b - 4} 12,${b - 9}`, hex('#5a5a62')); // scuffs
        c.rect(5, b - 2, 15, b, SOLE.m); // the heel, worn down on one side
        c.row(b - 2, 4, 16, SOLE.l);
        c.row(b, 5, 15, SOLE.d);
        c.col(15, b - 1, b, SOLE.d);
        c.clearRect(13, b, 15, b);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) return hornEdge(c, 6, 2, b);
        hornEdge(c, 28, 2, b - 9);
        c.poly([[3, b - 2], [2, b - 5], [4, b - 8], [9, b - 10], [15, b - 12], [18, b - 15], [29, b - 16], [30, b - 10], [30, b - 3], [22, b - 3], [15, b - 2]], SH.m);
        c.line(2, b - 5, 4, b - 8, SH.l); // the toe
        c.line(4, b - 8, 9, b - 10, SH.l);
        c.line(9, b - 10, 15, b - 12, SH.l);
        dots(c, `4,${b - 6} 5,${b - 7} 6,${b - 8} 7,${b - 8}`, SH.hi);
        c.line(10, b - 9, 9, b - 3, SH.dd); // the toe cap
        c.row(b - 16, 19, 29, SH.l); // the mouth
        c.row(b - 15, 20, 28, hex('#5a4634'));
        c.line(18, b - 15, 15, b - 12, SH.hi);
        dots(c, `14,${b - 10} 16,${b - 11} 13,${b - 8} 15,${b - 9} 12,${b - 6} 14,${b - 7}`, hex('#8a8a92')); // eyelets, the lace long gone
        c.line(25, b - 15, 24, b - 3, SH.dd); // the counter
        c.col(30, b - 12, b - 3, SH.d);
        dots(c, `27,${b - 8} 28,${b - 6} 20,${b - 5} 6,${b - 4}`, hex('#5a5a62'));
        c.rect(3, b - 3, 30, b - 2, SH.d);
        c.rect(2, b - 1, 14, b, SOLE.m); // sole and heel
        c.rect(15, b - 2, 22, b - 1, SOLE.m);
        c.rect(23, b - 2, 30, b, SOLE.m);
        c.row(b - 1, 2, 14, SOLE.l);
        c.row(b - 2, 15, 30, SOLE.l);
        c.row(b, 23, 30, SOLE.d);
        c.row(b, 3, 14, SOLE.d);
      },
    });

    const ASH = { hi: hex('#c4c0b8'), l: hex('#a8a49c'), m: C.ash, d: hex('#6a6866'), dd: hex('#4a4848') },
      CIG = { l: hex('#ece8d8'), m: hex('#cfcab8'), d: hex('#a8a290') },
      FILT = { l: hex('#d0a060'), m: hex('#b08040'), d: hex('#86602c') },
      CHAR = hex('#2a2424'),
      LIP = hex('#b02c40');
    add('ashtray-glass-full', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      u: [27, 30],
      f(c, used) {
        const b = c.h - 3,
          GP = { hi: GL.hi, l: GL.l, m: GL.m, d: GL.d, dd: GL.dd };
        drum(c, 2, b - 10, 24, b - 5, 5, GP, GL.l);
        for (let y = b - 7; y <= b; y++)
          for (let x = 2; x <= 24; x++)
            if (c.get(x, y) && ((x - 13) / 11.5) ** 2 + ((y - (b - 7.5)) / 3) ** 2 > 1) {
              if (x % 4 === 1) c.set(x, y, x < 14 ? GL.hi : GL.l); // the cuts in the glass
              if (x % 4 === 3) c.set(x, y, x < 14 ? GL.d : GL.dd);
            }
        ring(c, 2, b - 7, 24, b - 2, GL.m, (x, y) => y > 1.5); // the heavy foot
        ring(c, 2, b - 10, 24, b - 5, GL.hi);
        c.oval(4, b - 9, 22, b - 6, ASH.d);
        c.oval(5, b - 12, 21, b - 6, ASH.m); // ash, heaped
        c.oval(7, b - 12, 17, b - 9, ASH.l);
        dots(c, `9,${b - 11} 10,${b - 12} 13,${b - 11} 6,${b - 8} 12,${b - 9}`, ASH.hi);
        dots(c, `8,${b - 8} 15,${b - 8} 19,${b - 9} 11,${b - 7} 17,${b - 7} 14,${b - 10} 20,${b - 7}`, ASH.dd);
        ring(c, 2, b - 10, 24, b - 5, GL.hi, (x, y) => y > 0);
        ring(c, 3, b - 10, 23, b - 6, GL.l, (x, y) => y > 1);
        dots(c, `8,${b - 5} 9,${b - 5} 17,${b - 5} 18,${b - 5}`, GL.dd); // the rests cut in the rim
        c.rect(8, b - 13, 13, b - 12, CIG.l); // a stub lying
        c.row(b - 12, 8, 13, CIG.d);
        c.rect(8, b - 13, 9, b - 12, FILT.m);
        c.set(8, b - 13, FILT.l);
        c.set(13, b - 12, CHAR);
        c.set(14, b - 12, ASH.dd);
        c.rect(16, b - 14, 17, b - 10, CIG.l); // one stubbed out upright, lipstick on it
        c.col(17, b - 14, b - 10, CIG.d);
        c.rect(16, b - 14, 17, b - 13, FILT.m);
        c.row(b - 12, 16, 17, LIP);
        c.set(16, b - 14, FILT.l);
        c.row(b - 9, 15, 18, CHAR);
        c.line(3, b - 11, 7, b - 8, CIG.l); // and one on the rim
        c.line(3, b - 10, 7, b - 7, CIG.d);
        dots(c, `3,${b - 11} 3,${b - 10} 4,${b - 10}`, FILT.m);
        c.set(8, b - 7, used ? C.flame : CHAR);
        if (used) c.set(7, b - 7, C.flameLight);
        c.rect(19, b - 10, 21, b - 9, CIG.m); // a crushed one
        c.set(21, b - 10, FILT.m);
        c.set(19, b - 9, CHAR);
      },
      after(c, view, used) {
        if (used) wisp(c, 8, c.h - 12, 15, SMOKE);
      },
    });

    const PR = { hi: hex('#c46e60'), l: hex('#a8524a'), m: hex('#8a3a36'), d: hex('#6a2a2a'), dd: hex('#4a1c1e') },
      WB = { l: hex('#dcd8c8'), m: hex('#c0bcac'), d: hex('#9a9688') },
      FOIL = { l: hex('#d4d8d8'), m: hex('#a8aeb0'), d: hex('#787e84') };
    /** One bent cigarette poking up from x, y. */
    const bentCig = (c, x, y) => {
      c.rect(x, y - 5, x + 2, y, CIG.l);
      c.col(x + 2, y - 5, y, CIG.d);
      c.rect(x + 1, y - 8, x + 3, y - 6, CIG.l); // the bend in it
      c.col(x + 3, y - 8, y - 6, CIG.d);
      c.rect(x + 2, y - 10, x + 4, y - 9, CIG.l);
      c.col(x + 4, y - 10, y - 9, CIG.d);
      c.row(y - 11, x + 2, x + 4, hex('#8a6a40')); // tobacco at its end
      c.set(x + 3, y - 11, hex('#5a4026'));
      c.row(y - 5, x, x + 1, CIG.d);
    };
    add('cigarette-packet-crushed', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 20,
      u: [28, 36],
      su: [20, 36],
      f(c, used) {
        const T = c.h - 28;
        if (used) bentCig(c, 12, T + 7);
        c.poly([[4, T + 7], [12, T + 4], [22, T + 6], [25, T + 12], [23, T + 24], [12, T + 25], [3, T + 23], [5, T + 15]], PR.m);
        c.poly([[4, T + 7], [12, T + 4], [14, T + 12], [5, T + 15]], PR.l); // crumpled: each face takes the light its own way
        c.poly([[15, T + 13], [25, T + 12], [23, T + 24], [16, T + 25]], PR.d);
        c.poly([[5, T + 12], [14, T + 10], [25, T + 11], [25, T + 15], [14, T + 14], [5, T + 16]], WB.l); // the plain band
        c.poly([[15, T + 11], [25, T + 11], [25, T + 15], [15, T + 14]], WB.d);
        c.line(14, T + 5, 15, T + 24, PR.dd); // the creases
        c.line(13, T + 5, 14, T + 24, PR.hi);
        c.col(14, T + 10, T + 14, WB.m);
        c.line(5, T + 15, 13, T + 19, PR.dd);
        c.line(5, T + 16, 12, T + 20, PR.l);
        c.line(16, T + 17, 24, T + 20, PR.dd);
        c.line(16, T + 18, 23, T + 21, PR.m);
        c.line(7, T + 8, 12, T + 9, PR.hi);
        c.line(18, T + 7, 22, T + 10, PR.dd);
        dots(c, `4,${T + 22} 8,${T + 24} 20,${T + 23} 22,${T + 22} 9,${T + 22} 10,${T + 23}`, PR.dd);
        dots(c, `6,${T + 20} 7,${T + 21} 18,${T + 21}`, PR.hi);
        c.poly([[7, T + 6], [12, T + 4], [21, T + 6], [20, T + 7], [8, T + 8]], FOIL.m); // the foil at its top
        dots(c, `9,${T + 6} 10,${T + 5} 13,${T + 5} 17,${T + 6}`, FOIL.l);
        dots(c, `11,${T + 7} 15,${T + 6} 19,${T + 7}`, FOIL.d);
        if (!used) return;
        c.poly([[9, T + 5], [18, T + 5], [18, T + 7], [9, T + 7]], hex('#3a2a28')); // torn open
        dots(c, `8,${T + 4} 9,${T + 3} 10,${T + 4} 17,${T + 4} 19,${T + 3} 20,${T + 4} 19,${T + 5} 8,${T + 5}`, FOIL.l);
        dots(c, `9,${T + 4} 18,${T + 4} 19,${T + 4}`, FOIL.m);
        c.rect(12, T + 5, 14, T + 7, CIG.l);
        c.col(14, T + 5, T + 7, CIG.d);
      },
      s(c, used) {
        const T = c.h - 28;
        if (used) bentCig(c, 8, T + 8);
        c.poly([[5, T + 8], [11, T + 5], [16, T + 8], [17, T + 20], [14, T + 25], [6, T + 24], [3, T + 16]], PR.m);
        c.poly([[5, T + 8], [11, T + 5], [10, T + 14], [3, T + 16]], PR.l);
        c.poly([[11, T + 14], [17, T + 13], [17, T + 20], [14, T + 25], [11, T + 24]], PR.d);
        c.poly([[4, T + 12], [10, T + 10], [16, T + 11], [17, T + 15], [10, T + 14], [3, T + 16]], WB.l);
        c.poly([[11, T + 11], [16, T + 11], [17, T + 15], [11, T + 14]], WB.d);
        c.line(11, T + 6, 10, T + 24, PR.dd);
        c.line(10, T + 6, 9, T + 24, PR.hi);
        c.col(10, T + 10, T + 14, WB.m);
        c.line(4, T + 17, 9, T + 20, PR.dd);
        c.line(12, T + 18, 16, T + 20, PR.dd);
        dots(c, `5,${T + 22} 7,${T + 23} 13,${T + 23} 15,${T + 22}`, PR.dd);
        c.poly([[7, T + 7], [11, T + 5], [15, T + 8], [8, T + 9]], FOIL.m);
        dots(c, `9,${T + 7} 11,${T + 6}`, FOIL.l);
        dots(c, `13,${T + 8} 10,${T + 8}`, FOIL.d);
        if (!used) return;
        c.poly([[8, T + 6], [13, T + 6], [13, T + 8], [8, T + 8]], hex('#3a2a28'));
        dots(c, `7,${T + 5} 8,${T + 4} 13,${T + 5} 14,${T + 4} 14,${T + 6} 7,${T + 6}`, FOIL.l);
        c.rect(8, T + 6, 10, T + 8, CIG.l);
        c.col(10, T + 6, T + 8, CIG.d);
      },
    });

    const BRI = { hi: hex('#b46a48'), l: hex('#8c4632'), m: hex('#6c3024'), d: hex('#4e2019'), dd: hex('#341410') },
      VUL = { hi: hex('#74727e'), l: hex('#4a4852'), m: hex('#2c2a32'), d: hex('#201e26'), dd: hex('#16141c') },
      PSMOKE = hex('#8c98a8');
    add('pipe-briar-bent', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 15,
      sh: 21,
      u: [30, 33],
      su: [15, 36],
      f(c, used) {
        const b = c.h - 3;
        strap(c, [[11, b - 4], [14, b - 5], [18, b - 6]], 4, BRI); // the shank
        c.rect(18, b - 7, 19, b - 2, hex('#a8aaa6')); // a band
        c.col(19, b - 7, b - 2, hex('#5e6068'));
        c.set(18, b - 7, hex('#d0d2cc'));
        strap(c, [[20, b - 6], [22, b - 7], [24, b - 9], [26, b - 11]], 3, VUL); // the stem, bent
        strap(c, [[20, b - 3], [22, b - 4]], 1, VUL);
        c.rect(26, b - 12, 27, b - 9, VUL.m); // the bit
        c.row(b - 13, 26, 27, VUL.l);
        c.set(27, b - 12, VUL.hi);
        dots(c, `23,${b - 8} 21,${b - 6}`, VUL.hi);
        dots(c, `26,${b - 11} 27,${b - 10}`, hex('#5a5862')); // tooth marks
        lathe(c, 7, [[b - 13, 4.5], [b - 11, 5], [b - 5, 5], [b - 2, 4], [b, 2.5]], BRI); // the bowl
        c.row(b - 13, 3, 11, CHAR); // charred at the rim
        c.row(b - 12, 2, 12, BRI.d);
        dots(c, `4,${b - 13} 7,${b - 13} 9,${b - 13}`, used ? C.flame : ASH.d);
        if (used) dots(c, `5,${b - 13} 8,${b - 13} 6,${b - 13}`, C.flameLight);
        if (used) c.row(b - 12, 4, 10, hex('#8a3a20'));
        dots(c, `4,${b - 9} 4,${b - 8} 4,${b - 7} 5,${b - 10}`, BRI.hi); // the polish
        dots(c, `7,${b - 8} 8,${b - 6} 6,${b - 4} 9,${b - 9} 7,${b - 3}`, BRI.d); // the grain
        dots(c, `6,${b - 7} 8,${b - 4}`, BRI.l);
      },
      s(c, used) {
        const b = c.h - 3;
        c.rect(6, b - 16, 8, b - 12, VUL.m); // the stem, behind
        c.col(6, b - 16, b - 12, VUL.l);
        c.row(b - 16, 6, 8, VUL.hi);
        c.set(7, b - 15, VUL.dd);
        lathe(c, 7, [[b - 10, 5], [b - 5, 5], [b - 2, 4], [b, 2.5]], BRI);
        c.oval(2, b - 13, 12, b - 8, BRI.m); // the mouth of the bowl
        ring(c, 2, b - 13, 12, b - 8, BRI.l, (x, y) => x < 0);
        ring(c, 2, b - 13, 12, b - 8, BRI.d, (x, y) => x > 2);
        c.oval(3, b - 12, 11, b - 9, CHAR);
        c.row(b - 10, 5, 9, used ? C.flame : ASH.dd);
        c.row(b - 11, 5, 9, used ? hex('#8a3a20') : CHAR);
        dots(c, `6,${b - 10} 8,${b - 10}`, used ? C.flameLight : ASH.m);
        if (used) dots(c, `5,${b - 11} 9,${b - 11} 7,${b - 11}`, C.flame);
        dots(c, `4,${b - 6} 4,${b - 5} 4,${b - 4}`, BRI.hi);
        dots(c, `7,${b - 5} 8,${b - 3} 6,${b - 2} 9,${b - 6}`, BRI.d);
      },
      after(c, view, used) {
        if (!used) return;
        wisp(c, 6, c.h - 18, 13, PSMOKE, 2);
        if (view === 'sideUsed') wisp(c, 9, c.h - 19, 9, PSMOKE);
      },
    });

    const TG = { hi: hex('#90a480'), l: hex('#708662'), m: hex('#586c4e'), d: hex('#40523a'), dd: hex('#2c3a28') },
      TOB = { l: hex('#96683a'), m: hex('#6e4628'), d: hex('#4a2e1a') },
      TININ = { l: hex('#b4b2a0'), m: hex('#94927e'), d: hex('#6e6c5e') };
    /** The flat oval tin, its lid the oval x0..x1 above the bottom edge b. */
    const tin = (c, x0, x1, b, open) => {
      const y0 = b - 12,
        y1 = b - 4;
      drum(c, x0, y0, x1, y1, 4, TG, TG.m);
      c.row(b, x0 + 5, x1 - 5, TG.dd);
      if (!open) {
        ring(c, x0, y0, x1, y1, TG.l, (x, y) => x + y < 0);
        ring(c, x0, y0, x1, y1, TG.d, (x, y) => x + y > 3);
        ring(c, x0, y0 + 2, x1, y1 + 2, TG.dd, (x, y) => y > 1); // the lip of the lid
        ring(c, x0 + 2, y0 + 1, x1 - 2, y1 - 1, TG.d);
        c.oval(x0 + 4, y0 + 2, x1 - 4, y1 - 2, TG.l); // a plain panel where the name was
        ring(c, x0 + 4, y0 + 2, x1 - 4, y1 - 2, TG.hi, (x, y) => y < 0);
        const mx = (x0 + x1) >> 1;
        dots(c, `${mx - 3},${y0 + 5} ${mx - 2},${y0 + 4} ${mx - 1},${y0 + 3} ${mx + 2},${y0 + 5} ${mx + 3},${y0 + 4}`, TG.hi); // scratches
        dots(c, `${mx},${y0 + 5} ${mx + 1},${y0 + 4} ${mx - 4},${y0 + 4}`, TG.d);
        dots(c, `${x0 + 3},${b - 3} ${x0 + 4},${b - 2}`, C.rust);
        return;
      }
      c.oval(x0, y0, x1, y1, TG.l);
      c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, TININ.d);
      c.oval(x0 + 2, y0 + 2, x1 - 2, y1 - 1, TOB.m); // shredded tobacco
      for (let y = y0 + 2; y <= y1 - 1; y++) for (let x = x0 + 2; x <= x1 - 2; x++) if (c.get(x, y) === TOB.m && (x * 5 + y * 3) % 7 < 3) c.set(x, y, (x + y * 2) % 3 ? TOB.d : TOB.l);
      const a = x0 + 4,
        z = x1 - 5;
      c.rect(a, y0 + 4, z, y0 + 5, CIG.l); // a cigarette, half rolled
      c.row(y0 + 4, a + 1, z - 1, TOB.l);
      dots(c, `${a + 2},${y0 + 4} ${z - 3},${y0 + 4}`, TOB.d);
      c.row(y0 + 5, a, z, CIG.m);
      c.set(z, y0 + 5, CIG.d);
      c.row(y0 + 3, a + 1, a + 3, CIG.l); // the paper not yet turned over
    };
    /** Its lid, lying upside down with the papers in it. */
    const tinLid = (c, x0, x1, b) => {
      drum(c, x0, b - 7, x1, b - 2, 2, TG, TG.l);
      c.oval(x0 + 1, b - 6, x1 - 1, b - 3, TININ.m);
      ring(c, x0 + 1, b - 6, x1 - 1, b - 3, TININ.d, (x, y) => y < 0);
      const mx = (x0 + x1) >> 1;
      c.rect(mx - 2, b - 6, mx + 2, b - 4, hex('#d8cca0')); // the packet of papers
      c.row(b - 5, mx - 2, mx + 2, hex('#b8703a'));
      c.row(b - 4, mx - 2, mx + 2, hex('#b0a47c'));
      c.set(mx + 2, b - 6, hex('#b0a47c'));
    };
    add('tobacco-tin-rolling', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [36, 21],
      su: [30, 21],
      f(c, used) {
        const b = c.h - 3;
        if (used) tinLid(c, 22, 33, b);
        tin(c, 2, 21, b, used);
      },
      s(c, used) {
        const b = c.h - 3;
        if (used) tinLid(c, 17, 27, b);
        tin(c, 2, 15, b, used);
      },
    });
  }

  /* ---------- things of prayer and of play ---------- */
  {
    const RW = { hi: hex('#b48258'), l: hex('#80523a'), m: hex('#5e3a2a'), d: hex('#44281e'), dd: hex('#2c1812') },
      CW = { hi: hex('#c69a6c'), l: hex('#9a6e4c'), m: hex('#744a32'), d: hex('#503022') },
      CORD = hex('#9a8a64');
    const bead = (c, x, y, worn) => {
      c.set(x, y, worn ? RW.hi : RW.l);
      c.set(x + 1, y, RW.m);
      c.set(x, y + 1, RW.m);
      c.set(x + 1, y + 1, RW.d);
    };
    /** Beads on a loop of cord: n of them round the oval with its middle at cx, cy. */
    const loop = (c, cx, cy, rx, ry, n, a0 = 0, a1 = 1) => {
      for (let i = 0; i < n; i++) {
        const a = (a0 + ((a1 - a0) * (i + 0.5)) / n) * 2 * Math.PI;
        bead(c, Math.round(cx + rx * Math.sin(a) - 0.5), Math.round(cy - ry * Math.cos(a) - 0.5), i % 4 === 1);
      }
    };
    add('rosary-wooden', {
      res: 3,
      w: 21,
      h: 36,
      need: 'side used sideUsed',
      sw: 9,
      u: [30, 18],
      su: [24, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          ring(c, 3, 3, 18, 23, CORD);
          loop(c, 10.5, 13, 7, 9.5, 20, 0.02, 1.02);
          c.rect(10, 22, 11, 27, CORD);
          c.rect(9, 21, 12, 23, RW.m); // where the loop is joined
          c.row(21, 9, 12, RW.hi);
          c.row(23, 9, 12, RW.d);
          bead(c, 10, 25, true);
          c.rect(10, 27, 11, b, CW.m); // the plain cross
          c.rect(8, 29, 13, 30, CW.m);
          c.col(10, 27, b, CW.l);
          c.row(29, 8, 13, CW.l);
          c.set(10, 27, CW.hi);
          c.set(8, 29, CW.hi);
          c.row(30, 8, 13, CW.d);
          c.rect(10, 29, 11, 30, CW.m);
          c.set(10, 29, CW.l);
          c.row(b, 10, 11, CW.d);
          return;
        }
        c.oval(3, b - 6, 21, b, RW.dd); // pooled in a heap
        loop(c, 9, b - 3, 6, 2.5, 10);
        loop(c, 15, b - 3, 6, 2.5, 10);
        loop(c, 12, b - 4.5, 4, 2, 6, 0.55, 1.4);
        dots(c, `6,${b - 2} 12,${b - 1} 17,${b - 3}`, CORD);
        c.row(b, 21, 26, CORD); // one end of it straying off
        bead(c, 22, b - 1, true);
        bead(c, 25, b - 1);
        c.rect(7, b - 9, 17, b - 8, CW.l); // the cross, on top
        c.rect(13, b - 11, 14, b - 6, CW.l);
        c.row(b - 9, 7, 17, CW.hi);
        c.col(13, b - 11, b - 6, CW.hi);
        c.row(b - 8, 7, 17, CW.m);
        c.col(14, b - 11, b - 6, CW.m);
        c.rect(13, b - 9, 14, b - 8, CW.l);
        c.set(13, b - 9, CW.hi);
        c.row(b - 7, 7, 12, RW.dd);
        c.row(b - 7, 15, 17, RW.dd);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(4, 3, 5, 27, CORD); // the loop, seen from its edge
          for (let y = 3; y <= 19; y += 3) bead(c, 4, y, y % 4 === 1);
          c.rect(4, 21, 5, 23, RW.m);
          c.row(21, 4, 5, RW.hi);
          bead(c, 4, 25, true);
          c.rect(4, 27, 5, b, CW.m);
          c.col(4, 27, b, CW.l);
          c.rect(3, 29, 6, 30, CW.m);
          c.set(3, 29, CW.hi);
          c.row(30, 3, 6, CW.d);
          return;
        }
        c.oval(3, b - 6, 20, b, RW.dd);
        loop(c, 8, b - 3, 5, 2.5, 8);
        loop(c, 14.5, b - 3, 5.5, 2.5, 8);
        loop(c, 11, b - 4.5, 4, 2, 5, 0.55, 1.4);
        dots(c, `5,${b - 2} 10,${b - 1} 17,${b - 2}`, CORD);
        c.rect(7, b - 9, 14, b - 8, CW.l);
        c.rect(11, b - 10, 12, b - 7, CW.l);
        c.row(b - 9, 7, 14, CW.hi);
        c.col(11, b - 10, b - 7, CW.hi);
        c.row(b - 8, 7, 14, CW.m);
        c.col(12, b - 10, b - 7, CW.m);
      },
    });

    const PLS = { hi: hex('#eef4f0'), l: hex('#d2e0dc'), m: hex('#b2c6c8'), d: hex('#8ca4ac'), dd: hex('#6c848e') },
      WAT = { hi: hex('#dcecec'), l: hex('#b8d4da'), m: hex('#94b8c6'), d: hex('#7096a8'), dd: hex('#527688') },
      CB = { hi: hex('#86a2cc'), l: hex('#6484b8'), m: hex('#3a5a94'), d: hex('#2a4270'), dd: hex('#1e3054') };
    /** The blue crown that is its cap: five wide, its points at y. */
    const crown = (c, x, y) => {
      c.rect(x, y + 1, x + 4, y + 3, CB.m);
      dots(c, `${x},${y} ${x + 2},${y} ${x + 4},${y}`, CB.l);
      c.col(x, y + 1, y + 3, CB.l);
      c.col(x + 4, y + 1, y + 3, CB.d);
      c.row(y + 3, x + 1, x + 4, CB.d);
      c.set(x + 1, y + 1, CB.hi);
      c.set(x + 2, y + 2, CB.d);
    };
    const madonna = (c, cx, side, used) => {
      const b = c.h - 3,
        T = b - 25,
        k = side ? 0.78 : 1,
        lv = T + 11,
        X = Math.round(cx);
      lathe(c, cx, [[T + 4, 2.5], [T + 5, 3], [T + 8, 3], [T + 9, 3.5 * k], [T + 11, 5.5 * k], [T + 14, 5.5 * k], [T + 22, 6 * k], [T + 24, 6.5 * k], [b, 6.5 * k]], PLS);
      if (side) {
        c.col(X + 3, T + 5, T + 10, PLS.d); // the veil down her back
        c.col(X + 4, T + 7, T + 11, PLS.dd);
        c.set(X - 4, T + 6, PLS.l); // her nose
        c.rect(X - 6, T + 13, X - 5, T + 15, PLS.l); // her hands
        c.row(T + 15, X - 6, X - 5, PLS.d);
      }
      const map = new Map([[PLS.hi, WAT.hi], [PLS.l, WAT.l], [PLS.m, WAT.m], [PLS.d, WAT.d], [PLS.dd, WAT.dd]]);
      for (let y = lv; y <= b; y++) for (let x = 0; x < c.w; x++) if (map.has(c.get(x, y))) c.set(x, y, y === lv ? WAT.hi : map.get(c.get(x, y))); // the water in her
      const x0 = Math.ceil(cx - 6.5 * k),
        x1 = Math.floor(cx + 6.5 * k);
      c.row(b, x0, x1, WAT.dd);
      c.row(b - 2, x0 + 1, x1 - 1, WAT.d); // the foot she stands on
      for (const [dx, col] of side ? [[-2, WAT.d], [1, WAT.hi], [3, WAT.dd]] : [[-4, WAT.d], [-2, WAT.hi], [1, WAT.d], [3, WAT.dd]]) c.col(X + dx, T + 17, b - 3, col); // the folds of the robe
      if (!side) {
        c.col(X - 2, T + 5, T + 9, PLS.d); // the veil round her face
        c.col(X + 2, T + 5, T + 9, PLS.dd);
        c.rect(X - 1, T + 5, X + 1, T + 8, PLS.hi);
        dots(c, `${X - 1},${T + 5} ${X},${T + 5} ${X + 1},${T + 7} ${X},${T + 7}`, hex('#d8bca4')); // what paint is left on her face
        c.set(X - 1, T + 6, hex('#5a6470')); // one eye
        c.set(X, T + 8, hex('#c09088'));
        dots(c, `${X - 3},${T + 8} ${X + 3},${T + 6} ${X - 5},${T + 12} ${X + 4},${T + 10}`, CB.l); // and of her blue mantle
        c.line(X - 5, T + 12, X - 2, T + 15, WAT.d); // her sleeves
        c.line(X + 5, T + 12, X + 2, T + 15, WAT.dd);
        c.rect(X - 1, T + 13, X + 1, T + 14, PLS.hi); // her folded hands
        c.set(X, T + 13, PLS.m);
        c.row(T + 15, X - 1, X + 1, WAT.dd);
      } else {
        c.rect(X - 3, T + 5, X - 2, T + 8, PLS.hi);
        c.set(X - 3, T + 5, hex('#d8bca4'));
        c.set(X - 2, T + 7, hex('#d8bca4'));
        c.set(X - 3, T + 6, hex('#5a6470'));
        dots(c, `${X + 3},${T + 6} ${X + 4},${T + 9}`, CB.l);
        c.line(X + 1, T + 11, X - 4, T + 14, WAT.d);
      }
      if (!used) return crown(c, X - 2, T);
      c.rect(X - 1, T + 2, X + 1, T + 3, PLS.l); // the neck, open
      c.row(T + 2, X - 1, X + 1, PLS.dd);
      c.row(T + 3, X - 1, X + 1, PLS.m);
      c.set(X + 1, T + 3, PLS.d);
      dots(c, `${X + 2},${T + 4} ${X + 3},${T + 5}`, WAT.hi); // water running from it
      c.rect(X + 5, T + 7, X + 6, T + 9, WAT.m); // and falling
      c.set(X + 5, T + 7, WAT.hi);
      c.set(X + 6, T + 9, WAT.d);
      crown(c, x1 + 3, b - 3);
    };
    add('holy-water-bottle-madonna', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      sw: 18,
      u: [27, 33],
      su: [24, 33],
      f: (c, used) => madonna(c, 10, false, used),
      s: (c, used) => madonna(c, 9, true, used),
    });

    const CH = { hi: hex('#eef0ec'), l: hex('#c6caca'), m: hex('#9a9ea4'), d: hex('#6e727a'), dd: hex('#4a4e56') },
      WDL = { hi: hex('#d8b888'), l: hex('#c09a68'), m: hex('#a47e50'), d: hex('#7e5c38'), dd: hex('#5a4028') },
      HOLE = hex('#1e1b24');
    const harp = (c) => {
      c.rect(2, 6, 27, 9, WDL.m); // the wooden comb
      c.row(6, 2, 27, WDL.l);
      c.row(9, 2, 27, WDL.d);
      c.rect(4, 6, 25, 9, hex('#3a3038'));
      for (let x = 5; x <= 23; x += 2) c.rect(x, 7, x, 8, HOLE); // ten holes
      for (let x = 4; x <= 24; x += 2) c.rect(x, 6, x, 9, x < 14 ? WDL.m : WDL.d);
      c.row(6, 4, 25, WDL.l);
      c.row(9, 4, 25, WDL.dd);
      c.rect(2, 4, 27, 5, CH.l); // the covers: plating over brass
      c.row(3, 4, 25, CH.hi);
      c.row(5, 2, 27, CH.m);
      c.rect(2, 10, 27, 11, CH.m);
      c.row(12, 4, 25, CH.d);
      c.row(11, 2, 27, CH.d);
      c.row(10, 3, 12, CH.l);
      dots(c, '10,4 11,4 12,4 13,4 14,4 15,4 16,4 17,4 12,3 13,3 14,3 15,3 11,5 12,5 13,5 14,5 15,5 16,5', BR.m); // worn through where the mouth goes
      dots(c, '12,4 13,4 14,3 13,5', BR.l);
      dots(c, '14,10 15,10 16,10 17,10 15,11 16,11', BR.d);
      dots(c, '3,4 26,4 3,11 26,11', CH.dd); // the pins
      dots(c, '5,4 6,3 7,4', CH.hi);
      c.col(27, 4, 5, CH.d);
      dots(c, '20,4 22,5 23,4', CH.m); // dents
    };
    const harpEnd = (c) => {
      c.rect(3, 6, 8, 9, WDL.m); // end on: the comb between its covers
      c.row(6, 3, 8, WDL.l);
      c.row(9, 3, 8, WDL.d);
      dots(c, '5,7 6,8 4,8', WDL.dd);
      c.rect(2, 4, 9, 5, CH.l);
      c.row(3, 3, 8, CH.hi);
      c.row(5, 2, 9, CH.m);
      c.rect(2, 10, 9, 11, CH.m);
      c.row(12, 3, 8, CH.d);
      c.col(2, 6, 9, CH.l);
      c.col(9, 6, 9, CH.d);
      dots(c, '5,4 6,4 6,3', BR.m);
      dots(c, '3,4 8,11', CH.dd);
    };
    add('harmonica-tin', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 12,
      u: [36, 24],
      su: [18, 21],
      f: (c, used) => (used ? tilted(c, 30, 15, harp, -18, 15.5, 12) : harp(c)),
      s: (c, used) => (used ? tilted(c, 12, 15, harpEnd, -18, 7.5, 11.5) : harpEnd(c)),
      after(c, view, used) {
        if (!used) return;
        const S1 = hex('#e4dca8'),
          x = view === 'used' ? 29 : 12;
        dots(c, `${x},3 ${x + 1},2 ${x + 2},2 ${x + 3},3`, S1); // a shimmer of sound
        dots(c, `${x + 2},6 ${x + 3},5 ${x + 4},5 ${x + 5},6`, hex('#b8b08a'));
        if (view === 'used') dots(c, `${x - 4},1 ${x - 3},0 ${x - 2},0`, hex('#b8b08a'));
      },
    });

    const LE = { hi: hex('#b58a5c'), l: hex('#96683f'), m: hex('#7a4f30'), d: hex('#5a3822'), dd: hex('#3c2416') },
      PIP = hex('#2a2428');
    const PIPS = [0, '2,3', '1,2 3,4', '1,2 2,3 3,4', '1,2 3,2 1,4 3,4', '1,2 3,2 2,3 1,4 3,4', '1,2 3,2 1,3 3,3 1,4 3,4'];
    /** A bone die, five wide and six high (its top face is the first row), showing n. */
    const die = (c, x, y, n) => {
      c.rect(x, y + 1, x + 4, y + 5, BONE.l);
      c.row(y, x, x + 4, BONE.hi);
      c.col(x + 4, y + 1, y + 5, BONE.d);
      c.row(y + 5, x, x + 4, BONE.d);
      c.set(x, y + 1, BONE.hi);
      dots(c, PIPS[n], PIP, x, y);
    };
    add('dice-cup-leather', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      u: [42, 21],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(c, 9.5, [[2, 5.5], [3, 6], [b - 3, 7.5], [b - 2, 8], [b, 8]], LE); // mouth down
          c.row(2, 4, 15, LE.hi);
          c.row(4, 4, 15, LE.dd); // the band round its foot
          c.row(5, 4, 9, LE.l);
          c.row(b - 3, 2, 17, LE.dd); // and the thick lip
          c.row(b - 2, 3, 9, LE.hi);
          c.row(b, 2, 17, LE.dd);
          for (let y = 6; y <= b - 4; y += 2) c.set(11, y, LE.hi); // the stitched seam
          for (let y = 7; y <= b - 4; y += 2) c.set(11, y, LE.dd);
          c.col(12, 6, b - 4, LE.dd);
          dots(c, `5,8 5,9 5,10 6,7`, LE.hi);
          dots(c, `7,12 8,13 6,${b - 5} 14,9 15,12 9,10`, LE.d); // scuffs
          dots(c, `8,12 14,8`, LE.hi);
          die(c, 20, b - 5, 5);
          die(c, 26, b - 6, 2);
          c.clearRect(26, b, 30, b); // the second one sits a little further back
          c.row(b - 1, 26, 30, BONE.d);
          return;
        }
        for (let x = 2; x <= 18; x++) {
          const h = 11 + Math.round(((x - 2) * 5) / 16); // tipped over, its mouth to the right
          for (let y = b - h + 1; y <= b; y++) c.set(x, y, tone(LE, ((y - (b - h + 1)) / (h - 1)) * 2 - 1));
        }
        c.col(2, b - 9, b - 1, LE.d);
        c.col(4, b - 10, b, LE.dd);
        c.col(5, b - 10, b - 6, LE.l);
        for (let x = 6; x <= 14; x += 2) c.set(x, b - 6, LE.hi);
        for (let x = 7; x <= 14; x += 2) c.set(x, b - 6, LE.dd);
        c.row(b - 5, 6, 14, LE.dd);
        dots(c, `8,${b - 10} 9,${b - 10} 10,${b - 11} 12,${b - 3} 9,${b - 2}`, LE.hi);
        c.oval(15, b - 16, 21, b, LE.l); // the mouth
        ring(c, 15, b - 16, 21, b, LE.d, (x, y) => x > 0);
        c.oval(16, b - 14, 20, b - 2, LE.dd);
        c.oval(17, b - 13, 20, b - 3, hex('#241610'));
        die(c, 23, b - 5, 4);
        c.poly([[32, b - 14], [36, b - 10], [32, b - 6], [28, b - 10]], BONE.l); // one in the air, turning
        c.line(28, b - 10, 32, b - 14, BONE.hi);
        c.line(32, b - 6, 36, b - 10, BONE.d);
        dots(c, `30,${b - 10} 32,${b - 10} 34,${b - 10} 32,${b - 12} 32,${b - 8}`, PIP);
        die(c, 35, b - 5, 6);
      },
    });

    const CK = { hi: hex('#cc9064'), l: hex('#8e4c2e'), m: hex('#673222'), d: hex('#4a2118'), dd: hex('#301410') },
      SCAR = { l: hex('#dcc89e'), m: hex('#b89e70') },
      LACE = { l: hex('#c8b080'), m: hex('#a08a5c'), d: hex('#6e5c3c') };
    const conker = (c, x, y) => {
      c.oval(x, y, x + 11, y + 10, CK.m);
      ring(c, x, y, x + 11, y + 10, CK.l, (dx, dy) => dx + dy < -2);
      ring(c, x, y, x + 11, y + 10, CK.d, (dx, dy) => dx + dy > 1);
      ring(c, x + 1, y + 1, x + 10, y + 9, CK.d, (dx, dy) => dx + dy > 4);
      ring(c, x, y, x + 11, y + 10, CK.dd, (dx, dy) => dy > 2 && dx > -2);
      dots(c, `3,2 2,3 3,3 2,4`, CK.hi, x, y); // the shine on it
      c.set(x + 4, y + 2, CK.l);
      c.oval(x + 4, y, x + 8, y + 2, SCAR.m); // the pale scar
      c.row(y, x + 5, x + 7, SCAR.l);
      dots(c, `8,3 8,4 9,5 8,6 9,7 9,8`, CK.dd, x, y); // a crack in its shell
      dots(c, `7,4 8,5 8,7`, hex('#a8683e'), x, y);
    };
    add('conker-on-string', {
      res: 3,
      w: 18,
      h: 33,
      need: 'side used sideUsed',
      u: [36, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          strap(c, [[8, 4], [8, 9], [9, 12], [9, 15], [8, 18]], 2, LACE, true);
          c.rect(7, 2, 10, 4, LACE.m); // the knot it is held by
          c.row(2, 8, 9, LACE.l);
          c.set(10, 4, LACE.d);
          c.set(7, 3, LACE.l);
          conker(c, 3, b - 12);
          c.rect(8, b - 1, 9, b, LACE.m); // and the knot that holds it on
          c.set(8, b - 1, LACE.l);
          c.set(9, b, LACE.d);
          return;
        }
        strap(c, [[5, 4], [24, 19]], 2, LACE); // swung hard
        c.rect(3, 2, 6, 4, LACE.m);
        c.row(2, 4, 5, LACE.l);
        c.set(6, 4, LACE.d);
        conker(c, 21, b - 13);
        c.rect(32, b - 3, 33, b - 2, LACE.m);
        c.set(33, b - 2, LACE.d);
        c.rect(31, 9, 32, 10, CK.l); // a chip flying off
        c.set(32, 10, CK.d);
        c.set(31, 9, SCAR.l);
      },
      after(c, view, used) {
        if (!used) return;
        const M = hex('#c8c0a0');
        dots(c, '13,26 14,27 15,28 17,29 18,29 11,22 11,23 12,24', M); // the way it swung
        dots(c, '30,12 29,13 34,8 35,7', M);
      },
    });

    const CARD = { l: hex('#b4a686'), m: hex('#988a6c'), d: hex('#6a5c48') },
      LIDC = { l: hex('#94866a'), m: hex('#766850'), d: hex('#584c3a') },
      TAPE = hex('#d2c49c'),
      SKY = { l: hex('#b4c8cc'), m: hex('#8eaab6') },
      SEA = { l: hex('#7e9ca6'), m: hex('#56788a') };
    /** The faded picture on the lid, in the rows y..y+4 between x0 and x1: sky, sea, a lighthouse on its rock at lx. */
    const picture = (c, x0, x1, y, lx) => {
      c.rect(x0, y, x1, y + 2, SKY.m);
      c.rect(x0, y + 3, x1, y + 4, SEA.m);
      for (let x = x0 + 1; x < x1; x += 4) c.set(x, y + 4 - (x % 3 === 0 ? 1 : 0), SEA.l);
      dots(c, `${x0 + 2},${y + 1} ${x0 + 3},${y + 1} ${x0 + 4},${y} ${x0 + 5},${y + 1}`, SKY.l); // a cloud
      c.rect(lx - 2, y + 3, lx + 4, y + 4, hex('#4c4a42')); // the rock
      c.set(lx - 2, y + 3, SEA.m);
      c.set(lx + 4, y + 3, SEA.m);
      c.rect(lx, y, lx + 1, y + 3, hex('#e0dccc')); // the tower
      c.row(y + 2, lx, lx + 1, hex('#a04a40'));
      c.set(lx + 1, y + 1, hex('#b8b4a4'));
      c.row(y, lx, lx + 1, hex('#d8c468')); // its lamp
      c.col(x0, y, y + 4, hex('#c8c4b0')); // the white border
      c.col(x1, y, y + 4, hex('#aeaa98'));
    };
    /** The box from one side, x0..x1 wide, its lid on. */
    const jigsawBox = (c, x0, x1, b, lx) => {
      picture(c, x0, x1, b - 13, lx);
      c.clear(x0, b - 13);
      c.rect(x0, b - 8, x1, b - 3, LIDC.m); // the side of the lid
      c.row(b - 8, x0, x1, LIDC.l);
      c.row(b - 3, x0, x1, LIDC.d);
      c.rect(x0 + 6, b - 6, x1 - 8, b - 5, hex('#b8b49c')); // a label, its print gone
      dots(c, `${x0 + 7},${b - 6} ${x0 + 9},${b - 6} ${x0 + 10},${b - 5} ${x0 + 12},${b - 6}`, hex('#7a7868'));
      c.rect(x0, b - 2, x1, b, CARD.m); // the tray under it
      c.row(b - 2, x0, x1, CARD.d);
      c.row(b, x0, x1, CARD.d);
      c.rect(x0, b - 8, x0 + 1, b - 3, TAPE); // the corners split and taped
      c.set(x0 + 2, b - 7, TAPE);
      c.rect(x1 - 1, b - 8, x1, b - 5, TAPE);
      c.set(x1 - 2, b - 8, TAPE);
      c.col(x1 - 1, b - 4, b - 3, LIDC.d);
      c.clear(x1, b - 3);
      dots(c, `${x0 + 4},${b - 4} ${x1 - 5},${b - 7} ${x1 - 4},${b - 4}`, LIDC.l); // scuffs
    };
    const BITS = [SKY.m, SEA.m, hex('#e0dccc'), SKY.l, hex('#6a8262'), hex('#4c4a42'), SEA.l, CARD.l];
    /** The tray with the lid off, x0..x1 wide: the pieces heaped in it. */
    const jigsawTray = (c, x0, x1, b) => {
      c.oval(x0 + 1, b - 12, x1 - 1, b - 2, SKY.m);
      for (let y = b - 12; y <= b - 6; y++)
        for (let x = x0 + 1; x <= x1 - 1; x++)
          if (c.get(x, y)) {
            const k = ((x >> 1) * 7 + ((y + (x >> 2)) >> 1) * 13) % 8;
            c.set(x, y, (x + y) % 4 === 0 ? hex('#3a4248') : BITS[k]);
          }
      c.rect(x0, b - 6, x1, b, CARD.m);
      c.row(b - 6, x0, x1, CARD.l);
      c.row(b, x0, x1, CARD.d);
      c.col(x1, b - 5, b, CARD.d);
      c.rect(x0, b - 6, x0 + 1, b - 1, TAPE);
      c.rect(x1 - 1, b - 4, x1, b, TAPE);
      dots(c, `${x0 + 5},${b - 3} ${x0 + 9},${b - 2} ${x1 - 5},${b - 4}`, CARD.d);
      c.rect(x0 + 4, b - 7, x0 + 5, b - 6, BITS[2]); // one piece over the edge
      c.set(x0 + 5, b - 5, SKY.m);
    };
    add('jigsaw-box-pieces', {
      res: 3,
      w: 33,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [54, 18],
      su: [21, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return jigsawBox(c, 2, 30, b, 21);
        jigsawTray(c, 2, 22, b);
        c.rect(26, b - 4, 51, b, SKY.m); // the edge, half done
        c.row(b - 4, 26, 51, hex('#c8c4b0'));
        c.col(26, b - 4, b, hex('#c8c4b0'));
        dots(c, `29,${b - 2} 30,${b - 2} 31,${b - 3} 44,${b - 2} 45,${b - 1} 46,${b - 2}`, SKY.l);
        for (let x = 31; x <= 47; x += 5) {
          c.col(x, b - 3, b, hex('#56707c')); // where the pieces join
          c.set(x + (x % 2 ? 1 : -1), b - 2, hex('#56707c'));
        }
        for (let x = 27; x <= 51; x++) if ((x - 26) % 5 === 3) c.clear(x, b); // the ragged inner edge
        c.clearRect(37, b - 3, 40, b); // one gap in the sky
        c.clearRect(48, b - 1, 51, b);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) return jigsawBox(c, 2, 18, b, 10);
        jigsawTray(c, 2, 18, b);
      },
    });
  }

  /* ---------- playthings ---------- */
  {
    const MB = [hex('#ccbe9e'), hex('#7e5e72'), hex('#c2b290'), hex('#5e7a78'), hex('#ccbe9e'), hex('#9c7c8c'), hex('#84a09a')],
      FROST = { hi: hex('#eef2ec'), m: hex('#cfd8d4'), d: hex('#9aaab0') },
      NIGHT = hex('#141218');
    /** Marbled paper: wavy bands of faded colour. */
    const marble = (x, y) => {
      const r = y >> 1,
        q = Math.floor((x + (r % 2) * 2) / 3),
        k = (q * 5 + r * 3 + ((q * r) % 4)) % 7;
      return MB[k < MB.length ? k : 0]; // blots of colour, combed
    };
    const KAL = { y: hex('#e8d468'), r: hex('#c44a40'), o: hex('#d8843a'), v: hex('#8a5aa8'), b: hex('#4a7ac0'), g: hex('#5aa868'), w: hex('#f4f0d8'), c: hex('#6ac0c8') };
    /** Looking in at the eyepiece: a brass rim of radius R round a star of glass chips, the same in every eighth. */
    const kal = (c, cx, cy, R, glow) => {
      const s = (R - 3) / 8;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > (R + 0.4) ** 2) continue;
          let col = NIGHT;
          if (d2 > (R - 1.6) ** 2) col = dx + dy < -R * 0.5 ? BR.hi : dx + dy < 0 ? BR.l : dx + dy < R * 0.8 ? BR.m : BR.d;
          else if (d2 <= (R - 2.6) ** 2) {
            const u = Math.max(Math.abs(dx), Math.abs(dy)) / s,
              v = Math.min(Math.abs(dx), Math.abs(dy)) / s;
            if (u < 1.2) col = glow ? KAL.w : KAL.y;
            else if (v < 0.7) col = u < 3.5 ? KAL.r : u < 6 ? KAL.o : KAL.v;
            else if (u - v < 0.8) col = u < 2.6 ? KAL.o : u < 4.4 ? KAL.b : KAL.g;
            else if (Math.abs(v - u * 0.5) < 0.6) col = u > 2.8 && u < 4.6 ? KAL.g : u > 5.4 && u < 7.2 ? KAL.c : NIGHT;
            else if (glow && u > 6 && u < 7.4 && v > 1.2 && v < 2.2) col = KAL.y;
            else if (glow && u < 2.4) col = KAL.y;
          }
          c.set(cx + dx, cy + dy, col);
        }
    };
    add('kaleidoscope-tube', {
      res: 3,
      w: 33,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      sh: 15,
      u: [27, 27],
      su: [39, 39],
      f(c, used) {
        if (used) return kal(c, 13, 13, 11, false);
        for (let x = 7; x <= 27; x++)
          for (let y = 3; y <= 12; y++) {
            const m = marble(x, y);
            c.set(x, y, y <= 3 ? lite(m) : y <= 5 ? blend(m, lite(m), 0.5) : y >= 12 ? dark(dark(m)) : y >= 10 ? dark(m) : m);
          }
        c.row(4, 9, 25, hex('#e6dfc8')); // the light along the tube
        c.rect(27, 3, 28, 12, hex('#8e7e62')); // the card at its far end
        c.set(27, 3, hex('#b0a080'));
        c.set(28, 3, hex('#b0a080'));
        c.row(12, 27, 28, hex('#6a5c48'));
        c.rect(29, 4, 30, 11, FROST.m); // the frosted glass
        c.row(4, 29, 30, FROST.hi);
        c.rect(29, 9, 30, 11, FROST.d);
        c.clear(30, 4);
        c.clear(30, 11);
        for (let y = 4; y <= 11; y++) c.row(y, 3, 6, y <= 4 ? BR.l : y === 5 ? BR.hi : y <= 8 ? BR.m : y <= 10 ? BR.d : BR.dd); // the brass eyepiece
        for (let y = 3; y <= 12; y++) c.set(6, y, y <= 4 ? BR.hi : y <= 8 ? BR.l : BR.d);
        for (let y = 5; y <= 10; y++) c.set(2, y, y <= 6 ? BR.m : BR.d);
        c.col(4, 5, 10, BR.d); // a turned groove
        dots(c, '12,7 19,9 23,6', hex('#8e7e62')); // the paper rubbed through
      },
      s(c, used) {
        if (used) return kal(c, 19, 19, 17, true);
        for (let y = 2; y <= 12; y++) for (let x = 2; x <= 12; x++) if ((x - 7) ** 2 + (y - 7) ** 2 <= 30.5) c.set(x, y, marble(x * 2, y * 2));
        c.oval(3, 3, 11, 11, BR.m); // the eyepiece
        ring(c, 3, 3, 11, 11, BR.hi, (x, y) => x + y < -2);
        ring(c, 3, 3, 11, 11, BR.d, (x, y) => x + y > 2);
        ring(c, 4, 4, 10, 10, BR.l, (x, y) => x + y < 0);
        c.oval(5, 5, 9, 9, NIGHT);
        ring(c, 5, 5, 9, 9, BR.dd, (x, y) => x + y < 0);
        c.set(6, 6, hex('#5a6a7a'));
        c.set(8, 8, hex('#3a2a40'));
      },
    });

    const CBX = { hi: hex('#b2c0c8'), l: hex('#9aaab4'), m: hex('#8798a4'), d: hex('#6e7f8c'), dd: hex('#4c5a64') },
      CHK = { l: hex('#f0ece0'), m: hex('#d6d2c6'), d: hex('#aeaaa0') },
      DUST = hex('#e2dfd4');
    /** The box of chalk from one side, x0..x1 wide; open: its lid gone, the sticks showing. */
    const chalkBox = (c, x0, x1, b, open, end) => {
      c.rect(x0, b - 7, x1, b, CBX.m);
      c.col(x0, b - 7, b, CBX.l);
      c.col(x1, b - 7, b, CBX.d);
      c.row(b, x0, x1, CBX.dd);
      const a = x0 + (end ? 2 : 4),
        z = x1 - (end ? 2 : 4);
      c.rect(a, b - 4, z, b - 2, hex('#d8cca4')); // a label
      c.row(b - 2, a, z, hex('#b8ac84'));
      for (let x = a + 1; x < z; x += 3) c.set(x, b - 3, hex('#6a7484'));
      if (!open) {
        c.rect(x0, b - 10, x1, b - 8, CBX.l); // the lid
        c.row(b - 10, x0 + 1, x1 - 1, CBX.hi);
        c.clear(x0, b - 10);
        c.clear(x1, b - 10);
        c.row(b - 7, x0, x1, CBX.d);
        c.row(b - 5, x0, x1, CBX.d); // how far down the lid comes
        const m = (x0 + x1) >> 1;
        c.rect(m - 1, b - 5, m + 1, b - 4, CHK.l); // the thumb notch, chalk showing in it
        c.set(m, b - 4, CHK.d);
        c.set(m + 1, b - 5, CHK.m);
      } else {
        c.rect(x0, b - 9, x1, b - 8, CBX.dd); // the inside of the far wall
        c.row(b - 7, x0, x1, CBX.hi);
      }
      dots(c, `${x0 + 1},${b - 1} ${x0 + 2},${b} ${x0 + 3},${b} ${x1 - 2},${b - 6} ${x1 - 3},${b - 6} ${x1 - 2},${b - 5} ${x0 + 2},${b - 6}`, DUST); // white dust over everything
      if (!open) dots(c, `${x0 + 3},${b - 9} ${x0 + 4},${b - 9} ${x1 - 4},${b - 8} ${x0 + 7},${b - 10}`, DUST);
      c.row(b, x1 - 5, x1 - 1, DUST);
    };
    add('chalk-box-school', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [51, 18],
      su: [15, 18],
      f(c, used) {
        const b = c.h - 3;
        chalkBox(c, 2, 27, b, used, false);
        if (!used) return;
        for (const [x, y, n] of [[4, b - 11, 7], [14, b - 11, 5], [21, b - 11, 5], [3, b - 9, 5], [10, b - 9, 9], [21, b - 9, 4]]) {
          c.rect(x, y, x + n - 1, y + 1, CHK.l); // sticks worn to stubs
          c.row(y + 1, x, x + n - 1, CHK.d);
          c.set(x + n - 1, y, CHK.m);
        }
        c.row(b - 7, 2, 27, CBX.hi);
        c.row(b, 26, 46, DUST); // dust spilling
        c.row(b - 1, 28, 33, DUST);
        dots(c, `30,${b - 2} 35,${b - 1} 38,${b - 1} 43,${b - 1} 48,${b} 44,${b}`, CHK.m);
        c.rect(30, b - 3, 35, b - 2, CHK.l); // one snapped in two
        c.row(b - 2, 30, 35, CHK.d);
        c.set(35, b - 3, CHK.m);
        c.rect(38, b - 2, 42, b - 1, CHK.l);
        c.row(b - 1, 38, 42, CHK.d);
        c.set(38, b - 2, CHK.d);
        c.set(37, b - 1, CHK.l);
      },
      s(c, used) {
        const b = c.h - 3;
        chalkBox(c, 2, 12, b, used, true);
        if (!used) return;
        for (const [x, y] of [[4, b - 12], [8, b - 12], [3, b - 10], [6, b - 10], [9, b - 10]]) {
          c.rect(x, y, x + 2, y + 2, CHK.l); // the ends of the sticks
          c.set(x + 2, y + 2, CHK.d);
          c.set(x + 1, y + 2, CHK.m);
          c.set(x + 2, y + 1, CHK.m);
        }
        c.row(b - 7, 2, 12, CBX.hi);
      },
    });

    const RP = { hi: hex('#dc9a84'), l: hex('#c47a66'), m: hex('#a85a4a'), d: hex('#804034'), dd: hex('#5c2c26') },
      WDL = { hi: hex('#d8b888'), l: hex('#c09a68'), m: hex('#a47e50'), d: hex('#7e5c38'), dd: hex('#5a4028') },
      RB = [hex('#6e88a4'), hex('#ccae5c'), hex('#b4604e'), hex('#d0c4a0')];
    /** The rattle on a canvas 21 wide: a cage of spindles on a turned handle; jump: its beads in the air. */
    const rattle = (c, jump) => {
      const b = c.h - 3;
      lathe(c, 10, [[b - 12, 1.5], [b - 11, 2.5], [b - 10, 1.5], [b - 8, 1.5], [b - 6, 2], [b - 4, 1.5], [b - 3, 2], [b - 2, 3], [b - 1, 3], [b, 2]], WDL);
      c.row(b - 11, 8, 12, RP.m); // rings of red paint, mostly worn off
      c.set(8, b - 11, RP.l);
      c.row(b - 6, 8, 10, RP.m);
      c.set(9, b - 2, WDL.hi);
      c.rect(4, 5, 16, 11, hex('#2a2026')); // the cage
      [4, 7, 10, 13, 16].forEach((x, i) => c.col(x, 5, 11, [WDL.hi, WDL.l, WDL.m, WDL.d, WDL.dd][i]));
      [[5, 10], [8, 10], [11, 10], [14, 10]].forEach(([x, y], i) => {
        const yy = jump ? [6, 8, 5, 7][i] : y; // loose beads
        c.rect(x, yy, x + 1, yy + 1, RB[i]);
        c.set(x + 1, yy + 1, dark(RB[i]));
        c.set(x, yy, lite(RB[i]));
        if (jump) c.col(x, yy + 2, yy + 3, hex('#4a3a40')); // blurred
      });
      lathe(c, 10, [[2, 4.5], [3, 6.5], [4, 6.5]], RP);
      lathe(c, 10, [[12, 6.5], [13, 6.5], [14, 4.5]], RP);
      c.row(2, 7, 11, RP.hi);
      c.row(4, 4, 16, RP.d);
      c.row(12, 4, 9, RP.hi);
      dots(c, '6,3 12,3 13,13 8,13', WDL.m); // the wood through the paint
      dots(c, '14,3 15,13', RP.dd);
    };
    add('rattle-wooden-bobbin', {
      res: 3,
      w: 21,
      h: 30,
      need: 'side used sideUsed',
      u: [30, 33],
      f: (c, used) => (used ? tilted(c, 21, 30, (t) => rattle(t, true), 18, 16, 16) : rattle(c, false)),
      after(c, view, used) {
        if (!used) return;
        const M = hex('#c8c0a0');
        dots(c, '6,3 5,4 4,6 4,7 3,1 2,2 1,4', M); // shaken
        dots(c, '28,12 29,14 29,15 28,17 26,20 27,19', M);
      },
    });

    const OR = { hi: hex('#e8bc80'), l: hex('#d8a468'), m: hex('#c48a4c'), d: hex('#a06c36'), dd: hex('#7c5028') },
      VIN = { hi: hex('#7a7886'), l: hex('#4a4854'), m: hex('#26242c'), d: hex('#18161e') },
      LBL = { l: hex('#a4bcac'), m: hex('#7e9e8e'), d: hex('#5a7c6e') };
    /** The paper sleeve, twenty square, its round window showing what is behind. */
    const sleeve = (c, x, y, behind) => {
      c.rect(x, y, x + 19, y + 19, OR.m);
      c.col(x, y, y + 19, OR.l);
      c.row(y, x, x + 19, OR.hi);
      c.col(x + 19, y, y + 19, OR.d);
      c.row(y + 19, x, x + 19, OR.d);
      ring(c, x + 1, y + 1, x + 18, y + 18, OR.l, (dx, dy) => dx < -2 || dy < -6); // the ring the record has worn in it
      ring(c, x + 2, y + 2, x + 17, y + 17, OR.d, (dx, dy) => dx > 2 && dy > -4);
      dots(c, `3,16 4,17 15,3 16,4 5,3`, OR.d, x, y); // foxing
      dots(c, `17,17 16,18`, OR.dd, x, y);
      c.clear(x + 19, y); // a turned corner
      c.set(x + 18, y, OR.d);
      c.set(x + 19, y + 1, OR.hi);
      c.oval(x + 6, y + 6, x + 13, y + 13, VIN.m); // the window
      ring(c, x + 6, y + 6, x + 13, y + 13, OR.dd, (dx, dy) => dx + dy < 0);
      if (behind) {
        c.oval(x + 7, y + 7, x + 12, y + 12, LBL.m); // the label
        dots(c, `8,7 9,7 7,8 8,8`, LBL.l, x, y);
        dots(c, `11,12 12,11 10,12`, LBL.d, x, y);
        c.rect(x + 9, y + 9, x + 10, y + 10, VIN.d);
        dots(c, `8,10 11,9`, hex('#3e5a50'), x, y);
      } else dots(c, `8,8 9,7 10,7 11,12 10,12`, VIN.l, x, y);
    };
    add('record-sleeve-single', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 9,
      u: [33, 24],
      su: [12, 24],
      f(c, used) {
        if (used) {
          c.oval(12, 3, 30, 21, VIN.m); // the record, half out
          ring(c, 12, 3, 30, 21, VIN.l, (x, y) => x + y < -6 || (x > 5 && y > 3));
          ring(c, 14, 5, 28, 19, VIN.l, (x, y) => (y < -2 && x > 1) || (y > 5 && x > 0));
          ring(c, 16, 7, 26, 17, VIN.hi, (x, y) => y < -2 && x > 1 && x < 4);
          ring(c, 13, 4, 29, 20, VIN.hi, (x, y) => y < -4 && x > 3 && x < 6);
          c.oval(18, 9, 24, 15, LBL.m);
          dots(c, '22,10 23,11 22,11', LBL.l);
          dots(c, '23,13 22,14 23,14', LBL.d);
          c.set(22, 12, hex('#3e5a50'));
          c.set(21, 12, VIN.d);
        }
        sleeve(c, 2, 2, !used);
      },
      s(c, used) {
        c.rect(3, 2, 5, 21, OR.m); // edge on
        c.col(3, 2, 21, OR.l);
        c.col(5, 2, 21, OR.d);
        c.set(4, 2, VIN.m);
        c.set(4, 21, OR.dd);
        dots(c, '3,2 3,3', OR.hi);
        if (!used) return;
        c.rect(6, 3, 7, 20, VIN.m); // the record come out toward us
        c.col(6, 4, 19, VIN.l);
        dots(c, '6,6 6,7 6,8', VIN.hi);
        c.rect(6, 11, 7, 12, LBL.m);
      },
    });

    const GS = { hi: hex('#d0dac8'), l: hex('#aab8a2'), m: hex('#8a9a86'), d: hex('#6a7a6a'), dd: hex('#4e5c50') },
      GG = { hi: hex('#f6ffdc'), l: hex('#d4f67e'), m: hex('#a2de46'), d: hex('#70b02e'), dd: hex('#4c7e24') },
      GCORD = { l: hex('#a8a294'), m: hex('#827c70') };
    add('glow-stick-snapped', {
      res: 3,
      w: 18,
      h: 33,
      need: 'side used sideUsed',
      u: [36, 39],
      f(c, used) {
        const b = c.h - 3,
          x = used ? 16 : 7,
          p = used ? GG : GS;
        ring(c, x - 2, b - 28, x + 5, b - 19, GCORD.m); // the cord it hangs by
        ring(c, x - 2, b - 28, x + 5, b - 19, GCORD.l, (dx, dy) => dx < 0 && dy < 0);
        c.rect(x, b - 20, x + 3, b - 18, hex('#5c605e')); // its cap
        c.row(b - 20, x + 1, x + 2, hex('#8a8e8a'));
        c.col(x, b - 19, b - 18, hex('#7a7e7a'));
        c.col(x + 3, b - 19, b - 18, hex('#3e4240'));
        c.rect(x, b - 17, x + 3, b - 1, p.m); // the tube
        c.row(b, x + 1, x + 2, p.d);
        c.col(x, b - 17, b - 1, p.l);
        c.col(x + 3, b - 17, b - 1, p.d);
        c.col(x + 1, b - 16, b - 3, p.hi);
        c.row(b - 17, x, x + 3, used ? p.l : p.d);
        if (!used) {
          c.col(x + 2, b - 14, b - 4, GS.d); // the little glass phial inside, whole
          dots(c, `${x + 2},${b - 15} ${x + 2},${b - 3}`, GS.dd);
          c.set(x + 1, b - 9, GS.l);
          return;
        }
        dots(c, `${x + 2},${b - 13} ${x + 2},${b - 12} ${x + 2},${b - 7} ${x + 1},${b - 5} ${x + 2},${b - 3}`, GG.l); // the phial in pieces
        dots(c, `${x + 2},${b - 10} ${x + 1},${b - 14}`, hex('#ffffff'));
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        for (let y = 0; y < c.h; y++)
          for (let x = 0; x < c.w; x++) {
            const p = c.get(x, y),
              d = ((x - 17.5) / 12) ** 2 + ((y - (b - 9)) / 15) ** 2,
              pool = ((x - 17.5) / 16) ** 2 + ((y - b) / 2.6) ** 2;
            if (p === C.K) c.set(x, y, hex('#1c3412')); // its own light on its edge
            else if (!p && (d <= 0.3 || pool <= 0.45)) c.set(x, y, [150, 215, 70, 150]); // a pool of green light
            else if (!p && (d <= 1 || pool <= 1)) c.set(x, y, [120, 190, 60, 70]);
          }
      },
    });
  }

  return done();
};
