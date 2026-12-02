// The stage between and during turns: no talk box is left once a turn has played (or was skipped); only a move the
// Director chose travels across the stage, everything else changes at once; a thing held in a hand moves with the
// hand exactly — while a pose swings, and in a battle.
const assert = require('assert');
const { suite, sleep } = require('./lib');

/** Drag a thing on the stage (by its feet) to (fx, fy), fractions of the stage. */
async function drag(p, sel, fx, fy) {
  const b = await p.locator(sel).boundingBox(),
    st = await p.locator('#stage').boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height - 3);
  await p.mouse.down();
  await p.mouse.move(st.x + st.width * fx, st.y + st.height * fy, { steps: 8 });
  await p.mouse.up();
}
/** Everything that talks on the stage right now: bubbles, narration, what the other side did, notes. */
const talk = (y) =>
  y.p.evaluate(() => {
    const st = document.querySelector('#stage'),
      shown = (el) => !!el && !el.hidden && el.textContent.trim() !== '';
    return {
      bubbles: st.querySelectorAll('.bubble').length,
      narr: st.querySelector('.strip.narr').textContent,
      act: st.querySelector('.strip.act').textContent,
      told: shown(st.querySelector('.toldov')),
      fight: shown(st.querySelector('.fightmsg')),
      note: !!document.querySelector('#reaction'),
    };
  });
const silent = { bubbles: 0, narr: '', act: '', told: false, fight: false, note: false };
/** Record, on every frame, where the given things are drawn (the middle of their box, in fractions of the world). */
const record = (y, ids) =>
  y.p.evaluate((ids) => {
    window.__pos = Object.fromEntries(ids.map((id) => [id, []]));
    cancelAnimationFrame(window.__posRaf);
    const tick = () => {
      const w = document.querySelector('#stage .world').getBoundingClientRect();
      for (const id of ids) {
        const el = document.querySelector(`#stage .ent[data-id="${id}"]`);
        if (!el) continue;
        const b = el.getBoundingClientRect();
        window.__pos[id].push([+((b.x + b.width / 2 - w.x) / w.width).toFixed(4), +((b.y + b.height - w.y) / w.height).toFixed(4)]);
      }
      window.__posRaf = requestAnimationFrame(tick);
    };
    tick();
  }, ids);
const recorded = (y) => y.p.evaluate(() => (cancelAnimationFrame(window.__posRaf), window.__pos));
/** The distinct places a thing was drawn at (to the nearest 0.002 of the stage). */
const places = (list) => [...new Set(list.map(([x, y]) => `${Math.round(x * 500)},${Math.round(y * 500)}`))];

/** Change the Director's draft in the page (what the menus would do), and draw it. */
const stageIt = (y, fn, arg) =>
  y.p.evaluate(
    async ([src, arg]) => {
      const { app } = await import('/core/state.js');
      const { rebuild } = await import('/story/draft.js');
      const { newEntity } = await import('/shared/scene-model.js');
      const { holdAs } = await import('/story/hold.js');
      new Function('d', 'newEntity', 'holdAs', 'arg', src)(app.draft, newEntity, holdAs, arg);
      rebuild();
    },
    [`(${fn})(d, newEntity, holdAs, arg)`, arg],
  );

/** In the page, on every frame: where the foot of what a figure holds is, seen from its hand in the arm's own frame
 * (in pixels of the figure), and the arm's angle. */
