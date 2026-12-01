/* Ordinary: modern, part b — small cameras and the screens of the home: the child's tablet, the photo frame, the
 * card reader, the television on its wall and what plays beside it, the speakers that listen, the games consoles
 * and the kit of somebody who films themselves. A screen that is on is a cold glow with a paler patch or two. */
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
    TEAL = hex('#4a9a98'),
    GRN = hex('#7aa860'),
    AMB = hex('#c09a4a'),
    BLUE = hex('#5f93c4'),
    HAZE = hex('#8d8a84'),
    FABRIC = hex('#6c6c74'); // speaker cloth
  /* A picture that has light in the air finishes itself (shade, outline), draws the light afterwards so that it
   * stays soft, and returns false. */
  const fin = (c) => (c.shade(), c.outline());
  /** Specks of light or haze on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };

  /* ---------- small cameras ---------- */
  add('action-camera-mount', {
    f(c, used) {
      const y = used ? 1 : 0,
        pal = { b: CHAR, c: hex('#77808a'), g: C.glass, G: C.glassLight, k: OFF, m: P.GREYP, M: L(P.GREYP), r: P.LEDR, w: PALE };
      art(c, 1, y + 1, used ? ['cbr', 'bwG', 'bGg', '.M.', 'mmm'] : ['cbb', 'bGg', 'bgk', '.M.', 'mmm'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(P.LEDR, 0.75), [3, 0]);
      return false;
    },
    h: 7,
    us: [5, 8],
    s(c, used) {
      const pal = { b: CHAR, c: hex('#77808a'), g: C.glass, G: C.glassLight, m: P.GREYP, M: L(P.GREYP), r: P.LEDR, w: PALE };
      art(c, 1, 1, used ? ['.rb', 'wbb', '.cb', '.M.', '.mm'] : ['.cb', 'gbb', '.cb', '.M.', '.mm'], pal);
    },
    sw: 5,
  });

  add('instant-camera-retro', {
    f(c, used) {
      const y = used ? 2 : 0,
        SKY = hex('#8fa9b8'),
        pal = {
          B: SKY,
          l: L(SKY),
          d: D(SKY),
          k: hex('#33323a'),
          g: C.glass,
          G: C.glassLight,
          F: used ? BLAZE : hex('#a9a89c'),
          w: hex('#d6d2c4'),
          p: hex('#9c9a8e'),
        };
      art(c, 1, y + 1, ['lkkkF', 'BkGkB', 'BkkkB', 'dwwwd'], pal);
      if (!used) return;
      art(c, 2, y + 5, ['www', 'wpw', 'wpw'], pal); // the print sliding out, still grey
      fin(c);
      air(c, BLAZE, [5, 1, 5, 0, 7, 1, 7, 3, 8, 3, 3, 1]); // the flash
      air(c, HALO, [8, 0, 2, 0, 7, 5, 8, 5, 4, 0, 6, 0]);
      return false;
    },
    w: 7,
    us: [9, 11],
    s(c, used) {
      const SKY = hex('#8fa9b8'),
        pal = { B: SKY, l: L(SKY), d: D(SKY), k: hex('#33323a'), g: C.glassLight, F: used ? BLAZE : hex('#a9a89c'), w: hex('#d6d2c4') };
      const x = used ? 2 : 0;
      art(c, x + 1, 1, ['.FlB', 'gkBB', 'gkBB', '.dBd'], pal);
      if (!used) return;
      dots(c, pal.w, [1, 4, 2, 4, 1, 5]); // the print drooping out of the front
      fin(c);
      air(c, BLAZE, [1, 1, 0, 0, 1, 2]);
      air(c, HALO, [0, 2, 2, 0]);
      return false;
    },
    sw: 6,
    sus: [8, 7],
  });

  /* ---------- screens about the house ---------- */
  add('kids-tablet-rubber-case', {
    f(c, used) {
      const o = used ? 1 : 0,
        ORA = hex('#c0733a');
      c.rect(1 + o, 3 + o, 6 + o, 7 + o, ORA); // the fat case
      c.row(1 + o, 2 + o, 5 + o, ORA); // its handle
      dots(c, ORA, [1 + o, 2 + o, 6 + o, 2 + o]);
      dots(c, L(ORA), [2 + o, 1 + o, 3 + o, 1 + o, 1 + o, 3 + o, 1 + o, 4 + o]);
      c.row(7 + o, 1 + o, 6 + o, D(ORA));
      c.clear(6 + o, 7 + o); // toothmarks on a corner
      dots(c, D(ORA), [5 + o, 7 + o, 6 + o, 6 + o]);
      c.rect(2 + o, 4 + o, 5 + o, 6 + o, used ? COLD : OFF);
      if (!used) return void dots(c, GLINT, [3, 4, 4, 5, 2, 6]); // sticky smears
      dots(c, hex('#d9cf9a'), [4, 5, 5, 5, 5, 6, 4, 6]); // a cartoon in pale colours
      dots(c, hex('#c9a2a4'), [3, 6]);
      dots(c, hex('#a9c79a'), [3, 7, 4, 7, 5, 7, 6, 7]);
      dots(c, PALE, [3, 5]);
      fin(c);
      glow(c, 0, 3, 9, 9, AIR);
      return false;
    },
    w: 8,
    h: 9,
    us: [10, 10],
    s(c, used) {
      const x = used ? 2 : 0,
        ORA = hex('#c0733a');
      c.line(x + 1, 7, x + 3, 2, ORA); // the slab leaning back
      c.line(x + 2, 7, x + 4, 2, D(ORA));
      c.line(x + 4, 3, x + 6, 7, ORA); // the handle folded out as a stand
      dots(c, L(ORA), [x + 3, 2]);
      if (!used) return;
      c.line(x + 1, 6, x + 2, 3, COLD);
      fin(c);
      glow(c, 0, 1, x + 1, 7, AIR);
      return false;
    },
    sw: 8,
    sh: 9,
    sus: [10, 9],
  });

  add('digital-photo-frame', {
    f(c, used) {
      const o = used ? 1 : 0,
        MOUNT = hex('#c9c5b6');
      c.rect(1 + o, 1 + o, 7 + o, 6 + o, CHAR);
      c.row(1 + o, 1 + o, 7 + o, LIFT);
      dots(c, HAZE, [3 + o, 1 + o, 6 + o, 1 + o]); // dust on the top edge
      c.rect(2 + o, 2 + o, 6 + o, 5 + o, MOUNT);
      if (!used) {
        c.rect(3, 3, 5, 4, hex('#6f7f86')); // a pale photo: three heads against a grey sky
        dots(c, hex('#a8927c'), [3, 4, 5, 4]);
        dots(c, hex('#b9a48c'), [4, 3]);
        dots(c, hex('#5a5560'), [4, 4]);
        return;
      }
      c.rect(4, 4, 6, 5, hex('#c3ae96')); // one face fading into another
      dots(c, hex('#a9bcc0'), [4, 4, 6, 4, 5, 5]);
      dots(c, hex('#6c5a58'), [5, 4]);
      fin(c);
      glow(c, 0, 0, 10, 9, AIR);
      return false;
    },
    w: 9,
    h: 8,
    us: [11, 10],
    s(c, used) {
      const x = used ? 2 : 0;
      c.line(x + 1, 6, x + 2, 1, CHAR); // the thin frame, leaning
      c.line(x + 3, 3, x + 4, 6, LIFT); // its fold-out stand
      dots(c, HAZE, [x + 2, 1]);
      if (!used) return;
      dots(c, COLD, [x + 1, 5, x + 1, 4, x + 2, 3, x + 2, 2]);
      fin(c);
      glow(c, 0, 1, x + 1, 6, AIR);
      return false;
    },
    sw: 6,
    sh: 8,
    sus: [8, 8],
  });

  add('contactless-card-reader', {
    f(c, used) {
      const y = used ? 3 : 0,
        pal = { b: CHAR, l: LIFT, k: BLK, s: OFF, g: P.GREYP, w: C.paper, S: COLD, P: PALE, G: P.LEDG, i: C.slate };
      art(c, 1, y + 1, used ? ['lwG', 'SPS', 'SSP', 'gkg', 'kgk'] : ['lwb', 'sss', 'sss', 'gkg', 'kgk'], pal);
      if (used) art(c, 1, 1, ['ww.', 'i.w', '.w.'], pal); // the receipt curling over
    },
    w: 5,
    h: 7,
    us: [5, 10],
    s(c, used) {
      const y = used ? 3 : 0,
        pal = { b: CHAR, l: LIFT, k: BLK, s: used ? COLD : OFF, g: P.GREYP, w: C.paper, i: C.slate };
      art(c, 1, y + 1, ['.wl', 'sbb', 'sbb', 'gbk', 'gk.'], pal);
      if (used) art(c, 1, 1, ['ww.', 'i.w', '.w.'], pal);
    },
    sw: 5,
    sh: 7,
    sus: [5, 10],
  });

  /* ---------- the television and what plays beside it ---------- */
  add('smart-tv-wall-mounted', {
    f(c, used) {
      const o = used ? 1 : 0; // room for its light all round
      c.rect(1 + o, 1 + o, 30 + o, 13 + o, BLK); // a vast thin rectangle
      c.row(1 + o, 1 + o, 30 + o, CHAR);
      c.col(1 + o, 1 + o, 13 + o, CHAR);
      c.rect(2 + o, 2 + o, 29 + o, 12 + o, used ? COLD : OFF);
      dots(c, used ? PALE : mix(RED, 0.8), [29 + o, 13 + o]); // the little light in its corner
      dots(c, CHAR, [15 + o, 14 + o, 15 + o, 15 + o, 16 + o, 16 + o, 16 + o, 17 + o]); // the trailing cable
      if (!used) {
        /* the dim room in the glass: a window, a lamp, a streak across it all */
        c.rect(5, 4, 9, 9, hex('#26353c'));
        c.col(7, 4, 9, OFF);
        c.row(6, 5, 9, OFF);
        dots(c, GLINT, [22, 9, 23, 9, 22, 10, 23, 10, 23, 11]);
        c.line(17, 11, 24, 3, hex('#263238'));
        c.line(18, 11, 25, 3, hex('#263238'));
        return;
      }
      /* a menu: one wide picture and rows of tiles */
      c.rect(4, 4, 29, 7, hex('#5f7f93'));
      c.rect(4, 4, 13, 7, hex('#7d8fa6'));
      dots(c, PALE, [5, 6, 6, 6, 7, 6, 8, 6, 5, 5, 6, 5]);
      dots(c, hex('#c4b08a'), [23, 5, 24, 5, 23, 6, 24, 6, 25, 6]);
      const tiles = [VIO, TEAL, AMB, PINK, GRN, RED, BLUE];
      for (let i = 0; i < 7; i++) {
        c.rect(4 + i * 4, 9, 6 + i * 4, 10, blend(tiles[i], COLD, 0.35));
        c.row(12, 4 + i * 4, 6 + i * 4, blend(tiles[(i + 3) % 7], COLD, 0.55));
      }
      c.frame(7, 8, 11, 11, PALE); // the tile that is chosen
      fin(c);
      for (let x = 1; x <= 32; x++) air(c, AIR, [x, 16 + (x % 2), x + (x % 2), 18 + (x % 3 ? 1 : 0)]); // a cold light on the room
      air(c, AIR, [0, 4, 0, 7, 0, 10, 0, 13, 33, 4, 33, 7, 33, 10, 33, 13, 5, 0, 10, 0, 15, 0, 20, 0, 25, 0, 29, 0]);
      return false;
    },
    us: [34, 21],
    s(c, used) {
      const x = used ? 5 : 0;
      c.col(x + 1, 1, 13, used ? COLD : OFF); // a sliver off the wall
      c.col(x + 2, 1, 13, BLK);
      dots(c, CHAR, [x + 2, 1]);
      c.rect(x + 3, 5, x + 4, 8, P.GREYP); // the bracket
      dots(c, D(P.GREYP), [x + 4, 5, x + 4, 8]);
      dots(c, CHAR, [x + 3, 12, x + 3, 13, x + 3, 14, x + 4, 15, x + 4, 16, x + 4, 17]); // the cable down the wall
      if (!used) return;
      fin(c);
      glow(c, 0, 0, x + 1, 14, AIR);
      air(c, AIR, [1, 16, 3, 17, 4, 15, 0, 17]);
      return false;
    },
    sw: 6,
    sus: [11, 19],
  });

  add('soundbar', {
    f(c, used) {
      const y = used ? 2 : 0;
      c.rect(1, y + 4, 13, y + 5, FABRIC); // the long bar, cloth along its front
      c.dither(1, y + 4, 13, y + 5, hex('#5a5a62'));
      c.row(y + 4, 1, 13, CHAR);
      dots(c, BLK, [1, y + 5, 13, y + 5]);
      dots(c, used ? BLAZE : HAZE, [7, y + 5]); // its single light
      c.rect(15, y + 1, 18, y + 5, CHAR); // the little subwoofer
      c.row(y + 1, 15, 18, LIFT);
      c.rect(16, y + 2, 17, y + 4, BLK);
      dots(c, LIFT, [16, y + 3]);
      if (!used) return;
      fin(c);
      air(c, HAZE, [6, 4, 7, 3, 8, 4, 4, 3, 5, 2, 6, 1, 7, 1, 8, 1, 9, 2, 10, 3]); // sound rolling off the cloth
      return false;
    },
    w: 20,
    h: 7,
    us: [20, 9],
    s(c, used) {
      const x = used ? 3 : 0;
      c.rect(x + 2, 1, x + 6, 5, CHAR); // the subwoofer's flank
      c.row(1, x + 2, x + 6, LIFT);
      dots(c, BLK, [x + 4, 3, x + 5, 3]); // its port
      c.rect(x + 1, 4, x + 2, 5, FABRIC); // the bar, end on
      dots(c, LIFT, [x + 1, 4]);
      if (!used) return;
      fin(c);
      air(c, HAZE, [2, 2, 1, 3, 1, 4, 2, 5, 0, 1, 0, 6]);
      return false;
    },
    sw: 8,
    sh: 7,
    sus: [11, 8],
  });

  add('mini-projector', {
    f(c, used) {
      const o = used ? 2 : 0,
        pal = { g: P.GREYP, l: L(P.GREYP), d: D(P.GREYP), G: used ? BLAZE : C.glassLight, k: used ? PALE : C.glass, K: used ? PALE : OFF, t: CHAR };
      art(c, o + 1, o + 1, ['lggg', 'gGkg', 'gkKd', '.tt.'], pal);
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 7, 6, HALO); // the beam, straight at us
      air(c, BLAZE, [2, 2, 5, 5, 2, 5, 5, 2]);
      return false;
    },
    h: 6,
    us: [8, 8],
    s(c, used) {
      const x = used ? 10 : 0,
        pal = { g: P.GREYP, l: L(P.GREYP), d: D(P.GREYP), G: used ? BLAZE : C.glassLight, k: hex('#55565c'), t: CHAR };
      art(c, x + 1, used ? 3 : 1, ['.lgg', 'Ggkg', '.gkd', '..t.'], pal);
      if (!used) return;
      fin(c);
      /* a widening cone of pale light across the room, dust turning in it */
      for (let i = 1; i <= 9; i++) {
        const r = Math.floor(i / 3);
        for (let y = 4 - r; y <= 4 + r; y++)
          if (Math.abs(y - 4) === r || i < 3 || (i + y) % 2 === 0) air(c, i < 3 ? BLAZE : Math.abs(y - 4) === r ? HALO : mix(HALO, 0.8), [10 - i, y]);
      }
      air(c, BLAZE, [5, 4, 2, 3, 3, 6]);
      return false;
    },
    sw: 6,
    sh: 6,
    sus: [16, 9],
  });

  /* ---------- the speakers that listen ---------- */
  {
    /* a cloth cylinder; listening, a ring of blue light goes round its top (bright: where the light is just now) */
    const cyl = (c, used, bright) => {
      const y = used ? 1 : 0,
        pal = { k: CHAR, l: L(FABRIC), g: FABRIC, d: D(FABRIC), B: BLUE, W: blend(BLUE, C.white, 0.6) };
      art(c, 1, y + 1, [used ? ['WBB', 'BWB', 'BBW'][bright] : 'kkk', 'lgd', 'lgg', 'lgd', 'lgg', 'lgd'], pal);
      if (!used) return;
      fin(c);
      air(c, mix(BLUE, 0.8), [bright + 1, 0, bright ? 0 : 4, 1]);
      return false;
    };
    add('smart-speaker-cylinder', { f: (c, used) => cyl(c, used, 1), s: (c, used) => cyl(c, used, 0), w: 5, h: 8, sw: 5, us: [5, 9], sus: [5, 9] });
  }

  {
    const puck = (c, used, turned) => {
      const y = used ? 3 : 0,
        pal = { c: CHAR, L: LIFT, l: hex('#55545e'), g: hex('#4a4954'), d: BLK, T: TEAL, t: blend(TEAL, C.white, 0.4) };
      art(c, 1, y + 1, ['.cLc.', used ? (turned ? 'tTggd' : 'lTtTd') : 'lgggd'], pal);
      if (!used) return;
      fin(c);
      air(c, HAZE, [2, 1, 3, 1, 4, 1, 1, 2, 5, 2]); // its voice
      air(c, mix(TEAL, 0.7), turned ? [0, 6] : [2, 6, 4, 6]);
      return false;
    };
    add('smart-speaker-puck', { f: (c, used) => puck(c, used, false), s: (c, used) => puck(c, used, true), w: 7, sw: 7, us: [7, 7], sus: [7, 7] });
  }

  add('smart-display-kitchen', {
    f(c, used) {
      const o = used ? 1 : 0;
      c.rect(1 + o, 1 + o, 6 + o, 3 + o, CHAR);
      c.row(1 + o, 1 + o, 6 + o, LIFT);
      c.rect(2 + o, 2 + o, 5 + o, 3 + o, used ? COLD : OFF);
      c.row(4 + o, 1 + o, 6 + o, FABRIC); // the cloth wedge it leans on
      dots(c, D(FABRIC), [2 + o, 4 + o, 4 + o, 4 + o, 6 + o, 4 + o]);
      if (!used) return void dots(c, hex('#76868a'), [3, 2, 4, 3]); // flour fingerprints
      dots(c, PALE, [3, 3, 4, 3, 3, 4]); // a recipe in pale panels
      dots(c, AMB, [6, 3]); // and a timer
      dots(c, blend(COLD, K, 0.3), [6, 4]);
      fin(c);
      glow(c, 0, 0, 9, 5, AIR);
      return false;
    },
    us: [10, 7],
    s(c, used) {
      const x = used ? 2 : 0;
      art(c, x + 1, 1, ['..sb', '.sbf', 'sbfd', 'ffdf'], { s: used ? COLD : OFF, b: CHAR, f: FABRIC, d: D(FABRIC) });
      if (!used) return;
      fin(c);
      glow(c, 0, 0, x + 1, 3, AIR);
      return false;
    },
    sw: 6,
    sus: [8, 6],
  });

  /* ---------- games ---------- */
  add('games-console-tower', {
    f(c, used) {
      const y = used ? 2 : 0,
        LIT = blend(BLUE, C.white, 0.55),
        pal = {
          w: WHT,
          l: L(WHT),
          d: D(WHT),
          k: BLK,
          c: CHAR,
          s: LIFT,
          h: HAZE,
          b: used ? LIT : mix(BLUE, 0.5),
          g: used ? blend(BLUE, C.white, 0.25) : BLK,
        };
      art(c, 1, y + 1, ['l..w', 'whkw', 'wgkw', 'wgsw', 'wgkw', 'wbkw', 'wgkw', 'wgkw', 'dkkd'], pal);
      art(c, 5, y + 7, ['cs.', 'cgc', 'c.c'], pal); // the controller leaning on it
      if (!used) return;
      fin(c);
      air(c, HAZE, [2, 1, 3, 0, 4, 1, 1, 0]); // hot air from the vents
      return false;
    },
    w: 9,
    h: 11,
    us: [9, 13],
    s(c, used) {
      const y = used ? 2 : 0,
        pal = { w: WHT, l: L(WHT), d: D(WHT), k: BLK, c: CHAR, h: HAZE };
      art(c, 1, y + 1, ['.lwwwk', 'lwwwwc', 'wwwwhk', 'wwwwwk', 'wwwwhc', 'wwwwwk', 'wwwwwk', 'dwwwwk', 'kkkkkk'], pal);
      if (!used) return;
      dots(c, blend(BLUE, C.white, 0.55), [1, y + 6]);
      fin(c);
      air(c, HAZE, [3, 1, 4, 0, 5, 1, 2, 0]);
      return false;
    },
    sw: 8,
    sh: 11,
    sus: [8, 13],
  });

  add('handheld-console-docked', {
    f(c, used) {
      const RD = hex('#b05a50'),
        BL = hex('#5f86a8'),
        pal = {
          R: RD,
          B: BL,
          r: D(RD),
          b: D(BL),
          s: OFF,
          i: GLINT,
          d: CHAR,
          l: LIFT,
          k: BLK,
          g: mix(P.LEDG, 0.6),
          S: COLD,
          P: PALE,
          a: AMB,
          G: GRN,
          n: hex('#3d4c58'),
        };
      if (!used) return void art(c, 1, 1, ['RsissssB', 'RssssssB', 'lldddddd', 'kddlddgk'], pal); // slotted into its scuffed dock
      art(c, 2, 2, ['RSSSSSSB', 'rSPSSaSB', 'RSSGSSSb', 'RnnnnnnB'], pal); // lifted out, a bright little game on it
      fin(c);
      glow(c, 0, 0, 11, 7, AIR);
      return false;
    },
    us: [12, 8],
    s(c, used) {
      const RD = hex('#b05a50');
      if (!used) return void art(c, 1, 1, ['.R.', '.R.', 'ldd', 'kdd'], { R: RD, d: CHAR, l: LIFT, k: BLK });
      c.line(4, 4, 5, 1, RD); // on its own, leaning on its little stand
      c.line(3, 4, 4, 1, COLD);
      dots(c, CHAR, [6, 4, 6, 3]);
      fin(c);
      glow(c, 0, 0, 3, 5, AIR);
      return false;
    },
    sw: 5,
    sus: [8, 6],
  });

  /* ---------- for somebody who films themselves ---------- */
  add('ring-light-tripod', {
    f(c, used) {
      const x = used ? 3 : 0,
        y = used ? 2 : 0,
        RING = used ? BLAZE : WHT;
      for (let j = 1; j <= 9; j++)
        for (let i = 1; i <= 9; i++) {
          const r = Math.hypot(i - 5, j - 5);
          if (r <= 4.6 && r > 3.3) c.set(x + i, y + j, used ? RING : i + j < 9 ? L(WHT) : i + j > 12 ? D(WHT) : WHT);
        }
      c.col(x + 5, y + 4, y + 6, used ? COLD : OFF); // the phone in its holder
      dots(c, LIFT, [x + 5, y + 7, x + 5, y + 3]);
      dots(c, CHAR, [x + 5, y + 8]);
      c.col(x + 5, y + 10, y + 24, CHAR); // the pole
      dots(c, LIFT, [x + 5, y + 10, x + 5, y + 16, x + 5, y + 17]);
      c.line(x + 5, y + 24, x + 2, y + 28, CHAR); // three legs
      c.line(x + 5, y + 24, x + 8, y + 28, CHAR);
      c.col(x + 5, y + 24, y + 28, LIFT);
      c.col(x + 9, y + 9, y + 17, BLK); // the cable dangling
      dots(c, LIFT, [x + 9, y + 18]);
      if (!used) return;
      fin(c);
      glow(c, 0, 0, 16, 14, HALO);
      air(c, BLAZE, [x + 5, 0, x + 0, y + 0, x + 10, y + 0, 0, y + 5, 16, y + 5, x + 0, y + 10, x + 10, y + 10]);
      return false;
    },
    w: 11,
    h: 30,
    us: [17, 32],
    s(c, used) {
      const x = used ? 6 : 0,
        y = used ? 2 : 0,
        RING = used ? BLAZE : WHT;
      c.col(x + 3, y + 1, y + 9, used ? HALO : D(WHT)); // the ring, a thin oval
      c.col(x + 2, y + 2, y + 8, RING);
      dots(c, used ? BLAZE : L(WHT), [x + 2, y + 2, x + 2, y + 3]);
      dots(c, CHAR, [x + 4, y + 5]);
      c.col(x + 3, y + 10, y + 24, CHAR);
      dots(c, LIFT, [x + 3, y + 10, x + 3, y + 16, x + 3, y + 17]);
      c.line(x + 3, y + 24, x + 1, y + 28, CHAR);
      c.line(x + 3, y + 24, x + 5, y + 28, CHAR);
      c.col(x + 3, y + 24, y + 28, LIFT);
      if (!used) return;
      fin(c);
      glow(c, -3, 0, x, 13, HALO); // its light thrown sideways
      air(c, BLAZE, [x - 1, y + 3, x - 1, y + 7, x - 3, y + 5, 1, y + 5]);
      return false;
    },
    sw: 7,
    sus: [13, 32],
  });

  add('streaming-mic-boom-arm', {
    f(c, used) {
      const x = used ? 2 : 0,
        MESH = hex('#6a6a72');
      c.row(10, x + 7, x + 9, P.GREYP); // the clamp on the desk edge
      dots(c, CHAR, [x + 8, 9]);
      c.col(x + 8, 2, 8, LIFT); // the arm, straight up
      dots(c, BLK, [x + 8, 4, x + 8, 7]); // the cable taped along it
      dots(c, CHAR, [x + 8, 1]);
      c.row(1, x + 4, x + 7, LIFT); // ...and over towards us
      dots(c, BLK, [x + 5, 1]);
      dots(c, CHAR, [x + 3, 2]);
      c.rect(x + 2, 3, x + 3, 9, BLK); // the microphone hanging
      c.row(3, x + 2, x + 3, LIFT);
      dots(c, CHAR, [x + 2, 8, x + 2, 9]);
      dots(c, used ? P.LEDR : mix(P.LEDR, 0.4), [x + 3, 8]);
      for (let j = 4; j <= 7; j++) for (let i = 1; i <= 4; i++) if ((i > 1 && i < 4) || (j > 4 && j < 7)) c.set(x + i, j, (i + j) % 2 ? MESH : HAZE); // the pop filter in front
      if (!used) return;
      fin(c);
      air(c, HAZE, [1, 4, 0, 5, 0, 6, 1, 7, 8, 4, 8, 7]); // the filter trembling, the voice going out
      return false;
    },
    w: 11,
    h: 12,
    us: [13, 12],
    s(c, used) {
      const x = used ? 2 : 0,
        MESH = hex('#6a6a72');
      c.row(10, x + 8, x + 10, P.GREYP);
      c.line(x + 9, 9, x + 7, 2, LIFT); // the arm in profile: up, a knee, down to the microphone
      dots(c, BLK, [x + 8, 5, x + 9, 8]);
      dots(c, CHAR, [x + 7, 1]);
      c.line(x + 6, 1, x + 4, 3, LIFT);
      c.rect(x + 3, 4, x + 4, 8, BLK);
      c.row(4, x + 3, x + 4, LIFT);
      dots(c, CHAR, [x + 3, 7, x + 3, 8]);
      dots(c, used ? P.LEDR : mix(P.LEDR, 0.4), [x + 3, 6]);
      c.col(x + 1, 4, 7, MESH); // the pop filter, edge on
      dots(c, HAZE, [x + 1, 4, x + 1, 6]);
      if (!used) return;
      fin(c);
      air(c, HAZE, [1, 3, 0, 4, 0, 5, 0, 6, 1, 7]);
      return false;
    },
    sw: 12,
    sh: 12,
    sus: [14, 12],
  });
};
