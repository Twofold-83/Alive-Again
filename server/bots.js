/*
 * AI partners for solo play.
 *
 * A bot takes one side of a story. On its turn the server calls
 *
 *     botMove({ role, scene, rules, names, turn, memory, history, trees, assets })
 *
 *   role 'player'   -> returns { x, y, say, emote, action, target, use, point, reacted, talked, answer }
 *   role 'director' -> returns { scene }                   (the whole next scene)
 *
 * `scene` is a private copy the bot may edit freely; `memory` is a small object
 * saved with the story between turns; `history` holds the last few turns; `trees`
 * the dialogue trees it may hold conversations in (shared/dialogue.js); `assets`
 * the story's own pictures, { id, name }.
 * The result goes through exactly the same validation as a human's turn.
 *
 * The built-in bots below are scripted (keyword rules + a few story templates):
 * free, instant, no network. To put a language model behind them, write a module
 * exporting `playerMove(ctx)` and/or `directorMove(ctx)` with the same return
 * shapes and start the server with  BOT_PROVIDER=./my-bot.js . Returning null
 * (or throwing) falls back to the scripted bot for that turn.
 */
import path from 'node:path';
import { pointText, endStep, newEntity, HERO_ASSET, walkable, freeSpot } from '../public/shared/scene-model.js';
import { buildRoom, roomArea } from '../public/shared/rooms.js';
import { treeOf, nodeOf, speakerOf, END } from '../public/shared/dialogue.js';
import { cap } from '../public/shared/names.js';
import { libName, thingName, spriteIndex } from './sprites.js';
import { createRequire } from 'node:module';
import { uid, clamp, r3 } from './util.js';

const require = createRequire(import.meta.url); // plug-in modules and optional libraries are loaded on demand

let custom = null;
if (process.env.BOT_PROVIDER) custom = require(path.resolve(process.env.BOT_PROVIDER));

async function botMove(ctx) {
  const fn = ctx.role === 'director' ? 'directorMove' : 'playerMove';
  if (custom && typeof custom[fn] === 'function') {
    try {
      const out = await custom[fn](ctx);
      if (out) return out;
    } catch (e) {
      console.error('BOT_PROVIDER failed, using scripted bot:', e.message);
    }
  }
  return ctx.role === 'director' ? directorMove(ctx) : playerMove(ctx);
}

const BOT_NAMES = ['Robin', 'Juno', 'Milo', 'Ada', 'Otis', 'Nova', 'Ivy', 'Felix'];
function botName() {
  return pick(BOT_NAMES);
}

/* ---------- helpers ---------- */
function pick(a) {
  return a[Math.floor(Math.random() * a.length)];
}
function chance(p) {
  return Math.random() < p;
}
let story = { assets: [] }; // the story's own pictures, for what they are called (set for each move)
/** A thing in a sentence: the name the Director gave it, else what it is — 'the brown mushroom', 'Old keeper'. */
const the = (e) => thingName(e, story);
/** A library thing nobody named, as one of many: 'a treasure map', 'an amulet', 'some footprints'. */
function aName(sprite) {
  const n = libName('p:' + sprite);
  if (!n) return 'something';
  const low = /^[A-Z][A-Z]/.test(n) ? n : n[0].toLowerCase() + n.slice(1);
  if (/[^s]s$/.test(low)) return 'some ' + low;
  return (/^[aeiou]/.test(low) ? 'an ' : 'a ') + low;
}
const sprite = (e) => (e.asset.startsWith('p:') ? e.asset.slice(2) : '');
let sizes = null, // sprite -> [width, height, group] (the hero is 16 x 33 pixels; group 'char' is someone, 'thing' something)
  sizesOf = null; // the index they were read from (a mod's list may change it: server/sprites.js)
const sizeOf = (e) => {
  if (sizesOf !== spriteIndex()) {
    sizesOf = spriteIndex();
    sizes = new Map(sizesOf.flatMap((c) => c.items.map((i) => [i.slug, [i.w || 16, i.h || 16, c.group]])));
  }
  return sizes.get(sprite(e)) || [16, 16, e.asset.startsWith('d:') ? 'char' : 'thing'];
};
/** Someone rather than something: a person, an animal, a creature (or a paper doll). */
const being = (e) => sizeOf(e)[2] === 'char';
/** Marks on the ground: small, but nothing to pick up. */
const MARKS = ['footprints'];
/** A thing small enough to pick up and carry: no taller than half the hero, as it stands on the stage. */
function portable(e) {
  const [w, h, group] = sizeOf(e);
  return group === 'thing' && !MARKS.includes(sprite(e)) && h * (e.scale || 1) <= 16 && w * (e.scale || 1) <= 20;
}
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function nearest(from, list) {
  return list.slice().sort((a, b) => dist(a, from) - dist(b, from))[0];
}
function ent(kind, name, x, y, say = '', scale = 1) {
  return newEntity('p:' + name, { id: `${kind}-${uid()}`, x, y, scale, say });
}
/** Free floor near a spot, for something new: on the floor of the room (or the ground under the backdrop's sky), as far
 * from everything else as can be found — never on top of someone. */
