/* The picture library browser: every thing, being, floor and effect of the pixel-art library on one screen, to look
 * through and put on the stage. Opened from "Add something" (screens/add.js). (story/library.js is something else:
 * the campaigns, rooms and games kept on this device.)
 *
 * Two ways in: by TYPE (what a thing is: Seating, Beds, Creatures … — shared/types.js) or by PLACE (the settings of
 * shared/environments.js), and the two together (seating of the Fog harbour). A search over every word of every
 * thing, filters for size, a switch between the pictures a thing has (front, side, back, used or roused, fallen),
 * big pictures in four sizes, as they stand to one another or each filling its square, and a card for the chosen
 * thing with all its pictures and where it belongs. Favourites and the things put out lately are kept on this
 * device. The keyboard does it all: arrows move, Enter puts the thing on the stage (Shift+Enter and the library stays
 * open), F keeps it as a favourite, / searches, 1–6 switch pictures, + and − change the size, Escape closes.
 *
 *   openLibrary({ code, onPlace(asset, { fine }) })
 */
import { catsWithOwn, picturesOf, pictureOf, PIXEL } from '../core/catalog.js';
import { h } from '../core/dom.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { ENVIRONMENTS, environmentItems } from '../shared/environments.js';
import { TYPE_GROUPS, TYPES, typeOf } from '../shared/types.js';
import { readName } from '../shared/names.js';

const ID = 'libraryBrowser';
const KEY = 'tf.library';
const CHUNK = 160; // cards drawn at a time; more as the list is scrolled
const ZOOMS = [2, 3, 4, 6]; // screen pixels to a doll pixel
const ZOOM_NAMES = ['Small', 'Medium', 'Large', 'Huge'];
/* the pictures a thing can have: [key, label, view and used as pictureOf() takes them, the key in picturesOf()] */
const VIEWS = [
  ['front', 'Front', '', false, ''],
  ['side', 'Side', 'side', false, 'side'],
  ['back', 'Back', 'back', false, 'back'],
  ['used', 'Used / roused', '', true, 'used'],
  ['sideUsed', 'Side, used', 'side', true, 'sideUsed'],
  ['down', 'Fallen', 'down', false, 'down'],
];
const SIZES = [
  ['all', 'Any size'],
  ['small', 'Small (one tile)'],
  ['medium', 'Medium'],
  ['large', 'Large (2 tiles or more)'],
];
const SORTS = [
  ['library', 'As the library has them'],
  ['name', 'By name, A to Z'],
  ['big', 'Biggest first'],
  ['small', 'Smallest first'],
];
const GROUP_OF = { thing: 'Thing', char: 'Being', tile: 'Floor or wall piece', fx: 'Effect or sign' };

/* ---------- what is kept on this device ---------- */
const DEFAULTS = {
  mode: 'type',
  type: 'all',
  place: 'all',
  view: 'front',
  zoom: 1,
  fit: true,
  fine: false,
  sort: 'library',
  size: 'all',
  fav: [],
  recent: [],
};
function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}
function save(st) {
  try {
    const { mode, type, place, view, zoom, fit, fine, sort, size, fav, recent } = st;
    localStorage.setItem(KEY, JSON.stringify({ mode, type, place, view, zoom, fit, fine, sort, size, fav, recent }));
  } catch {
    /* a browser that keeps nothing: the library still works, it only forgets */
  }
}

