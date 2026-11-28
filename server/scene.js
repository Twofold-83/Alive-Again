/* What the server accepts as a scene: every field a client sends is checked and cut to size here.
 * The shape of a scene itself is defined once, for browser and server, in public/shared/scene-model.js. */
import { FEELS, LIGHTS } from '../public/shared/options.js';
import { cleanBattle } from '../public/shared/battle.js';
import { cleanInspect } from '../public/shared/closeups.js';
import { ATTRS, cleanAttrs, cleanWeapon, cleanFoeStats } from '../public/shared/stats.js';
import { MAX_ENTITIES, playerFields, newScene } from '../public/shared/scene-model.js';
import { MAX_SCENES, MAX_STEPS, MAX_INV, MAX_STATS } from '../public/shared/limits.js';
import crypto from 'node:crypto';
import { arr, num, int, r3, str, uid, HEX, okId, okPic } from './util.js';

/* A level is a 16 x 12 grid of tiles over the backdrop. pal lists the tiles in use
 * ({ a: asset, k: 'f' floor | 'w' wall }); cells is 192 characters, '0' for empty,
 * otherwise a base-36 index into pal (1 = pal[0]). Where a level exists the hero
 * may only stand on floor tiles, and solid things block the way. */
/** Five joint angles of a paper-doll character, or null. */
/** Reactions of a clickable thing: { verb: { text, used } } — the text is shown to the Player at once; `used` switches the thing to its used picture. */
function cleanReactions(re) {
  const out = {};
  if (re && typeof re === 'object')
    for (const [verb, r] of Object.entries(re).slice(0, 8))
      if (r && typeof r === 'object' && (str(r.text, 240) || r.used || r.closeup))
        out[str(verb, 16)] = { text: str(r.text, 240), used: !!r.used, closeup: okId(r.closeup) ? r.closeup : '' }; // closeup: it opens a picture to investigate
  return out;
}
export function cleanFeel(f) {
  return FEELS.some((x) => x[0] === f) ? f : '';
}
export function cleanPose(p) {
  return Array.isArray(p) && p.length === 5 ? p.map((v) => int(v, -180, 180, 0)) : null;
}
function cleanLevel(l) {
  if (!l || typeof l !== 'object' || typeof l.cells !== 'string' || !/^[0-9a-z]{192}$/.test(l.cells) || !/[^0]/.test(l.cells)) return null;
  const pal = arr(l.pal)
    .slice(0, 35)
    .map((t) => ({ a: /^p:[a-z0-9-]{1,60}$/.test(t && t.a) ? t.a : 'p:hero', k: t && t.k === 'w' ? 'w' : 'f' }));
  let cells = '';
  for (const ch of l.cells) cells += parseInt(ch, 36) <= pal.length ? ch : '0';
  return { pal, cells };
}
export function cleanTrackPts(raw) {
  const pts = [];
  let last = 0;
  for (let i = 0; i + 2 < raw.length && i < 660; i += 3) {
    last = Math.max(last, int(raw[i], 0, 10000, 0));
    pts.push(last, r3(num(raw[i + 1], -0.3, 1.3, 0)), r3(num(raw[i + 2], -0.3, 1.3, 0))); // a little beyond the edges: things may enter from outside
  }
  return pts;
}
export function rollDie(sides) {
  return [6, 20].includes(sides) ? { sides, value: 1 + crypto.randomInt(sides) } : null;
}

/* What the Director asks of the Player for their next turn. kind:
 *   roll     roll a die (sides 6|20; dc = the number to reach, 0 for none)
 *   discard  give up one inventory item
 *   place    walk to one of the marked places [{ label, x, y }]
 *   target   pick one of the listed characters or things (verb: "Attack", "Talk to", ...)
 *   battle   the Player is in a battle (see shared/battle.js): their commands are carried out at once
 *   image    a picture to look at */