function spotNear(scene, at, spread = 0.2) {
  const low = scene.level ? 0.3 : 0.66; // a backdrop alone has its ground in the lower part
  let best = null;
  for (let i = 0; i < 48; i++) {
    const x = clamp(at.x + (Math.random() * 2 - 1) * spread, 0.08, 0.92),
      y = clamp(at.y + (Math.random() * 2 - 1) * spread * 0.5, low, 0.94);
    if (!walkable(scene, x, y)) continue;
    const gap = Math.min(9, ...scene.entities.map((o) => Math.hypot(o.x - x, (o.y - y) * 0.75)));
    if (!best || gap > best.gap) best = { x, y, gap };
  }
  return best ? { x: r3(best.x), y: r3(best.y) } : freeSpot(scene, low);
}
/** Beside a thing, on ground the hero can stand on: where the hero walks to deal with it. */
function besideIt(scene, e) {
  for (const dx of [-0.11, 0.11, -0.16, 0.16])
    for (const dy of [0.02, 0, 0.05]) {
      const x = clamp(e.x + (e.x > 0.5 ? dx : -dx), 0.05, 0.95),
        y = clamp(e.y + dy, 0.15, 1);
      if (walkable(scene, x, y)) return { x: r3(x), y: r3(y) };
    }
  return null;
}

/* ====================================================================
 * Scripted PLAYER: looks at what is on stage and makes a simple choice.
 * ==================================================================== */
/** What the computer hero says in a conversation, in its own words. */
const OWN_WORDS = [
  'Tell me more about that.',
  'Why should I believe you?',
  'What do you want from me?',
  'I need to think about it.',
  'Who else knows?',
];

/** What the computer hero answers a question with, by what it asks: who, where, why, what — or yes or no. */
const HERO_REPLIES = [
  [/\bwho\b|\bname\b/, ['Just a traveller. And you?', 'Nobody you would know.', 'Someone who got lost. Who are you?']],
  [/\bwhere\b/, ['I wish I knew.', 'Somewhere far from home.', 'I came by the road. Where am I?']],
  [/\bwhy\b/, ['I had no choice.', 'I am still working that out.', 'Does it matter?']],
  [/\b(what|how|which)\b/, ['I am not sure yet.', 'Show me, and I will tell you.', 'I was hoping you would tell me.']],
];
const YES_NO = ['Yes.', 'No.', 'Maybe. Why do you ask?', "I don't know yet.", "I'd rather not say.", 'Yes… I think so.', 'Who wants to know?'];
function replyTo(question) {
  const q = String(question).toLowerCase().split('?')[0], // (the first question asked)
    hit = HERO_REPLIES.find(([re]) => re.test(q));
  return pick(hit ? hit[1] : YES_NO);
}

/** What the Director asked for, answered the way a person would: the die rolled, a place or a thing chosen, an item
 * given up, the picture seen. The hero rolls only when asked. */
function answerAsk(scene) {
  const ask = scene.ask;
  if (!ask) return null;
  if (ask.kind === 'roll') return { roll: true };
  if (ask.kind === 'image') return { seen: true };
  if (ask.kind === 'place' && ask.places.length) return { index: Math.floor(Math.random() * ask.places.length) };
  if (ask.kind === 'target' && ask.targets.length) return { id: pick(ask.targets) };
  if (ask.kind === 'discard' && scene.sheet.inv.length) return { id: pick(scene.sheet.inv).id };
  return null;
}
/** A conversation: the one going on, or one with a being that talks (its "Talk to" opens a dialogue tree) — always
 * with one it has not talked to yet, now and then again with another. The steps a person would take in the box — a few
 * of the answers on offer, perhaps their own words, or leaving — and who it is with; null when it talks to nobody. */
function converse(scene, trees, memory) {
  let talk = scene.talk,
    tree = talk && treeOf(trees, talk.tree),
    being = tree && speakerOf(scene, tree, talk);
  const steps = [];
  if (!tree) {
    const treeOfIt = (e) => Object.values((e.active && e.active.re) || {}).find((r) => r && treeOf(trees, r.dialogue)),
      talkers = scene.entities.filter((e) => !e.hidden && !e.bg && e.id !== scene.heroId && treeOfIt(e)),
      heard = (memory.heard ||= []),
      fresh = talkers.filter((e) => !heard.includes(treeOfIt(e).dialogue));
    if (!fresh.length && !(talkers.length && chance(0.6))) return null;
    being = pick(fresh.length ? fresh : talkers);
    tree = treeOf(trees, treeOfIt(being).dialogue);
    if (!heard.includes(tree.id)) heard.push(tree.id);
    if (heard.length > 20) heard.shift(); // (the last twenty are remembered)
    const first = nodeOf(tree, tree.start);
    if (!first) return null;
    steps.push({ t: tree.id, open: being.id });
    talk = { tree: tree.id, node: first.id };
  }
  for (let i = 0; i < 3; i++) {
    const node = nodeOf(tree, talk.node);
    if (!node) break;
    if (node.free && (!node.answers.length || chance(0.3))) {
      steps.push({ t: tree.id, n: node.id, say: pick(OWN_WORDS) }); // the Director decides where these lead
      break;
    }
    if (!node.answers.length) {
      steps.push({ t: tree.id, n: node.id, leave: true });
      break;
    }
    const a = pick(node.answers);
    steps.push({ t: tree.id, n: node.id, a: a.id });
    if (a.to === END || !nodeOf(tree, a.to)) break;
    talk = { ...talk, node: a.to };
  }
  return { steps, being };
}

