// Campaigns into and out of stories: a campaign keeps its hero (look and sheet), its items, close-ups and pictures
// of its own, and a story started from it — or a story it is loaded into — has all of them.
const assert = require('assert');
const { suite } = require('./lib');

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP4z8DwHwyBNAMDAwMAZ/kH+a5lkwQAAAAASUVORK5CYII=', 'base64');

suite('E2E-CAMPAIGN', 3162, async (t) => {
  const x = await t.open(),
    p = x.p;
  const heroOf = (s) => s.scene.entities.find((e) => e.id === s.scene.heroId);

  /* ---- prepare a campaign: a hero from the character maker, Strength 13, an item, a close-up, a picture of its own ---- */
  await x.start({ type: 'adventure', as: 'prep' });
  await x.opt('Character maker');
  await p.waitForSelector('.dollgrid button');
  await p.click('.dollgrid button >> nth=7');
  await p.click('#dollAct1'); // Make this the Player’s hero
  await p.waitForSelector('#stage .ent.hero .doll');
  for (let i = 0; i < 3 && !(await p.locator('.gopt:has-text("Player’s sheet")').count()); i++) await p.click('.gback');
  await x.opt('Player’s sheet');
  for (let i = 0; i < 3; i++) await p.click('#attrs [data-attr=str] button:has-text("+")');
  await p.waitForFunction(() => /13/.test(document.querySelector('#attrs [data-attr=str] .attrval').textContent));
  await p.click('.gback');
  // an item: a lantern given to the Player
  await x.add('lantern');
  await p.click('.thingbtns button:has-text("Give to")');
  await p.waitForSelector('.gopts');
  // a thing with a picture of the story's own
  await x.opt('Add something');
  await x.opt('Something of my own');
  await p.setInputFiles('#panel input[type=file]', { name: 'idol.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForSelector('#stage .ent img[src*="/assets/"]');
  const own = await p.evaluate(() => window.__lastAdded);
  for (let i = 0; i < 4 && !(await p.locator('.gopt:has-text("Close-ups")').count()); i++) await p.click('.gback');
  // a close-up
  await x.opt('Close-ups');
  await p.click('#cuNew');
  await p.fill('#cuName', 'The idol, up close');
  await p.setInputFiles('#panel input[type=file]', { name: 'close.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForSelector('#cuPics button.on img');
  await x.stateWhere((s) => s.closeups.length === 1 && s.closeups[0].image, 'the close-up to be kept');
  await p.click('.gback');
  await p.waitForSelector('.gopts');
  // named, and saved (it is saved by itself too: Save Scene to Campaign says so)
  const saidSaved = async (name) => {
    await p.evaluate(() => (document.querySelector('#toast').textContent = ''));
    await p.click('#campQuickSave');
    await p.waitForFunction((n) => document.querySelector('#toast').textContent.includes(`is saved in “${n}”`), name);
  };
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.fill('#campRenameName', 'Idol hunt');
  await p.click('#campRename');
  await p.waitForFunction(() => /Idol hunt/.test(document.querySelector('#banner').textContent));
  await p.click('#slClose');
  await saidSaved('Idol hunt');
  const [kept] = await x.kept('campaigns');
  const picOf = (asset) => asset.slice(2);
  const ownPic = picOf(kept.scenes[0].scene.entities.find((e) => e.id === own).asset);
  assert.match(kept.hero.asset, /^d:/, 'the campaign keeps the hero from the character maker');
  assert.equal(kept.hero.sheet.attrs.str, 13, 'and the sheet');
  assert.equal(kept.hero.sheet.inv.length, 1, 'and the item given to the Player');
  const item = kept.hero.sheet.inv[0].name;
  assert.equal(kept.closeups.length, 1);
  assert(kept.pics.includes(ownPic) && kept.pics.includes(picOf(kept.closeups[0].image)), 'and the ids of its own pictures');
  assert.equal(
    await p.evaluate(async (ids) => (await (await import('/core/kept.js')).getPictures(ids)).length, kept.pics),
    kept.pics.length,
    'the pictures are kept on this device',
  );
  const hero = kept.hero.asset;
  const same = async (what) => {
    await p.waitForSelector('#stage .ent.hero .doll img[src*="doll/"]'); // the hero on the stage is the paper doll
    const s = await x.stateWhere((st) => st.camp && st.camp.id === kept.id, 'the campaign to be the story’s');
    assert.equal(heroOf(s).asset, hero, `${what}: the hero from the character maker`);
    assert.equal(s.scene.sheet.attrs.str, 13, `${what}: Strength 13`);
    assert.equal(s.scene.sheet.inv[0].name, item, `${what}: the item`);
    assert.equal(s.closeups.length, 1, `${what}: the close-up`);
    assert(
      s.scene.entities.some((e) => e.asset === 'c:' + ownPic),
      `${what}: the thing with a picture of its own`,
    );
    for (const id of [ownPic, picOf(s.closeups[0].image)])
      assert.equal(
        await p.evaluate(async (i) => (await fetch(`/api/rooms/${location.hash.slice(1)}/assets/${i}`)).status, id),
        200,
        `${what}: picture ${id}`,
      );
    return s;
  };

  /* ---- (1) a new two-player story, started with it ---- */
  await p.goto(t.base);
  /* the whole menu can be reached on a 1366×768 screen: its top is not above the window */
  assert((await p.locator('#devicePick').boundingBox()).y >= 0, 'the top of the start menu is on the screen');
  await p.click('#typeFree');
  await p.waitForSelector('#startRow:not([hidden])');
  await p.selectOption('#startWith', kept.id);
  assert.match(await p.getAttribute('#typeAdventure', 'class'), /\bon\b/, 'the kind of story follows the campaign');
  assert.match(await p.textContent('#startNote'), /Idol hunt/);
  /* the Player's starts never take the campaign, and say so */
  assert.match(await p.textContent('#soloPlayer small'), /on an empty stage/);
  assert.match(await p.textContent('#newPlayer small'), /on an empty stage/);
  /* another kind of story, chosen by hand, lets go of the campaign */
  await p.click('#typeFree');
  assert.equal(await p.inputValue('#startWith'), '', 'Free play: no Adventure campaign picked');
  assert.doesNotMatch(await p.textContent('#soloPlayer small'), /empty stage/);
  await p.selectOption('#startWith', kept.id);
  assert.match(await p.getAttribute('#typeAdventure', 'class'), /\bon\b/);
  await p.click('#newDirector');
  await p.waitForSelector('.gopts');
  let s = await same('a story started with it');
  assert.equal(s.mode, 'direct');
  assert.equal(s.rules.type, 'adventure');

  /* ---- (2) a new preparation story; the campaign is loaded into it ---- */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.waitForSelector('#prepChoose .myroom:has-text("Idol hunt")');
  await p.click('#prepNew');
  await p.waitForSelector('.gopts');
  assert.match(heroOf(await x.state()).asset, /^p:hero$/, 'a new campaign has the generic hero');
  const loadHere = async (name) => {
    await p.click('#saveLoadBtn');
    await p.click('#slTab-campaigns');
    await p.click(`#campList .myroom:has-text("${name}") button:has-text("Load here")`);
    await p.click('#askYes'); // the campaign of this story is replaced: asked first
  };
  await loadHere('Idol hunt');
  await p.waitForFunction(() => /Idol hunt/.test(document.querySelector('#banner').textContent));
  s = await same('loaded while preparing');
  const pictures = s.assets.length;

  /* ---- (3) Save right after loading keeps the hero in the library ---- */
  await saidSaved('Idol hunt');
  const again = (await x.kept('campaigns')).find((c) => c.id === kept.id);
  assert.equal(again.hero.asset, hero, 'still the hero from the character maker');
  assert.equal(again.hero.sheet.attrs.str, 13);
  assert.equal((await x.kept('campaigns')).length, 1);
  /* the campaign this story prepares is not prepared, tested or loaded into it a second time from Save / Load */
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  const self = '#campList .myroom:has-text("Idol hunt (this story)")';
  await p.waitForSelector(self);
  for (const b of ['Prepare', 'Test', 'Load here', 'Add its scenes to the map'])
    assert.equal(await p.locator(`${self} button:has-text("${b}")`).count(), 0, `no ${b} for the campaign of this story`);
  await p.click('#slClose');
  /* loading it again (into another story preparing a campaign) adds no copies of its pictures */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.click('#prepNew');
  await p.waitForSelector('.gopts');
  await loadHere('Idol hunt');
  await x.stateWhere((st) => st.camp.id === kept.id && st.scene.sheet.attrs.str === 13, 'loaded again');
  assert.equal((await x.state()).assets.length, pictures, 'the same pictures, not new copies');

  /* ---- a story preparing it, straight from the start screen ---- */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.click('#prepChoose .myroom:has-text("Idol hunt") button:has-text("Prepare")');
  await p.waitForSelector('.gopts');
  s = await same('prepared from the start screen');
  assert.equal(s.mode, 'prep');
  assert.match(await p.textContent('#banner'), /PREPARATION.*“Idol hunt”/, 'and goes on with it');

  /* ================= ways between scenes stay whole; the hero arrives by the way they come in ================= */
  const draft = () => p.evaluate(async () => (await import('/core/state.js')).app.draft);
  const heroIn = (d) => d.entities.find((e) => e.id === d.heroId);
  const near = (a, b, what, by = 0.01) =>
    assert(Math.hypot(a.x - b.x, a.y - b.y) < by, `${what}: ${JSON.stringify([a.x, a.y])} is not ${JSON.stringify(b)}`);
  const mapOp = (op) => p.evaluate(async (o) => (await import('/story/director.js')).guidedCtx.mapOp(o), op);

  /* ---- bug B2: a room next door is made on the map while its neighbour is on the stage, then Save ---- */
  await x.start({ type: 'free', as: 'prep' });
  s = await x.state();
  const A = s.scene.sceneId;
  await x.opt('Map');
  await p.click(`.mapboard .node[data-node="${A}"]`);
  await p.click('.mapact:has-text("Room next door")');
  await p.click('#mapClose');
  await p.waitForSelector('.gopts');
  assert.equal(await p.locator('#stage .exit').count(), 1, 'the way next door is on the stage at once');
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.fill('#campAsName', 'Ways');
  await p.click('#campSaveAs');
  await p.waitForFunction(() => /Ways/.test(document.querySelector('#banner').textContent));
  await p.click('#slClose');
  const whole = (scenes, what) => {
    const a = scenes.find((d) => d.id === A),
      b = scenes.find((d) => d.id !== A);
    assert.deepEqual([a.scene.exits.length, b.scene.exits.length], [1, 1], `${what}: one end in each scene`);
    const [xa, xb] = [a.scene.exits[0], b.scene.exits[0]];
    assert.deepEqual([xa.to, xa.pair, xb.to, xb.pair], [b.id, xb.id, A, xa.id], `${what}: the two ends of one way`);
    return b;
  };
  s = await x.stateWhere((st) => st.scenes.length === 2 && st.scene.exits.length === 1, 'the stage and the map to be kept');
  const B = whole(s.scenes, 'in the story');
  let lib = (await x.kept('campaigns')).find((c) => c.name === 'Ways');
  whole(lib.scenes, 'in the library');
  await p.waitForSelector('.gopts');

  /* ---- bug B1b: what belongs to the scene left (where arrivals stand in it) does not come along to the next ---- */
  await p.click(`#stage .exit[data-exit="${s.scene.exits[0].id}"]`);
  await p.click('#exitArrive button:has-text("Here")');
  await x.done();
  assert((await draft()).exits[0].arrive, 'scene A has an arrival point');
  await x.opt('Map');
  await p.click(`.mapboard .node[data-node="${B.id}"]`);
  await p.click('#mapEdit');
  await p.waitForSelector('#storymap', { state: 'hidden' });
  let d = await x.until(async () => {
    const now = await draft();
    return now.sceneId === B.id && now;
  });
  assert.deepEqual([d.start, d.exits.filter((e) => e.arrive).length], [null, 0], 'B has no starting point, nor a stray arrival point');
  assert.equal(await p.locator('#stage .startmark').count(), 0);
  await p.click('#campQuickSave');
  await x.until(async () => (await x.kept('campaigns')).find((c) => c.name === 'Ways').at > lib.at, { what: 'the campaign to be saved' });
  lib = (await x.kept('campaigns')).find((c) => c.name === 'Ways');
  s = await x.state();
  for (const [scenes, where] of [
    [s.scenes, 'the story'],
    [lib.scenes, 'the library'],
  ]) {
    const b = scenes.find((e) => e.id === B.id).scene;
    assert.deepEqual([b.start, b.exits.filter((e) => e.arrive).length], [null, 0], `B saved in ${where}: still no starting point`);
  }
  whole(lib.scenes, 'saved again');

  /* ---- travelling: through each door the hero arrives at that door's arrival point; whoever goes along comes too ---- */
  await x.start({ type: 'adventure', as: 'both' });
  await x.add('dog');
  const dog = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await p.evaluate(async (id) => {
    const { app } = await import('/core/state.js');
    app.draft.entities.find((e) => e.id === id).follow = true; // "Goes along with the hero" (its switch comes with the Campaign Overview)
    (await import('/story/draft.js')).changed();
  }, dog);
  await x.opt('Map');
  await p.click('#mapNew'); // the stage, with the dog, is scene A of the map
  await p.click('.mapact:has-text("Room next door")'); // B, through the front door
  await p.click('#mapClose');
  await p.waitForSelector('.gopts');
  d = await draft();
  const A2 = d.sceneId,
    front = d.exits[0],
    B2 = front.to;
  /* the back door: an exit of the stage that leads to B as well — its end in B is made with it */
  await x.opt('Mood');
  await x.opt('Add an exit');
  await p.selectOption('#exitTo', B2);
  assert.match(await p.textContent('#exitBack'), /Both ways/, 'a way back unless it is one way');
  await x.done();
  d = await draft();
  const back = d.exits.find((e) => e.id !== front.id);
  assert.equal(back.to, B2);
  s = await x.state();
  assert.deepEqual(
    s.scenes
      .find((e) => e.id === B2)
      .scene.exits.map((e) => e.pair)
      .sort(),
    [front.id, back.id].sort(),
    'B has the end of each door',
  );
  /* bug T1: both ends face A, on one side of B — each on a spot of its own, or one sign would hide the other */
  const [inA, inB] = s.scenes.find((e) => e.id === B2).scene.exits;
  assert(Math.abs(inA.x - inB.x) > 0.1 || Math.abs(inA.y - inB.y) > 0.08, `two signs on one spot in B: ${JSON.stringify([inA, inB])}`);
  /* signs apart, where nobody stands; where whoever comes in through each door of B stands */
  const IN = { [front.pair]: { x: 0.3, y: 0.85 }, [back.pair]: { x: 0.7, y: 0.85 } };
  for (const [id, exitId, fields] of [
    [A2, front.id, { x: 0.15, y: 0.35 }],
    [A2, back.id, { x: 0.85, y: 0.35 }],
    [B2, front.pair, { x: 0.15, y: 0.35, arrive: IN[front.pair] }],
    [B2, back.pair, { x: 0.85, y: 0.35, arrive: IN[back.pair] }],
  ])
    assert(await mapOp({ op: 'end', id, exitId, fields }));
  const standable = (at) =>
    p.evaluate(
      async ([id, spot]) => {
        const { app } = await import('/core/state.js'),
          { nearestStandable } = await import('/shared/campaign.js');
        return nearestStandable(app.S.scenes.find((e) => e.id === id).scene, spot);
      },
      [B2, at],
    );
  const through = async (exitId) => {
    await p.click(`#stage .exit[data-exit="${exitId}"]`);
    await p.click('#panel button:has-text("Travel there now")');
    await p.waitForSelector('.gopts');
    return draft();
  };
  d = await through(front.id);
  assert.equal(d.sceneId, B2);
  near(heroIn(d), await standable(IN[front.pair]), 'through the front door: at its arrival point');
  assert.equal(await p.locator('#stage .ent.hero').count(), 1);
  const follower = d.entities.find((e) => e.id === dog);
  assert(follower, 'the dog goes along');
  near(follower, heroIn(d), 'and stands beside the hero', 0.2);
  /* back through the same door: A as it was kept on the map (changes undone), and the dog in it once */
  d = await through(front.pair);
  assert.equal(d.sceneId, A2);
  assert.equal(d.entities.filter((e) => e.id === dog).length, 1, 'the dog is back, once');
  assert.equal(await p.locator(`#stage .ent[data-id="${dog}"]`).count(), 1);
  d = await through(back.id);
  assert.equal(d.sceneId, B2);
  near(heroIn(d), await standable(IN[back.pair]), 'through the back door: at its arrival point');
  /* the turn is played: the Player meets the hero where they arrived */
  const arrived = heroIn(d);
  await x.toPlayer();
  const sc = (await x.state()).scene;
  near(
    sc.entities.find((e) => e.id === sc.heroId),
    arrived,
    'on the stage that was sent',
  );
  assert.equal(sc.travel, s.scenes.find((e) => e.id === B2).name, 'after the “Travelling to” card');

  /* ================= directing: changes on stages kept or undone; the library's campaign changes only on purpose ================= */
  /* a campaign of two connected rooms, a fridge in the first */
  await x.start({ type: 'adventure', as: 'prep' });
  await x.add('fridge');
  const fridge = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await p.evaluate(async (id) => {
    const { app } = await import('/core/state.js');
    Object.assign(
      app.draft.entities.find((e) => e.id === id),
      { x: 0.35, y: 0.72 },
    ); // where no sign of a way will lie over it
    (await import('/story/draft.js')).changed();
  }, fridge);
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  const H = (await x.state()).scenes[0].id;
  await p.click(`.mapboard .node[data-node="${H}"]`);
  await p.click('.mapact:has-text("Room next door")');
  await p.click('#mapClose');
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.fill('#campRenameName', 'Two rooms');
  await p.click('#campRename');
  await p.waitForFunction(() => /“Two rooms”/.test(document.querySelector('#banner').textContent));
  await p.click('#campSaveCur');
  await p.waitForFunction(() => /is saved in “Two rooms”/.test(document.querySelector('#toast').textContent));
  await p.click('#slClose');
  const two = (await x.kept('campaigns')).find((c) => c.name === 'Two rooms'),
    N = two.scenes.find((e) => e.id !== H).id,
    libScene = async (id) => (await x.kept('campaigns')).find((c) => c.id === two.id).scenes.find((e) => e.id === id).scene;
  /* a story with a Player, started with it */
  await p.goto(t.base);
  await p.click('#typeAdventure');
  await p.waitForSelector('#startRow:not([hidden])');
  await p.selectOption('#startWith', two.id);
  await p.click('#newDirector');
  await p.waitForSelector('.gopts');
  assert.equal((await p.textContent('#top .who.empty')).trim(), 'Player', 'a side nobody has taken yet is named (dim), not “…”');
  const P = await t.open();
  await P.join(await p.evaluate(() => location.hash.slice(1)));
  await P.p.waitForSelector('#foot .status');
  assert.match(await p.textContent('#banner'), /DIRECTING.*Stages: changes kept/, 'changes kept, unless asked otherwise');
  const goTo = async (id) => {
    await p.click('#overviewBtn');
    await p.waitForSelector('#overview .mapboard');
    await p.click(`.mapboard .node[data-node="${id}"]`);
    await p.click('#mapUse');
    await p.waitForSelector('.gopts');
    await x.until(async () => (await draft()).sceneId === id, { what: 'the story to be there', timeout: 20000 });
  };
  /* kept: the fridge opened here is still open when the story comes back */
  await p.locator(`#stage .ent[data-id="${fridge}"]`).click({ force: true });
  await p.click('#viewRow [data-view=used]');
  await x.done();
  await goTo(N);
  await goTo(H);
  d = await draft();
  assert(d.entities.find((e) => e.id === fridge).used, 'kept: the fridge is still open');
  assert(!(await libScene(H)).entities.find((e) => e.id === fridge).used, 'and the campaign in the library never saw it');
  /* undone: a crate put here is gone when the story comes back (what was kept before stays) */
  await p.click('#keepMode');
  await x.stateWhere((st) => st.settings.keepSets === false, 'changes undone');
  assert.match(await p.textContent('#keepMode'), /changes undone when left/);
  await x.add('crate');
  const crate = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await goTo(N);
  await goTo(H);
  d = await draft();
  assert(!d.entities.some((e) => e.id === crate), 'undone: the crate is gone');
  assert(d.entities.find((e) => e.id === fridge).used, 'the fridge kept before is still open');
  /* Save Scene to Campaign: this scene as it is goes into the library; the other scene, changed in play, does not */
  await p.click('#keepMode');
  await x.stateWhere((st) => st.settings.keepSets === true, 'changes kept again');
  await goTo(N);
  await x.add('barrel');
  const barrel = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await goTo(H);
  await x.add('lantern');
  const lantern = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await p.click('#saveLoadBtn');
  await p.click('#saveScene');
  await p.waitForFunction(() => /is saved in “Two rooms” — in this game, and in your library/.test(document.querySelector('#toast').textContent));
  await p.click('#slClose');
  const hall = await x.until(
    async () => {
      const sc = await libScene(H);
      return sc.entities.some((e) => e.id === lantern) && sc;
    },
    { what: 'the scene in the library', timeout: 20000 },
  );
  assert(hall.entities.find((e) => e.id === fridge).used, 'the scene as it is now: its open fridge too');
  assert(!(await libScene(N)).entities.some((e) => e.id === barrel), 'the other scene changed in play stays in this game');
  assert(
    (await x.state()).scenes.find((e) => e.id === N).scene.entities.some((e) => e.id === barrel),
    '(where it is kept)',
  );
  /* a change in the Campaign Overview while playing — a new room, connected — reaches the library */
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  await p.click(`.mapboard .node[data-node="${N}"]`);
  await p.click('.mapact:has-text("Room next door")');
  const lib3 = await x.until(
    async () => {
      const c = (await x.kept('campaigns')).find((e) => e.id === two.id),
        third = c.scenes.find((e) => e.id !== H && e.id !== N);
      return third && third.scene.exits.some((y) => y.to === N) && c;
    },
    { what: 'the new room in the library', timeout: 20000 },
  );
  const third = lib3.scenes.find((e) => e.id !== H && e.id !== N);
  assert(
    lib3.scenes.find((e) => e.id === N).scene.exits.some((y) => y.to === third.id && y.pair),
    'with both ends of the way to it',
  );
  await p.click('#mapClose');
  assert.equal((await P.state()).camp, undefined, 'the Player is told nothing of it');

  /* ================= a story of one's own: Ctrl+S, and Save Scene to Campaign asking once for both names ================= */
  const ctrlS = async () => {
    await p.evaluate(() => {
      window.__prevented = null;
      if (!window.__seesKeys) window.addEventListener('keydown', (e) => e.key === 's' && (window.__prevented = e.defaultPrevented));
      window.__seesKeys = true;
    });
    await p.keyboard.press('Control+s');
    assert.equal(await p.evaluate(() => window.__prevented), true, 'never the browser’s own “Save page as”');
  };
  await x.start({ type: 'adventure', as: 'both' });
  await x.add('crate');
  await x.done();
  assert.match(await p.textContent('#toast'), /^Wooden crate is on the stage/, 'a note starts as a sentence does');
  await ctrlS(); // Directing: Save / Load opens, where saving is
  await p.waitForSelector('#slTab-stage');
  assert(await p.isHidden('#toast'), 'and the note about the stage does not stay over it');
  await p.click('#saveScene');
  await p.waitForSelector('.askcard #askInput');
  assert.equal(await p.locator('.askcard input').count(), 3, 'one question: the name on the map, the library, the name there');
  await p.fill('#askInput', 'Cellar');
  await p.fill('#askInput3', 'Cold cellar');
  await p.click('#askYes');
  await p.waitForFunction(() =>
    /“Cellar” is a scene of “.+” now — in this game, and in your library/.test(document.querySelector('#toast').textContent),
  );
  const cold = (await x.kept('campaigns')).find((c) => c.name === 'Cold cellar');
  assert(
    cold && cold.scenes.some((sc) => sc.name === 'Cellar' && sc.scene.entities.some((e) => /crate/.test(e.asset))),
    'the library has it when the word says so',
  );
  await p.click('#slClose');
  /* another: Keep it in my library, plainly; an empty map says why no place can be saved */
  await x.start({ type: 'adventure', as: 'both' });
  await p.click('#saveLoadBtn');
  await p.click('#slTab-places');
  assert(await p.isDisabled('#placeSave'));
  assert.match(await p.getAttribute('#placeSave', 'title'), /no scenes yet/);
  await p.click('#slTab-campaigns');
  const had = (await x.kept('campaigns')).length;
  await p.click('#campKeep');
  await p.waitForFunction(() => /is in your library/.test(document.querySelector('#toast').textContent));
  assert.equal((await x.kept('campaigns')).length, had + 1, 'kept in the library');
  await p.waitForSelector('#campKeep', { state: 'detached' });
  await p.click('#slClose');
  /* a test: Ctrl+S says a test changes nothing */
  await x.start({ type: 'adventure', as: 'prep' });
  await p.click('#testStart');
  await p.waitForSelector('#testStop');
  await ctrlS();
  await p.waitForFunction(() => /A test changes nothing/.test(document.querySelector('#toast').textContent));
});
