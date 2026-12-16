/*
 * The smaller fixtures: coat racks, umbrella stands, floor lamps, ceiling fans, space heaters, window air
 * conditioners, porch swings, patio umbrellas, and a tree-stump seat.
 */
module.exports = (kit, H) => {
  const { C, hex, mix, blend, rnd } = kit;
  const { D, L, fill, slab, asMat, legs } = H;
  const COATS = ['#4a4a3a', '#6a3a2a', '#3a4a5a', '#7a6a4a', '#2e2c30', '#5a4a6a'].map(hex);

  /** A coat hanging from a hook at x, y: shoulders, a long body, a sleeve. */
  function coat(c, x, y, len, col, seed) {
    const m = asMat(col);
    c.rect(x - 2, y + 1, x + 2, y + len, m.c);
    c.row(y + 1, x - 1, x + 1, L(m.c));
    c.col(x - 2, y + 2, y + len, L(m.c));
    c.col(x, y + 3, y + len, D(m.c));
    c.set(x, y, m.c);
    if (seed % 2) c.rect(x + 2, y + len, x + 2, y + len, null);
  }

  function coatrack(p0) {
    const p = { w: 14, h: 38, sw: 14, rack: 'pole', used: 'coats', ...p0 };
    const k = asMat(p.wood || p.frame || C.woodDark).c;
    const view = (c, u, W, isSide) => {
      const fy = p.h - 2,
        S = p.seed + (isSide ? 3 : 0),
        cols = (p.coats || COATS.slice(S % 3, (S % 3) + 3)).map(H.col);
      switch (p.rack) {
        case 'wall':
        case 'antler':
        case 'pegs': {
          /* a board on the wall with hooks or antlers; a shelf above */
          const by = 4;
          if (!isSide) {
            slab(c, 1, by, W - 2, by + 3, asMat(p.wood || C.wood), S);
            if (p.shelf !== false) {
              c.rect(0, 1, W - 1, 2, k);
              c.row(1, 0, W - 1, L(k));
            }
            for (let x = 4; x < W - 3; x += 5) {
              if (p.rack === 'antler') {
                c.line(x, by + 2, x - 1, by - 2, hex('#a89474'));
                c.set(x + 1, by - 1, hex('#a89474'));
              } else {
                c.set(x, by + 4, hex('#8b8e98'));
                c.set(x, by + 5, hex('#8b8e98'));
              }
            }
            if (u) for (let x = 4, i = 0; x < W - 3; x += 10, i++) coat(c, x, by + 5, 13, cols[i % cols.length], S + i);
            if (p.on) H.props(c, p.on, 2, W - 3, 0, u);
          } else {
            c.rect(1, by, 2, by + 3, k);
            c.rect(1, 1, 5, 2, k);
            c.set(3, by + 4, hex('#8b8e98'));
            if (u) coat(c, 4, by + 5, 13, cols[0], S);
          }
          return;
        }
        case 'pipe': {
          /* a garment rail of pipe on feet, hangers along it */
          const m = asMat(p.frame || H.M('#6a6a70')).c;
          c.col(1, 3, fy, m);
          c.col(W - 2, 3, fy, m);
          c.row(3, 1, W - 2, m);
          c.row(fy, 0, 3, m);
          c.row(fy, W - 4, W - 1, m);
          const n = u ? Math.floor((W - 4) / 3) : 2;
          for (let i = 0; i < n; i++) {
            const x = 3 + i * 3;
            if (u) coat(c, x, 4, 16 + (i % 3) * 2, cols[i % cols.length], S + i);
            else c.set(x, 4, hex('#8b8e98'));
          }
          return;
        }
        default: {
          /* a pole on a tripod with hooks curling out at the top */
          const m = W >> 1;
          c.rect(m - 1, 2, m, fy - 2, k);
          c.col(m - 1, 2, fy - 2, L(k));
          c.set(m - 1, 1, L(k));
          c.line(m - 1, fy - 2, 1, fy, k);
          c.line(m, fy - 2, W - 2, fy, D(k));
          c.col(m, fy - 2, fy, k);
          for (const [dx, dy] of [[-3, 4], [2, 4], [-3, 8], [2, 8]]) {
            const x = m + dx,
              y = dy;
            c.row(y, Math.min(x, m - 1), Math.max(x, m), k);
            c.set(x + (dx < 0 ? 0 : 1), y - 1, k);
          }
          if (u) {
            coat(c, m - 4, 5, 15, cols[0], S);
            coat(c, m + 3, 5, 12, cols[1], S + 1);
            H.prop(c, 'hat', m - 3, 3, false);
          }
          if (p.hang && !u) H.props(c, p.hang, m - 3, m + 3, 8, false);
        }
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { fy });
    };
    const room = p.rack === 'pole' ? 0 : 0;
    return { w: p.w, h: p.h, sw: p.rack === 'pole' ? p.sw : 7, sh: p.h, top: room, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.rack === 'pole' ? p.sw : 7, true), solid: p.rack === 'pole' || p.rack === 'pipe' };
  }

  const FAN = {
    paddles: ['#c8a46a', '#8a5a3a', '#a8423a'],
    bats: ['#c8a46a', '#5a3a26', '#2e2e34'],
    prods: ['#2e2e34', '#b8902a', '#3a4a5a'],
    handles: ['#d0b07a', '#b8925a', '#c8a46a'],
  };
  function umbrellastand(p0) {
    const p = { w: 10, h: 20, sw: 10, stand: 'crock', holds: 'umbrellas', used: 'out', ...p0 };
    const B = asMat(p.body || H.M('#6a5a48'));
    const view = (c, u, W, isSide) => {
      const fy = p.h - 2,
        top = fy - (p.tall || 10),
        S = p.seed + (isSide ? 5 : 0);
      /* what stands in it, sticking out of the top */
      const what = p.holds,
        r = rnd(S);
      const items = u && p.used === 'out' ? 2 : 3,
        fan = what === 'paddles' || what === 'bats' || what === 'prods' || what === 'handles';
      for (let i = 0; i < items; i++) {
        const x = 2 + i * Math.max(2, Math.floor((W - 4) / items)) + 1,
          ht = 5 + Math.floor(r() * 5);
        if (fan) {
          /* paddles blade up, bats barrel up, prods and axe handles tip up, leaning apart in a fan so each one
             shows, in different woods */
          const xb = Math.round(2 + ((i + 0.5) * (W - 4)) / items),
            xt = items > 1 ? Math.round(1 + (i * (W - 4)) / (items - 1)) : xb,
            yt = top - [6, 9, 7][i] - (ht % 2),
            k = hex(FAN[what][(S + i) % 3]);
          c.line(xb, top, xt, yt + 3, k);
          if (what === 'paddles') {
            c.rect(xt, yt - 1, xt + 1, yt + 3, k); // the blade
            c.col(xt, yt - 1, yt + 3, L(k));
            c.set(xt + 1, yt + 3, D(k));
          } else if (what === 'bats') {
            c.rect(xt, yt, xt + 1, yt + 3, k); // the barrel, thick at the top
            c.row(yt, xt, xt + 1, L(k));
            c.set(xt + 1, yt + 3, D(k));
          } else if (what === 'prods') {
            const tip = hex('#a8acb4'); // a long rod ending in two steel prongs
            c.col(xt, yt + 1, yt + 3, k);
            c.row(yt, xt - 1, xt + 1, tip);
            c.set(xt - 1, yt - 1, tip);
            c.set(xt + 1, yt - 1, tip);
          } else {
            c.col(xt, yt, yt + 3, k); // a bare handle, its end swelling out
            c.set(xt + (xt < W >> 1 ? -1 : 1), yt, D(k));
            if (i === 1) {
              const ir = hex('#5a5c64'); // one still wears its head
              c.rect(xt - 2, yt, xt + 1, yt + 1, ir);
              c.row(yt, xt - 2, xt + 1, L(ir));
            }
          }
          continue;
        }
        const col = what === 'umbrellas' ? COATS[(S + i) % COATS.length] : what === 'rods' ? hex('#6a5a3a') : what === 'poles' ? hex('#8b8e98') : hex('#4a3424');
        c.col(x, top - ht, top, col);
        if (what === 'umbrellas') {
          c.rect(x - 1, top - ht + 2, x + 1, top, col);
          c.set(x, top - ht - 1, hex('#5a3a26'));
          c.set(x + 1, top - ht - 1, hex('#5a3a26'));
        } else if (what === 'canes') {
          c.set(x + 1, top - ht, col);
          c.set(x + 2, top - ht + 1, col);
        } else if (what === 'rods') c.line(x, top - ht, x + 2, top - ht - 4, col);
      }
      /* the stand */
      switch (p.stand) {
        case 'iron': {
          const m = asMat(p.body || H.M('#3a3a42')).c;
          c.frame(1, top, W - 2, fy - 1, m);
          for (let y = top + 2; y < fy - 1; y += 3) c.row(y, 2, W - 3, m);
          c.rect(1, fy - 1, W - 2, fy, hex('#4a4a55'));
          break;
        }
        case 'bucket':
          c.poly([[1, top], [W - 2, top], [W - 3, fy], [2, fy]], B.c);
          fill(c, 2, top + 1, W - 3, fy - 1, B, S);
          c.row(top, 1, W - 2, L(B.c));
          c.row(top + 3, 2, W - 3, D(B.c));
          c.row(fy - 3, 2, W - 3, D(B.c));
          break;
        default:
          slab(c, 1, top, W - 2, fy, B, S);
          c.row(top, 1, W - 2, L(B.c));
          c.row(top + 1, 2, W - 3, mix(B.c, 0.45));
          if (p.band) {
            c.row(top + 4, 1, W - 2, H.col(p.band));
            c.row(fy - 3, 1, W - 2, H.col(p.band));
          }
      }
      if (u && p.used === 'out' && !isSide && fan) {
        /* one taken out and left lying on the floor beside it */
        const k = hex({ paddles: '#a8423a', bats: '#c8a46a', prods: '#b8902a', handles: '#d0b07a' }[what]);
        c.row(fy, W - 2, W + 4, k);
        c.rect(W + 4, fy - 1, W + 8, fy, k);
        c.row(fy - 1, W + 4, W + 8, L(k));
      } else if (u && p.used === 'out' && !isSide) {
        /* one pulled out and left open beside it, dripping */
        const col = COATS[S % COATS.length];
        c.poly([[W - 2, fy - 4], [W + 4, fy - 10], [W + 8, fy - 3]], col);
        c.line(W - 1, fy - 4, W + 7, fy - 3, D(col));
        c.set(W + 1, fy, hex('#6a8a98'));
        c.set(W + 4, fy, hex('#6a8a98'));
      }
      if (u && p.used === 'tipped' && !isSide) c.row(fy, 0, W + 6, B.c);
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { fy, top });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: 0, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true), u: p.used === 'out' ? [0, 0, 9] : null };
  }

  function floorlamp(p0) {
    const p = { w: 12, h: 38, lamp: 'shade', used: 'lit', ...p0 };
    const k = asMat(p.metal || p.wood || H.M('#9a7a34')).c,
      shade = asMat(p.shade || H.M('#b8a982')),
      lit = H.col(p.litC || '#e2cf7a');
    const view = (c, u, W) => {
      const fy = p.h - 2,
        on = u && p.used === 'lit',
        m = W >> 1;
      switch (p.lamp) {
        case 'torch': {
          c.col(m, 6, fy - 1, k);
          c.row(fy, m - 3, m + 3, k);
          c.row(fy - 1, m - 2, m + 2, k);
          c.poly([[m - 4, 2], [m + 4, 2], [m + 2, 5], [m - 2, 5]], shade.c);
          c.row(2, m - 4, m + 4, on ? lit : L(shade.c));
          if (on) c.row(1, m - 3, m + 3, blend(lit, C.white, 0.4));
          break;
        }
        case 'tripod': {
          c.line(m, 10, m - 4, fy, k);
          c.line(m, 10, m + 4, fy, D(k));
          c.col(m, 10, fy, k);
          fill(c, m - 4, 2, m + 4, 9, on ? H.M(lit) : shade, p.seed);
          c.row(2, m - 3, m + 3, L(on ? lit : shade.c));
          break;
        }
        case 'arc': {
          const ax = W - 3;
          c.row(fy, 1, 5, k);
          c.rect(1, fy - 1, 5, fy - 1, k);
          c.col(3, 6, fy - 2, k);
          for (let x = 3; x <= ax; x++) {
            const t = (x - 3) / (ax - 3);
            c.set(x, 6 - Math.round(Math.sin(t * Math.PI) * 4), k);
          }
          c.oval(ax - 3, 6, ax + 2, 10, shade.c);
          c.row(10, ax - 3, ax + 2, on ? lit : D(shade.c));
          if (on) c.set(ax - 1, 11, lit);
          break;
        }
        case 'gooseneck':
        case 'pharmacy':
        case 'work': {
          c.col(m, 8, fy - 1, k);
          c.row(fy, m - 3, m + 3, k);
          if (p.lamp === 'work') {
            c.line(m - 3, fy, m, fy - 5, k);
            c.line(m + 3, fy, m, fy - 5, k);
          }
          c.line(m, 8, m + 3, 5, k);
          const sx = m + 3;
          c.rect(sx - 1, 3, sx + 3, 6, p.lamp === 'work' ? hex('#3a3a42') : shade.c);
          if (p.lamp === 'work') for (let x = sx - 1; x <= sx + 3; x += 2) c.col(x, 3, 6, hex('#8b8e98'));
          c.row(6, sx, sx + 2, on ? lit : mix(shade.c, 0.6));
          if (on) c.row(7, sx, sx + 2, blend(lit, C.white, 0.3));
          break;
        }
        case 'lantern': {
          /* a lantern hung from a shepherd's crook */
          c.col(2, 2, fy, k);
          c.row(2, 2, W - 4, k);
          c.col(W - 4, 2, 4, k);
          c.row(fy, 0, 4, k);
          H.prop(c, p.lanternProp || 'lantern', W - 5, 9, on);
          break;
        }
        case 'paper': {
          c.col(m, 2, fy, k);
          c.row(fy, m - 3, m + 3, k);
          c.oval(m - 4, 3, m + 4, 15, on ? lit : shade.c);
          for (let y = 5; y < 15; y += 2) c.row(y, m - 3, m + 3, D(on ? lit : shade.c));
          break;
        }
        case 'tree': {
          c.col(m, 4, fy - 1, k);
          c.row(fy, m - 3, m + 3, k);
          for (const [x, y] of [[m - 4, 3], [m + 2, 6], [m - 4, 11]]) {
            c.line(m, y + 3, x + 1, y + 3, k);
            c.rect(x, y, x + 2, y + 2, on ? lit : shade.c);
          }
          break;
        }
        default: {
          /* a classic standard lamp: a pole, a base, a drum or cone shade */
          c.col(m, 9, fy - 1, k);
          c.col(m - 1, 9, fy - 1, L(k));
          c.row(fy, m - 3, m + 2, k);
          c.row(fy - 1, m - 2, m + 1, k);
          if (p.turned) for (let y = 14; y < fy - 2; y += 6) c.row(y, m - 2, m + 1, k);
          c.poly([[m - 3, 2], [m + 2, 2], [m + 4, 9], [m - 5, 9]], on ? lit : shade.c);
          c.row(2, m - 3, m + 2, L(on ? lit : shade.c));
          c.row(9, m - 5, m + 4, on ? blend(lit, C.white, 0.3) : D(shade.c));
          if (p.fringe) for (let x = m - 5; x <= m + 4; x += 2) c.set(x, 10, H.col(p.fringe));
          if (p.tilt && u) c.line(m - 5, 9, m + 4, 7, D(shade.c));
        }
      }
      if (p.x) p.x(c, p, 'f', u, { fy });
    };
    return { w: p.w, h: p.h, sw: p.sw || p.w, sh: p.h, f: (c, u) => view(c, u, p.w), s: (c, u) => view(c, u, p.sw || p.w), solid: false };
  }

  function ceilingfan(p0) {
    const p = { w: 32, h: 14, sw: 32, used: 'spin', light: true, ...p0 };
    const k = asMat(p.metal || H.M('#9a7a34')).c,
      blade = asMat(p.blade || p.wood || H.M('#6b4630', 'grain'));
    const view = (c, u, W, isSide) => {
      const m = W >> 1,
        hy = 5;
      c.col(m, 1, hy - 2, k); // the down-rod
      c.rect(m - 1, 1, m + 1, 1, k);
      c.oval(m - 3, hy - 2, m + 3, hy + 1, k); // the motor
      c.row(hy - 2, m - 2, m + 2, L(k));
      if (u && p.used === 'spin') {
        for (let x = 1; x < W - 1; x++) if ((x + (isSide ? 1 : 0)) % 2 === 0 && Math.abs(x - m) > 3) c.set(x, hy, mix(blade.c, 1.1));
        H.motion(c, [[2, hy - 1, 6, hy - 1], [W - 7, hy + 1, W - 3, hy + 1]], hex('#8a8a82'));
      } else {
        const reach = isSide ? Math.round(W * 0.3) : m - 1;
        c.rect(m - reach, hy, m - 4, hy + 1, blade.c);
        c.rect(m + 4, hy, m + reach, hy + 1, blade.c);
        c.row(hy, m - reach, m - 4, L(blade.c));
        c.row(hy, m + 4, m + reach, L(blade.c));
        if (isSide) c.rect(m - 1, hy + 2, m + 1, hy + 2, blade.c);
      }
      if (p.light) {
        const glassC = u ? hex('#e2cf7a') : hex('#c8bea3');
        c.oval(m - 2, hy + 2, m + 2, hy + 5, glassC);
        c.row(hy + 2, m - 2, m + 2, k);
      }
      if (p.chain) {
        c.col(m + 3, hy + 2, hy + 6, k);
        c.set(m + 3, hy + 7, hex('#9a7a34'));
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { hy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true), solid: false };
  }

  function heater(p0) {
    const p = { w: 14, h: 16, sw: 10, heater: 'bar', used: 'on', ...p0 };
    const B = asMat(p.body || H.M('#8b8e98')),
      HOT = hex('#d9602b'),
      HOT2 = hex('#e9a64a');
    const view = (c, u, W, isSide) => {
      const fy = p.h - 2,
        on = u && p.used === 'on',
        S = p.seed + (isSide ? 2 : 0);
      switch (p.heater) {
        case 'oil': {
          /* an oil-filled radiator: fins on casters */
          const n = isSide ? 1 : Math.floor((W - 2) / 2);
          for (let i = 0; i < (isSide ? W - 2 : n); i++) {
            const x = isSide ? 1 + i : 1 + i * 2;
            c.col(x, 3, fy - 2, B.c);
            if (!isSide) c.set(x, 3, L(B.c));
          }
          if (isSide) slab(c, 1, 3, W - 2, fy - 2, B, S);
          c.row(fy - 1, 1, W - 2, mix(B.c, 0.5));
          c.set(2, fy, hex('#2a2830'));
          c.set(W - 3, fy, hex('#2a2830'));
          c.set(W - 2, 4, on ? hex('#d2392c') : hex('#5a2a2a'));
          if (on) for (let x = 2; x < W - 2; x += 3) c.set(x, 2, hex('#c8b8a0'));
          break;
        }
        case 'kerosene': {
          /* a round heater: a drum with a window onto the wick */
          const m = W >> 1;
          c.oval(1, 2, W - 2, 5, B.c);
          slab(c, 1, 4, W - 2, fy - 1, B, S);
          c.row(fy, 2, W - 3, mix(B.c, 0.5));
          c.rect(m - 3, 3, m + 2, 3, hex('#3a3a42'));
          for (let x = 2; x < W - 2; x += 2) c.col(x, 5, 8, mix(B.c, 0.7));
          c.rect(m - 2, fy - 7, m + 1, fy - 3, on ? HOT : hex('#3a2a26'));
          if (on) c.row(fy - 7, m - 2, m + 1, HOT2);
          c.set(W - 3, fy - 3, hex('#9a7a34'));
          break;
        }
        case 'gas': {
          slab(c, 1, 2, W - 2, fy, B, S);
          c.rect(3, 4, W - 4, fy - 4, hex('#3a3030'));
          for (let x = 4; x < W - 4; x += 2) c.col(x, 5, fy - 5, on ? (x % 4 ? HOT : HOT2) : hex('#c8b8a8'));
          c.row(fy - 2, 3, 6, hex('#8b8e98'));
          break;
        }
        case 'fan': {
          slab(c, 1, 3, W - 2, fy - 1, B, S);
          c.row(fy, 2, W - 3, mix(B.c, 0.5));
          for (let y = 5; y < fy - 3; y += 2) c.row(y, 3, W - 4, on ? HOT : mix(B.c, 0.5));
          c.set(W - 3, 4, on ? hex('#d2392c') : hex('#5a2a2a'));
          break;
        }
        case 'dish': {
          const m = W >> 1;
          c.col(m, 10, fy - 1, B.c);
          c.row(fy, m - 3, m + 3, B.c);
          c.oval(1, 1, W - 2, 11, mix(B.c, 1.15));
          c.oval(3, 3, W - 4, 9, mix(B.c, 0.85));
          c.oval(m - 1, 5, m + 1, 7, on ? HOT2 : hex('#6a4a3a'));
          if (on) {
            c.set(m - 2, 6, HOT);
            c.set(m + 2, 6, HOT);
          }
          break;
        }
        case 'stove': {
          /* a small cast-iron stove on legs, its pipe going up */
          const m = W >> 1,
            I = asMat(p.body || H.M('#2e2e38'));
          c.rect(m - 1, 1, m, 4, I.c);
          c.oval(2, 4, W - 3, fy - 2, I.c);
          c.row(5, 4, W - 5, L(I.c));
          legs(c, [3, W - 4], fy - 1, fy, 'block', I, 1);
          c.rect(m - 2, fy - 7, m + 1, fy - 4, on ? HOT : mix(I.c, 0.6));
          if (on) {
            c.row(fy - 7, m - 2, m + 1, HOT2);
            c.set(m, fy - 6, hex('#f0d890'));
          }
          break;
        }
        default: {
          /* the electric bar fire: a chrome reflector and its bars on a stand */
          slab(c, 1, 2, W - 2, fy - 3, B, S);
          c.rect(2, 3, W - 3, fy - 4, mix(B.c, 1.2));
          for (const y of [5, 8, 11].filter((y) => y < fy - 4)) {
            c.row(y, 2, W - 3, on ? HOT : hex('#c8b8a8'));
            if (on) c.row(y - 1, 3, W - 4, blend(HOT2, B.c, 0.5));
          }
          c.rect(2, fy - 2, W - 3, fy, mix(B.c, 0.6));
          c.set(W - 4, fy - 1, hex('#d2392c'));
        }
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true), solid: p.heater === 'stove' };
  }

  function windowac(p0) {
    const p = { w: 22, h: 24, sw: 12, used: 'on', ...p0 };
    const B = asMat(p.body || H.M('#b9ad92')),
      frame = asMat(p.frame || H.M('#c8c0aa')),
      glass = hex('#3f5a62');
    const front = (c, u) => {
      const W = p.w,
        fy = p.h - 2,
        uy = fy - 12;
      if (p.window !== false) {
        /* the window it sits in: frame, the sash pulled down onto the unit, glass above */
        c.rect(1, 1, W - 2, fy, frame.c);
        c.row(1, 1, W - 2, L(frame.c));
        c.rect(3, 3, W - 4, uy - 3, glass);
        c.line(4, uy - 5, 8, 4, hex('#6f8a92'));
        c.row(uy - 2, 2, W - 3, frame.c);
        c.row(fy, 0, W - 1, frame.c);
      }
      /* the unit */
      slab(c, 2, uy - 1, W - 3, fy - 2, B, p.seed);
      c.rect(3, uy + 1, W - 9, fy - 4, mix(B.c, 0.8));
      for (let y = uy + 1; y <= fy - 4; y += 2) c.row(y, 3, W - 9, mix(B.c, 0.55)); // the louvres
      c.rect(W - 8, uy + 1, W - 4, fy - 4, mix(B.c, 0.9));
      H.dial(c, W - 7, uy + 2, C.steel);
      H.dial(c, W - 7, uy + 5, C.steel);
      c.set(W - 5, uy + 2, u ? hex('#5fb86a') : hex('#3a5a3a'));
      if (p.vents === 'side') c.col(W - 3, uy, fy - 3, mix(B.c, 0.5));
      if (u && p.used === 'on') {
        for (let y = uy + 2; y <= fy - 4; y += 2) c.row(y, 4, W - 10, hex('#a8c4cc'));
        c.set(5, fy - 1, hex('#6a8a98')); // a drip
      }
      if (u && p.used === 'broken') {
        c.line(3, uy + 1, W - 9, fy - 4, hex('#1c1a20'));
        c.set(W - 8, fy - 1, hex('#2a2830'));
      }
      if (p.x) p.x(c, p, 'f', u, { uy, fy });
    };
    const side = (c, u) => {
      const W = p.sw,
        fy = p.h - 2,
        uy = fy - 12;
      if (p.window !== false) {
        c.rect((W >> 1) - 1, 1, W >> 1, fy, frame.c);
        c.row(fy, 0, W - 1, frame.c);
      }
      slab(c, 1, uy - 1, W - 2, fy - 2, B, p.seed + 1);
      for (let x = 3; x < W - 2; x += 2) c.col(x, uy + 1, fy - 4, mix(B.c, 0.6));
      if (u && p.used === 'on') c.set(W - 2, fy - 1, hex('#6a8a98'));
      if (p.x) p.x(c, p, 's', u, { uy, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: front, s: side };
  }

  function porchswing(p0) {
    const p = { w: 28, h: 24, sw: 12, swing: 'slat', used: 'swing', ...p0 };
    const k = asMat(p.wood || C.wood),
      chainC = H.col(p.chain || '#6a6a70'),
      F = asMat(p.fab || null);
    const seat = (c, W, isSide, y0) => {
      const fy = y0 + 10;
      if (!isSide) {
        if (p.swing === 'wicker') {
          fill(c, 2, y0, W - 3, fy, asMat(p.wood || H.M('#b09a6a', 'wicker')), p.seed);
          c.row(y0, 2, W - 3, L(k.c));
        } else {
          for (let y = y0; y < fy - 3; y += 2) {
            c.row(y, 2, W - 3, k.c);
            if (y === y0) c.row(y, 2, W - 3, L(k.c));
          }
          c.rect(2, fy - 3, W - 3, fy - 2, k.c);
          c.row(fy - 3, 2, W - 3, L(k.c));
          c.rect(1, fy - 6, 2, fy - 2, k.c);
          c.rect(W - 3, fy - 6, W - 2, fy - 2, k.c);
          c.row(fy - 6, 0, 2, L(k.c));
          c.row(fy - 6, W - 3, W - 1, L(k.c));
        }
        if (p.cushion) {
          const cm = asMat(p.cushion);
          fill(c, 3, fy - 5, W - 4, fy - 3, cm, p.seed + 1);
          c.row(fy - 5, 3, W - 4, L(cm.c));
        }
        if (p.on) H.props(c, p.on, 4, W - 5, fy - 3, false);
      } else {
        c.line(2, y0, 3, fy - 2, k.c);
        c.rect(2, fy - 3, W - 3, fy - 2, k.c);
        c.row(fy - 3, 2, W - 3, L(k.c));
      }
      void F;
    };
    const view = (c, u, W, isSide) => {
      const S = p.seed,
        beam = 1,
        y0 = p.h - 12;
      if (p.swing === 'frame' || p.swing === 'glider') {
        /* an A-frame stand of its own */
        const m = asMat(p.frameM || p.wood || C.wood).c,
          fy = p.h - 2;
        c.row(beam, 1, W - 2, m);
        c.line(1, beam, 0, fy, m);
        c.line(W - 2, beam, W - 1, fy, m);
      } else for (const x of isSide ? [3] : [3, W - 4]) c.rect(x - 1, beam, x + 1, beam, hex('#6a6a70')); // the hooks in the porch ceiling
      const tilt = u && p.used === 'swing' ? 2 : 0;
      for (const x of isSide ? [3 + tilt] : [3, W - 4]) {
        for (let y = beam + 1; y < y0; y++) c.set(x + Math.round(((y - beam) / (y0 - beam)) * tilt), y, (y % 2 ? chainC : D(chainC)));
      }
      if (tilt) {
        const t = H.blank(c, W, p.h);
        seat(t, W, isSide, y0);
        c.stamp(t, tilt, 0);
        H.motion(c, [[0, y0 + 2, 0, y0 + 5]], hex('#8a8a82'));
      } else seat(c, W, isSide, y0);
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { y0 });
      void S;
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: H.propsH(p.on), f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true), u: p.used === 'swing' ? [0, 0, 2] : null, su: p.used === 'swing' ? [0, 0, 2] : null };
  }

  function parasol(p0) {
    const p = { w: 24, h: 26, sw: 10, used: 'closed', ...p0 };
    const canopy = asMat(p.canopy || H.M('#8a3a2a', 'wide', '#c8b48a')),
      pole = H.col(p.pole || '#8a6a42'),
      base = asMat(p.base || H.M('#6a6a62'));
    const open = (c, W, u) => {
      const fy = p.h - 2,
        m = W >> 1,
        top = 2,
        brim = top + 6;
      c.col(m, top, fy - 2, pole);
      c.rect(m - 3, fy - 1, m + 3, fy, base.c);
      c.row(fy - 1, m - 3, m + 3, L(base.c));
      for (let y = top; y <= brim; y++) {
        const half = Math.round(((y - top) / (brim - top)) * (W / 2 - 2)) + 1;
        c.row(y, m - half, m + half, canopy.c);
      }
      fill(c, 2, top + 1, W - 3, brim, canopy, p.seed);
      for (let y = top; y <= brim; y++) {
        const half = Math.round(((y - top) / (brim - top)) * (W / 2 - 2)) + 1;
        for (let x = 0; x < W; x++) if (Math.abs(x - m) > half) c.clear(x, y);
      }
      c.row(brim, 1, W - 2, D(canopy.c));
      for (let x = 2; x < W - 2; x += 4) c.set(x, brim + 1, canopy.c); // the scalloped edge
      c.set(m, top - 1, pole);
      if (u && p.used === 'torn') {
        c.clearRect(m + 2, top + 3, m + 5, brim);
        c.line(m + 2, brim, m + 6, brim + 3, canopy.c);
      }
      if (u && p.used === 'lights') for (let x = 2; x < W - 2; x += 3) c.set(x, brim + 2, C.glow);
    };
    const closed = (c, W) => {
      const fy = p.h - 2,
        m = W >> 1;
      c.col(m, 1, fy - 2, pole);
      c.rect(m - 3, fy - 1, m + 3, fy, base.c);
      c.poly([[m - 1, 3], [m + 1, 3], [m + 2, 13], [m - 2, 13]], canopy.c);
      c.col(m - 1, 4, 12, L(canopy.c));
      c.set(m, 14, D(canopy.c));
    };
    return {
      w: p.w,
      h: p.h,
      sw: p.sw,
      sh: p.h,
      f: (c, u) => {
        if (u && p.used === 'closed') closed(c, p.w);
        else open(c, p.w, u);
        if (p.x) p.x(c, p, 'f', u, {});
      },
      s: (c, u) => {
        if (u && p.used !== 'closed') {
          c.clearRect(0, 0, p.sw, p.h);
          closed(c, p.sw);
        } else closed(c, p.sw);
        if (p.x) p.x(c, p, 's', u, {});
      },
      solid: false,
    };
  }

  /** A sawn tree stump to sit on: rings on top, bark down the sides; used, an axe stuck in it. */
  function stump(p0) {
    const p = { w: 12, h: 10, sw: 12, used: 'axe', ...p0 };
    const bark = asMat(p.bark || H.M('#5a4030')),
      ring = H.col(p.ring || '#b0905e');
    const view = (c, u, W) => {
      const fy = p.h - 2;
      c.rect(1, 3, W - 2, fy, bark.c);
      for (let x = 2; x < W - 2; x += 2) c.col(x, 4, fy, D(bark.c));
      c.col(1, 3, fy, L(bark.c));
      c.oval(1, 1, W - 2, 4, ring);
      c.oval(3, 2, W - 4, 3, D(ring));
      c.set(W >> 1, 2, ring);
      c.row(fy, 0, 1, bark.c);
      c.row(fy, W - 2, W - 1, bark.c);
      if (u && p.used === 'axe') {
        c.line(W >> 1, 2, (W >> 1) + 5, -4, hex('#8a6a42'));
        c.rect((W >> 1) - 2, 1, (W >> 1) + 1, 3, hex('#8b8e98'));
      }
      if (u && p.used === 'blood') H.blotch(c, W >> 1, 2, 2, 1, C.blood, rnd(p.seed), 0.2);
      if (p.x) p.x(c, p, 'f', u, {});
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: p.used === 'axe' ? 6 : 0, f: (c, u) => view(c, u, p.w), s: (c, u) => view(c, u, p.sw) };
  }

  /** A wringer washer: a tub on legs with the mangle's rollers over it; used, washing going through. style: 'mangle'
   *  draws a standing box mangle instead (iron side frames, two big rollers, a flywheel with its crank). */
  function wringer(p0) {
    const p = { w: 16, h: 26, sw: 14, used: 'on', ...p0 };
    const B = asMat(p.body || H.M('#c8c4b4')),
      R = hex('#d8d0c0'),
      k = hex('#4a4a55');
    /** A wheel seen face on: rim, spokes, hub and the knob of its crank; drawn in picture pixels, a light iron rim
     *  and thin spokes over the dark between them (a gap left open would only fill with outline). */
    const flywheel = (c, cx, cy, r, turn) => {
      if (c.hi) {
        const Q = c.R,
          X = (cx + 0.5) * Q,
          Y = (cy + 0.5) * Q,
          rr = (r + 0.5) * Q,
          rim = mix(L(k), 1.15),
          deep = mix(k, 0.45);
        for (let y = Math.floor(Y - rr); y <= Math.ceil(Y + rr); y++)
          for (let x = Math.floor(X - rr); x <= Math.ceil(X + rr); x++) {
            const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
            if (d <= rr) c.pset(x, y, d > rr - Q ? (x + y < X + Y - rr * 0.6 ? L(rim) : d > rr - Q / 2 && x + y > X + Y + rr * 0.6 ? D(rim) : rim) : deep);
          }
        for (let a = 0; a < 3; a++) {
          const t = turn + (a * Math.PI) / 3;
          for (let sx = -rr + Q; sx <= rr - Q; sx += 0.5) c.pset(Math.floor(X + Math.cos(t) * sx), Math.floor(Y + Math.sin(t) * sx), rim);
        }
        for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) c.pset(Math.floor(X) + i, Math.floor(Y) + j, i + j === -2 ? L(rim) : rim);
        const hx = Math.floor(X + Math.cos(turn + 0.5) * (rr - Q * 0.7)),
          hy = Math.floor(Y + Math.sin(turn + 0.5) * (rr - Q * 0.7)),
          wood = hex('#8a5a36');
        for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) c.pset(hx + i, hy + j, i + j === -2 ? L(wood) : wood); // the handle you turn it by
        return;
      }
      for (let y = cy - r; y <= cy + r; y++)
        for (let x = cx - r; x <= cx + r; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= r + 0.3) c.set(x, y, d > r - 1.2 ? k : null);
        }
      for (let a = 0; a < 3; a++) {
        const t = turn + (a * Math.PI) / 3;
        c.line(Math.round(cx - Math.cos(t) * (r - 1)), Math.round(cy - Math.sin(t) * (r - 1)), Math.round(cx + Math.cos(t) * (r - 1)), Math.round(cy + Math.sin(t) * (r - 1)), k);
      }
      c.set(cx, cy, L(k));
      const hx = Math.round(cx + Math.cos(turn + 0.5) * r),
        hy = Math.round(cy + Math.sin(turn + 0.5) * r);
      c.rect(hx, hy - 1, hx + 1, hy, hex('#6a4a30')); // the handle you turn it by
    };
    /** A standing mangle: two iron side frames, a pair of big pale rollers, the screw that presses them, a flywheel
     *  with its crank, and a board below to take the washing. */
    const mangle = (c, u, W, isSide) => {
      const fy = p.h - 2,
        rt = fy - 17,
        IRN = B.c,
        wood = hex('#8a6a4a'),
        wash = asMat(p.washing || H.M('#cfc8b4', 'hstripe', '#8a6a6a'));
      if (!isSide) {
        for (const x of [1, W - 7]) {
          c.rect(x, rt - 3, x + 1, fy - 1, IRN); // a side frame
          c.col(x, rt - 3, fy - 1, L(IRN));
          c.row(fy, x - 1, x + 2, IRN); // its foot
          c.set(x, rt + 8, D(IRN));
        }
        c.row(rt - 4, 1, W - 6, IRN); // the bar across the top
        c.col((W - 5) >> 1, rt - 7, rt - 5, IRN); // the screw that presses the rollers together
        c.row(rt - 7, ((W - 5) >> 1) - 2, ((W - 5) >> 1) + 2, IRN);
        for (const y of [rt - 2, rt + 2]) {
          c.rect(2, y, W - 8, y + 2, R); // two rollers
          c.row(y, 2, W - 8, L(R));
          c.row(y + 2, 2, W - 8, D(R));
        }
        c.row(rt + 1, 2, W - 8, D(D(R)));
        c.rect(1, rt + 7, W - 6, rt + 8, wood); // the board under them
        c.row(rt + 7, 1, W - 6, L(wood));
        c.row(fy - 3, 2, W - 8, IRN); // a stretcher, low
        c.line(W - 6, rt + 1, W - 4, rt + 1, IRN); // the axle out to the wheel
        flywheel(c, W - 4, rt + 1, 3, u ? 1.2 : 0.2);
        if (u) {
          /* a sheet going through: over the top roller and out flat onto the board, wet */
          fill(c, 3, rt - 6, W - 9, rt - 3, wash, p.seed + 1);
          fill(c, 2, rt + 5, W - 7, rt + 6, wash, p.seed + 2);
          c.set(4, rt + 9, hex('#8ab0c0'));
          c.set(W - 10, rt + 10, hex('#8ab0c0'));
        }
      } else {
        /* from the wheel's side: the side frame, the roller ends, the flywheel in front */
        c.poly([[2, fy], [5, rt - 3], [W - 6, rt - 3], [W - 3, fy]], IRN);
        c.col(5, rt - 3, rt + 4, L(IRN));
        for (let y = rt + 6; y <= rt + 10; y++) for (let x = 6; x <= W - 7; x++) if (Math.hypot(x - (W >> 1), y - (rt + 8)) < 2.2) c.clear(x, y); // a round cut in the casting
        c.row(fy, 1, W - 2, IRN);
        c.col(W >> 1, rt - 7, rt - 4, IRN);
        c.row(rt - 7, (W >> 1) - 1, (W >> 1) + 1, IRN);
        c.rect((W >> 1) - 4, rt + 7, (W >> 1) + 4, rt + 8, wood);
        flywheel(c, W >> 1, rt + 1, 4, u ? 1.2 : 0.2);
        if (u) fill(c, (W >> 1) + 4, rt + 5, W - 2, rt + 6, wash, p.seed + 2);
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { tt: rt, fy });
    };
    const view = (c, u, W, isSide) => {
      if (p.style === 'mangle') return mangle(c, u, W, isSide);
      const fy = p.h - 2,
        tt = fy - 14;
      /* the rollers on their frame */
      c.col(2, tt - 6, tt, k);
      c.col(W - 3, tt - 6, tt, k);
      c.rect(3, tt - 5, W - 4, tt - 4, R);
      c.rect(3, tt - 3, W - 4, tt - 2, mix(R, 0.85));
      c.row(tt - 6, 2, W - 3, k);
      c.line(W - 2, tt - 5, W, tt - 7, k);
      /* the tub on legs */
      c.poly([[1, tt], [W - 2, tt], [W - 3, fy - 4], [2, fy - 4]], B.c);
      fill(c, 2, tt + 1, W - 3, fy - 5, B, p.seed);
      c.row(tt, 1, W - 2, L(B.c));
      for (let y = tt + 3; y < fy - 4; y += 3) c.row(y, 3, W - 4, D(B.c));
      legs(c, [2, W - 3], fy - 3, fy, 'caster', H.M(k), 1);
      if (u && p.used === 'on') {
        fill(c, 4, tt - 4, W - 5, tt + 4, asMat(p.washing || H.M('#cfc8b4', 'hstripe', '#8a6a6a')), p.seed + 1);
        c.row(tt - 1, 4, W - 5, hex('#8ab0c0'));
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { tt, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => view(c, u, p.w, false), s: (c, u) => view(c, u, p.sw, true) };
  }

  return { coatrack, umbrellastand, floorlamp, ceilingfan, heater, windowac, porchswing, parasol, stump, wringer };
};
