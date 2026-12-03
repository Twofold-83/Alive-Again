// Dialogue trees: the Director builds one for a being and test-reads it; the Player talks to the being — pre-set
// answers move on at once, their own words go to the Director, who leads them to a line (changing it first), the
// conversation goes on, Leave closes it; the told card shows what was said; a saved game keeps the trees.
// One person playing both sides; then two browsers and a phone.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-DIALOGUE', 3168, async (t) => {
  const x = await t.open(),
    p = x.p;
  const { side, toPlayer } = x;
  await x.start({ type: 'adventure', as: 'both' });

  /* ---- the Director: a being, and a conversation for it ---- */
  await x.add('innkeeper');
  const keeper = await p.evaluate(() => window.__lastAdded);
  await p.fill('#thingName', 'Old keeper');
  await p.click('.thingbtns button:has-text("Dialogue")');
  await p.click('#dlgNew');
  await p.waitForSelector('#dlgNodes .dlgnode.open');
  await p.fill('#dlgLine', 'Welcome, stranger. Mind the steps.');
  await p.click('#dlgAddAnswer');
  await p.fill('.dlganswer >> nth=0 >> input', 'Who are you?');
  await p.selectOption('.dlganswer >> nth=0 >> select', '+'); // leads to a new line, which opens
  await p.waitForFunction(() => document.querySelectorAll('#dlgNodes .dlgnode').length === 2);
  await p.fill('#dlgLine', 'I keep the lighthouse. Nobody else would.');
  await p.click('#dlgAddAnswer');
  await p.fill('.dlganswer >> nth=0 >> input', 'Tell me more.');
  await x.shot('dlg-editor');
  await p.selectOption('.dlganswer >> nth=0 >> select', { index: 1 }); // back to line 1
  // line 1: a second answer that ends it, and own words allowed
  await p.click('#dlgNodes .dlgnode >> nth=0 >> [data-open]');
  await p.click('#dlgAddAnswer');
  await p.fill('.dlganswer >> nth=1 >> input', 'Goodbye.');
  await p.click('#dlgFree');
  await p.waitForSelector('#dlgFree.on');
  await p.fill('.dlgnode.open .dlgnote', 'He lies about the key.');
  let s = await x.stateWhere(
    (st) =>
      st.dialogue.length === 1 && st.dialogue[0].nodes.length === 2 && st.dialogue[0].nodes[0].note && st.dialogue[0].nodes[0].answers.length === 2,
    'the tree to be kept',
  );
  const tree = s.dialogue[0],
    [hi, me] = tree.nodes;
  assert.equal(tree.speaker, keeper);
  assert.deepEqual(
    hi.answers.map((a) => [a.text, a.to]),
    [
      ['Who are you?', me.id],
      ['Goodbye.', 'end'],
    ],
  );
  assert.deepEqual([me.answers[0].to, hi.free, tree.start], [hi.id, true, hi.id]);
  assert.equal(s.camp.dialogue.length, 1, 'kept with the campaign');
  /* the test-read: the box as the Player will see it */
  await p.click('#dlgTry');
  await p.waitForSelector('#talk.try.ready');
  assert.match(await p.textContent('#talk .dlgline'), /Welcome, stranger/);
  await x.shot('dlg-tryread');
  await p.click('#talk [data-answer]:has-text("Who are you?")');
  await p.waitForFunction(() => /lighthouse/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  await p.click('#talkTryEnd');
  await p.waitForSelector('#talk', { state: 'detached' });
  /* a change typed a moment before the turn ends is saved first: playing both sides, the seat goes with the turn */
  const sent = [],
    onAct = (r) => /\/act$/.test(r.url()) && sent.push(JSON.parse(r.postData() || '{}').type);
  p.on('request', onAct);
  await p.fill('.dlgnode.open .dlgnote', 'He lies about the key. And the lamp.');
  await p.click('.gback');
  await p.click('.gback');
  await p.waitForSelector('.gopts');
  await x.end();
  await side('Player');
  p.off('request', onAct);
  assert.ok(sent.includes('dialogue') && sent.lastIndexOf('dialogue') < sent.indexOf('submit'), `the tree goes before the turn: ${sent}`);
  assert.match((await x.state()).dialogue[0].nodes[0].note, /And the lamp/, 'the last change of the tree is kept');
  await x.cutDone();

  /* ---- the Player walks up to the keeper and talks to it: the box, at once ---- */
  const [kx, ky] = await x.entPos(keeper);
  await x.walk(Math.min(0.9, kx + 0.11), ky);
  await p.locator(`#stage .ent[data-id="${keeper}"]`).click({ force: true });
  await p.click('.clickmenu button:has-text("Talk to")');
  await p.waitForSelector('#talk.play.ready');
  assert.match(await p.textContent('#talk .dlgname'), /Old keeper/i);
  assert.match(await p.textContent('#talk .dlgline'), /Welcome, stranger/);
  await x.shot('dlg-player');
  const boxTop = () => p.evaluate(() => Math.round(document.querySelector('#talk .dlgbox').getBoundingClientRect().top));
  const top1 = await boxTop();
  await p.click('#talk [data-answer]:has-text("Who are you?")');
  await p.waitForFunction(() => /lighthouse/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  assert(Math.abs((await boxTop()) - top1) <= 1, 'the box stays where it was, whatever is said in it');
  await x.shot('dlg-player-2');
  await p.keyboard.press('1'); // Tell me more: back to line 1
  await p.waitForFunction(() => /Welcome/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  assert.equal(await p.evaluate(() => document.querySelector('#banner').textContent.includes('Player')), true, 'still the Player’s turn');
  /* their own words: the turn goes to the Director */
  await p.click('#talkFree');
  await p.fill('#talkSay', 'Can I borrow your boat?');
  assert.match(
    await p.textContent('#talk'),
    /your action for the turn: you decide where it leads on your Director’s turn/,
    'one person on both sides',
  );
  await x.shot('dlg-own');
  await p.click('#talkSend');
  await side('Director');
  await x.cutDone();

  /* ---- the Director's turn opens on their words ---- */
  await p.waitForSelector('#dlgRoute');
  assert.match(await p.textContent('#dlgRoute'), /Can I borrow your boat\?/);
  assert.match(await p.textContent('#dlgRoute .dlglog'), /Who are you\?.*lighthouse/s, 'the conversation so far');
  await x.shot('dlg-route');
  // lead it to line 2, and change what they hear first
  await p.click(`#dlgRoutes [data-route="${me.id}"]`);
  await p.waitForSelector(`#dlgRoutes [data-route="${me.id}"].on`);
  await p.fill('#dlgQuick', 'My boat? It sank years ago.');
  s = await x.stateWhere((st) => st.dialogue[0].nodes[1].line === 'My boat? It sank years ago.', 'the quick edit to be kept');
  await toPlayer();
  /* ---- the Player: the box again, on that line ---- */
  await p.waitForSelector('#talk.play.ready');
  assert.match(await p.textContent('#talk .dlgline'), /It sank years ago/);
  assert.match(await p.textContent('#talk .dlgheard'), /Can I borrow your boat\?/, 'their own words stand above the answer');
  assert.equal(await p.locator('#stage .stinger').count(), 0, 'the box opens once the turn’s cue has gone');
  s = await x.state();
  assert.equal(s.scene.talk.node, me.id);
  // on, and out: Tell me more → line 1 → Goodbye ends it
  await p.click('#talk [data-answer]:has-text("Tell me more")');
  await p.waitForFunction(() => /Welcome/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  await p.click('#talk [data-answer]:has-text("Goodbye")');
  await p.waitForSelector('#talk', { state: 'detached' });
  assert.equal(await p.locator('#talk .dlgbubble').count(), 0, 'no bubble is left behind');
  /* talking again, and Leave */
  await p.locator(`#stage .ent[data-id="${keeper}"]`).click({ force: true });
  await p.click('.clickmenu button:has-text("Talk to")');
  await p.waitForSelector('#talk.play.ready');
  await p.click('#talkLeave');
  await p.waitForSelector('#talk', { state: 'detached' });
  await x.end();
  await side('Director');
  await x.cutDone();
  /* the told card: what was said, at once */
  s = await x.state();
  assert.deepEqual(
    s.scene.talked.map((r) => r.q || (r.open ? 'open' : r.left ? 'left' : '')),
    ['Tell me more.', 'Goodbye.', 'open', 'left'],
  );
  assert.match(await p.textContent('#panel .card.told'), /“Goodbye.” — the conversation with Old keeper ends/);
  await x.shot('dlg-told');
  /* the menu's Dialogue trees opens the list of them all, even after a being's own tree was open */
  await p.locator(`#stage .ent[data-id="${keeper}"]`).click({ force: true });
  await p.click('.thingbtns button:has-text("Dialogue")');
  await p.waitForSelector('#dlgNodes');
  for (let i = 0; i < 4 && (await p.locator('.gback').count()); i++) await p.click('.gback');
  assert.match(await p.textContent('.gopt:has-text("Dialogue trees")'), /1 conversation —/, 'one conversation, not “1 conversations”');
  await x.opt('Dialogue trees');
  await p.waitForSelector('#dlgList');
  await p.click('.gback');

  /* ---- a saved game keeps the trees ---- */
  const save = await p.evaluate(async () => {
    const r = await fetch(`/api/rooms/${location.hash.slice(1)}/act`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: localStorage.getItem('tf.token'), type: 'saveGame', name: 'Lighthouse' }),
    });
    return (await r.json()).save;
  });
  assert.equal(save.camp.dialogue[0].nodes[1].line, 'My boat? It sank years ago.');
  const y = await t.open();
  await y.p.goto(t.base);
  const back = await y.p.evaluate(async (g) => {
    const r = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: localStorage.getItem('tf.token'), type: 'adventure', restore: g }),
    });
    return r.json();
  }, save);
  await y.join(back.code); // the token that restored it holds the Director's seat
  await y.p.waitForSelector('.gopts');
  await y.opt('Dialogue trees');
  await y.p.waitForSelector('#dlgList [data-tree]');
  assert.match(await y.p.textContent('#dlgList'), /Old keeper/);

  /* ---- two browsers: the Director at a computer, the Player on a phone ---- */
  const dir = await t.open(),
    D = dir.p;
  const code2 = await dir.start({ type: 'adventure', as: 'director', name: 'Mia' });
  const ph = await t.open({ device: 'iPhone 13' }),
    P = ph.p;
  await ph.join(code2, 'Sam');
  await D.waitForFunction(() => /Begin/.test(document.querySelector('#foot button.go').textContent));
  await dir.add('ghost');
  const ghost = await D.evaluate(() => window.__lastAdded);
  await D.fill('#thingName', 'Pale lady');
  await D.click('.thingbtns button:has-text("Dialogue")');
  await D.click('#dlgNew');
  await D.fill('#dlgLine', 'You can see me? Then listen, before the candle dies.');
  await D.fill('.dlgnode.open .dlgnote', 'She wants the ring back.');
  await D.click('#dlgFree');
  await D.click('#dlgAddAnswer');
  await D.fill('.dlganswer >> nth=0 >> input', 'Who are you?');
  await D.selectOption('.dlganswer >> nth=0 >> select', '+');
  await D.waitForFunction(() => document.querySelectorAll('#dlgNodes .dlgnode').length === 2);
  await D.fill('#dlgLine', 'Nobody, now.');
  await D.click('#dlgAddAnswer');
  await D.fill('.dlganswer >> nth=0 >> input', 'I am sorry.');
  await D.selectOption('.dlganswer >> nth=0 >> select', { index: 1 });
  await dir.stateWhere(
    (st) => st.dialogue.length === 1 && st.dialogue[0].nodes[1].answers.length === 1 && st.dialogue[0].nodes[1].answers[0].to !== 'end',
  );
  // she answers from anywhere on the stage
  await D.click('.gback');
  await D.click('.thingbtns button:has-text("Clickable")');
  await D.click('#farToggle');
  await D.click('.gdone');
  await dir.done();
  await dir.end();
  await P.waitForFunction(() => /End turn/.test(document.querySelector('#foot').textContent), null, { timeout: 30000 });
  await ph.cutDone();
  let ps = await ph.state();
  assert.deepEqual(
    ps.dialogue.map((tr) => tr.nodes[0].note),
    [''],
    'the Player is sent her tree, without the Director’s notes',
  );
  /* the Player, on a phone: the box is a sheet at the bottom of the screen */
  await P.locator(`#stage .ent[data-id="${ghost}"]`).tap({ force: true });
  /* the tap opens the menu and nothing else: the click a phone sends after it lands on whatever opened under the
     finger, and is not a choice (only a press that starts on the menu is) */
  await P.waitForSelector('.clickmenu');
  await P.evaluate(() =>
    document.querySelector('.clickmenu button').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })),
  );
  assert.equal(await P.locator('.clickmenu').count(), 1, 'the menu stays: the tap’s own click chose nothing');
  assert.equal(await P.locator('#talk.play').count(), 0);
  await P.tap('.clickmenu button:has-text("Talk to")');
  await P.waitForSelector('#talk.play.ready');
  const sheet = await P.locator('#talk .dlgbox').boundingBox(),
    vp = P.viewportSize();
  assert(sheet.x >= 0 && sheet.x + sheet.width <= vp.width + 1 && sheet.y + sheet.height <= vp.height + 1, 'the box is on the screen');
  const top = await P.locator('#stage').boundingBox();
  assert(sheet.y > top.y + top.height * 0.5, 'the stage stays in view above it');
  assert(await P.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'nothing sticks out sideways');
  assert((await P.locator('#talkLeave').boundingBox()).height >= 40, 'Leave is a thumb high');
  await ph.shot('dlg-phone');
  await P.tap('#talk [data-answer]:has-text("Who are you?")');
  await P.waitForFunction(() => /Nobody, now/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  await P.tap('#talk [data-answer]:has-text("I am sorry")');
  await P.waitForFunction(() => /candle/.test(document.querySelector('#talk .dlgline').textContent) && document.querySelector('#talk.ready'));
  await P.tap('#talkFree');
  await P.fill('#talkSay', 'Where is your ring?');
  assert.match(await P.textContent('#talk'), /your action for the turn: Mia decides where it leads/, 'the Player alone: the Director decides');
  await ph.shot('dlg-phone-own');
  /* the on-screen keyboard up (the window shrinks, the field scrolled into view): no bubble lies over the box */
  const full = P.viewportSize();
  await P.setViewportSize({ width: full.width, height: Math.round(full.height * 0.58) });
  await P.evaluate(() => document.activeElement.scrollIntoView({ block: 'nearest' }));
  await P.waitForTimeout(400);
  await ph.shot('dlg-phone-keyboard');
  const overBox = () =>
    P.evaluate(() => {
      const box = document.querySelector('#talk .dlgbox').getBoundingClientRect();
      return [...document.querySelectorAll('#talk .dlgbubble')]
        .filter((b) => !b.hidden && getComputedStyle(b).visibility !== 'hidden')
        .map((b) => [b.textContent, Math.round(b.getBoundingClientRect().bottom - box.top)])
        .filter(([, over]) => over > 1);
    });
  assert.deepEqual(await overBox(), [], 'no bubble over the dialogue box while typing');
  await P.setViewportSize(full);
  await P.waitForTimeout(300);
  assert.deepEqual(await overBox(), [], 'nor once the keyboard is down');
  await P.tap('#talkSend');
  await P.waitForSelector('#talk.wait');
  assert.match(await P.textContent('#talk .dlgwait'), /Mia is deciding how Pale lady answers/);
  /* the Director: a new line on the spot, and their words kept as an answer */
  await D.waitForSelector('#dlgRoute', { timeout: 30000 });
  await dir.cutDone();
  assert.match(await D.textContent('#dlgRoute'), /Where is your ring\?/);
  await dir.stateWhere((x2) => x2.aside && x2.paused, 'the clock to hold while the Director writes in a tree');
  await D.fill('#dlgNewLine', 'Under the floor. Where they put me.');
  await D.evaluate(async () => (await import('/story/redraw.js')).redraw('panel')); // drawn again: a drag on the stage, Undo…
  assert.equal(await D.inputValue('#dlgNewLine'), 'Under the floor. Where they put me.', 'a line being written survives a redraw');
  await D.click('#dlgUseNew');
  const st = await dir.stateWhere((x2) => x2.dialogue[0].nodes.length === 3, 'the new line');
  const first = st.dialogue[0].nodes[0];
  assert.deepEqual(
    first.answers.map((a) => a.text),
    ['Who are you?', 'Where is your ring?'],
    'their words are kept as an answer to choose next time',
  );
  assert.equal(first.answers[1].to, st.dialogue[0].nodes[2].id);
  await dir.end();
  await P.waitForFunction(() => /End turn/.test(document.querySelector('#foot').textContent), null, { timeout: 30000 });
  await ph.cutDone();
  await P.waitForSelector('#talk.play.ready');
  assert.match(await P.textContent('#talk .dlgline'), /Under the floor/);
  assert.match(await P.textContent('#talk .dlgheard'), /Where is your ring\?/, 'on a phone too');
  await P.tap('#talkLeave');
  await P.waitForSelector('#talk', { state: 'detached' });
  ps = await ph.state();
  assert.equal(ps.scene.talk.node, st.dialogue[0].nodes[2].id, 'until the turn is sent, the server keeps the conversation where it was');
});
