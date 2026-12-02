// Dialogue trees without a browser: the model (shared/dialogue.js) and the server — the Director keeps trees with the
// campaign, the Player is sent only those of beings they can meet, a turn carries a conversation, the Director routes
// the Player's own words, a saved game keeps the trees.
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cleanDialogue, cleanTalk, replayTalk, stepTalk, treesOnStage, MAX_TREES, MAX_NODES, MAX_ANSWERS } from '../public/shared/dialogue.js';
import { cleanScene, newScene } from '../public/shared/scene-schema.js';

/* ---------- the model ---------- */
const KEEPER = {
  id: 'keeper',
  name: 'The keeper',
  speaker: 'old',
  start: 'hi',
  nodes: [
    {
      id: 'hi',
      line: 'Welcome, stranger.',
      free: true,
      note: 'He lies about the key.',
      answers: [
        { id: 'who', text: 'Who are you?', to: 'me' },
        { id: 'bye', text: 'Goodbye.', to: 'end' },
      ],
    },
    { id: 'me', line: 'I keep the lighthouse.', answers: [{ id: 'back', text: 'Tell me more.', to: 'hi' }] },
  ],
};
{
  const [t, ...rest] = cleanDialogue([
    { ...KEEPER, nodes: [...KEEPER.nodes, { id: 'me', line: 'twice' }, { id: 'end', line: 'not an id a line may have' }] },
    { ...KEEPER, name: 'the same id again' },
    { id: 'bad id!' },
    { id: 'empty', start: 'nowhere', nodes: [] },
    {
      id: 'links',
      nodes: [
        {
          id: 'a',
          line: 'x'.repeat(500),
          answers: [
            { id: 'q', text: 'y'.repeat(200), to: 'gone' },
            { id: 'q', text: 'twice' },
          ],
        },
      ],
    },
  ]);
  assert.deepEqual(
    t.nodes.map((n) => n.id),
    ['hi', 'me'],
    'node ids are unique, and "end" is no node',
  );
  assert.equal(t.nodes[0].note, 'He lies about the key.');
  assert.deepEqual(
    rest.map((x) => x.id),
    ['empty', 'links'],
    'a tree id once, and a valid one',
  );
  assert.equal(rest[0].nodes.length, 1, 'a tree without lines gets one to start from');
  assert.equal(rest[0].start, rest[0].nodes[0].id);
  const n = rest[1].nodes[0];
  assert.deepEqual(
    [n.line.length, n.answers.length, n.answers[0].text.length, n.answers[0].to],
    [300, 1, 120, 'end'],
    'sizes, and a dangling link ends it',
  );
  const many = cleanDialogue(
    Array.from({ length: 40 }, (_, i) => ({
      id: 't' + i,
      nodes: Array.from({ length: 50 }, (_, j) => ({ id: 'n' + j, answers: Array.from({ length: 9 }, (_, k) => ({ id: 'a' + k, to: 'n0' })) })),
    })),
  );
  assert.deepEqual([many.length, many[0].nodes.length, many[0].nodes[0].answers.length], [MAX_TREES, MAX_NODES, MAX_ANSWERS]);
  assert.deepEqual(cleanTalk({ tree: 'keeper', node: 'hi', with: 'old', said: 'Hello\nthere' }), {
    tree: 'keeper',
    node: 'hi',
    with: 'old',
    said: 'Hello there',
  });
  assert.equal(cleanTalk({ tree: 'keeper' }), null);
}
{
  /* a conversation, step by step */
  const trees = cleanDialogue([KEEPER]);
  const scene = cleanScene({
    heroId: 'hero',
    entities: [
      { id: 'hero', asset: 'p:hero' },
      { id: 'old', asset: 'p:hero', name: 'Old keeper', active: { verbs: ['Talk to'], re: { 'Talk to': { dialogue: 'keeper' } } } },
      { id: 'ghost', asset: 'p:hero', hidden: true, active: { verbs: ['Talk to'], re: { 'Talk to': { dialogue: 'keeper' } } } },
      { id: 'mute', asset: 'p:hero', active: { verbs: ['Talk to'], re: { 'Talk to': { text: 'Silence.' } } } },
    ],
  });
  assert.deepEqual([...treesOnStage(scene)], ['keeper'], 'the trees visible beings open');
  assert.equal(stepTalk(trees, scene, null, { t: 'keeper', open: 'ghost' }), null, 'nobody talks to what they cannot see');
  assert.equal(stepTalk(trees, scene, null, { t: 'keeper', open: 'mute' }), null, 'a thing opens only its own tree');
  let r = replayTalk(trees, scene, [
    { t: 'keeper', open: 'old' },
    { t: 'keeper', n: 'me', a: 'back' }, // not where the conversation is: left out
    { t: 'keeper', n: 'hi', a: 'who' },
    { t: 'keeper', n: 'me', a: 'back' },
    { t: 'keeper', n: 'hi', say: '  Can I borrow your boat?  ' },
    { t: 'keeper', n: 'hi', a: 'bye' }, // after their own words nothing more is taken
  ]);
  assert.deepEqual(r.talk, { tree: 'keeper', node: 'hi', with: 'old', said: 'Can I borrow your boat?' });
  assert.deepEqual(r.told, [
    { t: 'keeper', who: 'Old keeper', open: true, a: 'Welcome, stranger.' },
    { t: 'keeper', who: 'Old keeper', q: 'Who are you?', a: 'I keep the lighthouse.' },
    { t: 'keeper', who: 'Old keeper', q: 'Tell me more.', a: 'Welcome, stranger.' },
    { t: 'keeper', who: 'Old keeper', q: 'Can I borrow your boat?', free: true },
  ]);
  /* going on from where it stood; own words only where the Director allows them; Goodbye ends it */
  scene.talk = { tree: 'keeper', node: 'me', with: 'old', said: 'stale words' };
  r = replayTalk(trees, scene, [{ t: 'keeper', n: 'me', say: 'Nope' }]);
  assert.deepEqual([r.talk.node, r.talk.said, r.told.length], ['me', '', 0], 'no own words at a line that does not allow them; old words are gone');
  r = replayTalk(trees, scene, [
    { t: 'keeper', n: 'me', a: 'back' },
    { t: 'keeper', n: 'hi', a: 'bye' },
  ]);
  assert.equal(r.talk, null);
  assert.deepEqual(r.told.at(-1), { t: 'keeper', who: 'Old keeper', q: 'Goodbye.', end: true });
  r = replayTalk(trees, scene, [{ t: 'keeper', n: 'me', leave: true }]);
  assert.deepEqual([r.talk, r.told], [null, [{ t: 'keeper', who: 'Old keeper', left: true }]]);
  scene.talk = { tree: 'gone', node: 'hi', with: 'old', said: '' };
  assert.equal(replayTalk(trees, scene, []).talk, null, 'a conversation in a tree that is gone is over');
  /* a reaction keeps its tree */
  const back = cleanScene(
    { entities: [{ id: 'old', asset: 'p:hero', active: { verbs: ['Talk to'], re: { 'Talk to': { dialogue: 'keeper' } } } }] },
    newScene(),
  );
  assert.deepEqual(back.entities[0].active.re['Talk to'], { text: '', used: false, closeup: '', dialogue: 'keeper' });
}

