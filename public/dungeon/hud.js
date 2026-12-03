/* Dungeon mode: what the hero sees around the game — the bar of hearts and things on top, the thumb pad's counters,
 * the Overlord's messages, how to play, and the cards over the game before it starts and when it is over. */
import { h, $, fill } from '../core/dom.js';
import { send } from '../core/net.js';
import * as R from '../shared/dungeon-rules.js';
import { D, hot, isLord, heroKeys, soloHero, icon } from './state.js';
import { press } from './input.js';
import { start, modePick } from './editor.js';

/** How to play: keys on a computer, the pad on a phone (phone.css shows the one that fits). */
export function controls() {
  return h(
    'div',
    { class: 'rkeys' },
    h(
      'div',
      { class: 'touch' },
      'Slide your thumb on the pad to walk. ',
      icon('sword'),
      ' swings your sword, ',
      icon('potion-red'),
      ' drinks a potion, ',
      icon('bomb'),
      ' drops a bomb — then run.',
    ),
    h(
      'div',
      {},
      h('kbd', {}, '↑'),
      h('kbd', {}, '←'),
      h('kbd', {}, '↓'),
      h('kbd', {}, '→'),
      ' or ',
      h('kbd', {}, 'W'),
      h('kbd', {}, 'A'),
      h('kbd', {}, 'S'),
      h('kbd', {}, 'D'),
      ' walk',
    ),
    h('div', {}, h('kbd', {}, 'Space'), ' swing your sword'),
    h('div', {}, h('kbd', {}, 'Q'), ' drink a potion'),
    h('div', {}, h('kbd', {}, 'E'), ' drop a bomb, then run'),
    h('div', { class: 'dim' }, 'Find keys for locked doors. Gates open when every monster in the room is gone. Take the crown to win.'),
  );
}

/** The bar over the game: hearts, keys, coins, level, whose turn; the hero's buttons where the keyboard moves the hero. */
export function hud() {
  const el = $('#rpgHud'),
    { st } = D;
  if (!st || D.S.rpg.phase === 'build') {
    if (D.hudKey !== 'x') {
      D.hudKey = 'x';
      fill(
        el,
        D.S.rpg.phase === 'build' && isLord() && D.def
          ? h('span', { class: 'dim' }, `Room ${D.editKey ? R.roomLabel(D.editKey) : ''} — pick something on the right and paint`)
          : '',
      );
    }
    return;
  }
  const o = st.hero,
    key = [o.hp, o.max, o.keys, o.potions, o.bombs, o.coins, o.lvl, o.sword, st.mode, st.turn.who, st.turn.ap, st.phase, heroKeys()].join();
  if (key === D.hudKey) return;
  D.hudKey = key;
  const hearts = [];
  for (let i = 0; i < o.max; i += 2) hearts.push(icon(o.hp >= i + 2 ? 'heart' : o.hp === i + 1 ? 'heart-half' : 'heart-empty'));
  const stat = (s, n, title) => h('span', { class: 'rstat', title }, icon(s), h('b', {}, n));
  fill(
    el,
    h('span', { class: 'hearts', id: 'rpgHearts', 'data-hp': o.hp }, hearts),
    stat('key-gold', o.keys, 'Keys'),
    stat('coin-gold', o.coins, 'Coins'),
    stat(o.sword > 1 ? 'sword-gold' : 'sword', 'Lv ' + o.lvl, 'Level'),
    st.mode === 'turn'
      ? h(
          'span',
          { class: 'rturn ' + st.turn.who, id: 'rpgTurnInfo' },
          st.turn.who === 'hero' ? `Hero’s turn · ${'●'.repeat(st.turn.ap)}${'○'.repeat(R.AP - st.turn.ap)}` : 'Overlord’s turn…',
        )
      : null,
    h('span', { class: 'grow' }),
    heroKeys() ? h('button', { id: 'rpgSword', title: 'Swing your sword (Space)', onclick: () => press('attack') }, icon('sword'), ' Space') : null,
    heroKeys()
      ? h(
          'button',
          { id: 'rpgPotion', title: 'Drink a potion (Q)', disabled: o.potions ? null : '', onclick: () => press('potion') },
          icon('potion-red'),
          ` ${o.potions} · Q`,
        )
      : stat('potion-red', o.potions, 'Potions'),
    heroKeys()
      ? h(
          'button',
          { id: 'rpgBomb', title: 'Drop a bomb (E)', disabled: o.bombs ? null : '', onclick: () => press('bomb') },
          icon('bomb'),
          ` ${o.bombs} · E`,
        )
      : stat('bomb', o.bombs, 'Bombs'),
  );
}

