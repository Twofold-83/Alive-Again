/*
 * The hero's six stats, weapons, and the battle stats of a being. Shared by the browser and the server.
 *
 *   scene.sheet.attrs = { str, phy, spd, int, cha, luk }    each 1..18, 10 is ordinary
 *     Strength  more damage in a fight       Physique  takes less damage       Speed  strikes before slower foes
 *     Intelligence, Charisma, Luck            no meaning of their own: for the Director's skill checks
 *   a weapon (on a thing, or on an item in the inventory) = { dmg, speed, hit }
 *     dmg    added to every blow                speed  added to the hero's Speed     hit   added to the chance to hit (%)
 *   a being's battle stats (entity.stats) = { str, phy, spd }  — the same three meanings, for an enemy
 *
 * A stat counts in steps of two, as in the old tabletop games: mod(10) = 0, mod(14) = +2, mod(6) = -2.
 */
export const ATTRS = [
  ['str', 'Strength', 'more damage in a fight'],
  ['phy', 'Physique', 'takes less damage in a fight'],
  ['spd', 'Speed', 'strikes before slower foes'],
  ['int', 'Intelligence', ''],
  ['cha', 'Charisma', ''],
  ['luk', 'Luck', ''],
];
export const FIGHT_ATTRS = ATTRS.slice(0, 3);
export const ATTR_MIN = 1,
  ATTR_MAX = 18;
export const newAttrs = () => Object.fromEntries(ATTRS.map(([k]) => [k, 10]));
export const attrName = (k) => (ATTRS.find((a) => a[0] === k) || [k, k])[1];
/** What a stat adds to a roll or a blow. */
export const mod = (v) => Math.floor(((Number(v) || 10) - 10) / 2);
export const signed = (n) => (n >= 0 ? '+' : '') + n;

const n = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);
/** Whatever a client sends becomes six valid stats. */
export function cleanAttrs(a) {
  const o = a && typeof a === 'object' ? a : {};
  return Object.fromEntries(ATTRS.map(([k]) => [k, n(o[k], ATTR_MIN, ATTR_MAX, 10)]));
}
/** A being's three fighting stats, or none. */
export function cleanFoeStats(s) {
  if (!s || typeof s !== 'object') return null;
  return Object.fromEntries(FIGHT_ATTRS.map(([k]) => [k, n(s[k], ATTR_MIN, ATTR_MAX, 10)]));
}
/** A weapon's stats, or none. */
export function cleanWeapon(w) {
  if (!w || typeof w !== 'object') return null;
  return { dmg: n(w.dmg, 0, 20, 2), speed: n(w.speed, -5, 5, 0), hit: n(w.hit, -50, 50, 0) };
}
export const newWeapon = () => ({ dmg: 2, speed: 0, hit: 0 });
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
