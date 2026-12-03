/*
 * The battle's panels. For the Player: the health of everyone in the fight, a message window and the four
 * commands — and nothing else while the fight lasts. For the Director who watches: the same view, and a hand on
 * the fight: pause it, give someone a line, decide an enemy's next move, change how hard it is, step in, call it
 * off. Rules: shared/battle.js. What happens on the stage: stage/fight.js.
 *
 * While a round is being played the panels show the fight as it stands on the stage at that moment (app.fight:
 * the frame being animated and the line of the message window), not the outcome the server already knows.
 */
import { h } from '../core/dom.js';
import { ask } from '../core/ask.js';
import { send } from '../core/net.js';
import { app, isHotseat } from '../core/state.js';
import { glyphNode } from '../core/picture.js';
import { BATTLE_LEVELS, FOE_MOVES, livingFoes, heroHealth, weaponOf, itemHeals } from '../shared/battle.js';
import { plainName } from '../core/catalog.js';
import { thingKind, numberAlike, fightLabel } from '../shared/names.js';
import { isPhone } from '../shell/device.js';

/** What a thing nobody named looks like, read as the server reads it for the fight's lines (server/sprites.js kindIn). */
const kindOf = (e) => thingKind(e.asset, (a) => (app.S.assets.find((x) => 'c:' + x.id === a) || {}).name, plainName);
/** What the fight calls each thing of scene `sc` on its health bar and in every list — as its lines do: "Gerald",
 * "Ghoul 2", "Ghoul" (shared/names.js). The Battle screen names its enemies with it too; name.number(e) is a
 * look-alike's number alone ('2'), '' for a thing that has none. */
export function fightNames(sc) {
  const nth = numberAlike(sc, kindOf, sc.battle && sc.battle.nth),
    name = (e) => fightLabel(e, kindOf, nth);
  name.number = (e) => (!e.name && nth[e.id] ? nth[e.id].slice(nth[e.id].lastIndexOf(' ') + 1) : '');
  return name;
}
/** Enemies in the order they stand on the stage, from left to right — as their numbers go ("Ghoul 1", "Ghoul 2"). */
function leftToRight(list) {
  const at = (e) => (app.S.scene.entities.find((x) => x.id === e.id) || e).x || 0; // where it stands, not where a blow carries it
  return [...list].sort((a, b) => at(a) - at(b));
}
const levelName = (b) => (BATTLE_LEVELS.find((l) => l[0] === b.level) || [0, ''])[1];
/** The fight as the stage shows it right now. */
const fightScene = () => (app.fight && app.fight.frame) || app.S.scene;
const playing = () => !!app.fight;
/** The fight was not decided but called off by the Director (shared/battle.js: an 'end' event with result 'stopped'). */
const calledOff = () => !app.S.scene.battle && !!app.S.fight && (app.S.fight.events || []).some((e) => e.t === 'end' && e.result === 'stopped');

/* ---------- health: one bar each, kept in step with the stage ---------- */
const bar = (cls, name, hp, max, id) =>
  h(
    'div',
    { class: 'bar ' + cls, 'data-id': id || '' },
    h('b', {}, name),
    h('span', {}, `${hp} / ${max}`),
    h('i', { style: `width:${(hp / (max || 1)) * 100}%` }),
  );
function hud(sc) {
  const hp = heroHealth(sc),
    weapon = weaponOf(sc),
    nameOf = fightNames(sc);
  return h(
    'div',
    { class: 'battlehud' },
    bar('hero', app.S.names.player + (weapon ? ' (armed)' : ''), hp.get(), hp.max, sc.heroId),
    leftToRight(livingFoes(sc)).map((e) => bar('foe', nameOf(e), e.hp, e.maxHp, e.id)),
  );
}
/** A blow has landed on the stage: move the bars and the message, without redrawing the panels. */
export function syncBattle() {
  const sc = fightScene(),
    hp = heroHealth(sc);
  for (const el of document.querySelectorAll('.battlehud .bar')) {
    const id = el.dataset.id,
      e = sc.entities.find((x) => x.id === id),
      now = id === sc.heroId ? [hp.get(), hp.max] : e && e.hp != null ? [e.hp, e.maxHp] : null;
    if (!now) {
      el.classList.add('down'); // beaten, or gone
      el.querySelector('i').style.width = '0';
      continue;
    }
    el.querySelector('span').textContent = `${now[0]} / ${now[1]}`;
    el.querySelector('i').style.width = (now[0] / (now[1] || 1)) * 100 + '%';
    el.classList.toggle('low', now[0] <= now[1] * 0.3);
  }
  for (const el of document.querySelectorAll('.battlemsg')) el.textContent = (app.fight && app.fight.msg) || el.dataset.idle || '…'; // (between lines: what each box says when nothing happens)
}

