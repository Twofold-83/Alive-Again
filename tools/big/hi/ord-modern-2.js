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

  return done();
};
