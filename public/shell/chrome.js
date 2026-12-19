/* Around every game: the top bar, the banner under it, and the turn clock. */
import { toggleFilterMenu } from './display.js';
import { h, $, fmt, fill, toast } from '../core/dom.js';
import { audio } from '../core/audio.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { other, roleName, myTurn, app, isHotseat, isPrep, isTesting, turnLabel, watching, playerWord } from '../core/state.js';
import { openStory } from '../story/viewer.js';
import { leave } from './home.js';
import { setDevice, isPhone } from './device.js';
import { submit, testPlay } from '../story/turn.js';
import { saveScene, saveChip } from '../story/autosave.js';
import { segButtons } from '../story/screens/ui.js';
import { showOverview, showSaveLoad, setKeepSets, pickStage, syncAside, guidedCtx } from '../story/director.js';
import { benchOffered, benchName, liveName, liveThumb, leaveBench } from '../story/bench.js';
import { showEnding } from '../story/ending.js';
import { shareLink, copyLink } from './invite.js';
import { inApp } from './desktop.js';

/** The top bar has the Director's own buttons (and the one person's who plays both sides or prepares a campaign). */
const directorBar = () => !app.S.rpg && (app.S.you === 'director' || isHotseat());
/** Whoever opens this story's link can only watch it: both sides are taken (one person plays both, or the computer
 * plays one), or you are watching it yourself. */
const linkWatches = () => app.S.hotseat || app.S.bot || watching();
/** What the link of this story does: it invites the other side — or, when both sides are taken, lets someone watch. */
const linkSays = () => (inApp() ? 'Copy the story code' : linkWatches() ? 'Copy a link to let someone watch this story' : 'Copy the invite link');
/** Back to the start screen, whoever you are: the story goes on, and Continue there brings you back (a turn not yet
 * sent is kept). Asked first only when the last changes could not be saved. */
const exitStory = () => (app.S.rpg ? leave() : guidedCtx.leave());
const EXIT_TITLE = 'Leave: back to the start screen — the story goes on, and Continue there brings you back';
/** On a phone the top bar keeps the names, the story so far, the Director's two hubs and the sound; the rest waits
 * under MENU: the invite link, the screen filter, the computer layout, and leaving. */