/* ---------- the Player ---------- */
/** Carry out a command of the Player's: the round is fought on the server and played on both screens. */
export function battleCmd(move, extra = {}) {
  const b = app.S.scene.battle;
  if (!b || b.paused || app.battle.busy || app.cut) return;
  app.battle.busy = true;
  app.ui.battleMenu = '';
  clearTimeout(app.battle.timer);
  const battle = app.battle; // a new turn starts over with its own
  battle.timer = setTimeout(() => (battle.busy = false), 8000);
  send('battle', { turn: app.S.turn, move, ...extra }, 2, () => (battle.busy = false));
}
/** The Player's whole footer during a battle. rebuild() redraws it. */
export function battleBox(rebuild) {
  const sc = fightScene(),
    b = sc.battle || app.S.scene.battle,
    live = app.S.scene.battle, // null once the fight is decided: then only its last round is still playing
    foes = livingFoes(sc),
    nameOf = fightNames(sc),
    menu = app.ui.battleMenu || '',
    busy = playing() || app.battle.busy || !live;
  const ready = !busy && !(live && live.paused);
  /* when the commands come (the turn begins, a round has been played), a phone brings them into sight: with two foes
     or more the box is taller than the room under the stage */
  if (ready && !app.battle.shown && isPhone())
    requestAnimationFrame(() => {
      const c = document.querySelector('#battleBox .battlecmds');
      if (c) c.scrollIntoView({ block: 'nearest' });
    });
  app.battle.shown = ready; // (app.battle starts over with every turn)
  const cmd = (id, label, fn, on, off) =>
    h('button', { 'data-cmd': id, class: on ? 'on' : '', disabled: !!off, title: off || null, onclick: fn }, label);
  const open = (id) => () => {
    app.ui.battleMenu = menu === id ? '' : id;
    const col = document.getElementById('right'),
      top = col ? col.scrollTop : 0;
    rebuild();
    const pick = document.querySelector('#battleBox .battlepick');
    if (!pick) return;
    /* on a phone the list comes under the commands, past the bottom edge: it is brought into sight, and the question
       above it stays in sight too (the browser's own scroll anchoring would carry it off the top) */
    if (col) col.scrollTop = top;
    pick.scrollIntoView({ block: 'nearest' });
  };
  const idle = live && live.paused ? `${app.S.names.director} has paused the battle…` : '…';
  const message = playing()
    ? (app.fight && app.fight.msg) || idle
    : live && live.paused
      ? idle
      : app.battle.busy
        ? '…'
        : menu === 'attack'
          ? 'Attack whom?'
          : menu === 'item'
            ? 'Use what?'
            : `What will ${app.S.names.player} do?`;
  return h(
    'div',
    { class: 'battlebox' + (busy ? ' busy' : ''), id: 'battleBox' },
    h('b', { class: 'actlab' }, `Battle — round ${b ? b.round : ''}${b ? ' · ' + levelName(b) : ''}`),
    h('div', { id: 'battleHud' }, hud(sc)),
    h('div', { class: 'battlemsg', id: 'battleMsg', 'data-idle': idle }, message),
    ready &&
      h(
        'div',
        { class: 'battlecmds' },
        cmd('attack', 'Attack', foes.length === 1 ? () => battleCmd('attack', { id: foes[0].id }) : open('attack'), menu === 'attack'),
        cmd('defend', 'Defend', () => battleCmd('defend')),
        cmd('item', `Item (${sc.sheet.inv.length})`, open('item'), menu === 'item', !sc.sheet.inv.length && 'You carry nothing'),
        cmd('escape', `Escape (${live.flee}%)`, () => battleCmd('escape')),
      ),
    !busy &&
      menu === 'attack' &&
      h(
        'div',
        { class: 'battlepick' },
        leftToRight(foes).map((e) =>
          h('button', { 'data-foe': e.id, onclick: () => battleCmd('attack', { id: e.id }) }, `${nameOf(e)}  ${e.hp}/${e.maxHp}`),
        ),
      ),
    !busy &&
      menu === 'item' &&
      h(
        'div',
        { class: 'battlepick' },
        sc.sheet.inv.length
          ? sc.sheet.inv.map((it) =>
              h(
                'button',
                { onclick: () => battleCmd('item', { item: it.id, id: foes[0] && foes[0].id }) },
                glyphNode(app.code, it.asset, 'mini'),
                ` ${it.name || ''} — ${itemHeals(it) ? 'heals you' : 'throw it'}`,
              ),
            )
          : h('small', { class: 'dim' }, 'You carry nothing.'),
      ),
  );
}

