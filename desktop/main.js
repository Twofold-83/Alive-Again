/* Teller & Told as a desktop app (the Steam version): the game in a window of its own, on the player's computer.
 *
 * The game itself is not here. It is the same files as the web version, public/ and server/, used as they are: this
 * app starts the game's own server inside itself (on this computer only, at a free port) and shows the game's page in
 * a window. Whatever is changed in the game shows up here too, with nothing to rebuild: `npm run desktop` opens the
 * game straight from the repository, and F5 reloads the page after a change.
 *
 *   the window ── app://game/... ──> this file (adds the launch key) ──> the server, 127.0.0.1:<any free port>
 *
 * The page lives at app://game: one fixed address, so its library (kept in the browser's storage of that address)
 * is found again at every launch, whatever port the server got. Never change that address, nor the name of the
 * data folder (DATA below): the players' stories and libraries are kept under them.
 *
 * In the data folder: stories/ (what the server keeps: every story, the safe), mods/ (files that take the place of
 * the game's own, see its READ ME), logs/ (what the app and the server said, for finding faults).
 *
 * Keys: F11 or Alt+Enter full screen, F5 or Ctrl+R reload, F12 the developer tools (when run from the repository, or
 * started with --devtools).
 *
 * The page is kept to the game: it cannot reach the internet (links open in the player's own browser), cannot read
 * what was copied in other programs, nor use a camera, a microphone or the player's whereabouts, and no other page
 * can be put inside it. A mod's script is no more trusted than that. */
'use strict';
const { app, BrowserWindow, Menu, dialog, ipcMain, powerMonitor, protocol, screen, session, shell, utilityProcess } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const GAME = path.join(__dirname, '..'); // the game's files: the repository, or the packed app (the same layout)
const SCHEME = 'app';
const ORIGIN = 'app://game';
const DATA = app.isPackaged ? 'Teller and Told' : 'Teller and Told (dev)'; // the dev copy keeps stories of its own
const KEY = crypto.randomBytes(24).toString('hex'); // made up at every launch: the server answers no one else
const DEVTOOLS = !app.isPackaged || process.argv.includes('--devtools');
if (process.argv.includes('--no-gpu')) app.disableHardwareAcceleration(); // a launch option, for a graphics card that misbehaves

app.setName('Teller & Told');
app.setPath('userData', process.env.TT_USER_DATA || path.join(app.getPath('appData'), DATA)); // TT_USER_DATA: the tests
const dirs = {
  stories: path.join(app.getPath('userData'), 'stories'),
  mods: path.join(app.getPath('userData'), 'mods'),
  logs: path.join(app.getPath('userData'), 'logs'),
};

/* ---- the log: logs/app.log, the last launch's in app.old.log ---- */
let logFile = null,
  logged = 0;
function log(...words) {
  const line = `${new Date().toISOString()} ${words.join(' ').trimEnd()}\n`;
  if (!app.isPackaged) process.stdout.write(line);
  if ((logged += line.length) > 5e6) return; // enough for one launch
  try {
    if (!logFile) {
      fs.mkdirSync(dirs.logs, { recursive: true });
      logFile = path.join(dirs.logs, 'app.log');
      if (fs.existsSync(logFile)) fs.renameSync(logFile, path.join(dirs.logs, 'app.old.log'));
    }
    fs.appendFileSync(logFile, line);
  } catch {
    /* no log, then */
  }
}

/* ---- one copy of the app at a time: two would keep the same stories ---- */
const first = app.requestSingleInstanceLock();
if (!first) app.quit();
app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

