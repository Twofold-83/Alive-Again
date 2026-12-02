/* A thing in a fight: a weapon, and a being's own battle stats. */
import { isDoll } from '../../../core/dolls.js';
import { pixelInfo } from '../../../core/catalog.js';
import { h, add } from '../../../core/dom.js';
import { FIGHT_ATTRS, ATTR_MIN, ATTR_MAX, mod, signed, newWeapon, WEAPON_KINDS, guessKind } from '../../../shared/stats.js';
import { G } from '../../guided.js';
import { stepper, toggle, note } from '../ui.js';

/** A being (a creature, a person) rather than a thing: it can have battle stats. */
export const isBeing = (e) => isDoll(e.asset) || pixelInfo(e.asset).group === 'char' || e.hp != null;

/** A weapon's three numbers, each with − and +, and its kind (how the hero strikes with it in a dramatic battle).
 * Used for things on the stage and for items in the inventory; `thing` (its asset and name) is what the kind is
 * guessed from until the Director picks one. */
export function weaponEditor(w, changed, thing = {}) {
  const guess = (WEAPON_KINDS.find((k) => k[0] === guessKind(thing)) || WEAPON_KINDS[0])[1];
  const kinds = h(
    'div',
    { class: 'chips wrap weaponkinds' },
    [['', `As it looks (${guess})`, ''], ...WEAPON_KINDS].map(([k, label, how]) =>
      h(
        'button',
        {
          'data-kind': k,
          class: (w.kind || '') === k ? 'on' : '',
          title: how ? `With Dramatic Battle Effects: ${how}` : 'Guessed from what it looks like',
          onclick: () => {
            if (k) w.kind = k;
            else delete w.kind;
            changed();
          },
        },
        label,
      ),
    ),
  );
  const row = (k, label, lo, hi, unit) =>
    stepper({
      'data-wpn': k,
      label: h('b', { class: 'grow' }, label),
      value: signed(w[k]) + unit,
      dec: () => ((w[k] = Math.max(lo, w[k] - 1)), changed()),
      inc: () => ((w[k] = Math.min(hi, w[k] + 1)), changed()),
    });
  return h(
    'div',
    { class: 'attrgrid weaponstats' },
    row('dmg', 'Damage — added to every blow', 0, 20, ''),
    row('speed', 'Speed — added to the hero’s Speed', -5, 5, ''),
    row('hit', 'Aim — chance to hit', -50, 50, '%'),
    h('b', { class: 'actlab' }, 'Kind — how the hero strikes with it in a dramatic battle'),
    kinds,
  );
}

export function screenFight(kit) {
  const { p, c, sel, title, head, doneBtn, edit } = kit;
  if (!sel) return kit.reroute(G.path.slice(0, -1), G.sel);
  head(`${title(sel)} in a fight`, 'What it does when the Player fights with it — or against it.');
  const redo = () => c.rebuild();
  const stat = (k, by) => edit(() => (sel.stats[k] = Math.min(ATTR_MAX, Math.max(ATTR_MIN, sel.stats[k] + by))));
  add(
    p,
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Weapon'),
      toggle({
        id: 'weaponToggle',
        on: !!sel.weapon,
        yes: 'It is a weapon — press to make it an ordinary thing',
        no: 'Make it a weapon',
        onclick: edit(() => (sel.weapon = sel.weapon ? null : newWeapon())),
      }),
      sel.weapon && weaponEditor(sel.weapon, redo, sel),
      note(
        'In the hero’s hand (or tied to the hero) a weapon adds its damage, speed and aim in a battle. Given to the hero, it stays a weapon in the inventory.',
      ),
    ),
    isBeing(sel) &&
      h(
        'div',
        { class: 'card' },
        h('h3', {}, 'Battle stats'),
        toggle({
          id: 'foeStatsToggle',
          on: !!sel.stats,
          yes: 'Its own stats — press to use ordinary ones',
          no: 'Give it stats of its own',
          onclick: edit(() => (sel.stats = sel.stats ? null : { str: 10, phy: 10, spd: 10 })),
        }),
        sel.stats &&
          h(
            'div',
            { class: 'attrgrid' },
            FIGHT_ATTRS.map(([k, label, means]) =>
              stepper({
                'data-foe-attr': k,
                label: h('b', { class: 'grow', title: means }, label, h('small', { class: 'dim' }, ' — ' + means)),
                value: [String(sel.stats[k]), h('small', { class: 'dim' }, ` ${signed(mod(sel.stats[k]))}`)],
                dec: stat(k, -1),
                inc: stat(k, 1),
              }),
            ),
          ),
        note('Strength: its blows hurt more. Physique: the hero’s blows hurt it less. Speed: faster than the hero, it strikes first.'),
      ),
    doneBtn('', { back: true }), // back to its tools, like every screen of a thing
  );
}
