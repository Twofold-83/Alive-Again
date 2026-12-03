/*
 * Story settings > The Player's controls: how the actions look in this adventure (settings.actionUi, see
 * shared/actionui.js) — the style, where the bar sits, its size and colours, whether the sentence line and the things
 * carried show in it, and which actions are offered, in what order and under what names. A live preview on top plays
 * like the real thing: pick an action, click the chest.
 */
import { h, taps } from '../../../core/dom.js';
import { glyphNode } from '../../../core/picture.js';
import {
  STYLES,
  STYLE,
  PLACES,
  THEMES,
  SIZES,
  VERB_LIST,
  DEFAULT_VERBS,
  MAX_VERBS,
  cleanActionUi,
  offeredVerbs,
  verbName,
} from '../../../shared/actionui.js';
import { buildBar, drawsBar } from '../../actionbar-parts.js';
import { fillCoin, fillMenu, coinRadius } from '../../actionbar-coin.js';
import { parse } from '../../actionbar-parser.js';

/* ---------- the preview: a small stage with two things, the bar where it sits ---------- */
const THINGS = [
  { id: 'chest', asset: 'p:chest', name: 'Old chest', x: 30, y: 70 },
  { id: 'door', asset: 'p:door', name: 'Door', x: 74, y: 52 },
];
const ITEMS = [
  { id: 'key', asset: 'p:key-brass-ornate', name: 'Brass key' },
  { id: 'letter', asset: 'p:letter', name: 'Letter' },
  { id: 'lantern', asset: 'p:lantern', name: 'Lantern' },
];
/** What the preview's Player has picked: kept while the screen is open (and across its redraws). */
const P = { verb: '', use: '', folder: '', done: null, typed: '', menu: null, hover: '' };

function preview(code, ui) {
  const box = h('div', { class: 'abprev', id: 'abPreview' });
  const draw = () => box.replaceChildren(...previewParts(code, ui, draw).filter(Boolean));
  draw();
  return box;
}
function previewParts(code, ui, redraw) {
  const verbs = offeredVerbs(ui),
    name = (v) => verbName(ui, v),
    item = (id) => ITEMS.find((i) => i.id === id);
  const line = () => {
    if (P.verb) return { text: `${name(P.verb)} ${P.hover || '…'}`, aim: true };
    if (P.use)
      return { text: `${name(P.verbUse || 'Use')} ${item(P.use).name} ${P.verbUse === 'Give' ? 'to' : 'with'} ${P.hover || '…'}`, aim: true };
    if (P.done) return { text: P.done, done: true };
    return { text: P.hover };
  };
  const set = (o) => {
    Object.assign(P, o);
    redraw();
  };
  const act = (v, t) => set({ verb: '', use: '', menu: null, hover: '', done: `${name(v)} ${t.name}` });
  /* a click on a thing of the little stage, as on the real one */
  const click = (t, ev) => {
    if (P.verb) return act(P.verb, t);
    if (P.use)
      return set({ done: `${name(P.verbUse || 'Use')} ${item(P.use).name} ${P.verbUse === 'Give' ? 'to' : 'with'} ${t.name}`, use: '', hover: '' });
    if (ui.style === 'coin' || ui.style === 'context') {
      const r = ev.currentTarget.parentElement.getBoundingClientRect();
      return set({ menu: { t, x: ev.clientX - r.left, y: ev.clientY - r.top } });
    }
    set({ done: '', hover: 'Pick an action first' });
  };
  const on = {
    verb: (v) => set({ verb: P.verb === v ? '' : v, use: '', menu: null }),
    folder: (f) => set({ folder: P.folder === f ? '' : f }),
    item: (id) => set({ use: P.use === id ? '' : id, verbUse: P.verb === 'Give' ? 'Give' : 'Use', verb: '' }),
    clear: () => set({ done: null }),
    bag: () => set({ done: null, hover: 'The inventory opens' }),
    type: (t) => (P.typed = t),
    parse(t) {
      const r = parse(t, {
        verbs,
        things: THINGS.map((x) => ({ id: x.id, e: x, names: [x.name] })),
        items: ITEMS.map((x) => ({ id: x.id, names: [x.name] })),
      });
      if (r.kind === 'none') return set({ done: null, hover: r.why });
      if (r.kind === 'walk') return set({ typed: '', done: `Walk to ${r.what.e.name}` });
      if (r.kind === 'verb' && !r.what) return set({ typed: '', verb: r.v });
      if (r.kind === 'verb') {
        P.typed = '';
        return act(r.v, r.what.e);
      }
      set({
        typed: '',
        done: `${name(r.v === 'Give' ? 'Give' : 'Use')} ${item(r.item.id).name} ${r.v === 'Give' ? 'to' : 'with'} ${r.what ? r.what.e.name : '…'}`,
      });
    },
  };
  const m = {
    ui,
    verbs,
    verb: P.verb,
    folder: P.folder,
    line: line(),
    items: ITEMS.map((i) => ({ ...i, on: P.use === i.id })),
    code,
    off: false,
    walked: false,
    things: THINGS.map((t) => t.name),
    typed: P.typed,
  };
  const stage = h(
    'div',
    { class: 'abpstage' + (P.verb || P.use ? ' aiming' : '') },
    THINGS.map((t) =>
      h(
        'button',
        {
          class: 'abpthing',
          'data-thing': t.id,
          style: `left:${t.x}%;top:${t.y}%`,
          title: t.name,
          onclick: (ev) => click(t, ev),
          onpointerenter: () => {
            if (P.verb || P.use || !P.done) {
              P.hover = t.name;
              const el = stage.closest('.abprev').querySelector('.abtext');
              if (el) el.textContent = line().text;
            }
          },
        },
        glyphNode(code, t.asset),
      ),
    ),
    h('span', { class: 'abphero' }, glyphNode(code, 'p:hero')),
  );
  if (P.menu && (ui.style === 'coin' || ui.style === 'context')) {
    const { t, x, y } = P.menu,
      list = verbs.filter((v) => v.v !== 'Walk'),
      el = h('div', { class: ui.style === 'coin' ? 'verbcoin abpcoin' : 'abpmenu', style: `left:${x}px;top:${y}px` });
    if (ui.style === 'coin') fillCoin(el, t.name, list, (v) => act(v, t), coinRadius(list.length, 34, 44), 34);
    else
      fillMenu(
        el,
        t.name,
        list,
        (v) => act(v, t),
        () => set({ menu: null }),
      );
    stage.append(el);
  }
  const bar = drawsBar(ui) ? buildBar(m, on) : null,
    minimal = ui.style === 'minimal';
  const tools = h(
    'div',
    { class: 'abptools' },
    h('small', { class: 'dim' }, 'With the tools:'),
    minimal
      ? h(
          'div',
          { class: 'abpmin' },
          h(
            'button',
            { class: 'grow' + (P.verb ? ' on' : ''), onclick: () => set({ folder: P.folder ? '' : 'open' }) },
            P.verb ? taps(`${name(P.verb)} — now click on the stage…`) : P.done || 'Actions',
          ),
          P.folder &&
            h(
              'div',
              { class: 'verbgrid' },
              verbs.map((x) => h('button', { class: P.verb === x.v ? 'on' : '', onclick: () => on.verb(x.v) }, x.name)),
            ),
        )
      : bar,
  );
  const place = minimal ? 'panel' : ui.place;
  return [
    h(
      'div',
      { class: `abplayout abp-${place}` },
      place === 'above' && bar,
      place === 'left' && bar,
      stage,
      place === 'right' && bar,
      place === 'below' && bar,
    ),
    place === 'panel' && tools,
  ];
}

