/*
 * The battle: a classic turn-based fight. Shared by the browser and the server.
 *
 * The Director picks the enemies and how hard it is. From then on the fight is the Player's: each round they
 * choose Attack, Defend, Item or Escape; the hero acts, then every enemy still standing acts in turn. The server
 * works a round out at once and tells it as a list of EVENTS, in the order they happen; both screens play that
 * list step by step (stage/fight.js) — a wind-up, a blow, the impact, the health draining, a fall — so nothing is
 * ever shown before it has happened on the stage. When one side is beaten or the hero gets away, the turn goes to
 * the Director.
 *
 * While the fight lasts the Director can pause it, give anyone a line (it is spoken at once, as an event of its
 * own), and decide what an enemy does next (FOE_MOVES) instead of leaving it to chance.
 *
 *   scene.battle = { level, round, atk, hit, foeAtk, foeHit, flee, guard, paused, plan, wards, log, foes?, heroHp?, dramatic?, nth? }
 *     level    one of BATTLE_LEVELS; it decides every number below
 *     atk      the hero's strength (a thing tied to the hero is a weapon and adds WEAPON)
 *     hit      the hero's chance to hit, in percent        foeAtk, foeHit   the same for an enemy
 *     flee     the chance that Escape works                 paused           the Director holds the fight
 *     guard    the hero defended this round                 wards            { enemy id: true } enemies on guard
 *     plan     { enemy id: move } what the Director decided for the coming round
 *     foes     the ids given health for this battle      heroHp           the hero was given health for it
 *     dramatic the Director's Dramatic Battle Effects: the camera swoops in, blows land with a flash and a freeze,
 *              the beaten break up — a round takes longer to watch (eventTime)
 *     nth      { id: 'Ghoul 2' } things that look alike, numbered for the whole fight (shared/names.js numberAlike)
 *
 *   an event = { t, who, text, ... }                                         text: the line for the message window
 *     attack   { who, target, heavy, thrown (asset), hit, crit, dmg, guard, hp, max, down, style }
 *              style: the hero's way of striking — the kind of weapon in hand (shared/stats.js WEAPON_KINDS)
 *     defend   { who }                heal   { who, amount, hp, max }        wait   { who }
 *     escape   { who, ok }            leave  { who }  an enemy runs          say    { who, text }
 *     end      { result }  'won' | 'lost' | 'fled' | 'stopped'
 * One blow never takes more than half of the hero's full health — except when the fight is meant to be impossible.
 */
import { mod, newAttrs, weaponStats, weaponKind, critChance, DRAMA_CRIT } from './stats.js';
import { int, okId } from './clean.js';
import { cap } from './names.js';

export const BATTLE_LEVELS = [
  // id, label, how much of the hero's health the fight should cost, hero's hit %, escape %, rounds an enemy lasts
  ['veryeasy', 'Very easy', 0.15, 95, 90, 1.5],
  ['easy', 'Easy', 0.35, 90, 75, 2],
  ['medium', 'Medium', 0.6, 85, 60, 2.5],
  ['hard', 'Hard', 0.85, 80, 40, 3],
  ['veryhard', 'Very hard', 1.15, 75, 25, 4],
  ['impossible', 'Basically impossible', 1.9, 65, 10, 5],
];
export const BATTLE_CMDS = [
  ['attack', 'Attack'],
  ['defend', 'Defend'],
  ['item', 'Item'],
  ['escape', 'Escape'],
];
/** What the Director can make an enemy do in the coming round ('' leaves it to chance). */
export const FOE_MOVES = [
  ['', 'As it comes'],
  ['attack', 'Attack'],
  ['heavy', 'Heavy blow'],
  ['guard', 'Guard'],
  ['wait', 'Hold back'],
  ['flee', 'Run away'],
];
export const WEAPON = 2;
const HERO_ATK = 2,
  HERO_HEALTH = 10;
const HEALS = /potion|bandage|medicine|food|bread|apple|laudanum|pill|herb|elixir|water|wine|tea|soup|heal|meat|cheese|bottle/i;

