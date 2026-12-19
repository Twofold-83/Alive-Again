/* The web server: static files, the JSON API and the event streams. Zero dependencies.
 *
 * Transport: Server-Sent Events (server -> browser, the full state of a story on every change) and plain JSON
 * POSTs (browser -> server). Both survive flaky mobile networks: EventSource reconnects by itself and every
 * reconnect receives the complete state. */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { syncClock, sleepClocks } from './clock.js';
import { maybeBot } from './bot-runner.js';
import { fail } from './util.js';
import { act, BIG_ACTIONS } from './actions.js';
import { streams, broadcast, heartbeat, rooms, createRoom, joinRoom, loadRooms, saveDirty, saveAllNow, sweep, dirty, roleOf } from './rooms.js';
import { MAX_BODY, MAX_RESTORE, PUBLIC, MIME, PORT, DESKTOP, DESKTOP_KEY, MODS_DIR } from './config.js';
import { loadSpriteWidths, indexText, modNotes } from './sprites.js';
import { redactFor } from './redact.js';
import { modeOf } from './turns.js';
import { safe, SAFE_PATH } from './safe.js';

function readBody(req, max = MAX_BODY, size = {}) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const chunks = [];
    req.on('data', (c) => {
      n += c.length;
      if (n > max) {
        reject(fail(413, 'Request too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      size.n = n;
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(fail(400, 'Bad JSON'));
      }
    });
    req.on('error', reject);
  });
}
function json(res, status, obj) {
  const s = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(s) });
  res.end(s);
}
function validToken(t) {
  return typeof t === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(t);
}
function serveStatic(req, res, pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    rel = '/';
  }
  if (rel === '/') rel = '/index.html';
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  if (rel.includes('\0')) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  const merged = rel === '/px/index.json' && indexText(); // the desktop app: the library with a mod's list merged in
  if (merged) {
    res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    return res.end(merged);
  }
  sendFile(res, [modFile(rel), file].filter(Boolean));
}
/** The first of the files that can be read (a mod's copy, then the game's own), or "Not found". */
function sendFile(res, files) {
  fs.readFile(files[0], (err, buf) => {
    if (err && files.length > 1) return sendFile(res, files.slice(1));
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(files[0])] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(buf);
  });
}
/** Where the mods folder would keep its own copy of a file of the game (rel: '/px/candle.png'), or null. The desktop app
 * has a mods folder laid out like public/: a file put there stands in for the game's own. Not the files of shared/: the
 * server runs those too, and both sides must keep the same rules. Only what really is in the mods folder: a link there
 * may point anywhere on the computer, and a name Windows reads as another ('shared.' is 'shared', 'con.png' the
 * console) is none of the game's. */
function modFile(rel) {
  if (!MODS_DIR) return null;
  const f = path.join(MODS_DIR, rel),
    inside = path.relative(MODS_DIR, f);
  if (!f.startsWith(MODS_DIR + path.sep) || inside.split(/[\\/]/).some((part) => /[. ]$|:|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)))
    return null;
  let real;
  try {
    real = fs.realpathSync(f);
    modsReal ??= fs.realpathSync(MODS_DIR);
  } catch {
    return null; // not there: the game's own
  }
  return real.startsWith(modsReal + path.sep) && !/^shared(?:[\\/]|$)/i.test(path.relative(modsReal, real)) ? real : null;
}
let modsReal = null; // the mods folder, as the computer names it (realpath)

