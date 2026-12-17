// Tinker together: the Director lays pictures of the library on a table, reshapes them (size, stretch, turn, flip,
// colour, light, see-through, cut away), copies and mirrors them, and saves the lot as a new object — kept under My
// objects with how it was put together, shown on the stage at its true size however fine it is drawn. A tinkered
// object is opened again piece by piece; anything on the stage can be tinkered with; and a finely drawn library thing
// stays as fine (and as large) when the sprite editor draws on it.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-TINKER', 3155, async (t) => {
  const x = await t.open(),
    p = x.p;
  /** Move a slider of the chosen piece. */
  const slide = (id, v) =>
    p.evaluate(
      ([id, v]) => {
        const s = document.querySelector('#' + id);
        s.value = v;
        s.dispatchEvent(new Event('input', { bubbles: true }));
        s.dispatchEvent(new Event('change', { bubbles: true }));
      },
      [id, v],
    );
  /** What is painted on the table: how many pixels, their bounds (in the table's own pixels) and their mean colour. */
  const painted = () =>
    p.evaluate(() => {
      const cv = document.querySelector('#tinkerCanvas'),
        d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      let n = 0,
        x0 = cv.width,
        x1 = -1,
        y0 = cv.height,
        y1 = -1,
        r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i + 3] > 8) {
          const px = (i / 4) % cv.width,
            py = Math.floor(i / 4 / cv.width);
          n++;
          x0 = Math.min(x0, px);
          x1 = Math.max(x1, px);
          y0 = Math.min(y0, py);
          y1 = Math.max(y1, py);
          r += d[i];
          g += d[i + 1];
          b += d[i + 2];
          a += d[i + 3];
        }
      return { n, w: x1 - x0 + 1, h: y1 - y0 + 1, x0, y0, r: r / n, g: g / n, b: b / n, a: a / n, size: cv.width };
    });
  const parts = () => p.locator('#tkParts .tkpart').count();
  const objects = () => x.kept('objects');
  /** The picture of a thing on the stage: is it sized as pixel art, how wide (in a figure's pixels), how wide its file. */
  const onStage = (id) =>
    p.evaluate(async (id) => {
      const im = document.querySelector(`.stage:not([hidden]) .ent[data-id="${id}"] img, #stage .ent[data-id="${id}"] img`);
      if (!im.complete) await new Promise((ok) => im.addEventListener('load', ok, { once: true }));
      await new Promise((ok) => setTimeout(ok, 50));
      return { sized: im.classList.contains('sized'), w: +im.style.getPropertyValue('--w'), file: im.naturalWidth, src: im.getAttribute('src') };
    }, id);

  await x.start({ type: 'adventure', as: 'both' });

  /* ---- the table: lay pictures on it ---- */
  await x.opt('Sprite editor');
  await p.click('#tinkerNew');
  await p.waitForSelector('#tinkerCanvas');
  assert.equal(await parts(), 0, 'an empty table');
  assert.equal(await p.locator('#tkControls').count(), 0, 'no piece: no tools for one');
  await p.click('#tinkerSave');
  assert(await p.isVisible('#tinkerCanvas'), 'nothing to save yet: the table stays');
  await p.fill('#tinkerFind', 'chair');
  await p.waitForSelector('.tinkerpick');
  assert((await p.locator('.tinkerpick').count()) > 3, 'the library is searched');
  await p.click('.tinkerpick >> nth=0');
  await p.waitForSelector('#tkControls');
  assert.equal(await parts(), 1);
  const one = await painted();
  assert(one.n > 20, 'the piece is painted on the table');
  assert.equal(one.size, 96 * 2, 'drawn fine to begin with: two pixels to one of a figure’s');

  /* ---- reshape it: size, stretch, turn, flip ---- */
  await slide('tkSize', 200);
  const big = await painted();
  assert(big.w > one.w * 1.7 && big.h > one.h * 1.7, 'twice the size');
  await slide('tkWide', 200);
  assert((await painted()).w > big.w * 1.7, 'stretched wide');
  await slide('tkWide', 100);
  await slide('tkTall', 50);
  assert((await painted()).h < big.h * 0.6, 'squeezed flat');
  await slide('tkTall', 100);
  await p.click('#tkTurnR');
  const turned = await painted();
  assert(Math.abs(turned.w - big.h) <= 2 && Math.abs(turned.h - big.w) <= 2, 'a quarter turn: wide and tall change places');
  await slide('tkTurn', 0);
  await slide('tkLean', 45);
  const leant = await painted();
  assert(leant.w > big.w * 1.5 && Math.abs(leant.h - big.h) <= 2, 'leaning: wider, no taller');
  await slide('tkLean', 0);
  await p.click('#tkFlipX');
  assert.match(await p.getAttribute('#tkFlipX', 'class'), /on/);
  await x.shot('tinker-1-reshaped');

  /* ---- colour, light, see-through, cut away ---- */
  await p.click('[data-tint="#b3342c"]');
  await slide('tkTintAmt', 100);
  const red = await painted();
  assert(red.r > red.g * 1.3 && red.r > red.b * 1.3, 'coloured red');
  await slide('tkLight', -80);
  assert((await painted()).r < red.r * 0.6, 'darker');
  await slide('tkLight', 0);
  await slide('tkAlpha', 50);
  const thin = await painted();
  assert(thin.a > 100 && thin.a < 150, 'half see-through');
  await slide('tkAlpha', 100);
  await slide('tkCropL', 50);
  const cut = await painted();
  assert(cut.w < red.w * 0.62, 'the left half is cut away');
  await slide('tkCropL', 0);
  await slide('tkTintAmt', 0);

  /* ---- more pieces: an idea, a copy, a mirrored copy, over and under, off, and back ---- */
  await p.click('[data-idea=wing]');
  await p.waitForSelector('.tinkerpick');
  await p.click('.tinkerpick >> nth=0');
  await p.waitForFunction(() => document.querySelectorAll('#tkParts .tkpart').length === 2);
  await slide('tkSize', 150);
  await p.evaluate(() => document.querySelector('#tkTurn').focus());
  for (let i = 0; i < 3; i++) await p.keyboard.down('Shift').then(() => p.keyboard.press('ArrowLeft')); // the arrows nudge the chosen piece
  await p.keyboard.up('Shift');
  const before = await painted();
  await p.click('#tkMirror');
  assert.equal(await parts(), 3, 'its twin on the other side');
  const twin = await painted();
  assert(twin.n > before.n, 'the twin is painted too');
  await p.click('#tkCopy');
  assert.equal(await parts(), 4);
  assert.equal(await p.isDisabled('#tkUp'), true, 'a copy lies right over its original: here, on top of the pile');
  assert.equal(await p.isDisabled('#tkDown'), false);
  await p.click('#tkDown');
  await p.click('#tkRemove');
  assert.equal(await parts(), 3);
  await p.click('#tkUndo');
  assert.equal(await parts(), 4, 'Undo brings it back');
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Control+z'); // the move under
  await p.keyboard.press('Control+z'); // the copy
  assert.equal(await parts(), 3, 'Ctrl+Z takes back, step by step');

  /* ---- a piece is dragged where it should lie; another is chosen by pressing it ---- */
  await p.click('#tkParts .tkpart >> nth=-1'); // the chair, at the bottom of the pile
  await slide('tkSize', 300);
  const tb = await p.locator('#tinkerTable').boundingBox(),
    was = await painted();
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2);
  await p.mouse.down();
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height * 0.25, { steps: 6 });
  await p.mouse.up();
  const now = await painted();
  assert(now.y0 < was.y0 - 10, 'dragged up the table');
  await x.shot('tinker-2-pieces');

  /* ---- how fine it is drawn, its name, and saving ---- */
  await p.click('[data-tkres="3"]');
  assert.equal((await painted()).size, 96 * 3);
  assert.match(await p.textContent('#tinkerSize'), /of a figure’s pixels/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#askCard'); // not saved yet: asked first
  await p.keyboard.press('Escape');
  await p.waitForSelector('#askCard', { state: 'detached' });
  await p.fill('#tinkerName', 'Winged chair');
  await p.click('#tinkerSave');
  await p.waitForSelector('#tinker', { state: 'hidden' });
  await p.waitForSelector('#stage .ent img[src*="/assets/"]');
  let mine = (await objects()).find((o) => o.name === 'Winged chair');
  assert(mine, 'kept under My objects');
  assert.equal(mine.res, 3);
  assert.equal(mine.tinker.parts.length, 3, 'with how it was put together');
  assert(
    mine.tinker.pics.every((s) => s.startsWith('px/')),
    'library pieces are kept by their files',
  );
  const chairId = await p.evaluate(() => window.__lastAdded);
  let st = await x.state();
  const sent = st.assets.find((a) => a.name === 'Winged chair');
  assert.equal(sent.res, 3, 'the story knows how fine it is');
  let pic = await onStage(chairId);
  assert(pic.sized, 'on the stage it is pixel art at its true size');
  assert.equal(pic.w, pic.file / 3, 'three pixels of its file to one of a figure’s');
  assert(pic.file > 64, 'larger than the sprite editor could ever hold');
  await x.shot('tinker-3-on-stage');

  /* ---- go on with it: the table opens as it was left ---- */
  assert.equal(await p.locator('.ownlist .ownrow').count(), 1, 'listed under my objects');
  await p.click('.ownrow .owntinker');
  await p.waitForSelector('#tinkerCanvas');
  assert.equal(await parts(), 3, 'piece by piece');
  assert.equal(await p.inputValue('#tinkerName'), 'Winged chair');
  assert.match(await p.getAttribute('[data-tkres="3"]', 'class'), /on/);
  await p.click('#tkParts .tkpart >> nth=0');
  await p.click('#tkRemove');
  await p.click('#tinkerSave'); // Save changes
  await p.waitForSelector('#tinker', { state: 'hidden' });
  mine = (await objects()).filter((o) => o.name === 'Winged chair');
  assert.equal(mine.length, 1, 'saved over itself');
  assert.equal(mine[0].tinker.parts.length, 2);

  /* ---- anything on the stage can be tinkered with: what is made takes its place ---- */
  await p.click('.gback');
  await x.add('treasure chest');
  const chestId = await p.evaluate(() => window.__lastAdded);
  await p.click('.thingbtns button:has-text("Tinker with it")');
  await p.waitForSelector('#tinkerCanvas');
  assert.equal(await parts(), 1, 'the thing is the first piece');
  await p.click('[data-tint="#5fae5a"]');
  await p.fill('#tinkerName', 'Green chest');
  await p.click('#tinkerSave');
  await p.waitForSelector('#tinker', { state: 'hidden' });
  await p.waitForFunction((id) => /assets/.test(document.querySelector(`#stage .ent[data-id="${id}"] img`).getAttribute('src')), chestId);
  pic = await onStage(chestId);
  assert(pic.sized && pic.w === pic.file / 2, 'the green chest stands where the chest stood, at its true size');
  // pressed again, it opens as it was put together
  await p.click('.thingbtns button:has-text("Tinker with it")');
  await p.waitForSelector('#tinkerCanvas');
  assert.match(await p.textContent('#tinker header'), /Going on with “Green chest”/);
  await p.click('#tinkerClose');
  await p.waitForSelector('#tinker', { state: 'hidden' });

  /* ---- a finely drawn library thing stays as fine, and as large, when the sprite editor draws on it ---- */
  await x.done();
  await x.add('whistle on lanyard');
  const keyId = await p.evaluate(() => window.__lastAdded);
  const even = await onStage(keyId);
  assert(even.sized && even.file === even.w, 'the stage shows it at even pixels: ' + JSON.stringify(even));
  await p.click('#fineToggle'); // shown as drawn
  await p.waitForFunction((id) => /px\/hq\//.test(document.querySelector(`#stage .ent[data-id="${id}"] img`).getAttribute('src')), keyId);
  const lib = await onStage(keyId);
  assert(lib.sized && lib.file === lib.w * 3, 'the library whistle is drawn three times as fine: ' + JSON.stringify(lib));
  await p.click('.thingbtns button:has-text("Edit drawing")');
  await p.waitForSelector('#spriteCanvas');
  assert.match(await p.textContent('#spriteed header'), /finely drawn: 3 × 3/);
  await p.click('#spriteSave'); // a campaign sprite
  await p.waitForSelector('#spriteed', { state: 'hidden' });
  await p.waitForFunction((id) => /assets/.test(document.querySelector(`#stage .ent[data-id="${id}"] img`).getAttribute('src')), keyId);
  const edited = await onStage(keyId);
  assert.equal(edited.file, lib.file, 'every pixel of it was kept');
  assert.equal(edited.w, lib.w, 'and it is as large on the stage as it was');

  /* ---- the Player sees them at the same size ---- */
  await x.done();
  await p.click('#foot button.go');
  await x.side('Player');
  await x.cutDone();
  const seen = await p.evaluate(async () => {
    await new Promise((ok) => setTimeout(ok, 300));
    return [...document.querySelectorAll('#stage .ent img[src*="/assets/"]')].map((im) => [
      im.classList.contains('sized'),
      +im.style.getPropertyValue('--w'),
      im.naturalWidth,
    ]);
  });
  assert.equal(seen.length, 3);
  assert(
    seen.every(([sized, w, file]) => sized && w > 0 && file / w >= 2),
    'each at its true size: ' + JSON.stringify(seen),
  );
  await x.shot('tinker-4-player');

  /* ---- a saved game keeps how fine a picture is ---- */
  st = await x.state();
  assert.deepEqual(
    st.assets
      .filter((a) => !a.part)
      .map((a) => a.res)
      .sort(),
    [2, 3, 3, 3], // the winged chair (saved twice), the green chest, the whistle
  );
});
