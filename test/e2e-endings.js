// Endings and variables: an ending made in the Campaign Overview (with a picture, a tint, a tune) ends the story — by a
// way out that leads to it, or by a step — and both sides see it once the last turn has played. Variables: a number
// shown to the Player and a flag that is not, changed on the Director's turn (Undo takes a change back); the Player's
// panel shows the number after the turn, and the Player is never told the flag. A test puts every variable back.
const assert = require('assert');
const { suite } = require('./lib');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP4z8DwHwyBNAMDAwMAZ/kH+a5lkwQAAAAASUVORK5CYII=', 'base64');

suite('E2E-ENDINGS', 3166, async (t) => {
  const x = await t.open(),
    p = x.p;
  const draft = () => p.evaluate(async () => (await import('/core/state.js')).app.draft);

  /* ================= a story with a Player: an ending, two variables ================= */
  const code = await x.start({ type: 'adventure', as: 'director', name: 'Mia' });
  const P = await t.open(),
    q = P.p;
  await P.join(code, 'Sam');
  await p.click('#overviewBtn');
  await p.click('#ovTab-endings');
  await p.click('#endNew');
  await p.fill('#endName', 'Escaped');
  await p.press('#endName', 'Tab');
  await p.fill('#endTitle', 'You made it out');
  await p.fill('#endText', 'The night is over.\nThe road is open.');
  await p.click('#endKind [data-kind=good]');
  await p.setInputFiles('#endEditor input[type=file]', { name: 'dawn.png', mimeType: 'image/png', buffer: PNG });
  await p.selectOption('#endMood', 'm:calm');
  let s = await x.stateWhere((st) => {
    const e = st.camp.endings[0];
    return (
      e &&
      e.name === 'Escaped' &&
      e.title === 'You made it out' &&
      e.kind === 'good' &&
      /^c:/.test(e.image) &&
      e.mood === 'm:calm' &&
      /road/.test(e.text)
    );
  }, 'the ending, whole');
  const escaped = s.camp.endings[0].id;
  await p.click('#endPreview');
  await p.waitForSelector('#ending.good.pic');
  assert.match(await p.textContent('#ending h2'), /You made it out/);
  await x.shot('ending-preview');
  await p.click('#endingClose');
  await p.waitForSelector('#ending', { state: 'detached' });
  await x.shot('overview-endings');

  await p.click('#ovTab-vars');
  await p.click('#varNew');
  s = await x.stateWhere((st) => st.camp.vars.length === 1, 'a variable');
  const gold = s.camp.vars[0].id;
  await p.fill(`#var-${gold}-name`, 'Gold');
  await p.fill(`#var-${gold}-start`, '5');
  await p.press(`#var-${gold}-start`, 'Tab');
  await p.click(`#var-${gold}-show`);
  await p.click('#varNew');
  s = await x.stateWhere((st) => st.camp.vars.length === 2, 'another');
  const lit = s.camp.vars[1].id;
  await p.click(`.ovvar[data-var="${lit}"] [data-kind=flag]`);
  await p.fill(`#var-${lit}-name`, 'Lantern lit');
  await p.press(`#var-${lit}-name`, 'Tab');
  s = await x.stateWhere(
    (st) =>
      JSON.stringify(st.camp.vars.map((v) => [v.name, v.kind, v.value, v.show])) ===
      JSON.stringify([
        ['Gold', 'num', 5, true],
        ['Lantern lit', 'flag', false, false],
      ]),
    'Gold (5, shown) and Lantern lit (no, not shown)',
  );
  /* their values now: part of the Director's turn */
  await p.fill(`#var-${gold}-now`, '12');
  await p.press(`#var-${gold}-now`, 'Tab');
  await p.click(`#var-${lit}-now`);
  await x.until(async () => {
    const d = await draft();
    return d.vars[gold] === 12 && d.vars[lit] === true;
  });
  await x.shot('overview-vars');
  await p.click('#mapClose');
  await p.click('#undoBtn'); // Undo takes the last change back: the lantern is out again
  assert.ok(!(await draft()).vars[lit], 'undone');
  await x.opt('Variables');
  await p.click(`#varNow-${lit}`);
  assert.equal((await draft()).vars[lit], true);
  await x.shot('vars-screen');
  await x.done();

  /* the turn: the Player is shown Gold, never the lantern */
  await x.end();
  await P.stateWhere((st) => st.turn === 1, 'the Player’s turn');
  await P.cutDone();
  await q.waitForSelector('#varsShown');
  assert.match(await q.textContent('#varsShown'), /Gold 12/);
  assert.doesNotMatch(await q.textContent('#panel'), /Lantern/);
  let ps = await P.state();
  assert.deepEqual(Object.keys(ps.scene.vars), [gold], 'the Player is sent only what they are shown');
  assert.deepEqual(
    ps.varsShown.map((v) => v.name),
    ['Gold'],
  );
  assert.equal(ps.camp, undefined);
  await P.shot('player-vars');

  /* ================= a way out that leads to an ending ================= */
  await P.end();
  await x.stateWhere((st) => st.turn === 2, 'the Director’s turn');
  await x.cutDone();
  await x.opt('Mood');
  await x.opt('Add an exit');
  await p.selectOption('#exitTo', `end:${escaped}`);
  assert.match(await p.textContent('#panel'), /Whoever goes through it ends the story/);
  await x.shot('exit-ending');
  await x.done();
  const door = (await draft()).exits.find((e) => e.to === `end:${escaped}`);
  assert.equal(door.label, 'Way out', 'the sign does not give the ending away (its name is the Director’s)');
  await x.end();
  await P.stateWhere((st) => st.turn === 3, 'the Player’s turn');
  await P.cutDone();
  await q.click(`#stage .exit[data-exit="${door.id}"]`); // Sam heads for it
  await P.end();
  await x.stateWhere((st) => st.turn === 4, 'the Director’s turn');
  await x.cutDone();
  assert.match(await p.textContent('#panel'), /the way to the ending “Escaped”/);
  await p.click('#travelYes');
  assert.equal((await draft()).ending, escaped);
  await x.end();
  /* both sides watch the turn, then the ending fills the screen */
  for (const [y, r] of [
    [x, p],
    [P, q],
  ]) {
    await r.waitForSelector('#ending.good');
    assert.match(await r.textContent('#ending h2'), /You made it out/);
    assert.ok(!/\bcut\b/.test(await r.getAttribute('#stage', 'class')), 'the turn has played first');
    await y.until(async () => /road is open/.test(await r.textContent('#ending .endwords')), { what: 'the words typed out' });
  }
  ps = await P.state();
  assert.deepEqual([ps.ended, ps.ending && ps.ending.name], [true, 'Escaped']);
  await q.waitForTimeout(1500); // (faded in)
  await P.shot('player-ending');
  /* bug T5: on a low window the ending scrolls — nothing is cut off above, and every button can be reached */
  await q.setViewportSize({ width: 844, height: 300 });
  const low = await q.evaluate(() => {
    const e = document.querySelector('#ending');
    return [document.querySelector('#ending .endkind').getBoundingClientRect().top >= 0, e.scrollHeight > e.clientHeight];
  });
  assert.deepEqual(low, [true, true], '“The End” shows at the top, the rest is scrolled to');
  await q.locator('#endingLeave').scrollIntoViewIfNeeded();
  assert.ok(await q.evaluate(() => document.querySelector('#endingLeave').getBoundingClientRect().bottom <= innerHeight));
  await q.click('#endingClose');
  await q.waitForSelector('#endingShow'); // the banner brings it back
  assert.match(await q.textContent('#banner'), /The End — “You made it out”/);
  await P.p.close();

  /* ================= the game was kept on this device after every turn: Continue offers it ================= */
  const auto = (await x.kept('games')).find((g) => g.id === `autosave:${code}`);
  assert.ok(auto && auto.auto === code && auto.turn === 4, 'kept by itself, as it stood after the last turn');
  await p.goto(t.base);
  await p.click('#continueGame');
  await p.waitForSelector('#savedGames h4:has-text("Kept by themselves")');
  await p.click(`#savedGames .row:has-text("(${code})") button:has-text("Both sides")`);
  await p.waitForSelector('.gopts');
  s = await x.state();
  assert.deepEqual([s.turn, s.camp.endings.map((e) => e.name)], [4, ['Escaped']], 'a new story at that turn, with the campaign');

  /* ================= a step ends the story ================= */
  await x.start({ type: 'adventure', as: 'director', name: 'Mia' });
  const P2 = await t.open(),
    q2 = P2.p;
  await P2.join(await p.evaluate(() => location.hash.slice(1)), 'Sam');
  await p.click('#overviewBtn');
  await p.click('#ovTab-endings');
  await p.click('#endNew');
  await p.fill('#endName', 'Caught');
  await p.fill('#endTitle', 'The lights go out');
  await p.click('#endKind [data-kind=bad]');
  s = await x.stateWhere((st) => st.camp.endings[0] && st.camp.endings[0].kind === 'bad' && st.camp.endings[0].title, 'the ending');
  const caught = s.camp.endings[0].id;
  await p.click('#mapClose');
  await x.opt('Narrate');
  await p.fill('#panel .line', 'Somewhere a door closes.');
  await x.done();
  await x.opt('Mood');
  await x.opt('Ending');
  await p.click(`#endPick [data-ending="${caught}"]`);
  await x.shot('mood-ending');
  await x.done();
  assert.equal((await draft()).ending, caught);
  await x.end();
  await q2.waitForSelector('#ending.bad');
  assert.ok(!/\bcut\b/.test(await q2.getAttribute('#stage', 'class')), 'the Player watched the turn first');
  assert.match(await q2.textContent('#ending h2'), /The lights go out/);
  await P2.p.close();

  /* ================= a test puts every variable back ================= */
  await x.start({ type: 'adventure', as: 'prep' });
  await p.click('#overviewBtn');
  await p.click('#ovTab-vars');
  await p.click('#varNew');
  s = await x.stateWhere((st) => st.camp.vars.length === 1, 'a variable');
  const coins = s.camp.vars[0].id;
  assert.equal(await p.locator(`#var-${coins}-now`).count(), 0, 'preparing: only starting values');
  await p.fill(`#var-${coins}-name`, 'Coins');
  await p.fill(`#var-${coins}-start`, '3');
  await p.press(`#var-${coins}-start`, 'Tab');
  await p.click(`#var-${coins}-show`);
  await x.stateWhere((st) => st.camp.vars[0].value === 3 && st.camp.vars[0].show, 'its starting value, shown to the Player');
  await p.click('#mapClose');
  await p.click('#testStart');
  await p.waitForSelector('#testStop');
  s = await x.stateWhere((st) => st.mode === 'test', 'the test');
  assert.equal(s.scene.vars[coins], 3, 'a test begins with the starting values');
  /* bug T4: the Player's side of the test shows the variables shown to the Player, as a Player sees them */
  await p.waitForSelector('#varsShown');
  assert.match(await p.textContent('#varsShown'), /Coins 3/);
  await x.shot('test-player-vars');
  await x.toDirector(); // (the stage was the Director's first turn: the Player's comes first)
  await x.opt('Variables');
  await p.click('.varrow .varstep button:has-text("+")');
  assert.equal((await draft()).vars[coins], 4);
  await x.done();
  await p.click('#overviewBtn');
  await p.click('#ovTab-vars');
  await p.click('#varNew');
  await x.stateWhere((st) => st.camp.vars.length === 2, 'a variable made in the test');
  await p.click('#mapClose');
  await x.toPlayer();
  await p.click('#testStop');
  s = await x.stateWhere((st) => st.mode === 'prep', 'the test over');
  assert.deepEqual(
    s.camp.vars.map((v) => [v.id, v.value]),
    [[coins, 3]],
    'the variables are as they were',
  );
});
