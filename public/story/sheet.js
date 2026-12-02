/* The character sheet bar under the stage: the stats, the points and the items the hero carries. The Director
 * changes them on their turn; the Player picks an item to use. */
import { h, clamp, rid, $ } from '../core/dom.js';
import { glyphNode } from '../core/picture.js';
import { askText } from '../core/ask.js';
import { app, shown, mods, directing, heroTurn } from '../core/state.js';
import { changed, changedQuiet } from './draft.js';
import { oneAction } from './walk.js';
import { render } from './redraw.js';
import { barHoldsItems, pickItem } from './actionbar.js';

let lastKey = '';
export function renderSheet() {
  const el = $('#sheet'),
    sc = app.bench ? app.S.scene : shown(), // on the workbench: the hero of the live game, as they are
    m = mods(),
    edit = directing() && !app.bench,
    play = heroTurn(),
    items = m.inventory && !barHoldsItems(); // (the Player's action bar may hold the things carried instead)
  /* drawn again only when something on it changed */
  const key = JSON.stringify([app.code, app.S.assets.length, m.stats, m.points, items, sc.sheet, sc.use, edit, play, edit && app.selInv]);
  if (key === lastKey) return;
  lastKey = key;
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
            onclick: async () => {
              const name = ((await askText('Name of the new stat:', { placeholder: 'e.g. Armor', maxlength: 20 })) || '').slice(0, 20);
              if (!name) return;
              const max = parseInt((await askText(`Highest “${name}” can go? Leave it empty for no maximum.`, { type: 'number' })) || '', 10);
              sc.sheet.stats.push({ id: rid(), name, value: Number.isFinite(max) ? max : 0, max: Number.isFinite(max) ? max : null });
              changedQuiet();
            },
          },
          '+ stat',
        ),
      );
  }
  if (m.points) kids.push(h('span', { class: 'chip stat', id: 'points' }, h('b', {}, '* Points'), ` ${sc.sheet.points || 0}`));
  if (items) {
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
              } else if (app.ui.verb)
                pickItem(it.id); // an action chosen first: "Look at" an item, "Give" it…
              else {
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
    if (!sc.sheet.inv.length)
      kids.push(h('span', { class: 'dim small' }, 'empty', edit && h('span', { class: 'hint' }, ' — select something on stage and tap “Give”')));
  }
  el.hidden = !kids.length;
  el.replaceChildren(...kids.filter(Boolean));
}