function cleanAsk(a, ids) {
  if (!a || typeof a !== 'object' || !['roll', 'discard', 'place', 'target', 'battle', 'image'].includes(a.kind)) return null;
  return {
    kind: a.kind,
    image: a.kind === 'image' && okPic(a.image) ? a.image : '', // a picture shown to the Player: all they can do is click it
    back: a.kind === 'image' && !!a.back, // ... and then the turn goes straight back to the Director
    over: a.kind === 'image' && a.over === 'stage' ? 'stage' : 'black', // the picture lies over the stage, or alone on black
    narr: a.kind === 'image' ? str(a.narr, 400) : '', // a few lines told under the picture, typed out
    text: str(a.text, 120),
    sides: a.sides === 20 ? 20 : 6,
    stat: a.kind === 'roll' && ATTRS.some((x) => x[0] === a.stat) ? a.stat : '', // a skill check: the stat is added to the roll
    dc: int(a.dc, 0, 20, 0),
    verb: str(a.verb, 20),
    places: arr(a.places)
      .slice(0, 6)
      .filter((p) => p && typeof p === 'object')
      .map((p) => ({ label: str(p.label, 30) || 'Here', x: r3(num(p.x, 0, 1, 0.5)), y: r3(num(p.y, 0.08, 1, 0.5)) })),
    targets: arr(a.targets)
      .filter((id) => ids.has(id))
      .slice(0, 12),
  };
}
function cleanSheet(s) {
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
      asset: str(it.asset, 80),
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

export function cleanScene(s, prev, inner) {
  const seen = new Set();
  const entities = [];
  for (const e of arr(s && s.entities).slice(0, MAX_ENTITIES)) {
    if (!e || typeof e !== 'object') continue;
    let id = str(e.id, 24) || uid();
    if (seen.has(id)) id = uid();
    const asset = str(e.asset, 160); // a paper doll with mutations has a long name
    if (!asset) continue;
    seen.add(id);
    entities.push({
      id,
      asset,
      x: num(e.x, 0, 1, 0.5),
      y: num(e.y, 0, 1, 0.5),
      scale: num(e.scale, 0.3, 6, 1),
      flip: !!e.flip,
      rot: int(e.rot, -360, 360, 0),
      say: str(e.say, 160),
      fx: str(e.fx, 12),
      emote: str(e.emote, 16),
      solid: !!e.solid,
      active:
        e.active && typeof e.active === 'object'
          ? {
              verbs: arr(e.active.verbs)
                .map((v) => str(v, 16))
                .filter(Boolean)
                .slice(0, 6),
              re: cleanReactions(e.active.re), // what the Player is shown at once for an action, without the Director
              far: !!e.active.far, // it answers from anywhere on the stage, not only to someone standing close
            }
          : null,
      tie:
        e.tie && typeof e.tie === 'object' && typeof e.tie.to === 'string'
          ? {
              to: str(e.tie.to, 24),
              dx: r3(num(e.tie.dx, -1, 1, 0)),
              dy: r3(num(e.tie.dy, -1, 1, 0)),
              front: e.tie.front !== false,
              hand: e.tie.hand === 'l' || e.tie.hand === 'r' ? e.tie.hand : '',
            }
          : null,
      weapon: cleanWeapon(e.weapon),
      stats: cleanFoeStats(e.stats),
      item: str(e.item, 24),
      hp: e.hp == null ? null : int(e.hp, 0, 9999, 1),
      maxHp: e.hp == null ? null : int(e.maxHp, 1, 9999, 1),
      once: str(e.once, 12),
      temp: !!e.temp,
      layer: Math.sign(int(e.layer, -1, 1, 0)),
      pose: cleanPose(e.pose), // a paper doll's joints
      feel: cleanFeel(e.feel),
      view: e.view === 'side' ? 'side' : '', // seen from the other side
      used: !!e.used || e.view === 'used', // after someone used it
      near: !!e.near,
      name: str(e.name, 40) || str(e.active && e.active.name, 40), // older clients kept a clickable thing's name with its actions
      base: e.base && typeof e.base === 'object' ? { dy: r3(num(e.base.dy, -1, 1, 0)), d: Math.round(num(e.base.d, 0.25, 6, 0.5) * 4) / 4 } : null,
      glow: LIGHTS.some((l) => l[0] === e.glow) ? e.glow : '',
      hidden: !!e.hidden, // invisible to the Player
      shine: Math.round(num(e.shine, 0.2, 3, 1) * 100) / 100,
    });
  }
  const drawing = [];
  for (const d of arr(s.drawing).slice(0, 60)) {
    if (!d || !Array.isArray(d.pts)) continue;
    const pts = d.pts.slice(0, 400).map((v) => r3(num(v, 0, 1, 0)));
    if (pts.length % 2) pts.pop();
    if (pts.length >= 4) drawing.push({ id: str(d.id, 12) || uid(), c: HEX.test(d.c) ? d.c : '#ffffff', w: num(d.w, 1, 14, 4), pts });
  }
  const tracks = []; // recorded motion: flat [ms, x, y, ms, x, y, ...], at most 10 seconds
  for (const t of arr(s.tracks).slice(0, 30)) {
    if (!t || !seen.has(t.id) || !Array.isArray(t.pts) || tracks.some((x) => x.id === t.id)) continue;
    const pts = cleanTrackPts(t.pts);
    if (pts.length >= 6) tracks.push({ id: t.id, pts });
  }
  return {
    backdrop: str(s.backdrop, 80) || prev.backdrop,
    mood: str(s.mood, 40) || 'm:none',
    narration: str(s.narration, 240),
    heroId: seen.has(s.heroId) ? s.heroId : null,
    entities,
    drawing,
    weather: str(s.weather, 12),
    dark: int(s.dark, 0, 3, 0),
    tracks,
    burst: str(s.burst, 12),
    sfx: str(s.sfx, 12),
    card: str(s.card, 60),
    choices: arr(s.choices)
      .map((c) => str(c, 40))
      .filter(Boolean)
      .slice(0, 4),
    sheet: cleanSheet(s.sheet),
    ...playerFields(),
    roll: null, // a Director never sets what the Player did
    level: cleanLevel(s.level),
    ask: cleanAsk(s.ask, seen),
    inspect: cleanInspect(s.inspect),
    exits: arr(s.exits)
      .slice(0, 12)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({
        id: str(x.id, 24) || uid(),
        to: str(x.to, 24),
        label: str(x.label, 40) || 'Exit',
        x: r3(num(x.x, 0, 1, 0.5)),
        y: r3(num(x.y, 0, 1, 0.5)),
        locked: !!x.locked,
        hidden: !!x.hidden, // a way out the Player does not see
      })),
    start: s.start && typeof s.start === 'object' ? { x: r3(num(s.start.x, 0, 1, 0.5)), y: r3(num(s.start.y, 0.05, 1, 0.8)) } : null,
    sceneId: str(s.sceneId, 24),
    cam:
      s.cam && typeof s.cam === 'object' && num(s.cam.z, 1, 4, 1) > 1
        ? { x: r3(num(s.cam.x, 0, 1, 0.5)), y: r3(num(s.cam.y, 0, 1, 0.5)), z: r3(num(s.cam.z, 1, 4, 1)) }
        : null,
    travel: str(s.travel, 60),
    award: s.award && typeof s.award === 'object' ? { n: int(s.award.n, -9999, 9999, 0), text: str(s.award.text, 60) } : null,
    levelup:
      s.levelup && ATTRS.some((a) => a[0] === s.levelup.stat)
        ? { stat: s.levelup.stat, by: int(s.levelup.by, -17, 17, 1), to: int(s.levelup.to, 1, 18, 10) }
        : null,
    floats: arr(s.floats)
      .slice(0, 12)
      .filter((f) => f && seen.has(f.id))
      .map((f) => ({ id: f.id, text: str(f.text, 12), c: HEX.test(f.c) ? f.c : '#ffffff' })),
    battle: cleanBattle(s.battle),
    steps: inner
      ? []
      : arr(s.steps)
          .slice(0, MAX_STEPS)
          .filter((f) => f && typeof f === 'object')
          .map((f) => cleanScene(f, prev, true)),
  };
}

