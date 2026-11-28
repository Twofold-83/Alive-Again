/* Dungeon mode: the Overlord's panel during a game — dread, monsters to summon, traps and dark powers, spooks and
 * whispers. Everything goes through command() (host.js). */
import { h, add, $ } from '../core/dom.js';
import * as R from '../shared/dungeon-rules.js';
import { D, redraw, icon } from './state.js';
import { command } from './host.js';

const POWER_ICONS = [
  ['dark', 'candle'],
  ['arrows', 'arrow'],
  ['quake', 'rubble'],
  ['heal', 'potion-green'],
  ['seal', 'dungeon-door-iron'],
];

/** A button that picks something to place with the next click on the room (pressed again: put it down). */
function placer(k, cost, live, title, pic, name) {
  return h(
    'button',
    {
      'data-cost': cost,
      'data-tool': k,
      class: D.tool === k ? 'on' : '',
      disabled: live ? null : '',
      title,
      onclick: () => {
        D.tool = D.tool === k ? null : k;
        redraw();
      },
    },
    icon(pic),
    h('span', {}, name),
    h('b', {}, cost),
  );
}

/** The Overlord's tools, under the board. live: the game is still going. */
export function overlordPanel(p, live) {
  const st = D.st,
    off = live ? null : '';
  add(
    p,
    h('small', { class: 'dim', id: 'rpgViewing' }, ''),
    h('div', { class: 'dread' }, h('b', {}, 'Dread'), h('div', { class: 'bar' }, h('i', { id: 'rpgDread' })), h('span', { id: 'rpgDreadN' }, '')),
    st.mode === 'turn' ? h('button', { id: 'rpgEndTurn', class: 'go primary', onclick: () => command({ k: 'endturn' }) }, 'End my turn ▶') : null,
    h('small', { class: 'dim grp' }, 'Summon a monster — pick one, then click a floor tile'),
    h(
      'div',
      { class: 'rpow' },
      Object.entries(R.MOBS)
        .filter(([k]) => k !== 'boss')
        .map(([k, m]) => placer(k, m.cost, live, `${m.name}: ${m.hp} health`, m.sprite, m.name)),
    ),
    h('small', { class: 'dim grp' }, 'Traps and dark powers'),
    h(
      'div',
      { class: 'rpow' },
      placer('spikes', R.POWERS.spikes.cost, live, 'Pick, then click a floor tile', 'dungeon-spikes-up', 'Spikes'),
      ...POWER_ICONS.map(([k, pic]) =>
        h(
          'button',
          { 'data-cost': R.POWERS[k].cost, 'data-power': k, disabled: off, onclick: () => command({ k }) },
          icon(pic),
          h('span', {}, R.POWERS[k].name),
          h('b', {}, R.POWERS[k].cost),
        ),
      ),
    ),
    h('small', { class: 'dim grp' }, 'Spook the hero — free'),
    h(
      'div',
      { class: 'chips wrap' },
      R.SPOOKS.map(([k, l]) => h('button', { disabled: off, onclick: () => command({ k: 'spook', s: k }) }, l)),
    ),
    h(
      'form',
      {
        class: 'row',
        onsubmit: (e) => {
          e.preventDefault();
          const i = $('#rpgWhisper');
          if (i.value.trim() && command({ k: 'whisper', text: i.value })) i.value = '';
        },
      },
      h('input', { id: 'rpgWhisper', class: 'grow', maxlength: 90, placeholder: 'Whisper to the hero…', disabled: off }),
      h('button', { disabled: off }, 'Whisper'),
    ),
  );
}

/** Between panel rebuilds: the dread bar, what can be afforded, whose turn it is, which room is looked at. */
export function overlordRefresh() {
  const { st } = D,
    g = D.S.rpg;
  const bar = $('#rpgDread');
  if (bar) {
    bar.style.width = (st.dread / st.maxDread) * 100 + '%';
    $('#rpgDreadN').textContent = `${Math.floor(st.dread)} / ${st.maxDread}`;
  }
  const myTurn = st.mode !== 'turn' || st.turn.who === 'lord',
    playing = g.phase === 'play' && st.phase === 'play';
  for (const b of document.querySelectorAll('#rpgSide [data-cost]')) b.disabled = !playing || !myTurn || st.dread < +b.dataset.cost;
  const end = $('#rpgEndTurn');
  if (end) {
    end.disabled = !playing || st.turn.who !== 'lord';
    end.textContent = st.turn.who === 'lord' ? 'End my turn ▶' : 'The hero is moving…';
  }
  const v = $('#rpgViewing');
  if (v)
    v.textContent =
      D.viewKey && D.viewKey !== st.cur
        ? 'Looking at another room — click the hero’s room (@) to go back'
        : 'Click any room to look inside. You can set things up ahead of the hero.';
  if (D.viewKey === st.cur) D.viewKey = null;
}
