/* Director screens about one character or thing: its tools, speaking, moving, adding, tying, active objects, exits. */
import { isDoll, poseEditor } from '../../core/dolls.js';
import { PIXEL, pixelInfo, picturesOf, catsWithOwn, OWN } from '../../core/catalog.js';
import { h, clone, clamp, add } from '../../core/dom.js';
import { FX, EMOTES, LIGHTS } from '../../shared/options.js';
import { FIGHT_ATTRS, ATTR_MIN, ATTR_MAX, mod, signed, newWeapon } from '../../shared/stats.js';
import { ENVIRONMENTS, OBJECT_CATS, environmentItems } from '../../shared/environments.js';
import { G, buildGuided, short } from '../guided.js';
import { shineSelect } from './scene.js';
import { glyphNode } from '../../stage/render.js';
import { openSpriteEditor, forgetOwn } from '../../build/spriteed.js';
import { dollDataUrl } from '../../core/dolls.js';

/** Categories of the pixel-art library for one "Add something" branch. */
function groupCats(g) {
  /* things that belong to a setting are found under Environment; Objects holds what fits no setting, and my own */
  if (g === 'thing') return catsWithOwn(g).filter((c) => OBJECT_CATS.includes(c.id.replace(/^px-/, '')) || ['px-campaign', 'px-own'].includes(c.id));
  return catsWithOwn(g);
}

