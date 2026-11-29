/* The Player's sheet as the Director changes it: stats, a level up, the inventory, points, a die to roll. */
import { h, clamp, add } from '../../../core/dom.js';
import { assetLabel } from '../../../core/catalog.js';
import { glyphNode } from '../../../core/picture.js';
import { ATTRS, ATTR_MIN, ATTR_MAX, mod, signed, attrName, newWeapon, addLevelup } from '../../../shared/stats.js';
import { G } from '../../guided.js';
import { weaponEditor } from '../thing/fight.js';

export function screenSheet(kit) {
  const { p, d, S, enter, head, doneBtn, chips, label } = kit;
  head(`${S.names.player}’s sheet`);
  const m = kit.c.mods();
  if (S.rules.type === 'adventure') add(p, sixStats(kit));
  if (m.stats) {
    add(
      p,
      label('Stats'),
      d.sheet.stats.map((st) =>
        kit.stepper({
          cls: 'row statrow',
          label: h('b', { class: 'grow' }, `${st.name}  ${st.value}${st.max != null ? '/' + st.max : ''}`),
          dec: kit.edit(() => (st.value = clamp(st.value - 1, -9999, 9999))),
          inc: kit.edit(() => (st.value = clamp(st.value + 1, -9999, st.max ?? 9999))),
        }),
      ),
    );
    if (!d.sheet.stats.length) add(p, kit.note('No stats yet. Add them with “+ stat” in the bar under the stage.'));
  }
  if (m.inventory)
    add(
      p,
      label('Inventory'),
      inventory(kit),
      itemWeapon(kit),
      h(
        'button',
        {
          onclick: () => {
            G.sel = null;
            enter('give');
          },
        },
        'Give them something from the stage',
      ),
    );
  if (m.dice)
    add(
      p,
      label('Roll a die with this turn'),
      chips(
        [
          [0, 'No roll'],
          [6, 'd6'],
          [20, 'd20'],
        ],
        'rollWant',
      ),
    );
  add(p, doneBtn(''));
}

/** The six stats: 1 to 18; the first three count in a fight, all six in a skill check. And a level up. */
function sixStats(kit) {
  const { d, S, setup, edit, label, note, stepper, seg } = kit;
  const at = d.sheet.attrs,
    by = G.keep.lvlBy;
  return [
    label(`Stats (1–18, 10 is ordinary). ${S.turn === 0 ? 'These are the hero’s starting stats.' : ''}`),
    h(
      'div',
      { class: 'attrgrid', id: 'attrs' },
      ATTRS.map(([k, name, means]) =>
        stepper({
          'data-attr': k,
          label: h('b', { class: 'grow', title: means }, name, h('small', { class: 'dim' }, means ? ' — ' + means : '')),
          value: [String(at[k]), h('small', { class: 'dim' }, ` ${signed(mod(at[k]))}`)],
          dec: edit(() => (at[k] = clamp(at[k] - 1, ATTR_MIN, ATTR_MAX))),
          inc: edit(() => (at[k] = clamp(at[k] + 1, ATTR_MIN, ATTR_MAX))),
          decProps: { title: 'One less' },
          incProps: { title: 'One more' },
          extra: h(
            'button',
            {
              class: 'levelup',
              title: `Level up: ${S.names.player} sees “${name} increased” as the step plays`,
              disabled: at[k] >= ATTR_MAX,
              onclick: edit(() => {
                const n = Math.min(by, ATTR_MAX - at[k]);
                at[k] += n;
                d.levelup = addLevelup(d.levelup, k, n, at[k]); // several stats in one step: one banner shows them all
                if (!setup) G.log.push(`Level up: ${name} +${n}`);
              }),
            },
            '▲ Level up',
          ),
        }),
      ),
    ),
    seg(
      [1, 2, 3].map((n) => [n, '+' + n]),
      by,
      kit.view((n) => (G.keep.lvlBy = n)),
      { label: 'A level up raises a stat by', grow: false },
    ),
    d.levelup &&
      note(
        `This step: ${d.levelup.map((u) => `${attrName(u.stat)} +${u.by}`).join(', ')} — all in one banner, with a fanfare.${d.levelup.length < 6 ? ' Level up another stat to add it.' : ''}`,
        { id: 'levelupNote' },
      ),
  ];
}

