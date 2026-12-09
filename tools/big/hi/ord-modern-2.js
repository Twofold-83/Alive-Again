/* Ordinary: modern appliances, part 2 — the newer machines of the kitchen, the things that mow, wipe and feed by
 * themselves, what is plugged in at the bathroom mirror, the small watchers on the walls of a wired house, and the
 * heavier machines of the worktop and the drive, drawn again finer than the stage's pixels (see _kit.js). Every thing
 * stands on the bottom edge of its canvas. A display that is on is a cold glow, never anything to read; light, steam
 * and sound in the air are drawn after the outline so that they stay soft. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;
  const put = add;

  /* ---------- helpers ---------- */
  /** Many pixels at once: 'x,y x,y …' (dx, dy move them all). */
  const dots = (c, s, col, dx = 0, dy = 0) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      c.set(x + dx, y + dy, col);
    }
  };
  /** The same, but only where nothing is drawn yet: light and haze in the air. */
  const air = (c, s, col, dx = 0, dy = 0) => {
    for (const p of s.trim().split(/\s+/)) {
      const [x, y] = p.split(',').map(Number);
      if (!c.get(x + dx, y + dy)) c.set(x + dx, y + dy, col);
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
  /** A ball in the box x0..x1, y0..y1, lit from the upper left. */
  const ball = (c, x0, y0, x1, y1, p) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx,
          v = (y - cy) / ry,
          t = u * 0.6 + v * 0.7 + (u * u + v * v) * 0.3;
        if (u * u + v * v <= 1) c.set(x, y, t < -0.5 ? p.hi : t < -0.1 ? p.l : t < 0.5 ? p.m : t < 0.9 ? p.d : p.dd);
      }
  };
  /** The edge of an ellipse in the box (part: 'top' or 'bot' for half of it). */
  const ring = (c, x0, y0, x1, y1, col, part) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2,
      ins = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (ins(x, y) && !(ins(x - 1, y) && ins(x + 1, y) && ins(x, y - 1) && ins(x, y + 1)) && (!part || (part === 'top' ? y < cy : y >= cy))) c.set(x, y, col);
  };
  /** Light in the air round cx, cy: a checkerboard near, sparser further out, on empty pixels only. */
  const halo = (c, cx, cy, rx, ry, col, far = col, test) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1 || c.get(x, y) || (test && !test(x, y))) continue;
        if (d < 0.4 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) c.set(x, y, d < 0.4 ? col : far);
      }
  };
  /** A thread of steam or warm air rising from x, y1 up to y0, on empty pixels only. */
  const haze = (c, x, y1, y0, col, ph = 0) => {
    for (let y = y1, i = ph; y >= y0; y--, i++) if (i % 4 !== 3 && !c.get(x + [0, 1, 1, 0, -1, -1][i % 6], y)) c.set(x + [0, 1, 1, 0, -1, -1][i % 6], y, col);
  };
  const turned = (v) => v === 'side' || v === 'sideUsed';

  const BK = { hi: hex('#74727e'), l: hex('#53515d'), m: hex('#3a3842'), d: hex('#2a2830'), dd: hex('#1a181f') }, // black plastic, lifted enough to read
    WH = { hi: hex('#e6e2d6'), l: hex('#d4d0c2'), m: hex('#bcb8aa'), d: hex('#9a968a'), dd: hex('#77746a') }, // white plastic, a little yellowed
    AL = { hi: hex('#c6c9cc'), l: hex('#aaadb2'), m: hex('#8e9197'), d: hex('#6c6f76'), dd: hex('#4e5058') }, // steel and aluminium
    GY = { hi: hex('#a4a5aa'), l: hex('#8a8b90'), m: hex('#707176'), d: hex('#55565c'), dd: hex('#3c3d44') }, // grey plastic
    GL = { hi: hex('#c9dcdc'), l: hex('#9ebcc2'), m: hex('#5d7f8c'), d: hex('#46626e'), dd: hex('#34485a') }, // glass with water in it
    FO = { hi: hex('#f0ecde'), l: hex('#dcd6c4'), m: hex('#c8c2b0'), d: hex('#a8a394'), dd: hex('#8d887a') }, // foam and steam
    SC = { off: hex('#1e2a30'), glint: hex('#3c4c54'), deep: hex('#151d22'), on: hex('#8fb7c6'), pale: hex('#c5d8d8'), dim: hex('#5f8696'), air: hex('#58798a') },
    LENS = { rim: hex('#15131a'), glass: hex('#2a3a4c'), deep: hex('#141c28'), glint: hex('#9ebcc2') },
    RED = hex('#b8443a'),
    VIO = hex('#8062a8'),
    BLUE = hex('#5f93c4'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    ORA = hex('#c8742e'),
    HAZE = hex('#8d8a84'),
    WIND = hex('#9aa6a8');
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
  /** A round lens in the box: a dark rim, blue-black glass, a glint (bigger when it catches the light). */
  const lens = (c, x0, y0, x1, y1, lit) => {
    c.oval(x0, y0, x1, y1, LENS.rim);
    c.oval(x0 + 1, y0 + 1, x1 - 1, y1 - 1, LENS.glass);
    if (x1 - x0 >= 5) c.oval(x0 + 2, y0 + 2, x1 - 2, y1 - 2, LENS.deep);
    c.set(x0 + 2, y0 + 2, LENS.glint);
    if (lit) dots(c, `${x0 + 3},${y0 + 2} ${x0 + 2},${y0 + 3} ${x1 - 2},${y1 - 2}`, lit === true ? C.white : lit);
  };

  /* ---------- the newer machines of the kitchen ---------- */
  put('milk-frother-jug', {
    res: 4,
    w: 20,
    h: 28,
    need: 'side used sideUsed',
    u: [20, 36],
    f(c, used) {
      const o = c.h - 28;
      lathe(c, 9.5, [[o + 8, 6], [o + 20, 6]], BK); // the jug
      c.col(6, o + 9, o + 18, BK.hi);
      c.col(7, o + 16, o + 19, BK.m);
      dots(c, `11,${o + 12} 12,${o + 12} 11,${o + 15}`, BK.l); // a fill mark pressed into the steel
      c.rect(2, o + 7, 4, o + 8, BK.l); // the spout
      c.row(o + 7, 2, 3, BK.hi);
      c.set(3, o + 9, BK.m);
      c.row(o + 21, 4, 15, BK.dd);
      lathe(c, 9.5, [[o + 22, 6], [o + 25, 6]], AL); // the steel foot
      c.row(o + 22, 5, 12, AL.hi);
      c.rect(8, o + 22, 11, o + 24, BK.dd); // its one button
      c.rect(9, o + 23, 10, o + 23, used ? GRN : mix(GRN, 0.45));
      if (used) c.set(9, o + 23, lite(GRN));
      if (!used) {
        lathe(c, 9.5, [[o + 4, 4.5], [o + 5, 6], [o + 6, 6]], { ...BK, m: BK.l, l: BK.hi, d: BK.m }); // the lid
        c.row(o + 7, 5, 15, BK.dd);
        c.rect(8, o + 2, 11, o + 3, BK.l); // its knob
        c.row(o + 2, 8, 10, BK.hi);
        c.set(11, o + 3, BK.d);
        return;
      }
      c.row(o + 7, 5, 15, BK.hi); // the rim, the lid off
      ball(c, 4, o + 1, 12, o + 8, FO); // the foam rising out of it
      ball(c, 8, o - 2, 15, o + 7, FO);
      ball(c, 6, o - 5, 12, o + 1, FO);
      ball(c, 10, o - 4, 14, o - 1, FO);
      dots(c, `7,${o + 4} 11,${o + 2} 9,${o - 2} 12,${o + 5}`, FO.d); // bubbles
      dots(c, `14,${o + 9} 14,${o + 10} 14,${o + 11}`, FO.l); // and running down the side
      c.set(14, o + 12, FO.m);
    },
  });

  {
    const pot = (c, used) => {
      const WAT = used ? hex('#527a8a') : C.water;
      lathe(c, 13, [[13, 9.5], [25, 9.5], [27, 8.5]], AL); // the big pot
      c.col(7, 18, 25, AL.hi);
      c.row(19, 4, 22, AL.d); // a rolled band
      dots(c, '15,22 16,23 11,24', AL.d);
      c.rect(2, 15, 3, 17, AL.m); // its handles
      c.row(15, 2, 3, AL.hi);
      c.rect(23, 15, 24, 17, AL.d);
      c.oval(4, 9, 22, 17, AL.dd); // the far wall inside
      c.oval(5, 11, 21, 16, WAT); // the water
      ring(c, 5, 11, 21, 16, used ? hex('#8fb0b8') : hex('#4a7084'), 'top');
      ring(c, 4, 9, 22, 17, AL.l, 'top');
      ring(c, 4, 9, 22, 17, AL.hi, 'bot');
      return WAT;
    };
    const bag = (c, x, y, used, WAT) => {
      c.rect(x, y, x + 6, y + 3, blend(WAT, GL.l, 0.45)); // the sealed bag
      c.row(y, x, x + 6, GL.l);
      c.rect(x + 1, y + 1, x + 5, y + 2, used ? hex('#c9a9a0') : hex('#8a7a7a')); // the meat in it
      c.row(y + 2, x + 2, x + 5, used ? hex('#b08d86') : hex('#74666a'));
      c.set(x + 1, y + 1, used ? hex('#dcc4ba') : hex('#9c8c8a'));
    };
    const stick = (c, x, used, WAT, y1) => {
      c.rect(x + 1, 7, x + 5, y1, BK.m); // the heater going down into the water
      c.col(x + 1, 7, y1, BK.l);
      c.col(x + 5, 7, y1, BK.d);
      c.rect(x + 1, y1 + 1, x + 5, y1 + 2, blend(BK.m, WAT, 0.55));
      c.row(y1 + 1, x + 1, x + 5, used ? hex('#8fb0b8') : hex('#4a7084'));
      rr(c, x, 2, x + 6, 7, BK.m, 1); // its head
      c.row(2, x + 1, x + 5, BK.l);
      c.col(x, 3, 6, BK.l);
      c.row(7, x + 1, x + 5, BK.dd);
      scr(c, x + 1, 3, x + 5, 5, used); // the little display
      if (used) dots(c, `${x + 2},4 ${x + 3},4`, SC.pale);
      c.set(x + 3, 6, used ? BLUE : BK.d);
    };
    put('sous-vide-stick', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      f(c, used) {
        const WAT = pot(c, used);
        bag(c, used ? 8 : 7, 12, used, WAT);
        if (used) dots(c, '6,14 7,15 9,16 12,16 16,12 15,11 12,11', hex('#8fb0b8')); // the water going round
        stick(c, 16, used, WAT, 12);
        c.rect(21, 9, 23, 13, BK.l); // the clamp over the rim
        c.col(23, 9, 13, BK.d);
        c.set(22, 11, AL.l);
      },
      s(c, used) {
        const WAT = pot(c, used);
        stick(c, 10, used, WAT, 10);
        c.rect(9, 8, 17, 9, BK.l); // the clamp on the far rim
        c.row(9, 9, 17, BK.d);
        c.set(13, 8, AL.l);
        bag(c, used ? 11 : 9, 13, used, WAT);
        if (used) dots(c, '6,13 7,14 8,15 19,13 20,14 18,15', hex('#8fb0b8'));
      },
    });
  }

  {
    /** The glass bottle, its neck's top at x, y: 6 wide, 18 tall. */
    const bottle = (c, x, y, used) => {
      c.rect(x + 1, y, x + 4, y + 2, GL.l); // the neck
      c.row(y, x + 1, x + 4, AL.l);
      c.row(y + 3, x, x + 5, GL.l);
      c.rect(x, y + 4, x + 5, y + 16, GL.m); // water to the shoulder
      c.row(y + 4, x, x + 5, used ? FO.hi : GL.hi);
      c.row(y + 17, x + 1, x + 4, GL.d);
      c.col(x + 1, y + 5, y + 14, GL.l);
      c.set(x + 1, y + 2, GL.hi);
      c.col(x + 5, y + 4, y + 16, GL.d);
      c.col(x + 4, y + 12, y + 16, GL.d);
      if (!used) return void dots(c, `${x + 3},${y + 9}`, GL.l);
      dots(c, `${x + 2},${y + 3} ${x + 3},${y + 3} ${x + 3},${y + 2}`, FO.hi); // fizz in the neck
      dots(c, `${x + 2},${y + 6} ${x + 4},${y + 7} ${x + 3},${y + 9} ${x + 2},${y + 11} ${x + 4},${y + 12} ${x + 3},${y + 14} ${x + 2},${y + 15} ${x + 3},${y + 5}`, GL.hi);
      dots(c, `${x + 3},${y + 7} ${x + 2},${y + 9} ${x + 4},${y + 10} ${x + 3},${y + 12} ${x + 2},${y + 13} ${x + 4},${y + 15}`, GL.l);
    };
    put('soda-carbonator', {
      res: 3,
      w: 18,
      h: 36,
      need: 'side used sideUsed',
      sw: 24,
      u: [24, 36],
      su: [27, 36],
      f(c, used) {
        const x = (c.w - 18) >> 1;
        rr(c, x + 3, 4, x + 14, 32, WH.m, 2); // the tall body
        c.row(4, x + 5, x + 12, WH.hi);
        c.col(x + 3, 6, 30, WH.l);
        c.col(x + 4, 6, 28, WH.hi);
        c.col(x + 13, 6, 30, WH.d);
        c.rect(x + 7, used ? 3 : 2, x + 10, 3, AL.l); // the button on top
        c.row(used ? 3 : 2, x + 7, x + 9, AL.hi);
        c.row(8, x + 6, x + 11, WH.d); // the seam of the head
        c.rect(x + 5, 10, x + 12, 30, WH.dd); // the hollow the bottle stands in
        c.row(10, x + 5, x + 12, hex('#5a584f'));
        c.col(x + 5, 11, 30, hex('#5a584f'));
        c.rect(x + 8, 10, x + 9, 11, AL.m); // the nozzle
        bottle(c, x + 6, 12, used);
        c.rect(x + 2, 30, x + 15, 33, WH.m); // the foot
        c.row(30, x + 2, x + 15, WH.hi);
        c.row(33, x + 2, x + 15, WH.d);
        dots(c, `${x + 6},31 ${x + 8},31 ${x + 10},31`, WH.dd); // its drip grille
        dots(c, `${x + 13},22 ${x + 4},26`, WH.d); // scuffs
      },
      s(c, used) {
        const x = c.w - 24;
        rr(c, x + 3, 4, x + 21, 10, WH.m, 2); // the head, hanging over
        rr(c, x + 12, 4, x + 21, 32, WH.m, 2); // the column
        c.row(4, x + 5, x + 19, WH.hi);
        c.col(x + 3, 6, 8, WH.l);
        c.row(10, x + 5, x + 11, WH.d);
        c.col(x + 12, 11, 30, WH.l);
        c.col(x + 13, 11, 29, WH.hi);
        c.col(x + 15, 8, 30, WH.d); // the door of the gas cylinder
        c.rect(x + 17, 12, x + 20, 27, AL.m); // the cylinder, at the back
        c.col(x + 17, 12, 27, AL.hi);
        c.col(x + 20, 12, 27, AL.d);
        c.rect(x + 17, 17, x + 20, 21, hex('#55708c'));
        c.col(x + 17, 17, 21, hex('#7d98bc'));
        c.rect(x + 18, 10, x + 19, 11, C.brass);
        c.row(28, x + 17, x + 20, AL.dd);
        c.rect(x + 5, used ? 3 : 2, x + 8, 3, AL.l); // the button
        c.row(used ? 3 : 2, x + 5, x + 7, AL.hi);
        c.rect(x + 6, 11, x + 7, 12, AL.m); // the nozzle
        bottle(c, x + 4, 13, used);
        c.rect(x + 2, 31, x + 21, 33, WH.m); // the foot
        c.row(31, x + 2, x + 11, WH.hi);
        c.row(33, x + 2, x + 21, WH.d);
      },
      after(c, v, used) {
        if (!used) return;
        if (v === 'used') {
          air(c, '1,7 2,8 0,11 1,11 2,11 1,15 2,14', WIND); // a hiss
          air(c, '22,7 21,8 23,11 22,11 21,11 22,15 21,14', WIND);
        } else air(c, '0,9 1,10 2,10 0,13 1,13 2,13 0,17 1,16 2,16', WIND);
      },
    });
  }

  {
    const ICE = { l: hex('#dfe9e6'), m: hex('#b4cdd2'), d: hex('#7fa3b0') };
    const cube = (c, x, y) => {
      c.rect(x, y, x + 1, y + 2, ICE.m); // one bullet of ice
      c.set(x, y, ICE.l);
      c.set(x + 1, y + 2, ICE.d);
    };
    put('ice-maker-countertop', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      f(c, used) {
        rr(c, 2, 4, 24, 26, BK.m, 2); // the box
        c.row(4, 4, 22, BK.hi);
        c.col(2, 6, 25, BK.l);
        c.rect(4, 6, 22, 13, AL.d); // the lid and its window
        c.row(6, 4, 22, AL.l);
        c.rect(5, 7, 21, 12, used ? hex('#2f4a58') : SC.off);
        c.rect(12, 7, 14, 7, AL.d); // the spout the water drips from
        c.set(13, 8, GL.l);
        c.row(10, 6, 20, WH.d); // the basket
        for (let x = 6; x <= 20; x += 2) c.col(x, 11, 12, used ? hex('#7c8f96') : AL.dd);
        if (used) {
          cube(c, 7, 10);
          cube(c, 10, 10);
          cube(c, 16, 10);
          cube(c, 18, 9);
          c.rect(13, 8, 14, 9, ICE.l); // one on its way down
          dots(c, '6,7 7,7 20,7 19,7 5,8 21,8', hex('#58798a')); // the light inside
        } else dots(c, '7,8 6,9 8,7 17,8 16,9', SC.glint);
        c.rect(2, 15, 24, 18, AL.m); // the steel band
        c.row(15, 2, 24, AL.hi);
        c.row(18, 2, 24, AL.d);
        c.row(14, 2, 24, BK.dd);
        c.rect(5, 16, 6, 17, BK.d); // two buttons
        c.rect(9, 16, 10, 17, BK.d);
        c.rect(19, 16, 21, 17, used ? BLUE : mix(BLUE, 0.4)); // a light
        if (used) c.set(19, 16, lite(BLUE));
        c.row(19, 2, 24, BK.dd);
        c.row(22, 6, 20, BK.l); // the edge of the tank door
        c.row(23, 6, 20, BK.dd);
        dots(c, '13,24 13,25', GL.d); // a drip run dry
        c.rect(4, 27, 6, 27, BK.dd); // feet
        c.rect(20, 27, 22, 27, BK.dd);
      },
      s(c, used) {
        rr(c, 2, 4, 24, 26, BK.m, 2);
        c.row(4, 4, 22, BK.hi);
        c.col(2, 6, 25, BK.l);
        c.rect(4, 6, 16, 12, AL.d); // the lid, its window round the side
        c.row(6, 4, 16, AL.l);
        c.rect(5, 7, 15, 12, used ? hex('#2f4a58') : SC.off);
        c.rect(19, 5, 22, 6, BK.dd); // the hinge
        c.row(10, 5, 15, WH.d);
        for (let x = 6; x <= 15; x += 2) c.col(x, 11, 12, used ? hex('#7c8f96') : AL.dd);
        if (used) {
          cube(c, 6, 10);
          cube(c, 9, 10);
          cube(c, 12, 9);
          dots(c, '5,7 6,7 14,7 15,8', hex('#58798a'));
        } else dots(c, '7,8 6,9 8,7', SC.glint);
        c.rect(2, 15, 24, 18, AL.m);
        c.row(15, 2, 24, AL.hi);
        c.row(18, 2, 24, AL.d);
        c.row(14, 2, 24, BK.dd);
        c.row(19, 2, 24, BK.dd);
        for (let y = 21; y <= 25; y += 2) {
          c.row(y, 13, 22, BK.dd); // the vents
          c.row(y + 1, 13, 22, BK.l);
        }
        c.row(26, 13, 22, BK.m);
        c.rect(4, 27, 6, 27, BK.dd);
        c.rect(20, 27, 22, 27, BK.dd);
      },
    });
  }

  {
    const LF = { hi: hex('#7d9a52'), l: hex('#5f7f44'), m: hex('#46653a'), d: hex('#30492f'), dd: hex('#213423') }, // basil
      MT = { hi: hex('#8fae6a'), l: hex('#6f9254'), m: hex('#557a48'), d: hex('#3b5a3a'), dd: hex('#28402c') }, // mint
      NT = { hi: hex('#5a3f6a'), l: hex('#43304f'), m: hex('#30233c'), d: hex('#231a2c'), dd: hex('#18121f') }, // any leaf under the lamp
      PINK = hex('#d27ac0'),
      PALE = hex('#f0c4e4');
    const leaf = (c, x, y, w, h, p) => {
      c.oval(x, y, x + w - 1, y + h - 1, p.m);
      c.row(y, x + 1, x + w - 2, p.l);
      c.set(x + 1, y, p.hi);
      c.row(y + h - 1, x + 1, x + w - 2, p.d);
      c.set(x + (w >> 1), y + (h >> 1), p.d);
    };
    /** A pod of herb, its stem's foot at x, y. */
    const herb = (c, x, y, p, tall) => {
      c.col(x, y - 6, y, p.dd);
      leaf(c, x - 3, y - 4, 4, 3, p);
      leaf(c, x + 1, y - 5, 4, 3, p);
      leaf(c, x - 4, y - 8, 4, 3, p);
      leaf(c, x, y - 9, 4, 3, p);
      leaf(c, x - 2, y - 11 - tall, 4, 3 + tall, p);
      c.set(x - 1, y - 6, p.dd);
    };
    put('indoor-herb-garden-led', {
      res: 3,
      w: 30,
      h: 30,
      need: 'side used sideUsed',
      sw: 24,
      f(c, used) {
        c.rect(14, 6, 15, 20, WH.d); // the post, behind the plants
        c.col(14, 6, 20, WH.m);
        rr(c, 4, 2, 25, 5, WH.m, 1); // the lamp
        c.row(2, 5, 24, WH.hi);
        c.row(5, 5, 24, used ? PINK : WH.dd);
        for (let x = 6; x <= 24; x += 3) c.set(x, 5, used ? PALE : AL.l);
        herb(c, 8, 20, used ? NT : LF, 0);
        herb(c, 15, 20, used ? NT : MT, 1);
        herb(c, 22, 20, used ? NT : LF, 0);
        rr(c, 2, 20, 27, 27, WH.m, 2); // the tray
        c.row(20, 4, 25, used ? blend(WH.hi, PINK, 0.35) : WH.hi);
        c.col(2, 22, 25, WH.l);
        c.row(27, 4, 25, WH.dd);
        c.row(26, 3, 26, WH.d);
        for (const x of [6, 13, 20]) c.rect(x, 21, x + 4, 21, GY.d); // the collars of the pods
        c.rect(20, 23, 24, 25, hex('#3f6276')); // the water level
        c.row(23, 20, 24, GL.d);
        c.row(24, 20, 24, GL.l);
        c.rect(5, 23, 6, 24, used ? PINK : GY.m); // the button
        dots(c, '9,24 10,24 12,24', WH.d);
      },
      s(c, used) {
        c.rect(17, 5, 19, 20, WH.m); // the arm, in profile
        c.col(17, 6, 20, WH.l);
        c.col(19, 6, 20, WH.d);
        rr(c, 4, 2, 19, 5, WH.m, 1);
        c.row(2, 5, 18, WH.hi);
        rr(c, 3, 3, 12, 6, WH.m, 1); // the lamp head
        c.row(3, 4, 11, WH.l);
        c.row(6, 4, 11, used ? PINK : WH.dd);
        for (let x = 5; x <= 11; x += 3) c.set(x, 6, used ? PALE : AL.l);
        herb(c, 8, 20, used ? NT : LF, 0);
        herb(c, 12, 20, used ? NT : MT, 1);
        rr(c, 2, 20, 21, 27, WH.m, 2);
        c.row(20, 4, 19, used ? blend(WH.hi, PINK, 0.35) : WH.hi);
        c.col(2, 22, 25, WH.l);
        c.row(27, 4, 19, WH.dd);
        c.row(26, 3, 20, WH.d);
        c.rect(6, 21, 14, 21, GY.d);
        c.rect(15, 23, 18, 25, hex('#3f6276'));
        c.row(23, 15, 18, GL.d);
        c.row(24, 15, 18, GL.l);
        dots(c, '5,24 6,24 8,24', WH.d);
      },
      after(c, v, used) {
        if (!used) return;
        const s = turned(v);
        for (let y = s ? 9 : 8; y <= 18; y++) for (let x = s ? 2 : 3; x <= (s ? 15 : 26); x++) if (!c.get(x, y) && (y < 13 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0)) c.set(x, y, y < 13 ? hex('#a868b0') : hex('#7a5a98'));
      },
    });
  }

  /* ---------- the things that mow, wipe and groom ---------- */
  const OR = { hi: hex('#e2a05a'), l: hex('#d0843a'), m: hex('#b86a2a'), d: hex('#8f4f20'), dd: hex('#6a3a1a') }, // a muted orange
    PK = { hi: hex('#d08aa8'), l: hex('#bc6a90'), m: hex('#a8527a'), d: hex('#843e60'), dd: hex('#5f2c46') }, // magenta
    GRASS = [hex('#8fae6a'), hex('#6f9254'), hex('#46653a')];
  const clearOval = (c, x0, y0, x1, y1) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c.clear(x, y);
  };
  /** A tube lying on its side, x0..x1, from y0 down: one tone per row. */
  const tube = (c, x0, x1, y0, tones, round = 1) => tones.forEach((t, j) => c.row(y0 + j, x0 + (j < round || j >= tones.length - round ? 1 : 0), x1 - (j < round || j >= tones.length - round ? 1 : 0), t));

  put('robot-lawnmower', {
    res: 3,
    w: 36,
    h: 18,
    need: 'side used sideUsed',
    sw: 24,
    u: [57, 24],
    su: [36, 24],
    f(c, used) {
      const o = c.h - 18;
      c.poly([[2, o + 12], [4, o + 9], [11, o + 5], [25, o + 4], [31, o + 6], [33, o + 9], [33, o + 12]], GY.m); // the sloped shell
      c.line(11, o + 5, 25, o + 4, GY.hi);
      c.line(4, o + 9, 11, o + 5, GY.hi);
      c.line(5, o + 10, 11, o + 6, GY.l);
      c.line(26, o + 4, 31, o + 6, GY.l);
      c.poly([[13, o + 6], [24, o + 5], [26, o + 8], [11, o + 9]], OR.m); // its orange hood
      c.line(13, o + 6, 24, o + 5, OR.hi);
      c.row(o + 9, 11, 26, OR.d);
      dots(c, `16,${o + 7} 18,${o + 7} 20,${o + 7}`, OR.d);
      c.rect(17, o + 2, 20, o + 4, RED); // the stop button
      c.row(o + 2, 17, 19, lite(RED));
      c.col(20, o + 3, o + 4, dark(RED));
      c.rect(27, o + 3, 28, o + 4, used ? lite(GRN) : mix(GRN, 0.45)); // a light
      c.rect(2, o + 11, 33, o + 13, BK.m); // the skirt
      c.row(o + 11, 3, 32, BK.l);
      c.row(o + 13, 2, 33, BK.dd);
      c.col(2, o + 10, o + 11, GY.d);
      c.oval(21, o + 5, 32, o + 15, GY.dd); // the wheel arch
      c.oval(22, o + 6, 31, o + 15, BK.m); // the fat back wheel
      ring(c, 22, o + 6, 31, o + 15, BK.dd);
      dots(c, `24,${o + 7} 29,${o + 7} 22,${o + 10} 31,${o + 10} 23,${o + 13} 30,${o + 13} 26,${o + 15}`, BK.l); // its tread
      c.oval(25, o + 9, 28, o + 12, GY.l);
      c.rect(26, o + 10, 27, o + 11, GY.dd);
      c.set(25, o + 10, GY.hi);
      c.oval(5, o + 11, 9, o + 15, BK.m); // the little front wheel
      ring(c, 5, o + 11, 9, o + 15, BK.dd);
      c.set(7, o + 13, GY.m);
      dots(c, `23,${o + 8} 30,${o + 12} 25,${o + 14} 28,${o + 15} 6,${o + 14}`, GRASS[1]); // grass caught in the wheels
      dots(c, `24,${o + 14} 31,${o + 11} 8,${o + 15}`, GRASS[0]);
    },
    s(c, used) {
      const x = (c.w - 24) >> 1,
        o = c.h - 18;
      for (const wx of [x + 2, x + 18]) {
        rr(c, wx, o + 7, wx + 3, o + 15, BK.m, 1); // the wheels, end-on
        for (let y = o + 8; y <= o + 14; y += 2) c.row(y, wx, wx + 3, BK.dd);
        c.col(wx, o + 8, o + 14, BK.l);
      }
      rr(c, x + 4, o + 4, x + 19, o + 12, GY.m, 2); // the front of the shell
      c.row(o + 4, x + 6, x + 17, GY.hi);
      c.row(o + 5, x + 5, x + 18, GY.l);
      c.rect(x + 8, o + 5, x + 15, o + 8, OR.m);
      c.row(o + 5, x + 8, x + 15, OR.hi);
      c.row(o + 8, x + 8, x + 15, OR.d);
      c.rect(x + 10, o + 2, x + 13, o + 4, RED);
      c.row(o + 2, x + 10, x + 12, lite(RED));
      c.set(x + 16, o + 4, used ? lite(GRN) : mix(GRN, 0.45));
      c.rect(x + 4, o + 10, x + 19, o + 12, GY.d); // a little bumper
      c.row(o + 10, x + 4, x + 19, GY.l);
      c.row(o + 12, x + 5, x + 18, GY.dd);
      dots(c, `${x + 9},${o + 11} ${x + 14},${o + 11}`, AL.hi); // the charging contacts
      c.row(o + 13, x + 6, x + 17, BK.dd);
      dots(c, `${x + 3},${o + 9} ${x + 19},${o + 13} ${x + 20},${o + 11}`, GRASS[1]);
      dots(c, `${x + 2},${o + 13} ${x + 21},${o + 15}`, GRASS[0]);
    },
    after(c, v, used) {
      if (!used) return;
      const r = rnd(7),
        o = c.h - 18;
      if (v === 'used') {
        for (let i = 0; i < 34; i++) {
          const t = r(),
            x = Math.round(36 + t * 19),
            y = Math.round(o + 14 - Math.sin(Math.PI * Math.min(1, t * 1.15)) * (4 + r() * 13) + t * 2);
          air(c, `${x},${y}`, GRASS[i % 3]); // cuttings spraying out behind
          if (i % 3 === 0) air(c, `${x + 1},${y - 1}`, GRASS[i % 2]);
        }
        halo(c, 27.5, o + 1, 4, 3, hex('#5f8a4a'));
      } else {
        for (let i = 0; i < 30; i++) {
          const t = r(),
            sgn = i % 2 ? 1 : -1,
            x = Math.round(18 + sgn * (11 + t * 6)),
            y = Math.round(o + 14 - Math.sin(Math.PI * Math.min(1, t * 1.3)) * (4 + r() * 12));
          air(c, `${x},${y}`, GRASS[i % 3]);
        }
        halo(c, 22, o + 2, 3, 3, hex('#5f8a4a'));
      }
    },
  });

  {
    const CLOTH = hex('#8fa4aa'),
      GRIME = hex('#847f76');
    put('robot-window-cleaner', {
      res: 3,
      w: 21,
      h: 24,
      need: 'side used sideUsed',
      sw: 15,
      u: [21, 42],
      su: [15, 42],
      f(c, used) {
        const o = c.h - 24;
        rr(c, 2, o + 5, 18, o + 21, CLOTH, 3); // the cloth, showing round the edge
        rr(c, 3, o + 6, 17, o + 20, WH.m, 2); // the square shell
        c.row(o + 6, 5, 15, WH.hi);
        c.col(3, o + 8, o + 18, WH.l);
        c.row(o + 20, 5, 15, WH.d);
        c.col(17, o + 8, o + 18, WH.d);
        rr(c, 6, o + 10, 14, o + 17, WH.d, 2); // the grip, sunk into it
        rr(c, 7, o + 11, 13, o + 16, GY.m, 1);
        c.row(o + 11, 8, 12, GY.hi);
        c.row(o + 16, 8, 12, GY.d);
        c.rect(9, o + 13, 11, o + 14, GY.d);
        c.rect(14, o + 8, 15, o + 8, used ? lite(BLUE) : mix(BLUE, 0.45)); // a light
        dots(c, `5,${o + 8} 5,${o + 18} 15,${o + 18}`, AL.d); // the edge feelers
        dots(c, `8,${o + 5} 8,${o + 4} 8,${o + 3} 9,${o + 2} 10,${o + 2} 11,${o + 2} 12,${o + 2} 13,${o + 3} 13,${o + 4} 13,${o + 5}`, OR.m); // the safety cord
        dots(c, `9,${o + 2} 8,${o + 3}`, OR.hi);
      },
      s(c, used) {
        const o = c.h - 24;
        c.rect(5, o + 5, 6, o + 21, CLOTH); // the cloth against the glass
        c.col(5, o + 5, o + 21, lite(CLOTH));
        rr(c, 7, o + 5, 10, o + 21, WH.m, 1); // a slim box
        c.col(7, o + 6, o + 20, WH.hi);
        c.col(10, o + 6, o + 20, WH.d);
        c.rect(11, o + 10, 12, o + 17, GY.m); // the grip
        c.row(o + 10, 11, 12, GY.hi);
        c.col(12, o + 11, o + 17, GY.d);
        c.set(9, o + 8, used ? lite(BLUE) : mix(BLUE, 0.45));
        dots(c, `8,${o + 4} 8,${o + 3} 9,${o + 2} 10,${o + 2} 11,${o + 3} 11,${o + 4}`, OR.m);
        c.set(9, o + 2, OR.hi);
      },
      after(c, v, used) {
        const o = c.h - 24;
        if (turned(v)) {
          for (let y = used ? 2 : o + 2; y <= c.h - 3; y++) if (y % 3 !== 0 && !c.get(2, y)) c.set(2, y, used && y < o + 5 ? GL.hi : GL.d); // the pane, edge-on
          if (used) for (let y = 3; y < o; y += 4) air(c, `3,${y} 4,${y + 1}`, GL.l); // wiped and still wet
          else air(c, `3,${o + 3} 4,${o + 2}`, GL.l);
          return;
        }
        if (!used) return void air(c, `2,${o + 3} 3,${o + 2} 17,${o + 3} 18,${o + 4} 16,${o + 2}`, GL.l); // smears of water
        for (let y = 2; y <= o + 4; y++)
          for (let x = 1; x <= 19; x++) {
            if (c.get(x, y)) continue;
            if (x < 4 || x > 16) (x + y) % 2 === 0 && c.set(x, y, GRIME); // the grime it has not reached
            else if (x === 4 || x === 16) y % 4 !== 1 && c.set(x, y, GL.l); // the wet edge of the clean stripe
          }
        air(c, `7,${o - 4} 8,${o - 5} 9,${o - 6} 11,${o - 10} 12,${o - 11} 8,${o - 12} 9,${o - 13} 10,${o - 14} 12,${o - 3}`, GL.hi);
      },
    });
  }

  {
    const tint = (p, col, t) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, blend(v, col, t)])),
      LIT = hex('#e2583c'),
      CORE = hex('#f4b090'),
      DEEP = hex('#8f2a2a');
    put('led-face-mask', {
      res: 4,
      w: 28,
      h: 28,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 36],
      su: [32, 36],
      f(c, used) {
        const x = (c.w - 28) >> 1,
          y = (c.h - 28) >> 1,
          M = used ? tint(WH, hex('#c8443a'), 0.3) : WH;
        lathe(c, x + 13.5, [[y + 2, 6], [y + 4, 9], [y + 8, 10], [y + 14, 10], [y + 19, 8.5], [y + 23, 6], [y + 25, 3.5]], M); // a blank face
        c.row(y + 2, x + 9, x + 15, M.l);
        c.row(y + 7, x + 6, x + 11, M.hi); // the brow
        c.row(y + 7, x + 16, x + 20, M.l);
        for (const ex of [x + 6, x + 16]) {
          c.oval(ex, y + 9, ex + 5, y + 12, used ? LIT : BK.dd); // the eye holes
          if (used) c.rect(ex + 1, y + 10, ex + 4, y + 11, CORE);
          else {
            c.row(y + 9, ex + 1, ex + 4, C.K);
            dots(c, `${ex + 2},${y + 11} ${ex + 4},${y + 11}`, hex('#4a2a30')); // the little lamps inside
          }
          c.row(y + 13, ex + 1, ex + 4, M.d);
        }
        c.col(x + 13, y + 11, y + 17, M.hi); // the nose
        c.col(x + 14, y + 12, y + 17, M.d);
        c.row(y + 18, x + 12, x + 15, M.d);
        dots(c, `${x + 12},${y + 18} ${x + 15},${y + 18}`, M.dd);
        c.row(y + 21, x + 10, x + 17, used ? LIT : BK.dd); // the mouth slot
        if (used) c.row(y + 21, x + 12, x + 15, CORE);
        c.row(y + 22, x + 11, x + 16, M.d);
        dots(c, `${x + 8},${y + 16} ${x + 7},${y + 17} ${x + 8},${y + 18}`, M.hi); // a cheek
        dots(c, `${x + 19},${y + 16} ${x + 19},${y + 17}`, M.dd);
        c.rect(x + 2, y + 9, x + 3, y + 12, GY.d); // the strap, going round behind
        c.rect(x + 24, y + 9, x + 25, y + 12, GY.dd);
        dots(c, `${x + 22},${y + 16} ${x + 23},${y + 17} ${x + 23},${y + 18} ${x + 23},${y + 19}`, BK.l); // the wire
        c.col(x + 21, y + 19, y + 25, C.K);
        rr(c, x + 22, y + 20, x + 25, y + 25, BK.m, 1); // the controller
        c.col(x + 22, y + 21, y + 24, BK.l);
        c.rect(x + 23, y + 22, x + 24, y + 22, used ? LIT : mix(RED, 0.5));
        c.set(x + 24, y + 24, BK.dd);
      },
      s(c, used) {
        const x = c.w - 24,
          y = (c.h - 28) >> 1,
          M = used ? tint(WH, hex('#c8443a'), 0.3) : WH;
        c.poly([[x + 9, y + 2], [x + 5, y + 8], [x + 5, y + 12], [x + 2, y + 16], [x + 5, y + 18], [x + 6, y + 22], [x + 9, y + 25], [x + 13, y + 25], [x + 15, y + 18], [x + 16, y + 10], [x + 14, y + 2]], M.m); // the curve of the mask
        c.line(x + 9, y + 2, x + 5, y + 8, M.hi);
        c.line(x + 5, y + 9, x + 5, y + 12, M.l);
        c.line(x + 5, y + 12, x + 2, y + 16, M.hi);
        c.line(x + 6, y + 13, x + 4, y + 16, M.l);
        c.line(x + 7, y + 4, x + 7, y + 8, M.l);
        c.line(x + 13, y + 3, x + 15, y + 10, used ? LIT : M.dd); // its hollow inside, seen at the edge
        c.line(x + 15, y + 11, x + 14, y + 18, used ? LIT : M.dd);
        c.line(x + 14, y + 19, x + 12, y + 25, used ? DEEP : M.dd);
        c.line(x + 12, y + 3, x + 14, y + 10, M.d);
        c.line(x + 14, y + 11, x + 13, y + 18, M.d);
        c.rect(x + 7, y + 9, x + 9, y + 12, used ? LIT : BK.dd); // an eye hole
        if (used) c.rect(x + 8, y + 10, x + 8, y + 11, CORE);
        c.row(y + 13, x + 7, x + 9, M.d);
        c.row(y + 21, x + 6, x + 8, used ? LIT : BK.dd);
        dots(c, `${x + 5},${y + 18} ${x + 6},${y + 18}`, M.d);
        c.rect(x + 16, y + 9, x + 21, y + 11, GY.m); // the strap
        c.row(y + 9, x + 16, x + 21, GY.l);
        c.row(y + 11, x + 16, x + 21, GY.d);
        c.set(x + 21, y + 12, GY.d);
        dots(c, `${x + 14},${y + 20} ${x + 15},${y + 21} ${x + 16},${y + 22} ${x + 16},${y + 23}`, BK.l); // the wire
        rr(c, x + 15, y + 23, x + 18, y + 25, BK.m, 0);
        c.set(x + 16, y + 24, used ? LIT : mix(RED, 0.5));
      },
      after(c, v, used) {
        if (!used) return;
        if (turned(v)) {
          halo(c, 8, 17, 9, 15, RED, DEEP, (x) => x < 16);
          halo(c, 24, 16, 6, 12, DEEP, DEEP, (x) => x > 20);
        } else halo(c, 17.5, 17.5, 18, 18, RED, DEEP);
      },
    });
  }

  put('hairdryer-bladeless', {
    res: 3,
    w: 18,
    h: 27,
    need: 'side used sideUsed',
    su: [30, 27],
    f(c, used) {
      ball(c, 2, 2, 15, 14, GY); // the ring head
      c.oval(4, 4, 13, 12, PK.m); // magenta inside it
      ring(c, 4, 4, 13, 12, PK.d, 'top');
      ring(c, 4, 4, 13, 12, PK.hi, 'bot');
      clearOval(c, 5, 5, 12, 11);
      c.rect(7, 15, 10, 24, GY.m); // the straight handle
      c.col(7, 15, 24, GY.l);
      c.col(10, 15, 24, GY.d);
      c.row(15, 7, 10, PK.m);
      c.row(16, 7, 10, GY.dd);
      c.rect(8, 18, 9, 18, BK.d); // its buttons
      c.rect(8, 20, 9, 20, BK.d);
      c.rect(8, 22, 9, 22, used ? C.white : GY.dd); // a light
      c.rect(7, 24, 10, 24, PK.d);
    },
    s(c, used) {
      const x = c.w - 18;
      tube(c, x + 4, x + 14, 3, [GY.l, GY.hi, GY.l, GY.m, GY.m, GY.m, GY.d, GY.d, GY.dd, GY.dd]); // the head, a short tube
      c.rect(x + 2, 4, x + 4, 11, BK.m); // the magnetic nozzle
      c.row(4, x + 2, x + 4, BK.hi);
      c.row(5, x + 2, x + 4, BK.l);
      c.row(11, x + 2, x + 4, BK.dd);
      c.col(x + 5, 3, 12, PK.m);
      c.set(x + 5, 4, PK.hi);
      c.col(x + 5, 9, 12, PK.d);
      c.rect(x + 14, 4, x + 15, 11, PK.m); // the filter at the back
      c.row(4, x + 14, x + 15, PK.hi);
      c.rect(x + 14, 9, x + 15, 11, PK.d);
      dots(c, `${x + 14},6 ${x + 14},8`, PK.dd);
      c.rect(x + 8, 13, x + 11, 24, GY.m);
      c.col(x + 8, 13, 24, GY.l);
      c.col(x + 11, 13, 24, GY.d);
      c.row(13, x + 8, x + 11, GY.dd);
      c.row(15, x + 8, x + 11, PK.m);
      c.rect(x + 8, 18, x + 8, 18, BK.d);
      c.rect(x + 8, 20, x + 8, 20, BK.d);
      c.set(x + 8, 22, used ? C.white : GY.dd);
      c.rect(x + 8, 24, x + 11, 24, PK.d);
    },
    after(c, v, used) {
      if (!used) return;
      if (v === 'used') {
        air(c, '7,8 8,8 10,8 8,7 9,9', WIND); // air through the ring
        air(c, '5,23 12,21', SC.air);
      } else for (const [y, x0, x1] of [[4, 3, 9], [6, 0, 10], [8, 2, 11], [10, 0, 9], [12, 4, 10]]) for (let x = x0; x <= x1; x++) if ((x + y) % 4 !== 0) air(c, `${x},${y}`, x < 4 ? HAZE : WIND);
    },
  });

  {
    const PLATE = hex('#a8806a'),
      HOT = hex('#d87a4a'),
      SCORCH = hex('#4a3a30');
    const mat = (c, o, x1) => {
      c.rect(2, o + 11, x1, o + 12, GY.d); // the heat mat
      c.row(o + 11, 2, x1, GY.l);
      for (let x = 4; x < x1; x += 4) c.set(x, o + 12, GY.dd);
    };
    put('hair-straighteners', {
      res: 3,
      w: 33,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [33, 24],
      su: [15, 24],
      f(c, used) {
        const o = c.h - 15;
        mat(c, o, 30);
        c.row(o + 11, 12, 18, SCORCH); // a scorch mark
        c.row(o + 12, 13, 17, dark(SCORCH));
        if (!used) {
          rr(c, 3, o + 5, 24, o + 10, BK.m, 1); // lying shut
          c.row(o + 5, 4, 20, BK.hi);
          c.row(o + 6, 3, 22, BK.l);
          c.row(o + 7, 3, 15, PLATE); // the plates
          c.row(o + 8, 3, 21, BK.dd);
          c.row(o + 10, 4, 24, BK.d);
        } else {
          rr(c, 3, o + 8, 24, o + 10, BK.m, 1); // the lower arm
          c.row(o + 8, 3, 15, HOT);
          c.row(o + 8, 5, 9, lite(HOT));
          c.row(o + 10, 4, 24, BK.d);
          [BK.hi, BK.l, BK.m, BK.d].forEach((t, i) => c.line(3, o - 2 + i, 23, o + 3 + i, t)); // the upper arm, sprung open
          c.line(3, o + 2, 15, o + 5, HOT);
          c.line(5, o + 2, 9, o + 3, lite(HOT));
        }
        rr(c, 21, o + 4, 27, o + 10, BK.m, 1); // the hinge
        c.row(o + 4, 22, 26, BK.hi);
        c.col(21, o + 5, o + 9, BK.l);
        c.row(o + 10, 22, 26, BK.dd);
        c.oval(23, o + 6, 25, o + 8, AL.m);
        c.set(23, o + 6, AL.hi);
        c.set(25, o + 8, AL.dd);
        c.set(19, o + (used ? 9 : 6), used ? lite(RED) : mix(RED, 0.5)); // a light
        c.rect(28, o + 6, 29, o + 8, AL.m); // the swivel
        c.row(o + 6, 28, 29, AL.hi);
        dots(c, `30,${o + 7} 30,${o + 8} 30,${o + 9} 30,${o + 10}`, BK.l); // and the cord
      },
      s(c, used) {
        const o = c.h - 15;
        mat(c, o, 12);
        rr(c, 4, o + (used ? 2 : 4), 10, o + 10, BK.d, 1); // the hinge end, behind
        c.set(7, o + 6, used ? lite(RED) : mix(RED, 0.5));
        const u = used ? o + 0 : o + 5;
        c.rect(5, u, 9, u + 1, BK.l); // the upper tip
        c.row(u, 6, 8, BK.hi);
        c.row(u + 2, 5, 9, used ? HOT : PLATE);
        if (!used) c.row(o + 8, 5, 9, BK.dd);
        else c.row(o + 8, 5, 9, HOT);
        c.rect(5, o + 9, 9, o + 10, BK.m); // the lower tip
        c.row(o + 10, 5, 9, BK.dd);
        c.set(5, o + 9, BK.l);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 15;
        if (turned(v)) haze(c, 7, o + 5, 2, FO.m);
        else {
          haze(c, 8, o + 6, 2, FO.m); // a wisp of steam
          haze(c, 12, o + 6, 4, FO.d, 2);
        }
      },
    });
  }

  put('massage-gun', {
    res: 4,
    w: 28,
    h: 28,
    need: 'side used sideUsed',
    sw: 24,
    u: [36, 28],
    su: [32, 28],
    f(c, used) {
      const x = c.w - 28;
      c.rect(x + 14, 12, x + 19, 25, GY.m); // the handle it stands on
      c.col(x + 14, 12, 25, GY.l);
      c.col(x + 15, 14, 20, GY.hi);
      c.col(x + 19, 12, 25, GY.d);
      for (let y = 15; y <= 20; y += 2) c.row(y, x + 16, x + 18, GY.d); // the grip
      c.rect(x + 14, 22, x + 19, 25, BK.m); // the battery in its foot
      c.row(22, x + 14, x + 19, BK.l);
      c.row(25, x + 14, x + 19, BK.dd);
      for (let i = 0; i < 3; i++) c.set(x + 15 + i, 24, used ? lite(GRN) : mix(GRN, 0.45));
      tube(c, x + 10, x + 24, 3, [GY.l, GY.hi, GY.hi, GY.l, GY.m, GY.m, GY.m, GY.d, GY.d, GY.dd]); // the barrel
      c.rect(x + 22, 4, x + 24, 11, BK.m); // the motor's cap
      c.row(4, x + 22, x + 24, BK.hi);
      c.row(5, x + 22, x + 24, BK.l);
      dots(c, `${x + 23},7 ${x + 23},9`, BK.dd);
      c.row(11, x + 22, x + 24, BK.dd);
      c.rect(x + 10, 4, x + 11, 11, BK.m); // the collar
      c.row(4, x + 10, x + 11, BK.hi);
      c.row(11, x + 10, x + 11, BK.dd);
      c.rect(x + 7, 7, x + 9, 8, AL.m); // the shaft
      c.row(7, x + 7, x + 9, AL.hi);
      ball(c, x + 2, 5, x + 7, 10, { ...BK, hi: BK.hi, l: BK.l }); // the rubber ball
      c.row(13, x + 14, x + 19, GY.dd);
    },
    s(c, used) {
      const x = (c.w - 24) >> 1;
      c.rect(x + 9, 13, x + 14, 25, GY.m);
      c.col(x + 9, 13, 25, GY.l);
      c.col(x + 10, 15, 20, GY.hi);
      c.col(x + 14, 13, 25, GY.d);
      for (let y = 15; y <= 20; y += 2) c.row(y, x + 11, x + 13, GY.d);
      c.rect(x + 9, 22, x + 14, 25, BK.m);
      c.row(22, x + 9, x + 14, BK.l);
      c.row(25, x + 9, x + 14, BK.dd);
      for (let i = 0; i < 3; i++) c.set(x + 10 + i, 24, used ? lite(GRN) : mix(GRN, 0.45));
      ball(c, x + 5, 2, x + 18, 14, GY); // the barrel, end-on
      c.oval(x + 7, 4, x + 16, 12, BK.d); // the collar
      if (used) for (let y = 4; y <= 12; y++) for (let xx = x + 7; xx <= x + 16; xx++) if ((xx + y) % 2 && c.get(xx, y) === BK.d) c.set(xx, y, BK.l); // the head a blur
      ball(c, x + 9, 5, x + 14, 11, BK); // the ball, pointing at us
      c.row(14, x + 9, x + 14, GY.dd);
    },
    after(c, v, used) {
      if (!used) return;
      if (v === 'used') {
        for (let y = 4; y <= 11; y++) for (let x = 1; x <= 7; x++) if ((x + y) % 2 === 0 && Math.abs(y - 7.5) <= (x < 4 ? 2 : 3.5)) air(c, `${x},${y}`, x < 4 ? BK.hi : BK.l); // the head a blur
        air(c, '0,2 1,2 2,2 3,3 0,13 1,13 2,13 3,12', HAZE);
      } else air(c, '2,3 3,4 1,8 2,8 2,13 3,12 29,3 28,4 30,8 29,8 29,13 28,12 15,0 16,0', HAZE);
    },
  });

  {
    const KB = { l: hex('#a87244'), m: hex('#8a5a34'), d: hex('#5f3d24') },
      CLEAR = hex('#9fb2b4');
    const kib = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c.set(x, y, y === y0 && x % 3 ? KB.l : (x * 3 + y * 5) % 7 < 2 ? KB.l : (x * 3 + y * 5) % 7 === 4 ? KB.d : KB.m);
    };
    put('automatic-cat-feeder', {
      res: 3,
      w: 24,
      h: 30,
      need: 'side used sideUsed',
      sw: 27,
      u: [30, 30],
      f(c, used) {
        const x = (c.w - 24) >> 1;
        c.rect(x + 6, 4, x + 17, 12, CLEAR); // the clear hopper
        c.col(x + 6, 4, 12, GL.hi);
        c.col(x + 17, 4, 12, GL.d);
        kib(c, x + 7, used ? 8 : 6, x + 16, 12);
        dots(c, `${x + 8},5 ${x + 8},7 ${x + 8},8 ${x + 9},5`, GL.hi);
        c.rect(x + 5, 2, x + 18, 3, WH.m); // its lid
        c.row(2, x + 6, x + 17, WH.hi);
        c.row(3, x + 5, x + 18, WH.d);
        rr(c, x + 4, 13, x + 19, 25, WH.m, 2); // the body
        c.row(13, x + 6, x + 17, WH.hi);
        c.col(x + 4, 15, 24, WH.l);
        c.col(x + 18, 15, 24, WH.d);
        scr(c, x + 8, 15, x + 15, 17, used); // the little display
        if (used) dots(c, `${x + 10},16 ${x + 11},16 ${x + 13},16`, SC.pale);
        dots(c, `${x + 9},19 ${x + 14},19`, GY.d);
        c.rect(x + 11, 19, x + 12, 19, used ? lite(GRN) : mix(GRN, 0.45)); // a light
        rr(c, x + 9, 21, x + 14, 24, BK.dd, 1); // the chute
        lathe(c, x + 11.5, [[24, 7], [25, 7], [27, 5]], AL); // the steel bowl
        c.row(24, x + 5, x + 17, AL.hi);
        if (used) {
          kib(c, x + 8, 23, x + 15, 23); // kibble rattling into it
          kib(c, x + 10, 22, x + 13, 22);
          dots(c, `${x + 11},20 ${x + 12},21 ${x + 10},21`, KB.l);
        } else dots(c, `${x + 9},23 ${x + 13},23`, KB.m);
      },
      s(c, used) {
        c.rect(12, 4, 23, 12, CLEAR);
        c.col(12, 4, 12, GL.hi);
        c.col(23, 4, 12, GL.d);
        kib(c, 13, used ? 8 : 6, 22, 12);
        dots(c, '14,5 14,7', GL.hi);
        c.rect(11, 2, 24, 3, WH.m);
        c.row(2, 12, 23, WH.hi);
        c.row(3, 11, 24, WH.d);
        rr(c, 10, 13, 24, 27, WH.m, 2); // the body
        c.row(13, 12, 22, WH.hi);
        c.col(10, 15, 22, WH.l);
        c.col(17, 14, 26, WH.d); // a seam
        c.col(23, 15, 26, WH.d);
        c.rect(7, 17, 10, 20, WH.m); // the chute, over the bowl
        c.row(17, 8, 10, WH.hi);
        c.set(7, 17, WH.l);
        c.row(21, 7, 10, BK.dd);
        c.set(12, 15, used ? lite(GRN) : mix(GRN, 0.45));
        c.rect(4, 27, 12, 27, WH.d); // the tray the bowl sits in
        lathe(c, 7, [[24, 5], [25, 5], [27, 3.5]], AL); // the bowl
        c.row(24, 2, 11, AL.hi);
        if (used) {
          kib(c, 4, 23, 10, 23);
          kib(c, 6, 22, 9, 22);
          dots(c, '8,21 9,20 7,19', KB.l); // kibble falling
        } else dots(c, '5,23 9,23', KB.m);
      },
      after(c, v, used) {
        if (!used || v !== 'used') return;
        air(c, '26,14 27,15 27,16 26,17 28,12 29,13 29,14 29,17 29,18 28,19', WIND); // a little recorded voice
        air(c, '3,14 2,15 2,16 3,17 1,12 0,13 0,14 0,17 0,18 1,19', WIND);
      },
    });
  }

  /* ---------- the small watchers on the walls of a wired house ---------- */
  /** The edge of an ellipse, broken into n dashes: a grille, a ring of slots. */
  const ringDash = (c, x0, y0, x1, y1, col, n) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2,
      ins = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (ins(x, y) && !(ins(x - 1, y) && ins(x + 1, y) && ins(x, y - 1) && ins(x, y + 1)) && Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (2 * Math.PI)) * n) % 2 === 0) c.set(x, y, col);
  };
  /** A dotted arc in the air (degrees, clockwise from the right), on empty pixels only: sound. */
  const arc = (c, cx, cy, r, a0, a1, col) => {
    for (let a = a0; a <= a1; a += 2) {
      const X = Math.round(cx + r * Math.cos((a * Math.PI) / 180)),
        Y = Math.round(cy + r * Math.sin((a * Math.PI) / 180));
      if (!c.get(X, Y)) c.set(X, Y, col);
    }
  };
  /** A cone of light falling from the row y0 (x0..x1) down to y1, widening by k a row; on empty pixels only. */
  const cone = (c, x0, x1, y0, y1, k, col, far, lean = 0) => {
    for (let y = y0; y <= y1; y++) {
      const d = y - y0;
      for (let x = Math.round(x0 - d * k + d * lean); x <= Math.round(x1 + d * k + d * lean); x++)
        if (!c.get(x, y) && (d < (y1 - y0) * 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0)) c.set(x, y, d < (y1 - y0) * 0.45 ? col : far);
    }
  };
  const PL = { hi: hex('#ded8c6'), l: hex('#cfc8b4'), m: hex('#b8b19c'), d: hex('#989280'), dd: hex('#787364') }; // a wall plate, older than what is plugged into it

  put('smart-thermostat-round', {
    res: 4,
    w: 24,
    h: 24,
    need: 'side used sideUsed',
    sw: 16,
    u: [32, 32],
    su: [24, 32],
    f(c, used) {
      const x = (c.w - 24) >> 1,
        y = (c.h - 24) >> 1;
      ball(c, x + 2, y + 2, x + 21, y + 21, AL); // the steel ring you turn
      ring(c, x + 2, y + 2, x + 21, y + 21, AL.hi, 'top');
      c.oval(x + 4, y + 4, x + 19, y + 19, AL.dd);
      c.oval(x + 5, y + 5, x + 18, y + 18, used ? ORA : SC.off); // the glass face
      if (!used) {
        ring(c, x + 5, y + 5, x + 18, y + 18, SC.deep);
        c.line(x + 8, y + 10, x + 11, y + 7, SC.glint);
        c.line(x + 8, y + 12, x + 13, y + 7, SC.glint);
        c.set(x + 8, y + 9, hex('#5a6c74'));
        c.rect(x + 11, y + 16, x + 12, y + 16, hex('#2c3c44')); // the eye that sees you pass
        return;
      }
      ring(c, x + 5, y + 5, x + 18, y + 18, OR.d);
      for (let k = 0; k < 12; k++) c.set(Math.round(x + 11.5 + 5.4 * Math.cos((k * Math.PI) / 6 + 0.26)), Math.round(y + 11.5 + 5.4 * Math.sin((k * Math.PI) / 6 + 0.26)), k > 5 && k < 10 ? hex('#f6e2b4') : OR.hi); // a ring of ticks
      art(c, x + 8, y + 9, ['www.www', '..w.w.w', 'www.w.w', 'w...w.w', 'www.www'], { w: hex('#f6e2b4') }); // a large number
      c.rect(x + 11, y + 16, x + 12, y + 16, OR.d);
    },
    s(c, used) {
      const x = c.w - 16,
        y = (c.h - 24) >> 1;
      c.rect(x + 11, y + 4, x + 13, y + 19, PL.m); // the plate on the wall
      c.col(x + 11, y + 4, y + 19, PL.l);
      c.row(y + 19, x + 11, x + 13, PL.d);
      for (let j = 0; j < 20; j++) c.row(y + 2 + j, x + (j < 1 || j > 18 ? 6 : 5), x + 10, tone(AL, (j - 9.5) / 10)); // a short cylinder
      c.row(y + 3, x + 6, x + 9, AL.hi);
      c.col(x + 9, y + 3, y + 20, AL.dd);
      c.col(x + 10, y + 5, y + 18, AL.d);
      c.col(x + 4, y + 3, y + 20, used ? ORA : SC.off); // the glass, bulging a little
      c.col(x + 3, y + 6, y + 17, used ? OR.hi : SC.off);
      if (used) c.col(x + 3, y + 9, y + 13, hex('#f6e2b4'));
      else dots(c, `${x + 3},${y + 7} ${x + 3},${y + 8} ${x + 4},${y + 5}`, SC.glint);
    },
    after(c, v, used) {
      if (!used) return;
      if (turned(v)) halo(c, 10, 16, 10, 14, ORA, OR.d, (x) => x < 13);
      else halo(c, 15.5, 15.5, 16, 16, ORA, OR.d);
    },
  });

  put('smart-doorbell-camera', {
    res: 4,
    w: 20,
    h: 28,
    need: 'side used sideUsed',
    sw: 16,
    u: [28, 36],
    su: [24, 36],
    f(c, used) {
      const x = (c.w - 20) >> 1,
        y = (c.h - 28) >> 1,
        RING = used ? lite(BLUE) : mix(BLUE, 0.7);
      rr(c, x + 4, y + 2, x + 15, y + 25, BK.m, 3); // the slim body
      c.col(x + 4, y + 5, y + 22, BK.l);
      c.row(y + 2, x + 7, x + 12, BK.hi);
      rr(c, x + 5, y + 3, x + 14, y + 13, BK.d, 2); // the glossy top half
      c.col(x + 5, y + 5, y + 11, BK.l);
      c.row(y + 14, x + 5, x + 14, BK.dd);
      lens(c, x + 6, y + 4, x + 13, y + 11, used);
      c.rect(x + 9, y + 12, x + 10, y + 12, hex('#4a2a30')); // its night lamp
      c.oval(x + 6, y + 16, x + 13, y + 23, RING); // the ringed button
      if (used) dots(c, `${x + 8},${y + 16} ${x + 9},${y + 16} ${x + 7},${y + 17} ${x + 6},${y + 18} ${x + 6},${y + 19} ${x + 12},${y + 22} ${x + 13},${y + 20}`, C.white); // the light running round it
      c.oval(x + 7, y + 17, x + 12, y + 22, BK.d);
      c.oval(x + 8, y + 18, x + 11, y + 21, BK.m);
      c.set(x + 8, y + 19, BK.hi);
      dots(c, `${x + 14},${y + 8} ${x + 14},${y + 9} ${x + 14},${y + 10} ${x + 5},${y + 16} ${x + 5},${y + 17} ${x + 14},${y + 19} ${x + 14},${y + 20} ${x + 14},${y + 21}`, hex('#5a7480')); // rain streaks
      dots(c, `${x + 14},${y + 11} ${x + 5},${y + 18} ${x + 14},${y + 22}`, GL.l);
    },
    s(c, used) {
      const x = c.w - 16,
        y = (c.h - 28) >> 1,
        RING = used ? lite(BLUE) : mix(BLUE, 0.7);
      c.poly([[x + 10, y + 3], [x + 13, y + 3], [x + 13, y + 24], [x + 11, y + 24]], GY.d); // the wedge that angles it off the frame
      c.col(x + 13, y + 3, y + 24, GY.dd);
      rr(c, x + 5, y + 2, x + 9, y + 25, BK.m, 1); // a thin profile
      c.col(x + 5, y + 3, y + 24, BK.hi);
      c.col(x + 6, y + 3, y + 24, BK.l);
      c.col(x + 9, y + 3, y + 24, BK.d);
      c.row(y + 14, x + 6, x + 9, BK.dd);
      c.rect(x + 4, y + 5, x + 4, y + 10, LENS.glass); // the lens, bulging
      c.set(x + 4, y + 6, LENS.glint);
      c.rect(x + 4, y + 17, x + 4, y + 22, RING); // the button
      c.rect(x + 3, y + 18, x + 3, y + 21, BK.l);
      if (used) c.set(x + 4, y + 17, C.white);
      dots(c, `${x + 7},${y + 7} ${x + 7},${y + 8} ${x + 8},${y + 18} ${x + 8},${y + 19}`, hex('#5a7480'));
    },
    after(c, v, used) {
      if (!used) return;
      const y = (c.h - 28) >> 1;
      if (turned(v)) halo(c, 9, y + 19.5, 9, 10, BLUE, SC.air, (x) => x < 12);
      else halo(c, 13.5, y + 19.5, 13, 12, BLUE, SC.air);
    },
  });

  put('smart-lock-keypad', {
    res: 3,
    w: 18,
    h: 27,
    need: 'side used sideUsed',
    sw: 15,
    u: [24, 30],
    su: [21, 30],
    f(c, used) {
      const x = (c.w - 18) >> 1,
        o = c.h - 27;
      rr(c, x + 4, o + 2, x + 14, o + 16, BK.d, 1); // the glass panel
      c.col(x + 4, o + 3, o + 15, BK.l);
      c.row(o + 2, x + 5, x + 13, BK.hi);
      c.row(o + 16, x + 5, x + 13, BK.dd);
      if (!used) dots(c, `${x + 6},${o + 4} ${x + 5},${o + 5} ${x + 7},${o + 4} ${x + 5},${o + 6}`, SC.glint);
      c.rect(x + 9, o + 4, x + 10, o + 4, used ? lite(GRN) : BK.m); // the light
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) c.set(x + 6 + i * 3, o + 7 + j * 2, used ? lite(BLUE) : hex('#56626c')); // the number dots
      if (used) dots(c, `${x + 9},${o + 9} ${x + 12},${o + 13}`, C.white);
      c.rect(x + 6, o + 17, x + 12, o + 24, AL.d); // the plate below
      c.col(x + 6, o + 17, o + 24, AL.m);
      c.oval(x + 6, o + 16, x + 12, o + 21, AL.m); // the rose of the handle
      ring(c, x + 6, o + 16, x + 12, o + 21, AL.hi, 'top');
      if (!used) {
        c.rect(x + 9, o + 18, x + 15, o + 19, AL.l); // the lever
        c.row(o + 18, x + 9, x + 15, AL.hi);
        c.set(x + 15, o + 20, AL.d);
      } else {
        c.line(x + 9, o + 18, x + 14, o + 22, AL.hi); // ...turning
        c.line(x + 9, o + 19, x + 14, o + 23, AL.l);
        c.line(x + 9, o + 20, x + 13, o + 23, AL.d);
      }
      c.rect(x + 9, o + 22, x + 9, o + 23, BK.dd); // the key hole
      dots(c, `${x + 8},${o + 22} ${x + 10},${o + 23} ${x + 8},${o + 24} ${x + 11},${o + 22}`, AL.hi); // scratched all round
    },
    s(c, used) {
      const x = c.w - 15,
        o = c.h - 27;
      c.rect(x + 11, o + 3, x + 12, o + 24, AL.d); // the plate on the door's edge
      c.col(x + 12, o + 3, o + 24, AL.dd);
      c.rect(x + 9, o + 2, x + 10, o + 16, BK.m); // the panel, thin
      c.col(x + 9, o + 2, o + 16, used ? mix(BLUE, 0.8) : BK.hi);
      c.set(x + 9, o + 4, used ? lite(GRN) : BK.l);
      c.rect(x + 9, o + 17, x + 10, o + 24, AL.m);
      c.rect(x + 8, o + 16, x + 10, o + 21, AL.m); // the rose
      c.col(x + 8, o + 16, o + 21, AL.hi);
      c.rect(x + 5, o + 18, x + 7, o + 19, AL.l); // the neck of the handle
      c.row(o + 18, x + 5, x + 7, AL.hi);
      const h = used ? o + 19 : o + 17;
      c.rect(x + 2, h, x + 4, h + 3, AL.l); // the lever, sticking out
      c.row(h, x + 2, x + 4, AL.hi);
      c.row(h + 3, x + 2, x + 4, AL.d);
      c.col(x + 2, h + 1, h + 2, AL.hi);
    },
    after(c, v, used) {
      if (!used) return;
      const o = c.h - 27;
      if (turned(v)) halo(c, 9, o + 4, 5, 5, GRN, hex('#4a6a44'), (x) => x < 13);
      else halo(c, 12.5, o + 2, 7, 5, GRN, hex('#4a6a44'));
    },
  });

  {
    const COT = { l: hex('#a8b8a0'), m: hex('#6f8a70'), d: hex('#4a6452'), dd: hex('#34483c') };
    const cam = (c, x, o) => {
      c.rect(x + 6, o + 13, x + 9, o + 15, WH.d); // the stand
      c.col(x + 6, o + 13, o + 15, WH.m);
      rr(c, x + 3, o + 16, x + 12, o + 18, WH.m, 1);
      c.row(o + 16, x + 4, x + 11, WH.hi);
      c.row(o + 18, x + 4, x + 11, WH.d);
      ball(c, x + 2, o + 2, x + 13, o + 13, WH); // the round camera
    };
    put('baby-monitor-camera', {
      res: 3,
      w: 27,
      h: 21,
      need: 'side used sideUsed',
      sw: 24,
      u: [36, 24],
      su: [30, 24],
      f(c, used) {
        const x = (c.w - 27) >> 1,
          o = c.h - 21;
        cam(c, x, o);
        c.oval(x + 4, o + 4, x + 11, o + 11, WH.d);
        lens(c, x + 5, o + 5, x + 10, o + 10, false);
        if (used) dots(c, `${x + 7},${o + 4} ${x + 8},${o + 11} ${x + 4},${o + 7} ${x + 11},${o + 8} ${x + 5},${o + 5} ${x + 10},${o + 5} ${x + 5},${o + 10} ${x + 10},${o + 10}`, hex('#d8604a')); // the dots that see in the dark
        c.col(x + 23, o + 2, o + 6, BK.l); // the parent unit: its aerial
        rr(c, x + 15, o + 6, x + 24, o + 18, WH.m, 1);
        c.row(o + 6, x + 16, x + 23, WH.hi);
        c.col(x + 15, o + 7, o + 17, WH.l);
        c.row(o + 18, x + 16, x + 23, WH.d);
        if (used) {
          c.rect(x + 16, o + 8, x + 23, o + 13, COT.m); // a grey-green cot
          c.rect(x + 16, o + 8, x + 23, o + 9, COT.d);
          c.frame(x + 17, o + 10, x + 22, o + 13, COT.dd);
          for (const bx of [x + 19, x + 21]) c.col(bx, o + 11, o + 13, COT.dd);
          dots(c, `${x + 18},${o + 11} ${x + 20},${o + 11} ${x + 20},${o + 12}`, COT.l);
        } else scr(c, x + 16, o + 8, x + 23, o + 13, false);
        dots(c, `${x + 17},${o + 16} ${x + 19},${o + 16}`, GY.m);
        c.set(x + 22, o + 16, used ? lite(GRN) : mix(GRN, 0.45));
        c.row(o + 15, x + 17, x + 20, WH.d); // its speaker
      },
      s(c, used) {
        const x = (c.w - 24) >> 1,
          o = c.h - 21;
        cam(c, x, o);
        c.oval(x + 1, o + 4, x + 5, o + 11, WH.d); // the lens, turned away to the left
        c.oval(x + 1, o + 5, x + 3, o + 10, LENS.glass);
        c.set(x + 2, o + 6, LENS.glint);
        if (used) dots(c, `${x + 3},${o + 4} ${x + 4},${o + 6} ${x + 4},${o + 9} ${x + 3},${o + 11}`, hex('#d8604a'));
        c.col(x + 19, o + 2, o + 6, BK.l);
        c.rect(x + 17, o + 6, x + 19, o + 18, WH.m); // the screen, edge-on
        c.col(x + 17, o + 7, o + 14, used ? COT.l : SC.off);
        c.col(x + 19, o + 6, o + 18, WH.d);
        c.row(o + 6, x + 17, x + 19, WH.hi);
        c.line(x + 20, o + 13, x + 22, o + 18, WH.d); // its little prop
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 21,
          x = turned(v) ? (c.w - 24) >> 1 : (c.w - 27) >> 1;
        if (turned(v)) {
          halo(c, x, o + 7.5, 5, 8, hex('#a03c34'), hex('#7a2c2a'), (X) => X < x + 2);
          air(c, `${x + 15},${o + 8} ${x + 14},${o + 10} ${x + 15},${o + 12}`, COT.m);
        } else {
          halo(c, x + 7.5, o + 7.5, 10, 10, hex('#a03c34'), hex('#7a2c2a'), (X) => X < x + 15);
          halo(c, x + 20, o + 10, 9, 9, COT.m, COT.d, (X) => X > x + 25);
        }
      },
    });
  }

  put('smart-plug-socket', {
    res: 4,
    w: 20,
    h: 24,
    need: 'side used sideUsed',
    u: [28, 32],
    su: [28, 32],
    f(c, used) {
      const x = (c.w - 20) >> 1,
        y = (c.h - 24) >> 1;
      rr(c, x + 2, y + 2, x + 17, y + 21, PL.m, 1); // the socket on the wall
      c.row(y + 2, x + 3, x + 16, PL.hi);
      c.col(x + 2, y + 3, y + 20, PL.l);
      c.row(y + 21, x + 3, x + 16, PL.dd);
      dots(c, `${x + 3},${y + 11} ${x + 16},${y + 11}`, AL.dd); // its screws
      c.rect(x + 5, y + 18, x + 16, y + 19, PL.dd); // the shadow of the plug
      rr(c, x + 4, y + 4, x + 15, y + 17, WH.l, 2); // the chunky plug
      c.row(y + 4, x + 6, x + 13, WH.hi);
      c.col(x + 4, y + 6, y + 15, WH.hi);
      c.col(x + 15, y + 6, y + 15, WH.d);
      c.row(y + 17, x + 6, x + 13, WH.d);
      c.oval(x + 7, y + 5, x + 12, y + 10, used ? lite(GRN) : GY.m); // the button and its light ring
      c.oval(x + 8, y + 6, x + 11, y + 9, WH.m);
      c.set(x + 8, y + 7, WH.hi);
      if (used) dots(c, `${x + 7},${y + 7} ${x + 9},${y + 5}`, C.white);
      rr(c, x + 7, y + 12, x + 12, y + 16, BK.m, 1); // the lamp's plug in it
      c.row(y + 12, x + 8, x + 11, BK.hi);
      c.col(x + 7, y + 13, y + 15, BK.l);
      c.rect(x + 9, y + 17, x + 10, c.h - 3, BK.d); // and its cable
      c.col(x + 9, y + 17, c.h - 3, BK.l);
    },
    s(c, used) {
      const x = c.w - 20,
        y = (c.h - 24) >> 1;
      c.rect(x + 15, y + 2, x + 17, y + 21, PL.m); // the socket, edge-on
      c.col(x + 15, y + 2, y + 21, PL.hi);
      c.col(x + 17, y + 2, y + 21, PL.d);
      rr(c, x + 7, y + 4, x + 16, y + 17, WH.m, 2); // the plug, sticking out
      c.rect(x + 13, y + 4, x + 14, y + 17, WH.m);
      c.row(y + 4, x + 9, x + 14, WH.hi);
      c.col(x + 7, y + 6, y + 15, WH.hi);
      c.col(x + 8, y + 6, y + 15, WH.l);
      c.row(y + 17, x + 9, x + 14, WH.dd);
      c.col(x + 12, y + 5, y + 16, WH.d); // a seam
      c.rect(x + 6, y + 6, x + 6, y + 9, used ? lite(GRN) : GY.m); // the button
      c.rect(x + 5, y + 7, x + 5, y + 8, WH.m);
      rr(c, x + 3, y + 12, x + 6, y + 16, BK.m, 1); // the lamp's plug
      c.row(y + 12, x + 4, x + 6, BK.hi);
      c.rect(x + 3, y + 16, x + 4, c.h - 3, BK.d); // its cable, drooping
      c.col(x + 3, y + 16, c.h - 3, BK.l);
    },
    after(c, v, used) {
      if (!used) return;
      const y = (c.h - 24) >> 1;
      if (turned(v)) {
        halo(c, c.w - 16, y + 7.5, 8, 7, GRN, hex('#4a6a44'), (x) => x < c.w - 15);
        air(c, `2,${y + 2} 3,${y + 3} 1,${y + 7} 2,${y + 7}`, WIND);
      } else {
        halo(c, 13.5, y + 7.5, 13, 9, GRN, hex('#4a6a44'), (x, yy) => yy < y + 2 || x < 4 || x > 23);
        air(c, `1,${y + 1} 2,${y + 2} 26,${y + 1} 25,${y + 2} 13,0 14,0`, WIND); // a click
      }
    },
  });

  {
    const FR = { hi: hex('#f0ece0'), l: hex('#dcd8ca'), m: hex('#c4c0b2'), d: hex('#a4a094'), dd: hex('#86837a') }, // frosted glass
      LIT = { hi: hex('#ecd4f4'), l: hex('#c09ae0'), m: hex('#9a6cc8'), d: hex('#b04a78'), dd: hex('#a83a48') }; // violet, going over to red
    put('smart-bulb-colour', {
      res: 3,
      w: 15,
      h: 27,
      need: 'side used sideUsed',
      u: [27, 33],
      f(c, used) {
        const x = (c.w - 15) >> 1,
          k = used ? 3 : 0;
        c.rect(x + 4, 2, x + 10, 3, WH.m); // the ceiling rose
        c.row(2, x + 4, x + 10, WH.hi);
        c.row(3, x + 5, x + 9, WH.d);
        c.col(x + 7, 4, 10 + k, GY.d); // the flex
        dots(c, `${x + 7},5 ${x + 7},8`, GY.l);
        c.rect(x + 5, 11 + k, x + 9, 14 + k, WH.m); // the white collar
        c.col(x + 5, 11 + k, 14 + k, WH.hi);
        c.col(x + 9, 11 + k, 14 + k, WH.d);
        c.row(12 + k, x + 5, x + 9, WH.d);
        c.row(11 + k, x + 6, x + 8, WH.l);
        ball(c, x + 2, 14 + k, x + 12, 24 + k, used ? LIT : FR); // the bulb
        c.row(14 + k, x + 5, x + 9, used ? LIT.m : FR.d);
        if (used) dots(c, `${x + 5},${17 + k} ${x + 6},${16 + k}`, C.white);
        else dots(c, `${x + 7},${23 + k} ${x + 8},${23 + k}`, FR.dd);
      },
      after(c, v, used) {
        if (!used) return;
        halo(c, 13, 22, 13, 12, hex('#8a5cb8'), hex('#6a4a90'), (x, y) => y < 23);
        halo(c, 13, 22, 13, 9, hex('#a8404e'), hex('#7c3040'), (x, y) => y >= 23);
      },
    });
  }

  {
    const WEB = hex('#8e9c9e'),
      SMOKE = hex('#6c6a72');
    put('smoke-alarm-modern', {
      res: 4,
      w: 24,
      h: 24,
      need: 'side used sideUsed',
      sw: 28,
      sh: 16,
      u: [40, 40],
      su: [44, 32],
      f(c, used) {
        const x = (c.w - 24) >> 1,
          y = (c.h - 24) >> 1;
        c.oval(x + 2, y + 2, x + 21, y + 21, WH.m); // the dome, seen from below
        ring(c, x + 2, y + 2, x + 21, y + 21, WH.d, 'bot');
        c.oval(x + 3, y + 3, x + 19, y + 19, WH.l);
        ring(c, x + 3, y + 3, x + 20, y + 20, WH.hi, 'top');
        c.oval(x + 5, y + 5, x + 18, y + 18, WH.m);
        ringDash(c, x + 5, y + 5, x + 18, y + 18, WH.dd, 12); // its grille of slots
        ringDash(c, x + 7, y + 7, x + 16, y + 16, WH.dd, 12);
        c.oval(x + 9, y + 9, x + 14, y + 14, WH.hi); // the test button
        ring(c, x + 9, y + 9, x + 14, y + 14, WH.d);
        c.set(x + 10, y + 10, C.white);
        if (used) {
          c.rect(x + 11, y + 3, x + 12, y + 4, hex('#e2583c')); // flashing
          c.set(x + 11, y + 3, hex('#f4b090'));
        } else c.set(x + 11, y + 4, GRN);
      },
      s(c, used) {
        const x = (c.w - 28) >> 1,
          y = (c.h - 16) >> 1;
        c.rect(x + 3, y + 2, x + 24, y + 3, WH.d); // the base on the ceiling
        [
          [2, WH.hi],
          [2, WH.l],
          [2, WH.m],
          [2, WH.m],
          [3, WH.m],
          [4, WH.d],
          [6, WH.d],
          [9, WH.dd],
        ].forEach(([i, t], j) => c.row(y + 4 + j, x + i, x + 27 - i, t)); // a shallow dome
        c.col(x + 2, y + 5, y + 7, WH.hi);
        c.row(y + 4, x + 3, x + 12, hex('#f0ece0'));
        for (let xx = x + 4; xx <= x + 22; xx += 3) c.rect(xx, y + 6, xx + 1, y + 6, WH.dd); // the slots
        for (let xx = x + 6; xx <= x + 20; xx += 3) c.rect(xx, y + 8, xx + 1, y + 8, WH.dd);
        c.rect(x + 11, y + 12, x + 16, y + 13, WH.m); // the test button
        c.row(y + 13, x + 11, x + 16, WH.d);
        if (used) {
          c.rect(x + 21, y + 9, x + 22, y + 10, hex('#e2583c'));
          c.set(x + 21, y + 9, hex('#f4b090'));
        } else c.set(x + 21, y + 9, GRN);
      },
      after(c, v, used) {
        const x = turned(v) ? (c.w - 28) >> 1 : (c.w - 24) >> 1,
          y = turned(v) ? (c.h - 16) >> 1 : (c.h - 24) >> 1;
        if (turned(v)) air(c, `${x},${y} ${x + 1},${y + 1} ${x + 3},${y} ${x},${y + 3} ${x},${y + 5} ${x + 1},${y + 4} ${x + 26},${y} ${x + 27},${y + 1} ${x + 27},${y + 3}`, WEB); // a cobweb
        else air(c, `${x + 23},${y} ${x + 22},${y + 1} ${x + 21},${y} ${x + 19},${y} ${x + 23},${y + 2} ${x + 23},${y + 4} ${x + 20},${y + 1} ${x + 22},${y + 3} ${x},${y + 23} ${x + 1},${y + 22}`, WEB);
        if (!used) return;
        if (turned(v)) {
          const cx = c.w / 2 - 0.5,
            cy = y + 8;
          for (const [r, s] of [[17, 16], [20, 11]]) {
            arc(c, cx, cy, r, -s, s + 8, WIND); // shrieking
            arc(c, cx, cy, r, 172 - s, 180 + s, WIND);
          }
          arc(c, cx, cy, 11, 70, 110, WIND);
          arc(c, cx, cy, 14, 76, 104, WIND);
          halo(c, x + 22, y + 10, 5, 5, hex('#a03c34'), hex('#7a2c2a'));
          haze(c, x + 5, y - 1, 1, SMOKE); // a wisp of smoke
          haze(c, x + 9, y, 2, SMOKE, 2);
        } else {
          for (const [r, s] of [[14, 22], [17, 15]])
            for (const a of [0, 90, 180]) arc(c, 19.5, 19.5, r, a - s, a + s, WIND);
          halo(c, x + 11.5, y + 1, 5, 4, hex('#a03c34'), hex('#7a2c2a'));
          haze(c, 10, 8, 1, SMOKE);
          haze(c, 29, 7, 1, SMOKE, 3);
          haze(c, 14, 5, 0, SMOKE, 1);
        }
      },
    });
  }

  {
    const NEST = { l: hex('#b0a07c'), m: hex('#96866a'), d: hex('#76684e'), dd: hex('#4e4434') },
      BLAZE = hex('#f6f2dc');
    const nest = (c, x, y) => {
      ball(c, x, y, x + 5, y + 7, { hi: NEST.l, l: NEST.l, m: NEST.m, d: NEST.d, dd: NEST.d }); // a wasp nest
      c.row(y + 2, x + 1, x + 4, NEST.d);
      c.row(y + 4, x, x + 4, NEST.d);
      c.row(y + 6, x + 1, x + 3, NEST.d);
      c.set(x + 2, y + 7, NEST.dd);
      c.set(x + 3, y + 5, NEST.dd);
    };
    put('smart-floodlight-camera', {
      res: 3,
      w: 27,
      h: 21,
      need: 'side used sideUsed',
      sw: 18,
      u: [39, 42],
      su: [36, 42],
      f(c, used) {
        const x = (c.w - 27) >> 1;
        c.rect(x + 9, 5, x + 17, 6, BK.d); // the arms
        c.row(5, x + 9, x + 17, BK.l);
        for (const lx of [x + 2, x + 16]) {
          rr(c, lx, 2, lx + 8, 9, BK.m, 1); // a square lamp
          c.row(2, lx + 1, lx + 7, BK.hi);
          c.col(lx, 3, 8, BK.l);
          c.rect(lx + 1, 3, lx + 7, 8, used ? BLAZE : GY.d);
          if (used) c.frame(lx + 1, 3, lx + 7, 8, C.glow);
          else {
            for (let yy = 4; yy <= 7; yy += 2) for (let xx = lx + 2; xx <= lx + 6; xx += 2) c.set(xx, yy, GY.hi); // its rows of lamps
            c.row(8, lx + 1, lx + 7, GY.dd);
          }
        }
        rr(c, x + 11, 3, x + 15, 9, BK.m, 1); // the mount
        c.col(x + 11, 4, 8, BK.l);
        ball(c, x + 9, 9, x + 17, 17, BK); // the round camera
        lens(c, x + 10, 10, x + 16, 16, used);
        nest(c, x + 19, 11);
        c.rect(x + 21, 10, x + 22, 10, NEST.dd);
      },
      s(c, used) {
        const x = c.w - 18;
        c.rect(x + 13, 3, x + 15, 17, BK.d); // the plate on the wall
        c.col(x + 13, 3, 17, BK.l);
        c.rect(x + 9, 5, x + 12, 6, BK.m);
        c.row(5, x + 9, x + 12, BK.hi);
        c.poly([[x + 2, 6], [x + 7, 2], [x + 10, 5], [x + 5, 9]], BK.m); // a lamp, tilted down
        c.line(x + 2, 6, x + 7, 2, BK.hi);
        c.line(x + 3, 6, x + 7, 3, BK.l);
        c.line(x + 3, 8, x + 5, 10, used ? BLAZE : GY.d);
        c.line(x + 2, 7, x + 4, 9, used ? C.glow : GY.dd);
        ball(c, x + 7, 9, x + 14, 16, BK);
        c.oval(x + 6, 10, x + 9, 15, LENS.rim); // the lens, looking out
        c.oval(x + 6, 11, x + 7, 14, LENS.glass);
        c.set(x + 6, 12, used ? C.white : LENS.glint);
        nest(c, x + 10, 11);
      },
      after(c, v, used) {
        if (!used) return;
        if (turned(v)) {
          cone(c, c.w - 17, c.w - 13, 9, 39, 0.3, C.glow, hex('#a8a070'), -0.35);
        } else {
          const x = (c.w - 27) >> 1;
          cone(c, x + 2, x + 10, 10, 39, 0.16, C.glow, hex('#a8a070'), -0.1); // two cones of light falling
          cone(c, x + 16, x + 24, 10, 39, 0.16, C.glow, hex('#a8a070'), 0.1);
          air(c, `${x + 1},0 ${x + 6},0 ${x + 11},0 ${x + 15},0 ${x + 20},0 ${x + 25},0 ${x},4 ${x + 26},4`, C.glow);
        }
      },
    });
  }

  {
    const TREAT = { l: hex('#b8854e'), m: hex('#96663a'), d: hex('#6a4628') };
    const treat = (c, x, y) => {
      c.rect(x, y, x + 2, y + 1, TREAT.m); // a treat, flying
      c.row(y, x, x + 1, TREAT.l);
      c.set(x + 2, y + 1, TREAT.d);
    };
    const body = (c, x, o) => {
      rr(c, x + 3, o + 2, x + 17, o + 24, WH.m, 4);
      c.row(o + 2, x + 7, x + 13, WH.hi);
      c.col(x + 3, o + 6, o + 20, WH.l);
      c.col(x + 4, o + 5, o + 14, WH.hi);
      c.col(x + 16, o + 5, o + 21, WH.d);
      c.row(o + 24, x + 7, x + 13, WH.dd);
      c.row(o + 23, x + 5, x + 15, WH.d);
      c.row(o + 4, x + 5, x + 15, WH.d); // the lid of the treat hopper
    };
    put('pet-camera-treat', {
      res: 3,
      w: 21,
      h: 27,
      need: 'side used sideUsed',
      u: [36, 30],
      su: [36, 30],
      f(c, used) {
        const o = c.h - 27;
        body(c, 0, o);
        rr(c, 5, o + 6, 15, o + 14, BK.d, 3); // the dark face
        c.row(o + 6, 8, 12, BK.l);
        lens(c, 7, o + 7, 13, o + 13, used);
        c.set(10, o + 16, used ? lite(BLUE) : GY.m); // a light
        rr(c, 6, o + 18, 14, o + 21, BK.dd, 1); // the treat slot
        c.row(o + 22, 7, 13, WH.hi);
        c.row(o + 18, 7, 13, C.K);
        dots(c, `5,${o + 16} 6,${o + 17} 5,${o + 18} 13,${o + 16} 14,${o + 17} 12,${o + 15}`, WH.d); // nose smears
        dots(c, `6,${o + 16} 14,${o + 16}`, WH.dd);
        if (!used) return;
        c.rect(9, o + 19, 10, o + 20, TREAT.d);
        treat(c, 24, o + 9);
        treat(c, 30, o + 15);
      },
      s(c, used) {
        const x = c.w - 21,
          o = c.h - 27;
        body(c, x, o);
        c.col(x + 10, o + 5, o + 22, WH.d); // a seam
        rr(c, x + 2, o + 7, x + 5, o + 13, BK.d, 1); // the face, turned to the left
        c.col(x + 2, o + 8, o + 12, LENS.glass);
        c.set(x + 2, o + 9, used ? C.white : LENS.glint);
        c.set(x + 3, o + 16, used ? lite(BLUE) : GY.m);
        c.rect(x + 3, o + 18, x + 5, o + 21, BK.dd); // the slot
        c.row(o + 22, x + 4, x + 6, WH.hi);
        if (!used) return;
        treat(c, x - 6, o + 12);
        treat(c, x - 12, o + 6);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 27;
        if (turned(v)) {
          const x = c.w - 21;
          air(c, `${x - 1},${o + 18} ${x - 2},${o + 16} ${x - 8},${o + 9} ${x - 9},${o + 8} ${x - 13},${o + 12} ${x - 14},${o + 13}`, HAZE);
          halo(c, x + 3, o + 16, 4, 3, BLUE, SC.air, (X) => X < x + 1);
        } else air(c, `19,${o + 17} 21,${o + 14} 22,${o + 13} 28,${o + 9} 29,${o + 10} 34,${o + 18} 34,${o + 20}`, HAZE);
      },
    });
  }

  /* ---------- the heavier machines of the worktop, the drive and the bathroom floor ---------- */
  {
    const CHIP = { hi: hex('#f0d078'), l: hex('#dcb450'), m: hex('#c0963a'), d: hex('#8a6426') },
      GREASE = hex('#8a8262');
    /** A heap of golden chips in the box. */
    const chips = (c, x0, x1, y0, y1, seed) => {
      const r = rnd(seed);
      c.rect(x0, y0 + 1, x1, y1, CHIP.d);
      for (let i = 0; i < (x1 - x0) * 1.6; i++) {
        const x = x0 + Math.floor(r() * (x1 - x0 - 1)),
          y = y0 + Math.floor(r() * (y1 - y0 + 1)),
          col = [CHIP.hi, CHIP.l, CHIP.m][i % 3];
        if (r() < 0.6) c.row(y, x, x + 2 > x1 ? x1 : x + 2, col);
        else c.col(x, Math.max(y0, y - 1), y + 1 > y1 ? y1 : y + 1, col);
      }
    };
    put('air-fryer', {
      res: 3,
      w: 30,
      h: 33,
      need: 'side used sideUsed',
      u: [30, 48],
      su: [42, 45],
      f(c, used) {
        const o = c.h - 33;
        rr(c, 3, o + 2, 26, o + 30, BK.m, 4); // the rounded body
        c.row(o + 2, 7, 22, BK.hi);
        c.col(3, o + 6, o + 26, BK.l);
        c.col(5, o + 6, o + 11, BK.hi);
        c.col(25, o + 6, o + 26, BK.d);
        rr(c, 8, o + 4, 21, o + 8, SC.off, 1); // the touch panel
        if (used) {
          for (let x = 9; x <= 20; x += 2) c.set(x, o + 7, ORA);
          c.rect(13, o + 5, 16, o + 5, hex('#f6e2b4'));
          dots(c, `10,${o + 5} 19,${o + 5}`, OR.hi);
        } else dots(c, `10,${o + 5} 9,${o + 6} 11,${o + 5} 13,${o + 7} 15,${o + 7} 17,${o + 7}`, SC.glint);
        c.row(o + 12, 4, 25, BK.dd); // the edge of the drawer
        const h = used ? 4 : 0;
        if (used) {
          c.rect(4, o + 13, 25, o + 17, BK.dd);
          chips(c, 5, 24, o + 11, o + 17, 5); // golden chips in the basket
          rr(c, 2, o + 17, 27, o + 30, BK.m, 2); // the drawer, pulled out towards us
          c.row(o + 17, 4, 25, BK.hi);
          c.col(2, o + 19, o + 28, BK.l);
          dots(c, `9,${o + 9} 10,${o + 8} 10,${o + 6} 19,${o + 9} 18,${o + 8} 18,${o + 5} 14,${o + 10} 15,${o + 9} 14,${o + 3}`, GY.l); // steam, over the black
        } else {
          c.row(o + 13, 5, 24, BK.l);
          c.col(5, o + 14, o + 27, BK.d);
          c.col(24, o + 14, o + 27, BK.d);
          c.row(o + 28, 5, 24, BK.dd);
        }
        rr(c, 11, o + 16 + h, 18, o + 23 + h, BK.l, 1); // the handle
        c.row(o + 16 + h, 12, 17, BK.hi);
        c.col(11, o + 17 + h, o + 22 + h, BK.hi);
        c.rect(12, o + 22 + h, 18, o + 23 + h, BK.d);
        c.row(o + 24 + h, 12, 18, BK.dd);
        dots(c, `13,${o + 18 + h} 14,${o + 19 + h} 16,${o + 18 + h} 15,${o + 20 + h}`, GREASE); // greasy
        c.rect(6, o + 30, 9, o + 30, BK.dd); // feet
        c.rect(20, o + 30, 23, o + 30, BK.dd);
      },
      s(c, used) {
        const x = c.w - 30,
          o = c.h - 33;
        rr(c, x + 6, o + 2, x + 27, o + 30, BK.m, 4);
        c.row(o + 2, x + 10, x + 23, BK.hi);
        c.col(x + 6, o + 6, o + 26, BK.l);
        c.col(x + 26, o + 6, o + 26, BK.d);
        c.line(x + 7, o + 8, x + 10, o + 3, used ? ORA : SC.glint); // the panel, on the slope of the top
        c.line(x + 8, o + 8, x + 11, o + 3, SC.off);
        for (let y = o + 6; y <= o + 10; y += 2) c.row(y, x + 21, x + 25, BK.dd); // the vent at the back
        c.row(o + 12, x + 6, x + 27, BK.dd);
        c.rect(x + 9, o + 30, x + 12, o + 30, BK.dd);
        c.rect(x + 21, o + 30, x + 24, o + 30, BK.dd);
        const d = used ? 10 : 0;
        if (used) {
          c.rect(x + 7, o + 13, x + 14, o + 28, BK.dd); // the hollow it came out of
          c.rect(x - 4, o + 14, x + 11, o + 28, BK.m); // the drawer, open
          c.row(o + 14, x - 4, x + 11, BK.hi);
          c.col(x - 4, o + 15, o + 27, BK.l);
          c.row(o + 28, x - 4, x + 11, BK.dd);
          c.col(x + 11, o + 15, o + 27, BK.d);
          chips(c, x - 3, x + 9, o + 11, o + 13, 9);
        } else {
          c.col(x + 14, o + 13, o + 28, BK.dd);
          c.row(o + 28, x + 6, x + 14, BK.dd);
          c.row(o + 13, x + 7, x + 13, BK.l);
        }
        c.rect(x + 2 - d, o + 18, x + 6 - d, o + 20, BK.l); // the handle, sticking out
        c.row(o + 18, x + 2 - d, x + 6 - d, BK.hi);
        c.rect(x + 2 - d, o + 21, x + 3 - d, o + 23, BK.l);
        c.col(x + 2 - d, o + 19, o + 23, BK.hi);
        c.set(x + 4 - d, o + 19, GREASE);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 33;
        if (turned(v)) {
          const x = c.w - 30;
          haze(c, x - 2, o + 8, 2, FO.m);
          haze(c, x + 2, o + 8, 3, FO.d, 2);
          haze(c, x - 6, o + 9, 5, FO.d, 4);
        } else {
          haze(c, 10, o - 1, 2, FO.m);
          haze(c, 14, o - 1, 4, FO.d, 3);
          haze(c, 18, o - 1, 3, FO.m, 1);
        }
      },
    });
  }

  {
    const COFFEE = hex('#4a2f22'),
      CLEAR = hex('#9fb2b4');
    const cup = (c, x, y, full) => {
      c.rect(x, y, x + 5, y + 5, WH.l); // a cup under the spout
      c.row(y, x, x + 5, full ? COFFEE : WH.hi);
      if (full) dots(c, `${x},${y} ${x + 5},${y}`, WH.hi);
      c.col(x + 5, y + 1, y + 4, WH.d);
      c.row(y + 5, x + 1, x + 4, WH.d);
      c.clear(x, y + 5);
      c.clear(x + 5, y + 5);
      c.row(y + 6, x + 1, x + 4, WH.dd);
    };
    put('pod-coffee-machine', {
      res: 3,
      w: 24,
      h: 33,
      need: 'side used sideUsed',
      sw: 30,
      u: [24, 42],
      su: [33, 42],
      f(c, used) {
        const o = c.h - 33;
        c.rect(4, o + 8, 19, o + 26, GL.m); // the tank, showing behind
        c.rect(4, o + 8, 19, o + 12, CLEAR);
        c.col(4, o + 8, o + 26, GL.l);
        c.col(19, o + 8, o + 26, GL.d);
        c.row(o + 13, 4, 19, GL.hi);
        rr(c, 6, o + 4, 17, o + 30, GY.m, 2); // the slim machine
        c.row(o + 4, 8, 15, GY.hi);
        c.col(6, o + 6, o + 28, GY.l);
        c.col(7, o + 6, o + 11, GY.hi);
        c.col(17, o + 6, o + 28, GY.d);
        c.rect(8, o + 2, 15, o + 3, AL.m); // the lever on top
        c.row(o + 2, 8, 15, AL.hi);
        c.row(o + 3, 9, 15, AL.d);
        c.frame(10, o + 7, 13, o + 10, GY.d); // the button and its light
        c.rect(11, o + 8, 12, o + 9, used ? lite(AMB) : GY.dd);
        c.rect(8, o + 13, 15, o + 26, BK.dd); // the hollow
        c.row(o + 13, 8, 15, C.K);
        c.rect(10, o + 13, 13, o + 15, GY.d); // the spout
        c.row(o + 15, 11, 12, BK.dd);
        c.col(10, o + 13, o + 15, GY.l);
        cup(c, 9, o + 20, used);
        c.rect(15, o + 21, 16, o + 23, WH.m); // its handle
        c.set(15, o + 22, BK.dd);
        if (used) {
          c.col(11, o + 16, o + 19, COFFEE); // dark coffee streaming
          c.col(12, o + 16, o + 19, dark(COFFEE));
          dots(c, `9,${o + 18} 9,${o + 17} 14,${o + 18} 14,${o + 16} 14,${o + 15}`, FO.dd); // steam
          dots(c, `9,${o + 11} 9,${o + 9} 10,${o + 6} 14,${o + 12} 15,${o + 10} 14,${o + 6}`, GY.hi);
        }
        c.rect(4, o + 27, 19, o + 30, GY.d); // the drip tray
        c.row(o + 27, 4, 19, GY.l);
        for (let x = 6; x <= 17; x += 2) c.set(x, o + 28, BK.d);
        c.row(o + 30, 4, 19, GY.dd);
      },
      s(c, used) {
        const x = c.w - 30,
          o = c.h - 33;
        rr(c, x + 20, o + 6, x + 27, o + 28, GL.m, 1); // the water tank at the back
        c.rect(x + 21, o + 7, x + 26, o + 11, CLEAR);
        c.row(o + 12, x + 21, x + 26, GL.hi);
        c.col(x + 22, o + 14, o + 25, GL.l);
        c.col(x + 27, o + 7, o + 27, GL.d);
        c.row(o + 6, x + 21, x + 26, BK.l);
        c.row(o + 28, x + 21, x + 26, GL.dd);
        rr(c, x + 10, o + 4, x + 20, o + 30, GY.m, 1); // the column
        rr(c, x + 3, o + 4, x + 20, o + 12, GY.m, 2); // the head
        c.row(o + 4, x + 5, x + 18, GY.hi);
        c.col(x + 3, o + 6, o + 10, GY.l);
        c.row(o + 12, x + 5, x + 10, GY.d);
        c.col(x + 10, o + 13, o + 26, GY.l);
        c.col(x + 20, o + 5, o + 29, GY.d);
        c.rect(x + 6, o + 2, x + 16, o + 3, AL.m); // the lever
        c.row(o + 2, x + 6, x + 16, AL.hi);
        c.row(o + 3, x + 7, x + 16, AL.d);
        c.rect(x + 5, o + 13, x + 7, o + 14, GY.dd); // the spout
        c.set(x + 12, o + 8, used ? lite(AMB) : GY.dd);
        c.rect(x + 12, o + 16, x + 18, o + 23, BK.d); // the bin of used pods
        c.frame(x + 12, o + 16, x + 18, o + 23, GY.d);
        dots(c, `${x + 13},${o + 21} ${x + 14},${o + 22} ${x + 14},${o + 21}`, VIO);
        dots(c, `${x + 16},${o + 22} ${x + 15},${o + 20} ${x + 16},${o + 21}`, AMB);
        dots(c, `${x + 17},${o + 20} ${x + 17},${o + 19} ${x + 13},${o + 19}`, hex('#5a7a5a'));
        cup(c, x + 3, o + 20, used);
        if (used) c.col(x + 6, o + 15, o + 19, COFFEE);
        c.rect(x + 2, o + 27, x + 20, o + 30, GY.d);
        c.row(o + 27, x + 2, x + 20, GY.l);
        for (let xx = x + 3; xx <= x + 9; xx += 2) c.set(xx, o + 28, BK.d);
        c.row(o + 30, x + 2, x + 20, GY.dd);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 33;
        if (turned(v)) {
          haze(c, 1, o + 17, 2, FO.m);
          haze(c, 9, o - 1, 3, FO.d, 2);
          air(c, `7,${o + 17} 11,${o + 16} 7,${o + 15}`, FO.d);
        } else {
          haze(c, 10, o - 1, 2, FO.m);
          haze(c, 14, o - 1, 4, FO.d, 3);
        }
      },
    });
  }

  put('multicooker-pressure', {
    res: 3,
    w: 30,
    h: 30,
    need: 'side used sideUsed',
    u: [30, 48],
    f(c, used) {
      const o = c.h - 30;
      c.col(3, o + 6, o + 20, AL.m); // a ladle in its holder
      c.rect(2, o + 5, 3, o + 6, AL.l);
      c.rect(2, o + 20, 4, o + 23, AL.m);
      c.row(o + 20, 2, 4, AL.hi);
      c.row(o + 23, 2, 4, AL.dd);
      c.rect(2, o + 13, 4, o + 14, BK.m);
      lathe(c, 15.5, [[o + 10, 10.5], [o + 24, 10.5]], AL); // the steel pot
      c.col(8, o + 11, o + 23, AL.hi);
      lathe(c, 15.5, [[o + 25, 10.5], [o + 27, 9.5]], BK); // its black foot
      c.row(o + 25, 5, 26, BK.dd);
      lathe(c, 15.5, [[o + 4, 6], [o + 6, 9.5], [o + 8, 11], [o + 9, 11]], BK); // the locking lid
      dots(c, `10,${o + 5} 11,${o + 5} 9,${o + 6} 8,${o + 7}`, BK.hi);
      c.row(o + 9, 5, 26, BK.dd);
      c.rect(13, o + 2, 18, o + 3, BK.l); // its handle
      c.row(o + 2, 13, 17, BK.hi);
      c.rect(20, o + 3, 22, o + 5, AL.m); // the steam valve
      c.col(20, o + 3, o + 5, AL.hi);
      c.set(21, o + 2, AL.d);
      c.rect(27, o + 11, 27, o + 13, BK.m); // a lug
      rr(c, 9, o + 12, 22, o + 23, BK.d, 1); // the panel on the front
      c.row(o + 12, 10, 21, BK.l);
      scr(c, 12, o + 14, 19, o + 16, used); // the display
      if (used) dots(c, `13,${o + 15} 14,${o + 15} 16,${o + 15} 17,${o + 15}`, SC.pale); // counting down
      for (const y of [o + 19, o + 21]) for (let x = 11; x <= 20; x += 3) c.set(x, y, GY.l);
      c.set(20, o + 19, used ? lite(RED) : mix(RED, 0.5));
      dots(c, `24,${o + 15} 24,${o + 16} 23,${o + 20}`, AL.dd); // a dent
    },
    after(c, v, used) {
      if (!used) return;
      const o = c.h - 30;
      for (let d = 1; d <= o; d++) {
        const half = Math.floor(d / 4);
        for (let dx = -half; dx <= half; dx++) if (d < 7 || (dx + d) % 2 === 0) air(c, `${21 + dx},${o + 1 - d}`, d < 7 ? FO.hi : Math.abs(dx) > 1 ? FO.d : FO.l); // a jet of steam
      }
      air(c, `17,${o - 13} 26,${o - 15} 16,${o - 16} 27,${o - 11}`, FO.d);
    },
  });

  {
    const WAT = hex('#6f97a8');
    const pan = (c, cx, o, r, used) => {
      lathe(c, cx, [[o + 6, r], [o + 12, r], [o + 13, r - 1]], AL); // a pan on it
      c.oval(cx - r + 0.5, o + 3, cx + r - 0.5, o + 8, AL.dd);
      c.oval(cx - r + 1.5, o + 4, cx + r - 1.5, o + 7, used ? WAT : BK.d);
      ring(c, cx - r + 0.5, o + 3, cx + r - 0.5, o + 8, AL.l, 'top');
      ring(c, cx - r + 0.5, o + 3, cx + r - 0.5, o + 8, AL.hi, 'bot');
      if (used) {
        dots(c, `${cx - 3.5},${o + 5} ${cx - 0.5},${o + 6} ${cx + 2.5},${o + 5} ${cx + 4.5},${o + 6} ${cx - 5.5},${o + 6}`, C.white); // bubbling
        dots(c, `${cx - 2.5},${o + 5} ${cx + 0.5},${o + 6} ${cx + 1.5},${o + 4} ${cx - 4.5},${o + 6}`, GL.hi);
      } else dots(c, `${cx - 2.5},${o + 6} ${cx - 1.5},${o + 6}`, BK.l);
    };
    put('induction-hob-portable', {
      res: 3,
      w: 30,
      h: 21,
      need: 'side used sideUsed',
      sw: 27,
      u: [30, 30],
      su: [27, 30],
      f(c, used) {
        const o = c.h - 21;
        for (let j = 0; j < 4; j++) c.row(o + 12 + j, 5 - j, 24 + j, SC.off); // the black glass
        c.row(o + 12, 5, 24, SC.glint);
        ring(c, 4, o + 10, 23, o + 15, GY.m, 'bot'); // the circle marked on it
        dots(c, `24,${o + 13} 25,${o + 14} 26,${o + 15}`, SC.glint);
        c.rect(2, o + 16, 27, o + 18, BK.m); // the front edge
        c.row(o + 16, 2, 27, BK.hi);
        c.row(o + 18, 2, 27, BK.dd);
        for (let x = 7; x <= 22; x += 3) c.set(x, o + 17, used ? lite(RED) : GY.m); // the touch controls
        if (used) c.rect(13, o + 17, 14, o + 17, hex('#f0a080'));
        pan(c, 13.5, o, 8, used);
        c.rect(22, o + 6, 27, o + 7, BK.m); // its handle
        c.row(o + 6, 22, 27, BK.hi);
        c.set(27, o + 7, BK.dd);
      },
      s(c, used) {
        const o = c.h - 21;
        for (let j = 0; j < 4; j++) c.row(o + 12 + j, 6 - j, 20 + j, SC.off);
        c.row(o + 12, 6, 20, SC.glint);
        c.rect(3, o + 16, 23, o + 18, BK.m); // a thin slab
        c.row(o + 16, 3, 23, BK.hi);
        c.row(o + 18, 3, 23, BK.dd);
        for (let x = 9; x <= 19; x += 2) c.set(x, o + 17, BK.dd); // the fan's slots
        c.rect(3, o + 17, 4, o + 17, used ? lite(RED) : GY.m);
        pan(c, 12.5, o, 7, used);
        c.oval(11, o + 8, 14, o + 11, BK.m); // the handle, pointing at us
        c.set(12, o + 9, BK.hi);
        c.set(13, o + 10, BK.dd);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 21,
          x = turned(v) ? 12 : 13;
        haze(c, x - 3, o, 2, FO.m);
        haze(c, x + 1, o, 3, FO.d, 2);
        haze(c, x + 5, o, 4, FO.m, 4);
      },
    });
  }

  {
    const CLEAR = hex('#a9bcbc'),
      SCALE = hex('#dcd6c4'),
      LITW = [hex('#5f8fb4'), hex('#6fa8d0'), hex('#a4d4ec')];
    /** The jug on its base, its middle at cx. */
    const kettle = (c, cx, o, used) => {
      const x0 = cx - 7.5,
        x1 = cx + 7.5;
      lathe(c, cx, [[o + 23, 8.5], [o + 26, 8.5], [o + 27, 8]], AL); // the steel base
      c.row(o + 23, x0, x1 - 3, AL.hi);
      c.rect(cx - 3.5, o + 24, cx + 3.5, o + 26, BK.d); // its buttons
      for (let i = 0; i < 4; i++) c.set(cx - 2.5 + i * 2, o + 25, used && i === 3 ? lite(BLUE) : GY.l);
      for (let y = o + 5; y <= o + 22; y++) c.row(y, x0, x1, y < o + 10 ? CLEAR : !used ? GL.m : LITW[y < o + 14 ? 0 : y < o + 19 ? 1 : 2]); // the glass, and the water in it
      c.col(x0, o + 5, o + 22, GL.hi);
      c.col(x1, o + 5, o + 22, GL.d);
      c.col(x1 - 1, o + 11, o + 22, used ? LITW[0] : GL.d);
      c.row(o + 10, x0 + 1, x1 - 1, GL.hi);
      c.col(x0 + 2, o + 6, o + 8, C.white);
      c.col(x0 + 2, o + 12, o + 18, used ? LITW[2] : GL.l);
      dots(c, `${x0 + 12},${o + 13} ${x0 + 12},${o + 15} ${x0 + 12},${o + 17}`, GL.hi); // the level marks
      dots(c, `${x0 + 3},${o + 22} ${x0 + 6},${o + 22} ${x0 + 7},${o + 21} ${x0 + 10},${o + 22} ${x0 + 11},${o + 22} ${x0 + 5},${o + 19} ${x0 + 9},${o + 20}`, SCALE); // limescale flakes
      if (used) {
        dots(c, `${x0 + 4},${o + 20} ${x0 + 8},${o + 18} ${x0 + 5},${o + 15} ${x0 + 10},${o + 16} ${x0 + 7},${o + 13} ${x0 + 11},${o + 12} ${x0 + 4},${o + 11} ${x0 + 9},${o + 11} ${x0 + 13},${o + 20}`, C.white); // bubbles rolling
        dots(c, `${x0 + 5},${o + 20} ${x0 + 8},${o + 17} ${x0 + 6},${o + 15} ${x0 + 10},${o + 15} ${x0 + 7},${o + 12}`, LITW[2]);
        c.row(o + 22, x0 + 1, x1 - 1, hex('#d0ecf8'));
      }
      lathe(c, cx, [[o + 3, 6.5], [o + 4, 8]], BK); // the lid
      c.row(o + 3, cx - 4.5, cx + 0.5, BK.hi);
      c.rect(cx - 1.5, o + 2, cx + 1.5, o + 2, BK.l);
    };
    put('smart-kettle-glass', {
      res: 3,
      w: 27,
      h: 30,
      need: 'side used sideUsed',
      sw: 24,
      u: [33, 39],
      su: [24, 39],
      f(c, used) {
        const x = c.w - 27,
          o = c.h - 30;
        c.rect(x + 21, o + 6, x + 24, o + 7, BK.m); // the handle, to the right
        c.rect(x + 23, o + 8, x + 24, o + 18, BK.m);
        c.rect(x + 21, o + 18, x + 24, o + 19, BK.m);
        c.row(o + 6, x + 21, x + 23, BK.hi);
        c.col(x + 23, o + 8, o + 17, BK.l);
        c.row(o + 19, x + 21, x + 24, BK.dd);
        kettle(c, x + 12.5, o, used);
        c.rect(x + 2, o + 5, x + 4, o + 6, CLEAR); // the spout, to the left
        c.row(o + 5, x + 2, x + 4, GL.hi);
        c.set(x + 4, o + 7, CLEAR);
        c.set(x + 3, o + 7, GL.l);
      },
      s(c, used) {
        const o = c.h - 30;
        c.rect(10, o + 2, 13, o + 2, BK.m); // the top of the handle, behind
        kettle(c, 11.5, o, used);
        c.rect(9, o + 5, 14, o + 6, GL.hi); // the spout, at us
        c.rect(10, o + 6, 13, o + 6, CLEAR);
        c.row(o + 7, 10, 13, GL.hi);
        c.row(o + 8, 11, 12, GL.hi);
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 30;
        if (turned(v)) {
          haze(c, 9, o - 1, 2, FO.m);
          haze(c, 13, o - 1, 3, FO.d, 2);
          halo(c, 11.5, o + 22, 13, 7, BLUE, SC.air, (x, y) => y > o + 14);
        } else {
          const x = c.w - 27;
          haze(c, x + 1, o + 2, 2, FO.m); // steam from the spout
          haze(c, x - 2, o + 1, 4, FO.d, 2);
          haze(c, x + 4, o - 1, 3, FO.d, 4);
          halo(c, x + 12.5, o + 22, 15, 7, BLUE, SC.air, (X, y) => y > o + 14 && X < x + 21);
        }
      },
    });
  }

  {
    const MUD = hex('#5a5346');
    put('ev-charger-wall', {
      res: 3,
      w: 18,
      h: 30,
      need: 'side used sideUsed',
      u: [39, 33],
      su: [33, 30],
      f(c, used) {
        const o = c.h - 30;
        if (used) {
          c.line(8, o + 17, 11, o + 23, BK.l); // the cable unwound, stretching away
          c.line(9, o + 17, 12, o + 23, BK.m);
          c.line(11, o + 23, c.w - 3, o + 18, BK.l);
          c.line(11, o + 24, c.w - 3, o + 19, BK.m);
          c.line(12, o + 25, c.w - 3, o + 20, BK.d);
        } else {
          c.oval(3, o + 14, 14, o + 27, BK.m); // the cable, coiled on its hook
          ring(c, 3, o + 14, 14, o + 27, BK.l, 'top');
          ring(c, 3, o + 14, 14, o + 27, BK.dd, 'bot');
          ring(c, 4, o + 16, 13, o + 26, BK.d);
          ring(c, 5, o + 17, 12, o + 25, BK.l, 'bot');
          clearOval(c, 6, o + 18, 11, o + 24);
        }
        rr(c, 3, o + 2, 14, o + 17, GY.m, 2); // the box
        c.row(o + 2, 5, 12, GY.hi);
        c.col(3, o + 4, o + 15, GY.l);
        c.col(13, o + 4, o + 15, GY.d);
        c.row(o + 17, 5, 12, GY.dd);
        c.oval(6, o + 4, 11, o + 9, used ? lite(BLUE) : mix(BLUE, 0.55)); // the light ring
        if (used) dots(c, `7,${o + 4} 6,${o + 6}`, C.white);
        c.oval(7, o + 5, 10, o + 8, BK.d);
        c.set(8, o + 6, BK.l);
        rr(c, 6, o + 11, 11, o + 16, BK.d, 1); // the holster
        if (used) {
          c.rect(7, o + 12, 10, o + 15, BK.dd);
          dots(c, `8,${o + 13} 9,${o + 13} 8,${o + 15}`, AL.d);
        } else {
          c.rect(7, o + 11, 10, o + 15, BK.m); // the plug in it
          c.row(o + 11, 7, 10, BK.hi);
          c.rect(8, o + 13, 9, o + 13, AL.m);
          c.col(7, o + 12, o + 15, BK.l);
        }
        dots(c, `4,${o + 15} 5,${o + 16} 4,${o + 13} 12,${o + 16} 13,${o + 14} 12,${o + 15} 5,${o + 14}`, MUD); // road grime
      },
      s(c, used) {
        const x = c.w - 18,
          o = c.h - 30;
        c.rect(x + 13, o + 3, x + 15, o + 16, GY.d); // the bracket on the wall
        c.col(x + 15, o + 3, o + 16, GY.dd);
        rr(c, x + 7, o + 2, x + 13, o + 17, GY.m, 1);
        c.col(x + 7, o + 3, o + 16, GY.hi);
        c.col(x + 8, o + 3, o + 16, GY.l);
        c.row(o + 2, x + 8, x + 12, GY.hi);
        c.row(o + 17, x + 8, x + 12, GY.dd);
        c.rect(x + 6, o + 5, x + 6, o + 8, used ? lite(BLUE) : mix(BLUE, 0.55));
        dots(c, `${x + 9},${o + 15} ${x + 10},${o + 16} ${x + 11},${o + 14} ${x + 9},${o + 13}`, MUD);
        if (!used) {
          c.rect(x + 2, o + 11, x + 6, o + 13, BK.m); // the holstered plug, sticking out
          c.row(o + 11, x + 2, x + 6, BK.hi);
          c.rect(x + 2, o + 14, x + 3, o + 16, BK.m);
          c.col(x + 2, o + 12, o + 16, BK.l);
          c.col(x + 3, o + 17, o + 19, BK.d);
          rr(c, x + 4, o + 18, x + 9, o + 27, BK.m, 2); // the coil, edge-on
          for (let y = o + 20; y <= o + 25; y += 2) c.row(y, x + 4, x + 9, BK.dd);
          c.col(x + 4, o + 20, o + 25, BK.l);
        } else {
          c.rect(x + 5, o + 11, x + 6, o + 14, BK.dd);
          c.line(x + 6, o + 15, 2, o + 21, BK.l); // the cable taut
          c.line(x + 6, o + 16, 2, o + 22, BK.m);
          c.line(x + 6, o + 17, 2, o + 23, BK.d);
        }
      },
      after(c, v, used) {
        if (!used) return;
        const o = c.h - 30;
        if (turned(v)) halo(c, c.w - 13, o + 6.5, 5, 6, BLUE, SC.air, (x) => x < c.w - 13);
        else halo(c, 8.5, o + 6.5, 9, 8, BLUE, SC.air, (x, y) => y < o + 2 || x > 15 || x < 2);
      },
    });
  }

  {
    const board = (c, used) => {
      const STRIP = used ? lite(BLUE) : mix(BLUE, 0.55);
      c.rect(8, 5, 27, 9, BK.m); // the deck
      c.row(5, 8, 27, BK.hi);
      c.row(6, 8, 27, BK.l);
      c.row(9, 8, 27, BK.dd);
      c.clearRect(16, 5, 19, 5);
      c.rect(16, 6, 19, 9, BK.d); // where it twists
      c.rect(17, 6, 18, 8, AL.d);
      c.row(4, 9, 15, GY.dd); // the foot pads
      c.row(4, 20, 26, GY.dd);
      c.row(7, 9, 15, STRIP); // the light strips
      c.row(7, 20, 26, STRIP);
      if (used) dots(c, '10,7 11,7 21,7 22,7', C.white);
      for (const wx of [2, 28]) {
        rr(c, wx, 3, wx + 5, 12, BK.d, 2); // a fat wheel
        for (let y = 4; y <= 11; y += 2) c.row(y, wx + 1, wx + 4, BK.dd);
        c.col(wx + 1, 5, 10, BK.l);
      }
      rr(c, 2, 2, 9, 6, BK.m, 2); // the arches over them
      rr(c, 26, 2, 33, 6, BK.m, 2);
      c.row(2, 4, 8, BK.hi);
      c.row(2, 28, 31, BK.hi);
      c.row(6, 3, 6, STRIP);
      c.row(6, 29, 32, STRIP);
      dots(c, '2,4 3,3 3,5 33,4 32,3 31,5 5,4 30,4', GY.hi); // scuffed at the ends
    };
    put('hoverboard-self-balancing', {
      res: 3,
      w: 36,
      h: 15,
      need: 'side used sideUsed',
      sw: 15,
      u: [36, 21],
      su: [21, 15],
      f(c, used) {
        if (!used) return void board(c, false);
        const t = canvas(36, 15);
        board(t, true);
        for (let y = 0; y < 15; y++) for (let x = 0; x < 36; x++) if (t.get(x, y)) c.set(x, y + 4 + Math.round((17.5 - x) * 0.12), t.get(x, y)); // tilting a little
      },
      s(c, used) {
        const x = (c.w - 15) >> 1,
          STRIP = used ? lite(BLUE) : mix(BLUE, 0.55);
        ball(c, x + 2, 3, x + 12, 12, BK); // a wheel, end-on
        ring(c, x + 2, 3, x + 12, 12, BK.dd);
        dots(c, `${x + 4},4 ${x + 10},4 ${x + 2},7 ${x + 12},8 ${x + 4},11 ${x + 10},11`, BK.l);
        c.oval(x + 4, 5, x + 10, 10, STRIP); // the ring of light round the hub
        c.oval(x + 5, 6, x + 9, 9, GY.m);
        c.row(6, x + 6, x + 8, GY.hi);
        c.rect(x + 7, 7, x + 7, 8, GY.dd);
        rr(c, x + 2, 2, x + 12, 4, BK.m, 2); // the arch
        c.row(2, x + 4, x + 10, BK.hi);
        c.set(x + 3, 3, GY.hi);
      },
      after(c, v, used) {
        if (!used) return;
        if (turned(v)) halo(c, 10, 7.5, 10, 6, BLUE, SC.air);
        else {
          halo(c, 12, 16, 6, 3, BLUE, SC.air);
          halo(c, 23, 15, 6, 3, BLUE, SC.air);
        }
      },
    });
  }

  {
    const G = { l: hex('#cfe0dc'), m: hex('#a9c4c4'), d: hex('#86a8aa'), e: hex('#5f8a8a') };
    put('smart-scale-glass', {
      res: 3,
      w: 27,
      h: 12,
      need: 'side used sideUsed',
      sh: 9,
      u: [27, 18],
      su: [27, 15],
      f(c, used) {
        const o = c.h - 12;
        for (let j = 0; j < 5; j++) c.row(o + 2 + j, 5 - Math.round(j * 0.75), 21 + Math.round(j * 0.75), G.m); // a thin square of glass
        c.row(o + 2, 5, 21, G.l);
        c.line(7, o + 6, 10, o + 3, G.l);
        c.line(9, o + 6, 11, o + 4, G.l);
        c.line(18, o + 6, 20, o + 4, G.d);
        c.rect(6, o + 3, 7, o + 3, AL.d); // the four steel pads
        c.rect(19, o + 3, 20, o + 3, AL.d);
        c.rect(4, o + 5, 6, o + 6, AL.m);
        c.rect(20, o + 5, 22, o + 6, AL.m);
        c.row(o + 5, 4, 6, AL.hi);
        c.row(o + 5, 20, 22, AL.hi);
        if (used) art(c, 11, o + 3, ['ww.ww', '.w.w.', 'ww.ww'], { w: C.white }); // a number, glowing through
        else c.rect(11, o + 3, 15, o + 4, G.d); // the display, hidden
        c.row(o + 7, 2, 24, G.e); // its edge
        c.row(o + 8, 2, 24, dark(G.e));
        c.set(2, o + 7, G.l);
        c.rect(3, o + 9, 5, o + 9, AL.dd);
        c.rect(21, o + 9, 23, o + 9, AL.dd);
      },
      s(c, used) {
        const o = c.h - 9;
        for (let j = 0; j < 3; j++) c.row(o + 2 + j, 4 - j, 22 + j, G.m); // a very thin slab
        c.row(o + 2, 4, 22, G.l);
        c.line(8, o + 4, 10, o + 3, G.l);
        c.rect(4, o + 4, 5, o + 4, AL.hi);
        c.rect(21, o + 4, 22, o + 4, AL.m);
        if (used) dots(c, `5,${o + 3} 6,${o + 3} 8,${o + 3}`, C.white);
        else c.rect(5, o + 3, 7, o + 3, G.d);
        c.row(o + 5, 2, 24, G.e);
        c.set(2, o + 5, G.l);
        c.rect(3, o + 6, 5, o + 6, AL.dd);
        c.rect(21, o + 6, 23, o + 6, AL.dd);
      },
      after(c, v, used) {
        if (!used) return;
        if (turned(v)) halo(c, 6, c.h - 7, 7, 6, SC.pale, SC.air, (x, y) => y < c.h - 8);
        else halo(c, 13, c.h - 9, 9, 7, SC.pale, SC.air, (x, y) => y < c.h - 11);
      },
    });
  }

  return done();
};