/* ================= a selected character or thing: all its tools in one place ================= */
export function screenThing(kit) {
  const { p, c, d, S, sel, lab, home, enter, done, head, doneBtn, lookRow, sayInput, pickSel } = kit;
  if (!sel) {
    home();
    return buildGuided(p, c);
  }
  const isHero = sel.id === d.heroId;
  head(sel.name || lab(sel), 'Drag it on the stage to move it.');
  /* its name: until you type one it has none, and the Player sees and says "this" */
  add(
    p,
    h('input', {
      id: 'thingName',
      placeholder: 'Name it (the Player sees the name) — unnamed, it is just “this”',
      maxlength: 40,
      value: sel.name,
      oninput: (ev) => {
        sel.name = ev.target.value;
        c.changedQuiet();
      },
    }),
  );
  const b = (icon, label, fn, on) => h('button', { class: on ? 'on' : '', onclick: fn }, label);
  /* a library thing has three pictures: as drawn, turned a quarter, and after someone used it */
  const viewRow = () => {
    const all = picturesOf(kit.code, sel.asset),
      has = all ? all.pics : {};
    if (!(has.side || has.used)) return null;
    const names = all.base === 'side' ? ['Side', 'Front'] : ['Front', 'Side'],
      creature = pixelInfo(sel.asset).group === 'char'; // a being's other picture shows it roused: jaws open, eyes lit
    const btn = (attr, label, on, fn) =>
      h(
        'button',
        {
          'data-view': attr,
          class: 'grow' + (on ? ' on' : ''),
          onclick: () => {
            fn();
            c.changedQuiet();
            c.rebuild();
          },
        },
        label,
      );
    return h(
      'div',
      { class: 'row', id: 'viewRow' },
      h('span', { class: 'dim small' }, 'View'),
      has.side && btn('drawn', names[0], !sel.view, () => (sel.view = '')),
      has.side && btn('side', names[1], sel.view === 'side', () => (sel.view = 'side')),
      (has.used || has.sideUsed) && btn('used', (creature ? 'Roused' : 'Used') + (sel.used ? ' ✓' : ''), !!sel.used, () => (sel.used = !sel.used)),
    );
  };
  const lay = (v, label) =>
    h(
      'button',
      {
        'data-lay': v,
        class: 'grow' + ((sel.layer || 0) === v ? ' on' : ''),
        onclick: () => {
          sel.layer = v;
          c.rebuild();
        },
      },
      label,
    );
  add(
    p,
    sayInput('What does it say? (optional)'),
    lookRow(),
    !sel.tie &&
      h('div', { class: 'row' }, h('span', { class: 'dim small' }, 'Layer'), lay(-1, 'Behind all'), lay(0, 'By position'), lay(1, 'In front')),
    h(
      'div',
      { class: 'row', id: 'lightRow' },
      h(
        'select',
        {
          class: 'grow',
          title: 'Light',
          'aria-label': 'Light',
          onchange: (ev) => {
            sel.glow = ev.target.value;
            c.changedQuiet();
            c.rebuild();
          },
        },
        [['', 'No light'], ...LIGHTS].map(([v, l]) => h('option', { value: v, selected: sel.glow === v ? '' : null }, l)),
      ),
      sel.glow && shineSelect(sel.shine || 1, (v) => (sel.shine = v), c),
    ),
    h('div', { class: 'row' }, pickSel(FX, 'fx', 'Effect'), pickSel([['', 'No emote'], ...EMOTES.map((e) => [e, e])], 'emote', 'Emote')),
    viewRow(),
    h(
      'div',
      { class: 'thingbtns' },
      isDoll(sel.asset) && b('', 'Act', () => enter('pose'), !!sel.pose || !!sel.feel),
      isDoll(sel.asset) && b('', 'Change look', () => c.dollMaker(sel)),
      b('', 'Move / animate', () => enter('move')),
      !isHero && b('', sel.base ? 'Base point ✓' : 'Base point', () => enter('base'), !!sel.base),
      b('', 'Edit drawing', async () => {
        /* open all the pictures of this thing in the sprite editor. A library thing is saved as a campaign sprite (or
           alters the asset for good); one of my own objects is changed; a paper doll becomes a fixed picture. */
        const swap = (id) => {
          sel.asset = 'c:' + id;
          sel.pose = null;
          c.changedQuiet();
          c.rebuild();
        };
        const mine = sel.asset.startsWith('c:') && [...OWN.values()].find((o) => o.in && o.in[kit.code] === sel.asset.slice(2));
        if (mine) return openSpriteEditor({ edit: mine, onSave: swap });
        if (isDoll(sel.asset))
          return openSpriteEditor({ from: { name: lab(sel), urls: { '': await dollDataUrl(sel.asset, sel.feel) } }, onSave: swap });
        const all = picturesOf(kit.code, sel.asset),
          urls = Object.fromEntries(Object.entries(all.pics).map(([k, pic]) => [k, pic.url]));
        const slug = sel.asset.startsWith('p:') ? sel.asset.slice(2) : '',
          cat = slug && PIXEL.find((x) => x.items.some((i) => i.asset === sel.asset));
        openSpriteEditor({ from: { name: lab(sel), slug, cat: cat ? cat.id : 'own', base: all.base, urls }, onSave: swap });
      }),
      b('', 'Turn into…', () => {
        G.q = '';
        enter('swap');
      }),
      b('⧉', 'Copy', () => {
        const k = { ...clone(sel), id: c.rid(), x: clamp(sel.x + 0.09, 0, 1), say: '' };
        d.entities.push(k);
        G.sel = k.id;
        c.select(k.id);
        c.rebuild();
      }),
      b(
        '',
        'Player’s character',
        () => {
          d.heroId = isHero ? null : sel.id;
          c.rebuild();
        },
        isHero,
      ),
      !isHero &&
        h(
          'button',
          {
            id: 'visibleToggle',
            class: sel.hidden ? 'on' : '',
            title: 'Invisible: the Player does not see it, cannot click it and is not stopped by it — you see it faintly',
            onclick: () => {
              sel.hidden = !sel.hidden;
              c.changedQuiet();
              c.rebuild();
            },
          },
          sel.hidden ? 'Invisible to the Player' : 'Visible',
        ),
      isHero &&
        h(
          'button',
          {
            id: 'startToggle',
            class: d.start ? 'on' : '',
            title: 'When the story comes into this scene, the hero stands here — whichever way they came',
            onclick: () => {
              d.start = d.start && Math.abs(d.start.x - sel.x) < 0.004 && Math.abs(d.start.y - sel.y) < 0.004 ? null : { x: sel.x, y: sel.y };
              c.changedQuiet();
              c.rebuild();
            },
          },
          d.start
            ? Math.abs(d.start.x - sel.x) < 0.004 && Math.abs(d.start.y - sel.y) < 0.004
              ? 'Starting point ✓'
              : 'Starting point: move it here'
            : 'Starting point on stage',
        ),
      isHero &&
        d.start &&
        b('', 'No starting point', () => {
          d.start = null;
          c.changedQuiet();
          c.rebuild();
        }),
      !isHero &&
        b(
          '',
          'Solid',
          () => {
            sel.solid = !sel.solid;
            c.rebuild();
          },
          sel.solid,
        ),
      !isHero && b('', sel.active ? 'Clickable ✓' : 'Make it clickable', () => enter('active'), !!sel.active),
      !isHero && b('', sel.weapon ? 'Weapon ✓' : 'Weapon', () => enter('fight'), !!sel.weapon),
      !isHero && isBeing(sel) && b('', sel.stats ? 'Battle stats ✓' : 'Battle stats', () => enter('fight'), !!sel.stats),
      b(
        '',
        sel.tie ? 'Tied — change' : 'Tie to…',
        () => {
          G.pick = null;
          enter('tie');
        },
        !!sel.tie,
      ),
      c.mods().inventory &&
        !isHero &&
        b('', `Give to ${S.names.player}`, () => {
          const l = lab(sel);
          c.giveToPlayer(sel);
          done(`${S.names.player} gets ${l}`);
        }),
      b('', 'Remove', () => {
        const l = lab(sel);
        c.removeEntity(sel);
        done(`${l} disappears`);
      }),
    ),
    sel.solid && h('p', { class: 'dim small' }, 'Solid: the Player’s hero cannot walk through it.'),
    sel.hidden && h('p', { class: 'dim small' }, 'Invisible: the Player does not see it and cannot touch it. You see it faintly.'),
    isHero && d.start && h('p', { class: 'dim small' }, 'When the story comes into this scene, the hero starts at the green START mark.'),
    doneBtn(''),
  );
  return;
}

