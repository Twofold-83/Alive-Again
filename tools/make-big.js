/*
 * The large-scale art. tools/make-sprites.js draws every sprite as a 16 x 16 icon; this step, run after it,
 * brings the things and creatures of the library to the scale of the paper-doll characters, where one pixel of
 * any picture is the same size on the stage: a person is 16 x 33, a floor tile 16 x 16, a bed two tiles wide.
 *
 *   node tools/make-big.js            redraws public/px/<slug>.png where needed and writes sizes into index.json
 *
 * Three kinds of sprite come out of it:
 *   drawn      a module in tools/big/ draws the sprite afresh at its true size ({ w, h, draw(c) } per slug)
 *   doubled    a creature or a large thing not yet drawn afresh: the 16 x 16 picture, doubled with Scale2x
 *   as it is   tiles and effects, and middling things; small things (a key, a cup) are shown a little smaller
 *
 * Every item in index.json gets w and h: its size on the stage in doll pixels; m: [left, right] where some of the
 * picture is empty at its sides (in doll pixels; a view's sizes [w, h] are followed by its own: [w, h, left, right]).
 *
 * A small thing can be drawn finer than the stage's pixels: { w, h, res: 3, draw(c) } is drawn on a canvas of w x h
 * (its views too) and shown at a third of that — w / res doll pixels wide — so a mug the size of a hand still has a
 * handle, a rim and a chip. (In the game it is shown with even pixels, see below; w, h and the views' sizes are always
 * doll pixels.)
 * The sharp pictures of tools/big/sharp/ are finer still: 8 pixels of the file to one doll pixel (res 8).
 *
 * Even pixels: every picture in public/px has one pixel of its file to one doll pixel, so all of the art has pixels of
 * one size (the owner's wish: the look of the floor and wall tiles everywhere). A thing drawn finer is brought down to
 * that by big/_even.js, and its fine pictures are kept as they were drawn in public/px/hq/ (the same file names):
 * index.json says hq: <res> for such a thing, and the Director can show it fine on the stage ("Fine picture").
 * A thing that would come out too small to read is brought down by half its res and stands twice as large, and the
 * sharp pack gets the house outline (see bringDown()).
 *
 *   node tools/make-big.js --only=furniture --out=/some/dir
 *                                     draws just tools/big/furniture.js into that folder (the PNGs and a
 *                                     sizes.json), touching nothing else: for looking at work in progress
 */
const fs = require('fs');
const path = require('path');
const kit = require('./big/kit.js');
const { back: backOf } = require('./big/_back.js');
const { even, evenFrames } = require('./big/_even.js');
const apng = require('./big/_apng.js');

const PX = path.join(__dirname, '..', 'public', 'px');
const HQ = path.join(PX, 'hq'); // the fine pictures of things drawn finer than the stage, as they were drawn
const index = JSON.parse(fs.readFileSync(path.join(PX, 'index.json'), 'utf8'));

/* the freshly drawn sprites */
const drawn = new Map();
for (const f of fs.readdirSync(path.join(__dirname, 'big')).sort()) {
  if (!f.endsWith('.js') || f === 'kit.js' || f.startsWith('_') || f.startsWith('views-')) continue;
  const defs = require('./big/' + f)(kit);
  for (const [slug, def] of Object.entries(defs)) {
    if (drawn.has(slug)) throw new Error(`${slug} is drawn twice (${f} and ${drawn.get(slug).file})`);
    drawn.set(slug, { ...def, file: f });
  }
}

const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7),
  outDir = (process.argv.find((a) => a.startsWith('--out=')) || '').slice(6);
