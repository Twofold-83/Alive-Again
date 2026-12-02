// The library on this device (core/kept.js, IndexedDB): what the first version kept in localStorage is brought in
// once and left as it was; a campaign kept before gets its hero back; nothing is dropped to make room; a write the
// device refuses is said out loud and nothing is claimed as kept.
const assert = require('assert');
const { suite } = require('./lib');

const DOLL = 'd:h552.t359.a201.l133';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const PIC = 'aaaaaaaaaaaa';
const hall = (hero, more = {}) => ({
  backdrop: 'b:hall',
  heroId: 'hero',
  entities: [{ id: 'hero', asset: hero, x: 0.4, y: 0.8 }],
  exits: [],
  ...more,
});
/* what the first version kept on this device */
const OLD = {
  'tf.campaigns': [
    {
      id: 'oldcamp1',
      name: 'Hero test',
      at: 1733100000000,
      scenes: [
        {
          id: 's1',
          name: 'Hall',
          mx: 0.3,
          my: 0.5,
          scene: hall(DOLL, { sheet: { attrs: { str: 13 }, inv: [{ id: 'i1', asset: 'p:lantern', name: 'Lantern' }] } }),
        },
        { id: 's2', name: 'Cellar', mx: 0.7, my: 0.5, scene: hall('p:hero') },
      ],
      title: { title: 'Night shift', text: 'Nobody leaves.', onTop: true, picture: 'data:image/png;base64,' + PNG },
    },
  ],
  'tf.savedRooms': [
    { id: 'r1', name: 'Crypt', scene: hall('p:hero'), at: 1733100000000 },
    { id: 'r2', name: 'Attic', scene: hall('p:hero'), at: 1733000000000 },
  ],
  'tf.games': [
    {
      id: 'g1',
      name: 'Night one',
      at: 1733100000000,
      save: {
        twofoldSave: 1,
        name: 'Night one',
        at: 1733100000000,
        turn: 3,
        names: { director: 'Mia', player: 'Sam' },
        rules: { type: 'adventure' },
        settings: { turnSeconds: 60, keepSets: false, actLine: true },
        info: { title: 'The old game', text: '' },
        scene: hall('p:hero', { backdrop: 'c:' + PIC }),
        scenes: [],
        closeups: [],
        assets: [{ id: PIC, kind: 'backdrop', name: 'a picture', mime: 'image/png', data: PNG }],
      },
    },
  ],
  'tf.cast': [{ asset: DOLL, pose: [0, 10, -10, 0, 0] }],
  'tf.prep': [{ asset: 'p:barrel', name: 'Old barrel' }],
  'tf.objects': [{ id: 'o1', name: 'My lamp', cat: 'own', base: 'front', pics: { '': 'data:image/png;base64,' + PNG }, in: {} }],
  'tf.own': [{ id: 'od1', name: 'Old doodle', dataUrl: 'data:image/png;base64,' + PNG, in: {} }],
  'tf.working': { ABCDE: 'oldcamp1' },
};

