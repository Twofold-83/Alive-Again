/*
 * The fields of a scene and of a thing on its stage, each written down once: what it holds when new (def), how
 * whatever a client sends is cut to size (clean), and how long it lasts (life). Everything else is derived from
 * these lists — a new scene or thing, filling in an older one, the server's check of a turn, and the groups of
 * fields that are over when a step or a turn ends (see scene-model.js for what the groups mean).
 *
 *   life   place    stays until the Director changes it       cast    the things on the stage, and who the hero is
 *          sheet    the hero's sheet, and a running battle     step    belongs to the step that made it
 *          telling  narration, camera, the earlier steps       ask     what the Director wants of the Player next
 *          did      what the Player did (never sent back)      roll    the die of a turn (either side may roll)
 */
import { str, text, num, int, r3, arr, uid, okId, okPic, HEX } from './clean.js';
import { MAX_ENTITIES, MAX_STEPS, MAX_INV, MAX_STATS, MAX_VARS, MAX_EXITS, SIZE_MIN, SIZE_MAX } from './limits.js';
import { ATTRS, newAttrs, cleanAttrs, cleanWeapon, cleanFoeStats, cleanLevelups } from './stats.js';
import { cleanBattle } from './battle.js';
import { cleanInspect } from './closeups.js';
import { cleanTalk } from './dialogue.js';
import { FEELS, LIGHTS } from './options.js';

export const HERO_ASSET = 'p:hero';
/* Library pictures that were given another name: a story that still holds the old one is shown the new one. */
const RENAMED = {
  'p:castle-gelatinous-cube': 'p:castle-glass-jelly',
  'p:castle-eye-tyrant': 'p:castle-lidded-watcher',
  'p:castle-carrion-crawler': 'p:castle-charnel-grub',
  'p:castle-owlbear-moulting': 'p:castle-great-owl-moulting',
  'p:castle-hook-horror': 'p:castle-vulture-hooks',
  'p:castle-stirge-bloodsucker': 'p:castle-needle-bat',
  'p:castle-piercer-stalagmite': 'p:castle-stalagmite-mouth',
  'p:castle-rot-grubs': 'p:castle-arm-maggots',
  'p:twenties-byakhee': 'p:twenties-star-flyer',
  'p:twenties-hound-angles': 'p:twenties-corner-hound',
};
/** The name a library picture goes by today. */
export const renamedAsset = (a) => (typeof a === 'string' && Object.hasOwn(RENAMED, a) ? RENAMED[a] : a);
const fresh = (f) => (typeof f.def === 'function' ? f.def() : f.def);
const bool = (v) => !!v;
const line = (n) => (v) => str(v, n);

/* ---------- small cleaners ---------- */
export function cleanFeel(f) {
  return FEELS.some((x) => x[0] === f) ? f : '';
}
/** Five joint angles of a paper-doll character, or null. */
export function cleanPose(p) {
  return Array.isArray(p) && p.length === 5 ? p.map((v) => int(v, -180, 180, 0)) : null;
}
/** Recorded motion: flat [ms, x, y, ms, x, y, ...], at most 10 seconds, a little beyond the edges (things may enter from outside). */
export function cleanTrackPts(raw) {
  const pts = [];
  let last = 0;
  for (let i = 0; i + 2 < raw.length && i < 660; i += 3) {
    last = Math.max(last, int(raw[i], 0, 10000, 0));
    pts.push(last, r3(num(raw[i + 1], -0.3, 1.3, 0)), r3(num(raw[i + 2], -0.3, 1.3, 0)));
  }
  return pts;
}
/** Reactions of a clickable thing: { verb: { text, used, closeup, dialogue } } — the text is shown to the Player at once;
 * `used` switches the thing to its used picture; `closeup` opens a picture to investigate; `dialogue` a conversation
 * (one of the campaign's dialogue trees, see shared/dialogue.js). */
function cleanReactions(re) {
  const out = {};
  if (re && typeof re === 'object')
    for (const [verb, r] of Object.entries(re).slice(0, 8))
      if (r && typeof r === 'object' && (str(r.text, 240) || r.used || r.closeup || r.dialogue))
        out[str(verb, 16)] = {
          text: str(r.text, 240),
          used: !!r.used,
          closeup: okId(r.closeup) ? r.closeup : '',
          ...(okId(r.dialogue) ? { dialogue: r.dialogue } : {}),
        };
  return out;
}
/* A level is a 16 x 12 grid of tiles over the backdrop. pal lists the tiles in use ({ a: asset, k: 'f' floor | 'w'
 * wall }); cells is 192 characters, '0' for empty, otherwise a base-36 index into pal (1 = pal[0]). Where a level
 * exists the hero may only stand on floor tiles, and solid things block the way. */
