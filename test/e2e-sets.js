// Invisible things and ways out, where the hero arrives, changes on stages kept, a saved game, the line on top,
// and a picture shown over the stage with a narration — with the Director and the Player on two screens.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-SETS', 3137, async (t) => {
  const D = await t.open(),
    P = await t.open();
  const code = await D.start({ type: 'adventure', as: 'director' });
  await P.join(code);
  await P.p.waitForSelector('#foot .status');
  const ents = (x) => x.p.locator('#stage .ent').count();
  const sel = (x, id) => x.p.locator(`#stage .ent[data-id="${id}"]`);

  /* ---- an invisible thing: faint for the Director, not there at all for the Player ---- */
  await D.add('wardrobe');
  const ghostly = await D.p.evaluate(() => window.__lastAdded);
  await D.p.click('#visibleToggle');
  assert.match(await D.p.textContent('#visibleToggle'), /Invisible to the Player/);
  assert.match(await D.p.getAttribute(`#stage .ent[data-id="${ghostly}"]`, 'class'), /unseen/);
  assert(Number(await sel(D, ghostly).evaluate((el) => getComputedStyle(el).opacity)) < 0.5, 'the Director sees it faintly');
  await D.done();
  await D.add('fridge');
  const fridge = await D.p.evaluate(() => window.__lastAdded);
  {
    // put it where no exit sign will be drawn over it, so clicking it later picks the fridge
    const b = await sel(D, fridge).boundingBox(),
      st = await D.p.locator('#stage').boundingBox();
    await D.p.mouse.move(b.x + b.width / 2, b.y + b.height - 4);
    await D.p.mouse.down();
    await D.p.mouse.move(st.x + st.width * 0.35, st.y + st.height * 0.7, { steps: 8 });
    await D.p.mouse.up();
  }
  await D.done();
  /* the first room goes on the map; a second room, connected by a way out the Player cannot see */
  await D.opt('Campaign overview');
  await D.p.click('#mapNew');
  await D.p.click('.mapact:has-text("Room next door")');
  await D.p.click('#mapClose');
  await D.p.waitForSelector('.gopts');
  let s = await D.state();
  assert.equal(s.scenes.length, 2);
  const there = s.scenes[1];
  /* the way to the room next door is on the stage at once (a change of the map reaches the stage it touches) */
  assert.equal(await D.p.locator('#stage .exit').count(), 1);
  /* two ways out: one the Player sees, one they do not */
  for (const hide of [false, true]) {
    await D.opt('Mood');
    await D.opt('Add an exit');
    await D.p.selectOption('#exitTo', there.id);
    if (hide) await D.p.click('#exitVisible');
    await D.done();
  }
  assert.equal(await D.p.locator('#stage .exit').count(), 3);
  assert.equal(await D.p.locator('#stage .exit.unseen').count(), 1, 'the Director sees the hidden sign faintly');
  await D.end();
  await P.p.waitForSelector('#foot input');
  await P.cutDone();
  assert.equal(await sel(P, ghostly).count(), 0, 'the Player does not see the invisible wardrobe');
  assert.equal(await sel(P, fridge).count(), 1);
  assert.equal(await P.p.locator('#stage .exit').count(), 2, 'the Player sees only the visible ways out');
  {
    const ps = await P.state();
    assert(!ps.scene.entities.some((e) => e.id === ghostly), 'and is not even told it is there');
  }
  await P.end();
  await D.p.waitForSelector('.gopts');
  await D.cutDone();

  /* ---- the line on top can be switched off (Story settings); changes on stages kept (the Campaign overview) ---- */
  await D.opt('Story settings');
  await D.p.uncheck('#actLine');
  await D.p.click('.gback');
  await D.p.click('#overviewBtn');
  await D.p.click('#ovTab-settings');
  await D.p.check('#keepSets');
  await D.p.click('#mapClose');
  s = await D.stateWhere((st) => st.settings.actLine === false && st.settings.keepSets === true, 'the settings to be kept');

  /* ---- saved stage-sets: the fridge is opened here, the story goes next door and comes back ---- */
  await sel(D, fridge).click({ force: true });
  await D.p.click('#viewRow [data-view=used]');
  await D.done();
  // where the hero arrives in this room, coming back from next door: the arrival point of that way in, dragged
  const heroId = s.scene.heroId,
    door = s.scene.exits[0],
    AT = { x: 0.62, y: 0.78 };
  await D.p.evaluate(async (id) => {
    (await import('/story/guided.js')).guidedMark(id); // its screen (the sign lies under the hidden one)
    (await import('/story/redraw.js')).redraw('panel');
  }, door.id);
  await D.p.click('#exitArrive button:has-text("Here")');
  {
    const m = await D.p.locator(`#stage .arrivemark[data-arrive="${door.id}"]`).boundingBox(),
      st = await D.p.locator('#stage').boundingBox();
    await D.p.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
    await D.p.mouse.down();
    await D.p.mouse.move(st.x + st.width * AT.x, st.y + st.height * AT.y, { steps: 8 });
    await D.p.mouse.up();
  }
  const set = (await D.p.evaluate(async () => (await import('/core/state.js')).app.draft)).exits[0].arrive;
  assert(Math.abs(set.x - AT.x) < 0.02 && Math.abs(set.y - AT.y) < 0.02, 'the arrival point is where the mark was put');
  await D.done();
  await D.opt('Campaign overview');
  await D.p.click(`.mapboard .node[data-node="${there.id}"]`);
  await D.p.click('#mapUse'); // go there: the first room is kept as it was left
  await D.p.waitForSelector('.gopts');
  s = await D.state();
  {
    const kept = s.scenes.find((d) => d.id !== there.id);
    const f =
      kept.scene.entities.find((e) => e.asset === 'p:' + (s.scene.entities.find((x) => x.id === fridge) || { asset: '' }).asset.slice(2)) ||
      kept.scene.entities.find((e) => /fridge/.test(e.asset));
    assert(f && f.used, 'the open fridge is kept in the room the story left');
    const back = kept.scene.exits.find((e) => e.id === door.id);
    assert(back.arrive, 'with the arrival point of its way in');
    // back again: the fridge is still open, and the hero stands at the arrival point of the way they came in by
    await D.opt('Campaign overview');
    await D.p.click(`.mapboard .node[data-node="${kept.id}"]`);
    await D.p.click('#mapUse');
    await D.p.waitForSelector('.gopts');
    const imgs = await D.p.locator('#stage .ent img[src*="fridge"][src*=".used"]').count();
    assert.equal(imgs, 1, 'the fridge is still open when the story comes back');
    const hp = await D.entPos(heroId);
    assert(Math.abs(hp[0] - back.arrive.x) < 0.01 && Math.abs(hp[1] - back.arrive.y) < 0.01, `the hero stands at the arrival point (${hp})`);
  }

  /* ---- a picture over the stage, with a narration ---- */
  await D.opt(`Ask Player`);
  await D.opt('Show a picture');
  await D.p.setInputFiles('#panel input[type=file]', {
    name: 'pic.png',
    mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP4z8DwHwyBNAMDAwMAZ/kH+a5lkwQAAAAASUVORK5CYII=', 'base64'),
  });
  await D.p.waitForSelector('#askPics button.on');
  await D.p.click('#picOver');
  await D.p.fill('#picNarr', 'The house remembers you.');
  await D.done();
  await D.end();
  await P.p.waitForSelector('#stageWrap #picture.over');
  await P.p.waitForFunction(() => /remembers you/.test(document.querySelector('#picture .picnarr').textContent));
  assert.equal(await P.p.locator('#stage .strip.act:not(:empty)').count(), 0, 'no orange line on top');
  await P.p.click('#picture'); // a first click shows the rest of the narration, if some is still to come
  if (await P.p.isVisible('#picture')) await P.p.click('#picture');
  await P.p.waitForSelector('#picture', { state: 'hidden' });
  assert.equal(await sel(P, ghostly).count(), 0, 'still invisible');

  /* ---- the Director saves the game, and a new story goes on with it ---- */
  await P.end();
  await D.p.waitForSelector('.gopts');
  await D.cutDone();
  await D.p.click('#saveLoadBtn');
  await D.p.click('#slTab-games');
  await D.p.fill('#saveGameName', 'Ash Lane, night two');
  await D.p.click('#saveGameBtn');
  await D.until(async () => ((await D.kept('games')).filter((g) => !g.auto)[0] || {}).name === 'Ash Lane, night two', {
    what: 'the game to be kept',
  });
  const before = await D.state();
  await D.p.goto(t.base);
  await D.p.click('#continueGame');
  await D.p.click('#savedGames .row:has-text("Ash Lane, night two") button:has-text("Both sides")');
  await D.p.waitForSelector('.gopts');
  const after = await D.state();
  assert.notEqual(after.code, before.code, 'a new story');
  assert.equal(after.turn, before.turn, 'at the turn where it was left');
  assert.equal(after.scenes.length, 2, 'with its map');
  assert.equal(after.settings.keepSets, true);
  assert.equal(after.scene.entities.length, before.scene.entities.length, 'and its stage');
  assert(
    after.scene.entities.some((e) => e.hidden),
    'invisible things stay invisible',
  );
  assert.equal(await ents(D), after.scene.entities.length);
});
