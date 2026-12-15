/*
 * The furniture workshop of the ten haunted settings (tools/big/haunts.js): materials and their patterns, the wear
 * that tells one setting from another (ash, frost, rust, salt, mildew, leaves…), small things to stand on a top or
 * lie on a seat, and the way a thing is registered with its four pictures. The drawing routines (eng-*.js) build on
 * it; the routines of the other settings come along (tools/big/ordinary/_kit.js, which brings _env2-twenties-kit.js).
 */
module.exports = (kit) => {
  const { C, K, hex, mix, blend, dark, lite, rnd } = kit;
  const O = require('../ordinary/_kit.js')(kit);
  const D = dark,
    L = lite;

  /** A seed out of a slug, so every thing has its own stains and its own pattern, the same every time. */
  const seedOf = (s) => {
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003;
    return h;
  };
  const col = (v) => (typeof v === 'string' ? hex(v) : v);

  /* ---------- materials ----------
   * A material is { c, p, a, b, q }: the base colour, a pattern, two accent colours and, for a patchwork or bands,
   * a list of colours. M('#7a2e2a', 'plaid', '#2e3a2a') makes one; a plain colour is a material without pattern. */
  function M(c, p = 'plain', a, b, q) {
    const base = col(c);
    return { c: base, p, a: a ? col(a) : L(base), b: b ? col(b) : D(base), q: q ? q.map(col) : null };
  }
  const isMat = (m) => m && typeof m === 'object' && !Array.isArray(m) && m.c;
  const asMat = (m) => (isMat(m) ? m : M(m || C.wood));

  /** Fill a box with a material: its colour and, faintly, its pattern. */
  function fill(c, x0, y0, x1, y1, m, seed = 1) {
    m = asMat(m);
    if (x1 < x0 || y1 < y0) return;
    if (c.hi) return fillHi(c, x0, y0, x1, y1, m, seed);
    const { c: base, a, b } = m,
      r = rnd(seed + x0 * 5 + y0 * 11);
    c.rect(x0, y0, x1, y1, base);
    const W = x1 - x0 + 1,
      Hh = y1 - y0 + 1;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = x - x0,
          j = y - y0;
        let v = null;
        switch (m.p) {
          case 'plaid':
            if (i % 4 === 1 && j % 4 === 1) v = b;
            else if (i % 4 === 1 || j % 4 === 1) v = a;
            break;
          case 'tartan': // finer: lines every 3, a second set every 6
            if (i % 6 === 2 || j % 6 === 2) v = b;
            else if (i % 3 === 0 && j % 3 === 0) v = a;
            break;
          case 'stripe':
            if (i % 3 === 1) v = a;
            break;
          case 'wide': // broad stripes: two pixels of each
            if (i % 4 >= 2) v = a;
            break;
          case 'hstripe':
            if (j % 3 === 1) v = a;
            break;
          case 'ticking':
            if (i % 3 === 0) v = a;
            break;
          case 'check':
            if (((i >> 1) + (j >> 1)) % 2) v = a;
            break;
          case 'gingham':
            if (i % 2 && j % 2) v = b;
            else if (i % 2 || j % 2) v = a;
            break;
          case 'floral': // small flowers in a loose lattice
            if ((i + (j % 6 < 3 ? 0 : 3)) % 6 === 1 && j % 3 === 1) v = a;
            else if ((i + (j % 6 < 3 ? 0 : 3)) % 6 === 2 && j % 3 === 1) v = b;
            break;
          case 'dots':
            if (i % 3 === 1 && j % 3 === (i % 6 === 1 ? 1 : 2)) v = a;
            break;
          case 'tweed':
            if (r() < 0.07) v = a;
            else if (r() < 0.05) v = b;
            break;
          case 'canvas':
            if (r() < 0.035) v = a;
            break;
          case 'velour':
            if (j < Hh / 2 && (i + j) % 2 === 0 && r() < 0.5) v = a;
            break;
          case 'vinyl': // a shine down the left and a crease or two
            if (i === 1 && j > 0 && j < Hh - 1) v = a;
            else if (j === 0 && i > 0) v = a;
            else if (r() < 0.03) v = b;
            break;
          case 'leather': // buttoned: a diamond of buttons
            if (j % 4 === 1 && i % 4 === (j % 8 === 1 ? 1 : 3)) v = b;
            break;
          case 'channel':
            if (i % 4 === 3) v = b;
            break;
          case 'quilt': {
            const q = m.q || [base, a, b],
              k = ((i >> 2) * 3 + (j >> 2) * 5 + (seed % 7)) % q.length;
            v = q[k];
            if (i % 4 === 3 || j % 4 === 3) v = mix(v, 0.82);
            break;
          }
          case 'bands': {
            const q = m.q || [base, a, b];
            v = q[Math.floor(j / Math.max(1, Math.round(Hh / q.length))) % q.length];
            break;
          }
          case 'zigzag':
            if ((i + (j % 4 < 2 ? j % 4 : 4 - (j % 4))) % 4 === 0) v = a;
            break;
          case 'chenille':
            if (j % 2 === 0 && i % 2 === (j % 4 === 0 ? 0 : 1)) v = a;
            break;
          case 'cord':
            if (i % 2) v = b;
            break;
          case 'wicker':
            if ((i + j) % 3 === 0) v = a;
            else if ((i - j + 99) % 3 === 0) v = b;
            break;
          case 'cane':
            if (i % 2 === 0 && j % 2 === 0) v = b;
            break;
          case 'cowhide':
            break; // blotches below
          case 'grain': // wood: a few long streaks
            if ((j + (seed % 3)) % 3 === 0 && r() < 0.32) v = b;
            break;
          case 'vgrain':
            if ((i + (seed % 3)) % 3 === 0 && r() < 0.32) v = b;
            break;
          case 'knotty':
            if ((j + (seed % 4)) % 4 === 0 && r() < 0.22) v = b;
            break;
          case 'plank': // boards with dark joints
            if (j % 3 === 2) v = b;
            break;
          case 'vplank':
            if (i % 3 === 2) v = b;
            break;
          case 'brushed':
            if (j % 2 === 0 && r() < 0.3) v = a;
            break;
          case 'rivet':
            if (i % 5 === 2 && (j === 1 || j === Hh - 2)) v = a;
            break;
          case 'diamond': // tread plate
            if ((i + j * 2) % 4 === 0 && j % 2 === 0) v = a;
            break;
          case 'hazard':
            if ((i + j) % 6 < 3) v = a;
            break;
          case 'quilted': // padded vinyl or a quilted cushion: a grid of stitches
            if ((i + j) % 4 === 0 || (i - j + 400) % 4 === 0) v = b;
            break;
          case 'terry':
            if (r() < 0.25) v = a;
            break;
          default:
        }
        if (v) c.set(x, y, v);
      }
    if (m.p === 'knotty' && W > 5 && Hh > 3) {
      const n = Math.max(1, Math.round((W * Hh) / 110));
      for (let k = 0; k < n; k++) {
        const x = x0 + 1 + Math.floor(r() * (W - 2)),
          y = y0 + 1 + Math.floor(r() * (Hh - 2));
        c.set(x, y, mix(base, 0.55));
        c.set(x + 1, y, D(base));
      }
    }
    if (m.p === 'cowhide') {
      const n = Math.max(2, Math.round((W * Hh) / 40));
      for (let k = 0; k < n; k++) {
        const cx = x0 + Math.floor(r() * W),
          cy = y0 + Math.floor(r() * Hh),
          rx = 1 + Math.floor(r() * 2),
          ry = 1 + Math.floor(r() * 2);
        for (let y = cy - ry; y <= cy + ry; y++)
          for (let x = cx - rx; x <= cx + rx; x++)
            if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1) c.set(x, y, a);
      }
    }
  }
  /* ---------- the same materials at the finer grain (a surface of _hi.js) ----------
   * Patterns keep their size on the thing; their lines, seams and flecks are one picture pixel, so cloth, wood and
   * metal read as finer stuff. */
  function fillHi(c, x0, y0, x1, y1, m, seed) {
    const R = c.R,
      { c: base, a, b } = m,
      r = rnd(seed + x0 * 5 + y0 * 11),
      s = seed % 97;
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const PX = x0 * R,
      PY = y0 * R,
      W = (x1 - x0 + 1) * R,
      Hh = (y1 - y0 + 1) * R;
    const put = (i, j, v) => c.pset(PX + i, PY + j, v);
    /* a value for a lane and a segment of it, the same every time: grain and brushing run in streaks */
    const hsh = (p, q) => {
      let h = (p * 374761393 + q * 668265263 + s * 1442695041) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const streak = (lane, t, len) => hsh(lane, Math.floor((t + hsh(lane, 9999) * 17) / len));
    for (let j = 0; j < Hh; j++)
      for (let i = 0; i < W; i++) {
        let v = base;
        const u8 = i % 8,
          v8 = j % 8;
        switch (m.p) {
          case 'plaid': {
            const bi = u8 === 2 || u8 === 3,
              bj = v8 === 2 || v8 === 3;
            if (bi && bj) v = b;
            else if (bi || bj) v = a;
            else if (u8 === 6 || v8 === 6) v = blend(base, a, 0.45);
            break;
          }
          case 'tartan':
            if (i % 12 === 4 || j % 12 === 4) v = b;
            else if ((i % 6 === 0 || j % 6 === 0) && (i + j) % 2 === 0) v = a;
            else if ((i + j) % 4 === 0) v = blend(base, b, 0.18);
            break;
          case 'stripe':
            if (i % 6 === 2) v = a;
            else if (i % 6 === 3) v = blend(base, a, 0.45);
            break;
          case 'wide':
            if (u8 >= 4) v = u8 === 7 ? blend(a, b, 0.2) : a;
            else if (u8 === 3) v = blend(base, b, 0.25);
            break;
          case 'hstripe':
            if (j % 6 === 2) v = a;
            else if (j % 6 === 3) v = blend(base, a, 0.45);
            break;
          case 'ticking':
            if (u8 === 0 || u8 === 1) v = a;
            else if (u8 === 4) v = blend(base, a, 0.7);
            break;
          case 'check':
            if (((i >> 2) + (j >> 2)) % 2) v = (i & 3) === 0 || (j & 3) === 0 ? blend(a, base, 0.25) : a;
            break;
          case 'gingham': {
            const ui = (i & 3) >= 2,
              vj = (j & 3) >= 2;
            if (ui && vj) v = b;
            else if (ui || vj) v = a;
            break;
          }
          case 'floral': {
            /* small flowers, two to a square of four doll pixels: a centre, four petals, a leaf */
            const f = v8 < 4 ? 2 : 6,
              du = u8 - f,
              dv = v8 - (v8 < 4 ? 2 : 6);
            if (du === 0 && dv === 0) v = b;
            else if (Math.abs(du) + Math.abs(dv) === 1) v = a;
            else if (du === 1 && dv === 1) v = blend(base, b, 0.55);
            break;
          }
          case 'dots': {
            const off = (Math.floor(j / 6) % 2) * 3,
              u = (i + off) % 6,
              w = j % 6;
            if ((u === 1 || u === 2) && (w === 1 || w === 2)) v = u === 1 && w === 1 ? mix(a, 1.15) : a;
            break;
          }
          case 'tweed':
            if (r() < 0.07) v = a;
            else if (r() < 0.05) v = b;
            else if ((i + j) % 3 === 0 && r() < 0.2) v = blend(base, b, 0.3);
            break;
          case 'canvas':
            if (i % 2 === 0 && j % 2 === 0) v = blend(base, a, 0.22);
            else if (r() < 0.03) v = a;
            break;
          case 'velour':
            if ((i + j) % 2 === 0 && r() < 0.55 * Math.max(0, 1 - j / (Hh * 0.6))) v = a;
            else if (j > Hh * 0.75 && (i + j) % 2 === 0 && r() < 0.3) v = blend(base, b, 0.4);
            break;
          case 'vinyl':
            if (i === 2 && j > 1 && j < Hh - 2) v = a;
            else if (i === 3 && j > 2 && j < Hh - 3) v = blend(base, a, 0.4);
            else if (j === 0 && i > 1) v = a;
            else if (r() < 0.012) v = b;
            break;
          case 'leather': {
            if ((u8 === 0 && v8 === 0) || (u8 === 4 && v8 === 4)) v = b;
            else if ((i + j) % 8 === 0 || (i - j + 800) % 8 === 0) v = blend(base, b, 0.32);
            else if ((u8 === 4 && v8 === 1) || (u8 === 0 && v8 === 5)) v = blend(base, a, 0.55);
            break;
          }
          case 'channel':
            if (u8 === 7) v = b;
            else if (u8 === 0) v = blend(base, a, 0.5);
            else if (u8 === 6) v = blend(base, b, 0.3);
            break;
          case 'quilt': {
            const q = m.q || [base, a, b],
              k = ((i >> 3) * 3 + (j >> 3) * 5 + (seed % 7)) % q.length;
            v = q[k];
            if (u8 === 7 || v8 === 7) v = mix(v, 0.78);
            else if ((u8 === 0 || v8 === 0) && (i + j) % 2 === 0) v = mix(v, 1.1);
            break;
          }
          case 'bands': {
            const q = m.q || [base, a, b],
              bh = Math.max(1, Math.round(Hh / q.length));
            v = q[Math.floor(j / bh) % q.length];
            if (j % bh === bh - 1) v = mix(v, 0.85);
            break;
          }
          case 'zigzag': {
            const t = j % 8 < 4 ? j % 8 : 8 - (j % 8);
            if ((i + t) % 8 === 0) v = a;
            else if ((i + t) % 8 === 1) v = blend(base, a, 0.4);
            break;
          }
          case 'chenille': {
            const off = j % 8 < 4 ? 0 : 2;
            if (j % 4 === 0 && (i + off) % 4 === 0) v = a;
            else if (j % 4 === 1 && (i + off) % 4 === 0) v = blend(base, a, 0.45);
            break;
          }
          case 'cord':
            if (i % 3 === 2) v = b;
            else if (i % 3 === 0) v = blend(base, a, 0.3);
            break;
          case 'wicker': {
            const blk = ((i >> 2) + (j >> 2)) % 2,
              t = blk ? j % 4 : i % 4;
            if (t === 3) v = b;
            else if (t === 0) v = a;
            break;
          }
          case 'cane': {
            const hole = (i % 4 === 1 || i % 4 === 2) && (j % 4 === 1 || j % 4 === 2);
            if (hole) v = b;
            else if ((i + j) % 4 === 3) v = a;
            break;
          }
          case 'cowhide':
            break; // blotches below
          case 'grain':
          case 'knotty': {
            const lane = Math.floor((j + s) / 4),
              t = (j + s) % 4,
              k = streak(lane, i, 6),
              p = m.p === 'knotty' ? 0.3 : 0.45;
            if (t === 0) {
              if (k < p) v = b;
              else if (k < p + 0.3) v = blend(base, b, 0.4);
            } else if (t === 2 && streak(lane + 500, i, 4) < 0.08) v = blend(base, a, 0.6);
            break;
          }
          case 'vgrain': {
            const lane = Math.floor((i + s) / 4),
              t = (i + s) % 4,
              k = streak(lane, j, 6);
            if (t === 0) {
              if (k < 0.45) v = b;
              else if (k < 0.75) v = blend(base, b, 0.4);
            } else if (t === 2 && streak(lane + 500, j, 4) < 0.08) v = blend(base, a, 0.6);
            break;
          }
          case 'plank': {
            const t = j % 6,
              board = Math.floor(j / 6),
              jx = Math.floor(hsh(board, 7) * 997) % Math.max(9, W);
            if (t === 5) v = b;
            else if (t === 0) v = blend(base, a, 0.45);
            else if (t === 4) v = blend(base, b, 0.25);
            else if (W > 12 && (i === jx || i === (jx + Math.floor(W * 0.55)) % W)) v = b;
            else if (t === 2 && streak(board, i, 5) < 0.35) v = blend(base, b, 0.4);
            break;
          }
          case 'vplank': {
            const t = i % 6,
              board = Math.floor(i / 6);
            if (t === 5) v = b;
            else if (t === 0) v = blend(base, a, 0.45);
            else if (t === 4) v = blend(base, b, 0.25);
            else if (t === 2 && streak(board, j, 5) < 0.35) v = blend(base, b, 0.4);
            break;
          }
          case 'brushed':
            if (j % 2 === 0 && streak(j, i, 4) < 0.35) v = blend(base, a, 0.7);
            break;
          case 'rivet': {
            const u = i % 10,
              top = j === 2 || j === 3,
              bot = j === Hh - 4 || j === Hh - 3;
            if ((top || bot) && (u === 4 || u === 5)) v = u === 4 && (j === 2 || j === Hh - 4) ? a : u === 5 && (j === 3 || j === Hh - 3) ? b : blend(a, b, 0.5);
            break;
          }
          case 'diamond': {
            const p = ((i >> 3) + (j >> 3)) % 2;
            if (p === 0) {
              if (u8 === v8 && u8 >= 2 && u8 <= 5) v = a;
              else if (u8 === v8 + 1 && u8 >= 3 && u8 <= 6) v = b;
            } else if (u8 + v8 === 7 && u8 >= 2 && u8 <= 5) v = a;
            else if (u8 + v8 === 8 && u8 >= 3 && u8 <= 6) v = b;
            break;
          }
          case 'hazard':
            if ((i + j) % 12 < 6) v = a;
            break;
          case 'quilted': {
            const p = (i + j) % 8,
              q = (i - j + 800) % 8;
            if (p === 0 || q === 0) v = blend(base, b, 0.7);
            else if ((p === 3 || p === 4) && (q === 3 || q === 4)) v = blend(base, a, 0.45);
            break;
          }
          case 'terry':
            if (i % 2 === 0 && j % 2 === 0 && r() < 0.5) v = a;
            else if (r() < 0.06) v = b;
            break;
          default:
        }
        /* light from above: a face a little lighter along its top, a little darker towards its foot */
        if (Hh >= 8) {
          if (j < Math.max(1, Math.round(Hh * 0.16))) v = mix(v, 1.07);
          else if (j >= Hh - Math.max(1, Math.round(Hh * 0.2))) v = mix(v, 0.93);
        }
        put(i, j, v);
      }
    if (m.p === 'knotty' && W > 10 && Hh > 6) {
      const n = Math.max(1, Math.round((W * Hh) / (110 * R * R)));
      for (let k = 0; k < n; k++) {
        const cx = 2 + Math.floor(r() * (W - 5)),
          cy = 2 + Math.floor(r() * (Hh - 4));
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const d = (dx / 2.5) ** 2 + (dy / 1.5) ** 2;
            if (d <= 1) put(cx + dx, cy + dy, d < 0.3 ? mix(base, 0.45) : d < 0.7 ? mix(base, 0.62) : D(base));
          }
      }
    }
    if (m.p === 'cowhide') {
      const n = Math.max(2, Math.round((W * Hh) / (40 * R * R)));
      for (let k = 0; k < n; k++) {
        const cx = Math.floor(r() * W),
          cy = Math.floor(r() * Hh),
          rx = R * (1 + r() * 1.6),
          ry = R * (1 + r() * 1.2);
        for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
          for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++)
            if (x >= 0 && y >= 0 && x < W && y < Hh && ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1 - r() * 0.25) put(x, y, a);
      }
    }
  }
  /** A face of a material lit from the upper left: its fill, a light top and left, a darker right. */
  function slab(c, x0, y0, x1, y1, m, seed = 1, rim = true) {
    m = asMat(m);
    fill(c, x0, y0, x1, y1, m, seed);
    if (!rim) return;
    c.row(y0, x0, x1, L(m.c));
    if (y1 - y0 > 1) c.col(x0, y0, y1, L(m.c));
    if (x1 - x0 > 1) c.col(x1, y0 + 1, y1, D(m.c));
  }
  /** A sunk panel in a material. */
  function sunk(c, x0, y0, x1, y1, m, seed = 1) {
    m = asMat(m);
    fill(c, x0, y0, x1, y1, m, seed);
    c.row(y0, x0, x1, D(m.c));
    c.col(x0, y0, y1, D(m.c));
    c.row(y1, x0, x1, L(m.c));
    c.col(x1, y0, y1, L(m.c));
  }
  /** A raised panel: light edge top-left, dark bottom-right, flat middle. */
  function raised(c, x0, y0, x1, y1, m, seed = 1) {
    m = asMat(m);
    fill(c, x0, y0, x1, y1, m, seed);
    c.row(y0, x0, x1, L(m.c));
    c.col(x0, y0, y1, L(m.c));
    c.row(y1, x0, x1, D(m.c));
    c.col(x1, y0, y1, D(m.c));
  }

  /* ---------- small parts ---------- */
  /** A handle or knob of a drawer or door: 'knob' | 'bar' | 'cup' | 'ring' | 'latch' | 'none'. */
  function pull(c, x, y, kind = 'knob', metal = C.brass, wide = 3) {
    const m = col(metal);
    if (kind === 'none') return;
    if (c.hi) return pullHi(c, x, y, kind, m, wide);
    if (kind === 'bar') c.row(y, x - (wide >> 1), x + (wide >> 1), m);
    else if (kind === 'cup') {
      c.row(y, x - 1, x + 1, m);
      c.set(x, y + 1, D(m));
    } else if (kind === 'ring') {
      c.set(x, y, m);
      c.set(x, y + 1, D(m));
    } else if (kind === 'latch') {
      c.set(x, y, m);
      c.set(x, y + 1, m);
      c.set(x + 1, y, L(m));
    } else if (kind === 'vbar') c.col(x, y - (wide >> 1), y + (wide >> 1), m);
    else c.set(x, y, m);
  }
  /** A pull at the finer grain: a knob with its light and its shadow, a bar on two posts, a hanging ring. */
  function pullHi(c, x, y, kind, m, wide) {
    const R = c.R,
      X = Math.round(x) * R,
      Y = Math.round(y) * R,
      P = (px, py, k) => c.pset(px, py, k),
      sh = (px, py) => {
        const p = c.pget(px, py);
        if (p) c.pset(px, py, blend(p, K, 0.3));
      };
    const half = wide >> 1;
    if (kind === 'bar') {
      const xa = X - half * R,
        xb = X + half * R + R - 1;
      for (let px = xa; px <= xb; px++) {
        P(px, Y, px < xa + 2 ? L(m) : m);
        sh(px, Y + 2);
      }
      for (let px = xa + 1; px < xb; px++) sh(px, Y + 1);
      P(xa, Y + 1, D(m));
      P(xb, Y + 1, D(m));
    } else if (kind === 'vbar') {
      const ya = Y - half * R,
        yb = Y + half * R + R - 1;
      for (let py = ya; py <= yb; py++) {
        P(X, py, py < ya + 2 ? L(m) : m);
        sh(X + 2, py);
      }
      for (let py = ya + 1; py < yb; py++) sh(X + 1, py);
      P(X + 1, ya, D(m));
      P(X + 1, yb, D(m));
    } else if (kind === 'cup') {
      for (let px = X - R; px <= X + 2 * R - 1; px++) P(px, Y, px === X - R ? L(m) : m);
      for (let px = X - R + 1; px <= X + 2 * R - 2; px++) P(px, Y + 1, D(m));
      for (let px = X; px <= X + R - 1; px++) sh(px, Y + 2);
    } else if (kind === 'ring') {
      P(X, Y, L(m));
      P(X + 1, Y, D(m));
      for (const [dx, dy, k] of [[-1, 1, m], [2, 1, D(m)], [-1, 2, m], [2, 2, D(m)], [0, 3, D(m)], [1, 3, D(m)]]) P(X + dx, Y + dy, k);
    } else if (kind === 'latch') {
      for (let py = Y; py < Y + 2 * R; py++) {
        P(X, py, L(m));
        P(X + 1, py, m);
      }
      P(X + 2, Y + 1, m);
      P(X + 3, Y + 1, L(m));
      P(X + 2, Y + 2, D(m));
      sh(X + 2, Y + 3);
    } else {
      P(X, Y, L(m));
      P(X + 1, Y, m);
      P(X, Y + 1, m);
      P(X + 1, Y + 1, D(m));
      sh(X + 2, Y + 1);
      sh(X + 1, Y + 2);
      sh(X + 2, Y + 2);
    }
  }
  /** Legs standing on the floor row yb, their tops at y0, at the x positions given.
   *  style: 'block' | 'bun' | 'taper' | 'splay' | 'turned' | 'cabriole' | 'hairpin' | 'iron' | 'log' | 'caster' |
   *         'claw' | 'tube' | 'stump' */
  function legs(c, xs, y0, yb, style, m, w = 2) {
    m = asMat(m);
    const k = m.c;
    for (let n = 0; n < xs.length; n++) {
      const x = xs[n],
        left = n < xs.length / 2;
      switch (style) {
        case 'none':
          break;
        case 'bun':
          c.rect(x, y0, x + w - 1, yb, k);
          c.set(x, yb, D(k));
          if (w > 1) c.set(x + w - 1, yb, D(k));
          c.col(x, y0, yb - 1, L(k));
          break;
        case 'taper':
          c.col(x, y0, yb, k);
          if (w > 1) c.col(x + 1, y0, Math.max(y0, yb - 2), D(k));
          break;
        case 'splay':
          for (let y = y0; y <= yb; y++) c.set(x + (left ? -1 : 1) * Math.floor((y - y0) / 2), y, k);
          for (let y = y0; y <= Math.min(yb, y0 + 1); y++) c.set(x + (left ? 1 : -1), y, D(k));
          break;
        case 'turned':
          O.tleg(c, x, y0, yb, k);
          break;
        case 'cabriole':
          c.col(x, y0, yb - 1, k);
          c.set(x + (left ? -1 : 1), y0 + 1, k);
          c.set(x + (left ? 1 : -1), yb - 2, k);
          c.set(x + (left ? -1 : 1), yb, k);
          c.set(x, yb, k);
          break;
        case 'hairpin':
          c.line(x, y0, x - 1, yb, k);
          c.line(x, y0, x + 1, yb, D(k));
          break;
        case 'iron':
        case 'tube':
          c.col(x, y0, yb, k);
          if (style === 'tube') c.set(x, y0, L(k));
          break;
        case 'log':
          c.rect(x, y0, x + Math.max(2, w) - 1, yb, k);
          c.col(x, y0, yb, L(k));
          c.set(x + 1, (y0 + yb) >> 1, D(k));
          break;
        case 'caster':
          c.col(x, y0, yb - 1, k);
          c.set(x - 1, yb, C.iron);
          c.set(x, yb, C.ironDark);
          c.set(x + 1, yb, C.iron);
          break;
        case 'claw':
          c.col(x, y0, yb - 1, k);
          c.row(yb, x - 1, x + 1, k);
          c.set(x - 1, yb - 1, L(k));
          break;
        case 'stump':
          c.rect(x, y0, x + w, yb, k);
          c.col(x, y0, yb, L(k));
          break;
        default:
          // block
          c.rect(x, y0, x + w - 1, yb, k);
          if (w > 1) c.col(x, y0, yb, L(k));
      }
    }
  }
  /** A ventilation grille: rows of slots. */
  function grille(c, x0, y0, x1, y1, m, gap = 2) {
    const k = asMat(m).c;
    c.rect(x0, y0, x1, y1, mix(k, 0.85));
    for (let y = y0; y <= y1; y += gap) c.row(y, x0, x1, mix(k, 0.45));
  }
  /** A round dial or knob face. */
  function dial(c, x, y, m = C.steel, mark = C.K) {
    const k = col(m);
    if (c.hi && c.R === 2) {
      const X = Math.round(x) * 2,
        Y = Math.round(y) * 2,
        pal = { a: L(k), b: k, c: mix(k, 1.4), e: D(k), n: col(mark) };
      ['.ab.', 'acce', 'bcne', '.ee.'].forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && c.pset(X + i, Y + j, pal[ch])));
      return;
    }
    c.set(x, y, k);
    c.set(x + 1, y, D(k));
    c.set(x, y + 1, D(k));
    c.set(x + 1, y + 1, mix(k, 0.5));
    void mark;
  }

  /* ---------- wear: what time and the setting have done to a thing ----------
   * Applied to the finished picture, over what is drawn. Each kind with a strength of 1-3: 'ash2', 'frost3'.
   *   ash dust frost snow rust grime mildew damp salt soot bleach blood leaves drip scorch grease fog moss cobweb */
  const W = {
    ash: hex('#9b978e'),
    ashD: hex('#6e6b66'),
    dust: hex('#9a8c72'),
    frost: hex('#c9d8dc'),
    frostD: hex('#93abb4'),
    snow: hex('#dfe4e2'),
    rust: hex('#8a4a2a'),
    rustL: hex('#a8643a'),
    grime: hex('#2e2a26'),
    mildew: hex('#5f6b4a'),
    mildewL: hex('#7d8a5e'),
    damp: hex('#3f3a36'),
    salt: hex('#d4d0c2'),
    soot: hex('#24211f'),
    blood: C.blood,
    bloodD: hex('#5e1414'),
    leaf1: hex('#a85a26'),
    leaf2: hex('#8a3a22'),
    leaf3: hex('#b8883a'),
    drip: hex('#8eb0b8'),
    scorch: hex('#2b2018'),
    grease: hex('#3a2c1e'),
    fog: hex('#b8c8b4'),
    fogG: hex('#9fc4a4'),
    moss: hex('#55683c'),
    web: hex('#b4b0a6'),
  };
  /** Pixels with nothing above them: the tops of things, where dust, ash and snow settle. */
  function tops(c) {
    const out = [];
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.get(x, y) && !c.get(x, y - 1)) out.push([x, y]);
    return out;
  }
  const filled = (c) => {
    const out = [];
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.get(x, y)) out.push([x, y]);
    return out;
  };
  function bounds(c) {
    let x0 = c.w,
      y0 = c.h,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++)
        if (c.get(x, y)) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    return { x0, y0, x1, y1 };
  }
  /** A blotch of a colour over what is drawn, around cx, cy. */
  function blotch(c, cx, cy, rx, ry, color, r, holes = 0.25) {
    for (let y = cy - ry; y <= cy + ry; y++)
      for (let x = cx - rx; x <= cx + rx; x++)
        if (c.get(x, y) && ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1 && r() > holes) c.set(x, y, color);
  }
  /* The wear and the details are put on the finished picture. On a surface of _hi.js that is the picture canvas
   * itself, R times finer (c.R): sizes are given in doll pixels and multiplied, marks and flecks stay one pixel. */
  function wear(c, list, seed = 1, used = false) {
    if (!list || !list.length) return;
    const R = c.R || 1,
      r = rnd(seed * 3 + 17),
      b = bounds(c);
    if (b.x1 < 0) return;
    const Wd = b.x1 - b.x0 + 1,
      Hd = b.y1 - b.y0 + 1,
      area = Wd * Hd;
    for (const w of list) {
      const m = /^([a-z]+)(\d?)$/.exec(w);
      if (!m) throw new Error('haunts: no such wear ' + w);
      const kind = m[1],
        n = Number(m[2] || 1);
      const top = () => tops(c);
      switch (kind) {
        case 'ash':
        case 'dust':
          for (const [x, y] of top())
            if (r() < 0.35 + 0.2 * n) {
              c.set(x, y, r() < 0.7 ? W[kind] : kind === 'ash' ? W.ashD : L(W.dust));
              if (R > 1 && c.get(x, y + 1) && r() < 0.4) c.set(x, y + 1, W[kind]);
            }
          for (const [x, y] of filled(c)) if (r() < 0.007 * n) c.set(x, y, W[kind]);
          if (kind === 'ash' && n > 1) for (const [x, y] of top()) if (r() < 0.3 && c.get(x, y + R)) c.set(x, y + R, W.ash);
          break;
        case 'frost':
          for (const [x, y] of top()) {
            c.set(x, y, r() < 0.75 ? W.frost : L(W.frost));
            if (R > 1 && c.get(x, y + 1) && r() < 0.5) c.set(x, y + 1, W.frost);
          }
          for (const [x, y] of filled(c)) {
            const edge = !c.get(x - 1, y) || !c.get(x + 1, y);
            if ((edge && r() < 0.12 * n) || r() < 0.01 * n) c.set(x, y, W.frost);
          }
          if (n > 2)
            for (let x = b.x0; x <= b.x1; x++)
              for (let y = b.y1 - 1; y > b.y0; y--)
                if (c.get(x, y) && !c.get(x, y + 1) && r() < 0.18) {
                  for (let t = 1; t <= R; t++) c.set(x, y + t, t === R ? W.frostD : W.frost);
                  break;
                }
          break;
        case 'snow':
          for (const [x, y] of top()) {
            for (let t = 0; t < R; t++) if (c.get(x, y + t)) c.set(x, y + t, t && r() < 0.3 ? L(W.snow) : W.snow);
            if (n > 1 && r() < 0.6) for (let t = R; t < 2 * R; t++) if (c.get(x, y + t)) c.set(x, y + t, W.snow);
          }
          break;
        case 'rust': {
          const k = Math.round((area / (70 * R)) * n);
          for (let i = 0; i < k; i++) {
            const x = b.x0 + Math.floor(r() * Wd),
              y = b.y0 + Math.floor(r() * Hd);
            if (!c.get(x, y)) continue;
            c.set(x, y, r() < 0.6 ? W.rust : W.rustL);
            if (r() < 0.35 * n) for (let t = 1; t <= R; t++) if (c.get(x, y + t)) c.set(x, y + t, W.rust); // a streak running down
            if (n > 2 && r() < 0.3) c.set(x + 1, y, D(W.rust));
          }
          if (R > 1)
            for (let i = 0; i < n + 1; i++) {
              const x = b.x0 + Math.floor(r() * Wd),
                y = b.y0 + Math.floor(Hd * (0.3 + 0.6 * r()));
              blotch(c, x, y, R + 1, R, W.rust, r, 0.45);
            }
          break;
        }
        case 'grime':
          for (const [x, y] of filled(c)) {
            const low = (y - b.y0) / Hd;
            if (low > 1 - 0.18 * n && (x + y) % 2 === 0 && r() < 0.7) c.set(x, y, blend(c.get(x, y), W.grime, 0.45));
          }
          break;
        case 'mildew':
        case 'moss': {
          const k = 1 + n,
            hue = kind === 'moss' ? W.moss : W.mildew,
            lt = kind === 'moss' ? L(W.moss) : W.mildewL;
          for (let i = 0; i < k; i++) {
            const x = b.x0 + R + Math.floor(r() * Math.max(1, Wd - 2 * R)),
              y = b.y0 + Math.floor(Hd * (0.45 + 0.5 * r())),
              rx = 1.4 * R + 0.2,
              ry = R + 0.2;
            for (let yy = Math.floor(y - ry); yy <= y + ry; yy++)
              for (let xx = Math.floor(x - rx); xx <= x + rx; xx++)
                if (c.get(xx, yy) && ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 <= 1 && r() < 0.75) c.set(xx, yy, (xx + yy) % 2 ? hue : lt);
          }
          break;
        }
        case 'damp': {
          // a tide mark: a darker patch with a darker rim, where water stood
          for (let i = 0; i < n; i++) {
            const x = b.x0 + 2 * R + Math.floor(r() * Math.max(1, Wd - 4 * R)),
              y = b.y0 + Math.floor(Hd * (0.35 + 0.45 * r())),
              rx = (2 + Math.floor(r() * 2)) * R,
              ry = (1 + Math.floor(r() * 2)) * R;
            for (let yy = y - ry - R; yy <= y + ry + R; yy++)
              for (let xx = x - rx - R; xx <= x + rx + R; xx++) {
                const p = c.get(xx, yy),
                  d = ((xx - x) / (rx + 0.7 * R)) ** 2 + ((yy - y) / (ry + 0.7 * R)) ** 2;
                if (!p || d > 1) continue;
                c.set(xx, yy, blend(p, W.damp, d > (R > 1 ? 0.7 : 0.55) ? 0.42 : 0.2));
              }
          }
          break;
        }
        case 'salt':
          for (const [x, y] of filled(c)) {
            const low = (y - b.y0) / Hd;
            if ((low > 0.78 && r() < 0.18 * n) || r() < 0.01 * n) c.set(x, y, W.salt);
          }
          break;
        case 'soot':
          for (const [x, y] of filled(c)) {
            const high = 1 - (y - b.y0) / Hd;
            if (high > 1 - 0.2 * n && (x + y) % 2 === 0 && r() < 0.6) c.set(x, y, blend(c.get(x, y), W.soot, 0.55));
          }
          break;
        case 'bleach':
          for (const [x, y] of filled(c)) c.set(x, y, blend(c.get(x, y), hex('#c8b994'), 0.12 + 0.08 * n));
          break;
        case 'blood': {
          const k = n + (used ? 2 : 0);
          for (let i = 0, tries = 0; i < k && tries < 60; tries++) {
            const x = b.x0 + R + Math.floor(r() * Math.max(1, Wd - 2 * R)),
              y = b.y0 + Math.floor(Hd * (0.25 + 0.5 * r()));
            if (!c.get(x, y)) continue; // a gap in a thin thing: try somewhere else
            i++;
            for (let j = 0; j < R; j++) for (let q = 0; q <= R; q++) if (c.get(x + q, y + j)) c.set(x + q, y + j, (q + j) % 3 === 2 ? W.bloodD : W.blood);
            if (R > 1 && c.get(x - 1, y)) c.set(x - 1, y, W.bloodD);
            const len = (1 + Math.floor(r() * (n + 1))) * R;
            for (let d = 1; d <= len; d++) if (c.get(x, y + R - 1 + d)) c.set(x, y + R - 1 + d, R > 1 ? (d > len - 2 ? W.bloodD : W.blood) : d % 2 ? W.blood : W.bloodD);
          }
          break;
        }
        case 'leaves': {
          const leaf = () => [W.leaf1, W.leaf2, W.leaf3][Math.floor(r() * 3)];
          const put = (x, y) => {
            const k = leaf();
            c.set(x, y, k);
            if (R > 1) {
              if (c.get(x + 1, y)) c.set(x + 1, y, k);
              if (c.get(x, y + 1)) c.set(x, y + 1, D(k));
            }
          };
          const tp = top();
          let placed = 0;
          for (const [x, y] of tp) if (r() < (0.18 * n) / R) put(x, y), placed++;
          for (const [x, y] of filled(c)) if (y >= b.y1 - 2 * R + 1 && r() < (0.12 * n) / R) put(x, y), placed++;
          if (!placed && tp.length) put(...tp[Math.floor(r() * tp.length)]); // never none at all
          break;
        }
        case 'drip': {
          const k = Math.round((Wd / (5 * R)) * n);
          for (let i = 0; i < k; i++) {
            const x = b.x0 + Math.floor(r() * Wd);
            let y = b.y0 + Math.floor(r() * Hd * 0.6);
            for (let d = 0; d < 2 + n; d++, y += 2 * R) for (let t = 0; t < R; t++) if (c.get(x, y + t)) c.set(x, y + t, d === 0 && t === 0 ? L(W.drip) : W.drip);
          }
          break;
        }
        case 'scorch':
          for (let i = 0; i < n; i++) {
            const x = b.x0 + Math.floor(r() * Wd),
              y = b.y0 + Math.floor(Hd * (0.3 + 0.6 * r()));
            blotch(c, x, y, 2 * R, R, W.scorch, r, 0.3);
            blotch(c, x, y, R, R, mix(W.scorch, 0.6), r, 0.5);
          }
          break;
        case 'grease':
          for (const [x, y] of filled(c)) if (r() < 0.03 * n) c.set(x, y, blend(c.get(x, y), W.grease, 0.6));
          break;
        case 'fog': // the glowing fog of the harbour, curling round the foot of things
          for (const [x, y] of filled(c)) {
            const low = (y - b.y0) / Hd;
            if (low > 1 - 0.14 * n && (x + y) % 2 === 0) c.set(x, y, blend(c.get(x, y), W.fogG, 0.55));
            else if (R > 1 && low > 1 - 0.2 * n && (x + 2 * y) % 5 === 0) c.set(x, y, blend(c.get(x, y), W.fogG, 0.3));
          }
          break;
        case 'roots': {
          // roots and creepers climbing up from the floor, over what is drawn
          for (let i = 0; i < 1 + n; i++) {
            let x = b.x0 + R + Math.floor(r() * Math.max(1, Wd - 2 * R)),
              y = b.y1;
            const len = Math.round(Hd * (0.3 + 0.2 * n) * (0.6 + 0.4 * r()));
            for (let s = 0; s < len; s++, y--) {
              const k = s % (4 * R) === 4 * R - 1 ? W.moss : hex('#3a2a1c');
              if (c.get(x, y)) c.set(x, y, k);
              if (R > 1 && s < len / 2 && c.get(x + 1, y)) c.set(x + 1, y, hex('#4a3626'));
              if (r() < 0.35 / R) x += r() < 0.5 ? -1 : 1;
              if (r() < 0.15 && c.get(x + 1, y)) c.set(x + 1, y, W.moss);
            }
          }
          break;
        }
        case 'cobweb': {
          // a web across the top left corner, over what is drawn
          const S = (2 + n) * R + (R > 1 ? R : 0),
            on = (x, y) => c.get(x, y);
          if (R === 1) {
            for (let i = 0; i <= S; i++) {
              if (on(b.x0 + i, b.y0 + S - i)) c.set(b.x0 + i, b.y0 + S - i, W.web);
              if (i % 2 === 0 && on(b.x0 + i, b.y0)) c.set(b.x0 + i, b.y0, W.web);
            }
            break;
          }
          for (const ang of [0, 0.4, 0.78, 1.17, 1.57])
            for (let t = 0; t <= S; t++) {
              const x = Math.round(b.x0 + Math.cos(ang) * t),
                y = Math.round(b.y0 + Math.sin(ang) * t);
              if (on(x, y)) c.set(x, y, W.web);
            }
          for (const rad of [S * 0.45, S * 0.8])
            for (let t = 0; t <= 40; t++) {
              const ang = (t / 40) * 1.57,
                sag = 1 - 0.12 * Math.sin(ang * 4),
                x = Math.round(b.x0 + Math.cos(ang) * rad * sag),
                y = Math.round(b.y0 + Math.sin(ang) * rad * sag);
              if (on(x, y)) c.set(x, y, W.web);
            }
          break;
        }
        default:
          throw new Error('haunts: no such wear ' + kind);
      }
    }
  }

  /* ---------- details that tell a story, put on a finished picture ----------
   * 'boards' planks nailed across · 'chains' a chain hung across · 'hooks' meat hooks along the top · 'net' a fishing
   * net over a corner · 'hazard' black and yellow stripes along the foot · 'icicles' under the edges · 'tape' a cross of
   * tape · 'stencil' a stencilled mark · 'bones' small bones on the top · 'heap' ash or dirt at the foot · 'puddle' water
   * at the foot · 'snowdrift' snow at the foot · 'scratches' claw marks · 'handprint' a bloody hand · 'barbed' wire ·
   * 'pipes' boiler-room pipes across · 'heat' the glow of a furnace from below */
  function deco(c, list, seed = 1) {
    if (!list || !list.length) return;
    const R = c.R || 1,
      r = rnd(seed * 5 + 3),
      b = bounds(c);
    if (b.x1 < 0) return;
    const Wd = b.x1 - b.x0 + 1,
      Hd = b.y1 - b.y0 + 1,
      on = (x, y) => !!c.get(x, y),
      seton = (x, y, k) => on(x, y) && c.set(x, y, k);
    for (const d of list) {
      switch (d) {
        case 'boards': {
          const plank = hex('#8a7556');
          for (const [ya, yb] of [
            [b.y0 + Math.round(Hd * 0.3), b.y0 + Math.round(Hd * 0.55)],
            [b.y0 + Math.round(Hd * 0.6), b.y0 + Math.round(Hd * 0.4)],
          ]) {
            for (let x = b.x0; x <= b.x1; x++) {
              const y = Math.round(ya + ((yb - ya) * (x - b.x0)) / Math.max(1, Wd - 1));
              if (on(x, y) || on(x, y + 2 * R - 1))
                for (let t = 0; t < 2 * R; t++) c.set(x, y + t, t === 0 ? L(plank) : t === 2 * R - 1 && R > 1 ? D(plank) : R > 1 && t === R && (x * 7 + y) % 5 === 0 ? mix(plank, 0.85) : plank);
            }
            for (const [nx, ny] of [
              [b.x0 + R, ya],
              [b.x1 - R, yb],
            ]) {
              c.set(nx, ny + (R > 1 ? 1 : 0), hex('#4a4a50'));
              if (R > 1) c.set(nx + 1, ny + 1, hex('#6a6a70'));
            }
          }
          break;
        }
        case 'chains': {
          const y0 = b.y0 + Math.round(Hd * 0.35),
            amp = Math.min(4 * R, Hd / 5);
          for (let x = b.x0; x <= b.x1; x++) {
            const t = (x - b.x0) / Math.max(1, Wd - 1),
              y = y0 + Math.round(Math.sin(t * Math.PI) * amp),
              link = Math.floor(x / (R > 1 ? 3 : 1)) % 2;
            if (R === 1) seton(x, y, x % 2 ? hex('#7a7a80') : hex('#4a4a52'));
            else if (link) {
              seton(x, y, hex('#8a8a90'));
              seton(x, y + 1, hex('#5a5a62'));
            } else seton(x, y, hex('#6a6a72'));
          }
          const lx = b.x0 + (Wd >> 1),
            ly = y0 + Math.round(amp) + R;
          for (let j = 0; j < R + (R > 1 ? 1 : 0); j++) for (let i = 0; i < R + (R > 1 ? 1 : 0); i++) c.set(lx + i, ly + j, j === 0 && i === 0 && R > 1 ? hex('#c8a050') : hex('#9a7a34')); // the padlock
          break;
        }
        case 'hooks':
          for (let x = b.x0 + 2 * R; x < b.x1 - R; x += 5 * R) {
            let y = b.y0;
            while (y < b.y1 && !on(x, y)) y++;
            const pts =
              R === 1
                ? [[0, 1], [0, 2], [1, 3]]
                : [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 4], [3, 3]];
            for (const [dx, dy] of pts) c.set(x + dx, y + dy, hex('#7a7a80'));
            if (r() < 0.4) for (let t = 0; t < R; t++) c.set(x + R, y + (R === 1 ? 4 : 6) + t, C.blood);
          }
          break;
        case 'net': {
          const n = Math.min(Wd, Hd, 12 * R),
            P = 3 * R;
          for (let y = b.y0; y < b.y0 + n; y++)
            for (let x = b.x0; x < b.x0 + n - (y - b.y0); x++) if (on(x, y) && ((x + y) % P === 0 || (x - y + 99 * P) % P === 0)) c.set(x, y, (x + y) % P === 0 && (x - y + 99 * P) % P === 0 ? hex('#a8a888') : hex('#8a8a6a'));
          break;
        }
        case 'hazard':
          for (let x = b.x0; x <= b.x1; x++) for (let y = b.y1 - 2 * R; y <= b.y1 - 1; y++) seton(x, y, (x + y) % (4 * R) < 2 * R ? hex('#b8962a') : hex('#2a2830'));
          break;
        case 'icicles':
          for (let x = b.x0 + R; x < b.x1; x += 2 * R)
            for (let y = b.y0 + 2 * R; y < b.y1; y++)
              if (on(x, y) && !on(x, y + 1) && r() < 0.5) {
                const len = R === 1 ? 1 + (r() < 0.5 ? 1 : 0) : R + Math.floor(r() * 2 * R);
                for (let t = 1; t <= len; t++) {
                  c.set(x, y + t, t === len && len > 1 ? hex('#93abb4') : hex('#c9d8dc'));
                  if (R > 1 && t <= len / 2 && on(x + 1, y)) c.set(x + 1, y + t, hex('#93abb4'));
                }
                break;
              }
          break;
        case 'tape': {
          const cx = b.x0 + Math.round(Wd * (0.3 + 0.4 * r())),
            cy = b.y0 + Math.round(Hd * (0.3 + 0.3 * r()));
          for (let i = -2 * R; i <= 2 * R; i++)
            for (let t = 0; t < R; t++) {
              seton(cx + i + t, cy + i, hex('#9a9a98'));
              seton(cx + i + t, cy - i, hex('#b0b0ac'));
            }
          break;
        }
        case 'stencil': {
          const x0 = b.x0 + 2 * R,
            y0 = b.y0 + Math.round(Hd * 0.45);
          for (let x = x0; x < Math.min(b.x1 - R, x0 + 7 * R); x++) {
            const k = Math.floor((x - x0) / R) % 3;
            for (let t = 0; t < R; t++) {
              if (k !== 2) seton(x, y0 + t, hex('#c8c0a0'));
              if (k === 0) seton(x, y0 + R + t, hex('#c8c0a0'));
            }
          }
          break;
        }
        case 'bones': {
          const tp = tops(c).filter(([x]) => x > b.x0 + 2 * R && x < b.x1 - 2 * R);
          for (let i = 0; i < 2 && tp.length; i++) {
            const [x, y] = tp[Math.floor(r() * tp.length)];
            if (R === 1) {
              c.set(x, y, hex('#d8d0b4'));
              c.set(x + 1, y, hex('#c8c0a4'));
              c.set(x - 1, y, hex('#d8d0b4'));
            } else {
              for (let dx = -2; dx <= 2; dx++) c.set(x + dx, y, dx === 2 ? hex('#c8c0a4') : hex('#d8d0b4'));
              c.set(x - 3, y, hex('#d8d0b4'));
              c.set(x + 3, y, hex('#c8c0a4'));
              c.set(x - 3, y - 1, hex('#e4dcc4'));
              c.set(x + 3, y - 1, hex('#d8d0b4'));
            }
          }
          break;
        }
        case 'heap':
        case 'snowdrift':
        case 'puddle': {
          const col = d === 'heap' ? W.ash : d === 'snowdrift' ? W.snow : hex('#4a6070');
          for (let t = 0; t < R; t++)
            for (let x = b.x0; x <= b.x1; x++)
              if (on(x, b.y1 - t) && r() < (t ? 0.65 : 0.8)) c.set(x, b.y1 - t, d === 'puddle' && (x + t * 2) % (3 * R) === 0 ? L(col) : col);
          if (d !== 'puddle')
            for (let t = R; t < 2 * R; t++) for (let x = b.x0 + R; x < b.x1; x++) if (on(x, b.y1 - t) && r() < 0.35) c.set(x, b.y1 - t, col);
          break;
        }
        case 'scratches': {
          const x0 = b.x0 + Math.round(Wd * 0.3),
            y0 = b.y0 + Math.round(Hd * 0.3);
          for (let k = 0; k < 3; k++)
            for (let i = 0; i < 5 * R; i++) {
              seton(x0 + k * 2 * R + i, y0 + i, hex('#1c1a20'));
              if (R > 1 && i > 1 && i < 5 * R - 2) seton(x0 + k * 2 * R + i + 1, y0 + i, hex('#4a4450'));
            }
          break;
        }
        case 'handprint': {
          const x0 = b.x0 + Math.round(Wd * (0.25 + 0.5 * r())),
            y0 = b.y0 + Math.round(Hd * 0.35);
          if (R === 1) {
            for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, -1], [0, -2], [1, -2], [2, -1], [2, 1]]) seton(x0 + dx, y0 + dy, C.blood);
            break;
          }
          /* a palm and four fingers, a thumb to the side, smeared a little downwards */
          for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) if (!(dy === 3 && (dx === 0 || dx === 3))) seton(x0 + dx, y0 + dy, (dx + dy) % 4 ? C.blood : W.bloodD);
          for (const [fx, fl] of [[0, 3], [1, 4], [2, 4], [3, 3]]) for (let t = 1; t <= fl; t++) if ((fx + t) % 5) seton(x0 + fx, y0 - t, C.blood);
          seton(x0 - 1, y0 + 1, C.blood);
          seton(x0 - 2, y0, C.blood);
          seton(x0 + 1, y0 + 4, W.bloodD);
          seton(x0 + 2, y0 + 5, W.bloodD);
          break;
        }
        case 'barbed':
          for (let x = b.x0; x <= b.x1; x++) {
            const y = b.y0 + Math.round(Hd * 0.5) + (Math.floor(x / (2 * R)) % 2);
            seton(x, y, x % (3 * R) === 0 ? hex('#9a9a9e') : hex('#5a5a60'));
            if (R > 1 && x % (3 * R) === 0) {
              seton(x - 1, y - 1, hex('#7a7a80'));
              seton(x + 1, y + 1, hex('#7a7a80'));
              seton(x + 1, y - 1, hex('#5a5a60'));
              seton(x - 1, y + 1, hex('#5a5a60'));
            }
          }
          break;
        case 'pipes': {
          /* boiler-room pipes running across the thing, a valve wheel on one */
          const cols = [hex('#8a5a3a'), hex('#4a4a52')];
          [0.42, 0.72].forEach((t, i) => {
            const y = b.y0 + Math.round(Hd * t);
            for (let x = b.x0; x <= b.x1; x++)
              if (on(x, y)) {
                if (R === 1) {
                  c.set(x, y, cols[i]);
                  if (on(x, y + 1)) c.set(x, y + 1, D(cols[i]));
                  if ((x - b.x0) % 9 === 4) c.set(x, y - 1, L(cols[i])); // a joint
                } else {
                  const joint = (x - b.x0) % (9 * R) < 2;
                  for (let q = 0; q < 2 * R; q++) seton(x, y + q, q === 0 ? L(cols[i]) : q === 2 * R - 1 ? D(cols[i]) : joint ? mix(cols[i], 0.85) : cols[i]);
                  if (joint) seton(x, y - 1, L(cols[i]));
                }
              }
          });
          const vx = b.x0 + Math.round(Wd * 0.7),
            vy = b.y0 + Math.round(Hd * 0.42) - 2 * R;
          if (R === 1) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) seton(vx + dx, vy + dy, hex('#8a2a22'));
          else
            for (let t = 0; t < 16; t++) {
              const a2 = (t / 16) * Math.PI * 2;
              seton(Math.round(vx + Math.cos(a2) * 2.5), Math.round(vy + Math.sin(a2) * 2.5), t < 8 ? hex('#a83a2e') : hex('#7a2a22'));
            }
          break;
        }
        case 'heat':
          /* the glow of a furnace from below, and cracks of fire in it */
          for (let x = b.x0; x <= b.x1; x++) for (let y = b.y1 - 3 * R; y <= b.y1; y++) if (on(x, y) && (x + y) % 2 === 0) c.set(x, y, blend(c.get(x, y), hex('#d9602b'), y > b.y1 - 2 * R ? 0.5 : 0.3));
          for (let k = 0; k < 2; k++) {
            let x = b.x0 + 2 * R + Math.floor(r() * Math.max(1, Wd - 4 * R)),
              y = b.y1 - 2 * R;
            for (let s2 = 0; s2 < Math.min(8 * R, Hd - 3 * R); s2++, y--) {
              seton(x, y, s2 % (3 * R) ? hex('#d9602b') : hex('#e9a64a'));
              if (r() < 0.5 / R + 0.25) x += r() < 0.5 ? -1 : 1;
            }
          }
          break;
        default:
          throw new Error('haunts: no such detail ' + d);
      }
    }
  }

  /* ---------- small things ----------
   * Pixel art in text: one letter one pixel; standing on the row yb they are put at. `lit` replaces colours when the
   * thing they stand on is used (a lamp lit, a radio on). */
  const PROPS = {
    radio: [['.e....', 'aaaaaa', 'abbcca', 'abbdda'], { a: '#5a4d42', b: '#7f766a', c: '#2a2630', d: '#3a3530', e: '#8b8e98' }, { c: '#c8a050', d: '#8a6a30' }],
    cbradio: [['......e', 'aaaaa.e', 'abcca.f', 'aaaaaff'], { a: '#3a3a40', b: '#5a5a60', c: '#2a2630', e: '#8b8e98', f: '#2a2830' }, { b: '#d2392c', c: '#c8a050' }],
    walkie: [['e..', 'e..', 'aa.', 'ba.', 'aa.'], { a: '#3a3a40', b: '#5a5a60', e: '#2a2830' }, { b: '#5fb86a' }],
    clock: [['b..b', 'aaaa', 'acca', 'aaaa'], { a: '#9a7a34', b: '#6f5825', c: '#d8d0b4' }],
    clockradio: [['aaaaaa', 'abccba', 'aaaaaa'], { a: '#5e3a22', b: '#3a2a1e', c: '#2a2630' }, { c: '#d2392c' }],
    phone: [['.aaa.', 'aabaa', 'aaaaa'], { a: '#2b2a30', b: '#8b8e98' }],
    phoneR: [['.aaa.', 'aabaa', 'aaaaa'], { a: '#8a3a2e', b: '#c8bea3' }],
    lamp: [['.bbb.', 'bbbbb', 'bbbbb', '..a..', '..a..', '.aaa.'], { a: '#9a7a34', b: '#b8a982' }, { b: '#e2cf7a' }],
    lampG: [['.bbb.', 'bbbbb', '..a..', '..a..', '.aaa.'], { a: '#4a4a55', b: '#4d6b4a' }, { b: '#a8d08a' }],
    lantern: [['.a.', 'aaa', 'aba', 'aba', 'aaa'], { a: '#3a3a40', b: '#6f7b7a' }, { b: '#e9c45a' }],
    lanternR: [['.a.', 'aaa', 'aba', 'aba', 'aaa'], { a: '#8a3a2e', b: '#6f7b7a' }, { b: '#e9c45a' }],
    candle: [['.', 'a', 'a', 'a'], { a: '#d8d0b4' }, { '.': null }],
    candles: [['a.a.a', 'a.a.a', 'aaaaa'], { a: '#d8d0b4' }],
    tvsmall: [['..e...', 'aaaaaa', 'abbbca', 'abbbca', 'aaaaaa'], { a: '#5a5048', b: '#1e2a30', c: '#8b8e98', e: '#8b8e98' }, { b: '#9fb8bc' }],
    tvstatic: [['aaaaaa', 'abdbca', 'adbdca', 'aaaaaa'], { a: '#3a3a40', b: '#1e2a30', c: '#8b8e98', d: '#2e3a40' }, { b: '#c8d0d0', d: '#7c8a8e' }],
    books: [['aaaa.', 'bbbbb', 'ccccc'], { a: '#6b2332', b: '#2e4835', c: '#8a6a3a' }],
    booksup: [['ab.d', 'abcd', 'abcd', 'abcd'], { a: '#6b2332', b: '#2e4835', c: '#8a6a3a', d: '#3a3e5a' }],
    bookopen: [['aa.aa', 'abbba'], { a: '#c8bea3', b: '#8a7a5a' }],
    jar: [['bbb', 'aca', 'aaa'], { a: '#7c9070', b: '#8a6a3a', c: '#a8b89a' }],
    jars: [['bbb.bbb', 'aca.ddd', 'aaa.ddd'], { a: '#7c9070', b: '#8a6a3a', c: '#a8b89a', d: '#8a5a3a' }],
    bottle: [['a', 'a', 'bb', 'bb', 'bb'], { a: '#3f5a3a', b: '#2e4835' }],
    bottles: [['.a..c', '.a..c', 'bb.dd', 'bbedd', 'bbedd'], { a: '#3f5a3a', b: '#2e4835', c: '#7a5a30', d: '#5a3a20', e: '#8a8a7a' }],
    whiskey: [['.a', 'bb', 'bc', 'bb'], { a: '#5a3a20', b: '#8a5a2a', c: '#b88a4a' }],
    mug: [['aa.', 'aab', 'aa.'], { a: '#c8bea3', b: '#a89e83' }],
    mugs: [['aa.cc', 'aa.cc'], { a: '#c8bea3', c: '#8a3a2e' }],
    plates: [['aaaaaa', 'bbbbbb'], { a: '#d8d0b4', b: '#a8a088' }],
    bowl: [['aaaaa', '.aaa.'], { a: '#9a8a6a' }],
    fruit: [['.c.d.', 'aaaaa', '.aaa.'], { a: '#9a8a6a', c: '#6b2332', d: '#7c6a2a' }],
    vase: [['b.b', '.b.', 'aaa', '.a.', 'aaa'], { a: '#5f6b7a', b: '#6a5a3a' }],
    plant: [['b.b.b', '.bbb.', '..b..', '.aaa.', '.aaa.'], { a: '#8a4f36', b: '#4f6b3c' }],
    deadplant: [['b...b', '.b.b.', '..b..', '.aaa.', '.aaa.'], { a: '#8a4f36', b: '#6a5a3a' }],
    skull: [['.aaa.', 'abaab', 'aaaaa', '.a.a.'], { a: '#d8d0b4', b: '#3a3530' }],
    cowskull: [['a.....a', 'aa.b.aa', '.bbbbb.', '..bcb..', '..bbb..'], { a: '#b8ae94', b: '#d8d0b4', c: '#3a3530' }],
    bones: [['a....a', '.aaaa.', 'a....a'], { a: '#d8d0b4' }],
    antlers: [['a.a.a.a', '.aa.aa.', '..aaa..', '...b...'], { a: '#a89474', b: '#6b4630' }],
    pumpkin: [['...b..', '.aaaa.', 'aacaca', 'aaaaaa', '.aaaa.'], { a: '#b8642a', b: '#4f6b3c', c: '#7a3a18' }, { c: '#e9c45a' }],
    pumpkinS: [['..b.', '.aa.', 'aaaa', '.aa.'], { a: '#b8642a', b: '#4f6b3c' }],
    gourds: [['.b...', 'aa.cc', 'aa.cc'], { a: '#a8903a', b: '#4f6b3c', c: '#7c6a2a' }],
    candybowl: [['bcdbc', 'aaaaa', '.aaa.'], { a: '#8a3a2e', b: '#b8642a', c: '#d8d0b4', d: '#5a4a7a' }],
    reels: [['aa.aa', 'aba.ab', 'aa.aa', 'ccccc'], { a: '#3a3a40', b: '#8b8e98', c: '#5a5048' }],
    tape: [['.aaaaa.', 'abaabaa', 'aaaaaaa', 'acccdca'], { a: '#4a4a52', b: '#8b8e98', c: '#2a2830', d: '#9a7a34' }, { d: '#d2392c' }],
    boombox: [['..dddd..', 'aaaaaaaa', 'abbaacca', 'abbaacca', 'aaaaaaaa'], { a: '#3a3a40', b: '#2a2830', c: '#2a2830', d: '#8b8e98' }],
    typewriter: [['.bbbb.', 'aaaaaa', 'acacac', 'aaaaaa'], { a: '#2e2e38', b: '#c8bea3', c: '#8b8e98' }],
    terminal: [['aaaaaaa', 'abbbbba', 'abbbbba', 'abbbbba', 'aaaaaaa', 'ccccccc'], { a: '#b9ad92', b: '#1e2a30', c: '#9a8f78' }, { b: '#5fb86a' }],
    papers: [['aaaaab', 'bbaaaa'], { a: '#c8bea3', b: '#a89e83' }],
    map: [['abaaba', 'aabaab'], { a: '#b5a47c', b: '#8a7a5a' }],
    ashtray: [['.a.', 'bbb'], { a: '#5a5048', b: '#8b8e98' }],
    chess: [['a.b.a', 'cccccc', 'dededd'], { a: '#d8d0b4', b: '#2a2830', c: '#5a5a60', d: '#3a3a40', e: '#8b8e98' }, { e: '#d2392c' }],
    flashlight: [['abbbb', 'abbbb'], { a: '#c8bea3', b: '#3a3a40' }, { a: '#e9e2a0' }],
    toolbox: [['.aaa.', 'bbbbbb', 'bcbbcb', 'bbbbbb'], { a: '#4a4a55', b: '#8a3a2e', c: '#5a2a20' }],
    float: [['.a.', 'aba', '.a.'], { a: '#3f6b5a', b: '#8ab8a0' }],
    floats: [['.a..c.', 'aba.cdc', '.a..c.'], { a: '#3f6b5a', b: '#8ab8a0', c: '#3a5a7a', d: '#8aa8c0' }],
    rope: [['.aaa.', 'abbba', '.aaa.'], { a: '#a8904e', b: '#7a6838' }],
    net: [['a.a.a.a', '.a.a.a.', 'aaaaaaa'], { a: '#6a6a5a' }],
    shells: [['a.bb', 'aa.b'], { a: '#d8c0a8', b: '#c8a890' }],
    bell: [['.a.', '.b.', 'bbb', 'bbb', 'bbb'], { a: '#4a4a55', b: '#9a7a34' }],
    puzzle: [['aba', 'bab', 'aba'], { a: '#9a7a34', b: '#3a2a1e' }, { a: '#e9c45a' }],
    musicbox: [['aaaa', 'abba', 'aaaa'], { a: '#5e3a22', b: '#9a7a34' }],
    teddy: [['a..a', 'aaaa', '.ab.', 'aaaa', 'a..a'], { a: '#8a6a3a', b: '#3a2a1e' }],
    doll: [['.a.', 'aba', '.c.', 'ccc', '.c.', 'c.c'], { a: '#c8bea3', b: '#2a2630', c: '#8a5560' }],
    photo: [['aaa', 'aba', 'aca', 'aaa'], { a: '#9a7a34', b: '#8a8a7a', c: '#5a5a50' }],
    towel: [['aaaa', 'bbbb'], { a: '#c8bea3', b: '#a8a088' }],
    toothcup: [['b.c', 'aaa', 'aaa'], { a: '#8aa8b0', b: '#c8bea3', c: '#8a3a2e' }],
    soap: [['aa'], { a: '#d8c8a0' }],
    pills: [['b', 'a', 'a'], { a: '#a8642a', b: '#d8d0b4' }],
    kit: [['aaaaa', 'abcba', 'aaaaa'], { a: '#c8bea3', b: '#c8bea3', c: '#4f6b3c' }],
    deskfan: [['.aaa.', 'aabaa', '.aaa.', '..c..', '.ccc.'], { a: '#8b8e98', b: '#4a4a55', c: '#4a4a55' }],
    binoculars: [['aa.aa', 'aaaaa'], { a: '#2e2e38' }],
    hat: [['.aaa.', 'aaaaa', 'bbbbbbb'], { a: '#5a4d42', b: '#4a3d32' }],
    boots: [['aa.aa.', 'aa.aa.', 'aaaaaa'], { a: '#4a3424' }],
    shoes: [['aa.aa', 'aaaaa'], { a: '#3a2a1e' }],
    sneakers: [['aa.aa', 'bbbbb'], { a: '#c8bea3', b: '#8a3a2e' }],
    cassette: [['aaa', 'bcb'], { a: '#2a2830', b: '#5a5a60', c: '#c8bea3' }],
    keys: [['ab.', '.aa'], { a: '#9a7a34', b: '#c8a050' }],
    gauge: [['.aa.', 'abca', '.aa.'], { a: '#8b8e98', b: '#d8d0b4', c: '#2a2630' }],
    mask: [['aaa', 'bab', 'aaa'], { a: '#c8bea3', b: '#2a2630' }],
    sheetghost: [['.aa.', 'abba', 'aaaa', 'aaaa', 'a.aa'], { a: '#d8d2c4', b: '#2a2630' }],
    gloves: [['aa.aa', 'aa.aa'], { a: '#3a3a40' }],
    helmet: [['.aaa.', 'abbba', 'aaaaa'], { a: '#c8bea3', b: '#3a4a52' }],
    tray: [['aaaaaa'], { a: '#8b8e98' }],
    cards: [['aab', 'bba'], { a: '#d8d0b4', b: '#8a3a2e' }],
    cigs: [['aab', 'aab'], { a: '#c8bea3', b: '#8a3a2e' }],
    sampler: [['aaaa', 'abca', 'acba', 'aaaa'], { a: '#5e3a22', b: '#c8bea3', c: '#8a3a2e' }],
    cross: [['.a.', 'aaa', '.a.', '.a.'], { a: '#9a7a34' }],
    hook: [['a.', 'a.', 'aa', '.a'], { a: '#6a6a70' }],
    chain: [['a', 'b', 'a', 'b', 'a'], { a: '#6a6a70', b: '#4a4a55' }],
    pocketradio: [['....e', 'aaaae', 'abbca', 'adbda', 'aaaaa'], { a: '#3a3a40', b: '#5a5a60', c: '#5a2a2a', d: '#2a2830', e: '#8b8e98' }, { c: '#d2392c', b: '#9a9aa0' }],
    knifeblock: [['.a.a', '.a.a', 'bbbb', 'bbbb'], { a: '#a9adb4', b: '#5a3a26' }],
    petri: [['abab.', 'aaaaa'], { a: '#b8c8c8', b: '#8a2a2a' }],
    drinkbird: [['.ba', '.c.', '.c.', 'ddd'], { a: '#3a3a40', b: '#8a2a2a', c: '#a8c0c8', d: '#5a5a60' }],
    trap: [['aaaaa', 'abbba', 'aaaaa'], { a: '#8a7556', b: '#5a6a5a' }],
    buoy: [['.a.', 'bbb', 'aaa', 'bbb'], { a: '#c8bea3', b: '#8a2e2a' }],
    mic: [['.a.', '.a.', 'bbb'], { a: '#3a3a40', b: '#5a5a60' }],
    oillamp: [['.b.', '.b.', 'aca', 'aaa'], { a: '#9a7a34', b: '#b8c8c8', c: '#6a5a3a' }, { b: '#e9e2a0', c: '#e9c45a' }],
    canister: [['aa', 'bb', 'bb', 'bb'], { a: '#5a5a60', b: '#8b8e98' }],
    candybowl2: [['abaca', '.ddd.'], { a: '#e8c060', b: '#d8d0b4', c: '#b8642a', d: '#3a3a40' }],
    scarecrowhat: [['.aa.', 'aaaa'], { a: '#6a5a3a' }],
    stethoscope: [['a..a', '.aa.', '..b.'], { a: '#3a3a40', b: '#a9adb4' }],
    film: [['aaa', 'aba', 'aaa'], { a: '#3a3a40', b: '#8b8e98' }],
    sample: [['a.a.a', 'b.c.b', 'b.c.b'], { a: '#8b8e98', b: '#b8c8c8', c: '#8a2a2a' }],
  };
  for (const [, pal, lit] of Object.values(PROPS)) {
    for (const k of Object.keys(pal)) pal[k] = pal[k] && hex(pal[k]);
    if (lit) for (const k of Object.keys(lit)) lit[k] = lit[k] && hex(lit[k]);
  }
  const propSize = (name) => {
    const p = PROPS[name];
    if (!p) throw new Error('haunts: no such small thing ' + name);
    return [Math.max(...p[0].map((l) => l.length)), p[0].length];
  };
  /** One small thing standing on the row yb (its bottom row is yb), its left edge at x. */
  function prop(c, name, x, yb, lit = false, flip = false) {
    const [rows, pal, litPal] = PROPS[name] || [];
    if (!rows) throw new Error('haunts: no such small thing ' + name);
    const p = lit && litPal ? { ...pal, ...litPal } : pal;
    if (c.hi) {
      /* drawn at its own size, then doubled with the Scale2x rule so its round and slanted edges come out smooth */
      const [pw, ph] = propSize(name),
        t = kit.canvas(pw, ph);
      O.art(t, 0, 0, rows, p, flip);
      const big = c.R === 2 ? kit.scale2x(t) : null;
      if (big) {
        const X = Math.round(x) * 2,
          Y = (Math.round(yb) - rows.length + 1) * 2;
        for (let j = 0; j < big.h; j++)
          for (let i = 0; i < big.w; i++) {
            const q = big.get(i, j);
            if (q) c.pset(X + i, Y + j, q);
          }
      } else c.stamp(t, x, yb - rows.length + 1);
    } else O.art(c, x, yb - rows.length + 1, rows, p, flip);
    if (name === 'candle' && lit) O.flame(c, x, yb - rows.length, 2);
    if (name === 'candles' && lit) for (const dx of [0, 2, 4]) c.set(x + dx, yb - 3, C.flameLight);
  }
  /** Small things along a top from x0 to x1 (their feet on the row yb): spread out, the first to the left. */
  function props(c, list, x0, x1, yb, lit = false) {
    if (!list || !list.length) return;
    const sizes = list.map(propSize),
      total = sizes.reduce((n, s) => n + s[0], 0),
      room = x1 - x0 + 1,
      gap = list.length > 1 ? Math.max(1, Math.floor((room - total) / (list.length - 1 + (list.length > 2 ? 0 : 1)))) : 0;
    let x = list.length === 1 ? x0 + Math.max(0, Math.floor((room - total) / 2)) : x0 + (list.length > 2 ? 0 : Math.max(0, gap >> 1));
    list.forEach((name, i) => {
      prop(c, name, x, yb, lit);
      x += sizes[i][0] + gap;
    });
  }
  /** How tall the tallest of these small things is (the room they need above a top). */
  const propsH = (list) => (list && list.length ? Math.max(...list.map((n) => propSize(n)[1])) : 0);

  /* ---------- registering a thing ---------- */
  /** How fine the pictures of the ten settings are: 2 picture pixels to a doll pixel each way (HAUNTS_RES=1 draws
   *  them at the stage's own grain, as the rest of the library is). */
  const RES = Number(process.env.HAUNTS_RES || 2);
  const HI = require('./_hi.js')(kit);
  /** A fresh canvas for a part drawn apart and stamped onto c afterwards: as fine as c. */
  const blank = (c, w, h) => (c && c.hi ? HI.blank(c.R, w, h) : kit.canvas(w, h));
  /** A view { w, h, res, draw } drawing fn(c, used) moved right by ox and down by oy, then its wear. w and h here are
   *  doll pixels; the view hands make-big.js its size in picture pixels (RES times that, as every `res` drawing in
   *  tools/make-big.js counts it), so it gets a canvas RES times the size; the view shades and outlines it itself. */
  function view(fn, w, h, ox, oy, used, after) {
    return {
      w: w * RES,
      h: h * RES,
      res: RES,
      draw(c) {
        if (RES > 1) {
          if (c.w !== w * RES || c.h !== h * RES) throw new Error(`haunts: a picture of ${w} x ${h} is drawn on a canvas ${RES} times that size`);
          fn(HI.hi(c, RES, ox, oy, w - ox, h - oy), used);
          HI.smooth(c, RES);
          c.R = RES;
          if (after) after(c, used);
          HI.finish(c, RES);
          return false; // shaded and outlined already
        }
        const { set, get, clear } = c,
          W0 = c.w,
          H0 = c.h;
        if (ox || oy) {
          c.set = (x, y, k) => set(Math.round(x) + ox, Math.round(y) + oy, k);
          c.get = (x, y) => get(x + ox, y + oy);
          c.clear = (x, y) => clear(x + ox, y + oy);
          c.w = w - ox;
          c.h = h - oy;
        }
        let r;
        try {
          r = fn(c, used);
        } finally {
          Object.assign(c, { set, get, clear, w: W0, h: H0 });
        }
        if (after) after(c, used);
        return r;
      },
    };
  }
  /**
   * The four pictures of a thing from what an engine drew: spec = {
   *   w, h, f(c, used)        the main picture and its used state
   *   sw, sh, s(c, used)      the other perspective (left out: f again)
   *   u, su: [l, t, r]        extra room the used pictures need (drawing keeps the base picture's coordinates)
   *   us, sus: [w, h]         or another canvas for the used pictures
   *   top                     rows of room above everything (for small things standing on a top)
   *   base: 'side'            the main picture is the long side
   *   solid                   blocks the way
   * }  meta = { cat, catLabel, name, seed, wear: [...] }
   */
  function build(spec, meta) {
    const T = spec.top || 0,
      side = spec.s || spec.f,
      sw = spec.s ? spec.sw : spec.sw || spec.w,
      sh = spec.sh || spec.h,
      wearOf = (k) => (c, used) => {
        wear(c, used && meta.usedWear ? [...(meta.wear || []), ...meta.usedWear] : meta.wear, meta.seed + k, used);
        deco(c, used && meta.usedDeco ? [...(meta.deco || []), ...meta.usedDeco] : meta.deco, meta.seed + k * 7);
      };
    const mkv = (fn, w, h, pad, used, k) => {
      const [l, t, r] = pad || [0, 0, 0];
      return view(fn, w + l + r, h + t + T, l, t + T, used, wearOf(k));
    };
    const usedF = spec.us ? view(spec.f, spec.us[0], spec.us[1] + T, 0, T, true, wearOf(2)) : mkv(spec.f, spec.w, spec.h, spec.u, true, 2);
    const susz = spec.sus || (!spec.s && spec.us ? spec.us : null);
    const sideUsed = susz ? view(side, susz[0], susz[1] + T, 0, T, true, wearOf(3)) : mkv(side, sw, sh, spec.su || (spec.s ? null : spec.u), true, 3);
    const base = mkv(spec.f, spec.w, spec.h, null, false, 0),
      sideV = mkv(side, sw, sh, null, false, 1);
    for (const [k, v] of [
      ['main', base],
      ['side', sideV],
      ['used', usedF],
      ['sideUsed', sideUsed],
    ])
      if (v.w > 64 * RES || v.h > 64 * RES) throw new Error(`haunts: ${meta.slug} ${k} is ${v.w / RES} x ${v.h / RES}, larger than 64 x 64`);
    return {
      cat: meta.cat,
      catLabel: meta.catLabel,
      name: meta.name,
      w: base.w,
      h: base.h,
      res: RES,
      solid: spec.solid !== false,
      draw: base.draw,
      views: {
        ...(spec.base === 'side' ? { base: 'side' } : {}),
        side: sideV,
        used: usedF,
        sideUsed,
      },
    };
  }

  return { ...O, D, L, M, asMat, isMat, col, fill, slab, sunk, raised, pull, legs, grille, dial, W, wear, deco, tops, bounds, blotch, PROPS, prop, props, propsH, propSize, view, build, seedOf, blank, RES };
};
