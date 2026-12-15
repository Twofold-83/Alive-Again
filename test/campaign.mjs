// The campaign model (public/shared/campaign.js), no server needed: the hero of a campaign, the ways between scenes and
// where travellers arrive, the pictures a campaign uses, older campaigns and scenes brought up to date.
import assert from 'node:assert';
import { newScene, newEntity, walkable } from '../public/shared/scene-model.js';
import { cleanScene, migrateStart, migrate } from '../public/shared/scene-schema.js';
import { roomScene } from '../public/shared/rooms.js';
import { cleanMapScenes, cleanSave, snapshotOf } from '../public/shared/save.js';
import {
  newCamp,
  cleanCamp,
  cleanCampaign,
  campaignOf,
  applyCampaign,
  migrateCampaign,
  applyHero,
  heroFrom,
  placeOf,
  sceneForStage,
  picsOf,
  pairExits,
  reconcileExits,
  arrival,
  besideSign,
  cleanEndings,
  cleanVars,
  cleanLocks,
  varValue,
  setVar,
  startVars,
  campName,
  applyMapOp,
  travellers,
  putPlace,
  endsFacing,
  adoptWays,
} from '../public/shared/campaign.js';

const DOLL = 'd:h552.t359.a201.l133';
const near = (a, b, what) =>
  assert(Math.abs(a.x - b.x) < 0.002 && Math.abs(a.y - b.y) < 0.002, `${what}: ${JSON.stringify(a)} is not ${JSON.stringify(b)}`);
const scene = (props = {}) => cleanScene({ ...newScene(), ...props }, newScene(), true);

/* ---------- the hero: the look is the campaign's, the place is the scene's ---------- */
{
  const sc = scene({ entities: [newEntity('p:hero', { id: 'hero', x: 0.2, y: 0.7, layer: 1 })] });
  const hero = heroFrom(
    scene({ entities: [newEntity(DOLL, { id: 'h', x: 0.9, y: 0.9, pose: [5, 10, -10, 0, 0], scale: 1.5, name: 'Ada' })], heroId: 'h' }),
  );
  assert.equal(hero.asset, DOLL);
  assert.equal(hero.name, 'Ada');
  assert.deepEqual(hero.pose, [5, 10, -10, 0, 0]);
  assert.equal(hero.sheet.attrs.str, 10, 'a new sheet');
  applyHero(sc, hero);
  const e = sc.entities[0];
  assert.deepEqual([e.asset, e.name, e.scale, e.pose[0]], [DOLL, 'Ada', 1.5, 5], 'the look comes from the campaign');
  assert.deepEqual([e.x, e.y, e.layer], [0.2, 0.7, 1], 'the hero stays where they stand');
  /* with the sheet: what the hero holds follows it */
  hero.sheet.attrs.str = 13;
  hero.sheet.inv = [{ id: 'k1', asset: 'p:key-gold', name: 'Key', eq: 'r' }];
  applyHero(sc, hero, true);
  assert.equal(sc.sheet.attrs.str, 13);
  assert.equal(sc.sheet.inv[0].name, 'Key');
  assert(
    sc.entities.some((x) => x.item === 'k1' && x.tie && x.tie.hand === 'r'),
    'the key is in the right hand',
  );
  sc.sheet.attrs.str = 9;
  assert.equal(hero.sheet.attrs.str, 13, 'the stage has a copy of the sheet, not the campaign’s own');
}

/* ---------- arrival: through the end paired with the exit taken, the way back, beside the sign, the hero's spot ---------- */
{
  const hall = roomScene(newScene(), 'oldhouse', 'room'); // a room with walls: never arrive in one
  hall.exits = [
    { id: 'front', to: 'yard', label: 'Front door', x: 0.5, y: 0.95, pair: 'f2', arrive: { x: 0.45, y: 0.85 } },
    { id: 'back', to: 'yard', label: 'Back door', x: 0.9, y: 0.6, pair: 'b2', arrive: null },
    { id: 'cel', to: 'cellar', label: 'Stairs', x: 0.1, y: 0.6, pair: '', arrive: null },
  ];
  hall.entities[0].x = 0.4;
  hall.entities[0].y = 0.75;
  near(arrival(hall, 'yard', { id: 'f2', pair: 'front' }), { x: 0.45, y: 0.85 }, 'by the pair, at its arrival point');
  const back = arrival(hall, 'yard', { id: 'b2', pair: 'back' }),
    beside = besideSign(hall.exits[1]);
  assert(walkable(hall, back.x, back.y), 'beside the back door, on the floor');
  assert(Math.hypot(back.x - beside.x, back.y - beside.y) < 0.2, 'near the back door');
  near(arrival(hall, 'yard', null), { x: 0.45, y: 0.85 }, 'no exit taken: the way back to where they came from');
  const cel = arrival(hall, 'cellar', { id: 'c9', pair: '' });
  assert(walkable(hall, cel.x, cel.y) && cel.x < 0.4, 'an older end without a pair: the way back, beside its sign');
  /* beside a sign is clear of it: a step past the inner edge of its box (by a side wall), above it (at the front) */
  assert(beside.x < 0.9 - 0.9 * (0.06 + 0.019 * 'Back door'.length) && beside.x > 0.55, 'beside the back door, not under its sign');
  assert(besideSign({ x: 0.5, y: 0.95, label: 'Out' }).y < 0.88, 'above a sign at the front');
  near(arrival(hall, 'nowhere', null), { x: 0.4, y: 0.75 }, 'no way in: where the scene’s own hero stands');
  /* never on a wall */
  hall.exits[0].arrive = { x: 0.5, y: 0.05 };
  const top = arrival(hall, 'yard', { pair: 'front' });
  assert(walkable(hall, top.x, top.y), 'an arrival point on a wall moves to the nearest floor');
  /* an older scene's starting point stands for every way in without an arrival point of its own */
  const old = scene({ exits: [{ id: 'w', to: 'yard', x: 0.9, y: 0.6 }], start: { x: 0.3, y: 0.8 } });
  near(arrival(old, 'yard', null), { x: 0.3, y: 0.8 }, 'the old starting point');
  near(arrival(old, 'elsewhere', null), { x: 0.3, y: 0.8 }, 'and with no way in');
}

