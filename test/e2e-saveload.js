// Save / Load: every save and every load in one place — rooms, variations, cast set-ups, places, campaigns, games and
// files — nothing replaced without asking; a campaign exported to a file comes into a fresh browser with its pictures;
// Continue on the start screen lists the stories still open.
const assert = require('assert');
const fs = require('fs');
const { suite } = require('./lib');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

suite('E2E-SAVELOAD', 3164, async (t) => {
  const x = await t.open(),
    p = x.p;
  const draft = () => p.evaluate(async () => (await import('/core/state.js')).app.draft),
    act = (type, data) => p.evaluate(async ([ty, d]) => (await import('/core/net.js')).act(ty, d, 3), [type, data]),
    hub = async (tab) => {
      if (!(await p.isVisible('#saveload'))) await p.click('#saveLoadBtn');
      await p.click('#slTab-' + tab);
    },
    close = () => p.click('#slClose'),
    /** Change the stage through the page's own modules, as the Director's tools do. */
    onStage = (fn, arg) =>
      p.evaluate(
        async ([src, a]) => {
          const { app } = await import('/core/state.js');
          new Function('d', 'a', src)(app.draft, a);
          (await import('/story/draft.js')).changed();
        },
        [fn, arg],
      ),
    named = (d, asset) => d.entities.filter((e) => e.asset === asset);
  await x.start({ type: 'adventure', as: 'prep' });
  const code = await p.evaluate(() => location.hash.slice(1));
  /* a stage: a crate, a dog, a lantern the dog holds (tied to it), and a thing with a picture of the story's own */
  const ids = {};
  for (const thing of ['crate', 'dog', 'lantern']) {
    await x.add(thing);
    ids[thing] = await p.evaluate(() => window.__lastAdded);
    await x.done();
  }
  const { asset } = await act('addAsset', { kind: 'sprite', name: 'idol', dataUrl: PNG });
  let d = await draft();
  const [dog, lantern, crate] = ['dog', 'lantern', 'crate'].map((k) => d.entities.find((e) => e.id === ids[k]));
  await onStage(
    `d.entities.find((e) => e.id === a.lantern).tie = { to: a.dog, dx: 0.1, dy: -0.2, hand: '' };
     d.entities.push({ ...d.entities.find((e) => e.id === a.crate), id: 'idol1', asset: 'c:' + a.pic, x: 0.7, y: 0.75 });`,
    { lantern: lantern.id, dog: dog.id, crate: crate.id, pic: asset.id },
  );
  await p.waitForSelector('#saveState:has-text("Saved")');
  const heroId = (await draft()).heroId;

  /* ---- Rooms: saved, and the same name asks first (Keep both); put back on the stage, the hero stays ---- */
  await hub('rooms');
  await p.fill('#roomName', 'Crypt');
  await p.click('#roomSave');
  await p.waitForSelector('#roomSaves .myroom:has-text("Crypt")');
  await p.fill('#roomName', 'Crypt');
  await p.click('#roomSave');
  await p.waitForSelector('#nameAsk');
  assert.match(await p.textContent('#nameAsk'), /Replace “Crypt”\?/);
  await p.click('#askBoth');
  await p.waitForSelector('#roomSaves .myroom:has-text("Crypt 2")');
  assert.deepEqual((await x.kept('rooms')).map((r) => r.name).sort(), ['Crypt', 'Crypt 2'], 'nothing replaced silently');
  await close();
  await onStage(`d.entities = d.entities.filter((e) => e.id === d.heroId);`);
  assert.equal((await draft()).entities.length, 1);
  await hub('rooms');
  await p.click('#roomSaves .myroom:has-text("Crypt 2") button:has-text("Put on the stage")');
  d = await draft();
  assert.equal(d.entities.length, 5, 'the room is on the stage');
  assert.equal(d.heroId, heroId, 'the hero stays who they are');
  assert(d.sceneId, 'and the stage is still the scene of the campaign being prepared');

  /* ---- This stage: a variation, put back after the stage changed ---- */
  await hub('stage');
  await p.fill('#variantName', 'Before the fire');
  await p.click('#variantSave');
  await p.waitForSelector('.variant:has-text("Before the fire")');
  await close();
  await onStage(`d.entities = d.entities.filter((e) => !/crate/.test(e.asset)); d.dark = 3;`);
  await hub('stage');
  await p.click('.variant:has-text("Before the fire") button:has-text("Put on the stage")');
  d = await draft();
  assert.equal(named(d, crate.asset).length, 1, 'the variation’s things are back');
  assert.notEqual(d.dark, 3);

  /* ---- Cast: the dog and its lantern into my library; put back at their places, still tied ---- */
  d = await draft();
  const [dogNow, lanternNow] = [dog, lantern].map((k) => d.entities.find((e) => e.asset === k.asset)); // (things that came back have new ids)
  assert.equal(lanternNow.tie && lanternNow.tie.to, dogNow.id, 'the lantern came back tied to the dog');
  await onStage(`d.entities = d.entities.filter((e) => e.id === d.heroId || e.id === a.dog || e.id === a.lantern);`, {
    dog: dogNow.id,
    lantern: lanternNow.id,
  });
  await hub('cast');
  await p.fill('#castName', 'The dog and its lantern');
  await p.click('#castWhere button:has-text("My library")');
  const was = await draft();
  await p.click('#castSave');
  await p.waitForSelector('#libCast .myroom:has-text("The dog and its lantern")');
  await close();
  await onStage(`d.entities = d.entities.filter((e) => e.id === d.heroId);`);
  await hub('cast');
  await p.click('#libCast .myroom button:has-text("Put on the stage")');
  d = await draft();
  const dog2 = d.entities.find((e) => e.asset === dog.asset),
    lantern2 = d.entities.find((e) => e.asset === lantern.asset),
    at = (e) => [e.x, e.y];
  assert(dog2 && lantern2, 'the cast is on the stage');
  assert.deepEqual(at(dog2), at(was.entities.find((e) => e.id === dogNow.id)), 'at the place it was saved');
  assert.equal(lantern2.tie && lantern2.tie.to, dog2.id, 'what was tied stays tied');
  /* ... and one kept with this campaign */
  await p.fill('#castName', 'Just the dog');
  await p.click('#castWhere button:has-text("This campaign")');
  await p.click('#castSave');
  await p.waitForSelector('#campCast .myroom:has-text("Just the dog")');
  assert.equal((await x.state()).camp.cast.length, 1);

  /* ---- Places: scenes with the ways between them, added to the map connected ---- */
  await close();
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  await p.click('.mapboard .node >> nth=0');
  await p.click('.mapact:has-text("Room next door")');
  await p.click('#mapClose');
  await x.stateWhere((st) => st.scenes.length === 2, 'two scenes');
  await hub('places');
  await p.fill('#placeName', 'Manor');
  await p.click('#placeSave');
  await p.waitForSelector('#placeList .myroom:has-text("Manor")');
  const [place] = await x.kept('places');
  assert.equal(place.scenes.length, 2);
  await p.click('#placeList .myroom:has-text("Manor") button:has-text("Add to the map")');
  let s = await x.stateWhere((st) => st.scenes.length === 4, 'the place on the map');
  const added = s.scenes.slice(2),
    [e1] = added[0].scene.exits;
  assert(e1 && e1.to === added[1].id && added[1].scene.exits.some((y) => y.id === e1.pair && y.pair === e1.id), 'its way is whole');

  /* ---- Campaigns: rename, save, save as (asked when the name is taken), load here, add its scenes, forget ---- */
  await hub('campaigns');
  await p.fill('#campRenameName', 'Night shift');
  await p.click('#campRename');
  await p.waitForFunction(() => /“Night shift”/.test(document.querySelector('#banner').textContent));
  await p.click('#campSaveCur');
  await p.waitForSelector('#campList .myroom:has-text("Night shift")');
  const camp1 = (await x.state()).camp.id;
  await p.fill('#campAsName', 'Night shift');
  await p.click('#campSaveAs'); // its own name: that is Save
  await p.fill('#campAsName', 'Day shift');
  await p.click('#campSaveAs');
  await p.waitForFunction(() => /“Day shift”/.test(document.querySelector('#banner').textContent));
  await p.waitForSelector('#campList .myroom:has-text("Day shift")');
  assert.notEqual((await x.state()).camp.id, camp1, 'the story works on the copy');
  await p.fill('#campAsName', 'Night shift');
  await p.click('#campSaveAs');
  await p.waitForSelector('#nameAsk');
  await p.click('#nameAsk button:has-text("Cancel")');
  assert.equal(await p.locator('#nameAsk').count(), 0);
  await p.click('#campList .myroom:has-text("Night shift") button:has-text("Load here")');
  await p.click('#askYes'); // the campaign of this story is replaced: asked first
  await x.stateWhere((st) => st.camp.id === camp1, 'Night shift loaded');
  await hub('campaigns');
  const n = (await x.state()).scenes.length;
  await p.click('#campList .myroom:has-text("Day shift") button:has-text("Add its scenes to the map")');
  await x.stateWhere((st) => st.scenes.length === n + 4, 'its scenes on the map');
  await p.click('#campList .myroom:has-text("Day shift") button.danger');
  assert.match(await p.textContent('.askcard'), /Forget “Day shift”\? It is deleted from this device/); // asked with the game's own card
  await p.click('#askYes');
  await x.until(async () => !(await x.kept('campaigns')).some((c) => c.name === 'Day shift'), { what: 'Day shift to be forgotten', timeout: 20000 });

  /* ---- Games: saved, then continued in a new story ---- */
  await hub('games');
  await p.fill('#saveGameName', 'Night one');
  await p.click('#saveGameBtn');
  await p.waitForSelector('#gameList .myroom:has-text("Night one")');
  await p.fill('#saveGameName', 'Night one');
  await p.click('#saveGameBtn');
  await p.click('#askReplace'); // the same name: replaced, when asked to
  await x.until(async () => (await x.kept('games')).filter((g) => !g.auto).length === 1, { what: 'one game', timeout: 20000 }); // (besides the games kept by themselves)

  /* ---- Files: this campaign exported, imported into a fresh browser, loaded with its pictures ---- */
  await hub('files');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#expCampaign')]);
  const file = await dl.path(),
    exported = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(exported.twofoldCampaign, 2);
  assert(
    exported.assets.some((a) => a.id === asset.id),
    'the file holds the picture of its own',
  );
  const ctx = await t.browser.newContext({ viewport: { width: 1366, height: 768 } }),
    y = await t.open({ context: ctx });
  await y.start({ type: 'adventure', as: 'prep' });
  await y.p.click('#saveLoadBtn');
  await y.p.click('#slTab-files');
  await y.p.setInputFiles('#slFile', file);
  await y.p.waitForSelector('#slFound');
  assert.match(await y.p.textContent('#slFound'), /Night shift.*a campaign/);
  await y.p.click('#slAddLoad');
  const ys = await y.stateWhere(
    (st) => st.camp.name === 'Night shift' && st.scenes.length === s.scenes.length + 4,
    'the campaign loaded from the file',
  );
  assert(
    JSON.stringify(ys.scenes).includes('c:' + asset.id), // (in the variation of the first scene)
    'with the thing of its own',
  );
  assert.equal(
    await y.p.evaluate(async (i) => (await fetch(`/api/rooms/${location.hash.slice(1)}/assets/${i}`)).status, asset.id),
    200,
    'and its picture',
  );
  assert(
    (await y.kept('campaigns')).some((c) => c.name === 'Night shift'),
    'and it is in that browser’s library',
  );
  await ctx.close();

  /* ---- Continue on the start screen: the stories still open — a preparation by the name of its campaign ---- */
  await close();
  await act('settings', { info: { title: 'The long night', text: '' } });
  await p.goto(t.base);
  await p.click('#continueGame');
  await p.waitForSelector(`#savedGames .row[data-code="${code}"]`);
  assert.match(await p.textContent(`#savedGames .row[data-code="${code}"]`), /“Night shift”.*preparing a campaign/);
  await p.click(`#savedGames .row[data-code="${code}"] button:has-text("Continue")`);
  await p.waitForSelector('.gopts');
  assert.equal(await p.evaluate(() => location.hash.slice(1)), code, 'back in the story');
  /* the game saved before goes on in a new story */
  await p.goto(t.base);
  await p.click('#continueGame');
  await p.click('#savedGames .row:has-text("Night one") button:has-text("Both sides")');
  await p.waitForSelector('.gopts');
  assert.notEqual(await p.evaluate(() => location.hash.slice(1)), code, 'a new story');
  s = await x.state();
  assert.equal(s.camp.name, 'Night shift', 'with its campaign');

  /* ---- bug T2: playing both sides, on the Player's turn: kept after that turn too, saved under the name typed (a file
     after it is named alike), and a refusal keeps the name in the field ---- */
  const both = await p.evaluate(() => location.hash.slice(1));
  await x.toPlayer();
  s = await x.state();
  await x.until(async () => (await x.kept('games')).some((g) => g.auto === both && g.turn === s.turn), {
    what: 'the game kept after the Director’s turn',
    timeout: 20000,
  });
  await hub('games');
  await p.fill('#saveGameName', 'Night one at the lighthouse');
  await p.click('#saveGameBtn');
  await p.waitForSelector('#gameList .myroom:has-text("Night one at the lighthouse")');
  assert.equal(await p.inputValue('#saveGameName'), 'Night one at the lighthouse', 'the name it was saved under stays');
  const [kept] = await Promise.all([p.waitForEvent('download'), p.click('#saveGameFile')]);
  assert.equal(kept.suggestedFilename(), 'Night one at the lighthouse.twofold.json', 'the file is named after the game');
  await p.waitForFunction(() => /under Continue, “Load a save file…”/.test(document.querySelector('#toast').textContent));
  await p.route('**/act', (r) =>
    r.request().postDataJSON().type === 'saveGame'
      ? r.fulfill({ status: 409, contentType: 'application/json', body: '{"error":"Not this time"}' })
      : r.continue(),
  );
  await p.fill('#saveGameName', 'Night two');
  await p.click('#saveGameBtn');
  await p.waitForFunction(() => /Not this time/.test(document.querySelector('#toast').textContent));
  assert.equal(await p.inputValue('#saveGameName'), 'Night two', 'refused: the name typed stays');
  await p.unroute('**/act');
});
