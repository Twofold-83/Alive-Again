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
 */
module.exports = () => {
  const out = {};
  const finish = (c, d) => {
    if (d.shade !== false) c.shade();
    if (d.outline !== false) for (let i = 0; i < (d.line || (d.res >= 3 ? 2 : 1)); i++) c.outline();
  };
  const view = (d, fn, w, h, used, name) => ({
    w,
    h,
    shade: false,
    outline: false,
    draw(c) {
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
        side = d.s || d.f,
        sw = d.s ? d.sw || d.w : d.w,
        sh = d.s ? d.sh || d.h : d.h,
        [uw, uh] = d.u || [d.w, d.h],
        [suw, suh] = d.su || (d.s ? [sw, sh] : [uw, uh]),
        views = {};
      if (need.includes('side')) views.side = view(d, side, sw, sh, false, 'side');
      if (need.includes('used')) views.used = view(d, d.f, uw, uh, true, 'used');
      if (need.includes('sideUsed')) views.sideUsed = view(d, side, suw, suh, true, 'sideUsed');
      out[slug] = { ...view(d, d.f, d.w, d.h, false, 'front'), res: d.res, views: need.length ? views : undefined };
      if (d.back === false) out[slug].back = false;
    },
    done: () => out,
  };
};