function cleanLevel(l) {
  if (!l || typeof l !== 'object' || typeof l.cells !== 'string' || !/^[0-9a-z]{192}$/.test(l.cells) || !/[^0]/.test(l.cells)) return null;
  const pal = arr(l.pal)
    .slice(0, 35)
    .map((t) => ({
      a: /^(p:[a-z0-9-]{1,60}|own:[a-zA-Z0-9._-]{1,80}|c:[a-zA-Z0-9._-]{1,80})$/.test(t && t.a) ? t.a : 'p:hero',
      k: t && t.k === 'w' ? 'w' : 'f',
    }));
  let cells = '';
  for (const ch of l.cells) cells += parseInt(ch, 36) <= pal.length ? ch : '0';
  return { pal, cells };
}

/* ---------- what the Director asks of the Player ---------- */
export const ASK_KINDS = ['roll', 'discard', 'place', 'target', 'battle', 'image'];
/**
 * What the Director asks of the Player for their next turn. kind:
 *   roll     roll a die (sides 6|20; dc = the number to reach, 0 for none; stat: a skill check adds it)
 *   discard  give up one inventory item
 *   place    walk to one of the marked places [{ label, x, y }]
 *   target   pick one of the listed characters or things (verb: "Attack", "Talk to", ...)
 *   battle   the Player is in a battle (see shared/battle.js): their commands are carried out at once
 *   image    a picture to look at (image), over the stage or alone on black (over), with a few lines (narr);
 *            back: the turn goes straight back to the Director
 * Every kind has every field, so nothing ever has to check.
 */
export function newAsk(kind, props = {}) {
  return { kind, image: '', back: false, over: 'black', narr: '', text: '', sides: 6, stat: '', dc: 0, verb: '', places: [], targets: [], ...props };
}
function cleanAsk(a, ids) {
  if (!a || typeof a !== 'object' || !ASK_KINDS.includes(a.kind)) return null;
  const image = a.kind === 'image';
  return newAsk(a.kind, {
    image: image && okPic(a.image) ? a.image : '',
    back: image && !!a.back,
    over: image && a.over === 'stage' ? 'stage' : 'black',
    narr: image ? str(a.narr, 400) : '',
    text: str(a.text, 120),
    sides: a.sides === 20 ? 20 : 6,
    stat: a.kind === 'roll' && ATTRS.some((x) => x[0] === a.stat) ? a.stat : '',
    dc: int(a.dc, 0, 20, 0),
    verb: str(a.verb, 20),
    places: arr(a.places)
      .slice(0, 6)
      .filter((p) => p && typeof p === 'object')
      .map((p) => ({ label: str(p.label, 30) || 'Here', x: r3(num(p.x, 0, 1, 0.5)), y: r3(num(p.y, 0.08, 1, 0.5)) })),
    targets: arr(a.targets)
      .filter((id) => ids.has(id))
      .slice(0, 12),
  });
}

/* ---------- the hero's sheet ---------- */
export const newSheet = () => ({ inv: [], stats: [], points: 0, attrs: newAttrs() }); // inv: [{ id, asset, name, weapon, eq: 'l' | 'r' | '' }]
export function cleanSheet(s) {
  const inv = [],
    stats = [],
    seen = new Set();
  const newId = (v) => {
    let id = str(v, 24) || uid();
    if (seen.has(id)) id = uid();
    seen.add(id);
    return id;
  };
  for (const it of arr(s && s.inv).slice(0, MAX_INV)) {
    if (!it || typeof it !== 'object' || !str(it.asset, 80)) continue;
    inv.push({
      id: newId(it.id),
      asset: renamedAsset(str(it.asset, 80)),
      name: str(it.name, 30),
      weapon: cleanWeapon(it.weapon),
      eq: it.eq === 'l' || it.eq === 'r' ? it.eq : '',
    });
  }
  for (const st of arr(s && s.stats).slice(0, MAX_STATS)) {
    if (!st || typeof st !== 'object' || !str(st.name, 20)) continue;
    const max = st.max == null || st.max === '' ? null : int(st.max, 0, 9999, 0);
    stats.push({ id: newId(st.id), name: str(st.name, 20), value: int(st.value, -9999, 9999, 0), max });
  }
  return { inv, stats, points: int(s && s.points, -99999, 99999, 0), attrs: cleanAttrs(s && s.attrs) };
}

