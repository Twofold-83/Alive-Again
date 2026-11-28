// Loaded into the server with `node --require` by test/shots.js: Math.random gives the same numbers every run,
// so screenshots of the same steps come out the same (the pages get the same generator, see shots.js).
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
Math.random = seeded(Number(process.env.TWOFOLD_SEED || 1));
module.exports = { seeded };
