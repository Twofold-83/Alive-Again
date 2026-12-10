/*
 * Drawing at a finer grain (tools/big/haunts): a canvas that takes the engines' coordinates in doll pixels but keeps
 * R x R picture pixels for each one, so a thing is drawn R times as sharp at the same size on the stage.
 *
 * Shapes still land on whole doll pixels, as the engines lay them out. What goes over them is drawn at the finer
 * grain: the pattern of a material (_kit.js fill), a highlight, crease or seam drawn along a face (a row or column
 * over what is already drawn becomes one fine line with a soft edge), a line across something, round and slanted
 * edges, wear and small details. Afterwards the stair-steps of the outline are rounded off (smooth) and the thing
 * gets its own shading and dark outline at the finer grain (finish).
 *
 *   hi(P, R, ox, oy, w, h)   the drawing surface over the picture canvas P (R times the size), moved by ox, oy
 *   blank(R, w, h)           a fresh surface of w x h doll pixels (for a part drawn apart and stamped on)
 *   smooth(P, R)             round the stair-steps of the silhouette
 *   finish(P, R)             the shade down the right-hand edge and the outline
 */
module.exports = (kit) => {
  const { blend, mix, rnd } = kit;
  const K = kit.K;
  const lum = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
  const SOFT = 0.5; // how much of a fine line bleeds into the row beside it

  function hi(P, R, ox = 0, oy = 0, w = P.w / R - ox, h = P.h / R - oy) {
    const PW = P.w,
      PH = P.h,
      px = P.px;
    const put = (x, y, col) => {
      if (x >= 0 && y >= 0 && x < PW && y < PH) px[y * PW + x] = col;
    };
    const at = (x, y) => (x >= 0 && y >= 0 && x < PW && y < PH ? px[y * PW + x] : null);
    const X = (x) => (Math.round(x) + ox) * R,
      Y = (y) => (Math.round(y) + oy) * R;
    const steps = (a, b) => {
      const out = [];
      for (let v = a; v <= b; v++) out.push(Math.round(v));
      return out;
    };
    const block = (x, y, col) => {
      const x0 = X(x),
        y0 = Y(y);
      for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) put(x0 + i, y0 + j, col);
    };
    /* every picture pixel of these doll pixels is drawn already: what goes on them is a mark on a face */
    const solid = (xs, ys) => {
      for (const y of ys)
        for (const x of xs) {
          const x0 = X(x),
            y0 = Y(y);
          for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) if (!at(x0 + i, y0 + j)) return false;
        }
      return true;
    };
    const c = {
      hi: true,
      R,
      P,
      w,
      h,
      ox,
      oy,
      /* picture pixels, counted from this surface's corner */
      pset(x, y, col) {
        if (col) put(ox * R + Math.round(x), oy * R + Math.round(y), col);
      },
      pget(x, y) {
        return at(ox * R + Math.round(x), oy * R + Math.round(y));
      },
      pclear(x, y) {
        put(ox * R + Math.round(x), oy * R + Math.round(y), null);
      },
      set(x, y, col) {
        if (col) block(x, y, col);
      },
      get(x, y) {
        const x0 = X(x),
          y0 = Y(y);
        for (let j = 0; j < R; j++)
          for (let i = 0; i < R; i++) {
            const p = at(x0 + i, y0 + j);
            if (p) return p;
          }
        return null;
      },
      clear(x, y) {
        block(x, y, null);
      },
      clearRect(x0, y0, x1, y1) {
        for (const y of steps(y0, y1)) for (const x of steps(x0, x1)) block(x, y, null);
      },
      rect(x0, y0, x1, y1, col) {
        if (!col) return;
        const xs = steps(x0, x1),
          ys = steps(y0, y1);
        if (!xs.length || !ys.length) return;
        const row = ys.length === 1 && xs.length > 1,
          column = xs.length === 1 && ys.length > 1;
        if ((row || column) && solid(xs, ys)) {
          /* a line along a face: one fine line, light ones on the upper or left edge, dark ones on the lower or right */
          let sum = 0,
            n = 0;
          for (const y of ys)
            for (const x of xs)
              for (let j = 0; j < R; j++)
                for (let i = 0; i < R; i++) {
                  sum += lum(at(X(x) + i, Y(y) + j));
                  n++;
                }
          const light = lum(col) > sum / n + 0.5,
            main = light ? 0 : R - 1;
          for (const y of ys)
            for (const x of xs)
              for (let j = 0; j < R; j++)
                for (let i = 0; i < R; i++) {
                  const k = row ? j : i,
                    x1 = X(x) + i,
                    y1 = Y(y) + j;
                  put(x1, y1, k === main ? col : blend(at(x1, y1), col, SOFT));
                }
          return;
        }
        for (const y of ys) for (const x of xs) block(x, y, col);
      },
      row(y, x0, x1, col) {
        c.rect(x0, y, x1, y, col);
      },
      col(x, y0, y1, col) {
        c.rect(x, y0, x, y1, col);
      },
      box(x0, y0, x1, y1, col) {
        c.rect(x0, y0, x1, y1, col);
        c.row(y0, x0, x1, kit.lite(col));
        c.col(x0, y0, y1, kit.lite(col));
        c.row(y1, x0, x1, kit.dark(col));
        c.col(x1, y0, y1, kit.dark(col));
      },
      frame(x0, y0, x1, y1, col) {
        c.row(y0, x0, x1, col);
        c.row(y1, x0, x1, col);
        c.col(x0, y0, y1, col);
        c.col(x1, y0, y1, col);
      },
      /** A line: over a face a fine one, out in the open a full doll pixel thick — at the finer grain either way. */
      line(x0, y0, x1, y1, col) {
        if (!col) return;
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
        let over = true;
        for (let i = 0; i <= n && over; i++) if (!c.get(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) over = false;
        const hh = (R - 1) / 2,
          A = X(x0) + hh,
          B = Y(y0) + hh,
          Cx = X(x1) + hh,
          Dy = Y(y1) + hh,
          N = Math.max(Math.abs(Cx - A), Math.abs(Dy - B)) || 1;
        for (let i = 0; i <= N; i++) {
          const x = A + ((Cx - A) * i) / N,
            y = B + ((Dy - B) * i) / N;
          if (over) put(Math.round(x), Math.round(y), col);
          else for (let j = 0; j < R; j++) for (let k = 0; k < R; k++) put(Math.round(x - hh) + k, Math.round(y - hh) + j, col);
        }
      },
      /** A filled ellipse inside the box x0..x1, y0..y1: round at the finer grain. */
      oval(x0, y0, x1, y1, col) {
        if (!col) return;
        const A = X(x0),
          B = Y(y0),
          Cx = X(x1) + R - 1,
          Dy = Y(y1) + R - 1;
        const cx = (A + Cx) / 2,
          cy = (B + Dy) / 2,
          rx = (Cx - A + 1) / 2,
          ry = (Dy - B + 1) / 2;
        for (let y = B; y <= Dy; y++) for (let x = A; x <= Cx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04) put(x, y, col);
      },
      /** A filled shape from corner points (the centres of doll pixels): its slanted edges at the finer grain. */
      poly(pts, col) {
        if (!col || !pts.length) return;
        const hh = (R - 1) / 2,
          q = pts.map(([x, y]) => [(x + ox) * R + hh, (y + oy) * R + hh]),
          ys = q.map((p) => p[1]),
          lo = Math.min(...ys),
          hiY = Math.max(...ys);
        for (let y = Math.round(lo - hh); y <= Math.round(hiY + hh); y++) {
          const yc = Math.max(lo, Math.min(hiY, y)),
            xs = [];
          for (let i = 0; i < q.length; i++) {
            const [ax, ay] = q[i],
              [bx, by] = q[(i + 1) % q.length];
            if (ay === by) {
              if (Math.abs(ay - yc) < 1e-9) xs.push(ax, bx);
            } else if (yc >= Math.min(ay, by) && yc <= Math.max(ay, by)) xs.push(ax + ((bx - ax) * (yc - ay)) / (by - ay));
          }
          if (xs.length) for (let x = Math.round(Math.min(...xs) - hh); x <= Math.round(Math.max(...xs) + hh); x++) put(x, y, col);
        }
      },
      /** Sprinkle a second colour over what is drawn in the box, at the finer grain. */
      speckle(x0, y0, x1, y1, col, every = 5, seed = 1) {
        const r = rnd(seed + x0 * 7 + y0 * 13);
        for (let y = Y(y0); y < Y(y1) + R; y++)
          for (let x = X(x0); x < X(x1) + R; x++) {
            const p = at(x, y);
            if (p && p !== K && r() < 1 / every) put(x, y, col);
          }
      },
      dither(x0, y0, x1, y1, col) {
        for (let y = Y(y0); y < Y(y1) + R; y++) for (let x = X(x0); x < X(x1) + R; x++) if ((x + y) % 2 === 0 && at(x, y)) put(x, y, col);
      },
      /** Copy another surface (or a plain canvas, a doll pixel to a block) onto this one at x, y. */
      stamp(o, x, y, flip = false) {
        if (o.hi) {
          const ow = o.w * o.R,
            oh = o.h * o.R;
          for (let j = 0; j < oh; j++)
            for (let i = 0; i < ow; i++) {
              const p = o.pget(flip ? ow - 1 - i : i, j);
              if (p) put(X(x) + i, Y(y) + j, p);
            }
          return;
        }
        for (let j = 0; j < o.h; j++)
          for (let i = 0; i < o.w; i++) {
            const p = o.get(flip ? o.w - 1 - i : i, j);
            if (p) block(x + i, y + j, p);
          }
      },
    };
    return c;
  }

  /** A fresh surface w x h doll pixels at R times the grain. */
  const blank = (R, w, h) => hi(kit.canvas(w * R, h * R), R, 0, 0, w, h);

  /** Round the stair-steps of the silhouette: the Scale2x rule on whole doll pixels, a picture pixel off a corner
   *  that sticks out and one into a corner that goes in. Pixels already finer than that are left as they are. */
  function smooth(P, R) {
    if (R !== 2) return;
    const W = P.w >> 1,
      H = P.h >> 1,
      px = P.px,
      at = (x, y) => (x >= 0 && y >= 0 && x < P.w && y < P.h ? px[y * P.w + x] : null);
    /* 2 = all four drawn, 0 = none, 1 = partly */
    const st = new Uint8Array(W * H);
    for (let by = 0; by < H; by++)
      for (let bx = 0; bx < W; bx++) {
        let n = 0;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (at(bx * 2 + i, by * 2 + j)) n++;
        st[by * W + bx] = n === 4 ? 2 : n === 0 ? 0 : 1;
      }
    const occ = (bx, by) => (bx < 0 || by < 0 || bx >= W || by >= H ? false : st[by * W + bx] > 0);
    const todo = [];
    for (let by = 0; by < H; by++)
      for (let bx = 0; bx < W; bx++) {
        const s = st[by * W + bx];
        if (s === 1) continue;
        const E = s === 2,
          A = occ(bx, by - 1),
          B = occ(bx + 1, by),
          Cc = occ(bx - 1, by),
          D = occ(bx, by + 1);
        const corner = [
          [0, 0, Cc === A && Cc !== D && A !== B ? A : E, [0, -1], [-1, 0]],
          [1, 0, A === B && A !== Cc && B !== D ? B : E, [0, -1], [1, 0]],
          [0, 1, D === Cc && D !== B && Cc !== A ? Cc : E, [0, 1], [-1, 0]],
          [1, 1, B === D && B !== A && D !== Cc ? D : E, [0, 1], [1, 0]],
        ];
        for (const [i, j, want, n1, n2] of corner) {
          if (want === E) continue;
          const x = bx * 2 + i,
            y = by * 2 + j;
          if (!want) todo.push([x, y, null]);
          else todo.push([x, y, at(x + n1[0], y + n1[1]) || at(x + n2[0], y + n2[1])]);
        }
      }
    for (const [x, y, p] of todo) px[y * P.w + x] = p;
  }

  /** The shade down the right-hand edge (light comes from the left) and the dark line round the silhouette. */
  function finish(P, R) {
    const { w, h, px } = P,
      at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null);
    for (let y = 0; y < h; y++)
      for (let x = w - 1; x >= 0; x--)
        if (at(x, y) && !at(x + 1, y)) {
          for (let k = 0; k < R && at(x - k, y); k++) {
            const p = at(x - k, y);
            if (p !== K) px[y * w + x - k] = mix(p, k === 0 ? 0.72 : 0.86);
          }
          break;
        }
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) add.push(y * w + x);
    for (const i of add) px[i] = K;
  }

  return { hi, blank, smooth, finish };
};