/* ---------- a character or thing on the stage: x and y are fractions of the stage (0..1), y at its feet ---------- */
export const ENTITY = [
  { key: 'id', def: '' }, // checked by cleanEntities: unique, made up if missing
  { key: 'asset', def: '' }, // what it looks like (see core/catalog.js); a thing without one is dropped
  { key: 'x', def: 0.5, clean: (v) => num(v, 0, 1, 0.5) },
  { key: 'y', def: 0.78, clean: (v) => num(v, 0, 1, 0.5) }, // a new thing stands on the ground; one sent without a y, in the middle
  { key: 'scale', def: 1, clean: (v) => num(v, SIZE_MIN, SIZE_MAX, 1) }, // how large: a tenth to ten times (shared/limits.js)
  { key: 'flip', def: false, clean: bool },
  { key: 'rot', def: 0, clean: (v) => int(v, -360, 360, 0) },
  { key: 'say', def: '', clean: line(160) },
  { key: 'fx', def: '', clean: line(12) },
  { key: 'emote', def: '', clean: line(16) },
  { key: 'solid', def: false, clean: bool },
  /* a thing the Player can click: { verbs: [...], re: { verb: { text, used, closeup } }, far } — what it answers to,
   * and how (shown to the Player at once, without the Director); far: it answers from anywhere on the stage */
  {
    key: 'active',
    def: null,
    clean: (a) =>
      a && typeof a === 'object'
        ? {
            verbs: arr(a.verbs)
              .map((v) => str(v, 16))
              .filter(Boolean)
              .slice(0, 6),
            re: cleanReactions(a.re),
            far: !!a.far,
          }
        : null,
  },
  /* held by another thing: { to, dx, dy, front, hand: 'l' | 'r' | '' } — a hand of a paper doll moves with its arm */
  {
    key: 'tie',
    def: null,
    clean: (t) =>
      t && typeof t === 'object' && typeof t.to === 'string'
        ? {
            to: str(t.to, 24),
            dx: r3(num(t.dx, -1, 1, 0)),
            dy: r3(num(t.dy, -1, 1, 0)),
            front: t.front !== false,
            hand: t.hand === 'l' || t.hand === 'r' ? t.hand : '',
          }
        : null,
  },
  { key: 'weapon', def: null, clean: cleanWeapon }, // a weapon: { dmg, speed, hit } (see shared/stats.js)
  { key: 'stats', def: null, clean: cleanFoeStats }, // a being's fighting stats: { str, phy, spd }
  { key: 'item', def: '', clean: line(24) }, // the inventory item this thing is, while the hero holds it in a hand
  { key: 'hp', def: null, clean: (v) => (v == null ? null : int(v, 0, 9999, 1)) },
  { key: 'maxHp', def: null, clean: (v, e) => (e.hp == null ? null : int(v, 1, 9999, 1)) },
  { key: 'once', def: '', clean: line(12) }, // a one-off animation of this step
  { key: 'temp', def: false, clean: bool }, // there for one turn
  { key: 'layer', def: 0, clean: (v) => Math.sign(int(v, -1, 1, 0)) },
  { key: 'pose', def: null, clean: cleanPose }, // a paper-doll character's joints: [head, left arm, right arm, left leg, right leg] in degrees
  { key: 'feel', def: '', clean: cleanFeel }, // what a paper-doll character feels (see FEELS): it shows on the face
  { key: 'view', def: '', clean: (v) => (v === 'side' || v === 'back' || v === 'down' ? v : '') }, // which way a thing is seen: '' as drawn, 'side' from the other side, 'back' from behind (it looks north), 'down' lying on the floor (a being that has that picture)
  { key: 'used', def: false, clean: bool }, // shown as it looks after someone used it (an open door, a lit lamp)
  { key: 'near', def: false, clean: bool }, // a trap: if the hero walks close, "something happened" and the turn goes to the Director
  { key: 'name', def: '', clean: line(40) }, // what it is called, once the Director has named it; unnamed, it is just "this"
  /* where it stands, if not at its own feet: { dy, d } — dy moves the base line (stage fraction), d is its depth in tiles */
  {
    key: 'base',
    def: null,
    clean: (b) => (b && typeof b === 'object' ? { dy: r3(num(b.dy, -1, 1, 0)), d: Math.round(num(b.d, 0.25, 6, 0.5) * 4) / 4 } : null),
  },
  { key: 'glow', def: '', clean: (v) => (LIGHTS.some((l) => l[0] === v) ? v : '') }, // a light source (see LIGHTS in options.js)
  { key: 'hidden', def: false, clean: bool }, // invisible to the Player: not drawn for them, not in their way, nothing to click
  { key: 'bg', def: false, clean: bool }, // background: scenery the Player sees but cannot click, point at or pick (a click finds what is behind it)
  { key: 'fine', def: false, clean: bool }, // shown with its fine pictures, as drawn (a library thing drawn finer than the stage: hq)
  { key: 'shine', def: 1, clean: (v) => Math.round(num(v, 0.2, 3, 1) * 100) / 100 }, // how strongly it shines (see SHINE)
  { key: 'follow', def: false, clean: bool }, // goes along with the hero from scene to scene (see shared/campaign.js arrival)
];