/* ---- the mods folder: made on the first launch, with a note on how it works ---- */
const MODS_NOTE = `Teller & Told: the mods folder

A file put in this folder takes the place of the game's own file of the same name. The folders inside are laid out
like the game's own (the folder "public" in the game's files):

  px/candle.png          a picture of the library (the even one; px/hq/candle.png is its fine drawing)
  css/home.css           the look of the start screen
  fonts/, dungeon/, ...  and so on

Press F5 (or restart the game) to see a change. To undo a mod, take its file out of this folder again.

New things for the library: put their pictures in px/ (px/my-lamp.png) and list them in px/index.json here, laid out
like the game's own px/index.json but with only your own things in it:

  { "categories": [
    { "id": "my-things", "label": "My things", "group": "thing",
      "items": [ { "slug": "my-lamp", "name": "lamp light old", "t": "Old lamp", "w": 12, "h": 20 } ] } ] }

  slug   the picture's file name without .png (small letters, digits and dashes)
  w, h   its size in pixels;  name: the words it is found by;  t: what it is called
  group  thing, char (someone), tile (floor or wall) or fx (an effect)

A shelf with the id of one of the game's shelves gets your things added to it. A thing with the slug of one of the
game's changes only what you list for it (its size, its name...). If something in your list cannot be used, the game
says so on the start screen and writes why in logs/app.log; the rest still works.

Files in shared/ cannot be replaced from here: they are the rules of the game, which the game's own server keeps too.
`;
function makeModsFolder() {
  try {
    fs.mkdirSync(dirs.mods, { recursive: true });
    const note = path.join(dirs.mods, 'READ ME.txt');
    if (!fs.existsSync(note)) fs.writeFileSync(note, MODS_NOTE.replace(/\n/g, process.platform === 'win32' ? '\r\n' : '\n'));
  } catch (e) {
    log('mods folder:', e.message);
  }
}

/* ---- the game's server, in a process of its own ---- */
let server = null; // the running server
let port = 0; // where it listens
let ready = null; // resolves once it listens
let quitting = false;
const crashes = []; // when the server stopped of itself lately

function startServer() {
  let resolve, reject;
  ready = new Promise((ok, no) => ([resolve, reject] = [ok, no]));
  ready.catch(() => {}); // whoever waits on it hears of a failure; nobody else must
  const child = utilityProcess.fork(path.join(GAME, 'server.js'), [], {
    serviceName: 'Teller and Told server',
    stdio: 'pipe',
    env: { ...process.env, PORT: '0', DESKTOP: '1', DESKTOP_KEY: KEY, DATA_DIR: dirs.stories, MODS_DIR: dirs.mods },
  });
  server = child;
  child.stdout.on('data', (d) => log('[server]', String(d)));
  child.stderr.on('data', (d) => log('[server!]', String(d)));
  child.on('message', (m) => {
    if (m && m.type === 'ready') {
      port = m.port;
      log('server ready on port', port);
      resolve();
    }
  });
  child.once('exit', (code) => {
    if (server === child) server = null;
    port = 0;
    reject(new Error('the server stopped'));
    if (quitting) return;
    if (code === 0) {
      log('the server was stopped from outside (the computer is shutting down?): the app ends too');
      quitting = true;
      return app.quit();
    }
    log('server stopped by itself, code', code);
    const now = Date.now();
    crashes.push(now);
    while (crashes.length && now - crashes[0] > 60000) crashes.shift();
    if (crashes.length >= 3) {
      log('the server stopped three times in a minute: the app ends');
      dialog.showErrorBox(
        'Teller & Told cannot go on',
        `The game's server stopped three times in a minute. Your stories are kept. What happened is written in:\n${path.join(dirs.logs, 'app.log')}`,
      );
      quitting = true;
      return app.quit();
    }
    startServer(); // the page finds it again by itself: its event stream reconnects
  });
}

/** Tells the server something: 'sleep' and 'wake' (the computer), 'quit'. */
function tellServer(type) {
  if (server) server.postMessage({ type });
}

/** Asks the server to write down what is not yet written and stop; resolves when it has. A server that has not
 * stopped after 15 seconds is ended (every story is written whole or not at all, server/rooms.js saveAllNow). */
function stopServer() {
  const child = server;
  if (!child) return Promise.resolve();
  return new Promise((done) => {
    const end = () => {
      clearTimeout(slow);
      clearTimeout(last);
      done();
    };
    const slow = setTimeout(() => {
        log('the server took too long to stop: it is ended');
        child.kill();
      }, 15000),
      last = setTimeout(end, 20000); // whatever happens
    child.once('exit', end);
    tellServer('quit');
  });
}

