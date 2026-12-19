// The desktop app (desktop/, the Steam version), driven as a player would: it opens on the start screen with its own
// buttons (full screen, the mods folder, quit), the game's server inside it answers nobody but its window, the page
// is kept to the game (no internet, no reading the clipboard, no outside page inside it), the mods folder's files take
// the place of the game's own (never the rules in shared/) and a mod's list of new things joins the library (a
// mistake in it is said on the start screen), a story is played and its code copied, Quit writes everything down and
// leaves no process behind, a second copy only brings the first to the front, and at the next launch Continue finds
// the story again.
// Needs the desktop app installed (npm run desktop:install); on Linux without a screen it runs itself under xvfb-run.
const assert = require('assert');
const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const NAME = 'E2E-DESKTOP';
const ELECTRON = (() => {
  try {
    return require(path.join(ROOT, 'desktop', 'node_modules', 'electron')); // the path of its program
  } catch {
    return null;
  }
})();
if (!ELECTRON || !fs.existsSync(ELECTRON)) {
  console.log(`${NAME}: skipped — the desktop app is not installed here (npm run desktop:install)`);
  console.log(`${NAME} OK`);
  process.exit(0);
}
if (process.platform === 'linux' && !process.env.DISPLAY) {
  /* no screen: the same test again, on a screen of its own */
  if (spawnSync('which', ['xvfb-run']).status !== 0) {
    console.log(`${NAME}: skipped — no screen and no xvfb-run`);
    console.log(`${NAME} OK`);
    process.exit(0);
  }
  const run = spawnSync('xvfb-run', ['-a', '-s', '-screen 0 1600x1000x24', process.execPath, __filename], { stdio: 'inherit', env: process.env });
  process.exit(run.status == null ? 1 : run.status);
}

const { _electron } = require('playwright');
const { until, sleep } = require('./lib');

const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-desktop-'));
const dir = (...p) => path.join(userData, ...p);
const ARGS = [...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []), path.join(ROOT, 'desktop')];
const launch = () => _electron.launch({ executablePath: ELECTRON, args: ARGS, env: { ...process.env, TT_USER_DATA: userData } });
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** The page's errors: a run passes only without any. */
function watchErrors(page, errors) {
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
}