/** Older stories kept a thing's name with its actions, and its used look as a view; their clickable things offered
 * "Take", which is the action bar's "Pick up" (one name for one action); and a few library pictures were renamed. */
function migrateEntity(e) {
  if (e.active && typeof e.active === 'object' && e.active.name !== undefined) {
    e.active = { ...e.active };
    if (!str(e.name, 40)) e.name = e.active.name;
    delete e.active.name;
  }
  if (e.active && typeof e.active === 'object' && Array.isArray(e.active.verbs) && e.active.verbs.includes('Take')) {
    const re = { ...(e.active.re || {}) };
    if (re.Take && !re['Pick up']) re['Pick up'] = re.Take;
    delete re.Take;
    e.active = { ...e.active, verbs: [...new Set(e.active.verbs.map((v) => (v === 'Take' ? 'Pick up' : v)))], re };
  }
  if (e.view === 'used') Object.assign(e, { view: '', used: true });
  e.asset = renamedAsset(e.asset);
  return e;
}
export function newEntity(asset, props = {}) {
  const e = {};
  for (const f of ENTITY) e[f.key] = fresh(f);
  return Object.assign(e, { asset }, props);
}
/** Whatever a client sends becomes a list of valid things, each with an id of its own. */
export function cleanEntities(list) {
  const seen = new Set(),
    out = [];
  for (const raw of arr(list).slice(0, MAX_ENTITIES)) {
    if (!raw || typeof raw !== 'object') continue;
    const e = migrateEntity({ ...raw });
    let id = str(e.id, 24) || uid();
    if (seen.has(id)) id = uid();
    const asset = str(e.asset, 160); // a paper doll with mutations has a long name
    if (!asset) continue;
    seen.add(id);
    const c = { id, asset };
    for (const f of ENTITY) if (f.clean) c[f.key] = f.clean(e[f.key], e);
    out.push(c);
  }
  return { entities: out, ids: seen };
}

/** A spot on the stage, { x, y } (y at the feet), or null. */
export const cleanSpot = (v) => (v && typeof v === 'object' ? { x: r3(num(v.x, 0, 1, 0.5)), y: r3(num(v.y, 0.05, 1, 0.8)) } : null);
/** The live values of the campaign's variables: { [variable id]: a whole number, yes / no, or a short text }. */
export function cleanVarValues(v) {
  const out = {};
  if (v && typeof v === 'object' && !Array.isArray(v))
    for (const [k, x] of Object.entries(v).slice(0, MAX_VARS))
      if (okId(k)) out[k] = typeof x === 'boolean' ? x : typeof x === 'number' ? int(x, -999999, 999999, 0) : typeof x === 'string' ? str(x, 60) : 0;
  return out;
}
/* An exit is one end of a way between two scenes (see shared/campaign.js): its sign on this stage (x, y, label), whether it
 * is locked or hidden, where it leads (`to`: a scene of the map, or 'end:<ending id>'), the matching end in the scene it
 * leads to (`pair`), and where whoever comes in through it stands (`arrive`, null: beside the sign). */
export function cleanExits(v) {
  const seen = new Set();
  const out = arr(v)
    .slice(0, MAX_EXITS)
    .filter((x) => x && typeof x === 'object')
    .map((x) => {
      let id = str(x.id, 24) || uid();
      if (seen.has(id)) id = uid();
      seen.add(id);
      return {
        id,
        to: str(x.to, 24),
        label: str(x.label, 40) || 'Exit',
        x: r3(num(x.x, 0, 1, 0.5)),
        y: r3(num(x.y, 0, 1, 0.5)),
        locked: !!x.locked,
        hidden: !!x.hidden, // a way out the Player does not see
        pair: str(x.pair, 24),
        arrive: cleanSpot(x.arrive),
      };
    });
  return spreadSigns(out);
}

