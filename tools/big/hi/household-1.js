/* Kitchen, bathroom & cellar, part 1 — a crate of bottles and a pair of kitchen scales, drawn again finer than the stage's pixels (see _kit.js). */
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
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** Draw a thing on a canvas of its own size and put it at dx, dy (optionally mirrored). */
  const sub = (c, w, h, dx, dy, fn, flip = false) => {
    const t = canvas(w, h);
    fn(t);
    c.stamp(t, dx, dy, flip);
  };
  /** A ball lit from the upper left. */
  const ball = (c, x0, y0, x1, y1, p) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx,
          v = (y - cy) / ry,
          d = u * u + v * v;
        if (d > 1) continue;
        const t = (u + v) * 0.7 + d * 0.25;
        c.set(x, y, t < -0.62 ? p.hi : t < -0.2 ? p.l : t < 0.45 ? p.m : t < 0.9 ? p.d : p.dd);
      }
  };
  /** A slab with a light top and left edge, a dark bottom and right edge, in the tones of p. */
  const slab = (c, x0, y0, x1, y1, p) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.col(x0, y0, y1, p.l);
    c.row(y1, x0, x1, p.d);
    c.col(x1, y0, y1, p.d);
  };
  /** A thick line. */
  const thick = (c, x0, y0, x1, y1, col, t = 2) => {
    for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) c.line(x0 + i, y0 + j, x1 + i, y1 + j, col);
  };
  /* effects, only ever on empty pixels */
  const e = (c, x, y, col) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < c.w && y < c.h && !c.get(x, y)) c.set(x, y, col);
  };
  /** A soft halo: a checker of the colour on the empty pixels near x, y. */
  const halo = (c, cx, cy, rx, ry, col, step = 2) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (x + y) % step === 0) e(c, x, y, col);
  };
  const ST = P(C.steel),
    IR = { hi: hex('#8a8a96'), l: hex('#62626e'), m: C.iron, d: hex('#383842'), dd: C.ironDark },
    BK = { hi: hex('#7a7688'), l: hex('#4c4856'), m: hex('#34313c'), d: hex('#24212a'), dd: hex('#16141a') },
    WD = { hi: C.woodPale, l: C.woodLight, m: C.wood, d: C.woodDark, dd: hex('#33201a') },
    PW = { hi: hex('#d2b48a'), l: C.woodPale, m: hex('#93714c'), d: hex('#6f5238'), dd: hex('#4a3626') }, // pale wood
    BR = { hi: hex('#e2c878'), l: C.gold, m: C.brass, d: hex('#6e5626'), dd: hex('#4a3a1c') },
    WH = { hi: hex('#f2eee2'), l: C.white, m: hex('#c9c4b4'), d: hex('#9c9788'), dd: hex('#6e6a60') },
    PA = { hi: hex('#e2dac2'), l: C.paper, m: hex('#b0a688'), d: hex('#8a8068'), dd: hex('#5e5848') },
    GL = { hi: hex('#d2e4e4'), l: C.glassLight, m: C.glass, d: hex('#40606c'), dd: hex('#2c4450') },
    RD = { hi: hex('#d86a52'), l: hex('#c84a3a'), m: C.red, d: C.blood, dd: hex('#5e1414') },
    WATER = hex('#7fa6b4'),
    WATERL = hex('#b6d2d6'),
    GLOW = C.glow,
    INKY = hex('#1e1b24');
  /** Draw a thing on a canvas of its own and lay it over on its side: its top comes to the right (or the left). */
  const topple = (c, w, h, dx, dy, fn, left = false) => {
    const t = canvas(w, h);
    fn(t);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const q = t.get(x, y);
        if (q) c.set(dx + (left ? y : h - 1 - y), dy + (left ? w - 1 - x : x), q);
      }
  };

  /* ---------- a crate of bottles ---------- */
  {
    const BT = { hi: hex('#9ec29a'), l: hex('#5e8a62'), m: hex('#3a6044'), d: hex('#264434'), dd: hex('#182c24') };
    const neck = (c, x) => {
      c.rect(x, 5, x + 2, 11, BT.m);
      c.col(x, 5, 11, BT.l);
      c.col(x + 2, 6, 11, BT.d);
      c.rect(x - 1, 9, x + 3, 11, BT.m);
      c.set(x - 1, 9, BT.l);
      c.set(x + 3, 11, BT.d);
      c.rect(x, 2, x + 2, 4, hex('#c8bea3')); // the foil cap
      c.row(2, x, x + 1, hex('#ece6d0'));
      c.set(x + 2, 4, hex('#8a8068'));
    };
    const crate = (c, w, gone) => {
      const x1 = w - 3,
        n = Math.floor((w - 6) / 5);
      for (let i = 0; i < n; i++) if (!gone.includes(i)) neck(c, 4 + i * 5 + (w > 30 ? 1 : 0));
      c.rect(2, 12, x1, 24, PW.m);
      for (const y of [12, 16, 21]) {
        c.rect(2, y, x1, y + 3, PW.m); // three slats
        c.row(y, 2, x1, PW.l);
        c.row(y + 3, 2, x1, PW.dd);
        c.set(4, y + 1, IR.l);
        c.set(x1 - 2, y + 1, IR.l);
        c.set(8 + y, y + 2, PW.d);
      }
      c.rect(2, 12, 3, 24, PW.l); // the corner posts
      c.col(2, 12, 24, PW.hi);
      c.rect(x1 - 1, 12, x1, 24, PW.d);
      const m = Math.round((w - 1) / 2);
      c.rect(m - 3, 17, m + 3, 18, PW.dd); // the hand hole
      c.row(24, 2, x1, PW.dd);
    };
    add('bottle-crate', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      f(c, used) {
        crate(c, 36, used ? [1, 3, 4] : []);
      },
      s(c, used) {
        crate(c, 24, used ? [1, 2] : []);
      },
    });
  }

  /* ---------- kitchen scales ---------- */
  {
    const scales = (c, oy, used, side) => {
      // the brass pan
      c.rect(2, oy + 2, 33, oy + 3, BR.m);
      c.row(oy + 2, 2, 33, BR.hi);
      c.row(oy + 4, 4, 31, BR.m);
      c.row(oy + 5, 7, 28, BR.d);
      c.row(oy + 6, 13, 22, BR.dd);
      c.row(oy + 3, 3, 20, BR.l);
      // the black iron body with its dial
      c.rect(14, oy + 7, 21, oy + 9, BK.m);
      c.poly([[10, oy + 10], [25, oy + 10], [28, oy + 21], [7, oy + 21]], BK.m);
      c.line(10, oy + 10, 7, oy + 21, BK.hi);
      c.line(11, oy + 10, 8, oy + 21, BK.l);
      c.line(25, oy + 10, 28, oy + 21, BK.dd);
      c.rect(5, oy + 22, 30, oy + 24, BK.m);
      c.row(oy + 22, 5, 30, BK.l);
      c.row(oy + 24, 5, 30, BK.dd);
      if (side) {
        // from the side: no dial, the brass rim of it standing out at the left, a cast rib and the adjusting screw
        c.rect(6, oy + 12, 8, oy + 20, BR.m);
        c.col(6, oy + 13, oy + 19, BR.hi);
        c.col(5, oy + 14, oy + 18, WH.l);
        c.col(8, oy + 12, oy + 20, BR.d);
        c.line(17, oy + 10, 17, oy + 21, BK.l);
        c.line(18, oy + 10, 18, oy + 21, BK.dd);
        c.rect(22, oy + 17, 24, oy + 19, BR.m);
        c.set(22, oy + 17, BR.hi);
        c.set(24, oy + 19, BR.dd);
        dots(c, `12,${oy + 13} 12,${oy + 19} 23,${oy + 13}`, BK.hi);
        return;
      }
      c.oval(12, oy + 11, 23, oy + 21, BR.m);
      c.oval(13, oy + 12, 22, oy + 20, WH.l);
      c.oval(13, oy + 12, 19, oy + 16, WH.hi);
      dots(c, `17,${oy + 12} 18,${oy + 12} 13,${oy + 16} 22,${oy + 16} 14,${oy + 13} 21,${oy + 13} 17,${oy + 20}`, BK.m);
      if (used) c.line(17, oy + 16, 21, oy + 18, RD.m);
      else c.line(17, oy + 16, 17, oy + 13, RD.m);
      c.rect(17, oy + 16, 18, oy + 17, BK.m);
    };
    add('kitchen-scales', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 33],
      f(c, used) {
        if (!used) return scales(c, 0, false);
        scales(c, 6, true);
        // flour heaped in the pan
        c.poly([[8, 8], [14, 3], [20, 2], [26, 6], [28, 8]], WH.l);
        c.line(9, 7, 14, 3, WH.hi);
        c.line(14, 3, 20, 2, WH.hi);
        c.line(21, 4, 27, 8, WH.d);
        dots(c, '17,5 22,6 13,6', WH.m);
        dots(c, '5,7 30,7', WH.l);
      },
      s(c, used) {
        if (!used) return scales(c, 0, false, true);
        scales(c, 6, true, true);
        c.poly([[8, 8], [14, 3], [20, 2], [26, 6], [28, 8]], WH.l);
        c.line(9, 7, 14, 3, WH.hi);
        c.line(14, 3, 20, 2, WH.hi);
        c.line(21, 4, 27, 8, WH.d);
        dots(c, '17,5 22,6 13,6', WH.m);
        dots(c, '5,7 30,7', WH.l);
      },
      su: [36, 33],
    });
  }

  return done();
};
