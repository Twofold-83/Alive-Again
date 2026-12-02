// One person playing both sides: step tools, playback order, Player modes, game movement, the level builder, Claude (stand-in), inventory.
const assert = require('assert');
const path = require('path');
const { suite } = require('./lib');

suite(
  'E2E-STEPS',
  3127,
  async (t) => {
    const x = await t.open(),
      p = x.p;
    const { side, toPlayer, toDirector } = x;
    const settings = async (...clicks) => {
      await x.opt('Story settings');
      for (const c of clicks) await p.click(c);
      await x.done();
    };
    const narrate = async (text) => {
      await x.opt('Narrate');
      assert.equal(await p.inputValue('#panel .line'), '');
      await p.fill('#panel .line', text);
      await x.done();
    };
    const stage = () => p.locator('#stage').boundingBox();

    await x.start({ type: 'adventure', as: 'both' });
    const right = await p.locator('#right').boundingBox(),
      st0 = await stage();
    assert(right.x >= st0.x + st0.width - 2, 'tool column to the right of the stage');
    assert.equal(await p.locator('.modesw').count(), 0, 'one Director screen, no mode switch');

    /* ---- Narration mode ---- */
    await settings('[data-pmode=tell]');
    await x.add('mage');
    await x.done();
    await toPlayer();
    const [hx0] = await x.heroPos();
    await p.mouse.click(st0.x + 80, st0.y + st0.height - 60);
    assert.equal((await x.heroPos())[0], hx0, 'the stage does not respond in narration mode');
    assert.equal(await p.locator('#foot input').count(), 0);
    await p.fill('#tellBox', 'I ask the old man the way to the castle.');
    assert.equal(await p.textContent('.strip.act'), '');
    await toDirector();
    assert.match(await p.textContent('.card.told'), /way to the castle/);

    /* ---- steps: several things per step, any number of steps, played in order ---- */
    await x.opt('Mood');
    await x.opt('The weather');
    await p.click('[data-mark="weather=rain"]');
    await x.done(); // step 1: rain + narration together
    await narrate('It begins to rain.');
    await p.click('#nextStep');
    await narrate('The old man looks up.'); // step 2
    await p.click('#nextStep');
    await x.opt('Someone speaks');
    await p.click('#panel .grid button:not(.heroopt)');
    await p.fill('#panel .line', 'Follow the river.');
    await x.done(); // step 3
    await x.opt('Moment and sound');
    await p.click('[data-mark="burst=shake"]');
    await x.done();
    // reset step: only step 3 is undone
    await p.click('#resetStep');
    assert.equal(await p.textContent('#stage .bubbles'), '');
    assert.equal(await p.textContent('.strip.narr'), '', 'a narration belongs to its own step: step 3 starts without one');
    assert.equal(await p.locator('.stepchip').count(), 3, 'the two steps before it are kept (and this one)');
    assert.match(await p.textContent('.gtitle'), /Step 3/);
    await x.opt('Someone speaks');
    await p.click('#panel .grid button:not(.heroopt)');
    await p.fill('#panel .line', 'Follow the river.');
    await x.done();
    // go back to step 1: later steps are dropped (asked first, in the game's own card — No keeps them)
    await p.click('.stepchip >> nth=0');
    assert.match(await p.textContent('.askcard'), /Go back to step 1\?/);
    await p.click('#askNo');
    await p.waitForSelector('.askcard', { state: 'detached' });
    assert.equal(await p.locator('.stepchip').count(), 3, 'No: nothing changes');
    await p.click('.stepchip >> nth=0');
    await p.click('#askYes');
    assert.match(await p.textContent('.gtitle'), /Step 1/);
    assert.match(await p.textContent('.strip.narr'), /begins to rain/);
    assert.equal(await p.locator('.stepchip').count(), 1);
    // clear steps: the turn starts over
    await p.click('#clearSteps'); // (no earlier step: nothing to ask)
    assert.equal(await p.textContent('.strip.narr'), '');
    assert.equal(await p.evaluate(() => document.querySelector('#stage .weather').className), 'weather');
    assert(await p.textContent('.card.told'), 'the Player’s request is still shown');
    // an empty step cannot be added
    await p.click('#nextStep');
    assert.match(await p.textContent('.gtitle'), /Step 1/);
    // now build nine steps
    const lines = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.', 'Eight.'];
    await x.opt('Mood');
    await x.opt('The weather');
    await p.click('[data-mark="weather=rain"]');
    await x.done();
    for (const l of lines) {
      await narrate(l);
      await p.click('#nextStep');
    }
    await x.opt('Someone speaks');
    await p.click('#panel .grid button:not(.heroopt)');
    await p.fill('#panel .line', 'Nine.');
    await x.done();
    assert.equal(await p.locator('.stepchip').count(), 9);
    await x.shot('s-1-nine-steps');
    await x.watch();
    await toPlayer();
    const seq = await x.seen();
    // the recording starts while the Director's own (final) view is still up: look only at what follows the first step's appearance
    const idx = [];
    let from = seq.findIndex((k) => k.includes('|One.|') && !k.includes('Nine.'));
    for (const want of [...lines.map((l) => '|' + l + '|'), 'Nine.']) {
      const i = seq.findIndex((k, n) => n >= from && k.includes(want));
      idx.push(i);
      from = i + 1;
      if (i < 0) break;
    }
    assert(idx.length === 9 && idx.every((i) => i >= 0), 'nine steps played in order: ' + JSON.stringify(idx) + ' ' + JSON.stringify(seq));
    assert(!seq.slice(idx[0], idx[7]).some((k) => k.includes('Nine.')), 'the last step did not show early');
    assert(seq[idx[0]].startsWith('w-rain'), 'rain and the first narration came together');
    let sc = await x.last();
    assert.equal(sc.steps.length, 8);
    assert.deepEqual(
      sc.steps.map((f) => f.narration),
      lines,
    );
    assert.equal(sc.steps[0].weather, 'rain');

    /* ---- limited will: must choose, may walk once ---- */
    await p.fill('#tellBox', 'I wait.');
    await toDirector();
    await settings('[data-pmode=limited]');
    assert.equal(await p.locator('[data-range]').count(), 0, 'no walking-distance options any more');
    await p.click('.card.ask button.primary');
    await x.opt('Pick one of these');
    await p.fill('input[placeholder="Choice 1"]', 'Follow the river');
    await p.fill('input[placeholder="Choice 2"]', 'Go back');
    await x.done();
    await toPlayer();
    assert(await p.isDisabled('#foot button.go'), 'cannot end the turn before choosing');
    await x.walk(0.8, 0.6);
    const [lx] = await x.heroPos();
    assert(Math.abs(lx - 0.8) < 0.02, 'limited will: the hero can walk');
    await p.click('#walkBtn');
    assert(Math.abs((await x.heroPos())[0] - lx) > 0.1, 'taking the walk back returns the hero');
    await x.walk(0.7, 0.6);
    await p.click('#foot .choices button:has-text("Go back")');
    await p.fill('#foot input', 'No thanks.');
    await toDirector();
    assert.match(await p.textContent('.card.told'), /walks (up to|a few steps|across the room)/, 'the Player’s walk is told');
    sc = await x.last();
    assert.equal(sc.action, 'Go back');
    assert(Math.abs(sc.entities.find((e) => e.id === sc.heroId).x - 0.7) < 0.02);

    /* ---- the scene workshop: build a level, prepare scenes, use them ---- */
    await settings('[data-pmode=free]');
    await x.opt('Build this room');
    await p.click('#roomPaint'); // walls and floor are painted on the stage itself
    const ws = await p.locator('#stage').boundingBox(),
      cw = ws.width / 16,
      ch = ws.height / 12;
    const cell = (cx, cy) => [ws.x + cw * (cx + 0.5), ws.y + ch * (cy + 0.5)];
    const tileBtn = (kind) => ({ click: () => p.click(`.grid.tiles[data-set=${kind}] button >> nth=0`) });
    const paintCol = async (x0, y0, y1) => {
      await p.mouse.move(...cell(x0, y0));
      await p.mouse.down();
      await p.mouse.move(...cell(x0, y1), { steps: (y1 - y0) * 4 + 2 });
      await p.mouse.up();
    };
    // floor everywhere, a wall across with a gap at the bottom, a solid crate
    await tileBtn('floor').click();
    await p.click('#paintFill');
    assert.match(await p.textContent('#paintCount'), /192 floor · 0 wall/);
    await tileBtn('wall').click();
    await paintCol(10, 0, 9);
    assert.match(await p.textContent('#paintCount'), /182 floor · 10 wall/);
    await x.done();
    await x.add('crate'); // any thing can be made solid, right where it is added
    await p.click('#viewRow [data-view=used]'); // a thing has hand-drawn pictures of itself used, and from the side
    assert.match(await p.getAttribute('#stage .ent.sel img', 'src'), /crate\.used\.png/);
    if (!(await p.locator('.thingbtns button.on:has-text("Solid")').count())) await p.click('.thingbtns button:has-text("Solid")'); // a crate blocks the way from the start
    const dragWs = async (sel, cx, cy) => {
      const b = await p.locator(sel).boundingBox();
      await p.mouse.move(b.x + b.width / 2, b.y + b.height - 3);
      await p.mouse.down();
      await p.mouse.move(...cell(cx, cy), { steps: 10 });
      await p.mouse.up();
    };
    await dragWs('#stage .ent.sel', 3, 5.4);
    await dragWs('#stage .ent.hero', 6, 5.4);
    await p.click('.gback'); // dragging the hero opened its tools
    await x.opt('Mood');
    await x.opt('The weather');
    await p.click('[data-mark="weather=fog"]');
    await x.done();
    await x.shot('s-3-workshop');
    // the stage is kept as a scene on the map; a second one by duplicating; the map is saved with the story
    await x.opt('Map');
    await p.click('#mapNew');
    await p.fill('#mapName', 'The river crossing');
    await p.click('#mapDup');
    assert.equal(await p.locator('.mapboard .node').count(), 2);
    await p.click('.mapboard .node >> nth=0');
    assert.equal(await p.inputValue('#mapName'), 'The river crossing');
    assert.equal(await p.locator('#wsBuild').count(), 0, 'there is no separate Build scene any more');
    await p.click('#mapClose');
    await p.waitForSelector('#storymap', { state: 'hidden' });
    // the whole campaign — the map with it — is saved in Save / Load, and can be put on a map again
    await p.click('#saveLoadBtn');
    await p.click('#slTab-campaigns');
    await p.fill('#campAsName', 'River');
    await p.click('#campSaveAs');
    await p.waitForSelector('#campList .myroom:has-text("River")'); // kept on the device a moment later
    assert.equal(await p.locator('#campList .myroom:has-text("River")').count(), 1);
    assert.match(JSON.stringify(await x.kept('campaigns')), /The river crossing/);
    await p.click('#slClose');
    assert.equal(await p.locator('#stage .level i').count(), 192);
    const saved = (await x.stateWhere((st) => st.scenes.length === 2 && st.scenes[0].name === 'The river crossing', 'the map to be kept')).scenes; // the map's changes reach the story one after another
    assert(saved[0].scene.level && saved[0].scene.entities.some((e) => e.solid));
    await x.opt('Mood');
    assert.match(await p.textContent('.gopt:has-text("Go to a scene from the map")'), /2 on the map/);
    await p.click('.gback');
    await toPlayer();
    const [px] = await x.heroPos();
    assert(Math.abs(px - 6.5 / 16) < 0.03, `the hero starts where the prepared scene says (${px})`);
    // pointing past the wall: the hero finds the gap and walks around. The Player speaks first, then walks: the replay keeps that order
    await p.fill('#foot input[placeholder^="Say"]', 'Off I go!');
    await x.walk(13.5 / 16, 5.5 / 12);
    await p.fill('#foot input[placeholder^="Free"]', 'Looks around');
    await p.evaluate(() => {
      window.__beats = [];
      let last = null;
      const add = (k) => {
        if (!window.__beats.includes(k)) window.__beats.push(k);
      };
      setInterval(() => {
        const st = document.querySelector('#stage');
        if (!/\bcut\b/.test(st.className)) {
          last = null;
          return;
        }
        const h = st.querySelector('.ent.hero'),
          x = h && h.style.left;
        if (last != null && x !== last) add('walk');
        last = x;
        if (st.querySelector('.bubbles').textContent.trim()) add('say');
        if (/Looks around/.test(st.querySelector('.strip.act').textContent)) add('act');
      }, 30);
    });
    let [qx, qy] = await x.heroPos();
    assert(Math.abs(qx - 13.5 / 16) < 0.03 && Math.abs(qy - 5.5 / 12) < 0.03, `the hero walked around the wall (${qx}, ${qy})`);
    await x.shot('s-4-walked-around');
    await toDirector();
    sc = await x.last();
    assert.deepEqual(sc.order, ['say', 'walk', 'act'], 'the order the Player did things in is kept');
    assert.deepEqual(await p.evaluate(() => window.__beats), ['say', 'walk', 'act'], 'and the replay shows it in that order');
    let tr = sc.tracks[0].pts;
    assert(tr.length >= 12, 'the walk has corners: ' + tr.length / 3 + ' points');
    let low = 0;
    for (let i = 0; i < tr.length; i += 3) low = Math.max(low, tr[i + 2]);
    assert(low > 10 / 12, `it went through the gap at the bottom (lowest point ${low})`);
    for (let i = 0; i < tr.length; i += 3)
      assert(!(Math.floor(tr[i + 1] * 16) === 10 && tr[i + 2] < 10 / 12), 'no point of the walk is inside the wall');
    // close the gap, on the stage, and stand the hero back on the left: now it cannot cross
    await x.opt('Build this room');
    await p.click('#roomPaint');
    await tileBtn('wall').click();
    await paintCol(10, 10, 11);
    await x.done();
    await dragWs('#stage .ent.hero', 6, 5.4);
    await p.click('.gback');
    await toPlayer();
    await x.walk(13.5 / 16, 5.5 / 12); // towards the far side
    [qx] = await x.heroPos();
    assert(qx < 10 / 16, `walled in: the hero stays on its side, as near as it can get (${qx})`);
    await p.click('#walkBtn');
    await toDirector();
    await x.opt('Build this room');
    await p.click('#roomPaint');
    await p.click('[data-tool=erase]');
    await p.mouse.click(...cell(10, 10)); // an erased tile is a hole: still not walkable
    await tileBtn('floor').click();
    await p.mouse.click(...cell(10, 11)); // a floor tile reopens the way
    await x.done();
    await toPlayer();
    await x.walk(3.5 / 16, 5.5 / 12); // straight at the solid crate
    [qx, qy] = await x.heroPos();
    assert(Math.hypot(qx - 3.5 / 16, (qy - 5.9 / 12) * 0.75) > 0.03 && qx < 6 / 16, `the hero stops beside the solid crate (${qx}, ${qy})`);
    await toDirector();
    sc = await x.last();
    assert(Math.abs(sc.entities.find((e) => e.id === sc.heroId).x - qx) < 0.01);
    // the server refuses a position inside a wall
    const code = await p.evaluate(() => location.hash.slice(1)),
      token = await p.evaluate(() => localStorage.getItem('tf.token'));
    await x.end();
    await side('Player');
    await x.cutDone();
    const turn = await p.evaluate(async () => (await (await fetch(`/api/rooms/${location.hash.slice(1)}/history`)).json()).history.length);
    await p.evaluate(
      async ([c, tk, tn]) => {
        await fetch(`/api/rooms/${c}/act`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: tk, type: 'submit', turn: tn, x: 10.5 / 16, y: 0.3, say: 'cheat' }),
        });
      },
      [code, token, turn],
    );
    await side('Director');
    await x.cutDone();
    sc = await x.last();
    assert.equal(sc.entities.find((e) => e.id === sc.heroId).say, 'cheat');
    assert(Math.abs(sc.entities.find((e) => e.id === sc.heroId).x - qx) < 0.01, 'the hero was not moved into the wall');

    /* ---- Claude (stand-in) fills a step; reaching for a thing and getting it ---- */
    await x.opt('Tell Claude');
    await p.fill('#panel textarea', 'A dragon bursts in');
    await x.done();
    await p.waitForSelector('.gevents:has-text("A dragon bursts in")');
    assert.equal(await p.locator('#stage .ent').count(), 4);
    await p.click('#resetStep');
    assert.equal(await p.locator('#stage .ent').count(), 3, 'reset step undoes what Claude staged');
    await x.add('brass key');
    const [kx, ky] = await p.evaluate(() => {
      const s = document.querySelector('.ent.sel').style;
      return [parseFloat(s.left) / 100, parseFloat(s.top) / 100];
    });
    await x.done();
    await toPlayer();
    const sp = await stage(); // the stage is a little taller for the Player: the Director's shelf is gone
    await p.click('#actionsBtn'); // point and click: pick the action, then the thing
    await p.click('[data-verb="Pick up"]');
    await p.mouse.click(sp.x + sp.width * kx, sp.y + sp.height * ky - 10);
    await p.waitForSelector('.ent.target');
    await toDirector();
    await p.click('.card.ask button.primary');
    assert.equal(await p.locator('#sheet .chip.item').count(), 1);
  },
  { DIRECTOR_AI: path.join(__dirname, 'fake-ai.js') },
);