/* ---------- where the sign of a way out stands ---------- */
/** About how wide a sign is drawn, as a share of the stage's width (stage.css .exit: as wide as its words). */
export const signWidth = (label) => Math.min(0.5, 0.06 + 0.019 * String(label || 'Exit').length);
const SIGN_TALL = 0.09; // ...and about how tall, as a share of its height
/** About the box a sign is drawn in: held at its spot by the same share of its size as the spot is of the stage's
 * (stage/render.js signStyle). `pad`: a little room kept around it. */
function signBox(x, y, label, pad = 0) {
  const w = signWidth(label),
    l = x - x * w,
    t = y - y * SIGN_TALL;
  return { l: l - pad, r: l + w + pad, t: t - pad, b: t + SIGN_TALL + pad };
}
/** How much of the smaller of two boxes lies under the other: 0 (none of it) to 1 (all of it). */
function covered(a, b) {
  const w = Math.min(a.r, b.r) - Math.max(a.l, b.l),
    h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
  return w > 0 && h > 0 ? (w * h) / Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t)) : 0;
}
const hasSpot = (x) => !!x && Number.isFinite(x.x) && Number.isFinite(x.y);
/** The spots for a sign by each wall of the stage, the usual one first: higher and lower by a side wall; along the back
 * and the front, then a row nearer the middle. */
const WALL_SPOTS = {
  right: [0.6, 0.45, 0.75, 0.3, 0.88].map((y) => [0.94, y]),
  left: [0.6, 0.45, 0.75, 0.3, 0.88].map((y) => [0.06, y]),
  back: [0.16, 0.28].flatMap((y) => [0.5, 0.2, 0.8].map((x) => [x, y])),
  front: [0.95, 0.84].flatMap((y) => [0.5, 0.2, 0.8].map((x) => [x, y])),
};
const NEXT_WALLS = {
  right: ['back', 'front', 'left'],
  left: ['back', 'front', 'right'],
  back: ['right', 'left', 'front'],
  front: ['right', 'left', 'back'],
};
/** The wall a sign at (x, y) stands by. */
const wallOf = (x, y) => (x <= 0.2 ? 'left' : x >= 0.8 ? 'right' : y < 0.5 ? 'back' : 'front');
/** The first spot by `wall` (else by the next wall round) where a sign called `label` covers none of the signs of `exits`;
 * with none free anywhere, the one least covered. { x, y, worst } (worst: how much of it the most covering sign covers) */
function signSpot(exits, wall, label) {
  const others = arr(exits)
    .filter(hasSpot)
    .map((o) => signBox(o.x, o.y, o.label));
  let best = null;
  for (const w of [wall, ...NEXT_WALLS[wall]])
    for (const [x, y] of WALL_SPOTS[w]) {
      const box = signBox(x, y, label, 0.008),
        worst = Math.max(0, ...others.map((o) => covered(box, o)));
      if (!worst) return { x, y, worst };
      if (!best || worst < best.worst) best = { x, y, worst };
    }
  return best;
}
/**
 * Where the sign of a new end of a way goes, by the wall `wall` of its stage ('left', 'right', 'back' or 'front'): its usual
 * spot there — or, when a sign of `exits` is on it, another height on that wall, or the next wall round. Chosen the same
 * way by the server and the browser. { x, y }
 */
export function freeSignSpot(exits, wall, label) {
  const { x, y } = signSpot(exits, WALL_SPOTS[wall] ? wall : 'right', label);
  return { x, y };
}
/**
 * No sign lies on another: the one under it could be neither seen nor clicked. A sign that lies mostly under a sign before
 * it (stories made before a new way looked for a free spot have both ends on one side of a scene on one spot) moves to a
 * free spot by its wall. Changes the exits, and returns them.
 */
export function spreadSigns(exits) {
  const list = arr(exits);
  list.forEach((x, i) => {
    if (!hasSpot(x)) return;
    const box = signBox(x.x, x.y, x.label);
    if (!list.slice(0, i).some((o) => hasSpot(o) && covered(box, signBox(o.x, o.y, o.label)) > 0.5)) return;
    const others = list.filter((o) => o !== x),
      now = Math.max(0, ...others.filter(hasSpot).map((o) => covered(signBox(x.x, x.y, x.label, 0.008), signBox(o.x, o.y, o.label)))),
      to = signSpot(others, wallOf(x.x, x.y), x.label);
    if (to.worst < now) Object.assign(x, { x: to.x, y: to.y });
  });
  return exits;
}

