/* Machines & old technology, part 1 — a great gear, a signal lamp, a cylinder phonograph, a stopped wall clock and a metronome, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the big gear ---------- */
  {
    const RI = { hi: hex('#a8866a'), l: hex('#84624a'), m: hex('#644838'), d: hex('#48342c'), dd: hex('#2e2220') };
    add('gear-big', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side',
      sw: 15,
      f(c) {
        const cx = 17.5,
          cy = 17.5;
        for (let y = 2; y <= 33; y++)
          for (let x = 2; x <= 33; x++) {
            const u = x - cx,
              v = y - cy,
              d = Math.hypot(u, v),
              a = Math.atan2(v, u),
              tooth = Math.cos(a * 12) > 0.1;
            if (d > (tooth ? 15.7 : 13)) continue;
            const t = (u + v) / 22;
            let col = t < -0.45 ? RI.l : t < 0.4 ? RI.m : RI.d;
            if (d > 13) col = t < -0.2 ? RI.hi : t < 0.5 ? RI.l : RI.d;
            else if (d > 12) col = RI.dd;
            else if (d > 9.5) col = t < -0.3 ? RI.l : RI.m;
            else if (d > 4.5) col = Math.abs(Math.sin(a * 2 + 0.78)) < 0.3 || Math.abs(Math.cos(a * 2 + 0.78)) < 0.3 ? (t < 0 ? RI.l : RI.m) : hex('#1e1b24');
            else if (d > 1.8) col = t < -0.1 ? RI.hi : RI.l;
            else col = hex('#16141a');
            c.set(x, y, col);
          }
        dots(c, '8,12 9,11 24,26 25,27 12,25 26,10', hex('#a8623a')); // rust
        dots(c, '9,12 25,26', hex('#c88a5a'));
      },
      s(c) {
        for (let y = 2; y <= 33; y++) {
          const k = Math.cos(((y - 17.5) / 15.5) * Math.PI * 3.0) > 0.1;
          c.rect(k ? 4 : 5, y, k ? 10 : 9, y, y < 6 ? RI.l : y > 28 ? RI.d : RI.m);
          c.set(k ? 4 : 5, y, RI.hi);
          c.set(k ? 10 : 9, y, RI.dd);
          if (!k) c.row(y, 6, 8, RI.dd);
        }
        c.rect(3, 14, 11, 21, RI.l); // the hub
        c.col(3, 14, 21, RI.hi);
        c.col(11, 14, 21, RI.dd);
        c.rect(2, 16, 12, 19, RI.m);
        c.row(16, 2, 12, RI.hi);
        dots(c, '6,9 7,25', hex('#a8623a'));
      },
    });
  }

  /* ---------- the signal lamp ---------- */
  add('signal-lamp', {
    res: 3,
    w: 30,
    h: 33,
    need: 'used',
    f(c, used) {
      const L = used ? { hi: hex('#d8f6c8'), l: hex('#8ad080'), m: hex('#4f9a4a'), d: hex('#2e6a34'), dd: hex('#1c4424') } : { hi: hex('#ffd0a0'), l: hex('#f0603a'), m: hex('#c8342a'), d: hex('#8f1d1d'), dd: hex('#5e1414') };
      // the chimney and its cap
      c.rect(12, 2, 17, 3, BK.l);
      c.rect(13, 4, 16, 6, BK.m);
      c.row(2, 12, 16, BK.hi);
      // the case
      c.rect(5, 7, 24, 24, BK.m);
      c.rect(6, 6, 23, 6, BK.l);
      c.col(5, 7, 24, BK.hi);
      c.col(6, 7, 24, BK.l);
      c.rect(23, 7, 24, 24, BK.dd);
      c.row(24, 5, 24, BK.dd);
      dots(c, '7,8 22,8 7,23 22,23', ST.m); // rivets
      // the hood over the lens, the lens
      c.oval(7, 8, 22, 23, BK.dd);
      c.oval(8, 9, 21, 22, IR.l);
      ball(c, 9, 10, 20, 21, L);
      c.row(8, 9, 20, BK.l);
      c.rect(8, 7, 21, 8, BK.l);
      // the bracket and the post
      c.rect(12, 25, 17, 26, IR.m);
      c.rect(13, 27, 16, 33, IR.m);
      c.col(13, 27, 33, IR.hi);
      c.col(16, 27, 33, IR.dd);
      c.rect(10, 32, 19, 33, IR.d);
      c.row(32, 10, 18, IR.l);
      c.rect(25, 12, 26, 18, BK.m); // a carrying handle at the side
      c.rect(26, 13, 27, 17, BK.d);
    },
    after(c, view, used) {
      halo(c, 14, 15, 14, 12, used ? hex('#4f9a4a') : hex('#b3342c'), 4);
    },
  });

  /* ---------- the cylinder phonograph (the main picture is its side) ---------- */
  {
    const WAXC = P(hex('#4a3428'));
    add('phonograph-cylinder', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side',
      sw: 24,
      f(c) {
        // the horn: from the reproducer out and up to its wide mouth
        for (let x = 4; x <= 24; x++) {
          const t = (24 - x) / 20,
            cy = 19 - t * 8,
            r = 1.2 + t * t * 8.5;
          for (let y = Math.ceil(cy - r); y <= cy + r; y++) c.set(x, y, tone(BR, (y - cy) / r));
        }
        c.oval(2, 2, 7, 20, BR.l);
        c.oval(3, 4, 6, 18, BR.dd);
        c.col(2, 7, 15, BR.hi);
        c.rect(23, 18, 26, 21, ST.m); // the reproducer
        c.row(18, 23, 26, ST.hi);
        // the mandrel and the wax cylinder
        c.rect(14, 22, 30, 26, WAXC.m);
        c.row(22, 14, 30, WAXC.hi);
        c.row(23, 14, 30, WAXC.l);
        c.row(26, 14, 30, WAXC.dd);
        for (let x = 15; x <= 30; x += 2) c.set(x, 24, WAXC.d); // the groove
        c.rect(12, 21, 13, 27, ST.m);
        c.rect(31, 21, 32, 27, ST.d);
        c.col(12, 21, 27, ST.hi);
        // the box, the crank
        slab(c, 9, 28, 33, 33, WD);
        c.row(28, 9, 33, WD.hi);
        c.row(31, 10, 32, WD.d);
        c.rect(8, 32, 34, 33, WD.dd);
        c.rect(19, 30, 23, 30, BR.l);
        c.rect(33, 29, 34, 30, ST.m);
        c.rect(34, 25, 35, 29, ST.m);
        c.clearRect(34, 0, 35, 36);
        c.rect(32, 24, 33, 25, WD.l);
      },
      s(c) {
        // from the front: the mouth of the horn
        c.oval(2, 2, 21, 21, BR.m);
        c.oval(2, 2, 19, 18, BR.l);
        c.oval(4, 4, 19, 19, BR.d);
        c.oval(6, 6, 17, 17, BR.dd);
        c.oval(8, 8, 15, 15, hex('#2e2414'));
        c.oval(10, 10, 13, 13, INKY);
        dots(c, '5,6 6,5 7,4 4,8', BR.hi);
        c.rect(10, 22, 13, 25, ST.m);
        c.rect(5, 24, 18, 26, WAXC.m);
        c.row(24, 5, 18, WAXC.l);
        slab(c, 3, 27, 20, 33, WD);
        c.row(27, 3, 20, WD.hi);
        c.rect(2, 32, 21, 33, WD.dd);
        c.rect(9, 29, 14, 30, BR.l);
        c.row(30, 9, 14, BR.d);
      },
    });
  }

  /* ---------- the stopped wall clock ---------- */
  {
    const FACE = { hi: hex('#f2eee2'), l: hex('#e4dfd0'), m: hex('#cfc8b4'), d: hex('#a8a08a') };
    add('wall-clock-stopped', {
      res: 3,
      w: 36,
      h: 33,
      need: 'side used',
      sw: 15,
      f(c, used) {
        ball(c, 3, 2, 32, 30, WD);
        c.oval(5, 4, 30, 28, WD.dd);
        c.oval(6, 5, 29, 27, FACE.l);
        c.oval(6, 5, 24, 20, FACE.hi);
        c.oval(22, 18, 29, 27, FACE.m);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          c.set(17.5 + Math.cos(a) * 10, 16 + Math.sin(a) * 9.4, INKY);
          if (i % 3 === 0) c.set(17.5 + Math.cos(a) * 9, 16 + Math.sin(a) * 8.4, INKY);
        }
        if (!used) {
          thick(c, 17, 16, 17, 9, INKY, 1);
          c.line(18, 16, 18, 9, INKY);
          c.line(17, 16, 23, 16, INKY);
          c.line(17, 17, 23, 17, INKY);
        } else {
          // the hands have dropped
          c.line(17, 16, 16, 24, INKY);
          c.line(18, 16, 17, 24, INKY);
          c.line(18, 16, 20, 21, INKY);
          c.line(19, 16, 21, 21, INKY);
        }
        c.rect(17, 15, 18, 17, BR.m);
        // the cracked glass
        const G = hex('#8ab0b0');
        c.line(24, 7, 20, 12, G);
        c.line(20, 12, 22, 15, G);
        c.line(20, 12, 15, 11, G);
        if (used) {
          c.line(22, 15, 27, 20, G);
          c.line(15, 11, 10, 14, G);
          c.line(10, 14, 9, 19, G);
        }
        c.rect(16, 30, 19, 30, WD.dd);
      },
      s(c) {
        c.rect(4, 4, 8, 28, WD.m);
        c.rect(5, 2, 8, 30, WD.m);
        c.col(4, 5, 27, WD.l);
        c.col(8, 2, 30, WD.d);
        c.rect(9, 5, 10, 27, GL.l); // the glass, bulging
        c.col(11, 8, 24, GL.m);
        c.set(10, 9, GL.hi);
        c.set(10, 10, GL.hi);
        c.rect(2, 3, 3, 5, IR.m); // the nail it hangs from
        c.row(30, 5, 8, WD.dd);
      },
    });
  }

  /* ---------- the metronome ---------- */
  {
    const body = (c, x0, x1, tx0, tx1) => {
      for (let y = 3; y <= 33; y++) {
        const t = (y - 3) / 30,
          a = Math.round(tx0 + (x0 - tx0) * t),
          b = Math.round(tx1 + (x1 - tx1) * t);
        c.row(y, a, b, WD.m);
        c.set(a, y, WD.hi);
        c.set(a + 1, y, WD.l);
        c.set(b, y, WD.dd);
        c.set(b - 1, y, WD.d);
      }
      c.row(3, tx0, tx1, WD.hi);
      c.rect(x0 - 1, 31, x1 + 1, 33, WD.d); // the plinth
      c.row(31, x0 - 1, x1 + 1, WD.l);
      c.row(33, x0 - 1, x1 + 1, WD.dd);
    };
    add('metronome', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used',
      sw: 24,
      f(c, used) {
        body(c, 4, 25, 12, 17);
        // the open front: the scale behind the rod
        c.poly([[13, 6], [16, 6], [19, 28], [10, 28]], hex('#2a1c16'));
        c.rect(14, 7, 15, 27, PA.l);
        for (let y = 8; y <= 26; y += 2) c.set(14, y, INKY);
        c.rect(12, 29, 17, 30, BR.m);
        // the rod and its sliding weight
        const tx = used ? 24 : 12,
          ty = used ? 4 : 2;
        c.line(15, 28, tx, ty, ST.hi);
        c.line(14, 28, tx - 1, ty, ST.m);
        const wx = Math.round(15 + (tx - 15) * 0.6),
          wy = Math.round(28 + (ty - 28) * 0.6);
        c.rect(wx - 2, wy - 2, wx + 1, wy + 1, BR.m);
        c.row(wy - 2, wx - 2, wx + 1, BR.hi);
        c.col(wx + 1, wy - 1, wy + 1, BR.d);
      },
      s(c) {
        body(c, 4, 19, 9, 14);
        c.line(8, 12, 6, 26, WD.d); // the door's edge
        c.rect(20, 22, 22, 23, BR.m); // the winding key
        c.rect(21, 20, 22, 25, BR.l);
        c.col(11, 0, 2, ST.m);
        c.clearRect(11, 0, 11, 1);
      },
    });
  }

  return done();
};
