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
  /* a thumb's size: no touch target under 32 px (the README promises 44 where the row allows) */
  const thin = (pg, sel) =>
    pg.evaluate(
      (s) =>
        [...document.querySelectorAll(s)]
          .filter((e) => e.getClientRects().length)
          .map((e) => [e.id || e.textContent.trim(), ...['width', 'height'].map((k) => Math.round(e.getBoundingClientRect()[k]))])
          .filter(([, w, hh]) => Math.min(w, hh) < 32),
      sel,
    );

  await p.goto(t.base);
  await p.waitForFunction(() => document.body.classList.contains('phone')); // a phone gets the phone layout by itself
  assert(await p.locator('#devicePick [data-dev=phone].on').count());
  await p.tap('#devicePick [data-dev=computer]');
  assert(!(await phone()));
  await p.tap('#devicePick [data-dev=phone]');
  assert.equal(await p.evaluate(() => localStorage.getItem('tf.device')), 'phone');
  await fits('start screen');
  await x.shot('ph-0-home');

  /* a story for two: the names in the top bar keep their letters, the rarer buttons wait under MENU */
  {
    const code = await x.start({ as: 'director', name: 'Dorothea Wilhelmina' }),
      pc = await t.open();
    await pc.join(code, 'Bartholomew');
    await p.waitForFunction(() => document.querySelectorAll('#top .dot.on').length === 2);
    const boxes = await p.evaluate(() =>
      [...document.querySelectorAll('#top .who b, #top button')].map((e) => {
        const r = e.getBoundingClientRect();
        return [e.tagName, Math.round(r.left), Math.round(r.right)];
      }),
    );
    const names = boxes.filter((b) => b[0] === 'B'),
      buttons = boxes.filter((b) => b[0] === 'BUTTON');
    assert(names.length === 2 && names.every(([, l, r]) => r - l >= 30), 'each name keeps a few letters: ' + JSON.stringify(boxes));
    assert(names[1][2] <= buttons[0][1], 'no name runs under a button: ' + JSON.stringify(boxes));
    assert.deepEqual(
      await p.evaluate(() => {
        const me = document.querySelector('#top .who.me');
        return [me.querySelector('b').textContent, me.querySelector('b').scrollWidth <= me.querySelector('b').clientWidth, me.title];
      }),
      ['Dorothea', true, 'Dorothea Wilhelmina — Director'],
      'a phone shows the first name, whole (the whole name is its title)',
    );
    await fits('a story for two');
    await p.tap('#menuBtn');
    for (const id of ['#menuLink', '#fxBtn', '#devBtn', '#exitBtn']) await inView(id);
    await x.shot('ph-0b-menu');
    await p.tap('#exitBtn'); // every role can leave: back to the start screen
    await p.waitForSelector('#home:not([hidden])');
    await pc.p.context().close();
  }

  /* the Player waits on a long title screen: it keeps to the stage, the instructions wait in the panel under it */
  {
    const pc = await t.open(),
      code = await pc.start({ type: 'adventure', as: 'director', name: 'Dee' });
    await pc.p.click('#overviewBtn');
    await pc.p.click('#ovTab-title');
    await pc.p.fill('#infoTitle', 'The Lighthouse Keeper of Saint Wenceslas-on-the-Marsh and Other Long Names');
    assert.equal(await pc.p.textContent('#titleCard .fieldcount.full'), '60 / 60', 'the title field says it is full');
    await pc.p.fill(
      '#infoText',
      'Find the way out before the tide comes in.\nBe kind to the keeper.\nNever open the red door.\nLine four.\nLine five.\nLine six.',
    );
    await pc.stateWhere((s) => /Line six/.test(s.info.text), 'the title screen to be kept');
    await x.join(code, 'Pat');
    await p.waitForSelector('#titleScreen:not([hidden])');
    const out = await p.evaluate(() => {
      const st = document.querySelector('#stageWrap').getBoundingClientRect();
      return [...document.querySelectorAll('#titleScreen > *')]
        .filter((e) => e.getClientRects().length)
        .filter((e) => e.getBoundingClientRect().top < st.top - 1 || e.getBoundingClientRect().bottom > st.bottom + 1)
        .map((e) => e.tagName);
    });
    assert.deepEqual(out, [], 'the title screen keeps to the stage');
    assert.match(await p.textContent('#howto'), /Line six/);
    await fits('a long title screen');
    await x.shot('ph-0c-title');
    await p.tap('#menuBtn');
    await p.tap('#exitBtn');
    await p.waitForSelector('#home:not([hidden])');
    await pc.p.context().close();
  }

  /* the start screen's stories still open: on a phone each row shows its name and its code whole (two stories of one
     kind are told apart by their codes) */
  await p.tap('#continueGame');
  await p.waitForSelector('#savedGames .row[data-code]');
  const open = await p.$$eval('#savedGames .row[data-code]', (rows) =>
    rows.map((r) => {
      const b = r.querySelector('b');
      return [r.dataset.code, b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1, b.querySelector('small').textContent];
    }),
  );
  assert(
    open.length && open.every(([code, whole, said]) => whole && said.includes(code)),
    'each story still open shows whole: ' + JSON.stringify(open),
  );
  await p.tap('#continueGame');
  /* a battle on a phone: "Attack whom?" lists the foes under the commands, past the bottom edge — they are brought into
     sight, with the question above them (also when the column was scrolled already) */
  {
    const pc = await t.open(),
      code = await pc.start({ type: 'adventure', as: 'director', name: 'Dee' });
    await x.join(code, 'Pat');
    for (let i = 0; i < 2; i++) {
      await pc.add('ghoul');
      await pc.done();
    }
    await pc.opt('Battle');
    for (const b of await pc.p.locator('#panel > .grid button').all()) await b.click();
    await pc.p.click('[data-level=veryeasy]');
    await pc.p.click('#battleStart');
    await pc.end();
    await p.waitForSelector('.battlecmds');
    await x.cutDone();
    const whole = (sel) =>
      p.evaluate((s) => {
        const e = document.querySelector(s);
        return !!e && e.getBoundingClientRect().bottom <= Math.min(document.querySelector('#right').getBoundingClientRect().bottom, innerHeight) + 1;
      }, sel);
    await p.waitForFunction(() => document.querySelector('#right').scrollTop > 0); // the box is taller than the room under the stage
    assert(await whole('.battlecmds'), 'the four commands come into sight whole');
    for (let i = 0; i < 2; i++) {
      await p.tap('[data-cmd=attack]');
      await p.waitForSelector('.battlepick');
      const msg = await p.evaluate(
        () => document.querySelector('#battleMsg').getBoundingClientRect().top >= document.querySelector('#right').getBoundingClientRect().top - 1,
      );
      assert.deepEqual(
        { pick: await whole('.battlepick'), msg },
        { pick: true, msg: true },
        'the foes to pick from are in sight, and the question above them',
      );
      if (!i) await x.shot('ph-0d-battle-pick');
      await p.tap('[data-cmd=attack]'); // closes the list again
    }
    await p.tap('#menuBtn');
    await p.tap('#exitBtn');
    await p.waitForSelector('#home:not([hidden])');
    await pc.p.context().close();
  }

  /* a story, one person on both sides */
  await p.tap('#typeAdventure');
  await p.tap('#hotseat');
  await p.waitForSelector('.gopt');
  await fits('director');
  /* setting the stage, the Undo sits beside the turn's button: the menu ends above them, a row of options in sight */
  const go0 = await inView('#foot button.go'),
    undo0 = await inView('#foot .barrow #undoBtn');
  assert(Math.abs(undo0.y - go0.y) < 2 && undo0.x < go0.x, 'the Undo shares the row of the turn’s button');
  assert(
    await p.evaluate(() => {
      const pr = document.querySelector('#panel').getBoundingClientRect();
      return [...document.querySelectorAll('.gopt')].some((o) => {
        const r = o.getBoundingClientRect();
        return r.top >= pr.top && r.bottom <= pr.bottom + 1 && o.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
    }),
    'a row of options in sight, nothing over it',
  );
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
  /* what the hints say while the turn plays: on a touch screen "tap", never "click" */
  await p.evaluate(() => {
    const seen = (window.__hints = new Set()),
      keep = () => {
        for (const el of document.querySelectorAll('#stage .bar, #banner, #panel .card')) if (el.textContent) seen.add(el.textContent);
        for (const el of document.querySelectorAll('#stage .bar')) if (el.textContent) window.__barPx = parseFloat(getComputedStyle(el).fontSize);
      };
    window.__hintsSeen = new MutationObserver(keep);
    window.__hintsSeen.observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await p.tap('#foot button.go');
  await x.side('Player');
  await x.cutDone();
  const hints = await p.evaluate(() => {
    window.__hintsSeen.disconnect();
    return [...window.__hints].join(' | ');
  });
  assert.match(hints, /tap to skip/, 'the film’s bar');
  assert.match(hints, /Watch what happened first — tap the stage to skip ahead/, 'the turn’s line while it plays');
  assert.doesNotMatch(hints, /click/i);
  assert((await p.evaluate(() => window.__barPx)) >= 14, 'the film’s bar is big enough to read on a phone');
  await inView('#foot button.go');
  await fits('player');
  /* the Player's main buttons, two to a row, are all in sight over the turn's button without scrolling */
  {
    const end = await p.locator('#foot .endrow').boundingBox();
    for (const sel of ['#sayInput', '#freeAction', '#actionsBtn', '#invBtn', '#walkBtn']) {
      const b = await p.locator(sel).boundingBox();
      assert(b && b.y >= 0 && b.y + b.height <= end.y + 1, `${sel} is in sight over End turn (${b && b.y + b.height} > ${end.y})`);
    }
  }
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
  const go1 = await inView('#foot button.go');
  for (const sel of ['#previewBtn', '#undoBtn', '#resetStep', '#clearSteps'])
    assert((await inView(`#foot .stepbar ${sel}`)).y < go1.y, `${sel}: the steps' row fits the phone, over the turn's button`);
  assert.deepEqual(await thin(p, '#foot .stepbar button'), [], 'the steps’ row: the step chips and tools are a thumb’s size');
  assert.deepEqual(await outOfReach(p), [], 'no option of the menu is out of reach');
  assert.match(await p.textContent('#top .who.turn'), /Director/, 'the top bar says whose turn it is, in full');
  await p.tap('.gopt:has-text("Someone speaks")');
  await p.waitForSelector('.ghead');
  await x.shot('ph-3b-director');

  /* the character maker: Close on the title's line, every row wraps, every button in reach, the figure in sight */
  for (let i = 0; i < 3 && !(await p.locator('.gopt:has-text("Character maker")').count()); i++) await p.tap('.gback');
  await p.tap('.gopt:has-text("Character maker")');
  await p.waitForSelector('.dollgrid button');
  await fits('character maker');
  const [ttl, cls] = await Promise.all(['#dollmaker > header > b', '#dollClose'].map((s) => p.locator(s).boundingBox()));
  assert(Math.abs(ttl.y + ttl.height / 2 - (cls.y + cls.height / 2)) < 12, 'Close stays on the line of the title');
  for (const sel of ['[data-pose="Stagger"]', '#dollAct0', '#dollAct1', '#dollEdit', '#dollKeep']) {
    await p.locator(sel).scrollIntoViewIfNeeded();
    await inView(sel);
  }
  await p.locator('.dollgrid').scrollIntoViewIfNeeded();
  await inView('#dollmaker .poserstage'); // picking parts, the figure stays in sight above them
  await p.tap('.dollgrid button >> nth=2');
  assert(!(await p.locator('#dollUndo').isDisabled()), 'a part picked can be taken back');
  await x.shot('ph-3c-maker');
  await p.tap('#dollClose'); // a part picked and not kept: asked before it is lost
  await p.tap('#askYes');
  await p.waitForSelector('#dollmaker', { state: 'hidden' });

  /* held sideways: the stage keeps to its column under the banner, and the menu is in reach there too */
  const side = await t.open({ device: 'iPhone 13 landscape' }),
    sp = side.p;
  await side.start({ type: 'adventure', as: 'both' });
  await sleep(500); // (the stage eases to its size as the rows under it come)
  const [ban, stg, col] = await Promise.all(['#banner', '#stage', '#left'].map((s) => sp.locator(s).boundingBox()));
  assert(stg.y >= ban.y + ban.height - 1 && stg.y + stg.height <= col.y + col.height + 1, 'the stage keeps to its column');
  assert.deepEqual(await outOfReach(sp), [], 'sideways, no option is out of reach');
  /* the Player's controls: Classic verbs, placed under the stage */
  await side.opt('Story settings');
  await sp.click('#actionUiOpen');
  await sp.click('[data-abstyle="grid"]');
  await side.stateWhere((st) => st.settings.actionUi.style === 'grid', 'Classic verbs');
  await sp.click('.gdone');
  await side.done();
  /* sideways, the Player's inventory: the hands, what is carried and the buttons side by side, no box on a button */
  await side.add('brass key');
  await sp.click('.thingbtns button:has-text("Give to")');
  await side.end();
  await side.side('Player');
  await side.cutDone();
  await sp.tap('#invBtn');
  await sp.waitForSelector('.invscreen .invgrid .invslot[data-item]');
  assert.deepEqual(
    await sp.evaluate(() => {
      const boxes = [...document.querySelectorAll('.invscreen .invslot, .invscreen .invinfo, .invscreen .invstat, .invscreen h4')],
        over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
      return [...document.querySelectorAll('.invbtns button')]
        .filter(
          (b) => b.getBoundingClientRect().bottom > innerHeight + 1 || boxes.some((x) => over(b.getBoundingClientRect(), x.getBoundingClientRect())),
        )
        .map((b) => b.textContent);
    }),
    [],
    'sideways, the inventory: every button on screen, no box lying on one',
  );
  await sp.tap('.invgrid .invslot[data-item]');
  await sp.tap('#invEquipL');
  await sp.waitForSelector('.invslot.hand[data-hand="l"] .invpic');
  assert.deepEqual(
    await sp.evaluate(() => [...document.querySelectorAll('.invslot.hand small')].map((e) => parseFloat(getComputedStyle(e).fontSize) >= 14)),
    [true, true],
    '“Left hand” and “Right hand” are big enough to read',
  );
  await side.shot('ph-3d-inventory-sideways');
  /* sideways there is no room for a bar under the stage: it goes with the tools, the stage keeps its height; turned
     upright, the bar is under the stage again */
  await sp.tap('#invExit');
  await sp.waitForSelector('#foot .abar.ab-grid');
  assert(await sp.locator('#actionDock').isHidden(), 'sideways, no bar under the stage');
  await sleep(500); // (the stage eases to its new size)
  const tall = (await sp.locator('#stage').boundingBox()).height;
  assert(tall > 200, `sideways, the stage keeps its height (${tall})`);
  await side.shot('ph-3e-bar-sideways');
  /* MENU → Screen filter: all nine fit the low window (three rows of three) */
  await sp.tap('#menuBtn');
  await sp.tap('#fxBtn');
  await sp.waitForSelector('#lookMenu [data-look=vhs]');
  const looks = await sp.evaluate(
    () => [...document.querySelectorAll('#lookMenu button')].filter((b) => b.getBoundingClientRect().bottom > innerHeight).length,
  );
  assert.equal(looks, 0, 'no screen filter is below the bottom of the window');
  await side.shot('ph-1d-filters-sideways');
  await sp.tap('#lookMenu [data-look=vhs]');
  assert(await sp.evaluate(() => document.body.classList.contains('look-vhs')), 'the last one can be picked');
  /* LOG: the picture as high as the window allows, the page's line and every button beside it, on screen (the
     Player's turn already, the Director's turn in the story so far) */
  await sp.tap('#top button[aria-label="Story so far"]');
  await sp.waitForSelector('#story:not([hidden])');
  const offLog = await sp.evaluate(() =>
    ['#storyStage', '#storyCap', '#storyPrev', '#storyPlay', '#storyNext', '#storySave', '#storyClose'].filter((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1;
    }),
  );
  assert.deepEqual(offLog, [], 'the story so far: everything on screen');
  await side.shot('ph-1e-log-sideways');
  await sp.tap('#storyNext');
  await sp.tap('#storyClose');
  await sp.waitForSelector('#story', { state: 'hidden' });
  await sp.setViewportSize({ width: 390, height: 664 });
  await sp.waitForSelector('#actionDock:not([hidden]) .abar.ab-grid');
  assert.equal(await sp.locator('#foot .abar').count(), 0, 'upright, the bar is under the stage again');
  /* the ✕ that takes back what was chosen is a thumb's size too */
  await sp.tap('#actionDock .abverbs button:has-text("Look at")');
  const st3 = await sp.locator('#stage').boundingBox();
  await sp.touchscreen.tap(st3.x + st3.width * 0.15, st3.y + st3.height * 0.5);
  await sp.waitForSelector('#actionDock .abline .abclear');
  assert.deepEqual(await thin(sp, '#actionDock .abline button'), [], 'the action line’s ✕ is a thumb’s size');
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
  assert.deepEqual(await thin(cp, '#prepAdd'), [], 'preparing: the shelf’s “Keep for later” is a thumb’s size');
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
  assert.deepEqual(await thin(cp, '#keepMode'), [], 'directing: the keep switch is a thumb’s size');
  assert.equal(await cp.locator('#banner .turnsay').innerText(), 'Director’s turn', 'both sides: whose turn it is, in short');
  assert(await whole('#banner .turnsay'), 'both sides: not cut in the middle of a word');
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
  /* sideways, the Overview's map keeps off its own bar: "Map (0)" and its button can be seen and pressed */
  await lp.tap('#overviewBtn');
  await lp.waitForSelector('#overview .mapboard');
  const [board, mapbar] = await Promise.all(['#overview .mapboard', '#overview .mapbar'].map((s) => lp.locator(s).boundingBox()));
  const apart = (a, b) => a.x >= b.x + b.width - 1 || a.x + a.width <= b.x + 1 || a.y >= b.y + b.height - 1 || a.y + a.height <= b.y + 1;
  assert(apart(board, mapbar), 'sideways, the map does not lie over its bar');
  assert(board.y + board.height <= lp.viewportSize().height + 1, 'sideways, the whole map shows');
  assert(
    await lp.evaluate(() => {
      const b = document.querySelector('#mapNew'),
        r = b.getBoundingClientRect();
      return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }),
    'sideways, the map’s bar button can be pressed',
  );
  await lp.tap('#mapClose');
  await lp.waitForSelector('#overview', { state: 'hidden' });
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
  await p.tap('#menuBtn'); // the layout switch is under MENU on a phone
  await p.tap('#devBtn');
  assert(!(await phone()), 'the top bar switches layouts');
  assert(await p.locator('#rpgPad').isHidden());
  await p.tap('#devBtn');

  /* held sideways, the castle keeps the height under the hearts: the stick on its left, the buttons on its right */
  const dside = await t.open({ device: 'iPhone 13 landscape' }),
    dp = dside.p;
  await dp.goto(t.base);
  await dp.tap('#typeRpg');
  await dp.tap('#soloPlayer');
  await dp.waitForSelector('#rpgEnter');
  await dp.tap('#rpgEnter');
  await dp.waitForSelector('#rpgPad:not([hidden])');
  const [dcv, dhud, dstick, dbtns] = await Promise.all(['#rpgCanvas', '#rpgHud', '#rpgStick', '#rpgBtns'].map((s) => dp.locator(s).boundingBox()));
  const low = dp.viewportSize().height - (dhud.y + dhud.height);
  assert(dcv.height >= low * 0.9, `sideways, the castle takes the height under the hearts (${Math.round(dcv.height)} of ${Math.round(low)} px)`);
  assert(dstick.x + dstick.width <= dcv.x + 1 && dbtns.x >= dcv.x + dcv.width - 1, 'the stick and the buttons lie beside the castle, not on it');
  for (const b of [dstick, dbtns]) assert(b.y + b.height <= dp.viewportSize().height + 1, 'and on the screen');
  await dside.shot('ph-4b-dungeon-sideways');
  await dp.context().close();
});