suite('E2E-LIBRARY', 3161, async (t) => {
  /* ---- a browser that used the first version ---- */
  const ctx = await t.browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript((old) => {
    if (localStorage.getItem('tf.seeded')) return;
    for (const [k, v] of Object.entries(old)) localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem('tf.seeded', '1');
  }, OLD);
  const x = await t.open({ context: ctx }),
    p = x.p;
  await p.goto(t.base);
  const camps = await x.kept('campaigns');
  assert.equal(camps.length, 1);
  const c = camps[0];
  assert.deepEqual([c.id, c.name], ['oldcamp1', 'Hero test']);
  assert.equal(c.hero.asset, DOLL, 'the campaign’s hero is the one of its first scene');
  assert.equal(c.hero.sheet.attrs.str, 13, 'with the sheet of its first scene');
  assert.equal(c.hero.sheet.inv[0].name, 'Lantern');
  assert.equal(c.scenes[1].scene.entities[0].asset, DOLL, 'every scene shows that hero');
  assert.deepEqual([c.info.title, c.info.text], ['Night shift', 'Nobody leaves.']);
  assert.match(c.info.image, /^c:[a-f0-9]{12}$/, 'its title picture is a picture of its own');
  assert.deepEqual(c.pics, [c.info.image.slice(2)]);
  assert.equal(
    await p.evaluate(async (id) => (await (await import('/core/kept.js')).getPictures([id])).length, c.info.image.slice(2)),
    1,
    'kept in the pictures of the library',
  );
  assert.deepEqual(
    (await x.kept('rooms')).map((r) => r.name),
    ['Crypt', 'Attic'],
  );
  const games = (await x.kept('games')).filter((g) => !g.auto);
  assert.deepEqual(
    [games[0].name, games[0].turn, games[0].pics, games[0].save.assets.length],
    ['Night one', 3, [PIC], 0],
    'a game’s pictures are kept once',
  );
  assert.deepEqual(
    (await x.kept('cast')).map((k) => k.asset),
    [DOLL],
  );
  assert.deepEqual(
    (await x.kept('shelf')).map((k) => k.name),
    ['Old barrel'],
  );
  assert.deepEqual((await x.kept('objects')).map((o) => o.name).sort(), ['My lamp', 'Old doodle'], 'drawings of both sprite editors');
  for (const [k, v] of Object.entries(OLD))
    assert.equal(await p.evaluate((key) => localStorage.getItem(key), k), JSON.stringify(v), `${k} is left as it was`);
  assert.equal(await p.evaluate(() => localStorage.getItem('tf.kept')), 'idb');

  /* ---- the same again after a reload: brought in once, not twice ---- */
  await p.reload();
  assert.equal((await x.kept('campaigns')).length, 1);
  assert.equal((await x.kept('rooms')).length, 2);

  /* ---- the game kept before goes on, with its picture ---- */
  await p.click('#continueGame');
  await p.click('#savedGames .row:has-text("Night one") button:has-text("As Director")');
  await p.waitForSelector('.gopts');
  const s = await x.state();
  assert.equal(s.turn, 3);
  assert.equal(s.scene.backdrop, 'c:' + PIC);
  assert.equal(
    await p.evaluate(async (id) => (await fetch(`/api/rooms/${location.hash.slice(1)}/assets/${id}`)).status, PIC),
    200,
    'its picture came with it',
  );
  assert(s.assets.some((a) => a.id === PIC));
  /* the shelf shows the cast and what was put aside */
  await p.waitForSelector('#prep .preptile');
  assert.equal(await p.locator('#prep .preptile').count(), 2);

  /* ---- a write the device refuses: said out loud, nothing claimed ---- */
  await x.add('crate');
  await x.done();
  await p.click(`#stage .ent[data-id="${await p.evaluate(() => window.__lastAdded)}"]`, { force: true });
  await p.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('The device is full', 'QuotaExceededError');
    };
  });
  await p.click('#prepAdd');
  await p.waitForFunction(() => /could not keep/.test(document.querySelector('#toast').textContent));
  assert.match(await p.textContent('#toast'), /could not keep “this thing”: it is full/);
  assert.deepEqual(
    (await x.kept('shelf')).map((k) => k.name),
    ['Old barrel'],
    'nothing new on the shelf',
  );
  assert.equal(await p.locator('#prep .preptile').count(), 2, 'and nothing shown as kept');
  await p.reload(); // the device works again
  await p.waitForSelector('.gopts');
  assert.equal((await x.kept('shelf')).length, 1);

  /* ---- nothing is dropped to make room ---- */
  const y = await t.open(),
    q = y.p;
  await q.goto(t.base);
  await q.evaluate(async () => {
    const k = await import('/core/kept.js');
    await k.initKept();
    for (let i = 0; i < 25; i++) await k.kept.campaigns.add({ id: 'camp' + i, name: 'Campaign ' + i, scenes: [], pics: [] });
  });
  await q.reload();
  const many = await y.kept('campaigns');
  assert.equal(many.length, 25, '25 campaigns saved, 25 kept');
  assert.equal(many[0].name, 'Campaign 24', 'newest first');
});