const watchGrip = (y, dollId, heldId) =>
  y.p.evaluate(
    ([dollId, heldId]) => {
      window.__grip = [];
      cancelAnimationFrame(window.__gripRaf);
      const probe = (parent, css) => {
        let pr = parent.querySelector(':scope > .probe');
        if (!pr) parent.append((pr = Object.assign(document.createElement('i'), { className: 'probe' })));
        pr.style.cssText = 'position:absolute;width:0;height:0;' + css;
        return pr.getBoundingClientRect();
      };
      const tick = () => {
        const arm = document.querySelector(`#stage .ent[data-id="${dollId}"] > .fxw > .doll > .dpart.ar`),
          held = document.querySelector(`#stage .ent[data-id="${heldId}"]`);
        if (arm && held) {
          const a = probe(arm, 'left:50%;top:83.33%'), // the hand: 9 doll pixels down the arm from the shoulder
            b = probe(held, 'left:50%;top:100%'), // the held thing's foot (not its picture, which may pop in or flash)
            px = arm.parentElement.getBoundingClientRect().width / 16; // one pixel of the figure, on the screen
          /* the arm's angle on this very frame (in the middle of a swing too), and the grip seen from the hand along it */
          const m = new DOMMatrix(getComputedStyle(arm).transform),
            ang = Math.atan2(m.b, m.a),
            dx = b.x - a.x,
            dy = b.y - a.y;
          const along = dx * Math.cos(ang) + dy * Math.sin(ang),
            across = -dx * Math.sin(ang) + dy * Math.cos(ang);
          window.__grip.push([+(along / px).toFixed(3), +(across / px).toFixed(3), Math.round((ang * 180) / Math.PI)]);
        }
        window.__gripRaf = requestAnimationFrame(tick);
      };
      tick();
    },
    [dollId, heldId],
  );
const grip = (y) => y.p.evaluate(() => (cancelAnimationFrame(window.__gripRaf), window.__grip));
/** The held thing kept its place in the hand on every frame, while the arm really moved. */
function steadyGrip(rows, what) {
  assert(rows.length > 10, `${what}: frames were recorded (${rows.length})`);
  const xs = rows.map((r) => r[0]),
    ys = rows.map((r) => r[1]),
    spread = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  assert(spread < 0.3, `${what}: the held thing stays in the hand (it strayed ${spread.toFixed(2)} pixels of the figure)`);
  return new Set(rows.map((r) => r[2])).size;
}

