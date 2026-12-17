// Shared helpers for the browser tests: a server of their own, browsers, and the steps every suite takes.
//   const { suite } = require('./lib');
//   suite('E2E-NAME', 3123, async (t) => { const x = await t.open(); await x.start({ type: 'adventure', as: 'both' }); ... });
// A suite passes when its function returns and no page logged an error; it prints "E2E-NAME OK".
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const assert = require('assert');
const fs = require('fs'),
  os = require('os'),
  path = require('path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
exports.sleep = sleep;

/** Polls fn until it returns something truthy, and returns that. */
async function until(fn, { timeout = 10000, every = 100, what = 'the condition' } = {}) {
  const end = Date.now() + timeout;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(every);
  }
}
exports.until = until;

/** In the page: the point of a thing on the stage nearest its middle where it is drawn, or null. Only what is drawn
 * takes the pointer (stage/hit.js), so the middle of a thing's box may be empty: a lantern hung off a post. */
function drawnPoint(el) {
  const r = el.getBoundingClientRect(),
    pts = [];
  for (let y = r.y + 1; y < r.bottom; y += 2) for (let x = r.x + 1; x < r.right; x += 2) pts.push([x, y]);
  pts.sort(
    (a, b) => Math.hypot(a[0] - r.x - r.width / 2, a[1] - r.y - r.height / 2) - Math.hypot(b[0] - r.x - r.width / 2, b[1] - r.y - r.height / 2),
  );
  return (
    pts.find(([x, y]) => {
      const n = document.elementFromPoint(x, y);
      return n && n.closest('.ent') === el;
    }) || null
  );
}

/** Waits until the server at base answers. */
async function waitServer(base, srv, timeout = 15000) {
  await until(
    async () => {
      if (srv.exitCode != null) throw new Error(`the server stopped (exit code ${srv.exitCode})`);
      try {
        return (await fetch(base + '/api/health')).ok;
      } catch {
        return false; // not listening yet
      }
    },
    { timeout, every: 50, what: 'the server to start' },
  );
}
const stopped = (srv) => (srv.exitCode != null || srv.signalCode != null ? Promise.resolve() : new Promise((r) => srv.once('exit', r)));

/** A server of its own (port + E2E_PORT_SHIFT, an empty data folder), without a browser. */
async function server(port, env = {}) {
  port += Number(process.env.E2E_PORT_SHIFT || 0); // several copies of the suites can run side by side
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twofold-'));
  const start = () =>
    spawn('node', [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, DATA_DIR: dataDir, ...env }, stdio: 'inherit' });
  const t = { base: `http://localhost:${port}`, srv: start(), dataDir };
  await waitServer(t.base, t.srv);
  /** Stops the server (it saves every story as it goes) and starts it again on the same data. */
  t.restart = async () => {
    t.srv.kill('SIGTERM');
    await stopped(t.srv);
    t.srv = start();
    await waitServer(t.base, t.srv);
  };
  t.stop = async () => {
    t.srv.kill();
    await stopped(t.srv);
    fs.rmSync(dataDir, { recursive: true, force: true });
  };
  return t;
}
exports.server = server;

/** A server and a browser. t.open() gives a page with helpers (x); t.run() runs a suite on them. */
exports.setup = async (port, env = {}) => {
  const t = await server(port, env);
  t.errors = [];
  t.shots = process.argv[2]; // a folder: screenshots are taken into it (x.shot)
  t.browser = await chromium.launch();
  /** A new page: { device: 'iPhone 13' } emulates a phone, { context } uses a browser context made elsewhere. */
  t.open = async ({ device, context } = {}) => {
    const ctx = context || (await t.browser.newContext(device ? { ...devices[device] } : { viewport: { width: 1366, height: 768 } }));
    const p = await ctx.newPage();
    p.on('pageerror', (e) => t.errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) t.errors.push(m.text());
    });
    p.on('dialog', (d) => d.accept());
    /* as the browser's own dialogs are accepted, the library's question about a campaign it does not have yet (asked
       once, at the first change of the campaign of a story being played: story/autosave.js) is answered Keep it */
    await p.addInitScript(() =>
      new MutationObserver(() => {
        const c = document.querySelector('.askcard');
        if (c && !c.dataset.auto && /is not in your library yet/.test(c.textContent)) {
          c.dataset.auto = '1';
          document.querySelector('#askYes').click();
        }
      }).observe(document, { childList: true, subtree: true }),
    );
    return helpers(t, p);
  };
  t.close = async () => {
    await t.browser.close();
    await t.stop();
  };
  /** Runs a suite: it passes if fn returns and no page logged an error. Closes everything, sets the exit code. */
  t.run = async (name, fn) => {
    try {
      await fn(t);
      assert.deepEqual(t.errors, [], 'no errors in the pages');
      console.log(`${name} OK`);
    } catch (e) {
      console.error(e);
      if (t.errors.length) console.error('errors in the pages:', t.errors);
      process.exitCode = 1;
    } finally {
      await t.close().catch((e) => console.error(e));
    }
  };
  return t;
};