/* ---------- the scene ---------- */
/** The papers a letter can be written on, and how long it may be. */
export const PAPERS = ['letter', 'note', 'parchment', 'telegram', 'typed', 'diary'];
export const MAX_LETTER = 400;
export const SCENE = [
  { key: 'backdrop', def: 'b:room', life: 'place', clean: (v, s, c) => str(v, 80) || c.prev.backdrop || 'b:room' }, // nothing sent: as it was
  { key: 'mood', def: 'm:none', life: 'place', clean: (v) => str(v, 40) || 'm:none' }, // the music
  { key: 'narration', def: '', life: 'telling', clean: line(240) },
  { key: 'heroId', def: 'hero', life: 'cast', clean: (v, s, c) => (c.ids.has(v) ? v : null) },
  { key: 'entities', def: () => [], life: 'cast', clean: (v, s, c) => c.entities },
  {
    key: 'drawing',
    def: () => [],
    life: 'place',
    clean(v) {
      const out = [];
      for (const d of arr(v).slice(0, 60)) {
        if (!d || !Array.isArray(d.pts)) continue;
        const pts = d.pts.slice(0, 400).map((x) => r3(num(x, 0, 1, 0)));
        if (pts.length % 2) pts.pop();
        if (pts.length < 4) continue;
        const s = { id: str(d.id, 12) || uid(), c: HEX.test(d.c) ? d.c : '#ffffff', w: num(d.w, 1, 14, 4), pts };
        if (d.f) s.f = 1; // filled: its inside painted in its colour too (a shape, or a line drawn round)
        out.push(s);
      }
      return out;
    },
  },
  { key: 'weather', def: '', life: 'place', clean: line(12) },
  { key: 'dark', def: 0, life: 'place', clean: (v) => int(v, 0, 3, 0) }, // how dark the place is, 0 (lit) to 3 (pitch black): light sources cut through it
  {
    key: 'tracks', // recorded motion of things on the stage, one track each
    def: () => [],
    life: 'step',
    clean(v, s, c) {
      const out = [];
      for (const t of arr(v).slice(0, 30)) {
        if (!t || !c.ids.has(t.id) || !Array.isArray(t.pts) || out.some((x) => x.id === t.id)) continue;
        const pts = cleanTrackPts(t.pts);
        if (pts.length >= 6) out.push({ id: t.id, pts });
      }
      return out;
    },
  },
  { key: 'burst', def: '', life: 'step', clean: line(12) },
  { key: 'sfx', def: '', life: 'step', clean: line(12) },
  { key: 'card', def: '', life: 'step', clean: line(60) },
  {
    key: 'letter', // a page written out over the stage before the step plays: { text, paper } (a letter, a note, a telegram…)
    def: null,
    life: 'step',
    clean(v) {
      const t = v && typeof v === 'object' ? text(v.text, MAX_LETTER) : '';
      return t ? { text: t, paper: PAPERS.includes(v.paper) ? v.paper : PAPERS[0] } : null;
    },
  },
  {
    key: 'choices', // the options a Player of limited will picks from
    def: () => [],
    life: 'ask',
    clean: (v) =>
      arr(v)
        .map((x) => str(x, 40))
        .filter(Boolean)
        .slice(0, 4),
  },
  { key: 'sheet', def: newSheet, life: 'sheet', clean: cleanSheet },
  /* what the Player did on their turn: shown to the Director, never sent back by the Director */
  { key: 'action', def: '', life: 'did' }, // what the Player wrote, or which of the Director's options they chose
  { key: 'target', def: null, life: 'did' }, // the thing reached for, or an item is used on
  { key: 'point', def: null, life: 'did' }, // an action aimed at the stage: { verb, id } at a thing, { verb, x, y } at a spot, { verb, cu, id, name, where } in a close-up
  { key: 'order', def: () => [], life: 'did' }, // the order the Player did things in: 'say', 'walk', 'act'
  { key: 'use', def: null, life: 'did' }, // an item from the inventory
  { key: 'answer', def: null, life: 'did' }, // the reply to what the Director asked
  { key: 'exit', def: null, life: 'did' }, // the way out the hero heads for
  { key: 'felt', def: '', life: 'did' }, // the hero's feeling, told to the Director
  { key: 'reacted', def: () => [], life: 'did' }, // clickable things that answered at once: [{ id, verb }]
  { key: 'talked', def: () => [], life: 'did' }, // what was said in conversations this turn (see shared/dialogue.js replayTalk)
  { key: 'tripped', def: '', life: 'did' }, // the trap the hero walked into
  { key: 'roll', def: null, life: 'roll' }, // { by, sides, value, ... } — set by the server, never by what a Director sends
  { key: 'level', def: null, life: 'place', clean: cleanLevel },
  { key: 'ask', def: null, life: 'ask', clean: (v, s, c) => cleanAsk(v, c.ids) },
  { key: 'inspect', def: null, life: 'ask', clean: cleanInspect }, // the Player is investigating a close-up: { id, over, narr } (see shared/closeups.js)
  { key: 'talk', def: null, life: 'ask', clean: cleanTalk }, // a conversation going on: { tree, node, with, said } (see shared/dialogue.js)
  { key: 'exits', def: () => [], life: 'place', clean: cleanExits }, // ways to other scenes
  /* where the Player's hero stands when the story comes into this scene: { x, y } (else by the way they came). Older
   * scenes only: migrateStart() turns it into the arrival points of the ways in (see shared/campaign.js) */
  { key: 'start', def: null, life: 'place', clean: cleanSpot },
  { key: 'sceneId', def: '', life: 'place', clean: line(24) }, // the prepared scene on the map this is
  {
    key: 'cam', // the camera leans in: { x, y, z }
    def: null,
    life: 'telling',
    clean: (v) =>
      v && typeof v === 'object' && num(v.z, 1, 4, 1) > 1
        ? { x: r3(num(v.x, 0, 1, 0.5)), y: r3(num(v.y, 0, 1, 0.5)), z: r3(num(v.z, 1, 4, 1)) }
        : null,
  },
  { key: 'travel', def: '', life: 'step', clean: line(60) }, // "Travelling to ..." between two places
  {
    key: 'award',
    def: null,
    life: 'step',
    clean: (v) => (v && typeof v === 'object' ? { n: int(v.n, -9999, 9999, 0), text: str(v.text, 60) } : null),
  },
  {
    key: 'levelup', // [{ stat, by, to }] — stats go up, all in one banner with a fanfare (shared/stats.js cleanLevelups)
    def: null,
    life: 'step',
    clean: cleanLevelups,
  },
  {
    key: 'floats', // numbers that rise over things: [{ id, text, c }]
    def: () => [],
    life: 'step',
    clean: (v, s, c) =>
      arr(v)
        .slice(0, 12)
        .filter((f) => f && c.ids.has(f.id))
        .map((f) => ({ id: f.id, text: str(f.text, 12), c: HEX.test(f.c) ? f.c : '#ffffff' })),
  },
  { key: 'battle', def: null, life: 'sheet', clean: cleanBattle },
  { key: 'vars', def: () => ({}), life: 'sheet', clean: cleanVarValues }, // the live values of the campaign's variables (shared/campaign.js)
  { key: 'ending', def: '', life: 'step', clean: line(24) }, // this step ends the story on one of the campaign's endings (its id)
  {
    key: 'steps', // the earlier steps of a Director's turn, each the scene as it stood at its end
    def: () => [],
    life: 'telling',
    clean: (v, s, c) =>
      c.inner
        ? []
        : arr(v)
            .slice(0, MAX_STEPS)
            .filter((f) => f && typeof f === 'object')
            .map((f) => cleanScene(f, c.prev, true)),
  },
];
const fieldsOf = (life) => SCENE.filter((f) => f.life === life);
const defaults = (fields) => Object.fromEntries(fields.map((f) => [f.key, fresh(f)]));

