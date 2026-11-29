/*
 * "Ordinary": a thousand everyday things, planned before they are drawn. Each subcategory has a plan file
 * (plan-<sub>.js) listing its things: what each is called, how big it is on the stage, and what its four pictures
 * show. Nothing here reaches the game by itself — tools/big/ordinary.js registers a thing only once it has been
 * drawn (draw-<sub>*.js, see FABLE.md), so the plan can be complete long before the art is.
 *
 * A planned thing:
 *   slug      lower-case words joined by hyphens, unique in the whole library
 *   name      what the Director sees ("Electric kettle")
 *   sub       one of SUBS below
 *   w, h      its size on the stage in doll pixels (a person is 16 x 33, a floor tile 16 x 16; at most 48 x 48)
 *   base      'side' if the main picture is the long side (a sofa, a bus); otherwise the front
 *   solid     true if it blocks the way (furniture, machines); small things are not solid
 *   look      materials, colours, era — enough to draw it in the library's eerie, muted, Amiga-like palette
 *   front     what the main picture shows
 *   side      the same thing turned a quarter (for a round thing: say so, the front is used again)
 *   used      the thing in use: open, lit, switched on, running, eaten from — for an animal: roused, doing its thing
 *   sideUsed  in use, seen from the side
 *   fits      environment ids (public/shared/environments.js) where it belongs — at least one
 *
 *   node tools/check-ordinary.js      checks every plan file against this (and against the library's slugs)
 */
const SUBS = [
  // id, the library category it goes into, its label, group, how many are planned
  ['animals', 'ord-animals', 'Ordinary: Animals', 'char', 90],
  ['objects', 'ord-objects', 'Ordinary: Objects', 'thing', 95],
  ['appliances', 'ord-appliances', 'Ordinary: Appliances', 'thing', 90],
  ['luxuries', 'ord-luxuries', 'Ordinary: Luxuries', 'thing', 90],
  ['commodities', 'ord-commodities', 'Ordinary: Commodities', 'thing', 90],
  ['decorations', 'ord-decorations', 'Ordinary: Decorations', 'thing', 90],
  ['accessories', 'ord-accessories', 'Ordinary: Accessories', 'thing', 90],
  ['furniture', 'ord-furniture', 'Ordinary: Furniture', 'thing', 95],
  ['machines', 'ord-machines', 'Ordinary: Household machines', 'thing', 90],
  ['modern', 'ord-modern', 'Ordinary: Modern appliances', 'thing', 90],
  ['tools', 'ord-tools', 'Ordinary: Tools', 'thing', 90],
];
/** What each subcategory holds, so the plans do not overlap. */
const MEANS = {
  animals:
    'everyday animals of homes, farms, streets, parks and the countryside — pets, livestock, birds, small wild animals (no monsters: those are beings of the settings)',
  objects: 'small everyday things people pick up and use: mugs, keys, books, bags, umbrellas, letters, candles, bottles',
  appliances: 'electric household appliances of the mid-century to the 1990s: kettles, toasters, irons, fans, radios, mixers, heaters',
  luxuries: 'precious and indulgent things: jewellery boxes, champagne, caviar, perfume, a gramophone in walnut, a chandelier, fine china, cigars',
  commodities: 'goods as they are sold and stored: sacks of flour, crates of fruit, tins, barrels, bales, cartons, a sugar loaf, coffee beans',
  decorations:
    'things put up to look at: vases, framed pictures, wreaths, garlands, figurines, mirrors, wall plates, dried flowers, clocks on a mantel',
  accessories: 'things worn or carried on the person: hats, glasses, watches, scarves, handbags, walking sticks, gloves, ties, lockets',
  furniture: 'furniture of every era not already in the library: chairs, tables, cabinets, beds, benches, shelves, desks, stools, screens',
  machines: 'mechanical and older household machines: mangles, sewing machines, butter churns, boilers, stoves, water pumps, washtubs, typewriters',
  modern: 'contemporary electronics and appliances: laptops, smart speakers, robot vacuums, air fryers, games consoles, phones, routers, e-bikes',
  tools: 'hand and workshop tools: hammers, saws, drills, spades, rakes, wrenches, ladders, vices, wheelbarrows, toolboxes',
};
/** Every plan file that exists, as one list. */
function loadPlans() {
  const all = [];
  for (const [sub] of SUBS) {
    let list;
    try {
      list = require(`./plan-${sub}.js`);
    } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(`plan-${sub}.js`)) continue;
      throw e;
    }
    for (const it of list) all.push({ ...it, sub: it.sub || sub });
  }
  return all;
}
module.exports = { SUBS, MEANS, loadPlans };
