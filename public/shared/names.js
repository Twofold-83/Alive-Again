/* What a thing is called in words — one reading for the browser (core/catalog.js) and the server (the lines of a
 * battle, the computer partners of solo play).
 *
 * A library thing's description in the index (px/index.json) is a list of words to search by: "hospital cot child bed
 * ward …". Read up to the last of its first five words that its id shares (the id says what it is), four words at most,
 * it becomes what a person would call it: "Hospital cot", "Innkeeper", "Wooden treasure chest", "Row of rusty lockers".
 * The Ordinary things come named (their description starts with a capital). */

/* words that never end a name */
const SMALL = new Set(['a', 'an', 'the', 'of', 'with', 'in', 'on', 'and', 'at', 'to', 'into', 'for', 'from', 'by', 'one', 'two', 'three']);

/** A sentence starts with a capital: 'the ghoul is beaten' -> 'The ghoul is beaten'. */
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');

/** A library thing as a person would call it, from its description and its id ('hospital-cot-child'). '' without one. */
export function readName(description, slug) {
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
