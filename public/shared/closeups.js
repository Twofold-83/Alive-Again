/*
 * Close-ups: pictures the Player can investigate. Shared by the browser and the server.
 *
 * A close-up belongs to the story and keeps every change made to it — take the ketchup out of the fridge, and the
 * fridge is without ketchup the next time it is opened.
 *   { id, name, image ('c:<id>' or ''), verbs: [what the Player may do in it],
 *     things: [{ id, asset, x, y, scale, name, hidden }],   sprites on the picture, x and y (0..1) at their feet
 *     spots:  [{ id, x, y, w, h, name }] }                   hot spots: places on the picture, x and y their top left
 *
 * scene.inspect = { id, over: 'black' | 'stage', narr } — the Player is looking at that close-up. Each action they
 * take in it is their turn's action; it stays open for the Director, and for the Player again, until the Player
 * presses Exit.
 */
export const CLOSEUP_VERBS = ['Look at', 'Push', 'Pull', 'Open', 'Use', 'Pick up', 'Give', 'Talk to', 'Attack'];
export const MAX_CLOSEUPS = 60;

const str = (v, n) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .trim()
        .slice(0, n)
    : '';
const num = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
const r3 = (v) => Math.round(v * 1000) / 1000;
const okId = (v) => typeof v === 'string' && /^[\w-]{1,24}$/.test(v);

/** Whatever a client sends becomes a valid close-up (or none). */
export function cleanCloseup(c) {
  if (!c || typeof c !== 'object' || !okId(c.id)) return null;
  const ids = new Set(),
    fresh = (id) => okId(id) && !ids.has(id) && (ids.add(id), true);
  return {
    id: c.id,
    name: str(c.name, 40) || 'Close-up',
    image: /^c:[A-Za-z0-9_-]{1,40}$/.test(c.image) ? c.image : '',
    verbs: (Array.isArray(c.verbs) ? c.verbs : CLOSEUP_VERBS).filter((v) => CLOSEUP_VERBS.includes(v)),
    things: (Array.isArray(c.things) ? c.things : [])
      .filter((t) => t && typeof t === 'object' && fresh(t.id) && typeof t.asset === 'string' && t.asset.length < 160)
      .slice(0, 40)
      .map((t) => ({
        id: t.id,
        asset: t.asset,
        x: r3(num(t.x, 0, 1, 0.5)),
        y: r3(num(t.y, 0, 1, 0.7)),
        scale: r3(num(t.scale, 0.3, 8, 2)),
        name: str(t.name, 40),
        hidden: !!t.hidden,
      })),
    spots: (Array.isArray(c.spots) ? c.spots : [])
      .filter((s) => s && typeof s === 'object' && fresh(s.id))
      .slice(0, 30)
      .map((s) => ({
        id: s.id,
        x: r3(num(s.x, 0, 0.98, 0.4)),
        y: r3(num(s.y, 0, 0.98, 0.4)),
        w: r3(num(s.w, 0.02, 1, 0.2)),
        h: r3(num(s.h, 0.02, 1, 0.2)),
        name: str(s.name, 40),
      })),
  };
}
export const cleanCloseups = (list) =>
  (Array.isArray(list) ? list : [])
    .map(cleanCloseup)
    .filter(Boolean)
    .filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i)
    .slice(0, MAX_CLOSEUPS);
/** The close-up as the Player may see it: no invisible things. */
export const closeupForPlayer = (c) => c && { ...c, things: c.things.filter((t) => !t.hidden) };
/** What the Player can act on in a close-up: its hot spots, and its named things. */
export function closeupTarget(c, id) {
  if (!c) return null;
  const s = c.spots.find((x) => x.id === id);
  if (s) return { id: s.id, name: s.name || 'this' };
  const t = c.things.find((x) => x.id === id && !x.hidden);
  return t ? { id: t.id, name: t.name || 'this' } : null;
}
export function cleanInspect(i) {
  if (!i || typeof i !== 'object' || !okId(i.id)) return null;
  return { id: i.id, over: i.over === 'stage' ? 'stage' : 'black', narr: str(i.narr, 400) };
}