/* ---------- pairing the ends of the ways between scenes ---------- */
{
  const map = cleanMapScenes([
    {
      id: 'a',
      name: 'A',
      scene: {
        exits: [
          { id: 'a1', to: 'b' },
          { id: 'a2', to: 'b' },
          { id: 'a3', to: 'c' },
        ],
      },
    },
    {
      id: 'b',
      name: 'B',
      scene: {
        exits: [
          { id: 'b1', to: 'a' },
          { id: 'b2', to: 'a' },
        ],
      },
    },
    { id: 'c', name: 'C', scene: { exits: [] } },
  ]);
  const ex = (s, i) => map.find((d) => d.id === s).scene.exits[i];
  assert.deepEqual([ex('a', 0).pair, ex('b', 0).pair], ['b1', 'a1'], 'the first unpaired exits pair');
  assert.deepEqual([ex('a', 1).pair, ex('b', 1).pair], ['b2', 'a2'], 'then the next');
  assert.equal(ex('a', 2).pair, '', 'a one-way sign stays unpaired');
  /* a pair that does not point back is undone, then paired again where it is clear */
  ex('a', 0).pair = 'b2';
  pairExits(map);
  const pairs = map.flatMap((d) => d.scene.exits.filter((x) => x.pair).map((x) => `${x.id}-${x.pair}`)).sort();
  for (const p of pairs) {
    const [x, y] = p.split('-');
    assert(pairs.includes(`${y}-${x}`), 'every pair points back: ' + p);
  }
}

/* ---------- a stage written into its scene: which ends lead where is the map's ---------- */
{
  const sceneExits = [
    { id: 'x1', to: 'b', pair: 'y1', label: 'Door', x: 0.9, y: 0.6, locked: false, hidden: false, arrive: null },
    { id: 'x2', to: 'c', pair: 'z1', label: 'Hatch', x: 0.5, y: 0.2, locked: false, hidden: false, arrive: null },
    { id: 's1', to: '', pair: '', label: 'Old sign', x: 0.2, y: 0.2, locked: false, hidden: false, arrive: null },
  ];
  const stageExits = [
    { id: 'x1', to: 'b', pair: 'y1', label: 'Red door', x: 0.8, y: 0.5, locked: true, hidden: true, arrive: { x: 0.7, y: 0.7 } }, // moved, renamed, locked
    { id: 'gone', to: 'd', pair: 'q', label: 'Stale', x: 0.1, y: 0.5, locked: false, hidden: false, arrive: null }, // an end the map does not have
    { id: 's2', to: '', pair: '', label: 'Painted sign', x: 0.3, y: 0.3, locked: false, hidden: false, arrive: null },
    { id: 'e1', to: 'end:escape', pair: '', label: 'Out', x: 0.95, y: 0.9, locked: false, hidden: false, arrive: null },
  ];
  const out = reconcileExits(stageExits, sceneExits),
    by = (id) => out.find((x) => x.id === id);
  assert.deepEqual(
    out.map((x) => x.id),
    ['x1', 's2', 'e1', 'x2'],
    'the stage keeps its own signs; an end it lacks comes back; an end the map does not have goes',
  );
  assert.deepEqual(
    [by('x1').label, by('x1').x, by('x1').locked, by('x1').hidden, by('x1').arrive.x, by('x1').to, by('x1').pair],
    ['Red door', 0.8, true, true, 0.7, 'b', 'y1'],
    'the fields of an end come from the stage, where it leads from the map',
  );
  assert.equal(by('x2').label, 'Hatch', 'an end the stage lacked comes back as the map has it');
  assert(!by('s1'), 'a sign the stage took away is gone');
}

/* ---------- the pictures a campaign uses ---------- */
{
  const id = (n) => String(n).repeat(12);
  const c = {
    scenes: [
      { scene: { backdrop: 'c:' + id(1), entities: [{ asset: 'c:' + id(2) }, { asset: 'p:hero' }], sheet: { inv: [{ asset: 'c:' + id(3) }] } } },
    ],
    closeups: [{ image: 'c:' + id(4), things: [{ asset: 'c:' + id(5) }] }],
    info: { image: 'c:' + id(6) },
    endings: [{ image: 'c:' + id(7) }],
    other: 'c:short',
  };
  const assets = [{ id: id(2), views: { side: id(8), used: id(9) } }];
  assert.deepEqual(picsOf(c, assets).sort(), [1, 2, 3, 4, 5, 6, 7, 8, 9].map(id).sort(), 'every picture, with the other views of a thing');
  assert.deepEqual(picsOf(null), []);
}