/* ---- app://game: every request of the page goes to the server, with the launch key ---- */
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);
const PASSED = ['accept', 'content-type', 'last-event-id', 'range']; // only these go on (with the page's Origin, fonts and scripts failed)
let toGame = null; // a session of its own for talking to the server: the page's own session lets nothing out (lockDown)
async function toServer(req) {
  const url = new URL(req.url);
  if (url.host !== 'game') return new Response('Not found', { status: 404 });
  try {
    await ready; // the server may still be starting (or starting again)
  } catch {
    return new Response('The game is starting again, one moment', { status: 503 });
  }
  const headers = { 'x-desktop-key': KEY };
  for (const k of PASSED) if (req.headers.get(k)) headers[k] = req.headers.get(k);
  const init = { method: req.method, headers };
  if (req.method !== 'GET' && req.method !== 'HEAD') Object.assign(init, { body: req.body, duplex: 'half' });
  toGame ??= session.fromPartition('to-the-server');
  return toGame.fetch(`http://127.0.0.1:${port}${url.pathname}${url.search}`, init);
}

/* ---- what the page may do: what the game needs, and nothing else ---- */
const ALLOWED = new Set([
  'clipboard-sanitized-write', // copying a story's code
  'fullscreen',
  'persistent-storage', // the library (IndexedDB) is never cleared to make room
]);
let blocked = 0;
function lockDown(ses) {
  ses.setPermissionRequestHandler((_wc, perm, answer) => answer(ALLOWED.has(perm)));
  ses.setPermissionCheckHandler((_wc, perm) => ALLOWED.has(perm) || perm === 'media'); // 'media': only asked whether (playing sound); a camera or microphone is still refused above
  /* nothing goes out to the internet from the page (a link the player clicks opens in their own browser instead) */
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, answer) => {
    if (++blocked <= 20) log('kept from going out:', d.url.slice(0, 160));
    answer({ cancel: true });
  });
  /* no spell-checking: Chromium would fetch its dictionaries from the internet at every launch */
  try {
    ses.setSpellCheckerLanguages([]);
  } catch {
    /* a Mac uses its own, with nothing to fetch */
  }
  ses.setSpellCheckerEnabled(false);
}

/* ---- the window ---- */
let win = null;
const placeFile = () => path.join(app.getPath('userData'), 'window.json');
function lastPlace() {
  try {
    return JSON.parse(fs.readFileSync(placeFile(), 'utf8'));
  } catch {
    return {};
  }
}
function keepPlace() {
  if (!win || win.isDestroyed()) return;
  const place = { bounds: win.getNormalBounds(), maximized: win.isMaximized(), fullScreen: win.isFullScreen() };
  try {
    fs.writeFileSync(placeFile(), JSON.stringify(place));
  } catch {
    /* it opens where it likes next time */
  }
}
const ours = (url) => typeof url === 'string' && url.startsWith(ORIGIN + '/');

/** Whether a place for the window is on one of the screens there are now (a screen it was on may be gone). */
function onAScreen(b) {
  if (![b.x, b.y, b.width, b.height].every(Number.isFinite)) return false;
  return screen
    .getAllDisplays()
    .some(({ workArea: a }) => b.x < a.x + a.width - 40 && b.x + b.width > a.x + 40 && b.y >= a.y - 10 && b.y < a.y + a.height - 40);
}