export const livingFoes = (scene) => scene.entities.filter((e) => e.hp != null && e.hp > 0 && e.id !== scene.heroId && !e.temp && !e.hidden);
/** What the hero fights with: a weapon in a hand (or tied to the hero), else nothing. */
export const weaponOf = (scene) => {
  const held = scene.entities.filter((e) => e.tie && e.tie.to === scene.heroId);
  return held.find((e) => e.weapon) || held.find((e) => weaponStats(e)) || null;
};
export const itemHeals = (it) => HEALS.test(it.name || '') || HEALS.test(it.asset || '');
const nameOf = (e, label) => e.name || label(e); // in a fight a nameless thing goes by what it looks like ('the ghoul')

/** In a fight the two sides face each other: id -> -1 (looks left) or 1 (looks right). */
export function facing(scene) {
  const hero = scene.entities.find((e) => e.id === scene.heroId),
    foes = livingFoes(scene),
    out = new Map();
  if (!hero || !foes.length) return out;
  const near = foes.reduce((a, b) => (Math.abs(b.x - hero.x) < Math.abs(a.x - hero.x) ? b : a));
  out.set(hero.id, Math.sign(near.x - hero.x) || 1);
  for (const f of foes) out.set(f.id, Math.sign(hero.x - f.x) || -1);
  return out;
}
/** The hero's health lives in a "Health" stat if the story has one, else on the hero (HERO_HEALTH until a fight
 * gives the hero a health bar of their own, see startHealth). Reading it changes nothing. */
export function heroHealth(scene) {
  const stat = healthStat(scene),
    hero = scene.entities.find((e) => e.id === scene.heroId);
  if (stat) return { get: () => stat.value, max: stat.max ?? stat.value, set: (v) => (stat.value = Math.max(0, Math.min(stat.max ?? 9999, v))) };
  if (!hero) return { get: () => 0, max: 0, set() {} };
  const max = hero.hp == null ? HERO_HEALTH : hero.maxHp;
  return {
    get: () => hero.hp ?? HERO_HEALTH,
    max,
    set(v) {
      startHealth(scene);
      hero.hp = Math.max(0, Math.min(hero.maxHp, v));
    },
  };
}
const healthStat = (scene) => scene.sheet.stats.find((s) => /health|hp|life/i.test(s.name));
/** A fight begins: a hero without a Health stat gets a health bar of their own. */
export function startHealth(scene) {
  const hero = scene.entities.find((e) => e.id === scene.heroId);
  if (hero && hero.hp == null && !healthStat(scene)) hero.hp = hero.maxHp = HERO_HEALTH;
}

/** What the hero can expect to lose against n enemies, as a share of the hero's health. */
function cost(o) {
  const blow = (o.hit / 100) * (o.atk + (o.weapon ? WEAPON : 0) + 1) * 1.1,
    foeBlow = (o.foeHit / 100) * (o.foeAtk + 1) * 0.95;
  let damage = 0,
    rounds = 0,
    left = o.foes;
  for (let i = 0; i < o.foes; i++) {
    const r = Math.max(1, Math.ceil(o.foeHp / Math.max(0.2, blow)));
    damage += r * left * foeBlow;
    rounds += r;
    left--;
  }
  return { ratio: o.heroHp > 0 ? damage / o.heroHp : 9, rounds, damage: Math.round(damage) };
}
/**
 * Everything a battle needs, worked out from how hard it should be and who is fighting:
 * plan(level, { heroHp, weapon, foes }) -> { level, atk, hit, flee, foeHp, foeAtk, foeHit, rounds, damage }
 */
export function planBattle(level, who) {
  const L = BATTLE_LEVELS.find((l) => l[0] === level) || BATTLE_LEVELS[2],
    base = { heroHp: who.heroHp || HERO_HEALTH, weapon: !!who.weapon, foes: Math.max(1, who.foes || 1), atk: HERO_ATK, hit: L[3] },
    foeHp = Math.max(2, Math.round((HERO_ATK + (base.weapon ? WEAPON : 0) + 1) * L[5]));
  let best = null;
  for (let foeAtk = 0; foeAtk <= 14; foeAtk++)
    for (const foeHit of [20, 30, 40, 50, 60, 70, 80, 90, 95]) {
      const c = cost({ ...base, foeHp, foeAtk, foeHit }),
        d = Math.abs(c.ratio - L[2]) + Math.abs(foeHit - 75) / 2000;
      if (!best || d < best.d) best = { d, foeAtk, foeHit, ...c };
    }
  return {
    level: L[0],
    atk: HERO_ATK,
    hit: L[3],
    flee: L[4],
    foeHp,
    foeAtk: best.foeAtk,
    foeHit: best.foeHit,
    rounds: best.rounds,
    damage: best.damage,
  };
}

