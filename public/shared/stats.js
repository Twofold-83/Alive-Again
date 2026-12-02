/*
 * The hero's six stats, weapons, and the battle stats of a being. Shared by the browser and the server.
 *
 *   scene.sheet.attrs = { str, phy, spd, int, cha, luk }    each 1..18, 10 is ordinary
 *     Strength  more damage in a fight       Physique  takes less damage       Speed  strikes before slower foes
 *     Intelligence, Charisma, Luck            for the Director's skill checks (Luck also: criticals, see below)
 *   a weapon (on a thing, or on an item in the inventory) = { dmg, speed, hit, kind? }
 *     dmg    added to every blow                speed  added to the hero's Speed     hit   added to the chance to hit (%)
 *     kind   how the hero fights with it (WEAPON_KINDS) — guessed from how it looks unless the Director says
 *   Luck, in a battle with Dramatic Battle Effects: the chance of a critical blow (critChance) — 1% at 1, 25% at 18
 *   a being's battle stats (entity.stats) = { str, phy, spd }  — the same three meanings, for an enemy
 *
 * A stat counts in steps of two, as in the old tabletop games: mod(10) = 0, mod(14) = +2, mod(6) = -2.
 */
import { int } from './clean.js';

export const ATTRS = [
  ['str', 'Strength', 'more damage in a fight'],
  ['phy', 'Physique', 'takes less damage in a fight'],
  ['spd', 'Speed', 'strikes before slower foes'],
  ['int', 'Intelligence', 'for rolls that need wits'],
  ['cha', 'Charisma', 'for rolls that need charm'],
  ['luk', 'Luck', 'criticals in a dramatic battle'],
];
export const FIGHT_ATTRS = ATTRS.slice(0, 3);
export const ATTR_MIN = 1,
  ATTR_MAX = 18;
export const newAttrs = () => Object.fromEntries(ATTRS.map(([k]) => [k, 10]));
export const attrName = (k) => (ATTRS.find((a) => a[0] === k) || [k, k])[1];
/** What a stat adds to a roll or a blow. */
export const mod = (v) => Math.floor(((Number(v) || 10) - 10) / 2);
export const signed = (n) => (n >= 0 ? '+' : '') + n;

