/*
 * The Campaign Overview: everything about the campaign as a whole, on one full-screen bench — the map (build/map.js
 * draws into its Map tab), the title screen, the hero a story starts with, the settings and which of them are locked
 * in, the ways between scenes with their two ends, the endings a story can end on, the variables it keeps, and the
 * close-ups. Opened by the top bar's CAMPAIGN, the Director's menu (Campaign overview) and openOverview(c, tab).
 *
 * openOverview(c, tab) gets everything it needs from its caller (story/director.js showOverview):
 *   code, S()          the story, as this screen has it
 *   draft()            the stage being worked on (null when it is not the Director's turn)
 *   prep(), testing()  a campaign is being prepared (edits go into it at once) / tried out (a test changes nothing)
 *   map()              the map's own context (see build/map.js)
 *   info(), setInfo(info, later), maker(kind, onAsset)     the title screen and making a picture for it
 *   hero()             the campaign's hero: { asset, pose, ..., sheet }
 *   heroLook(after), heroSheet(), setHero(hero), heroFromStage()
 *   setting(patch), rules(patch), lock(key, on), rename(name), actionUi()  (the Player's controls: Story settings)
 *   mapOp(op), showWay(sceneId, exitId), benchable(sceneId), benchWhy(sceneId), editCloseup(id), chip()
 *   camp(patch)        a change of the campaign as a whole (campaignMeta: its endings, its variables...)
 *   liveVar(id), setVar(id, value, typing), varsNow()   a variable's value now (in the game being played or tested),
 *                      changed on the Director's turn as part of it (varsNow: whether it can be now; typing: not yet a
 *                      step of Undo)
 *   previewEnding(e)   the ending screen, for the Director only
 *   who(start)         the Player as a sentence names them: their name, or "the Player" ("The Player": at its start)
 *   toast(text), closed()
 */
import { h, $, rid, fill, clone, dropToast } from '../core/dom.js';
import { assetUrl } from '../core/catalog.js';
import { glyphNode } from '../core/picture.js';
import { segButtons, toggle, note, stepper, makeUi } from '../story/screens/ui.js';
import { openMap, closeMap, holdStory } from './map.js';
import { connected, LOCK_KEYS } from '../shared/campaign.js';
import { LAYERS, STORY_TYPES, PLAYER_MODES } from '../shared/rules.js';
import { ATTRS, ATTR_MIN, ATTR_MAX } from '../shared/stats.js';
import { STYLE, STYLES, cleanActionUi } from '../shared/actionui.js';
import { MOODS } from '../core/audio.js';
import { ENDING_KINDS, varOfKind } from '../shared/campaign.js';
import { MAX_ENDINGS, MAX_VARS } from '../shared/limits.js';
import { ask } from '../core/ask.js';

const O = { open: false, c: null, tab: 'map', sheetOpen: false, el: null, waits: false };
export const overviewOpen = () => O.open;
const tabs = () => [
  ['map', 'Map'],
  ['title', 'Title'],
  ['hero', 'Hero'],
  ['settings', 'Settings'],
  ['ways', 'Ways between scenes'],
  ['endings', 'Endings'],
  ['vars', 'Variables'],
  ...(O.c.S().rules.type === 'adventure' ? [['closeups', 'Close-ups']] : []),
];
const root = () => {
  let el = $('#overview');
  if (!el) document.body.append((el = h('div', { id: 'overview', class: 'bench', hidden: true })));
  return el;
};

/** Open the Overview on a tab ('map', 'title', 'hero', 'settings', 'ways', 'endings', 'vars', 'closeups'). */
export function openOverview(c, tab = 'map') {
  dropToast(); // (a note about the screen behind does not stay over this one)
  Object.assign(O, { c, open: true, sheetOpen: false });
  O.tab = tabs().some(([id]) => id === tab) ? tab : 'map';
  holdStory(true);
  const el = root();
  O.el = {
    head: h('header', {}),
    undo: h('span', { class: 'ovundo', role: 'status' }), // "↶ Undo" after a deletion, for a while (offerUndo)
    tabs: h('nav', { class: 'ovtabs', role: 'tablist' }),
    body: h('div', { class: 'ovbody' }),
  };
  el.replaceChildren(O.el.head, O.el.tabs, O.el.body);
  el.hidden = false;
  document.addEventListener('keydown', keys);
  draw();
  const first = $(`#ovTab-${O.tab}`);
  if (first) first.focus({ preventScroll: true });
}
/** The Player has ended their turn while the Overview covers the story (story/turn.js): the turn waits to be played
 * until the Director is back on the stage, and the head says so (`on`), whichever tab is open. */
export function turnWaits(on) {
  O.waits = !!on;
  if (O.open) drawHead();
}
/** Back to the story. */
export function closeOverview() {
  if (!O.open) return;
  flushLists();
  closeMap();
  dropUndo();
  O.open = false;
  holdStory(false);
  document.removeEventListener('keydown', keys);
  const el = root();
  el.hidden = true;
  el.replaceChildren();
  if (O.c.closed) O.c.closed();
}
/** A new state of the story arrived: the tab shows it, unless something is being typed in it (or it is the map, which
 * keeps itself up to date). */
