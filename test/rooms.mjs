/* Rooms in one click and the ready-made places: every sprite they name exists, every room is a valid level, every prop stands on floor. */
import assert from 'node:assert';
import fs from 'node:fs';
import { ROOM_THEMES, ROOM_SHAPES, buildRoom, roomScene, roomArea } from '../public/shared/rooms.js';
import { newScene, walkable, LEVEL_W, LEVEL_H } from '../public/shared/scene-model.js';
import { SCENARIOS } from '../public/build/scenarios.js';
import { MOODS } from '../public/shared/sounds.js';
import { ENVIRONMENTS } from '../public/shared/environments.js';
import { seeded } from './seeded.js';

const sprite = (s) => assert(fs.existsSync(`public/px/${s}.png`), 'sprite ' + s);
for (const t of ROOM_THEMES) {
  for (const s of [t.top, t.wall, t.floor, ...t.deco, ...t.more, ...(t.low ? [t.low] : [])]) sprite(s);
  assert(
    MOODS.some((m) => m.id === t.mood),
    'music ' + t.mood,
  );
  for (const sh of ROOM_SHAPES) {
    const level = buildRoom(t.id, sh.id);
    assert.match(level.cells, /^[0-9a-z]{192}$/);
    assert(level.pal.length <= 35);
    const sc = roomScene(newScene(), t.id, sh.id),
      hero = sc.entities[0],
      a = roomArea(sh.id);
    assert(walkable(sc, hero.x, hero.y), `${t.id}/${sh.id}: the hero starts on the floor`);
    assert(walkable(sc, a.x0, a.y0) && walkable(sc, a.x1, a.y1), 'the corners of the floor can be walked on');
    assert(!walkable(sc, 0.5, 0.02) || t.outdoor === undefined || sh.id === 'corridor', 'there is a wall at the back');
    if (t.low) {
      /* the wall's lower part runs along the floor, the plain wall above it */
      const [x0, y0] = sh.floor,
        at = (x, y) => level.pal[parseInt(level.cells[y * LEVEL_W + x], 36) - 1].a;
      assert.equal(at(x0, y0 - 1), 'p:' + t.low, `${t.id}/${sh.id}: lower wall along the floor`);
      assert.equal(at(x0, y0 - 2), 'p:' + t.wall, `${t.id}/${sh.id}: plain wall above`);
    }
  }
}
/* every setting names rooms and library categories that exist, and has things of its own */
{
  const cats = new Map(JSON.parse(fs.readFileSync('public/px/index.json', 'utf8')).categories.map((c) => [c.id, c]));
  for (const env of ENVIRONMENTS) {
    for (const r of env.rooms)
      assert(
        ROOM_THEMES.some((t) => t.id === r),
        `${env.id}: room ${r}`,
      );
    for (const c of [...env.cats, ...Object.keys(env.pick || {}), ...Object.keys(env.beings || {})]) assert(cats.has(c), `${env.id}: category ${c}`);
    assert(env.cats.reduce((n, c) => n + cats.get(c).items.length, 0) >= 10, `${env.id} has things`);
  }
  /* large things: a car is three tiles wide, and has its other pictures like everything else */
  const large = [...cats.values()].flatMap((c) => c.items).filter((i) => i.w >= 44 && /\blarge\b/.test(i.name));
  assert(large.length >= 30, `large things: ${large.length}`);
  for (const i of large.slice(0, 40)) assert(i.v && i.v.side && fs.existsSync(`public/px/${i.slug}.side.png`), `${i.slug} seen from the other side`);
}
for (const sc of SCENARIOS) {
  const keys = new Set(sc.rooms.map((r) => r[0]));
  assert.equal(keys.size, sc.rooms.length);
  for (const [, name, theme, shape, at, props] of sc.rooms) {
    assert(name && ROOM_THEMES.some((t) => t.id === theme) && at.length === 2);
    const f = ROOM_SHAPES.find((s) => s.id === shape).floor;
    for (const [slug, cx, cy, title, verbs] of props) {
      sprite(slug);
      assert(cx >= f[0] && cx <= f[2] && cy >= f[1] && cy <= f[3], `${sc.id}: ${slug} stands on the floor`);
      assert(title && verbs.length && cx < LEVEL_W && cy < LEVEL_H);
    }
  }
  for (const [a, b] of sc.links) assert(keys.has(a) && keys.has(b));
}
/* paper-doll parts: the first 500 and the themed ones after them, every one a file; ids never change */
const dolls = JSON.parse(fs.readFileSync('public/doll/index.json', 'utf8'));
const parts = [...dolls.heads, ...dolls.torsos, ...dolls.arms, ...dolls.legs];
assert(parts.length >= 514);
assert.equal(new Set(parts.map((x) => x.id)).size, parts.length);
assert.equal(parts.filter((x) => !x.theme).length, 500, 'the first 500 parts are as they were');
assert.deepEqual(
  [dolls.heads[0].name, dolls.torsos[129].id, dolls.arms[89].id, dolls.legs[89].id],
  ['bald red hair pale calm', 't130', 'a090', 'l090'],
);
for (const skin of ['pale', 'fair', 'tan', 'brown', 'ashen', 'rotten', 'drowned']) {
  assert(
    dolls.torsos.some((x) => x.name === `bare skin chest naked body ${skin}`),
    'a bare chest in ' + skin,
  );
  assert(
    dolls.legs.some((x) => x.name === `bare skin legs white shorts tiny underwear ${skin}`),
    'white shorts in ' + skin,
  );
}
for (const x of parts) assert(!x.theme || x.theme === 'basic' || ENVIRONMENTS.some((e) => e.id === x.theme), `${x.id}: theme ${x.theme}`);
/* every setting can dress a whole person of its own */
for (const env of ENVIRONMENTS.filter((e) => !e.plain))
  for (const k of ['heads', 'torsos', 'arms', 'legs']) assert(dolls[k].filter((x) => x.theme === env.id).length >= 4, `${env.id} has ${k}`);