/** A being (a creature, a person) rather than a thing: it can have battle stats. */
const isBeing = (e) => isDoll(e.asset) || pixelInfo(e.asset).group === 'char' || e.hp != null;
/** A weapon's three numbers, each with − and +. Used for things on the stage and for items in the inventory. */
export function weaponEditor(w, changed) {
  const row = (k, label, lo, hi, unit) =>
    h(
      'div',
      { class: 'row attrrow', 'data-wpn': k },
      h('b', { class: 'grow' }, label),
      h('button', { onclick: () => ((w[k] = Math.max(lo, w[k] - 1)), changed()) }, '−'),
      h('span', { class: 'attrval' }, signed(w[k]) + unit),
      h('button', { onclick: () => ((w[k] = Math.min(hi, w[k] + 1)), changed()) }, '+'),
    );
  return h(
    'div',
    { class: 'attrgrid weaponstats' },
    row('dmg', 'Damage — added to every blow', 0, 20, ''),
    row('speed', 'Speed — added to the hero’s Speed', -5, 5, ''),
    row('hit', 'Aim — chance to hit', -50, 50, '%'),
  );
}
/* ================= a weapon, and a being's battle stats ================= */
export function screenFight(kit) {
  const { p, c, sel, lab, back, head, doneBtn } = kit;
  if (!sel) return back();
  head(`${lab(sel)} in a fight`, 'What it does when the Player fights with it — or against it.');
  const redo = () => {
    c.changedQuiet();
    c.rebuild();
  };
  add(
    p,
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Weapon'),
      h(
        'button',
        {
          id: 'weaponToggle',
          class: sel.weapon ? 'on' : '',
          onclick: () => {
            sel.weapon = sel.weapon ? null : newWeapon();
            redo();
          },
        },
        sel.weapon ? 'It is a weapon — press to make it an ordinary thing' : 'Make it a weapon',
      ),
      sel.weapon && weaponEditor(sel.weapon, redo),
      h(
        'p',
        { class: 'dim small' },
        'In the hero’s hand (or tied to the hero) a weapon adds its damage, speed and aim in a battle. Given to the hero, it stays a weapon in the inventory.',
      ),
    ),
    isBeing(sel) &&
      h(
        'div',
        { class: 'card' },
        h('h3', {}, 'Battle stats'),
        h(
          'button',
          {
            id: 'foeStatsToggle',
            class: sel.stats ? 'on' : '',
            onclick: () => {
              sel.stats = sel.stats ? null : { str: 10, phy: 10, spd: 10 };
              redo();
            },
          },
          sel.stats ? 'Its own stats — press to use ordinary ones' : 'Give it stats of its own',
        ),
        sel.stats &&
          h(
            'div',
            { class: 'attrgrid' },
            FIGHT_ATTRS.map(([k, label, means]) =>
              h(
                'div',
                { class: 'row attrrow', 'data-foe-attr': k },
                h('b', { class: 'grow', title: means }, label, h('small', { class: 'dim' }, ' — ' + means)),
                h('button', { onclick: () => ((sel.stats[k] = Math.max(ATTR_MIN, sel.stats[k] - 1)), redo()) }, '−'),
                h('span', { class: 'attrval' }, String(sel.stats[k]), h('small', { class: 'dim' }, ` ${signed(mod(sel.stats[k]))}`)),
                h('button', { onclick: () => ((sel.stats[k] = Math.min(ATTR_MAX, sel.stats[k] + 1)), redo()) }, '+'),
              ),
            ),
          ),
        h(
          'p',
          { class: 'dim small' },
          'Strength: its blows hurt more. Physique: the hero’s blows hurt it less. Speed: faster than the hero, it strikes first.',
        ),
      ),
    doneBtn(''),
  );
}

/** A paper-doll character: turn its head, arms and legs. Within a step the figure swings from the old pose into the new one. */
export function screenPose(kit) {
  const { p, c, sel, lab, back, head, doneBtn } = kit;
  if (!sel || !isDoll(sel.asset)) return back();
  head(`What ${lab(sel)} does`, 'Choose a feeling and something to do, or drag the limbs. It happens as the step plays.');
  add(
    p,
    poseEditor(
      sel.asset,
      sel.pose,
      (pose) => {
        sel.pose = pose;
        c.changedQuiet();
      },
      {
        feel: sel.feel,
        onFeel: (feel) => {
          sel.feel = feel;
          c.changedQuiet();
        },
      },
    ),
    doneBtn(() => (sel.feel ? `${lab(sel)} is ${sel.feel}` : `${lab(sel)} strikes a pose`)),
  );
}
export function screenSwap(kit) {
  const { p, c, sel, lab, setup, head, searchGrid } = kit;
  head(`Turn ${lab(sel)} into…`, 'It keeps its place and size.');
  add(
    p,
    ...searchGrid((i) => {
      const was = lab(sel);
      sel.asset = i.asset;
      G.path.pop();
      if (!setup) G.log.push(`${was} turns into ${lab(sel)}`);
      c.rebuild();
    }, 'Search: frog, statue, skeleton…'),
  );
  return;
}

