// The Campaign Overview: every tab opens and edits the campaign (the map's start scene, the title, the hero's look,
// settings and what is locked in, a way's sign and its arrival point); the Player is never told how ways pair up or
// where arrivals stand; a story started from the campaign keeps what the campaign locked in.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-OVERVIEW', 3163, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'prep' });

  /* ---- Map: two rooms next door, the START badge, Start here ---- */
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  assert.match(await p.textContent('#overview header'), /CAMPAIGN/);
  let s = await x.state();
  const A = s.scenes[0].id;
  await p.waitForSelector(`.mapboard .node[data-node="${A}"] .startbadge`);
  for (let i = 0; i < 2; i++) {
    if (!(await p.locator(`.mapboard .node.on[data-node="${A}"]`).count())) await p.click(`.mapboard .node[data-node="${A}"]`);
    await p.click('.mapact:has-text("Room next door")');
  }
  s = await x.stateWhere((st) => st.scenes.length === 3, 'two rooms next door');
  const [B, C] = s.scenes.filter((d) => d.id !== A).map((d) => d.id);
  await p.click(`.mapboard .node[data-node="${B}"]`);
  if (!(await p.locator(`.mapboard .node.on[data-node="${B}"]`).count())) await p.click(`.mapboard .node[data-node="${B}"]`);
  await p.click('#mapStart');
  await x.stateWhere((st) => st.camp.start === B, 'the story to begin in B');
  await p.waitForSelector(`.mapboard .node[data-node="${B}"] .startbadge`);
  await p.click(`.mapboard .node[data-node="${A}"]`);
  await p.click('#mapStart');
  await x.stateWhere((st) => st.camp.start === A, 'and in A again');

  /* ---- the name, in the header ---- */
  await p.fill('#ovName', 'The Long Night');
  await p.press('#ovName', 'Enter');
  await x.stateWhere((st) => st.camp.name === 'The Long Night', 'the new name');
  await p.waitForFunction(() => /“The Long Night”/.test(document.querySelector('#banner').textContent));

  /* ---- Title ---- */
  await p.click('#ovTab-title');
  await p.fill('#infoTitle', 'The Long Night');
  await p.fill('#infoText', 'Stay until morning.');
  await x.stateWhere((st) => st.info.title === 'The Long Night' && st.info.text === 'Stay until morning.', 'the title screen');

  /* ---- Hero: a new look from the character maker, which every scene shows ---- */
  await p.click('#ovTab-hero');
  assert.match(await p.textContent('#heroCard'), /Strength\s*10/);
  await p.click('#heroLook');
  await p.waitForSelector('.dollgrid button');
  await p.click('.dollgrid button >> nth=5');
  await p.click('#dollAct0'); // Use this look
  await p.waitForSelector('#heroCard .doll');
  s = await x.stateWhere((st) => /^d:/.test(st.camp.hero.asset), 'the campaign’s hero to be the doll');
  const doll = s.camp.hero.asset;
  assert.equal(s.scene.entities.find((e) => e.id === s.scene.heroId).asset, doll, 'the hero on the stage too');

  /* ---- Settings: limited will, locked in; changes on stages kept ---- */
  await p.click('#ovTab-settings');
  await p.click('#ovSettings [data-pmode=limited]');
  await x.stateWhere((st) => st.rules.player === 'limited', 'limited will');
  await p.click('#lock-player');
  await p.waitForSelector('#lock-player.on');
  await p.check('#keepSets');
  await p.click('#lock-keepSets');
  s = await x.stateWhere((st) => st.camp.locks.player && st.camp.locks.keepSets && st.settings.keepSets, 'the locks and the setting');
  assert.match(await p.textContent('#lock-player'), /Locked in/);

  /* ---- Ways between scenes: A's end of A ⇄ C hidden; A's end of A ⇄ B gets an arrival point, dragged on the stage ---- */
  await p.click('#ovTab-ways');
  assert.equal(await p.locator('.ovway').count(), 2);
  const endIn = (sc, to) => s.scenes.find((d) => d.id === sc).scene.exits.find((e) => e.to === to);
  const toB = endIn(A, B),
    toC = endIn(A, C);
  await p.click(`.ovway[data-way="${toC.id}"] .ovend[data-end="${toC.id}"] button:has-text("Sign shown")`);
  await x.stateWhere((st) => st.scenes.find((d) => d.id === A).scene.exits.find((e) => e.id === toC.id).hidden, 'the sign to be hidden');
  await p.waitForSelector(`.ovend[data-end="${toC.id}"] button:has-text("Sign hidden")`);
  await p.click(`.ovend[data-end="${toB.id}"] button:has-text("Show on stage")`);
  await p.waitForSelector('#exitArrive');
  assert.match(await p.getAttribute('#exitArrive button:has-text("Beside the sign")', 'class'), /\bon\b/);
  const mark = p.locator(`#stage .arrivemark[data-arrive="${toB.id}"]`);
  assert.match(await mark.textContent(), /in from/);
  {
    const m = await mark.boundingBox(),
      st = await p.locator('#stage').boundingBox(),
      [mx, my] = [m.x + m.width / 2, m.y + m.height / 2];
    await p.mouse.move(mx, my);
    await p.mouse.down();
    await p.mouse.move(st.x + st.width * 0.62, st.y + st.height * 0.72, { steps: 8 });
    await p.mouse.up();
  }
  await p.waitForSelector('#exitArrive button.on:has-text("Here")');
  s = await x.stateWhere((st) => {
    const e = st.scenes.find((d) => d.id === A).scene.exits.find((y) => y.id === toB.id);
    return e.arrive && Math.abs(e.arrive.x - 0.62) < 0.03 && Math.abs(e.arrive.y - 0.72) < 0.03;
  }, 'the arrival point, saved in the scene');
  assert(await p.locator(`#stage .arrivemark.set[data-arrive="${toB.id}"]`).count(), 'the mark shows where it was put');
  await x.done();

  /* ---- Close-ups: the list ---- */
  await p.click('#overviewBtn');
  await p.click('#ovTab-closeups');
  await p.waitForSelector('#ovCloseups');
  await p.click('#mapClose');
  await p.waitForSelector('#overview', { state: 'hidden' });
  /* Story settings: the title is in the Overview now */
  await x.opt('Story settings');
  assert.equal(await p.locator('#panel #infoTitle').count(), 0);
  await p.click('#toOverview');
  await p.waitForSelector('#ovTab-title.on');
  await p.click('#mapClose');
  await p.click('#campQuickSave'); // and into the library
  await p.waitForFunction(() => /is saved in “The Long Night”/.test(document.querySelector('#toast').textContent));
  const [lib] = (await x.kept('campaigns')).filter((c) => c.name === 'The Long Night');
  assert(lib && lib.locks.player && lib.hero.asset === doll && lib.start === A, 'the library has it all');

  /* ================= a story started from the campaign, with a Player ================= */
  await p.goto(t.base);
  await p.click('#typeAdventure');
  await p.waitForSelector('#startRow:not([hidden])');
  await p.selectOption('#startWith', lib.id);
  await p.click('#newDirector');
  await p.waitForSelector('.gopts');
  const code = await p.evaluate(() => location.hash.slice(1));
  const P = await t.open();
  await P.join(code);
  await P.p.waitForSelector('#foot .status');
  s = await x.state();
  assert.equal(s.scene.sceneId, A, 'it begins in the start scene');
  assert.deepEqual(s.scene.exits.map((e) => e.id).sort(), [toB.id, toC.id].sort(), 'the Director sees both signs');
  const ps = await P.state();
  assert.deepEqual(
    ps.scene.exits.map((e) => e.id),
    [toB.id],
    'the Player is not told of the hidden sign',
  );
  assert(!('arrive' in ps.scene.exits[0]) && !('pair' in ps.scene.exits[0]), 'nor how ways pair up, nor where arrivals stand');
  assert.equal(ps.camp, undefined, 'nor anything of the campaign as a whole');
  /* what the campaign locked in stays */
  assert.equal(s.rules.player, 'limited');
  await x.opt('Story settings');
  assert(await p.isDisabled('#panel [data-pmode=free]'), 'how the Player plays is greyed');
  assert.match(await p.textContent('#panel'), /Locked by the campaign/);
  const r = await p.evaluate(async (rules) => (await import('/core/net.js')).act('settings', { rules: { ...rules, player: 'free' } }), s.rules);
  assert.deepEqual(r.locked, ['player'], 'the story refuses it');
  assert.equal((await x.state()).rules.player, 'limited');
  await p.click('.gback');
  await p.click('#overviewBtn');
  await p.click('#ovTab-settings');
  assert(await p.isDisabled('#lock-player'), 'locks are set where the campaign is prepared');
  assert(await p.isDisabled('#ovSettings [data-pmode=free]'));
  assert(await p.isChecked('#keepSets'), 'changes on stages kept, as the campaign says');
  assert(await p.isDisabled('#keepSets'));
  await p.click('#mapClose');
});