/* ---------- the library, read once: each thing with its type and the settings it belongs to ---------- */
let INDEX = null;
let indexedFrom = -1;
function libraryIndex() {
  const cats = catsWithOwn(),
    size = cats.reduce((n, c) => n + c.items.length, 0);
  if (INDEX && indexedFrom === size) return INDEX;
  const placesOf = new Map();
  for (const env of ENVIRONMENTS)
    for (const what of ['things', 'beings'])
      for (const it of environmentItems(env, cats, what)) {
        if (!placesOf.has(it.asset)) placesOf.set(it.asset, []);
        const l = placesOf.get(it.asset);
        if (!l.includes(env.id)) l.push(env.id);
      }
  const items = [],
    seen = new Set();
  let n = 0;
  for (const c of cats)
    for (const it of c.items) {
      if (seen.has(it.asset)) continue;
      seen.add(it.asset);
      const cat = c.id.replace(/^px-/, ''),
        slug = it.asset.replace(/^[a-z]+:/, ''),
        title = it.title || readName(it.name, slug) || slug.replace(/-/g, ' '),
        type = typeOf({ slug, title, name: it.name, group: it.group || c.group, kind: it.kind, cat }),
        w = it.w || 16,
        hh = it.h || 16,
        words = `${title} ${it.name || ''} ${slug.replace(/-/g, ' ')} ${c.label || ''}`
          .toLowerCase()
          .split(/[^a-z0-9']+/)
          .filter(Boolean);
      items.push({
        n: n++,
        asset: it.asset,
        title: title[0].toUpperCase() + title.slice(1),
        lower: title.toLowerCase(),
        words: [...new Set(words)],
        group: it.group || c.group,
        cat,
        catLabel: (c.label || cat).replace(/^Ordinary:\s*/, ''),
        type,
        places: placesOf.get(it.asset) || [],
        w,
        h: hh,
        area: w * hh,
        size: w <= 16 && hh <= 24 ? 'small' : w >= 32 || hh >= 40 ? 'large' : 'medium',
        lib: it,
      });
    }
  INDEX = items;
  indexedFrom = size;
  return items;
}

/* a search: every word typed starts a word of the thing (a plural finds it too); the best first — the name itself
 * ends in the word ("lounge sofa" for "sofa"), then the name has the word, then anything else */
function search(items, q) {
  const qs = q
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
  if (!qs.length) return items;
  const out = [];
  for (const it of items) {
    let ok = true,
      score = 0;
    const tw = it.lower.split(/[^a-z0-9']+/);
    for (const w of qs) {
      if (!it.words.some((x) => x.startsWith(w))) {
        ok = false;
        break;
      }
      if (tw[tw.length - 1].startsWith(w)) score += 4;
      else if (tw.some((x) => x.startsWith(w))) score += 2;
    }
    if (ok) out.push([score, it]);
  }
  return out.sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map((x) => x[1]);
}

/* ---------- the browser ---------- */
export function openLibrary({ code = '', onPlace = () => {} } = {}) {
  const st = load();
  let q = '',
    list = [],
    shown = 0,
    sel = null,
    placed = 0;
  const all = libraryIndex();
  const typeName = new Map(TYPES.map((t) => [t.id, t.name])),
    groupOfType = new Map(TYPES.map((t) => [t.id, TYPE_GROUPS.find((g) => g.id === t.group)])),
    placeName = new Map(ENVIRONMENTS.map((e) => [e.id, e.name])),
    byAsset = new Map(all.map((it) => [it.asset, it]));

  /* the pictures of a thing for one of VIEWS: { url, w, h, mirror, sharp, own } — own: it has that very picture */
  const picFor = (it, key) => {
    const [, , view, used, k] = VIEWS.find((v) => v[0] === key) || VIEWS[0];
    const allPics = picturesOf(code, it.asset, st.fine);
    if (!allPics) return null;
    const own = k === '' || !!allPics.pics[k],
      p = pictureOf(code, it.asset, view, used, st.fine) || allPics.pics[''];
    const v = (it.lib && it.lib.v) || {};
    let w = p.w || it.w,
      hh = it.h;
    if (own && k && v[k]) [w, hh] = v[k];
    else if (!own && used && v.used) [w, hh] = v.used;
    return { url: p.url, w, h: hh, mirror: !!p.mirror, sharp: (p.res || 1) >= 8, own };
  };
  const hasView = (it, key) => {
    const k = (VIEWS.find((v) => v[0] === key) || VIEWS[0])[4];
    const allPics = picturesOf(code, it.asset);
    return !!allPics && (k === '' || !!allPics.pics[k]);
  };

  /* the picture of a card: pixel art grows by whole steps, so every pixel stays square */
  const zoom = () => ZOOMS[st.zoom] || ZOOMS[1];
  const cellW = () => 40 * zoom(),
    cellH = () => 40 * zoom();
  const scaleFor = (w, hh) => {
    const z = zoom();
    if (!st.fit) return z;
    const s = Math.min(cellW() / w, cellH() / hh);
    return s >= 1 ? Math.min(Math.floor(s), z * 3) : s;
  };
  const picNode = (it, key, scale) => {
    const p = picFor(it, key);
    if (!p) return h('span', { class: 'libnopic' }, '?');
    const s = scale || scaleFor(p.w, p.h);
    return h('img', {
      src: p.url,
      alt: '',
      loading: 'lazy',
      decoding: 'async',
      draggable: 'false',
      class: (p.mirror ? 'mirrored' : '') + (p.sharp ? ' sharp' : '') + (p.own ? '' : ' libstand'),
      style: `width:${Math.round(p.w * s)}px;height:${Math.round(p.h * s)}px`,
      title: p.own ? '' : 'It has no picture of its own for this: what it shows instead',
    });
  };

  /* ---------- what is on show ---------- */
  const inShelf = (it) => {
    if (st.mode === 'fav') return st.fav.includes(it.asset);
    if (st.mode === 'recent') return st.recent.includes(it.asset);
    if (st.mode === 'place' && st.place !== 'all' && !it.places.includes(st.place)) return false;
    if (st.mode === 'type' && st.place !== 'all' && !it.places.includes(st.place)) return false;
    if (st.type === 'all') return true;
    if (st.type.startsWith('group:')) return (groupOfType.get(it.type) || {}).id === st.type.slice(6);
    return it.type === st.type;
  };
  const filtered = () => {
    let l = all.filter((it) => st.size === 'all' || it.size === st.size);
    l = search(l, q); // (in the order of the search when there is one)
    return l;
  };
  const sorted = (l) => {
    if (q.trim() && st.sort === 'library') return l; // the best matches first
    if (st.mode === 'recent' && st.sort === 'library') return st.recent.map((a) => byAsset.get(a)).filter((it) => it && l.includes(it));
    const by = {
      name: (a, b) => a.lower.localeCompare(b.lower),
      big: (a, b) => b.area - a.area || a.n - b.n,
      small: (a, b) => a.area - b.area || a.n - b.n,
      library: (a, b) => a.n - b.n,
    }[st.sort];
    return l.slice().sort(by || ((a, b) => a.n - b.n));
  };

  /* ---------- the frame ---------- */
  const el = openOverlay(ID, {
    modal: true,
    class: 'overlay libov',
    onEscape: () => {
      if (q) {
        q = '';
        qBox.value = '';
        refresh();
      } else close();
    },
  });
  const close = () => {
    save(st);
    closeOverlay(ID);
  };
  const qBox = h('input', {
    type: 'search',
    class: 'libq',
    placeholder: 'Search everything: sofa, ghost, red door, fog harbour…',
    'aria-label': 'Search the picture library',
    enterkeyhint: 'search',
    oninput: () => {
      q = qBox.value;
      refresh();
    },
  });
  const side = h('nav', { class: 'libside', 'aria-label': 'Shelves' }),
    bar = h('div', { class: 'libbar' }),
    grid = h('div', { class: 'libgrid', role: 'listbox', 'aria-label': 'Things', tabindex: '0' }),
    more = h('div', { class: 'libmore' }),
    info = h('aside', { class: 'libinfo', 'aria-label': 'The chosen thing' }),
    count = h('span', { class: 'libcount' }),
    status = h('span', { class: 'libplaced', 'aria-live': 'polite' });
  const main = h('main', { class: 'libmain' }, bar, grid, more);
  el.replaceChildren(
    h(
      'div',
      { class: 'lib' },
      h(
        'header',
        { class: 'libtop' },
        h('b', { class: 'libtitle' }, 'Picture library'),
        count,
        qBox,
        status,
        h('button', { class: 'libclose', title: 'Back to the stage (Escape)', onclick: close }, 'Close'),
      ),
      h('div', { class: 'libbody' }, side, main, info),
    ),
  );

  /* ---------- the shelves: by type, by place, favourites, lately ---------- */
  const drawSide = (base) => {
    const counts = new Map(),
      countPlace = new Map(),
      countGroup = new Map();
    for (const it of base) {
      if (st.mode !== 'place' && (st.place === 'all' || it.places.includes(st.place))) {
        counts.set(it.type, (counts.get(it.type) || 0) + 1);
        const g = groupOfType.get(it.type);
        if (g) countGroup.set(g.id, (countGroup.get(g.id) || 0) + 1);
      }
      for (const p of it.places) countPlace.set(p, (countPlace.get(p) || 0) + 1);
    }
    const shelf = (label, n, on, click, extra = {}) =>
      h(
        'button',
        { class: 'libshelf' + (on ? ' on' : '') + (n ? '' : ' empty'), onclick: click, ...extra },
        h('span', {}, label),
        h('small', {}, String(n)),
      );
    const modes = h(
      'div',
      { class: 'libmodes', role: 'tablist' },
      [
        ['type', 'By type'],
        ['place', 'By place'],
      ].map(([m, label]) =>
        h(
          'button',
          {
            class: st.mode === m ? 'on' : '',
            role: 'tab',
            'aria-selected': String(st.mode === m),
            'data-mode': m,
            onclick: () => {
              st.mode = m;
              if (m === 'place' && st.place === 'all') st.place = ENVIRONMENTS[0].id;
              if (m === 'type') st.place = 'all';
              st.type = 'all';
              refresh(true);
            },
          },
          label,
        ),
      ),
    );
    const favs = st.fav.filter((a) => byAsset.has(a)),
      recent = st.recent.filter((a) => byAsset.has(a));
    const tops = h(
      'div',
      { class: 'libtops' },
      shelf('★ Favourites', favs.length, st.mode === 'fav', () => ((st.mode = 'fav'), (st.type = 'all'), refresh(true)), { 'data-shelf': 'fav' }),
      shelf('Put out lately', recent.length, st.mode === 'recent', () => ((st.mode = 'recent'), (st.type = 'all'), refresh(true)), {
        'data-shelf': 'recent',
      }),
    );
    let tree;
    if (st.mode === 'place') {
      tree = h(
        'div',
        { class: 'libtree' },
        h('h4', {}, 'Settings'),
        ENVIRONMENTS.map((e) =>
          shelf(e.name, countPlace.get(e.id) || 0, st.place === e.id, () => ((st.place = e.id), (st.type = 'all'), refresh(true)), {
            'data-place': e.id,
          }),
        ),
      );
    } else {
      tree = h(
        'div',
        { class: 'libtree' },
        shelf(
          'Everything',
          [...counts.values()].reduce((a, b) => a + b, 0),
          st.mode === 'type' && st.type === 'all',
          () => ((st.mode = 'type'), (st.type = 'all'), refresh(true)),
          { 'data-type': 'all' },
        ),
        TYPE_GROUPS.flatMap((g) => [
          h(
            'button',
            {
              class: 'libgroup' + (st.mode === 'type' && st.type === 'group:' + g.id ? ' on' : ''),
              'data-group': g.id,
              onclick: () => ((st.mode = 'type'), (st.type = 'group:' + g.id), refresh(true)),
            },
            h('span', {}, g.name),
            h('small', {}, String(countGroup.get(g.id) || 0)),
          ),
          ...g.types.map((t) =>
            shelf(
              t.name,
              counts.get(t.id) || 0,
              st.mode === 'type' && st.type === t.id,
              () => ((st.mode = 'type'), (st.type = t.id), refresh(true)),
              { 'data-type': t.id },
            ),
          ),
        ]),
      );
    }
    side.replaceChildren(modes, tops, tree);
  };

  /* ---------- the bar over the pictures ---------- */
  const select = (opts, value, onchange, label, attr) =>
    h(
      'select',
      { 'aria-label': label, title: label, onchange: (ev) => onchange(ev.target.value), ...attr },
      opts.map(([v, l]) => h('option', { value: v, selected: String(v) === String(value) }, l)),
    );
  const drawBar = (inPlace) => {
    const where =
      st.mode === 'fav'
        ? 'Favourites'
        : st.mode === 'recent'
          ? 'Put out lately'
          : [
              st.mode === 'place' ? placeName.get(st.place) : st.place !== 'all' ? placeName.get(st.place) : '',
              st.type === 'all'
                ? st.mode === 'place'
                  ? 'everything'
                  : 'Everything'
                : st.type.startsWith('group:')
                  ? (TYPE_GROUPS.find((g) => g.id === st.type.slice(6)) || {}).name
                  : typeName.get(st.type),
            ]
              .filter(Boolean)
              .join(' › ');
    const views = h(
      'div',
      { class: 'libviews', role: 'radiogroup', 'aria-label': 'Which picture' },
      VIEWS.map(([k, label], i) =>
        h(
          'button',
          {
            class: st.view === k ? 'on' : '',
            'data-view': k,
            role: 'radio',
            'aria-checked': String(st.view === k),
            title: `${label} (${i + 1})`,
            onclick: () => ((st.view = k), refresh()),
          },
          label,
        ),
      ),
    );
    const sizes = h(
      'div',
      { class: 'libzoom', role: 'radiogroup', 'aria-label': 'How big' },
      ZOOM_NAMES.map((n, i) =>
        h(
          'button',
          { class: st.zoom === i ? 'on' : '', 'data-zoom': i, title: `${n} pictures (+ and −)`, onclick: () => ((st.zoom = i), refresh()) },
          n[0],
        ),
      ),
      h(
        'button',
        {
          class: 'libfit' + (st.fit ? '' : ' on'),
          title: st.fit
            ? 'Each picture fills its square. Press to see them at their true size to one another'
            : 'At their true size to one another. Press to let each fill its square',
          onclick: () => ((st.fit = !st.fit), refresh()),
        },
        st.fit ? 'Fill squares' : 'True size',
      ),
      h(
        'button',
        {
          class: 'libfine' + (st.fine ? ' on' : ''),
          title: st.fine
            ? 'Things first drawn finer are shown as they were drawn (and put on the stage so). Press for even pixels, as all the art has'
            : 'Every picture has pixels of one size. Press to see the things first drawn finer as they were drawn',
          onclick: () => ((st.fine = !st.fine), save(st), refresh()),
        },
        st.fine ? 'Fine pictures ✓' : 'Fine pictures',
      ),
    );
    const row2 = h(
      'div',
      { class: 'libfilters' },
      select(SIZES, st.size, (v) => ((st.size = v), refresh()), 'Size', { class: 'libsize' }),
      select(SORTS, st.sort, (v) => ((st.sort = v), refresh()), 'Order', { class: 'libsort' }),
      st.mode === 'type' &&
        select(
          [['all', 'In any setting'], ...ENVIRONMENTS.map((e) => [e.id, 'In: ' + e.name])],
          st.place,
          (v) => ((st.place = v), refresh(true)),
          'Setting',
          { class: 'libplace' },
        ),
    );
    /* in a setting: its things by type, as chips with how many of each */
    const chips =
      st.mode === 'place'
        ? h(
            'div',
            { class: 'libchips' },
            h(
              'button',
              { class: st.type === 'all' ? 'on' : '', 'data-type': 'all', onclick: () => ((st.type = 'all'), refresh()) },
              `All ${inPlace.length}`,
            ),
            TYPES.filter((t) => inPlace.some((it) => it.type === t.id)).map((t) =>
              h(
                'button',
                { class: st.type === t.id ? 'on' : '', 'data-type': t.id, onclick: () => ((st.type = t.id), refresh()) },
                `${t.name} ${inPlace.filter((it) => it.type === t.id).length}`,
              ),
            ),
          )
        : null;
    bar.replaceChildren(
      ...[
        h(
          'div',
          { class: 'librow' },
          h('b', { class: 'libwhere' }, where || ''),
          h('span', { class: 'libn' }, `${list.length.toLocaleString('en')} ${list.length === 1 ? 'thing' : 'things'}`),
        ),
        h('div', { class: 'librow' }, views, sizes),
        row2,
        chips,
      ].filter(Boolean),
    );
  };

  /* ---------- the pictures ---------- */
  const card = (it) => {
    const b = h(
      'button',
      {
        class: 'libcard' + (sel === it ? ' libsel' : '') + (st.fav.includes(it.asset) ? ' fav' : ''),
        role: 'option',
        'aria-selected': String(sel === it),
        'data-asset': it.asset,
        title: `${it.title} — ${typeName.get(it.type)}. Double-click or Enter puts it on the stage`,
        onclick: () => choose(it),
        ondblclick: () => place(it, false),
      },
      h('span', { class: 'libpic', style: st.fit ? `height:${cellH()}px` : '' }, picNode(it, st.view)),
      h('span', { class: 'libname' }, it.title),
    );
    return b;
  };
  const drawMore = () => {
    const next = list.slice(shown, shown + CHUNK);
    grid.append(...next.map(card));
    shown += next.length;
    more.textContent =
      shown < list.length
        ? `Showing ${shown.toLocaleString('en')} of ${list.length.toLocaleString('en')} — scroll for more`
        : list.length
          ? ''
          : emptyText();
  };
  const emptyText = () =>
    st.mode === 'fav'
      ? 'No favourites yet: press ☆ on a thing (or F) to keep it here.'
      : st.mode === 'recent'
        ? 'What you put on the stage from here shows up here.'
        : q
          ? 'Nothing found. Fewer or other words?'
          : 'Nothing here with these filters.';
  const watcher = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && shown < list.length && drawMore(), {
    root: main,
    rootMargin: '600px',
  });
  watcher.observe(more);

  /* ---------- the chosen thing ---------- */
  const choose = (it, scroll = false) => {
    sel = it;
    for (const b of grid.querySelectorAll('.libcard.libsel')) (b.classList.remove('libsel'), b.setAttribute('aria-selected', 'false'));
    const b = it && grid.querySelector(`.libcard[data-asset="${CSS.escape(it.asset)}"]`);
    if (b) {
      b.classList.add('libsel');
      b.setAttribute('aria-selected', 'true');
      if (scroll) b.scrollIntoView({ block: 'nearest' });
    }
    drawInfo();
  };
  const drawInfo = () => {
    const it = sel;
    if (!it) {
      info.replaceChildren(
        h(
          'p',
          { class: 'dim libhint' },
          'Choose a thing to see all its pictures and where it belongs. Double-click or press Enter to put it on the stage.',
        ),
      );
      return;
    }
    const big = picFor(it, st.view) || picFor(it, 'front'),
      s = big ? Math.max(1, Math.min(8, Math.floor(Math.min(220 / big.w, 200 / big.h)))) : 4;
    const pics = VIEWS.filter(([k]) => k === 'front' || hasView(it, k));
    const fav = st.fav.includes(it.asset);
    info.replaceChildren(
      h('div', { class: 'libbig' }, picNode(it, st.view, s)),
      h('b', { class: 'libbigname' }, it.title),
      h(
        'div',
        { class: 'libviewsmall' },
        pics.map(([k, label]) =>
          h(
            'button',
            { class: st.view === k ? 'on' : '', title: label, 'data-view': k, onclick: () => ((st.view = k), refresh()) },
            picNode(it, k, Math.max(1, Math.min(3, Math.floor(40 / Math.max(it.w, it.h)) || 1))),
          ),
        ),
      ),
      h(
        'dl',
        { class: 'libfacts' },
        h('dt', {}, 'What it is'),
        h(
          'dd',
          {},
          h(
            'button',
            { class: 'linklike', onclick: () => ((st.mode = 'type'), (st.type = it.type), (st.place = 'all'), refresh(true)) },
            typeName.get(it.type),
          ),
          ` (${GROUP_OF[it.group] || 'Thing'})`,
        ),
        h('dt', {}, 'Size'),
        h('dd', {}, `${it.w} × ${it.h} (a person is 16 × 33)`),
        h('dt', {}, 'Pictures'),
        h('dd', {}, pics.map((v) => v[1]).join(', ') + (hasView(it, 'back') ? '' : '; its back is its front mirrored')),
        h('dt', {}, 'Found in'),
        h(
          'dd',
          { class: 'libplaces' },
          it.places.length
            ? it.places.map((p) =>
                h(
                  'button',
                  { class: 'linklike', onclick: () => ((st.mode = 'place'), (st.place = p), (st.type = 'all'), refresh(true)) },
                  placeName.get(p),
                ),
              )
            : h('span', { class: 'dim' }, it.catLabel),
        ),
      ),
      h(
        'div',
        { class: 'libacts' },
        h(
          'button',
          { class: 'primary libput', title: 'Put it on the stage and go back to it (Enter)', onclick: () => place(it, false) },
          'Put on stage',
        ),
        h(
          'button',
          { class: 'libputmore', title: 'Put it on the stage and stay in the library (Shift+Enter)', onclick: () => place(it, true) },
          'Put out, keep looking',
        ),
        h(
          'button',
          {
            class: 'libfav' + (fav ? ' on' : ''),
            title: fav ? 'No longer a favourite (F)' : 'Keep it with the favourites (F)',
            onclick: () => toggleFav(it),
          },
          fav ? '★ Favourite' : '☆ Favourite',
        ),
      ),
    );
  };
  const toggleFav = (it) => {
    st.fav = st.fav.includes(it.asset) ? st.fav.filter((a) => a !== it.asset) : [it.asset, ...st.fav];
    save(st);
    const b = grid.querySelector(`.libcard[data-asset="${CSS.escape(it.asset)}"]`);
    if (b) b.classList.toggle('fav', st.fav.includes(it.asset));
    drawSide(filtered());
    drawInfo();
  };
  const place = (it, stay) => {
    st.recent = [it.asset, ...st.recent.filter((a) => a !== it.asset)].slice(0, 60);
    save(st);
    onPlace(it.asset, { fine: st.fine }); // (with Fine pictures on, a thing drawn finer goes on the stage fine)
    placed++;
    status.textContent = `${it.title} is on the stage${placed > 1 ? ` (${placed} put out)` : ''}`;
    if (!stay) close();
    else drawSide(filtered());
  };

  /* ---------- drawing it all ---------- */
  const refresh = (toTop = false) => {
    const base = filtered();
    const inPlace = st.mode === 'place' ? base.filter((it) => it.places.includes(st.place)) : [];
    list = sorted(base.filter(inShelf));
    count.textContent = `${all.length.toLocaleString('en')} things in all`;
    drawSide(base);
    drawBar(inPlace);
    el.style.setProperty('--libcell', `${cellW()}px`);
    el.classList.toggle('libtrue', !st.fit);
    grid.replaceChildren();
    shown = 0;
    drawMore();
    if (toTop) main.scrollTop = 0;
    if (sel && !list.includes(sel)) sel = null;
    if (sel) choose(sel);
    else drawInfo();
    save(st);
  };

  /* ---------- the keyboard ---------- */
  const columns = () => {
    const cards = grid.children;
    if (cards.length < 2) return 1;
    const top = cards[0].offsetTop;
    let n = 0;
    while (n < cards.length && cards[n].offsetTop === top) n++;
    return Math.max(1, n);
  };
  const move = (by) => {
    if (!list.length) return;
    let i = sel ? list.indexOf(sel) : -1;
    i = Math.max(0, Math.min(list.length - 1, i < 0 ? 0 : i + by));
    while (i >= shown && shown < list.length) drawMore();
    choose(list[i], true);
  };
  el.addEventListener('keydown', (ev) => {
    if (!overlayOpen(ID)) return;
    const inField = ev.target === qBox || ev.target.tagName === 'SELECT';
    if (ev.key === '/' && !inField) {
      ev.preventDefault();
      qBox.focus();
      return;
    }
    if (inField && !['ArrowDown', 'Enter'].includes(ev.key)) return;
    if (ev.target === qBox && ev.key === 'ArrowDown') {
      ev.preventDefault();
      grid.focus();
      if (!sel) move(0);
      return;
    }
    const k = ev.key;
    if (k === 'ArrowRight') move(1);
    else if (k === 'ArrowLeft') move(-1);
    else if (k === 'ArrowDown') move(columns());
    else if (k === 'ArrowUp') move(-columns());
    else if (k === 'PageDown') move(columns() * 4);
    else if (k === 'PageUp') move(-columns() * 4);
    else if (k === 'Home') move(-list.length);
    else if (k === 'End') move(list.length);
    else if (k === 'Enter' && sel) place(sel, ev.shiftKey);
    else if ((k === 'f' || k === 'F') && sel) toggleFav(sel);
    else if (/^[1-6]$/.test(k)) ((st.view = VIEWS[Number(k) - 1][0]), refresh());
    else if (k === '+' || k === '=') ((st.zoom = Math.min(ZOOMS.length - 1, st.zoom + 1)), refresh());
    else if (k === '-') ((st.zoom = Math.max(0, st.zoom - 1)), refresh());
    else return;
    ev.preventDefault();
  });

  if (st.mode === 'place' && !placeName.has(st.place)) st.place = ENVIRONMENTS[0].id;
  if (st.type !== 'all' && !st.type.startsWith('group:') && !typeName.has(st.type)) st.type = 'all';
  refresh(true);
  setTimeout(() => qBox.focus({ preventScroll: true }));
  return el;
}

/** How many things the library holds (for the menu that opens it). */
export const libraryCount = () => PIXEL.reduce((n, c) => n + c.items.length, 0);
