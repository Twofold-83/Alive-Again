// Dungeon mode on the server, without a browser: who may build, open the gates, command, send the game and end it,
// and that commands and snapshots reach the other side's event stream.
const assert = require('assert');
const { server, until } = require('./lib');

(async () => {
  const t = await server(3140);
  const R = await import('../public/shared/dungeon-rules.js');
  const token = (who) => `${who}-${Math.random().toString(36).slice(2, 12)}`;
  const post = async (url, body) => {
    const r = await fetch(t.base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: r.status, ...(await r.json()) };
  };
  const create = (tok, o) => post('/api/rooms', { token: tok, type: 'rpg', ...o });
  /** An event stream as a browser holds it: events are gathered; next(pred) waits for one. */
  const listen = async (code, tok) => {
    const ctl = new AbortController(),
      r = await fetch(`${t.base}/api/rooms/${code}/events?token=${tok}`, { signal: ctl.signal }),
      rd = r.body.getReader(),
      events = [];
    let buf = '';
    (async () => {
      for (;;) {
        const { value, done } = await rd.read().catch(() => ({ done: true }));
        if (done) return;
        buf += new TextDecoder().decode(value);
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, i);
          buf = buf.slice(i + 2);
          const ev = /^event: (.*)$/m.exec(block),
            data = /^data: (.*)$/m.exec(block);
          if (data) events.push({ event: ev ? ev[1] : 'message', data: JSON.parse(data[1]) });
        }
      }
    })();
    const s = {
      events,
      next: (pred, what) => until(() => events.find(pred), { timeout: 5000, every: 20, what }),
      view: async () => (await s.next((e) => e.event === 'message', 'the story')).data,
      close: () => ctl.abort(),
    };
    await s.view(); // the server knows this side is online once it has sent the story
    return s;
  };
  const latest = async (code, tok) => {
    const s = await listen(code, tok),
      v = await s.view();
    s.close();
    return v;
  };
  try {
    /* ---- two people: the Overlord builds, the hero's browser runs the game ---- */
    const lord = token('lord'),
      hero = token('hero');
    const { code } = await create(lord, { name: 'Morgoth', role: 'director' });
    assert.equal((await post(`/api/rooms/${code}/join`, { token: hero, name: 'Link' })).role, 'player');
    const act = (tok, type, body = {}) => post(`/api/rooms/${code}/act`, { token: tok, type, ...body });
    const def = R.randomDef();
    assert.equal((await act(hero, 'rpgDef', { def })).status, 403, 'only the Overlord builds');
    assert.equal((await act(lord, 'rpgDef', { def, mode: 'turn' })).status, 200);
    let v = await latest(code, lord);
    assert.deepEqual(
      [v.rpg.phase, v.rpg.mode, Object.keys(v.rpg.def.rooms).length],
      ['build', 'turn', Object.keys(def.rooms).length],
      'the castle is kept',
    );
    assert.equal((await latest(code, hero)).rpg.def, null, 'the hero does not see the castle before the gates open');
    const noCrown = JSON.parse(JSON.stringify(def));
    for (const r of Object.values(noCrown.rooms)) r.t = r.t.replace('X', '.');
    assert.match((await act(lord, 'rpgStart', { def: noCrown })).error, /crown/, 'a castle needs a crown');
    assert.equal((await act(hero, 'rpgStart', { def })).status, 403, 'only the Overlord opens the gates');
    assert.equal((await act(lord, 'rpgStart', { def, mode: 'live' })).status, 200);
    v = await latest(code, lord);
    assert.deepEqual([v.rpg.phase, v.rpg.mode, v.rpg.run, v.rpg.state], ['play', 'live', 1, null]);

    /* commands go to the host; the castle is frozen while the hero is away */
    assert.match((await act(lord, 'rpgCmd', { cmd: { k: 'dark' } })).error, /frozen/);
    const H = await listen(code, hero),
      L = await listen(code, lord);
    assert.equal((await act(hero, 'rpgCmd', { cmd: { k: 'dark' } })).status, 403, 'the hero does not command');
    assert.equal((await act(lord, 'rpgCmd', { cmd: 'dark' })).status, 400, 'a command is an object');
    assert.equal((await act(lord, 'rpgCmd', { cmd: { k: 'whisper', text: 'x'.repeat(500) } })).status, 400, 'and a small one');
    assert.equal((await act(lord, 'rpgCmd', { cmd: { k: 'dark' } })).status, 200);
    assert.deepEqual((await H.next((e) => e.event === 'rpg', 'the command')).data, { t: 'cmd', cmd: { k: 'dark' } });
    assert(!L.events.some((e) => e.event === 'rpg'), 'the Overlord is not sent its own command');

    /* the host sends the game; the Overlord's screen gets it */
    const st = R.createState(def, 'live');
    assert.equal((await act(lord, 'rpgSnap', { run: 1, state: st })).status, 409, 'only the host sends the game');
    assert.equal((await act(hero, 'rpgSnap', { run: 0, state: st })).status, 409, 'nor an old game');
    assert.equal((await act(hero, 'rpgSnap', { run: 1, state: { big: 'x'.repeat(210000) } })).status, 413);
    assert.equal((await act(hero, 'rpgSnap', { run: 1, state: st })).status, 200);
    const snap = (await L.next((e) => e.event === 'rpg', 'the snapshot')).data;
    assert.deepEqual([snap.t, snap.run, snap.state.seq], ['snap', 1, st.seq]);
    assert(!H.events.some((e) => e.event === 'rpg' && e.data.t === 'snap'), 'the host is not sent its own game');
    assert.equal((await latest(code, lord)).rpg.state.seq, st.seq, 'the server keeps it for a reload');

    /* the game ends: the winner is told to both, and only the Overlord goes back to the workshop */
    assert.equal((await act(hero, 'rpgSnap', { run: 1, state: st, over: 'won' })).status, 400, 'no winner while the game goes on');
    assert.equal((await act(hero, 'rpgSnap', { run: 1, state: { ...st, phase: 'won' }, over: 'won' })).status, 200);
    v = (await L.next((e) => e.event === 'message' && e.data.rpg.phase === 'over', 'the end')).data;
    assert.equal(v.rpg.winner, 'player');
    assert.match((await act(lord, 'rpgCmd', { cmd: { k: 'dark' } })).error, /No game/);
    assert.equal((await act(hero, 'rpgAgain')).status, 403);
    assert.equal((await act(lord, 'rpgAgain')).status, 200);
    v = (await H.next((e) => e.event === 'message' && e.data.rpg.phase === 'build', 'the workshop')).data;
    assert.deepEqual([v.rpg.state, v.rpg.winner], [null, null]);
    H.close();
    L.close();

    /* ---- alone: against the computer Overlord the hero opens the gates; with a computer hero the Overlord's browser is the host ---- */
    const solo = token('solo');
    const a = await create(solo, { role: 'player', mode: 'bot' });
    assert.equal((await post(`/api/rooms/${a.code}/act`, { token: solo, type: 'rpgStart', def })).status, 200, 'the hero alone opens the gates');
    assert.equal((await post(`/api/rooms/${a.code}/act`, { token: solo, type: 'rpgSnap', run: 1, state: st })).status, 200, 'and runs the game');
    const b = await create(solo, { role: 'director', mode: 'bot' });
    assert.equal((await post(`/api/rooms/${b.code}/act`, { token: solo, type: 'rpgStart', def })).status, 200);
    assert.equal(
      (await post(`/api/rooms/${b.code}/act`, { token: solo, type: 'rpgSnap', run: 1, state: st })).status,
      200,
      'the Overlord runs a computer hero',
    );
    assert.equal(R.hostRole('player'), 'director');

    /* ---- and a story that is not a dungeon ---- */
    const f = await post('/api/rooms', { token: solo, type: 'adventure', role: 'director' });
    assert.match((await post(`/api/rooms/${f.code}/act`, { token: solo, type: 'rpgDef', def })).error, /not a dungeon/);
    console.log('E2E-RPG-API OK');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await t.stop();
  }
})();