/* ================= speak ================= */
export function screenSpeak(kit) {
  const { p, c, sel, lab, head, doneBtn, picker, sayInput } = kit;
  if (!sel) return picker('Who speaks?');
  head(`What does ${lab(sel)} say?`);
  add(
    p,
    sayInput('Type the line…'),
    h('small', { class: 'dim' }, 'With a face (optional)'),
    h(
      'div',
      { class: 'chips wrap' },
      EMOTES.map((e) =>
        h(
          'button',
          {
            class: sel.emote === e ? 'on' : '',
            onclick: () => {
              sel.emote = sel.emote === e ? '' : e;
              c.rebuild();
            },
          },
          e,
        ),
      ),
    ),
    doneBtn(() => (sel.say ? `${lab(sel)} says “${short(sel.say)}”` : `${lab(sel)} falls silent`)),
  );
  return;
}

/* ================= move / animate ================= */
export function screenMove(kit) {
  const { p, c, sel, me, lab, enter, done, head, opt, picker, walk, comeIn } = kit;
  if (!sel) return picker('Who or what moves?');
  head(
    `How does ${lab(sel)} move?`,
    'Different things move at the same time; one thing’s moves follow each other. A character swings into a new pose as the step plays.',
  );
  const far = sel.x < 0.5 ? 0.92 : 0.08,
    edge = sel.x < 0.5 ? 0 : 1,
    moving = c.trackEnd(sel.id);
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      isDoll(sel.asset) && opt('doll', 'Pose it', 'Turn the head, arms and legs; pick a feeling', () => enter('pose')),
      opt('waving-hand', 'Put it somewhere', 'Drag it; it glides there', () => enter('move:drag')),
      opt('button-pressed', 'Record a path', 'Drag it, your timing is kept', () => enter('move:rec')),
      me &&
        sel !== me &&
        opt('hero', 'Walk to the hero', '', () => walk('walks up to the hero', clamp(me.x + (sel.x < me.x ? -0.13 : 0.13), 0.05, 0.95), me.y)),
      opt('runner', 'Cross the stage', '', () => walk('crosses the stage', far, sel.y)),
      opt('door', 'Walk off to the side', '', () => walk('walks off', edge, sel.y)),
      opt('arrow-right', 'Enter from the left', 'Comes in from outside the screen', () => {
        if (comeIn(-0.18)) done(`${lab(sel)} enters from the left`);
      }),
      opt('arrow-left', 'Enter from the right', 'Comes in from outside the screen', () => {
        if (comeIn(1.18)) done(`${lab(sel)} enters from the right`);
      }),
      opt('curved-arrow', 'Jump', '', () => {
        if (
          c.autoTrack(sel, [
            [220, sel.x, sel.y - 0.14],
            [220, sel.x, sel.y],
            [200, sel.x, sel.y - 0.09],
            [200, sel.x, sel.y],
          ])
        )
          done(`${lab(sel)} jumps`);
      }),
      opt('dizzy-stars', 'Tremble', '', () => {
        const s = [];
        for (let i = 0; i < 10; i++) s.push([80, sel.x + (i % 2 ? 0.012 : -0.012), sel.y]);
        s.push([80, sel.x, sel.y]);
        if (c.autoTrack(sel, s)) done(`${lab(sel)} trembles`);
      }),
      moving > 0 &&
        opt('cross', 'Forget its moves', `${(moving / 1000).toFixed(1)} s recorded in this step`, () => {
          c.dropTrack(sel.id);
          c.rebuild();
        }),
    ),
  );
  return;
}

export function screenMoveDrag(kit) {
  const { p, sel, lab, head, doneBtn } = kit;
  head(`Drag ${lab(sel)} to its new place`, 'It glides there when the step plays.');
  add(
    p,
    doneBtn(() => `${lab(sel)} moves`),
  );
  return;
}

export function screenMoveRec(kit) {
  const { p, c, sel, lab, head, doneBtn } = kit;
  const used = c.trackEnd(sel.id);
  head(`Recording ${lab(sel)}`, 'Drag it across the stage now. Release to stop; drag again to continue.');
  add(
    p,
    h('div', { class: 'meter' }, h('i', { style: `width:${used / 100}%` })),
    h('small', { class: 'dim' }, `${(used / 1000).toFixed(1)} of 10 seconds`),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'grow',
          onclick: () => {
            c.dropTrack(sel.id);
            c.rebuild();
          },
        },
        'x Start over',
      ),
      doneBtn(() => `${lab(sel)} moves along a path`),
    ),
  );
  return;
}

