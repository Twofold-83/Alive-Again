module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C } = kit;
  for (const s of 'tabletop-cooker-two-ring hot-plate-single-ring food-slicer-rotary-home fondue-set-electric kettle-jug-white-plastic kettle-dome-copper-electric toaster-chrome-rounded-1950s sandwich-toaster-clam coffee-percolator-electric filter-coffee-machine-1980s hand-mixer-electric food-processor-1980s can-opener-electric slow-cooker-orange-flowers deep-fat-fryer carving-knife-electric juicer-centrifugal waffle-iron-chrome bread-maker-1990s rice-cooker-flowers popcorn-maker-hot-air handheld-vacuum-1980s iron-steam-turquoise iron-chrome-dry-1950s bottle-steriliser-electric'.split(' '))
    add(s, { res: 3, w: 9, h: 9, f(c) { c.rect(2, 2, 6, 6, C.white); } });
  return done();
};
