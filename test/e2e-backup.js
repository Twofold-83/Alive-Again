// Back up / restore (start screen, core/kept.js backupAll/restoreAll): everything this device keeps goes into one
// file; after the browser's data is cleared, that file brings it all back — the library, its pictures, the name and
// the seat in the stories still open — and a second restore adds nothing twice. Save / Load, Files, makes the same
// file and takes it back too.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { suite } = require('./lib');

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const PIC = 'bbbbbbbbbbbb';
const hall = { backdrop: 'c:' + PIC, heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero', x: 0.4, y: 0.8 }], exits: [] };

suite('E2E-BACKUP', 3178, async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tf-backup-'));
  /* ---- a browser with a library, a name and a story it is in ---- */
  const ctx = await t.browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  const x = await t.open({ context: ctx }),
    p = x.p;
  await p.goto(t.base);
  await p.evaluate(
    async ({ hall, PIC, PNG }) => {
      const k = await import('/core/kept.js');
      await k.initKept();
      await k.keepPictures([{ id: PIC, kind: 'backdrop', name: 'a picture', mime: 'image/png', data: PNG }]);
      await k.kept.rooms.add({ id: 'r1', name: 'Crypt', at: Date.now(), scene: hall, pics: [PIC] });
      await k.kept.campaigns.add({ id: 'c1', name: 'Night shift', scenes: [], pics: [] });
      await k.kept.shelf.add({ asset: 'p:barrel', name: 'Old barrel' });
      localStorage.setItem('tf.name', 'Robin');
      localStorage.setItem('tf.rooms', JSON.stringify(['ABCDE']));
    },
    { hall, PIC, PNG },
  );
  const token = await p.evaluate(() => localStorage.getItem('tf.token'));
  await p.reload();
  await p.click('#backupBtn');
  await p.waitForSelector('#backupLast');
  assert.match(await p.textContent('#backupLast'), /3\sthings on this device · never backed up/);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#backupSave')]);
  assert.match(dl.suggestedFilename(), /^Twofold backup \d{4}-\d\d-\d\d\.twofold-backup\.json$/);
  const file = path.join(dir, 'backup.json');
  await dl.saveAs(file);
  const b = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(b.twofoldBackup, 1);
  assert.deepEqual(
    [b.lists.rooms.length, b.lists.campaigns.length, b.lists.shelf.length, b.pictures.length],
    [1, 1, 1, 1],
    'the library and its pictures are in the file',
  );
  assert.equal(b.pictures[0].data, PNG);
  assert.equal(b.settings['tf.token'], token);
  await p.waitForFunction(() => /last backup/.test(document.querySelector('#backupLast').textContent));

  /* ---- the browser's data is cleared: a new browser, nothing kept ---- */
  const ctx2 = await t.browser.newContext({ viewport: { width: 1366, height: 768 } });
  const y = await t.open({ context: ctx2 }),
    q = y.p;
  await q.goto(t.base);
  assert.equal((await y.kept('rooms')).length, 0);
  assert.notEqual(await q.evaluate(() => localStorage.getItem('tf.token')), token, 'a new browser is someone new');
  await q.click('#backupBtn');
  await q.waitForSelector('#backupLast');
  assert.match(await q.textContent('#backupLast'), /0\sthings on this device · never backed up/);
  await q.setInputFiles('#restoreFile', file);
  await q.waitForSelector('#askYes');
  assert.match(await q.textContent('.ask, #ask, body'), /3\sthings/);
  await Promise.all([q.waitForNavigation(), q.click('#askYes')]); // the seat came back: the page starts again
  assert.deepEqual(
    (await y.kept('rooms')).map((r) => r.name),
    ['Crypt'],
  );
  assert.deepEqual(
    (await y.kept('campaigns')).map((r) => r.name),
    ['Night shift'],
  );
  assert.deepEqual(
    (await y.kept('shelf')).map((r) => r.name),
    ['Old barrel'],
  );
  assert.equal(await q.evaluate(async (id) => (await (await import('/core/kept.js')).getPictures([id]))[0].data, PIC), PNG, 'with its picture');
  assert.equal(await q.evaluate(() => localStorage.getItem('tf.token')), token, 'the seat in the stories is back');
  assert.equal(await q.evaluate(() => localStorage.getItem('tf.rooms')), JSON.stringify(['ABCDE']));
  assert.equal(await q.inputValue('#name'), 'Robin', 'and the name');

  /* ---- again: nothing twice, nothing replaced ---- */
  await q.evaluate(async () => {
    const k = await import('/core/kept.js');
    await k.kept.rooms.add({ id: 'r2', name: 'Attic', at: Date.now(), scene: { entities: [] }, pics: [] });
  });
  await q.click('#backupBtn');
  await q.setInputFiles('#restoreFile', file);
  await q.click('#askYes');
  await q.waitForFunction(() => /on this device already/.test(document.querySelector('#toast').textContent));
  assert.deepEqual((await y.kept('rooms')).map((r) => r.name).sort(), ['Attic', 'Crypt'], 'what was added since stays');

  /* ---- Save / Load, Files: the same file, made and taken back inside a story ---- */
  const z = await t.open({ context: await t.browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true }) }),
    w = z.p;
  await z.start({ type: 'adventure', as: 'prep' });
  await w.click('#saveLoadBtn');
  await w.click('#slTab-files');
  await w.setInputFiles('#slFile', file);
  await w.waitForSelector('#slFound');
  assert.match(await w.textContent('#slFound'), /a backup of everything, 3 things/);
  await w.click('#slAdd');
  await w.waitForFunction(() => /brought back/.test(document.querySelector('#toast').textContent));
  assert.equal((await z.kept('rooms')).length, 1);
  const [dl2] = await Promise.all([w.waitForEvent('download'), w.click('#expBackup')]);
  assert.match(dl2.suggestedFilename(), /twofold-backup\.json$/);
  fs.rmSync(dir, { recursive: true, force: true });
});
