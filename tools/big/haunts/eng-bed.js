/*
 * Beds and mattresses. The main picture is the long side (head at the left); the other picture looks down the bed
 * from its foot, as the library's beds do: the headboard at the top, the pillow, the sheet and blanket, the
 * footboard at the bottom.
 *
 *   frame      'panel' | 'iron' | 'brass' | 'log' | 'tufted' | 'plain' | 'cot' | 'bunk' | 'four' | 'box' | 'water' | 'none'
 *   wood       the frame;  metal: rails and posts;  blanket, sheet, pillow: the bedding;  mattress: its cover
 *   hb, fb     headboard and footboard heights;  double: a wide bed;  legs: a style of H.legs
 *   curtain    a four-poster's curtains;  canopy: 'sail' slings a sail under its tester instead of a curtain behind,
 *              ties it with rope and hangs a ship's lantern from it
 *   used       'unmade' | 'slashed' | 'shape' (somebody under the blanket) | 'blood' | 'stripped' | 'burnt' | 'wet'
 */
module.exports = (kit, H) => {
  const { C, hex, mix, rnd } = kit;
  const { D, L, fill, slab, legs, asMat } = H;
  const GAP = hex('#1c1820'),
    STUFF = hex('#cfc4a4');

  function prep(p0) {
    const p = { frame: 'panel', double: false, used: 'unmade', ...p0 };
    p.wood = asMat(p.wood || C.wood);
    p.metal = asMat(p.metal || H.M('#3a3a42'));
    p.blanket = asMat(p.blanket || H.M('#5a5a48', 'tweed'));
    p.sheet = asMat(p.sheet || H.M('#cfc8b4'));
    p.pillow = asMat(p.pillow || p.sheet);
    p.mattress = asMat(p.mattress || H.M('#c8c0a8', 'ticking', '#4a5a7a'));
    const big = p.frame === 'four' ? 46 : p.frame === 'bunk' ? 36 : p.frame === 'cot' ? 14 : p.frame === 'none' || p.frame === 'water' || p.frame === 'box' ? 14 : p.double ? 26 : 22;
    p.w = p.w || (p.double ? 44 : 38);
    p.h = p.h || big;
    p.sw = p.sw || (p.double ? 32 : 20);
    p.sh = p.sh || (p.frame === 'four' ? 60 : p.frame === 'bunk' ? 44 : p.double ? 41 : 37);
    p.hb = p.hb || (p.frame === 'cot' || p.frame === 'none' ? 0 : p.h - 2);
    p.fb = p.fb || Math.round(p.hb * 0.55);
    return p;
  }

  /** The end of a bed frame (headboard or footboard) seen side on, x0..x1, from row t to the floor fy. */
  function endSide(c, p, x0, x1, t, fy, S) {
    const k = p.wood.c,
      m = p.metal.c;
    switch (p.frame) {
      case 'iron':
      case 'brass': {
        const col = p.frame === 'brass' ? hex('#b8963a') : m;
        c.col(x0, t, fy, col);
        c.col(x1, t + 2, fy, col);
        c.set(x0, t - 1, L(col));
        if (p.frame === 'brass') c.set(x0, t, L(L(col)));
        break;
      }
      case 'log':
        c.rect(x0, t, x1, fy, k);
        c.col(x0, t, fy, L(k));
        c.rect(x0, t, x1, t + 1, hex('#b0905e'));
        break;
      case 'tufted': {
        const F = asMat(p.fab || p.blanket);
        slab(c, x0, t, x1, fy - 2, F, S);
        c.rect(x0, fy - 1, x1, fy, k);
        break;
      }
      default:
        slab(c, x0, t, x1, fy, p.wood, S);
        c.row(t, x0, x1, L(k));
    }
  }

  /** The long side of a bed: head at the left. */
  function long(c, p, used) {
    const W = p.w,
      fy = p.h - 2,
      S = p.seed,
      k = p.wood.c,
      m = p.metal.c;
    if (p.frame === 'cot') {
      /* a folding camp cot: a canvas sling on crossed legs */
      const top = fy - 6,
        F = asMat(p.canvas || H.M('#6b6a48', 'canvas'));
      c.rect(1, top, W - 2, top + 1, m);
      fill(c, 2, top - 1, W - 3, top + 1, F, S);
      c.row(top - 1, 2, W - 3, L(F.c));
      for (const x of [4, W - 5, W >> 1]) {
        c.line(x - 2, top + 2, x + 2, fy, m);
        c.line(x + 2, top + 2, x - 2, fy, D(m));
      }
      bedding(c, p, 3, W - 4, top - 2, used, true);
      if (p.x) p.x(c, p, 'f', used, { top, fy });
      return;
    }
    if (p.frame === 'bunk') {
      /* two beds one above the other, a ladder at the foot */
      const lower = fy - 4,
        upper = fy - 20;
      for (const x of [1, W - 3]) {
        c.rect(x, 1, x + 1, fy, k);
        c.col(x, 1, fy, L(k));
      }
      for (const y of [lower, upper]) {
        c.rect(3, y + 1, W - 4, y + 2, k);
        c.row(y + 1, 3, W - 4, L(k));
        fill(c, 3, y - 2, W - 4, y, p.mattress, S + y);
        c.row(y - 2, 3, W - 4, L(p.mattress.c));
      }
      c.rect(3, upper - 5, W - 4, upper - 4, k); // the guard rail
      c.row(upper - 5, 3, W - 4, L(k));
      for (let y = upper + 4; y < fy; y += 3) c.row(y, W - 8, W - 5, k); // the ladder's rungs
      c.col(W - 8, upper + 3, fy, k);
      bedding(c, p, 3, W - 4, lower - 3, used, false);
      bedding(c, { ...p, used: p.upperUsed || 'none', blanket: asMat(p.blanket2 || p.blanket) }, 3, W - 4, upper - 3, used, false);
      if (p.x) p.x(c, p, 'f', used, { lower, upper, fy });
      return;
    }
    const four = p.frame === 'four',
      lh = p.frame === 'none' || p.frame === 'water' ? 0 : p.lh || (four ? 10 : 3),
      rail = fy - lh,
      top = rail - (p.frame === 'none' ? 6 : 4);
    /* legs and frame rail (a four-poster stands on its posts) */
    if (lh && !four) legs(c, [3, W - 5], rail + 1, fy, p.legs || (p.frame === 'iron' || p.frame === 'brass' ? 'iron' : 'block'), p.frame === 'iron' || p.frame === 'brass' ? p.metal : p.wood, 2);
    if (p.frame === 'box' || p.frame === 'water' || p.frame === 'none') {
      if (p.frame !== 'none') {
        slab(c, 1, top + 2, W - 2, fy, p.wood, S);
        c.row(top + 2, 1, W - 2, L(k));
      } else {
        fill(c, 1, top + 3, W - 2, fy, H.M(mix(p.mattress.c, 0.75)), S); // a box spring under the mattress
        c.row(fy, 1, W - 2, D(p.mattress.c));
      }
      const mt = p.frame === 'water' ? hex('#2e4a5a') : p.mattress.c;
      fill(c, 2, top - 1, W - 3, top + 2, p.frame === 'water' ? H.M(mt, 'hstripe', L(mt)) : p.mattress, S + 1);
      c.row(top - 1, 2, W - 3, L(mt));
      bedding(c, p, 3, W - 4, top - 2, used, false);
    } else {
      const cur = four ? asMat(p.curtain || H.M('#5a2436', 'velour')) : null,
        sail = four && p.canopy === 'sail';
      if (four) {
        /* the curtain hung behind the bed, in its shadow (a sail bed is open behind), and the skirt down to the floor */
        if (!sail) {
          fill(c, 3, 3, W - 4, rail - 1, { ...cur, c: D(cur.c), a: D(cur.a), b: D(cur.b) }, S + 2);
          for (let x = 5; x < W - 4; x += 3) c.col(x, 7, rail - 1, D(D(cur.c)));
        }
        fill(c, 3, rail + 1, W - 4, fy - 1, cur, S + 8);
        for (let x = 4; x < W - 4; x += 3) c.col(x, rail + 2, fy - 1, D(cur.c));
      }
      c.rect(2, rail - 1, W - 3, rail, p.frame === 'iron' || p.frame === 'brass' ? m : k);
      c.row(rail - 1, 2, W - 3, L(p.frame === 'iron' || p.frame === 'brass' ? m : k));
      fill(c, 3, top, W - 4, rail - 2, p.mattress, S + 1);
      c.row(top, 3, W - 4, L(p.mattress.c));
      bedding(c, p, 4, W - 5, top - 1, used, false);
      /* head and foot */
      const hbT = Math.max(1, fy - p.hb),
        fbT = Math.max(1, fy - p.fb);
      if (four) {
        endSide(c, { ...p, frame: 'panel' }, 1, 3, top - 9, rail, S + 5); // a panelled headboard
        for (const x of [1, W - 3]) {
          c.rect(x, 1, x + 1, fy, k); // the posts
          c.col(x, 1, fy, L(k));
        }
        c.rect(1, 1, W - 2, 2, k); // the tester
        c.row(1, 1, W - 2, L(k));
        if (sail) {
          /* a sail slung under it, sagging between the posts, its reef points in rope, and a ship's lantern hung from
             the middle on a chain */
          const sag = (x) => 4 + Math.round(Math.sin(((x - 3) / (W - 7)) * Math.PI) * 5);
          for (let x = 3; x <= W - 4; x++) {
            fill(c, x, 3, x, sag(x), cur, S + 7);
            c.set(x, sag(x), D(cur.c));
          }
          c.row(3, 3, W - 4, L(cur.c));
          for (let x = 6; x < W - 5; x += 5) c.set(x, 3, hex('#a8904e'));
          const lx = W >> 1,
            ly = sag(lx) + 1,
            brass = hex('#9a7a34');
          c.col(lx, ly, ly + 1, hex('#4a4a50'));
          c.row(ly + 2, lx - 1, lx + 1, brass);
          c.rect(lx - 1, ly + 3, lx + 1, ly + 5, hex('#8aa898'));
          c.col(lx - 1, ly + 3, ly + 5, brass);
          c.col(lx + 1, ly + 3, ly + 5, D(brass));
          c.row(ly + 6, lx - 1, lx + 1, brass);
        } else {
          fill(c, 3, 3, W - 4, 5, cur, S + 7); // its valance, scalloped
          c.row(3, 3, W - 4, L(cur.c));
          for (let x = 3; x <= W - 4; x++) if ((x - 3) % 4 === 1 || (x - 3) % 4 === 2) c.set(x, 6, D(cur.c));
        }
        /* the curtains, tied back to the posts (used: one let down loose, or drawn aside) */
        const tie = Math.max(9, top - 6);
        for (const [x0, gone] of [
          [3, false],
          [W - 6, used],
        ]) {
          if (gone) continue;
          fill(c, x0, 6, x0 + 2, top + 1, cur, S + 3 + x0);
          c.col(x0 + 1, 7, top + 1, D(cur.c));
          c.row(tie, x0, x0 + 2, hex(sail ? '#a8904e' : '#b8963a')); // the tie, gold cord or rope
          c.set(x0 === 3 ? x0 + 2 : x0, tie + 1, null);
        }
      } else {
        endSide(c, p, 1, 3, hbT, fy, S + 5);
        endSide(c, p, W - 4, W - 2, fbT, fy, S + 6);
      }
      if (p.frame === 'iron' || p.frame === 'brass') {
        const col = p.frame === 'brass' ? hex('#b8963a') : m;
        c.row(hbT + 2, 1, 3, col);
        c.row(fbT + 2, W - 4, W - 2, col);
      }
    }
    if (p.x) p.x(c, p, 'f', used, { top, rail, fy });
  }

  /** Pillow, sheet and blanket along a mattress from x0 (head) to x1, the mattress top at row t. */
  function bedding(c, p, x0, x1, t, used, cot) {
    const B = p.blanket,
      Sh = p.sheet,
      S = p.seed + 20,
      u = used ? p.used : 'none';
    if (u === 'stripped') return;
    /* the pillow at the head */
    if (!cot || p.pillowOnCot !== false) {
      c.rect(x0, t - 1, x0 + 6, t, p.pillow.c);
      c.row(t - 1, x0 + 1, x0 + 5, L(p.pillow.c));
      c.set(x0 + 6, t, D(p.pillow.c));
    }
    if (p.bare) return;
    const bx0 = u === 'unmade' ? x0 + Math.round((x1 - x0) * 0.55) : x0 + 8;
    if (u === 'unmade') {
      /* the blanket thrown back towards the foot in a heap; the sheet showing */
      fill(c, x0 + 7, t, bx0 - 1, t + 1, Sh, S);
      c.row(t, x0 + 7, bx0 - 1, L(Sh.c));
      fill(c, bx0, t - 2, x1, t + 3, B, S + 1);
      c.row(t - 2, bx0 + 1, x1 - 2, L(B.c));
      c.clear(bx0, t - 2);
      for (let x = bx0 + 3; x < x1; x += 4) c.col(x, t - 1, t + 3, D(B.c));
      return;
    }
    fill(c, bx0, t - 1, x1, t + 3, B, S + 1);
    c.row(t - 1, bx0, x1, L(B.c));
    c.row(t + 3, bx0, x1, D(B.c));
    if (p.turnDown !== false) c.rect(bx0, t - 1, bx0 + 1, t + 2, Sh.c); // the sheet turned down over it
    if (u === 'shape') {
      /* somebody lies under it: a long low hump */
      for (let x = bx0 + 2; x < x1 - 1; x++) c.set(x, t - 2, x < bx0 + 6 ? B.c : L(B.c));
      c.rect(x0 + 2, t - 3, x0 + 5, t - 1, hex('#5a4a3a'));
    }
    if (u === 'blood') {
      H.blotch(c, bx0 - 3, t, 3, 1, C.blood, rnd(S + 2), 0.15);
      c.set(bx0 - 2, t + 2, C.blood);
      c.set(bx0 - 2, t + 3, hex('#5e1414'));
    }
    if (u === 'slashed')
      for (let x = bx0 + 2; x < x1 - 2; x += 6) {
        c.line(x, t - 1, x + 3, t + 2, GAP);
        c.set(x + 1, t, STUFF);
      }
    if (u === 'burnt') H.blotch(c, (bx0 + x1) >> 1, t + 1, 4, 2, hex('#2b2018'), rnd(S + 3), 0.2);
    if (u === 'wet') for (let x = bx0; x <= x1; x += 2) c.set(x, t + 3, hex('#6a8a98'));
  }

  /** Looking down the bed from its foot: headboard at the top, footboard at the bottom. */
  function end(c, p, used) {
    const W = p.sw,
      fy = p.sh - 2,
      S = p.seed + 50,
      k = p.wood.c,
      m = p.metal.c,
      u = used ? p.used : 'none',
      metalF = p.frame === 'iron' || p.frame === 'brass',
      fc = p.frame === 'brass' ? hex('#b8963a') : m;
    const x0 = 2,
      x1 = W - 3;
    if (p.frame === 'cot') {
      const F = asMat(p.canvas || H.M('#6b6a48', 'canvas'));
      fill(c, x0, 2, x1, fy - 6, F, S);
      c.col(x0, 2, fy - 6, m);
      c.col(x1, 2, fy - 6, m);
      c.line(x0, fy - 5, x1, fy, m);
      c.line(x1, fy - 5, x0, fy, D(m));
      topBedding(c, p, x0 + 1, x1 - 1, 3, fy - 7, u);
      if (p.x) p.x(c, p, 's', used, {});
      return;
    }
    if (p.frame === 'bunk') {
      for (const x of [1, W - 3]) {
        c.rect(x, 1, x + 1, fy, k);
        c.col(x, 1, fy, L(k));
      }
      fill(c, 3, 4, W - 4, 14, p.mattress, S);
      topBedding(c, { ...p, blanket: asMat(p.blanket2 || p.blanket) }, 3, W - 4, 4, 14, 'none');
      c.rect(3, 15, W - 4, 16, k);
      fill(c, 3, 22, W - 4, fy - 4, p.mattress, S + 1);
      topBedding(c, p, 3, W - 4, 22, fy - 5, u);
      c.rect(3, fy - 3, W - 4, fy - 2, k);
      if (p.x) p.x(c, p, 's', used, {});
      return;
    }
    const hbH = p.frame === 'none' || p.frame === 'water' || p.frame === 'box' ? 0 : p.frame === 'four' ? 18 : 6,
      fbH = p.frame === 'none' ? 0 : 5;
    /* headboard at the top */
    if (hbH) {
      if (metalF) {
        c.rect(x0, 1, x1, hbH, null);
        c.row(1, x0, x1, fc);
        c.row(hbH, x0, x1, fc);
        for (let x = x0; x <= x1; x += 3) c.col(x, 1, hbH, fc);
        c.set(x0, 0, L(fc));
      } else if (p.frame === 'four') {
        for (const x of [1, W - 3]) c.rect(x, 1, x + 1, fy, k);
        c.rect(1, 1, W - 2, 2, k);
        const cur = asMat(p.curtain || H.M('#5a2436', 'velour'));
        if (p.canopy === 'sail') {
          /* open behind: the headboard, and the sail slung in front of its top */
          slab(c, 3, 3, W - 4, hbH, p.wood, S + 5);
          for (let y = 9; y < hbH; y += 4) c.row(y, 4, W - 5, D(k));
          for (let x = 3; x <= W - 4; x++) {
            const yb = 3 + Math.round(Math.sin(((x - 3) / Math.max(1, W - 7)) * Math.PI) * 3);
            fill(c, x, 3, x, yb, cur, S + 2);
            c.set(x, yb, D(cur.c));
          }
        } else {
          fill(c, 3, 3, W - 4, hbH, cur, S + 2);
          for (let x = 4; x < W - 3; x += 2) c.col(x, 4, hbH, D(cur.c));
        }
        if (!used) {
          fill(c, 3, hbH, 6, fy - 6, cur, S + 3);
          fill(c, W - 7, hbH, W - 4, fy - 6, cur, S + 4);
        }
      } else if (p.frame === 'log') {
        for (let y = 1; y <= hbH; y += 2) {
          c.row(y, x0 - 1, x1 + 1, k);
          c.row(y + 1, x0 - 1, x1 + 1, D(k));
        }
      } else {
        const F = p.frame === 'tufted' ? asMat(p.fab || p.blanket) : p.wood;
        slab(c, x0 - 1, 1, x1 + 1, hbH, F, S + 5);
        if (p.frame === 'tufted') for (let x = x0 + 1; x < x1; x += 3) c.set(x, 3, D(F.c));
        else if (W > 12) H.sunk(c, x0 + 1, 3, x1 - 1, hbH - 1, F, S + 6);
      }
    }
    /* the bed itself, seen from above at a slant */
    const mt = hbH + 1,
      mb = fy - fbH - 1;
    const mat = p.frame === 'water' ? H.M('#2e4a5a', 'hstripe', '#4a6a7a') : p.mattress;
    if (p.frame === 'box' || p.frame === 'water') {
      slab(c, 1, mt, W - 2, mb + 3, p.wood, S + 7);
      fill(c, 3, mt + 1, W - 4, mb, mat, S + 8);
    } else fill(c, x0, mt, x1, mb, mat, S + 8);
    if (metalF) {
      c.col(x0 - 1, mt, mb, fc);
      c.col(x1 + 1, mt, mb, fc);
    }
    topBedding(c, p, p.frame === 'box' || p.frame === 'water' ? 3 : x0, p.frame === 'box' || p.frame === 'water' ? W - 4 : x1, mt, mb, u);
    /* footboard at the bottom */
    if (fbH) {
      if (metalF) {
        c.row(mb + 1, x0 - 1, x1 + 1, fc);
        c.row(fy - 1, x0 - 1, x1 + 1, fc);
        for (let x = x0 - 1; x <= x1 + 1; x += 3) c.col(x, mb + 1, fy, fc);
      } else {
        slab(c, x0 - 1, mb + 1, x1 + 1, fy - 1, p.frame === 'tufted' ? asMat(p.fab || p.blanket) : p.wood, S + 9);
        c.row(fy, x0, x0 + 1, k);
        c.row(fy, x1 - 1, x1, k);
      }
    }
    if (p.x) p.x(c, p, 's', used, { mt, mb });
  }
  function topBedding(c, p, x0, x1, t, b, u) {
    if (u === 'stripped') return;
    const B = p.blanket,
      Sh = p.sheet,
      S = p.seed + 70,
      ph = Math.max(3, Math.round((b - t) * 0.16));
    /* pillows at the head */
    if (p.double) {
      const m = (x0 + x1) >> 1;
      c.rect(x0 + 1, t + 1, m - 1, t + ph, p.pillow.c);
      c.rect(m + 1, t + 1, x1 - 1, t + ph, p.pillow.c);
      c.row(t + 1, x0 + 2, m - 2, L(p.pillow.c));
      c.row(t + 1, m + 2, x1 - 2, L(p.pillow.c));
    } else {
      c.rect(x0 + 1, t + 1, x1 - 1, t + ph, p.pillow.c);
      c.row(t + 1, x0 + 2, x1 - 2, L(p.pillow.c));
      c.row(t + ph, x0 + 1, x1 - 1, D(p.pillow.c));
    }
    if (p.bare) return;
    const by = u === 'unmade' ? t + Math.round((b - t) * 0.62) : t + ph + 3;
    fill(c, x0, t + ph + 1, x1, by - 1, Sh, S);
    if (u === 'unmade') {
      fill(c, x0 - 1, by, x1 + 1, b, B, S + 1);
      c.row(by, x0, x1, L(B.c));
      c.row(by + 1, x0 - 1, x1 + 1, D(B.c));
      for (let x = x0 + 2; x < x1; x += 4) c.col(x, by + 2, b, D(B.c));
      return;
    }
    fill(c, x0 - 1, by, x1 + 1, b, B, S + 1);
    c.row(by, x0 - 1, x1 + 1, Sh.c); // the turned-down sheet
    c.row(by + 1, x0 - 1, x1 + 1, L(B.c));
    if (u === 'shape') {
      c.rect(x0 + 2, t + 1, x1 - 2, t + ph - 1, hex('#5a4a3a')); // hair on the pillow
      for (let y = by + 2; y < b - 1; y++) c.row(y, ((x0 + x1) >> 1) - 2, ((x0 + x1) >> 1) + 2, L(B.c));
    }
    if (u === 'blood') {
      H.blotch(c, (x0 + x1) >> 1, by - 2, 3, 2, C.blood, rnd(S + 2), 0.15);
      c.set(((x0 + x1) >> 1) + 1, by + 2, C.blood);
    }
    if (u === 'slashed') for (let y = by + 2; y < b - 2; y += 5) c.line(x0 + 1, y, x1 - 2, y + 2, GAP);
    if (u === 'burnt') H.blotch(c, (x0 + x1) >> 1, (by + b) >> 1, 4, 3, hex('#2b2018'), rnd(S + 3), 0.2);
    if (u === 'wet') for (let y = by + 2; y < b; y += 2) c.set((x0 + x1) >> 1, y, hex('#6a8a98'));
  }

  function bed(p0) {
    const p = prep(p0);
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.sh, f: (c, u) => long(c, p, u), s: (c, u) => end(c, p, u) };
  }

  /** A mattress on its own: lying on the floor, or (upright: true) leaning against the wall; used, slashed or
   *  stained, or fallen flat. */
  function mattress(p0) {
    const p = { w: 36, h: 10, sw: 20, sh: 30, used: 'slashed', ...p0 };
    const M = asMat(p.mattress || H.M('#c8c0a8', 'ticking', '#4a5a7a'));
    const flat = (c, u) => {
      const fy = p.h - 2;
      fill(c, 1, fy - 5, p.w - 2, fy, M, p.seed);
      c.row(fy - 5, 2, p.w - 3, L(M.c));
      c.clear(1, fy - 5);
      c.clear(p.w - 2, fy - 5);
      c.row(fy - 4, 1, p.w - 2, D(M.c)); // the piped edge
      for (let x = 4; x < p.w - 3; x += 6) c.set(x, fy - 2, D(M.c));
      if (p.pillow) {
        const pm = asMat(p.pillow);
        c.rect(2, fy - 7, 8, fy - 6, pm.c);
        c.row(fy - 7, 3, 7, L(pm.c));
      }
      if (u) mark(c, 3, fy - 5, p.w - 4, fy, u);
      if (p.x) p.x(c, p, 'f', u, { fy });
    };
    const top = (c, u) => {
      const fy = p.sh - 2;
      fill(c, 1, 1, p.sw - 2, fy, M, p.seed + 1);
      c.row(1, 1, p.sw - 2, L(M.c));
      c.col(1, 1, fy, L(M.c));
      c.row(fy, 1, p.sw - 2, D(M.c));
      for (let y = 4; y < fy; y += 5) for (let x = 4; x < p.sw - 3; x += 5) c.set(x, y, D(M.c));
      if (u) mark(c, 2, 3, p.sw - 3, fy - 2, u);
      if (p.x) p.x(c, p, 's', u, {});
    };
    function mark(c, x0, y0, x1, y1, u) {
      const r = rnd(p.seed + 9);
      if (p.used === 'slashed')
        for (let k = 0; k < 3; k++) {
          const x = x0 + Math.floor(r() * (x1 - x0 - 4)),
            y = y0 + Math.floor(r() * Math.max(1, y1 - y0 - 2));
          c.line(x, y, x + 4, y + 2, GAP);
          c.set(x + 2, y + 1, STUFF);
        }
      else if (p.used === 'burnt') H.blotch(c, (x0 + x1) >> 1, (y0 + y1) >> 1, 4, 2, hex('#2b2018'), r, 0.2);
      else if (p.used === 'wet') H.blotch(c, (x0 + x1) >> 1, (y0 + y1) >> 1, 5, 2, hex('#6a6a5a'), r, 0.25);
      else H.blotch(c, (x0 + x1) >> 1, (y0 + y1) >> 1, 4, 2, p.used === 'blood' ? C.blood : hex('#6a5a3a'), r, 0.2);
      void u;
    }
    if (p.upright) {
      /* leaning against the wall: the main picture is the face of it; used, it has fallen flat */
      return {
        w: p.sw,
        h: p.sh,
        sw: 8,
        sh: p.sh,
        f: (c, u) => (u ? flat(c, true) : top(c, false)),
        s: (c, u) => {
          const fy = (u ? p.h : p.sh) - 2;
          if (u) {
            fill(c, 1, fy - 5, 6, fy, M, p.seed + 2);
            return;
          }
          c.poly([[2, 1], [5, 1], [6, fy], [2, fy]], M.c);
          c.col(2, 1, fy, L(M.c));
        },
        us: [p.w, p.h],
        sus: [8, p.h],
      };
    }
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.sh, f: flat, s: top };
  }

  /** A cryosleep pod: a padded capsule under a glass canopy on a pedestal; used, the canopy is up and cold mist
   *  spills out. The main picture is its long side; the other looks down it from the foot. */
  function cryopod(p0) {
    const p = { w: 40, h: 20, sw: 20, sh: 34, used: 'open', ...p0 };
    const B = asMat(p.body || H.M('#c8c4b0', 'quilted')),
      base = asMat(p.base || H.M('#6a6c72', 'rivet', '#8a8c92', '#4a4c52')),
      glass = hex('#7a9aa4'),
      glassL = hex('#b8d0d4'),
      mist = hex('#d0dcdc'),
      lamp = H.col(p.lamp || '#7ab87a');
    const long = (c, u) => {
      const W = p.w,
        fy = p.h - 2,
        top = fy - 9;
      slab(c, 4, fy - 3, W - 5, fy, base, p.seed); // the pedestal
      c.row(fy - 3, 4, W - 5, L(base.c));
      fill(c, 1, top, W - 2, fy - 4, B, p.seed + 1); // the padded tray
      c.row(top, 1, W - 2, L(B.c));
      c.row(fy - 4, 2, W - 3, D(B.c));
      c.set(W - 4, fy - 6, lamp);
      c.set(W - 6, fy - 6, u ? hex('#d2392c') : mix(lamp, 0.6));
      if (!u) {
        for (let x = 2; x < W - 2; x++) {
          const t = (x - 2) / (W - 5),
            hgt = Math.round(Math.sin(t * Math.PI) * 6);
          for (let y = top - hgt; y < top; y++) c.set(x, y, (x + y) % 5 === 0 ? glassL : glass);
          c.set(x, top - hgt, glassL);
        }
        if (p.occupied !== false) c.rect(6, top - 2, 12, top - 1, mix(B.c, 0.7)); // somebody asleep inside
      } else {
        /* the canopy swung up at the head end, mist pouring over the rim */
        c.line(2, top - 1, 10, top - 12, glass);
        c.line(3, top - 1, 11, top - 12, glassL);
        c.line(10, top - 12, 16, top - 10, glass);
        for (let x = 4; x < W - 3; x++) if (x % 2 === 0) c.set(x, top - 1, mist);
        for (let y = top + 1; y < fy - 3; y += 2) c.set(W - 2, y, mist);
      }
      if (p.x) p.x(c, p, 'f', u, { top, fy });
    };
    const end = (c, u) => {
      const W = p.sw,
        fy = p.sh - 2;
      c.oval(1, 1, W - 2, fy - 4, B.c);
      c.oval(3, 3, W - 4, fy - 7, u ? mix(B.c, 0.8) : glass);
      if (!u) {
        for (let y = 4; y < fy - 7; y += 3) c.set(5 + (y % 4), y, glassL);
        if (p.occupied !== false) c.oval(6, 6, W - 7, 11, mix(B.c, 0.7));
      } else for (let y = 4; y < fy - 7; y += 2) for (let x = 4; x < W - 4; x += 3) c.set(x + (y % 3), y, mist);
      slab(c, 4, fy - 3, W - 5, fy, base, p.seed + 2);
      c.set(W >> 1, fy - 5, lamp);
      if (p.x) p.x(c, p, 's', u, {});
    };
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.sh, top: 12, f: long, s: end };
  }

  return { bed, mattress, cryopod };
};
