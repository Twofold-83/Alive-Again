// The ten haunted settings, in a real browser: each with its ten kinds (of twenty things, less the colour copies taken
// out of the library), a thing found by its name,
// and a thing on the stage with its four pictures, drawn twice as fine as a doll pixel, shown with even pixels like all
// the art and as big as ever (its fine pictures kept: a thing's Fine picture switch).
const assert = require('assert');
const { suite } = require('./lib');

const SETTINGS = ['lakecamp', 'ashtown', 'culdesac', 'rowhouse', 'farmhouse', 'october', 'outpost', 'backwoods', 'minetug', 'fogharbour'];
const KINDS = ['Seating', 'Bedroom', 'Dining', 'Storage', 'Office', 'Appliances', 'Bathroom', 'Entryway', 'Lighting & climate', 'Patio'];

suite('E2E-HAUNTS', 3181, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  /* found by the words of its name, called by its name */
  await x.opt('Add something');
  await x.opt('Search by name');
  await p.fill('input[type=search]', 'orange vinyl lounge sofa');
  assert.match(await p.getAttribute('#panel .grid button >> nth=0', 'title'), /^orange vinyl lounge sofa/i, 'a camp sofa by its name');
  for (let i = 0; i < 3 && (await p.locator('.gback').count()); i++) await p.click('.gback');
  /* every setting: the same ten kinds of twenty things, less the colour copies taken out (tools/big/retired.json) */
  const live = await p.evaluate(async () => {
    const idx = await (await fetch('/px/index.json')).json();
    return Object.fromEntries(idx.categories.map((c) => [c.id, c.items.filter((i) => !i.gone).length]));
  });
  await x.opt('Add something');
  await x.opt('Environment');
  let total = 0;
  for (const env of SETTINGS) {
    await p.click(`[data-env=${env}]`);
    const kinds = await p.locator('.envkinds button').allTextContents();
    assert.deepEqual(kinds.slice(1), KINDS, `the kinds of ${env}`); // after its creatures (test/e2e-beings.js)
    assert.match(kinds[0], / creatures$/);
    for (const kind of await p.locator('.envkinds button').evaluateAll((l) => l.map((b) => b.dataset.kind).filter((k) => !k.startsWith('be-')))) {
      await p.click(`[data-kind=${kind}]`);
      const n = await p.locator('#panel > .grid button').count();
      assert(n > 0 && n <= 20 && n === live[kind], `${kind} holds ${n} of ${live[kind]}`);
      total += n;
    }
  }
  assert(total > 1000 && total < 2000, `the haunted things without their colour copies: ${total}`);
  /* a sofa on the stage: its four pictures, drawn twice as fine as the stage, shown with even pixels at its size */
  await p.click('[data-env=lakecamp]');
  await p.click('[data-kind=lakecamp-seating]');
  const slug = 'lakecamp-orange-vinyl-lounge-sofa';
  await p.click(`#panel > .grid button:has(img[src*="${slug}"])`);
  const id = await p.evaluate(() => window.__lastAdded);
  const img = () => p.locator(`#stage .ent[data-id="${id}"] img`);
  const pic = () => img().getAttribute('src');
  const sizes = () =>
    img().evaluate(async (im) => {
      await im.decode();
      return [im.naturalWidth, Number(getComputedStyle(im).getPropertyValue('--w'))];
    });
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');
  assert.match(await pic(), new RegExp(slug + '\\.png'));
  const [natural, onStage] = await sizes();
  assert(onStage > 20 && natural === onStage, `even pixels: ${natural} pixels for ${onStage} doll pixels on the stage`);
  await p.click('#fineToggle');
  await x.until(async () => /px\/hq\//.test(await pic()), 'the sofa as it was drawn');
  const [fineW, fineOn] = await sizes();
  assert(fineOn === onStage && fineW === onStage * 2, `drawn at ${fineW} pixels for ${fineOn} doll pixels on the stage`);
  await p.click('#fineToggle');
  await x.until(async () => !/px\/hq\//.test(await pic()), 'the sofa with even pixels again');
  await p.click('#viewRow [data-view=used]');
  await x.until(async () => /\.used\.png/.test(await pic()), 'the slashed sofa');
  await p.click('#viewRow [data-view=side]');
  await x.until(async () => /\.side\.used\.png/.test(await pic()), 'the slashed sofa from the side');
  for (const v of ['', '.side', '.used', '.side.used'])
    assert.equal((await p.request.get(`${t.base}/px/${slug}${v}.png`)).status(), 200, 'picture ' + v);
  await x.done();
  assert.deepEqual(t.errors, []);
});