/* ---------- an older scene's starting point becomes the arrival point of its ways in ---------- */
{
  const make = () =>
    scene({
      entities: [newEntity('p:hero', { id: 'hero', x: 0.1, y: 0.9 })],
      exits: [
        { id: 'a', to: 'x', x: 0.9, y: 0.6 },
        { id: 'b', to: 'y', x: 0.1, y: 0.6, arrive: { x: 0.2, y: 0.7 } },
      ],
      start: { x: 0.33, y: 0.81 },
    });
  const sc = make(),
    live = make();
  migrateStart(sc, true);
  assert.equal(sc.start, null, 'the starting point is gone');
  assert.deepEqual(sc.exits[0].arrive, { x: 0.33, y: 0.81 }, 'into the ways in without an arrival point');
  assert.deepEqual(sc.exits[1].arrive, { x: 0.2, y: 0.7 }, 'one with its own keeps it');
  assert.deepEqual([sc.entities[0].x, sc.entities[0].y], [0.33, 0.81], 'and the hero of a scene of the map stands there');
  migrate(live); // what every load does
  assert.equal(live.start, null);
  assert.deepEqual([live.entities[0].x, live.entities[0].y], [0.1, 0.9], 'the hero on a live stage stays where they stand');
  assert.deepEqual(live.exits[0].arrive, { x: 0.33, y: 0.81 });
  const [doc] = cleanMapScenes([{ id: 'hall', name: 'Hall', scene: make() }]);
  assert.deepEqual(
    [doc.scene.start, doc.scene.entities[0].x, doc.scene.exits[0].arrive],
    [null, 0.33, { x: 0.33, y: 0.81 }],
    'a scene of the map brought in',
  );
}

/* ---------- a campaign kept by the first version: its hero comes back ---------- */
{
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  const v1 = {
    id: 'k3j9x0a1',
    name: 'Hero test',
    at: 1733100000000,
    scenes: [
      {
        id: 's1',
        name: 'Hall',
        mx: 0.2,
        my: 0.3,
        scene: {
          backdrop: 'b:hall',
          heroId: 'hero',
          entities: [{ id: 'hero', asset: DOLL, x: 0.4, y: 0.8, pose: [0, 20, -20, 0, 0] }],
          sheet: { attrs: { str: 13 }, inv: [{ id: 'i1', asset: 'p:key-gold', name: 'Key' }] },
          exits: [{ id: 'd1', to: 's2', label: 'Door', x: 0.9, y: 0.6 }],
          start: { x: 0.3, y: 0.82 },
        },
      },
      {
        id: 's2',
        name: 'Cellar',
        mx: 0.5,
        my: 0.6,
        scene: { heroId: 'hero', entities: [{ id: 'hero', asset: 'p:hero' }], exits: [{ id: 'd2', to: 's1', x: 0.1, y: 0.6 }] },
      },
    ],
    title: { title: 'Night shift', text: 'Nobody leaves.', onTop: true, picture: PNG },
  };
  const c = migrateCampaign(v1);
  assert.equal(c.twofoldCampaign, 2);
  assert.deepEqual([c.id, c.name, c.type, c.start], ['k3j9x0a1', 'Hero test', '', 's1']);
  assert.equal(c.hero.asset, DOLL, 'the hero of its first scene');
  assert.equal(c.hero.sheet.attrs.str, 13, 'with the sheet of its first scene');
  assert.equal(c.hero.sheet.inv[0].name, 'Key');
  assert.equal(c.scenes[1].scene.entities[0].asset, DOLL, 'every scene shows the campaign’s hero');
  assert.equal(c.scenes[0].scene.sheet.inv.length, 0, 'the scenes keep no copy of the sheet');
  assert.deepEqual([c.scenes[0].scene.exits[0].pair, c.scenes[1].scene.exits[0].pair], ['d2', 'd1'], 'the ways are paired');
  assert.deepEqual(c.scenes[0].scene.exits[0].arrive, { x: 0.3, y: 0.82 }, 'its starting point is the arrival point of its way in');
  assert.equal(c.scenes[0].scene.start, null);
  assert.deepEqual([c.info.title, c.info.text, c.info.onTop], ['Night shift', 'Nobody leaves.', true]);
  assert.equal(c.assets.length, 1, 'the title picture is one of its own');
  assert.equal(c.info.image, 'c:' + c.assets[0].id);
  assert.equal(c.assets[0].mime, 'image/png');
  assert.deepEqual(migrateCampaign(c), cleanCampaign(c), 'a campaign of today is only cleaned');
  assert.deepEqual(cleanCampaign(JSON.parse(JSON.stringify(c))), c, 'and cleaning it again changes nothing');
  assert.equal(cleanCampaign({ twofoldSave: 1, scenes: [] }), null, 'a saved game is not a campaign');
  assert.equal(cleanCampaign({ twofoldCampaign: 3 }), null);
}

