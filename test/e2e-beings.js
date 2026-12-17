// The creatures of the ten haunted settings (tools/big/beings), in a real browser: fifty for each setting, found
// under the setting and by name; drawn three times as fine as a doll pixel; roused, a creature moves (its picture is
// a little animation); the Director can lay it down ("Fallen"); and beaten in a fight it falls down on the floor
// instead of breaking up.
const assert = require('assert');
const { suite } = require('./lib');

const SETTINGS = {
  lakecamp: 'Lakeside camp',
  ashtown: 'Ash town',
  culdesac: 'Cul-de-sac dream',
  rowhouse: 'Fog rowhouse',
  farmhouse: 'Backroad farmhouse',
  october: 'October 31st',
  outpost: 'Arctic outpost',
  backwoods: 'Backwoods cabin',
  minetug: 'Mining tug',
  fogharbour: 'Fog harbour',
};

suite('E2E-BEINGS', 3185, async (t) => {
  const x = await t.open(),
    p = x.p;
  /** A thing of the library as px/index.json has it. */
  const lib = (slug) =>
    p.evaluate(async (slug) => {
      const idx = await (await fetch('/px/index.json')).json();
      return idx.categories.flatMap((c) => c.items).find((i) => i.slug === slug) || null;
    }, slug);
  /** The picture of a thing on the stage: its file, how wide it stands (in a figure's pixels). */
  const onStage = (id) =>
    p.evaluate(async (id) => {
      const im = document.querySelector(`#stage .ent[data-id="${id}"] img`);
      await im.decode();
      return { src: im.getAttribute('src'), file: im.naturalWidth, w: +getComputedStyle(im).getPropertyValue('--w') };
    }, id);
  /** Whether a picture is a little animation (an animated PNG: its acTL chunk comes before the image data). */
  const animated = async (file) => {
    const b = await (await p.request.get(`${t.base}/px/${file}`)).body();
    const ac = b.indexOf('acTL'),
      data = b.indexOf('IDAT');
    return ac > 0 && ac < data;
  };

  await x.start({ type: 'adventure', as: 'both' });
  const slug = 'lakecamp-drowned-counselor',
    being = await lib(slug);
  assert(being && being.hq === 3 && !being.res && being.v.down && being.v.used, 'the drowned counselor is in the library: ' + JSON.stringify(being));
  assert(!being.b, 'it has no back of its own yet: it is shown mirrored');

  /* ---- each setting has its fifty creatures, first among its kinds (less the colour copies taken out:
   * tools/big/retired.json) ---- */
  const live = await p.evaluate(async () => {
    const idx = await (await fetch('/px/index.json')).json();
    return Object.fromEntries(idx.categories.map((c) => [c.id, c.items.filter((i) => !i.gone).length]));
  });
  await x.opt('Add something');
  await x.opt('Environment');
  let total = 0;
  for (const [env, name] of Object.entries(SETTINGS)) {
    await p.click(`[data-env=${env}]`);
    const first = p.locator('.envkinds button').first();
    assert.equal(await first.textContent(), `${name} creatures`, `the creatures of ${env} come first`);
    await p.click(`[data-kind=be-${env}]`);
    const n = await p.locator('#panel > .grid button').count();
    assert(n === live[`be-${env}`] && n > 40 && n <= 50, `${env} has ${n} creatures`);
    total += n;
  }
  assert(total > 450 && total <= 500, `five hundred creatures, less their colour copies: ${total}`);
  await p.click('[data-env=lakecamp]');
  await p.click('[data-kind=be-lakecamp]');
  await x.shot('beings-1-setting');
  await p.click(`#panel > .grid button:has(img[src$="px/${slug}.png"])`);
  const id = await p.evaluate(() => window.__lastAdded);

  /* ---- on the stage: three times as fine, at its size ---- */
  let pic = await onStage(id);
  assert.deepEqual([pic.w, pic.file], [being.w, being.w], 'as large as the catalog says, with even pixels like all the art');
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');

  /* ---- roused, it moves: the picture is a little animation ---- */
  await p.click('#viewRow [data-view=used]');
  await x.until(async () => /\.used\.png$/.test((await onStage(id)).src), { what: 'the counselor roused' });
  pic = await onStage(id);
  assert.deepEqual([pic.w, pic.file], [being.v.used[0], being.v.used[0]], 'the roused picture at its size');
  assert(await animated(`${slug}.used.png`), 'the roused picture moves');
  assert(await animated(`${slug}.side.used.png`), 'and so does the one from the other side');
  assert(!(await animated(`${slug}.png`)), 'standing still, it stands still');
  assert(await animated(`hq/${slug}.used.png`), 'its fine picture, as it was painted, moves too');
  await x.shot('beings-2-roused');

  /* ---- laid down: the Fallen view ---- */
  await p.click('#viewRow [data-view=down]');
  await x.until(async () => /\.down\.png$/.test((await onStage(id)).src), { what: 'the counselor lying on the floor' });
  pic = await onStage(id);
  assert.deepEqual([pic.w, pic.file], [being.v.down[0], being.v.down[0]], 'lying down, it is as long as it is drawn');
  await x.shot('beings-3-fallen');
  /* from behind: its front mirrored */
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => /\.used\.png$/.test((await onStage(id)).src), { what: 'its back (its roused front, mirrored)' });
  await p.click('#viewRow [data-view=used]');
  await p.click('#viewRow [data-view=drawn]');
  await x.until(async () => new RegExp(slug + '\\.png$').test((await onStage(id)).src), { what: 'the counselor as drawn' });
  for (const v of ['', '.side', '.used', '.side.used', '.down'])
    assert.equal((await p.request.get(`${t.base}/px/${slug}${v}.png`)).status(), 200, 'picture ' + v);
  await x.done();

  /* ---- a view the sprite editor keeps: the Fallen picture has a tab of its own ---- */
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');
  await p.click('.thingbtns button:has-text("Edit drawing")');
  await p.waitForSelector('#spriteCanvas');
  assert.match(await p.textContent('[data-pic=down]'), /Fallen/, 'a tab for the fallen picture');
  await p.click('[data-pic=down]');
  assert.equal(await p.evaluate(() => document.querySelector('#spriteCanvas').width > 0), true);
  await p.click('#spriteClose');
  await p.waitForSelector('#spriteed', { state: 'hidden' });
  await x.done();

  /* ---- found by its name too ---- */
  await x.add('cryo sleeper woken');
  const sleeper = await onStage(await p.evaluate(() => window.__lastAdded));
  assert.match(sleeper.src, /deeptug-cryo-sleeper-woken\.png$/, 'a creature of the mining tug by its name');
  await x.done();

  /* ---- beaten in a fight, it falls down on the floor ---- */
  await p.evaluate(async (id) => {
    const { app } = await import('/core/state.js');
    app.draft.entities = app.draft.entities.filter((e) => e.asset !== 'p:deeptug-cryo-sleeper-woken'); // one foe: the counselor
    app.draft.entities.find((e) => e.id === id).x = 0.6;
  }, id);
  await x.opt('Battle');
  await p.click('#panel > .grid button >> nth=0');
  await p.click('[data-level=veryeasy]');
  await p.click('#battleStart');
  await x.end();
  await x.side('Player');
  await x.cutDone();
  await p.evaluate(() => {
    const st = document.querySelector('#stage'),
      f = (window.__fall = { fell: false, broke: false });
    new MutationObserver(() => {
      if (st.querySelector('.once-fall img[src$=".down.png"], .once-fallslow img[src$=".down.png"]')) f.fell = true;
      if (st.querySelector('.once-shatter, .once-die')) f.broke = true;
    }).observe(st, { subtree: true, childList: true, attributes: true });
  });
  let over = false;
  for (let i = 0; i < 20 && !over; i++) {
    await p.click('[data-cmd=attack]');
    await p.waitForSelector('#stage.fight .fightmsg:not([hidden])');
    if (!(await x.state()).scene.battle) {
      over = true;
      await p.waitForSelector('#stage .once-fall img[src$=".down.png"]');
      await p.waitForTimeout(200);
      await x.shot('beings-4-falls');
    }
    await x.cutDone();
  }
  assert(over, 'the fight came to an end');
  const fall = await p.evaluate(() => window.__fall);
  assert(fall.fell && !fall.broke, 'the counselor fell down on the floor and did not break up: ' + JSON.stringify(fall));
  const s = await x.state();
  assert.match(s.scene.card, /Victory!/);
  assert.equal(
    s.scene.entities.find((e) => e.id === id),
    undefined,
    'once beaten it is gone from the stage, as every beaten foe',
  );
  assert.deepEqual(t.errors, []);
});
