/*
 * Upholstered seats: sofa, loveseat, sectional, armchair, wing chair, recliner, ottoman, pouf, bean bag, booth.
 * Seen from the front (the main picture) and from the end (an arm's side with the back rising behind it), laid out
 * like the library's own sofa: a back with a light top, arms with a light top over a crease, a light seat edge, the
 * cushion fronts, a dark shadow under them, the frame and the legs.
 *
 *   fab, fab2          the cover; fab2 for the seat cushions if they differ;  wood: frame and legs (lm: legs alone)
 *   arm                'roll' | 'square' | 'track' | 'slope' | 'wing' | 'log' | 'wood' | 'tube' | 'none';  aw: width
 *   back               'cushion' | 'tight' | 'tufted' | 'camel' | 'channel' | 'low' | 'none';  bh: rows above the seat
 *   n                  seat cushions;  base: 'legs' | 'skirt' | 'plinth';  legs: a style of H.legs;  lh: their height
 *   throw, throwAt     a blanket over 'back' | 'arm';  pillows: [mat, mat];  doily: true;  on: small things on the seat
 *   piping             a colour for the seams;  nails: a colour for a row of nail heads along the bottom
 *   used               'rumpled' | 'blanket' | 'slashed' | 'sunk' | 'cushion' | 'stain' | 'sheet' | 'occupied' | 'burnt'
 *   x(c, p, view, used, g)  a hand-drawn extra over the picture (view 'f' or 's'; g: the rows worked out)
 */
