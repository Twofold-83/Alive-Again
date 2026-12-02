// Dramatic Battle Effects, in a real browser: the Director switches them on for a battle; it opens with a swirl,
// and every round is shot like an old console battle — the camera swoops in, blows flash, numbers are big — and
// the Director can switch them off again while the fight goes on.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-DRAMA', 3141, async (t) => {
  const x = await t.open(),
    p = x.p;
  const { side } = x;
  const shots = t.shots;
  /** Notes, in the page, what the stage showed while it played. */
  const watch = () =>
    p.evaluate(() => {
      if (window.__dramaObs) window.__dramaObs.disconnect();
      const f = (window.__drama = { encounter: false, dramatic: false, zoom: 0, flash: false, big: false, charge: false, floats: 0, out: 0 });
      const st = document.querySelector('#stage');
      /* a number over a head, once it has swollen and settled: how far it sticks out of the stage */
      const measure = (fl) =>
        setTimeout(() => {
          if (!fl.textContent) return;
          const r = fl.getBoundingClientRect(),
            s = st.getBoundingClientRect();
          f.floats++;
          f.out = Math.max(f.out, s.left - r.left, r.right - s.right);
        }, 450);
      window.__dramaObs = new MutationObserver(() => {
        for (const fl of st.querySelectorAll('.ent .float'))
          if (fl.textContent && fl._seen !== fl.textContent) {
            fl._seen = fl.textContent;
            measure(fl);
          }
        if (st.classList.contains('encounter')) f.encounter = true;
        if (st.classList.contains('dramatic')) f.dramatic = true;
        const m = /scale\(([\d.]+)\)/.exec(st.querySelector('.world').style.transform);
        if (m) f.zoom = Math.max(f.zoom, Number(m[1]));
        if (st.querySelector('.dramaflash')) f.flash = true;
        if (st.querySelector('.float.big')) f.big = true;
        if (st.querySelector('.once-charge')) f.charge = true;
      });
      window.__dramaObs.observe(st, { subtree: true, childList: true, attributes: true });
    });
  const seen = () => p.evaluate(() => window.__drama);

  await x.start({ type: 'adventure', as: 'both' });
  await x.add('ghoul');
  await x.done();
  await p.evaluate(async () => {
    const { app } = await import('/core/state.js');
    app.draft.entities.find((e) => e.asset === 'p:ghoul').x = 0.005; // right at the left edge: its numbers must stay on the stage
  });
  await x.opt('Battle');
  await p.click('#panel > .grid button >> nth=0');
  await p.click('[data-level=hard]');
  assert.match(await p.textContent('#battleDrama'), /Dramatic Battle Effects: off/, 'off unless the Director wants it');
  await p.click('#battleDrama');
  assert.match(await p.textContent('#battleDrama'), /Dramatic Battle Effects: on/);
  await p.click('#battleStart');
  await watch();
  await x.end();
  await side('Player');
  await x.cutDone();
  let s = await x.state();
  assert.equal(s.scene.battle.dramatic, true, 'the battle carries the switch');
  assert((await seen()).encounter, 'the battle opened with the swirl');

  /* a round: the camera swoops in, the blow flashes */
  await watch();
  await p.click('[data-cmd=attack]');
  await p.waitForSelector('#stage.fight.dramatic');
  if (shots)
    for (const ms of [250, 500, 900, 1250, 1600, 2600]) {
      await p.waitForTimeout(ms === 250 ? 250 : 350);
      await x.shot('drama-' + ms);
    }
  await x.cutDone();
  s = await x.state();
  const f = await seen();
  assert(f.dramatic, 'the round played as a dramatic one');
  assert(f.zoom > 1.3, 'the camera came in close: ' + f.zoom);
  assert(f.charge, 'the attacker charged up');
  if (s.fight.events.some((e) => e.t === 'attack' && e.hit)) assert(f.flash, 'a blow that landed flashed');
  assert(f.floats > 0 && f.out <= 2, `the numbers over the heads stayed on the stage (${f.floats} seen, ${Math.round(f.out)} px out)`);
  assert.equal(s.fight.events.find((e) => e.who === s.scene.heroId).style, 'fist', 'with bare hands the hero punches');
  assert(!(await p.locator('#stage').getAttribute('class')).includes('dramatic'), 'and the stage is itself again');
  assert(!/scale/.test(await p.evaluate(() => document.querySelector('#stage .world').style.transform)), 'the camera is back');

  /* the Director switches it off while the fight goes on: the next round is a plain one */
  await p.click('#liveDrama');
  await x.stateWhere((st) => st.scene.battle && !st.scene.battle.dramatic, 'Dramatic Battle Effects off');
  assert.match(await p.textContent('#liveDrama'), /off/);
  if ((await x.state()).scene.battle) {
    await watch();
    await p.click('[data-cmd=defend]');
    await p.waitForSelector('#stage.fight');
    await x.cutDone();
    const g = await seen();
    assert(!g.dramatic && g.zoom === 0, 'no swoops once it is off');
  }
});
