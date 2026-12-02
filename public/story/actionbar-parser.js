/*
 * Typed commands, for the "Typed commands" style of the action bar: "use key on chest", "look at the door",
 * "walk to the well", "take lamp". parse() only reads the words and says what they mean; story/actionbar.js does it,
 * through the same paths as a click (walk.js intend, the item to use, a Free Action).
 *
 *   { kind: 'walk', what }             walk to a thing
 *   { kind: 'verb', v, what }          an action on a thing — or, without a thing, the action is picked and waits for a click
 *   { kind: 'item', v, item, what }    an item used (or given) — on a thing, or waiting for a click on one
 *   { kind: 'none', why }              not understood (the words can still go as a Free Action)
 */
import { VERB_IDS } from '../shared/actionui.js';

/** Other ways to say an action. */
const SAY = {
  Walk: ['walk to', 'walk', 'go to', 'go', 'move to', 'run to'],
  'Look at': ['look at', 'look', 'examine', 'inspect', 'x', 'l', 'check', 'see', 'watch'],
  Push: ['push', 'press', 'shove'],
  Pull: ['pull', 'tug', 'yank'],
  Open: ['open'],
  Use: ['use', 'u'],
  'Pick up': ['pick up', 'take', 'get', 'grab', 'collect'],
  Give: ['give', 'hand', 'offer'],
  'Talk to': ['talk to', 'talk', 'speak to', 'speak', 'ask', 'greet', 'chat'],
  Attack: ['attack', 'hit', 'fight', 'kill', 'strike', 'punch'],
  Close: ['close', 'shut'],
  Read: ['read'],
  Search: ['search', 'look in', 'rummage'],
  Smell: ['smell', 'sniff'],
  'Turn on': ['turn on', 'switch on', 'light', 'start'],
  'Turn off': ['turn off', 'switch off', 'put out', 'stop'],
  Unlock: ['unlock'],
  Fix: ['fix', 'repair', 'mend'],
};
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const bare = (s) => norm(s).replace(/^(the|a|an|my|that|this) /, '');

/** How well `words` name `name` (0: not at all). */
function score(words, name) {
  const n = bare(name);
  if (!n || !words) return 0;
  if (n === words) return 100;
  if (n.endsWith(' ' + words) || n.startsWith(words + ' ')) return 60 + words.length;
  if (n.includes(words)) return 40 + words.length;
  const ws = words.split(' ').filter((w) => w.length > 2);
  const hits = ws.filter((w) => n.split(' ').includes(w)).length;
  return hits ? 10 + hits * 5 : 0;
}
/** The best of `list` (each { name }) for these words, or null. */
function best(words, list) {
  let top = null,
    s = 0;
  for (const x of list)
    for (const name of x.names) {
      const k = score(words, name);
      if (k > s) [top, s] = [x, k];
    }
  return top;
}

/**
 * What the words mean. ctx = { verbs: [{ v, name }] offered, things: [{ id, names }], items: [{ id, names }] }.
 */
export function parse(text, ctx) {
  let t = norm(text);
  if (!t) return { kind: 'none', why: 'Type what to do.' };
  /* the action: the Director's names for it first, then the usual words, the longest that fits */
  const ways = [];
  for (const x of ctx.verbs) ways.push([norm(x.name), x.v]);
  for (const v of VERB_IDS) for (const w of SAY[v] || [norm(v)]) ways.push([w, v]);
  ways.sort((a, b) => b[0].length - a[0].length);
  const found = ways.find(([w]) => t === w || t.startsWith(w + ' '));
  if (!found) return { kind: 'none', why: 'Start with an action, like “look at” or “use”.' };
  const v = found[1];
  if (v !== 'Walk' && !ctx.verbs.some((x) => x.v === v)) return { kind: 'none', why: 'That is not something you can do here.' };
  t = t.slice(found[0].length).trim();
  /* what it is about, and what it is used on: "key on chest", "coin to the guard" */
  const [a, b] = t.split(/ (?:on|with|to|at|in|into|onto) /).map(bare);
  if (v === 'Walk') {
    const what = a && best(a, ctx.things);
    return what ? { kind: 'walk', what } : { kind: 'none', why: a ? `There is no “${a}” here.` : 'Walk where? Click the floor, or name a thing.' };
  }
  if (!a) return { kind: 'verb', v, what: null };
  const item = best(a, ctx.items),
    thing = best(a, ctx.things),
    itemFirst = item && (!thing || score(a, item.names[0]) >= score(a, thing.names[0]));
  if (itemFirst && (b || ['Use', 'Give', 'Look at', 'Read', 'Search', 'Smell'].includes(v))) {
    const on = b ? best(b, ctx.things) : null;
    if (b && !on) return { kind: 'none', why: `There is no “${b}” here.` };
    return { kind: 'item', v, item, what: on };
  }
  if (!thing) return { kind: 'none', why: `There is no “${a}” here.` };
  return { kind: 'verb', v, what: thing };
}
