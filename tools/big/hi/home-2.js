/* Home & garden, part 2 — a dustbin, a watering can, a tyre and an upright vacuum cleaner, drawn again finer than the stage's pixels (see _kit.js). */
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

  /* ---------- the dustbin ---------- */
  {
    const G = { hi: hex('#c6cad0'), l: hex('#a4a8b2'), m: C.steel, d: hex('#666a76'), dd: hex('#484a56') };
    const body = (c, cx, open) => {
      for (let y = 9; y <= 30; y++) {
        const r = 11 - ((y - 9) * 2) / 21;
        span(c, cx, y, r, G);
        for (let x = Math.ceil(cx - r) + 1; x <= cx + r - 1; x++) if ((x - cx + 40) % 4 === 0 && y > 11 && y < 28) c.set(x, y, x > cx + 3 ? G.dd : G.d);
      }
      c.row(9, cx - 10, cx + 8, G.hi); // the rolled rim
      c.row(10, cx - 11, cx + 11, G.l);
      c.row(11, cx - 10, cx + 10, G.d);
      c.row(28, cx - 9, cx + 9, G.d);
      c.row(29, cx - 9, cx + 9, G.l);
      c.row(30, cx - 9, cx + 9, G.dd);
      c.rect(cx - 12, 14, cx - 11, 17, G.d); // side handles
      c.rect(cx + 11, 14, cx + 12, 17, G.dd);
      dots(c, `${cx - 6},20 ${cx - 5},21 ${cx + 2},24`, G.dd); // dents
      dots(c, `${cx - 7},25 ${cx - 6},26 ${cx + 5},27`, C.rust);
      if (open) {
        c.oval(cx - 10, 7, cx + 10, 11, G.dd);
        c.row(7, cx - 6, cx + 6, G.l);
      }
    };
    const lid = (c, cx) => {
      c.row(8, cx - 12, cx + 12, G.d);
      c.row(7, cx - 12, cx + 12, G.m);
      c.row(7, cx - 12, cx - 2, G.l);
      c.row(6, cx - 10, cx + 10, G.m);
      c.row(6, cx - 9, cx - 1, G.hi);
      c.row(5, cx - 7, cx + 7, G.l);
      c.row(5, cx + 3, cx + 7, G.d);
      c.rect(cx - 3, 2, cx + 3, 3, IR.m); // the handle
      c.row(2, cx - 3, cx + 1, IR.hi);
      c.rect(cx - 3, 4, cx - 2, 4, IR.m);
      c.rect(cx + 2, 4, cx + 3, 4, IR.d);
    };
    const rubbish = (c, cx) => {
      c.oval(cx - 9, 4, cx + 8, 10, hex('#5a4a3a'));
      art(c, cx - 8, 2, ['....ww.....g....', '...wWww...gG.b..', '..wwwWw.ppgGbbB.', '.rrwwwwpPpgGbBB.', 'rRrrnnwppPgnnBBn', '.rRnnnnnpnnnnnn.'], {
        w: WH.l, W: WH.d, g: hex('#4f6b3c'), G: C.leaf, b: C.bone, B: hex('#a89e84'), p: PA.m, P: PA.d, r: RD.m, R: RD.d, n: hex('#4a3a2e'),
      });
      c.row(10, cx - 11, cx + 11, G.l);
      c.row(11, cx - 10, cx + 10, G.d);
    };
    add('bin', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      u: [45, 33],
      f(c, used) {
        body(c, 16, used);
        if (!used) return lid(c, 16);
        rubbish(c, 16);
        // the lid leaning against the bin
        c.poly([[31, 13], [33, 12], [42, 30], [39, 30]], G.m);
        c.line(31, 13, 39, 30, G.hi);
        c.line(32, 13, 40, 30, G.l);
        c.line(34, 14, 42, 30, G.dd);
        c.rect(38, 19, 39, 22, IR.m);
        c.set(40, 20, IR.d);
        c.set(40, 21, IR.d);
      },
    });
  }

  /* ---------- the watering can (the main picture is its side) ---------- */
  {
    const Z = { hi: hex('#c8d0c8'), l: hex('#a2aca6'), m: hex('#7e8a86'), d: hex('#5a6664'), dd: hex('#3e4848') };
    const sideCan = (c, ox, oy) => {
      // the spout, from low on the body up to the rose
      c.poly([[ox + 13, oy + 18], [ox + 13, oy + 21], [ox + 5, oy + 9], [ox + 7, oy + 8]], Z.m);
      c.line(ox + 7, oy + 8, ox + 13, oy + 17, Z.l);
      c.line(ox + 5, oy + 10, ox + 12, oy + 21, Z.d);
      c.poly([[ox + 2, oy + 7], [ox + 5, oy + 4], [ox + 8, oy + 7], [ox + 5, oy + 10]], Z.l); // the rose
      c.line(ox + 2, oy + 7, ox + 5, oy + 4, Z.hi);
      dots(c, `${ox + 3},${oy + 7} ${ox + 4},${oy + 6} ${ox + 5},${oy + 5}`, Z.dd);
      c.line(ox + 5, oy + 10, ox + 8, oy + 7, Z.d);
      // the body
      for (let y = oy + 9; y <= oy + 24; y++) for (let x = ox + 13; x <= ox + 28; x++) c.set(x, y, tone(Z, (x - ox - 20.5) / 8));
      c.row(oy + 9, ox + 13, ox + 28, Z.hi);
      c.row(oy + 10, ox + 13, ox + 28, Z.d);
      c.row(oy + 21, ox + 13, ox + 28, Z.d);
      c.row(oy + 24, ox + 13, ox + 28, Z.dd);
      c.col(ox + 15, oy + 11, oy + 20, Z.hi);
      dots(c, `${ox + 22},${oy + 15} ${ox + 23},${oy + 16} ${ox + 18},${oy + 22}`, C.rust);
      // the hoop over the top and the grip behind
      thick(c, ox + 14, oy + 8, ox + 18, oy + 3, Z.m, 2);
      c.rect(ox + 18, oy + 2, ox + 25, oy + 3, Z.m);
      c.row(oy + 2, ox + 18, ox + 25, Z.l);
      thick(c, ox + 25, oy + 3, ox + 28, oy + 8, Z.d, 2);
      c.rect(ox + 29, oy + 11, ox + 32, oy + 12, Z.m);
      c.rect(ox + 32, oy + 12, ox + 33, oy + 19, Z.d);
      c.rect(ox + 29, oy + 19, ox + 32, oy + 20, Z.d);
    };
    const frontCan = (c, oy) => {
      lathe(c, 13, [[oy + 9, 9], [oy + 24, 9]], Z);
      c.row(oy + 9, 4, 22, Z.hi);
      c.row(oy + 10, 4, 22, Z.d);
      c.row(oy + 21, 4, 22, Z.d);
      c.row(oy + 24, 4, 22, Z.dd);
      // the hoop
      c.rect(6, oy + 4, 7, oy + 8, Z.m);
      c.rect(19, oy + 4, 20, oy + 8, Z.d);
      c.rect(7, oy + 2, 19, oy + 3, Z.m);
      c.row(oy + 2, 8, 18, Z.hi);
      // the rose, pointing at us
      c.oval(8, oy + 11, 18, oy + 20, Z.d);
      c.oval(9, oy + 11, 17, oy + 19, Z.l);
      c.oval(10, oy + 12, 14, oy + 15, Z.hi);
      for (let y = oy + 12; y <= oy + 18; y += 2) for (let x = 10 + ((y - oy) % 4 === 0 ? 0 : 1); x <= 16; x += 2) if (c.get(x, y)) c.set(x, y, Z.dd);
    };
    const drops = (c, x0, y0, x1, y1, seed) => {
      const r = rnd(seed);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (r() < 0.3) e(c, x, y, r() < 0.4 ? WATERL : WATER);
    };
    add('watering-can', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 27,
      u: [45, 27],
      su: [27, 30],
      f(c, used) {
        sideCan(c, used ? 9 : 0, 0);
      },
      s(c, used) {
        frontCan(c, 0);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          for (let i = 0; i < 7; i++) {
            const x = 11 - i * 1.2,
              y0 = 9 + i;
            for (let y = y0; y <= 24; y++) if ((y + i * 3) % 5 < 3) e(c, x - (y - y0) * 0.35, y, (y + i) % 3 ? WATER : WATERL);
          }
          c.row(24, 2, 9, WATER);
        } else {
          for (let x = 9; x <= 17; x += 2) for (let y = 21; y <= 27; y++) if ((y + x) % 4 < 3) c.set(x, y, (y + x) % 3 ? WATER : WATERL);
        }
      },
    });
  }

  /* ---------- the tyre ---------- */
  {
    const RB = { hi: hex('#6e6a78'), l: hex('#4a4652'), m: hex('#33303a'), d: hex('#24212a'), dd: hex('#17151b') };
    const flat = (c) => {
      c.oval(2, 2, 33, 15, RB.m);
      c.oval(2, 2, 33, 11, RB.l);
      c.oval(4, 3, 31, 10, RB.m);
      c.oval(9, 4, 26, 9, RB.dd);
      c.oval(11, 6, 24, 9, hex('#0f0e13'));
      for (let x = 3; x <= 32; x += 3) {
        const y = Math.round(8.5 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 17.5) / 16) ** 2)));
        c.col(x, y - 2, y, RB.dd);
      }
      c.row(3, 10, 20, RB.hi);
    };
    add('tyre', {
      res: 3,
      w: 36,
      h: 30,
      need: 'side used sideUsed',
      sw: 18,
      u: [36, 18],
      su: [36, 18],
      f(c, used) {
        if (used) return flat(c);
        const cx = 17.5,
          cy = 14.5;
        for (let y = 2; y <= 27; y++)
          for (let x = 2; x <= 33; x++) {
            const u = (x - cx) / 16,
              v = (y - cy) / 13,
              d = Math.sqrt(u * u + v * v);
            if (d > 1 || d < 0.44) continue;
            const t = (u + v) * 0.7;
            let col = d > 0.86 ? (t < -0.3 ? RB.l : t > 0.5 ? RB.dd : RB.d) : d < 0.56 ? (t < 0 ? RB.d : RB.l) : t < -0.45 ? RB.l : t < 0.5 ? RB.m : RB.d;
            if (d > 0.86 && Math.round(Math.atan2(v, u) * 12) % 2 === 0) col = RB.dd; // the tread
            c.set(x, y, col);
          }
        dots(c, '8,6 9,5 10,5 11,4', RB.hi);
      },
      s(c, used) {
        if (used) return flat(c);
        for (let y = 2; y <= 27; y++) {
          const r = y < 5 ? 3 + (y - 2) : y > 24 ? 3 + (27 - y) : 6;
          for (let x = Math.ceil(8.5 - r); x <= 8.5 + r; x++) c.set(x, y, x < 5 ? RB.l : x > 12 ? RB.d : RB.m);
          if (y > 2 && y < 27) {
            const k = y % 4;
            c.set(5 + k, y, RB.dd); // a zig-zag tread
            c.set(12 - k, y, RB.dd);
            if (k === 0) c.row(y, 7, 10, RB.dd);
          }
        }
        c.col(4, 7, 14, RB.hi);
      },
    });
  }

  /* ---------- the upright vacuum cleaner (the main picture is its side) ---------- */
  {
    const V = { hi: hex('#d87a62'), l: hex('#c2513f'), m: hex('#a2382e'), d: hex('#7a2622'), dd: hex('#521a1a') },
      BAG = P(hex('#6e5a52'));
    const sideVac = (c, ox, lit) => {
      // the handle, leaning back
      thick(c, ox + 14, 24, ox + 21, 5, ST.m, 2);
      c.line(ox + 14, 24, ox + 21, 5, ST.hi);
      c.rect(ox + 20, 2, ox + 26, 4, BK.m); // the grip
      c.row(2, ox + 20, ox + 25, BK.hi);
      c.rect(ox + 25, 5, ox + 26, 6, BK.d);
      // the dust bag on the handle
      c.poly([[ox + 15, 22], [ox + 18, 10], [ox + 23, 12], [ox + 21, 24]], BAG.m);
      c.line(ox + 16, 21, ox + 19, 11, BAG.l);
      c.line(ox + 22, 13, ox + 21, 23, BAG.d);
      c.line(ox + 18, 16, ox + 21, 17, BAG.d);
      // the motor housing and the head
      c.oval(ox + 8, 20, ox + 22, 31, V.m);
      c.oval(ox + 9, 20, ox + 18, 26, V.l);
      c.oval(ox + 11, 21, ox + 15, 23, V.hi);
      c.rect(ox + 2, 26, ox + 20, 31, V.m);
      c.row(26, ox + 3, ox + 12, V.l);
      c.rect(ox + 2, 27, ox + 3, 31, V.l);
      c.rect(ox + 2, 30, ox + 20, 31, V.d);
      c.rect(ox + 2, 32, ox + 8, 33, BK.m); // the brush strip
      c.row(33, ox + 2, ox + 8, BK.dd);
      c.rect(ox + 5, 28, ox + 9, 29, lit ? C.flameLight : V.dd); // the lamp
      if (lit) c.set(ox + 5, 28, hex('#fff2b0'));
      c.oval(ox + 16, 28, ox + 23, 33, BK.m); // the wheel
      c.oval(ox + 18, 29, ox + 21, 32, ST.m);
      c.set(ox + 19, 30, ST.hi);
    };
    const frontVac = (c, lit) => {
      c.rect(11, 5, 12, 22, ST.m);
      c.col(11, 5, 22, ST.hi);
      c.rect(8, 2, 15, 4, BK.m);
      c.row(2, 8, 14, BK.hi);
      c.poly([[8, 10], [15, 10], [17, 22], [6, 22]], BAG.m);
      c.line(8, 10, 6, 22, BAG.l);
      c.line(15, 10, 17, 22, BAG.d);
      c.row(15, 8, 15, BAG.d);
      c.oval(5, 19, 18, 30, V.m);
      c.oval(6, 19, 13, 25, V.l);
      c.oval(8, 20, 11, 22, V.hi);
      c.rect(2, 26, 21, 31, V.m);
      c.row(26, 3, 20, V.l);
      c.rect(2, 30, 21, 31, V.d);
      c.rect(8, 27, 15, 28, lit ? C.flameLight : V.dd);
      if (lit) c.row(27, 8, 10, hex('#fff2b0'));
      c.rect(2, 32, 21, 33, BK.m);
      c.row(33, 2, 21, BK.dd);
      for (let x = 3; x <= 20; x += 2) c.set(x, 32, BK.l);
    };
    add('vacuum-cleaner', {
      res: 3,
      w: 30,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      u: [39, 36],
      su: [33, 36],
      f(c, used) {
        sideVac(c, used ? 9 : 0, used);
        if (used) {
          // the flex, across the floor
          art(c, 2, 28, ['.kk......', 'k..k.....', 'k...kk...', '......kkk', '.......kk'].map((r) => r), { k: BK.l });
          c.rect(2, 32, 4, 33, BK.m);
          c.set(1, 32, ST.l);
        }
      },
      s(c, used) {
        frontVac(c, used);
        if (used) {
          art(c, 21, 28, ['.....kk..', '....k..k.', '...k...k.', 'kkk.....k', '.......kk'], { k: BK.l });
          c.rect(28, 32, 30, 33, BK.m);
        }
      },
    });
  }

  return done();
};
