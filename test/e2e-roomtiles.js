// Rooms built from one's own drawings, in a real browser: a library tile altered in the sprite editor is offered
// among the tiles when painting walls and floor, and picking it sends the drawing into the story, so the Player sees
// the room as the Director painted it; and a room kept on this device comes back from the "Preset rooms" list.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-ROOMTILES', 3189, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  /* one of my drawings: the grass tile, altered (a mossy green square), kept on this device */
  await p.evaluate(async () => {
    const { OWN, keepOwn } = await import('/core/catalog.js');
    const cv = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }),
      g = cv.getContext('2d');
    g.fillStyle = '#3d5a2a';
    g.fillRect(0, 0, 16, 16);
    g.fillStyle = '#6b8f3a';
    for (let i = 0; i < 16; i += 4) g.fillRect(i, (i * 3) % 16, 2, 2);
    OWN.set('mossy1', { id: 'mossy1', name: 'Mossy grass', slug: 'tile-grass', base: 'front', pics: { '': cv.toDataURL() }, in: {} });
    keepOwn();
  });
  await x.opt('Build this room');
  await p.click('#roomPaint');
  await p.click('[data-tcat="px-tiles"], [data-tcat="tiles"]');
  const mine = p.locator('.grid.tiles[data-set=floor] button:has(img[src^="data:"])');
  assert.equal(await mine.count(), 1, 'my altered grass is among the floor tiles, in place of the grass');
  assert.equal(await p.locator('.grid.tiles[data-set=floor] button:has(img[src$="px/tile-grass.png"])').count(), 0);
  await mine.click();
  await p.waitForSelector('.grid.tiles[data-set=floor] button.on:has(img[src^="data:"])');
  let s = await x.state();
  const sent = s.assets.filter((a) => !a.of).map((a) => a.id);
  assert.equal(sent.length, 1, 'picking it sent the drawing into the story: ' + JSON.stringify(s.assets));
  await p.click('#paintFill');
  assert.match(await p.textContent('#paintCount'), /192 floor · 0 wall/);
  await x.done();
  await x.end();
  await x.side('Player');
  await x.cutDone();
  s = await x.state();
  const used = [...new Set(s.scene.level.cells)].map((ch) => s.scene.level.pal[parseInt(ch, 36) - 1]);
  assert.deepEqual(
    used.map((t) => [t.a, t.k]),
    [['c:' + sent[0], 'f']],
    'the room is painted with the copy in the story, not with a picture only the Director has: ' + JSON.stringify(s.scene.level),
  );
  const bg = await p.evaluate(() => document.querySelector('#stage .level i').style.backgroundImage);
  assert(bg.includes(sent[0]) && !/own:|px\/tile-grass/.test(bg), 'the Player sees my grass: ' + bg);
  const ok = await p.evaluate(
    (url) =>
      new Promise((res) => {
        const im = new Image();
        im.onload = () => res(im.naturalWidth > 0);
        im.onerror = () => res(false);
        im.src = url;
      }),
    bg.replace(/^url\("?|"?\)$/g, ''),
  );
  assert(ok, 'and the picture loads');
  await x.shot('roomtiles-1-player');

  /* a room kept on this device comes back from the list of preset rooms, whole */
  await x.toDirector();
  await p.evaluate(async () => {
    const { kept } = await import('/core/kept.js');
    const { app } = await import('/core/state.js');
    const scene = JSON.parse(JSON.stringify(app.S.scene));
    scene.level.cells = scene.level.cells.slice(0, 96) + '0'.repeat(96); // the top half only
    await kept.rooms.add({ id: 'half', name: 'Half room', scene, at: Date.now(), pics: [] });
  });
  await x.opt('Build this room');
  await p.click('#roomPaint');
  assert.match(await p.textContent('#paintCount'), /192 floor/);
  await p.selectOption('#paintPresets', 'half');
  await p.waitForFunction(() => /96 floor/.test(document.querySelector('#paintCount').textContent));
  await x.done();
  await x.opt('Build this room');
  assert.equal(await p.locator('#roomPresets option').count(), 2, 'offered on the room screen too');

  /* the rooms of ordinary modern homes: a wall and a floor drawn to go together, and the wall's lower part (a
   * skirting board, panelling, border tiles) along the floor */
  await p.click('[data-env=modernhome]');
  assert.equal(await p.locator('.roomlist [data-room^="home-"]').count(), 20, 'twenty modern home rooms');
  await p.click('[data-room=home-kitchen]');
  await p.waitForSelector('[data-room=home-kitchen].on');
  await p.click('#roomPaint');
  await p.click('[data-tcat$="home-tiles"]');
  assert.equal(await p.locator('.grid.tiles[data-set=wall] button').count(), 40, 'twenty walls and their lower parts');
  assert.equal(await p.locator('.grid.tiles[data-set=floor] button').count(), 20, 'twenty floors');
  await x.done();
  await x.toPlayer(); // what the Director built reaches the story when the turn ends
  s = await x.state();
  const lv = s.scene.level,
    at = (x, y) => (lv.pal[parseInt(lv.cells[y * 16 + x], 36) - 1] || {}).a;
  assert.equal(at(1, 4), 'p:home-kitchen-floor', 'the floor: ' + JSON.stringify(lv));
  assert.equal(at(1, 3), 'p:home-kitchen-wall-low', 'the lower wall along the floor');
  assert.equal(at(1, 2), 'p:home-kitchen-wall', 'the plain wall above it');
  await x.shot('roomtiles-2-modern-kitchen');
  assert.deepEqual(t.errors, []);
});