/** Whatever a client sends becomes a complete, valid battle (or none). */
export function cleanBattle(b) {
  if (!b || typeof b !== 'object' || !BATTLE_LEVELS.some((l) => l[0] === b.level)) return null;
  const ids = (o, ok) =>
    Object.fromEntries(
      Object.entries(o && typeof o === 'object' ? o : {})
        .filter(([id, v]) => okId(id) && ok(v))
        .slice(0, 40),
    );
  return {
    level: b.level,
    round: int(b.round, 1, 999, 1),
    atk: int(b.atk, 1, 20, HERO_ATK),
    hit: int(b.hit, 5, 100, 85),
    foeAtk: int(b.foeAtk, 0, 20, 1),
    foeHit: int(b.foeHit, 5, 100, 75),
    flee: int(b.flee, 0, 100, 50),
    guard: !!b.guard,
    paused: !!b.paused,
    plan: ids(b.plan, (v) => FOE_MOVES.some((m) => m[0] && m[0] === v)),
    wards: ids(b.wards, (v) => v === true),
    log: (Array.isArray(b.log) ? b.log : []).slice(-8).map((l) => String(l).slice(0, 90)),
    /* who was given health for this battle, and whether the hero was: calling it off takes back only that */
    ...(Array.isArray(b.foes) && { foes: b.foes.filter(okId).slice(0, 40) }),
    ...(b.heroHp && { heroHp: true }),
    ...(b.dramatic && { dramatic: true }),
    ...(b.nth && typeof b.nth === 'object' && { nth: ids(b.nth, (v) => typeof v === 'string' && /^.{1,40} \d{1,3}$/.test(v)) }),
  };
}

/**
 * One round: the hero's command, then every enemy still standing.
 * move = { move: 'attack' | 'defend' | 'item' | 'escape', id (target), item (inventory id) }
 * names = { player } (the hero's name); label(e) says what a thing nobody named is called in a sentence ('the ghoul',
 * 'Ghoul 2' — shared/names.js fightLine).
 * Changes the scene to how it stands after the round; returns { events, lines, over } — the events in the order
 * they happen (see the top of this file), their lines, and over: '' | 'won' | 'lost' | 'fled'.
 */
