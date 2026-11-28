/* Drawing a story screen: the stage, the Player's sheet under it, and the tool column for whoever is looking. */
import { watchCard } from './battle-ui.js';
import { renderPrep } from './prep.js';
import { renderInspect } from './closeup-ui.js';
import { refreshInventory } from './inventory.js';
import { assetUrl } from '../core/catalog.js';
import { LAYERS as MODULES, STORY_TYPES as TYPES, PLAYER_MODES } from '../shared/rules.js';
import { audio } from '../core/audio.js';
import { h, clamp, add, $, rid, toast, keepFocus } from '../core/dom.js';
import { glyphNode } from '../stage/render.js';
import { mapOpen } from '../build/map.js';
import { guidedKey, guidedTool, buildGuided } from './guided.js';
import { myTurn, shown, directing, stage, heroTurn, mods, app, markPending, dropPending } from '../core/state.js';
import { paint, changed, changedQuiet, saveDraft } from './turn.js';
import { renderChrome, tick } from '../shell/chrome.js';
import { buildFoot } from './player.js';
import { oneAction } from './walk.js';
import { act } from '../core/net.js';
import { guidedCtx, showMap } from './director.js';

/* ---------- main render ---------- */
export function render() {
  if (!app.S) return;
  $('#right').classList.toggle('pl', app.S.you === 'player' && !app.S.ended); // phones: the Player's controls come first
  const ts = $('#titleScreen'),
    showTitle = app.S.turn === 0 && !(myTurn() && app.S.you === 'director') && !!(app.S.info.title || app.S.info.text || app.S.info.image);
  ts.hidden = !showTitle;
  ts.style.backgroundImage =
    showTitle && app.S.info.image ? `linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.6)), url("${assetUrl(app.code, app.S.info.image)}")` : '';
  ts.classList.toggle('pic', !!app.S.info.image);
  if (showTitle)
    ts.replaceChildren(
      ...[
        !(app.S.info.image && app.S.info.onTop) && h('h2', {}, app.S.info.title || 'A new story'),
        app.S.info.text && h('p', {}, app.S.info.text),
        h('small', {}, `${app.S.names.director} is setting the stage…`),
      ].filter(Boolean),
    );
  renderPrep(directing() && !app.S.ended); // the Director's shelf under the stage
  renderInspect(() => {
    app.uiKey = '';
    render();
  }); // a close-up over the stage
  const tool = directing() ? guidedTool() : ''; // the stage tool always follows the open Director screen
  app.rec = tool === 'rec';
  app.drawOn = tool === 'draw';
  const scene = shown();
  paint();
  stage.classList.toggle('edit', myTurn() && !app.cut);
  stage.classList.toggle('drawing', directing() && app.drawOn);
  stage.classList.toggle('walking', heroTurn() && app.walkMode);
  audio.setMood(scene.mood);
  renderChrome();
  renderSheet();
  refreshInventory(); // open over the stage: it shows the story as it stands now
  const key = [
    app.S.you,
    app.S.turn,
    app.S.whose,
    app.S.ended,
    app.S.joined.player,
    app.S.joined.director,
    app.submitting,
    app.selId,
    app.selInv,
    app.S.assets.length,
    app.S.settings.turnSeconds,
    JSON.stringify(app.S.rules),
    app.rec,
    app.drawOn,
    app.walkMode,
    myTurn() && app.draft.walked,
    !!app.cut,
    myTurn() && app.draft.target,
    myTurn() && JSON.stringify(app.draft.point),
    app.verb,
    app.actionsOpen,
    myTurn() && app.draft.use,
    myTurn() && JSON.stringify([app.draft.reply, app.draft.exit]),
    myTurn() && app.draft.steps.length,
    app.S.scene.battle || app.fight
      ? JSON.stringify([app.S.scene.battle, app.S.fight && app.S.fight.n, app.battleMenu, app.liveBusy, !!app.fight, app.S.scene.entities.length])
      : '',
    guidedKey(),
  ].join('|');
  if (mapOpen()) return; // the map covers the tools while it is open
  if (key !== app.uiKey) {
    app.uiKey = key;
    keepFocus($('#panel'), buildPanel); // typing goes on where it was, whatever was redrawn
    keepFocus($('#foot'), buildFoot);
  } else refreshMarks();
  tick();
}
function refreshMarks() {
  for (const b of document.querySelectorAll('[data-mark]')) {
    const i = b.dataset.mark.indexOf('=');
    b.classList.toggle('on', String(app.draft[b.dataset.mark.slice(0, i)] ?? '') === b.dataset.mark.slice(i + 1));
  }
}

