/* Ordinary: modern appliances, part 1 — computers and what stands on the desk with them, the boxes of the home
 * network, phones and the things of the pocket, cameras, speakers and consoles, drawn again finer than the stage's
 * pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. A screen that is on is a cold glow with
 * a paler patch or two, never anything to read; light in the air is drawn after the outline so that it stays soft. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;
  const drawn = new Set(),
    put = (slug, d) => (drawn.add(slug), add(slug, d));

  /* ---------- helpers ---------- */
  /** Many pixels at once: 'x,y x,y …'. */
  const dots = (c, s, col) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** The same, but only where nothing is drawn yet: light and haze in the air. */
  const air = (c, s, col) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      if (!c.get(x, y)) c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** A rectangle with its corners rounded off by r. */
  const rr = (c, x0, y0, x1, y1, col, r = 1) => {
    const ins = [[], [1], [2, 1], [3, 2, 1], [4, 2, 1, 1]][r];
    for (let y = y0; y <= y1; y++) c.row(y, x0 + (ins[Math.min(y - y0, y1 - y)] || 0), x1 - (ins[Math.min(y - y0, y1 - y)] || 0), col);
  };
  /** A checkerboard of light on the empty pixels of a box, where test(x, y) allows it. */
  const glow = (c, x0, y0, x1, y1, col, test) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x + y) % 2 === 0 && !c.get(x, y) && (!test || test(x, y))) c.set(x, y, col);
  };
  /** A thread of warm air rising from x, y1 up to y0, on empty pixels only. */
  const haze = (c, x, y1, y0, col) => {
    for (let y = y1, i = 0; y >= y0; y--, i++) if (i % 3 !== 2 && !c.get(x + [0, 1, 1, 0, -1, -1][i % 6], y)) c.set(x + [0, 1, 1, 0, -1, -1][i % 6], y, col);
  };
  /** A slanted bar from x0, y0 to x1, y1: one line per colour, each a pixel further right. */
  const slant = (c, x0, y0, x1, y1, cols) => cols.forEach((col, i) => c.line(x0 + i, y0, x1 + i, y1, col));

  const BK = { hi: hex('#74727e'), l: hex('#53515d'), m: hex('#3a3842'), d: hex('#2a2830'), dd: hex('#1a181f') }, // black plastic, lifted enough to read
    WH = { hi: hex('#e6e2d6'), l: hex('#d4d0c2'), m: hex('#bcb8aa'), d: hex('#9a968a'), dd: hex('#77746a') }, // white plastic, a little yellowed
    AL = { hi: hex('#c6c9cc'), l: hex('#aaadb2'), m: hex('#8e9197'), d: hex('#6c6f76'), dd: hex('#4e5058') }, // aluminium
    GY = { hi: hex('#a4a5aa'), l: hex('#8a8b90'), m: hex('#707176'), d: hex('#55565c'), dd: hex('#3c3d44') }, // grey plastic and fabric
    SC = { off: hex('#1e2a30'), glint: hex('#3c4c54'), deep: hex('#151d22'), on: hex('#8fb7c6'), pale: hex('#c5d8d8'), dim: hex('#5f8696'), air: hex('#58798a') },
    LENS = { rim: hex('#15131a'), glass: hex('#2a3a4c'), deep: hex('#141c28'), glint: hex('#9ebcc2') },
    RED = hex('#b8443a'),
    PINK = hex('#a8527a'),
    VIO = hex('#8062a8'),
    TEAL = hex('#4a9a98'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    BLUE = hex('#5f93c4'),
    HAZE = hex('#8d8a84'),
    RAINBOW = [PINK, VIO, BLUE, TEAL, GRN, AMB];
  /** A screen: off, a dark glass with a slanting glint; on, a cold glow (draw the paler patches over it). */
  const scr = (c, x0, y0, x1, y1, on) => {
    c.rect(x0, y0, x1, y1, on ? SC.on : SC.off);
    if (on) return void c.row(y1, x0, x1, SC.dim);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const k = x - x0 + (y - y0);
        if ((k === 2 || k === 3 || k === 6) && x - x0 <= (x1 - x0) * 0.6) c.set(x, y, SC.glint);
      }
  };
  /** A round lens in the box x0..x1, y0..y1: a dark rim, blue-black glass, a glint (bigger when it catches the light). */
  const lens = (c, x0, y0, x1, y1, lit) => {
    c.oval(x0, y0, x1, y1, LENS.rim);
    c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, LENS.glass);
    if (x1 - x0 >= 5) c.oval(x0 + 2, y0 + 2, x1 - 2, y1 - 2, LENS.deep);
    c.set(x0 + 2, y0 + 2, LENS.glint);
    if (lit) dots(c, `${x0 + 3},${y0 + 2} ${x0 + 2},${y0 + 3} ${x1 - 2},${y1 - 2}`, lit === true ? C.white : lit);
  };

  /* ---------- computers and what stands on the desk with them ---------- */
  put('laptop-gaming-rgb', {
    res: 3,
    w: 36,
    h: 24,
    need: 'side used sideUsed',
    u: [36, 30],
    su: [36, 30],
    f(c, used) {
      const o = c.h - 24,
        back = used ? [lite(RED), VIO] : [mix(RED, 0.5), mix(RED, 0.5)];
      rr(c, 5, o + 2, 30, o + 14, BK.m, 1); // the lid
      c.row(o + 2, 6, 29, BK.l);
      c.col(5, o + 3, o + 13, BK.l);
      c.row(o + 14, 6, 29, BK.d);
      scr(c, 7, o + 4, 28, o + 12, used);
      dots(c, `17,${o + 3} 18,${o + 3}`, BK.dd); // the camera
      dots(c, `17,${o + 13} 18,${o + 13}`, used ? RED : mix(RED, 0.6)); // a badge
      c.row(o + 15, 4, 31, BK.dd); // the hinge
      c.row(o + 15, 7, 11, BK.d);
      c.row(o + 15, 24, 28, BK.d);
      for (const x of [2, 31]) {
        c.rect(x, o + 14, x + 2, o + 15, BK.l); // the angular vents at the back corners
        c.row(o + 15, x, x + 2, BK.dd);
      }
      c.clear(2, o + 14);
      c.clear(33, o + 14);
      for (let j = 0; j < 4; j++) {
        const y = o + 16 + j,
          x0 = [4, 3, 3, 2][j];
        c.row(y, x0, 35 - x0, BK.m); // the deck, wider towards us
        if (j < 3) for (let x = 6; x <= 29; x++) c.set(x, y, (x + j) % 3 ? (used ? BK.d : BK.dd) : back[(x + j * 3) % 12 < 5 ? 1 : 0]); // keys over their light
      }
      c.row(o + 19, 14, 21, BK.l); // the touch pad
      c.row(o + 20, 2, 33, BK.d); // the thick front edge and its glow
      c.row(o + 21, 3, 32, BK.dd);
      c.row(o + 20, 6, 29, used ? RED : mix(RED, 0.6));
      if (used) dots(c, `9,${o + 20} 10,${o + 20} 11,${o + 20} 20,${o + 20} 21,${o + 20} 27,${o + 20}`, VIO);
      c.row(o + 21, 8, 27, mix(RED, used ? 0.6 : 0.4));
      if (!used) return;
      c.rect(7, o + 4, 28, o + 5, hex('#566690')); // a dim game: a dusk sky, a low sun, dark ground
      c.rect(7, o + 6, 28, o + 8, hex('#6f7fa6'));
      c.row(o + 9, 7, 28, hex('#9aa6c0'));
      c.rect(7, o + 10, 28, o + 12, hex('#3d4c58'));
      c.poly([[7, o + 9], [10, o + 8], [13, o + 9], [15, o + 10], [7, o + 10]], hex('#3d4c58')); // a hill
      c.rect(21, o + 7, 23, o + 8, hex('#d2a47c'));
      c.row(o + 7, 21, 23, hex('#e4c49a'));
      c.row(o + 9, 19, 25, hex('#c9b6a8'));
      c.rect(16, o + 6, 17, o + 9, hex('#2c3844')); // a tower against the sun
      c.set(16, o + 5, hex('#2c3844'));
      dots(c, `12,${o + 11} 13,${o + 12} 20,${o + 11} 24,${o + 12}`, hex('#2c3844'));
      c.row(o + 5, 8, 11, hex('#b8443a')); // a bar of life left
      c.set(11, o + 5, hex('#3d4c58'));
      dots(c, `26,${o + 5} 27,${o + 5} 27,${o + 6}`, hex('#9aa6c0'));
    },
    s(c, used) {
      const o = c.h - 24;
      c.rect(3, o + 17, 28, o + 21, BK.m); // the thick deck, its front at the left
      c.row(o + 17, 4, 28, BK.l);
      c.row(o + 20, 3, 28, BK.d);
      c.row(o + 21, 4, 28, BK.dd);
      c.clear(3, o + 17);
      c.clear(3, o + 21);
      for (let x = 7; x <= 23; x++) c.set(x, o + 16, x % 3 ? BK.d : used ? lite(RED) : mix(RED, 0.5)); // the keys, light between them
      c.col(3, o + 18, o + 20, used ? RED : mix(RED, 0.6)); // the glow along the front edge
      c.col(4, o + 18, o + 20, BK.d);
      c.row(o + 19, 8, 10, BK.dd); // sockets
      c.set(13, o + 19, BK.dd);
      c.set(15, o + 19, BK.hi);
      for (const x of [19, 21, 23, 25]) c.col(x, o + 18, o + 20, BK.dd); // a grille in the flank
      c.rect(29, o + 17, 31, o + 21, BK.d); // vents along the back
      c.row(o + 17, 29, 30, BK.l);
      c.row(o + 19, 29, 31, BK.dd);
      c.row(o + 21, 29, 31, BK.dd);
      c.clear(31, o + 17);
      c.row(o + 16, 25, 28, BK.dd); // the hinge
      slant(c, 26, o + 15, 31, o + 3, [used ? SC.on : SC.off, BK.m, BK.l]); // the lid, a thin wedge
      c.row(o + 2, 31, 33, BK.l);
      dots(c, `31,${o + 8} 32,${o + 6}`, BK.hi); // scuffs
      if (used) dots(c, `27,${o + 12} 28,${o + 10} 30,${o + 5}`, SC.pale);
    },
    after(c, view, used) {
      if (!used) return;
      const o = c.h - 24;
      if (view === 'used') {
        haze(c, 3, o + 11, 1, HAZE); // heat off the vents
        haze(c, 32, o + 11, 2, HAZE);
      } else {
        glow(c, 14, o + 3, 30, o + 15, SC.air, (x, y) => {
          const sx = 26 + Math.round(((o + 15 - y) * 5) / 12);
          return x < sx && sx - x <= 3 + (y - o - 3) * 0.7 && (sx - x < 5 || (x + 2 * y) % 4 === 0);
        });
        haze(c, 34, o + 15, o + 3, HAZE);
      }
    },
  });

  {
    const STK = { y: AMB, Y: hex('#dcc070'), p: hex('#c890a0'), P: PINK, k: hex('#3a3040'), w: hex('#d8d4c8'), W: hex('#aaa69a'), t: TEAL, T: hex('#35706f'), r: RED, b: BLUE };
    put('laptop-sticker-covered', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      u: [30, 24],
      f(c, used) {
        const b = c.h - 3;
        if (!used) {
          /* half open towards us: the back of the lid and what is stuck on it */
          rr(c, 3, 3, 24, 15, AL.m, 1);
          c.row(3, 4, 23, AL.hi);
          c.row(4, 4, 23, AL.l);
          c.col(3, 4, 14, AL.l);
          c.row(15, 4, 23, AL.d);
          c.col(24, 4, 14, AL.d);
          art(c, 5, 4, ['..y..', 'yYYyy', '.yYy.', '.y.y.'], STK); // a star
          art(c, 11, 5, ['p....p', 'pp..pp', 'pppppp', 'pkppkp', 'ppPPpp', '.pppp.'], STK); // a cat
          art(c, 18, 8, ['.www.', 'wwwww', 'wkwkw', 'wwwwW', '.wkW.', '.w.W.'], STK); // a skull
          art(c, 5, 10, ['tttttW', 'tTTTtt', 'tttttt'], STK); // a label, one corner peeling
          art(c, 13, 12, ['.r.', 'rrr', '.r.'], STK);
          art(c, 19, 4, ['bb', 'bb'], STK);
          c.set(8, 14, STK.Y);
          c.set(9, 14, STK.Y);
          dots(c, '23,4 22,5 23,6 21,6 22,7 24,5', AL.dd); // the cracked corner
          c.clear(24, 4);
          c.row(16, 2, 25, AL.l); // the base under it
          c.row(17, 2, 25, AL.m);
          c.row(b, 3, 24, AL.d);
          c.row(16, 12, 15, AL.dd); // the thumb scoop
        } else {
          rr(c, 3, 2, 24, 15, AL.m, 1); // open and on
          c.row(2, 4, 23, AL.hi);
          c.col(3, 3, 14, AL.l);
          c.rect(4, 3, 23, 14, BK.d);
          scr(c, 5, 4, 22, 13, true);
          c.rect(6, 5, 13, 10, SC.pale); // pale windows
          c.row(5, 6, 13, C.white);
          c.rect(15, 5, 21, 7, hex('#a9c8d2'));
          dots(c, '7,7 8,7 9,7 11,7 7,9 8,9 10,9 11,9 12,9 15,9 16,9 18,9 19,9 15,11 16,11 17,11 20,11 6,12 7,12 9,12', SC.dim);
          c.row(15, 4, 23, AL.dd);
          for (let j = 0; j < 5; j++) {
            const y = 16 + j,
              x0 = [3, 3, 2, 2, 2][j];
            c.row(y, x0, 27 - x0, j ? AL.m : AL.l); // the keys, the screen's light on them
            if (j < 3) for (let x = 5; x <= 22; x++) if ((x + j) % 3) c.set(x, y, j === 0 ? blend(BK.m, SC.on, 0.45) : j === 1 ? blend(BK.m, SC.on, 0.2) : BK.m);
          }
          c.row(19, 10, 16, AL.l); // the touch pad
          c.row(20, 10, 16, AL.l);
          c.row(b, 2, 25, AL.d);
          c.set(22, b, lite(GRN)); // the notification light
        }
        dots(c, `26,${b - 1} 27,${b} 26,${b}`, WH.l); // a phone cable trailing off
        c.set(27, b - 1, WH.d);
      },
      s(c, used) {
        c.row(17, 5, 22, AL.l); // in profile: the thin base
        c.row(18, 5, 22, AL.d);
        c.row(17, 5, 6, AL.hi);
        if (used) for (let x = 9; x <= 20; x += 2) c.set(x, 16, SC.dim);
        slant(c, 21, 16, 26, 4, [used ? SC.on : SC.off, AL.m]); // the tilted lid
        dots(c, '27,5 27,6', AMB); // the stickers, edge on
        dots(c, '26,8 26,9', STK.p);
        dots(c, '25,10', STK.w);
        dots(c, '24,12 24,13', TEAL);
        c.set(27, 4, AL.dd); // the cracked corner
        c.set(22, 17, AL.dd);
        dots(c, '4,18 3,18 2,18', WH.l); // the cable
        c.set(4, 17, WH.d);
      },
      after(c, view) {
        if (view === 'sideUsed') glow(c, 9, 5, 25, 15, SC.air, (x, y) => 21 + Math.round(((16 - y) * 5) / 12) - x > 0 && 21 + Math.round(((16 - y) * 5) / 12) - x <= 2 + (y - 5) * 0.8);
      },
    });
  }

  {
    const CREAM = [hex('#d8d0b4'), hex('#a8a088')],
      GREY = [hex('#8e8f96'), hex('#606168')],
      ORANGE = [hex('#d08a3c'), hex('#9a5f28')];
    put('mechanical-keyboard-rgb', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      f(c, used) {
        rr(c, 2, 2, 30, 12, BK.m, 1); // the long side: the case
        c.row(2, 3, 29, BK.l);
        c.row(11, 2, 30, BK.d);
        c.row(12, 3, 29, BK.dd);
        c.rect(3, 3, 29, 10, BK.dd); // the plate under the caps
        if (used) for (let y = 3; y <= 10; y++) for (let x = 3; x <= 29; x++) c.set(x, y, RAINBOW[Math.floor((x + y * 2) / 5) % 6]); // a ripple of light
        const cap = (x0, x1, y, col, down) => {
          c.row(y + (down ? 1 : 0), x0, x1, down ? col[1] : col[0]);
          if (!down) c.row(y + 1, x0, x1, col[1]);
        };
        for (let j = 0; j < 3; j++) {
          const y = 3 + j * 3 - (j === 2 ? 0 : 0);
          let x = 3;
          for (let i = 0; x <= 28; i++) {
            const wide = (i === 0 && j === 1) || (j === 2 && i === 3) ? (j === 2 ? 9 : 3) : 2,
              x1 = Math.min(29, x + wide - 1),
              edge = i === 0 || x1 >= 27 || (j === 2 && i < 3);
            cap(x, x1, y, j === 0 && i === 0 ? ORANGE : edge ? GREY : CREAM, used && ((j === 0 && (i === 4 || i === 7)) || (j === 1 && i === 3)));
            x = x1 + 2;
          }
        }
        c.set(14, 5, hex('#b89a5a')); // a crumb between the keys
        dots(c, '31,4 32,4 33,5 32,6 33,7 32,8 33,9 32,10 33,11 32,12 33,12', GY.d); // the coiled cable
        dots(c, '33,5 33,7 33,9 33,11', GY.l);
      },
      s(c, used) {
        c.poly([[2, 12], [2, 10], [11, 8], [11, 12]], BK.m); // turned a quarter: a low wedge
        c.row(12, 2, 11, BK.dd);
        c.line(2, 10, 11, 8, BK.l);
        for (let i = 0; i < 3; i++) {
          const x = 2 + i * 3,
            y = 8 - i,
            col = i === 2 ? GREY : CREAM;
          c.rect(x, y, x + 2, y + 1, col[1]); // the stepped rows of caps
          c.row(y, x, x + 1, col[0]);
          if (used) c.row(y + 2, x, x + 2, RAINBOW[i * 2]);
        }
        dots(c, '12,10 12,11 12,12', GY.d); // the cable
      },
      after(c, view, used) {
        if (used && view === 'sideUsed') air(c, '0,7 0,5 3,4 6,3 9,2 12,3 13,6 5,1', hex('#7a6a98'));
      },
    });
  }

  put('webcam-clip', {
    res: 4,
    w: 24,
    h: 20,
    need: 'side used sideUsed',
    sw: 20,
    f(c, used) {
      rr(c, 2, 2, 21, 11, BK.m, 3); // a little pill
      c.row(2, 5, 18, BK.l);
      c.row(3, 4, 8, BK.l);
      c.row(11, 5, 18, BK.dd);
      c.row(10, 4, 19, BK.d);
      lens(c, 8, 3, 15, 10, used);
      c.rect(16, 5, 18, 8, BK.l); // the cover, slid aside
      c.col(16, 5, 8, BK.d);
      c.col(18, 5, 8, BK.d);
      c.set(17, 6, BK.hi);
      c.set(5, 6, used ? C.white : BK.dd); // the tiny light
      if (used) dots(c, '4,6 6,6 5,5 5,7', hex('#9aa6a8'));
      dots(c, '4,9 5,9', BK.dd);
      c.rect(10, 12, 13, 13, BK.d); // the neck
      rr(c, 6, 14, 17, 17, BK.m, 1); // the clip's lip over the monitor's edge
      c.row(14, 7, 16, BK.l);
      c.row(17, 7, 16, BK.dd);
      c.row(16, 8, 15, BK.d);
    },
    s(c, used) {
      rr(c, 6, 2, 13, 11, BK.m, 2); // turned a quarter: the lens looks left
      c.row(2, 8, 11, BK.l);
      c.row(11, 8, 11, BK.dd);
      c.col(13, 4, 9, BK.d);
      c.rect(3, 4, 5, 9, BK.d); // the barrel
      c.row(4, 3, 5, BK.l);
      c.col(2, 5, 8, LENS.glass);
      c.set(2, 5, used ? C.white : LENS.glint);
      c.col(6, 4, 9, BK.dd);
      c.set(8, 4, used ? C.white : BK.dd); // the light
      dots(c, '14,6 15,7 16,8 17,9 17,10 17,11', BK.l); // the lead
      c.rect(8, 12, 11, 13, BK.d); // the hinge
      c.rect(5, 12, 7, 17, BK.m); // the lip in front of the monitor's edge
      c.col(5, 12, 17, BK.l);
      c.poly([[11, 12], [13, 12], [17, 17], [15, 17]], BK.m); // the foot folded over behind
      c.line(13, 12, 17, 17, BK.d);
      c.row(17, 14, 17, BK.dd);
    },
    after(c, view, used) {
      if (used && view === 'sideUsed') air(c, '8,0 6,1 10,1 4,2', hex('#9aa6a8'));
    },
  });

  {
    const MAT = hex('#474551'),
      WORN = hex('#5e5c69'),
      PEN = [hex('#9a9ba2'), hex('#6c6d75'), hex('#4a4b54')];
    put('graphics-tablet-pen', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 27,
      u: [30, 24],
      su: [27, 24],
      f(c, used) {
        const o = c.h - 18;
        for (let j = 0; j < 6; j++) {
          const y = o + 8 + j,
            x0 = [5, 4, 4, 3, 3, 2][j];
          c.row(y, x0, 29 - x0, BK.m); // the long side: the slab lying flat, seen at a tilt
          if (j > 0 && j < 5) c.row(y, x0 + 4, 27 - x0, MAT); // the matte drawing area
        }
        c.row(o + 8, 5, 24, BK.l);
        c.rect(12, o + 10, 19, o + 11, WORN); // worn shiny in the middle
        c.row(o + 12, 13, 17, WORN);
        c.row(o + 9, 14, 18, WORN);
        dots(c, `5,${o + 9} 5,${o + 11} 4,${o + 12}`, BK.hi); // the shortcut buttons
        dots(c, `5,${o + 10} 4,${o + 11}`, BK.dd);
        c.row(o + 14, 2, 27, BK.d); // the front edge
        c.row(o + 15, 3, 26, BK.dd);
        c.set(25, o + 9, used ? lite(BLUE) : BK.dd); // the light at the corner
        if (!used) {
          c.line(10, o + 12, 23, o + 6, PEN[0]); // the pen resting on it
          c.line(10, o + 13, 23, o + 7, PEN[2]);
          dots(c, `9,${o + 13} 8,${o + 13}`, BK.dd);
          dots(c, `16,${o + 9} 17,${o + 9}`, BK.hi);
          dots(c, `24,${o + 6} 24,${o + 5}`, PEN[1]);
        } else {
          dots(c, `8,${o + 12} 9,${o + 11} 10,${o + 11} 11,${o + 10} 12,${o + 11} 13,${o + 12}`, SC.dim); // the stroke just drawn
          slant(c, 13, o + 11, 19, o - 3, [PEN[0], PEN[1], PEN[2]]); // the pen pressed to the surface
          c.set(13, o + 12, BK.dd);
          dots(c, `15,${o + 8} 16,${o + 6}`, BK.hi);
          dots(c, `19,${o - 4} 20,${o - 4} 21,${o - 4}`, PEN[1]);
        }
      },
      s(c, used) {
        const o = c.h - 18;
        c.row(o + 13, 3, 19, BK.l); // turned a quarter: a thin slab
        c.row(o + 14, 2, 20, BK.m);
        c.row(o + 15, 2, 20, BK.dd);
        dots(c, `5,${o + 14} 7,${o + 14}`, BK.hi);
        c.set(2, o + 14, used ? lite(BLUE) : BK.d);
        c.poly([[21, o + 15], [22, o + 10], [24, o + 10], [24, o + 15]], BK.m); // the pen holder
        c.rect(21, o + 14, 24, o + 15, BK.d);
        c.row(o + 10, 22, 24, BK.l);
        c.row(o + 15, 21, 24, BK.dd);
        if (!used) {
          c.rect(22, o + 3, 23, o + 9, PEN[0]); // the pen standing in it
          c.col(23, o + 3, o + 9, PEN[2]);
          c.set(22, o + 2, PEN[1]);
          c.set(22, o + 6, BK.hi);
        } else {
          c.row(o + 10, 22, 23, BK.dd); // the holder empty
          slant(c, 9, o + 12, 14, o - 2, [PEN[0], PEN[1], PEN[2]]); // the pen held to the slab
          c.set(9, o + 12, BK.dd);
          dots(c, `15,${o - 3} 16,${o - 3}`, PEN[1]);
        }
      },
      after(c, view, used) {
        if (!used) return;
        const o = c.h - 18;
        if (view === 'used') air(c, `27,${o + 7} 28,${o + 9} 26,${o + 6}`, hex('#4a6c94'));
        else air(c, `0,${o + 13} 1,${o + 11} 0,${o + 15}`, hex('#4a6c94'));
      },
    });
  }

  /*STUBS*/
  const STUBS = [
    ['laptop-gaming-rgb', 3, 36, 24, 36, 24, [36, 30], [36, 30]],
    ['laptop-sticker-covered', 3, 30, 21, 30, 21, [30, 24], [30, 21]],
    ['mechanical-keyboard-rgb', 3, 36, 15, 15, 15, [36, 15], [15, 15]],
    ['webcam-clip', 4, 24, 20, 20, 20, [24, 20], [20, 20]],
    ['graphics-tablet-pen', 3, 30, 18, 27, 18, [30, 24], [27, 24]],
    ['nas-home-server', 3, 18, 24, 21, 24, [18, 24], [30, 24]],
    ['wifi-router-antennas', 3, 33, 21, 24, 21, [33, 27], [24, 27]],
    ['mesh-wifi-node', 4, 20, 24, 20, 24, [20, 32], [20, 32]],
    ['fibre-modem-box', 3, 21, 24, 12, 24, [21, 24], [12, 24]],
    ['network-switch-cables', 3, 30, 18, 21, 18, [30, 18], [21, 18]],
    ['shredder-cross-cut', 3, 24, 33, 18, 33, [24, 42], [18, 42]],
    ['smartphone-cracked-screen', 4, 20, 28, 12, 28, [36, 36], [16, 28]],
    ['foldable-phone', 4, 20, 20, 16, 20, [20, 36], [24, 36]],
    ['e-reader', 4, 24, 28, 16, 28, [32, 36], [24, 28]],
    ['smartwatch-charging-dock', 4, 24, 24, 24, 24, [24, 24], [24, 24]],
    ['earbuds-case', 4, 20, 20, 16, 20, [20, 28], [20, 28]],
    ['power-bank-cables', 3, 30, 15, 21, 12, [48, 15], [21, 12]],
    ['wireless-charger-pad', 3, 30, 18, 21, 12, [30, 21], [21, 12]],
    ['action-camera-mount', 4, 20, 28, 20, 28, [20, 32], [20, 28]],
    ['instant-camera-retro', 4, 28, 24, 24, 24, [36, 44], [32, 28]],
    ['kids-tablet-rubber-case', 3, 24, 27, 24, 27, [30, 30], [30, 27]],
    ['digital-photo-frame', 3, 27, 24, 18, 24, [33, 30], [24, 24]],
    ['contactless-card-reader', 4, 20, 28, 20, 28, [20, 40], [20, 40]],
    ['mini-projector', 4, 24, 24, 24, 24, [32, 32], [64, 36]],
    ['smart-speaker-cylinder', 3, 15, 24, 15, 24, [15, 27], [15, 27]],
    ['smart-speaker-puck', 4, 28, 16, 28, 16, [28, 28], [28, 28]],
    ['smart-display-kitchen', 3, 24, 18, 18, 18, [30, 21], [24, 18]],
    ['games-console-tower', 3, 27, 33, 24, 33, [27, 39], [24, 39]],
    ['handheld-console-docked', 3, 30, 18, 15, 18, [36, 24], [24, 18]],
    ['streaming-mic-boom-arm', 3, 33, 36, 36, 36, [39, 36], [42, 36]],
  ];
  for (const [slug, res, w, h, sw, sh, u, su] of STUBS)
    if (!drawn.has(slug)) {
      const f = (c) => c.rect(2, 2, c.w - 3, c.h - 3, C.stone);
      add(slug, { res, w, h, sw, sh, u, su, need: 'side used sideUsed', f, s: f });
    }
  /*END STUBS*/
  return done();
};