export function refreshOverview() {
  if (!O.open || O.tab === 'map') return;
  const a = document.activeElement;
  if (a && O.el.body.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
  drawHead();
  drawBody();
}
function keys(ev) {
  if (ev.key !== 'Escape' || O.tab === 'map') return; // the map closes everything itself
  if (document.querySelector('#dollmaker:not([hidden])') || document.querySelector('.askov')) return; // (a question answers its own Escape)
  closeOverview();
}

/* ---------- "↶ Undo": a deletion made here can be taken back for a while ---------- */
let undo = null; // { back, t }
/** A deletion was made (`what` says which): for a while, "↶ Undo" in the head takes it back (`back()`). */
function offerUndo(what, back) {
  clearTimeout(undo && undo.t);
  undo = { back, t: setTimeout(dropUndo, 15000) };
  fill(
    O.el.undo,
    h('span', { class: 'dim small' }, what),
    h(
      'button',
      {
        id: 'ovUndo',
        title: 'Take it back',
        onclick: () => {
          const u = undo;
          dropUndo();
          if (u) u.back();
        },
      },
      '↶ Undo',
    ),
  );
}
function dropUndo() {
  if (undo) clearTimeout(undo.t);
  undo = null;
  if (O.el) O.el.undo.replaceChildren();
}
/** The Player as a sentence names them (`start`: at its start). */
const who = (start) => (O.c.who ? O.c.who(start) : O.c.S().names.player);
/** What a button that changes the stage says when it is not the Director's turn (one person playing both sides is the
 * Player now: their Director's turn is the one it waits for). */
const ownTurn = () => (O.c.S().hotseat ? 'On the Director’s turn' : 'Possible during your own turn');

/* ---------- drawing ---------- */
function draw() {
  drawHead();
  drawTabs();
  drawBody();
}
function drawHead() {
  const camp = O.c.S().camp || { name: '' };
  const name = h('input', {
    id: 'ovName',
    maxlength: 40,
    value: camp.name,
    title: 'The campaign’s name — type to rename it',
    'aria-label': 'The campaign’s name',
    onkeydown: (ev) => ev.key === 'Enter' && ev.target.blur(),
    onchange: (ev) => {
      const n = ev.target.value.trim().slice(0, 40);
      if (!n) return void (ev.target.value = camp.name);
      if (n !== camp.name) O.c.rename(n);
    },
  });
  fill(
    O.el.head,
    h(
      'button',
      { id: 'mapClose', class: 'primary', title: O.c.prep() ? 'Back to the stage (Esc)' : 'Back to the story (Esc)', onclick: closeOverview },
      '◀ Back',
      h('span', { class: 'wide' }, O.c.prep() ? ' to the stage' : ' to the story'), // (preparing, there is no story yet: the stage)
    ),
    h('b', { class: 'ovtitle' }, 'CAMPAIGN'),
    name,
    O.el.undo,
    O.waits &&
      !O.c.prep() &&
      h(
        'span',
        { id: 'ovTurn', class: 'ovturn', role: 'status' },
        h('span', {}, `${who(true)} has ended their turn`),
        h(
          'button',
          { id: 'ovWatch', class: 'primary', title: 'Their turn plays on the stage — your clock waits meanwhile', onclick: closeOverview },
          '◀ Watch it',
        ),
      ),
    h('span', { class: 'grow' }),
    O.c.testing() ? h('span', { class: 'dim small' }, 'A test changes nothing: all of this is back when it ends') : O.c.chip(),
  );
}
function drawTabs() {
  O.el.tabs.replaceChildren(
    ...segButtons(
      tabs().map(([id, label]) => [id, label, { id: 'ovTab-' + id, role: 'tab', 'aria-selected': String(id === O.tab) }]),
      O.tab,
      (id) => {
        if (id === O.tab) return;
        if (O.tab === 'map') closeMap();
        flushLists();
        dropToast(); // a note belongs to the tab it was made on
        O.tab = id;
        O.sheetOpen = false;
        drawTabs();
        drawBody();
      },
      { grow: false },
    ),
  );
}
function drawBody() {
  if (O.tab === 'map') {
    const at = h('div', { id: 'storymap', class: 'ovmap' });
    O.el.body.replaceChildren(at);
    openMap({ ...O.c.map(), closed: closeOverview, undoable: offerUndo, waits: ownTurn() }, at);
    return;
  }
  const page = { title: titleTab, hero: heroTab, settings: settingsTab, ways: waysTab, endings: endingsTab, vars: varsTab, closeups: closeupsTab }[
    O.tab
  ];
  const top = O.el.body.firstElementChild,
    keep = top && top.classList.contains('ovpage') ? top.scrollTop : 0;
  const el = h('div', { class: 'ovpage', id: 'ovPage-' + O.tab }, page());
  O.el.body.replaceChildren(el);
  el.scrollTop = keep; // a change on the page leaves it where it was
}
const card = (title, ...kids) => h('div', { class: 'card' }, h('h3', {}, title), ...kids);

/* ---------- Title ---------- */
/** The screen's kit for the shared widgets (story/screens/ui.js): the story, its pictures, the title screen. */
function uiKit() {
  const S = O.c.S(),
    kit = {
      c: { info: O.c.info, setInfo: O.c.setInfo, redraw: drawBody, maker: O.c.maker, toast: O.c.toast },
      S,
      code: O.c.code,
      d: O.c.draft() || S.scene,
      typed: (fn) => ({ oninput: (ev) => fn(ev.target.value) }),
    };
  return Object.assign(kit, makeUi(kit));
}
function titleTab() {
  return [
    titleCard(
      uiKit(),
      'Title screen of this campaign',
      'A story started from this campaign opens on this title, and the Player keeps the instructions in their side panel.',
    ),
  ];
}
/** A small picture of the title screen as the Player will see it. */
function titlePreview(code, info) {
  const has = info.title || info.text || info.image;
  return h(
    'div',
    {
      class: 'titleprev' + (info.image ? ' pic' : ''),
      id: 'titlePreview',
      style: info.image ? `background-image:linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.6)), url("${assetUrl(code, info.image)}")` : '',
    },
    has
      ? [!(info.image && info.onTop) && h('b', {}, info.title || 'A new story'), info.text && h('p', {}, info.text)]
      : h('small', { class: 'dim' }, 'No title screen: the story opens straight on the stage.'),
  );
}
/** How many letters a field holds of the most it may: "42 / 60", in the warning colour once it is full. */
function letters(max) {
  const n = h('small', { class: 'fieldcount' });
  n.show = (v) => {
    n.textContent = `${v.length} / ${max}`;
    n.classList.toggle('full', v.length >= max);
  };
  return n;
}
/**
 * Title, instructions, a picture of your own: the campaign's title screen. What is typed is sent a moment after the
 * typing stops; c.info() has it meanwhile, so a page drawn again in between shows every letter. `kit`: the widgets'
 * kit of the screen it is on (a Director's screen, or the Overview's).
 */
export function titleCard(kit, heading = 'Title screen and instructions', text = '') {
  const { c, code, pictureGrid } = kit;
  const was = c.info(),
    info = { title: was.title, text: was.text, image: was.image || '', onTop: !!was.onTop };
  let preview = titlePreview(code, info);
  const titleCount = letters(60),
    textCount = letters(800);
  titleCount.show(info.title || '');
  textCount.show(info.text || '');
  const typed = () => {
    const now = titlePreview(code, info); // the preview follows every letter
    preview.replaceWith(now);
    preview = now;
    c.setInfo({ ...info }, true);
  };
  const pick = (image) => {
    info.image = image;
    if (!image) info.onTop = false;
    c.setInfo({ ...info });
    c.redraw();
  };
  return h(
    'div',
    { class: 'card', id: 'titleCard' },
    h('h3', {}, heading),
    preview,
    h('input', {
      id: 'infoTitle',
      placeholder: 'Title of your story',
      maxlength: 60,
      value: info.title,
      oninput: (ev) => {
        info.title = ev.target.value;
        titleCount.show(info.title);
        typed();
      },
    }),
    titleCount,
    h(
      'textarea',
      {
        id: 'infoText',
        rows: 4,
        maxlength: 800,
        placeholder: 'A few lines for the Player: what the story is about, how to play, what the goal is…',
        oninput: (ev) => {
          info.text = ev.target.value;
          textCount.show(info.text);
          typed();
        },
      },
      info.text,
    ),
    textCount,
    h(
      'p',
      { class: 'dim small' },
      text || 'The Player sees this while you set the stage, the story opens on the title, and the instructions stay in their side panel.',
    ),
    /* a title card of your own: any picture you upload or draw fills the title screen */
    h('b', { class: 'actlab' }, 'Title picture'),
    pictureGrid({ id: 'titlePics', now: info.image, pick, none: { label: 'None' } }),
    info.image &&
      h(
        'label',
        { class: 'row' },
        h('input', {
          type: 'checkbox',
          checked: info.onTop,
          onchange: (ev) => {
            info.onTop = ev.target.checked;
            c.setInfo({ ...info });
            c.redraw();
          },
        }),
        h('span', {}, 'The picture already holds the title: do not write it over the picture'),
      ),
  );
}

/* ---------- Hero ---------- */
function heroTab() {
  const hero = O.c.hero(),
    prep = O.c.prep(),
    playing = !prep && !O.c.testing(),
    sheet = hero.sheet,
    attrs = sheet.attrs || {};
  const big = h('div', { class: 'ovhero' }, glyphNode(O.c.code, hero.asset, 'ovheropic'));
  const about = h(
    'div',
    { class: 'col grow' },
    h('b', { class: 'ovheroname' }, hero.name || `${who(true)}’s hero`),
    h(
      'div',
      { class: 'ovstats' },
      ATTRS.map(([k, label]) => h('span', { title: label }, h('small', { class: 'dim' }, label), h('b', {}, String(attrs[k] ?? 10)))),
    ),
    h(
      'p',
      { class: 'small' },
      sheet.inv.length ? `Carries: ${sheet.inv.map((i) => i.name).join(', ')}` : h('span', { class: 'dim' }, 'Carries nothing yet.'),
      sheet.points ? ` · ${sheet.points} points` : '',
    ),
  );
  return [
    h(
      'div',
      { class: 'card', id: 'heroCard' },
      h('h3', {}, 'The hero'),
      h('div', { class: 'row ovherorow' }, big, about),
      note(
        prep
          ? 'Every scene shows this hero, and a story started from this campaign begins with them — how they look, their stats and what they carry.'
          : 'A story started from this campaign begins with this hero. In this game the hero is the one on the stage: what happens to them in play stays in the game.',
      ),
      h(
        'div',
        { class: 'row' },
        h('button', { id: 'heroLook', class: 'grow', onclick: () => O.c.heroLook(drawBody) }, 'Change look'),
        h(
          'button',
          {
            id: 'heroSheet',
            class: 'grow' + (O.sheetOpen ? ' on' : ''),
            onclick: () => {
              O.sheetOpen = !O.sheetOpen;
              drawBody();
            },
          },
          'Starting stats and items',
        ),
      ),
      playing &&
        h(
          'button',
          {
            id: 'heroFromStage',
            title: 'The campaign’s hero becomes the hero as they are in this game now: their look, stats and items',
            onclick: () => O.c.heroFromStage().then(drawBody),
          },
          'Use the hero as they are now',
        ),
    ),
    O.sheetOpen && sheetCard(hero),
  ];
}
/** The starting sheet: the stats and items a story started from this campaign begins with (preparing, the sheet of the
 * hero on the stage: every scene shows that hero). */
function sheetCard(hero) {
  const sheet = hero.sheet,
    set = (next) => Promise.resolve(O.c.setSheet({ ...sheet, ...next })).then(() => O.open && drawBody());
  return h(
    'div',
    { class: 'card', id: 'heroSheetCard' },
    h('h3', {}, 'Starting stats and items'),
    ...ATTRS.map(([k, label, what]) => {
      const v = sheet.attrs[k] ?? 10;
      return stepper({
        label: h('span', { class: 'grow' }, h('b', {}, label), what && h('small', { class: 'dim' }, ' — ' + what)),
        value: v,
        'data-attr': k,
        decProps: { disabled: v <= ATTR_MIN },
        incProps: { disabled: v >= ATTR_MAX },
        dec: () => set({ attrs: { ...sheet.attrs, [k]: v - 1 } }),
        inc: () => set({ attrs: { ...sheet.attrs, [k]: v + 1 } }),
      });
    }),
    h('b', { class: 'actlab' }, 'Items'),
    sheet.inv.length
      ? sheet.inv.map((it) =>
          h(
            'div',
            { class: 'row' },
            glyphNode(O.c.code, it.asset, 'mini'),
            h('span', { class: 'grow' }, it.name),
            h('button', { title: 'Not in the starting items', onclick: () => set({ inv: sheet.inv.filter((x) => x !== it) }) }, '✕'),
          ),
        )
      : note(
          /* (the button's own words; a thing has it while the Inventory layer is on, which Free play starts without) */
          (O.c.S().rules.modules.inventory ? 'No items. Give' : 'No items. With the Inventory layer on (Settings), give') +
            (O.c.prep()
              ? ` the hero something on the stage (a thing’s tools: “Give to ${O.c.S().names.player}”).`
              : ' the hero something on the stage, then “Use the hero as they are now”.'),
        ),
  );
}

/* ---------- Settings ---------- */
const TIMES = [
  [0, 'No time limit'],
  [30, '30 seconds'],
  [60, '1 minute'],
  [90, '1½ minutes'],
  [120, '2 minutes'],
  [180, '3 minutes'],
  [300, '5 minutes'],
  [600, '10 minutes'],
];
function settingsTab() {
  const S = O.c.S(),
    prep = O.c.prep() || O.c.testing(),
    locks = (S.camp && S.camp.locks) || {},
    r = S.rules,
    st = S.settings,
    type = STORY_TYPES.find((t) => t.id === r.type) || STORY_TYPES[0];
  /** One setting: what it is, its control, and whether a story started from the campaign may change it. */
  const row = (key, label, control, what) => {
    const fixed = !prep && locks[key];
    return h(
      'div',
      { class: 'ovset' + (fixed ? ' fixed' : ''), 'data-setting': key },
      h('div', { class: 'col grow' }, h('b', {}, label), what && note(what), fixed && h('small', { class: 'lockednote' }, 'Locked by the campaign')),
      h('div', { class: 'ovctl' }, control(fixed)),
      LOCK_KEYS.includes(key) && lockBtn(key),
    );
  };
  const lockBtn = (key) => {
    const b = toggle({
      id: 'lock-' + key,
      on: !!locks[key],
      yes: 'Locked in',
      no: 'Not locked',
      title: prep ? 'Locked in: a story started from this campaign keeps this setting as it is here' : 'Locks are set where the campaign is prepared',
      onclick: () => O.c.lock(key, !locks[key]).then(drawBody),
    });
    b.classList.add('lockbtn');
    b.disabled = !prep;
    return b;
  };
  /** A setting the campaign locked cannot be changed here. */
  const off = (el, fixed) => {
    if (fixed) for (const b of [el, ...el.querySelectorAll('button, input, select')]) b.disabled = true;
    return el;
  };
  return [
    h(
      'div',
      { class: 'card', id: 'ovSettings' },
      h('h3', {}, 'Settings the campaign brings'),
      note(
        prep
          ? 'A story started from this campaign takes these settings. “Locked in”: that story cannot change it.'
          : 'This game’s settings. The ones the campaign locked in stay as they are.',
      ),
      row('type', 'Story type', () => h('span', {}, h('b', {}, type.label), h('small', { class: 'dim' }, ' — fixed')), type.hint),
      row(
        'modules',
        'Layers',
        (fixed) =>
          off(
            h(
              'div',
              { class: 'chips wrap' },
              LAYERS.map((m) =>
                h(
                  'button',
                  {
                    class: r.modules[m.id] ? 'on' : '',
                    title: m.hint,
                    'data-layer': m.id,
                    onclick: () => O.c.rules({ modules: { ...r.modules, [m.id]: !r.modules[m.id] } }).then(drawBody),
                  },
                  m.label,
                ),
              ),
            ),
            fixed,
          ),
        'Switched on and off at any time.',
      ),
      row(
        'player',
        `How ${who()} plays`,
        (fixed) =>
          off(
            h(
              'div',
              { class: 'chips wrap' },
              PLAYER_MODES.map((m) =>
                h(
                  'button',
                  {
                    class: r.player === m.id ? 'on' : '',
                    'data-pmode': m.id,
                    title: m.hint,
                    onclick: () => O.c.rules({ player: m.id }).then(drawBody),
                  },
                  m.label,
                ),
              ),
            ),
            fixed,
          ),
        (PLAYER_MODES.find((m) => m.id === r.player) || PLAYER_MODES[0]).hint,
      ),
      row('turnSeconds', 'Time per turn', (fixed) =>
        off(
          h(
            'select',
            { id: 'ovTime', onchange: (ev) => O.c.setting({ turnSeconds: Number(ev.target.value) }).then(drawBody) },
            TIMES.map(([v, l]) => h('option', { value: v, selected: st.turnSeconds === v }, l)),
          ),
          fixed,
        ),
      ),
      row(
        'actLine',
        'The orange line on top',
        (fixed) =>
          off(
            h(
              'label',
              { class: 'row' },
              h('input', {
                type: 'checkbox',
                id: 'ovActLine',
                checked: st.actLine !== false,
                onchange: (ev) => O.c.setting({ actLine: ev.target.checked }).then(drawBody),
              }),
              h('span', {}, 'Shown'),
            ),
            fixed,
          ),
        `What ${who()} did, written across the top of the stage.`,
      ),
      r.type === 'adventure' &&
        row(
          'actionUi',
          `${who(true)}’s controls`,
          (fixed) =>
            h(
              'div',
              { class: 'row' },
              h('span', {}, h('b', {}, (STYLE[cleanActionUi(st.actionUi).style] || STYLES[0]).name)),
              O.c.draft()
                ? h('button', { id: 'ovActionUi', disabled: !!fixed, onclick: () => O.c.actionUi() }, 'Choose how the actions look ▶')
                : h('small', { class: 'dim' }, ' — changed on your turn, in Story settings'),
            ),
          'How the actions look in this adventure: one “Actions” button, the classic verbs, a verb coin, typed commands…',
        ),
      row(
        'keepSets',
        'Changes on stages: kept',
        (fixed) =>
          off(
            h(
              'label',
              { class: 'row' },
              h('input', {
                type: 'checkbox',
                id: 'keepSets',
                checked: !!st.keepSets,
                onchange: (ev) => O.c.setting({ keepSets: ev.target.checked }).then(drawBody),
              }),
              h('span', {}, 'Kept when the story leaves a place'),
            ),
            fixed,
          ),
        'On: every place keeps what happened in it — a fridge left open is still open when the story comes back. Off: changes are undone when the story leaves a place.',
      ),
    ),
  ];
}

/* ---------- Ways between scenes ---------- */
const SHOW_KEY = 'tf.showArrive';
/** "Show arrival points" while directing: remembered on this device. */
export const showArrivals = () => localStorage.getItem(SHOW_KEY) === '1';
export const toggleArrivals = () => localStorage.setItem(SHOW_KEY, showArrivals() ? '0' : '1');
function waysTab() {
  const S = O.c.S(),
    scenes = S.scenes || [],
    can = !!O.c.draft(),
    prep = O.c.prep(),
    seen = new Set(),
    ways = [],
    loose = [];
  for (const a of scenes)
    for (const x of a.scene.exits || []) {
      if (seen.has(a.id + ':' + x.id)) continue;
      const b = connected(x) ? scenes.find((d) => d.id === x.to) : null,
        y = b && x.pair ? (b.scene.exits || []).find((e) => e.id === x.pair) : null;
      if (y && y.pair === x.id) {
        seen.add(b.id + ':' + y.id);
        ways.push([a, x, b, y]);
      } else loose.push([a, x, b]);
    }
  const onStage = (sceneId) => can && O.c.draft().sceneId === sceneId,
    /* the scene of an end can be shown with its exit's screen: preparing, any scene (it opens on the stage); while a
       story is played, the one on the stage — and any other on the workbench (not the one the Player is in) */
    showable = (sceneId) => prep || onStage(sceneId) || O.c.benchable(sceneId),
    /* why it cannot now (the Player is there, a battle is fought...): said on the button, which stays in sight */
    whyNot = (sceneId) => (showable(sceneId) ? '' : (O.c.benchWhy && O.c.benchWhy(sceneId)) || '');
  /** One end of a way: its sign, its lock, where whoever comes in through it stands (`noWayIn`: one way, nobody comes in
   * by it — it has no arrival point, as its exit's screen says). */
  const end = (sc, x, from, noWayIn = false) =>
    h(
      'div',
      { class: 'ovend', 'data-end': x.id },
      h(
        'div',
        { class: 'col grow' },
        h('b', {}, `In “${sc.name}”: ${x.label || 'Exit'}`),
        h('small', { class: 'dim' }, noWayIn ? `the way to “${from.name}”, no way back` : `the way in from “${from.name}”`),
      ),
      h(
        'div',
        { class: 'row wrap' },
        toggle({
          on: x.hidden,
          yes: 'Sign hidden',
          no: 'Sign shown',
          title: 'A hidden sign: the Player does not see it and cannot use it',
          onclick: () => edit(sc, x, { hidden: !x.hidden }),
        }),
        toggle({
          on: x.locked,
          yes: 'Locked',
          no: 'Unlocked',
          title: x.locked ? 'A locked way refuses the Player — press to unlock it' : 'Press to lock it: a locked way refuses the Player',
          onclick: () => edit(sc, x, { locked: !x.locked }),
        }),
        noWayIn
          ? h(
              'span',
              { class: 'dim small ovarrive', title: `One way: nobody comes into “${sc.name}” from “${from.name}” by it` },
              'Arrival: none, one way',
            )
          : x.arrive
            ? h(
                'button',
                {
                  class: 'on',
                  title: 'Arrivals through it stand where the mark was put — press to have them stand beside the sign',
                  onclick: () => edit(sc, x, { arrive: null }),
                },
                'Arrival: set ✕',
              )
            : h('span', { class: 'dim small ovarrive' }, 'Arrival: beside the sign'),
        (showable(sc.id) || whyNot(sc.id)) &&
          h(
            'button',
            {
              disabled: !showable(sc.id),
              title: !showable(sc.id)
                ? whyNot(sc.id)
                : prep || onStage(sc.id)
                  ? 'The scene on the stage, with this exit’s screen: drag its arrival mark there'
                  : `On the workbench, with this exit’s screen — ${who()} sees nothing of it until you save it`,
              onclick: () => O.c.showWay(sc.id, x.id),
            },
            'Show on stage',
          ),
      ),
    );
  const edit = (sc, x, fields) => {
    if (O.c.mapOp({ op: 'end', id: sc.id, exitId: x.id, fields })) drawBody();
  };
  return [
    h(
      'div',
      { class: 'card ovwide', id: 'ovWays' }, // (across the page, above the ways: not stretched beside the first)
      h('h3', {}, `Ways between scenes (${ways.length})`),
      note(
        'Each way has an end in both scenes: a sign the Player can see or not, a lock, and the spot where whoever comes in through it arrives. Arrival points count only when the story travels.',
      ),
      toggle({
        id: 'showArrive',
        on: showArrivals(),
        yes: 'Arrival points shown on the stage while directing',
        no: 'Show arrival points on the stage while directing',
        title: 'In Preparation they are always shown; while directing, only with this on (or while an exit’s screen is open)',
        onclick: () => {
          toggleArrivals();
          O.c.repaint();
          drawBody();
        },
      }),
    ),
    ...ways.map(([a, x, b, y]) => {
      const one = y.hidden && y.locked;
      return h(
        'div',
        { class: 'card ovway', 'data-way': x.id },
        h(
          'div',
          { class: 'row' },
          h(
            'b',
            { class: 'grow', title: one ? `One way: from “${a.name}” to “${b.name}”, no way back` : 'A way in both directions' },
            `${a.name} ${one ? '→' : '⇄'} ${b.name}`,
          ),
          ...segButtons(
            [
              ['both', 'Both ways', { title: `A way back from “${b.name}” too` }],
              ['one', 'One way', { title: `No way back: the end in “${b.name}” is hidden and locked` }],
            ],
            one ? 'one' : 'both',
            (v) => {
              if (O.c.mapOp({ op: 'link', from: a.id, exit: { ...x }, to: b.id, back: v, far: rid() })) drawBody();
            },
            { grow: false },
          ),
          h(
            'button',
            {
              class: 'danger',
              title: 'Remove this way: its end in both scenes',
              onclick: async () => {
                if (
                  !(await ask(`Remove the way between “${a.name}” and “${b.name}”? Its sign goes from both scenes.`, {
                    yes: 'Remove',
                    no: 'Keep it',
                    danger: true,
                  }))
                )
                  return;
                const ends = [
                  { id: a.id, exit: clone(x) },
                  { id: b.id, exit: clone(y) },
                ];
                if (!O.c.mapOp({ op: 'unlink', id: a.id, exitId: x.id })) return;
                offerUndo(`The way between “${a.name}” and “${b.name}” is removed`, () => O.c.mapOp({ op: 'restore', ends }) && O.open && drawBody());
                if (O.open) drawBody();
              },
            },
            'Remove',
          ),
        ),
        end(a, x, b, one),
        end(b, y, a),
      );
    }),
    !ways.length && card('No ways yet', note('Connect two scenes on the map, or choose where an exit leads in its screen.')),
    loose.length > 0 &&
      h(
        'div',
        { class: 'card', id: 'ovSigns' },
        h('h3', {}, `One-way signs (${loose.length})`),
        note('Signs with no end in the scene they lead to: the Player can go through them, there is no way back.'),
        ...loose.map(([a, x, b]) =>
          h(
            'div',
            { class: 'row' },
            h('span', { class: 'grow' }, `“${a.name}”: ${x.label || 'Exit'} → ${b ? b.name : x.to ? 'a scene that is gone' : 'nowhere yet'}`),
            h(
              'button',
              {
                class: 'danger',
                onclick: () => {
                  if (O.c.mapOp({ op: 'unlink', id: a.id, exitId: x.id })) drawBody();
                },
              },
              'Remove',
            ),
          ),
        ),
      ),
  ];
}

/* ---------- the campaign's lists: its endings, its variables ---------- */
const work = {}, // a list being changed here, until the story has it: { endings, vars }
  timers = {};
/** The campaign's endings or variables as this screen has them (with the changes not sent yet): a copy to change. */
const listOf = (key) => clone(work[key] || (O.c.S().camp || {})[key] || []);
/** The list changed: sent now — or, while typing (`later`), once the typing stops. The page is drawn again after a
 * change made with a press. */
function setList(key, list, later = false) {
  work[key] = list;
  clearTimeout(timers[key]);
  const go = async () => {
    timers[key] = 0;
    const sent = work[key];
    if (!sent) return;
    await O.c.camp({ [key]: sent });
    if (work[key] === sent) delete work[key]; // (a change made meanwhile is a list of its own: it goes next)
    if (!later && O.open && !typingHere()) drawBody(); // (never under the pointer of someone typing in the next field)
  };
  if (later) timers[key] = setTimeout(go, 700);
  else go();
}
/** Something is being typed on the page: drawing it again would take the field away. */
function typingHere() {
  const a = document.activeElement;
  return !!a && !!O.el && O.el.body.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
}
/** Whatever is still being typed goes now (the Overview closes, or another tab opens). */
function flushLists() {
  for (const key of Object.keys(timers))
    if (timers[key]) {
      clearTimeout(timers[key]);
      timers[key] = 0;
      const sent = work[key];
      if (sent) O.c.camp({ [key]: sent }).then(() => work[key] === sent && delete work[key]);
    }
}

/* ---------- Endings ---------- */
const KIND_NAMES = { good: 'Good', bad: 'Bad', plain: 'Plain' };
function endingsTab() {
  const list = listOf('endings'),
    sel = list.find((e) => e.id === O.endSel) || null,
    full = list.length >= MAX_ENDINGS;
  const change = (fn, later) => {
    const l = listOf('endings'),
      e = l.find((x) => x.id === O.endSel);
    if (!e) return;
    fn(e);
    setList('endings', l, later);
  };
  const add = () => {
    const l = listOf('endings'),
      e = { id: rid(), name: `Ending ${l.length + 1}`, title: '', text: '', image: '', mood: '', kind: 'plain' };
    O.endSel = e.id;
    setList('endings', [...l, e]);
  };
  const swatch = (e) =>
    e.image ? h('img', { class: 'ovthumb', src: assetUrl(O.c.code, e.image), alt: '' }) : h('i', { class: `ovthumb endswatch ${e.kind}` });
  return [
    h(
      'div',
      { class: 'card', id: 'ovEndings' },
      h(
        'div',
        { class: 'row' },
        h('h3', { class: 'grow' }, `Endings (${list.length})`),
        h(
          'button',
          {
            id: 'endNew',
            class: 'primary',
            disabled: full,
            title: full ? `A campaign has ${MAX_ENDINGS} endings at most` : 'A new ending',
            onclick: add,
          },
          '＋ Ending',
        ),
      ),
      note(
        `How the story can end: a screen of its own — a picture, a title, words, a tune. A step ends the story on one (Mood → Ending), so does a way out that leads to it (an exit’s “Leads to”), or End the story in Story settings. ${who(true)} sees an ending only once the story has ended on it.`,
      ),
      ...list.map((e) =>
        h(
          'div',
          { class: 'row myroom keptrow ovending' + (e.id === O.endSel ? ' on' : ''), 'data-ending': e.id },
          swatch(e),
          h(
            'span',
            { class: 'grow keptname' },
            h('b', {}, e.name),
            h('small', { class: 'dim' }, `${KIND_NAMES[e.kind]}${e.title ? ` · “${e.title}”` : ''}`),
          ),
          h(
            'button',
            {
              class: e.id === O.endSel ? 'on' : '',
              onclick: () => {
                flushLists();
                O.endSel = e.id === O.endSel ? '' : e.id;
                drawBody();
              },
            },
            e.id === O.endSel ? 'Editing' : 'Edit',
          ),
        ),
      ),
      !list.length && note('No endings yet: a story then ends plainly, with “The End.”'),
    ),
    sel && endingCard(sel, change),
  ];
}
function endingCard(e, change) {
  const kit = uiKit();
  return h(
    'div',
    { class: 'card', id: 'endEditor' },
    h('h3', {}, `Ending: ${e.name}`),
    h('small', { class: 'dim' }, 'Its name in your lists'),
    h('input', {
      id: 'endName',
      maxlength: 40,
      value: e.name,
      oninput: (ev) => {
        const name = ev.target.value || 'Ending';
        change((x) => (x.name = name), true);
        /* the list and the heading follow, in place: drawing the page again would take the next field from under the pointer */
        const b = $(`.ovending[data-ending="${e.id}"] b`),
          head = $('#endEditor h3');
        if (b) b.textContent = name;
        if (head) head.textContent = `Ending: ${name}`;
      },
    }),
    h('small', { class: 'dim' }, 'The title on the screen'),
    h('input', {
      id: 'endTitle',
      maxlength: 60,
      placeholder: '“You made it out”',
      value: e.title,
      oninput: (ev) => change((x) => (x.title = ev.target.value), true),
    }),
    h('small', { class: 'dim' }, 'The words, typed out under it'),
    h(
      'textarea',
      {
        id: 'endText',
        rows: 4,
        maxlength: 600,
        placeholder: 'The words, typed out on the screen…',
        oninput: (ev) => change((x) => (x.text = ev.target.value), true),
      },
      e.text,
    ),
    h(
      'div',
      { class: 'row', id: 'endKind' },
      h('span', { class: 'dim small' }, 'Tint'),
      ...segButtons(
        ENDING_KINDS.map((k) => [k, KIND_NAMES[k], { 'data-kind': k, title: { good: 'Warm', bad: 'Cold', plain: 'No tint' }[k] }]),
        e.kind,
        (k) => change((x) => (x.kind = k)),
      ),
    ),
    h('b', { class: 'actlab' }, 'Picture'),
    kit.pictureGrid({ id: 'endPics', now: e.image, pick: (img) => change((x) => (x.image = img)), none: { label: 'None' } }),
    h(
      'label',
      { class: 'row' },
      h('span', { class: 'dim small' }, 'Music'),
      h(
        'select',
        { id: 'endMood', class: 'grow', onchange: (ev) => change((x) => (x.mood = ev.target.value === 'm:none' ? '' : ev.target.value)) },
        MOODS.map((m) => h('option', { value: m.id, selected: (e.mood || 'm:none') === m.id }, m.name)),
      ),
    ),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'endPreview', class: 'grow', title: 'The ending screen — only you see it', onclick: () => O.c.previewEnding(e) }, 'Preview'),
      h(
        'button',
        {
          id: 'endDelete',
          class: 'danger',
          onclick: async () => {
            if (
              !(await ask(`Delete the ending “${e.name}”? A way out that leads to it leads nowhere then.`, {
                yes: 'Delete',
                no: 'Keep it',
                danger: true,
              }))
            )
              return;
            const all = listOf('endings'),
              at = all.findIndex((x) => x.id === e.id),
              was = all[at];
            if (!was) return;
            O.endSel = '';
            setList(
              'endings',
              all.filter((x) => x.id !== e.id),
            );
            offerUndo(`The ending “${e.name}” is deleted`, () => {
              const now = listOf('endings');
              if (now.some((x) => x.id === was.id) || now.length >= MAX_ENDINGS) return;
              now.splice(Math.min(at, now.length), 0, was);
              O.endSel = was.id;
              setList('endings', now);
            });
          },
        },
        'Delete',
      ),
    ),
  );
}