/* ---------- character sheet bar: stats + inventory ---------- */
export function renderSheet() {
  const el = $('#sheet'),
    sc = shown(),
    m = mods(),
    edit = directing(),
    play = myTurn() && app.S.you === 'player' && !app.submitting;
  const kids = [];
  if (m.stats) {
    for (const st of sc.sheet.stats) {
      const bump = (d) => () => {
        st.value = clamp(st.value + d, -9999, st.max ?? 9999);
        changedQuiet();
      };
      kids.push(
        h(
          'span',
          { class: 'chip stat' },
          edit && h('button', { onclick: bump(-1), 'aria-label': 'Less' }, '−'),
          h('b', {}, st.name),
          ` ${st.value}${st.max != null ? '/' + st.max : ''}`,
          edit && h('button', { onclick: bump(1), 'aria-label': 'More' }, '+'),
          edit &&
            h(
              'button',
              {
                class: 'x',
                title: 'Remove',
                onclick: () => {
                  sc.sheet.stats = sc.sheet.stats.filter((x) => x !== st);
                  changedQuiet();
                },
              },
              '✕',
            ),
        ),
      );
    }
    if (edit && sc.sheet.stats.length < 8)
      kids.push(
        h(
          'button',
          {
            class: 'chip add',
            onclick: () => {
              const name = (prompt('Name of the stat, e.g. “Armor”') || '').trim().slice(0, 20);
              if (!name) return;
              const max = parseInt(prompt('Maximum value? Leave empty for no maximum.') || '', 10);
              sc.sheet.stats.push({ id: rid(), name, value: Number.isFinite(max) ? max : 0, max: Number.isFinite(max) ? max : null });
              changedQuiet();
            },
          },
          '+ stat',
        ),
      );
  }
  if (m.points) kids.push(h('span', { class: 'chip stat', id: 'points' }, h('b', {}, '* Points'), ` ${sc.sheet.points || 0}`));
  if (m.inventory) {
    kids.push(h('span', { class: 'chip label' }, 'ITEMS'));
    for (const it of sc.sheet.inv) {
      kids.push(
        h(
          'button',
          {
            class: 'chip item' + (sc.use === it.id || (edit && app.selInv === it.id) ? ' on' : ''),
            title: it.name || 'item',
            disabled: !(edit || play),
            onclick: () => {
              if (edit) {
                app.selInv = app.selInv === it.id ? null : it.id;
                app.selId = null;
                render();
              } else {
                app.draft.use = app.draft.use === it.id ? null : it.id;
                if (app.draft.use) oneAction('item'); // in an adventure this is the turn's one action
                changed();
              }
            },
          },
          glyphNode(app.code, it.asset),
        ),
      );
    }
    if (!sc.sheet.inv.length) kids.push(h('span', { class: 'dim small' }, edit ? 'empty — select something on stage and tap “Give”' : 'empty'));
  }
  el.hidden = !kids.length;
  el.replaceChildren(...kids.filter(Boolean));
}
export function setRules(patch) {
  const rules = { ...app.S.rules, ...patch };
  if (rules.modules.stats && !app.draft.sheet.stats.length)
    app.draft.sheet.stats = [
      { id: rid(), name: 'Health', value: 5, max: 5 },
      { id: rid(), name: 'Gold', value: 0, max: null },
    ];
  app.S.rules = rules;
  markPending('rules', rules); // shown at once; a state already on its way must not take it back
  saveDraft();
  render();
  act('settings', { rules }, 3).catch((e) => {
    if (app.pending.rules && app.pending.rules.value === rules) dropPending('rules');
    toast(e.message);
  });
}

