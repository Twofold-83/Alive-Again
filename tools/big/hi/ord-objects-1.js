/* Ordinary: objects, part 1 — things to drink from, bottles, kitchen things, small lights, papers and books,
 * drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite } = kit;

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
      c.oval(x0, top, x1, top + 5, BL);
      c.row(top + 5, x0 + 3, x1 - 3, dark(BL));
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
  return done();
};