/* ---------- Variables ---------- */
const KINDS = [
  ['num', 'Number'],
  ['flag', 'Yes / no'],
  ['text', 'Text'],
];
function varsTab() {
  const list = listOf('vars'),
    prep = O.c.prep(),
    full = list.length >= MAX_VARS,
    can = O.c.varsNow(); // the values now: changed on the Director's turn, as part of it
  const change = (id, fn, later) => {
    const l = listOf('vars'),
      v = l.find((x) => x.id === id);
    if (!v) return;
    fn(v);
    setList('vars', l, later);
  };
  /** A value of a variable of this kind: a yes / no switch (the page follows), or a number or text field — what is
   * typed is kept as it is typed (`set(value, true)`), and the page is left as it is, so the next field stays where the
   * pointer goes. */
  const valueControl = (v, value, id, set, off) =>
    v.kind === 'flag'
      ? toggle({ id, on: !!value, yes: 'Yes', no: 'No', onclick: () => !off && set(!value, false) })
      : h('input', {
          id,
          class: 'varval',
          type: v.kind === 'num' ? 'number' : 'text',
          maxlength: 60,
          disabled: !!off,
          value: value ?? '',
          oninput: (ev) => set(v.kind === 'num' ? Number(ev.target.value) || 0 : ev.target.value, true),
          onchange: (ev) => set(v.kind === 'num' ? Number(ev.target.value) || 0 : ev.target.value, false),
        });
  return [
    h(
      'div',
      { class: 'card', id: 'ovVars' },
      h(
        'div',
        { class: 'row' },
        h('h3', { class: 'grow' }, `Variables (${list.length})`),
        h(
          'button',
          {
            id: 'varNew',
            class: 'primary',
            disabled: full,
            title: full ? `A campaign keeps ${MAX_VARS} variables at most` : 'A new variable',
            onclick: () =>
              setList('vars', [...listOf('vars'), { id: rid(), name: `Variable ${list.length + 1}`, kind: 'num', value: 0, show: false }]),
          },
          '＋ Variable',
        ),
      ),
      note(
        `What the story keeps count of — gold, a key found, a name — for you, for dialogues, and (if shown) for ${who()}, who sees them just above their controls. A story started from the campaign begins with the starting values.`,
      ),
      !list.length && note('None yet.'),
    ),
    ...list.map((v) => {
      const now = prep ? undefined : O.c.liveVar(v.id);
      return h(
        'div',
        { class: 'card ovvar', 'data-var': v.id },
        h(
          'div',
          { class: 'row' },
          h('input', {
            id: `var-${v.id}-name`,
            class: 'grow',
            maxlength: 24,
            value: v.name,
            title: 'Its name',
            oninput: (ev) => change(v.id, (x) => (x.name = ev.target.value || 'Variable'), true),
          }),
          ...segButtons(
            KINDS.map(([k, l]) => [k, l, { 'data-kind': k }]),
            v.kind,
            (k) =>
              change(v.id, (x) => {
                x.kind = k;
                x.value = varOfKind(k, x.value);
              }),
            { grow: false },
          ),
          h(
            'button',
            {
              class: 'danger',
              title: 'Delete it',
              onclick: async () => {
                if (!(await ask(`Delete the variable “${v.name}”?`, { yes: 'Delete', no: 'Keep it', danger: true }))) return;
                const all = listOf('vars'),
                  at = all.findIndex((x) => x.id === v.id),
                  was = all[at];
                if (!was) return;
                setList(
                  'vars',
                  all.filter((x) => x.id !== v.id),
                );
                offerUndo(`The variable “${v.name}” is deleted`, () => {
                  const now = listOf('vars');
                  if (now.some((x) => x.id === was.id) || now.length >= MAX_VARS) return;
                  now.splice(Math.min(at, now.length), 0, was);
                  setList('vars', now);
                });
              },
            },
            '✕',
          ),
        ),
        h(
          'div',
          { class: 'row wrap ovvarvals' },
          h('span', { class: 'dim small' }, 'Starting value'),
          valueControl(v, v.value, `var-${v.id}-start`, (x, typing) => change(v.id, (y) => (y.value = varOfKind(y.kind, x)), typing)),
          !prep && h('span', { class: 'dim small' }, 'Now'),
          !prep &&
            valueControl(
              v,
              now,
              `var-${v.id}-now`,
              (x, typing) => {
                O.c.setVar(v.id, x, typing);
                if (!typing && v.kind === 'flag') drawBody();
              },
              !can,
            ),
          !prep && !can && h('small', { class: 'dim' }, 'Change it on your turn'),
          h('span', { class: 'grow' }),
          toggle({
            id: `var-${v.id}-show`,
            on: v.show,
            yes: `Shown to ${who()}`,
            no: `Not shown to ${who()}`,
            onclick: () => change(v.id, (x) => (x.show = !x.show)),
          }),
        ),
      );
    }),
  ];
}

