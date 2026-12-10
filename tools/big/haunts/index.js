/*
 * The ten haunted settings: furniture and household fixtures for places that feel like the horror films of the
 * 1970s and 1980s without taking anything from them — no names, masks, monsters or logos of anybody's film.
 * Every setting has the same ten kinds of things, twenty of each (plan-<setting>.js), drawn by the engines in
 * eng-*.js out of the materials and wear of the setting.
 *
 * A plan file: module.exports = { id, mats: { name: material }, wear: [...], usedWear: [...], items: [
 *   [kind, slug, engine, params, name],   // slug without the setting's prefix; name: display words then search words
 * ] }
 * In params, a string '@name' is a material of the setting (or of MATS below); x(c, p, view, used, g) draws extra.
 */
const SETTINGS = [
  ['lakecamp', 'Lakeside camp', 'an abandoned lakeside summer camp of the 1980s: bunkhouses, the mess hall, the canoe dock in the fog'],
  ['ashtown', 'Ash town', 'an empty resort town of the 1990s under falling ash and fog: diner, motel, static on the radio'],
  ['culdesac', 'Cul-de-sac dream', 'quiet 1980s bedrooms that turn into a scorching boiler room when you fall asleep'],
  ['rowhouse', 'Fog rowhouse', 'a damp Victorian rowhouse of the 1980s with a locked attic and a brass puzzle box'],
  ['farmhouse', 'Backroad farmhouse', 'a sun-bleached 1970s farmhouse down a dusty backroad, bones on the porch, a meat shed out back'],
  ['october', 'October 31st', 'a sleepy Midwestern suburb on Halloween night in the 1970s: jack-o-lanterns and unlocked back doors'],
  ['outpost', 'Arctic outpost', 'a snowbound research station of the 1980s, cut off for months: labs, bunks, the snowcat garage'],
  ['backwoods', 'Backwoods cabin', 'a timber cabin deep in the 1980s woods with a porch swing, a tape recorder and a chained root cellar'],
  ['minetug', 'Mining tug', 'a grease-stained 1970s deep-space mining tug: cramped corridors, dripping pipes, cryosleep bays'],
  ['fogharbour', 'Fog harbour', 'a 1980s New England fishing town and its pier, swallowed by a glowing fog at midnight'],
].map(([id, name, about]) => ({ id, name, about }));

const KINDS = [
  ['seating', 'Seating', 'living room seating: sofas, sectionals, armchairs, recliners, loveseats, ottomans'],
  ['bedroom', 'Bedroom', 'bed frames, mattresses, dressers, chests of drawers, wardrobes, nightstands'],
  ['dining', 'Dining', 'dining tables, dining chairs, benches, sideboards, china cabinets'],
  ['storage', 'Storage', 'bookcases, shelving racks, media consoles, TV stands, hall trees'],
  ['office', 'Office', 'desks, office chairs, filing cabinets, drafting tables'],
  ['appliances', 'Appliances', 'refrigerators, ovens, dishwashers, washing machines, dryers, chest freezers'],
  ['bathroom', 'Bathroom', 'vanities, freestanding cabinets, bathtubs, showers, standing mirrors'],
  ['entryway', 'Entryway', 'coat racks, shoe benches, console tables, umbrella stands'],
  ['lighting', 'Lighting & climate', 'floor lamps, ceiling fans, space heaters, window air conditioners'],
  ['patio', 'Patio', 'outdoor dining sets, lounge chairs, porch swings, patio umbrellas'],
].map(([id, label, what]) => ({ id, label, what }));

/** The category a thing goes into, and its label ("Lakeside camp: Seating"). */
const catOf = (setting, kind) => setting + '-' + kind;
const catLabel = (setting, kind) => SETTINGS.find((s) => s.id === setting).name + ': ' + KINDS.find((k) => k.id === kind).label;

/** Every plan file there is (a setting not planned yet is skipped). */
function loadPlans(only) {
  const out = [];
  for (const s of SETTINGS) {
    if (only && !only.test(s.id)) continue;
    let plan;
    try {
      plan = require(`./plan-${s.id}.js`);
    } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(`plan-${s.id}.js`)) continue;
      throw e;
    }
    out.push({ setting: s, plan });
  }
  return out;
}

module.exports = { SETTINGS, KINDS, catOf, catLabel, loadPlans };
