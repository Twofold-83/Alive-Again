/*
 * Tables: dining tables (rectangular, round, trestle, drop-leaf, formica and chrome, mess-hall steel), console
 * tables, desks (writing, pedestal, roll-top, steel, with a computer), drafting tables, patio sets (a table with
 * its chairs) and picnic tables with their benches.
 *
 *   top, wood      the top and the frame;  legs: a style of H.legs or 'trestle' | 'pedestal' | 'sawhorse';  lw
 *   round          a round top;  cloth: a tablecloth material;  drawers: how many in the apron;  shelf: a low shelf
 *   on             small things on the top;  usedOn: what is on it when used (default: a meal or a mess)
 *   used           'set' | 'meal' | 'tipped' | 'blood' | 'cards' | 'candles' | 'open' (a drawer out) | 'lit'
 */
module.exports = (kit, H) => {
  const { C, hex, mix, rnd, canvas } = kit;
  const { D, L, fill, legs, asMat, slab } = H;
  const prep = (p, d) => {
    const q = { ...d, ...p };
    q.wood = asMat(q.wood || C.wood);
    q.top = asMat(q.top || q.wood);
    q.lm = asMat(q.lm || q.wood);
    return q;
  };

  /** A table seen along its length (W wide) or from its end; ty: the row of its top surface. */
  function tableView(c, p, used, W, isSide) {
    const fy = p.h - 2,
      ty = fy - p.th,
      T = p.top,
      k = p.wood.c,
      S = p.seed + (isSide ? 5 : 0),
      inset = p.round ? 3 : 2;
    /* the top: a lit surface sliver, then its edge */
    if (p.round) {
      c.row(ty, 3, W - 4, L(T.c));
      c.rect(1, ty + 1, W - 2, ty + 2, T.c);
      c.row(ty + 2, 2, W - 3, D(T.c));
    } else {
      c.rect(1, ty, W - 2, ty + 1, T.c);
      c.row(ty, 1, W - 2, L(T.c));
      if (T.p !== 'plain') fill(c, 2, ty + 1, W - 3, ty + 1, T, S);
      c.row(ty + 2, 2, W - 3, D(k));
    }
    if (p.rim) c.row(ty + 1, 1, W - 2, H.col(p.rim)); // a chrome band round a formica top
    /* apron and drawers */
    const ay = ty + 3;
    if (p.apron !== false && p.legs !== 'pedestal' && p.legs !== 'trestle') {
      c.rect(inset, ay, W - 1 - inset, ay + 1, k);
      if (!isSide && p.drawers)
        for (let i = 0; i < p.drawers; i++) {
          const x0 = inset + 2 + Math.floor(((W - 2 * inset - 4) / p.drawers) * i),
            x1 = inset + 1 + Math.floor(((W - 2 * inset - 4) / p.drawers) * (i + 1));
          c.rect(x0, ay, x1 - 1, ay + 1, L(k));
          c.set((x0 + x1) >> 1, ay + 1, H.col(p.knob || C.brass));
        }
    }
    /* legs */
    const lx = [inset, W - 1 - inset - (p.lw - 1)];
    switch (p.legs) {
      case 'pedestal': {
        const m = W >> 1;
        c.rect(m - 1, ty + 3, m, fy - 2, k);
        c.col(m - 1, ty + 3, fy - 2, L(k));
        c.row(fy - 1, m - 4, m + 3, k);
        c.row(fy, m - 5, m - 3, k);
        c.row(fy, m + 2, m + 4, k);
        break;
      }
      case 'trestle': {
        for (const x of isSide ? [W >> 1] : [3, W - 5]) {
          c.rect(x, ty + 3, x + 1, fy - 1, k);
          c.col(x, ty + 3, fy - 1, L(k));
          c.row(fy, x - 2, x + 3, k);
          c.row(ty + 3, x - 1, x + 2, k);
        }
        if (!isSide) c.row(fy - 4, 5, W - 6, D(k)); // the stretcher
        break;
      }
      case 'sawhorse':
        for (const x of isSide ? [W >> 1] : [4, W - 5]) {
          c.line(x, ty + 3, x - 2, fy, k);
          c.line(x, ty + 3, x + 2, fy, D(k));
        }
        break;
      default:
        legs(c, lx, ty + 3, fy, p.legs, p.lm, p.lw);
        if (W > 30 && !isSide && p.legs !== 'hairpin') legs(c, [(W >> 1) - 1], ty + 3, fy, p.legs, p.lm, p.lw);
    }
    if (p.shelf) {
      c.rect(inset, fy - 4, W - 1 - inset, fy - 3, k);
      c.row(fy - 4, inset, W - 1 - inset, L(k));
      if (p.shelfOn) H.props(c, p.shelfOn, inset + 2, W - 3 - inset, fy - 5, used);
    }
    if (p.stretcher) c.row(fy - 3, inset + 1, W - 2 - inset, D(k));
    /* a cloth */
    if (p.cloth) {
      const m = asMat(p.cloth),
        drop = Math.min(p.th - 2, p.clothDrop || 5);
      fill(c, 0, ty, W - 1, ty + drop, m, S + 7);
      c.row(ty, 1, W - 2, L(m.c));
      for (let x = 2; x < W - 2; x += 4) c.col(x, ty + 2, ty + drop, D(m.c));
      c.row(ty + drop, 0, W - 1, D(m.c));
    }
    /* on the top */
    const things = used && !p.keepOn ? p.usedOn || (p.used === 'set' ? ['plates', 'candles'] : p.used === 'meal' ? ['bowl', 'mug', 'bottle'] : p.used === 'cards' ? ['cards', 'ashtray', 'whiskey'] : p.used === 'candles' ? ['candles'] : p.on) : p.on;
    if (things && !(used && p.used === 'tipped')) H.props(c, isSide ? things.slice(0, 1) : things, 3, W - 4, ty - 1, used);
    if (used && p.used === 'blood') {
      H.blotch(c, W >> 1, ty + 1, 3, 1, C.blood, rnd(S + 9), 0.2);
      c.set((W >> 1) + 1, ty + 2, C.blood);
      c.set((W >> 1) + 1, ty + 4, hex('#5e1414'));
    }
    if (used && p.used === 'open' && !isSide && p.drawers) {
      const x0 = inset + 2;
      c.rect(x0 - 1, ay + 1, x0 + 6, ay + 3, L(k));
      c.row(ay + 1, x0, x0 + 5, mix(k, 0.4));
    }
    if (p.x) p.x(c, p, isSide ? 's' : 'f', used, { ty, fy, ay, W });
  }
  function table(p0) {
    const p = prep(p0, { w: 36, h: 18, sw: 18, th: 12, legs: 'block', lw: 2, used: 'set' });
    const room = Math.max(H.propsH(p.on), H.propsH(p.usedOn || ['plates', 'candles', 'bottle', 'whiskey']));
    const spec = { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: room };
    const bare = { ...p, on: null, cloth: null };
    spec.f = (c, u) => (u && p.used === 'tipped' ? H.toppled(c, (t) => tableView(t, bare, false, p.w, false), p.w, p.h, -1) : tableView(c, p, u, p.w, false));
    spec.s = (c, u) => (u && p.used === 'tipped' ? H.toppled(c, (t) => tableView(t, bare, false, p.sw, true), p.sw, p.h, -1) : tableView(c, p, u, p.sw, true));
    if (p.used === 'tipped') {
      spec.us = [p.h + 1, p.w + 1];
      spec.sus = [p.h + 1, p.sw + 1];
    }
    return spec;
  }

  /* ---------- desks ---------- */
  function deskView(c, p, used, W, isSide) {
    const fy = p.h - 2,
      ty = fy - p.th,
      k = p.wood.c,
      T = p.top,
      S = p.seed + (isSide ? 3 : 0),
      steel = p.kind === 'steel';
    /* the top */
    c.rect(1, ty, W - 2, ty + 1, T.c);
    c.row(ty, 1, W - 2, L(T.c));
    c.row(ty + 2, 1, W - 2, D(k));
    /* a hutch: pigeonholes, or the hood of a roll-top */
    if (p.hutch && !isSide) {
      const hy = ty - p.hutchH;
      if (p.hutch === 'roll') {
        c.rect(2, hy + 2, W - 3, ty - 1, k);
        c.poly([[2, hy + 2], [4, hy], [W - 5, hy], [W - 3, hy + 2]], k);
        c.row(hy, 4, W - 5, L(k));
        if (used) {
          c.rect(4, hy + 2, W - 5, ty - 1, mix(k, 0.4));
          for (let x = 6; x < W - 6; x += 3) c.col(x, hy + 3, ty - 1, D(k));
          c.row(hy + 5, 5, W - 6, D(k));
          H.prop(c, 'papers', 6, ty - 1);
        } else for (let y = hy + 3; y < ty - 1; y += 2) c.row(y, 4, W - 5, D(k));
      } else {
        H.slab(c, 2, hy, W - 3, ty - 1, p.wood, S + 1);
        for (let x = 4; x < W - 4; x += 4) for (let y = hy + 2; y < ty - 1; y += 3) c.rect(x, y, x + 2, y + 1, mix(k, 0.4));
        if (used) {
          c.set(5, hy + 3, C.paper);
          c.set(9, hy + 3, C.paper);
          c.set(13, hy + 6, C.paper);
        }
      }
    } else if (p.hutch && isSide) {
      const hy = ty - p.hutchH;
      c.rect(1, hy, Math.min(W - 2, 5), ty - 1, k);
      c.row(hy, 1, Math.min(W - 2, 5), L(k));
    }
    /* pedestals of drawers and the kneehole */
    const pw = Math.min(10, Math.floor(W / 3)),
      peds = isSide ? ['full'] : p.ped === 'both' ? ['L', 'R'] : p.ped === 'L' ? ['L'] : p.ped === 'R' ? ['R'] : [];
    for (const side of peds) {
      const x0 = side === 'R' ? W - 1 - pw : 1,
        x1 = side === 'full' ? W - 2 : side === 'R' ? W - 2 : pw;
      H.slab(c, x0, ty + 3, x1, fy, steel ? T : p.wood, S + 2);
      if (side !== 'full') {
        const n = p.dn || 3,
          step = Math.floor((fy - ty - 3) / n);
        for (let i = 0; i < n; i++) {
          const y0 = ty + 3 + i * step;
          c.row(y0 + step - 1, x0 + 1, x1 - 1, D(steel ? T.c : k));
          H.pull(c, (x0 + x1) >> 1, y0 + (step >> 1), steel ? 'bar' : p.pull || 'knob', p.knob || C.brass);
        }
        if (used && p.used === 'open') {
          const y0 = ty + 3 + step;
          c.rect(x0 - 1, y0, x1 + 1, y0 + step - 1, L(steel ? T.c : k));
          c.row(y0, x0, x1, mix(k, 0.35));
          H.prop(c, 'papers', x0, y0);
        }
      } else c.row(fy, 1, W - 2, D(k));
    }
    if (!isSide && !peds.length) {
      legs(c, [2, W - 4], ty + 3, fy, p.legs || 'taper', p.wood, 2);
      c.rect(3, ty + 3, W - 4, ty + 4, k); // the apron with its drawer
      c.set(W >> 1, ty + 4, H.col(p.knob || C.brass));
    } else if (!isSide && p.modesty) c.rect(pw + 1, ty + 3, W - 2 - (peds.length > 1 ? pw : 0), ty + 7, D(k));
    else if (!isSide && peds.length === 1) legs(c, [p.ped === 'L' ? W - 3 : 2], ty + 3, fy, 'block', p.wood, 1);
    /* on it */
    if (p.on) H.props(c, isSide ? p.on.slice(0, 1) : p.on, 3, W - 4, ty - 1, used);
    if (p.x) p.x(c, p, isSide ? 's' : 'f', used, { ty, fy, W });
  }
  function desk(p0) {
    const p = prep(p0, { w: 30, h: 22, sw: 16, th: 12, ped: 'R', hutchH: 8, used: 'open' });
    const room = Math.max(H.propsH(p.on), p.hutch ? 0 : 0) + (p.hutch ? 0 : 0);
    return {
      w: p.w,
      h: p.h + (p.hutch ? p.hutchH : 0),
      sw: p.sw,
      sh: p.h + (p.hutch ? p.hutchH : 0),
      top: Math.max(0, room - (p.hutch ? p.hutchH : 0)),
      f: (c, u) => deskView(c, { ...p, h: p.h + (p.hutch ? p.hutchH : 0) }, u, p.w, false),
      s: (c, u) => deskView(c, { ...p, h: p.h + (p.hutch ? p.hutchH : 0) }, u, p.sw, true),
    };
  }

  /* ---------- drafting tables ---------- */
  function drafting(p0) {
    const p = prep(p0, { w: 24, h: 30, sw: 18, used: 'lit' });
    const k = p.wood.c,
      T = asMat(p.top || p.wood),
      lampC = H.col(p.lampC || '#3a4a3a');
    const lamp = (c, x, y, u) => {
      c.line(x, y, x - 3, y - 4, lampC);
      c.line(x - 3, y - 4, x - 6, y - 2, lampC);
      c.rect(x - 8, y - 2, x - 5, y, lampC);
      if (u) {
        c.row(y + 1, x - 8, x - 5, C.glow);
        c.set(x - 7, y + 2, C.glow);
      }
    };
    const front = (c, u) => {
      const fy = p.h - 2,
        ty = fy - 16;
      /* the board, tilted towards us: we see its face */
      fill(c, 1, ty - 6, p.w - 2, ty, T, p.seed);
      c.row(ty - 6, 1, p.w - 2, L(T.c));
      c.row(ty + 1, 1, p.w - 2, D(k));
      H.sheet(c, 4, ty - 5, p.w - 6, ty - 1, C.paper, hex('#6a7a8a'));
      c.row(ty - 3, 2, p.w - 3, hex('#3a3530')); // the T-square's blade
      c.rect(2, ty - 4, 2, ty - 2, hex('#3a3530'));
      /* the stand */
      c.rect((p.w >> 1) - 1, ty + 2, p.w >> 1, fy - 1, k);
      c.row(fy, 3, p.w - 4, k);
      c.line(4, fy, (p.w >> 1) - 1, ty + 3, k);
      c.line(p.w - 5, fy, p.w >> 1, ty + 3, D(k));
      if (p.stool !== false) {
        c.rect(p.w - 7, fy - 8, p.w - 3, fy - 7, H.col(p.stoolC || '#4a4a55'));
        c.col(p.w - 5, fy - 6, fy, H.col(p.stoolC || '#4a4a55'));
      }
      if (p.lamp !== false) lamp(c, p.w - 2, ty - 8, u);
      if (u && p.used === 'lit') c.row(ty - 5, 5, 9, hex('#e8e0b8'));
      if (p.x) p.x(c, p, 'f', u, { ty, fy });
    };
    const side = (c, u) => {
      const fy = p.h - 2,
        ty = fy - 16,
        tilt = u && p.used === 'tilt' ? 2 : 6;
      c.line(2, ty + 1, p.sw - 3, ty + 1 - tilt, T.c);
      c.line(2, ty + 2, p.sw - 3, ty + 2 - tilt, D(T.c));
      c.rect((p.sw >> 1) - 1, ty + 1, p.sw >> 1, fy - 1, k);
      c.row(fy, 2, p.sw - 3, k);
      if (p.lamp !== false) lamp(c, p.sw - 2, ty - 9, u);
      if (p.x) p.x(c, p, 's', u, { ty, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: 0, f: front, s: side };
  }

  /* ---------- a patio set: a table with a chair at each side ---------- */
  function patioset(p0) {
    const p = prep(p0, { w: 44, h: 22, sw: 24, th: 11, legs: 'iron', lw: 1, used: 'meal', chair: {} });
    const CH = require('./eng-chair.js')(kit, H).chair,
      chairP = { wood: p.wood, fab: p.fab, frame: p.frame, style: 'ladder', w: 11, sw: 10, h: p.h, seatH: 7, seed: p.seed, ...p.chair, used: 'tipped' },
      cs = CH(chairP),
      tw = p.w - 2 * (chairP.sw + 1);
    const tp = { ...p, w: tw, used: p.used === 'tipped' ? 'meal' : p.used };
    const view = (c, u, W, isSide) => {
      /* the chairs, side on, facing the table */
      const left = H.blank(c, chairP.sw, p.h),
        right = H.blank(c, chairP.sw, p.h);
      cs.s(left, false);
      cs.s(right, false);
      const lw = isSide ? 0 : chairP.sw;
      const tcan = H.blank(c, isSide ? W : tw, p.h + 8);
      tableView(tcan, { ...tp, h: p.h + 8 }, u, isSide ? W : tw, isSide);
      if (!isSide) {
        c.stamp(left, 0, 0, false);
        if (u && p.used === 'tipped') {
          const t = H.blank(c, p.h + 1, chairP.sw + 1);
          H.toppled(t, (q) => cs.s(q, false), chairP.sw, p.h);
          c.stamp(t, W - t.w, p.h - t.h, true);
        } else c.stamp(right, W - chairP.sw, 0, true);
        c.stamp(tcan, lw + 1, -8);
      } else {
        c.stamp(tcan, 0, -8);
        const fr = H.blank(c, p.chair.w || 11, p.h);
        CH({ ...chairP, used: null }).f(fr, false);
        c.stamp(fr, (W - fr.w) >> 1, 0);
      }
      if (p.umbrella) {
        /* an umbrella through the middle of the table */
        const m = asMat(p.umbrella),
          cx = W >> 1,
          top = -14,
          brim = top + 6,
          halfW = Math.min(12, (W >> 1) - 1);
        c.col(cx, top, p.h - 2 - p.th, H.col('#8b8e98'));
        for (let y = top; y <= brim; y++) {
          const half = Math.round(((y - top) / (brim - top)) * (halfW - 1)) + 1;
          for (let x = cx - half; x <= cx + half; x++) c.set(x, y, y === top ? L(m.c) : m.p === 'wide' && Math.floor((x - cx + 40) / 2) % 2 ? m.a : m.c);
        }
        c.row(brim, cx - halfW, cx + halfW, D(m.c));
        for (let x = cx - halfW + 1; x < cx + halfW; x += 4) c.set(x, brim + 1, m.c);
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, {});
    };
    const room = Math.max(H.propsH(p.on), 5) + (p.umbrella ? 14 : 0);
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: room, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true) };
  }

  /* ---------- a picnic table with its benches ---------- */
  function picnic(p0) {
    const p = prep(p0, { w: 40, h: 18, sw: 28, used: 'meal' });
    const k = p.wood.c,
      T = p.top;
    const front = (c, u) => {
      const fy = p.h - 2,
        ty = fy - 10,
        by = fy - 5;
      c.rect(1, ty, p.w - 2, ty + 1, T.c);
      c.row(ty, 1, p.w - 2, L(T.c));
      for (let x = 7; x < p.w - 3; x += 8) c.set(x, ty + 1, D(T.c));
      for (const x of [5, p.w - 7]) {
        c.line(x, ty + 2, x - 3, fy, k);
        c.line(x + 1, ty + 2, x + 4, fy, D(k));
      }
      c.rect(2, by, p.w - 3, by + 1, k); // the bench on our side
      c.row(by, 2, p.w - 3, L(k));
      const things = u ? p.usedOn || ['bowl', 'mug', 'bottle'] : p.on;
      if (things) H.props(c, things, 4, p.w - 5, ty - 1, u);
      if (p.x) p.x(c, p, 'f', u, { ty, fy });
    };
    const end = (c, u) => {
      const fy = p.h - 2,
        ty = fy - 10,
        by = fy - 5,
        m = p.sw >> 1;
      c.rect(m - 5, ty, m + 4, ty + 1, T.c);
      c.row(ty, m - 5, m + 4, L(T.c));
      c.rect(1, by, 6, by + 1, k);
      c.rect(p.sw - 7, by, p.sw - 2, by + 1, k);
      c.row(by, 1, 6, L(k));
      c.row(by, p.sw - 7, p.sw - 2, L(k));
      c.line(m - 3, ty + 2, 3, fy, k);
      c.line(m + 2, ty + 2, p.sw - 4, fy, D(k));
      c.row(by + 2, 4, p.sw - 5, D(k));
      if (u && (p.usedOn || ['bowl'])[0]) H.prop(c, (p.usedOn || ['bowl'])[0], m - 2, ty - 1, u);
      if (p.x) p.x(c, p, 's', u, { ty, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: 5, f: front, s: end };
  }

  /* ---------- a console table: narrow, against a wall ---------- */
  function console_(p0) {
    return table({ w: 26, h: 18, sw: 10, th: 12, legs: 'taper', lw: 1, drawers: 1, used: 'open', on: ['lamp'], ...p0 });
  }

  return { table, desk, drafting, patioset, picnic, console: console_ };
};
