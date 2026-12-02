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
  // saved under a name
  await p.click('#campOpen');
  await p.fill('#campAsName', 'Idol hunt');
  await p.click('#campSaveAs');
  await p.waitForFunction(() => /Idol hunt/.test(document.querySelector('#banner').textContent));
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
  await p.click('#typeFree');
  await p.waitForSelector('#startRow:not([hidden])');
  await p.selectOption('#startWith', kept.id);
  assert.match(await p.getAttribute('#typeAdventure', 'class'), /\bon\b/, 'the kind of story follows the campaign');
  assert.match(await p.textContent('#startNote'), /Idol hunt/);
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
  await p.click('#campOpen');
  await p.click('#campList .myroom:has-text("Idol hunt") button.grow');
  await p.waitForFunction(() => /Idol hunt/.test(document.querySelector('#banner').textContent));
  s = await same('loaded while preparing');
  const pictures = s.assets.length;

  /* ---- (3) Save right after loading keeps the hero in the library ---- */
  await p.click('#campQuickSave');
  await x.until(async () => (await x.kept('campaigns'))[0].at > kept.at, { what: 'the campaign to be saved again' });
  const again = (await x.kept('campaigns')).find((c) => c.id === kept.id);
  assert.equal(again.hero.asset, hero, 'still the hero from the character maker');
  assert.equal(again.hero.sheet.attrs.str, 13);
  assert.equal((await x.kept('campaigns')).length, 1);
  /* loading it again adds no copies of its pictures */
  await p.click('#campList .myroom:has-text("Idol hunt") button.grow');
  await x.stateWhere((st) => st.camp.id === kept.id && st.scene.sheet.attrs.str === 13, 'loaded again');
  assert.equal((await x.state()).assets.length, pictures, 'the same pictures, not new copies');

  /* ---- a story preparing it, straight from the start screen ---- */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.click('#prepChoose .myroom:has-text("Idol hunt") button:has-text("Prepare")');
  await p.waitForSelector('.gopts');
  s = await same('prepared from the start screen');
  assert.equal(s.mode, 'prep');
  assert.match(await p.textContent('#banner'), /Preparing the campaign “Idol hunt”/, 'and goes on with it');
});
