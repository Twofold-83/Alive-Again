/*
 * Story settings > The Player's controls: the Player's whole screen in this adventure (settings.actionUi, see
 * shared/actionui.js) — the style of the actions, where the bar sits, its size, shape and colours (a theme, or three
 * colours of the Director's own, over the bar or over everything), the letters and their size, the stage's size and
 * frame, the side and width of the tools, the inventory (its name, how much it holds, its tiles, what shows on it),
 * and which actions are offered, in what order, under what names and pictures — with actions of the Director's own.
 * A live preview on top plays like the real thing: pick an action, click the chest.
 */
import { h, taps } from '../../../core/dom.js';
import { glyphNode } from '../../../core/picture.js';
import {
  STYLES,
  STYLE,
  PLACES,
  THEMES,
  SIZES,
  SHAPES,
  FONTS,
  TEXTS,
  STAGES,
  FRAMES,
  SIDES,
  PANELS,
  FOLDERS,
  ICONS,
  BAG_COLS,
  OWN_THEME,
  VERB_LIST,
  DEFAULT_VERBS,
  MAX_VERBS,
  cleanActionUi,
  offeredVerbs,
  verbName,
  fontFamily,
  ownColors,
} from '../../../shared/actionui.js';
import { MAX_INV } from '../../../shared/limits.js';
import { buildBar, drawsBar, pxIcon } from '../../actionbar-parts.js';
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
const P = { verb: '', use: '', folder: '', done: null, typed: '', menu: null, hover: '', iconFor: '' };