/* ================= + add ================= */
export function screenAdd(kit) {
  const { p, enter, head, opt } = kit;
  head('Add what?');
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      opt('door-oak', 'Environment', 'Everything by setting: hospital, school, street, horror…', () => enter('add:env')),
      opt('key-brass-ornate', 'Objects', 'Clues, small finds, your own and campaign sprites', () => {
        G.cat = '';
        enter('add:thing');
      }),
      opt('hero', 'Beings', 'People, creatures, apparitions', () => {
        G.cat = '';
        enter('add:char');
      }),
      opt('tile-brick', 'A level piece', 'Blocks and props to place freely', () => {
        G.cat = '';
        enter('add:tile');
      }),
      opt('sparkles', 'An effect or sign', 'Explosions, hearts, arrows…', () => {
        G.cat = '';
        enter('add:fx');
      }),
      opt('magnifying-glass', 'Search by name', 'Look through everything', () => {
        G.q = '';
        enter('add:search');
      }),
      opt('photo-frame', 'Something of my own', 'A photo, a new creation, a written sign', () => enter('add:own')),
    ),
  );
  return;
}

export function screenAddChar(kit) {
  const { p, c, top, head, place, itemGrid } = kit;
  const cats = groupCats(top.slice(4)),
    cat = cats.find((x) => x.id === G.cat) || cats[0];
  head('Pick one', 'It appears on the stage.');
  if (cats.length > 1)
    add(
      p,
      h(
        'div',
        { class: 'chips wrap' },
        cats.map((x) =>
          h(
            'button',
            {
              class: x === cat ? 'on' : '',
              onclick: () => {
                G.cat = x.id;
                c.rebuild();
              },
            },
            x.label,
          ),
        ),
      ),
    );
  add(
    p,
    itemGrid(cat.items, (i) => place(i.asset)),
  );
  return;
}

/** Everything of one setting: its things, and the beings one meets there. */
export function screenAddEnv(kit) {
  const { p, c, head, place, itemGrid } = kit;
  const env = ENVIRONMENTS.find((e) => e.id === G.env) || ENVIRONMENTS[0],
    cats = catsWithOwn(),
    things = environmentItems(env, cats, 'things'),
    beings = environmentItems(env, cats, 'beings');
  head('Environment', 'Pick a setting, then put its things on the stage.');
  add(
    p,
    h(
      'div',
      { class: 'chips wrap envchips' },
      ENVIRONMENTS.map((e) =>
        h(
          'button',
          {
            'data-env': e.id,
            class: e === env ? 'on' : '',
            onclick: () => {
              G.env = e.id;
              c.rebuild();
            },
          },
          e.name,
        ),
      ),
    ),
    h('b', { class: 'actlab' }, `${env.name}: ${things.length} things`),
    itemGrid(things, (i) => place(i.asset)),
    beings.length > 0 && h('b', { class: 'actlab' }, 'Beings you meet here'),
    beings.length > 0 && itemGrid(beings, (i) => place(i.asset)),
  );
}
export function screenAddSearch(kit) {
  const { p, head, place, searchGrid } = kit;
  head('Search');
  add(p, ...searchGrid((i) => place(i.asset), 'dragon, door, key, angry…'));
  return;
}

export function screenAddOwn(kit) {
  const { p, c, S, code, head, place } = kit;
  head('Something of your own');
  const mine = S.assets.filter((a) => a.kind === 'sprite' && !a.part);
  const any = h('input', { placeholder: 'A word or two, shown as a sign', maxlength: 24 });
  if (mine.length)
    add(
      p,
      h(
        'div',
        { class: 'grid' },
        mine.map((a) => h('button', { title: a.name, onclick: () => place('c:' + a.id) }, glyphNode(code, 'c:' + a.id))),
      ),
    );
  /* my own objects: drawn in the sprite editor, kept on this device for every story */
  const own = [...OWN.values()],
    kindOf = (o) =>
      o.slug
        ? 'stands in for ' + o.slug.replace(/-/g, ' ')
        : o.cat === 'campaign'
          ? 'campaign sprite'
          : o.cat === 'own'
            ? 'my object'
            : 'in ' + ((PIXEL.find((x) => x.id === o.cat) || {}).label || 'the library');
  add(
    p,
    h('button', { id: 'drawNew', class: 'primary', onclick: () => openSpriteEditor({ onSave: (id) => place('c:' + id) }) }, 'Draw a new object'),
    h('b', { class: 'actlab' }, 'My objects and campaign sprites'),
    own.length
      ? h(
          'div',
          { class: 'ownlist' },
          own.map((o) =>
            h(
              'div',
              { class: 'row ownrow' },
              h(
                'button',
                { class: 'ownpick', title: 'Put it on the stage', onclick: () => place('own:' + o.id) },
                h('img', { src: o.pics[''], alt: o.name, class: 'ownimg' }),
              ),
              h('span', { class: 'grow' }, h('b', {}, o.name), h('small', { class: 'dim' }, ' ' + kindOf(o))),
              h('button', { title: 'Edit', onclick: () => openSpriteEditor({ edit: o, onSave: () => c.rebuild() }) }, '✎'),
              h(
                'button',
                {
                  title: o.slug ? 'Give the original back' : 'Forget this object',
                  onclick: () => {
                    if (!confirm(o.slug ? `Give back the original “${o.slug.replace(/-/g, ' ')}”?` : `Forget “${o.name}”?`)) return;
                    forgetOwn(o.id);
                    c.rebuild();
                  },
                },
                '✕',
              ),
            ),
          ),
        )
      : h('small', { class: 'dim' }, 'Nothing yet. Draw an object, or press “Edit drawing” on anything on the stage.'),
  );
  add(
    p,
    c.maker('sprite', (id) => place('c:' + id)),
    h(
      'div',
      { class: 'row' },
      any,
      h(
        'button',
        {
          onclick: () => {
            const v = any.value.trim();
            if (v) place('e:' + v);
          },
        },
        'Add',
      ),
    ),
  );
  return;
}

