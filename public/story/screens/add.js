/* "Add something": the pixel-art library by branch, by setting, by search, and my own things. */
import { PIXEL, catsWithOwn, OWN } from '../../core/catalog.js';
import { h, add } from '../../core/dom.js';
import { ask } from '../../core/ask.js';
import { ENVIRONMENTS, OBJECT_CATS, environmentItems } from '../../shared/environments.js';
import { G } from '../guided.js';
import { glyphNode } from '../../core/picture.js';
import { openSpriteEditor, forgetOwn } from '../../build/spriteed.js';
import { openTinker } from '../../build/tinker.js';
import { openLibrary, libraryCount } from '../browser.js';

/** Categories of the pixel-art library for one "Add something" branch. */
function groupCats(g) {
  /* things that belong to a setting are found under Environment; Objects holds what fits no setting, and my own */
  if (g === 'thing') return catsWithOwn(g).filter((c) => OBJECT_CATS.includes(c.id.replace(/^px-/, '')) || ['px-campaign', 'px-own'].includes(c.id));
  if (g !== 'char') return catsWithOwn(g);
  /* beings: people and creatures of no setting first, then each setting's creatures in the order of the settings */
  const rank = (c) => {
    const id = c.id.replace(/^px-/, ''),
      at = ENVIRONMENTS.findIndex((e) => 'be-' + e.id === id);
    return id.startsWith('be-') ? 100 + (at < 0 ? 99 : at) : id.startsWith('ord-') ? 300 : 0;
  };
  return catsWithOwn(g)
    .map((c, n) => [rank(c), n, c])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([, , c]) => c);
}
/** A long row of tabs is a box of about two rows that scrolls (the pictures come right under it): the chosen tab is
 * brought into view in it. */
function tabBox(row) {
  if (!row.classList.contains('chipbox')) return row;
  requestAnimationFrame(() => {
    const on = row.querySelector('.on');
    if (on) row.scrollTop = Math.max(0, on.offsetTop - 3);
  });
  return row;
}

export function screenAdd(kit) {
  const { p, enter, head, opt } = kit;
  head('Add what?');
  const browse = () => openLibrary({ code: kit.code, onPlace: kit.place });
  /* a branch of the library opens on its first tab */
  const branch = (g) => () => {
    G.step.cat = '';
    enter('add:' + g);
  };
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      opt(
        'bookshelf',
        'Browse everything',
        `All ${libraryCount().toLocaleString('en')} things with big pictures: by type, by place, search, favourites`,
        browse,
      ),
      opt('door-oak', 'Environment', 'Everything by setting: hospital, school, street, horror…', () => enter('add:env')),
      opt('key-brass-ornate', 'Objects', 'Clues, small finds, your own and campaign sprites', branch('thing')),
      opt('hero', 'Beings', 'People, creatures, apparitions', branch('char')),
      opt('tile-brick', 'A level piece', 'Blocks and props to place freely', branch('tile')),
      opt('sparkles', 'An effect or sign', 'Explosions, hearts, arrows…', branch('fx')),
      opt('magnifying-glass', 'Search by name', 'Look through everything', () => {
        G.step.q = '';
        enter('add:search');
      }),
      opt('photo-frame', 'Something of my own', 'A photo, a new creation, a written sign', () => enter('add:own')),
    ),
  );
}

/** One branch of the library (add:char, add:thing, add:tile, add:fx): its tabs, and the things of the open one. */
export function screenAddChar(kit) {
  const { p, top, head, place, itemGrid, view, chipRow } = kit;
  const cats = groupCats(top.slice(4)),
    cat = cats.find((x) => x.id === G.step.cat) || cats[0];
  head('Pick one', 'It appears on the stage.');
  if (cats.length > 1)
    add(
      p,
      tabBox(
        chipRow(
          cats.map((x) => [x.id, x.label.replace(/^Ordinary:\s*/, '')]), // ("Ordinary: Animals" is just Animals here)
          cat.id,
          view((id) => (G.step.cat = id)),
          { extra: cats.length > 10 ? 'chipbox' : '' },
        ),
      ),
    );
  add(
    p,
    itemGrid(cat.items, (i) => place(i.asset)),
  );
}

