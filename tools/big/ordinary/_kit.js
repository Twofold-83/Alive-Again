/*
 * Helpers for drawing the Ordinary things (tools/big/ordinary.js hands them to every draw-*.js as its third
 * argument): the small routines the other settings use (boards, panels, drawers, legs, glass, flames, steam,
 * bottles, wheels, cloth — from _env2-twenties-kit.js), and a few of our own: round things, screens and lamps,
 * sparks and motion, and four-legged animals seen from the side and from the front.
 * Not a drawing file (its name does not start with draw-).
 */
module.exports = (kit) => {
  const { C, K, hex, mix, blend, dark, lite, rnd } = kit;
  const T = require('../_env2-twenties-kit.js')(kit);
  const D = dark,
    L = lite;

  /* ---------- materials ---------- */
  const P = {
    /* metal and plastic */
    CHROME: hex('#a9adb4'),
    STEEL: C.steel,
    TIN: hex('#8f9296'),
    COPPER: hex('#a8603a'),
    PEWTER: hex('#7d8086'),
    ENAMEL: hex('#d6d2c4'),
    BAKELITE: hex('#3d2b27'),
    BLACKP: hex('#26242c'), // black plastic, lifted enough to read
    GREYP: hex('#7c7d82'),
    BEIGE: hex('#b9ad92'), // old computer plastic
    RUBBER: hex('#2a2830'),
    /* wood */
    OAK: hex('#7a5a36'),
    PINE: hex('#b08a58'),
    BEECH: hex('#b8956a'),
    MAHOGANY: hex('#5e2f24'),
    WALNUT: hex('#59402e'),
    EBONY: hex('#2b242a'),
    /* cloth and leather */
    LEATHER: hex('#6a4630'),
    LEATHERD: hex('#3f2a20'),
    LINEN: hex('#c9c0a6'),
    CANVAS: hex('#857d62'),
    VELVET: hex('#5a2436'),
    DENIM: hex('#3f5270'),
    WOOL: hex('#8a8474'),
    /* lights and screens */
    LIT: hex('#d2c070'),
    SCREEN: hex('#1e2a30'), // a screen switched off
    SCREENON: hex('#7fb8c4'), // ...and on
    LEDR: hex('#d2392c'),
    LEDG: hex('#5fb86a'),
    /* fur, feather, hide */
    FAWN: hex('#b8946a'),
    TAN: hex('#9a7248'),
    LIVER: hex('#6a4028'),
    BRINDLE: hex('#54402c'),
    BLACKFUR: hex('#2a2630'),
    GREYFUR: hex('#84828a'),
    DOVE: hex('#9a9aa2'),
    WHITEFUR: hex('#d8d2c2'),
    GINGER: hex('#b06a2e'),
    PINK: hex('#c08a88'),
    BEAK: hex('#c89a3a'),
    EYE: hex('#e8e2c0'),
  };

  /** A ball lit from the upper left: a filled oval with a highlight and a dark lower right. */
  function ball(c, x0, y0, x1, y1, col, hi = L(col), lo = D(col)) {
    c.oval(x0, y0, x1, y1, col);
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx,
          dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        if (dx + dy > 0.75) c.set(x, y, lo);
        else if (dx + dy < -0.75 && rx > 1.5) c.set(x, y, hi);
      }
  }
  /** A screen in a frame: dark when off; lit (with a few lines of "content" in a second tone) when on. */
  function screen(c, x0, y0, x1, y1, on, col = P.SCREENON, off = P.SCREEN) {
    c.rect(x0, y0, x1, y1, on ? col : off);
    if (on) {
      for (let y = y0 + 1; y < y1; y += 2) c.row(y, x0 + 1, x1 - 1 - ((y * 3) % 3), blend(col, C.white, 0.45));
    } else if (x1 - x0 > 2 && y1 - y0 > 1) c.set(x0 + 1, y0 + 1, L(L(off))); // a glint
  }
  /** A small pilot light: red or green, dark when off. */
  function led(c, x, y, on, col = P.LEDR) {
    c.set(x, y, on ? col : mix(col, 0.35));
  }
  /** A warm glow around a lit thing: a dithered halo of light in the box (draw it before the thing itself). */
  function glow(c, x0, y0, x1, y1, col = C.glow) {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0 + 1) / 2,
      ry = (y1 - y0 + 1) / 2;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if ((x + y) % 2 === 0 && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && !c.get(x, y)) c.set(x, y, col);
  }
  /** Sparks or chips flying from x, y: n specks, spreading up and to the sides. */
  function sparks(c, x, y, n = 4, col = C.flameLight, seed = 1) {
    const r = rnd(seed + x * 3 + y * 7);
    for (let i = 0; i < n; i++)
      c.set(x + Math.round((r() - 0.5) * (4 + n)), y - 1 - Math.round(r() * (2 + n / 2)), i % 2 ? col : blend(col, C.white, 0.5));
  }
  /** Short arcs that say "this is moving": after a swing, around a spinning or shaking thing. */
  function motion(c, pts, col = C.ash) {
    for (const [x0, y0, x1, y1] of pts) c.line(x0, y0, x1, y1, col);
  }
  /** Blurred fan or propeller blades in a disc. */
  function spin(c, cx, cy, r, col = C.ash) {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r + 0.2 && (x + y) % 2 === 0) c.set(x, y, col);
    c.set(cx, cy, D(col));
  }
  /** A flex with a plug lying on the floor: from x0, y to x1, y. */
  function flex(c, x0, x1, y, col = P.BLACKP) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) c.set(x, y - ((x >> 1) % 2), col);
    c.set(x1, y - 1, L(L(col)));
  }
  /** A label or a price tag: a pale patch with a dark line or two (never readable text). */
  function label(c, x0, y0, x1, y1, col = C.paper) {
    c.rect(x0, y0, x1, y1, col);
    for (let y = y0 + (y1 - y0 > 1 ? 1 : 0); y <= y1 - (y1 - y0 > 2 ? 1 : 0); y += 2)
      c.row(y, x0 + (x1 - x0 > 2 ? 1 : 0), x1 - (x1 - x0 > 2 ? 1 : 0), blend(col, K, 0.5));
  }

  /**
   * Pixel art written as text, put on the canvas at x, y: one letter is one pixel, '.' and ' ' are empty; pal says
   * which colour each letter is. The way to draw anything small or alive, where every pixel counts. Write only the
   * colours inside the thing — the dark outline and the shaded right edge are added afterwards as for any picture.
   * flip: true mirrors it left to right.
   */
  function art(c, x, y, lines, pal, flip = false) {
    lines.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const col = pal[line[i]];
        if (col) c.set(x + (flip ? line.length - 1 - i : i), y + j, col);
      }
    });
  }

  /* ---------- animals ---------- */
  /**
   * A four-legged animal seen from the side, facing left, standing on the ground row yb.
   *   x          the left end of the body (the chest); the head sticks out to the left of it
   *   len, deep  the body's length and depth; leg: how long the legs are (the body's underside is at yb - leg)
   *   col        the coat; belly: a lighter underside (optional); patch: [[x0,y0,x1,y1,col], ...] markings on the body
   *   head       [w, h] of the head; headUp: how far its top is above the back (negative: carried low); neck: its width
   *   snout      how far the muzzle sticks out beyond the head oval (0 for a cat or a pig-flat face)
   *   ear        'prick' | 'flop' | 'long' (a hare, a donkey) | 'none';  tail: 'up' | 'down' | 'curl' | 'stub' | 'long' | 'none'
   *   legW       1 or 2;  run: true draws the legs flung out fore and aft (a gallop: lift the whole animal by lowering leg)
   *   eye        colour of the eye (default the outline colour); horn: 'short' | 'curl' | none; mane: a colour or none
   * Returns { hx, hy } — the middle of the head — so a collar, a muzzle, a bit can be put on afterwards.
   */
  function beast(c, o) {
    const { x, yb, len, deep, leg, col } = o,
      lw = o.legW || 1,
      top = yb - leg - deep + 1,
      bot = yb - leg,
      [hw, hh] = o.head || [5, 4],
      hy0 = top - (o.headUp == null ? 1 : o.headUp),
      hx0 = x - hw + 1 - (o.reach || 0),
      lo = D(col);
    /* the far legs, a shade darker, then the body, then the near legs */
    const legAt = (lx, far, dx = 0) => {
      const cl = far ? lo : col;
      if (o.run) c.line(lx, bot, lx + dx, yb, cl);
      else c.rect(lx, bot, lx + lw - 1, yb, cl);
      if (lw > 1 && !o.run) c.col(lx + lw - 1, bot, yb, D(cl));
      if (o.hoof) c.rect(lx + (o.run ? dx : 0), yb, lx + (o.run ? dx : 0) + lw - 1, yb, o.hoof);
    };
    legAt(x + 2 + lw, true, o.run ? -4 : 0);
    legAt(x + len - 3 - lw, true, o.run ? 4 : 0);
    ball(c, x, top, x + len - 1, bot, col, L(col), lo);
    if (o.belly) c.row(bot, x + 2, x + len - 3, o.belly);
    for (const [x0, y0, x1, y1, pc] of o.patch || [])
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) if (c.get(xx, yy) && yy >= top && yy <= bot) c.set(xx, yy, pc);
    legAt(x + 1, false, o.run ? -5 : 0);
    legAt(x + len - 2 - lw, false, o.run ? 5 : 0);
    /* the neck and the head */
    const nw = o.neck || Math.max(2, Math.round(hh * 0.7));
    c.poly(
      [
        [x + 1, top + 1],
        [x + nw + 1, top],
        [hx0 + hw - 1, hy0 + 1],
        [hx0 + hw - 2, hy0 + hh - 1],
      ],
      col,
    );
    if (o.mane) c.line(x + nw + 1, top, hx0 + hw - 1, hy0, o.mane);
    c.oval(hx0, hy0, hx0 + hw - 1, hy0 + hh - 1, col);
    c.row(hy0, hx0 + 1, hx0 + hw - 2, L(col));
    const sn = o.snout == null ? 2 : o.snout;
    if (sn) {
      c.rect(hx0 - sn, hy0 + Math.floor(hh / 2), hx0, hy0 + hh - 1, o.muzzle || col);
      c.set(hx0 - sn, hy0 + Math.floor(hh / 2), o.nose || K);
    } else c.set(hx0, hy0 + Math.floor(hh / 2), o.nose || P.PINK);
    c.set(hx0 + Math.max(1, Math.floor(hw / 3)), hy0 + Math.max(1, Math.floor(hh / 3)), o.eye || K);
    const ex = hx0 + hw - 2;
    if (o.ear === 'prick') {
      c.set(ex, hy0 - 1, col);
      c.set(ex - 1, hy0 - 1, lo);
    } else if (o.ear === 'long') (c.col(ex, hy0 - 3, hy0 - 1, col), c.set(ex + 1, hy0 - 3, lo));
    else if (o.ear === 'flop') c.col(ex + 1, hy0 + 1, hy0 + Math.max(2, hh - 1), o.earCol || lo);
    if (o.horn === 'short') (c.set(ex - 1, hy0 - 1, C.bone), c.set(ex - 2, hy0 - 2, C.bone));
    else if (o.horn === 'curl') (c.set(ex, hy0 - 1, C.bone), c.set(ex + 1, hy0 - 1, C.bone), c.set(ex + 1, hy0, D(C.bone)));
    /* the tail */
    const tx = x + len - 1,
      tc = o.tailCol || col;
    if (o.tail === 'up') c.line(tx, top + 1, tx + 1, top - 3, tc);
    else if (o.tail === 'down') c.line(tx, top + 1, tx + 1, bot + Math.min(2, leg - 1), tc);
    else if (o.tail === 'curl') (c.set(tx + 1, top, tc), c.set(tx + 1, top - 1, tc), c.set(tx, top - 2, tc));
    else if (o.tail === 'stub') c.set(tx + 1, top + 1, tc);
    else if (o.tail === 'long') (c.line(tx, top + 1, tx + 3, top + 3, tc), c.set(tx + 4, top + 2, tc));
    return { hx: hx0 + hw / 2, hy: hy0 + hh / 2, hx0, hy0, top, bot };
  }
  /**
   * The same animal facing the viewer, standing on yb: a chest with two forelegs, the head in front of it.
   *   cx         the middle;  w, deep: the chest's width and height;  leg: leg length;  head: [w, h];  headUp as above
   *   ear, horn  as for beast();  mouth: true opens it (a bark, a bleat) with `tongue` or teeth inside
   */
  function beastFront(c, o) {
    const { cx, yb, w, deep, leg, col } = o,
      lw = o.legW || 1,
      lo = D(col),
      x0 = cx - Math.floor(w / 2),
      x1 = x0 + w - 1,
      top = yb - leg - deep + 1,
      bot = yb - leg,
      [hw, hh] = o.head || [5, 4],
      hx0 = cx - Math.floor(hw / 2),
      hy0 = top - (o.headUp == null ? 2 : o.headUp);
    ball(c, x0, top, x1, bot, col, L(col), lo);
    if (o.bib) c.rect(cx - 1, top + 2, cx + (w % 2 ? 1 : 0), bot, o.bib);
    for (const lx of [x0 + 1, x1 - lw]) {
      c.rect(lx, bot, lx + lw - 1, yb, col);
      if (o.hoof) c.rect(lx, yb, lx + lw - 1, yb, o.hoof);
    }
    c.oval(hx0, hy0, hx0 + hw - 1, hy0 + hh - 1, col);
    c.row(hy0, hx0 + 1, hx0 + hw - 2, L(col));
    if (o.blaze) c.col(cx, hy0, hy0 + hh - 1, o.blaze);
    const ey = hy0 + Math.max(1, Math.floor(hh / 3));
    c.set(hx0 + 1, ey, o.eye || K);
    c.set(hx0 + hw - 2, ey, o.eye2 || o.eye || K);
    const my = hy0 + hh - 1;
    c.set(cx, my - 1, o.nose || K);
    if (o.mouth) {
      c.row(my, cx - 1, cx + 1, mix(C.blood, 0.6));
      c.set(cx, my, o.tongue || P.PINK);
    }
    if (o.ear === 'prick') (c.set(hx0, hy0 - 1, col), c.set(hx0 + hw - 1, hy0 - 1, col));
    else if (o.ear === 'long') (c.col(hx0, hy0 - 3, hy0 - 1, col), c.col(hx0 + hw - 1, hy0 - 3, hy0 - 1, col));
    else if (o.ear === 'flop')
      (c.col(hx0 - 1, hy0 + 1, hy0 + Math.max(2, hh - 1), o.earCol || lo), c.col(hx0 + hw, hy0 + 1, hy0 + Math.max(2, hh - 1), o.earCol || lo));
    if (o.horn === 'short') (c.set(hx0, hy0 - 1, C.bone), c.set(hx0 + hw - 1, hy0 - 1, C.bone));
    else if (o.horn === 'curl')
      (c.set(hx0 - 1, hy0, C.bone), c.set(hx0 - 1, hy0 + 1, C.bone), c.set(hx0 + hw, hy0, C.bone), c.set(hx0 + hw, hy0 + 1, C.bone));
    return { hx0, hy0, top, bot, x0, x1 };
  }
  /** A bird seen from the side, facing left, standing on yb: a round body, a head, a beak, a tail, two legs. */
  function bird(c, o) {
    const { x, yb, w, h, col } = o,
      leg = o.leg == null ? 2 : o.leg,
      top = yb - leg - h + 1,
      hs = o.headSize || Math.max(2, Math.round(h * 0.55)),
      hx0 = x - Math.floor(hs / 2),
      hy0 = top - (o.headUp == null ? Math.floor(hs / 2) : o.headUp);
    if (leg) {
      c.col(x + Math.floor(w / 2) - 1, yb - leg, yb, o.legCol || P.BEAK);
      c.col(x + Math.floor(w / 2) + 1, yb - leg, yb, D(o.legCol || P.BEAK));
    }
    ball(c, x, top, x + w - 1, yb - leg, col, L(col), D(col));
    if (o.wing) c.oval(x + Math.floor(w / 3), top + 1, x + w - 2, yb - leg - 1, o.wing);
    if (o.breast) c.rect(x, top + Math.floor(h / 2), x + Math.floor(w / 3), yb - leg - 1, o.breast);
    /* tail */
    const tc = o.tailCol || D(col);
    if (o.tail === 'up') c.line(x + w - 1, top + 1, x + w + 1, top - 2, tc);
    else if (o.tail === 'fan')
      c.poly(
        [
          [x + w - 2, top + 1],
          [x + w + 2, top - 3],
          [x + w + 3, top + 2],
        ],
        tc,
      );
    else if (o.tail !== 'none') c.line(x + w - 1, top + 2, x + w + 1, top + 3, tc);
    c.oval(hx0, hy0, hx0 + hs - 1, hy0 + hs - 1, o.headCol || col);
    c.set(hx0 + Math.max(0, Math.floor(hs / 3)), hy0 + Math.max(0, Math.floor(hs / 3)), o.eye || K);
    c.set(hx0 - 1, hy0 + Math.floor(hs / 2), o.beak || P.BEAK);
    if (o.beakLen > 1) c.set(hx0 - 2, hy0 + Math.floor(hs / 2), o.beak || P.BEAK);
    if (o.comb) (c.set(hx0 + 1, hy0 - 1, o.comb), c.set(hx0 - 1, hy0 + Math.floor(hs / 2) + 1, o.comb));
    return { hx0, hy0, top };
  }

  return { ...T, D, L, P, art, ball, screen, led, glow, sparks, motion, spin, flex, label, beast, beastFront, bird };
};
