// Shapes and the fill in every editor that paints: the sprite editor (pixels), walls and floor on the stage (tiles),
// the Director's drawing on the stage (lines), the Tinker table (pieces) and the castle of dungeon mode (tiles). A shape
// is dragged from one corner to the other — a rectangle, a square, a circle, an oval, a line — its edge only or filled
// in, and follows the pointer until it is let go; a fill runs over what is joined to the spot and the same as it.
const assert = require('assert');
const { suite } = require('./lib');

suite('E2E-SHAPES', 3193, async (t) => {
  const x = await t.open(),
    p = x.p;
  await x.start({ type: 'adventure', as: 'both' });

  /* ---- the sprite editor: pixels ---- */
  await x.opt('Sprite editor');
  await p.click('#drawNew');
  await p.waitForSelector('#spriteCanvas');
  const cvb = await p.locator('#spriteCanvas').boundingBox();
  const px = (i, j) => [cvb.x + ((i + 0.5) / 16) * cvb.width, cvb.y + ((j + 0.5) / 16) * cvb.height];
  /** The picture as rows of '#' (drawn: the bone white pen) and '.' (empty). */
  const rows = () =>
    p.evaluate(() => {
      const cv = document.querySelector('#spriteCanvas'),
        g = cv.getContext('2d'),
        c = cv.width / 16,
        out = [];
      for (let j = 0; j < 16; j++) {
        let r = '';
        for (let i = 0; i < 16; i++) {
          const d = g.getImageData(i * c + c / 2, j * c + c / 2, 1, 1).data;
          r += d[0] + d[1] + d[2] > 300 ? '#' : '.';
        }
        out.push(r);
      }
      return out;
    });
  const drag = async (from, to) => {
    await p.mouse.move(...from);
    await p.mouse.down();
    await p.mouse.move(...to, { steps: 5 });
    await p.mouse.up();
  };
  await p.click('#spriteShapes [data-tool="rect"]');
  await drag(px(2, 2), px(9, 6));
  let g = await rows();
  assert.equal(g[2].slice(0, 12), '..########..', 'the top edge of the rectangle');
  assert.equal(g[4].slice(0, 12), '..#......#..', 'only its edge');
  assert.equal(g[6].slice(0, 12), '..########..', 'and its bottom');
  assert.equal(g[7], '.'.repeat(16), 'nothing below it');
  await p.keyboard.press('Control+z');
  assert.equal((await rows()).join(''), '.'.repeat(256), 'Ctrl+Z takes the whole shape back');
  await p.click('#spriteFilled');
  assert.match(await p.textContent('#spriteFilled'), /Filled ✓/);
  await drag(px(2, 2), px(9, 6));
  assert.equal((await rows())[4].slice(0, 12), '..########..', 'filled in');
  await p.keyboard.press('Control+z');
  await p.click('#spriteFilled');
  /* a circle: dragged towards the corner, it stays round (the longer side); the fill stays inside it */
  await p.click('#spriteShapes [data-tool="circle"]');
  await drag(px(0, 0), px(4, 3));
  g = await rows();
  assert.deepEqual(
    g.slice(0, 6).map((r) => r.slice(0, 6)),
    ['.###..', '#...#.', '#...#.', '#...#.', '.###..', '......'],
    'a round circle',
  );
  await p.click('#spriteed [data-tool="fill"]');
  await p.mouse.click(...px(2, 2));
  g = await rows();
  assert.deepEqual(
    g.slice(0, 6).map((r) => r.slice(0, 6)),
    ['.###..', '#####.', '#####.', '#####.', '.###..', '......'],
    'the fill runs inside the circle and no further',
  );
  /* a square from bottom right to top left; a line; the brush makes a line wider */
  await p.keyboard.press('Control+z');
  await p.keyboard.press('Control+z');
  await p.click('#spriteShapes [data-tool="square"]');
  await drag(px(12, 12), px(9, 10));
  g = await rows();
  assert.deepEqual(
    g.slice(9, 13).map((r) => r.slice(9, 13)),
    ['####', '#..#', '#..#', '####'],
    'a square of four, whichever way it is dragged',
  );
  await p.keyboard.press('Control+z');
  await p.click('#spriteShapes [data-tool="line"]');
  await p.click('[data-brush="2"]');
  await drag(px(1, 8), px(14, 8));
  g = await rows();
  assert(g[8].includes('#'.repeat(14)) && (g[7].includes('#'.repeat(14)) || g[9].includes('#'.repeat(14))), 'a line two pixels wide');
  await p.keyboard.press('Control+z');
  await p.click('[data-brush="1"]');
  await p.click('#spriteShapes [data-tool="oval"]');
  await drag(px(0, 0), px(15, 5));
  g = await rows();
  assert(g[0].includes('#') && g[5].includes('#') && g[2][0] === '#' && g[2][15] === '#', 'an oval touches all four sides of its box');
  await p.click('#spriteClose');
  await p.click('#askYes'); // leave without it
  await p.click('.gback'); // back to the menu

  /* ---- walls and floor on the stage: tiles ---- */
  await x.opt('Build this room');
  await p.click('#roomPaint');
  await p.click('.grid.tiles[data-set=wall] button >> nth=0');
  const sb = await p.locator('#stage').boundingBox(),
    cell = (i, j) => [sb.x + ((i + 0.5) / 16) * sb.width, sb.y + ((j + 0.5) / 12) * sb.height],
    cells = () => p.evaluate(async () => ((await import('/core/state.js')).app.draft.level || { cells: '0'.repeat(192) }).cells),
    at = (c, i, j) => c[j * 16 + i];
  const c0 = await cells(),
    count0 = await p.textContent('#paintCount');
  await p.click('#paintShapes [data-tool="rect"]');
  await drag(cell(2, 2), cell(7, 6));
  let c = await cells();
  const wall = at(c, 2, 2);
  assert.notEqual(wall, at(c0, 2, 2), 'the rectangle is painted');
  assert(
    [at(c, 7, 2), at(c, 2, 6), at(c, 7, 6), at(c, 4, 2)].every((v) => v === wall),
    'its edge',
  );
  assert.equal(at(c, 4, 4), at(c0, 4, 4), 'only its edge');
  assert.equal(at(c, 8, 2), at(c0, 8, 2), 'and no further');
  assert.notEqual(await p.textContent('#paintCount'), count0, 'the count of tiles follows');
  await p.click('#panel [data-tool="fill"]');
  await p.mouse.click(...cell(4, 4));
  c = await cells();
  assert.equal(at(c, 4, 4), wall, 'the fill runs inside the rectangle');
  assert.equal(at(c, 0, 0), at(c0, 0, 0), 'and stays inside it');
  await p.click('#paintFilled');
  await p.click('#paintShapes [data-tool="circle"]');
  await drag(cell(10, 1), cell(14, 5));
  c = await cells();
  assert.equal(at(c, 12, 3), wall, 'a filled circle');
  assert.equal(at(c, 10, 1), at(c0, 10, 1), 'round: its corners stay as they were');
  await x.done();

  /* ---- the Director's drawing on the stage: lines ---- */
  await x.opt('Draw on the stage');
  await p.click('#penShapes [data-pshape="rect"]');
  await drag([sb.x + sb.width * 0.2, sb.y + sb.height * 0.2], [sb.x + sb.width * 0.4, sb.y + sb.height * 0.5]);
  let d = await p.evaluate(async () => (await import('/core/state.js')).app.draft.drawing);
  assert.equal(d.length, 1, 'one shape drawn');
  assert.deepEqual(
    d[0].pts.map((v) => Math.round(v * 10) / 10),
    [0.2, 0.2, 0.4, 0.2, 0.4, 0.5, 0.2, 0.5, 0.2, 0.2],
    'a rectangle from one corner to the other',
  );
  await p.click('#penFill');
  await p.click('#penShapes [data-pshape="circle"]');
  await drag([sb.x + sb.width * 0.6, sb.y + sb.height * 0.3], [sb.x + sb.width * 0.7, sb.y + sb.height * 0.4]);
  d = await p.evaluate(async () => (await import('/core/state.js')).app.draft.drawing);
  const circ = d[1],
    xs = circ.pts.filter((v, i) => i % 2 === 0),
    ys = circ.pts.filter((v, i) => i % 2 === 1),
    wpx = (Math.max(...xs) - Math.min(...xs)) * sb.width,
    hpx = (Math.max(...ys) - Math.min(...ys)) * sb.height;
  assert.equal(circ.f, 1, 'filled');
  assert(Math.abs(wpx - hpx) < 3, `round on the stage: ${wpx.toFixed(1)} × ${hpx.toFixed(1)} pixels`);
  assert.equal(await p.locator('#stage .draw polyline.filled').count(), 1, 'drawn filled');
  await x.done();

  /* ---- the Tinker table: plain shapes as pieces, filled with a colour ---- */
  await x.opt('Sprite editor');
  await p.click('#tinkerNew');
  await p.waitForSelector('#tinkerCanvas');
  await p.click('#tkShapes [data-tkshape="circle"]');
  await p.waitForSelector('#tkControls');
  const colours = () =>
    p.evaluate(() => {
      const cv = document.querySelector('#tinkerCanvas'),
        data = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data,
        seen = new Set();
      let n = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] > 200) {
          n++;
          seen.add(data.slice(i, i + 3).join());
        }
      return { n, colours: [...seen] };
    });
  const round = await colours();
  assert(round.n > 100, 'a circle lies on the table');
  await p.click('[data-tint="#5fae5a"]');
  await p.click('#tkFlat');
  assert.match(await p.textContent('#tkFlat'), /✓/);
  const green = await colours();
  assert.deepEqual(green.colours, ['95,174,90'], 'filled with the colour: all of it that one green');
  await p.click('#tkShapes [data-tkshape="rect"]');
  await p.waitForFunction(() => document.querySelectorAll('#tkParts .tkpart').length === 2); // a rectangle too
  await p.click('#tinkerClose');
  await p.click('#askYes');

  /* ---- the castle of dungeon mode: tiles ---- */
  const y = await t.open(),
    q = y.p;
  await y.start({ type: 'rpg', as: 'director', name: 'Overlord' });
  await q.waitForSelector('#rpgShapes');
  const room = () => y.rpg('def.rooms[Object.keys(def.rooms).find((k) => def.rooms[k].t.includes("S"))].t'),
    tileAt = (tt, i, j) => tt[j * 15 + i];
  await q.click('[data-tool="~"]'); // water
  await q.click('#rpgShapes [data-shape="rect"]');
  await q.waitForFunction(() => /from one corner to the other/.test(document.querySelector('#rpgSide').textContent)); // (the panel is built again a moment later)
  await q.mouse.move(...(await y.tile(2, 2)));
  await q.mouse.down();
  await q.mouse.move(...(await y.tile(6, 5)), { steps: 4 });
  await q.mouse.up();
  let tt = await room();
  assert(
    [
      [2, 2],
      [6, 2],
      [2, 5],
      [6, 5],
      [4, 2],
    ].every(([i, j]) => tileAt(tt, i, j) === '~'),
    'a rectangle of water',
  );
  assert.notEqual(tileAt(tt, 4, 3), '~', 'its edge only');
  await q.click('#rpgShapes [data-shape="fill"]');
  await q.mouse.click(...(await y.tile(4, 3)));
  tt = await room();
  assert.equal(tileAt(tt, 4, 3), '~', 'the fill runs inside it');
  assert.equal(tileAt(tt, 0, 0), '#', 'the outer wall is not painted over');
  await q.click('#rpgUndo');
  assert.notEqual(tileAt(await room(), 4, 3), '~', 'Undo takes the fill back');
  await q.click('#rpgUndo');
  assert.notEqual(tileAt(await room(), 2, 2), '~', 'and the rectangle, in one step');
});