function playerMove({ scene, memory, rules, trees = [], assets = [] }) {
  story = { assets };
  const hero = scene.entities.find((e) => e.id === scene.heroId);
  const others = scene.entities.filter((e) => e.id !== scene.heroId && !e.hidden && !e.bg); // (background is only scenery)
  const speakers = others.filter((e) => e.say);
  const asked = speakers.find((e) => e.say.includes('?'));
  const mods = (rules && rules.modules) || {};
  const adventure = rules && rules.type === 'adventure';

  let say = '';
  if (asked) say = replyTo(asked.say);
  else if (speakers.length)
    say = pick([
      'Tell me more.',
      "I don't believe you.",
      'What do you want from me?',
      'Fine. Lead the way.',
      "That's not what I expected.",
      'Why should I trust you?',
      'Go on…',
      'Then we should hurry.',
    ]);
  else if (scene.narration)
    say = pick(['Hello? Is anyone here?', 'What is this place?', 'I have a bad feeling about this.', 'Well. Here goes nothing.', '', '']);
  else say = pick(['Hello?', '…', '']);

  const out = {
    x: hero ? hero.x : 0.5,
    y: hero ? hero.y : 0.8,
    say,
    action: '',
    target: null,
    use: null,
    point: null,
    reacted: [],
    talked: [],
    answer: answerAsk(scene), // what the Director asked comes first (a roll only then)
    emote: chance(0.5) ? pick([':)', '?', '!!', '>:(', ':(', '♥']) : '',
  };
  const walkTo = (e) => {
    const at = besideIt(scene, e);
    if (at) Object.assign(out, at);
  };

  const mode = (rules && rules.player) || 'free';
  if (scene.choices.length && (mode === 'limited' || chance(0.7))) {
    out.action = pick(scene.choices);
    return out;
  }
  if (mode === 'tell') {
    out.action = pick([
      'I walk up to whoever is closest and ask what is going on.',
      'I search the place for anything useful.',
      'I try the nearest door.',
      'I hide and watch what happens.',
      'I pick up the most interesting thing I can see.',
    ]);
    return out;
  } // take an offered choice
  /* a conversation the Director prepared: the box is open, or a being would talk */
  const talk = converse(scene, trees, memory);
  if (talk && talk.steps.length) {
    out.talked = talk.steps;
    out.say = ''; // the words are in the box
    if (talk.being) walkTo(talk.being);
    return out;
  }
  /* a clickable thing the Director prepared: one of its actions, answered at once */
  const clickable = others.filter((e) => e.active && Object.entries(e.active.re || {}).some(([, r]) => r && !r.dialogue));
  if (clickable.length && chance(0.45)) {
    const e = pick(clickable),
      verb = pick(Object.entries(e.active.re).filter(([, r]) => r && !r.dialogue))[0];
    out.reacted = [{ id: e.id, verb }];
    walkTo(e);
    memory.lastTarget = e.id;
    return out;
  }
  if (mods.inventory && scene.sheet.inv.length && chance(0.25)) {
    out.use = pick(scene.sheet.inv).id;
    return out;
  }

  // otherwise choose something on stage to deal with, preferably not the same thing as last turn
  const fresh = others.filter((e) => e.id !== memory.lastTarget);
  const target = speakers.length && chance(0.5) ? pick(speakers) : pick(fresh.length ? fresh : others);
  if (target && chance(0.75)) {
    memory.lastTarget = target.id;
    walkTo(target);
    if (adventure && chance(0.6))
      out.point = { verb: pick(being(target) ? ['Talk to', 'Look at'] : ['Look at', 'Open', 'Use', 'Push']), id: target.id }; // as the action bar would
    else if (mods.inventory && !being(target) && chance(0.5))
      out.target = target.id; // (reaching for a thing, not a person)
    else
      out.action = `${pick(being(target) ? ['nods to', 'waves at', 'bows to', 'eyes'] : ['takes a closer look at', 'points at', 'carefully touches', 'circles around'])} ${the(target)}`;
  } else if (chance(0.6)) {
    out.x = clamp(out.x + (Math.random() - 0.5) * 0.4, 0.05, 0.95);
    out.action = pick(['looks around', 'waits and listens', 'searches the ground', 'takes a step back', 'checks their pockets']);
  }
  if (!out.say && !out.action && !out.target && !out.point) out.action = 'looks around';
  return out;
}

/* ====================================================================
 * Scripted DIRECTOR: a handful of places, and keyword-driven reactions.
 * ==================================================================== */
