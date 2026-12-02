// The workbench: while a story is played, the Director prepares another stage. The Player sees nothing of it; when they
// end their turn the Director says what becomes of it (Save to campaign / Keep for later / Discard) before the turn
// plays; the clock waits meanwhile. One person playing both sides gets it on the Director's turn only, and a computer
// playing the hero waits while it is open.
const assert = require('assert');
const { suite } = require('./lib');

suite(
  'E2E-BENCH',
  3165,
  async (t) => {
    const x = await t.open(),
      p = x.p;
    /* the first change of a campaign the library lacks asks for its name there: “Night shift” */
    p.removeAllListeners('dialog');
    p.on('dialog', (d) => d.accept(d.type() === 'prompt' ? 'Night shift' : undefined));
    /** Something new on the stage (by name, the first found); back at the menu. Its id. */
    const put = async (name) => {
      await x.opt('Add something');
      await x.opt('Search by name');
      await p.fill('input[type=search]', name);
      await p.click('.grid button');
      const id = await p.evaluate(() => window.__lastAdded);
      while (!(await p.locator('.gopt:has-text("Add something")').count())) await p.click('.gback');
      return id;
    };
    /** A scene of the map selected (its card shows), whether or not it was already. */
    const pick = async (id) => {
      if (!(await p.locator(`.mapboard .node.on[data-node="${id}"]`).count())) await p.click(`.mapboard .node[data-node="${id}"]`);
      await p.waitForSelector('#mapName');
    };
    /* ---- a story with a Player: two scenes on the map, the story in the first ---- */
    const code = await x.start({ type: 'adventure', as: 'director', name: 'Mia' });
    const P = await t.open(),
      q = P.p;
    await P.join(code, 'Sam');
    await p.click('#overviewBtn');
    await p.waitForSelector('#overview .mapboard');
    await p.click('#mapNew'); // the stage is the first scene of the map
    let s = await x.stateWhere((st) => st.scenes.length === 1, 'the stage on the map');
    const hall = s.scenes[0].id;
    await p.fill('#mapName', 'Hall');
    await p.click('.mapact:has-text("Room next door")');
    s = await x.stateWhere((st) => st.scenes.length === 2 && st.scenes[0].name === 'Hall', 'a room next door');
    const cellar = s.scenes[1].id;
    await pick(cellar);
    await p.fill('#mapName', 'Cellar');
    await p.click('#mapClose');
    await x.stateWhere((st) => st.scenes[1].name === 'Cellar', 'the new name');
    await x.end(); // the story begins: Sam's turn
    await P.stateWhere((st) => st.turn === 1, 'the Player’s turn');
    await x.cutDone();

    /* ---- on the Player's turn: Prepare another stage — not the scene the Player is in ---- */
    await p.click('#benchPick');
    await p.waitForSelector('#overview .mapboard');
    assert.match(await p.textContent('#mapHint'), /Pick the stage to prepare.*Sam is in “Hall”/);
    await pick(hall);
    assert.match(await p.getAttribute('#mapBench', 'class'), /\boff\b/, 'the Player’s scene cannot be prepared here');
    assert.match(await p.textContent('#mapBench'), /Sam is here: change it on the live stage, on your turn/);
    await pick(cellar);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    assert.match(await p.textContent('#banner'), /Preparing “Cellar” — Sam is in “Hall”/);
    assert.match(await p.getAttribute('#modePrep', 'class'), /\bon\b/);
    assert.equal(await p.locator('#foot #benchBack2').count(), 1, 'no End turn: the way back instead');
    await x.shot('bench-open');
    const skull = await put('skull');
    s = await x.stateWhere((st) => st.bench && st.bench.scene.entities.some((e) => e.id === skull), 'the copy saved by itself');
    assert.ok(!s.scenes.find((d) => d.id === cellar).scene.entities.some((e) => e.id === skull), 'the map has none of it yet');
    /* the Player sees nothing of it */
    const ps = await P.state();
    assert.equal(ps.bench, undefined, 'the Player is not told of the workbench');
    assert.ok(!ps.scene.entities.some((e) => e.id === skull));
    assert.equal(await q.locator(`#stage .ent[data-id="${skull}"]`).count(), 0);
    /* a reload keeps the workbench */
    await p.reload();
    await p.waitForSelector('#banner.benching');
    await p.waitForSelector(`#stage .ent[data-id="${skull}"]`);

    /* ---- the Player ends their turn: asked first, then the turn plays and the Director's begins, with its clock ---- */
    await P.end();
    await p.waitForSelector('#benchAsk');
    /* a reload meanwhile: the question is back by itself (the story knows the turn ended while the workbench was open) */
    await p.reload();
    await p.waitForSelector('#benchAsk');
    assert.match(await p.textContent('#benchAsk'), /Sam has ended their turn.*Your changes to “Cellar”/);
    s = await x.state();
    assert.deepEqual([s.whose, s.paused], ['director', true], 'the Director’s clock waits for the answer');
    await x.shot('bench-ask');
    await p.click('#benchSave');
    await p.waitForSelector('#banner:not(.benching)');
    s = await x.stateWhere((st) => !st.bench && st.scenes.find((d) => d.id === cellar).scene.entities.some((e) => e.id === skull), 'saved');
    assert.equal(s.paused, false, 'the Director’s turn runs on its clock');
    await x.cutDone(); // the Player's turn played
    await p.waitForSelector('.gopts');
    assert.equal(await p.locator(`#stage .ent[data-id="${skull}"]`).count(), 0, 'the live stage is back');
    assert.match(await p.textContent('#foot'), /End turn/);
    const lib = await x.until(async () => (await x.kept('campaigns')).find((c) => c.id === s.camp.id), { what: 'the campaign in the library' });
    assert.ok(
      lib.scenes.find((d) => d.id === cellar).scene.entities.some((e) => e.id === skull),
      'and the campaign in the library',
    );

    /* ---- Keep for later: the map marks it, Save / Load lists it, opening it again goes on from it ---- */
    await x.end();
    await P.stateWhere((st) => st.turn === 3, 'the Player’s turn');
    await x.cutDone();
    await p.click('#modePrep'); // the banner's switch picks a stage too
    await p.waitForSelector('#overview .mapboard');
    await pick(cellar);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    const candle = await put('candle');
    await P.end();
    await p.waitForSelector('#benchAsk');
    await p.click('#benchLater');
    s = await x.stateWhere((st) => !st.bench && st.later[cellar], 'kept for later');
    assert.ok(s.later[cellar].scene.entities.some((e) => e.id === candle));
    assert.ok(!s.scenes.find((d) => d.id === cellar).scene.entities.some((e) => e.id === candle), 'applied nowhere');
    await x.cutDone();
    await p.click('#overviewBtn');
    await p.waitForSelector(`.mapboard .node[data-node="${cellar}"] .editedbadge`);
    await x.shot('bench-map-edited');
    await p.click('#mapClose');
    await p.click('#saveLoadBtn');
    await p.waitForSelector(`#slLater .laterrow[data-later="${cellar}"]`);
    await x.shot('bench-kept-for-later');
    await p.click(`#slLater .laterrow[data-later="${cellar}"] button:has-text("Open in Preparation")`);
    await p.waitForSelector('#banner.benching');
    await p.waitForSelector(`#stage .ent[data-id="${candle}"]`); // it goes on from the copy kept for later
    await p.click('#benchBack'); // nothing changed: it just closes
    await p.waitForSelector('#banner:not(.benching)');
    assert.equal(await p.locator('#benchAsk').count(), 0, 'nothing changed: nothing to ask');
    assert.ok((await x.state()).later[cellar], 'still kept for later');

    /* ---- on the Director's own turn: their turn waits aside, and Discard forgets the changes ---- */
    const bucket = await put('bucket');
    await x.opt('Prepare another stage');
    await p.waitForSelector('#overview .mapboard');
    await pick(cellar);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    assert.equal(await p.locator(`#stage .ent[data-id="${bucket}"]`).count(), 0, 'the copy on the stage, not the turn');
    const crate = await put('crate');
    await x.stateWhere((st) => st.bench && st.bench.scene.entities.some((e) => e.id === crate), 'the crate saved');
    /* a reload: the changes are still changes (compared with the scene they were made to, not the copy as it reloaded) */
    await p.reload();
    await p.waitForSelector(`#stage .ent[data-id="${crate}"]`);
    await p.click('#benchBack2');
    await p.waitForSelector('#benchAsk');
    assert.match(await p.textContent('#benchAsk'), /Back to Directing/);
    await p.click('#benchDiscard');
    await p.waitForSelector('#banner:not(.benching)');
    s = await x.stateWhere((st) => !st.bench && !st.later[cellar], 'discarded, with the changes kept for later');
    await p.waitForSelector(`#stage .ent[data-id="${bucket}"]`); // the turn put aside is back
    const d = await p.evaluate(async () => (await import('/core/state.js')).app.draft);
    assert.ok(d.entities.some((e) => e.id === bucket) && d.sceneId === hall);
    await x.shot('bench-back');

    /* ---- travelling into a scene with changes kept for later: the Director says whether the story finds them ---- */
    await x.end();
    await P.stateWhere((st) => st.turn === 5, 'the Player’s turn');
    await x.cutDone();
    await p.click('#benchPick');
    await pick(cellar);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    const lantern = await put('lantern');
    const door = (await x.state()).scene.exits.find((e) => e.to === cellar);
    await P.cutDone();
    await q.click(`#stage .exit[data-exit="${door.id}"]`); // Sam heads for the cellar
    await P.end();
    await p.waitForSelector('#benchAsk');
    await p.click('#benchLater');
    await x.cutDone();
    await p.waitForSelector('#laterAsk');
    assert.match(await p.textContent('#laterAsk'), /Use the changes kept for later\?/);
    await x.shot('bench-travel-later');
    await p.click('#travelLater');
    await x.until(async () => (await p.evaluate(async () => (await import('/core/state.js')).app.draft.sceneId)) === cellar, {
      what: 'the story to travel to the cellar',
    });
    await p.waitForSelector(`#stage .ent[data-id="${lantern}"]`); // the changes kept for later are there
    s = await x.stateWhere((st) => !st.later[cellar] && st.scenes.find((e) => e.id === cellar).scene.entities.some((e) => e.id === lantern), 'used');
    P.p.close();

    /* ---- one person playing both sides: on the Director's turn only ---- */
    await x.start({ type: 'adventure', as: 'both' });
    await p.click('#overviewBtn');
    await p.waitForSelector('#overview .mapboard');
    await p.click('#mapNew');
    s = await x.stateWhere((st) => st.scenes.length === 1, 'the stage on the map');
    await p.click('.mapact:has-text("Room next door")'); // (the new scene is selected)
    s = await x.stateWhere((st) => st.scenes.length === 2, 'a room next door');
    const two = s.scenes[1].id;
    await pick(two);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    assert.match(await p.textContent('#foot'), /Back to Directing/);
    assert.match(await p.textContent('#benchEnd'), /End Director’s turn/, 'one person playing both sides ends the turn from the workbench too');
    const sent = await p.evaluate(async (turn) => {
      const r = await fetch(`/api/rooms/${location.hash.slice(1)}/act`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: localStorage.getItem('tf.token'), type: 'submit', turn, scene: {} }),
      });
      return r.status;
    }, 0);
    assert.equal(sent, 409, 'the story refuses a turn sent from the workbench');
    await put('barrel');
    await p.click('#benchEnd'); // asked first what becomes of the changes; then the live stage is back and the turn goes
    await p.waitForSelector('#benchAsk');
    assert.match(await p.textContent('#benchAsk'), /End Director’s turn.*Your changes to/);
    await p.click('#benchLater');
    await p.waitForSelector('#banner:not(.benching)');
    await x.side('Player');
    await x.cutDone();
    assert.ok((await x.state()).later[two], 'kept for later');
    assert.equal(await p.locator('#modePrep:disabled').count(), 1, 'on the Player’s turn: no workbench');
    const refused = await p.evaluate(async (id) => {
      const r = await fetch(`/api/rooms/${location.hash.slice(1)}/act`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: localStorage.getItem('tf.token'), type: 'benchOpen', sceneId: id }),
      });
      return r.status;
    }, two);
    assert.equal(refused, 403);

    /* ---- solo, the computer plays the hero: it waits while the workbench is open ---- */
    await x.start({ type: 'adventure', as: 'soloDirector' });
    await p.click('#overviewBtn');
    await p.waitForSelector('#overview .mapboard');
    await p.click('#mapNew');
    s = await x.stateWhere((st) => st.scenes.length === 1, 'the stage on the map');
    await p.click('.mapact:has-text("Room next door")');
    s = await x.stateWhere((st) => st.scenes.length === 2, 'a room next door');
    const far = s.scenes[1].id;
    await p.click('#mapClose');
    await x.end();
    await x.stateWhere((st) => st.turn === 1, 'the computer’s turn');
    await p.click('#benchPick');
    await pick(far);
    await p.click('#mapBench');
    await p.waitForSelector('#banner.benching');
    await new Promise((r) => setTimeout(r, 9000)); // (it would have played by now)
    s = await x.state();
    assert.deepEqual([s.turn, s.whose], [1, 'player'], 'the computer waits while the workbench is open');
    await p.click('#benchBack');
    await x.until(async () => (await x.state()).turn === 2, { timeout: 20000, what: 'then it plays its turn' });
  },
  { BOT_DELAY_MS: '7000' }, // the computer thinks for 7 seconds: time enough to open the workbench while it does
);
