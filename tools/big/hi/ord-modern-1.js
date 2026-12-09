/* Ordinary: modern appliances, part 1 — computers and what stands on the desk with them, the boxes of the home
 * network, phones and the things of the pocket, cameras, speakers and consoles, drawn again finer than the stage's
 * pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. A screen that is on is a cold glow with
 * a paler patch or two, never anything to read; light in the air is drawn after the outline so that it stays soft. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;
  const put = add;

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
    OFF = hex('#35503a'), // a little light that is out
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
        back = used ? [lite(RED), VIO] : [mix(RED, 0.7), mix(RED, 0.7)];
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
      c.row(3, 7, 12, BK.l);
      c.col(7, 4, 8, BK.l);
      c.rect(3, 4, 5, 9, BK.d); // the barrel
      c.row(4, 3, 5, BK.hi);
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
    const MAT = hex('#4e4c58'),
      WORN = hex('#676573'),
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

  /* ---------- the boxes of the home network ---------- */
  {
    const led = (c, x, y, on, i) => c.set(x, y, on ? [lite(BLUE), lite(GRN), GRN, BLUE][i % 4] : OFF);
    put('nas-home-server', {
      res: 3,
      w: 18,
      h: 24,
      need: 'side used sideUsed',
      sw: 21,
      su: [30, 24],
      f(c, used) {
        rr(c, 2, 2, 15, 21, BK.m, 1); // a tall cube
        c.row(2, 3, 14, BK.l);
        c.col(2, 3, 20, BK.l);
        c.row(21, 3, 14, BK.dd);
        c.rect(4, 3, 14, 18, BK.dd); // the front panel
        for (let i = 0; i < 4; i++) {
          const y = 4 + i * 4;
          c.rect(6, y, 13, y + 2, BK.d); // four drive bays
          c.row(y, 6, 13, BK.l);
          c.row(y + 2, 6, 13, BK.dd);
          c.rect(11, y + 1, 12, y + 1, BK.hi); // the latch
          c.set(7, y + 1, BK.dd);
          c.set(8, y + 1, BK.dd);
          led(c, 4, y + 1, used && i !== 2, i);
          if (used && i % 2 === 0) c.set(9, y + 1, GY.l); // a bay ticking
        }
        c.row(19, 3, 14, BK.m);
        c.row(20, 3, 14, BK.d);
        dots(c, '4,20 5,20', used ? lite(BLUE) : GY.d); // the power button
        dots(c, '11,20 13,20', BK.hi);
      },
      s(c, used) {
        rr(c, 2, 2, 18, 21, BK.m, 1); // turned a quarter: a plain flank
        c.row(2, 3, 17, BK.l);
        c.row(21, 3, 17, BK.dd);
        c.col(4, 3, 20, BK.dd); // the edge of the front panel
        c.col(2, 3, 20, BK.d);
        c.col(3, 3, 20, BK.l);
        if (used) dots(c, '2,5 2,13', lite(BLUE)), dots(c, '2,9 2,17', lite(GRN));
        c.oval(7, 6, 16, 15, BK.d); // the fan grille
        for (let y = 7; y <= 14; y += 2) for (let x = 7; x <= 16; x++) if (c.get(x, y) === BK.d) c.set(x, y, BK.dd);
        dots(c, '11,10 12,10 11,11 12,11', BK.l);
        dots(c, '6,18 8,18 10,18 12,18 14,18 16,18', BK.dd);
        c.col(18, 3, 20, BK.d);
      },
      after(c, view) {
        if (view !== 'sideUsed') return;
        haze(c, 22, 15, 5, HAZE); // warm air from the back
        haze(c, 25, 12, 3, HAZE);
        haze(c, 27, 17, 9, HAZE);
      },
    });

    const ARC = hex('#6c9a8a'),
      antenna = (c, x, y1, y0, lean) => {
        for (let y = y1; y >= y0; y--) {
          const dx = Math.round(((y1 - y) * lean) / (y1 - y0));
          c.set(x + dx, y, BK.l);
          c.set(x + dx + 1, y, y === y0 ? BK.m : BK.d);
        }
        c.rect(x, y1 - 1, x + 1, y1, BK.hi); // the knuckle
        c.set(x + 1, y1, BK.d);
      };
    put('wifi-router-antennas', {
      res: 3,
      w: 33,
      h: 21,
      need: 'side used sideUsed',
      sw: 24,
      u: [33, 27],
      su: [24, 27],
      f(c, used) {
        const o = c.h - 21;
        dots(c, `13,${o + 12} 14,${o + 11} 15,${o + 11} 16,${o + 12} 17,${o + 11} 18,${o + 12}`, hex('#4a6a8c')); // cables behind
        dots(c, `22,${o + 12} 23,${o + 11} 24,${o + 12}`, hex('#a8924a'));
        antenna(c, 4, o + 13, o + 2, -2);
        antenna(c, 11, o + 13, o + 2, -1);
        antenna(c, 20, o + 13, o + 2, 1);
        antenna(c, 27, o + 13, o + 2, 2);
        rr(c, 2, o + 14, 30, o + 18, BK.m, 1); // a low flat box
        c.row(o + 14, 3, 29, BK.l);
        c.row(o + 17, 2, 30, BK.d);
        c.row(o + 18, 3, 29, BK.dd);
        dots(c, `7,${o + 14} 8,${o + 14} 15,${o + 14} 16,${o + 14} 17,${o + 14} 24,${o + 14}`, GY.m); // dust on top
        for (let i = 0; i < 7; i++) c.set(8 + i * 2, o + 16, used ? (i === 4 ? AMB : i % 3 === 1 ? GRN : lite(GRN)) : i === 0 ? GRN : OFF); // the row of lights
        dots(c, `25,${o + 16} 26,${o + 16} 27,${o + 16}`, BK.dd); // a grille
        c.set(5, o + 18, BK.l);
        c.set(27, o + 18, BK.l);
      },
      s(c, used) {
        const o = c.h - 21;
        dots(c, `17,${o + 15} 18,${o + 15} 19,${o + 16} 20,${o + 17} 21,${o + 18}`, hex('#4a6a8c')); // the cables at the back
        dots(c, `17,${o + 17} 18,${o + 17} 19,${o + 18} 20,${o + 18}`, hex('#a8924a'));
        dots(c, `17,${o + 16} 18,${o + 16} 19,${o + 15} 20,${o + 14} 21,${o + 15} 21,${o + 16} 21,${o + 17}`, GY.d);
        antenna(c, 12, o + 13, o + 2, 3);
        antenna(c, 6, o + 13, o + 2, -1);
        rr(c, 3, o + 14, 16, o + 18, BK.m, 1);
        c.row(o + 14, 4, 15, BK.l);
        c.row(o + 17, 3, 16, BK.d);
        c.row(o + 18, 4, 15, BK.dd);
        dots(c, `8,${o + 14} 9,${o + 14} 13,${o + 14}`, GY.m);
        c.set(3, o + 16, used ? lite(GRN) : OFF);
        for (const x of [7, 9, 11, 13]) c.set(x, o + 16, BK.dd);
      },
      after(c, view, used) {
        if (!used) return;
        const o = 6;
        if (view === 'used') {
          air(c, `1,${o + 3} 0,${o + 1} 1,${o - 1} 3,${o - 3} 5,${o - 4} 7,${o - 3} 5,${o - 1} 3,${o}`, ARC); // faint signal arcs
          air(c, `31,${o + 3} 32,${o + 1} 31,${o - 1} 29,${o - 3} 27,${o - 4} 25,${o - 3} 27,${o - 1} 29,${o}`, ARC);
          air(c, `12,${o - 2} 14,${o - 4} 16,${o - 5} 18,${o - 4} 20,${o - 2} 14,${o - 1} 16,${o - 2} 18,${o - 1}`, ARC);
        } else {
          air(c, `2,${o + 2} 2,${o} 3,${o - 2} 5,${o - 4} 7,${o - 5} 9,${o - 4} 6,${o - 1} 8,${o - 2}`, ARC);
          air(c, `13,${o - 4} 15,${o - 5} 17,${o - 4} 19,${o - 2} 20,${o} 20,${o + 2} 15,${o - 2} 17,${o - 1}`, ARC);
        }
      },
    });

    put('mesh-wifi-node', {
      res: 4,
      w: 20,
      h: 24,
      need: 'side used sideUsed',
      u: [20, 32],
      f(c, used) {
        const o = c.h - 24;
        rr(c, 4, o + 3, 15, o + 21, WH.l, 3); // a soap bar standing up
        c.rect(5, o + 5, 6, o + 18, WH.hi);
        c.rect(12, o + 5, 14, o + 19, WH.m);
        c.col(15, o + 6, o + 18, WH.d);
        c.row(o + 3, 7, 12, WH.hi);
        c.row(o + 19, 5, 14, WH.d); // the foot
        c.row(o + 20, 5, 14, WH.m);
        c.row(o + 21, 7, 12, WH.dd);
        c.row(o + 4, 8, 11, used ? C.white : WH.d); // the light on top
        if (used) c.row(o + 3, 8, 11, hex('#f4f2e8')), c.row(o + 5, 7, 12, WH.hi);
        dots(c, `9,${o + 12} 10,${o + 12}`, WH.d); // a moulded mark
      },
      after(c, view, used) {
        if (!used) return;
        air(c, '8,8 11,8 6,7 13,7 9,6 10,5 7,5 12,5 5,5 14,5 8,3 11,3 6,2 13,2 10,1', hex('#b8b6a8')); // a soft light
        air(c, '9,7 10,7 9,4 10,3', hex('#d8d6c8'));
      },
    });

    const YEL = [hex('#d4b84a'), hex('#a8903a'), hex('#7a6828')];
    put('fibre-modem-box', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 12,
      f(c, used) {
        c.col(5, 14, 21, YEL[0]); // the thin cable coming in
        c.col(6, 14, 21, YEL[2]);
        c.oval(8, 13, 18, 21, YEL[1]); // the coil of spare cable
        c.oval(9, 14, 17, 20, YEL[0]);
        for (let y = 15; y <= 19; y++) for (let x = 10; x <= 16; x++) if (((x - 13) / 3.6) ** 2 + ((y - 17) / 2.6) ** 2 <= 1) c.clear(x, y);
        dots(c, '9,16 10,19 16,15 17,18 13,20', YEL[2]);
        c.rect(12, 13, 14, 15, hex('#b0a890')); // taped up
        c.col(14, 13, 15, hex('#8c8670'));
        c.set(7, 21, YEL[1]);
        rr(c, 3, 2, 17, 12, WH.l, 1); // the little box on the wall
        c.row(2, 4, 16, WH.hi);
        c.col(3, 3, 11, WH.hi);
        c.row(12, 4, 16, WH.d);
        c.col(17, 3, 11, WH.m);
        c.rect(5, 4, 15, 6, WH.m); // the strip of lights
        c.row(4, 5, 15, WH.d);
        for (let i = 0; i < 4; i++) c.set(6 + i * 2, 5, used ? (i === 3 ? lite(RED) : lite(GRN)) : i === 0 ? GRN : WH.dd);
        for (const y of [8, 10]) c.row(y, 6, 14, WH.d); // slots
        dots(c, '4,3 16,3 4,11 16,11', GY.d); // the screws
        c.rect(4, 13, 7, 13, WH.dd); // the socket underneath
      },
      s(c, used) {
        c.col(3, 2, 13, WH.dd); // off the wall: the back plate
        c.rect(4, 2, 8, 12, WH.l); // a slim box
        c.col(4, 2, 12, WH.hi);
        c.row(2, 4, 8, WH.hi);
        c.col(8, 3, 12, WH.m);
        c.row(12, 4, 8, WH.d);
        for (let i = 0; i < 4; i++) c.set(8, 4 + i, used ? (i === 3 ? lite(RED) : lite(GRN)) : WH.dd);
        for (const y of [8, 10]) c.row(y, 5, 7, WH.d);
        c.col(5, 13, 21, YEL[0]);
        c.col(6, 13, 21, YEL[2]);
        c.rect(7, 14, 8, 20, YEL[1]); // the coil, edge on
        c.col(7, 14, 20, YEL[0]);
        dots(c, '8,16 8,18', YEL[2]);
        c.row(14, 7, 8, hex('#b0a890'));
      },
      after(c, view, used) {
        if (used && view === 'sideUsed') air(c, '11,4 11,6', hex('#6f8a5c')), air(c, '11,7', hex('#9a5a50'));
      },
    });

    const CAB = [
      [hex('#5f86b4'), hex('#3f5f88')],
      [hex('#d4b84a'), hex('#a08a34')],
      [hex('#8e9197'), hex('#5c5f66')],
    ];
    put('network-switch-cables', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      f(c, used) {
        const run = [0, 1, 0, 0, 2, 1, 0, 1], // which cable in which port
          sway = [-1, -1, 0, 1, 0, -1, 1, 1];
        for (let i = 0; i < 8; i++) {
          if (i === 3) continue; // one port empty
          const x = 4 + i * 3,
            k = CAB[run[i]];
          for (let y = 8; y <= 15; y++) {
            const dx = y < 10 ? 0 : y < 13 ? Math.round((sway[i] * (y - 9)) / 2) : sway[i] * 2 + (i % 2 ? 1 : 0); // drooping away
            c.set(x + dx, y, k[0]);
            c.set(x + dx + 1, y, k[1]);
          }
        }
        c.rect(8, 12, 15, 12, WH.l); // a cable tie round a bunch of them
        c.set(16, 11, WH.l);
        c.set(17, 10, WH.d);
        rr(c, 2, 2, 27, 9, GY.m, 1); // the long side: the metal box
        c.row(2, 3, 26, GY.hi);
        c.row(3, 2, 27, GY.l);
        c.row(9, 3, 26, GY.dd);
        c.col(2, 3, 8, GY.l);
        for (let i = 0; i < 8; i++) {
          const x = 4 + i * 3;
          c.rect(x, 6, x + 1, 8, BK.dd); // the ports
          c.set(x, 4, used ? (i % 3 === 2 ? AMB : lite(GRN)) : i === 0 ? GRN : GY.dd); // a light over each
          if (used && i % 2) c.set(x + 1, 4, GRN);
          if (i !== 3) c.rect(x, 7, x + 1, 8, CAB[run[i]][1]), c.set(x, 7, CAB[run[i]][0]);
        }
      },
      s(c, used) {
        const fan = [[4, 2, 0], [7, 5, 1], [10, 10, 2], [12, 14, 0], [14, 18, 1]];
        for (const [x0, x1, k] of fan) {
          c.line(x0, 10, x1, 15, CAB[k][0]); // the cables fanning out
          c.line(x0 + 1, 10, x1 + 1, 15, CAB[k][1]);
        }
        rr(c, 5, 2, 15, 9, GY.m, 1); // the small end
        c.row(2, 6, 14, GY.hi);
        c.row(3, 5, 15, GY.l);
        c.row(9, 6, 14, GY.dd);
        c.col(5, 3, 8, GY.l);
        for (let y = 5; y <= 7; y++) for (let x = 8; x <= 12; x += 2) c.set(x + (y % 2), y, GY.dd); // air holes
        c.set(6, 4, used ? lite(GRN) : GY.dd);
        c.set(6, 6, used ? AMB : GY.dd);
        dots(c, '14,4 14,8', GY.d);
      },
    });
  }

  /* ---------- the office ---------- */
  {
    const PAPER = [hex('#e2dccb'), hex('#c8c0aa'), hex('#a39c88')],
      WIN = hex('#262c34');
    put('shredder-cross-cut', {
      res: 3,
      w: 24,
      h: 33,
      need: 'side used sideUsed',
      sw: 18,
      u: [24, 42],
      su: [18, 42],
      f(c, used) {
        const o = c.h - 33;
        if (used) {
          c.poly([[8, o - 7], [16, o - 6], [16, o + 3], [7, o + 3]], PAPER[0]); // a letter half swallowed
          c.line(8, o - 7, 7, o + 3, PAPER[1]);
          c.line(16, o - 6, 16, o + 3, PAPER[2]);
          for (let y = o - 4; y <= o + 1; y += 2) c.row(y, 9, y % 4 ? 14 : 12, hex('#8a836e'));
          dots(c, `9,${o - 6} 10,${o - 6}`, hex('#4a6a8c'));
        }
        rr(c, 3, o + 9, 20, o + 30, GY.m, 1); // the bin
        c.col(3, o + 10, o + 29, GY.l);
        c.col(4, o + 10, o + 29, GY.l);
        c.col(20, o + 10, o + 29, GY.d);
        c.col(19, o + 10, o + 29, GY.d);
        c.row(o + 29, 4, 19, GY.d);
        c.row(o + 30, 4, 19, GY.dd);
        c.rect(7, o + 13, 16, o + 25, GY.dd); // its window
        c.rect(8, o + 14, 15, o + 24, WIN);
        c.poly([[8, o + 24], [8, o + 20], [10, o + 18], [12, o + 19], [14, o + 17], [15, o + 19], [15, o + 24]], PAPER[1]); // the heap of confetti
        c.speckle(8, o + 17, 15, o + 24, PAPER[0], 3, 3);
        c.speckle(8, o + 18, 15, o + 24, PAPER[2], 5, 9);
        dots(c, `9,${o + 16} 13,${o + 15}`, PAPER[1]);
        if (used) dots(c, `9,${o + 14} 12,${o + 15} 14,${o + 14} 10,${o + 16} 14,${o + 16} 11,${o + 14}`, PAPER[0]); // falling
        dots(c, `8,${o + 14} 9,${o + 14} 8,${o + 15}`, hex('#4a545e')); // a glint on the window
        c.row(o + 27, 9, 14, GY.d); // a grip
        rr(c, 2, o + 2, 21, o + 8, BK.m, 1); // the black head
        c.row(o + 2, 3, 20, BK.l);
        c.row(o + 3, 2, 21, BK.l);
        c.row(o + 8, 3, 20, BK.dd);
        c.row(o + 3, 5, 18, BK.dd); // the slot on top
        if (used) c.row(o + 3, 8, 15, PAPER[1]);
        c.rect(16, o + 5, 19, o + 6, BK.d); // the switch
        c.rect(used ? 18 : 16, o + 5, used ? 19 : 17, o + 6, BK.hi);
        c.set(5, o + 6, used ? lite(GRN) : OFF);
        c.set(7, o + 6, BK.dd);
        dots(c, `10,${o + 6} 11,${o + 6} 12,${o + 6}`, BK.d);
      },
      s(c, used) {
        const o = c.h - 33;
        if (used) {
          dots(c, `8,${o - 7} 8,${o - 6} 9,${o - 5} 9,${o - 4} 9,${o - 3} 8,${o - 2} 8,${o - 1} 8,${o} 8,${o + 1} 8,${o + 2}`, PAPER[0]); // paper going in, edge on
          dots(c, `9,${o - 7} 9,${o - 6} 10,${o - 5} 10,${o - 4} 10,${o - 3} 9,${o - 2} 9,${o - 1} 9,${o} 9,${o + 1} 9,${o + 2}`, PAPER[2]);
        }
        rr(c, 3, o + 9, 14, o + 30, GY.m, 1); // a narrow bin
        c.col(3, o + 10, o + 29, GY.l);
        c.col(4, o + 10, o + 29, GY.l);
        c.col(14, o + 10, o + 29, GY.d);
        c.row(o + 30, 4, 13, GY.dd);
        c.row(o + 29, 4, 13, GY.d);
        c.rect(7, o + 12, 11, o + 13, GY.dd); // a hand hold
        c.row(o + 14, 7, 11, GY.l);
        for (const y of [o + 20, o + 22, o + 24]) c.row(y, 7, 11, GY.d);
        rr(c, 2, o + 2, 15, o + 8, BK.m, 1);
        c.row(o + 2, 3, 14, BK.l);
        c.row(o + 3, 2, 15, BK.l);
        c.row(o + 8, 3, 14, BK.dd);
        c.row(o + 3, 7, 10, BK.dd);
        c.set(4, o + 6, used ? lite(GRN) : OFF);
        dots(c, `12,${o + 6} 13,${o + 6} 14,${o + 5}`, BK.d); // the lead
      },
    });
  }

  /* ---------- phones and the things of the pocket ---------- */
  {
    const CRACK = hex('#75858c'),
      /** A spiderweb crack from x, y, in col. */
      web = (c, x, y, col) => {
        c.line(x, y, x - 6, y - 5, col);
        c.line(x, y, x + 3, y - 6, col);
        c.line(x, y, x + 3, y + 5, col);
        c.line(x, y, x - 5, y + 6, col);
        c.line(x, y, x - 2, y + 13, col);
        c.line(x - 3, y - 2, x - 3, y + 3, col);
        c.line(x - 3, y - 3, x + 1, y - 3, col);
        c.line(x + 2, y - 3, x + 2, y + 2, col);
        c.line(x - 3, y + 3, x + 1, y + 3, col);
      };
    put('smartphone-cracked-screen', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      sw: 12,
      u: [36, 36],
      su: [16, 28],
      f(c, used) {
        const X = (c.w - 20) / 2,
          o = c.h - 28;
        rr(c, X + 4, o + 2, X + 15, o + 25, BK.m, 2); // the worn case
        c.row(o + 2, X + 6, X + 13, BK.l);
        c.col(X + 4, o + 4, o + 23, BK.l);
        c.row(o + 25, X + 6, X + 12, BK.dd);
        scr(c, X + 5, o + 4, X + 14, o + 23, used);
        c.row(o + 3, X + 8, X + 11, BK.dd); // the earpiece
        if (used) {
          c.rect(X + 6, o + 6, X + 13, o + 9, SC.pale); // a message, or a call
          c.row(o + 7, X + 7, X + 10, SC.dim);
          c.rect(X + 6, o + 12, X + 9, o + 16, hex('#a9c8d2')); // the light broken in shards
          c.rect(X + 11, o + 17, X + 13, o + 22, hex('#a9c8d2'));
          c.rect(X + 7, o + 19, X + 8, o + 20, lite(GRN));
          c.rect(X + 11, o + 19, X + 12, o + 20, lite(RED));
        }
        web(c, X + 11, o + 10, used ? SC.deep : CRACK);
        c.set(X + 11, o + 10, used ? C.white : SC.pale);
        if (!used) dots(c, `${X + 10},${o + 9} ${X + 12},${o + 11}`, SC.glint);
        c.clear(X + 14, o + 25); // the bent corner
        c.clear(X + 15, o + 24);
        c.clear(X + 13, o + 25);
        dots(c, `${X + 14},${o + 24} ${X + 15},${o + 23} ${X + 5},${o + 3} ${X + 5},${o + 24}`, BK.hi);
      },
      s(c, used) {
        const X = c.w - 12;
        c.rect(X + 4, 2, X + 7, 25, BK.m); // a thin edge
        c.col(X + 4, 3, 24, used ? SC.on : SC.off);
        c.col(X + 5, 2, 25, BK.l);
        c.col(X + 7, 2, 25, BK.d);
        c.rect(X + 6, 7, X + 6, 9, BK.hi); // the buttons
        c.rect(X + 6, 12, X + 6, 16, BK.hi);
        c.col(X + 8, 3, 6, BK.d); // the lens bump
        c.set(X + 6, 24, BK.dd);
        c.clear(X + 7, 25);
        c.clear(X + 7, 24);
        if (used) dots(c, `${X + 4},6 ${X + 4},7 ${X + 4},14`, SC.pale);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') return void glow(c, 1, 3, 5, 24, SC.air, (x, y) => x > 3 || (y % 5 < 3 && x > 1) || y % 9 === 4);
        air(c, '8,12 6,11 4,10 2,9 7,16 5,16 3,17 8,24 6,26 4,27 8,30 9,7 8,5 14,7 13,5 12,3 21,7 22,5 23,3 26,8 28,6', SC.air); // shards of light
        air(c, '27,13 29,12 31,11 33,10 27,19 29,19 31,20 33,20 27,27 29,29 31,30 27,23 17,7 17,5', SC.air);
        air(c, '9,10 9,14 9,20 9,27 26,11 26,16 26,22 26,29 12,8 16,8 20,8 24,8', SC.dim);
      },
    });

    const LIL = { hi: hex('#cdbfdc'), l: hex('#ab9cc2'), m: hex('#8d7ea8'), d: hex('#6a5c86'), dd: hex('#4b4063') };
    put('foldable-phone', {
      res: 4,
      w: 20,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      u: [20, 36],
      su: [24, 36],
      f(c, used) {
        if (!used) {
          rr(c, 3, 4, 16, 17, LIL.m, 2); // the shut clam, brushed metal
          c.rect(4, 4, 15, 5, LIL.d); // the hinge along the top
          c.row(4, 5, 14, LIL.l);
          c.row(6, 3, 16, LIL.dd);
          c.row(7, 4, 15, LIL.hi);
          for (const y of [9, 12, 14]) c.row(y, 4, 15, LIL.l); // the brushing
          c.row(16, 4, 15, LIL.d);
          c.row(17, 5, 14, LIL.dd);
          c.col(3, 7, 15, LIL.l);
          c.oval(5, 8, 10, 13, LIL.dd); // the little round outer screen
          c.oval(6, 9, 9, 12, SC.off);
          dots(c, '7,9 6,10', SC.glint);
          c.rect(12, 9, 13, 10, LENS.rim); // the lenses
          c.rect(12, 12, 13, 13, LENS.rim);
          dots(c, '12,9 12,12', LENS.glass);
          c.set(14, 15, LIL.hi);
          return;
        }
        rr(c, 4, 2, 15, 33, LIL.m, 2); // unfolded tall
        c.col(4, 4, 31, LIL.l);
        c.row(2, 6, 13, LIL.hi);
        c.row(33, 6, 13, LIL.dd);
        scr(c, 5, 3, 14, 32, true);
        c.rect(6, 5, 13, 9, SC.pale);
        c.row(5, 6, 13, C.white);
        dots(c, '7,7 8,7 9,7 11,7', SC.dim);
        c.rect(6, 11, 9, 14, hex('#a9c8d2'));
        c.rect(11, 11, 13, 14, hex('#a9c8d2'));
        c.rect(6, 22, 13, 25, hex('#a9c8d2'));
        dots(c, '7,20 8,20 10,20 11,20 12,20 7,28 8,28 9,28 11,28 7,30 8,30', SC.dim);
        c.row(17, 5, 14, SC.pale); // the crease running across
        c.row(18, 5, 14, SC.dim);
        dots(c, '4,17 4,18 15,17 15,18', LIL.dd);
        c.set(10, 3, SC.deep);
      },
      s(c, used) {
        if (!used) {
          rr(c, 5, 4, 10, 17, LIL.m, 1); // the thick folded edge
          c.rect(5, 4, 10, 6, LIL.d); // the hinge
          c.row(4, 6, 9, LIL.l);
          c.row(5, 5, 10, LIL.hi);
          c.row(7, 5, 10, LIL.dd);
          c.col(5, 8, 16, LIL.l);
          c.col(6, 8, 16, LIL.hi);
          c.col(8, 8, 17, LIL.dd); // where the halves meet
          c.col(10, 8, 16, LIL.d);
          c.row(17, 6, 9, LIL.dd);
          c.col(11, 10, 12, LIL.l); // a button
          return;
        }
        c.line(13, 2, 12, 17, LIL.m); // open, bent a little at the crease
        c.line(14, 2, 13, 17, LIL.d);
        c.line(12, 2, 11, 17, SC.on);
        c.col(11, 18, 33, SC.on);
        c.col(12, 18, 33, LIL.m);
        c.col(13, 18, 33, LIL.d);
        dots(c, '12,17 13,17 12,18 13,18', LIL.dd);
        dots(c, '11,6 11,7 11,23 11,24 12,10', SC.pale);
        c.col(14, 22, 24, LIL.l);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') glow(c, 3, 3, 9, 32, SC.air, (x, y) => x > 6 || (x > 4 && y % 6 < 3) || y % 11 === 5);
        else air(c, '1,6 1,10 1,22 1,26 18,6 18,10 18,22 18,26 0,8 19,24', SC.air);
      },
    });

    const COV = { l: hex('#b87064'), m: hex('#9a544c'), d: hex('#763c38'), dd: hex('#552a2a') },
      EP = { l: hex('#c4c4b6'), m: hex('#b0b0a4'), d: hex('#8c8c82'), warm: hex('#e2d8bc'), warmD: hex('#b4a88c') },
      BEZ = { l: hex('#5e5c66'), m: hex('#46444e'), d: hex('#32303a') };
    put('e-reader', {
      res: 4,
      w: 24,
      h: 28,
      need: 'side used sideUsed',
      sw: 16,
      u: [32, 36],
      su: [24, 28],
      f(c, used) {
        const X = (c.w - 24) / 2,
          o = c.h - 28,
          r = rnd(7);
        rr(c, X + 2, o + 2, X + 8, o + 25, COV.m, 1); // the fabric cover, folded back behind
        c.col(X + 2, o + 3, o + 24, COV.l);
        c.col(X + 4, o + 3, o + 24, COV.d);
        dots(c, `${X + 3},${o + 6} ${X + 3},${o + 13} ${X + 3},${o + 19}`, COV.l);
        rr(c, X + 5, o + 2, X + 21, o + 25, BEZ.m, 1);
        c.row(o + 2, X + 6, X + 20, BEZ.l);
        c.col(X + 5, o + 3, o + 24, BEZ.l);
        c.row(o + 25, X + 6, X + 20, BEZ.d);
        c.rect(X + 7, o + 4, X + 19, o + 21, used ? EP.warm : EP.m); // the paper-like screen
        if (!used) c.row(o + 4, X + 7, X + 19, EP.d), c.col(X + 7, o + 4, o + 21, EP.d);
        for (let y = o + 6; y <= o + 19; y += 2) {
          const turning = used && y > o + 11;
          for (let x = X + 8; x <= X + 18 - Math.floor(r() * 3); ) {
            const n = 1 + Math.floor(r() * 3);
            for (let i = 0; i < n && x <= X + 18; i++, x++) c.set(x, y, turning ? hex('#c9bea2') : used ? EP.warmD : EP.d); // unreadable grey lines
            x++;
          }
        }
        if (used) {
          c.row(o + 12, X + 7, X + 19, hex('#f0e8d0')); // a page turning: the new one wiping down
          c.row(o + 11, X + 7, X + 19, EP.warmD);
        } else dots(c, `${X + 14},${o + 9} ${X + 15},${o + 10} ${X + 16},${o + 11}`, EP.l); // a little scratch
        c.rect(X + 12, o + 23, X + 14, o + 23, BEZ.d);
        c.set(X + 13, o + 23, BEZ.l);
      },
      s(c, used) {
        const X = c.w - 16;
        c.rect(X + 5, 2, X + 6, 25, BEZ.m); // a thin edge
        c.col(X + 4, 3, 24, used ? EP.warm : EP.d);
        c.col(X + 5, 2, 25, BEZ.l);
        c.rect(X + 7, 2, X + 9, 25, COV.m); // the cover folded back
        c.col(X + 7, 2, 25, COV.dd);
        c.col(X + 8, 3, 24, COV.l);
        c.col(X + 9, 2, 25, COV.d);
        c.rect(X + 5, 24, X + 9, 25, COV.d); // its spine, round the foot
        c.row(25, X + 5, X + 9, COV.dd);
        c.set(X + 6, 12, BEZ.d);
      },
      after(c, view, used) {
        if (!used) return;
        const WARM = hex('#9a8f76');
        if (view === 'sideUsed') return void glow(c, 2, 3, 11, 24, WARM, (x, y) => x > 9 || (x > 6 && (x + 2 * y) % 4 === 0) || (x > 3 && y % 8 === 3));
        glow(c, 3, 6, 28, 34, WARM, (x, y) => (x < 7 || x > 27 || y < 10) && ((x + 2 * y) % 4 === 0 || (x > 5 && x < 28 && y > 7)));
        air(c, '1,14 1,22 1,30 30,14 30,22 30,30 9,4 15,3 21,4', WARM);
      },
    });

    put('smartwatch-charging-dock', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      f(c, used) {
        rr(c, 8, 2, 15, 7, BK.m, 1); // the strap curling up and back
        c.col(8, 3, 7, BK.l);
        c.row(2, 9, 14, BK.l);
        dots(c, '11,3 11,5 12,4', BK.dd);
        c.rect(10, 2, 13, 2, AL.l); // the buckle
        c.rect(8, 16, 15, 17, BK.d);
        c.oval(3, 15, 20, 21, WH.l); // the round white puck
        c.row(15, 8, 15, WH.hi);
        c.row(16, 5, 18, WH.hi);
        c.row(20, 5, 18, WH.d);
        c.row(21, 8, 15, WH.dd);
        rr(c, 6, 6, 17, 16, BK.l, 2); // the square watch
        c.row(6, 8, 15, BK.hi);
        c.col(6, 8, 14, BK.hi);
        c.row(16, 8, 15, BK.d);
        c.rect(7, 7, 16, 15, used ? SC.deep : SC.off);
        c.rect(18, 9, 18, 11, BK.hi); // the crown
        if (!used) {
          dots(c, '9,8 8,9 10,8 8,10 12,8 8,12 11,8 8,11', hex('#56686f'));
          c.row(15, 7, 16, SC.deep);
          c.col(16, 7, 15, SC.deep);
        } else {
          art(c, 8, 8, ['.gggggg.', 'g......g', 'g.pp.p.g', 'g.pp.p.g', 'g......d', '.d.....d', '..ddggg.'], { g: lite(GRN), d: hex('#35503a'), p: SC.pale }); // a ring filling, a time shape
        }
        dots(c, '21,19 21,20 20,21 21,21', WH.d); // the lead
      },
      s(c, used) {
        c.oval(5, 3, 20, 17, BK.m); // turned a quarter: the strap's loop
        for (let y = 5; y <= 15; y++) for (let x = 7; x <= 18; x++) if (((x - 12.5) / 6) ** 2 + ((y - 10) / 5.6) ** 2 <= 1) c.clear(x, y);
        dots(c, '8,4 9,3 10,3 11,3 6,6 5,8', BK.l);
        dots(c, '17,15 18,14 19,12 14,16 15,16', BK.dd);
        dots(c, '12,3 14,3 16,4', BK.dd); // the holes
        c.rect(19, 8, 20, 10, AL.l); // the buckle
        c.set(20, 9, AL.d);
        c.rect(3, 6, 6, 14, BK.l); // the watch, its face to the left
        c.col(6, 6, 14, BK.d);
        c.col(3, 7, 13, used ? lite(GRN) : SC.off);
        c.col(4, 6, 14, BK.hi);
        if (used) dots(c, '3,9 3,10', SC.pale);
        c.rect(5, 5, 5, 5, BK.hi);
        rr(c, 6, 18, 19, 21, WH.l, 1); // the puck under it
        c.row(18, 7, 18, WH.hi);
        c.row(21, 7, 18, WH.dd);
        c.row(20, 6, 19, WH.d);
        dots(c, '20,20 21,21 20,21', WH.d);
      },
      after(c, view, used) {
        if (used && view === 'sideUsed') air(c, '0,8 0,11 0,13 1,6 1,15', hex('#5c7a50'));
      },
    });

    const GRUB = hex('#a39c84');
    put('earbuds-case', {
      res: 4,
      w: 20,
      h: 20,
      need: 'side used sideUsed',
      sw: 16,
      u: [20, 28],
      su: [20, 28],
      f(c, used) {
        const o = c.h - 20;
        if (used) {
          rr(c, 4, o - 4, 15, o + 6, WH.m, 3); // the lid flipped up, its inside to us
          rr(c, 6, o - 2, 13, o + 5, WH.d, 2); // hollow
          c.row(o - 2, 8, 11, WH.dd);
          c.row(o - 4, 7, 12, WH.hi);
          c.col(4, o - 1, o + 4, WH.l);
          c.rect(8, o + 6, 11, o + 7, AL.d); // the hinge
        }
        rr(c, 4, o + 5, 15, o + 17, WH.l, 3); // the pebble
        if (used) c.clearRect(4, o + 5, 15, o + 7), c.row(o + 8, 4, 15, hex('#55524a'));
        c.rect(5, o + 9, 6, o + 14, WH.hi);
        if (!used) c.row(o + 5, 7, 12, WH.hi), c.row(o + 6, 5, 9, WH.hi);
        c.col(15, o + 9, o + 14, WH.d);
        c.rect(12, o + 10, 14, o + 15, WH.m);
        if (!used) c.row(o + 9, 4, 15, WH.d); // where the lid meets
        c.row(o + 16, 5, 14, WH.d);
        c.row(o + 17, 7, 12, GRUB); // a grubby edge
        dots(c, `5,${o + 15} 6,${o + 16} 8,${o + 16} 13,${o + 16} 4,${o + 10}`, GRUB);
        c.set(10, o + 12, used ? lite(GRN) : WH.dd); // the tiny light
        c.set(9, o + 12, used ? lite(GRN) : WH.d);
        if (used) {
          for (const x of [6, 11]) {
            rr(c, x, o + 5, x + 2, o + 8, WH.hi, 1); // two buds nestled inside
            c.set(x + 1, o + 5, WH.hi);
            c.set(x + 1, o + 6, GY.d);
            c.row(o + 8, x, x + 2, WH.m);
          }
        }
      },
      s(c, used) {
        const o = c.h - 20;
        if (used) {
          c.poly([[9, o + 8], [11, o - 3], [14, o - 4], [16, o - 2], [13, o + 8]], WH.m); // the lid tipped back
          c.line(9, o + 8, 11, o - 3, WH.d);
          c.line(10, o + 7, 12, o - 2, WH.dd);
          c.line(16, o - 2, 13, o + 8, WH.d);
          dots(c, `12,${o - 4} 13,${o - 4}`, WH.hi);
          rr(c, 6, o + 5, 8, o + 8, WH.hi, 1); // a bud showing
          c.set(7, o + 6, GY.d);
        }
        rr(c, 4, o + 5, 11, o + 17, WH.l, 2); // the same pebble, thinner
        if (used) c.clearRect(4, o + 5, 8, o + 7), c.clearRect(9, o + 5, 11, o + 5), c.row(o + 8, 4, 10, hex('#55524a'));
        c.col(5, o + 9, o + 14, WH.hi);
        if (!used) c.row(o + 5, 6, 9, WH.hi), c.row(o + 9, 4, 11, WH.d);
        c.rect(9, o + 10, 10, o + 15, WH.m);
        c.col(11, o + 8, o + 15, WH.d);
        c.row(o + 16, 5, 10, WH.d);
        c.row(o + 17, 6, 9, GRUB);
        dots(c, `5,${o + 15} 4,${o + 11}`, GRUB);
        c.rect(11, o + 8, 12, o + 10, AL.d); // the hinge
        c.set(4, o + 12, used ? lite(GRN) : WH.dd);
      },
    });

    put('power-bank-cables', {
      res: 3,
      w: 30,
      h: 15,
      need: 'side used sideUsed',
      sw: 21,
      sh: 12,
      u: [48, 15],
      f(c, used) {
        rr(c, 2, 4, 21, 12, GY.m, 1); // the flat slab
        c.row(4, 3, 20, GY.hi);
        c.row(5, 2, 21, GY.l);
        c.col(2, 5, 11, GY.l);
        c.row(11, 2, 21, GY.d);
        c.row(12, 3, 20, GY.dd);
        for (let i = 0; i < 4; i++) c.set(5 + i * 2, 8, used ? (i < 3 ? lite(BLUE) : hex('#44586c')) : GY.dd); // its four dots
        c.rect(15, 7, 18, 9, GY.d); // the button
        c.row(7, 15, 18, GY.l);
        dots(c, '3,5 20,5 3,11 4,11 20,10 12,10', GY.hi); // scuffed at the corners
        dots(c, '19,11 13,10', GY.d);
        c.rect(22, 7, 23, 8, WH.d); // the plug
        if (!used) {
          dots(c, '24,7 25,6 26,6 27,7 27,8 27,9 26,10 25,11 24,12 25,12 26,12 27,12', WH.l); // the cable curling off
          dots(c, '24,8 26,11', WH.d);
          return;
        }
        dots(c, '24,8 25,9 26,10 27,11 28,12 29,12 30,12 31,11 32,10 33,10', WH.l); // the cable running to a phone
        rr(c, 34, 6, 45, 12, BK.m, 1); // ...lying flat, its screen lit
        c.row(12, 35, 44, BK.dd);
        scr(c, 35, 7, 44, 10, true);
        c.rect(38, 8, 41, 9, SC.pale);
        dots(c, '39,8 40,9', lite(GRN));
        c.row(11, 35, 44, BK.d);
      },
      s(c, used) {
        rr(c, 3, 5, 17, 9, GY.m, 1); // a thin edge
        c.row(5, 4, 16, GY.hi);
        c.row(9, 4, 16, GY.dd);
        c.row(8, 3, 17, GY.d);
        c.rect(5, 7, 7, 7, BK.dd); // the ports
        c.rect(10, 7, 11, 7, BK.dd);
        c.rect(13, 7, 14, 7, BK.dd);
        c.set(6, 7, AL.l);
        for (let i = 0; i < 4; i++) c.set(5 + i * 3, 5, used ? (i < 3 ? lite(BLUE) : hex('#44586c')) : GY.d);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') air(c, '5,2 8,2 11,2 6,1', hex('#4a6c94'));
        else air(c, '33,6 33,4 36,3 39,3 42,3 45,4 46,7 46,10', SC.air);
      },
    });

    const BACK = { l: hex('#7c8090'), m: hex('#626676'), d: hex('#484c5a'), dd: hex('#343744') };
    put('wireless-charger-pad', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 21,
      sh: 12,
      u: [30, 21],
      f(c, used) {
        const o = c.h - 18;
        c.oval(2, o + 7, 24, o + 15, BK.d); // the round fabric pad, lying flat
        c.oval(2, o + 5, 24, o + 14, BK.m);
        for (let y = o + 6; y <= o + 13; y++) for (let x = 3; x <= 23; x++) if ((x + y * 2) % 4 === 0 && c.get(x, y) === BK.m) c.set(x, y, BK.l); // the weave
        if (used) for (let y = o + 5; y <= o + 15; y++) for (let x = 2; x <= 24; x++) if (c.get(x, y) && (!c.get(x - 1, y) || !c.get(x + 1, y) || !c.get(x, y + 1) || !c.get(x, y - 1))) c.set(x, y, y > o + 10 ? lite(BLUE) : BLUE); // a ring of light
        c.poly([[9, o + 7], [18, o + 7], [19, o + 11], [7, o + 11]], BACK.m); // the phone on it, face down
        c.line(9, o + 7, 7, o + 11, BACK.l);
        c.row(o + 7, 9, 18, BACK.l);
        c.row(o + 12, 7, 19, BACK.dd);
        c.rect(10, o + 8, 11, o + 9, BACK.dd); // its lenses
        c.set(10, o + 8, LENS.glint);
        dots(c, `14,${o + 9} 15,${o + 9}`, BACK.d);
        dots(c, `25,${o + 12} 26,${o + 13} 27,${o + 14} 27,${o + 15}`, BK.l); // the thin cable
      },
      s(c, used) {
        c.row(8, 3, 17, used ? lite(BLUE) : BK.l); // a thin disc
        c.row(9, 3, 17, BK.d);
        c.row(8, 6, 14, BK.m);
        c.rect(5, 6, 15, 7, BACK.m); // and the phone
        c.row(6, 5, 15, BACK.l);
        c.row(7, 5, 15, BACK.dd);
        c.rect(12, 5, 14, 5, BACK.d); // the lens bump, upwards
        dots(c, '18,9', BK.l);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') air(c, '0,8 1,6 0,10 19,6 20,8 20,10 3,4 17,4', hex('#4a6c94'));
        else air(c, '0,13 0,16 1,10 26,9 27,11 1,19 4,20 9,20 14,20 19,20 23,20 27,18 28,16', hex('#4a6c94'));
      },
    });
  }

  /* ---------- cameras, frames and small machines ---------- */
  {
    const CASE = hex('#7c98a0'), // a clear case, where its edge catches the light
      mount = (c, x) => {
        c.rect(x, 15, x + 3, 16, GY.l); // a bendy mount: three knuckles
        c.rect(x + 1, 17, x + 4, 18, GY.m);
        c.rect(x, 19, x + 3, 20, GY.l);
        c.rect(x + 1, 21, x + 2, 22, GY.d);
        c.row(16, x, x + 3, GY.d);
        c.row(18, x + 1, x + 4, GY.dd);
        c.row(20, x, x + 3, GY.d);
        c.set(x + 4, 15, BK.m); // the thumb screw
        c.set(x + 5, 15, BK.l);
        rr(c, x - 3, 23, x + 6, 25, GY.m, 1);
        c.row(23, x - 2, x + 5, GY.l);
        c.row(25, x - 2, x + 5, GY.dd);
      };
    put('action-camera-mount', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [20, 32],
      f(c, used) {
        const t = canvas(20, 28);
        rr(t, 3, 2, 16, 14, CASE, 1); // the clear waterproof case
        rr(t, 4, 3, 15, 13, BK.m, 1); // the little black box in it
        t.row(3, 5, 14, BK.l);
        t.row(13, 5, 14, BK.dd);
        lens(t, 4, 4, 12, 12, used);
        dots(t, '6,9 7,10 8,10', hex('#56687c')); // a scratch on the lens
        t.rect(13, 4, 15, 6, SC.off); // a tiny screen
        t.set(13, 4, SC.glint);
        t.set(14, 9, used ? lite(RED) : hex('#4a2a2c'));
        dots(t, '3,2 16,2 3,14 16,14', hex('#a8c0c4'));
        t.rect(8, 2, 11, 2, GY.l); // the catch on top
        if (used) t.rect(12, 2, 13, 2, lite(RED)); // the red light
        mount(t, 8);
        c.stamp(t, 0, c.h - 28);
      },
      s(c, used) {
        rr(c, 6, 2, 14, 14, CASE, 1); // turned a quarter: the lens looks left
        rr(c, 7, 3, 13, 13, BK.m, 1);
        c.row(3, 8, 12, BK.l);
        c.row(13, 8, 12, BK.dd);
        c.col(13, 4, 12, BK.d);
        c.rect(3, 5, 5, 11, CASE); // the lens port
        c.rect(4, 6, 5, 10, LENS.rim);
        c.col(3, 6, 10, LENS.glass);
        c.set(3, 6, used ? C.white : LENS.glint);
        c.col(6, 3, 13, hex('#a8c0c4'));
        c.rect(9, 6, 11, 7, BK.d); // a button
        c.row(6, 9, 11, BK.hi);
        dots(c, '10,10 11,10 10,11 11,11', BK.dd);
        c.rect(14, 5, 15, 9, GY.d); // the case's hinge
        c.rect(8, 2, 9, 2, used ? lite(RED) : GY.l);
        mount(c, 8);
      },
      after(c, view, used) {
        if (used && view === 'used') air(c, '12,2 13,1 10,2 15,3 12,0 9,3', hex('#8a4a44'));
      },
    });

    const PB = { hi: hex('#c8dde4'), l: hex('#a6c4d0'), m: hex('#88aabb'), d: hex('#66879b'), dd: hex('#496578') },
      PRINT = [hex('#e4e0d2'), hex('#c4c0b2'), hex('#aab2ae')];
    put('instant-camera-retro', {
      res: 4,
      w: 28,
      h: 24,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 44],
      su: [32, 28],
      f(c, used) {
        const X = used ? 4 : 0,
          o = used ? 10 : 0;
        if (used) {
          c.rect(X + 9, o + 19, X + 18, o + 31, PRINT[0]); // a pale print sliding out, not yet developed
          c.rect(X + 10, o + 21, X + 17, o + 28, PRINT[2]);
          c.row(o + 21, X + 10, X + 17, hex('#949c98'));
          c.col(X + 18, o + 20, o + 31, PRINT[1]);
          c.row(o + 31, X + 9, X + 18, PRINT[1]);
          dots(c, `${X + 11},${o + 23} ${X + 12},${o + 24}`, hex('#bcc4c0'));
        }
        rr(c, X + 3, o + 4, X + 24, o + 21, PB.m, 2); // the chunky body
        c.row(o + 4, X + 5, X + 22, PB.hi);
        c.row(o + 5, X + 4, X + 23, PB.l);
        c.col(X + 3, o + 6, o + 19, PB.l);
        c.col(X + 24, o + 6, o + 19, PB.d);
        c.row(o + 20, X + 4, X + 23, PB.d);
        c.row(o + 21, X + 5, X + 22, PB.dd);
        c.rect(X + 3, o + 16, X + 24, o + 16, PB.d); // a seam
        c.oval(X + 8, o + 5, X + 19, o + 16, WH.l); // the big lens in its pale ring
        c.oval(X + 9, o + 6, X + 18, o + 15, WH.d);
        lens(c, X + 10, o + 7, X + 17, o + 14, used);
        dots(c, `${X + 9},${o + 7} ${X + 10},${o + 6} ${X + 11},${o + 5}`, WH.hi);
        c.rect(X + 4, o + 6, X + 7, o + 8, used ? C.white : hex('#d4d8cc')); // the flash
        if (!used) c.col(X + 6, o + 6, o + 8, hex('#aeb4aa')), c.row(o + 8, X + 4, X + 7, hex('#aeb4aa'));
        c.rect(X + 21, o + 6, X + 22, o + 7, LENS.rim); // the finder
        c.set(X + 21, o + 6, LENS.glass);
        c.rect(X + 5, o + 2, X + 8, o + 3, hex('#c08a84')); // the button
        c.row(o + 2, X + 5, X + 8, hex('#d8a8a0'));
        c.row(o + 18, X + 7, X + 20, PB.dd); // the slot
        if (!used) {
          c.rect(X + 9, o + 18, X + 18, o + 21, PRINT[0]); // a white print poking from it
          c.row(o + 18, X + 9, X + 18, PRINT[1]);
          c.rect(X + 10, o + 20, X + 17, o + 21, hex('#5a5a58'));
          c.col(X + 18, o + 19, o + 21, PRINT[1]);
        } else c.row(o + 19, X + 9, X + 18, PRINT[1]);
        dots(c, `${X + 22},${o + 12} ${X + 22},${o + 13}`, PB.dd);
      },
      s(c, used) {
        const X = c.w - 24,
          o = c.h - 24;
        rr(c, X + 6, o + 4, X + 18, o + 21, PB.m, 2); // a boxy profile, the lens to the left
        c.row(o + 4, X + 8, X + 16, PB.hi);
        c.row(o + 5, X + 7, X + 17, PB.l);
        c.col(X + 6, o + 6, o + 19, PB.l);
        c.col(X + 18, o + 6, o + 19, PB.d);
        c.row(o + 21, X + 8, X + 16, PB.dd);
        c.row(o + 20, X + 7, X + 17, PB.d);
        c.row(o + 16, X + 6, X + 18, PB.d);
        c.rect(X + 3, o + 6, X + 5, o + 15, WH.l); // the lens barrel
        c.row(o + 6, X + 3, X + 5, WH.hi);
        c.row(o + 15, X + 3, X + 5, WH.d);
        c.col(X + 5, o + 7, o + 14, WH.d);
        c.col(X + 2, o + 8, o + 13, LENS.glass);
        c.set(X + 2, o + 8, used ? C.white : LENS.glint);
        c.rect(X + 9, o + 2, X + 12, o + 3, hex('#c08a84'));
        c.row(o + 2, X + 9, X + 12, hex('#d8a8a0'));
        c.rect(X + 14, o + 2, X + 16, o + 3, PB.d); // the finder's hump
        c.rect(X + 6, o + 6, X + 6, o + 8, used ? C.white : hex('#d4d8cc')); // the flash, edge on
        c.rect(X + 10, o + 9, X + 14, o + 12, PB.l); // a grip pad
        c.row(o + 12, X + 10, X + 14, PB.d);
        dots(c, `${X + 19},${o + 7} ${X + 19},${o + 8}`, GY.d); // the strap lug
        if (!used) {
          c.rect(X + 2, o + 18, X + 5, o + 18, PRINT[0]); // the print, edge on
          c.row(o + 19, X + 3, X + 5, PRINT[1]);
        } else {
          dots(c, `${X + 5},${o + 18} ${X + 4},${o + 18} ${X + 3},${o + 18} ${X + 2},${o + 18} ${X + 1},${o + 18} ${X},${o + 19} ${X - 1},${o + 19} ${X - 2},${o + 19} ${X - 3},${o + 20} ${X - 4},${o + 20} ${X - 5},${o + 21}`, PRINT[0]); // the print coming out
          dots(c, `${X + 5},${o + 19} ${X + 4},${o + 19} ${X + 3},${o + 19} ${X + 2},${o + 19} ${X + 1},${o + 19} ${X},${o + 20} ${X - 1},${o + 20} ${X - 2},${o + 20} ${X - 3},${o + 21} ${X - 4},${o + 21}`, PRINT[2]);
        }
      },
      after(c, view, used) {
        if (!used) return;
        const W = hex('#dcdccc'),
          D = hex('#a8a898');
        if (view === 'used') {
          for (let i = 2; i <= 13; i++) {
            if (i % 3 !== 1) air(c, `${9 - i},${17 - i} ${9 + i},${17 - i} ${9},${17 - i - 1}`, i < 8 ? W : D); // the flash bursting
            if (i % 2 === 0 && i < 9) air(c, `${9 - i - 1},17 ${9 - Math.round(i / 2)},${17 - i - 1} ${9 + Math.round(i / 2)},${17 - i - 1}`, D);
          }
          air(c, '5,13 13,13 9,11 7,12 11,12', W);
        } else {
          air(c, '11,10 9,9 7,8 5,7 3,6 12,7 11,5 10,3 9,1 11,12 9,13 7,14 5,15 3,16', W);
          air(c, '10,8 8,6 6,4 9,11 6,11 3,11 1,11 12,4 13,2', D);
        }
      },
    });

    const OR = { hi: hex('#eeaa64'), l: hex('#dc8a40'), m: hex('#c4702e'), d: hex('#9c5522'), dd: hex('#723c1a') };
    put('kids-tablet-rubber-case', {
      res: 3,
      w: 24,
      h: 27,
      need: 'side used sideUsed',
      u: [30, 30],
      su: [30, 27],
      f(c, used) {
        const X = (c.w - 24) / 2,
          o = c.h - 27;
        rr(c, X + 6, o + 2, X + 17, o + 9, OR.m, 2); // the handle
        c.row(o + 2, X + 8, X + 15, OR.hi);
        c.col(X + 6, o + 4, o + 8, OR.l);
        c.clearRect(X + 9, o + 5, X + 14, o + 7);
        c.row(o + 4, X + 8, X + 15, OR.d);
        rr(c, X + 2, o + 8, X + 21, o + 24, OR.m, 2); // the fat rubber case
        c.row(o + 8, X + 4, X + 19, OR.hi);
        c.row(o + 9, X + 3, X + 20, OR.l);
        c.col(X + 2, o + 10, o + 22, OR.l);
        c.col(X + 3, o + 10, o + 22, OR.l);
        c.col(X + 21, o + 10, o + 22, OR.d);
        c.row(o + 23, X + 3, X + 20, OR.d);
        c.row(o + 24, X + 4, X + 19, OR.dd);
        dots(c, `${X + 3},${o + 9} ${X + 20},${o + 9} ${X + 3},${o + 23}`, OR.hi); // the bumpers
        c.rect(X + 5, o + 11, X + 18, o + 21, OR.dd);
        scr(c, X + 6, o + 12, X + 17, o + 20, used);
        if (!used) {
          dots(c, `${X + 12},${o + 15} ${X + 13},${o + 15} ${X + 13},${o + 16} ${X + 14},${o + 17} ${X + 9},${o + 18} ${X + 10},${o + 19} ${X + 15},${o + 13}`, hex('#34444a')); // sticky smears
        } else {
          c.rect(X + 6, o + 12, X + 17, o + 17, hex('#a9cad6')); // a cartoon in pale colours
          c.rect(X + 6, o + 18, X + 17, o + 20, hex('#a8c490'));
          c.rect(X + 14, o + 13, X + 16, o + 15, hex('#e4d48a')); // a sun
          c.oval(X + 8, o + 14, X + 12, o + 19, hex('#dca0b0')); // a round pink someone
          dots(c, `${X + 9},${o + 16} ${X + 11},${o + 16}`, hex('#4a3a48'));
          c.set(X + 10, o + 18, hex('#b86a80'));
          dots(c, `${X + 7},${o + 13} ${X + 8},${o + 13} ${X + 9},${o + 13}`, C.white);
          dots(c, `${X + 15},${o + 19} ${X + 16},${o + 18}`, hex('#7ea468'));
        }
        dots(c, `${X + 19},${o + 23} ${X + 20},${o + 21} ${X + 18},${o + 24}`, OR.dd); // toothmarks on one corner
        c.clear(X + 20, o + 23);
        c.clear(X + 19, o + 24);
        c.clear(X + 21, o + 22);
      },
      s(c, used) {
        const X = c.w - 24;
        slant(c, X + 12, 24, X + 15, 12, [OR.d, OR.dd]); // the handle swung out as a stand
        slant(c, X + 16, 24, X + 15, 12, [OR.d, OR.dd]);
        c.row(24, X + 13, X + 17, OR.dd);
        slant(c, X + 4, 24, X + 9, 3, [used ? SC.on : SC.off, OR.l, OR.m, OR.m, OR.d]); // the case, a thick slab leaning back
        c.row(2, X + 10, X + 13, OR.hi);
        c.row(24, X + 4, X + 8, OR.dd);
        dots(c, `${X + 9},3 ${X + 8},7 ${X + 4},24 ${X + 5},20`, OR.l);
        dots(c, `${X + 9},11 ${X + 9},13`, OR.dd); // buttons
        if (used) dots(c, `${X + 7},10 ${X + 6},15`, SC.pale);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') glow(c, 1, 3, 13, 23, SC.air, (x, y) => 10 + Math.round(((24 - y) * 5) / 21) - x <= 3 + ((y * 7) % 5) && x < 10 + Math.round(((24 - y) * 5) / 21));
        else air(c, '2,14 1,17 2,20 1,23 2,26 27,14 28,17 27,20 28,23 27,26 4,10 25,10 0,20 29,20', SC.air);
      },
    });

    const PHOTO = { sky: hex('#a8b8b6'), far: hex('#8a9c8c'), skin: hex('#d4c4aa'), a: hex('#5a6480'), b: hex('#8c5e64'), k: hex('#b49c6c'), hair: hex('#5a4a40') };
    put('digital-photo-frame', {
      res: 3,
      w: 27,
      h: 24,
      need: 'side used sideUsed',
      sw: 18,
      u: [33, 30],
      su: [24, 24],
      f(c, used) {
        const X = (c.w - 27) / 2,
          o = c.h - 24;
        c.poly([[X + 9, o + 21], [X + 11, o + 18], [X + 15, o + 18], [X + 17, o + 21]], BK.d); // the foot of the stand
        c.row(o + 21, X + 9, X + 17, BK.dd);
        rr(c, X + 2, o + 2, X + 24, o + 19, BK.m, 1); // the black frame
        c.row(o + 2, X + 3, X + 23, BK.l);
        c.col(X + 2, o + 3, o + 18, BK.l);
        c.row(o + 19, X + 3, X + 23, BK.dd);
        dots(c, `${X + 5},${o + 2} ${X + 6},${o + 2} ${X + 11},${o + 2} ${X + 15},${o + 2} ${X + 16},${o + 2} ${X + 21},${o + 2}`, GY.l); // dust on the top edge
        c.rect(X + 4, o + 4, X + 22, o + 17, WH.l); // the white mount
        c.row(o + 4, X + 4, X + 22, WH.hi);
        c.row(o + 17, X + 4, X + 22, WH.d);
        c.col(X + 22, o + 5, o + 16, WH.m);
        c.rect(X + 6, o + 6, X + 20, o + 15, PHOTO.sky);
        const A = X + 6,
          B = o + 6;
        if (!used) {
          c.rect(A, B + 7, A + 14, B + 9, PHOTO.far); // a pale photo of a family
          c.row(B + 6, A, A + 4, PHOTO.far);
          c.rect(A + 2, B + 5, A + 5, B + 9, PHOTO.a);
          c.rect(A + 3, B + 2, A + 4, B + 4, PHOTO.skin);
          c.row(B + 2, A + 3, A + 4, PHOTO.hair);
          c.rect(A + 9, B + 5, A + 12, B + 9, PHOTO.b);
          c.rect(A + 10, B + 2, A + 11, B + 4, PHOTO.skin);
          c.rect(A + 9, B + 2, A + 12, B + 2, PHOTO.hair);
          c.set(A + 12, B + 3, PHOTO.hair);
          c.rect(A + 6, B + 7, A + 8, B + 9, PHOTO.k);
          c.rect(A + 6, B + 5, A + 7, B + 6, PHOTO.skin);
          c.row(B + 4, A + 6, A + 7, PHOTO.hair);
          dots(c, `${A},${B} ${A + 1},${B} ${A},${B + 1}`, hex('#c4d0cc')); // glass
        } else {
          c.rect(A, B, A + 14, B + 9, hex('#bcc8c4')); // the photo changing: one face fading into another
          c.oval(A + 1, B + 1, A + 8, B + 9, PHOTO.skin);
          c.rect(A + 1, B + 1, A + 8, B + 2, PHOTO.hair);
          c.col(A + 1, B + 2, B + 4, PHOTO.hair);
          dots(c, `${A + 3},${B + 5} ${A + 6},${B + 5}`, PHOTO.hair);
          c.row(B + 7, A + 4, A + 5, PHOTO.b);
          for (let y = B; y <= B + 9; y++)
            for (let x = A + 5; x <= A + 14; x++) {
              const inFace = ((x - A - 10) / 4) ** 2 + ((y - B - 5.5) / 4.6) ** 2 <= 1;
              if ((x + y) % 2 === 0 || x > A + 9) c.set(x, y, inFace ? (y < B + 3 ? hex('#8a8478') : (x === A + 8 || x === A + 12) && y === B + 5 ? PHOTO.hair : hex('#ccc2ae')) : (x + y) % 2 === 0 && x <= A + 9 ? hex('#bcc8c4') : hex('#a4b2b0'));
            }
        }
      },
      s(c, used) {
        const X = c.w - 18;
        slant(c, X + 12, 21, X + 8, 8, [BK.d, BK.dd]); // the fold-out stand
        c.row(21, X + 11, X + 14, BK.dd);
        slant(c, X + 4, 21, X + 7, 2, [used ? SC.on : WH.d, BK.l, BK.m]); // the thin frame, leaning back
        c.row(21, X + 4, X + 6, BK.dd);
        dots(c, `${X + 7},2 ${X + 8},2`, GY.l);
        dots(c, `${X + 4},21 ${X + 4},20 ${X + 7},3 ${X + 7},2`, BK.l);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') glow(c, 1, 3, 12, 20, SC.air, (x, y) => 10 + Math.round(((21 - y) * 3) / 19) - x <= 2 + ((y * 5) % 4) && x < 10 + Math.round(((21 - y) * 3) / 19));
        else air(c, '2,10 1,14 2,18 1,22 30,10 31,14 30,18 31,22 6,5 11,4 16,5 21,4 26,5 9,2 23,2', hex('#7c8c8a'));
      },
    });

    const RECEIPT = [hex('#e4e0d2'), hex('#c4c0b2'), hex('#8a877c')];
    put('contactless-card-reader', {
      res: 4,
      w: 20,
      h: 28,
      need: 'side used sideUsed',
      u: [20, 40],
      su: [20, 40],
      f(c, used) {
        const o = c.h - 28;
        if (used) {
          c.rect(7, 4, 12, o + 3, RECEIPT[0]); // a receipt curling out
          c.col(12, 4, o + 3, RECEIPT[1]);
          for (let y = 6; y <= o + 1; y += 2) c.row(y, 8, y % 3 ? 10 : 11, RECEIPT[2]);
          rr(c, 7, 2, 14, 5, RECEIPT[0], 1);
          c.row(5, 12, 14, RECEIPT[1]);
          c.set(13, 4, RECEIPT[2]);
        }
        rr(c, 5, o + 2, 14, o + 6, BK.l, 2); // the hump of the paper roll
        c.row(o + 3, 7, 12, BK.dd);
        if (!used) c.row(o + 2, 8, 11, RECEIPT[1]);
        else c.row(o + 3, 7, 12, RECEIPT[1]);
        rr(c, 4, o + 5, 15, o + 25, BK.m, 2);
        c.col(4, o + 7, o + 23, BK.l);
        c.row(o + 5, 6, 13, BK.l);
        c.col(15, o + 7, o + 23, BK.d);
        c.row(o + 25, 6, 13, BK.dd);
        c.rect(6, o + 7, 13, o + 12, BK.dd); // the little screen
        c.rect(7, o + 8, 12, o + 11, used ? hex('#a8c4a0') : hex('#34443a'));
        if (!used) dots(c, `7,${o + 8} 8,${o + 8} 7,${o + 9}`, hex('#4c5e52'));
        else dots(c, `8,${o + 10} 9,${o + 9} 9,${o + 11} 10,${o + 8} 10,${o + 10} 11,${o + 9} 11,${o + 11} 12,${o + 8}`, hex('#3a5a40')), c.set(8, o + 10, hex('#3a5a40')); // the curves of a card held near
        for (let i = 0; i < 4; i++) c.set(7 + i * 2, o + 6, used ? lite(GRN) : i ? BK.dd : OFF);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 3; i++) {
            const x = 6 + i * 3,
              y = o + 14 + j * 3,
              k = j < 3 ? GY.m : [hex('#a84a40'), hex('#b89a44'), hex('#5c8a50')][i];
            c.rect(x, y, x + 1, y + 1, k); // the rubber keys
            c.row(y + 1, x, x + 1, dark(k));
            if (j < 3) c.set(x, y, GY.l);
          }
        dots(c, `10,${o + 13} 13,${o + 16} 5,${o + 19} 12,${o + 22} 6,${o + 23}`, BK.l); // greasy fingerprints
        dots(c, `11,${o + 13} 14,${o + 17} 5,${o + 20}`, BK.hi);
      },
      s(c, used) {
        const o = c.h - 28;
        if (used) {
          dots(c, `9,${o + 2} 9,${o + 1} 9,${o} 9,${o - 1} 10,${o - 2} 10,${o - 3} 10,${o - 4} 11,${o - 5} 12,${o - 6} 13,${o - 6} 14,${o - 5} 15,${o - 4} 15,${o - 3} 14,${o - 2} 13,${o - 2}`, RECEIPT[0]); // the receipt curling over
          dots(c, `10,${o + 2} 10,${o + 1} 10,${o} 10,${o - 1} 11,${o - 2} 11,${o - 3} 11,${o - 4} 12,${o - 5} 13,${o - 5} 14,${o - 4} 14,${o - 3}`, RECEIPT[1]);
        }
        c.poly([[6, o + 25], [4, o + 8], [6, o + 3], [13, o + 2], [15, o + 6], [13, o + 25]], BK.m); // a thick wedge, its face to the left
        c.line(6, o + 25, 4, o + 8, BK.hi);
        c.line(7, o + 25, 5, o + 8, BK.l);
        c.line(4, o + 8, 6, o + 3, BK.hi);
        c.row(o + 2, 8, 13, BK.l);
        c.line(15, o + 6, 13, o + 25, BK.d);
        c.row(o + 25, 7, 13, BK.dd);
        c.oval(8, o + 4, 13, o + 9, BK.d); // the paper roll inside its hump
        c.oval(9, o + 5, 12, o + 8, BK.l);
        c.rect(10, o + 6, 11, o + 7, BK.dd);
        c.row(o + 2, 9, 11, BK.dd); // the slot
        if (!used) c.row(o + 2, 9, 10, RECEIPT[1]);
        c.set(5, o + 6, used ? lite(GRN) : OFF);
        c.col(4, o + 9, o + 12, used ? hex('#a8c4a0') : hex('#34443a'));
        dots(c, `3,${o + 14} 4,${o + 16} 4,${o + 18} 4,${o + 20} 4,${o + 22}`, GY.l); // the keys, standing proud
        c.line(9, o + 12, 10, o + 23, BK.d); // a seam
        dots(c, `12,${o + 14} 12,${o + 15}`, BK.hi);
      },
      after(c, view, used) {
        if (used && view === 'sideUsed') air(c, '1,19 1,22 0,21 2,24 1,17', hex('#5c7a50'));
      },
    });

    const BEAM = hex('#cfcfb6'),
      BEAMD = hex('#9c9c88');
    put('mini-projector', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      u: [32, 32],
      su: [64, 36],
      f(c, used) {
        const X = (c.w - 24) / 2,
          o = c.h - 24;
        c.rect(X + 10, o + 20, X + 13, o + 21, BK.l); // the tripod stub
        c.row(o + 21, X + 9, X + 14, BK.d);
        c.rect(X + 13, o + 2, X + 16, o + 3, GY.d); // the focus wheel
        dots(c, `${X + 13},${o + 2} ${X + 15},${o + 2}`, GY.l);
        rr(c, X + 4, o + 4, X + 19, o + 19, GY.m, 1); // a small grey cube
        c.row(o + 4, X + 5, X + 18, GY.hi);
        c.row(o + 5, X + 4, X + 19, GY.l);
        c.col(X + 4, o + 6, o + 18, GY.l);
        c.col(X + 19, o + 6, o + 18, GY.d);
        c.row(o + 18, X + 4, X + 19, GY.d);
        c.row(o + 19, X + 5, X + 18, GY.dd);
        c.oval(X + 5, o + 6, X + 15, o + 16, AL.l); // the lens in its ring
        c.oval(X + 6, o + 7, X + 14, o + 15, AL.d);
        lens(c, X + 7, o + 8, X + 13, o + 14, used);
        if (used) c.oval(X + 8, o + 9, X + 12, o + 13, BEAM), c.oval(X + 9, o + 10, X + 11, o + 12, C.white);
        dots(c, `${X + 6},${o + 8} ${X + 7},${o + 7} ${X + 8},${o + 6}`, AL.hi);
        c.set(X + 17, o + 7, used ? lite(GRN) : OFF);
        for (let y = o + 12; y <= o + 16; y += 2) c.row(y, X + 16, X + 18, GY.dd); // a grille
      },
      s(c, used) {
        const X = c.w - 24,
          o = c.h - 24;
        c.rect(X + 10, o + 20, X + 13, o + 21, BK.l);
        c.row(o + 21, X + 9, X + 14, BK.d);
        c.rect(X + 7, o + 2, X + 9, o + 3, GY.d);
        c.set(X + 7, o + 2, GY.l);
        rr(c, X + 5, o + 4, X + 19, o + 19, GY.m, 1); // turned a quarter: the lens looks left
        c.row(o + 4, X + 6, X + 18, GY.hi);
        c.row(o + 5, X + 5, X + 19, GY.l);
        c.col(X + 5, o + 6, o + 18, GY.l);
        c.col(X + 19, o + 6, o + 18, GY.d);
        c.row(o + 18, X + 5, X + 19, GY.d);
        c.row(o + 19, X + 6, X + 18, GY.dd);
        c.rect(X + 3, o + 8, X + 4, o + 14, AL.d); // the lens barrel
        c.row(o + 8, X + 3, X + 4, AL.l);
        c.col(X + 2, o + 9, o + 13, used ? C.white : LENS.glass);
        if (!used) c.set(X + 2, o + 9, LENS.glint);
        for (let y = o + 8; y <= o + 15; y += 2) c.row(y, X + 9, X + 16, GY.dd); // the fan grille
        for (let y = o + 9; y <= o + 15; y += 2) c.row(y, X + 9, X + 16, GY.d);
        c.set(X + 7, o + 7, used ? lite(GRN) : OFF);
        dots(c, `${X + 17},${o + 17} ${X + 15},${o + 17}`, BK.d); // sockets
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          for (let y = 0; y < 32; y++)
            for (let x = 0; x < 32; x++) {
              const d = Math.hypot(x - 14, y - 19);
              if (c.get(x, y) || d > 15) continue;
              if ((d > 9.5 && d < 10.5 && (x + y) % 2 === 0) || (d > 13.5 && d < 14.6 && (x + y) % 3 === 0) || ((x - 14 === y - 19 || x - 14 === 19 - y || x === 14 || y === 19) && d % 4 < 2)) c.set(x, y, d < 11 ? BEAM : BEAMD); // light pouring out
            }
          air(c, '4,6 25,9 6,27 23,3 2,15', C.white); // dust motes
        } else {
          for (let x = 0; x <= 41; x++) {
            const t = (41 - x) / 41,
              y0 = Math.round(23 - 1 - t * 20),
              y1 = Math.round(23 + 1 + t * 11);
            for (let y = y0; y <= y1; y++) {
              if (c.get(x, y)) continue;
              const edge = y === y0 || y === y1;
              if (t < 0.3 ? edge || (x + y) % 2 === 0 : t < 0.65 ? (edge && x % 2 === 0) || (x + 2 * y) % 4 === 0 : (edge && x % 3 === 0) || (x % 4 === 0 && (y + x / 4) % 4 === 0)) c.set(x, y, t < 0.3 ? BEAM : BEAMD); // the beam crossing the room
            }
          }
          for (const [x, y] of [[30, 21], [24, 17], [18, 24], [12, 12], [8, 26], [20, 13], [5, 18]]) c.set(x, y, C.white); // dust motes in it
        }
      },
    });
  }

  /* ---------- speakers, consoles, the microphone ---------- */
  {
    /** Woven cloth over what is drawn in the box: every fourth pixel a tone darker, in a slanting weave. */
    const weave = (c, x0, y0, x1, y1, k = 0.82) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x + 2 * y) % 4 === 0 && c.get(x, y)) c.set(x, y, mix(c.get(x, y), k));
    };
    put('smart-speaker-cylinder', {
      res: 3,
      w: 15,
      h: 24,
      need: 'side used sideUsed',
      u: [15, 27],
      f(c, used) {
        const o = c.h - 24,
          tones = [GY.m, GY.l, GY.l, GY.m, GY.m, GY.m, GY.d, GY.d, GY.dd];
        for (let x = 3; x <= 11; x++) c.col(x, o + 4, o + 21, tones[x - 3]); // the cloth cylinder
        weave(c, 3, o + 6, 11, o + 20);
        c.clear(3, o + 21);
        c.clear(11, o + 21);
        c.row(o + 21, 4, 10, BK.d); // the rubber foot
        c.row(o + 20, 3, 11, GY.dd);
        c.oval(3, o + 2, 11, o + 6, BK.m); // the dark top
        c.row(o + 3, 5, 9, BK.l);
        dots(c, `6,${o + 4} 8,${o + 4}`, BK.hi); // its buttons
        const ring = used ? lite(BLUE) : BK.dd; // the ring light round the top edge
        dots(c, `3,${o + 5} 4,${o + 6} 5,${o + 6} 6,${o + 7} 7,${o + 7} 8,${o + 7} 9,${o + 6} 10,${o + 6} 11,${o + 5}`, ring);
        if (used) dots(c, `3,${o + 4} 11,${o + 4} 4,${o + 5} 10,${o + 5}`, BLUE), dots(c, `6,${o + 7} 7,${o + 7}`, hex('#b4d4ee'));
      },
      after(c, view, used) {
        if (used) air(c, '1,3 13,3 3,1 11,1 6,0 8,1 0,6 14,6', hex('#4a6c94'));
      },
    });

    const CH = { hi: hex('#787a84'), l: hex('#5e6069'), m: hex('#4a4b54'), d: hex('#383940'), dd: hex('#28292e') },
      TL = hex('#6cc4be');
    put('smart-speaker-puck', {
      res: 4,
      w: 28,
      h: 16,
      need: 'side used sideUsed',
      u: [28, 28],
      f(c, used) {
        const o = c.h - 16;
        rr(c, 3, o + 4, 24, o + 13, CH.m, 3); // a low rounded puck of cloth
        c.rect(4, o + 7, 8, o + 11, CH.l);
        c.rect(19, o + 7, 23, o + 12, CH.d);
        c.row(o + 12, 5, 22, CH.d);
        c.row(o + 13, 6, 21, CH.dd);
        weave(c, 3, o + 7, 24, o + 12);
        c.oval(4, o + 2, 23, o + 7, CH.l); // the top
        c.row(o + 2, 9, 18, CH.hi);
        c.row(o + 7, 9, 18, CH.m);
        dots(c, `10,${o + 4} 13,${o + 4} 15,${o + 4} 18,${o + 4}`, CH.hi); // four tiny buttons
        dots(c, `10,${o + 5} 13,${o + 5} 15,${o + 5} 18,${o + 5}`, CH.d);
        if (used) {
          c.row(o + 10, 9, 18, TL); // the light bar
          c.row(o + 10, 12, 15, hex('#b4e4dc'));
          c.row(o + 9, 10, 17, hex('#3f7f7c'));
          c.row(o + 11, 10, 17, hex('#3f7f7c'));
        } else dots(c, `11,${o + 10} 13,${o + 10} 15,${o + 10} 17,${o + 10}`, CH.dd);
      },
      after(c, view, used) {
        if (!used) return;
        const S1 = hex('#5c9a94'),
          S2 = hex('#4a7470');
        air(c, '10,11 11,10 12,9 13,9 14,9 15,9 16,10 17,11', S1); // sound lines
        air(c, '7,8 8,7 9,6 11,5 13,5 15,5 17,5 19,6 20,7 21,8', S1);
        air(c, '4,5 5,4 7,2 9,1 12,1 15,1 18,1 20,2 22,4 23,5', S2);
      },
    });

    put('smart-display-kitchen', {
      res: 3,
      w: 24,
      h: 18,
      need: 'side used sideUsed',
      sw: 18,
      u: [30, 21],
      su: [24, 18],
      f(c, used) {
        const X = (c.w - 24) / 2,
          o = c.h - 18;
        rr(c, X + 4, o + 11, X + 19, o + 15, GY.m, 1); // the cloth wedge of the speaker
        c.rect(X + 5, o + 13, X + 9, o + 14, GY.l);
        c.row(o + 15, X + 5, X + 18, GY.dd);
        weave(c, X + 4, o + 13, X + 19, o + 14);
        rr(c, X + 2, o + 2, X + 21, o + 12, BK.m, 1); // the screen tilted up on it
        c.row(o + 2, X + 3, X + 20, BK.l);
        c.col(X + 2, o + 3, o + 11, BK.l);
        c.row(o + 12, X + 3, X + 20, BK.dd);
        scr(c, X + 3, o + 3, X + 20, o + 11, used);
        c.set(X + 11, o + 2, BK.dd);
        if (!used) {
          dots(c, `${X + 13},${o + 6} ${X + 14},${o + 6} ${X + 14},${o + 7} ${X + 16},${o + 8} ${X + 17},${o + 8} ${X + 16},${o + 9} ${X + 9},${o + 9} ${X + 10},${o + 10}`, hex('#6f7c7c')); // flour fingerprints
          dots(c, `${X + 13},${o + 7} ${X + 17},${o + 9}`, hex('#93a09c'));
        } else {
          c.rect(X + 4, o + 4, X + 10, o + 10, SC.pale); // a recipe in pale panels
          c.oval(X + 5, o + 5, X + 9, o + 9, hex('#c8a878'));
          dots(c, `${X + 6},${o + 6} ${X + 8},${o + 7}`, hex('#a8c490'));
          c.set(X + 7, o + 8, hex('#b86a5a'));
          c.rect(X + 12, o + 4, X + 19, o + 5, hex('#a9c8d2'));
          dots(c, `${X + 12},${o + 7} ${X + 13},${o + 7} ${X + 14},${o + 7} ${X + 12},${o + 9} ${X + 13},${o + 9}`, SC.dim);
          art(c, X + 16, o + 7, ['.aa.', 'a..a', 'a.aa', '.aa.'], { a: hex('#e0b860') }); // a timer counting
        }
      },
      s(c, used) {
        const X = c.w - 18;
        c.poly([[X + 6, 15], [X + 8, 7], [X + 10, 7], [X + 14, 15]], GY.m); // the wedge
        c.line(X + 10, 7, X + 14, 15, GY.d);
        weave(c, X + 6, 8, X + 14, 14);
        c.row(15, X + 6, X + 14, GY.dd);
        slant(c, X + 4, 13, X + 7, 2, [used ? SC.on : SC.off, BK.l, BK.m]); // the screen
        dots(c, `${X + 4},14 ${X + 5},14 ${X + 6},14`, BK.dd);
        if (used) dots(c, `${X + 5},8 ${X + 6},5`, SC.pale);
        dots(c, `${X + 15},15 ${X + 15},14`, BK.l); // the lead
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') glow(c, 1, 2, 12, 13, SC.air, (x, y) => 10 + Math.round(((13 - y) * 3) / 11) - x <= 2 + ((y * 5) % 4) && x < 10 + Math.round(((13 - y) * 3) / 11));
        else air(c, '2,7 1,10 2,13 27,7 28,10 27,13 6,3 11,2 16,3 21,2 25,3', SC.air);
      },
    });

    const LIT = hex('#b4d0ea');
    put('games-console-tower', {
      res: 3,
      w: 27,
      h: 33,
      need: 'side used sideUsed',
      sw: 24,
      u: [27, 39],
      su: [24, 39],
      f(c, used) {
        const o = c.h - 33;
        c.rect(6, o + 28, 14, o + 30, BK.m); // the stand
        c.row(o + 30, 5, 15, BK.dd);
        c.row(o + 28, 6, 14, BK.l);
        c.rect(8, o + 4, 12, o + 28, BK.m); // the black core
        c.col(8, o + 4, o + 28, used ? LIT : BK.l);
        c.col(12, o + 4, o + 28, used ? hex('#7fa4c8') : BK.d);
        c.col(10, o + 9, o + 17, BK.dd); // the slot
        c.col(11, o + 9, o + 17, BK.l);
        c.set(10, o + 21, used ? C.white : hex('#5a6a7c')); // the power light
        c.set(10, o + 24, BK.hi);
        dots(c, `9,${o + 4} 11,${o + 4} 9,${o + 6} 11,${o + 6} 10,${o + 5}`, BK.dd); // the vents
        dots(c, `10,${o + 4} 9,${o + 5}`, GY.m); // dust on them
        for (const s of [0, 1]) {
          const x = s ? 13 : 3; // a white fin either side, flaring at the top
          c.rect(x + 1, o + 4, x + 3, o + 28, WH.l);
          c.poly([[x + (s ? 1 : 0), o + 2], [x + (s ? 4 : 3), o + 2], [x + (s ? 3 : 3), o + 8], [x + 1, o + 8]], WH.l);
          c.col(s ? x + 4 : x, o + 3, o + 5, WH.l);
          c.col(x + 1, o + 6, o + 27, s ? WH.l : WH.hi);
          c.col(x + 3, o + 6, o + 27, s ? WH.d : WH.m);
          c.row(o + 28, x + 1, x + 3, WH.dd);
          c.row(o + 2, x + (s ? 1 : 0), x + (s ? 4 : 3), WH.hi);
        }
        c.row(o + 27, 5, 6, WH.d);
        rr(c, 17, o + 20, 24, o + 26, WH.l, 2); // a controller leaning against it
        c.rect(17, o + 25, 18, o + 30, WH.l);
        c.rect(23, o + 25, 24, o + 30, WH.m);
        c.row(o + 20, 19, 22, WH.hi);
        c.col(17, o + 22, o + 29, WH.hi);
        c.row(o + 30, 17, 18, WH.dd);
        c.row(o + 30, 23, 24, WH.dd);
        c.row(o + 26, 19, 22, WH.d);
        c.row(o + 21, 20, 21, GY.d); // its pad, sticks and buttons
        dots(c, `20,${o + 24} 22,${o + 24}`, GY.m);
        dots(c, `18,${o + 22} 18,${o + 23} 19,${o + 23}`, GY.d);
        dots(c, `23,${o + 22} 22,${o + 23}`, GY.l);
        c.clearRect(19, o + 27, 22, o + 30);
      },
      s(c, used) {
        const o = c.h - 33;
        c.rect(6, o + 28, 16, o + 30, BK.m);
        c.row(o + 30, 5, 17, BK.dd);
        c.row(o + 28, 6, 16, BK.l);
        c.rect(4, o + 4, 18, o + 28, BK.m); // the core showing at the edges
        c.col(4, o + 5, o + 27, used ? LIT : BK.l);
        for (let y = o + 6; y <= o + 26; y += 2) c.set(18, y, BK.dd), c.set(17, y, BK.dd); // vents down the back
        dots(c, `17,${o + 7} 18,${o + 11} 17,${o + 15}`, GY.m); // dust
        c.poly([[5, o + 3], [9, o + 2], [15, o + 2], [17, o + 4], [16, o + 28], [6, o + 28]], WH.l); // the fin, a broad white flank
        c.line(5, o + 3, 6, o + 28, WH.hi);
        c.row(o + 2, 9, 15, WH.hi);
        c.line(17, o + 4, 16, o + 28, WH.d);
        c.line(16, o + 5, 15, o + 27, WH.m);
        c.row(o + 28, 7, 15, WH.dd);
        c.line(8, o + 6, 9, o + 26, WH.m); // a moulded line
        dots(c, `12,${o + 20} 13,${o + 20}`, WH.d);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'used') {
          haze(c, 6, 6, 0, HAZE); // hot air from the vents
          haze(c, 10, 8, 1, HAZE);
          haze(c, 14, 6, 0, HAZE);
          air(c, '6,20 6,26 14,23 6,32 14,30', hex('#58798a'));
        } else {
          haze(c, 20, 14, 2, HAZE);
          haze(c, 21, 26, 15, HAZE);
          haze(c, 16, 6, 0, HAZE);
          air(c, '2,12 1,18 2,24 1,30', hex('#58798a'));
        }
      },
    });

    const JL = { l: hex('#c8a850'), m: hex('#a8883a'), d: hex('#7c6428') }, // one controller mustard, the other violet
      JR = { l: hex('#9a80b8'), m: hex('#7a6098'), d: hex('#584474') },
      pad = (c, x0, y0, x1, y1, k, right) => {
        rr(c, x0, y0, x1, y1, k.m, 1);
        c.row(y0, x0 + 1, x1 - 1, k.l);
        c.col(right ? x1 : x0, y0 + 1, y1 - 1, right ? k.d : k.l);
        c.row(y1, x0 + 1, x1 - 1, k.d);
      };
    put('handheld-console-docked', {
      res: 3,
      w: 30,
      h: 18,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 24],
      su: [24, 18],
      f(c, used) {
        if (!used) {
          c.rect(6, 2, 23, 10, BK.m); // the tablet slotted in
          c.row(2, 6, 23, BK.l);
          scr(c, 7, 3, 22, 9, false);
          pad(c, 2, 2, 5, 10, JL, false); // a little controller either side
          pad(c, 24, 2, 27, 10, JR, true);
          dots(c, '3,4 4,4 25,7 26,7', BK.d); // sticks
          dots(c, '3,7 4,8 25,4 26,5', WH.l); // buttons
          rr(c, 6, 7, 23, 15, BK.m, 1); // the dock
          c.row(7, 7, 22, BK.hi);
          c.row(8, 6, 23, BK.l);
          c.row(15, 7, 22, BK.dd);
          c.row(14, 6, 23, BK.d);
          c.set(8, 10, GRN);
          dots(c, '12,11 13,12 19,10 20,10 16,13 10,13', BK.l); // scuffs
          dots(c, '21,12 14,10', BK.hi);
          return;
        }
        rr(c, 7, 8, 28, 21, BK.m, 1); // out of the dock
        c.row(8, 8, 27, BK.l);
        c.row(21, 8, 27, BK.dd);
        pad(c, 2, 8, 7, 21, JL, false);
        pad(c, 28, 8, 33, 21, JR, true);
        c.rect(4, 11, 5, 12, BK.d);
        c.set(4, 11, BK.l);
        dots(c, '4,15 5,16 3,16 4,17', BK.d);
        c.rect(30, 15, 31, 16, BK.d);
        c.set(30, 15, BK.l);
        dots(c, '30,11 31,10 31,12 32,11', WH.l);
        c.rect(9, 10, 26, 19, hex('#8ab870')); // a bright pixel game: a meadow from above
        c.poly([[9, 16], [14, 15], [18, 12], [26, 11], [26, 13], [19, 14], [15, 17], [9, 18]], hex('#d4c08a')); // a path
        c.oval(20, 15, 25, 19, hex('#6aa0c4')); // a pond
        dots(c, '21,16 22,16', hex('#a8cce0'));
        for (const [x, y] of [[10, 11], [13, 12], [24, 10], [11, 19]]) {
          c.rect(x, y - 1, x + 1, y, hex('#3f7a48')); // trees
          c.set(x, y - 1, hex('#5c9a5c'));
        }
        c.rect(16, 13, 17, 14, hex('#e4dcc8')); // a little someone on the path
        c.row(12, 16, 17, hex('#6a4a3a'));
        dots(c, '13,18 19,10 15,11', hex('#e8cc5a')); // flowers
        dots(c, '10,14 22,13', hex('#a4cc7c'));
        c.rect(9, 10, 12, 10, hex('#3a4a40')); // a bar along the top
        dots(c, '9,10 10,10', hex('#d86a5a'));
      },
      s(c, used) {
        const X = c.w - 15;
        if (!used) {
          rr(c, 5, 2, 8, 10, JR.m, 1); // the dock seen narrow: a controller's edge above it
          c.col(5, 3, 9, JR.l);
          c.col(8, 3, 9, JR.d);
          c.rect(6, 3, 7, 4, BK.d); // its shoulder key
          c.col(7, 6, 9, BK.m); // the rail
          rr(c, 3, 7, 10, 15, BK.m, 1);
          c.row(7, 4, 9, BK.hi);
          c.row(8, 3, 10, BK.l);
          c.col(3, 9, 14, BK.l);
          c.row(15, 4, 9, BK.dd);
          c.col(10, 9, 14, BK.d);
          dots(c, '6,11 7,12 5,13', BK.l);
          dots(c, '11,13 12,14 12,15', BK.l); // the lead
          return;
        }
        slant(c, X + 9, 15, X + 7, 9, [BK.d, BK.dd]); // on its little stand
        slant(c, X + 3, 15, X + 6, 5, [SC.on, JR.l, JR.m, JR.d]); // out of the dock, the screen lit
        dots(c, `${X + 7},6 ${X + 7},5`, BK.d);
        dots(c, `${X + 4},11 ${X + 5},8`, SC.pale);
        c.row(15, X + 3, X + 6, JR.d);
      },
      after(c, view, used) {
        if (!used) return;
        if (view === 'sideUsed') glow(c, 2, 4, 14, 15, SC.air, (x, y) => 12 + Math.round(((15 - y) * 3) / 10) - x <= 2 + ((y * 5) % 4) && x < 12 + Math.round(((15 - y) * 3) / 10));
        else air(c, '9,5 13,4 17,5 21,4 25,5 11,2 18,2 24,2 15,3 5,5 30,5', SC.air);
      },
    });

    const MESH = [hex('#5a5c66'), hex('#2c2a32')],
      SND = hex('#8a8a84'),
      /** A strut of the arm: two tones side by side, the cable taped along it. */
      strut = (c, x0, y0, x1, y1) => {
        const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
        c.line(x0, y0, x1, y1, BK.l);
        c.line(x0 + (steep ? 1 : 0), y0 + (steep ? 0 : 1), x1 + (steep ? 1 : 0), y1 + (steep ? 0 : 1), BK.d);
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 3; i < n; i += 5) c.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, GY.l); // tape
      },
      knob = (c, x, y) => {
        c.rect(x, y, x + 2, y + 2, BK.m);
        c.set(x + 1, y + 1, BK.hi);
        c.row(y, x, x + 1, BK.l);
      };
    put('streaming-mic-boom-arm', {
      res: 3,
      w: 33,
      h: 36,
      need: 'side used sideUsed',
      sw: 36,
      u: [39, 36],
      su: [42, 36],
      f(c, used) {
        const X = c.w - 33;
        c.rect(X + 23, 27, X + 28, 33, BK.m); // the clamp on the desk's edge
        c.rect(X + 23, 29, X + 25, 31, null);
        c.clearRect(X + 23, 29, X + 25, 31);
        c.row(27, X + 23, X + 28, BK.l);
        c.row(33, X + 23, X + 28, BK.dd);
        c.col(X + 28, 28, 32, BK.d);
        c.rect(X + 24, 31, X + 25, 31, GY.l); // its screw
        strut(c, X + 26, 26, X + 28, 6); // the arm reaching up
        strut(c, X + 27, 5, X + 11, 3); // ...and over
        knob(c, X + 26, 4);
        knob(c, X + 25, 24);
        c.rect(X + 10, 3, X + 11, 7, BK.m); // the drop to the mount
        c.col(X + 10, 3, 7, BK.l);
        c.rect(X + 8, 20, X + 13, 25, BK.m); // the microphone hanging, below the filter
        c.col(X + 8, 20, 25, BK.l);
        c.col(X + 13, 20, 25, BK.d);
        c.row(25, X + 9, X + 12, BK.dd);
        c.set(X + 10, 23, used ? lite(RED) : hex('#4a2a2c'));
        c.set(X + 11, 23, used ? RED : hex('#4a2a2c'));
        c.oval(X + 4, 7, X + 17, 20, BK.l); // the round pop filter in front
        c.oval(X + 5, 8, X + 16, 19, MESH[1]);
        for (let y = 8; y <= 19; y++) for (let x = X + 5; x <= X + 16; x++) if ((x + y) % 2 === 0 && c.get(x, y) === MESH[1]) c.set(x, y, MESH[0]);
        c.oval(X + 8, 10, X + 13, 17, hex('#3c3a46')); // the capsule, dim behind the gauze
        for (let y = 10; y <= 17; y++) for (let x = X + 8; x <= X + 13; x++) if ((x + y) % 2 === 0 && c.get(x, y) === hex('#3c3a46')) c.set(x, y, hex('#4e4c5a'));
        dots(c, `${X + 6},9 ${X + 5},11 ${X + 7},8`, BK.hi);
        dots(c, `${X + 15},18 ${X + 16},16`, BK.d);
      },
      s(c, used) {
        const X = c.w - 36;
        c.rect(X + 25, 27, X + 30, 33, BK.m); // the clamp
        c.clearRect(X + 25, 29, X + 27, 31);
        c.row(27, X + 25, X + 30, BK.l);
        c.row(33, X + 25, X + 30, BK.dd);
        c.col(X + 30, 28, 32, BK.d);
        c.rect(X + 26, 31, X + 27, 31, GY.l);
        strut(c, X + 28, 26, X + 31, 14); // in profile: the arm's lower strut
        strut(c, X + 31, 13, X + 14, 3); // ...and the upper one
        c.line(X + 29, 22, X + 27, 10, GY.d); // a spring
        knob(c, X + 30, 12);
        knob(c, X + 27, 24);
        c.rect(X + 13, 3, X + 14, 8, BK.m); // the drop
        c.col(X + 13, 3, 8, BK.l);
        c.rect(X + 10, 8, X + 17, 9, BK.l); // the shock mount: a cradle of bands
        c.rect(X + 10, 16, X + 17, 17, BK.l);
        c.line(X + 10, 9, X + 17, 16, GY.d);
        c.line(X + 17, 9, X + 10, 16, GY.d);
        rr(c, X + 11, 6, X + 16, 23, BK.m, 1); // the microphone
        c.col(X + 11, 8, 22, BK.l);
        c.col(X + 16, 8, 22, BK.d);
        c.rect(X + 11, 6, X + 16, 11, MESH[1]); // its grille
        for (let y = 6; y <= 11; y++) for (let x = X + 11; x <= X + 16; x++) if ((x + y) % 2 === 0) c.set(x, y, MESH[0]);
        c.clear(X + 11, 6);
        c.clear(X + 16, 6);
        c.row(12, X + 11, X + 16, GY.l);
        c.row(23, X + 12, X + 15, BK.dd);
        c.set(X + 12, 19, used ? lite(RED) : hex('#4a2a2c'));
        c.set(X + 13, 19, used ? RED : hex('#4a2a2c'));
        c.col(X + 5, 7, 20, BK.l); // the pop filter, edge on
        c.col(X + 6, 7, 20, MESH[0]);
        c.col(X + 7, 8, 19, MESH[1]);
        dots(c, `${X + 7},21 ${X + 8},22 ${X + 9},22 ${X + 10},21 ${X + 6},21`, BK.l); // its gooseneck
      },
      after(c, view, used) {
        if (!used) return;
        const X = 6;
        if (view === 'used') {
          air(c, '8,9 7,11 7,13 7,15 8,17 4,7 3,10 3,13 3,16 4,19 0,9 0,13 0,17', SND); // sound lines
          air(c, `${X + 19},10 ${X + 20},13 ${X + 19},16 ${X + 10},5 ${X + 13},5`, hex('#5a5c66')); // the filter trembling
        } else {
          air(c, '8,9 7,11 7,13 7,15 8,17 4,7 3,10 3,13 3,16 4,19 0,9 0,13 0,17', SND);
          air(c, `${X + 3},5 ${X + 3},22 ${X + 9},4`, hex('#5a5c66'));
        }
      },
    });
  }

  return done();
};
