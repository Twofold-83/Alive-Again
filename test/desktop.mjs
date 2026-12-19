// The server as the desktop app runs it (desktop/main.js; no browser, no Electron needed): it tells its parent the
// port it got, answers only requests that carry the launch key, listens on this computer only, lets a mods folder
// stand in for the game's files (never the rules in shared/), stops a turn's clock while the computer sleeps and while
// the game is closed, and writes everything down when told to quit. The web server is checked to be as before.
import { fork } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const KEY = 'desktop-test-key-'.padEnd(48, 'x');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tmp = (what) => fs.mkdtempSync(path.join(os.tmpdir(), `tt-${what}-`));

/** The server as a child of this script, the way the desktop app starts it: resolves to { child, port, base }. */
function start(env) {
  const child = fork(path.join(ROOT, 'server.js'), [], { env: { ...process.env, PORT: '0', ...env }, silent: true });
  let said = '';
  child.stdout.on('data', (d) => (said += d));
  child.stderr.on('data', (d) => (said += d));
  return new Promise((ok, no) => {
    child.on('message', (m) => m && m.type === 'ready' && ok({ child, port: m.port, base: `http://127.0.0.1:${m.port}` }));
    child.on('exit', (code) => no(new Error(`the server stopped (${code}): ${said}`)));
  });
}
const stopped = (child) => (child.exitCode != null ? Promise.resolve() : new Promise((r) => child.once('exit', r)));
/** Whether a TCP connection to host:port is taken. */
const reaches = (host, port) =>
  new Promise((ok) => {
    const s = net.connect({ host, port, timeout: 1500 });
    s.on('connect', () => (s.destroy(), ok(true)));
    s.on('error', () => ok(false));
    s.on('timeout', () => (s.destroy(), ok(false)));
  });
/** An address of this computer that is not 127.0.0.1, if it has one. */
const outward = () =>
  Object.values(os.networkInterfaces())
    .flat()
    .find((i) => i && i.family === 'IPv4' && !i.internal);

/* ======== the desktop server ======== */
const data = tmp('data'),
  mods = tmp('mods');
/* a story left with its clock running: its deadline passed an hour ago, but it was written down 40 seconds before the
 * deadline, when the game was closed — it goes on with 40 seconds */
const OLD = 'CLOCK',
  oldFile = path.join(data, OLD + '.json');
