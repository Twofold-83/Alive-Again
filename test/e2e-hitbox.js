// What the pointer finds on the stage, and the floor a thing stands on: a thing is found only where it is drawn (between
// the chairs of a tower of chairs the floor is found), a paper doll only where its parts are; a thing's base line is
// as long as what is drawn of it, from every side.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-HITBOX', 3191, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  await x.add('tower of chairs');
  const id = await p.evaluate(() => window.__lastAdded),
    ent = `#stage .ent[data-id="${id}"]`;
  /* a point where nothing of it is drawn (none in a ring round it either) and one where it is drawn all round */
  const spots = () =>
    p.evaluate((sel) => {
      const img = document.querySelector(sel + ' > .fxw > img.glyph'),
        cv = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight }),
        g = cv.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height).data,
        r = img.getBoundingClientRect(),
        a = (x, y) => (x < 0 || y < 0 || x >= cv.width || y >= cv.height ? 0 : d[(y * cv.width + x) * 4 + 3]);
      let clear = null,
        solid = null;
      for (let y = 2; y < cv.height - 2; y++)
        for (let x = 2; x < cv.width - 2; x++) {
          let none = true,
            all = true;
          for (let dy = -2; dy <= 2; dy++)
            for (let dx = -2; dx <= 2; dx++)
              if (a(x + dx, y + dy)) none = false;
              else all = false;
          const pt = [r.x + ((x + 0.5) / cv.width) * r.width, r.y + ((y + 0.5) / cv.height) * r.height];
          if (none && !clear) clear = pt;
          if (all && !solid) solid = pt;
        }
      return { clear, solid };
    }, ent);
  await p.waitForFunction((sel) => document.querySelector(sel + ' > .fxw > .hit').style.clipPath.startsWith('polygon'), ent);
  const { clear, solid } = await spots();
  assert(clear && solid, 'the tower of chairs has gaps between its chairs');
  const found = (pt) => p.evaluate(([x, y]) => (document.elementFromPoint(x, y).closest('.ent') || {}).dataset?.id || '', pt);
  assert.equal(await found(clear), '', 'between the chairs the pointer finds the floor');
  assert.equal(await found(solid), id, 'on a chair it finds the tower');
  /* the Director presses there: nothing is chosen; on a chair, the tower is */
  await p.mouse.click(...clear);
  assert.equal(await p.locator(ent + '.sel').count(), 0, 'a press between the chairs chooses nothing');
  await p.mouse.click(...solid);
  await p.waitForSelector(ent + '.sel');
  await p.waitForSelector('.thingbtns');

  /* a paper doll: found on its parts, not beside its head */
  await p.evaluate(async () => {
    const d = (await import('/core/state.js')).app.draft;
    d.entities.find((e) => e.id === d.heroId).asset = 'd:h012.t033.a005.l010';
    (await import('/story/draft.js')).changed();
  });
  await p.waitForFunction(() => [...document.querySelectorAll('#stage .ent.hero .doll .dpart')].every((d) => d.style.clipPath.startsWith('polygon')));
  const doll = await p.evaluate(() => {
    const d = document.querySelector('#stage .ent.hero .doll'),
      r = d.getBoundingClientRect(),
      hits = (x, y) => document.elementsFromPoint(x, y).some((n) => n.closest && n.closest('.ent.hero'));
    let gap = null;
    for (let i = 0; i < 16 && !gap; i++)
      for (let j = 0; j < 10 && !gap; j++) {
        const pt = [r.x + ((i + 0.5) / 16) * r.width, r.y + ((j + 0.5) / 33) * r.height];
        if (!hits(...pt)) gap = pt;
      }
    const t = d.querySelector('.dpart.t').getBoundingClientRect(),
      body = [t.x + t.width / 2, t.y + t.height / 2];
    return { gap, body: hits(...body) };
  });
  assert(doll.gap, 'beside the head of a paper doll the pointer finds what is behind it');
  assert(doll.body, 'its body it finds');

  /* the base line: as long as what is drawn of the picture shown — as drawn, turned, used */
  const ratio = () =>
    p.evaluate((sel) => {
      const b = document.querySelector('#stage .basebar.on').getBoundingClientRect(),
        i = document.querySelector(sel + ' > .fxw > img.glyph').getBoundingClientRect();
      return b.width / i.width;
    }, ent);
  const drawnShare = () =>
    p.evaluate((sel) => {
      const img = document.querySelector(sel + ' > .fxw > img.glyph'),
        cv = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight }),
        g = cv.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      let l = cv.width,
        r = -1;
      for (let y = 0; y < cv.height; y++)
        for (let x = 0; x < cv.width; x++)
          if (d[(y * cv.width + x) * 4 + 3]) {
            l = Math.min(l, x);
            r = Math.max(r, x);
          }
      return (r - l + 1) / cv.width;
    }, ent);
  const views = [['drawn'], ['side'], ['used']];
  for (const [v] of views) {
    await p.click(`#viewRow [data-view="${v}"]`);
    await p.waitForTimeout(150);
    await p.click('.thingbtns button:has-text("Base point")');
    await p.waitForSelector('#stage .basebar.on');
    const want = await drawnShare(),
      got = await ratio();
    assert(Math.abs(got - want) < 0.05, `${v}: the base is as long as what is drawn (${got.toFixed(3)} of the picture, drawn ${want.toFixed(3)})`);
    await p.click('.gback');
    await p.waitForSelector('.thingbtns');
  }

  /* its size: − and + a step each (5% near the normal size), the slider through all fifty sizes, shown in percent */
  const size = () => p.evaluate(async (i) => (await import('/core/state.js')).app.draft.entities.find((e) => e.id === i).scale, id);
  const sizes = await p.evaluate(async () => (await import('/shared/limits.js')).SIZES);
  await p.fill('#sizeSlide', String(sizes.indexOf(1)));
  assert.equal(await size(), 1);
  assert.equal(await p.textContent('#sizeVal'), '100%');
  await p.click('#sizeRow button[title="Bigger"]');
  assert.equal(await size(), 1.05, 'one step up from the normal size is 5%');
  assert.equal(await p.textContent('#sizeVal'), '105%');
  await p.click('#sizeRow button[title="Smaller"]');
  await p.click('#sizeRow button[title="Smaller"]');
  assert.equal(await size(), 0.95);
  await p.fill('#sizeSlide', String(sizes.length - 1));
  assert.equal(await size(), 10, 'the slider goes up to ten times as big');
  assert.equal(await p.textContent('#sizeVal'), '1000%');
  await p.fill('#sizeSlide', '0');
  assert.equal(await size(), 0.1, 'and down to a tenth');
  await p.fill('#sizeSlide', String(sizes.indexOf(1)));
  assert.equal(await p.inputValue('#sizeSlide'), String(sizes.indexOf(1)));

  /* background: only scenery — the Director still picks it to change it, the Player's pointer passes through it */
  await p.click('#viewRow [data-view="used"]'); // as drawn again
  await p.click('#viewRow [data-view="drawn"]');
  await p.click('#bgToggle');
  assert.match(await p.textContent('#bgToggle'), /Background ✓/);
  assert.match(await p.textContent('#panel'), /cannot click it/, 'a note says what it means');
  await p.waitForFunction((sel) => document.querySelector(sel + ' > .fxw > .hit').style.clipPath.startsWith('polygon'), ent);
  const on = (await spots()).solid;
  assert.equal(await found(on), id, 'the Director still finds it');
  await x.done();
  await x.toPlayer();
  assert.equal(await p.locator(ent + '.bg').count(), 1, 'for the Player it is background');
  assert.equal(await found(on), '', 'and the pointer passes through it to the floor');
  const s = await x.state();
  assert.equal(s.scene.entities.find((e) => e.id === id).bg, true, 'the Player is told it is background');
});
