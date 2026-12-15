// Looking north and south, in a real browser: everything can be turned to show its back — a thing with a picture of
// its back, a thing without one (its front mirrored), a being, a paper doll — and the hero shows their back while
// walking away up the stage.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-TURN', 3149, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  const img = (id) => p.locator(`#stage .ent[data-id="${id}"] img.glyph`);
  const added = () => p.evaluate(() => window.__lastAdded);

  /* a fridge has a picture of its back, and of its back with the door open */
  await x.add('round green fridge');
  const fridge = await added();
  assert.match(await img(fridge).getAttribute('src'), /fridge-rounded-mint-1950s\.png/);
  assert.deepEqual(await p.locator('#viewRow [data-view]').evaluateAll((l) => l.map((b) => b.dataset.view)), ['drawn', 'side', 'back', 'used']);
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => /fridge-rounded-mint-1950s\.back\.png/.test(await img(fridge).getAttribute('src')), { what: 'the back of the fridge' });
  await p.click('#viewRow [data-view=used]');
  await x.until(async () => /\.back\.used\.png/.test(await img(fridge).getAttribute('src')), { what: 'the back of the open fridge' });
  for (const v of ['.back', '.back.used'])
    assert.equal((await p.request.get(`${t.base}/px/fridge-rounded-mint-1950s${v}.png`)).status(), 200, 'picture ' + v);
  await x.done();

  /* a mug looks the same from behind: no file, its front mirrored */
  await x.add('chipped mug');
  const mug = await added();
  assert.equal(await img(mug).evaluate((im) => getComputedStyle(im).transform), 'none');
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => (await img(mug).getAttribute('class')).includes('mirrored'), { what: 'the mug turned round' });
  assert.match(await img(mug).getAttribute('src'), /enamel-mug-chipped\.png/);
  assert.match(await img(mug).evaluate((im) => getComputedStyle(im).transform), /^matrix\(-1, 0, 0, 1/, 'mirrored');
  await p.click('#viewRow [data-view=drawn]');
  await x.until(async () => !(await img(mug).getAttribute('class')).includes('mirrored'), { what: 'the mug turned back' });
  await x.done();

  /* a being: the back of its head; and it is kept with the turn */
  await x.add('knight');
  const knight = await added();
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => /knight\.back\.png/.test(await img(knight).getAttribute('src')), { what: 'the knight looking north' });
  assert.equal(await p.evaluate(async (id) => (await import('/core/state.js')).app.draft.entities.find((e) => e.id === id).view, knight), 'back');
  await x.done();

  /* a paper doll: head and body show their backs, the feeling on the face is out of sight */
  for (let i = 0; i < 3 && !(await p.locator('.gopt:has-text("Character maker")').count()); i++) await p.click('.gback');
  await x.opt('Character maker');
  await p.waitForSelector('.dollgrid button');
  await p.click('#dollAct0');
  await p.waitForSelector('.thingbtns');
  const parts = () => p.locator('#stage .ent .doll .dpart > img').evaluateAll((l) => l.map((im) => im.getAttribute('src')));
  assert(
    (await parts()).every((s) => /doll\/[htal]\d{3}\.png$/.test(s)),
    'the figure is seen from the front',
  );
  assert.deepEqual(await p.locator('#viewRow [data-view]').evaluateAll((l) => l.map((b) => b.dataset.view)), ['drawn', 'back']);
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => (await parts()).some((s) => /doll\/b-[ht]\d{3}\.png$/.test(s)), { what: 'the back of the figure' });
  assert.equal(await p.locator('#stage .ent .doll.away').count(), 1);
  for (const src of (await parts()).filter((s) => /b-/.test(s))) assert.equal((await p.request.get(`${t.base}/${src}`)).status(), 200, src);
  await p.click('#viewRow [data-view=drawn]');
  await x.until(async () => (await parts()).every((s) => !/doll\/b-/.test(s)), { what: 'the figure facing us again' });
  await x.done();

  /* the Player walks the hero up the stage: seen from behind on the way, from the front once there */
  await x.end();
  assert.equal(
    (await x.lastWhere((sc) => sc.entities.some((e) => e.id === knight))).entities.find((e) => e.id === knight).view,
    'back',
    'the turn keeps which way it looks',
  );
  await x.side('Player');
  await x.cutDone();
  const [hx, hy] = await x.heroPos();
  await p.evaluate(() => {
    window.__away = 0;
    clearInterval(window.__w2);
    window.__w2 = setInterval(() => (window.__away += /\.back\.png/.test(document.querySelector('#stage .ent.hero img.glyph').src) ? 1 : 0), 20);
  });
  await x.walk(hx, Math.max(0.3, hy - 0.4));
  assert((await p.evaluate(() => window.__away)) > 3, 'walking north, the hero showed their back');
  assert.match(await p.getAttribute('#stage .ent.hero img.glyph', 'src'), /hero\.png/, 'and faces us again on arriving');
  assert.deepEqual(t.errors, []);
});
