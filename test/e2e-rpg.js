// Dungeon mode in real browsers: two people, a solo hero, a solo Overlord, and one person on both sides.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-RPG', 3131, async (t) => {
  /* ---- two people ---- */
  const D = await t.open();
  const code = await D.start({ type: 'rpg', as: 'director', name: 'Morgoth' });
  assert.match(await D.p.textContent('#newDirector'), /Overlord/);
  const P = await t.open();
  await P.join(code, 'Link-ish');
  await P.p.waitForSelector('#rpgCard:not([hidden])');
  assert.match(await P.p.textContent('#rpgCard'), /building the castle/);
  assert.equal(await P.p.locator('#rpg .rkeys:visible').count(), 1, 'how to play is shown once (in the side panel)');
  // the Overlord edits: paints a slime into the start room, picks turn-based and back
  const before = await D.rpg('JSON.stringify(def)');
  await D.p.click('[data-tool="1"]');
  await D.p.mouse.click(...(await D.tile(2, 2)));
  await D.p.mouse.click(...(await D.tile(0, 0)));
  const def = await D.rpg('def'),
    start = Object.keys(def.rooms).find((k) => def.rooms[k].t.includes('S'));
  assert.equal(def.rooms[start].t[2 * 15 + 2], '1', 'painted a slime');
  assert.equal(def.rooms[start].t[0], '#', 'the outer wall cannot be painted over');
  await D.p.click('#rpgUndo');
  await D.p.click('#rpgUndo');
  assert.equal(await D.rpg('JSON.stringify(def)'), before, 'undo');
  await D.p.click('#rpgTurn');
  await D.p.click('#rpgLive');
  await D.shot('rpg-1-editor');
  await D.p.click('#rpgStart');
  await P.p.waitForSelector('#rpgHearts');
  await D.p.waitForSelector('#rpgDread');
  // the Overlord's panel starts at its top, and every monster and power is named in full (a long name takes two lines)
  assert.equal(await D.p.evaluate(() => document.querySelector('#rpgSide').scrollTop), 0, 'the panel starts at its top');
  const cut = await D.p.evaluate(() =>
    [...document.querySelectorAll('.rpow button span')].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.textContent),
  );
  assert.deepEqual(cut, [], 'no name is cut');
  assert.equal(await P.rpg('st.mode'), 'live');
  // the hero walks; the Overlord sees it
  const steps0 = await P.rpg('st.stats.steps');
  await P.tapKey('ArrowLeft');
  await P.tapKey('ArrowLeft');
  await P.tapKey('d');
  await P.tapKey(' ');
  assert((await P.rpg('st.stats.steps')) > steps0, 'the hero walked');
  await D.p.waitForFunction((s) => window.rpgDebug.st && window.rpgDebug.st.stats.steps > s, steps0);
  // the Overlord summons a monster far from the hero and whispers
  const spot = await P.rpg(
    `(() => { const r = st.rooms[st.cur]; for (let y = 1; y < 10; y++) for (let x = 1; x < 14; x++) if (r.t[y * 15 + x] === '.' && Math.abs(x - st.hero.x) + Math.abs(y - st.hero.y) > 5 && !st.mobs.some((m) => m.r === st.cur && m.x === x && m.y === y) && !st.items.some((m) => m.r === st.cur && m.x === x && m.y === y)) return [x, y]; })()`,
  );
  const mobs0 = await P.rpg('st.mobs.length');
  await D.p.click('[data-tool="slime"]');
  await D.p.mouse.click(...(await D.tile(...spot)));
  await P.p.waitForFunction((n) => window.rpgDebug.st.mobs.length === n + 1, mobs0);
  await D.p.fill('#rpgWhisper', 'I see you');
  await D.p.keyboard.press('Enter');
  await P.p.bringToFront(); // the hero's screen only redraws while it is the one being looked at
  await P.p.waitForFunction(() => /I see you/.test(document.querySelector('#rpgMsg').textContent) && !document.querySelector('#rpgMsg').hidden);
  await D.p.click('[data-power="dark"]');
  await P.p.waitForFunction(() => window.rpgDebug.st.dark > window.rpgDebug.st.t);
  await P.shot('rpg-2-hero');
  await D.shot('rpg-3-overlord');
  // the hero's browser reloads: the game is still there (as far as the server was told)
  const steps1 = await P.rpg('st.stats.steps');
  await P.stateWhere((s) => s.rpg.state && s.rpg.state.stats.steps >= steps1, 'the server to have the latest snapshot');
  await P.p.reload();
  await P.p.waitForSelector('#rpgHearts');
  assert((await P.rpg('st.stats.steps')) >= steps1, 'the game survives a reload');
  assert((await P.rpg('st.mobs.length')) >= mobs0 + 1);
  // the hero falls: both see the end, the Overlord goes back to the workshop
  await P.p.evaluate(() => {
    const s = window.rpgDebug.st;
    s.hero.hp = 0;
    s.phase = 'lost';
  });
  await P.p.waitForSelector('#rpgCard:not([hidden])');
  assert.match(await P.p.textContent('#rpgCard'), /You lose/);
  const rooms = await P.rpg('st.stats.rooms');
  assert.match(await P.p.textContent('#rpgCard'), new RegExp(`${rooms}\\s${rooms === 1 ? 'room' : 'rooms'}\\sexplored`), 'one room, two rooms');
  await D.p.waitForSelector('#rpgAgain');
  assert.match(await D.p.textContent('#rpgCard'), /You win/);
  await D.p.click('#rpgAgain');
  await D.p.waitForSelector('#rpgStart');
  await P.p.waitForFunction(() => /building the castle/.test(document.querySelector('#rpgCard').textContent));
  await D.p.context().close();
  await P.p.context().close();

  /* ---- alone as the hero, turn-based, against the computer Overlord ---- */
  const H = await t.open();
  await H.start({ type: 'rpg', as: 'soloPlayer' });
  await H.p.click('#rpgTurn');
  await H.p.click('#rpgEnter');
  await H.p.waitForSelector('#rpgTurnInfo');
  assert.equal(await H.rpg('st.mode'), 'turn');
  assert.equal(await H.rpg('st.turn.ap'), 5);
  // a step with the arrow keys (the first way that is open), then swings of the sword for the rest of the turn; each
  // press is waited for until the game has carried it out (however busy the machine), then the next one comes
  const handled = () => H.until(() => H.rpg('window.rpgDebug.queued === 0'), { timeout: 20000, what: 'the move to be carried out' });
  let stepped = false;
  for (const k of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) {
    const ap = await H.rpg('st.turn.ap');
    await H.p.keyboard.press(k);
    await handled();
    if ((stepped = (await H.rpg('st.turn.ap')) !== ap)) break; // a wall: a step that costs nothing
  }
  assert(stepped, 'the hero took a step');
  assert.equal(await H.rpg('st.turn.ap'), 4);
  for (let i = 0; i < 8 && (await H.rpg("st.turn.who === 'hero'")); i++) {
    await H.p.click('#rpgSword');
    await handled();
  }
  assert.equal(await H.rpg("st.turn.who === 'hero' && st.turn.ap === 4"), false, 'the sword swings used up the turn');
  await H.p.waitForFunction(() => window.rpgDebug.st.turn.who === 'hero' && window.rpgDebug.st.turn.ap === 5 && window.rpgDebug.st.t > 1, null, {
    timeout: 8000,
  }); // the Overlord took its turn
  await H.shot('rpg-4-turn');
  await H.p.context().close();

  /* ---- alone as the Overlord: the computer hero explores by itself ---- */
  const O = await t.open();
  await O.start({ type: 'rpg', as: 'soloDirector' });
  await O.p.click('#rpgRandom');
  await O.p.click('#rpgStart');
  await O.p.waitForSelector('#rpgDread');
  await O.p.waitForFunction(() => window.rpgDebug.st && window.rpgDebug.st.stats.steps > 12, null, { timeout: 15000 });
  await O.p.waitForSelector('[data-power="quake"]:not([disabled])'); // dread enough for a quake
  await O.p.click('[data-power="quake"]');
  assert(await O.rpg("st.ev.some((e) => e.k === 'quake')"), 'the ceiling came down');
  await O.p.context().close();

  /* ---- one person on both sides ---- */
  const B = await t.open();
  await B.start({ type: 'rpg', as: 'both' });
  await B.p.click('#rpgStart');
  await B.p.waitForSelector('#rpgDread');
  await B.p.waitForSelector('#rpgSword');
  const s0 = await B.rpg('st.stats.steps');
  for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']) await B.tapKey(k, 200);
  assert((await B.rpg('st.stats.steps')) > s0);
  assert.equal(await B.p.evaluate(() => document.body.innerText.includes('null')), false, 'no stray "null" on screen');
  await B.p.click('#top button[aria-label="Leave"]');
  await B.p.waitForSelector('#home:not([hidden])');
});