/* ---------- the parts of a campaign are cut to size ---------- */
{
  const camp = cleanCamp({
    id: 'bad id!',
    name: 'x'.repeat(99),
    start: 'hall',
    locks: { player: true, keepSets: 1, junk: true },
    endings: [
      { id: 'esc', name: 'Escaped', text: 'Out.\nAt last.', kind: 'good', image: 'c:abcdefabcdef', mood: 'm:rain' },
      { id: 'esc', name: 'Twice' },
      { id: 'x'.repeat(21), name: 'Too long an id' },
      { id: 'bad', kind: 'weird', image: 'http://x', mood: 'm:none' },
    ],
    vars: [
      { id: 'gold', name: 'Gold', kind: 'num', value: '12.6', show: true },
      { id: 'lit', name: 'Lantern lit', kind: 'flag', value: 1 },
      { id: 'pw', name: 'Password', kind: 'text', value: 'swordfish'.repeat(10) },
      { id: 'n', kind: 'odd', value: 1e9 },
    ],
    cast: [{ id: 'thieves', name: 'The thieves', things: [{ asset: 'p:ghoul', x: 0.2 }, { nope: 1 }] }],
    dialogue: [
      { kept: 'as it is' },
      { id: 'keeper', name: 'The keeper', nodes: [{ id: 'hi', line: 'Hello.', answers: [{ id: 'a', text: 'Bye', to: 'nowhere' }] }] },
    ],
  });
  assert.notEqual(camp.id, 'bad id!');
  assert.equal(camp.name.length, 40);
  assert.equal(camp.start, 'hall');
  assert.deepEqual(camp.locks, { player: true, modules: false, turnSeconds: false, actLine: false, actionUi: false, keepSets: false });
  assert.deepEqual(
    camp.endings.map((e) => [e.id, e.kind]),
    [
      ['esc', 'good'],
      ['bad', 'plain'],
    ],
  );
  assert.equal(camp.endings[0].text, 'Out.\nAt last.');
  assert.deepEqual([camp.endings[1].image, camp.endings[1].mood], ['', '']);
  assert.deepEqual(
    camp.vars.map((v) => [v.id, v.kind, v.value]),
    [
      ['gold', 'num', 13],
      ['lit', 'flag', false],
      ['pw', 'text', 'swordfish'.repeat(10).slice(0, 60)],
      ['n', 'num', 999999],
    ],
  );
  assert.equal(camp.cast[0].things.length, 1);
  assert.deepEqual(
    camp.dialogue.map((t) => [t.id, t.start, t.nodes[0].answers[0].to]),
    [['keeper', 'hi', 'end']],
    'dialogue trees go through their own cleaner (shared/dialogue.js)',
  );
  assert.equal(cleanEndings(Array.from({ length: 20 }, (_, i) => ({ id: 'e' + i }))).length, 12);
  assert.equal(cleanVars(Array.from({ length: 50 }, (_, i) => ({ id: 'v' + i }))).length, 40);
  assert.deepEqual(cleanLocks(null), { player: false, modules: false, turnSeconds: false, actLine: false, actionUi: false, keepSets: false });
  /* what is not sent stays as it was */
  const again = cleanCamp({ name: 'Renamed' }, camp);
  assert.deepEqual([again.id, again.name, again.endings.length, again.vars.length], [camp.id, 'Renamed', 2, 4]);
  assert.match(campName(Date.UTC(2026, 8, 3, 12)), /^New campaign, 3 Sep$/);
  assert.match(newCamp().name, /^New campaign, \d+ \w{3}$/);
  /* the variables of a scene */
  const sc = scene();
  sc.vars = startVars(camp);
  assert.equal(varValue(sc, 'gold'), 13);
  assert(setVar(sc, 'gold', '40', camp.vars));
  assert.equal(varValue(sc, 'gold'), 40);
  assert(setVar(sc, 'lit', true, camp.vars));
  assert.equal(setVar(sc, 'nobody', 1, camp.vars), false, 'only the campaign’s own variables');
  assert.equal(varValue(scene(), 'gold', camp.vars), 13, 'a scene without a value: the starting one');
  assert.deepEqual(cleanScene({ vars: { gold: 1.6, lit: true, name: 'x'.repeat(80), 'bad key!': 1 } }).vars, {
    gold: 2,
    lit: true,
    name: 'x'.repeat(60),
  });
}

/* ---------- a stage and its scene of the map ---------- */
{
  const stage = scene({
    narration: 'Told.',
    entities: [newEntity(DOLL, { id: 'hero', x: 0.3, y: 0.8, say: 'Hello' }), newEntity('p:crate', { id: 'c', x: 0.6, say: 'Creak' })],
    cam: { x: 0.5, y: 0.5, z: 2 },
    sheet: { attrs: { str: 14 } },
    vars: { gold: 3 },
    steps: [{ narration: 'Before.' }],
    ask: { kind: 'roll' },
    sceneId: 'hall',
  });
  const p = placeOf(stage);
  assert.deepEqual([p.narration, p.steps.length, p.cam, p.ask, p.sheet.attrs.str], ['', 0, null, null, 10], 'nothing of a turn, no sheet');
  assert.deepEqual(p.vars, {});
  assert.deepEqual(
    p.entities.map((e) => [e.id, e.say]),
    [
      ['hero', ''],
      ['c', ''],
    ],
  );
  assert.equal(stage.narration, 'Told.', 'the stage itself is not changed');
  const camp = newCamp({ hero: { ...heroFrom(stage), asset: 'p:hero' }, vars: [{ id: 'gold', name: 'Gold', kind: 'num', value: 5 }] });
  camp.hero.sheet.attrs.str = 12;
  const on = sceneForStage({ id: 'hall', scene: p }, camp);
  assert.deepEqual([on.sceneId, on.entities[0].asset, on.entities[0].x, on.sheet.attrs.str, on.vars.gold], ['hall', 'p:hero', 0.3, 12, 5]);
}