function phoneMenu(anchor) {
  if (overlayOpen('topMenu')) return closeOverlay('topMenu');
  const r = anchor.getBoundingClientRect(),
    close = () => closeOverlay('topMenu'),
    away = (ev) => {
      if (!menu.contains(ev.target) && !anchor.contains(ev.target)) close();
    };
  const menu = openOverlay('topMenu', { onEscape: close, onClose: () => document.removeEventListener('pointerdown', away) });
  menu.style.cssText = `top:${Math.round(r.bottom + 4)}px;right:${Math.max(4, Math.round(innerWidth - r.right))}px;max-height:${Math.max(160, Math.round(innerHeight - r.bottom - 10))}px`; // (a low window: it scrolls)
  const item = (attrs, name, hint, fn) =>
    h(
      'button',
      {
        ...attrs,
        onclick: () => {
          close();
          fn();
        },
      },
      name,
      h('small', {}, hint),
    );
  fill(
    menu,
    h('b', {}, 'Menu'),
    /* (a campaign being prepared has nobody to invite: whoever opened its link could only watch it being made) */
    !isPrep() &&
      item(
        { id: 'menuLink' },
        linkWatches() ? 'Link to watch' : 'Invite link',
        linkWatches() ? `Story code ${app.code} — whoever opens it watches the story` : `Story code ${app.code} — send it to whoever should join`,
        shareLink,
      ),
    item({ id: 'fxBtn', 'aria-label': 'Screen filter' }, 'Screen filter', 'How the picture looks on this phone', () => toggleFilterMenu(anchor)),
    item({ id: 'devBtn', 'aria-label': 'Phone or computer layout' }, 'Computer layout', 'The screen as it is on a computer', () =>
      setDevice('computer', true),
    ),
    item({ id: 'exitBtn', 'aria-label': 'Leave' }, 'Leave the story', 'Back to the start screen — Continue there brings you back', exitStory),
  );
  setTimeout(() => {
    if (menu.isConnected) document.addEventListener('pointerdown', away);
  }, 0);
}
/** The scene of the map the stage shows (preparing a campaign: the one being worked on). */
function sceneName() {
  const sc = myTurn() && app.draft ? app.draft : app.S.scene,
    d = sc && (app.S.scenes || []).find((x) => x.id === sc.sceneId);
  return d ? d.name : '';
}
/** The campaign being prepared, by its name. */
const campName = () => (app.S.camp && app.S.camp.name) || 'New campaign';
/** The one who tries the campaign out (not someone watching the test). */
const tester = () => isTesting() && !watching();
/** Everything the top bar and the banner show: they are drawn again only when this changes (or with `force`). */
function chromeKey() {
  const S = app.S;
  return JSON.stringify([
    app.code,
    app.connected,
    S.you,
    S.whose,
    S.ended,
    S.ending && S.ending.id,
    S.rpg,
    S.hotseat,
    S.testing,
    S.prep,
    S.paused,
    S.bot,
    S.online,
    S.joined,
    S.names,
    S.info.title,
    S.mode,
    S.settings.keepSets,
    S.camp && S.camp.locks && S.camp.locks.keepSets,
    S.camp && S.camp.name,
    S.prep && sceneName(),
    app.saveState,
    app.bench && [app.bench.sceneId, benchName(), liveName(), S.turn], // the workbench, and the live stage it shows in small
    isPhone(),
    audio.icon,
  ]);
}
let chromeFor = '';
export function renderChrome(force) {
  if (!app.S) return;
  const key = chromeKey();
  if (key === chromeFor && !force) return;
  chromeFor = key;
  /* a side nobody has taken yet is shown by what it is, dim: "Player" — the link brings someone in. A phone's bar has
     room for a first name: "Dorothea", not "Dor…" (the whole name is the chip's title) */
  const named = (role) => (isPhone() && app.S.names[role].trim().split(/\s+/)[0]) || app.S.names[role];
  const who = (role) =>
    h(
      'span',
      {
        title: !app.S.joined[role]
          ? `No ${roleName(role)} yet — the invite link brings one in`
          : app.S.names[role] === roleName(role)
            ? roleName(role)
            : `${app.S.names[role]} — ${roleName(role)}`,
        class:
          'who' +
          (app.S.you === role && !isHotseat() ? ' me' : '') +
          (!app.S.ended && app.S.whose === role && app.S.joined[role] ? ' turn' : '') + // (an empty seat plays nothing)
          (app.S.joined[role] ? '' : ' empty'),
      },
      h('i', { class: 'dot' + (app.S.online[role] ? ' on' : '') }),
      h('b', {}, app.S.joined[role] ? named(role) : roleName(role)),
      app.S.bot === role ? h('small', {}, ' cpu') : null,
    );
  $('#top').classList.toggle('both', isHotseat()); // one person on both sides: a phone shows only whose turn it is
  const phone = isPhone();
  fill(
    $('#top'),
    who('director'),
    who('player'),
    h('span', { class: 'grow storyname' }, app.S.info.title ? `“${app.S.info.title}”` : ''),
    /* (a campaign being prepared has nobody to invite: whoever opened its link could only watch it being made) */
    !phone &&
      !isPrep() &&
      h(
        'button',
        { class: 'code', 'aria-label': linkSays(), title: linkSays(), onclick: copyLink },
        inApp() ? 'CODE' : 'LINK', // the desktop app has no link to give (shell/invite.js)
        h('span', { class: 'codetxt' }, ' ' + app.code),
      ),
    !app.S.rpg && h('button', { onclick: openStory, 'aria-label': 'Story so far', title: 'Story so far' }, 'LOG'),
    directorBar() &&
      h(
        'button',
        {
          id: 'saveLoadBtn',
          onclick: () => showSaveLoad('stage'),
          'aria-label': 'Save / Load',
          title: 'Save / Load: stages, rooms, cast, places, campaigns, games',
        },
        'SAVE',
      ),
    directorBar() &&
      h(
        'button',
        {
          id: 'overviewBtn',
          onclick: () => showOverview('map'),
          'aria-label': 'Campaign overview',
          title: 'Campaign overview: map, title, hero, settings, ways between scenes',
        },
        'CAMP',
        h('span', { class: 'wide' }, 'AIGN'),
      ),
    h(
      'button',
      {
        onclick: (e) => {
          audio.unlock();
          e.currentTarget.textContent = audio.cycle();
          audio.sfx('pop');
        },
        'aria-label': 'Sound',
        title: 'Sound: loud, quiet, off',
      },
      audio.icon,
    ),
    !phone &&
      h(
        'button',
        {
          id: 'fxBtn',
          'aria-label': 'Screen filter',
          title: 'Screen filter: how the picture looks on this device',
          onclick: (e) => toggleFilterMenu(e.currentTarget),
        },
        'FX',
      ),
    !phone &&
      h(
        'button',
        {
          id: 'devBtn',
          onclick: () => setDevice('phone', true),
          'aria-label': 'Phone or computer layout',
          title: 'Switch between the phone and the computer layout',
        },
        'PC',
      ),
    !phone && h('button', { id: 'exitBtn', onclick: exitStory, 'aria-label': 'Leave', title: EXIT_TITLE }, 'EXIT'),
    phone &&
      h(
        'button',
        { id: 'menuBtn', 'aria-label': 'Menu', title: 'Invite link, screen filter, layout, leave', onclick: (e) => phoneMenu(e.currentTarget) },
        'MENU',
      ),
  );

  const b = $('#banner');
  let content = null;
  if (!app.connected) content = ['Reconnecting…'];
  else if (app.S.ended && app.S.ending)
    content = [
      h('span', { class: 'grow endtitle' }, `The End — “${app.S.ending.title || app.S.ending.name}”`), // (one line: a long title is cut)
      h(
        'button',
        { id: 'endingShow', class: 'primary', onclick: () => showEnding(app.S.ending, { endTest: tester() ? () => testPlay(true) : null }) },
        'The ending',
      ), // ("Read the story" is the big button with the tools: once on the screen)
      tester() &&
        h(
          'button',
          { id: 'testStop', title: 'Back to preparing: everything is as it was before the test', onclick: () => testPlay(true) },
          '■ End test',
        ),
    ].filter(Boolean);
  else if (app.S.ended)
    content = [
      'The End.', // ("Read the story" is the big button with the tools)
      tester() &&
        h(
          'button',
          { id: 'testStop', title: 'Back to preparing: everything is as it was before the test', onclick: () => testPlay(true) },
          '■ End test',
        ),
    ].filter(Boolean);
  else if (isHotseat() && app.S.rpg)
    content = [
      isPhone()
        ? 'Both sides: the pad moves the hero, the Overlord’s powers are below'
        : 'You play both sides — the keyboard moves the hero, the panel on the right is the Overlord',
    ];
  else if (watching() && isPrep())
    content = [
      h(
        'span',
        { class: 'grow campname' },
        `“${campName()}” is being ${isTesting() ? 'tried out' : 'prepared'} — you are watching. Nothing can be changed from here.`,
      ),
    ];
  else if (isTesting())
    content = [
      modeRow(),
      h(
        'span',
        { class: 'grow testsay' },
        isPhone() // (a phone's banner is narrow: TEST CAMPAIGN beside it says the rest)
          ? `${turnLabel()} — nothing kept`
          : `Test play — now you are the ${roleName(app.S.whose)}. Nothing you do here is kept.`,
      ),
      h(
        'button',
        { id: 'testStop', class: 'primary', title: 'Back to preparing: everything is as it was before the test', onclick: () => testPlay(true) },
        '■ End test',
      ),
    ];
  else if (isPrep()) {
    const scene = sceneName();
    content = [
      modeRow(),
      h('span', { class: 'grow campname' }, `“${campName()}”${scene ? ' — ' + scene : ''}`),
      saveChip(),
      h(
        'button',
        {
          id: 'campQuickSave',
          class: 'primary',
          title: 'Every change is saved by itself: this saves the stage into its scene and the campaign into your library now (Ctrl+S)',
          onclick: () => saveScene(),
        },
        'Save Scene to Campaign',
      ),
    ];
  } else if (app.bench && directorBar()) {
    /* the workbench: another stage being prepared while the story is played (story/bench.js); a phone has no room for
       the live picture: where the Player is and their clock go on a line of their own (.benchline) */
    const where = (start) => `${playerWord(start)} is ${liveName() ? `in “${liveName()}”` : 'elsewhere'}`;
    content = [
      directRow(),
      h(
        'span',
        { class: 'grow benchname' },
        h('span', { class: 'benchwhat' }, `Preparing “${benchName()}”`),
        h('span', { class: 'benchwhere' }, ` — ${where()}`), // (it gives way first: the live picture beside it says it too)
      ),
      h(
        'span',
        { id: 'benchLive', class: 'benchlive', title: 'The live stage, as it is now' },
        liveThumb(),
        h('span', { id: 'benchClock' }, benchClock()),
      ),
      h('span', { class: 'benchline' }, `${where(true)} · `, h('span', { id: 'benchClock2' }, benchClock(true))),
      saveChip(),
      h(
        'button',
        {
          id: 'benchBack',
          class: 'primary',
          title: 'The live stage again — you are asked first what becomes of the changes made here',
          onclick: () => leaveBench('back'),
        },
        '◀ Back to Directing',
      ),
    ];
  } else {
    /* a story being played: the one message there is (if any), after the Director's mode and keep switch */
    let msg = null;
    if (isHotseat())
      msg = [
        h(
          'span',
          { class: 'turnsay' },
          h('span', { class: 'long' }, `${turnLabel()} — you play both sides`),
          h('span', { class: 'short' }, turnLabel()), // a phone's narrow banner: whose turn it is, whole (the top bar names the side too)
        ),
      ];
    else if (watching()) msg = ['You are watching this story.'];
    else if (!app.S.joined[other()])
      msg = [
        `Invite your ${roleName(other())} — code ${app.code}`,
        h('button', { class: 'primary', onclick: shareLink }, inApp() ? 'Copy code' : 'Share link'),
      ];
    else if (!app.S.online[other()]) msg = [`${app.S.names[other()]} is offline${app.S.paused ? ' — the clock is paused' : ''}`];
    content = directorBar() ? [directRow(), keepSwitch(), ...(msg || [])] : msg;
  }
  b.classList.toggle('directing', !!content && content.some((c) => c && c.id === 'keepMode'));
  b.classList.toggle('benching', !!app.bench);
  b.hidden = !content;
  if (content) b.replaceChildren(...content.map((c) => (typeof c === 'string' ? h('span', {}, c) : c)));
}
/** The Director's mode while a story is played: DIRECTING (the Player plays the hero), or PREPARATION of another stage
 * on the workbench (one the Player is not in: they see nothing of it until it is saved). */
