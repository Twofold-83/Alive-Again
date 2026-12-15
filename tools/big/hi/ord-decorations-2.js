/* Ordinary: decorations, part 2 — white ceramic antlers, a devotional print with its lamp, a mourning wreath of hair and a sailor's valentine of shells, drawn again finer than the stage's pixels (see _kit.js). */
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
    for (const q of s.trim().split(/\s+/)) {
      const [x, y] = q.split(',').map(Number);
      c.set(x, y, col);
    }
  };
  /** A small picture in letters: rows of characters, pal maps a character to a colour ('.' and ' ' draw nothing). */
  const art = (c, x, y, rows, pal) => {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
  };
  /** Draw a thing on a canvas of its own size and put it at dx, dy (optionally mirrored). */
  const sub = (c, w, h, dx, dy, fn, flip = false) => {
    const t = canvas(w, h);
    fn(t);
    c.stamp(t, dx, dy, flip);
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
  /** A slab with a light top and left edge, a dark bottom and right edge, in the tones of p. */
  const slab = (c, x0, y0, x1, y1, p) => {
    c.rect(x0, y0, x1, y1, p.m);
    c.row(y0, x0, x1, p.l);
    c.col(x0, y0, y1, p.l);
    c.row(y1, x0, x1, p.d);
    c.col(x1, y0, y1, p.d);
  };
  /** A thick line. */
  const thick = (c, x0, y0, x1, y1, col, t = 2) => {
    for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) c.line(x0 + i, y0 + j, x1 + i, y1 + j, col);
  };
  /* effects, only ever on empty pixels */
  const e = (c, x, y, col) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < c.w && y < c.h && !c.get(x, y)) c.set(x, y, col);
  };
  /** A soft halo: a checker of the colour on the empty pixels near x, y. */
  const halo = (c, cx, cy, rx, ry, col, step = 2) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (x + y) % step === 0) e(c, x, y, col);
  };
  const ST = P(C.steel),
    IR = { hi: hex('#8a8a96'), l: hex('#62626e'), m: C.iron, d: hex('#383842'), dd: C.ironDark },
    BK = { hi: hex('#7a7688'), l: hex('#4c4856'), m: hex('#34313c'), d: hex('#24212a'), dd: hex('#16141a') },
    WD = { hi: C.woodPale, l: C.woodLight, m: C.wood, d: C.woodDark, dd: hex('#33201a') },
    PW = { hi: hex('#d2b48a'), l: C.woodPale, m: hex('#93714c'), d: hex('#6f5238'), dd: hex('#4a3626') }, // pale wood
    BR = { hi: hex('#e2c878'), l: C.gold, m: C.brass, d: hex('#6e5626'), dd: hex('#4a3a1c') },
    WH = { hi: hex('#f2eee2'), l: C.white, m: hex('#c9c4b4'), d: hex('#9c9788'), dd: hex('#6e6a60') },
    PA = { hi: hex('#e2dac2'), l: C.paper, m: hex('#b0a688'), d: hex('#8a8068'), dd: hex('#5e5848') },
    GL = { hi: hex('#d2e4e4'), l: C.glassLight, m: C.glass, d: hex('#40606c'), dd: hex('#2c4450') },
    RD = { hi: hex('#d86a52'), l: hex('#c84a3a'), m: C.red, d: C.blood, dd: hex('#5e1414') },
    WATER = hex('#7fa6b4'),
    WATERL = hex('#b6d2d6'),
    GLOW = C.glow,
    INKY = hex('#1e1b24');

  /* ---------- white ceramic antlers ---------- */
  {
    const CE = { hi: hex('#fbf8ee'), l: hex('#e8e4d6'), m: hex('#cdc8b8'), d: hex('#a29c8e'), dd: hex('#77726a') },
      SH = P(hex('#5a5a66')),
      WIRE = hex('#34463a'),
      OFF = hex('#a89a6a'),
      ON = hex('#fff0a0');
    const limb = (c, pts, t = 2) => {
      for (let i = 0; i < pts.length - 1; i++) thick(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], CE.m, t);
      for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], CE.hi);
    };
    const FB = [[5, 9], [10, 13], [13, 6], [22, 7], [26, 12], [31, 8], [8, 4], [28, 4]],
      SB = [[8, 14], [12, 8], [16, 11], [19, 5], [14, 4]];
    const wire = (c, B) => {
      for (let i = 0; i < B.length - 1; i++) c.line(B[i][0], B[i][1] + 1, B[i + 1][0], B[i + 1][1] + 1, WIRE);
    };
    add('antlers-white-ceramic', {
      res: 3,
      w: 36,
      h: 27,
      need: 'side used sideUsed',
      sw: 24,
      f(c, used) {
        limb(c, [[15, 16], [9, 12], [5, 7], [4, 2]], 3);
        limb(c, [[9, 12], [10, 5], [12, 2]]);
        limb(c, [[6, 8], [2, 8]]);
        limb(c, [[12, 14], [14, 9], [15, 6]]);
        c.mirror();
        // the little shield
        c.poly([[13, 14], [22, 14], [22, 20], [18, 24], [17, 24], [13, 20]], SH.m);
        c.row(14, 13, 22, SH.l);
        c.col(13, 14, 20, SH.l);
        c.line(22, 15, 22, 20, SH.d);
        c.line(18, 24, 22, 20, SH.d);
        c.oval(15, 15, 20, 19, CE.l); // the boss the antlers grow from
        c.row(15, 16, 18, CE.hi);
        wire(c, FB.slice(0, 6));
        for (const [x, y] of FB) c.set(x, y, used ? ON : OFF);
      },
      s(c, used) {
        c.rect(2, 13, 4, 24, SH.m); // the shield, edge-on against the wall
        c.col(2, 13, 24, SH.l);
        c.rect(5, 15, 7, 19, CE.l);
        limb(c, [[6, 16], [12, 12], [17, 7], [19, 2]], 3);
        limb(c, [[12, 12], [11, 5], [13, 2]]);
        limb(c, [[16, 9], [21, 8]]);
        limb(c, [[8, 15], [8, 9]]);
        wire(c, SB);
        for (const [x, y] of SB) c.set(x, y, used ? ON : OFF);
      },
      after(c, view, used) {
        if (!used) return;
        for (const [x, y] of view === 'used' ? FB : SB) {
          c.set(x, y, ON);
          for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.set(x + i, y + j, hex('#e9c45a'));
        }
      },
    });
  }

  /* ---------- a devotional print, a red lamp beneath ---------- */
  {
    const GF = { hi: hex('#ecd58a'), l: C.gold, m: C.brass, d: hex('#6e5626'), dd: hex('#4a3a1c') },
      ROBE = hex('#8e3a34'),
      ROBED = hex('#62262a'),
      CLOAK = hex('#3e4e6e'),
      CLOAKD = hex('#2a3650'),
      SKY = hex('#c0b48a'),
      SKYD = hex('#9a8e68'),
      SKIN = hex('#c79f7c'),
      HAIR = hex('#5a3a26');
    const lamp = (c, x, y, lit) => {
      c.rect(x - 1, y, x + 5, y, GF.m); // the bracket
      c.set(x - 1, y, GF.hi);
      c.rect(x, y - 5, x + 4, y - 1, lit ? hex('#e0483a') : hex('#7a2222'));
      c.col(x, y - 5, y - 1, lit ? hex('#f4a070') : hex('#a03a32'));
      c.col(x + 4, y - 5, y - 1, lit ? hex('#b02a26') : hex('#521616'));
      c.row(y - 6, x, x + 4, GF.l);
      if (lit) {
        c.rect(x + 1, y - 4, x + 3, y - 2, hex('#f6c060'));
        c.set(x + 2, y - 3, hex('#fff2b0'));
      }
      c.rect(x + 1, y + 1, x + 3, y + 1, GF.d);
      c.set(x + 2, y + 2, GF.m);
    };
    add('sacred-heart-print', {
      res: 3,
      w: 27,
      h: 36,
      need: 'side used sideUsed',
      sw: 21,
      f(c, used) {
        c.rect(3, 2, 23, 24, GF.m);
        c.rect(3, 2, 23, 3, GF.hi);
        c.rect(3, 2, 4, 24, GF.l);
        c.rect(22, 4, 23, 24, GF.d);
        c.rect(5, 23, 23, 24, GF.dd);
        dots(c, '3,2 23,2 3,24 23,24 13,2 13,24', GF.hi);
        c.rect(6, 5, 20, 21, SKY);
        c.rect(6, 5, 20, 5, SKYD);
        c.oval(9, 5, 17, 12, used ? hex('#f0e0a0') : hex('#d8cc9a')); // the halo
        c.poly([[7, 21], [8, 14], [11, 12], [15, 12], [18, 14], [19, 21]], CLOAK);
        c.poly([[10, 21], [11, 13], [15, 13], [16, 21]], ROBE);
        c.col(8, 15, 21, CLOAKD);
        c.col(15, 14, 21, ROBED);
        c.rect(11, 7, 15, 12, SKIN); // the face, the hair, the beard
        c.rect(10, 6, 16, 7, HAIR);
        c.col(10, 7, 12, HAIR);
        c.col(16, 7, 12, HAIR);
        c.row(12, 12, 14, HAIR);
        dots(c, '12,9 14,9', INKY);
        c.rect(12, 15, 14, 17, used ? hex('#f05a3a') : hex('#b3342c')); // the heart
        c.set(13, 14, used ? hex('#fff2b0') : C.flame);
        c.set(13, 18, used ? hex('#f05a3a') : hex('#b3342c'));
        c.set(12, 15, used ? hex('#f6c060') : hex('#d05a4a'));
        c.row(16, 12, 14, used ? hex('#f6c060') : hex('#5e1414')); // the thorns
        if (used) dots(c, '11,14 15,14 10,16 16,16 11,18 15,18 13,12', hex('#f6c060'));
        dots(c, '17,17 18,18 9,18', SKIN); // the pointing hands
        lamp(c, 11, 31, used);
      },
      s(c, used) {
        c.rect(7, 2, 9, 24, GF.d); // the frame's outer edge, the print seen aslant
        c.col(7, 2, 24, GF.m);
        c.rect(10, 2, 15, 24, GF.m);
        c.row(2, 10, 15, GF.hi);
        c.col(15, 3, 24, GF.dd);
        c.rect(10, 23, 15, 24, GF.dd);
        c.rect(11, 5, 13, 21, SKY);
        c.rect(11, 13, 13, 21, CLOAK);
        c.col(12, 13, 21, ROBE);
        c.rect(11, 8, 13, 11, SKIN);
        c.row(7, 11, 13, HAIR);
        c.set(12, 15, used ? hex('#f6c060') : hex('#b3342c'));
        c.set(12, 16, used ? hex('#f05a3a') : hex('#b3342c'));
        c.rect(9, 31, 12, 31, GF.d);
        lamp(c, 12, 31, used);
      },
      after(c, view, used) {
        if (!used) return;
        const x = view === 'used' ? 13 : 14;
        halo(c, x, 28, 6, 5, hex('#c8483a'), 2);
      },
    });
  }

  /* ---------- a mourning wreath of hair in a shadow box ---------- */
  {
    const FR = { hi: hex('#6e6a7a'), l: hex('#46424e'), m: hex('#2c2932'), d: hex('#1e1b24'), dd: hex('#141218') },
      BACK = hex('#b0a688'),
      BACKD = hex('#8a8068'),
      H1 = hex('#6b4630'),
      H2 = hex('#8c6a4a'),
      H3 = hex('#4a2f22'),
      H4 = hex('#8d8a84'),
      H5 = hex('#b8a888');
    const wreath = (c, cx, cy, rx, ry, loose) => {
      for (let i = 0; i < 26; i++) {
        const a = Math.PI * (0.62 + (i / 25) * 1.76),
          x = Math.round(cx + Math.cos(a) * rx),
          y = Math.round(cy + Math.sin(a) * ry),
          col = [H1, H2, H3, H4][i % 4];
        if (loose && i > 21) continue;
        c.set(x, y, col);
        c.set(x + (i % 2 ? 1 : -1), y, [H2, H3, H4, H1][i % 4]);
        c.set(x, y + (i % 3 ? 1 : -1), col);
        if (i % 5 === 2) {
          c.set(x, y, H5); // a tiny flower of hair
          c.set(x + 1, y, H5);
          c.set(x, y - 1, H5);
          c.set(x + 1, y - 1, H4);
        }
      }
      dots(c, `${cx},${cy - 1} ${cx - 1},${cy} ${cx + 1},${cy} ${cx},${cy + 1}`, H3); // a knot at the heart of it
      c.set(cx, cy, H5);
    };
    const crack = (c, x, y) => {
      const G = hex('#e6ecee');
      c.line(x, y, x + 6, y + 5, G);
      c.line(x + 6, y + 5, x + 5, y + 11, G);
      c.line(x + 6, y + 5, x + 11, y + 7, G);
      c.line(x + 3, y + 2, x + 1, y + 7, G);
    };
    add('hair-wreath-mourning', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 27,
      u: [33, 42],
      su: [27, 42],
      f(c, used) {
        c.rect(2, 2, 30, 30, FR.m);
        c.rect(2, 2, 30, 3, FR.hi);
        c.rect(2, 2, 3, 30, FR.l);
        c.rect(29, 4, 30, 30, FR.dd);
        c.rect(4, 29, 30, 30, FR.dd);
        c.rect(6, 6, 26, 26, BACK);
        c.rect(6, 6, 26, 7, BACKD); // the shadow of the deep frame
        c.rect(6, 6, 7, 26, BACKD);
        c.frame(5, 5, 27, 27, FR.d);
        wreath(c, 16, 16, 7, 7, used);
        if (used) {
          crack(c, 9, 8);
          // a loop of hair pulled loose, hanging out below the frame
          c.line(21, 22, 23, 30, H1);
          c.line(23, 30, 22, 38, H2);
          c.line(22, 38, 24, 39, H3);
          c.line(24, 39, 25, 33, H1);
          c.line(24, 22, 24, 31, H3);
        }
      },
      s(c, used) {
        c.rect(2, 2, 12, 30, FR.m); // the deep side of the box
        c.col(2, 2, 30, FR.l);
        c.row(2, 2, 12, FR.hi);
        c.rect(2, 29, 12, 30, FR.dd);
        c.col(12, 3, 30, FR.dd);
        c.rect(13, 3, 24, 29, FR.m);
        c.row(3, 13, 24, FR.l);
        c.col(24, 4, 29, FR.dd);
        c.row(29, 13, 24, FR.dd);
        c.rect(15, 6, 22, 26, BACK);
        c.col(15, 6, 26, BACKD);
        wreath(c, 18, 16, 3, 7, used);
        if (used) {
          c.line(16, 8, 19, 14, hex('#e6ecee'));
          c.line(19, 14, 18, 20, hex('#e6ecee'));
          c.line(19, 14, 21, 16, hex('#e6ecee'));
          c.line(20, 22, 21, 31, H1);
          c.line(21, 31, 20, 38, H2);
          c.line(20, 38, 22, 39, H3);
          c.line(22, 39, 22, 34, H1);
        }
      },
    });
  }

  /* ---------- a sailor's valentine ---------- */
  {
    const CASE = WD,
      PK = hex('#d49a9a'),
      PKD = hex('#a86a72'),
      SW = hex('#ece4d0'),
      SD2 = hex('#b8ae96'),
      ROSE = hex('#b85a62'),
      SAND = hex('#c8b890');
    const oct = (c, x0, y0, x1, y1, k, col) => c.poly([[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]], col);
    const face = (c, ox, oy, loose) => {
      oct(c, ox + 2, oy + 2, ox + 30, oy + 30, 8, CASE.m);
      oct(c, ox + 3, oy + 3, ox + 29, oy + 29, 8, CASE.l);
      oct(c, ox + 4, oy + 4, ox + 28, oy + 28, 7, CASE.d);
      oct(c, ox + 5, oy + 5, ox + 27, oy + 27, 7, SAND);
      const cx = ox + 16,
        cy = oy + 16;
      if (loose) {
        const r = rnd(9);
        for (let i = 0; i < 46; i++) {
          const x = ox + 7 + Math.floor(r() * 19),
            y = oy + 12 + Math.floor(r() * 14);
          if (c.get(x, y) === SAND) c.set(x, y, [PK, SW, PKD, SD2, ROSE][i % 5]);
        }
        return;
      }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2,
          x = Math.round(cx + Math.cos(a) * 10),
          y = Math.round(cy + Math.sin(a) * 10);
        c.set(x, y, i % 2 ? PK : SW); // the outer ring of shells
        c.set(x, y + 1, i % 2 ? PKD : SD2);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.line(cx, cy, cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, i % 2 ? SW : PK); // the star
        c.set(cx + Math.cos(a + 0.39) * 6, cy + Math.sin(a + 0.39) * 6, SD2);
      }
      art(c, cx - 3, cy - 3, ['.rr.rr.', 'rRRrRRr', 'rRRRRRr', '.rRRRr.', '..rRr..', '...r...'], { r: ROSE, R: hex('#d4747a') }); // the heart
      c.set(cx - 2, cy - 2, hex('#f0b0a8'));
    };
    const glassShine = (c, ox, oy) => {
      c.line(ox + 9, oy + 13, ox + 13, oy + 8, hex('#f2f6f2'));
      c.line(ox + 10, oy + 15, ox + 15, oy + 9, hex('#dfe8e4'));
    };
    const sideCase = (c, ox, oy, loose) => {
      // the case seen aslant: its near edges, the shells squeezed narrow
      c.rect(ox + 2, oy + 9, ox + 7, oy + 23, CASE.m);
      c.poly([[ox + 2, oy + 9], [ox + 7, oy + 2], [ox + 7, oy + 9]], CASE.l);
      c.poly([[ox + 2, oy + 23], [ox + 7, oy + 30], [ox + 7, oy + 23]], CASE.d);
      c.col(ox + 2, oy + 9, oy + 23, CASE.hi);
      c.rect(ox + 8, oy + 2, ox + 19, oy + 30, CASE.l);
      c.row(oy + 2, ox + 8, ox + 19, CASE.hi);
      c.rect(ox + 8, oy + 29, ox + 19, oy + 30, CASE.dd);
      c.poly([[ox + 20, oy + 2], [ox + 21, oy + 9], [ox + 21, oy + 23], [ox + 20, oy + 30]], CASE.d);
      c.rect(ox + 9, oy + 5, ox + 18, oy + 27, SAND);
      if (loose) {
        for (let i = 0; i < 22; i++) c.set(ox + 9 + ((i * 7) % 10), oy + 14 + ((i * 5) % 13), [PK, SW, PKD, SD2, ROSE][i % 5]);
        return;
      }
      for (let y = oy + 6; y <= oy + 26; y += 2) {
        c.set(ox + 9, y, (y / 2) % 2 ? PK : SW);
        c.set(ox + 18, y, (y / 2) % 2 ? SW : PK);
      }
      for (let x = ox + 10; x <= ox + 17; x += 2) {
        c.set(x, oy + 6, PK);
        c.set(x, oy + 26, SW);
      }
      c.line(ox + 10, oy + 8, ox + 17, oy + 24, SW);
      c.line(ox + 17, oy + 8, ox + 10, oy + 24, PK);
      c.col(ox + 13, oy + 8, oy + 24, SW);
      c.rect(ox + 12, oy + 14, ox + 15, oy + 17, ROSE);
      c.rect(ox + 13, oy + 18, ox + 14, oy + 18, ROSE);
    };
    const lid = (c, x, oy) => {
      c.poly([[x + 2, oy + 2], [x + 6, oy + 9], [x + 6, oy + 23], [x + 2, oy + 30], [x, oy + 23], [x, oy + 9]], GL.l);
      c.line(x + 2, oy + 2, x, oy + 9, CASE.l);
      c.col(x, oy + 9, oy + 23, CASE.l);
      c.line(x, oy + 23, x + 2, oy + 30, CASE.d);
      c.line(x + 2, oy + 2, x + 6, oy + 9, CASE.m);
      c.line(x + 6, oy + 23, x + 2, oy + 30, CASE.d);
      c.col(x + 2, oy + 8, oy + 14, hex('#f2f6f2'));
      c.col(x + 4, oy + 12, oy + 22, GL.m);
    };
    const spilt = (c, x0, x1, y) => {
      c.row(y, x0, x1, SD2);
      c.row(y - 1, x0 + 3, x1 - 4, SAND);
      for (let x = x0; x <= x1; x += 2) {
        const k = (x * 7) % 5;
        c.set(x, y - (k % 3), [PK, SW, PKD, SD2, ROSE][k]);
        if (k < 2) c.set(x + 1, y - (k % 3), SD2);
      }
    };
    add('shell-box-sailors-valentine', {
      res: 3,
      w: 33,
      h: 33,
      need: 'side used sideUsed',
      sw: 24,
      u: [42, 42],
      su: [36, 42],
      f(c, used) {
        if (!used) {
          face(c, 0, 0);
          return glassShine(c, 0, 0);
        }
        lid(c, 2, 0);
        face(c, 9, 0, true);
        spilt(c, 10, 38, 39);
        dots(c, '20,34 27,35 33,34 15,36', PK);
        dots(c, '23,36 30,37', SW);
      },
      s(c, used) {
        if (!used) return sideCase(c, 0, 0);
        lid(c, 2, 0);
        sideCase(c, 9, 0, true);
        spilt(c, 12, 32, 39);
        dots(c, '18,34 24,35 27,36', PK);
      },
    });
  }

  return done();
};