function openStream(req, res, room, token, tab) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 2000\n\n');
  if (!room) {
    res.end('event: gone\ndata: 1\n\n');
    return;
  }
  const s = { res, token, tab: /^[a-z0-9]{1,16}$/.test(tab || '') ? tab : '' }; // tab: which window of the browser listens
  if (!streams.has(room.code)) streams.set(room.code, new Set());
  streams.get(room.code).add(s);
  syncClock(room);
  broadcast(room);
  maybeBot(room);
  req.on('close', () => {
    const set = streams.get(room.code);
    if (set) {
      set.delete(s);
      if (!set.size) streams.delete(room.code);
    }
    syncClock(room);
    broadcast(room);
  });
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  if (!p.startsWith('/api/')) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405);
      return res.end();
    }
    return serveStatic(req, res, p);
  }
  if (p === '/api/health') return json(res, 200, { ok: true, rooms: rooms.size });
  if (p === '/api/mods' && MODS_DIR) return json(res, 200, { notes: modNotes() }); // what of a mod's list was left out, and why

  if (p === '/api/rooms' && req.method === 'POST') {
    const body = await readBody(req, MAX_RESTORE); // a saved game or a campaign brings its pictures along
    if (!validToken(body.token)) throw fail(400, 'Bad token');
    const { room, role } = createRoom(body);
    maybeBot(room);
    return json(res, 200, { code: room.code, role });
  }

  const sm = SAFE_PATH.exec(p);
  if (sm) return json(res, 200, await safe(req, sm, url, (max) => readBody(req, max))); // a copy of a library, kept under a code

  const m = /^\/api\/rooms\/([A-Za-z]{5})\/(join|events|act|history|assets|summary)(?:\/([a-f0-9]{12}))?$/.exec(p);
  if (!m) throw fail(404, 'Not found');
  const room = rooms.get(m[1].toUpperCase());
  const what = m[2];

  if (what === 'events' && req.method === 'GET') return openStream(req, res, room, url.searchParams.get('token'), url.searchParams.get('tab'));
  if (!room) throw fail(404, 'No story with that code');

  if (what === 'join' && req.method === 'POST') {
    const body = await readBody(req);
    if (!validToken(body.token)) throw fail(400, 'Bad token');
    const role = joinRoom(room, body);
    return json(res, 200, { code: room.code, role });
  }
  if (what === 'act' && req.method === 'POST') {
    const size = {},
      body = await readBody(req, MAX_RESTORE, size); // a campaign and its pictures may be large; nothing else may
    if (size.n > MAX_BODY && !BIG_ACTIONS.has(body.type)) throw fail(413, 'Request too large');
    return json(res, 200, await act(room, body.token, body));
  }
  if (what === 'summary' && req.method === 'GET') {
    /* "Continue" on the start screen: a story of this browser, in one line (nothing of what happens in it) */
    const you = roleOf(room, url.searchParams.get('token')),
      other = you === 'player' ? 'director' : 'player';
    return json(res, 200, {
      code: room.code,
      title: (room.info && room.info.title) || (room.camp && room.camp.name) || '',
      story: (room.info && room.info.title) || '', // its title screen
      name: (room.camp && room.camp.name) || '', // its campaign
      kind: room.rules.type,
      how: room.hotseat ? 'both' : room.bot ? 'solo' : 'pair',
      other: room.tokens[other] ? room.names[other] : '', // who plays the other side
      open: !room.tokens.director || !room.tokens.player, // a side is still free to take (else whoever joins watches)
      turn: room.turn,
      whose: room.whose,
      you,
      mode: room.rpg ? 'rpg' : modeOf(room),
      updatedAt: room.updatedAt,
      ended: !!room.ended,
      ...(room.prep && room.camp && you !== 'spectator' ? { camp: room.camp.id } : {}), // the campaign it prepares (shell/home.js)
    });
  }
  if (what === 'history' && req.method === 'GET') {
    return json(res, 200, {
      code: room.code,
      names: room.names,
      ended: room.ended,
      history: redactFor(room, roleOf(room, url.searchParams.get('token'))).history(),
    });
  }
  if (what === 'assets' && req.method === 'GET' && m[3]) {
    const a = room.assets.find((x) => x.id === m[3]);
    if (!a) throw fail(404, 'No such asset');
    const buf = Buffer.from(a.data, 'base64');
    res.writeHead(200, {
      'Content-Type': a.mime,
      'Content-Length': buf.length,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    });
    return res.end(buf);
  }
  throw fail(405, 'Method not allowed');
}

/** In the desktop app, whether a request came from the app's own window: the window's requests carry the key the app
 * made up at launch (desktop/main.js), which no web page in a browser on the same computer can know. */
function fromTheApp(req) {
  const key = Buffer.from(String(req.headers['x-desktop-key'] || '')),
    want = Buffer.from(DESKTOP_KEY);
  return key.length === want.length && crypto.timingSafeEqual(key, want);
}

const server = http.createServer((req, res) => {
  if (DESKTOP_KEY && !fromTheApp(req)) {
    res.writeHead(403);
    return void res.end();
  }
  handle(req, res).catch((e) => {
    if (!e.status) console.error(e);
    if (res.headersSent) return res.end();
    json(res, e.status || 500, { error: e.status ? e.message : 'Server error' });
  });
});

loadRooms();
setInterval(saveDirty, 1500);
setInterval(sweep, 3600 * 1000);
setInterval(heartbeat, 15000);
/** Writes every story not yet written down, then stops. A turn's clock stops with it: it goes on with what was left.
 * On a player's computer only what changed is written (a library of hundreds of stories closes at once); a web server
 * writes them all, as it always has. Each one whole or not at all: a stop in the middle leaves the one before. */
function saveAllAndExit() {
  for (const room of rooms.values())
    if (room.deadline != null) {
      room.remaining = Math.max(0, room.deadline - Date.now());
      room.deadline = null;
      dirty.add(room.code);
    }
  if (!DESKTOP) for (const code of rooms.keys()) dirty.add(code);
  saveAllNow();
  process.exit(0);
}
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, saveAllAndExit);
/* The desktop app runs this server as a child of its own and tells it, in words (a child cannot be sent a signal on
 * Windows): 'quit' (write everything down first), 'sleep' and 'wake' (the computer). A child of the desktop app hears
 * through process.parentPort (Electron), a child of plain Node through process.send (test/desktop.mjs). */
function told(m) {
  const type = m && m.type;
  if (type === 'quit') saveAllAndExit();
  else if (type === 'sleep' || type === 'wake') sleepClocks(type === 'sleep');
}
const tell = process.parentPort ? (m) => process.parentPort.postMessage(m) : process.send ? (m) => process.send(m) : null;
if (process.parentPort) process.parentPort.on('message', (e) => told(e.data));
else if (process.send) process.on('message', told);
loadSpriteWidths(); // the server checks the hero's walk with the same footprints as the browser
function listening() {
  const port = server.address().port;
  console.log(`Teller & Told listening on http://localhost:${port}  (${rooms.size} stories loaded)`);
  if (tell) tell({ type: 'ready', port }); // the desktop app learns where to find us
}
/* on the player's own computer (the desktop app) the server is there for that computer alone */
if (DESKTOP) server.listen(PORT, '127.0.0.1', listening);
else server.listen(PORT, listening);