assert(parts.length >= 1500, 'a thousand new parts');
for (const hd of dolls.heads) assert(fs.existsSync(`public/doll/f-${hd.id}.png`), 'feelings for ' + hd.id);
for (const part of parts) assert(fs.existsSync(`public/doll/${part.id}.png`) && part.name, part.id);
for (const m of MOODS) if (m.seq) assert(m.seq.some((n) => n != null) && m.seq.length % 16 === 0, m.id);
/* battle rules: the difficulty decides every number; a round is the hero's move and then each enemy's */
{
  const { fightRound, fightTime, cleanBattle, planBattle, heroHealth, BATTLE_LEVELS } = await import('../public/shared/battle.js');
  const { newScene, newEntity } = await import('../public/shared/scene-model.js');
  const who = { heroHp: 10, weapon: true, foes: 2 };
  const plans = BATTLE_LEVELS.map((l) => planBattle(l[0], who));
  for (let i = 1; i < plans.length; i++) {
    assert(plans[i].damage >= plans[i - 1].damage, 'each level costs the hero at least as much as the one before');
    assert(plans[i].flee < plans[i - 1].flee && plans[i].hit <= plans[i - 1].hit, 'and escaping and hitting get harder');
  }
  assert(plans[0].damage < 4 && plans[5].damage > 12, `very easy barely hurts, basically impossible kills: ${plans.map((x) => x.damage)}`);
  const sc = newScene(),
    plan = planBattle('medium', { heroHp: 10, weapon: true, foes: 1 });
  sc.entities.push(
    newEntity('p:ghoul', { id: 'g', hp: plan.foeHp, maxHp: plan.foeHp }),
    newEntity('p:dagger-ritual', { id: 'w', tie: { to: 'hero', dx: 0, dy: 0, front: true } }),
  );
  sc.sheet.inv.push({ id: 'i1', asset: 'p:potion-poison', name: 'Healing potion' });
  sc.battle = cleanBattle({ ...plan, round: 1 });
  assert.equal(cleanBattle({ round: 1 }), null, 'a battle without a level is no battle');
  const names = { player: 'Hero', director: 'D' },
    label = () => 'ghoul';
  let r = fightRound(sc, { move: 'attack', id: 'g' }, names, label, () => 0.5);
  assert.equal(sc.entities.find((e) => e.id === 'g').hp, plan.foeHp - (2 + 2 + 1), 'strength, the tied weapon and the roll');
  /* a round is told as events in the order they happen: the hero's blow, then the enemy's answer */
  assert.deepEqual(
    r.events.map((e) => [e.t, e.who, e.target]),
    [
      ['attack', 'hero', 'g'],
      ['attack', 'g', 'hero'],
    ],
  );
  assert.deepEqual(
    [r.events[0].hit, r.events[0].dmg, r.events[0].hp, r.events[0].weapon],
    [true, 5, plan.foeHp - 5, 'w'],
    'a blow carries what it did',
  );
  assert.equal(r.events[1].hp, heroHealth(sc).get(), 'and how much health is left after it');
  assert.equal(r.over, '');
  assert(heroHealth(sc).get() < 10 && sc.battle.round === 2, 'the ghoul struck back');
  assert(fightTime(r.events) > 2000, 'the round takes its time on the stage');
  assert(fightTime(r.events, true) > fightTime(r.events) + 500, 'Dramatic Battle Effects take longer to watch');
  assert.equal(cleanBattle({ ...sc.battle, dramatic: true }).dramatic, true, 'and the battle keeps the switch');
  assert.equal(cleanBattle({ ...sc.battle, dramatic: false }).dramatic, undefined);
  r = fightRound(sc, { move: 'item', item: 'i1' }, names, label, () => 0.5);
  assert.equal(sc.sheet.inv.length, 0, 'the potion is used up');
  assert.equal(r.events[0].t, 'heal');
  /* the Director decides what an enemy does next: on guard, a blow does half; then it runs */
  sc.battle.plan = { g: 'guard' };
  r = fightRound(sc, { move: 'defend' }, names, label, () => 0.5);
  assert.deepEqual(
    r.events.map((e) => e.t),
    ['defend', 'defend'],
  );
  assert.deepEqual(sc.battle.plan, {}, 'a plan is for one round');
  const hpBefore = sc.entities.find((e) => e.id === 'g').hp;
  sc.battle.plan = { g: 'wait' };
  r = fightRound(sc, { move: 'attack', id: 'g' }, names, label, () => 0.5);
  assert.equal(hpBefore - sc.entities.find((e) => e.id === 'g').hp, 3, 'a guarded blow is halved (5 -> 3)');
  assert.equal(r.events[1].t, 'wait');
  /* the last blow: the enemy goes down, then the fight ends — in that order */
  sc.entities.find((e) => e.id === 'g').hp = 1;
  r = fightRound(sc, { move: 'attack', id: 'g' }, names, label, () => 0.5);
  assert.equal(r.over, 'won');
  assert.deepEqual(
    r.events.map((e) => e.t),
    ['attack', 'down', 'end'],
  );
  assert.equal(r.events[2].result, 'won');
  assert(!sc.entities.some((e) => e.id === 'g'), 'the beaten are gone from the stage');
  sc.entities.push(newEntity('p:ghoul', { id: 'g2', hp: 5, maxHp: 5 }));
  sc.battle.flee = 100;
  r = fightRound(sc, { move: 'escape' }, names, label, () => 0.5);
  assert.equal(r.over, 'fled');
  assert.deepEqual(
    r.events.map((e) => e.t),
    ['escape', 'end'],
  );
  sc.battle.flee = 0;
  sc.battle.plan = { g2: 'flee' };
  r = fightRound(sc, { move: 'defend' }, names, label, () => 0.5);
  assert.deepEqual([r.over, r.events.map((e) => e.t).join()], ['won', 'defend,leave,end'], 'an enemy that runs is out of the fight');
  /* how healthy the hero is can be read without changing anything; a fight gives the hero a health bar */
  const calm = newScene(),
    me = calm.entities[0];
  assert.deepEqual([heroHealth(calm).get(), heroHealth(calm).max, me.hp, me.maxHp], [10, 10, null, null]);
  calm.entities.push(newEntity('p:ghoul', { id: 'g', hp: 50, maxHp: 50 }));
  calm.battle = cleanBattle({ ...planBattle('medium', { heroHp: 10, foes: 1 }), round: 1, wards: { g: true, gone: true } });
  fightRound(calm, { move: 'defend' }, names, label, () => 0.5);
  assert.deepEqual([me.hp != null, me.maxHp], [true, 10]);
  assert.deepEqual(Object.keys(calm.battle.wards), [], 'nobody guards who is gone, and a guard lasts until the enemy acts again');
}
/* stats in battle: Speed decides who goes first, Strength hits harder, Physique takes some of it, a weapon's own numbers */
{
  const { fightRound, cleanBattle, planBattle, eventTime } = await import('../public/shared/battle.js');
  const { newScene, newEntity } = await import('../public/shared/scene-model.js');
  const { mod, cleanAttrs, cleanWeapon, rollText } = await import('../public/shared/stats.js');
  assert.deepEqual([mod(1), mod(10), mod(11), mod(14), mod(18)], [-5, 0, 0, 2, 4]);
  assert.deepEqual(cleanAttrs({ str: 40, phy: -3, spd: 'x' }), { str: 18, phy: 1, spd: 10, int: 10, cha: 10, luk: 10 }, 'stats are 1 to 18');
  assert.equal(rollText({ value: 12, stat: 'str', mod: 2, total: 14 }), '12 + 2 Strength = 14');
  const names = { player: 'Hero', director: 'D' },
    label = () => 'imp';
  const fresh = (foeStats) => {
    const sc = newScene(),
      plan = planBattle('medium', { heroHp: 10, weapon: false, foes: 1 });
    sc.entities.push(newEntity('p:ghoul', { id: 'f', hp: 50, maxHp: 50, stats: foeStats }));
    sc.battle = cleanBattle({ ...plan, round: 1, hit: 100 });
    return sc;
  };
  let sc = fresh({ spd: 15 });
  let r = fightRound(sc, { move: 'attack', id: 'f' }, names, label, () => 0.5);
  assert.deepEqual(
    r.events.map((e) => e.who),
    ['f', sc.heroId],
    'the faster enemy strikes before the hero',
  );
  sc = fresh({ spd: 15 });
  sc.sheet.attrs.spd = 16;
  r = fightRound(sc, { move: 'attack', id: 'f' }, names, label, () => 0.5);
  assert.equal(r.events[0].who, sc.heroId, 'unless the hero is faster still');
  const blow = (attrs, foe, weapon) => {
    const s2 = fresh(foe);
    Object.assign(s2.sheet.attrs, attrs);
    if (weapon)
      s2.entities.push(newEntity('p:dagger-ritual', { id: 'w', tie: { to: s2.heroId, dx: 0, dy: 0, front: true }, weapon: cleanWeapon(weapon) }));
    return fightRound(s2, { move: 'attack', id: 'f' }, names, label, () => 0.5).events.find((e) => e.who === s2.heroId).dmg;
  };
  const base = blow({}, {});
  assert.equal(blow({ str: 16 }, {}) - base, 3, 'Strength 16 adds three');
  assert.equal(base - blow({}, { phy: 14 }), 2, 'a tough enemy (Physique 14) takes two off');
  assert.equal(blow({}, {}, { dmg: 6, speed: 0, hit: 0 }) - base, 6, 'a weapon adds its own damage');
  /* Dramatic Battle Effects: Luck decides criticals (1% at 1 … 25% at 18), and a critical does 2.5 times the damage */
  const { critChance, weaponKind, guessKind, WEAPON_KINDS } = await import('../public/shared/stats.js');
  assert.deepEqual([critChance(1), critChance(18), Math.round(critChance(10) * 10) / 10], [1, 25, 13.7]);
  const throws =
    (...xs) =>
    () =>
      xs.length ? xs.shift() : 0.5; // the dice, one after the other
  const dramatic = (luk, dice) => {
    const s2 = fresh({});
    s2.battle.dramatic = true;
    s2.sheet.attrs.luk = luk;
    return fightRound(s2, { move: 'attack', id: 'f' }, names, label, dice).events.find((e) => e.who === s2.heroId);
  };
  // the dice: the swing (0.5: it lands), the critical (0.1 is 10 in 100), the damage (0.5)
  const lucky = dramatic(18, throws(0.5, 0.1, 0.5)),
    unlucky = dramatic(1, throws(0.5, 0.1, 0.5));
  assert.equal(lucky.crit, true, 'Luck 18: a 10 in 100 is a critical (under 25)');
  assert.equal(unlucky.crit, false, 'Luck 1: it is not (over 1)');
  assert.equal(lucky.dmg, Math.round(unlucky.dmg * 2.5), 'a critical does 2.5 times the damage: ' + [lucky.dmg, unlucky.dmg]);
  assert.equal(dramatic(18, throws(0.5, 0.3, 0.5)).crit, false, '30 in 100 is over 25 even at Luck 18');
  let crits = 0;
  const dice = seeded(18); // the same throws every run: this count never changes by chance
  for (let i = 0; i < 4000; i++) if (dramatic(18, dice).crit) crits++;
  // (a blow lands 99 times in 100 here, and a quarter of those are criticals: about 990 of 4000)
  assert(crits > 4000 * 0.99 * 0.25 - 60 && crits < 4000 * 0.99 * 0.25 + 60, `about a quarter of the blows that land: ${crits}/4000`);
  /* how the hero strikes: the kind of weapon in hand */
  assert.equal(dramatic(10, dice).style, 'fist', 'with bare hands: punches');
  assert.deepEqual(
    ['p:sword', 'p:battle-axe', 'p:spear', 'p:dagger-ritual', 'p:crossbow', 'p:staff-blue', 'p:bowl'].map((a) => guessKind({ asset: a })),
    ['blade', 'heavy', 'pole', 'dagger', 'ranged', 'magic', 'blade'],
  );
  assert.equal(weaponKind({ asset: 'p:sword', weapon: { kind: 'magic' } }), 'magic', 'the Director’s choice beats the look');
  assert.equal(cleanWeapon({ dmg: 3, kind: 'pole' }).kind, 'pole');
  assert.equal(cleanWeapon({ dmg: 3, kind: 'laser' }).kind, undefined);
  assert.equal(WEAPON_KINDS.length, 7);
  {
    const s2 = fresh({});
    s2.battle.dramatic = true;
    s2.entities.push(
      newEntity('p:spear', { id: 'w', tie: { to: s2.heroId, dx: 0, dy: 0, front: true, hand: 'r' }, weapon: cleanWeapon({ dmg: 1 }) }),
    );
    const ev = fightRound(s2, { move: 'attack', id: 'f' }, names, label, () => 0.5).events.find((e) => e.who === s2.heroId);
    assert.equal(ev.style, 'pole', 'a spear thrusts');
    assert(eventTime(ev, true) > eventTime(ev, false) + 700, 'and a dramatic strike takes its time');
  }
}
/* in a fight a thing is called one way — on its bar, in every list and in the lines — and look-alikes are numbered */
{
  const { fightRound, cleanBattle, planBattle } = await import('../public/shared/battle.js');
  const { newScene, newEntity } = await import('../public/shared/scene-model.js');
  const { numberAlike, fightLabel, fightLine } = await import('../public/shared/names.js');
  const { kindIn, thingName } = await import('../server/sprites.js');
  const room = {
      assets: [
        { id: 'a1', name: 'Gerald' },
        { id: 'a2', name: 'My object' },
      ],
    },
    kind = kindIn(room),
    sc = newScene();
  sc.entities.push(
    newEntity('p:ghoul', { id: 'g1', x: 0.8, hp: 1, maxHp: 1 }),
    newEntity('p:ghoul', { id: 'g2', x: 0.4, hp: 9, maxHp: 9 }),
    newEntity('p:ghoul', { id: 'g3', x: 0.6, hp: 9, maxHp: 9 }),
    newEntity('p:ghoul', { id: 'gh', x: 0.1, hidden: true }),
    newEntity('p:ghoul', { id: 'gn', x: 0.2, name: 'Old Tom' }),
    newEntity('c:a1', { id: 'd1', x: 0.3 }),
    newEntity('c:a2', { id: 'd2', x: 0.35 }),
  );
  let nth = numberAlike(sc, kind);
  assert.deepEqual(nth, { g2: 'Ghoul 1', g3: 'Ghoul 2', g1: 'Ghoul 3' }, 'look-alikes from left to right; the invisible and the named not counted');
  const one = (id) => sc.entities.find((e) => e.id === id),
    ids = ['g2', 'gn', 'd1', 'd2', 'gh'];
  assert.deepEqual(
    ids.map((id) => fightLabel(one(id), kind, nth)),
    ['Ghoul 1', 'Old Tom', 'Gerald', 'Object', 'Ghoul'],
    'on a bar and in a list',
  );
  assert.deepEqual(
    ids.map((id) => fightLine(one(id), kind, nth)),
    ['Ghoul 1', 'Old Tom', 'Gerald', 'the object', 'the ghoul'],
    'in a line: a name stays as written, a drawing goes by the name it was given',
  );
  assert.deepEqual([thingName(one('d1'), room), thingName(one('d2'), room)], ['Gerald', 'the object'], 'not "the gerald", not "the my object"');
  /* a round: its lines call them as the bars do; the beaten one is gone, the others keep their numbers */
  sc.battle = cleanBattle({ ...planBattle('veryeasy', { heroHp: 10, weapon: false, foes: 3 }), round: 1, nth });
  const r = fightRound(
    sc,
    { move: 'attack', id: 'g1' },
    { player: 'Hero' },
    (e) => fightLine(e, kind, nth),
    () => 0.5,
  );
  assert.match(r.lines[0], /^Hero hits Ghoul 3/);
  assert.equal(r.lines[1], 'Ghoul 3 is beaten');
  assert(
    r.lines.slice(2).every((l) => /^Ghoul [12] /.test(l)),
    'the others answer by their numbers: ' + r.lines.join(' / '),
  );
  assert.deepEqual(cleanBattle(sc.battle).nth, nth, 'the battle keeps its numbers');
  sc.entities.push(newEntity('p:ghoul', { id: 'g4', x: 0.05 }), newEntity('p:bat', { id: 'b1', x: 0.5 }));
  nth = numberAlike(sc, kind, sc.battle.nth);
  assert.deepEqual(
    [nth.g2, nth.g3, nth.g4, nth.b1],
    ['Ghoul 1', 'Ghoul 2', 'Ghoul 4', undefined],
    'one beaten: the others keep theirs, a newcomer gets the next; a thing alone of its kind has none',
  );
}
/* every hand-drawn view named in the index is a file */
{
  const fs = await import('node:fs');
  const ix = JSON.parse(fs.readFileSync(new URL('../public/px/index.json', import.meta.url), 'utf8'));
  const file = { side: '.side', used: '.used', sideUsed: '.side.used', down: '.down', back: '.back', backUsed: '.back.used' };
  let n = 0;
  for (const c of ix.categories)
    for (const i of c.items)
      for (const k of Object.keys(i.v || {})) {
        assert(fs.existsSync(new URL(`../public/px/${i.slug}${file[k]}.png`, import.meta.url)), `${i.slug} ${k}`);
        n++;
      }
  assert(n > 1000, 'the views are built');
  /* and so is every back the index promises (b, bu): what has none is shown mirrored */
  let backs = 0;
  for (const c of ix.categories)
    for (const i of c.items)
      for (const [flag, ext] of [
        ['b', '.back'],
        ['bu', '.back.used'],
      ])
        if (i[flag]) {
          assert(fs.existsSync(new URL(`../public/px/${i.slug}${ext}.png`, import.meta.url)), `${i.slug} ${ext}`);
          backs++;
        }
  assert(backs > 1000, 'the backs are built');
  /* a thing drawn finer than the stage is shown with even pixels (one to a doll pixel); its fine pictures are kept in
   * px/hq/, every one of them, as large on the stage */
  const { readPng } = (await import('../tools/big/kit.js')).default;
  let fine = 0;
  for (const c of ix.categories)
    for (const i of c.items) {
      assert(!i.res, `${i.slug}: no picture of the library is finer than the stage (its fine pictures are in px/hq/)`);
      if (!i.hq) continue;
      const views = { '': [i.w, i.h], ...Object.fromEntries(Object.entries(i.v || {}).map(([k, v]) => [k, v])) };
      if (i.b && !views.back) views.back = [i.w, i.h];
      if (i.bu && !views.backUsed) views.backUsed = views.used;
      for (const [k, [w, h]] of Object.entries(views)) {
        const ext = k ? file[k] : '',
          even = readPng(fs.readFileSync(new URL(`../public/px/${i.slug}${ext}.png`, import.meta.url))),
          hq = readPng(fs.readFileSync(new URL(`../public/px/hq/${i.slug}${ext}.png`, import.meta.url)));
        assert(even.w === w && even.h === h, `${i.slug}${ext}: even pixels, ${w} x ${h}`);
        assert(hq.w === w * i.hq && hq.h === h * i.hq, `${i.slug}${ext}: its fine picture, ${i.hq} times as fine`);
        fine++;
      }
    }
  assert(fine > 10000, `the fine pictures are kept: ${fine}`);
  /* one look: the sharp pack has the house outline all round (the outline colour on every edge pixel of its even
   * pictures), and nothing drawn at res 4 or 8 comes out too small to read (it stands twice as large instead) */
  const K = [11, 10, 16],
    sharp = new Set(
      fs
        .readdirSync(new URL('../tools/big/sharp/', import.meta.url))
        .filter((f) => /^[a-z0-9-]+\.png$/.test(f))
        .map((f) => f.slice(0, -4)),
    );
  let outlined = 0;
  for (const c of ix.categories)
    for (const i of c.items) {
      if (!i.hq) continue;
      const { w, h, px } = readPng(fs.readFileSync(new URL(`../public/px/${i.slug}.png`, import.meta.url))),
        at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : px[y * w + x]);
      let edge = 0,
        dark = 0,
        x0 = w,
        x1 = -1,
        y0 = h,
        y1 = -1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const q = at(x, y);
          if (!q) continue;
          [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
          if (at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)) continue;
          edge++;
          if (q[0] === K[0] && q[1] === K[1] && q[2] === K[2]) dark++;
        }
      if (sharp.has(i.slug)) {
        assert(dark === edge, `${i.slug}: the outline all round (${dark} of ${edge} edge pixels)`);
        outlined++;
      }
      if (i.hq !== 3) assert(Math.max(x1 - x0 + 1, y1 - y0 + 1) >= 8, `${i.slug}: large enough to read`);
    }
  assert(outlined > 700, `the sharp pack is outlined: ${outlined}`);
  const dolls = JSON.parse(fs.readFileSync(new URL('../public/doll/index.json', import.meta.url), 'utf8'));
  for (const part of [...dolls.heads, ...dolls.torsos])
    if (part.b) assert(fs.existsSync(new URL(`../public/doll/b-${part.id}.png`, import.meta.url)), `the back of ${part.id}`);
  assert(dolls.heads.filter((h) => h.b).length > 500, 'the heads have backs');
}
/* things taken out of the library (tools/big/retired.json): a colour copy is marked gone, still has its picture for
 * the old stories that show it, and the thing that stays in its place is offered; a wrong side picture is not made */
{
  const fs = await import('node:fs');
  const ix = JSON.parse(fs.readFileSync(new URL('../public/px/index.json', import.meta.url), 'utf8'));
  const R = JSON.parse(fs.readFileSync(new URL('../tools/big/retired.json', import.meta.url), 'utf8'));
  const item = new Map(ix.categories.flatMap((c) => c.items.map((i) => [i.slug, { ...i, group: c.group, legacy: c.legacy }])));
  let gone = 0;
  for (const [slug, i] of item) {
    if (!i.gone) continue;
    gone++;
    assert(fs.existsSync(new URL(`../public/px/${slug}.png`, import.meta.url)), `${slug} is still drawn`);
    if (R.poor[slug]) continue; // too poor a picture to offer: nothing takes its place
    const keep = item.get(R.copies[slug]);
    assert(keep && !keep.gone && !keep.legacy && keep.group === i.group, `${slug} gives way to a thing that is offered`);
  }
  assert.strictEqual(gone, Object.keys(R.copies).length + Object.keys(R.poor).length, 'every thing in the list is marked');
  assert(gone > 800, 'the colour copies of the haunted settings are out');
  for (const slug of Object.keys(R.noSide)) {
    assert(!(item.get(slug).v || {}).side, `${slug}: no side picture in the index`);
    assert(!fs.existsSync(new URL(`../public/px/${slug}.side.png`, import.meta.url)), `${slug}: no side picture made`);
  }
  assert(item.get('lakecamp-striped-beach-umbrella').v.sideUsed, 'a folded umbrella is still seen folded from the side');
}
/* a library picture that was renamed: a story that still holds the old name is shown the new one, which exists */
{
  const fs = await import('node:fs');
  const { cleanEntities, cleanSheet, renamedAsset } = await import('../public/shared/scene-schema.js');
  const ix = JSON.parse(fs.readFileSync(new URL('../public/px/index.json', import.meta.url), 'utf8'));
  const slugs = new Set(ix.categories.flatMap((c) => c.items.map((i) => i.slug)));
  const old = ['p:castle-eye-tyrant', 'p:castle-gelatinous-cube', 'p:twenties-byakhee'];
  for (const a of old) {
    const now = renamedAsset(a);
    assert(now !== a && slugs.has(now.slice(2)) && !slugs.has(a.slice(2)), `${a} is ${now} now`);
    assert.strictEqual(cleanEntities([{ id: 'a', asset: a }]).entities[0].asset, now, 'on a stage');
    assert.strictEqual(cleanSheet({ inv: [{ id: 'b', asset: a, name: 'x' }] }).inv[0].asset, now, 'in a pocket');
  }
  assert.strictEqual(renamedAsset('p:hero'), 'p:hero', 'every other name stays');
}
/* the base of a thing: where it blocks, and how wide it is when turned */
{
  const { newScene, newEntity, walkable, baseOf, knowSprite, knowPictures, LEVEL_W } = await import('../public/shared/scene-model.js');
  knowSprite('p:bed-test', { w: 36, v: { side: [18, 20] } });
  const sc = newScene(),
    bed = newEntity('p:bed-test', { id: 'b', x: 0.5, y: 0.5, solid: true });
  sc.entities.push(bed);
  assert(!walkable(sc, 0.5, 0.49) && !walkable(sc, 0.57, 0.49), 'the long side blocks over its whole width');
  assert(walkable(sc, 0.5, 0.42), 'but not far behind it');
  bed.view = 'side';
  assert(walkable(sc, 0.57, 0.49), 'turned, it is narrower');
  assert(walkable(sc, 0.5, 0.4), 'and by default only half a tile deep');
  bed.base = { dy: 0, d: 2 };
  assert(!walkable(sc, 0.5, 0.4) && walkable(sc, 0.5, 0.3), 'made two tiles deep it blocks its whole length');
  bed.base = { dy: 0.1, d: 0.5 };
  assert.equal(Math.round(baseOf(bed).y * 100), 60, 'a base line of its own');
  /* the base is as long as what is drawn of the picture the stage shows, from every side */
  const px = (b) => Math.round((b.x1 - b.x0) * LEVEL_W * 16 * 100) / 100, // its length in doll pixels
    mid = (b) => Math.round(((b.x0 + b.x1) / 2 - 0.5) * LEVEL_W * 16 * 100) / 100; // where its middle is, off the thing's
  knowSprite('p:cart-test', { w: 30, m: [4, 2], v: { side: [20, 30], used: [40, 30, 0, 10], sideUsed: [24, 30, 1, 1] }, b: 1 });
  const cart = newEntity('p:cart-test', { id: 'c', x: 0.5, y: 0.5 });
  assert.equal(px(baseOf(cart)), 24, 'what is empty at its sides does not count');
  assert.equal(mid(baseOf(cart)), 1, 'and it lies under what is drawn');
  cart.flip = true;
  assert.equal(mid(baseOf(cart)), -1, 'mirrored, it lies the other way');
  cart.flip = false;
  cart.used = true;
  assert.equal(px(baseOf(cart)), 30, 'used, its used picture decides');
  cart.view = 'side';
  assert.equal(px(baseOf(cart)), 22, 'used and turned, that picture');
  cart.used = false;
  assert.equal(px(baseOf(cart)), 20, 'turned');
  cart.view = 'back';
  assert.equal(px(baseOf(cart)), 30, 'from behind, the back it has (as wide as its front)');
  cart.used = true;
  assert.equal(px(baseOf(cart)), 30, 'used, from behind: its used picture mirrored');
  assert.equal(mid(baseOf(cart)), 5, '...and mirrored (what is empty at its right is at its left)');
  knowSprite('p:crate-test', { w: 20, m: [6, 0] });
  const crate = newEntity('p:crate-test', { id: 'k', x: 0.5, y: 0.5, view: 'back' });
  assert.equal(px(baseOf(crate)), 14, 'a thing without a back of its own shows its front mirrored...');
  assert.equal(mid(baseOf(crate)), -3, '...and so does its base');
  crate.view = 'down';
  assert.equal(mid(baseOf(crate)), 3, 'fallen without a picture of that, as drawn');
  crate.scale = 2;
  assert.equal(px(baseOf(crate)), 28, 'twice as large, twice as long');
  /* a picture of the story's own: measured by the server (server/picture-box.js), drawn finer or not */
  knowPictures([
    { id: 'aaaaaaaaaaaa', kind: 'sprite', box: [40, 40, 10, 6], views: { side: 'bbbbbbbbbbbb' } },
    { id: 'bbbbbbbbbbbb', kind: 'sprite', part: true, box: [20, 40, 0, 0] },
    { id: 'cccccccccccc', kind: 'sprite', res: 2, box: [64, 64, 8, 8] },
  ]);
  const own = newEntity('c:aaaaaaaaaaaa', { id: 'o', x: 0.5, y: 0.5 });
  assert.equal(px(baseOf(own)), 24, 'a drawing of my own: as long as what is drawn of it');
  own.view = 'side';
  assert.equal(px(baseOf(own)), 20, '...from every side');
  assert.equal(px(baseOf(newEntity('c:cccccccccccc', { id: 'f', x: 0.5, y: 0.5 }))), 24, 'drawn finer: in doll pixels');
  assert.equal(px(baseOf(newEntity('c:dddddddddddd', { id: 'u', x: 0.5, y: 0.5 }))), 16, 'one not measured: a tile long');
}
/* the server measures a picture of the story's own: its size, and what is empty at its sides */
{
  const { pictureBox } = await import('../server/picture-box.js');
  const zlib = await import('node:zlib');
  const chunk = (t, d) => {
    const len = Buffer.alloc(4),
      crc = Buffer.alloc(4);
    len.writeUInt32BE(d.length);
    return Buffer.concat([len, Buffer.from(t, 'latin1'), d, crc]);
  };
  const png = (w, h, drawn) => {
    const raw = Buffer.alloc((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (drawn(x, y)) raw[y * (w * 4 + 1) + 1 + x * 4 + 3] = 255;
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0);
    ihdr.writeUInt32BE(h, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', ihdr),
      chunk('IDAT', zlib.deflateSync(raw)),
      chunk('IEND', Buffer.alloc(0)),
    ]);
  };
  assert.deepEqual(
    pictureBox(
      'image/png',
      png(20, 10, (x, y) => x >= 3 && x <= 15 && y > 4),
    ),
    [20, 10, 3, 4],
    'a drawing with room at its sides',
  );
  assert.deepEqual(
    pictureBox(
      'image/png',
      png(8, 8, () => false),
    ),
    [8, 8, 0, 0],
    'an empty one',
  );
  assert.equal(pictureBox('image/png', Buffer.from('not a picture')), null, 'something that is no picture');
}
/* solo play: the computer Director's places are rooms of the room builder (or a sky with ground under it), every
   sprite they name exists, and everything stands on the floor — what it brings in later too; it calls things by their
   names, never by their file names */
{
  const { randomPlace, botMove } = await import('../server/bots.js');
  const { loadSpriteWidths } = await import('../server/sprites.js');
  loadSpriteWidths();
  const random = Math.random;
  Math.random = seeded(3);
  try {
    const onFloor = (sc, e) => (sc.level ? walkable({ ...sc, entities: [] }, e.x, e.y) : e.y >= 0.62);
    const places = new Map();
    for (let i = 0; i < 300 && places.size < 9; i++) {
      const p = randomPlace();
      places.set(p.card, p);
    }
    assert.equal(places.size, 9, 'every place comes up');
    for (const [card, p] of places) {
      if (p.level) assert.match(p.level.cells, /^[0-9a-z]{192}$/, card);
      else assert.equal(p.backdrop, 'b:moon', `${card}: a sky of its own`);
      for (const e of p.entities) {
        sprite(e.asset.slice(2));
        assert(onFloor(p, e), `${card}: ${e.asset} stands on the floor`);
      }
    }
    const rules = { type: 'free', player: 'free', modules: { inventory: true, stats: true } },
      memory = {},
      words = [
        ['Who are you?', 'I look around'],
        ['', 'I open the box'],
        ['', 'I take it'],
        ['Hello there', ''],
        ['', 'I sleep a while'],
        ['', 'I attack'],
        ['', 'I walk away'],
      ];
    let scene = newScene();
    for (let turn = 0; turn < 60; turn += 2) {
      const hero = scene.entities.find((e) => e.id === scene.heroId);
      if (hero) [hero.say, scene.action] = words[(turn / 2) % words.length];
      scene = (await botMove({ role: 'director', scene, rules, names: {}, turn, memory, history: [] })).scene;
      for (const e of scene.entities) {
        if (e.asset.startsWith('p:')) sprite(e.asset.slice(2));
        if (e.id !== scene.heroId && !e.id.startsWith('fx-')) assert(onFloor(scene, e), `turn ${turn}: ${e.asset} stands on the floor`);
        const slug = e.asset.slice(2);
        if (slug.includes('-'))
          for (const t of [scene.narration, ...scene.choices, ...scene.entities.map((x) => x.say)])
            assert(!t.includes(slug), `turn ${turn}: "${t}" calls a thing by its file name`);
      }
    }
    /* footprints are found, but never picked up or offered to take */
    let marks = newScene();
    marks.entities.push({ id: 'obj-f', asset: 'p:footprints', x: 0.5, y: 0.85, scale: 0.7 });
    marks.action = 'I take the footprints';
    marks = (await botMove({ role: 'director', scene: marks, rules, names: {}, turn: 2, memory: { place: 'forest' }, history: [] })).scene;
    assert(
      marks.entities.some((e) => e.id === 'obj-f'),
      'the footprints stay where they are',
    );
    assert(!marks.sheet.inv.length && !marks.choices.some((c) => /footprints/.test(c)), JSON.stringify([marks.narration, marks.choices]));
  } finally {
    Math.random = random;
  }
}
/* sizes: fifty steps from a tenth to ten times, finest near the normal size; every way of resizing walks them */
{
  const { SIZES, SIZE_MIN, SIZE_MAX, sizeStep, sizeAt, sizeText } = await import('../public/shared/limits.js');
  const { cleanScene } = await import('../public/shared/scene-schema.js');
  assert(SIZES.length >= 45 && SIZES[0] === SIZE_MIN && SIZES.at(-1) === SIZE_MAX, 'the sizes run from the least to the most');
  assert(
    SIZES.every((v, i) => !i || v > SIZES[i - 1]),
    'the sizes grow',
  );
  assert(SIZES.includes(1) && sizeStep(1, 1) === 1.05 && sizeStep(1, -1) === 0.95, 'near the normal size a step is 5%');
  assert(sizeStep(SIZE_MAX, 1) === SIZE_MAX && sizeStep(SIZE_MIN, -1) === SIZE_MIN, 'no step past the ends');
  assert(sizeStep(1.07, 1) === 1.1 && sizeStep(1.07, -1) === 1.05, 'a size between two steps goes to the next one');
  assert(SIZES[sizeAt(1)] === 1 && SIZES[sizeAt(1.07)] === 1.05 && SIZES[sizeAt(99)] === SIZE_MAX, 'the slider finds the nearest step');
  assert.equal(sizeText(0.1), '10%');
  assert.equal(sizeText(2.25), '225%');
  let n = 0;
  for (let v = 1; v < SIZE_MAX; v = sizeStep(v, 1)) n++;
  assert(n >= 20, 'there are many steps up from the normal size: ' + n);
  const sc = (scale) => cleanScene({ ...newScene(), entities: [{ id: 'a', asset: 'p:fork', x: 0.5, y: 0.8, scale }] }).entities[0].scale;
  assert.deepEqual([sc(0.1), sc(10), sc(0.01), sc(50), sc('x')], [0.1, 10, 0.1, 10, 1], 'a scene keeps sizes from a tenth to ten times');
}
/* shapes of every editor that paints: an oval of any size is even and touches all four sides of its box; an edge is
   unbroken; a square and a circle keep equal sides however they are dragged; a fill stays inside what holds it */
{
  const { shapeCells, fillCells, shapePoints, lineCells } = await import('../public/shared/shapes.js');
  for (let w = 1; w <= 20; w++)
    for (let hh = 1; hh <= 20; hh++)
      for (const filled of [true, false]) {
        const cells = shapeCells('oval', 0, 0, w - 1, hh - 1, filled),
          set = new Set(cells.map(([x, y]) => x + ',' + y));
        assert(
          cells.every(([x, y]) => x >= 0 && y >= 0 && x < w && y < hh && set.has(w - 1 - x + ',' + y) && set.has(x + ',' + (hh - 1 - y))),
          `oval ${w}×${hh} is even`,
        );
        assert.equal(new Set(cells.map((c) => c[1])).size, hh, `oval ${w}×${hh} reaches top and bottom`);
        assert.equal(new Set(cells.map((c) => c[0])).size, w, `oval ${w}×${hh} reaches both sides`);
      }
  const box = (cells) => [
    Math.min(...cells.map((c) => c[0])),
    Math.min(...cells.map((c) => c[1])),
    Math.max(...cells.map((c) => c[0])),
    Math.max(...cells.map((c) => c[1])),
  ];
  assert.deepEqual(box(shapeCells('square', 9, 9, 2, 5)), [2, 2, 9, 9], 'a square takes the longer side, towards the drag');
  assert.deepEqual(box(shapeCells('circle', 0, 0, 6, 2)), [0, 0, 6, 6], 'so does a circle');
  assert.equal(shapeCells('rect', 0, 0, 5, 3).length, 16, 'the edge of a rectangle');
  assert.equal(shapeCells('rect', 0, 0, 5, 3, true).length, 24, 'filled');
  assert.equal(shapeCells('rect', 0, 0, 5, 5, false, 2).length, 32, 'an edge two wide');
  assert.equal(lineCells(0, 0, 7, 3).length, 8, 'a line has one cell for each step along it');
  const walls = ['#####', '#..##', '#.#.#', '#####'].join('');
  assert.deepEqual(
    fillCells(5, 4, 1, 1, (i) => walls[i] === '.').sort((a, b) => a - b),
    [6, 7, 11],
    'a fill reaches what is joined side by side, not across corners',
  );
  const pts = shapePoints('circle', 0.5, 0.5, 0.65, 0.55),
    xs = pts.filter((v, i) => !(i % 2)),
    ys = pts.filter((v, i) => i % 2);
  assert(Math.abs((Math.max(...xs) - Math.min(...xs)) * (4 / 3) - (Math.max(...ys) - Math.min(...ys))) < 1e-9, 'a circle on the stage is round');
  const { cleanScene } = await import('../public/shared/scene-schema.js');
  const dr = cleanScene({
    ...newScene(),
    drawing: [
      { id: 'a', c: '#ff0000', w: 4, pts: [0.1, 0.1, 0.2, 0.2, 0.1, 0.2], f: 1 },
      { id: 'b', c: '#ff0000', w: 4, pts: [0.1, 0.1, 0.2, 0.2] },
    ],
  }).drawing;
  assert.deepEqual([dr[0].f, dr[1].f], [1, undefined], 'a filled shape stays filled');
}
console.log(`ROOMS OK (${ROOM_THEMES.length} themes, ${ENVIRONMENTS.length} settings, ${SCENARIOS.length} places, ${MOODS.length - 1} tunes)`);