{
  /* solo play: the computer Director answers the Player's own words with the line that fits them best, or ends the
     conversation politely — never the same line again; the computer hero talks as a person would, and rolls only when
     asked */
  const { botMove } = await import('../server/bots.js');
  const { seeded } = await import('./seeded.js');
  const trees = cleanDialogue([
    { ...KEEPER, nodes: [...KEEPER.nodes, { id: 'boat', line: 'The boat? It sank with the last keeper.', free: true, answers: [] }] },
  ]);
  const at = (node, said, extra = {}) =>
    cleanScene({
      heroId: 'hero',
      entities: [
        { id: 'hero', asset: 'p:hero' },
        { id: 'old', asset: 'p:innkeeper', name: 'Old keeper', active: { verbs: ['Talk to'], re: { 'Talk to': { dialogue: 'keeper' } } } },
      ],
      talk: node ? { tree: 'keeper', node, with: 'old', said } : null,
      ...extra,
    });
  const move = async (role, scene) =>
    botMove({ role, scene, rules: { type: 'adventure', modules: {} }, names: {}, turn: 3, memory: { place: 'forest', beat: 1 }, history: [], trees });
  const random = Math.random;
  Math.random = seeded(5);
  try {
    let sc = (await move('director', at('hi', 'Can I borrow your boat?'))).scene;
    assert.deepEqual(sc.talk, { tree: 'keeper', node: 'boat', with: 'old', said: '' }, 'their words lead to the line that shares them');
    sc = (await move('director', at('hi', 'who are you'))).scene;
    assert.equal(sc.talk.node, 'me', 'an answer on offer, typed: where that answer leads');
    sc = (await move('director', at('boat', 'Bananas are yellow.'))).scene;
    assert.equal(sc.talk, null, 'nothing fits and nowhere to go on: the conversation ends');
    assert(sc.entities.find((e) => e.id === 'old').say, '…with a word of farewell');
    let talked = 0;
    for (let i = 0; i < 24; i++) {
      const scene = at('', '', i === 0 ? { ask: { kind: 'roll', sides: 20, text: 'Roll for it' } } : {}),
        m = await move('player', scene);
      assert.deepEqual(m.answer, i === 0 ? { roll: true } : null, 'the computer hero rolls when asked, and only then');
      assert(!m.roll, 'no roll of its own');
      if (!m.talked.length) continue;
      talked++;
      const r = replayTalk(trees, scene, m.talked);
      assert.equal(r.told.length, m.talked.length, 'every step it takes is one the box accepts');
    }
    assert(talked >= 6, `it talks to someone who would talk (${talked} of 24 turns)`);
  } finally {
    Math.random = random;
  }
}

