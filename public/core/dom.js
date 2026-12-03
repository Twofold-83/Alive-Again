/* Small helpers every screen uses: building DOM, finding it, numbers, the toast. */
export { clamp, r3 } from '../shared/clean.js'; // the same numbers as the server's
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
export function clone(o) {
  return JSON.parse(JSON.stringify(o));
}
/** Keep the pointer's moves coming to `el` while it is held down (a pointer that is already gone is let be). */
export function capture(el, ev) {
  try {
    el.setPointerCapture(ev.pointerId);
  } catch {
    /* the pointer is gone already */
  }
}
export function $(s, r = document) {
  return r.querySelector(s);
}
export function rid() {
  return Math.random().toString(36).slice(2, 10);
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** A day, the short way: "2 Dec" (with the year when it is not this one). */
export function day(at) {
  const d = new Date(at);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}`;
}
export function fmt(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
/** A touch screen (phone mode, or a finger for a pointer): a person taps there, where a mouse clicks. */
export const touchScreen = () => document.body.classList.contains('phone') || matchMedia('(pointer: coarse)').matches;
/** A hint as it reads on this screen: on a touch screen "click the stage" is "tap the stage" (a right click stays, and
 * so do words in quotes: “click my heels”, someone's own words or a name, are quoted as they were written). */
export const taps = (text) =>
  touchScreen()
    ? text.replace(/“[^”]*”|(right )?\b([Cc])lick(s|ed|ing)?\b/g, (m, right, c, end) =>
        !c || right ? m : `${c === 'C' ? 'T' : 't'}ap${{ s: 's', ed: 'ped', ing: 'ping' }[end] || ''}`,
      )
    : text;
let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  msg = taps(String(msg));
  t.textContent = msg.charAt(0).toUpperCase() + msg.slice(1); // a sentence, whatever name it starts with
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.hidden = true;
  }, 3400);
}
/** The note shown at the bottom goes at once (its moment has passed: a question opened over it, another tab...). */
export function dropToast() {
  clearTimeout(toastTimer);
  const t = $('#toast');
  if (t) t.hidden = true;
}
/** Like replaceChildren / append, but nothing is drawn for null, false or '' (so `cond && h(...)` can be passed straight in). */
export function fill(el, ...kids) {
  el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false && k !== ''));
  return el;
}
/** Save `data` (turned into JSON, unless it is a string already) as a file called `name`. */
export function download(name, data) {
  const url = URL.createObjectURL(new Blob([typeof data === 'string' ? data : JSON.stringify(data)], { type: 'application/json' }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000); // the browser has taken it by then
}
/**
 * Draw `root` anew with build() without losing the person's place: whatever had the focus in it (found again by
 * its id) gets it back, with the caret where it was.
 */
export function keepFocus(root, build) {
  const was = document.activeElement,
    id = was && was.id && root.contains(was) ? was.id : '';
  let caret = null;
  try {
    if (id && typeof was.selectionStart === 'number') caret = [was.selectionStart, was.selectionEnd];
  } catch {
    /* this kind of input has no caret */
  }
  build();
  if (!id) return;
  const now = document.getElementById(id);
  if (!now || now === was || !root.contains(now) || now.disabled) return;
  now.focus({ preventScroll: true });
  try {
    if (caret && typeof now.setSelectionRange === 'function') now.setSelectionRange(...caret);
  } catch {
    /* as above */
  }
}
export function add(el, ...kids) {
  el.append(...kids.flat().filter((k) => k != null && k !== false && k !== ''));
  return el;
}