(async () => {
  const errors = [];
  /* ======== the first launch ======== */
  let app = await launch();
  let page = await app.firstWindow();
  watchErrors(page, errors);
  await page.waitForSelector('#home:not([hidden]) #desktopRow', { timeout: 30000 });
  assert.match(page.url(), /^app:\/\/game\//, 'the page lives at one fixed address');
  assert(await page.evaluate(() => document.body.classList.contains('desktop') && !document.body.classList.contains('phone')));
  assert(await page.locator('#musicHint').isHidden(), 'the music needs no click');
  assert.deepEqual(await page.locator('#desktopRow button').allTextContents(), ['Full screen', 'Mods folder', 'Quit']);
  assert(fs.existsSync(dir('mods', 'READ ME.txt')), 'the mods folder is made, with a note on how it works');

  /* ---- the server answers nobody but the window ---- */
  const port = Number((fs.readFileSync(dir('logs', 'app.log'), 'utf8').match(/server ready on port (\d+)/) || [])[1]);
  assert(port > 0, 'the log says where the server is');
  assert.equal((await fetch(`http://127.0.0.1:${port}/api/health`)).status, 403, 'a request from outside the app is refused');
  assert.equal((await fetch(`http://127.0.0.1:${port}/`)).status, 403);

  /* ---- the page is kept to the game ---- */
  const quiet = errors.length;
  const locked = await page.evaluate(async () => {
    const out = {};
    try {
      out.read = 'read: ' + (await navigator.clipboard.readText());
    } catch (e) {
      out.read = e.name;
    }
    try {
      await fetch('https://example.com/');
      out.net = 'went out';
    } catch {
      out.net = 'kept in';
    }
    out.notify = await Notification.requestPermission();
    out.keep = await navigator.storage.persist();
    const f = document.createElement('iframe');
    f.src = 'https://example.com/';
    document.body.append(f);
    await new Promise((r) => setTimeout(r, 1000));
    f.remove();
    return out;
  });
  assert.doesNotMatch(locked.read, /^read/, 'the page cannot read what was copied in other programs');
  assert.equal(locked.net, 'kept in', 'nor reach the internet');
  assert.equal(locked.notify, 'denied', 'nor send notifications');
  assert.equal(locked.keep, true, 'but its library is kept for good (never cleared to make room)');
  await until(() => /kept another page out of the game: https:\/\/example\.com/.test(fs.readFileSync(dir('logs', 'app.log'), 'utf8')), {
    what: 'an outside page kept out of the game',
  });
  const said = fs.readFileSync(dir('logs', 'app.log'), 'utf8');
  assert.match(said, /kept from going out: https:\/\/example\.com/, 'what was kept from going out is in the log');
  assert.doesNotMatch(said, /gvt1|dictionar/i, 'no spell-checking dictionaries are fetched');
  errors.splice(quiet, errors.length - quiet, ...errors.slice(quiet).filter((e) => !/ERR_BLOCKED_BY_CLIENT|example\.com/.test(e))); // (those were asked for)

  /* ---- the mods folder ---- */
  fs.writeFileSync(dir('mods', 'e2e-mod.txt'), 'my own file');
  fs.mkdirSync(dir('mods', 'px'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'public', 'px', 'barrel.png'), dir('mods', 'px', 'candle.png')); // the candle, drawn as a barrel
  fs.mkdirSync(dir('mods', 'shared'), { recursive: true });
  fs.writeFileSync(dir('mods', 'shared', 'limits.js'), '/* MODDED RULES */');
  const got = await page.evaluate(async () => ({
    mine: await (await fetch('/e2e-mod.txt')).text(),
    candle: (await (await fetch('/px/candle.png')).arrayBuffer()).byteLength,
    rules: await (await fetch('/shared/limits.js')).text(),
  }));
  assert.equal(got.mine, 'my own file', 'a file put in the mods folder is the game’s');
  assert.equal(got.candle, fs.statSync(path.join(ROOT, 'public', 'px', 'barrel.png')).size, 'a picture is replaced by the mod’s');
  assert.doesNotMatch(got.rules, /MODDED/, 'the rules stay the game’s own');
  /* a mod's list of new things joins the library; a mistake in it is said on the start screen, the rest still works */
  fs.copyFileSync(path.join(ROOT, 'public', 'px', 'barrel.png'), dir('mods', 'px', 'my-lamp.png'));
  fs.writeFileSync(
    dir('mods', 'px', 'index.json'),
    JSON.stringify({
      categories: [
        {
          id: 'my-things',
          label: 'My things',
          group: 'thing',
          items: [
            { slug: 'my-lamp', w: 14, h: 17 },
            { slug: 'Not A Slug', w: 1, h: 1 },
          ],
        },
      ],
    }),
  );
  await page.reload();
  await page.waitForSelector('#home:not([hidden]) #desktopRow', { timeout: 30000 });
  await until(async () => /^Mods: a mistake in px\/index\.json — "Not A Slug"/.test(await page.textContent('#toast')), {
    what: 'the mod’s mistake said',
  });
  await until(
    () =>
      page.evaluate(async () =>
        (await import('/core/catalog.js')).PIXEL.some(
          (c) => c.label === 'My things' && c.items.some((i) => i.asset === 'p:my-lamp' && i.title === 'My lamp'),
        ),
      ),
    { what: 'the mod’s new thing in the library' },
  );

  /* ---- full screen and back ---- */
  await page.click('#fullBtn');
  await until(async () => (await page.textContent('#fullBtn')) === 'Window', { what: 'full screen' });
  assert(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen()));
  /* the key does the same, and the button follows (a key from the keyboard: the test's own keys skip the app) */
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.sendInputEvent({ type: 'keyDown', keyCode: 'F11' }));
  await until(async () => (await page.textContent('#fullBtn')) === 'Full screen', { what: 'a window again' });

  /* ---- a story, played and kept ---- */
  await page.fill('#name', 'Robin');
  await page.click('#hotseat');
  await page.waitForSelector('#game:not([hidden]) #stage .ent', { timeout: 30000 });
  const code = await page.evaluate(() => location.hash.slice(1));
  assert.match(code, /^[A-Z]{5}$/);
  assert.match(await page.textContent('#top .code'), new RegExp(`^CODE ${code}$`), 'the top bar gives the story code (there is no link to send)');
  await page.click('#top .code');
  await until(async () => (await page.textContent('#toast')) === `Story code ${code} copied`, { what: 'the code copied' });
  assert.equal(await app.evaluate(({ clipboard }) => clipboard.readText()), code, 'the code is on the clipboard');
  await page.click('#top button:has-text("Exit")');
  await page.waitForSelector('#home:not([hidden])');

  /* ---- what runs, so that Quit can be seen to end it all ---- */
  const pids = (await app.evaluate(({ app }) => app.getAppMetrics().map((m) => m.pid))).concat(app.process().pid);
  assert(pids.length >= 3, 'the app, its page and the game server run');

  /* ---- a second copy only brings this one to the front ---- */
  const second = spawn(ELECTRON, ARGS, { env: { ...process.env, TT_USER_DATA: userData }, stdio: 'ignore' });
  const secondEnd = await new Promise((ok) => {
    const t = setTimeout(() => ok('still running'), 15000);
    second.on('exit', (c) => (clearTimeout(t), ok(c)));
  });
  if (secondEnd === 'still running') second.kill();
  assert.equal(secondEnd, 0, 'a second copy stops at once');
  assert(alive(app.process().pid), 'and the first goes on');

  /* ---- Quit ---- */
  const closed = new Promise((ok) => app.process().once('exit', ok));
  await page.click('#quitBtn');
  await closed;
  await until(() => pids.every((pid) => !alive(pid)), { timeout: 10000, what: 'every process of the app to end' });
  assert(fs.existsSync(dir('stories', code + '.json')), 'the story is written down');
  const place = JSON.parse(fs.readFileSync(dir('window.json'), 'utf8'));
  assert(place.bounds && place.bounds.width >= 960, 'where the window was is kept');

  /* ======== the next launch: the story is there ======== */
  app = await launch();
  page = await app.firstWindow();
  watchErrors(page, errors);
  await page.waitForSelector('#home:not([hidden]) #desktopRow', { timeout: 30000 });
  assert.equal(await page.inputValue('#name'), 'Robin', 'the name is remembered');
  await page.click('#continueGame');
  await page.waitForSelector('#savedGames:not([hidden]) .row');
  assert.match(await page.textContent('#savedGames'), /Free play — both sides/, 'Continue finds the story');
  await app.close();

  await sleep(300);
  assert.deepEqual(errors, [], 'no errors on the page');
  fs.rmSync(userData, { recursive: true, force: true });
  console.log(`${NAME} OK`);
})().catch((e) => {
  console.error(e);
  console.log('(the app kept its data in ' + userData + ')');
  process.exit(1);
});
