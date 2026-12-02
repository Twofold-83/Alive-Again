// Screenshots of the main screens, the same every run: for checking that a change to the style sheets changes
// nothing it should not.
//   node test/shots.js <dir>                 take the pictures into <dir>
//   node test/shots.js <dir> --against <old> ...and compare each with the one of the same name in <old>;
//                                            a picture of the differences is written next to it as <name>.diff.png
// Math.random is seeded in the server and in every page, animations are stopped, and the parts that change by
// themselves (the story code, the clock, the dungeon canvas) are painted over.
const fs = require('fs'),
  path = require('path');
const { devices } = require('playwright');
const { setup } = require('./lib');

const out = process.argv[2],
  against = process.argv.includes('--against') ? process.argv[process.argv.indexOf('--against') + 1] : null;
if (!out) {
  console.error('usage: node test/shots.js <dir> [--against <old dir>]');
  process.exit(2);
}
fs.mkdirSync(out, { recursive: true });

const SEED = fs.readFileSync(path.join(__dirname, 'seed-random.js'), 'utf8').match(/function seeded[\s\S]*?\n}\n/)[0];
const PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 };

(async () => {
  const t = await setup(3139, { NODE_OPTIONS: `--require ${path.join(__dirname, 'seed-random.js')}` });
  const taken = [];
  try {
    const open = async (opts = { viewport: { width: 1366, height: 768 } }) => {
      const ctx = await t.browser.newContext({ deviceScaleFactor: 1, reducedMotion: 'reduce', ...opts });
      await ctx.addInitScript(`${SEED}; Math.random = seeded(7);`);
      const x = await t.open({ context: ctx });
      return x;
    };
    const shot = async (x, name, extraMask = []) => {
      const p = x.p;
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(400);
      const mask = ['#top .code', '#clock', '#tlabel', '#rpgCanvas', ...extraMask].map((s) => p.locator(s));
      const file = path.join(out, name + '.png');
      await p.screenshot({ path: file, animations: 'disabled', caret: 'hide', mask, maskColor: '#ff00ff' });
      taken.push(name);
    };

    /* ---- a computer ---- */
    const x = await open(),
      p = x.p;
    await p.goto(t.base);
    await shot(x, 'home');
    await p.click('#typeAdventure');
    await p.click('#hotseat');
    await p.waitForSelector('.gopts');
    await shot(x, 'director-menu');
    await x.add('mage');
    await shot(x, 'thing-tools');
    await x.done();
    // a thing behind everything else: it must still be seen in front of the backdrop
    await x.add('treasure chest');
    await p.click('[data-lay="-1"]');
    await x.done();
    await x.add('brass key');
    await p.click('.thingbtns button:has-text("Give to")');
    await p.waitForSelector('.gopts');
    await shot(x, 'director-behind-all');
    await x.toPlayer();
    await shot(x, 'player-turn');
    await p.click('#invBtn');
    await p.waitForSelector('#invScreen:not([hidden])');
    await shot(x, 'inventory');
    await p.click('#invExit');
    await x.toDirector();
    /* a close-up the Player opens */
    const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP4z8DwHwyBNAMDAwMAZ/kH+a5lkwQAAAAASUVORK5CYII=', 'base64');
    await x.add('fridge');
    const fridge = await p.evaluate(() => window.__lastAdded);
    await x.done();
    await x.opt('Close-ups');
    await p.click('#cuNew');
    await p.fill('#cuName', 'Inside the fridge');
    await p.setInputFiles('#panel input[type=file]', { name: 'fridge.png', mimeType: 'image/png', buffer: PNG });
    await p.waitForSelector('#cuPics button.on img');
    await p.click('#cuAddThing');
    await p.fill('#panel input[type=search]', 'bottle');
    await p.click('#panel .grid:not(#cuPics) button >> nth=0');
    await p.fill('#cuSelName', 'Ketchup');
    await p.waitForTimeout(700);
    const cuId = (await x.state()).closeups[0].id;
    await shot(x, 'closeup-editor');
    await p.click('.gback');
    await p.waitForSelector('.gopts');
    await p.locator(`#stage .ent[data-id="${fridge}"]`).click({ force: true });
    await p.click('.thingbtns button:has-text("clickable")');
    await p.click('#activeToggle');
    await p.fill('#activeName', 'Fridge');
    await p.click('#farToggle');
    if (!(await p.getAttribute('#panel .chips button:text-is("Open")', 'class')).includes('on'))
      await p.click('#panel .chips button:text-is("Open")');
    await p.selectOption('[data-re-cu="Open"]', cuId);
    await p.click('.gdone');
    await x.done();
    await x.toPlayer();
    await p.locator(`#stage .ent[data-id="${fridge}"]`).click({ force: true });
    await p.click('.clickmenu button:has-text("Open")');
    await p.waitForSelector('#inspect.black .closeup');
    await shot(x, 'closeup-player');
    await p.click('#cuExit');
    await p.waitForSelector('#inspect', { state: 'detached' });
    await x.toDirector();
    /* a battle */
    await x.add('ghoul');
    await x.done();
    await x.opt('Battle');
    await p.click('#panel > .grid button >> nth=0');
    await p.click('[data-level=hard]');
    await shot(x, 'battle-setup');
    await p.click('#battleStart');
    await x.end();
    await x.side('Player');
    await x.cutDone();
    await p.waitForSelector('.battlecmds');
    await shot(x, 'battle');
    await p.context().close();

    /* ---- the dungeon ---- */
    const d = await open(),
      dp = d.p;
    await dp.goto(t.base);
    await dp.click('#typeRpg');
    await dp.click('#hotseat');
    await dp.waitForSelector('#rpgStart');
    await dp.click('[data-tool="1"]');
    await shot(d, 'dungeon-editor');
    await dp.click('#rpgTurn');
    await dp.click('#rpgStart');
    await dp.waitForSelector('#rpgDread');
    await dp.waitForSelector('#rpgTurnInfo');
    await shot(d, 'dungeon-play');
    await dp.context().close();

    /* ---- campaigns: preparing one, the Campaign Overview, Save / Load, the workbench, an ending ---- */
    const k = await open(),
      kp = k.p;
    kp.removeAllListeners('dialog');
    kp.on('dialog', (dl) => dl.accept(dl.type() === 'prompt' ? 'Night shift' : undefined)); // the library asks for the campaign's name
    await k.start({ type: 'adventure', as: 'prep' });
    await kp.waitForSelector('#saveState:has-text("Saved")');
    await shot(k, 'prep');
    await k.start({ type: 'adventure', as: 'both' });
    await kp.click('#overviewBtn');
    await kp.waitForSelector('#overview .mapboard');
    await kp.click('#mapNew');
    await k.stateWhere((st) => st.scenes.length === 1, 'the stage on the map');
    await kp.click('.mapact:has-text("Room next door")');
    const two = await k.stateWhere((st) => st.scenes.length === 2, 'a room next door');
    await shot(k, 'overview-map');
    await kp.click('#ovTab-ways');
    await shot(k, 'overview-ways');
    await kp.click('#ovTab-endings');
    await kp.click('#endNew');
    await kp.fill('#endName', 'Escaped');
    await kp.fill('#endTitle', 'You made it out');
    await kp.fill('#endText', 'The night is over.');
    await kp.click('#endKind [data-kind=good]');
    await k.stateWhere((st) => st.camp.endings[0] && st.camp.endings[0].kind === 'good' && st.camp.endings[0].text, 'the ending');
    await shot(k, 'overview-endings');
    await kp.click('#ovTab-vars');
    await kp.click('#varNew');
    await k.stateWhere((st) => st.camp.vars.length === 1, 'a variable');
    await shot(k, 'overview-vars');
    await kp.click('#mapClose');
    await kp.click('#saveLoadBtn');
    await kp.waitForSelector('#slStages');
    await shot(k, 'save-load');
    await kp.click(`#slStages .myroom:has-text("${two.scenes[1].name}") button:has-text("Prepare it")`);
    await kp.waitForSelector('#banner.benching');
    await shot(k, 'workbench', ['#benchClock']);
    await kp.click('#benchBack');
    await kp.waitForSelector('#banner:not(.benching)');
    await k.opt('Story settings');
    await kp.click('#endStory');
    await kp.click('#endWith [data-ending]');
    await kp.waitForSelector('#ending.good');
    await kp.waitForFunction(() => /night is over/.test(document.querySelector('#ending .endwords').textContent));
    await shot(k, 'ending');
    await kp.context().close();

    /* ---- a phone ---- */
    const f = await open(PHONE),
      fp = f.p;
    await fp.goto(t.base);
    await shot(f, 'phone-home');
    await fp.tap('#typeAdventure');
    await fp.tap('#hotseat');
    await fp.waitForSelector('.gopt');
    await shot(f, 'phone-director');
    await fp.tap('#foot button.go');
    await f.side('Player');
    await f.cutDone();
    await shot(f, 'phone-player');
    await fp.tap('#overviewBtn');
    await fp.waitForSelector('#overview .mapboard');
    await shot(f, 'phone-overview');
    await fp.tap('#mapClose');
    await fp.tap('#saveLoadBtn');
    await fp.waitForSelector('#slPage-stage');
    await shot(f, 'phone-save-load');
    await fp.tap('#slClose');
    await fp.goto(t.base);
    await fp.tap('#typeRpg');
    await fp.tap('#soloPlayer');
    await fp.waitForSelector('#rpgEnter');
    await fp.tap('#rpgTurn');
    await fp.tap('#rpgEnter');
    await fp.waitForSelector('#rpgPad:not([hidden])');
    await shot(f, 'phone-dungeon');
    await fp.context().close();

    if (t.errors.length) throw new Error('errors in the pages: ' + t.errors.join('\n'));
    console.log(`${taken.length} pictures in ${out}`);

    /* ---- compare with an earlier set, pixel by pixel, in a page ---- */
    if (against) {
      const c = await (await t.browser.newContext()).newPage();
      let changed = 0;
      for (const name of taken) {
        const old = path.join(against, name + '.png');
        if (!fs.existsSync(old)) {
          console.log(`  ${name}: new`);
          continue;
        }
        const r = await c.evaluate(
          async ([a, b]) => {
            const load = (src) =>
              new Promise((ok, no) => {
                const i = new Image();
                i.onload = () => ok(i);
                i.onerror = no;
                i.src = 'data:image/png;base64,' + src;
              });
            const [A, B] = await Promise.all([load(a), load(b)]);
            const w = Math.max(A.width, B.width),
              h = Math.max(A.height, B.height);
            const px = (img) => {
              const cv = new OffscreenCanvas(w, h),
                g = cv.getContext('2d');
              g.drawImage(img, 0, 0);
              return g.getImageData(0, 0, w, h).data;
            };
            const da = px(A),
              db = px(B),
              cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            const g = cv.getContext('2d'),
              diff = g.createImageData(w, h);
            let n = 0,
              box = [w, h, 0, 0];
            for (let i = 0; i < da.length; i += 4) {
              const same = da[i] === db[i] && da[i + 1] === db[i + 1] && da[i + 2] === db[i + 2] && da[i + 3] === db[i + 3];
              const k = i / 4,
                x = k % w,
                y = Math.floor(k / w);
              if (same) {
                diff.data[i] = diff.data[i + 1] = diff.data[i + 2] = db[i] / 4;
                diff.data[i + 3] = 255;
              } else {
                n++;
                diff.data[i] = 255;
                diff.data[i + 3] = 255;
                box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
              }
            }
            g.putImageData(diff, 0, 0);
            return { n, size: A.width === B.width && A.height === B.height, box, png: n ? cv.toDataURL('image/png').split(',')[1] : '' };
          },
          [fs.readFileSync(old).toString('base64'), fs.readFileSync(path.join(out, name + '.png')).toString('base64')],
        );
        if (r.n) {
          changed++;
          fs.writeFileSync(path.join(out, name + '.diff.png'), Buffer.from(r.png, 'base64'));
        }
        console.log(`  ${name}: ${r.n ? `${r.n} pixels differ, in ${r.box.join(',')}${r.size ? '' : ' (and the size)'}` : 'same'}`);
      }
      console.log(changed ? `SHOTS: ${changed} changed` : 'SHOTS: all the same');
    }
  } finally {
    await t.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