fs.writeFileSync(
  oldFile,
  JSON.stringify({
    code: OLD,
    updatedAt: Date.now(),
    tokens: { director: 'old-director-01', player: 'old-player-0001' },
    names: { director: 'Dee', player: 'Pip' },
    settings: { turnSeconds: 60, keepSets: false, actLine: true },
    turn: 1,
    whose: 'player',
    deadline: Date.now() - 3600e3,
    remaining: null,
    ended: false,
    lastTimeout: false,
    scene: { backdrop: 'b:hall', heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero', x: 0.5, y: 0.8 }], exits: [] },
    history: [],
    assets: [],
    closeups: [],
    rules: { type: 'free' },
  }),
);
fs.utimesSync(oldFile, new Date(Date.now() - 3640e3), new Date(Date.now() - 3640e3));
/* the mods folder: a look of its own, a new file, and a copy of the rules that must not be used */
fs.mkdirSync(path.join(mods, 'css'), { recursive: true });
fs.mkdirSync(path.join(mods, 'shared'), { recursive: true });
fs.writeFileSync(path.join(mods, 'css', 'home.css'), '/* modded */');
fs.writeFileSync(path.join(mods, 'mine.txt'), 'a file of my own');
fs.writeFileSync(path.join(mods, 'shared', 'battle.js'), 'export const MODDED = 1;');
fs.writeFileSync(path.join(os.tmpdir(), 'tt-outside.txt'), 'outside');

const d = await start({ DESKTOP: '1', DESKTOP_KEY: KEY, DATA_DIR: data, MODS_DIR: mods });
assert(d.port > 0 && d.port !== 3000, 'PORT=0 gives a free port, told to the parent');
const H = { 'x-desktop-key': KEY },
  get = (p, h = H) => fetch(d.base + p, { headers: h });
const post = async (p, body, h = H) =>
  (await fetch(d.base + p, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();

/* ---- only the app's own window is answered ---- */
for (const p of ['/', '/api/health', '/main.js']) {
  assert.equal((await get(p, {})).status, 403, p + ' without the key');
  assert.equal((await get(p, { 'x-desktop-key': KEY.slice(1) })).status, 403, p + ' with a wrong key');
}
assert.equal((await fetch(d.base + '/api/rooms', { method: 'POST', body: '{"token":"aaaaaaaaaa"}' })).status, 403, 'no story is made from outside');
assert.equal((await get('/api/health')).status, 200);
/* ---- on this computer only ---- */
const away = outward();
if (away) assert(!(await reaches(away.address, d.port)), `not reachable from the network (${away.address})`);
assert(await reaches('127.0.0.1', d.port));

/* ---- the mods folder ---- */
assert.equal(await (await get('/css/home.css')).text(), '/* modded */', 'a mod takes the place of the game’s file');
assert.match(await (await get('/css/phone.css')).text(), /phone/i, 'files no mod replaces are the game’s own');
assert.equal(await (await get('/mine.txt')).text(), 'a file of my own', 'a mod may add a file');
for (const p of ['/shared/battle.js', '/SHARED/battle.js', '/px%2f..%2fshared/battle.js'])
  assert.doesNotMatch(await (await get(p)).text(), /MODDED/, p + ': the rules are never taken from the mods folder');
for (const p of ['/..%2ftt-outside.txt', '/px/%2e%2e/%2e%2e/%2e%2e/tt-outside.txt', '/..%2f..%2ftt-outside.txt'])
  assert.doesNotMatch(await (await get(p)).text(), /outside/, p + ': nothing outside the folders');

/* ---- the turn clock ---- */
/** The story's states as they stream to one side; .last is the newest. */
async function watch(code, token) {
  const seen = [],
    r = await fetch(`${d.base}/api/rooms/${code}/events?token=${token}`, { headers: H }),
    rd = r.body.getReader();
  let buf = '';
  (async () => {
    try {
      for (;;) {
        const { value, done } = await rd.read();
        if (done) return;
        buf += Buffer.from(value).toString();
        for (let i; (i = buf.indexOf('\n\n')) >= 0; buf = buf.slice(i + 2)) {
          const msg = buf
            .slice(0, i)
            .split('\n')
            .filter((l) => l.startsWith('data:'))
            .map((l) => l.slice(5).trim())
            .join('');
          if (msg.startsWith('{')) seen.push(JSON.parse(msg));
        }
      }
    } catch {
      /* the server stopped */
    }
  })();
  return {
    seen,
    get last() {
      return seen[seen.length - 1];
    },
  };
}
const old = await watch(OLD, 'old-director-01');
await sleep(400);
assert.equal(old.last.paused, true, 'a story loaded from disk waits for both sides');
assert(
  old.last.remainingMs > 38000 && old.last.remainingMs <= 40100,
  `the time the game was closed is nobody's turn (${old.last.remainingMs} ms left)`,
);

const made = await post('/api/rooms', { token: 'director-token-1', mode: 'director', name: 'Dee', rules: { type: 'free' } });
await post(`/api/rooms/${made.code}/join`, { token: 'player-token-01', name: 'Pip' });
const dee = await watch(made.code, 'director-token-1');
await watch(made.code, 'player-token-01');
await sleep(400);
assert.deepEqual(
  await post(`/api/rooms/${made.code}/act`, { type: 'submit', token: 'director-token-1', turn: 0, scene: dee.last.scene, rid: 'r1' }),
  { ok: true },
);
await sleep(300);
assert.equal(dee.last.paused, false, 'with both sides there, the Player’s turn runs');
d.child.send({ type: 'sleep' });
await sleep(300);
assert.equal(dee.last.paused, true, 'the computer sleeps: the clock stands still');
const before = dee.last.remainingMs;
await sleep(1200);
d.child.send({ type: 'wake' });
await sleep(300);
assert.equal(dee.last.paused, false, 'it wakes: the clock runs again');
assert(before - dee.last.remainingMs < 600, `the sleep cost the turn nothing (${before} -> ${dee.last.remainingMs})`);
d.child.send({ type: 'quit' });
await stopped(d.child);
const kept = JSON.parse(fs.readFileSync(path.join(data, made.code + '.json'), 'utf8'));
assert.equal(kept.deadline, null, 'quitting stops the clock');
assert(kept.remaining > 55000 && kept.remaining <= 61500, `and keeps what was left (${kept.remaining} ms)`);

/* ---- started again on the same folder: every story is there ---- */
const again = await start({ DESKTOP: '1', DESKTOP_KEY: KEY, DATA_DIR: data, MODS_DIR: mods });
assert.equal((await (await fetch(again.base + '/api/health', { headers: H })).json()).rooms, 2);
again.child.send({ type: 'quit' });
await stopped(again.child);

/* ======== the web server: as before ======== */
const webData = tmp('web');
const web = await start({ DATA_DIR: webData, DESKTOP: '', DESKTOP_KEY: '', MODS_DIR: '' });
assert.equal((await fetch(web.base + '/api/health')).status, 200, 'the web server needs no key');
assert.match(await (await fetch(web.base + '/css/home.css')).text(), /gametitle/, 'and has no mods folder');
if (away) assert(await reaches(away.address, web.port), 'and is reachable from the network');
web.child.kill('SIGTERM');
await stopped(web.child);

for (const dir of [data, mods, webData]) fs.rmSync(dir, { recursive: true, force: true });
fs.rmSync(path.join(os.tmpdir(), 'tt-outside.txt'), { force: true });
console.log('DESKTOP-SERVER OK');