/* ================= * active object ================= */
export function screenActive(kit) {
  const { p, c, S, sel, lab, setup, back, head } = kit;
  if (!sel) return back();
  head(
    `${lab(sel)}: can the Player click it?`,
    `${S.names.player} sees its name when pointing at it, and can click it to choose one of the actions you allow.`,
  );
  const on = !!sel.active,
    VERBS = ['Look at', 'Use', 'Open', 'Talk to', 'Take', 'Push', 'Read', 'Attack'];
  add(
    p,
    h(
      'button',
      {
        id: 'activeToggle',
        class: on ? 'on' : '',
        onclick: () => {
          sel.active = on ? null : { verbs: ['Look at', 'Use', 'Open'] };
          c.rebuild();
        },
      },
      on ? 'Clickable — press to switch off' : 'Make it clickable',
    ),
  );
  if (on) {
    const custom = h('input', { placeholder: 'Your own action…', maxlength: 16 });
    add(
      p,
      h('input', {
        id: 'activeName',
        placeholder: 'Its name, e.g. “Old oak chest”',
        maxlength: 40,
        value: sel.name,
        oninput: (ev) => {
          sel.name = ev.target.value;
          c.changedQuiet();
        },
      }),
      h('small', { class: 'dim' }, 'Actions offered'),
      h(
        'div',
        { class: 'chips wrap' },
        [...new Set([...VERBS, ...sel.active.verbs])].map((v) =>
          h(
            'button',
            {
              class: sel.active.verbs.includes(v) ? 'on' : '',
              onclick: () => {
                sel.active.verbs = sel.active.verbs.includes(v) ? sel.active.verbs.filter((x) => x !== v) : [...sel.active.verbs, v].slice(0, 6);
                c.rebuild();
              },
            },
            v,
          ),
        ),
      ),
      /* reactions: what the Player is shown at once, without the turn coming to you */
      h('small', { class: 'dim' }, `Answer at once — ${S.names.player} sees this without the turn coming to you`),
      sel.active.verbs.map((v) => {
        const re = ((sel.active.re ||= {})[v] ||= { text: '', used: false });
        return h(
          'div',
          { class: 'reactrow' },
          h('b', {}, `If they ${v.toLowerCase()}`),
          h('input', {
            'data-re': v,
            placeholder: 'show this text… (leave empty: you answer yourself)',
            maxlength: 240,
            value: re.text,
            oninput: (ev) => {
              re.text = ev.target.value;
              c.changedQuiet();
            },
          }),
          h(
            'label',
            { class: 'row' },
            h('input', {
              type: 'checkbox',
              checked: re.used,
              onchange: (ev) => {
                re.used = ev.target.checked;
                c.changedQuiet();
              },
            }),
            h('span', {}, 'and change its look to “used”'),
          ),
          (S.closeups || []).length > 0 &&
            h(
              'select',
              {
                'data-re-cu': v,
                title: 'Open a picture to investigate',
                onchange: (ev) => {
                  re.closeup = ev.target.value;
                  c.changedQuiet();
                },
              },
              h('option', { value: '' }, 'and open no close-up'),
              S.closeups.map((x) => h('option', { value: x.id, selected: re.closeup === x.id ? '' : null }, `and open the close-up “${x.name}”`)),
            ),
        );
      }),
      h(
        'div',
        { class: 'row' },
        custom,
        h(
          'button',
          {
            onclick: () => {
              const v = custom.value.trim();
              if (v && sel.active.verbs.length < 6) {
                sel.active.verbs.push(v);
                c.rebuild();
              }
            },
          },
          'Add',
        ),
      ),
      /* how close the hero must stand for it to answer */
      h(
        'button',
        {
          id: 'farToggle',
          class: sel.active.far ? '' : 'on',
          onclick: () => {
            sel.active.far = !sel.active.far;
            c.changedQuiet();
            c.rebuild();
          },
        },
        sel.active.far ? 'Works from anywhere on the stage' : 'Must stand close ✓',
      ),
      h(
        'small',
        { class: 'dim' },
        sel.active.far
          ? `${S.names.player} can do these from wherever the hero stands.`
          : `${S.names.player} has to walk up to it first — from further off it says “It’s too far away.”`,
      ),
    );
  }
  /* a trap: works whether or not the thing is clickable */
  add(
    p,
    h(
      'button',
      {
        id: 'nearToggle',
        class: sel.near ? 'on' : '',
        onclick: () => {
          sel.near = !sel.near;
          c.changedQuiet();
          c.rebuild();
        },
      },
      sel.near ? 'Trap set — press to disarm' : `Trap: something happens if ${S.names.player} walks close`,
    ),
    sel.near &&
      h('small', { class: 'dim' }, `Their walk stops there, both shake, “Something happened!” — and the turn comes straight to you. It works once.`),
  );
  add(
    p,
    h(
      'button',
      {
        class: 'primary gdone',
        onclick: () => {
          if (!setup && sel.active) G.log.push(`${sel.name || lab(sel)} can be clicked`);
          back();
        },
      },
      '✓ Done',
    ),
  );
  return;
}