module.exports = (kit, H) => {
  const { C, hex, mix, rnd } = kit;
  const { D, L, fill, slab, legs, asMat } = H;
  const STUFF = hex('#cfc4a4'),
    GAP = hex('#1c1820'),
    SHEET = hex('#cfc8b4');

  function prep(p, d) {
    const q = { ...d, ...p };
    q.fab = asMat(q.fab);
    q.fab2 = asMat(q.fab2 || q.fab);
    q.wood = asMat(q.wood || C.woodDark);
    q.lm = asMat(q.lm || q.wood);
    if (q.base === 'none') q.lh = 0;
    return q;
  }
  /** The rows of a seat, worked out once for the front and the side. */
  function rows(p) {
    const fy = p.h - 2,
      lh = p.base === 'legs' ? p.lh : 0,
      bot = fy - lh,
      sy = fy - p.seatH,
      cb = bot - p.baseRows,
      ay = p.arm === 'none' ? sy : sy - p.armUp,
      by = p.back === 'none' ? sy : Math.max(1, sy - p.bh);
    return { fy, lh, bot, sy, cb, ay, by };
  }

  /** A blanket draped from x0..x1 over the row y0, hanging down to y1, with folds. */
  function drape(c, x0, x1, y0, y1, m, seed) {
    m = asMat(m);
    const r = rnd(seed);
    fill(c, x0, y0, x1, y1, m, seed);
    c.row(y0, x0, x1, L(m.c));
    for (let x = x0 + 2; x < x1; x += 3) c.col(x, y0 + 2, y1 - 1, D(m.c));
    for (let x = x0; x <= x1; x++) if (r() < 0.3) c.clear(x, y1);
    c.clear(x0, y1);
  }
  function slashes(c, x0, y0, x1, y1, seed) {
    const r = rnd(seed);
    for (let k = 0; k < 3; k++) {
      const x = x0 + Math.floor(r() * Math.max(1, x1 - x0 - 3)),
        y = y0 + Math.floor(r() * Math.max(1, y1 - y0 - 2));
      if (!c.get(x, y) || !c.get(x + 3, y + 2)) continue;
      c.line(x, y, x + 3, y + 2, GAP);
      c.set(x + 1, y, STUFF);
      c.set(x + 3, y + 1, STUFF);
      c.set(x + 2, y + 2, L(STUFF));
    }
  }

  /* ---------- the front ---------- */
  function front(c, p, used) {
    const g = rows(p),
      { fy, lh, bot, sy, cb, ay, by } = g,
      w = p.w,
      F = p.fab,
      F2 = p.fab2,
      S = p.seed,
      aw = p.arm === 'none' ? 0 : p.aw,
      open = p.arm === 'tube' || p.arm === 'log' || p.arm === 'none',
      in0 = open ? 1 : 1 + aw, // the seat between the arms
      in1 = open ? w - 2 : w - 2 - aw;
    /* legs */
    if (lh > 0) {
      const xs = [2, w - 2 - p.legW];
      if (w >= 40) xs.splice(1, 0, (w >> 1) - 1);
      legs(c, xs, bot + 1, fy, p.legs, p.lm, p.legW);
    }
    /* the back, behind everything */
    if (p.back !== 'none') {
      const wing = p.arm === 'wing',
        bx0 = wing ? 1 : Math.max(1, aw),
        bx1 = wing ? w - 2 : Math.min(w - 2, w - 1 - aw),
        low = p.back === 'low' ? 3 : 0;
      for (let x = bx0; x <= bx1; x++) {
        let t = by + low;
        if (p.back === 'camel') {
          const d = Math.abs(x - (w - 1) / 2) / ((w - 1) / 2);
          t = by + Math.round(d * d * 3);
        }
        if (wing && (x === bx0 || x === bx1)) t += 2;
        else if (wing && (x === bx0 + 1 || x === bx1 - 1)) t += 1;
        c.col(x, t, sy - 1, F.c);
      }
      fill(c, bx0 + 1, by + low + 1, bx1 - 1, sy - 2, F, S);
      for (let x = bx0; x <= bx1; x++)
        for (let y = by; y < sy; y++)
          if (c.get(x, y)) {
            c.set(x, y, L(F.c)); // its top, lit
            break;
          }
      c.col(bx0, by + low + 1, sy - 1, L(F.c));
      c.col(bx1, by + low + 1, sy - 1, D(F.c));
      const n = p.bn || p.n;
      if (p.back === 'cushion' || p.back === 'low') {
        const step = (in1 - in0 + 1) / n;
        for (let k = 1; k < n; k++) {
          const x = Math.round(in0 + k * step) - 1;
          c.col(x, by + low + 1, sy - 2, D(F2.c));
          c.clear(x, by + low - (p.back === 'camel' ? 0 : 0));
        }
      }
      if (p.back === 'tufted' || p.back === 'camel')
        for (let y = by + 3; y < sy - 2; y += 3)
          for (let x = bx0 + 2 + (((y - by) / 3) % 2 ? 2 : 0); x < bx1 - 1; x += 4) if (c.get(x, y)) c.set(x, y, mix(F.c, 0.55));
      if (p.back === 'channel') for (let x = bx0 + 3; x < bx1 - 1; x += 3) c.col(x, by + low + 2, sy - 2, D(F.c));
      if (wing) {
        /* the wings stand forward of the back: lit faces with a dark inner edge */
        c.rect(2, by + 3, aw - 1, ay - 1, L(F.c));
        c.col(aw, by + 3, ay - 1, mix(F.c, 0.6));
        c.rect(w - aw, by + 3, w - 3, ay - 1, F.c);
        c.col(w - 1 - aw, by + 3, ay - 1, mix(F.c, 0.6));
      }
    }
    /* the seat */
    const seatBot = p.base === 'skirt' ? fy - 3 : cb;
    c.row(sy - 1, in0, in1, mix(F.c, 0.6)); // where the seat meets the back
    const n = p.n,
      step = (in1 - in0 + 1) / n;
    for (let k = 0; k < n; k++) {
      const x0 = Math.round(in0 + k * step),
        x1 = Math.round(in0 + (k + 1) * step) - 1,
        sunk = used && p.used === 'sunk' && k === n >> 1;
      fill(c, x0, sy, x1, seatBot - 1, F2, S + 11 + k);
      c.row(sy, x0, x1, sunk ? D(F2.c) : L(F2.c));
      if (sunk) c.row(sy + 1, x0, x1, L(F2.c));
      if (k > 0) c.col(x0, sy, seatBot - 1, D(F2.c));
    }
    c.row(seatBot, in0, in1, mix(F.c, 0.55)); // the shadow under the cushions
    if (p.base === 'skirt') {
      fill(c, 1, fy - 2, w - 2, fy, F, S + 9);
      c.row(fy - 2, 1, w - 2, D(F.c));
      for (let x = 4; x < w - 2; x += 4) c.col(x, fy - 1, fy, D(F.c));
    } else if (p.base === 'plinth') slab(c, 1, cb + 1, w - 2, fy, p.wood, S + 9);
    else if (cb < bot) {
      fill(c, in0, cb + 1, in1, bot, F, S + 8);
      c.rect(in0, cb + 1, in1, bot, D(F.c));
      c.row(bot, in0, in1, mix(F.c, 0.55));
    }
    if (p.nails) for (let x = 2; x < w - 2; x += 2) c.set(x, bot, H.col(p.nails));
    /* the arms */
    if (aw > 0)
      for (const left of [true, false]) {
        const x0 = left ? 1 : w - 1 - aw,
          x1 = left ? aw : w - 2;
        arm(c, p, x0, x1, ay, p.base === 'skirt' ? fy - 3 : bot, left, g);
      }
    /* what lies on it */
    if (p.pillows)
      p.pillows.forEach((m, i) => {
        const pm = asMat(m),
          x0 = i ? in1 - 4 : in0 + 1;
        fill(c, x0, sy - 5, x0 + 4, sy - 1, pm, S + 30 + i);
        c.row(sy - 5, x0 + 1, x0 + 3, L(pm.c));
        c.clear(x0, sy - 5);
        c.clear(x0 + 4, sy - 5);
        c.set(x0 + 2, sy - 3, D(pm.c));
      });
    if (p.doily && p.back !== 'none') c.rect((w >> 1) - 2, by + 1, (w >> 1) + 1, by + 3, hex('#d8d2c0'));
    if (p.throw && p.throwAt !== 'arm' && !(used && (p.used === 'blanket' || p.used === 'sheet')))
      drape(c, in0 + 2, Math.min(in1 - 2, in0 + 2 + Math.round((in1 - in0) * 0.4)), by, Math.min(sy - 2, by + 6), p.throw, S + 40);
    if (p.throw && p.throwAt === 'arm') drape(c, w - 2 - aw, w - 2, ay, Math.min(fy - 1, ay + 7), p.throw, S + 41);
    if (p.on) H.props(c, p.on, in0 + 1, in1 - 1, sy, used);
    if (used) usedFront(c, p, g, in0, in1);
    if (p.x) p.x(c, p, 'f', used, { ...g, in0, in1, aw });
  }
  function arm(c, p, x0, x1, ay, bot, left, g) {
    const F = p.fab,
      wd = p.wood.c,
      outer = left ? x0 : x1,
      inner = left ? x1 : x0;
    switch (p.arm) {
      case 'log':
        c.rect(x0, ay + 1, x1, g.fy, wd);
        c.col(x0, ay + 1, g.fy, L(wd));
        c.col(x1, ay + 1, g.fy, D(wd));
        for (let y = ay + 4; y < g.fy - 1; y += 4) c.set(x0 + 1, y, D(wd));
        c.rect(x0, ay - 1, x1, ay + 1, hex('#b0905e')); // the sawn end of the armrest log
        c.set(x0 + ((x1 - x0) >> 1), ay, D(wd));
        c.row(ay - 1, x0, x1, L(hex('#b0905e')));
        break;
      case 'tube': {
        const m = p.lm.c;
        c.col(outer, ay, g.fy, m);
        c.row(ay, x0, x1, m);
        c.set(outer, ay, L(m));
        c.col(inner, ay, ay + 2, m);
        break;
      }
      case 'wood':
        slab(c, x0, ay + 2, x1, bot, F, p.seed + 3);
        c.rect(x0, ay, x1, ay + 1, wd);
        c.row(ay, x0, x1, L(wd));
        c.col(outer, ay, g.fy, wd);
        if (left) c.col(outer, ay, g.fy, L(wd));
        break;
      case 'slope':
        slab(c, x0, ay + 1, x1, bot, F, p.seed + 3);
        c.row(ay, left ? x0 + 1 : x0, left ? x1 : x1 - 1, L(F.c));
        c.row(ay + 1, x0, x1, L(F.c));
        break;
      case 'square':
      case 'track':
        slab(c, x0, ay, x1, bot, F, p.seed + 3);
        c.row(ay, x0, x1, L(F.c));
        c.row(ay + 1, x0, x1, F.c);
        break;
      default: // rolled, or the arm under a wing: two light rows over a crease
        fill(c, x0, ay, x1, bot, F, p.seed + 3);
        c.rect(x0, ay, x1, ay + 1, L(F.c));
        c.row(ay + 2, x0, x1, mix(F.c, 0.6));
        if (left) c.col(x0, ay + 3, bot, L(F.c));
        else c.col(x1, ay + 3, bot, D(F.c));
    }
    if (p.piping && p.arm !== 'log' && p.arm !== 'tube') c.row(ay + 2, x0, x1, H.col(p.piping));
  }
  function usedFront(c, p, g, in0, in1) {
    const { sy, by, fy, cb } = g,
      S = p.seed,
      seatBot = p.base === 'skirt' ? fy - 3 : cb;
    switch (p.used) {
      case 'rumpled': {
        const x0 = in0 + 2,
          x1 = Math.min(in1 - 2, x0 + Math.max(6, Math.round((in1 - in0) / 3)));
        fill(c, x0, sy - 4, x1, sy + 1, p.fab2, S + 50); // a back cushion fallen forward onto the seat
        c.row(sy - 4, x0 + 1, x1 - 1, L(p.fab2.c));
        c.clear(x0, sy - 4);
        c.clear(x1, sy - 4);
        c.row(sy + 1, x0, x1, D(p.fab2.c));
        drape(c, Math.max(in0, in1 - 9), in1, sy - 1, seatBot + 1, asMat(p.throw || hex('#8a7a5a')), S + 51);
        break;
      }
      case 'blanket':
        drape(c, in0 - 1, in1 + 1, by + 2, fy - 1, asMat(p.throw || hex('#8a7a5a')), S + 52);
        break;
      case 'sheet':
        drape(c, 1, p.w - 2, Math.max(1, by), fy, asMat(SHEET), S + 53);
        break;
      case 'slashed':
        slashes(c, in0, by + 1, in1, sy - 2, S + 54);
        slashes(c, in0 + 2, sy, in1 - 2, seatBot - 1, S + 55);
        break;
      case 'burnt':
        H.wear(c, ['scorch3', 'soot2'], S + 56, true);
        break;
      case 'cushion': {
        const x0 = in0,
          x1 = x0 + Math.max(6, Math.round((in1 - in0 + 1) / p.n)) - 1;
        c.rect(x0, sy, x1, seatBot - 1, GAP);
        c.row(sy, x0, x1, mix(p.fab.c, 0.4));
        fill(c, x0 + 2, fy - 2, x1 + 3, fy, p.fab2, S + 57);
        c.row(fy - 2, x0 + 3, x1 + 2, L(p.fab2.c));
        break;
      }
      case 'stain': {
        const r = rnd(S + 58),
          cx = in0 + 2 + Math.floor(r() * Math.max(1, in1 - in0 - 4));
        H.blotch(c, cx, sy + 2, 3, 2, p.stain ? H.col(p.stain) : hex('#4a1a1a'), r, 0.12);
        H.blotch(c, cx + 1, sy + 4, 1, 1, p.stain ? D(H.col(p.stain)) : C.blood, r, 0.2);
        break;
      }
      case 'occupied': {
        const x0 = in0 + 2;
        c.row(sy, x0, x0 + 5, D(D(p.fab2.c)));
        c.row(sy + 1, x0 + 1, x0 + 4, D(p.fab2.c));
        H.prop(c, 'papers', Math.min(in1 - 6, x0 + 8), sy, false);
        break;
      }
      default:
    }
  }

  /* ---------- the end ---------- */
  function side(c, p, used) {
    const g = rows(p),
      { fy, lh, bot, sy, cb, ay, by } = g,
      sw = p.sw,
      F = p.fab,
      S = p.seed,
      bw = p.bw;
    if (lh > 0) legs(c, [2, sw - 2 - p.legW], bot + 1, fy, p.legs, p.lm, p.legW);
    /* the back, seen edge on at the left */
    if (p.back !== 'none') {
      const t = p.back === 'low' ? by + 3 : by;
      fill(c, 1, t, bw, sy, F, S + 5);
      c.row(t, 1, bw - 1, L(F.c));
      c.col(1, t, sy, L(F.c));
      c.col(bw, t + 1, sy, D(F.c));
      c.clear(bw, t);
      if (p.arm === 'wing') {
        c.clear(1, t);
        for (let y = t + 2; y < ay; y += 4) c.set(bw - 1, y, D(F.c));
      }
      if (p.back === 'tufted') for (let y = t + 2; y < ay; y += 3) c.set(2 + ((y >> 1) % 2), y, mix(F.c, 0.55));
    }
    const open = p.arm === 'tube' || p.arm === 'log' || p.arm === 'none' || p.arm === 'wood';
    if (open) {
      /* the seat cushion's side and the frame */
      const bottom = p.base === 'skirt' ? fy : bot;
      fill(c, 1, sy, sw - 2, bottom, p.fab2, S + 6);
      c.row(sy, 1, sw - 2, L(p.fab2.c));
      c.row(cb, 1, sw - 2, mix(F.c, 0.55));
      if (cb < bottom) c.rect(1, cb + 1, sw - 2, bottom, D(F.c));
      if (p.base === 'plinth') slab(c, 1, cb + 1, sw - 2, fy, p.wood, S + 9);
      const m = p.arm === 'tube' ? p.lm.c : p.wood.c;
      if (p.arm === 'tube') {
        c.row(ay, 1, sw - 2, m);
        c.set(sw - 2, ay, L(m));
        c.col(sw - 2, ay, fy, m);
        c.col(1, ay, fy, m);
        c.row(fy, 1, sw - 2, m);
      } else if (p.arm === 'log') {
        c.rect(1, ay - 1, sw - 2, ay + 1, m);
        c.row(ay - 1, 1, sw - 2, L(m));
        c.rect(sw - 4, ay - 1, sw - 2, ay + 1, hex('#b0905e'));
        c.set(sw - 3, ay, D(m));
        c.rect(1, ay, 3, fy, m);
        c.col(1, ay, fy, L(m));
        c.rect(sw - 4, ay + 2, sw - 2, fy, m);
      } else if (p.arm === 'wood') {
        c.rect(1, ay, sw - 2, ay + 1, m);
        c.row(ay, 1, sw - 2, L(m));
        c.col(sw - 2, ay, fy, m);
        c.col(1, ay, fy, L(m));
        for (let x = 4; x < sw - 3; x += 3) c.col(x, ay + 2, sy - 1, m);
      }
    } else {
      /* the side of a closed arm */
      const bottom = p.base === 'skirt' ? fy : bot,
        x1 = sw - 2;
      fill(c, 1, ay, x1 - 1, bottom, F, S + 7);
      c.col(x1, ay + 2, bottom, D(F.c)); // the arm's front, edge on
      c.col(1, ay, bottom, L(F.c));
      if (p.arm === 'roll' || p.arm === 'wing' || !p.arm) {
        c.rect(1, ay, x1, ay + 1, L(F.c));
        c.row(ay + 2, 2, x1 - 1, mix(F.c, 0.6));
        c.clear(x1, ay);
        c.set(x1, ay + 2, F.c);
      } else if (p.arm === 'slope') {
        c.row(ay, 1, x1 - 2, L(F.c));
        c.row(ay + 1, 1, x1 - 1, L(F.c));
      } else {
        c.row(ay, 1, x1, L(F.c));
        c.set(x1, ay + 1, F.c);
      }
      if (p.base === 'skirt') {
        c.row(fy - 2, 1, x1, D(F.c));
        for (let x = 4; x < x1; x += 4) c.col(x, fy - 1, fy, D(F.c));
      } else if (p.base === 'plinth') slab(c, 1, cb + 1, x1, fy, p.wood, S + 9);
      else c.row(bot, 1, x1, mix(F.c, 0.55));
      if (p.nails) for (let x = 2; x < x1; x += 2) c.set(x, bot, H.col(p.nails));
      if (p.piping) c.row(ay + 2, 2, x1 - 1, H.col(p.piping));
    }
    if (p.throw && p.throwAt === 'arm') drape(c, 4, sw - 3, ay, Math.min(fy - 1, ay + 7), p.throw, S + 42);
    if (used) {
      if (p.used === 'blanket' || p.used === 'rumpled') drape(c, 3, sw - 2, ay, Math.min(fy - 1, ay + 9), asMat(p.throw || hex('#8a7a5a')), S + 58);
      if (p.used === 'sheet') drape(c, 1, sw - 2, Math.max(1, by), fy, asMat(SHEET), S + 59);
      if (p.used === 'slashed') slashes(c, 2, ay + 1, sw - 3, fy - 2, S + 60);
      if (p.used === 'burnt') H.wear(c, ['scorch3', 'soot2'], S + 62, true);
      if (p.used === 'stain') H.blotch(c, sw >> 1, ay + 5, 2, 2, p.stain ? H.col(p.stain) : hex('#4a1a1a'), rnd(S + 61), 0.15);
      if (p.used === 'cushion') {
        fill(c, sw - 6, fy - 2, sw + 2, fy, p.fab2, S + 63);
        c.row(fy - 2, sw - 5, sw + 1, L(p.fab2.c));
      }
    }
    if (p.x) p.x(c, p, 's', used, g);
  }

  const DEF = {
    sofa: { w: 38, h: 20, sw: 15, seatH: 8, armUp: 3, aw: 4, bh: 8, n: 3, base: 'legs', lh: 2, legW: 2, legs: 'block', arm: 'roll', back: 'cushion', bw: 4, baseRows: 2 },
    loveseat: { w: 28, h: 20, sw: 15, seatH: 8, armUp: 3, aw: 4, bh: 8, n: 2, base: 'legs', lh: 2, legW: 2, legs: 'block', arm: 'roll', back: 'cushion', bw: 4, baseRows: 2 },
    armchair: { w: 18, h: 21, sw: 15, seatH: 8, armUp: 3, aw: 4, bh: 9, n: 1, base: 'legs', lh: 2, legW: 2, legs: 'block', arm: 'roll', back: 'tight', bw: 4, baseRows: 2 },
    wingchair: { w: 18, h: 25, sw: 15, seatH: 9, armUp: 3, aw: 4, bh: 13, n: 1, base: 'legs', lh: 2, legW: 2, legs: 'cabriole', arm: 'wing', back: 'tight', bw: 7, baseRows: 3 },
    booth: { w: 30, h: 24, sw: 12, seatH: 8, armUp: 0, aw: 0, bh: 14, n: 1, base: 'plinth', lh: 0, legW: 2, legs: 'block', arm: 'none', back: 'channel', bw: 4, baseRows: 2 },
  };
  const make = (kind) => (p0) => {
    const p = prep(p0, DEF[kind]);
    if (!p.used) p.used = kind === 'booth' ? 'occupied' : p.throw ? 'blanket' : 'rumpled';
    const top = Math.max(0, H.propsH(p.on) - (p.back === 'none' ? 0 : p.bh));
    return {
      w: p.w,
      h: p.h,
      sw: p.sw,
      sh: p.h,
      top,
      f: (c, u) => front(c, p, u),
      s: (c, u) => side(c, p, u),
      u: p.used === 'cushion' ? [0, 0, 3] : null,
      su: p.used === 'cushion' ? [0, 0, 4] : null,
    };
  };

  /** A sectional: a long sofa whose right end comes forward as a chaise. */
  function sectional(p0) {
    const p = prep(p0, { ...DEF.sofa, w: 46, n: 4 });
    const cw = p.cw || 13,
      spec = make('sofa')({ ...p0, w: p.w, n: p.n });
    const f0 = spec.f,
      s0 = spec.s;
    spec.f = (c, u) => {
      f0(c, u);
      const { fy, sy } = rows(p),
        x1 = p.w - 2,
        x0 = x1 - cw - p.aw + 1,
        t = sy + 1;
      /* the chaise, nearer to us: its long seat seen end on, lower and deeper than the rest */
      c.clearRect(x0, t - 1, x1, fy);
      fill(c, x0, t, x1 - p.aw, fy - 3, p.fab2, p.seed + 70);
      c.rect(x0, t, x1 - p.aw, t + 1, L(p.fab2.c));
      c.col(x0, t, fy - 3, L(p.fab.c));
      c.row(fy - 3, x0, x1 - p.aw, mix(p.fab.c, 0.55));
      c.rect(x0, fy - 2, x1, fy - 1, D(p.fab.c));
      slab(c, x1 - p.aw + 1, t - 3, x1, fy - 1, p.fab, p.seed + 71);
      c.rect(x1 - p.aw + 1, t - 3, x1, t - 2, L(p.fab.c));
      legs(c, [x0 + 1, x1 - 2], fy, fy, 'block', p.lm, 2);
    };
    spec.sw = p.sw + 10;
    spec.s = (c, u) => {
      s0(c, u);
      const { fy, sy } = rows(p),
        x0 = p.sw - 3,
        x1 = p.sw + 7;
      fill(c, x0, sy + 1, x1, fy - 2, p.fab2, p.seed + 72); // the chaise's long seat, side on
      c.rect(x0, sy + 1, x1, sy + 2, L(p.fab2.c));
      c.row(fy - 2, x0, x1, mix(p.fab.c, 0.55));
      c.col(x1, sy + 3, fy - 2, D(p.fab2.c));
      legs(c, [x1 - 2], fy - 1, fy, 'block', p.lm, 2);
    };
    return spec;
  }

  /** A recliner: the main picture is its side; used, the back is laid back and the footrest is out. */
  function recliner(p0) {
    const p = prep(p0, { w: 18, h: 24, sw: 18, seatH: 10, armUp: 4, aw: 4, bh: 13, n: 1, base: 'legs', lh: 2, legW: 1, legs: 'block', arm: 'roll', back: 'tight', bw: 6, baseRows: 2 });
    const F = p.fab,
      lever = H.col(p.leverC || '#6b4630');
    const upright = (c) => {
      const fy = p.h - 2,
        sy = fy - p.seatH,
        ay = sy - 1;
      /* the back: a tall padded column with a pillow top */
      fill(c, 1, 1, 6, ay, F, p.seed + 1);
      c.rect(2, 1, 6, 3, L(F.c));
      c.col(1, 2, ay, L(F.c));
      c.clear(1, 1);
      c.row(4, 2, 6, F.c);
      if (p.back === 'channel' || p.back === 'tufted') for (let y = 6; y < ay; y += 3) c.row(y, 2, 5, D(F.c));
      /* the arm and the seat box */
      fill(c, 1, ay, p.w - 4, fy - p.lh, F, p.seed + 2);
      c.rect(1, ay, p.w - 4, ay + 1, L(F.c));
      c.clear(p.w - 4, ay);
      c.row(ay + 2, 2, p.w - 5, mix(F.c, 0.6));
      c.col(1, ay, fy - p.lh, L(F.c));
      c.col(p.w - 4, ay + 2, fy - p.lh, D(F.c));
      c.row(fy - p.lh, 1, p.w - 4, mix(F.c, 0.55));
      c.col(p.w - 7, ay + 4, ay + 6, lever);
      legs(c, [2, p.w - 5], fy - p.lh + 1, fy, 'block', p.lm, 1);
    };
    const reclined = (c) => {
      const fy = p.h - 2,
        sy = fy - p.seatH,
        ox = 4;
      /* the back laid back to the upper left */
      c.poly([[ox - 3, 4], [ox + 2, 2], [ox + 9, sy - 1], [ox + 3, sy + 1]], F.c);
      c.line(ox - 2, 4, ox + 2, 2, L(F.c));
      c.line(ox - 3, 5, ox + 3, sy + 1, L(F.c));
      c.line(ox, 5, ox + 5, sy - 1, D(F.c));
      /* seat box and arm */
      fill(c, ox + 1, sy, ox + p.w - 4, fy - p.lh, F, p.seed + 2);
      c.rect(ox + 1, sy, ox + p.w - 4, sy + 1, L(F.c));
      c.row(sy + 2, ox + 2, ox + p.w - 5, mix(F.c, 0.6));
      c.col(ox + p.w - 4, sy + 2, fy - p.lh, D(F.c));
      c.row(fy - p.lh, ox + 1, ox + p.w - 4, mix(F.c, 0.55));
      c.col(ox + p.w - 7, sy + 3, sy + 5, lever);
      legs(c, [ox + 2, ox + p.w - 5], fy - p.lh + 1, fy, 'block', p.lm, 1);
      /* the footrest, out in front on its scissor arms */
      fill(c, ox + p.w - 3, sy + 1, ox + p.w + 5, sy + 3, p.fab2, p.seed + 3);
      c.row(sy + 1, ox + p.w - 3, ox + p.w + 5, L(p.fab2.c));
      c.line(ox + p.w - 2, sy + 4, ox + p.w + 1, fy - 3, hex('#3a3530'));
      c.line(ox + p.w + 1, sy + 4, ox + p.w - 2, fy - 3, hex('#3a3530'));
      if (p.used === 'stain') H.blotch(c, ox + 8, sy + 2, 2, 1, hex('#4a1a1a'), rnd(p.seed), 0.1);
    };
    const prof = (c, u) => {
      if (u) reclined(c);
      else upright(c);
      if (p.x) p.x(c, p, 'f', u, {});
    };
    const frontV = (c, u) => {
      const q = { ...p, w: p.sw, n: 1, arm: 'roll', aw: 4, back: 'tight', bh: p.bh, used: u ? null : null };
      front(c, q, false);
      if (u) {
        const { sy } = rows(q);
        fill(c, 4, sy + 1, p.sw - 5, sy + 4, p.fab2, p.seed + 9); // the footrest, seen end on
        c.row(sy + 1, 4, p.sw - 5, L(p.fab2.c));
        c.rect(5, 1, p.sw - 6, 3, L(F.c)); // the back tipped away shows its top
      }
      if (p.x) p.x(c, p, 's', u, {});
    };
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.h, f: prof, s: frontV, us: [p.w + 10, p.h] };
  }

  /** A bean bag: a slumped sack; used, the hollow someone left in it. */
  function beanbag(p0) {
    const p = prep(p0, { w: 20, h: 14, sw: 17 });
    const blob = (c, u, W) => {
      const F = p.fab,
        fy = p.h - 2;
      c.poly([[2, fy], [1, fy - 4], [3, fy - 9], [W >> 1, fy - 11], [W - 4, fy - 9], [W - 2, fy - 4], [W - 3, fy]], F.c);
      fill(c, 2, fy - 10, W - 3, fy, F, p.seed);
      for (let y = 0; y <= fy; y++)
        for (let x = 0; x < W; x++) if (c.get(x, y) && (!c.get(x, y - 1) || !c.get(x - 1, y))) c.set(x, y, L(F.c));
      c.line(4, fy - 5, (W >> 1) - 1, fy - 3, D(F.c));
      c.row(fy, 3, W - 4, D(F.c));
      if (u) {
        c.oval(4, fy - 9, W - 6, fy - 4, D(F.c));
        c.row(fy - 8, 6, W - 8, mix(F.c, 0.5));
      }
      if (p.x) p.x(c, p, W === p.w ? 'f' : 's', u, {});
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => blob(c, u, p.w), s: (c, u) => blob(c, u, p.sw), solid: false };
  }

  /** An ottoman, footstool, pouf or storage box; used: the lid up, a tray on it, or the dent of feet. */
  function ottoman(p0) {
    const p = prep(p0, { w: 14, h: 10, sw: 12, seatH: 6, base: 'legs', lh: 1, legW: 1, legs: 'bun' });
    const box = (c, u, W) => {
      const fy = p.h - 2,
        lh = p.base === 'legs' ? p.lh : 0,
        yb = fy - lh,
        F = p.fab,
        top = fy - p.seatH;
      if (lh) legs(c, [2, W - 2 - p.legW], yb + 1, fy, p.legs, p.lm, p.legW);
      if (p.round) {
        c.oval(1, top, W - 2, yb + 1, F.c);
        c.clearRect(0, yb + 1, W, yb + 1);
        fill(c, 2, top + 1, W - 3, yb, F, p.seed);
        for (let x = 1; x < W - 1; x++)
          for (let y = top; y <= yb; y++)
            if (c.get(x, y)) {
              c.set(x, y, L(F.c));
              if (c.get(x, y + 1)) c.set(x, y + 1, L(F.c));
              break;
            }
        c.row(yb, 2, W - 3, D(F.c));
        if (p.ribs) for (let x = 3; x < W - 3; x += 3) c.col(x, top + 3, yb - 1, D(F.c));
      } else {
        fill(c, 1, top, W - 2, yb, F, p.seed);
        c.rect(1, top, W - 2, top + 1, L(F.c));
        c.row(top + 2, 1, W - 2, mix(F.c, 0.62));
        c.col(1, top + 2, yb, L(F.c));
        c.row(yb, 1, W - 2, mix(F.c, 0.55));
        if (p.tuft) for (let x = 3; x < W - 3; x += 3) c.set(x, top + 1, mix(F.c, 0.55));
        if (p.base === 'skirt') for (let x = 3; x < W - 2; x += 3) c.col(x, yb - 2, yb - 1, D(F.c));
        if (p.straps) for (const x of [3, W - 4]) c.col(x, top, yb, H.col(p.straps));
        if (p.lid && u) {
          c.rect(2, top, W - 3, top + 2, mix(F.c, 0.35)); // the lid stands up at the back; inside, what was kept
          fill(c, 2, top - 5, W - 3, top - 1, F, p.seed + 1);
          c.row(top - 5, 2, W - 3, L(F.c));
          if (p.inside) H.props(c, p.inside, 3, W - 4, top + 1, false);
        }
      }
      if (u && !p.lid) {
        if (p.used === 'tray') H.prop(c, 'tray', (W >> 1) - 3, top - 1);
        else if (!p.round) c.row(top, 3, W - 4, D(F.c));
      }
      if (p.on) H.props(c, p.on, 2, W - 3, top - 1, u);
      if (p.x) p.x(c, p, W === p.w ? 'f' : 's', u, { top, fy, yb });
    };
    const room = Math.max(p.lid ? 5 : 0, H.propsH(p.on) + (p.used === 'tray' ? 1 : 0));
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: room, f: (c, u) => box(c, u, p.w), s: (c, u) => box(c, u, p.sw) };
  }

  return { sofa: make('sofa'), loveseat: make('loveseat'), armchair: make('armchair'), wingchair: make('wingchair'), booth: make('booth'), sectional, recliner, beanbag, ottoman };
};