/* views of a thing drawn elsewhere than with the thing itself: tools/big/views-*.js, { slug: { base?, side, used, sideUsed } } */
for (const f of fs.readdirSync(path.join(__dirname, 'big')).sort()) {
  if (!/^views-.*\.js$/.test(f)) continue;
  for (const [slug, v] of Object.entries(require('./big/' + f)(kit))) {
    const d = drawn.get(slug);
    if (!d) throw new Error(`${f}: ${slug} is not a freshly drawn sprite`);
    if (d.views) throw new Error(`${f}: ${slug} already has views (in ${d.file})`);
    d.views = v;
    d.viewsFile = f;
  }
}
/* small things drawn again, finer than the stage's pixels: tools/big/hi/*.js, { slug: { w, h, res, draw(c), views } }.
 * Each takes the place of the drawing the thing had (which stays in its file, unused); it must come with every other
 * picture the old one had (side, used, sideUsed), so no thing loses a picture. A file that will not load is skipped
 * only while another file is being looked at (--only). */
{
  const HI = path.join(__dirname, 'big', 'hi');
  for (const f of fs.existsSync(HI) ? fs.readdirSync(HI).sort() : []) {
    if (!f.endsWith('.js') || f.startsWith('_')) continue;
    const name = 'hi/' + f;
    let defs;
    try {
      defs = require('./big/' + name)(kit);
    } catch (e) {
      if (only && only + '.js' !== name) continue;
      throw e;
    }
    for (const [slug, def] of Object.entries(defs)) {
      const old = drawn.get(slug);
      if (old && old.file.startsWith('hi/')) throw new Error(`${slug} is drawn finer twice (${name} and ${old.file})`);
      if (!(def.res > 1)) throw new Error(`${name}: ${slug} needs res 2, 3 or 4`);
      const had = Object.keys((old && old.views) || {}).filter((k) => k !== 'base'),
        lacks = had.filter((k) => !(def.views && def.views[k]));
      if (lacks.length) {
        if (only) console.warn(`${name}: ${slug} still lacks ${lacks.join(', ')}`);
        else throw new Error(`${name}: ${slug} had the pictures ${had.join(', ')}; the finer drawing lacks ${lacks.join(', ')}`);
      }
      const views = def.views ? { ...(old && old.views && old.views.base ? { base: old.views.base } : {}), ...def.views } : undefined;
      drawn.set(slug, { ...(old || {}), ...def, views, file: name, viewsFile: undefined });
    }
  }
}
/* small things in sharp pictures: tools/big/sharp/<slug>.png (and .side, .used, .side.used), painted elsewhere at 8
 * pixels of the file to one doll pixel and brought in as they are (see tools/big/sharp/README.md). Each takes the
 * place of whatever drawing the thing had, finer or not (that drawing stays in its file, unused); like a finer
 * drawing it must bring every picture the thing had. Its back is made from its front, as for any thing. */
const SHARP_RES = 8;
/** Is this PNG an animated one (its acTL chunk comes before the first image data)? */
function animated(buf) {
  for (let o = 8; o + 8 <= buf.length; o += 12 + buf.readUInt32BE(o)) {
    const t = buf.toString('latin1', o + 4, o + 8);
    if (t === 'acTL') return true;
    if (t === 'IDAT') return false;
  }
  return false;
}
/** A picture painted elsewhere, as a drawing: copied pixel for pixel, never shaded or outlined again (it is finished).
 * raw: its file is copied as it is into public/px rather than written anew (so an animated PNG keeps moving), and
 * anim says whether it moves. */
