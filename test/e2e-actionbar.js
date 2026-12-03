// The Player's action bar in an adventure: the Director chooses a style (Story settings > The Player's controls),
// renames an action; the Player acts through the classic verbs (sentence line, keys, an item used on a thing), the
// verb coin, the icon bar, typed commands and the context menu — the same actions as ever. The setting outlives a server restart.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-ACTIONBAR', 3152, async (t) => {
  const x = await t.open(),
    p = x.p;
  const chest = '#stage .ent:has(img[src*="chest"])';
  const act = () => p.textContent('.strip.act');
  const line = () => p.textContent('#actionDock .abline');
  const ui = async () => (await x.state()).settings.actionUi;
  /** Story settings > The Player's controls. */
  const controls = async () => {
    await x.opt('Story settings');
    await p.click('#actionUiOpen');
    await p.waitForSelector('#abPreview');
  };
  const style = async (id) => {
    await controls();
    await p.click(`[data-abstyle="${id}"]`);
    await x.stateWhere((s) => s.settings.actionUi.style === id, `the style ${id} to reach the server`);
    await p.click('.gdone'); // back to Story settings
    await x.done();
  };

  await x.start({ type: 'adventure', as: 'both' });
  assert.equal((await ui()).style, 'minimal', 'a new story has the controls it always had');
  await x.add('treasure chest');
  await p.click('.thingbtns button:has-text("clickable")');
  await p.click('#activeToggle');
  await p.fill('#activeName', 'Old chest');
  await p.click('#farToggle'); // it answers from anywhere: the hero need not walk to it
  await x.done();
  await x.done();
  await x.add('brass key');
  await p.click('.thingbtns button:has-text("Give to")');
  await p.waitForSelector('.gopts');

  /* ---- the Director's screen: ten styles, a live preview, the actions renamed ---- */
  await controls();
  assert.equal(await p.locator('[data-abstyle]').count(), 10, 'ten styles to choose from');
  await p.click('[data-abstyle="grid"]');
  await x.stateWhere((s) => s.settings.actionUi.style === 'grid' && s.settings.actionUi.place === 'below');
  await p.waitForSelector('#abPreview .abar.ab-grid');
  await p.click('#abStyleVerbs'); // the classic nine
  await x.stateWhere((s) => s.settings.actionUi.verbs.length === 9, 'the classic verbs');
  await p.fill('[data-abverb="Pick up"] input', 'Take');
  await x.stateWhere((s) => s.settings.actionUi.verbs.find((v) => v.v === 'Pick up').name === 'Take', 'the new name');
  assert.equal(await p.textContent('#abPreview [data-verb="Pick up"]'), 'Take', 'the preview follows the new name');
  /* the preview plays: an action, then the chest */
  await x.shot('director-controls');
  if (t.shots) await p.locator('#abPreviewCard').screenshot({ path: t.shots + '/preview.png' });
  await p.click('#abPreview [data-verb="Open"]');
  await p.click('#abPreview [data-thing="chest"]');
  assert.match(await p.textContent('#abPreview .abline'), /Open Old chest/);
  await p.click('[data-abtheme="amber"]');
  await x.stateWhere((s) => s.settings.actionUi.theme === 'amber');
  await p.click('.gdone');
  await x.done();
  await x.toPlayer();

  /* ---- the classic verb grid ---- */
  await p.waitForSelector('#actionDock:not([hidden]) .abar.ab-grid[data-theme="amber"]');
  assert.equal(await p.locator('#actionsBtn').count(), 0, 'the Actions button is the Minimal style’s');
  assert.equal(await p.locator('#actionDock [data-verb]').count(), 9, 'the verbs offered');
  assert.equal(await p.textContent('#actionDock [data-verb="Pick up"]'), 'Take', 'renamed for the Player');
  await p.click('#actionDock [data-verb="Look at"]');
  assert.match(await line(), /^Look at …/, 'the sentence line says what will happen');
  {
    const b = await p.locator(chest).boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.waitForFunction(() => /Look at Old chest/.test(document.querySelector('#actionDock .abline').textContent));
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  }
  assert.match(await act(), /Look at Old chest/, 'the action is the turn’s, as from any bar');
  await p.waitForSelector('#actionDock .abline.done');
  assert.match(await line(), /Look at Old chest/, 'and the line confirms it');
  await p.click('#actionDock .abclear');
  await p.waitForFunction(() => !document.querySelector('#actionDock .abline.done'));
  /* a key picks a verb: the underlined letter */
  await p.keyboard.press('o');
  await p.waitForSelector('#actionDock [data-verb="Open"].on');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#actionDock [data-verb="Open"]:not(.on)');
  /* an item from the bar, used on the chest */
  await p.click('#actionDock [data-verb="Use"]');
  await p.click('#actionDock .abslot[data-item]');
  assert.match(await line(), /^Use .+ on …/);
  await p.click(chest);
  await p.waitForFunction(() => /^> ?Use .+ on Old chest|^Use .+ on Old chest/.test(document.querySelector('#actionDock .abline').textContent));
  await x.toDirector();
  {
    const sc = await x.last();
    assert(sc.use && sc.target, 'the item was used on the chest');
    assert.equal(sc.entities.find((e) => e.id === sc.target).name, 'Old chest');
  }

  /* ---- the verb coin ---- */
  await style('coin');
  await x.toPlayer();
  await p.click(chest);
  await p.waitForSelector('#verbs.verbcoin .coinbtn');
  assert.equal(await p.locator('#verbs.verbcoin .coinbtn').count(), 3, 'a clickable thing: its own actions on the coin');
  /* a click that did not start on the coin (a phone's click after the tap that opened it, under the finger) chooses nothing */
  await p.evaluate(() =>
    document
      .querySelector('#verbs.verbcoin [data-verb="Open"]')
      .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })),
  );
  assert.equal(await p.locator('#verbs.verbcoin').count(), 1, 'the coin stays');
  await p.click('#verbs.verbcoin [data-verb="Open"]');
  assert.equal(await p.locator('#verbs').count(), 0, 'the coin closes');
  assert.match(await act(), /Open Old chest/);
  await x.toDirector();
  assert.equal((await x.last()).point.verb, 'Open');

  /* ---- the icon bar ---- */
  await style('icons');
  await x.toPlayer();
  await p.waitForSelector('#actionDock .abar.ab-icons');
  await p.click('#actionDock .abicons [data-verb="Look at"]');
  const before = await p.getAttribute('#actionDock .abicons .on', 'data-verb');
  {
    const st = await p.locator('#stage').boundingBox();
    await p.mouse.click(st.x + st.width * 0.5, st.y + st.height * 0.6, { button: 'right' }); // a right click: the next picture
  }
  assert.notEqual(await p.getAttribute('#actionDock .abicons .on', 'data-verb'), before, 'a right click turns to the next action');
  await p.click('#actionDock .abicons [data-verb="Look at"]');
  await p.click(chest);
  assert.match(await act(), /Look at Old chest/);
  await x.toDirector();

  /* ---- typed commands ---- */
  await style('parser');
  await x.toPlayer();
  /* words it does not know, entered again, are the turn's Free Action: one person on both sides decides on its own
     Director's turn (as the dialogue box says it) */
  await p.fill('#abParse', 'click my heels');
  await p.press('#abParse', 'Enter');
  await p.press('#abParse', 'Enter');
  assert.match(await p.textContent('#toast'), /Your Free Action: “click my heels” — you decide where it leads on your Director’s turn/);
  await p.fill('#abParse', 'open the chest');
  await p.press('#abParse', 'Enter');
  assert.match(await act(), /Open Old chest/, 'a typed command is an action like any other');

  await x.toDirector();

  /* ---- context only: a click shows what can be done, a right click looks ---- */
  await style('context');
  await x.toPlayer();
  {
    const b = await p.locator(chest).boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' });
  }
  assert.match(await act(), /Look at Old chest/, 'a right click looks');
  await p.click(chest);
  await p.waitForSelector('#verbs.ctxmenu');
  await p.evaluate(() =>
    document
      .querySelector('#verbs.ctxmenu [data-verb="Open"]')
      .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })),
  );
  assert.equal(await p.locator('#verbs.ctxmenu').count(), 1, 'nor does the context menu choose for a click that did not start on it');
  await p.click('#verbs.ctxmenu button:has-text("Open")');
  assert.match(await act(), /Open Old chest/);

  /* ---- kept with the story ---- */
  await t.restart();
  await p.reload();
  await p.waitForSelector('#actionDock .abar.ab-context');
  const kept = await ui();
  assert.equal(kept.style, 'context');
  assert.equal(kept.verbs.find((v) => v.v === 'Pick up').name, 'Take');
});
