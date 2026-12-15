/* Ordinary: commodities, part 1 — trays of tomatoes, a creel of herring, wartime ration boxes, a steel keg and a bundle of tallow candles, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- trays of tomatoes ---------- */
  {
    const TM = { hi: hex('#e88a6a'), l: hex('#cf4b38'), m: hex('#b3342c'), d: hex('#8a2222'), dd: hex('#5e1616') };
    /** One tray, w wide and 8 high, its top left corner at x, y. */
    const tray = (c, x, y, w, seed = 0) => {
      c.rect(x + 2, y + 1, x + w - 3, y + 3, hex('#3a1c18'));
      for (let i = x + 2; i + 3 <= x + w - 3; i += 4) {
        const o = (i + seed) % 3 === 0 ? 1 : 0;
        c.rect(i, y + o, i + 3, y + 3, TM.m);
        c.rect(i, y + o, i + 2, y + 1 + o, TM.l);
        c.set(i + 1, y + o, TM.hi);
        c.set(i + 3, y + 3, TM.d);
        if ((i + seed) % 2) c.set(i + 2, y + o, C.leafLight);
      }
      c.rect(x + 2, y + 4, x + w - 3, y + 6, PW.m);
      c.row(y + 4, x + 2, x + w - 3, PW.l);
      c.row(y + 6, x + 2, x + w - 3, PW.d);
      c.set(x + 6 + (seed % 5), y + 5, PW.d);
      c.set(x + w - 9, y + 5, PW.dd);
      c.row(y + 7, x + 1, x + w - 2, PW.dd);
      c.rect(x, y, x + 1, y + 7, PW.l); // corner posts
      c.col(x, y, y + 7, PW.hi);
      c.rect(x + w - 2, y, x + w - 1, y + 7, PW.d);
    };
    const split = (c, x, y) => {
      c.oval(x - 2, y + 3, x + 7, y + 5, hex('#7a1c1c')); // the juice
      c.rect(x, y, x + 4, y + 4, TM.m);
      c.rect(x + 1, y, x + 3, y + 1, TM.l);
      c.rect(x + 2, y + 1, x + 3, y + 3, hex('#e0a070'));
      c.set(x + 2, y + 2, C.flameLight);
      c.set(x + 5, y + 4, hex('#e0a070'));
      c.set(x - 1, y + 4, TM.l);
    };
    const stack = (c, x, w, n, seed) => {
      for (let i = 0; i < n; i++) tray(c, x, c.h - 3 - 7 - i * 8, w, seed + i * 3);
    };
    add('tomato-trays-stacked', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      u: [84, 30],
      su: [66, 30],
      f(c, used) {
        stack(c, 2, 32, used ? 2 : 3, 1);
        if (used) {
          split(c, 38, 22);
          tray(c, 48, 20, 32, 7);
        }
      },
      s(c, used) {
        stack(c, 2, 23, used ? 2 : 3, 2);
        if (used) {
          split(c, 29, 22);
          tray(c, 39, 20, 23, 8);
        }
      },
    });
  }

  /* ---------- a creel of herring ---------- */
  {
    const WK = { hi: hex('#c8a870'), l: hex('#a8855c'), m: hex('#86683f'), d: hex('#5e4a2e'), dd: hex('#3e3020') },
      FI = { hi: hex('#e6ecee'), l: hex('#b4c0c8'), m: hex('#8494a2'), d: hex('#56667a'), dd: hex('#34405a') };
    /** A herring lying along x0..x1 at y, head to the left (or right). */
    const fish = (c, x0, y, len, right = false) => {
      const X = (i) => (right ? x0 + len - 1 - i : x0 + i);
      for (let i = 0; i < len; i++) {
        const t = i / (len - 1),
          r = t < 0.2 ? 1 : t < 0.7 ? 1.5 : t < 0.88 ? 0.5 : 1.5;
        for (let j = -Math.ceil(r - 0.5); j <= Math.floor(r); j++) c.set(X(i), y + j, j < 0 ? FI.d : j === 0 ? FI.l : FI.m);
      }
      c.set(X(1), y, INKY);
      c.set(X(3), y, FI.hi);
      c.set(X(5), y, FI.hi);
      c.set(X(len - 1), y, null);
    };
    const weave = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (!c.get(x, y)) continue;
          const k = ((x >> 1) + (y >> 1)) % 2;
          const t = (x - x0) / (x1 - x0);
          c.set(x, y, k ? (t < 0.3 ? WK.hi : t < 0.75 ? WK.l : WK.m) : t < 0.3 ? WK.m : t < 0.75 ? WK.d : WK.dd);
        }
    };
    const upright = (c) => {
      for (let y = 10; y <= 24; y++) {
        const r = 14 - ((y - 10) * 3.5) / 14;
        c.row(y, Math.ceil(17.5 - r), Math.floor(17.5 + r), WK.m);
      }
      weave(c, 3, 12, 32, 24);
      c.rect(3, 9, 32, 11, WK.l); // the rim
      c.row(9, 3, 32, WK.hi);
      c.row(11, 4, 31, WK.dd);
      for (let x = 4; x <= 31; x += 3) c.set(x, 10, WK.d);
      c.row(24, 8, 27, WK.dd);
      // the heap of fish
      c.oval(5, 4, 30, 11, FI.dd);
      fish(c, 6, 8, 13);
      fish(c, 17, 8, 13, true);
      fish(c, 9, 5, 12, true);
      fish(c, 14, 3, 12);
      fish(c, 19, 6, 10);
      dots(c, '8,15 21,18 14,21 26,14', FI.hi); // scales stuck to the wicker
    };
    const tipped = (c) => {
      for (let x = 2; x <= 22; x++) {
        const r = 7 + ((x - 2) * 3.5) / 20;
        c.col(x, Math.ceil(15.5 - r), 24, WK.m);
      }
      weave(c, 2, 6, 20, 24);
      c.oval(18, 5, 25, 24, WK.l);
      c.oval(19, 6, 24, 23, hex('#2a2018'));
      c.col(18, 9, 20, WK.hi);
      fish(c, 20, 20, 12);
      fish(c, 22, 17, 11, true);
      fish(c, 30, 22, 13, true);
      fish(c, 36, 19, 11);
      fish(c, 43, 23, 12);
      fish(c, 27, 23, 9);
      dots(c, '5,12 11,18 15,10 48,24 34,24', FI.hi);
    };
    add('creel-of-herring', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      u: [57, 27],
      f(c, used) {
        used ? tipped(c) : upright(c);
      },
    });
  }

  /* ---------- wartime ration boxes ---------- */
  {
    const BF = { hi: hex('#d8c090'), l: hex('#c2a878'), m: hex('#a88e60'), d: hex('#84704a'), dd: hex('#5a4c34') },
      WB = { l: hex('#6e7050'), m: hex('#55583e'), d: hex('#3c3e2c') },
      TIN = P(hex('#8a8c84'));
    const boxes = (c, w, used) => {
      const x0 = 2,
        x1 = w - 3,
        b = c.h - 3;
      const one = (xa, y0, xb, y1) => {
        slab(c, xa, y0, xb, y1, BF);
        c.row(y0 + 2, xa + 1, xb - 1, BF.d); // the taped flap
        c.rect(xb - 7, y0 + 4, xb - 3, y0 + 5, BF.dd); // a stencilled number, worn blank
        c.set(xb - 5, y0 + 4, BF.m);
        c.set(xa + 3, y1 - 1, BF.d);
      };
      one(x0, b - 7, x1, b);
      one(x0 + 1, b - 16, x1, b - 8);
      const ty = b - 25;
      if (!used) one(x0, ty, x1 - 1, b - 17);
      else {
        slab(c, x0, ty + 3, x1 - 1, b - 17, BF);
        c.rect(x0 + 1, ty + 3, x1 - 2, ty + 4, BF.dd);
        // torn flaps
        c.poly([[x0, ty + 3], [x0 - 0, ty - 3], [x0 + 2, ty - 4], [x0 + 3, ty + 3]], BF.l);
        c.set(x0 + 1, ty - 5, BF.l);
        c.poly([[x1 - 4, ty + 3], [x1 - 2, ty - 2], [x1 - 1, ty - 1], [x1 - 1, ty + 3]], BF.d);
        // tins, a bar of chocolate, biscuits
        const m = Math.min(x1 - 12, x0 + 14);
        c.rect(x0 + 5, ty - 3, x0 + 9, ty + 3, TIN.m);
        c.col(x0 + 5, ty - 3, ty + 3, TIN.hi);
        c.row(ty - 3, x0 + 5, x0 + 9, TIN.l);
        c.col(x0 + 9, ty - 2, ty + 3, TIN.d);
        c.rect(x0 + 10, ty - 1, x0 + 13, ty + 3, TIN.d);
        c.row(ty - 1, x0 + 10, x0 + 13, TIN.l);
        c.rect(m, ty - 5, m + 4, ty + 3, hex('#4a2c20')); // chocolate
        c.rect(m, ty - 1, m + 4, ty + 3, hex('#8a8c84'));
        c.col(m, ty - 5, ty - 2, hex('#6e4630'));
        c.set(m + 2, ty - 4, hex('#6e4630'));
        if (w > 30) {
          c.rect(m + 7, ty - 2, m + 12, ty + 3, PA.l); // a packet of biscuits
          c.row(ty - 2, m + 7, m + 12, PA.hi);
          c.rect(m + 8, ty, m + 11, ty + 1, RD.d);
        }
      }
      // webbing straps
      const top = used ? b - 16 : ty;
      for (const x of w > 30 ? [x0 + 7, x1 - 11] : [x0 + 5, x1 - 8]) {
        c.rect(x, top, x + 2, b, WB.m);
        c.col(x, top, b, WB.l);
        for (let y = top + 1; y <= b; y += 2) c.set(x + 1, y, WB.d);
        c.rect(x, b - 11, x + 2, b - 10, BR.m); // a buckle
      }
    };
    add('ration-boxes-wartime', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      u: [36, 39],
      su: [27, 39],
      f(c, used) {
        boxes(c, 36, used);
      },
      s(c, used) {
        boxes(c, 27, used);
      },
    });
  }

  /* ---------- a steel beer keg ---------- */
  {
    const SS = { hi: hex('#d6dade'), l: hex('#aeb2ba'), m: hex('#8b8e98'), d: hex('#62656f'), dd: hex('#43454e') };
    const keg = (c, ox, oy) => {
      const cx = ox + 14.5;
      lathe(c, cx, [[oy + 4, 11], [oy + 7, 12]], BK);
      lathe(c, cx, [[oy + 8, 12], [oy + 29, 12]], SS);
      lathe(c, cx, [[oy + 30, 12], [oy + 33, 11]], BK);
      for (const y of [oy + 14, oy + 22]) {
        span(c, cx, y, 13, SS);
        span(c, cx, y + 1, 13, SS);
        c.row(y, ox + 3, ox + 20, SS.hi);
        c.row(y + 2, ox + 3, ox + 26, SS.dd);
      }
      c.col(ox + 6, oy + 9, oy + 13, SS.hi);
      c.col(ox + 6, oy + 17, oy + 21, SS.hi);
      c.col(ox + 6, oy + 25, oy + 29, SS.hi);
      c.rect(ox + 8, oy + 5, ox + 12, oy + 6, hex('#16141a')); // hand holes in the rubber
      c.rect(ox + 17, oy + 5, ox + 21, oy + 6, hex('#16141a'));
      dots(c, `${ox + 16},${oy + 18} ${ox + 17},${oy + 19} ${ox + 18},${oy + 19} ${ox + 11},${oy + 27} ${ox + 12},${oy + 27}`, SS.dd); // dents
      dots(c, `${ox + 16},${oy + 19} ${ox + 11},${oy + 28}`, SS.hi);
      c.rect(ox + 12, oy + 2, ox + 17, oy + 3, SS.m); // the valve
      c.row(oy + 2, ox + 12, ox + 15, SS.hi);
    };
    add('beer-keg-steel', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      u: [42, 51],
      f(c, used) {
        if (!used) return keg(c, 0, 0);
        keg(c, 6, 15);
        // the coupler, its lever and a hose
        c.rect(18, 10, 23, 16, BK.m);
        c.col(18, 10, 16, BK.hi);
        c.rect(17, 13, 24, 14, SS.m);
        c.row(13, 17, 21, SS.hi);
        c.rect(12, 8, 20, 9, SS.m);
        c.row(8, 12, 19, SS.hi);
        c.rect(10, 7, 12, 10, BK.m);
        const H = hex('#a8b49a'),
          HD = hex('#7a8670');
        const pts = [[21, 9], [22, 5], [26, 2], [31, 3], [35, 8], [37, 16], [38, 30], [38, 47]];
        for (let i = 0; i < pts.length - 1; i++) {
          thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], HD, 2);
          c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], H);
        }
        // foam
        const F = hex('#ece6d0'),
          FD = hex('#c4b890');
        c.rect(15, 16, 26, 18, F);
        dots(c, '14,18 15,19 16,19 16,20 25,19 26,19 26,20 26,21 27,18 20,19 16,22 26,24', F);
        dots(c, '17,18 22,18 25,18 16,21 26,22', FD);
      },
    });
  }

  /* ---------- a bundle of tallow candles ---------- */
  {
    const TL = { hi: hex('#ece0a8'), l: hex('#d8c88a'), m: hex('#bca866'), d: hex('#94804a'), dd: hex('#665832') },
      WICK = hex('#5a5040');
    const candle = (c, x, len, seed) => {
      c.col(x + 1, 6, 9, WICK);
      const y1 = 9 + len;
      for (let y = 9; y <= y1; y++) {
        const fat = y - 9 > 3 + (seed % 3);
        c.set(x + 1, y, TL.m);
        if (fat || y > 10) c.set(x, y, TL.l);
        if (fat) c.set(x + 2, y, TL.d);
      }
      c.col(x, 13 + (seed % 4), 13 + (seed % 4) + 5, TL.hi);
      c.set(x + 1, y1 + 1, TL.d); // a drip at the tip
      c.set(x + 1, y1, TL.l);
    };
    const stick = (c, x0, x1) => {
      c.rect(x0, 3, x1, 5, WD.m);
      c.row(3, x0, x1, WD.l);
      c.row(5, x0, x1, WD.d);
      c.set(x0 + 4, 4, WD.d);
      c.set(x1 - 6, 4, WD.dd);
    };
    add('bundle-of-tallow-candles', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 15,
      f(c, used) {
        stick(c, 2, 24);
        [20, 22, 19, 22, 21, 20].forEach((len, i) => {
          const x = 3 + i * 4 - (i > 2 ? 1 : 0) + (i > 4 ? 1 : 0);
          if (used && i === 3) {
            c.col(x + 1, 6, 8, WICK); // the cut wick
            c.set(x + 2, 9, WICK);
            return;
          }
          candle(c, x, len, i * 5 + 1);
          c.rect(x, 2, x + 2, 2, WICK); // the wick over the stick
          c.set(x + 1, 3, WICK);
        });
      },
      s(c, used) {
        c.oval(5, 2, 9, 6, WD.m); // the end of the stick
        c.oval(6, 3, 8, 5, WD.l);
        c.set(7, 4, WD.d);
        c.row(2, 4, 10, WICK);
        if (!used) {
          candle(c, 3, 21, 3);
          candle(c, 9, 20, 6);
          c.set(4, 5, WICK);
          c.set(10, 5, WICK);
        } else {
          candle(c, 3, 21, 3); // its fellow cut away
          c.col(10, 3, 7, WICK);
          c.set(11, 8, WICK);
          candle(c, 8, 17, 8);
          dots(c, '8,9 9,9 10,9 8,10 9,10 10,10', null);
        }
      },
    });
  }

  return done();
};