/* ---------- Close-ups ---------- */
function closeupsTab() {
  const S = O.c.S(),
    list = S.closeups || [],
    can = !!O.c.draft();
  return [
    h(
      'div',
      { class: 'card', id: 'ovCloseups' },
      h(
        'div',
        { class: 'row' },
        h('h3', { class: 'grow' }, `Close-ups (${list.length})`),
        h(
          'button',
          {
            id: 'cuOvNew',
            class: 'primary',
            disabled: !can,
            title: can ? 'A new close-up, in the close-up maker' : ownTurn(),
            onclick: () => O.c.newCloseup(),
          },
          '＋ Close-up',
        ),
      ),
      note(`Pictures to investigate: a thing on a stage opens one, and ${who()} looks closer at what is in it.`),
      list.length
        ? list.map((cu) =>
            h(
              'div',
              { class: 'row myroom ovcu' },
              cu.image ? h('img', { class: 'ovthumb', src: assetUrl(O.c.code, cu.image), alt: '' }) : h('i', { class: 'ovthumb' }),
              h(
                'span',
                { class: 'grow' },
                h('b', {}, cu.name || 'Close-up'),
                h('small', { class: 'dim' }, ` ${cu.things.length} thing${cu.things.length === 1 ? '' : 's'} · ${(cu.spots || []).length} hot spots`),
              ),
              h('button', { disabled: !can, title: can ? 'Edit it' : ownTurn(), onclick: () => O.c.editCloseup(cu.id) }, 'Edit'),
              !O.c.prep() &&
                !O.c.testing() &&
                h(
                  'button',
                  { title: 'This close-up, as this game has it, into the campaign in your library', onclick: () => O.c.closeupToCampaign(cu) },
                  'Save to campaign',
                ),
            ),
          )
        : note(can ? 'None yet: “＋ Close-up” makes one.' : 'None yet: make one on your turn, with “＋ Close-up”.'),
    ),
  ];
}