/** Belongs to the step that made it: gone when the next step starts. */
export const stepFields = () => defaults(fieldsOf('step'));
/** What the Player did on their turn (the die they rolled is `roll`, kept separately because either side can roll). */
export const playerFields = () => defaults(fieldsOf('did'));

export function newScene() {
  return { ...defaults(SCENE), entities: [newEntity(HERO_ASSET, { id: 'hero' })] };
}

/**
 * Whatever a client sends becomes a complete, valid scene. `prev` is the scene it follows (what is not sent stays as
 * it was: the backdrop); `inner` marks one of the earlier steps of a turn, which has no steps of its own. What the
 * Player did is never taken from what is sent: the server fills it in from the Player's own turn.
 */
export function cleanScene(s, prev = {}, inner = false) {
  s = s && typeof s === 'object' ? s : {};
  const { entities, ids } = cleanEntities(s.entities),
    ctx = { entities, ids, prev: prev || {}, inner },
    out = {};
  for (const f of SCENE) out[f.key] = f.clean ? f.clean(s[f.key], s, ctx) : fresh(f);
  return out;
}

/** Fill in whatever an older or partial scene lacks (and bring older ways of keeping things up to date), so the rest
 * of the code never has to check. Changes the scene itself, and returns it. */
export function migrate(sc) {
  if (!sc) return sc;
  for (const f of SCENE) {
    const d = f.key === 'entities' ? [] : fresh(f);
    if (sc[f.key] === undefined || (sc[f.key] === null && Array.isArray(d))) sc[f.key] = d;
  }
  for (const k of ['sceneId', 'travel', 'weather', 'burst', 'sfx', 'card', 'narration', 'action', 'ending']) sc[k] ||= '';
  if (!sc.vars || typeof sc.vars !== 'object') sc.vars = {};
  migrateStart(sc, false); // an older starting point: the arrival point of every way in (a scene of the map moves its hero there first, see cleanMapScenes)
  for (const x of sc.exits) {
    x.pair ||= '';
    x.arrive ||= null;
  }
  spreadSigns(sc.exits); // older stories may have two signs on one spot
  /* older stories told an aimed action in two other ways: a verb with a target, and a written action with a bare point */
  if (sc.verb && sc.target) Object.assign(sc, { point: { verb: sc.verb, id: sc.target }, target: null });
  else if (sc.point && !sc.point.verb) Object.assign(sc, { point: { ...sc.point, verb: sc.action || 'Look at' }, action: '' });
  delete sc.verb;
  sc.sheet.inv ||= [];
  sc.sheet.attrs = { ...newAttrs(), ...(sc.sheet.attrs || {}) };
  sc.sheet.stats ||= [];
  sc.sheet.points ??= 0;
  sc.entities = sc.entities.map((e) => {
    const full = migrateEntity(newEntity(e.asset, e));
    for (const f of ENTITY) if (full[f.key] === undefined) full[f.key] = fresh(f);
    full.solid = !!full.solid;
    full.temp = !!full.temp;
    full.rot ||= 0;
    full.layer ||= 0;
    full.follow = !!full.follow;
    return full;
  });
  for (const f of sc.steps) migrate(f);
  return sc;
}

