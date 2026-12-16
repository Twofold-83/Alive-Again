// Protocol-level test, no browser needed: battles, close-ups, what the Player is sent, saved games, trying out a campaign.
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 3140 + Number(process.env.E2E_PORT_SHIFT || 0),
  base = `http://localhost:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twofold-'));
/* a story kept by an older version: no campaign, a map whose scenes have starting points and unpaired ways */
const OLD = 'OLDST',
  OLD_TOKEN = 'old-director-001';
fs.writeFileSync(
  path.join(dataDir, OLD + '.json'),
  JSON.stringify({
    code: OLD,
    updatedAt: Date.now(),
    tokens: { director: OLD_TOKEN, player: null },
    names: { director: 'Director', player: 'Player' },
    settings: { turnSeconds: 60, keepSets: false, actLine: true },
    turn: 0,
    whose: 'director',
    deadline: null,
    remaining: null,
    ended: false,
    lastTimeout: false,
    scene: {
      backdrop: 'b:hall',
      heroId: 'hero',
      entities: [{ id: 'hero', asset: 'd:h552.t359.a201.l133', x: 0.6, y: 0.8 }],
      sheet: { attrs: { str: 13 } },
      sceneId: 'hall',
      exits: [{ id: 'x1', to: 'yard', label: 'Door', x: 0.9, y: 0.6 }],
      start: { x: 0.3, y: 0.82 },
    },
    history: [],
    assets: [],
    closeups: [],
    rules: { type: 'adventure' },
    info: { title: 'The old story', text: '' },
    scenes: [
      {
        id: 'hall',
        name: 'Hall',
        mx: 0.3,
        my: 0.5,
        scene: {
          heroId: 'hero',
          entities: [{ id: 'hero', asset: 'p:hero', x: 0.6, y: 0.8 }],
          exits: [{ id: 'x1', to: 'yard', label: 'Door', x: 0.9, y: 0.6 }],
          start: { x: 0.3, y: 0.82 },
        },
      },
      { id: 'yard', name: 'Yard', mx: 0.7, my: 0.5, scene: { exits: [{ id: 'y1', to: 'hall', label: 'Back in', x: 0.1, y: 0.6 }] } },
    ],
  }),
);
const srv = spawn('node', [new URL('../server.js', import.meta.url).pathname], {
  env: { ...process.env, PORT, DATA_DIR: dataDir, BOT_DELAY_MS: '20' },
  stdio: 'inherit',
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Wait until the server answers (at most 20 s). */
async function ready() {
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(base + '/');
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('the server did not start');
}
const post = async (p, body) => {
  const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
function listen(code, token) {
  // minimal SSE reader; .state is always the latest view, .all every view received
  const o = { state: null, all: [], ctl: new AbortController() };
  fetch(`${base}/api/rooms/${code}/events?token=${token}`, { signal: o.ctl.signal })
    .then(async (r) => {
      let buf = '';
      const dec = new TextDecoder();
      for await (const chunk of r.body) {
        buf += dec.decode(chunk);
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const m = buf.slice(0, i);
          buf = buf.slice(i + 2);
          if (m.startsWith('data: ')) o.all.push((o.state = JSON.parse(m.slice(6))));
        }
      }
    })
    .catch(() => {});
  return o;
}
/** Wait until a listener's state passes the test. */
async function until(o, ok, what) {
  for (let i = 0; i < 100; i++) {
    if (o.state && ok(o.state)) return o.state;
    await sleep(30);
  }
  throw new Error('Timed out waiting for: ' + what);
}
const ids = (list) => list.map((e) => e.id);
const hero = (sc) => sc.entities.find((e) => e.id === sc.heroId);
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/** A story with two people in it, both listening. */
async function pair(D, P, extra = {}) {
  const { code } = await post('/api/rooms', { token: D, name: 'Mia', type: 'adventure', ...extra });
  await post(`/api/rooms/${code}/join`, { token: P, name: 'Sam' });
  const d = listen(code, D),
    p = listen(code, P);
  await until(d, (s) => s.online.player, 'both online');
  await until(p, (s) => s.online.director, 'both online');
  const act = (token, type, data) => post(`/api/rooms/${code}/act`, { token, type, ...data });
  return { code, d, p, act, close: () => (d.ctl.abort(), p.ctl.abort()) };
}

try {
  await ready(); // a cold machine can take seconds to start the server

  /* ---------- a story kept by an older version: it gets a campaign, its starting points become arrival points ---------- */
  {
    const o = listen(OLD, OLD_TOKEN);
    const s = await until(o, (x) => x.code === OLD, 'the older story');
    assert.equal(s.mode, 'direct');
    assert.equal(s.camp.name, 'The old story', 'its campaign is named after the story');
    assert.equal(s.camp.hero.asset, 'd:h552.t359.a201.l133', 'its hero is the one on the stage');
    assert.equal(s.camp.hero.sheet.attrs.str, 13);
    const [hall, yard] = s.scenes;
    assert.deepEqual(hall.scene.exits[0].arrive, { x: 0.3, y: 0.82 }, 'the starting point is the arrival point of the way in');
    assert.equal(hall.scene.start, null);
    assert.deepEqual([hall.scene.entities[0].x, hall.scene.entities[0].y], [0.3, 0.82], 'and the spot of the scene’s hero');
    assert.deepEqual([hall.scene.exits[0].pair, yard.scene.exits[0].pair], ['y1', 'x1'], 'the ways between the scenes are paired');
    assert.deepEqual(
      [s.scene.entities[0].x, s.scene.start, s.scene.exits[0].arrive],
      [0.6, null, { x: 0.3, y: 0.82 }],
      'the live hero stays where they stand',
    );
    o.ctl.abort();
  }

  /* ---------- a battle: rounds, the Director's hand on it, stepping in, calling it off ---------- */
  {
    const D = 'battle-director-1',
      P = 'battle-player-22';
    const { d, p, act, close } = await pair(D, P);
    const scene = {
      backdrop: 'b:cave',
      heroId: 'hero',
      entities: [
        { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
        { id: 'g', asset: 'p:ghoul', x: 0.7, y: 0.8, hp: 40, maxHp: 40, name: 'Ghoul' },
        { id: 'spy', asset: 'p:ghost', x: 0.5, y: 0.7, hidden: true },
      ],
      battle: { level: 'hard', round: 1, atk: 2, hit: 80, foeAtk: 1, foeHit: 50, flee: 0 },
      ask: { kind: 'target', targets: ['g', 'spy'], verb: 'Attack' },
    };
    await act(D, 'submit', { turn: 0, scene });
    let s = await until(p, (x) => x.turn === 1, 'the battle starts');
    assert.equal(s.whose, 'player');
    assert.equal(s.scene.ask.kind, 'battle', 'a battle replaces whatever was asked');
    assert.equal(s.scene.ask.text, 'Battle — round 1');
    assert.equal(s.scene.battle.paused, false);
    assert.deepEqual(ids(s.scene.entities), ['hero', 'g'], 'the hidden spy is not sent to the Player');
    assert.deepEqual(ids(d.state.scene.entities), ['hero', 'g', 'spy'], 'the Director sees it');
    assert.equal((await act(P, 'submit', { turn: 1, say: 'hi' })).status, 400, 'no ordinary turn in a battle');
    assert.equal((await act(P, 'battle', { turn: 0, move: 'attack', id: 'g' })).stale, true, 'an old turn is stale');
    assert.equal((await act(P, 'battle', { turn: 1, move: 'dance' })).status, 400);
    assert.equal((await act(D, 'battle', { turn: 1, move: 'attack' })).stale, true, 'the fight is the Player’s');
    assert.equal((await act(P, 'battleDirect', { op: 'pause' })).status, 403, 'the Player has no hand on the fight');

    // a round
    const left = p.state.remainingMs;
    assert(left > 0 && !p.state.paused, 'the clock runs');
    assert.equal((await act(P, 'battle', { turn: 1, move: 'attack', id: 'g' })).ok, true);
    s = await until(p, (x) => x.fight && x.fight.n === 1, 'round one');
    assert.equal(s.turn, 1, 'the turn stays with the Player');
    assert(s.remainingMs > left, 'watching the round is not charged to the Player’s clock');
    assert.equal(s.scene.battle.round, 2);
    assert.equal(s.scene.ask.text, 'Battle — round 2');
    assert.equal(s.scene.answer.kind, 'battle');
    assert.equal(s.fight.events[0].who, 'hero');
    assert.deepEqual(ids(s.fight.before.entities), ['hero', 'g'], 'where the round starts, without the hidden spy');
    assert.equal(d.state.fight.n, 1, 'both sides watch the round');
    assert.deepEqual(ids(d.state.fight.before.entities), ['hero', 'g', 'spy']);

    // a line, spoken at once: not a round
    await act(D, 'battleDirect', { op: 'say', id: 'g', text: 'Mine.' });
    s = await until(p, (x) => x.fight.n === 2, 'a line');
    assert.deepEqual(s.fight.events, [{ t: 'say', who: 'g', text: 'Mine.' }]);
    assert.equal(s.scene.battle.round, 2);
    assert.equal((await act(D, 'battleDirect', { op: 'say', id: 'nobody', text: 'x' })).status, 400);
    // a line from someone the Player cannot see: the Director hears it, the Player does not
    await act(D, 'battleDirect', { op: 'say', id: 'spy', text: 'Psst.' });
    await until(d, (x) => x.fight.n === 3, 'a hidden line');
    await sleep(100);
    assert.equal(p.state.fight, null, 'nothing of it reaches the Player');
    assert(!JSON.stringify(p.all.slice(-3)).includes('spy'));
    // the enemy's next move, and the difficulty
    await act(D, 'battleDirect', { op: 'plan', id: 'g', move: 'guard' });
    await until(d, (x) => x.scene.battle.plan.g === 'guard', 'the plan');
    assert.deepEqual(p.state.scene.battle.plan, {}, 'what the Director plans is a surprise for the Player');
    assert.equal((await act(D, 'battleDirect', { op: 'plan', id: 'spy', move: 'guard' })).status, 400, 'a hidden thing is not in the fight');
    await act(D, 'battleDirect', { op: 'level', level: 'veryeasy' });
    s = await until(d, (x) => x.scene.battle.flee === 90, 'the level');
    assert.equal(s.scene.battle.level, 'veryeasy');
    assert.equal((await act(D, 'battleDirect', { op: 'level', level: 'silly' })).status, 400);
    await act(P, 'battle', { turn: 1, move: 'defend' });
    s = await until(p, (x) => x.fight && x.fight.n === 4, 'round two');
    assert.deepEqual(
      s.fight.events.map((e) => e.t),
      ['defend', 'defend'],
      'the ghoul goes on guard as planned',
    );
    assert.deepEqual(d.state.scene.battle.plan, {}, 'a plan is for one round');
    // pause
    await act(D, 'battleDirect', { op: 'pause' });
    s = await until(p, (x) => x.scene.battle.paused, 'paused');
    assert.equal(s.paused, true, 'the clock stands still while the Director holds the fight');
    assert.equal((await act(P, 'battle', { turn: 1, move: 'attack', id: 'g' })).status, 409);
    await act(D, 'battleDirect', { op: 'resume' });
    await until(p, (x) => !x.scene.battle.paused, 'resumed');
    // the Director steps in: the turn comes over; ending it gives the fight back
    await act(D, 'battlePause', {});
    s = await until(d, (x) => x.turn === 2, 'the Director steps in');
    assert.equal(s.whose, 'director');
    assert.equal(s.scene.battle.paused, true);
    assert.equal(s.scene.ask, null);
    assert.equal(s.fight, null, 'the turn begins without a round to watch');
    assert.equal((await act(D, 'battleDirect', { op: 'pause' })).stale, true, 'not while it is the Director’s turn');
    await act(D, 'submit', { turn: 2, scene: s.scene });
    s = await until(p, (x) => x.turn === 3, 'the fight goes on');
    assert.equal(s.whose, 'player');
    assert.equal(s.scene.battle.paused, false);
    assert.equal(s.scene.ask.kind, 'battle');
    // calling it off
    await act(D, 'battleDirect', { op: 'stop' });
    s = await until(p, (x) => x.turn === 4, 'called off');
    assert.equal(s.whose, 'director');
    assert.equal(s.scene.battle, null);
    assert.equal(s.scene.ask, null);
    assert.equal(s.scene.answer.over, 'stopped');
    assert.equal(s.fight.events[0].result, 'stopped');
    assert.equal(s.scene.entities.find((e) => e.id === 'g').hp, null, 'the health bars are gone');
    assert.equal((await act(P, 'battle', { turn: 4, move: 'attack' })).stale, true);

    // a battle without enemies is no battle
    await act(D, 'submit', { turn: 4, scene: { ...scene, entities: scene.entities.slice(0, 1), ask: { kind: 'battle' } } });
    s = await until(p, (x) => x.turn === 5, 'no enemies');
    assert.equal(s.scene.battle, null);
    assert.equal(s.scene.ask, null);
    close();
  }

  /* ---------- close-ups, and what the Player is sent ---------- */
  {
    const D = 'closeup-director-1',
      P = 'closeup-player-22';
    const { code, d, p, act, close } = await pair(D, P);
    const list = [
      {
        id: 'fridge',
        name: 'The fridge',
        verbs: ['Look at', 'Open', 'Bogus'],
        things: [
          { id: 'ketchup', asset: 'p:bottle', name: 'Ketchup', x: 0.3, y: 0.5 },
          { id: 'eye', asset: 'p:eye', hidden: true },
        ],
        spots: [{ id: 'shelf', x: 0.1, y: 0.1, w: 0.5, h: 0.2, name: 'Shelf' }],
      },
      { id: 'attic', name: 'The attic', things: [], spots: [] },
      { id: 'cellar', name: 'The cellar' },
      { id: 'fridge', name: 'Twice' },
      { id: 'bad id!', name: 'x' },
    ];
    assert.equal((await act(P, 'closeups', { list })).status, 403);
    await act(D, 'closeups', { list });
    let s = await until(d, (x) => x.closeups.length === 3, 'close-ups kept');
    assert.deepEqual(ids(s.closeups), ['fridge', 'attic', 'cellar']);
    assert.deepEqual(s.closeups[0].verbs, ['Look at', 'Open']);
    assert.deepEqual(p.state.closeups, [], 'the Player is sent no close-up nothing opens');
    const scene = {
      heroId: 'hero',
      entities: [
        { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
        { id: 'box', asset: 'p:crate', x: 0.6, y: 0.8, active: { verbs: ['Open'], re: { Open: { text: 'It opens.', closeup: 'attic' } } } },
        { id: 'trap', asset: 'p:chest', x: 0.7, y: 0.8, hidden: true, active: { verbs: ['Open'], re: { Open: { closeup: 'cellar' } } } },
        { id: 'lamp', asset: 'p:lamp', tie: { to: 'trap', dx: 0, dy: 0 } },
        { id: 'shown', asset: 'p:lamp', tie: { to: 'hero', dx: 0, dy: 0 } },
      ],
      exits: [
        { id: 'door', to: 'x', label: 'Door', x: 0.1, y: 0.7 },
        { id: 'secret', to: 'y', label: 'Secret', x: 0.9, y: 0.7, hidden: true },
      ],
      tracks: [
        { id: 'trap', pts: [0, 0.7, 0.8, 500, 0.6, 0.8] },
        { id: 'box', pts: [0, 0.6, 0.8, 500, 0.5, 0.8] },
      ],
      steps: [
        {
          entities: [
            { id: 'hero', asset: 'p:hero' },
            { id: 'trap', asset: 'p:chest', hidden: true },
          ],
          narration: 'first',
        },
      ],
      inspect: { id: 'fridge', over: 'stage', narr: 'Cold.' },
      ask: { kind: 'target', targets: ['box', 'trap'], verb: 'Open' },
      floats: [
        { id: 'trap', text: '!' },
        { id: 'box', text: '?' },
      ],
    };
    await act(D, 'submit', { turn: 0, scene });
    s = await until(p, (x) => x.turn === 1, 'the turn comes over');
    assert.deepEqual(ids(s.scene.entities), ['hero', 'box', 'shown'], 'no hidden thing, nothing it holds');
    assert.deepEqual(ids(s.scene.exits), ['door'], 'no hidden way out');
    assert.deepEqual(ids(s.scene.tracks), ['box'], 'no hidden movement');
    assert.deepEqual(ids(s.scene.steps[0].entities), ['hero'], 'in the earlier steps neither');
    assert.deepEqual(ids(s.closeups), ['fridge', 'attic'], 'the one investigated, and the one a thing opens');
    assert.deepEqual(ids(s.closeups.find((c) => c.id === 'fridge').things), ['ketchup'], 'no hidden thing in a close-up');
    assert.equal(
      s.closeups.some((c) => c.id === 'cellar'),
      false,
      'a hidden thing opens nothing for the Player',
    );
    assert.equal(s.scene.inspect.narr, 'Cold.');
    assert.deepEqual(s.scene.ask.targets, ['box'], 'nothing hidden to pick');
    assert.deepEqual(ids(s.scene.floats), ['box'], 'no number over something hidden');
    assert(!JSON.stringify(s).includes('trap'), 'the Player is not even told its name');
    assert.deepEqual(ids(d.state.scene.entities), ['hero', 'box', 'trap', 'lamp', 'shown'], 'the Director sees everything');
    assert.equal(d.state.closeups.length, 3);
    const hist = await (await fetch(`${base}/api/rooms/${code}/history?token=${P}`)).json();
    assert.deepEqual(ids(hist.history[0].scene.entities), ['hero', 'box', 'shown'], 'nor in the history');
    const histD = await (await fetch(`${base}/api/rooms/${code}/history?token=${D}`)).json();
    assert.equal(histD.history[0].scene.entities.length, 5);
    // acting in the close-up: the action is about a thing in it
    await act(P, 'submit', { turn: 1, point: { verb: 'Look at', cu: 'fridge', id: 'ketchup' } });
    s = await until(d, (x) => x.turn === 2, 'the Player acted');
    assert.deepEqual(s.scene.point, { verb: 'Look at', cu: 'fridge', id: 'ketchup', name: 'Ketchup', where: 'The fridge' });
    assert(s.scene.inspect, 'the close-up stays open');
    // a hidden thing in it cannot be acted on; Exit closes it; nor can the Player reach for a hidden thing or way out
    await act(D, 'submit', { turn: 2, scene: d.state.scene });
    await until(p, (x) => x.turn === 3, 'back to the Player');
    await act(P, 'submit', { turn: 3, point: { verb: 'Look at', cu: 'fridge', id: 'eye' }, leaveInspect: true, target: 'trap', exit: 'secret' });
    s = await until(d, (x) => x.turn === 4, 'the Player left');
    assert.equal(s.scene.point, null, 'nothing hidden to act on');
    assert.equal(s.scene.inspect, null, 'Exit closes the close-up');
    assert.deepEqual([s.scene.target, s.scene.exit], [null, null], 'nothing hidden to reach for, no hidden way out');
    // a thing that opens a close-up: the Player already acted in it
    await act(D, 'submit', { turn: 4, scene: { ...d.state.scene, inspect: null } });
    await until(p, (x) => x.turn === 5, 'back to the Player');
    await act(P, 'submit', { turn: 5, openInspect: 'attic', reacted: [{ id: 'box', verb: 'Open' }] });
    s = await until(d, (x) => x.turn === 6, 'opened');
    assert.deepEqual(s.scene.inspect, { id: 'attic', over: 'black', narr: '' });
    assert.deepEqual(s.scene.reacted, [{ id: 'box', verb: 'Open' }]);
    // a close-up taken away is no longer looked at
    await act(D, 'closeups', { list: list.slice(0, 1) });
    s = await until(d, (x) => x.closeups.length === 1, 'the attic is gone');
    assert.equal(s.scene.inspect, null);
    // the Player is not shown a close-up that does not exist
    await act(D, 'submit', { turn: 6, scene: { ...d.state.scene, inspect: { id: 'nowhere' } } });
    s = await until(p, (x) => x.turn === 7, 'back to the Player');
    assert.equal(s.scene.inspect, null);
    close();
  }

  /* ---------- background: the Player sees it, but cannot reach for it, aim at it or have it answer ---------- */
  {
    const D = 'bg-director-001',
      P = 'bg-player-000022';
    const { d, p, act, close } = await pair(D, P, { type: 'free' });
    const scene = {
      heroId: 'hero',
      entities: [
        { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
        { id: 'wall', asset: 'p:crate', x: 0.6, y: 0.8, bg: true, active: { verbs: ['Open'], re: { Open: { text: 'It opens.', used: true } } } },
      ],
    };
    await act(D, 'submit', { turn: 0, scene });
    let s = await until(p, (x) => x.turn === 1, 'the turn comes over');
    assert.equal(s.scene.entities.find((e) => e.id === 'wall').bg, true, 'the Player is told it is background');
    await act(P, 'submit', {
      turn: 1,
      target: 'wall',
      point: { verb: 'Look at', id: 'wall', x: 0.6, y: 0.8 },
      reacted: [{ id: 'wall', verb: 'Open' }],
    });
    s = await until(d, (x) => x.turn === 2, 'the Player acted');
    assert.equal(s.scene.target, null, 'nothing to reach for');
    assert.deepEqual(s.scene.point, { verb: 'Look at', x: 0.6, y: 0.8 }, 'aimed at its spot, not at it');
    assert.deepEqual(s.scene.reacted, [], 'it answered nothing');
    assert.equal(s.scene.entities.find((e) => e.id === 'wall').used, false, 'and was not used');
    close();
  }

  /* ---------- a saved game, taken up in a new story ---------- */
  {
    const D = 'save-director-001',
      P = 'save-player-0022';
    const { d, p, act, close } = await pair(D, P);
    assert.equal(d.state.mode, 'direct');
    assert.match(d.state.camp.name, /^New campaign, \d+ \w{3}$/, 'every story has a campaign: the Director’s');
    assert.equal(d.state.camp.hero.asset, 'p:hero');
    assert(!('camp' in p.state), 'the Player is not sent the campaign');
    const png = await act(D, 'addAsset', { kind: 'sprite', name: 'blob', dataUrl: PNG, res: 3 }); // drawn three times as fine
    const svg = await act(D, 'generate', { kind: 'backdrop', prompt: 'purple night swamp' });
    assert.equal(png.ok && svg.ok, true);
    await act(D, 'settings', {
      turnSeconds: 90,
      keepSets: true,
      actLine: false,
      actionUi: {
        style: 'grid',
        place: 'nowhere',
        verbs: [{ v: 'Pick up', name: 'Take' }, { v: 'Use' }, { v: 'Dance' }, { v: 'Sing to', own: true, icon: 'harp', folder: 'talk' }],
        theme: 'amber',
        font: 'typewriter',
        text: 'enormous',
        bag: { title: 'Pockets', max: 99, cols: 5 },
      }, // the Player's controls
      rules: { modules: { inventory: true, dice: true }, player: 'limited' },
      info: { title: 'The Long Night', text: 'Line one.\nLine two.\n\nLine four.', image: 'c:' + svg.asset.id, onTop: true },
    });
    await act(D, 'closeups', { list: [{ id: 'desk', name: 'The desk', image: 'c:' + png.asset.id }] });
    await act(D, 'saveScenes', {
      scenes: [
        { id: 'one', name: 'Hall', mx: 0, my: 1, scene: { backdrop: 'b:hall', entities: [{ id: 'k', asset: 'c:' + png.asset.id }] } },
        { id: 'two', name: 'Garden', mx: 0.25, my: 0.75, scene: { backdrop: 'b:meadow' } },
      ],
    });
    const scene = {
      backdrop: 'c:' + svg.asset.id,
      heroId: 'hero',
      narration: 'Where it was left.',
      entities: [
        { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
        { id: 'k', asset: 'c:' + png.asset.id, x: 0.6, y: 0.7 },
      ],
      sheet: { inv: [{ id: 'i1', asset: 'p:key-gold', name: 'Key' }], stats: [{ id: 'hp', name: 'Health', value: 4, max: 5 }] },
    };
    await act(D, 'submit', { turn: 0, scene });
    await until(p, (x) => x.turn === 1, 'a turn was played');
    assert.equal((await act(P, 'saveGame', {})).status, 403, 'only the Director saves the game');
    const { save } = await act(D, 'saveGame', { name: 'Night one' });
    assert.equal(save.twofoldSave, 1);
    assert.equal(save.camp.id, d.state.camp.id, 'a saved game carries its campaign');
    assert.equal(save.name, 'Night one');
    assert.equal(save.assets.length, 2);
    assert.equal(save.assets.find((a) => a.name === 'blob').res, 3, 'a saved game keeps how fine a picture is drawn');
    assert.equal(d.state.assets.find((a) => a.name === 'blob').res, 3, 'and both sides are told');
    assert(
      save.assets.every((a) => a.data),
      'every picture comes along',
    );
    close();

    save.scenes.push({ ...save.scenes[1], name: 'Twin' }); // an edited save file: the same id twice
    save.assets.push({ id: 'aaaaaaaaaaaa', kind: 'sprite', name: 'bad', mime: 'text/html', data: 'PHNjcmlwdD4=' });
    save.assets[0].views = { side: svg.asset.id, used: 'bbbbbbbbbbbb', junk: 'x' }; // views that are no pictures of its own
    const { code, role } = await post('/api/rooms', {
      token: 'save-again-0003',
      name: 'Mia',
      type: 'adventure',
      restore: JSON.parse(JSON.stringify(save)),
    });
    assert.equal(role, 'director');
    const r = listen(code, 'save-again-0003');
    const s = await until(r, (x) => x.code === code, 'the restored story');
    assert.equal(s.turn, 1);
    assert.equal(s.whose, 'director', 'a saved game goes on with the Director');
    assert.equal(s.scene.narration, 'Where it was left.');
    assert.deepEqual(ids(s.scene.entities), ['hero', 'k']);
    assert.equal(s.scene.sheet.stats[0].value, 4);
    assert.equal(s.scene.sheet.inv[0].name, 'Key');
    assert.deepEqual(s.settings, {
      turnSeconds: 90,
      keepSets: true,
      actLine: false,
      actionUi: {
        style: 'grid',
        place: 'below', // a place the style does not have: its own
        verbs: [
          { v: 'Pick up', name: 'Take' },
          { v: 'Use', name: 'Use' },
          { v: 'Sing to', name: 'Sing to', own: true, icon: 'harp', folder: 'talk' }, // one of the Director's own
        ], // an action there is none of: dropped
        size: 'm',
        inv: true,
        line: true,
        theme: 'amber',
        colors: { bg: '#14121a', ink: '#a39cb3', acc: '#d9a441' },
        shape: 'bevel',
        skin: false,
        font: 'typewriter',
        text: 'm', // a size there is none of: the usual
        stage: 'full',
        frame: 'none',
        side: 'right',
        panel: 'm',
        bag: { title: 'Pockets', max: 24, cols: 5, names: false, hands: true, stats: true, hero: true, btn: true }, // never more than can be carried
      },
    });
    assert.equal(s.rules.player, 'limited');
    assert.equal(s.rules.modules.dice, true);
    assert.equal(s.info.title, 'The Long Night');
    assert.equal(s.info.onTop, true);
    assert.deepEqual(
      s.scenes.map((x) => [x.id, x.name, x.mx, x.my, x.scene.backdrop]),
      [
        ['one', 'Hall', 0, 1, 'b:hall'],
        ['two', 'Garden', 0.25, 0.75, 'b:meadow'],
        [s.scenes[2].id, 'Twin', 0.25, 0.75, 'b:meadow'],
      ],
    );
    assert.notEqual(s.scenes[2].id, 'two', 'every scene keeps an id of its own');
    assert.equal(s.info.text, 'Line one.\nLine two.\n\nLine four.', 'the opening words keep their lines');
    assert.deepEqual(s.names, { director: 'Mia', player: 'Sam' }, 'and the story its names');
    assert.deepEqual(ids(s.assets).sort(), [png.asset.id, svg.asset.id].sort(), 'every picture of its own, drawn ones too');
    assert.equal(s.assets.find((a) => a.id === png.asset.id).views, undefined, 'no other picture that is not one of its parts');
    const back = await fetch(`${base}/api/rooms/${code}/assets/${svg.asset.id}`);
    assert.equal(back.headers.get('content-type'), 'image/svg+xml');
    assert.deepEqual(ids(s.closeups), ['desk']);
    assert(s.assets.some((a) => a.id === png.asset.id));
    const pic = await fetch(`${base}/api/rooms/${code}/assets/${png.asset.id}`);
    assert.equal(pic.headers.get('content-type'), 'image/png');
    assert.equal(s.camp.id, save.camp.id, 'and the story taken up has it');
    assert.equal((await post('/api/rooms', { token: 'save-again-0004', restore: { twofoldSave: 2 } })).status, 400, 'not a saved game');
    r.ctl.abort();
    /* a game saved before campaigns were kept with it: the campaign's hero is the one on its stage */
    const older = JSON.parse(JSON.stringify(save));
    delete older.camp;
    delete older.later;
    older.scene.entities[0].asset = 'd:h552.t359.a201.l133';
    older.scene.sheet.attrs = { str: 14 };
    const again = await post('/api/rooms', { token: 'save-again-0005', type: 'adventure', restore: older });
    const r2 = listen(again.code, 'save-again-0005');
    const s2 = await until(r2, (x) => x.code === again.code, 'the older save taken up');
    assert.deepEqual([s2.camp.hero.asset, s2.camp.hero.sheet.attrs.str], ['d:h552.t359.a201.l133', 14]);
    assert.equal(s2.camp.name, 'The Long Night');
    r2.ctl.abort();
  }

  /* ---------- preparing a campaign: the stage is kept; trying it out is undone when it stops ---------- */
  {
    const T = 'prep-person-0001';
    const { code } = await post('/api/rooms', { token: T, name: 'Mia', mode: 'prep', type: 'adventure' });
    const me = listen(code, T);
    let s = await until(me, (x) => x.code === code, 'the prepared story');
    assert.equal(s.prep, true);
    assert.equal(s.mode, 'prep');
    assert.equal(s.hotseat, true);
    assert.equal(s.scenes.length, 1, 'its stage is already a scene of the campaign');
    assert.deepEqual([s.scenes[0].name, s.scene.sceneId, s.camp.start, s.camp.lib], ['Scene 1', s.scenes[0].id, s.scenes[0].id, true]);
    assert.equal(s.settings.turnSeconds, 60, 'its settings are the campaign’s: what a story started from it gets');
    assert.equal(s.remainingMs, null, 'there is no clock while preparing');
    const act = (type, data) => post(`/api/rooms/${code}/act`, { token: T, type, ...data });
    const stage = { backdrop: 'b:hall', heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero', x: 0.4, y: 0.8 }], narration: 'Built.' };
    assert.equal((await act('keepStage', { scene: stage })).ok, true);
    assert.equal((await act('test', { stop: true })).ok, true, 'stopping no test is fine');
    const stranger = (type, data) => post(`/api/rooms/${code}/act`, { token: 'stranger-token-9', type, ...data });
    assert.equal((await stranger('battleDirect', { op: 'pause' })).status, 403, 'someone watching has no hand on a battle');
    assert.equal((await act('battleDirect', { op: 'pause' })).stale, true, 'the one playing both sides has: there is no battle');
    assert.equal((await act('test', { scene: { ...stage, narration: 'Tried.' } })).ok, true);
    s = await until(me, (x) => x.testing && x.turn === 1, 'the test runs');
    assert.equal(s.mode, 'test');
    assert.equal(s.remainingMs, null, 'nor while it is tried out');
    assert.equal(s.whose, 'player');
    assert.equal(s.scene.narration, 'Tried.');
    assert.equal((await act('keepStage', { scene: stage })).status, 403, 'the stage is not kept during a test');
    assert.equal((await act('test', { scene: stage })).status, 403, 'one test at a time');
    await act('submit', { turn: 1, x: 0.6, y: 0.8, say: 'Hello' });
    s = await until(me, (x) => x.turn === 2, 'the Player played');
    assert.equal(s.scene.entities[0].x, 0.6);
    const { save } = await act('saveGame', { name: 'Mid-test' });
    assert.deepEqual(
      [save.turn, save.scene.narration, save.scene.entities[0].x],
      [0, 'Tried.', 0.4],
      'a save made while trying it out keeps the campaign, not the test',
    );
    await act('test', { stop: true });
    s = await until(me, (x) => !x.testing, 'the test stops');
    assert.equal(s.turn, 0);
    assert.equal(s.whose, 'director');
    assert.equal(s.historyLen, 0);
    assert.equal(s.scene.narration, 'Tried.', 'the stage as it was when the test began');
    assert.equal(s.scene.entities[0].x, 0.4);
    assert.equal(s.fight, null);
    me.ctl.abort();

    /* the autosave: the stage, the scene of the map it shows, and the campaign's hero, with every change */
    const look = async () => {
      const o = listen(code, T),
        st = await until(o, (x) => x.code === code, 'the story');
      o.ctl.abort();
      return st;
    };
    const DOLL = 'd:h552.t359.a201.l133';
    const built = {
      ...s.scene,
      backdrop: 'b:cellar',
      narration: 'A prepared line.',
      entities: [
        { id: 'hero', asset: DOLL, x: 0.5, y: 0.8 },
        { id: 'box', asset: 'p:crate', x: 0.3, y: 0.7 },
      ],
      sheet: { attrs: { str: 13 }, inv: [] },
    };
    let r = await act('prepSave', { sceneId: s.scene.sceneId, scene: built, hero: { asset: DOLL }, sheet: built.sheet });
    assert.equal(r.ok, true);
    s = await look();
    const sid = s.scene.sceneId;
    assert.deepEqual([s.scene.backdrop, s.scene.narration], ['b:cellar', 'A prepared line.'], 'the stage, prepared steps and all');
    const inMap = s.scenes.find((d) => d.id === sid).scene;
    assert.deepEqual(
      [inMap.backdrop, inMap.entities.length, inMap.narration, inMap.sheet.attrs.str],
      ['b:cellar', 2, '', 10],
      'its scene of the map: the place and the things, no step, no sheet',
    );
    assert.deepEqual([s.camp.hero.asset, s.camp.hero.sheet.attrs.str], [DOLL, 13], 'the hero is the campaign’s');
    assert.equal(s.camp.rev, r.rev);
    assert.equal((await act('campaignMeta', { name: '' })).status, 400, 'a campaign keeps a name');
    assert.equal((await act('campaignMeta', { name: 'Night shift' })).ok, true);
    await act('closeups', { list: [{ id: 'cu1', name: 'The box, up close', image: '' }] });
    await act('settings', { info: { title: 'The Night Shift', text: 'Nobody leaves.' }, turnSeconds: 90 });

    /* a test from the start changes everything it likes — and when it ends, everything is back (bug B4) */
    s = await look();
    const was = { scenes: s.scenes, closeups: s.closeups, info: s.info, settings: s.settings, camp: s.camp, assets: s.assets.length };
    assert.equal((await act('test', { scene: { ...s.scene, narration: 'Not this.' }, from: 'start' })).ok, true);
    const tq = listen(code, T);
    s = await until(tq, (x) => x.testing && x.turn === 1, 'the test from the start');
    assert.equal(hero(s.scene).asset, DOLL, 'from the start: the campaign’s hero');
    assert.equal(s.scene.sheet.attrs.str, 13, 'with the starting sheet');
    assert.notEqual(s.scene.narration, 'Not this.', 'and the scene as the campaign has it, not the stage');
    assert.equal(s.settings.keepSets, true, 'inside a test every change of a stage is kept');
    assert.equal((await act('prepSave', { scene: built })).status, 403, 'nothing is autosaved during a test');
    await act('submit', { turn: 1, x: 0.5, y: 0.8, say: 'Hi' });
    await until(tq, (x) => x.turn === 2, 'the Director’s turn in the test');
    await act('closeups', { list: [] });
    await act('mapOp', { op: { op: 'add', doc: { id: 'attic', name: 'Attic', mx: 0.2, my: 0.2, scene: {} } } });
    await act('settings', { info: { title: 'Changed', text: '' }, turnSeconds: 30 });
    await act('campaignMeta', { name: 'Renamed in a test' });
    assert.equal((await act('addAsset', { kind: 'sprite', name: 'blob', dataUrl: PNG })).ok, true);
    s = await until(
      tq,
      (x) => x.closeups.length === 0 && x.scenes.length === 2 && x.info.title === 'Changed' && x.assets.length === was.assets + 1,
      'the test’s changes',
    );
    const { save: midTest } = await act('saveGame', { name: 'During' });
    assert.deepEqual(
      [midTest.closeups.length, midTest.scenes.length, midTest.info.title, midTest.camp.name, midTest.assets.length],
      [1, 1, 'The Night Shift', 'Night shift', was.assets],
      'a game saved during a test is the campaign as it was before it',
    );
    await act('test', { stop: true });
    s = await until(tq, (x) => !x.testing, 'the end of the test');
    tq.ctl.abort();
    assert.deepEqual(s.scenes, was.scenes, 'the map is back');
    assert.deepEqual(s.closeups, was.closeups, 'the close-ups are back');
    assert.deepEqual(s.info, was.info, 'the title screen is back');
    assert.deepEqual(s.settings, was.settings, 'the settings are back');
    assert.deepEqual(s.camp, was.camp, 'the campaign is back');
    assert.equal(s.assets.length, was.assets, 'a picture added during the test is gone');
    assert.equal(s.scene.narration, 'Not this.', 'the stage as it was when the test began');
    assert.deepEqual([s.turn, s.whose, s.historyLen, s.mode], [0, 'director', 0, 'prep']);
  }

  /* ---------- a campaign: a story begins from it, another loads it; its pictures keep their ids ---------- */
  {
    const DOLL = 'd:h552.t359.a201.l133',
      PIC = 'abcabcabcabc',
      DATA = PNG.split(',')[1];
    const campaign = {
      twofoldCampaign: 2,
      id: 'camp-night',
      name: 'Night shift',
      type: 'adventure',
      info: { title: 'Night shift', text: 'Nobody leaves.', image: 'c:' + PIC },
      rules: { type: 'adventure', modules: { inventory: true, stats: true }, player: 'free' },
      settings: { turnSeconds: 90, keepSets: true, actLine: true },
      scenes: [
        {
          id: 'hall',
          name: 'Hall',
          mx: 0.3,
          my: 0.5,
          scene: {
            backdrop: 'b:hall',
            heroId: 'hero',
            entities: [
              { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
              { id: 'box', asset: 'c:' + PIC, x: 0.6, y: 0.8 },
            ],
          },
        },
        {
          id: 'yard',
          name: 'Yard',
          mx: 0.7,
          my: 0.5,
          scene: { backdrop: 'b:meadow', heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero', x: 0.5, y: 0.9 }] },
        },
      ],
      closeups: [{ id: 'desk', name: 'The desk', image: 'c:' + PIC }],
      start: 'yard',
      hero: { asset: DOLL, name: 'Ada', sheet: { attrs: { str: 13 }, inv: [{ id: 'k', asset: 'p:key-gold', name: 'Key' }] } },
      vars: [{ id: 'gold', name: 'Gold', kind: 'num', value: 5 }],
      assets: [{ id: PIC, kind: 'sprite', name: 'box', mime: 'image/png', data: DATA }],
    };
    /* a new story begins from it */
    const D = 'camp-director-01';
    const made = await post('/api/rooms', { token: D, name: 'Mia', type: 'free', campaign });
    const o = listen(made.code, D);
    let s = await until(o, (x) => x.code === made.code, 'the story from the campaign');
    assert.equal(s.rules.type, 'adventure', 'a campaign of a known kind is played as that kind');
    assert.deepEqual([s.camp.id, s.camp.name, s.camp.lib, s.camp.start], ['camp-night', 'Night shift', false, 'yard']);
    assert.equal(s.scene.sceneId, 'yard', 'the stage is the start scene');
    const me = s.scene.entities.find((e) => e.id === s.scene.heroId);
    assert.deepEqual([me.asset, me.name, me.x, me.y], [DOLL, 'Ada', 0.5, 0.9], 'with the campaign’s hero, where the scene has them');
    assert.equal(s.scene.sheet.attrs.str, 13, 'and the starting sheet');
    assert.equal(s.scene.sheet.inv[0].name, 'Key');
    assert.deepEqual(s.scene.vars, { gold: 5 }, 'and the starting values of its variables');
    assert.deepEqual([s.settings.turnSeconds, s.info.title, s.closeups[0].id, s.scenes.length], [90, 'Night shift', 'desk', 2]);
    assert.equal((await fetch(`${base}/api/rooms/${made.code}/assets/${PIC}`)).status, 200, 'its picture, under its own id');
    /* pictures with their ids: the same one again adds nothing; another under the same id is refused */
    const act = (type, data) => post(`/api/rooms/${made.code}/act`, { token: D, type, ...data });
    assert.equal((await act('assetsPut', { assets: campaign.assets })).added, 0);
    assert.equal((await act('assetsPut', { assets: [{ ...campaign.assets[0], data: 'AAAA' + DATA.slice(4) + 'AAAA' }] })).status, 409);
    assert.equal(s.assets.length, 1);
    /* loaded into a story being prepared: its world, its hero, any time */
    const T = 'camp-preparer-01';
    const prep = await post('/api/rooms', { token: T, name: 'Mia', mode: 'prep', type: 'adventure' });
    const q = listen(prep.code, T);
    await until(q, (x) => x.code === prep.code, 'the story being prepared');
    const pact = (type, data) => post(`/api/rooms/${prep.code}/act`, { token: T, type, ...data });
    const noPic = { ...campaign, assets: [] };
    assert.equal((await pact('assetsPut', { assets: campaign.assets })).added, 1);
    const r = await pact('campaignLoad', { campaign: noPic, how: 'replace' });
    assert.equal(r.ok, true);
    assert.equal(r.scene.sceneId, 'yard');
    s = await until(q, (x) => x.camp.id === 'camp-night', 'the campaign loaded');
    assert.deepEqual(
      [s.camp.lib, s.scenes.length, s.closeups.length, s.scene.entities.find((e) => e.id === s.scene.heroId).asset],
      [true, 2, 1, DOLL],
    );
    assert.equal(s.rules.type, 'adventure');
    /* a story being played: only on the Director's turn, never during a test */
    const { code, act: pairAct, close } = await pair('camp-director-02', 'camp-player-0002');
    assert.equal((await pairAct('camp-player-0002', 'campaignLoad', { campaign: noPic, how: 'replace' })).status, 403, 'not the Player');
    await pairAct('camp-director-02', 'submit', { turn: 0, scene: { heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero' }] } });
    assert.equal((await pairAct('camp-director-02', 'campaignLoad', { campaign: noPic, how: 'replace' })).status, 409, 'not on the Player’s turn');
    assert.equal((await post('/api/rooms', { token: 'camp-director-03', campaign: { twofoldCampaign: 7 } })).status, 400, 'not a campaign');
    assert.ok(code);
    close();
    o.ctl.abort();
    q.ctl.abort();
  }
  /* ---------- the map changes one operation at a time, and no stage ever shows half a way ---------- */
  {
    const T = 'map-preparer-0001';
    const made = await post('/api/rooms', { token: T, name: 'Mia', mode: 'prep', type: 'free' });
    const q = listen(made.code, T);
    let s = await until(q, (x) => x.code === made.code, 'the story being prepared');
    const A = s.scenes[0].id,
      act = (type, data) => post(`/api/rooms/${made.code}/act`, { token: T, type, ...data }),
      op = (o) => act('mapOp', { op: o });
    assert.equal((await op({ op: 'add', doc: { id: 'cellar', name: 'Cellar', mx: 0.5, my: 0.9, scene: { backdrop: 'b:cellar' } } })).ok, true);
    assert.equal((await op({ op: 'connect', a: A, b: 'cellar', ends: { a: { id: 'down' }, b: { id: 'up' } } })).ok, true);
    s = await until(q, (x) => x.scenes.length === 2 && x.scene.exits.length === 1, 'the way, on the map and on the stage');
    assert.deepEqual([s.scene.exits[0].id, s.scene.exits[0].to, s.scene.exits[0].pair], ['down', 'cellar', 'up']);
    assert.deepEqual(
      s.scenes[1].scene.exits.map((y) => [y.id, y.to, y.pair]),
      [['up', A, 'down']],
    );
    assert.equal(s.camp.mapRev, 2);
    /* a stage kept without the way (a copy from before it was made): the way stays, the sign is the stage's */
    const old = { ...s.scene, exits: [{ id: 'down', to: 'elsewhere', pair: '', label: 'Stairs', x: 0.2, y: 0.9 }] };
    assert.equal((await act('keepStage', { scene: { ...old, exits: [] } })).ok, true);
    assert.equal((await act('keepStage', { scene: old })).ok, true);
    assert.equal((await op({ op: 'rename', id: 'cellar', name: 'Deep cellar' })).ok, true);
    s = await until(q, (x) => x.scenes[1].name === 'Deep cellar', 'the new name');
    assert.deepEqual([s.scene.exits.length, s.scene.exits[0].to, s.scene.exits[0].label], [1, 'cellar', 'Stairs']);
    /* a change that cannot be made says why, and changes nothing */
    const no = await op({ op: 'connect', a: A, b: 'nowhere', ends: { a: { id: 'x1' }, b: { id: 'y1' } } });
    assert.deepEqual([no.status, /not on the map/.test(no.error)], [400, true]);
    assert.equal((await op({ op: 'twirl' })).status, 400);
    assert.equal((await op({ op: 'unlink', id: 'cellar', exitId: 'up' })).ok, true);
    s = await until(q, (x) => !x.scene.exits.length, 'the way gone from both scenes and the stage');
    assert.deepEqual([s.scenes[0].scene.exits.length, s.scenes[1].scene.exits.length], [0, 0]);
    q.ctl.abort();
    /* a story being played: only the Director changes the map; a turn's stage shows the ways its scene has */
    const P = await pair('map-director-0002', 'map-player-00002');
    assert.equal((await P.act('map-director-0002', 'prepSave', { scene: {} })).status, 400, 'a story being played is not autosaved');
    const pop = (tok, o) => P.act(tok, 'mapOp', { op: o });
    assert.equal((await pop('map-player-00002', { op: 'add', doc: { id: 'yard', scene: {} } })).status, 403);
    assert.equal((await pop('map-director-0002', { op: 'add', doc: { id: 'yard', name: 'Yard', scene: {} } })).ok, true);
    assert.equal((await pop('map-director-0002', { op: 'add', doc: { id: 'shed', name: 'Shed', scene: {} } })).ok, true);
    assert.equal((await pop('map-director-0002', { op: 'connect', a: 'yard', b: 'shed', ends: { a: { id: 'door' }, b: { id: 'back' } } })).ok, true);
    await P.act('map-director-0002', 'submit', {
      turn: 0,
      scene: {
        sceneId: 'yard',
        heroId: 'hero',
        entities: [{ id: 'hero', asset: 'p:hero' }],
        exits: [{ id: 'gate', to: '', label: 'Gate', x: 0.1, y: 0.5 }],
      },
    });
    const ps = await until(P.p, (x) => x.turn === 1, 'the turn');
    assert.deepEqual(ps.scene.exits.map((x) => x.id).sort(), ['door', 'gate'], 'the way the map has is on the stage, with the stage’s own sign');
    assert.equal(ps.scene.exits.find((x) => x.id === 'door').pair, undefined, 'the Player is not told how ways pair up');
    P.close();
  }
  /* ---------- the workbench: another stage prepared while the story is played, unseen by the Player ---------- */
  {
    const D = 'bench-director-01',
      Pl = 'bench-player-0001',
      P = await pair(D, Pl),
      act = (type, data, who = D) => P.act(who, type, data),
      op = (o) => act('mapOp', { op: o });
    await op({ op: 'add', doc: { id: 'hall', name: 'Hall', mx: 0.3, my: 0.5, scene: { backdrop: 'b:hall' } } });
    await op({ op: 'add', doc: { id: 'cellar', name: 'Cellar', mx: 0.7, my: 0.5, scene: { backdrop: 'b:cellar' } } });
    await op({ op: 'connect', a: 'hall', b: 'cellar', ends: { a: { id: 'down' }, b: { id: 'up' } } });
    const stage = { sceneId: 'hall', heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero' }], exits: [] };
    assert.equal((await act('benchOpen', { sceneId: 'cellar' }, Pl)).status, 403, 'not the Player');
    assert.equal((await act('benchOpen', { sceneId: 'nowhere' })).status, 404);
    /* on the Director's own turn: their clock waits while the workbench is open, and no turn is sent from it */
    let r = await act('benchOpen', { sceneId: 'cellar' });
    assert.deepEqual([r.ok, r.bench.sceneId, r.bench.scene.backdrop], [true, 'cellar', 'b:cellar']);
    assert.equal((await act('submit', { turn: 0, scene: stage })).status, 409, 'no turn is sent from the workbench');
    assert.equal((await act('benchClose', { how: 'close' })).ok, true);
    assert.equal((await act('submit', { turn: 0, scene: stage })).ok, true);
    let ds = await until(P.d, (x) => x.turn === 1, 'the Player’s turn');
    assert.equal((await act('benchOpen', { sceneId: 'hall' })).status, 409, 'not the scene the Player is in');
    r = await act('benchOpen', { sceneId: 'cellar' });
    assert.equal(r.ok, true);
    assert.equal((await act('benchOpen', { sceneId: 'hall' })).status, 409, 'one stage at a time');
    const skull = { id: 'skull1', asset: 'p:skull', x: 0.4, y: 0.8 };
    r = await act('benchSave', { sceneId: 'cellar', scene: { ...r.bench.scene, entities: [...r.bench.scene.entities, skull] } });
    assert.equal(r.ok, true);
    /* a change of the map reaches the copy: no copy ever shows half a way */
    await op({ op: 'unlink', id: 'cellar', exitId: 'up' });
    ds = await until(P.d, (x) => x.bench && x.bench.sceneId === 'cellar' && !x.bench.scene.exits.length, 'the way gone from the copy too');
    assert.ok(
      ds.bench.scene.entities.some((e) => e.id === 'skull1'),
      'the copy keeps what was put on it',
    );
    assert.ok(!ds.scenes.find((x) => x.id === 'cellar').scene.entities.some((e) => e.id === 'skull1'), 'the map does not have it yet');
    const ps = await until(P.p, (x) => x.camp === undefined && x.turn === 1, 'the Player’s view');
    assert.equal(ps.bench, undefined, 'the Player is never told of the workbench');
    assert.equal(ps.later, undefined);
    /* the Player ends their turn: the Director's clock waits until the workbench is put away */
    await act('submit', { turn: 1, x: 0.5, y: 0.8, say: 'Hm.' }, Pl);
    ds = await until(P.d, (x) => x.turn === 2, 'the Director’s turn');
    assert.equal(ds.paused, true, 'the Director’s clock waits');
    assert.equal((await act('benchClose', { how: 'save' })).ok, true);
    ds = await until(P.d, (x) => !x.bench, 'the workbench put away');
    assert.ok(
      ds.scenes.find((x) => x.id === 'cellar').scene.entities.some((e) => e.id === 'skull1'),
      'saved: the scene has it',
    );
    assert.equal(ds.paused, false, 'and the clock runs');
    assert.deepEqual(ds.later, {});
    /* keep for later; a saved game keeps a copy that is open; the end of the story keeps it for later */
    await act('submit', { turn: 2, scene: stage });
    await until(P.d, (x) => x.turn === 3, 'the Player’s turn again');
    r = await act('benchOpen', { sceneId: 'cellar' });
    const candle = { id: 'candle1', asset: 'p:candle', x: 0.6, y: 0.8 };
    await act('benchClose', { how: 'later', scene: { ...r.bench.scene, entities: [...r.bench.scene.entities, candle] } });
    ds = await until(P.d, (x) => !x.bench && x.later.cellar, 'kept for later');
    assert.ok(ds.later.cellar.scene.entities.some((e) => e.id === 'candle1'));
    assert.ok(!ds.scenes.find((x) => x.id === 'cellar').scene.entities.some((e) => e.id === 'candle1'), 'applied nowhere');
    r = await act('benchOpen', { sceneId: 'cellar' });
    assert.ok(
      r.bench.scene.entities.some((e) => e.id === 'candle1'),
      'opened again, it goes on from the copy kept for later',
    );
    const saved = (await act('saveGame', { name: 'With a bench' })).save;
    assert.ok(
      saved.later.cellar.scene.entities.some((e) => e.id === 'candle1'),
      'a saved game keeps the copy',
    );
    assert.equal((await act('laterUse', { sceneId: 'cellar', how: 'save' })).status, 409, 'not while it is on the workbench');
    await act('benchClose', { how: 'close' });
    assert.equal((await act('laterUse', { sceneId: 'cellar', how: 'discard' })).ok, true);
    ds = await until(P.d, (x) => !x.later.cellar, 'discarded');
    r = await act('benchOpen', { sceneId: 'cellar' });
    await act('benchSave', { sceneId: 'cellar', scene: { ...r.bench.scene, entities: [...r.bench.scene.entities, candle] } });
    await act('end', {});
    ds = await until(P.d, (x) => x.ended, 'the end');
    assert.deepEqual([ds.bench, ds.later.cellar && ds.later.cellar.scene.entities.some((e) => e.id === 'candle1')], [null, true], 'kept for later');
    P.close();
    /* not in a story preparing a campaign (every stage is prepared there), nor in a test */
    const prep = await post('/api/rooms', { token: 'bench-preparer-1', name: 'Mia', mode: 'prep', type: 'free' });
    const pr = await post(`/api/rooms/${prep.code}/act`, { token: 'bench-preparer-1', type: 'benchOpen', sceneId: 'x' });
    assert.equal(pr.status, 400);
  }
  /* ---------- endings and variables: only the campaign's variables are kept; a step ends the story on an ending ---------- */
  {
    const D = 'end-director-0001',
      Pl = 'end-player-000001',
      P = await pair(D, Pl),
      act = (type, data, who = D) => P.act(who, type, data);
    await act('campaignMeta', {
      endings: [{ id: 'esc', name: 'Escaped', title: 'Out at last', kind: 'good' }],
      vars: [
        { id: 'gold', name: 'Gold', kind: 'num', value: 5, show: true },
        { id: 'lit', name: 'Lantern lit', kind: 'flag', value: false },
      ],
    });
    const stage = { heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero' }], vars: { gold: '12', lit: true, junk: 3 } };
    await act('submit', { turn: 0, scene: stage });
    let ds = await until(P.d, (x) => x.turn === 1, 'the Player’s turn');
    assert.deepEqual(ds.scene.vars, { gold: 12, lit: true }, 'only the campaign’s variables, each as its kind holds it');
    let ps = await until(P.p, (x) => x.turn === 1, 'the Player’s view');
    assert.deepEqual(ps.scene.vars, { gold: 12 }, 'the Player is sent only what they are shown');
    assert.deepEqual(ps.varsShown, [{ id: 'gold', name: 'Gold', kind: 'num', value: 5 }]);
    assert.equal(ps.ending, null);
    await act('submit', { turn: 1, x: 0.5, y: 0.8 }, Pl);
    ds = await until(P.d, (x) => x.turn === 2, 'the Director’s turn');
    assert.deepEqual(ds.scene.vars, { gold: 12, lit: true }, 'the Player’s turn leaves them as they are');
    await act('submit', { turn: 2, scene: { ...stage, steps: [{ ...stage, ending: 'esc' }] } });
    ps = await until(P.p, (x) => x.ended, 'the end');
    assert.deepEqual([ps.turn, ps.ending && ps.ending.title], [3, 'Out at last'], 'the turn is played, then the story ends on it');
    ds = await until(P.d, (x) => x.ended, 'the end, for the Director');
    assert.equal(ds.ending.name, 'Escaped');
    P.close();
    const Q = await pair('end-director-0002', 'end-player-000002');
    await Q.act('end-director-0002', 'end', { ending: 'nope' });
    const qs = await until(Q.p, (x) => x.ended, 'a plain end');
    assert.equal(qs.ending, null, 'an ending the campaign does not have: the story ends plainly');
    Q.close();
    /* bug T4: one person playing both sides is shown the variables a Player is shown — on the Player's turns */
    const T = 'end-both-sides-01',
      one = await post('/api/rooms', { token: T, mode: 'hotseat', type: 'adventure' }),
      o = listen(one.code, T),
      oact = (type, data) => post(`/api/rooms/${one.code}/act`, { token: T, type, ...data });
    await until(o, (x) => x.code === one.code, 'the story played on both sides');
    await oact('campaignMeta', {
      vars: [
        { id: 'gold', name: 'Gold', kind: 'num', value: 5, show: true },
        { id: 'lit', name: 'Lit', kind: 'flag' },
      ],
    });
    assert.equal((await until(o, (x) => x.camp.vars.length === 2, 'the variables')).varsShown, undefined, 'not on the Director’s turn');
    await oact('submit', { turn: 0, scene: { heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero' }] } });
    const os = await until(o, (x) => x.turn === 1, 'the Player’s turn');
    assert.deepEqual(os.varsShown, [{ id: 'gold', name: 'Gold', kind: 'num', value: 5 }], 'on the Player’s turn, as a Player sees them');
    o.ctl.abort();
  }
  console.log('PROTOCOL OK');
} finally {
  srv.kill();
  await sleep(400);
  try {
    fs.rmSync(dataDir, { recursive: true, force: true });
  } catch {
    /* still saving */
  }
}