/* ---------- the server ---------- */
const PORT = 3169 + Number(process.env.E2E_PORT_SHIFT || 0),
  base = `http://localhost:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twofold-'));
const srv = spawn('node', [new URL('../server.js', import.meta.url).pathname], {
  env: { ...process.env, PORT, DATA_DIR: dataDir },
  stdio: 'inherit',
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = async (p, body) => {
  const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
function listen(code, token) {
  const o = { state: null, ctl: new AbortController() };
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
          if (m.startsWith('data: ')) o.state = JSON.parse(m.slice(6));
        }
      }
    })
    .catch(() => {});
  return o;
}
async function until(o, ok, what) {
  for (let i = 0; i < 150; i++) {
    if (o.state && ok(o.state)) return o.state;
    await sleep(30);
  }
  throw new Error('Timed out waiting for: ' + what);
}

try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base + '/api/health')).ok) break;
    } catch {
      /* not listening yet */
    }
    await sleep(50);
  }
  const D = 'dialogue-director-1',
    P = 'dialogue-player-002';
  const { code } = await post('/api/rooms', { token: D, name: 'Mia', type: 'adventure' });
  await post(`/api/rooms/${code}/join`, { token: P, name: 'Sam' });
  const d = listen(code, D),
    p = listen(code, P);
  await until(d, (s) => s.online.player, 'both online');
  await until(p, (s) => s.online.director, 'both online');
  const act = (token, type, data) => post(`/api/rooms/${code}/act`, { token, type, ...data });

  /* the Director keeps the trees with the campaign; the Player may not, and knows none until a being opens one */
  assert.equal((await act(P, 'dialogue', { list: [KEEPER] })).status, 403);
  const rev = d.state.camp.rev;
  await act(D, 'dialogue', { list: [KEEPER, { id: 'other', name: 'Nobody here', nodes: [{ id: 'x', line: 'Secret.' }] }] });
  let s = await until(d, (x) => x.dialogue.length === 2, 'the trees kept');
  assert.equal(s.camp.dialogue.length, 2, 'they are the campaign’s');
  assert(s.camp.rev > rev, 'a change of the campaign');
  assert.deepEqual(p.state.dialogue, [], 'the Player is sent no tree nothing opens');
  const scene = {
    heroId: 'hero',
    entities: [
      { id: 'hero', asset: 'p:hero', x: 0.3, y: 0.8 },
      { id: 'old', asset: 'p:hero', name: 'Old keeper', x: 0.4, y: 0.8, active: { verbs: ['Talk to'], re: { 'Talk to': { dialogue: 'keeper' } } } },
    ],
  };
  await act(D, 'submit', { turn: 0, scene });
  s = await until(p, (x) => x.turn === 1, 'the Player’s turn');
  assert.deepEqual(
    s.dialogue.map((t) => t.id),
    ['keeper'],
    'only the tree of the being on the stage',
  );
  assert.equal(s.dialogue[0].nodes[0].note, '', 'without the Director’s notes');

  /* the Player's turn: pre-set answers, then their own words */
  await act(P, 'submit', {
    turn: 1,
    talked: [
      { t: 'keeper', open: 'old' },
      { t: 'keeper', n: 'hi', a: 'who' },
      { t: 'keeper', n: 'me', a: 'back' },
      { t: 'keeper', n: 'hi', say: 'Can I borrow your boat?' },
    ],
  });
  s = await until(d, (x) => x.turn === 2, 'the Director’s turn');
  assert.deepEqual(s.scene.talk, { tree: 'keeper', node: 'hi', with: 'old', said: 'Can I borrow your boat?' });
  assert.deepEqual(
    s.scene.talked.map((r) => r.q || (r.open && 'open')),
    ['open', 'Who are you?', 'Tell me more.', 'Can I borrow your boat?'],
  );
  /* the Director leads their words to a line; the Player goes on from there */
  await act(D, 'submit', { turn: 2, scene: { ...s.scene, talk: { ...s.scene.talk, node: 'me', said: '' } } });
  s = await until(p, (x) => x.turn === 3, 'the Player’s turn again');
  assert.deepEqual(s.scene.talk, { tree: 'keeper', node: 'me', with: 'old', said: '' }, 'the box opens again at that line');
  assert.deepEqual(s.scene.talked, [], 'last turn’s words are not told twice');
  await act(P, 'submit', { turn: 3, talked: [{ t: 'keeper', n: 'me', leave: true }] });
  s = await until(d, (x) => x.turn === 4, 'the Director’s turn again');
  assert.equal(s.scene.talk, null, 'Leave closes it');
  assert.deepEqual(s.scene.talked, [{ t: 'keeper', who: 'Old keeper', left: true }]);

  /* a saved game keeps the trees */
  const { save } = await act(D, 'saveGame', { name: 'Talks' });
  assert.deepEqual(
    save.camp.dialogue.map((t) => t.id),
    ['keeper', 'other'],
  );
  const again = await post('/api/rooms', { token: 'dialogue-again-03', type: 'adventure', restore: save });
  const r = listen(again.code, 'dialogue-again-03');
  s = await until(r, (x) => x.code === again.code, 'the restored story');
  assert.equal(s.dialogue[0].nodes[0].note, 'He lies about the key.', 'the trees come back whole');
  /* a tree taken away ends the conversation held in it */
  await act(D, 'submit', { turn: 4, scene: { ...d.state.scene, talk: { tree: 'keeper', node: 'hi', with: 'old', said: '' } } });
  await until(d, (x) => x.turn === 5 && x.scene.talk, 'a conversation going on');
  await act(D, 'dialogue', { list: [] });
  await until(d, (x) => x.dialogue.length === 0 && !x.scene.talk, 'the conversation to end');
  d.ctl.abort();
  p.ctl.abort();
  r.ctl.abort();

  /* the campaign's variables: an answer on offer only while one holds, answers that change them */
  {
    const D2 = 'dialogue-vars-dir-1',
      P2 = 'dialogue-vars-ply-2';
    const campaign = {
      twofoldCampaign: 2,
      name: 'The shop',
      type: 'adventure',
      vars: [
        { id: 'gold', name: 'Gold', kind: 'num', value: 2 },
        { id: 'met', name: 'Met', kind: 'flag', value: false },
        { id: 'coins', name: 'Coins', kind: 'num', value: 3, show: true }, // shown to the Player
      ],
      dialogue: [
        {
          id: 'shop',
          start: 's',
          nodes: [
            {
              id: 's',
              line: 'Buy something?',
              answers: [
                { id: 'buy', text: 'A lamp (5 gold).', to: 's', need: { v: 'gold', val: 5 }, set: { v: 'gold', val: -5 } },
                { id: 'hi', text: 'Hello.', to: 's', set: { v: 'met', val: true } },
                { id: 'tip', text: 'Here, a tip.', to: 's', set: { v: 'gold', val: -1 } },
                { id: 'again', text: 'Hello again.', to: 's', need: { v: 'met', val: true } },
                { id: 'pay', text: 'A coin for your trouble.', to: 's', set: { v: 'coins', val: -1 } },
              ],
            },
          ],
        },
      ],
    };
    const { code: c2 } = await post('/api/rooms', { token: D2, type: 'adventure', campaign });
    await post(`/api/rooms/${c2}/join`, { token: P2, name: 'Sam' });
    const d2 = listen(c2, D2),
      p2 = listen(c2, P2);
    await until(d2, (x) => x.online.player, 'both online');
    const act2 = (token, type, data) => post(`/api/rooms/${c2}/act`, { token, type, ...data });
    assert.deepEqual(d2.state.dialogue[0].nodes[0].answers[0].need, { v: 'gold', val: 5 }, 'kept with the campaign');
    const stage = JSON.parse(JSON.stringify(d2.state.scene));
    stage.entities.push({
      id: 'shopkeep',
      asset: 'p:hero',
      name: 'Shopkeeper',
      x: 0.4,
      y: 0.8,
      active: { verbs: ['Talk to'], far: true, re: { 'Talk to': { dialogue: 'shop' } } },
    });
    await act2(D2, 'submit', { turn: 0, scene: stage });
    let ps2 = await until(p2, (x) => x.turn === 1, 'the Player’s turn');
    const offer = (st) => st.dialogue[0].nodes[0].answers.map((a) => a.id);
    assert.deepEqual(offer(ps2), ['hi', 'tip', 'pay'], 'only the answers on offer now');
    assert.equal(ps2.dialogue[0].nodes[0].answers[0].set, undefined, 'and nothing of the variables');
    assert.deepEqual(
      ps2.dialogue[0].nodes[0].answers.find((a) => a.id === 'pay').set,
      { v: 'coins', val: -1 },
      'except what an answer changes in one they are shown (their panel shows it at once)',
    );
    await act2(P2, 'submit', {
      turn: 1,
      talked: [
        { t: 'shop', open: 'shopkeep' },
        { t: 'shop', n: 's', a: 'hi' },
        { t: 'shop', n: 's', a: 'again' }, // not on offer when the turn began
        { t: 'shop', n: 's', a: 'tip' },
        { t: 'shop', n: 's', a: 'tip' },
      ],
    });
    const ds2 = await until(d2, (x) => x.turn === 2, 'the Director’s turn');
    assert.deepEqual(ds2.scene.vars, { gold: 0, met: true, coins: 3 }, 'what the answers changed is changed');
    assert.deepEqual(
      ds2.scene.talked.map((x) => x.q || 'open'),
      ['open', 'Hello.', 'Here, a tip.', 'Here, a tip.'],
    );
    await act2(D2, 'submit', { turn: 2, scene: ds2.scene });
    ps2 = await until(p2, (x) => x.turn === 3, 'the Player’s turn again');
    assert.deepEqual(offer(ps2), ['hi', 'tip', 'again', 'pay'], 'now that they have met');
    d2.ctl.abort();
    p2.ctl.abort();
  }
  console.log('DIALOGUE OK');
} finally {
  srv.kill();
  await sleep(300);
  try {
    fs.rmSync(dataDir, { recursive: true, force: true });
  } catch {
    /* still saving */
  }
}
