/*
 * The Player's own screen: the hero, what they hold in each hand, everything they carry in big tiles, their health
 * and their stats — and what can be done with an item: take it in a hand, put it away, use it.
 * Equipping changes the draft (shared/scene-model.js equipHands) and is sent with the turn; the server does the same.
 */
import { h, toast } from '../core/dom.js';
import { app, hero, myTurn, heroTurn } from '../core/state.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { oneAction } from './walk.js';
import { render } from './redraw.js';
import { glyphNode } from '../core/picture.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { assetLabel } from '../core/catalog.js';
import { equipHands } from '../shared/scene-model.js';
import { ATTRS, mod, signed, weaponStats } from '../shared/stats.js';
import { heroHealth, itemHeals } from '../shared/battle.js';
import { audio } from '../core/audio.js';
import { actionUi } from './look.js';
import { BAG } from '../shared/actionui.js';

const S = { sel: '' }; // the item picked in the grid
const root = () => document.querySelector('#invScreen');
export const inventoryOpen = () => overlayOpen('invScreen');

/** Open the screen. changed() is called when equipping changes the draft, and when the screen closes on my turn. */
export function openInventory(changed) {
  openOverlay('invScreen', { class: 'invscreen', modal: true, closeOn: ['turn'], onEscape: close });
  S.changed = changed;
  draw();
}
/** Taken away by the code (a new turn, leaving the story): nothing to tell. */
export function closeInventory() {
  closeOverlay('invScreen', 'code');
}
function close() {
  closeOverlay('invScreen');
  if (heroTurn() && S.changed) S.changed();
  else render();
}
/** A new state came: the screen shows the story as it stands now. */
export function refreshInventory() {
  if (inventoryOpen()) draw();
}

/** What the screen shows: the draft on my turn (so equipping shows at once), else the story as it stands. */
const scene = () => (myTurn() ? app.draft : app.S.scene);
const itemName = (it) => it.name || assetLabel(it.asset, '').replace(/^the /, '') || 'Something';
/** The inventory as the Director set it up (in an adventure, for the Player): its name, how much it holds, its tiles,
 * what shows on its screen. Anywhere else, as it has always been. */
export const bagOf = () => (app.S && app.S.rules.type === 'adventure' ? actionUi().bag : BAG);

function equip(hand, it) {
  const sc = scene();
  if (!heroTurn()) return toast('You can do this on your turn');
  const want = { l: (sc.sheet.inv.find((i) => i.eq === 'l') || {}).id || '', r: (sc.sheet.inv.find((i) => i.eq === 'r') || {}).id || '' };
  if (it) {
    if (want.l === it.id) want.l = '';
    if (want.r === it.id) want.r = '';
    want[hand] = it.id;
  } else want[hand] = '';
  equipHands(sc, want);
  app.draft.equip = want; // sent with the turn
  audio.sfx(it ? 'pickup' : 'pop');
  if (S.changed) S.changed();
  draw();
}

