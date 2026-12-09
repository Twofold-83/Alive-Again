/*
 * The back of a thing or a being, made from its front: what you see when it looks north, away from you.
 *
 * A drawing can bring its own (views.back, views.backUsed — drawn by hand like any other view, see make-big.js).
 * Where it does not, the back is derived here:
 *   - the picture is mirrored (seen from behind, left and right change places) before its edge is shaded again, so
 *     the light still falls from the left;
 *   - on a being, what only a front has is painted over with what lies around it: eyes, pupils, teeth, a mouth,
 *     buttons — small spots of white, of glowing colour or of outline-black inside the figure;
 *   - on a thing named in PLAIN (a television, a wardrobe, a painting: things with a face of their own), the inside
 *     is filled row by row with the colour of its casing, as a bare back panel.
 *   - anything else looks the same from behind at this size, but for left and right: it gets no file at all, and
 *     the game shows its front mirrored.
 * It is a stand-in that reads right at a glance; a hand-drawn back replaces it whenever one is drawn.
 */
const key = (p) => (p ? (p[0] << 16) | (p[1] << 8) | p[2] : -1);
const K = 0x0b0a10;
const lum = (p) => 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
const sat = (p) => Math.max(...p) - Math.min(...p);

/** Mirror a canvas left to right, in place. */
function mirror(c) {
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w >> 1; x++) {
      const a = y * c.w + x,
        b = y * c.w + (c.w - 1 - x);
      [c.px[a], c.px[b]] = [c.px[b], c.px[a]];
    }
}

/** Is this the colour of something only a front has: the white of an eye or a tooth, a glowing eye, a red mouth?
 * Returns 0 (no) or which kind: 1 outline-black, 2 white or bone, 3 glowing. */
function frontKind(p) {
  const l = lum(p),
    s = sat(p);
  if (key(p) === K) return 1; // a pupil, a mouth line (only where it lies inside the figure: see below)
  if (l > 185 && s < 60) return 2; // white, bone
  if (s > 120 && l > 90) return 3; // a glowing yellow, a lit red
  return 0;
}

/** Paint over the small spots that only a front has (in place). `big`: how many pixels a spot may have. */
function eraseFront(c, big = 6) {
  const { w, h, px } = c,
    at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null),
    seen = new Uint8Array(w * h),
    body = new Uint8Array(w * h);
  /* a large patch of one such colour is the being itself (a skeleton is bone, a ghost white, a pale face pale):
   * it is left alone, and what lies in it — the eyes of the skull — is still found */
  for (let i0 = 0; i0 < w * h; i0++) {
    const k = px[i0] && frontKind(px[i0]);
    if (!k || seen[i0]) continue;
    const patch = [i0];
    seen[i0] = 1;
    for (let n = 0; n < patch.length; n++) {
      const x = patch[n] % w,
        y = (patch[n] - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = at(x + dx, y + dy),
          i = (y + dy) * w + x + dx;
        if (q && !seen[i] && frontKind(q) === k) {
          seen[i] = 1;
          patch.push(i);
        }
      }
    }
    if (patch.length > big) for (const i of patch) body[i] = 1;
  }
  seen.fill(0);
  const frontish = (p, x, y) => frontKind(p) && !body[y * w + x];
  /* black counts only inside the figure: a line that touches the empty outside is the outline */
  const edge = (x, y) => !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1);
  for (let y0 = 0; y0 < h; y0++)
    for (let x0 = 0; x0 < w; x0++) {
      const p0 = at(x0, y0);
      if (!p0 || seen[y0 * w + x0] || !frontish(p0, x0, y0)) continue;
      /* the spot: touching pixels of front colours */
      const spot = [],
        todo = [[x0, y0]];
      let outside = false;
      seen[y0 * w + x0] = 1;
      while (todo.length) {
        const [x, y] = todo.pop();
        spot.push([x, y]);
        if (edge(x, y)) outside = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const q = at(x + dx, y + dy),
            i = (y + dy) * w + x + dx;
          if (q && !seen[i] && frontish(q, x + dx, y + dy)) {
            seen[i] = 1;
            todo.push([x + dx, y + dy]);
          }
        }
      }
      if (spot.length > big || outside) continue;
      /* painted over with the commonest colour around it */
      const around = new Map(),
        mine = new Set(spot.map(([x, y]) => y * w + x));
      for (const [x, y] of spot)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const q = at(x + dx, y + dy);
          if (q && !mine.has((y + dy) * w + x + dx) && !frontish(q, x + dx, y + dy)) around.set(key(q), [q, ((around.get(key(q)) || [0, 0])[1] || 0) + 1]);
        }
      const best = [...around.values()].sort((a, b) => b[1] - a[1])[0];
      if (best) for (const [x, y] of spot) px[y * w + x] = best[0];
    }
}

