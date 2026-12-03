// Phone mode on an emulated iPhone: chosen automatically, switchable, nothing hangs off the screen, touch controls work.
const assert = require('assert');
const { suite, sleep } = require('./lib');

suite('E2E-PHONE', 3132, async (t) => {
  const x = await t.open({ device: 'iPhone 13' }),
    p = x.p;
  const phone = () => p.evaluate(() => document.body.classList.contains('phone'));
  const fits = async (what) =>
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${what}: nothing sticks out sideways`);
  const inView = async (sel) => {
    const b = await p.locator(sel).boundingBox(),
      v = p.viewportSize();
    assert(b && b.y >= 0 && b.y + b.height <= v.height + 1 && b.x >= 0 && b.x + b.width <= v.width + 1, `${sel} is on screen`);
    return b;
  };
  const typing = (on) => p.waitForFunction((o) => document.body.classList.contains('typing') === o, on);

  await p.goto(t.base);
  await p.waitForFunction(() => document.body.classList.contains('phone')); // a phone gets the phone layout by itself
  assert(await p.locator('#devicePick [data-dev=phone].on').count());
  await p.tap('#devicePick [data-dev=computer]');
  assert(!(await phone()));
  await p.tap('#devicePick [data-dev=phone]');
  assert.equal(await p.evaluate(() => localStorage.getItem('tf.device')), 'phone');
  await fits('start screen');
  await x.shot('ph-0-home');

  /* a story, one person on both sides */
  await p.tap('#typeAdventure');
  await p.tap('#hotseat');
  await p.waitForSelector('.gopt');
  await fits('director');
  await inView('#foot button.go');
  const stage = await p.locator('#stage').boundingBox();
  assert(Math.abs(stage.width - p.viewportSize().width) < 2, 'the stage is as wide as the phone');
  for (const sel of ['#top button >> nth=0', '.gopt >> nth=0', '#foot button.go']) {
    const b = await p.locator(sel).boundingBox();
    assert(b.height >= 40, `${sel} is big enough for a thumb (${b.height})`);
  }
  await p.tap('.gopt:has-text("Add something")');
  await p.tap('.gopt:has-text("Search by name")');
  await p.fill('input[type=search]', 'mage');
  await typing(true); // typing makes room for the keyboard
  await p.waitForFunction((w) => document.querySelector('#stage').getBoundingClientRect().width < w * 0.6, stage.width);
  await p.tap('.grid button');
  await p.locator('input[type=search]').blur();
  await typing(false);
  await p.waitForFunction((w) => Math.abs(document.querySelector('#stage').getBoundingClientRect().width - w) < 2, stage.width); // the stage grows back
  await p.locator(`#stage .ent[data-id="${await p.evaluate(() => window.__lastAdded)}"]`).tap({ force: true }); // pressing it on the stage opens its settings
  await p.waitForSelector('.thingbtns');
  assert.equal(await p.locator('#stage .ent').count(), 2);
  await x.shot('ph-1-director');
  await p.tap('.gdone');
  await inView('#foot button.go');
  /* building a room on a phone: on the stage itself, the tools under it */
  await p.tap('.gopt:has-text("Build this room")');
  await p.tap('[data-env=horror]');
  await p.tap('[data-room=horror]');
  await fits('build this room');
  await p.tap('#roomPaint');
  await fits('paint tiles');
  await x.shot('ph-2-build');
  await p.tap('.gdone');
  await p.tap('#foot button.go');
  await x.side('Player');
  await x.cutDone();
  await inView('#foot button.go');
  await fits('player');
  await p.tap('#walkBtn');
  const st2 = await p.locator('#stage').boundingBox();
  await p.touchscreen.tap(st2.x + st2.width * 0.8, st2.y + st2.height * 0.8);
  await p.waitForFunction(() => /back/.test(document.querySelector('#walkBtn').textContent));
  await x.shot('ph-3-player');

  /* the Director's turn: every option can be brought under the thumb, the steps and the turn's button stay in reach */
  const outOfReach = (pg) =>
    pg.evaluate(() =>
      [...document.querySelectorAll('.gopt')]
        .filter((o) => {
          o.scrollIntoView({ block: 'center' });
          const r = o.getBoundingClientRect(),
            at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !at || !o.contains(at);
        })
        .map((o) => o.textContent),
    );
  await p.tap('#foot button.go');
  await x.side('Director');
  await x.cutDone();
  await inView('#nextStep');
  await inView('#foot button.go');
  assert.deepEqual(await outOfReach(p), [], 'no option of the menu is out of reach');
  assert.match(await p.textContent('#top .who.turn'), /Director/, 'the top bar says whose turn it is, in full');
  await p.tap('.gopt:has-text("Someone speaks")');
  await p.waitForSelector('.ghead');
  await x.shot('ph-3b-director');

  /* held sideways: the stage keeps to its column under the banner, and the menu is in reach there too */
  const side = await t.open({ device: 'iPhone 13 landscape' }),
    sp = side.p;
  await side.start({ type: 'adventure', as: 'both' });
  await sleep(500); // (the stage eases to its size as the rows under it come)
  const [ban, stg, col] = await Promise.all(['#banner', '#stage', '#left'].map((s) => sp.locator(s).boundingBox()));
  assert(stg.y >= ban.y + ban.height - 1 && stg.y + stg.height <= col.y + col.height + 1, 'the stage keeps to its column');
  assert.deepEqual(await outOfReach(sp), [], 'sideways, no option is out of reach');
  await sp.context().close();

  /* a campaign on a phone: each banner names its mode and says what it says whole; the Overview's map fits the phone */
  const cx = await t.open({ device: 'iPhone 13' }),
    cp = cx.p;
  const whole = (sel) =>
    cp.evaluate(
      (s) => [...document.querySelectorAll(s)].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1),
      sel,
    );
  const sticksOut = (sel) =>
    cp.evaluate(
      (s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.textContent),
      sel,
    );
  await cx.start({ type: 'adventure', as: 'prep' });
  await cp.evaluate(async () => (await import('/core/net.js')).act('campaignMeta', { name: 'The lighthouse keeper' }));
  await cp.waitForFunction(() => /The lighthouse keeper/.test(document.querySelector('#banner .campname').textContent));
  assert(await whole('#banner .campname'), 'preparing: the campaign and its scene are not cut');
  assert.deepEqual(await sticksOut('#banner *'), [], 'preparing: the banner fits');
  await cp.tap('#testStart');
  await cp.waitForSelector('#testStop');
  assert.match(await cp.textContent('#banner .testsay'), /turn — nothing kept$/, 'testing: a short word on a phone');
  assert((await cp.locator('#banner').boundingBox()).height < 100, 'testing: the banner is two rows at most');
  await cp.tap('#testStop');
  await cp.waitForSelector('#testStart');
  await cx.add('crate');
  await cx.done();
  await cp.tap('#overviewBtn');
  await cp.waitForSelector('#overview .mapboard');
  assert.deepEqual(await sticksOut('#overview button:not(.ovtabs button)'), [], 'the Overview: no button is cut at the edge');
  assert(await whole('#ovName'), 'the Overview: the campaign’s name shows whole');
  assert.match(await cp.textContent('.mapdoc'), /1 thing ·/, 'the map shows the stage as it is now');
  assert(
    await cp.evaluate(() => {
      const pic = document.querySelector('.mapdoc .stage.ovthumb'),
        tile = pic && pic.querySelector('.level i');
      return !!tile && tile.getBoundingClientRect().width < pic.getBoundingClientRect().width / 4;
    }),
    'a scene’s row shows its place, drawn small (not a black box)',
  );
  await cx.shot('ph-5-overview');
  await cp.tap('#mapClose');
  await cx.start({ type: 'adventure', as: 'both' });
  await cp.waitForSelector('#banner.directing');
  assert.equal(await cp.textContent('#banner .modes button.on'), 'DIRECTING', 'directing: the banner names the mode');
  assert(await cp.locator('#banner .modes button.on').isVisible());
  assert.deepEqual(await sticksOut('#banner .modes, #banner .keepmode'), [], 'directing: the mode and the keep switch fit');
  await cx.shot('ph-6-directing');
  await cp.context().close();

  /* held sideways, preparing and testing keep the banner to one row (the stage needs the height), the name whole */
  const lx = await t.open({ device: 'iPhone 13 landscape' }),
    lp = lx.p;
  const oneRow = () =>
    lp.evaluate(() => {
      const kids = [...document.querySelector('#banner').children].filter((e) => e.getClientRects().length),
        bottom = Math.min(...kids.map((e) => e.getBoundingClientRect().bottom));
      return kids.every((e) => e.getBoundingClientRect().top < bottom);
    });
  await lx.start({ type: 'adventure', as: 'prep' });
  await lp.evaluate(async () => (await import('/core/net.js')).act('campaignMeta', { name: 'The lighthouse keeper’s daughter' }));
  await lp.waitForFunction(() => /daughter/.test(document.querySelector('#banner .campname').textContent));
  assert(await oneRow(), 'sideways, preparing: the banner is one row');
  assert(
    await lp.evaluate(() => {
      const e = document.querySelector('#banner .campname');
      return e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1;
    }),
    'sideways, preparing: the campaign and its scene are not cut',
  );
  await lp.tap('#testStart');
  await lp.waitForSelector('#testStop');
  assert(await oneRow(), 'sideways, testing: End test stays beside the turn');
  await lp.context().close();

  /* dungeon mode: a thumb pad and three buttons */
  await p.goto(t.base);
  await p.waitForSelector('#typeRpg');
  await p.tap('#typeRpg');
  await p.tap('#soloPlayer');
  await p.waitForSelector('#rpgEnter');
  await p.tap('#rpgEnter');
  await p.waitForSelector('#rpgPad:not([hidden])');
  await fits('dungeon');
  await inView('#rpgStick');
  await inView('#padSword');
  assert.equal(await p.locator('#rpgBtns button img.px').count(), 3, 'the pad buttons show their pictures');
  const cv = await p.locator('#rpgCanvas').boundingBox();
  assert(Math.abs(cv.width - p.viewportSize().width) < 2);
  const s0 = await x.rpg('st.stats.steps');
  const pad = await p.locator('#rpgStick').boundingBox(),
    mid = [pad.x + pad.width / 2, pad.y + pad.height / 2];
  for (const [dx, dy] of [
    [0.4, 0],
    [0, 0.4],
    [-0.4, 0],
    [0, -0.4],
  ]) {
    // a thumb on the pad, held a moment in one direction
    await p.mouse.move(...mid);
    await p.mouse.down();
    await p.mouse.move(mid[0] + pad.width * dx, mid[1] + pad.height * dy, { steps: 3 });
    await sleep(350);
    await p.mouse.up();
    await sleep(60);
  }
  assert((await x.rpg('st.stats.steps')) > s0, 'the thumb pad walks the hero');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#rpgStick')].map((e) => e.dataset.dir)), [''], 'letting go stops the hero');
  const atk = await x.rpg('st.hero.atk');
  await p.tap('#padSword');
  await p.waitForFunction((a) => window.rpgDebug.st.hero.atk > a, atk); // the sword button swings
  await x.shot('ph-4-dungeon');
  await p.tap('#devBtn');
  assert(!(await phone()), 'the top bar switches layouts');
  assert(await p.locator('#rpgPad').isHidden());
  await p.tap('#devBtn');
});