function directRow() {
  const bench = !!app.bench,
    can = benchOffered() && !app.S.scene.battle,
    player = app.S.names.player;
  return h(
    'span',
    { class: 'modes', role: 'group', 'aria-label': 'Mode' },
    ...segButtons(
      [
        [
          'direct',
          'DIRECTING',
          {
            id: 'modeDirect',
            'aria-pressed': String(!bench),
            title: bench ? 'Back to the live stage' : `Directing: you stage the world, ${player} plays the hero`,
          },
        ],
        [
          'prep',
          'PREPARATION',
          {
            id: 'modePrep',
            'aria-pressed': String(bench),
            disabled: !bench && !can,
            title: bench
              ? 'Preparing another stage — press to pick another'
              : can
                ? `Prepare another stage — one ${player} is not in. They see nothing of it until you save it`
                : app.S.scene.battle
                  ? 'Not during a battle'
                  : 'On the Director’s turn',
          },
        ],
      ],
      bench ? 'prep' : 'direct',
      (v) => (v === 'direct' ? bench && leaveBench('back') : pickStage()),
      { grow: false },
    ),
  );
}
/** The workbench's live picture: whose turn it is, and the clock (`short`: after where the Player is, on a phone). */
function benchClock(short = false) {
  const S = app.S;
  if (S.whose === 'director') return 'your turn';
  if (S.remainingMs == null) return short ? 'their turn' : `${S.names.player}’s turn`;
  const r = S.paused ? S.remainingMs : Math.max(0, app.localDeadline - performance.now());
  return short ? `${fmt(r)} left` : `${S.names.player} ${fmt(r)}`;
}
/** Whether a stage keeps what happened on it when the story leaves it ("changes kept"), or is as the campaign has it
 * again the next time ("changes undone when left"). Greyed when the campaign locked it in. */
