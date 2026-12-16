// Paper-doll characters and screen filters, in a real browser: make a person, put them on stage, pose them,
// see the pose travel through a turn; the Player dresses and poses their own hero; pick a screen filter.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-DOLLS', 3133, async (t) => {
  const x = await t.open(),
    p = x.p;
  await p.goto(t.base);
  /* the start screen has the same FX button and menu as a story's top bar */
  await p.click('#homeFx');
  assert.equal(await p.locator('#lookMenu button').count(), 9, 'nine screen filters on the start screen');
  await p.click('[data-look=amber]');
  assert(
    await p.evaluate(() => document.body.classList.contains('look-amber') && !document.getElementById('lookMenu')),
    'chosen, and the menu closes',
  );
  await p.click('#homeFx');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#lookMenu').count(), 0, 'Escape closes it');
  await p.click('#homeFx');
  await p.click('[data-look=crt]');
  await x.start({ type: 'adventure', as: 'both' });
  const angle = (sel) => p.evaluate((s) => document.querySelector(s).style.transform, sel);

  /* build on the stage itself: a room in one press, saved for other stories */
  await x.opt('Build this room');
  await p.click('[data-env=horror]'); // rooms are listed by setting
  await p.click('[data-room=horror]');
  assert.equal(await p.locator('#stage .level i').count(), 192, 'walls and floor are laid on the live stage');
  await p.click('.gback');
  await p.click('#saveLoadBtn'); // Save / Load, in the top bar
  await p.click('#slTab-rooms');
  await p.fill('#roomName', 'My crypt');
  await p.click('#roomSave');
  await p.waitForSelector('#roomSaves .myroom'); // kept on the device a moment later
  assert.equal(await p.locator('#roomSaves .myroom').count(), 1);
  await p.click('#slClose');
  /* walls and floor are painted by hand on the stage too: pick a tile, drag */
  await x.opt('Build this room');
  await p.click('#roomPaint');
  await p.click('.grid.tiles[data-set=wall] button >> nth=0');
  const tilesBefore = await p.textContent('#paintCount');
  {
    const b = await p.locator('#stage').boundingBox();
    await p.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.6);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.6, { steps: 6 });
    await p.mouse.up();
  }
  assert.notEqual(await p.textContent('#paintCount'), tilesBefore, 'the tiles under the drag are painted');
  await x.done();
  assert.equal(await p.locator('#wsBuild').count(), 0);

  /* the sprite editor: draw a thing, save it, it stands on the stage and is kept under My drawings */
  await x.opt('Sprite editor');
  await p.click('#drawNew');
  await p.waitForSelector('#spriteCanvas');
  const cvb = await p.locator('#spriteCanvas').boundingBox();
  await p.mouse.move(cvb.x + cvb.width * 0.3, cvb.y + cvb.height * 0.5);
  await p.mouse.down();
  await p.mouse.move(cvb.x + cvb.width * 0.7, cvb.y + cvb.height * 0.5, { steps: 5 });
  await p.mouse.up();
  // what was drawn shows on its tab at once and can be taken back at once: the button, or Ctrl+Z
  assert.equal(await p.isDisabled('#spriteUndo'), false, 'Undo is ready after the first stroke');
  assert.equal(await p.locator('[data-pic=main] img').count(), 1, 'the tab shows the drawing at once');
  const diagonal = () =>
    p.evaluate(() => {
      const cv = document.querySelector('#spriteCanvas'),
        g = cv.getContext('2d'),
        c = cv.width / 16;
      let n = 0;
      for (let i = 0; i < 16; i++) {
        const d = g.getImageData(i * c + c / 2, i * c + c / 2, 1, 1).data;
        if (d[0] + d[1] + d[2] > 300) n++; // the pen starts bone white, bright on the dark squares
      }
      return n;
    });
  await p.mouse.move(cvb.x + cvb.width * 0.03, cvb.y + cvb.height * 0.03);
  await p.mouse.down();
  await p.mouse.move(cvb.x + cvb.width * 0.97, cvb.y + cvb.height * 0.97, { steps: 2 }); // a quick stroke
  await p.mouse.up();
  assert.equal(await diagonal(), 16, 'a quick stroke is one unbroken line');
  await p.keyboard.press('Control+z');
  assert((await diagonal()) < 3, 'Ctrl+Z takes it back');
  // Close (or Escape) asks before a drawing that is not saved is lost
  await p.click('#spriteClose');
  assert.match(await p.textContent('#askCard'), /not saved/);
  await p.click('#askNo');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#askCard');
  await p.keyboard.press('Escape'); // answers the question: no
  await p.waitForSelector('#askCard', { state: 'detached' });
  assert(await p.isVisible('#spriteCanvas'), 'still drawing');
  // its used picture: a second line, on the "used" tab
  await p.click('[data-pic=used]');
  await p.mouse.move(cvb.x + cvb.width * 0.3, cvb.y + cvb.height * 0.2);
  await p.mouse.down();
  await p.mouse.move(cvb.x + cvb.width * 0.7, cvb.y + cvb.height * 0.2, { steps: 5 });
  await p.mouse.up();
  assert.equal((await p.locator('#spriteCat option').count()) > 5, true, 'a new object can be saved into any category');
  await p.fill('#spriteName', 'My line');
  await p.click('#spriteSave');
  await p.waitForSelector('#spriteed', { state: 'hidden' });
  await p.waitForSelector('#stage .ent img[src*="/assets/"]');
  assert.match(JSON.stringify(await x.kept('objects')), /My line.*"used"/s);
  assert.equal(await p.locator('.ownlist .ownrow').count(), 1, 'the object is listed under my objects');
  // on the stage it has a Used state, like a library thing
  const mineId = await p.evaluate(() => window.__lastAdded);
  const before = await p.getAttribute(`#stage .ent[data-id="${mineId}"] img`, 'src');
  await x.pressEnt(mineId); // where the line is drawn: only what is drawn takes the pointer
  await p.click('#viewRow [data-view=used]');
  assert.notEqual(await p.getAttribute(`#stage .ent[data-id="${mineId}"] img`, 'src'), before, 'the used picture is shown');
  await x.done();

  /* the character maker */
  await x.opt('Character maker');
  await p.waitForSelector('.dollgrid button');
  assert((await p.locator('.dollgrid button').count()) >= 190, 'all the heads');
  /* bare skin: a body in small white shorts, in the skin of the head */
  await p.click('#dollBare');
  assert.match(await p.getAttribute('[data-dtab=t] img', 'src'), /doll\/t13[1-7]\.png/, 'a bare chest');
  assert.match(await p.getAttribute('[data-dtab=l] img', 'src'), /doll\/l09[1-7]\.png/, 'bare legs in white shorts');
  /* parts are sorted by the setting they were made for; "Classic" is the first 500 */
  await p.click('[data-dtab=t]');
  assert((await p.locator('#dollTheme option').count()) >= 3);
  await p.selectOption('#dollTheme', 'basic');
  assert.equal(await p.locator('.dollgrid button').count(), 7, 'a bare chest in every skin');
  await p.click('[data-dtab=h]');
  await p.selectOption('#dollTheme', 'classic');
  assert.equal(await p.locator('.dollgrid button').count(), 190, 'the first heads');
  await p.fill('#dollSearch', 'skull');
  assert((await p.locator('.dollgrid button').count()) < 12, 'search narrows the parts');
  await p.click('.dollgrid button >> nth=0');
  for (const [tab, n] of [
    ['t', 130],
    ['a', 90],
    ['l', 90],
  ]) {
    await p.click(`[data-dtab=${tab}]`);
    assert.equal(await p.locator('.dollgrid button').count(), n);
    await p.click('.dollgrid button >> nth=3');
  }
  // mutations: a second head and a third arm
  await p.click('#mutHead');
  await p.click('#mutArm');
  assert.equal(await p.locator('#dollmaker .poserstage .dpart.x').count(), 2);
  const outside = () =>
    p.evaluate(() => {
      const box = document.querySelector('#dollmaker .poserstage').getBoundingClientRect();
      return Math.max(
        ...[...document.querySelectorAll('#dollmaker .poserstage .dpart')].map((d) => {
          const b = d.getBoundingClientRect();
          return Math.max(box.top - b.top, b.bottom - box.bottom, box.left - b.left, b.right - box.right);
        }),
      );
    });
  assert((await outside()) <= 1, 'the figure is shrunk to keep its mutations inside its box');
  // every change can be taken back: Surprise me, then Ctrl+Z (or the Undo button)
  const look = () => p.evaluate(() => [...document.querySelectorAll('#dollmaker .poserstage .dpart img')].map((i) => i.getAttribute('src')).join());
  const mutant = await look();
  await p.click('#dollRandom');
  assert.notEqual(await look(), mutant);
  await p.keyboard.press('Control+z');
  assert.equal(await look(), mutant, 'Ctrl+Z gives the figure back');
  assert(!(await p.isDisabled('#dollUndo')), 'and Undo can go further back');
  // drag the right arm up: it turns about the shoulder
  const arm = await p.locator('#dollmaker .dpart.ar').boundingBox();
  await p.mouse.move(arm.x + arm.width / 2, arm.y + arm.height * 0.8);
  await p.mouse.down();
  await p.mouse.move(arm.x + arm.width + 90, arm.y - 40, { steps: 6 });
  await p.mouse.up();
  const turned = await angle('#dollmaker .dpart.ar');
  assert.match(turned, /rotate\(-1\d\d(\.\d+)?deg\)/, 'dragging turns the arm: ' + turned);
  await p.click('#dollKeep');
  await p.waitForSelector('.castitem');
  await p.waitForSelector('#dollKeep.done'); // (once the device has kept it)
  assert.equal(await p.textContent('#dollKeep'), 'Kept in your cast', 'the button says so (no note over the buttons)');
  assert.match(await p.innerText('.castitem'), /Remove/, 'a kept character says how to take it out of the cast');
  await x.shot('d-1-maker');
  await p.click('#dollAct0');
  await p.waitForSelector('.thingbtns');
  assert.equal(await p.locator('#stage .ent .doll').count(), 1, 'the figure is on stage');
  assert.equal(await angle('#stage .ent .doll .dpart.ar'), turned, 'in the pose it was given');
  // pose it from the Director's menu: under Move / animate
  await p.click('.thingbtns button:has-text("Move / animate")');
  await x.opt('Pose it');
  await p.click('#panel [data-pose="Arms up"]');
  await p.click('#panel [data-feel="scared"]');
  assert.equal(await p.locator('#stage .ent .doll .dpart.h .face').count(), 1, 'the feeling shows on the face');
  await x.done();
  /* nothing made in the character maker is lost without a word: a changed figure is asked about before Close or Escape,
     a character leaves the cast only after a yes, and the shelf shows the cast as soon as the maker closes */
  for (let i = 0; i < 3 && !(await p.locator('.gopt:has-text("Character maker")').count()); i++) await p.click('.gback');
  const tiles = () => p.locator('#prep .preptile').count(),
    shelf0 = await tiles();
  await x.opt('Character maker');
  await p.waitForSelector('.castitem');
  await p.click('#dollClose'); // nothing changed: it closes at once
  await p.waitForSelector('#dollmaker', { state: 'hidden' });
  await x.opt('Character maker');
  await p.click('#dollRandom');
  await p.click('#dollClose');
  await p.waitForSelector('#askCard');
  assert.match(await p.textContent('#askCard'), /not kept yet/, 'a changed figure is asked about');
  await p.keyboard.press('Escape'); // "Go on making it"
  assert(await p.isVisible('#dollmaker'), 'the maker stays open, the figure with it');
  await p.click('#dollKeep');
  await p.waitForSelector('#dollKeep.done');
  await p.keyboard.press('Escape'); // kept: no question
  await p.waitForSelector('#dollmaker', { state: 'hidden' });
  assert.equal(await tiles(), shelf0 + 1, 'the shelf shows the character just kept');
  await x.opt('Character maker');
  await p.click('.castitem .castx >> nth=0');
  await p.waitForSelector('#askCard');
  await p.click('#askNo');
  assert.equal(await p.locator('.castitem').count(), 2, 'not removed without a yes');
  await p.click('.castitem .castx >> nth=0');
  await p.click('#askYes');
  await p.waitForFunction(() => document.querySelectorAll('.castitem').length === 1);
  await p.click('#dollClose');
  await p.waitForSelector('#dollmaker', { state: 'hidden' });
  assert.equal(await tiles(), shelf0, 'and the shelf follows');
  // how the hero looks is the Director's to decide: the character from the cast becomes the Player's hero
  for (let i = 0; i < 3 && !(await p.locator('.gopt:has-text("Character maker")').count()); i++) await p.click('.gback');
  await x.opt('Character maker');
  await p.waitForSelector('.castitem');
  await p.click('.castitem button >> nth=0');
  await p.click('#dollAct1');
  await p.waitForSelector('#stage .ent.hero .doll');
  await p.click('#foot button.go');
  let sc = await x.lastWhere((s) => s.entities.some((e) => e.asset.startsWith('d:') && e.id !== s.heroId));
  const doll = sc.entities.find((e) => e.asset.startsWith('d:') && e.id !== sc.heroId);
  assert.match(doll.asset, /^d:h\d{3}\.t\d{3}\.a\d{3}\.l\d{3}(~[hal]\d{3},-?\d+,-?\d+,-?\d+,[01]){2}$/, 'the mutations are part of who it is');
  assert.deepEqual(doll.pose, [0, 160, -160, 0, 0], 'the server keeps the pose');
  assert.equal(doll.feel, 'scared', 'and the feeling');

  /* the Player strikes a pose — how the hero looks is the Director's to decide */
  await p.waitForFunction(() => /Player/.test(document.querySelector('#banner').textContent));
  await x.cutDone();
  assert.equal(await p.locator('#lookBtn').count(), 0, 'the Player cannot change how the hero looks');
  assert.equal(await p.locator('#foot .dice').count(), 0, 'and rolls only when the Director asks');
  await p.waitForSelector('#stage .ent.hero .doll');
  await p.click('#poseBtn');
  await p.click('#foot [data-pose="Wave"]');
  await p.click('#foot [data-feel="happy"]');
  assert.equal(await angle('#stage .ent.hero .doll .dpart.ar'), 'rotate(-150deg)', 'the stage shows the pose at once');
  await x.shot('d-2-player');
  await p.click('#foot button.go');
  sc = await x.lastWhere((s) => s.felt === 'happy');
  const me = sc.entities.find((e) => e.id === sc.heroId);
  assert.equal(me.asset, doll.asset, 'the hero is the character the Director made');
  assert.equal(me.feel, 'happy');
  assert.equal(sc.felt, 'happy', 'the Director is told what the hero feels');
  assert.deepEqual(me.pose, [8, 6, -150, 0, 0]);

  /* screen filters */
  await x.cutDone();
  assert(await p.evaluate(() => document.body.classList.contains('look-crt')), 'the old monitor is the default');
  await p.click('#fxBtn');
  assert.equal(await p.locator('#lookMenu button').count(), 9);
  await p.click('[data-look=green]');
  assert(
    await p.evaluate(
      () =>
        document.body.classList.contains('look-green') &&
        !document.body.classList.contains('look-crt') &&
        /hue-rotate/.test(getComputedStyle(document.querySelector('#stage .world')).filter),
    ),
  );
  await x.shot('d-3-green');
  await p.reload();
  await p.waitForSelector('#stage .ent');
  assert(await p.evaluate(() => document.body.classList.contains('look-green')), 'the filter is remembered');
  await p.click('#fxBtn');
  await p.click('[data-look=clean]');
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#stage .world')).filter), 'none');
});
