// Sharp pictures: the 708 smallest things of the library were drawn at 8 pixels of their file to one pixel of a figure
// (tools/big/sharp). Like all the art they are shown with even pixels, one to a pixel of a figure (px/), and their
// fine pictures are kept (px/hq/): a thing's "Fine picture" switch shows it as drawn, at its true size and scaled
// smoothly; its other pictures (side, used, back) are as sharp; the sprite editor draws on it at that fineness and keeps
// it as large; Tinker together lays it on a sharp table; and the Player sees it the same.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-SHARP', 3158, async (t) => {
  const x = await t.open(),
    p = x.p;
  /** The picture of a thing on the stage: its file, how wide it stands (in a figure's pixels), how it is scaled. */
  const onStage = (id) =>
    p.evaluate(async (id) => {
      const im = document.querySelector(`#stage .ent[data-id="${id}"] img`);
      if (!im.complete) await new Promise((ok) => im.addEventListener('load', ok, { once: true }));
      await new Promise((ok) => setTimeout(ok, 50));
      return {
        src: im.getAttribute('src'),
        sharp: im.classList.contains('sharp'),
        sized: im.classList.contains('sized'),
        w: +im.style.getPropertyValue('--w'),
        file: im.naturalWidth,
        shown: im.getBoundingClientRect().width,
        rendering: getComputedStyle(im).imageRendering,
      };
    }, id);
  /** A thing of the library as px/index.json has it. */
  const lib = (slug) =>
    p.evaluate(async (slug) => {
      const idx = await (await fetch('/px/index.json')).json();
      return idx.categories.flatMap((c) => c.items).find((i) => i.slug === slug) || null;
    }, slug);

  await x.start({ type: 'adventure', as: 'both' });
  const kettle = await lib('kettle-copper');
  assert.equal(kettle.hq, 8, 'the copper kettle is one of the sharp things');
  assert.equal(kettle.res, undefined, 'shown with even pixels, as all the art');

  /* ---- the library list shows it with even pixels ---- */
  await x.opt('Add something');
  await x.opt('Search by name');
  await p.fill('#game input[type=search]', 'copper kettle');
  const thumb = p.locator('.grid button img[src$="px/kettle-copper.png"]').first();
  await thumb.waitFor();
  assert.doesNotMatch(await thumb.getAttribute('class'), /\bsharp\b/, 'crisp, like every picture');
  await p.locator('.grid button:has(img[src$="px/kettle-copper.png"])').first().click();
  const id = await p.evaluate(() => window.__lastAdded);
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');

  /* ---- on the stage: even pixels, one to a pixel of a figure ---- */
  let pic = await onStage(id);
  assert(pic.sized && pic.w === kettle.w, 'as large as the catalog says: ' + JSON.stringify(pic));
  assert.equal(pic.file, kettle.w, 'one pixel of its file to one of a figure');
  assert(!pic.sharp && pic.rendering === 'pixelated', 'crisp: ' + pic.rendering);
  await x.shot('sharp-0-even');

  /* ---- Fine picture: as it was drawn, eight times as fine, scaled smoothly ---- */
  await p.click('#fineToggle');
  await x.until(async () => /px\/hq\/kettle-copper\.png$/.test((await onStage(id)).src), { what: 'the kettle as drawn' });
  pic = await onStage(id);
  assert(pic.sized && pic.w === kettle.w, 'as large as before: ' + JSON.stringify(pic));
  assert.equal(pic.file, kettle.w * 8, 'its file is eight times as fine');
  assert(pic.sharp && pic.rendering === 'auto', 'scaled smoothly: ' + pic.rendering);
  await x.done();
  await x.add('treasure chest');
  const chestId = await p.evaluate(() => window.__lastAdded);
  const chest = await onStage(chestId);
  assert(!chest.sharp && chest.rendering === 'pixelated', 'a plain pixel picture stays crisp');
  const perPixel = chest.shown / chest.w;
  assert(Math.abs(pic.shown / pic.w - perPixel) < 0.5, 'one pixel of a figure is as large on both');
  await x.shot('sharp-1-stage');

  /* ---- its other pictures are as sharp: side, used, and its back ---- */
  await p.locator(`.stage:visible .ent[data-id="${id}"]`).last().click({ force: true });
  await p.waitForSelector('.thingbtns');
  await p.click('#viewRow [data-view=side]');
  await x.until(async () => /kettle-copper\.png$/.test((await onStage(id)).src) === false, { what: 'the kettle seen from the side' });
  pic = await onStage(id);
  assert(
    /\/hq\//.test(pic.src) && pic.sharp && pic.file === kettle.v.side[0] * 8 && pic.w === kettle.v.side[0],
    'the side as sharp: ' + JSON.stringify(pic),
  );
  await p.click('#viewRow [data-view=used]');
  await x.until(async () => /\.side\.used\.png$/.test((await onStage(id)).src), { what: 'the kettle used, from the side' });
  await p.click('#viewRow [data-view=back]');
  await x.until(async () => /\.back\.used\.png$/.test((await onStage(id)).src), { what: 'its back, used' });
  assert.equal(kettle.b, 1, 'a back of its own, made from the sharp front');
  pic = await onStage(id);
  assert(pic.sharp && pic.file === kettle.v.used[0] * 8, 'the back as sharp: ' + JSON.stringify(pic));
  await p.click('#viewRow [data-view=used]');
  await p.click('#viewRow [data-view=drawn]');
  await x.until(async () => /kettle-copper\.png$/.test((await onStage(id)).src), { what: 'the kettle as drawn' });
  for (const v of ['', '.side', '.used', '.side.used', '.back', '.back.used'])
    for (const dir of ['px/', 'px/hq/'])
      assert.equal((await p.request.get(`${t.base}/${dir}kettle-copper${v}.png`)).status(), 200, 'picture ' + dir + v);

  /* ---- Tinker together: a sharp piece makes a sharp table ---- */
  await p.click('.thingbtns button:has-text("Tinker with it")');
  await p.waitForSelector('#tinkerCanvas');
  assert.match(await p.getAttribute('[data-tkres="8"]', 'class'), /\bon\b/, 'the table is as sharp as the piece');
  assert.match(await p.getAttribute('#tinkerTable', 'class'), /\bsharp\b/);
  assert.equal(await p.evaluate(() => document.querySelector('#tinkerCanvas').width), 96 * 8);
  await x.shot('sharp-2-tinker');
  await p.click('#tinkerClose');
  await p.waitForSelector('#tinker', { state: 'hidden' });

  /* ---- the sprite editor draws on it at that fineness, and it stays as large ---- */
  await p.click('.thingbtns button:has-text("Edit drawing")');
  await p.waitForSelector('#spriteCanvas');
  assert.match(await p.textContent('#spriteed header'), /finely drawn: 8 × 8/);
  assert.equal(await p.locator('[data-brush="8"]').count(), 1, 'a brush as large as a pixel of a figure');
  await p.click('[data-brush="8"]');
  const box = await p.locator('#spriteCanvas').boundingBox();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await x.shot('sharp-3-editor');
  await p.click('#spriteSave'); // a campaign sprite
  await p.waitForSelector('#spriteed', { state: 'hidden' });
  await p.waitForFunction((id) => /assets/.test(document.querySelector(`#stage .ent[data-id="${id}"] img`).getAttribute('src')), id);
  pic = await onStage(id);
  assert.equal(pic.file, kettle.w * 8, 'every pixel of it was kept');
  assert.equal(pic.w, kettle.w, 'and it is as large on the stage as it was');
  assert(pic.sharp, 'and still scaled smoothly');
  const st = await x.state();
  assert.deepEqual(
    st.assets.filter((a) => !a.part).map((a) => a.res),
    [8],
    'the story knows how fine it is',
  );

  /* ---- the Player sees it the same ---- */
  await x.done();
  await x.add('transistor radio');
  const radioId = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await x.toPlayer();
  pic = await onStage(id);
  assert(
    pic.sharp && pic.sized && pic.w === kettle.w && pic.file === kettle.w * 8,
    'the Player sees the kettle sharp at its size: ' + JSON.stringify(pic),
  );
  const radio = await lib('transistor-radio-1960s');
  pic = await onStage(radioId);
  assert(!pic.sharp && pic.sized && pic.w === radio.w && pic.file === radio.w, 'and the radio with even pixels: ' + JSON.stringify(pic));
  await x.shot('sharp-4-player');
});