/* ---------- a campaign out of a story and into another ---------- */
{
  const room = {
    rules: { type: 'adventure', modules: {}, player: 'limited' },
    info: { title: 'Ash Lane', text: '', image: '', onTop: false },
    settings: { turnSeconds: 90, keepSets: true, actLine: false },
    scenes: cleanMapScenes([{ id: 'one', name: 'One', scene: { backdrop: 'b:hall' } }]),
    closeups: [{ id: 'desk', name: 'Desk', image: '', verbs: [], things: [], spots: [] }],
    camp: newCamp({ name: 'Ash Lane', start: 'one', vars: [{ id: 'gold', name: 'Gold', kind: 'num', value: 3 }] }),
  };
  const c = cleanCampaign(campaignOf(room));
  assert.deepEqual(
    [c.name, c.type, c.rules.player, c.settings.turnSeconds, c.scenes.length, c.closeups.length, c.vars[0].value],
    ['Ash Lane', 'adventure', 'limited', 90, 1, 1, 3],
  );
  const other = { rules: { type: 'free' }, prep: true };
  applyCampaign(other, c, 'free');
  assert.deepEqual(
    [other.rules.type, other.rules.player, other.info.title, other.scenes[0].id, other.camp.id, other.camp.lib, other.camp.start],
    ['free', 'limited', 'Ash Lane', 'one', room.camp.id, true, 'one'],
    'a story it is loaded into keeps its own type',
  );
}

