/*
 * Save / Load: every save and every load, in one place (opened by the top bar's SAVE, the Director's menu and
 * openSaveLoad(c, tab)). Tabs: This stage (Save Scene to Campaign, its variations, the campaign's stages), Rooms, Cast
 * (set-ups of the campaign and of the library, characters, the shelf), Places (scenes with the ways between them),
 * Campaigns, Games, Files (export and import). The library is the device's (core/kept.js); nothing is replaced without
 * asking ("Replace “X”? Replace / Keep both"), and during a test nothing is written to it.
 *
 * openSaveLoad(c, tab) gets everything it needs from its caller (story/director.js showSaveLoad):
 *   code, S(), draft() (null unless it is the Director's turn), prep(), testing(), selected()
 *   stage()                    the stage as a place (no steps)
 *   saveScene()                Save Scene to Campaign
 *   putPlace(scene)            a saved place (a room, a variation) on the stage: the hero stays
 *   addThings(things)          things on the stage (new ids, ties kept, at their places)
 *   addScenes(scenes, what)    scenes with the ways among them onto the map (as many as fit)
 *   mapOp(op), open(doc), bringPictures(ids), setCamp(patch), campaign, saveGame(name), gameSave(name),
 *   start(entry, how), resume(save, mode), campaignFile(), chip(), toast(text), closed()
 *   bench(), prepare(id), benchWhyNot(id), useLater(id, how)   the workbench (story/bench.js): what is open there, putting
 *                              a scene on it, why one cannot go there, a copy kept for later into the campaign or forgotten
 */
import { h, $, rid, download, day, fill, dropToast } from '../core/dom.js';
import { renderStage, dropStage } from '../stage/render.js';
import { glyphNode } from '../core/picture.js';
import {
  kept,
  keptSpace,
  keptSafe,
  keptWhere,
  getPictures,
  savedGame,
  campaignEntry,
  freeName,
  backupAll,
  backupCount,
  restoreAll,
} from '../core/kept.js';
import { keepRoom, keepCast, keepPlace, keepGame, keepFromFile, keepCampaignFile, filePictures } from '../story/library.js';
import { segButtons, note, toggle } from '../story/screens/ui.js';
import { keptRow } from './overlay.js';
import { ask } from '../core/ask.js';
import { keepsGames, setKeepsGames } from '../story/autosave.js';
import { safeCode } from '../core/safe.js';
import { cleanCampaign, cleanCastSets, picsOf, connected } from '../shared/campaign.js';
import { cleanMapScenes, cleanAssets } from '../shared/save.js';
import { newScene } from '../shared/scene-model.js';
import { cleanScene } from '../shared/scene-schema.js';
import { MAX_VARIANTS } from '../shared/limits.js';
import { SCENARIOS } from './scenarios.js';

const SL = {
  open: false,
  c: null,
  tab: 'stage',
  ask: null,
  typed: {}, // names being typed, kept while the page is drawn again
  castOne: false,
  castWhere: 'camp',
  play: '',
  picked: null,
  file: null,
  el: null,
};
export const saveLoadOpen = () => SL.open;
const TABS = [
  ['stage', 'This stage'],
  ['rooms', 'Rooms'],
  ['cast', 'Cast'],
  ['places', 'Places'],
  ['campaigns', 'Campaigns'],
  ['games', 'Games'],
  ['files', 'Files'],
];
const NOT_IN_TEST = 'Not during a test — a test changes nothing';
/** What a button that changes the stage says when it is not the Director's turn (one person playing both sides is the
 * Player now: their Director's turn is the one it waits for). */
const ownTurn = () => (SL.c.S().hotseat ? 'On the Director’s turn' : 'Possible during your own turn');
/** Why a campaign cannot be loaded into this story now ('' when it can): a story being played takes one on the Director's
 * own turn (server/campaign.js actCampaignLoad). */
const loadWhy = () => {
  const S = SL.c.S();
  return SL.c.prep() || (S.whose === 'director' && !S.ended) ? '' : S.ended ? 'The story has ended' : ownTurn();
};
const root = () => {
  let el = $('#saveload');
  if (!el) document.body.append((el = h('div', { id: 'saveload', class: 'bench', hidden: true })));
  return el;
};