/**
 * An older scene's starting point ({ x, y }: wherever the hero came in from, they stood there) becomes the arrival point
 * of every way into the scene that has none of its own — and, for a scene of the map (moveHero), its hero's own spot,
 * used when the story arrives by no way in. Then it is gone. Changes the scene itself, and returns it.
 */
export function migrateStart(sc, moveHero) {
  if (!sc || !sc.start) return sc;
  for (const x of sc.exits || []) if (!x.arrive) x.arrive = { x: sc.start.x, y: sc.start.y };
  const me = moveHero && (sc.entities || []).find((e) => e.id === sc.heroId);
  if (me) Object.assign(me, { x: sc.start.x, y: sc.start.y });
  sc.start = null;
  return sc;
}

/**
 * A step or a turn is over: its one-step extras (stepFields) are gone, and whichever of these the caller names —
 *   did      what the Player did             roll     the die of the turn          steps   the earlier steps
 *   choices  the options offered             ask      what the Director asked     narration
 *   lines    'all' | 'others' (all but the hero): lines already heard do not hang around
 *   once     one-off animations              temp     things that were there for one turn
 *   emote    the look on everybody's face
 */
export function endStep(sc, o = {}) {
  Object.assign(sc, stepFields());
  if (o.did) Object.assign(sc, playerFields());
  if (o.roll) sc.roll = null;
  if (o.steps) sc.steps = [];
  if (o.choices) sc.choices = [];
  if (o.ask) sc.ask = null;
  if (o.narration) sc.narration = '';
  if (o.temp) sc.entities = sc.entities.filter((e) => !e.temp);
  for (const e of sc.entities) {
    if (o.lines === 'all' || (o.lines === 'others' && e.id !== sc.heroId)) e.say = '';
    if (o.once) e.once = '';
    if (o.emote) e.emote = '';
  }
  return sc;
}