/* ---------- the Director ---------- */
const direct = (op, extra = {}) => send('battleDirect', { op, ...extra }, 2);
/** For the Director who watches: the fight as it stands, and a hand on it. */
export function watchCard() {
  const sc = fightScene(),
    live = app.S.scene.battle,
    b = sc.battle || live;
  if (!b) return null;
  if (isHotseat() && !live)
    return calledOff()
      ? h(
          'div',
          { class: 'card', id: 'liveCard' },
          h('h3', {}, 'The battle is called off'),
          h('p', { class: 'dim' }, 'Nobody wins. The turn comes back to you.'),
        )
      : h('div', { class: 'card', id: 'liveCard' }, h('h3', {}, 'The battle is decided'), h('p', { class: 'dim' }, 'Watch the last round…'));
  const both = isHotseat(), // one person plays both sides: the Player's panel already shows the fight
    foes = live ? livingFoes(app.S.scene) : [],
    nameOf = fightNames(app.S.scene),
    who = h(
      'select',
      { id: 'liveSayWho', title: 'Who speaks' },
      leftToRight(app.S.scene.entities.filter((e) => !e.tie))
        .sort((a, b) => (b.id === app.S.scene.heroId) - (a.id === app.S.scene.heroId)) // the hero first, then the rest as they stand
        .map((e) =>
          h(
            'option',
            { value: e.id },
            e.id === app.S.scene.heroId ? app.S.names.player : nameOf(e) + (e.hidden ? ' (invisible)' : ''), // the Player does not hear it
          ),
        ),
    ),
    line = h('input', {
      id: 'liveSayText',
      class: 'grow',
      maxlength: 160,
      placeholder: 'A line…',
      title: 'A line, spoken at once',
      enterkeyhint: 'send',
    });
  const speak = () => {
    const text = line.value.trim();
    if (!text) return;
    direct('say', { id: who.value, text });
    line.value = '';
  };
  line.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') speak();
  });
  return h(
    'div',
    { class: 'card battlecard', id: 'liveCard' },
    h('h3', {}, both ? 'The Director’s hand' : `Battle — round ${b.round} · ${levelName(b)}`),
    !both && hud(sc),
    !both &&
      h(
        'div',
        { class: 'battlemsg', 'data-idle': live && live.paused ? 'Paused. The fight waits for you.' : '…' },
        playing()
          ? (app.fight && app.fight.msg) || (live && live.paused ? 'Paused. The fight waits for you.' : '…')
          : live && live.paused
            ? 'Paused. The fight waits for you.'
            : `${app.S.names.player} is choosing…`,
      ),
    live &&
      h(
        'div',
        { class: 'col livetools' },
        h(
          'button',
          { id: 'livePause', class: live.paused ? 'primary' : '', onclick: () => direct(live.paused ? 'resume' : 'pause') },
          live.paused ? '▶ Go on with the battle' : '⏸ Pause the battle',
        ),
        h(
          'small',
          { class: 'dim' },
          live.paused
            ? `${app.S.names.player} cannot act until you let the battle go on.`
            : 'It pauses before the next command. Lines and plans work either way.',
        ),
        h(
          'button',
          {
            id: 'liveDrama',
            class: live.dramatic ? 'on' : '',
            title: 'Camera swoops, flashes and frozen blows, big numbers, battle sounds — from the next round',
            onclick: () => direct('dramatic', { on: !live.dramatic }),
          },
          live.dramatic ? 'Dramatic Battle Effects: on' : 'Dramatic Battle Effects: off',
        ),
        h('b', { class: 'actlab' }, 'Someone speaks'),
        h('div', { class: 'row' }, who, line, h('button', { id: 'liveSay', onclick: speak }, 'Say')),
        foes.length > 0 && h('b', { class: 'actlab' }, 'Next move of the enemies'),
        leftToRight(foes).map((e) =>
          h(
            'div',
            { class: 'row liveplan' },
            h('span', { class: 'grow' }, nameOf(e)),
            h(
              'select',
              { 'data-foe': e.id, title: 'What it does in the coming round', onchange: (ev) => direct('plan', { id: e.id, move: ev.target.value }) },
              FOE_MOVES.map(([id, label]) => h('option', { value: id, selected: ((live.plan || {})[e.id] || '') === id ? '' : null }, label)),
            ),
          ),
        ),
        h(
          'div',
          { class: 'row' },
          h('span', { class: 'dim small' }, 'How hard'),
          h(
            'select',
            { id: 'liveLevel', class: 'grow', onchange: (ev) => direct('level', { level: ev.target.value }) },
            BATTLE_LEVELS.map(([id, label]) => h('option', { value: id, selected: live.level === id ? '' : null }, label)),
          ),
        ),
        h(
          'div',
          { class: 'row' },
          h(
            'button',
            {
              id: 'liveStep',
              class: 'grow',
              title: 'The turn comes to you with every tool; ending it gives the fight back',
              onclick: () => send('battlePause', {}, 2),
            },
            'Step in with all tools',
          ),
          h(
            'button',
            {
              id: 'liveOff',
              class: 'danger',
              onclick: async () => {
                if (await ask('Call the battle off? Nobody wins; the turn comes to you.', { yes: 'Call it off', no: 'Fight on', danger: true }))
                  direct('stop');
              },
            },
            'Call it off',
          ),
        ),
      ),
    b.log.length > 0 &&
      !both &&
      h(
        'div',
        { class: 'battlelog' },
        (live || b).log.slice(-6).map((l) => h('p', {}, l)),
      ),
  );
}