/** setup() and t.run() in one: the usual shape of a suite file. */
exports.suite = (name, port, fn, env) =>
  exports
    .setup(port, env)
    .then((t) => t.run(name, fn))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    });

const START = {
  both: '#hotseat',
  director: '#newDirector',
  player: '#newPlayer',
  soloPlayer: '#soloPlayer',
  soloDirector: '#soloDirector',
  prep: '#prepCampaign',
};
const TYPE = { free: '#typeFree', adventure: '#typeAdventure', rpg: '#typeRpg' };

function helpers(t, p) {
  const x = {
    p,
    /* ---- starting and joining ---- */
    /** From the start screen: a new story of a kind, as someone (both, director, player, soloPlayer, soloDirector, prep).
     * Waits until it is on screen; returns its code. */
    start: async ({ type = 'free', as = 'both', name } = {}) => {
      await p.goto(t.base);
      if (name) await p.fill('#name', name);
      await p.click(TYPE[type]);
      await p.click(START[as]);
      if (as === 'prep') await p.click('#prepNew'); // "Prepare a campaign" first asks: a new one, or one kept on this device
      if (type === 'rpg') await p.waitForSelector(as === 'soloPlayer' ? '#rpgEnter' : as === 'player' ? '#rpgCard:not([hidden])' : '#rpgStart');
      else await p.waitForSelector(as === 'player' || as === 'soloPlayer' ? '#foot' : '.gopts');
      return p.evaluate(() => location.hash.slice(1));
    },
    /** Joins a story by its link. */
    join: async (code, name) => {
      await p.goto(`${t.base}/#${code}`);
      if (name) await p.fill('#name', name);
      await p.click('#joinBtn');
      await p.waitForSelector('#game:not([hidden])');
    },

    /* ---- the Director's menu and the turn ---- */
    opt: (label) => p.click(`.gopt:has-text("${label}")`),
    done: () => p.click('.gdone'),
    end: () => p.click('#foot button.go'),
    /** One person playing both sides: wait until the banner says whose turn it is. */
    side: (who) => p.waitForFunction((w) => new RegExp(w).test(document.querySelector('#banner').textContent), who),
    /** End the turn and wait until the other side has watched it play. */
    toPlayer: async () => {
      await x.end();
      await x.side('Player');
      await x.cutDone();
    },
    toDirector: async () => {
      await x.end();
      await x.side('Director');
      await x.cutDone();
    },
    cutDone: () => p.waitForFunction(() => !/\b(cut|cine|fight)\b/.test(document.querySelector('#stage').className), null, { timeout: 90000 }),
    shot: async (n) => {
      if (t.shots) await p.screenshot({ path: path.join(t.shots, n + '.png') });
    },

    /* ---- what this device keeps (core/kept.js): a list of the library, as the page has it ---- */
    kept: (list) =>
      p.evaluate(async (l) => {
        const k = await import('/core/kept.js');
        await k.initKept();
        return k.kept[l].all();
      }, list),

    /* ---- what the server knows ---- */
    /** The story as the server sees it right now (what a client is sent). */
    state: () =>
      p.evaluate(async () => {
        const r = await fetch(`/api/rooms/${location.hash.slice(1)}/events?token=${localStorage.getItem('tf.token')}`);
        const rd = r.body.getReader();
        let b = '';
        for (;;) {
          const { value } = await rd.read();
          b += new TextDecoder().decode(value);
          const i = b.indexOf('data: '),
            e = b.indexOf('\n\n', i);
          if (i >= 0 && e > i) {
            rd.cancel();
            return JSON.parse(b.slice(i + 6, e));
          }
        }
      }),
    /** The scene of the last finished turn, or null before the first. */
    last: () =>
      p.evaluate(async () => {
        const h = (await (await fetch(`/api/rooms/${location.hash.slice(1)}/history`)).json()).history;
        return h.length ? h[h.length - 1].scene : null;
      }),
    /** Polls fn until it returns something truthy (a change has reached the server, say), and returns that. */
    until: (fn, o) => until(fn, o),
    /** Waits until the server's view of the story passes pred, and returns it. */
    stateWhere: (pred, what = 'the story to change') =>
      until(
        async () => {
          const s = await x.state();
          return pred(s) && s;
        },
        { what },
      ),
    /** Waits until the last finished turn passes pred, and returns its scene. */
    lastWhere: (pred, what = 'the turn to be kept') =>
      until(
        async () => {
          const sc = await x.last();
          return sc && pred(sc) && sc;
        },
        { what },
      ),

    /* ---- the stage ---- */
    /** Where a thing stands, as fractions of the stage: by id, or by a selector of its .ent. */
    entPos: (id) =>
      p.evaluate(
        (sel) => {
          const s = document.querySelector(sel).style;
          return [parseFloat(s.left) / 100, parseFloat(s.top) / 100];
        },
        /^[#.]/.test(id) ? id : `#stage .ent[data-id="${id}"]`,
      ),
    heroPos: () => x.entPos('.ent.hero'),
    /** Press a thing on the stage where it is drawn — the nearest such point to its middle (only what is drawn takes
     * the pointer: stage/hit.js). */
    pressEnt: async (id, sel = '#stage') => {
      const pt = await p.locator(`${sel} .ent[data-id="${id}"]`).first().evaluate(drawnPoint);
      if (!pt) throw new Error(`nothing of ${id} can be pressed`);
      await p.mouse.click(...pt);
    },
    /** Waits until the hero has stopped walking. */
    still: async () => {
      let prev = '';
      await until(
        async () => {
          const cur = String(await x.heroPos()),
            same = cur === prev;
          prev = cur;
          return same;
        },
        { timeout: 20000, every: 250, what: 'the hero to stop walking' },
      );
    },
    /** Record what the stage shows over time (for checking playback order). */
    watch: () =>
      p.evaluate(() => {
        window.__seq = [];
        clearInterval(window.__w);
        window.__w = setInterval(() => {
          const st = document.querySelector('#stage');
          const k = [
            st.querySelector('.weather').className.replace('weather', '').trim(),
            st.querySelector('.strip.narr').textContent,
            st.querySelector('.bubbles').textContent,
            st.querySelector('.strip.act').textContent,
            st.className.includes('b-shake') ? 'shake' : '',
          ].join('|');
          if (window.__seq.at(-1) !== k) window.__seq.push(k);
        }, 30);
      }),
    seen: () => p.evaluate(() => window.__seq),
    /** Press Walk and click the stage at (fx, fy) (fractions of the stage); waits until the hero has arrived. */
    walk: async (fx, fy) => {
      const st = await p.locator('#stage').boundingBox();
      await p.click('#walkBtn');
      await p.mouse.click(st.x + st.width * fx, st.y + st.height * fy);
      await p.waitForFunction(() => /back/.test(document.querySelector('#walkBtn').textContent));
      await x.still();
    },
    /** Add the first sprite found by name; leaves its tool screen open. */
    add: async (name) => {
      await x.opt('Add something');
      await x.opt('Search by name');
      await p.fill('#game input[type=search]', name); // (not the start screen's filter of a long list, hidden behind the story)
      await p.click('.grid button');
      // the list stays open; pressing the new thing on the stage opens its settings
      const id = await p.evaluate(() => window.__lastAdded);
      const ent = p.locator(`.stage:visible .ent[data-id="${id}"]`).last(),
        pt = await ent.evaluate(drawnPoint);
      if (pt) await p.mouse.click(...pt);
      else await ent.click({ force: true });
      await p.waitForSelector('.thingbtns');
    },

    /* ---- dungeon mode ---- */
    /** The value of an expression about the game, with st (the game) and def (the castle being built) in scope. */
    rpg: (expr) => p.evaluate(`(() => { const st = window.rpgDebug.st, def = window.rpgDebug.def; return (${expr}); })()`),
    /** The middle of a tile of the dungeon canvas, in page pixels. */
    tile: async (tx, ty) => {
      const b = await p.locator('#rpgCanvas').boundingBox();
      return [b.x + ((tx + 0.5) / 15) * b.width, b.y + ((ty + 0.5) / 11) * b.height];
    },
    /** Holds a key down for a moment, as a person would. */
    tapKey: async (key, ms = 60) => {
      await p.keyboard.down(key);
      await sleep(ms);
      await p.keyboard.up(key);
      await sleep(170);
    },
  };
  return x;
}