/** Everything of one setting: its things, and the beings one meets there. */
export function screenAddEnv(kit) {
  const { p, head, place, itemGrid, view, chipRow } = kit;
  const env = ENVIRONMENTS.find((e) => e.id === G.keep.env) || ENVIRONMENTS[0],
    cats = catsWithOwn();
  head('Environment', 'Pick a setting, then put its things on the stage.');
  const envChips = tabBox(
    chipRow(
      ENVIRONMENTS.map((e) => [e.id, e.name]),
      env.id,
      view((id) => (G.keep.env = id)),
      { attr: 'data-env', extra: 'envchips chipbox' },
    ),
  );
  if (env.plain) {
    /* a setting too large for one list (Ordinary): its kinds of things, one at a time */
    const own = cats.some((c) => c.id.replace(/^px-/, '') === 'be-' + env.id) ? ['be-' + env.id] : [], // its creatures, if any were drawn
      kinds = [...own, ...Object.keys(env.beings || {}), ...env.cats],
      kind = kinds.includes(G.keep.envKind) ? G.keep.envKind : env.cats[0],
      cat = cats.find((c) => c.id.replace(/^px-/, '') === kind),
      labelOf = (id) => ((cats.find((c) => c.id.replace(/^px-/, '') === id) || {}).label || id).replace(/^[^:]*:\s*/, '');
    add(
      p,
      envChips,
      chipRow(
        kinds.map((id) => [id, labelOf(id)]),
        kind,
        view((id) => (G.keep.envKind = id)),
        { attr: 'data-kind', extra: 'envkinds' },
      ),
      h('b', { class: 'actlab' }, `${env.name} — ${labelOf(kind)}: ${cat ? cat.items.length : 0}`),
      itemGrid(cat ? cat.items : [], (i) => place(i.asset)),
    );
    return;
  }
  const things = environmentItems(env, cats, 'things'),
    beings = environmentItems(env, cats, 'beings');
  add(
    p,
    envChips,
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
}

/** My own things: pictures made for this story, objects drawn in the sprite editor, a written sign. */
export function screenAddOwn(kit) {
  const { p, c, S, code, head, place, label } = kit;
  head('Something of your own');
  const mine = S.assets.filter((a) => a.kind === 'sprite' && !a.part);
  const sign = h('input', { placeholder: 'A word or two, shown as a sign', maxlength: 24 });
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
    h(
      'div',
      { class: 'row ownmake' },
      h('button', { id: 'drawNew', class: 'primary', onclick: () => openSpriteEditor({ onSave: (id) => place('c:' + id) }) }, 'Draw a new object'),
      h(
        'button',
        {
          id: 'tinkerNew',
          class: 'primary',
          title: 'Put pictures together: copy, turn, stretch, shrink, colour and cut them, and save the lot as a new object',
          onclick: () => openTinker({ onSave: (id) => place('c:' + id) }),
        },
        'Tinker together',
      ),
    ),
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
                  class: 'owntinker',
                  title: o.tinker ? 'Go on tinkering with it' : 'Tinker with it: it becomes a piece of a new object',
                  onclick: () => openTinker({ edit: o, onSave: () => c.rebuild() }),
                },
                'Tinker',
              ),
              h(
                'button',
                {
                  title: o.slug ? 'Give the original back' : 'Forget this object',
                  onclick: async () => {
                    if (
                      !(await ask(o.slug ? `Give back the original “${o.slug.replace(/-/g, ' ')}”?` : `Forget “${o.name}”?`, {
                        yes: o.slug ? 'Give it back' : 'Forget it',
                      }))
                    )
                      return;
                    forgetOwn(o.id);
                    c.rebuild();
                  },
                },
                '✕',
              ),
            ),
          ),
        )
      : label('Nothing yet. Draw an object, tinker one together, or press “Edit drawing” on anything on the stage.'),
    c.maker('sprite', (id) => place('c:' + id)),
    h(
      'div',
      { class: 'row' },
      sign,
      h(
        'button',
        {
          onclick: () => {
            const v = sign.value.trim();
            if (v) place('e:' + v);
          },
        },
        'Add',
      ),
    ),
  );
}