/* ---------- a saved game carries its campaign; one saved before campaigns gets one with its hero ---------- */
{
  const room = {
    names: { director: 'D', player: 'P' },
    rules: { type: 'free' },
    settings: {},
    info: { title: 'T' },
    turn: 3,
    scene: scene({ entities: [newEntity(DOLL, { id: 'hero' })], sheet: { attrs: { str: 15 } } }),
    scenes: [],
    closeups: [],
    camp: newCamp({ name: 'Kept' }),
    later: { one: { scene: scene(), at: 5 } },
    assets: [],
  };
  const save = cleanSave(JSON.parse(JSON.stringify(snapshotOf(room, 'S'))));
  assert.equal(save.camp.name, 'Kept');
  assert.deepEqual(Object.keys(save.later), ['one']);
  const older = JSON.parse(JSON.stringify(snapshotOf(room, 'S')));
  delete older.camp;
  delete older.later;
  const s2 = cleanSave(older);
  assert.deepEqual([s2.camp.hero.asset, s2.camp.hero.sheet.attrs.str, s2.camp.name], [DOLL, 15, 'T'], 'the campaign’s hero is the one on its stage');
  assert.deepEqual(s2.later, {});
}
/* ---------- changes of the map: one operation at a time, on the map and on the stages that show its scenes ---------- */
{
  const doc = (id, mx, props = {}) => ({ id, name: id.toUpperCase(), mx, my: 0.5, scene: scene({ sceneId: id, ...props }), variants: [] });
  const map = [doc('a', 0.2), doc('b', 0.8)];
  const ends = (id) => map.find((d) => d.id === id).scene.exits;
  const stage = scene({ sceneId: 'a' }); // the stage shows A (the Director's draft): it follows every change of A's ways
  const ctx = { stages: [stage], camp: newCamp({ start: 'b' }) };
  /* bug B2: a room next door, then the stage (which knew nothing of it) is saved into its scene: the way stays whole */
  applyMapOp(map, { op: 'add', doc: { id: 'c', name: 'Cellar', mx: 0.2, my: 0.9, scene: scene() } }, ctx);
  const facing = endsFacing(map[0], map[2]); // (worked out before the way is made: then its spots are taken)
  const t = applyMapOp(map, { op: 'connect', a: 'a', b: 'c', ends: { a: { id: 'ac' }, b: { id: 'ca' } } }, ctx);
  assert.deepEqual([...t].sort(), ['a', 'c']);
  assert.deepEqual([ends('a')[0].to, ends('a')[0].pair, ends('c')[0].to, ends('c')[0].pair, ends('a')[0].label], ['c', 'ca', 'a', 'ac', 'Cellar']);
  near(ends('a')[0], facing.a, 'the end faces the other scene on the map');
  assert.deepEqual(
    stage.exits.map((x) => [x.id, x.to, x.pair]),
    [['ac', 'c', 'ca']],
    'the stage showing A has the new way at once',
  );
  const stale = scene({ sceneId: 'a', exits: [] });
  applyMapOp(map, { op: 'stageInto', id: 'a', scene: stale }, ctx);
  assert.deepEqual(
    ends('a').map((x) => x.id),
    ['ac'],
    'a stage that never had the way cannot take it away',
  );
  applyMapOp(map, { op: 'connect', a: 'a', b: 'c', ends: { a: { id: 'zz' }, b: { id: 'yy' } } }, ctx);
  assert.equal(ends('a').length, 1, 'connecting what is connected changes nothing');
  /* the stage owns its signs: moved and relabelled there, written into the scene */
  stage.exits[0] = { ...stage.exits[0], x: 0.5, label: 'Trapdoor', to: 'b', pair: 'nope' };
  stage.exits.push({ id: 'sign', to: '', label: 'Painted door', x: 0.3, y: 0.5, locked: false, hidden: false, pair: '', arrive: null });
  applyMapOp(map, { op: 'stageInto', id: 'a', scene: stage }, ctx);
  assert.deepEqual(
    ends('a').map((x) => [x.id, x.to, x.pair, x.label, x.x]),
    [
      ['ac', 'c', 'ca', 'Trapdoor', 0.5],
      ['sign', '', '', 'Painted door', 0.3],
    ],
    'where a way leads is the map’s; its sign is the stage’s',
  );
  assert.deepEqual([stage.exits[0].to, stage.exits[0].pair], ['c', 'ca'], 'and the stage is put right');
  /* an exit's "Leads to": the far end is made, moved, or made one way */
  applyMapOp(map, { op: 'link', from: 'a', exit: { id: 'sign', label: 'Painted door', x: 0.3, y: 0.5 }, to: 'b', back: 'both', far: 'f1' }, ctx);
  let far = ends('b').find((y) => y.id === 'f1');
  assert.deepEqual([far.to, far.pair, far.hidden, far.locked, far.label], ['a', 'sign', false, false, 'A']);
  assert.deepEqual([ends('a')[1].to, ends('a')[1].pair, stage.exits[1].to, stage.exits[1].pair], ['b', 'f1', 'b', 'f1']);
  applyMapOp(map, { op: 'link', from: 'a', exit: { id: 'sign' }, to: 'b', back: 'one', far: 'f9' }, ctx);
  far = ends('b').find((y) => y.id === 'f1');
  assert.deepEqual([ends('b').length, far.hidden, far.locked], [1, true, true], 'one way: the end it comes in by is hidden and locked');
  applyMapOp(map, { op: 'link', from: 'a', exit: { id: 'sign' }, to: 'b', back: 'both', far: 'f9' }, ctx);
  assert.deepEqual([ends('b')[0].hidden, ends('b')[0].locked], [false, false], 'both ways again');
  applyMapOp(map, { op: 'link', from: 'a', exit: { id: 'sign' }, to: 'c', back: 'both', far: 'f2' }, ctx);
  assert.equal(ends('b').length, 0, 'leading elsewhere: the old far end goes');
  assert.deepEqual(
    ends('c').map((y) => [y.id, y.pair]),
    [
      ['ca', 'ac'],
      ['f2', 'sign'],
    ],
  );
  /* a new sign made on the stage, linked before the stage was ever saved */
  stage.exits.push({ id: 'new', to: '', label: 'Exit', x: 0.9, y: 0.6, locked: true, hidden: false, pair: '', arrive: null });
  applyMapOp(map, { op: 'link', from: 'a', exit: stage.exits[2], to: 'b', back: 'both', far: 'f3' }, ctx);
  assert.deepEqual([ends('a').find((x) => x.id === 'new').locked, ends('b')[0].pair], [true, 'new'], 'it goes on the map as the stage has it');
  /* removing a way removes both ends, from the map and the stage */
  applyMapOp(map, { op: 'unlink', id: 'a', exitId: 'new' }, ctx);
  assert.deepEqual([ends('b').length, stage.exits.some((x) => x.id === 'new'), ends('a').some((x) => x.id === 'new')], [0, false, false]);
  /* one end's fields, locking and parting two scenes */
  applyMapOp(map, { op: 'end', id: 'c', exitId: 'ca', fields: { arrive: { x: 0.4, y: 0.7 }, hidden: true, to: 'b' } }, ctx);
  assert.deepEqual(
    [ends('c')[0].arrive, ends('c')[0].hidden, ends('c')[0].to],
    [{ x: 0.4, y: 0.7 }, true, 'a'],
    'where it leads is no field of an end',
  );
  applyMapOp(map, { op: 'lock', a: 'a', b: 'c', locked: true }, ctx);
  assert(
    ends('a')
      .filter((x) => x.to === 'c')
      .every((x) => x.locked) && ends('c').every((y) => y.locked),
  );
  assert(
    stage.exits.filter((x) => x.to === 'c').every((x) => x.locked),
    'locked on the stage too',
  );
  applyMapOp(map, { op: 'disconnect', a: 'a', b: 'c' }, ctx);
  assert.deepEqual([ends('a').filter((x) => x.to === 'c').length, ends('c').length, stage.exits.length], [0, 0, 0]);
  /* arranging, naming, copying, the start, deleting */
  applyMapOp(map, { op: 'connect', a: 'a', b: 'b', ends: { a: { id: 'ab' }, b: { id: 'ba' } } }, ctx);
  applyMapOp(map, { op: 'rename', id: 'b', name: '  Hall ' }, ctx);
  applyMapOp(map, { op: 'move', id: 'b', mx: 2, my: 0.25 }, ctx);
  assert.deepEqual([map[1].name, map[1].mx, map[1].my], ['Hall', 1, 0.25]);
  applyMapOp(map, { op: 'dup', id: 'b', newId: 'b2', mx: 0.6, my: 0.6 }, ctx);
  assert.deepEqual([map[3].name, map[3].scene.sceneId, map[3].scene.exits.length], ['Hall (copy)', 'b2', 0], 'a copy starts unconnected');
  applyMapOp(map, { op: 'start', id: 'b2' }, ctx);
  assert.equal(ctx.camp.start, 'b2');
  applyMapOp(map, { op: 'delete', id: 'b' }, ctx);
  assert.deepEqual([map.length, ends('a').length, stage.exits.length], [3, 0, 0], 'the ways into a deleted scene go with it');
  applyMapOp(map, { op: 'delete', id: 'b2' }, ctx);
  assert.equal(ctx.camp.start, '', 'and the start, if it was');
  /* variations of a scene */
  applyMapOp(map, { op: 'variant', id: 'a', variant: { id: 'v1', name: 'After the fire', at: 5, scene: scene({ backdrop: 'b:ruins' }) } }, ctx);
  assert.deepEqual(
    [map[0].variants[0].name, map[0].variants[0].scene.backdrop, map[0].variants[0].scene.sceneId],
    ['After the fire', 'b:ruins', 'a'],
  );
  for (let i = 0; i < 9; i++) applyMapOp(map, { op: 'variant', id: 'a', variant: { id: 'w' + i, scene: scene() } }, ctx);
  assert.equal(map[0].variants.length, 8, 'a scene keeps 8 variations');
  applyMapOp(map, { op: 'variantDrop', id: 'a', variantId: 'w8' }, ctx);
  assert.equal(map[0].variants.length, 7);
  /* scenes with the ways among them: as many as fit; ways to scenes left out go */
  const place = [doc('p1', 0.1), doc('p2', 0.3), doc('p3', 0.5)];
  place[0].scene.exits = [
    { id: 'x', to: 'p2', pair: 'y', label: 'P2', x: 0.9, y: 0.6 },
    { id: 'x3', to: 'p3', pair: 'z', label: 'P3', x: 0.1, y: 0.6 },
    { id: 'out', to: 'elsewhere', label: 'Gone', x: 0.5, y: 0.9 },
  ];
  place[1].scene.exits = [{ id: 'y', to: 'p1', pair: 'x', label: 'P1', x: 0.1, y: 0.6 }];
  place[2].scene.exits = [{ id: 'z', to: 'p1', pair: 'x3', label: 'P1', x: 0.9, y: 0.6 }];
  const big = Array.from({ length: 35 }, (_, i) => doc('m' + i, 0.5));
  map.push(...big); // 37 scenes: room for three more
  applyMapOp(map, { op: 'addScenes', scenes: [place[0], place[1], doc('m0', 0.2), place[2]].slice(0, 2) }, ctx);
  const p1 = map.find((d) => d.id === 'p1');
  assert.deepEqual(
    p1.scene.exits.map((x) => [x.id, x.to, x.pair]),
    [['x', 'p2', 'y']],
    'the ways among them stay, paired; the rest go',
  );
  assert.throws(() => applyMapOp(map, { op: 'addScenes', scenes: [doc('m0', 0.1)] }, ctx), /already/, 'ids come new');
  applyMapOp(map, { op: 'addScenes', scenes: [doc('q1', 0.1), doc('q2', 0.1)] }, ctx);
  assert.equal(map.length, 40, 'only what fits on the map');
  assert.throws(() => applyMapOp(map, { op: 'add', doc: { id: 'one-more', scene: scene() } }, ctx), /holds 40 scenes/);
  /* refusals say why */
  map.splice(3); // A, Cellar, and P1, P2
  assert.throws(() => applyMapOp(map, { op: 'connect', a: 'a', b: 'gone', ends: {} }, ctx), /not on the map/);
  assert.throws(() => applyMapOp(map, { op: 'connect', a: 'a', b: 'c', ends: {} }, ctx), /incomplete/, 'a new end needs its id');
  assert.throws(() => applyMapOp(map, { op: 'twirl' }, ctx), /no change of the map/);
  map[1].scene.exits = Array.from({ length: 12 }, (_, i) => ({ id: 'k' + i, to: '', label: 'Exit', x: 0.5, y: 0.5 }));
  assert.throws(
    () => applyMapOp(map, { op: 'connect', a: 'a', b: 'c', ends: { a: { id: 'q' }, b: { id: 'r' } } }, ctx),
    /no room for another way out/,
  );
  assert.equal(ends('a').length, 0, 'and nothing is half done');
}
/* ---------- bug T1: two ways on one side of a scene never share a spot (the sign on top would hide the other) ---------- */
{
  const doc = (id, name, mx, my) => ({ id, name, mx, my, scene: scene({ sceneId: id }), variants: [] });
  const map = [doc('hall', 'Hall', 0.5, 0.5), doc('cellar', 'Cellar', 0.75, 0.5), doc('camp', 'Camp', 0.3, 0.6), doc('mine', 'Mine', 0.1, 0.55)];
  const signs = (id) => map.find((d) => d.id === id).scene.exits;
  const apart = (xs, what) =>
    xs.forEach((a, i) =>
      xs
        .slice(i + 1)
        .forEach((b) => assert(Math.abs(a.x - b.x) > 0.1 || Math.abs(a.y - b.y) > 0.08, `${what}: “${a.label}” and “${b.label}” share a spot`)),
    );
  applyMapOp(map, { op: 'connect', a: 'hall', b: 'cellar', ends: { a: { id: 'hc' }, b: { id: 'ch' } } });
  applyMapOp(map, { op: 'connect', a: 'cellar', b: 'camp', ends: { a: { id: 'ck' }, b: { id: 'kc' } } });
  applyMapOp(map, { op: 'link', from: 'mine', exit: { id: 'm1', label: 'Down' }, to: 'cellar', back: 'both', far: 'cm' });
  assert.deepEqual(
    signs('cellar').map((x) => x.x),
    [0.06, 0.06, 0.06],
    'all three ways of the Cellar face the scenes to its left on the map',
  );
  apart(signs('cellar'), 'the Cellar');
  /* the browser works out the ends before it sends the change (build/map.js): the same spots as the server's */
  const twin = [doc('a', 'A', 0.2, 0.5), doc('b', 'B', 0.8, 0.5), doc('c', 'C', 0.8, 0.6)];
  const spots = endsFacing(twin[0], twin[1]);
  applyMapOp(twin, { op: 'connect', a: 'a', b: 'b', ends: { a: { id: 'ab', ...spots.a }, b: { id: 'ba', ...spots.b } } });
  const next = endsFacing(twin[0], twin[2]);
  assert(next.a.x === 0.94 && next.a.y !== spots.a.y, 'the next end on that side goes higher or lower');
  /* stories made before: two signs on one spot are spread when the scene is cleaned or brought up to date */
  const old = () => [
    { id: 'w1', to: 'hall', label: 'Hall', x: 0.06, y: 0.6 },
    { id: 'w2', to: 'camp', label: 'Camp', x: 0.06, y: 0.6 },
    { id: 'w3', to: '', label: 'Painted door', x: 0.4, y: 0.5 },
  ];
  for (const [how, out] of [
    ['cleaned', scene({ exits: old() }).exits],
    ['brought up to date', migrate({ ...newScene(), exits: old() }).exits],
    ['on the map', cleanMapScenes([{ id: 'x', name: 'X', scene: { ...newScene(), exits: old() } }])[0].scene.exits],
  ]) {
    apart(out, how);
    assert.deepEqual([out[0].x, out[0].y, out[2].x, out[2].y], [0.06, 0.6, 0.4, 0.5], `${how}: only the sign under the other moves`);
    assert.equal(out[1].x, 0.06, `${how}: by the same wall`);
  }
  const again = scene({ exits: scene({ exits: old() }).exits }).exits;
  assert.deepEqual(again, scene({ exits: old() }).exits, 'spreading twice changes nothing more');
}

