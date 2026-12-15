// A campaign being prepared and its copy in the library on this device stay together (story/autosave.js): "✓ Saved"
// means the library has it, even when the page is closed at once; an older preparation that is opened takes the
// library's newer campaign instead of writing over it, and when both changed the story's is kept beside it as a copy;
// Prepare goes back into a preparation still open; two windows of one preparation follow each other; a campaign file
// goes into the library when it is prepared, and Keep both keeps both; an answer lost on the way is given again; whoever
// opens the link of a preparation only watches it.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { suite } = require('./lib');

suite('E2E-PREPSYNC', 3177, async (t) => {
  const x = await t.open(),
    p = x.p;
  const code = (pg = p) => pg.evaluate(() => location.hash.slice(1));
  const onStage = (pg = p) => pg.evaluate(async () => (await import('/core/state.js')).app.draft.entities.map((e) => e.asset).join(','));
  const lib = async () =>
    (await x.kept('campaigns')).map((c) => ({
      id: c.id,
      name: c.name,
      things: c.scenes.length ? c.scenes[0].scene.entities.map((e) => e.asset).join(',') : '',
    }));
  const saved = (pg = p) => pg.waitForFunction(() => /✓ Saved/.test(document.querySelector('#saveState').textContent));
  const toastSays = (re, pg = p) => pg.waitForFunction((s) => new RegExp(s).test(document.querySelector('#toast').textContent), re.source);
  /* every note shown from now on (notes() reads them) */
  const notesFrom = (pg) =>
    pg.evaluate(() => {
      const el = document.querySelector('#toast');
      window.__notes = [];
      new MutationObserver(() => !el.hidden && window.__notes.push(el.textContent)).observe(el, { childList: true, subtree: true, attributes: true });
    });
  const notes = (pg) => pg.evaluate(() => window.__notes);

  /* ---- ✓ Saved means the library has it — also when the page is left at once ---- */
  const s1 = await x.start({ type: 'adventure', as: 'prep' });
  await x.add('crate');
  await x.done();
  await p.click('#overviewBtn');
  await p.fill('#ovName', 'Ghost ship');
  await p.press('#ovName', 'Enter');
  await p.click('#mapClose');
  await saved();
  const id = (await lib())[0].id;
  assert.deepEqual(await lib(), [{ id, name: 'Ghost ship', things: 'p:hero,p:crate' }], 'saved: the library has it');
  await x.add('barrel');
  await x.done();
  await p.goto(t.base); // left at once, before anything was saved
  await p.waitForSelector('#startWith option:nth-child(2)', { state: 'attached' });
  await x.until(async () => (await lib())[0].things === 'p:hero,p:crate,p:barrel', { what: 'the last change in the library' });
  await p.selectOption('#startWith', id);
  await p.click('#hotseat');
  await p.waitForSelector('.gopts');
  assert.equal((await x.state()).scene.entities.map((e) => e.asset).join(','), 'p:hero,p:crate,p:barrel', 'a story started from it has it');

  /* ---- Prepare on a campaign whose preparation is still open: back into it ---- */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.click('#prepChoose .myroom:has-text("Ghost ship") button:has-text("Prepare")');
  await p.waitForSelector('.gopts');
  assert.equal(await code(), s1, 'the same preparation, not a second one');

  /* ---- a second preparation of it (Load here); the older one, opened again, takes the newer campaign ---- */
  await p.goto(t.base);
  await p.click('#prepCampaign');
  await p.click('#prepNew');
  await p.waitForSelector('.gopts');
  const s2 = await code();
  await notesFrom(p);
  await p.click('#saveLoadBtn');
  await p.click('#slTab-campaigns');
  await p.click('#campList .myroom:has-text("Ghost ship") button:has-text("Load here")');
  await p.click('#askYes');
  await p.waitForFunction(() => /Ghost ship/.test(document.querySelector('#banner').textContent));
  await toastSays(/Working on “Ghost ship”/);
  assert(!(await notes(p)).some((n) => /another window/.test(n)), 'a campaign loaded here is no other window’s doing');
  await x.add('lantern post');
  await x.done();
  await saved();
  await x.until(async () => (await lib())[0].things.endsWith('lantern-post'), { what: 'the lantern in the library' });
  await p.goto(`${t.base}/#${s1}`);
  await p.waitForSelector('.gopts');
  await toastSays(/changed elsewhere/);
  await x.until(async () => /lantern-post/.test(await onStage()), { what: 'the older preparation to show the newer campaign' });
  await p.waitForTimeout(800);
  assert.deepEqual(await lib(), [{ id, name: 'Ghost ship', things: 'p:hero,p:crate,p:barrel,p:lantern-post' }], 'the library lost nothing');

  /* ---- two windows: one preparation each, both changed — the second is kept beside the first, as a copy ---- */
  const y = await t.open({ context: p.context() });
  await y.p.goto(`${t.base}/#${s2}`);
  await y.p.waitForSelector('.gopts');
  await saved(y.p);
  await x.add('chair');
  await x.done();
  await saved();
  await y.add('bench');
  await y.done();
  await toastSays(/kept beside it, as “Ghost ship 2”/, y.p);
  await x.until(async () => (await lib()).length === 2, { what: 'the copy' });
  const all = await lib();
  assert(/chair/.test(all.find((c) => c.name === 'Ghost ship').things) && !/bench/.test(all.find((c) => c.name === 'Ghost ship').things));
  assert(/bench/.test(all.find((c) => c.name === 'Ghost ship 2').things) && !/chair/.test(all.find((c) => c.name === 'Ghost ship 2').things));

  /* ---- two windows of one preparation follow each other; a save from an outdated stage is refused, with a word ---- */
  await y.p.goto(`${t.base}/#${s1}`);
  await y.p.waitForSelector('.gopts');
  await saved(y.p);
  await x.add('barrel');
  await x.done();
  await saved();
  await x.until(async () => (await onStage(y.p)) === (await onStage()), { what: 'the other window to follow' });
  await toastSays(/changed in another window/, y.p);
  const s = await x.state();
  await y.p.evaluate(async () => {
    const { act } = await import('/core/net.js');
    try {
      await act('prepSave', { scene: { entities: [] }, v: 'stale1', base: 'old' }, 1);
    } catch (e) {
      window.__refused = e.status;
    }
  });
  assert.equal(await y.p.evaluate(() => window.__refused), 409, 'a save from an outdated stage is refused');
  assert.equal((await x.state()).scene.entities.length, s.scene.entities.length, 'and changes nothing');
  await y.p.close();

  /* ---- a page hidden while a save is on its way sends its newest change on top of it; that answer comes back first,
     the slower one after it: the page goes on from the newest (its next change is saved, not refused) ---- */
  const crateTo = (v) =>
    p.evaluate(async (xx) => {
      const { app } = await import('/core/state.js');
      app.draft.entities.find((e) => e.asset === 'p:crate').x = xx;
      (await import('/story/draft.js')).changed();
    }, v);
  const hidden = (on) =>
    p.evaluate((hd) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd });
      document.dispatchEvent(new Event('visibilitychange'));
    }, on);
  let slow = true;
  await p.route('**/act', async (route) => {
    if (!slow || JSON.parse(route.request().postData() || '{}').type !== 'prepSave') return route.continue();
    slow = false;
    const res = await route.fetch(); // the story takes it at once; its answer comes late
    await p.waitForTimeout(1500);
    return route.fulfill({ response: res });
  });
  await notesFrom(p);
  await crateTo(0.3);
  await p.waitForTimeout(1000); // the save of 0.3 is on its way
  await crateTo(0.4);
  await hidden(true);
  await p.waitForTimeout(2000);
  await hidden(false);
  await crateTo(0.5);
  await x.until(async () => (await x.state()).scene.entities.find((e) => e.asset === 'p:crate').x === 0.5, { what: 'the change after it saved' });
  assert(!(await notes(p)).some((n) => /another window/.test(n)), 'and nothing said about another window');
  await p.unroute('**/act');

  /* ---- an answer lost on the way: the resend gets it, nothing is done twice and nothing is refused ---- */
  await p.evaluate(async () => {
    const { app } = await import('/core/state.js');
    const body = { token: app.token, type: 'campaignMeta', name: 'Ghost ship', rq: 'lostanswer1' };
    const go = () =>
      fetch(`/api/rooms/${app.code}/act`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    window.__rev = [(await (await go()).json()).camp.rev, (await (await go()).json()).camp.rev];
  });
  const [r1, r2] = await p.evaluate(() => window.__rev);
  assert.equal(r1, r2, 'the same answer, the change made once');

  /* ---- a campaign file under Prepare goes into the library; one it has already is asked about ---- */
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tf-prepsync-'));
  const file = path.join(dir, 'Lighthouse.twofold-campaign.json');
  fs.writeFileSync(file, JSON.stringify({ twofoldCampaign: 2, id: 'lighthouse01', name: 'Lighthouse', scenes: [] }));
  const openFile = async () => {
    await p.goto(t.base);
    await p.click('#prepCampaign');
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#prepChoose button:has-text("Open a file")')]);
    await fc.setFiles(file);
  };
  await openFile();
  await p.waitForSelector('.gopts');
  assert(
    (await lib()).some((c) => c.name === 'Lighthouse'),
    'in the library at once',
  );
  await x.add('crate');
  await x.done();
  await saved();
  await openFile();
  await p.waitForSelector('#askYes');
  assert.match(await p.textContent('.askcard'), /“Lighthouse” is in your library already/);
  await p.click('#askNo'); // Keep both
  await p.waitForSelector('.gopts');
  await x.until(async () => (await lib()).filter((c) => /^Lighthouse/.test(c.name)).length === 2, { what: 'both kept' });

  /* ---- Save / Load: importing a campaign the library has, Keep both keeps both ---- */
  await p.click('#saveLoadBtn');
  await p.click('#slTab-files');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#slOpen')]);
  await fc.setFiles(file);
  await p.click('#slAdd');
  await p.click('#askBoth');
  await x.until(async () => (await lib()).filter((c) => /^Lighthouse/.test(c.name)).length === 3, { what: 'three of them' });
  const ids = (await lib()).filter((c) => /^Lighthouse/.test(c.name)).map((c) => c.id);
  assert.equal(new Set(ids).size, 3, 'each with an id of its own');

  /* ---- a file of another kind is said about in the list it was opened from (not under the menu) ---- */
  const room = path.join(dir, 'Cellar.twofold-room.json');
  fs.writeFileSync(room, JSON.stringify({ twofoldRoom: 1, name: 'Cellar', scene: { entities: [] } }));
  await p.goto(t.base);
  await p.click('#prepCampaign');
  const [fr] = await Promise.all([p.waitForEvent('filechooser'), p.click('#prepChoose button:has-text("Open a file")')]);
  await fr.setFiles(room);
  await p.waitForSelector('#prepChoose .err:has-text("That file is a room, not a campaign")');
  fs.rmSync(dir, { recursive: true, force: true });

  /* ---- the invite screen does not offer a kind of story (the story has one) ---- */
  const z = await t.open();
  await z.p.goto(`${t.base}/#${s1}`);
  await z.p.waitForSelector('#invite:not([hidden])');
  assert(await z.p.isHidden('#typePick'), 'no kind of story to pick when joining');

  /* ---- ...and someone who opens the link of a preparation watches it, with nothing to press that would be refused ---- */
  await z.p.waitForFunction(() => /being prepared — you can watch/.test(document.querySelector('#invite').textContent));
  const refused = [];
  z.p.on('response', (r) => r.status() >= 400 && refused.push(`${r.status()} ${r.url()}`));
  await z.p.click('#joinBtn');
  await z.p.waitForFunction(() => /is being prepared — you are watching/.test(document.querySelector('#banner').textContent));
  for (const id of ['#saveLoadBtn', '#overviewBtn', '#top .code', '#campQuickSave', '#testStart', '.modes'])
    assert.equal(await z.p.locator(id).count(), 0, `the watcher has no ${id}`);
  await z.p.keyboard.press('Delete');
  await z.p.keyboard.press('Control+z');
  await z.p.waitForTimeout(400);
  assert.deepEqual(refused, [], 'nothing the watcher did was refused');
  await p.goto(`${t.base}/#${s1}`);
  await p.waitForSelector('.gopts');
  assert.equal(await p.locator('#top .code').count(), 0, 'no invite link while preparing');
});
