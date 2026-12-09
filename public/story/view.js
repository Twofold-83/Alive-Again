/* Drawing a story screen: the stage, the Player's sheet under it, and the tool column for whoever is looking.
 * render() is the one place that decides what is drawn again (see story/redraw.js). */
import { watchCard } from './battle-ui.js';
import { renderPrep } from './prep.js';
import { renderInspect } from './closeup-ui.js';
import { renderDialogue } from './dialogue-ui.js';
import { refreshInventory } from './inventory.js';
import { assetUrl } from '../core/catalog.js';
import { audio } from '../core/audio.js';
import { h, add, fill, $, keepFocus, taps } from '../core/dom.js';
import { glyphNode } from '../core/picture.js';
import { mapOpen } from '../build/map.js';
import { guidedKey, buildGuided } from './guided.js';
import { myTurn, shown, directing, stage, heroTurn, mods, app, isAdventure, playerMode, isHotseat, playerWord } from '../core/state.js';
import { paint, stageTool, drawingOn } from './stage-opts.js';
import { renderSheet } from './sheet.js';
import { renderChrome, tick } from '../shell/chrome.js';
import { buildFoot } from './player.js';
import { setRenderer, redraw, takeDirty } from './redraw.js';
import { onCutsIdle } from './cuts.js';
import { onUndo } from './draft.js';
import { guidedCtx, showMap, pickStage, waysAfterUndo } from './director.js';
import { benchOffered } from './bench.js';
import { endingMood } from './ending.js';
import { renderDock, actionTip } from './actionbar.js';
import { varValue } from '../shared/campaign.js';
import { isPhone } from '../shell/device.js';

/** The story screen draws itself from here on; after every cut too. */
export function initView() {
  setRenderer(render, () => {
    paint();
    renderSheet();
  });
  onCutsIdle(render);
  onUndo(waysAfterUndo); // an Undo that takes a way out back takes it back on the map too, both its ends
}

/* ---------- main render ---------- */
/**
 * Draw the story screen as it stands: the stage always (cheap: it patches itself), every other part only when what
 * it shows has changed — or when it was invalidated (story/redraw.js).
 */
export function render() {
  if (!app.S) return;
  $('#right').classList.toggle('pl', app.S.you === 'player' && !app.S.ended); // phones: the Player's controls come first
  renderTitle();
  renderPrep(directing() && !app.S.ended, takeDirty('prep')); // the Director's shelf under the stage
  renderInspect(() => redraw('panel')); // a close-up over the stage
  renderDialogue(); // a conversation: the dialogue box over the stage
  const scene = shown();
  paint();
  stage.classList.toggle('edit', ((myTurn() && app.S.you === 'director') || !!app.bench) && !app.cut); // things can be dragged: the Director's
  stage.classList.toggle('drawing', drawingOn());
  stage.classList.toggle('walking', heroTurn() && app.ui.walkMode);
  audio.setMood(endingMood() || scene.mood); // (the ending's tune while it is on the screen)
  renderChrome(takeDirty('chrome'));
  renderSheet();
  renderDock(); // the Player's action bar under, over or beside the stage
  refreshInventory(); // open over the stage: it shows the story as it stands now
  if (mapOpen()) return; // the map covers the tools while it is open
  const key = panelKey();
  if (takeDirty('panel') || key !== app.uiKey) {
    app.uiKey = key;
    keepFocus($('#panel'), buildPanel); // typing goes on where it was, whatever was redrawn
    keepFocus($('#foot'), buildFoot);
  } else refreshMarks();
  tick();
}
/** Everything the tool column and the footer are built from: when this changes, they are built again. */
function panelKey() {
  const S = app.S,
    d = (myTurn() || app.bench) && app.draft;
  return [
    S.you,
    isPhone(), // (a phone puts the Director's steps in the footer, the Player's buttons two to a row: story/player.js)
    app.bench && app.bench.sceneId, // another stage on the workbench (story/bench.js)
    S.turn,
    S.whose,
    S.ended,
    S.joined.player,
    S.joined.director,
    app.submitting,
    app.selId,
    app.selInv,
    S.assets.length,
    S.settings.turnSeconds,
    JSON.stringify(S.settings.actionUi),
    S.varsShown && JSON.stringify([S.varsShown, S.scene.vars, myTurn() && app.draft && app.draft.vars]), // the Player's card of the variables shown to them
    JSON.stringify(S.rules),
    stageTool(),
    app.ui.walkMode,
    app.ui.verb,
    app.ui.actionsOpen,
    app.ui.poseOpen,
    !!app.cut,
    d && d.walked,
    d && d.target,
    d && JSON.stringify(d.point),
    d && d.use,
    d && JSON.stringify([d.reply, d.exit]),
    d && d.steps.length,
    S.scene.battle || app.fight
      ? JSON.stringify([S.scene.battle, S.fight && S.fight.n, app.ui.battleMenu, app.battle.busy, !!app.fight, S.scene.entities.length])
      : '',
    guidedKey(),
  ].join('|');
}
function refreshMarks() {
  for (const b of document.querySelectorAll('[data-mark]')) {
    const i = b.dataset.mark.indexOf('=');
    b.classList.toggle('on', String(app.draft[b.dataset.mark.slice(0, i)] ?? '') === b.dataset.mark.slice(i + 1));
  }
}
/** Before the story begins, the Player (and anyone watching) sees its title screen over the stage. */
let titleKey = '';
function renderTitle() {
  const ts = $('#titleScreen'),
    i = app.S.info,
    showTitle = app.S.turn === 0 && !(myTurn() && app.S.you === 'director') && !!(i.title || i.text || i.image),
    key = showTitle ? JSON.stringify([app.code, i.title, i.text, i.image, i.onTop, app.S.names.director, app.S.joined.director]) : '';
  if (key === titleKey) return;
  titleKey = key;
  ts.hidden = !showTitle;
  ts.style.backgroundImage = showTitle && i.image ? `linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.6)), url("${assetUrl(app.code, i.image)}")` : '';
  ts.classList.toggle('pic', !!i.image);
  ts.classList.toggle('long', (i.title || '').length > 30); // a long title in smaller letters
  if (showTitle)
    fill(
      ts,
      !(i.image && i.onTop) && h('h2', {}, i.title || 'A new story'),
      i.text && h('p', {}, i.text),
      h('small', {}, app.S.joined.director ? `${app.S.names.director} is setting the stage…` : 'Waiting for a Director to join…'),
    );
}

