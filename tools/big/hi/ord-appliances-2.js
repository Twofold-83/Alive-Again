/* Ordinary: appliances, part 2 — heaters and fans, things for hair and feet, lamps that glow, radios, a telephone,
 * a door chime and a fly killer, drawn again finer than the stage's pixels (see _kit.js). Every thing stands on the
 * bottom edge of its canvas. Heat, air, sound and glow are drawn after the outline, so they stay thin. */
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
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** Draw a thing on a canvas of its own size and put it at dx, dy: the used pictures have more room around. */
  const sub = (c, w, h, dx, dy, fn) => {
    const t = canvas(w, h);
    fn(t);
    c.stamp(t, dx, dy);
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
  /* effects, only ever on empty pixels */
  const e = (c, x, y, col) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < c.w && y < c.h && !c.get(x, y)) c.set(x, y, col);
  };
  const W6 = [0, 1, 1, 0, -1, -1];
  /** A line of rising heat: it wobbles and breaks. */
  const rise = (c, x, y0, y1, col, ph = 0) => {
    for (let y = y0; y <= y1; y++) if ((y + ph) % 8 < 6) e(c, x + W6[(y + ph) % 6], y, col);
  };
  /** A line of blown air. */
  const blow = (c, x0, x1, y, col, ph = 0) => {
    for (let x = x0; x <= x1; x++) if ((x + ph) % 9 < 7) e(c, x, y + W6[(x + ph) % 6], col);
  };
  /** One bow of a sound: dir 1 opens to the right ")", -1 to the left. */
  const bow = (c, x, cy, r, dir, col) => {
    for (let d = -r; d <= r; d++) e(c, x + dir * Math.round(Math.sqrt(r * r - d * d) * 0.5), cy + d, col);
  };
  const sound = (c, x, cy, dir, col = SND, n = 2) => {
    for (let i = 0; i < n; i++) bow(c, x + dir * i * 3, cy, 2 + i * 2, dir, col);
  };
  /** A soft halo: a checker of the colour on the empty pixels near x, y. */
  const halo = (c, cx, cy, rx, ry, col, step = 2) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (x + y) % step === 0) e(c, x, y, col);
  };
  const HEAT = hex('#d99a5a'),
    AIR = hex('#aebfc4'),
    SND = hex('#c8bea3'),
    INKY = hex('#1e1b24'),
    CH = { hi: hex('#e8eaec'), l: hex('#bcc0c8'), m: hex('#8e929c'), d: hex('#5e626e'), dd: hex('#3c3e4a') }, // chrome
    BK = { hi: hex('#6e6a7a'), l: hex('#46424e'), m: hex('#2c2932'), d: hex('#1e1b24'), dd: hex('#141218') }, // black plastic
    AMB = hex('#e9a03a'),
    AMBL = hex('#f6d27a');

  /* ---------- heaters and fans ---------- */
  {
    const CR = { hi: hex('#ece5cc'), l: hex('#d8ceb0'), m: hex('#c2b694'), d: hex('#9a8e70'), dd: hex('#6e6550') },
      BX = P(hex('#a09070')),
      GAP = hex('#3e382e');
    const wheel = (c, x, y) => {
      c.rect(x, y, x + 3, y + 2, BK.m);
      c.row(y, x + 1, x + 2, BK.l);
      c.set(x + 1, y + 1, CH.m);
    };
    add('oil-filled-radiator', {
      res: 3,
      w: 36,
      h: 33,
      need: 'side used sideUsed',
      sw: 18,
      u: [36, 48],
      su: [18, 48],
      f(c, used) {
        sub(c, 36, 33, 0, c.h - 33, (t) => {
          t.rect(3, 6, 25, 26, GAP);
          t.rect(3, 8, 25, 9, CR.d); // the pipes that join the fins
          t.rect(3, 23, 25, 24, CR.d);
          for (let i = 0; i < 6; i++) {
            const x = 2 + i * 4;
            t.rect(x, 4, x + 2, 27, CR.m);
            t.set(x + 1, 3, CR.l);
            t.col(x, 4, 26, CR.l);
            t.col(x + 2, 5, 27, CR.d);
            t.rect(x, 5, x, 7, CR.hi);
            t.rect(x + 1, 8, x + 1, 9, CR.dd); // pressed dimples
            t.set(x + 1, 7, CR.d);
            t.rect(x + 1, 23, x + 1, 24, CR.dd);
            t.set(x + 1, 22, CR.d);
            t.set(x + 1, 27, CR.dd);
          }
          dots(t, '7,15 15,19 19,12 11,21', CR.d); // old knocks
          t.box(26, 6, 33, 26, BX.m); // the control box
          t.rect(26, 6, 33, 7, BX.d);
          t.row(6, 26, 33, BX.l);
          art(t, 27, 9, ['.##.', '#o##', '####', '.##.'], { '#': BK.m, o: CR.hi });
          art(t, 27, 14, ['.##.', '##o#', '####', '.##.'], { '#': BK.m, o: CR.hi });
          t.rect(31, 10, 32, 11, used ? AMB : hex('#7a5a30')); // the little light
          t.set(31, 10, used ? AMBL : hex('#96703c'));
          dots(t, '32,15 32,17', BX.dd);
          t.rect(27, 20, 32, 25, BK.m); // the cable wound round its hooks
          t.row(21, 27, 32, BK.l);
          t.row(23, 27, 32, BK.l);
          t.row(25, 27, 32, BK.d);
          dots(t, '26,20 33,20 26,25 33,25', BX.dd);
          t.rect(3, 27, 32, 28, CH.dd); // the feet
          t.row(27, 3, 32, CH.d);
          wheel(t, 4, 28);
          wheel(t, 28, 28);
        });
      },
      s(c, used) {
        sub(c, 18, 33, 0, c.h - 33, (t) => {
          t.rect(7, 3, 10, 8, CR.m); // the fins behind, end-on
          t.col(7, 3, 8, CR.l);
          t.col(10, 4, 8, CR.d);
          t.clear(7, 3);
          t.clear(10, 3);
          t.box(5, 6, 12, 26, BX.m);
          t.rect(5, 6, 12, 7, BX.d);
          t.row(6, 5, 12, BX.l);
          t.rect(8, 10, 9, 11, used ? AMB : hex('#7a5a30'));
          t.set(8, 10, used ? AMBL : hex('#96703c'));
          t.row(14, 7, 10, BX.dd); // vents
          t.row(16, 7, 10, BX.dd);
          t.row(18, 7, 10, BX.dd);
          t.rect(6, 21, 11, 25, BK.m);
          t.col(7, 21, 25, BK.l);
          t.col(9, 21, 25, BK.l);
          t.col(11, 21, 25, BK.d);
          t.rect(3, 27, 14, 28, CH.dd);
          t.row(27, 3, 14, CH.d);
          wheel(t, 2, 28);
          wheel(t, 12, 28);
        });
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') [5, 11, 17, 23, 29].forEach((x, i) => rise(c, x, 3 + (i % 2) * 2, 15, HEAT, i * 3));
        else [6, 11].forEach((x, i) => rise(c, x, 3 + i * 2, 15, HEAT, i * 3));
      },
    });

    const BR = { hi: hex('#a87e58'), l: hex('#86603e'), m: hex('#6c4a32'), d: hex('#4c3324'), dd: hex('#33221a') },
      OR = { hi: hex('#e0965a'), l: hex('#c8743a'), m: hex('#b05e2a'), d: hex('#863f1e'), dd: hex('#5e2a16') },
      DUST = hex('#8d8a84'),
      HOLE = hex('#241c18');
    const rocker = (t, x, y, on) => {
      t.rect(x, y + 1, x + 3, y + 2, BK.m);
      t.rect(on ? x + 2 : x, y, on ? x + 3 : x + 1, y, BK.l);
      if (on) t.set(x, y + 1, AMB);
    };
    add('fan-heater-1970s', {
      res: 3,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [42, 24],
      su: [36, 24],
      f(c, used) {
        sub(c, 24, 24, used ? 9 : 0, 0, (t) => {
          t.box(2, 5, 21, 20, BR.m);
          t.rect(2, 5, 21, 6, OR.m); // the orange top
          t.row(5, 2, 21, OR.l);
          t.row(7, 2, 21, OR.d);
          t.col(21, 5, 6, OR.d);
          t.rect(3, 21, 5, 21, BK.m);
          t.rect(18, 21, 20, 21, BK.m);
          t.oval(5, 8, 18, 20, BR.d); // the round grille
          t.oval(6, 9, 17, 19, used ? OR.l : HOLE);
          if (used) {
            t.oval(8, 11, 15, 17, AMB);
            t.oval(10, 13, 13, 15, AMBL);
          }
          for (let y = 10; y <= 18; y += 2) for (let x = 6; x <= 17; x++) if (t.get(x, y) !== BR.m && t.get(x, y) !== BR.d && t.get(x, y)) t.set(x, y, used ? OR.dd : BR.d);
          t.rect(11, 13, 12, 15, used ? OR.d : BR.l); // the hub
          if (!used) dots(t, '8,12 14,10 15,16 9,16 12,18 10,10', DUST);
          else dots(t, '8,13 15,15', AMBL); // the blades a blur
          dots(t, '3,9 3,18 20,9 20,18', BR.dd); // screws
          rocker(t, 5, 2, used);
          rocker(t, 11, 2, false);
        });
      },
      s(c, used) {
        sub(c, 24, 24, used ? 12 : 0, 0, (t) => {
          t.box(5, 5, 21, 20, BR.m);
          t.rect(5, 5, 21, 6, OR.m);
          t.row(5, 5, 21, OR.l);
          t.row(7, 5, 21, OR.d);
          t.rect(6, 21, 8, 21, BK.m);
          t.rect(18, 21, 20, 21, BK.m);
          t.rect(3, 9, 4, 19, BR.d); // the grille, edge on
          t.col(2, 10, 18, used ? OR.l : HOLE);
          t.col(3, 9, 19, used ? AMB : BR.dd);
          for (let y = 10; y <= 18; y += 2) t.set(2, y, used ? OR.dd : BR.d);
          for (let y = 10; y <= 16; y += 2) t.row(y, 15, 19, BR.dd); // slots where the air goes in
          for (let y = 11; y <= 17; y += 2) t.row(y, 15, 19, BR.l);
          t.rect(9, 10, 12, 11, BR.d); // a grip moulded in
          t.row(12, 9, 12, BR.l);
          rocker(t, 7, 2, used);
          rocker(t, 12, 2, false);
          t.rect(22, 16, 22, 17, BK.m); // where the flex goes in
        });
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          [9, 13, 17].forEach((y, i) => blow(c, 1, 7, y, HEAT, i * 4));
          [9, 13, 17].forEach((y, i) => blow(c, 34, 40, y, HEAT, i * 4 + 2));
        } else [8, 12, 16, 20].forEach((y, i) => blow(c, 1 + (i % 2) * 2, 11, y, HEAT, i * 4));
      },
    });

    const PE = { hi: hex('#f0cdb4'), l: hex('#e0b69c'), m: hex('#cfa088'), d: hex('#ac7e68'), dd: hex('#86604e') },
      WIRE = hex('#94584a'),
      PL = P(hex('#c8c0a8')),
      PINK = hex('#f48aa0'),
      PINKOFF = hex('#a86670');
    add('electric-blanket-controller', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 27],
      su: [24, 27],
      f(c, used) {
        sub(c, 36, 18, 0, c.h - 18, (t) => {
          for (let i = 0; i < 3; i++) {
            const y = 7 + i * 3;
            t.rect(2, y, 33, y + 2, PE.m);
            t.row(y, 3, 32, PE.l);
            t.row(y + 2, 3, 32, PE.d);
          }
          t.row(7, 4, 30, PE.hi);
          t.rect(2, 9, 3, 10, PE.l); // the folds turn at the ends
          t.rect(32, 12, 33, 13, PE.m);
          t.set(33, 12, PE.d);
          t.row(9, 5, 33, PE.dd);
          t.row(12, 2, 30, PE.dd);
          t.row(15, 3, 32, PE.dd);
          dots(t, '2,7 33,7 2,15 33,15', null);
          t.clear(2, 7);
          t.clear(33, 7);
          t.clear(2, 15);
          t.clear(33, 15);
          for (let x = 6; x <= 30; x += 4) {
            // the wires quilted in
            for (const y of [8, 11, 14]) t.set(x, y, used ? WIRE : PE.d);
            if (used) for (const y of [7, 10, 13]) t.set(x, y, PE.d);
          }
          t.rect(29, 7, 31, 8, hex('#e6d2c0')); // a satin edge
          t.box(19, 3, 27, 6, PL.m); // the controller
          t.rect(21, 4, 22, 5, BK.m);
          t.set(21, 4, CH.l);
          t.set(25, 4, used ? PINK : PINKOFF);
          t.set(25, 5, used ? hex('#c05a70') : PL.d);
          dots(t, '18,5 17,5 16,5 15,6 14,6', BK.m); // the lead to the blanket
          dots(t, '28,5 29,5 30,6 31,6', BK.m);
          t.rect(11, 6, 13, 6, PL.d);
        });
      },
      s(c, used) {
        sub(c, 24, 18, 0, c.h - 18, (t) => {
          t.rect(3, 7, 20, 15, PE.m);
          for (const y of [7, 10, 13]) {
            t.row(y, 4, 19, PE.l);
            t.row(y + 1, 4, 19, PE.m);
            t.row(y + 2, 4, 19, PE.d);
          }
          t.row(7, 5, 17, PE.hi);
          t.row(9, 5, 20, PE.dd);
          t.row(12, 3, 18, PE.dd);
          t.row(15, 4, 19, PE.dd);
          t.clear(3, 7);
          t.clear(20, 7);
          t.clear(3, 15);
          t.clear(20, 15);
          for (let x = 5; x <= 19; x += 2) for (const y of [8, 11, 14]) t.set(x, y, used ? WIRE : PE.d); // the plies, end-on
          t.box(9, 3, 14, 6, PL.m);
          t.set(12, 4, used ? PINK : PINKOFF);
          t.set(10, 4, BK.m);
          dots(t, '15,5 16,5 17,6', BK.m);
        });
      },
      after(c, view, used) {
        if (!used) return;
        const xs = view === 'used' ? [5, 11, 16, 31] : [5, 18];
        xs.forEach((x, i) => rise(c, x, 2 + (i % 2) * 2, 9, hex('#e0a090'), i * 3));
        if (view === 'used') dots(c, '24,11 26,11 25,10', PINK);
      },
    });

    const BLD = { l: hex('#9c9c98'), m: hex('#7c7e84'), d: hex('#5a5c66') },
      IN = hex('#2e3038'),
      FT = { hi: hex('#7c7e8a'), l: hex('#565864'), m: hex('#3e404a'), d: hex('#2c2d36'), dd: hex('#1e1e26') },
      PAP = hex('#d4cab0');
    const foot = (t, x0, x1, lever) => {
      const cx = (x0 + x1) / 2;
      t.rect(cx - 2, 23, cx + 2, 26, CH.m); // the neck
      t.col(Math.round(cx - 2), 23, 26, CH.l);
      t.col(Math.round(cx + 2), 23, 26, CH.d);
      t.oval(x0, 26, x1, 30, FT.m);
      t.row(30, x0 + 3, x1 - 3, FT.dd);
      t.row(29, x0 + 1, x1 - 1, FT.d);
      t.row(26, x0 + 4, x1 - 4, FT.l);
      t.row(27, x0 + 2, x0 + 6, FT.hi);
      if (lever) {
        t.line(x1 - 4, 26, x1 - 2, 24, CH.l); // the lever switch
        t.set(x1 - 2, 24, CH.hi);
      }
    };
    add('desk-fan-chrome-cage', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      sw: 24,
      u: [39, 33],
      su: [33, 33],
      f(c, used) {
        if (used) {
          // a paper on the desk lifting
          c.poly([[2, 30], [10, 30], [12, 25], [6, 26]], PAP);
          c.line(6, 26, 12, 25, hex('#ece5cc'));
          dots(c, '5,28 6,28 8,28 6,29 7,29 9,27', hex('#8a836e'));
          c.row(30, 2, 10, hex('#a39a82'));
        }
        sub(c, 27, 33, used ? 12 : 0, 0, (t) => {
          const cx = 13,
            cy = 12;
          foot(t, 5, 21, true);
          t.oval(3, 2, 23, 22, CH.m);
          t.oval(5, 4, 21, 20, used ? BLD.d : IN);
          for (let y = 2; y <= 22; y++)
            for (let x = 3; x <= 23; x++) {
              const p = t.get(x, y);
              if (p !== CH.m) continue;
              const s = x - cx + (y - cy);
              t.set(x, y, s < -9 ? CH.hi : s < -3 ? CH.l : s > 9 ? CH.dd : s > 4 ? CH.d : CH.m);
            }
          if (!used) {
            for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
              t.oval(cx + dx - 3, cy + dy - 3, cx + dx + 3, cy + dy + 3, BLD.m);
              t.oval(cx + dx - 3, cy + dy - 3, cx + dx + 1, cy + dy + 1, BLD.l);
              t.set(cx + dx - 1, cy + dy - 2, hex('#b4b2a8')); // dust
              t.set(cx + dx + 1, cy + dy, hex('#b4b2a8'));
              t.set(cx + dx + 2, cy + dy + 2, BLD.d);
            }
            t.line(cx, 4, cx, 20, IN);
            t.line(5, cy, 21, cy, IN);
          } else {
            for (let y = 4; y <= 20; y++)
              for (let x = 5; x <= 21; x++) {
                const r = Math.hypot(x - cx, y - cy);
                if (r > 8.4) continue;
                if ((r > 5.5 && r < 7.2) || (r > 2.4 && r < 3.8)) t.set(x, y, (x + y) % 2 ? BLD.l : BLD.m);
                else t.set(x, y, BLD.m);
              }
          }
          for (let a = 0; a < 8; a++) {
            // the wires of the cage
            const an = ((a * 45 + 22.5) * Math.PI) / 180;
            for (let r = 3; r <= 8.5; r += 0.5) t.set(cx + Math.cos(an) * r, cy + Math.sin(an) * r, a < 5 && a > 1 ? CH.m : CH.d);
          }
          t.oval(cx - 2, cy - 2, cx + 2, cy + 2, CH.m); // the badge on the hub
          t.rect(cx - 1, cy - 2, cx, cy - 1, CH.hi);
          t.rect(cx, cy + 1, cx + 2, cy + 2, CH.d);
          t.set(cx - 2, cy - 2, used ? BLD.m : IN);
          t.set(cx + 2, cy + 2, used ? BLD.m : IN);
        });
      },
      s(c, used) {
        sub(c, 24, 33, used ? 9 : 0, 0, (t) => {
          foot(t, 4, 20, true);
          t.rect(9, 7, 19, 16, FT.l); // the motor
          t.row(7, 10, 18, FT.hi);
          t.row(8, 9, 19, hex('#6a6c78'));
          t.rect(9, 14, 19, 16, FT.m);
          t.row(16, 10, 18, FT.d);
          t.clear(19, 7);
          t.clear(19, 16);
          t.col(19, 8, 15, FT.m);
          for (let x = 13; x <= 17; x += 2) t.col(x, 10, 13, FT.d); // cooling slots
          t.rect(11, 17, 15, 22, CH.m);
          t.col(11, 17, 22, CH.l);
          t.col(15, 17, 22, CH.d);
          t.oval(3, 2, 10, 22, CH.m); // the cage, edge on
          t.oval(4, 4, 8, 20, used ? BLD.d : IN);
          t.col(3, 8, 16, CH.l);
          t.col(4, 5, 8, CH.hi);
          t.col(10, 8, 16, CH.d);
          for (let y = 5; y <= 19; y += 2) t.row(y, 4, 8, t.get(4, y) ? CH.d : null); // wires across
          if (used) {
            for (let y = 4; y <= 20; y++) for (let x = 5; x <= 7; x++) if ((x + y) % 2 && t.get(x, y)) t.set(x, y, BLD.l);
          } else {
            t.col(6, 5, 10, BLD.l); // the blades, edge on
            t.col(6, 14, 19, BLD.m);
            t.set(6, 6, hex('#b4b2a8'));
          }
          t.rect(6, 11, 7, 13, CH.l);
        });
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          blow(c, 2, 9, 8, AIR, 1);
          blow(c, 1, 10, 14, AIR, 4);
          blow(c, 3, 10, 20, AIR, 6);
        } else [6, 12, 18].forEach((y, i) => blow(c, 1 + (i % 2), 8, y, AIR, i * 4));
      },
    });

    const RIB = hex('#b3342c'),
      RIBD = hex('#7e2020'),
      BLADE = hex('#6c5c4e'),
      BLADEL = hex('#8a7866');
    add('box-fan-1980s', {
      res: 3,
      w: 36,
      h: 36,
      need: 'side used sideUsed',
      sw: 15,
      u: [48, 36],
      su: [27, 36],
      f(c, used) {
        const cx = 17.5,
          cy = 20;
        c.rect(13, 2, 22, 5, BR.m); // the carry handle
        c.row(2, 14, 21, BR.l);
        c.clear(13, 2);
        c.clear(22, 2);
        c.clearRect(15, 4, 20, 5);
        c.col(22, 3, 5, BR.d);
        c.box(2, 6, 33, 31, BR.m);
        c.row(6, 2, 33, BR.hi);
        c.rect(4, 32, 8, 33, BK.m);
        c.rect(27, 32, 31, 33, BK.m);
        c.row(10, 3, 32, BR.d); // the strip with the dial
        dots(c, '19,8 21,8 23,8', BR.hi);
        art(c, 26, 7, ['###', '#o#', '###'], { '#': hex('#c8bea3'), o: BK.m });
        c.set(28, 9, hex('#9a8e70'));
        c.rect(5, 11, 30, 29, HOLE); // the grille
        c.frame(4, 11, 31, 30, BR.d);
        c.row(30, 4, 31, BR.l);
        c.col(31, 11, 30, BR.l);
        if (!used) {
          for (let k = 0; k < 5; k++) {
            const an = ((k * 72 - 90) * Math.PI) / 180,
              bx = cx + Math.cos(an) * 5,
              by = cy + Math.sin(an) * 5;
            c.oval(Math.round(bx - 3), Math.round(by - 3), Math.round(bx + 3), Math.round(by + 3), BLADE);
            c.oval(Math.round(bx - 3), Math.round(by - 3), Math.round(bx), Math.round(by), BLADEL);
          }
        } else {
          for (let y = 12; y <= 28; y++)
            for (let x = 6; x <= 29; x++) {
              const r = Math.hypot(x - cx, y - cy);
              if (r < 8.6) c.set(x, y, (r > 5.5 && r < 7.4) || r < 3.6 ? ((x + y) % 2 ? BLADEL : BLADE) : BLADE);
            }
        }
        for (let y = 13; y <= 28; y += 3) for (let x = 5; x <= 30; x++) c.set(x, y, c.get(x, y) === HOLE ? BR.dd : BR.d); // the bars
        c.col(11, 11, 29, BR.dd);
        c.col(24, 11, 29, BR.dd);
        c.rect(16, 19, 19, 21, BR.l); // the hub
        c.row(19, 16, 19, BR.hi);
        c.row(21, 16, 19, BR.d);
        c.rect(27, 14, 28, 15, RIB); // a ribbon tied to the grille
        if (!used) {
          c.col(27, 16, 23, RIB);
          c.col(28, 16, 22, RIBD);
          dots(c, '26,19 26,20 28,23 26,24 27,24', RIB);
        } else {
          for (let x = 29; x <= 45; x++) {
            const y = 14 + W6[x % 6];
            c.set(x, y, RIB);
            c.set(x, y + 1, x % 6 < 3 ? RIBD : RIB);
          }
          dots(c, '45,13 45,16', RIB);
        }
      },
      s(c, used) {
        sub(c, 15, 36, used ? 12 : 0, 0, (t) => {
          t.rect(6, 2, 8, 5, BR.m);
          t.col(6, 2, 5, BR.l);
          t.box(4, 6, 10, 31, BR.m);
          t.row(6, 4, 10, BR.hi);
          t.rect(2, 32, 12, 33, BK.m);
          t.row(32, 2, 12, BK.l);
          t.col(4, 11, 29, HOLE); // the grilles front and back
          for (let y = 13; y <= 28; y += 3) t.set(4, y, BR.d);
          t.col(10, 11, 29, BR.dd);
          t.col(7, 9, 29, BR.d); // the seam of the two halves
          dots(t, '6,8 8,8 6,30 8,30', BR.dd);
          t.rect(8, 7, 9, 8, hex('#c8bea3')); // the dial, edge on
        });
        if (!used) {
          c.col(3, 14, 22, RIB);
          c.col(2, 15, 23, RIBD);
          c.set(3, 14, RIBD);
        } else {
          for (let x = 2; x <= 15; x++) {
            const y = 14 + W6[(x + 2) % 6];
            c.set(x, y, RIB);
            c.set(x, y + 1, x % 6 < 3 ? RIBD : RIB);
          }
        }
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') [9, 20, 26].forEach((y, i) => blow(c, 36, 44 - i, y, AIR, i * 4));
        else [8, 21, 27].forEach((y, i) => blow(c, 3 + i, 12, y, AIR, i * 4));
      },
    });
  }

  return done();
};
