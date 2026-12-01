/* Ordinary: modern, part a — computers and what stands on the desk with them, the boxes of the home network,
 * phones and the things of the pocket. Black plastic is lifted enough to read; a screen that is on is a cold
 * glow with a paler patch or two, never anything to read. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, glow } = H;

  const BLK = P.BLACKP,
    CHAR = hex('#403e49'), // black plastic where the light catches it
    LIFT = hex('#5c5a66'), // ...and its edges
    WHT = hex('#cbc7ba'), // white plastic, a little yellowed
    ALU = hex('#9a9da3'),
    OFF = P.SCREEN,
    GLINT = hex('#3c4c54'),
    COLD = hex('#8fb7c6'), // a screen that is on
    PALE = hex('#c5d8d8'), // ...and the bright patches on it
    AIR = hex('#58798a'), // its light in the air
    RED = hex('#b8443a'),
    PINK = hex('#a8527a'),
    VIO = hex('#8062a8'),
    TEAL = hex('#4a9a98'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    BLUE = hex('#5f93c4'),
    HAZE = hex('#8d8a84'),
    RAINBOW = [PINK, VIO, BLUE, TEAL, GRN, AMB];
  /* A picture that has light in the air finishes itself (shade, outline), draws the light afterwards so that it
   * stays soft, and returns false. */
  const fin = (c) => (c.shade(), c.outline());
  /** Specks of light or haze on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };

  /* ---------- computers ---------- */
  add('laptop-gaming-rgb', {
    f(c, used) {
      const y = used ? 2 : 0;
      c.rect(2, y + 1, 9, y + 4, BLK); // the lid
      c.row(y + 4, 2, 9, CHAR);
      c.rect(3, y + 1, 8, y + 3, OFF);
      c.rect(1, y + 5, 10, y + 6, BLK); // the thick deck
      for (let x = 2; x <= 9; x++) c.set(x, y + 5, used ? (x % 3 ? RED : VIO) : x % 2 ? CHAR : mix(RED, 0.45));
      c.row(y + 6, 2, 9, used ? RED : mix(RED, 0.6)); // the glow along the front edge
      if (!used) return void dots(c, GLINT, [4, 2, 5, 2]);
      c.rect(3, y + 1, 8, y + 2, hex('#6f7fa6')); // a dim game: a dusk sky, a low sun, dark ground
      c.row(y + 3, 3, 8, hex('#3d4c58'));
      dots(c, hex('#d2a47c'), [6, y + 2]);
      dots(c, hex('#9aa6c0'), [3, y + 1, 4, y + 1]);
      dots(c, K, [4, y + 3]);
      fin(c);
      air(c, HAZE, [1, 4, 0, 3, 1, 2, 1, 0, 10, 4, 11, 3, 10, 2, 10, 0]); // heat off the vents
      return false;
    },
    us: [12, 10],
    s(c, used) {
      const y = used ? 2 : 0;
      c.rect(1, y + 5, 9, y + 6, BLK);
      c.row(y + 5, 1, 8, CHAR);
      dots(c, used ? RED : mix(RED, 0.6), [1, y + 6]);
      dots(c, P.GREYP, [9, y + 5, 7, y + 6]); // vents along the back
      c.line(8, y + 4, 10, y + 1, BLK); // the lid, a thin wedge
      if (!used) return;
      c.line(7, y + 4, 9, y + 1, COLD);
      fin(c);
      glow(c, 1, y - 1, 8, y + 4, AIR);
      air(c, HAZE, [11, 6, 11, 4, 10, 2]);
      return false;
    },
    sus: [12, 10],
  });

  add('laptop-sticker-covered', {
    f(c, used) {
      if (!used) {
        /* half open towards us: the back of the lid and what is stuck on it */
        c.rect(1, 1, 7, 4, ALU);
        c.row(1, 1, 6, L(ALU));
        c.clear(7, 1); // the cracked corner
        dots(c, D(ALU), [7, 2]);
        dots(c, AMB, [2, 2, 1, 3]); // a star, peeling
        dots(c, hex('#b98a94'), [4, 2, 5, 2, 4, 3, 5, 3, 4, 1]); // a cat
        dots(c, K, [5, 3]);
        dots(c, C.bone, [6, 4, 2, 4, 3, 4]); // a skull, a strip
        dots(c, C.slate, [3, 4]);
        c.row(5, 1, 7, D(ALU));
        dots(c, BLK, [8, 5]); // the phone cable
        return;
      }
      c.rect(1, 1, 7, 3, COLD);
      c.row(2, 2, 5, PALE);
      c.row(4, 1, 7, BLK);
      c.rect(1, 5, 7, 6, ALU);
      for (let x = 1; x <= 7; x++) c.set(x, 5, x % 2 ? blend(ALU, COLD, 0.6) : CHAR); // the keys in its light
      dots(c, AMB, [4, 6]); // the notification light
      dots(c, BLK, [8, 6]);
    },
    us: [10, 8],
    s(c, used) {
      c.row(5, 1, 7, ALU);
      c.line(7, 4, 9, 1, ALU);
      dots(c, L(ALU), [1, 5, 2, 5]);
      if (!used) return;
      c.line(6, 4, 8, 1, COLD);
      fin(c);
      glow(c, 0, 1, 6, 3, AIR);
      return false;
    },
  });

  add('all-in-one-computer', {
    f(c, used) {
      c.rect(1, 1, 11, 6, WHT);
      c.row(6, 1, 11, D(WHT));
      c.rect(2, 2, 10, 5, used ? COLD : OFF);
      dots(c, hex('#a29f96'), [3, 1, 6, 1, 7, 1, 10, 1]); // dust along the top edge
      c.rect(5, 7, 7, 7, D(ALU)); // the foot
      c.row(8, 4, 8, ALU);
      c.row(9, 2, 10, WHT); // the keyboard
      dots(c, used ? blend(WHT, COLD, 0.5) : D(WHT), [3, 9, 5, 9, 7, 9, 9, 9]);
      if (!used) return void dots(c, GLINT, [3, 3, 4, 3]);
      c.rect(3, 3, 5, 4, PALE); // a pale desktop of windows
      c.rect(7, 2, 9, 3, blend(COLD, PALE, 0.6));
      c.row(5, 2, 10, blend(COLD, K, 0.3));
    },
    s(c, used) {
      const x = used ? 2 : 0;
      c.col(x + 4, 1, 6, used ? COLD : OFF); // a very thin screen
      c.col(x + 5, 1, 6, WHT);
      dots(c, ALU, [x + 6, 5, x + 6, 6, x + 7, 7]); // the curved foot
      c.row(8, x + 4, x + 8, ALU);
      c.row(8, x + 1, x + 2, WHT);
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 5, 7, AIR);
      return false;
    },
    sw: 10,
    sus: [12, 11],
  });

  add('gaming-pc-tower-glass', {
    f(c, used) {
      c.rect(1, 1, 7, 14, BLK);
      c.row(1, 1, 7, CHAR);
      c.col(1, 1, 14, CHAR);
      for (let i = 0; i < 3; i++) {
        const y0 = 2 + i * 4;
        c.oval(2, y0, 6, y0 + 2, used ? RAINBOW[i * 2] : LIFT); // three round fan grilles
        if (used)
          for (let x = 2; x <= 6; x++) for (let y = y0; y <= y0 + 2; y++) if (c.get(x, y) === RAINBOW[i * 2]) c.set(x, y, RAINBOW[(x + y + i) % 6]);
        c.row(y0 + 1, 3, 5, used ? blend(RAINBOW[(i * 2 + 3) % 6], BLK, 0.55) : hex('#1b1a21'));
        if (used) c.set(4, y0 + 1, PALE);
        if (!used && i !== 1) dots(c, HAZE, [3 + i, y0]); // dust on the grilles
      }
      dots(c, used ? PALE : P.GREYP, [6, 13]);
    },
    s(c, used) {
      c.rect(1, 1, 10, 14, BLK);
      c.row(1, 1, 10, CHAR);
      c.col(1, 1, 14, CHAR);
      c.rect(3, 2, 9, 12, used ? hex('#3b2f55') : hex('#1c2227')); // through the glass
      c.rect(5, 3, 9, 9, used ? hex('#54407c') : hex('#27332f')); // the board
      c.rect(6, 4, 8, 6, used ? hex('#8a8fa6') : P.PEWTER); // a big cooler
      dots(c, used ? TEAL : CHAR, [7, 5]);
      c.row(8, 4, 9, used ? hex('#6a6880') : CHAR); // the graphics card
      c.row(9, 4, 8, used ? TEAL : BLK);
      c.col(3, 3, 5, used ? PINK : CHAR); // the fans at the front, edge on
      c.col(3, 7, 9, used ? TEAL : CHAR);
      dots(c, used ? VIO : hex('#3a2a2a'), [4, 10, 5, 10, 6, 11]); // cables
      c.rect(3, 11, 9, 12, used ? hex('#2c2a40') : hex('#22212a'));
      dots(c, used ? VIO : hex('#3a2a2a'), [5, 11]);
      if (!used) dots(c, hex('#35424a'), [4, 7, 5, 6, 8, 10, 9, 9]); // a streak on the glass
    },
    sw: 12,
  });

  add('ultrawide-monitor-curved', {
    f(c, used) {
      c.rect(1, 1, 18, 6, used ? COLD : OFF);
      if (used) {
        c.rect(1, 1, 6, 6, PALE); // three windows: grey text, grey text, a video
        for (const y of [2, 4]) (c.row(y, 2, 5, HAZE), c.row(y, 9, 11, blend(COLD, K, 0.35)));
        c.col(7, 1, 6, blend(COLD, K, 0.5));
        c.col(13, 1, 6, blend(COLD, K, 0.5));
        c.rect(14, 1, 18, 6, hex('#3f5f6c'));
        c.rect(15, 3, 17, 4, hex('#b9a58a'));
        dots(c, hex('#6f4f4a'), [16, 3]);
      } else dots(c, GLINT, [2, 3, 3, 3, 2, 4, 5, 2, 6, 2, 15, 4, 16, 3]);
      c.clearRect(1, 1, 3, 1); // the curve: the ends come towards us and sit lower
      c.clearRect(16, 1, 18, 1);
      c.clearRect(4, 6, 15, 6);
      c.row(6, 9, 10, CHAR); // the V of the stand
      dots(c, BLK, [8, 7, 7, 7, 11, 7, 12, 7]);
      if (!used) return;
      fin(c);
      for (let x = 2; x <= 17; x++) air(c, AIR, [x, 8 + (x % 2)]);
      return false;
    },
    us: [20, 10],
    s(c, used) {
      const x = used ? 2 : 0;
      c.col(x + 2, 1, 6, used ? COLD : OFF); // a thin arc, hollow towards the front
      dots(c, used ? PALE : OFF, [x + 1, 1, x + 1, 6]);
      c.col(x + 3, 1, 6, BLK);
      dots(c, CHAR, [x + 4, 4, x + 5, 5, x + 5, 6]); // the stand behind
      c.row(7, x + 2, x + 6, BLK);
      if (!used) return;
      fin(c);
      glow(c, 0, 0, x + 1, 7, AIR);
      return false;
    },
    sw: 9,
    sus: [11, 9],
  });

  add('mechanical-keyboard-rgb', {
    f(c, used) {
      const CREAM = hex('#c4bca4'),
        GREY = hex('#85868c'),
        caps = [hex('#c2763a'), GREY, CREAM, CREAM, CREAM, CREAM, CREAM, GREY, GREY],
        low = [GREY, GREY, CREAM, CREAM, CREAM, CREAM, GREY, GREY, GREY];
      for (let i = 0; i < 9; i++) {
        c.set(1 + i, 1, i % 2 ? mix(caps[i], 0.86) : caps[i]);
        c.set(1 + i, 2, i % 2 ? low[i] : mix(low[i], 0.86));
        c.set(1 + i, 3, used ? RAINBOW[Math.floor((i * 2) / 3)] : CHAR); // the case; lit: a ripple of colour
      }
      dots(c, BLK, [10, 2, 10, 3]); // the coiled cable
      if (!used) return void dots(c, hex('#7a5a36'), [5, 2]); // a crumb
      dots(c, RAINBOW[1], [3, 1]); // keys down mid-word, the light showing under them
      dots(c, RAINBOW[3], [6, 2]);
      dots(c, RAINBOW[4], [8, 1]);
      fin(c);
      for (let i = 0; i < 9; i += 2) c.set(1 + i, 4, mix(RAINBOW[Math.floor((i * 2) / 3)], 0.7));
      return false;
    },
    w: 12,
    h: 5,
    s(c, used) {
      art(c, 1, 1, ['..c', '.cg', used ? 'pvt' : 'bbb'], { c: hex('#c4bca4'), g: hex('#85868c'), b: CHAR, p: PINK, v: VIO, t: TEAL });
    },
    sw: 5,
  });

  add('webcam-clip', {
    f(c, used) {
      art(c, 1, 1, used ? ['lbbb', 'bGgw', '.hh.'] : ['lbbb', 'bgkb', '.hh.'], {
        b: CHAR,
        l: LIFT,
        h: BLK,
        g: C.glass,
        G: C.glassLight,
        k: OFF,
        w: PALE,
      });
    },
    w: 6,
    h: 5,
    s(c, used) {
      art(c, 1, 1, used ? ['wl.', 'Gbh', '.hh'] : ['bl.', 'gbh', '.hh'], { b: CHAR, l: LIFT, h: BLK, g: C.glass, G: C.glassLight, w: PALE });
    },
    sw: 5,
  });

  add('graphics-tablet-pen', {
    f(c, used) {
      const y = used ? 2 : 0,
        MATTE = hex('#55535e');
      c.row(y + 2, 2, 8, CHAR); // the slab, seen at a tilt
      c.row(y + 3, 1, 8, CHAR);
      c.row(y + 4, 1, 7, hex('#1d1b22'));
      c.row(y + 2, 4, 7, MATTE);
      c.row(y + 3, 3, 7, MATTE);
      dots(c, hex('#6c6a76'), [5, y + 3, 6, y + 2]); // worn shiny in the middle
      dots(c, P.GREYP, [2, y + 2, 2, y + 3]); // the shortcut buttons
      if (used) {
        c.line(5, y + 2, 7, y - 1, P.CHROME); // the pen pressed to it
        dots(c, K, [5, y + 2]);
        dots(c, BLUE, [8, y + 3]);
      } else {
        c.line(4, 3, 7, 1, P.CHROME); // the pen lying on it
        dots(c, K, [4, 3]);
      }
    },
    us: [10, 8],
    s(c, used) {
      const y = used ? 2 : 0;
      c.row(y + 4, 1, 7, CHAR);
      dots(c, LIFT, [1, y + 4, 2, y + 4, 3, y + 4]);
      dots(c, BLK, [6, y + 3]); // the pen holder
      if (used) {
        c.line(3, y + 3, 5, y, P.CHROME);
        dots(c, BLUE, [1, y + 4]);
      } else c.col(6, 1, 2, P.CHROME);
    },
    sw: 9,
    sus: [9, 8],
  });

  /* ---------- the boxes of the home network ---------- */
  add('nas-home-server', {
    f(c, used) {
      c.rect(1, 1, 4, 6, BLK);
      const lit = [BLUE, P.LEDG, null, P.LEDG];
      for (let y = 1; y <= 4; y++) {
        c.row(y, 1, 3, y % 2 ? CHAR : hex('#302e38')); // four drive bays
        c.set(1, y, y % 2 ? P.GREYP : LIFT);
        c.set(4, y, used && lit[y - 1] ? lit[y - 1] : mix(y % 2 ? BLUE : P.LEDG, 0.4));
      }
      dots(c, used ? BLUE : mix(BLUE, 0.4), [1, 6]);
    },
    s(c, used) {
      c.rect(1, 1, 5, 6, BLK);
      c.col(1, 1, 6, CHAR);
      c.dither(2, 2, 4, 4, CHAR); // the fan grille
      if (!used) return;
      dots(c, BLUE, [1, 1]);
      dots(c, P.LEDG, [1, 3]);
      fin(c);
      air(c, HAZE, [7, 4, 8, 3, 7, 1]); // warm air from the back
      return false;
    },
    sw: 7,
    sus: [10, 8],
  });

  add('wifi-router-antennas', {
    f(c, used) {
      const y = used ? 2 : 0;
      c.line(2, y + 3, 1, y + 1, LIFT); // four antennae, the outer two leaning out
      c.col(4, y + 1, y + 3, LIFT);
      c.col(6, y + 1, y + 3, LIFT);
      c.line(8, y + 3, 9, y + 1, LIFT);
      c.rect(1, y + 4, 9, y + 5, BLK);
      c.row(y + 4, 1, 9, CHAR);
      dots(c, HAZE, [3, y + 4, 7, y + 4]); // dust
      for (const x of [2, 4, 6, 8]) c.set(x, y + 5, used ? P.LEDG : mix(P.LEDG, 0.4));
      if (!used) return;
      fin(c);
      air(c, AIR, [0, 1, 1, 0, 9, 0, 10, 1, 4, 0, 5, 0, 6, 0, 3, 1, 7, 1]); // the signal, faintly
      return false;
    },
    w: 11,
    h: 7,
    us: [11, 9],
    s(c, used) {
      const y = used ? 2 : 0;
      c.col(2, y + 1, y + 3, LIFT);
      c.col(4, y + 1, y + 3, LIFT);
      c.rect(1, y + 4, 5, y + 5, BLK);
      c.row(y + 4, 1, 5, CHAR);
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.4), [1, y + 5]);
      dots(c, hex('#4a4a55'), [6, y + 5]); // the cables behind
      if (!used) return;
      fin(c);
      air(c, AIR, [1, 1, 2, 0, 3, 0, 4, 0, 5, 1, 0, 3, 6, 3]);
      return false;
    },
    sw: 8,
    sus: [8, 9],
  });

  add('mesh-wifi-node', {
    f(c, used) {
      const y = used ? 2 : 0;
      art(c, 1, y + 1, [used ? 'lPw' : 'lgw', 'lww', 'www', 'wwd'], { w: WHT, l: L(WHT), d: D(WHT), g: hex('#9c9a92'), P: hex('#e6ebe2') });
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 4, 3, hex('#98a4a2')); // a soft light, pulsing
      return false;
    },
    w: 5,
    h: 6,
    us: [5, 8],
  });

  add('fibre-modem-box', {
    f(c, used) {
      c.rect(1, 1, 5, 4, WHT);
      c.row(1, 1, 5, L(WHT));
      c.row(4, 1, 5, D(WHT));
      for (let x = 1; x <= 4; x++) c.set(x, 2, used ? (x < 4 ? P.LEDG : P.LEDR) : hex('#8d9488'));
      dots(c, hex('#b89a3a'), [2, 5, 2, 6, 3, 6, 4, 6, 4, 5]); // the thin yellow cable, and the spare coil
    },
    w: 7,
    h: 8,
    s(c, used) {
      c.rect(1, 1, 2, 4, WHT);
      c.col(2, 1, 4, D(WHT));
      dots(c, used ? P.LEDG : hex('#8d9488'), [1, 2]);
      dots(c, hex('#b89a3a'), [2, 5, 2, 6]);
    },
    sw: 4,
  });

  add('network-switch-cables', {
    f(c, used) {
      const pal = {
        s: P.STEEL,
        l: L(P.STEEL),
        k: hex('#22212a'),
        b: hex('#4f6f9a'),
        y: hex('#b89a3a'),
        g: used ? P.LEDG : hex('#566a58'),
        G: used ? L(P.LEDG) : hex('#566a58'),
      };
      art(c, 1, 1, ['lgGgsGgG', 'kbybkyby', '.b.b.y.y', '.b...y..'], pal);
    },
    h: 6,
    s(c, used) {
      art(c, 1, 1, [used ? '..gss' : '..lss', '.bkss', 'by...', 'b....'], {
        s: P.STEEL,
        l: L(P.STEEL),
        k: hex('#22212a'),
        b: hex('#4f6f9a'),
        y: hex('#b89a3a'),
        g: P.LEDG,
      });
    },
    sw: 7,
  });

  /* ---------- the machines of the home office ---------- */
  add('printer-3d-filament', {
    f(c, used) {
      const FIL = P.TIN;
      art(c, 5, 1, ['.ff.', 'fkkf', '.dd.'], { f: FIL, d: D(FIL), k: hex('#33323a') }); // the spool of grey filament
      c.row(4, 1, 12, CHAR); // the open frame of black rails
      c.col(1, 4, 11, CHAR);
      c.col(12, 4, 11, CHAR);
      dots(c, LIFT, [1, 4, 1, 5, 1, 6, 2, 4, 3, 4]);
      c.row(6, 2, 11, P.PEWTER); // the gantry
      c.row(11, 2, 11, P.PEWTER); // the bed
      c.row(12, 1, 12, CHAR);
      dots(c, used ? COLD : OFF, [2, 12, 3, 12]);
      dots(c, L(FIL), [6, 9, 7, 9, 6, 10, 7, 10]); // a half-printed figure
      dots(c, D(FIL), [7, 10]);
      dots(c, FIL, [10, 10]); // waste plastic
      if (!used) {
        c.rect(3, 6, 4, 7, CHAR); // the head, parked
        dots(c, LIFT, [3, 6]);
        dots(c, C.brass, [4, 8]);
        return;
      }
      c.rect(6, 6, 7, 7, CHAR); // the head at work, blurred
      dots(c, LIFT, [8, 7, 5, 7, 6, 6]);
      dots(c, C.brass, [7, 8]);
      c.col(7, 3, 5, FIL); // the strand running down to it
    },
    s(c, used) {
      const FIL = P.TIN;
      c.rect(7, 1, 8, 3, FIL); // the spool at the back, edge on
      c.col(8, 1, 3, D(FIL));
      c.row(4, 4, 8, CHAR);
      c.col(4, 4, 11, CHAR);
      dots(c, LIFT, [4, 4, 4, 5]);
      c.row(11, 1, 8, P.PEWTER);
      c.row(12, 1, 9, CHAR);
      dots(c, used ? COLD : OFF, [1, 12]);
      c.rect(2, 6, 3, 7, CHAR); // the head, out in front
      dots(c, C.brass, [2, 8]);
      dots(c, L(FIL), [2, 10, 3, 10]);
      if (!used) return;
      dots(c, L(FIL), [2, 9]);
      c.line(7, 3, 3, 5, FIL);
    },
    sw: 11,
  });

  add('shredder-cross-cut', {
    f(c, used) {
      const y = used ? 3 : 0;
      c.rect(1, y + 1, 6, y + 3, CHAR); // the black head with its slot
      c.row(y + 1, 2, 5, hex('#17151d'));
      c.row(y + 3, 1, 6, BLK);
      dots(c, used ? P.LEDG : mix(P.LEDG, 0.45), [5, y + 2]);
      c.rect(1, y + 4, 6, y + 9, P.GREYP); // the bin
      c.col(1, y + 4, y + 9, L(P.GREYP));
      c.row(y + 9, 1, 6, D(P.GREYP));
      c.rect(2, y + 5, 5, y + 8, hex('#33343a')); // its window, and the confetti in it
      c.rect(2, y + 7, 5, y + 8, C.paper);
      dots(c, C.slate, [3, y + 7, 5, y + 8, 2, y + 8]);
      dots(c, C.paper, [4, y + 6]);
      if (!used) return;
      c.rect(2, 1, 4, y, C.paper); // a letter half swallowed
      c.row(2, 3, 4, C.slate);
      dots(c, C.slate, [3, 3]);
      dots(c, C.paper, [3, y + 5, 5, y + 6, 2, y + 6]); // more falling
    },
    us: [8, 14],
    s(c, used) {
      const y = used ? 3 : 0;
      c.rect(1, y + 1, 4, y + 3, CHAR);
      c.row(y + 3, 1, 4, BLK);
      c.rect(1, y + 4, 4, y + 9, P.GREYP);
      c.col(1, y + 4, y + 9, L(P.GREYP));
      c.row(y + 9, 1, 4, D(P.GREYP));
      if (!used) return;
      c.rect(2, 1, 3, y, C.paper);
      dots(c, C.slate, [2, 2]);
      dots(c, P.LEDG, [1, y + 2]);
    },
    sw: 6,
    sus: [6, 14],
  });

  /* ---------- phones and the things of the pocket ---------- */
  add('smartphone-cracked-screen', {
    f(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0;
      if (!used) return void art(c, 1, 1, ['ssc', 'scs', 'ccs', 'ssc', 'bbb'], { s: OFF, c: hex('#56646c'), b: CHAR });
      art(c, x + 1, y + 1, ['SPk', 'SkP', 'kkS', 'PSk', 'bbb'], { S: COLD, P: PALE, k: hex('#3c4c54'), b: CHAR });
      fin(c);
      air(c, PALE, [0, 3, 8, 2, 7, 6]); // its light, broken in shards
      air(c, AIR, [1, 1, 0, 5, 7, 0, 8, 4, 1, 7, 6, 8]);
      return false;
    },
    w: 5,
    h: 7,
    us: [9, 9],
    s(c, used) {
      c.col(used ? 2 : 1, 1, 5, CHAR);
      dots(c, LIFT, [used ? 2 : 1, 2]);
      if (used) c.col(1, 1, 4, COLD); // a sliver of light
    },
    sw: 3,
    sus: [4, 7],
  });

  add('foldable-phone', {
    f(c, used) {
      const LIL = hex('#a596b6'),
        pal = { l: LIL, h: D(LIL), L: L(LIL), o: OFF, S: COLD, P: PALE, c: blend(COLD, K, 0.25) };
      if (used) art(c, 1, 1, ['SSS', 'SPS', 'SPS', 'ccc', 'SSS', 'SPS', 'lll'], pal);
      else art(c, 1, 1, ['hhh', 'LoL', 'lll'], pal);
    },
    w: 5,
    h: 5,
    us: [5, 9],
    s(c, used) {
      const LIL = hex('#a596b6'),
        pal = { l: LIL, h: D(D(LIL)), d: D(LIL), S: COLD };
      if (!used) return void art(c, 1, 1, ['hh', 'ld', 'ld'], pal);
      art(c, 3, 1, ['Sl', 'Sl', 'Sl', 'hh', 'Sl', 'Sl', 'll'], pal);
      fin(c);
      glow(c, 0, 1, 2, 7, AIR);
      return false;
    },
    sw: 4,
    sus: [6, 9],
  });

  add('e-reader', {
    f(c, used) {
      const o = used ? 1 : 0,
        pal = {
          r: hex('#9a5a52'),
          p: used ? hex('#dcd5bb') : hex('#b3b1a4'),
          g: used ? hex('#a8a290') : hex('#8a8880'),
          d: C.iron,
          L: hex('#e6e0c8'),
        };
      art(c, o + 1, o + 1, used ? ['rggL', 'rppL', 'rggp', 'rppp', 'rddd'] : ['rggp', 'rppp', 'rggg', 'rpLp', 'rddd'], pal);
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 7, 8, hex('#9a927a')); // the front light, a soft warm white
      return false;
    },
    w: 6,
    h: 7,
    us: [8, 9],
    s(c, used) {
      const x = used ? 2 : 0;
      c.col(x + 1, 1, 5, used ? hex('#dcd5bb') : C.iron);
      c.col(x + 2, 1, 5, hex('#9a5a52')); // the cover folded back
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 2, 6, hex('#9a927a'));
      return false;
    },
    sw: 4,
    sus: [6, 7],
  });

  add('smartwatch-charging-dock', {
    f(c, used) {
      art(c, 1, 1, used ? ['.LL.', 'bgCb', 'bCgb', 'wwww'] : ['.LL.', 'bsob', 'bssb', 'wwww'], {
        L: LIFT,
        b: CHAR,
        s: OFF,
        o: GLINT,
        w: WHT,
        g: hex('#7ab86a'),
        C: PALE,
      });
    },
    w: 6,
    h: 6,
    s(c, used) {
      art(c, 1, 1, [used ? '.Cb.' : '.bb.', used ? 'C..b' : 'b..b', '.bb.', 'wwww'], { b: CHAR, w: WHT, C: COLD });
    },
    sw: 6,
  });

  add('earbuds-case', {
    f(c, used) {
      const pal = { w: WHT, l: L(WHT), d: hex('#a39c8a'), g: hex('#98a890'), G: P.LEDG, i: D(WHT), e: L(WHT), k: hex('#2a2830') };
      art(c, 1, 1, used ? ['lww', 'iii', 'eke', 'wGw', 'wdd'] : ['lww', 'wgw', 'wdd'], pal);
    },
    w: 5,
    h: 5,
    us: [5, 7],
    s(c, used) {
      const pal = { w: WHT, l: L(WHT), d: hex('#a39c8a'), e: L(WHT) };
      art(c, 1, 1, used ? ['..w', '..w', 'ew.', 'lw.', 'wd.'] : ['lw', 'ww', 'wd'], pal);
    },
    sw: 4,
    sus: [5, 7],
  });

  add('power-bank-cables', {
    f(c, used) {
      const pal = { g: P.GREYP, l: L(P.GREYP), d: D(P.GREYP), o: used ? BLUE : hex('#55565c'), O: hex('#55565c'), k: BLK, S: COLD, P: PALE, b: CHAR };
      art(c, 1, 1, used ? ['lgggggg....SPS', 'gogogOgk...PSS', 'dgggggdkkkkbbb'] : ['lgggggg.', 'gogogogk', 'dgggggdk'], pal);
    },
    w: 10,
    h: 5,
    us: [16, 5],
    s(c, used) {
      art(c, 1, 1, [used ? 'Bgggg' : 'lgggg', 'gkgkd'], { g: P.GREYP, l: L(P.GREYP), d: D(P.GREYP), k: BLK, B: BLUE });
    },
    sw: 7,
    sh: 4,
  });

  add('wireless-charger-pad', {
    f(c, used) {
      const PH = hex('#6a6e7a');
      const pal = { p: PH, L: L(PH), k: hex('#22212a'), f: used ? BLUE : CHAR, F: used ? L(BLUE) : hex('#4a4853'), c: BLK };
      art(c, 1, 1, ['.fFfFf..', 'kLppppp.', 'ppppppp.', '.FfFfFcc'], pal); // the phone face down across the round pad
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.8), [0, 0, 7, 0, 0, 5, 3, 6, 5, 6]); // a soft ring of blue light
      return false;
    },
    w: 10,
    h: 6,
    us: [10, 7],
    s(c, used) {
      const PH = hex('#6a6e7a');
      art(c, 1, 1, ['Lppp.', used ? 'BfFfB' : 'FfFfF'], { p: PH, L: L(PH), f: CHAR, F: hex('#4a4853'), B: BLUE });
      if (!used) return;
      fin(c);
      for (let x = 1; x <= 5; x += 2) c.set(x, 3, BLUE);
      return false;
    },
    sw: 7,
    sh: 4,
  });

  add('phone-tripod-selfie', {
    f(c, used) {
      c.rect(2, 1, 4, 5, used ? COLD : OFF); // the phone, clamped upright
      c.row(5, 2, 4, LIFT);
      dots(c, used ? hex('#e6e2c8') : hex('#a39f94'), [5, 2]); // the little round light
      c.col(3, 6, 9, LIFT);
      c.line(3, 10, 1, 12, CHAR); // three splayed legs
      c.line(3, 10, 5, 12, CHAR);
      c.col(3, 10, 12, LIFT);
      if (!used) return void dots(c, GLINT, [3, 2]);
      dots(c, PALE, [2, 2, 3, 3, 2, 3]);
      dots(c, P.LEDR, [4, 1]); // recording
      fin(c);
      air(c, hex('#aab4b0'), [6, 1, 6, 3]);
      return false;
    },
    w: 7,
    s(c, used) {
      c.col(3, 1, 5, CHAR); // the phone edge on
      if (used) c.col(2, 1, 4, COLD);
      dots(c, LIFT, [3, 5]);
      dots(c, used ? hex('#e6e2c8') : hex('#a39f94'), [3, 0 + 1]);
      c.col(3, 6, 9, LIFT);
      c.line(3, 10, 1, 12, CHAR);
      c.line(3, 10, 5, 12, CHAR);
      c.col(3, 10, 12, LIFT);
      if (used) dots(c, P.LEDR, [4, 2]);
    },
    sw: 7,
  });
};
