/*
 * The "Ordinary" things at paper-doll scale (see tools/big/ordinary/index.js for the plan and FABLE.md for how
 * they are drawn). The plan says what each thing is, how big and where it belongs; a drawing file only draws:
 *
 *   tools/big/ordinary/draw-<sub>[-<part>].js   module.exports = (kit, add, H) => { add('electric-kettle', { f, s, ... }) }
 *                                               H: the helpers of ordinary/_kit.js
 *
 * add(slug, s), with s = {
 *   f(c, used)                the main picture (used: true for the "used" picture), on a w x h canvas from the plan
 *   s(c, used), sw, sh        the other perspective and its size; left out: the thing is round, f is drawn again
 *   u, su: [left, top, right] extra room the used pictures need around the base picture (a door swinging open)
 *   us, sus: [w, h]           or a canvas of another size altogether for the used pictures
 *   o                         options for every picture (shade: false, outline: false)
 *   w, h                      only if the plan's size really does not fit the thing: another size for the main picture
 * }
 * A picture needs one free pixel all round for its outline: on a w x h canvas, draw from 1 to w - 2 and 1 to h - 2.
 * ORDINARY_FILES=<regex> in the environment draws only the files it matches (for work in progress).
 * Only planned things can be added, and only drawn things reach the library: until a thing is drawn it does not
 * exist in the game.
 */
const fs = require('fs');
const path = require('path');
const { SUBS, loadPlans } = require('./ordinary/index.js');

module.exports = (kit) => {
  const plan = new Map(loadPlans().map((it) => [it.slug, it]));
  const out = {};

  /** A view { w, h, draw } that calls fn(c, used); pad = [left, top, right] of extra room, fn keeps its coordinates. */
  const mk = (fn, w, h, pad, used, extra) => {
    const [l, t, r] = pad || [0, 0, 0];
    return {
      w: w + l + r,
      h: h + t,
      ...extra,
      draw(c) {
        if (!(l || t || r)) return fn(c, used);
        const { set, get, clear } = c,
          W0 = c.w,
          H0 = c.h;
        c.set = (x, y, col) => set(Math.round(x) + l, Math.round(y) + t, col);
        c.get = (x, y) => get(x + l, y + t);
        c.clear = (x, y) => clear(x + l, y + t);
        c.w = w;
        c.h = h;
        try {
          return fn(c, used);
        } finally {
          Object.assign(c, { set, get, clear, w: W0, h: H0 });
        }
      },
    };
  };
  const add = (file) => (slug, s) => {
    const p = plan.get(slug);
    if (!p) throw new Error(`ordinary/${file}: ${slug} is not in the plan (tools/big/ordinary/plan-*.js)`);
    if (out[slug]) throw new Error(`ordinary/${file}: ${slug} is drawn twice`);
    if (typeof s.f !== 'function') throw new Error(`ordinary/${file}: ${slug} has no picture (f)`);
    const [, cat, catLabel, group] = SUBS.find((x) => x[0] === p.sub);
    const W = s.w || p.w,
      Hh = s.h || p.h,
      side = s.s || s.f,
      sw = s.s ? s.sw || W : W,
      sh = s.sh || Hh,
      o = s.o || {};
    out[slug] = {
      cat,
      catLabel,
      group,
      name: p.name,
      w: W,
      h: Hh,
      solid: !!p.solid,
      ...o,
      draw: (c) => s.f(c, false),
      views: {
        ...(p.base === 'side' ? { base: 'side' } : {}),
        side: mk(side, sw, sh, null, false, o),
        used: s.us ? mk(s.f, s.us[0], s.us[1], null, true, o) : mk(s.f, W, Hh, s.u, true, o),
        sideUsed:
          s.sus || (!s.s && s.us)
            ? mk(side, (s.sus || s.us)[0], (s.sus || s.us)[1], null, true, o)
            : mk(side, sw, sh, s.su || (s.s ? null : s.u), true, o),
      },
    };
  };
  const dir = path.join(__dirname, 'ordinary'),
    H = require('./ordinary/_kit.js')(kit),
    want = process.env.ORDINARY_FILES ? new RegExp(process.env.ORDINARY_FILES) : null;
  for (const f of fs.readdirSync(dir).sort())
    if (/^draw-[a-z0-9-]+\.js$/.test(f) && (!want || want.test(f))) require(path.join(dir, f))(kit, add(f), H);
  return out;
};