/** Fill the inside of a thing row by row with the colour just inside its left edge: a bare back panel. */
function plainBack(c) {
  const { w, h, px } = c;
  for (let y = 0; y < h; y++) {
    let x0 = 0,
      x1 = w - 1;
    while (x0 < w && !px[y * w + x0]) x0++;
    while (x1 >= 0 && !px[y * w + x1]) x1--;
    if (x1 - x0 < 4) continue;
    /* the casing: the commonest colour in the outer fifth of the row on both sides */
    const n = Math.max(1, Math.round((x1 - x0) / 5)),
      count = new Map();
    for (const x of [...Array(n).keys()].flatMap((i) => [x0 + i, x1 - i])) {
      const p = px[y * w + x];
      if (p && key(p) !== K) count.set(key(p), [p, ((count.get(key(p)) || [0, 0])[1] || 0) + 1]);
    }
    const best = [...count.values()].sort((a, b) => b[1] - a[1])[0];
    if (!best) continue;
    for (let x = x0; x <= x1; x++) if (px[y * w + x] && key(px[y * w + x]) !== K) px[y * w + x] = best[0];
  }
}

/* things with a face of their own: their back is a bare panel */
const PLAIN =
  /\b(tv|television|telly|screen|monitor|computer|laptop|radio|wireless|jukebox|arcade|painting|portrait|picture|photo|photograph|poster|mirror|clock|wardrobe|cupboard|cabinet|dresser|sideboard|bookcase|bookshelf|shelves|fridge|refrigerator|oven|cooker|stove|microwave|washing|dishwasher|locker|lockers|safe|vending|machine|console|terminal|noticeboard|blackboard|whiteboard|chalkboard|sign|billboard|map|chart|calendar|drawers|desk|piano|organ|booth|kiosk|shrine|altar|fireplace|mantel|aquarium|tank|dollhouse|puppet theatre|theatre|easel|canvas|tapestry|banner|flag|window|shutter|notice|plaque|gravestone|headstone|tombstone|speaker|amplifier|projector|camera|phone box|telephone box|atm|cashpoint|till|register|fuse box|switchboard|panel|dashboard|gauge|meter|dial)\b/;

/**
 * The back of a picture. `c` is the picture before its edge is shaded and outlined (it is changed in place);
 * group: 'char' or 'thing'; words: its title and search words; own: the drawing has drawn its own back already
 * (tools/big/folk.js does, for people), so it is only mirrored.
 * Returns whether the back is more than the front mirrored: only then is it worth a file of its own (the game
 * mirrors the front itself where a thing has no picture of its back).
 */
function back(c, group, words = '', own = false) {
  mirror(c);
  if (own) return true;
  const was = c.px.slice();
  if (group === 'char') eraseFront(c, Math.max(6, Math.round((c.w * c.h) / 90)));
  else if (PLAIN.test(String(words).toLowerCase())) plainBack(c);
  return c.px.some((p, i) => key(p) !== key(was[i]));
}

module.exports = { back, mirror, eraseFront, plainBack };