/** Open Save / Load on a tab ('stage', 'rooms', 'cast', 'places', 'campaigns', 'games', 'files'). */
export function openSaveLoad(c, tab = 'stage') {
  dropToast(); // (a note about the screen behind does not stay over this one)
  Object.assign(SL, { c, open: true, ask: null, typed: {}, play: '', picked: null, file: null });
  SL.tab = TABS.some(([id]) => id === tab) ? tab : 'stage';
  const el = root();
  SL.el = { head: h('header', {}), tabs: h('nav', { class: 'ovtabs', role: 'tablist' }), body: h('div', { class: 'ovbody' }) };
  el.replaceChildren(SL.el.head, SL.el.tabs, SL.el.body);
  el.hidden = false;
  document.addEventListener('keydown', keys);
  draw();
  const first = $(`#slTab-${SL.tab}`);
  if (first) first.focus({ preventScroll: true });
}
export function closeSaveLoad() {
  if (!SL.open) return;
  SL.open = false;
  document.removeEventListener('keydown', keys);
  const el = root();
  el.hidden = true;
  el.replaceChildren();
  dropThumbs();
  if (SL.c.closed) SL.c.closed();
}
/** A new state of the story arrived: the tab shows it, unless something is being typed in it. */
export function refreshSaveLoad() {
  if (!SL.open) return;
  const a = document.activeElement;
  if (a && SL.el.body.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
  drawHead();
  drawBody();
}
function keys(ev) {
  if (ev.key === 'Escape' && !document.querySelector('#dollmaker:not([hidden])')) closeSaveLoad();
}

/* ---------- drawing ---------- */
function draw() {
  drawHead();
  drawTabs();
  drawBody();
}
function drawHead() {
  const safe = h('span', { class: 'dim small', id: 'slSafe' }, '');
  fill(
    SL.el.head,
    h(
      'button',
      { id: 'slClose', class: 'primary', title: 'Back to the story (Esc)', onclick: closeSaveLoad },
      '◀ Back',
      h('span', { class: 'wide' }, ' to the story'),
    ),
    h('b', { class: 'ovtitle' }, 'SAVE / LOAD'),
    h('span', { class: 'grow' }),
    safe,
    SL.c.testing() ? null : SL.c.chip(),
  );
  /* how safely this device keeps the library, and how much it holds */
  Promise.all([keptSpace(), keptSafe()]).then(([space, sure]) => {
    const mb = space.used ? ` · ${(space.used / 1048576).toFixed(1)} MB used` : '';
    safe.textContent = safeCode()
      ? `Kept on this device and copied to the server${mb}`
      : keptWhere() === 'local'
        ? 'This browser keeps very little: export files'
        : sure
          ? `Kept safely on this device${mb}`
          : `This browser may clear it if space runs low — export a file to be safe${mb}`;
  });
}
function drawTabs() {
  SL.el.tabs.replaceChildren(
    ...segButtons(
      TABS.map(([id, label]) => [id, label, { id: 'slTab-' + id, role: 'tab', 'aria-selected': String(id === SL.tab) }]),
      SL.tab,
      (id) => tabTo(id),
      { grow: false },
    ),
  );
}
function tabTo(id) {
  dropToast();
  SL.tab = id;
  SL.ask = null;
  SL.play = '';
  drawTabs();
  drawBody();
}
function drawBody() {
  const page = { stage: stageTab, rooms: roomsTab, cast: castTab, places: placesTab, campaigns: campaignsTab, games: gamesTab, files: filesTab }[
    SL.tab
  ];
  const top = SL.el.body.firstElementChild,
    keep = top ? top.scrollTop : 0;
  const el = h('div', { class: 'ovpage', id: 'slPage-' + SL.tab }, page());
  SL.el.body.replaceChildren(el);
  el.scrollTop = keep;
}
const when = (at) => (at ? day(at) : '');
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
/** A small picture of a scene, drawn as the map draws its scenes (kept while the scene stays as it is). */
const thumbs = new Map();
function sceneThumb(scene, row = '') {
  if (!scene) return h('i', { class: 'ovthumb' });
  /* (`row`: which row it is for — two rows showing the same place each get a picture of their own) */
  const key = JSON.stringify([row, scene.backdrop, scene.level, scene.entities, scene.drawing, scene.dark, scene.weather]),
    had = thumbs.get(key);
  if (had) return had;
  const el = h('div', { class: 'stage thumb ovthumb' });
  renderStage(el, { ...scene, narration: '', action: '', ask: null, exits: [] }, { code: SL.c.code, names: SL.c.S().names, seeHidden: true });
  thumbs.set(key, el);
  return el;
}
function dropThumbs() {
  for (const el of thumbs.values()) dropStage(el);
  thumbs.clear();
}
/** A few of a cast's things, side by side. */
const castThumb = (things) => h('span', { class: 'ovthumb castthumb' }, ...things.slice(0, 3).map((e) => glyphNode(SL.c.code, e.asset, 'mini')));
const fileName = (name, kind) =>
  `${
    String(name || 'Teller and Told')
      .replace(/[^\w -]+/g, '')
      .trim() || 'Teller and Told'
  }.${kind}.json`;
/** Library writes are refused during a test (nothing of a test is kept). */
const lockedInTest = (btn) => {
  if (SL.c.testing()) Object.assign(btn, { disabled: true, title: NOT_IN_TEST });
  return btn;
};
const btn = (label, onclick, props = {}) => h('button', { ...props, onclick }, label);
/** A name being typed: it stays when the page is drawn again (another choice was made meanwhile). */
const nameField = (id, placeholder, value = '') =>
  h('input', { id, class: 'grow', maxlength: 40, placeholder, value: SL.typed[id] ?? value, oninput: (ev) => (SL.typed[id] = ev.target.value) });
/** What was typed in a name field (cut to size); the field starts empty again after a save. */
const typedName = (id, or = '') => {
  const v =
    String(SL.typed[id] || '')
      .trim()
      .slice(0, 40) || or;
  delete SL.typed[id];
  return v;
};
/** Forget something kept, after asking. */
const forget = (list, item, what = item.name) =>
  btn(
    '✕',
    async () => {
      if (await ask(`Forget “${what}”? It is deleted from this device.`, { yes: 'Forget it', no: 'Keep it', danger: true }))
        kept[list].remove(item.id).then(drawBody);
    },
    { class: 'danger', title: 'Forget it' },
  );
/**
 * Saving under a name another one has: asked first — Replace “X”? [Replace] [Keep both]. `go(name, existing)` saves
 * (existing: the one to replace, or null).
 */
function named(list, name, go, id = '') {
  const same = kept[list].all().find((x) => x.name === name) || (id && kept[list].get(id)); // (a campaign: or the one it was kept as)
  if (!same) return go(name, null);
  SL.ask = { list, name, go, same };
  drawBody();
}
/** The question "Replace “X”?", where the save was asked for. */
function askCard() {
  const a = SL.ask;
  if (!a) return null;
  const both = freeName(a.list, a.name);
  return h(
    'div',
    { class: 'card askname', id: 'nameAsk' },
    h('b', {}, `Replace “${a.same.name}”?`),
    note(
      a.same.name === a.name
        ? `There is one of that name already. Keep both, and the new one is called “${both}”.`
        : `It is in your library already, as “${a.same.name}”. Keep both, and the new one is called “${both}”.`,
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'askReplace',
          class: 'danger grow',
          onclick: () => {
            SL.ask = null;
            a.go(a.name, a.same);
          },
        },
        'Replace',
      ),
      h(
        'button',
        {
          id: 'askBoth',
          class: 'primary grow',
          onclick: () => {
            SL.ask = null;
            a.go(both, null);
          },
        },
        'Keep both',
      ),
      h(
        'button',
        {
          class: 'grow',
          onclick: () => {
            SL.ask = null;
            drawBody();
          },
        },
        'Cancel',
      ),
    ),
  );
}

