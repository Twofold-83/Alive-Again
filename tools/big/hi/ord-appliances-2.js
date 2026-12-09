module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C } = kit;
  const T = [
    ['oil-filled-radiator', 3, 36, 33, 18, 33, 36, 48, 18, 48],
    ['fan-heater-1970s', 3, 24, 24, 24, 24, 42, 24, 36, 24],
    ['electric-blanket-controller', 3, 36, 18, 24, 18, 36, 27, 24, 27],
    ['desk-fan-chrome-cage', 3, 27, 33, 24, 33, 39, 33, 33, 33],
    ['box-fan-1980s', 3, 36, 36, 15, 36, 48, 36, 27, 36],
    ['air-ioniser-1980s', 4, 28, 28, 32, 28, 28, 36, 32, 36],
    ['humidifier-mist', 3, 21, 24, 21, 24, 33, 42, 33, 42],
    ['bonnet-hair-dryer-case', 3, 36, 24, 21, 24, 45, 51, 36, 51],
    ['electric-shaver-1960s', 4, 16, 24, 12, 24, 32, 24, 28, 24],
    ['curling-tongs', 3, 27, 12, 12, 12, 27, 24, 12, 24],
    ['heated-rollers-set', 3, 30, 18, 21, 18, 39, 33, 21, 30],
    ['foot-spa', 3, 36, 18, 42, 18, 36, 27, 42, 27],
    ['mushroom-lamp-orange', 3, 24, 27, 24, 27, 30, 27, 30, 27],
    ['fibre-optic-lamp', 3, 24, 36, 24, 36, 24, 36, 24, 36],
    ['tv-lamp-ceramic-cat', 3, 27, 24, 24, 24, 33, 30, 30, 30],
    ['plasma-ball', 3, 21, 24, 21, 24, 21, 24, 21, 24],
    ['transistor-radio-1960s', 3, 24, 18, 12, 18, 45, 36, 21, 36],
    ['valve-radio-bakelite', 3, 36, 27, 27, 27, 66, 39, 45, 39],
    ['clock-radio-flip-numbers', 3, 27, 15, 18, 15, 39, 21, 27, 21],
    ['cb-radio-set', 3, 30, 15, 27, 15, 30, 27, 33, 15],
    ['cassette-walkman', 4, 28, 28, 16, 28, 56, 28, 36, 28],
    ['telephone-trimphone', 3, 27, 18, 30, 18, 51, 27, 42, 27],
    ['doorbell-chime-box', 3, 24, 30, 15, 30, 48, 30, 27, 30],
    ['bug-zapper-blue', 3, 21, 27, 15, 27, 45, 36, 36, 36],
  ];
  for (const [slug, res, w, h, sw, sh, uw, uh, suw, suh] of T)
    add(slug, { res, w, h, sw, sh, u: [uw, uh], su: [suw, suh], need: 'side used sideUsed', f(c) { c.rect(3, 3, c.w - 4, c.h - 4, C.stone); }, s(c) { c.rect(3, 3, c.w - 4, c.h - 4, C.stone); } });
  return done();
};