/* ================= tie: one thing holds or carries another ================= */
export function screenTie(kit) {
  const { p, c, d, code, sel, lab, setup, back, head } = kit;
  if (!sel) return back();
  const par = sel.tie && d.entities.find((e) => e.id === sel.tie.to);
  if (G.pick && G.pick !== sel.id) {
    const to = d.entities.find((e) => e.id === G.pick);
    if (to && !to.tie) sel.tie = { to: to.id, dx: 0.05, dy: -0.02, front: true };
    G.pick = null;
    return buildGuided((p.replaceChildren(), p), c);
  }
  head(
    par ? `${lab(sel)} is tied to ${lab(par)}` : `Tie ${lab(sel)} to…`,
    par
      ? 'It follows wherever that goes. Drag it on the stage to adjust how it is held.'
      : 'Pick who or what carries it: here, or by clicking on the stage.',
  );
  if (!par)
    add(
      p,
      h(
        'div',
        { class: 'grid' },
        d.entities
          .filter((e) => e.id !== sel.id && !e.tie)
          .map((e) =>
            h(
              'button',
              {
                onclick: () => {
                  G.pick = e.id;
                  c.rebuild();
                },
              },
              glyphNode(code, e.asset),
            ),
          ),
      ),
    );
  else
    add(
      p,
      isDoll(par.asset) &&
        h(
          'div',
          { class: 'row', id: 'tieHand' },
          h('span', { class: 'dim small' }, 'Held'),
          [
            ['l', 'Left hand'],
            ['r', 'Right hand'],
            ['', 'On the body'],
          ].map(([hd, label]) =>
            h(
              'button',
              {
                'data-hand': hd,
                class: 'grow' + ((sel.tie.hand || '') === hd ? ' on' : ''),
                onclick: () => {
                  Object.assign(sel.tie, hd ? { hand: hd, dx: 0, dy: 0 } : { hand: '', dx: 0.05, dy: -0.02 });
                  c.changedQuiet();
                  c.rebuild();
                },
              },
              label,
            ),
          ),
        ),
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            'data-layer': 'front',
            class: 'grow' + (sel.tie.front ? ' on' : ''),
            onclick: () => {
              sel.tie.front = true;
              c.rebuild();
            },
          },
          'In front',
        ),
        h(
          'button',
          {
            'data-layer': 'back',
            class: 'grow' + (!sel.tie.front ? ' on' : ''),
            onclick: () => {
              sel.tie.front = false;
              c.rebuild();
            },
          },
          'Behind',
        ),
        h(
          'button',
          {
            class: 'grow',
            onclick: () => {
              const at = { x: clamp(par.x + sel.tie.dx * par.scale, 0, 1), y: clamp(par.y + sel.tie.dy * par.scale, 0.08, 1) };
              sel.tie = null;
              Object.assign(sel, at);
              c.rebuild();
            },
          },
          'Untie',
        ),
      ),
    );
  add(
    p,
    h(
      'button',
      {
        class: 'primary gdone',
        onclick: () => {
          if (!setup && sel.tie && par) G.log.push(`${lab(sel)} is tied to ${lab(par)}`);
          back();
        },
      },
      '✓ Done',
    ),
  );
  return;
}