/* ---------- the stage goes to another scene: the place comes whole; who goes along with the hero ---------- */
{
  const here = scene({
    backdrop: 'b:hall',
    start: { x: 0.33, y: 0.81 },
    dark: 2,
    sceneId: 'a',
    exits: [{ id: 'e', to: 'b', label: 'B', x: 0.9, y: 0.6 }],
  });
  putPlace(here, scene({ backdrop: 'b:cellar', sceneId: 'b' }));
  assert.deepEqual(
    [here.backdrop, here.start, here.dark, here.sceneId, here.exits],
    ['b:cellar', null, 0, 'b', []],
    'nothing of the place left behind',
  );
  const sc = scene({
    entities: [
      newEntity('p:hero', { id: 'hero' }),
      newEntity('p:sword', { id: 'sword', tie: { to: 'hero', dx: 0, dy: 0 } }),
      newEntity('p:dog', { id: 'dog', follow: true }),
      newEntity('p:collar', { id: 'collar', tie: { to: 'dog', dx: 0, dy: 0 } }),
      newEntity('p:table', { id: 'table' }),
    ],
  });
  assert.deepEqual(
    travellers(sc).map((e) => e.id),
    ['sword', 'dog', 'collar'],
  );
  assert.deepEqual(
    travellers(sc, false).map((e) => e.id),
    ['sword'],
    'without the followers: only what the hero carries',
  );
  /* "changes kept": the scene left is kept without whoever went along */
  const map = [{ id: 'a', name: 'A', mx: 0.5, my: 0.5, scene: scene({ sceneId: 'a' }), variants: [] }];
  applyMapOp(map, { op: 'stageInto', id: 'a', scene: sc, without: travellers(sc).map((e) => e.id) });
  assert.deepEqual(
    map[0].scene.entities.map((e) => e.id),
    ['hero', 'table'],
  );
}

