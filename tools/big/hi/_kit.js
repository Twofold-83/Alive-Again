/*
 * Small things drawn again, finer than the stage's pixels (see tools/make-big.js, "res"). A file here is
 *
 *   module.exports = (kit) => {
 *     const { add, done } = require('./_kit.js')(kit);
 *     add('enamel-mug-chipped', { res: 4, w: 24, h: 24, need: 'side used sideUsed', f(c, used) { … }, s(c, used) { … }, sw: 20 });
 *     return done();
 *   };
 *
 * add(slug, d):
 *   res            2, 3 or 4: how many drawn pixels make one pixel of the stage
 *   w, h           the canvas of the main picture, in drawn pixels (w / res is its width on the stage)
 *   f(c, used)     draws the main picture; used: true for the "used" picture
 *   s(c, used)     draws the thing turned a quarter (left out: it is round, f is drawn again); sw, sh: its canvas
 *   u: [w, h]      another canvas for the used picture (a lid thrown open needs room); su: [w, h] for the side one
 *   need           which other pictures the thing must have: any of 'side', 'used', 'sideUsed' (from your list)
 *   line           the thickness of the outline in drawn pixels (default: 2 from res 3 up, else 1)
 *   shade: false   no darkened right edge; outline: false   no outline (smoke, a puddle)
 *   after(c, view, used)   drawn over the finished picture, after the outline (a thread of steam, a spark)
 *   back: false    seen from behind it is its front mirrored (a flag, whose pattern shows through the cloth); without
 *                  it the back is made from the front by big/_back.js
 * Leave `line` pixels free all round for the outline: on a w x h canvas with line 2, draw from 2 to w - 3 and 2 to h - 3.
 *
 * A thing named in _sizes.js stands larger on the stage than it was drawn: at res 2 (half as large again), or its
 * drawing doubled before it is outlined, standing on the bottom of its canvas as before (twice or three times as large).
 */
const { canvas } = require('../kit.js');
const SIZES = require('./_sizes.js');
/* a size of _sizes.js: [how many times the drawing is doubled, the res it is shown at] */
const GROW = { m: [1, 2], l: [2, 3], xl: [2, 2] };

module.exports = () => {
  const out = {};
  const finish = (c, d) => {
    if (d.shade !== false) c.shade();
    if (d.outline !== false) for (let i = 0; i < (d.line || (d.res >= 3 ? 2 : 1)); i++) c.outline();
  };
  /** Copy the pixels of s (all of them, or those where s differs from was) k times as large onto c, dy lower. */
  const enlarge = (c, s, k, dy, was) => {
    for (let y = 0; y < s.h; y++)
      for (let x = 0; x < s.w; x++) {
        const p = s.px[y * s.w + x];
        if (p && (!was || p !== was[y * s.w + x])) for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) c.set(x * k + i, y * k + j + dy, p);
      }
  };
  /** Draw fn on a canvas of w x h and copy it k times as large onto c, its lowest row `line` pixels above c's foot;
   * outline it there, and copy what `after` draws over the small finished picture onto the large one. */
  const grown = (c, d, fn, w, h, used, k, name) => {
    const s = canvas(w, h);
    fn(s, used);
    let low = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.get(x, y)) low = y;
    const dy = low < 0 ? 0 : c.h - 1 - (d.line || 2) - (low * k + k - 1);
    enlarge(c, s, k, dy);
    finish(c, d);
    if (!d.after) return;
    finish(s, d);
    const was = s.px.slice();
    d.after(s, name, used);
    enlarge(c, s, k, dy, was);
  };
  const view = (d, fn, w, h, used, name, k = 1) => ({
    w: w * k,
    h: h * k,
    shade: false,
    outline: false,
    draw(c) {
      if (k > 1) return grown(c, d, fn, w, h, used, k, name);
      fn(c, used);
      finish(c, d);
      if (d.after) d.after(c, name, used);
    },
  });
  return {
    add(slug, d) {
      if (out[slug]) throw new Error(`${slug} is drawn twice in one file`);
      if (typeof d.f !== 'function') throw new Error(`${slug} has no picture (f)`);
      const need = String(d.need || '')
          .split(/\s+/)
          .filter(Boolean),
        size = SIZES[slug],
        [k, res] = size ? GROW[size] : [1, d.res],
        side = d.s || d.f,
        sw = d.s ? d.sw || d.w : d.w,
        sh = d.s ? d.sh || d.h : d.h,
        [uw, uh] = d.u || [d.w, d.h],
        [suw, suh] = d.su || (d.s ? [sw, sh] : [uw, uh]),
        views = {};
      if (size && d.res !== 3) throw new Error(`hi/_sizes.js: ${slug} is drawn at res ${d.res}; only a thing drawn at res 3 changes size`);
      if (need.includes('side')) views.side = view(d, side, sw, sh, false, 'side', k);
      if (need.includes('used')) views.used = view(d, d.f, uw, uh, true, 'used', k);
      if (need.includes('sideUsed')) views.sideUsed = view(d, side, suw, suh, true, 'sideUsed', k);
      out[slug] = { ...view(d, d.f, d.w, d.h, false, 'front', k), res, views: need.length ? views : undefined };
      if (d.back === false) out[slug].back = false;
    },
    done: () => out,
  };
};
