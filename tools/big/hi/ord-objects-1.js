/* Ordinary: objects, part 1 — things to drink from, bottles, kitchen things, small lights, papers and books,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas } = kit;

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
  /** A small flame standing on x (its middle), y (its foot), h high and about w wide. */
  const flame = (c, x, y, h, w = 3) => {
    for (let i = 0; i < h; i++) {
      const t = i / (h - 1 || 1),
        r = (w / 2) * (t < 0.3 ? 0.55 + t * 1.5 : 1 - ((t - 0.3) / 0.7) * 0.95),
        x0 = Math.ceil(x - r),
        x1 = Math.floor(x + r);
      for (let xx = x0; xx <= x1; xx++) c.set(xx, y - i, FO);
      if (t < 0.62 && x1 - x0 >= 2) for (let xx = x0 + 1; xx <= x1 - 1; xx++) c.set(xx, y - i, t < 0.3 && x1 - x0 >= 4 && xx > x0 + 1 && xx < x1 - 1 ? FW : FL);
    }
    c.set(x, y, FB);
    c.set(x, y - h + 1, FO);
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
            const n = 2 + [1, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2][x % 11]; // the frill below the string
            for (let y = 14; y < 14 + n; y++) c.set(x, y, x % 3 === 0 ? CL.d : x > 18 ? CL.m : x < 9 ? CL.hi : CL.l);
            c.set(x, 14 + n - 1, x > 17 ? CL.dd : CL.d);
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
        /* the basin on its side, the pudding half out of it */
        c.poly(
          [
            [4, 22],
            [21, 11],
            [23, 11],
            [23, b],
            [6, b],
            [4, b - 2],
          ],
          WB.m,
        );
        c.line(4, 22, 21, 11, WB.hi);
        c.line(4, 23, 21, 12, WB.l);
        c.line(5, 24, 21, 14, WB.l);
        for (let y = b - 5; y <= b; y++) c.row(y, y > b - 2 ? 6 : 5, 20, y > b - 3 ? WB.dd : WB.d);
        c.col(4, 23, b - 2, WB.d);
        c.col(5, 24, b - 2, WB.d);
        c.line(11, 19, 11, b, WB.d); // the moulded ring
        c.rect(21, 10, 24, b, WB.l); // the rolled rim
        c.col(21, 10, b, WB.hi);
        c.col(24, 11, b, WB.d);
        c.rect(22, b - 4, 24, b, WB.d);
        c.poly(
          [
            [25, 12],
            [33, 16],
            [36, 20],
            [36, b],
            [25, b],
          ],
          PD.m,
        );
        c.line(25, 12, 33, 16, PD.hi);
        c.line(25, 13, 33, 17, PD.l);
        c.line(26, 15, 32, 18, PD.l);
        c.line(34, 18, 36, 21, PD.l);
        for (let y = b - 6; y <= b; y++) c.row(y, 25, 36, PD.d);
        c.col(25, 14, b, PD.d);
        for (const [x, y] of [[28, 20], [31, 22], [27, 24], [33, 25], [29, 27], [34, 21]]) c.set(x, y, hex('#120a08')); // currants
        for (const [x, y] of [[30, 19], [28, 22], [32, 24], [35, 23], [30, 26]]) c.set(x, y, PD.hi);
        c.set(29, 20, hex('#a8853a')); // a bit of peel
        c.set(33, 22, hex('#a8853a'));
        c.row(b, 37, 37, PD.m); // crumbs
      },
      after(c, view, used) {
        if (!used) return;
        wisp(c, 28, 11, 9, STEAM, 2);
        wisp(c, 33, 14, 7, STEAM, 1);
        wisp(c, 31, 10, 5, STEAM, 1);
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
          c.oval(4, t - 3, 8, t + 1, TN.d);
          c.oval(5, t - 2, 7, t, TN.l);
          c.set(6, t - 1, TN.dd);
          c.row(t - 4, 5, 7, TN.hi);
          c.set(3, t - 2, TN.hi);
          c.set(4, t - 3, TN.hi);
          c.rect(8, t + 3, 9, t + 5, TN.l);
          c.row(t - 1, 2, 3, KEY);
          c.set(2, t - 2, lite(KEY));
          c.set(2, t, KEY);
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
            [b - 24, 2],
            [b - 20, 2],
            [b - 16, 5],
            [b - 1, 5],
            [b, 4.5],
          ],
          GR,
        );
        c.col(4, b - 14, b - 4, GR.hi);
        c.set(4, b - 2, GR.hi);
        c.set(5, b - 15, GR.hi);
        c.row(b - 1, 3, 11, GR.dd); // the punt
        c.row(b - 2, 9, 11, GR.dd);
        /* years of wax: white over grey over red, run down the neck and the shoulder */
        const drip = (x, y0, y1, col, sh) => {
          c.col(x, y0, y1, col);
          c.set(x, y1, sh);
          c.set(x, y1 - 1, col);
        };
        c.rect(4, b - 25, 10, b - 22, WX);
        c.row(b - 26, 5, 9, WX);
        c.rect(5, b - 21, 9, b - 20, WS);
        drip(9, b - 22, b - 9, RW, dark(RW));
        drip(10, b - 19, b - 12, RW, dark(RW));
        drip(8, b - 21, b - 15, dark(RW), dark(RW));
        drip(6, b - 22, b - 11, GW, dark(GW));
        drip(7, b - 22, b - 17, GW, dark(GW));
        drip(3, b - 17, b - 8, WX, WS);
        drip(4, b - 24, b - 16, WX, WS);
        drip(5, b - 24, b - 18, WX, WS);
        drip(11, b - 16, b - 6, WS, dark(WS));
        drip(2, b - 14, b - 12, WX, WS);
        c.set(10, b - 24, WS);
        c.set(10, b - 23, WS);
        c.set(9, b - 25, WS);
        c.set(6, b - 5, WX); // a blob that fell clear
        c.set(7, b - 5, WS);
        c.rect(6, b - 27, 8, b - 26, C.white); // the stub of candle
        c.col(8, b - 27, b - 26, WS);
        c.set(7, b - 28, C.black);
        if (used) {
          c.set(7, b - 28, hex('#5a3020'));
          flame(c, 7, b - 29, 4, 3);
          c.col(7, b - 27, b - 21, C.white); // a fresh drip running
          c.set(7, b - 20, C.white);
          c.set(8, b - 20, C.white);
          c.set(6, b - 27, FL);
        }
      },
    });
  }
  return done();
};