function finished(file, raw = false) {
  const buf = fs.readFileSync(file),
    im = kit.readPng(buf); // (the first frame of an animated one)
  return {
    w: im.w,
    h: im.h,
    ...(raw ? { raw: file, anim: animated(buf) } : {}),
    draw(c) {
      im.px.forEach((p, i) => (c.px[i] = p ? p.slice() : null));
      return false;
    },
  };
}
{
  const SHARP = path.join(__dirname, 'big', 'sharp'),
    EXT = { side: '.side', used: '.used', sideUsed: '.side.used' },
    picture = (file) => finished(file);
  for (const f of fs.existsSync(SHARP) ? fs.readdirSync(SHARP).sort() : []) {
    const m = /^([a-z0-9-]+)\.png$/.exec(f);
    if (!m) continue;
    const slug = m[1],
      old = drawn.get(slug),
      def = { ...picture(path.join(SHARP, f)), res: SHARP_RES, views: {} };
    if (def.w % SHARP_RES || def.h % SHARP_RES) throw new Error(`sharp/${f} is ${def.w} x ${def.h}: not a whole number of doll pixels`);
    for (const [k, ext] of Object.entries(EXT)) {
      const file = path.join(SHARP, slug + ext + '.png');
      if (fs.existsSync(file)) def.views[k] = picture(file);
    }
    const lacks = Object.keys((old && old.views) || {}).filter((k) => k !== 'base' && !def.views[k]);
    if (lacks.length) throw new Error(`sharp/${f}: ${slug} had the pictures ${lacks.join(', ')}; the sharp one lacks them`);
    if (old && old.views && old.views.base) def.views.base = old.views.base;
    if (!Object.keys(def.views).length) delete def.views;
    drawn.set(slug, { ...(old || {}), ...def, file: 'sharp/' + f, viewsFile: undefined });
  }
}
/* beings painted elsewhere, brought in as they are: tools/big/beings/<pack>/list.json ({ categories: [{ id, label,
 * group, items: [{ slug, name, w, h, solid, v }] }], sizes in doll pixels) and <pack>/px/<slug>.png with .side, .used,
 * .side.used and .down (lying on the floor, beaten). Their files are copied byte for byte: a roused picture is an
 * animated PNG that plays by itself in the game. They have no back of their own yet (a back made from the front, as for
 * other beings, keeps half a face on these): the game shows them mirrored until backs are drawn (docs/ART-QUEUE.md).
 * See tools/big/beings/README.md. */
{
  const BEINGS = path.join(__dirname, 'big', 'beings'),
    EXT = { side: '.side', used: '.used', sideUsed: '.side.used', down: '.down' };
  for (const pack of fs.existsSync(BEINGS) ? fs.readdirSync(BEINGS).sort() : []) {
    const list = path.join(BEINGS, pack, 'list.json');
    if (!fs.existsSync(list)) continue;
    for (const c of JSON.parse(fs.readFileSync(list, 'utf8')).categories)
      for (const it of c.items) {
        const px = (ext) => path.join(BEINGS, pack, 'px', it.slug + ext + '.png'),
          def = {
            ...finished(px(''), true),
            cat: c.id,
            catLabel: c.label,
            group: c.group || 'char',
            name: it.name,
            file: `beings/${pack}`,
            views: {},
            back: false,
          };
        if (drawn.has(it.slug)) throw new Error(`beings/${pack}: ${it.slug} is drawn already, in ${drawn.get(it.slug).file}`);
        def.res = def.w / it.w;
        if (![1, 2, 3, 4].includes(def.res) || def.h !== it.h * def.res)
          throw new Error(`beings/${pack}: ${it.slug} is ${def.w} x ${def.h}, not ${it.w} x ${it.h} doll pixels`);
        for (const [k, ext] of Object.entries(EXT)) if (it.v && it.v[k]) def.views[k] = finished(px(ext), true);
        if (it.solid != null) def.solid = it.solid;
        drawn.set(it.slug, def);
      }
  }
}
/* the sizes things drawn finer stand at (big/hi/_sizes.js) name only things drawn finer, whose drawing is used */
if (!only)
  for (const slug of Object.keys(require('./big/hi/_sizes.js'))) {
    const d = drawn.get(slug);
    if (!d || !d.file.startsWith('hi/'))
      throw new Error(`big/hi/_sizes.js: ${slug} is not drawn finer in tools/big/hi/ (${d ? d.file : 'not drawn'})`);
  }