/** The thumb pad under the game: only on a phone, only for the hero, only while playing. */
export function padRefresh() {
  const { st } = D,
    pad = $('#rpgPad'),
    show = document.body.classList.contains('phone') && D.S.rpg.phase === 'play' && !!st && heroKeys();
  if (pad.hidden === show) pad.hidden = !show;
  if (!show) return;
  $('#padPotion').lastElementChild.textContent = st.hero.potions;
  $('#padBomb').lastElementChild.textContent = st.hero.bombs;
  $('#padPotion').classList.toggle('none', !st.hero.potions);
  $('#padBomb').classList.toggle('none', !st.hero.bombs);
}

/** The latest message of the game (a whisper of the Overlord, a locked door) shows for a few seconds. */
export function message() {
  const msg = $('#rpgMsg'),
    m = D.st && D.st.msg,
    on = m && D.S.rpg.phase === 'play' && D.clock - D.msgAt.t < 4.5;
  msg.hidden = !on;
  if (on && msg.dataset.n !== String(m.n)) {
    msg.dataset.n = m.n;
    msg.className = m.who;
    msg.textContent = m.text;
  }
}

/** The card over the game while the castle is built, for whoever is not building it (how to play is in the side panel). */
export function waitingCard() {
  if (soloHero())
    return [
      h('h2', {}, 'The castle awaits'),
      h('p', {}, 'Somewhere inside is the crown. The Overlord does not want you to have it.'),
      modePick(),
      h(
        'button',
        {
          id: 'rpgEnter',
          class: 'go primary',
          onclick: () => {
            D.def = R.randomDef();
            start();
          },
        },
        'Enter the castle ▶',
      ),
    ];
  return [
    h('h2', {}, 'The Overlord is building the castle…'),
    h('p', {}, `${D.S.names.director} is laying traps, hiding keys and feeding the monsters.`),
  ];
}

/** "1 room", "3 rooms", "0 coins". */
const count = (n, what) => `${n || 0} ${what}${n === 1 ? '' : 's'}`;

/** The card when the game is over: who won, how it went, and what next. */
export function overCard() {
  const { S, st } = D,
    heroWon = S.rpg.winner === 'player',
    mine = hot() || S.you === 'spectator' ? null : (S.you === 'player') === heroWon,
    s = (st && st.stats) || {},
    again = (label) => h('button', { id: 'rpgAgain', class: 'go primary', onclick: () => send('rpgAgain', {}, 1) }, label);
  return [
    h('h2', {}, heroWon ? 'The hero takes the crown!' : 'The castle claims another hero'),
    h('p', {}, mine == null ? '' : mine ? 'You win!' : 'You lose — this time.'),
    st &&
      h(
        'p',
        { class: 'dim' },
        [count(s.kills, 'monster') + ' slain', count(s.rooms, 'room') + ' explored', count(st.hero.coins, 'coin'), `level ${st.hero.lvl}`]
          .map((x) => x.replace(/ /g, '\u00a0')) // each piece kept on one line
          .join(' · '),
      ),
    isLord()
      ? again('Back to the castle workshop')
      : soloHero()
        ? again('Another castle')
        : h('p', { class: 'dim' }, 'The Overlord can build a new castle.'),
  ];
}
