// Close-ups (investigate a picture), stats and level up, a skill check with a stat, the inventory screen and
// holding things in a hand — one person playing both sides.
const assert = require('assert');
const { suite } = require('./lib');

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP4z8DwHwyBNAMDAwMAZ/kH+a5lkwQAAAAASUVORK5CYII=', 'base64');

suite('E2E-CLOSEUP', 3138, async (t) => {
  const x = await t.open(),
    p = x.p;
  const { side, toPlayer, toDirector } = x;
  await x.start({ type: 'adventure', as: 'both' });

  /* ---- the hero's stats: set before the story begins ---- */
  await x.opt('Player’s sheet');
  assert.equal(await p.locator('#attrs .attrrow').count(), 6, 'six stats');
  for (let i = 0; i < 4; i++) await p.click('#attrs [data-attr=str] button:has-text("+")');
  await p.waitForFunction(() => /14/.test(document.querySelector('#attrs [data-attr=str] .attrval').textContent));
  await p.click('.gback');

  /* ---- a fridge that opens a close-up ---- */
  await x.add('fridge');
  const fridge = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await x.opt('Close-ups');
  await p.click('#cuNew');
  await p.fill('#cuName', 'Inside the fridge');
  await p.setInputFiles('#panel input[type=file]', { name: 'fridge.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForSelector('#cuPics button.on img');
  /* a small pixel picture (2×2: red, green above) is enlarged pixel by pixel and kept as a PNG, not smoothed into a blur */
  assert.deepEqual(
    await p.evaluate(async () => {
      const img = document.querySelector('#cuPics button.on img');
      await img.decode();
      const c = document.createElement('canvas');
      [c.width, c.height] = [img.naturalWidth, img.naturalHeight];
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const at = (x, y) => [...g.getImageData(x, y, 1, 1).data].join();
      return [c.width, c.height, (await fetch(img.src)).headers.get('content-type'), at(300, 230) === at(10, 10), at(10, 10) !== at(630, 10)];
    }),
    [640, 480, 'image/png', true, true],
  );
  await p.click('#cuAddThing');
  await p.fill('#panel input[type=search]', 'bottle');
  await p.click('#panel .grid:not(#cuPics) button >> nth=0');
  await p.fill('#cuSelName', 'Ketchup');
  await p.click('#cuAddSpot');
  await p.fill('#cuSelName', 'Mustard');
  await p.waitForSelector('#inspect .closeup.edit .cuspot');
  assert.equal(await p.locator('#inspect .closeup .cuthing').count(), 1, 'the Director works on the picture over the stage');
  await x.shot('cu-editor');
  let s = await x.stateWhere(
    (st) => st.closeups.length === 1 && st.closeups[0].things.length && st.closeups[0].spots.length,
    'the close-up to be kept',
  );
  assert.deepEqual([s.closeups[0].things[0].name, s.closeups[0].spots[0].name], ['Ketchup', 'Mustard'], 'it is kept with the story at once');
  const cuId = s.closeups[0].id;
  await p.click('.gback');
  await p.waitForSelector('.gopts');
  // the fridge: Open shows the close-up
  await p.locator(`#stage .ent[data-id="${fridge}"]`).click({ force: true });
  await p.click('.thingbtns button:has-text("clickable")');
  await p.click('#activeToggle');
  await p.fill('#activeName', 'Fridge');
  await p.click('#farToggle');
  if (!(await p.getAttribute('#panel .chips button:text-is("Open")', 'class')).includes('on')) await p.click('#panel .chips button:text-is("Open")');
  await p.selectOption('[data-re-cu="Open"]', cuId);
  await p.click('.gdone');
  await x.done();
  await toPlayer();

  /* ---- the Player opens the fridge: the close-up opens at once ---- */
  await p.locator(`#stage .ent[data-id="${fridge}"]`).click({ force: true });
  await p.click('.clickmenu button:has-text("Open")');
  await p.waitForSelector('#inspect.black .closeup');
  assert.match(await p.textContent('#inspect .cutitle'), /Inside the fridge/);
  // pick it up: one action, and the Director answers
  await x.shot('cu-player');
  await p.locator('#inspect .cuthing.named').click();
  {
    const [mb, tb] = [await p.locator('#inspect .cumenu').boundingBox(), await p.locator('#inspect .cuthing.named img').boundingBox()];
    assert(mb.x >= tb.x + tb.width || mb.x + mb.width <= tb.x, 'the actions open beside the thing, not over it or its name');
  }
  await x.shot('cu-menu');
  await p.click('#inspect .cumenu button:has-text("Pick up")');
  await side('Director');
  await x.cutDone();
  await p.waitForSelector('#inspect.over .closeup.edit');
  assert.match(await p.textContent('#panel .card.told'), /Pick up Ketchup \(Inside the fridge\)/);
  s = await x.state();
  assert.equal(s.scene.inspect.id, cuId, 'the close-up stays open');
  // the Director gives the ketchup, and it is gone from the picture
  await p.locator('#inspect .cuthing').click();
  await p.click('#cuGive');
  await x.stateWhere((st) => st.closeups[0].things.length === 0, 'the ketchup to leave the picture');
  /* ---- and a level up for good measure ---- */
  await p.click('.gback');
  await p.waitForSelector('.gopts');
  await x.opt('Player’s sheet');
  await p.click('#attrs [data-attr=spd] .levelup');
  await p.click('#attrs [data-attr=int] .levelup'); // two stats in one step: one banner shows both
  assert.match(await p.textContent('#levelupNote'), /Speed \+1, Intelligence \+1/);
  await p.click('.gdone');
  await p.evaluate(() => {
    window.__lv = '';
    new MutationObserver(() => {
      const ov = document.querySelector('#stage .levelov:not([hidden])');
      if (ov && ov.textContent.length > window.__lv.length) window.__lv = ov.textContent;
    }).observe(document.querySelector('#stage'), { subtree: true, childList: true, attributes: true });
  });
  await toPlayer();
  // the Player sees the level up as the turn plays, then is back in the close-up — without the ketchup
  s = await x.state();
  assert.deepEqual(
    s.scene.levelup.map((u) => [u.stat, u.by]),
    [
      ['spd', 1],
      ['int', 1],
    ],
  );
  assert.match(await p.evaluate(() => window.__lv), /Level up!.*Speed increased by 1.*Intelligence increased by 1/s, 'both in the one banner');
  assert.equal(s.scene.sheet.inv.length, 1, 'the ketchup is in the inventory');
  await p.waitForSelector('#inspect.black .closeup');
  assert.equal(await p.locator('#inspect .cuthing').count(), 0, 'and not in the fridge');
  assert.equal(await p.locator('#inspect .cumenu').count(), 0, 'the actions chosen last turn are not still open');
  await p.click('#cuExit');
  await p.waitForSelector('#inspect', { state: 'detached' });

  /* ---- the inventory screen: take the ketchup in the right hand ---- */
  await p.click('#invBtn');
  assert.match(await p.textContent('#invScreen .invstats'), /Strength\s*14/);
  assert.match(await p.textContent('#invScreen .invstats'), /Speed\s*11/);
  await p.click('#invScreen [data-item]');
  await p.click('#invEquipR');
  await x.shot('cu-inventory');
  assert.equal(await p.locator('#invScreen .invslot.hand[data-hand=r] img').count(), 1);
  await p.click('#invExit');
  await p.waitForSelector('#stage .ent[data-id$="-hand-r"]');
  {
    /* the hero every story starts with is not a paper doll: what it takes in hand is drawn at that hand */
    const [hb, kb] = [
      await p.locator('#stage .ent.hero > .fxw > .glyph').boundingBox(),
      await p.locator('#stage .ent[data-id$="-hand-r"] .glyph').boundingBox(),
    ];
    const ky = (kb.y + kb.height / 2 - hb.y) / hb.height;
    assert(
      ky > 0.4 && ky < 0.8 && kb.x + kb.width / 2 > hb.x + hb.width / 2,
      `the ketchup is in the hero’s right hand, not at its feet (${ky.toFixed(2)})`,
    );
    assert.equal(await p.locator('#stage .ent[data-id$="-hand-r"].named').count(), 0, 'and has no name label of its own: it is the hero’s');
  }
  await x.shot('cu-held');
  await toDirector();
  s = await x.state();
  assert.equal(s.scene.inspect, null, 'Exit closed the close-up');
  const held = s.scene.entities.find((e) => e.item);
  assert(held && held.tie.hand === 'r' && held.tie.to === s.scene.heroId, 'the ketchup is in the hero’s right hand');
  assert.equal(s.scene.sheet.inv[0].eq, 'r');

  /* ---- a skill check with a stat ---- */
  await x.opt('Ask Player');
  await x.opt('Roll a die');
  await p.click('.row button:has-text("d20")');
  await p.click('[data-dc="12"]');
  await p.click('#rollStat [data-stat=str]');
  await x.done();
  await toPlayer();
  await p.waitForSelector('#check .need');
  assert.match(await p.textContent('#check .need'), /\+2 for your Strength \(14\)/);
  assert.equal(await p.textContent('#check .tray .die.unrolled'), '?', 'no number on the die before it is thrown');
  await p.click('#checkRoll');
  await p.waitForSelector('#check .tumble.landed .die');
  await side('Director');
  await x.cutDone();
  s = await x.state();
  const r = s.scene.roll;
  assert.equal(r.stat, 'str');
  assert.equal(r.total, r.value + 2, 'Strength 14 adds two');
});