export function fightRound(scene, move, names, label, rnd = Math.random) {
  startHealth(scene);
  const b = scene.battle,
    hp = heroHealth(scene),
    heroId = scene.heroId,
    events = [];
  let over = '';
  const hero = names.player,
    target = livingFoes(scene).find((e) => e.id === move.id) || livingFoes(scene)[0],
    weapon = weaponOf(scene),
    arms = weaponStats(weapon) || { dmg: 0, speed: 0, hit: 0 },
    me = { ...newAttrs(), ...(scene.sheet.attrs || {}) },
    their = (foe) => ({ str: 10, phy: 10, spd: 10, ...(foe.stats || {}) });
  b.plan = b.plan || {};
  b.wards = b.wards || {};
  /** The hero's blow lands on an enemy: its Physique takes some of it, its guard halves what is left. */
  const strike = (foe, dmg, ev) => {
    const warded = !!b.wards[foe.id];
    dmg = Math.max(1, dmg - Math.max(0, mod(their(foe).phy)));
    if (warded) dmg = Math.max(1, Math.ceil(dmg / 2));
    delete b.wards[foe.id];
    foe.hp = Math.max(0, foe.hp - dmg);
    const down = foe.hp === 0;
    events.push({ ...ev, t: 'attack', who: heroId, target: foe.id, hit: true, dmg, guard: warded, hp: foe.hp, max: foe.maxHp, down });
    if (down) events.push({ t: 'down', who: foe.id, text: `${cap(nameOf(foe, label))} is beaten` });
    return down;
  };

  /** The hero's command. */
  const heroActs = () => {
    if (move.move === 'attack' && target && target.hp > 0) {
      const r = rnd(),
        hit = Math.max(5, Math.min(99, b.hit + arms.hit)), // a weapon's aim
        missed = r < 1 - hit / 100,
        style = weaponKind(weapon),
        /* a critical: with Dramatic Battle Effects Luck decides it (1% at Luck 1 … 25% at 18) and it does 2.5 times the
           damage; otherwise it is the top 8% of the throw and does twice */
        crit = !missed && (b.dramatic ? rnd() * 100 < critChance(me.luk) : r > 0.92),
        base = Math.max(1, b.atk + arms.dmg + mod(me.str) + Math.floor(rnd() * 3)), // Strength and the weapon
        dmg = crit ? Math.round(base * (b.dramatic ? DRAMA_CRIT : 2)) : base,
        who = nameOf(target, label);
      if (missed) events.push({ t: 'attack', who: heroId, target: target.id, hit: false, style, text: `${hero} attacks ${who} — and misses` });
      else
        strike(target, dmg, {
          crit,
          style,
          weapon: weapon ? weapon.id : undefined,
          text: crit
            ? `${hero} lands a terrible blow on ${who}`
            : weapon
              ? `${hero} strikes ${who} with ${nameOf(weapon, label)}`
              : `${hero} hits ${who}`,
        });
    } else if (move.move === 'defend') {
      b.guard = true;
      events.push({ t: 'defend', who: heroId, text: `${hero} defends` });
    } else if (move.move === 'item') {
      const it = scene.sheet.inv.find((i) => i.id === move.item);
      if (!it) events.push({ t: 'wait', who: heroId, text: `${hero} fumbles for something to use` });
      else {
        scene.sheet.inv = scene.sheet.inv.filter((i) => i !== it);
        scene.entities = scene.entities.filter((e) => e.item !== it.id); // it was in a hand
        const what = it.name || label({ asset: it.asset }),
          foe = livingFoes(scene).find((e) => e.id === move.id) || livingFoes(scene)[0];
        if (itemHeals(it) || !foe) {
          const before = hp.get();
          hp.set(before + Math.max(3, Math.round(hp.max * 0.4)));
          events.push({ t: 'heal', who: heroId, item: it.asset, amount: hp.get() - before, hp: hp.get(), max: hp.max, text: `${hero} uses ${what}` });
        } else strike(foe, 3 + Math.floor(rnd() * 3) + mod(me.str), { thrown: it.asset, text: `${hero} throws ${what} at ${nameOf(foe, label)}` });
      }
    } else if (move.move === 'escape') {
      const ok = rnd() * 100 < b.flee;
      events.push({ t: 'escape', who: heroId, ok, text: ok ? `${hero} gets away` : `${hero} tries to escape — no way out` });
      if (ok) over = 'fled';
    } else events.push({ t: 'wait', who: heroId, text: `${hero} hesitates` });
  };

  /** An enemy's turn: what the Director planned, or what chance brings. */
  const foeActs = (foe) => {
    const who = cap(nameOf(foe, label)), // it starts every line of its own
      r = rnd(),
      planned = b.plan[foe.id],
      act = planned || (r < 0.08 ? 'wait' : r > 0.88 ? 'heavy' : 'attack');
    delete b.wards[foe.id]; // a guard lasts until the enemy acts again
    if (act === 'wait') return void events.push({ t: 'wait', who: foe.id, text: `${who} holds back` });
    if (act === 'guard') {
      b.wards[foe.id] = true;
      return void events.push({ t: 'defend', who: foe.id, text: `${who} is on guard` });
    }
    if (act === 'flee') {
      foe.hp = 0;
      return void events.push({ t: 'leave', who: foe.id, text: `${who} runs away` });
    }
    const heavy = act === 'heavy'; // a heavy blow: double, but it misses more
    if (rnd() >= (b.foeHit / 100) * (heavy ? 0.7 : 1))
      return void events.push({
        t: 'attack',
        who: foe.id,
        target: heroId,
        heavy,
        hit: false,
        text: `${who} ${heavy ? 'swings wildly and misses' : 'attacks — and misses'}`,
      });
    let dmg = (b.foeAtk + mod(their(foe).str) + Math.floor(rnd() * 3)) * (heavy ? 2 : 1); // its Strength
    dmg = Math.max(0, dmg - mod(me.phy)); // the hero's Physique takes some of it
    if (b.guard) dmg = Math.floor(dmg / 2);
    if (b.level !== 'impossible') dmg = Math.min(dmg, Math.max(1, Math.ceil(hp.max / 2))); // no single blow ends a fair fight
    hp.set(hp.get() - dmg);
    const down = hp.get() <= 0;
    events.push({
      t: 'attack',
      who: foe.id,
      target: heroId,
      heavy,
      hit: true,
      dmg,
      guard: b.guard,
      hp: hp.get(),
      max: hp.max,
      down,
      text: `${who} ${heavy ? 'lands a heavy blow on' : 'hits'} ${hero}${b.guard ? ' (defended)' : ''}`,
    });
    if (down) over = 'lost';
  };

  /* who goes first: the faster. An enemy quicker than the hero acts before the hero's command */
  b.guard = move.move === 'defend'; // a defence counts against every blow of the round, also those that come first
  const heroSpeed = me.spd + arms.speed,
    order = livingFoes(scene)
      .map((f, i) => ({ f, s: their(f).spd, i }))
      .sort((a, z) => z.s - a.s || a.i - z.i);
  const quick = order.filter((x) => x.s > heroSpeed),
    slow = order.filter((x) => x.s <= heroSpeed);
  for (const { f } of quick) if (!over && f.hp > 0) foeActs(f);
  if (!over) {
    if (move.move === 'defend') b.guard = false; // heroActs sets it again and tells it
    heroActs();
  }
  for (const { f } of slow) if (!over && f.hp > 0 && !f.temp) foeActs(f);
  if (!over && !livingFoes(scene).length) over = 'won';
  if (over) events.push({ t: 'end', result: over, text: over === 'won' ? 'Victory!' : over === 'fled' ? 'Got away!' : `${hero} is defeated…` });
  scene.entities = scene.entities.filter((e) => e.id === heroId || e.hp == null || e.hp > 0); // the beaten and the fled are gone
  for (const id of Object.keys(b.wards)) if (!scene.entities.some((e) => e.id === id)) delete b.wards[id]; // nobody guards who is gone
  b.plan = {}; // a plan is for one round
  const lines = events.filter((e) => e.t !== 'say').map(lineOf);
  b.log = [...(b.log || []), ...lines].slice(-8);
  b.round++;
  return { events, lines, over };
}
/** An event as one line of the battle's log. */
export function lineOf(e) {
  if (e.t === 'attack' && e.hit) return `${e.text}: ${e.dmg}`;
  if (e.t === 'heal') return `${e.text}: +${e.amount} health`;
  return e.text;
}

