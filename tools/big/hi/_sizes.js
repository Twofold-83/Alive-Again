/*
 * How large a thing drawn finer stands on the stage, where that is not the size it was drawn at.
 *
 * The small things of the old icon lists were all drawn again on a canvas of 30 x 30 at res 3: ten doll pixels
 * square, whatever they were. A person is 16 x 33 doll pixels and a floor tile 16 x 16, so a sword stood no longer
 * than an apple. The owner asked for things to keep their natural proportions instead: a sword about a tile and a
 * half, a broom nearly as tall as a person. Small things stay ten doll pixels (a coin or a pencil drawn true to
 * size would be a speck); the larger ones are named here, by the size they stand at:
 *
 *   m    15 doll pixels: the same drawing at res 2 (things from about two to three feet: a shield, a suitcase)
 *   l    20 doll pixels: the drawing doubled, at res 3 (about three to five feet: a sword, a guitar, a television)
 *   xl   30 doll pixels: the drawing doubled, at res 2 (five feet and more: a spear, a broom, a drum kit, a sleigh)
 *
 * tools/big/hi/_kit.js applies it. Only things drawn at res 3 change size. A thing drawn afresh at its natural size
 * needs no line here.
 */
const SIZES = {
  m: `
    tumbleweed asteroid comet footprints marshmallow-stick
    axe hammer mace club crossbow arrow pickaxe shield-wood shield-iron shield-gold
    t-shirt t-shirt-blue striped-shirt hoodie sweater jacket pyjamas suitcase fairy-wings
    tennis-racket baseball-bat skateboard swim-ring drum saxophone xylophone kite balloon-bunch pinata
    hand-saw crowbar chainsaw retro-tv desktop-computer safe satellite-dish`,
  l: `
    sword sword-gold sword-fire sword-ice sword-dark cutlass katana battle-axe shovel
    pirate-flag unicycle raincoat pink-dress jeans umbrella hero-cape
    golf-club hockey-stick sled archery-target chequered-flag acoustic-guitar electric-guitar harp rocking-horse
    garden-fork telescope crutches tv`,
  xl: `
    ufo satellite space-station moon-rover space-shuttle ring-of-fire sleigh ferris-wheel
    spear trident scythe bow staff-blue staff-red
    surfboard skis podium football-goal basketball-hoop fishing-rod drum-kit bunting
    rake broom blackboard`,
};

const out = {};
for (const [size, list] of Object.entries(SIZES))
  for (const slug of list.split(/\s+/).filter(Boolean)) {
    if (out[slug]) throw new Error(`hi/_sizes.js: ${slug} is named twice`);
    out[slug] = size;
  }
module.exports = out;
