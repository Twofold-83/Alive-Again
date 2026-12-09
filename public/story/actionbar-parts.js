/*
 * The action bar, drawn: one function per style, from the controls the Director chose (settings.actionUi) and a
 * model of what the bar shows now. Nothing here reads or changes the story: the Player's bar (story/actionbar.js) and
 * the Director's preview (screens/story/actionui.js) both hand in a model and what each press does.
 *
 *   model = { ui, verbs, verb, folder, line: { text, done, aim, free }, items: [{ id, asset, name, on }], code, off,
 *             walked, things: [names in view], typed, live }
 *   on    = { verb(v), folder(f), item(id), clear(), bag(), parse(text), type(text) } — type: the command being typed
 */
import { h } from '../core/dom.js';
import { glyphNode } from '../core/picture.js';
import { FOLDERS, BAG_ICON, STYLE, BAG, ownColors } from '../shared/actionui.js';

/** A library picture as an icon. */
export const pxIcon = (slug) => h('img', { class: 'abpx', src: `px/${slug}.png`, alt: '', draggable: 'false' });

/** What the Director calls the inventory. */
const bagTitle = (m) => (m.ui.bag && m.ui.bag.title) || BAG.title;

/** A word with the letter that picks it on a keyboard underlined. */
function keyed(name, key) {
  const i = key ? name.toLowerCase().indexOf(key) : -1;
  return i < 0 ? name : [name.slice(0, i), h('u', {}, name[i]), name.slice(i + 1)];
}
function verbButton(x, m, on, { icon = false, cap = true } = {}) {
  return h(
    'button',
    {
      class: 'abverb' + (icon ? ' abicon' : '') + (m.verb === x.v ? ' on' : ''),
      'data-verb': x.v,
      title: x.key ? `${x.name} (${x.key.toUpperCase()})` : x.name,
      'aria-label': x.name,
      'aria-pressed': m.verb === x.v ? 'true' : 'false',
      disabled: m.off || (x.v === 'Walk' && m.walked),
      onclick: () => on.verb(x.v),
    },
    icon ? [pxIcon(x.icon), cap && h('span', { class: 'abcap' }, x.name)] : keyed(x.name, x.key),
  );
}
const verbRow = (m, on, cls) =>
  h(
    'div',
    { class: 'abverbs ' + cls },
    m.verbs.map((x) => verbButton(x, m, on)),
  );

/** The sentence line: what will happen, and — once chosen — what was chosen, with a ✕ to take it back. */
function sentence(m, on) {
  const l = m.line || {};
  return h(
    'div',
    { class: 'abline' + (l.done ? ' done' : '') + (l.aim ? ' aim' : '') + (l.free ? ' free' : ''), 'aria-live': 'polite' },
    h('span', { class: 'abtext' }, l.text || ''),
    l.done &&
      !m.off &&
      h('button', { class: 'abclear', title: 'Do not do this after all', 'aria-label': 'Do not do this after all', onclick: on.clear }, '✕'),
  );
}
/** The things carried, as slots (n: at least this many, empty ones fill the rest), and the bag that opens them all. */
function slots(m, on, n = 0, bag = true) {
  const list = m.items.map((it) =>
    h(
      'button',
      {
        class: 'abslot' + (it.on ? ' on' : ''),
        'data-item': it.id,
        title: it.name,
        'aria-label': it.name,
        disabled: m.off,
        onclick: () => on.item(it.id),
      },
      glyphNode(m.code, it.asset),
    ),
  );
  for (let i = list.length; i < n; i++) list.push(h('span', { class: 'abslot empty' }));
  return h(
    'div',
    { class: 'abinv' },
    h('div', { class: 'abslots' }, list),
    bag &&
      h(
        'button',
        { class: 'abbag', title: bagTitle(m), 'aria-label': bagTitle(m), disabled: m.off && !m.items.length, onclick: on.bag },
        pxIcon(BAG_ICON),
      ),
  );
}
const withLine = (m, on) => m.ui.line && sentence(m, on);
const withInv = (m, on, n, bag) => m.ui.inv && slots(m, on, n, bag);