/** Whatever a client sends becomes six valid stats. */
export function cleanAttrs(a) {
  const o = a && typeof a === 'object' ? a : {};
  return Object.fromEntries(ATTRS.map(([k]) => [k, int(o[k], ATTR_MIN, ATTR_MAX, 10)]));
}
/** A being's three fighting stats, or none. */
export function cleanFoeStats(s) {
  if (!s || typeof s !== 'object') return null;
  return Object.fromEntries(FIGHT_ATTRS.map(([k]) => [k, int(s[k], ATTR_MIN, ATTR_MAX, 10)]));
}
/** How the hero fights with a weapon: each kind has its own strike in a dramatic battle (stage/fight.js). */
export const WEAPON_KINDS = [
  ['blade', 'Blade', 'a slash'],
  ['heavy', 'Heavy', 'a leap and an overhead smash'],
  ['pole', 'Polearm', 'a long thrust'],
  ['dagger', 'Dagger', 'three quick stabs'],
  ['ranged', 'Bow or gun', 'a shot from where they stand'],
  ['magic', 'Staff or wand', 'a spell'],
  ['fist', 'Fists', 'a jab and an uppercut'],
];
const KIND_LOOKS = [
  [
    'ranged',
    /\b(bow|longbow|shortbow|crossbow|gun|pistol|rifle|musket|revolver|blunderbuss|flintlock|derringer|carbine|slingshot|ray gun|tommy gun)\b/,
  ],
  ['magic', /\b(staff|wand|rod|orb|sceptre|scepter|tome|grimoire|spellbook|totem)\b/],
  ['dagger', /\b(dagger|knife|shiv|dirk|stiletto|scalpel|razor|sickle|kunai|athame)\b/],
  ['pole', /\b(spear|pike|halberd|lance|trident|pitchfork|glaive|scythe|javelin|polearm|harpoon|bayonet)\b/],
  ['heavy', /(axe|hammer)\b|\b(hatchet|mace|club|maul|cudgel|flail|crowbar|cleaver|sledgehammer|morning star|bat|anchor|shovel|wrench|pipe)\b/],
  ['blade', /\b(sword|sabre|saber|blade|katana|rapier|cutlass|machete|scimitar|falchion|whip)\b/],
];
/** The kind of weapon a thing is: the Director's choice, else a guess from its look; bare hands without one. */
export function weaponKind(x) {
  if (!x) return 'fist';
  const own = x.weapon && x.weapon.kind;
  if (own && WEAPON_KINDS.some((k) => k[0] === own)) return own;
  return guessKind(x);
}
/** What a thing's look says it is (a weapon of no recognisable kind is a blade). */
export function guessKind(x) {
  const look = `${x.asset || ''} ${x.name || ''}`.toLowerCase().replace(/[-_]/g, ' ');
  return (KIND_LOOKS.find(([, re]) => re.test(look)) || ['blade'])[0];
}
/** A weapon's stats, or none. */
export function cleanWeapon(w) {
  if (!w || typeof w !== 'object') return null;
  const kind = WEAPON_KINDS.some((k) => k[0] === w.kind) ? w.kind : '';
  return { dmg: int(w.dmg, 0, 20, 2), speed: int(w.speed, -5, 5, 0), hit: int(w.hit, -50, 50, 0), ...(kind && { kind }) };
}
/** Luck, in a dramatic battle: the chance of a critical blow in percent — 1 at Luck 1, rising evenly to 25 at Luck 18. */
export const critChance = (luk) => 1 + ((Math.min(ATTR_MAX, Math.max(ATTR_MIN, Number(luk) || 10)) - ATTR_MIN) * 24) / (ATTR_MAX - ATTR_MIN);
/** A critical blow in a dramatic battle does this many times the damage (an ordinary battle: twice). */
export const DRAMA_CRIT = 2.5;
export const newWeapon = () => ({ dmg: 2, speed: 0, hit: 0 });
/**
 * The level ups of one step: a list, one line per stat — { stat, by, to } (by: how much it went up, to: what it is
 * now). An older story kept one level up as a single object; that becomes a list of one. The same stat twice is
 * one line: the amounts add up.
 */
export function cleanLevelups(v) {
  const out = [];
  for (const x of Array.isArray(v) ? v : v ? [v] : []) {
    if (!x || !ATTRS.some((a) => a[0] === x.stat)) continue;
    const line = { stat: x.stat, by: int(x.by, -17, 17, 1), to: int(x.to, ATTR_MIN, ATTR_MAX, 10) },
      same = out.find((o) => o.stat === line.stat);
    if (same) Object.assign(same, { by: Math.max(-17, Math.min(17, same.by + line.by)), to: line.to });
    else out.push(line);
  }
  return out.length ? out : null;
}
/** Adds a level up to a step's list (the same stat again adds to its line). */
export function addLevelup(list, stat, by, to) {
  return cleanLevelups([...(list || []), { stat, by, to }]);
}
/** A roll counts with the stat of a skill check added: { sides, value, stat, mod, total }. */
export const rollTotal = (r) => (r ? (r.total ?? r.value) : 0);
/** "14" — or "12 + 2 Strength = 14" when a stat was added. */
export function rollText(r) {
  if (!r) return '';
  if (!r.stat) return String(r.value);
  return `${r.value} ${r.mod >= 0 ? '+' : '−'} ${Math.abs(r.mod)} ${attrName(r.stat)} = ${rollTotal(r)}`;
}
/** Things that were weapons before weapons had stats: something sharp or heavy in the hero's hand still counts. */
const SHARP =
  /sword|sabre|saber|dagger|knife|axe|hatchet|mace|club|spear|pike|halberd|cleaver|scythe|sickle|hammer|crowbar|machete|blade|whip|staff|cudgel|pitchfork|bayonet|rapier|flail/i;
/** The stats of a weapon on a thing or an item: its own, or (for an old story) those of anything sharp. */
export function weaponStats(x) {
  if (!x) return null;
  if (x.weapon) return cleanWeapon(x.weapon);
  return SHARP.test(`${x.asset || ''} ${x.name || ''}`) ? newWeapon() : null;
}