suite('E2E-STAGE', 3157, async (t) => {
  /* ---- talk boxes, two people on two screens ---- */
  {
    const D = await t.open(),
      P = await t.open();
    const code = await D.start({ type: 'adventure', as: 'director', name: 'Dee' });
    await P.join(code, 'Pat');
    await P.p.waitForSelector('#foot .status');
    await D.add('mage');
    await D.done();
    await D.opt('Someone speaks');
    await D.p.click('#panel .grid button:not(.heroopt)');
    await D.p.fill('#panel .line', 'Welcome to the house on Ash Lane.');
    await D.done();
    await D.opt('Narrate');
    await D.p.fill('#panel .line', 'Rain drums on the roof.');
    await D.done();
    await D.end();
    await P.p.waitForSelector('#foot button.go');
    await P.p.waitForFunction(() => /Welcome/.test(document.querySelector('#stage .bubbles').textContent)); // it was played
    await P.cutDone();
    assert.deepEqual(await talk(P), silent, 'the Player’s own turn starts on a quiet stage');
    assert.match(await P.p.textContent('#panel .recap'), /Rain drums.*Welcome to the house/s, 'what was said stays in the recap');
    assert.deepEqual(await talk(D), silent, 'the Director, waiting, has no lines left on the stage either');
    // the Player's own line is theirs: shown as they write it
    await P.p.fill('#foot input[placeholder^="Say"]', 'Is anyone home?');
    await P.p.waitForFunction(() => /Is anyone home/.test(document.querySelector('#stage .bubbles').textContent));
    const filmsOn = (y) =>
      y.p.evaluate(() => {
        const st = document.querySelector('#stage');
        window.__films = 0;
        new MutationObserver(() => (window.__films += /\bcut\b/.test(st.className) ? 1 : 0)).observe(st, {
          attributes: true,
          attributeFilter: ['class'],
        });
      });
    await filmsOn(P);
    await P.end();
    await D.p.waitForSelector('.stepbar');
    await D.cutDone();
    assert.equal(await P.p.evaluate(() => window.__films), 0, 'the Player has seen their own turn as they played it: it is not played back to them');
    assert.deepEqual(await talk(D), silent, 'the Director’s turn: what the Player did is told in the panel, not left on the stage');
    assert.match(await D.p.textContent('.card.told'), /Is anyone home/);
    assert.deepEqual(await talk(P), silent, 'and the Player, waiting, sees no line either');
    // two steps of lines, and the Player skips the film with a click
    await D.opt('Someone speaks');
    await D.p.click('#panel .grid button:not(.heroopt)');
    await D.p.fill('#panel .line', 'First: listen to me.');
    await D.done();
    await D.p.click('#nextStep');
    await D.opt('Someone speaks');
    await D.p.click('#panel .grid button:not(.heroopt)');
    await D.p.fill('#panel .line', 'Second: the door is locked.');
    await D.done();
    await D.end();
    await P.p.waitForFunction(() => /First/.test(document.querySelector('#stage .bubbles').textContent));
    const st = await P.p.locator('#stage').boundingBox();
    await P.p.mouse.click(st.x + st.width / 2, st.y + st.height / 2); // a click skips it
    await P.cutDone();
    assert.deepEqual(await talk(P), silent, 'skipped: no line is left behind');
    await sleep(600);
    assert.deepEqual(await talk(P), silent, 'not even a moment later');
    // a phone put away as the turn is ended misses the state that follows; back, it still watches the Director's turn
    await P.p.evaluate(async () => (await import('/core/state.js')).app.es.close());
    await P.end();
    await D.p.waitForSelector('.stepbar');
    await D.cutDone();
    await D.opt('Someone speaks');
    await D.p.click('#panel .grid button:not(.heroopt)');
    await D.p.fill('#panel .line', 'Third: you came back.');
    await D.done();
    await D.end();
    await D.p.waitForFunction(() => /Waiting for/.test(document.querySelector('#foot').textContent)); // the turn has moved on
    await P.p.evaluate(async () => (await import('/core/net.js')).connect());
    await P.p.waitForFunction(() => /Third/.test(document.querySelector('#stage .bubbles').textContent)); // it was played
    await P.cutDone();
    await D.p.close();
    await P.p.close();
  }

  /* ---- one person, both sides ---- */
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });
  await x.add('mage');
  const mage = await p.evaluate(() => window.__lastAdded);
  await x.done();
  await drag(p, `#stage .ent[data-id="${mage}"]`, 0.75, 0.8);
  await x.toPlayer();
  await x.toDirector();
  assert.match(await p.textContent('.card.told'), /waited — nothing done or said/, 'a Player’s turn of waiting is told as such');

  /* keys on a picked thing: with Ctrl a key is the browser's; Undo takes one change back and keeps its tools open; a copy
     stands beside it, on the stage */
  const look = (id) =>
    p.evaluate(async (i) => {
      const e = (await import('/core/state.js')).app.draft.entities.find((x) => x.id === i);
      return e && { x: e.x, y: e.y, scale: e.scale, rot: e.rot, flip: !!e.flip };
    }, id);
  const picked = () => p.evaluate(async () => (await import('/core/state.js')).app.selId);
  await p.locator(`#stage .ent[data-id="${mage}"]`).click({ force: true });
  await p.waitForSelector('.thingbtns');
  await p.mouse.move(2, 2);
  const m0 = await look(mage);
  for (const k of ['Control+f', 'Control+-', 'Control+=', 'Alt+r']) await p.keyboard.press(k);
  assert.deepEqual(await look(mage), m0, 'Ctrl/Alt and a letter: the browser’s shortcut, the thing is left alone');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('+');
  await p.keyboard.press('Control+z');
  const m1 = await look(mage);
  assert(m1.x > m0.x && m1.scale === m0.scale, 'Undo took back the last change only');
  assert.equal(await picked(), mage, 'Undo keeps the thing picked');
  await p.waitForSelector('.thingbtns'); // ...and its tools open
  await p.click('.thingbtns button:has-text("Copy")');
  const copy = await picked(),
    c1 = await look(copy);
  assert(copy !== mage && c1.x > 0.04 && c1.x < 0.96 && Math.abs(c1.x - m1.x) > 0.05, `the copy stands beside it, on the stage (${c1.x})`);
  await p.keyboard.press('Control+z');
  assert.equal(await look(copy), undefined, 'Undo takes the copy away again');

  /* a plain drag happens at once when the step plays; a chosen move walks */
  const hero = await p.evaluate(() => document.querySelector('#stage .ent.hero').dataset.id);
  await drag(p, `#stage .ent[data-id="${mage}"]`, 0.3, 0.75);
  if (await p.locator('.gdone').count()) await x.done();
  assert.deepEqual(await p.evaluate(async () => (await import('/core/state.js')).app.draft.tracks), [], 'a plain drag records no move');
  await x.opt('Move or animate');
  await p.click('#panel .grid button.heroopt');
  await x.opt('Cross the stage');
  await record(x, [mage, hero]);
  await x.end();
  await x.side('Player');
  await x.cutDone();
  let pos = await recorded(x);
  assert.equal(places(pos[mage]).length, 2, 'the dragged mage was drawn in two places only, before and after: ' + places(pos[mage]).join(' '));
  const hx = pos[hero].map(([hx]) => hx);
  assert(places(pos[hero]).length > 8, 'the hero, sent across the stage, was seen on the way: ' + places(pos[hero]).length + ' places');
  const jumps = hx.filter((v, i) => i && Math.abs(v - hx[i - 1]) > 0.08).length;
  assert(jumps <= 1, `and walked there (the one jump allowed: from the Director's stage into the film): ${jumps}`);
  await x.toDirector();

  /* "Put it somewhere": the one plain way of moving that glides, because it was chosen */
  await x.opt('Move or animate');
  await p.click(`#panel .grid button:not(.heroopt)`);
  await x.opt('Put it somewhere');
  await drag(p, `#stage .ent[data-id="${mage}"]`, 0.55, 0.78);
  const tr = await p.evaluate(async (id) => (await import('/core/state.js')).app.draft.tracks.find((t) => t.id === id), mage);
  assert(
    tr && tr.pts.length === 6 && Math.abs(tr.pts[1] - 0.3) < 0.02 && Math.abs(tr.pts[4] - 0.55) < 0.02,
    'it glides from where it stood: ' + JSON.stringify(tr),
  );
  await x.done();

  /* the camera is the film's: it leans in as the turn plays; the Player's turn, and the Director's next, see the whole stage */
  await x.opt('Camera');
  await p.click('[data-zoom="2"]');
  await x.done();
  await p.evaluate(() => {
    window.__zoomed = false;
    window.__zw = setInterval(() => {
      if (/scale\(2\)/.test(document.querySelector('#stage .world').style.transform)) window.__zoomed = true;
    }, 40);
  });
  await x.toPlayer();
  assert(await p.evaluate(() => (clearInterval(window.__zw), window.__zoomed)), 'the camera leans in as the turn plays');
  await p.waitForFunction(() => !/scale/.test(document.querySelector('#stage .world').style.transform)); // the Player's turn: whole
  await x.toDirector();
  assert.equal(await p.evaluate(async () => (await import('/core/state.js')).app.draft.cam), null, 'the next turn starts without the old camera');

  /* a figure holds a sword; in the next step it raises the arm: the sword stays in the hand on every frame */
  await stageIt(x, (d, newEntity, holdAs) => {
    const me = d.entities.find((e) => e.id === d.heroId);
    me.asset = 'd:h012.t033.a005.l010';
    me.pose = [0, 6, -6, 0, 0];
    const sword = newEntity('p:sword', { id: 'sword1', scale: 0.8, tie: { to: me.id, dx: 0, dy: 0, front: true, hand: 'r' } });
    d.entities.push(sword);
    holdAs(me, sword, 'forward');
  });
  await p.waitForSelector('#stage .ent.hero .doll .sock .ent[data-id="sword1"]');
  await p.click('#nextStep');
  await stageIt(x, (d) => (d.entities.find((e) => e.id === d.heroId).pose = [0, 6, -150, 0, 0]));
  await watchGrip(x, hero, 'sword1');
  await x.end();
  await x.side('Player');
  await x.cutDone();
  const turned = steadyGrip(await grip(x), 'while the pose swings');
  assert(turned > 3, `the arm really swung (${turned} angles seen)`);

  /* and in a battle round, where the hero strikes */
  await x.toDirector();
  await x.add('ghoul');
  await x.done();
  await x.opt('Battle');
  await p.click('#panel > .grid button >> nth=0');
  await p.click('[data-level=veryeasy]');
  await p.click('#battleStart');
  await x.end();
  await x.side('Player');
  await x.cutDone();
  await watchGrip(x, hero, 'sword1');
  await p.click('[data-cmd=attack]');
  await p.waitForSelector('#stage.fight');
  await x.cutDone();
  const struck = steadyGrip(await grip(x), 'in a battle round');
  assert(struck > 2, `the hero struck (${struck} arm angles seen)`);
});