/* ---------- the styles ---------- */
const DRAW = {
  folders(m, on) {
    const folders = FOLDERS.map(([f, name]) => [f, name, m.verbs.filter((x) => x.folder === f)]).filter((f) => f[2].length),
      open = folders.find((f) => f[0] === m.folder);
    return [
      withLine(m, on),
      h(
        'div',
        { class: 'abfolders' },
        folders.map(([f, name, vs]) =>
          vs.length === 1
            ? verbButton({ ...vs[0], name: vs[0].name }, m, on) // one action in it: the tab is the action
            : h(
                'button',
                {
                  class: 'abfolder' + (open && open[0] === f ? ' open' : '') + (vs.some((x) => x.v === m.verb) ? ' has' : ''),
                  'data-folder': f,
                  'aria-expanded': open && open[0] === f ? 'true' : 'false',
                  disabled: m.off,
                  onclick: () => on.folder(f),
                },
                name,
              ),
        ),
      ),
      open &&
        h(
          'div',
          { class: 'abverbs abopen' },
          open[2].map((x) => verbButton(x, m, on)),
        ),
      withInv(m, on, 0),
    ];
  },
  grid: (m, on) => [withLine(m, on), h('div', { class: 'abbody' }, verbRow(m, on, 'ab3'), withInv(m, on, 8))],
  wide: (m, on) => [withLine(m, on), verbRow(m, on, 'ab3 abwide'), withInv(m, on, 10)],
  coin: (m, on) => strip(m, on),
  context: (m, on) => strip(m, on),
  icons(m, on) {
    const held = m.items.find((it) => it.on);
    return [
      h(
        'div',
        { class: 'abicons' },
        m.verbs.map((x) => verbButton(x, m, on, { icon: true })),
        m.ui.inv && [
          h(
            'button',
            {
              class: 'abheld' + (held ? ' on' : ''),
              title: held ? held.name : 'Nothing in hand',
              disabled: m.off || !held,
              onclick: () => held && on.item(held.id),
            },
            held ? glyphNode(m.code, held.asset) : h('span', { class: 'abcap' }, '—'),
            h('span', { class: 'abcap' }, held ? held.name : 'In hand'),
          ),
          h(
            'button',
            { class: 'abbag abicon', title: bagTitle(m), disabled: m.off && !m.items.length, onclick: on.bag },
            pxIcon(BAG_ICON),
            h('span', { class: 'abcap' }, 'Bag'),
          ),
        ],
      ),
      withLine(m, on),
    ];
  },
  row: (m, on) => [withLine(m, on), h('div', { class: 'abbody' }, verbRow(m, on, 'abrow'), withInv(m, on, 0))],
  side: (m, on) => [withLine(m, on), verbRow(m, on, 'abcol'), withInv(m, on, 4)],
  parser(m, on) {
    const field = h('input', {
      id: m.live ? 'abParse' : null, // the Player's own: typing goes on where it was when the bar is drawn again
      class: 'abparse',
      type: 'text',
      maxlength: 80,
      value: m.typed || '',
      placeholder: m.off ? 'Wait for your turn…' : 'Type what to do — “use key on chest”',
      disabled: m.off,
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      enterkeyhint: 'go',
      'aria-label': 'What to do',
      oninput: (ev) => on.type(ev.target.value),
      onkeydown: (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          on.parse(ev.target.value);
        }
      },
    });
    /* a chip writes its word into the command: an action starts it over, a thing or an item comes after it */
    const add = (word, kind) => {
      const t = field.value.trim(),
        verb = m.verbs.find((x) => t.toLowerCase().startsWith(x.name.toLowerCase())),
        rest = verb ? t.slice(verb.name.length).trim() : t;
      let out;
      if (kind === 'verb') out = word + ' ';
      else if (!t) out = word;
      else if (verb && rest && !/\s(on|with|to)$/i.test(t)) out = `${t} ${verb.v === 'Give' ? 'to' : 'on'} ${word}`;
      else out = `${t} ${word}`;
      field.value = out;
      on.type(out);
      if (matchMedia('(pointer: fine)').matches) field.focus(); // on a phone the keyboard stays down: the chips are for not typing
    };
    const chip = (word, cls, props = {}) => h('button', { class: 'abchip ' + cls, disabled: m.off, ...props, onclick: () => add(word, cls) }, word);
    return [
      withLine(m, on),
      h(
        'div',
        { class: 'abprompt' },
        h('span', { class: 'abcaret' }, '>'),
        field,
        h('button', { class: 'abgo', disabled: m.off, onclick: () => on.parse(field.value) }, 'Do it'),
      ),
      h(
        'div',
        { class: 'abchips' },
        m.verbs.map((x) => chip(x.name, 'verb', { 'data-verb': x.v })),
        m.things.length > 0 && h('span', { class: 'absep' }),
        m.things.map((t) => chip(t, 'thing')),
        m.ui.inv && m.items.length > 0 && h('span', { class: 'absep' }),
        m.ui.inv && m.items.map((it) => chip(it.name, 'item')),
      ),
    ];
  },
};
/** A style without a bar of actions: the sentence line and the things carried, if the Director wants them. */
function strip(m, on) {
  if (!m.ui.line && !m.ui.inv) return [];
  return [h('div', { class: 'abbody' }, withLine(m, on), withInv(m, on, 0))];
}

/** Does this style draw anything at all with these controls? (A coin or a context menu with no line and no items: no.) */
export const drawsBar = (ui) => ui.style !== 'minimal' && !(STYLE[ui.style].strip && !ui.line && !ui.inv);

/** The bar for these controls and this model. */
export function buildBar(m, on) {
  const ui = m.ui;
  return h(
    'div',
    {
      class: `abar ab-${ui.style} ab-at-${ui.place}` + (m.off ? ' off' : ''),
      'data-style': ui.style,
      'data-theme': ui.theme,
      'data-size': ui.size,
      'data-shape': ui.shape,
      style: Object.entries(ownColors(ui))
        .map(([k, v]) => `${k}:${v}`)
        .join(';'),
    },
    (DRAW[ui.style] || (() => []))(m, on),
  );
}
