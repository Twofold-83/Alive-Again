/*
 * What the pointer finds on the stage: only what is drawn. A picture is a rectangle, but between the legs of a chair,
 * under an arch or beside a lamp post the pointer finds whatever is behind it — the floor, or the thing at the back.
 *
 * Each picture is cut to its pixels once (SHAPES): its drawn pixels, row by row, as rectangles of a clip-path. The
 * picture itself is not cut (that would cut off its shadow and its glow): an empty element over it (.hit, made by
 * render.js), turned and mirrored as the picture is, takes the pointer instead. A paper doll's parts are each cut to
 * their own picture, so a raised arm can be pointed at and the gap beside it cannot.
 */
const SHAPES = new Map(); // picture (and '|m', mirrored) -> its clip-path ('none': the whole rectangle)
const CELLS = 96; // a large picture is cut in cells: no more than this many across or down

/** The drawn pixels of a loaded picture as a clip-path, mirrored left to right if asked. */
function cut(img, mirror) {
  const w = img.naturalWidth,
    h = img.naturalHeight;
  if (!w || !h) return 'none';
  const f = Math.max(1, Math.ceil(Math.max(w, h) / CELLS)),
    cw = Math.ceil(w / f),
    ch = Math.ceil(h / f),
    cv = Object.assign(document.createElement('canvas'), { width: w, height: h }),
    g = cv.getContext('2d', { willReadFrequently: true });
  let data;
  try {
    g.drawImage(img, 0, 0);
    data = g.getImageData(0, 0, w, h).data;
  } catch {
    return 'none'; // a picture that cannot be read: all of it takes the pointer
  }
  const on = new Uint8Array(cw * ch);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 24) on[Math.floor(y / f) * cw + Math.floor(x / f)] = 1;
  /* runs of drawn cells along each row; a run that goes on unchanged in the next row grows into a taller rectangle */
  const rects = [];
  let open = new Map(); // 'x0,x1' -> the row it began on
  for (let y = 0; y <= ch; y++) {
    const now = new Map();
    for (let x = 0; y < ch && x < cw;) {
      if (!on[y * cw + x]) {
        x++;
        continue;
      }
      const x0 = x;
      while (x < cw && on[y * cw + x]) x++;
      const k = x0 + ',' + x;
      now.set(k, open.has(k) ? open.get(k) : y);
    }
    for (const [k, y0] of open)
      if (!now.has(k)) {
        const [x0, x1] = k.split(',').map(Number);
        rects.push([x0, y0, x1, y]);
      }
    open = now;
  }
  if (!rects.length) return 'none'; // nothing drawn at all: it can still be found where it stands
  const X = (v) => {
      const p = (Math.min(v * f, w) / w) * 100;
      return +(mirror ? 100 - p : p).toFixed(2) + '%';
    },
    Y = (v) => +((Math.min(v * f, h) / h) * 100).toFixed(2) + '%',
    pts = [];
  /* one outline: from a corner to each rectangle and round it and back, the way there and back taking up no room */
  for (const [x0, y0, x1, y1] of rects)
    pts.push('0 0', `${X(x0)} ${Y(y0)}`, `${X(x1)} ${Y(y0)}`, `${X(x1)} ${Y(y1)}`, `${X(x0)} ${Y(y1)}`, `${X(x0)} ${Y(y0)}`);
  pts.push('0 0');
  return `polygon(evenodd, ${pts.join(', ')})`;
}

/** Cut `el` (which covers the picture `img` exactly) to what is drawn of it: at once where the picture has been cut
 * before, else as soon as it has loaded (until then all of it takes the pointer). */
export function fitHit(el, img, mirror = false) {
  const url = img && (img.currentSrc || img.src);
  if (!url) return;
  const key = url + (mirror ? '|m' : '');
  if (el._shape === key) return;
  el._shape = key;
  const done = SHAPES.get(key);
  if (done) return void (el.style.clipPath = done === 'none' ? '' : done);
  el.style.clipPath = '';
  const go = () => {
    if (el._shape !== key || (img.currentSrc || img.src) !== url) return; // another picture since
    if (!SHAPES.has(key)) SHAPES.set(key, cut(img, mirror));
    const s = SHAPES.get(key);
    el.style.clipPath = s === 'none' ? '' : s;
  };
  if (img.complete && img.naturalWidth) go();
  else img.addEventListener('load', go, { once: true });
}

/** Cut each part of a paper doll to its picture (a part whose picture is mirrored, mirrored). */
export function fitDoll(doll) {
  for (const part of doll.children) {
    if (!part.classList.contains('dpart')) continue;
    const img = part.firstElementChild;
    if (img && img.tagName === 'IMG') fitHit(part, img, img.classList.contains('flip'));
  }
}
