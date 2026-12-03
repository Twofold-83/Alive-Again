/* Everything that opens over the story screen — a card, a menu, a note, a picture — goes through here, so there is
 * one answer to "what is open?". Escape closes the top one that can be closed, the keyboard leaves the stage alone
 * behind a modal one, and a new turn or leaving the story closes whatever belonged to it.
 *
 *   openOverlay(id, { parent, modal, onEscape, closeOn, onClose, class, keep })   -> the element (made once, then reused)
 *   closeOverlay(id, reason)   closeAll(reason)   overlayOpen(id)   topModal()
 *
 * keep: the element is written into the page (index.html): closing hides it instead of taking it away.
 *
 * parent 'stage' puts it over the stage, which shows through; anything else puts it on black over everything. */
import { h, dropToast } from './dom.js';

const open = new Map(); // id -> options and element; the last one opened is on top

/** The one rule for where an overlay goes. */
export function overlayParent(where) {
  return (where === 'stage' && document.querySelector('#stageWrap')) || document.body;
}

export function openOverlay(id, o = {}) {
  const parent = overlayParent(o.parent);
  let el = document.getElementById(id);
  if (el && el.parentElement !== parent) {
    el.remove(); // the same overlay somewhere else: it moves
    el = null;
  }
  if (!el) parent.append((el = h('div', { id })));
  if (o.class != null) el.className = o.class;
  el.hidden = false;
  const was = open.get(id);
  if (o.modal && !(was && was.el === el)) dropToast(); // a question over everything: the note shown before it would cover its buttons
  if (was && was.el === el)
    Object.assign(was, o); // drawn again where it is: it keeps its place among the others
  else {
    open.delete(id);
    open.set(id, { ...o, el });
  }
  return el;
}

/** Take an overlay away. `reason` tells its onClose why: '' when the person closed it, else 'turn', 'leave'... */
export function closeOverlay(id, reason = '') {
  const o = open.get(id);
  open.delete(id);
  const el = (o && o.el) || document.getElementById(id);
  if (el && o && o.keep) el.hidden = true;
  else if (el) el.remove();
  if (o && o.onClose) o.onClose(reason);
}

export function overlayOpen(id) {
  const o = open.get(id);
  return !!o && o.el.isConnected && !o.el.hidden;
}

/** A new turn ('turn') closes what was only for the turn that is over; leaving the story ('leave') closes everything. */
export function closeAll(reason) {
  for (const [id, o] of [...open]) if (reason === 'leave' || (o.closeOn || []).includes(reason)) closeOverlay(id, reason);
}

/** The id of the modal overlay on top, or null: while there is one, the stage behind it does not take keys. */
export function topModal() {
  for (const [id, o] of [...open].reverse()) {
    if (!o.el.isConnected) {
      open.delete(id); // taken away by someone else
      continue;
    }
    if (o.modal && !o.el.hidden) return id;
  }
  return null;
}

export function initOverlays() {
  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key !== 'Escape') return;
      for (const [, o] of [...open].reverse()) {
        if (!o.el.isConnected || o.el.hidden) continue;
        if (o.onEscape) {
          ev.preventDefault();
          ev.stopPropagation(); // Escape closes this one, and nothing behind it
          o.onEscape();
          return;
        }
        if (o.modal) return;
      }
    },
    { capture: true },
  );
}
