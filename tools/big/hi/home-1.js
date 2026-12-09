module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C } = kit;
  const L = [['table-lamp',27,27],['photo-frame',30,24],['houseplant',33,33],['vase-flowers',27,27],['cushion',30,21],['pillow',33,15],['laundry-basket',36,30],['toaster',33,24],['kettle',30,27],['blender',24,33],['cooking-pot',36,21],['kitchen-knife',36,12],['fork',21,27],['spoon',21,27],['plate',30,15],['bowl',30,18],['glass',24,28],['teacup',24,21],['teapot',33,27],['chopping-board',36,15],['rolling-pin',36,9],['whisk',21,27],['spatula',18,27]];
  for (const [s, w, h] of L) add(s, { res: s === 'glass' ? 4 : 3, w, h, f(c) { c.rect(2, 2, w - 3, h - 3, C.stone); } });
  return done();
};
