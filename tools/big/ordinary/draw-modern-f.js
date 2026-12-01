/* Ordinary: modern, part f — the house that watches itself (the thermostat, the doorbell, the lock, the cameras, the
 * plug, the bulb, the alarm, the mirror) and the kitchen that cooks by itself (the fryer, the coffee machines, the
 * cooker, the hob, the kettle, the fridges with their screens). On: a cold or coloured glow, never a readable word. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, glow } = H;

  const BLK = P.BLACKP,
    CHAR = hex('#403e49'), // black plastic where the light catches it
    LIFT = hex('#5c5a66'), // ...and its edges
    WHT = hex('#cbc7ba'), // white plastic, a little yellowed
    OFF = P.SCREEN,
    GLINT = hex('#3c4c54'),
    COLD = hex('#8fb7c6'), // a screen that is on
    PALE = hex('#c5d8d8'), // ...and the bright patches on it
    BLAZE = hex('#e6e6d6'), // a lamp that is on
    AIR = hex('#58798a'), // a screen's light in the air
    HALO = hex('#a9ab9c'), // a lamp's light in the air
    RED = hex('#b8443a'),
    PINK = hex('#a8527a'),
    VIO = hex('#8062a8'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    ORA = hex('#d08238'),
    BLUE = hex('#5f93c4'),
    HAZE = hex('#8d8a84'),
    STEAM = hex('#b4b6b0'),
    ST = P.STEEL;
  /* A picture that has light in the air finishes itself (shade, outline), draws the light afterwards so that it
   * stays soft, and returns false. */
  const fin = (c) => (c.shade(), c.outline());
  /** Specks of light, steam or haze on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };
  /** A cone of light falling from the row y0 (x0..x1 wide there) for n rows, leaning dx pixels a row. */
  const cone = (c, x0, x1, y0, n, dx = 0, col = HALO) => {
    for (let i = 0; i < n; i++) {
      const s = Math.floor(i / 3),
        a = Math.round(x0 + dx * i) - s,
        b = Math.round(x1 + dx * i) + s;
      for (let x = a; x <= b; x++) if ((x + y0 + i) % 2 === 0) air(c, i < 2 ? BLAZE : i > n - 3 ? mix(col, 0.8) : col, [x, y0 + i]);
    }
  };

  /* ---------- the house that watches itself ---------- */
  add('smart-thermostat-round', {
    f(c, used) {
      const o = used ? 1 : 0,
        pal = { S: L(ST), s: ST, d: D(ST), k: OFF, g: GLINT, O: ORA, p: hex('#eccb92') };
      art(c, o + 1, o + 1, used ? ['.SS.', 'SppS', 'sOpd', '.sd.'] : ['.SS.', 'Sgks', 'skkd', '.sd.'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(ORA, 0.8), [1, 1, 6, 1, 1, 6, 6, 6, 3, 0, 0, 4, 7, 3, 4, 7]); // a ring of ticks
      return false;
    },
    w: 6,
    h: 6,
    us: [8, 8],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0;
      art(c, x + 1, y + 1, ['kS', 'ks', 'ks', 'kd'], { S: L(ST), s: ST, d: D(ST), k: used ? ORA : OFF });
      if (!used) return;
      fin(c);
      air(c, mix(ORA, 0.8), [1, 2, 0, 3, 1, 4, 0, 5, 1, 6]);
      return false;
    },
    sw: 4,
    sus: [6, 8],
  });

  add('smart-doorbell-camera', {
    f(c, used) {
      const o = used ? 1 : 0,
        pal = { l: LIFT, c: CHAR, b: BLK, s: hex('#4f4e5a'), G: used ? PALE : C.glass, R: used ? blend(BLUE, C.white, 0.55) : mix(BLUE, 0.75) };
      art(c, o + 1, o + 1, ['lcc', 'cGc', 'scb', 'cRb', 'csb'], pal); // the lens, rain streaks, the ringed button
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.9), [0, 5, 6, 4, 6, 6, 0, 3]); // the ring of light going round
      air(c, BLAZE, [5, 1]); // the lens catching it
      return false;
    },
    w: 5,
    h: 7,
    us: [7, 9],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        pal = { l: LIFT, c: CHAR, b: BLK, G: used ? PALE : C.glass, R: used ? blend(BLUE, C.white, 0.55) : mix(BLUE, 0.75) };
      art(c, x + 1, y + 1, ['lc', 'Gb', 'cb', 'Rb', 'cb'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.9), [1, 4, 0, 5, 1, 6]);
      return false;
    },
    sw: 4,
    sh: 7,
    sus: [6, 9],
  });

  add('smart-lock-keypad', {
    f(c, used) {
      const o = used ? 1 : 0,
        LIT = blend(BLUE, C.white, 0.4),
        pal = { k: OFF, l: GLINT, d: hex('#52606a'), S: P.CHROME, s: ST, e: D(ST), K, n: L(P.CHROME), G: P.LEDG, B: LIT };
      /* the glass with its dots, the rose, the lever (turning when it unlocks), the scratched keyhole */
      art(
        c,
        o + 1,
        o + 1,
        used ? ['lGk.', 'BkB.', 'kkk.', 'BkB.', 'sse.', 'sS..', 'sKSS'] : ['lkk.', 'dkd.', 'kkk.', 'dkd.', 'sse.', 'sSSS', 'sKn.'],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.85), [0, 3, 0, 5, 6, 2, 6, 4]);
      air(c, mix(P.LEDG, 0.8), [3, 0]);
      return false;
    },
    w: 6,
    h: 9,
    us: [8, 10],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        pal = { k: CHAR, S: P.CHROME, s: ST, G: P.LEDG, B: blend(BLUE, C.white, 0.4) };
      art(c, x + 1, y + 1, used ? ['..G', '..B', '..k', '..B', '..s', 'SSs', 'S.s'] : ['..k', '..k', '..k', '..k', '..s', 'SSs', '..s'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.85), [3, 2, 2, 3, 3, 4]);
      air(c, mix(P.LEDG, 0.8), [4, 0]);
      return false;
    },
    sw: 5,
    sh: 9,
    sus: [7, 10],
  });

  add('baby-monitor-camera', {
    f(c, used) {
      const o = used ? 1 : 0,
        IR = hex('#b0625a'),
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: OFF, s: OFF, r: IR, S: hex('#7f9a86'), p: hex('#aec2aa') };
      /* the round camera on its stand; beside it the parent's handset */
      art(
        c,
        o + 1,
        o + 1,
        used ? ['lrw...w', 'rkr.www', 'wrd.wSw', '.w..wpw', 'dwd.wwd'] : ['lww...w', 'wkw.www', 'wwd.wsw', '.w..wsw', 'dwd.wwd'],
        pal,
      );
      if (!used) return;
      fin(c);
      air(c, mix(IR, 0.8), [1, 1, 3, 0, 5, 1, 0, 3]); // infra-red, almost seen
      air(c, hex('#5a7866'), [11, 3, 11, 5, 9, 0]); // a grey-green cot on the little screen
      return false;
    },
    w: 9,
    h: 7,
    us: [12, 8],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        IR = hex('#b0625a'),
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: used ? IR : OFF };
      art(c, x + 1, y + 1, ['.lw..w', 'kww..w', '.wd..w', '.w...w', 'dwd..d'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(IR, 0.8), [1, 1, 0, 2, 1, 3, 0, 4]);
      return false;
    },
    sw: 8,
    sh: 7,
    sus: [10, 8],
  });

  add('smart-plug-socket', {
    f(c, used) {
      const o = used ? 1 : 0,
        ON = blend(P.LEDG, C.white, 0.4),
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: BLK, R: used ? ON : hex('#8f918c') };
      art(c, o + 1, o + 1, ['lww', 'wRw', 'wwd', '.k.'], pal); // the lamp's flex goes down from it
      if (!used) return;
      fin(c);
      air(c, mix(P.LEDG, 0.85), [1, 1, 5, 1, 1, 5, 5, 5]);
      air(c, HAZE, [6, 3, 0, 3]); // a click
      return false;
    },
    w: 5,
    h: 6,
    us: [7, 8],
    s(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: BLK, p: hex('#a9a595'), R: used ? blend(P.LEDG, C.white, 0.4) : hex('#8f918c') };
      art(c, x + 1, y + 1, ['lwp', 'Rwp', 'wdp', 'k.p'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(P.LEDG, 0.85), [1, 3, 0, 2, 0, 4]);
      return false;
    },
    sw: 5,
    sh: 6,
    sus: [7, 8],
  });

  add('smart-bulb-colour', {
    f(c, used) {
      const x = used ? 2 : 0,
        FR = hex('#bdbcb8'),
        V = blend(VIO, C.white, 0.35),
        pal = { w: WHT, e: D(WHT), k: CHAR, c: L(WHT), f: FR, l: L(FR), d: D(FR), V, v: VIO, W: blend(V, C.white, 0.5), r: blend(PINK, RED, 0.5) };
      art(c, x + 1, 1, ['wwe', '.k.', '.k.', '.c.'], pal); // the rose, the cord, the collar
      art(c, x + 1, 5, used ? ['WVV', 'VVr', '.r.'] : ['lff', 'ffd', '.d.'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(blend(PINK, RED, 0.5), 0.8), [7, 7, 6, 8, 8, 6, 5, 9, 6, 10]); // violet, turning red on one side
      glow(c, 0, 2, 8, 10, mix(VIO, 0.85));
      return false;
    },
    w: 5,
    h: 9,
    us: [9, 11],
  });

  add('smoke-alarm-modern', {
    f(c, used) {
      const x = used ? 2 : 0,
        y = used ? 1 : 0,
        pal = { w: WHT, l: L(WHT), d: D(WHT), s: hex('#8e8c84'), G: used ? hex('#e0483a') : mix(P.LEDG, 0.8) };
      art(c, x + 1, y + 1, ['.lw.', 'wssw', 'wsGw', '.wd.'], pal); // the dome from below: its slots, its little light
      fin(c);
      if (!used) return (air(c, hex('#a9a79c'), [1, 1, 0, 0]), false); // a cobweb
      air(c, mix(RED, 0.9), [2, 1, 7, 1, 2, 6, 7, 6]);
      air(c, HAZE, [1, 2, 0, 3, 0, 4, 1, 5, 8, 2, 9, 3, 9, 4, 8, 5]); // the shriek
      air(c, hex('#77747a'), [4, 9, 5, 8, 4, 7]); // and what set it off
      return false;
    },
    w: 6,
    h: 6,
    us: [10, 10],
    s(c, used) {
      const x = used ? 2 : 0,
        pal = { w: WHT, l: L(WHT), d: D(WHT), G: used ? hex('#e0483a') : mix(P.LEDG, 0.8) };
      art(c, x + 1, 1, ['lwwww', '.wGd.'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(RED, 0.9), [3, 3, 7, 3, 5, 4]);
      air(c, HAZE, [1, 2, 0, 3, 1, 4, 9, 2, 10, 3, 9, 4]);
      air(c, hex('#77747a'), [4, 7, 5, 6, 4, 5]);
      return false;
    },
    sw: 7,
    sh: 4,
    sus: [11, 8],
  });

  add('smart-floodlight-camera', {
    f(c, used) {
      const x = used ? 2 : 0,
        NEST = hex('#a39270'),
        pal = {
          f: used ? BLAZE : hex('#9a9c94'),
          F: used ? BLAZE : hex('#b4b6ac'),
          c: CHAR,
          l: LIFT,
          b: BLK,
          G: used ? PALE : C.glass,
          n: NEST,
          N: D(NEST),
        };
      art(c, x + 1, 1, ['fF.l.fF', 'ffcccff', '..cGb..', '..cbb..', '...nN..'], pal); // two lamps, the eye, the wasps' nest
      if (!used) return;
      fin(c);
      cone(c, 3, 4, 4, 10);
      cone(c, 8, 9, 4, 10);
      return false;
    },
    w: 9,
    h: 7,
    us: [13, 14],
    s(c, used) {
      const x = used ? 6 : 0,
        NEST = hex('#a39270'),
        pal = { f: used ? BLAZE : hex('#9a9c94'), c: CHAR, l: LIFT, b: BLK, G: used ? PALE : C.glass, n: NEST };
      art(c, x + 1, 1, ['.lcc', 'fcc.', 'ffcb', '.Gcb', '..n.'], pal); // the lamps tilted down
      if (!used) return;
      fin(c);
      cone(c, 5, 6, 5, 9, -0.5);
      return false;
    },
    sw: 6,
    sh: 7,
    sus: [12, 14],
  });

  add('smart-mirror-bathroom', {
    f(c, used) {
      const o = used ? 1 : 0,
        MIR = hex('#7f96a0'),
        DIM = hex('#6b828d'),
        MIST = hex('#aebbb9'),
        GHO = hex('#b9cbcc');
      c.rect(1 + o, 1 + o, 10 + o, 14 + o, MIR);
      c.rect(6 + o, 3 + o, 8 + o, 10 + o, DIM); // the dim doorway behind you
      c.line(2 + o, 8 + o, 5 + o, 3 + o, hex('#93a8ae'));
      c.line(3 + o, 9 + o, 6 + o, 4 + o, hex('#93a8ae'));
      if (used) {
        /* pale ghosts behind the reflection: the hour as two blocks, the weather as a cloud */
        c.rect(3 + o, 3 + o, 4 + o, 5 + o, GHO);
        c.rect(6 + o, 3 + o, 7 + o, 5 + o, GHO);
        dots(c, MIR, [4 + o, 4 + o, 6 + o, 4 + o]);
        c.row(8 + o, 4 + o, 6 + o, GHO);
        c.row(9 + o, 3 + o, 7 + o, GHO);
        dots(c, blend(GHO, AMB, 0.5), [7 + o, 7 + o, 8 + o, 7 + o, 8 + o, 8 + o]);
      }
      for (let y = 11; y <= 13; y++) for (let x = 2; x <= 9; x++) if (y === 13 || (x + y) % 2 === 0) c.set(x + o, y + o, MIST); // misted at the bottom
      dots(c, MIR, [3 + o, 13 + o, 4 + o, 12 + o, 4 + o, 13 + o, 7 + o, 13 + o]); // where a finger went
      c.frame(1 + o, 1 + o, 10 + o, 14 + o, used ? BLAZE : hex('#b3bab0')); // the strip of light round its edge
      if (!used) return;
      fin(c);
      for (let i = 0; i < 14; i += 2) air(c, HALO, [i, 0, i + 1, 17]);
      for (let i = 1; i < 17; i += 2) air(c, HALO, [0, i, 13, i + 1]);
      return false;
    },
    us: [14, 18],
    s(c, used) {
      const x = used ? 3 : 0,
        y = used ? 1 : 0;
      c.col(x + 1, y + 1, y + 14, used ? BLAZE : hex('#b3bab0'));
      c.col(x + 2, y + 1, y + 14, CHAR);
      if (!used) return;
      fin(c);
      for (let i = 1; i < 17; i++) air(c, HALO, [2 - (i % 2), i, i % 4 === 0 ? 0 : 2, i]);
      return false;
    },
    sw: 4,
    sus: [7, 18],
  });

  add('pet-camera-treat', {
    f(c, used) {
      const x = used ? 1 : 0,
        TR = hex('#8a6a44'),
        pal = {
          w: WHT,
          l: L(WHT),
          d: D(WHT),
          k: CHAR,
          b: BLK,
          g: used ? PALE : C.glass,
          e: used ? P.LEDG : CHAR,
          t: TR,
          T: L(TR),
          s: hex('#aaa79c'),
        };
      art(c, x + 1, 1, ['.lww.', 'lkgew', 'wwwww', 'wtTtw', 'wTttd', 'wswwd', 'dbbbd'], pal); // the eye, the hopper, the slot; a nose smear
      if (!used) return;
      dots(c, pal.T, [9, 5]); // a treat on its way
      fin(c);
      air(c, HAZE, [8, 8, 9, 7]);
      air(c, TR, [11, 8]);
      return false;
    },
    w: 7,
    h: 9,
    us: [12, 10],
    s(c, used) {
      const x = used ? 5 : 0,
        TR = hex('#8a6a44'),
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: CHAR, b: BLK, g: used ? PALE : C.glass, t: TR, T: L(TR) };
      art(c, x + 1, 1, ['.lww.', 'gkwww', 'wwwww', 'Twwww', 'twwwd', 'wwwwd', 'bwwwd'], pal);
      if (!used) return;
      dots(c, pal.T, [2, 5]);
      fin(c);
      air(c, HAZE, [4, 8, 3, 7]);
      air(c, TR, [0, 8]);
      return false;
    },
    sw: 7,
    sh: 9,
    sus: [12, 10],
  });
};
