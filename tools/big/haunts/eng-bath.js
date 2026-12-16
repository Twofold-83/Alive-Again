/*
 * Bathtubs (long side, and looking into it from its end), showers and standing mirrors.
 *
 *   tub     'claw' | 'built' (tiled front) | 'tin' (galvanised, handles) | 'roll' (roll top on a plinth) | 'steel'
 *   body, rim, tile, feet   materials;  tap: its colour
 *   shower  'curtain' | 'glass' | 'stall' (plywood or steel partitions, a door) | 'tiled' | 'pipe' (a bare pipe and rose)
 *   mirror  'cheval' (on a stand, tilting) | 'lean' (a tall glass leaning on the wall) | 'trifold' | 'oval'
 *   used    tub: 'water' | 'dark' | 'blood' | 'foam' | 'ice' | 'rust';  shower: 'run' | 'blood';
 *           mirror: 'cracked' | 'sheet' | 'fog' | 'figure' (somebody standing behind you, in the glass)
 */
module.exports = (kit, H) => {
  const { C, hex, mix, blend, rnd } = kit;
  const { D, L, fill, slab, asMat } = H;
  const WATER = { water: hex('#4a7080'), dark: hex('#23302e'), blood: hex('#6a1a1a'), foam: hex('#d8d8cc'), ice: hex('#b8d0d8'), rust: hex('#8a5a32') };
  const GLASSL = hex('#9ebcc2');

  function tub(p0) {
    const p = { w: 34, h: 16, sw: 17, sh: 31, tub: 'claw', used: 'water', ...p0 };
    const B = asMat(p.body || H.M('#d6d2c4')),
      inner = mix(B.c, 0.82),
      tap = H.col(p.tap || '#a9adb4'),
      feet = asMat(p.feet || H.M('#9a7a34'));
    const long = (c, u) => {
      const W = p.w,
        fy = p.h - 2,
        S = p.seed;
      const rimY = fy - (p.tub === 'tin' ? 7 : 10);
      if (p.tub === 'built') {
        slab(c, 1, rimY, W - 2, fy, asMat(p.tile || H.M('#8aa0a0', 'gingham', '#a8bcbc', '#6a8484')), S);
        c.rect(1, rimY, W - 2, rimY + 1, B.c);
        c.row(rimY, 1, W - 2, L(B.c));
      } else if (p.tub === 'tin') {
        c.poly([[2, rimY], [W - 3, rimY], [W - 5, fy], [4, fy]], B.c);
        fill(c, 3, rimY + 1, W - 4, fy - 1, B, S);
        for (let y = rimY + 2; y < fy; y += 2) c.row(y, 4, W - 5, D(B.c));
        c.row(rimY, 1, W - 2, L(B.c));
        c.set(0, rimY + 1, B.c);
        c.set(W - 1, rimY + 1, B.c);
      } else {
        /* a deep tub: a roll rim, the body curving in to the feet */
        for (let y = rimY; y <= fy - 2; y++) {
          const t = (y - rimY) / (fy - 2 - rimY),
            inset = Math.round(t * t * 3);
          c.row(y, 1 + inset, W - 2 - inset, B.c);
        }
        c.rect(1, rimY, W - 2, rimY + 1, L(B.c));
        c.row(rimY + 2, 2, W - 3, D(B.c));
        for (let y = rimY + 3; y <= fy - 2; y++) c.set(1 + Math.round(((y - rimY) / (fy - 2 - rimY)) ** 2 * 3), y, L(B.c));
        if (p.tub === 'roll' || p.tub === 'steel') slab(c, 4, fy - 1, W - 5, fy, asMat(p.plinth || H.M('#5a4a3a')), S + 1);
        else for (const x of [4, W - 6]) {
          c.rect(x, fy - 1, x + 1, fy, feet.c);
          c.set(x - 1, fy, feet.c);
          c.set(x + 2, fy, D(feet.c));
        }
      }
      /* the taps at the foot */
      c.col(W - 4, rimY - 3, rimY - 1, tap);
      c.row(rimY - 3, W - 6, W - 4, tap);
      c.set(W - 6, rimY - 2, tap);
      if (u && WATER[p.used]) {
        const wc = WATER[p.used];
        c.row(rimY, 3, W - 7, wc);
        if (p.used === 'foam') for (let x = 4; x < W - 8; x += 3) c.set(x, rimY - 1, L(wc));
        if (p.used === 'blood' || p.used === 'dark') c.set(W - 10, rimY + 1, wc), c.set(W - 10, rimY + 2, wc);
      }
      if (p.on) H.props(c, p.on, 3, 12, rimY - 1, u);
      if (p.x) p.x(c, p, 'f', u, { rimY, fy });
    };
    const end = (c, u) => {
      const W = p.sw,
        fy = p.sh - 2,
        S = p.seed + 3;
      /* looking into the tub from its foot: the rim all round, the inside, the plug end at the top */
      c.oval(1, 1, W - 2, fy - 2, B.c);
      c.oval(3, 3, W - 4, fy - 5, inner);
      for (let y = 3; y <= fy - 5; y++)
        for (let x = 3; x <= W - 4; x++) if (c.get(x, y) === inner && !c.get(x, y - 2)) c.set(x, y, mix(B.c, 0.7));
      c.oval(1, 1, W - 2, 3, L(B.c));
      c.oval(3, 3, W - 4, 4, mix(B.c, 0.7));
      if (p.tub === 'built') {
        slab(c, 1, fy - 4, W - 2, fy, asMat(p.tile || H.M('#8aa0a0', 'gingham', '#a8bcbc', '#6a8484')), S);
      } else if (p.tub === 'tin') {
        c.rect(0, (fy >> 1) - 1, 1, (fy >> 1) + 1, B.c);
        c.rect(W - 2, (fy >> 1) - 1, W - 1, (fy >> 1) + 1, B.c);
      } else for (const x of [3, W - 5]) c.rect(x, fy - 1, x + 1, fy, p.tub === 'roll' || p.tub === 'steel' ? hex('#5a4a3a') : feet.c);
      c.rect((W >> 1) - 1, 5, W >> 1, 6, hex('#3a3a40')); // the plug hole
      c.col(W >> 1, 1, 3, tap);
      if (u && WATER[p.used]) {
        const wc = WATER[p.used];
        c.oval(4, 5, W - 5, fy - 6, wc);
        c.set(6, 8, L(wc));
        c.set(7, 7, L(wc));
        if (p.used === 'foam') for (let y = 6; y < fy - 6; y += 2) for (let x = 5; x < W - 5; x += 2) if ((x + y) % 4 === 0) c.set(x, y, hex('#f0eee4'));
        if (p.used === 'ice') for (let y = 7; y < fy - 7; y += 3) c.row(y, 6, W - 7, hex('#e0eaee'));
      }
      if (p.x) p.x(c, p, 's', u, {});
    };
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.sh, top: H.propsH(p.on), f: long, s: end };
  }

  function shower(p0) {
    const p = { w: 18, h: 44, sw: 14, shower: 'curtain', used: 'run', ...p0 };
    const tile = asMat(p.tile || H.M('#a8b4ac', 'gingham', '#bcc8c0', '#8a9890')),
      frame = asMat(p.frame || H.M('#a9adb4')),
      pipe = H.col(p.pipe || '#8b8e98'),
      cur = asMat(p.curtain || H.M('#8aa0a8', 'stripe', '#b8c8c8'));
    const view = (c, u, W, isSide) => {
      const fy = p.h - 2,
        S = p.seed + (isSide ? 9 : 0);
      /* the tray */
      c.rect(1, fy - 2, W - 2, fy, asMat(p.tray || H.M('#c8c4b4')).c);
      c.row(fy - 2, 1, W - 2, L(asMat(p.tray || H.M('#c8c4b4')).c));
      if (p.shower === 'stall' || p.shower === 'tiled') {
        /* walls and a door */
        const wallM = p.shower === 'stall' ? asMat(p.wall || H.M('#8a7a5a', 'vplank')) : tile;
        slab(c, 1, 3, W - 2, fy - 3, wallM, S);
        if (!isSide) {
          if (u) {
            H.hollow(c, 3, 5, W - 4, fy - 3, wallM.c);
            fill(c, 3, 5, W - 4, fy - 3, tile, S + 1);
            c.col(3, 5, fy - 3, mix(tile.c, 0.6));
            run(c, 5, W - 5, 9, fy - 4);
            c.rect(W - 4, 5, W - 1, fy - 3, wallM.c); // the door swung open
          } else {
            H.raised(c, 3, 5, W - 4, fy - 3, wallM, S + 2);
            c.set(W - 6, (fy >> 1) + 2, hex('#9a7a34'));
            if (p.shower === 'stall') c.rect(3, 5, W - 4, 6, mix(wallM.c, 0.6));
          }
        }
        c.rect(0, 2, W - 1, 3, D(wallM.c));
      } else {
        /* the wall behind, the pipe and rose, a curtain or a glass screen */
        if (!isSide) fill(c, 2, 4, W - 3, fy - 3, tile, S);
        else fill(c, 1, 4, 3, fy - 3, tile, S);
        const rx = isSide ? 3 : W >> 1;
        c.col(rx, 2, 5, pipe);
        c.rect(rx - 1, 6, rx + 1, 6, pipe);
        if (u && p.used === 'run') run(c, rx - 2, rx + 2, 7, fy - 3);
        if (u && p.used === 'blood') {
          run(c, rx - 2, rx + 2, 7, fy - 3);
          for (let x = rx - 2; x <= rx + 2; x += 2) c.set(x, fy - 3, C.blood);
          c.row(fy - 2, rx - 3, rx + 3, hex('#6a1a1a'));
        }
        if (p.shower === 'curtain') {
          c.row(2, 1, W - 2, frame.c);
          const x1 = u ? W - 2 : Math.round(W * 0.45);
          fill(c, isSide ? 4 : 1, 3, isSide ? W - 2 : x1, fy - 4, cur, S + 3);
          for (let x = (isSide ? 4 : 1) + 1; x < (isSide ? W - 2 : x1); x += 2) c.col(x, 4, fy - 4, D(cur.c));
          for (let x = isSide ? 4 : 1; x <= (isSide ? W - 2 : x1); x += 2) c.set(x, 2, L(frame.c));
          if (u && p.silhouette) {
            const cx = W >> 1;
            c.oval(cx - 2, 9, cx + 2, 13, mix(cur.c, 0.55));
            c.rect(cx - 3, 14, cx + 3, fy - 10, mix(cur.c, 0.55));
          }
        } else if (p.shower === 'glass') {
          for (const [x0, x1] of isSide ? [[3, W - 2]] : [[1, W - 2]]) {
            c.frame(x0, 2, x1, fy - 3, frame.c);
            frost(c, x0 + 1, 3, x1 - 1, fy - 4, u, S);
          }
        }
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { fy });
    };
    /** Frosted glass: a pale even tint over the tiles behind it and a few slanting streaks of light; steamed up
     *  (used), whiter, with drops running down it. Tinted pixel by pixel at the finer grain, so no pattern shows. */
    function frost(c, x0, y0, x1, y1, u, S) {
      const R = c.hi ? c.R : 1,
        get = c.hi ? (x, y) => c.pget(x, y) : (x, y) => c.get(x, y),
        set = c.hi ? (x, y, v) => c.pset(x, y, v) : (x, y, v) => c.set(x, y, v),
        ice = hex(u ? '#dce6e8' : '#bcd0d4'),
        X0 = x0 * R,
        Y0 = y0 * R,
        X1 = (x1 + 1) * R - 1,
        Y1 = (y1 + 1) * R - 1;
      /* what stands behind frosted glass shows only as soft shapes (a box blur) under a pale even tint */
      const gw = X1 - X0 + 1,
        gh = Y1 - Y0 + 1,
        rad = 2 * R,
        src = [];
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) src.push(get(x, y) || ice);
      for (let y = 0; y < gh; y++)
        for (let x = 0; x < gw; x++) {
          const sum = [0, 0, 0];
          let n = 0;
          for (let j = Math.max(0, y - rad); j <= Math.min(gh - 1, y + rad); j++)
            for (let i = Math.max(0, x - rad); i <= Math.min(gw - 1, x + rad); i++) {
              const v = src[j * gw + i];
              sum[0] += v[0];
              sum[1] += v[1];
              sum[2] += v[2];
              n++;
            }
          set(X0 + x, Y0 + y, blend(sum.map((v) => v / n), ice, u ? 0.75 : 0.6));
        }
      const shine = hex('#f2f8f8');
      for (const [fx, fy0, len] of [
        [0.15, 0.3, 0.35],
        [0.4, 0.22, 0.2],
        [0.5, 0.7, 0.3],
      ]) {
        const sx = X0 + Math.round(fx * (X1 - X0)),
          sy = Y0 + Math.round(fy0 * (Y1 - Y0)),
          n = Math.round(len * (X1 - X0));
        for (let i = 0; i < n; i++) if (sx + i <= X1 && sy - i >= Y0) set(sx + i, sy - i, blend(get(sx + i, sy - i), shine, 0.55));
      }
      if (u)
        for (let k = 0; k < 4; k++) {
          const px = X0 + 1 + (((k * 7 + S) % 11) * (X1 - X0 - 2)) / 11,
            py0 = Y0 + Math.round((Y1 - Y0) * (0.25 + (k % 3) * 0.17));
          for (let py = py0; py < Math.min(Y1, py0 + Math.round((Y1 - Y0) * 0.22)); py++) set(Math.round(px), py, blend(get(Math.round(px), py), hex('#8aa8b0'), 0.5));
        }
    }
    function run(c, x0, x1, y0, y1) {
      for (let x = x0; x <= x1; x += 2) for (let y = y0 + (x % 4 === 0 ? 1 : 0); y <= y1; y += 3) c.set(x, y, hex('#9ec0cc'));
    }
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true) };
  }

  function mirror(p0) {
    const p = { w: 16, h: 38, sw: 9, mirror: 'cheval', used: 'cracked', ...p0 };
    const F = asMat(p.frame || p.wood || H.M('#5e2f24', 'grain'));
    const glass = (c, x0, y0, x1, y1, u, oval) => {
      const g = mix(GLASSL, 0.78);
      if (oval) c.oval(x0, y0, x1, y1, g);
      else c.rect(x0, y0, x1, y1, g);
      for (let d = 0; d < Math.min(x1 - x0, y1 - y0) - 2; d++) if (d % 4 < 2 && c.get(x0 + 1 + d, y1 - 2 - d)) c.set(x0 + 1 + d, y1 - 2 - d, GLASSL);
      c.col(x1, y0 + 1, y1 - 1, mix(GLASSL, 0.6));
      if (!u) return;
      const cx = (x0 + x1) >> 1;
      if (p.used === 'cracked') {
        const D2 = hex('#1c1a20');
        c.line(cx, (y0 + y1) >> 1, x0 + 1, y0 + 3, D2);
        c.line(cx, (y0 + y1) >> 1, x1 - 1, y0 + 6, D2);
        c.line(cx, (y0 + y1) >> 1, x0 + 2, y1 - 2, D2);
        c.line(cx, (y0 + y1) >> 1, x1 - 2, y1 - 4, D2);
      } else if (p.used === 'fog') {
        for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if ((x + y) % 2 && c.get(x, y)) c.set(x, y, hex('#c8d0d0'));
        if (p.writing) for (let x = x0 + 2; x < x1 - 1; x += 2) c.set(x, (y0 + y1) >> 1, H.col(p.writing));
      } else if (p.used === 'figure') {
        /* somebody behind you, in the glass only */
        const fc = hex('#2a2a30');
        c.oval(cx - 2, y0 + 4, cx + 1, y0 + 8, fc);
        c.rect(cx - 3, y0 + 9, cx + 2, y1 - 3, fc);
        c.set(cx - 1, y0 + 6, hex('#c8c0a8'));
      }
    };
    const front = (c, u) => {
      const W = p.w,
        fy = p.h - 2,
        k = F.c;
      if (p.mirror === 'lean') {
        c.rect(1, 1, W - 2, fy, k);
        c.row(1, 1, W - 2, L(k));
        glass(c, 3, 3, W - 4, fy - 2, u && p.used !== 'sheet');
      } else if (p.mirror === 'trifold') {
        const third = Math.floor((W - 2) / 3);
        for (let i = 0; i < 3; i++) {
          const x0 = 1 + i * third,
            x1 = x0 + third - 1;
          c.rect(x0, i === 1 ? 1 : 3, x1, fy - 3, k);
          glass(c, x0 + 1, (i === 1 ? 1 : 3) + 1, x1 - 1, fy - 5, u && p.used !== 'sheet' && i === 1);
        }
        H.legs(c, [2, W - 3], fy - 2, fy, 'block', F, 1);
      } else {
        /* cheval: the glass hung between two uprights on splayed feet */
        const oval = p.mirror === 'oval';
        c.col(1, 4, fy - 1, k);
        c.col(W - 2, 4, fy - 1, k);
        c.set(1, 3, L(k));
        c.set(W - 2, 3, L(k));
        c.row(fy, 0, 3, k);
        c.row(fy, W - 4, W - 1, k);
        if (oval) c.oval(2, 2, W - 3, fy - 5, k);
        else c.rect(2, 2, W - 3, fy - 5, k);
        glass(c, 3, 3, W - 4, fy - 6, u && p.used !== 'sheet', oval);
        c.set(1, (fy >> 1) - 2, hex('#9a7a34'));
        c.set(W - 2, (fy >> 1) - 2, hex('#9a7a34'));
      }
      if (u && p.used === 'sheet') {
        const sm = asMat(H.M('#cfc8b4'));
        fill(c, 1, 1, W - 2, fy - 2, sm, p.seed);
        for (let x = 3; x < W - 2; x += 3) c.col(x, 3, fy - 2, D(sm.c));
      }
      if (p.x) p.x(c, p, 'f', u, { fy });
    };
    const side = (c, u) => {
      const W = p.sw,
        fy = p.h - 2,
        k = F.c;
      if (p.mirror === 'lean') {
        c.line(2, 1, 5, fy, k);
        c.line(3, 1, 6, fy, D(k));
      } else {
        c.col(W >> 1, 3, fy - 1, k);
        c.row(fy, 1, W - 2, k);
        c.line((W >> 1) - 2, 2, (W >> 1) + 1, fy - 5, D(k));
        c.line((W >> 1) - 1, 2, (W >> 1) + 2, fy - 5, k);
        if (p.mirror === 'trifold') c.rect(1, 3, W - 2, fy - 3, k);
      }
      if (u && p.used === 'sheet') c.rect(1, 1, W - 2, fy - 2, hex('#cfc8b4'));
      if (p.x) p.x(c, p, 's', u, { fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: front, s: side };
  }

  return { tub, shower, mirror };
};
