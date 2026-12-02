// Loaded into the server with `node --require` by test/shots.js: Math.random gives the same numbers every run,
// so screenshots of the same steps come out the same (the pages get the same generator, see shots.js).
const { seeded } = require('./seeded.js');
Math.random = seeded(Number(process.env.TWOFOLD_SEED || 1));
module.exports = { seeded };