// cast rows: [kind, sprite, x, y, opening line, scale]   kind: npc | obj. Sizes go by the hero (16 x 33 pixels).
// room: the room builder's theme the place is laid out with (shared/rooms.js), so that what is told and what is shown
// agree; without one, the backdrop alone (a sky with ground under it).
const PLACES = [
  {
    id: 'forest',
    title: 'The Forest',
    room: 'deadwood',
    mood: 'm:eerie',
    open: 'You wake in a forest you do not remember entering.',
    arrive: 'The path ends among tall, silent trees.',
    cast: [
      ['npc', 'mage', 0.7, 0.8, 'Ah. You are finally awake.'],
      ['obj', 'pine', 0.14, 0.62, '', 1.1],
      ['obj', 'pine', 0.86, 0.6, '', 1],
      ['obj', 'crate', 0.48, 0.88],
    ],
  },
  {
    id: 'room',
    title: 'A Locked Room',
    room: 'study',
    mood: 'm:tense',
    open: 'Rain on the window. Someone has been in your room.',
    arrive: 'A dim room. The door clicks shut behind you.',
    cast: [
      ['npc', 'detective', 0.72, 0.82, 'Do not touch anything. Where were you last night?'],
      ['obj', 'door', 0.12, 0.56],
      ['obj', 'letter', 0.45, 0.88, '', 0.7],
      ['obj', 'candle', 0.88, 0.62, '', 0.8],
    ],
  },
  {
    id: 'beach',
    title: 'The Shore',
    room: 'seashore',
    mood: 'm:sea',
    open: 'The tide brought you here. The boat is gone.',
    arrive: 'Sand under your feet, and the sound of waves.',
    cast: [
      ['npc', 'crab', 0.66, 0.86, 'Psst. You. Tall one. Down here.', 0.45],
      ['obj', 'palm', 0.86, 0.62, '', 1.1],
      ['obj', 'message-in-bottle', 0.3, 0.88, '', 0.8],
      ['obj', 'rowboat', 0.16, 0.6, '', 1.2],
    ],
  },
  {
    id: 'space',
    title: 'Far From Home',
    backdrop: 'b:moon',
    mood: 'm:space',
    open: 'Your ship has landed somewhere it should not have.',
    arrive: 'Stars in every direction. The ground hums.',
    cast: [
      ['npc', 'alien-grey', 0.7, 0.8, 'Visitor. State your purpose.'],
      ['obj', 'rocket', 0.15, 0.74, '', 2.2],
      ['obj', 'crystal-ball', 0.5, 0.9, '', 0.8],
    ],
  },
  {
    id: 'cave',
    title: 'The Cave',
    room: 'cave',
    mood: 'm:dungeon',
    open: 'The torch is almost out. Something breathes in the dark.',
    arrive: 'Cold stone, and a slow breathing ahead.',
    cast: [
      ['npc', 'dragon', 0.72, 0.76, 'Who dares wake me?', 1.8],
      ['obj', 'money-bag', 0.5, 0.88],
      ['obj', 'rock', 0.13, 0.84, '', 1.3],
      ['obj', 'sword', 0.3, 0.6, '', 0.8],
    ],
  },
  {
    id: 'night',
    title: 'The Empty Village',
    room: 'village',
    mood: 'm:sad',
    open: 'Midnight. The village is empty, except for one light.',
    arrive: 'Night has fallen. A single window glows.',
    cast: [
      ['npc', 'ghost', 0.68, 0.72, 'You can see me? Nobody has seen me in years.'],
      ['obj', 'house', 0.2, 0.62, '', 2.2],
      ['obj', 'gravestone', 0.86, 0.84],
      ['obj', 'candle', 0.5, 0.88, '', 0.7],
    ],
  },
  {
    id: 'meadow',
    title: 'A Bright Morning',
    room: 'garden',
    mood: 'm:town',
    open: 'A bright morning. A stranger waves from across the field.',
    arrive: 'Sunlight, tall grass, and somebody waving.',
    cast: [
      ['npc', 'farmer', 0.7, 0.82, 'You there! Have you seen a runaway pig?'],
      ['obj', 'sunflower', 0.12, 0.86],
      ['obj', 'house', 0.84, 0.6, '', 2.2],
      ['obj', 'bucket', 0.45, 0.88, '', 0.8],
    ],
  },
  {
    id: 'castle',
    title: 'The Great Hall',
    room: 'hall',
    mood: 'm:heroic',
    open: 'The great hall is silent. The throne is not empty.',
    arrive: 'Stone pillars. Torchlight. A throne.',
    cast: [
      ['npc', 'king', 0.7, 0.74, 'Kneel. Or explain yourself. Quickly.'],
      ['npc', 'lancer', 0.88, 0.84, ''],
      ['obj', 'crown', 0.5, 0.88, '', 0.7],
      ['obj', 'door', 0.1, 0.56],
    ],
  },
  {
    id: 'swamp',
    title: 'The Swamp',
    room: 'marsh',
    mood: 'm:spooky',
    open: 'The mud pulls at your boots. Something is laughing.',
    arrive: 'Green fog, black water, and a croaking laugh.',
    cast: [
      ['npc', 'frog', 0.66, 0.86, 'Ribbit. That is frog for: you owe me a favour.', 0.45],
      ['obj', 'mushroom-brown', 0.2, 0.88, '', 0.8],
      ['obj', 'suitcase', 0.44, 0.9, '', 1.3],
      ['obj', 'bush', 0.86, 0.78, '', 1.4],
    ],
  },
];
// [sprite, line, scale]
const VISITORS = [
  ['vampire', 'Good evening. I believe you have something of mine.'],
  ['girl', 'Are you lost too?'],
  ['robot', 'SCANNING. You are not on the list.'],
  ['wolf', '…', 0.7],
  ['fairy', 'Shh! They will hear you.', 0.8],
  ['lancer', 'Halt! Nobody passes without the word.'],
  ['elf', 'We have been expecting you, though not so soon.'],
  ['cat', 'Mrow.', 0.45],
];
const CLUES = ['key-silver', 'scroll', 'footprints', 'letter', 'diamond-ring', 'flashlight', 'map'];
const LOOT = ['key-gold', 'diamond', 'scroll', 'sword', 'snake', 'money-bag', 'amulet', 'spider'];
const LOOT_SIZE = { snake: 0.5, spider: 0.4, sword: 0.8 }; // (the rest are small things: about a third of the hero)
const CONTAINERS = ['crate', 'suitcase', 'gift', 'money-bag', 'urn'];
const EXITS = ['door', 'house', 'house', 'rocket', 'rowboat'];

