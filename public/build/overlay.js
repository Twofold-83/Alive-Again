/*
 * The shell the editors share (the map, the character maker, the sprite editor, the pose editor): a full-screen
 * overlay that opens, closes and draws itself again, its buttons, dragging with the pointer held, loading pictures.
 *
 *   const ov = overlay('#dollmaker', draw, { make })
 *       ov.el            the overlay's element (made on first use with make: true)
 *       ov.open()        shows it and draws it;  ov.redraw() draws it again;  ov.close() empties and hides it
 *   actBtn(label, fn, attrs, then)   a button that does fn, then `then` (usually the editor's redraw)
 *   dragOn(el, { down, move, up })   a drag that starts on el: down(ev) returns what the drag is about (nothing: no
 *                                    drag), move(ev, it) and up(ev, it) follow it; the pointer is held by el meanwhile
 *   loadImage(src)                   a promise of the loaded picture (null if it cannot be loaded)
 *   keptRow({ thumb, name, sub, actions })   one thing kept (a room, a campaign, a game...) in a list: a small picture,
 *                                    its name, a line about it, its buttons (class myroom)
 */
import { h, capture } from '../core/dom.js';

export function overlay(selector, draw, o = {}) {
  const el = () => {
    let node = document.querySelector(selector);
    if (!node && o.make) document.body.append((node = h('div', { id: selector.replace(/^#/, ''), class: 'overlay', hidden: true })));
    return node;
  };
  return {
    get el() {
      return el();
    },
    open() {
      el().hidden = false;
      draw();
    },
    redraw: () => draw(),
    close() {
      const node = el();
      node.hidden = true;
      node.replaceChildren();
    },
  };
}

export const actBtn = (label, fn, attrs = {}, then) =>
  h(
    'button',
    {
      ...attrs,
      onclick: () => {
        fn();
        if (then) then();
      },
    },
    label,
  );

export function dragOn(el, { down, move, up }) {
  let it = null;
  el.addEventListener('pointerdown', (ev) => {
    const got = down(ev);
    if (!got) return;
    ev.preventDefault();
    it = got;
    capture(el, ev);
  });
  el.addEventListener('pointermove', (ev) => {
    if (it && move) move(ev, it);
  });
  const end = (ev) => {
    if (!it) return;
    const was = it;
    it = null;
    if (up) up(ev, was);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

export function loadImage(src) {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = src;
  });
}

/** One thing kept (a room, a campaign, a game…) in a list: a small picture, its name, a line about it, its buttons. */
export const keptRow = ({ thumb, name, sub, actions = [], attrs = {} }) =>
  h(
    'div',
    { ...attrs, class: 'row myroom keptrow' + (attrs.class ? ' ' + attrs.class : '') },
    thumb || null,
    h('span', { class: 'grow keptname' }, h('b', {}, name), sub ? h('small', { class: 'dim' }, sub) : null),
    h('span', { class: 'keptacts' }, ...actions.filter(Boolean)),
  );
