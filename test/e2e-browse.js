// The picture library browser (story/browser.js), in a real browser: every thing on a shelf of its type and in its
// settings, a search, the pictures a thing has, the keyboard, favourites and the things put out lately.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-BROWSE', 3187, async (t) => {
  const x = await t.open(),
    p = x.p;
  await p.setViewportSize({ width: 1440, height: 900 });
  await x.start({ type: 'adventure', as: 'both' });
  const num = async (sel) => Number((await p.locator(sel).first().textContent()).replace(/[^0-9]/g, ''));
  const open = async () => {
    if (!(await p.locator('.gopts').getByText('Browse everything').count())) await x.opt('Add something');
    await x.opt('Browse everything');
    await p.waitForSelector('#libraryBrowser .libcard');
  };
  await open();

  /* every thing is on one shelf of its type: the shelves add up to everything */
  const total = await num('.libcount');
  assert(total > 7500, `the whole library: ${total}`);
  assert.equal(await num('[data-type=all] small'), total, 'Everything holds everything');
  let shelves = 0;
  for (const s of await p.locator('.libtree .libshelf[data-type]:not([data-type=all]) small').allTextContents()) shelves += Number(s);
  assert.equal(shelves, total, 'each thing on exactly one shelf');
  assert.equal((await num('[data-type=misc] small')) < total * 0.01, true, 'few things are "other"');

  /* a shelf: as many pictures as it says */
  await p.click('[data-type=seating]');
  const seats = await num('[data-type=seating] small');
  assert.equal(await num('.libn'), seats, 'the bar counts the shelf');
  assert.match(await p.locator('.libwhere').textContent(), /Seating/);

  /* by place: a setting with its things and its creatures, counted by type */
  await p.click('[data-mode=place]');
  await p.click('[data-place=fogharbour]');
  const harbour = await p.evaluate(async () => {
    const idx = await (await fetch('/px/index.json')).json();
    return idx.categories
      .filter((c) => /^(be-)?fogharbour-?/.test(c.id))
      .flatMap((c) => c.items)
      .filter((i) => !i.gone).length;
  });
  assert(harbour > 120 && harbour < 250, `the Fog harbour keeps its things but not their colour copies: ${harbour}`);
  assert.equal(await num('.libn'), harbour, 'the Fog harbour: its things and its creatures, the colour copies left out');
  const beings = await p.evaluate(async () => {
    const idx = await (await fetch('/px/index.json')).json();
    return idx.categories.find((c) => c.id === 'be-fogharbour').items.filter((i) => !i.gone).length;
  });
  assert.match((await p.locator('.libchips').textContent()) || '', new RegExp(`Creatures ${beings}(?!\\d)`));
  await p.click('.libchips [data-type=seating]');
  assert((await num('.libn')) >= 20, 'its seating');

  /* a colour copy taken out of the library (tools/big/retired.json) is found nowhere, but an old story that has it
   * still shows it: the catalog still knows its picture */
  const copy = await p.evaluate(async () => {
    const R = await (await fetch('/px/index.json')).json();
    const it = R.categories.flatMap((c) => c.items).find((i) => i.gone && i.slug === 'fogharbour-white-harbour-adirondack-chair');
    const cat = await import('/core/catalog.js');
    return (
      it && {
        t: it.t,
        w: cat.pixelInfo('p:' + it.slug).w,
        url: cat.picturesOf('x', 'p:' + it.slug).pics[''].url,
        listed: cat.allItems().some((i) => i.asset === 'p:' + it.slug),
      }
    );
  });
  assert(
    copy && copy.w > 0 && /fogharbour-white-harbour-adirondack-chair\.png$/.test(copy.url),
    'a retired copy is still drawn: ' + JSON.stringify(copy),
  );
  assert(!copy.listed, 'but it is not offered');
  await p.click('[data-mode=type]');
  await p.click('[data-type=all]');
  await p.fill('.libq', copy.t.toLowerCase());
  await p.waitForTimeout(300);
  assert(!(await p.locator('.libcard .libname').allTextContents()).includes(copy.t), `${copy.t} is not found`);
  await p.fill('.libq', '');

  /* the pictures a thing has: side, back */
  await p.click('[data-mode=type]');
  await p.click('[data-type=all]');
  await p.fill('.libq', 'orange vinyl lounge sofa');
  assert.match(await p.locator('.libcard .libname').first().textContent(), /Orange vinyl lounge sofa/);
  await p.click('.libviews [data-view=side]');
  assert.match(await p.locator('.libcard img').first().getAttribute('src'), /\.side\.png$/);
  await p.click('.libviews [data-view=back]');
  const back = p.locator('.libcard img').first();
  assert(
    (await back.getAttribute('src')).endsWith('.back.png') || /mirrored/.test(await back.getAttribute('class')),
    'its back, or its front mirrored',
  );
  await p.click('.libviews [data-view=front]');

  /* the keyboard: down into the pictures, F keeps it, Shift+Enter puts it out and stays, Enter puts it out and closes */
  await p.focus('.libq');
  await p.keyboard.press('ArrowDown');
  assert.match(await p.locator('.libbigname').textContent(), /Orange vinyl lounge sofa/);
  await p.keyboard.press('f');
  assert.equal(await num('[data-shelf=fav] small'), 1, 'a favourite');
  await p.keyboard.press('Shift+Enter');
  await x.until(async () => /on the stage/.test(await p.locator('.libplaced').textContent()), { what: 'put out, still looking' });
  assert(await p.isVisible('#libraryBrowser'), 'still open');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#libraryBrowser', { state: 'detached' });
  const sofas = await p.evaluate(
    () => [...document.querySelectorAll('#stage .ent img')].filter((i) => /orange-vinyl-lounge-sofa\.png/.test(i.getAttribute('src'))).length,
  );
  assert.equal(sofas, 2, 'two sofas on the stage');

  /* opened again: the favourite and the thing put out lately are still there */
  await open();
  assert.equal(await num('[data-shelf=fav] small'), 1);
  await p.click('[data-shelf=recent]');
  assert.equal(await p.locator('.libcard').count(), 1, 'put out lately');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#libraryBrowser', { state: 'detached' });

  /* every picture has pixels of one size; Fine pictures shows the things first drawn finer as they were drawn, and puts
   * them on the stage so */
  await open();
  await p.click('[data-shelf=all], [data-type=all]');
  await p.fill('.libq', 'copper kettle');
  const kettle = p.locator('.libcard img[src*="kettle-copper"]').first();
  await kettle.waitFor();
  assert.match(
    await kettle.getAttribute('src'),
    /(^|\/)px\/kettle-copper\.png$/,
    'even pixels, as all the art: ' + (await kettle.getAttribute('src')),
  );
  await p.click('.libfine');
  await x.until(async () => /px\/hq\/kettle-copper\.png$/.test(await kettle.getAttribute('src')), { what: 'the kettle as it was drawn' });
  assert.match(await kettle.getAttribute('class'), /\bsharp\b/, 'eight times as fine, scaled smoothly');
  await p.focus('.libq');
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#libraryBrowser', { state: 'detached' });
  await p.waitForSelector('#stage .ent img[src$="px/hq/kettle-copper.png"]');
  const kid = await p.evaluate(() => window.__lastAdded);
  await p.locator(`.stage:visible .ent[data-id="${kid}"]`).last().click({ force: true });
  await p.waitForSelector('#fineToggle');
  assert.match(await p.textContent('#fineToggle'), /Fine picture ✓/, 'its Fine picture switch is on');
  await x.done();
  await open();
  await p.click('.libfine'); // (back to even pixels for the next time)
  await p.keyboard.press('Escape');
  await p.waitForSelector('#libraryBrowser', { state: 'detached' });
  assert.deepEqual(t.errors, []);
});