/* ---------- a stage from before: a way that was only on the stage goes on the map, so it is not lost ---------- */
{
  const map = [
    { id: 'a', name: 'A', mx: 0.2, my: 0.5, scene: scene({ sceneId: 'a' }), variants: [] },
    {
      id: 'b',
      name: 'B',
      mx: 0.8,
      my: 0.5,
      scene: scene({ sceneId: 'b', exits: [{ id: 'ba', to: 'a', label: 'A', x: 0.1, y: 0.6 }] }),
      variants: [],
    },
  ];
  const stage = scene({
    sceneId: 'a',
    exits: [
      { id: 'ab', to: 'b', label: 'To B', x: 0.9, y: 0.6 },
      { id: 'sign', to: '', label: 'A sign', x: 0.5, y: 0.6 },
    ],
  });
  adoptWays(map, stage);
  assert.deepEqual(
    map[0].scene.exits.map((x) => [x.id, x.to, x.pair, x.label]),
    [['ab', 'b', 'ba', 'To B']],
    'the way is on the map now, paired with the way back',
  );
  adoptWays(map, stage);
  assert.equal(map[0].scene.exits.length, 1, 'once');
  assert.deepEqual(
    reconcileExits(stage.exits, map[0].scene.exits).map((x) => x.id),
    ['ab', 'sign'],
    'and the next time the stage is written into its scene, nothing is lost',
  );
}

/* ---- "Tell Claude": the hero is handed no more than the Director lets them carry ---- */
{
  const { applyOps } = await import('../server/director-ai.js');
  const thing = (id) => ({ id, asset: 'p:key-skeleton', x: 0.5, y: 0.5 });
  const scene = () => ({
    heroId: 'h',
    entities: [{ id: 'h', asset: 'p:hero', x: 0.2, y: 0.8 }, thing('a'), thing('b'), thing('c')],
    tracks: [],
    sheet: { inv: [] },
  });
  const give = ['a', 'b', 'c'].map((id) => ({ op: 'give', id })),
    rules = { modules: { inventory: true } };
  assert.equal(applyOps(scene(), give, rules).sheet.inv.length, 3, 'as many as there is room for');
  const two = applyOps(scene(), give, rules, { maxInv: 2 });
  assert.equal(two.sheet.inv.length, 2, 'the Director’s limit holds');
  assert.deepEqual(
    two.entities.map((e) => e.id),
    ['h', 'c'],
    'what does not fit stays on the stage',
  );
}

console.log('CAMPAIGN OK');