/* ---------- the screen ---------- */
export function screenActionUi(kit) {
  const { p, c, S, code, head, doneBtn, note } = kit;
  head('The Player’s controls', 'How the actions look in this adventure. The preview plays: pick an action, click the chest.');
  const ui = cleanActionUi(S.settings.actionUi);
  let later = 0;
  /** A change: kept here at once (the preview follows) and sent to the server — now, or once the typing stops. */
  const put = (patch, { soon = true, redraw = true } = {}) => {
    Object.assign(ui, cleanActionUi(patch, ui));
    S.settings.actionUi = cleanActionUi(ui);
    clearTimeout(later);
    const send = () => c.send('settings', { actionUi: S.settings.actionUi });
    if (soon) send();
    else later = setTimeout(send, 500);
    if (redraw) c.redraw();
    else {
      const was = document.querySelector('#abPreview');
      if (was) was.replaceWith(preview(code, ui));
    }
  };
  const style = STYLE[ui.style];
  const btn = (attr, v, label, now, fn, props = {}) =>
    h('button', { [attr]: v, ...props, class: ((props.class || '') + (now ? ' on' : '')).trim(), onclick: fn }, label);

  /* the style */
  const styles = h(
    'div',
    { class: 'abstyles' },
    STYLES.map((s, i) =>
      btn(
        'data-abstyle',
        s.id,
        [h('b', {}, `${i + 1}. ${s.name}`), h('small', {}, s.blurb)],
        s.id === ui.style,
        () => {
          Object.assign(P, { verb: '', use: '', menu: null, hover: '', done: null }); // the preview starts over
          const places = STYLE[s.id].places;
          put({ style: s.id, place: ui.style !== 'minimal' && places.includes(ui.place) ? ui.place : places[0] });
        },
        { class: 'abstyle' },
      ),
    ),
  );
  /* the look of the bar: where, how big, which colours, what shows in it */
  const look =
    ui.style !== 'minimal' &&
    h(
      'div',
      { class: 'card', id: 'abLookCard' },
      h('h3', {}, 'The bar'),
      style.places.length > 1 &&
        h(
          'div',
          { class: 'row abplaces' },
          h('span', { class: 'dim small' }, 'Where'),
          PLACES.filter(([v]) => style.places.includes(v)).map(([v, l]) =>
            btn('data-abplace', v, l, ui.place === v, () => put({ place: v }), { class: 'grow' }),
          ),
        ),
      h(
        'div',
        { class: 'row' },
        h('span', { class: 'dim small' }, 'Size'),
        SIZES.map(([v, l]) => btn('data-absize', v, l, ui.size === v, () => put({ size: v }), { class: 'grow' })),
      ),
      h(
        'div',
        { class: 'abthemes' },
        THEMES.map(([v, l]) =>
          btn('data-abtheme', v, [h('span', { class: 'abswatch', 'data-theme': v }, h('i'), h('i'), h('i')), l], ui.theme === v, () =>
            put({ theme: v }),
          ),
        ),
      ),
      h(
        'label',
        { class: 'row' },
        h('input', { type: 'checkbox', id: 'abLineToggle', checked: ui.line, onchange: (ev) => put({ line: ev.target.checked }) }),
        h('span', {}, h('b', {}, 'Sentence line'), ' — says what will happen (“Use key with …”) and what was chosen'),
      ),
      h(
        'label',
        { class: 'row' },
        h('input', { type: 'checkbox', id: 'abInvToggle', checked: ui.inv, onchange: (ev) => put({ inv: ev.target.checked }) }),
        h('span', {}, h('b', {}, 'Things carried'), ' — in the bar, to pick and use on something'),
      ),
    );
  /* the actions: which, in what order, under what names */
  const list = ui.verbs,
    move = (i, d) => {
      const next = list.slice(),
        j = i + d;
      if (j < 0 || j >= next.length) return;
      [next[i], next[j]] = [next[j], next[i]];
      put({ verbs: next });
    };
  const rows = list.map((x, i) =>
    h(
      'div',
      { class: 'row abverbrow', 'data-abverb': x.v },
      h('span', { class: 'abword dim small', title: 'What the Director sees, and what clickable things answer to' }, x.v),
      h('input', {
        id: 'abName' + i,
        class: 'grow',
        maxlength: 16,
        value: x.name,
        'aria-label': `Name for ${x.v}`,
        oninput: (ev) => {
          list[i] = { v: x.v, name: ev.target.value };
          put({ verbs: list.map((y) => ({ v: y.v, name: y.name.trim() || y.v })) }, { soon: false, redraw: false });
        },
      }),
      h('button', { class: 'icon', title: 'Earlier', 'aria-label': 'Earlier', disabled: i === 0, onclick: () => move(i, -1) }, '▲'),
      h('button', { class: 'icon', title: 'Later', 'aria-label': 'Later', disabled: i === list.length - 1, onclick: () => move(i, 1) }, '▼'),
      h(
        'button',
        {
          class: 'icon',
          title: 'Do not offer it',
          'aria-label': 'Do not offer it',
          disabled: list.length < 2,
          onclick: () => put({ verbs: list.filter((y) => y.v !== x.v) }),
        },
        '✕',
      ),
    ),
  );
  const unused = VERB_LIST.map((x) => x[0]).filter((v) => !list.some((y) => y.v === v));
  const verbsCard = h(
    'div',
    { class: 'card', id: 'abVerbsCard' },
    h('h3', {}, 'The actions'),
    note(
      'Which actions are offered, in what order, and what they are called. A new name is only what the Player reads: you, and your clickable things, keep the action’s own word.',
    ),
    rows,
    unused.length > 0 &&
      list.length < MAX_VERBS &&
      h(
        'div',
        { class: 'chips wrap', id: 'abAdd' },
        h('span', { class: 'dim small' }, 'Add:'),
        unused.map((v) => h('button', { 'data-abadd': v, onclick: () => put({ verbs: [...list, { v, name: v }] }) }, '+ ' + v)),
      ),
    h(
      'div',
      { class: 'row' },
      style.verbs &&
        h(
          'button',
          { class: 'grow', id: 'abStyleVerbs', onclick: () => put({ verbs: style.verbs.map((v) => ({ v, name: verbName(ui, v) })) }) },
          `The ${style.name} set`,
        ),
      h(
        'button',
        { class: 'grow', id: 'abResetVerbs', onclick: () => put({ verbs: DEFAULT_VERBS.map((v) => ({ v, name: v })) }) },
        'Back to the usual ten',
      ),
    ),
  );
  p.append(
    h('div', { class: 'card', id: 'abPreviewCard' }, h('h3', {}, `Preview — ${style.name}`), preview(code, ui)),
    h('div', { class: 'card', id: 'abStyleCard' }, h('h3', {}, 'Style'), styles),
    look || '',
    verbsCard,
    doneBtn('', { back: true }),
  );
}
