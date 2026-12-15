// The Player's screen, as the Director makes it (Story settings > The Player's controls): the letters and their size,
// the stage's size and frame, the side of the tools, colours of the Director's own over the whole screen, the
// inventory under another name with names under its tiles, and an action of the Director's own with its own picture —
// which a clickable thing can answer to. All of it is the Player's alone, and outlives a server restart.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-LOOK', 3153, async (t) => {
  const x = await t.open(),
    p = x.p;
  const chest = '#stage .ent:has(img[src*="chest"])';
  const ui = async () => (await x.state()).settings.actionUi;
  const controls = async () => {
    await x.opt('Story settings');
    await p.click('#actionUiOpen');
    await p.waitForSelector('#abPreview');
  };
  const body = (fn) => p.evaluate(fn);

  await x.start({ type: 'adventure', as: 'both' });
  {
    const u = await ui();
    assert.deepEqual(
      [u.font, u.text, u.stage, u.frame, u.side, u.panel, u.skin, u.shape],
      ['pixel', 'm', 'full', 'none', 'right', 'm', false, 'bevel'],
      'a new story looks as it always has',
    );
    assert.deepEqual(u.bag, { title: 'Inventory', max: 24, cols: 4, names: false, hands: true, stats: true, hero: true, btn: true });
  }

  /* ---- the Director's screen ---- */
  await controls();
  await p.click('[data-abstyle="grid"]');
  await x.stateWhere((s) => s.settings.actionUi.style === 'grid');
  assert.equal(await p.locator('[data-abfont]').count(), 8, 'eight kinds of letters');
  await p.click('[data-abfont="typewriter"]');
  await x.stateWhere((s) => s.settings.actionUi.font === 'typewriter', 'the letters');
  assert.equal(await p.getAttribute('#abPreview', 'data-font'), 'typewriter', 'the preview is written in them');
  assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('#abPreview .abar')).fontFamily), /Special Elite/);
  await p.click('[data-abtext="l"]');
  await p.click('[data-abstage="m"]');
  await p.click('[data-abframe="gilt"]');
  await p.click('[data-abside="left"]');
  await p.click('[data-abshape="round"]');
  await x.stateWhere((s) => {
    const u = s.settings.actionUi;
    return u.text === 'l' && u.stage === 'm' && u.frame === 'gilt' && u.side === 'left' && u.shape === 'round';
  }, 'the screen’s choices');
  assert.equal(await p.getAttribute('#abPreview .abar', 'data-shape'), 'round');
  /* colours of the Director's own, over everything */
  await p.click('[data-abtheme="own"]');
  await p.waitForSelector('#abOwnBg');
  await p.evaluate(() => {
    const el = document.querySelector('#abOwnBg');
    el.value = '#102030';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.click('#abSkinToggle');
  await x.stateWhere(
    (s) => s.settings.actionUi.theme === 'own' && s.settings.actionUi.colors.bg === '#102030' && s.settings.actionUi.skin,
    'the colours',
  );
  /* the inventory */
  await p.fill('#abBagTitle', 'Pockets');
  await p.selectOption('#abBagMax', '4');
  await p.click('[data-abcols="5"]');
  await p.click('#abBagNames');
  await p.click('#abBagStats');
  await x.stateWhere((s) => {
    const b = s.settings.actionUi.bag;
    return b.title === 'Pockets' && b.max === 4 && b.cols === 5 && b.names && !b.stats;
  }, 'the inventory’s choices');
  /* an action of the Director's own, with a picture */
  await p.fill('#abOwnWord', 'Sing to');
  await p.click('#abOwnAdd');
  await p.click('[data-abicon="Sing to"]');
  await p.selectOption('[data-abfolder="Sing to"]', 'talk'); // (the chooser stays open: its folder, then its picture)
  await p.click('[data-abpick="harp"]');
  await x.stateWhere((s) => {
    const v = s.settings.actionUi.verbs.find((y) => y.v === 'Sing to');
    return v && v.own && v.icon === 'harp' && v.folder === 'talk';
  }, 'the Director’s own action');
  await p.waitForSelector('#abPreview [data-verb="Sing to"]');
  /* a picture for an action that came with one */
  await p.click('[data-abicon="Look at"]');
  await p.click('[data-abpick="spyglass"]');
  await x.stateWhere((s) => s.settings.actionUi.verbs.find((y) => y.v === 'Look at').icon === 'spyglass', 'another picture');
  await x.shot('look-director');
  assert.equal(await body(() => document.body.classList.contains('pl')), false, 'the Director’s own screen stays as it is');
  await p.click('.gdone');
  await x.done();

  /* ---- a clickable thing answers to the Director's own action ---- */
  await x.add('treasure chest');
  await p.click('.thingbtns button:has-text("clickable")');
  await p.click('#activeToggle');
  await p.fill('#activeName', 'Old chest');
  await p.click('.gchips button:has-text("Sing to"), .chips button:has-text("Sing to")');
  await p.click('#farToggle');
  await x.done();
  await x.done();
  await x.add('brass key');
  await p.click('.thingbtns button:has-text("Give to")');
  await p.waitForSelector('.gopts');
  await x.toPlayer();

  /* ---- the Player's screen ---- */
  await p.waitForSelector('body.pl.abskin[data-theme="own"][data-pl-frame="gilt"][data-pl-side="left"]');
  const seen = await body(() => {
    const cs = (sel) => getComputedStyle(document.querySelector(sel)),
      r = (sel) => document.querySelector(sel).getBoundingClientRect();
    return {
      font: cs('#panel').fontFamily,
      zoom: cs('#right').zoom,
      stage: r('#stage').width / r('#stageWrap').width,
      high: r('#stage').height / r('#stageWrap').height,
      toolsLeft: r('#right').left < r('#left').left,
      bg: cs('body').getPropertyValue('--ab-bg').trim(),
      frame: getComputedStyle(document.querySelector('#stage'), '::after').borderTopWidth,
    };
  });
  assert.match(seen.font, /Special Elite/, 'the letters');
  assert.equal(Number(seen.zoom), 1.15, 'their size');
  assert.ok(
    Math.max(seen.stage, seen.high) < 0.72 && Math.max(seen.stage, seen.high) > 0.66,
    `the stage takes 70% of its room (${seen.stage}, ${seen.high})`,
  );
  assert.ok(seen.toolsLeft, 'the tools are on the left');
  assert.equal(seen.bg, '#102030', 'the Director’s own colour');
  assert.equal(seen.frame, '7px', 'the gilt frame');
  await p.waitForSelector('#actionDock .abar[data-shape="round"][data-theme="own"]');
  assert.equal(await p.textContent('#invBtn'), 'Pockets (1)', 'the inventory by its new name');
  await x.shot('look-player');
  /* the Director's own action, like any other */
  await p.click('#actionDock [data-verb="Sing to"]');
  await p.click(chest);
  assert.match(await p.textContent('.strip.act'), /Sing to Old chest/);
  /* the inventory as the Director set it up */
  await p.click('#invBtn');
  await p.waitForSelector('#invScreen.named');
  assert.equal(await p.textContent('#invScreen .invtitle'), 'Pockets');
  assert.match(await p.textContent('#invScreen .invbar'), /1 \/ 4 carried/);
  assert.equal(await p.locator('#invScreen .invgrid > *').count(), 15, 'five tiles a row, three rows');
  assert.match(await p.textContent('#invScreen .invname'), /key/i, 'a name under the tile');
  assert.equal(await p.locator('#invScreen .invstats').count(), 0, 'no stats');
  assert.equal(await p.locator('#invScreen .invhands').count(), 1, 'the hands are still there');
  await x.shot('look-inventory');
  await p.click('#invExit');

  /* ---- the Director's turn: their screen is their own again ---- */
  await x.toDirector();
  await p.waitForFunction(() => !document.body.classList.contains('pl') && !document.body.style.getPropertyValue('--font'));
  /* the icon style shows the pictures chosen */
  await controls();
  await p.click('[data-abstyle="icons"]');
  await x.stateWhere((s) => s.settings.actionUi.style === 'icons');
  await p.click('[data-abadd="Sing to"], #abStyleVerbs'); // the icon set, the Director's own kept with it
  await p.waitForSelector('#abPreview [data-verb="Sing to"] img[src*="harp"]');
  await p.waitForSelector('#abPreview [data-verb="Look at"] img[src*="spyglass"]');
  await p.click('.gdone');
  await x.done();

  /* ---- kept with the story ---- */
  await t.restart();
  await p.reload();
  await x.stateWhere((s) => !!s.settings, 'the story back');
  const kept = await ui();
  assert.equal(kept.font, 'typewriter');
  assert.equal(kept.bag.title, 'Pockets');
  assert.equal(kept.verbs.find((v) => v.v === 'Sing to').icon, 'harp');
  assert.equal(kept.colors.bg, '#102030');
});
