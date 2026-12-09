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
  const rise = (c, x, y0, y1, col, ph = 0, over = false) => {
    for (let y = y0; y <= y1; y++)
      if ((y + ph) % 8 < 6) {
        if (over) c.set(x + W6[(y + ph) % 6], y, col);
        else e(c, x + W6[(y + ph) % 6], y, col);
      }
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
    AMBL = hex('#f6d27a'),
    PINK2 = hex('#f48aa0'),
    CRM = { hi: hex('#ece5cc'), l: hex('#dad0b2'), m: hex('#c6ba98'), d: hex('#9e9272'), dd: hex('#726852') }, // cream plastic
    IOB = { hi: hex('#7a7688'), l: hex('#4c4856'), m: hex('#34313c'), d: hex('#24212a'), dd: hex('#16141a') }, // black plastic that still shows on the outline
    BR2 = { hi: hex('#a87e58'), l: hex('#86603e'), m: hex('#6c4a32'), d: hex('#4c3324'), dd: hex('#33221a') };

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

  /* ---------- small machines for air, hair and feet ---------- */
  {
    const IO = { hi: hex('#7a7688'), l: hex('#4c4856'), m: hex('#34313c'), d: hex('#24212a'), dd: hex('#16141a') },
      REDON = hex('#f0463a'),
      REDOFF = hex('#6e2a26'),
      CRK = hex('#c8dcf4');
    const pyramid = (t, used, turned) => {
      const ex = turned ? 10 : 16; // where the edge between the two faces meets the base
      t.poly([[13, 7], [3, 23], [ex, 23]], IO.l);
      t.poly([[14, 7], [ex + 1, 23], [24, 23]], IO.m);
      t.line(13, 7, 3, 23, IO.hi);
      t.line(13, 8, ex, 23, IO.d);
      t.line(14, 8, 24, 23, IO.d);
      for (const y of [12, 15, 18]) {
        // slots for the air
        const half = Math.round(((y - 7) * 10.5) / 16) - 3;
        for (let x = 13 - half; x <= 14 + half; x++) if (Math.abs(x - (13 + ((ex - 13) * (y - 7)) / 16)) > 1) t.set(x, y, IO.dd);
      }
      t.rect(2, 24, 25, 25, IO.d); // the foot
      t.row(24, 2, 25, IO.l);
      t.set(2, 24, IO.hi);
      t.rect(13, 2, 14, 6, CH.m); // the needle
      t.col(13, 2, 5, CH.l);
      t.set(13, 2, CH.hi);
      t.rect(12, 6, 15, 7, CH.d);
      t.row(6, 12, 14, CH.m);
      if (!turned) {
        t.rect(8, 20, 9, 21, used ? REDON : REDOFF);
        if (used) t.set(8, 20, hex('#ffb4a4'));
        else t.set(8, 20, hex('#8e3a34'));
      } else {
        t.rect(18, 20, 20, 21, IO.dd); // a little switch on this face
        t.set(used ? 20 : 18, 20, CH.m);
        t.rect(26, 24, 29, 25, IO.m); // the cable at the back
        t.row(24, 26, 28, IO.l);
      }
    };
    const crackle = (c, dx) => {
      dots(c, '8,8 7,7 7,6 5,5 4,5 9,3 8,2 8,1 10,5', CRK);
      dots(c, '19,8 20,7 20,6 22,6 23,5 18,3 19,2 20,1 17,5', CRK);
      dots(c, '13,2 14,1 14,3 6,10 21,11', hex('#eef4ff'));
      if (dx) dots(c, '25,9 26,8', CRK);
    };
    add('air-ioniser-1980s', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 32,
      u: [28, 36],
      su: [32, 36],
      f(c, used) {
        sub(c, 28, 28, 0, c.h - 28, (t) => pyramid(t, used, false));
      },
      s(c, used) {
        sub(c, 32, 28, 0, c.h - 28, (t) => pyramid(t, used, true));
      },
      after(c, view, used) {
        if (!used) return;
        crackle(c, view !== 'used');
        if (view === 'used') halo(c, 8.5, 28.5, 4, 4, REDON);
      },
    });

    const DM = { hi: hex('#e4f0f0'), l: hex('#c6dae0'), m: hex('#a8c2cc'), d: hex('#7f9cab'), dd: hex('#5c7786') },
      WT = { hi: hex('#b4d0d8'), l: hex('#8fb2c0'), m: hex('#7399a9'), d: hex('#577c8e'), dd: hex('#426172') },
      GB = P(hex('#6c7a86')),
      SCALE = hex('#e8e6dc'),
      MIST = hex('#c2d2d6'),
      MISTL = hex('#e2ecec');
    const puff = (c, x, y, r) => {
      for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) if ((i / (r + 1.2)) ** 2 + (j / (r + 0.4)) ** 2 <= 1) e(c, x + i, y + j, i + j < -r * 0.4 ? MISTL : MIST);
    };
    const humid = (t, used) => {
      lathe(t, 10, [[5, 4], [6, 5.6], [7, 6.5], [9, 7.3], [12, 7.5]], DM);
      lathe(t, 10, [[13, 7.5], [17, 7.5]], WT); // the water seen through the tank
      t.row(12, 3, 17, DM.d);
      t.row(13, 4, 16, WT.hi);
      dots(t, '6,15 9,16 13,15', WT.l);
      t.col(5, 7, 10, DM.hi); // the shine of the dome
      t.set(6, 6, DM.hi);
      t.set(7, 5, DM.l);
      t.rect(3, 18, 17, 21, GB.m); // the base
      t.row(18, 3, 17, GB.l);
      t.row(21, 3, 17, GB.dd);
      t.col(17, 18, 21, GB.d);
      t.rect(9, 19, 11, 20, BK.m);
      t.set(9, 19, CH.l);
      t.set(14, 19, used ? hex('#8fd08a') : GB.dd);
      t.rect(9, 2, 11, 4, hex('#b8c4c8')); // the nozzle
      t.col(11, 2, 4, DM.d);
      t.row(2, 9, 11, SCALE);
      dots(t, '9,3 8,5 12,5 11,4', SCALE); // furred with scale
      t.set(10, 2, used ? MISTL : BK.m);
    };
    add('humidifier-mist', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      u: [33, 42],
      su: [33, 42],
      f(c, used) {
        sub(c, 21, 24, 0, c.h - 24, (t) => humid(t, used));
      },
      s(c, used) {
        sub(c, 21, 24, used ? 6 : 0, c.h - 24, (t) => humid(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') [[10, 16, 0], [10, 13, 1], [11, 10, 1], [13, 7, 1], [17, 5, 2], [22, 5, 2], [27, 4, 1], [30, 6, 0]].forEach(([x, y, r]) => puff(c, x, y, r));
        else [[16, 16, 0], [16, 13, 1], [15, 10, 1], [16, 7, 2], [19, 4, 1], [22, 5, 1], [23, 8, 0], [21, 9, 0]].forEach(([x, y, r]) => puff(c, x, y, r));
      },
    });

    const VC = { hi: hex('#ece5cc'), l: hex('#dad0b2'), m: hex('#c6ba98'), d: hex('#9e9272'), dd: hex('#726852') },
      TR = P(hex('#7a5a40')),
      BN = { hi: hex('#f4d2ce'), l: hex('#e6b6b2'), m: hex('#d49c9a'), d: hex('#b07a7a'), dd: hex('#885c5e') },
      HS = { l: hex('#c8c4b6'), m: hex('#a4a094'), d: hex('#7a766c') };
    const bonnet = (c, x0, y0, x1, y1) => {
      ball(c, x0, y0, x1, y1, BN);
      const cx = (x0 + x1) >> 1;
      for (let y = y0 + 3; y < y1 - 2; y += 4) for (let x = x0 + 3 + ((y - y0) % 8 < 4 ? 0 : 3); x < x1 - 2; x += 6) if (c.get(x, y) === BN.m || c.get(x, y) === BN.l) c.set(x, y, BN.d); // little sprigs
      for (let x = cx - 6; x <= cx + 6; x++) {
        // the gathered edge
        c.set(x, y1, x % 2 ? BN.d : BN.l);
        c.set(x, y1 + 1, x % 2 ? BN.dd : BN.m);
      }
    };
    const hose = (c, x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        const xx = x + [0, 0, 1, 1, 1, 0, 0, -1, -1, -1][(y - y0) % 10];
        c.set(xx, y, y % 2 ? HS.l : HS.m);
        c.set(xx + 1, y, y % 2 ? HS.m : HS.d);
        c.set(xx + 2, y, HS.d);
      }
    };
    add('bonnet-hair-dryer-case', {
      res: 3,
      w: 36,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      u: [45, 51],
      su: [36, 51],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          c.rect(13, 2, 22, 3, TR.m); // the handle
          c.row(2, 14, 21, TR.l);
          c.rect(12, 3, 13, 6, TR.m);
          c.rect(22, 3, 23, 6, TR.d);
          c.box(2, 7, 33, b, VC.m);
          c.rect(3, 8, 32, 11, VC.l); // the lid
          c.row(7, 3, 32, VC.hi);
          c.row(9, 3, 32, BN.m); // a pink stripe
          for (const x of [2, 33]) for (const y of [7, b]) c.clear(x, y);
          c.row(12, 2, 33, VC.dd);
          c.row(13, 3, 32, VC.l);
          for (const x of [6, 20]) {
            c.rect(x, 10, x + 1, 14, C.brass); // clasps
            c.set(x, 10, C.gold);
            c.set(x + 1, 14, dark(C.brass));
          }
          c.rect(4, b, 6, b, TR.d);
          c.rect(29, b, 31, b, TR.d);
        } else {
          c.rect(3, 29, 32, 39, VC.d); // the lid thrown back
          c.rect(4, 30, 31, 39, BN.d);
          c.row(30, 4, 31, BN.dd);
          for (let x = 7; x <= 28; x += 5) c.col(x, 31, 38, BN.dd);
          c.row(29, 4, 31, VC.l);
          c.col(3, 30, 38, VC.m);
          c.box(2, 39, 33, b, VC.m);
          c.rect(3, 39, 32, 40, VC.dd); // the dark inside
          c.row(41, 3, 32, VC.l);
          for (const x of [2, 33]) c.clear(x, b);
          for (const x of [6, 20]) {
            c.rect(x, 41, x + 1, 43, C.brass);
            c.set(x, 41, C.gold);
          }
          c.rect(4, b, 6, b, TR.d);
          c.rect(29, b, 31, b, TR.d);
          hose(c, 26, 22, 40);
          bonnet(c, 14, 2, 42, 22);
        }
        art(c, 25, b - 7, ['.###.', '#ooo#', '#oxo#', '#ooo#', '.###.'], { '#': TR.m, o: BN.l, x: TR.dd }); // the dial
        c.set(27, b - 6, TR.dd);
      },
      s(c, used) {
        const b = c.h - 3,
          x0 = used ? 10 : 4;
        if (used) {
          c.rect(x0 + 10, 29, x0 + 12, 39, VC.d); // the lid, edge on
          c.col(x0 + 10, 29, 39, BN.d);
          c.row(29, x0 + 10, x0 + 12, VC.l);
        } else {
          c.rect(x0 + 5, 4, x0 + 7, 6, TR.m);
          c.row(4, x0 + 5, x0 + 7, TR.l);
        }
        const top = used ? 39 : 7;
        c.box(x0, top, x0 + 12, b, VC.m);
        if (!used) {
          c.rect(x0 + 1, 8, x0 + 11, 11, VC.l);
          c.row(7, x0 + 1, x0 + 11, VC.hi);
          c.row(9, x0 + 1, x0 + 11, BN.m);
          c.row(12, x0, x0 + 12, VC.dd);
          c.clear(x0, 7);
          c.clear(x0 + 12, 7);
          c.oval(x0 + 2, 13, x0 + 10, 20, HS.m); // the hose coiled on the end
          c.oval(x0 + 4, 15, x0 + 8, 18, VC.d);
          for (let k = 0; k < 12; k++) {
            const an = (k * Math.PI) / 6;
            c.set(x0 + 6 + Math.cos(an) * 3.4, 16.5 + Math.sin(an) * 3, k < 9 && k > 5 ? HS.l : HS.d);
          }
        } else {
          c.rect(x0 + 1, 39, x0 + 11, 40, VC.dd);
          c.row(41, x0 + 1, x0 + 11, VC.l);
          c.rect(x0 + 10, 42, x0 + 12, 44, C.brass); // the hinge
          hose(c, x0 + 5, 22, 40);
          bonnet(c, 5, 2, 30, 22);
        }
        c.rect(x0 + 1, b, x0 + 2, b, TR.d);
        c.rect(x0 + 10, b, x0 + 11, b, TR.d);
      },
      after(c, view, used) {
        if (!used) return;
        const r = view === 'used' ? 43 : 31,
          l = view === 'used' ? 12 : 3;
        dots(c, `${l},6 ${l - 1},7 ${l},14 ${l - 1},15 ${l + 1},19 ${r},5 ${r + 1},6 ${r + 1},12 ${r},13 ${r},18`, AIR);
        blow(c, l + 2, l + 6, 25, AIR, 2);
        blow(c, r - 6, r - 2, 26, AIR, 5);
      },
    });

    const SG = { hi: hex('#b0b4bc'), l: hex('#8a8e98'), m: hex('#6c707a'), d: hex('#4e525c'), dd: hex('#383a44') },
      MAR = hex('#6b2332');
    add('electric-shaver-1960s', {
      res: 4,
      w: 16,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      u: [32, 24],
      su: [28, 24],
      f(c, used) {
        sub(c, 16, 24, used ? 8 : 0, 0, (t) => {
          t.rect(4, 8, 11, 21, SG.m);
          t.col(4, 9, 20, SG.l);
          t.col(5, 10, 14, SG.hi);
          t.col(11, 9, 20, SG.d);
          t.col(10, 10, 20, SG.d);
          t.row(21, 5, 10, SG.dd);
          t.clear(4, 21);
          t.clear(11, 21);
          t.rect(4, 8, 11, 9, CH.m); // a chrome band
          t.row(8, 4, 10, CH.hi);
          t.set(11, 9, CH.d);
          t.rect(3, 4, 12, 7, CH.l); // the foil head
          t.row(3, 4, 11, CH.l);
          t.row(2, 5, 10, CH.hi);
          for (let y = 3; y <= 6; y++) for (let x = 4; x <= 11; x++) if ((x + y) % 2) t.set(x, y, y > 4 ? CH.d : CH.m);
          t.row(7, 3, 12, CH.dd);
          t.col(12, 4, 6, CH.d);
          t.col(3, 4, 6, CH.hi);
          t.rect(7, 11, 8, 15, BK.d); // the switch
          t.rect(7, used ? 14 : 11, 8, used ? 15 : 12, used ? hex('#c84a40') : hex('#c8bea3'));
          t.rect(5, 17, 10, 19, MAR); // a maroon grip
          t.row(17, 5, 10, hex('#8a3444'));
          t.row(18, 5, 10, hex('#4c1824'));
          t.rect(7, 21, 8, 21, BK.d); // where the lead plugs in
        });
      },
      s(c, used) {
        sub(c, 12, 24, used ? 8 : 0, 0, (t) => {
          t.rect(4, 8, 7, 21, SG.m);
          t.col(4, 9, 20, SG.l);
          t.col(7, 9, 20, SG.d);
          t.row(21, 5, 6, SG.dd);
          t.clear(4, 21);
          t.clear(7, 21);
          t.rect(4, 8, 7, 9, CH.m);
          t.row(8, 4, 6, CH.hi);
          t.rect(3, 3, 7, 7, CH.l); // the head leans forward
          t.row(2, 3, 6, CH.hi);
          for (let y = 3; y <= 6; y++) for (let x = 3; x <= 7; x++) if ((x + y) % 2) t.set(x, y, y > 4 ? CH.d : CH.m);
          t.row(7, 3, 7, CH.dd);
          t.col(2, 3, 5, CH.l);
          t.rect(3, used ? 14 : 11, 3, used ? 15 : 12, used ? hex('#c84a40') : hex('#c8bea3')); // the switch stands proud
          t.rect(4, 17, 7, 19, MAR);
          t.row(17, 4, 7, hex('#8a3444'));
          t.row(18, 4, 7, hex('#4c1824'));
        });
      },
      after(c, view, used) {
        if (!used) return;
        const l = 8,
          r = view === 'used' ? 23 : 19,
          HAIR = hex('#2a2420');
        bow(c, l - 1, 4, 2, -1, SND);
        bow(c, l - 4, 4, 3, -1, SND);
        bow(c, r + 1, 4, 2, 1, SND);
        bow(c, r + 4, 4, 3, 1, SND);
        dots(c, `${l},11 ${l - 2},14 ${l + 1},17 ${r + 1},10 ${r + 3},13 ${r},16 ${r + 2},19 ${l - 3},19`, HAIR); // whiskers falling
      },
    });

    const HAIRP = { l: hex('#9a7248'), m: hex('#74522e'), d: hex('#4e3620') },
      STEAM = hex('#c8ccc8');
    add('curling-tongs', {
      res: 3,
      w: 27,
      h: 12,
      need: 'side used sideUsed',
      sw: 12,
      u: [27, 24],
      su: [12, 24],
      f(c, used) {
        sub(c, 27, 12, 0, c.h - 12, (t) => {
          t.row(6, 3, 13, CH.hi); // the barrel
          t.row(7, 2, 13, CH.m);
          t.row(8, 3, 13, CH.d);
          t.rect(2, 7, 2, 7, BK.l); // the cool tip
          t.set(3, 6, BK.l);
          t.set(3, 7, BK.m);
          t.set(3, 8, BK.d);
          t.row(5, 5, 14, CH.dd); // the clip lying along it
          t.row(4, 5, 15, CH.l);
          t.set(5, 4, CH.hi);
          dots(t, '15,3 16,3 16,2 17,2', CH.m);
          t.rect(17, 2, 18, 2, BK.l);
          t.rect(14, 5, 21, 9, BK.m); // the handle
          t.row(5, 15, 20, BK.hi);
          t.row(6, 14, 21, BK.l);
          t.row(9, 15, 20, BK.dd);
          t.clear(14, 5);
          t.clear(21, 5);
          t.clear(14, 9);
          t.clear(21, 9);
          dots(t, '16,8 18,8 20,8', BK.dd);
          t.rect(17, 6, 18, 7, used ? PINK2 : hex('#a86670')); // the switch
          if (used) t.set(17, 6, hex('#ffd0d8'));
          t.col(22, 6, 8, CH.d); // the swivel and the flex
          dots(t, '23,8 24,9 23,9', BK.m);
          if (used) {
            for (const x of [5, 8, 11]) {
              // a lock of hair wound round
              t.col(x, 4, 9, HAIRP.m);
              t.col(x - 1, 4, 8, HAIRP.l);
              t.set(x, 9, HAIRP.d);
              t.set(x + 1, 9, HAIRP.d);
              t.set(x - 1, 3, HAIRP.l);
            }
            dots(t, '4,9 3,9', HAIRP.d);
          }
        });
      },
      s(c, used) {
        sub(c, 12, 12, 0, c.h - 12, (t) => {
          ball(t, 3, 3, 9, 9, { hi: BK.hi, l: BK.l, m: BK.m, d: BK.d, dd: BK.dd }); // the handle behind
          if (used) t.oval(3, 3, 8, 8, HAIRP.m);
          if (used) dots(t, '4,3 3,5 5,8 8,5', HAIRP.l);
          ball(t, 4, 4, 7, 7, { hi: CH.hi, l: CH.hi, m: CH.l, d: CH.m, dd: CH.d }); // the barrel, end-on
          t.rect(5, 5, 6, 6, BK.m);
          t.set(5, 5, BK.l);
          t.rect(5, 2, 6, 3, CH.m); // the clip's thumb piece
          t.set(5, 2, CH.hi);
          if (used) t.set(9, 4, PINK2);
        });
      },
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 8 : 6;
        rise(c, x, 3, 13, STEAM, 2);
        dots(c, `${x + 2},3 ${x + 3},4 ${x + 2},5`, STEAM);
        if (view === 'used') rise(c, 12, 7, 13, STEAM, 5);
      },
    });

    const PK = { hi: hex('#f6c6ca'), l: hex('#e8a4ac'), m: hex('#d2848e'), d: hex('#aa606c'), dd: hex('#7e4452') },
      SM = hex('#5c524a'),
      SML = hex('#9a9086'),
      SMH = hex('#c0b8ac');
    const roller = (c, x, y0, y1) => {
      c.rect(x, y0, x + 2, y1, PK.m);
      c.col(x, y0, y1, PK.l);
      c.col(x + 2, y0, y1, PK.d);
      c.row(y0, x, x + 2, PK.hi);
      c.set(x + 1, y0, hex('#b8b4a6')); // the metal core
      for (let y = y0 + 2; y <= y1; y += 2) {
        c.set(x + ((y >> 1) % 2 ? 0 : 1), y, PK.hi); // spikes
        c.set(x + 2, y, PK.dd);
      }
    };
    /** The clear smoky lid over what is drawn: x0..x1, y0..y1. */
    const smoky = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if ((x === x0 || x === x1) && y === y0) continue;
          const p = c.get(x, y);
          c.set(x, y, p ? blend(p, SM, 0.45) : y === y0 || x === x0 ? SML : SM);
        }
      c.row(y0, x0 + 1, x1 - 1, SML);
      dots(c, `${x0 + 3},${y0 + 3} ${x0 + 4},${y0 + 2} ${x0 + 5},${y0 + 1} ${x0 + 2},${y0 + 4} ${x0 + 7},${y0 + 1}`, SMH);
    };
    add('heated-rollers-set', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      u: [39, 33],
      su: [21, 30],
      f(c, used) {
        const o = c.h - 18;
        if (used) {
          c.rect(3, o - 5, 26, o + 6, SM); // the lid standing open behind
          c.row(o - 5, 4, 25, SML);
          c.col(3, o - 4, o + 6, SML);
          c.col(26, o - 4, o + 6, hex('#3e3630'));
          dots(c, `6,${o - 2} 7,${o - 3} 8,${o - 4} 5,${o - 1} 10,${o - 4} 20,${o + 1} 21,${o}`, SMH);
          c.clear(3, o - 5);
          c.clear(26, o - 5);
        }
        [4, 9, 14, 19, 24].forEach((x, i) => {
          if (used && i === 3) c.rect(x + 1, o + 6, x + 1, o + 9, hex('#b8b4a6')); // an empty post
          else roller(c, x, o + (i < 2 ? 3 : i === 4 ? 5 : 4), o + 9);
        });
        if (!used) smoky(c, 2, o + 2, 27, o + 9);
        c.box(2, o + 10, 27, o + 15, BR2.m);
        c.row(o + 10, 2, 27, BR2.hi);
        c.rect(12, o + 12, 17, o + 13, BR2.d); // the catch
        c.row(o + 14, 12, 17, BR2.l);
        c.rect(5, o + 12, 6, o + 13, used ? REDON : REDOFF);
        if (used) c.set(5, o + 12, hex('#ffb4a4'));
        dots(c, `23,${o + 12} 24,${o + 12} 25,${o + 12} 23,${o + 13} 25,${o + 13}`, BR2.dd);
        if (used) {
          // one roller lifted out, lying beside
          c.rect(30, o + 13, 36, o + 15, PK.m);
          c.row(o + 13, 30, 36, PK.l);
          c.row(o + 15, 30, 36, PK.d);
          c.col(30, o + 13, o + 15, PK.hi);
          c.set(30, o + 14, hex('#b8b4a6'));
          dots(c, `32,${o + 13} 34,${o + 14} 36,${o + 13} 33,${o + 15} 35,${o + 15}`, PK.hi);
          dots(c, `32,${o + 12} 35,${o + 12}`, PK.d);
        }
      },
      s(c, used) {
        const o = c.h - 18;
        if (used) {
          c.rect(16, o - 6, 18, o + 9, SM); // the lid, edge on
          c.col(16, o - 6, o + 9, SML);
          c.set(18, o - 6, null);
          c.clear(18, o - 6);
        }
        [4, 8, 12].forEach((x, i) => roller(c, x, o + (i === 0 ? 3 : 4), o + 9));
        if (!used) smoky(c, 2, o + 2, 18, o + 9);
        c.box(2, o + 10, 18, o + 15, BR2.m);
        c.row(o + 10, 2, 18, BR2.hi);
        c.rect(8, o + 12, 12, o + 12, BR2.d); // a grip
        c.row(o + 13, 8, 12, BR2.l);
        if (used) c.set(3, o + 12, REDON);
        c.rect(19, o + 13, 19, o + 14, BK.m); // the flex
      },
      after(c, view, used) {
        if (!used) return;
        const o = c.h - 18;
        if (view === 'used') [6, 11, 16, 23].forEach((x, i) => rise(c, x, o - 12 + (i % 2) * 2, o + 1, HEAT, i * 3, true));
        else [5, 10].forEach((x, i) => rise(c, x, o - 10 + i * 2, o + 1, HEAT, i * 3, true));
      },
    });

    const WH = { hi: hex('#f2eee2'), l: hex('#dedacc'), m: hex('#c6c2b4'), d: hex('#9e9a8e'), dd: hex('#74716a') },
      FLOOR = hex('#aeaa9e'),
      WAT = { l: hex('#a8c8d0'), m: hex('#7fa4b4'), d: hex('#5c8496') },
      FROTH = hex('#e6f0f0');
    const basin = (t, x1, long, used) => {
      const cx = (2 + x1) / 2;
      t.rect(3, 8, x1 - 1, 13, WH.m);
      t.row(14, 4, x1 - 2, WH.d);
      t.row(15, 6, x1 - 4, WH.dd);
      t.oval(2, 4, x1, 11, WH.l); // the rim
      t.row(11, 6, x1 - 4, WH.m);
      t.row(12, 3, x1 - 1, WH.m);
      t.row(13, 3, x1 - 1, WH.d);
      for (let x = 3; x <= Math.round(cx) - 3; x++) for (let y = 4; y <= 7; y++) if (t.get(x, y) && !t.get(x, y - 1)) t.set(x, y, WH.hi);
      t.oval(4, 5, x1 - 2, 10, WH.d);
      t.oval(5, 6, x1 - 3, 10, used ? WAT.m : FLOOR);
      if (!used) {
        const pads = long ? [[8, x1 - 6]] : [[8, 15], [x1 - 13, x1 - 6]];
        for (const [a, b] of pads) {
          t.oval(a, 7, b, 9, WH.m); // the ridged pads for the feet
          for (let x = a + 1; x < b; x += 2) t.set(x, 8, WH.dd);
          t.row(7, a + 2, b - 2, WH.l);
        }
      } else {
        for (let x = 6; x <= x1 - 4; x++) for (let y = 6; y <= 10; y++) if (t.get(x, y) === WAT.m && (x * 7 + y * 5) % 11 < 3) t.set(x, y, FROTH);
        for (let x = 7; x <= x1 - 5; x += 3) if (t.get(x, 9) === WAT.m) t.set(x, 9, WAT.d);
        for (let x = 8; x <= x1 - 6; x += 5) if (t.get(x, 7)) t.set(x, 7, WAT.l);
      }
      dots(t, `${x1 - 6},5 ${x1 - 5},6 ${x1 - 5},7 ${x1 - 4},8`, WH.dd); // the crack in the rim
      if (!long) {
        art(t, Math.round(cx) - 2, 11, ['.##.', '#o##', '####', '.##.'], { '#': SG.m, o: hex('#c84a40') }); // the dial
        dots(t, `${Math.round(cx) + 4},13 ${Math.round(cx) + 6},13 ${Math.round(cx) - 5},13`, WH.dd);
      } else {
        t.rect(8, 12, 14, 13, WH.d); // a grip moulded in
        t.row(12, 8, 14, WH.dd);
        t.rect(x1, 12, x1, 13, BK.m);
      }
    };
    add('foot-spa', {
      res: 3,
      w: 36,
      h: 18,
      need: 'side used sideUsed',
      sw: 42,
      u: [36, 27],
      su: [42, 27],
      f(c, used) {
        sub(c, 36, 18, 0, c.h - 18, (t) => basin(t, 33, false, used));
      },
      s(c, used) {
        sub(c, 42, 18, 0, c.h - 18, (t) => basin(t, 39, true, used));
      },
      after(c, view, used) {
        if (!used) return;
        const n = view === 'used' ? 6 : 7;
        for (let i = 0; i < n; i++) {
          const x = 6 + i * 5 + (i % 2),
            y = 4 + ((i * 5) % 7);
          e(c, x, y, FROTH);
          if (i % 2) {
            e(c, x + 2, y + 3, WAT.l);
            e(c, x + 3, y + 3, FROTH);
            e(c, x + 2, y + 4, FROTH);
          } else e(c, x - 1, y + 4, WAT.l);
        }
      },
    });
  }

  /* ---------- lamps that glow ---------- */
  {
    const OS = { hi: hex('#f2b47a'), l: hex('#de8a48'), m: hex('#c66a2c'), d: hex('#9c4a20'), dd: hex('#6e3018') },
      GL = { hi: hex('#fdeeb8'), l: hex('#f8cc70'), m: hex('#f0a444'), d: hex('#dc7e2c'), dd: hex('#b45c20') },
      ST = { hi: hex('#f2eee2'), l: hex('#dedacc'), m: hex('#c6c2b4'), d: hex('#9e9a8e'), dd: hex('#74716a') };
    const mushroom = (t, used) => {
      const p = used ? GL : OS;
      ball(t, 2, 2, 21, 23, p);
      t.clearRect(0, 13, 23, 23);
      t.row(13, 3, 20, used ? GL.hi : OS.dd); // the open underside
      t.row(12, 2, 21, used ? GL.l : OS.d);
      t.set(2, 12, p.m);
      dots(t, '6,4 7,4 8,3 5,6 5,7', used ? hex('#fff8dc') : hex('#fad6a8')); // the gloss
      dots(t, '16,5 17,6', p.l);
      lathe(t, 11.5, [[14, 3], [17, 3.7], [20, 3], [21, 4]], ST); // the fat stem
      lathe(t, 11.5, [[22, 6], [23, 6.5], [24, 6.5]], ST);
      t.row(24, 5, 18, ST.dd);
      t.row(21, 8, 15, ST.d);
      if (used) {
        t.row(14, 9, 14, GL.hi); // light on the stem
        t.row(15, 9, 13, GL.l);
        t.row(16, 9, 11, hex('#f0dcae'));
        t.row(22, 7, 12, hex('#f0dcae'));
      } else t.row(14, 9, 14, ST.dd);
      dots(t, '19,24 20,24 21,24', BK.m); // the flex and its switch
      t.rect(20, 22, 21, 23, ST.l);
      t.set(21, 23, ST.dd);
      t.set(20, 22, used ? hex('#c84a40') : ST.hi);
    };
    add('mushroom-lamp-orange', {
      res: 3,
      w: 24,
      h: 27,
      need: 'side used sideUsed',
      u: [30, 27],
      su: [30, 27],
      f(c, used) {
        sub(c, 24, 27, used ? 3 : 0, 0, (t) => mushroom(t, used));
      },
      after(c, view, used) {
        if (!used) return;
        halo(c, 14.5, 25, 15, 2.4, GL.l); // a warm pool below
        halo(c, 14.5, 8, 14, 9.5, GL.m);
      },
    });

    const FB = [hex('#8e8e88'), hex('#b0b0a8'), hex('#cacac0')],
      TIPS = [hex('#c878f0'), hex('#74e098'), hex('#f4685a')],
      TIPH = [hex('#ecc8ff'), hex('#d0ffd8'), hex('#ffd0c4')];
    const fibre = (t, used, ph) => {
      const ox = 11.5,
        oy = 25,
        n = 21,
        tips = [];
      for (let k = 0; k < n; k++) {
        const s = -1 + (2 * k) / (n - 1),
          len = 20 + ((k * 7) % 3),
          col = FB[(k * 2 + (k >> 2)) % 3];
        let x = ox,
          y = oy;
        for (let i = 0; i <= 44; i++) {
          const u = i / 44;
          x = ox + s * 9.5 * u ** 1.2;
          y = oy - len * u + Math.abs(s) ** 1.5 * 14 * u * u;
          t.set(x, y, col);
        }
        tips.push([Math.round(x), Math.round(y), k]);
      }
      for (const [x, y, k] of tips) t.set(x, y, used ? TIPH[(k + ph) % 3] : hex('#e4e4da'));
      if (used) for (const [x, y, k] of tips) t.set(x, y + 1, TIPS[(k + ph) % 3]);
      lathe(t, 11.5, [[25, 2.5], [27, 3.5], [28, 6], [32, 7.5], [33, 7.5]], IOB);
      t.row(28, 6, 17, CH.d); // a bright ring
      t.row(28, 7, 10, CH.l);
      t.row(33, 5, 18, IOB.dd);
      t.rect(10, 30, 13, 31, IOB.dd); // the window of the colour wheel
      if (used) dots(t, '10,30 11,31', TIPS[ph % 3]);
      if (used) dots(t, '12,30 13,31', TIPS[(ph + 1) % 3]);
      return tips;
    };
    const glints = (c, ph) => {
      const t = canvas(24, 36);
      for (const [x, y, k] of fibre(t, true, ph)) {
        const col = TIPS[(k + ph) % 3];
        for (const [i, j] of [[0, -1], [x < 12 ? -1 : 1, 0]].concat(k % 3 === ph % 3 ? [[0, -2]] : [])) if (!c.get(x + i, y + j) || c.get(x + i, y + j) === C.K) c.set(x + i, y + j, col);
      }
    };
    add('fibre-optic-lamp', {
      res: 3,
      w: 24,
      h: 36,
      need: 'side used sideUsed',
      f(c, used) {
        fibre(c, used, 0);
      },
      s(c, used) {
        fibre(c, used, 1);
      },
      after(c, view, used) {
        if (used) glints(c, view === 'used' ? 0 : 1);
      },
    });

    const CT = { hi: hex('#b0aec0'), l: hex('#625e70'), m: hex('#383542'), d: hex('#26232e'), dd: hex('#18161e') },
      FR = { hi: hex('#d2dad2'), l: hex('#acb6b0'), m: hex('#8c9892'), d: hex('#6c7872'), dd: hex('#505c58') },
      LIT = { hi: hex('#ecfcdc'), l: hex('#c8ecb8'), m: hex('#a0d698'), d: hex('#72b274'), dd: hex('#4c8a58') },
      CHIP = hex('#c8bea3'),
      EYE = hex('#8a9a5a'),
      EYEON = hex('#e8fa9c');
    const panel = (t, pts, fan, used) => {
      const p = used ? LIT : FR;
      t.poly(pts, p.m);
      for (const [x, y] of fan) t.line(fan.o[0], fan.o[1], x, y, p.d); // the ribs of the shell
      for (let i = 0; i < pts.length - 3; i++) t.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i < 2 ? p.hi : p.l);
      if (used) t.oval(fan.o[0] - 4, fan.o[1] - 7, fan.o[0] + 3, fan.o[1] - 2, LIT.hi);
    };
    add('tv-lamp-ceramic-cat', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [33, 30],
      su: [30, 30],
      f(c, used) {
        sub(c, 27, 24, used ? 3 : 0, c.h - 24, (t) => {
          const fan = [[12, 5], [15, 3], [19, 3], [22, 5], [24, 9]];
          fan.o = [17, 14];
          panel(t, [[9, 13], [11, 5], [15, 2], [20, 2], [23, 5], [24, 9], [24, 15], [9, 15]], fan, used);
          t.rect(3, 19, 24, 21, CT.d); // the base
          t.row(19, 3, 24, CT.l);
          t.row(21, 3, 24, CT.dd);
          t.oval(6, 11, 23, 19, CT.m); // the long body
          t.oval(15, 10, 23, 18, CT.m); // the haunch
          for (let x = 9; x <= 20; x++) if (!t.get(x, 10) || t.get(x, 10) !== CT.m) t.set(x, x > 15 ? 10 : 11, CT.l);
          dots(t, '17,11 18,11 19,12 12,12 13,12', CT.hi); // the glaze catches the light
          t.line(16, 13, 15, 17, CT.d);
          dots(t, '21,16 22,15 20,17', CT.d);
          t.rect(3, 17, 10, 19, CT.m); // the paws stretched out
          t.row(17, 3, 9, CT.l);
          dots(t, '3,18 5,18 7,18', CT.dd);
          t.set(3, 17, CT.hi);
          t.row(18, 13, 22, CT.l); // the tail laid round
          t.row(19, 12, 22, CT.d);
          t.set(12, 18, CT.hi);
          t.oval(2, 5, 10, 13, CT.m); // the head, facing out
          t.poly([[2, 6], [3, 3], [5, 5]], CT.m);
          t.poly([[7, 5], [9, 3], [10, 6]], CT.m);
          t.set(3, 3, CHIP); // chipped at the ears
          t.set(9, 3, CT.l);
          t.set(9, 4, CHIP);
          dots(t, '2,7 2,8 3,6 3,5', CT.l);
          t.set(3, 7, CT.hi);
          dots(t, '4,8 7,8', used ? EYEON : EYE);
          dots(t, '4,9 7,9', used ? hex('#a0c060') : CT.dd);
          dots(t, '5,10 6,10', CT.l);
          dots(t, '5,11 6,11 4,12 7,12', CT.dd);
          dots(t, '9,9 9,10 8,12', CT.d);
        });
      },
      s(c, used) {
        sub(c, 24, 24, used ? 3 : 0, c.h - 24, (t) => {
          const fan = [[12, 4], [15, 2], [18, 3], [20, 6]];
          fan.o = [15, 14];
          panel(t, [[9, 13], [10, 5], [13, 2], [17, 2], [20, 4], [21, 8], [21, 15], [9, 15]], fan, used);
          t.rect(3, 19, 21, 21, CT.d);
          t.row(19, 3, 21, CT.l);
          t.row(21, 3, 21, CT.dd);
          t.oval(7, 9, 19, 19, CT.m); // the body, seen from the head end
          dots(t, '11,9 12,9 13,9 14,9 10,10 15,10 16,10', CT.l);
          dots(t, '12,10 13,10', CT.hi);
          dots(t, '17,13 18,14 18,15 17,17', CT.d);
          t.rect(2, 17, 9, 19, CT.m); // a paw
          t.row(17, 2, 8, CT.l);
          dots(t, '2,18 4,18', CT.dd);
          t.oval(3, 5, 11, 13, CT.m); // the head in profile
          t.rect(2, 9, 4, 11, CT.m); // the muzzle
          t.set(2, 9, CT.l);
          t.set(2, 11, CT.dd);
          t.poly([[5, 6], [6, 3], [8, 5]], CT.m);
          t.poly([[8, 5], [10, 3], [11, 7]], CT.d);
          t.set(6, 3, CHIP);
          t.set(10, 3, CT.l);
          dots(t, '4,6 5,5 4,7', CT.l);
          t.set(5, 6, CT.hi);
          t.set(5, 8, used ? EYEON : EYE);
          t.set(6, 8, used ? hex('#a0c060') : CT.dd);
          dots(t, '3,12 4,12 5,12', CT.dd);
          dots(t, '10,10 10,11 9,13', CT.d);
        });
      },
      after(c, view, used) {
        if (!used) return;
        const dx = 3,
          dy = c.h - 24;
        halo(c, dx + (view === 'used' ? 17 : 15), dy + 6, view === 'used' ? 13 : 11, 10, LIT.d);
      },
    });

    const GLS = hex('#3a4e5a'),
      GLR = hex('#6f93a0'),
      GLH = hex('#d2e4e6'),
      DEEP = hex('#261a3a'),
      VIO = hex('#a85ce0'),
      PNK = hex('#f0a0e8'),
      WHT = hex('#fff0ff');
    const plasma = (t, used, ph) => {
      const cx = 10,
        cy = 10;
      lathe(t, 10, [[17, 4], [18, 5.5], [20, 6.5], [21, 6.5]], IOB);
      t.row(21, 4, 16, IOB.dd);
      t.row(19, 5, 15, CH.dd);
      t.row(19, 5, 8, CH.d);
      t.set(13, 20, used ? hex('#f0463a') : hex('#6e2a26'));
      t.oval(2, 2, 18, 18, used ? hex('#7a6aa8') : GLR);
      t.oval(3, 3, 17, 17, used ? DEEP : GLS);
      if (!used) {
        for (let y = 3; y <= 17; y++) for (let x = 3; x <= 17; x++) if (t.get(x, y) === GLS && x - cx + (y - cy) > 7) t.set(x, y, hex('#2e3e48'));
        t.col(10, 12, 17, CH.d); // the stalk
      } else {
        t.col(10, 12, 17, hex('#5a4a80'));
        const r = rnd(7 + ph * 5);
        for (let k = 0; k < 7; k++) {
          const touch = k === 0,
            a0 = touch ? (ph ? 2.6 : -0.25) : (k / 6) * Math.PI * 2 + ph * 0.5 + r() * 0.5;
          let a = a0;
          for (let d = 2; d <= 7.4; d += 0.5) {
            if (!touch) a = a0 + Math.sin(d * 1.3 + k) * 0.28;
            const x = Math.round(cx + Math.cos(a) * d),
              y = Math.round(cy + Math.sin(a) * d);
            t.set(x, y, d < 3.5 || touch ? (touch && d > 3 ? WHT : PNK) : d < 6 ? PNK : VIO);
            if (touch && d > 4) t.set(x, y + 1, PNK);
          }
          if (touch) {
            // brightest where a fingertip touches
            const x = Math.round(cx + Math.cos(a) * 7.6),
              y = Math.round(cy + Math.sin(a) * 7.6);
            dots(t, `${x},${y - 1} ${x},${y} ${x},${y + 1} ${x - 1},${y - 1}`, WHT);
          }
        }
      }
      t.oval(9, 9, 11, 11, used ? WHT : CH.m); // the electrode
      t.set(9, 9, used ? WHT : CH.hi);
      if (used) dots(t, '8,10 12,10 10,8 10,12', PNK);
      dots(t, '5,6 6,5 7,4 4,8', used ? hex('#b8a8dc') : GLH); // the shine on the glass
      dots(t, '8,3 4,9', used ? hex('#7a6aa8') : hex('#9ebcc2'));
      dots(t, '14,16 15,15 16,13', used ? hex('#4a3a70') : hex('#55717e'));
    };
    add('plasma-ball', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      f(c, used) {
        plasma(c, used, 0);
      },
      s(c, used) {
        plasma(c, used, 1);
      },
    });
  }

  /* ---------- radios ---------- */
  {
    const RD = { hi: hex('#d86e5e'), l: hex('#c04c40'), m: hex('#a23830'), d: hex('#7a2824'), dd: hex('#541c1c') },
      GD = { hi: hex('#f2dc88'), l: hex('#d6b250'), m: hex('#b08c36'), d: hex('#7e6226'), dd: hex('#57431c') },
      LEA = P(hex('#7a5232')),
      TICK = hex('#6e6550');
    const aerial = (c, x0, y0, x1, y1) => {
      const mx = Math.round(x0 + (x1 - x0) * 0.45),
        my = Math.round(y0 + (y1 - y0) * 0.45);
      c.line(x0, y0, mx, my, CH.m);
      c.line(x0 + 1, y0, mx + 1, my, CH.d);
      c.line(mx, my, x1, y1, CH.l);
      c.set(mx, my, CH.hi);
      c.rect(x1, y1 - 1, x1 + 1, y1, CH.hi);
    };
    add('transistor-radio-1960s', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 12,
      u: [45, 36],
      su: [21, 36],
      f(c, used) {
        const dx = used ? 12 : 0,
          dy = c.h - 18;
        if (used) aerial(c, dx + 19, dy + 4, 40, 4);
        sub(c, 24, 18, dx, dy, (t) => {
          t.row(2, 6, 17, LEA.m); // the leather strap
          dots(t, '5,3 4,4 18,3 19,4', LEA.m);
          dots(t, '6,2 7,2 5,3', LEA.l);
          dots(t, '10,2 14,2', LEA.dd);
          t.box(2, 5, 21, 15, RD.m);
          t.rect(2, 5, 21, 7, CRM.m); // the cream top with the scale
          t.row(5, 2, 21, CRM.hi);
          t.row(7, 2, 21, CRM.d);
          t.col(2, 5, 7, CRM.l);
          for (let x = 5; x <= 17; x += 2) t.set(x, 6, TICK);
          t.set(11, 6, RD.l);
          t.set(19, 6, used ? AMBL : CRM.dd); // the dial light
          t.row(8, 2, 21, RD.l);
          t.rect(4, 9, 13, 14, CH.l); // the chrome grille
          for (let y = 9; y <= 14; y++) for (let x = 4; x <= 13; x++) if ((x + y) % 2) t.set(x, y, CH.d);
          t.row(9, 4, 13, CH.hi);
          t.col(4, 9, 14, CH.hi);
          t.row(14, 4, 13, CH.dd);
          t.col(13, 9, 14, CH.dd);
          art(t, 15, 9, ['.###.', '#ooo#', '#o+d#', '#ddd#', '.###.'], { '#': GD.m, o: GD.hi, d: GD.l, '+': GD.dd }); // the tuning wheel
          dots(t, '15,10 16,9', GD.l);
          dots(t, '19,12 18,13 17,13', GD.d);
          t.row(15, 3, 20, RD.dd);
        });
      },
      s(c, used) {
        const dx = used ? 6 : 0,
          dy = c.h - 18;
        if (used) aerial(c, dx + 6, dy + 4, dx + 9, 4);
        sub(c, 12, 18, dx, dy, (t) => {
          t.col(6, 2, 4, LEA.m);
          t.set(6, 2, LEA.l);
          t.box(4, 5, 8, 15, RD.m);
          t.rect(4, 5, 8, 7, CRM.m);
          t.row(5, 4, 8, CRM.hi);
          t.row(7, 4, 8, CRM.d);
          t.col(6, 8, 14, RD.d); // the seam of the two shells
          t.col(4, 8, 14, RD.l);
          t.col(9, 9, 13, GD.m); // the tuning wheel stands out of the edge
          dots(t, '9,9 9,11 9,13', GD.hi);
          t.set(5, 12, BK.m); // the earphone socket
          t.row(15, 5, 7, RD.dd);
        });
      },
      after(c, view, used) {
        if (!used) return;
        const dy = c.h - 18;
        if (view === 'used') {
          sound(c, 10, dy + 11, -1, SND, 3);
          dots(c, '37,24 39,22 40,23 39,27 41,28', SND);
        } else {
          sound(c, 7, dy + 11, -1, SND, 2);
          bow(c, 17, dy + 11, 2, 1, SND);
        }
      },
    });

    const BKL = { hi: hex('#b07a50'), l: hex('#825236'), m: hex('#5e3a28'), d: hex('#42281e'), dd: hex('#2a1814') },
      CL = { l: hex('#c4ae7a'), m: hex('#a68f60'), d: hex('#84704a') },
      DIALOFF = hex('#8a6c3a');
    add('valve-radio-bakelite', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 27,
      u: [66, 39],
      su: [45, 39],
      f(c, used) {
        sub(c, 36, 27, used ? 15 : 0, c.h - 27, (t) => {
          t.oval(2, 2, 33, 18, BKL.m); // the arched case
          t.rect(2, 10, 33, 22, BKL.m);
          for (let x = 2; x <= 33; x++)
            for (let y = 2; y <= 10; y++)
              if (t.get(x, y)) {
                t.set(x, y, x < 24 ? BKL.l : BKL.m);
                if (x > 4 && x < 15) t.set(x, y + 1, BKL.l);
                break;
              }
          dots(t, '6,6 7,5 8,5 9,4 11,4 5,8', BKL.hi); // the shine of the bakelite
          t.col(2, 10, 22, BKL.l);
          t.col(33, 10, 22, BKL.d);
          t.rect(3, 23, 32, 24, BKL.d); // the plinth
          t.row(23, 3, 32, BKL.dd);
          t.rect(3, 24, 6, 24, BKL.dd);
          t.rect(29, 24, 32, 24, BKL.dd);
          for (let y = 5; y <= 14; y++)
            for (let x = 7; x <= 28; x++) {
              const d = ((x - 17.5) / 11) ** 2 + ((y - 15) / 10.5) ** 2;
              if (d <= 1) t.set(x, y, d > 0.8 || y === 14 ? BKL.d : y % 2 ? CL.m : CL.l); // the cloth in its opening
            }
          for (const a of [22, 52, 90, 128, 158]) {
            // a sunrise fret
            const an = (a * Math.PI) / 180;
            for (let r = 3; r <= 9.5; r += 0.5) {
              const x = Math.round(17.5 - Math.cos(an) * r * 1.05),
                y = Math.round(14 - Math.sin(an) * r);
              if (t.get(x, y) === CL.m || t.get(x, y) === CL.l) t.set(x, y, a < 100 ? BKL.l : BKL.m);
            }
          }
          for (let y = 10; y <= 13; y++) for (let x = 14; x <= 21; x++) if (((x - 17.5) / 4) ** 2 + ((y - 14) / 4) ** 2 <= 1) t.set(x, y, y === 10 || x < 16 ? BKL.l : BKL.m);
          t.rect(10, 16, 25, 18, used ? AMB : DIALOFF); // the glass dial
          t.row(16, 10, 25, used ? AMBL : hex('#a8874a'));
          t.frame(9, 15, 26, 19, BKL.d);
          for (let x = 11; x <= 24; x += 2) t.set(x, 18, used ? hex('#8a5a20') : BKL.d);
          t.col(19, 16, 18, RD.m);
          for (const x of [5, 27]) {
            art(t, x, 19, ['.##.', '#oo#', '#od#', '.dd.'], { '#': CRM.m, o: CRM.hi, d: CRM.d }); // the knobs
          }
          dots(t, '28,5 29,6 29,7 30,8 31,8 31,9 32,10 30,9 30,10', BKL.dd); // cracked at one corner
          t.clear(32, 7);
          t.clear(33, 10);
        });
      },
      s(c, used) {
        sub(c, 27, 27, used ? 9 : 0, c.h - 27, (t) => {
          t.rect(3, 2, 22, 22, BKL.m);
          for (const [x, y] of [[3, 2], [4, 2], [3, 3], [22, 2], [21, 2], [22, 3]]) t.clear(x, y);
          t.row(2, 5, 20, BKL.l);
          t.row(3, 4, 21, BKL.l);
          dots(t, '6,4 7,4 8,4 5,5 5,6', BKL.hi);
          t.col(3, 4, 22, BKL.l);
          t.rect(20, 4, 22, 22, hex('#6a5a44')); // the board at the back
          t.col(20, 4, 22, BKL.dd);
          for (const y of [8, 11, 14, 17]) t.row(y, 21, 22, used ? AMB : hex('#3a3026'));
          for (const x of [13, 15, 17]) {
            t.col(x, 7, 13, used ? hex('#b06a2a') : BKL.dd); // louvres in the side
            t.col(x + 1, 7, 13, BKL.l);
          }
          t.col(5, 6, 20, BKL.d); // the front, edge on
          t.rect(2, 19, 2, 21, CRM.m); // a knob
          t.set(2, 19, CRM.hi);
          t.rect(4, 23, 21, 24, BKL.d);
          t.row(23, 4, 21, BKL.dd);
          dots(t, '23,20 24,21 24,22', BK.m); // the flex
        });
      },
      after(c, view, used) {
        if (!used) return;
        const dy = c.h - 27;
        if (view === 'used') {
          sound(c, 12, dy + 12, -1, SND, 3);
          sound(c, 53, dy + 12, 1, SND, 3);
          [24, 33, 41].forEach((x, i) => rise(c, x, 2 + (i % 2) * 2, 10, HEAT, i * 3));
        } else {
          sound(c, 8, dy + 12, -1, SND, 3);
          [22, 29].forEach((x, i) => rise(c, x, 2 + i * 2, 10, HEAT, i * 3));
          halo(c, 35, dy + 12, 3, 7, AMB);
        }
      },
    });

    const WIN = hex('#18161e'),
      CARD = hex('#34323c'),
      NUM = hex('#cac6b6');
    add('clock-radio-flip-numbers', {
      res: 3,
      w: 27,
      h: 15,
      need: 'side used sideUsed',
      sw: 18,
      u: [39, 21],
      su: [27, 21],
      f(c, used) {
        sub(c, 27, 15, used ? 6 : 0, c.h - 15, (t) => {
          t.rect(5, 2, 13, 3, CRM.l); // the snooze bar
          t.row(2, 5, 13, CRM.hi);
          t.col(13, 2, 3, CRM.d);
          t.box(2, 4, 24, 12, BR2.m);
          t.row(4, 2, 24, BR2.hi);
          t.rect(3, 5, 23, 11, CRM.m); // the white face
          t.row(5, 3, 23, CRM.l);
          t.row(11, 3, 23, CRM.d);
          t.rect(4, 6, 13, 10, used ? hex('#2c2016') : WIN); // the window
          const n = used ? AMBL : NUM;
          for (const x of [5, 10]) t.rect(x, 7, x + 2, 9, used ? hex('#4a3a26') : CARD);
          dots(t, '5,7 5,8 5,9 7,7 7,9 6,7 6,9', n);
          if (!used) dots(t, '10,7 11,7 12,7 12,8 10,9 11,9 12,9', n);
          else {
            dots(t, '10,9 11,9 12,9 12,8', n);
            t.row(7, 9, 13, NUM); // a card falling
            t.row(6, 10, 12, hex('#8a8474'));
          }
          t.row(8, 5, 6, used ? hex('#4a3a26') : CARD);
          t.rect(8, 7, 8, 7, used ? AMB : hex('#6e6a5e'));
          t.rect(8, 9, 8, 9, used ? AMB : hex('#6e6a5e'));
          for (let y = 6; y <= 10; y += 2) t.row(y, 15, 22, CRM.dd); // the grille
          for (let y = 7; y <= 9; y += 2) t.row(y, 15, 22, CRM.d);
          t.rect(4, 12, 6, 12, BK.m);
          t.rect(20, 12, 22, 12, BK.m);
        });
      },
      s(c, used) {
        sub(c, 18, 15, used ? 6 : 0, c.h - 15, (t) => {
          t.rect(7, 2, 11, 3, CRM.l);
          t.row(2, 7, 11, CRM.hi);
          t.poly([[5, 4], [15, 4], [15, 12], [2, 12]], BR2.m);
          t.row(4, 5, 15, BR2.hi);
          t.col(15, 5, 12, BR2.d);
          t.row(12, 2, 15, BR2.dd);
          t.line(4, 5, 2, 11, CRM.l); // the sloping face, edge on
          t.line(5, 5, 3, 11, used ? AMB : CRM.d);
          dots(t, '8,7 11,7 13,9 9,10 12,6', BR2.d); // grain printed on the plastic
          dots(t, '7,8 10,9', BR2.l);
          t.rect(16, 9, 16, 10, BK.m);
        });
      },
      after(c, view, used) {
        if (!used) return;
        const dy = c.h - 15;
        if (view === 'used') {
          sound(c, 34, dy + 8, 1, SND, 2);
          sound(c, 4, dy + 8, -1, SND, 2);
          dots(c, '12,1 14,2 16,1 18,2 26,2 28,1', SND);
        } else {
          sound(c, 4, dy + 8, -1, SND, 2);
          bow(c, 23, dy + 8, 2, 1, SND);
          dots(c, '10,1 12,2 14,1', SND);
        }
      },
    });

    const SV = { hi: hex('#e0e2e4'), l: hex('#b8bcc2'), m: hex('#9498a0'), d: hex('#6c707a') },
      LEDON = hex('#f0463a'),
      LEDOFF = hex('#6e2a26');
    const mic = (c, x, y) => {
      c.rect(x, y, x + 3, y + 6, IOB.m);
      c.col(x, y, y + 6, IOB.l);
      c.row(y, x + 1, x + 2, IOB.hi);
      c.clear(x, y);
      c.clear(x + 3, y);
      for (const j of [1, 3]) c.row(y + j, x + 1, x + 2, CH.d); // its little grille
      c.set(x + 1, y + 1, CH.m);
      c.rect(x, y + 4, x, y + 5, LEDOFF); // the key
    };
    add('cb-radio-set', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 27,
      u: [30, 27],
      su: [33, 15],
      f(c, used) {
        const dy = c.h - 15;
        sub(c, 30, 15, 0, dy, (t) => {
          t.box(2, 3, 22, 12, IOB.m);
          t.row(3, 2, 22, IOB.hi);
          t.rect(3, 4, 21, 11, SV.m); // the silver faceplate
          t.row(4, 3, 21, SV.hi);
          t.row(11, 3, 21, SV.d);
          for (const y of [6, 8, 10]) for (let x = 3; x <= 21; x += 4) t.set(x, y, SV.l);
          t.rect(4, 5, 9, 8, hex('#d8d0b4')); // the meter
          t.frame(4, 5, 9, 8, IOB.d);
          dots(t, '5,6 6,6', IOB.m);
          dots(t, '7,6 8,6', RD.m);
          if (used) dots(t, '6,7 7,6 8,6', IOB.dd);
          else dots(t, '6,7 5,6', IOB.dd);
          art(t, 11, 5, ['.###.', '#o###', '#####', '####d', '.#dd.'], { '#': IOB.m, o: SV.hi, d: IOB.dd }); // the channel dial
          for (const y of [5, 8]) {
            t.rect(18, y, 19, y + 1, IOB.m);
            t.set(18, y, IOB.hi);
          }
          t.set(5, 10, used ? LEDON : LEDOFF);
          t.set(4, 10, used ? hex('#ffb4a4') : LEDOFF);
          dots(t, '7,10 9,10 14,10 16,10', IOB.d);
          t.rect(4, 12, 6, 12, BK.d);
          t.rect(18, 12, 20, 12, BK.d);
          t.set(23, 5, CH.d); // the hook
          if (!used) {
            mic(t, 24, 4);
            dots(t, '25,11 24,12 26,12 23,12 27,11', IOB.l); // the coiled cord
          }
        });
        if (used) {
          mic(c, 22, 3); // the mic held up
          for (let y = 10; y <= dy + 5; y++) c.set(24 + (y % 2 ? 1 : -1) + (y > 13 ? -1 : 0), y, IOB.l);
          c.set(24, 10, IOB.l);
        }
      },
      s(c, used) {
        sub(c, 27, 15, used ? 6 : 0, 0, (t) => {
          t.box(4, 4, 22, 12, IOB.m);
          t.row(4, 4, 22, IOB.hi);
          t.col(4, 5, 11, SV.m); // the faceplate, edge on
          t.col(5, 5, 11, IOB.d);
          t.rect(2, 6, 3, 7, IOB.m); // knobs
          t.rect(2, 9, 3, 10, IOB.m);
          t.set(2, 6, IOB.hi);
          t.set(2, 9, IOB.hi);
          for (let x = 9; x <= 17; x += 2) t.col(x, 6, 8, IOB.dd); // vents
          t.rect(11, 2, 15, 3, CH.d); // the bracket
          t.row(2, 11, 15, CH.m);
          dots(t, '7,10 20,10', SV.m);
          t.rect(6, 12, 8, 12, BK.d);
          t.rect(18, 12, 20, 12, BK.d);
          dots(t, '23,10 24,11 23,12 24,12', IOB.l); // the cord trailing
          if (used) t.set(3, 8, LEDON);
        });
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          bow(c, 19, 6, 2, -1, SND);
          bow(c, 16, 6, 3, -1, SND);
          bow(c, 13, 6, 4, -1, SND);
        } else halo(c, 6, 8, 3, 3, LEDON);
      },
    });
  }

  /* ---------- a player, a telephone, a chime and a fly killer ---------- */
  {
    const MT = { hi: hex('#d4d8dc'), l: hex('#b0b4bc'), m: hex('#8e929c'), d: hex('#6a6e7a'), dd: hex('#484a56') },
      BL = { hi: hex('#7e9ece'), l: hex('#567aae'), m: hex('#3e5c8a'), d: hex('#2c4468'), dd: hex('#1e2e4a') },
      FO = { hi: hex('#f0b46a'), l: hex('#dc9448'), m: hex('#c07632'), d: hex('#945628'), dd: hex('#6a3c1e') },
      TAPE = hex('#5a3a28'),
      REEL = hex('#dcd8c8');
    const player = (c, x, used) => {
      for (const [i, col] of [[2, IOB.l], [5, IOB.l], [8, hex('#d07a2a')]]) c.rect(x + i, used && i === 8 ? 5 : 4, x + i + 1, 5, col); // the keys on top
      c.rect(x + 12, 4, x + 13, 5, CH.m); // the socket
      c.box(x, 6, x + 15, 25, BL.m);
      c.row(6, x, x + 15, BL.hi);
      c.rect(x + 1, 8, x + 14, 20, MT.m); // the brushed metal door
      c.row(8, x + 1, x + 14, MT.hi);
      c.col(x + 1, 9, 20, MT.l);
      c.row(20, x + 1, x + 14, MT.dd);
      c.col(x + 14, 9, 20, MT.d);
      for (const y of [17, 19]) c.row(y, x + 3, x + 12, MT.l);
      c.row(18, x + 3, x + 12, MT.d);
      c.rect(x + 3, 10, x + 12, 15, hex('#1c1a22')); // the window
      c.row(10, x + 3, x + 12, IOB.dd);
      c.row(15, x + 4, x + 11, TAPE);
      c.rect(x + 4, 13, x + 4, 14, TAPE); // the tape wound on one side
      for (const rx of [x + 5, x + 9]) {
        c.rect(rx, 11, rx + 2, 13, REEL);
        c.set(rx + 1, 12, IOB.dd);
        if (used) dots(c, `${rx},11 ${rx + 2},13`, hex('#8a8678')); // turning
        else dots(c, `${rx + 1},11 ${rx + 1},13`, hex('#8a8678'));
      }
      dots(c, `${x + 12},11 ${x + 11},12`, hex('#4a4856')); // a glint on the window
      c.row(22, x + 2, x + 9, BL.l); // a moulded stripe
      c.row(23, x + 2, x + 9, BL.d);
      c.rect(x + 11, 22, x + 13, 23, used ? hex('#f0463a') : hex('#6e2a26'));
      c.rect(x + 15, 12, x + 15, 15, IOB.m); // the volume wheel
      dots(c, `${x + 15},13`, IOB.hi);
    };
    const pad = (c, x0, y0, x1, y1) => {
      ball(c, x0, y0, x1, y1, FO);
      for (let y = y0 + 1; y < y1; y += 2) for (let x = x0 + 1 + ((y >> 1) % 2); x < x1; x += 2) if (c.get(x, y) === FO.m) c.set(x, y, FO.d);
    };
    add('cassette-walkman', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [56, 28],
      su: [36, 28],
      f(c, used) {
        if (!used) {
          c.row(2, 6, 21, MT.m); // the band of the headphones, lying round it
          c.row(2, 7, 13, MT.hi);
          dots(c, '5,3 4,4 22,3 23,4', MT.m);
          c.col(3, 5, 12, MT.l);
          c.col(24, 5, 12, MT.d);
          pad(c, 2, 12, 5, 20);
          pad(c, 22, 12, 25, 20);
          dots(c, '3,21 3,22 4,23 5,24', IOB.l); // the wire
          player(c, 6, false);
        } else {
          player(c, 2, true);
          for (let a = 0; a <= 40; a++) {
            const an = (a / 40) * Math.PI,
              x = Math.round(40 - Math.cos(an) * 9.5),
              y = Math.round(18 - Math.sin(an) * 13);
            c.set(x, y, a < 16 ? MT.hi : a < 30 ? MT.m : MT.d);
            c.set(x, y + 1, a < 30 ? MT.m : MT.d);
          }
          pad(c, 28, 17, 33, 25);
          pad(c, 47, 17, 52, 25);
          dots(c, '16,3 17,2 18,2 19,3 20,4 20,5 21,6 21,8 22,10 22,13 23,16 23,19 24,22 25,24 26,25 27,25', IOB.l);
        }
      },
      s(c, used) {
        c.box(5, 6, 10, 25, BL.m);
        c.row(6, 5, 10, BL.hi);
        c.col(5, 8, 20, MT.l); // the metal door, edge on
        c.col(6, 8, 20, MT.d);
        c.col(8, 7, 24, BL.d); // the seam
        for (const [y, col] of [[9, IOB.l], [12, IOB.l], [15, hex('#d07a2a')]]) c.rect(used && y === 15 ? 10 : 11, y, 11, y + 1, col); // the keys
        c.rect(7, 4, 8, 5, CH.m);
        c.rect(9, 19, 10, 22, IOB.m);
        c.set(9, 20, IOB.hi);
        if (used) {
          c.col(23, 5, 15, MT.m); // the headphones on their wire
          c.col(24, 5, 15, MT.d);
          c.rect(22, 4, 25, 4, MT.l);
          pad(c, 19, 14, 28, 25);
          c.oval(22, 18, 25, 21, FO.dd);
          dots(c, '8,3 9,2 10,2 11,3 12,5 12,8 13,12 13,16 14,20 15,23 16,25 17,25 18,25', IOB.l);
        }
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          bow(c, 54, 21, 2, 1, SND);
          bow(c, 26, 20, 2, -1, SND);
          dots(c, '36,22 37,21 37,20 38,20 42,23 43,22 43,21 44,21', SND);
        } else {
          bow(c, 31, 20, 3, 1, SND);
          bow(c, 33, 20, 4, 1, SND);
        }
      },
    });

    const G1 = { hi: hex('#e6e6e0'), l: hex('#cccbc4'), m: hex('#acaba6'), d: hex('#86868c'), dd: hex('#5e5e68') },
      G2 = { hi: hex('#9a9aa6'), l: hex('#7a7a86'), m: hex('#5e5e6a'), d: hex('#464650'), dd: hex('#30303a') },
      RING = hex('#8aa890'),
      RINGON = hex('#b0f4b8');
    const handset = (c, x, y, tilt) => {
      const t = (i) => y + (tilt ? Math.round((i - 10) * tilt) : 0);
      for (let i = 2; i <= 18; i++) {
        c.set(x + i, t(i) + 1, G1.l);
        c.set(x + i, t(i) + 2, G1.d);
      }
      for (const i0 of [0, 16]) {
        for (let i = i0; i <= i0 + 4; i++) {
          c.set(x + i, t(i), G1.l);
          c.set(x + i, t(i) + 1, G1.m);
          c.set(x + i, t(i) + 2, G1.m);
          c.set(x + i, t(i) + 3, G1.d);
        }
        c.clear(x + i0, t(i0));
        c.clear(x + i0 + 4, t(i0 + 4));
        c.set(x + i0 + 1, t(i0 + 1), G1.hi);
      }
    };
    add('telephone-trimphone', {
      res: 3,
      w: 27,
      h: 18,
      need: 'side used sideUsed',
      sw: 30,
      u: [51, 27],
      su: [42, 27],
      f(c, used) {
        const dx = used ? 12 : 0,
          dy = c.h - 18;
        sub(c, 27, 18, dx, dy, (t) => {
          t.poly([[4, 8], [22, 8], [24, 15], [2, 15]], G2.m);
          t.row(8, 4, 22, G2.l);
          t.row(15, 2, 24, G2.dd);
          t.line(4, 8, 2, 14, G2.hi);
          t.poly([[6, 9], [20, 9], [21, 14], [5, 14]], G1.m); // the pale front
          t.row(9, 6, 20, G1.l);
          t.row(14, 5, 21, G1.d);
          t.oval(9, 9, 17, 14, used ? RINGON : RING); // the dial and its ring
          t.oval(10, 10, 16, 13, G1.l);
          dots(t, '11,10 13,10 15,10 10,12 16,12 11,13 13,13 15,13', G2.d);
          t.rect(12, 11, 14, 12, G1.hi);
          t.set(14, 12, G1.m);
          dots(t, '7,12 19,12', G2.m);
          dots(t, '3,9 2,10 3,11 2,12', G1.d); // the curly cord
          t.rect(8, 7, 18, 7, G2.dd); // the cradle
        });
        if (used) handset(c, dx + 3, dy + 1, -0.12);
        else handset(c, 3, 4, 0);
      },
      s(c, used) {
        const dx = used ? 6 : 0,
          dy = c.h - 18;
        sub(c, 30, 18, dx, dy, (t) => {
          t.poly([[2, 12], [5, 10], [24, 6], [27, 8], [27, 15], [2, 15]], G2.m);
          t.row(15, 2, 27, G2.dd);
          t.col(27, 9, 14, G2.d);
          t.poly([[5, 10], [24, 6], [26, 7], [26, 9], [4, 13]], G1.m); // the sloping top
          t.line(5, 10, 24, 6, G1.hi);
          t.line(4, 13, 26, 9, G1.d);
          t.line(6, 9, 13, 8, used ? RINGON : RING); // the dial, edge on
          t.line(7, 10, 14, 9, G1.l);
          t.line(3, 13, 12, 14, G2.l);
          dots(t, '6,14 22,14', G2.dd);
          dots(t, '28,10 28,12 28,14', G1.d);
        });
        const hy = dy + (used ? 0 : 2);
        c.rect(dx + 16, hy, dx + 21, hy + 4, G1.m); // the handset, end-on
        c.row(hy, dx + 17, dx + 20, G1.hi);
        c.col(dx + 16, hy + 1, hy + 3, G1.l);
        c.row(hy + 4, dx + 17, dx + 20, G1.d);
        c.clear(dx + 16, hy);
        c.clear(dx + 21, hy);
        c.clear(dx + 16, hy + 4);
        c.clear(dx + 21, hy + 4);
        c.rect(dx + 18, hy + 2, dx + 19, hy + 2, G1.d);
        dots(c, `${dx + 22},${hy + 4} ${dx + 23},${hy + 5} ${dx + 23},${hy + 6}`, G1.d);
      },
      after(c, view, used) {
        if (!used) return;
        const dy = c.h - 18,
          r = view === 'used' ? 40 : 38,
          l = view === 'used' ? 10 : 4;
        sound(c, r, dy + 6, 1, SND, view === 'used' ? 3 : 1);
        sound(c, l, dy + 6, -1, SND, view === 'used' ? 3 : 1);
        if (view === 'used') dots(c, '15,5 17,4 20,3 31,2 34,3 36,5', SND);
        else dots(c, '20,5 22,4 29,4 31,5', SND);
      },
    });

    const BRS = { hi: hex('#f2dc92'), l: hex('#d2ac52'), m: hex('#aa8430'), d: hex('#7c5e24'), dd: hex('#56421a') },
      STR = hex('#6e6550');
    const tube = (c, x, y0, y1, lean) => {
      for (let y = y0; y <= y1; y++) {
        const xx = x + Math.round(((y - y0) * lean) / 10);
        c.set(xx, y, y === y0 ? BRS.hi : BRS.l);
        c.set(xx + 1, y, y === y1 ? BRS.d : BRS.m);
        c.set(xx + 2, y, y === y1 ? BRS.dd : BRS.d);
        if (y === y0 + 2) c.set(xx + 1, y, BRS.dd); // the hole for the cord
        if (y > y0 + 3 && y < y1 - 2 && y % 5 === 0) c.set(xx, y, BRS.hi);
      }
    };
    add('doorbell-chime-box', {
      res: 3,
      w: 24,
      h: 30,
      need: 'side used sideUsed',
      sw: 15,
      u: [48, 30],
      su: [27, 30],
      f(c, used) {
        const dx = used ? 12 : 0;
        tube(c, dx + 6, 14, 27, used ? -3 : 0);
        tube(c, dx + 14, 14, 23, used ? 3 : 0);
        c.col(dx + 7, 12, 13, STR);
        c.col(dx + 15, 12, 13, STR);
        sub(c, 24, 14, dx, 0, (t) => {
          t.box(2, 2, 21, 11, CRM.m);
          t.row(2, 3, 20, CRM.hi);
          t.clear(2, 2);
          t.clear(21, 2);
          t.rect(3, 3, 20, 4, CRM.l);
          for (const y of [5, 7]) {
            t.row(y, 6, 17, CRM.dd); // the slots the sound comes out of
            t.row(y + 1, 6, 17, CRM.l);
          }
          t.row(10, 3, 20, BRS.m); // a gilt line
          t.row(10, 3, 9, BRS.l);
          dots(t, '4,6 19,6', CRM.d);
          t.row(11, 3, 20, CRM.dd);
        });
      },
      s(c, used) {
        const dx = used ? 6 : 0;
        if (used) tube(c, dx + 8, 14, 23, 2);
        else {
          c.col(dx + 8, 14, 23, BRS.d); // the far tube, just showing
          c.set(dx + 8, 23, BRS.dd);
        }
        tube(c, dx + 4, 14, 27, used ? -2 : 0);
        c.col(dx + 5, 12, 13, STR);
        if (used) c.col(dx + 9, 12, 13, STR);
        sub(c, 15, 14, dx, 0, (t) => {
          t.box(3, 2, 9, 11, CRM.m);
          t.row(2, 4, 9, CRM.hi);
          t.clear(3, 2);
          t.rect(4, 3, 9, 4, CRM.l);
          t.row(10, 4, 9, BRS.m);
          t.row(11, 4, 9, CRM.dd);
          t.rect(10, 2, 11, 11, CRM.d); // the plate it hangs on
          t.col(11, 2, 11, CRM.dd);
          dots(t, '6,6 6,8', CRM.d);
        });
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          sound(c, 12, 21, -1, SND, 3);
          sound(c, 35, 20, 1, SND, 3);
          dots(c, '22,25 23,26 24,25', SND);
        } else {
          sound(c, 5, 21, -1, SND, 2);
          sound(c, 21, 20, 1, SND, 2);
        }
      },
    });

    const ZG = { hi: hex('#c6c8cc'), l: hex('#9c9ea6'), m: hex('#7a7c86'), d: hex('#5a5c66'), dd: hex('#3c3e48') },
      ZBG = hex('#22202c'),
      TB = { l: hex('#6872aa'), m: hex('#4c5486'), d: hex('#363c64') },
      TBON = { l: hex('#f2eeff'), m: hex('#b0a4ff'), d: hex('#7c6ce4') },
      TRAY = hex('#d0ccbc'),
      DEAD = hex('#2a2420');
    const zapper = (t, x1, used, turned) => {
      const cx = (3 + x1) >> 1,
        tb = used ? TBON : TB,
        hw = turned ? 1 : 2;
      dots(t, `${cx - 1},3 ${cx + 1},3 ${cx},2`, CH.d); // a ring to hang it by
      t.box(3, 4, x1, 6, ZG.m);
      t.row(4, 3, x1, ZG.hi);
      t.rect(3, 7, x1, 19, ZBG);
      if (used) {
        t.rect(cx - hw - 2, 7, cx + hw + 2, 19, hex('#2e2a56'));
        t.rect(cx - hw - 1, 7, cx + hw + 1, 19, hex('#463e86'));
      }
      t.rect(cx - hw, 8, cx + hw, 18, tb.m); // the tube
      t.col(cx - hw, 8, 18, tb.d);
      t.col(cx + hw, 8, 18, tb.d);
      t.col(cx, 8, 18, tb.l);
      t.rect(cx - hw, 7, cx + hw, 7, ZG.d);
      t.rect(cx - hw, 19, cx + hw, 19, ZG.d);
      for (let x = 3; x <= x1; x += 2) t.col(x, 7, 19, x === 3 ? ZG.hi : x >= x1 - 1 ? ZG.d : used && Math.abs(x - cx) < 4 ? hex('#b8b4e0') : ZG.l); // the wire cage
      for (const y of [10, 14, 18]) for (let x = 3; x <= x1; x++) if (t.get(x, y) === ZBG || x % 2 === 0) t.set(x, y, ZG.m);
      t.rect(2, 20, x1 + 1, 22, ZG.m); // the tray
      t.row(20, 2, x1 + 1, TRAY);
      t.row(22, 2, x1 + 1, ZG.dd);
      t.col(2, 21, 22, ZG.l);
      for (let x = 4; x <= x1 - 1; x += turned ? 3 : 2) if ((x * 5) % 7 < 4) t.set(x, 20, DEAD); // full of dead flies
      t.set(cx + 1, 20, DEAD);
      t.rect(4, 23, 5, 24, BK.m);
      t.rect(x1 - 2, 23, x1 - 1, 24, BK.m);
    };
    const spark = (c, x, y) => {
      dots(c, `${x},${y} ${x - 1},${y} ${x + 1},${y} ${x},${y - 1} ${x},${y + 1}`, hex('#ffffff'));
      dots(c, `${x - 2},${y - 2} ${x + 2},${y - 2} ${x - 2},${y + 2} ${x - 3},${y} ${x},${y - 3}`, hex('#fff2a8'));
      dots(c, `${x - 4},${y - 1} ${x - 5},${y - 1} ${x - 4},${y - 2}`, DEAD); // the fly
      dots(c, `${x - 5},${y - 3} ${x - 3},${y - 3}`, AIR);
    };
    add('bug-zapper-blue', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      sw: 15,
      u: [45, 36],
      su: [36, 36],
      f(c, used) {
        sub(c, 21, 27, used ? 12 : 0, c.h - 27, (t) => zapper(t, 17, used, false));
      },
      s(c, used) {
        sub(c, 15, 27, used ? 11 : 0, c.h - 27, (t) => zapper(t, 11, used, true));
      },
      after(c, view, used) {
        if (!used) return;
        const dy = c.h - 27,
          cx = view === 'used' ? 22 : 18;
        halo(c, cx, dy + 13, view === 'used' ? 15 : 12, 15, TBON.d);
        spark(c, view === 'used' ? 14 : 13, dy + 12);
      },
    });
  }

  return done();
};