/** How long an event takes on the stage, in milliseconds (stage/fight.js keeps to it; the server's clock allows for it). */
/** What Dramatic Battle Effects add to an event: the camera's swoop, the frozen moment of a blow, a longer fall. */
export const DRAMA_MS = { attack: 750, down: 700, defend: 300, heal: 400, end: 900 };
/** ...and what the hero's way of striking adds on top: a leap, a flurry of stabs, a spell, two punches. */
export const STYLE_MS = { heavy: 250, dagger: 450, magic: 350, ranged: 200, fist: 250 };
export function eventTime(e, dramatic) {
  return baseTime(e) + (dramatic ? (DRAMA_MS[e.t] || 0) + (e.t === 'attack' && !e.thrown ? STYLE_MS[e.style] || 0 : 0) : 0);
}
function baseTime(e) {
  if (e.t === 'attack') return e.thrown ? 1300 : 1350;
  if (e.t === 'down') return 900;
  if (e.t === 'defend') return 900;
  if (e.t === 'heal') return 1300;
  if (e.t === 'wait') return 900;
  if (e.t === 'escape') return 1600;
  if (e.t === 'leave') return 1200;
  if (e.t === 'say') return Math.min(7000, 1300 + 55 * String(e.text || '').length);
  if (e.t === 'end') return 2400;
  return 600;
}
export const fightTime = (events, dramatic) => events.reduce((n, e) => n + eventTime(e, dramatic), 300);
