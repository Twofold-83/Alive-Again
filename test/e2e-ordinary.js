// The Ordinary things, in a real browser: the setting with its eleven kinds, a thing with its four pictures on the
// stage, an animal among the beings, and an Ordinary thing offered under a setting it fits.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-ORDINARY', 3146, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  /* searching the library: every word typed, in any order and with any spaces between, the best first */
  await x.opt('Add something');
  await x.opt('Search by name');
  await p.fill('input[type=search]', 'fryer   air');
  assert.match(await p.getAttribute('#panel .grid button >> nth=0', 'title'), /^Air fryer/, 'an Ordinary thing by its name, words in any order');
  await p.fill('input[type=search]', 'old chest');
  assert.match(await p.getAttribute('#panel .grid button >> nth=0', 'title'), /chest/, 'a chest first for “old chest”');
  /* the thing called so comes first: candles before walls with candle sconces, a key before the key rack and the
     telegraph key, a sword before the swordswoman */
  for (const [q, first] of [
    ['candle', /^(?!.*wall).*candle/i],
    ['key', /^(?!.*(rack|telegraph)).*\bkey$/i],
    ['sword', /^(?!swordswoman).*sword/i],
  ]) {
    await p.fill('input[type=search]', q);
    assert.match(await p.getAttribute('#panel .grid button >> nth=0', 'title'), first, `the first thing found for “${q}”`);
  }
  for (let i = 0; i < 3 && (await p.locator('.gback').count()); i++) await p.click('.gback');
  await x.opt('Add something');
  await x.opt('Environment');
  await p.click('[data-env=ordinary]');
  assert((await p.locator('.envchips').boundingBox()).height < 100, 'the 33 settings take a small box that scrolls, not the panel');
  assert.deepEqual(await p.locator('.envkinds button').allTextContents(), [
    'Animals',
    'Objects',
    'Appliances',
    'Luxuries',
    'Commodities',
    'Decorations',
    'Accessories',
    'Furniture',
    'Household machines',
    'Modern appliances',
    'Tools',
  ]);
  let total = 0;
  for (const kind of await p.locator('.envkinds button').evaluateAll((l) => l.map((b) => b.dataset.kind))) {
    await p.click(`[data-kind=${kind}]`);
    const n = await p.locator('#panel > .grid button').count();
    assert(n >= 90, `${kind} holds ${n}`);
    total += n;
  }
  assert.equal(total, 1000, 'a thousand ordinary things');
  /* a fridge on the stage: its four pictures */
  await p.click('[data-kind=ord-appliances]');
  await p.click('#panel > .grid button:has(img[src*="fridge-rounded-mint-1950s"])');
  const id = await p.evaluate(() => window.__lastAdded);
  const pic = () => p.locator(`#stage .ent[data-id="${id}"] img`).getAttribute('src');
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');
  assert.match(await pic(), /fridge-rounded-mint-1950s\.png/);
  await p.click('#viewRow [data-view=used]');
  await x.until(async () => /\.used\.png/.test(await pic()), 'the open fridge');
  await p.click('#viewRow [data-view=side]');
  await x.until(async () => /\.side\.used\.png/.test(await pic()), 'the open fridge from the side');
  for (const v of ['', '.side', '.used', '.side.used'])
    assert.equal((await p.request.get(`${t.base}/px/fridge-rounded-mint-1950s${v}.png`)).status(), 200, 'picture ' + v);
  await x.done();
  /* an animal is a being; the fridge is also offered where it fits */
  await x.opt('Add something');
  await x.opt('Environment');
  await p.click('[data-kind=ord-animals]');
  await p.click('#panel > .grid button:has(img[src*="greyhound-racing-muzzled"])');
  await p.click('[data-env=suburban]');
  assert((await p.locator('#panel .grid button img[src*="fridge-rounded-mint-1950s"]').count()) >= 1, 'the mint fridge is offered under Suburban');
  await p.click('[data-env=rural]');
  assert((await p.locator('#panel .grid button img[src*="collie-sheepdog-black-white"]').count()) >= 1, 'the collie among the beings of Rural');
  assert.deepEqual(t.errors, []);
});
