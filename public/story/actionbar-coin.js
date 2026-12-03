/*
 * The two action-bar styles that ask on the stage itself, around the thing that was pressed:
 *   the verb coin     a ring of action pictures around the pointer; tap one, or hold, slide onto one and let go
 *   the context menu  the actions as words beside the pointer (a right click or a long press looks at once)
 * Both are the overlay 'verbs' over the stage, like the menu of a clickable thing: a click elsewhere, Escape or a new
 * turn closes them (story/walk.js hideVerbs). What is chosen goes through walk.js intend, as from any other bar.
 */
import { h } from '../core/dom.js';
import { openOverlay } from '../core/overlay.js';
import { hideVerbs, pressedFirst } from './walk.js';
import { pxIcon } from './actionbar-parts.js';

/** Where the pointer is, in the box the overlay sits in (#stageWrap), and that box. */
function spot(ev) {
  const wrap = document.querySelector('#stageWrap'),
    r = wrap.getBoundingClientRect();
  return { x: ev.clientX - r.left, y: ev.clientY - r.top, w: r.width, h: r.height };
}

/** Draw a coin into `el` (centred on its own top left corner): R the radius of the ring, b the size of a button. */
export function fillCoin(el, title, verbs, choose, R, b) {
  const n = verbs.length;
  el.style.setProperty('--r', R + 'px');
  el.style.setProperty('--b', b + 'px');
  el.replaceChildren(
    h('span', { class: 'coinface' }),
    h('b', { class: 'cointitle' }, title),
    ...verbs.map((x, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return h(
        'button',
        {
          class: 'coinbtn',
          'data-verb': x.v,
          title: x.name,
          'aria-label': x.name,
          style: `--x:${(Math.cos(a) * R).toFixed(1)}px;--y:${(Math.sin(a) * R).toFixed(1)}px;--d:${i * 18}ms`,
          onclick: () => choose(x.v),
          onpointerenter: () => el.setAttribute('data-hover', x.name),
          onpointerleave: () => el.removeAttribute('data-hover'),
        },
        pxIcon(x.icon),
        h('span', { class: 'coincap' }, x.name),
      );
    }),
  );
}
/** How big a ring must be for n actions, with buttons b wide. */
export const coinRadius = (n, b, least) => Math.max(least, (n * (b + 6)) / (2 * Math.PI));

/**
 * The verb coin. verbs: [{ v, name, icon }]; title: what was pressed; pick(v) does it.
 * The ring is as big as it needs to be for the actions on it, and stays inside the stage.
 */
export function showCoin(ev, title, verbs, pick) {
  hideVerbs();
  const coin = openOverlay('verbs', { parent: 'stage', class: 'verbcoin', closeOn: ['turn'], onEscape: hideVerbs }),
    at = spot(ev),
    big = document.body.classList.contains('phone') || matchMedia('(pointer: coarse)').matches,
    btn = big ? 56 : 50,
    R = coinRadius(verbs.length, btn, big ? 62 : 54),
    room = R + btn / 2 + 14,
    cx = Math.min(Math.max(room, at.x), Math.max(room, at.w - room)),
    cy = Math.min(Math.max(room, at.y), Math.max(room, at.h - room));
  coin.style.cssText = `left:${cx}px;top:${cy}px`;
  pressedFirst(coin);
  const choose = (v) => {
    hideVerbs();
    pick(v);
  };
  fillCoin(coin, title, verbs, choose, R, btn);
  /* hold, slide onto an action and let go: that one (the press that opened the coin is still down). Let go where it
     began, it was a tap, whatever lies under the finger now: the coin stays to be chosen from. */
  const t0 = performance.now(),
    up = (e) => {
      document.removeEventListener('pointerup', up, true);
      if (!coin.isConnected || performance.now() - t0 < 120 || Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) < 12) return;
      const b = document.elementFromPoint(e.clientX, e.clientY),
        hit = b && b.closest && b.closest('.verbcoin .coinbtn');
      if (hit) {
        e.preventDefault();
        choose(hit.dataset.verb);
      }
    };
  document.addEventListener('pointerup', up, true);
}

/** The words of a context menu, into `el`: a title, the actions, and "never mind" (close). */
export function fillMenu(el, title, verbs, choose, close) {
  el.replaceChildren(
    h('b', {}, title),
    ...verbs.map((x) => h('button', { 'data-verb': x.v, onclick: () => choose(x.v) }, x.name)),
    h('button', { class: 'link', onclick: close }, 'never mind'),
  );
}
/** The context menu: the actions as words, next to the pointer. */
export function showContext(ev, title, verbs, pick) {
  hideVerbs();
  const menu = openOverlay('verbs', { parent: 'stage', class: 'ctxmenu', closeOn: ['turn'], onEscape: hideVerbs }),
    at = spot(ev);
  menu.style.cssText = `left:${Math.min(Math.max(4, at.x + 6), at.w - 196)}px;top:${Math.max(4, Math.min(at.y - 12, at.h - 40 - verbs.length * 34))}px`;
  pressedFirst(menu);
  fillMenu(
    menu,
    title,
    verbs,
    (v) => {
      hideVerbs();
      pick(v);
    },
    hideVerbs,
  );
}
