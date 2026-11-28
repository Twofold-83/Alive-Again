/*
 * A close-up on screen: the picture, the things placed on it, and its hot spots (shared/closeups.js).
 * One sprite pixel is 1/160 of the picture's width at scale 1 — things in a close-up are seen from near by.
 *
 * renderCloseup(el, code, cu, o) draws into el (keeps it up to date when called again)
 *   o.edit      the Director's view: spots are outlined, invisible things faint, everything can be dragged
 *   o.selId     the spot or thing picked by the Director
 *   o.mark      the spot or thing the Player's action is about
 */
import { h } from '../core/dom.js';
import { pictureOf, assetUrl, spriteView } from '../core/catalog.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { CLOSEUP_PX, CLOSEUP_DOLL_EM, posStyle, boxStyle } from '../core/geom.js';

export function renderCloseup(el, code, cu, o = {}) {
  if (!el._built) {
    el._built = true;
    el.classList.add('closeup');
    el.replaceChildren(h('div', { class: 'cuthings' }), h('div', { class: 'cuspots' }));
    const fit = () => el.style.setProperty('--cpx', el.clientWidth / CLOSEUP_PX + 'px');
    new ResizeObserver(fit).observe(el);
    fit();
  }
  el.classList.toggle('edit', !!o.edit);
  el.style.backgroundImage = cu.image ? `url("${assetUrl(code, cu.image)}")` : '';
  const [things, spots] = el.children;
  things.replaceChildren(
    ...cu.things
      .filter((t) => o.edit || !t.hidden)
      .map((t) => {
        let pic;
        if (isDoll(t.asset)) pic = dollNode(t.asset, 'cupic');
        else {
          const p = pictureOf(code, t.asset, '', false);
          pic = p
            ? h('img', { class: 'cupic', src: p.url, alt: '', draggable: 'false', style: p.w ? `width:calc(var(--cpx) * ${p.w * t.scale})` : '' })
            : h('span', { class: 'cupic' }, spriteView(code, t.asset).glyph);
        }
        if (isDoll(t.asset)) pic.style.fontSize = `calc(var(--cpx) * ${t.scale * CLOSEUP_DOLL_EM})`; // a doll is 16 doll pixels wide
        const n = h(
          'div',
          {
            class:
              'cuthing' +
              (t.hidden ? ' unseen' : '') +
              (o.selId === t.id ? ' sel' : '') +
              (o.mark === t.id ? ' mark' : '') +
              (t.name ? ' named' : ''),
            style: `${posStyle(t.x, t.y)};z-index:${Math.round(t.y * 1000)}`,
            'data-name': t.name || '',
          },
          pic,
        );
        n.dataset.cu = t.id;
        return n;
      }),
  );
  spots.replaceChildren(
    ...cu.spots.map((s) => {
      const n = h(
        'div',
        {
          class: 'cuspot' + (o.selId === s.id ? ' sel' : '') + (o.mark === s.id ? ' mark' : ''),
          style: boxStyle(s.x, s.y, s.w, s.h),
          'data-name': s.name || 'this',
        },
        o.edit && h('b', {}, s.name || 'this'),
        o.edit && h('i', { class: 'cugrip' }),
      );
      n.dataset.cu = s.id;
      return n;
    }),
  );
}