/* ---------- panel ---------- */
function recap(scene) {
  const lines = [];
  if (scene.narration) lines.push(h('div', {}, h('i', {}, scene.narration)));
  for (const e of scene.entities) if (e.say) lines.push(h('div', {}, glyphNode(app.code, e.asset, 'mini'), ' “' + e.say + '”'));
  return lines.length ? h('div', { class: 'card recap' }, lines) : null;
}
export function typeCard() {
  const r = app.S.rules;
  return h(
    'div',
    { class: 'card' },
    h('h3', {}, 'Story type'),
    h('p', {}, h('b', {}, TYPES.find((t) => t.id === r.type).label), h('span', { class: 'dim small' }, '  — chosen when the story was created')),
    h('p', { class: 'dim small' }, 'Layers can be switched on and off at any time:'),
    h(
      'div',
      { class: 'chips wrap' },
      MODULES.map((m) =>
        h(
          'button',
          { class: r.modules[m.id] ? 'on' : '', title: m.hint, onclick: () => setRules({ modules: { ...r.modules, [m.id]: !r.modules[m.id] } }) },
          m.label,
        ),
      ),
    ),
    h('h3', {}, `How ${app.S.names.player} plays`),
    h(
      'div',
      { class: 'chips wrap' },
      PLAYER_MODES.map((m) =>
        h('button', { 'data-pmode': m.id, class: r.player === m.id ? 'on' : '', title: m.hint, onclick: () => setRules({ player: m.id }) }, m.label),
      ),
    ),
    h('p', { class: 'dim small' }, PLAYER_MODES.find((m) => m.id === r.player).hint),
  );
}

/** One line for the Player about what a turn offers, in this kind of story. */
function playerTip() {
  const { rules, names, scene } = app.S;
  if (scene.battle) return 'You are in a battle. Attack, defend, use an item — or try to escape. It lasts until one side is beaten.';
  if (rules.player === 'tell') return `Write what you want to do. ${names.director} will make it happen on the stage, and you will see it play out.`;
  if (rules.player === 'limited') return `Choose one of ${names.director}’s options. You can also walk once and add a line of speech.`;
  if (rules.type === 'adventure')
    return 'One walk and one action a turn. Click the floor to walk there. For your action, pick one under “Actions” and click what it is about — or write a Free Action instead. Things with a name can be clicked when you stand close: they answer at once, as often as you like. You can speak and strike a pose too.';
  return `Press “Walk” and click where your hero should go (once per turn).${mods().inventory ? ' Click a thing to reach for it, or an item to use it.' : ''} Clickable things show what you can do with them. Then say something, do something — or both — and end your turn.`;
}
function buildPanel() {
  const p = $('#panel');
  p.replaceChildren();
  if (app.S.ended)
    return void add(
      p,
      h('div', { class: 'card' }, h('h3', {}, 'The story has ended'), h('p', { class: 'dim' }, 'Flip through it together, or start a new one.')),
      recap(app.S.scene) || '',
    );
  /* a round of a battle is playing — the last one, perhaps, with the turn already the Director's: the Director watches
     it to the end before the tools (and the outcome) come up */
  if (app.fight && app.S.you === 'director') return void add(p, watchCard());
  if (!myTurn() || app.S.you !== 'director') {
    const tips =
      app.S.you === 'spectator'
        ? null
        : myTurn()
          ? ['Your turn', playerTip()]
          : app.S.you === 'player'
            ? [
                app.S.turn === 0 ? `${app.S.names.director} is setting the stage…` : `${app.S.names.director} is deciding what happens…`,
                'The whole world is in their hands. Watch the stage.',
              ]
            : [
                `${app.S.names.player} is making a move…`,
                'When they finish you can change anything: the cast, the place, the music, what everybody says.',
              ];
    /* a battle is on: the Director watches it and keeps a hand on it (one person playing both sides gets that hand too) */
    if ((app.S.scene.battle || app.fight) && app.S.whose === 'player' && (app.S.you === 'director' || app.S.hotseat)) add(p, watchCard());
    if (app.S.info.text && app.S.you !== 'director')
      add(
        p,
        h('div', { class: 'card', id: 'howto' }, h('h3', {}, '' + (app.S.info.title || 'How to play')), h('p', { class: 'pre' }, app.S.info.text)),
      );
    if (tips) add(p, h('div', { class: 'card' }, h('h3', {}, tips[0]), h('p', { class: 'dim' }, tips[1])));
    if (app.S.you === 'director')
      add(p, h('div', { class: 'row' }, h('button', { id: 'mapOpen', class: 'grow', onclick: showMap }, 'Map & campaigns — while you wait')));
    const r = recap(app.S.scene);
    if (r) add(p, r);
    return;
  }

  buildGuided(p, guidedCtx);
}
