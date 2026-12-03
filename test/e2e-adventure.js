// Adventure features, one person playing both sides: speech bubbles, asking the Player, active objects, use-item-on,
// tying, camera, enter, points, the scene map with exits and travel, and battles.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-ADVENTURE', 3128, async (t) => {
  const x = await t.open(),
    p = x.p;
  const { side, toPlayer, toDirector } = x;
  const ent = (slug) => `#stage .ent:has(img[src*="${slug}"])`;
  const thing = (label) => p.click(`.thingbtns button:has-text("${label}")`);
  const pos = x.entPos;
  const act = () => p.textContent('.strip.act');

  await x.start({ type: 'adventure', as: 'both' });
  await x.opt('Story settings');
  assert.match(await p.textContent('#panel .card'), /Adventure.*chosen when the story was created/s);
  await p.click('.chips button:has-text("Points")');
  await x.done();
  await x.add('mage');
  await x.done();
  assert.equal(await p.locator('#stage .ent').count(), 2);
  await p.click('#undoBtn');
  assert.equal(await p.locator('#stage .ent').count(), 1, 'undo takes the last change back');
  await x.add('mage');
  await p.click('[data-lay="1"]');
  assert(Number(await p.evaluate(() => document.querySelector('#stage .ent.sel').style.zIndex)) > 3000, 'brought to the front');
  await p.click('[data-lay="-1"]');
  assert(
    await p.evaluate(() => {
      const e = document.querySelector('#stage .ent.sel'),
        b = e.getBoundingClientRect();
      return Number(e.style.zIndex) < 0 && e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
    }),
    'sent behind all, it is still seen in front of the room',
  );
  await p.click('[data-lay="0"]');
  await x.done();
  // tie a sword to the hero: it is drawn where the hero is, and follows
  await x.add('ritual dagger');
  await thing('Tie to');
  const heroAt = await pos('#stage .ent.hero');
  await p.locator('#stage .ent.hero').click({ force: true }); // the carrier is picked by a tap on the stage
  await p.waitForSelector('[data-layer=front].on');
  assert(await p.locator(ent('dagger') + '.sel').count(), 'the dagger stays selected, not the hero it was tied to');
  assert.deepEqual(await pos('#stage .ent.hero'), heroAt, 'the tapped hero stays where it was');
  await p.click('[data-layer=back]');
  await p.click('[data-layer=front]');
  await x.done();
  await x.done();
  let [hx, hy] = await pos('#stage .ent.hero'),
    [sx, sy] = await pos(ent('dagger'));
  assert(Math.abs(sx - hx) < 0.3 && Math.abs(sy - hy) < 0.3, 'the tied sword sits with the hero');
  // an active object
  // a clickable thing is made right on the stage: add it, make it clickable, name it, choose what can be done with it
  await x.add('treasure chest');
  assert.equal(await p.getAttribute(ent('chest'), 'data-name'), '', 'a new thing has no name until the Director gives it one');
  await thing('clickable');
  await p.click('#activeToggle');
  await p.fill('#activeName', 'Old chest');
  await p.click('#farToggle'); // this one answers from anywhere on the stage (reach is tried in e2e-touch)
  assert.match(await p.textContent('#farToggle'), /anywhere/);
  await x.done();
  await x.done();
  assert.equal(await p.locator('#stage .ent').count(), 4, 'hero, tied sword, mage and chest are on stage');
  {
    const b = await p.locator(ent('chest')).boundingBox(),
      st = await p.locator('#stage').boundingBox(); // keep the chest near the middle, in view of the zoomed camera later
    await p.mouse.move(b.x + b.width / 2, b.y + b.height - 4);
    await p.mouse.down();
    await p.mouse.move(st.x + st.width * 0.62, st.y + st.height * 0.62, { steps: 8 });
    await p.mouse.up();
    await p.click('.gdone'); // dragging the chest opened its tools
  }
  await toPlayer();

  /* ---- active object: name on hover, verbs on click ---- */
  assert.equal(await p.getAttribute(ent('chest'), 'data-name'), 'Old chest');
  // point and click: pick an action, then what it is about — a thing, or a spot ("here")
  await p.click('#actionsBtn');
  assert.equal(await p.locator('.verbgrid button').count(), 10);
  await p.click('[data-verb="Look at"]');
  await p.click(ent('chest'));
  assert.match(await act(), /Look at Old chest/);
  {
    const b = await p.locator('#stage').boundingBox();
    await p.click('#actionsBtn');
    await p.click('[data-verb="Push"]');
    await p.mouse.click(b.x + b.width * 0.12, b.y + b.height * 0.25);
  }
  await p.waitForSelector('#stage .pointmark');
  assert.match(await act(), /Push here/);
  await p.click('#pointClear');
  assert.equal(await p.locator('#stage .pointmark').count(), 0);
  assert.equal(await p.locator('#pointClear').count(), 0);
  await p.click(ent('chest'));
  await p.waitForSelector('#verbs');
  assert.match(await p.textContent('#verbs'), /Old chest.*Look at.*Use.*Open/s);
  await p.click('#verbs button:has-text("Open")');
  assert.match(await act(), /Open Old chest/);
  await x.walk(0.5, 0.9);
  [sx, sy] = await pos(ent('dagger'));
  [hx, hy] = await x.heroPos();
  assert(Math.abs(sx - hx) < 0.3 && Math.abs(sy - hy) < 0.3, 'the sword walked along with the hero');
  await p.evaluate(() => {
    window.__gap = 0;
    window.__moved = 0;
    const x0 = parseFloat(document.querySelector('#stage .ent.hero').getBoundingClientRect().x);
    setInterval(() => {
      const h = document.querySelector('#stage .ent.hero').getBoundingClientRect(),
        s = document.querySelector('#stage .ent:has(img[src*="dagger"])').getBoundingClientRect();
      window.__gap = Math.max(window.__gap, Math.hypot(h.x - s.x, h.y - s.y));
      window.__moved = Math.max(window.__moved, Math.abs(h.x - x0));
    }, 30);
  });
  await toDirector();
  {
    const g = await p.evaluate(() => [window.__gap, window.__moved]);
    assert(g[0] < 90, `the sword stayed in the hero’s hand while the walk was replayed (gap ${g[0]}px, hero moved ${g[1]}px)`);
  }
  assert.match(await p.textContent('.card.told'), /Open Old chest/);
  let sc = await x.last();
  assert.equal(sc.point.verb, 'Open');
  assert(sc.entities.find((e) => e.id === sc.point.id).active);

  /* ---- speech bubbles belong to their step and do not survive a turn change ---- */
  await x.opt('Someone speaks');
  await p.click('#panel .grid button >> nth=1');
  await p.fill('#panel .line', 'It is locked.');
  await x.done();
  assert.match(await p.textContent('#stage .bubbles'), /It is locked/);
  await p.click('#nextStep');
  assert.equal(await p.textContent('#stage .bubbles'), '', 'a new step starts without the old line');
  /* ---- ask for a roll; give an item; points; camera; enter ---- */
  await x.opt('Ask Player');
  await x.opt('Roll a die');
  await p.fill('#askText', 'Can you pick the lock?');
  await p.click('[data-dc="4"]');
  await x.done();
  await x.add('brass key');
  await thing('Give to');
  await x.opt('Award points');
  await p.click('[data-pts="10"]');
  await p.fill('#panel input', 'Good idea');
  await x.done();
  assert.match(await p.textContent('#points'), /10/);
  await x.opt('Camera');
  await p.click('[data-zoom="2"]');
  await x.done();
  assert.equal(
    await p.evaluate(() => getComputedStyle(document.querySelector('#stage .camframe')).display),
    'block',
    'the Director sees a frame, not a zoomed stage',
  );
  await x.opt('Move or animate');
  await p.click('#panel .grid button >> nth=1');
  await x.opt('Enter from the left');
  await p.evaluate(() => {
    window.__seen = { award: false, zoom: false, cardInFilm: false };
    setInterval(() => {
      if (document.querySelector('#stage .awardov').textContent.includes('+10')) window.__seen.award = true;
      if (/scale\(2\)/.test(document.querySelector('#stage .world').style.transform)) window.__seen.zoom = true;
      const card = document.querySelector('#check .checkcard');
      if (card && card.offsetParent && /\bcut\b/.test(document.querySelector('#stage').className)) window.__seen.cardInFilm = true;
    }, 40);
  });
  await toPlayer();
  assert.deepEqual(
    await p.evaluate(() => window.__seen),
    { award: true, zoom: true, cardInFilm: false },
    'the award and the zoom were shown; the skill check waited until the turn had played',
  );
  sc = await x.last();
  assert.equal(sc.steps.length, 1);
  assert.equal(sc.steps[0].entities.find((e) => e.say).say, 'It is locked.');
  assert(!sc.entities.some((e) => e.say), 'the line is gone in the next step');
  assert(sc.tracks[0].pts[1] < 0, 'the mage enters from outside the screen');
  assert.equal(sc.cam.z, 2);
  assert.equal(sc.award.n, 10);
  assert.equal(sc.sheet.points, 10);
  assert.equal(sc.ask.kind, 'roll');
  assert.equal(sc.sheet.inv.length, 1);
  // the Player: roll as asked, and use the key ON the chest (clicks still land right while zoomed in)
  // the turn opens on the skill check card: what it is for, what is needed; backing out returns to the turn
  await p.waitForSelector('#check .checkcard');
  assert.match(await p.textContent('#check'), /Can you pick the lock\?.*You need 4 or more on a d6/s);
  await p.click('#checkBack');
  await p.waitForSelector('#check', { state: 'hidden' });
  assert.match(await p.textContent('.askbox'), /You backed out/);
  // first use the key ON the chest (clicks still land right while zoomed in), then roll after all
  await p.click('#sheet .chip.item');
  await p.click(ent('chest'));
  assert.match(await act(), /Use .* on Old chest/s);
  await p.click('.askbox button'); // a die tumbles and lands
  await p.click('#checkRoll');
  await p.waitForSelector('#check .tumble.landed .die');
  assert.match(await p.textContent('#check .verdict'), /success|not enough/);
  // the result stands for three seconds, then the turn goes back to the Director by itself
  await side('Director');
  await x.cutDone();
  sc = await x.last();
  assert.equal(sc.roll.by, 'player');
  assert.equal(sc.roll.sides, 6);
  assert.deepEqual(sc.answer, { kind: 'roll', dc: 4 });
  assert(sc.use && sc.target);
  assert.match(
    await p.textContent('.card.told'),
    new RegExp(`on Old chest.*rolls ${sc.roll.value} \\(d6\\) — ${sc.roll.value >= 4 ? 'success' : 'fails'}`, 's'),
  );
  assert(!sc.entities.some((e) => e.say), 'no speech bubble survives the turn change');
  /* the key used ON the chest: the Director is asked about the use, and what it does to the chest is staged — never
     whether the hero takes the chest; nor once the use is answered */
  assert.match(await p.textContent('.card.ask:has-text("is it used up")'), /What it does to Old chest: show it on the stage/);
  const takeIt = () => p.locator('.card.ask button:has-text("Yes, they take it")').count();
  assert.equal(await takeIt(), 0, 'no offer to give the chest to the hero');
  /* a thing nobody named is told by its picture: "Pick up the key rack", not "Pick up this" */
  assert.deepEqual(
    await p.evaluate(async () =>
      (await import('/stage/render.js'))
        .actionParts({ entities: [{ id: 'k', asset: 'p:key-rack' }], sheet: { inv: [] }, point: { verb: 'Pick up', id: 'k' } })
        .map((r) => r[1]),
    ),
    ['Pick up the key rack'],
  );

  /* ---- ask: go to a place ---- */
  await p.click('.card.ask button:has-text("No, they keep it")');
  assert.equal(await takeIt(), 0, 'the use answered, the chest is still not offered');
  await x.opt('Camera');
  await p.click('[data-zoom="1"]');
  await x.done();
  await x.opt('Ask Player');
  await x.opt('Go to a place');
  await p.click('#addPlace');
  await p.click('#addPlace');
  await x.done();
  await toPlayer();
  assert.equal(await p.locator('#stage .place').count(), 2);
  await p.click('#stage .place >> nth=1');
  await p.waitForFunction(() => /back/.test((document.querySelector('#walkBtn') || {}).textContent || ''));
  await x.still();
  [hx, hy] = await x.heroPos();
  const place2 = (await x.last()).ask.places[1]; // (a new place is marked on free floor, away from everybody)
  assert(Math.abs(hx - place2.x) < 0.03 && Math.abs(hy - place2.y) < 0.03, `the hero walked to the chosen place (${hx}, ${hy})`);
  await p.click('#actionsBtn');
  await p.click('[data-verb="Attack"]');
  {
    const b = await p.locator(ent('chest')).boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height - 4);
  }
  await toDirector();
  sc = await x.last();
  assert.deepEqual(sc.answer, { kind: 'place', label: 'Place 2' });
  assert.match(await p.textContent('.card.told'), /goes to Place 2/);
  assert(sc.point && sc.point.id, 'the action points at the chest');
  assert.equal(sc.point.verb, 'Attack');
  assert.match(await p.textContent('.card.told'), /Attack Old chest/);
  /* ---- ask: pick a target; then give up an item ---- */
  await x.opt('Ask Player');
  await x.opt('Pick a target');
  await p.click('#panel > .grid button >> nth=0');
  await x.done();
  await toPlayer();
  await p.click('.askbox .choices button');
  await toDirector();
  sc = await x.last();
  assert.equal(sc.answer.kind, 'target');
  assert.equal(sc.answer.verb, 'Attack');
  assert(sc.target);
  assert.match(await p.textContent('.card.told'), /Attack: /);
  await x.opt('Ask Player');
  await x.opt('Give up an item');
  await x.done();
  await toPlayer();
  await p.click('.askbox .choices button');
  await toDirector();
  sc = await x.last();
  assert.equal(sc.answer.kind, 'discard');
  assert.equal(sc.sheet.inv.length, 0);
  assert.match(await p.textContent('.card.told'), /discards/);

  /* ---- the map: connect two prepared scenes, travel through an exit ---- */
  await x.opt('Map');
  await p.click('#mapNew'); // the stage is kept as a scene on the map, twice
  await p.click('#mapNew');
  await p.waitForSelector('.mapboard .node >> nth=1'); // the newest one is selected
  await p.click('#mapDup');
  assert.equal(await p.locator('.mapboard .node').count(), 3, 'duplicated on the map');
  await p.click('#mapDel');
  await p.click('#askYes'); // asked first, in the game's own question card (and for a while after, ↶ Undo brings it back)
  await p.waitForFunction(() => document.querySelectorAll('.mapboard .node').length === 2);
  assert.equal(await p.locator('.mapboard .node').count(), 2, 'and deleted again');
  await p.click('.mapboard .node >> nth=0');
  await p.click('#mapLink');
  await p.click('.mapboard .node >> nth=1');
  await p.waitForSelector('.mapboard line', { state: 'attached' });
  assert.match(await p.textContent('.benchtools'), /Connections \(1\).*Scene [12] ⇄ Scene [12]/s);
  await p.click('.conn button:has-text("Unlocked")');
  await p.waitForSelector('.mapboard line.locked', { state: 'attached' });
  await p.click('.conn button:has-text("Locked")');
  await x.shot('a-1-workshop-exit');
  await p.click('#mapUse'); // directing, the story goes there in the step being made (preparing: "Edit")
  await p.waitForSelector('#storymap', { state: 'hidden' });
  assert.match(await p.textContent('#stage .exit'), /Scene 2/);
  await toPlayer();
  await p.click('#stage .exit');
  await p.waitForFunction(() => /back/.test((document.querySelector('#walkBtn') || {}).textContent || ''));
  assert.match(await act(), /heads for Scene 2/);
  await x.still();
  await toDirector();
  assert.match(await p.textContent('.card.ask'), /heads for “Scene 2”/);
  await p.click('#travelYes');
  assert.match(await p.textContent('.gevents'), /Travelling to “Scene 2”/);
  assert.match(await p.textContent('.card.told'), /heads for Scene 2/, 'the last-turn card still says what the Player did');
  await p.evaluate(() => {
    window.__travel = '';
    setInterval(() => {
      const c = document.querySelector('#stage .cardov');
      if (c.classList.contains('travel') && c.textContent) window.__travel = c.textContent;
    }, 40);
  });
  await x.end();
  await side('Player');
  if (t.shots) await p.waitForTimeout(900); // the travel card, for the picture
  await x.shot('a-2-traveling');
  await x.cutDone();
  assert.match(await p.evaluate(() => window.__travel), /Travelling to\s+Scene 2/);
  sc = await x.last();
  assert.equal(sc.travel, 'Scene 2');
  assert.equal(sc.exits.length, 1);
  assert.equal(sc.exits[0].label, 'Scene 1');
  const hero = () => sc.entities.find((e) => e.id === sc.heroId);
  const beside = await p.evaluate(async (x) => (await import('/shared/campaign.js')).besideSign(x), sc.exits[0]);
  assert(Math.hypot(hero().x - beside.x, hero().y - beside.y) < 0.08, 'the hero arrives at the way back, beside its sign (clear of it)');
  assert(
    sc.entities.some((e) => e.tie),
    'the tied sword travelled along',
  );

  /* (battles have a test of their own: e2e-battle.js) */
});