/** Lay a place out on the stage: its room (or its backdrop), its people and things on the floor, the hero among them. */
function buildPlace(scene, place, hero, narration) {
  const area = place.room ? roomArea('room') : { x0: 0.06, y0: 0.62, x1: 0.94, y1: 0.94 };
  scene.backdrop = place.room ? 'b:black' : place.backdrop;
  scene.level = place.room ? buildRoom(place.room) : null;
  scene.mood = place.mood;
  scene.narration = narration;
  scene.card = place.title;
  scene.drawing = [];
  scene.weather = place.id === 'swamp' ? 'fog' : place.id === 'cave' ? 'dark' : '';
  scene.entities = place.cast.map(([kind, name, x, y, say, scale]) =>
    ent(kind, name, r3(clamp(x, area.x0, area.x1)), r3(clamp(y, area.y0 + 0.08, area.y1)), say || '', scale || 1),
  );
  if (hero) {
    hero.x = 0.3;
    hero.y = r3(clamp(0.82, area.y0, area.y1));
    scene.entities.push(hero);
  }
}
/** A ready-made scene the Director can drop in ("Random scene" button). */
function randomPlace() {
  const scene = {},
    place = pick(PLACES);
  buildPlace(scene, place, null, '');
  const { backdrop, level, mood, weather, card, entities } = scene;
  return { backdrop, level, mood, weather, card, narration: place.open, entities };
}

/** Words that say little about what a line is about. */
const SMALL_WORDS = new Set(
  "the and you your are was were what who why how where when this that with for not but all can will would could have has had its it’s it's did does just then than them they she him her his our out too very there here from into about some any yes".split(
    ' ',
  ),
);
const wordsOf = (s) =>
  new Set(
    (
      String(s)
        .toLowerCase()
        .match(/[a-z']{3,}/g) || []
    ).filter((w) => !SMALL_WORDS.has(w)),
  );
/**
 * The Player answered a being in their own words (scene.talk.said): the conversation goes on at the line that fits
 * them best — where an answer on offer that shares their words leads, else a line that shares their words, else the
 * one line the conversation goes on to — or, when nothing fits, the being ends it politely. Never the same line again.
 */
function routeWords(scene, tree, talk) {
  const said = wordsOf(talk.said),
    at = nodeOf(tree, talk.node),
    plain = (s) =>
      String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    same = at && at.answers.find((a) => plain(a.text) === plain(talk.said)), // they typed an answer on offer
    shared = (s) => [...wordsOf(s)].filter((w) => said.has(w)).length,
    best = (list, score) =>
      list
        .map((x) => [x, score(x)])
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])[0];
  const answer = at && best(at.answers, (a) => shared(a.text)),
    line = best(
      tree.nodes.filter((n) => n.id !== talk.node && n.line),
      (n) => shared(n.line),
    ),
    onward = at ? [...new Set(at.answers.map((a) => a.to).filter((id) => id !== END && id !== talk.node && nodeOf(tree, id)))] : [];
  const to = same ? same.to : answer ? answer[0].to : line ? line[0].id : onward.length === 1 ? onward[0] : END;
  if (to !== END && nodeOf(tree, to)) return void (scene.talk = { ...talk, node: to, said: '' });
  scene.talk = null; // the conversation ends, with a word of farewell
  const sp = speakerOf(scene, tree, talk);
  if (sp)
    sp.say = pick([
      'I have said all I can say about that.',
      'Hm. Let us leave it there.',
      'I do not know what to say to that. Good day.',
      'That is all I can tell you. Go well.',
    ]);
}