/* ================= an exit to another scene ================= */
export function screenExit(kit) {
  const { p, c, d, S, setup, home, done, head, doneBtn } = kit;
  const ex = d.exits.find((x) => x.id === G.exit);
  if (!ex) {
    home();
    return buildGuided((p.replaceChildren(), p), c);
  }
  head('Exit', 'Drag it on the stage to where the way out is.');
  add(
    p,
    h('input', {
      placeholder: 'Label, e.g. “To the forest”',
      maxlength: 40,
      value: ex.label,
      oninput: (ev) => {
        ex.label = ev.target.value || 'Exit';
        c.changedQuiet();
      },
    }),
    h('small', { class: 'dim' }, 'Leads to'),
    h(
      'select',
      {
        id: 'exitTo',
        onchange: (ev) => {
          ex.to = ev.target.value;
          const sc = (S.scenes || []).find((x) => x.id === ex.to);
          if (sc && (!ex.label || ex.label === 'Exit')) ex.label = sc.name;
          c.rebuild();
        },
      },
      h('option', { value: '' }, '— choose a prepared scene —'),
      (S.scenes || []).filter((x) => x.id !== d.sceneId).map((x) => h('option', { value: x.id, selected: ex.to === x.id }, x.name)),
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'exitLock',
          class: 'grow' + (ex.locked ? ' on' : ''),
          onclick: () => {
            ex.locked = !ex.locked;
            if (!setup) G.log.push(`“${ex.label}” is ${ex.locked ? 'locked' : 'unlocked'}`);
            c.rebuild();
          },
        },
        ex.locked ? 'Locked — click to unlock' : 'Open — click to lock',
      ),
      h(
        'button',
        {
          id: 'exitVisible',
          class: 'grow' + (ex.hidden ? ' on' : ''),
          title: 'An invisible way out: the Player does not see the sign and cannot use it',
          onclick: () => {
            ex.hidden = !ex.hidden;
            c.changedQuiet();
            c.rebuild();
          },
        },
        ex.hidden ? 'Invisible to the Player' : 'Sign visible',
      ),
      h(
        'button',
        {
          class: 'grow',
          disabled: !ex.to,
          onclick: () => {
            const doc = c.travelTo(ex.to);
            if (doc) done(`Traveling to “${doc.name}”`);
          },
        },
        'Travel there now',
      ),
      h(
        'button',
        {
          class: 'danger',
          onclick: () => {
            d.exits = d.exits.filter((x) => x !== ex);
            home();
            c.rebuild();
          },
        },
        'Remove exit',
      ),
    ),
    doneBtn(''),
  );
  return;
}

/* ================= base point: where a thing stands — what it is drawn in front of, and what it blocks ================= */
export function screenBase(kit) {
  const { p, c, d, sel, lab, back, head } = kit;
  if (!sel) return back();
  const TILE = 1 / 12;
  /* "stand on that": the thing clicked on the stage lends its base line */
  if (G.pick && G.pick !== sel.id) {
    const on = d.entities.find((e) => e.id === G.pick);
    if (on) sel.base = { dy: on.y + ((on.base && on.base.dy) || 0) - sel.y, d: (sel.base && sel.base.d) || 0.5 };
  }
  G.pick = null;
  const own = !!sel.base,
    b = sel.base || { dy: 0, d: 0.5 };
  const set = (patch) => {
    sel.base = { ...b, ...patch };
    c.changedQuiet();
    c.rebuild();
  };
  head(
    `Base point of ${sel.name || lab(sel)}`,
    'The yellow strip is the floor it stands on. Things with a lower strip are drawn in front; a solid thing cannot be walked through where its strip lies.',
  );
  add(
    p,
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'baseOwn',
          class: 'grow' + (own ? ' on' : ''),
          onclick: () => {
            sel.base = own ? null : { dy: 0, d: 0.5 };
            c.changedQuiet();
            c.rebuild();
          },
        },
        own ? 'Own base point — press to go back to its feet' : 'Give it a base point of its own',
      ),
    ),
    h('small', { class: 'dim' }, 'Move the base line'),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'baseUp', class: 'grow', onclick: () => set({ dy: b.dy - TILE / 4 }) }, '▲ Further back'),
      h('button', { id: 'baseDown', class: 'grow', onclick: () => set({ dy: b.dy + TILE / 4 }) }, '▼ Nearer'),
    ),
    h(
      'small',
      { class: 'dim', id: 'basePickHint' },
      'Or click another thing on the stage: this one then stands on that one’s base (a candle on a table).',
    ),
    h('small', { class: 'dim' }, 'How deep is it? (how much floor it takes up, front to back)'),
    h(
      'div',
      { class: 'row' },
      [
        [0.25, 'Thin'],
        [0.5, '½ tile'],
        [1, '1 tile'],
        [2, '2 tiles'],
        [3, '3 tiles'],
      ].map(([n, label]) => h('button', { 'data-depth': n, class: 'grow' + (b.d === n ? ' on' : ''), onclick: () => set({ d: n }) }, label)),
    ),
    h(
      'button',
      {
        id: 'baseSolid',
        class: sel.solid ? 'on' : '',
        onclick: () => {
          sel.solid = !sel.solid;
          c.changedQuiet();
          c.rebuild();
        },
      },
      sel.solid ? 'Solid: nobody walks through its base — press to let them' : 'Make it solid: nobody walks through its base',
    ),
    h('button', { class: 'primary gdone', onclick: back }, '✓ Done'),
  );
}