/** What the Player carries: take a thing away, or make it a weapon. */
function inventory(kit) {
  const { d, code, edit, note } = kit;
  if (!d.sheet.inv.length) return note('Empty.');
  return h(
    'div',
    { class: 'chips wrap' },
    d.sheet.inv.map((it) =>
      h(
        'span',
        { class: 'invedit' },
        h(
          'button',
          {
            title: 'Take it away',
            onclick: edit(() => {
              d.sheet.inv = d.sheet.inv.filter((x) => x !== it);
              d.entities = d.entities.filter((e) => e.item !== it.id); // out of the hero's hand too
            }),
          },
          glyphNode(code, it.asset, 'mini'),
          ' ✕',
        ),
        h(
          'button',
          {
            class: it.weapon ? 'on' : '',
            title: it.weapon ? 'A weapon — press to change its stats' : 'Make it a weapon',
            onclick: edit(() => {
              it.weapon ||= newWeapon();
              G.step.invWeapon = G.step.invWeapon === it.id ? '' : it.id;
            }),
          },
          '⚔',
        ),
      ),
    ),
  );
}

/** The weapon stats of the item picked in the inventory. In a hand, the thing there changes with it. */
function itemWeapon(kit) {
  const { c, d } = kit;
  const it = d.sheet.inv.find((x) => x.id === G.step.invWeapon && x.weapon);
  if (!it) return null;
  const redo = () => {
    for (const e of d.entities) if (e.item === it.id) e.weapon = { ...it.weapon };
    c.rebuild();
  };
  return h(
    'div',
    { class: 'card' },
    h('h3', {}, `${it.name || 'Item'} — weapon`),
    weaponEditor(it.weapon, redo, it),
    h(
      'button',
      {
        onclick: () => {
          it.weapon = null;
          G.step.invWeapon = '';
          redo();
        },
      },
      'Not a weapon after all',
    ),
  );
}

/* ================= points ================= */
export function screenAward(kit) {
  const { p, d, S, head, doneBtn, edit, chipRow, field } = kit;
  head('Award points', `${S.names.player} has ${d.sheet.points || 0} points.`);
  add(
    p,
    chipRow(
      [0, 1, 5, 10, 25, 50, -5].map((n) => [n, n ? `${n > 0 ? '+' : ''}${n}` : 'None']),
      d.award ? d.award.n : 0,
      edit((n) => {
        const was = d.award ? d.award.n : 0;
        d.sheet.points = (d.sheet.points || 0) - was + n;
        d.award = n ? { n, text: d.award ? d.award.text : '' } : null;
      }),
      { attr: 'data-pts' },
    ),
    d.award && field({ placeholder: 'What for? (shown to the Player)', maxlength: 60, value: d.award.text, set: (v) => (d.award.text = v) }),
    doneBtn(() => (d.award ? `${d.award.n > 0 ? '+' : ''}${d.award.n} points` : '')),
  );
}

/* ================= give the Player something from the stage ================= */
/** The answer is picked here or by a tap on the stage (PICKS.give). */
export function screenGive(kit) {
  const { c, d, S, done, picker } = kit;
  picker(`Give ${S.names.player} which thing?`, (e) => pickGive(e.id, { c, d, done }));
}
export function pickGive(id, { c, d, done }) {
  const e = d.entities.find((x) => x.id === id);
  if (!e) return;
  if (e.id === d.heroId) return void c.toast('That is the Player’s own character');
  const l = assetLabel(e.asset);
  if (c.giveToPlayer(e)) done(`${c.S.names.player} gets ${l}`);
}
