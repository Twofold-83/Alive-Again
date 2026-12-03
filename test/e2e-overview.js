// The Campaign Overview: every tab opens and edits the campaign (the map's start scene, the title, the hero's look,
// settings and what is locked in, a way's sign and its arrival point); the Player is never told how ways pair up or
// where arrivals stand; a story started from the campaign keeps what the campaign locked in. The map: one way to go
// to a scene, Enter on a card's button presses that button, renaming renames the signs, deleting asks (never the
// scene on the stage or in play) and can be undone, a ready-made place lands where the board is free; Undo keeps a
// way whole, and never takes back a change of the map (even after travelling); one way has no arrival point; the
// Player's turn waits behind the Overview; going to a scene travels.
const assert = require('assert');
const { suite, sleep } = require('./lib');

suite('E2E-OVERVIEW', 3163, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'prep' });

  /* ---- Map: two rooms next door, the START badge, Start here ---- */
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  assert.match(await p.textContent('#overview header'), /CAMPAIGN/);
  let s = await x.state();
  const A = s.scenes[0].id;
  await p.waitForSelector(`.mapboard .node[data-node="${A}"] .startbadge`);
  for (let i = 0; i < 2; i++) {
    if (!(await p.locator(`.mapboard .node.on[data-node="${A}"]`).count())) await p.click(`.mapboard .node[data-node="${A}"]`);
    await p.click('.mapact:has-text("Room next door")');
  }
  s = await x.stateWhere((st) => st.scenes.length === 3, 'two rooms next door');
  const [B, C] = s.scenes.filter((d) => d.id !== A).map((d) => d.id);
  /* bug T6: a room next door keeps a gap from its neighbour, so the way between them shows */
  const boxes = () =>
      p.$$eval('.mapboard .node', (ns) =>
        ns.map((n) => {
          const b = n.getBoundingClientRect();
          return { id: n.dataset.node, l: b.left, t: b.top, r: b.right, b: b.bottom };
        }),
      ),
    gap = (a, b) => Math.max(b.l - a.r, a.l - b.r, b.t - a.b, a.t - b.b);
  {
    const at = await boxes(),
      [a, b, c] = [A, B, C].map((id) => at.find((n) => n.id === id));
    assert(gap(a, b) >= 40 && gap(a, c) >= 40, `the rooms next door stand ${gap(a, b)} and ${gap(a, c)} px from their neighbour`);
  }
  await p.click(`.mapboard .node[data-node="${B}"]`);
  if (!(await p.locator(`.mapboard .node.on[data-node="${B}"]`).count())) await p.click(`.mapboard .node[data-node="${B}"]`);
  await p.click('#mapStart');
  await x.stateWhere((st) => st.camp.start === B, 'the story to begin in B');
  await p.waitForSelector(`.mapboard .node[data-node="${B}"] .startbadge`);
  await p.click(`.mapboard .node[data-node="${A}"]`);
  await p.click('#mapStart');
  await x.stateWhere((st) => st.camp.start === A, 'and in A again');
  const draft = () => p.evaluate(async () => (await import('/core/state.js')).app.draft);
  const pick = async (id) => {
    if (!(await p.locator(`.mapboard .node.on[data-node="${id}"]`).count())) await p.click(`.mapboard .node[data-node="${id}"]`);
    await p.waitForSelector(`.mapboard .node.on[data-node="${id}"]`);
  };
  /* one way to go to a scene ("Edit": there is no story to move while preparing); Enter on a button of the card
     presses that button — the map's own Enter would open the scene */
  await pick(C);
  assert.equal(await p.locator('#mapUse').count(), 0, 'no “Go there in the story” while preparing');
  await p.focus('#mapStart');
  await p.keyboard.press('Enter');
  await x.stateWhere((st) => st.camp.start === C, 'Enter on “Start here”: a story begins in C');
  assert.equal((await draft()).sceneId, A, 'and the stage stays in A');
  assert(await p.isVisible('#overview .mapboard'), 'the Overview stays open');
  await pick(A);
  await p.click('#mapStart');
  await x.stateWhere((st) => st.camp.start === A, 'A again');
  /* renaming a scene renames the signs that lead to it */
  await pick(C);
  await p.fill('#mapName', 'Cellar');
  await x.stateWhere(
    (st) =>
      st.scenes.find((d) => d.id === C).name === 'Cellar' && st.scenes.find((d) => d.id === A).scene.exits.find((e) => e.to === C).label === 'Cellar',
    'the sign in A that leads to C to be renamed with it',
  );
  assert.equal((await draft()).exits.find((e) => e.to === C).label, 'Cellar', 'on the stage too');
  /* bug T3: two scenes renamed one right after the other (the first name not sent yet): both names are kept */
  await pick(B);
  await p.fill('#mapName', 'Study X');
  await pick(C);
  await p.fill('#mapName', 'Cellar X');
  await x.stateWhere((st) => st.scenes.find((d) => d.id === C).name === 'Cellar X', 'the second name');
  s = await x.state();
  assert.equal(s.scenes.find((d) => d.id === B).name, 'Study X', 'the first name is kept too');
  await p.fill('#mapName', 'Cellar');
  await x.stateWhere((st) => st.scenes.find((d) => d.id === C).name === 'Cellar', 'Cellar again');
  /* deleting: never the scene on the stage; another is asked first, and for a while ↶ Undo brings it back, ways and all */
  await pick(A);
  await p.click('#mapDel');
  await p.waitForFunction(() => /on the stage: open another scene first/.test(document.querySelector('#toast').textContent));
  assert.equal(await p.locator('#askYes').count(), 0, 'not even asked');
  await pick(C);
  await p.click('#mapDel');
  await p.click('#askYes');
  await x.stateWhere(
    (st) => st.scenes.length === 2 && !st.scenes.find((d) => d.id === A).scene.exits.some((e) => e.to === C),
    'C gone, with its way',
  );
  await p.click('#ovUndo');
  await x.stateWhere(
    (st) =>
      st.scenes.some((d) => d.id === C && d.scene.exits.some((e) => e.to === A)) &&
      st.scenes.find((d) => d.id === A).scene.exits.some((e) => e.to === C),
    'C back, with both ends of its way',
  );
  await x.until(async () => (await draft()).exits.some((e) => e.to === C), { what: 'its sign back on the stage' });

  /* ---- the name, in the header ---- */
  await p.fill('#ovName', 'The Long Night');
  await p.press('#ovName', 'Enter');
  await x.stateWhere((st) => st.camp.name === 'The Long Night', 'the new name');
  await p.waitForFunction(() => /“The Long Night”/.test(document.querySelector('#banner').textContent));

  /* ---- Title ---- */
  await p.click('#ovTab-title');
  await p.fill('#infoTitle', 'The Long Night');
  await p.fill('#infoText', 'Stay until morning.');
  await x.stateWhere((st) => st.info.title === 'The Long Night' && st.info.text === 'Stay until morning.', 'the title screen');

  /* ---- Hero: a new look from the character maker, which every scene shows ---- */
  await p.click('#ovTab-hero');
  assert.match(await p.textContent('#heroCard'), /Strength\s*10/);
  await p.click('#heroLook');
  await p.waitForSelector('.dollgrid button');
  await p.click('.dollgrid button >> nth=5');
  await p.click('#dollAct0'); // Use this look
  await p.waitForSelector('#heroCard .doll');
  s = await x.stateWhere((st) => /^d:/.test(st.camp.hero.asset), 'the campaign’s hero to be the doll');
  const doll = s.camp.hero.asset;
  assert.equal(s.scene.entities.find((e) => e.id === s.scene.heroId).asset, doll, 'the hero on the stage too');
  /* the starting stats and items, in the tab itself (no Level up: nothing to level up before the story begins) */
  await p.click('#heroSheet');
  await p.waitForSelector('#heroSheetCard');
  assert.doesNotMatch(await p.textContent('#heroSheetCard'), /Level up/);
  assert(
    (await p.textContent('#heroSheetCard')).includes(`“Give to ${(await x.state()).names.player}”`),
    'no items yet: the note quotes the thing’s button as it reads',
  );
  await p.click('#heroSheetCard [data-attr=str] button:has-text("+")');
  await p.waitForFunction(() => document.querySelector('#heroSheetCard [data-attr=str] .attrval').textContent === '11');
  await x.until(async () => (await draft()).sheet.attrs.str === 11, { what: 'the hero to start with Strength 11' });

  /* ---- Settings: limited will, locked in; changes on stages kept ---- */
  await p.click('#ovTab-settings');
  await p.click('#ovSettings [data-pmode=limited]');
  await x.stateWhere((st) => st.rules.player === 'limited', 'limited will');
  await p.click('#lock-player');
  await p.waitForSelector('#lock-player.on');
  await p.check('#keepSets');
  await p.click('#lock-keepSets');
  s = await x.stateWhere((st) => st.camp.locks.player && st.camp.locks.keepSets && st.settings.keepSets, 'the locks and the setting');
  assert.match(await p.textContent('#lock-player'), /Locked in/);

  /* ---- Ways between scenes: A's end of A ⇄ C hidden; A's end of A ⇄ B gets an arrival point, dragged on the stage ---- */
  await p.click('#ovTab-ways');
  assert.equal(await p.locator('.ovway').count(), 2);
  const endIn = (sc, to) => s.scenes.find((d) => d.id === sc).scene.exits.find((e) => e.to === to);
  const toB = endIn(A, B),
    toC = endIn(A, C);
  await p.click(`.ovway[data-way="${toC.id}"] .ovend[data-end="${toC.id}"] button:has-text("Sign shown")`);
  await x.stateWhere((st) => st.scenes.find((d) => d.id === A).scene.exits.find((e) => e.id === toC.id).hidden, 'the sign to be hidden');
  await p.waitForSelector(`.ovend[data-end="${toC.id}"] button:has-text("Sign hidden")`);
  await p.click(`.ovend[data-end="${toB.id}"] button:has-text("Show on stage")`);
  await p.waitForSelector('#exitArrive');
  assert.match(await p.getAttribute('#exitArrive button:has-text("Beside the sign")', 'class'), /\bon\b/);
  const mark = p.locator(`#stage .arrivemark[data-arrive="${toB.id}"]`);
  assert.match(await mark.textContent(), /in from/);
  {
    const m = await mark.boundingBox(),
      st = await p.locator('#stage').boundingBox(),
      [mx, my] = [m.x + m.width / 2, m.y + m.height / 2];
    await p.mouse.move(mx, my);
    await p.mouse.down();
    await p.mouse.move(st.x + st.width * 0.62, st.y + st.height * 0.72, { steps: 8 });
    await p.mouse.up();
  }
  await p.waitForSelector('#exitArrive button.on:has-text("Here")');
  s = await x.stateWhere((st) => {
    const e = st.scenes.find((d) => d.id === A).scene.exits.find((y) => y.id === toB.id);
    return e.arrive && Math.abs(e.arrive.x - 0.62) < 0.03 && Math.abs(e.arrive.y - 0.72) < 0.03;
  }, 'the arrival point, saved in the scene');
  assert(await p.locator(`#stage .arrivemark.set[data-arrive="${toB.id}"]`).count(), 'the mark shows where it was put');
  /* one way: nobody comes in by it, so it has no arrival point — nor a mark on the stage */
  await p.click('#exitBack button:has-text("One way")');
  await p.waitForSelector('#exitArrive', { state: 'detached' });
  assert.equal(await p.locator(`#stage .arrivemark[data-arrive="${toB.id}"]`).count(), 0, 'no mark for a way nobody comes in by');
  await x.stateWhere((st) => st.scenes.find((d) => d.id === B).scene.exits.find((e) => e.to === A).hidden, 'the end in B hidden and locked');
  await p.click('#exitBack button:has-text("Both ways")');
  await p.waitForSelector('#exitArrive button.on:has-text("Here")'); // (the arrival point it had is back)
  await x.stateWhere((st) => !st.scenes.find((d) => d.id === B).scene.exits.find((e) => e.to === A).hidden, 'both ways again');
  await x.done();
  /* the signs the rooms next door put on the stage are whole on it */
  assert(
    await p.evaluate(() => {
      const s = document.querySelector('#stage').getBoundingClientRect();
      return [...document.querySelectorAll('#stage .exit')].every((e) => {
        const b = e.getBoundingClientRect();
        return b.left >= s.left - 1 && b.right <= s.right + 1 && b.top >= s.top - 1 && b.bottom <= s.bottom + 1;
      });
    }),
    'every sign whole on the stage',
  );
  /* Undo takes back where an exit leads together with the end it made there: a way never has only one end */
  await x.opt('Mood');
  await x.opt('Add an exit');
  await p.selectOption('#exitTo', B);
  await x.stateWhere((st) => st.scenes.find((d) => d.id === B).scene.exits.length === 2, 'its end made in B');
  await p.click('#undoBtn');
  await x.stateWhere((st) => st.scenes.find((d) => d.id === B).scene.exits.length === 1, 'Undo: the end in B goes with it');
  await p.click('#undoBtn'); // and the new sign itself
  await x.until(async () => (await draft()).exits.length === 2, { what: 'the stage’s two signs, as before' });

  /* ---- a ready-made place lands where the board is free: no scene under another ---- */
  await p.click('#overviewBtn');
  await p.click('#ovTab-map');
  if (await p.locator('.mapboard .node.on').count()) await p.click('.mapboard .node.on'); // (the places are offered with no scene chosen)
  await p.click('#scn-house');
  await x.stateWhere((st) => st.scenes.length === 11, 'the eight rooms of the old house');
  await p.waitForFunction(() => document.querySelectorAll('.mapboard .node').length === 11);
  {
    const board = await p.locator('.mapboard').boundingBox(),
      nodes = await p.$$eval('.mapboard .node', (ns) => ns.map((n) => n.getBoundingClientRect()).map((b) => [b.left, b.top, b.right, b.bottom]));
    for (const [i, a] of nodes.entries()) {
      assert(
        a[0] >= board.x - 1 && a[1] >= board.y - 1 && a[2] <= board.x + board.width + 1 && a[3] <= board.y + board.height + 1,
        'inside the board',
      );
      for (const b of nodes.slice(i + 1)) assert(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], 'no scene under another');
    }
  }
  await p.click('#mapClose');

  /* ---- Close-ups: the list ---- */
  await p.click('#overviewBtn');
  await p.click('#ovTab-closeups');
  await p.waitForSelector('#ovCloseups');
  await p.click('#mapClose');
  await p.waitForSelector('#overview', { state: 'hidden' });
  /* Story settings: the title is in the Overview now */
  await x.opt('Story settings');
  assert.equal(await p.locator('#panel #infoTitle').count(), 0);
  await p.click('#toOverview');
  await p.waitForSelector('#ovTab-title.on');
  await p.click('#mapClose');
  await p.click('#campQuickSave'); // and into the library
  await p.waitForFunction(() => /is saved in “The Long Night”/.test(document.querySelector('#toast').textContent));
  const [lib] = (await x.kept('campaigns')).filter((c) => c.name === 'The Long Night');
  assert(lib && lib.locks.player && lib.hero.asset === doll && lib.start === A, 'the library has it all');

  /* ================= a story started from the campaign, with a Player ================= */
  await p.goto(t.base);
  await p.click('#typeAdventure');
  await p.waitForSelector('#startRow:not([hidden])');
  await p.selectOption('#startWith', lib.id);
  await p.click('#newDirector');
  await p.waitForSelector('.gopts');
  const code = await p.evaluate(() => location.hash.slice(1));
  const P = await t.open();
  await P.join(code);
  await P.p.waitForSelector('#foot .status');
  s = await x.state();
  assert.equal(s.scene.sceneId, A, 'it begins in the start scene');
  assert.deepEqual(s.scene.exits.map((e) => e.id).sort(), [toB.id, toC.id].sort(), 'the Director sees both signs');
  const ps = await P.state();
  assert.deepEqual(
    ps.scene.exits.map((e) => e.id),
    [toB.id],
    'the Player is not told of the hidden sign',
  );
  assert(!('arrive' in ps.scene.exits[0]) && !('pair' in ps.scene.exits[0]), 'nor how ways pair up, nor where arrivals stand');
  assert.equal(ps.camp, undefined, 'nor anything of the campaign as a whole');
  /* what the campaign locked in stays */
  assert.equal(s.rules.player, 'limited');
  await x.opt('Story settings');
  assert(await p.isDisabled('#panel [data-pmode=free]'), 'how the Player plays is greyed');
  assert.match(await p.textContent('#panel'), /Locked by the campaign/);
  const r = await p.evaluate(async (rules) => (await import('/core/net.js')).act('settings', { rules: { ...rules, player: 'free' } }), s.rules);
  assert.deepEqual(r.locked, ['player'], 'the story refuses it');
  assert.equal((await x.state()).rules.player, 'limited');
  await p.click('.gback');
  await p.click('#overviewBtn');
  await p.click('#ovTab-settings');
  assert(await p.isDisabled('#lock-player'), 'locks are set where the campaign is prepared');
  assert(await p.isDisabled('#ovSettings [data-pmode=free]'));
  assert(await p.isChecked('#keepSets'), 'changes on stages kept, as the campaign says');
  assert(await p.isDisabled('#keepSets'));

  /* ---- directing: the scene the story is in cannot be deleted from the map ---- */
  await p.click('#ovTab-map');
  await pick(A);
  await p.click('#mapDel');
  await p.waitForFunction(() => /The story is in “.*”: travel elsewhere first/.test(document.querySelector('#toast').textContent));
  assert.equal(await p.locator('#askYes').count(), 0, 'not even asked');
  await p.click('#mapClose');

  /* ---- the Player ends their turn while the Director is in the Overview: it waits until they are back to watch it ---- */
  await x.end();
  await P.stateWhere((st) => st.whose === 'player', 'the Player’s turn');
  await x.cutDone();
  await p.click('#overviewBtn');
  await P.cutDone();
  await P.walk(0.3, 0.7);
  await P.end();
  await p.waitForSelector('#ovTurn:has-text("ended their turn")');
  await x.stateWhere((st) => st.whose === 'director' && st.aside, 'the Director’s clock to wait while the Overview covers the turn');
  assert.doesNotMatch(await p.getAttribute('#stage', 'class'), /\bcut\b/, 'nothing plays behind the Overview');
  await p.click('#ovWatch');
  await p.waitForSelector('#overview', { state: 'hidden' });
  await p.waitForFunction(() => /\bcut\b/.test(document.querySelector('#stage').className)); // the Player's turn plays now
  await x.cutDone();

  /* ---- directing: a change of the map is no step of the stage — Undo back across a travel keeps it (the way between A
     and B removed on the map while the stage is in C, neither of its scenes) ---- */
  {
    const named = (st, id) => st.scenes.find((d) => d.id === id).name,
      ab = (scenes) => [
        scenes.find((d) => d.id === A).scene.exits.some((e) => e.to === B),
        scenes.find((d) => d.id === B).scene.exits.some((e) => e.to === A),
      ];
    await p.click('#overviewBtn');
    await p.click('#ovTab-map');
    await pick(C);
    await p.click('#mapUse');
    await p.waitForSelector('#overview', { state: 'hidden' });
    await x.until(async () => (await draft()).sceneId === C, { what: 'the stage in C' });
    await p.click('#overviewBtn');
    await p.click('#ovTab-map');
    await pick(A);
    s = await x.state();
    const row = new RegExp(`^(${named(s, A)} ⇄ ${named(s, B)}|${named(s, B)} ⇄ ${named(s, A)})$`);
    await p
      .locator('.conn')
      .filter({ has: p.locator('span.grow', { hasText: row }) })
      .locator('button.danger')
      .click();
    await x.stateWhere((st) => !ab(st.scenes).some(Boolean), 'the way between A and B removed on the map');
    await p.click('#mapClose');
    await p.click('#undoBtn'); // the travel taken back: the stage in A again
    await x.until(async () => (await draft()).sceneId === A, { what: 'the stage back in A' });
    assert(!(await draft()).exits.some((e) => e.to === B), 'the way removed on the map is not back on the stage');
    const mine = await p.evaluate(async () => (await import('/core/state.js')).app.S.scenes);
    assert.deepEqual(ab(mine), [false, false], 'nor on the map: Undo brought back no end of it');
    await sleep(500);
    assert.deepEqual(ab((await x.state()).scenes), [false, false], 'nor in the story');
    /* the way again, for what follows */
    await p.click('#overviewBtn');
    await p.click('#ovTab-map');
    await pick(A);
    await p.click('#mapLink');
    await p.click(`.mapboard .node[data-node="${B}"]`);
    await x.stateWhere((st) => ab(st.scenes).every(Boolean), 'A and B connected again');
    await p.click('#mapClose');
  }

  /* ---- directing: going to a scene from the map travels there — the "Travelling to" card, the hero by the way in ---- */
  await p.click('#overviewBtn');
  await p.click('#ovTab-map');
  await pick(B);
  await p.click('#mapUse');
  await p.waitForSelector('#overview', { state: 'hidden' });
  {
    const d = await draft(),
      name = (await x.state()).scenes.find((y) => y.id === B).name,
      hero = d.entities.find((e) => e.id === d.heroId),
      at = await p.evaluate(async ([sc, from]) => (await import('/shared/campaign.js')).arrival(sc, from, null), [d, A]);
    assert.equal(d.sceneId, B);
    assert.equal(d.travel, name, 'the same “Travelling to” card as through a door');
    assert(Math.hypot(hero.x - at.x, hero.y - at.y) < 0.02, 'the hero arrives by the way in from where the story was');
    await x.end();
    await P.stateWhere((st) => st.whose === 'player' && st.scene.sceneId === B, 'the Player in B');
    assert.equal((await P.last()).travel, name);
  }
  await P.p.close();

  /* ---- bug T6: a ready-made place keeps its distance from the scenes already there (the ways between them show) ---- */
  await p.setViewportSize({ width: 1920, height: 1080 }); // (a board with room for it)
  await x.start({ type: 'adventure', as: 'prep' });
  await p.click('#overviewBtn');
  await p.waitForSelector('#overview .mapboard');
  {
    await pick((await x.state()).scenes[0].id);
    await p.click('.mapact:has-text("Room next door")');
    await x.stateWhere((st) => st.scenes.length === 2, 'a room next door');
    if (await p.locator('.mapboard .node.on').count()) await p.click('.mapboard .node.on');
    const there = (await x.state()).scenes.map((d) => d.id);
    await p.click('#scn-mine');
    await p.waitForFunction(() => document.querySelectorAll('.mapboard .node').length === 6);
    const at = await boxes(),
      was = at.filter((n) => there.includes(n.id)),
      near = Math.min(...at.filter((n) => !was.includes(n)).flatMap((n) => was.map((w) => gap(n, w))));
    assert(near >= 40, `the lost mine stands ${near} px from the scenes already there`);
  }
});
