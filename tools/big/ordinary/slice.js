/* Prints a slice of a subcategory's plan, one thing per line: node tools/big/ordinary/slice.js tools 0 45 */
const { loadPlans } = require('./index.js');
const [, , sub, from = 0, to = 999] = process.argv;
for (const p of loadPlans()
  .filter((x) => x.sub === sub)
  .slice(Number(from), Number(to)))
  console.log(JSON.stringify(p));
