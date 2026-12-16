/*
 * Chairs with a frame you can see, benches and loungers: dining chairs (ladder, spindle, panel, padded, chrome,
 * bentwood, folding, shell), office chairs (swivel, banker's), stools, rocking chairs, Adirondack, webbed lawn
 * chairs, deck chairs, director's chairs, benches and pews, and the long patio chaise.
 *
 *   style        one of the above (chair); bench: 'plank' | 'back' | 'pew' | 'picnic'
 *   wood / frame the frame;  fab: the seat and back cover (padded, sling, webbing);  seat: 'wood' | 'rush' | 'pad'
 *   slats        how many back slats or spindles;  arms: true
 *   used         'tipped' (knocked over) | 'coat' | 'rope' (somebody was tied to it) | 'broken' | 'spun' | 'folded' |
 *                'rock' | 'reclined' | 'towel' | 'blood' | 'pulled'
 */
module.exports = (kit, H) => {
  const { C, hex, mix, rnd, canvas } = kit;
  const { D, L, fill, legs, asMat } = H;
  const ROPE = hex('#a8904e'),
    CASTER = hex('#2a2830');

  /** The picture drawn by fn, turned a quarter onto its side and lying on the floor of c (a thing knocked over). */
  function toppled(c, fn, w, h, dir = 1) {
    const t = H.blank(c, w, h);
    fn(t);
    if (c.hi) {
      /* the same turn, picture pixel by picture pixel */
      const R = c.R,
        W = w * R,
        Hh = h * R,
        CW = c.w * R,
        CH = c.h * R;
      for (let y = 0; y < Hh; y++)
        for (let x = 0; x < W; x++) {
          const p = t.pget(x, y);
          if (!p) continue;
          if (dir > 0) c.pset(y, CH - 1 - (W - 1 - x) - R, p);
          else c.pset(CW - 1 - y, CH - 1 - x - R, p);
        }
      return;
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = t.get(x, y);
        if (!p) continue;
        /* turn so that the back lies on the floor: x' = y, y' = (w-1-x) when dir 1 */
        if (dir > 0) c.set(y, c.h - 1 - (w - 1 - x) - 1, p);
        else c.set(c.w - 1 - y, c.h - 1 - x - 1, p);
      }
  }
  /** A stool's legs: two at the back, straight and in shadow; two in front spreading a little to the floor; and the
   *  ring a foot rests on, joined to the front legs at their height. base 'post': one post on a plate instead. */
  function stoolLegs(c, w, sy, fy, k, seatH, base) {
    if (base === 'post') {
      /* one steel post bolted to the floor on a round plate, a foot ring round it (a ship's galley stool) */
      const m = w >> 1,
        ring = fy - Math.max(3, (seatH >> 1) - 1);
      c.rect(m - 1, sy + 1, m, fy - 1, k);
      c.col(m - 1, sy + 1, fy - 1, L(k));
      c.rect(m - 3, fy - 1, m + 2, fy, D(k));
      c.row(fy - 1, m - 3, m + 2, k);
      c.set(m - 3, fy, D(D(k)));
      c.set(m + 2, fy, D(D(k)));
      c.row(ring, m - 3, m + 2, D(k));
      c.row(ring - 1, m - 3, m + 2, L(k));
      return;
    }
    const sp = fy - sy > 8 ? 2 : 1,
      at = (y) => Math.round(((y - sy - 1) / Math.max(1, fy - sy - 1)) * sp),
      ring = fy - Math.max(2, (seatH >> 1) - 1);
    c.col(3, sy + 1, fy, D(k));
    c.col(w - 4, sy + 1, fy, D(k));
    c.line(2, sy + 1, 2 - sp, fy, k);
    c.line(w - 3, sy + 1, w - 3 + sp, fy, k);
    c.row(ring, 2 - at(ring), w - 3 + at(ring), D(k));
    c.row(ring - 1, 3 - at(ring), w - 4 + at(ring), L(k));
  }
  const prep = (p, d) => {
    const q = { ...d, ...p };
    q.wood = asMat(q.wood || q.frame || C.wood);
    q.fab = asMat(q.fab || q.wood);
    return q;
  };

  /* ---------- a chair from the front ---------- */
  function chairFront(c, p, used) {
    const { w } = p,
      fy = p.h - 2,
      sy = fy - p.seatH,
      by = 1 + (p.backLow || 0),
      wd = p.wood,
      k = wd.c,
      F = p.fab,
      S = p.seed;
    const post = (x, y0, y1) => {
      c.col(x, y0, y1, k);
      c.set(x, y0, L(k));
    };
    const seatBoard = (y, pad) => {
      if (pad || p.seat === 'pad') {
        fill(c, 1, y - 1, w - 2, y + 1, F, S + 2);
        c.row(y - 1, 2, w - 3, L(F.c));
        c.set(1, y - 1, null);
        c.set(w - 2, y - 1, null);
        c.row(y + 1, 1, w - 2, D(F.c));
        c.row(y + 2, 1, w - 2, D(k));
      } else if (p.seat === 'rush') {
        fill(c, 1, y, w - 2, y + 1, H.M(hex('#a8904e'), 'wicker'), S + 2);
        c.row(y + 2, 1, w - 2, D(k));
      } else {
        c.rect(1, y, w - 2, y + 1, k);
        c.row(y, 1, w - 2, L(k));
        c.row(y + 2, 2, w - 3, D(k));
      }
    };
    switch (p.style) {
      case 'spindle': {
        legs(c, [2, w - 3], sy + 2, fy, 'splay', wd, 1);
        for (let x = 1; x <= w - 2; x++) {
          const d = Math.abs(x - (w - 1) / 2) / ((w - 1) / 2);
          c.set(x, by + Math.round(d * d * 3), k);
          c.set(x, by + 1 + Math.round(d * d * 3), D(k));
        }
        for (let x = 2; x < w - 2; x += 2) c.col(x, by + 2 + (Math.abs(x - w / 2) > w / 3 ? 1 : 0), sy - 1, k);
        seatBoard(sy, false);
        c.row(sy - 1, 1, w - 2, k);
        break;
      }
      case 'panel':
      case 'padded': {
        post(1, by, fy);
        post(w - 2, by, fy);
        if (p.style === 'panel') {
          H.slab(c, 2, by + 1, w - 3, sy - 2, wd, S + 3);
          H.sunk(c, 3, by + 3, w - 4, sy - 4, wd, S + 4);
          c.row(by, 1, w - 2, L(k));
        } else {
          c.row(by, 1, w - 2, k);
          c.row(by, 2, w - 3, L(k));
          fill(c, 2, by + 1, w - 3, sy - 2, F, S + 3);
          c.row(by + 1, 2, w - 3, L(F.c));
          if (p.tuft) for (let y = by + 3; y < sy - 2; y += 3) c.set(w >> 1, y, D(F.c));
        }
        seatBoard(sy, p.style === 'padded');
        legs(c, [2, w - 3], sy + 3, fy, p.legs || 'taper', wd, 1);
        c.row(fy - 3, 2, w - 3, D(k));
        break;
      }
      case 'chrome': {
        const m = asMat(p.frame || H.M('#a9adb4'));
        c.col(2, by + 2, fy, m.c);
        c.col(w - 3, by + 2, fy, m.c);
        fill(c, 1, by, w - 2, by + 5, F, S + 3);
        c.row(by, 2, w - 3, L(F.c));
        c.clear(1, by);
        c.clear(w - 2, by);
        c.row(by + 5, 2, w - 3, D(F.c));
        fill(c, 1, sy - 1, w - 2, sy + 1, F, S + 4);
        c.row(sy - 1, 2, w - 3, L(F.c));
        c.row(sy + 2, 2, w - 3, m.c);
        c.set(2, fy, L(m.c));
        break;
      }
      case 'bentwood': {
        c.oval(2, by, w - 3, sy - 1, k);
        c.oval(4, by + 2, w - 5, sy - 3, null);
        for (let y = by + 2; y <= sy - 3; y++) for (let x = 4; x <= w - 5; x++) if (((x - (w - 1) / 2) / ((w - 7) / 2)) ** 2 + ((y - (by + sy - 1) / 2) / ((sy - by - 4) / 2)) ** 2 <= 1) c.clear(x, y);
        c.oval(1, sy - 1, w - 2, sy + 2, k);
        c.row(sy - 1, 3, w - 4, L(k));
        legs(c, [2, w - 3], sy + 3, fy, 'splay', wd, 1);
        c.row(fy - 3, 2, w - 3, D(k));
        break;
      }
      case 'folding': {
        const m = asMat(p.frame || H.M('#6a6a62'));
        c.col(1, by, fy, m.c);
        c.col(w - 2, by, fy, m.c);
        fill(c, 1, by, w - 2, by + 4, asMat(p.fab || m), S + 3);
        c.row(by, 1, w - 2, L(m.c));
        c.rect(1, sy, w - 2, sy + 1, (p.fab ? F : m).c);
        c.row(sy, 1, w - 2, L((p.fab ? F : m).c));
        c.row(fy - 4, 2, w - 3, D(m.c));
        break;
      }
      case 'shell': {
        const m = asMat(p.frame || H.M('#6a6a70'));
        c.rect(2, by + 1, w - 3, sy - 1, F.c);
        c.row(by, 3, w - 4, L(F.c));
        c.col(2, by + 1, sy, L(F.c));
        c.rect(1, sy - 1, w - 2, sy + 1, F.c);
        c.row(sy - 1, 1, w - 2, L(F.c));
        c.row(sy + 1, 1, w - 2, D(F.c));
        legs(c, [2, w - 3], sy + 2, fy, p.legs || 'hairpin', m, 1);
        break;
      }
      case 'swivel':
      case 'banker': {
        const m = asMat(p.frame || H.M('#3a3a40'));
        /* five-star base on casters, a column, the seat, the back on its stem */
        const base = fy - 1;
        c.row(base, 2, w - 3, m.c);
        c.row(base - 1, (w >> 1) - 2, (w >> 1) + 1, m.c);
        for (const x of [1, w >> 1, w - 2]) c.set(x, fy, CASTER);
        c.col((w >> 1) - 1, sy + 2, base - 1, m.c);
        c.col(w >> 1, sy + 2, base - 1, D(m.c));
        if (p.style === 'banker') {
          c.rect(1, sy - 1, w - 2, sy + 1, k);
          c.row(sy - 1, 1, w - 2, L(k));
          for (let x = 2; x < w - 2; x += 2) c.col(x, by + 2, sy - 2, k);
          c.rect(1, by, w - 2, by + 1, k);
          c.row(by, 2, w - 3, L(k));
          c.clear(1, by);
          c.clear(w - 2, by);
          c.col(1, by + 2, sy - 1, k);
          c.col(w - 2, by + 2, sy - 1, k);
        } else {
          fill(c, 1, sy - 1, w - 2, sy + 1, F, S + 3);
          c.row(sy - 1, 2, w - 3, L(F.c));
          c.row(sy + 1, 1, w - 2, D(F.c));
          c.clear(1, sy - 1);
          c.clear(w - 2, sy - 1);
          c.col(w >> 1, by + 6, sy - 2, m.c);
          fill(c, 2, by, w - 3, by + 6, F, S + 4);
          c.row(by, 3, w - 4, L(F.c));
          c.col(2, by + 1, by + 6, L(F.c));
          c.clear(2, by);
          c.clear(w - 3, by);
          if (p.arms) {
            c.col(1, sy - 4, sy - 2, m.c);
            c.col(w - 2, sy - 4, sy - 2, m.c);
            c.set(1, sy - 4, L(m.c));
          }
        }
        break;
      }
      case 'stool': {
        stoolLegs(c, w, sy, fy, k, p.seatH, p.base);
        c.rect(1, sy - 1, w - 2, sy, k);
        c.row(sy - 1, 1, w - 2, L(k));
        if (p.seat === 'pad') {
          fill(c, 1, sy - 2, w - 2, sy - 1, F, S + 3);
          c.row(sy - 2, 2, w - 3, L(F.c));
        }
        break;
      }
      case 'director': {
        const cv = F;
        c.col(1, by, sy, k);
        c.col(w - 2, by, sy, k);
        c.set(1, by, L(k));
        c.set(w - 2, by, L(k));
        fill(c, 2, by + 1, w - 3, by + 4, cv, S + 3);
        c.row(by + 1, 2, w - 3, L(cv.c));
        c.rect(0, sy - 3, 2, sy - 2, k);
        c.rect(w - 3, sy - 3, w - 1, sy - 2, k);
        c.row(sy - 3, 0, 2, L(k));
        c.rect(1, sy, w - 2, sy + 1, cv.c);
        c.row(sy, 1, w - 2, L(cv.c));
        c.line(2, sy + 2, w - 3, fy, k);
        c.line(w - 3, sy + 2, 2, fy, D(k));
        break;
      }
      case 'adirondack': {
        /* a fan of wide slats, the flat broad arms, the low seat */
        const n = p.slats || 5,
          sw2 = Math.floor((w - 6) / n);
        for (let i = 0; i < n; i++) {
          const x0 = 3 + i * sw2,
            d = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1),
            t = by + Math.round(d * 3);
          c.rect(x0, t, x0 + sw2 - 2, sy - 1, k);
          c.col(x0, t, sy - 1, L(k));
          c.set(x0 + sw2 - 2, t, D(k));
        }
        c.rect(0, sy - 3, 3, sy - 2, k);
        c.rect(w - 4, sy - 3, w - 1, sy - 2, k);
        c.row(sy - 3, 0, 3, L(k));
        c.row(sy - 3, w - 4, w - 1, L(k));
        c.rect(1, sy, w - 2, sy + 1, k);
        c.row(sy, 1, w - 2, L(k));
        c.rect(1, sy - 1, 2, fy, k);
        c.rect(w - 3, sy - 1, w - 2, fy, k);
        c.col(1, sy - 1, fy, L(k));
        break;
      }
      case 'lawn': {
        /* aluminium tube and woven webbing */
        const m = asMat(p.frame || H.M('#a9adb4'));
        const web = asMat(p.fab || H.M('#3f6b5a', 'gingham', '#c8c0a8', '#2a4a3a'));
        fill(c, 2, by + 1, w - 3, sy - 1, web, S + 3);
        fill(c, 2, sy, w - 3, sy + 2, web, S + 4);
        c.col(1, by, fy, m.c);
        c.col(w - 2, by, fy, m.c);
        c.row(by, 1, w - 2, m.c);
        c.row(sy - 4, 0, 2, m.c);
        c.row(sy - 4, w - 3, w - 1, m.c);
        c.set(0, sy - 3, m.c);
        c.set(w - 1, sy - 3, m.c);
        c.row(fy, 1, w - 2, m.c);
        break;
      }
      case 'deck': {
        const cv = asMat(p.fab || H.M('#8a3a2a', 'wide', '#c8b48a'));
        c.col(1, by, fy, k);
        c.col(w - 2, by, fy, k);
        c.row(by, 1, w - 2, k);
        fill(c, 2, by + 1, w - 3, sy + 2, cv, S + 3);
        c.row(sy + 2, 2, w - 3, D(cv.c));
        c.row(fy - 2, 1, w - 2, D(k));
        break;
      }
      case 'ladder':
      default: {
        post(1, by, fy);
        post(w - 2, by, fy);
        c.set(1, by - 1 < 0 ? 0 : by, L(L(k)));
        c.set(w - 2, by, L(L(k)));
        const n = p.slats || 3,
          gap = Math.max(2, Math.floor((sy - by - 3) / n));
        for (let i = 0; i < n; i++) {
          const y = by + 1 + i * gap;
          c.row(y, 2, w - 3, L(k));
          c.row(y + 1, 2, w - 3, k);
        }
        seatBoard(sy, false);
        legs(c, [2, w - 3], sy + 3, fy, 'taper', wd, 1);
        c.row(fy - 3, 2, w - 3, D(k));
      }
    }
    if (p.arms && !['swivel', 'director', 'adirondack', 'lawn'].includes(p.style)) {
      c.rect(0, sy - 4, 1, sy - 3, k);
      c.rect(w - 2, sy - 4, w - 1, sy - 3, k);
      c.row(sy - 4, 0, 1, L(k));
      c.col(1, sy - 2, sy - 1, k);
      c.col(w - 2, sy - 2, sy - 1, k);
    }
    if (used) chairUsed(c, p, 'f', sy, by, fy, w);
    if (p.x) p.x(c, p, 'f', used, { sy, by, fy });
  }
  function chairUsed(c, p, view, sy, by, fy, w) {
    const S = p.seed;
    switch (p.used) {
      case 'coat': {
        const m = asMat(p.coat || H.M('#4a4a3a'));
        const x0 = view === 'f' ? 1 : 0,
          x1 = view === 'f' ? w - 2 : 4;
        fill(c, x0, by + 1, x1, sy + 3, m, S + 20);
        c.row(by + 1, x0 + 1, x1 - 1, L(m.c));
        for (let x = x0 + 2; x < x1; x += 3) c.col(x, by + 3, sy + 3, D(m.c));
        c.clear(x0, sy + 3);
        break;
      }
      case 'rope': {
        for (const y of [by + 4, sy - 2, sy + 3]) c.row(y, view === 'f' ? 0 : 0, view === 'f' ? w - 1 : w - 1, ROPE);
        c.set(view === 'f' ? w >> 1 : 1, sy + 4, ROPE);
        c.set(view === 'f' ? (w >> 1) + 1 : 2, sy + 5, ROPE);
        break;
      }
      case 'blood': {
        H.blotch(c, w >> 1, sy, 2, 1, C.blood, rnd(S + 21), 0.2);
        c.set((w >> 1) + 1, sy + 2, C.blood);
        c.set((w >> 1) + 1, sy + 3, hex('#5e1414'));
        break;
      }
      case 'broken': {
        c.clearRect(w - 4, fy - 3, w - 1, fy);
        c.set(w - 3, fy - 3, hex('#c8b48a'));
        break;
      }
      case 'spun':
        H.motion(c, [[0, sy - 3, 0, sy - 1], [w - 1, sy - 3, w - 1, sy - 1]], hex('#8a8a82'));
        break;
      case 'towel': {
        const m = asMat(p.towel || H.M('#8a3a3a', 'hstripe', '#c8bea3'));
        fill(c, view === 'f' ? 2 : 1, by + 1, view === 'f' ? w - 3 : 4, sy, m, S + 22);
        break;
      }
      default:
    }
  }
  /* ---------- a chair from the side ---------- */
  function chairSide(c, p, used) {
    const sw = p.sw,
      fy = p.h - 2,
      sy = fy - p.seatH,
      by = 1 + (p.backLow || 0),
      k = p.wood.c,
      F = p.fab,
      S = p.seed;
    switch (p.style) {
      case 'swivel':
      case 'banker': {
        const m = asMat(p.frame || H.M('#3a3a40')).c;
        c.row(fy - 1, 1, sw - 2, m);
        c.set(1, fy, CASTER);
        c.set(sw - 2, fy, CASTER);
        c.col((sw >> 1) - 1, sy + 2, fy - 2, m);
        if (p.style === 'banker') {
          c.rect(1, sy - 1, sw - 2, sy + 1, k);
          c.row(sy - 1, 1, sw - 2, L(k));
          c.col(1, by, sy - 1, k);
          c.col(2, by, sy - 1, D(k));
          c.set(1, by, L(k));
        } else {
          fill(c, 1, sy - 1, sw - 2, sy + 1, F, S + 3);
          c.row(sy - 1, 1, sw - 2, L(F.c));
          c.col(2, by + 6, sy - 2, m);
          fill(c, 1, by, 3, by + 6, F, S + 4);
          c.row(by, 1, 2, L(F.c));
        }
        if (p.arms) {
          c.row(sy - 4, 3, sw - 3, m);
          c.col(sw - 4, sy - 3, sy - 2, m);
        }
        break;
      }
      case 'director': {
        c.rect(1, by, 2, sy, k);
        c.row(sy - 3, 1, sw - 2, k);
        c.row(sy - 4, 1, sw - 2, L(k));
        c.col(sw - 2, sy - 3, fy, k);
        c.col(1, sy, fy, k);
        c.row(sy, 2, sw - 3, F.c);
        c.row(fy - 3, 1, sw - 2, D(k));
        break;
      }
      case 'adirondack': {
        /* the slanted back and the long sloping seat, the arm flat on top */
        c.poly([[1, sy + 1], [3, by], [6, by], [5, sy + 1]], k);
        c.line(2, sy, 4, by, L(k));
        c.rect(1, sy - 3, sw - 2, sy - 2, k);
        c.row(sy - 3, 1, sw - 2, L(k));
        c.line(3, sy + 1, sw - 2, sy - 1, k);
        c.line(3, sy + 2, sw - 2, sy, D(k));
        c.rect(sw - 3, sy - 1, sw - 2, fy, k);
        c.line(2, sy + 2, 3, fy, k);
        c.row(fy - 2, 3, sw - 3, D(k));
        break;
      }
      case 'lawn': {
        const m = asMat(p.frame || H.M('#a9adb4')).c,
          web = asMat(p.fab || H.M('#3f6b5a', 'gingham', '#c8c0a8', '#2a4a3a'));
        c.line(2, by, 3, sy, m);
        c.line(3, sy, sw - 2, sy, m);
        c.line(sw - 2, sy, sw - 3, fy, m);
        c.line(3, sy, 1, fy, m);
        c.row(sy - 4, 3, sw - 3, m);
        c.col(sw - 3, sy - 4, sy, m);
        c.col(3, by + 1, sy - 1, web.c);
        break;
      }
      case 'deck': {
        c.line(1, fy, 4, by, k);
        c.line(4, by, sw - 2, fy, k);
        c.line(2, sy, sw - 3, sy + 2, D(k));
        const cv = asMat(p.fab || H.M('#8a3a2a', 'wide', '#c8b48a'));
        c.line(4, by + 1, 6, sy + 2, cv.c);
        c.line(5, by + 1, 7, sy + 2, L(cv.c));
        break;
      }
      case 'shell': {
        const m = asMat(p.frame || H.M('#6a6a70')).c;
        c.line(1, by, 2, sy, F.c);
        c.line(2, by, 3, sy - 1, F.c);
        c.rect(2, sy - 1, sw - 2, sy, F.c);
        c.row(sy - 1, 3, sw - 2, L(F.c));
        c.line(3, sy + 1, 1, fy, m);
        c.line(sw - 3, sy + 1, sw - 2, fy, m);
        break;
      }
      case 'stool': {
        stoolLegs(c, sw, sy, fy, k, p.seatH, p.base);
        c.rect(1, sy - 1, sw - 2, sy, k);
        c.row(sy - 1, 1, sw - 2, L(k));
        break;
      }
      default: {
        /* rear leg and post, the seat, the front leg: the back leans a little */
        const padded = p.style === 'padded' || p.style === 'chrome',
          m = p.style === 'chrome' ? asMat(p.frame || H.M('#a9adb4')).c : p.style === 'folding' ? asMat(p.frame || H.M('#6a6a62')).c : k;
        c.line(1, by, 2, fy, m);
        c.col(3, sy + 2, fy, m);
        if (p.style !== 'folding') c.col(sw - 3, sy + 2, fy, m);
        else {
          c.line(2, sy + 2, sw - 3, fy, m);
          c.line(sw - 3, sy + 2, 3, fy, D(m));
        }
        if (padded) {
          fill(c, 1, by, 3, sy - 2, F, S + 3);
          c.col(1, by, sy - 2, L(F.c));
          fill(c, 2, sy - 1, sw - 2, sy + 1, F, S + 4);
          c.row(sy - 1, 2, sw - 2, L(F.c));
        } else {
          c.rect(2, sy, sw - 2, sy + 1, p.seat === 'rush' ? hex('#a8904e') : k);
          c.row(sy, 2, sw - 2, L(p.seat === 'rush' ? hex('#a8904e') : k));
          if (p.style === 'spindle' || p.style === 'bentwood') c.col(2, by, sy - 1, k);
          if (p.style === 'panel') c.rect(1, by, 2, sy - 1, k);
        }
        if (p.style !== 'folding') c.row(fy - 3, 2, sw - 3, D(m));
        if (p.arms) {
          c.row(sy - 4, 2, sw - 2, m);
          c.col(sw - 3, sy - 3, sy - 1, m);
        }
      }
    }
    if (p.rockers) {
      for (let x = 0; x < sw; x++) {
        const d = (x - (sw - 1) / 2) / ((sw - 1) / 2);
        c.set(x, fy - Math.round(d * d * 2), k);
      }
    }
    if (used && ['coat', 'rope', 'blood', 'towel'].includes(p.used)) chairUsed(c, p, 's', sy, by, fy, sw);
    if (p.x) p.x(c, p, 's', used, { sy, by, fy });
  }

  function chair(p0) {
    const p = prep(p0, { w: 13, h: 23, sw: 11, seatH: 9, style: 'ladder', used: 'tipped' });
    const spec = { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: H.propsH(p.on) };
    if (p.rockers) {
      /* a rocking chair: the main picture is its side, on its rockers; used, it rocks */
      spec.base = 'side';
      spec.w = p.sw + 4;
      spec.sw = p.w;
      spec.f = (c, u) => {
        const q = { ...p, sw: p.sw + 4 };
        if (u && p.used === 'rock') {
          const t = H.blank(c, q.sw, p.h);
          chairSide(t, q, false);
          if (c.hi) {
            const R = c.R;
            for (let y = 0; y < p.h * R; y++)
              for (let x = 0; x < q.sw * R; x++) {
                const k = t.pget(x, y);
                if (k) c.pset(x + Math.round((p.h * R - y) / 7) - R, y, k);
              }
          } else for (let y = 0; y < p.h; y++) for (let x = 0; x < q.sw; x++) if (t.get(x, y)) c.set(x + Math.round((p.h - y) / 7) - 1, y, t.get(x, y));
          H.motion(c, [[q.sw - 1, 3, q.sw, 5]], hex('#8a8a82'));
        } else chairSide(c, q, u);
      };
      spec.s = (c, u) => chairFront(c, { ...p, rockers: false }, u && p.used !== 'rock');
      return spec;
    }
    spec.f = (c, u) => {
      if (u && p.used === 'tipped') return toppled(c, (t) => chairFront(t, p, false), p.w, p.h);
      chairFront(c, p, u);
    };
    spec.s = (c, u) => {
      if (u && p.used === 'tipped') return toppled(c, (t) => chairSide(t, p, false), p.sw, p.h);
      chairSide(c, p, u);
    };
    if (p.used === 'tipped') {
      spec.us = [p.h + 1, p.w + 1];
      spec.sus = [p.h + 1, p.sw + 1];
    }
    return spec;
  }

  /* ---------- benches ---------- */
  function bench(p0) {
    const p = prep(p0, { w: 32, h: 12, sw: 10, style: 'plank', used: 'on' });
    const back = p.style === 'back' || p.style === 'pew',
      Hh = back ? Math.max(p.h, p.style === 'pew' ? 24 : 20) : p.h;
    const draw = (c, u, W, isSide) => {
      const fy = Hh - 2,
        k = p.wood.c,
        sy = fy - (p.seatH || 7),
        S = p.seed;
      if (!isSide) {
        if (back) {
          if (p.style === 'pew') {
            H.slab(c, 2, 2, W - 3, sy - 1, p.wood, S + 1);
            H.sunk(c, 4, 4, W - 5, sy - 3, p.wood, S + 2);
            c.rect(1, 1, 2, fy, k);
            c.rect(W - 3, 1, W - 2, fy, k);
            c.row(1, 1, 2, L(k));
            c.row(1, W - 3, W - 2, L(k));
          } else {
            for (let y = 2; y < sy - 1; y += 3) {
              c.row(y, 1, W - 2, L(k));
              c.row(y + 1, 1, W - 2, k);
            }
            c.col(2, 1, fy, k);
            c.col(W - 3, 1, fy, k);
            if (p.arms) {
              c.rect(0, sy - 3, 2, sy - 2, k);
              c.rect(W - 3, sy - 3, W - 1, sy - 2, k);
            }
          }
        }
        c.rect(1, sy, W - 2, sy + 1, p.fab && p.pad ? asMat(p.fab).c : k);
        c.row(sy, 1, W - 2, L(p.fab && p.pad ? asMat(p.fab).c : k));
        if (!p.pad) for (let x = 6; x < W - 3; x += 7) c.set(x, sy + 1, D(k));
        if (p.style === 'picnic' || p.legs === 'a') {
          for (const x of [3, W - 4]) {
            c.line(x, sy + 2, x - 2, fy, k);
            c.line(x, sy + 2, x + 2, fy, D(k));
          }
        } else legs(c, W > 28 ? [2, (W >> 1) - 1, W - 4] : [2, W - 4], sy + 2, fy, p.legs || 'block', p.wood, 2);
        if (p.on) H.props(c, p.on, 4, W - 5, sy - 1, u);
        if (u && p.used === 'on' && !p.on) H.props(c, p.usedOn || ['mug', 'papers'], 4, W - 5, sy - 1, u);
      } else {
        c.rect(1, sy, W - 2, sy + 1, k);
        c.row(sy, 1, W - 2, L(k));
        if (back) {
          c.line(1, 1, 2, sy - 1, k);
          c.line(2, 1, 3, sy - 1, D(k));
          if (p.style === 'pew') c.rect(1, 1, 3, fy, k);
        }
        if (p.style === 'picnic' || p.legs === 'a') {
          c.line(2, sy + 2, 1, fy, k);
          c.line(W - 3, sy + 2, W - 2, fy, k);
        } else legs(c, [2, W - 3], sy + 2, fy, p.legs || 'block', p.wood, 1);
        c.row(fy - 2, 2, W - 3, D(k));
      }
      if (u && p.used === 'broken' && !isSide) {
        c.clearRect(W - 6, sy + 2, W - 1, fy);
        c.line(W - 6, sy + 1, W - 2, fy, k);
      }
      if (u && p.used === 'blood' && !isSide) H.blotch(c, W >> 1, sy, 3, 1, C.blood, rnd(S + 3), 0.2);
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { sy, fy });
    };
    return { w: p.w, h: Hh, sw: p.sw, sh: Hh, top: Math.max(H.propsH(p.on), p.used === 'on' ? 5 : 0), f: (c, u) => draw(c, u, p.w, false), s: (c, u) => draw(c, u, p.sw, true) };
  }

  /* ---------- the long patio chaise: its side is the main picture ---------- */
  function chaise(p0) {
    const p = prep(p0, { w: 34, h: 16, sw: 12, used: 'reclined' });
    const k = asMat(p.frame || p.wood).c,
      F = p.fab;
    const prof = (c, u) => {
      const fy = p.h - 2,
        sy = fy - 5,
        up = u && p.used === 'reclined' ? 3 : 8;
      /* the frame and the cushion; the back rest raised at the left */
      c.rect(1, sy, p.w - 2, sy + 1, k);
      fill(c, 8, sy - 2, p.w - 2, sy - 1, F, p.seed);
      c.row(sy - 2, 8, p.w - 2, L(F.c));
      c.poly([[1, sy - 1], [1 + Math.round(up * 0.6), sy - 1 - up], [4 + Math.round(up * 0.6), sy - 1 - up], [8, sy - 1]], F.c);
      c.line(1, sy - 1, 1 + Math.round(up * 0.6), sy - 1 - up, L(F.c));
      legs(c, [2, p.w - 4], sy + 2, fy, p.wheels ? 'caster' : 'block', asMat(k), 1);
      if (p.wheels) c.set(p.w - 3, fy, CASTER);
      if (u && p.used === 'towel') {
        const m = asMat(p.towel || H.M('#8a3a3a', 'hstripe', '#c8bea3'));
        fill(c, 12, sy - 3, 22, sy - 2, m, p.seed + 1);
      }
      if (p.x) p.x(c, p, 'f', u, { sy, fy });
    };
    const end = (c, u) => {
      const fy = p.h - 2,
        sy = fy - 5;
      c.rect(1, sy, p.sw - 2, sy + 1, k);
      fill(c, 1, sy - 2, p.sw - 2, sy - 1, F, p.seed);
      c.row(sy - 2, 1, p.sw - 2, L(F.c));
      if (!(u && p.used === 'reclined')) {
        fill(c, 2, sy - 9, p.sw - 3, sy - 3, F, p.seed + 2);
        c.row(sy - 9, 3, p.sw - 4, L(F.c));
      }
      legs(c, [1, p.sw - 2], sy + 2, fy, 'iron', asMat(k), 1);
      if (p.x) p.x(c, p, 's', u, { sy, fy });
    };
    return { base: 'side', w: p.w, h: p.h, sw: p.sw, sh: p.h, f: prof, s: end };
  }

  H.toppled = toppled; // for the other engines
  return { chair, bench, chaise };
};
