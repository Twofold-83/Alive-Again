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
        c.rect(7, 7, 16, 15, SC.deep);
        c.rect(18, 9, 18, 11, BK.hi); // the crown
        if (!used) {
          dots(c, '9,8 8,9 10,8 8,10 12,8 8,12', SC.glint);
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
          c.rect(6, o - 2, 13, o + 4, WH.d);
          c.row(o - 4, 7, 12, WH.hi);
          c.col(4, o - 1, o + 4, WH.l);
          c.rect(6, o - 2, 8, o + 1, WH.dd); // the hollows for the buds
          c.rect(11, o - 2, 13, o + 1, WH.dd);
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
        c.oval(2, o + 6, 24, o + 14, BK.m);
        for (let y = o + 7; y <= o + 13; y++) for (let x = 3; x <= 23; x++) if ((x + y * 2) % 4 === 0 && c.get(x, y) === BK.m) c.set(x, y, BK.l); // the weave
        if (used) for (let y = o + 6; y <= o + 15; y++) for (let x = 2; x <= 24; x++) if (c.get(x, y) && (!c.get(x - 1, y) || !c.get(x + 1, y) || !c.get(x, y + 1) || !c.get(x, y - 1))) c.set(x, y, y > o + 10 ? lite(BLUE) : BLUE); // a ring of light
        c.poly([[8, o + 3], [19, o + 3], [21, o + 11], [6, o + 11]], BACK.m); // the phone on it, face down
        c.line(8, o + 3, 6, o + 11, BACK.l);
        c.row(o + 3, 9, 18, BACK.l);
        c.row(o + 11, 6, 21, BACK.dd);
        c.row(o + 12, 7, 20, BK.dd);
        c.rect(9, o + 4, 11, o + 6, BACK.dd); // its lenses
        dots(c, `9,${o + 4} 11,${o + 6}`, LENS.glass);
        c.set(10, o + 5, LENS.glint);
        dots(c, `14,${o + 7} 15,${o + 7}`, BACK.d);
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
