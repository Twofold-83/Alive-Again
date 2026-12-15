/* What a thing is called in words — one reading for the browser (core/catalog.js) and the server (the lines of a
 * battle, the computer partners of solo play).
 *
 * A library thing's description in the index (px/index.json) is a list of words to search by: "hospital cot child bed
 * ward …". Read up to the last of its first five words that its id shares (the id says what it is), four words at most,
 * it becomes what a person would call it: "Hospital cot", "Innkeeper", "Wooden treasure chest", "Row of rusty lockers".
 * The Ordinary things come named (their description starts with a capital).
 *
 * A thing that has a plain title of its own in the index (t: "Tall chair" — tools/titles/) goes by that, before any
 * reading of its words. */

/* words that never end a name */
const SMALL = new Set(['a', 'an', 'the', 'of', 'with', 'in', 'on', 'and', 'at', 'to', 'into', 'for', 'from', 'by', 'one', 'two', 'three']);

/** A sentence starts with a capital: 'the ghoul is beaten' -> 'The ghoul is beaten'. */
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');

/** A library thing as a person would call it, from its description and its id ('hospital-cot-child'). '' without one. */
export function readName(description, slug, title) {
  if (title) return title;
  if (!description) return '';
  if (/^[A-Z]/.test(description)) return description;
  const words = description.split(/\s+/),
    id = String(slug || '').split('-'),
    shares = (w) => id.some((x) => w === x || (x.length > 2 && w.startsWith(x) && w.length - x.length <= 2)); // (lockers: locker)
  let end = 0;
  for (let i = 0; i < Math.min(5, words.length); i++) if (shares(words[i])) end = i;
  const out = words.slice(0, Math.min(end, 3) + 1);
  while (out.length > 1 && SMALL.has(out[out.length - 1])) out.pop();
  return cap(out.join(' '));
}

/** A thing nobody named, in the middle of a sentence: 'Hospital cot' -> 'the hospital cot' ('TV set' stays as it is). */
export const theName = (plain) => (plain ? 'the ' + (/^[A-Z][A-Z]/.test(plain) ? plain : plain[0].toLowerCase() + plain.slice(1)) : '');

/* ---------- what things are called in a fight ----------
 * A thing is called the same on its health bar, in every list and in the lines of the fight, by the browser and the
 * server alike: its own name, as written ("Gerald"), else what it looks like ("Ghoul"; in a sentence "the ghoul").
 * Things nobody named that look alike are numbered, so they can be told apart — "Ghoul 1", "Ghoul 2", from left to
 * right as they stand on the stage (the hero, what is held or tied and what the Player cannot see are not counted).
 * A running battle keeps the numbers it gave (battle.nth): a ghoul keeps its number when another is beaten, and one
 * that comes in later gets the next.
 *
 * kind(e) -> [label, proper]: what a thing nobody named looks like, and whether that is a name — thingKind() below,
 * given where each side finds the names of the story's drawings and of the library's things. */

/** What a thing nobody named looks like: a paper doll is a "Figure"; a drawing of the story's own goes by the name it
 * was given, kept as written (drawingName(asset)), or by what it is when nobody named it ("My object" -> "Object");
 * a library thing as a person would call it (libName(asset)), else by the words of its id. -> [label, proper] */
export function thingKind(asset, drawingName, libName) {
  const a = asset || '';
  if (a.startsWith('d:')) return ['Figure', false];
  if (a.startsWith('c:')) {
    const given = String(drawingName(a) || '').trim(),
      nobody = /^my (object|character)$/i.exec(given); // what the sprite editor and the character maker call a drawing
    if (nobody) return [cap(nobody[1].toLowerCase()), false];
    return given && !/^custom$/i.test(given) ? [given, true] : ['Object', false]; // (the server's word for a picture without a name)
  }
  const lib =
    libName(a) ||
    (/^[ps]:/.test(a)
      ? cap(
          a
            .slice(2)
            .replace(/(-x)+$/, '')
            .replace(/-/g, ' '),
        )
      : '');
  return [lib, false];
}

/** 'Ghoul 2' -> 2 when it is a number of `key` ('ghoul'), else 0. */
const numberOf = (label, key) => {
  const m = /^(.*) (\d+)$/.exec(label || '');
  return m && m[1].toLowerCase() === key ? +m[2] : 0;
};
/** The numbers of the things on the stage that look alike: { id: 'Ghoul 2' } — `had` (battle.nth) are those a running
 * battle gave already: they stay, and whoever has none gets the next free number of its kind. */
export function numberAlike(scene, kind, had) {
  const out = { ...(had || {}) },
    groups = new Map();
  scene.entities
    .map((e, i) => ({ e, i, label: e.id !== scene.heroId && !e.tie && !e.hidden && !e.name ? kind(e)[0] : '' }))
    .filter((x) => x.label)
    .sort((a, b) => (a.e.x || 0) - (b.e.x || 0) || a.i - b.i)
    .forEach((x) => {
      const key = x.label.toLowerCase();
      groups.set(key, [...(groups.get(key) || []), x]);
    });
  for (const [key, list] of groups) {
    for (const { e } of list) if (out[e.id] && !numberOf(out[e.id], key)) delete out[e.id]; // it looks like something else now
    if (list.length < 2 && !out[list[0].e.id]) continue;
    let n = Math.max(0, ...Object.values(out).map((l) => numberOf(l, key)));
    for (const { e, label } of list) if (!out[e.id]) out[e.id] = `${label} ${++n}`;
  }
  return out;
}
/** A thing in a fight, on its health bar and in every list: "Gerald", "Ghoul 2", "Ghoul" (nth: numberAlike). */
export const fightLabel = (e, kind, nth) => e.name || nth[e.id] || kind(e)[0] || 'Thing';
/** The same thing in a sentence: "Gerald", "Ghoul 2", "the ghoul". */
export function fightLine(e, kind, nth) {
  if (e.name) return e.name;
  if (e.id && nth[e.id]) return nth[e.id];
  const [label, proper] = kind(e);
  return proper ? label : theName(label) || 'the thing';
}