/** The Director's prepared scenes, for the map: each a place without the telling of a turn (no steps). */
export function cleanMapScenes(list) {
  const seen = new Set();
  return arr(list)
    .slice(0, MAX_SCENES)
    .filter((x) => x && typeof x === 'object' && x.scene && typeof x.scene === 'object')
    .map((x) => {
      let id = str(x.id, 24) || uid();
      if (seen.has(id)) id = uid();
      seen.add(id);
      return {
        id,
        name: str(x.name, 40) || 'Untitled scene',
        mx: r3(num(x.mx, 0, 1, 0.5)),
        my: r3(num(x.my, 0, 1, 0.5)),
        scene: cleanScene(x.scene, newScene(), true),
      };
    });
}

/* How long the other side will be watching this turn play out, so it is not charged to their clock. */
export function cutEstimate(scene, before, by) {
  let total = 0,
    prev = before;
  for (const sc of [...(scene.steps || []), scene]) {
    const old = new Map((prev ? prev.entities : []).map((e) => [e.id, e.say]));
    let ms = 1500;
    if (by === 'director' && before && prev === before) ms += 2200; // a Director's turn opens on the scene as it was
    for (const t of sc.tracks) ms = Math.max(ms, 900 + t.pts[t.pts.length - 3]);
    for (const e of sc.entities) if (e.say && old.get(e.id) !== e.say) ms += 900 + 45 * e.say.length;
    if (sc.narration && !(prev && prev.narration === sc.narration)) ms += Math.min(4500, 900 + 40 * sc.narration.length);
    if (sc.card) ms += 2100;
    if (sc.travel) ms += 2400;
    if (sc.award) ms += 1700;
    if (sc.levelup) ms += 2600;
    if (sc.roll && !(sc.answer && sc.answer.kind === 'roll')) ms += 1700; // a roll the Director asked for was shown to the Player as it fell
    /* what the Player did is typed out for the Director, with what clickable things answered */
    let told = (sc.action || '').length + (sc.point ? 24 : 0) + (sc.target || sc.use ? 24 : 0);
    for (const r of sc.reacted || []) {
      const e = sc.entities.find((x) => x.id === r.id),
        re = e && e.active && e.active.re && e.active.re[r.verb];
      told += 24 + (re && re.text ? re.text.length : 0);
    }
    if (told) ms += 1300 + 46 * told;
    total += ms;
    prev = sc;
  }
  return Math.min(total, 240000);
}