/* ================= This stage ================= */
function stageTab() {
  const S = SL.c.S(),
    d = SL.c.draft(),
    sc = d || S.scene,
    scenes = S.scenes || [],
    doc = scenes.find((x) => x.id === sc.sceneId),
    camp = S.camp || { name: '' },
    prep = SL.c.prep(),
    playing = !prep && !SL.c.testing(),
    bench = playing && !!SL.c.bench(), // another stage on the workbench: "this stage" is its copy
    live = playing ? S.scene.sceneId : '', // the scene the Player is in
    later = playing ? S.later || {} : {};
  const name = nameField('variantName', doc ? `${doc.name} — after the fire` : 'Name of the variation');
  const variants = (doc && doc.variants) || [];
  return [
    h(
      'div',
      { class: 'card', id: 'slStage' },
      h(
        'h3',
        {},
        doc ? `${bench ? 'On the workbench' : 'This stage'} — “${doc.name}” of “${camp.name}”` : 'This stage — not a scene of the campaign yet',
      ),
      (prep || (playing && SL.c.sceneSave)) &&
        h(
          'button',
          {
            id: 'saveScene',
            class: 'primary',
            title: prep
              ? 'Everything is saved by itself; this saves it now, and says so'
              : 'This stage, as it is now, into this game’s scene and the campaign',
            onclick: () => (prep ? SL.c.saveScene() : SL.c.sceneSave()).then(drawBody),
          },
          'Save Scene to Campaign',
        ),
      note(
        prep
          ? 'The stage is a scene of the campaign: every change is saved by itself, in the story and in your library.'
          : bench
            ? `A copy of the scene, saved as you go. This game and the campaign in your library get it when you save it here — or when you go back to Directing. ${S.names.player} sees nothing of it until then.`
            : playing
              ? SL.c.sceneSave
                ? 'Into this game’s scene and the campaign in your library — what play changed elsewhere stays in this game.'
                : 'The scene as this game has it: “changes kept” keeps it when the story leaves it.'
              : 'A test changes nothing: everything is back when it ends.',
      ),
    ),
    doc &&
      h(
        'div',
        { class: 'card', id: 'slVariants' },
        h('h3', {}, `Variations of “${doc.name}” (${variants.length})`),
        note('Saved versions of this scene — “after the fire” — to put on the stage when the story needs them.'),
        h(
          'div',
          { class: 'row' },
          name,
          lockedInTest(
            h(
              'button',
              {
                id: 'variantSave',
                disabled: !d,
                title: d ? 'The stage as it is now, kept as a variation of this scene' : ownTurn(),
                onclick: async () => {
                  const n = typedName('variantName', `${doc.name} — ${variants.length + 1}`);
                  if (
                    variants.length >= MAX_VARIANTS &&
                    !(await ask(`“${doc.name}” has ${MAX_VARIANTS} variations. Replace the oldest, “${variants[0].name}”?`, { yes: 'Replace it' }))
                  )
                    return;
                  if (SL.c.mapOp({ op: 'variant', id: doc.id, variant: { id: rid(), name: n, at: Date.now(), scene: SL.c.stage() } })) {
                    SL.c.toast(`“${n}” is kept with “${doc.name}”`);
                    drawBody();
                  }
                },
              },
              'Save as a variation',
            ),
          ),
        ),
        ...[...variants].reverse().map((v) =>
          keptRow({
            thumb: sceneThumb(v.scene, 'v' + v.id),
            name: v.name,
            sub: `${plural(v.scene.entities.length - 1, 'thing')} · ${when(v.at)}`,
            attrs: { class: 'variant', 'data-variant': v.id },
            actions: [
              btn('Put on the stage', () => SL.c.putPlace(v.scene, true) && SL.c.toast(`“${v.name}” is on the stage`), {
                disabled: !d,
                class: 'primary',
                title: d ? null : ownTurn(),
              }),
              btn('Export', () => download(fileName(v.name, 'twofold-room'), roomFile(v.name, v.scene))),
              lockedInTest(
                btn(
                  '✕',
                  async () => {
                    if (
                      (await ask(`Forget the variation “${v.name}”?`, { yes: 'Forget it', no: 'Keep it', danger: true })) &&
                      SL.c.mapOp({ op: 'variantDrop', id: doc.id, variantId: v.id })
                    )
                      drawBody();
                  },
                  { class: 'danger', title: 'Forget it' },
                ),
              ),
            ],
          }),
        ),
      ),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Save it elsewhere'),
      h(
        'div',
        { class: 'row' },
        btn(
          'As a room for any campaign…',
          () => {
            SL.typed.roomName = doc ? doc.name : '';
            tabTo('rooms');
          },
          { class: 'grow' },
        ),
        lockedInTest(
          btn(
            'As a new scene on the map',
            () => {
              const n = `${doc ? doc.name : 'The stage'} (copy)`,
                scene = SL.c.stage();
              scene.exits = scene.exits.filter((x) => !connected(x)); // a copy is unconnected
              const at = doc ? { mx: Math.min(0.94, doc.mx + 0.2), my: doc.my } : { mx: 0.5, my: 0.5 };
              if (SL.c.mapOp({ op: 'add', doc: { id: rid(), name: n, ...at, scene } })) SL.c.toast(`“${n}” is on the map`);
              drawBody();
            },
            { id: 'saveAsScene', class: 'grow', disabled: !d, title: d ? null : ownTurn() },
          ),
        ),
      ),
    ),
    scenes.length > 0 &&
      h(
        'div',
        { class: 'card', id: 'slStages' },
        h('h3', {}, `Stages of this campaign (${scenes.length})`),
        ...scenes.map((x) => {
          const why = playing ? SL.c.benchWhyNot(x.id) : '';
          return keptRow({
            thumb: sceneThumb(x.scene, 's' + x.id),
            name:
              x.name +
              (x.id === sc.sceneId ? (bench ? ' (on the workbench)' : ' (here)') : x.id === live && bench ? ` (${S.names.player} is here)` : '') +
              (later[x.id] ? ' · edited' : ''),
            sub: `${plural(x.scene.entities.length - 1, 'thing')} · ${plural(x.scene.exits.length, 'way')} out`,
            actions: [
              x.id !== sc.sceneId &&
                !bench &&
                btn(
                  prep ? 'Open' : 'Go there',
                  () => {
                    closeSaveLoad();
                    SL.c.open(x);
                  },
                  { disabled: !d, title: d ? (prep ? 'Open it, as it was saved' : 'The story goes there, in the step you are making') : ownTurn() },
                ),
              playing &&
                x.id !== sc.sceneId &&
                x.id !== live &&
                btn(
                  'Prepare it',
                  () => {
                    closeSaveLoad();
                    SL.c.prepare(x.id);
                  },
                  { class: 'benchit', disabled: !!why, title: why || `On the workbench — ${S.names.player} sees nothing of it until you save it` },
                ),
            ],
          });
        }),
      ),
    playing && laterCard(S, later),
  ];
}
/** Copies of scenes changed on the workbench and kept for later: go on with one, put it into the campaign, or forget it. */
function laterCard(S, later) {
  const ids = Object.keys(later).filter((id) => (S.scenes || []).some((x) => x.id === id));
  if (!ids.length) return null;
  const nameOf = (id) => (S.scenes.find((x) => x.id === id) || { name: 'A scene' }).name,
    at = (t) => {
      const d = new Date(t);
      return `${day(t)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
  return h(
    'div',
    { class: 'card', id: 'slLater' },
    h('h3', {}, `Kept for later (${ids.length})`),
    note('Stages changed on the workbench and kept aside: nothing of them is in the story yet.'),
    ...ids.map((id) => {
      const why = SL.c.benchWhyNot(id);
      return keptRow({
        thumb: sceneThumb(later[id].scene, 'l' + id),
        name: nameOf(id),
        sub: `changed ${at(later[id].at)}`,
        attrs: { class: 'laterrow', 'data-later': id },
        actions: [
          btn(
            'Open in Preparation',
            () => {
              closeSaveLoad();
              SL.c.prepare(id);
            },
            { class: 'primary', disabled: !!why, title: why || 'On the workbench, with these changes' },
          ),
          btn('Save to campaign', () => SL.c.useLater(id, 'save').then(drawBody), {
            class: 'laterSave',
            title: `“${nameOf(id)}” with these changes — in this game, and in the campaign in your library`,
          }),
          btn(
            'Discard',
            async () => {
              if (await ask(`Discard the changes to “${nameOf(id)}” kept for later?`, { yes: 'Discard them', no: 'Keep them', danger: true }))
                SL.c.useLater(id, 'discard').then(drawBody);
            },
            { class: 'danger laterDrop', title: 'Forget these changes' },
          ),
        ],
      });
    }),
  );
}

/* ================= Rooms ================= */
const roomFile = (name, scene) => ({ twofoldRoom: 1, name, scene });
function roomsTab() {
  const rooms = kept.rooms.all(),
    d = SL.c.draft();
  const name = nameField('roomName', 'Name of the room');
  return [
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Save the stage as a room'),
      note('A room is a place for any campaign: the place and its things, without its ways out and without the story’s lines.'),
      h(
        'div',
        { class: 'row' },
        name,
        lockedInTest(
          h(
            'button',
            {
              id: 'roomSave',
              class: 'primary',
              onclick: () =>
                named('rooms', typedName('roomName', 'A room'), async (nm, same) => {
                  if (same) await kept.rooms.remove(same.id);
                  if (await keepRoom(nm, SL.c.stage())) SL.c.toast(`“${nm}” is saved for every story`); // with its own pictures (a refusal says why)
                  drawBody();
                }),
            },
            'Save room',
          ),
        ),
      ),
      askCard(),
    ),
    h(
      'div',
      { class: 'card', id: 'roomSaves' },
      h('h3', {}, `My rooms (${rooms.length})`),
      rooms.length
        ? rooms.map((r) =>
            keptRow({
              thumb: sceneThumb(r.scene, 'r' + r.id),
              name: r.name,
              sub: `${plural(r.scene.entities.length - 1, 'thing')} · ${when(r.at)}`,
              actions: [
                btn(
                  'Put on the stage',
                  async () => {
                    await SL.c.bringPictures(r.pics || []);
                    if (SL.c.putPlace(r.scene)) SL.c.toast(`“${r.name}” is on the stage`);
                  },
                  { class: 'primary', disabled: !d, title: d ? 'The room comes on the stage; the hero stays who they are' : ownTurn() },
                ),
                lockedInTest(
                  btn('Add to the map', async () => {
                    await SL.c.bringPictures(r.pics || []);
                    SL.c.addScenes([{ id: 'room', name: r.name, mx: 0.5, my: 0.5, scene: r.scene }], r.name);
                  }),
                ),
                btn('Export', async () =>
                  download(fileName(r.name, 'twofold-room'), { ...roomFile(r.name, r.scene), assets: await getPictures(r.pics || []) }),
                ),
                forget('rooms', r),
              ],
            }),
          )
        : note('Nothing yet. A saved room stays on this device and can be brought on stage in any story.'),
    ),
  ];
}

/* ================= Cast ================= */
/** The things on the stage to keep as a cast set-up: all but the hero and what the hero holds — or only the selected
 * one, with what is tied to it. */
function castOfStage() {
  const d = SL.c.draft(),
    sel = SL.c.selected();
  if (!d) return [];
  const heroIds = new Set([d.heroId]),
    tiedTo = (e, ids) => e.tie && ids.has(e.tie.to);
  for (const e of d.entities) if (tiedTo(e, heroIds)) heroIds.add(e.id);
  if (SL.castOne && sel && !heroIds.has(sel)) {
    const ids = new Set([sel]);
    for (let grew = true; grew;) {
      grew = false;
      for (const e of d.entities) if (!ids.has(e.id) && tiedTo(e, ids)) grew = !!ids.add(e.id);
    }
    return d.entities.filter((e) => ids.has(e.id)).map((e) => ({ ...e, say: '' }));
  }
  return d.entities.filter((e) => !heroIds.has(e.id)).map((e) => ({ ...e, say: '' }));
}
function castTab() {
  const S = SL.c.S(),
    d = SL.c.draft(),
    mine = (S.camp && S.camp.cast) || [],
    lib = kept.casts.all(),
    people = kept.cast.all(),
    shelf = kept.shelf.all().filter((x) => !x.cut), // (cut scenes are played from the shelf itself)
    put = (things, what) => {
      if (SL.c.addThings(things)) SL.c.toast(`${what} ${things.length === 1 ? 'is' : 'are'} on the stage`);
    };
  const name = nameField('castName', 'Name of the cast set-up');
  const save = async () => {
    const things = castOfStage();
    if (!things.length) return SL.c.toast(SL.castOne ? 'Select a thing on the stage first' : 'There is nobody on the stage but the hero');
    const n = typedName('castName', 'Cast');
    if (SL.castWhere === 'camp') {
      const keep = mine.filter((x) => x.name !== n);
      if (keep.length < mine.length && !(await ask(`Replace “${n}” of this campaign?`, { yes: 'Replace it' }))) return;
      SL.c.setCamp({ cast: [...keep, { id: rid(), name: n, at: Date.now(), things }] }).then((ok) => {
        if (ok) SL.c.toast(`“${n}” is kept with this campaign: ${plural(things.length, 'thing')}`);
        drawBody();
      });
      return;
    }
    named('casts', n, async (nm, same) => {
      if (same) await kept.casts.remove(same.id);
      if (await keepCast({ id: rid(), name: nm, at: Date.now(), things }))
        SL.c.toast(`“${nm}” is in your library: ${plural(things.length, 'thing')}`);
      drawBody();
    });
  };
  return [
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Save a cast set-up'),
      note('Everyone and everything on the stage but the hero, with all you prepared about them and where they stand.'),
      h(
        'div',
        { class: 'row' },
        name,
        lockedInTest(
          h('button', { id: 'castSave', class: 'primary', disabled: !d, title: d ? '' : ownTurn(), onclick: save }, 'Save the cast on the stage'),
        ),
      ),
      toggle({
        id: 'castOnlySel',
        on: SL.castOne,
        yes: 'Only the selected one (and what it holds) ✓',
        no: 'Only the selected one',
        onclick: () => {
          SL.castOne = !SL.castOne;
          drawBody();
        },
      }),
      h(
        'div',
        { class: 'row', id: 'castWhere' },
        h('span', { class: 'dim small' }, 'Keep it with'),
        ...segButtons(
          [
            ['camp', 'This campaign', { title: 'It travels with the campaign: in its file, in every story started from it' }],
            ['lib', 'My library', { title: 'For any campaign' }],
          ],
          SL.castWhere,
          (v) => {
            SL.castWhere = v;
            drawBody();
          },
        ),
      ),
      askCard(),
    ),
    h(
      'div',
      { class: 'card', id: 'campCast' },
      h('h3', {}, `This campaign’s cast (${mine.length})`),
      mine.length
        ? mine.map((x) =>
            keptRow({
              thumb: castThumb(x.things),
              name: x.name,
              sub: `${plural(x.things.length, 'thing')} · ${when(x.at)}`,
              actions: [
                btn('Put on the stage', () => put(x.things, `“${x.name}”`), { class: 'primary', disabled: !d, title: d ? null : ownTurn() }),
                lockedInTest(
                  btn('Copy to my library', () =>
                    named('casts', x.name, async (nm, same) => {
                      if (same) await kept.casts.remove(same.id);
                      if (await keepCast({ ...x, id: rid(), name: nm })) SL.c.toast(`“${nm}” is in your library`);
                      drawBody();
                    }),
                  ),
                ),
                lockedInTest(
                  btn(
                    '✕',
                    async () => {
                      if (await ask(`Forget “${x.name}” of this campaign?`, { yes: 'Forget it', no: 'Keep it', danger: true }))
                        SL.c.setCamp({ cast: mine.filter((y) => y !== x) }).then(drawBody);
                    },
                    { class: 'danger', title: 'Forget it' },
                  ),
                ),
              ],
            }),
          )
        : note('None yet.'),
    ),
    h(
      'div',
      { class: 'card', id: 'libCast' },
      h('h3', {}, `My cast set-ups (${lib.length})`),
      lib.length
        ? lib.map((x) =>
            keptRow({
              thumb: castThumb(x.things),
              name: x.name,
              sub: `${plural(x.things.length, 'thing')} · ${when(x.at)}`,
              actions: [
                btn(
                  'Put on the stage',
                  async () => {
                    await SL.c.bringPictures(x.pics || []);
                    put(x.things, `“${x.name}”`);
                  },
                  { class: 'primary', disabled: !d, title: d ? null : ownTurn() },
                ),
                lockedInTest(
                  btn('Copy to this campaign', async () => {
                    await SL.c.bringPictures(x.pics || []);
                    const ok = await SL.c.setCamp({
                      cast: [...mine.filter((y) => y.name !== x.name), { id: rid(), name: x.name, at: Date.now(), things: x.things }],
                    });
                    if (ok) SL.c.toast(`“${x.name}” is kept with this campaign`);
                    drawBody();
                  }),
                ),
                btn('Export', async () =>
                  download(fileName(x.name, 'twofold-cast'), {
                    twofoldCast: 1,
                    name: x.name,
                    things: x.things,
                    assets: await getPictures(x.pics || []),
                  }),
                ),
                forget('casts', x),
              ],
            }),
          )
        : note('None yet.'),
    ),
    people.length > 0 &&
      h(
        'div',
        { class: 'card', id: 'slPeople' },
        h('h3', {}, `Characters (${people.length})`),
        note('From the character maker.'),
        h(
          'div',
          { class: 'grid' },
          people.map((x) =>
            h('button', { title: d ? 'Put on the stage' : ownTurn(), disabled: !d, onclick: () => SL.c.putKept(x) }, glyphNode(SL.c.code, x.asset)),
          ),
        ),
      ),
    shelf.length > 0 &&
      h(
        'div',
        { class: 'card', id: 'slShelf' },
        h('h3', {}, `Kept for later (${shelf.length})`),
        note('The shelf under the stage.'),
        h(
          'div',
          { class: 'grid' },
          shelf.map((x) =>
            h(
              'button',
              { title: d ? (x.name || 'It') + ' — put on the stage' : ownTurn(), disabled: !d, onclick: () => SL.c.putKept(x) },
              glyphNode(SL.c.code, x.asset),
            ),
          ),
        ),
      ),
  ];
}

/* ================= Places ================= */
/** Scenes of the map with only the ways among them. */
function placeOf(ids) {
  const S = SL.c.S(),
    pick = new Set(ids);
  return (S.scenes || [])
    .filter((d) => pick.has(d.id))
    .map((d) => ({ id: d.id, name: d.name, mx: d.mx, my: d.my, scene: { ...d.scene, exits: d.scene.exits.filter((x) => pick.has(x.to)) } }));
}
const waysIn = (scenes) => scenes.reduce((n, d) => n + d.scene.exits.filter((x) => x.pair).length, 0) / 2;
function placesTab() {
  const S = SL.c.S(),
    scenes = S.scenes || [],
    places = kept.places.all();
  SL.picked ||= new Set(scenes.map((d) => d.id));
  const name = nameField('placeName', 'Name of the place');
  return [
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Save scenes with the ways between them'),
      note('A place: these scenes and the ways among them, to add to any map as they are.'),
      h(
        'div',
        { class: 'chips wrap', id: 'placePick' },
        scenes.map((d) =>
          h(
            'button',
            {
              class: SL.picked.has(d.id) ? 'on' : '',
              'data-scene': d.id,
              onclick: () => {
                if (SL.picked.has(d.id)) SL.picked.delete(d.id);
                else SL.picked.add(d.id);
                drawBody();
              },
            },
            (SL.picked.has(d.id) ? '✓ ' : '') + d.name,
          ),
        ),
      ),
      h(
        'div',
        { class: 'row' },
        name,
        lockedInTest(
          h(
            'button',
            {
              id: 'placeSave',
              class: 'primary',
              disabled: !scenes.length,
              title: scenes.length ? 'The scenes picked above, with the ways among them' : 'The map of this campaign has no scenes yet',
              onclick: () => {
                const chosen = placeOf([...SL.picked]);
                if (!chosen.length) return SL.c.toast('Pick the scenes first');
                named('places', typedName('placeName', 'A place'), async (nm, same) => {
                  if (same) await kept.places.remove(same.id);
                  if (await keepPlace({ id: rid(), name: nm, at: Date.now(), scenes: chosen }))
                    SL.c.toast(`“${nm}” is saved: ${plural(chosen.length, 'scene')}, ${plural(waysIn(chosen), 'way')}`);
                  drawBody();
                });
              },
            },
            'Save place',
          ),
        ),
      ),
      !scenes.length && note('The map of this campaign has no scenes yet: keep the stage as a scene first (This stage → As a new scene on the map).'),
      askCard(),
    ),
    h(
      'div',
      { class: 'card', id: 'placeList' },
      h('h3', {}, `My places (${places.length})`),
      places.length
        ? places.map((x) =>
            keptRow({
              thumb: sceneThumb(x.scenes[0] && x.scenes[0].scene, 'p' + x.id),
              name: x.name,
              sub: `${plural(x.scenes.length, 'room')} · ${plural(waysIn(x.scenes), 'way')} · ${when(x.at)}`,
              actions: [
                lockedInTest(
                  btn(
                    'Add to the map',
                    async () => {
                      await SL.c.bringPictures(x.pics || []);
                      SL.c.addScenes(x.scenes, x.name);
                      drawBody();
                    },
                    { class: 'primary' },
                  ),
                ),
                btn('Export', async () =>
                  download(fileName(x.name, 'twofold-place'), {
                    twofoldPlace: 1,
                    name: x.name,
                    scenes: x.scenes,
                    assets: await getPictures(x.pics || []),
                  }),
                ),
                forget('places', x),
              ],
            }),
          )
        : note('None yet.'),
    ),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Ready-made places'),
      note('A few connected, furnished rooms with things to click — open the map and drop one in, or add it here.'),
      ...SCENARIOS.map((sc) =>
        keptRow({
          name: sc.name,
          sub: `${plural(sc.rooms.length, 'room')} — ${sc.blurb}`,
          actions: [lockedInTest(btn('Add to the map', () => SL.c.scenario(sc), { 'data-scn': sc.id }))],
        }),
      ),
    ),
  ];
}

/* ================= Campaigns ================= */
const TYPE_NAMES = { free: 'Free play', adventure: 'Adventure' };
function aboutCampaign(c) {
  const title = c.info && (c.info.title || c.info.text || c.info.image);
  return [plural((c.scenes || []).length, 'scene'), title && 'title screen', TYPE_NAMES[c.type], c.at && day(c.at)].filter(Boolean).join(' · ');
}
function campaignsTab() {
  const S = SL.c.S(),
    camp = S.camp || { name: '', id: '' },
    prep = SL.c.prep(),
    testing = SL.c.testing(),
    all = kept.campaigns.all(),
    inLib = kept.campaigns.get(camp.id);
  const rename = h('input', { id: 'campRenameName', class: 'grow', maxlength: 40, value: camp.name, placeholder: 'Name of this campaign' }),
    asName = nameField('campAsName', 'Name for a copy');
  const saveAs = () => {
    const n = typedName('campAsName');
    if (!n) return SL.c.toast('Type a name for the copy first');
    if (n === camp.name && prep) return SL.c.campaign.save().then(drawBody);
    named('campaigns', n, (nm, same) => SL.c.campaign.save(nm, same).then(drawBody));
  };
  return [
    h(
      'div',
      { class: 'card', id: 'slCampaign' },
      h('h3', {}, `This story’s campaign: “${camp.name}”`),
      note(
        `${plural((S.scenes || []).length, 'scene')}${inLib ? ` · in your library, saved ${day(inLib.at)}` : ' · not in your library yet'}` +
          (prep ? ' · saved by itself while you prepare' : ''),
      ),
      h(
        'div',
        { class: 'row' },
        rename,
        lockedInTest(
          btn(
            'Rename',
            () => {
              const n = rename.value.trim().slice(0, 40);
              if (!n) return SL.c.toast('Type a name for the campaign first');
              if (n !== camp.name) SL.c.campaign.rename(n).then(drawBody);
            },
            { id: 'campRename' },
          ),
        ),
      ),
      prep &&
        h(
          'button',
          {
            id: 'campSaveCur',
            class: 'primary',
            title: 'It is saved by itself; this saves it now, and says so',
            onclick: () => SL.c.campaign.save().then(drawBody),
          },
          `Save “${camp.name}”`,
        ),
      !prep &&
        !testing &&
        !inLib &&
        S.mode === 'direct' &&
        h(
          'button',
          {
            id: 'campKeep',
            class: 'primary',
            title: 'This game’s campaign as it is now, under its name — what you change of the campaign while playing goes there too',
            onclick: () => SL.c.campaign.keep().then(drawBody),
          },
          'Keep it in my library',
        ),
      h('div', { class: 'row' }, asName, lockedInTest(btn('Save as', saveAs, { id: 'campSaveAs' }))),
      note(
        prep
          ? 'Save as: a copy under another name — this story works on the copy from then on.'
          : testing
            ? NOT_IN_TEST
            : 'Save as: the campaign as this game has left it, under a name of its own in your library.',
      ),
      askCard(),
    ),
    h(
      'div',
      { class: 'card', id: 'campList' },
      h('h3', {}, `My campaigns (${all.length})`),
      all.length
        ? all.map((c) =>
            h(
              'div',
              { class: 'campentry' },
              keptRow({
                thumb: sceneThumb(c.scenes && c.scenes[0] && c.scenes[0].scene, 'c' + c.id),
                name: c.name + (c.id === camp.id ? ' (this story)' : ''),
                sub: aboutCampaign(c),
                attrs: { 'data-campaign': c.id },
                actions: campActions(c, camp, prep, S),
              }),
              SL.play === c.id &&
                h(
                  'div',
                  { class: 'row playhow' },
                  h('span', { class: 'dim small' }, 'Play it:'),
                  btn('Two players', () => SL.c.start(c, 'pair'), { title: 'You direct; send your Player the invite' }),
                  btn('Both sides on this screen', () => SL.c.start(c, 'hotseat')),
                  btn('Solo, the computer plays the hero', () => SL.c.start(c, 'bot')),
                ),
            ),
          )
        : note('No campaigns on this device yet.'),
    ),
  ];
}

/** What can be done with a campaign of the library, from this story: the one it works on (this story) is not prepared,
 * tested or loaded here a second time. */
function campActions(c, camp, prep, S) {
  const self = c.id === camp.id;
  const load = async () => {
    if (
      !prep &&
      !(await ask(`Load “${c.name}” into this story? This replaces the world of this game. The story so far stays in the log.`, {
        yes: 'Load it',
        danger: true,
      }))
    )
      return;
    if (
      prep &&
      (S.scenes || []).length &&
      !(await ask(`Load “${c.name}”? The campaign of this story is replaced by it (it stays in your library).`, { yes: 'Load it', danger: true }))
    )
      return;
    closeSaveLoad();
    SL.c.campaign.load(c);
  };
  return [
    !(self && prep) &&
      btn('Prepare', () => SL.c.start(c, 'prep'), { class: 'primary', title: 'Go on preparing it — in the story that prepares it, or a new one' }),
    btn(
      'Play',
      () => {
        SL.play = SL.play === c.id ? '' : c.id;
        drawBody();
      },
      { class: SL.play === c.id ? 'on' : '', title: 'A new story from it' },
    ),
    !(self && prep) && btn('Test', () => SL.c.start(c, 'test'), { title: 'Try it out from the start, as the Player' }),
    !self &&
      lockedInTest(
        btn('Load here', load, {
          disabled: !!loadWhy(),
          title: loadWhy() || 'This story works on it from now on: its map, title, hero and settings',
        }),
      ),
    !self &&
      lockedInTest(
        btn('Add its scenes to the map', async () => {
          await SL.c.bringPictures(c.pics || []);
          SL.c.addScenes(c.scenes, c.name);
        }),
      ),
    btn('Export', () => SL.c.campaignFile(c)),
    !self && forget('campaigns', c),
  ].filter(Boolean);
}

/* ================= Games ================= */
const lastGame = new Map(); // story code -> the name its game was last saved under (on this device or as a file)
/** The name a save of this game gets unless another is typed: the last one used, else the story's title. */
const gameName = (S) => lastGame.get(SL.c.code) || S.info.title || '';
function gamesTab() {
  const S = SL.c.S(),
    all = kept.games.all(),
    games = all.filter((g) => !g.auto),
    auto = all.filter((g) => g.auto),
    playing = !SL.c.prep() && !SL.c.testing();
  const clock = (at) => {
    const d = new Date(at);
    return `${day(at)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const goOn = (g) => [
    btn('As Director', () => SL.c.resume(() => savedGame(g), 'pair'), { title: 'A new story at that turn; your Player joins with the link' }),
    btn('Both sides', () => SL.c.resume(() => savedGame(g), 'hotseat'), { title: 'A new story at that turn; you take every turn yourself' }),
  ];
  const was = gameName(S);
  const name = nameField('saveGameName', was || 'Name of the save', was);
  /* a save under the name typed (else the last one used, else the story's title); refused, the name stays in the field;
     saved, it is the name of the next save too (a file after a save on this device is named alike) */
  const go = (toFile) => {
    const n = typedName('saveGameName', was || 'Saved game');
    const save = async (nm) => {
      let ok = false;
      try {
        ok = (await SL.c.saveGame(nm, toFile)) !== false; // (false: this device could not keep it, and said so)
      } catch (e) {
        SL.c.toast(e.message);
      }
      if (ok) lastGame.set(SL.c.code, nm);
      else SL.typed.saveGameName = nm;
      drawBody();
    };
    if (toFile) return save(n);
    named('games', n, (nm) => save(nm)); // (one of the same name is replaced by it: kept.add)
  };
  return [
    h(
      'div',
      { class: 'card', id: 'saveGameCard' },
      h('h3', {}, 'Save the game'),
      note(
        playing
          ? 'The game as it stands — the stage, the map, the sheet, the title, every picture of its own — to go on with another day.'
          : SL.c.testing()
            ? 'During a test a save holds the campaign as it was before the test.'
            : 'The story as it is now, to go on with another day.',
      ),
      h(
        'div',
        { class: 'col' },
        name,
        h(
          'div',
          { class: 'row' },
          btn('Save on this device', () => go(false), { id: 'saveGameBtn', class: 'primary grow' }),
          btn('Save as a file', () => go(true), { id: 'saveGameFile', class: 'grow' }),
        ),
      ),
      askCard(),
      h(
        'label',
        { class: 'row', title: 'A game being played is kept on this device after every turn — the latest ten games' },
        h('input', {
          type: 'checkbox',
          id: 'autoSave',
          checked: keepsGames(),
          onchange: (ev) => {
            setKeepsGames(ev.target.checked);
            SL.c.toast(ev.target.checked ? 'Games are kept on this device after every turn' : 'Games are no longer kept by themselves');
          },
        }),
        h('span', {}, 'Keep this game on this device after every turn'),
      ),
    ),
    auto.length > 0 &&
      h(
        'div',
        { class: 'card', id: 'autoList' },
        h('h3', {}, `Kept by themselves (${auto.length})`),
        note('Games being played, kept after every turn: go on with one if its story is gone.'),
        ...auto.map((g) =>
          keptRow({
            thumb: sceneThumb(g.save && g.save.scene, 'g' + g.id),
            name: `Kept by itself — ${g.name}`,
            sub: `turn ${g.turn || 0} · ${clock(g.at)}`,
            attrs: { class: 'autorow', 'data-auto': g.auto },
            actions: [...goOn(g), forget('games', g)],
          }),
        ),
      ),
    h(
      'div',
      { class: 'card', id: 'gameList' },
      h('h3', {}, `My saved games (${games.length})`),
      games.length
        ? games.map((g) =>
            keptRow({
              thumb: sceneThumb(g.save && g.save.scene, 'g' + g.id),
              name: g.name,
              sub: [`turn ${g.turn || 0}`, g.save && g.save.camp && g.save.camp.name, when(g.at)].filter(Boolean).join(' · '),
              actions: [...goOn(g), btn('Export', async () => download(fileName(g.name, 'twofold'), await savedGame(g))), forget('games', g)],
            }),
          )
        : note('No saved games on this device yet.'),
    ),
  ];
}

/* ================= Files ================= */
/** What a file holds, read and checked: { kind, list, name, about, item, assets, campaign }. */
function readFile(j, fname) {
  const base = fname.replace(/\..*$/, '') || 'From a file',
    assets = cleanAssets(j && j.assets);
  if (backupCount(j) != null) return { kind: 'a backup of everything', list: '', name: base, about: plural(backupCount(j), 'thing'), backup: j };
  if (
    j &&
    (j.twofoldCampaign === 2 ||
      (!j.twofoldSave && !j.twofoldScenes && !j.twofoldRoom && !j.twofoldCast && !j.twofoldPlace && Array.isArray(j.scenes)))
  ) {
    const c = cleanCampaign(j);
    if (!c) return null;
    return {
      kind: 'a campaign',
      list: 'campaigns',
      name: c.name,
      about: plural(c.scenes.length, 'scene'),
      item: campaignEntry(c, c.assets),
      assets: c.assets,
      campaign: c,
    };
  }
  if (j && j.twofoldSave === 1) return { kind: 'a saved game', list: 'games', name: j.name || base, about: `turn ${j.turn || 0}`, save: j };
  if (j && j.twofoldRoom === 1) {
    const scene = cleanScene(j.scene, newScene(), true);
    return {
      kind: 'a room',
      list: 'rooms',
      name: j.name || base,
      about: plural(scene.entities.length - 1, 'thing'),
      item: { id: rid(), name: j.name || base, at: Date.now(), scene, pics: picsOf(scene) },
      assets,
    };
  }
  if (j && j.twofoldCast === 1) {
    const [set] = cleanCastSets([{ id: rid(), name: j.name || base, at: Date.now(), things: j.things }]);
    return (
      set && {
        kind: 'a cast set-up',
        list: 'casts',
        name: set.name,
        about: plural(set.things.length, 'thing'),
        item: { ...set, pics: picsOf(set.things) },
        assets,
      }
    );
  }
  if (j && (j.twofoldPlace === 1 || j.twofoldScenes === 1)) {
    const scenes = cleanMapScenes(j.scenes),
      nm = j.name || base;
    return (
      scenes.length && {
        kind: 'a place',
        list: 'places',
        name: nm,
        about: plural(scenes.length, 'scene'),
        item: { id: rid(), name: nm, at: Date.now(), scenes, pics: picsOf(scenes) },
        assets,
      }
    );
  }
  return null;
}
function filesTab() {
  const S = SL.c.S(),
    d = SL.c.draft(),
    camp = S.camp || { name: 'campaign' },
    f = SL.file;
  const input = h('input', {
    type: 'file',
    id: 'slFile',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const got = readFile(JSON.parse(await file.text()), file.name);
        if (!got) throw new Error('That file was not saved by Teller & Told');
        SL.file = got;
      } catch (e) {
        SL.c.toast('Could not read that file: ' + e.message);
      }
      drawBody();
    },
  });
  const add = async (andLoad) => {
    const g = SL.file;
    if (g.backup) {
      /* nothing is replaced: only what this device lacks is added */
      const got = await restoreAll(g.backup);
      SL.file = null;
      SL.c.toast(
        got.failed
          ? 'This device could not keep all of it — it may be full'
          : got.added
            ? `${plural(got.added, 'thing')} brought back`
            : 'Everything in that backup is on this device already',
      );
      return drawBody();
    }
    named(
      g.list,
      g.name,
      async (nm, same) => {
        let ok, entry;
        if (g.campaign) {
          /* a campaign: in place of the one it replaces, or beside every other one (Keep both: an id of its own) */
          entry = await keepCampaignFile({ ...g.campaign, name: nm }, same);
          ok = !!entry;
        } else {
          if (same) await kept[g.list].remove(same.id);
          if (g.item) g.item = { ...g.item, name: nm };
          ok = await (g.list === 'games' ? keepGame(g.save) : keepFromFile(g.list, g.item, g.assets));
        }
        if (ok) SL.c.toast(`“${entry ? entry.name : nm}” is in your library`);
        SL.file = null;
        if (andLoad && entry) {
          closeSaveLoad();
          SL.c.campaign.load(entry);
        } else drawBody();
      },
      g.campaign ? g.campaign.id : '',
    );
  };
  return [
    h(
      'div',
      { class: 'card', id: 'slExport' },
      h('h3', {}, 'Export'),
      note('A file to keep safe, or to take to another device: it holds every picture of its own.'),
      h(
        'div',
        { class: 'col' },
        btn('This campaign', () => SL.c.campaignFile(null), { id: 'expCampaign' }),
        btn(
          'Everything on this device (a backup)',
          async () => {
            const b = await backupAll();
            download(fileName('Teller and Told backup ' + new Date(b.at).toISOString().slice(0, 10), 'twofold-backup'), b);
            localStorage.setItem('tf.lastBackup', String(b.at));
            SL.c.toast(`Backup saved: ${plural(backupCount(b), 'thing')}`);
          },
          {
            id: 'expBackup',
            title: 'Your whole library in one file: bring it back on the start screen, Back up / restore, if this browser’s data is ever cleared',
          },
        ),
        btn('This game', () => SL.c.saveGame(gameName(S) || camp.name, true).catch((e) => SL.c.toast(e.message)), { id: 'expGame' }),
        btn(
          'This stage as a room',
          async () => {
            const scene = SL.c.stage();
            download(fileName(camp.name + ' room', 'twofold-room'), {
              ...roomFile(camp.name, scene),
              assets: await filePictures(picsOf(scene, S.assets)),
            });
          },
          { id: 'expRoom', disabled: !d, title: d ? null : ownTurn() },
        ),
        btn(
          'The map as a place',
          async () => {
            const scenes = placeOf((S.scenes || []).map((x) => x.id));
            download(fileName(camp.name + ' map', 'twofold-place'), {
              twofoldPlace: 1,
              name: camp.name,
              scenes,
              assets: await filePictures(picsOf(scenes, S.assets)),
            });
          },
          { id: 'expPlace', disabled: !(S.scenes || []).length },
        ),
      ),
    ),
    h(
      'div',
      { class: 'card', id: 'slImport' },
      h('h3', {}, 'Import'),
      note('A campaign, a game, a room, a cast set-up or a place saved as a file — into your library.'),
      lockedInTest(btn('Open a file…', () => input.click(), { id: 'slOpen' })),
      input,
      f &&
        h(
          'div',
          { class: 'card', id: 'slFound' },
          h('b', {}, `“${f.name}” — ${f.kind}, ${f.about}`),
          h(
            'div',
            { class: 'row' },
            lockedInTest(btn('Add to my library', () => add(false), { id: 'slAdd', class: 'primary grow' })),
            f.campaign &&
              lockedInTest(btn('… and load it here', () => add(true), { id: 'slAddLoad', class: 'grow', disabled: !!loadWhy(), title: loadWhy() })),
          ),
          askCard(),
        ),
    ),
  ];
}
