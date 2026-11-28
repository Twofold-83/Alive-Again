/*
 * The Player's own screen: the hero, what they hold in each hand, everything they carry in big tiles, their health
 * and their stats — and what can be done with an item: take it in a hand, put it away, use it.
 * Equipping changes the draft (shared/scene-model.js equipHands) and is sent with the turn; the server does the same.
 */
import { h, toast } from '../core/dom.js';
import { app, hero, myTurn } from '../core/state.js';
import { glyphNode } from '../stage/render.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { assetLabel } from '../core/catalog.js';
import { equipHands } from '../shared/scene-model.js';
import { ATTRS, mod, signed, weaponStats } from '../shared/stats.js';
import { heroHealth, itemHeals } from '../shared/battle.js';
import { audio } from '../core/audio.js';

const S = { sel: '' }; // the item picked in the grid
const root = () => document.querySelector('#invScreen');
export const inventoryOpen = () => !!root() && !root().hidden;

export function openInventory(changed) {
  let el = root();
  if (!el) document.body.append((el = h('div', { id: 'invScreen', class: 'invscreen' })));
  el.hidden = false;
  S.changed = changed;
  draw();
  document.addEventListener('keydown', esc);
}
function close() {
  root().hidden = true;
  document.removeEventListener('keydown', esc);
  if (S.changed) S.changed();
}
const esc = (ev) => ev.key === 'Escape' && close();

/** What the screen shows: the draft on my turn (so equipping shows at once), else the story as it stands. */
const scene = () => (myTurn() ? app.draft : app.S.scene);
const itemName = (it) => it.name || assetLabel(it.asset, '').replace(/^the /, '') || 'Something';

function equip(hand, it) {
  const sc = scene();
  if (!myTurn()) return toast('You can do this on your turn');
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
    mine = myTurn();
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
      h('span', { class: 'dim' }, `${inv.length} / 24 carried`),
    ),
    h(
      'div',
      { class: 'invbody' },
      /* left: the hands, then the stats */
      h(
        'div',
        { class: 'invleft' },
        h('h4', {}, 'In hand'),
        h('div', { class: 'invhands' }, handSlot('l', 'Left hand'), handSlot('r', 'Right hand')),
        h('h4', {}, 'Stats'),
        h(
          'div',
          { class: 'invstats' },
          ATTRS.map(([k, label, means]) =>
            h('div', { class: 'invstat', title: means }, h('span', {}, label), h('b', {}, String(at[k])), h('small', {}, signed(mod(at[k])))),
          ),
        ),
      ),
      /* the hero, large */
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
          { class: 'invgrid' },
          Array.from({ length: Math.max(12, Math.ceil(inv.length / 4) * 4) }, (_, i) => {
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
        h('button', { id: 'invEquipL', disabled: !sel || !mine || sel.eq === 'l', onclick: () => equip('l', sel) }, 'Left hand'),
        h('button', { id: 'invEquipR', disabled: !sel || !mine || sel.eq === 'r', onclick: () => equip('r', sel) }, 'Right hand'),
        h('button', { id: 'invUnequip', disabled: !sel || !mine || !sel.eq, onclick: () => equip(sel.eq, null) }, 'Put away'),
        h(
          'button',
          {
            id: 'invUse',
            disabled: !sel || !mine || !!sc.battle,
            title: 'Use it on something: then click a thing on the stage',
            onclick: () => {
              app.draft.use = sel.id;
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
