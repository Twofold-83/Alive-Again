// Preparing a campaign: every change is saved by itself (in the story and in the library), going to another scene opens
// it as it was saved, Save Scene to Campaign says so, and a test — from here or from the start — changes nothing.
const assert = require('assert');
const { suite } = require('./lib');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

suite('E2E-PREP', 3136, async (t) => {
  const x = await t.open(),
    p = x.p;
  const banner = () => p.textContent('#banner'),
    campaigns = () => x.kept('campaigns'),
    things = () => p.locator('#stage .ent').count(),
    draft = () => p.evaluate(async () => (await import('/core/state.js')).app.draft),
    saved = () => p.waitForSelector('#saveState:has-text("Saved")'),
    act = (type, data) => p.evaluate(async ([ty, d]) => (await import('/core/net.js')).act(ty, d, 3), [type, data]);
  await x.start({ type: 'adventure', as: 'prep' });
  const code = await p.evaluate(() => location.hash.slice(1));
  /* the campaign has a name from the start, and is saved from the start */
  assert.match(await banner(), /PREPARATION.*TEST CAMPAIGN.*“New campaign, \d+ \w+” — Scene 1/);
  assert(await p.isEnabled('#campQuickSave'), 'Save Scene to Campaign works at once');
  assert.match(await p.textContent('#campQuickSave'), /Save Scene to Campaign/);
  assert.match(await p.textContent('#modePrep'), /PREPARATION/);
  assert.match(await p.getAttribute('#modePrep', 'class'), /\bon\b/);
  assert.match(await p.textContent('#foot'), /Test from here.*Test from the start/);
  assert.equal(await p.locator('#foot button:has-text("Begin the story")').count(), 0, 'there are no turns here');

  /* build something: nothing is pressed, and still the story and the library have it */
  await x.add('crate');
  await x.done();
  await saved();
  let all = await x.until(
    async () => {
      const c = await campaigns();
      return c.length === 1 && c[0].scenes[0].scene.entities.length === 2 && c;
    },
    { what: 'the library to follow', timeout: 20000 },
  );
  const campId = all[0].id;
  assert.equal((await x.state()).scenes[0].scene.entities.length, 2, 'the scene of the map has the crate');
  /* a name of its own (Save / Load, Campaigns) */
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.fill('#campRenameName', 'Night shift');
  await p.click('#campRename');
  await p.waitForFunction(() => /“Night shift” — Scene 1/.test(document.querySelector('#banner').textContent));
  await x.until(async () => (await campaigns()).some((c) => c.id === campId && c.name === 'Night shift'), {
    what: 'the new name in the library',
    timeout: 20000,
  });
  assert.equal((await campaigns()).length, 1, 'renamed, not copied');
  await p.click('#slClose');

  /* ---- bug B1: everything made on a stage is there when the scene is opened again ---- */
  await p.evaluate(async () => {
    const { app } = await import('/core/state.js'),
      d = app.draft;
    d.entities.find((e) => e.id !== d.heroId).glow = 'lantern'; // a thing with a light
    d.dark = 2;
    d.mood = 'm:calm';
    d.weather = 'rain';
    d.drawing = [{ id: 'line1', c: '#ff0000', w: 4, pts: [0.1, 0.1, 0.5, 0.5] }];
    if (d.level) d.level.cells = d.level.cells.slice(0, 100) + (d.level.cells[100] === '1' ? '2' : '1') + d.level.cells.slice(101);
    d.exits.push({ id: 'secret', to: '', label: 'Secret door', x: 0.5, y: 0.5, locked: false, hidden: true });
    (await import('/story/draft.js')).changed();
  });
  const A = await draft();
  await x.opt('Map');
  await p.click(`.mapboard .node[data-node="${A.sceneId}"]`);
  await p.click('.mapact:has-text("Room next door")');
  const B = await x.until(async () => (await x.state()).scenes.find((d) => d.id !== A.sceneId), { what: 'the room next door' });
  await p.waitForSelector(`.mapboard .node.on[data-node="${B.id}"]`); // the new room is selected
  await p.click('#mapEdit');
  await p.waitForSelector('#storymap', { state: 'hidden' });
  await x.until(async () => (await draft()).sceneId === B.id, { what: 'scene B on the stage' });
  let d = await draft();
  assert.equal(d.sceneId, B.id, 'the stage shows the scene opened');
  assert.notEqual(d.dark, 2);
  await x.opt('Map');
  await p.click(`.mapboard .node[data-node="${A.sceneId}"]`);
  await p.click('#mapEdit');
  await p.waitForSelector('#storymap', { state: 'hidden' });
  await x.until(async () => (await draft()).sceneId === A.sceneId, { what: 'scene A on the stage again' });
  d = await draft();
  const place = (sc) => ({
    dark: sc.dark,
    mood: sc.mood,
    weather: sc.weather,
    drawing: sc.drawing.length,
    level: sc.level && sc.level.cells,
    glow: sc.entities.filter((e) => e.glow).length,
    things: sc.entities.length,
    secret: sc.exits.filter((e) => e.hidden).length,
    ways: sc.exits.length,
  });
  assert.deepEqual(place(d), { ...place(A), ways: A.exits.length + 1 }, 'scene A is as it was left (and has the way next door)');
  assert.equal(await p.locator('#stage .exit').count(), 2);

  /* ---- bug B3: the story keeps the stage — a reload without this tab's copy, and another page, show it as left ---- */
  await x.add('barrel');
  await x.done();
  await saved();
  await p.evaluate(() => sessionStorage.clear());
  await p.reload();
  await p.waitForSelector('.gopts');
  assert.equal(await things(), 3, 'the hero, the crate and the barrel after a reload');
  assert.deepEqual(place(await draft()), { ...place(A), things: 3, ways: A.exits.length + 1 });
  const other = await p.context().newPage();
  other.on('pageerror', (e) => t.errors.push(e.message));
  await other.goto(`${t.base}/#${code}`);
  await other.waitForSelector('.gopts');
  assert.equal(await other.locator('#stage .ent').count(), 3, 'another page of the same story shows it too');
  await other.close();
  /* the library follows by itself; Save Scene to Campaign says so */
  await x.until(async () => (await campaigns()).find((c) => c.id === campId).scenes.find((s) => s.id === A.sceneId).scene.entities.length === 3, {
    what: 'the library to have the barrel',
    timeout: 20000,
  });
  await p.click('#campQuickSave');
  await p.waitForFunction(() => /is saved in “Night shift”/.test(document.querySelector('#toast').textContent));
  assert.match(await p.textContent('#toast'), /“Scene 1” is saved in “Night shift” — 2 things, 2 ways out/);

  /* ---- test it as the Player: ordinary play — and all of it is undone when the test ends ---- */
  const [hx0, hy0] = await x.heroPos();
  await p.click('#testStart');
  await x.side('Player');
  await x.cutDone();
  assert.match(await banner(), /Test play/);
  assert.match(await p.getAttribute('#modeTest', 'class'), /\bon\b/);
  await x.walk(0.3, 0.75);
  await p.fill('#sayInput', 'Is anybody here?');
  await x.toDirector();
  assert.match(await banner(), /Test play.*Director/);
  assert.equal((await x.state()).turn, 2);
  await x.add('skull');
  await x.done();
  assert.equal(await things(), 4);
  await p.click('#testStop');
  await p.waitForSelector('#modePrep.on');
  let s = await x.state();
  assert.equal(s.turn, 0);
  assert.equal(s.testing, false);
  assert.equal(s.historyLen, 0, 'nothing of the test is left in the story');
  assert.equal(await things(), 3, 'the stage is what it was before the test');
  const [hx1, hy1] = await x.heroPos();
  assert(Math.abs(hx1 - hx0) < 0.005 && Math.abs(hy1 - hy0) < 0.005, 'the hero stands where they stood');
  assert.match(await p.textContent('#foot'), /Test from here/);

  /* ---- bug B4: whatever a test changes — a close-up, the map, the title, a setting, a new picture — comes back ---- */
  await act('closeups', { list: [{ id: 'cu1', name: 'The crate, up close', image: '' }] });
  s = await x.stateWhere((st) => st.closeups.length === 1, 'the close-up');
  const was = { closeups: s.closeups, scenes: s.scenes, info: s.info, settings: s.settings, camp: s.camp, assets: s.assets.length };
  await p.click('#testFromStart');
  await x.side('Player');
  await x.cutDone();
  await x.toDirector();
  await act('closeups', { list: [] });
  assert(
    await p.evaluate(async () =>
      (await import('/story/director.js')).guidedCtx.mapOp({ op: 'add', doc: { id: 'attic1', name: 'Attic', mx: 0.1, my: 0.1, scene: {} } }),
    ),
  );
  await act('settings', { info: { title: 'Changed in a test', text: '' }, turnSeconds: 30 });
  await act('addAsset', { kind: 'sprite', name: 'blob', dataUrl: PNG });
  await x.stateWhere(
    (st) =>
      !st.closeups.length &&
      st.scenes.length === was.scenes.length + 1 &&
      st.info.title === 'Changed in a test' &&
      st.assets.length === was.assets + 1,
    'the test’s changes',
  );
  await p.click('#modePrep'); // the switch ends the test too
  await p.waitForSelector('#modePrep.on');
  s = await x.stateWhere((st) => !st.testing, 'the end of the test');
  assert.deepEqual(
    [s.closeups, s.scenes, s.info, s.settings, s.camp, s.assets.length],
    [was.closeups, was.scenes, was.info, was.settings, was.camp, was.assets],
    'everything is back, and the picture is gone',
  );
  assert.equal((await campaigns()).find((c) => c.id === campId).info.title, '', 'the library never saw the test');

  /* ---- every campaign has a title screen of its own (the Campaign overview): in the library by itself, back when it is loaded ---- */
  await p.click('#overviewBtn');
  await p.click('#ovTab-title');
  assert.match(await p.textContent('#titleCard'), /Title screen of this campaign/);
  await p.fill('#infoTitle', 'The Night Shift');
  await p.fill('#infoText', 'Nobody leaves before dawn.');
  await p.waitForFunction(() => /The Night Shift/.test(document.querySelector('#titlePreview').textContent));
  await x.stateWhere((st) => st.info.title === 'The Night Shift' && st.info.text === 'Nobody leaves before dawn.', 'the title screen to be kept');
  await x.until(async () => (await campaigns()).find((c) => c.id === campId).info.title === 'The Night Shift', {
    what: 'the title to be in the library',
    timeout: 20000,
  });
  await p.click('#mapClose');
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.click('#campSaveCur');
  await p.waitForFunction(() => /is saved in “Night shift”/.test(document.querySelector('#toast').textContent));
  await p.click('#slClose');

  /* Save as a second campaign, which gets a title of its own and a lantern (every change goes into the campaign the
     story works on: from then on, the copy), then load the first again */
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.fill('#campAsName', 'Day shift');
  await p.click('#campSaveAs');
  await p.waitForFunction(() => /“Day shift”/.test(document.querySelector('#banner').textContent));
  await p.click('#slClose');
  await x.add('lantern');
  await x.done();
  await p.click('#overviewBtn');
  await p.click('#ovTab-title');
  await p.fill('#infoTitle', 'Day Shift');
  await p.fill('#infoText', '');
  await x.stateWhere((st) => st.info.title === 'Day Shift' && st.info.text === '', 'the title screen to be kept');
  await p.click('#mapClose');
  const day = async () => (await campaigns()).find((c) => c.name === 'Day shift');
  await x.until(
    async () => (await day()).info.title === 'Day Shift' && (await day()).scenes.find((sc) => sc.id === A.sceneId).scene.entities.length === 4,
    { what: 'the copy to have its title and the lantern' },
  );
  all = await campaigns();
  assert.equal(all.length, 2);
  const night = all.find((c) => c.name === 'Night shift');
  assert.equal(night.info.title, 'The Night Shift', 'the first campaign keeps its own title');
  assert.equal(night.scenes.find((sc) => sc.id === A.sceneId).scene.entities.length, 3, 'and has no lantern');
  assert.equal(await things(), 4);
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.click('#campList .myroom:has-text("Night shift") button:has-text("Load here")');
  await p.click('#askYes'); // the campaign of this story is replaced: asked first
  await p.waitForFunction(() => /“Night shift”/.test(document.querySelector('#banner').textContent));
  assert.equal((await x.state()).camp.id, campId, 'the story works on it again');
  await x.until(async () => (await things()) === 3, { what: 'the stage to show the loaded campaign' });
  await x.stateWhere((st) => st.info.title === 'The Night Shift' && st.info.text === 'Nobody leaves before dawn.', 'its title screen to come back');
  await p.click('#overviewBtn');
  await p.click('#ovTab-title');
  await p.waitForFunction(() => document.querySelector('#infoTitle').value === 'The Night Shift');
  await p.click('#mapClose');

  /* opening a scene through an exit while preparing opens it as it was saved (no "Travelling to" card) */
  const door = (await draft()).exits.find((e) => e.to);
  await p.click(`#stage .exit[data-exit="${door.id}"]`);
  await p.waitForSelector('#panel button:has-text("Open that scene")');
  await p.click('#panel button:has-text("Open that scene")');
  await x.until(async () => (await draft()).sceneId !== A.sceneId, { what: 'the scene behind the exit' });
  d = await draft();
  assert.equal(d.travel, '', 'no travelling card while preparing');
});