function draw() {
  const sc = scene(),
    me = hero(sc),
    inv = sc.sheet.inv,
    hp = heroHealth(sc),
    at = sc.sheet.attrs,
    sel = inv.find((i) => i.id === S.sel) || null,
    mine = heroTurn(),
    bag = bagOf();
  root().classList.toggle('named', bag.names);
  const handSlot = (hand, label) => {
    const it = inv.find((i) => i.eq === hand);
    return h(
      'button',
      {
        class: 'invslot hand' + (it && sel === it ? ' on' : ''),
        'data-hand': hand,
        title: it ? itemName(it) : 'Empty',
        onclick: () => {
          if (it) S.sel = it.id;
          else if (sel) return equip(hand, sel);
          draw();
        },
      },
      it ? glyphNode(app.code, it.asset, 'invpic') : h('span', { class: 'dim' }, '—'),
      h('small', {}, label),
    );
  };
  const w = sel && weaponStats(sel);
  root().replaceChildren(
    h(
      'div',
      { class: 'invbar' },
      me &&
        h(
          'span',
          { class: 'invface' },
          isDoll(me.asset) ? dollNode(me.asset, 'invdoll', me.pose, me.feel) : glyphNode(app.code, me.asset, 'invdoll'),
        ),
      h('b', {}, `${app.S.names.player}`),
      h(
        'span',
        { class: 'invhp' },
        'Health ',
        h('b', {}, `${hp.get()} / ${hp.max}`),
        h('i', { style: `width:${(hp.get() / (hp.max || 1)) * 100}%` }),
      ),
      app.S.rules.modules.points && h('span', {}, '* ', h('b', {}, String(sc.sheet.points || 0))),
      h('span', { class: 'grow' }),
      bag.title !== BAG.title && h('b', { class: 'invtitle' }, bag.title),
      h('span', { class: 'dim' }, `${inv.length} / ${Math.max(bag.max, inv.length)} carried`),
    ),
    h(
      'div',
      { class: 'invbody' },
      /* left: the hands, then the stats */
      (bag.hands || bag.stats) &&
        h(
          'div',
          { class: 'invleft' },
          bag.hands && [h('h4', {}, 'In hand'), h('div', { class: 'invhands' }, handSlot('l', 'Left hand'), handSlot('r', 'Right hand'))],
          bag.stats && [
            h('h4', {}, 'Stats'),
            h(
              'div',
              { class: 'invstats' },
              ATTRS.map(([k, label, means]) =>
                h('div', { class: 'invstat', title: means }, h('span', {}, label), h('b', {}, String(at[k])), h('small', {}, signed(mod(at[k])))),
              ),
            ),
          ],
        ),
      /* the hero, large */
      bag.hero &&
        h(
          'div',
          { class: 'invhero' },
          me
            ? isDoll(me.asset)
              ? dollNode(me.asset, 'invdoll', me.pose, me.feel)
              : glyphNode(app.code, me.asset, 'invdoll')
            : h('span', { class: 'dim' }, 'No hero'),
        ),
      /* everything carried, in big tiles */
      h(
        'div',
        { class: 'invright' },
        h('h4', {}, 'Carried'),
        h(
          'div',
          { class: 'invgrid', 'data-cols': bag.cols, style: bag.cols === 4 ? '' : `grid-template-columns:repeat(${bag.cols},1fr)` },
          Array.from({ length: Math.max(bag.cols * 3, Math.ceil(inv.length / bag.cols) * bag.cols) }, (_, i) => {
            const it = inv[i];
            if (!it) return h('span', { class: 'invslot empty' });
            return h(
              'button',
              {
                class: 'invslot' + (sel === it ? ' on' : '') + (it.eq ? ' held' : ''),
                'data-item': it.id,
                title: itemName(it),
                onclick: () => {
                  S.sel = S.sel === it.id ? '' : it.id;
                  draw();
                },
              },
              glyphNode(app.code, it.asset, 'invpic'),
              it.eq && h('small', { class: 'eqmark' }, it.eq === 'l' ? 'L' : 'R'),
              weaponStats(it) && h('small', { class: 'wpnmark' }, '⚔'),
              bag.names && h('small', { class: 'invname' }, itemName(it)),
            );
          }),
        ),
      ),
    ),
    /* the picked item, and what can be done with it */
    h(
      'div',
      { class: 'invfoot' },
      h(
        'div',
        { class: 'invinfo' },
        sel
          ? [
              h('b', {}, itemName(sel)),
              sel.eq && h('span', {}, `Held in the ${sel.eq === 'l' ? 'left' : 'right'} hand`),
              w && h('span', {}, `Weapon — damage ${signed(w.dmg)}, speed ${signed(w.speed)}, aim ${signed(w.hit)}%`),
              itemHeals(sel) && h('span', {}, 'It heals, in a battle'),
            ]
          : h('span', { class: 'dim' }, inv.length ? 'Pick something to see what it is.' : 'You carry nothing.'),
      ),
      h(
        'div',
        { class: 'invbtns' },
        bag.hands && [
          h('button', { id: 'invEquipL', disabled: !sel || !mine || sel.eq === 'l', onclick: () => equip('l', sel) }, 'Left hand'),
          h('button', { id: 'invEquipR', disabled: !sel || !mine || sel.eq === 'r', onclick: () => equip('r', sel) }, 'Right hand'),
          h('button', { id: 'invUnequip', disabled: !sel || !mine || !sel.eq, onclick: () => equip(sel.eq, null) }, 'Put away'),
        ],
        h(
          'button',
          {
            id: 'invUse',
            disabled: !sel || !mine || !!sc.battle,
            title: 'Use it on something: then click a thing on the stage',
            onclick: () => {
              if (!heroTurn()) return toast('You can do this on your turn');
              app.draft.use = sel.id;
              oneAction('item'); // in an adventure this is the turn's one action
              close();
              toast(`Now click what to use ${itemName(sel)} on`);
            },
          },
          'Use',
        ),
        h('button', { id: 'invExit', class: 'danger', onclick: close }, 'Exit'),
      ),
    ),
  );
}