function preview(code, ui) {
  /* the letters the Player will read, here too */
  const fam = fontFamily(ui),
    box = h('div', { class: 'abprev', id: 'abPreview', 'data-font': ui.font, style: fam ? `--font:${fam};font-family:${fam}` : '' });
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
    { class: 'abpstage' + (P.verb || P.use ? ' aiming' : ''), 'data-frame': ui.frame },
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
  head(
    'The Player’s controls',
    'The Player’s screen in this adventure: the actions, the letters, the sizes, the colours, the inventory. The preview plays: pick an action, click the chest.',
  );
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
        { class: 'row' },
        h('span', { class: 'dim small' }, 'Buttons'),
        SHAPES.map(([v, l]) => btn('data-abshape', v, l, ui.shape === v, () => put({ shape: v }), { class: 'grow' })),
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
  /* a row of choices: a word, then one button for each */
  const choice = (word, list, attr, key) =>
    h(
      'div',
      { class: 'row abchoice' },
      h('span', { class: 'dim small' }, word),
      list.map(([v, l]) => btn(attr, v, l, ui[key] === v, () => put({ [key]: v }), { class: 'grow' })),
    );
  const check = (id, on, fn, strong, rest) =>
    h(
      'label',
      { class: 'row' },
      h('input', { type: 'checkbox', id, checked: on, onchange: (ev) => fn(ev.target.checked) }),
      h('span', {}, h('b', {}, strong), rest),
    );
  /* the colours: a theme, or three of the Director's own — over the bar, or over the Player's whole screen */
  const colour = (id, key, word) =>
    h(
      'label',
      { class: 'abcolour' },
      h('input', {
        type: 'color',
        id,
        value: ui.colors[key],
        oninput: (ev) => put({ colors: { ...ui.colors, [key]: ev.target.value } }, { soon: false, redraw: false }),
        onchange: (ev) => put({ colors: { ...ui.colors, [key]: ev.target.value } }),
      }),
      word,
    );
  const swatch = (v) =>
    h(
      'span',
      {
        class: 'abswatch',
        'data-theme': v,
        style: Object.entries(ownColors({ ...ui, theme: v }))
          .map(([k, x]) => `${k}:${x}`)
          .join(';'),
      },
      h('i'),
      h('i'),
      h('i'),
    );
  const colours = h(
    'div',
    { class: 'card', id: 'abColourCard' },
    h('h3', {}, 'Colours'),
    h(
      'div',
      { class: 'abthemes' },
      [...THEMES, [OWN_THEME, 'Your own']].map(([v, l]) => btn('data-abtheme', v, [swatch(v), l], ui.theme === v, () => put({ theme: v }))),
    ),
    ui.theme === OWN_THEME &&
      h(
        'div',
        { class: 'row abown', id: 'abOwn' },
        colour('abOwnBg', 'bg', 'Background'),
        colour('abOwnInk', 'ink', 'Letters'),
        colour('abOwnAcc', 'acc', 'What is picked'),
      ),
    check(
      'abSkinToggle',
      ui.skin,
      (on) => put({ skin: on }),
      'Over the whole screen',
      ' — the tools, the sheet and the inventory take these colours too, not only the bar',
    ),
    ui.style === 'minimal' && !ui.skin && note('The Minimal style has no bar: the colours show once they are over the whole screen.'),
  );
  /* the screen: the letters, their size, the stage, the tools */
  const screen = h(
    'div',
    { class: 'card', id: 'abScreenCard' },
    h('h3', {}, 'The screen'),
    note(`What ${S.names.player} looks at — yours stays as it is.`),
    h(
      'div',
      { class: 'abfonts' },
      FONTS.map(([v, l, fam]) =>
        btn('data-abfont', v, [h('b', {}, l), h('small', {}, 'The door creaks open…')], ui.font === v, () => put({ font: v }), {
          class: 'abfont',
          style: `font-family:${fam}, var(--font)`,
        }),
      ),
    ),
    choice('Letters', TEXTS, 'data-abtext', 'text'),
    choice('Stage', STAGES, 'data-abstage', 'stage'),
    choice('Frame', FRAMES, 'data-abframe', 'frame'),
    choice('Tools', SIDES, 'data-abside', 'side'),
    choice('Their width', PANELS, 'data-abpanel', 'panel'),
  );
  /* the inventory: what it is called, how much it holds, its tiles, what shows on its screen */
  const bag = ui.bag,
    putBag = (patch, how) => put({ bag: { ...ui.bag, ...patch } }, how),
    holds = [...new Set([4, 6, 8, 10, 12, 16, 20, MAX_INV, bag.max])].sort((a, b) => a - b);
  const bagCard = h(
    'div',
    { class: 'card', id: 'abBagCard' },
    h('h3', {}, 'The inventory'),
    h(
      'div',
      { class: 'row' },
      h('span', { class: 'dim small' }, 'Called'),
      h('input', {
        id: 'abBagTitle',
        class: 'grow',
        maxlength: 16,
        value: bag.title,
        'aria-label': 'What the inventory is called',
        oninput: (ev) => putBag({ title: ev.target.value }, { soon: false, redraw: false }),
      }),
      h('span', { class: 'dim small' }, 'Holds'),
      h(
        'select',
        { id: 'abBagMax', 'aria-label': 'How many things it holds', onchange: (ev) => putBag({ max: Number(ev.target.value) }) },
        holds.map((n) => h('option', { value: n, selected: n === bag.max }, `${n} things`)),
      ),
    ),
    h(
      'div',
      { class: 'row abchoice' },
      h('span', { class: 'dim small' }, 'Tiles'),
      BAG_COLS.map((n) =>
        btn('data-abcols', n, { 3: 'Big', 4: 'Medium', 5: 'Small', 6: 'Tiny' }[n], bag.cols === n, () => putBag({ cols: n }), { class: 'grow' }),
      ),
    ),
    check('abBagNames', bag.names, (on) => putBag({ names: on }), 'Names', ' — under every thing carried'),
    check(
      'abBagHands',
      bag.hands,
      (on) => putBag({ hands: on }),
      'Hands',
      ' — what is held in the left and the right, and the buttons to take a thing in hand',
    ),
    check('abBagStats', bag.stats, (on) => putBag({ stats: on }), 'Stats', ' — strength, speed and the rest'),
    check('abBagHero', bag.hero, (on) => putBag({ hero: on }), 'The hero', ' — large, in the middle'),
    check('abBagBtn', bag.btn, (on) => putBag({ btn: on }), 'A button with the tools', ' — without it, the bag in the bar (and the I key) opens it'),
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
  const offered = offeredVerbs(ui);
  const rows = list.flatMap((x, i) => [
    h(
      'div',
      { class: 'row abverbrow' + (x.own ? ' own' : ''), 'data-abverb': x.v },
      h(
        'button',
        {
          class: 'icon abiconbtn' + (P.iconFor === x.v ? ' on' : ''),
          'data-abicon': x.v,
          title: 'Its picture, in the styles that show pictures',
          'aria-label': `Picture for ${x.v}`,
          onclick: () => {
            P.iconFor = P.iconFor === x.v ? '' : x.v;
            c.redraw();
          },
        },
        pxIcon(offered[i].icon),
      ),
      h('span', { class: 'abword dim small', title: 'What the Director sees, and what clickable things answer to' }, x.v),
      h('input', {
        id: 'abName' + i,
        class: 'grow',
        maxlength: 16,
        value: x.name,
        'aria-label': `Name for ${x.v}`,
        oninput: (ev) => {
          list[i] = { ...x, name: ev.target.value };
          put({ verbs: list.map((y) => ({ ...y, name: y.name.trim() || y.v })) }, { soon: false, redraw: false });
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
    P.iconFor === x.v &&
      h(
        'div',
        { class: 'abicongrid', id: 'abIconGrid' },
        x.own &&
          h(
            'label',
            { class: 'abfolderpick' },
            'In the Folders style it goes under ',
            h(
              'select',
              {
                'data-abfolder': x.v,
                'aria-label': `Folder for ${x.v}`,
                onchange: (ev) => put({ verbs: list.map((y) => (y.v === x.v ? { ...y, folder: ev.target.value } : y)) }),
              },
              FOLDERS.map(([f, name]) => h('option', { value: f, selected: f === x.folder }, name)),
            ),
          ),
        ICONS.map((slug) =>
          h(
            'button',
            {
              class: 'icon' + (offered[i].icon === slug ? ' on' : ''),
              'data-abpick': slug,
              title: slug.replace(/-/g, ' '),
              onclick: () => {
                P.iconFor = '';
                put({ verbs: list.map((y) => (y.v === x.v ? { ...y, icon: slug } : y)) });
              },
            },
            pxIcon(slug),
          ),
        ),
      ),
  ]);
  /* an action of the Director's own: any word; a clickable thing can answer to it like to any other */
  const ownWord = h('input', {
      id: 'abOwnWord',
      class: 'grow',
      maxlength: 16,
      placeholder: 'An action of your own — “Sing to”, “Climb”…',
      'aria-label': 'An action of your own',
      onkeydown: (ev) => ev.key === 'Enter' && addOwn(),
    }),
    addOwn = () => {
      const v = ownWord.value.trim().slice(0, 16);
      if (!v) return ownWord.focus();
      if (list.some((y) => y.v.toLowerCase() === v.toLowerCase())) return c.toast('That action is there already');
      if (list.length >= MAX_VERBS) return c.toast(`No more than ${MAX_VERBS} actions`);
      put({ verbs: [...list, VERB_LIST.some((y) => y[0] === v) ? { v, name: v } : { v, name: v, own: true }] });
    };
  const unused = VERB_LIST.map((x) => x[0]).filter((v) => !list.some((y) => y.v === v));
  const verbsCard = h(
    'div',
    { class: 'card', id: 'abVerbsCard' },
    h('h3', {}, 'The actions'),
    note(
      'Which actions are offered, in what order, what they are called and what picture they have. A new name is only what the Player reads: you, and your clickable things, keep the action’s own word. An action of your own is one more word the Player can aim at anything — make a thing clickable to give it an answer.',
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
    h('div', { class: 'row', id: 'abOwnRow' }, ownWord, h('button', { id: 'abOwnAdd', onclick: addOwn }, '+ Add it')),
    h(
      'div',
      { class: 'row' },
      style.verbs &&
        h(
          'button',
          {
            class: 'grow',
            id: 'abStyleVerbs',
            onclick: () =>
              put({
                verbs: [...style.verbs.map((v) => ({ ...list.find((y) => y.v === v), v, name: verbName(ui, v) })), ...list.filter((y) => y.own)],
              }),
          },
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
    colours,
    screen,
    bagCard,
    verbsCard,
    doneBtn('', { back: true }),
  );
}