function openWindow() {
  const place = lastPlace(),
    room = screen.getPrimaryDisplay().workAreaSize,
    b = onAScreen(place.bounds || {}) ? place.bounds : { width: Math.min(1280, room.width), height: Math.min(800, room.height) };
  win = new BrowserWindow({
    ...b,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b0b10',
    title: 'Teller & Told',
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
      devTools: DEVTOOLS,
      autoplayPolicy: 'no-user-gesture-required', // the start screen's music plays without a click first
    },
  });
  if (place.maximized) win.maximize();
  if (place.fullScreen) win.setFullScreen(true);
  win.once('ready-to-show', () => win.show());
  for (const ev of ['resize', 'move', 'enter-full-screen', 'leave-full-screen']) win.on(ev, () => scheduleKeep());
  for (const ev of ['enter-full-screen', 'leave-full-screen']) win.on(ev, () => win.webContents.send('desktop:fullscreen', win.isFullScreen()));
  win.on('close', keepPlace);
  win.on('closed', () => (win = null));
  win.on('session-end', () => {
    // Windows is shutting down or logging off: the stories are written down now, there may be no time later
    quitting = true;
    tellServer('quit');
  });

  const wc = win.webContents;
  /* links out of the game open in the player's own browser; the window itself never leaves the game */
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e, url) => {
    if (ours(url)) return;
    e.preventDefault();
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
  });
  wc.on('will-frame-navigate', (e) => {
    if (e.isMainFrame || ours(e.url)) return; // (the window itself: will-navigate above)
    log('kept another page out of the game:', String(e.url).slice(0, 160));
    e.preventDefault();
  });
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    const k = input.key,
      ctrl = input.control || input.meta;
    if (k === 'F11' || (input.alt && k === 'Enter')) win.setFullScreen(!win.isFullScreen());
    else if (k === 'F5' || (ctrl && (k === 'r' || k === 'R'))) wc.reload();
    else if (DEVTOOLS && (k === 'F12' || (ctrl && input.shift && (k === 'i' || k === 'I')))) wc.toggleDevTools();
    else return;
    e.preventDefault();
  });
  let lastReload = 0;
  wc.on('render-process-gone', (_e, d) => {
    log('the page stopped:', d.reason);
    if (d.reason === 'clean-exit' || quitting || Date.now() - lastReload < 10000) return; // not over and over
    lastReload = Date.now();
    wc.reload();
  });
  wc.on('console-message', (e) => {
    if (e.level === 'error' || e.level === 'warning') log(`[page ${e.level}]`, String(e.message).slice(0, 500));
  });
  win.loadURL(ORIGIN + '/');
}
let keepTimer = null;
function scheduleKeep() {
  clearTimeout(keepTimer);
  keepTimer = setTimeout(keepPlace, 800);
}

/* ---- what the page may ask of the app (desktop/preload.js) ---- */
function fromOurPage(e) {
  return ours(e.senderFrame && e.senderFrame.url);
}
ipcMain.on('desktop:quit', (e) => fromOurPage(e) && app.quit());
ipcMain.handle('desktop:fullscreen', (e, on) => {
  if (!fromOurPage(e) || !win) return false;
  win.setFullScreen(typeof on === 'boolean' ? on : !win.isFullScreen());
  return win.isFullScreen();
});
ipcMain.handle('desktop:is-fullscreen', (e) => fromOurPage(e) && !!win && win.isFullScreen());
ipcMain.handle('desktop:open-mods', async (e) => {
  if (!fromOurPage(e)) return false;
  makeModsFolder();
  return (await shell.openPath(dirs.mods)) === '';
});

/* ---- the menu: none on Windows and Linux (the game has its own); on a Mac, the usual one (copy and paste need it) ---- */
function setMenu() {
  if (process.platform !== 'darwin') return Menu.setApplicationMenu(null);
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]));
}

/* ---- start and end ---- */
app.whenReady().then(() => {
  if (!first) return; // another copy is open: it was brought to the front
  log(`Teller & Told ${app.getVersion()} (Electron ${process.versions.electron}, ${process.platform}) from ${GAME}`);
  for (const d of [dirs.stories, dirs.logs]) fs.mkdirSync(d, { recursive: true });
  makeModsFolder();
  lockDown(session.defaultSession);
  protocol.handle(SCHEME, toServer);
  /* a turn's clock stands still while the computer sleeps (server/clock.js) */
  powerMonitor.on('suspend', () => tellServer('sleep'));
  powerMonitor.on('resume', () => tellServer('wake'));
  powerMonitor.on('shutdown', (e) => {
    // Linux and Mac: the computer is shutting down; the app asks for a moment to write the stories down
    e.preventDefault();
    app.quit();
  });
  setMenu();
  startServer();
  openWindow();
});
app.on('window-all-closed', () => app.quit()); // on a Mac too: a game ends when its window closes
app.on('before-quit', (e) => {
  quitting = true;
  if (!server) return;
  e.preventDefault(); // first the server writes everything down
  keepPlace();
  for (const w of BrowserWindow.getAllWindows()) w.hide(); // gone at once for the player, while the writing ends
  stopServer().then(() => app.quit());
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => app.quit()); // (Linux, Mac) a stop from outside ends it the same way