/* ---------- panel ---------- */
/** The campaign's variables the Player is shown — “Gold 12 · Lantern lit: yes”. A value changed in a turn shows once
 * that turn has played. */
function varsCard(S) {
  const defs = S.varsShown || [];
  if (!defs.length || S.you === 'director') return null;
  const sc = app.cut && S.before ? S.before : myTurn() && app.draft ? app.draft : S.scene, // (an answer just chosen may have changed one)
    say = (v) => {
      const x = varValue(sc, v.id, defs);
      return v.kind === 'flag' ? `${v.name}: ${x ? 'yes' : 'no'}` : v.kind === 'text' ? `${v.name}: ${x || '—'}` : `${v.name} ${x ?? 0}`;
    };
  return h('div', { class: 'card', id: 'varsShown' }, h('p', { class: 'varsline' }, defs.map(say).join(' · ')));
}
/** What was said and narrated last: kept here once the stage has let it go (stage/talk.js) — every step of the turn
 * in order, each with its title card, its narration and its lines. `film`: the next turn plays on the stage meanwhile —
 * a battle's result ("Victory!") was the fight's last word then, and is not shown beside a film it is no part of. */
function recap(scene, film) {
  const lines = [],
    ended = film && !!scene.answer && scene.answer.kind === 'battle' && !!scene.answer.over; // its card is the result
  if (scene.roll && scene.roll.by === 'director')
    lines.push(h('div', { class: 'dim' }, `${app.S.names.director} rolled ${scene.roll.value} (d${scene.roll.sides})`));
  let told = ''; // (an older story carried a step's narration into the steps after it: listed once)
  for (const f of [...(scene.steps || []), scene]) {
    if (f.card && !(ended && f === scene)) lines.push(h('div', { class: 'dim' }, '— ' + f.card + ' —'));
    if (f.letter) lines.push(h('div', { class: 'recapletter' }, f.letter.text));
    if (f.narration && f.narration !== told) lines.push(h('div', {}, h('i', {}, f.narration)));
    told = f.narration || '';
    for (const e of f.entities) if (e.say) lines.push(h('div', {}, glyphNode(app.code, e.asset, 'mini'), ' “' + e.say + '”'));
  }
  return lines.length ? h('div', { class: 'card recap' }, lines) : null;
}

