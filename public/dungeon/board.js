/* Dungeon mode: the board of rooms in the side panel. While building it picks the room to edit (or adds one); in a
 * game it shows where the hero is, and the Overlord picks a room to look into. */
import { h, $ } from '../core/dom.js';
import * as R from '../shared/dungeon-rules.js';
import { D, isLord } from './state.js';

/** The empty board: one button for every place a room could be. pickRoom(key) answers a press. */
export function board(pickRoom) {
  const cells = [];
  for (let y = 0; y < R.BH; y++)
    for (let x = 0; x < R.BW; x++) cells.push(h('button', { 'data-room': R.roomKey(x, y), onclick: () => pickRoom(R.roomKey(x, y)) }));
  return h('div', { class: 'rboard', id: 'rpgBoard' }, cells);
}
/** Marks the rooms on the board: which exist, which are known, where the hero, the crown and the monsters are. */
export function paintBoard() {
  const el = $('#rpgBoard');
  if (!el) return;
  const { st, def } = D,
    build = D.S.rpg.phase === 'build',
    rooms = build ? def && def.rooms : st && st.rooms;
  if (!rooms) return;
  const key = JSON.stringify([
    build,
    D.editKey,
    D.viewKey,
    st && st.cur,
    Object.keys(rooms),
    build
      ? D.mapKey
      : st.mobs.length +
        ':' +
        Object.values(st.rooms)
          .map((r) => +r.seen)
          .join(''),
  ]);
  if (key === el.dataset.key) return;
  el.dataset.key = key;
  const lord = isLord(),
    sides = Object.keys(R.DOORS);
  for (const b of el.children) {
    const k = b.dataset.room,
      r = rooms[k];
    let cls = '',
      text = '',
      title = '';
    if (r) {
      const known = build || lord || r.seen;
      cls = known ? 'room' : 'room unseen';
      if (build) {
        text = r.t.includes('S') ? '@' : r.t.includes('X') ? '♛' : '';
        if (k === D.editKey) cls += ' sel';
        title = 'Edit this room';
      } else {
        const n = st.mobs.filter((m) => m.r === k).length;
        text = k === st.cur ? '@' : known && k === st.goal && (lord || r.seen) ? '♛' : lord && n ? 'x' + n : '';
        if (k === st.cur) cls += ' cur';
        if (lord && k === (D.viewKey || st.cur)) cls += ' sel';
        if (!known) cls = 'room unseen';
        if (!lord && !r.seen) {
          // the hero knows only rooms next to the ones seen
          cls = sides.some((s) => st.rooms[R.neighbor(k, s)] && st.rooms[R.neighbor(k, s)].seen) ? 'room unseen' : '';
          text = cls ? '?' : '';
        }
      }
    } else if (build) {
      const near = !Object.keys(rooms).length || sides.some((s) => rooms[R.neighbor(k, s)]);
      cls = near ? 'add' : '';
      text = near ? '+' : '';
      title = near ? 'Add a room here' : '';
    }
    b.className = cls;
    b.textContent = text;
    b.title = title;
    b.disabled = !cls || (!build && !lord);
  }
}