function keepSwitch() {
  const on = !!app.S.settings.keepSets,
    locked = !!(app.S.camp && app.S.camp.locks && app.S.camp.locks.keepSets),
    mine = !app.S.hotseat || app.S.whose === 'director'; // one person playing both sides: on the Director's turn
  return h(
    'button',
    {
      id: 'keepMode',
      class: 'keepmode' + (on ? ' kept' : ''),
      disabled: locked || !mine,
      title: locked
        ? 'Locked by the campaign'
        : on
          ? 'A place keeps what happened in it when the story leaves it — press to have changes undone instead'
          : 'A place is as the campaign has it again when the story comes back — press to keep changes instead',
      onclick: () => setKeepSets(!on),
    },
    h('span', { class: 'long' }, on ? 'Stages: changes kept' : 'Stages: changes undone when left'),
    h('span', { class: 'short' }, on ? 'Changes kept' : 'Changes undone'), // a phone's narrow banner
    locked ? h('small', {}, ' (locked)') : null,
  );
}
/** The Director's mode while a campaign is prepared: PREPARATION, or TEST CAMPAIGN (it is played as the Player). */
function modeRow() {
  const now = app.S.mode === 'test' ? 'test' : 'prep';
  return h(
    'span',
    { class: 'modes', role: 'group', 'aria-label': 'Mode' },
    ...segButtons(
      [
        ['prep', 'PREPARATION', { id: 'modePrep', title: 'Prepare the campaign: every change is saved by itself' }],
        [
          'test',
          'TEST CAMPAIGN',
          { id: 'modeTest', title: 'Play it as the Player, from the stage as it is now — when the test ends, everything is as it was' },
        ],
      ],
      now,
      (v) => v !== now && testPlay(v === 'prep'),
      { grow: false },
    ),
  );
}
let lastTick = 0;
let warned = -1; // the turn the last ten seconds were announced in
export function tick() {
  if (!app.S || !app.code) return;
  syncAside(); // the clock holds while the Director works on the campaign, aside from the turn
  const bc = app.bench && $('#benchClock'),
    bc2 = app.bench && $('#benchClock2');
  if (bc) bc.textContent = benchClock();
  if (bc2) bc2.textContent = benchClock(true);
  const bar = $('#clock i'),
    lab = $('#tlabel');
  if (app.S.remainingMs == null || app.S.ended) {
    bar.style.width = '0';
    if (lab) lab.textContent = '';
    return;
  }
  const full = app.S.settings.turnSeconds * 1000 || 1;
  const r = app.S.paused ? app.S.remainingMs : Math.max(0, app.localDeadline - performance.now());
  bar.style.width = Math.min(100, (r / full) * 100) + '%';
  bar.className = r < 10000 ? 'low' : '';
  const sec = Math.ceil(r / 1000);
  if (!app.S.paused && myTurn() && sec <= 5 && sec > 0 && sec !== lastTick) {
    lastTick = sec;
    audio.sfx('tick');
  }
  if (!app.S.paused && myTurn() && r > 0 && r <= 10000 && full > 10000 && warned !== app.S.turn) {
    warned = app.S.turn;
    toast('Ten seconds left — then the turn is sent as it stands');
  }
  if (lab) lab.textContent = ' · ' + fmt(Math.min(r, full)) + (app.S.paused ? ' (paused)' : '');
  if (r <= 0 && !app.S.paused && myTurn() && !app.submitting && app.autoTurn !== app.S.turn) {
    app.autoTurn = app.S.turn;
    submit();
  }
}
/** The clock runs by itself, four times a second. */
export function initChrome() {
  setInterval(tick, 250);
}
