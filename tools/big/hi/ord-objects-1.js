/* Ordinary: objects, part 1 — things to drink from, bottles, kitchen things, small lights, papers and books,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;

  /* ---------- helpers ---------- */
  /** Five tones of one material: highlight, light, mid, dark, deep shadow. */
  const P = (m, o = {}) => ({ hi: o.hi || lite(lite(m)), l: o.l || lite(m), m, d: o.d || dark(m), dd: o.dd || dark(dark(m)) });
  /** One row of a round thing: flat bands of tone, light from the upper left. p: a palette, or (x, y, t) => colour. */
  const span = (c, cx, y, r, p) => {
    const x0 = Math.ceil(cx - r),
      x1 = Math.floor(cx + r);
    for (let x = x0; x <= x1; x++) {
      const t = (x - cx) / (r || 1);
      c.set(x, y, typeof p === 'function' ? p(x, y, t) : t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
    }
  };
  /** A thing turned on a lathe: pts = [[y, half width], …] from the top down, straight between the points. */
  const lathe = (c, cx, pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i],
        [y1, r1] = pts[i + 1];
      for (let y = y0; y <= y1; y++) span(c, cx, y, y1 === y0 ? r0 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), p);
    }
  };
  /** The tone of a round thing at t (-1 left edge … 1 right edge), as a factor for a patterned surface. */
  const round = (col, t) => mix(col, t < -0.8 ? 0.92 : t < -0.36 ? 1.16 : t < 0.3 ? 1 : t < 0.72 ? 0.78 : 0.6);
  /** Draw a standing thing on a canvas of its own and lay it down on c: its top to the left, its left side up. */
  const laid = (c, w, h, draw, ox, oy) => {
    const t = canvas(w, h);
    draw(t);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (t.get(x, y)) c.set(ox + y, oy + x, t.get(x, y));
  };
  /** …or turned by deg (clockwise) about its middle, the middle put on cx, cy of c. */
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
  const tone = (p, t) => (t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
  const STEAM = blend(C.ash, C.white, 0.55),
    SMOKE = C.ash;
  /** A thread of steam or smoke rising from x, y (drawn after the outline, so it stays a thread). */
  const wisp = (c, x, y, n, col = STEAM, th = 1) => {
    const sway = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0, -1, -1];
    for (let i = 0; i < n; i++) for (let t = 0; t < th; t++) c.set(x + sway[i % sway.length] + t, y - i, i >= n - 3 ? blend(col, C.stoneDark, 0.45) : col);
  };
  const FL = C.flameLight,
    FO = C.flame,
    FW = hex('#f4e9b0'),
    FB = hex('#4d6a8c');
  /** A small flame standing on x (its middle), y (its foot), h high and w wide (odd): a teardrop, pale at the heart. */
  const flame = (c, x, y, h, w = 3) => {
    const r = (w - 1) / 2;
    for (let i = 0; i < h; i++) {
      const t = i / h,
        k = i === 0 ? Math.max(0, r - 1) : t < 0.5 ? r : t < 0.72 ? Math.max(0, r - 1) : t < 0.86 && r > 1 ? 1 : 0;
      for (let d = -k; d <= k; d++) c.set(x + d, y - i, Math.abs(d) < k && t < 0.6 ? (Math.abs(d) < k - 1 || (r === 1 && i > 0) ? FW : FL) : FO);
      if (k === 1 && r === 1 && t < 0.5) c.set(x, y - i, FL);
    }
    c.set(x, y, FB);
  };

  /* ---------- to drink from ---------- */
  {
    const EN = { hi: hex('#e2e0d6'), l: hex('#cfcdc2'), m: hex('#b9b8ae'), d: hex('#96958f'), dd: hex('#77766f') },
      BL = hex('#4a5f86'),
      IR = C.ironDark,
      TEA = hex('#4a2e1c');
    const mug = (c, cx, used, side) => {
      const bot = c.h - 3,
        top = bot - 19,
        x0 = Math.ceil(cx - 6.5),
        x1 = Math.floor(cx + 6.5);
      if (side) {
        c.rect(x1 + 1, top + 7, x1 + 2, top + 8, EN.d); // the handle, edge-on behind
        c.rect(x1 + 1, top + 9, x1 + 1, top + 13, EN.dd);
        c.rect(x1 + 1, top + 14, x1 + 2, top + 15, EN.dd);
      } else {
        c.rect(16, top + 6, 19, top + 7, EN.m); // the handle: a strap bent in a D, a hole in it
        c.row(top + 6, 16, 19, EN.l);
        c.rect(20, top + 7, 21, top + 14, EN.m);
        c.col(20, top + 8, top + 13, EN.d);
        c.set(20, top + 7, EN.l);
        c.rect(16, top + 14, 20, top + 15, EN.d);
        c.row(top + 15, 16, 19, EN.dd);
        c.clear(21, top + 14);
        c.set(18, top + 6, BL);
        c.set(19, top + 6, BL);
      }
      lathe(
        c,
        cx,
        [
          [top + 3, 6.5],
          [bot - 1, 6.5],
          [bot, 5.5],
        ],
        EN,
      );
      c.row(bot - 1, x0 + 1, x1 - 1, EN.d); // the rolled foot
      c.row(bot - 1, x0 + 7, x1, EN.dd);
      c.col(x0 + 3, top + 8, bot - 5, EN.hi); // the shine of the glaze
      c.col(x0 + 2, top + 9, top + 12, EN.hi);
      c.set(x0 + 3, bot - 3, EN.hi);
      /* the mouth, seen from just above: a blue rim, the far wall inside */
      c.oval(x0, top + 1, x1, top + 6, dark(BL));
      c.oval(x0, top, x1, top + 5, BL);
      c.oval(x0 + 1, top + 1, x1 - 1, top + 4, EN.dd);
      c.row(top + 1, x0 + 4, x1 - 3, EN.d);
      c.row(top + 2, x0 + 8, x1 - 2, EN.d);
      c.set(x0 + 2, top, lite(BL));
      c.set(x0 + 3, top, lite(BL));
      c.set(x0 + 4, top, lite(BL));
      if (used) {
        c.oval(x0 + 1, top + 2, x1 - 1, top + 4, TEA);
        c.row(top + 2, x0 + 3, x1 - 3, TEA);
        c.row(top + 3, x0 + 3, x0 + 5, hex('#6a4426'));
        c.set(x0 + 4, top + 2, hex('#8a6038'));
      }
      /* chips: the enamel flaked to black iron, a breath of rust under each */
      const chip = (x, y, big) => {
        c.set(x, y, IR);
        c.set(x + 1, y, C.K);
        c.set(x + 1, y + 1, IR);
        if (big) {
          c.set(x + 2, y, IR);
          c.set(x, y + 1, C.K);
          c.set(x + 2, y + 1, IR);
          c.set(x + 1, y + 2, IR);
          c.set(x + 2, y + 2, C.rust);
        } else c.set(x, y + 1, C.rust);
      };
      if (side) {
        chip(x0 + 8, top + 4, false);
        chip(x0 + 3, bot - 8, true);
        c.set(x0 + 10, bot, IR);
      } else {
        chip(x0 + 4, top + 4, false);
        chip(x0 + 8, bot - 9, true);
        c.set(x0 + 2, bot, IR);
        c.set(x0 + 3, bot, IR);
        c.set(x0 + 11, top + 10, IR);
      }
    };
    add('enamel-mug-chipped', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [24, 36],
      sw: 20,
      su: [20, 36],
      f: (c, used) => mug(c, 8.5, used, false),
      s: (c, used) => mug(c, 9.5, used, true),
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 8 : 9;
        wisp(c, x, 14, 12, STEAM, 2);
        wisp(c, x + 3, 12, 6, STEAM, 1);
      },
    });
  }
  {
    const PW = { hi: hex('#b9bcc2'), l: hex('#9da0a6'), m: hex('#7f8288'), d: hex('#5c5e66'), dd: hex('#3d3f46') },
      FR = hex('#c9bf9c'),
      FD = hex('#a59a78'),
      ALE = hex('#6a4426');
    const body = (c, cx) => {
      lathe(
        c,
        cx,
        [
          [8, 4.5],
          [18, 5],
          [19, 5],
          [20, 5.5],
          [21, 5.5],
        ],
        PW,
      );
      const x0 = cx - 4;
      c.row(12, x0 - 0, x0 + 8, PW.dd); // two turned rings, tarnish in them
      c.row(13, x0 + 1, x0 + 4, PW.l);
      c.row(19, x0 - 1, x0 + 9, PW.dd);
      c.row(20, x0 - 1, x0 + 3, PW.l);
      c.col(x0 + 1, 9, 11, PW.hi);
      c.col(x0 + 1, 14, 17, PW.hi);
    };
    const lid = (c, cx) => {
      span(c, cx, 2, 1.5, PW);
      span(c, cx, 3, 3, PW);
      span(c, cx, 4, 4, PW);
      span(c, cx, 5, 4.5, PW);
      span(c, cx, 6, 5, PW);
      span(c, cx, 7, 5, PW);
      c.row(7, cx - 5, cx + 5, PW.dd); // the seam under the lid
      c.row(6, cx - 4, cx, PW.l);
      c.set(cx - 2, 3, PW.hi);
      c.set(cx - 3, 4, PW.hi);
      c.set(cx - 1, 2, PW.hi);
    };
    const froth = (c, cx) => {
      c.oval(cx - 4, 5, cx + 4, 9, FR);
      c.row(9, cx - 3, cx + 3, FD);
      c.set(cx - 2, 6, C.white);
      c.set(cx - 1, 5, C.white);
      c.set(cx + 1, 7, FD);
      c.set(cx + 3, 7, FD);
      c.set(cx - 3, 8, FD);
      c.set(cx + 2, 6, hex('#8a7f60'));
      c.set(cx, 8, hex('#8a7f60'));
      c.col(cx - 3, 10, 12, FR); // froth running down the side
      c.set(cx - 3, 13, FD);
      c.set(cx + 2, 10, ALE);
    };
    const handle = (c) => {
      c.rect(12, 8, 14, 9, PW.m);
      c.row(8, 12, 14, PW.l);
      c.rect(14, 10, 15, 15, PW.m);
      c.col(14, 10, 15, PW.d);
      c.rect(13, 16, 14, 17, PW.d);
      c.set(12, 17, PW.dd);
      c.set(12, 18, PW.dd);
    };
    add('tankard-pewter-lidded', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      u: [21, 24],
      sw: 15,
      f(c, used) {
        handle(c);
        body(c, 7);
        c.set(5, 15, PW.dd); // a dent
        c.set(6, 16, PW.dd);
        c.set(5, 16, PW.d);
        c.set(6, 17, PW.l);
        if (!used) {
          lid(c, 7);
          c.rect(12, 5, 13, 7, PW.m); // the thumb-piece on its hinge
          c.rect(13, 3, 14, 4, PW.l);
          c.set(14, 4, PW.d);
          c.set(12, 7, PW.dd);
        } else {
          froth(c, 7);
          c.poly(
            [
              [12, 7],
              [17, 2],
              [18, 3],
              [18, 6],
              [16, 8],
              [14, 8],
            ],
            PW.d,
          ); // the lid thrown back on its hinge
          c.line(12, 7, 17, 2, PW.l);
          c.line(13, 7, 17, 3, PW.m);
          c.set(18, 5, PW.dd);
          c.set(17, 7, PW.dd);
          c.set(18, 2, PW.m);
          c.set(15, 9, PW.m);
          c.set(16, 9, PW.dd);
        }
      },
      s(c, used) {
        body(c, 7);
        c.set(8, 15, PW.dd);
        c.set(9, 16, PW.dd);
        c.set(9, 15, PW.d);
        if (!used) {
          c.rect(9, 2, 10, 4, PW.dd); // the thumb-piece behind the dome
          c.set(9, 2, PW.d);
          lid(c, 7);
        } else {
          c.oval(3, 2, 11, 8, PW.d); // the inside of the lid, standing up behind
          c.oval(4, 3, 10, 7, PW.dd);
          c.row(2, 5, 9, PW.l);
          c.set(5, 4, PW.d);
          c.set(6, 3, PW.d);
          froth(c, 7);
        }
      },
    });
  }
  {
    const W = { hi: hex('#9a7046'), l: hex('#7a5334'), m: hex('#5c3d26'), d: hex('#43291a'), dd: hex('#2e1f16') },
      S = { l: hex('#aba89c'), m: hex('#8d8a80'), d: hex('#66645c') },
      PT = hex('#8c8a78'),
      PL = hex('#a4a28e'),
      PD = hex('#6f6d5e');
    add('mazer-bowl-wooden', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      u: [27, 24],
      f(c, used) {
        const b = c.h - 3,
          t = b - 13,
          cx = 11.5;
        lathe(
          c,
          cx,
          [
            [t + 4, 10],
            [t + 7, 9.5],
            [t + 9, 8],
            [t + 10, 6.5],
            [t + 11, 4.5],
            [t + 12, 3.5],
            [t + 13, 4.5],
          ],
          W,
        );
        c.row(t + 12, 8, 15, W.dd); // the turned foot
        c.row(t + 13, 8, 11, W.l);
        c.row(t + 9, 6, 12, W.d); // rings left by the lathe
        c.row(t + 8, 4, 7, W.hi);
        c.row(t + 10, 13, 17, W.dd);
        c.set(5, t + 9, W.hi);
        c.set(15, t + 8, W.dd);
        c.set(16, t + 8, W.dd);
        c.oval(2, t + 1, 21, t + 7, S.d); // the band round the rim
        c.oval(2, t, 21, t + 6, S.m);
        c.row(t, 6, 12, S.l);
        c.row(t + 1, 3, 6, S.l);
        c.set(17, t + 7, hex('#4f4d46'));
        c.set(9, t + 7, S.m);
        c.set(13, t + 7, hex('#4f4d46'));
        c.oval(3, t + 1, 20, t + 5, W.d); // the hollow
        if (!used) {
          c.row(t + 1, 6, 17, W.dd);
          c.row(t + 2, 4, 9, W.dd);
          c.row(t + 4, 9, 18, W.m);
          c.row(t + 5, 8, 15, W.m);
          c.rect(10, t + 3, 13, t + 4, S.m); // the boss in the bottom
          c.set(10, t + 3, S.l);
          c.set(13, t + 4, S.d);
          c.set(11, t + 3, C.white);
        } else {
          c.oval(3, t + 1, 20, t + 5, PT);
          c.row(t + 1, 7, 15, PL);
          c.row(t + 2, 5, 8, PL);
          c.set(9, t + 4, PL);
          c.set(10, t + 4, PL);
          c.set(15, t + 3, PD);
          c.set(16, t + 3, PD);
          c.set(6, t + 4, PD);
          c.set(12, t + 2, hex('#b8a26a')); // a bit of turnip
          c.set(8, t + 3, hex('#6a7a4a')); // a leaf
          /* the horn spoon leaning in it */
          c.line(14, t + 3, 22, t - 5, C.bone);
          c.line(15, t + 3, 23, t - 5, hex('#a89c7c'));
          c.line(14, t + 2, 21, t - 5, C.bone);
          c.rect(22, t - 6, 23, t - 5, C.bone);
          c.set(23, t - 6, hex('#a89c7c'));
          c.set(22, t - 6, C.white);
          c.set(17, t - 1, C.white);
          c.row(t + 4, 13, 16, PD);
        }
      },
    });
  }
  {
    const LE = { hi: hex('#a87a50'), l: hex('#8a6040'), m: hex('#6e4a2e'), d: hex('#523522'), dd: hex('#3a2418') },
      TH = hex('#3a2a20'),
      WD = hex('#a8855c'),
      ST = hex('#b09068'),
      WA = hex('#8fb0b8'),
      WL = hex('#c4dadc');
    /** Darken what is drawn in a box: the leather where it has been wet. */
    const wet = (c, x0, y0, x1, y1, rag) => {
      for (let x = x0; x <= x1; x++) for (let y = y0 + (rag ? [0, 1, 1, 0, -1, 0, 1][x % 7] : 0); y <= y1; y++) if (c.get(x, y)) c.set(x, y, mix(c.get(x, y), 0.76));
    };
    /** Stitches just inside the left edge of what is drawn. */
    const stitch = (c, y0, y1) => {
      for (let y = y0; y <= y1; y += 2) for (let x = 0; x < c.w; x++) if (c.get(x, y)) {
        c.set(x + 1, y, ST);
        break;
      }
    };
    const rell = (c, cx, cy, a, b, deg, col, only) => {
      const co = Math.cos((deg * Math.PI) / 180),
        si = Math.sin((deg * Math.PI) / 180);
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          const u = (x - cx) * co + (y - cy) * si,
            v = -(x - cx) * si + (y - cy) * co;
          if ((u / a) ** 2 + (v / b) ** 2 <= 1 && (!only || c.get(x, y))) c.set(x, y, col);
        }
    };
    const stream = (c, x, y0, y1) => {
      c.rect(x, y0, x + 1, y1, WA);
      c.col(x, y0, y1 - 1, WL);
      c.set(x + 1, y0 + 2, WL);
      c.row(y1, x - 3, x + 4, WA); // where it lands
      c.row(y1, x - 1, x + 1, WL);
      c.set(x - 2, y1 - 1, WA);
      c.set(x + 3, y1 - 1, WA);
      c.set(x - 3, y1 - 3, WL);
      c.set(x + 4, y1 - 2, WL);
    };
    add('water-skin-leather', {
      res: 3,
      w: 18,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [30, 30],
      su: [18, 30],
      f(c, used) {
        if (!used) {
          c.col(5, 3, 9, TH); // the thong it hangs by
          c.set(6, 2, TH);
          c.set(7, 2, TH);
          c.set(6, 3, hex('#5a4030'));
          lathe(
            c,
            8.5,
            [
              [7, 2],
              [10, 2],
              [13, 4],
              [17, 6],
              [21, 6.5],
              [23, 5.5],
              [24, 3.5],
            ],
            LE,
          );
          c.rect(7, 4, 10, 6, WD); // the stopper
          c.row(4, 6, 11, lite(WD));
          c.col(10, 5, 6, dark(WD));
          c.set(11, 4, WD);
          c.row(9, 6, 11, TH); // the thong bound round the neck
          c.set(6, 10, TH);
          c.line(8, 11, 6, 14, LE.d); // gathers below the neck
          c.line(10, 11, 11, 14, LE.dd);
          c.rect(5, 15, 6, 17, LE.hi);
          c.set(5, 18, LE.hi);
          c.set(7, 14, LE.hi);
          wet(c, 2, 20, 15, 24, true);
          stitch(c, 12, 23);
          for (let x = 6; x <= 11; x += 2) c.set(x, 23, ST);
        } else {
          rell(c, 18.5, 9.5, 9.5, 5.5, -35, LE.dd);
          rell(c, 21, 12, 6, 5, 0, LE.dd);
          rell(c, 17.5, 8.8, 9, 5, -35, LE.d, true);
          rell(c, 20, 11, 5.5, 4.5, 0, LE.d, true);
          rell(c, 17, 8, 8.5, 4, -35, LE.m, true);
          rell(c, 19, 10, 4.5, 3.5, 0, LE.m, true);
          rell(c, 17, 6.5, 6, 1.8, -35, LE.l, true);
          c.line(14, 12, 19, 9, LE.dd); // the slack fold where it sags
          c.line(15, 13, 18, 11, LE.d);
          c.line(20, 8, 23, 7, LE.d);
          c.set(15, 6, LE.hi);
          c.set(16, 5, LE.hi);
          c.set(17, 5, LE.hi);
          c.poly(
            [
              [9, 13],
              [12, 16],
              [8, 20],
              [5, 17],
            ],
            LE.m,
          ); // the neck, turned down
          c.line(9, 13, 5, 17, LE.l);
          c.line(12, 16, 8, 20, LE.dd);
          c.line(11, 15, 7, 19, LE.d);
          c.line(10, 12, 13, 15, TH);
          c.line(5, 18, 7, 20, LE.dd);
          for (let i = 0; i < 5; i++) c.set(13 + i * 2, 15 + (i > 2 ? 1 : 0) + (i > 3 ? -1 : 0), ST);
          wet(c, 5, 15, 12, 20, false);
          stream(c, 5, 20, 27);
          c.rect(12, 23, 14, 25, WD); // the stopper hanging on its thong
          c.row(23, 12, 14, lite(WD));
          c.col(14, 24, 25, dark(WD));
        }
      },
      s(c, used) {
        if (!used) {
          c.col(5, 3, 9, TH);
          c.set(6, 2, TH);
          lathe(
            c,
            7,
            [
              [7, 1.5],
              [10, 1.5],
              [13, 3],
              [17, 4.5],
              [21, 4.5],
              [23, 3.5],
              [24, 2],
            ],
            LE,
          );
          c.rect(6, 4, 8, 6, WD);
          c.row(4, 5, 9, lite(WD));
          c.col(8, 5, 6, dark(WD));
          c.row(9, 5, 9, TH);
          c.col(7, 11, 24, LE.dd); // the seam down its edge
          for (let y = 12; y <= 23; y += 2) {
            c.set(6, y, ST);
            c.set(8, y + 1, ST);
          }
          c.col(4, 15, 18, LE.hi);
          wet(c, 2, 20, 12, 24, true);
        } else {
          lathe(
            c,
            8.5,
            [
              [2, 3.5],
              [4, 5.5],
              [9, 6],
              [13, 4],
              [16, 2],
              [20, 2],
            ],
            LE,
          );
          c.row(2, 7, 10, LE.d); // slack at the top
          c.row(3, 6, 9, LE.l);
          c.col(8, 3, 18, LE.dd);
          for (let y = 4; y <= 15; y += 2) {
            c.set(7, y, ST);
            c.set(9, y + 1, ST);
          }
          c.col(5, 6, 9, LE.hi);
          c.row(17, 6, 11, TH);
          c.row(20, 7, 10, LE.dd);
          wet(c, 2, 13, 15, 20, false);
          stream(c, 8, 21, 27);
        }
      },
      after(c, view, used) {
        if (view === 'used') c.line(12, 17, 13, 22, LE.m);
      },
    });
  }
  {
    const R = hex('#8c4038'),
      G = hex('#3f5a3e'),
      GD = hex('#2a3f2c'),
      Y = hex('#b09a62'),
      AL = { hi: hex('#c6c9cc'), l: hex('#a9adb0'), m: hex('#8f9296'), d: hex('#6a6d72'), dd: hex('#4a4c52') },
      CORK = hex('#9a7a50'),
      SOUP = hex('#a05a28');
    const flask = (c, cx, open, scratch) => {
      const bot = c.h - 3;
      const tartan = (x, y, t) => {
        const u = x - cx + 5,
          v = bot - y,
          vx = u === 2 || u === 3 || u === 7 || u === 8,
          hy = v % 8 === 3 || v % 8 === 4;
        return round(vx && hy ? GD : vx || hy ? G : u === 5 || v % 8 === 0 ? ((u + v) % 2 ? Y : R) : R, t);
      };
      lathe(
        c,
        cx,
        [
          [bot - 19, 5],
          [bot - 2, 5],
        ],
        tartan,
      );
      lathe(
        c,
        cx,
        [
          [bot - 1, 5],
          [bot, 5],
        ],
        AL,
      ); // the tin foot
      c.row(bot - 1, cx - 5, cx + 5, AL.dd);
      c.row(bot - 20, cx - 4, cx + 4, AL.dd); // the collar
      if (scratch) {
        c.line(cx - 2, bot - 15, cx + 2, bot - 8, AL.l); // a scratch through the tartan to the tin
        c.line(cx - 1, bot - 15, cx + 3, bot - 8, GD);
        c.set(cx - 3, bot - 5, AL.m);
        c.set(cx - 2, bot - 4, AL.m);
      }
      if (!open) {
        lathe(
          c,
          cx,
          [
            [bot - 28, 3],
            [bot - 27, 4],
            [bot - 21, 4],
          ],
          AL,
        ); // the cup screwed on for a lid
        c.row(bot - 22, cx - 4, cx + 4, AL.d);
        c.row(bot - 21, cx - 4, cx - 1, AL.hi);
        c.col(cx - 2, bot - 27, bot - 24, AL.hi);
        c.set(cx + 1, bot - 26, AL.dd); // a dent
        c.set(cx + 2, bot - 25, AL.dd);
        c.set(cx + 1, bot - 25, AL.d);
        c.set(cx + 2, bot - 24, AL.hi);
      } else {
        lathe(
          c,
          cx,
          [
            [bot - 22, 4],
            [bot - 21, 4],
          ],
          AL,
        );
        lathe(
          c,
          cx,
          [
            [bot - 25, 3],
            [bot - 23, 3],
          ],
          AL,
        ); // the neck with its screw thread
        c.row(bot - 23, cx - 3, cx + 3, AL.dd);
        c.row(bot - 25, cx - 2, cx + 2, C.night);
        c.row(bot - 24, cx - 3, cx - 1, AL.hi);
      }
    };
    add('thermos-flask-tartan', {
      res: 3,
      w: 15,
      h: 33,
      need: 'side used sideUsed',
      u: [27, 36],
      su: [15, 39],
      f(c, used) {
        const bot = c.h - 3;
        flask(c, 7, used, false);
        if (!used) return;
        lathe(
          c,
          19.5,
          [
            [bot - 7, 4.5],
            [bot, 3.5],
          ],
          AL,
        ); // the cup set down beside it
        c.oval(15, bot - 9, 24, bot - 6, AL.l);
        c.oval(16, bot - 8, 23, bot - 7, SOUP);
        c.row(bot - 8, 17, 20, hex('#c07a38'));
        c.set(21, bot - 7, hex('#d9a03a'));
        c.set(18, bot - 7, hex('#7a3f1c'));
        c.col(17, bot - 4, bot - 2, AL.hi);
        c.set(21, bot - 3, AL.dd);
        c.rect(13, bot - 1, 15, bot, CORK); // the cork
        c.row(bot - 1, 13, 14, lite(CORK));
        c.set(15, bot, dark(CORK));
      },
      s: (c, used) => flask(c, 7, used, true),
      after(c, view, used) {
        if (view === 'used') {
          wisp(c, 18, c.h - 12, 11);
          wisp(c, 21, c.h - 13, 7);
        }
        if (view === 'sideUsed') {
          wisp(c, 6, c.h - 30, 9);
          wisp(c, 8, c.h - 31, 5);
        }
      },
    });
  }
  {
    const PW = { hi: hex('#c0c3c9'), l: hex('#a9adb4'), m: hex('#868990'), d: hex('#64666e'), dd: hex('#4f5158') },
      AM = hex('#b87a2a');
    const cap = (c, x, y) => {
      c.rect(x, y, x + 4, y + 3, PW.m); // knurled
      for (let i = 0; i <= 4; i += 2) c.col(x + i, y + 1, y + 3, PW.l);
      c.col(x + 4, y + 1, y + 3, PW.d);
      c.row(y, x, x + 4, PW.hi);
      c.set(x + 4, y, PW.l);
    };
    const capOpen = (c, x, y) => {
      c.rect(x, y, x + 3, y + 4, PW.m); // swung over on its hinge, lying on its side
      for (let i = 0; i <= 4; i += 2) c.row(y + i, x, x + 2, PW.l);
      c.col(x + 3, y, y + 4, PW.d);
      c.col(x, y + 1, y + 3, C.night);
    };
    add('hip-flask-dented', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [24, 24],
      su: [15, 24],
      f(c, used) {
        c.row(7, 5, 15, PW.l);
        c.row(8, 3, 17, PW.m);
        c.rect(2, 9, 18, 19, PW.m);
        c.row(20, 3, 17, PW.d);
        c.row(21, 4, 16, PW.dd);
        c.rect(3, 9, 6, 19, PW.l); // the curve of the face: light down the left, dark down the right
        c.row(8, 4, 7, PW.l);
        c.col(4, 10, 17, PW.hi);
        c.set(5, 9, PW.hi);
        c.rect(15, 9, 18, 19, PW.d);
        c.col(18, 9, 19, PW.dd);
        c.set(16, 8, PW.d);
        c.set(17, 8, PW.d);
        c.row(19, 12, 17, PW.dd);
        for (const [x, y] of [[8, 14], [8, 13], [8, 12], [9, 11], [10, 10], [11, 10], [12, 10]]) c.set(x, y, PW.dd); // the big dent: a shadow above, a glint below
        for (const [x, y] of [[9, 12], [9, 13], [10, 11], [11, 11], [9, 14], [10, 12], [12, 11], [10, 13]]) c.set(x, y, PW.d);
        for (const [x, y] of [[13, 16], [12, 17], [11, 17], [13, 15], [10, 17]]) c.set(x, y, PW.hi);
        c.set(6, 18, PW.d); // scratches
        c.set(7, 19, PW.d);
        c.set(13, 20, PW.dd);
        c.row(6, 9, 11, PW.dd); // the neck
        if (!used) {
          cap(c, 8, 2);
          c.rect(13, 4, 13, 6, PW.dd); // the hinge
        } else {
          c.row(5, 9, 11, C.night);
          c.row(4, 8, 12, PW.l);
          c.set(12, 4, PW.d);
          c.row(5, 8, 8, PW.m);
          c.row(5, 12, 12, PW.d);
          capOpen(c, 14, 2);
          c.rect(13, 5, 13, 6, PW.dd);
          c.set(7, 5, AM); // a drop of amber at the neck
          c.set(7, 6, AM);
          c.set(6, 7, AM);
          c.set(7, 4, lite(AM));
        }
      },
      s(c, used) {
        c.rect(5, 7, 8, 9, PW.m); // a thin sliver, curved to sit against the hip
        c.rect(4, 10, 7, 18, PW.m);
        c.rect(5, 19, 8, 21, PW.m);
        c.col(4, 10, 18, PW.l);
        c.col(5, 7, 9, PW.l);
        c.col(5, 19, 21, PW.l);
        c.col(7, 10, 18, PW.d);
        c.col(8, 7, 9, PW.d);
        c.col(8, 19, 21, PW.dd);
        c.col(4, 12, 15, PW.hi);
        c.row(21, 6, 8, PW.dd);
        c.set(6, 13, PW.dd); // the dent, seen edge-on
        c.set(6, 14, PW.d);
        c.set(7, 15, PW.hi);
        c.row(6, 6, 7, PW.dd);
        if (!used) {
          c.rect(5, 2, 7, 5, PW.m);
          c.row(2, 5, 7, PW.hi);
          c.col(5, 3, 5, PW.l);
          c.col(7, 3, 5, PW.d);
          c.set(8, 5, PW.dd);
        } else {
          c.row(4, 5, 8, PW.l);
          c.row(5, 6, 7, C.night);
          c.set(5, 5, PW.m);
          c.set(8, 5, PW.d);
          capOpen(c, 9, 2);
          c.set(4, 5, AM);
          c.set(4, 6, lite(AM));
        }
      },
      after(c, view, used) {
        /* the little chain from the cap to the shoulder */
        const pts = view === 'front' ? [[14, 3], [15, 4], [16, 5], [16, 6], [16, 7]] : view === 'used' ? [[18, 7], [17, 8], [17, 9]] : view === 'side' ? [[9, 4], [9, 5], [9, 6], [9, 7]] : [[11, 7], [10, 8], [9, 8]];
        pts.forEach(([x, y], i) => c.set(x, y, i % 2 ? PW.dd : PW.hi));
      },
    });
  }

  /* ---------- bottles ---------- */
  {
    const GL = { hi: hex('#dfe9df'), l: hex('#a9c2b4'), m: hex('#7f9a8e'), d: hex('#5f7a70'), dd: hex('#465c54') },
      MK = { hi: hex('#f2eedf'), l: hex('#e6e2d2'), m: hex('#d9d5c4'), d: hex('#bdb9a8'), dd: hex('#a3a092') },
      CR = hex('#d8cf9e'),
      FO = { hi: hex('#e2e4e6'), l: hex('#c4c6c8'), m: hex('#a4a6aa'), d: hex('#7f8288'), dd: hex('#5c5e66') };
    const shape = [
      [5, 2.5],
      [8, 2.5],
      [11, 5],
      [21, 5],
    ];
    add('milk-bottle-foil-cap', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      f(c, used) {
        const level = used ? 15 : 5;
        lathe(c, 7, shape, (x, y, t) => {
          const p = y < level || y > 20 || Math.abs(t) > 0.78 ? GL : MK;
          return t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd;
        });
        c.row(21, 3, 11, GL.d); // the thick foot of the glass
        c.row(20, 3, 11, GL.l);
        c.row(20, 8, 11, GL.m);
        c.col(4, 12, 18, GL.hi); // shine
        c.set(5, 12, GL.hi);
        c.set(5, 10, GL.hi);
        c.set(6, 6, GL.hi);
        if (!used) {
          c.row(5, 5, 9, CR); // the cream at the top of the milk
          c.row(6, 5, 9, CR);
          c.set(9, 6, dark(CR));
          span(c, 7, 2, 2.5, FO); // the foil cap, crimped round the lip
          span(c, 7, 3, 3.5, FO);
          span(c, 7, 4, 3.5, FO);
          c.set(4, 4, FO.d);
          c.set(6, 4, FO.d);
          c.set(8, 4, FO.dd);
          c.set(10, 4, FO.dd);
          c.set(7, 2, C.night); // pecked through by a bird
          c.set(8, 2, C.night);
          c.set(8, 3, C.night);
          c.set(6, 2, FO.hi);
          c.set(9, 3, FO.hi);
          c.set(7, 3, CR);
        } else {
          span(c, 7, 4, 3.5, GL); // the bare lip
          c.row(4, 5, 9, GL.dd);
          c.row(3, 4, 10, GL.l);
          c.row(3, 5, 8, GL.hi);
          c.row(15, 3, 11, MK.hi); // the top of the milk
          c.row(15, 9, 11, MK.m);
          c.row(10, 4, 10, CR); // a ring of cream where it stood
          c.set(4, 11, CR);
          c.set(6, 11, CR);
          c.set(7, 12, CR);
          c.set(9, 11, dark(CR));
          c.set(10, 12, dark(CR));
          c.set(7, 11, CR);
          c.set(4, 13, GL.hi);
        }
      },
    });
  }
  {
    const CM = { hi: hex('#e6dcb8'), l: hex('#d6cba6'), m: hex('#c2b68e'), d: hex('#a09470'), dd: hex('#7f7456') },
      BR = { hi: hex('#c08a4c'), l: hex('#a06c38'), m: hex('#84552a'), d: hex('#663f1e'), dd: hex('#4a2c14') },
      CORK = hex('#9a7a50');
    add('ginger-beer-stone-bottle', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [24, 27],
      f(c, used) {
        const b = c.h - 3,
          t = b - 19;
        lathe(
          c,
          7,
          [
            [t + 2, 3],
            [t + 3, 3],
            [t + 4, 2.5],
            [t + 6, 2.5],
            [t + 8, 4],
            [t + 10, 5],
            [b, 5],
          ],
          (x, y, tt) => {
            const p = y < t + 10 + (x % 5 === 1 ? 1 : 0) ? BR : CM;
            return tt < -0.8 ? p.m : tt < -0.36 ? p.l : tt < 0.3 ? p.m : tt < 0.72 ? p.d : p.dd;
          },
        );
        c.row(t + 4, 5, 9, BR.dd); // under the blob lip
        c.set(5, t + 7, BR.hi); // the shine of the salt glaze
        c.set(4, t + 8, BR.hi);
        c.set(4, t + 9, BR.hi);
        c.set(6, t + 2, BR.hi);
        c.col(4, t + 12, b - 3, CM.hi);
        c.row(b, 2, 12, CM.d);
        c.row(b, 9, 12, CM.dd);
        /* the potter's round stamp, worn blank */
        c.oval(5, t + 12, 10, t + 17, CM.d);
        c.oval(6, t + 13, 9, t + 16, CM.m);
        c.set(6, t + 13, CM.d);
        c.set(9, t + 16, CM.dd);
        c.set(10, t + 15, CM.dd);
        c.set(10, t + 14, CM.dd);
        c.clear(2, b); // a chip off the foot
        c.clear(3, b);
        c.clear(2, b - 1);
        c.set(3, b - 1, CM.hi);
        c.set(4, b, CM.hi);
        c.set(3, b - 2, CM.dd);
        if (!used) {
          c.rect(5, t, 9, t + 1, CORK); // corked
          c.row(t, 5, 8, lite(CORK));
          c.col(9, t, t + 1, dark(CORK));
          c.set(6, t + 1, dark(CORK));
        } else {
          c.row(t + 2, 5, 9, C.night);
          c.oval(5, t, 9, t + 2, C.white); // a fizz of foam at the lip
          c.row(t - 1, 6, 7, C.white);
          c.set(8, t + 1, C.bone);
          c.set(9, t + 2, C.bone);
          c.set(4, t + 2, C.white);
          c.set(4, t + 3, C.white);
          c.set(4, t + 4, C.white);
          c.set(5, t + 5, C.white);
          c.set(4, t + 5, C.bone);
          c.set(10, t + 3, C.bone);
          c.rect(16, b - 2, 20, b, CORK); // the cork lying beside it
          c.row(b - 2, 16, 20, lite(CORK));
          c.col(20, b - 2, b, dark(CORK));
          c.col(16, b - 1, b, dark(CORK));
          c.set(18, b, dark(CORK));
        }
      },
      after(c, view, used) {
        if (!used) return;
        c.set(4, 4, C.white);
        c.set(10, 5, C.white);
        c.set(7, 2, C.white);
        c.set(8, 4, C.bone);
      },
    });
  }
  {
    const CO = { hi: hex('#9fb8e0'), l: hex('#5f7fb8'), m: hex('#2f4a86'), d: hex('#22365f'), dd: hex('#172644') },
      CORK = hex('#9a7a50'),
      LB = hex('#8a7654'),
      INK = hex('#4a3c2a'),
      DROP = hex('#2a2f24');
    const cork = (c, x0, x1) => {
      c.rect(x0, 2, x1, 3, CORK);
      c.row(2, x0, x1 - 1, lite(CORK));
      c.col(x1, 2, 3, dark(CORK));
    };
    const front = (c, corked) => {
      if (corked) cork(c, 5, 9);
      const tone = (x) => {
        const k = x === 3 || x === 6 || x === 9 ? 1 : x === 4 || x === 7 || x === 10 || x === 12 ? 3 : 2,
          t = ['hi', 'l', 'm', 'd', 'dd'];
        return CO[t[Math.min(4, k + (x >= 10 ? 1 : 0))]];
      };
      c.row(4, 4, 10, CO.l); // the lip
      c.row(5, 4, 10, CO.d);
      c.rect(5, 6, 9, 7, CO.m); // the neck
      c.col(5, 6, 7, CO.l);
      c.col(9, 6, 7, CO.d);
      c.set(6, 6, CO.hi);
      c.row(8, 4, 10, CO.m);
      c.set(4, 8, CO.l);
      c.set(10, 8, CO.d);
      for (let y = 9; y <= 21; y++) for (let x = y === 9 ? 3 : 2; x <= (y === 9 ? 11 : 12); x++) c.set(x, y, tone(x)); // the ribs
      c.row(21, 2, 12, CO.d);
      c.row(21, 9, 12, CO.dd);
      c.col(3, 10, 11, CO.hi);
      for (let y = 13; y <= 18; y++)
        for (let x = 3; x <= 11; x++) {
          if (y >= 17 && x + (18 - y) <= 4) continue; // a torn corner
          c.set(x, y, y === 13 ? lite(LB) : x === 11 ? dark(LB) : LB);
        }
      c.row(14, 5, 9, INK); // what the label said
      for (let x = 4; x <= 10; x += 2) c.set(x, 16, INK);
      c.row(17, 6, 8, dark(LB));
      c.set(9, 17, dark(LB)); // a stain
      c.set(10, 17, dark(LB));
      c.set(10, 18, dark(LB));
      c.set(9, 18, dark(LB));
    };
    const side = (c, corked) => {
      if (corked) cork(c, 5, 7);
      c.row(4, 4, 8, CO.l);
      c.row(5, 4, 8, CO.d);
      c.rect(5, 6, 7, 7, CO.m);
      c.col(5, 6, 7, CO.l);
      c.col(7, 6, 7, CO.d);
      c.row(8, 4, 8, CO.m);
      for (let y = 9; y <= 21; y++) {
        c.set(3, y, CO.l); // one rib, standing proud along the front edge
        c.set(4, y, CO.d);
        c.set(5, y, CO.m);
        c.set(6, y, CO.m);
        c.set(7, y, CO.d);
        c.set(8, y, CO.dd); // the flat back
      }
      c.clear(3, 9);
      c.set(4, 9, CO.l);
      c.col(3, 11, 12, CO.hi);
      c.row(21, 3, 8, CO.dd);
      c.rect(3, 13, 4, 18, LB);
      c.col(3, 13, 18, lite(LB));
      c.set(4, 14, INK);
      c.set(4, 16, INK);
    };
    add('poison-bottle-ribbed-blue', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [30, 15],
      su: [27, 12],
      f(c, used) {
        if (!used) return front(c, true);
        laid(c, 15, 24, (t) => front(t, false), 5, 0);
        c.col(9, 6, 8, C.night); // the open mouth
        c.rect(2, 10, 3, 12, CORK); // the cork, rolled away
        c.row(10, 2, 3, lite(CORK));
        c.set(3, 12, dark(CORK));
        c.set(8, 10, DROP); // a few dark drops
        c.set(8, 11, DROP);
        c.row(12, 5, 9, DROP);
        c.set(6, 12, hex('#4a5540'));
        c.set(7, 11, DROP);
      },
      s(c, used) {
        if (!used) return side(c, true);
        laid(c, 12, 24, (t) => side(t, false), 3, 1);
        c.col(7, 6, 7, C.night);
        c.set(6, 8, DROP);
        c.set(6, 9, DROP);
        c.set(5, 9, DROP);
        c.set(3, 9, DROP);
      },
    });
  }
  {
    const BG = { hi: hex('#b07a40'), l: hex('#86562e'), m: hex('#5e3a22'), d: hex('#452a18'), dd: hex('#2e1c10') },
      SY = { hi: hex('#7a4a28'), l: hex('#4a2c18'), m: hex('#382012'), d: hex('#2a180e'), dd: hex('#1e1009') },
      CU = { hi: hex('#ecebe0'), l: hex('#d9d6c8'), m: hex('#c4c1b2'), d: hex('#9d9a8c'), dd: hex('#77746a') },
      SP = { hi: hex('#d0d3d6'), l: hex('#b0b3b8'), m: hex('#8f9296'), d: hex('#6a6d72'), dd: hex('#4a4c52') },
      RD = hex('#8f3a30'),
      SYR = hex('#2e170c');
    const bottle = (c, cx, r, used, side) => {
      const b = c.h - 3,
        x0 = Math.ceil(cx - r),
        x1 = Math.floor(cx + r);
      lathe(
        c,
        cx,
        [
          [b - 16, 2],
          [b - 14, 2],
        ],
        BG,
      );
      span(c, cx, b - 13, r - 1, BG);
      lathe(
        c,
        cx,
        [
          [b - 12, r],
          [b, r],
        ],
        (x, y, t) => {
          const p = y < b - 10 + (used ? 2 : 0) ? BG : SY;
          return t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd;
        },
      );
      c.row(b, x0, x1, SY.dd);
      c.set(x0 + 1, b - 12, BG.hi);
      c.set(x0 + 1, b - 11, BG.hi);
      c.set(x0 + 2, b - 13, BG.hi);
      /* the paper label: a red band, lines nobody reads */
      const lx1 = side ? x0 + 2 : x1 - 1;
      c.rect(x0 + 1, b - 8, lx1, b - 2, C.paper);
      c.row(b - 8, x0 + 1, lx1, RD);
      c.row(b - 7, x0 + 1, lx1, dark(RD));
      c.col(x0 + 1, b - 6, b - 2, C.white);
      if (!side) {
        c.col(lx1, b - 6, b - 2, dark(C.paper));
        c.row(b - 5, x0 + 3, lx1 - 2, C.slate);
        c.row(b - 3, x0 + 3, lx1 - 4, C.slate);
        c.set(lx1 - 1, b - 2, hex('#8a7a58')); // a sticky thumbprint
        c.set(lx1 - 2, b - 2, hex('#8a7a58'));
        c.set(lx1 - 1, b - 3, hex('#8a7a58'));
      } else {
        c.set(x0 + 2, b - 5, C.slate);
        c.set(x0 + 2, b - 3, C.slate);
      }
      if (!used) {
        c.rect(cx - 3, b - 19, cx + 3, b - 15, CU.m); // the dosage cup, upturned over the cap
        c.row(b - 19, cx - 3, cx + 2, CU.hi);
        c.col(cx - 2, b - 18, b - 16, CU.l);
        c.col(cx + 3, b - 19, b - 15, CU.d);
        c.row(b - 15, cx - 3, cx + 3, CU.dd);
        c.row(b - 18, cx, cx + 1, CU.d);
        c.row(b - 16, cx, cx + 1, CU.d);
      } else {
        c.row(b - 16, cx - 2, cx + 2, BG.l); // the bare neck and its thread
        c.row(b - 16, cx - 1, cx + 1, C.night);
        c.row(b - 14, cx - 2, cx + 2, BG.dd);
        c.col(cx + 2, b - 15, b - 12, SYR); // a sticky drip
        c.set(cx + 3, b - 12, SYR);
        c.col(cx + 3, b - 11, b - 9, SYR);
        c.set(cx + 3, b - 10, SY.hi);
      }
    };
    add('cough-syrup-bottle-spoon', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [27, 21],
      su: [21, 21],
      f(c, used) {
        const b = c.h - 3;
        bottle(c, 7, 5, used, false);
        c.rect(14, b - 1, 19, b - 1, SP.l); // the spoon lying beside it
        c.row(b, 14, 19, SP.d);
        c.set(14, b - 1, SP.hi);
        c.oval(19, b - 2, 24, b, SP.m);
        c.row(b - 2, 20, 23, SP.hi);
        c.row(b, 20, 23, SP.dd);
        c.row(b - 1, 20, 23, used ? SYR : SP.d);
        c.set(22, b - 1, used ? SYR : SP.l);
        if (used) {
          c.set(21, b - 1, SY.hi);
          c.set(24, b, SYR);
          c.set(23, b - 2, SYR);
        } else c.set(21, b - 1, hex('#7a6a50')); // an old stain
      },
      s(c, used) {
        const b = c.h - 3;
        bottle(c, 6.5, 4, used, true);
        c.oval(13, b - 3, 18, b, SP.m); // the spoon end-on: the bowl, the tip of the handle before it
        c.row(b - 3, 14, 17, SP.hi);
        c.row(b, 14, 17, SP.dd);
        c.rect(14, b - 2, 17, b - 1, used ? SYR : SP.d);
        c.set(15, b - 2, used ? SY.hi : SP.l);
        c.set(16, b - 2, used ? SYR : SP.l);
        c.rect(15, b - 1, 16, b, SP.l);
        c.row(b, 15, 16, SP.d);
        if (used) c.set(18, b, SYR);
      },
    });
  }

  /* ---------- kitchen things ---------- */
  {
    const KN = { M: hex('#c09c4c'), m: hex('#a8853a'), d: hex('#7d6228'), dd: hex('#5c4720') },
      RB = { l: hex('#b0503f'), m: hex('#8f3a30'), d: hex('#5a2420') },
      DARN = hex('#7a6a58');
    /** The bottle in its cover between x0 and x1, y0 and y1; nw: half the width of the neck. */
    const hwb = (c, x0, x1, y0, y1, nw, plump, stopper) => {
      const cx = (x0 + x1) >> 1,
        lump = plump ? [0] : [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0],
        lumpR = plump ? [0] : [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
      for (let y = y0; y <= y1; y++) {
        const e = Math.min(y - y0, y1 - y),
          inset = plump ? (e === 0 ? 3 : e === 1 ? 2 : e <= 3 ? 1 : 0) : e === 0 ? 2 : e === 1 ? 1 : 0,
          a = Math.min(cx - 1, x0 + inset + (x1 - x0 > 6 ? lump[y % lump.length] : 0)),
          z = Math.max(cx + 1, x1 - inset - (x1 - x0 > 6 ? lumpR[y % lumpR.length] : 0));
        for (let x = a; x <= z; x++) {
          const k = (x - x0) % 3 === 2 ? KN.d : y % 2 ? KN.m : KN.M;
          c.set(x, y, x >= z - (x1 - x0 > 6 ? 2 : 0) && x > cx ? mix(k, 0.8) : k);
        }
      }
      c.row(y1, x0 + 3, x1 - 3, KN.dd);
      for (let y = y0 - 2; y < y0; y++) for (let x = cx - nw; x <= cx + nw; x++) c.set(x, y, (x - cx + 9) % 2 ? KN.d : KN.m); // the ribbed collar
      c.rect(cx - nw + 1, y0 - 4, cx + nw - 1, y0 - 3, RB.m); // the rubber neck
      c.col(cx - nw + 1, y0 - 4, y0 - 3, RB.l);
      c.col(cx + nw - 1, y0 - 4, y0 - 3, RB.d);
      c.row(y0 - 5, cx - nw, cx + nw, RB.l);
      c.set(cx + nw, y0 - 5, RB.m);
      if (stopper) {
        c.row(y0 - 6, cx - nw + 1, cx + nw - 1, RB.d);
        c.set(cx - nw + 1, y0 - 6, RB.m);
        if (nw > 1) c.set(cx - 1, y0 - 6, RB.l);
      } else {
        c.row(y0 - 6, cx - nw, cx + nw, RB.m);
        c.row(y0 - 6, cx - nw + 1, cx + nw - 1, RB.l);
        c.row(y0 - 5, cx - nw + 1, cx + nw - 1, C.night);
      }
      if (plump && x1 - x0 > 6) {
        for (let y = y0 + 3; y <= y1 - 5; y++) if ((x0 + 3 - x0) % 3 !== 2) c.set(x0 + 3, y, lite(KN.M)); // taut and shining
        c.set(x0 + 4, y0 + 2, lite(KN.M));
      }
    };
    add('hot-water-bottle-knitted', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [27, 36],
      su: [15, 33],
      f(c, used) {
        const b = c.h - 3;
        if (!used) hwb(c, 2, 18, 8, b, 3, false, true);
        else hwb(c, 3, 23, b - 16, b, 3, true, false);
        const dx = used ? 14 : 11,
          dy = b - 9;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 5 !== 0 || x === 1) c.set(dx + x, dy + y, (x + y) % 2 ? DARN : dark(DARN)); // a darned hole
        c.set(dx + 4, dy + 1, DARN);
        c.set(dx - 1, dy + 2, DARN);
        c.set(dx + 2, dy + 2, RB.m);
        if (!used) {
          c.line(3, b - 4, 6, b - 1, KN.dd); // the cover hanging in folds
          c.line(15, b - 2, 17, b - 5, KN.dd);
          c.line(4, 11, 6, 9, KN.dd);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) hwb(c, 5, 9, 8, b, 1, false, true);
        else hwb(c, 4, 10, b - 16, b, 1, true, false);
        c.col(used ? 9 : 8, b - 14, b - 2, KN.dd); // the seam of the cover
        c.set(used ? 5 : 6, b - 10, lite(KN.M));
        c.set(used ? 5 : 6, b - 9, lite(KN.M));
      },
      after(c, view, used) {
        if (!used) return;
        const b = c.h - 3;
        wisp(c, view === 'used' ? 13 : 7, b - 23, 8);
        if (view === 'used') wisp(c, 15, b - 24, 5);
      },
    });
  }
  {
    const CH = { hi: hex('#f0ead2'), l: hex('#e2dabf'), m: hex('#d0c8aa'), d: hex('#aaa286'), dd: hex('#857e66') },
      EG = { hi: hex('#e4c8a0'), l: hex('#c8a47a'), m: hex('#b08a60'), d: hex('#8c6a46'), dd: hex('#6e5236') },
      BL = { hi: hex('#a9bcd6'), l: hex('#8a9fc0'), m: hex('#6f86a8'), d: hex('#566b8a'), dd: hex('#40526c') },
      SP = { hi: hex('#d0d3d6'), l: hex('#b0b3b8'), m: hex('#8f9296'), d: hex('#6a6d72') },
      YO = hex('#d9a03a');
    add('egg-cup-boiled-egg', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [24, 32],
      f(c, used) {
        const b = c.h - 3,
          cx = 9.5;
        const pick = (p) => (x, y, t) => (t < -0.8 ? p.m : t < -0.36 ? p.l : t < 0.3 ? p.m : t < 0.72 ? p.d : p.dd);
        lathe(
          c,
          cx,
          used
            ? [
                [b - 19, 4.5],
                [b - 17, 5],
                [b - 14, 5],
              ]
            : [
                [b - 23, 2],
                [b - 22, 3],
                [b - 20, 4.2],
                [b - 17, 5],
                [b - 14, 5],
              ],
          EG,
        );
        if (!used) {
          c.set(7, b - 21, EG.hi); // the shine on the shell, a few freckles
          c.rect(6, b - 20, 7, b - 18, EG.hi);
          c.set(10, b - 19, EG.d);
          c.set(12, b - 16, EG.dd);
          c.set(8, b - 16, EG.d);
          c.set(11, b - 22, EG.d);
        }
        lathe(
          c,
          cx,
          [
            [b - 14, 6],
            [b - 10, 6],
            [b - 8, 4.5],
            [b - 7, 3],
            [b - 6, 2],
            [b - 4, 2],
            [b - 3, 2.5],
            [b - 1, 5.5],
            [b, 5.5],
          ],
          (x, y, t) => pick((y === b - 12 || y === b - 11) && (x * 7 + y) % 11 !== 0 ? BL : CH)(x, y, t),
        );
        c.row(b - 14, 4, 12, CH.hi); // the rim
        c.row(b - 13, 5, 14, CH.dd);
        c.row(b - 13, 5, 8, CH.d);
        c.col(6, b - 10, b - 9, CH.hi);
        c.set(8, b - 5, CH.hi);
        c.row(b - 1, 5, 8, CH.hi);
        c.row(b, 4, 15, CH.d);
        c.row(b, 10, 15, CH.dd);
        c.row(b - 6, 8, 11, CH.dd);
        c.set(13, b - 14, hex('#5a5444')); // a chip out of the rim
        c.set(14, b - 14, hex('#5a5444'));
        c.set(14, b - 13, hex('#5a5444'));
        c.set(5, b, hex('#5a5444'));
        if (used) {
          c.oval(5, b - 22, 14, b - 18, EG.l); // the top sliced off
          c.oval(6, b - 21, 13, b - 19, hex('#f0ead8'));
          c.row(b - 22, 7, 12, EG.hi);
          c.oval(8, b - 21, 12, b - 19, YO);
          c.row(b - 21, 9, 10, C.flameLight);
          c.set(11, b - 19, hex('#b07a28'));
          c.set(7, b - 19, hex('#d8d2c0'));
          c.line(11, b - 20, 18, b - 27, SP.m); // a teaspoon stuck in the yolk
          c.line(12, b - 20, 19, b - 27, SP.d);
          c.line(11, b - 21, 17, b - 27, SP.l);
          c.rect(18, b - 28, 19, b - 27, SP.l);
          c.set(18, b - 28, SP.hi);
          c.set(19, b - 27, SP.d);
          c.set(14, b - 24, SP.hi);
          c.set(4, b - 17, EG.d); // a crumb of shell
        }
      },
    });
  }
  {
    const W = { hi: hex('#e6e3d6'), l: hex('#d6d4c6'), m: hex('#c4c2b4'), d: hex('#a09e92'), dd: hex('#7f7d73') },
      BL = { hi: hex('#8fa6c8'), l: hex('#6f89b0'), m: hex('#56709a'), d: hex('#3f5678'), dd: hex('#2e4060') },
      IN = hex('#5a584e'),
      MK = hex('#e4e0d0'),
      MD = hex('#c2beae'),
      CZ = hex('#a9a79a');
    const band = (y) => [9, 10, 13, 14, 17, 18, 21, 22].includes(y);
    const body = (c, cx, y0) => {
      lathe(
        c,
        cx,
        [
          [4, 5.5],
          [6, 5],
          [10, 6.5],
          [15, 7.5],
          [20, 7.5],
          [23, 6.5],
          [25, 5.5],
        ].filter((p) => p[0] >= y0),
        (x, y, t) => tone(band(y) ? BL : W, t),
      );
      const x0 = Math.ceil(cx - 7.5);
      c.row(25, x0 + 2, x0 + 13, W.dd);
      for (let y = Math.max(11, y0 + 2); y <= 20; y++) c.set(x0 + 3, y, band(y) ? BL.hi : W.hi);
      /* the glaze crazed all over */
      for (const [x, y] of [[5, 11], [6, 12], [5, 12], [9, 15], [10, 16], [9, 16], [10, 19], [6, 19], [7, 20], [11, 12], [10, 23], [9, 24], [5, 23]]) if (y > y0) c.set(x0 + x, y, CZ);
    };
    const front = (c) => {
      c.rect(18, 7, 23, 8, W.m); // the handle
      c.row(7, 18, 22, W.l);
      c.rect(23, 8, 24, 17, W.m);
      c.col(24, 9, 17, W.d);
      c.rect(19, 17, 23, 18, W.d);
      c.row(18, 19, 22, W.dd);
      c.set(24, 8, W.d);
      c.set(23, 7, W.m);
      body(c, 12.5, 4);
      c.oval(7, 2, 18, 6, W.l); // the mouth
      c.oval(8, 3, 17, 5, IN);
      c.row(4, 9, 16, MD);
      c.row(5, 10, 15, MK);
      c.poly(
        [
          [8, 2],
          [3, 3],
          [3, 4],
          [6, 6],
          [8, 6],
        ],
        W.l,
      ); // the pinched spout
      c.row(3, 3, 6, W.hi);
      c.row(4, 5, 8, MD);
      c.set(4, 5, W.d);
      c.set(5, 6, W.d);
      c.set(6, 7, W.d);
      c.row(2, 9, 14, W.hi);
      for (const [x, y] of [[17, 6], [17, 7], [18, 8], [17, 9], [18, 10], [18, 11], [17, 12], [18, 13]]) c.set(x, y, IN); // a hairline crack by the handle
    };
    add('milk-jug-striped', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 20,
      u: [32, 36],
      f(c, used) {
        if (!used) return front(c);
        tilted(c, 28, 28, front, -35, 17, 15);
        c.rect(3, 13, 4, 32, MK); // a white stream from the spout
        c.col(4, 15, 32, MD);
        c.set(4, 12, MK);
        c.set(5, 12, MK);
        c.row(33, 1, 7, MK);
        c.row(33, 5, 7, MD);
        c.set(2, 32, MK);
        c.set(6, 32, MD);
        c.set(1, 31, MK);
        c.set(7, 30, MK);
      },
      s(c, used) {
        if (!used) {
          body(c, 9.5, 4);
          c.oval(4, 2, 15, 6, W.l);
          c.oval(5, 3, 14, 5, IN);
          c.row(4, 6, 13, MD);
          c.row(5, 7, 12, MK);
          c.row(2, 6, 11, W.hi);
          c.poly(
            [
              [7, 5],
              [12, 5],
              [11, 8],
              [8, 8],
            ],
            W.l,
          ); // the spout toward us
          c.row(5, 8, 11, MD);
          c.row(6, 8, 10, W.hi);
          c.set(8, 7, W.hi);
          c.row(9, 8, 11, BL.dd);
          c.set(7, 8, W.d);
          c.set(12, 8, W.d);
          for (const [x, y] of [[14, 6], [14, 7], [15, 8], [14, 9], [15, 10], [15, 11], [14, 12]]) c.set(x, y, IN);
        } else {
          c.rect(8, 2, 11, 4, W.d); // the handle behind, the mouth tipped toward us
          c.row(2, 8, 11, W.m);
          body(c, 9.5, 10);
          c.oval(3, 4, 16, 13, W.l);
          c.row(4, 7, 11, W.hi);
          c.oval(4, 5, 15, 12, IN);
          c.oval(4, 7, 15, 12, MK);
          c.row(7, 7, 12, MD);
          c.row(8, 5, 8, MD);
          c.poly(
            [
              [7, 12],
              [12, 12],
              [11, 15],
              [8, 15],
            ],
            W.l,
          );
          c.rect(9, 11, 10, 18, MK); // milk at the lip, and over it
          c.set(9, 19, MK);
          c.set(10, 17, MD);
          c.set(10, 18, MD);
          c.set(8, 16, W.d);
          c.set(11, 16, W.d);
          for (const [x, y] of [[15, 13], [15, 14], [16, 15], [15, 16]]) c.set(x, y, IN);
        }
      },
    });
  }
  {
    const WB = { hi: hex('#ecebe0'), l: hex('#dbd8cc'), m: hex('#c9c6ba'), d: hex('#a3a096'), dd: hex('#7d7b73') },
      CL = { hi: hex('#ded6ba'), l: hex('#ccc3a4'), m: hex('#b5ab8a'), d: hex('#8f866a'), dd: hex('#6f6850') },
      STN = hex('#9a8250'),
      STR = hex('#6a5a40'),
      PD = { hi: hex('#7a5236'), l: hex('#5a3826'), m: hex('#3d2418'), d: hex('#2a1810') };
    add('pudding-basin-cloth-tied', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      u: [40, 36],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            13.5,
            [
              [15, 9.5],
              [25, 6],
            ],
            WB,
          );
          c.line(7, 16, 9, 23, WB.hi);
          c.line(8, 16, 10, 23, WB.hi);
          c.row(25, 8, 19, WB.dd);
          c.row(19, 6, 21, WB.d); // a moulded ring
          c.row(19, 14, 21, WB.dd);
          c.row(20, 7, 11, WB.hi);
          lathe(
            c,
            13.5,
            [
              [7, 5.5],
              [8, 8.5],
              [10, 10],
              [12, 10.5],
              [13, 10.5],
            ],
            CL,
          ); // the cloth over the top
          for (let x = 3; x <= 24; x++) {
            const n = x % 4 === 1 ? 4 : x % 4 === 3 ? 2 : 3; // the frill below the string, in pleats
            for (let y = 14; y < 14 + n; y++) c.set(x, y, x % 4 === 3 ? CL.d : x > 18 ? CL.m : x < 9 ? CL.hi : CL.l);
          }
          c.row(13, 3, 24, STR); // the string
          c.row(13, 5, 9, lite(STR));
          c.rect(12, 12, 13, 14, STR);
          c.set(11, 15, STR);
          c.set(14, 15, STR);
          c.set(14, 16, STR);
          c.line(11, 8, 6, 11, CL.d); // folds running out from the knot
          c.line(16, 8, 21, 11, CL.dd);
          c.line(13, 9, 13, 11, CL.d);
          c.line(9, 8, 7, 9, CL.hi);
          c.rect(8, 10, 10, 11, STN); // stains
          c.set(11, 11, STN);
          c.set(18, 10, STN);
          c.set(19, 10, STN);
          c.set(18, 9, STN);
          c.poly(
            [
              [11, 6],
              [7, 2],
              [10, 2],
              [13, 5],
            ],
            CL.l,
          ); // the knotted ears
          c.poly(
            [
              [14, 5],
              [17, 2],
              [20, 3],
              [16, 6],
            ],
            CL.m,
          );
          c.line(7, 2, 11, 6, CL.hi);
          c.line(20, 3, 16, 7, CL.dd);
          c.line(18, 3, 15, 6, CL.d);
          c.rect(11, 5, 16, 7, CL.d); // the knot
          c.row(5, 12, 15, CL.l);
          c.set(13, 6, CL.dd);
          c.set(14, 7, CL.dd);
          return;
        }
        /* the basin tipped up off the pudding it has just turned out */
        c.poly(
          [
            [11, b],
            [14, b - 14],
            [31, b - 14],
            [36, b],
          ],
          PD.m,
        );
        for (let y = b - 13; y <= b; y++) {
          c.row(y, 30 + Math.round((y - (b - 14)) * 0.36) - 2, 30 + Math.round((y - (b - 14)) * 0.36) + 1, PD.d);
        }
        c.row(b - 14, 15, 30, PD.hi);
        c.row(b - 13, 15, 29, PD.l);
        c.row(b, 12, 36, PD.d);
        for (const [x, y] of [[24, b - 3], [28, b - 6], [21, b - 1], [31, b - 2], [26, b - 9], [33, b - 4], [18, b - 2], [29, b - 11]]) c.set(x, y, hex('#120a08')); // currants
        for (const [x, y] of [[26, b - 4], [23, b - 1], [30, b - 8], [27, b - 12], [20, b - 3], [32, b - 6]]) c.set(x, y, PD.hi);
        c.set(25, b - 6, hex('#a8853a')); // a bit of peel
        c.set(29, b - 3, hex('#a8853a'));
        c.set(22, b - 4, hex('#a8853a'));
        c.rect(37, b, 37, b, PD.m); // crumbs
        tilted(
          c,
          30,
          24,
          (t) => {
            lathe(
              t,
              14.5,
              [
                [2, 6],
                [3, 6.5],
                [17, 11.5],
              ],
              WB,
            );
            /* the foot ring, the moulded ring, the rolled rim */
            t.row(4, 8, 21, WB.d);
            t.row(3, 9, 13, WB.hi);
            t.row(11, 5, 24, WB.d);
            t.row(11, 15, 24, WB.dd);
            t.row(12, 6, 10, WB.hi);
            t.line(8, 6, 6, 16, WB.hi);
            t.line(9, 6, 7, 16, WB.hi);
            t.oval(2, 15, 27, 21, WB.l); // the rolled rim, the pudding still half in the mouth
            t.oval(2, 15, 20, 20, WB.hi);
            t.oval(3, 16, 26, 20, WB.dd);
            t.oval(4, 17, 25, 20, PD.d);
            t.oval(6, 18, 23, 20, PD.m);
            t.row(18, 9, 14, PD.l);
          },
          -24,
          16,
          18,
        );
      },
      after(c, view, used) {
        if (!used) return;
        wisp(c, 33, 16, 12, STEAM, 2);
        wisp(c, 36, 20, 7, STEAM, 1);
        wisp(c, 30, 9, 6, STEAM, 1);
      },
    });
  }
  {
    const TN = { hi: hex('#d0d3d6'), l: hex('#b8bbbe'), m: hex('#9a9da0'), d: hex('#74777a'), dd: hex('#56595c') },
      BL = hex('#55688a'),
      FI = hex('#aab0b6'),
      FD = hex('#7f8890'),
      OIL = hex('#a88a3a'),
      KEY = hex('#6e6a5c');
    const key = (c, x, y) => {
      c.rect(x, y, x + 2, y + 4, KEY); // the winding key: a wire bow on a slotted shank
      c.set(x + 1, y + 1, C.night);
      c.set(x + 1, y + 2, C.night);
      c.set(x + 1, y + 3, C.night);
      c.col(x, y, y + 4, lite(KEY));
      c.set(x + 2, y + 4, dark(KEY));
    };
    add('sardine-tin-key-opened', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 18,
      u: [24, 18],
      su: [18, 18],
      f(c, used) {
        const b = c.h - 3,
          t = b - 9;
        c.rect(5, t + 1, 21, t + 5, TN.m); // the lid, seen from a little above
        c.row(t, 6, 20, TN.l);
        c.rect(5, t + 6, 21, b, TN.d); // the side
        c.row(b, 6, 20, TN.dd);
        c.clear(5, b);
        c.clear(21, b);
        c.row(t + 6, 5, 21, TN.dd);
        c.col(5, t + 1, t + 5, TN.l);
        c.row(t + 1, 6, 20, TN.hi);
        c.col(21, t + 1, t + 5, TN.d);
        c.rect(8, t + 7, 18, t + 8, dark(BL)); // the blue band round it
        c.set(6, t + 7, TN.l);
        c.set(6, t + 8, TN.l);
        if (!used) {
          c.rect(8, t + 2, 18, t + 4, BL);
          c.row(t + 2, 8, 18, lite(BL));
          c.row(t + 3, 11, 14, TN.l); // a little fish on the band
          c.set(12, t + 2, TN.l);
          c.set(13, t + 4, TN.l);
          c.set(15, t + 3, TN.d);
          c.set(16, t + 2, TN.l);
          c.set(16, t + 4, TN.l);
          c.set(11, t + 3, C.night);
          c.row(t + 5, 6, 20, TN.d);
          c.set(20, t + 4, hex('#84482a')); // rust in the seam
          c.set(19, t + 5, hex('#84482a'));
          c.row(t + 3, 4, 5, KEY);
          key(c, 2, t + 1);
        } else {
          c.rect(9, t + 1, 20, t + 5, OIL); // the fish packed in oil
          for (let i = 0; i < 4; i++) {
            const x = 10 + i * 3;
            c.rect(x, t + 1, x + 1, t + 5, FI);
            c.col(x + 1, t + 2, t + 5, FD);
            c.set(x, t + 1, C.white);
            c.set(x, t + 5, FD);
            c.set(x + 1, t + 1, FI);
          }
          c.row(t + 5, 9, 20, dark(OIL));
          c.set(9, t + 2, lite(OIL));
          c.oval(3, t - 4, 9, t + 2, TN.m); // the lid rolled back round the key
          c.oval(4, t - 3, 8, t + 1, TN.l);
          c.rect(5, t - 3, 7, t + 1, KEY); // the bow of the key, toward us
          c.rect(6, t - 2, 6, t, C.night);
          c.col(5, t - 3, t + 1, lite(KEY));
          c.row(t - 4, 5, 7, TN.hi);
          c.set(3, t - 2, TN.hi);
          c.set(4, t - 3, TN.hi);
          c.rect(8, t + 3, 9, t + 5, TN.l);
        }
      },
      s(c, used) {
        const b = c.h - 3,
          t = b - 9;
        c.poly(
          [
            [6, t + 2],
            [14, t + 2],
            [15, t + 5],
            [5, t + 5],
          ],
          TN.m,
        );
        c.row(t + 2, 6, 14, TN.hi);
        c.rect(5, t + 6, 15, b, TN.d);
        c.row(t + 6, 5, 15, TN.dd);
        c.row(b, 6, 14, TN.dd);
        c.clear(5, b);
        c.clear(15, b);
        c.col(5, t + 6, b - 1, TN.l);
        c.rect(7, t + 7, 13, t + 8, dark(BL));
        if (!used) {
          c.rect(7, t + 3, 13, t + 4, BL);
          c.row(t + 3, 7, 13, lite(BL));
          c.row(t + 8, 3, 6, KEY); // the key poking out
          key(c, 2, t + 5);
        } else {
          c.rect(6, t + 3, 14, t + 4, OIL);
          c.set(8, t + 4, FI);
          c.set(11, t + 4, FI);
          c.rect(4, t - 2, 16, t + 2, TN.m); // the rolled lid, curling up across the end
          c.row(t - 2, 5, 15, TN.hi);
          c.row(t - 1, 4, 16, TN.l);
          c.row(t + 1, 4, 16, TN.d);
          c.row(t + 2, 5, 15, TN.dd);
          c.clear(4, t - 2);
          c.clear(16, t - 2);
          c.clear(4, t + 2);
          c.clear(16, t + 2);
          c.col(9, t - 1, t + 1, TN.d);
          c.col(13, t, t + 1, TN.dd);
          c.rect(16, t - 1, 16, t + 1, TN.dd);
          c.row(t, 2, 3, KEY);
          c.set(2, t - 1, lite(KEY));
          c.set(2, t + 1, KEY);
        }
      },
    });
  }

  /* ---------- fire and small lights ---------- */
  {
    const GR = { hi: hex('#8fb08a'), l: hex('#587f5a'), m: hex('#3a5a3e'), d: hex('#2a4430'), dd: hex('#1c2e22') },
      WX = hex('#d8d4c4'),
      WS = hex('#aaa696'),
      RW = hex('#8f3a30'),
      GW = hex('#8d8a84');
    add('candle-in-wine-bottle', {
      res: 3,
      w: 15,
      h: 33,
      need: 'side used sideUsed',
      u: [15, 36],
      f(c, used) {
        const b = c.h - 3;
        lathe(
          c,
          7,
          [
            [b - 23, 2],
            [b - 17, 2],
            [b - 13, 5],
            [b - 1, 5],
            [b, 4.5],
          ],
          GR,
        );
        c.col(4, b - 11, b - 4, GR.hi);
        c.set(4, b - 2, GR.hi);
        c.set(5, b - 12, GR.hi);
        c.row(b - 1, 3, 11, GR.dd); // the punt
        c.row(b - 2, 9, 11, GR.dd);
        /* years of wax: white over grey over red, run down the neck and the shoulder */
        const drip = (x, y0, y1, col, sh) => {
          for (let y = y0; y <= y1; y++) if (c.get(x, y)) c.set(x, y, y === y1 ? sh : col);
        };
        drip(9, b - 21, b - 7, RW, dark(RW));
        drip(10, b - 14, b - 10, RW, dark(RW));
        drip(8, b - 21, b - 13, dark(RW), dark(RW));
        drip(6, b - 21, b - 9, GW, dark(GW));
        drip(7, b - 21, b - 15, GW, dark(GW));
        drip(3, b - 14, b - 6, WX, WS);
        drip(5, b - 21, b - 16, WX, WS);
        drip(4, b - 15, b - 12, WX, WS);
        drip(11, b - 13, b - 4, WS, dark(WS));
        drip(2, b - 12, b - 10, WX, WS);
        c.rect(4, b - 24, 9, b - 23, WX); // the lump of it round the lip
        c.row(b - 22, 3, 9, WX);
        c.row(b - 22, 7, 9, WS);
        c.col(9, b - 24, b - 23, WS);
        c.rect(3, b - 21, 4, b - 19, WX);
        c.set(4, b - 19, WS);
        c.set(3, b - 18, WS);
        c.set(10, b - 22, RW);
        c.set(10, b - 21, dark(RW));
        c.set(7, b - 5, WX); // a blob that fell clear
        c.set(8, b - 5, WS);
        const top = used ? b - 26 : b - 27;
        c.rect(6, top, 8, b - 25, C.white); // the stub of candle
        c.col(8, top, b - 25, WS);
        c.set(7, top - 1, C.black);
        if (used) {
          flame(c, 7, top - 2, 5, 3);
          c.col(6, top, b - 19, C.white); // a fresh drip running
          c.set(6, b - 18, C.white);
          c.set(5, b - 18, C.white);
          c.set(7, top, FL);
        }
      },
    });
  }
  {
    const TB = { hi: hex('#7a7468'), l: hex('#5a554c'), m: hex('#403c36'), d: hex('#2c2824'), dd: hex('#1a1716') },
      ST = { hi: hex('#c0c3c9'), l: hex('#9da0a6'), m: hex('#7f8288'), d: hex('#5c5e66') },
      FLN = { l: hex('#a9a6a9'), m: hex('#77747a'), d: hex('#4f4d56') };
    const box = (c, x0, x1, b, open) => {
      const cx = (x0 + x1) / 2,
        r = (x1 - x0 + 1) / 2;
      for (let y = b - 9; y <= b; y++) span(c, cx, y, y <= b - 3 ? r : r * Math.sqrt(1 - ((y - (b - 3)) / 3.6) ** 2), TB);
      c.col(x0 + 3, b - 5, b - 2, TB.hi);
      c.set(x0 + 4, b - 1, TB.hi);
      c.set(x1 - 6, b - 3, TB.dd); // a dent, a rust spot
      c.set(x1 - 5, b - 2, TB.dd);
      c.set(x0 + 7, b - 2, C.rust);
      if (!open) {
        c.oval(x0, b - 10, x1, b - 4, TB.dd);
        c.oval(x0, b - 11, x1, b - 5, TB.m);
        c.row(b - 6, x0 + 3, x0 + 8, TB.l);
        c.oval(x0, b - 12, x1, b - 6, TB.l);
        c.oval(x0 + 1, b - 11, x1 - 1, b - 7, TB.m);
        c.row(b - 11, x0 + 5, x1 - 5, TB.d); // smoke-black on the lid
        c.row(b - 8, x0 + 6, x1 - 3, TB.d);
        c.set(x1 - 4, b - 9, TB.dd);
        c.set(x0 + 3, b - 9, TB.l);
      } else {
        c.oval(x0, b - 12, x1, b - 6, TB.l);
        c.oval(x0 + 1, b - 11, x1 - 1, b - 7, TB.dd);
        c.oval(x0 + 3, b - 10, x1 - 4, b - 7, hex('#0e0c0c')); // the char cloth, catching
        c.oval(x0 + 5, b - 10, x1 - 7, b - 8, C.blood);
        c.row(b - 9, x0 + 7, x1 - 9, FO);
        c.set(x0 + 8, b - 9, FL);
        c.set(x0 + 9, b - 9, FW);
        c.set(x1 - 6, b - 8, C.red);
        c.set(x0 + 5, b - 8, C.red);
      }
    };
    const flint = (c, x, b) => {
      c.poly(
        [
          [x, b],
          [x, b - 2],
          [x + 2, b - 5],
          [x + 4, b - 4],
          [x + 5, b - 1],
          [x + 5, b],
        ],
        FLN.m,
      );
      c.line(x, b - 2, x + 2, b - 5, FLN.l);
      c.line(x + 1, b - 2, x + 2, b - 4, FLN.l);
      c.line(x + 4, b - 3, x + 5, b, FLN.d);
      c.row(b, x + 1, x + 5, FLN.d);
      c.set(x + 3, b - 2, FLN.d);
      c.set(x + 2, b - 5, C.white);
    };
    add('tinderbox-flint-steel', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 24,
      u: [30, 24],
      f(c, used) {
        const b = c.h - 3;
        box(c, 2, 21, b, used);
        flint(c, 22, b);
        if (!used) {
          c.row(b - 11, 6, 15, ST.l); // the striking steel, a C of iron, laid on the lid
          c.row(b - 8, 6, 15, ST.d);
          c.rect(5, b - 10, 6, b - 9, ST.m);
          c.set(5, b - 11, ST.l);
          c.set(5, b - 8, ST.d);
          c.set(16, b - 10, ST.m);
          c.set(16, b - 9, ST.d);
          c.set(7, b - 11, ST.hi);
          c.set(8, b - 11, ST.hi);
        } else {
          c.rect(25, b - 16, 26, b - 7, ST.m); // the steel, struck down on the flint
          c.col(25, b - 16, b - 7, ST.l);
          c.row(b - 17, 22, 25, ST.l);
          c.row(b - 16, 22, 23, ST.m);
          c.row(b - 6, 22, 25, ST.d);
          c.row(b - 7, 22, 23, ST.m);
          c.set(25, b - 14, ST.hi);
          c.set(25, b - 13, ST.hi);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        box(c, 4, 19, b, used);
        if (!used) {
          c.rect(9, b - 10, 21, b - 9, ST.m); // the steel across the lid, overhanging
          c.row(b - 10, 9, 21, ST.l);
          c.row(b - 9, 9, 21, ST.d);
          c.rect(21, b - 11, 22, b - 10, ST.m);
          c.set(10, b - 10, ST.hi);
          c.set(11, b - 10, ST.hi);
          flint(c, 4, b - 9);
        } else {
          c.line(21, b, 19, b - 11, ST.m); // the steel propped against the box
          c.line(22, b, 20, b - 11, ST.d);
          c.line(20, b, 18, b - 11, ST.l);
          c.rect(17, b - 12, 19, b - 11, ST.l);
          c.rect(21, b - 1, 23, b, ST.d);
        }
      },
      after(c, view, used) {
        if (view !== 'used') return;
        const b = c.h - 3;
        for (const [x, y, k] of [[21, b - 8, FW], [20, b - 11, FL], [18, b - 12, FO], [22, b - 13, FL], [19, b - 14, FW], [16, b - 14, FO], [21, b - 15, FO], [18, b - 16, FL]]) c.set(x, y, k);
      },
    });
  }
  {
    const K1 = hex('#24222a'),
      K2 = hex('#3a3640'),
      GD = hex('#b8963a'),
      GH = hex('#dcc070'),
      GS = hex('#8a6e2a'),
      SK = hex('#5a4a3a'),
      CARD = hex('#b5a47c'),
      STK = hex('#d0c6a8'),
      HEAD = hex('#b3342c');
    const striker = (c, x0, x1, y0, y1) => {
      c.rect(x0, y0, x1, y1, SK); // the striking strip, scored by old matches
      c.row(y0, x0, x1, hex('#3a2e24'));
      for (let x = x0 + 1; x < x1; x += 3) c.set(x, y0 + 2, dark(SK));
      c.line(x0 + 2, y0 + 1, x0 + 6, y0 + 3, hex('#8a7862'));
      if (x1 - x0 > 8) c.line(x1 - 6, y0 + 2, x1 - 2, y0 + 1, hex('#8a7862'));
    };
    const match = (c, x0, y0, x1, y1) => {
      c.line(x0, y0, x1, y1, STK);
      c.line(x0 + 1, y0, x1 + 1, y1, hex('#8f866a'));
      c.rect(x1, y1 - 2, x1 + 1, y1, hex('#2a2018')); // charred
      flame(c, x1, y1 - 3, 8, 5);
    };
    add('matchbook-club', {
      res: 4,
      w: 20,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [28, 32],
      su: [20, 32],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 17, b, K1);
          c.row(2, 2, 17, K2);
          c.col(2, 2, b - 4, K2);
          c.rect(9, 4, 10, 10, GD); // the sunburst: a half sun and its rays, gold on black
          c.col(9, 4, 10, GH);
          c.line(6, 11, 3, 8, GH);
          c.line(13, 11, 16, 8, GD);
          c.line(7, 10, 6, 5, GH);
          c.line(12, 10, 13, 5, GD);
          c.line(5, 13, 3, 12, GH);
          c.line(14, 13, 16, 12, GD);
          c.rect(7, 13, 12, 15, GD);
          c.row(12, 8, 11, GD);
          c.row(12, 8, 9, GH);
          c.set(7, 13, GH);
          c.set(8, 13, GH);
          c.row(15, 7, 12, GS);
          c.row(16, 3, 16, GD);
          c.row(16, 3, 8, GH);
          c.set(3, 3, GS); // stepped corners
          c.set(4, 3, GS);
          c.set(3, 4, GS);
          c.set(16, 3, GS);
          c.set(15, 3, GS);
          c.set(16, 4, GS);
          striker(c, 2, 17, b - 4, b);
          c.row(b - 3, 8, 11, hex('#9a9da0')); // the staple
          c.set(11, b - 3, hex('#6a6d72'));
          return;
        }
        c.rect(2, 2, 17, 11, CARD); // the cover flipped up: bare card inside
        c.row(2, 2, 17, K2);
        c.col(2, 2, 11, K1);
        c.col(17, 2, 11, K1);
        c.row(3, 3, 16, lite(CARD));
        c.rect(3, 9, 16, 11, dark(CARD));
        c.rect(3, 12, 16, b - 6, hex('#2a2622'));
        for (let i = 0; i < 7; i++) {
          const x = 3 + i * 2;
          if (i === 4) {
            c.rect(x, b - 8, x, b - 6, STK); // the stub of the one torn out
            continue;
          }
          c.rect(x, 12, x, b - 6, STK);
          c.rect(x + 1, 14, x + 1, b - 6, hex('#8f866a'));
          c.rect(x, 11, x + 1, 13, HEAD);
          c.set(x, 11, hex('#d05a48'));
          c.set(x + 1, 13, dark(HEAD));
        }
        c.rect(2, b - 5, 17, b - 5, K2);
        striker(c, 2, 17, b - 4, b);
        c.row(b - 3, 8, 11, hex('#9a9da0'));
        match(c, 21, b, 24, b - 11);
      },
      s(c, used) {
        const b = c.h - 3,
          t = used ? 12 : 2;
        c.rect(5, t, 6, b, STK); // the comb of matches between the covers
        c.col(6, t, b, hex('#8f866a'));
        c.col(7, t, b, K1);
        c.col(4, t, b, K2);
        c.rect(3, b - 4, 4, b, SK);
        c.col(3, b - 4, b, hex('#8a7862'));
        c.row(b, 3, 7, K1);
        if (!used) {
          c.row(2, 4, 7, K2);
          c.set(4, 3, K2);
        } else {
          c.rect(5, t, 6, t + 1, HEAD);
          c.col(4, t, b - 5, hex('#2a2622'));
          c.line(7, 12, 10, 3, K1); // the cover thrown back
          c.line(8, 12, 11, 3, K2);
          c.line(6, 12, 9, 3, CARD);
          match(c, 13, 23, 15, 15);
        }
      },
    });
  }
  {
    const BR = { hi: hex('#dcc068'), l: hex('#c09c48'), m: hex('#a08238'), d: hex('#7a6228'), dd: hex('#5a481e') },
      COP = hex('#a8603a'),
      ST = { hi: hex('#c0c3c9'), l: hex('#a3a6ac'), m: hex('#8f9296'), d: hex('#5a5c62'), dd: hex('#3a3c42') };
    /** A brass slab x0..x1, y0..y1, light down its left and dark down its right. */
    const slab = (c, x0, y0, x1, y1) => {
      c.rect(x0, y0, x1, y1, BR.m);
      c.rect(x0, y0, x0 + 2, y1, BR.l);
      c.rect(x1 - 2, y0, x1, y1, BR.d);
      c.col(x1, y0, y1, BR.dd);
      if (x1 - x0 > 9) c.col(x0 + 2, y0 + 2, y1 - 3, BR.hi);
      else c.col(x0 + 1, y0 + 2, y1 - 3, BR.hi);
    };
    const wear = (c, pts) => pts.forEach(([x, y]) => c.set(x, y, COP));
    const works = (c, x, y, wheel) => {
      c.rect(x, y - 7, x + 6, y, ST.m); // the chimney with its wind holes
      c.col(x, y - 7, y, ST.l);
      c.col(x + 6, y - 7, y, ST.d);
      c.row(y - 7, x, x + 6, ST.hi);
      for (const yy of [y - 5, y - 3, y - 1]) for (const xx of [x + 2, x + 4]) c.set(xx, yy, ST.dd);
      if (wheel) {
        c.rect(x + 7, y - 4, x + 9, y, ST.d); // the flint wheel
        for (let yy = y - 4; yy <= y; yy += 2) c.row(yy, x + 7, x + 9, ST.dd);
        c.set(x + 7, y - 5, ST.d);
        c.set(x + 8, y - 5, ST.d);
      }
      flame(c, x + 3, y - 8, 8, 5);
    };
    add('petrol-lighter-brass', {
      res: 4,
      w: 20,
      h: 24,
      need: 'side used sideUsed',
      sw: 16,
      u: [28, 32],
      su: [20, 32],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          slab(c, 3, 2, 16, b);
          c.row(2, 4, 15, BR.l);
          c.row(b, 4, 16, BR.dd);
          for (const [x, y] of [[3, 2], [16, 2], [3, b], [16, b]]) c.clear(x, y);
          c.row(9, 3, 16, BR.dd); // where the lid meets the case
          c.row(10, 4, 9, BR.hi);
          c.frame(7, 13, 13, 18, BR.d); // a panel for initials, never engraved
          c.row(18, 7, 13, BR.hi);
          c.col(13, 13, 18, BR.hi);
          wear(c, [[4, 2], [3, 3], [15, 2], [16, 3], [3, b - 1], [4, b], [16, b - 1], [15, b], [3, 12], [3, 13], [16, 7]]);
          c.line(9, 4, 11, 6, BR.d); // a scratch, a dent
          c.set(13, 5, BR.dd);
          c.set(14, 6, BR.hi);
          return;
        }
        slab(c, 11, b - 11, 24, b);
        c.row(b, 12, 24, BR.dd);
        c.clear(11, b);
        c.clear(24, b);
        c.row(b - 11, 11, 24, BR.dd);
        c.row(b - 10, 12, 17, BR.hi);
        c.frame(15, b - 8, 21, b - 3, BR.d);
        c.row(b - 3, 15, 21, BR.hi);
        c.col(21, b - 8, b - 3, BR.hi);
        wear(c, [[11, b - 1], [12, b], [24, b - 1], [23, b], [11, b - 6], [24, b - 9]]);
        c.poly(
          [
            [4, b - 12],
            [10, b - 12],
            [8, b - 23],
            [2, b - 23],
          ],
          BR.m,
        ); // the lid thrown back on its hinge
        c.line(4, b - 12, 2, b - 23, BR.l);
        c.line(5, b - 12, 3, b - 23, BR.l);
        c.line(10, b - 12, 8, b - 23, BR.dd);
        c.line(9, b - 12, 7, b - 23, hex('#2e2610'));
        c.row(b - 23, 2, 8, BR.hi);
        c.set(2, b - 23, COP);
        c.set(8, b - 23, COP);
        c.set(4, b - 16, BR.hi);
        c.rect(10, b - 13, 11, b - 11, BR.dd);
        works(c, 14, b - 12, true);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          slab(c, 4, 2, 11, b);
          c.row(2, 5, 10, BR.l);
          c.row(b, 5, 11, BR.dd);
          for (const [x, y] of [[4, 2], [11, 2], [4, b], [11, b]]) c.clear(x, y);
          c.row(9, 4, 11, BR.dd);
          c.rect(7, 7, 8, 12, BR.m); // the hinge
          for (let y = 7; y <= 12; y += 2) c.row(y, 7, 8, BR.hi);
          c.col(9, 7, 12, BR.dd);
          wear(c, [[5, 2], [4, 3], [10, 2], [11, 3], [4, b - 1], [5, b], [11, b - 1], [10, b], [4, 14]]);
          return;
        }
        works(c, 6, b - 12, false);
        slab(c, 6, b - 11, 13, b);
        c.row(b, 7, 13, BR.dd);
        c.clear(6, b);
        c.clear(13, b);
        c.rect(5, b - 16, 14, b - 9, BR.m); // the lid hanging open toward us: its hollow
        c.row(b - 16, 5, 14, BR.hi);
        c.col(5, b - 16, b - 9, BR.l);
        c.col(14, b - 16, b - 9, BR.d);
        c.row(b - 9, 5, 14, BR.dd);
        c.rect(7, b - 14, 12, b - 11, hex('#2e2610'));
        c.row(b - 11, 7, 12, BR.d);
        c.set(5, b - 16, COP);
        c.set(14, b - 16, COP);
        c.rect(9, b - 8, 10, b - 7, BR.hi);
        wear(c, [[6, b - 1], [7, b], [13, b - 1], [12, b]]);
      },
    });
  }
  {
    const GL = { hi: hex('#d6e4e4'), l: hex('#b9cdd0'), m: hex('#8fa6a8'), d: hex('#6f8588'), in: hex('#526467') },
      W1 = hex('#9a958a'),
      W2 = hex('#5a564e'),
      SOOT = hex('#33373a'),
      AL = hex('#b0b3b8');
    const jar = (c, o, used) => {
      const b = c.h - 3,
        warm = (k) => (used ? blend(k, FO, 0.45) : k);
      c.rect(o + 2, 10, o + 12, b, warm(GL.in));
      c.row(8, o + 3, o + 11, GL.l); // the screw rim
      c.row(8, o + 4, o + 7, GL.hi);
      for (let x = o + 3; x <= o + 11; x++) c.set(x, 9, (x - o) % 2 ? W1 : W2); // the wire twisted round the neck
      c.set(o + 2, 9, W2);
      c.set(o + 12, 9, W2);
      if (used) {
        c.oval(o + 3, 11, o + 11, b - 1, hex('#b8742a')); // the glow filling the jar
        c.oval(o + 4, 12, o + 10, b - 2, hex('#d9a03a'));
        c.oval(o + 5, 13, o + 9, b - 4, FL);
      }
      for (const [x, y] of [[6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 10], [8, 11], [9, 11], [10, 11], [11, 11], [10, 12], [11, 12], [11, 13], [3, 10], [4, 10], [3, 11]])
        c.set(o + x, y, used ? hex('#5a3a20') : SOOT); // soot inside the glass
      c.col(o + 2, 10, b, warm(GL.m));
      c.col(o + 12, 10, b, warm(GL.d));
      c.rect(o + 2, b - 1, o + 12, b, warm(GL.m)); // the thick foot
      c.row(b, o + 3, o + 11, warm(GL.d));
      c.row(b - 1, o + 3, o + 6, warm(GL.l));
      c.clear(o + 2, b);
      c.clear(o + 12, b);
      c.clear(o + 2, 10);
      c.clear(o + 12, 10);
      c.col(o + 4, 12, b - 7, GL.hi); // shine
      c.set(o + 5, 12, GL.hi);
      c.set(o + 5, 13, GL.hi);
      c.set(o + 10, b - 3, warm(GL.l));
      c.rect(o + 5, b - 3, o + 9, b - 2, AL); // the tea-light in its tin
      c.row(b - 2, o + 5, o + 9, hex('#7f8288'));
      c.row(b - 4, o + 5, o + 9, C.white);
      c.set(o + 9, b - 4, C.bone);
      c.set(o + 7, b - 5, C.black);
      if (used) flame(c, o + 7, b - 6, 5, 3);
    };
    const loop = (c, o) => {
      const xs = [3, 3, 3, 4, 4, 5, 6]; // rows 9 … 3
      xs.forEach((x, i) => {
        c.set(o + x, 8 - i, i % 2 ? W1 : W2);
        c.set(o + 14 - x, 8 - i, i % 2 ? W2 : W1);
      });
      c.set(o + 7, 1, W1);
      c.set(o + 6, 1, W2);
      c.set(o + 8, 1, W2);
      c.set(o + 7, 0, W2);
    };
    add('jam-jar-lantern', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [27, 24],
      f: (c, used) => jar(c, used ? 6 : 0, used),
      after(c, view, used) {
        loop(c, used ? 6 : 0);
        if (!used) return;
        /* short rays of light round the jar */
        for (const [x0, y0, x1, y1] of [[4, 15, 2, 15], [22, 15, 24, 15], [5, 10, 3, 8], [21, 10, 23, 8], [5, 20, 3, 22], [21, 20, 23, 22]]) {
          c.line(x0, y0, x1, y1, FL);
          c.set(x1, y1, FO);
        }
      },
    });
  }
  {
    const PK = { hi: hex('#dccfcc'), l: hex('#c2b0ae'), m: hex('#a58a8a'), d: hex('#8a7676'), dd: hex('#6e5c5c') },
      FG = { hi: hex('#e4e0dc'), l: hex('#d0ccc6'), m: hex('#b8b4ae'), d: hex('#98948e'), dd: hex('#7a7670') },
      WD = { hi: hex('#dcc090'), l: hex('#c8a878'), m: hex('#b08e60'), d: hex('#8a6c46'), dd: hex('#6a5234') },
      POOL = hex('#d8c6be');
    add('scented-candle-jar', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [32, 28],
      f(c, used) {
        const b = c.h - 3,
          t = b - 15;
        lathe(
          c,
          11.5,
          [
            [t, 9],
            [b - 1, 9],
            [b, 8],
          ],
          (x, y, tt) => tone(y < t + 3 || y > b - 2 ? FG : PK, tt),
        );
        c.row(b - 2, 4, 19, PK.dd); // the thick glass foot
        c.row(t + 3, 4, 19, PK.hi); // the top of the wax, seen through the frosting
        c.col(5, t + 5, b - 4, PK.hi);
        c.set(6, t + 5, PK.hi);
        c.rect(8, t + 5, 15, t + 11, C.bone); // a plain label: a sprig, no words
        c.frame(8, t + 5, 15, t + 11, hex('#b0a888'));
        c.col(11, t + 7, t + 10, hex('#6a7a5a'));
        c.set(10, t + 8, hex('#6a7a5a'));
        c.set(12, t + 7, hex('#6a7a5a'));
        c.set(13, t + 6, hex('#6a7a5a'));
        c.set(12, t + 9, hex('#6a7a5a'));
        c.set(10, t + 6, hex('#8a6a7a'));
        if (!used) {
          lathe(
            c,
            11.5,
            [
              [2, 9.5],
              [5, 9.5],
            ],
            WD,
          ); // the wooden lid
          c.row(2, 3, 19, WD.hi);
          c.row(5, 2, 21, WD.dd);
          c.row(3, 6, 12, WD.d);
          c.row(4, 9, 17, WD.dd);
          c.set(5, 4, WD.d);
          c.row(6, 3, 20, FG.d);
        } else {
          c.oval(3, t - 2, 20, t + 2, FG.l); // the open mouth: a pool of melted wax
          c.oval(4, t - 1, 19, t + 1, POOL);
          c.row(t - 2, 6, 12, FG.hi);
          c.row(t - 1, 7, 15, PK.d);
          c.row(t, 6, 10, C.white);
          c.set(15, t + 1, PK.l);
          c.col(11, t - 2, t - 1, C.black);
          flame(c, 11, t - 3, 6, 3);
          c.oval(22, b - 13, 28, b, WD.m); // the lid, leaning against it
          c.oval(22, b - 13, 26, b, WD.l);
          c.col(23, b - 9, b - 4, WD.hi);
          c.col(25, b - 10, b - 2, WD.d);
          c.col(28, b - 8, b - 4, WD.dd);
          c.col(27, b - 11, b - 1, WD.d);
          c.set(24, b - 6, WD.d);
        }
      },
    });
  }
  {
    const CN = { hi: hex('#8a744a'), l: hex('#665838'), m: hex('#4a3f2a'), d: hex('#352c1e'), dd: hex('#241e16') },
      B1 = hex('#9a8040'),
      B2 = hex('#7a6434'),
      B3 = hex('#544424');
    const cone = (c, cx, r, b) => {
      lathe(
        c,
        cx,
        [
          [b - 10, 0.5],
          [b - 9, 1],
          [b - 2, r],
          [b, r],
        ],
        CN,
      );
      c.row(b - 2, cx - r + 1, cx + r - 1, CN.dd); // the rolled lip
      for (let x = Math.ceil(cx - r); x <= cx + r; x++) c.set(x, b, x < cx - 1 ? B1 : x < cx + 2 ? B2 : B3);
      for (let x = Math.ceil(cx - r); x <= cx + r; x++) c.set(x, b - 1, x < cx ? B2 : B3);
      c.set(cx - 1, b - 6, CN.hi);
      c.set(cx - 1, b - 5, CN.hi);
      c.set(cx - 2, b - 4, CN.hi);
      c.rect(cx - 1, b - 12, cx, b - 11, B1); // a bead at the tip
      c.set(cx, b - 11, B3);
    };
    const ring = (c, x, y, edge) => {
      if (edge) {
        c.rect(x + 1, y, x + 2, y + 4, B2);
        c.col(x + 1, y, y + 4, B1);
        return;
      }
      c.rect(x, y, x + 4, y + 4, B2);
      c.row(y, x + 1, x + 3, B1);
      c.col(x, y + 1, y + 3, B1);
      c.col(x + 4, y + 1, y + 3, B3);
      c.clear(x, y);
      c.clear(x + 4, y);
      c.clear(x, y + 4);
      c.clear(x + 4, y + 4);
      c.rect(x + 2, y + 1, x + 2, y + 3, C.night);
      c.set(x + 1, y + 2, C.night);
      c.set(x + 3, y + 2, C.night);
    };
    const curl = (c, x, b) => {
      const pts = [[5, 0], [4, 0], [3, -1], [2, -2], [1, -3], [1, -4], [2, -5], [3, -6], [3, -7], [2, -8], [1, -9], [0, -10], [0, -11], [1, -12], [2, -13]];
      pts.forEach(([dx, dy], i) => c.set(x + dx, b + dy, i > 11 ? blend(SMOKE, C.stoneDark, 0.45) : SMOKE));
    };
    add('candle-snuffer-cone', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      sw: 12,
      u: [30, 27],
      su: [21, 27],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(10, 7, 11, b - 6, B2); // the long handle
          c.col(10, 7, b - 6, B1);
          c.set(9, b - 6, B2);
          c.set(9, b - 7, B2);
          c.row(12, 10, 11, B3);
          ring(c, 8, 2, false);
          cone(c, 7, 4, b);
        } else {
          c.line(13, b - 9, 25, 7, B1);
          c.line(14, b - 9, 26, 7, B2);
          c.line(13, b - 8, 26, 8, B3);
          ring(c, 23, 2, false);
          cone(c, 10, 4, b - 2);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(7, 7, 8, b - 6, B2);
          c.col(7, 7, b - 6, B1);
          c.row(12, 7, 8, B3);
          ring(c, 6, 2, true);
          cone(c, 5, 3, b);
        } else {
          c.line(10, b - 9, 16, 7, B1);
          c.line(11, b - 9, 17, 7, B2);
          ring(c, 15, 2, true);
          cone(c, 8, 3, b - 2);
        }
      },
      after(c, view, used) {
        if (used) curl(c, view === 'used' ? 1 : 0, c.h - 3);
      },
    });
  }
  {
    const CY = { hi: hex('#cc9066'), l: hex('#b46e4a'), m: hex('#9a5236'), d: hex('#733a26'), dd: hex('#52281a') },
      SOOT = hex('#2e1a14');
    add('clay-oil-lamp', {
      res: 3,
      w: 24,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [24, 21],
      su: [15, 21],
      f(c, used) {
        const b = c.h - 3;
        c.rect(2, b - 6, 3, b - 3, CY.m); // a pierced lug to hold it by
        c.set(2, b - 6, CY.l);
        c.set(3, b - 3, CY.d);
        c.poly(
          [
            [13, b - 6],
            [19, b - 5],
            [21, b - 4],
            [21, b - 2],
            [19, b - 1],
            [13, b],
          ],
          CY.m,
        ); // the pinched spout
        c.line(13, b - 6, 19, b - 5, CY.l);
        c.row(b - 1, 14, 19, CY.d);
        c.row(b, 13, 16, CY.dd);
        c.oval(3, b - 7, 15, b, CY.d); // the body, a low round
        c.oval(3, b - 8, 15, b - 2, CY.m);
        c.oval(4, b - 8, 13, b - 4, CY.l);
        c.oval(6, b - 7, 11, b - 4, CY.m); // the sunk top with the filling hole
        c.row(b - 7, 7, 10, CY.d);
        c.oval(7, b - 6, 10, b - 5, SOOT);
        c.set(5, b - 7, CY.hi);
        c.set(6, b - 8, CY.hi);
        c.set(7, b - 8, CY.hi);
        for (const [x, y] of [[4, b - 4], [6, b - 2], [9, b - 2], [12, b - 3], [14, b - 5]]) c.set(x, y, CY.dd); // a row of pricked dots
        c.row(b, 5, 13, CY.dd);
        c.rect(19, b - 4, 20, b - 3, SOOT); // the wick hole, sooted
        c.set(18, b - 4, CY.dd);
        c.set(21, b - 3, CY.dd);
        c.set(18, b - 5, SOOT);
        c.set(20, b - 2, CY.dd);
        c.set(17, b - 4, CY.d);
        if (used) {
          c.set(20, b - 5, C.bone); // the wick
          flame(c, 20, b - 6, 7, 3);
        }
      },
      s(c, used) {
        const b = c.h - 3;
        c.oval(2, b - 7, 12, b, CY.d);
        c.oval(2, b - 8, 12, b - 2, CY.m);
        c.oval(3, b - 8, 10, b - 5, CY.l);
        c.row(b - 7, 5, 9, CY.d);
        c.row(b - 6, 6, 8, SOOT);
        c.set(4, b - 7, CY.hi);
        c.set(5, b - 8, CY.hi);
        c.oval(5, b - 5, 9, b, CY.m); // the spout, toward us
        c.row(b - 5, 6, 8, CY.l);
        c.col(9, b - 3, b - 1, CY.d);
        c.row(b, 6, 8, CY.dd);
        c.rect(6, b - 3, 8, b - 2, SOOT);
        c.set(7, b - 4, CY.dd);
        c.set(6, b - 1, CY.dd);
        c.set(8, b - 1, CY.dd);
        c.row(b, 3, 4, CY.dd);
        c.row(b, 10, 11, CY.dd);
        if (used) {
          c.set(7, b - 4, C.bone);
          flame(c, 7, b - 5, 7, 3);
        }
      },
    });
  }
  /* ---------- papers and books ---------- */
  const PG = { hi: hex('#e6dcc0'), l: hex('#d8ceb0'), m: hex('#c8bea3'), d: hex('#a89e84'), dd: hex('#8a8068') },
    INK = hex('#3a3a4a');
  {
    const CUT = [
      [hex('#e4dfd0'), hex('#1e1b24')],
      [hex('#1e1b24'), hex('#e4dfd0')],
      [hex('#9a978c'), hex('#1e1b24')],
      [hex('#c8b070'), hex('#3a2a20')],
      [hex('#b3342c'), hex('#e4dfd0')],
      [hex('#8fa6b8'), hex('#1e1b24')],
      [hex('#e4dfd0'), hex('#8f1d1d')],
    ];
    /** A crooked row of letters cut from newspapers (ghost: only showing through the paper; thin: seen aslant). */
    const bits = (c, x0, x1, y, seed, ghost, thin) => {
      const r = rnd(seed);
      let x = x0 + (r() < 0.5 ? 1 : 0);
      while (x < x1 - 1) {
        const w = 2 + (r() < 0.4 ? 1 : 0),
          h = thin ? 1 : 2 + (r() < 0.35 ? 1 : 0),
          dy = thin ? 0 : r() < 0.3 ? 1 : 0,
          k = Math.floor(r() * CUT.length),
          gx = r() < 0.5 ? 0 : w - 1,
          gy = r() < 0.5 ? 0 : h - 1;
        if (x + w - 1 > x1) break;
        c.rect(x, y + dy, x + w - 1, y + dy + h - 1, ghost ? (k === 1 || k === 4 ? PG.dd : PG.d) : CUT[k][0]);
        if (!ghost && !thin) {
          c.set(x + gx, y + dy + gy, CUT[k][1]);
          if (w > 2) c.set(x + 1, y + dy + (h > 2 ? 1 : 1 - gy), CUT[k][1]);
        }
        x += w + 1 + (r() < 0.25 ? 1 : 0);
      }
    };
    add('poison-pen-letter', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [24, 33],
      su: [24, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 15, b, PG.m); // folded in three; the pasted letters show through the back
          c.row(2, 2, 15, PG.hi);
          c.col(2, 3, b, PG.l);
          c.col(15, 3, b, PG.d);
          c.row(b, 3, 15, PG.dd);
          bits(c, 4, 13, 4, 3, true);
          bits(c, 4, 13, 12, 5, true);
          bits(c, 4, 13, 16, 8, true);
          c.row(9, 2, 15, PG.dd); // the edge of the top flap, lifting a little
          c.row(8, 2, 15, PG.hi);
          c.row(10, 3, 9, PG.d);
          c.clear(15, 2); // a turned corner
          c.clear(14, 2);
          c.clear(15, 3);
          c.set(13, 2, PG.d);
          c.set(14, 3, PG.d);
          c.set(15, 4, PG.d);
          c.set(13, 3, PG.hi);
          c.set(14, 4, PG.hi);
          c.set(5, 19, C.white); // paste, dried shiny
          c.set(6, 19, C.white);
          c.set(6, 20, C.white);
          c.set(11, 8, hex('#b8a878'));
          return;
        }
        c.rect(2, 2, 21, b, PG.m);
        c.row(2, 2, 21, PG.hi);
        c.col(2, 3, b, PG.l);
        c.col(21, 3, b, PG.d);
        c.row(b, 3, 21, PG.dd);
        for (const y of [11, 20]) {
          c.row(y, 2, 21, PG.d); // the folds
          c.row(y + 1, 2, 21, PG.hi);
        }
        bits(c, 4, 19, 4, 11);
        bits(c, 4, 19, 7, 23);
        bits(c, 4, 18, 14, 31);
        bits(c, 5, 19, 17, 47);
        bits(c, 4, 15, 23, 59);
        c.set(9, 6, C.white); // smears of paste
        c.set(17, 16, C.white);
        c.set(18, 16, C.white);
        c.set(6, 22, C.white);
        c.rect(10, b - 3, 13, b - 2, C.blood); // one smudged red mark
        c.set(9, b - 3, C.blood);
        c.set(14, b - 2, hex('#b05048'));
        c.set(15, b - 1, hex('#b05048'));
        c.set(11, b - 1, hex('#b05048'));
        c.set(12, b - 4, hex('#b05048'));
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.col(4, 3, b, PG.l); // edge-on: three thicknesses of paper
          c.col(5, 2, b - 1, PG.dd);
          c.col(6, 2, b, PG.m);
          c.col(7, 3, b, PG.d);
          c.set(5, 2, PG.hi);
          c.set(6, 2, PG.hi);
          c.rect(8, b - 5, 8, b, PG.m); // the last flap springing open
          c.set(8, b - 6, PG.l);
          c.set(7, b - 7, PG.dd);
          return;
        }
        for (let y = 4; y <= b; y++) {
          const t = (y - 4) / (b - 4),
            x0 = Math.round(6 - 4 * t),
            x1 = Math.round(17 + 4 * t);
          c.row(y, x0, x1, PG.m);
          c.set(x0, y, PG.l);
          c.set(x1, y, PG.d);
        }
        c.row(4, 6, 17, PG.hi);
        c.row(b, 3, 20, PG.dd);
        c.row(7, 6, 18, PG.d);
        c.row(10, 4, 19, PG.d);
        bits(c, 7, 16, 5, 11, false, true);
        bits(c, 6, 17, 6, 23, false, true);
        bits(c, 6, 17, 8, 31, false, true);
        bits(c, 5, 18, 9, 47, false, true);
        bits(c, 5, 16, 12, 59, false, true);
        c.rect(10, b - 2, 12, b - 2, C.blood);
        c.set(13, b - 1, hex('#b05048'));
      },
    });
  }
  {
    const BLK = hex('#1e1b24'),
      GRY = hex('#7a7670'),
      VI = hex('#6a4a8a'),
      VL = hex('#8f70b0'),
      LEAF = hex('#4f6b3c');
    /** The face of the card, its top left corner at x, y: 20 x 14. */
    const face = (c, x, y) => {
      c.rect(x, y, x + 19, y + 13, BLK);
      c.rect(x + 2, y + 2, x + 17, y + 11, PG.l);
      c.row(y + 2, x + 2, x + 17, PG.hi);
      c.col(x + 17, y + 3, y + 11, PG.m);
      c.row(y + 3, x + 9, x + 10, INK); // a tiny urn, draped
      c.row(y + 4, x + 7, x + 12, INK);
      c.rect(x + 8, y + 5, x + 11, y + 5, INK);
      c.set(x + 9, y + 5, GRY);
      c.row(y + 6, x + 9, x + 10, INK);
      c.row(y + 7, x + 8, x + 11, INK);
      c.row(y + 9, x + 4, x + 15, GRY); // lines no one can read
      c.set(x + 9, y + 9, PG.l);
      c.row(y + 10, x + 7, x + 12, GRY);
      c.set(x + 15, y + 11, hex('#b8a878')); // foxing
      c.set(x + 3, y + 4, hex('#b8a878'));
    };
    const violet = (c, x, y) => {
      c.rect(x, y, x + 3, y + 2, VI);
      c.set(x + 1, y, VL);
      c.set(x, y + 1, VL);
      c.set(x + 3, y, VL);
      c.set(x + 2, y + 1, hex('#d9a03a'));
      c.set(x + 1, y - 1, VI);
      c.set(x + 2, y - 1, VL);
      c.set(x + 3, y + 3, VI);
    };
    add('mourning-card-black-edged', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 24,
      sh: 9,
      u: [27, 21],
      su: [21, 18],
      f(c, used) {
        const b = c.h - 3;
        if (!used) return face(c, 2, b - 13);
        c.poly(
          [
            [22, b - 13],
            [24, b - 11],
            [24, b],
            [22, b],
          ],
          PG.d,
        ); // the back leaf of the tent
        c.col(24, b - 11, b, BLK);
        c.set(23, b - 12, BLK);
        c.col(23, b - 9, b - 5, LEAF); // a pressed violet tucked inside
        violet(c, 20, b - 16);
        face(c, 2, b - 13);
        c.row(b - 14, 3, 21, PG.hi);
        c.set(22, b - 13, PG.l);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.row(b - 2, 3, 20, BLK); // edge-on: a thin black-edged line
          c.row(b - 1, 2, 21, PG.hi);
          c.row(b, 2, 21, BLK);
          c.set(2, b - 1, BLK);
          c.set(21, b - 1, BLK);
          return;
        }
        for (let y = 3; y <= b; y++) {
          const t = (y - 3) / (b - 3),
            xl = Math.round(9 - 6 * t),
            xr = Math.round(11 + 6 * t);
          c.set(xl, y, BLK);
          c.set(xl + 1, y, PG.l);
          c.set(xl + 2, y, PG.d);
          c.set(xr, y, BLK);
          c.set(xr - 1, y, PG.m);
          c.set(xr - 2, y, PG.dd);
        }
        c.row(2, 9, 11, BLK);
        c.row(3, 9, 11, PG.hi);
        c.col(10, b - 5, b - 1, LEAF);
        c.set(11, b - 2, LEAF);
        violet(c, 8, b - 8);
        c.row(b, 9, 12, LEAF);
      },
    });
  }
  {
    const GN = { hi: hex('#7a9474'), l: hex('#587456'), m: hex('#3f5a44'), d: hex('#2e4434'), dd: hex('#203024') },
      RD = { hi: hex('#c07a60'), l: hex('#a85040'), m: hex('#8f3a30'), d: hex('#6a2820'), dd: hex('#4a1c18') },
      WORN = hex('#b89068'),
      GILT = hex('#9a7a34'),
      STAIN = hex('#a89060'),
      RULE = hex('#b87868');
    /** A row of tiny figures between x0 and x1, right-ranged, in ink. */
    const figures = (c, x0, x1, y, seed, text) => {
      const r = rnd(seed),
        n = 1 + Math.floor(r() * (x1 - x0));
      if (text) c.row(y, x0, Math.min(x1, x0 + 1 + n), INK);
      else c.row(y, Math.max(x0, x1 - n), x1, INK);
      if (r() < 0.5 && n > 2) c.set(text ? x0 + 2 : x1 - 2, y, PG.m);
    };
    add('ledger-cloth-bound', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [45, 24],
      su: [45, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 17, b, GN.m);
          c.speckle(6, 3, 16, b - 1, GN.l, 5, 3); // the weave of the buckram
          c.speckle(6, 3, 16, b - 1, GN.d, 7, 9);
          c.row(2, 5, 17, GN.l);
          c.row(b, 5, 17, GN.dd);
          c.col(17, 3, b - 1, GN.d);
          c.col(18, 3, b - 1, PG.m); // the page edge, stained
          c.set(18, 3, PG.l);
          for (const y of [9, 10, 11, 17, b - 3, b - 2]) c.set(18, y, STAIN);
          c.rect(2, 2, 4, b, RD.m); // the leather back
          c.col(2, 2, b, RD.l);
          c.col(4, 2, b, RD.d);
          c.col(5, 2, b, GN.dd);
          for (const y of [6, 12, 19]) c.row(y, 2, 4, RD.dd);
          c.set(2, 9, WORN);
          c.set(2, 10, WORN);
          c.set(3, 15, WORN);
          for (const [yy, s] of [[2, 1], [b, -1]]) {
            c.poly(
              [
                [13, yy],
                [17, yy],
                [17, yy + 4 * s],
              ],
              RD.m,
            ); // the leather corners, rubbed through
            c.line(13, yy, 17, yy + 4 * s, RD.d);
            c.set(17, yy, WORN);
            c.set(16, yy, WORN);
            c.set(17, yy + s, WORN);
            c.set(16, yy + s, RD.l);
          }
          c.rect(8, 6, 14, 10, PG.l); // a paper label, its ink gone brown
          c.row(6, 8, 14, PG.hi);
          c.row(10, 8, 14, PG.d);
          c.row(8, 9, 13, hex('#6a5a48'));
          c.set(14, 10, GN.m);
          c.line(8, 15, 11, 18, GN.hi); // scuffs
          c.set(12, 20, GN.hi);
          c.set(7, 21, GN.hi);
          c.set(13, 14, GN.dd);
          c.set(14, 15, GN.dd);
          return;
        }
        c.rect(2, 4, 42, b, GN.m); // lying open
        c.row(b, 2, 42, GN.dd);
        c.row(4, 2, 42, GN.l);
        for (const [x, y] of [[2, 4], [3, 4], [2, 5], [42, 4], [41, 4], [42, 5], [2, b], [3, b], [2, b - 1], [42, b], [41, b], [42, b - 1]]) c.set(x, y, RD.m);
        c.rect(21, 4, 23, b, RD.d);
        c.rect(4, 5, 40, b - 2, PG.l);
        c.row(b - 1, 4, 40, PG.dd); // the thickness of the leaves
        c.row(b - 2, 4, 40, PG.d);
        c.row(5, 4, 40, PG.hi);
        c.col(22, 5, b - 1, hex('#5a5244')); // the gutter
        c.col(21, 5, b - 2, PG.d);
        c.col(23, 5, b - 2, PG.d);
        c.col(20, 5, b - 3, PG.m);
        c.col(24, 5, b - 3, PG.m);
        for (const x of [9, 16, 30, 36]) c.col(x, 6, b - 3, RULE); // ruled columns
        c.row(7, 5, 19, INK);
        c.row(7, 25, 39, INK);
        for (let y = 9, i = 0; y <= b - 4; y += 2, i++) {
          figures(c, 5, 8, y, 100 + i, true);
          figures(c, 11, 15, y, 200 + i);
          figures(c, 17, 19, y, 300 + i);
          if (i === 4) continue;
          figures(c, 25, 29, y, 400 + i, true);
          figures(c, 32, 35, y, 500 + i);
          figures(c, 37, 39, y, 600 + i);
        }
        c.row(13, 25, 39, C.blood); // one line struck through
        c.set(40, 12, C.blood);
        c.rect(5, b - 5, 7, b - 3, STAIN); // a ring from a cup
        c.set(6, b - 4, PG.l);
        c.set(8, b - 4, STAIN);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            7,
            [
              [2, 4.5],
              [b, 4.5],
            ],
            RD,
          ); // the thick leather spine
          c.col(2, 2, b, GN.l);
          c.col(12, 2, b, GN.dd);
          c.col(5, 3, b - 1, RD.hi);
          for (const y of [5, 10, 16, 21]) {
            c.row(y, 3, 11, RD.dd); // raised bands, the gilt worn off them
            for (let x = 4; x <= 10; x += 2) c.set(x, y - 1, GILT);
            c.set(3, y - 1, WORN);
          }
          c.rect(4, 12, 10, 14, hex('#2a2018')); // the title piece
          c.row(13, 5, 9, GILT);
          c.set(7, 13, hex('#2a2018'));
          c.row(2, 3, 11, RD.l);
          c.row(b, 3, 11, RD.dd);
          c.set(4, 18, WORN);
          c.set(5, 19, WORN);
          c.set(9, 7, RD.dd);
          return;
        }
        for (let y = 4; y <= b; y++) {
          const t = (y - 4) / (b - 4),
            x0 = Math.round(7 - 5 * t),
            x1 = Math.round(37 + 5 * t);
          c.row(y, x0, x1, y === b ? GN.dd : GN.m);
          if (y < b - 1 && y > 4) c.row(y, x0 + 2, x1 - 2, PG.l);
          if (y === b - 1) c.row(y, x0 + 2, x1 - 2, PG.dd);
          if (y > 4 && y < b) {
            c.set(x0 + 2 + Math.round((y - 4) * 0.9) + 4, y, RULE);
            c.set(x1 - 2 - Math.round((y - 4) * 0.9) - 4, y, RULE);
          }
        }
        c.row(4, 7, 37, GN.l);
        c.row(5, 9, 35, PG.hi);
        c.col(22, 4, b, RD.d);
        c.col(21, 5, b - 1, PG.d);
        c.col(23, 5, b - 1, PG.d);
        for (let y = 6, i = 0; y <= b - 3; y += 2, i++) {
          figures(c, 6 + (i < 2 ? 2 : 0), 10, y, 100 + i, true);
          figures(c, 14, 19, y, 200 + i);
          figures(c, 25, 30, y, 400 + i, true);
          figures(c, 34, 38 - (i < 2 ? 2 : 0), y, 600 + i);
        }
        c.row(8, 25, 37, C.blood);
        c.set(2, b, RD.m);
        c.set(42, b, RD.m);
      },
    });
  }
  {
    const BK = { hi: hex('#6a6672'), l: hex('#3e3a46'), m: hex('#26242c'), d: hex('#1a181e'), dd: hex('#100e14') },
      RE = hex('#7a3028'),
      PU = hex('#5a3a6a'),
      PL = hex('#8562a0'),
      GILT = hex('#9a7a34'),
      VERSE = hex('#5a5650');
    const verse = (c, x0, y0, y1, seed) => {
      const r = rnd(seed);
      for (let y = y0, i = 0; y <= y1; y += 2, i++) {
        if (i % 5 === 4) continue; // between the verses
        c.row(y, x0, x0 + 2 + Math.floor(r() * 4), VERSE);
      }
    };
    add('hymn-book-black', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [39, 24],
      su: [33, 15],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 9, b, BK.m);
          c.speckle(4, 3, 8, b - 1, BK.l, 4, 7); // pebbled cloth
          c.col(2, 2, b, BK.l);
          c.set(2, 4, BK.hi);
          c.set(2, 5, BK.hi);
          c.col(3, 2, b, BK.d);
          c.row(2, 3, 9, BK.l);
          c.row(b, 2, 9, BK.dd);
          c.col(9, 3, b, BK.d);
          c.rect(10, 3, 11, b - 1, RE); // the leaves, edged in dull red
          c.col(11, 3, b - 1, dark(RE));
          c.row(3, 10, 11, lite(RE));
          for (let y = 6; y < b - 1; y += 4) c.set(10, y, dark(RE));
          c.col(6, 6, 12, GILT); // a small cross, the gilt nearly gone
          c.row(8, 5, 7, GILT);
          c.set(6, 10, BK.l);
          c.set(7, 8, BK.l);
          c.set(10, b, PU); // the ribbon hanging out of the foot
          c.set(11, b, PU);
          c.set(12, b, PL);
          c.set(12, b - 1, PU);
          c.set(12, b - 2, PL);
          return;
        }
        c.rect(2, 3, 36, b, BK.m); // open in the hands
        c.row(3, 2, 36, BK.l);
        c.row(b, 2, 36, BK.dd);
        c.rect(3, 4, 35, b - 1, RE);
        c.rect(4, 4, 34, b - 2, PG.l);
        c.row(4, 4, 34, PG.hi);
        c.row(b - 2, 4, 34, PG.d);
        c.col(19, 3, b, BK.d);
        c.col(18, 4, b - 2, PG.d);
        c.col(20, 4, b - 2, PG.d);
        c.col(17, 4, b - 2, PG.m);
        c.col(21, 4, b - 2, PG.m);
        c.row(6, 9, 12, INK); // the number of the hymn
        c.row(6, 25, 28, INK);
        verse(c, 5, 8, b - 4, 3);
        verse(c, 11, 8, b - 4, 5);
        verse(c, 22, 8, b - 4, 7);
        verse(c, 28, 8, b - 4, 9);
        c.line(20, 4, 25, b - 1, PU); // the ribbon across the page
        c.line(21, 4, 26, b - 1, PL);
        c.set(25, b, PU);
        c.set(27, b, PL);
        c.set(26, b, PU);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          lathe(
            c,
            5.5,
            [
              [2, 3],
              [b, 3],
            ],
            { hi: BK.hi, l: BK.l, m: BK.m, d: BK.d, dd: BK.dd },
          ); // the rounded spine
          c.col(4, 4, b - 2, BK.hi);
          for (const y of [6, 16]) {
            c.row(y, 3, 8, BK.l);
            c.row(y + 1, 3, 8, BK.dd);
          }
          c.row(10, 4, 7, GILT);
          c.row(12, 5, 6, GILT);
          c.row(2, 3, 8, BK.l);
          c.row(b, 3, 8, BK.dd);
          c.set(9, b, PU);
          c.set(9, b - 1, PL);
          c.set(8, b, PU);
          return;
        }
        /* open, seen along the spine: the covers splayed, the leaves fanned */
        c.poly(
          [
            [16, b - 1],
            [7, 6],
            [11, 3],
            [16, 2],
            [21, 3],
            [25, 6],
          ],
          PG.l,
        );
        for (const [x1, y1] of [[9, 5], [13, 3], [19, 3], [23, 5]]) c.line(16, b - 2, x1, y1, PG.d);
        c.line(16, b - 2, 16, 3, PG.dd);
        c.line(7, 6, 11, 3, RE); // their red edges
        c.line(11, 3, 16, 2, RE);
        c.line(16, 2, 21, 3, dark(RE));
        c.line(21, 3, 25, 6, dark(RE));
        c.line(15, b - 2, 8, 6, PG.hi);
        for (let i = 0; i <= 13; i++) {
          const y = b - Math.round(i * 0.3);
          for (const x of [15 - i, 17 + i]) {
            c.set(x, y, BK.m);
            c.set(x, y - 1, i < 12 ? (x < 16 ? PG.m : PG.d) : RE);
            c.set(x, y - 2, i < 12 ? (x < 16 ? PG.l : PG.m) : RE);
          }
        }
        c.rect(15, b - 1, 17, b, BK.l);
        c.set(16, b, BK.d);
        c.line(17, b - 5, 22, b - 3, PU);
        c.line(22, b - 3, 24, b, PU);
        c.set(25, b, PL);
        c.set(23, b - 2, PL);
      },
    });
  }
  {
    const SKY = hex('#3a3458'),
      SK2 = hex('#4e4670'),
      MOON = hex('#d8d0a0'),
      HOUSE = hex('#16141d'),
      BAND = hex('#8f4a40'),
      SP = hex('#322c4c');
    add('paperback-dog-eared', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [28, 20],
      su: [28, 20],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(2, 2, 16, b, SKY);
          c.rect(2, 11, 16, 19, SK2);
          c.col(17, 3, b - 1, PG.m); // the leaves
          for (let y = 4; y < b; y += 3) c.set(17, y, PG.dd);
          c.oval(10, 4, 14, 8, MOON); // the moon
          c.set(11, 5, PG.hi);
          c.set(11, 4, PG.hi);
          c.set(13, 7, hex('#b0a878'));
          c.row(9, 12, 15, SKY); // a rag of cloud
          c.row(10, 9, 13, SKY);
          c.poly(
            [
              [2, 19],
              [2, 17],
              [6, 15],
              [11, 15],
              [16, 18],
              [16, 19],
            ],
            hex('#22202c'),
          ); // the hill
          c.rect(5, 11, 10, 16, HOUSE); // the dark house
          c.poly(
            [
              [4, 11],
              [7, 7],
              [8, 7],
              [11, 11],
            ],
            HOUSE,
          );
          c.rect(10, 6, 10, 9, HOUSE);
          c.rect(3, 9, 4, 16, HOUSE);
          c.set(3, 8, HOUSE);
          c.set(8, 13, C.flame); // one lit window
          c.set(8, 12, C.flameLight);
          c.set(6, 13, hex('#2e2a40'));
          c.set(3, 11, hex('#2e2a40'));
          c.col(13, 12, 16, HOUSE); // a bare tree
          c.set(12, 13, HOUSE);
          c.set(14, 12, HOUSE);
          c.set(14, 14, HOUSE);
          c.set(12, 11, HOUSE);
          c.rect(2, 20, 16, 23, BAND); // where the title was: bars, no words
          c.row(21, 4, 12, PG.l);
          c.row(22, 4, 8, PG.d);
          c.row(20, 2, 16, lite(BAND));
          c.row(b, 2, 16, SP);
          c.col(2, 2, b, SK2);
          for (const y of [3, 4, 6, 9, 10, 13, 16, 17, 21, 23]) c.set(3, y, PG.l); // the crease by the cracked spine
          c.clear(16, 2); // corners turned down
          c.clear(15, 2);
          c.clear(16, 3);
          c.set(14, 2, PG.d);
          c.set(15, 3, PG.d);
          c.set(16, 4, PG.d);
          c.set(14, 3, PG.hi);
          c.set(15, 4, PG.hi);
          c.set(14, 4, PG.l);
          c.clear(16, b);
          c.clear(15, b);
          c.clear(16, b - 1);
          c.set(14, b, PG.d);
          c.set(15, b - 1, PG.l);
          c.set(16, b - 2, PG.l);
          c.set(14, b - 1, PG.hi);
          c.line(5, b, 8, b - 1, PG.d); // a crease
          return;
        }
        /* open face-down, spine up: the back cover sloping toward us */
        for (let y = 3; y <= b; y++) {
          const t = (y - 3) / (b - 3),
            x0 = Math.round(4 - 2 * t),
            x1 = Math.round(23 + 2 * t);
          c.row(y, x0, x1, y < 5 ? SK2 : y === b ? PG.m : SKY);
          if (y > 4 && y < b) {
            c.set(x0, y, PG.l);
            c.set(x1, y, PG.d);
          }
        }
        c.row(3, 4, 23, hex('#6a6090'));
        for (const x of [6, 7, 11, 15, 16, 20]) c.set(x, 4, PG.l); // the cracked spine
        c.set(9, 3, PG.l);
        c.set(18, 3, PG.l);
        c.row(7, 6, 20, PG.d); // the blurb: bars, no words
        c.row(9, 6, 18, PG.d);
        c.row(11, 6, 21, PG.d);
        c.rect(5, b - 4, 22, b - 2, BAND);
        c.row(b - 3, 7, 13, PG.l);
        for (let x = 4; x <= 24; x += 3) c.set(x, b, PG.dd);
        c.set(21, 6, hex('#22202c'));
        c.rect(19, 6, 20, 7, hex('#22202c')); // a little picture of the house again
        c.set(20, 6, MOON);
      },
      s(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(4, 2, 11, b, SKY);
          c.col(4, 2, b, SK2);
          c.col(5, 2, b, SK2);
          c.col(11, 2, b, SP);
          c.col(10, 2, b, SP);
          c.row(2, 4, 11, hex('#6a6090'));
          c.row(b, 4, 11, HOUSE);
          c.rect(5, 5, 10, 13, BAND); // the title piece: a bar, no words
          c.rect(7, 6, 8, 12, PG.l);
          c.set(8, 9, BAND);
          c.rect(6, 20, 9, 22, PG.m); // the publisher's blank device
          c.set(7, 21, HOUSE);
          c.set(8, 21, HOUSE);
          for (const y of [3, 4, 7, 8, 9, 14, 15, 17, 18, 19, 23, 24]) c.set(6, y, PG.hi); // the spine cracked white
          for (const y of [4, 10, 11, 15, 16, 18, 24]) c.set(9, y, PG.l);
          c.set(7, 16, PG.l);
          c.set(8, 17, PG.l);
          return;
        }
        for (let y = 3; y <= b; y++) {
          const t = (y - 3) / (b - 3),
            xl = Math.round(12 - 9 * t),
            xr = Math.round(15 + 9 * t);
          c.set(xl, y, SK2);
          c.set(xl + 1, y, y % 2 ? PG.l : PG.hi);
          c.set(xl + 2, y, PG.m);
          c.set(xl + 3, y, PG.dd);
          c.set(xr, y, SP);
          c.set(xr - 1, y, y % 2 ? PG.m : PG.d);
          c.set(xr - 2, y, PG.d);
          c.set(xr - 3, y, PG.dd);
        }
        c.rect(12, 2, 15, 3, SKY); // the spine, up
        c.row(2, 12, 15, hex('#6a6090'));
        c.set(13, 2, PG.hi);
        c.set(14, 3, PG.l);
      },
    });
  }
  return done();
};