/** One line for the Player about what a turn offers, in this kind of story. */
function playerTip() {
  const { names, scene } = app.S;
  if (scene.battle) return 'You are in a battle. Attack, defend, use an item — or try to escape. It lasts until one side is beaten.';
  if (playerMode() === 'tell') return `Write what you want to do. ${names.director} will make it happen on the stage, and you will see it play out.`;
  if (playerMode() === 'limited') return `Choose one of ${names.director}’s options. You can also walk once and add a line of speech.`;
  if (isAdventure())
    return `One walk and one action a turn. Click the floor to walk there. ${actionTip()} Things with a name can be clicked when you stand close: they answer at once, as often as you like. You can speak and strike a pose too.`;
  return `Press “Walk” and click where your hero should go (once per turn).${mods().inventory ? ' Click a thing to reach for it, or an item to use it.' : ''} Clickable things show what you can do with them. Then say something, do something — or both — and end your turn.`;
}
/** The variables the Player is shown, in a place of their own just above their controls — on a phone, where the controls
 * come first, above those (under the tools they would be out of sight). */
function renderVars(S) {
  let el = $('#pvars');
  if (!el) $('#right').insertBefore((el = h('div', { id: 'pvars' })), $('#foot'));
  fill(el, !S.ended && varsCard(S));
}
function buildPanel() {
  const p = $('#panel'),
    S = app.S;
  p.replaceChildren();
  renderVars(S);
  if (S.ended)
    return void add(
      p,
      h('div', { class: 'card' }, h('h3', {}, 'The story has ended'), h('p', { class: 'dim' }, 'Flip through it together, or start a new one.')),
      recap(S.scene) || '',
    );
  /* a round of a battle is playing — the last one, perhaps, with the turn already the Director's: the Director watches
     it to the end before the tools (and the outcome) come up */
  if (app.bench) return buildGuided(p, guidedCtx); // another stage on the workbench: the Director's menu works on it
  if (app.fight && S.you === 'director') return void add(p, watchCard());
  if (myTurn() && S.you === 'director') return buildGuided(p, guidedCtx); // the Director's turn: their menu
  const playing = app.cut && app.cut.kind === 'turn', // the turn that just happened is still playing on the stage
    tips =
      S.you === 'spectator'
        ? S.prep
          ? [
              `“${(S.camp && S.camp.name) || 'New campaign'}” is being ${S.testing ? 'tried out' : 'prepared'}`,
              S.testing
                ? 'You are watching a test of the campaign: nothing done in it is kept.'
                : 'You are watching it being made: the stage changes as its scenes are built. Nothing can be changed from here.',
            ]
          : [
              'You are watching',
              `${S.names.director} directs and ${S.names.player} plays the hero. You see the story as ${S.names.player} does, turn by turn — LOG shows it from the start.`,
            ]
        : S.you === 'player' && !S.joined.director
          ? [
              'Waiting for your Director',
              `Nobody is directing yet. Send them the invite link, or the code ${app.code} — the story begins as soon as they join.`,
            ]
          : myTurn()
            ? ['Your turn', taps(playing ? 'Watch what happened first — click the stage to skip ahead.' : playerTip())]
            : S.you === 'player'
              ? [
                  S.turn === 0 ? `${S.names.director} is setting the stage…` : `${S.names.director} is deciding what happens…`,
                  'The whole world is in their hands. Watch the stage.',
                ]
              : [
                  `${S.names.player} is making a move…`,
                  'When they finish you can change anything: the cast, the place, the music, what everybody says.',
                ];
  /* a battle is on: the Director watches it and keeps a hand on it (one person playing both sides gets that hand too) */
  if ((S.scene.battle || app.fight) && S.whose === 'player' && (S.you === 'director' || isHotseat())) add(p, watchCard());
  if (S.info.text && S.you !== 'director')
    add(p, h('div', { class: 'card', id: 'howto' }, h('h3', {}, '' + (S.info.title || 'How to play')), h('p', { class: 'pre' }, S.info.text)));
  if (tips) add(p, h('div', { class: 'card' }, h('h3', {}, tips[0]), h('p', { class: 'dim' }, tips[1])));
  if (S.you === 'director')
    add(
      p,
      h(
        'div',
        { class: 'row' },
        benchOffered() &&
          !S.scene.battle &&
          h(
            'button',
            {
              id: 'benchPick',
              class: 'grow',
              title: `Change a scene ${playerWord()} is not in — they see nothing of it until you save it`,
              onclick: pickStage,
            },
            'Prepare another stage',
          ),
        h('button', { id: 'mapOpen', class: 'grow', onclick: showMap }, 'Campaign overview — while you wait'),
      ),
    );
  const r = playing && S.before ? recap(S.before, true) : recap(S.scene); // what the stage has shown so far, not what it is about to
  if (r) add(p, r);
}