/* brand-new sprites: a definition that names its category ({ cat, name, catLabel, group, kind }) is added to the
 * library if its slug is not there yet. group: 'thing' (default), 'tile' or 'char'; kind: 'floor' | 'wall' for tiles. */
{
  const where = new Map();
  for (const c of index.categories) for (const it of c.items) where.set(it.slug, c.id);
  for (const [slug, d] of drawn) {
    if (!d.cat) continue;
    if (where.has(slug)) {
      if (where.get(slug) !== d.cat)
        throw new Error(`${slug} (${d.file}) wants category ${d.cat}, but a sprite of that name is already in ${where.get(slug)}: pick another name`);
      const it = index.categories.find((x) => x.id === d.cat).items.find((i) => i.slug === slug);
      if (d.name && it.name !== d.name) it.name = d.name; // its words were rewritten in the drawing file
      continue;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${slug} (${d.file}): a slug is lower-case words joined by hyphens`);
    let c = index.categories.find((x) => x.id === d.cat);
    if (!c) index.categories.push((c = { id: d.cat, label: d.catLabel || d.cat, group: d.group || 'thing', items: [] }));
    const it = { slug, name: d.name || slug.replace(/-/g, ' ') };
    if (d.kind) it.kind = d.kind;
    c.items.push(it);
    where.set(slug, d.cat);
  }
}
/* plain titles: tools/titles/part-*.json, { slug: "Tall chair" } — what a thing is called (t), beside the words it is
 * found by (name) */
{
  const T = path.join(__dirname, 'titles'),
    titles = {};
  for (const f of fs.existsSync(T) ? fs.readdirSync(T).sort() : [])
    if (/^part-.*\.json$/.test(f)) Object.assign(titles, JSON.parse(fs.readFileSync(path.join(T, f), 'utf8')));
  for (const c of index.categories)
    for (const it of c.items) {
      if (titles[it.slug]) it.t = titles[it.slug];
      else delete it.t;
    }
}
/** Draw a sprite; returns its canvas. turn(c), if given, changes the drawing before its edge is shaded and outlined
 * (the back of a thing is its drawing mirrored, see big/_back.js). */
function paint(slug, d, turn) {
  const c = kit.canvas(d.w, d.h);
  kit.facing = turn ? 'back' : 'front'; // a drawing that knows its own back (kit.facing === 'back') draws it
  let r, own;
  try {
    r = d.draw(c);
  } finally {
    own = kit.facing === 'drawn'; // it drew its own back: only left and right change places
    kit.facing = 'front';
  }
  if (turn) turn(c, own);
  else if (d.raw) c.raw = d.raw; // a finished picture as it is: its file is copied (see save())
  if (r !== false) {
    if (d.shade !== false) c.shade();
    if (d.outline !== false) c.outline();
  }
  if (!c.px.some(Boolean)) throw new Error(`${slug} (${d.file}) is empty`);
  return c;
}
/**
 * The other pictures of a thing, drawn by hand next to it: d.views = { base, side, used, sideUsed, down }.
 *   base       'front' (default) or 'side': which way the main picture looks; `side` is then the other way
 *   a view is  { w, h, draw(c) }                       a fresh canvas, shaded and outlined like any sprite, or
 *              { from: 'base' | 'side' | 'used', w, h, dx, dy, draw(c), outline }
 *                                                       a copy of that picture (on a canvas of w x h if given, the
 *                                                       copy put at dx, dy — by default left, standing on the bottom
 *                                                       row) to draw the change on; outline: true outlines it again
 * down: a being lying on the floor, beaten (shown when it falls in a fight, or when the Director lays it down).
 * Returns { side, used, sideUsed, down } as canvases, whichever exist.
 *
 * And its back — the thing or being looking north, away from us: back, and backUsed where it has a used picture.
 * A drawing may bring them as views of their own (views.back, views.backUsed; `from` may name 'back' too); where it
 * does not, they are made from the front (big/_back.js), for every thing and every being (group: 'thing' | 'char'),
 * and kept where they are more than the front mirrored. index.json says which files exist: b (the back), bu (the
 * back of the used picture).
 */
function paintViews(slug, d, base, group, words) {
  const out = {},
    src = { base },
    turn = (c, own) => (more = backOf(c, group, words, own));
  let more; // is the back just made more than the front mirrored?
  for (const key of ['side', 'used', 'sideUsed', 'down', 'back', 'backUsed']) {
    if ((key === 'back' || key === 'backUsed') && !(d.views && d.views[key])) {
      if (group !== 'thing' && group !== 'char') continue;
      if (d.back === false) continue; // its back is to be drawn by hand: until then the game shows its front mirrored
      /* made from the front: the same drawing, turned before its edge is shaded */
      const front = key === 'back' ? null : d.views && d.views.used;
      if (key === 'backUsed' && (!front || front.anim)) continue; // (a roused picture that moves is mirrored as it is)
      let c;
      if (key === 'back') c = paint(`${slug} (back)`, d, turn);
      else if (front.from) {
        c = kit.canvas(src.used.w, src.used.h); // a used picture drawn over a copy: its finished picture is turned
        c.stamp(src.used, 0, 0);
        turn(c);
      } else c = paint(`${slug} (backUsed)`, { ...front, file: d.viewsFile || d.file }, turn);
      src[key] = c;
      if (more) out[key] = c; // a back that is only the front mirrored needs no file: the game mirrors the front
      continue;
    }
    const v = d.views && d.views[key];
    if (!v) continue;
    let c;
    if (v.from) {
      const from = src[v.from];
      if (!from) throw new Error(`${slug}: view ${key} copies ${v.from}, which is not drawn (yet)`);
      c = kit.canvas(v.w || from.w, v.h || from.h);
      c.stamp(from, v.dx || 0, v.dy == null ? c.h - from.h : v.dy);
      if (v.draw) v.draw(c);
      if (v.outline) c.outline();
    } else {
      c = paint(`${slug} (${key})`, { ...v, file: d.viewsFile || d.file });
    }
    const lim = 64 * (d.res || 1);
    if (!c.raw && (c.w > lim || c.h > lim)) throw new Error(`${slug}: view ${key} is larger than ${lim} x ${lim}`);
    out[key] = src[key] = c;
  }
  return out;
}
const VIEW_FILE = { side: '.side', used: '.used', sideUsed: '.side.used', down: '.down', back: '.back', backUsed: '.back.used' };
/**
 * How much of a picture is empty at its left and at its right, in doll pixels (s: doll pixels to one pixel of the
 * picture): [l, r], or null where it is drawn from edge to edge (less than half a doll pixel either side). The stage
 * makes the base of a thing as long as what is drawn of it, from every side (shared/scene-model.js baseOf).
 */
function margins(c, s) {
  let l = c.w,
    r = -1;
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++) {
      const p = c.px[y * c.w + x];
      if (p && (p.length < 4 || p[3] > 0)) {
        if (x < l) l = x;
        if (x > r) r = x;
      }
    }
  if (r < 0) return null;
  const dp = (n) => (n * s >= 0.5 ? Math.round(n * s * 100) / 100 : 0),
    m = [dp(l), dp(c.w - 1 - r)];
  return m[0] || m[1] ? m : null;
}
/** Write a picture: a finished one brought in as it is is copied byte for byte, a moving one brought down to even
 * pixels written as it was made (c.buf), anything else written as a PNG. */
function save(file, c) {
  if (c.buf) fs.writeFileSync(file, c.buf);
  else if (c.raw) fs.copyFileSync(c.raw, file);
  else fs.writeFileSync(file, kit.png(c.w, c.h, c.px));
}
/** A picture drawn finer (res pixels of its canvas to a doll pixel) brought down to one pixel to a doll pixel, shaded
 * and outlined as the thing's drawing is (look: { shade, outline }); a moving one frame by frame. */
function evened(c, res, look) {
  if (c.raw) {
    const buf = fs.readFileSync(c.raw);
    if (animated(buf)) {
      const mov = apng.frames(buf),
        frames = evenFrames(mov.frames, res, look),
        out = frames[0];
      out.buf = apng.write(
        frames,
        mov.frames.map((f) => f.delay),
        mov.plays,
      );
      return out;
    }
  }
  return even(c, res, look);
}
/* The smallest a thing drawn finer may come out at even pixels, in doll pixels at its largest: under it a thing is too
 * small to read (a ring, a key, a lighter five pixels long), so it is brought down by half its res instead and stands
 * twice as large, with enough pixels to show what it is (the owner's wish: too few pixels, add until it is enough). */
const SMALLEST = 8;
/** How many pixels a picture's drawing takes at its widest or tallest (0 for an empty one). */
function largest(c) {
  let x0 = c.w,
    y0 = c.h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++)
      if (c.px[y * c.w + x]) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return x1 < 0 ? 0 : Math.max(x1 - x0 + 1, y1 - y0 + 1);
}
/** How a thing drawn finer comes down to even pixels, from its front (base): { res, pad, look }. res: the grain it is
 * brought down by (its own, or half of it for a thing that would come out too small, see SMALLEST: drawn under that
 * size, or so thin that less of it is left at even pixels); pad: fine pixels of room to add at its sides and top first
 * (the sharp pack is painted without the house outline and fills its canvas: it gets the outline, and a doll pixel of
 * room to hold it); look: as evened() takes it. */
function bringDown(d, base) {
  const res = d.res || 1,
    sharp = /^sharp\//.test(d.file || ''),
    look = sharp ? { shade: true, outline: true, rim: 2 } : { shade: d.shade !== false, outline: d.outline !== false, rim: res <= 2 ? 1 : 2 },
    can = res === 4 || res === SHARP_RES, // (a res that halves to a whole one)
    drawnSize = largest(base) / res,
    small = can && drawnSize > 0 && (drawnSize < SMALLEST || largest(evened(padded(base, sharp ? res : 0), res, look)) < SMALLEST),
    r = small ? res / 2 : res;
  return { res: r, pad: sharp ? r : 0, look };
}
/** A picture with n more pixels of room at its left, its right and its top (its foot stays on the ground). */
function padded(c, n) {
  if (!n) return c;
  const o = kit.canvas(c.w + 2 * n, c.h + n);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) o.px[(y + n) * o.w + x + n] = c.px[y * c.w + x];
  return o;
}
const dumpArg = (process.argv.find((a) => a.startsWith('--dump=')) || '').slice(7);
if (dumpArg) {
  /* look at a sprite as text: node tools/make-big.js --dump=bed-single-old   (or bed-single-old.side, .used, .sideUsed) */
  const [slug, key] = dumpArg.split('.'),
    d = drawn.get(slug);
  if (!d) throw new Error(slug + ' is not a freshly drawn sprite');
  const base = paint(slug, d),
    c = key ? paintViews(slug, d, base)[key] : base;
  if (!c) throw new Error(`${slug} has no view ${key}`);
  const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    seen = new Map();
  let text = '';
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.w; x++) {
      const p = c.get(x, y);
      if (!p) text += '.';
      else {
        const k =
          '#' +
          p
            .slice(0, 3)
            .map((n) => n.toString(16).padStart(2, '0'))
            .join('');
        if (!seen.has(k)) seen.set(k, k === '#0b0a10' ? '#' : letters[seen.size % letters.length]);
        text += seen.get(k);
      }
    }
    text += '\n';
  }
  console.log(`${dumpArg}  ${c.w} x ${c.h}\n${text}${[...seen].map(([k, l]) => `${l} ${k}`).join('   ')}`);
  process.exit(0);
}
if (only) {
  if (!outDir) throw new Error('--only needs --out=<folder>');
  fs.mkdirSync(path.join(outDir, 'even'), { recursive: true }); // (the pictures drawn finer, brought down to even pixels)
  const known = new Set(index.categories.flatMap((c) => c.items.map((i) => i.slug))),
    about = new Map(index.categories.flatMap((c) => c.items.map((i) => [i.slug, [c.group, `${i.t || ''} ${i.name}`]]))),
    sizes = {};
  for (const [slug, d] of drawn) {
    if (d.file !== only + '.js' && d.viewsFile !== only + '.js') continue;
    if (!known.has(slug)) throw new Error(`${slug} is not a sprite of the library`);
    const base = paint(slug, d),
      res = d.res || 1,
      down = bringDown(d, base),
      even = (c) => evened(padded(c, down.pad), down.res, down.look); // as the game shows it
    save(path.join(outDir, slug + '.png'), base);
    if (res > 1) save(path.join(outDir, 'even', slug + '.png'), even(base));
    sizes[slug] = { w: d.w, h: d.h, res };
    const [group, words] = about.get(slug);
    for (const [key, c] of Object.entries(paintViews(slug, d, base, group, words))) {
      save(path.join(outDir, slug + VIEW_FILE[key] + '.png'), c);
      if (res > 1) save(path.join(outDir, 'even', slug + VIEW_FILE[key] + '.png'), even(c));
      sizes[slug + VIEW_FILE[key]] = { w: c.w, h: c.h };
    }
  }
  fs.writeFileSync(path.join(outDir, 'sizes.json'), JSON.stringify(sizes));
  console.log(`${Object.keys(sizes).length} sprites of ${only} → ${outDir}`);
  process.exit(0);
}

const BIG_CATS = new Set(['buildings']);
const SMALL_CATS = new Set(['items', 'food', 'meals', 'clues', 'weapons', 'tools', 'clothes', 'household', 'play', 'adventure']);
const BIG_NAMES =
  /\b(bed|sofa|couch|wardrobe|table|desk|piano|organ|tree|cart|wagon|car|van|truck|bus|boat|ship|statue|bookcase|bookshelf|shelf|shelves|cabinet|cupboard|dresser|door|gate|gateway|arch|grandfather|coffin|tomb|mausoleum|machine|tank|fountain|well|carriage|hearse|stove|oven|fireplace|bath|bathtub|gallows|gibbet|tent|booth|locker|fridge|throne|altar|pillar|column|obelisk|angel|trilithon|generator|boiler|furnace|loom|scaffold|bench|counter|bar|stall|crate stack|haystack|windmill|tower)\b/;

/* Old 16 x 16 icons that have nothing to do with a house and its horrors: no longer offered when you add a thing.
 * The files stay, because old stories, the menus' own icons and the Dungeon mode still show them. */
const LEGACY = new Set([
  'monsters',
  'animals',
  'creatures',
  'weapons',
  'items',
  'food',
  'buildings',
  'meals',
  'clothes',
  'city',
  'tech',
  'play',
  'tools',
  'adventure',
  'outdoors',
]);
for (const cat of index.categories) {
  if (LEGACY.has(cat.id)) cat.legacy = true;
  else delete cat.legacy;
}
/* Things taken out of the library (big/retired.json). A colour copy — the same picture as another thing in other
 * colours — is marked gone: nothing offers it any more, but its pictures are still made, because an old story may
 * show it. A wrong side picture (noSide) is not made: turned, the thing shows its front. */
const RETIRED = JSON.parse(fs.readFileSync(path.join(__dirname, 'big', 'retired.json'), 'utf8'));
{
  const group = new Map(index.categories.flatMap((c) => c.items.map((i) => [i.slug, c.group])));
  for (const [slug, keep] of Object.entries(RETIRED.copies)) {
    if (!group.has(slug) || !group.has(keep)) throw new Error(`big/retired.json: ${group.has(slug) ? keep : slug} is not a sprite of the library`);
    if (RETIRED.copies[keep]) throw new Error(`big/retired.json: ${slug} stays as ${keep}, which is retired itself`);
    if (group.get(slug) !== group.get(keep)) throw new Error(`big/retired.json: ${slug} and ${keep} are not of the same group`);
  }
  for (const slug of Object.keys(RETIRED.noSide)) if (!group.has(slug)) throw new Error(`big/retired.json: ${slug} is not a sprite of the library`);
  for (const slug of Object.keys(RETIRED.poor)) {
    if (!group.has(slug)) throw new Error(`big/retired.json: ${slug} is not a sprite of the library`);
    if (RETIRED.copies[slug]) throw new Error(`big/retired.json: ${slug} is both a copy and too poor`);
  }
  for (const keep of Object.values(RETIRED.copies))
    if (RETIRED.poor[keep]) throw new Error(`big/retired.json: ${keep} stays for its copies, so it cannot be too poor`);
  for (const cat of index.categories)
    for (const it of cat.items) {
      if (RETIRED.copies[it.slug] || RETIRED.poor[it.slug]) it.gone = 1;
      else delete it.gone;
    }
}
for (const f of fs.readdirSync(PX)) if (/\.(side|used|back|down)\.png$/.test(f)) fs.unlinkSync(path.join(PX, f)); // the views are drawn again below
fs.mkdirSync(HQ, { recursive: true });
for (const f of fs.readdirSync(HQ)) if (f.endsWith('.png')) fs.unlinkSync(path.join(HQ, f)); // and the fine pictures
let nViews = 0,
  nDrawn = 0,
  nEven = 0,
  nGrown = 0,
  nDoubled = 0,
  nSmall = 0;
const seen = new Set();
for (const cat of index.categories)
  for (const it of cat.items) {
    seen.add(it.slug);
    const file = path.join(PX, it.slug + '.png');
    const d = drawn.get(it.slug);
    if (d) {
      const res = d.res || 1;
      if (![1, 2, 3, 4, SHARP_RES].includes(res)) throw new Error(`${it.slug} (${d.file}): res is 1, 2, 3, 4 or ${SHARP_RES}`);
      let base = paint(it.slug, d);
      const views = paintViews(it.slug, d, base, cat.group, `${it.t || ''} ${it.name}`);
      if (RETIRED.noSide[it.slug]) delete views.side; // a wrong side picture: turned, it shows its front
      delete it.res;
      delete it.hq;
      if (res > 1) {
        /* drawn finer than the stage: kept as drawn in px/hq/ (with room for an outline it gets), and brought down
         * to even pixels for px/ (twice as large, if it would be too small to read: then hq is half its res) */
        const down = bringDown(d, base);
        base = padded(base, down.pad);
        for (const key of Object.keys(views)) views[key] = padded(views[key], down.pad);
        save(path.join(HQ, it.slug + '.png'), base);
        for (const [key, c] of Object.entries(views)) save(path.join(HQ, it.slug + VIEW_FILE[key] + '.png'), c);
        base = evened(base, down.res, down.look);
        for (const key of Object.keys(views)) views[key] = evened(views[key], down.res, down.look);
        it.hq = down.res;
        nEven++;
        if (down.res < res) nGrown++;
      }
      save(file, base);
      it.w = base.w;
      it.h = base.h;
      it.art = 'big';
      /* how much of it is empty at either side (m: [left, right]; a view's are the third and fourth of its sizes) */
      delete it.m;
      const m = margins(base, 1);
      if (m) it.m = m;
      /* its other pictures: turned a quarter, used, and used seen from the side */
      delete it.v;
      delete it.base;
      delete it.side;
      delete it.used;
      delete it.long;
      delete it.b;
      delete it.bu;
      for (const [key, c] of Object.entries(views)) {
        save(path.join(PX, it.slug + VIEW_FILE[key] + '.png'), c);
        nViews++;
        const vm = margins(c, 1) || [];
        /* a back is as large as its front unless it was drawn by hand: only then is its size written down (or where
         * some of it is empty at either side) */
        if (key === 'back' || key === 'backUsed') {
          it[key === 'back' ? 'b' : 'bu'] = 1;
          const front = key === 'back' ? base : null;
          if ((d.views && d.views[key] && !(front && front.w === c.w && front.h === c.h)) || vm.length) (it.v ||= {})[key] = [c.w, c.h, ...vm];
          continue;
        }
        (it.v ||= {})[key] = [c.w, c.h, ...vm];
      }
      if (it.v && d.views && d.views.base === 'side') it.base = 'side';
      if (d.solid != null) it.solid = d.solid;
      nDrawn++;
      continue;
    }
    delete it.art;
    delete it.res;
    delete it.hq;
    delete it.b;
    delete it.bu;
    delete it.m;
    const im = kit.readPng(fs.readFileSync(file));
    const double = cat.group === 'char' || (cat.group === 'thing' && (BIG_CATS.has(cat.id) || BIG_NAMES.test(it.name)));
    if (double) {
      if (im.w === 16) {
        const src = kit.canvas(16, 16);
        im.px.forEach((p, i) => (src.px[i] = p));
        const out = kit.scale2x(src);
        fs.writeFileSync(file, kit.png(32, 32, out.px));
      }
      it.w = 32;
      it.h = 32;
      nDoubled++;
    } else if (cat.group === 'thing' && SMALL_CATS.has(cat.id)) {
      it.w = 10;
      it.h = 10;
      nSmall++;
    } else {
      it.w = im.w;
      it.h = im.h;
    }
    const m = margins(im, it.w / im.w);
    if (m) it.m = m;
  }
for (const [slug, d] of drawn)
  if (!seen.has(slug)) throw new Error(`${slug} (${d.file}) is not a sprite of the library: only existing slugs can be redrawn`);
fs.writeFileSync(path.join(PX, 'index.json'), JSON.stringify(index));
console.log(
  `large-scale art: ${nDrawn} drawn afresh (${nViews} more pictures of them: side, used, fallen, back; ${nEven} drawn finer, brought down to even pixels, ${nGrown} of them twice as large), ${nDoubled} doubled, ${nSmall} shown small`,
);