/** Words spoken to the Director's people: [what they hold, the answers]. */
const TALK_RULES = [
  [/\b(who|name)\b/, ['Names have power here. Call me a friend.', 'Who I am matters less than who you are.', 'Nobody you need to fear. Probably.']],
  [/\bwhere\b/, ['Where? The very edge of the map.', 'Closer to home than you think.', 'Somewhere you were never meant to find.']],
  [/\bwhy\b/, ['Because someone must. Tonight, that someone is you.', 'I ask myself the same thing.', 'You would not like the answer.']],
  [/\b(what|how)\b/, ['It is simpler than it looks. Watch.', 'What you see is only half of it.', 'I will explain on the way. Come.']],
  [/\bhelp\b/, ['Help has a price. What will you give me?', 'I thought you would never ask.', 'I cannot. But I know who can.']],
  [/\b(yes|ok|okay|sure|fine|agreed)\b/, ['Good. Then we have no time to lose.', 'I knew you would say that.', 'Brave. Or foolish. We will see.']],
  [/\b(no|never|nope|refuse)\b/, ['No? A pity. The night is long.', 'Think again. I will wait.', 'Then you are on your own.']],
  [/\b(thank|thanks)\b/, ['Do not thank me yet.', 'Thank me when it is over.']],
  [
    /\b(hello|hi|hey|greetings|morning|evening|talk)\b/,
    ['Hello yourself. You look lost.', 'There you are. I was beginning to worry.', 'Hello. Keep your voice down.'],
  ],
  [/\b(sorry|apolog)/, ['Sorry mends nothing. But it is a start.', 'Forget it. We have bigger problems.']],
  [/\?/, ['A good question. I wish I had a good answer.', 'Ask me again when the sun is up.', 'You already know. You just do not like it.']],
];
/** An answer to what was said (a question, a greeting, a yes or a no…), or null when nothing in it calls for one. */
function answerTo(words) {
  const hit = TALK_RULES.find(([re]) => re.test(String(words).toLowerCase()));
  return hit ? pick(hit[1]) : null;
}

