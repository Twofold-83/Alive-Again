// Cut scenes: the Director writes letters over the stage (a page written out letter by letter), chains them in the
// steps of a turn, keeps the chain on the shelf as a cut scene, and plays it in a later turn — then the stage is as it
// was, or stays as the cut scene left it. The Player watches the pages being written; the shelf keeps the cut scene on
// this device, for any story.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-CUTSCENE', 3154, async (t) => {
  const x = await t.open(),
    p = x.p;
  const draft = () =>
    p.evaluate(async () => {
      const { app } = await import('/core/state.js');
      return JSON.parse(JSON.stringify(app.draft));
    });
  const letter = async (text, paper) => {
    await x.opt('Mood');
    await x.opt('A letter');
    await p.fill('#letterText', text);
    if (paper) await p.click(`#letterPapers [data-paper="${paper}"]`);
    assert.equal(await p.getAttribute('#letterPreview', 'data-paper'), paper || 'letter', 'the page is shown as it will be');
    assert.match(await p.textContent('#letterPreview .sheet'), new RegExp(text.slice(0, 12)));
    await x.done();
  };

  await x.start({ type: 'adventure', as: 'both' });
  await x.add('treasure chest');
  await x.done();
  await p.click('#foot button.go'); // the story begins
  await x.side('Player');
  await x.cutDone();
  await x.toDirector();

  /* ---- a chain of letters, step by step ---- */
  await letter('Dear Anna,\nI write in haste. The key is under the third stair.');
  assert.deepEqual((await draft()).letter, { text: 'Dear Anna,\nI write in haste. The key is under the third stair.', paper: 'letter' });
  await p.click('#nextStep');
  assert.equal((await draft()).letter, null, 'a letter belongs to its own step');
  await letter('ARRIVING TUESDAY STOP TELL NO ONE STOP', 'telegram');
  await p.click('#nextStep');
  await x.opt('Narrate');
  await p.fill('#panel .line', 'The ink is still wet.');
  await x.done();

  /* ---- kept on the shelf as a cut scene ---- */
  await p.click('#cutKeep');
  await p.fill('#askInput', 'The letters');
  await p.click('#askYes');
  await p.waitForSelector('#prep .preptile.cut[data-cut="The letters"]');
  {
    const cut = (await x.kept('shelf')).find((s) => s.cut);
    assert.equal(cut.name, 'The letters');
    assert.equal(cut.frames.length, 3, 'three steps');
    assert.equal(cut.frames[1].letter.paper, 'telegram');
    assert.equal(cut.frames[2].narration, 'The ink is still wet.');
  }
  /* it was only being prepared: the turn starts over, and something else happens in it */
  await p.click('#clearSteps');
  await p.click('#askYes');
  await p.waitForFunction(() => document.querySelectorAll('.stepchip').length === 1);
  await x.opt('Narrate');
  await p.fill('#panel .line', 'A quiet evening.');
  await x.done();
  await x.toPlayer();
  await x.toDirector();

  /* ---- played in a later turn: then the stage is as it was ---- */
  await x.opt('Narrate');
  await p.fill('#panel .line', 'A knock at the door.');
  await x.done();
  await p.click('#prep .preptile.cut .pick');
  await p.click('#cutBack');
  {
    const d = await draft();
    assert.equal(d.steps.length, 4, 'what was being made, then the three steps of the cut scene');
    assert.equal(d.steps[0].narration, 'A knock at the door.');
    assert.equal(d.steps[1].letter.paper, 'letter');
    assert.equal(d.steps[2].letter.paper, 'telegram');
    assert.equal(d.letter, null, 'and the stage as it was, to go on from');
    assert.ok(
      d.entities.some((e) => /chest/.test(e.asset)),
      'with everything on it',
    );
  }
  /* the Player watches the pages being written */
  await p.click('#foot button.go');
  await p.waitForSelector('#stage .letterov:not([hidden])', { timeout: 60000 });
  await p.waitForFunction(() => /Dear Anna/.test(document.querySelector('#stage .letterov .ink').textContent), null, { timeout: 30000 });
  assert.equal(await p.getAttribute('#stage .letterov', 'data-paper'), 'letter');
  await x.shot('cutscene-letter');
  await p.waitForSelector('#stage .letterov[data-paper="telegram"]:not([hidden])', { timeout: 60000 });
  await p.waitForFunction(() => /ARRIVING TUESDAY/.test(document.querySelector('#stage .letterov .ink').textContent), null, { timeout: 30000 });
  await x.shot('cutscene-telegram');
  await x.side('Player');
  await x.cutDone();
  assert.equal(await p.locator('#stage .letterov:not([hidden])').count(), 0, 'the page is gone when the turn has played');
  {
    const s = await x.state();
    assert.equal(s.scene.steps.length, 3, 'the stage ends as it was: the cut scene’s last step is the turn’s last');
    assert.equal(s.scene.narration, 'The ink is still wet.');
    assert.equal(s.scene.steps[2].letter.text, 'ARRIVING TUESDAY STOP TELL NO ONE STOP');
    assert.match(await p.textContent('.recap'), /Dear Anna/, 'what was written can be read again');
  }
  await x.toDirector();

  /* ---- played to stay: the stage is as the cut scene's last step left it ---- */
  await p.click('#prep .preptile.cut .pick');
  await p.click('#cutStay');
  {
    const d = await draft();
    assert.equal(d.steps.length, 3, 'nothing was being made: only the cut scene');
    assert.equal(d.narration, '', 'the next step starts from where it ended');
  }

  /* ---- it is this device's: there in another story too ---- */
  await p.reload();
  await p.waitForSelector('#prep .preptile.cut[data-cut="The letters"]');
});