function directorMove({ scene, memory, turn, rules, trees = [], assets = [] }) {
  story = { assets };
  const mods = (rules && rules.modules) || {};
  let hero = scene.entities.find((e) => e.id === scene.heroId);
  if (!hero) {
    hero = newEntity(HERO_ASSET, { id: 'hero', x: 0.3, y: 0.82 });
    scene.entities.push(hero);
    scene.heroId = hero.id;
  }
  const npcs = () => scene.entities.filter((e) => e.id.startsWith('npc-'));
  const objs = () => scene.entities.filter((e) => e.id.startsWith('obj-'));
  const offer = () => {
    // quick choices for the Player's next turn
    const c = [];
    const box = objs().find((o) => CONTAINERS.includes(sprite(o))),
      small = objs().find((o) => portable(o) && !CONTAINERS.includes(sprite(o))),
      who = npcs()[0];
    if (box) c.push(`Open ${the(box)}`);
    if (who) c.push(`Talk to ${the(who)}`);
    if (small) c.push(`Take ${the(small)}`);
    c.push(pick(['Look around', 'Leave this place', 'Wait and listen']));
    scene.choices = c.slice(0, 3);
  };
  endStep(scene, { choices: true }); // last turn's moments are over

  if (turn === 0 || !memory.place) {
    // opening scene
    const place = pick(PLACES);
    memory.place = place.id;
    memory.beat = 0;
    buildPlace(scene, place, hero, place.open);
    if (mods.stats && !scene.sheet.stats.length)
      scene.sheet.stats = [
        { id: 'hp', name: 'Health', value: 5, max: 5 },
        { id: 'gold', name: 'Gold', value: 0, max: null },
      ];
    offer();
    return { scene };
  }

  const said = hero.say || '';
  const tgt = scene.entities.find((e) => e.id === scene.target);
  const item = scene.sheet.inv.find((i) => i.id === scene.use);
  let did = [pointText(scene, (e) => libName(e.asset).toLowerCase() || 'this'), scene.action].filter(Boolean).join(', '); // an aimed action, and what was written
  if (tgt && !did) did = tgt.id.startsWith('npc-') ? (said ? '' : 'hello') : 'take'; // reaching for something means wanting it
  const text = ` ${said} ${did} `.toLowerCase();
  const has = (re) => re.test(text);

  // last turn's lines and effects are over: the Player's line has been heard too, it does not hang over the next scene
  scene.entities = scene.entities.filter((e) => !e.id.startsWith('fx-'));
  endStep(scene, { lines: 'all' });
  for (const e of scene.entities) if (e !== hero) e.emote = '';
  scene.narration = '';
  /* the Player answered someone in their own words: that was their action this turn — the conversation goes on (or
     ends politely) and nothing else happens */
  const talking = scene.talk && scene.talk.said && treeOf(trees, scene.talk.tree);
  if (talking) {
    routeWords(scene, talking, scene.talk);
    offer();
    return { scene };
  }
  const remove = (e) => {
    scene.entities = scene.entities.filter((x) => x !== e);
  };
  const npc = (tgt && tgt.id.startsWith('npc-') && tgt) || nearest(hero, npcs());
  /* what the Player said is answered: a question gets an answer, whatever else they did (a blow or a kiss excepted) */
  const reply = said ? answerTo(said) : null;
  const speak = (lines, toWhatWasDone = false) => {
    if (npc) {
      npc.say = !toWhatWasDone && reply ? reply : pick(lines);
      npc.x = clamp(npc.x + (hero.x - npc.x) * 0.25, 0.05, 0.95);
    }
    return !!npc;
  };
  const fx = (name, at) => scene.entities.push({ ...ent('fx', name, clamp(at.x + 0.04, 0, 1), clamp(at.y - 0.1, 0.1, 1)), scale: 0.9, fx: 'pulse' });
  const visitor = () => {
    const [name, line, scale] = pick(VISITORS),
      at = spotNear(scene, { x: hero.x > 0.5 ? 0.15 : 0.85, y: 0.8 }, 0.12);
    scene.entities.push(ent('npc', name, at.x, at.y, line, scale || 1));
  };
  const stat = (re) => (mods.stats ? scene.sheet.stats.find((s) => re.test(s.name)) : null);
  const travel = (lead) => {
    const place = pick(PLACES.filter((p) => p.id !== memory.place));
    memory.place = place.id;
    buildPlace(scene, place, hero, `${lead} ${place.arrive}`);
    scene.sfx = 'magic';
  };
  memory.beat = (memory.beat || 0) + 1;
  let moved = false;

  if (item) {
    // the Player used something from the inventory
    scene.sheet.inv = scene.sheet.inv.filter((i) => i !== item);
    const g = the(item);
    if (chance(0.5)) {
      travel(`You use ${g}. Something gives way, and you step through.`);
      moved = true;
    } else {
      scene.narration = `You use ${g}. ${pick(['It crumbles to dust — but it worked.', 'A hidden lock clicks open.', 'For a second, everything glows.'])}`;
      scene.burst = 'flash';
      scene.sfx = 'magic';
      speak(['How did you know to do that?', 'Impossible…', 'Well done. I underestimated you.']);
    }
  } else if (!said && !did) {
    // the Player only moved, or ran out of time
    const o = nearest(hero, objs());
    if (o && dist(o, hero) < 0.2) scene.narration = `You stand beside ${the(o)}. It seems to be waiting for you to do something.`;
    else if (!speak(['Well? Say something.', 'You are very quiet.', 'Take your time. I have all night.', 'Cat got your tongue?']))
      scene.narration = 'The silence stretches. Something has to give.';
  } else if (has(/\b(attack|hit|fight|kill|stab|punch|kick|shoot|slap|sword|destroy|smash|break|bite|strike)/)) {
    scene.mood = 'm:tense';
    scene.burst = 'shake';
    scene.sfx = 'boom';
    if (npc) {
      fx('explosion', npc);
      if (chance(0.4)) {
        scene.narration = `${cap(the(npc))} bolts into the distance. You are alone now.`;
        remove(npc);
      } else {
        speak(['Ow! Was that really necessary?', 'So that is how it is going to be.', 'You will regret that.', 'Stop! I am on your side!'], true);
        npc.emote = '>:(';
        npc.fx = 'shake';
        npc.x = clamp(npc.x + (npc.x > hero.x ? 0.12 : -0.12), 0.05, 0.95);
        const hp = stat(/health|hp|life/i);
        if (hp && chance(0.6)) {
          hp.value -= 1;
          scene.burst = 'hurt';
          scene.narration = 'It hits back. That hurt.';
          if (hp.value <= 0) {
            hp.value = hp.max || 5;
            travel('Everything goes dark. When you open your eyes again…');
            moved = true;
          }
        }
      }
    } else {
      const o = nearest(hero, objs());
      if (o) {
        fx('explosion', o);
        remove(o);
        scene.narration = `${cap(the(o))} breaks apart. The noise carries a long way.`;
      } else scene.narration = 'You swing at nothing. The air does not mind.';
    }
  } else if (has(/\b(open|unlock|knock|enter|unwrap)/)) {
    const box = nearest(
      hero,
      objs().filter((o) => CONTAINERS.includes(sprite(o))),
    );
    const door = objs().find((o) => EXITS.includes(sprite(o)));
    if (box) {
      const loot = pick(LOOT);
      scene.narration = `It creaks open. Inside: ${aName(loot)}.`;
      box.asset = 'p:' + loot;
      box.id = 'obj-' + uid();
      box.scale = LOOT_SIZE[loot] || 0.9;
      box.fx = 'glow';
      scene.sfx = 'bell';
      const gold = stat(/gold|coin|money/i);
      if (gold && chance(0.5)) {
        gold.value += 3;
        scene.narration += ' — and a few coins.';
      }
      speak(['I would be careful with that.', 'So it was there all along…', 'Close it. Close it now!']);
    } else if (door) {
      travel('You step through.');
      moved = true;
    } else {
      const at = spotNear(scene, { x: hero.x > 0.5 ? 0.12 : 0.88, y: scene.level ? 0.5 : 0.7 }, 0.08);
      scene.entities.push(ent('obj', 'door', at.x, at.y));
      scene.sfx = 'knock';
      scene.narration = 'Nothing here opens. But a door you had not noticed stands in the shadows.';
    }
  } else if (has(/\b(take|pick|grab|steal|pocket|get|collect|keep|lift)/)) {
    const o =
      (tgt && tgt.id.startsWith('obj-') && portable(tgt) && tgt) ||
      nearest(
        hero,
        objs().filter((x) => portable(x) && !CONTAINERS.includes(sprite(x))), // (a box is opened, not carried off)
      );
    if (o) {
      remove(o);
      if (mods.inventory) {
        scene.sheet.inv.push({ id: uid(), asset: o.asset, name: '' });
        scene.narration = `You take ${the(o)}. It is yours now.`;
      } else scene.narration = `You take ${the(o)}. It is heavier than it looks.`;
      speak(['I saw that.', 'Keep it safe. You will need it.', 'That does not belong to you… but fine.']);
    } else
      scene.narration = tgt
        ? `${cap(the(tgt))} ${MARKS.includes(sprite(tgt)) ? 'cannot be picked up' : 'will not budge'}.`
        : 'There is nothing here you can carry.';
  } else if (has(/\b(run|flee|escape|leave|go|walk|exit|follow|climb|swim|travel|continue|north|south|east|west|away|outside|jump|fly|sail|ride)/)) {
    travel(pick(['You press on.', 'You do not look back.', 'A long walk later:']));
    moved = true;
  } else if (has(/\b(look|examine|search|inspect|read|check|investigate|listen|smell|touch|study|watch|closer)/)) {
    const clue = pick(CLUES),
      at = spotNear(scene, hero, 0.18);
    scene.entities.push({ ...ent('obj', clue, at.x, at.y, '', 0.7), fx: 'glow' });
    scene.narration = `You look closer and find something you missed before: ${aName(clue)}.`;
    speak(['Hm. I was hoping you would not find that.', 'Now that is interesting.', 'Do you know what it means?']);
  } else if (has(/\b(sleep|wait|rest|sit|hide|nap)/)) {
    scene.weather = scene.weather === 'night' ? '' : scene.weather || 'night'; // night falls, or the day comes (a fog stays)
    scene.mood = 'm:calm';
    scene.narration = 'Time passes. When you look up, the light has changed.';
    const hp = stat(/health|hp|life/i);
    if (hp && hp.max && hp.value < hp.max) hp.value += 1;
    if (chance(0.6)) visitor();
  } else if (has(/\b(love|kiss|hug|marry|dance|flirt)/)) {
    if (npc) {
      fx('heart', npc);
      speak(['Oh! This is… unexpected.', 'We have only just met!', 'Well. Nobody has asked me that before.'], true);
      npc.emote = 'o_o';
      scene.mood = 'm:love';
    } else scene.narration = 'A lovely thought, but there is nobody here to share it with.';
  } else if (has(/\b(give|offer|show|hand|pay|trade)/) && npc) {
    speak(['For me? …I accept.', 'Keep it. You will need it more than I do.', 'That changes things. Follow me.'], true);
  } else if (said || has(/\b(talk|ask|speak|hello|greet)/)) {
    // talk
    const hit = answerTo(text);
    const quote = said.length > 40 ? said.slice(0, 40) + '…' : said;
    const fallback = said
      ? [
          `“${quote}” — I have heard stranger things.`,
          'Is that so?',
          'Hm. Interesting.',
          'You talk like someone I used to know.',
          `“${quote}”, you say. Then we must be careful.`,
        ]
      : ['Yes? I am listening.', 'Speak, then.'];
    if (!speak(hit ? [hit] : fallback, true)) {
      scene.narration = 'Your voice echoes. For a while, nobody answers.';
      visitor();
    }
  } else {
    // an action we have no rule for
    scene.narration = pick([
      'You try it. Nothing happens — at first.',
      'It works better than you expected.',
      'Somewhere, something notices what you just did.',
      'For a moment you are sure it was a mistake.',
    ]);
    speak(['Interesting choice.', 'I would not have done that.', 'Ha! Bold.', 'Careful…']);
  }

  /* a question nobody has answered yet: the one who listens answers it */
  if (reply && !moved && npc && scene.entities.includes(npc) && !npc.say) npc.say = reply;
  if (scene.roll && scene.roll.by === 'player' && !moved) {
    // the dice had their say
    const good = scene.roll.value > scene.roll.sides / 2;
    scene.narration = `${scene.narration} ${good ? 'Luck is with you.' : 'Luck is not with you today.'}`.trim();
  }
  // every few beats, the world does something on its own
  if (!moved && memory.beat % 4 === 0) {
    if (npcs().length < 2 && chance(0.6)) {
      visitor();
      scene.narration = (scene.narration + ' Someone else arrives.').trim();
    } else {
      scene.mood = pick(['m:tense', 'm:eerie', 'm:quest']);
      scene.narration = (
        scene.narration +
        ' ' +
        pick(['Far away, a bell begins to ring.', 'The ground trembles, once.', 'The wind changes direction.', 'A light goes out.'])
      ).trim();
    }
  }
  offer();
  return { scene };
}

export { botMove, botName, randomPlace };
